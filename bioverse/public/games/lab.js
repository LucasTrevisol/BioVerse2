/* Laboratório Molecular: simulador científico individual. Contrato: BV_GAMES.lab = { mount(el, api), unmount() } */
(window.BV_GAMES = window.BV_GAMES || {}).lab = (() => {
  const CLS = ["Monossacarídeo", "Dissacarídeo", "Polissacarídeo"];
  const FN = ["Fonte de energia", "Reserva de energia em vegetais", "Reserva de energia em animais e fungos", "Estrutural (parede celular vegetal)"];
  const MONO = "Não se divide em açúcares menores";
  const SAMPLES = [
    { n: "Glicose", c: CLS[0], f: FN[0], col: "#67e8f9", h: MONO, i: "Sem reação", o: "Frutas, mel e sangue",
      ec: "A glicose (C₆H₁₂O₆) é um açúcar simples: não se divide em açúcares menores por hidrólise.", ef: "A glicose é oxidada na respiração celular e fornece energia (ATP) às células. Não confunda com o glicogênio, que é a reserva animal." },
    { n: "Frutose", c: CLS[0], f: FN[0], col: "#fbbf24", h: MONO, i: "Sem reação", o: "Frutas e mel",
      ec: "A frutose é um monossacarídeo, isômero da glicose.", ef: "É metabolizada pelo organismo como fonte de energia." },
    { n: "Galactose", c: CLS[0], f: FN[0], col: "#a5b4fc", h: MONO, i: "Sem reação", o: "Obtida da lactose do leite",
      ec: "A galactose é um monossacarídeo; unida à glicose, forma a lactose.", ef: "Depois de convertida, fornece energia às células." },
    { n: "Sacarose", c: CLS[1], f: FN[0], col: "#f5f5f4", h: "Glicose + frutose", i: "Sem reação", o: "Cana-de-açúcar, beterraba e açúcar de mesa",
      ec: "Sacarose = glicose + frutose. São dois monossacarídeos, então ela é um dissacarídeo, e não um monossacarídeo.", ef: "Depois de digerida, seus monossacarídeos fornecem energia." },
    { n: "Lactose", c: CLS[1], f: FN[0], col: "#e0f2fe", h: "Glicose + galactose", i: "Sem reação", o: "Leite",
      ec: "A lactose é formada por glicose + galactose: um dissacarídeo.", ef: "É digerida pela lactase e fornece energia." },
    { n: "Maltose", c: CLS[1], f: FN[0], col: "#fdba74", h: "Glicose + glicose", i: "Sem reação", o: "Digestão do amido e cevada germinada",
      ec: "A maltose é formada por duas glicoses: um dissacarídeo.", ef: "Quebrada em glicoses, fornece energia." },
    { n: "Amido", c: CLS[2], f: FN[1], col: "#c4b5fd", h: "Muitas glicoses (cadeia longa)", i: "Azul-escuro", o: "Arroz, batata, milho e trigo",
      ec: "O amido é um polímero de muitas glicoses: um polissacarídeo. O iodo o colore de azul-escuro.", ef: "O amido é a reserva energética dos vegetais." },
    { n: "Glicogênio", c: CLS[2], f: FN[2], col: "#fda4af", h: "Muitas glicoses (cadeia muito ramificada)", i: "Marrom-avermelhado", o: "Fígado e músculos",
      ec: "O glicogênio é um polissacarídeo formado por muitas glicoses, bem ramificado.", ef: "O glicogênio é a reserva energética de animais e também ocorre em fungos." },
    { n: "Celulose", c: CLS[2], f: FN[3], col: "#86efac", h: "Muitas glicoses (cadeia longa)", i: "Sem reação", o: "Parede celular vegetal e fibras",
      ec: "A celulose é um polissacarídeo de muitas glicoses.", ef: "A celulose forma a parede celular vegetal. Humanos não a digerem como fonte de glicose, mas ela atua como fibra alimentar." }
  ];
  let el, api, timer, st;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function css() {
    if (document.getElementById("lab-css")) return;
    const s = document.createElement("style"); s.id = "lab-css";
    s.textContent = `.lab{display:grid;grid-template-columns:1.1fr 1fr;gap:18px}@media(max-width:760px){.lab{grid-template-columns:1fr}}
.bench{background:linear-gradient(180deg,#0b1a33,#0d1630);border:1px solid var(--line);border-radius:16px;padding:12px}
.bb,.scan{opacity:0}.run .bb{animation:bub 1.2s infinite}.run .b2{animation-delay:.3s}.run .b3{animation-delay:.6s}
.run .scan{opacity:1;animation:scan 1.1s infinite alternate linear}
@keyframes bub{from{transform:translateY(0);opacity:1}to{transform:translateY(-36px);opacity:0}}
@keyframes scan{from{transform:translateY(0)}to{transform:translateY(50px)}}`;
    document.head.append(s);
  }
  const svg = s => `<svg viewBox="0 0 360 220" style="width:100%;display:block" role="img" aria-label="Bancada de laboratório">
<defs><clipPath id="fl"><path d="M50 40h30v50l32 72a8 8 0 01-7 12H25a8 8 0 01-7-12l32-72z"/></clipPath></defs>
<rect y="186" width="360" height="34" fill="#16264a"/>
<path d="M50 40h30v50l32 72a8 8 0 01-7 12H25a8 8 0 01-7-12l32-72z" fill="#ffffff10" stroke="#9fb4de" stroke-width="3"/>
<rect x="10" y="125" width="110" height="60" fill="${s.col}" clip-path="url(#fl)" opacity=".85"/>
<circle class="bb" cx="55" cy="150" r="4" fill="#fff"/><circle class="bb b2" cx="75" cy="160" r="3" fill="#fff"/><circle class="bb b3" cx="62" cy="168" r="3" fill="#fff"/>
<path d="M112 160h40v-30h20" fill="none" stroke="#2de2e6" stroke-opacity=".6" stroke-width="3"/>
<rect x="172" y="58" width="172" height="124" rx="12" fill="#0f172a" stroke="#2de2e6" stroke-width="2"/>
<rect x="184" y="70" width="148" height="56" rx="6" fill="#031a24"/><rect class="scan" x="184" y="70" width="148" height="4" fill="#2de2e6"/>
<text id="stx" x="258" y="104" text-anchor="middle" fill="#2de2e6" font-size="13" font-family="monospace">AGUARDANDO</text>
<circle cx="200" cy="150" r="6" fill="#34d399"/><circle cx="222" cy="150" r="6" fill="#8b5cf6"/><rect x="244" y="144" width="70" height="12" rx="6" fill="#1f2c4a"/></svg>`;

  function pick() { // uma amostra de cada classe + 3 sorteadas
    const one = CLS.map(c => shuffle(SAMPLES.filter(s => s.c === c))[0]);
    return shuffle([...one, ...shuffle(SAMPLES.filter(s => !one.includes(s))).slice(0, 3)]);
  }
  function mount(root, a) {
    el = root; api = a; css();
    st = { i: 0, pts: 0, err: 0, ok: 0, tot: 0, list: pick() };
    el.innerHTML = `<div class="panel" style="text-align:center;max-width:620px;margin:20px auto"><h2 style="margin-top:0">Laboratório Molecular</h2>
      <p>Você é o cientista responsável por analisar 6 amostras de carboidratos. Em cada uma: rode a análise, leia os resultados, classifique a molécula e indique a função. Cada acerto vale 100 pontos e cada erro traz uma explicação.</p>
      <button class="btn p" id="go">Entrar no laboratório</button></div>`;
    $("#go").onclick = sample;
  }
  function sample() {
    const s = st.list[st.i];
    el.innerHTML = `<div class="lab"><div class="bench">${svg(s)}<div class="mut" style="text-align:center">Amostra ${st.i + 1} de ${st.list.length}: <b>${s.n}</b></div></div>
      <div class="panel" id="pn"><h3 style="margin-top:0">Painel de análise</h3><p class="mut">Rode a análise para ver os resultados desta amostra.</p><button class="btn p" id="rn">Rodar análise</button></div></div>`;
    $("#rn").onclick = () => run(s);
  }
  function run(s) {
    const b = el.querySelector(".bench");
    b.classList.add("run"); $("#stx").textContent = "ANALISANDO…"; $("#rn").disabled = true;
    timer = setTimeout(() => {
      b.classList.remove("run"); $("#stx").textContent = "CONCLUÍDO";
      $("#pn").innerHTML = `<h3 style="margin-top:0">Resultados</h3><table><tr><td>Hidrólise</td><td>${s.h}</td></tr><tr><td>Teste do iodo</td><td>${s.i}</td></tr><tr><td>Origem</td><td>${s.o}</td></tr></table><p class="mut">Com esses dados, classifique a amostra.</p><button class="btn p" id="cl">Classificar amostra</button>`;
      $("#cl").onclick = () => classify(s);
    }, 1800);
  }
  const art = s => (s.n === "Glicogênio" || s.n === "Amido") ? "o " : "a ";
  const score = ok => { st.tot++; if (ok) { st.ok++; st.pts += 100; } else st.err++; return ok; };
  function classify(s) {
    const before = st.pts;
    api.ask(["Como " + art(s) + s.n.toLowerCase() + " deve ser classificad" + art(s).trim() + "?", s.c, CLS.filter(x => x !== s.c), s.ec], ok1 => {
      score(ok1);
      api.ask(["Qual é a principal função d" + art(s) + s.n.toLowerCase() + "?", s.f, FN.filter(x => x !== s.f), s.ef], ok2 => {
        score(ok2);
        const last = st.i === st.list.length - 1;
        $("#pn").innerHTML = `<h3 style="margin-top:0">Ficha registrada</h3><p><b>${s.n}</b>: ${s.c.toLowerCase()}; função: ${s.f.toLowerCase()}.</p><p class="mut">Pontos nesta amostra: ${st.pts - before}. Total: ${st.pts}.</p><button class="btn p" id="nx">${last ? "Finalizar análises" : "Próxima amostra"}</button>`;
        $("#nx").onclick = () => { if (last) api.finish({ pontos: st.pts, erros: st.err, acertos: st.ok, total: st.tot, completo: true }); else { st.i++; sample(); } };
      });
    });
  }
  return { mount, unmount() { clearTimeout(timer); } };
})();
