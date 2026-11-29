/* HISTÓRIA: O Rei Menino do Egito (Tutankhamon). Pedido do Isaac (2026-11-21): "uma história
   tipo aquelas verdadeiras, do Antigo Egito". Só factos bem estabelecidos, contados de forma
   suave para uma criança de 5 anos. Cada página tem um desenho animado em canvas (800×500);
   `t` são os segundos desde que a página abriu. Nada de Math.random por frame: usa-se o seno
   e um "acaso fixo" (acaso(k)) para as coisas não tremerem. */
(function () {
  window.G = window.G || {};
  const TAU = Math.PI * 2;

  /* ---------- pequenas ajudas ---------- */
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function suave(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function acaso(k) { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function el(c, x, y, rx, ry, cor) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); c.fillStyle = cor; c.fill(); }
  function poli(c, pts, cor) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fillStyle = cor; c.fill();
  }
  function caixa(c, x, y, w, h, r, cor) { G.gfx.rr(c, x, y, w, h, r); c.fillStyle = cor; c.fill(); }
  function texto(c, s, x, y, tam, cor, al) {
    c.font = 'bold ' + tam + 'px "Comic Sans MS", "Trebuchet MS", sans-serif';
    c.textAlign = al || 'center'; c.textBaseline = 'middle';
    c.fillStyle = cor; c.fillText(s, x, y);
  }

  /* ---------- paisagem ---------- */
  function ceu(c, W, a, b, ate) {
    const g = c.createLinearGradient(0, 0, 0, ate);
    g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(0, 0, W, ate);
  }
  function sol(c, x, y, r, t, cor) {
    const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 3);
    g.addColorStop(0, 'rgba(255,230,150,.7)'); g.addColorStop(1, 'rgba(255,230,150,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate(t * 0.3);
    c.strokeStyle = 'rgba(255,214,102,.8)'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, l = r * (1.35 + 0.12 * Math.sin(t * 3 + i));
      c.beginPath(); c.moveTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.stroke();
    }
    c.restore();
    circ(c, x, y, r, cor || '#ffd166');
  }
  function nuvem(c, x, y, s) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    c.arc(x, y, 18 * s, 0, TAU); c.arc(x + 22 * s, y - 8 * s, 22 * s, 0, TAU); c.arc(x + 46 * s, y, 17 * s, 0, TAU);
    c.fill();
  }
  // dunas de areia: duas camadas de ondas
  function deserto(c, W, H, y0, a, b, fase) {
    fase = fase || 0;
    const camadas = [[a, 0], [b, 26]];
    for (const [cor, dy] of camadas) {
      c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 40; x += 40) c.lineTo(x, y0 + dy + Math.sin(x * 0.012 + fase + dy) * 10);
      c.lineTo(W, H); c.closePath(); c.fillStyle = cor; c.fill();
    }
  }
  function nilo(c, W, y, h, t) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#3a86c8'); g.addColorStop(1, '#1d5fa0');
    c.fillStyle = g; c.fillRect(0, y, W, h);
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const x = ((i * 67 + t * 22) % (W + 60)) - 30, yy = y + 10 + (i % 4) * (h - 20) / 4;
      c.beginPath(); c.arc(x, yy + 8, 10, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
    }
  }
  // barco de vela do Nilo (dir = 1 vai para a direita)
  function barco(c, x, y, s, t, dir, carga) {
    c.save(); c.translate(x, y + Math.sin(t * 2 + x * 0.01) * 3); c.scale(s * (dir || 1), s);
    c.beginPath(); c.moveTo(-62, -12); c.quadraticCurveTo(-30, 14, 0, 14); c.quadraticCurveTo(30, 14, 64, -16); c.lineTo(58, -8); c.lineTo(-58, -6); c.closePath();
    c.fillStyle = '#8d5a2b'; c.fill();
    c.fillStyle = '#c8893f'; c.fillRect(-52, -9, 106, 4);
    if (carga) {
      // uma capelinha dourada
      caixa(c, -22, -40, 44, 32, 4, '#f4c542');
      c.fillStyle = '#1d4e89'; c.fillRect(-22, -40, 44, 6);
      circ(c, 0, -22, 6, '#e76f51');
    } else {
      c.fillStyle = '#5c3a1a'; c.fillRect(-2, -92, 4, 84);
      c.beginPath(); c.moveTo(2, -90); c.quadraticCurveTo(46 + Math.sin(t * 2) * 4, -50, 6, -14); c.closePath();
      c.fillStyle = '#fffaf0'; c.fill();
      c.strokeStyle = '#d9cbb0'; c.lineWidth = 2; c.stroke();
    }
    c.restore();
  }
  function piramide(c, x, y, w, h, ponta) {
    poli(c, [x - w / 2, y, x, y - h, x, y], '#e9c46a');
    poli(c, [x, y, x, y - h, x + w / 2, y], '#c9a24a');
    c.strokeStyle = 'rgba(120,80,30,.25)'; c.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) {
      const k = i / 6;
      c.beginPath(); c.moveTo(x - w / 2 * (1 - k), y - h * k); c.lineTo(x + w / 2 * (1 - k), y - h * k); c.stroke();
    }
    if (ponta) poli(c, [x - w * 0.06, y - h * 0.88, x, y - h, x + w * 0.06, y - h * 0.88], '#ffd700');
  }
  function palmeira(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#8d5a2b'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -50, 4, -100); c.stroke();
    c.strokeStyle = '#6b4220'; c.lineWidth = 2;
    for (let i = 1; i < 9; i++) { const yy = -i * 11; c.beginPath(); c.moveTo(-4 + i * 0.6, yy); c.lineTo(6 + i * 0.6, yy - 3); c.stroke(); }
    const bal = Math.sin(t * 1.5 + x) * 0.08;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.55 + bal;
      c.save(); c.translate(4, -100); c.rotate(a);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -14, 58, 10); c.quadraticCurveTo(30, 2, 0, 0);
      c.fillStyle = i % 2 ? '#2a9d55' : '#38b46a'; c.fill();
      c.restore();
    }
    circ(c, 0, -96, 5, '#7a4a1c'); circ(c, 8, -94, 5, '#7a4a1c');
    c.restore();
  }
  function passaro(c, x, y, s, t) {
    const a = Math.sin(t * 8 + x) * 6 * s;
    c.strokeStyle = '#3d2b1f'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 10 * s, y - a); c.quadraticCurveTo(x - 4 * s, y - 4 * s, x, y); c.quadraticCurveTo(x + 4 * s, y - 4 * s, x + 10 * s, y - a); c.stroke();
  }
  function estrelas(c, W, ate, n, t) {
    for (let i = 0; i < n; i++) {
      const x = acaso(i) * W, y = acaso(i + 50) * ate, b = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      circ(c, x, y, 1.2 + b * 1.6, 'rgba(255,255,230,' + (0.4 + b * 0.6) + ')');
    }
  }
  // um brilhozinho de quatro pontas
  function brilho(c, x, y, r, t, k) {
    const b = 0.5 + 0.5 * Math.sin(t * 4 + (k || 0) * 2.3);
    if (b < 0.15) return;
    const rr = r * b;
    c.save(); c.translate(x, y); c.rotate(t * 0.5 + (k || 0));
    c.fillStyle = 'rgba(255,250,210,' + (0.4 + b * 0.6) + ')';
    c.beginPath();
    c.moveTo(0, -rr); c.lineTo(rr * 0.22, -rr * 0.22); c.lineTo(rr, 0); c.lineTo(rr * 0.22, rr * 0.22);
    c.lineTo(0, rr); c.lineTo(-rr * 0.22, rr * 0.22); c.lineTo(-rr, 0); c.lineTo(-rr * 0.22, -rr * 0.22);
    c.closePath(); c.fill();
    c.restore();
  }
  function aura(c, x, y, r, cor) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, cor); g.addColorStop(1, 'rgba(255,215,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function balao(c, x, y, s, tam, alpha) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha = cl(alpha, 0, 1);
    c.font = 'bold ' + tam + 'px "Comic Sans MS", "Trebuchet MS", sans-serif';
    const w = s.length * tam * 0.52 + 30, h = tam + 24;
    caixa(c, x - w / 2, y - h, w, h, 14, '#ffffff');
    poli(c, [x - 10, y - 2, x + 10, y - 2, x - 4, y + 16], '#ffffff');
    c.strokeStyle = '#2b2118'; c.lineWidth = 2.5; G.gfx.rr(c, x - w / 2, y - h, w, h, 14); c.stroke();
    texto(c, s, x, y - h / 2, tam, '#2b2118');
    c.restore();
  }

  /* ---------- pessoas ----------
     pessoa(c, x, y, s, o): x,y = pés; com s=1 mede ~110 px.
     o.pele, o.roupa, o.vestido (túnica comprida), o.cabeca ('peruca','nemes','khepresh',
     'grisalho','faixa','turbante','calvo'), o.bracoE / o.bracoD (ângulo, 0 = para baixo,
     positivo = para fora), o.colar. Devolve onde ficam as mãos. */
  function pessoa(c, x, y, s, o) {
    o = o || {};
    const pele = o.pele || '#a8693a', roupa = o.roupa || '#fbf6e9';
    c.save(); c.translate(x, y); c.scale(s, s);
    // pernas e sandálias
    c.fillStyle = pele;
    c.fillRect(-11, -38, 8, 36); c.fillRect(3, -38, 8, 36);
    el(c, -7, -1, 8, 3, o.sandalia || '#8d5a2b'); el(c, 7, -1, 8, 3, o.sandalia || '#8d5a2b');
    // tronco e roupa
    if (o.vestido) {
      poli(c, [-17, -76, 17, -76, 24, -6, -24, -6], roupa);
      c.fillStyle = o.cinto || 'rgba(0,0,0,.08)'; c.fillRect(-18, -50, 36, 4);
    } else {
      caixa(c, -16, -78, 32, 42, 9, pele);
      poli(c, [-17, -42, 17, -42, 21, -16, -21, -16], roupa);
      c.fillStyle = o.cinto || '#e9c46a'; c.fillRect(-17, -44, 34, 5);
      poli(c, [-5, -40, 5, -40, 3, -18, -3, -18], 'rgba(0,0,0,.08)');
    }
    // colar largo (usekh)
    c.beginPath(); c.arc(0, -78, 18, 0, Math.PI); c.fillStyle = o.colar || '#2a9d8f'; c.fill();
    c.beginPath(); c.arc(0, -78, 12, 0, Math.PI); c.fillStyle = '#e9c46a'; c.fill();
    // braços
    const maos = {};
    c.strokeStyle = pele; c.lineWidth = 7; c.lineCap = 'round';
    [[-1, o.bracoE == null ? 0.25 : o.bracoE, 'e'], [1, o.bracoD == null ? 0.25 : o.bracoD, 'd']].forEach(function (b) {
      const sx = b[0] * 16, sy = -72, hx = sx + Math.sin(b[1]) * 30 * b[0], hy = sy + Math.cos(b[1]) * 30;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
      circ(c, hx, hy, 4.5, pele);
      maos[b[2]] = { x: x + hx * s, y: y + hy * s };
    });
    // cabeça (o que fica por trás primeiro)
    const cy = -94 + (o.bob || 0);
    const cab = o.cabeca || 'peruca';
    if (cab === 'peruca') { el(c, 0, cy + 2, 19, 20, '#1b1b1b'); c.fillStyle = '#1b1b1b'; c.fillRect(-19, cy, 38, 22); }
    if (cab === 'nemes') {
      poli(c, [-17, cy - 6, 17, cy - 6, 24, cy + 26, -24, cy + 26], '#e9c46a');
      c.fillStyle = '#1d4e89';
      for (let i = 0; i < 4; i++) { c.fillRect(-22 + i * 0.4, cy + 2 + i * 7, 8, 3); c.fillRect(14 - i * 0.4, cy + 2 + i * 7, 8, 3); }
    }
    circ(c, 0, cy, 15, pele);
    // cara simpática
    circ(c, -5.5, cy - 1, 2.2, '#1b1b1b'); circ(c, 5.5, cy - 1, 2.2, '#1b1b1b');
    if (cab !== 'grisalho' && !o.semKohl) {
      c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(-3, cy - 1); c.lineTo(-11, cy - 2); c.moveTo(3, cy - 1); c.lineTo(11, cy - 2); c.stroke();
    }
    c.strokeStyle = '#5a2e14'; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.arc(0, cy + 4, 5, 0.2, Math.PI - 0.2); c.stroke();
    el(c, -9, cy + 4, 3, 2, 'rgba(230,110,90,.35)'); el(c, 9, cy + 4, 3, 2, 'rgba(230,110,90,.35)');
    // o que fica por cima
    if (cab === 'peruca') {
      c.beginPath(); c.arc(0, cy - 2, 16, Math.PI, TAU); c.fillStyle = '#1b1b1b'; c.fill();
      if (o.diadema) { c.fillStyle = '#ffd700'; c.fillRect(-16, cy - 8, 32, 3); circ(c, 0, cy - 8, 3.5, '#e76f51'); }
    } else if (cab === 'nemes') {
      c.beginPath(); c.moveTo(-17, cy - 4); c.quadraticCurveTo(0, cy - 26, 17, cy - 4); c.closePath(); c.fillStyle = '#e9c46a'; c.fill();
      c.fillStyle = '#1d4e89'; c.fillRect(-15, cy - 9, 30, 3); c.fillRect(-11, cy - 15, 22, 3);
      circ(c, 0, cy - 12, 3, '#ffd700');
    } else if (cab === 'khepresh') {
      // a coroa azul de guerra, com bolinhas douradas e a cobra à frente
      c.beginPath();
      c.moveTo(-16, cy - 2); c.bezierCurveTo(-20, cy - 22, -14, cy - 40, 4, cy - 42);
      c.bezierCurveTo(22, cy - 42, 26, cy - 22, 17, cy - 2); c.closePath();
      c.fillStyle = '#1d4e89'; c.fill();
      c.fillStyle = '#ffd166';
      for (let i = 0; i < 9; i++) circ(c, -10 + (i % 3) * 9 + (i > 5 ? 3 : 0), cy - 30 + Math.floor(i / 3) * 9, 1.5, '#ffd166');
      c.fillStyle = '#ffd700'; c.fillRect(-16, cy - 5, 33, 3);
      c.beginPath(); c.moveTo(0, cy - 4); c.quadraticCurveTo(-4, cy - 12, 1, cy - 14); c.lineTo(3, cy - 4); c.fillStyle = '#ffd700'; c.fill();
    } else if (cab === 'grisalho') {
      c.beginPath(); c.arc(0, cy - 2, 16, Math.PI * 1.05, TAU - 0.05); c.lineWidth = 5; c.strokeStyle = '#d9d9d9'; c.stroke();
      el(c, -15, cy, 4, 7, '#d9d9d9'); el(c, 15, cy, 4, 7, '#d9d9d9');
    } else if (cab === 'faixa') {
      c.beginPath(); c.arc(0, cy - 2, 16, Math.PI, TAU); c.fillStyle = '#1b1b1b'; c.fill();
      c.fillStyle = '#c0392b'; c.fillRect(-16, cy - 7, 32, 4);
    } else if (cab === 'turbante') {
      el(c, 0, cy - 12, 18, 10, '#f4f1e8');
      c.strokeStyle = '#d6d0c0'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-15, cy - 14); c.lineTo(15, cy - 8); c.moveTo(-15, cy - 8); c.lineTo(15, cy - 16); c.stroke();
      if (o.bigode) { c.strokeStyle = '#1b1b1b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-6, cy + 3); c.quadraticCurveTo(0, cy + 1, 6, cy + 3); c.stroke(); }
    }
    c.restore();
    return maos;
  }

  /* Howard Carter (e Lord Carnarvon, com outras cores): casaco, chapéu e bigode. */
  function ingles(c, x, y, s, o) {
    o = o || {};
    const pele = '#f2c9a5', casaco = o.casaco || '#6d5843';
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = o.calcas || '#4a4038';
    c.fillRect(-12, -42, 10, 40); c.fillRect(2, -42, 10, 40);
    el(c, -8, -2, 9, 4, '#2b2118'); el(c, 8, -2, 9, 4, '#2b2118');
    caixa(c, -18, -80, 36, 44, 8, casaco);
    poli(c, [-6, -80, 6, -80, 0, -60], '#ffffff');
    poli(c, [-5, -79, 5, -79, 0, -73], o.laco || '#7b2d26');
    c.fillStyle = '#ffd166'; circ(c, 0, -54, 2, '#3b2f25'); circ(c, 0, -46, 2, '#3b2f25');
    const maos = {};
    c.strokeStyle = casaco; c.lineWidth = 8; c.lineCap = 'round';
    [[-1, o.bracoE == null ? 0.2 : o.bracoE, 'e'], [1, o.bracoD == null ? 0.2 : o.bracoD, 'd']].forEach(function (b) {
      const sx = b[0] * 17, sy = -74, hx = sx + Math.sin(b[1]) * 30 * b[0], hy = sy + Math.cos(b[1]) * 30;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
      circ(c, hx, hy, 4.5, pele);
      maos[b[2]] = { x: x + hx * s, y: y + hy * s };
    });
    const cy = -96 + (o.bob || 0);
    circ(c, 0, cy, 15, pele);
    circ(c, -5.5, cy - 1, 2.2, '#1b1b1b'); circ(c, 5.5, cy - 1, 2.2, '#1b1b1b');
    if (o.bigode !== false) {
      c.fillStyle = '#3b2a1e';
      c.beginPath(); c.ellipse(-4, cy + 4, 5, 2.4, 0.2, 0, TAU); c.ellipse(4, cy + 4, 5, 2.4, -0.2, 0, TAU); c.fill();
    }
    c.strokeStyle = '#8a4b2e'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, cy + 6, 4, 0.3, Math.PI - 0.3); c.stroke();
    el(c, -9, cy + 3, 3, 2, 'rgba(230,110,90,.35)'); el(c, 9, cy + 3, 3, 2, 'rgba(230,110,90,.35)');
    // chapéu
    el(c, 0, cy - 11, 22, 4, o.chapeu || '#3b2f25');
    caixa(c, -12, cy - 26, 24, 16, 6, o.chapeu || '#3b2f25');
    c.fillStyle = '#c9a66b'; c.fillRect(-12, cy - 15, 24, 3);
    c.restore();
    return maos;
  }

  function vela(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    aura(c, 0, -22, 60, 'rgba(255,210,110,.45)');
    caixa(c, -5, -18, 10, 22, 2, '#fff3d6');
    el(c, 0, 4, 10, 3, '#c9a66b');
    const f = 1 + Math.sin(t * 13) * 0.12 + Math.sin(t * 7.3) * 0.08;
    c.beginPath(); c.moveTo(0, -38 * f); c.quadraticCurveTo(7, -24, 0, -18); c.quadraticCurveTo(-7, -24, 0, -38 * f);
    c.fillStyle = '#ffb703'; c.fill();
    el(c, 0, -23, 2.5, 4, '#fff7c2');
    c.restore();
  }

  /* ---------- o faraó: o cajado e o mangual ---------- */
  function cajado(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? '#1d4e89' : '#ffd700'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 18 - i * 7); c.lineTo(0, 11 - i * 7); c.stroke(); }
    c.strokeStyle = '#ffd700'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, -24); c.arc(-7, -24, 7, 0, Math.PI * 1.3, true); c.stroke();
    c.restore();
  }
  function mangual(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#ffd700'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 16); c.lineTo(0, -22); c.stroke();
    for (let i = 0; i < 3; i++) {
      const bx = 6 + i * 5 + Math.sin(t * 3 + i) * 1.5;
      for (let k = 0; k < 4; k++) circ(c, bx, -20 + k * 6, 2.6, k % 2 ? '#1d4e89' : '#e76f51');
    }
    c.restore();
  }

  /* ---------- cavalos e a biga ---------- */
  function cavalo(c, x, y, s, t, cor) {
    c.save(); c.translate(x, y); c.scale(s, s);
    cor = cor || '#8b5a2b';
    const p = t * 12;
    c.strokeStyle = cor; c.lineWidth = 7; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const bx = i < 2 ? 26 + i * 8 : -28 + (i - 2) * 8, a = Math.sin(p + i * 1.6) * 0.5;
      c.beginPath(); c.moveTo(bx, -40); c.lineTo(bx + Math.sin(a) * 34, -40 + Math.cos(a) * 34); c.stroke();
    }
    el(c, 0, -48, 42, 20, cor);
    c.beginPath(); c.moveTo(26, -58); c.quadraticCurveTo(40, -88, 52, -96); c.lineTo(62, -84); c.quadraticCurveTo(48, -70, 40, -42); c.closePath(); c.fillStyle = cor; c.fill();
    el(c, 62, -90, 16, 9, cor);
    circ(c, 60, -94, 2, '#1b1b1b');
    // crina e penacho
    c.strokeStyle = '#3b2412'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(28, -62); c.quadraticCurveTo(38, -90, 50, -100); c.stroke();
    c.strokeStyle = '#e63946'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(52, -102); c.quadraticCurveTo(50 + Math.sin(t * 6) * 3, -120, 44, -128); c.stroke();
    c.strokeStyle = '#3b2412'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-40, -52); c.quadraticCurveTo(-58, -46 + Math.sin(t * 8) * 5, -62, -28); c.stroke();
    // manta colorida
    caixa(c, -14, -66, 30, 14, 4, '#1d4e89'); c.fillStyle = '#ffd700'; c.fillRect(-14, -56, 30, 3);
    c.restore();
  }
  function roda(c, x, y, r, rot, cor) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.strokeStyle = cor || '#c98b2b'; c.lineWidth = 6;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); }
    circ(c, 0, 0, 6, '#ffd700');
    c.restore();
  }
  function biga(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // cavalos à frente
    cavalo(c, 150, 0, 1, t, '#9c6232');
    cavalo(c, 120, 6, 1, t + 0.3, '#f4efe6');
    // vara e caixa
    c.strokeStyle = '#8d5a2b'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(10, -36); c.lineTo(130, -50); c.stroke();
    const m = pessoa(c, -6, -42, 0.85, { cabeca: 'khepresh', bracoD: 1.4, bracoE: 1.1, bob: Math.sin(t * 10) * 1.2 });
    poli(c, [-40, -88, 30, -88, 26, -40, -36, -40], '#d4a017');
    c.fillStyle = '#1d4e89'; c.fillRect(-36, -76, 62, 6);
    c.fillStyle = '#e76f51'; c.fillRect(-36, -64, 62, 4);
    roda(c, -8, -28, 28, t * 6, '#c98b2b');
    c.restore();
    // arco na mão (fora da escala, em coordenadas da cena)
    c.save(); c.strokeStyle = '#6b4220'; c.lineWidth = 4 * s;
    c.beginPath(); c.arc(m.d.x, m.d.y, 26 * s, -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
    c.strokeStyle = '#f4efe6'; c.lineWidth = 1.2 * s;
    c.beginPath(); c.moveTo(m.d.x + Math.cos(-Math.PI * 0.45) * 26 * s, m.d.y + Math.sin(-Math.PI * 0.45) * 26 * s);
    c.lineTo(m.d.x + Math.cos(Math.PI * 0.45) * 26 * s, m.d.y + Math.sin(Math.PI * 0.45) * 26 * s); c.stroke();
    // rédeas
    c.strokeStyle = '#3b2412'; c.lineWidth = 1.5 * s;
    c.beginPath(); c.moveTo(m.e.x, m.e.y); c.quadraticCurveTo(x + 120 * s, y - 70 * s, x + 200 * s, y - 92 * s); c.stroke();
    c.restore();
  }

  /* ---------- a máscara de ouro ---------- */
  function caminhoNemes(c) {
    c.beginPath();
    c.moveTo(-95, -80);
    c.bezierCurveTo(-95, -190, 95, -190, 95, -80);
    c.lineTo(132, 120); c.lineTo(-132, 120); c.closePath();
  }
  function mascara(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    aura(c, 0, -10, 260, 'rgba(255,215,0,.35)');
    // o pano às riscas (nemes)
    caminhoNemes(c);
    c.fillStyle = '#f2c230'; c.fill();
    c.save(); caminhoNemes(c); c.clip();
    c.fillStyle = '#1d4e89';
    for (let yy = -180; yy < 130; yy += 20) c.fillRect(-140, yy, 280, 9);
    c.restore();
    // o colar largo
    const cores = ['#1d4e89', '#f2c230', '#2a9d8f', '#f2c230', '#e76f51', '#f2c230', '#1d4e89'];
    for (let i = 0; i < cores.length; i++) {
      c.beginPath(); c.ellipse(0, 70, 165 - i * 16, 92 - i * 9, 0, 0, Math.PI);
      c.fillStyle = cores[i]; c.fill();
    }
    // orelhas e cara
    el(c, -72, -14, 12, 22, '#e8b631'); el(c, 72, -14, 12, 22, '#e8b631');
    const g = c.createLinearGradient(-70, -100, 70, 80);
    g.addColorStop(0, '#ffe27a'); g.addColorStop(0.5, '#f6c445'); g.addColorStop(1, '#d99a1e');
    c.beginPath(); c.ellipse(0, -12, 68, 86, 0, 0, TAU); c.fillStyle = g; c.fill();
    // olhos com o risco preto e sobrancelhas azuis
    for (const sd of [-1, 1]) {
      el(c, sd * 28, -26, 17, 8, '#ffffff');
      circ(c, sd * 26, -26, 6.5, '#1b1b1b');
      circ(c, sd * 24, -28, 2, '#ffffff');
      c.strokeStyle = '#1b1b1b'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(sd * 12, -27); c.quadraticCurveTo(sd * 30, -36, sd * 54, -23); c.stroke();
      c.strokeStyle = '#1d4e89'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(sd * 12, -45); c.quadraticCurveTo(sd * 32, -55, sd * 54, -42); c.stroke();
    }
    // nariz e boca a sorrir um bocadinho
    c.strokeStyle = '#c4861b'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-3, -18); c.lineTo(-8, 14); c.quadraticCurveTo(0, 20, 8, 14); c.stroke();
    c.beginPath(); c.moveTo(-16, 34); c.quadraticCurveTo(0, 44, 16, 34); c.quadraticCurveTo(0, 38, -16, 34); c.fillStyle = '#c4861b'; c.fill();
    // a barba às riscas
    caixa(c, -12, 70, 24, 64, 8, '#f2c230');
    c.fillStyle = '#1d4e89'; for (let i = 0; i < 6; i++) c.fillRect(-12, 76 + i * 10, 24, 4);
    // o abutre e a cobra na testa
    c.beginPath(); c.moveTo(-14, -96); c.quadraticCurveTo(-24, -118, -10, -124); c.quadraticCurveTo(-2, -118, -6, -96); c.closePath(); c.fillStyle = '#ffd700'; c.fill();
    poli(c, [-12, -124, -22, -118, -10, -116], '#3a3a3a');
    circ(c, -11, -118, 1.8, '#1b1b1b');
    c.beginPath(); c.moveTo(6, -96); c.quadraticCurveTo(2, -112, 12, -124); c.quadraticCurveTo(24, -120, 18, -108); c.quadraticCurveTo(14, -100, 16, -96); c.closePath(); c.fillStyle = '#ffd700'; c.fill();
    el(c, 14, -116, 7, 9, '#1d4e89'); circ(c, 13, -119, 1.6, '#ffffff');
    // um brilho a passar pelo ouro
    c.save(); caminhoNemes(c); c.clip();
    const bx = ((t * 140) % 700) - 350;
    const gb = c.createLinearGradient(bx - 40, 0, bx + 40, 0);
    gb.addColorStop(0, 'rgba(255,255,255,0)'); gb.addColorStop(0.5, 'rgba(255,255,255,.45)'); gb.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gb; c.save(); c.rotate(-0.4); c.fillRect(bx - 40, -260, 80, 520); c.restore();
    c.restore();
    c.restore();
    for (let i = 0; i < 7; i++) brilho(c, x + Math.cos(i * 0.9) * 170 * s, y - 30 * s + Math.sin(i * 1.3) * 160 * s, 14 * s + 4, t, i);
  }

  /* ---------- caixões, tesouros e móveis ---------- */
  function caminhoCaixao(c, w, h) {
    c.beginPath(); c.moveTo(0, -h / 2);
    c.bezierCurveTo(w * 0.42, -h / 2, w * 0.5, -h * 0.32, w * 0.5, -h * 0.16);
    c.bezierCurveTo(w * 0.5, h * 0.1, w * 0.34, h * 0.36, w * 0.3, h * 0.46);
    c.quadraticCurveTo(w * 0.28, h / 2, 0, h / 2);
    c.quadraticCurveTo(-w * 0.28, h / 2, -w * 0.3, h * 0.46);
    c.bezierCurveTo(-w * 0.34, h * 0.36, -w * 0.5, h * 0.1, -w * 0.5, -h * 0.16);
    c.bezierCurveTo(-w * 0.5, -h * 0.32, -w * 0.42, -h / 2, 0, -h / 2);
    c.closePath();
  }
  function caixao(c, x, y, w, h, cor, risca) {
    c.save(); c.translate(x, y);
    caminhoCaixao(c, w, h); c.fillStyle = cor; c.fill();
    c.strokeStyle = 'rgba(120,70,10,.5)'; c.lineWidth = 2; c.stroke();
    c.save(); caminhoCaixao(c, w, h); c.clip();
    // penas no corpo
    c.strokeStyle = risca || '#1d4e89'; c.lineWidth = Math.max(1.5, w * 0.025);
    for (let yy = -h * 0.02; yy < h / 2; yy += h * 0.06) {
      c.beginPath(); c.moveTo(-w / 2, yy); c.lineTo(0, yy + h * 0.03); c.lineTo(w / 2, yy); c.stroke();
    }
    // pano da cabeça às riscas
    c.fillStyle = risca || '#1d4e89';
    for (let yy = -h / 2; yy < -h * 0.12; yy += h * 0.05) c.fillRect(-w / 2, yy, w, h * 0.022);
    c.restore();
    // cara e colar
    el(c, 0, -h * 0.32, w * 0.2, h * 0.1, '#ffd98a');
    circ(c, -w * 0.07, -h * 0.33, Math.max(1.2, w * 0.025), '#1b1b1b'); circ(c, w * 0.07, -h * 0.33, Math.max(1.2, w * 0.025), '#1b1b1b');
    c.strokeStyle = '#a8741a'; c.lineWidth = Math.max(1, w * 0.015);
    c.beginPath(); c.arc(0, -h * 0.29, w * 0.05, 0.2, Math.PI - 0.2); c.stroke();
    c.beginPath(); c.ellipse(0, -h * 0.17, w * 0.38, h * 0.08, 0, 0, Math.PI); c.fillStyle = '#2a9d8f'; c.fill();
    // braços cruzados com o cajado e o mangual
    c.strokeStyle = '#ffd700'; c.lineWidth = Math.max(2, w * 0.05); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-w * 0.3, -h * 0.02); c.lineTo(w * 0.18, -h * 0.12); c.moveTo(w * 0.3, -h * 0.02); c.lineTo(-w * 0.18, -h * 0.12); c.stroke();
    c.restore();
  }
  function trono(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    caixa(c, -40, -130, 80, 90, 8, '#e8b631');
    caixa(c, -30, -120, 60, 70, 6, '#1d4e89');
    circ(c, 0, -100, 10, '#ffd700');
    c.strokeStyle = '#ffd700'; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, -100); c.lineTo(-24 + i * 16, -56); c.stroke(); }
    caixa(c, -48, -50, 96, 16, 6, '#f2c230');
    // pernas de leão
    c.fillStyle = '#d4a017';
    c.fillRect(-44, -36, 10, 36); c.fillRect(34, -36, 10, 36);
    el(c, -40, -2, 10, 5, '#d4a017'); el(c, 40, -2, 10, 5, '#d4a017');
    // cabeças de leão nos braços
    circ(c, -50, -62, 10, '#f2c230'); circ(c, 50, -62, 10, '#f2c230');
    circ(c, -53, -64, 1.6, '#1b1b1b'); circ(c, 47, -64, 1.6, '#1b1b1b');
    c.restore();
  }
  function bau(c, x, y, w, h, cor) {
    caixa(c, x, y - h, w, h, 6, cor || '#8d5a2b');
    c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + w / 2, y - h - h * 0.45, x + w, y - h); c.closePath(); c.fillStyle = cor || '#8d5a2b'; c.fill();
    c.fillStyle = '#ffd700'; c.fillRect(x, y - h, w, 5); c.fillRect(x, y - 6, w, 6);
    c.fillRect(x + 4, y - h, 5, h); c.fillRect(x + w - 9, y - h, 5, h);
    circ(c, x + w / 2, y - h * 0.55, 6, '#1d4e89');
  }
  function jarro(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-10, -60); c.quadraticCurveTo(-30, -40, -18, 0); c.lineTo(18, 0); c.quadraticCurveTo(30, -40, 10, -60); c.closePath();
    c.fillStyle = '#f5efe0'; c.fill();
    c.strokeStyle = '#d9c9a6'; c.lineWidth = 2; c.stroke();
    caixa(c, -12, -68, 24, 9, 3, '#e8dcc0');
    c.fillStyle = '#2a9d8f'; c.fillRect(-20, -34, 40, 4);
    c.restore();
  }
  function cama(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    caixa(c, -90, -40, 180, 14, 5, '#e8b631');
    c.fillStyle = '#ffffff'; c.fillRect(-84, -44, 168, 5);
    c.fillStyle = '#d4a017';
    c.fillRect(-84, -28, 8, 28); c.fillRect(76, -28, 8, 28);
    // cabeças de vaca às pontas (com chifres em lira)
    for (const sd of [-1, 1]) {
      c.fillStyle = '#e8b631'; c.fillRect(sd * 90 - 4, -90, 8, 50);
      el(c, sd * 90, -96, 13, 16, '#f2c230');
      c.strokeStyle = '#1b1b1b'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(sd * 90 - 10, -108); c.quadraticCurveTo(sd * 90 - 22, -128, sd * 90 - 8, -134); c.stroke();
      c.beginPath(); c.moveTo(sd * 90 + 10, -108); c.quadraticCurveTo(sd * 90 + 22, -128, sd * 90 + 8, -134); c.stroke();
      circ(c, sd * 90 - 5, -98, 1.8, '#1b1b1b'); circ(c, sd * 90 + 5, -98, 1.8, '#1b1b1b');
      c.fillStyle = '#1d4e89'; for (let i = 0; i < 4; i++) circ(c, sd * 90 + (i % 2 ? 4 : -4), -76 + i * 8, 2.4, '#1d4e89');
    }
    c.restore();
  }
  // estátua de guarda: preta e dourada, com cara calma
  function estatua(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    caixa(c, -22, -10, 44, 10, 2, '#3a2a1a');
    pessoa(c, 0, -10, 1.1, { pele: '#2b2b2b', roupa: '#f2c230', cabeca: 'nemes', cinto: '#ffd700', bracoE: 0.15, bracoD: 0.35, colar: '#ffd700', sandalia: '#ffd700' });
    c.restore();
  }
  function sandalias(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    el(c, -10, 0, 8, 18, '#e8b631'); el(c, 10, 0, 8, 18, '#e8b631');
    c.strokeStyle = '#ffd700'; c.lineWidth = 3;
    c.beginPath(); c.arc(-10, -6, 7, Math.PI, TAU); c.arc(10, -6, 7, Math.PI, TAU); c.stroke();
    c.restore();
  }
  function tabuleiroSenet(c, x, y, w, h, t, salta) {
    caixa(c, x - 10, y - 10, w + 20, h + 20, 8, '#8d5a2b');
    const cw = w / 10, ch = h / 3;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) {
      c.fillStyle = (r + k) % 2 ? '#f4d58d' : '#e9c46a';
      c.fillRect(x + k * cw + 1, y + r * ch + 1, cw - 2, ch - 2);
    }
    // casas especiais com sinais
    c.strokeStyle = '#1d4e89'; c.lineWidth = 2;
    for (let k = 5; k < 10; k++) {
      const cx = x + k * cw + cw / 2, cy = y + 2.5 * ch;
      if (k === 6) { c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(cx - 10, cy - 6 + i * 6); c.lineTo(cx + 10, cy - 6 + i * 6); } c.stroke(); }
      if (k === 5) { c.beginPath(); c.arc(cx, cy - 4, 5, 0, TAU); c.moveTo(cx, cy + 1); c.lineTo(cx, cy + 10); c.moveTo(cx - 6, cy + 4); c.lineTo(cx + 6, cy + 4); c.stroke(); }
      if (k > 6) { for (let i = 0; i < k - 6; i++) circ(c, cx - 8 + i * 8, cy, 2.5, '#1d4e89'); }
    }
    // peças: cones do rei e carrinhos da rainha
    function cone(px, py, cor) { poli(c, [px - 9, py + 12, px + 9, py + 12, px + 3, py - 12, px - 3, py - 12], cor); circ(c, px, py - 12, 4, cor); }
    function carrinho(px, py, cor) { caixa(c, px - 9, py - 10, 18, 22, 5, cor); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(px - 9, py, 18, 3); }
    for (let i = 0; i < 4; i++) cone(x + (1 + i * 2) * cw + cw / 2, y + ch / 2, '#1d4e89');
    for (let i = 0; i < 4; i++) carrinho(x + (i * 2) * cw + cw / 2, y + 1.5 * ch, '#f4f1e8');
    // a peça que salta de casa em casa
    const f = t * 1.1, k = Math.floor(f) % 10, salto = Math.abs(Math.sin(f * Math.PI)) * 24;
    if (salta) cone(x + (9 - k) * cw + cw / 2, y + 2.5 * ch - salto, '#e63946');
  }

  /* ---------- as cenas ---------- */
  const cenas = {};

  cenas.capa = function (c, t, W, H) {
    ceu(c, W, '#4a2c6f', '#f4a261', 360);
    estrelas(c, W, 200, 26, t);
    sol(c, 650, 300, 46, t, '#ffb703');
    piramide(c, 130, 380, 260, 170, true);
    piramide(c, 690, 380, 220, 140, true);
    deserto(c, W, H, 370, '#e9c46a', '#d4a24c', 0);
    palmeira(c, 40, 470, 0.9, t); palmeira(c, 770, 480, 0.95, t);
    const sobe = suave(t / 1.5);
    mascara(c, W / 2, 250 + (1 - sobe) * 60 + Math.sin(t * 1.5) * 4, 0.95, t);
    for (let i = 0; i < 14; i++) brilho(c, acaso(i + 7) * W, acaso(i + 30) * 260 + 20, 10, t, i);
  };

  // 1. o Nilo e o deserto
  cenas.nilo = function (c, t, W, H) {
    ceu(c, W, '#8ecae6', '#ffe8b6', 240);
    sol(c, 640, 230 - suave(t / 4) * 150, 34, t);
    nuvem(c, 90, 70, 1); nuvem(c, 360, 50, 0.8);
    piramide(c, 170, 238, 170, 115, true); piramide(c, 290, 238, 110, 72, false);
    deserto(c, W, H, 228, '#f0cf7d', '#e2b864', 0.5);
    // margens verdes com campos
    c.fillStyle = '#7cb342'; c.fillRect(0, 286, W, 40);
    c.fillStyle = '#8bc34a'; for (let i = 0; i < 9; i++) c.fillRect(i * 92, 292, 70, 12);
    nilo(c, W, 322, 84, t);
    c.fillStyle = '#7cb342'; c.fillRect(0, 404, W, 34);
    c.fillStyle = '#e8c172'; c.fillRect(0, 436, W, 64);
    // barcos a navegar
    barco(c, ((t * 38) % 980) - 90, 362, 0.9, t, 1);
    barco(c, W + 90 - ((t * 26 + 420) % 980), 392, 0.75, t, -1);
    palmeira(c, 60, 300, 0.9, t); palmeira(c, 520, 296, 0.8, t); palmeira(c, 730, 304, 0.95, t);
    palmeira(c, 120, 450, 1, t); palmeira(c, 640, 456, 0.9, t);
    // um agricultor a cavar a terra boa
    pessoa(c, 410, 318, 0.45, { bracoD: 1.2 + Math.sin(t * 4) * 0.5, bracoE: 0.9 + Math.sin(t * 4) * 0.5 });
    for (let i = 0; i < 3; i++) passaro(c, ((t * 50 + i * 40) % 900) - 50, 90 + i * 12 + Math.sin(t + i) * 5, 1, t + i);
  };

  // 2. o menino que ficou faraó
  cenas.menino = function (c, t, W, H) {
    ceu(c, W, '#6ec3f4', '#fff1c7', 300);
    // o palácio com bandeiras
    poli(c, [110, 300, 150, 110, 330, 110, 370, 300], '#f1d6a0');
    poli(c, [430, 300, 470, 110, 650, 110, 690, 300], '#f1d6a0');
    c.fillStyle = '#e2bd7a'; c.fillRect(370, 170, 60, 130);
    for (const px of [170, 310, 490, 630]) {
      c.fillStyle = '#8d5a2b'; c.fillRect(px - 2, 40, 4, 80);
      c.beginPath(); c.moveTo(px + 2, 44); c.quadraticCurveTo(px + 20, 40 + Math.sin(t * 5 + px) * 6, px + 34, 50); c.lineTo(px + 2, 62); c.closePath();
      c.fillStyle = px % 3 ? '#e63946' : '#1d4e89'; c.fill();
    }
    c.fillStyle = '#c98b2b'; for (let i = 0; i < 6; i++) c.fillRect(150 + i * 32, 150, 16, 26), c.fillRect(490 + i * 26, 150, 14, 26);
    c.fillStyle = '#e8c172'; c.fillRect(0, 300, W, 200);
    // o estrado
    caixa(c, 300, 390, 200, 30, 6, '#d4a017'); caixa(c, 280, 414, 240, 24, 6, '#c08a14');
    aura(c, 400, 280, 150, 'rgba(255,215,0,.35)');
    const m = pessoa(c, 400, 392, 1.75, { cabeca: 'khepresh', bracoE: 0.9, bracoD: 0.9, colar: '#1d4e89', bob: Math.sin(t * 2) * 1 });
    cajado(c, m.e.x, m.e.y - 6, 1.2); mangual(c, m.d.x, m.d.y - 6, 1.2, t);
    for (let i = 0; i < 5; i++) brilho(c, 400 + Math.cos(i * 1.3 + t) * 70, 200 + Math.sin(i * 1.3 + t) * 40, 10, t, i);
    // o povo contente
    const povo = [[70, 480, '#fbf6e9', true], [150, 470, '#fbf6e9', false], [230, 488, '#f6e3b4', true], [570, 488, '#fbf6e9', false], [650, 472, '#f6e3b4', true], [730, 484, '#fbf6e9', false]];
    povo.forEach(function (p, i) {
      const a = 2.4 + Math.sin(t * 6 + i) * 0.4;
      pessoa(c, p[0], p[1], 0.95, { roupa: p[2], vestido: p[3], bracoE: a, bracoD: a, cabeca: i % 3 === 1 ? 'calvo' : 'peruca', diadema: p[3] });
    });
    // pétalas a cair
    for (let i = 0; i < 18; i++) {
      const px = (acaso(i) * W + Math.sin(t + i) * 20), py = ((acaso(i + 9) * 500 + t * (40 + acaso(i + 3) * 30)) % 540) - 20;
      el(c, px, py, 5, 3, i % 2 ? '#ff8fab' : '#ffd166');
    }
  };

  // 3. os conselheiros Ai e Horemheb
  cenas.conselheiros = function (c, t, W, H) {
    c.fillStyle = '#f2d7a0'; c.fillRect(0, 0, W, H);
    // pinturas na parede
    c.fillStyle = '#1d4e89'; c.fillRect(0, 40, W, 10); c.fillStyle = '#e76f51'; c.fillRect(0, 54, W, 6);
    for (let i = 0; i < 16; i++) { circ(c, 25 + i * 50, 80, 8, i % 2 ? '#2a9d8f' : '#e9c46a'); }
    c.fillStyle = '#c99a5b'; c.fillRect(0, 420, W, 80);
    c.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 10; i++) c.fillRect(i * 90, 420, 3, 80);
    // colunas com capitéis de lótus
    for (const cx of [60, 740]) {
      c.fillStyle = '#e8c88a'; c.fillRect(cx - 24, 130, 48, 290);
      c.fillStyle = '#d6ae66'; for (let i = 0; i < 4; i++) c.fillRect(cx - 24, 170 + i * 60, 48, 6);
      poli(c, [cx - 24, 130, cx - 44, 96, cx + 44, 96, cx + 24, 130], '#2a9d8f');
      c.fillStyle = '#e9c46a'; c.fillRect(cx - 46, 88, 92, 10);
    }
    trono(c, 400, 420, 1.5);
    const m = pessoa(c, 400, 430, 1.15, { cabeca: 'khepresh', bracoE: 0.7, bracoD: 0.7, bob: Math.sin(t * 2.4) * 1.5 });
    cajado(c, m.e.x, m.e.y - 4, 0.8);
    // Ai, mais velho, de túnica comprida, com um rolo de papiro
    const ai = pessoa(c, 210, 440, 1.6, { cabeca: 'grisalho', vestido: true, roupa: '#ffffff', pele: '#9a6236', bracoD: 1.3, bracoE: 0.2, colar: '#e9c46a' });
    caixa(c, ai.d.x - 4, ai.d.y - 22, 10, 30, 4, '#f4e4b8');
    // Horemheb, o general, com a lança
    const ho = pessoa(c, 590, 440, 1.65, { cabeca: 'faixa', roupa: '#f5efe0', pele: '#93582f', bracoE: 0.9, bracoD: 0.25, colar: '#c0392b' });
    c.strokeStyle = '#6b4220'; c.lineWidth = 5; c.beginPath(); c.moveTo(ho.e.x, ho.e.y + 60); c.lineTo(ho.e.x, ho.e.y - 120); c.stroke();
    poli(c, [ho.e.x - 7, ho.e.y - 118, ho.e.x + 7, ho.e.y - 118, ho.e.x, ho.e.y - 138], '#b0b7bf');
    // conversam à vez
    const vez = Math.floor(t / 2.2) % 2;
    balao(c, vez ? 610 : 200, 240, vez ? 'Assim, majestade!' : 'Vamos ajudar-te!', 20, suave((t % 2.2) * 3));
  };

  // 4. a rainha e a biga
  cenas.biga = function (c, t, W, H) {
    ceu(c, W, '#7cc6ef', '#fde9b8', 300);
    sol(c, 120, 80, 30, t);
    nuvem(c, 520, 70, 1.1);
    piramide(c, 560, 300, 140, 90, true);
    deserto(c, W, H, 290, '#f0cf7d', '#e5bd6a', 1.2);
    palmeira(c, 720, 340, 1.1, t);
    // a rainha Ankhesenamon a acenar
    pessoa(c, 650, 352, 1.05, { vestido: true, roupa: '#ffffff', cabeca: 'peruca', diadema: true, bracoD: 2.6 + Math.sin(t * 5) * 0.35, bracoE: 0.3, colar: '#e76f51', cinto: '#e63946' });
    // caminho
    c.fillStyle = '#d9a956'; c.fillRect(0, 420, W, 40);
    const x = ((350 + t * 95) % 1300) - 300;
    // pó atrás das rodas
    for (let i = 0; i < 6; i++) {
      const k = (t * 3 + i / 6) % 1;
      circ(c, x - 40 - k * 120, 440 - k * 20, 6 + k * 18, 'rgba(240,220,170,' + (0.7 - k * 0.7) + ')');
    }
    biga(c, x, 446, 1, t);
  };

  // 5. o jogo do senet
  cenas.senet = function (c, t, W, H) {
    c.fillStyle = '#f6dfae'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2a9d8f'; c.fillRect(0, 30, W, 12); c.fillStyle = '#e9c46a'; c.fillRect(0, 46, W, 8);
    for (let i = 0; i < 9; i++) { poli(c, [i * 90 + 20, 120, i * 90 + 45, 70, i * 90 + 70, 120], i % 2 ? '#e76f51' : '#1d4e89'); }
    // o rei e a rainha sentados atrás da mesa
    pessoa(c, 210, 420, 1.7, { cabeca: 'nemes', bracoD: 1.4, bracoE: 0.6, bob: Math.sin(t * 2) });
    pessoa(c, 590, 420, 1.7, { cabeca: 'peruca', diadema: true, vestido: true, bracoE: 1.4, bracoD: 0.6, colar: '#e76f51', bob: Math.sin(t * 2 + 1) });
    // a mesa e o tabuleiro
    caixa(c, 150, 330, 500, 24, 6, '#8d5a2b');
    c.fillStyle = '#6b4220'; c.fillRect(180, 354, 14, 146); c.fillRect(606, 354, 14, 146);
    tabuleiroSenet(c, 190, 214, 420, 112, t, true);
    // os paus de atirar (como dados)
    for (let i = 0; i < 4; i++) {
      const a = Math.sin(t * 3 + i) * 0.3;
      c.save(); c.translate(330 + i * 40, 346); c.rotate(a);
      caixa(c, -14, -3, 28, 6, 3, i % 2 ? '#f4f1e8' : '#3b2f25'); c.restore();
    }
    brilho(c, 400, 200, 16, t, 1);
  };

  // 6. foi rei pouco tempo (pôr do sol calmo)
  cenas.partiu = function (c, t, W, H) {
    ceu(c, W, '#5b3b8c', '#ffb36b', 330);
    estrelas(c, W, 120, 14, t);
    sol(c, 560, 250 + Math.min(t, 8) * 4, 52, t * 0.3, '#ff9f45');
    // montanhas do lado do poente
    poli(c, [0, 330, 120, 250, 230, 300, 360, 230, 480, 310, 620, 240, 800, 320, 800, 340, 0, 340], '#a0624a');
    nilo(c, W, 330, 120, t * 0.5);
    // reflexo do sol na água
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,200,120,' + (0.5 - i * 0.07) + ')'; c.fillRect(530 - i * 3 + Math.sin(t * 2 + i) * 6, 340 + i * 16, 60 + i * 6, 5); }
    c.fillStyle = '#6a8f3a'; c.fillRect(0, 446, W, 54);
    barco(c, 120 + Math.min(t * 22, 260), 400, 1.2, t * 0.5, 1, true);
    for (let i = 0; i < 4; i++) brilho(c, 120 + Math.min(t * 22, 260) + (i - 1.5) * 20, 340 - i * 6, 8, t, i);
    palmeira(c, 60, 470, 1.1, t * 0.5); palmeira(c, 740, 480, 1.2, t * 0.5);
    for (let i = 0; i < 3; i++) passaro(c, 300 + i * 50 + t * 12, 150 + i * 10, 1.1, t * 0.6 + i);
  };

  // 7. a múmia: ligaduras de linho, para guardar para sempre
  cenas.mumia = function (c, t, W, H) {
    c.fillStyle = '#e9cf98'; c.fillRect(0, 0, W, H);
    // a porta aberta para o céu estrelado
    caixa(c, 520, 40, 220, 300, 10, '#1b2a55');
    estrelasEm(c, 520, 40, 220, 300, t);
    c.strokeStyle = '#c99a5b'; c.lineWidth = 12; G.gfx.rr(c, 520, 40, 220, 300, 10); c.stroke();
    // a lua
    circ(c, 680, 100, 26, '#fff6d5'); circ(c, 692, 92, 24, '#1b2a55');
    c.fillStyle = '#c99a5b'; c.fillRect(0, 380, W, 120);
    // a cama de leão com o caixão deitado, calmo e dourado
    cama(c, 300, 400, 1.6);
    c.save(); c.translate(300, 312); c.rotate(-Math.PI / 2);
    caixao(c, 0, 0, 70, 250, '#f2c230', '#1d4e89');
    c.restore();
    aura(c, 300, 300, 170, 'rgba(255,215,0,.25)');
    // rolos de linho e a fita a desenrolar
    const des = 40 + suave(t / 3) * 180;
    c.fillStyle = '#fffdf5'; c.fillRect(470, 440, des, 14);
    circ(c, 470, 447, 16, '#fbf6e9'); circ(c, 470, 447, 6, '#e6dcc6');
    circ(c, 110, 458, 16, '#fbf6e9'); circ(c, 110, 458, 6, '#e6dcc6');
    circ(c, 70, 466, 14, '#fbf6e9'); circ(c, 70, 466, 5, '#e6dcc6');
    for (let i = 0; i < 6; i++) brilho(c, 200 + i * 40, 260 + Math.sin(i * 2) * 30, 10, t, i);
  };
  function estrelasEm(c, x, y, w, h, t) {
    for (let i = 0; i < 18; i++) {
      const b = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      circ(c, x + 12 + acaso(i + 3) * (w - 24), y + 12 + acaso(i + 70) * (h - 24), 1.3 + b * 1.5, 'rgba(255,255,230,' + (0.4 + b * 0.6) + ')');
    }
  }

  // 8. o Vale dos Reis: a areia tapa a porta, e o tempo passa
  cenas.vale = function (c, t, W, H) {
    // os dias a passar: o sol cruza o céu depressa, muitas vezes
    const dia = (t / 2.5) % 1;
    ceu(c, W, '#78bfe8', '#fbe3b0', 320);
    sol(c, -40 + dia * 880, 150 - Math.sin(dia * Math.PI) * 110, 26, t);
    // as montanhas, com o pico em forma de pirâmide
    poli(c, [0, 330, 0, 200, 120, 170, 250, 220, 400, 70, 550, 220, 680, 160, 800, 210, 800, 330], '#c98b5a');
    poli(c, [400, 70, 550, 220, 680, 160, 800, 210, 800, 330, 400, 330], '#b37748');
    c.fillStyle = '#e8c172'; c.fillRect(0, 320, W, 180);
    // a porta do túmulo na rocha
    caixa(c, 350, 300, 100, 30, 4, '#a86b3c');
    c.fillStyle = '#3b2412'; c.fillRect(370, 330, 60, 70);
    // a areia vai subindo e tapa a porta
    const tapa = suave(t / 4);
    c.beginPath(); c.moveTo(250, 420);
    c.quadraticCurveTo(400, 420 - tapa * 120, 550, 420);
    c.lineTo(550, 500); c.lineTo(250, 500); c.closePath(); c.fillStyle = '#e8c172'; c.fill();
    c.fillStyle = '#d9b062'; c.fillRect(0, 410, W, 90);
    // cabanas dos trabalhadores, construídas mais tarde por cima
    const ca = cl((t - 4.2) / 1.2, 0, 1);
    if (ca > 0) {
      c.save(); c.globalAlpha = ca;
      for (const hx of [320, 410, 480]) {
        caixa(c, hx, 330, 70, 50, 4, '#c8935a');
        c.fillStyle = '#a8743f'; c.fillRect(hx - 4, 326, 78, 8);
        c.fillStyle = '#5c3a1a'; c.fillRect(hx + 26, 350, 18, 30);
      }
      c.restore();
    }
    // areia a voar com o vento
    c.strokeStyle = 'rgba(255,240,200,.75)'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const x = ((i * 97 + t * 160) % 900) - 50, y = 260 + acaso(i) * 200;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y - 6, x + 40, y); c.stroke();
    }
    caixa(c, 20, 20, 210, 44, 14, 'rgba(255,255,255,.8)');
    texto(c, 'mais de 3000 anos', 125, 43, 22, '#7a3e00');
  };

  // 9. Howard Carter e Lord Carnarvon
  cenas.carter = function (c, t, W, H) {
    ceu(c, W, '#7cc6ef', '#fde9b8', 300);
    poli(c, [0, 290, 0, 160, 160, 120, 300, 180, 520, 90, 700, 170, 800, 140, 800, 290], '#c98b5a');
    c.fillStyle = '#e8c172'; c.fillRect(0, 280, W, 220);
    // tendas
    for (const tx of [90, 690]) { poli(c, [tx - 60, 330, tx, 250, tx + 60, 330], '#fbf6e9'); poli(c, [tx - 12, 330, tx, 290, tx + 12, 330], '#c9b98f'); }
    // trabalhadores com cestos à cabeça, a ir e vir
    for (let i = 0; i < 3; i++) {
      const fase = (t * 0.12 + i / 3) % 1, ida = fase < 0.5, k = ida ? fase * 2 : 2 - fase * 2;
      const px = 170 + k * 460, py = 320 + i * 6;
      pessoa(c, px, py, 0.55, { cabeca: 'turbante', vestido: true, roupa: ['#f4f1e8', '#cfe0f0', '#e8d9c0'][i], bracoE: 2.8, bracoD: 2.8, bob: Math.sin(t * 8 + i) * 1.5, semKohl: true });
      el(c, px, py - 74, 16, 6, '#a8743f');
    }
    // montinho de areia e a pá
    el(c, 640, 470, 120, 40, '#d9b062');
    c.strokeStyle = '#6b4220'; c.lineWidth = 5; c.beginPath(); c.moveTo(680, 420); c.lineTo(720, 350); c.stroke();
    poli(c, [668, 420, 692, 420, 690, 448, 670, 448], '#8a8f96');
    // Carter com o pincel
    const ca = ingles(c, 320, 470, 1.65, { bracoD: 1.2 + Math.sin(t * 5) * 0.25, bracoE: 0.4, bob: Math.sin(t * 2) });
    c.strokeStyle = '#8d5a2b'; c.lineWidth = 4; c.beginPath(); c.moveTo(ca.d.x, ca.d.y); c.lineTo(ca.d.x + 22, ca.d.y - 14); c.stroke();
    el(c, ca.d.x + 26, ca.d.y - 17, 6, 4, '#f4e4b8');
    // Lord Carnarvon, que pagava as escavações, com a bengala
    const lo = ingles(c, 500, 470, 1.7, { casaco: '#2f3b4c', calcas: '#26303d', chapeu: '#7a6a55', laco: '#1d4e89', bigode: false, bracoD: 0.3, bracoE: 0.9 });
    c.strokeStyle = '#3b2412'; c.lineWidth = 4; c.beginPath(); c.moveTo(lo.d.x, lo.d.y); c.lineTo(lo.d.x + 6, 470); c.stroke();
    caixa(c, lo.e.x - 14, lo.e.y - 10, 22, 16, 3, '#f4e4b8');
    balao(c, 320, 130, 'Onde está o túmulo?', 20, suave(t - 1));
  };

  // 10. 1922: o degrau, a escada e a porta selada
  cenas.escada = function (c, t, W, H) {
    ceu(c, W, '#7cc6ef', '#fde9b8', 120);
    // a terra cortada ao meio, como uma fatia de bolo
    const g = c.createLinearGradient(0, 120, 0, H);
    g.addColorStop(0, '#e8c172'); g.addColorStop(1, '#b98a4a');
    c.fillStyle = g; c.fillRect(0, 120, W, H - 120);
    c.strokeStyle = 'rgba(120,80,30,.18)'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 170 + i * 50); c.quadraticCurveTo(400, 160 + i * 50 + 14, W, 170 + i * 50); c.stroke(); }
    const N = 16, n = Math.min(N, Math.floor(t * 3.2) + 1);
    const x0 = 170, y0 = 120, dx = 24, dy = 18.5;
    // o buraco já escavado
    if (n > 0) {
      c.beginPath(); c.moveTo(x0, y0);
      for (let i = 0; i < n; i++) { c.lineTo(x0 + i * dx, y0 + (i + 1) * dy); c.lineTo(x0 + (i + 1) * dx, y0 + (i + 1) * dy); }
      const fx = x0 + n * dx, fy = y0 + n * dy;
      c.lineTo(fx + 50, fy); c.lineTo(fx + 50, y0); c.closePath();
      c.fillStyle = '#7a5530'; c.fill();
      c.fillStyle = '#f0d39a';
      for (let i = 0; i < n; i++) c.fillRect(x0 + i * dx, y0 + (i + 1) * dy - 4, dx + 2, 5);
    }
    // a porta selada lá em baixo
    const pa = cl((n - N + 1) / 1, 0, 1) * suave((t - N / 3.2) / 1);
    if (pa > 0) {
      c.save(); c.globalAlpha = pa;
      const px = x0 + N * dx + 4, py = y0 + N * dy;
      aura(c, px + 24, py - 60, 110, 'rgba(255,215,0,.35)');
      caixa(c, px - 6, py - 130, 60, 130, 4, '#e9dcc0');
      for (let i = 0; i < 6; i++) { el(c, px + 10 + (i % 2) * 28, py - 110 + Math.floor(i / 2) * 36, 10, 14, '#c9b48a'); c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(px + 10 + (i % 2) * 28, py - 110 + Math.floor(i / 2) * 36, 6, 9, 0, 0, TAU); c.stroke(); }
      c.restore();
    }
    // Carter lá em cima a espreitar, com a lanterna
    const ca = ingles(c, 110, 122, 0.95, { bracoD: 1.3 });
    c.strokeStyle = '#3b2412'; c.lineWidth = 2; c.beginPath(); c.moveTo(ca.d.x, ca.d.y); c.lineTo(ca.d.x, ca.d.y + 10); c.stroke();
    caixa(c, ca.d.x - 6, ca.d.y + 10, 12, 16, 3, '#ffd166');
    aura(c, ca.d.x, ca.d.y + 18, 30, 'rgba(255,220,120,.6)');
    pessoa(c, 40, 122, 0.8, { cabeca: 'turbante', vestido: true, roupa: '#f4f1e8', bracoE: 2.8, bracoD: 2.8, semKohl: true });
    el(c, 40, 122 - 108 * 0.8 + 18, 14, 5, '#a8743f');
    caixa(c, 560, 20, 220, 52, 16, 'rgba(255,255,255,.85)');
    texto(c, '1922', 670, 46, 34, '#7a3e00');
    if (n < N) brilho(c, x0 + n * dx, y0 + n * dy, 14, t, n);
  };

  // 11. o buraquinho e a vela: coisas maravilhosas!
  cenas.vela = function (c, t, W, H) {
    c.fillStyle = '#3d2a1c'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#4e3725'; c.fillRect(0, 380, W, 120);
    // a porta com o buraquinho e a luz do ouro a sair
    caixa(c, 470, 60, 220, 320, 6, '#d9cbb0');
    for (let i = 0; i < 6; i++) { c.strokeStyle = '#a8946e'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(510 + (i % 2) * 110, 130 + Math.floor(i / 2) * 80, 14, 20, 0, 0, TAU); c.stroke(); }
    const hx = 540, hy = 200, abre = suave(t / 2.5);
    c.save(); c.translate(hx, hy);
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + (i - 5) * 0.16, l = 40 + abre * (180 + Math.sin(t * 3 + i) * 20);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.05) * l, Math.sin(a - 0.05) * l); c.lineTo(Math.cos(a + 0.05) * l, Math.sin(a + 0.05) * l); c.closePath();
      c.fillStyle = 'rgba(255,210,90,' + (0.18 + abre * 0.22) + ')'; c.fill();
    }
    c.restore();
    aura(c, hx, hy, 40 + abre * 40, 'rgba(255,220,100,.85)');
    circ(c, hx, hy, 10, '#ffd700');
    // Carter a espreitar com a vela
    const ca = ingles(c, 400, 400, 2.1, { bracoD: 1.6, bracoE: 0.3, bob: -2 });
    vela(c, ca.d.x + 6, ca.d.y, 1.1, t);
    // Lord Carnarvon atrás, curioso
    ingles(c, 190, 410, 2, { casaco: '#2f3b4c', calcas: '#26303d', chapeu: '#7a6a55', laco: '#1d4e89', bigode: false, bracoE: 0.3, bracoD: 0.6 });
    balao(c, 190, 150, 'Vês alguma coisa?', 22, suave((t - 1.2) * 2));
    balao(c, 420, 95, 'Sim, coisas maravilhosas!', 24, suave((t - 3.2) * 2));
    for (let i = 0; i < 5; i++) brilho(c, hx - 40 - i * 30, hy - 30 + Math.sin(i * 2) * 40, 9, t, i);
  };

  // 12. a sala do tesouro (a luz vai abrindo)
  cenas.tesouro = function (c, t, W, H) {
    c.fillStyle = '#c9a26a'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#b08a55'; c.fillRect(0, 360, W, 140);
    // coisas por todo o lado
    estatua(c, 70, 380, 1.5); estatua(c, 730, 380, 1.5);
    cama(c, 300, 320, 1.2);
    bau(c, 200, 300, 60, 40, '#8d5a2b'); bau(c, 360, 300, 46, 34, '#f2c230');
    roda(c, 520, 250, 40, 0.3, '#e8b631'); roda(c, 600, 260, 36, 1.1, '#e8b631');
    trono(c, 440, 440, 1.2);
    jarro(c, 200, 470, 1.1); jarro(c, 250, 480, 0.9);
    bau(c, 560, 470, 90, 56, '#f2c230');
    sandalias(c, 340, 468, 1.2);
    // joias
    for (let i = 0; i < 6; i++) circ(c, 640 + (i % 3) * 16, 430 + Math.floor(i / 3) * 12, 6, ['#e63946', '#1d4e89', '#2a9d8f'][i % 3]);
    caixa(c, 620, 438, 70, 10, 4, '#ffd700');
    for (let i = 0; i < 12; i++) brilho(c, 100 + acaso(i + 4) * 600, 150 + acaso(i + 40) * 300, 12, t, i);
    // a escuridão que a lanterna vai abrindo
    const R = 60 + suave(t / 3.5) * 700;
    const g = c.createRadialGradient(400, 330, R * 0.55, 400, 330, R);
    g.addColorStop(0, 'rgba(20,10,0,0)'); g.addColorStop(1, 'rgba(20,10,0,.92)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    caixa(c, 20, 20, 200, 46, 14, 'rgba(255,255,255,.85)');
    texto(c, '5000 objetos!', 120, 44, 26, '#7a3e00');
  };

  // 13. os três caixões e a máscara de ouro
  cenas.mascara = function (c, t, W, H) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2b1d3b'); g.addColorStop(1, '#5b3b2a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // os três caixões, uns dentro dos outros
    const a1 = 1, a2 = suave(t - 1), a3 = suave(t - 2.2);
    aura(c, 170, 260, 200, 'rgba(255,215,0,' + (0.12 + a3 * 0.2) + ')');
    caixao(c, 170, 260, 190, 420, '#c98b2b', '#2a9d8f');
    if (a2 > 0) { c.save(); c.globalAlpha = a2; caixao(c, 170, 260, 150, 340, '#e0a83a', '#c0392b'); c.restore(); }
    if (a3 > 0) { c.save(); c.globalAlpha = a3; caixao(c, 170, 262, 112, 262, '#ffd700', '#1d4e89'); c.restore(); }
    for (let i = 0; i < 3; i++) {
      const al = [a1, a2, a3][i];
      if (al > 0.5) { circ(c, 320, 120 + i * 50, 18, '#fff1c7'); texto(c, String(i + 1), 320, 121 + i * 50, 22, '#7a3e00'); }
    }
    // a máscara de ouro, a brilhar
    mascara(c, 570, 270, 0.92, t);
  };

  // 14. o museu, e uma pergunta ao Isaac
  cenas.museu = function (c, t, W, H) {
    c.fillStyle = '#f3efe6'; c.fillRect(0, 0, W, H);
    // janelão com as pirâmides lá fora
    caixa(c, 30, 30, 300, 200, 8, '#9fd3f2');
    c.save(); G.gfx.rr(c, 30, 30, 300, 200, 8); c.clip();
    sol(c, 270, 80, 18, t);
    c.fillStyle = '#e8c172'; c.fillRect(30, 180, 300, 50);
    piramide(c, 130, 190, 140, 90, true); piramide(c, 240, 190, 100, 64, true);
    c.restore();
    c.strokeStyle = '#c9c2b0'; c.lineWidth = 8; G.gfx.rr(c, 30, 30, 300, 200, 8); c.stroke();
    c.fillStyle = '#c9c2b0'; c.fillRect(176, 30, 8, 200);
    c.fillStyle = '#d8d0bf'; c.fillRect(0, 380, W, 120);
    // a vitrine com a máscara
    caixa(c, 470, 330, 200, 60, 6, '#4a4a4a');
    mascara(c, 570, 220, 0.42, t);
    c.fillStyle = 'rgba(180,220,255,.22)'; c.fillRect(460, 60, 220, 270);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.strokeRect(460, 60, 220, 270);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(480, 90); c.lineTo(520, 60); c.moveTo(480, 130); c.lineTo(560, 70); c.stroke();
    caixa(c, 350, 260, 90, 50, 6, '#2b2118'); texto(c, 'Tutankhamon', 395, 285, 12, '#ffd166');
    // visitantes de todo o lado, a apontar e a sorrir
    const visit = [
      { x: 300, s: 1.6, pele: '#f2c9a5', roupa: '#e76f51', b: 2.3 },
      { x: 400, s: 1.05, pele: '#a8693a', roupa: '#2a9d8f', b: 2.9 + Math.sin(t * 4) * 0.2 },
      { x: 720, s: 1.7, pele: '#7a4a2a', roupa: '#1d4e89', b: 0.4 },
      { x: 120, s: 1.65, pele: '#d9a77c', roupa: '#8ac926', b: 0.3, vestido: true }
    ];
    visit.forEach(function (v, i) {
      pessoa(c, v.x, 480, v.s, { pele: v.pele, roupa: v.roupa, vestido: v.vestido, cabeca: 'peruca', bracoD: v.b, bracoE: 0.3, colar: v.roupa, cinto: v.roupa, sandalia: '#333', semKohl: true, bob: Math.sin(t * 2 + i) });
    });
    // a pergunta ao Isaac, com uma lupa de arqueólogo
    const p = 0.5 + 0.5 * Math.sin(t * 3);
    caixa(c, 20, 250, 260, 70, 18, 'rgba(255,209,102,' + (0.75 + p * 0.25) + ')');
    texto(c, 'E tu, Isaac? 🔍', 150, 285, 26, '#2b2118');
    for (let i = 0; i < 5; i++) brilho(c, 480 + i * 45, 80 + Math.sin(i * 1.7) * 30, 10, t, i);
  };

  G.registaHistoria({
    id: 'tutankamon',
    titulo: 'O Rei Menino do Egito',
    subtitulo: 'A história verdadeira de Tutankhamon',
    ic: '👑',
    cor: '#e9c46a',
    capa: cenas.capa,
    paginas: [
      { texto: 'Há mais de 3000 anos, no Antigo Egito, as pessoas viviam junto ao rio Nilo, porque à volta era tudo deserto. Todos os anos o rio enchia e deixava terra boa para plantar.', cena: cenas.nilo },
      { texto: 'Um dia, um menino com cerca de nove anos tornou-se faraó, que quer dizer rei do Egito. Chamava-se Tutankhamon.', cena: cenas.menino },
      { texto: 'Era muito novo para mandar sozinho. Por isso tinha conselheiros adultos que o ajudavam: o velho Ai e o general Horemheb.', cena: cenas.conselheiros },
      { texto: 'Era casado com a rainha Ankhesenamon. Gostava de andar de biga, um carro puxado por cavalos, e de atirar com arco e flechas.', cena: cenas.biga },
      { texto: 'Também jogava senet, um jogo de tabuleiro com trinta casas. As peças andavam de casa em casa, como nos nossos jogos!', cena: cenas.senet },
      { texto: 'Tutankhamon foi rei pouco tempo. Quando partiu, ainda era muito novo, e os egípcios prepararam-lhe um túmulo cheio de tesouros, como faziam com todos os faraós.', cena: cenas.partiu },
      { texto: 'Os egípcios embrulhavam o corpo em ligaduras de linho, para o guardar para sempre. É isso uma múmia. Acreditavam que havia outra vida depois desta.', cena: cenas.mumia },
      { texto: 'O túmulo ficou no Vale dos Reis, entre montanhas. A areia tapou a porta e, mais tarde, fizeram cabanas por cima. Ficou esquecido mais de 3000 anos!', cena: cenas.vale },
      { texto: 'Muito tempo depois veio Howard Carter, um arqueólogo inglês. Um arqueólogo procura coisas muito antigas. Lord Carnarvon pagava as escavações, e procuraram durante anos.', cena: cenas.carter },
      { texto: 'Em 1922 encontraram um degrau na areia. Depois outro, e outro: era uma escada! Lá em baixo havia uma porta fechada com selos.', cena: cenas.escada },
      { texto: 'Carter fez um buraquinho na porta e espreitou com uma vela. Perguntaram-lhe: «Vês alguma coisa?» E ele disse: «Sim, coisas maravilhosas!»', cena: cenas.vela },
      { texto: 'Lá dentro havia mais de 5000 objetos: carros, camas, estátuas, joias, sandálias, caixas e um trono dourado!', cena: cenas.tesouro },
      { texto: 'Havia três caixões, uns dentro dos outros, e o último era de ouro. E a famosa máscara de ouro, com riscas azuis e uma cobra e um abutre na testa.', cena: cenas.mascara },
      { texto: 'Hoje os tesouros estão num grande museu no Egito, perto das pirâmides. Graças ao rei menino sabemos muito sobre o Antigo Egito. E tu, Isaac, o que gostavas de descobrir?', cena: cenas.museu }
    ]
  });
})();
