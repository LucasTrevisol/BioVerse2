/* Supermercado dos Carboidratos: classificação por arrastar e soltar (mouse e toque). Contrato: BV_GAMES.market = { mount, unmount } */
(window.BV_GAMES = window.BV_GAMES || {}).market = (() => {
  const CATS = {
    amido: { n: "Rico em amido", ic: "🌾", d: "Amido: polissacarídeo que é a reserva energética dos vegetais." },
    acuc: { n: "Com açúcares simples", ic: "🍯", d: "Glicose, frutose e sacarose: açúcares que fornecem energia rápida." },
    lact: { n: "Com lactose", ic: "🥛", d: "Lactose: dissacarídeo do leite, formado por glicose + galactose." },
    fib: { n: "Fonte de fibras (celulose)", ic: "🥬", d: "Celulose: função estrutural na parede celular vegetal. Não é digerida por humanos, mas atua como fibra alimentar." }
  };
  const FOODS = [
    ["Arroz", "🍚", "amido", "O arroz é rico em amido."], ["Batata", "🥔", "amido", "A batata acumula amido como reserva."],
    ["Pão", "🍞", "amido", "O pão é feito de farinha, rica em amido."], ["Macarrão", "🍝", "amido", "A massa vem de cereais, ricos em amido."],
    ["Milho", "🌽", "amido", "O milho armazena amido nos grãos."],
    ["Açúcar de mesa", "🍬", "acuc", "O açúcar de mesa é sacarose (glicose + frutose)."], ["Mel", "🍯", "acuc", "O mel tem principalmente frutose e glicose."],
    ["Uva", "🍇", "acuc", "A uva é fonte de glicose e frutose."], ["Melancia", "🍉", "acuc", "As frutas contêm açúcares como frutose e glicose."],
    ["Leite", "🥛", "lact", "O leite contém lactose."], ["Iogurte natural", "🥣", "lact", "Derivados do leite contêm lactose."],
    ["Leite em pó", "🥫", "lact", "O leite em pó mantém a lactose do leite."],
    ["Alface", "🥬", "fib", "Folhas são fonte de fibras: a celulose da parede celular."], ["Couve", "🥬", "fib", "A couve é rica em fibras (celulose)."],
    ["Brócolis", "🥦", "fib", "Vegetais fornecem fibras, que têm celulose."], ["Espinafre", "🥬", "fib", "Folhas verdes são fontes de fibras."],
    ["Repolho", "🥬", "fib", "O repolho tem muita fibra alimentar."]
  ];
  const ROUNDS = 3;
  let el, api, st, items, sel, ghost;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function css() {
    if (document.getElementById("mk-css")) return;
    const s = document.createElement("style"); s.id = "mk-css";
    s.textContent = `.mk{display:grid;grid-template-columns:1.2fr 1fr;gap:16px}@media(max-width:760px){.mk{grid-template-columns:1fr}}
.shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:10px;margin:14px 0}
.food{display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:10px;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;font-size:14px}
.food span{font-size:30px}.food.sel{border-color:var(--cy);box-shadow:0 0 0 2px #2de2e655}
.ghost{position:fixed;pointer-events:none;z-index:70;opacity:.9;transform:scale(1.08)}
.carts{display:grid;gap:10px}.cart{border:2px dashed var(--line);border-radius:14px;padding:10px;min-height:84px}
.cart.over{border-color:var(--gr);background:#34d39914}.cart .in{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.chip2{background:#ffffff14;border-radius:10px;padding:3px 9px;font-size:13px}`;
    document.head.append(s);
  }
  function mount(root, a) {
    el = root; api = a; css();
    st = { r: 0, pts: 0, ok: 0, err: 0, placed: { amido: [], acuc: [], lact: [], fib: [] } };
    el.innerHTML = `<div class="panel" style="text-align:center;max-width:620px;margin:20px auto"><h2 style="margin-top:0">Supermercado dos Carboidratos</h2>
      <p>Em ${ROUNDS} rodadas, leve cada alimento da prateleira ao carrinho certo: amido, açúcares simples, lactose ou fibras (celulose). Arraste o alimento, ou toque nele e depois no carrinho. Cada acerto vale 50 pontos; quando errar, você recebe uma explicação.</p>
      <button class="btn p" id="go">Começar as compras</button></div>`;
    $("#go").onclick = round;
  }
  function round() {
    sel = null;
    items = shuffle(Object.keys(CATS).flatMap(k => shuffle(FOODS.filter(f => f[2] === k)).slice(0, 2))).map(f => ({ f, done: false }));
    el.innerHTML = `<div class="mk"><div class="panel"><b>Rodada ${st.r + 1} de ${ROUNDS}</b> <span class="mut">Pontos: <span id="pt">${st.pts}</span></span>
      <div class="shelf" id="shelf">${items.map((x, i) => `<button class="food" data-i="${i}"><span>${x.f[1]}</span>${x.f[0]}</button>`).join("")}</div>
      <div class="exp" id="msg" hidden></div></div>
      <div class="carts">${Object.entries(CATS).map(([k, c]) => `<div class="cart" data-k="${k}" tabindex="0" role="button" aria-label="Carrinho: ${c.n}"><b>${c.ic} ${c.n}</b><div class="in"></div></div>`).join("")}</div></div>`;
    el.querySelectorAll(".food").forEach(bind);
    el.querySelectorAll(".cart").forEach(c => {
      c.onclick = () => { if (sel != null) drop(sel, c.dataset.k); };
      c.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && sel != null) { e.preventDefault(); drop(sel, c.dataset.k); } };
    });
  }
  const cartAt = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest(".cart"); };
  function bind(btn) {
    let sx = null, sy, moved = false;
    btn.onpointerdown = e => { sx = e.clientX; sy = e.clientY; moved = false; btn.setPointerCapture(e.pointerId); };
    btn.onpointermove = e => {
      if (sx == null) return;
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
        moved = true; ghost = btn.cloneNode(true); ghost.className = "food ghost"; ghost.style.width = btn.offsetWidth + "px"; document.body.append(ghost);
      }
      if (ghost) {
        ghost.style.left = e.clientX - btn.offsetWidth / 2 + "px"; ghost.style.top = e.clientY - 30 + "px";
        const c = cartAt(e.clientX, e.clientY);
        el.querySelectorAll(".cart").forEach(x => x.classList.toggle("over", x === c));
      }
    };
    const end = e => {
      const was = sx != null; sx = null;
      clearGhost();
      if (!was) return;
      if (moved) { const c = e && cartAt(e.clientX, e.clientY); if (c) drop(+btn.dataset.i, c.dataset.k); }
      else { sel = sel === btn.dataset.i ? null : btn.dataset.i; el.querySelectorAll(".food").forEach(b => b.classList.toggle("sel", b.dataset.i === sel)); }
    };
    btn.onpointerup = end;
    btn.onpointercancel = () => end(null);
    btn.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel = sel === btn.dataset.i ? null : btn.dataset.i; el.querySelectorAll(".food").forEach(b => b.classList.toggle("sel", b.dataset.i === sel)); } };
  }
  function clearGhost() { if (ghost) { ghost.remove(); ghost = null; } if (el) el.querySelectorAll(".cart").forEach(c => c.classList.remove("over")); }
  function drop(i, k) {
    i = +i; const x = items[i];
    if (!x || x.done) return;
    const msg = $("#msg"); msg.hidden = false; sel = null;
    if (x.f[2] === k) {
      x.done = true; st.ok++; st.pts += 50; st.placed[k].push(x.f[0]);
      el.querySelector(`.food[data-i="${i}"]`).remove();
      el.querySelector(`.cart[data-k="${k}"] .in`).insertAdjacentHTML("beforeend", `<span class="chip2">${x.f[1]} ${x.f[0]}</span>`);
      msg.style.borderLeftColor = "var(--gr)"; msg.textContent = "Correto! " + x.f[3];
      $("#pt").textContent = st.pts;
      if (items.every(y => y.done)) setTimeout(next, 900);
    } else {
      st.err++;
      el.querySelectorAll(".food").forEach(b => b.classList.remove("sel"));
      msg.style.borderLeftColor = "var(--rd)";
      msg.textContent = `${x.f[0]} não vai em “${CATS[k].n}”. ${x.f[3]} Tente de novo.`;
    }
  }
  function next() {
    st.r++;
    if (st.r < ROUNDS) return round();
    const bonus = st.err === 0 ? 100 : 0;
    el.innerHTML = `<div class="panel" style="max-width:680px;margin:20px auto"><h2 style="margin-top:0">Análise das suas compras</h2>
      ${Object.entries(CATS).map(([k, c]) => `<p><b>${c.ic} ${c.n}:</b> ${[...new Set(st.placed[k])].join(", ") || "nenhum item"}<br><span class="mut">${c.d}</span></p>`).join("")}
      <p><b>Acertos:</b> ${st.ok} &nbsp; <b>Erros:</b> ${st.err} ${bonus ? "&nbsp; <b>Bônus sem erros:</b> +100" : ""}</p>
      <p class="mut">Um mesmo alimento pode ter mais de um tipo de carboidrato; aqui você classificou pelo mais característico.</p>
      <button class="btn p" id="fn">Finalizar compras</button></div>`;
    $("#fn").onclick = () => api.finish({ pontos: st.pts + bonus, erros: st.err, acertos: st.ok, total: st.ok + st.err, completo: true });
  }
  return { mount, unmount() { clearGhost(); } };
})();
