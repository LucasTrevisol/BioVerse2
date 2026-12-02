/* Controlador da experiência de jogo: tela inicial exclusiva, demonstração, tela cheia, configurações e janelas. */
window.BV = window.BV || {};
BV.player = (() => {
  let root = null, g = null, mod = null, sb = null, cleanup = null, banner = null;
  const $ = s => root.querySelector(s);

  const api = {
    score: n => BV.profile.add(n),
    run: (act, opts) => run(act, opts),
    modal(title, html, wire) {
      const o = document.createElement("div"); o.className = "mo";
      o.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2>${html}<p><button class="mb sm" data-close>Fechar</button></p></div>`;
      root.append(o);
      const close = () => o.remove();
      o.querySelectorAll("[data-close]").forEach(b => b.onclick = close);
      o.onclick = e => { if (e.target === o) close(); };
      o.querySelectorAll("[data-do]").forEach(b => b.onclick = () => { close(); run(b.dataset.do); });
      if (wire) wire(o, close);
    }
  };

  function open(id) {
    g = BV.GAMES.find(x => x.id === id); mod = BV.games[id];
    if (!g || !mod) return BV.nav.go("library");
    root = document.createElement("div");
    root.className = "stage st-" + id + (BV.profile.s.reduce ? " reduce" : "");
    root.style.setProperty("--acc", g.acc);
    root.innerHTML = `<div class="stage-bar"><button class="pill home" id="sb-home" aria-label="Voltar ao BIOVERSE">← BIOVERSE</button><span class="stage-title">${g.nome}</span>
      <span class="stage-r"><button class="pill" id="sb-menu" hidden>☰ Menu do jogo</button><button class="pill" id="sb-fs">⛶ Tela cheia</button></span></div><div class="stage-body" id="sb"></div>`;
    document.body.append(root);
    sb = $("#sb");
    $("#sb-home").onclick = () => { BV.fs.exit(); BV.nav.go("game/" + id); };
    $("#sb-menu").onclick = menu;
    $("#sb-fs").onclick = () => BV.fs.toggle(root);
    menu();
  }
  function stopDemo() { if (cleanup) { cleanup(); cleanup = null; } }
  function menu() {
    stopDemo(); $("#sb-menu").hidden = true;
    sb.innerHTML = `<div class="menu m-${g.id}"><div class="menu-bg">${mod.scene()}</div>${mod.fore ? mod.fore() : ""}
      <div class="menu-ui"><h1 class="logo">${mod.logo}</h1><p class="sub">${mod.sub}</p>
      <nav class="mbtns">${mod.buttons.map(b => `<button class="mb" data-act="${b[1]}">${b[0]}</button>`).join("")}</nav></div></div>`;
    sb.querySelectorAll(".mb").forEach(b => b.onclick = () => run(b.dataset.act));
  }
  function run(act, opts) {
    if (act === "play") return play(opts);
    if (act === "cfg") return settings();
    if (act === "lib") { BV.fs.exit(); BV.nav.go("library"); return; }
    if (mod.act && mod.act[act]) mod.act[act](api);
  }
  function play(opts) {
    // chamado diretamente do clique do jogador, como a Fullscreen API exige
    if (!BV.fs.el()) BV.fs.enter(root).then(ok => { if (!ok && !BV.fs.el()) showBanner(); });
    demo(opts);
  }
  function demo(opts) {
    stopDemo(); BV.profile.visit(g.id); $("#sb-menu").hidden = false;
    sb.innerHTML = `<div class="demo d-${g.id}" id="dm"></div>`;
    cleanup = mod.demo($("#dm"), api, opts || {}) || null;
  }
  function showBanner() {
    if (banner || !root) return;
    banner = document.createElement("div"); banner.className = "fsb";
    banner.innerHTML = `<span>${BV.fs.can() ? "O navegador bloqueou a tela cheia automática." : "Este navegador não permite tela cheia; o jogo usa toda a janela."}</span>${BV.fs.can() ? '<button class="mb sm" id="fsb-go">Ativar tela cheia</button>' : ""}<button class="mb sm" id="fsb-x" aria-label="Dispensar aviso">×</button>`;
    root.append(banner);
    const rm = () => { if (banner) banner.remove(); banner = null; };
    banner.querySelector("#fsb-x").onclick = rm;
    const go = banner.querySelector("#fsb-go"); if (go) go.onclick = () => { BV.fs.enter(root); rm(); };
  }
  function settings() {
    api.modal("Configurações", `<p><button class="mb sm" id="cfg-fs"></button></p><p class="mut">${BV.fs.can() ? "Você também pode sair da tela cheia com a tecla ESC." : "Este navegador não permite tela cheia."}</p>
      <label class="chk"><input type="checkbox" id="cfg-rd" ${BV.profile.s.reduce ? "checked" : ""}> Reduzir animações</label>`, o => {
      const b = o.querySelector("#cfg-fs"), lab = () => { b.textContent = BV.fs.el() ? "Sair da tela cheia" : "Ativar tela cheia"; };
      lab(); b.onclick = () => BV.fs.toggle(root).then(lab);
      o.querySelector("#cfg-rd").onchange = e => { BV.profile.set("reduce", e.target.checked); root.classList.toggle("reduce", e.target.checked); };
    });
  }
  function close() {
    stopDemo(); if (banner) banner = null;
    BV.fs.exit(); if (root) root.remove(); root = null;
  }
  BV.fs.on(() => {
    if (!root) return;
    const on = !!BV.fs.el(); $("#sb-fs").textContent = on ? "⛶ Sair" : "⛶ Tela cheia";
    if (on) { BV.profile.fullscreen(); if (banner) { banner.remove(); banner = null; } }
  });
  return { open, close, active: () => !!root };
})();
