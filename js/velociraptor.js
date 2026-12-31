/* O VELOCIRAPTOR (pedido do Isaac, 2026-12-31): "nós corremos por cima de um T-Rex e mordemos a todos os animais e
   podemos correr muito rápido". O T-Rex é gigante e anda sempre atrás de nós: quando baixa a cauda salta-se para
   lá, corre-se pelas costas até à cabeça e mordem-se as três marcas; antes de se sacudir avisa, e é preciso saltar.
   Temos ASAS (pedido dele, no mesmo dia: "somos um tipo de Velociraptor, voamos, corremos em pé e pousamos com as duas
   patas no chão"): no ar, cada toque em ⬆️ bate as asas e segurar plana; as asas cansam-se e descansam no chão.
   O T-Rex também salta com a boca a quem lhe voa à frente. A voar ou lá de cima chega-se aos pterossauros. Cada animal avisa antes de atacar e quem falha fica aberto (dentada a dobrar).
   Ninguém morre: quem leva dentadas larga a comida e foge; nós, sem corações, dormimos uma sesta. y para cima, 0 é o chão. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-velociraptor', GR = 1750, SALTO = 830, VEL = 470, RAIO = 900, RS = 3.2, PS = 0.62;
  const K = G.kit('velociraptor', { salta: 'jump', morde: 'fire', raio: 'horn' }, { salta: 0, morde: 2, raio: 1 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const TERRAS = [
    { nome: 'O VALE VERDE', ceu: ['#5fb8ee', '#e6f7ff'], longe: ['#9fc4d8', '#7fae8e'], chao: ['#7cba58', '#5a8f3f', '#6b4d30'], planta: 'feto', bichos: ['maia', 'maia', 'maia', 'paqui'], meta: 10, montas: 1 },
    { nome: 'A FLORESTA DOS FETOS', ceu: ['#7fd0c0', '#f4fbd8'], longe: ['#8fbf9a', '#4f8f5f'], chao: ['#5fa04a', '#3f7535', '#54402a'], planta: 'arvore', bichos: ['maia', 'maia', 'trice', 'paqui', 'anquilo'], meta: 12, montas: 2 },
    { nome: 'O DESERTO', ceu: ['#f0a04f', '#ffeec2'], longe: ['#d99a6a', '#c07f4a'], chao: ['#e3bd7a', '#c49a58', '#96683c'], planta: 'cacto', bichos: ['maia', 'trice', 'anquilo', 'estego', 'paqui'], meta: 14, montas: 2 },
    { nome: 'A NOITE', ceu: ['#0c1436', '#3b4f86'], longe: ['#26386a', '#1b2a50'], chao: ['#3f6a58', '#2b4c44', '#22302e'], planta: 'arvore', bichos: ['maia', 'trice', 'estego', 'alo', 'paqui'], meta: 16, montas: 3, noite: true },
    { nome: 'O VULCÃO', ceu: ['#4a1f2c', '#f0803c'], longe: ['#6a3238', '#4a2228'], chao: ['#6b5148', '#4f3a35', '#33211f'], planta: 'seco', bichos: ['trice', 'estego', 'alo', 'anquilo', 'alo'], meta: 18, montas: 3, vulcao: true }
  ];
  // hp dentadas, v a fugir, l meio corpo, a altura, atq: 'frente' (vira-se e investe) ou 'cauda' (varre para trás)
  const BICHOS = {
    maia: { nome: 'Maiassauro', hp: 1, v: 300, l: 58, a: 78, s: 0.68, ic: '🦕' },
    paqui: { nome: 'Paquicefalossauro', hp: 2, v: 270, l: 62, a: 92, s: 0.8, ic: '🪖', atq: 'frente', inv: 560 },
    trice: { nome: 'Triceratops', hp: 3, v: 190, l: 92, a: 104, s: 0.95, ic: '🦏', atq: 'frente', inv: 620 },
    anquilo: { nome: 'Anquilossauro', hp: 3, v: 130, l: 92, a: 88, s: 0.95, ic: '🐢', atq: 'cauda' },
    estego: { nome: 'Estegossauro', hp: 4, v: 140, l: 96, a: 128, s: 0.95, ic: '🌵', atq: 'cauda' },
    alo: { nome: 'Alossauro', hp: 5, v: 230, l: 92, a: 134, s: 0.95, ic: '🐊', atq: 'frente', inv: 680 },
    ptera: { nome: 'Pteranodonte', hp: 1, v: 0, l: 56, a: 44, s: 0.95, ic: '🦅', ar: true }
  };
  const TIPOS = Object.keys(BICHOS), MARCAS = [-118, -14, 118];
  let D, T, fase, ft, tempo, p, rex, bichos, coisas, carnes, cam, z, comeu, montou, vistas, volta, abana, novos;

  S.enter = function () {
    const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), tipos: g.tipos || {}, total: g.total || 0 }; K.reset(); tempo = 0; vistas = {}; nova();
    K.diz('Sou um Velociraptor com asas! Carrega na seta para saltar, e outra vez para voar! Morde os animais e pousa no T-Rex!', true);
  };
  function guarda() { K.guarda(GUARDA, D); }
  S.exit = guarda;
  function nova() {
    T = TERRAS[(D.n - 1) % TERRAS.length]; volta = Math.min(3, Math.floor((D.n - 1) / TERRAS.length)); bichos = []; coisas = []; carnes = []; comeu = 0; montou = 0; abana = 0; novos = 0;
    p = { x: 0, y: 0, vx: 0, vy: 0, f: 1, fase: 0, chao: true, rex: false, u: 0, forca: 100, raio: 0, cor: 5, salvo: 0, morde: 0, pausa: 0, boca: 0, trop: 0, sesta: 0, ar: 0, asa: 100, abre: 0, bate: 0, pousa: 0 };
    rex = { x: -900, v: 120, f: 0, cauda: 0, tc: 2.5, inc: 0, deita: 0, boca: 0, est: 'anda', t: 0, prox: 3, marcas: [0, 0, 0], sac: 0, ts: 2.6, amigo: false };
    for (let x = 700; x < 2600; x += rnd(330, 480)) nasce(x); for (let x = 900; x < 3200; x += rnd(420, 700)) coisas.push({ x: x, t: Math.random() < 0.5 ? 'tronco' : 'pedra' });
    cam = { x: 200, y: 120, k: 1 }; fase = 'corre'; ft = 0; K.banner('🦖 ' + T.nome, 2200);
  }
  function meta() { return T.meta + volta * 3; }
  function montas() { return T.montas + (volta > 1 ? 1 : 0); }
  function nasce(x, q) { q = q || K.esc(T.bichos); const b = BICHOS[q]; bichos.push({ q: q, x: x, y: 0, vx: 0, f: 1, fase: rnd(0, 6), hp: b.hp, m: 'pasta', t: 0, prox: rnd(0.6, 1.6), pisca: 0, r: rnd(0, 6), cor: q === 'maia' ? K.esc(['#5f9e58', '#b0813f', '#5b87a8']) : null }); }

  /* ---------- o T-Rex: a linha das costas, em medidas dele ---------- */
  function pose() { return { f: rex.f, k: rex.est === 'anda' ? clamp(rex.v / 260, 0.25, 1) : 0, t: tempo, boca: rex.boca, inc: rex.inc, deita: rex.deita, cauda: rex.cauda, zanga: !rex.amigo && rex.sac !== 0 }; }
  let costas = [];
  function altura(u) {      // a altura (no mundo) das costas do T-Rex no ponto u, ou null fora dele
    const l = costas; if (!l.length || u < l[0][0] || u > l[l.length - 1][0]) return null;
    for (let i = 1; i < l.length; i++) if (u <= l[i][0]) { const a = l[i - 1], b = l[i]; return lerp(a[1], b[1], (u - a[0]) / ((b[0] - a[0]) || 1)) * -RS; } return null;
  }
  function declive(u) { const a = altura(u - 6), b = altura(u + 6); return a === null || b === null ? 0 : Math.atan2(b - a, 12 * RS); }

  function anda(dt) {
    const r = rex, d = p.x - r.x; r.t += dt; const facil = 1 - Math.min(0.3, (D.n - 1) * 0.04);
    if (r.est === 'anda') {
      const quer = r.amigo ? 200 : p.rex ? 165 : d > 1000 ? 400 : d > 500 ? 250 : d < -250 ? 30 : 135; r.v = lerp(r.v, quer, Math.min(1, dt * 1.6)); r.boca = lerp(r.boca, 0.12, dt * 4); r.inc = lerp(r.inc, 0, dt * 3); r.deita = lerp(r.deita, 0, dt * 3);
      if (d < -1300) r.x = p.x + 1300; if (d > 2200) r.x = p.x - 2200;
      r.prox -= dt;
      if (!r.amigo && !p.rex && r.prox < 0 && d > 200 && d < 640 && p.y < 640 && p.sesta <= 0) { r.est = 'avisa'; r.alto = p.y > 200; r.t = 0; r.alvo = clamp(d, 300, 520); K.sfx('roar'); if (!vistas.avisa) { vistas.avisa = true; K.diz('Cuidado com a boca dele! Foge!', true); } }
    } else if (r.est === 'avisa') {
      r.v = lerp(r.v, 60, dt * 5); r.boca = lerp(r.boca, 1, dt * 7); r.inc = lerp(r.inc, -0.35, dt * 6); if (r.t > 0.85 * facil + 0.1) { r.est = 'dentada'; r.t = 0; }
    } else if (r.est === 'dentada') {
      r.v = 0; const k = Math.min(1, r.t / 0.16); r.inc = lerp(-0.35, r.alto ? -0.8 : 1, k); r.deita = r.alto ? 0 : 0.5 * k; r.boca = r.t < 0.2 ? 1 : 0;
      if (r.t > 0.12 && !r.bateu) { r.bateu = true; abana = 0.35; K.sfx('nhac'); if (!r.alto) K.sfx('smash'); if (!p.rex && d > 215 && d < 590 && (r.alto ? p.y > 210 && p.y < 660 : p.y < 150)) magoa(d > 400 ? 1 : -1); }
      if (r.t > 1.3) { r.est = 'anda'; r.bateu = false; r.prox = rnd(2.6, 4.2) * facil; }
    }
    r.x += r.v * dt; r.f += dt * (1.1 + r.v * 0.0125) * (r.est === 'anda' ? 1 : 0.3);
    // a cauda sobe e desce: só em baixo é que lá se chega
    r.tc -= dt; if (r.tc < 0) { r.baixa = !r.baixa; r.tc = r.baixa ? 2.6 * facil : rnd(1.6, 2.4); } r.cauda = lerp(r.cauda, r.amigo || r.baixa ? 1.02 : -0.05, Math.min(1, dt * 3.2));
    // sacode-se quando nos sente em cima
    if (p.rex && !r.amigo) {
      r.ts -= dt; if (r.sac === 0 && r.ts < 0) { r.sac = 1; r.st = 0.8 * facil; K.sfx('horn'); if (!vistas.sac) { vistas.sac = true; K.diz('Ele vai abanar-se! Salta!', true); } }
    } else if (r.sac === 1) { r.sac = 0; r.ts = 2; }
    if (r.sac) { r.st -= dt; if (r.st < 0) { if (r.sac === 1) { r.sac = 2; r.st = 0.42; abana = 0.3; K.sfx('roar'); } else { r.sac = 0; r.ts = rnd(2, 3.2) * facil; } } if (r.sac === 2 && p.rex) cai(); }
    costas = G.dino.lombo('trex', pose()); if (r.sac === 2) costas = costas.map(function (q) { return [q[0], q[1] + Math.sin(tempo * 46 + q[0] * 0.03) * 3]; });
  }
  function cai() {      // sacudidos: um trambolhão no ar, sem doer
    p.rex = false; p.chao = false; p.vy = 560; p.vx = rex.v - 330; p.solto = 0.7; K.sfx('boing'); K.banner('🌀 SACUDIU-TE!', 1100);
  }

  /* ---------- nós ---------- */
  function magoa(dir) {
    if (p.salvo > 0 || p.sesta > 0 || fase !== 'corre') return; p.cor--; p.salvo = 1.6; p.vx = dir * 420; p.vy = 380; p.chao = false; p.rex = false; p.raio = 0; abana = 0.3; K.sfx('ouch'); const o = tela(p.x, p.y + 50); K.explode(o.x, o.y, 8, ['#ffd166', '#fff']);
    if (p.cor <= 0) { p.sesta = 2.8; p.cor = 0; comeu = Math.max(0, comeu - 2); K.banner('😴 UMA SESTA…', 2200); K.diz('Estás cansado! Uma sesta pequenina e já voltamos a correr!', true); }
  }
  function eu(dt) {
    ['salvo', 'morde', 'pausa', 'trop', 'solto', 'pousa'].forEach(function (k) { p[k] = Math.max(0, (p[k] || 0) - dt); }); p.boca = lerp(p.boca, p.morde > 0 ? 1 : 0, Math.min(1, dt * 22));
    if (p.sesta > 0) { p.sesta -= dt; if (p.sesta <= 0) { p.cor = 5; p.forca = 100; p.salvo = 2.5; K.sfx('heart'); K.diz('Já descansámos! Vamos!', true); } }
    const e = K.eixo('volante'), mx = p.sesta > 0 || p.trop > 0 || p.solto > 0 ? 0 : Math.abs(e.x) < 0.18 ? 0 : clamp(e.x * 1.3, -1, 1); if (mx) p.f = mx > 0 ? 1 : -1;
    if (K.tocou('raio') && p.raio <= 0 && p.sesta <= 0) { if (p.forca >= 25) { p.raio = 2.4; p.forca -= 25; K.sfx('whoosh'); if (!vistas.raio) { vistas.raio = true; K.diz('Super velocidade!', true); } } else { K.sfx('brrr'); K.banner('🍖 Come para teres força!', 1200); } }
    p.raio = Math.max(0, p.raio - dt); p.forca = Math.min(100, p.forca + dt * 6);
    const max = p.raio > 0 ? RAIO : VEL, base = p.rex ? 0 : 0, sob = !p.rex && !p.chao && p.x > rex.x - 640 && p.x < rex.x + 560 && p.y > 170 ? rex.v : 0, quer = mx * max + base + sob;
    if (p.solto <= 0) p.vx += clamp(quer - p.vx, -1, 1) * Math.min(Math.abs(quer - p.vx), (p.chao || p.rex ? (p.raio > 0 ? 3000 : 2000) : 1300) * dt);
    if (K.tocou('salta') && (p.chao || p.rex || p.ar < 0.09) && p.sesta <= 0 && p.trop <= 0) { if (p.rex) p.vx += rex.v; p.rex = false; p.chao = false; p.ar = 1; p.vy = SALTO; K.sfx('hop'); }
    else if (K.tocou('salta') && !p.chao && !p.rex && p.sesta <= 0 && p.solto <= 0) {
      if (p.asa >= 13) { p.asa -= 13; p.voa = true; p.vy = Math.max(p.vy, 0) * 0.35 + 430; p.bate = 1; K.sfx('whoosh'); if (!vistas.voa) { vistas.voa = true; K.banner('🪶 ESTAMOS A VOAR!', 1700); K.diz('Estamos a voar! Segura na seta para planar!', true); } }
      else { K.sfx('brrr'); if (!vistas.asa) { vistas.asa = true; K.diz('As asas estão cansadas! Pousa para descansar!', true); } }
    }
    const solo2 = p.chao || p.rex; if (solo2) { p.voa = false; p.asa = Math.min(100, p.asa + dt * 120); } p.bate = Math.max(-0.75, p.bate - dt * 5.5);
    p.plana = !solo2 && K.segura('salta') && p.vy < -60 && p.asa > 0 && p.sesta <= 0 && p.solto <= 0; if (p.plana) { p.asa = Math.max(0, p.asa - dt * 9); p.voa = true; }
    p.abre = lerp(p.abre, p.voa || p.pousa > 0 ? 1 : 0, Math.min(1, dt * 14)); if (p.y > 780) p.vy = Math.min(p.vy, 0);
    if (p.rex) {
      p.u += p.vx * dt / RS; const h = altura(p.u); if (h === null) { p.rex = false; p.vx += rex.v; p.vy = 120; } else { p.x = rex.x + p.u * RS; p.y = h; p.ar = 0; }
    } else {
      p.x += p.vx * dt; if (!p.chao) {
        const y0 = p.y; p.vy -= (p.voa ? 1150 : GR) * dt; if (p.plana) p.vy = Math.max(p.vy, lerp(p.vy, -120, Math.min(1, dt * 12))); p.y += p.vy * dt; p.ar += dt; const u = (p.x - rex.x) / RS, h = altura(u);
        if (h !== null && rex.sac !== 2 && p.solto <= 0 && p.sesta <= 0 && p.vy <= 0 && y0 >= h - 34 && p.y <= h) {
          p.rex = true; p.pousa = 0.3; p.u = u; p.y = h; p.vy = 0; p.vx -= rex.v; rex.ts = Math.max(rex.ts, 1.5); K.sfx('pop'); if (!vistas.rex) { vistas.rex = true; K.banner('🦖 EM CIMA DO T-REX!', 1800); K.diz('Uau! Estamos em cima do T-Rex! Corre até à cabeça e morde as marcas!', true); }
        } else if (p.y <= 0) { if (p.vy < -260 || p.voa) { p.pousa = 0.32; p.asa = Math.min(100, p.asa + 20); K.sfx('kick'); for (let i = 0; i < 10; i++) { const o = tela(p.x + rnd(-30, 30), 4); K.part(o.x, o.y, { vx: rnd(-150, 150), vy: rnd(-80, -10), g: 120, d: 0.5, r: rnd(4, 9) * z, cor: 'rgba(214,190,150,.7)' }); } } p.y = 0; p.vy = 0; p.chao = true; p.ar = 0; }
      }
    }
    p.x = Math.max(p.x, rex.x - 1500); p.fase += dt * (Math.abs(p.vx) > 15 ? 4 + Math.abs(p.vx) * 0.026 : 0); if (p.raio > 0 && Math.random() < dt * 40) { const o = tela(p.x - p.f * 60, p.y + 8); K.part(o.x, o.y, { vx: -p.f * 120, vy: rnd(-60, 0), d: 0.4, r: rnd(3, 7), cor: K.esc(['#ffe566', '#fff3b0', '#d8c7a0']) }); }
    for (const q of coisas) if (p.chao && p.trop <= 0 && p.salvo <= 0 && Math.abs(q.x - p.x) < 34 && Math.abs(p.vx) > 120) { p.trop = 0.45; p.vx = -p.f * 120; p.raio = 0; q.m = 0.4; p.salvo = 0.9; K.sfx('kick'); K.banner('🪵 Salta por cima!', 900); }
    if (K.tocou('morde') && p.pausa <= 0 && p.sesta <= 0) { p.morde = 0.2; p.pausa = 0.3; p.mordeu = false; if (!p.rex) p.vx = clamp(p.vx + p.f * 220, -RAIO, RAIO); }
    if (p.morde > 0 && !p.mordeu) trinca();
    p.cor2 = p.cor;
  }
  function trinca() {
    const bx = p.x + p.f * 62, by = p.y + 58;
    for (const b of bichos) {
      const B = BICHOS[b.q]; if (b.m === 'vai' || Math.abs(b.x - bx) > B.l + 34 || by < b.y - 24 || by > b.y + B.a + 74) continue;
      p.mordeu = true; const forte = b.m === 'aberto' || (!p.chao && p.vy < 0); b.hp -= forte ? 2 : 1; b.pisca = 0.25; K.sfx('nhac'); const o = tela(b.x, b.y + B.a * 0.6); K.explode(o.x, o.y, 7, ['#fff', '#ffd166']); if (!p.chao && !p.rex) p.vy = 470;
      if (b.hp <= 0) foi(b); else { b.vx += p.f * 60; if (forte) K.banner('💥 A DOBRAR!', 700); } return;
    }
    if (p.rex && !rex.amigo) for (let i = 0; i < 3; i++) if (!rex.marcas[i] && Math.abs(p.u + p.f * 14 - MARCAS[i]) < 24) {
      p.mordeu = true; rex.marcas[i] = 1; rex.ts = Math.min(rex.ts, 0.9); abana = 0.2; K.sfx('nhac'); K.sfx('roar'); const o = tela(p.x, p.y + 30); K.explode(o.x, o.y, 14, ['#ff595e', '#ffd166', '#fff']); const n = rex.marcas.reduce(function (a, v) { return a + v; }, 0); if (n < 3) K.banner('🎯 ' + n + ' / 3', 900); else monta(); return;
    }
  }
  function foi(b) {
    b.m = 'vai'; b.t = 0; comeu++; D.total++; if (!D.tipos[b.q]) { D.tipos[b.q] = 1; novos++; K.banner('📖 NOVO: ' + BICHOS[b.q].nome + '!', 1500); K.diz(BICHOS[b.q].nome + '!'); } guarda(); K.sfx('nham'); G.addStars(1);
    for (let i = 0; i < 2; i++) carnes.push({ x: b.x + rnd(-20, 20), y: b.y + 40, vx: rnd(-90, 160), vy: rnd(260, 420), t: 0 });
    if (comeu === meta()) { K.sfx('tada'); K.banner(montou >= montas() ? '🎉' : '🦖 Agora o T-Rex!', 1500); if (montou < montas()) K.diz('Já mordeste os animais todos! Agora sobe para o T-Rex!', true); } acabou();
  }
  function monta() {
    montou++; K.sfx('tada'); G.addStars(3); rex.sac = 0; rex.marcas = [0, 0, 0];
    if (montou >= montas()) { rex.amigo = true; rex.marcas = [1, 1, 1]; K.banner('💚 O T-REX É NOSSO AMIGO!', 2200); K.diz('Conseguimos! O T-Rex cansou-se e agora é nosso amigo! Leva-nos às costas!', true); acabou(); }
    else { rex.ts = 0.7; K.banner('🦖 ' + montou + ' / ' + montas() + ' Outra vez!', 1700); K.diz('Boa! Ele ainda tem força. Morde as marcas outra vez!', true); }
  }
  function acabou() { if (fase === 'corre' && comeu >= meta() && montou >= montas()) { fase = 'festa'; ft = 0; K.sfx('golo'); K.chuva(60); K.banner('🏆 GANHÁMOS A TERRA!', 2400); K.diz('Somos os mais rápidos do mundo dos dinossauros!', true); G.addStars(5); } }

  /* ---------- os animais ---------- */
  function vive(dt) {
    for (const b of bichos) {
      const B = BICHOS[b.q], d = p.x - b.x, ad = Math.abs(d); b.t += dt; b.pisca = Math.max(0, b.pisca - dt); b.prox -= dt; let quer = 0;
      if (B.ar) {      // os pterossauros andam por cima do T-Rex: só de lá é que se apanham
        if (b.m === 'vai') { b.y += 260 * dt; b.x += 300 * dt; } else { const a = tempo * 0.7 + b.r, x = rex.x + Math.sin(a) * 330; b.f = Math.cos(a) > 0 ? 1 : -1; b.x = lerp(b.x, x, Math.min(1, dt * 2)); b.y = lerp(b.y, 590 + Math.sin(tempo * 1.7 + b.r) * 45, Math.min(1, dt * 2)); } continue;
      }
      if (b.m === 'vai') { b.f = 1; quer = 620; }
      else if (b.m === 'pasta') { if (ad < 430 && Math.abs(p.y) < 260) { b.m = 'foge'; b.t = 0; } }
      else if (b.m === 'foge') {
        b.f = 1; quer = B.v * (1 + Math.min(0.35, D.n * 0.03)) * (d > 160 ? 0.25 : 1);
        if (B.atq && b.prox < 0 && p.sesta <= 0 && !p.rex && (B.atq === 'cauda' ? d < 0 && ad < 240 : ad < 380)) { b.m = 'avisa'; b.t = 0; b.f = B.atq === 'cauda' ? 1 : d > 0 ? 1 : -1; K.sfx('bicho'); }
      } else if (b.m === 'avisa') { if (b.t > Math.max(0.42, 0.75 - D.n * 0.03)) { b.m = 'ataca'; b.t = 0; b.deu = false; if (B.atq === 'cauda') K.sfx('rabo'); } }
      else if (b.m === 'ataca') {
        if (B.atq === 'cauda') { if (!b.deu && b.t > 0.08 && b.t < 0.3 && d < 10 && d > -B.l - 135 && p.y < 82) { b.deu = true; magoa(-1); } if (b.t > 0.4) { b.m = 'aberto'; b.t = 0; } }
        else { quer = B.inv; b.vx = b.f * quer; if (!b.deu && d * b.f > -20 && ad < B.l + 26 && p.y < B.a * 0.8) { b.deu = true; magoa(b.f); } if (b.t > 0.75) { b.m = 'aberto'; b.t = 0; } }
      } else if (b.m === 'aberto' && b.t > 1.5) { b.m = 'foge'; b.t = 0; b.prox = rnd(1.2, 2.4); }
      b.vx = lerp(b.vx, b.f * quer, Math.min(1, dt * 5)); b.x += b.vx * dt; b.fase += dt * Math.abs(b.vx) * 0.034;
    }
    bichos = bichos.filter(function (b) { return !(b.m === 'vai' && b.t > 2.6) && b.x > Math.min(p.x, rex.x) - 1500; });
    const vivos = bichos.filter(function (b) { return b.m !== 'vai' && !BICHOS[b.q].ar; }), frente = vivos.reduce(function (a, b) { return Math.max(a, b.x); }, p.x + 300);
    if (fase === 'corre' && vivos.length < 6) nasce(Math.max(frente, p.x + 900) + rnd(260, 420)); if (fase === 'corre' && bichos.filter(function (b) { return b.q === 'ptera'; }).length < 2) { nasce(rex.x + 900, 'ptera'); bichos[bichos.length - 1].y = 800; }
    coisas = coisas.filter(function (q) { q.m = Math.max(0, (q.m || 0) - dt); return q.x > p.x - 2200; }); const u = coisas.reduce(function (a, q) { return Math.max(a, q.x); }, p.x); if (u < p.x + 1900) coisas.push({ x: Math.max(u, p.x + 1000) + rnd(420, 760), t: Math.random() < 0.5 ? 'tronco' : 'pedra' });
    for (const q of carnes) { q.t += dt; q.vy -= 1100 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y < 14) { q.y = 14; q.vy = 0; q.vx *= 0.9; } if (q.t > 0.35) { const dx = p.x - q.x, dy = p.y + 45 - q.y, l = Math.hypot(dx, dy); if (l < 260) { q.x += dx / l * 700 * dt; q.y += dy / l * 700 * dt; } if (l < 60) { q.fim = true; p.forca = Math.min(100, p.forca + 14); K.sfx('gulp'); } } }
    carnes = carnes.filter(function (q) { return !q.fim && q.t < 9; });
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; abana = Math.max(0, abana - dt);
    if (fase === 'festa' && ft > 2.2 && (K.tocou('segue') || K.tocou('morde') || K.tocou('salta'))) { K.sfx('whoosh'); D.n++; guarda(); nova(); K.diz(T.nome.toLowerCase() + '! Corre!', true); K.acaba(); return; }
    anda(dt); eu(dt); vive(dt); if (fase === 'festa' && Math.random() < dt * 4) K.chuva(3);
    const alto = clamp((p.y - 90) / 260, 0, 1); const perto = p.x > rex.x - 900 && p.x < rex.x + 620 ? 0.82 : 1; cam.k = lerp(cam.k, lerp(perto, 0.68, alto), Math.min(1, dt * 2.4)); cam.x = lerp(cam.x, p.x + p.f * 90 + (p.vx + (p.rex ? rex.v : 0)) * 0.16, Math.min(1, dt * 6)); cam.y = lerp(cam.y, Math.max(120, p.y - 40), Math.min(1, dt * 5));
    K.acaba();
  };

  /* ---------- desenhar ---------- */
  function tela(x, y) { return { x: G.W * 0.42 + (x - cam.x) * z, y: G.H * 0.64 - (y - cam.y) * z }; }
  function vis(x, m) { const q = tela(x, 0).x; return q > -m * z && q < G.W + m * z; }
  function acaso(i) { return Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5) % 1; }
  function planta(c, x, y, s, i, tipo) {
    c.save(); c.translate(x, y); c.scale(s, s); const a = Math.sin(tempo * 1.2 + i) * 0.04;
    if (tipo === 'cacto') { c.strokeStyle = '#5d8f55'; c.lineCap = 'round'; c.lineWidth = 20; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -110); c.moveTo(0, -50); c.quadraticCurveTo(34, -50, 34, -84); c.moveTo(0, -34); c.quadraticCurveTo(-30, -34, -30, -66); c.stroke(); }
    else if (tipo === 'seco') { c.strokeStyle = '#2b1a18'; c.lineCap = 'round'; [[0, 0, 4, -120, 13], [2, -60, 40, -112, 7], [3, -84, -34, -132, 6]].forEach(function (q) { c.lineWidth = q[4]; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }); }
    else {      // fetos e fetos-árvore, como no tempo dos dinossauros
      const alto = tipo === 'arvore' ? 170 + acaso(i) * 90 : 0; if (alto) { const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#5a3f28'); g.addColorStop(0.5, '#8a6540'); g.addColorStop(1, '#4a3320'); c.fillStyle = g; c.beginPath(); c.moveTo(-12, 4); c.lineTo(-6, -alto); c.lineTo(6, -alto); c.lineTo(12, 4); c.fill(); }
      const cor = T.noite ? '#2f6a55' : '#4f9a48', n = 9; for (let j = 0; j < n; j++) { const w = -2.75 + j / (n - 1) * 2.36 + a, l = 74 + (j % 3) * 14, ex = Math.cos(w) * l, ey = -alto + Math.sin(w) * l * 0.8 + 26, mx = Math.cos(w) * l * 0.55, my = -alto + Math.sin(w) * l - 16; c.fillStyle = j % 2 ? cor : K.tom(cor, 0.78); c.beginPath(); c.moveTo(0, -alto); c.quadraticCurveTo(mx, my - 13, ex, ey); c.quadraticCurveTo(mx, my + 10, 0, -alto); c.fill(); }
    } c.restore();
  }
  function fundo(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H * 0.72); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); const by = tela(0, 0).y;
    if (T.noite) { for (let i = 0; i < 70; i++) { c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2 + i); K.circ(c, (i * 97.3) % W, (i * 53.7) % (H * 0.5), 1.2 + (i % 3) * 0.6, '#ffe566'); } c.globalAlpha = 1; K.circ(c, W * 0.78, H * 0.2, 28, '#fbf3d0'); } else if (!T.vulcao) G.gfx.sun(c, W * 0.8, H * 0.18, 30, t);
    for (let k = 0; k < 2; k++) {      // duas filas de montes ao longe
      const f = [0.05, 0.13][k], esp = [430, 300][k], off = cam.x * f, y = Math.min(H * 0.9, by * [0.9, 0.97][k] + 8), i0 = Math.floor(off / esp); c.fillStyle = T.longe[k]; c.beginPath(); c.moveTo(-10, H); c.lineTo(-10, y);
      for (let i = i0 - 1; i < i0 + W / esp + 2; i++) { const x = i * esp - off, h = ([120, 74][k] + acaso(i + k * 50) * 90) * (H / 460); c.lineTo(x, y); c.quadraticCurveTo(x + esp * 0.3, y - h * 1.05, x + esp * 0.5, y - h); c.quadraticCurveTo(x + esp * 0.74, y - h * 0.9, x + esp, y); } c.lineTo(W + 10, H); const R = G.real, pa = R && R.painel; if (R && (!k || T.noite)) R.painel = true; c.fill(); if (R) R.painel = pa;      // ao longe não se veem texturas
      if (!k && T.vulcao) { const x = W * 0.66 - (off * 0.4) % 60, s = H / 460; K.poli(c, [[x - 190 * s, y], [x - 38 * s, y - 230 * s], [x + 38 * s, y - 230 * s], [x + 200 * s, y]], '#3a1d22'); K.poli(c, [[x - 38 * s, y - 230 * s], [x + 38 * s, y - 230 * s], [x + 20 * s, y - 150 * s], [x + 4 * s, y - 190 * s], [x - 14 * s, y - 120 * s]], '#ff7a2a'); if (Math.random() < 0.2) K.part(x, y - 236 * s, { vx: rnd(-90, 90), vy: rnd(-230, -110), g: 260, d: 1.4, r: rnd(2, 5), cor: K.esc(['#ff7a2a', '#ffd166']) }); }
    }
    const e2 = 260 * z, o2 = cam.x * 0.55 * z, j0 = Math.floor(o2 / e2); for (let i = j0 - 1; i < j0 + W / e2 + 2; i++) if (acaso(i) > 0.25) planta(c, i * e2 - o2 + acaso(i + 9) * 90 * z, by + 3, z * 0.8, i, T.planta);
  }
  function solo(c, W, H) {
    const y = tela(0, 0).y; if (y > H + 40) return; const g = c.createLinearGradient(0, y, 0, y + 190 * z); g.addColorStop(0, T.chao[0]); g.addColorStop(0.22, T.chao[1]); g.addColorStop(1, T.chao[2]); c.fillStyle = g; c.fillRect(0, y - 2, W, H - y + 4);
    const e = 58, i0 = Math.floor((cam.x - W * 0.45 / z) / e); c.lineCap = 'round'; for (let i = i0 - 1; i < i0 + W / z / e + 3; i++) { const o = tela(i * e + acaso(i) * 30, 0).x, s = (9 + acaso(i + 5) * 13) * z; c.strokeStyle = K.tom(T.chao[0], i % 2 ? 1.2 : 0.8); c.lineWidth = 2.6 * z; c.beginPath(); [-0.5, 0, 0.5].forEach(function (d) { c.moveTo(o, y + 1); c.lineTo(o + d * s, y - s); }); c.stroke(); c.fillStyle = 'rgba(0,0,0,.1)'; c.beginPath(); c.ellipse(o + 20 * z, y + (36 + acaso(i + 2) * 70) * z, 17 * z, 5 * z, 0, 0, TAU); c.fill(); }
  }
  function bicho(c, b, t) {
    const B = BICHOS[b.q], o = tela(b.x, b.y), corre = Math.min(1, Math.abs(b.vx) / 260), av = b.m === 'avisa', at = b.m === 'ataca', ab = b.m === 'aberto', q = { f: b.fase, k: corre, t: t + b.r, cor: b.cor || undefined };
    if (!B.ar) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(o.x, o.y + 3, B.l * 1.15 * z, 9 * z, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(o.x + (av ? Math.sin(t * 50) * 3 * z : 0), o.y); c.scale(b.f * B.s * z, B.s * z); if (b.m === 'vai') c.globalAlpha = clamp((2.6 - b.t) * 1.5, 0, 1); else if (b.pisca > 0) c.globalAlpha = 0.55;
    if (b.q === 'maia') { q.boca = b.m === 'foge' ? 0.4 : 0; q.baixa = b.m === 'pasta' ? 0.9 : 0; G.dino.maia(c, q); } else if (b.q === 'trice') { q.baixa = av || at ? 1 : 0; G.dino.trice(c, q); } else if (b.q === 'ptera') { q.cor = undefined; G.dino.ptera(c, q); }
    else if (B.atq === 'cauda') { q.cauda = av ? -1 : at ? 1 : 0; G.dino[b.q](c, q); } else { q.inc = av ? -0.3 : at ? 0.55 : ab ? 0.4 : 0; q.boca = at || av ? 0.8 : 0; G.dino.cacador(c, b.q, q); } c.restore();
    const y = o.y - (B.a * (b.q === 'maia' ? 1 : 1.25) + 34) * z; if (av) K.letra(c, B.atq === 'cauda' ? '⬆' : '!', o.x, y, 40 * z, B.atq === 'cauda' ? '#4cc9f0' : '#ff3b30'); else if (ab) K.emoji(c, '💫', o.x, y + Math.sin(t * 8) * 4, 28 * z); else if (b.m === 'vai') K.emoji(c, '💛', o.x, y - b.t * 30, 26 * z); else if (B.hp > 1 && b.m !== 'pasta') for (let i = 0; i < B.hp; i++) K.circ(c, o.x + (i - (B.hp - 1) / 2) * 15 * z, y + 12 * z, 5.4 * z, i < b.hp ? '#ff595e' : 'rgba(20,20,40,.4)', '#fff', 1.5);
  }
  function oRex(c, t) {
    const o = tela(rex.x, 0), s = RS * z; if (o.x < -270 * s || o.x > G.W + 230 * s) { if (!rex.amigo || !p.rex) { const e = o.x < 0; K.caixa(c, e ? K.sa.l + 8 : G.W - 92, G.H * 0.36, 84, 40, 14, 'rgba(120,20,20,.7)', '#fff', 2); K.emoji(c, e ? '⬅️' : '➡️', (e ? K.sa.l + 30 : G.W - 24), G.H * 0.36 + 21, 20); K.emoji(c, '🦖', (e ? K.sa.l + 64 : G.W - 62), G.H * 0.36 + 21, 26); } return; }
    c.fillStyle = 'rgba(0,0,0,.24)'; c.beginPath(); c.ellipse(o.x, o.y + 4, 150 * s, 9 * s, 0, 0, TAU); c.fill();
    if (rex.est === 'avisa' && !rex.alto) { const a = tela(rex.x + 400, 0); c.fillStyle = 'rgba(255,50,40,' + (0.28 + 0.2 * Math.sin(t * 22)) + ')'; c.beginPath(); c.ellipse(a.x, a.y + 4, 190 * z, 18 * z, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(o.x + (rex.sac === 1 ? Math.sin(t * 60) * 3 * z : 0), o.y + (rex.sac === 2 ? Math.sin(t * 46) * 9 * z : 0)); c.scale(s, s); G.dino.cacador(c, 'trex', pose()); c.restore();
    if (!rex.amigo) MARCAS.forEach(function (u, i) { if (rex.marcas[i]) return; const h = altura(u); if (h === null) return; const q = tela(rex.x + u * RS, h + 6), r = (24 + Math.sin(t * 6 + i) * 4) * z; K.circ(c, q.x, q.y, r, 'rgba(255,89,94,.5)', '#fff', 3); K.circ(c, q.x, q.y, r * 0.5, '#ff595e', '#fff', 2); });
    const m = altura(MARCAS[2]) || 400; if (rex.sac === 1) { const q = tela(p.x, p.y + 175); K.letra(c, '⬆ SALTA!', q.x, q.y, 34 * z / cam.k, '#4cc9f0'); } else if (rex.est === 'avisa') { const q = tela(p.x, p.y + 165); K.letra(c, '! FOGE !', q.x, q.y, 40 * z / cam.k, '#ff3b30'); } else if (rex.amigo) { const q = tela(rex.x + 330, m + 90); K.emoji(c, '💚', q.x, q.y + Math.sin(t * 4) * 5, 40 * z); }
    if (!rex.amigo && !p.rex && rex.cauda > 0.6) { const q = tela(rex.x - 178 * RS, (altura(-178) || 150) + 70 + Math.sin(t * 8) * 10); K.emoji(c, '⬇️', q.x, q.y, 36 * z); }
  }
  function nos(c, t) {
    const o = tela(p.x, p.y); if (!p.rex) { const g = tela(p.x, 0), k = clamp(1 - p.y / 500, 0.3, 1); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(g.x, g.y + 3, 54 * k * z, 7 * k * z, 0, 0, TAU); c.fill(); }
    if (p.salvo > 0 && p.sesta <= 0 && Math.sin(t * 34) > 0.3) return; const ar = !p.chao && !p.rex, corre = clamp(Math.abs(p.vx) / VEL, 0, 1), a = p.rex ? declive(p.u) : ar ? clamp(p.vy / 1700, -0.4, 0.4) : 0;
    if (p.raio > 0) for (let i = 1; i < 4; i++) { c.globalAlpha = 0.5 / i; c.strokeStyle = '#ffe566'; c.lineWidth = 5 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x - p.f * 50 * z, o.y - (14 + i * 17) * z); c.lineTo(o.x - p.f * (110 + i * 34) * z, o.y - (14 + i * 17) * z); c.stroke(); } c.globalAlpha = 1;
    c.save(); c.translate(o.x, o.y); c.rotate(-a + (p.solto > 0 ? p.solto * 9 : 0)); c.scale(p.f * PS * 1.25 * z, PS * 1.25 * z);
    G.dino.cacador(c, 'raptor', { f: ar && !p.voa ? 0.9 : p.fase, k: p.voa || p.pousa > 0 ? 0 : ar ? 0.8 : corre, asas: p.abre, alto: ar ? p.y / (PS * 1.25) : 0, bate: p.voa ? (p.plana ? 0.55 + Math.sin(t * 5) * 0.08 : p.bate) : 0.8, t: t, boca: p.boca, inc: p.morde > 0 ? 0.25 : p.voa ? 0.35 : p.raio > 0 ? -0.2 : -0.5, est: p.morde > 0 ? 1 : corre * 0.4, garra: p.morde > 0 ? 0.8 : 0, deita: p.sesta > 0 ? 1 : p.pousa > 0 ? 0.32 * Math.sin(Math.min(1, p.pousa / 0.32) * Math.PI) : 0, dorme: p.sesta > 0, cor: '#2f7fa8', barriga: '#fbe9c0', riscas: '#123a5a' }); c.restore(); if (p.sesta > 0) K.emoji(c, '💤', o.x + 30 * z, o.y - 90 * z + Math.sin(t * 3) * 6, 34 * z);
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H; z = (deit ? clamp(H / 480, 0.65, 1.7) : clamp(W / 620, 0.55, 1.6)) * cam.k; if (G.real) G.real.segue(cam.x * z, cam.y * z);
    fundo(c, W, H, t); c.save(); if (abana > 0) c.translate(rnd(-6, 6) * abana * 3, rnd(-6, 6) * abana * 3); solo(c, W, H); oRex(c, t);
    for (const q of coisas) if (vis(q.x, 80)) { const o = tela(q.x, 0), s = z; c.save(); c.translate(o.x, o.y); c.scale(s, s); c.rotate(Math.sin(t * 40) * (q.m || 0) * 0.3); if (q.t === 'pedra') { K.poli(c, [[-34, 4], [-26, -20], [-4, -34], [20, -26], [34, 4]], '#8d8f94', '#62666c', 2); K.poli(c, [[-22, -18], [-4, -31], [10, -24], [-6, -14]], '#b4b8bd'); } else { K.caixa(c, -40, -28, 80, 31, 14, '#7a5030', '#4f321d', 2); K.circ(c, 29, -13, 14, '#c99b66', '#4f321d', 2); K.circ(c, 29, -13, 7, '#a87748'); } c.restore(); }
    for (const b of bichos) if (vis(b.x, 220)) bicho(c, b, t); for (const q of carnes) { const o = tela(q.x, q.y + 12); K.emoji(c, '🍖', o.x, o.y, 32 * z); }
    nos(c, t); c.restore(); K.pinta(c); painel(c, W, H, t, sa, deit);
  };
  function painel(c, W, H, t, sa, deit) {
    const x = sa.l + 10, y = sa.t + 12, l = Math.min(236, W - 130), v = Math.round(Math.abs(p.vx + (p.rex ? rex.v : 0)) * 0.11); K.caixa(c, x, y, l, 124, 16, 'rgba(15,23,42,.62)');
    for (let i = 0; i < 5; i++) K.emoji(c, i < p.cor ? '❤️' : '🖤', x + 22 + i * 25, y + 20, 19); K.letra(c, v + ' km/h', x + l - 10, y + 21, 16, p.raio > 0 ? '#ffe566' : '#fff', 82, 'right');
    K.emoji(c, '🦷', x + 22, y + 49, 20); K.letra(c, Math.min(comeu, meta()) + ' / ' + meta(), x + 38, y + 50, 19, comeu >= meta() ? '#95f28a' : '#fff', 76, 'left'); K.emoji(c, '🦖', x + l * 0.56, y + 49, 22); K.letra(c, montou + ' / ' + montas(), x + l * 0.56 + 17, y + 50, 19, montou >= montas() ? '#95f28a' : '#fff', 70, 'left');
    K.emoji(c, '⚡', x + 22, y + 79, 19); K.caixa(c, x + 38, y + 71, l - 52, 16, 8, '#1e293b', '#fff', 2); if (p.forca > 3) K.caixa(c, x + 40, y + 73, Math.max(10, (l - 56) * p.forca / 100), 12, 6, p.forca >= 25 ? '#ffd60a' : '#ff6b35');
    K.emoji(c, '🪶', x + 22, y + 104, 18); K.caixa(c, x + 38, y + 96, l - 52, 16, 8, '#1e293b', '#fff', 2); if (p.asa > 3) K.caixa(c, x + 40, y + 98, Math.max(10, (l - 56) * p.asa / 100), 12, 6, p.asa >= 13 ? '#7fdcff' : '#ff6b35');
    if (fase === 'festa') { const w = Math.min(430, W - 40), yy = H * 0.3; K.caixa(c, W / 2 - w / 2, yy, w, 104, 18, 'rgba(15,23,42,.72)', '#ffd60a', 3); const n = TIPOS.filter(function (q) { return D.tipos[q]; }).length; K.letra(c, 'Já mordeste ' + n + ' de ' + TIPOS.length + ' animais!', W / 2, yy + 26, 21, '#ffe566', w - 24); TIPOS.forEach(function (q, i) { K.emoji(c, D.tipos[q] ? BICHOS[q].ic : '❔', W / 2 + (i - (TIPOS.length - 1) / 2) * w / 7.6, yy + 69, 30); }); if (ft > 2.2) K.botao(c, 'segue', W / 2, H * 0.76, 48, '▶️', { brilha: true, cor: '#95d5b2', nome: 'OUTRA TERRA' }); return; }
    const r = deit ? clamp(H * 0.17, 46, 78) : clamp(W * 0.15, 48, 80), cy = H - sa.b - r - 20, rb = r * 0.74, bx = W - sa.r - rb - 16; K.stick(c, 'volante', sa.l + r + 18, cy, r, '#2f7fa8');
    const perto = bichos.some(function (b) { return b.m !== 'vai' && Math.abs(b.x - p.x - p.f * 62) < BICHOS[b.q].l + 40 && Math.abs(b.y - p.y) < 110; }) || (p.rex && !rex.amigo && MARCAS.some(function (u, i) { return !rex.marcas[i] && Math.abs(p.u + p.f * 14 - u) < 24; }));
    K.botao(c, 'morde', bx, cy + rb * 0.2, rb, '🦷', { cor: '#ff8fa6', brilha: perto, nome: 'MORDER' }); K.botao(c, 'salta', bx - rb * 2.25, cy + rb * 0.28, rb * 0.95, p.chao || p.rex ? '⬆️' : '🪶', { cor: '#90e0ef', brilha: rex.sac === 1 && p.rex, nome: p.chao || p.rex ? 'SALTAR' : 'VOAR', apagado: !p.chao && !p.rex && p.asa < 13 }); K.botao(c, 'raio', bx - rb * 0.75, cy - rb * 1.75, rb * 0.86, '⚡', { cor: '#ffe566', apagado: p.forca < 25 && p.raio <= 0, nome: 'CORRER' });
  }
  S.api = function () { return { fase: fase, D: D, p: p, rex: rex, T: T, bichos: bichos, coisas: coisas, comeu: comeu, montou: montou, meta: meta(), montas: montas(), altura: altura, marcas: MARCAS, B: BICHOS, terra: function (n) { D.n = n; nova(); } }; };
  G.scenes.velociraptor = S;
})();
