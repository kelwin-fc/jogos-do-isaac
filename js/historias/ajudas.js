/* Ajudas de desenho partilhadas pelas histórias novas (Laika, vulcões, lagosta-boxeadora,
   Stan Lee). Tudo em G.HX. As cenas são 800×500 e `t` são os segundos desde que a página
   abriu; nada de Math.random por frame: usa-se o seno e acaso(k), que é sempre igual. */
(function () {
  window.G = window.G || {};
  const TAU = Math.PI * 2;
  const H = {};
  H.TAU = TAU;
  H.cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  H.suave = function (v) { v = H.cl(v, 0, 1); return v * v * (3 - 2 * v); };
  H.acaso = function (k) { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  H.circ = function (c, x, y, r, cor) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fillStyle = cor; c.fill(); };
  H.el = function (c, x, y, rx, ry, cor, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); c.fillStyle = cor; c.fill(); };
  H.poli = function (c, pts, cor) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fillStyle = cor; c.fill();
  };
  H.traco = function (c, pts, cor, w) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = cor; c.lineWidth = w || 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  };
  H.caixa = function (c, x, y, w, h, r, cor) { G.gfx.rr(c, x, y, w, h, r); c.fillStyle = cor; c.fill(); };
  H.texto = function (c, s, x, y, tam, cor, al) {
    c.font = 'bold ' + tam + 'px "Comic Sans MS", "Trebuchet MS", sans-serif';
    c.textAlign = al || 'center'; c.textBaseline = 'middle';
    c.fillStyle = cor; c.fillText(s, x, y);
  };
  H.ceu = function (c, W, a, b, ate) {
    const g = c.createLinearGradient(0, 0, 0, ate);
    g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(0, 0, W, ate);
  };
  H.estrelas = function (c, W, ate, n, t, k0) {
    for (let i = 0; i < n; i++) {
      const k = i + (k0 || 0), x = H.acaso(k) * W, y = H.acaso(k + 50) * ate, b = 0.5 + 0.5 * Math.sin(t * 2 + k * 1.7);
      H.circ(c, x, y, 1.2 + b * 1.6, 'rgba(255,255,230,' + (0.4 + b * 0.6) + ')');
    }
  };
  H.sol = function (c, x, y, r, t, cor) {
    const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 3);
    g.addColorStop(0, 'rgba(255,230,150,.7)'); g.addColorStop(1, 'rgba(255,230,150,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill();
    H.circ(c, x, y, r, cor || '#ffd166');
  };
  H.nuvem = function (c, x, y, s, cor) {
    c.fillStyle = cor || 'rgba(255,255,255,.85)';
    c.beginPath();
    c.arc(x, y, 18 * s, 0, TAU); c.arc(x + 22 * s, y - 8 * s, 22 * s, 0, TAU); c.arc(x + 46 * s, y, 17 * s, 0, TAU);
    c.fill();
  };
  // brilhozinho de quatro pontas
  H.brilho = function (c, x, y, r, t, k, cor) {
    const b = 0.5 + 0.5 * Math.sin(t * 4 + (k || 0) * 2.3);
    if (b < 0.15) return;
    const rr = r * b;
    c.save(); c.translate(x, y); c.rotate(t * 0.5 + (k || 0));
    c.globalAlpha = 0.4 + b * 0.6;
    c.fillStyle = cor || '#fffad2';
    c.beginPath();
    c.moveTo(0, -rr); c.lineTo(rr * 0.22, -rr * 0.22); c.lineTo(rr, 0); c.lineTo(rr * 0.22, rr * 0.22);
    c.lineTo(0, rr); c.lineTo(-rr * 0.22, rr * 0.22); c.lineTo(-rr, 0); c.lineTo(-rr * 0.22, -rr * 0.22);
    c.closePath(); c.fill();
    c.restore();
  };
  H.coracao = function (c, x, y, s, cor) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 6);
    c.bezierCurveTo(-14, -4, -8, -16, 0, -8); c.bezierCurveTo(8, -16, 14, -4, 0, 6);
    c.fillStyle = cor || '#ff6b8b'; c.fill(); c.restore();
  };
  // balão de fala branco com bico em baixo (x,y = ponta do bico)
  H.balao = function (c, s, x, y, tam, alpha) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha = H.cl(alpha, 0, 1);
    c.font = 'bold ' + tam + 'px "Comic Sans MS", "Trebuchet MS", sans-serif';
    const w = c.measureText(s).width + 30, h = tam + 24;
    H.caixa(c, x - w / 2, y - h - 14, w, h, 14, '#ffffff');
    H.poli(c, [x - 10, y - 16, x + 10, y - 16, x, y], '#ffffff');
    c.strokeStyle = '#2b2118'; c.lineWidth = 2.5; G.gfx.rr(c, x - w / 2, y - h - 14, w, h, 14); c.stroke();
    H.texto(c, s, x, y - h / 2 - 14, tam, '#2b2118');
    c.restore();
  };
  // estrela de "POW!" de banda desenhada
  H.pum = function (c, x, y, r, s, cor, t, k) {
    const p = 1 + 0.08 * Math.sin((t || 0) * 6 + (k || 0));
    c.save(); c.translate(x, y); c.scale(p, p);
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, rr = i % 2 ? r * 0.62 : r;
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8);
    }
    c.closePath(); c.fillStyle = cor || '#ffd166'; c.fill();
    c.strokeStyle = '#2b2118'; c.lineWidth = 3; c.stroke();
    if (s) H.texto(c, s, 0, 2, r * 0.42, '#c0392b');
    c.restore();
  };

  /* Pessoa dos nossos dias, vista de frente. x,y = pés; com s=1 mede ~120 px.
     o: pele, roupa, calcas, cabelo (cor), penteado ('curto','comprido','careca','risca'),
     oculos (cor da armação), bigode (cor), bata (bata branca de cientista), bracoE/bracoD
     (ângulo: 0 = para baixo, positivo = para fora/cima), bob, gravata, boca ('sorriso','o').
     Devolve onde ficam as mãos. */
  H.pessoa = function (c, x, y, s, o) {
    o = o || {};
    const pele = o.pele || '#f2c9a5', roupa = o.roupa || '#4a7bd0';
    c.save(); c.translate(x, y); c.scale(s, s);
    // pernas e sapatos
    c.fillStyle = o.calcas || '#33415c';
    c.fillRect(-12, -46, 10, 44); c.fillRect(2, -46, 10, 44);
    H.el(c, -8, -2, 9, 4, '#2b2118'); H.el(c, 8, -2, 9, 4, '#2b2118');
    // tronco
    H.caixa(c, -18, -88, 36, 46, 9, roupa);
    if (o.bata) {
      H.poli(c, [-20, -88, -2, -88, -2, -30, -22, -30], '#fbfbfb');
      H.poli(c, [2, -88, 20, -88, 22, -30, 2, -30], '#fbfbfb');
      c.strokeStyle = '#d4d4d4'; c.lineWidth = 1.5; c.strokeRect(-20, -88, 42, 58);
    }
    if (o.gravata) H.poli(c, [-3, -86, 3, -86, 5, -60, 0, -54, -5, -60], o.gravata);
    // braços
    const maos = {};
    c.strokeStyle = o.bata ? '#fbfbfb' : roupa; c.lineWidth = 9; c.lineCap = 'round';
    [[-1, o.bracoE == null ? 0.2 : o.bracoE, 'e'], [1, o.bracoD == null ? 0.2 : o.bracoD, 'd']].forEach(function (b) {
      const sx = b[0] * 17, sy = -82, hx = sx + Math.sin(b[1]) * 32 * b[0], hy = sy + Math.cos(b[1]) * 32;
      c.strokeStyle = o.bata ? '#fbfbfb' : roupa;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
      H.circ(c, hx, hy, 5, pele);
      maos[b[2]] = { x: x + hx * s, y: y + hy * s };
    });
    // cabeça
    const cy = -104 + (o.bob || 0), cab = o.cabelo || '#3b2a1e', pt = o.penteado || 'curto';
    c.fillStyle = pele; c.fillRect(-5, cy + 10, 10, 10);
    if (pt === 'comprido') { H.el(c, -14, cy + 8, 7, 17, cab); H.el(c, 14, cy + 8, 7, 17, cab); }
    H.circ(c, 0, cy, 16, pele);
    H.el(c, -16, cy + 1, 3.5, 5, pele); H.el(c, 16, cy + 1, 3.5, 5, pele);
    if (pt === 'curto' || pt === 'comprido') { c.beginPath(); c.arc(0, cy - 2, 17, Math.PI * 1.02, TAU - 0.02); c.fillStyle = cab; c.fill(); }
    if (pt === 'risca') {
      c.beginPath(); c.arc(0, cy - 3, 17, Math.PI * 1.05, TAU - 0.05); c.fillStyle = cab; c.fill();
      H.el(c, -6, cy - 15, 11, 5, cab, -0.2);
    }
    if (pt === 'careca') { H.el(c, -15, cy - 2, 3.5, 7, cab); H.el(c, 15, cy - 2, 3.5, 7, cab); }
    // olhos
    H.circ(c, -6, cy - 1, 2.2, '#1b1b1b'); H.circ(c, 6, cy - 1, 2.2, '#1b1b1b');
    if (o.oculos) {
      c.strokeStyle = o.oculos; c.lineWidth = 2;
      c.fillStyle = o.lentes || 'rgba(160,200,230,.25)';
      G.gfx.rr(c, -13, cy - 6, 11, 9, 3); c.fill(); c.stroke();
      G.gfx.rr(c, 2, cy - 6, 11, 9, 3); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-2, cy - 3); c.lineTo(2, cy - 3); c.stroke();
    }
    // bochechas e boca
    H.el(c, -10, cy + 5, 3, 2, 'rgba(230,110,90,.35)'); H.el(c, 10, cy + 5, 3, 2, 'rgba(230,110,90,.35)');
    c.strokeStyle = '#7a3a22'; c.lineWidth = 2; c.lineCap = 'round';
    if (o.boca === 'o') { H.el(c, 0, cy + 8, 3, 4, '#7a3a22'); }
    else { c.beginPath(); c.arc(0, cy + 5, 6, 0.25, Math.PI - 0.25); c.stroke(); }
    if (o.bigode) {
      c.fillStyle = o.bigode;
      c.beginPath(); c.moveTo(-9, cy + 6); c.quadraticCurveTo(-4, cy + 1, 0, cy + 4); c.quadraticCurveTo(4, cy + 1, 9, cy + 6);
      c.quadraticCurveTo(4, cy + 5, 0, cy + 6); c.quadraticCurveTo(-4, cy + 5, -9, cy + 6); c.fill();
    }
    c.restore();
    return maos;
  };

  G.HX = H;
})();
