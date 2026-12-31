/* A NAVE DE LEGO (pedido do Isaac por voz, 2026-12-26): "consegues fazer tipo uma nave de Lego?", "da Marvel, com o
   símbolo", "e a nave vai ter uma pessoa de Lego que corre muito rápido". A Marvel tem dono, por isso tudo aqui é
   nosso: a nave leva a estrela com o I do Isaac e o corredor é o ZÁS, um boneco original (turquesa, com óculos
   laranja). Em cada planeta: o Zás corre atrás das peças que fogem, monta-se a nave com a grua e voa-se. No voo,
   uma pancada só solta uma peça, e o Zás sai a correr para a ir buscar. No fim há uma nave cinzenta que se desmonta,
   pede desculpa e fica nossa amiga. Ninguém se magoa e nunca se perde: se a nave se desmontar toda, volta a montar-se. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-nave-lego', VOO = 46, LIMITE = 5;      // com 5 peças a faltar a nave desmonta-se toda (e o Zás volta a montá-la)
  const K = G.kit('navelego', { salta: 'jump', turbo: 'fire', fogo: 'fire', zas: 'horn', larga: 'fire', cor: 'horn', joga: 'fire', segue: 'fire' }, { salta: 0, turbo: 2, fogo: 2, zas: 1, larga: 0, cor: 3, joga: 0, segue: 0 });
  const clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, esc = K.esc;
  const CORES = ['#e63946', '#ffbe0b', '#3a86ff', '#2fbf71', '#fb5607', '#8338ec', '#f1f5f9'], CINZAS = ['#7b8494', '#5b6474', '#98a1b0'];
  /* As peças da nave, numa grelha de pinos (x para a frente, y para cima). b: [x, y, largura, altura, feitio] */
  const P = {
    corpo: { nome: 'O CORPO', cor: 6, b: [[-4, 0, 8, 1], [-3, 1, 6, 1]] },
    cabine: { nome: 'A CABINE', cor: 2, b: [[-0.6, 2, 3, 1.9, 'vidro']] },
    nariz: { nome: 'O NARIZ', cor: 0, b: [[4, 0, 2.2, 1, 'bico'], [3, 1, 1.6, 1, 'bico']] },
    asa: { nome: 'A ASA', cor: 0, b: [[-2.6, -0.6, 4.4, 0.6], [-3.6, -1.2, 3.6, 0.6]] },
    cauda: { nome: 'A CAUDA', cor: 0, b: [[-4, 2, 1.8, 1], [-4.5, 3, 1.4, 1]] },
    motor: { nome: 'O MOTOR', cor: 1, b: [[-5.7, 0, 1.7, 1.5, 'motor']] },
    canhao: { nome: 'O DISPARADOR', cor: 1, b: [[1.8, -0.9, 2, 0.9], [3.8, -0.8, 1.6, 0.5, 'cano']] },
    tanque: { nome: 'O DEPÓSITO', cor: 3, b: [[-2.2, 2, 1.5, 1.1]] },
    antena: { nome: 'A ANTENA', cor: 1, b: [[-1.7, 3.1, 0.3, 1.8, 'pau'], [-1.95, 4.9, 0.8, 0.8, 'bola']] },
    foguetoes: { nome: 'OS FOGUETÕES', cor: 4, b: [[-6.2, -1.7, 2.6, 0.9, 'motor']] },
    escudo: { nome: 'O ESCUDO', cor: 2, b: [[6.3, -0.7, 0.5, 2.6, 'pau']] },
    asa2: { nome: 'A ASA DE BAIXO', cor: 1, b: [[-3, -2, 4.8, 0.6], [-4, -2.6, 3.6, 0.6]] },
    turbo: { nome: 'O TURBO', cor: 5, b: [[-6, 1.6, 2, 1.1, 'motor']] },
    canhao2: { nome: 'O DISPARADOR GRANDE', cor: 0, b: [[-0.4, 3.9, 2.6, 0.7], [2.2, 4, 2.2, 0.5, 'cano']] },
    bandeira: { nome: 'A BANDEIRA', cor: 3, b: [[-4.3, 4, 0.25, 2.4, 'pau'], [-6.1, 5.1, 1.8, 1.2, 'pano']] },
    garra: { nome: 'A GARRA', cor: 4, b: [[6.2, 1.9, 1.7, 0.5, 'cano'], [6.2, -1.3, 1.7, 0.5, 'cano']] },
    supermotor: { nome: 'O SUPER MOTOR', cor: 1, b: [[-8, -0.6, 2.2, 2.8, 'motor']] },
    luzes: { nome: 'AS LUZES', cor: 1, b: [[-2.8, 0.2, 0.6, 0.6, 'bola'], [-1.6, 0.2, 0.6, 0.6, 'bola'], [2.2, 0.2, 0.6, 0.6, 'bola']] }
  };
  const ORDEM = ['supermotor', 'foguetoes', 'motor', 'turbo', 'asa2', 'asa', 'corpo', 'luzes', 'cauda', 'bandeira', 'tanque', 'antena', 'canhao', 'nariz', 'cabine', 'canhao2', 'garra', 'escudo'];
  const MUNDOS = [
    { nome: 'A LUA DE LEGO', ic: '🌙', pecas: ['corpo', 'cabine', 'nariz', 'asa', 'cauda', 'motor'], ceu: ['#0b1238', '#33417e'], chao: ['#c9ced8', '#8f97a6'], pl: '#d7dbe4' },
    { nome: 'O PLANETA DOS DINOS', ic: '🦕', pecas: ['canhao', 'tanque', 'antena', 'foguetoes'], ceu: ['#2a7fb8', '#d9f7c8'], chao: ['#57b85a', '#2f7d3f'], pl: '#57b85a' },
    { nome: 'O PLANETA DE GELO', ic: '❄️', pecas: ['escudo', 'asa2', 'luzes', 'bandeira'], ceu: ['#3f7fd0', '#e8f7ff'], chao: ['#dff3ff', '#8fc4ea'], pl: '#a8dcff' },
    { nome: 'O PLANETA DE LAVA', ic: '🌋', pecas: ['turbo', 'canhao2', 'garra'], ceu: ['#3b0f1f', '#e2571e'], chao: ['#7a3b2e', '#4a1f1c'], pl: '#ff6b35' },
    { nome: 'A ESTRELA CINZENTA', ic: '🌑', pecas: ['supermotor'], ceu: ['#10131f', '#565f78'], chao: ['#7b8494', '#4a5162'], pl: '#8a93a5' }
  ];
  let D, fase, ft, tempo, M, n, feitas, z, c0, m0, v0, vistas, sel;

  function volta() { return Math.floor((n - 1) / MUNDOS.length); }
  function duro() { return Math.min(8, n - 1); }
  function corDe(id) { const k = D.cores[id]; return CORES[k === undefined ? P[id].cor : k]; }
  function guarda() { K.guarda(GUARDA, D); }
  function vai(f) { fase = f; ft = 0; }
  function dizUma(id, txt) { if (!vistas[id]) { vistas[id] = true; K.diz(txt, true); } }

  S.enter = function () {
    const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), cores: g.cores || {} };
    K.reset(); tempo = 0; vistas = {}; sel = D.n; prepara(sel); vai('mapa');
    K.diz('A nave de Lego! Este é o Zás, o boneco de Lego mais rápido de todos!', true);
  };
  S.exit = function () { guarda(); if (G.audio.engineSet) G.audio.engineSet(0); };
  function prepara(q) {
    n = q; const i = (n - 1) % MUNDOS.length; M = MUNDOS[i]; feitas = [];
    for (let k = 0; k < i; k++) feitas = feitas.concat(MUNDOS[k].pecas);
    if (i === 4) { M = Object.assign({}, M, { pecas: ['supermotor', 'asa', 'cauda', 'nariz'] }); feitas = feitas.filter(function (x) { return M.pecas.indexOf(x) < 0; }); }      // na última voltam a soltar-se três
  }

  /* ---------- desenhar com peças ---------- */
  function pinos(c, x, y, w, u, cor) { const k = Math.max(1, Math.round(w)), p = w / k; c.fillStyle = K.tom(cor, 1.18); for (let i = 0; i < k; i++) c.fillRect(x + (i + 0.5) * p * u - u * 0.28, y - u * 0.2, u * 0.56, u * 0.22); }
  function tijolo(c, x, y, w, h, u, cor, feitio, t, aceso) {      // x,y: canto de baixo à esquerda, em ecrã
    const W = w * u, H = h * u, Y = y - H; c.lineWidth = Math.max(1, u * 0.07); c.strokeStyle = 'rgba(10,15,35,.55)'; c.lineJoin = 'round';
    if (feitio === 'vidro') {
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + W * 0.08, Y + H * 0.2); c.quadraticCurveTo(x + W * 0.3, Y, x + W * 0.55, Y); c.quadraticCurveTo(x + W * 0.95, Y + H * 0.15, x + W, y); c.closePath(); c.fillStyle = 'rgba(160,225,255,.55)'; c.fill(); c.strokeStyle = cor; c.lineWidth = u * 0.16; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = u * 0.12; c.beginPath(); c.moveTo(x + W * 0.62, Y + H * 0.2); c.lineTo(x + W * 0.8, Y + H * 0.5); c.stroke(); return;
    }
    if (feitio === 'bola') { K.circ(c, x + W / 2, Y + H / 2, W / 2, Math.sin((t || 0) * 5 + x * 0.05) > 0 ? K.tom(cor, 1.5) : cor, 'rgba(10,15,35,.5)', Math.max(1, u * 0.06)); return; }
    if (feitio === 'pano') { c.beginPath(); c.moveTo(x + W, Y); for (let i = 0; i <= 6; i++) c.lineTo(x + W * (1 - i / 6), Y + Math.sin((t || 0) * 6 + i) * u * 0.12 * i / 3); for (let i = 6; i >= 0; i--) c.lineTo(x + W * (1 - i / 6), y + Math.sin((t || 0) * 6 + i) * u * 0.12 * i / 3); c.closePath(); c.fillStyle = cor; c.fill(); c.stroke(); K.emoji(c, '⭐', x + W * 0.5, Y + H * 0.5, u * 0.8); return; }
    if (feitio === 'motor') {
      if (aceso) { const f = W * (0.9 + 0.35 * Math.sin((t || 0) * 40 + y)) * aceso; K.poli(c, [[x, Y + H * 0.1], [x - f, Y + H * 0.5], [x, Y + H * 0.9]], '#ff8c1a'); K.poli(c, [[x, Y + H * 0.28], [x - f * 0.55, Y + H * 0.5], [x, Y + H * 0.72]], '#fff3b0'); }
      K.poli(c, [[x, Y], [x + W * 0.35, Y + H * 0.14], [x + W, Y + H * 0.14], [x + W, y - H * 0.14], [x + W * 0.35, y - H * 0.14], [x, y]], cor, 'rgba(10,15,35,.55)', Math.max(1, u * 0.07)); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + W * 0.4, Y + H * 0.14, W * 0.12, H * 0.72); return;
    }
    if (feitio === 'cano') { K.caixa(c, x, Y, W, H, H * 0.3, cor, 'rgba(10,15,35,.55)', Math.max(1, u * 0.07)); K.caixa(c, x + W - u * 0.35, Y - H * 0.15, u * 0.35, H * 1.3, 2, K.tom(cor, 0.7)); return; }
    if (feitio === 'pau') { K.caixa(c, x, Y, W, H, u * 0.12, cor, 'rgba(10,15,35,.5)', Math.max(1, u * 0.06)); return; }
    if (feitio === 'bico') { K.poli(c, [[x, Y], [x + W * 0.35, Y], [x + W, y - H * 0.35], [x + W, y], [x, y]], cor, 'rgba(10,15,35,.55)', Math.max(1, u * 0.07)); K.poli(c, [[x + W * 0.35, Y], [x + W, y - H * 0.35], [x + W * 0.8, y - H * 0.35], [x + W * 0.25, Y + H * 0.1]], K.tom(cor, 1.35)); return; }
    pinos(c, x, Y, w, u, cor); c.fillStyle = cor; c.fillRect(x, Y, W, H); c.fillStyle = K.tom(cor, 1.25); c.fillRect(x, Y, W, H * 0.16); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y - H * 0.18, W, H * 0.18); c.strokeRect(x, Y, W, H);
  }
  function caixaDe(id) { let a = 99, b = 99, d = -99, e = -99; P[id].b.forEach(function (q) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0] + q[2]); e = Math.max(e, q[1] + q[3]); }); return { x: (a + d) / 2, y: (b + e) / 2, w: d - a, h: e - b }; }
  const MEIO = {}; Object.keys(P).forEach(function (id) { MEIO[id] = caixaDe(id); });
  function peca(c, id, x, y, u, t, aceso, cor) { for (const q of P[id].b) tijolo(c, x + q[0] * u, y - q[1] * u, q[2], q[3], u, cor || corDe(id), q[4], t, aceso); }
  function pecaSolta(c, id, x, y, u, a, t) { const m = MEIO[id]; c.save(); c.translate(x, y); c.rotate(a || 0); peca(c, id, -m.x * u, m.y * u, u, t, 0); c.restore(); }
  function estrela(c, x, y, r) {      // o símbolo só nosso: a estrela com o I do Isaac
    const l = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.55 : r; l.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
    K.poli(c, l, '#ffd60a', '#b8860b', Math.max(1, r * 0.1)); c.fillStyle = '#1d3557'; c.fillRect(x - r * 0.1, y - r * 0.38, r * 0.2, r * 0.74); c.fillRect(x - r * 0.24, y - r * 0.38, r * 0.48, r * 0.13); c.fillRect(x - r * 0.24, y + r * 0.23, r * 0.48, r * 0.13);
  }
  function nave(c, x, y, u, l, t, aceso, cor) {
    for (const id of ORDEM) {
      if (l.indexOf(id) < 0) continue;
      if (id === 'cabine' && !cor) { cabeca(c, x + 1.15 * u, y - 2.65 * u, u * 0.62, '#ffd23f', '#6b3e1d'); }
      peca(c, id, x, y, u, t, aceso, cor && cor(id)); if (id === 'corpo' && !cor) estrela(c, x + 0.4 * u, y - 1 * u, u * 0.82);
    }
  }
  function cabeca(c, x, y, r, pele, cabelo) {
    K.caixa(c, x - r, y - r * 0.95, r * 2, r * 1.9, r * 0.5, pele, 'rgba(10,15,35,.5)', Math.max(1, r * 0.12)); K.caixa(c, x - r * 1.12, y - r * 1.35, r * 2.24, r * 0.85, r * 0.42, cabelo);
    K.circ(c, x + r * 0.1, y, r * 0.15, '#111'); K.circ(c, x + r * 0.65, y, r * 0.15, '#111'); c.strokeStyle = '#111'; c.lineWidth = Math.max(1, r * 0.12); c.beginPath(); c.arc(x + r * 0.38, y + r * 0.3, r * 0.35, 0.2, Math.PI - 0.2); c.stroke();
  }
  /* O Zás: s = altura/60. v 0..1 é a velocidade (inclina-se e as pernas viram um remoinho) */
  function zas(c, x, y, s, fz, v, f, t, ar) {
    c.save(); c.translate(x, y); c.scale(s * (f || 1), s); c.rotate(v * 0.32);
    if (v > 0.75) { c.globalAlpha = 0.55; for (let i = 0; i < 3; i++) { c.strokeStyle = ['#2ec4b6', '#ffffff', '#ff9f1c'][i]; c.lineWidth = 4; c.beginPath(); c.arc(0, -11, 13 - i * 3, fz * 3 + i * 2, fz * 3 + i * 2 + 4); c.stroke(); } c.globalAlpha = 1; }
    else [0, Math.PI].forEach(function (d, i) { const a = ar ? (i ? 0.7 : -0.6) : Math.sin(fz + d) * (0.15 + v * 1.1) * (v > 0.02 ? 1 : 0); c.save(); c.translate(i ? 4 : -4, -22); c.rotate(a); K.caixa(c, -5, 0, 10, 18, 2, i ? '#0f766e' : '#14907f', '#0a3d38', 1.2); K.caixa(c, -5, 16, 14, 7, 2, '#ff9f1c', '#8a4b00', 1.2); c.restore(); });
    const b = ar ? -2.2 : v > 0.02 ? Math.sin(fz) * (0.5 + v) : Math.sin(t * 2) * 0.1;
    c.save(); c.translate(-9, -40); c.rotate(-b + (v > 0.75 ? 1.1 : 0)); K.caixa(c, -4, 0, 8, 15, 3, '#14907f', '#0a3d38', 1.2); K.circ(c, 0, 17, 4.4, '#ffd23f', '#8a6b00', 1.2); c.restore();
    K.poli(c, [[-10, -43], [10, -43], [12, -21], [-12, -21]], '#2ec4b6', '#0a3d38', 1.5); K.poli(c, [[-4, -43], [3, -43], [-1, -33], [6, -33], [-5, -21], [-1, -30], [-8, -30]], '#fff');      // o raio branco do Zás
    K.caixa(c, -12, -24, 24, 4, 1, '#ff9f1c');
    c.save(); c.translate(10, -40); c.rotate(b + (v > 0.75 ? 1.1 : 0)); K.caixa(c, -4, 0, 8, 15, 3, '#2ec4b6', '#0a3d38', 1.2); K.circ(c, 0, 17, 4.4, '#ffd23f', '#8a6b00', 1.2); c.restore();
    K.caixa(c, -9.5, -61, 19, 18, 5, '#ffd23f', '#8a6b00', 1.4); c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(-11, -56); c.lineTo(-18 - v * 8, -62); c.lineTo(-10, -65); c.lineTo(-12 - v * 7, -71); c.lineTo(0, -68); c.lineTo(11, -66); c.lineTo(10, -58); c.closePath(); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 1.2; c.stroke();
    K.caixa(c, -10, -57, 21, 7.5, 3, '#ff7b00', '#7a3b00', 1.2); K.circ(c, 0, -53.3, 2.7, '#fff'); K.circ(c, 7, -53.3, 2.7, '#fff'); K.circ(c, 1, -53.3, 1.3, '#111'); K.circ(c, 8, -53.3, 1.3, '#111');
    c.strokeStyle = '#111'; c.lineWidth = 1.5; c.beginPath(); c.arc(4, -48.5, 3.4, 0.1, Math.PI - 0.1); c.stroke(); c.restore();
  }
  function rasto(c, l, s) { c.lineCap = 'round'; ['#2ec4b6', '#ffffff', '#ff9f1c'].forEach(function (cor, k) { for (let i = 1; i < l.length; i++) { c.globalAlpha = 0.75 * i / l.length; c.strokeStyle = cor; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(l[i - 1].x, l[i - 1].y + (k - 1) * 9 * s); c.lineTo(l[i].x, l[i].y + (k - 1) * 9 * s); c.stroke(); } }); c.globalAlpha = 1; }

  /* ---------- 1. o Zás corre atrás das peças ---------- */
  function comecaCorre() {
    c0 = { x: 0, y: 0, vx: 0, vy: 0, chao: true, forca: 100, i: 0, fz: 0, mus: [], pinos: [], t: 0, tonto: 0, prox: 900, proxP: 300, alvo: null, apanhei: 0, saltos: 0, cola: 0, duplo: true, cansado: false, rasto: [] };
    vai('corre'); novaFuga(700); K.banner('🏃 APANHA AS PEÇAS!', 1900); K.diz('As peças da nave estão a fugir! Corre, Zás! Carrega no turbo!', true);
  }
  function novaFuga(d) { c0.alvo = { id: M.pecas[c0.i], x: c0.x + d, t: 0, y: 0, fuga: 0 }; }
  function atualizaCorre(dt) {
    const q = c0, a = q.alvo; q.t += dt; q.tonto = Math.max(0, q.tonto - dt); q.fz += dt * (8 + q.vx * 0.03);
    if (q.forca <= 0) q.cansado = true; if (q.forca > 28) q.cansado = false;
    const tur = K.segura('turbo') && !q.cansado && q.tonto <= 0; q.tur = tur; if (K.tocou('turbo') && tur) K.sfx('whoosh');
    q.forca = clamp(q.forca + (tur ? -30 : 9) * dt, 0, 100);
    const alvoV = q.tonto > 0 ? 0 : tur ? 900 : 470; q.vx = lerp(q.vx, alvoV, Math.min(1, dt * (alvoV > q.vx ? 5 : 3.5))); q.x += q.vx * dt;
    if (K.tocou('salta') || K.taps.length) { if (q.tonto <= 0 && (q.chao || q.cola > 0)) { q.vy = 860; q.chao = false; q.cola = 0; q.duplo = true; K.sfx('hop'); } else if (q.tonto <= 0 && q.duplo) { q.duplo = false; q.vy = 720; K.sfx('boing'); } }
    q.cola = q.chao ? 0.1 : Math.max(0, q.cola - dt); q.vy -= 2500 * dt; q.y += q.vy * dt;
    if (q.y <= 0) { q.y = 0; q.vy = 0; q.chao = true; }
    // os muros de tijolos e os pinos que dão força
    while (q.prox < q.x + 2600) { const alto = Math.random() < 0.3 + duro() * 0.05; q.mus.push({ x: q.prox, h: alto ? 3 : Math.random() < 0.5 ? 1 : 2, w: Math.random() < 0.25 ? 3 : 2, cor: esc(CORES), ok: false }); q.prox += rnd(540, 900) - duro() * 14; }
    while (q.proxP < q.x + 2400) { const alt = Math.random() < 0.5 ? 26 : 120; for (let i = 0; i < 4; i++) q.pinos.push({ x: q.proxP + i * 46, y: alt + (alt > 60 ? Math.sin(i / 3 * Math.PI) * 34 : 0), cor: esc(CORES), ok: false }); q.proxP += rnd(520, 860); }
    q.mus = q.mus.filter(function (m) { return m.x > q.x - 900; }); q.pinos = q.pinos.filter(function (m) { return !m.ok && m.x > q.x - 900; });
    for (const m of q.mus) if (!m.ok && q.x + 13 > m.x && q.x - 13 < m.x + m.w * 26) {
      if (q.y < m.h * 26 - 8) { m.ok = true; m.partido = true; q.tonto = 0.95; q.vx = 0; K.sfx('desmonta'); G.shake = 0.2; const o = noEcra(q.x, 30); K.explode(o.x, o.y, 26, [m.cor, '#2ec4b6', '#ffd23f', '#ff9f1c'], 320); K.banner(esc(['🧱 PUM! Salta os muros!', '🧱 OPS! Já me montei!', '🧱 Salta mais cedo!']), 900); }
    }
    for (const m of q.pinos) if (Math.abs(m.x - q.x) < 30 && Math.abs(m.y - q.y - 28) < 42) { m.ok = true; q.forca = Math.min(100, q.forca + 8); K.sfx('pop'); }
    // a peça foge em cima de um carrinho de corda, mais devagar do que o Zás sem turbo (o Isaac pediu mais fácil de apanhar), e espera se ele chocar
    if (a) {
      a.t += dt; const lev = Math.min(450, 380 + duro() * 8 + q.i * 3), longe = a.x - q.x; a.x += (q.tonto > 0 || q.vx < 300 ? 0 : longe > 850 ? Math.min(lev, q.vx * 0.5) : lev) * dt; a.y = Math.abs(Math.sin(a.t * 5)) * 16;
      if (a.x - q.x < 80 && q.y < 150) {
        const o = noEcra(a.x, 40); K.explode(o.x, o.y, 30, [corDe(a.id), '#fff', '#ffd60a'], 330); K.sfx('star'); K.sfx('clic'); G.addStars(1); q.apanhei++; q.i++; q.forca = Math.min(100, q.forca + 30);
        K.banner('✅ ' + P[a.id].nome + '!', 1100); q.alvo = null; q.espera = 0.9; if (q.i >= M.pecas.length) { vai('correFim'); K.sfx('tada'); K.chuva(40); K.diz('Tens as peças todas! Vamos montar a nave!', true); }
      }
    } else if (fase === 'corre' && (q.espera -= dt) <= 0) novaFuga(560);
    const o = noEcra(q.x, q.y + 26); q.rasto.push({ wx: q.x, wy: q.y + 26 }); if (q.rasto.length > (q.vx > 600 ? 16 : 5)) q.rasto.shift(); if (q.rasto.length > (q.vx > 600 ? 16 : 5)) q.rasto.shift();
  }
  function deitado() { return G.W > G.H; }
  function chaoY() { return G.H * (deitado() ? 0.66 : 0.58); }
  function zoomC() { return clamp(Math.min(G.W / 900, G.H / 420), 0.55, 1.5); }
  function camX() { return c0.x - G.W * 0.27 / zoomC(); }
  function noEcra(x, y) { return { x: (x - camX()) * zoomC(), y: chaoY() - y * zoomC() }; }
  function fundo(c, W, H, t, cx, hor) {
    const g = c.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, M.ceu[0]); g.addColorStop(1, M.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); const i = (n - 1) % 5;
    if (i !== 1 && i !== 2) for (let k = 0; k < 46; k++) { const x = ((k * 197.3 - cx * 0.03) % W + W) % W, y = (k * 83.7) % (hor * 0.8); c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + k); c.fillStyle = '#ffe98a'; c.fillRect(x, y, 2.4, 2.4); } c.globalAlpha = 1;
    if (i === 0) { K.circ(c, W * 0.8, hor * 0.32, 44 * z, '#3a86ff'); K.circ(c, W * 0.8 - 14 * z, hor * 0.3, 17 * z, '#57b85a'); K.circ(c, W * 0.8 + 18 * z, hor * 0.38, 11 * z, '#57b85a'); }
    // montes feitos de tijolos
    [[0.12, 0.44, 0.75], [0.28, 0.26, 0.95]].forEach(function (q, k) { const passo = 74 * z, a = Math.floor(cx * q[0] / passo); c.fillStyle = K.tom(M.chao[0], k ? 0.78 : 0.6); for (let j = -1; j < W / passo + 2; j++) { const id = a + j, h = Math.round((Math.sin(id * 1.7 + k * 3) + Math.sin(id * 0.63) + 2) * 1.7) + 1, x = id * passo - cx * q[0], al = h * 22 * z * q[2]; c.fillRect(x, hor - al, passo + 1, al); for (let s = 0; s < 3; s++) c.fillRect(x + passo * (0.08 + s * 0.33), hor - al - 5 * z, passo * 0.2, 6 * z); } });
  }
  function soloLego(c, W, H, cx, hor, s) {
    c.fillStyle = M.chao[0]; c.fillRect(0, hor, W, H - hor); c.fillStyle = K.tom(M.chao[0], 1.3); const p = 26 * s; for (let x = -((cx * s) % p) - p; x < W + p; x += p) c.fillRect(x + p * 0.2, hor - 5 * s, p * 0.6, 6 * s);
    c.fillStyle = M.chao[1]; c.fillRect(0, hor + 24 * s, W, H - hor); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2; for (let k = 0; k < 7; k++) { const y = hor + (24 + k * 26) * s; if (y > H) break; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); for (let x = -((cx * s) % (p * 4)) + (k % 2) * p * 2 - p * 4; x < W; x += p * 4) { c.moveTo(x, y); c.lineTo(x, y + 26 * s); } c.stroke(); }
  }
  const DECOR = [['🚩', '🛰️', '🪨'], ['🌴', '🦕', '🌿', '🦖'], ['🐧', '⛄', '🌲'], ['🌋', '🪨', '🔥'], ['⚙️', '📡', '🔩']];
  function desenhaCorre(c, W, H, t, sa) {
    const s = zoomC(), cx = camX(), hor = chaoY(), q = c0; fundo(c, W, H, t, cx * s, hor);
    const de = DECOR[(n - 1) % 5]; for (let k = Math.floor(cx / 430); k < (cx + W / s) / 430 + 1; k++) { const o = noEcra(k * 430 + 90, 0); K.emoji(c, de[((k % de.length) + de.length) % de.length], o.x, hor - 30 * s, 62 * s); }
    soloLego(c, W, H, cx, hor, s);
    for (const m of q.mus) { const o = noEcra(m.x, 0); if (o.x > W + 90 || o.x < -120) continue; if (m.partido) { tijolo(c, o.x + 12 * s, hor, m.w, 1, 26 * s, m.cor); continue; } for (let k = 0; k < m.h; k++) tijolo(c, o.x, hor - k * 26 * s, m.w, 1, 26 * s, k % 2 ? K.tom(m.cor, 0.99).replace(/rgb\((\d+),(\d+),(\d+)\)/, hexa) : m.cor); }
    for (const m of q.pinos) { const o = noEcra(m.x, m.y); K.circ(c, o.x, o.y, 9 * s, m.cor, '#fff', 2); K.circ(c, o.x, o.y - 1.5 * s, 4.5 * s, K.tom(m.cor, 1.4)); }
    if (q.alvo) {
      const a = q.alvo, o = noEcra(a.x, a.y), fora = o.x > W - 60;
      if (!fora) { K.caixa(c, o.x - 34 * s, o.y - 18 * s, 68 * s, 12 * s, 4 * s, '#334155', '#0f172a', 2); [-22, 22].forEach(function (d) { K.circ(c, o.x + d * s, o.y - 6 * s, 8 * s, '#111827', '#cbd5e1', 2); }); const m = MEIO[a.id], u = Math.min(15 * s, 74 * s / m.w, 74 * s / m.h); pecaSolta(c, a.id, o.x, o.y - 20 * s - m.h * u / 2, u, Math.sin(a.t * 9) * 0.05, t); K.emoji(c, '💨', o.x - 52 * s, o.y - 16 * s, 24 * s); }
      else { const y = hor - 120 * s, m = MEIO[a.id], u = Math.min(9, 44 / m.w, 40 / m.h); K.caixa(c, W - sa.r - 118, y - 32, 110, 64, 18, 'rgba(15,23,42,.72)', '#ffd60a', 3); pecaSolta(c, a.id, W - sa.r - 78, y, u, 0, t); K.letra(c, '➡', W - sa.r - 28, y, 26, '#ffd60a'); }
    }
    const r = q.rasto.map(function (e) { return noEcra(e.wx, e.wy); }); if (q.vx > 520 && r.length > 2) rasto(c, r, s);
    const o = noEcra(q.x, q.y); if (q.tonto > 0) { const k = q.tonto / 0.95; c.save(); c.globalAlpha = 1 - k * 0.5; zas(c, o.x, o.y, s * (1 - k * 0.25), 0, 0, 1, t); c.restore(); K.emoji(c, '💫', o.x + Math.sin(t * 9) * 20 * s, o.y - 82 * s, 24 * s); } else zas(c, o.x, o.y, s * 1.12, q.fz, clamp(q.vx / 900, 0, 1), 1, t, !q.chao);
    K.pinta(c);
    const x = sa.l + 10, y = sa.t + 12, l = Math.min(218, W - 150); K.caixa(c, x, y, l, 76, 16, 'rgba(15,23,42,.65)'); K.emoji(c, '🧱', x + 24, y + 23, 24); K.letra(c, q.apanhei + ' / ' + M.pecas.length, x + 46, y + 24, 21, '#fff', l - 60, 'left'); K.emoji(c, '⚡', x + 24, y + 55, 21); K.caixa(c, x + 44, y + 46, l - 58, 18, 9, '#1e293b', '#fff', 2); if (q.forca > 3) K.caixa(c, x + 46, y + 48, Math.max(10, (l - 62) * q.forca / 100), 14, 7, q.cansado ? '#94a3b8' : '#2ec4b6');
    if (fase !== 'corre') return;
    const rb = raio(); K.botao(c, 'salta', sa.l + rb + 20, H - sa.b - rb - 22, rb, '⬆️', { cor: '#90e0ef', nome: 'SALTA' }); K.botao(c, 'turbo', W - sa.r - rb - 20, H - sa.b - rb - 22, rb, '⚡', { cor: '#2ec4b6', nome: 'TURBO', brilha: !q.cansado && q.forca > 45 && !q.tur, apagado: q.cansado });
  }
  function hexa(_, a, b, d) { return '#' + [a, b, d].map(function (v) { return ('0' + (+v).toString(16)).slice(-2); }).join(''); }
  function raio() { return deitado() ? clamp(G.H * 0.14, 42, 66) : clamp(G.W * 0.14, 44, 70); }

  /* ---------- 2. montar com a grua ---------- */
  function comecaMonta() { m0 = { i: 0, t: rnd(0, 6), est: 'balanca', y: 0, x: 0, falha: 0, boas: 0, giro: 0, f: 0 }; vai('monta'); K.banner('🏗️ MONTA A NAVE!', 1900); K.diz('Larga a peça quando ela estiver mesmo por cima do sítio certo!', true); }
  function medidas() { const W = G.W, H = G.H, u = Math.min(W / 22, H / (deitado() ? 15.5 : 24)); return { u: u, x: W * 0.5 + u * 0.6, y: H * (deitado() ? 0.72 : 0.6), topo: H * (deitado() ? 0.2 : 0.2) }; }
  function atualizaMonta(dt) {
    const q = m0, e = medidas(), id = M.pecas[q.i], m = MEIO[id]; q.f = Math.max(0, q.f - dt);
    if (q.est === 'balanca') {
      q.t += dt * Math.min(2.5, 1.35 + q.i * 0.1 + duro() * 0.13) * (q.falha > 2 ? 0.65 : 1); q.x = Math.sin(q.t) * 5.5 + Math.sin(q.t * 2.3) * (n > 2 ? 0.8 : 0); q.cor = 0;
      if (K.tocou('cor')) { D.cores[id] = ((D.cores[id] === undefined ? P[id].cor : D.cores[id]) + 1) % CORES.length; K.sfx('pop'); }
      else if (K.tocou('larga') || K.taps.length) { q.est = 'cai'; q.y = 0; q.vy = 0; K.sfx('clic'); }
    } else if (q.est === 'cai') {
      q.vy += 5.5 * dt; q.y += q.vy * dt * 2; if (q.y >= 1) {
        q.y = 1; const d = Math.abs(q.x);
        if (d < 1.05) { q.est = 'boa'; q.f = 0.75; q.falha = 0; feitas.push(id); G.addStars(d < 0.45 ? 2 : 1); K.sfx('monta'); K.sfx('star'); const X = e.x + m.x * e.u, Y = e.y - m.y * e.u; K.explode(X, Y, d < 0.45 ? 40 : 22, [corDe(id), '#fff', '#ffd60a'], 280); K.banner(d < 0.45 ? '🌟 PERFEITO!' : '✅ CLIC! ' + P[id].nome, 1000); if (d < 0.45) q.boas++; }
        else { q.est = 'salta'; q.f = 1.25; q.falha++; q.sx = Math.sign(q.x); K.sfx('boing'); K.banner(d < 2 ? '😮 QUASE!' : '🧱 Ficou ao lado!', 900); dizUma('falha', 'O Zás vai buscar a peça! Larga quando ela brilhar.'); }
      }
    } else if (q.est === 'salta') { if (q.f < 0.55 && !q.som) { q.som = true; K.sfx('whoosh'); } if (q.f <= 0) { q.est = 'balanca'; q.som = false; q.y = 0; } }
    else if (q.est === 'boa' && q.f <= 0) { q.i++; q.est = 'balanca'; q.y = 0; q.t = rnd(0, 6); if (q.i >= M.pecas.length) { vai('pronta'); K.sfx('tada'); K.chuva(60); K.diz('A nave de Lego está pronta! O Zás vai connosco. Cinco, quatro, três, dois, um!', true); } }
  }
  function desenhaMonta(c, W, H, t, sa) {
    const e = medidas(), u = e.u, q = m0; fundo(c, W, H, t, 0, e.y + u * 2.6); soloLego(c, W, H, 0, e.y + u * 2.6, u / 20);
    let sobe = 0, fogo = 0; if (fase === 'pronta') { fogo = ft > 1.4 ? 1 : 0; sobe = ft > 2 ? Math.pow(ft - 2, 2) * H * 0.35 : 0; }
    // a plataforma
    [-3, 2].forEach(function (d) { tijolo(c, e.x + d * u, e.y + u * 2.6, 1.6, 2.4, u, '#475569'); }); K.caixa(c, e.x - 8 * u, e.y + u * 2.6, 16 * u, u * 0.5, 4, '#ffd60a', '#1f2937', 2);
    const ab = fase === 'pronta' && ft < 2 && ft > 1.4 ? Math.sin(t * 60) * 2 : 0; nave(c, e.x + ab + sobe * 0.5, e.y - sobe, u, feitas, t, fogo);
    if (fase === 'pronta') { if (ft < 2.2) { const k = clamp(ft / 1.1, 0, 1); zas(c, lerp(-40, e.x - 1.6 * u, k), lerp(e.y + 2.6 * u, e.y - 2 * u, k) - Math.sin(k * Math.PI) * 60 * z, u / 17, t * 30, k < 1 ? 0.9 : 0, 1, t); } if (ft < 2) K.letra(c, String(Math.max(1, 3 - Math.floor(ft / 0.67))), W / 2, H * 0.2, 74 * z, '#ffd60a'); K.pinta(c); return; }
    const id = M.pecas[q.i], m = MEIO[id], X = e.x + m.x * u, Y = e.y - m.y * u, topo = e.topo + m.h * u * 0.5;
    if (q.est !== 'boa') {      // o sítio certo, a tracejado
      const perto = q.est === 'balanca' && Math.abs(q.x) < 1.05; c.save(); c.globalAlpha = 0.28 + 0.12 * Math.sin(t * 5); peca(c, id, e.x, e.y, u, t, 0); c.restore(); c.setLineDash([7, 6]); c.lineWidth = 3; c.strokeStyle = perto ? '#7cff6b' : '#fff'; c.strokeRect(X - m.w * u / 2 - 5, Y - m.h * u / 2 - 5, m.w * u + 10, m.h * u + 10); c.setLineDash([]);
      let px = X + q.x * u, py = topo, a = 0; if (q.est === 'cai') py = lerp(topo, Y, q.y); if (q.est === 'salta') { const k = 1 - q.f / 1.25; if (k < 0.55) { px += q.sx * k * 9 * u; py = lerp(Y, e.y + 2 * u, k / 0.55) - Math.sin(k / 0.55 * Math.PI) * 3 * u; a = k * 9 * q.sx; } else { const w = (k - 0.55) / 0.45; px = lerp(X + (q.x + q.sx * 5) * u, X + Math.sin(q.t) * 5.5 * u, w); py = lerp(e.y + 2 * u, topo, w); const l = []; for (let i = 0; i < 9; i++) { const b = clamp(w - i * 0.035, 0, 1); l.unshift({ x: lerp(X + (q.x + q.sx * 5) * u, X + Math.sin(q.t) * 5.5 * u, b), y: lerp(e.y + 2 * u, topo, b) + 30 * z }); } rasto(c, l, z); zas(c, px, py + 58 * z, z, t * 30, 1, q.sx > 0 ? -1 : 1, t); } }
      const gx = X + q.x * u; if (q.est === 'balanca' || q.est === 'cai') { c.strokeStyle = '#1f2937'; c.lineWidth = 4; c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, topo - m.h * u / 2 - 12); c.stroke(); K.caixa(c, gx - 26, topo - m.h * u / 2 - 18, 52, 12, 4, '#ffd60a', '#1f2937', 2); K.caixa(c, 0, e.topo - 40 * z - 8, W, 8, 0, 'rgba(31,41,55,.55)'); }
      if (perto) { c.save(); c.shadowColor = '#7cff6b'; c.shadowBlur = 24; pecaSolta(c, id, px, py, u, a, t); c.restore(); } else pecaSolta(c, id, px, py, u, a, t);
    }
    zas(c, e.x - 9.2 * u, e.y + 2.6 * u, u / 17, 0, 0, 1, t); K.pinta(c);
    const x = sa.l + 10, y = sa.t + 12, l = Math.min(deitado() ? 280 : 218, W - 150); K.caixa(c, x, y, l, 46, 16, 'rgba(15,23,42,.65)'); K.letra(c, '🧱 ' + (q.i + 1) + ' / ' + M.pecas.length + '  ' + P[id].nome, x + 12, y + 24, 18, '#fff', l - 24, 'left');
    const rb = raio(); K.botao(c, 'cor', sa.l + rb * 0.85 + 18, H - sa.b - rb - 22, rb * 0.85, '🎨', { cor: corDe(id), nome: 'COR' }); K.botao(c, 'larga', W - sa.r - rb - 20, H - sa.b - rb - 22, rb, '⬇️', { cor: '#ffd60a', nome: 'LARGA', brilha: q.est === 'balanca' && Math.abs(q.x) < 1.05 });
  }

  /* ---------- 3. voar no espaço ---------- */
  function comecaVoa() {
    v0 = { x: 0.24, y: 0.5, vx: 0, vy: 0, t: 0, tiros: [], maus: [], bolas: [], soltas: [], perdidas: [], pecas: feitas.slice(), cd: 0, inv: 2, prox: 1.5, proxN: 5, proxC: 9, corre: null, zasCd: 0, supr: 1, chefe: null, est: 0, amigos: [], amCd: 1, solta: 0, cruz: 0 };
    for (let i = 0; i < Math.min(3, n - 1); i++) v0.amigos.push({ cor: CORES[(i * 2 + 2) % 7], f: i * 2 }); vai('voa'); K.banner('🚀 PARA O ESPAÇO!', 1900); K.diz('Se a nave perder uma peça, carrega no Zás! Ele corre e vai buscá-la!', true);
  }
  function un() { return clamp(Math.min(G.W / 62, G.H / 34), 6.5, 17); }      // o tamanho de um pino no espaço
  function tem(id) { return v0.pecas.indexOf(id) >= 0; }
  function pos() { return { x: v0.x * G.W, y: v0.y * G.H }; }
  function bate(por) {
    const q = v0; if (q.inv > 0) return; const o = pos(), u = un(); let l = q.pecas.filter(function (id) { return id !== 'corpo' && id !== 'cabine'; }); q.inv = 1.15; G.shake = 0.3;
    if (!l.length || !tem('escudo') && feitas.length - q.pecas.length + Math.min(l.length, 1 + (n > 1 ? 1 : 0) + (n > 3 ? 1 : 0)) >= LIMITE) { desmonta(); return; }
    // o escudo aguenta uma pancada sozinho; sem ele, dos dinos para a frente saltam duas peças de cada vez, e no fim três
    let id = 'escudo'; const k = tem('escudo') ? 1 : Math.min(l.length, 1 + (n > 1 ? 1 : 0) + (n > 3 ? 1 : 0));
    for (let i = 0; i < k; i++) { id = tem('escudo') ? 'escudo' : esc(l); l = l.filter(function (x) { return x !== id; }); const m = MEIO[id]; q.pecas.splice(q.pecas.indexOf(id), 1); q.soltas.push({ id: id, x: o.x + m.x * u, y: o.y - m.y * u, vx: rnd(40, 190), vy: rnd(-150, 150), a: 0, va: rnd(-4, 4), t: 0 }); } K.sfx('desmonta'); K.explode(o.x, o.y, 22, [corDe(id), '#fff'], 300); K.banner(k > 1 ? '🧱 SOLTARAM-SE ' + k + ' PEÇAS!' : '🧱 SOLTOU-SE ' + P[id].nome + '!', 1200); dizUma('solta', 'Soltou-se uma peça! Carrega no Zás, depressa!');
  }
  function desmonta() {
    const q = v0; vai('monta2'); K.sfx('desmonta'); K.sfx('smash'); const o = pos(); K.explode(o.x, o.y, 80, CORES, 520); K.banner('💥 A NAVE DESMONTOU-SE!', 1500); K.diz('Desmontou-se toda! Não faz mal. O Zás monta-a outra vez num instante!', true);
    q.bolas = []; q.maus = []; q.soltas = []; q.perdidas = []; q.corre = null; if (q.chefe) { q.chefe.est = 'segue'; q.chefe.et = 1.5; for (const b of q.chefe.fr) if (!b.ok) { b.hp = b.m; } } else q.t = Math.max(0, q.t - 9);
  }
  function parede(x) { const u = un(), alt = u * 3.4, k = Math.ceil(G.H / alt), f = Math.floor(rnd(0.5, k - 2.5)); for (let i = 0; i < k; i++) if (i < f || i > f + 2) v0.bolas.push({ x: x, y: (i + 0.5) * alt, vx: -(190 + duro() * 12) * z, vy: 0, r: alt * 0.46, tj: true, t: 0 }); }
  function atualizaVoa(dt) {
    const q = v0, W = G.W, H = G.H, u = un(), e = K.eixo('volante'), o = pos(), vel = (tem('motor') || tem('supermotor') ? 1 : 0.72) * (tem('turbo') ? 1.2 : 1) * Math.min(W, H * 1.5) * 0.62;
    q.vx = lerp(q.vx, e.x * vel, Math.min(1, dt * 7)); q.vy = lerp(q.vy, e.y * vel, Math.min(1, dt * 7)); const sa = K.sa || { t: 0, b: 0 };
    q.x = clamp(q.x + q.vx * dt / W, 7 * u / W, deitado() ? 0.62 : 0.72); q.y = clamp(q.y + q.vy * dt / H, (sa.t + 7 * u) / H, 1 - 4 * u / H); q.inv = Math.max(0, q.inv - dt); q.cd -= dt; q.zasCd = Math.max(0, q.zasCd - dt); q.supr = Math.min(1, q.supr + dt / 13);
    if (K.segura('fogo') && q.cd <= 0) { q.cd = 0.17; K.sfx('pew'); const f = [[6.5, 0.4, 0]]; if (tem('canhao')) f.push([5.5, -1, 0.04]); if (tem('canhao2')) f.push([4.6, 4.2, -0.04]); for (const k of f) q.tiros.push({ x: o.x + k[0] * u, y: o.y - k[1] * u, vx: 880 * z, vy: k[2] * 880 * z, cor: esc(CORES) }); }
    if (K.tocou('zas')) chamaZas();
    if (!q.chefe) {
      const antes = q.t; q.t += dt; const L = VOO + Math.min(14, duro() * 3); q.L = L;
      if (q.t < L - 3) {
        if ((q.prox -= dt) <= 0) { q.prox = rnd(0.5, 0.95) - duro() * 0.05 - q.t / L * 0.2; const g = Math.random() < 0.3; q.maus.push({ t: 'pedra', x: W + 60, y: rnd(0.08, 0.95) * H, vx: -rnd(150, 270) * z * (1 + duro() * 0.05), vy: rnd(-34, 34) * z, r: (g ? 3.1 : 2) * u, hp: g ? 5 : 2, a: rnd(0, 6), va: rnd(-2, 2), cor: esc(CINZAS) }); }
        if ((q.proxN -= dt) <= 0) { q.proxN = 4.6 - duro() * 0.22; const k = 1 + Math.floor(rnd(0.3, 1.7 + duro() * 0.35)); for (let i = 0; i < k; i++) q.maus.push({ t: 'nave', x: W + 60 + i * 90 * z, y: rnd(0.15, 0.85) * H, vx: -120 * z, vy: 0, r: 2.6 * u, hp: 4, a: rnd(0, 6), cd: rnd(1, 1.8), fica: rnd(0.62, 0.88) * W, t0: 0 }); }
        if (antes < L * 0.5 && q.t >= L * 0.5) { K.banner('🧱 PAREDE DE TIJOLOS!', 1300); parede(W + 80); parede(W + 80 + 300 * z); }
      } else if (!q.maus.length && q.t > L || q.t > L + 6) comecaChefe();
      if ((q.proxC -= dt) <= 0) { q.proxC = 12; q.caixa = { x: W + 40, y: rnd(0.2, 0.6) * H }; }
    } else atualizaChefe(dt);
    if (q.caixa) { q.caixa.x -= 130 * z * dt; if (Math.hypot(q.caixa.x - o.x, q.caixa.y - o.y) < 5 * u) { q.caixa = null; K.sfx('magia'); const id = q.perdidas.shift(); if (id) { q.pecas.push(id); K.banner('🧰 VOLTOU ' + P[id].nome + '!', 1200); } else { G.addStars(2); K.banner('🧰 +2 ESTRELAS!', 900); } K.explode(o.x, o.y, 24); } else if (q.caixa.x < -50) q.caixa = null; }
    for (const m of q.maus) {
      m.a += (m.va || 0) * dt; m.x += m.vx * dt; m.y += (m.vy || 0) * dt;
      if (m.t === 'nave') { m.t0 += dt; if (m.x < m.fica && m.t0 < 9) m.vx = 0; else if (m.t0 >= 9) m.vx = -230 * z; m.y = clamp(m.y + Math.sin(m.t0 * 1.7 + m.a) * 70 * z * dt, 40, H - 40); if (m.vx === 0 && (m.cd -= dt) <= 0) { m.cd = 1.55 - duro() * 0.07; dispara(m.x - 2 * u, m.y, 260 + duro() * 14); } }
      if (!m.fim && Math.hypot(m.x - o.x, (m.y - o.y + u) * 1.35) < m.r + 3.3 * u) { if (q.inv <= 0) { m.hp = 0; parte(m); } bate(); if (fase !== 'voa') return; }
    }
    for (const b of q.bolas) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - o.x, (b.y - o.y + u * 0.8) * 1.2) < b.r + 3.3 * u && q.inv <= 0) { b.fim = true; bate(); if (fase !== 'voa') return; } }
    for (const s of q.tiros) {
      s.x += s.vx * dt; s.y += s.vy * dt; for (const m of q.maus) if (!m.fim && Math.hypot(s.x - m.x, s.y - m.y) < m.r + 6) { s.fim = true; m.hp--; m.pisca = 0.1; if (m.hp <= 0) parte(m); else K.sfx('pop'); break; }
      if (!s.fim) for (const b of q.bolas) if (!b.fim && Math.hypot(s.x - b.x, s.y - b.y) < b.r + 4) { s.fim = true; if (!b.tj) { b.fim = true; K.explode(b.x, b.y, 6, CINZAS, 140); } break; }
      if (!s.fim && q.chefe) acertaChefe(s);
    }
    q.tiros = q.tiros.filter(function (s) { return !s.fim && s.x < W + 30 && s.y > -30 && s.y < H + 30; }); q.maus = q.maus.filter(function (m) { return !m.fim && m.x > -90; }); q.bolas = q.bolas.filter(function (b) { return !b.fim && b.x > -90 && b.x < W + 700 && b.y > -90 && b.y < H + 90; });
    // as peças soltas a boiar: se saírem do ecrã ficam para a caixa de ferramentas
    for (const s of q.soltas) { s.t += dt; s.vx = lerp(s.vx, -(70 + duro() * 6) * z, dt * 1.2); s.vy *= 1 - dt * 0.8; s.x += s.vx * dt; s.y = clamp(s.y + s.vy * dt, 40, H - 40); s.a += s.va * dt; if (s.x < -40) { s.fim = true; q.perdidas.push(s.id); } } q.soltas = q.soltas.filter(function (s) { return !s.fim; });
    correZas(dt);
    if ((q.amCd -= dt) <= 0 && q.amigos.length) { q.amCd = 1.5; q.amigos.forEach(function (a, i) { const p2 = ondeAmigo(a, i); q.tiros.push({ x: p2.x + 20 * z, y: p2.y, vx: 760 * z, vy: 0, cor: a.cor }); }); }
  }
  function ondeAmigo(a, i) { const o = pos(), u = un(); return { x: o.x - (9 + i * 5) * u, y: o.y + [7, -8, 12][i] * u + Math.sin(tempo * 2 + a.f) * u }; }
  function dispara(x, y, v, ang) { const o = pos(), a = Math.atan2(o.y - y, o.x - x) + (ang || 0); v0.bolas.push({ x: x, y: y, vx: Math.cos(a) * v * z, vy: Math.sin(a) * v * z, r: 1 * un(), t: 0 }); K.sfx('zap'); }
  function parte(m) { m.fim = true; K.explode(m.x, m.y, m.t === 'nave' ? 34 : 18, m.t === 'nave' ? CORES : CINZAS.concat(['#fff']), 300); K.sfx(m.t === 'nave' ? 'desmonta' : 'quebra'); if (m.t === 'nave') { G.addStars(1); K.part(m.x, m.y, { txt: '👋', r: 32, vy: -70, d: 1.4 }); } }
  // o Zás: com peças soltas vai buscá-las; sem peças soltas e com a estrela cheia dá uma volta que limpa o ecrã
  function chamaZas() {
    const q = v0; if (q.corre) return; const o = pos();
    if (q.soltas.length) { if (q.zasCd > 0) return; q.corre = { x: o.x, y: o.y, l: [], tipo: 'busca', leva: [] }; K.sfx('whoosh'); K.banner('⚡ ZÁS!', 700); }
    else if (q.supr >= 1) { q.supr = 0; q.corre = { x: o.x, y: o.y, l: [], tipo: 'volta', t: 0, leva: [] }; K.sfx('tornado'); K.banner('🌪️ SUPER ZÁS!', 1100); }
    else K.sfx('bip');
  }
  function correZas(dt) {
    const q = v0, r = q.corre, o = pos(); if (!r) return; r.l.push({ x: r.x, y: r.y }); if (r.l.length > 22) r.l.shift();
    if (r.tipo === 'volta') {
      r.t += dt; const k = r.t / 1.3, a = k * TAU * 2.5, R = Math.min(G.W, G.H) * (0.15 + k * 0.62); r.x = clamp(o.x + Math.cos(a) * R * 1.5, 20, G.W - 20); r.y = clamp(o.y + Math.sin(a) * R, 40, G.H - 20); q.inv = Math.max(q.inv, 0.2);
      q.bolas.forEach(function (b) { if (Math.hypot(b.x - r.x, b.y - r.y) < 120 * z) { b.fim = true; K.explode(b.x, b.y, 6, CORES, 160); } }); q.maus.forEach(function (m) { if (!m.fim && Math.hypot(m.x - r.x, m.y - r.y) < 120 * z) { m.hp = 0; parte(m); } }); if (k >= 1) { q.corre = null; } return;
    }
    let d = q.soltas.length ? q.soltas.reduce(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) < Math.hypot(b.x - r.x, b.y - r.y) ? a : b; }) : { x: o.x, y: o.y, casa: true };
    const l = Math.hypot(d.x - r.x, d.y - r.y), v = 1500 * z * dt; r.f = d.x >= r.x ? 1 : -1; if (l > v + 8) { r.x += (d.x - r.x) / l * v; r.y += (d.y - r.y) / l * v; return; }
    if (d.casa) { r.leva.forEach(function (id) { q.pecas.push(id); const m = MEIO[id], u = un(); K.explode(o.x + m.x * u, o.y - m.y * u, 16, [corDe(id), '#fff', '#ffd60a'], 200); }); if (r.leva.length) { K.sfx('monta'); G.addStars(1); K.banner('✅ CLIC! Está no sítio!', 900); } q.corre = null; q.zasCd = 2.6; } else { r.x = d.x; r.y = d.y; r.leva.push(d.id); q.soltas.splice(q.soltas.indexOf(d), 1); K.sfx('pop'); }
  }
  /* o chefe: uma nave cinzenta gigante; só se solta o tijolo que brilha */
  function comecaChefe() {
    const u = un(), k = Math.min(9, 5 + Math.floor(duro() / 2)), fr = [], sit = [[-7.5, 0.5], [-6, 3.5], [-6, -2.8], [-3, 5.4], [-3, -5], [0.5, 3], [0.5, -2.4], [-4.6, 1.8], [-4.6, -1]]; for (let i = 0; i < k; i++) fr.push({ x: sit[i][0], y: sit[i][1], hp: 9 + duro() * 2, m: 9 + duro() * 2, cor: CORES[i % 6], ok: false });
    v0.chefe = { x: G.W + 14 * u, y: G.H * 0.5, fr: fr, i: 0, est: 'entra', et: 0, t: 0, ataque: 0, cor: 0 }; v0.bolas = []; K.sfx('horn'); K.banner('⚠️ A NAVE CINZENTA!', 2000); K.diz('A nave cinzenta! Dispara ao tijolo que brilha!', true);
  }
  function casaChefe() { return G.W - (deitado() ? 11 : 9.5) * un(); }
  function atualizaChefe(dt) {
    const q = v0, b = q.chefe, u = un(), o = pos(), H = G.H; b.t += dt; b.et -= dt; b.dor = Math.max(0, (b.dor || 0) - dt);
    if (b.est === 'entra') { b.x = lerp(b.x, casaChefe(), dt * 1.6); b.y = lerp(b.y, clamp(b.y, 14 * u, H * 0.6), dt * 4); if (b.x < casaChefe() + 6) { b.est = 'segue'; b.et = 1.2; } }
    else if (b.est === 'segue') {
      b.x = lerp(b.x, casaChefe(), dt * 3); b.y = clamp(b.y + clamp(o.y - b.y, -1, 1) * (62 + duro() * 6) * z * dt + Math.sin(b.t * 1.3) * 60 * z * dt, 14 * u, H * (deitado() ? 0.6 : 0.64));      // nunca tão alto que o tijolo de cima fique fora do nosso alcance
      if (b.et <= 0) { const a = b.ataque++ % 4; if (a === 0 || a === 2) { b.est = 'dispara'; b.et = 1.5; b.k = 0; } else if (a === 1) { parede(b.x - 6 * u); b.et = 2.5; K.sfx('clong'); } else { b.est = 'aviso'; b.et = 1; b.py = o.y; K.sfx('sirene'); K.banner('⚠️ VEM AÍ! FOGE!', 900); } }
    } else if (b.est === 'dispara') { const k = Math.floor((1.5 - b.et) / 0.45); if (k > b.k) { b.k = k; (n > 2 ? [-0.36, -0.18, 0, 0.18, 0.36] : [-0.22, 0, 0.22]).forEach(function (a) { dispara(b.x - 8 * u, b.y, 290 + duro() * 14, a); }); } if (b.et <= 0) { b.est = 'segue'; b.et = 1.2 - duro() * 0.06; } }
    else if (b.est === 'aviso') { b.y = lerp(b.y, b.py, dt * 5); if (b.et <= 0) { b.est = 'corre'; K.sfx('whoosh'); } }
    else if (b.est === 'corre') { b.x -= 950 * z * dt; if (b.x < -14 * u) { b.x = G.W + 14 * u; b.est = 'entra'; } }
    if (b.est !== 'entra' && Math.abs(b.x - o.x) < 9 * u && Math.abs(b.y - o.y) < 6 * u) bate();
  }
  function acertaChefe(s) {
    const b = v0.chefe, u = un(), f = b.fr[b.i]; if (!f || b.est === 'entra') return; const X = b.x + f.x * u, Y = b.y - f.y * u;
    if (Math.abs(s.x - X) < 2.3 * u && Math.abs(s.y - Y) < 1.9 * u) { s.fim = true; f.hp--; b.dor = 0.08; if (f.hp > 0) { K.sfx('pop'); return; } f.ok = true; b.i++; K.explode(X, Y, 40, [f.cor, '#fff', '#ffd60a'], 420); K.sfx('desmonta'); G.shake = 0.2; G.addStars(2); if (b.i >= b.fr.length) ficaAmigo(); else K.banner('🧱 FALTAM ' + (b.fr.length - b.i) + '!', 800); }
    else if (Math.abs(s.y - Y) > 1.9 * u && Math.abs(s.x - b.x) < 6 * u && Math.abs(s.y - b.y) < 4.2 * u) { s.fim = true; if (Math.random() < 0.25) K.sfx('ping'); K.part(s.x, s.y, { vx: -80, vy: rnd(-90, 90), d: 0.3, r: 4, cor: '#cbd5e1' }); }
  }
  function ficaAmigo() {
    const q = v0; q.bolas = []; q.maus = []; q.corre = null; q.soltas.forEach(function (s) { q.pecas.push(s.id); }); q.perdidas.forEach(function (s) { q.pecas.push(s); }); q.soltas = []; q.perdidas = []; q.chefe.dor = 0; vai('amigo'); K.sfx('tada'); K.explode(q.chefe.x, q.chefe.y, 90, CORES, 560);
    K.diz('Desculpa! Eu só queria uma nave colorida como a tua. Queres ser meu amigo?', true, 0.8);
  }
  function chefe(c, b, t) {
    const u = un(), cor = b.cor, g = function (k) { return cor > k / 10 ? CORES[k % 6] : CINZAS[k % 3]; }, f = function (x, y, w, h, k, fe) { tijolo(c, b.x + x * u, b.y - y * u, w, h, u, g(k), fe, t); };
    if (b.est === 'corre') { K.poli(c, [[b.x + 6 * u, b.y - 2 * u], [b.x + 13 * u, b.y], [b.x + 6 * u, b.y + 2 * u]], '#ff8c1a'); }
    f(-6, -1, 12, 2, 0); f(-5, 1, 10, 1.6, 1); f(-5, -2.6, 10, 1.6, 2); f(-3, 2.6, 7, 1.4, 3); f(-3, -4, 7, 1.4, 4); f(4, 1, 3, 3.6, 5); f(4, -4.6, 3, 3.6, 6); f(6, -1.2, 1.4, 2.4, 7);
    c.save(); c.beginPath(); c.arc(b.x + 1.4 * u, b.y - 3.9 * u, 1.9 * u, Math.PI, 0); c.closePath(); c.fillStyle = '#c7ecff'; c.fill(); c.restore(); cabeca(c, b.x + 1.1 * u, b.y - 4.6 * u, u * 0.75, '#ffd23f', '#3f3f46');
    if (cor < 0.5) { K.poli(c, [[b.x - 1.8 * u, b.y - 1.8 * u], [b.x + 0.2 * u, b.y - 0.9 * u], [b.x - 1.6 * u, b.y - 0.4 * u]], '#ff5d5d'); K.poli(c, [[b.x + 3.4 * u, b.y - 1.8 * u], [b.x + 1.4 * u, b.y - 0.9 * u], [b.x + 3.2 * u, b.y - 0.4 * u]], '#ff5d5d'); } else { c.strokeStyle = '#1f2937'; c.lineWidth = u * 0.3; c.beginPath(); c.arc(b.x + 0.8 * u, b.y - 0.4 * u, 1.6 * u, 0.2, Math.PI - 0.2); c.stroke(); K.circ(c, b.x - 0.2 * u, b.y - 1.2 * u, u * 0.3, '#1f2937'); K.circ(c, b.x + 1.8 * u, b.y - 1.2 * u, u * 0.3, '#1f2937'); }
    b.fr.forEach(function (q, i) { if (q.ok && cor <= 0) return; const X = b.x + q.x * u, Y = b.y - q.y * u, sim = i === b.i && cor <= 0; if (sim) { K.circ(c, X, Y, u * (2.5 + 0.3 * Math.sin(t * 10)), 'rgba(255,235,90,.5)'); } tijolo(c, X - 1.4 * u, Y + 0.9 * u, 2.8, 1.7, u, sim || cor > 0 ? q.cor : '#8f98a8'); if (sim) { K.caixa(c, X - 1.4 * u, Y + 1.2 * u, 2.8 * u, 5, 2, '#1e293b'); K.caixa(c, X - 1.4 * u, Y + 1.2 * u, 2.8 * u * q.hp / q.m, 5, 2, '#7cff6b'); } });
    if (b.dor > 0) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(b.x - 6 * u, b.y - 4 * u, 13 * u, 8 * u); }
  }
  function espaco(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070b24'); g.addColorStop(1, '#241a52'); c.fillStyle = g; c.fillRect(0, 0, W, H); const a = v0 ? tempo * 60 : t * 20;
    for (let k = 0; k < 80; k++) { const v = 0.3 + (k % 5) * 0.35, sy = Math.abs(Math.sin(k * 78.233 + 1) * 43758.5) % 1, sx = Math.abs(Math.sin(k * 12.9898 + 4) * 24634.6) % 1, x = ((sx * (W + 20) - a * v) % (W + 20) + W + 20) % (W + 20) - 10; c.fillStyle = k % 3 ? '#ffe98a' : '#fff6cf'; c.globalAlpha = 0.45 + (k % 5) * 0.12; c.fillRect(x, sy * H, 1 + (k % 5) * 0.7 + (v > 1.4 ? 5 : 0), 1 + (k % 5) * 0.45); } c.globalAlpha = 1;
  }
  function planeta(c, x, y, r, cor) { K.circ(c, x, y, r, cor); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = 'rgba(0,0,0,.14)'; const p = r / 3.2; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { c.beginPath(); c.arc(x + (i + 0.5) * p, y + (j + 0.5) * p, p * 0.3, 0, TAU); c.fill(); } c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(x - r * 0.35, y + r * 0.3, r * 1.2, 0, TAU); c.rect(x + r * 2, y - r * 2, -r * 4, r * 4); c.fill('evenodd'); c.restore(); }
  function desenhaVoa(c, W, H, t, sa) {
    const q = v0, u = un(), o = pos(); espaco(c, W, H, t); const pr = q.chefe ? 1 : clamp(q.t / (q.L || VOO), 0, 1); planeta(c, W * (1.12 - pr * 0.2), H * 0.2, Math.min(W, H) * (0.08 + pr * 0.16), MUNDOS[n % 5].pl);
    if (q.caixa) { K.circ(c, q.caixa.x, q.caixa.y, 3.4 * u, 'rgba(255,255,255,.18)', '#7cff6b', 2); K.emoji(c, '🧰', q.caixa.x, q.caixa.y + Math.sin(t * 4) * 3, 4.4 * u); }
    for (const m of q.maus) {
      if (m.t === 'pedra') { c.save(); c.translate(m.x, m.y); c.rotate(m.a); const k = m.r / 2; tijolo(c, -m.r, k, 4, 2, k, m.cor); tijolo(c, -k, k * 2, 2, 1, k, K.tom(m.cor, 0.8).replace(/rgb\((\d+),(\d+),(\d+)\)/, hexa)); c.restore(); }
      else { tijolo(c, m.x - 3 * u, m.y + u, 5, 1.4, u, '#6b7487', null, t); tijolo(c, m.x - 4.6 * u, m.y + u, 1.6, 1.2, u, '#ff5d5d'); tijolo(c, m.x - u, m.y - 0.4 * u, 2, 1, u, '#98a1b0'); tijolo(c, m.x + 1.4 * u, m.y + 2 * u, 1.6, 1, u, '#4a5162'); }
    }
    for (const b of q.bolas) if (b.tj) tijolo(c, b.x - b.r, b.y + b.r, 2, 1.9, b.r, '#6b7487'); else { K.circ(c, b.x, b.y, b.r * 1.5, 'rgba(255,93,93,.35)'); c.save(); c.translate(b.x, b.y); c.rotate(b.t * 6); c.fillStyle = '#ff5d5d'; c.fillRect(-b.r * 0.8, -b.r * 0.8, b.r * 1.6, b.r * 1.6); c.restore(); }
    for (const s of q.tiros) { c.fillStyle = s.cor; c.fillRect(s.x - u, s.y - u * 0.4, 2 * u, u * 0.8); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(s.x - u * 0.6, s.y - u * 0.65, u * 0.4, u * 0.25); c.fillRect(s.x + u * 0.2, s.y - u * 0.65, u * 0.4, u * 0.25); }
    if (q.chefe) { if (q.chefe.est === 'aviso' && Math.sin(t * 20) > 0) { c.fillStyle = 'rgba(255,80,80,.28)'; c.fillRect(0, q.chefe.y - 5 * u, W, 10 * u); } chefe(c, q.chefe, t); }
    for (const s of q.soltas) { K.circ(c, s.x, s.y, 3.4 * u, 'rgba(255,214,10,.22)', '#ffd60a', 2); pecaSolta(c, s.id, s.x, s.y, u, s.a, t); }
    q.amigos.forEach(function (a, i) { const p2 = ondeAmigo(a, i); tijolo(c, p2.x - 2.5 * u, p2.y + u, 4, 1.3, u, a.cor); tijolo(c, p2.x + 1.5 * u, p2.y + u, 1.6, 1.2, u, a.cor, 'bico'); cabeca(c, p2.x - 0.2 * u, p2.y - 0.9 * u, u * 0.55, '#ffd23f', '#3f3f46'); });
    if (fase === 'monta2') { const k = clamp(ft / 2, 0, 1); feitas.forEach(function (id, i) { const m = MEIO[id], w = clamp(k * 1.5 - i / feitas.length * 0.5, 0, 1), a = i * 2.4; pecaSolta(c, id, lerp(o.x + Math.cos(a) * 26 * u, o.x + m.x * u, w), lerp(o.y + Math.sin(a) * 17 * u, o.y - m.y * u, w), u, (1 - w) * 6, t); }); const a = t * 14; zas(c, o.x + Math.cos(a) * 11 * u, o.y + Math.sin(a) * 7 * u, u / 14, t * 30, 1, Math.sin(a) > 0 ? -1 : 1, t); }
    else if (!(q.inv > 0 && fase === 'voa' && Math.sin(t * 34) > 0.35)) { c.save(); c.translate(o.x, o.y); c.rotate(clamp(q.vy / 1600, -0.2, 0.2)); nave(c, 0, 0, u, q.pecas, t, 0.8 + clamp(q.vx / 500, -0.3, 0.6)); if (!q.corre) zas(c, -1.4 * u, -2 * u - (tem('tanque') ? 1.1 * u : 0), u / 15, 0, 0, 1, t); c.restore(); }
    if (q.corre) { const r = q.corre; if (r.l.length > 2) rasto(c, r.l, z); zas(c, r.x, r.y + 28 * z, z * 0.95, t * 40, 1, r.tipo === 'volta' ? (Math.sin(t * 9) > 0 ? 1 : -1) : r.f, t); r.leva.forEach(function (id, i) { pecaSolta(c, id, r.x, r.y - (40 + i * 24) * z, u * 0.7, 0, t); }); }
    K.pinta(c);
    const x = sa.l + 10, y = sa.t + 12, l = Math.min(230, W - 150); K.caixa(c, x, y, l, 44, 16, 'rgba(15,23,42,.65)', 'rgba(255,255,255,.25)', 1.5);
    if (q.chefe) { K.letra(c, '🧱 ' + q.chefe.i + ' / ' + q.chefe.fr.length, x + 14, y + 23, 20, '#ffd60a', l - 24, 'left'); } else { K.caixa(c, x + 14, y + 17, l - 48, 11, 5, '#1e293b', '#fff', 1.5); K.emoji(c, '🚀', x + 14 + (l - 48) * pr, y + 22, 21); K.emoji(c, MUNDOS[n % 5].ic, x + l - 18, y + 22, 22); }
    const fal = feitas.length - q.pecas.length; for (let i = 0; i < LIMITE; i++) tijolo(c, x + 8 + i * 27, y + 72, 2, 1.3, 11, i < LIMITE - fal ? (fal >= 3 ? '#ff5d5d' : '#2fbf71') : '#4a5162');
    if (fase !== 'voa') return;
    const R = deitado() ? clamp(H * 0.17, 48, 78) : clamp(W * 0.16, 52, 84), cy = H - sa.b - R - 18, rb = raio(); K.stick(c, 'volante', sa.l + R + 18, cy, R, '#2ec4b6'); K.botao(c, 'fogo', W - sa.r - rb - 18, H - sa.b - rb - 24, rb, '🔥', { cor: '#ff7b00', nome: 'DISPARA' });
    const ha = q.soltas.length > 0, zx = deitado() ? W - sa.r - rb * 3.15 - 24 : (sa.l + 2 * R + 18 + W - sa.r - 2 * rb - 18) / 2, zy = H - sa.b - rb * 0.9 - 24, rz = deitado() ? rb * 0.9 : Math.min(rb * 0.9, (W - sa.l - sa.r - 2 * R - 2 * rb - 36) / 2 - 5); K.botao(c, 'zas', zx, zy, rz, '⚡', { cor: '#2ec4b6', nome: ha ? 'VAI, ZÁS!' : 'SUPER ZÁS', brilha: ha ? q.zasCd <= 0 : q.supr >= 1, apagado: ha ? q.zasCd > 0 : q.supr < 1 });
    if (!ha && q.supr < 1) { c.strokeStyle = '#ffd60a'; c.lineWidth = 5; c.beginPath(); c.arc(zx, zy, rz * 1.05, -Math.PI / 2, -Math.PI / 2 + TAU * q.supr); c.stroke(); }
  }

  /* ---------- o mapa e a festa ---------- */
  function desenhaMapa(c, W, H, t, sa) {
    espaco(c, W, H, t); const de = deitado(), u = Math.min(W / (de ? 40 : 21), H / (de ? 20 : 30)), y0 = H * (de ? 0.42 : 0.36), l = feitas.concat(M.pecas);
    K.letra(c, '🧱 A NAVE DE LEGO', de ? W / 2 : (W - 130) / 2 + 6, sa.t + 34, de ? 32 : 24, '#ffd60a', W - (de ? 320 : 145)); nave(c, W * (de ? 0.42 : 0.5), y0 + u * 1.5 + Math.sin(t * 2) * 6, u, n > 5 || l.length > 6 ? ORDEM.filter(function (id) { return l.indexOf(id) >= 0; }) : l, t, 0.8); const zs = de ? H / 330 : clamp(H / 420, 0.8, 1.6), zX = W * (de ? 0.72 : 0.2), zY = de ? y0 + u * 4 : H - sa.b - 24; zas(c, zX, zY, zs, t * 9, 0.35, 1, t); K.letra(c, 'ZÁS', zX + (de ? 70 * zs : 4), de ? y0 : zY - 88 * zs, 20, '#7ff5ea');
    const r = Math.min(W / 13.5, H * 0.075), py = de ? H * 0.8 : H * 0.645, base = Math.floor((sel - 1) / 5) * 5; for (let i = 0; i < 5; i++) { const k = base + i + 1, x = W * (de ? 0.13 + i * 0.135 : 0.12 + i * 0.19), ab = k <= D.n; if (i) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(x - W * (de ? 0.135 : 0.19) + r + 3, py); c.lineTo(x - r - 3, py); c.stroke(); c.setLineDash([]); } if (k === sel) K.circ(c, x, py, r * (1.25 + 0.05 * Math.sin(t * 6)), 'rgba(255,214,10,.55)'); c.globalAlpha = ab ? 1 : 0.35; planeta(c, x, py, r, MUNDOS[i].pl); K.emoji(c, ab ? MUNDOS[i].ic : '🔒', x, py, r * 1.05); c.globalAlpha = 1; if (ab) K.zona('pl' + k, x - r * 1.3, py - r * 1.3, r * 2.6, r * 2.6); }
    K.letra(c, sel + '. ' + M.nome, de ? W * 0.4 : W / 2, py - r - 24, 20, '#fff', W * (de ? 0.6 : 0.9)); const rb = raio() * (de ? 1.05 : 1); K.botao(c, 'joga', de ? W - sa.r - rb - 30 : W * 0.6, de ? H - sa.b - rb - 24 : H - sa.b - rb - 24, rb, '▶️', { cor: '#7cff6b', nome: 'JOGAR', brilha: true }); K.pinta(c);
  }
  function desenhaFesta(c, W, H, t, sa) {
    const de = deitado(), u = Math.min(W / 24, H / 20), hor = H * 0.72, M0 = M; M = MUNDOS[n % 5]; n++; fundo(c, W, H, t, 0, hor); soloLego(c, W, H, 0, hor, z); n--; M = M0; const k = clamp(ft / 1.5, 0, 1);
    nave(c, W * 0.5, lerp(-90, hor - 2.8 * u, 1 - Math.pow(1 - k, 3)), u, feitas, t, 1 - k); zas(c, W * (de ? 0.2 : 0.16), hor - Math.abs(Math.sin(t * 6)) * 24, z * 1.3, t * 9, 0.2, 1, t, true); const x = W * (de ? 0.82 : 0.85), y = hor - 1.2 * u; tijolo(c, x - 2.5 * u, y + u, 4, 1.4, u, v0.cor); tijolo(c, x + 1.5 * u, y + u, 1.6, 1.2, u, v0.cor, 'bico'); cabeca(c, x, y - 0.9 * u, u * 0.6, '#ffd23f', '#3f3f46'); K.emoji(c, '💛', x, y - 3.2 * u + Math.sin(t * 4) * 5, u * 1.6);
    K.pinta(c); K.letra(c, '🎉 CHEGÁMOS!', W / 2, H * (de ? 0.26 : 0.2), 40 * z + 8, '#ffd60a', W * 0.8); if (ft > 2) K.botao(c, 'segue', W / 2, H - sa.b - raio() - 24, raio(), '▶️', { cor: '#7cff6b', nome: 'MAIS', brilha: true });
  }

  S.update = function (dt, t) {
    K.comeca(dt); tempo += dt; ft += dt; z = zoomC();
    if (fase === 'mapa') {
      const b = Math.floor((sel - 1) / 5) * 5; for (let k = b + 1; k <= b + 5; k++) if (K.tocou('pl' + k) && k <= D.n) { sel = k; prepara(k); K.sfx('pop'); }
      if (K.tocou('joga')) comecaCorre();
    } else if (fase === 'corre') atualizaCorre(dt); else if (fase === 'correFim') { c0.fz += dt * 20; if (ft > 1.8) comecaMonta(); }
    else if (fase === 'monta') atualizaMonta(dt); else if (fase === 'pronta') { if (ft > 1.4 && !m0.som2) { m0.som2 = true; K.sfx('vroom'); } if (ft > 3.6) comecaVoa(); }
    else if (fase === 'voa') atualizaVoa(dt); else if (fase === 'monta2') { if (ft > 2.1) { v0.pecas = feitas.slice(); v0.inv = 2.5; vai('voa'); K.sfx('monta'); K.banner('🚀 JÁ ESTÁ MONTADA!', 1200); } }
    else if (fase === 'amigo') { const b = v0.chefe; b.cor = clamp(ft / 2.2, 0, 1); b.x = lerp(b.x, casaChefe(), dt * 2); b.y = lerp(b.y, G.H * 0.45, dt * 2); if (Math.random() < dt * 8) K.part(b.x + rnd(-60, 60), b.y, { txt: esc(['💛', '⭐', '🧱']), r: 24, vy: -90, d: 1.2 }); if (ft > 4.6) { v0.cor = esc(CORES); vai('festa'); if (sel === D.n) { D.n++; } guarda(); G.addStars(5); K.sfx('tada'); K.chuva(90); K.diz('Chegámos! E temos um amigo novo na equipa!', true); } }
    else if (fase === 'festa') { if (Math.random() < dt * 5) K.chuva(3); if (ft > 2 && (K.tocou('segue') || K.taps.length)) { sel = Math.min(D.n, sel + 1); prepara(sel); vai('mapa'); K.diz('Agora vamos para ' + M.nome.toLowerCase() + '!', true); } }
    K.acaba();
  };
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(); z = zoomC();
    if (fase === 'mapa') desenhaMapa(c, W, H, t, sa); else if (fase === 'corre' || fase === 'correFim') desenhaCorre(c, W, H, t, sa); else if (fase === 'monta' || fase === 'pronta') desenhaMonta(c, W, H, t, sa); else if (fase === 'festa') desenhaFesta(c, W, H, t, sa);
    else { desenhaVoa(c, W, H, t, sa); if (fase === 'amigo' && ft > 0.4) { const b = v0.chefe, l = Math.min(300, W - 40), x = clamp(b.x - l * 0.7, 20, W - l - 20), y = Math.max(sa.t + 66, b.y - 11 * un() - 50); K.caixa(c, x, y, l, 50, 18, '#fff', '#1f2937', 3); c.fillStyle = '#1f2937'; c.font = 'bold 19px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ft < 2.4 ? 'Desculpa! 🥺' : 'Queres ser meu amigo? 💛', x + l / 2, y + 26); } }
  };
  S.api = function () { return { fase: fase, ft: ft, D: D, n: n, M: M, feitas: feitas, c: c0, m: m0, v: v0, un: un, pos: pos, planeta: function (q) { D.n = Math.max(D.n, q); sel = q; prepara(q); }, corre: comecaCorre, monta: comecaMonta, voa: function () { feitas = feitas.concat(M.pecas.filter(function (x) { return feitas.indexOf(x) < 0; })); comecaVoa(); }, chefe: comecaChefe }; };
  G.scenes.navelego = S;
})();
