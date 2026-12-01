/* HISTÓRIA: A Lagosta-Boxeadora (o "mantis shrimp", também chamado camarão-louva-a-deus).
   Pedido do Isaac (2026-12-01). Factos: vive em mares quentes, nos corais e em tocas; dá um
   dos socos mais rápidos de todos os animais (~80 km/h, em menos tempo do que um piscar de
   olhos); o soco faz uma bolha que rebenta com luz e estalo; parte conchas e até já partiu
   vidro de aquário; olhos em pauzinhos que se mexem sozinhos, com 12 a 16 tipos de células
   de cor (nós temos 3) e veem ultravioleta. Usa as ajudas de G.HX (js/historias/ajudas.js). */
(function () {
  const X = G.HX, TAU = X.TAU;
  const { cl, suave, acaso, circ, el, poli, traco, caixa, texto, ceu, brilho, balao, pum } = X;

  /* A lagosta-boxeadora, de lado a olhar para a direita. x,y = barriga no chão; com s=1
     mede ~170 px. o.soco (0 = braço dobrado, 1 = esticado), o.olhos (fase dos olhos),
     o.dir (-1 olha para a esquerda), o.feliz */
  function lagosta(c, x, y, s, t, o) {
    o = o || {};
    c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
    const ond = Math.sin(t * 3) * 3;
    // leque da cauda
    c.save(); c.translate(-88, -18 + ond * 0.3); c.rotate(Math.sin(t * 2) * 0.08);
    el(c, -14, -10, 18, 9, '#ff7043', -0.5); el(c, -16, 2, 18, 9, '#ffb300', 0); el(c, -14, 14, 18, 9, '#ff7043', 0.5);
    circ(c, -18, -10, 3, '#1e88e5'); circ(c, -20, 2, 3, '#1e88e5'); circ(c, -18, 14, 3, '#1e88e5');
    c.restore();
    // patinhas de nadar a remar
    for (let i = 0; i < 6; i++) {
      const px = -70 + i * 18, a = Math.sin(t * 8 + i * 0.8) * 4;
      traco(c, [px, -6, px - 4 + a, 10], '#ff8a65', 4);
    }
    // corpo aos segmentos, verde e azul
    const segs = ['#2e7d32', '#388e3c', '#43a047', '#4caf50', '#26a69a', '#00897b', '#1e88e5'];
    for (let i = 0; i < 7; i++) {
      const sx = -78 + i * 22, sy = -20 + Math.sin(t * 3 + i * 0.6) * 1.5;
      el(c, sx, sy, 16, 17, segs[i]);
      traco(c, [sx - 10, sy - 10, sx + 10, sy - 12], 'rgba(255,255,255,.35)', 2);
      circ(c, sx, sy + 8, 2.5, '#ffeb3b');
    }
    // cabeça
    el(c, 76, -26, 22, 16, '#1e88e5');
    // antenas com plumas laranja
    c.strokeStyle = '#ff7043'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(92, -32); c.quadraticCurveTo(120, -70 + ond, 150, -60 + ond); c.stroke();
    c.beginPath(); c.moveTo(92, -30); c.quadraticCurveTo(130, -50 - ond, 160, -38 - ond); c.stroke();
    el(c, 100, -44, 10, 5, '#ff7043', -0.6); el(c, 104, -38, 10, 5, '#ffb300', -0.3);
    // olhos em pauzinhos, cada um para o seu lado
    const fo = o.olhos == null ? t : o.olhos;
    [[78, 0], [88, 1.7]].forEach(function (e, i) {
      const a = -1.2 + Math.sin(fo * 1.3 + e[1]) * 0.6;
      const ex = e[0] + Math.cos(a) * 26, ey = -38 + Math.sin(a) * 26;
      traco(c, [e[0], -36, ex, ey], '#26a69a', 5);
      el(c, ex, ey, 9, 7, '#8bc34a', a + Math.PI / 2);
      c.save(); c.translate(ex, ey); c.rotate(a + Math.PI / 2);
      c.fillStyle = '#33691e'; c.fillRect(-9, -1.5, 18, 3);
      c.restore();
      circ(c, ex, ey, 2.5, '#1b1b1b');
    });
    // braço-martelo: dobrado (soco 0) ou esticado (soco 1)
    const sc = cl(o.soco || 0, 0, 1);
    const bx = 70, by = -12;
    const ang = 1.9 - sc * 1.9;
    const mx = bx + Math.cos(ang) * 30, my = by + Math.sin(ang) * 30;
    traco(c, [bx, by, mx, my], '#ff7043', 9);
    const px = mx + Math.cos(ang - 2.4 + sc * 2.4) * 30, py = my + Math.sin(ang - 2.4 + sc * 2.4) * 30;
    traco(c, [mx, my, px, py], '#ff8a65', 8);
    el(c, px, py, 9, 7, '#e53935');
    // carinha simpática
    c.strokeStyle = '#0d47a1'; c.lineWidth = 2;
    c.beginPath(); c.arc(84, -22, 5, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
    return { x: x + px * s * (o.dir || 1), y: y + py * s };
  }

  function fundoMar(c, W, H, t, cor) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, cor || '#4fc3f7'); g.addColorStop(1, '#01579b');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // raios de sol a dançar
    c.save(); c.globalAlpha = 0.12;
    for (let i = 0; i < 6; i++) {
      const x = i * 150 + Math.sin(t * 0.5 + i) * 30;
      poli(c, [x, 0, x + 60, 0, x - 40, H, x - 120, H], '#ffffff');
    }
    c.restore();
    for (let i = 0; i < 12; i++) {
      const k = (t * 0.15 + acaso(i)) % 1;
      circ(c, acaso(i + 30) * W + Math.sin(t + i) * 8, H - k * H, 3 + acaso(i + 4) * 4, 'rgba(255,255,255,.5)');
    }
  }
  function areia(c, W, H, y) {
    c.fillStyle = '#f3dfa2'; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) c.lineTo(x, y + Math.sin(x * 0.02) * 8);
    c.lineTo(W, H); c.closePath(); c.fill();
  }
  function coral(c, x, y, s, cor, t, k) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = cor; c.lineWidth = 9; c.lineCap = 'round';
    const b = Math.sin(t * 1.2 + (k || 0)) * 0.06;
    function ramo(l, a, n) {
      if (n === 0) return;
      c.save(); c.rotate(a + b);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l); c.stroke();
      c.translate(0, -l);
      ramo(l * 0.72, -0.45, n - 1); ramo(l * 0.72, 0.45, n - 1);
      c.restore();
    }
    ramo(40, 0, 4);
    c.restore();
  }
  function anemona(c, x, y, s, cor, t) {
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.25 + Math.sin(t * 2 + i) * 0.1;
      traco(c, [x, y, x + Math.cos(a) * 40 * s, y + Math.sin(a) * 40 * s], cor, 7 * s);
    }
    el(c, x, y + 4, 22 * s, 10 * s, '#8e24aa');
  }
  function peixe(c, x, y, s, cor, dir) {
    c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
    poli(c, [-22, 0, -36, -12, -36, 12], cor);
    el(c, 0, 0, 24, 14, cor);
    circ(c, 12, -3, 3.5, '#ffffff'); circ(c, 13, -3, 2, '#1b1b1b');
    c.restore();
  }
  function concha(c, x, y, s, partida, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (!partida) {
      c.beginPath();
      for (let a = 0; a < 12; a += 0.2) { const r = 3 + a * 2.2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85); }
      c.fillStyle = '#d7a86e'; c.fill(); c.strokeStyle = '#8d6e63'; c.lineWidth = 2; c.stroke();
    } else {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU, d = 10 + cl(t, 0, 1) * 30;
        poli(c, [Math.cos(a) * d - 8, Math.sin(a) * d - 6, Math.cos(a) * d + 8, Math.sin(a) * d - 4, Math.cos(a) * d, Math.sin(a) * d + 8], '#d7a86e');
      }
    }
    c.restore();
  }

  const cenas = {};

  cenas.capa = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#29b6f6');
    areia(c, W, H, 420);
    coral(c, 90, 440, 1.3, '#ff7aa2', t, 1); coral(c, 720, 440, 1.2, '#ffb74d', t, 2);
    anemona(c, 640, 440, 1.2, '#ff8a65', t);
    lagosta(c, 380, 360 + Math.sin(t * 1.5) * 8, 1.9, t, { soco: Math.max(0, Math.sin(t * 2)) > 0.9 ? 1 : 0 });
    for (let i = 0; i < 10; i++) brilho(c, acaso(i + 2) * W, acaso(i + 9) * 250 + 20, 10, t, i);
  };

  // 1. no fundo do mar quente, entre corais
  cenas.corais = function (c, t, W, H) {
    fundoMar(c, W, H, t);
    areia(c, W, H, 400);
    const cores = ['#ff7aa2', '#ffb74d', '#ba68c8', '#4dd0e1', '#ff8a65'];
    for (let i = 0; i < 7; i++) coral(c, 40 + i * 120, 420 + (i % 2) * 20, 0.8 + acaso(i) * 0.6, cores[i % 5], t, i);
    peixe(c, ((t * 50) % 1000) - 100, 120, 1, '#ffeb3b', 1);
    peixe(c, 900 - ((t * 35) % 1000), 200, 0.8, '#ff7043', -1);
    peixe(c, ((t * 40 + 400) % 1000) - 100, 80, 0.7, '#7e57c2', 1);
    lagosta(c, 420, 380, 1.1, t, {});
  };

  // 2. não é bem lagosta nem camarão; do tamanho de uma banana
  cenas.nome = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#81d4fa');
    areia(c, W, H, 420);
    lagosta(c, 400, 280, 1.3, t, {});
    // uma banana para comparar o tamanho
    c.save(); c.translate(400, 400); c.rotate(0.05);
    c.beginPath(); c.moveTo(-110, -10); c.quadraticCurveTo(0, 40, 110, -10); c.quadraticCurveTo(0, 18, -110, -10);
    c.fillStyle = '#ffe14d'; c.fill(); c.strokeStyle = '#c9a400'; c.lineWidth = 2; c.stroke();
    c.restore();
    texto(c, '🦞?', 120, 120, 50, '#000'); texto(c, '🦐?', 680, 120, 50, '#000');
    const p = 0.5 + 0.5 * Math.sin(t * 3);
    c.save(); c.globalAlpha = 0.6 + p * 0.4;
    texto(c, 'nem uma, nem outro!', 400, 60, 30, '#ffffff');
    c.restore();
  };

  // 3. muitas cores, como pintada com lápis
  cenas.cores = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#b3e5fc');
    const lap = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];
    lap.forEach(function (cor, i) {
      c.save(); c.translate(80 + i * 128, 420); c.rotate(-0.3 + Math.sin(t * 2 + i) * 0.08);
      caixa(c, -10, -90, 20, 90, 3, cor);
      poli(c, [-10, -90, 10, -90, 0, -112], '#f3dfa2'); poli(c, [-3, -105, 3, -105, 0, -112], cor);
      c.restore();
    });
    lagosta(c, 400, 250, 1.6, t, {});
    for (let i = 0; i < 8; i++) brilho(c, 200 + i * 55, 140 + Math.sin(i * 1.3) * 40, 9, t, i, lap[i % 6]);
  };

  // 4. a toca na areia e os olhos a espreitar
  cenas.toca = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#4fc3f7');
    areia(c, W, H, 300);
    // rochas e a entrada da toca
    el(c, 400, 330, 210, 70, '#8d8d8d'); el(c, 400, 315, 190, 50, '#9e9e9e');
    el(c, 400, 360, 90, 40, '#3e2723');
    const sai = suave((Math.sin(t * 0.9) + 1) / 2);
    c.save(); c.beginPath(); c.rect(0, 0, W, 360 + 30); c.clip();
    // só a cabeça e os olhos aparecem
    lagosta(c, 330 + sai * 50, 410 - sai * 30, 1.1, t, {});
    c.restore();
    el(c, 400, 392, 120, 18, '#f3dfa2');
    coral(c, 120, 330, 1, '#ff7aa2', t, 3); coral(c, 690, 330, 1.1, '#ba68c8', t, 4);
    peixe(c, 640, 140 + Math.sin(t) * 10, 0.9, '#ffca28', -1);
  };

  // 5. os braços-martelo
  cenas.martelos = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#4dd0e1');
    areia(c, W, H, 420);
    const p = lagosta(c, 330, 330, 2.2, t, { soco: 0 });
    // lupa sobre o braço dobrado
    c.strokeStyle = '#5d4037'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p.x + 60, p.y + 60); c.lineTo(p.x + 110, p.y + 120); c.stroke();
    c.beginPath(); c.arc(p.x, p.y, 70, 0, TAU); c.strokeStyle = '#ffd166'; c.lineWidth = 8; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.15)'; c.fill();
    texto(c, '🔨', 660, 110 + Math.sin(t * 3) * 6, 56, '#000');
  };

  // 6. o soco mais rápido: mais depressa do que piscar os olhos
  cenas.soco = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#4fc3f7');
    areia(c, W, H, 420);
    const ciclo = t % 2.2, socoAgora = ciclo > 1.4 && ciclo < 1.6;
    const p = lagosta(c, 260, 330, 1.8, t, { soco: socoAgora ? 1 : 0 });
    // riscas de velocidade e o PUM
    if (socoAgora || (ciclo > 1.4 && ciclo < 1.9)) {
      for (let i = 0; i < 5; i++) traco(c, [p.x - 80, p.y - 30 + i * 15, p.x - 20, p.y - 30 + i * 15], 'rgba(255,255,255,.8)', 4);
      pum(c, p.x + 60, p.y, 70, 'PUM!', '#ffd166', t, 0);
    }
    // um olho a piscar, para comparar
    const pis = ciclo > 1.3 && ciclo < 1.8 ? 0.15 : 1;
    el(c, 640, 120, 60, 36 * pis, '#ffffff');
    if (pis > 0.5) { circ(c, 640, 120, 20, '#6d4c41'); circ(c, 640, 120, 9, '#1b1b1b'); }
    c.strokeStyle = '#2b2118'; c.lineWidth = 3; c.beginPath(); c.ellipse(640, 120, 60, 36 * pis + 0.1, 0, 0, TAU); c.stroke();
    texto(c, '🚗 80 km/h', 640, 210, 30, '#ffffff');
  };

  // 7. a bolha que rebenta com luz e estalo
  cenas.bolha = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#0288d1');
    areia(c, W, H, 430);
    const ciclo = t % 2.5;
    const p = lagosta(c, 250, 340, 1.6, t, { soco: ciclo > 0.5 ? 1 : 0 });
    const bx = p.x + 50, by = p.y;
    if (ciclo > 0.5 && ciclo < 1.4) {
      const r = (ciclo - 0.5) * 60;
      c.beginPath(); c.arc(bx, by, r, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke();
      c.fillStyle = 'rgba(200,240,255,.25)'; c.fill();
      el(c, bx - r * 0.3, by - r * 0.4, r * 0.25, r * 0.12, 'rgba(255,255,255,.7)');
    } else if (ciclo >= 1.4 && ciclo < 2.1) {
      const k = (ciclo - 1.4) / 0.7;
      const g = c.createRadialGradient(bx, by, 2, bx, by, 90);
      g.addColorStop(0, 'rgba(255,255,200,' + (1 - k) + ')'); g.addColorStop(1, 'rgba(255,255,200,0)');
      c.fillStyle = g; c.beginPath(); c.arc(bx, by, 90, 0, TAU); c.fill();
      for (let i = 0; i < 8; i++) brilho(c, bx + Math.cos(i) * 50 * k, by + Math.sin(i) * 50 * k, 12, t, i);
      pum(c, bx + 120, by - 100, 60, 'CRAC!', '#ffffff', t, 1);
    }
    caixa(c, 520, 380, 250, 50, 14, 'rgba(255,255,255,.85)');
    texto(c, '1 soco = 2 golpes', 645, 405, 24, '#2b2118');
  };

  // 8. parte conchas de caracóis e caranguejos
  cenas.conchas = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#4fc3f7');
    areia(c, W, H, 400);
    const ciclo = t % 3;
    const p = lagosta(c, 260, 360, 1.5, t, { soco: ciclo > 1 && ciclo < 1.3 ? 1 : 0 });
    if (ciclo < 1.1) concha(c, p.x + 70, p.y + 10, 1.3, false, 0);
    else { concha(c, p.x + 70, p.y + 10, 1.3, true, (ciclo - 1.1) * 2); pum(c, p.x + 70, p.y - 70, 50, 'TOC!', '#ffd166', t); }
    // o vidro do aquário com uma racha
    caixa(c, 560, 120, 200, 240, 6, 'rgba(200,240,255,.35)');
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; G.gfx.rr(c, 560, 120, 200, 240, 6); c.stroke();
    traco(c, [640, 200, 660, 230, 650, 260, 675, 290], '#ffffff', 2);
    traco(c, [660, 230, 690, 220], '#ffffff', 2);
    texto(c, '😮', 660, 400, 40, '#000');
  };

  // 9. os olhos nos pauzinhos, cada um para o seu lado
  cenas.olhos = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#81d4fa');
    areia(c, W, H, 440);
    // a cabeça muito grande
    c.save(); c.translate(-150, -40); c.scale(1.3, 1.3);
    lagosta(c, 300, 300, 2, t * 1.8, {});
    c.restore();
    peixe(c, 150 + Math.sin(t) * 40, 100, 0.9, '#ffeb3b', 1);
    peixe(c, 700, 420 + Math.sin(t * 1.2) * 15, 0.9, '#ff7043', -1);
    texto(c, '👀', 660, 90, 50, '#000');
  };

  // 10. três cores para nós, doze (ou mais) para ela
  cenas.visao = function (c, t, W, H) {
    c.fillStyle = '#fff8e7'; c.fillRect(0, 0, W, H);
    // o arco-íris "nosso"
    caixa(c, 30, 30, 340, 440, 20, '#ffffff');
    texto(c, 'Nós: 3', 200, 70, 34, '#2b2118');
    ['#e53935', '#43a047', '#1e88e5'].forEach(function (cor, i) { circ(c, 110 + i * 90, 160, 34, cor); });
    X.pessoa(c, 200, 450, 1.7, { roupa: '#f4a261' });
    // o arco-íris "dela"
    caixa(c, 400, 30, 370, 440, 20, '#e0f7fa');
    texto(c, 'Ela: 12 ou mais!', 585, 70, 30, '#2b2118');
    const cores = ['#b71c1c', '#e53935', '#fb8c00', '#fdd835', '#c0ca33', '#43a047', '#00897b', '#00acc1', '#1e88e5', '#3949ab', '#8e24aa', '#d81b60'];
    cores.forEach(function (cor, i) {
      const a = i / 12 * TAU + t * 0.4;
      circ(c, 585 + Math.cos(a) * 110, 210 + Math.sin(a) * 80, 18, cor);
    });
    // o ultravioleta, uma cor que não conseguimos ver: um brilho misterioso
    const g = c.createRadialGradient(585, 210, 2, 585, 210, 55);
    g.addColorStop(0, 'rgba(230,200,255,' + (0.6 + 0.4 * Math.sin(t * 3)) + ')'); g.addColorStop(1, 'rgba(160,80,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(585, 210, 55, 0, TAU); c.fill();
    texto(c, '?', 585, 212, 40, '#6a1b9a');
    lagosta(c, 600, 420, 0.95, t, {});
  };

  // 11. cientistas estudam os olhos e a carapaça
  cenas.ciencia = function (c, t, W, H) {
    c.fillStyle = '#eef6f8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#cfd8dc'; c.fillRect(0, 400, W, 100);
    // aquário com a lagosta
    caixa(c, 60, 180, 320, 220, 10, '#4fc3f7');
    c.save(); G.gfx.rr(c, 60, 180, 320, 220, 10); c.clip();
    areia(c, 800, 420, 370);
    lagosta(c, 230, 350, 0.9, t, {});
    c.restore();
    c.strokeStyle = '#90a4ae'; c.lineWidth = 6; G.gfx.rr(c, 60, 180, 320, 220, 10); c.stroke();
    X.pessoa(c, 480, 470, 1.5, { bata: true, roupa: '#26a69a', penteado: 'comprido', cabelo: '#3e2723', oculos: '#333', bracoE: 1.1 + Math.sin(t * 2) * 0.1 });
    // câmara e capacete, coisas inspiradas na lagosta
    texto(c, '📷', 640, 200 + Math.sin(t * 2) * 6, 56, '#000');
    texto(c, '⛑️', 720, 300 + Math.sin(t * 2 + 1) * 6, 56, '#000');
    for (let i = 0; i < 4; i++) brilho(c, 600 + i * 40, 130 + i * 30, 9, t, i);
  };

  // 12. que bicho incrível!
  cenas.fim = function (c, t, W, H) {
    fundoMar(c, W, H, t, '#4fc3f7');
    areia(c, W, H, 420);
    const cores = ['#ff7aa2', '#ffb74d', '#ba68c8', '#4dd0e1'];
    for (let i = 0; i < 6; i++) coral(c, 60 + i * 140, 440, 0.9, cores[i % 4], t, i);
    lagosta(c, 400, 320 + Math.sin(t * 2) * 10, 1.5, t, { soco: Math.sin(t * 3) > 0.95 ? 1 : 0 });
    for (let i = 0; i < 14; i++) brilho(c, acaso(i + 40) * W, acaso(i + 70) * 220, 10, t, i, cores[i % 4]);
    caixa(c, 230, 30, 340, 60, 16, 'rgba(255,255,255,.85)');
    texto(c, 'E tu, Isaac? 🌈', 400, 60, 28, '#2b2118');
  };

  G.registaHistoria({
    id: 'lagosta',
    titulo: 'A Lagosta-Boxeadora',
    subtitulo: 'O soco mais rápido e os olhos mais espantosos do mar',
    ic: '🦐',
    cor: '#4cc3c9',
    capa: cenas.capa,
    paginas: [
      { texto: 'No fundo do mar quente, entre os corais, vive um bicho pequenino e cheio de cores. Chama-se lagosta-boxeadora.', cena: cenas.corais },
      { texto: 'Também lhe chamam camarão-louva-a-deus. Mas não é bem uma lagosta, nem um camarão! É um primo deles, mais ou menos do tamanho de uma banana.', cena: cenas.nome },
      { texto: 'É um dos bichos mais coloridos do mar: verde, azul, vermelho, laranja e amarelo. Parece pintada com lápis de cor!', cena: cenas.cores },
      { texto: 'Vive numa toca, na areia ou nas rochas. Lá de dentro, espreita cá para fora com os seus olhos esquisitos.', cena: cenas.toca },
      { texto: 'À frente tem dois braços dobrados, que parecem martelos. Com eles dá um dos socos mais rápidos de todos os animais!', cena: cenas.martelos },
      { texto: 'O soco vai tão depressa como um carro na estrada, e acaba mais depressa do que tu piscas os olhos. Num instante: PUM!', cena: cenas.soco },
      { texto: 'O soco é tão rápido que faz uma bolhinha na água. Quando a bolha rebenta, faz uma luzinha e um estalo. Um soco, dois golpes!', cena: cenas.bolha },
      { texto: 'Com os martelos, ela parte as conchas duras dos caracóis e dos caranguejos para comer. Algumas até já partiram o vidro de um aquário!', cena: cenas.conchas },
      { texto: 'E agora os olhos! Estão na ponta de pauzinhos, e cada olho mexe-se sozinho, para onde quiser. Um olha para cima e o outro para baixo!', cena: cenas.olhos },
      { texto: 'Nós temos nos olhos três tipos de células para ver as cores. A lagosta-boxeadora tem doze, ou até mais! E vê cores que nós não conseguimos ver.', cena: cenas.visao },
      { texto: 'Os cientistas estudam os olhos dela para inventar câmaras melhores. E estudam os seus martelos fortes para fazer capacetes mais resistentes.', cena: cenas.ciencia },
      { texto: 'Pequenina, colorida, com um soco super rápido e olhos espantosos. Que bicho incrível! E tu, Isaac, que cores gostavas de ver?', cena: cenas.fim }
    ]
  });
})();
