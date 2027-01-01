/* A PIZZARIA DO DINO (a Nicole e o pai, 2026-12-31): o segundo jogo de "misturar duas ideias".
   Isto é DINOSSAURO + PIZZARIA PARA GANHAR DINHEIRO: a Dina, uma dinossaura cozinheira, faz pizzas para os bichos e ganha moedas.
   Regras da Nicole (2 anos e meio): só toques, tudo grande, a voz conta e explica, nada corre mal e não há relógio.
   Tocar em qualquer sítio serve sempre: faz o passo seguinte. Parada 5 s, aparece a mão.
   Passos: massa, molho, queijo, ingredientes a contar, soprar quentinho, dar ao cliente, moedas para o porquinho.
   De 2 em 2 clientes compra-se uma coisa bonita para a pizzaria (fica guardada em 'isaac-pizzadino'). */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-pizzadino', K = G.kit('pizzadino', {}, {}), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, tom = K.tom;
  const NUM = ['', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'], NUMF = ['', 'Uma', 'Duas', 'Três', 'Quatro', 'Cinco'];
  const ING = [{ ic: '🍅', q: 'tomate' }, { ic: '🍄', q: 'cogumelos' }, { ic: '🌽', q: 'milho' }, { ic: '🍍', q: 'ananás' }, { ic: '🍓', q: 'morangos' }, { ic: '🥦', q: 'brócolos' }, { ic: '🥕', q: 'cenoura' }, { ic: '🍌', q: 'banana' }];
  const BICHOS = [
    { q: 'gato', nome: 'O gatinho', cor: '#f0a04b', b: '#ffe9cf' }, { q: 'urso', nome: 'O ursinho', cor: '#b98a5e', b: '#ecd2b0' }, { q: 'coelho', nome: 'O coelhinho', cor: '#f3dfe6', b: '#ffffff' },
    { q: 'dino', nome: 'O dinossauro bebé', cor: '#6cc3f0', b: '#e4f6ff' }, { q: 'porco', nome: 'O porquinho', cor: '#ffb3c6', b: '#ffd9e2' }, { q: 'rato', nome: 'O ratinho', cor: '#b9c0cc', b: '#eef1f5' },
    { q: 'panda', nome: 'O panda', cor: '#f7f7f5', b: '#ffffff' }, { q: 'sapo', nome: 'O sapinho', cor: '#7ccf5b', b: '#e2f8d3' }];
  const LOJA = [{ ic: '🎈', q: 'balões' }, { ic: '🌻', q: 'flores' }, { ic: '💡', q: 'luzinhas' }, { ic: '🧸', q: 'um ursinho' }, { ic: '🌈', q: 'um arco-íris' }, { ic: '🐠', q: 'um peixinho' }, { ic: '🪁', q: 'um papagaio' }, { ic: '🎠', q: 'um carrossel' }, { ic: '⛲', q: 'uma fonte' }];
  const PASSOS = [
    { id: 'massa', n: 3, fala: 'Vamos fazer a massa! Toca, toca, toca!', ajuda: 'Toca na massa!' },
    { id: 'molho', n: 1, fala: 'Agora o molho de tomate! Toca!', ajuda: 'Toca, para pôr o molho!' },
    { id: 'queijo', n: 1, fala: 'Agora o queijo! Toca!', ajuda: 'Toca, para pôr o queijo!' },
    { id: 'ing', n: 5, fala: '', ajuda: 'Toca na pizza!' },
    { id: 'sopro', n: 1, fala: 'A Dina sopra quentinho! Toca!', ajuda: 'Toca na Dina!' },
    { id: 'dar', n: 1, fala: 'Está pronta! Toca, para dar a pizza!', ajuda: 'Dá a pizza! Toca!' },
    { id: 'moedas', n: 3, fala: 'Moedas! Toca, para guardar no porquinho!', ajuda: 'Toca nas moedas!' },
    { id: 'loja', n: 1, fala: 'Já temos tantas moedas! Escolhe uma coisa bonita!', ajuda: 'Escolhe! Toca!' }];
  let D, passo, n, cli, ing, tempo, ft, parado, mao, espera, massa, molho, queijo, tops, quente, voo, porco, vend, ops, pulo, ultimo;

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { m: g.m || 0, tem: g.tem || [] }; K.reset(); tempo = 0; vend = 0; ultimo = -1; pulo = 0; cliente(); };
  S.exit = function () { K.guarda(GUARDA, D); if (G.audio.cala) G.audio.cala(); };
  function id() { return PASSOS[passo].id; }
  function deit() { return G.W > G.H; }
  function cliente() { let i = Math.floor(rnd(0, 8)); if (i === ultimo) i = (i + 1) % 8; ultimo = i; cli = { b: BICHOS[i], x: 0, sai: 0, come: 0 }; ing = ING[Math.floor(rnd(0, ING.length))]; massa = 0; molho = queijo = 0; tops = []; quente = 0; voo = -1; porco = []; ops = null; vai(0); K.diz('Olá, ' + cli.b.nome.replace(/^O /, '') + '! ' + cli.b.nome + ' quer uma pizza de ' + ing.q + '!', true); espera = 2.6; }
  function vai(p) { passo = p; n = 0; ft = 0; parado = 0; mao = 0; espera = 0.35; }
  function mede() {
    const W = G.W, H = G.H, d = deit(), bal = H * (d ? 0.6 : 0.58), r = d ? Math.min(W * 0.15, H * 0.25) : Math.min(W * 0.33, H * 0.17), h = d ? Math.min(H * 0.44, W * 0.27) : Math.min(H * 0.29, W * 0.5);
    return { d: d, bal: bal, r: r, h: h, px: W * 0.5, py: d ? H * 0.765 : H * 0.72, dx: W * (d ? 0.19 : 0.24), cx: W * (d ? 0.81 : 0.77), pc: [W * (d ? 0.09 : 0.15), H * (d ? 0.86 : 0.91)] };
  }
  function brilho(x, y, l) { for (let i = 0; i < 9; i++) K.part(x + rnd(-26, 26), y + rnd(-20, 20), { vx: rnd(-90, 90), vy: rnd(-190, -50), g: 160, d: rnd(0.8, 1.4), r: rnd(16, 26), txt: K.esc(l) }); }

  function toque(q) {
    parado = 0; mao = 0; const m = mede(), i = id(); if (espera > 0) { K.explode(q.x, q.y, 5); return; } n++; pulo = 1;
    if (i === 'massa') { K.sfx('boing'); K.diz(NUM[n] + '!', true); brilho(m.px, m.py, ['🤍', '✨']); }
    else if (i === 'molho') { K.sfx('splash'); K.diz('Molho vermelho!', true); }
    else if (i === 'queijo') { K.sfx('sparkle'); K.diz('Queijo! Hum, que bom!', true); for (let k = 0; k < 14; k++) K.part(m.px + rnd(-m.r, m.r) * 0.7, m.py - m.r * 1.1 + rnd(-30, 10), { vy: rnd(120, 220), d: 0.45, r: rnd(4, 7), cor: '#ffe27a', q: true, va: 4 }); }
    else if (i === 'ing') { const a = (n - 1) / 5 * TAU - 1.2, x = Math.cos(a) * 0.52, y = Math.sin(a) * 0.52; tops.push({ x: n === 5 ? 0 : x, y: n === 5 ? 0 : y, t: 0 }); K.sfx('pop'); K.diz(NUM[n] + '!', true); }
    else if (i === 'sopro') { quente = 0.001; K.sfx('roar'); K.diz('Fuuu! Que quentinho!', true); }
    else if (i === 'dar') { voo = 0; K.sfx('whoosh'); }
    else if (i === 'moedas') { porco.push({ k: n - 1, t: 0 }); D.m++; K.sfx('coin'); K.diz(NUMF[n] + (n > 1 ? ' moedas!' : ' moeda!'), true); }
    else if (i === 'loja') { let j = 0, b = 1e9; ops.forEach(function (o, k) { const s = lojaXY(k), d = Math.hypot(s[0] - q.x, s[1] - q.y); if (d < b) { b = d; j = k; } }); const o = LOJA[ops[j]]; D.tem.push(ops[j]); if (D.tem.length > 6) D.tem.shift(); ops = [ops[j]]; K.sfx('tada'); K.chuva(40); K.diz('Compraste ' + o.q + '! Que linda pizzaria, Nicole!', true); K.guarda(GUARDA, D); G.addStars(1); }
    if (n >= PASSOS[passo].n) espera = { massa: 0.9, molho: 1.3, queijo: 1.5, ing: 1.2, sopro: 2, dar: 3.4, moedas: 1.7, loja: 3.2 }[i]; else espera = 0.16;
  }
  function seguinte() {
    const i = id(); if (i === 'moedas') { vend++; if (vend % 2 === 0) { vai(7); const l = LOJA.map(function (o, k) { return k; }).filter(function (k) { return D.tem.indexOf(k) < 0; }), f = []; while (f.length < 3) f.push(l.splice(Math.floor(rnd(0, l.length)), 1)[0]); ops = f; K.diz(PASSOS[7].fala, true); return; } cliente(); return; }
    if (i === 'loja') { cliente(); return; } vai(passo + 1); K.diz(id() === 'ing' ? 'Agora ' + ing.q + '! Toca cinco vezes!' : PASSOS[passo].fala, true);
  }
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; parado += dt; pulo = Math.max(0, pulo - dt * 2.5); cli.x = Math.min(1, cli.x + dt / 1.3);
    massa = lerp(massa, passo > 0 ? 1 : n / 3, Math.min(1, dt * 7)); molho = lerp(molho, passo > 1 || passo === 1 && n ? 1 : 0, Math.min(1, dt * 4)); queijo = lerp(queijo, passo > 2 || passo === 2 && n ? 1 : 0, Math.min(1, dt * 4)); if (quente > 0) quente = Math.min(1, quente + dt / 1.6);
    for (const q of tops) q.t += dt; for (const q of porco) q.t += dt;
    if (voo >= 0) { const a = voo; voo += dt; if (a < 0.8 && voo >= 0.8) { K.sfx('nhac'); K.diz('Nham, nham, nham!', true); } if (voo > 0.8 && voo < 2.2) { cli.come = 1; if (Math.random() < dt * 9) { const m = mede(); K.part(m.cx + rnd(-20, 20), m.bal - m.h * 0.3, { vx: rnd(-90, 90), vy: rnd(-120, -20), g: 400, d: 0.6, r: rnd(3, 6), cor: '#e9b44c' }); } } else cli.come = 0; if (a < 2.2 && voo >= 2.2) { const m = mede(); K.sfx('giggle'); K.diz('Que delícia! Obrigado!', true); brilho(m.cx, m.bal - m.h * 0.6, ['💛', '💖', '😋']); } }
    if (espera > 0) { const c = n >= PASSOS[passo].n; espera -= dt; if (espera <= 0 && c) { seguinte(); K.acaba(); return; } }
    for (const q of K.taps) toque(q); if (parado > 5) { parado = -4; mao = 3.5; K.diz(PASSOS[passo].ajuda, true); } mao = Math.max(0, mao - dt); K.acaba();
  };

  /* ---------------- os bichos ---------------- */
  function bola3(c, x, y, rx, ry, cor, rot) { const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.45, rx * 0.1, x, y, Math.max(rx, ry) * 1.15); g.addColorStop(0, tom(cor, 1.25)); g.addColorStop(0.55, cor); g.addColorStop(1, tom(cor, 0.74)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill(); }
  function olhos(c, dx, y, r, t) { const p = t % 3.6 < 0.13; [-1, 1].forEach(function (l) { if (p) { c.strokeStyle = '#2a1c14'; c.lineWidth = r * 0.4; c.lineCap = 'round'; c.beginPath(); c.arc(l * dx, y, r * 0.8, 0.3, Math.PI - 0.3); c.stroke(); } else { K.circ(c, l * dx, y, r, '#fff'); K.circ(c, l * dx, y + r * 0.08, r * 0.78, '#33211a'); K.circ(c, l * dx, y + r * 0.1, r * 0.45, '#0d0806'); K.circ(c, l * dx - r * 0.3, y - r * 0.32, r * 0.3, '#fff'); } }); }
  function boca(c, y, l, aberta, t) { if (aberta) { const a = 0.55 + 0.45 * Math.abs(Math.sin(t * 13)); c.fillStyle = '#7a2030'; c.beginPath(); c.ellipse(0, y + l * 0.3, l, l * 0.85 * a, 0, 0, TAU); c.fill(); c.fillStyle = '#ff7f93'; c.beginPath(); c.ellipse(0, y + l * (0.3 + 0.45 * a), l * 0.6, l * 0.32 * a, 0, 0, TAU); c.fill(); } else { c.fillStyle = '#7a2030'; c.beginPath(); c.moveTo(-l, y); c.quadraticCurveTo(0, y + l * 0.45, l, y); c.quadraticCurveTo(l * 0.7, y + l * 1.15, 0, y + l * 1.15); c.quadraticCurveTo(-l * 0.7, y + l * 1.15, -l, y); c.fill(); c.fillStyle = '#ff7f93'; c.beginPath(); c.ellipse(0, y + l * 0.85, l * 0.5, l * 0.27, 0, 0, TAU); c.fill(); } }
  // cliente visto de frente: 100 de altura, base em (0,0)
  function bicho(c, q, x, y, h, t, o) {
    const u = h / 100, a = Math.sin(t * 2.4) * 1.4; c.save(); c.translate(x, y); c.scale(u, u); const O = q.cor, k = q.q;
    if (k === 'dino') { bola3(c, 30, -12, 22, 9, O, -0.5); } bola3(c, 0, -22, 27, 30, O); bola3(c, 0, -18, 17, 22, q.b); [-1, 1].forEach(function (l) { c.save(); c.translate(l * 23, -32); c.rotate(l * (-0.7 - (o.feliz ? 1.1 + Math.sin(t * 12) * 0.3 : 0))); bola3(c, 0, 11, 7, 14, k === 'panda' ? '#2b2b30' : O); c.restore(); }); c.translate(0, -64 + a);
    if (k === 'gato') [-1, 1].forEach(function (l) { K.poli(c, [[l * 27, -4], [l * 25, -34], [l * 6, -21]], O); K.poli(c, [[l * 22, -11], [l * 22, -27], [l * 11, -20]], '#ff9db4'); }); else if (k === 'coelho') [-1, 1].forEach(function (l) { bola3(c, l * 11, -38, 8, 23, O, l * 0.14); bola3(c, l * 11, -36, 4, 16, '#ff9db4', l * 0.14); }); else if (k === 'rato') [-1, 1].forEach(function (l) { bola3(c, l * 23, -20, 15, 15, O); bola3(c, l * 23, -20, 9, 9, '#ff9db4'); });
    else if (k === 'urso' || k === 'panda') [-1, 1].forEach(function (l) { bola3(c, l * 21, -20, 10, 10, k === 'panda' ? '#2b2b30' : O); }); else if (k === 'porco') [-1, 1].forEach(function (l) { K.poli(c, [[l * 26, -8], [l * 27, -28], [l * 9, -20]], tom6(O, 0.88)); }); else if (k === 'sapo') [-1, 1].forEach(function (l) { bola3(c, l * 14, -21, 11, 11, O); }); else for (let i = -2; i <= 2; i++) K.poli(c, [[i * 9 - 6, -21 + Math.abs(i) * 3], [i * 10, -35 + Math.abs(i) * 5], [i * 9 + 6, -21 + Math.abs(i) * 3]], '#ff9f1c');
    bola3(c, 0, 0, 31, 26, O); if (k === 'panda') [-1, 1].forEach(function (l) { bola3(c, l * 12, -3, 9, 10, '#2b2b30', l * 0.4); }); bola3(c, 0, 10, 17, 12, q.b); olhos(c, k === 'sapo' ? 14 : 12, k === 'sapo' ? -22 : -3, 6.4, t + 1);
    if (k === 'porco') { bola3(c, 0, 5, 9, 6.5, '#ff8fab'); K.circ(c, -3, 5, 1.7, '#b04a68'); K.circ(c, 3, 5, 1.7, '#b04a68'); } else if (k !== 'sapo') { c.fillStyle = k === 'gato' || k === 'coelho' || k === 'rato' ? '#ff7f9c' : '#2a1c18'; c.beginPath(); c.ellipse(0, 4, 4, 3, 0, 0, TAU); c.fill(); } boca(c, k === 'porco' ? 13 : 9, 6.5, o.come, t); [-1, 1].forEach(function (l) { K.circ(c, l * 21, 8, 4.4, 'rgba(255,110,130,.35)'); }); if (o.come) { K.emoji(c, '🍕', 0, 17, 17); }
    c.restore();
  }
  function tom6(cor, k) { const v = parseInt(cor.slice(1), 16), f = function (q) { return Math.round(clamp(q * k, 0, 255)).toString(16).padStart(2, '0'); }; return '#' + f(v >> 16) + f((v >> 8) & 255) + f(v & 255); }
  // a Dina: verde, com barriga clara, laço cor-de-rosa e chapéu de cozinheira
  function dina(c, x, y, h, t, o) {
    const u = h / 100, V = '#57c26a', a = Math.sin(t * 3) * 1.2; c.save(); c.translate(x, y - Math.sin(o.pulo * Math.PI) * h * 0.07); c.scale(u, u);
    c.save(); c.translate(-22, -8); c.rotate(Math.sin(t * 4) * 0.12); bola3(c, -14, 0, 24, 9, V, 0.35); for (let i = 0; i < 3; i++) K.poli(c, [[-8 - i * 9, -7 + i], [-13 - i * 9, -17 + i * 2], [-18 - i * 9, -5 + i * 2]], '#ffb03a'); c.restore();
    bola3(c, 0, -22, 26, 30, V); bola3(c, 0, -19, 18, 23, '#eafbd0'); c.fillStyle = '#ffffff'; K.rr(c, -16, -31, 32, 30, 7); c.fill(); c.strokeStyle = '#ff8fb8'; c.lineWidth = 2; c.stroke(); K.emoji(c, '🍕', 0, -15, 15);
    [-1, 1].forEach(function (l) { c.save(); c.translate(l * 23, -34); c.rotate(l * (-0.55 - o.pulo * 1.4)); bola3(c, 0, 9, 6.5, 13, V); c.restore(); }); c.translate(0, -65 + a); c.rotate(o.sopra ? 0.16 : Math.sin(t * 1.7) * 0.04);
    for (let i = 0; i < 4; i++) K.poli(c, [[-25 - i * 0.6, -14 + i * 11], [-37, -9 + i * 11], [-26, -3 + i * 11]], '#ffb03a'); bola3(c, 0, 0, 30, 25, V); bola3(c, 3, 10, 24, 15, '#7bd98a'); K.circ(c, -5, 5, 1.7, '#2f7a3f'); K.circ(c, 11, 5, 1.7, '#2f7a3f'); c.save(); c.translate(2, 0); olhos(c, 13, -8, 7.4, t); c.restore();
    c.save(); c.translate(3, 0); if (o.sopra) { c.fillStyle = '#7a2030'; c.beginPath(); c.ellipse(6, 14, 7, 6, 0, 0, TAU); c.fill(); } else boca(c, 11, 9, false, t); c.restore(); K.circ(c, -18, 7, 4.6, 'rgba(255,110,130,.4)'); K.circ(c, 24, 7, 4.6, 'rgba(255,110,130,.4)');
    c.fillStyle = '#ffffff'; K.rr(c, -17, -34, 34, 13, 4); c.fill(); bola3(c, -11, -40, 11, 10, '#ffffff'); bola3(c, 11, -40, 11, 10, '#ffffff'); bola3(c, 0, -45, 13, 12, '#ffffff'); c.fillStyle = '#ff6fa5'; c.save(); c.translate(17, -24); c.beginPath(); c.moveTo(0, 0); c.lineTo(-10, -7); c.lineTo(-10, 7); c.closePath(); c.moveTo(0, 0); c.lineTo(10, -7); c.lineTo(10, 7); c.closePath(); c.fill(); K.circ(c, 0, 0, 3.6, '#ff3d86'); c.restore(); c.restore();
  }
  function pizza(c, x, y, r, t, tudo) {
    const m = tudo ? 1 : massa, R = r * (0.42 + 0.58 * m), a = 0.62 + (1 - m) * 0.25; c.save(); c.translate(x, y); c.scale(1, a); K.circ(c, 0, R * 0.1, R * 1.03, 'rgba(60,30,10,.25)');
    const q = tudo ? 1 : quente; bola3(c, 0, 0, R, R, q > 0.5 ? '#d9983f' : '#f3dcae'); if (m > 0.5) K.circ(c, 0, 0, R * 0.86, q > 0.5 ? '#e6b05c' : '#f8e8c6'); const mo = tudo ? 1 : molho, qu = tudo ? 1 : queijo; if (mo > 0.02) K.circ(c, 0, 0, R * 0.82 * mo, '#d8412f');
    if (qu > 0.02) { c.fillStyle = q > 0.5 ? '#ffcf4f' : '#ffe79a'; c.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * TAU, e = R * qu * (0.73 + 0.045 * Math.sin(an * 7)); c.lineTo(Math.cos(an) * e, Math.sin(an) * e); } c.fill(); for (let i = 0; i < 9; i++) K.circ(c, Math.cos(i * 2.4) * R * 0.2 * Math.sqrt(i) * qu, Math.sin(i * 2.4) * R * 0.2 * Math.sqrt(i) * qu, R * 0.05, q > 0.5 ? '#e89a2c' : '#fff3c4'); }
    c.scale(1, 1 / a); for (const p of tops) { const s = Math.min(1, p.t / 0.35); K.emoji(c, ing.ic, p.x * R * 0.95, p.y * R * 0.95 * a - (1 - s) * r * 1.6, R * 0.36 * (1 + 0.4 * Math.sin(Math.min(1, p.t / 0.6) * Math.PI))); }
    if (q > 0.3 && !tudo || tudo) for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); const X = (i - 1) * R * 0.4, Y = -R * 0.75 - ((t * 30 + i * 9) % 26); c.moveTo(X, Y); c.quadraticCurveTo(X + 9, Y - 9, X, Y - 18); c.quadraticCurveTo(X - 9, Y - 27, X, Y - 36); c.stroke(); } c.restore();
  }
  function lojaXY(k) { const l = ops.length, W = G.W, H = G.H; return deit() ? [W * (0.5 + (k - (l - 1) / 2) * 0.24), H * 0.5] : [W * (0.5 + (k - (l - 1) / 2) * 0.31), H * 0.42]; }

  function sala(c, t, m) {
    const W = G.W, H = G.H, g = c.createLinearGradient(0, 0, 0, m.bal); g.addColorStop(0, '#ffe3b8'); g.addColorStop(1, '#ffd092'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < W; x += 64) c.fillRect(x, 0, 32, m.bal);
    // a janela com o vulcão ao fundo
    const jw = m.d ? W * 0.27 : W * 0.4, jh = m.d ? H * 0.34 : H * 0.17, jx = W * 0.5 - jw / 2, jy = m.d ? H * 0.16 : H * 0.2; c.save(); c.fillStyle = '#ffffff'; K.rr(c, jx - 9, jy - 9, jw + 18, jh + 18, 14); c.fill(); K.rr(c, jx, jy, jw, jh, 8); c.clip(); const ce = c.createLinearGradient(0, jy, 0, jy + jh); ce.addColorStop(0, '#6cc3f5'); ce.addColorStop(1, '#d8f3ff'); c.fillStyle = ce; c.fillRect(jx, jy, jw, jh); K.poli(c, [[jx + jw * 0.5, jy + jh], [jx + jw * 0.68, jy + jh * 0.34], [jx + jw * 0.78, jy + jh * 0.34], [jx + jw, jy + jh]], '#a9765a'); K.circ(c, jx + jw * 0.73, jy + jh * (0.22 - 0.04 * Math.sin(t)), jh * 0.1, '#ffffff'); K.circ(c, jx + jw * 0.8, jy + jh * 0.12, jh * 0.08, '#ffffff'); for (let i = 0; i < 6; i++) K.circ(c, jx + jw * i / 5, jy + jh * 1.05, jh * 0.24, i % 2 ? '#6fc05a' : '#5bae4c'); K.emoji(c, '🦕', jx + jw * (0.2 + 0.05 * Math.sin(t * 0.5)), jy + jh * 0.68, jh * 0.42); c.restore();
    // o toldo às riscas
    const th = m.d ? H * 0.1 : H * 0.06, n2 = 12; for (let i = 0; i < n2; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff5d6c'; const x = W * i / n2, w = W / n2 + 1; c.fillRect(x, 0, w, th * 0.6); c.beginPath(); c.arc(x + w / 2, th * 0.6, w / 2, 0, Math.PI); c.fill(); }
    // o que já se comprou
    const S2 = m.d ? [[0.33, 0.3], [0.67, 0.3], [0.04, 0.42], [0.96, 0.42], [0.33, 0.52], [0.67, 0.52]] : [[0.12, 0.25], [0.88, 0.25], [0.12, 0.34], [0.88, 0.34], [0.36, 0.42], [0.62, 0.42]]; D.tem.forEach(function (k, i) { const s = S2[i % 6], z = (m.d ? H * 0.12 : W * 0.12) * (1 + 0.05 * Math.sin(t * 2 + i)); K.emoji(c, LOJA[k].ic, W * s[0], H * s[1] + Math.sin(t * 1.6 + i) * 4, z); });
  }
  function balcao(c, m) {
    const W = G.W, H = G.H, g = c.createLinearGradient(0, m.bal, 0, H); g.addColorStop(0, '#d99a5b'); g.addColorStop(1, '#a9683a'); c.fillStyle = g; c.fillRect(0, m.bal, W, H); c.fillStyle = '#f0bd82'; c.fillRect(0, m.bal, W, H * 0.022); c.fillStyle = 'rgba(90,45,15,.16)'; for (let i = 1; i < 5; i++) c.fillRect(0, m.bal + (H - m.bal) * i / 5, W, 3); c.fillStyle = '#fff'; c.save(); c.translate(m.px, m.py + m.r * 0.08); c.scale(1, 0.62); K.circ(c, 0, 0, m.r * 1.2, '#f7f3ea', '#ff8fb8', 5); c.restore();
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), m = mede(), i = id(); sala(c, t, m); const e = cli.x, ch = 1 - Math.pow(1 - e, 3);
    bicho(c, cli.b, lerp(W + m.h, m.cx, ch), m.bal + m.h * 0.07 - Math.abs(Math.sin(e * 14)) * m.h * 0.08 * (1 - e) - (voo > 2.2 ? Math.abs(Math.sin(t * 7)) * m.h * 0.09 : 0), m.h, t, { come: cli.come, feliz: voo > 2.2 });
    const sopra = i === 'sopro' && quente > 0 && quente < 0.95; dina(c, m.dx, m.bal + m.h * 0.07, m.h * 1.08, t, { pulo: pulo, sopra: sopra });
    // o balão com o pedido
    if (e > 0.8 && passo < 6) { const r = m.h * 0.2, x = m.cx - m.h * 0.52, y = m.bal - m.h * 0.9; K.circ(c, x + r * 0.95, y + r * 0.95, r * 0.2, '#fff'); K.circ(c, x, y, r, '#fff'); K.emoji(c, '🍕', x - r * 0.28, y - r * 0.05, r * 0.85); K.emoji(c, ing.ic, x + r * 0.42, y + r * 0.18, r * 0.75); }
    balcao(c, m); const P = i === 'dar' && voo >= 0 ? Math.min(1, voo / 0.8) : 0; if (voo < 0.8) pizza(c, lerp(m.px, m.cx, P), lerp(m.py, m.bal - m.h * 0.4, P) - Math.sin(P * Math.PI) * H * 0.2, m.r * (1 - 0.6 * P), t);
    if (sopra) for (let k = 0; k < 12; k++) { const u = (t * 1.6 + k / 12) % 1, x0 = m.dx + m.h * 0.12, y0 = m.bal - m.h * 0.48; c.globalAlpha = 0.8 * (1 - u); K.circ(c, lerp(x0, m.px, u), lerp(y0, m.py - m.r * 0.2, u) + Math.sin(k * 4) * m.r * 0.4 * u, m.r * (0.08 + 0.26 * u), ['#ffd166', '#ff9f1c', '#ff6b4a'][k % 3]); c.globalAlpha = 1; }
    // o porquinho e as moedas
    const z = m.d ? H * 0.17 : W * 0.2, ult = porco.length ? porco[porco.length - 1].t : 9, px = m.pc[0] + sa.l, py = m.pc[1] - sa.b; K.emoji(c, '🐷', px, py, z * (1 + 0.16 * Math.max(0, 1 - Math.abs(ult - 0.6) * 4))); const tx = String(D.m); K.circ(c, px + z * 0.52, py - z * 0.42, z * 0.3, '#ffd23f', '#e09a00', 3); K.letra(c, tx, px + z * 0.52, py - z * 0.41, z * (tx.length > 2 ? 0.22 : 0.32), '#7a4a00', z * 0.5);
    if (i === 'moedas') for (let k = 0; k < 3; k++) { const q = porco[k], x0 = m.px + (k - 1) * m.r * 0.95, y0 = m.py; if (q && q.t > 0.6) continue; const u = q ? q.t / 0.6 : 0, x = lerp(x0, px, u), y = lerp(y0, py - z * 0.3, u) - Math.sin(u * Math.PI) * H * 0.22 - (q ? 0 : Math.abs(Math.sin(t * 3 + k)) * 8), r = m.r * 0.36 * (1 - u * 0.4); c.save(); c.translate(x, y); c.scale(q ? Math.cos(u * 12) || 0.1 : 1, 1); K.circ(c, 0, 3, r, '#b87900'); K.circ(c, 0, 0, r, '#ffd23f', '#e8a800', r * 0.14); K.emoji(c, '⭐', 0, 1, r * 1.05); c.restore(); }
    if (i === 'loja' && ops) { c.fillStyle = 'rgba(60,20,60,.35)'; c.fillRect(0, 0, W, H); const r = m.d ? H * 0.2 : W * 0.145; ops.forEach(function (o, k) { const s = lojaXY(k), y = s[1] + Math.sin(t * 2.5 + k) * 6, rr = ops.length === 1 ? r * 1.35 : r; K.circ(c, s[0], y + 5, rr, 'rgba(0,0,0,.25)'); K.circ(c, s[0], y, rr, '#fff7e0', ['#ff8fb8', '#ffd23f', '#6cc3f0'][k % 3], 7); K.emoji(c, LOJA[o].ic, s[0], y, rr * 1.15); }); }
    if (mao > 0) { let x = m.px, y = m.py; if (i === 'sopro') { x = m.dx; y = m.bal - m.h * 0.4; } if (i === 'loja') { x = lojaXY(0)[0]; y = lojaXY(0)[1]; } K.emoji(c, '👆', x + 10, y + m.r * 0.5 + Math.sin(t * 7) * 10, m.r * 0.85); }
    // os passos, em desenhos
    const l = ['🤍', '🍅', '🧀', ing.ic, '🔥', '😋', '🪙'], d = clamp(Math.min(W, H) * 0.042, 14, 22), yc = H - sa.b - d - 9; if (passo < 7) l.forEach(function (q, k) { const x = (m.d ? W * 0.83 : W / 2) + (k - 3) * d * (m.d ? 2.15 : 2.4); K.circ(c, x, yc, d * (k === passo ? 1.18 : 1), k < passo ? '#ffd166' : k === passo ? '#fff' : 'rgba(255,255,255,.4)', '#fff', 2); c.globalAlpha = k > passo ? 0.55 : 1; K.emoji(c, q, x, yc + 1, d * 1.15); c.globalAlpha = 1; });
    K.pinta(c);
  };
  S.api = function () { return { D: D, passo: passo, id: id(), n: n, espera: espera, cli: cli, vend: vend, vai: vai, mede: mede }; };
  G.scenes.pizzadino = S;
})();
