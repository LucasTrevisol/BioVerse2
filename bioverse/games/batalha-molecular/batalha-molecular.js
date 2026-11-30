/* Batalha Molecular: tela inicial de RPG + demonstração de batalha por turnos (história ou duelo local) */
(() => {
  const C = BV.CHARS;
  const scene = vb => BV.svg(vb, `<radialGradient id="bms" cx=".5" cy=".7" r=".9"><stop offset="0" stop-color="#5b21b6"/><stop offset=".6" stop-color="#2e1065"/><stop offset="1" stop-color="#0f0a1f"/></radialGradient>`,
    `<rect width="1600" height="900" fill="url(#bms)"/><ellipse cx="800" cy="780" rx="660" ry="120" fill="#1e1b4b" stroke="#a78bfa" stroke-width="6"/><ellipse cx="800" cy="780" rx="480" ry="80" fill="none" stroke="#c4b5fd" stroke-opacity=".5" stroke-dasharray="14 12" stroke-width="4"/>
    ${BV.molChar("glicose", "#22d3ee", 420, 520, 3.2, "bob")}${BV.molChar("celulose", "#fbbf24", 1180, 520, 3.2, "bob")}
    <polyline class="flash" points="640,420 700,380 690,440 770,400 740,470 830,430" fill="none" stroke="#fde047" stroke-width="10" stroke-linejoin="round"/>
    <g fill="#fde047" class="twk"><circle cx="700" cy="330" r="8"/><circle cx="900" cy="440" r="6"/><circle cx="840" cy="350" r="5"/></g>
    <text x="800" y="360" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="800" font-size="120" fill="#fff" fill-opacity=".9">VS</text>`);
  const rnd = n => Math.floor(Math.random() * n);

  function demo(el, a, o) {
    const duel = o.mode === "duelo";
    const E = { n: "Fadiga Sombria", col: "#f87171", hp: 80, atk: 9 };
    const U = (k, n) => k === "enemy" ? { k, n: E.n, col: E.col, hp: E.hp, max: E.hp, atk: E.atk, en: 2, g: 0 } : { k, n, col: C[k].col, hp: C[k].hp, max: C[k].hp, atk: C[k].atk, en: 2, g: 0 };
    let p, t, log, over, tm;
    const reset = () => { p = duel ? [U("glicose", "Jogador 1"), U("celulose", "Jogador 2")] : [U("glicose", "Você"), U("enemy")]; t = 0; over = 0; log = [duel ? "Duelo local: os dois jogadores alternam no mesmo aparelho." : "Uma Fadiga Sombria apareceu!"]; draw(); };
    const hit = (w, base) => { const d = p[1 - w]; let n = base + rnd(5); if (d.g) { n = Math.round(n * (1 - d.g)); d.g = 0; } d.hp = Math.max(0, d.hp - n); return n; };
    function act(w, type) {
      const u = p[w]; if (over || t !== w) return;
      if (type === "attack") log.push(`${u.n} ataca e causa ${hit(w, u.atk)} de dano.`);
      else if (type === "defend") { u.g = .5; u.en = Math.min(6, u.en + 1); log.push(`${u.n} se defende e ganha +1 de energia.`); }
      else { u.en -= 3; log.push(`${u.n} usa a habilidade${u.k !== "enemy" ? " " + C[u.k].sk : ""} e causa ${hit(w, 28)} de dano! (habilidade fictícia)`); }
      if (p[1 - w].hp <= 0) { over = 1; log.push(`${u.n} venceu a batalha!`); a.score(25); return draw(); }
      t = 1 - w; p[t].en = Math.min(6, p[t].en + 1); draw();
      if (!duel && t === 1) tm = setTimeout(() => act(1, p[1].en >= 3 && Math.random() < .4 ? "special" : "attack"), 900);
    }
    const card = (u, i) => `<div class="bcard ${t === i && !over ? "act" : ""}"><svg viewBox="0 0 160 160" aria-hidden="true">${BV.molChar(u.k, u.col, 80, 80, 1.2)}</svg><b>${u.n}</b><div class="hp"><i style="width:${u.hp / u.max * 100}%"></i></div><small>${u.hp}/${u.max} PV ${u.g ? "🛡" : ""}</small><div class="en">${[0, 1, 2, 3, 4, 5].map(k => `<u class="${k < u.en ? "on" : ""}"></u>`).join("")}</div></div>`;
    function draw() {
      const w = t, u = p[w], mine = !over && (duel || w === 0);
      el.innerHTML = `<div class="bt"><div class="arena">${card(p[0], 0)}<div style="text-align:center;font-weight:800;color:#c4b5fd">VS</div>${card(p[1], 1)}</div>
        <div class="btlog">${log.slice(-4).map(l => `<p>${l}</p>`).join("")}</div>
        <div class="acts"><span class="mut" style="align-self:center">${over ? "Fim da batalha" : duel ? "Vez do " + u.n : w === 0 ? "Sua vez" : "Vez do adversário"}</span>
        <button class="mb sm" data-a="attack" ${mine ? "" : "disabled"}>Atacar</button><button class="mb sm" data-a="special" ${mine && u.en >= 3 ? "" : "disabled"}>Habilidade (3 ⚡)</button><button class="mb sm" data-a="defend" ${mine ? "" : "disabled"}>Defender</button>${over ? '<button class="mb sm" id="again">Jogar de novo</button>' : ""}</div></div>`;
      el.querySelectorAll("[data-a]").forEach(b => b.onclick = () => act(t, b.dataset.a));
      const ag = el.querySelector("#again"); if (ag) ag.onclick = reset;
    }
    reset();
    return () => clearTimeout(tm);
  }
  BV.games["batalha-molecular"] = {
    scene, demo, logo: "BATALHA<br>MOLECULAR", sub: "Moléculas em combate por turnos",
    buttons: [["MODO HISTÓRIA", "historia"], ["DUELO LOCAL", "duelo"], ["PERSONAGENS", "chars"], ["CONFIGURAÇÕES", "cfg"]],
    act: {
      historia: a => a.run("play", { mode: "historia" }),
      duelo: a => a.run("play", { mode: "duelo" }),
      chars: a => a.modal("Personagens", `<p class="mut">As habilidades são fictícias, criadas apenas para o jogo.</p><div class="cl">${Object.keys(C).map(k => `<div><svg viewBox="0 0 120 120">${BV.molChar(k, C[k].col, 60, 60, .8)}</svg><span><b>${C[k].n}</b> (${C[k].tag})<br><small>${C[k].d}<br>PV ${C[k].hp}, ataque ${C[k].atk}. Habilidade: ${C[k].sk}.</small></span></div>`).join("")}</div>`)
    }
  };
})();
