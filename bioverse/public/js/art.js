/* Ferramentas de ilustração compartilhadas (SVG gerado por código, sem imagens externas) */
window.BV = window.BV || {};
BV.hexP = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i + Math.PI / 6; return (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1); }).join(" ");
BV.hex = (cx, cy, r, fill, o = 1, cls = "", stroke = "#fff") => `<polygon class="${cls}" points="${BV.hexP(cx, cy, r)}" fill="${fill}" fill-opacity="${o}" stroke="${stroke}" stroke-opacity=".7" stroke-width="3"/>`;
BV.rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
BV.svg = (vb, defs, body) => `<svg class="scene" viewBox="${vb || "0 0 1600 900"}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
