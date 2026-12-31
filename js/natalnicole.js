/* O NATAL DA NICOLE (o Isaac por voz, 2026-12-30: "consegues fazer também um jogo aí da Nicole?").
   Regras da Nicole (2 anos e meio): só toques, tudo grande, a voz conta e explica, nada corre mal e não há relógio.
   Seis brincadeiras seguidas, sempre a rodar: enfeitar a árvore, boneco de neve, presentes, renas, sinos e chaminés.
   Tocar em qualquer sítio serve: escolhe-se o que está mais perto e ainda falta. Parada 5 s, aparece a mão.
   Nos sinos cada toque dá a nota seguinte da canção, por isso sai sempre a música certa. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, K = G.kit('natalnicole', {}, {}), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const NUM = ['', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'];
  const CORES = ['#ff4d5e', '#ffd23f', '#4cc9f0', '#ff8fd0', '#9b5de5', '#ff9f1c', '#57e07a'], NC = ['vermelha', 'amarela', 'azul', 'cor-de-rosa', 'roxa', 'cor de laranja', 'verde'];
  const JOGOS = [
    { id: 'arvore', ic: '🎄', fala: 'Vamos enfeitar a árvore de Natal! Toca!', ajuda: 'Toca na árvore!', fim: 'Que árvore tão linda!' },
    { id: 'neve', ic: '⛄', fala: 'Vamos fazer um boneco de neve! Toca!', ajuda: 'Toca, para fazer o boneco!', fim: 'Olá, boneco de neve! Ele está a dançar!' },
    { id: 'prendas', ic: '🎁', fala: 'Tantos presentes! Toca, para abrir!', ajuda: 'Toca num presente!', fim: 'Abriste todos os presentes!' },
    { id: 'renas', ic: '🥕', fala: 'As renas têm fome! Toca, para lhes dares uma cenoura!', ajuda: 'Toca na rena!', fim: 'As renas estão tão contentes!' },
    { id: 'sinos', ic: '🔔', fala: 'Vamos tocar os sinos! Toca!', ajuda: 'Toca num sino!', fim: 'Que música tão bonita!' },
    { id: 'casas', ic: '🏠', fala: 'Vamos ajudar o Pai Natal! Toca numa casa!', ajuda: 'Toca numa casa!', fim: 'Feliz Natal, Nicole!' }];
  const SURP = [['🧸', 'Um ursinho'], ['🐶', 'Um cãozinho'], ['🐱', 'Um gatinho'], ['🦆', 'Um patinho'], ['🐰', 'Um coelhinho'], ['⚽', 'Uma bola'], ['🚗', 'Um carrinho'], ['🦄', 'Um unicórnio']];
  const NEVE = ['Uma bola grande', 'Outra bola', 'A cabeça', 'Os olhinhos', 'O nariz de cenoura', 'O cachecol', 'Os braços', 'O chapéu'];
  const MUSICA = [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2], NOTAS = [523.25, 587.33, 659.25, 698.46, 783.99];
  let jogo, alvos, fase, ft, tempo, parado, fala, feitos, extra, trenoX, trenoY;

  S.enter = function () { K.reset(); tempo = 0; trenoX = null; comeca(0); };
  S.exit = function () { if (G.audio.cala) G.audio.cala(); };
  function id() { return JOGOS[jogo].id; }
  function deit() { return G.W > G.H; }
  function topo() { return (K.sa ? K.sa.t : 0) + (deit() ? 78 : 140); }
  function chao() { return G.H * (deit() ? 0.88 : 0.84); }
  function comeca(i) {
    jogo = i; fase = 'joga'; ft = 0; parado = 0; fala = 0; feitos = 0; alvos = []; extra = Math.floor(rnd(0, 8)); K.parts = [];
    const n = { arvore: 9, neve: 8, prendas: 5, renas: 3, sinos: 5, casas: 4 }[id()]; for (let k = 0; k < n; k++) alvos.push({ k: k, ok: false, t: -1, s: rnd(0, 6), c: (k + extra) % 7 }); K.diz(JOGOS[i].fala, true);
  }
  // tamanho e sítio de cada coisa, calculados na hora para aguentar virar o telemóvel
  function arv() { const h = Math.min(chao() - topo() - 10, G.W * 1.15); return { x: G.W * (deit() ? 0.5 : 0.5), y: chao(), h: h }; }
  function sitio(a) {
    const W = G.W, H = G.H, d = deit(), g = chao(), k = a.k, q = id();
    if (q === 'arvore') { const v = arv(), p = [[0, -0.99], [-0.05, -0.76], [0.09, -0.63], [-0.13, -0.55], [0.03, -0.48], [0.2, -0.38], [-0.2, -0.31], [0, -0.27], [-0.3, -0.19], [0.26, -0.19]][k + 1]; return [v.x + p[0] * v.h * 0.85, v.y + p[1] * v.h]; }
    if (q === 'neve') return [W / 2, g - tam() * 1.3];
    if (q === 'casas') return d ? [W * (0.14 + k * 0.24), g] : [W * (k % 2 ? 0.74 : 0.26), k < 2 ? g - H * 0.2 : g];
    if (q === 'sinos') return [W * (0.5 + (k - 2) * 0.185), topo() + (H - topo()) * 0.3 + Math.abs(k - 2) * -8];
    if (q === 'renas') return d ? [W * (0.2 + k * 0.3), g] : [W * (k === 1 ? 0.66 : 0.32), g - H * [0.4, 0.2, 0][k]];
    if (d) return [W * (0.5 + (k - 2) * 0.185), g + (k % 2 ? 0 : -H * 0.04)]; return [W * [0.27, 0.73, 0.5, 0.27, 0.73][k], g - H * [0.36, 0.36, 0.18, 0, 0][k]];
  }
  function tam() { const W = G.W, H = G.H, d = deit(), q = id(); if (q === 'neve') return Math.min((chao() - topo()) / 3.2, W * 0.24); if (q === 'casas') return d ? Math.min(W * 0.19, H * 0.36) : Math.min(W * 0.4, H * 0.15); if (q === 'sinos') return Math.min(W * 0.16, H * 0.26); if (q === 'renas') return d ? Math.min(W * 0.24, H * 0.5) : Math.min(W * 0.52, H * 0.18); return d ? Math.min(W * 0.15, H * 0.36) : Math.min(W * 0.36, H * 0.15); }
  function brilho(x, y, e, n) { for (let i = 0; i < (n || 8); i++) K.part(x + rnd(-20, 20), y + rnd(-20, 20), { vx: rnd(-90, 90), vy: rnd(-200, -60), g: 160, d: rnd(0.8, 1.4), r: rnd(16, 26), txt: K.esc(e) }); }
  function perto(x, y) { let m = null, md = 9e9; for (const a of alvos) if (!a.ok || id() === 'sinos') { const s = sitio(a), d = Math.hypot(s[0] - x, s[1] - (id() === 'arvore' ? 0 : tam() * 0.5) - y); if (d < md) { md = d; m = a; } } return m; }

  function toque(p) {
    parado = 0; const q = id();
    if (fase === 'festa') { brilho(p.x, p.y, ['⭐', '❄️', '💛'], 5); K.sfx('pop'); return; }
    const a = q === 'neve' ? alvos[feitos] : perto(p.x, p.y); if (!a) return; const s = sitio(a), h = tam();
    if (q === 'sinos') { const nota = MUSICA[feitos]; a.t = 0; feitos++; if (G.audio.nota) G.audio.nota(NOTAS[nota], 0.7); brilho(s[0], s[1] + h * 0.4, ['🎵', '🎶', '⭐'], 3); if (feitos >= MUSICA.length) acabou(); return; }
    a.ok = true; a.t = 0; feitos++; const nm = NUM[feitos];
    if (q === 'arvore') { K.sfx('ping'); K.diz(nm + '! Bola ' + NC[a.c] + '!', true); brilho(s[0], s[1], ['✨', '⭐'], 4); }
    else if (q === 'neve') { K.sfx('pop'); K.diz(NEVE[feitos - 1] + '!', true); }
    else if (q === 'prendas') { const o = SURP[(a.k + extra) % 8]; K.sfx('magia'); K.diz(nm + '! ' + o[1] + '!', true); brilho(s[0], s[1] - h * 0.6, ['⭐', '💛', '✨']); }
    else if (q === 'renas') { K.sfx('nhac'); K.diz(nm + '! Nham, nham! Obrigada!', true); setTimeout(function () { if (G.scenes.natalnicole === S && document.body.classList.contains('scene-natalnicole')) K.sfx('giggle'); }, 500); }
    else { K.sfx('whee'); K.diz(nm + '! Um presente na chaminé!', true); }
    if (feitos >= alvos.length) acabou();
  }
  function acabou() { fase = 'festa'; ft = 0; G.addStars(1); }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; parado += dt; fala = Math.max(0, fala - dt); for (const a of alvos) if (a.t >= 0) a.t += dt;
    for (let i = 0; i < 6; i++) if (K.tocou('j' + i)) { K.sfx('pop'); comeca(i); K.acaba(); return; }
    for (const p of K.taps) toque(p);
    if (fase === 'joga') { if (parado > 5 && fala <= 0) { fala = 8; K.diz(JOGOS[jogo].ajuda, true); } }
    else { if (ft > 1.3 && ft - dt <= 1.3) { K.sfx('tada'); K.chuva(70); K.diz(JOGOS[jogo].fim, true); } if (ft > 6) comeca((jogo + 1) % 6); }
    const W = G.W, alvoX = id() === 'casas' && feitos ? alvos.reduce(function (m, a) { return a.t >= 0 && (!m || a.t < m.t) ? a : m; }, null) : null, ax = alvoX ? sitio(alvoX)[0] - W * 0.04 : W * 0.3; trenoX = trenoX == null ? ax : lerp(trenoX, ax, Math.min(1, dt * 5)); K.acaba();
  };

  /* ---------------- desenhar ---------------- */
  function lin(c, x0, y0, x1, y1, a, b) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function salto(t) { return t < 0 ? 1 : t < 0.5 ? 1 + Math.sin(t / 0.5 * Math.PI) * 0.35 : 1; }
  function bola(c, x, y, r, cor) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.3, cor); g.addColorStop(1, K.tom(cor, 0.6)); c.fillStyle = '#ffd166'; c.fillRect(x - r * 0.2, y - r * 1.25, r * 0.4, r * 0.4); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function dArvore(c) {
    const v = arv(), h = v.h, x = v.x, y = v.y, fest = fase === 'festa'; c.fillStyle = lin(c, x - h * 0.05, 0, x + h * 0.05, 0, '#8a5a34', '#5a3a20'); c.fillRect(x - h * 0.045, y - h * 0.12, h * 0.09, h * 0.12);
    [[0.42, -0.08, -0.45], [0.33, -0.32, -0.68], [0.23, -0.56, -0.93]].forEach(function (q) { c.fillStyle = lin(c, x - h * q[0], 0, x + h * q[0], 0, '#3aa856', '#1c6a35'); c.beginPath(); c.moveTo(x, y + h * q[2]); c.quadraticCurveTo(x + h * q[0] * 0.4, y + h * lerp(q[2], q[1], 0.7), x + h * q[0], y + h * q[1]); for (let i = 1; i <= 6; i++) c.quadraticCurveTo(x + h * q[0] * (1 - (i - 0.5) / 3), y + h * (q[1] + 0.055), x + h * q[0] * (1 - i / 3), y + h * q[1]); c.quadraticCurveTo(x - h * q[0] * 0.4, y + h * lerp(q[2], q[1], 0.7), x, y + h * q[2]); c.fill(); });
    for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5, w = [0.6, 0.46, 0.3][l]; const on = fest && Math.floor(tempo * 4 + i + l) % 2; K.circ(c, x + u * h * w, y + h * ([-0.15, -0.39, -0.63][l] + 0.05 * Math.cos(u * 3)), h * (on ? 0.014 : 0.009), on ? CORES[(i + l) % 7] : '#d8f3dc'); }
    G.gfx.star(c, x, y - h * 0.95, h * 0.075 * (fest ? 1.15 + Math.sin(tempo * 8) * 0.12 : 1), '#ffd60a', fest ? tempo : 0); for (const a of alvos) { const s = sitio(a), r = Math.max(13, h * 0.042); if (a.ok) bola(c, s[0], s[1], r * salto(a.t), CORES[a.c]); else { c.setLineDash([5, 5]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; c.beginPath(); c.arc(s[0], s[1], r * (1 + 0.08 * Math.sin(tempo * 4 + a.k)), 0, TAU); c.stroke(); c.setLineDash([]); } }
    if (deit()) pai(c, G.W * 0.17, y + 6, G.H * 0.5, 1);
  }
  function pai(c, x, y, h, d) { c.save(); c.translate(x, y); c.scale(h / 140 * d, h / 140); const w = Math.sin(tempo * (fase === 'festa' ? 9 : 4)); G.humano(c, { pa: 0, da: 0, pb: 0.1, db: 0, bA: -1.1 + w * 0.25, eA: -0.3, bB: fase === 'festa' ? -1.9 - w * 0.3 : 1.6, eB: 0.2, chao: true, t: tempo }, G.natal.pai); c.restore(); }
  function dNeve(c) {
    const x = G.W / 2, g = chao() + 8, r = tam(), n = feitos, dan = fase === 'festa'; c.save(); c.translate(x, g); if (dan) { c.rotate(Math.sin(tempo * 6) * 0.09); c.translate(0, -Math.abs(Math.sin(tempo * 6)) * r * 0.14); }
    const b = function (k, y, q) { if (n < k) { if (n === k - 1) { c.setLineDash([8, 8]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(0, y, q, 0, TAU); c.stroke(); c.setLineDash([]); } return; } const s = q * salto(alvos[k - 1].t), z = c.createRadialGradient(-s * 0.3, y - s * 0.35, s * 0.1, 0, y, s); z.addColorStop(0, '#ffffff'); z.addColorStop(1, '#bcd3f0'); c.fillStyle = z; c.beginPath(); c.arc(0, y, s, 0, TAU); c.fill(); };
    if (n >= 7) { c.strokeStyle = '#7a4f2b'; c.lineWidth = r * 0.08; c.lineCap = 'round'; const w = dan ? Math.sin(tempo * 8) * 0.3 : 0; [-1, 1].forEach(function (d) { c.beginPath(); c.moveTo(d * r * 0.5, -r * 1.65); c.lineTo(d * r * 1.25, -r * (2.05 + w * d)); c.lineTo(d * r * 1.45, -r * (2.25 + w * d)); c.moveTo(d * r * 1.25, -r * (2.05 + w * d)); c.lineTo(d * r * 1.5, -r * (2 + w * d)); c.stroke(); }); }
    b(1, -r * 0.78, r * 0.85); b(2, -r * 1.75, r * 0.6); b(3, -r * 2.45, r * 0.43); if (n >= 2) for (let i = 0; i < 2; i++) K.circ(c, 0, -r * (1.6 + i * 0.25), r * 0.05, '#2b2d42');
    if (n >= 4) { [-1, 1].forEach(function (d) { K.circ(c, d * r * 0.15, -r * 2.53, r * 0.06, '#1b1b25'); K.circ(c, d * r * 0.15 - r * 0.02, -r * 2.55, r * 0.02, '#fff'); }); c.strokeStyle = '#1b1b25'; c.lineWidth = r * 0.04; c.lineCap = 'round'; c.beginPath(); c.arc(0, -r * 2.4, r * 0.2, 0.4, Math.PI - 0.4); c.stroke(); } if (n >= 6) { c.fillStyle = '#e63946'; K.rr(c, -r * 0.42, -r * 2.16, r * 0.84, r * 0.17, r * 0.08); c.fill(); K.rr(c, r * 0.12, -r * 2.1, r * 0.19, r * 0.55, r * 0.06); c.fill(); c.fillStyle = '#fff'; c.fillRect(r * 0.12, -r * 1.76, r * 0.19, r * 0.06); }
    if (n >= 5) K.poli(c, [[-r * 0.03, -r * 2.5], [r * 0.42, -r * 2.42], [-r * 0.03, -r * 2.38]], '#ff8c1a'); if (n >= 8) { c.fillStyle = '#c1272d'; c.fillRect(-r * 0.42, -r * 2.86, r * 0.84, r * 0.1); c.fillRect(-r * 0.27, -r * 3.22, r * 0.54, r * 0.4); c.fillStyle = '#ffd166'; c.fillRect(-r * 0.27, -r * 2.94, r * 0.54, r * 0.08); } c.restore();
  }
  function dPrendas(c) { const h = tam(); for (const a of alvos) { const s = sitio(a), r = h * 0.5, cor = CORES[a.c], cor2 = CORES[(a.c + 2) % 7], y = s[1]; c.save(); c.translate(s[0], y); if (!a.ok) c.rotate(Math.sin(tempo * 5 + a.s) * 0.04); c.fillStyle = 'rgba(40,60,110,.2)'; c.beginPath(); c.ellipse(0, 2, r * 1.05, r * 0.14, 0, 0, TAU); c.fill(); if (a.ok) { const u = clamp(a.t / 0.5, 0, 1), o = SURP[(a.k + extra) % 8]; K.emoji(c, o[0], 0, -r * (0.7 + u * 0.95) - Math.abs(Math.sin(tempo * 4 + a.s)) * r * 0.15 * u, r * 1.35 * Math.max(0.2, u)); }
      c.fillStyle = lin(c, -r, 0, r, 0, K.tom(cor, 1.2), K.tom(cor, 0.75)); K.rr(c, -r * 0.9, -r * 1.05, r * 1.8, r * 1.05, r * 0.08); c.fill(); c.fillStyle = cor2; c.fillRect(-r * 0.15, -r * 1.05, r * 0.3, r * 1.05); if (a.ok) { c.translate(r * 1.02, -r * 0.12); c.rotate(1.2); c.translate(0, r * 0.1); } else c.translate(0, -r * 1.05); c.fillStyle = K.tom(cor, 1.15); K.rr(c, -r, -r * 0.3, r * 2, r * 0.32, r * 0.07); c.fill(); c.fillStyle = cor2; c.fillRect(-r * 0.15, -r * 0.3, r * 0.3, r * 0.32); if (!a.ok) { c.strokeStyle = cor2; c.lineWidth = r * 0.13; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.48, r * 0.3, r * 0.17, 0.5, 0, TAU); c.moveTo(r * 0.6, -r * 0.48); c.ellipse(r * 0.3, -r * 0.48, r * 0.3, r * 0.17, -0.5, 0, TAU); c.stroke(); } c.restore(); } }
  function dRenas(c) { const h = tam(); for (const a of alvos) { const s = sitio(a), pu = a.ok && a.t > 0.5 ? Math.abs(Math.sin(a.t * 6)) * h * 0.1 : 0, k = h / 110; c.fillStyle = 'rgba(40,60,110,.2)'; c.beginPath(); c.ellipse(s[0], s[1] + 3, h * 0.36, h * 0.05, 0, 0, TAU); c.fill(); c.save(); c.translate(s[0] - h * 0.08, s[1] - pu); c.scale(k, k); G.natal.rena(c, a.ok ? tempo * 5 : 0.5, a.k === 1); c.restore(); if (a.ok) { if (a.t < 0.7) { const u = a.t / 0.7; K.emoji(c, '🥕', s[0] + h * lerp(0.9, 0.44, Math.min(1, u * 1.6)), s[1] - h * 0.55, h * 0.3 * (1 - Math.max(0, u - 0.6) * 2)); } else K.emoji(c, '💛', s[0] + h * 0.35, s[1] - h * 1.12 - pu, h * 0.24); } else { c.globalAlpha = 0.75 + 0.25 * Math.sin(tempo * 5 + a.k); K.circ(c, s[0] - h * 0.24, s[1] - h * 0.86, h * 0.16, '#fff'); K.emoji(c, '🥕', s[0] - h * 0.24, s[1] - h * 0.85, h * 0.2); c.globalAlpha = 1; } } }
  function dSinos(c) {
    const h = tam(), W = G.W; c.strokeStyle = '#2f8f4e'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); alvos.forEach(function (a, i) { const s = sitio(a); if (i) c.lineTo(s[0], s[1] - h * 0.18); else { c.moveTo(-10, s[1] - h * 0.3); c.lineTo(s[0], s[1] - h * 0.18); } }); c.lineTo(W + 10, sitio(alvos[4])[1] - h * 0.3); c.stroke();
    for (const a of alvos) { const s = sitio(a), cor = CORES[a.k], ab = a.t >= 0 && a.t < 1.4 ? Math.sin(a.t * 14) * 0.38 * (1 - a.t / 1.4) : Math.sin(tempo * 1.6 + a.k) * 0.03; c.save(); c.translate(s[0], s[1] - h * 0.15); c.rotate(ab); K.circ(c, 0, h * 1.02, h * 0.12, '#8a5a12'); c.fillStyle = lin(c, -h * 0.45, 0, h * 0.45, 0, K.tom(cor, 1.35), K.tom(cor, 0.7)); c.beginPath(); c.moveTo(-h * 0.1, h * 0.06); c.bezierCurveTo(-h * 0.36, h * 0.14, -h * 0.26, h * 0.66, -h * 0.48, h * 0.9); c.quadraticCurveTo(0, h * 1.04, h * 0.48, h * 0.9); c.bezierCurveTo(h * 0.26, h * 0.66, h * 0.36, h * 0.14, h * 0.1, h * 0.06); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-h * 0.16, h * 0.42, h * 0.05, h * 0.2, 0.15, 0, TAU); c.fill(); c.restore(); c.save(); c.translate(s[0], s[1] - h * 0.13); [-1, 1].forEach(function (d) { c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * h * 0.3, -h * 0.24, d * h * 0.28, h * 0.02); c.quadraticCurveTo(d * h * 0.25, h * 0.16, 0, 0); c.fill(); }); K.circ(c, 0, 0, h * 0.06, '#ffd166'); c.restore(); }
    for (let i = 0; i < MUSICA.length; i++) G.gfx.star(c, W / 2 + (i - 5) * Math.min(34, W * 0.075), chao() - G.H * (deit() ? 0.03 : 0.2), Math.min(14, W * 0.032), i < feitos ? '#ffd60a' : 'rgba(255,255,255,.35)', 0); if (!deit()) pai(c, W / 2, chao() + 40, G.H * 0.2, 1);
  }
  function dCasas(c) {
    const h = tam(), sy = topo() + (deit() ? G.H * 0.13 : G.H * 0.08) + Math.sin(tempo * 2) * 6, k = Math.min(0.62, G.W / 760);
    for (const a of alvos) { const s = sitio(a), x = s[0], y = s[1], w = h * 0.84, al = h * 0.55, cor = CORES[(a.k * 2) % 7], cx = x + w * 0.24, cy = y - al - h * 0.42, luz = a.ok && a.t > 0.75; c.fillStyle = '#9a5a44'; c.fillRect(cx - h * 0.1, cy, h * 0.2, h * 0.36); c.fillStyle = '#fff'; c.fillRect(cx - h * 0.125, cy - h * 0.04, h * 0.25, h * 0.07); c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, K.tom(cor, 1.3), K.tom(cor, 0.85)); c.fillRect(x - w / 2, y - al, w, al); K.poli(c, [[x - w * 0.62, y - al], [x, y - al - h * 0.4], [x + w * 0.62, y - al]], '#fff'); K.poli(c, [[x - w * 0.42, y - al], [x, y - al - h * 0.26], [x + w * 0.42, y - al]], '#d7e5fa'); [-1, 1].forEach(function (d) { c.fillStyle = '#fff'; c.fillRect(x + d * w * 0.28 - h * 0.1, y - al * 0.82, h * 0.2, h * 0.2); c.fillStyle = luz ? '#ffe066' : '#3a4a7a'; c.fillRect(x + d * w * 0.28 - h * 0.08, y - al * 0.82 + h * 0.02, h * 0.16, h * 0.16); }); c.fillStyle = '#6b4226'; K.rr(c, x - h * 0.09, y - h * 0.27, h * 0.18, h * 0.27, h * 0.05); c.fill();
      if (a.ok && a.t < 0.8) { const u = clamp(a.t / 0.75, 0, 1); K.emoji(c, '🎁', lerp(trenoX, cx, u), lerp(sy, cy, u * u), h * 0.3); } if (luz) K.emoji(c, '💛', x, y - al - h * 0.5 - Math.sin(tempo * 4 + a.s) * 5, h * 0.26); else if (!a.ok) { K.emoji(c, '👇', cx, cy - h * 0.2 + Math.sin(tempo * 5 + a.k) * 5, h * 0.2); } }
    G.natal.treno(c, trenoX, sy, k, tempo, true);
  }
  S.draw = function (c) {
    const sa = K.desenha(), W = G.W, H = G.H, g = chao(), q = id(); if (trenoX == null) trenoX = W * 0.3;
    if (q === 'arvore' || q === 'prendas') { c.fillStyle = lin(c, 0, 0, 0, g, '#ffdf9e', '#ffc27a'); c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.22)'; for (let x = 0; x < W; x += 64) c.fillRect(x, 0, 30, g); c.fillStyle = lin(c, 0, g - 14, 0, H, '#c98a55', '#9a6236'); c.fillRect(0, g - 14, W, H); c.fillStyle = '#fff4e0'; c.fillRect(0, g - 20, W, 8); c.fillStyle = 'rgba(200,40,60,.75)'; c.beginPath(); c.ellipse(W / 2, g + (H - g) * 0.4, W * 0.42, (H - g) * 0.42, 0, 0, TAU); c.fill(); }
    else { G.natal.ceu(c, W, H, tempo, 0.2); c.fillStyle = lin(c, 0, g - 20, 0, H, '#ffffff', '#c3d6f2'); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, g - 8 + Math.sin(x * 0.012) * 8); c.lineTo(W, H); c.fill(); if (q === 'casas' && !deit()) { c.fillStyle = '#e8f0fc'; c.beginPath(); c.ellipse(W / 2, g - H * 0.12, W * 0.8, H * 0.09, 0, 0, TAU); c.fill(); c.fillRect(0, g - H * 0.12, W, H * 0.13); } if (q === 'renas' && !deit()) { c.fillStyle = '#e8f0fc'; [0.4, 0.2].forEach(function (u, i) { c.fillStyle = i ? '#f2f7ff' : '#dbe7f8'; c.beginPath(); c.ellipse(W / 2, g - H * u + 22, W * 0.8, 32, 0, 0, TAU); c.fill(); c.fillRect(0, g - H * u + 22, W, H * 0.21); }); } }
    ({ arvore: dArvore, neve: dNeve, prendas: dPrendas, renas: dRenas, sinos: dSinos, casas: dCasas })[q](c); if (q !== 'arvore' && q !== 'prendas') G.natal.neve(c, W, H, tempo); K.pinta(c);
    if (fase === 'joga' && parado > 5) { const a = q === 'neve' ? alvos[feitos] : alvos.filter(function (z) { return !z.ok; })[0]; if (a) { const s = sitio(a), y = q === 'arvore' ? s[1] : s[1] - tam() * (q === 'sinos' ? -0.5 : 0.35); K.emoji(c, '👆', s[0] + 12, y + 36 + Math.sin(tempo * 7) * 9, 62); } }
    const r = deit() ? clamp(W * 0.03, 20, 27) : clamp(W * 0.062, 18, 27), esp = deit() ? r * 2.45 : (W - 24) / 6, y = sa.t + (deit() ? r + 12 : 96); for (let i = 0; i < 6; i++) K.botao(c, 'j' + i, deit() ? sa.l + 14 + r + i * esp : 12 + esp * (i + 0.5), y, r, JOGOS[i].ic, { cor: i === jogo ? '#ffe066' : 'rgba(255,255,255,.8)', tam: 1.15 });
  };
  S.api = function () { return { jogo: jogo, id: id(), fase: fase, feitos: feitos, alvos: alvos, comeca: comeca, sitio: sitio, tam: tam }; };
  G.scenes.natalnicole = S;
})();
