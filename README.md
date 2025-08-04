# 🧒🎙️ Handy Talky Web Simulator

A personal project by a father, created as a voice simulator for his boy —  
simulating a classic Handy Talky (HT) radio experience on the web.

This project was born from a simple request by my child to “talk between devices like walkie-talkies” — and has since become a fun way to learn, bond, and build. It supports real-time voice, push-to-talk interaction, live VU meter, and more.

---

## ❤️ About This Project

- Made with love for my boy 👦  
- Built using modern web tools (WebRTC, WebSocket, Web Audio)
- Designed to run easily across phones, tablets, and laptops
- Planned as the first of many “for-my-boy” apps — this is just the beginning 🚀

---

## 🚀 Features

- Push-to-Talk (PTT) with beeps
- Live VU meter
- Nicknames, statuses (talking/idle)
- Simple signaling server using Node.js WebSocket
- Static frontend served separately (Python/Live server)

---

## 🛠️ Run Locally

### Prerequisites

- Node.js (v16+)
- Python 3 (for client server)
- Chrome/Firefox

---

### 1. Start Signaling Server

```bash
node server/server.js

```
### 2. Start HT Simulator

```bash
cd client
python3 -m http.server 8081

```