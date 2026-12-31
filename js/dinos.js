/* DINOSSAUROS COMO OS DE VERDADE: os desenhos d'O Dinossauro Bebé (js/dinobebe.js), à parte para outros jogos os
   poderem usar. Cada bicho é uma espinha (cauda, anca, peito, pescoço) com a grossura de cada ponto; a pele é
   pintada à volta dela, com barriga clara e riscas, e as pernas têm coxa, canela e pé como as das aves.
     G.dino.maia(c, o)      Maiassauro: o = { f: fase do passo, k: 0 parado..1 a correr, cor, bebe, boca, baixa, t }
     G.dino.rex(c, o)       Tiranossauro deitado a dormir (o.acorda 0..1 levanta a cabeça)
     G.dino.rexpe(c, o)     o mesmo Tiranossauro de pé, a andar (f, k, boca, baixa)
     G.dino.brachio(c, o)   Braquiossauro: a cabeça vai a (o.hx, o.hy)
     G.dino.trice(c, o)     Triceratops        G.dino.ptera(c, o)   Pteranodonte, a bater as asas
     G.dino.cacador(c, tipo, o)  os lutadores d'O Carnotauro: tipo carno, trex, espino, raptor, paqui, alo ou giga
     G.dino.anquilo(c, o)        G.dino.estego(c, o)
     G.dino.lombo(tipo, o)       a linha das costas [[x, y]...] na mesma pose (para o tipo trex, com a cabeça)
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
  function juntas(x, y, L, f, k) {      // joelho, calcanhar e pé
    const s = Math.sin(f), co = Math.max(0, Math.cos(f)), a = 0.36 + 0.55 * k * s, b = a - 0.98 - 0.75 * k * co, d = b + 0.86 + 0.5 * k * co;
    const j = [x + Math.sin(a) * L * 0.42, y + Math.cos(a) * L * 0.42], t = [j[0] + Math.sin(b) * L * 0.4, j[1] + Math.cos(b) * L * 0.4], p = [t[0] + Math.sin(d) * L * 0.27, t[1] + Math.cos(d) * L * 0.27]; return [j, t, p];
  }
  function perna(c, x, y, L, f, k, cor, w) {
    const J = juntas(x, y, L, f, k), j = J[0], t = J[1], p = J[2];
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
  /* ---------- OS LUTADORES d'O Carnotauro (js/carnotauro.js) ----------
     Um só corpo de caçador em duas patas para quatro modelos (M): as medidas mudam, a pose é a mesma.
     o = { f, k, t, boca 0..1, inc -1..1 (inclina o corpo: 1 cabeça em baixo), est 0..1 (estica o pescoço),
           cauda -1..1 (levanta ou baixa a cauda), deita 0..1, dorme, cor,
           costas(c): desenha o que leva às costas, com (0,0) em cima do lombo } */
  function dentes(c, x0, y0, x1, y1, n, h) {
    c.fillStyle = '#fffaf0';
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, m = (a + b) / 2, hh = h * (0.7 + 0.45 * ((i * 7) % 3) / 2); c.beginPath(); c.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); c.lineTo(x0 + (x1 - x0) * m - 0.8, y0 + (y1 - y0) * m + hh); c.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); c.fill(); }
  }
  function queixo(c, cor, ab, x, y, l, h) {      // o queixo de baixo, com a língua e os dentes
    c.save(); c.translate(x, y); c.rotate(ab * 0.62);
    if (ab > 0.08) { c.fillStyle = '#7c2b33'; c.beginPath(); c.moveTo(-4, -4); c.lineTo(l * 0.9, -3); c.lineTo(l * 0.6, 4); c.lineTo(-4, 4); c.fill(); c.fillStyle = '#dd7278'; c.beginPath(); c.ellipse(l * 0.48, -2.4, l * 0.36, h * 0.24, 0.03, 0, TAU); c.fill(); dentes(c, l * 0.34, -1, l * 0.96, -2, 6, -h * 0.42); }
    c.fillStyle = tom(cor, 0.74); c.beginPath(); c.moveTo(-10, -3); c.quadraticCurveTo(l * 0.2, h * 1.15, l * 0.92, h * 0.55); c.quadraticCurveTo(l * 1.06, 0, l * 0.96, -2.5); c.quadraticCurveTo(l * 0.4, 1.5, -6, -6); c.closePath(); c.fill(); c.restore();
  }
  function corno(c, x, y, l, cor) {      // os cornos do Carnotauro: curtos, grossos, por cima dos olhos
    const g = c.createLinearGradient(x, y, x + 2, y - l); g.addColorStop(0, tom(cor, 0.8)); g.addColorStop(0.35, '#b79a72'); g.addColorStop(1, '#f1e4c6'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 7.5, y + 3); c.quadraticCurveTo(x - 6, y - l * 0.6, x + 4, y - l); c.quadraticCurveTo(x + 5, y - l * 0.45, x + 8, y + 2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(80,55,30,.45)'; c.lineWidth = 1; [0.3, 0.52].forEach(function (k) { c.beginPath(); c.moveTo(x - 6 + k * 5, y - l * k); c.lineTo(x + 6.5 - k * 2, y - l * k + 1.5); c.stroke(); });
  }
  function cabCarno(c, cor, o) {
    corno(c, 14, -27, 24, tom(cor, 0.7)); queixo(c, cor, o.boca || 0, 2, 9, 45, 9);
    c.fillStyle = grad(c, -32, 14, cor); c.beginPath(); c.moveTo(-22, 2); c.bezierCurveTo(-24, -22, -8, -31, 8, -30); c.bezierCurveTo(24, -31, 40, -28, 49, -15); c.bezierCurveTo(54, -6, 52, 6, 47, 7); c.bezierCurveTo(32, 6, 16, 10, 2, 14); c.bezierCurveTo(-12, 17, -22, 12, -22, 2); c.closePath(); c.fill();
    dentes(c, 15, 8.2, 47, 6.6, 8, 5.5);
    c.fillStyle = 'rgba(40,18,10,.2)'; c.beginPath(); c.ellipse(27, -11, 8, 5.5, 0.2, 0, TAU); c.fill(); c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(45.5, -12, 2.6, 1.6, 0.9, 0, TAU); c.fill();
    c.fillStyle = tom(cor, 1.18); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-13 + (i * 13) % 48, -3 + (i * 7) % 11 - 3, 1.5, 0, TAU); c.fill(); }
    c.fillStyle = tom(cor, 0.58); c.beginPath(); c.ellipse(11, -24, 12, 4.4, 0.06, 0, TAU); c.fill(); olho(c, 12, -17, 4.4, '#ffc42e', o.dorme || (o.t || 0) % 4.3 < 0.11, cor); corno(c, 6, -26, 27, cor);
  }
  function cabRex(c, cor, o) {
    queixo(c, cor, o.boca || 0, 2, 11, 74, 13);
    c.fillStyle = grad(c, -30, 14, cor); c.beginPath(); c.moveTo(-26, 0); c.bezierCurveTo(-28, -30, 2, -37, 26, -28); c.bezierCurveTo(48, -25, 70, -25, 82, -12); c.bezierCurveTo(88, -2, 84, 8, 78, 9); c.bezierCurveTo(50, 8, 20, 14, 0, 18); c.bezierCurveTo(-14, 20, -26, 14, -26, 0); c.closePath(); c.fill();
    dentes(c, 22, 10.5, 78, 8.6, 9, 9.5); c.fillStyle = 'rgba(30,22,10,.2)'; c.beginPath(); c.ellipse(44, -8, 13, 7, 0.1, 0, TAU); c.fill(); c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(75, -11, 3, 1.8, 0.5, 0, TAU); c.fill();
    c.fillStyle = tom(cor, 0.55); c.beginPath(); c.ellipse(17, -26, 13, 4.8, 0.14, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(36 + i * 8, -25 + i * 1.4, 4, 2.6, 0.1, 0, TAU); c.fill(); }
    olho(c, 19, -16, 4.8, o.zanga ? '#ff7a1a' : '#e0a92e', o.dorme || (o.t || 0) % 4.7 < 0.11, cor); c.strokeStyle = tom(cor, 0.4); c.lineWidth = 2.6; if (o.zanga && !o.dorme) { c.beginPath(); c.moveTo(9, -25); c.lineTo(27, -19); c.stroke(); }
  }
  function cabEspino(c, cor, o) {
    queixo(c, cor, (o.boca || 0) * 0.8, 0, 6, 80, 7);
    c.fillStyle = grad(c, -18, 10, cor); c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-20, -17, -4, -22, 10, -18); c.bezierCurveTo(24, -13, 46, -11, 70, -10); c.bezierCurveTo(86, -10, 90, 2, 83, 7); c.bezierCurveTo(74, 9, 70, 3, 60, 4); c.bezierCurveTo(40, 5, 18, 8, 2, 11); c.bezierCurveTo(-12, 12, -20, 8, -20, 0); c.closePath(); c.fill();
    dentes(c, 18, 6.4, 60, 4, 8, 6); dentes(c, 68, 6, 84, 6, 3, 8); c.fillStyle = '#c9693f'; c.beginPath(); c.moveTo(14, -17); c.quadraticCurveTo(20, -27, 32, -13); c.closePath(); c.fill(); c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(48, -8, 2.6, 1.4, 0.2, 0, TAU); c.fill(); olho(c, 9, -11, 3.7, '#f0c33a', o.dorme || (o.t || 0) % 4.9 < 0.11, cor);
  }
  function cabRaptor(c, cor, o) {
    queixo(c, cor, o.boca || 0, 0, 4, 32, 4.5); c.fillStyle = tom(cor, 0.55); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-2 - i * 3, -10 + i * 2); c.lineTo(-17 - i * 2, -18 + i * 6); c.lineTo(-7 - i * 2, -4 + i * 2); c.fill(); }
    c.fillStyle = grad(c, -13, 7, cor); c.beginPath(); c.moveTo(-13, 0); c.bezierCurveTo(-13, -12, -2, -15, 7, -12); c.bezierCurveTo(16, -8, 24, -8, 32, -5); c.bezierCurveTo(37, -2, 36, 3, 32, 3.4); c.bezierCurveTo(20, 3, 10, 6, 0, 7); c.bezierCurveTo(-8, 8, -13, 5, -13, 0); c.closePath(); c.fill(); dentes(c, 10, 4.6, 32, 3.2, 7, 3); olho(c, 5, -6, 3.2, '#ffd23f', o.dorme || (o.t || 0) % 3.9 < 0.11, cor);
  }
  function cabPaqui(c, cor, o) {      // o Paquicefalossauro: um capacete de osso com bicos à volta
    queixo(c, cor, (o.boca || 0) * 0.7, 2, 8, 30, 6); c.fillStyle = grad(c, -14, 12, cor); c.beginPath(); c.moveTo(-14, 2); c.bezierCurveTo(-15, -14, -2, -18, 10, -14); c.bezierCurveTo(22, -9, 32, -5, 35, 2); c.quadraticCurveTo(36, 9, 28, 9); c.quadraticCurveTo(8, 12, -6, 11); c.quadraticCurveTo(-14, 10, -14, 2); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, -36, 0, -8); g.addColorStop(0, '#f2dcae'); g.addColorStop(1, '#b98d55'); c.fillStyle = g; c.beginPath(); c.moveTo(-15, -6); c.bezierCurveTo(-22, -36, 18, -42, 21, -10); c.quadraticCurveTo(4, -15, -15, -6); c.fill(); c.fillStyle = '#e8cf9c'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-15 + i * 1.2, -7 + i * 4, 3.2, 0, TAU); c.fill(); } for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(24 + i * 4, -8 + i * 2.6, 2.2, 0, TAU); c.fill(); }
    c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(31, -1, 1.6, 1, 0.4, 0, TAU); c.fill(); olho(c, 8, -5, 4, '#d9862b', o.dorme || (o.t || 0) % 4.2 < 0.11, cor);
  }
  function cabAlo(c, cor, o) {      // o Alossauro e o Giganotossauro: focinho comprido e cristas por cima dos olhos
    queixo(c, cor, o.boca || 0, 2, 10, 66, 10); c.fillStyle = grad(c, -28, 14, cor); c.beginPath(); c.moveTo(-22, 0); c.bezierCurveTo(-24, -24, 0, -30, 20, -24); c.bezierCurveTo(42, -22, 62, -19, 73, -9); c.bezierCurveTo(78, -1, 75, 7, 70, 8); c.bezierCurveTo(46, 7, 18, 12, 0, 15); c.bezierCurveTo(-13, 17, -22, 12, -22, 0); c.closePath(); c.fill(); dentes(c, 20, 9.4, 70, 7.6, 10, 7);
    c.fillStyle = o.crista || '#d9552f'; c.beginPath(); c.moveTo(4, -24); c.quadraticCurveTo(10, -42, 27, -23); c.closePath(); c.fill(); c.beginPath(); c.moveTo(28, -23); c.quadraticCurveTo(46, -27, 64, -15); c.quadraticCurveTo(46, -18, 28, -19); c.fill();
    c.fillStyle = 'rgba(30,18,10,.2)'; c.beginPath(); c.ellipse(41, -7, 12, 6, 0.1, 0, TAU); c.fill(); c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(67, -8, 2.6, 1.6, 0.6, 0, TAU); c.fill(); olho(c, 15, -14, 4.4, '#f0b429', o.dorme || (o.t || 0) % 4.6 < 0.11, cor);
  }
  const MODELOS = {
    paqui: { alt: 74, w: 15, cor: '#7f8f52', barriga: '#efe6c0', riscas: '#48562a', cab: cabPaqui, hs: 1.1, braco: 15,
      esp: [[-150, -12, 2], [-112, -14, 6.5], [-74, -11, 12.5], [-36, -6, 19], [0, -4, 21], [28, -10, 18.5], [46, -28, 12.5], [55, -46, 10], [61, -54, 9.4]] },
    alo: { alt: 86, w: 19, cor: '#9a7a3c', barriga: '#f0dfb4', riscas: '#54381a', cab: cabAlo, hs: 0.92, braco: 22, bossas: true,
      esp: [[-190, -14, 2], [-146, -16, 8], [-100, -13, 16], [-52, -8, 24], [-4, -4, 29], [32, -9, 27], [56, -27, 21], [70, -48, 17], [79, -59, 15.5]] },
    giga: { alt: 95, w: 24, cor: '#7a3f4e', barriga: '#ecd3b8', riscas: '#3d1a28', cab: cabAlo, hs: 1.18, braco: 21, bossas: true,
      esp: [[-204, -14, 2], [-158, -17, 9], [-106, -14, 20], [-52, -8, 30], [0, -4, 36], [38, -10, 34], [62, -30, 27], [77, -51, 22], [86, -61, 20]] },
    carno: { alt: 86, w: 20, cor: '#a34a30', barriga: '#f0d6b0', riscas: '#5e2417', cab: cabCarno, hs: 1.02, braco: 9, bossas: true,
      esp: [[-184, -14, 2], [-142, -16, 8.5], [-98, -13, 17], [-52, -8, 24.5], [-6, -4, 27], [30, -8, 25], [54, -25, 21], [67, -46, 17.5], [76, -58, 16]] },
    trex: { alt: 94, w: 25, cor: '#66603f', barriga: '#dccfa0', riscas: '#33301c', cab: cabRex, hs: 1, braco: 17, bossas: true,
      esp: [[-192, -14, 2], [-150, -17, 9], [-102, -14, 20], [-50, -8, 31], [0, -4, 38], [38, -10, 36], [62, -30, 29], [76, -50, 24], [85, -60, 21]] },
    espino: { alt: 72, w: 19, cor: '#4c7484', barriga: '#dfe3c4', riscas: '#28434f', cab: cabEspino, hs: 1, braco: 30, vela: '#c9693f',
      esp: [[-218, -2, 5], [-172, -6, 14], [-116, -8, 20], [-56, -8, 27], [0, -6, 31], [48, -12, 28], [78, -30, 19], [96, -50, 14], [108, -57, 12]] },
    raptor: { alt: 64, w: 12, cor: '#8c6a3f', barriga: '#efe3c4', riscas: '#46301b', cab: cabRaptor, hs: 1.05, braco: 20, penas: true,
      esp: [[-152, -22, 1.6], [-112, -20, 3.6], [-72, -14, 6.4], [-34, -6, 11.5], [0, -2, 15.5], [26, -8, 14], [42, -26, 9.5], [50, -44, 8], [56, -52, 7.4]] }
  };
  // a espinha na pose pedida; G.dino.lombo dá a linha de cima dela, da cauda ao focinho, para se poder correr lá em cima
  function espinha(M, o) {
    const f = o.f || 0, k = o.k || 0, t = o.t || 0, d = o.deita || 0, h = M.alt * (1 - 0.6 * d), inc = (o.inc || 0) + d * 1.25, est = o.est || 0, resp = Math.sin(t * (1.8 + d * 1.6)) * (0.9 + d), n = M.esp.length, xf = M.esp[n - 1][0], xt = -M.esp[0][0], a0 = inc * 0.62;
    return M.esp.map(function (q) {
      if (q[0] <= 0) { const w = -q[0] / xt; return [q[0], -h + q[1] + Math.sin(t * 2.1 + f * 0.5 - w * 2) * w * (6 + 6 * k) - (inc - d * 1.25) * w * 26 + (o.cauda || 0) * w * w * 62 + d * w * 12, q[2]]; }
      const w = q[0] / xf, a = a0 * w, cs = Math.cos(a), sn = Math.sin(a); return [q[0] * cs - q[1] * sn + est * w * w * 24, Math.min(-q[2] * 0.7, -h + q[0] * sn + q[1] * cs + resp * w), q[2] + (w < 0.6 ? resp * 0.5 : 0)];
    });
  }
  const TOPO = { trex: [[-6, -34], [2, -37], [26, -28], [48, -25], [70, -24], [82, -12]] };      // o cimo da cabeça
  function lombo(tipo, o) {
    const M = MODELOS[tipo], p = espinha(M, o), n = p.length, sobe = Math.abs(Math.sin(o.f || 0)) * 4 * (o.k || 0), l = [], P = p[n - 1], a = ((o.inc || 0) + (o.deita || 0) * 1.25) * 0.42 - (o.deita || 0) * 0.42 - (o.boca || 0) * 0.16, cs = Math.cos(a), sn = Math.sin(a);
    for (let i = 0; i < n - 1; i++) { const q = p[Math.max(0, i - 1)], r = p[i + 1], g = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; l.push([p[i][0] + (r[1] - q[1]) / g * p[i][2], p[i][1] - (r[0] - q[0]) / g * p[i][2] - sobe]); }
    (TOPO[tipo] || []).forEach(function (q) { const x = q[0] * M.hs, y = q[1] * M.hs; l.push([P[0] + 3 + x * cs - y * sn, P[1] - 2 + x * sn + y * cs - sobe]); });
    return l.sort(function (x, y) { return x[0] - y[0]; });
  }
  /* AS ARGOLAS ELÉTRICAS (pedido do Isaac, 2026-12-31: "umas coisas que são círculos e são tipo elétricas que nos fazem
     ficar mais fortes"). o.argolas = { cornos, pescoco, cauda, pata }: quantas há em cada sítio (0..3).
     G.dino.sitios(tipo, o) dá o centro de cada sítio [x, y, ângulo, raio] na mesma pose, para lhes poder tocar. */
  function sitios(tipo, o) {
    const M = MODELOS[tipo], p = espinha(M, o), n = p.length, P = p[n - 1], f = o.f || 0, k = o.k || 0, d = o.deita || 0, h = M.alt * (1 - 0.6 * d), sobe = Math.abs(Math.sin(f)) * 4 * k, y1 = Math.min(-M.w * 1.2, -h + 6), J = juntas(-6, y1, (-y1 - M.w * 0.32) / 0.98, f, k);
    const a = ((o.inc || 0) + d * 1.25) * 0.42 - d * 0.42 - (o.boca || 0) * 0.16, x0 = 9 * M.hs, y0 = -39 * M.hs, no = function (i) { return [p[i][0], p[i][1] - sobe, Math.atan2(p[i + 1][1] - p[i - 1][1], p[i + 1][0] - p[i - 1][0]), p[i][2]]; };
    return { cornos: [P[0] + 3 + x0 * Math.cos(a) - y0 * Math.sin(a), P[1] - 2 + x0 * Math.sin(a) + y0 * Math.cos(a) - sobe, a - Math.PI / 2, 9], pescoco: no(n - 2), cauda: no(2),
      pata: [(J[0][0] + J[1][0]) / 2, (J[0][1] + J[1][1]) / 2 - sobe, Math.atan2(J[1][1] - J[0][1], J[1][0] - J[0][0]), M.w * 0.44] };
  }
  const COR_ARGOLA = { cornos: '#ff8c1a', pescoco: '#19c8ff', cauda: '#b15cff', pata: '#ffe14a' };
  function argola(c, s, n, cor, t) {
    c.save(); c.translate(s[0], s[1]); c.rotate(s[2]); c.lineCap = 'round'; const ry = s[3] + 3.5, rx = 3 + ry * 0.24, passo = Math.min(9, 5 + ry * 0.25);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * passo, luz = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7); const arco = function (w, q) { c.lineWidth = w; c.strokeStyle = q; c.beginPath(); c.ellipse(x, 0, rx, ry, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); };
      c.globalAlpha = 0.22 + 0.25 * luz; arco(13, cor); c.globalAlpha = 1; arco(7, '#27313c'); arco(4.6, cor); arco(1.6, '#ffffff');
    }
    const g = Math.floor(t * 14); c.strokeStyle = '#ffffff'; c.lineWidth = 1.7; for (let i = 0; i < n + 1; i++) {      // faíscas aos ziguezagues
      const q = Math.abs(Math.sin((g + i * 5.3) * 12.9)) , y = (q * 2 - 1) * ry, l = 5 + ((g * 7 + i * 5) % 9); c.beginPath(); c.moveTo(rx, y); c.lineTo(rx + l * 0.5, y - 5); c.lineTo(rx + l * 0.6, y + 3); c.lineTo(rx + l * 1.3, y - 3); c.stroke();
    } c.restore();
  }
  function cacador(c, tipo, o) {
    const M = MODELOS[tipo], cor = o.cor || M.cor, esc = tom(cor, 0.68), f = o.f || 0, k = o.k || 0, t = o.t || 0, d = o.deita || 0, h = M.alt * (1 - 0.6 * d), inc = (o.inc || 0) + d * 1.25, est = o.est || 0, resp = Math.sin(t * (1.8 + d * 1.6)) * (0.9 + d);
    const n = M.esp.length, xf = M.esp[n - 1][0], xt = -M.esp[0][0], a0 = inc * 0.62;
    const pts = espinha(M, o);
    const P = pts[n - 1], pe = pts[5], sobe = Math.abs(Math.sin(f)) * 4 * k; c.save(); c.translate(0, -sobe);
    const L = function (y) { return (-y - M.w * 0.32) / 0.98; }, y1 = Math.min(-M.w * 1.2, -h + 6);
    perna(c, 6, y1, L(y1), f + Math.PI, k, esc, M.w * 0.92);
    // os braços: os do Carnotauro quase não se veem
    const braco = function (dx, dy, q, g) {
      const l = M.braco, x = pe[0] + 8 + dx, y = pe[1] + pe[2] * 0.62 + dy, b = Math.sin(t * 3 + g) * 0.16 + (o.garra || 0) * (g ? 1 : 0.7); c.save(); c.translate(x, y); c.rotate(0.35 - b); const r = 2.2 + l * 0.12;
      if (M.penas) { c.fillStyle = tom(cor, 0.5); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(l * 0.2 + i * 3.4, l * 0.5); c.lineTo(-6 + i * 2.6, l * 1.5 + i * 1.4); c.lineTo(l * 0.42 + i * 3.4, l * 0.6); c.fill(); } }
      tubo(c, 0, 0, l * 0.3, l * 0.72, r, r * 0.72, q); tubo(c, l * 0.3, l * 0.72, l * 1.1, l * 0.72, r * 0.72, r * 0.5, q); c.strokeStyle = '#2c241a'; c.lineCap = 'round'; c.lineWidth = Math.max(1.2, l * 0.07); for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(l * 1.1, l * 0.72); c.quadraticCurveTo(l * 1.36, l * 0.72 + i * l * 0.12, l * 1.42, l * 0.86 + i * l * 0.16); c.stroke(); } c.restore();
    };
    // asas de penas (o.asas: 0 fechadas ao lado do corpo, 1 abertas; o.bate: -1 em baixo, 1 em cima)
    const asa = function (q, dx) {
      const a = o.asas, v = o.bate || 0; c.save(); c.translate(pe[0] - 4 + dx, pe[1] - pe[2] * 0.35); c.rotate(-1.5 * (1 - a)); c.scale(0.5 + 0.5 * a, lerp1(0.72, Math.abs(v) < 0.18 ? 0.18 * (v < 0 ? -1 : 1) : v, a));
      [[11, 1, 0.5], [8, 0.68, 0.78]].forEach(function (g, j) { for (let i = 0; i < g[0]; i++) { const u = i / (g[0] - 1), x0 = -4 - 34 * u * u * g[1], y0 = -8 - 84 * u * g[1], l = (46 + 34 * u) * g[1], w = -2.75 + u * 0.95, x1 = x0 + Math.cos(w) * l, y1 = y0 + Math.sin(w) * l * 0.9, nx = -Math.sin(w) * 7, ny = Math.cos(w) * 7; c.fillStyle = tom(q, j ? 1.12 : i % 2 ? g[2] : g[2] * 1.25); c.beginPath(); c.moveTo(x0 + 4, y0 + 5); c.quadraticCurveTo((x0 + x1) / 2 + nx, (y0 + y1) / 2 + ny, x1, y1); c.quadraticCurveTo((x0 + x1) / 2 - nx, (y0 + y1) / 2 - ny, x0 + 4, y0 - 5); c.fill(); } });
      c.strokeStyle = q; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -46, -20, -78); c.stroke(); c.restore();
    };
    if (o.asas === undefined) braco(7, -2, esc, 1); else asa(esc, 8);
    if (M.vela) {      // a vela do Espinossauro, com os ossos compridos à vista
      const cima = [], v = [[-70, 0], [-40, 0.55], [-10, 0.92], [16, 1], [40, 0.8], [60, 0.4], [74, 0]].map(function (q) { let i = 1; while (i < n - 1 && M.esp[i][0] < q[0]) i++; const a = pts[i - 1], b = pts[i], u = clamp01((q[0] - M.esp[i - 1][0]) / (M.esp[i][0] - M.esp[i - 1][0])), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u - (a[2] + (b[2] - a[2]) * u) * 0.8; cima.push([x, y]); return [x - 3, y - q[1] * 74 * (1 - d * 0.2)]; });
      const p = new Path2D(); p.moveTo(cima[0][0], cima[0][1] + 6); macia(p, v, false); for (let i = 6; i >= 0; i--) p.lineTo(cima[i][0], cima[i][1] + 8); p.closePath(); const g = c.createLinearGradient(0, -h - 100, 0, -h); g.addColorStop(0, '#e8955a'); g.addColorStop(0.55, M.vela); g.addColorStop(1, tom(cor, 0.8)); c.fillStyle = g; c.fill(p); c.strokeStyle = 'rgba(70,28,14,.5)'; c.lineWidth = 2.6; v.forEach(function (q, i) { if (i && i < 6) { c.beginPath(); c.moveTo(cima[i][0], cima[i][1]); c.lineTo(q[0], q[1] + 5); c.stroke(); } });
    }
    if (M.penas) { c.fillStyle = tom(cor, 0.52); for (let i = 0; i < 7; i++) { const u = i / 7, a = pts[0], b = pts[2], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; c.beginPath(); c.moveTo(x + 14, y); c.lineTo(x - 14, y - 11); c.lineTo(x - 16, y + 11); c.fill(); } }
    corpo(c, pts, cor, o.barriga || M.barriga, o.riscas || M.riscas); if (o.costas) { const a = pts[4], b = pts[3]; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (a[2] + b[2]) / 2); c.rotate(Math.atan2(a[1] - a[2] - b[1] + b[2], a[0] - b[0])); o.costas(c); c.restore(); }      // o que leva às costas
    if (M.bossas) { c.fillStyle = tom(cor, 0.62); for (let i = 1; i < n - 1; i++) for (let j = 0; j < 3; j++) { const u = j / 3, a = pts[i], b = pts[i + 1], r = a[2] + (b[2] - a[2]) * u, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; c.beginPath(); c.arc(x + nx * r * 0.98, y + ny * r * 0.98, 2 + r * 0.05, 0, TAU); c.fill(); if (r > 14) { c.globalAlpha *= 0.5; c.beginPath(); c.arc(x + nx * r * 0.3 + 5, y + ny * r * 0.3, 2.2, 0, TAU); c.fill(); c.globalAlpha /= 0.5; } } }
    c.save(); c.translate(P[0] + 3, P[1] - 2); c.rotate(inc * 0.42 - d * 0.42 - (o.boca || 0) * 0.16 + (o.cab || 0)); c.scale(M.hs, M.hs); M.cab(c, cor, o); c.restore();
    if (o.asas === undefined) braco(0, 0, cor, 0); perna(c, -6, y1, L(y1), f, k, cor, M.w); if (M.penas) { c.strokeStyle = '#1c1610'; c.lineWidth = 2.4; c.beginPath(); c.arc(9 + Math.sin(f) * 14 * k, -8, 5, Math.PI, TAU); c.stroke(); }
    if (o.asas !== undefined) asa(cor, 0); c.restore(); if (o.argolas) { const s = sitios(tipo, o); for (const q in s) if (o.argolas[q]) argola(c, s[q], o.argolas[q], COR_ARGOLA[q], t); }
  }
  // o Estegossauro: duas filas de placas e quatro espinhos na cauda (o.cauda: -1 no ar, 1 no chão)
  function estego(c, o) {
    const cor = o.cor || '#6f8a5c', esc = tom(cor, 0.68), f = o.f || 0, k = o.k || 0, t = o.t || 0, d = o.deita || 0, q = o.cauda === undefined ? 0 : o.cauda, osso = '#efe2bd'; c.save(); c.translate(0, d * 26);
    const l = function (x, y, g, fa, cr) { const s = Math.sin(f + fa) * 13 * k, p = -7 - d * 20; tubo(c, x, y, x - 3 + s * 0.5, y * 0.5, g, g * 0.68, cr); tubo(c, x - 3 + s * 0.5, y * 0.5, x + s, p, g * 0.68, g * 0.6, cr); c.fillStyle = cr; c.beginPath(); c.ellipse(x + s + 2, p + 2, g * 0.85, 6, 0, 0, TAU); c.fill(); };
    l(-32, -66, 21, 0, esc); l(58, -42, 14, Math.PI, esc);
    const x3 = -196, y3 = -52 + q * (q < 0 ? 72 : 36) + Math.sin(t * 1.4) * 3 * (1 - Math.abs(q)), P = [[x3, y3, 3], [-162, (y3 - 58) / 2 - 2, 7], [-122, -66 + q * 8, 12], [-84, -78, 20], [-40, -88, 32], [4, -84, 36], [44, -66, 29], [74, -48, 18], [98, -36 + (o.inc || 0) * 8, 11], [114, -30 + (o.inc || 0) * 12, 9]];
    const placa = function (x, y, s, a, cr) { c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, -s * 1.5, 0, 0); g.addColorStop(0, '#e2894a'); g.addColorStop(1, cr); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.36, 6); c.quadraticCurveTo(-s * 0.8, -s * 0.7, 0, -s * 1.5); c.quadraticCurveTo(s * 0.8, -s * 0.7, s * 0.36, 6); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,35,15,.4)'; c.lineWidth = 1.6; c.stroke(); c.restore(); };
    const fila = function (u, cr, m) { for (let i = 0; i < 9; i++) { const w = i + u, j = Math.min(8, 1 + Math.floor(w * 0.88)), v = w * 0.88 - Math.floor(w * 0.88), a = P[j], b = P[Math.min(9, j + 1)], x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v - (a[2] + (b[2] - a[2]) * v) * 0.86, s = 9 + 20 * Math.exp(-Math.pow((x + 22) / 62, 2)); placa(x, y, s * m, Math.atan2(b[1] - a[1], b[0] - a[0]) * 0.7, cr); } };
    fila(0.45, '#7c4527', 0.95); c.fillStyle = tom(osso, 0.75); [[2, 0], [16, 0]].forEach(function (z) { c.beginPath(); c.moveTo(x3 + z[0] - 4, y3); c.lineTo(x3 + z[0] - 20, y3 - 30); c.lineTo(x3 + z[0] + 5, y3); c.fill(); });
    corpo(c, P, cor, '#eadfb8', tom(cor, 0.6)); fila(0, '#94532d', 1);
    c.fillStyle = osso; [[0, 1], [14, 1]].forEach(function (z) { c.beginPath(); c.moveTo(x3 + z[0] - 4, y3 - 2); c.lineTo(x3 + z[0] - 32, y3 - 22); c.lineTo(x3 + z[0] + 4, y3 + 4); c.fill(); });
    l(-48, -68, 24, Math.PI, cor); l(44, -44, 15.5, 0, cor);
    c.save(); c.translate(118, -31 + (o.inc || 0) * 12); c.rotate((o.inc || 0) * 0.4 + Math.sin(t * 1.5) * 0.04); queixo(c, cor, (o.boca || 0) * 0.6, 2, 5, 24, 4.5); c.fillStyle = grad(c, -12, 9, cor); c.beginPath(); c.moveTo(-11, 3); c.bezierCurveTo(-11, -11, 2, -13, 11, -9); c.bezierCurveTo(22, -6, 32, -4, 32, 2); c.quadraticCurveTo(30, 7, 22, 7); c.quadraticCurveTo(4, 10, -11, 3); c.closePath(); c.fill(); c.fillStyle = tom(cor, 0.5); c.beginPath(); c.moveTo(24, -5); c.quadraticCurveTo(34, -3, 31, 5); c.lineTo(25, 6); c.closePath(); c.fill(); olho(c, 7, -3, 2.8, '#7a4a1c', o.dorme || t % 4.4 < 0.11, cor); c.restore(); c.restore();
  }
  function lerp1(a, b, k) { return a + (b - a) * k; }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  // o Anquilossauro: um tanque baixo, com placas de osso e uma maça na ponta da cauda (o.cauda: -1 no ar, 1 no chão)
  function anquilo(c, o) {
    const cor = o.cor || '#8b7a55', esc = tom(cor, 0.68), f = o.f || 0, k = o.k || 0, t = o.t || 0, d = o.deita || 0, q = o.cauda === undefined ? Math.sin(t * 1.4) * 0.12 : o.cauda, osso = '#cbb98c'; c.save(); c.translate(0, d * 16);
    const l = function (x, fa, cr) { const s = Math.sin(f + fa) * 11 * k; tubo(c, x, -40 + d * 6, x + s * 0.5, -21, 14, 10, cr); tubo(c, x + s * 0.5, -21, x + s, -7 - d * 9, 10, 9.5, cr); c.fillStyle = cr; c.beginPath(); c.ellipse(x + s + 2, -5 - d * 11, 12, 5.5, 0, 0, TAU); c.fill(); };
    l(-38, 0, esc); l(48, Math.PI, esc);
    const x1 = -84, y1 = -44, x3 = -186, y3 = -30 + q * (q < 0 ? 74 : 13) - d * 14, x2 = -136, y2 = (y1 + y3) / 2 - 12; let ax = x1, ay = y1;
    for (let i = 1; i <= 7; i++) { const u = i / 7, v = 1 - u, x = v * v * x1 + 2 * v * u * x2 + u * u * x3, y = v * v * y1 + 2 * v * u * y2 + u * u * y3; tubo(c, ax, ay, x, y, 11 - i, 10 - i, i % 2 ? cor : tom(cor, 0.92)); if (i < 6) { c.fillStyle = osso; c.beginPath(); c.moveTo(x - 6, y - 8 + i); c.lineTo(x - 4, y - 18 + i); c.lineTo(x + 6, y - 8 + i); c.fill(); } ax = x; ay = y; }
    c.fillStyle = tom(cor, 0.55); c.beginPath(); c.ellipse(x3 - 10, y3 - 5, 21, 11, 0.12, 0, TAU); c.fill(); c.fillStyle = osso; c.beginPath(); c.ellipse(x3 - 8, y3 + 3, 22, 11, -0.08, 0, TAU); c.fill();
    corpo(c, [[-94, -43, 9], [-62, -50, 24], [-16, -56, 36], [32, -53, 34], [62, -45, 22], [80, -40, 15]], cor, '#e4d6ab', null);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8 - r; i++) { const x = -68 + r * 7 + i * 17.5, u = (x + 16) / 88, y = -56 - Math.sqrt(Math.max(0, 1 - u * u)) * 35 + r * 15 + 3, s = 8.5 - r; c.fillStyle = r % 2 ? tom(osso, 0.86) : osso; c.beginPath(); if (r) c.ellipse(x, y, s * 0.92, s * 0.62, 0, 0, TAU); else { c.moveTo(x - s, y + 4); c.quadraticCurveTo(x - s * 0.6, y - s * 1.1, x - 2, y - s * 1.5); c.quadraticCurveTo(x + s * 0.8, y - 3, x + s, y + 4); } c.closePath(); c.fill(); }
    c.fillStyle = tom(osso, 0.95); for (let i = 0; i < 6; i++) { const x = -54 + i * 20; c.beginPath(); c.moveTo(x - 7, -41); c.lineTo(x - 5, -27); c.lineTo(x + 8, -41); c.fill(); }
    l(-52, Math.PI, cor); l(38, 0, cor);
    c.save(); c.translate(84, -40 + d * 12); c.rotate((o.inc || 0) * 0.5 + Math.sin(t * 1.5) * 0.03); queixo(c, cor, (o.boca || 0) * 0.6, 4, 9, 30, 6); c.fillStyle = grad(c, -20, 14, cor); c.beginPath(); c.moveTo(-14, 6); c.bezierCurveTo(-14, -16, 4, -20, 16, -14); c.bezierCurveTo(28, -10, 38, -4, 38, 6); c.quadraticCurveTo(36, 13, 26, 12); c.quadraticCurveTo(4, 14, -14, 6); c.closePath(); c.fill();
    c.fillStyle = osso; [[-9, -10, -23, -20], [-9, 5, -20, 16]].forEach(function (z) { c.beginPath(); c.moveTo(z[0] - 3, z[1] - 4); c.lineTo(z[2], z[3]); c.lineTo(z[0] + 7, z[1] + 4); c.fill(); }); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-3 + i * 8, -14 + i * i * 0.9, 5, 3, 0.2, 0, TAU); c.fill(); }
    c.fillStyle = '#1d1712'; c.beginPath(); c.ellipse(34, -1, 1.8, 1.2, 0.4, 0, TAU); c.fill(); olho(c, 13, -4, 3.4, '#8a5a22', o.dorme || t % 4.5 < 0.11, cor); c.restore(); c.restore();
  }
  G.dino = { cacador: cacador, lombo: lombo, sitios: sitios, COR_ARGOLA: COR_ARGOLA, estego: estego, anquilo: anquilo, maia: maia, rex: rex, rexpe: rexpe, brachio: brachio, trice: trice, ptera: ptera, tom: tom, tubo: tubo };
  // no modo realista cada dinossauro recebe a luz do sítio e deita a sombra no chão
  const CX = { cacador: [260, 220, 270, 44], estego: [250, 180, 190, 40], anquilo: [250, 160, 140, 40], maia: [160, 130, 160, 24], rex: [310, 270, 190, 20], rexpe: [190, 180, 210, 20], trice: [150, 160, 160, 40] };
  if (G.real && G.real.anima) Object.keys(CX).forEach(function (n) { const q = CX[n], q1 = { l: q[0], r: q[1], t: q[2], b: q[3] }; G.dino[n] = G.real.anima(G.dino[n], function (c, a, o) { q1.chao = o && o.alto || 0; return q1; }); });
})();
