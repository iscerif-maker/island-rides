import express from "express";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

let orders = [];
let connectedClients = new Set();

wss.on("connection", (ws) => {
  connectedClients.add(ws);
  ws.send(JSON.stringify({ type: "INITIAL_STATE", payload: { orders } }));

  ws.on("message", (raw) => {
    try {
      const data = JSON.parse(raw);
      if (data.type === "PLACE_ORDER") {
        orders.unshift(data.payload);
        broadcast({ type: "ORDER_CREATED", payload: data.payload, incomingAlert: true });
      } else if (data.type === "UPDATE_ORDER_STATUS") {
        const { orderId, status } = data.payload;
        orders = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
        broadcast({ type: "ORDER_UPDATED", payload: data.payload });
      }
    } catch (e) {
      console.error("WS error:", e);
    }
  });

  ws.on("close", () => connectedClients.delete(ws));
});

function broadcast(msg) {
  const json = JSON.stringify(msg);
  for (const client of connectedClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(json);
    }
  }
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", island: "Koh Rong", ordersCount: orders.length });
});

const distPath = path.join(__dirname, "../dist");
app.use(express.static(distPath));

// Express 5 SPA fallback
app.use((req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

const port = process.env.PORT || 3040;
server.listen(port, () => {
  console.log("Island Panda Delivery Server running at http://localhost:" + port);
});
