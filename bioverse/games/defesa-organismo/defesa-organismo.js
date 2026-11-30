/* Defesa do Organismo: tela inicial de estratégia + demonstração de tower defense */
(() => {
  const spikes = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / n * i, r = i % 2 ? r2 : r1; return (Math.cos(a) * r).toFixed(1) + "," + (Math.sin(a) * r).toFixed(1); }).join(" ");
  const tower = (x, y, c) => `<g transform="translate(${x} ${y})"><circle r="110" fill="${c}" opacity=".08" stroke="${c}" stroke-dasharray="8 10" stroke-opacity=".5"/><circle r="40" fill="#0f172a" stroke="${c}" stroke-width="6"/><polygon points="0,-26 22,14 -22,14" fill="${c}"/></g>`;
  const inv = (x, y, c) => `<g transform="translate(${x} ${y})"><g class="march"><polygon points="${spikes(10, 46, 30)}" fill="${c}"/>${BV.face(0, 0, 1.2)}</g></g>`;
  const scene = vb => {
    const cells = [[200, 200, 120], [900, 150, 160], [1400, 700, 140], [600, 780, 100]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#be185d" opacity=".18"/><circle cx="${c[0] + c[2] * .25}" cy="${c[1] - c[2] * .2}" r="${c[2] * .3}" fill="#9d174d" opacity=".3"/>`).join("");
    const path = "M-50 640 C300 640 300 300 650 300 S1000 700 1300 520 S1500 250 1700 250";
    return BV.svg(vb, `<radialGradient id="dgb" cx=".5" cy=".5" r=".9"><stop offset="0" stop-color="#831843"/><stop offset="1" stop-color="#2e1065"/></radialGradient>`,
      `<rect width="1600" height="900" fill="url(#dgb)"/>${cells}<path d="${path}" fill="none" stroke="#1f2937" stroke-width="110" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#475569" stroke-width="6" stroke-dasharray="22 20"/>
      ${tower(400, 470, "#38bdf8")}${tower(850, 520, "#34d399")}${tower(1230, 380, "#fbbf24")}
      <g stroke="#fde047" stroke-width="6" class="flash"><line x1="440" y1="450" x2="560" y2="330"/><line x1="880" y1="540" x2="1000" y2="620"/></g>
      ${inv(120, 640, "#f87171")}${inv(260, 560, "#fb923c")}${inv(700, 310, "#f87171")}${inv(1100, 600, "#e11d48")}`);
  };
  function demo(el, a) {
    el.innerHTML = `<div class="cv-wrap"><canvas width="800" height="450"></canvas></div><div class="hud" id="hud"></div>
      <div class="endc" id="end" hidden><div><h2 style="margin-top:0" id="et"></h2><p id="ep"></p><button class="mb sm" id="again">Jogar de novo</button></div></div>`;
    const c = el.querySelector("canvas"), x = c.getContext("2d"), hud = el.querySelector("#hud"), end = el.querySelector("#end");
    const P = [[-20, 330], [200, 330], [200, 120], [420, 120], [420, 320], [620, 320], [620, 200], [820, 200]], seg = []; let L = 0;
    for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push([L, d]); L += d; }
    const at = d => { for (let i = 0; i < seg.length; i++) if (d <= seg[i][0] + seg[i][1]) { const t = (d - seg[i][0]) / seg[i][1]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; } return P[P.length - 1]; };
    const TOTAL = 12; let slots, inv, res, life, t, sent, fx, over, raf;
    const reset = () => { slots = [[120, 230], [310, 230], [520, 230], [700, 290]].map(s => ({ x: s[0], y: s[1], on: 0, cd: 0 })); inv = []; res = 100; life = 10; t = 0; sent = 0; fx = []; over = 0; end.hidden = true; };
    reset(); end.querySelector("#again").onclick = reset;
    c.onpointerdown = e => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) * 800 / r.width, py = (e.clientY - r.top) * 450 / r.height;
      const s = slots.find(q => !q.on && Math.hypot(q.x - px, q.y - py) < 32);
      if (s && res >= 40 && !over) { s.on = 1; res -= 40; }
    };
    function finish(win) { over = 1; end.hidden = false; end.querySelector("#et").textContent = win ? "Onda concluída!" : "O organismo foi invadido"; end.querySelector("#ep").textContent = win ? `Você protegeu o organismo com ${life} de 10 de vida. Energia bem administrada.` : "Tente posicionar as estruturas mais cedo."; }
    function step() {
      if (!over) {
        t++;
        if (sent < TOTAL && t % 55 === 0) { inv.push({ d: 0, hp: 4, sp: 1.1 + Math.random() * .3 }); sent++; }
        if (t % 90 === 0) res += 5;
        inv.forEach(v => { v.d += v.sp; }); inv = inv.filter(v => { if (v.d >= L) { life--; return false; } return true; });
        slots.forEach(s => { if (!s.on) return; if (--s.cd > 0) return; const tg = inv.filter(v => { const p = at(v.d); return Math.hypot(p[0] - s.x, p[1] - s.y) < 115; }).sort((m, n) => n.d - m.d)[0];
          if (tg) { const p = at(tg.d); fx.push({ x1: s.x, y1: s.y, x2: p[0], y2: p[1], l: 6 }); tg.hp -= 2; s.cd = 28; if (tg.hp <= 0) { inv = inv.filter(v => v !== tg); res += 15; a.score(5); } } });
        fx = fx.filter(f => --f.l > 0);
        if (life <= 0) finish(false); else if (sent === TOTAL && !inv.length) finish(true);
      }
      const g = x.createRadialGradient(400, 225, 40, 400, 225, 520); g.addColorStop(0, "#831843"); g.addColorStop(1, "#2e1065"); x.fillStyle = g; x.fillRect(0, 0, 800, 450);
      x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#1f2937"; x.lineWidth = 56; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
      slots.forEach(s => { x.strokeStyle = s.on ? "#38bdf8" : "#ffffff66"; x.lineWidth = 3; x.setLineDash(s.on ? [] : [5, 5]); x.beginPath(); x.arc(s.x, s.y, 24, 0, 7); x.stroke(); x.setLineDash([]);
        if (s.on) { x.fillStyle = "#0f172a"; x.fill(); x.fillStyle = "#38bdf8"; x.beginPath(); x.moveTo(s.x, s.y - 14); x.lineTo(s.x + 12, s.y + 9); x.lineTo(s.x - 12, s.y + 9); x.fill(); } else { x.fillStyle = "#fff"; x.font = "13px sans-serif"; x.textAlign = "center"; x.fillText("40", s.x, s.y + 5); } });
      inv.forEach(v => { const p = at(v.d); x.fillStyle = "#f87171"; x.beginPath(); for (let i = 0; i < 16; i++) { const an = Math.PI / 8 * i, r = i % 2 ? 9 : 15; x.lineTo(p[0] + Math.cos(an) * r, p[1] + Math.sin(an) * r); } x.fill(); x.fillStyle = "#fff"; x.fillRect(p[0] - 5, p[1] - 3, 3, 3); x.fillRect(p[0] + 2, p[1] - 3, 3, 3); });
      x.strokeStyle = "#fde047"; x.lineWidth = 3; fx.forEach(f => { x.beginPath(); x.moveTo(f.x1, f.y1); x.lineTo(f.x2, f.y2); x.stroke(); });
      hud.textContent = `Energia: ${res}  |  Organismo: ${life}/10  |  Onda: ${sent}/${TOTAL}. Toque num círculo vazio para posicionar uma estrutura (40).`;
      raf = requestAnimationFrame(step);
    }
    step();
    return () => cancelAnimationFrame(raf);
  }
  BV.games["defesa-organismo"] = {
    scene, demo, logo: "DEFESA DO<br>ORGANISMO", sub: "Proteja o organismo com estratégia e recursos",
    buttons: [["INICIAR DEFESA", "play"], ["SELECIONAR FASE", "fases"], ["ENCICLOPÉDIA", "enc"], ["CONFIGURAÇÕES", "cfg"]],
    act: {
      fases: a => a.modal("Selecionar fase", `<ul class="lst"><li><b>Onda 1: Primeira linha</b> disponível na demonstração.</li><li class="lock">Onda 2: Reforços (versão completa)</li><li class="lock">Onda 3: Chefe da fadiga (versão completa)</li></ul><p><button class="mb sm" data-do="play">Jogar Onda 1</button></p>`),
      enc: a => a.modal("Enciclopédia", `<p class="mut">Representações lúdicas: os carboidratos não são armas do sistema imune.</p><ul class="lst"><li><b>Torre de Reserva (amido/glicogênio):</b> simboliza energia guardada para uso futuro.</li><li><b>Parede de Celulose:</b> simboliza a função estrutural dos carboidratos.</li><li><b>Fonte de Glicose:</b> simboliza a energia imediata das células.</li><li><b>Invasores:</b> inimigos fictícios, como Fadiga e Sedentarismo.</li></ul>`)
    }
  };
})();
