/* Escape Room: interface. BV_GAMES.escape = { mount, unmount, ui, stop } (ui e stop também são usados pelo multiplayer.js) */
(window.BV_GAMES = window.BV_GAMES || {}).escape = (() => {
  const C = BV_ESC_CORE;
  let clk = null, api, st, t0, el;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = ms => { const t = Math.max(0, Math.round(ms / 1000)); return String(t / 60 | 0).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  const stop = () => { clearInterval(clk); clk = null; };

  function css() {
    if (document.getElementById("esc-css")) return;
    const s = document.createElement("style"); s.id = "esc-css";
    s.textContent = `.esg{display:grid;grid-template-columns:1.5fr 1fr;gap:16px}@media(max-width:760px){.esg{grid-template-columns:1fr}}
.eos{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin:12px 0}
.eo{display:flex;flex-direction:column;align-items:center;gap:4px;background:linear-gradient(160deg,#1b1840,#0f1a33);border:1px solid var(--line);border-radius:14px;padding:12px;font-size:14px;transition:transform .15s,border-color .15s}
.eo span{font-size:32px}.eo small{color:var(--mut)}.eo:hover:not([disabled]){transform:translateY(-3px);border-color:var(--cy)}.eo[disabled]{opacity:.55;cursor:default}.eo.got{border-color:var(--gr)}
.eseg{display:flex;gap:6px;margin:10px 0}.eseg i{flex:1;height:6px;border-radius:6px;background:var(--bg2)}.eseg i.ok{background:var(--gr)}.eseg i.cur{background:var(--cy)}`;
    document.head.append(s);
  }

  /* Renderiza o estado s em el. ctx: { clock(), order, me, onInspect(o), onSubmit(v), onHint() } */
  function ui(el, s, ctx) {
    css();
    const same = el.dataset.room === String(s.room);
    const keep = same ? ((el.querySelector("#cd") || {}).value || "") : "";
    el.dataset.room = s.room;
    const r = C.ROOMS[Math.min(s.room, C.ROOMS.length - 1)];
    const order = ctx.order || [], ids = order.map(x => x.id);
    const objs = r.objs.map((o, i) => {
      const got = s.clues.some(c => c.r === s.room && c.o === i), own = C.owner(ids, i), mine = !own || own === ctx.me;
      const who = order.find(x => x.id === own);
      return `<button class="eo ${got ? "got" : ""}" data-o="${i}" ${got || !mine ? "disabled" : ""}><span>${o.ic}</span>${esc(o.n)}${got ? " ✓" : (!mine ? `<small>com ${esc(who ? who.name : "outro jogador")}</small>` : "")}</button>`;
    }).join("");
    el.innerHTML = `<div class="esg"><div class="panel">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>Sala ${Math.min(s.room + 1, C.ROOMS.length)} de ${C.ROOMS.length}: ${esc(r.nome)}</b><span class="mut" id="tm"></span></div>
      <div class="eseg">${C.ROOMS.map((_, i) => `<i class="${i < s.room ? "ok" : i === s.room ? "cur" : ""}"></i>`).join("")}</div>
      <p class="mut">${esc(r.intro)}</p><div class="eos">${objs}</div>
      ${s.msg ? `<div class="exp" style="border-left-color:var(--${s.msg.ok ? "gr" : "rd"})">${s.msg.by ? `<b>${esc(s.msg.by)}:</b> ` : ""}${esc(s.msg.text)}</div>` : ""}
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><input class="n" id="cd" maxlength="12" placeholder="Código ou senha" autocomplete="off" aria-label="Código ou senha" style="width:170px"><button class="btn p" id="ok">Testar código</button><button class="btn s" id="hn">Pedir dica (−50 pts)</button></div></div>
      <div class="panel"><b>Inventário</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${s.items.length ? s.items.map(i => `<span class="chip2">🔧 ${esc(i)}</span>`).join("") : '<span class="mut">Nada ainda.</span>'}</div>
      <b style="display:block;margin-top:14px">Pistas encontradas</b>${s.clues.length ? [...s.clues].reverse().map(c => `<p style="margin:8px 0"><b>${esc(c.n)}:</b> ${esc(c.x)}</p>`).join("") : '<p class="mut">Inspecione os objetos da sala.</p>'}</div></div>`;
    const cd = el.querySelector("#cd"); cd.value = keep;
    el.querySelectorAll(".eo").forEach(b => b.onclick = () => ctx.onInspect(+b.dataset.o));
    const go = () => { const v = cd.value.trim(); if (v) ctx.onSubmit(v); };
    el.querySelector("#ok").onclick = go;
    cd.onkeydown = e => { if (e.key === "Enter") go(); };
    el.querySelector("#hn").onclick = () => ctx.onHint();
    stop(); const tm = el.querySelector("#tm"), tick = () => { tm.textContent = ctx.clock(); }; tick(); clk = setInterval(tick, 1000);
  }

  function mount(root, a) {
    el = root; api = a; delete el.dataset.room;
    el.innerHTML = `<div class="panel" style="text-align:center;max-width:620px;margin:20px auto"><h2 style="margin-top:0">Escape Room: O Código da Glicose</h2>
      <p>Você está preso no laboratório. Em cada uma das 4 salas, inspecione os objetos, junte as pistas e digite o código para abrir o cofre e avançar. Pedir dica custa 50 pontos e cada código errado custa 40. Terminar rápido dá bônus.</p>
      <button class="btn p" id="go">Entrar na sala</button></div>`;
    $("#go").onclick = () => { st = C.init(Date.now()); t0 = Date.now(); draw(); };
  }
  function draw() {
    if (st.done) {
      stop();
      el.innerHTML = `<div class="panel" style="max-width:620px;margin:20px auto;text-align:center"><h2 style="margin-top:0">Você escapou!</h2><p>${esc(st.msg.text)}</p><button class="btn p" id="fn">Ver resultado</button></div>`;
      $("#fn").onclick = () => { const secs = Math.round((Date.now() - t0) / 1000);
        api.finish({ pontos: C.score(st, secs), tempo: secs, erros: st.errs, acertos: C.ROOMS.length, total: C.ROOMS.length + st.errs, completo: true }); };
      return;
    }
    ui(el, st, { clock: () => fmt(Date.now() - t0),
      onInspect: o => { C.inspect(st, o); draw(); }, onSubmit: v => { C.submit(st, v); draw(); }, onHint: () => { C.hint(st); draw(); } });
  }
  return { mount, unmount: stop, ui, stop, fmt };
})();
