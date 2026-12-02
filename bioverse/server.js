/* Servidor do BIOVERSE: serve o site (pasta public/) e faz o relay do multiplayer em /ws */
const http = require("http"), fs = require("fs"), path = require("path");
const { WebSocketServer } = require("ws");

const PUBLIC = path.join(__dirname, "public");
const PORT = process.env.PORT || 3000;
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon" };

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split("?")[0]); } catch (e) { res.writeHead(400); return res.end(); }
  if (p === "/healthz") { res.writeHead(200); return res.end("ok"); }
  if (p.endsWith("/")) p += "index.html";
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end("Proibido"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("Não encontrado"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

/* Relay: {t:"hello",room,id} coloca o socket na sala; qualquer outra mensagem vai para os demais da sala. */
const rooms = new Map();
const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 32 * 1024 });

function leave(ws) {
  if (!ws.room) return;
  const set = rooms.get(ws.room);
  if (set) {
    set.delete(ws);
    const msg = JSON.stringify({ t: "leave", id: ws.pid, room: ws.room });
    for (const c of set) if (c.readyState === 1) c.send(msg);
    if (!set.size) rooms.delete(ws.room);
  }
  ws.room = null;
}

wss.on("connection", ws => {
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });
  ws.on("message", raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== "object") return;
    if (m.t === "hello") {
      leave(ws);
      ws.room = String(m.room || "").toUpperCase().slice(0, 8); ws.pid = String(m.id || "").slice(0, 16);
      if (!ws.room) return;
      if (!rooms.has(ws.room)) rooms.set(ws.room, new Set());
      rooms.get(ws.room).add(ws);
      return;
    }
    if (!ws.room) return;
    const out = raw.toString();
    for (const c of rooms.get(ws.room) || []) if (c !== ws && c.readyState === 1) c.send(out);
  });
  ws.on("close", () => leave(ws));
  ws.on("error", () => {});
});

/* heartbeat: derruba conexões mortas (proxies de hospedagem fecham sockets ociosos) */
setInterval(() => wss.clients.forEach(ws => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; ws.ping(); }), 30000);

server.listen(PORT, () => console.log("BIOVERSE rodando na porta " + PORT));
