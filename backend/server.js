const http = require("node:http");
const net = require("node:net");
const { WebSocketServer, WebSocket } = require("ws");

const HOST = "ElmaNetwork.Mcsh.io";
const MC_PORT = 25565;
const PORT = Number(process.env.PORT || 8080);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://ahmetefezeynep1982-afk.github.io";
const MAX_CONNECTIONS = 30;
const MAX_PER_IP = 3;
const MAX_BYTES_PER_SECOND = 512 * 1024;

const counts = new Map();
let active = 0;

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, service: "elmanetwork-ws-bridge", active }));
  }
  res.writeHead(404);
  res.end("Not found");
});

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 2 * 1024 * 1024,
  perMessageDeflate: false
});

server.on("upgrade", (req, socket, head) => {
  const origin = req.headers.origin;
  if (origin !== ALLOWED_ORIGIN) {
    socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
    return socket.destroy();
  }
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
  if (active >= MAX_CONNECTIONS || (counts.get(ip) || 0) >= MAX_PER_IP) {
    socket.write("HTTP/1.1 429 Too Many Requests\r\n\r\n");
    return socket.destroy();
  }
  wss.handleUpgrade(req, socket, head, ws => {
    ws.clientIp = ip;
    wss.emit("connection", ws, req);
  });
});

wss.on("connection", ws => {
  active++;
  counts.set(ws.clientIp, (counts.get(ws.clientIp) || 0) + 1);

  const tcp = net.createConnection({ host: HOST, port: MC_PORT });
  let closed = false;
  let byteWindow = 0;
  let windowStart = Date.now();

  const closeBoth = () => {
    if (closed) return;
    closed = true;
    tcp.destroy();
    if (ws.readyState === WebSocket.OPEN) ws.close();
  };

  const cleanup = () => {
    if (closed) return;
    closed = true;
    active = Math.max(0, active - 1);
    const n = (counts.get(ws.clientIp) || 1) - 1;
    if (n <= 0) counts.delete(ws.clientIp); else counts.set(ws.clientIp, n);
    tcp.destroy();
  };

  const connectTimeout = setTimeout(() => {
    if (!tcp.destroyed && !tcp.connecting) return;
    ws.close(1011, "Minecraft connection timeout");
    cleanup();
  }, 10000);

  tcp.once("connect", () => clearTimeout(connectTimeout));
  tcp.on("data", data => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(data, { binary: true }, err => { if (err) closeBoth(); });
      if (ws.bufferedAmount > 2 * 1024 * 1024) closeBoth();
    }
  });
  ws.on("message", (data, isBinary) => {
    if (!isBinary || tcp.destroyed) return closeBoth();
    const now = Date.now();
    if (now - windowStart >= 1000) { windowStart = now; byteWindow = 0; }
    byteWindow += data.length;
    if (byteWindow > MAX_BYTES_PER_SECOND) return closeBoth();
    if (!tcp.write(data) && ws._socket) ws._socket.pause();
  });
  tcp.on("drain", () => { if (ws._socket) ws._socket.resume(); });
  tcp.on("error", () => { if (ws.readyState === WebSocket.OPEN) ws.close(1011, "Minecraft server unavailable"); cleanup(); });
  tcp.on("close", () => { if (ws.readyState === WebSocket.OPEN) ws.close(1000, "Minecraft server closed"); cleanup(); });
  ws.on("close", cleanup);
  ws.on("error", cleanup);
  ws.on("pong", () => { ws.isAlive = true; });
  ws.isAlive = true;
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);
wss.on("close", () => clearInterval(heartbeat));

server.listen(PORT, "0.0.0.0", () => {
  console.log(`ElmaNetwork WS bridge listening on ${PORT}; fixed target ${HOST}:${MC_PORT}`);
});
