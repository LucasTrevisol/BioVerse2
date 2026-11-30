/* Space Mission: Carbohydrate: tela inicial arcade espacial + demonstração de nave */
(() => {
  const scene = vb => {
    const r = BV.rng(3); let st = "";
    for (let i = 0; i < 90; i++) st += `<circle cx="${r() * 1600 | 0}" cy="${r() * 900 | 0}" r="${(r() * 2 + 1).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}" class="${i % 4 ? "" : "twk"}"/>`;
    return BV.svg(vb, `<radialGradient id="sn1"><stop offset="0" stop-color="#c026d3" stop-opacity=".55"/><stop offset="1" stop-color="#c026d3" stop-opacity="0"/></radialGradient><radialGradient id="sn2"><stop offset="0" stop-color="#2563eb" stop-opacity=".55"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></radialGradient><linearGradient id="spl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#7c2d12"/></linearGradient><clipPath id="spc"><circle cx="230" cy="820" r="280"/></clipPath>`,
      `<rect width="1600" height="900" fill="#030617"/><circle cx="1200" cy="260" r="520" fill="url(#sn1)"/><circle cx="400" cy="300" r="560" fill="url(#sn2)"/>${st}
      <circle cx="230" cy="820" r="280" fill="url(#spl)"/><g clip-path="url(#spc)"><rect x="0" y="640" width="600" height="30" fill="#fdba74" opacity=".35"/><rect x="0" y="720" width="600" height="46" fill="#7c2d12" opacity=".4"/></g>
      <ellipse cx="230" cy="820" rx="420" ry="70" fill="none" stroke="#fed7aa" stroke-opacity=".6" stroke-width="8" transform="rotate(-14 230 820)"/>
      <circle cx="1380" cy="170" r="90" fill="#38bdf8"/><circle cx="1352" cy="146" r="90" fill="#0b1437" opacity=".35"/>
      ${BV.hex(500, 200, 26, "#34d399", .7, "float")}${BV.hex(1150, 560, 32, "#f472b6", .7, "float f2")}${BV.hex(1000, 150, 22, "#fbbf24", .7, "float f3")}${BV.hex(380, 520, 20, "#22d3ee", .7, "float")}
      <g class="bob"><path d="M800 330L860 570L800 530L740 570Z" fill="#0b1437" stroke="#67e8f9" stroke-width="6" stroke-linejoin="round"/><path d="M740 570L690 620L760 600ZM860 570L910 620L840 600Z" fill="#312e81" stroke="#e879f9" stroke-width="5"/><circle cx="800" cy="440" r="18" fill="#67e8f9"/><polygon class="flame" points="780,545 820,545 800,620" fill="#f0abfc"/></g>`);
  };
  function demo(el, a) {
    el.innerHTML = `<div class="cv-wrap"><canvas width="800" height="450"></canvas></div><div class="hud" id="hud"></div>
      <div class="touch"><div></div><div><button data-k="f" aria-label="Disparar">✦</button></div></div>`;
    const c = el.querySelector("canvas"), x = c.getContext("2d"), hud = el.querySelector("#hud");
    const st = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * 800, y: Math.random() * 450, s: 1 + i % 3 }));
    const ship = { x: 400, y: 380 }, tg = { x: 400, y: 380 }, keys = {}; let mols = [], shots = [], sc = 0, t = 0, raf, fire = 0;
    const cols = ["#34d399", "#f472b6", "#fbbf24", "#22d3ee"];
    const pt = e => { const r = c.getBoundingClientRect(); tg.x = (e.clientX - r.left) * 800 / r.width; tg.y = (e.clientY - r.top) * 450 / r.height - 40; };
    c.onpointermove = pt; c.onpointerdown = e => { pt(e); keys.f = 1; }; c.onpointerup = () => { keys.f = 0; };
    const K = (e, v) => { const m = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", ArrowUp: "u", w: "u", W: "u", ArrowDown: "d", s: "d", S: "d", " ": "f" }[e.key]; if (m) { keys[m] = v; e.preventDefault(); } };
    const kd = e => K(e, 1), ku = e => K(e, 0); addEventListener("keydown", kd); addEventListener("keyup", ku);
    el.querySelectorAll(".touch button").forEach(b => { b.onpointerdown = e => { e.preventDefault(); keys.f = 1; }; b.onpointerup = b.onpointerleave = () => { keys.f = 0; }; });
    function step() {
      t++;
      if (keys.l) tg.x -= 6; if (keys.r) tg.x += 6; if (keys.u) tg.y -= 6; if (keys.d) tg.y += 6;
      tg.x = Math.max(20, Math.min(780, tg.x)); tg.y = Math.max(60, Math.min(430, tg.y));
      ship.x += (tg.x - ship.x) * .2; ship.y += (tg.y - ship.y) * .2;
      if (t % 40 === 0) mols.push({ x: 30 + Math.random() * 740, y: -20, v: 1.2 + Math.random(), c: cols[t / 40 % 4 | 0], hp: 2 });
      if (keys.f && --fire <= 0) { shots.push({ x: ship.x, y: ship.y - 20 }); fire = 10; }
      shots.forEach(s => { s.y -= 9; }); shots = shots.filter(s => s.y > -10);
      mols.forEach(m => { m.y += m.v; });
      mols = mols.filter(m => {
        if (Math.hypot(m.x - ship.x, m.y - ship.y) < 30) { sc++; a.score(5); return false; }
        const h = shots.find(s => Math.hypot(m.x - s.x, m.y - s.y) < 22); if (h) { h.y = -99; if (--m.hp <= 0) { sc += 2; a.score(5); return false; } }
        return m.y < 480;
      });
      x.fillStyle = "#030617"; x.fillRect(0, 0, 800, 450);
      st.forEach(s => { s.y = (s.y + s.s * .6) % 450; x.fillStyle = "#fff"; x.globalAlpha = .4 + s.s * .2; x.fillRect(s.x, s.y, s.s, s.s); }); x.globalAlpha = 1;
      mols.forEach(m => { x.fillStyle = m.c; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI / 3 * i + Math.PI / 6; x.lineTo(m.x + Math.cos(an) * 16, m.y + Math.sin(an) * 16); } x.closePath(); x.fill(); x.stroke(); });
      x.fillStyle = "#67e8f9"; shots.forEach(s => x.fillRect(s.x - 2, s.y, 4, 12));
      x.fillStyle = "#0b1437"; x.strokeStyle = "#67e8f9"; x.lineWidth = 3; x.beginPath(); x.moveTo(ship.x, ship.y - 24); x.lineTo(ship.x + 18, ship.y + 18); x.lineTo(ship.x, ship.y + 10); x.lineTo(ship.x - 18, ship.y + 18); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = "#f0abfc"; x.fillRect(ship.x - 4, ship.y + 12, 8, 6 + (t % 6));
      hud.textContent = `Moléculas: ${sc}. Mova a nave, dispare e colete as moléculas.`;
      raf = requestAnimationFrame(step);
    }
    step();
    return () => { cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku); };
  }
  BV.games["space-mission"] = {
    scene, demo, logo: "SPACE MISSION<br>CARBOHYDRATE", sub: "Arcade espacial · explore · colete · aprenda",
    buttons: [["START MISSION", "play"], ["DATABASE", "db"], ["HOW TO PLAY", "how"], ["SETTINGS", "cfg"]],
    act: {
      db: a => a.modal("Database", `<ul class="lst"><li><b>Glicose:</b> monossacarídeo, energia imediata.</li><li><b>Sacarose:</b> dissacarídeo (glicose + frutose).</li><li><b>Amido:</b> polissacarídeo, reserva vegetal.</li><li><b>Glicogênio:</b> polissacarídeo, reserva animal e de fungos.</li><li><b>Celulose:</b> polissacarídeo estrutural da parede celular vegetal.</li></ul>`),
      how: a => a.modal("How to play", `<ul class="lst"><li><b>Mover:</b> setas ou WASD, ou arraste o dedo/mouse sobre a tela.</li><li><b>Disparar:</b> espaço, clique ou o botão ✦.</li><li><b>Coletar:</b> encoste nas moléculas para ganhar pontos.</li></ul><p class="mut">Na missão completa, cada planeta traz desafios sobre um tipo de carboidrato.</p>`)
    }
  };
})();
