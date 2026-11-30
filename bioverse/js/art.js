/* Ferramentas de ilustração compartilhadas (SVG gerado por código, sem imagens externas) */
window.BV = window.BV || {};
BV.hexP = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i + Math.PI / 6; return (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1); }).join(" ");
BV.hex = (cx, cy, r, fill, o = 1, cls = "") => `<polygon class="${cls}" points="${BV.hexP(cx, cy, r)}" fill="${fill}" fill-opacity="${o}" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>`;
BV.face = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><circle cx="-14" cy="-6" r="7" fill="#fff"/><circle cx="14" cy="-6" r="7" fill="#fff"/><circle cx="-12" cy="-5" r="3.5" fill="#0b1220"/><circle cx="12" cy="-5" r="3.5" fill="#0b1220"/><path d="M-12 12q12 10 24 0" fill="none" stroke="#0b1220" stroke-width="3.5" stroke-linecap="round"/></g>`;
BV.pix = (map, pal, x, y, s) => map.map((row, j) => [...row].map((ch, i) => pal[ch] ? `<rect x="${x + i * s}" y="${y + j * s}" width="${s}" height="${s}" fill="${pal[ch]}"/>` : "").join("")).join("");
BV.rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
BV.svg = (vb, defs, body) => `<svg class="scene" viewBox="${vb || "0 0 1600 900"}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
/* Personagem molecular centrado em (x, y), escala s */
BV.molChar = (ch, col, x, y, s, cls = "") => {
  let b = "";
  if (ch === "glicose") b = BV.hex(60, 60, 40, col);
  else if (ch === "sacarose") b = BV.hex(40, 62, 28, col) + BV.hex(80, 62, 28, "#fbbf24");
  else if (ch === "amido") b = [18, 46, 74, 102].map(i => BV.hex(i, 70, 15, col)).join("");
  else if (ch === "glicogenio") b = BV.hex(60, 60, 22, col) + [[60, 22], [93, 41], [93, 79], [60, 98], [27, 79], [27, 41]].map(p => BV.hex(p[0], p[1], 13, col, .7)).join("");
  else if (ch === "celulose") b = [40, 60, 80].map(j => [24, 50, 76, 100].map(i => BV.hex(i, j, 10, col)).join("")).join("");
  else b = `<polygon points="60,6 72,38 108,30 84,58 112,86 76,80 60,114 44,80 8,86 36,58 12,30 48,38" fill="${col}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><g transform="translate(-60 -60)">${b}${BV.face(60, 56, 1)}</g></g></g>`;
};
BV.CHARS = {
  glicose: { n: "Glicose", col: "#22d3ee", hp: 90, atk: 14, tag: "Monossacarídeo", d: "Açúcar simples e fonte imediata de energia para as células.", sk: "Explosão de ATP" },
  sacarose: { n: "Sacarose", col: "#a78bfa", hp: 100, atk: 12, tag: "Dissacarídeo", d: "Formada por glicose + frutose; é o açúcar de mesa.", sk: "Dupla Ligação" },
  amido: { n: "Amido", col: "#34d399", hp: 120, atk: 10, tag: "Polissacarídeo", d: "Reserva de energia dos vegetais, formada por muitas glicoses.", sk: "Reserva Vegetal" },
  glicogenio: { n: "Glicogênio", col: "#f472b6", hp: 110, atk: 11, tag: "Polissacarídeo", d: "Reserva de energia dos animais; também ocorre em fungos.", sk: "Estoque Rápido" },
  celulose: { n: "Celulose", col: "#fbbf24", hp: 130, atk: 9, tag: "Polissacarídeo", d: "Função estrutural: forma a parede celular vegetal e é fibra alimentar.", sk: "Parede Celular" }
};
