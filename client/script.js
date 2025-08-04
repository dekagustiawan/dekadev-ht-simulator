let localStream = null;
let peerConnection;
let nickname = prompt("Enter your callsign:");
const socket = new WebSocket(`ws://${location.hostname}:3000`);
const servers = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

const pttButton = document.getElementById("ptt");
const statusSpan = document.getElementById("status");

const powerButton = document.getElementById("btn-power");
const channelButton = document.getElementById("btn-channel");
let isPoweredOn = true;

let isTransmitting = false;

socket.onopen = () => {
    statusSpan.textContent = "Connected";
    socket.send(JSON.stringify({ type: "register", nickname }));
};

function playBeep(frequency = 800, duration = 150, volume = 0.5) {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gainNode.gain.value = volume;

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();

    setTimeout(() => {
        oscillator.stop();
        audioCtx.close();
    }, duration);
}

document.body.addEventListener("touchstart", () => {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume().then(() => {
        console.log("✅ Audio context resumed");
    });
}, { once: true });


socket.onmessage = async (event) => {
    const data = JSON.parse(event.data);

    if (data.offer) {
        peerConnection = createPeerConnection();
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        socket.send(JSON.stringify({ answer }));
    } else if (data.answer && peerConnection) {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
    } else if (data.candidate && peerConnection) {
        await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
    } else if (data.type === "talking" && data.nickname !== nickname) {
        statusSpan.textContent = `🔴 ${data.nickname} is talking...`;
    } else if (data.type === "idle") {
        statusSpan.textContent = "Connected";
    }
};

function createPeerConnection() {
    const pc = new RTCPeerConnection(servers);

    pc.onicecandidate = (event) => {
        if (event.candidate) {
            socket.send(JSON.stringify({ candidate: event.candidate }));
        }
    };

    pc.ontrack = (event) => {
        console.log("🎧 Incoming stream on tablet/laptop");

        const audio = new Audio();
        audio.srcObject = event.streams[0];
        audio.autoplay = true;
        audio.muted = false;
        audio.controls = false;
        audio.play().catch((err) => {
            console.warn("❌ Audio play failed:", err);
        });

        // Optional: show status on UI
        statusSpan.textContent = "🔊 Receiving audio...";
    };


    return pc;
}

pttButton.addEventListener("click", async () => {
  if (!isPoweredOn) return;

  if (!isTransmitting) {
    playBeep(1000, 100);
    isTransmitting = true;
    pttButton.classList.add("active");

    try {
      if (!peerConnection) {
        peerConnection = createPeerConnection();
      }

      localStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      socket.send(JSON.stringify({ offer }));

      socket.send(JSON.stringify({ type: "talking", nickname }));
      statusSpan.textContent = "🎙️ Transmitting...";
      startVUMeter(localStream);

    } catch (err) {
      console.error("🎙️ Mic access error:", err);
      statusSpan.textContent = "🚫 Mic permission denied";
      isTransmitting = false;
      pttButton.classList.remove("active");
    }
  } else {
    isTransmitting = false;
    pttButton.classList.remove("active");

    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      localStream = null;
    }

    playBeep(600, 150);
    socket.send(JSON.stringify({ type: "idle", nickname }));
    statusSpan.textContent = "Connected";
  }
});


function startVUMeter(stream) {
    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    source.connect(analyser);

    const vuMeter = document.getElementById("vu-meter");

    function updateVUMeter() {
        analyser.getByteFrequencyData(dataArray);
        const volume = dataArray.reduce((a, b) => a + b) / dataArray.length;
        const percent = Math.min(100, Math.floor((volume / 255) * 100));
        vuMeter.style.width = percent + "%";

        if (isTransmitting) {
            requestAnimationFrame(updateVUMeter);
        } else {
            vuMeter.style.width = "0%";
            audioContext.close();
        }
    }

    updateVUMeter();
}


powerButton.addEventListener("click", () => {
    isPoweredOn = !isPoweredOn;
    powerButton.classList.toggle("active", isPoweredOn);
    statusSpan.textContent = isPoweredOn ? "Powered On" : "Powered Off";

    // Optional: disable PTT if power off
    pttButton.disabled = !isPoweredOn;
    pttButton.style.opacity = isPoweredOn ? "1" : "0.5";
});

channelButton.addEventListener("click", () => {
    channelButton.classList.add("active");
    setTimeout(() => channelButton.classList.remove("active"), 200);
});

document.getElementById("btn-request-mic").addEventListener("click", async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(track => track.stop());
    alert("✅ Mic permission granted!");
  } catch (err) {
    alert("❌ Mic access denied: " + err.message);
  }
});