const express = require("express"), http = require("http"), path = require("path");
const { Server } = require("socket.io");
const QS = require("./server/questions");
const ESC = require("./public/games/escape-core");

const app = express();
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_, r) => r.send("ok"));
const server = http.createServer(app), io = new Server(server);

const ROOMS = new Map();
const Q_MS = 15000, REVEAL_MS = 5000, N_Q = 8, GRACE_MS = 20000;
const TEAMS = ["azul", "vermelha"], ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mkCode = () => { let c; do c = Array.from({ length: 5 }, () => ALPHA[Math.random() * ALPHA.length | 0]).join(""); while (ROOMS.has(c)); return c; };
const clean = (s, d) => String(s ?? "").replace(/[<>]/g, "").trim().slice(0, 16) || d;
const validPid = p => typeof p === "string" && p.length >= 8 && p.length <= 64;
const plist = r => [...r.players.values()];
const active = r => plist(r).filter(p => p.conn);

// Estado enviado aos clientes (nunca inclui respostas corretas)
const view = r => ({ game: r.game, code: r.code, host: r.host, max: r.max, pub: r.pub, teams: r.teams, state: r.state,
  players: plist(r).map(p => ({ id: p.id, name: p.name, av: p.av, ready: p.ready, team: p.team, score: p.score, ok: p.ok, conn: p.conn })) });
const sync = r => { io.to(r.code).emit("room:update", view(r)); if (r.game === "escape" && r.state === "playing") escSync(r); };
const ranking = r => plist(r).sort((a, b) => b.score - a.score || a.time - b.time)
  .map(p => ({ id: p.id, name: p.name, av: p.av, team: p.team, score: p.score, ok: p.ok, time: Math.round(p.time / 1000), conn: p.conn }));
const teamScores = r => r.teams ? TEAMS.map(t => ({ team: t, score: plist(r).filter(p => p.team === t).reduce((s, p) => s + p.score, 0) })) : null;

function close(r, msg) {
  clearTimeout(r.timer);
  ROOMS.delete(r.code);
  io.to(r.code).emit("room:closed", msg || "A sala foi encerrada.");
  io.in(r.code).socketsLeave(r.code);
}
function drop(r, p) {
  clearTimeout(p.grace);
  r.players.delete(p.id);
  const s = io.sockets.sockets.get(p.sid);
  if (s) { s.leave(r.code); s.data = {}; }
  if (!r.players.size) return close(r);
  if (r.host === p.id) r.host = (active(r)[0] || plist(r)[0]).id; // anfitrião saiu: passa o comando
  sync(r);
  if (r.state === "playing" && r.game === "quiz") checkAll(r);
}

function nextQ(r) {
  r.i++;
  if (r.i >= r.qs.length) return end(r);
  const q = r.qs[r.i];
  r.phase = "q"; r.qStart = Date.now();
  r.players.forEach(p => { p.ans = null; p.gain = 0; });
  r.cur = { i: r.i, total: r.qs.length, text: q.t, options: q.o, endsAt: r.qStart + Q_MS, ms: Q_MS, serverNow: Date.now() };
  io.to(r.code).emit("game:question", r.cur);
  r.timer = setTimeout(() => reveal(r), Q_MS);
}
function checkAll(r) {
  if (r.phase !== "q") return;
  const a = active(r);
  if (a.length && a.every(p => p.ans !== null)) return reveal(r);
  io.to(r.code).emit("game:progress", { answered: a.filter(p => p.ans !== null).length, total: a.length });
}
function reveal(r) {
  if (r.phase !== "q") return;
  clearTimeout(r.timer);
  r.phase = "r";
  const q = r.qs[r.i];
  r.players.forEach(p => { if (p.ans === null) p.time += Q_MS; });
  r.rev = { i: r.i, correct: q.c, explanation: q.e, ranking: ranking(r), teams: teamScores(r),
    answers: plist(r).map(p => ({ id: p.id, ans: p.ans, gain: p.gain })) };
  io.to(r.code).emit("game:reveal", r.rev);
  sync(r);
  r.timer = setTimeout(() => nextQ(r), REVEAL_MS);
}
function end(r) {
  r.state = "done"; r.phase = "e";
  const d = r.endData = { ranking: ranking(r), teams: teamScores(r), total: r.qs.length };
  if (d.teams) {
    const w = [...d.teams].sort((a, b) => b.score - a.score);
    d.winner = w[0].score === w[1].score ? "Empate" : "Equipe " + w[0].team;
  } else d.winner = d.ranking[0] ? d.ranking[0].name : "";
  io.to(r.code).emit("game:end", d);
  sync(r);
}

