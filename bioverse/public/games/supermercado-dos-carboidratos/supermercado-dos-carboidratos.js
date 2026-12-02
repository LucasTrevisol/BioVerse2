/* Supermercado dos Carboidratos: jogo independente (index.html) carregado em iframe dentro do palco do BIOVERSE */
(() => {
  const scene = vb => BV.svg(vb, `<linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecfdf5"/><stop offset="1" stop-color="#bbf7d0"/></linearGradient>`,
    `<rect width="1600" height="900" fill="url(#sbg)"/>
    <g>${Array.from({length: 21}, (_, i) => `<rect x="${i * 80}" y="0" width="80" height="60" fill="${i % 2 ? "#fff" : "#16a34a"}"/>`).join("")}</g>
    <rect y="60" width="1600" height="8" fill="#15803d"/>
    <g fill="#fff" stroke="#16a34a" stroke-width="4"><rect x="120" y="300" width="560" height="14" rx="7"/><rect x="120" y="470" width="560" height="14" rx="7"/><rect x="920" y="300" width="560" height="14" rx="7"/><rect x="920" y="470" width="560" height="14" rx="7"/></g>
    ${[["#f59e0b",180],["#ec4899",300],["#3b82f6",420],["#16a34a",540]].map(([c, x]) => BV.hex(x, 245, 42, c, .85, "float") + BV.hex(x + 800, 245, 42, c, .85, "float f2") + BV.hex(x, 415, 36, c, .7, "float f3") + BV.hex(x + 800, 415, 36, c, .7, "float")).join("")}
    <g transform="translate(700 560)" fill="none" stroke="#15803d" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0h40l40 150h170l30-110H60"/><circle cx="110" cy="200" r="20" fill="#15803d"/><circle cx="230" cy="200" r="20" fill="#15803d"/></g>
    <rect y="760" width="1600" height="140" fill="#15803d" opacity=".18"/>`);
  function demo(el, api) {
    el.style.padding = "0";
    el.innerHTML = '<iframe title="Supermercado dos Carboidratos" src="games/supermercado-dos-carboidratos/index.html" style="width:100%;height:100%;border:0;background:#f8fafc;padding-top:44px;box-sizing:border-box" allow="fullscreen"></iframe>';
    const f = el.firstChild;
    const on = e => { if (e.source === f.contentWindow && e.data && e.data.bv === "score") api.score(Math.min(100, Math.max(0, Math.round(+e.data.pts / 10) || 0))); };
    addEventListener("message", on);
    return () => removeEventListener("message", on);
  }
  BV.games["supermercado-dos-carboidratos"] = {
    scene, demo, logo: "SUPERMERCADO DOS<br>CARBOIDRATOS", sub: "Monte o carrinho certo: amido, açúcar, lactose ou fibra?",
    buttons: [["JOGAR", "play"], ["BIBLIOTECA", "lib"], ["CONFIGURAÇÕES", "cfg"]]
  };
})();
