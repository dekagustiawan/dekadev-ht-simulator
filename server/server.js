const WebSocket = require("ws");
const wss = new WebSocket.Server({ port: 3000 });

let clients = [];

wss.on("connection", (ws) => {
    ws.nickname = "Anonymous";

    clients.push(ws);
    console.log("Client connected");

    ws.on("message", (message) => {
        const data = JSON.parse(message);

        if (data.type === "register") {
            ws.nickname = data.nickname;
            console.log(`📡 Registered: ${ws.nickname}`);
        }

        clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                // Add nickname to "talking"/"idle"
                if (data.type === "talking" || data.type === "idle") {
                    client.send(JSON.stringify({ ...data, nickname: ws.nickname }));
                } else {
                    client.send(message);
                }
            }
        });

        // Optional: log when someone talks or idles
        if (data.type === "talking") {
            console.log(`🎙️ ${ws.nickname} is TALKING`);
        } else if (data.type === "idle") {
            console.log(`📴 ${ws.nickname} is IDLE`);
        }
    });


    ws.on("close", () => {
        clients = clients.filter((c) => c !== ws);
        console.log("Client disconnected");
    });
});
