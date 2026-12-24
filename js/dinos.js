/* DINOSSAUROS COMO OS DE VERDADE: os desenhos d'O Dinossauro Bebé (js/dinobebe.js), à parte para outros jogos os
   poderem usar. Cada bicho é uma espinha (cauda, anca, peito, pescoço) com a grossura de cada ponto; a pele é
   pintada à volta dela, com barriga clara e riscas, e as pernas têm coxa, canela e pé como as das aves.
     G.dino.maia(c, o)      Maiassauro: o = { f: fase do passo, k: 0 parado..1 a correr, cor, bebe, boca, baixa, t }
     G.dino.rex(c, o)       Tiranossauro deitado a dormir (o.acorda 0..1 levanta a cabeça)
     G.dino.rexpe(c, o)     o mesmo Tiranossauro de pé, a andar (f, k, boca, baixa)
     G.dino.brachio(c, o)   Braquiossauro: a cabeça vai a (o.hx, o.hy)
     G.dino.trice(c, o)     Triceratops        G.dino.ptera(c, o)   Pteranodonte, a bater as asas
   Todos virados para a direita e com os pés em (0,0); quem chama faz translate/scale. */
(function () {
  const TAU = Math.PI * 2, memo = {};
  function tom(cor, k) {
    const q = cor + k; if (memo[q]) return memo[q]; const n = parseInt(cor.slice(1), 16), f = function (v) { return ('0' + Math.round(Math.max(0, Math.min(255, k > 1 ? v + (255 - v) * (k - 1) : v * k))).toString(16)).slice(-2); };
    return (memo[q] = '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255));
  }
  // uma linha macia que passa por todos os pontos
  function macia(p, l, primeiro) {
    if (primeiro) p.moveTo(l[0][0], l[0][1]); else p.lineTo(l[0][0], l[0][1]);
    for (let i = 1; i < l.length - 1; i++) p.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2);
    p.lineTo(l[l.length - 1][0], l[l.length - 1][1]);
  }
  function corpo(c, pts, cor, barriga, riscas) {
    const cima = [], baixo = [], meio = []; let y0 = 1e9, y1 = -1e9;
    pts.forEach(function (q, i) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, r = q[2];
      cima.push([q[0] + nx * r, q[1] + ny * r]); baixo.push([q[0] - nx * r, q[1] - ny * r]); meio.push([q[0] - nx * r * 0.3, q[1] - ny * r * 0.3]); y0 = Math.min(y0, q[1] - r); y1 = Math.max(y1, q[1] + r);
    });
    const p = new Path2D(); macia(p, cima, true); macia(p, baixo.slice().reverse(), false); p.closePath();
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, tom(cor, 1.25)); g.addColorStop(0.4, cor); g.addColorStop(1, tom(cor, 0.62)); c.fillStyle = g; c.fill(p);
    c.save(); c.clip(p);
    const b = new Path2D(); macia(b, meio, true); macia(b, baixo.slice().reverse().map(function (q) { return [q[0], q[1] + 3]; }), false); b.closePath(); c.globalAlpha *= 0.55; c.fillStyle = barriga; c.fill(b); c.globalAlpha /= 0.55;
    if (riscas) { c.strokeStyle = riscas; c.lineCap = 'round'; for (let i = 1; i < pts.length - 1; i++) for (let j = 0; j < 2; j++) { const u = j / 2, a = cima[i], d = cima[i + 1], m = meio[i], n = meio[i + 1], x = a[0] + (d[0] - a[0]) * u, y = a[1] + (d[1] - a[1]) * u, r = pts[i][2]; c.lineWidth = Math.max(1, r * 0.26); c.beginPath(); c.moveTo(x, y - 2); c.quadraticCurveTo(x - r * 0.25, y + r * 0.35, x + (m[0] + (n[0] - m[0]) * u - x) * 0.62 + r * 0.1, y + (m[1] + (n[1] - m[1]) * u - y) * 0.62); c.stroke(); } }
    c.restore(); return p;
  }
  function tubo(c, x0, y0, x1, y1, r0, r1, cor) {
    const a = Math.atan2(y1 - y0, x1 - x0); c.fillStyle = cor; c.beginPath(); c.arc(x0, y0, r0, a + Math.PI / 2, a - Math.PI / 2); c.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fill();
  }
  // perna de ave: coxa grossa, canela, pé comprido e três dedos com unhas
  function perna(c, x, y, L, f, k, cor, w) {
    const s = Math.sin(f), co = Math.max(0, Math.cos(f)), a = 0.36 + 0.55 * k * s, b = a - 0.98 - 0.75 * k * co, d = b + 0.86 + 0.5 * k * co;
    const j = [x + Math.sin(a) * L * 0.42, y + Math.cos(a) * L * 0.42], t = [j[0] + Math.sin(b) * L * 0.4, j[1] + Math.cos(b) * L * 0.4], p = [t[0] + Math.sin(d) * L * 0.27, t[1] + Math.cos(d) * L * 0.27];
    tubo(c, t[0], t[1], p[0], p[1], w * 0.3, w * 0.28, cor); tubo(c, j[0], j[1], t[0], t[1], w * 0.52, w * 0.3, cor);
    c.fillStyle = cor; c.beginPath(); c.moveTo(p[0] - w * 0.4, p[1] - w * 0.25); c.quadraticCurveTo(p[0] + w * 0.4, p[1] - w * 0.4, p[0] + w * 1.15, p[1] + w * 0.12); c.lineTo(p[0] + w * 1.15, p[1] + w * 0.32); c.lineTo(p[0] - w * 0.4, p[1] + w * 0.32); c.closePath(); c.fill();
    c.fillStyle = '#3a3128'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(p[0] + w * (0.45 + i * 0.35), p[1] + w * 0.22, w * 0.16, w * 0.1, 0.2, 0, TAU); c.fill(); }
    tubo(c, x, y, j[0], j[1], w, w * 0.55, cor);
  }
  function olho(c, x, y, r, iris, fechado, cor) {
    if (fechado) { c.strokeStyle = tom(cor, 0.4); c.lineWidth = r * 0.45; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - r * 0.3, r * 0.9, 0.3, Math.PI - 0.3); c.stroke(); return; }
    c.fillStyle = tom(cor, 0.55); c.beginPath(); c.ellipse(x, y, r * 1.3, r * 1.2, 0, 0, TAU); c.fill(); c.fillStyle = iris; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#0d0b08'; c.beginPath(); c.ellipse(x + r * 0.15, y, r * 0.55, r * 0.7, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.35, r * 0.28, 0, TAU); c.fill(); c.strokeStyle = tom(cor, 0.45); c.lineWidth = r * 0.35; c.beginPath(); c.arc(x, y, r * 1.2, Math.PI + 0.35, TAU - 0.25); c.stroke();
  }
  function grad(c, y0, y1, cor) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, tom(cor, 1.22)); g.addColorStop(0.5, cor); g.addColorStop(1, tom(cor, 0.7)); return g; }

  function cabecaMaia(c, cor, o) {
    const ab = (o.boca || 0) * 0.42, r = o.bebe ? 3.7 : 2.3;
    c.save(); c.translate(6, 3); c.rotate(ab); c.fillStyle = tom(cor, 0.78); c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(10, 6, 23, 2.4); c.quadraticCurveTo(25, 0, 22, -1.6); c.lineTo(-3, -4); c.closePath(); c.fill(); if (ab > 0.05) { c.fillStyle = '#d9656b'; c.beginPath(); c.ellipse(11, -0.6, 8, 1.8, 0.04, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = grad(c, -14, 8, cor); c.beginPath(); c.moveTo(-10, -2); c.bezierCurveTo(-9, -13, 3, -16, 11, -9); c.bezierCurveTo(18, -6, 24, -6.4, 30, -5); c.bezierCurveTo(35.5, -3, 34, 2.4, 29, 2.8); c.bezierCurveTo(20, 3, 12, 5.4, 4, 7.6); c.bezierCurveTo(-5, 9, -11, 5, -10, -2); c.closePath(); c.fill();
    c.fillStyle = tom(cor, 0.5); c.beginPath(); c.moveTo(24, -5.9); c.quadraticCurveTo(34.6, -5, 34, 0.4); c.quadraticCurveTo(31, 3, 26, 2.7); c.quadraticCurveTo(28, -2, 24, -5.9); c.fill();       // o bico
    c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(24.6, -3.2, 1.4, 0.8, 0.3, 0, TAU); c.fill(); c.strokeStyle = tom(cor, 0.5); c.lineWidth = 0.9; c.beginPath(); c.moveTo(28, 2.4); c.quadraticCurveTo(17, 3, 8.6, 3.2); c.quadraticCurveTo(6.6, 2.6, 5.8, 1); c.stroke();
    c.fillStyle = tom(cor, 0.62); c.beginPath(); c.ellipse(4, -12, 5, 2.4, 0.42, 0, TAU); c.fill();      // a cristinha por cima dos olhos
    olho(c, 6.4, -5.2, r, o.bebe ? '#7a4a1c' : '#c98a2b', o.dorme || (o.t || 0) % 4.1 < 0.11, cor);
    if (o.bebe) { c.fillStyle = 'rgba(255,120,110,.28)'; c.beginPath(); c.arc(9, 1.4, 2.6, 0, TAU); c.fill(); }
  }
  function maia(c, o) {
    const f = o.f || 0, k = o.k || 0, cor = o.cor || '#5f9e58', esc = tom(cor, 0.7), t = o.t || 0, sobe = Math.abs(Math.sin(f)) * 3 * k, ba = (o.baixa || 0), bb = o.bebe, ab = Math.sin(t * 1.8) * 0.8 * (1 - k);
    c.save(); c.translate(0, -sobe);
    const w1 = Math.sin(t * 2.2 + f * 0.5) * (5 + 5 * k), hx = 62 + ba * 26, hy = -106 + ba * 62 + ab, cT = bb ? 0.72 : 1;
    perna(c, 2, -58, 60, f + Math.PI, k, esc, 14); tubo(c, 36, -56, 44 + Math.sin(f) * 9 * k, -39, 5, 3.4, esc); tubo(c, 44 + Math.sin(f) * 9 * k, -39, 50 + Math.sin(f) * 13 * k, -27, 3.4, 2.6, esc);
    corpo(c, [[-126 * cT, -66 + w1, 1.4], [-98 * cT, -69 + w1 * 0.7, 4.5], [-68 * cT, -69 + w1 * 0.4, 9], [-38 * cT, -67, 14.5], [-8, -66, 21.5], [20, -64 + ab, 22.5], [40, -69 + ab, 16.5], [(40 + hx) / 2 + 2, (-72 + hy) / 2, 11.5], [hx - 2, hy + 8, 9.4], [hx + 4, hy, 8]], cor, '#f3e3b8', tom(cor, 0.62));
    c.save(); c.translate(hx, hy - (bb ? 5 : 1)); c.rotate(ba * 0.5 - (o.boca || 0) * 0.35); const hs = bb ? 1.42 : 1.02; c.scale(hs, hs); cabecaMaia(c, cor, o); c.restore();
    perna(c, -4, -58, 60, f, k, cor, 15.5); const q = Math.sin(f + Math.PI) * k; tubo(c, 32, -55, 40 + q * 9, -38, 5.4, 3.8, cor); tubo(c, 40 + q * 9, -38, 47 + q * 13, -26, 3.8, 2.8, cor);
    c.restore();
  }
  function rex(c, o) {
    const cor = '#8a6a4a', ac = o.acorda || 0, t = o.t || 0, ab = Math.sin(t * 1.5) * 3 * (1 - ac), hy = -36 - ac * 84;
    corpo(c, [[-300, -10, 3], [-240, -14, 10], [-180, -22, 20], [-120, -40, 36], [-50, -54 - ab, 50], [30, -52 - ab, 48], [88, -48 - ac * 34, 36], [122, -42 - ac * 60, 32], [146, hy, 29]], cor, '#e6d2a8', '#5c432c');
    c.fillStyle = tom(cor, 0.8); c.beginPath(); c.ellipse(-52, -26, 44, 24, 0.2, 0, TAU); c.fill(); tubo(c, -40, -14, 34, -8, 13, 9, tom(cor, 0.8)); c.fillStyle = '#2f261c'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(40 + i * 7, -4, 5, 3, 0, 0, TAU); c.fill(); }
    tubo(c, 66, -30, 88, -16, 7, 4, tom(cor, 0.85)); tubo(c, 88, -16, 98, -22, 4, 2.6, tom(cor, 0.85));
    c.save(); c.translate(146, hy); c.rotate(-0.06 * ac); c.scale(1.2, 1.2);
    c.save(); c.translate(2, 10); c.rotate(ac * 0.22); c.fillStyle = tom(cor, 0.72); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(30, 20, 74, 8); c.quadraticCurveTo(80, 2, 74, -4); c.lineTo(-10, -8); c.closePath(); c.fill(); if (ac > 0.3) { c.fillStyle = '#d9656b'; c.beginPath(); c.ellipse(40, 0, 28, 5, 0, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = grad(c, -30, 14, cor); c.beginPath(); c.moveTo(-24, 0); c.bezierCurveTo(-26, -30, 4, -36, 26, -27); c.bezierCurveTo(48, -24, 70, -24, 82, -12); c.bezierCurveTo(88, -2, 84, 8, 78, 9); c.bezierCurveTo(50, 8, 20, 14, 0, 18); c.bezierCurveTo(-14, 20, -24, 14, -24, 0); c.closePath(); c.fill();
    c.fillStyle = '#fffaf0'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(26 + i * 9, 9.4 - i * 0.2); c.quadraticCurveTo(30 + i * 9, 17, 33 + i * 9, 9); c.fill(); }
    c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(75, -10, 3, 1.8, 0.5, 0, TAU); c.fill(); c.fillStyle = tom(cor, 0.6); c.beginPath(); c.ellipse(17, -25, 12, 4.4, 0.12, 0, TAU); c.fill(); olho(c, 19, -16, 5, '#e0a92e', ac < 0.35, cor); c.restore();
  }
  // o Tiranossauro de pé, a andar: cauda esticada para trás, cabeça grande e bracinhos pequeninos
  function rexpe(c, o) {
    const cor = '#8a6a4a', esc = tom(cor, 0.7), f = o.f || 0, k = o.k || 0, t = o.t || 0, w = Math.sin(t * 2 + f * 0.5) * 6, ba = o.baixa || 0, hx = 74 + ba * 14, hy = -142 + ba * 40 + Math.sin(t * 1.7) * 1.5;
    c.save(); c.translate(0, -Math.abs(Math.sin(f)) * 4 * k); perna(c, 4, -78, 82, f + Math.PI, k, esc, 22);
    corpo(c, [[-168, -96 + w, 2], [-128, -98 + w * 0.7, 8], [-84, -96 + w * 0.3, 17], [-40, -92, 27], [0, -92, 33], [32, -98, 31], [54, -114, 25], [hx - 6, hy + 10, 20], [hx + 6, hy, 17]], cor, '#e6d2a8', '#5c432c');
    c.save(); c.translate(hx, hy); c.scale(0.86, 0.86); c.rotate(ba * 0.25 - (o.boca || 0) * 0.12); c.save(); c.translate(2, 10); c.rotate((o.boca || 0) * 0.42); c.fillStyle = tom(cor, 0.72); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(30, 20, 74, 8); c.quadraticCurveTo(80, 2, 74, -4); c.lineTo(-10, -8); c.closePath(); c.fill(); if (o.boca) { c.fillStyle = '#d9656b'; c.beginPath(); c.ellipse(40, 0, 28, 5, 0, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = grad(c, -30, 14, cor); c.beginPath(); c.moveTo(-24, 0); c.bezierCurveTo(-26, -30, 4, -36, 26, -27); c.bezierCurveTo(48, -24, 70, -24, 82, -12); c.bezierCurveTo(88, -2, 84, 8, 78, 9); c.bezierCurveTo(50, 8, 20, 14, 0, 18); c.bezierCurveTo(-14, 20, -24, 14, -24, 0); c.closePath(); c.fill();
    c.fillStyle = '#fffaf0'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(26 + i * 9, 9.4 - i * 0.2); c.quadraticCurveTo(30 + i * 9, 16, 33 + i * 9, 9); c.fill(); }
    c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(75, -10, 3, 1.8, 0.5, 0, TAU); c.fill(); c.fillStyle = tom(cor, 0.6); c.beginPath(); c.ellipse(17, -25, 12, 4.4, 0.12, 0, TAU); c.fill(); olho(c, 19, -16, 5, '#e0a92e', t % 4.3 < 0.11, cor); c.restore();
    tubo(c, 48, -88, 62, -74, 6, 4, cor); tubo(c, 62, -74, 72, -78, 4, 2.6, cor); perna(c, -6, -78, 82, f, k, cor, 24); c.restore();
  }
  function brachio(c, o) {
    const an = function (a) { return Math.sin((o.f || 0) + a) * 26 * (o.k || 0); };
    const cor = '#7c8f86', esc = tom(cor, 0.72), t = o.t || 0, hx = o.hx, hy = o.hy, cauda = Math.sin(t * 0.9) * 16;
    [[-62, esc], [92, esc]].forEach(function (q) { const s = an(q[0] > 0 ? 0 : Math.PI); tubo(c, q[0], -150, q[0] - 4 + s, -14, 30, 19, q[1]); c.fillStyle = q[1]; c.beginPath(); c.ellipse(q[0] - 2 + s, -8, 25, 10, 0, 0, TAU); c.fill(); });
    const n = [[-330, -92 + cauda, 3], [-262, -122 + cauda * 0.7, 9], [-196, -152 + cauda * 0.3, 20], [-128, -178, 40], [-50, -192, 62], [30, -200, 64], [92, -216, 46], [122, -240, 33]], ax = 122, ay = -240, mx = 150, my = Math.min(-330, hy - 60);
    for (let i = 1; i <= 7; i++) { const u = i / 7, v = 1 - u; n.push([v * v * v * ax + 3 * v * v * u * mx + 3 * v * u * u * (hx - 110) + u * u * u * (hx - 18), v * v * v * ay + 3 * v * v * u * my + 3 * v * u * u * (hy - 50) + u * u * u * hy, 30 - 17 * Math.sqrt(u)]); }
    corpo(c, n, cor, '#dfe3cf', tom(cor, 0.8));
    c.save(); c.translate(hx, hy); c.fillStyle = grad(c, -14, 14, cor); c.beginPath(); c.moveTo(-28, -8); c.bezierCurveTo(-16, -15, 8, -14, 24, -11); c.bezierCurveTo(44, -9, 46, 8, 34, 10); c.bezierCurveTo(12, 14, -14, 14, -28, 8); c.closePath(); c.fill();
    c.strokeStyle = tom(cor, 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(39, 5); c.quadraticCurveTo(18, 8, 4, 4); c.stroke(); c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(33, -5, 2.4, 1.4, 0.4, 0, TAU); c.fill(); olho(c, 2, -3, 3.8, '#6b4a1e', o.dorme, cor); if (o.folha) { c.fillStyle = '#3f9a45'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(44 + i * 5, 4 + (i % 2) * 5, 9, 3.4, 0.6 - i * 0.4, 0, TAU); c.fill(); } } c.restore();
    [[-34, cor], [66, cor]].forEach(function (q0) { const q = [q0[0] + an(q0[0] > 0 ? Math.PI : 0), cor]; tubo(c, q0[0], -150, q[0], -14, 34, 21, q[1]); c.fillStyle = q[1]; c.beginPath(); c.ellipse(q[0] + 2, -8, 27, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#d8d4c0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(q[0] + 8 + i * 8, -4, 4, 3, 0, 0, TAU); c.fill(); } });
  }
  function trice(c, o) {
    const cor = '#a8794f', esc = tom(cor, 0.72), f = o.f || 0, k = o.k || 0, l = function (x, fa, q) { const s = Math.sin(f + fa) * 14 * k; tubo(c, x, -52, x + s * 0.5, -26, 17, 11, q); tubo(c, x + s * 0.5, -26, x + s, -7, 11, 10, q); c.fillStyle = q; c.beginPath(); c.ellipse(x + s + 2, -5, 13, 6, 0, 0, TAU); c.fill(); };
    l(-44, 0, esc); l(44, Math.PI, esc);
    corpo(c, [[-128, -42, 3], [-98, -56, 11], [-66, -70, 25], [-24, -76, 37], [22, -74, 36], [54, -70, 28], [74, -68, 21]], cor, '#eed9b0', '#7d5634'); l(-58, Math.PI, cor); l(34, 0, cor);
    c.save(); c.translate(78, -72 + (o.baixa || 0) * 16); c.rotate((o.baixa || 0) * 0.5 + Math.sin((o.t || 0) * 1.6) * 0.03);
    c.fillStyle = '#c08a58'; c.beginPath(); c.moveTo(6, 22); c.bezierCurveTo(-34, 22, -44, -20, -26, -46); c.bezierCurveTo(-6, -58, 14, -38, 16, -14); c.closePath(); c.fill(); c.fillStyle = '#e2b27c'; for (let i = 0; i < 6; i++) { const a = 2.55 + i * 0.36; c.beginPath(); c.ellipse(-10 + Math.cos(a) * 27, -14 + Math.sin(a) * 36, 5, 5, 0, 0, TAU); c.fill(); }
    c.fillStyle = grad(c, -20, 24, cor); c.beginPath(); c.moveTo(-10, -14); c.bezierCurveTo(8, -24, 32, -10, 48, 6); c.quadraticCurveTo(56, 16, 48, 24); c.quadraticCurveTo(20, 28, -4, 20); c.closePath(); c.fill(); c.fillStyle = '#4b3a2a'; c.beginPath(); c.moveTo(42, 2); c.quadraticCurveTo(60, 12, 50, 28); c.quadraticCurveTo(44, 20, 38, 22); c.closePath(); c.fill();
    c.fillStyle = '#f2e8cf'; [[4, -14, 40, -50], [14, -12, 52, -42]].forEach(function (q) { c.beginPath(); c.moveTo(q[0] - 5, q[1]); c.quadraticCurveTo(q[0] + 18, q[1] - 14, q[2], q[3]); c.quadraticCurveTo(q[0] + 26, q[1] - 10, q[0] + 6, q[1] + 4); c.closePath(); c.fill(); }); c.beginPath(); c.moveTo(34, -5); c.lineTo(48, -20); c.lineTo(43, 3); c.closePath(); c.fill(); olho(c, 14, -1, 3.8, '#6b3f16', o.dorme, cor); c.restore();
  }
  function ptera(c, o) {
    const t = o.t || 0, a = Math.sin(t * 7) * 0.55, cor = o.cor || '#8c5a6e'; const asa = function (d, q) { c.save(); c.translate(-4, -4); c.scale(1, d); c.fillStyle = q; c.beginPath(); c.moveTo(16, 0); c.quadraticCurveTo(10, -38 - a * 50, -6, -62 - a * 84); c.quadraticCurveTo(-40, -60 - a * 90, -92, -46 - a * 70); c.quadraticCurveTo(-54, -30 - a * 30, -26, 6); c.closePath(); c.fill(); c.strokeStyle = tom(q, 0.7); c.lineWidth = 3; c.beginPath(); c.moveTo(14, 0); c.quadraticCurveTo(10, -38 - a * 50, -6, -62 - a * 84); c.lineTo(-90, -46 - a * 70); c.stroke(); c.restore(); };
    asa(0.86, tom(cor, 0.72)); corpo(c, [[-52, 4, 2], [-30, 2, 7], [-6, 0, 12], [18, -4, 10], [34, -12, 6]], cor, '#f0d9d4', null); asa(1, cor);
    c.save(); if (o.bebe) { c.translate(-8, 2); c.scale(1.4, 1.5); c.translate(-4, 1); }      // o bebé: cabeça grande, bico e crista curtos
    c.fillStyle = grad(c, -26, -6, cor); c.beginPath(); c.moveTo(28, -10); c.quadraticCurveTo(34, -24, 48, -20); c.lineTo(o.bebe ? 68 : 94, -10); c.lineTo(48, -9); c.quadraticCurveTo(36, -4, 28, -10); c.fill(); c.fillStyle = '#e07a3f'; c.beginPath(); c.moveTo(44, -20); c.quadraticCurveTo(24, -36, o.bebe ? 22 : 4, o.bebe ? -34 : -40); c.quadraticCurveTo(o.bebe ? 26 : 18, -26, 32, -14); c.closePath(); c.fill(); olho(c, 46, -15.6, o.bebe ? 3.6 : 2.4, o.bebe ? '#6b3f16' : '#f2c14e', false, cor); c.restore();
    tubo(c, -30, 6, -40, 18, 3, 2, cor); tubo(c, -22, 8, -30, 22, 3, 2, cor);
  }
  G.dino = { maia: maia, rex: rex, rexpe: rexpe, brachio: brachio, trice: trice, ptera: ptera, tom: tom, tubo: tubo };
})();
