/* O MESTRE DO TORNADO (o Isaac, 2027-01-01: "um jogo do Mestre U que nós usamos um tornado. Um monstro elétrico que atacamos").
   O mestre é nosso: o Mestre Ventania, de barba comprida, chapéu de palha e fato verde. Roda até virar tornado, apanha as faíscas
   marotas (viram lâmpadas amigas) e luta com o monstro elétrico: enquanto brilha tem escudo; depois de atacar fica sem pilha
   e é a altura de rodar contra ele. No fim fica amigo e dá luz à terra. Tudo o que ataca avisa antes. */
(function () {
  const U = G.aventura.U, TAU = Math.PI * 2, L = 1500;
  const TERRAS = [
    { nome: 'A ALDEIA', ic: '🏘️', cor: '#4ade80', ceu: ['#6cb4e8', '#cdeaf7', '#fff3d6'], chao: '#6fae54', monte: '#8fc3a0', ondas: [2, 3, 3], vida: 18, at: ['raios', 'bolas'], nm: 'FAÍSCA' },
    { nome: 'O BOSQUE', ic: '🎋', cor: '#22c55e', ceu: ['#1f5c57', '#5fa27c', '#dcefad'], chao: '#47803f', monte: '#2f6f55', ondas: [3, 4, 4], vida: 27, at: ['bolas', 'onda', 'raios'], nm: 'RELAMPÃO' },
    { nome: 'A PONTE', ic: '🌉', cor: '#38bdf8', ceu: ['#2d3f78', '#9a6aa8', '#ffb98a'], chao: '#8a6a4a', monte: '#5a4f86', ondas: [4, 4, 5], vida: 36, at: ['corre', 'raios', 'onda'], nm: 'TROVOADA' },
    { nome: 'A MONTANHA', ic: '⛰️', cor: '#a78bfa', ceu: ['#3e4a63', '#7f8fa8', '#d8e2ec'], chao: '#7d8794', monte: '#5d687a', ondas: [4, 5, 6], vida: 45, at: ['onda', 'bolas', 'corre', 'raios'], nm: 'PILHA GIGANTE' },
    { nome: 'A TEMPESTADE', ic: '⛈️', cor: '#facc15', ceu: ['#0d1030', '#2c2a5c', '#5e4a8a'], chao: '#3e4663', monte: '#23264a', ondas: [5, 6, 7], vida: 56, at: ['raios', 'corre', 'onda', 'bolas', 'raios'], nm: 'REI TROVÃO', noite: true }];
  const MESTRE = { pele: '#e3b08a', cabelo: '#f2f2ee', corte: 'curto', camisola: '#2f8f5b', calca: '#1f5f43', saia: '#2f8f5b', sapato: '#3a2a1c', humor: 'neutro', alt: 134, forte: 0.1,
    cabeca: function (c) { c.fillStyle = '#f6f6f2'; c.beginPath(); c.moveTo(-1, 6); c.quadraticCurveTo(10, 8, 9, 14); c.quadraticCurveTo(8, 30, 1, 38); c.quadraticCurveTo(-4, 22, -1, 6); c.fill(); c.fillStyle = '#d9a94f'; c.beginPath(); c.moveTo(-23, -5); c.lineTo(1, -23); c.lineTo(23, -5); c.quadraticCurveTo(0, -1, -23, -5); c.fill(); c.strokeStyle = '#9c7230'; c.lineWidth = 1; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(1, -23); c.lineTo(i * 9, -4); } c.stroke(); } };
  let p, fa, ch, bo, ra, on, gi, onda, amigos, pausa;

  function monta(A) { p = { x: 260, y: 0, vy: 0, d: 1, f: 0, e: 1, gira: 0, cd: 0, bate: 0, roda: 0 }; fa = []; ch = null; bo = []; ra = []; on = []; gi = []; amigos = []; onda = 0; pausa = 1; A.cam.x = p.x; A.cam.y = -130; }
  function novaOnda(A) {
    const T = A.T; if (onda < T.ondas.length) { for (let i = 0; i < T.ondas[onda] + 1; i++) { const l = i % 2 ? 1 : -1; fa.push({ x: K.clamp(p.x + l * (480 + i * 60), 30, L - 30), y: -40 - Math.random() * 80, t: Math.random() * 6, v: 80 + A.n * 13, st: 'anda', s: 0 }); } K.sfx('zap'); A.diga('⚡ Faíscas marotas! Roda!'); onda++; return; }
    ch = { x: K.clamp(p.x + 460, 200, L - 130), y: 0, d: -1, st: 'chega', s: 0, i: 0, v: T.vida, max: T.vida, hit: 0, n: 0 }; K.sfx('trovao'); A.treme = 18; K.diz('Cuidado! É o monstro elétrico!', true);
  }
  const A = G.aventura({ cena: 'mestretornado', titulo: 'O MESTRE DO TORNADO', convite: 'O Mestre do Tornado! Escolhe a terra!', terras: TERRAS, vidas: 5, monta: monta, passo: passo, pinta: pinta,
    botoes: function () { return [{ id: 'a', ic: '🌪️', cor: '#86efac', nome: 'TORNADO', carga: p.e, apagado: p.e < 0.12 && !p.gira }, { id: 'b', ic: '⬆️', cor: '#7dd3fc', nome: 'SALTAR' }, { id: 'c', ic: '🌀', cor: '#e9d5ff', nome: 'ATIRAR', apagado: p.cd > 0 }]; },
    levanta: function () { p.e = 1; } }), K = A.K, clamp = K.clamp, rnd = K.rnd;

  function passo(A, dt) {
    const e = K.eixo('anda'), dif = A.n; A.aviso('t', 'Carrega no tornado para rodar!'); if (Math.abs(e.x) > 0.15) p.d = Math.sign(e.x);
    const quer = K.segura('a') && (p.gira ? p.e > 0 : p.e > 0.12); if (quer && !p.gira) K.sfx('tornado'); p.gira = quer ? Math.min(1, p.gira + dt * 6) : Math.max(0, p.gira - dt * 7); p.e = clamp(p.e + (quer ? -0.36 : 0.34) * dt, 0, 1); p.roda += dt * 16;
    const v = quer ? 430 : 225; p.x = clamp(p.x + e.x * v * dt, 30, L - 30); p.f += Math.abs(e.x) * dt * 11; if (K.tocou('b') && p.y >= 0) { p.vy = -620; K.sfx('hop'); } p.vy += 1650 * dt; p.y = Math.min(0, p.y + p.vy * dt); if (p.y >= 0) p.vy = 0;
    p.cd = Math.max(0, p.cd - dt); p.bate = Math.max(0, p.bate - dt); if (K.tocou('c') && p.cd <= 0) { p.cd = 0.95; gi.push({ x: p.x + p.d * 30, y: p.y, d: p.d, t: 0 }); K.sfx('whoosh'); }
    for (let i = gi.length - 1; i >= 0; i--) { const g = gi[i]; g.t += dt; g.x += g.d * 470 * dt; let fim = g.t > 1.1; for (const f of fa) if (f.st === 'anda' && Math.abs(f.x - g.x) < 40 && Math.abs(f.y - g.y + 40) < 70) apanha(A, f); if (ch && ch.st !== 'amigo' && Math.abs(ch.x - g.x) < 70 && g.y > -150) { acerta(A, ch.st === 'cansado' ? 1.4 : 0.4); fim = true; } if (fim) gi.splice(i, 1); }
    // faíscas
    for (const f of fa) { f.t += dt; if (f.st === 'anda') { const dx = p.x - f.x, a = Math.sin(f.t * 1.7) > 0.2 ? 1.7 : 0.7; f.x += Math.sign(dx) * f.v * a * dt; f.y += ((p.y - 42 + Math.sin(f.t * 3) * 46) - f.y) * dt * 1.6; if (Math.abs(dx) < 34 + p.gira * 28 && Math.abs(f.y - (p.y - 45)) < 58) { if (p.gira > 0.5) apanha(A, f); else if (A.dano('⚡ Ai! Roda para as apanhar!')) { f.x -= Math.sign(dx || 1) * 130; } } } else { f.s += dt; f.x = p.x + Math.cos(f.s * 13 + f.t) * (40 + f.s * 60); f.y = p.y - 50 - f.s * 130; if (f.s > 0.8) { f.fora = true; amigos.push({ x: f.x, t: 0 }); A.estrela(1); A.bum(f.x, f.y, 10, ['#ffe066', '#fff']); } } }
    fa = fa.filter(function (f) { return !f.fora; }); for (const q of amigos) q.t += dt;
    if (!fa.length && !ch) { pausa -= dt; if (pausa <= 0) { pausa = 1.4; novaOnda(A); if (Math.random() < 0.8) A.cura(); } }
    if (ch) monstro(A, dt, dif);
    for (let i = bo.length - 1; i >= 0; i--) { const b = bo[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx += Math.sign(p.x - b.x) * 60 * dt; let fim = b.t > 4 || b.y > 0; if (Math.hypot(b.x - p.x, b.y - p.y + 45) < 34 + p.gira * 26) { if (p.gira > 0.5) { fim = true; p.e = Math.min(1, p.e + 0.12); gi.push({ x: p.x, y: p.y, d: ch && ch.x < p.x ? -1 : 1, t: 0 }); K.sfx('ping'); A.letra(p.x, p.y - 100, 'DEVOLVIDA!'); } else if (A.dano('Roda para devolver as bolas elétricas!')) fim = true; } if (fim) bo.splice(i, 1); }
    for (let i = ra.length - 1; i >= 0; i--) { const r = ra[i], a = r.t; r.t += dt; if (a < r.av && r.t >= r.av) { K.sfx('zap'); A.treme = 7; if (Math.abs(p.x - r.x) < 46 && p.y > -170) A.dano('Foge dos círculos amarelos!'); A.bum(r.x, 0, 9, ['#ffe066', '#fff', '#8ecbff']); } if (r.t > r.av + 0.25) ra.splice(i, 1); }
    for (let i = on.length - 1; i >= 0; i--) { const o = on[i]; o.x += o.d * (330 + dif * 22) * dt; if (Math.abs(o.x - p.x) < 24 && p.y > -34) A.dano('Salta por cima da onda!'); if (o.x < -40 || o.x > L + 40) on.splice(i, 1); }
    A.obj = ch ? '⚡ ' + A.T.nm : '⚡ Onda ' + Math.max(1, onda) + '/' + A.T.ondas.length; A.chefe = ch && ch.st !== 'amigo' ? { nome: A.T.nm + (ch.st === 'cansado' ? ' 🪫 AGORA!' : ' 🛡️'), v: ch.v / ch.max, cor: ch.st === 'cansado' ? '#4ade80' : '#facc15' } : null; A.vista(520, 470); camara(A, dt);
  }
  function camara(A, dt) { const m = G.W / 2 / A.cam.k; A.segue(L > m * 2 ? clamp(p.x + p.d * 50, m, L - m) : L / 2, A.deit() ? -150 : -120, dt, 4); }
  function apanha(A, f) { f.st = 'roda'; f.s = 0; K.sfx('pop'); }
  function acerta(A, v) {
    if (!ch || ch.st === 'amigo') return; ch.v -= v; ch.hit = 0.15; K.sfx(v >= 1 ? 'smash' : 'ping'); A.bum(ch.x, -90, 7, ['#ffe066', '#fff', A.T.cor]); A.treme = Math.max(A.treme, v >= 1 ? 6 : 2);
    if (ch.v <= 0) { ch.st = 'amigo'; ch.s = 0; bo = []; ra = []; on = []; K.sfx('magia'); A.bum(ch.x, -90, 40); }
  }
  function monstro(A, dt, dif) {
    const T = A.T, r = 1 - dif * 0.05; ch.s += dt; ch.hit = Math.max(0, ch.hit - dt); const dx = p.x - ch.x; if (ch.st !== 'corre' && ch.st !== 'amigo') ch.d = Math.sign(dx) || 1;
    const vai = function (s) { ch.st = s; ch.s = 0; ch.n = 0; };
    if (ch.st === 'chega') { if (ch.s > 1.6) { vai('anda'); A.aviso('m', 'Quando ficar sem pilha, roda contra ele!'); } }
    else if (ch.st === 'anda') { const q = Math.abs(dx); ch.x += Math.sign(dx) * (q > 330 ? 1 : q < 220 ? -0.8 : 0) * (85 + dif * 12) * dt; if (ch.s > 1.3 * r) vai('avisa'); }
    else if (ch.st === 'avisa') { if (ch.s > 0.75 * r + 0.1) { vai(T.at[ch.i % T.at.length]); ch.i++; if (ch.st === 'corre') { ch.d = Math.sign(p.x - ch.x) || 1; K.sfx('roar'); } } }
    else if (ch.st === 'raios') { const N = 4 + dif, ca = 0.42 * r; if (ch.n < N && ch.s > ch.n * ca) { ra.push({ x: clamp(p.x + (ch.n % 2 ? rnd(-150, 150) : p.d * 20), 20, L - 20), t: 0, av: 0.95 * r }); ch.n++; K.sfx('beep'); } if (ch.s > N * ca + 1) vai('cansado'); }
    else if (ch.st === 'bolas') { const N = 3 + Math.floor(dif / 2); if (ch.n < N && ch.s > ch.n * 0.55) { const a = Math.atan2(p.y - 50 + 100, p.x - ch.x) + rnd(-0.12, 0.12), v = 235 + dif * 16; bo.push({ x: ch.x + ch.d * 40, y: -110, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5, t: 0 }); ch.n++; K.sfx('pew'); } if (ch.s > N * 0.55 + 1.3) vai('cansado'); }
    else if (ch.st === 'onda') { const N = 1 + Math.ceil(dif / 2); ch.y = -Math.abs(Math.sin(Math.min(1, (ch.s % 0.95) / 0.7) * Math.PI)) * 90; if (ch.n < N && ch.s > ch.n * 0.95 + 0.7) { on.push({ x: ch.x, d: 1 }, { x: ch.x, d: -1 }); ch.n++; A.treme = 14; K.sfx('smash'); } if (ch.s > N * 0.95 + 0.6) { ch.y = 0; vai('cansado'); } }
    else if (ch.st === 'corre') { ch.x += ch.d * (520 + dif * 25) * dt; if (Math.abs(p.x - ch.x) < 62 && p.y > -120) A.dano('Salta bem alto quando ele corre!'); if (ch.x < 90 || ch.x > L - 90) { ch.x = clamp(ch.x, 90, L - 90); A.treme = 20; K.sfx('smash'); vai('cansado'); ch.s = -0.8; } }
    else if (ch.st === 'cansado') { if (ch.s < 0.1 && ch.s > 0) K.sfx('melt'); if (ch.s > 2.7 - dif * 0.12) { vai('anda'); K.sfx('zap'); A.bum(ch.x, -90, 14, ['#ffe066', '#fff']); if (Math.abs(p.x - ch.x) < 130) p.x = clamp(p.x - ch.d * -90, 30, L - 30); } }
    else if (ch.st === 'amigo') { if (ch.s > 2.4) A.ganha('💡 A LUZ VOLTOU!', 'O monstro elétrico ficou nosso amigo e agora dá luz a todos!'); return; }
    if (Math.abs(p.x - ch.x) < 78 && p.y > -130 && p.gira > 0.5 && p.bate <= 0) { p.bate = 0.24; if (ch.st === 'cansado') acerta(A, 1); else if (ch.st !== 'chega') { p.x = clamp(p.x - Math.sign(ch.x - p.x || 1) * 90, 30, L - 30); p.e = Math.max(0, p.e - 0.18); K.sfx('escudo'); A.diga('🛡️ Ainda tem escudo! Espera que fique sem pilha!', 2); } }
  }

  /* ---------------- desenhar ---------------- */
  function tornado(c, x, y, h, k, t) { c.save(); c.translate(x, y); for (let i = 0; i < 11; i++) { const u = i / 10, w = h * (0.1 + u * 0.36) * k, dx = Math.sin(t * 9 + u * 5) * h * 0.05; c.globalAlpha = 0.55 * k; c.fillStyle = i % 2 ? '#e8fff3' : '#9fe8c4'; c.beginPath(); c.ellipse(dx, -u * h, w, h * 0.06, 0, 0, TAU); c.fill(); c.globalAlpha = 0.9 * k; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.ellipse(dx, -u * h, w, h * 0.06, 0, t * 14 + i, t * 14 + i + 2.4); c.stroke(); } c.globalAlpha = 1; c.restore(); }
  function raio(c, x0, y0, x1, y1, w, cor, t) { c.strokeStyle = cor; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < 7; i++) { const u = i / 7, q = (U.hz(i, Math.floor(t * 20)) - 0.5) * 46; c.lineTo(x0 + (x1 - x0) * u + q, y0 + (y1 - y0) * u); } c.lineTo(x1, y1); c.stroke(); }
  function faisca(c, x, y, r, t, bom) { c.save(); c.translate(x, y); if (!bom) { c.fillStyle = 'rgba(255,230,90,.28)'; c.beginPath(); c.arc(0, 0, r * 1.7 + Math.sin(t * 20) * 3, 0, TAU); c.fill(); } c.fillStyle = bom ? '#fff3b0' : '#ffd21f'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * 2, q = i % 2 ? r : r * 1.45; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); K.circ(c, 0, 0, r * 0.95, '#ffea70'); [-1, 1].forEach(function (l) { K.circ(c, l * r * 0.38, -r * 0.1, r * 0.25, '#fff'); K.circ(c, l * r * 0.38, -r * 0.08, r * 0.13, '#30220a'); if (!bom) { c.strokeStyle = '#7a4a00'; c.lineWidth = 2; c.beginPath(); c.moveTo(l * r * 0.7, -r * 0.55); c.lineTo(l * r * 0.15, -r * 0.35); c.stroke(); } }); c.strokeStyle = '#7a4a00'; c.lineWidth = 2; c.beginPath(); c.arc(0, r * 0.25, r * 0.3, 0.2, Math.PI - 0.2); c.stroke(); c.restore(); }
  function bicho(c, t) {
    const q = ch, z = 1 + A.n * 0.07, can = q.st === 'cansado', am = q.st === 'amigo', cor = can ? '#6b7a99' : q.hit > 0 ? '#ffffff' : am ? '#58a6ff' : '#3557c9', cl = can ? '#b9c2d6' : '#ffe14a'; U.sombra(c, q.x, 4, 74 * z); c.save(); c.translate(q.x, q.y + (can ? 8 : 0) + (q.st === 'chega' ? -Math.pow(Math.max(0, 1 - q.s), 2) * 400 : 0)); c.scale(z * q.d, z);
    if (!can && !am) { const g = c.createRadialGradient(0, -90, 20, 0, -90, 135); g.addColorStop(0, 'rgba(255,235,110,.55)'); g.addColorStop(1, 'rgba(255,235,110,0)'); c.fillStyle = g; c.fillRect(-140, -230, 280, 280); }
    const ba = Math.sin(t * (can ? 3 : 6)) * 4, br = q.st === 'avisa' ? -1.2 : q.st === 'bolas' ? -0.3 : can ? 1.1 : 0.4;
    [-1, 1].forEach(function (l) { c.strokeStyle = K.tom(cor === '#ffffff' ? '#dfe6ff' : cor, 0.75); c.lineCap = 'round'; c.lineWidth = 24; c.beginPath(); c.moveTo(l * 22, -34); c.lineTo(l * 26, -8); c.stroke(); K.caixa(c, l * 26 - 20, -14, 42, 16, 8, K.tom('#3557c9', can ? 0.9 : 0.6)); });
    const g = c.createLinearGradient(-60, -160, 60, -20); g.addColorStop(0, K.tom(cor, 1.3)); g.addColorStop(1, K.tom(cor, 0.62)); c.fillStyle = g; K.rr(c, -56, -138 + ba, 112, 112, 42); c.fill(); c.strokeStyle = K.tom(cor, 0.5); c.lineWidth = 3; c.stroke();
    K.poli(c, [[6, -96 + ba], [-20, -58 + ba], [-3, -58 + ba], [-12, -32 + ba], [22, -70 + ba], [4, -70 + ba]], cl, '#8a6a00', 2);
    [-1, 1].forEach(function (l) { K.poli(c, [[l * 26, -132 + ba], [l * 44, -158 + ba], [l * 36, -160 + ba], [l * 60, -194 + ba], [l * 52, -164 + ba], [l * 62, -162 + ba], [l * 46, -124 + ba]], cl, '#8a6a00', 2); c.save(); c.translate(l * 52, -100 + ba); c.rotate(l * br); c.strokeStyle = K.tom(cor, 0.82); c.lineWidth = 22; c.beginPath(); c.moveTo(0, 0); c.lineTo(l * 34, 26); c.stroke(); K.circ(c, l * 38, 30, 17, cor, K.tom(cor, 0.5), 2); if (!can && !am) raio(c, l * 38, 30, l * 60, 66, 3, '#fff6b0', t + l); c.restore(); });
    [-1, 1].forEach(function (l) { K.circ(c, 10 + l * 19, -112 + ba, 13, '#fff'); if (can) { c.strokeStyle = '#2a2f45'; c.lineWidth = 3; c.beginPath(); c.arc(10 + l * 19, -110 + ba, 7, 0.2, Math.PI - 0.2); c.stroke(); } else { K.circ(c, 14 + l * 19, -111 + ba, 6, '#1b2040'); if (!am) { c.strokeStyle = '#1b2040'; c.lineWidth = 5; c.beginPath(); c.moveTo(10 + l * 32, -130 + ba); c.lineTo(10 + l * 8, -122 + ba); c.stroke(); } } });
    if (can) for (let i = 0; i < 3; i++) K.emoji(c, '💫', Math.cos(t * 4 + i * 2.1) * 54, -178 + Math.sin(t * 4 + i * 2.1) * 12, 22); if (am) K.emoji(c, '💚', 0, -196 - Math.sin(t * 5) * 6, 32); c.restore();
  }
  function casa(c, x, h, cor) { c.fillStyle = '#e9dcc3'; c.fillRect(x - h * 0.6, -h, h * 1.2, h); K.poli(c, [[x - h * 0.85, -h], [x - h * 0.55, -h * 1.45], [x + h * 0.55, -h * 1.45], [x + h * 0.85, -h]], cor, '#4a2a20', 3); c.fillStyle = '#7a4a2c'; c.fillRect(x - h * 0.14, -h * 0.55, h * 0.28, h * 0.55); const l = ch && ch.st === 'amigo'; c.fillStyle = l ? '#ffe066' : '#5b6478'; c.fillRect(x - h * 0.46, -h * 0.7, h * 0.22, h * 0.24); c.fillRect(x + h * 0.24, -h * 0.7, h * 0.22, h * 0.24); }
  function pinta(A, c, t, W, H, d) {
    if (A.fase === 'menu') { A.vista(520, 470); camara(A); } const T = A.T, dx = A.cam.x * A.cam.k; U.ceu(c, W, H, T.ceu, T.noite, t); U.nuvens(c, W, H * 0.12, dx * 0.15, t, T.noite || A.n === 3 ? 'rgba(70,75,110,.7)' : null); const s = A.noEcra(0, 0)[1]; U.montes(c, W, H, s - 60 * A.cam.k, 150 * A.cam.k, dx * 0.2, T.monte, A.n); U.montes(c, W, H, s - 10 * A.cam.k, 90 * A.cam.k, dx * 0.45, K.tom(T.monte, 0.82), A.n + 4);
    A.mundo(c, function (c) {
      for (let i = 0; i < 9; i++) { const x = 60 + i * 178 + U.hz(i, A.n) * 60; if (A.n === 0 && i % 2) casa(c, x, 92, i % 4 === 1 ? '#c0483a' : '#3a7ac0'); else if (A.n === 3) { c.fillStyle = '#6b7482'; c.beginPath(); c.ellipse(x, 0, 60, 44 + U.hz(i, 5) * 30, 0, Math.PI, 0); c.fill(); } else if (A.n === 2) { c.fillStyle = '#a83c32'; c.fillRect(x - 7, -150, 14, 150); if (i % 2) { c.fillRect(x - 7, -150, 190, 12); c.fillRect(x - 7, -118, 190, 8); } } else U.arvore(c, x, 0, 150 + U.hz(i, 6) * 60, A.n === 4 ? '#33415f' : '#3f9b48', A.n === 1 ? 'pinho' : ''); }
      const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, T.chao); g.addColorStop(1, K.tom(T.chao, 0.45)); c.fillStyle = g; c.fillRect(-900, 0, L + 1800, 900); c.fillStyle = K.tom(T.chao, 1.25); c.fillRect(-900, 0, L + 1800, 6); [0, L].forEach(function (x) { for (let i = 0; i < 3; i++) K.caixa(c, x - 13 + (x ? 20 : -20), -50 - i * 48, 26, 46, 8, '#b98a4c', '#6b4a20', 2); });
      for (const q of amigos) faisca(c, q.x, -150 - Math.sin(t * 2 + q.x) * 10, 11, t, true);
      for (const r of ra) { const u = clamp(r.t / r.av, 0, 1); if (r.t < r.av) { c.strokeStyle = '#ffe14a'; c.lineWidth = 4; c.beginPath(); c.ellipse(r.x, 3, 46, 11, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,225,74,' + (0.2 + u * 0.5) + ')'; c.beginPath(); c.ellipse(r.x, 3, 46 * u, 11 * u, 0, 0, TAU); c.fill(); } else { raio(c, r.x + 30, -620, r.x, 0, 15, '#8ecbff', t); raio(c, r.x + 30, -620, r.x, 0, 6, '#ffffff', t); } }
      for (const o of on) { for (let i = 0; i < 4; i++) raio(c, o.x - o.d * i * 9, 0, o.x - o.d * i * 9 + 4, -34 + i * 6, 4, i % 2 ? '#fff' : '#ffe14a', t + i); }
      if (ch) bicho(c, t); for (const f of fa) faisca(c, f.x, f.y, 17, t + f.t);
      const mv = Math.abs(K.eixo('anda').x) > 0.15 && A.fase === 'joga'; U.sombra(c, p.x, 3, 28); if (p.gira < 0.6 && !(A.inv > 0 && A.inv < 1.7 && Math.floor(t * 14) % 2)) U.pessoa(c, p.x, p.y, 104, p.d, mv ? p.f : 0, 0.8, MESTRE, p.y < 0 ? { pa: -0.8, da: 1, pb: 0.3, db: 0.9, chao: false } : null, t); if (p.gira > 0.02) tornado(c, p.x, p.y, 128, p.gira, t);
      for (const g2 of gi) tornado(c, g2.x, g2.y, 66, 0.9, t + g2.x); for (const b of bo) { K.circ(c, b.x, b.y, 24 + Math.sin(t * 25) * 3, 'rgba(120,190,255,.4)'); K.circ(c, b.x, b.y, 14, '#d8f0ff', '#5aa9ff', 3); raio(c, b.x - 18, b.y, b.x + 18, b.y, 2, '#fff', t); }
    }); void d;
  }
  A.S.ver = function () { return { p: p, fa: fa, ch: ch, bo: bo, ra: ra, on: on, L: L }; };
})();
