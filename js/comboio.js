/* O COMBOIO DAS ESTRELAS (surpresa, 2026-12-24): o Isaac pediu "faz esses jogos que tu tens a pensar e
   depois mostras-me e eu fico de boca aberta", e disse que gosta de jogos muito difíceis. Um comboio
   visto de trás, em três linhas: apanham-se bichos para as carruagens, muda-se de linha para fugir das
   barreiras e dos outros comboios, e os carris sobem do campo às nuvens, ao espaço e à Lua. Cada
   estação só abre com bichos que cheguem; se faltam, dá-se outra volta. Quem bate perde carruagens,
   e os bichos descem de paraquedas: nunca se perde e ninguém se magoa. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-comboio', LARG = 115, ZL = 430, LONGE = 2700;
  const K = G.kit('comboio', { esq: 'left', dir: 'right', salta: 'jump', apito: 'horn' }, { esq: 14, dir: 15, salta: 0, apito: 2 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const ZONAS = [
    { nome: 'O CAMPO', ic: '🌻', ceu: ['#4db5ff', '#d8f3ff'], chao: '#6cc464', chao2: '#62b85b', bichos: ['🐶', '🐱', '🐰'], lado: ['🌳', '🌻', '🏡'], v: 560, precisa: 5 },
    { nome: 'A MONTANHA', ic: '🏔️', ceu: ['#5f7fd8', '#ffd9b8'], chao: '#a08a6e', chao2: '#96806a', bichos: ['🐻', '🦊', '🐺'], lado: ['🌲', '🪨', '🏔️'], v: 640, precisa: 6 },
    { nome: 'AS NUVENS', ic: '☁️', ceu: ['#7cc7ff', '#ffe3f3'], chao: null, bichos: ['🦉', '🦅', '🐧'], lado: ['☁️', '🎈', '🌈'], v: 710, precisa: 7 },
    { nome: 'O ESPAÇO', ic: '🪐', ceu: ['#070a24', '#33206b'], chao: null, bichos: ['👽', '🤖', '👾'], lado: ['🪐', '⭐', '🛰️'], v: 780, precisa: 8 },
    { nome: 'A LUA', ic: '🌙', ceu: ['#05060f', '#1b2145'], chao: '#b9bdc9', chao2: '#adb1be', bichos: ['🐮', '🐭', '👨‍🚀'], lado: ['🪨', '🚀', '🚩'], v: 850, precisa: 9 }
  ];
  const COMP = 17000;
  let fase, D, zona, dist, v, linha, x, y, vy, vag, coisas, prox, inv, hist, tempo, esperaT, cam, queda, passou, livre;

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { viagens: g.viagens || 0, bichos: g.bichos || 0, zona: clamp(g.zona || 0, 0, 4) }; K.reset(); tempo = 0; vag = []; comeca(D.zona); K.banner('🚂 O COMBOIO DAS ESTRELAS', 2400); K.diz('Uma surpresa para o Isaac! Leva os bichos no comboio até à Lua!', true); };
  S.exit = function () { };
  function guarda() { K.guarda(GUARDA, D); }
  function comeca(i) { zona = i; dist = 0; v = 0; linha = 0; x = 0; y = 0; vy = 0; coisas = []; prox = 1500; inv = 0; hist = []; queda = []; fase = 'corre'; esperaT = 0; cam = 0; passou = 0; livre = 0; D.zona = i; guarda(); }
  function Z() { return ZONAS[zona]; }
  function fila(z) {      // uma fila de coisas; há sempre uma maneira de passar
    const n = zona + Math.min(3, D.viagens), dif = 0.18 + n * 0.13, l = [-1, 0, 1], r = Math.random(); livre = clamp(livre + Math.floor(rnd(-1, 2)), -1, 1);
    if (r < 0.2) { const q = Math.random() < 0.5; l.forEach(function (k) { coisas.push({ t: 'barreira', l: k, z: z }); }); if (q) coisas.push({ t: 'moeda', l: livre, z: z, alto: 1 }); }      // só a saltar
    else { l.forEach(function (k) { if (k === livre) return; if (Math.random() < dif + 0.2) coisas.push({ t: Math.random() < 0.35 + n * 0.06 ? 'comboio' : 'barreira', l: k, z: z }); }); if (Math.random() < 0.62) coisas.push({ t: 'bicho', l: Math.random() < 0.75 ? livre : K.esc(l), z: z + 190, e: K.esc(Z().bichos) }); else for (let i = 0; i < 3; i++) coisas.push({ t: 'moeda', l: livre, z: z + i * 90 }); }
    [-1, 1].forEach(function (k) { coisas.push({ t: 'lado', l: k * rnd(2.6, 4.6), z: z + rnd(0, 200), e: K.esc(Z().lado) }); });
  }
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; if (G.audio.engineSet) G.audio.engineSet(0);
    if (fase === 'corre') {
      v = lerp(v, Z().v * (1 + 0.16 * dist / COMP) + Math.min(4, D.viagens) * 45, Math.min(1, dt * 0.9)); const dz = v * dt; dist += dz; inv = Math.max(0, inv - dt);
      if (K.tocou('esq') && linha > -1) { linha--; K.sfx('clic'); } if (K.tocou('dir') && linha < 1) { linha++; K.sfx('clic'); }
      if (K.tocou('salta') && y <= 0) { vy = 560; y = 0.01; K.sfx('hop'); } if (K.tocou('apito')) K.sfx('whistle');
      x = lerp(x, linha * LARG, 1 - Math.pow(0.0002, dt)); if (y > 0) { vy -= 1500 * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; K.sfx('kick'); } }
      hist.unshift({ d: dist, x: x, y: y }); while (hist.length > 2 && hist[hist.length - 1].d < dist - 460) hist.pop();
      prox -= dz; if (prox <= 0 && dist < COMP - LONGE) { fila(LONGE); prox += 560 + v * 0.18 - Math.min(80, zona * 20); }
      coisas = coisas.filter(function (q) {
        const za = q.z; q.z -= dz + (q.t === 'comboio' ? 170 * dt : 0); if (q.t === 'lado') return q.z > 60; const perto = Math.abs(q.l * LARG - x) < 62;
        if (q.t === 'comboio' ? q.z < ZL + 35 && q.z > ZL - 270 : za >= ZL && q.z < ZL) {
          if (perto) {
            if (q.t === 'moeda' && (q.alto ? y > 25 : y < 70)) { G.addStars(1); K.sfx('ping'); return false; }
            if (q.t === 'bicho' && y < 90) { vag.push(q.e); D.bichos++; K.sfx('monta'); brilha('#ffd60a'); if (vag.length === Z().precisa) { K.banner('✅ Já chegam! Vai à estação!', 1500); K.diz('Já temos bichos que cheguem!', true); } return false; }
            if ((q.t === 'comboio' || (q.t === 'barreira' && y < 38)) && inv <= 0) { bate(); if (q.t === 'barreira') return false; }
          } } return q.z > 90;
      });
      queda = queda.filter(function (q) { q.t += dt; return q.t < 3; });
      if (dist >= COMP) chega();
    } else if (fase === 'estacao') {
      esperaT += dt; v = lerp(v, 0, dt * 3); if (esperaT > 1 && vag.length && esperaT > 1 + passou * 0.22) { passou++; vag.pop(); K.sfx('pop'); G.addStars(1); brilha('#06d6a0'); }
      if (!vag.length && esperaT > 3.4 + passou * 0.22) { if (zona === 4) { fase = 'festa'; esperaT = 0; D.viagens++; D.zona = 0; guarda(); G.addStars(10); K.sfx('tada'); K.chuva(120); K.diz('Chegámos à Lua! Os bichos estão a fazer uma festa! És o maquinista das estrelas!', true); } else { comeca(zona + 1); K.sfx('whoosh'); K.banner(Z().ic + ' ' + Z().nome, 2200); K.diz(['', 'Vamos subir a montanha!', 'Uau! Os carris sobem para as nuvens!', 'Olha! Estamos no espaço!', 'A Lua! É a última estação!'][zona], true); } }
    } else { esperaT += dt; if (Math.random() < dt * 9) K.chuva(4); if (esperaT > 3 && (K.taps.length || K.tocou('outra') || K.tocou('salta'))) { comeca(0); K.banner('🚂 Agora mais rápido!', 1800); } }
    K.acaba();
  };
  function brilha(cor) { const q = ecra(x, y + 60, ZL); K.explode(q.x, q.y, 12, [cor, '#fff'], 200); }
  function bate() {
    inv = 1.5; v *= 0.45; G.shake = 0.3; K.sfx('smash'); const n = Math.min(vag.length, 2 + (D.viagens > 1 ? 1 : 0)); for (let i = 0; i < n; i++) queda.push({ e: vag.pop(), t: -i * 0.2, x: rnd(0.2, 0.8) }); K.diz(n ? 'Ai! Os bichos saíram de paraquedas!' : 'Ai! Cuidado com as barreiras!', true); const q = ecra(x, y + 40, ZL); K.explode(q.x, q.y, 22, ['#ff595e', '#ffca3a', '#adb5bd'], 300);
  }
  function chega() {
    if (vag.length >= Z().precisa) { fase = 'estacao'; esperaT = 0; passou = 0; coisas = []; K.sfx('tada'); K.chuva(50); K.banner('🚉 CHEGÁMOS À ESTAÇÃO!', 2000); K.diz('Chegámos! Podem sair, bichos!', true); }
    else { dist = 0; prox = 700; K.sfx('beep'); K.banner('🔴 Faltam ' + (Z().precisa - vag.length) + '! Outra volta!', 2200); K.diz('Faltam bichos! O sinal está vermelho. Vamos dar outra volta!', true); }
  }

  /* ---------- desenhos: a câmara está atrás do comboio ---------- */
  let E = { hor: 0, f: 1, W: 0 };
  function ecra(ex, ey, z) { const k = E.f / z, q = z / LONGE, sobe = (zona === 1 || zona === 2 ? 0.055 : zona === 3 ? 0.035 * Math.sin(dist / 1500) : 0) * E.H, cur = Math.sin(dist / 2300) * E.W * 0.16; return { x: E.W / 2 + (ex - cam) * k + q * q * cur, y: E.hor + (230 - ey) * k - q * q * sobe, k: k }; }
  function tira(c, xa, xb, za, zb, cor, ya) { const a = ecra(xa, ya || 0, za), b = ecra(xb, ya || 0, za), d = ecra(xb, ya || 0, zb), e = ecra(xa, ya || 0, zb); K.poli(c, [[a.x, a.y], [b.x, b.y], [d.x, d.y], [e.x, e.y]], cor); }
  function carruagem(c, q, cor, bicho, loco, t) {
    const k = q.k; c.save(); c.translate(q.x, q.y); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-42, -3, 84, 8); [-34, 22].forEach(function (w) { c.fillStyle = '#1f2937'; c.fillRect(w, -14, 12, 15); });
    if (loco) {
      K.caixa(c, -40, -58, 80, 48, 8, cor, 'rgba(0,0,0,.4)', 2.5); K.caixa(c, -36, -100, 72, 50, 8, '#d62839', 'rgba(0,0,0,.4)', 2.5); K.caixa(c, -44, -110, 88, 13, 6, '#ffd60a', 'rgba(0,0,0,.35)', 2); K.caixa(c, -24, -90, 48, 28, 6, '#bfeaff'); K.circ(c, 0, -72, 12, '#f2c6a0'); c.fillStyle = '#1d3557'; c.beginPath(); c.arc(0, -75, 13, Math.PI, 0); c.fill(); K.letra(c, 'ISAAC', 0, -34, 18);
      for (let i = 0; i < 4; i++) { const m = (t * 1.4 + i / 4) % 1; c.globalAlpha = (1 - m) * 0.75; K.circ(c, Math.sin(i * 2 + t) * 8, -120 - m * 70, 9 + m * 20, zona > 2 ? K.CONF[i] : '#fff'); c.globalAlpha = 1; }
      if (zona > 1) [-30, 30].forEach(function (w) { K.poli(c, [[w - 9, -8], [w + 9, -8], [w, 22 + Math.random() * 16]], '#ff9f1c'); });
    } else { if (bicho) K.emoji(c, bicho, 0, -64 + Math.sin(t * 7 + q.k) * 2, 44); K.caixa(c, -38, -50, 76, 40, 8, cor, 'rgba(0,0,0,.4)', 2.5); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-38, -34, 76, 6); }
    c.restore();
  }
  function desenhaCoisa(c, q, t) {
    const e = ecra(q.l * LARG, 0, q.z), k = e.k; if (q.z < 100) return; c.save(); c.globalAlpha = clamp((LONGE - q.z) / 350, 0, 1); c.translate(e.x, e.y); c.scale(k, k);
    if (q.t === 'lado') K.emoji(c, q.e, 0, Z().chao ? -70 : -40 + Math.sin(t + q.l) * 20, 150);
    else if (q.t === 'moeda') { const h = q.alto ? -95 : -36; K.circ(c, 0, h, 19, '#ffd60a', '#d9a400', 4); K.letra(c, '★', 0, h + 1, 20); }
    else if (q.t === 'bicho') { K.caixa(c, -34, -16, 68, 16, 6, '#fff', '#06d6a0', 4); K.emoji(c, q.e, 0, -44 - Math.abs(Math.sin(t * 5)) * 14, 58); K.emoji(c, '👋', 34, -76, 24); }
    else if (q.t === 'barreira') { c.fillStyle = '#374151'; c.fillRect(-40, -26, 8, 26); c.fillRect(32, -26, 8, 26); K.caixa(c, -48, -44, 96, 24, 5, '#fff', '#111', 2); for (let i = 0; i < 4; i++) K.poli(c, [[-46 + i * 24, -22], [-34 + i * 24, -22], [-24 + i * 24, -42], [-36 + i * 24, -42]], '#e63946'); }
    else {      // outro comboio, de frente
      const z2 = ecra(q.l * LARG, 0, q.z + 240), r = z2.k / k, dx = (z2.x - e.x) / k, dy = (z2.y - e.y) / k; K.poli(c, [[-46, -130], [46, -130], [dx + 46 * r, dy - 130 * r], [dx - 46 * r, dy - 130 * r]], '#23395d'); const lado = dx < 0 ? -1 : 1; K.poli(c, [[lado * 46, -130], [lado * 46, -6], [dx + lado * 46 * r, dy - 6 * r], [dx + lado * 46 * r, dy - 130 * r]], '#2f4f86');
      K.caixa(c, -46, -130, 92, 126, 12, '#4361ee', '#1b2a6b', 3); K.caixa(c, -34, -116, 68, 40, 8, '#cdefff'); K.circ(c, -16, -96, 5, '#222'); K.circ(c, 16, -96, 5, '#222'); K.circ(c, -28, -34, 10, '#fff7b0'); K.circ(c, 28, -34, 10, '#fff7b0'); c.fillStyle = '#ffd60a'; c.fillRect(-46, -62, 92, 9);
    } c.restore();
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), P = Z(); E.W = W; E.H = H; E.hor = H * (W > H ? 0.32 : 0.36); E.f = (H * 0.96 - E.hor) * 205 / 230; cam = x * 0.55;
    const g = c.createLinearGradient(0, 0, 0, P.chao ? E.hor : H); g.addColorStop(0, P.ceu[0]); g.addColorStop(1, P.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (zona > 2) { for (let i = 0; i < 70; i++) K.circ(c, (i * 97.3) % W, (i * 61.7) % H, 0.8 + (i % 3) * 0.6, 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(t * 2 + i)) + ')'); K.emoji(c, zona === 4 ? '🌍' : '🌙', W * 0.76, E.hor * 0.55, Math.min(W, H) * (zona === 4 ? 0.2 : 0.12 + 0.12 * dist / COMP)); }
    else { K.circ(c, W * 0.8, E.hor * 0.45, 26, '#fff3b0'); for (let i = 0; i < 5; i++) G.gfx.cloud(c, ((i * 0.23 + t * 0.008) % 1.2 - 0.1) * W, (zona === 2 ? H * 0.2 : E.hor * 0.3) + i * (zona === 2 ? H * 0.14 : 16), zona === 2 ? 50 : 24, 0.75); if (zona === 1) for (let i = 0; i < 7; i++) K.poli(c, [[W * (i / 6 - 0.16), E.hor + 4], [W * i / 6, E.hor - 50 - (i * 37) % 50], [W * (i / 6 + 0.16), E.hor + 4]], i % 2 ? '#7d86b8' : '#8c95c4'); }
    if (P.chao) { c.fillStyle = P.chao; c.fillRect(0, E.hor - H * 0.001, W, H); const L = 320, o = dist % (L * 2); for (let z = LONGE; z > -L * 2; z -= L * 2) { const a = Math.max(100, z - o), b = Math.max(100, z - o + L); if (b > a) tira(c, -4000, 4000, a, b, P.chao2); } if (zona === 1) { c.fillStyle = P.chao; } }
    // os carris: travessas e três linhas; no céu são cor do arco-íris
    const N = 95, oz = dist % N; for (let z = LONGE - oz; z > 100; z -= N) { const i = Math.round((dist + z) / N), cor = zona === 2 || zona === 3 ? ['#ff595e', '#ff9f1c', '#ffe066', '#8ac926', '#4cc9f0', '#b388ff'][((i % 6) + 6) % 6] : zona === 4 ? '#6c7186' : '#7a5230'; [-1, 0, 1].forEach(function (l) { tira(c, l * LARG - 47, l * LARG + 47, z, z + 34, cor); }); }
    [-1, 0, 1].forEach(function (l) { [-30, 30].forEach(function (w) { for (let i = 0; i < 12; i++) { const a = 100 * Math.pow(LONGE / 100, i / 12), b = 100 * Math.pow(LONGE / 100, (i + 1) / 12); tira(c, l * LARG + w - 4, l * LARG + w + 4, a, b, zona > 2 ? '#e0f7ff' : '#d5dbe3', 3); } }); });
    const falta = COMP - dist; if (fase !== 'corre' || falta < LONGE) { const z = Math.max(fase === 'corre' ? 0 : 620, falta + ZL); if (z < LONGE + ZL) { const e = ecra(0, 0, z), ok = vag.length >= P.precisa || fase !== 'corre'; c.save(); c.translate(e.x, e.y); c.scale(e.k, e.k); c.fillStyle = '#8d5524'; c.fillRect(-220, -330, 22, 330); c.fillRect(198, -330, 22, 330); K.poli(c, [[-270, -330], [0, -430], [270, -330]], '#e63946', '#fff', 6); K.caixa(c, -190, -330, 380, 62, 10, '#fff', '#1d3557', 5); K.letra(c, 'ESTAÇÃO ' + P.ic, 0, -298, 44, '#ffd60a', 360); K.circ(c, 0, -236, 26, ok ? '#22e36b' : '#ff3b3b', '#111', 6); c.restore(); } }
    const l = coisas.map(function (q) { return { z: q.z, f: function () { desenhaCoisa(c, q, t); } }; }), pisca = inv > 0 && Math.floor(t * 14) % 2, cores = ['#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0', '#ff70a6'];
    if (!pisca) { l.push({ z: ZL, f: function () { const e = ecra(x, y, ZL); carruagem(c, e, '#e63946', null, true, t); } }); for (let i = 0; i < Math.min(5, vag.length); i++) { const z = ZL - (i + 1) * 47, h = hist.find(function (q) { return q.d <= dist - (i + 1) * 80; }) || hist[hist.length - 1] || { x: x, y: 0 }, b = vag[Math.max(0, vag.length - Math.min(5, vag.length)) + i]; l.push({ z: z, f: function () { carruagem(c, ecra(h.x, h.y, z), cores[i], b, false, t); } }); } }
    l.sort(function (a, b) { return b.z - a.z; }); l.forEach(function (q) { q.f(); });
    queda.forEach(function (q) { if (q.t < 0) return; const px = W * q.x + Math.sin(q.t * 3) * 20, py = H * (0.15 + q.t * 0.2); K.emoji(c, '🪂', px, py - 22, 44); K.emoji(c, q.e, px, py + 12, 30); });
    K.pinta(c);
    const w = Math.min(W - 150, 300), hx = sa.l + 12, hy = sa.t + 14; K.caixa(c, hx, hy, w, 62, 14, 'rgba(15,23,42,.65)'); const ok = vag.length >= P.precisa; K.letra(c, P.ic + ' ' + vag.length + ' / ' + P.precisa + (ok ? ' ✅' : ''), hx + 12, hy + 20, 21, ok ? '#7ae582' : '#fff', w - 24, 'left'); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(hx + 12, hy + 44, w - 44, 6); K.emoji(c, '🚉', hx + w - 20, hy + 44, 20); K.emoji(c, '🚂', hx + 14 + (w - 46) * clamp(dist / COMP, 0, 1), hy + 43, 22);
    for (let i = 0; i < 5; i++) K.circ(c, hx + 16 + i * 26, hy + 80, 9, i < zona ? '#22e36b' : i === zona ? '#ffd60a' : 'rgba(255,255,255,.35)', '#fff', 2); if (D.viagens) K.letra(c, '🏆 ' + D.viagens, hx + 166, hy + 80, 18);
    if (fase === 'corre') { const R = clamp(Math.min(W, H) * 0.115, 42, 62), by = H - sa.b - R - 16; K.botao(c, 'esq', sa.l + R + 14, by, R, '⬅️'); K.botao(c, 'dir', W - sa.r - R - 14, by, R, '➡️'); K.botao(c, 'salta', W > H ? W - sa.r - R * 3.5 - 14 : W / 2, by, R * 0.95, '🦘', { cor: '#ffd166' }); K.botao(c, 'apito', sa.l + R * 0.7 + 14, by - R * 2.1, R * 0.62, '📯'); }
    if (fase === 'festa') { c.fillStyle = 'rgba(5,8,30,.5)'; c.fillRect(0, 0, W, H); K.pinta(c); K.emoji(c, '🌙', W / 2, H * 0.28, Math.min(W, H) * 0.34); K.emoji(c, '🚂', W / 2, H * 0.27 + Math.sin(t * 3) * 6, Math.min(W, H) * 0.16); ['🐶', '🐻', '🦉', '👽', '🐮', '🤖', '🦊'].forEach(function (e, i) { K.emoji(c, e, W / 2 + (i - 3) * Math.min(50, W / 8), H * 0.5 - Math.abs(Math.sin(t * 5 + i)) * 24, 38); }); K.letra(c, 'MAQUINISTA DAS ESTRELAS!', W / 2, H * 0.62, 32, '#ffd60a', W - 30); K.letra(c, '🏆 ' + D.viagens + '   🐾 ' + D.bichos, W / 2, H * 0.69, 22); if (esperaT > 3) K.botao(c, 'outra', W / 2, H * 0.83, 42, '🚂', { brilha: true }); }
  };
  S.api = function () { return { fase: fase, zona: zona, dist: dist, v: v, x: x, y: y, linha: linha, vag: vag, coisas: coisas, D: D, inv: inv, comeca: comeca, LARG: LARG, ZL: ZL, COMP: COMP }; };
  G.scenes.comboio = S;
})();
