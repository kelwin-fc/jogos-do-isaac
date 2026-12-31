/* O GOLFINHO (pedido do Isaac por voz, 2026-12-24): "és um golfinho a nadar no mar, a apanhar peixes brilhantes e a
   saltar por cima das ondas, com um amigo lagarto marinho" e "também podemos trocar para outros animais marinhos".
   Nada-se sempre para a frente. Para saltar alto vem-se do fundo a subir; no ar dá-se voltas e entra-se de bico.
   Cada viagem tem uma meta de peixes antes de chegar ao recife; se faltarem peixes, dá-se outra volta. Os desenhos
   dos animais são os d'O Lagarto Marinho (G.bichoDoMar). Ninguém se magoa. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-golfinho', FUNDO = 760, GR = 1150;
  const K = G.kit('golfinho', { turbo: 'fire', troca: 'jump' }, { turbo: 0, troca: 3 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  // vel: a nadar; vira: a agilidade; salto: o impulso ao sair da água; iman: de quão longe apanha; forte: não perde peixes nos choques
  const BICHOS = [
    { ic: '🐬', nome: 'GOLFINHO', diz: 'o golfinho! Salto muito alto', vel: 1, vira: 1, salto: 1.18, iman: 62 },
    { ic: '🦈', nome: 'TUBARÃO', diz: 'o tubarão bonzinho! Sou o mais rápido', vel: 1.16, vira: 0.85, salto: 1, iman: 66 },
    { ic: '🐢', nome: 'TARTARUGA', diz: 'a tartaruga! A minha casca é forte', vel: 0.9, vira: 0.95, salto: 0.95, iman: 62, forte: true },
    { ic: '🐧', nome: 'PINGUIM', diz: 'o pinguim! Viro muito depressa', vel: 1.04, vira: 1.45, salto: 1.05, iman: 56 },
    { ic: '🐙', nome: 'POLVO', diz: 'o polvo! Os meus braços apanham peixes de longe', vel: 0.92, vira: 1.05, salto: 0.95, iman: 118 }
  ];
  const MARES = [
    { nome: 'O MAR AZUL', ceu: ['#4fb3ff', '#e6f7ff'], agua: ['#35b4ee', '#0b3f7d'] },
    { nome: 'O MAR DOS CORAIS', ceu: ['#53cfc4', '#fdffe0'], agua: ['#2fc6c0', '#0b4f6b'] },
    { nome: 'O MAR DO PÔR DO SOL', ceu: ['#ff7f6b', '#ffe0a0'], agua: ['#e08a7a', '#3a2a6b'] },
    { nome: 'O MAR DO GELO', ceu: ['#9fd3f5', '#ffffff'], agua: ['#7cc9ea', '#17457a'] },
    { nome: 'O MAR DA LUA', ceu: ['#141a4a', '#4b4f9b'], agua: ['#2b5fae', '#070d33'] }
  ];
  let fase, D, tempo, ft, p, amigo, peixes, coisas, comp, meta, volta, cam, z, rasto;

  const selos = G.cofre({});
  function selo(c, e, x, y, tam) {
    let k = selos[e]; if (!k) { k = selos[e] = document.createElement('canvas'); k.width = k.height = 160; K.emoji(k.getContext('2d'), e, 80, 84, 120); }
    const l = tam * 160 / 120; c.drawImage(k, x - l / 2, y - l / 2, l, l);
  }
  // as ondas: cada mar tem-nas maiores; y para baixo, 0 é a água parada
  function onda(x) { const h = 26 + Math.min(6, D.n) * 7; return Math.sin(x * 0.0052 - tempo * 1.1) * h + Math.sin(x * 0.0121 - tempo * 1.7) * h * 0.4; }
  function mar() { return MARES[(D.n - 1) % MARES.length]; }
  function Q() { return BICHOS[D.b]; }

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), b: clamp(g.b || 0, 0, BICHOS.length - 1), total: g.total || 0 }; K.reset(); tempo = 0; nova(); K.diz('Olá! Sou ' + Q().diz + '! Vamos apanhar peixes brilhantes!', true); };
  function guarda() { K.guarda(GUARDA, D); }
  function nova() {
    const n = Math.min(9, D.n); comp = 13000 + n * 900; peixes = []; coisas = []; volta = 1; rasto = [];
    // peixes: filas na água e arcos no ar, por cima das ondas
    for (let x = 900; x < comp - 500; x += rnd(430, 620)) {
      const r = Math.random(); if (r < 0.45) { const y = rnd(150, FUNDO - 170), dy = rnd(-26, 26); for (let i = 0; i < 5; i++) peixes.push({ x: x + i * 62, y: clamp(y + dy * i, 90, FUNDO - 100) }); }
      else { const h = rnd(120, 190 + n * 9); for (let i = 0; i < 5; i++) peixes.push({ x: x + i * 74, y: -h - 90 * (1 - Math.pow((i - 2) / 2, 2)), ar: true }); }
    }
    const passo = Math.max(330, 640 - n * 42); let ult = 0;
    for (let x = 1500; x < comp - 600; x += passo + rnd(0, 180)) {
      let q; do { q = Math.floor(rnd(0, 4)); } while (q === ult); ult = q; const t = ['medusa', 'barco', 'rede', 'caranguejo'][q]; if (t === 'rede' && n < 2) continue;
      coisas.push({ t: t, x: x, y: t === 'medusa' ? rnd(160, FUNDO - 200) : t === 'rede' ? rnd(230, FUNDO - 260) : 0, f: rnd(0, 6) });
    }
    meta = Math.round(peixes.length * Math.min(0.56, 0.38 + n * 0.022)); p = { x: 0, y: 220, vx: 330, vy: 0, ar: false, ang: 0, gira: 0, a: 0, turbo: 0, forca: 0.4, inv: 0, peixes: 0, preso: 0, alto: 0 }; amigo = { x: -130, y: 260, ang: 0 };
    cam = { x: 0, y: 200 }; fase = 'nada'; ft = 0; K.banner(Q().ic + ' ' + mar().nome, 2200);
  }
  function troca() { D.b = (D.b + 1) % BICHOS.length; guarda(); K.sfx('monta'); const q = tela(p.x, p.y); K.explode(q.x, q.y, 30, ['#fff', '#ffd166', '#7dd3fc', '#f9a8d4'], 260); K.banner(Q().ic + ' ' + Q().nome + '!', 1100); K.diz('Agora sou ' + Q().diz + '!', true); }
  function tela(x, y) { return { x: G.W * (G.W > G.H ? 0.32 : 0.3) + (x - cam.x) * z, y: G.H * 0.5 + (y - cam.y) * z }; }
  function choque(txt, perde) {
    p.inv = 1.8; G.shake = 0.15; K.sfx('boing'); let k = Q().forte ? 0 : Math.min(perde, p.peixes); if (Q().forte) K.diz('A minha casca é forte!', true); else K.diz(txt, true); p.peixes -= k;
    // os peixes que fogem ficam à frente, para se poderem apanhar outra vez
    for (let i = 0; i < k; i++) peixes.push({ x: p.x + 420 + i * 70, y: clamp(p.y + rnd(-90, 90), 80, FUNDO - 90), solto: true });
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; z = clamp(Math.min(G.W / 760, G.H / 640), 0.5, 1.5); const q = Q(), e = K.eixo('volante');
    if (fase === 'festa') { if (Math.random() < dt * 7) K.chuva(4); p.x += 160 * dt; p.y = lerp(p.y, 120, dt); p.a += dt * 8; amigo.x = p.x - 120; amigo.y = p.y + 40; cam.x = p.x; cam.y = lerp(cam.y, 60, dt * 2); if (ft > 2 && (K.tocou('outra') || K.tocou('turbo'))) nova(); K.acaba(); return; }
    if (K.tocou('troca')) troca();
    p.inv = Math.max(0, p.inv - dt); p.preso = Math.max(0, p.preso - dt); const sup = onda(p.x);
    if (K.tocou('turbo') && p.forca >= 0.33 && p.turbo <= 0 && !p.ar) { p.forca -= 0.33; p.turbo = 0.9; K.sfx('whoosh'); }
    p.turbo = Math.max(0, p.turbo - dt);
    if (!p.ar) {
      const vm = (300 + Math.min(9, D.n) * 16) * q.vel * (p.turbo > 0 ? 1.75 : 1) * (p.preso > 0 ? 0.35 : 1) * (1 + e.x * 0.25); p.vx = lerp(p.vx, vm, Math.min(1, dt * 3)); p.vy = lerp(p.vy, e.y * 470 * q.vira * (p.turbo > 0 ? 1.45 : 1), Math.min(1, dt * 4.2 * q.vira)); p.x += p.vx * dt; p.y += p.vy * dt; p.ang = lerp(p.ang, clamp(p.vy / Math.max(200, p.vx), -1.1, 1.1), Math.min(1, dt * 9));
      if (p.y > FUNDO - 50) { p.y = FUNDO - 50; p.vy = Math.min(0, p.vy); }
      if (p.y < sup) { if (p.vy < -170) { p.ar = true; p.gira = 0; p.alto = 0; p.vy *= 1.42 * q.salto; K.sfx('splash'); agua(p.x, sup); } else { p.y = sup; p.vy = Math.max(p.vy, 0); } }
    } else {
      p.vy += GR * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.alto = Math.max(p.alto, sup - p.y); const g = (Math.abs(e.x) > 0.35 ? e.x * 8.5 : 0); if (g) { p.ang += g * dt; p.gira += g * dt; } else p.ang = p.ang + voltaCurta(Math.atan2(p.vy, p.vx) - p.ang) * Math.min(1, dt * 5);
      if (p.y >= onda(p.x) && p.vy > 0) {
        p.ar = false; agua(p.x, onda(p.x)); K.sfx('splash'); const torto = Math.abs(voltaCurta(p.ang - Math.atan2(p.vy, p.vx))), v = Math.floor((Math.abs(p.gira) + 0.8) / TAU);
        if (torto > 1.25) { p.vx *= 0.35; p.vy *= 0.25; K.banner('💦 Chapão!', 800); K.diz('Chap! Que chapão!'); } else { if (v > 0) { p.forca = Math.min(1, p.forca + 0.34 * v); G.addStars(v); K.sfx('tada'); K.banner('🔄 ' + (v > 1 ? v + ' VOLTAS!' : 'UMA VOLTA!'), 1000); } else if (torto < 0.4 && p.alto > 110) { p.forca = Math.min(1, p.forca + 0.2); K.sfx('star'); } p.vy *= 0.62; } p.ang = clamp(voltaCurta(p.ang), -1.1, 1.1);
      }
    }
    p.a += p.vx * dt / 26; rasto.unshift([p.x, p.y, p.ang]); if (rasto.length > 40) rasto.pop(); const r = rasto[Math.min(rasto.length - 1, 24)]; amigo.x = r[0] - 40; amigo.y = lerp(amigo.y, Math.max(r[1] + 36, onda(r[0]) - 200), Math.min(1, dt * 7)); amigo.ang = clamp(r[2], -0.8, 0.8);
    // peixes: apanha-os o nosso animal, e o lagarto os que passarem ao pé dele
    for (const f of peixes) { if (f.ok) continue; const dx = f.x - p.x; if (dx > 200 || dx < -260) continue; const d = Math.hypot(dx, f.y - p.y), d2 = Math.hypot(f.x - amigo.x, f.y - amigo.y); if (d < q.iman || d2 < 44) { f.ok = true; p.peixes++; D.total++; p.forca = Math.min(1, p.forca + 0.03); K.sfx('star'); const s = tela(f.x, f.y); K.explode(s.x, s.y, 8, ['#ffe66d', '#fff', '#ffd166'], 150); if (p.peixes === meta) { K.banner('✨ JÁ CHEGA PARA O RECIFE!', 1600); K.diz('Já temos peixes que chegam! Agora até ao recife!', true); G.addStars(2); } } }
    for (const o of coisas) {
      const dx = o.x - p.x; if (dx < -300 || dx > 900) continue; o.f += dt; if (o.t === 'medusa') o.y += Math.sin(o.f * 1.3) * 60 * dt; if (p.inv > 0 || o.amigo) continue;
      if (o.t === 'medusa' && Math.hypot(dx, o.y - p.y) < 56) { choque('Bzzz! Cócegas de medusa!', 3); p.vx *= 0.5; }
      if (o.t === 'barco' && Math.abs(dx) < 86 && Math.abs(p.y - onda(o.x) + 12) < 46) { choque('Pum! Foi só um encontrão no barquinho!', 3); p.vx *= 0.3; p.vy = Math.max(p.vy, 260); p.ar = false; p.y = onda(p.x) + 30; }
      if (o.t === 'rede' && Math.abs(dx) < 40 && Math.abs(p.y - o.y) < 105) { o.amigo = true; p.preso = 1.1; choque('Uma rede velha! Vamos limpar o mar!', 2); }
      if (o.t === 'caranguejo' && Math.hypot(dx, FUNDO - 60 - p.y) < 62) { choque('Ai! O caranguejo quer brincar!', 2); p.vy = -380; }
    }
    if (p.x > comp) {
      if (p.peixes >= meta) { fase = 'festa'; ft = 0; D.n++; guarda(); G.addStars(5); K.sfx('tada'); K.chuva(90); K.diz('Chegámos ao recife! Os amigos do mar estão todos contentes!', true); }
      else { volta++; const desl = comp; p.x -= desl; amigo.x -= desl; cam.x -= desl; rasto.forEach(function (w) { w[0] -= desl; }); coisas.forEach(function (o) { o.amigo = false; }); K.banner('🐟 Faltam ' + (meta - p.peixes) + '! Outra volta!', 2000); K.diz('Ainda faltam peixes! Vamos dar outra volta!', true); peixes = peixes.filter(function (f) { return !f.solto; }); peixes.forEach(function (f) { f.ok = false; }); }
    }
    cam.x = p.x; cam.y = lerp(cam.y, clamp(p.y, -260, FUNDO - 230), Math.min(1, dt * 4)); K.acaba();
  };
  function voltaCurta(a) { return ((a % TAU) + TAU + Math.PI) % TAU - Math.PI; }
  function agua(x, y) { const s = tela(x, y); for (let i = 0; i < 22; i++) K.part(s.x + rnd(-20, 20), s.y, { vx: rnd(-150, 150), vy: rnd(-380, -90), g: 720, d: 0.8, r: rnd(2, 7), cor: K.esc(['#fff', '#bfe9ff', '#7dd3fc']) }); }

  /* ---------- desenhar ---------- */
  S.draw = function (c, t) {
    if (G.real) G.real.segue(cam.x * (z || 0.7), cam.y * (z || 0.7));      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H, M = mar(); if (!z) z = 0.7; const ysup = tela(0, 0).y;
    const g = c.createLinearGradient(0, ysup - H * 0.8, 0, ysup); g.addColorStop(0, M.ceu[0]); g.addColorStop(1, M.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); G.gfx.sun(c, W * 0.74, ysup - H * 0.36, 32, t); for (let i = 0; i < 4; i++) G.gfx.cloud(c, (((i * 0.3 - cam.x * 0.00006 + t * 0.003) % 1.25 + 1.25) % 1.25 - 0.12) * W, ysup - H * (0.26 + i * 0.09), 28, 0.8);
    c.fillStyle = K.tom(M.agua[0], 0.8); for (let i = -1; i < W / 300 + 2; i++) { const x = i * 300 - (cam.x * 0.12 * z) % 300; c.beginPath(); c.ellipse(x, ysup + 6, 130, 46 + (Math.abs(i) % 3) * 12, 0, Math.PI, 0); c.fill(); }
    const x0 = cam.x - W * 0.34 / z - 60, x1 = cam.x + W * 0.72 / z + 60, w = c.createLinearGradient(0, ysup, 0, ysup + FUNDO * z); w.addColorStop(0, M.agua[0]); w.addColorStop(1, M.agua[1]); c.fillStyle = w; const linha = function () { c.beginPath(); for (let x = x0; x <= x1; x += 18) { const q = tela(x, onda(x)); c.lineTo(q.x, q.y); } }; linha(); c.lineTo(W + 80, H + 10); c.lineTo(-80, H + 10); c.closePath(); c.fill(); linha(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5 * z; c.stroke();
    for (let i = 0; i < 9; i++) { const x = tela(Math.floor(x0 / 260) * 260 + i * 260, 0).x; K.poli(c, [[x, ysup + 40 * z], [x + 50 * z, ysup + 40 * z], [x - 70 * z, ysup + FUNDO * z], [x - 190 * z, ysup + FUNDO * z]], 'rgba(255,255,255,.055)'); }
    // o fundo do mar, com corais
    const yf = tela(0, FUNDO).y; if (yf < H + 60) { c.fillStyle = '#d9c08a'; c.beginPath(); c.moveTo(-10, H + 10); for (let x = x0; x <= x1; x += 30) { const q = tela(x, FUNDO - 14 + Math.sin(x * 0.011) * 14); c.lineTo(q.x, q.y); } c.lineTo(W + 10, H + 10); c.closePath(); c.fill(); }
    for (let i = Math.floor(x0 / 170); i <= x1 / 170; i++) { const h = Math.abs(Math.sin(i * 57.3) * 913) % 1, q = tela(i * 170 + h * 90, FUNDO - 40); if (h < 0.5) selo(c, h < 0.25 ? '🪸' : '🐚', q.x, q.y, (h < 0.25 ? 92 : 40) * z); else { c.lineCap = 'round'; c.strokeStyle = h > 0.75 ? '#1fa463' : '#5cc46a'; c.lineWidth = 11 * z; c.beginPath(); c.moveTo(q.x, q.y + 24 * z); c.quadraticCurveTo(q.x - 20 * z, q.y - 40 * z, q.x + Math.sin(t * 2 + i) * 16 * z, q.y - (60 + h * 70) * z); c.stroke(); } }
    // o recife da chegada
    const rx = tela(comp + 60, 0).x; if (rx < W + 300) { for (let i = 0; i < 7; i++) { const q = tela(comp - 40 + i * 74, FUNDO - 70 - (i % 3) * 46); selo(c, i % 2 ? '🪸' : '🐠', q.x, q.y, (i % 2 ? 150 : 50) * z); } const q = tela(comp + 60, onda(comp + 60) - 90); K.caixa(c, q.x - 80 * z, q.y - 26 * z, 160 * z, 50 * z, 14 * z, '#ffbe0b', '#fff', 4 * z); K.letra(c, 'RECIFE', q.x, q.y, 28 * z, '#fff'); c.fillStyle = '#8a5a34'; c.fillRect(q.x - 5 * z, q.y + 24 * z, 10 * z, 76 * z); }
    for (const f of peixes) if (!f.ok && f.x > x0 && f.x < x1) { const q = tela(f.x, f.y + Math.sin(t * 4 + f.x) * 6); K.circ(c, q.x, q.y, (24 + Math.sin(t * 6 + f.x) * 3) * z, 'rgba(255,230,109,.34)'); selo(c, f.ar ? '🐟' : '🐠', q.x, q.y, 34 * z); G.gfx.star(c, q.x + 15 * z, q.y - 14 * z, 6 * z, '#fff7c2', t * 2); }
    for (const o of coisas) { if (o.x < x0 - 120 || o.x > x1 + 120) continue; coisa(c, o, t); }
    G.bichoDoMar(c, tela(amigo.x, amigo.y).x, tela(amigo.x, amigo.y).y + 20 * z, 0.62 * z, 1, t, p.a, { qual: '🦎', inc: amigo.ang, nada: true });
    if (!(p.inv > 0 && Math.floor(t * 12) % 2)) { const q = tela(p.x, p.y); c.save(); c.translate(q.x, q.y); c.rotate(p.ang); if (p.turbo > 0) for (let i = 0; i < 4; i++) K.circ(c, -(80 + i * 22) * z, Math.sin(t * 30 + i) * 9 * z, (12 - i * 2) * z, 'rgba(255,255,255,.55)'); G.bichoDoMar(c, 0, 28 * z, 1.05 * z, 1, t, p.a, { qual: Q().ic, nada: true }); if (p.preso > 0) { c.strokeStyle = 'rgba(90,70,40,.8)'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 16 * z, -44 * z); c.lineTo(i * 16 * z, 44 * z); c.moveTo(-70 * z, i * 11 * z); c.lineTo(70 * z, i * 11 * z); c.stroke(); } } c.restore(); }
    K.pinta(c); if (fase === 'festa') { K.letra(c, 'CHEGÁMOS AO RECIFE!', W / 2, H * (deit ? 0.28 : 0.22), 36, '#ffd166', W - 40); K.letra(c, '✨ ' + p.peixes + ' peixes', W / 2, H * (deit ? 0.28 : 0.22) + 40, 24); if (ft > 2) K.botao(c, 'outra', W / 2, H - sa.b - 70, 46, '➡️', { cor: '#ffd166', brilha: true, nome: 'MAR NOVO' }); return; }
    painel(c, W, H, sa, deit);
  };
  function coisa(c, o, t) {
    if (o.t === 'medusa') { const q = tela(o.x, o.y); c.save(); c.translate(q.x, q.y); c.scale(z * 1.15, z * 1.15); c.strokeStyle = '#f472b6'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 9, 0); c.quadraticCurveTo(i * 9 + Math.sin(t * 4 + i) * 9, 24, i * 11, 46); c.stroke(); } c.fillStyle = '#f472b6'; c.beginPath(); c.arc(0, 0, 30, Math.PI, 0); c.closePath(); c.fill(); [-9, 9].forEach(function (d) { K.circ(c, d, -10, 5, '#fff'); K.circ(c, d + 1, -9, 2.5, '#222'); }); c.restore(); }
    else if (o.t === 'barco') { const q = tela(o.x, onda(o.x)); c.save(); c.translate(q.x, q.y); c.scale(z, z); c.rotate(Math.sin(t * 1.5 + o.f) * 0.06); K.poli(c, [[-86, -22], [86, -22], [58, 26], [-58, 26]], '#e63946', '#fff', 4); c.fillStyle = '#8a5a34'; c.fillRect(-4, -120, 8, 98); K.poli(c, [[6, -118], [66, -34], [6, -34]], '#fff'); selo(c, '👋', -38, -44, 34); c.restore(); }
    else if (o.t === 'rede') { if (o.amigo) return; const q = tela(o.x, o.y); c.strokeStyle = '#8a7350'; c.lineWidth = 3 * z; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(q.x - 34 * z, q.y + i * 24 * z); c.lineTo(q.x + 34 * z, q.y + i * 24 * z + Math.sin(t * 2 + i) * 6 * z); c.stroke(); } for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(q.x + i * 30 * z, q.y - 104 * z); c.quadraticCurveTo(q.x + i * 30 * z + Math.sin(t * 2) * 12 * z, q.y, q.x + i * 30 * z, q.y + 104 * z); c.stroke(); } K.circ(c, q.x, q.y - 108 * z, 12 * z, '#fb8500', '#fff', 2); }
    else { const q = tela(o.x, FUNDO - 56); selo(c, '🦀', q.x + Math.sin(t * 3 + o.f) * 14 * z, q.y - Math.abs(Math.sin(t * 5)) * 10 * z, 78 * z); }
  }
  function painel(c, W, H, sa, deit) {
    const x = sa.l + 12, y = sa.t + 14, w = Math.min(W - 150, 300); K.caixa(c, x, y, w, 46, 14, 'rgba(15,23,42,.62)'); selo(c, '🐟', x + 24, y + 23, 28); K.letra(c, p.peixes + '/' + meta, x + 74, y + 24, 20, p.peixes >= meta ? '#86efac' : '#ffd166', 66); const a = x + 116, l = w - 150; K.caixa(c, a, y + 19, l, 8, 4, 'rgba(255,255,255,.35)'); K.caixa(c, a, y + 19, Math.max(8, l * clamp(p.x / comp, 0, 1)), 8, 4, '#4ade80'); selo(c, '🪸', x + w - 18, y + 22, 24); K.letra(c, 'MAR ' + D.n + (volta > 1 ? '  ·  VOLTA ' + volta : ''), x + 4, y + 64, 16, '#fff', 200, 'left');
    const r = deit ? clamp(H * 0.16, 46, 76) : clamp(W * 0.145, 46, 84), by = H - sa.b - r - 18, rx = W - sa.r - r - 16; K.stick(c, 'volante', sa.l + r + 18, by, r, '#0ea5e9'); K.botao(c, 'turbo', rx, by, r * 0.9, '💨', { cor: '#38bdf8', nome: 'TURBO', apagado: p.forca < 0.33, brilha: p.forca >= 0.99 }); K.botao(c, 'troca', rx - r * 1.75, by + r * 0.25, r * 0.6, BICHOS[(D.b + 1) % BICHOS.length].ic, { cor: '#ffd166', nome: 'TROCAR' }); K.caixa(c, rx - r * 0.8, by - r - 22, r * 1.6, 12, 6, 'rgba(15,23,42,.6)'); K.caixa(c, rx - r * 0.8, by - r - 22, Math.max(6, r * 1.6 * p.forca), 12, 6, '#38bdf8');
  }
  S.api = function () { return { fase: fase, D: D, p: p, peixes: peixes, coisas: coisas, meta: meta, comp: comp, volta: volta, onda: onda, nova: nova, troca: troca, FUNDO: FUNDO }; };
  G.scenes.golfinho = S;
})();