// ---- Escape Room cooperativa ----
const escOrder = r => active(r).map(p => ({ id: p.id, name: p.name }));
function escSync(r) {
  if (!r.es) return;
  io.to(r.code).emit("escape:state", { s: r.es, order: escOrder(r), endsAt: r.es.t0 + ESC.LIMIT_MS, serverNow: Date.now() });
}
function escEnd(r, escaped) {
  if (r.state !== "playing" || !r.es) return;
  clearTimeout(r.timer);
  const tempo = Math.round((Date.now() - r.es.t0) / 1000), solved = Math.min(r.es.room, ESC.ROOMS.length);
  r.state = "done";
  r.endData = { escaped, solved, total: ESC.ROOMS.length, pontos: escaped ? ESC.score(r.es, tempo) : solved * 100,
    tempo, erros: r.es.errs, dicas: r.es.hints, players: plist(r).map(p => p.name), fim: r.es.msg ? r.es.msg.text : "" };
  io.to(r.code).emit("escape:end", r.endData);
  sync(r);
}

io.on("connection", sock => {
  const A = f => typeof f === "function" ? f : () => {};
  const me = () => {
    const r = ROOMS.get(sock.data.code), p = r && r.players.get(sock.data.pid);
    return p ? { r, p } : {};
  };
  const leaveCur = () => { const { r, p } = me(); if (r) drop(r, p); };
  const attach = (r, p) => { p.sid = sock.id; p.conn = true; clearTimeout(p.grace); sock.join(r.code); sock.data = { code: r.code, pid: p.id }; };
  const newP = d => ({ id: d.pid, name: clean(d.name, "Jogador"), av: Math.max(0, Math.min(5, d.av | 0)),
    ready: false, team: null, score: 0, ok: 0, time: 0, ans: null, gain: 0, conn: true });
  const balance = r => TEAMS.map(t => [t, plist(r).filter(p => p.team === t).length]).sort((a, b) => a[1] - b[1])[0][0];

  sock.on("room:create", (d, cb) => {
    cb = A(cb); d = d || {};
    if (!validPid(d.pid)) return cb({ ok: false, error: "Identificação inválida." });
    leaveCur();
    const r = { code: mkCode(), host: d.pid, max: Math.max(2, Math.min(40, (d.max | 0) || 10)), pub: !!d.pub, game: d.game === "escape" ? "escape" : "quiz", teams: d.game !== "escape" && !!d.teams,
      state: "lobby", players: new Map(), qs: [], i: -1, timer: null, phase: null };
    const p = newP(d);
    if (r.teams) p.team = TEAMS[0];
    r.players.set(p.id, p); ROOMS.set(r.code, r); attach(r, p);
    cb({ ok: true, room: view(r) });
  });

  sock.on("room:join", (d, cb) => {
    cb = A(cb); d = d || {};
    if (!validPid(d.pid)) return cb({ ok: false, error: "Identificação inválida." });
    const r0 = ROOMS.get(String(d.code || "").toUpperCase().trim());
    if (!r0) return cb({ ok: false, error: "Código inválido. Confira e tente de novo." });
    if (r0.state === "done") return cb({ ok: false, error: "Esta partida já foi encerrada." });
    leaveCur();
    const r = ROOMS.get(r0.code);
    if (!r) return cb({ ok: false, error: "A sala foi encerrada." });
    let p = r.players.get(d.pid);
    if (!p) {
      if (r.players.size >= r.max) return cb({ ok: false, error: "A sala está cheia." });
      p = newP(d);
      if (r.teams) p.team = balance(r);
      if (r.state === "playing") p.ans = -1; // entra na próxima pergunta
      r.players.set(p.id, p);
    }
    attach(r, p);
    cb({ ok: true, room: view(r), late: r.state === "playing" });
    sync(r);
  });

  sock.on("room:rejoin", (d, cb) => {
    cb = A(cb); d = d || {};
    const r = ROOMS.get(String(d.code || "").toUpperCase()), p = r && r.players.get(d.pid);
    if (!p) return cb({ ok: false, error: "Não foi possível voltar à sala." });
    attach(r, p);
    cb({ ok: true, room: view(r) });
    sync(r);
    if (r.state === "playing") {
      if (r.phase === "q") sock.emit("game:question", { ...r.cur, serverNow: Date.now(), answered: p.ans !== null && p.ans >= 0 ? p.ans : null });
      else if (r.rev) sock.emit("game:reveal", r.rev);
    } else if (r.state === "done" && r.endData) sock.emit(r.game === "escape" ? "escape:end" : "game:end", r.endData);
  });

  sock.on("room:ready", v => { const { r, p } = me(); if (r && r.state === "lobby") { p.ready = !!v; sync(r); } });
  sock.on("room:team", t => { const { r, p } = me(); if (r && r.state === "lobby" && r.teams && TEAMS.includes(t)) { p.team = t; sync(r); } });

  sock.on("room:start", (_, cb) => {
    cb = A(cb); const { r, p } = me();
    if (!r || r.host !== p.id) return cb({ ok: false, error: "Só o anfitrião pode iniciar." });
    if (r.state !== "lobby") return cb({ ok: false, error: "A partida já começou." });
    const wait = active(r).filter(x => x.id !== r.host && !x.ready);
    if (wait.length) return cb({ ok: false, error: "Aguardando " + wait.length + " jogador(es) ficarem prontos." });
    if (r.teams && new Set(active(r).map(x => x.team)).size < 2) return cb({ ok: false, error: "Cada equipe precisa de pelo menos um jogador." });
    r.players.forEach(x => { x.score = 0; x.ok = 0; x.time = 0; x.ans = null; });
    if (r.game === "escape") {
      r.state = "playing"; r.es = ESC.init(Date.now()); r.endData = null;
      r.timer = setTimeout(() => escEnd(r, false), ESC.LIMIT_MS);
      cb({ ok: true }); sync(r); return;
    }
    r.qs = shuffle(QS).slice(0, N_Q).map(q => { const o = shuffle([q[1], ...q[2]]); return { t: q[0], o, c: o.indexOf(q[1]), e: q[3] }; });
    r.state = "playing"; r.i = -1; r.rev = null; r.endData = null;
    sync(r); cb({ ok: true }); nextQ(r);
  });

  sock.on("game:answer", (d, cb) => {
    cb = A(cb); const { r, p } = me();
    if (!r || r.state !== "playing" || r.phase !== "q") return cb({ ok: false, error: "Não há pergunta aberta." });
    const q = r.qs[r.i], i = d && d.idx;
    if (!Number.isInteger(i) || i < 0 || i >= q.o.length) return cb({ ok: false, error: "Resposta inválida." });
    if (p.ans === -1) return cb({ ok: false, error: "Você entra na próxima pergunta." });
    if (p.ans !== null) return cb({ ok: false, error: "Resposta já enviada." });
    const t = Date.now() - r.qStart;
    if (t > Q_MS + 300) return cb({ ok: false, error: "Tempo esgotado." });
    p.ans = i; p.time += Math.min(t, Q_MS);
    p.gain = i === q.c ? 100 + Math.round(100 * Math.max(0, 1 - t / Q_MS)) : 0;
    if (p.gain) { p.score += p.gain; p.ok++; }
    cb({ ok: true });
    checkAll(r);
  });

  sock.on("room:rematch", (_, cb) => {
    cb = A(cb); const { r, p } = me();
    if (!r || r.host !== p.id || r.state !== "done") return cb({ ok: false });
    clearTimeout(r.timer);
    r.state = "lobby"; r.phase = null; r.es = null; r.endData = null;
    r.players.forEach(x => { x.score = 0; x.ok = 0; x.time = 0; x.ready = false; });
    sync(r); cb({ ok: true });
  });

  const escCtx = cb => { cb = A(cb); const { r, p } = me(); return (r && p && r.state === "playing" && r.es) ? { cb, r, p } : { cb }; };
  sock.on("escape:inspect", (d, cb) => {
    const c = escCtx(cb); if (!c.r) return c.cb({ ok: false });
    const o = d && d.o; if (!Number.isInteger(o)) return c.cb({ ok: false });
    const own = ESC.owner(escOrder(c.r).map(x => x.id), o);
    if (own && own !== c.p.id) return c.cb({ ok: false, error: "Este objeto está com outro jogador." });
    const res = ESC.inspect(c.r.es, o); c.cb(res); escSync(c.r);
  });
  sock.on("escape:code", (d, cb) => {
    const c = escCtx(cb); if (!c.r) return c.cb({ ok: false });
    const v = d && d.v; if (typeof v !== "string" || v.length > 12) return c.cb({ ok: false, error: "Código inválido." });
    if (Date.now() - (c.p.lastTry || 0) < 700) return c.cb({ ok: false, error: "Aguarde um instante antes de tentar de novo." });
    c.p.lastTry = Date.now();
    const res = ESC.submit(c.r.es, v, c.p.name); c.cb({ ok: res.ok });
    if (res.done) escEnd(c.r, true); else escSync(c.r);
  });
  sock.on("escape:hint", (_, cb) => {
    const c = escCtx(cb); if (!c.r) return c.cb({ ok: false });
    const res = ESC.hint(c.r.es); c.cb(res); escSync(c.r);
  });
  sock.on("room:leave", leaveCur);
  sock.on("room:list", (_, cb) => A(cb)([...ROOMS.values()].filter(r => r.pub && r.state === "lobby" && r.players.size < r.max)
    .map(r => ({ code: r.code, count: r.players.size, max: r.max, teams: r.teams, game: r.game, host: (r.players.get(r.host) || {}).name }))));

  sock.on("disconnect", () => {
    const { r, p } = me();
    if (!p || p.sid !== sock.id) return;
    p.conn = false; sync(r);
    p.grace = setTimeout(() => drop(r, p), GRACE_MS); // reconexão permitida por 20 s
    if (r.state === "playing" && r.game === "quiz") checkAll(r);
  });
});

server.listen(process.env.PORT || 3000, () => console.log("BIOVERSE no ar na porta " + (process.env.PORT || 3000)));
