/* O PARQUE DOS DINOSSAUROS VIVOS (o Isaac, 2027-01-01: "a vida dos dinossauros no parque dos dinossauros a procurar dinossauros vivos").
   Um parque cheio de estátuas de dinossauros, mas alguns estão vivos! Andamos de jipe com a Clote e temos um radar: apita mais depressa
   ao pé de um vivo. Uns escondem-se nos arbustos (dá-se folhinhas e saem), outros fingem ser estátuas (mas piscam os olhos e mexem a cauda).
   Tira-se a fotografia e entram no álbum. O T-Rex anda por ali: ouve-se BUM BUM e escondemos o jipe com folhas. Ninguém se magoa. */
(function () {
  const U = G.aventura.U, TAU = Math.PI * 2;
  const TERRAS = [
    { nome: 'A ENTRADA', ic: '🦕', cor: '#4ade80', ceu: ['#5fb4ea', '#cfeefb', '#f4fbe6'], chao: '#6fae54', monte: '#87bf97', L: 4200, meta: 4, est: 3, rex: 0 },
    { nome: 'O PÂNTANO', ic: '🐊', cor: '#14b8a6', ceu: ['#5c8f8c', '#b8d8b8', '#eaf2c8'], chao: '#5f7f45', monte: '#5f9480', L: 4800, meta: 5, est: 5, rex: 24 },
    { nome: 'O DESERTO', ic: '🌵', cor: '#f59e0b', ceu: ['#69b7e0', '#ffe3a8', '#ffc98a'], chao: '#d8a860', monte: '#c98f5a', L: 5400, meta: 6, est: 6, rex: 20 },
    { nome: 'A NOITE', ic: '🌙', cor: '#818cf8', ceu: ['#0c1236', '#2b3a6e', '#57639a'], chao: '#33523f', monte: '#26345c', L: 6000, meta: 7, est: 7, rex: 17, noite: true },
    { nome: 'O VULCÃO', ic: '🌋', cor: '#ef4444', ceu: ['#3a1620', '#a8432f', '#ffbf6a'], chao: '#5d4038', monte: '#5a2a2c', L: 6600, meta: 8, est: 9, rex: 14 }];
  // desenho, nome, cor, escala, meia largura e altura
  const DINOS = [['maia', 'Maiassauro', '#8a9a4b', 1, 120, 120], ['trice', 'Tricerátopo', '#b0713f', 0.95, 125, 120], ['brachio', 'Braquiossauro', '#6f8fa8', 0.85, 170, 190], ['anquilo', 'Anquilossauro', '#a98d55', 0.9, 170, 95], ['estego', 'Estegossauro', '#5f9a6a', 0.85, 150, 130], ['paqui', 'Paquicefalossauro', '#a0628a', 0.9, 120, 120], ['raptor', 'Velociraptor', '#c98a3a', 0.85, 120, 100], ['espino', 'Espinossauro', '#4f8f9a', 0.85, 170, 150], ['carno', 'Carnotauro', '#b5503f', 0.85, 160, 130]];
  let p, coisas, album, rex, foto, folhas, rad, pilha;
  function novo(q, x) { const b = DINOS[q]; return { q: q, b: b, x: x, d: U.hz(x, 2) > 0.5 ? 1 : -1, f: 0, t: U.hz(x, 5) * 9 }; }
  function monta(A) {
    const T = A.T; p = { x: 200, v: 0, d: 1, esc: 0, cd: 0 }; coisas = []; album = []; rex = { t: T.rex ? T.rex * 0.7 : 1e9, x: 0, st: 'fora' }; foto = 0; folhas = []; rad = 0; pilha = 3;
    const N = T.meta + T.est + 3, vivos = []; for (let i = 0; i < T.meta; i++) vivos.push(i); let lista = [];
    for (let i = 0; i < N; i++) lista.push(i < T.meta ? (i % 2 && A.n > 0 ? 'finge' : 'esconde') : i < T.meta + T.est ? 'estatua' : 'vazio'); for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), z = lista[i]; lista[i] = lista[j]; lista[j] = z; }
    const ca = (T.L - 800) / N; lista.forEach(function (k, i) { const o = novo(Math.floor(Math.random() * DINOS.length), 620 + i * ca + rnd(-60, 60)); o.k = k; o.st = k === 'esconde' ? 'arbusto' : 'pe'; o.vivo = k === 'esconde' || k === 'finge'; coisas.push(o); }); A.cam.x = p.x; A.cam.y = -120;
  }
  const A = G.aventura({ cena: 'parquevivo', titulo: 'O PARQUE DOS DINOSSAUROS VIVOS', convite: 'O parque dos dinossauros vivos! Vamos procurar!', terras: TERRAS, vidas: 4, monta: monta, passo: passo, pinta: pinta, sobre: sobre,
    botoes: function () { return [{ id: 'a', ic: '📷', cor: '#fde68a', nome: 'FOTO', carga: foto, apagado: pilha < 1 }, { id: 'b', ic: '🌿', cor: '#86efac', nome: 'FOLHINHAS', apagado: p.cd > 0 }, { id: 'c', ic: '🙈', cor: '#d9f99d', nome: 'ESCONDER', brilha: rex.st !== 'fora' }]; },
    levanta: function () { pilha = 3; } }), K = A.K, clamp = K.clamp, rnd = K.rnd;
  function perto(r, f) { let m = null, b = r; for (const o of coisas) { if (o.st === 'album' || f && !f(o)) continue; const d = Math.abs(o.x - p.x); if (d < b) { b = d; m = o; } } return m; }

  function passo(A, dt) {
    const T = A.T, e = K.eixo('anda'); A.aviso('r', 'O radar apita ao pé de um dinossauro vivo!'); const esc = K.segura('c'); p.esc = clamp(p.esc + (esc ? 4 : -4) * dt, 0, 1);
    p.v += ((esc ? 0 : e.x * 330) - p.v) * Math.min(1, dt * 3.4); p.x = clamp(p.x + p.v * dt, 90, T.L - 90); if (Math.abs(e.x) > 0.2 && !esc) p.d = Math.sign(e.x); p.cd = Math.max(0, p.cd - dt); pilha = Math.min(3, pilha + dt * 0.16);
    const viv = perto(1100, function (o) { return o.vivo; }), dv = viv ? Math.abs(viv.x - p.x) : 1e9; rad -= dt; S.forca = viv ? clamp(1 - dv / 1100, 0, 1) : 0; if (viv && rad <= 0) { rad = 0.18 + dv / 700; K.sfx('bip'); S.pisca = 0.12; } S.pisca = Math.max(0, (S.pisca || 0) - dt);
    // folhinhas
    if (K.tocou('b') && p.cd <= 0) { p.cd = 1; K.sfx('whoosh'); folhas.push({ x: p.x + p.d * 60, y: -70, vx: p.d * 190, vy: -240, t: 0 }); }
    for (let i = folhas.length - 1; i >= 0; i--) { const f = folhas[i]; f.t += dt; f.vy += 800 * dt; if (f.y < 0) { f.x += f.vx * dt; f.y = Math.min(0, f.y + f.vy * dt); } if (f.t > 0.7 && !f.ok) { f.ok = 1; const o = coisas.filter(function (q) { return q.k === 'esconde' && q.st === 'arbusto' && Math.abs(q.x - f.x) < 270; })[0]; if (o) { o.st = 'sai'; o.s = 0; K.sfx('bicho'); K.diz('Está vivo! Tira a fotografia!', true); A.aviso('f', 'Carrega na máquina até encher!'); } else if (coisas.some(function (q) { return q.k === 'vazio' && Math.abs(q.x - f.x) < 190; })) A.diga('🌿 Neste arbusto não está ninguém…'); } if (f.t > 3) folhas.splice(i, 1); }
    for (const o of coisas) {
      if (o.vivo) o.t += dt; if (o.st === 'sai') { o.s += dt; if (o.s > 5.2 - A.n * 0.35 && foto < 0.3) { o.st = 'foge'; o.s = 0; K.sfx('guincho'); A.diga('Ele fugiu para outro arbusto!'); o.para = clamp(o.x + (Math.random() < 0.5 ? -1 : 1) * rnd(420, 800), 500, T.L - 300); } }
      if (o.st === 'foge') { const s = Math.sign(o.para - o.x); o.d = s; o.f += dt * 13; o.x += s * 420 * dt; if (Math.abs(o.x - o.para) < 12) { o.st = 'arbusto'; } }
    }
    // fotografia: o mais perto que se veja, com o jipe parado ou devagar
    const al = perto(230, function (o) { return o.st === 'pe' && o.k !== 'vazio' && !o.vista || o.st === 'sai'; }); S.alvo = al;
    if (K.segura('a') && al && pilha >= 1 && !esc) { foto += dt / (1 + A.n * 0.06) * (Math.abs(p.v) > 120 ? 0.35 : 1); if (foto >= 1) { foto = 0; pilha -= 1; S.flash = 1; K.sfx('clic'); if (al.vivo) { al.st = 'album'; album.push(al.b); A.estrela(2); K.sfx('star'); K.diz(al.b[1] + '! Está vivo!', true); A.letra(al.x, -170, '📖 ' + al.b[1]); if (album.length >= T.meta) { A.ganha('📖 ÁLBUM CHEIO!', 'Encontraste os dinossauros vivos todos!'); return; } } else { K.sfx('boing'); A.diga('🗿 É só uma estátua! Os vivos piscam os olhos.'); al.vista = true; } } } else { if (K.tocou('a')) A.diga(pilha < 1 ? '🔋 A máquina está a carregar…' : '📷 Não está aqui nenhum. Segue o radar!'); foto = Math.max(0, foto - dt * 2); }
    S.flash = Math.max(0, (S.flash || 0) - dt * 3);
    // T-Rex
    rex.t -= dt; if (rex.st === 'fora' && rex.t <= 0) { rex.st = 'avisa'; rex.s = 0; rex.d = Math.random() < 0.5 ? 1 : -1; K.sfx('roar'); K.diz('Bum, bum! O T-Rex! Esconde o jipe!', true); A.dica = { txt: '🙈 BUM BUM! O T-Rex vem aí! Esconde o jipe!', t: 3 }; }
    if (rex.st === 'avisa') { rex.s += dt; if (Math.floor(rex.s * 2) !== Math.floor((rex.s - dt) * 2)) { A.treme = 9; K.sfx('tampa'); } if (rex.s > 2.4 - A.n * 0.15) { rex.st = 'passa'; rex.s = 0; rex.x = p.x - rex.d * 820; rex.f = 0; } }
    if (rex.st === 'passa') { rex.s += dt; const dd = Math.abs(rex.x - p.x), ch = dd < 190 && p.esc > 0.8; rex.x += rex.d * (ch ? 110 : 330 + A.n * 20) * dt; rex.f += dt * (ch ? 4 : 9); rex.cheira = ch; if (dd < 150 && p.esc < 0.6 && A.dano('🦖 O T-Rex empurrou o jipe! Esconde-te!')) { p.v = rex.d * 900; K.sfx('roar'); A.treme = 22; } if (Math.abs(rex.x - p.x) > 1000 || rex.s > 14) { rex.st = 'fora'; rex.t = T.rex * rnd(0.8, 1.2); } }
    A.obj = '📖 ' + album.length + '/' + T.meta + '   🔋' + '▮'.repeat(Math.floor(pilha)) + '▯'.repeat(3 - Math.floor(pilha)); A.vista(560, 520); camara(A, dt);
  }
  function camara(A, dt) { const m = G.W / 2 / A.cam.k; A.segue(clamp(p.x + p.d * 90, m, A.T.L - m), A.deit() ? -165 : -140, dt, 3); }
  const S = A.S;

  /* ---------------- desenhar ---------------- */
  function dino(c, o, t, andar) { const b = o.b, op = { f: o.f, k: andar ? 0.9 : 0, t: o.vivo ? o.t : 1, cor: b[2], hx: 128, hy: -165, boca: o.st === 'sai' ? 0.2 + 0.2 * Math.sin(t * 6) : 0 }; c.save(); c.translate(o.x, 0); c.scale(b[3] * o.d, b[3]); if (G.dino[b[0]]) G.dino[b[0]](c, op); else G.dino.cacador(c, b[0], op); c.restore(); }
  function arbusto(c, x, z, cor, mexe, t) { c.save(); c.translate(x + (mexe ? Math.sin(t * 26) * 4 : 0), 0); for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; K.circ(c, u * 230 * z, -34 * z - Math.cos(u * 3) * 34 * z, 46 * z, K.tom(cor, 0.78 + (i % 3) * 0.14)); } for (let i = 0; i < 12; i++) K.circ(c, (U.hz(i, 3) - 0.5) * 230 * z, -20 - U.hz(i, 4) * 80 * z, 6, K.tom(cor, 1.25)); c.restore(); }
  function jipe(c, x, d, t) {
    U.sombra(c, x, 4, 90); c.save(); c.translate(x, 0); c.scale(d, 1); const b = Math.sin(t * 22) * Math.min(1.6, Math.abs(p.v) / 120); c.translate(0, b);
    c.save(); c.beginPath(); c.rect(-90, -230, 180, 182); c.clip(); U.pessoa(c, -26, 4, 112, 1, 0, 0, U.CLOTE, { bA: 0.6, eA: -0.5 }, t); U.pessoa(c, 22, 8, 102, 1, 0, 0, U.ISAAC, { bA: 0.3, eA: -0.3 }, t); c.restore();
    c.strokeStyle = '#3b4148'; c.lineWidth = 6; c.beginPath(); c.moveTo(-72, -52); c.lineTo(-68, -128); c.lineTo(34, -128); c.lineTo(54, -56); c.stroke(); K.caixa(c, -76, -136, 118, 11, 5, '#4b5563');
    const g = c.createLinearGradient(0, -64, 0, -16); g.addColorStop(0, '#ffcf4a'); g.addColorStop(1, '#d98a16'); c.fillStyle = g; c.beginPath(); c.moveTo(-88, -20); c.lineTo(-88, -58); c.lineTo(48, -58); c.lineTo(88, -46); c.lineTo(94, -20); c.closePath(); c.fill(); c.strokeStyle = '#8a5a10'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#3f7d3a'; [[-70, -44, 16], [-34, -34, 12], [10, -46, 14], [52, -34, 13]].forEach(function (q) { c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * 0.55, 0.4, 0, TAU); c.fill(); }); K.circ(c, 87, -38, 7, '#fff8d0', '#8a5a10', 2);
    [-54, 58].forEach(function (q) { K.circ(c, q, -18, 24, '#23262b'); K.circ(c, q, -18, 11, '#aeb6bf'); c.strokeStyle = '#5b636c'; c.lineWidth = 3; const a = p.x / 24 * d; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(q + Math.cos(a + i * 1.05) * 10, -18 + Math.sin(a + i * 1.05) * 10); c.lineTo(q - Math.cos(a + i * 1.05) * 10, -18 - Math.sin(a + i * 1.05) * 10); } c.stroke(); }); c.restore();
    if (p.esc > 0.02) { c.save(); c.translate(x, 0); c.scale(1, p.esc); c.translate(-x, 0); arbusto(c, x, 1.05, '#4f9a45', false, t); c.restore(); K.circ(c, x - 14, -72, 7, '#fff'); K.circ(c, x + 14, -72, 7, '#fff'); K.circ(c, x - 13, -71, 3.4, '#222'); K.circ(c, x + 15, -71, 3.4, '#222'); }
  }
  function pinta(A, c, t, W, H) {
    if (A.fase === 'menu') { A.vista(560, 520); camara(A); } const T = A.T, k = A.cam.k, dx = A.cam.x * k; U.ceu(c, W, H, T.ceu, T.noite, t); U.nuvens(c, W, H * 0.1, dx * 0.1, t, T.noite ? 'rgba(90,100,150,.5)' : null); const s = A.noEcra(0, 0)[1]; U.montes(c, W, H, s - 70 * k, 170 * k, dx * 0.16, T.monte, A.n * 2); if (A.n === 4) { const x = W * 0.7 - dx * 0.03 % W; K.poli(c, [[x - 170 * k, s], [x - 40 * k, s - 330 * k], [x + 40 * k, s - 330 * k], [x + 170 * k, s]], '#43222a'); for (let i = 0; i < 6; i++) K.circ(c, x + Math.sin(t + i) * 24 * k, s - (350 + ((t * 40 + i * 30) % 180)) * k, (14 + i * 3) * k, 'rgba(255,150,80,.35)'); } U.montes(c, W, H, s - 14 * k, 110 * k, dx * 0.4, K.tom(T.monte, 0.8), A.n + 7);
    A.mundo(c, function (c) {
      const x0 = A.cam.x - W / k, x1 = A.cam.x + W / k; for (let i = Math.floor(x0 / 210); i < x1 / 210; i++) { const x = i * 210 + U.hz(i, 1) * 120, h = 170 + U.hz(i, 2) * 130; if (A.n === 2) { c.fillStyle = '#4f8f4a'; K.rr(c, x - 13, -h * 0.6, 26, h * 0.6, 13); c.fill(); K.rr(c, x - 42, -h * 0.42, 18, 44, 9); c.fill(); c.fillRect(x - 34, -h * 0.42 + 26, 26, 14); } else U.arvore(c, x, 0, h, T.noite ? '#2c5a49' : A.n === 4 ? '#6a4a35' : '#4f9a45', i % 3 ? 'palma' : ''); }
      const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, T.chao); g.addColorStop(1, K.tom(T.chao, 0.45)); c.fillStyle = g; c.fillRect(x0, 0, x1 - x0, 900); c.fillStyle = 'rgba(255,240,200,.22)'; c.fillRect(x0, 22, x1 - x0, 34);
      if (x0 < 200) { c.fillStyle = '#7a4a2c'; c.fillRect(-10, -230, 26, 230); c.fillRect(330, -230, 26, 230); K.caixa(c, -40, -270, 430, 62, 12, '#8a5a34', '#4f3019', 5); K.letra(c, '🦕 PARQUE DOS DINOSSAUROS', 175, -238, 26, '#ffe066', 400); }
      for (const o of coisas) {
        if (o.x < x0 - 200 || o.x > x1 + 200 || o.st === 'album') continue;
        if (o.k === 'vazio' || o.st === 'arbusto') { const pt = o.vivo && Math.abs(o.x - p.x) < 520; if (pt && Math.sin(t * 1.3 + o.x) > 0.5) dino(c, o, t); arbusto(c, o.x, 1.5, T.noite ? '#2f6a4a' : '#4f9a45', pt && Math.sin(t * 1.9 + o.x) > 0.75, t); if (pt && Math.sin(t * 1.1 + o.x) > -0.3) { K.circ(c, o.x - 12, -66, 7, '#fff'); K.circ(c, o.x + 12, -66, 7, '#fff'); K.circ(c, o.x - 12, -66, 3.5, '#111'); K.circ(c, o.x + 12, -66, 3.5, '#111'); } continue; }
        if (o.st === 'pe') { K.caixa(c, o.x - o.b[4] * 0.8, 2, o.b[4] * 1.6, 20, 5, '#9aa0a6', '#5f656b', 2); } else U.sombra(c, o.x, 4, 100); dino(c, o, t, o.st === 'foge'); if (o.vista) K.emoji(c, '🗿', o.x, 13, 20); if (o.st === 'sai') K.emoji(c, '🌿', o.x + o.d * 95, -30, 30); if (o.k === 'finge' && Math.sin(o.t * 2.2) > 0.93) K.emoji(c, '✨', o.x + o.d * o.b[4] * 0.8, -o.b[5] - 8, 24);
      }
      for (const f of folhas) K.emoji(c, '🌿', f.x, f.y - 14, 34); jipe(c, p.x, p.d, t);
      if (rex.st === 'passa') { U.sombra(c, rex.x, 6, 190); c.save(); c.translate(rex.x, 14); c.scale(rex.d * 1.95, 1.95); G.dino.rexpe(c, { f: rex.f, k: rex.cheira ? 0.3 : 0.8, t: t, boca: rex.cheira ? 0.1 : 0.5 + 0.4 * Math.sin(t * 5), baixa: rex.cheira ? 0.7 : 0 }); c.restore(); if (rex.cheira) K.letra(c, 'SNIF SNIF…', rex.x + rex.d * 150, -260, 24, '#fff'); }
      if (S.alvo && foto > 0) { const o = S.alvo, w = o.b[4] * 1.25, h = o.b[5] + 40; c.strokeStyle = '#fff'; c.lineWidth = 5; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { const x = o.x + q[0] * w, y = -h / 2 + q[1] * h / 2; c.beginPath(); c.moveTo(x - q[0] * 30, y); c.lineTo(x, y); c.lineTo(x, y - q[1] * 30); c.stroke(); }); }
    });
    if (T.noite) { const q = A.noEcra(p.x + p.d * 150, -60), g = c.createRadialGradient(q[0], q[1], 60 * k, q[0], q[1], 460 * k); g.addColorStop(0, 'rgba(5,8,30,0)'); g.addColorStop(1, 'rgba(5,8,30,.62)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } if (S.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + S.flash * 0.8 + ')'; c.fillRect(0, 0, W, H); }
  }
  function sobre(A, c, W, H, sa, d) {   // o radar
    const f = S.forca || 0, x = d ? sa.l + 104 : W - sa.r - 46, y = d ? sa.t + 82 : sa.t + 166, r = 27, cor = f > 0.8 ? '#ff4d4d' : f > 0.5 ? '#ffb020' : '#4ade80'; K.circ(c, x, y, r, '#0c2a1c', S.pisca ? cor : '#7f8a94', 4); c.strokeStyle = 'rgba(80,255,150,.5)'; c.lineWidth = 1.5; [0.4, 0.75].forEach(function (q) { c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.stroke(); }); c.save(); c.translate(x, y); c.rotate(A.tt * 3); c.strokeStyle = '#7dffb0'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.9, 0); c.stroke(); c.restore();
    const o = f > 0 && perto(1100, function (q) { return q.vivo; }); if (o) K.circ(c, x + clamp((o.x - p.x) / 1100, -1, 1) * r * 0.8, y, S.pisca ? 6 : 4, cor); K.caixa(c, x - 26, y + r + 6, 52, 8, 4, 'rgba(0,0,0,.5)'); K.caixa(c, x - 26, y + r + 6, Math.max(6, 52 * f), 8, 4, cor);
    if (rex.st === 'avisa') { K.emoji(c, '🦖', rex.d > 0 ? 50 : W - 50, H * 0.45, 58 + Math.sin(A.tt * 12) * 8); } if (rex.st === 'passa') A.seta(c, rex.x, -120, '🦖');
  }
  S.ver = function () { return { p: p, coisas: coisas, rex: rex, album: album, folhas: folhas, foto: foto, pilha: pilha, rad: S.forca }; };
})();
