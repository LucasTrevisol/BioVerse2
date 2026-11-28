/* Escape Room: O Código da Glicose. Dados e regras puras, usados no navegador (modo solo) e no servidor (modo cooperativo). */
(function (root, factory) {
  const m = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = m; else root.BV_ESC_CORE = m;
})(typeof self !== "undefined" ? self : this, function () {
  const LIMIT_MS = 15 * 60 * 1000;
  const ROOMS = [
    { nome: "Bancada de Classificação", intro: "A porta se fechou! O cofre da bancada guarda o primeiro fragmento da fórmula da glicose. Ele pede 3 dígitos.",
      objs: [
        { ic: "🪧", n: "Cartaz dos grupos", x: "1 = Monossacarídeo (açúcar simples). 2 = Dissacarídeo (dois açúcares simples ligados). 3 = Polissacarídeo (muitos açúcares simples ligados)." },
        { ic: "🧴", n: "Etiquetas dos frascos", x: "O cofre lê os frascos na ordem A, B, C. Frasco A: sacarose. Frasco B: glicose. Frasco C: amido." },
        { ic: "📓", n: "Caderno do cientista", x: "Anotação: o código tem um dígito por frasco, e cada dígito é o número do grupo da substância." }],
      code: "213", item: "Fragmento C₆",
      erro: "O cofre não abriu. Revise de quantos açúcares simples é feita cada substância: sacarose, glicose e amido.",
      dica: "Sacarose tem dois açúcares simples (2); glicose é um açúcar simples só (1); amido é feito de muitos (3).",
      fim: "Sacarose é dissacarídeo (2), glicose é monossacarídeo (1) e amido é polissacarídeo (3). O cofre abriu e você pegou o fragmento C₆!" },
    { nome: "Geladeira das Fontes", intro: "A geladeira do laboratório está trancada por uma senha de 4 letras.",
      objs: [
        { ic: "🧊", n: "Porta da geladeira", x: "Na ordem da senha: 1) açúcar de mesa, 2) batata, 3) leite, 4) pão." },
        { ic: "📝", n: "Bilhete", x: "Cada letra da senha é a inicial do carboidrato mais característico de cada alimento, na ordem da porta." },
        { ic: "🧾", n: "Rótulos nutricionais", x: "Açúcar de mesa e leite têm açúcares com nomes próprios. Batata e pão vêm de vegetais que guardam o mesmo polissacarídeo de reserva." }],
      code: "SALA", item: "Fragmento H₁₂",
      erro: "Senha incorreta. Revise quais carboidratos aparecem no açúcar de mesa, na batata, no leite e no pão.",
      dica: "A primeira letra é S, de sacarose. O açúcar do leite é a lactose.",
      fim: "Açúcar de mesa é sacarose (S), batata é amido (A), leite tem lactose (L) e pão é amido (A). A geladeira abriu e você pegou o fragmento H₁₂!" },
    { nome: "Cofre do Armazenamento", intro: "O cofre de reservas guarda o último fragmento. A combinação tem 3 dígitos.",
      objs: [
        { ic: "🧬", n: "Painel de opções", x: "Opções: 1 = Celulose, 2 = Glicogênio, 3 = Amido." },
        { ic: "📋", n: "Ficha do cofre", x: "1º dígito: reserva de energia dos vegetais. 2º: reserva de energia dos animais (também ocorre em fungos). 3º: carboidrato estrutural da parede celular vegetal." },
        { ic: "🔬", n: "Bilhete do pesquisador", x: "Cuidado: glicose não é glicogênio! Um é um açúcar simples; o outro é um polissacarídeo de reserva." }],
      code: "321", item: "Fragmento O₆",
      erro: "Combinação errada. Diferencie reserva vegetal, reserva animal e estrutura da parede celular.",
      dica: "O primeiro dígito é 3: a reserva dos vegetais é o amido.",
      fim: "Amido (3) é a reserva dos vegetais, glicogênio (2) é a reserva de animais e fungos, e celulose (1) forma a parede celular vegetal. O cofre abriu e você pegou o fragmento O₆!" },
    { nome: "Porta Final: C₆H₁₂O₆", intro: "Com os três fragmentos, a fórmula da glicose se completa. Falta o código da porta final, com 4 dígitos.",
      objs: [
        { ic: "🧩", n: "Fechadura", x: "Os fragmentos C₆, H₁₂ e O₆ se encaixam e formam C₆H₁₂O₆, a glicose. Para abrir, responda ao painel: verdadeiro = 1, falso = 0." },
        { ic: "🖥️", n: "Painel de afirmações", x: "1) A celulose é a reserva de energia das plantas. 2) O amido é a reserva de energia das plantas. 3) Humanos digerem a celulose como fonte de glicose. 4) A celulose atua como fibra alimentar." },
        { ic: "📎", n: "Manual de segurança", x: "O código da porta é uma sequência de 4 dígitos, na ordem das afirmações do painel." }],
      code: "0101", item: "Chave final",
      erro: "A porta continua trancada. Revise a diferença entre amido (reserva) e celulose (estrutura e fibra).",
      dica: "A afirmação 2 é verdadeira (1) e a afirmação 1 é falsa (0).",
      fim: "O amido é a reserva energética vegetal; a celulose tem função estrutural. Humanos não digerem a celulose, mas ela é fibra alimentar. Vocês escaparam!" }
  ];
  const norm = v => String(v == null ? "" : v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "").toUpperCase();
  const init = now => ({ room: 0, clues: [], items: [], errs: 0, hints: 0, t0: now, done: false, msg: null });
  const owner = (ids, o) => ids.length ? ids[o % ids.length] : null;
  function inspect(s, o) {
    const r = ROOMS[s.room];
    if (s.done || !r || !r.objs[o]) return { ok: false, error: "Objeto inválido." };
    if (s.clues.some(c => c.r === s.room && c.o === o)) return { ok: false, error: "Você já inspecionou este objeto." };
    s.clues.push({ r: s.room, o, n: r.objs[o].n, x: r.objs[o].x }); s.msg = null;
    return { ok: true };
  }
  function hint(s) {
    const r = ROOMS[s.room];
    if (s.done || !r) return { ok: false };
    if (s.clues.some(c => c.r === s.room && c.o === -1)) return { ok: false, error: "A dica desta sala já foi usada." };
    s.clues.push({ r: s.room, o: -1, n: "Dica", x: r.dica }); s.hints++; s.msg = null;
    return { ok: true };
  }
  function submit(s, val, by) {
    const r = ROOMS[s.room];
    if (s.done || !r) return { ok: false };
    if (norm(val) === norm(r.code)) {
      s.items.push(r.item); s.msg = { ok: true, text: r.fim, by: by || "" }; s.room++;
      if (s.room >= ROOMS.length) s.done = true;
      return { ok: true, done: s.done };
    }
    s.errs++; s.msg = { ok: false, text: r.erro, by: by || "" };
    return { ok: false };
  }
  const score = (s, secs) => Math.max(0, 1000 - 40 * s.errs - 50 * s.hints + Math.max(0, 200 - Math.floor(secs / 6)));
  return { ROOMS, LIMIT_MS, init, inspect, hint, submit, score, owner, norm };
});
