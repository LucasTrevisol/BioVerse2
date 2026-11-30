/* Missão: Energia Vital: tela inicial pixel art + demonstração de plataforma 2D */
(() => {
  const P = { a: "#e2e8f0", b: "#38bdf8", c: "#f97316", d: "#78350f" };
  const MAN = ["..aaaa..", ".aaaaaa.", ".abbbba.", ".abbbba.", "..aaaa..", ".cccccc.", "cccccccc", "c.cccc.c", "..cccc..", "..d..d..", ".dd..dd."];
  const gem = (x, y, s, cls) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><polygon points="0,-50 28,0 0,50 -28,0" fill="#22d3ee" stroke="#cffafe" stroke-width="4"/><polygon points="0,-50 28,0 0,0" fill="#a5f3fc"/></g></g>`;
  const scene = vb => {
    const r = BV.rng(7); let st = "", gr = "";
    for (let i = 0; i < 40; i++) st += `<rect x="${r() * 1600 | 0}" y="${r() * 380 | 0}" width="6" height="6" fill="#fff" opacity=".7" class="${i % 3 ? "" : "twk"}"/>`;
    for (let x = 0; x < 1600; x += 80) gr += `<rect x="${x}" y="780" width="80" height="120" fill="#92400e" stroke="#78350f" stroke-width="4"/>`;
    const pl = [[260, 560, 300], [760, 470, 260], [1180, 380, 280]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="40" fill="#a16207" stroke="#713f12" stroke-width="4"/><rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="14" fill="#4ade80"/>`).join("");
    return BV.svg(vb, `<linearGradient id="evs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset=".65" stop-color="#0f766e"/><stop offset="1" stop-color="#14532d"/></linearGradient>`,
      `<rect width="1600" height="900" fill="url(#evs)"/>${st}<circle cx="1280" cy="150" r="70" fill="#fde68a" opacity=".9"/>
      <path d="M0 900V640h180v-80h200v60h220v-110h220v90h240v-70h180v70h160V900z" fill="#115e59" opacity=".75"/>
      <path d="M0 900V720h240v-60h260v50h300v-90h260v80h280v-40h260V900z" fill="#166534" opacity=".9"/>${gr}<rect y="768" width="1600" height="24" fill="#4ade80"/>${pl}
      ${gem(400, 490, 1, "glow float")}${gem(890, 400, 1, "glow float f2")}${gem(1320, 310, 1, "glow float f3")}${gem(1100, 700, .8, "glow float")}
      ${BV.hex(200, 300, 38, "#f472b6", .8, "float")}${BV.hex(1450, 200, 30, "#facc15", .8, "float f2")}${BV.hex(700, 230, 26, "#a78bfa", .8, "float f3")}
      <g class="bob">${BV.pix(MAN, P, 140, 620, 14)}</g>`);
  };
  const fore = () => `<svg class="fore" viewBox="0 0 112 154" shape-rendering="crispEdges" aria-hidden="true">${BV.pix(MAN, P, 0, 0, 14)}</svg>`;

  function demo(el, a) {
    el.innerHTML = `<div class="cv-wrap"><canvas width="800" height="450"></canvas></div><div class="hud" id="hud"></div>
      <div class="touch"><div><button data-k="l" aria-label="Esquerda">◀</button><button data-k="r" aria-label="Direita">▶</button></div><div><button data-k="j" aria-label="Pular">⤒</button></div></div>
      <div class="endc" id="end" hidden><div><h2 style="margin-top:0">Demonstração concluída!</h2><p>Você coletou todos os cristais de energia.</p><button class="mb sm" id="again">Jogar de novo</button></div></div>`;
    const c = el.querySelector("canvas"), x = c.getContext("2d"), hud = el.querySelector("#hud"), end = el.querySelector("#end");
    x.imageSmoothingEnabled = false;
    const pl = [[0, 400, 800, 50], [130, 320, 140, 16], [330, 250, 150, 16], [560, 180, 160, 16], [600, 320, 130, 16]];
    let gems, p, score, done, raf, t = 0; const keys = {};
    const reset = () => { gems = [[200, 290], [400, 220], [640, 150], [670, 290], [70, 370], [480, 370]].map(g => ({ x: g[0], y: g[1], got: 0 })); p = { x: 30, y: 340, vy: 0, on: 0 }; score = 0; done = 0; end.hidden = true; };
    reset(); end.querySelector("#again").onclick = reset;
    const K = (e, v) => { const k = e.key; if (["ArrowLeft", "a", "A"].includes(k)) keys.l = v; if (["ArrowRight", "d", "D"].includes(k)) keys.r = v; if ([" ", "ArrowUp", "w", "W"].includes(k)) { keys.j = v; e.preventDefault(); } };
    const kd = e => K(e, 1), ku = e => K(e, 0);
    addEventListener("keydown", kd); addEventListener("keyup", ku);
    el.querySelectorAll(".touch button").forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); keys[k] = 1; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { keys[k] = 0; }; });
    function step() {
      t++;
      if (!done) {
        const py = p.y, vx = (keys.r ? 3.2 : 0) - (keys.l ? 3.2 : 0);
        if (keys.j && p.on) { p.vy = -10; p.on = 0; }
        p.vy += .5; p.x = Math.max(0, Math.min(776, p.x + vx)); p.y += p.vy; p.on = 0;
        for (const [px, pyy, w] of pl) if (p.vy >= 0 && p.x + 24 > px && p.x < px + w && py + 33 <= pyy + 1 && p.y + 33 >= pyy) { p.y = pyy - 33; p.vy = 0; p.on = 1; }
        if (p.y > 450) { p.x = 30; p.y = 340; p.vy = 0; }
        gems.forEach(g => { if (!g.got && Math.abs(p.x + 12 - g.x) < 28 && Math.abs(p.y + 16 - g.y) < 40) { g.got = 1; score++; a.score(10); } });
        if (score === gems.length) { done = 1; end.hidden = false; }
      }
      const gr = x.createLinearGradient(0, 0, 0, 450); gr.addColorStop(0, "#1e1b4b"); gr.addColorStop(.7, "#0f766e"); x.fillStyle = gr; x.fillRect(0, 0, 800, 450);
      x.fillStyle = "#fff"; for (let i = 0; i < 20; i++) x.fillRect((i * 97) % 800, (i * 53) % 200, 3, 3);
      x.fillStyle = "#115e59"; [[0, 330, 160], [160, 290, 200], [360, 320, 180], [540, 270, 260]].forEach(h => x.fillRect(h[0], h[1], h[2], 400));
      pl.forEach(q => { x.fillStyle = "#a16207"; x.fillRect(q[0], q[1], q[2], q[3]); x.fillStyle = "#4ade80"; x.fillRect(q[0], q[1], q[2], 8); });
      gems.forEach(g => { if (g.got) return; const f = Math.sin(t / 15) * 3; x.fillStyle = "#22d3ee"; x.beginPath(); x.moveTo(g.x, g.y - 20 + f); x.lineTo(g.x + 12, g.y + f); x.lineTo(g.x, g.y + 20 + f); x.lineTo(g.x - 12, g.y + f); x.fill(); x.fillStyle = "#cffafe"; x.fillRect(g.x - 2, g.y - 10 + f, 4, 8); });
      MAN.forEach((row, j) => [...row].forEach((ch, i) => { if (P[ch]) { x.fillStyle = P[ch]; x.fillRect(Math.round(p.x) + i * 3, Math.round(p.y) + j * 3, 3, 3); } }));
      hud.textContent = `Cristais de energia: ${score}/${gems.length}`;
      raf = requestAnimationFrame(step);
    }
    step();
    return () => { cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku); };
  }
  BV.games["energia-vital"] = {
    scene, fore, demo, logo: "MISSÃO:<br>ENERGIA VITAL", sub: "Uma aventura de plataforma pelo mundo dos carboidratos",
    buttons: [["JOGAR", "play"], ["SELECIONAR FASE", "fases"], ["COMO JOGAR", "como"], ["CONFIGURAÇÕES", "cfg"]],
    act: {
      fases: a => a.modal("Selecionar fase", `<ul class="lst"><li><b>Fase 1: Floresta Cristalina</b> disponível na demonstração.</li><li class="lock">Fase 2: Cavernas de Amido (versão completa)</li><li class="lock">Fase 3: Torre da Celulose (versão completa)</li></ul><p><button class="mb sm" data-do="play">Jogar Fase 1</button></p>`),
      como: a => a.modal("Como jogar", `<p>Colete todos os cristais de energia da Fase 1.</p><ul class="lst"><li><b>Mover:</b> setas ◀ ▶ ou A e D.</li><li><b>Pular:</b> espaço ou seta para cima.</li><li><b>No celular:</b> use os botões na tela.</li></ul><p class="mut">Na versão completa, cada cristal traz um desafio sobre carboidratos.</p>`)
    }
  };
})();
