/* O BASILISCO (pedido do Isaac por voz, 2026-12-25): "aquele lagarto que corre pela cima da água", "nós temos que
   correr e comer", "na água e na terra". É o basilisco verde, um lagarto de verdade: depressa, corre em pé em duas
   patas por cima da água; se abranda, afunda-se e nada (os de verdade também nadam bem).
   Correr na água gasta FORÇA e comer dá FORÇA, por isso é preciso as duas coisas. Cada terra tem uma meta de comida
   até à pedra do sol, onde está um filhote que passa a vir connosco. A cobra só quer fazer cócegas e não entra na
   água: foge-se dela a correr pelo rio, como na natureza. Nunca se perde. Unidades: y para cima, 0 é a água. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-basilisco', VMIN = 235, VMAX = 390, LEITO = -190, GR = 1350;
  const K = G.kit('basilisco', { salta: 'jump', come: 'fire' }, { salta: 0, come: 2 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const TERRAS = [
    { nome: 'O RIBEIRO', ceu: ['#6fc7ef', '#e9fbe0'], mata: ['#a9d9a0', '#6fb67a', '#3f8f58'], agua: ['#4fc3dc', '#12617f'], rios: [900, 1300, 1600], meta: 0.42 },
    { nome: 'OS NENÚFARES', ceu: ['#7fd6d0', '#fbffd9'], mata: ['#b9dd94', '#7dba6a', '#4a8f4a'], agua: ['#4cc7b0', '#0f5f63'], rios: [1400, 2000, 2400], meta: 0.48 },
    { nome: 'O RIO DA COBRA', ceu: ['#ffb36b', '#fff0c2'], mata: ['#d8c27a', '#9aa552', '#5d7a3c'], agua: ['#5fb3c9', '#1a4f74'], rios: [1500, 2000, 2300, 2700], meta: 0.52, cobra: 2 },
    { nome: 'A NOITE DOS PIRILAMPOS', ceu: ['#101a44', '#3f5a86'], mata: ['#33557a', '#234563', '#173349'], agua: ['#2b6ca0', '#081d3c'], rios: [1900, 2300, 2700, 3000], meta: 0.56, cobra: 2, noite: true },
    { nome: 'O RIO GIGANTE', ceu: ['#58b7f0', '#ffffff'], mata: ['#9fd8b4', '#5fae7f', '#2f7d59'], agua: ['#3fb4e6', '#0b4a86'], rios: [2300, 2900, 3400, 4200], meta: 0.6, cobra: 3 }
  ];
  // t: onde vive; f: a força que dá; ar: altura a que voa
  const COMIDAS = {
    grilo: { e: '🦗', f: 16, onde: 'terra', tam: 34 }, baga: { e: '🍓', f: 14, onde: 'terra', tam: 32 }, flor: { e: '🌺', f: 12, onde: 'terra', tam: 34 },
    libelinha: { f: 24, onde: 'agua', tam: 40, ar: 46 }, mosquito: { e: '🦟', f: 20, onde: 'agua', tam: 32, ar: 34 }, peixe: { e: '🐟', f: 26, onde: 'fundo', tam: 40 }, caracol: { e: '🐌', f: 16, onde: 'fundo', tam: 32 },
    dourada: { f: 100, onde: 'agua', tam: 44, ar: 60 }
  };
  let D, fase, ft, tempo, T, segs, comp, p, comida, coisas, cobra, crias, cam, gotas, z, vistas, dica;

  /* ---------- a terra e os rios ---------- */
  function suave(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function chao(x) {
    let h = 44 + Math.sin(x * 0.006) * 12 + Math.sin(x * 0.017) * 5;
    for (const r of segs) if (x > r.a - 70 && x < r.b + 70) { const k = Math.min(suave((x - r.a + 70) / 190), suave((r.b + 70 - x) / 190)); h = lerp(h, LEITO + Math.sin(x * 0.011) * 22, k); }
    return h;
  }
  function rio(x) { return segs.find(function (r) { return x > r.a && x < r.b; }) || null; }
  function terra() { return TERRAS[(D.n - 1) % TERRAS.length]; }

  S.enter = function () {
    const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), total: g.total || 0 }; K.reset(); tempo = 0; vistas = {}; nova();
    K.diz('Olá! Sou o basilisco, o lagarto que corre por cima da água! Vamos correr e comer!', true);
  };
  S.exit = function () { guarda(); };
  function guarda() { K.guarda(GUARDA, D); }
  function nova() {
    T = terra(); const volta = Math.floor((D.n - 1) / TERRAS.length); segs = []; comida = []; coisas = []; gotas = []; cobra = null; dica = 0;
    let x = 900; T.rios.forEach(function (l) { l = l * (1 + Math.min(3, volta) * 0.15); segs.push({ a: x, b: x + l }); x += l + 1050; }); comp = x - 150;
    let vezes = 0, meta = 0;
    for (let i = 0, a = 300; a < comp - 260; i++, a += rnd(190, 270)) {
      const r = rio(a), agua = r && a > r.a + 90 && a < r.b - 90; if (r && !agua) continue;
      const q = agua ? ['mosquito', 'peixe', 'libelinha', 'caracol', 'mosquito', 'libelinha', 'peixe'][vezes++ % 7] : ['grilo', 'baga', 'grilo', 'flor'][i % 4]; poeComida(q, a);
    }
    meta = Math.round(comida.length * T.meta); segs.forEach(function (r, i) {
      const l = r.b - r.a; if (i === segs.length - 1) poeComida('dourada', r.a + l * 0.32);
      if (l > 850) for (let a = r.a + 620; a < r.b - 260; a += 1150) coisas.push({ t: 'nenufar', x: a, m: 0 });
      if (D.n > 1) for (let a = r.a + 380 + i * 60; a < r.b - 300; a += 900) coisas.push({ t: 'jacare', x: a, m: 0 });
    });
    for (let a = 620; a < comp - 300; a += rnd(330, 520)) if (chao(a) > 20 && chao(a - 90) > 20 && chao(a + 90) > 20) coisas.push({ t: Math.random() < 0.5 ? 'tronco' : 'pedra', x: a, m: 0 });
    p = { meta: meta, x: 60, y: chao(60), vx: 0, vy: 0, f: 1, pe: 0, fase: 0, chao: true, modo: 'terra', forca: 100, comeu: 0, lin: 0, alvo: null, tonto: 0, ouro: 0, rio: 0, melhor: 0, nada: 0 };
    crias = []; for (let i = 0; i < Math.min(4, (D.n - 1) % TERRAS.length); i++) crias.push({ x: -40 - i * 60, y: 40, vx: 0, fase: i, f: 1, pe: 0, modo: 'terra' });
    if (T.cobra) cobra = { x: 0, t: 0, fase: 'espera', marca: segs[T.cobra - 1 < segs.length ? T.cobra - 1 : 0].a - 560, ri: 0 };
    cam = { x: 60, y: 60 }; fase = 'corre'; ft = 0; K.banner('🦎 ' + T.nome, 2200);
  }
  function poeComida(q, x) {
    const c = COMIDAS[q], r = Math.random() * 6; comida.push({ q: q, x: x, x0: x, y: 0, r: r, d: 0, fundo: q === 'peixe' ? rnd(-120, -45) : 0, w: c.onde });
  }
  function ondeComida(b) {
    const c = COMIDAS[b.q]; if (c.onde === 'terra') return { x: b.x, y: chao(b.x) + 16 + (b.q === 'grilo' ? Math.max(0, Math.sin(tempo * 3 + b.r)) * 26 : 0) };
    if (c.ar) return { x: b.x + Math.sin(tempo * 1.3 + b.r) * 26, y: c.ar + Math.sin(tempo * 2.6 + b.r) * 10 };
    if (b.q === 'caracol') return { x: b.x, y: chao(b.x) + 14 };
    const s = Math.max(0, Math.sin(tempo * 0.9 + b.r) - 0.55) / 0.45; return { x: b.x + Math.sin(tempo * 0.7 + b.r) * 46, y: s > 0 ? lerp(b.fundo, 70, Math.sin(s * Math.PI / 2)) : b.fundo };      // os peixes dão saltos fora da água
  }

  /* ---------- update ---------- */
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt;
    for (const g of gotas) { g.t += dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vy -= 900 * dt; } gotas = gotas.filter(function (g) { return g.t < 0.8 && g.y > -4; });
    if (fase === 'festa') {
      p.vx = lerp(p.vx, 0, Math.min(1, dt * 6)); p.x += p.vx * dt; p.y = Math.max(chao(p.x), p.y - 400 * dt); p.modo = 'terra'; p.pe = lerp(p.pe, 0, dt * 4); if (Math.random() < dt * 5) K.chuva(3);
      moveCrias(dt); moveCam(dt); if (ft > 2 && (K.tocou('segue') || K.tocou('come') || K.tocou('salta'))) { K.sfx('whoosh'); D.n++; guarda(); nova(); K.diz(T.nome.toLowerCase() + '! Vamos correr e comer!', true); }
      K.acaba(); return;
    }
    corre(dt, K.eixo('volante')); lingua(dt); moveCoisas(dt); moveCobra(dt); moveCrias(dt); moveCam(dt);
    for (const b of comida) if (b.d > 0) b.d -= dt;
    if (p.x > comp - 110 && p.modo !== 'nada') {
      if (p.comeu >= p.meta) chega(); else { p.x = comp - 110; if (p.vx > 0) p.vx = 0; if ((dica -= dt) < 0) { dica = 6; K.banner('😋 Ainda faltam ' + (p.meta - p.comeu) + '!', 1800); K.diz('Ainda temos fome! Volta para trás e come mais ' + (p.meta - p.comeu) + '!', true); } }
    }
    K.acaba();
  };
  function corre(dt, e) {
    p.tonto = Math.max(0, p.tonto - dt); p.ouro = Math.max(0, p.ouro - dt);
    const g = chao(p.x), mx = p.tonto > 0 ? 0 : Math.abs(e.x) < 0.15 ? 0 : e.x, molha = g < -6, max = VMAX * (p.ouro > 0 ? 1.35 : 1);
    if (mx) p.f = mx > 0 ? 1 : -1;
    if (p.modo === 'nada') {
      const alvo = mx * 165; p.vx += (alvo - p.vx) * Math.min(1, dt * 4); p.nada += dt;
      const vy = Math.abs(e.y) > 0.25 ? -e.y * 150 : (-16 - p.y) * 1.6; p.vy += (vy - p.vy) * Math.min(1, dt * 5); p.y += p.vy * dt; p.y = clamp(p.y, g + 12, -14);
      p.forca = Math.min(100, p.forca + dt * 5);
      if (p.y > -40 && K.tocou('salta')) { p.modo = 'ar'; p.y = 2; p.vy = 430; p.vx = p.f * Math.max(330, Math.abs(p.vx)); p.forca = Math.max(p.forca, 24); K.sfx('splash'); K.sfx('whee'); salpica(16, 1.3); if (!vistas.salto) { vistas.salto = true; K.diz('Boa! E agora corre, corre!', true); } }
      else if (g > -16) { p.modo = 'terra'; p.y = Math.max(g, -16); K.sfx('pop'); }
    } else {
      p.vx += clamp(mx * max - p.vx, -1500 * dt, (p.modo === 'ar' ? 700 : 1150) * dt * (mx ? 1 : 1.3));
      if (p.modo !== 'ar' && K.tocou('salta') && p.tonto <= 0) { p.vy = 540; p.modo = 'ar'; K.sfx('hop'); if (molha) salpica(8, 1); }
      if (p.modo === 'ar') {
        p.vy -= GR * dt; p.y += p.vy * dt;
        const pl = p.vy <= 0 && coisas.find(function (q) { return q.t === 'nenufar' && Math.abs(q.x - p.x) < 58 && p.y < 10 && p.y > -26; });
        if (pl) { p.y = 8; p.vy = 0; p.modo = 'folha'; pl.m = 1; K.sfx('boing'); }
        else if (!molha && p.y <= g) { p.y = g; p.vy = 0; p.modo = 'terra'; }
        else if (molha && p.y <= 0) { p.y = 0; if (Math.abs(p.vx) >= VMIN && p.forca > 0) { p.modo = 'agua'; p.vy = 0; salpica(10, 1); K.sfx('splash'); } else afunda(); }
      } else if (molha && Math.max(g, 0) === 0) {
        const pl = coisas.find(function (q) { return q.t === 'nenufar' && Math.abs(q.x - p.x) < 58; });
        if (pl) { if (p.modo !== 'folha') { pl.m = 1; K.sfx('pop'); } p.modo = 'folha'; p.y = 8; p.forca = Math.min(100, p.forca + dt * 22); }
        else if (Math.abs(p.vx) >= VMIN && p.forca > 0) {      // a correr por cima da água!
          if (p.modo !== 'agua') { p.modo = 'agua'; if (!vistas.agua) { vistas.agua = true; K.banner('💦 A CORRER NA ÁGUA!', 1600); K.diz('Uau! Estamos a correr por cima da água! Não pares!', true); } }
          p.y = 0; p.rio += Math.abs(p.vx) * dt; if (p.ouro <= 0) p.forca = Math.max(0, p.forca - dt * (17 + Math.min(5, D.n) * 1.1));
          if (p.forca < 28 && (dica -= dt) < 0) { dica = 5; K.banner('😋 COME! Falta força!', 1300); K.diz('Come depressa, que falta força!', true); }
        } else afunda();
      } else {
        if (p.modo === 'agua' || p.modo === 'folha') { if (p.rio > 500) { K.sfx('tada'); K.banner('💦 RIO ATRAVESSADO!', 1500); K.diz('Atravessaste o rio a correr!', true); G.addStars(2); } }
        if (g > 0) p.rio = 0; p.modo = 'terra'; p.y = g; p.forca = Math.min(100, p.forca + dt * 6);
      }
    }
    p.x = clamp(p.x + p.vx * dt, 20, comp); if (p.x <= 20 && p.vx < 0) p.vx = 0;
    if (p.modo === 'terra') p.y = Math.max(chao(p.x), chao(p.x) < 0 ? Math.min(0, p.y) : chao(p.x));
    const v = Math.abs(p.vx), ant = p.fase; p.fase += dt * (p.modo === 'nada' ? 5 : 3 + v * 0.055) * (v > 12 || p.modo === 'nada' ? 1 : 0);
    p.pe = lerp(p.pe, p.modo === 'nada' ? 0 : p.modo === 'agua' || v > 215 ? 1 : 0, Math.min(1, dt * 9));
    if (Math.floor(ant / Math.PI) !== Math.floor(p.fase / Math.PI) && p.modo === 'agua') { salpica(6, 0.8); gotas.push({ anel: true, x: p.x, y: 0, vx: 0, vy: 0, t: 0 }); if (Math.random() < 0.3) K.sfx('splash'); }
    for (const q of gotas) if (q.anel) { q.vy = 0; q.y = 0; }
  }
  function afunda() { p.modo = 'nada'; p.y = -10; p.vy = -170; p.rio = 0; p.nada = 0; salpica(18, 1.2); K.sfx('splash'); if (!vistas.nada) { vistas.nada = true; K.banner('🏊 A NADAR!', 1500); K.diz('Chap! Quando paras, afundas. Também sabemos nadar! Salta para correr outra vez!', true); } }
  function salpica(n, f) { for (let i = 0; i < n; i++) gotas.push({ x: p.x + rnd(-16, 16), y: 2, vx: rnd(-130, 130) - p.vx * 0.25, vy: rnd(120, 330) * f, t: 0, r: rnd(2, 5) }); if (gotas.length > 200) gotas.splice(0, gotas.length - 200); }

  // comer: 👅 apanha de longe; se lhe passarmos mesmo por cima, também se come
  function boca() { return { x: p.x + p.f * lerp(66, 44, p.pe), y: p.y + lerp(34, 92, p.pe) }; }
  function lingua(dt) {
    if (p.lin > 0) { p.lin -= dt; if (p.alvo && p.lin < 0.14) { engole(p.alvo); p.alvo = null; } }
    const b = boca(); let perto = null, m = 1e9;
    for (const q of comida) { if (q.d > 0) continue; const o = ondeComida(q), dx = (o.x - b.x) * p.f, d = Math.hypot(o.x - b.x, o.y - b.y); if (d < 24) { if (q !== p.alvo) engole(q); continue; } if (dx > -60 && d < 190 && d < m) { m = d; perto = q; } }
    p.perto = perto;
    if (K.tocou('come') && p.lin <= 0 && p.tonto <= 0) { p.lin = 0.28; p.alvo = perto; K.sfx(perto ? 'gulp' : 'pop'); }
  }
  function engole(q) {
    if (q.d > 0) return; const c = COMIDAS[q.q], o = tela(q.x, ondeComida(q).y); q.d = q.q === 'dourada' ? 40 : 11; p.comeu++; D.total++; p.forca = Math.min(100, p.forca + c.f); p.nham = 0.4; K.sfx('nham'); G.addStars(1);
    K.explode(o.x, o.y, 8, ['#fff3b0', '#95d5b2', '#ffd166'], 160); K.part(o.x, o.y - 20, { txt: '😋', vy: -90, d: 0.8, r: 30 });
    if (q.q === 'dourada') { p.ouro = 7; K.sfx('tada'); K.banner('✨ SUPER CORRIDA!', 1700); K.diz('A libelinha dourada! Super corrida!', true); }
    if (p.comeu === p.meta) { K.sfx('tada'); K.banner('😋 BARRIGA CHEIA!', 1900); K.diz('Barriga cheia! Agora corre até à pedra do sol!', true); }
  }
  function moveCoisas(dt) {
    for (const q of coisas) {
      q.m = Math.max(0, q.m - dt); const dx = Math.abs(q.x - p.x); if (q.m > 0 || q.t === 'nenufar' || p.tonto > 0) continue;
      if (q.t === 'jacare' && dx < 74 && p.modo !== 'nada' && p.y < 22) { q.m = 1.6; p.modo = 'ar'; p.y = 24; p.vy = 640; p.vx = p.f * Math.max(300, Math.abs(p.vx)); K.sfx('nhac'); K.sfx('boing'); K.banner('🐊 BOING!', 900); if (!vistas.jacare) { vistas.jacare = true; K.diz('O jacaré estava a dormir! Deu-nos um salto!', true); } }
      else if ((q.t === 'pedra' || q.t === 'tronco') && dx < 34 && p.modo === 'terra' && Math.abs(p.vx) > 40) { q.m = 1; p.modo = 'ar'; p.vy = 380; p.vx *= 0.55; p.forca = Math.max(10, p.forca - 6); G.shake = 0.1; K.sfx('boing'); }
    }
  }
  function moveCobra(dt) {
    if (!cobra) return; const c = cobra; c.t += dt; c.ri = Math.max(0, c.ri - dt);
    if (c.fase === 'espera') { if (p.x > c.marca) { c.fase = 'corre'; c.x = p.x - 320; c.t = 0; K.sfx('susto'); K.banner('🐍 A COBRA DAS CÓCEGAS!', 1800); K.diz('Vem aí a cobra das cócegas! Foge pela água, que ela não sabe nadar!', true); } return; }
    if (c.fase === 'corre') {
      const nx = c.x + Math.sign(p.x - c.x) * Math.min(345, 270 + c.t * 9) * dt; if (chao(nx) > 8) c.x = nx;
      else if (p.modo === 'agua' || p.modo === 'nada' || rio(p.x) || Math.abs(p.x - c.x) > 900) { c.fase = 'fica'; K.sfx('tada'); K.banner('🌊 FUGISTE PELA ÁGUA!', 1700); K.diz('A cobra ficou na margem! Adeus, cobra!', true); G.addStars(2); }
      if (Math.abs(p.x - c.x) < 46 && p.y < chao(c.x) + 46) { c.fase = 'amiga'; p.tonto = 1.5; p.vx = 0; p.forca = Math.max(20, p.forca - 15); K.sfx('giggle'); K.banner('😂 CÓCEGAS!', 1600); K.diz('Cócegas, cócegas! Ah ah ah!', true); }
    }
  }
  function moveCrias(dt) {
    let ax = p.x, ay = p; crias.forEach(function (c, i) {
      const alvo = ax - p.f * 74, v = clamp((alvo - c.x) * 4, -560, 560); c.vx = v; if (Math.abs(v) > 20) c.f = v > 0 ? 1 : -1; c.x += v * dt; const g = chao(c.x); c.y = lerp(c.y, p.modo === 'nada' && g < 0 ? Math.max(g + 12, ay.y) : Math.max(g, 0), Math.min(1, dt * 9)); c.modo = c.y < -8 ? 'nada' : 'terra';
      c.fase += dt * (4 + Math.abs(v) * 0.07) * (Math.abs(v) > 16 ? 1 : 0); c.pe = lerp(c.pe, Math.abs(v) > 200 && c.modo !== 'nada' ? 1 : 0, Math.min(1, dt * 8)); ax = c.x; ay = c;
    });
  }
  function moveCam(dt) { const k = Math.min(1, dt * 4), l = G.W > G.H ? 170 : 90; cam.x = lerp(cam.x, p.x + p.f * l * clamp(Math.abs(p.vx) / 250, 0.25, 1), k); cam.y = lerp(cam.y, p.modo === 'nada' ? p.y * 0.7 : 44, k); }
  function chega() {
    fase = 'festa'; ft = 0; guarda(); G.addStars(5); K.sfx('tada'); K.chuva(80); const ult = (D.n % TERRAS.length) === 0;
    K.banner(ult ? '🏆 A FAMÍLIA TODA!' : '🦎 UM FILHOTE NOVO!', 2600); K.diz(ult ? 'Conseguiste! A família dos basiliscos está toda junta! És o campeão da água!' : 'Chegámos à pedra do sol! Um filhote quer correr connosco!', true);
  }

  /* ---------- desenhar ---------- */
  function tela(x, y) { return { x: G.W * 0.5 + (x - cam.x) * z, y: G.H * (G.W > G.H ? 0.6 : 0.52) - (y - cam.y) * z }; }
  const selos = G.cofre({});
  function selo(c, e, x, y, tam) {
    let k = selos[e]; if (!k) { k = selos[e] = document.createElement('canvas'); k.width = k.height = 160; K.emoji(k.getContext('2d'), e, 80, 84, 120); }
    const l = tam * 160 / 120; c.drawImage(k, x - l / 2, y - l / 2, l, l);
  }
  function perna(c, x, y, px, py, l, gr, cor, mao) {      // da anca (x,y) ao pé (px,py), com o joelho para a frente
    const dx = px - x, dy = py - y, d = Math.min(l * 1.98, Math.hypot(dx, dy)) || 1, a = Math.atan2(dy, dx) - Math.acos(clamp(d / (2 * l), -1, 1)), jx = x + Math.cos(a) * l, jy = y + Math.sin(a) * l;
    c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = gr; c.beginPath(); c.moveTo(x, y); c.lineTo(jx, jy); c.stroke(); c.lineWidth = gr * 0.62; c.beginPath(); c.moveTo(jx, jy); c.lineTo(px, py); c.stroke();
    c.lineWidth = gr * 0.26; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + mao, py - 2 + i * mao * 0.22); c.stroke(); }      // os dedos compridos
  }
  // o basilisco: a mesma pose para o pai e para as crias. y é o chão, virado para a direita
  function basilisco(c, b, esc, nada, t) {
    const v = nada ? 0 : b.pe, th = lerp(0.08, 0.86, v), f = b.fase, bal = Math.sin(f * 2) * 2 * (Math.abs(b.vx) > 20 ? 1 : 0), H = [-14 - v * 2, -lerp(24, 42, v) + bal], L = 62, cs = Math.cos(th), sn = -Math.sin(th), O = [H[0] + cs * L, H[1] + sn * L], n = [sn, -cs];
    const cor = '#3fae49', esc2 = '#23793a', barr = '#c8ec8a', cx = O[0] + lerp(20, 13, v), cy = O[1] - lerp(8, 13, v);
    c.save(); c.scale(esc, esc); c.lineJoin = 'round';
    const passo = function (k, l) { const a = f + k; return nada ? [-22 + Math.sin(a) * 9, H[1] + 12] : [Math.cos(a) * l, -Math.max(0, Math.sin(a)) * lerp(12, 26, v)]; };
    // pernas de lá
    const p1 = passo(Math.PI, lerp(16, 34, v)); perna(c, H[0] + 2, H[1] + 3, H[0] + 6 + p1[0], p1[1], 26, 10, esc2, 17);
    if (v < 0.5) { const q = passo(0.6, 14); perna(c, O[0] - 4, O[1] + 5, O[0] + (nada ? -16 : q[0]), nada ? O[1] + 14 : q[1], 15, 7, esc2, 9); } else perna(c, O[0] - 4, O[1] + 5, O[0] + 10 + Math.sin(f) * 5, O[1] + 23, 14, 6, esc2, 8);
    // cauda comprida, com a crista
    const cd = []; for (let i = 0; i <= 14; i++) { const k = i / 14, on = Math.sin(t * (nada ? 7 : 3) + f - k * 5) * k * (nada ? 15 : 7); cd.push([H[0] - k * 128, H[1] + 2 + on + lerp(k * 17, -Math.sin(k * 2.6) * 26 + k * 24, v), 11 * Math.pow(1 - k, 0.85) + 0.8]); }
    c.fillStyle = '#7fcf5f'; c.strokeStyle = esc2; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cd[0][0], cd[0][1] - 9); for (let i = 1; i < 9; i++) c.lineTo(cd[i][0], cd[i][1] - cd[i][2] - Math.sin(i / 9 * Math.PI) * 19); c.lineTo(cd[9][0], cd[9][1]); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = cor; c.beginPath(); cd.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1] - q[2]); else c.moveTo(q[0], q[1] - q[2]); }); for (let i = 14; i >= 0; i--) c.lineTo(cd[i][0], cd[i][1] + cd[i][2]); c.closePath(); c.fill();
    c.strokeStyle = esc2; c.lineWidth = 2.4; for (let i = 2; i < 13; i += 2) { c.beginPath(); c.moveTo(cd[i][0], cd[i][1] - cd[i][2]); c.lineTo(cd[i][0] - 2, cd[i][1] + cd[i][2] * 0.4); c.stroke(); }
    // vela das costas
    const vela = []; for (let i = 0; i <= 8; i++) { const k = i / 8, a = 9 + Math.sin(k * Math.PI) * 25; vela.push([H[0] + cs * L * k + n[0] * a, H[1] + sn * L * k + n[1] * a]); }
    c.fillStyle = '#7fcf5f'; c.strokeStyle = esc2; c.lineWidth = 1.2; c.beginPath(); c.moveTo(H[0], H[1]); vela.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.lineTo(O[0], O[1]); c.closePath(); c.fill(); c.stroke();
    for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(H[0] + cs * L * i / 8, H[1] + sn * L * i / 8); c.lineTo(vela[i][0], vela[i][1]); c.stroke(); }
    // corpo e barriga
    c.lineCap = 'round'; c.strokeStyle = cor; c.lineWidth = 25; c.beginPath(); c.moveTo(H[0], H[1]); c.quadraticCurveTo(H[0] + cs * L * 0.5 - n[0] * 5, H[1] + sn * L * 0.5 - n[1] * 5, O[0], O[1]); c.stroke();
    c.strokeStyle = barr; c.lineWidth = 9; c.beginPath(); c.moveTo(H[0] - n[0] * 8, H[1] - n[1] * 8); c.quadraticCurveTo(H[0] + cs * L * 0.5 - n[0] * 13, H[1] + sn * L * 0.5 - n[1] * 13, O[0] - n[0] * 7, O[1] - n[1] * 7); c.stroke();
    for (let i = 0; i < 6; i++) K.circ(c, H[0] + cs * L * (0.05 + i * 0.17) + n[0] * 4, H[1] + sn * L * (0.05 + i * 0.17) + n[1] * 4, 2.3, i % 2 ? '#a8e6f0' : '#e9f7a0');
    c.strokeStyle = cor; c.lineWidth = 18; c.beginPath(); c.moveTo(O[0], O[1]); c.lineTo(cx, cy); c.stroke();
    // cabeça com crista
    const ab = b.lin > 0 || b.nham > 0 ? 5 : 0; c.save(); c.translate(cx, cy); c.rotate(lerp(0, -0.1, v));
    c.fillStyle = '#7fcf5f'; c.strokeStyle = esc2; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, -8); c.quadraticCurveTo(-4, -34, -25, -29); c.quadraticCurveTo(-18, -12, -10, -3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = barr; c.beginPath(); c.moveTo(-8, 5); c.lineTo(29, 3 + ab); c.quadraticCurveTo(20, 13 + ab, -6, 12); c.closePath(); c.fill(); if (ab) { c.fillStyle = '#e5647a'; c.beginPath(); c.moveTo(0, 3); c.lineTo(28, 2); c.lineTo(28, 3 + ab); c.lineTo(0, 6); c.fill(); }
    c.fillStyle = cor; c.beginPath(); c.moveTo(-12, 6); c.quadraticCurveTo(-13, -12, 4, -12); c.quadraticCurveTo(18, -10, 32, -1); c.quadraticCurveTo(33, 4, 28, 4); c.closePath(); c.fill(); K.circ(c, 27, -2, 1.2, esc2);
    K.circ(c, 6, -4, 5.6, '#ffc93c', '#5a4a10', 1); if (b.tonto > 0) K.letra(c, '×', 6, -4, 10); else { c.fillStyle = '#111'; c.beginPath(); c.ellipse(7, -4, 2.1, 4, 0, 0, TAU); c.fill(); K.circ(c, 8, -6, 1.1, '#fff'); } c.restore();
    // pernas de cá
    const p2 = passo(0, lerp(16, 34, v)); perna(c, H[0], H[1] + 4, H[0] + 4 + p2[0], p2[1], 26, 12, '#48bd52', 18);
    if (v < 0.5) { const q = passo(Math.PI + 0.6, 14); perna(c, O[0] - 2, O[1] + 7, O[0] + (nada ? -14 : q[0]), nada ? O[1] + 18 : q[1], 15, 8, '#48bd52', 10); } else perna(c, O[0] - 2, O[1] + 7, O[0] + 12 - Math.sin(f) * 6, O[1] + 26, 14, 7, '#48bd52', 9);
    c.restore();
  }
  function libelinha(c, x, y, s, t, ouro) {
    c.save(); c.translate(x, y); c.scale(s / 40, s / 40); if (ouro) K.circ(c, 0, 0, 30 + Math.sin(t * 6) * 4, 'rgba(255,221,51,.35)');
    c.strokeStyle = ouro ? '#ffd60a' : '#2f9ed8'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(8, 0); c.lineTo(-22, 3); c.stroke(); K.circ(c, 11, -1, 5.5, ouro ? '#ffb703' : '#1c6fa8'); K.circ(c, 13, -3, 1.6, '#fff');
    const a = Math.sin(t * 40) * 0.5; [[-0.5, 1], [0.35, 1], [-0.5, -0.4], [0.35, -0.4]].forEach(function (q) { c.save(); c.translate(2, -2); c.rotate(q[0] + a * q[1]); c.fillStyle = ouro ? 'rgba(255,243,176,.85)' : 'rgba(235,250,255,.8)'; c.beginPath(); c.ellipse(0, -13, 4.5, 14, 0, 0, TAU); c.fill(); c.restore(); }); c.restore();
  }
  function mata(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H * 0.75); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); const base = tela(0, 30).y;
    if (T.noite) { for (let i = 0; i < 60; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i); K.circ(c, (i * 97.3) % W, (i * 53.7) % (H * 0.45), 1.3 + (i % 3) * 0.6, '#ffe566'); } c.globalAlpha = 1; K.circ(c, W * 0.75, H * 0.16, 30, '#f8f1cf'); }
    for (let k = 0; k < 3; k++) {      // três filas de árvores da selva, cada uma mais perto
      const par = [0.12, 0.28, 0.5][k], esp = [120, 190, 300][k] * z, off = -(cam.x * par * z) % esp, i0 = Math.floor(cam.x * par * z / esp), y = base + [0, 14, 34][k] * z; c.fillStyle = T.mata[k];
      for (let i = -1; i < W / esp + 2; i++) {
        const n = Math.abs(Math.sin((i + i0) * 12.7 + k * 5) * 43758) % 1, x = off + i * esp + n * esp * 0.4, h = ([210, 300, 420][k] + n * 130) * z, l = [9, 15, 26][k] * z;
        c.fillStyle = k === 2 ? (T.noite ? '#0f2535' : '#6b4a2c') : T.mata[k]; c.fillRect(x - l / 2, y - h, l, h + 60 * z); c.fillStyle = T.mata[k];
        for (let j = 0; j < 5; j++) { const r = h * (0.2 + (j % 2) * 0.05); c.beginPath(); c.arc(x + (j - 2) * h * 0.14, y - h - Math.sin(j * 1.6 + n) * h * 0.07, r, 0, TAU); c.fill(); }
        if (k === 2 && n > 0.4) { c.strokeStyle = T.mata[1]; c.lineWidth = 4 * z; c.beginPath(); c.moveTo(x + h * 0.2, y - h * 0.9); c.quadraticCurveTo(x + h * 0.26 + Math.sin(t + n * 6) * 8, y - h * 0.55, x + h * 0.2, y - h * 0.4); c.stroke(); }
        c.beginPath(); c.arc(x + esp * 0.45, y + 14 * z, [34, 48, 64][k] * z, Math.PI, 0); c.fill();
      }
      c.fillRect(0, y + 8 * z, W, H);
    }
    if (T.noite) for (let i = 0; i < 26; i++) { const x = ((i * 137 - cam.x * 0.6 * z) % (W + 60) + W + 60) % (W + 60) - 30; c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i * 2); K.circ(c, x, base - (30 + (i * 41) % 190) * z + Math.sin(t + i) * 12, 3, '#e9ff70'); c.globalAlpha = 1; }
    else for (let i = 0; i < 5; i++) { const x = W * (i * 0.27) + Math.sin(t * 0.3 + i) * 20; K.poli(c, [[x, 0], [x + W * 0.09, 0], [x - W * 0.05, base], [x - W * 0.24, base]], 'rgba(255,255,220,.1)'); }
  }
  function visivel(x, m) { return Math.abs(x - cam.x) < G.W / z / 2 + (m || 80); }

  S.draw = function (c, t) {
    if (G.real) G.real.segue(cam.x * z, cam.y * z);      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H; z = deit ? clamp(H / 470, 0.7, 1.7) : clamp(W / 500, 0.7, 1.7);
    mata(c, W, H, t);
    const x0 = cam.x - W / z / 2 - 20, x1 = cam.x + W / z / 2 + 20, nv = tela(0, 0).y, passo = Math.max(10, 12 / z);
    // a água por trás de tudo
    for (const r of segs) if (r.b + 80 > x0 && r.a - 80 < x1) {
      const a = tela(r.a - 80, 0).x, b = tela(r.b + 80, 0).x, g = c.createLinearGradient(0, nv, 0, nv + 210 * z); g.addColorStop(0, T.agua[0]); g.addColorStop(1, T.agua[1]); c.fillStyle = g; c.fillRect(a, nv, b - a, H);
      for (let i = 0; i < 9; i++) { const x = tela(lerp(r.a, r.b, (i * 0.137 + 0.03) % 1), 0).x; K.poli(c, [[x, nv], [x + 34 * z, nv], [x - 20 * z, nv + 190 * z], [x - 76 * z, nv + 190 * z]], 'rgba(255,255,255,.07)'); }
      for (let a2 = r.a + 60; a2 < r.b - 40; a2 += 95) if (visivel(a2)) { const o = tela(a2, chao(a2)), h = (50 + (a2 * 7) % 45) * z; c.strokeStyle = '#2f9b6a'; c.lineWidth = 5 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x, o.y + 6); c.quadraticCurveTo(o.x + Math.sin(t + a2) * 14 * z, o.y - h * 0.5, o.x - Math.sin(t + a2) * 12 * z, o.y - h); c.stroke(); }
    }
    // o chão, com relva só onde é terra
    const pts = []; for (let x = Math.floor(x0 / passo) * passo; x <= x1; x += passo) pts.push([x, chao(x)]);
    const cam2 = function (dy) { c.beginPath(); pts.forEach(function (q, i) { const o = tela(q[0], q[1] - dy); if (i) c.lineTo(o.x, o.y); else c.moveTo(o.x, o.y); }); c.lineTo(W + 40, H + 40); c.lineTo(-40, H + 40); c.closePath(); };
    cam2(0); c.fillStyle = T.noite ? '#3f5a48' : '#b98b56'; c.fill(); cam2(40); c.fillStyle = T.noite ? '#31443c' : '#96683c'; c.fill();
    c.strokeStyle = T.noite ? '#2f7a55' : '#5fb64a'; c.lineWidth = 15 * z; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); let pega = false; pts.forEach(function (q) { if (q[1] < 12) { pega = false; return; } const o = tela(q[0], q[1] - 4); if (pega) c.lineTo(o.x, o.y); else c.moveTo(o.x, o.y); pega = true; }); c.stroke();
    for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) { const h = chao(x); if (h < 24) continue; const o = tela(x, h), s = (12 + (x * 13 % 9 + 9) % 9) * z; c.strokeStyle = T.noite ? '#3a8f63' : '#7fd05f'; c.lineWidth = 2.6 * z; c.beginPath(); [-0.5, 0, 0.5].forEach(function (d) { c.moveTo(o.x, o.y); c.lineTo(o.x + d * s, o.y - s); }); c.stroke(); }
    const s0 = tela(comp, chao(comp)); pedraSol(c, s0.x, s0.y, t);
    for (const q of coisas) if (visivel(q.x, 160)) coisa(c, q, t);
    for (const b of comida) if (b.d <= 0 && visivel(b.x, 60)) {
      const k = COMIDAS[b.q], o = ondeComida(b), q = tela(o.x, o.y), s = k.tam * z * (deit ? 1 : 1.12); if (b === p.perto) K.circ(c, q.x, q.y, s * (0.85 + 0.06 * Math.sin(t * 9)), 'rgba(255,240,120,.55)');
      if (!k.e) libelinha(c, q.x, q.y, s, t, b.q === 'dourada'); else selo(c, k.e, q.x, q.y, s);
    }
    if (cobra && cobra.fase !== 'espera' && visivel(cobra.x, 260)) aCobra(c, t);
    crias.forEach(function (b) { const o = tela(b.x, b.y); c.save(); c.translate(o.x, o.y); c.scale(b.f, 1); basilisco(c, b, z * 0.5, b.modo === 'nada', t); c.restore(); });
    const o = tela(p.x, p.y); if (p.modo !== 'nada') { const g = tela(p.x, Math.max(0, chao(p.x))); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(g.x, g.y + 2, 44 * z, 7 * z, 0, 0, TAU); c.fill(); }
    if (p.lin > 0) { const b = boca(), k = Math.sin((0.28 - p.lin) / 0.28 * Math.PI), a = p.alvo ? ondeComida(p.alvo) : { x: b.x + p.f * 120, y: b.y }, i = tela(b.x, b.y), f = tela(lerp(b.x, a.x, k), lerp(b.y, a.y, k)); c.strokeStyle = '#ff6b8a'; c.lineWidth = 7 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(i.x, i.y); c.lineTo(f.x, f.y); c.stroke(); K.circ(c, f.x, f.y, 7 * z, '#ff8fa6'); }
    p.nham = Math.max(0, (p.nham || 0) - 1 / 60); if (p.ouro > 0) { K.circ(c, o.x, o.y - 40 * z, (78 + Math.sin(t * 9) * 6) * z, 'rgba(255,221,51,.28)'); }
    c.save(); c.translate(o.x, o.y); c.scale(p.f, 1); if (p.tonto > 0) { c.translate(0, -20 * z); c.rotate(Math.sin(t * 22) * 0.18); c.translate(0, 20 * z); } basilisco(c, p, z, p.modo === 'nada', t); c.restore(); if (p.tonto > 0) K.emoji(c, '😂', o.x, o.y - 120 * z, 34 * z);
    // a água por cima do que está mergulhado, e as ondinhas
    for (const r of segs) if (r.b + 80 > x0 && r.a - 80 < x1) {
      c.save(); c.beginPath(); const u0 = Math.max(x0, r.a - 80), u1 = Math.min(x1, r.b + 80), l = []; for (let x = u0; x <= u1; x += passo) if (chao(x) < 0) l.push([x, Math.sin(x * 0.05 + t * 3) * 2]);
      if (l.length > 1) { l.forEach(function (q, i) { const a = tela(q[0], q[1]); if (i) c.lineTo(a.x, a.y); else c.moveTo(a.x, a.y); }); for (let i = l.length - 1; i >= 0; i--) { const a = tela(l[i][0], chao(l[i][0])); c.lineTo(a.x, a.y); } c.closePath(); c.globalAlpha = 0.3; c.fillStyle = T.agua[0]; c.fill(); if (G.real && G.real.espelho) { c.save(); c.clip(); G.real.espelho(c, tela(0, 0).y, tela(u0, 0).x, tela(u1, 0).x, tela(0, 0).y + 170 * z, 0.5); c.restore(); } c.globalAlpha = 0.85; c.strokeStyle = '#fff'; c.lineWidth = 3 * z; c.beginPath(); l.forEach(function (q, i) { const a = tela(q[0], q[1]); if (i) c.lineTo(a.x, a.y); else c.moveTo(a.x, a.y); }); c.stroke(); } c.restore();
    }
    for (const g of gotas) { const q = tela(g.x, g.y); if (g.anel) { c.globalAlpha = 1 - g.t / 0.8; c.strokeStyle = '#fff'; c.lineWidth = 3 * z; c.beginPath(); c.ellipse(q.x, q.y, (14 + g.t * 70) * z, (3 + g.t * 10) * z, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } else K.circ(c, q.x, q.y, g.r * z, 'rgba(255,255,255,.9)'); }
    K.pinta(c); painel(c, W, H, t, sa, deit);
  };
  function pedraSol(c, x, y, t) {
    if (x < -260 || x > G.W + 260) return; const s = z; K.circ(c, x + 60 * s, y - 210 * s, 60 * s, 'rgba(255,221,51,.28)'); G.gfx.sun(c, x + 60 * s, y - 210 * s, 34 * s, t);
    K.poli(c, [[x - 90 * s, y + 12 * s], [x - 66 * s, y - 36 * s], [x + 10 * s, y - 54 * s], [x + 150 * s, y - 50 * s], [x + 190 * s, y + 12 * s]], '#b9b2a4', '#8c8577', 3); K.poli(c, [[x - 60 * s, y - 34 * s], [x + 10 * s, y - 52 * s], [x + 148 * s, y - 48 * s], [x + 60 * s, y - 34 * s]], '#d8d2c4');
    const ult = D.n % TERRAS.length === 0; (ult ? [[20, 0.95], [120, 0.8]] : [[50, 0.5]]).forEach(function (q, i) { c.save(); c.translate(x + q[0] * s, y - 46 * s - (fase === 'festa' ? Math.abs(Math.sin(t * 6 + i)) * 26 * s : 0)); c.scale(-1, 1); basilisco(c, { pe: 0, fase: i, vx: 0 }, s * q[1], false, t + i); c.restore(); });
  }
  function coisa(c, q, t) {
    const o = tela(q.x, q.t === 'pedra' || q.t === 'tronco' ? chao(q.x) : 0), s = z;
    if (q.t === 'nenufar') { const y = o.y - 5 * s + Math.sin(t * 2 + q.x) * 2 * s; c.fillStyle = '#2f8f4a'; c.beginPath(); c.ellipse(o.x, y + 4 * s, 66 * s, 11 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#58c065'; c.beginPath(); c.ellipse(o.x, y, 66 * s, 10 * s, 0, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#ff9ecb' : '#ffc4e1'; c.beginPath(); c.ellipse(o.x + (44 + (i - 2) * 6) * s, y - 11 * s, 5 * s, 12 * s, (i - 2) * 0.4, 0, TAU); c.fill(); } return; }
    if (q.t === 'pedra') { K.poli(c, [[o.x - 32 * s, o.y + 6 * s], [o.x - 24 * s, o.y - 18 * s], [o.x - 2 * s, o.y - 30 * s], [o.x + 24 * s, o.y - 20 * s], [o.x + 33 * s, o.y + 6 * s]], '#8d99a6', '#66717d', 2); K.poli(c, [[o.x - 20 * s, o.y - 17 * s], [o.x - 2 * s, o.y - 27 * s], [o.x + 14 * s, o.y - 19 * s]], '#b4bec8'); return; }
    if (q.t === 'tronco') { K.caixa(c, o.x - 38 * s, o.y - 24 * s, 76 * s, 28 * s, 13 * s, '#8a5a34', '#5f3b20', 2); K.circ(c, o.x + 28 * s, o.y - 10 * s, 13 * s, '#d8ab74', '#5f3b20', 2); K.circ(c, o.x + 28 * s, o.y - 10 * s, 6 * s, '#b98048'); c.fillStyle = '#6bbf59'; c.beginPath(); c.ellipse(o.x - 14 * s, o.y - 24 * s, 18 * s, 5 * s, 0, 0, TAU); c.fill(); return; }
    const ac = q.m > 0, y = o.y + Math.sin(t * 1.6 + q.x) * 2 * s;      // o jacaré dorminhoco, só com as costas e o focinho de fora
    c.fillStyle = '#4d7f3f'; c.beginPath(); c.ellipse(o.x - 20 * s, y, 58 * s, 14 * s, 0, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) K.poli(c, [[o.x + (-66 + i * 15) * s, y - 10 * s], [o.x + (-59 + i * 15) * s, y - 21 * s], [o.x + (-52 + i * 15) * s, y - 10 * s]], '#3b6630');
    c.save(); c.translate(o.x + 30 * s, y - 4 * s); c.rotate(ac ? -0.5 : 0); K.caixa(c, -6 * s, -12 * s, 62 * s, 14 * s, 6 * s, '#5b9449'); K.circ(c, 4 * s, -13 * s, 8 * s, '#5b9449'); if (ac) { K.circ(c, 5 * s, -14 * s, 5 * s, '#fff'); K.circ(c, 6 * s, -14 * s, 2.4 * s, '#111'); } else { c.strokeStyle = '#26401f'; c.lineWidth = 2 * s; c.beginPath(); c.arc(5 * s, -14 * s, 4 * s, 0.2, Math.PI - 0.2); c.stroke(); } c.restore(); if (!ac) K.emoji(c, '💤', o.x + 48 * s, y - (34 + Math.sin(t * 2) * 5) * s, 20 * s);
  }
  function aCobra(c, t) {
    const v = cobra.fase === 'corre', d = p.x >= cobra.x ? 1 : -1, pt = []; for (let i = 0; i <= 18; i++) { const x = cobra.x - d * i * 11, o = tela(x, Math.max(chao(x), -6) + 12 + Math.sin(i * 0.7 - t * (v ? 13 : 2)) * 9); pt.push(o); }
    c.lineCap = 'round'; c.lineJoin = 'round'; [['#8a4f1d', 21], ['#e0913a', 16]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1] * z; c.beginPath(); pt.forEach(function (o, i) { if (i) c.lineTo(o.x, o.y); else c.moveTo(o.x, o.y); }); c.stroke(); }); for (let i = 2; i < 18; i += 3) K.circ(c, pt[i].x, pt[i].y, 5 * z, '#ffe08a');
    const h = pt[0]; c.save(); c.translate(h.x, h.y - 10 * z); c.scale(d * z, z); c.fillStyle = '#e0913a'; c.beginPath(); c.ellipse(8, 0, 21, 14, 0, 0, TAU); c.fill(); K.circ(c, 11, -6, 5, '#fff'); K.circ(c, 13, -6, 2.4, '#111'); c.strokeStyle = '#8a4f1d'; c.lineWidth = 2; c.beginPath(); c.arc(16, 2, 7, 0.3, 2); c.stroke(); if (Math.sin(t * 9) > 0.2) { c.strokeStyle = '#ff4d6d'; c.beginPath(); c.moveTo(28, 2); c.lineTo(40, 3); c.moveTo(38, 3); c.lineTo(43, -1); c.moveTo(38, 3); c.lineTo(43, 7); c.stroke(); } c.restore();
    if (cobra.fase !== 'corre') K.emoji(c, cobra.fase === 'fica' ? '👋' : '💛', h.x, h.y - 52 * z, 28 * z); else K.emoji(c, '🪶', h.x, h.y - 48 * z, 28 * z);
  }
  function painel(c, W, H, t, sa, deit) {
    const y = sa.t + 12, l = Math.min(210, W - 150), x = sa.l + 10; K.caixa(c, x, y, l, 80, 16, 'rgba(15,23,42,.62)');
    K.emoji(c, '😋', x + 24, y + 23, 25); K.letra(c, p.comeu + ' / ' + p.meta, x + 46, y + 24, 21, p.comeu >= p.meta ? '#ffd166' : '#fff', l - 60, 'left');
    K.emoji(c, '💪', x + 24, y + 57, 22); K.caixa(c, x + 44, y + 48, l - 58, 18, 9, '#1e293b', '#fff', 2); const f = p.ouro > 0 ? 1 : p.forca / 100, baixo = f < 0.28; if (f > 0.02) K.caixa(c, x + 46, y + 50, Math.max(10, (l - 62) * f), 14, 7, p.ouro > 0 ? '#ffd60a' : baixo ? (Math.sin(t * 12) > 0 ? '#ff3b30' : '#ff9f1c') : '#4ade80');
    const by = y + 92; K.caixa(c, x, by, l, 10, 5, 'rgba(15,23,42,.55)'); for (const r of segs) K.caixa(c, x + l * r.a / comp, by + 1, l * (r.b - r.a) / comp, 8, 3, '#4cc9f0'); K.emoji(c, '🦎', x + l * clamp(p.x / comp, 0, 1), by + 4, 20); K.emoji(c, '☀️', x + l, by + 4, 17);
    if (fase === 'festa') { if (ft > 2) K.botao(c, 'segue', W / 2, H * 0.72, 50, '▶️', { brilha: true, cor: '#95d5b2', nome: 'OUTRA TERRA' }); return; }
    const r = deit ? clamp(H * 0.17, 48, 78) : clamp(W * 0.16, 52, 84), cy = H - sa.b - r - 20; K.stick(c, 'volante', sa.l + r + 20, cy, r, '#3fae49');
    const rb = r * 0.76; K.botao(c, 'come', W - sa.r - rb - 18, cy - rb * 0.5, rb, '👅', { cor: '#ff8fa6', brilha: !!p.perto, nome: 'COMER' }); K.botao(c, 'salta', W - sa.r - rb * 3.2 - 22, cy + rb * 0.22, rb * 0.92, '⬆️', { cor: '#90e0ef', brilha: p.modo === 'nada' && p.y > -40, nome: 'SALTAR' });
    if (ft < 6 && D.n === 1 && p.x < 200) K.emoji(c, '👉', sa.l + r * 1.7 + 20 + Math.sin(t * 6) * 10, cy - r * 1.25, 38);
  }
  S.api = function () { return { fase: fase, D: D, p: p, T: T, segs: segs, comp: comp, comida: comida, coisas: coisas, cobra: cobra, crias: crias, onde: ondeComida, chao: chao, terra: function (n) { D.n = n; nova(); } }; };
  G.scenes.basilisco = S;
})();
