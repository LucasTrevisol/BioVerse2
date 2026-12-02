/* Perfil local (localStorage). Pontos e conquistas são demonstrativos nesta versão. */
window.BV = window.BV || {};
BV.AVC = ["#2563eb", "#22d3ee", "#34d399", "#fbbf24", "#f472b6", "#a78bfa"];
BV.toast = m => { const t = document.getElementById("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2800); };
BV.profile = (() => {
  const K = "bioverse.v11"; let s = null;
  try { s = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  s = Object.assign({ name: "Jogador", av: 0, pts: 0, vis: {}, ach: {}, reduce: false, fs: false }, s || {});
  const save = () => { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} };
  const ACH = [
    { id: "first", n: "Primeiro contato", d: "Abra uma demonstração.", f: () => Object.keys(s.vis).length >= 1 },
    { id: "explorer", n: "Explorador do BIOVERSE", d: "Abra todas as demonstrações.", f: () => Object.keys(s.vis).length >= BV.GAMES.length },
    { id: "fs", n: "Modo imersivo", d: "Entre em tela cheia em um jogo.", f: () => s.fs },
    { id: "collector", n: "Colecionador", d: "Alcance 300 pontos demonstrativos.", f: () => s.pts >= 300 }
  ];
  const check = () => ACH.forEach(a => { if (!s.ach[a.id] && a.f()) { s.ach[a.id] = 1; BV.toast("Conquista desbloqueada: " + a.n); } });
  return {
    s, ACH, save,
    level: () => 1 + Math.floor(s.pts / 200),
    add(n) { s.pts += n; check(); save(); if (BV.head) BV.head(); },
    visit(id) { s.vis[id] = 1; check(); save(); },
    fullscreen() { s.fs = true; check(); save(); },
    set(k, v) { s[k] = v; save(); if (BV.head) BV.head(); }
  };
})();
