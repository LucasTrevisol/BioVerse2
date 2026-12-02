/* Desafio do Conhecimento: jogo independente (index.html) carregado em iframe dentro do palco do BIOVERSE */
(() => {
  const scene = vb => {
    const opts = [["A", 420, 400, "#e0e7ff"], ["B", 820, 400, "#e0e7ff"], ["C", 420, 520, "#bbf7d0"], ["D", 820, 520, "#e0e7ff"]];
    const cards = opts.map(([l, x, y, f]) => `<rect x="${x}" y="${y}" width="360" height="90" rx="22" fill="${f}" fill-opacity=".95" stroke="${l === "C" ? "#16a34a" : "#a5b4fc"}" stroke-width="${l === "C" ? 6 : 3}"/><circle cx="${x + 48}" cy="${y + 45}" r="24" fill="${l === "C" ? "#16a34a" : "#4f46e5"}"/><text x="${x + 48}" y="${y + 54}" font-size="26" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">${l}</text><rect x="${x + 90}" y="${y + 36}" width="${l === "B" ? 190 : 230}" height="14" rx="7" fill="#4f46e5" opacity=".35"/><rect x="${x + 90}" y="${y + 58}" width="120" height="10" rx="5" fill="#4f46e5" opacity=".2"/>`).join("");
    const tiles = [["H", 1], ["O", 8], ["Na", 11]].map(([s, n], i) => `<g transform="translate(${1250 + i * 100} ${200 + i * 70})"><rect width="86" height="86" rx="14" fill="#fff" fill-opacity=".15" stroke="#a5b4fc" stroke-width="3"/><text x="8" y="24" font-size="16" fill="#c7d2fe" font-family="sans-serif">${n}</text><text x="43" y="63" font-size="36" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">${s}</text></g>`).join("");
    return BV.svg(vb, `<linearGradient id="dbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#4f46e5"/></linearGradient>`,
      `<rect width="1600" height="900" fill="url(#dbg)"/>
      <g fill="none" stroke="#a5b4fc" stroke-opacity=".3" stroke-width="3"><ellipse cx="210" cy="560" rx="150" ry="50" transform="rotate(-30 210 560)"/><ellipse cx="210" cy="560" rx="150" ry="50" transform="rotate(30 210 560)"/><ellipse cx="210" cy="560" rx="150" ry="50"/></g>
      <circle cx="210" cy="560" r="16" fill="#22d3ee"/>
      ${BV.hex(150, 200, 60, "#22d3ee", .35, "float")}${BV.hex(300, 330, 36, "#a78bfa", .45, "float f2")}${BV.hex(1450, 700, 70, "#22d3ee", .3, "float f3")}${BV.hex(1330, 560, 38, "#34d399", .45, "float")}
      ${tiles}
      <rect x="420" y="150" width="760" height="210" rx="30" fill="#fff" fill-opacity=".96"/>
      <text x="500" y="290" font-size="150" font-weight="800" fill="#4f46e5" font-family="sans-serif">?</text>
      <rect x="640" y="200" width="460" height="18" rx="9" fill="#0f172a" opacity=".75"/><rect x="640" y="240" width="400" height="18" rx="9" fill="#0f172a" opacity=".45"/><rect x="640" y="280" width="300" height="18" rx="9" fill="#0f172a" opacity=".25"/>
      ${cards}
      <rect x="420" y="690" width="760" height="14" rx="7" fill="#fff" fill-opacity=".2"/><rect x="420" y="690" width="470" height="14" rx="7" fill="#22d3ee"/>`);
  };
  function demo(el, api) {
    el.style.padding = "0";
    el.innerHTML = '<iframe title="Desafio do Conhecimento" src="games/desafio-do-conhecimento/index.html" style="width:100%;height:100%;border:0;background:#f8fafc;padding-top:44px;box-sizing:border-box" allow="fullscreen"></iframe>';
    const f = el.firstChild;
    const on = e => { if (e.source === f.contentWindow && e.data && e.data.bv === "score") api.score(Math.min(100, Math.max(0, Math.round(+e.data.pts / 10) || 0))); };
    addEventListener("message", on);
    return () => removeEventListener("message", on);
  }
  BV.games["desafio-do-conhecimento"] = {
    scene, demo, logo: "DESAFIO DO<br>CONHECIMENTO", sub: "Quiz de Biologia e Química com multiplayer",
    buttons: [["JOGAR", "play"], ["BIBLIOTECA", "lib"], ["CONFIGURAÇÕES", "cfg"]]
  };
})();
