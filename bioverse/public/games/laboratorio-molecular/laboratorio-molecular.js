/* Laboratório Molecular: tela inicial futurista + demonstração com 12 amostras das 4 classes de biomoléculas */
(() => {
  const CLS = ["Carboidrato", "Lipídio", "Proteína", "Ácido nucleico"];
  const PL = { "Carboidrato": "dos carboidratos", "Lipídio": "dos lipídios", "Proteína": "das proteínas", "Ácido nucleico": "dos ácidos nucleicos" };
  const S = [
    { n: "Glicose", col: "#22d3ee", c: CLS[0], u: "Monossacarídeo (C₆H₁₂O₆)", fn: "Fonte imediata de energia para as células, usada na respiração celular.", o: "Frutas, mel e sangue.", x: "Não confunda com o glicogênio, a reserva de glicose dos animais." },
    { n: "Amido", col: "#a78bfa", c: CLS[0], u: "Polissacarídeo: muitas glicoses unidas", fn: "Reserva de energia dos vegetais.", o: "Arroz, batata, milho e trigo.", x: "Com iodo (lugol), fica azul-escuro." },
    { n: "Celulose", col: "#86efac", c: CLS[0], u: "Polissacarídeo: muitas glicoses unidas", fn: "Estrutural: forma a parede celular vegetal.", o: "Vegetais e fibras.", x: "Humanos não a digerem como fonte de glicose, mas ela é fibra alimentar." },
    { n: "Triglicerídeo", col: "#fbbf24", c: CLS[1], u: "1 glicerol + 3 ácidos graxos", fn: "Reserva de energia e isolamento térmico.", o: "Óleos vegetais, manteiga e tecido adiposo.", x: "Fornecem mais que o dobro de energia por grama em relação aos carboidratos." },
    { n: "Fosfolipídio", col: "#fb923c", c: CLS[1], u: "Glicerol + 2 ácidos graxos + fosfato", fn: "Estrutura das membranas celulares, organizados em bicamada.", o: "Membrana plasmática de todas as células.", x: "Tem uma cabeça que atrai água e caudas que a repelem." },
    { n: "Colesterol", col: "#f87171", c: CLS[1], u: "Esteroide: lipídio de anéis de carbono", fn: "Compõe membranas de células animais e origina hormônios, como os sexuais.", o: "Células animais e alimentos de origem animal.", x: "É um lipídio, mas não é feito de ácidos graxos." },
    { n: "Hemoglobina", col: "#f472b6", c: CLS[2], u: "Cadeias de aminoácidos com ferro", fn: "Transporta oxigênio no sangue.", o: "Hemácias.", x: "O ferro dá a cor vermelha ao sangue." },
    { n: "Amilase", col: "#2dd4bf", c: CLS[2], u: "Cadeia de aminoácidos", fn: "Enzima: acelera a quebra do amido em açúcares menores.", o: "Saliva e suco pancreático.", x: "Enzimas são proteínas que catalisam reações." },
    { n: "Colágeno", col: "#fcd34d", c: CLS[2], u: "Aminoácidos unidos por ligações peptídicas", fn: "Estrutural: dá resistência à pele, aos ossos e aos tendões.", o: "Tecidos conjuntivos.", x: "É a proteína mais abundante nos mamíferos." },
    { n: "DNA", col: "#60a5fa", c: CLS[3], u: "Nucleotídeos: desoxirribose + fosfato + base (A, T, C ou G)", fn: "Armazena a informação genética.", o: "Núcleo das células eucarióticas.", x: "Formado por duas fitas em dupla hélice." },
    { n: "RNA", col: "#c084fc", c: CLS[3], u: "Nucleotídeos: ribose + fosfato + base (A, U, C ou G)", fn: "Participa da síntese de proteínas.", o: "Núcleo e citoplasma.", x: "Tem uracila no lugar da timina." },
    { n: "Nucleotídeo", col: "#94a3b8", c: CLS[3], u: "Fosfato + pentose + base nitrogenada", fn: "Unidade que forma os ácidos nucleicos.", o: "Todas as células.", x: "Ligam-se em cadeia para formar o DNA e o RNA." }
  ];
  const tube = col => `<svg viewBox="0 0 48 92" aria-hidden="true"><rect x="8" y="4" width="32" height="84" rx="16" fill="#0ea5e91a" stroke="#7dd3fc" stroke-width="2"/><path d="M10 40h28v34a14 14 0 01-28 0z" fill="${col}" opacity=".85"/><circle cx="20" cy="66" r="3" fill="#fff" opacity=".7"/></svg>`;
  const scene = vb => {
    /* grade hexagonal discreta ao fundo */
    let hx = ""; for (let r = 0; r < 6; r++) for (let c = 0; c < 15; c++) hx += `<polygon points="${BV.hexP(c * 104 + (r % 2) * 52 + 20, r * 90 + 40, 60)}" fill="none" stroke="#22d3ee" stroke-opacity="${(.05 + .05 * Math.abs(Math.sin(c + r))).toFixed(2)}" stroke-width="2"/>`;
    /* dupla hélice de DNA */
    const wave = ph => { let d = ""; for (let y = 90; y <= 430; y += 10) d += (y === 90 ? "M" : "L") + (250 + 46 * Math.sin(y / 30 + ph)).toFixed(1) + " " + y; return d; };
    let rungs = ""; for (let y = 100; y <= 420; y += 24) { const a = 250 + 46 * Math.sin(y / 30), b = 250 + 46 * Math.sin(y / 30 + Math.PI); rungs += `<line x1="${a.toFixed(1)}" x2="${b.toFixed(1)}" y1="${y}" y2="${y}" stroke="${y % 48 ? "#a78bfa" : "#f472b6"}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`; }
    /* molécula no painel holográfico */
    const ring = BV.hexP(1240, 300, 95).split(" ").map(p => p.split(",").map(Number));
    const cols = ["#f472b6", "#22d3ee", "#22d3ee", "#22d3ee", "#22d3ee", "#22d3ee"];
    const bonds = ring.map((p, i) => { const q = ring[(i + 1) % 6], dx = (p[0] - 1240) * .55, dy = (p[1] - 300) * .55; return `<line x1="${p[0]}" y1="${p[1]}" x2="${p[0] + dx}" y2="${p[1] + dy}" stroke="#67e8f9" stroke-opacity=".6" stroke-width="4"/><circle cx="${p[0] + dx}" cy="${p[1] + dy}" r="11" fill="#e0f2fe" opacity=".85"/>`; }).join("");
    const atoms = ring.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i ? 20 : 24}" fill="${cols[i]}" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>`).join("");
    const tubes = ["#22d3ee", "#a78bfa", "#34d399", "#f472b6", "#fbbf24"].map((c, i) => { const x = 90 + i * 66; return `<rect x="${x}" y="500" width="44" height="185" rx="22" fill="#38bdf8" fill-opacity=".1" stroke="#7dd3fc" stroke-width="3"/><path d="M${x + 3} ${590 + (i % 3) * 14}h38v73a19 19 0 01-38 0z" fill="${c}" opacity=".9"/><rect x="${x + 9}" y="512" width="5" height="130" rx="2.5" fill="#fff" opacity=".35"/><circle cx="${x + 22}" cy="${630 - i * 6}" r="4" fill="#fff" opacity=".6" class="float f${i % 3 + 1}"/>`; }).join("");
    return BV.svg(vb, `<linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020617"/><stop offset=".6" stop-color="#0b2a4a"/><stop offset="1" stop-color="#0c4a6e"/></linearGradient>
      <radialGradient id="lgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#22d3ee" stop-opacity=".35"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
      <linearGradient id="lbn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16345a"/><stop offset="1" stop-color="#071426"/></linearGradient>
      <linearGradient id="lli" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#0d9488"/></linearGradient>
      <linearGradient id="llb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/></linearGradient>
      <clipPath id="lcr"><circle cx="720" cy="612" r="68"/></clipPath>`,
      `<rect width="1600" height="900" fill="url(#lbg)"/><circle cx="1240" cy="330" r="560" fill="url(#lgl)"/><g>${hx}</g>
      <path d="${wave(0)}" fill="none" stroke="#22d3ee" stroke-width="9" stroke-linecap="round"/><path d="${wave(Math.PI)}" fill="none" stroke="#67e8f9" stroke-opacity=".7" stroke-width="9" stroke-linecap="round"/>${rungs}
      <rect x="1000" y="120" width="480" height="420" rx="28" fill="#0891b2" fill-opacity=".1" stroke="#22d3ee" stroke-width="3"/>
      <g fill="none" stroke="#67e8f9" stroke-width="6" stroke-linecap="round"><path d="M1000 170v-22a28 28 0 0128-28h22"/><path d="M1480 170v-22a28 28 0 00-28-28h-22"/><path d="M1000 490v22a28 28 0 0028 28h22"/><path d="M1480 490v22a28 28 0 01-28 28h-22"/></g>
      <rect class="scan" x="1004" y="124" width="472" height="6" rx="3" fill="#22d3ee" opacity=".7"/>
      <g class="float">${bonds}<polygon points="${BV.hexP(1240, 300, 95)}" fill="#22d3ee" fill-opacity=".1" stroke="#67e8f9" stroke-width="5" stroke-linejoin="round"/>${atoms}</g>
      <g fill="#22d3ee"><rect x="1050" y="470" width="260" height="9" rx="4.5" opacity=".6"/><rect x="1050" y="492" width="170" height="9" rx="4.5" opacity=".35"/><circle cx="1430" cy="478" r="8" opacity=".8"/></g>
      ${BV.hex(820, 210, 44, "#22d3ee", .22, "float f2")}${BV.hex(900, 330, 26, "#a78bfa", .4, "float f3")}${BV.hex(560, 250, 34, "#34d399", .3, "float")}${BV.hex(1530, 620, 40, "#f472b6", .3, "float f2")}
      <rect y="685" width="1600" height="215" fill="url(#lbn)"/><rect y="685" width="1600" height="6" fill="#22d3ee" opacity=".85"/><rect y="691" width="1600" height="30" fill="#22d3ee" opacity=".08"/>
      ${tubes}
      <path d="M455 470h50v95l72 120H383l72-120z" fill="#38bdf8" fill-opacity=".1" stroke="#7dd3fc" stroke-width="4" stroke-linejoin="round"/><path d="M423 625H537l40 60H383z" fill="url(#lli)" opacity=".92"/><path d="M462 485v85" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".4"/><circle cx="470" cy="650" r="6" fill="#fff" opacity=".6" class="float"/><circle cx="505" cy="665" r="4" fill="#fff" opacity=".5" class="float f2"/><rect x="448" y="462" width="64" height="14" rx="7" fill="#7dd3fc" opacity=".8"/>
      <rect x="700" y="470" width="40" height="80" rx="8" fill="#38bdf8" fill-opacity=".1" stroke="#7dd3fc" stroke-width="4"/><circle cx="720" cy="612" r="68" fill="#38bdf8" fill-opacity=".1" stroke="#7dd3fc" stroke-width="4"/><g clip-path="url(#lcr)"><rect x="640" y="625" width="160" height="70" fill="url(#llb)" opacity=".92"/></g><path d="M672 590a50 50 0 0112-26" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/><circle cx="700" cy="660" r="5" fill="#fff" opacity=".6" class="float f3"/>
      <g transform="translate(860 560)"><rect width="150" height="125" rx="14" fill="#0b1b34" stroke="#38bdf8" stroke-width="3"/><text x="75" y="52" font-size="30" font-weight="800" text-anchor="middle" fill="#22d3ee" font-family="sans-serif">C₆H₁₂O₆</text><rect x="25" y="72" width="100" height="8" rx="4" fill="#22d3ee" opacity=".5"/><rect x="25" y="92" width="64" height="8" rx="4" fill="#22d3ee" opacity=".3"/></g>`);
  };

  function demo(el, a) {
    const done = new Set(), ans = {}; let sel = null, busy = null;
    el.innerHTML = `<div class="labd"><div><h3 style="margin:0 0 10px;font-family:Orbitron,sans-serif;letter-spacing:2px">Bancada de amostras</h3><div class="bench">${S.map((s, i) => `<button class="tube" data-i="${i}">${tube(s.col)}<br>${s.n}</button>`).join("")}</div><p class="mut" id="cnt"></p><button class="mb sm" id="sum" disabled>O que você aprendeu?</button></div>
      <div class="holo" id="hp"><h3>Painel holográfico</h3><p>Selecione uma amostra na bancada para analisá-la.</p></div></div>`;
    const hp = el.querySelector("#hp"), cnt = el.querySelector("#cnt"), sum = el.querySelector("#sum"), tubes = el.querySelectorAll(".tube");
    const count = () => {
      const ok = Object.values(ans).filter(Boolean).length;
      cnt.textContent = `Analisadas: ${done.size}/${S.length}. Desafios corretos: ${ok}/${Object.keys(ans).length}.` + (done.size === S.length ? " Experimento concluído!" : "");
      sum.disabled = done.size < S.length;
    };
    count();
    const result = s => `<h3>${s.n}</h3><table><tr><td>Classe</td><td>${s.c}</td></tr><tr><td>Composição</td><td>${s.u}</td></tr><tr><td>Função</td><td>${s.fn}</td></tr><tr><td>Onde é encontrada</td><td>${s.o}</td></tr><tr><td>Curiosidade</td><td>${s.x}</td></tr></table>`;
    const fb = (s, i) => `<b style="color:${ans[i] ? "#34d399" : "#fbbf24"}">${ans[i] ? "Correto!" : "Quase!"}</b> ${s.n} pertence à classe ${PL[s.c]}. ${s.u}.`;
    function show(i) {
      const s = S[i]; hp.innerHTML = result(s) + `<div id="ch" style="margin-top:12px"></div>`;
      const ch = hp.querySelector("#ch");
      if (ans[i] !== undefined) { ch.innerHTML = fb(s, i); return; }
      ch.innerHTML = `<b>Desafio do cientista:</b> a que classe pertence ${s.n}?<div class="bar2">${CLS.map(c => `<button class="mb sm" data-c="${c}">${c}</button>`).join("")}</div>`;
      ch.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { ans[i] = b.dataset.c === s.c; if (ans[i]) a.score(20); count(); ch.innerHTML = fb(s, i); });
    }
    const R = [["Carboidratos", "Monossacarídeos unidos (como a glicose)", "Energia imediata (glicose), reserva (amido e glicogênio) e estrutura (celulose)."], ["Lipídios", "Ácidos graxos e glicerol (triglicerídeos); esteroides", "Reserva de energia, membranas celulares e hormônios."], ["Proteínas", "Aminoácidos unidos por ligações peptídicas", "Enzimas, transporte, estrutura e defesa."], ["Ácidos nucleicos", "Nucleotídeos: fosfato + pentose + base nitrogenada", "DNA guarda a informação genética; RNA participa da síntese de proteínas."]];
    sum.onclick = () => {
      const ok = Object.values(ans).filter(Boolean).length;
      hp.innerHTML = `<h3>O que você aprendeu?</h3><p>Você analisou as ${S.length} amostras e acertou ${ok} de ${Object.keys(ans).length} desafios.</p><table>${R.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}. ${r[2]}</td></tr>`).join("")}</table><p class="mut">Dica: as quatro classes são formadas por unidades menores (monômeros) que se unem em cadeias.</p>`;
    };
    tubes.forEach(b => b.onclick = () => {
      const i = +b.dataset.i, s = S[i]; sel = i; clearTimeout(busy);
      tubes.forEach(t => t.classList.toggle("sel", t === b));
      if (done.has(i)) { show(i); return; }
      hp.innerHTML = `<h3>${s.n}</h3><p>Amostra pronta para análise.</p><button class="mb sm" id="an">Analisar amostra</button><div class="prog" hidden><i></i></div>`;
      hp.querySelector("#an").onclick = e => {
        e.target.disabled = true; const pr = hp.querySelector(".prog"); pr.hidden = false;
        requestAnimationFrame(() => { pr.firstChild.style.width = "100%"; });
        busy = setTimeout(() => { done.add(i); b.classList.add("ok"); a.score(15); count(); if (sel === i) show(i); }, 1500);
      };
    });
    return () => clearTimeout(busy);
  }
  BV.games["laboratorio-molecular"] = {
    scene, demo, logo: "LABORATÓRIO<br>MOLECULAR", sub: "Analise amostras e descubra as biomoléculas",
    buttons: [["INICIAR EXPERIMENTO", "play"], ["BIBLIOTECA", "lib"], ["COMO FUNCIONA", "como"], ["CONFIGURAÇÕES", "cfg"]],
    act: { como: a => a.modal("Como funciona", `<ol class="lst"><li>Escolha uma amostra na bancada.</li><li>Clique em <b>Analisar amostra</b> e aguarde.</li><li>Leia no painel a classe, a composição, a função e onde ela é encontrada.</li><li>Responda ao <b>desafio do cientista</b>: a que classe a amostra pertence?</li><li>Ao analisar as 12 amostras, abra <b>O que você aprendeu?</b></li></ol><p class="mut">As classes são carboidratos, lipídios, proteínas e ácidos nucleicos.</p>`) }
  };
})();
