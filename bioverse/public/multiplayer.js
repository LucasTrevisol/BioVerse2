/* multiplayer.js: cliente Socket.IO do BIOVERSE. Usa globais de index.html (S, AV, app, $, cur, toast, finish). */
const MP = (() => {
  let sock = null, room = null, view = "", tick = null, off = 0, myAns = null, rank = [], saved = false;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pid = (() => {
    let p = null;
    try { p = localStorage.getItem("bioverse.pid"); } catch (e) {}
    if (!p) {
      p = (self.crypto && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36) + "xx";
      try { localStorage.setItem("bioverse.pid", p); } catch (e) {}
    }
    return p;
  })();
  const panel = h => `<div class="panel" style="max-width:600px;margin:24px auto">${h}</div>`;
  const GN = { quiz: "Quiz Battle", escape: "Escape Room: O Código da Glicose" };
  const teamName = t => t === "azul" ? "Equipe azul" : "Equipe vermelha";
  const teamsHtml = t => `<p><b>${t.map(x => teamName(x.team) + ": " + x.score).join(" x ")}</b></p>`;
  const sorted = () => [...room.players].sort((a, b) => b.score - a.score);
  const rk = l => `<table><tr><th>#</th><th>Jogador</th><th>Pts</th></tr>${l.map((p, i) =>
    `<tr${p.id === pid ? ' style="color:var(--cy)"' : ""}><td>${i + 1}</td><td>${esc(p.name)}${p.team ? " (" + p.team + ")" : ""}</td><td>${p.score}</td></tr>`).join("")}</table>`;

  function connect() {
    return new Promise((ok, no) => {
      if (typeof io === "undefined") return no();
      if (!sock) { sock = io({ timeout: 5000 }); bind(); }
      if (sock.connected) return ok();
      const f = () => { clearTimeout(t); ok(); };
      const t = setTimeout(() => { sock.off("connect", f); no(); }, 5000);
      sock.once("connect", f);
    });
  }
  function bind() {
    sock.on("connect", () => {
      if (!room) return;
      sock.emit("room:rejoin", { code: room.code, pid }, r => {
        if (!r.ok) { room = null; toast(r.error); location.hash = "#/library"; } else room = r.room;
      });
    });
    sock.on("disconnect", () => { if (room) toast("Conexão perdida. Tentando reconectar…"); });
    sock.on("room:update", r => { room = r; if (r.state === "lobby") lobby(); });
    sock.on("room:closed", m => { room = null; toast(m); location.hash = "#/library"; });
    sock.on("game:question", showQ);
    sock.on("game:progress", p => { const e = document.getElementById("pg"); if (e) e.textContent = p.answered + "/" + p.total + " responderam"; });
    sock.on("game:reveal", showRev);
    sock.on("game:end", showEnd);
    sock.on("escape:state", showEsc);
    sock.on("escape:end", showEscEnd);
  }
  function leave() {
    clearInterval(tick);
    if (window.BV_GAMES && BV_GAMES.escape) BV_GAMES.escape.stop();
    if (room && sock) sock.emit("room:leave");
    room = null; view = ""; rank = [];
  }
  function route(id, gx) {
    cur = { unmount: leave };
    app.innerHTML = panel("<p>Conectando ao servidor…</p>");
    connect().then(() => id === "join" ? joinForm() : createForm(gx === "escape" ? "escape" : "quiz"), unavailable);
  }
  function unavailable() {
    view = "off";
    app.innerHTML = panel(`<h2 style="margin-top:0">Multiplayer indisponível</h2><p>Não foi possível conectar ao servidor do BIOVERSE. Verifique sua internet ou avise o professor. O modo individual continua funcionando normalmente.</p><button class="btn p" data-go="library">Voltar à biblioteca</button>`);
  }

  function createForm(gm) {
    view = "form";
    app.innerHTML = panel(`<h2 style="margin-top:0">Criar sala: ${GN[gm]}</h2>
      <p><label>Máximo de jogadores<br><input class="n" id="mx" type="number" min="2" max="40" value="10"></label></p>
      <p><label>Tipo de partida<br><select class="n" id="pb"><option value="0">Privada (só com o código)</option><option value="1">Pública (aparece na lista)</option></select></label></p>
      ${gm === "quiz" ? '<p><label><input type="checkbox" id="tm"> Jogar em equipes (azul e vermelha)</label></p>' : '<p class="mut">Modo cooperativo: todos jogam juntos para escapar em até 15 minutos.</p>'}
      <button class="btn p" id="mk">Criar sala</button><button class="btn s" data-go="game/${gm}">Voltar</button>`);
    $("#mk").onclick = () => sock.emit("room:create",
      { pid, name: S.name, av: S.av, max: +$("#mx").value, pub: $("#pb").value === "1", teams: !!$("#tm") && $("#tm").checked, game: gm },
      r => { if (!r.ok) return toast(r.error); room = r.room; lobby(); });
  }
  function joinForm() {
    view = "form";
    app.innerHTML = panel(`<h2 style="margin-top:0">Entrar em uma sala</h2>
      <p><input class="n" id="cd" maxlength="5" placeholder="Código" style="text-transform:uppercase;letter-spacing:4px;width:140px"><input class="n" id="nm" maxlength="16" value="${esc(S.name)}" aria-label="Apelido"></p>
      <button class="btn p" id="go">Entrar</button><button class="btn s" data-go="library">Voltar</button>
      <h3>Salas públicas</h3><div id="pl">Buscando…</div>`);
    const doJoin = c => sock.emit("room:join", { pid, code: c, name: $("#nm").value, av: S.av }, r => {
      if (!r.ok) return toast(r.error);
      room = r.room;
      if (r.late) { view = "wait"; app.innerHTML = panel("<h2 style='margin-top:0'>Partida em andamento</h2><p>Você entra na próxima pergunta.</p>"); }
      else lobby();
    });
    $("#go").onclick = () => doJoin($("#cd").value);
    sock.emit("room:list", null, l => {
      const e = $("#pl"); if (!e) return;
      e.innerHTML = l.length ? l.map(x => `<div class="pl"><b>${esc(x.code)}</b><span class="mut">${esc(GN[x.game] || "")}, ${esc(x.host || "")}, ${x.count}/${x.max}${x.teams ? ", equipes" : ""}</span><button class="btn s" style="margin-left:auto" data-j="${esc(x.code)}">Entrar</button></div>`).join("")
        : "<p class='mut'>Nenhuma sala pública aberta.</p>";
      e.querySelectorAll("[data-j]").forEach(b => b.onclick = () => doJoin(b.dataset.j));
    });
  }

  function lobby() {
    view = "lobby"; saved = false; clearInterval(tick);
    const r = room, host = r.host === pid, m = r.players.find(p => p.id === pid) || {};
    app.innerHTML = panel(`<div style="text-align:center"><b>${esc(GN[r.game] || "")}</b><br><small class="mut">Código da sala</small>
      <div style="font-size:48px;font-weight:800;letter-spacing:8px;color:var(--cy)">${esc(r.code)}</div>
      <button class="btn s" id="cp">Copiar código</button>
      <p class="mut">${r.pub ? "Sala pública" : "Sala privada"}, ${r.players.length}/${r.max} jogadores</p></div>
      ${r.players.map(p => `<div class="pl"><div class="av" style="background:${AV[p.av] || AV[0]}">${esc((p.name[0] || "?").toUpperCase())}</div>
        <div><b>${esc(p.name)}</b>${p.id === pid ? " (você)" : ""}<br><small class="mut">${p.id === r.host ? "Anfitrião" : p.ready ? "Pronto" : "Aguardando"}${p.team ? ", " + teamName(p.team) : ""}</small></div>
        <span class="dot ${p.conn ? "" : "off"}" title="${p.conn ? "Conectado" : "Desconectado"}" style="margin-left:auto"></span></div>`).join("")}
      ${r.teams ? `<p>Sua equipe: <button class="chip ${m.team === "azul" ? "on" : ""}" data-t="azul">Azul</button> <button class="chip ${m.team === "vermelha" ? "on" : ""}" data-t="vermelha">Vermelha</button></p>` : ""}
      <div style="margin-top:16px">${host ? '<button class="btn p" id="st">Iniciar partida</button>' : `<button class="btn p" id="rd">${m.ready ? "Cancelar pronto" : "Estou pronto"}</button>`}<button class="btn s" id="lv">Sair da sala</button></div>`);
    $("#cp").onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(r.code) : Promise.reject()).then(() => toast("Código copiado"), () => toast("Código: " + r.code));
    const st = $("#st"); if (st) st.onclick = () => sock.emit("room:start", null, x => { if (!x.ok) toast(x.error); });
    const rd = $("#rd"); if (rd) rd.onclick = () => sock.emit("room:ready", !m.ready);
    app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => sock.emit("room:team", b.dataset.t));
    $("#lv").onclick = () => { leave(); location.hash = "#/game/" + (r.game || "quiz"); };
  }

  function showQ(q) {
    view = "game"; myAns = null; off = q.serverNow - Date.now(); clearInterval(tick);
    app.innerHTML = `<div class="qg"><div class="panel"><small class="mut">Pergunta ${q.i + 1} de ${q.total}</small>
      <div class="bar" style="margin:8px 0 16px"><i id="br" style="width:100%"></i></div>
      <h2 style="margin:0 0 6px">${esc(q.text)}</h2>
      <div id="op">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>
      <div class="mut" style="margin-top:12px"><span id="st"></span> <span id="pg"></span></div><div id="ex"></div></div>
      <div class="panel"><b>Ranking</b>${rk(rank.length ? rank : sorted())}</div></div>`;
    const bar = $("#br"), tot = q.ms || 15000;
    tick = setInterval(() => { bar.style.width = Math.min(100, Math.max(0, q.endsAt - (Date.now() + off)) / tot * 100) + "%"; }, 100);
    const mark = i => { myAns = i; app.querySelectorAll(".opt").forEach(b => { b.disabled = true; if (+b.dataset.i === i) b.style.borderColor = "var(--pu)"; }); $("#st").textContent = "Resposta enviada."; };
    if (q.answered != null) mark(q.answered);
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (myAns !== null) return;
      const i = +b.dataset.i; mark(i);
      sock.emit("game:answer", { idx: i }, r => { if (!r.ok) toast(r.error || "Resposta não enviada."); });
    });
  }
  function showRev(v) {
    view = "game"; clearInterval(tick); rank = v.ranking;
    if (!$("#ex")) app.innerHTML = `<div class="qg"><div class="panel"><div id="ex"></div></div><div class="panel"></div></div>`;
    app.querySelectorAll(".opt").forEach((b, i) => { b.disabled = true; if (i === v.correct) b.classList.add("ok"); else if (i === myAns) b.classList.add("no"); });
    const a = v.answers.find(x => x.id === pid) || {};
    $("#ex").innerHTML = `<div class="exp"><b>${a.gain ? "Correto! +" + a.gain + " pontos." : (a.ans == null || a.ans < 0 ? "Sem resposta." : "Resposta incorreta.")}</b> ${esc(v.explanation)}</div><p class="mut">A próxima pergunta já vem…</p>`;
    const side = document.querySelector(".qg .panel:last-child");
    if (side) side.innerHTML = "<b>Ranking</b>" + rk(v.ranking) + (v.teams ? teamsHtml(v.teams) : "");
  }
  function showEnd(d) {
    view = "end"; clearInterval(tick);
    const me = d.ranking.find(p => p.id === pid), host = room && room.host === pid;
    if (me && !saved) { saved = true; finish("quiz", { pontos: me.score, tempo: me.time, erros: d.total - me.ok, acertos: me.ok, total: d.total, completo: false }); }
    app.innerHTML = panel(`<h2 style="margin-top:0">Fim da partida</h2><p><b>Vencedor:</b> ${esc(d.winner)}</p>${d.teams ? teamsHtml(d.teams) : ""}
      <div style="overflow-x:auto"><table><tr><th>#</th><th>Jogador</th><th>Pontos</th><th>Acertos</th><th>Tempo</th></tr>
      ${d.ranking.map((p, i) => `<tr${p.id === pid ? ' style="color:var(--cy)"' : ""}><td>${i + 1}</td><td>${esc(p.name)}${p.team ? " (" + p.team + ")" : ""}</td><td>${p.score}</td><td>${p.ok}/${d.total}</td><td>${p.time}s</td></tr>`).join("")}</table></div>
      <div style="margin-top:16px">${host ? '<button class="btn p" id="rm">Revanche</button>' : '<small class="mut">Aguardando o anfitrião para a revanche.</small> '}<button class="btn s" id="bk">Voltar à biblioteca</button></div>`);
    const rm = $("#rm"); if (rm) rm.onclick = () => sock.emit("room:rematch", null, x => { if (!x.ok) toast("Não foi possível iniciar a revanche."); });
    $("#bk").onclick = () => { leave(); location.hash = "#/library"; };
  }
  function showEsc(d) {
    view = "game"; off = d.serverNow - Date.now();
    const ack = r => { if (r && !r.ok && r.error) toast(r.error); };
    BV_GAMES.escape.ui(app, d.s, { order: d.order, me: pid, clock: () => "Tempo restante: " + BV_GAMES.escape.fmt(d.endsAt - (Date.now() + off)),
      onInspect: o => sock.emit("escape:inspect", { o }, ack), onSubmit: v => sock.emit("escape:code", { v }, ack), onHint: () => sock.emit("escape:hint", null, ack) });
  }
  function showEscEnd(d) {
    view = "end"; BV_GAMES.escape.stop();
    const host = room && room.host === pid;
    if (!saved) { saved = true; finish("escape", { pontos: d.pontos, tempo: d.tempo, erros: d.erros, acertos: d.solved, total: d.solved + d.erros, completo: d.escaped }); }
    app.innerHTML = panel(`<h2 style="margin-top:0">${d.escaped ? "Vocês escaparam!" : "O tempo acabou"}</h2><p>${esc(d.fim)}</p>
      <p><b>Pontos:</b> ${d.pontos} &nbsp; <b>Salas:</b> ${d.solved}/${d.total} &nbsp; <b>Tempo:</b> ${d.tempo}s &nbsp; <b>Erros:</b> ${d.erros} &nbsp; <b>Dicas:</b> ${d.dicas}</p>
      <p class="mut">Equipe: ${d.players.map(esc).join(", ")}</p>
      <div style="margin-top:16px">${host ? '<button class="btn p" id="rm">Revanche</button>' : '<small class="mut">Aguardando o anfitrião para a revanche.</small> '}<button class="btn s" id="bk">Voltar à biblioteca</button></div>`);
    const rm = $("#rm"); if (rm) rm.onclick = () => sock.emit("room:rematch", null, x => { if (!x.ok) toast("Não foi possível iniciar a revanche."); });
    $("#bk").onclick = () => { leave(); location.hash = "#/library"; };
  }
  return { route };
})();
