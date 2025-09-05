import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";

const DEFAULT_PORT = process.env.NODE_ENV === "production" ? 5679 : 5555;
const PORT = Number(process.env.PORT || DEFAULT_PORT);

export type WebSocketIndexed = WebSocket & {
  index: number;
  lastMessage: number;
};

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("WebSocket server is running\n");
});

let index = 0;
let currentText = "";
const wss = new WebSocketServer({ server });

wss.on("listening", () => {
  console.log(`[ws] listening on port ${PORT}`);
});

wss.on("connection", (ws: WebSocketIndexed, req) => {
  ws.index = index++;
  const client = `${req.socket.remoteAddress}:${req.socket.remotePort}`;
  console.log(`[ws] client connected: ${client}`);
  ws.send(currentText);

  ws.on("message", (data, isBinary) => {
    currentText = data.toString();
    wss.clients.forEach((clientSocket) => {
      if (
        clientSocket !== ws &&
        clientSocket.readyState === WebSocket.OPEN &&
        (clientSocket as WebSocketIndexed).index !== ws.index
      ) {
        clientSocket.send(data, { binary: isBinary });
      }
    });
  });

  ws.on("close", () => {
    console.log(`[ws] client disconnected: ${client}`);
  });
});

const HEARTBEAT_MS = 30000;
const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.ping();
    }
  });
}, HEARTBEAT_MS);

wss.on("close", () => clearInterval(interval));

server.listen(PORT);
