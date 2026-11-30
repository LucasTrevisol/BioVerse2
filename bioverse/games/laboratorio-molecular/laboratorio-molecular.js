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
