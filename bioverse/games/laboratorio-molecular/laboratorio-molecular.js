/* Laboratório Molecular: tela inicial futurista + demonstração de bancada */
(() => {
  const S = [
    { n: "Glicose", col: "#22d3ee", c: "Monossacarídeo", f: "C₆H₁₂O₆", fn: "Fonte imediata de energia para as células.", o: "Frutas, mel e sangue (glicemia).", x: "Não confunda com o glicogênio, que é a reserva dos animais." },
    { n: "Frutose", col: "#fbbf24", c: "Monossacarídeo", f: "C₆H₁₂O₆", fn: "Fonte de energia.", o: "Frutas e mel.", x: "É isômera da glicose: mesma fórmula, estrutura diferente." },
    { n: "Sacarose", col: "#f1f5f9", c: "Dissacarídeo", f: "C₁₂H₂₂O₁₁", fn: "Fonte de energia após a digestão.", o: "Cana-de-açúcar e açúcar de mesa.", x: "Glicose + frutose. É dissacarídeo, não monossacarídeo." },
    { n: "Lactose", col: "#bae6fd", c: "Dissacarídeo", f: "C₁₂H₂₂O₁₁", fn: "Fonte de energia.", o: "Leite.", x: "Glicose + galactose; a lactase a quebra." },
    { n: "Amido", col: "#a78bfa", c: "Polissacarídeo", f: "(C₆H₁₀O₅)n", fn: "Reserva de energia dos vegetais.", o: "Arroz, batata, milho e trigo.", x: "O iodo o colore de azul-escuro." },
    { n: "Glicogênio", col: "#f472b6", c: "Polissacarídeo", f: "(C₆H₁₀O₅)n", fn: "Reserva de energia dos animais (também ocorre em fungos).", o: "Fígado e músculos.", x: "Muito ramificado; libera glicose quando o corpo precisa." },
    { n: "Celulose", col: "#86efac", c: "Polissacarídeo", f: "(C₆H₁₀O₅)n", fn: "Estrutural: parede celular vegetal.", o: "Vegetais e fibras.", x: "Humanos não a digerem como fonte de glicose, mas ela é fibra alimentar." }
  ];
  const tube = col => `<svg viewBox="0 0 48 92" aria-hidden="true"><rect x="8" y="4" width="32" height="84" rx="16" fill="#0ea5e91a" stroke="#7dd3fc" stroke-width="2"/><path d="M10 40h28v34a14 14 0 01-28 0z" fill="${col}" opacity=".85"/><circle cx="20" cy="66" r="3" fill="#fff" opacity=".7"/></svg>`;
  const scene = vb => {
    const tubes = ["#22d3ee", "#a78bfa", "#34d399", "#f472b6", "#fbbf24"].map((c, i) => { const x = 110 + i * 105; return `<rect x="${x}" y="420" width="56" height="250" rx="28" fill="#0ea5e922" stroke="#7dd3fc" stroke-width="4"/><path d="M${x + 3} ${560 + i * 12}h50v82a25 25 0 01-50 0z" fill="${c}" opacity=".85"/><circle class="bub" cx="${x + 20}" cy="610" r="5" fill="#fff" style="animation-delay:${-i * .6}s"/><circle class="bub b2" cx="${x + 36}" cy="620" r="4" fill="#fff"/>`; }).join("");
    let grid = ""; for (let i = 0; i < 8; i++) grid += `<line x1="0" x2="1600" y1="${720 + i * 26}" y2="${720 + i * 26}" stroke="#22d3ee" stroke-opacity=".15"/>`;
    return BV.svg(vb, `<linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020617"/><stop offset="1" stop-color="#0c4a6e"/></linearGradient>`,
      `<rect width="1600" height="900" fill="url(#lbg)"/><g fill="none" stroke="#22d3ee" stroke-opacity=".25" stroke-width="3"><rect x="60" y="80" width="420" height="260" rx="14"/><rect x="520" y="80" width="360" height="200" rx="14"/></g>
      <rect x="1000" y="120" width="480" height="420" rx="24" fill="#0891b21a" stroke="#22d3ee" stroke-width="3"/><rect class="scan" x="1000" y="124" width="480" height="6" fill="#22d3ee" opacity=".7"/>
      ${BV.hex(1240, 300, 70, "#22d3ee", .3, "float")}${BV.hex(1130, 380, 40, "#a78bfa", .4, "float f2")}${BV.hex(1350, 400, 44, "#34d399", .4, "float f3")}${BV.hex(1330, 210, 30, "#f472b6", .4, "float")}
      <g fill="#22d3ee" opacity=".5"><rect x="1040" y="470" width="260" height="8" rx="4"/><rect x="1040" y="492" width="180" height="8" rx="4"/></g>
      <g transform="translate(690 300)" fill="#12304f" stroke="#38bdf8" stroke-width="5" stroke-linejoin="round"><rect x="-10" y="330" width="190" height="30" rx="8"/><path d="M40 330V170q0-100 90-100l30 44q-70 0-70 70V330z"/><rect x="100" y="30" width="46" height="170" rx="12" transform="rotate(25 123 115)"/><rect x="20" y="270" width="150" height="14" rx="4"/></g>
      <rect y="690" width="1600" height="210" fill="#0b1b34"/><rect y="690" width="1600" height="6" fill="#22d3ee" opacity=".8"/>${grid}${tubes}`);
  };
  function demo(el, a) {
    const done = new Set(); let sel = null, busy = null;
    el.innerHTML = `<div class="labd"><div><h3 style="margin:0 0 10px;font-family:Orbitron,sans-serif;letter-spacing:2px">Bancada de amostras</h3><div class="bench">${S.map((s, i) => `<button class="tube" data-i="${i}">${tube(s.col)}<br>${s.n}</button>`).join("")}</div><p class="mut" id="cnt"></p></div>
      <div class="holo" id="hp"><h3>Painel holográfico</h3><p>Selecione uma amostra na bancada para analisá-la.</p></div></div>`;
    const hp = el.querySelector("#hp"), cnt = el.querySelector("#cnt"), tubes = el.querySelectorAll(".tube");
    const count = () => { cnt.textContent = `Amostras analisadas: ${done.size}/${S.length}` + (done.size === S.length ? ". Experimento concluído!" : ""); };
    count();
    const result = s => `<h3>${s.n}</h3><table><tr><td>Classificação</td><td>${s.c}</td></tr><tr><td>Fórmula</td><td>${s.f}</td></tr><tr><td>Função</td><td>${s.fn}</td></tr><tr><td>Fontes</td><td>${s.o}</td></tr><tr><td>Curiosidade</td><td>${s.x}</td></tr></table>`;
    tubes.forEach(b => b.onclick = () => {
      const i = +b.dataset.i, s = S[i]; sel = i; clearTimeout(busy);
      tubes.forEach(t => t.classList.toggle("sel", t === b));
      if (done.has(i)) { hp.innerHTML = result(s); return; }
      hp.innerHTML = `<h3>${s.n}</h3><p>Amostra pronta para análise.</p><button class="mb sm" id="an">Analisar amostra</button><div class="prog" hidden><i></i></div>`;
      hp.querySelector("#an").onclick = e => {
        e.target.disabled = true; const pr = hp.querySelector(".prog"); pr.hidden = false;
        requestAnimationFrame(() => { pr.firstChild.style.width = "100%"; });
        busy = setTimeout(() => { done.add(i); b.classList.add("ok"); a.score(15); count(); if (sel === i) hp.innerHTML = result(s); }, 1500);
      };
    });
    return () => clearTimeout(busy);
  }
  BV.games["laboratorio-molecular"] = {
    scene, demo, logo: "LABORATÓRIO<br>MOLECULAR", sub: "Analise amostras e descubra os carboidratos",
    buttons: [["INICIAR EXPERIMENTO", "play"], ["BIBLIOTECA", "lib"], ["COMO FUNCIONA", "como"], ["CONFIGURAÇÕES", "cfg"]],
    act: { como: a => a.modal("Como funciona", `<ol class="lst"><li>Escolha uma amostra na bancada.</li><li>Clique em <b>Analisar amostra</b> e aguarde a análise.</li><li>Leia no painel holográfico a classificação, a fórmula, a função e as fontes.</li></ol><p class="mut">Analise as 7 amostras para concluir o experimento demonstrativo.</p>`) }
  };
})();
