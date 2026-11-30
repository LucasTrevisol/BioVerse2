/* Biblioteca, cartões e categorias */
window.BV = window.BV || {};
BV.views = BV.views || {};
BV.lib = { filter: "Todos", q: "" };
BV.card = g => `<article class="card" data-go="game/${g.id}" tabindex="0" aria-label="${g.nome}">
  <div class="cv">${BV.games[g.id].scene()}</div>
  <div class="cb"><span class="tag">${g.cat}</span><h3>${g.nome}</h3><p>${g.desc}</p>
  <div class="meta"><span>Individual</span><span class="soon">Multiplayer em breve</span></div>
  <button class="btn p sm" data-go="game/${g.id}">Conhecer</button></div></article>`;
BV.views.library = () => {
  const app = document.getElementById("app");
  app.innerHTML = `<section class="view lib"><h1>Biblioteca BIOVERSE</h1><p class="lead">Escolha sua próxima experiência e descubra diferentes maneiras de aprender.</p>
    <div class="tools"><input id="q" type="search" placeholder="Pesquisar jogos pelo nome" aria-label="Pesquisar jogos pelo nome" value="${BV.lib.q.replace(/"/g, "&quot;")}">
    <div class="chips">${["Todos", ...BV.CATS].map(c => `<button class="chip ${c === BV.lib.filter ? "on" : ""}" data-f="${c}">${c}</button>`).join("")}</div></div><div class="grid" id="lg"></div></section>`;
  const fill = () => {
    const q = BV.lib.q.toLowerCase().trim();
    const l = BV.GAMES.filter(g => (BV.lib.filter === "Todos" || g.cat === BV.lib.filter) && g.nome.toLowerCase().includes(q));
    document.getElementById("lg").innerHTML = l.map(BV.card).join("") || `<p class="empty">Nenhum jogo encontrado. Limpe a busca ou escolha outra categoria.</p>`;
  };
  fill();
  document.getElementById("q").oninput = e => { BV.lib.q = e.target.value; fill(); };
  app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
    BV.lib.filter = b.dataset.f; fill();
    app.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("on", x === b));
  });
};
BV.views.categories = () => {
    document.getElementById("app").innerHTML = `<section class="view"><h1>Categorias</h1><p class="lead">Explore os jogos por tipo de experiência.</p>
    <div class="grid cats">${BV.CATS.map(c => { const l = BV.GAMES.filter(g => g.cat === c); return `<div class="catc"><div class="ci"><svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><polygon points="24,4 41,14 41,34 24,44 7,34 7,14" fill="#2563eb14" stroke="#2563eb" stroke-width="3"/><circle cx="24" cy="24" r="5" fill="#2563eb"/></svg></div><h3>${c}</h3><p>${l.map(g => g.nome).join(", ")}</p><button class="btn p sm" data-cat="${c}">Ver jogos</button></div>`; }).join("")}</div></section>`;
  document.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { BV.lib.filter = b.dataset.cat; BV.lib.q = ""; BV.nav.go("library"); });
};
