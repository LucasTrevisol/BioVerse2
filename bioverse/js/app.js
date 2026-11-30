/* Páginas: início, sobre, perfil, página individual do jogo */
(() => {
  const app = document.getElementById("app");
  BV.head = () => {
    const s = BV.profile.s;
    document.getElementById("hname").textContent = s.name;
    document.getElementById("hlvl").textContent = "Nível " + BV.profile.level();
    const a = document.getElementById("hav"); a.style.background = BV.AVC[s.av]; a.textContent = s.name[0].toUpperCase();
  };
  const hero = () => BV.svg("0 0 1600 700", `<radialGradient id="hg" cx=".7" cy=".4" r=".8"><stop offset="0" stop-color="#1d4ed8" stop-opacity=".55"/><stop offset="1" stop-color="#0a1020" stop-opacity="0"/></radialGradient>`,
    `<rect width="1600" height="700" fill="url(#hg)"/><g fill="none" stroke="#2563eb" stroke-opacity=".5" stroke-width="2"><ellipse cx="1150" cy="330" rx="420" ry="130" transform="rotate(-25 1150 330)"/><ellipse cx="1150" cy="330" rx="330" ry="100" transform="rotate(35 1150 330)" stroke="#22d3ee"/><circle cx="1150" cy="330" r="230" stroke-dasharray="6 14"/></g>
    <g stroke="#e2e8f0" stroke-opacity=".25" stroke-width="2"><line x1="1150" y1="330" x2="860" y2="180"/><line x1="1150" y1="330" x2="1450" y2="520"/><line x1="1150" y1="330" x2="1400" y2="120"/><line x1="1150" y1="330" x2="980" y2="560"/></g>
    ${BV.hex(1150, 330, 90, "#2563eb", .35, "float")}${BV.hex(1150, 330, 50, "#22d3ee", .45)}${BV.hex(860, 180, 34, "#a78bfa", .6, "float f2")}${BV.hex(1450, 520, 40, "#34d399", .55, "float f3")}${BV.hex(1400, 120, 26, "#f472b6", .6, "float")}${BV.hex(980, 560, 28, "#fbbf24", .6, "float f2")}`);

  BV.views.home = () => {
    const f = BV.GAMES[0];
    app.innerHTML = `<div class="view">
      <section class="hero"><div class="hero-art">${hero()}</div><div class="hero-tx"><span class="eyebrow">Explore. Aprenda. Jogue.</span><h1>UM UNIVERSO DE POSSIBILIDADES.</h1>
      <p>Explore diferentes experiências, descubra o mundo das biomoléculas e aprenda enquanto joga.</p>
      <div class="row"><button class="btn p big" data-go="library">EXPLORAR JOGOS</button><button class="btn s big" data-go="about">CONHECER O BIOVERSE</button></div></div></section>
      <h2 class="sec">Jogo em destaque</h2>
      <article class="feat" style="--acc:${f.acc}"><div class="cv">${BV.games[f.id].scene()}</div><div class="fb"><span class="tag">${f.cat}</span><h3>${f.nome}</h3><p>${f.desc}</p><button class="btn p" data-go="game/${f.id}">Conhecer o jogo</button></div></article>
      <h2 class="sec">Mais experiências</h2><div class="grid">${BV.GAMES.slice(1).map(BV.card).join("")}</div></div>`;
  };
  BV.views.about = () => {
    app.innerHTML = `<section class="view about"><h1>Sobre o BIOVERSE</h1><p class="lead">Um universo digital de aprendizagem sobre biomoléculas.</p>
      <div class="grid two"><div class="panel"><h3>O que é</h3><p>O BIOVERSE é uma biblioteca de jogos educativos criada para uma apresentação escolar de Biologia e Química para o 3º ano do Ensino Médio. O primeiro tema são os carboidratos, e a estrutura permite acrescentar proteínas, lipídios, vitaminas e ácidos nucleicos.</p></div>
      <div class="panel"><h3>Como navegar</h3><p>Use a Biblioteca para pesquisar e filtrar os jogos. Abra a página de um jogo para ler a proposta e o objetivo educativo, depois entre na demonstração. Cada jogo tem tela inicial própria e suporte a tela cheia.</p></div>
      <div class="panel"><h3>Sobre as demonstrações</h3><p>Esta é a versão 1.1. Cada jogo tem uma demonstração curta, mostrando como será a experiência completa. Pontos, nível e conquistas do perfil são demonstrativos e ficam salvos só neste navegador.</p></div>
      <div class="panel"><h3>Próximos passos</h3><p>Jogos completos, ranking, conquistas reais, pontuação compartilhada e multiplayer com salas e códigos de convite. Cada jogo é um módulo independente, o que facilita essa expansão.</p></div></div>
      <p><button class="btn p" data-go="library">Ir para a biblioteca</button></p></section>`;
  };
  BV.views.game = id => {
    const g = BV.GAMES.find(x => x.id === id); if (!g) return BV.nav.go("library");
    const m = BV.games[id];
    app.innerHTML = `<section class="view gp" style="--acc:${g.acc}"><div class="gp-hero">${m.scene()}<div class="gp-tx"><span class="tag">${g.cat}</span><h1>${g.nome}</h1><p>${g.genero}</p></div></div>
      <div class="gp-body"><div class="gp-main"><h2>Sobre o jogo</h2><p>${g.longa}</p><h3>Objetivo educativo</h3><p>${g.obj}</p>
      <div class="facts"><div><small>Gênero</small><b>${g.genero}</b></div><div><small>Categoria</small><b>${g.cat}</b></div><div><small>Modalidades</small><b>Individual e Multiplayer</b></div></div>
      <h3>Imagens ilustrativas</h3><div class="shots">${["0 0 800 450", "800 0 800 450", "400 450 800 450"].map(v => `<div class="shot">${m.scene(v)}</div>`).join("")}</div></div>
      <aside class="gp-side"><h3>Modalidade</h3><div class="modes"><button class="mode on" data-m="ind">Individual</button><button class="mode" data-m="mp">Multiplayer</button></div>
      <p class="mut" id="mmsg">Individual: jogue a demonstração agora, direto no navegador.</p>
      <button class="btn p big" data-go="play/${g.id}">JOGAR DEMONSTRAÇÃO</button><button class="btn s big" data-go="library">VOLTAR À BIBLIOTECA</button></aside></div></section>`;
    app.querySelectorAll(".mode").forEach(b => b.onclick = () => {
      app.querySelectorAll(".mode").forEach(x => x.classList.toggle("on", x === b));
      const mp = b.dataset.m === "mp";
      document.getElementById("mmsg").textContent = mp ? "Multiplayer em desenvolvimento. Por enquanto, jogue a demonstração individual." : "Individual: jogue a demonstração agora, direto no navegador.";
      if (mp) BV.toast("Multiplayer em desenvolvimento.");
    });
  };
  BV.views.profile = () => {
    const s = BV.profile.s, vis = Object.keys(s.vis).length;
    app.innerHTML = `<section class="view"><h1>Perfil do jogador</h1><div class="panel prof"><div class="av big" style="background:${BV.AVC[s.av]}">${s.name[0].toUpperCase()}</div>
      <div><label class="mut" for="nm">Nome do jogador</label><br><input id="nm" class="inp" maxlength="16" value="${s.name.replace(/"/g, "&quot;")}"><button class="btn p sm" id="sv">Salvar nome</button>
      <p class="mut">Escolha um avatar</p><div class="avs">${BV.AVC.map((c, i) => `<button data-av="${i}" class="${i === s.av ? "on" : ""}" style="background:${c}" aria-label="Avatar ${i + 1}">${"ABCDEF"[i]}</button>`).join("")}</div></div></div>
      <div class="stats"><div class="stat"><b>${BV.profile.level()}</b>Nível</div><div class="stat"><b>${s.pts}</b>Pontuação demonstrativa</div><div class="stat"><b>${BV.GAMES.length}</b>Jogos disponíveis</div><div class="stat"><b>${vis}/${BV.GAMES.length}</b>Demos visitadas</div></div>
      <h2 class="sec">Conquistas demonstrativas</h2><div class="panel">${BV.profile.ACH.map(a => `<div class="ach ${s.ach[a.id] ? "" : "off"}"><div class="ico">${a.n[0]}</div><div><b>${a.n}</b><br><small class="mut">${a.d}</small></div></div>`).join("")}</div>
      <h2 class="sec">Jogos disponíveis</h2><div class="grid">${BV.GAMES.map(BV.card).join("")}</div></section>`;
    document.getElementById("sv").onclick = () => { BV.profile.set("name", (document.getElementById("nm").value.trim() || "Jogador").slice(0, 16)); BV.toast("Nome salvo"); BV.views.profile(); };
    app.querySelectorAll("[data-av]").forEach(b => b.onclick = () => { BV.profile.set("av", +b.dataset.av); BV.views.profile(); });
  };
})();
