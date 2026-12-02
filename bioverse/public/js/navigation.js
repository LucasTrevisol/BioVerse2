/* Roteamento por hash: #/home #/library #/categories #/about #/profile #/game/<id> #/play/<id> */
(() => {
  function route() {
    const [p, id] = (location.hash.slice(2) || "home").split("/");
    if (BV.player.active()) BV.player.close();
    document.body.classList.toggle("playing", p === "play");
    document.querySelectorAll("#nav button, #n-profile").forEach(b => b.classList.toggle("on", b.id === "n-" + p || (p === "game" && b.id === "n-library")));
    window.scrollTo(0, 0);
    if (p === "play") return BV.player.open(id);
    (BV.views[p] || BV.views.home)(id);
  }
  BV.nav = { go: h => { location.hash = "#/" + h; }, route };
  document.addEventListener("click", e => { const t = e.target.closest("[data-go]"); if (t && !t.closest(".stage")) BV.nav.go(t.dataset.go); });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches && e.target.matches("[data-go]:not(button)")) BV.nav.go(e.target.dataset.go); });
  addEventListener("hashchange", route);
  BV.head(); route();
})();
