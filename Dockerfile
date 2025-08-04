FROM node:18

# --- Build WebSocket server ---
WORKDIR /app/server
COPY server/ .
RUN npm install

# --- Copy client static files ---
WORKDIR /app
COPY client ./client

# --- Install Python for http.server ---
RUN apt-get update && apt-get install -y python3

# --- Expose ports ---
EXPOSE 8080 8081

# --- Run both servers: node & http.server ---
CMD bash -c "node /app/server/server.js & cd /app/client && python3 -m http.server 8081"