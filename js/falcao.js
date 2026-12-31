/* O FALCÃO PEREGRINO (pedido do Isaac, 2026-12-25): um jogo só do falcão, à parte do robô.
   Voa-se com o joystick e, com 💨, mergulha-se a pique (o mais rápido do mundo: 389 km/h).
   Levam-se petiscos para as crias do ninho. Pedido dele a seguir: "tem que pôr as asas no corpo
   e ir com muita velocidade apanhar animais". Pombos, patos, gaivotas e andorinhas só se apanham
   a mergulhar (🎯 mostra qual): é a brincar à apanhada, ficam com um laço, dão 2 petiscos e voam
   connosco. Os corvos malandros também ficam amigos. Em cada dia as crias crescem, e no 5.º aprendem
   a voar atrás de nós pelas argolas. Ninguém se magoa. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-falcao', WX = 3300, TETO = -1500, NX = 215, NY = -640;
  const K = G.kit('falcao', { mergulha: 'fire' }, { mergulha: 0 });
  const circ = K.circ, caixa = K.caixa, poli = K.poli, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, E = '#1e293b';
  const DIAS = [
    { nome: 'DIA 1: AS CRIAS NASCERAM', ceu: ['#5bb8ff', '#e8f7ff'], monte: '#7fb2a0', chao: '#4f9d69', mar: false },
    { nome: 'DIA 2: O DIA DO MAR', ceu: ['#38a3d8', '#fff4d6'], monte: '#6fa8c9', chao: '#2a9fd0', mar: true },
    { nome: 'DIA 3: O PÔR DO SOL', ceu: ['#ff8a5c', '#ffe3a8'], monte: '#b5727a', chao: '#8a6a4f', mar: false },
    { nome: 'DIA 4: A TROVOADA', ceu: ['#5b6b8c', '#c9d6e6'], monte: '#6b7c93', chao: '#47705a', mar: false },
    { nome: 'DIA 5: A AULA DE VOO', ceu: ['#4aa8ff', '#ffe9f3'], monte: '#8fb8a8', chao: '#57ab6e', mar: false }
  ];
  const AVES = [      // cor do corpo, asa, cabeça, bico, tamanho
    { n: 'o pombo', c: '#94a3b8', a: '#64748b', h: '#5b7f8c', b: '#f9a8d4', k: 1, v: 330 }, { n: 'o pato', c: '#a16207', a: '#78553a', h: '#15803d', b: '#facc15', k: 1.2, v: 290 },
    { n: 'a gaivota', c: '#ffffff', a: '#cbd5e1', h: '#ffffff', b: '#f59e0b', k: 1.15, v: 330 }, { n: 'a andorinha', c: '#fef3c7', a: '#1e3a8a', h: '#1e3a8a', b: '#334155', k: 0.8, v: 400 }
  ];
  const NOCHAO = [    // passarinhos no chão (pedido dele: "também passarinhos no chão"); no dia do mar andam a boiar
    { n: 'o pardal', c: '#d6b48a', a: '#8b5e34', h: '#8b5e34', b: '#475569', k: 0.85 }, { n: 'o pisco', c: '#fb923c', a: '#78716c', h: '#fb923c', b: '#334155', k: 0.8 },
    { n: 'o melro', c: '#27272a', a: '#18181b', h: '#27272a', b: '#f59e0b', k: 0.95 }, { n: 'o canário', c: '#fde047', a: '#eab308', h: '#fde047', b: '#fb923c', k: 0.8 }
  ];
  let bando, mira, p, crias, coisas, corvos, nuvens, ventos, argolas, rasto, dia = 0, volta = 0, comidos, meta, fase, ft, tempo, cam, z, recorde, proxA, visto;

  function pet(asas) { return { x: rnd(750, WX - 100), y: asas ? rnd(-820, -330) : rnd(-1150, -180), asas: asas, ave: AVES[Math.floor(Math.random() * 4)], d: Math.random() < 0.5 ? -1 : 1, t: rnd(0, 9) }; }
  function petChao() { return { x: rnd(520, WX - 80), y: -26, asas: true, solo: true, ave: NOCHAO[Math.floor(Math.random() * 4)], d: Math.random() < 0.5 ? -1 : 1, t: rnd(0, 9), salto: 0, espera: rnd(0.3, 2) }; }
  function novoDia() {
    p = { x: 420, y: -760, vx: 0, vy: 0, dir: 1, carga: 0, tonto: 0, forte: false, inv: 2 }; coisas = []; corvos = []; bando = []; mira = null; nuvens = []; ventos = []; argolas = []; rasto = []; comidos = 0; proxA = 0; visto = {}; fase = 'joga'; ft = 0; recorde = 0;
    crias = [0, 1, 2].map(function (i) { return { i: i, boca: 0 }; }); meta = 8 + dia * 3 + volta * 2;
    if (dia < 4) { for (let i = 0; i < 9; i++) coisas.push(pet(false)); for (let i = 0; i < 5 + dia; i++) coisas.push(pet(true)); for (let i = 0; i < 7; i++) coisas.push(petChao()); }
    else for (let i = 0; i < 10 + volta * 2; i++) argolas.push({ x: 700 + (i % 2 ? 0 : 60) + (i < 6 ? i * 420 : (5 * 420 - (i - 5) * 430)), y: -560 + Math.sin(i * 1.7) * 330 });
    for (let i = 0; i < Math.min(7, 1 + dia + volta); i++) corvos.push({ x: rnd(900, WX - 200), y: rnd(-1000, -400), a: rnd(0, 6), t: rnd(0, 9), zz: 0 });
    for (let i = 0; i < (dia === 3 ? 6 : dia > 0 ? 2 : 0); i++) nuvens.push({ x: 850 + i * (dia === 3 ? 420 : 1200) + rnd(-80, 80), y: rnd(-1050, -500), t: rnd(0, 5) });
    [900, 2000, 2950].forEach(function (x) { ventos.push({ x: x, w: 170 }); }); cam = { x: p.x, y: p.y };
    K.banner('🦅 ' + DIAS[dia].nome, 2600);
    K.diz(dia < 4 ? 'As crias têm fome! Encolhe as asas e mergulha para apanhar os animais!' : 'As crias já são grandes! Voa pelas argolas, que elas vêm atrás de ti!', true);
  }
  S.enter = function () { K.reset(); const g = K.le(GUARDA, {}); dia = clamp(g.dia || 0, 0, 4); volta = g.volta || 0; tempo = 0; novoDia(); };
  function guarda() { K.guarda(GUARDA, { dia: dia, volta: volta }); }
  function tela(x, y) { return { x: G.W / 2 + (x - cam.x) * z, y: G.H * 0.5 + (y - cam.y) * z }; }
  function puf(x, y, n, cores, f) { const q = tela(x, y); K.explode(q.x, q.y, n, cores, f); }
  function larga(n) { for (let i = 0; i < n && p.carga > 0; i++) { p.carga--; coisas.push({ x: p.x + rnd(-30, 30), y: p.y, asas: false, d: 1, t: 0, cai: 1.2 }); } }

  function alvo() {         // quem está por baixo de nós, à mão de um mergulho
    let m = null, dd = 1e9; const ve = function (q) { const dx = Math.abs(q.x - p.x), dy = q.y - p.y; if (dy > (p.merg ? 0 : 90) && dx < 170 + dy * 0.9) { const k = dx + dy * 0.6; if (k < dd) { dd = k; m = q; } } };
    coisas.forEach(function (q) { if (q.asas) ve(q); }); corvos.forEach(function (k) { if (!k.amigo) ve(k); }); return m;
  }
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; z = clamp(Math.min(G.W / 760, G.H / 640), 0.5, 1.4);
    if (fase === 'festa') { if (Math.random() < dt * 8) K.chuva(4); if (ft > 2.5 && (K.tocou('segue') || K.tocou('mergulha') || K.taps.length)) novoDia(); K.acaba(); return; }
    const e = K.eixo('voo'), quer = K.segura('mergulha') && p.tonto <= 0 && p.y < (p.merg && mira && mira.solo ? -72 : -110); p.tonto = Math.max(0, p.tonto - dt); p.inv -= dt; p.calma = Math.max(0, (p.calma || 0) - dt);
    if (Math.abs(e.x) > 0.15) p.dir = e.x > 0 ? 1 : -1;
    if (quer) {
      if (!p.merg) { p.merg = true; K.sfx('guincho'); }
      p.vy = Math.min(1080, p.vy + 1500 * dt); 
      if (!mira || mira.ok || mira.amigo || mira.y < p.y - 20) mira = alvo();
      if (mira) { const falta = Math.max(0.12, (mira.y - p.y) / Math.max(420, p.vy)), vx = clamp((mira.x - p.x) / falta, -950, 950); p.vx = lerp(p.vx, vx, Math.min(1, dt * 9)); if (Math.abs(vx) > 60) p.dir = vx > 0 ? 1 : -1; } else p.vx = lerp(p.vx, (e.x || p.dir * 0.6) * 560, Math.min(1, dt * 3));
    } else {
      mira = alvo(); if (p.merg) { p.merg = false; if (p.vy > 450) { p.vy = -430; p.sobe = 0.5; K.sfx('whoosh'); } }
      p.sobe = Math.max(0, (p.sobe || 0) - dt); const k = p.tonto > 0 ? 0.25 : 1;
      p.vx = lerp(p.vx, e.x * 430 * k, Math.min(1, dt * 3)); if (p.sobe <= 0) p.vy = lerp(p.vy, e.y * 340 * k + (p.tonto > 0 ? 120 : 0), Math.min(1, dt * 3.5));
      for (const v of ventos) if (Math.abs(p.x - v.x) < v.w / 2 && p.y > TETO + 250 && e.y < 0.3) p.vy = lerp(p.vy, -560, Math.min(1, dt * 3));
    }
    const vel = Math.hypot(p.vx, p.vy); p.kmh = Math.min(389, Math.round(vel / 1216 * 389)); p.forte = p.merg && p.vy > 330;
    if (p.kmh > recorde) { recorde = p.kmh; if (recorde >= 385 && !visto.rec) { visto.rec = true; K.banner('💨 389 km/h! O mais rápido do mundo!', 2000); K.diz('Uau! O falcão peregrino é o animal mais rápido do mundo!', true); K.sfx('tada'); G.addStars(3); } }
    p.x = clamp(p.x + p.vx * dt, 60, WX); p.y = clamp(p.y + p.vy * dt, TETO, -60);
    if (p.x < 300 && p.y > NY + 40) p.x = Math.max(p.x, 300);      // a falésia
    rasto.unshift({ x: p.x, y: p.y, d: p.dir }); if (rasto.length > 90) rasto.pop();

    for (const q of coisas) {
      q.t += dt; if (q.cai > 0) { q.cai -= dt; q.y = Math.min(-80, q.y + 150 * dt); }
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (q.asas) {
        if (q.solo) {        // saltita, pára a debicar, e foge aos saltinhos se passamos perto
          const medo = d < 260 && !p.merg; q.espera -= dt; if (q.salto > 0) { q.salto -= dt; q.x += q.d * (medo ? 210 : 90) * dt; } else if (q.espera <= 0 || medo) { q.salto = 0.32; q.espera = rnd(0.2, 2.2); if (medo) q.d = q.x > p.x ? 1 : -1; else if (Math.random() < 0.35) q.d *= -1; }
          if (q.x < 480) q.d = 1; if (q.x > WX - 30) q.d = -1; q.y = -26 - (q.salto > 0 ? Math.sin(q.salto / 0.32 * Math.PI) * 24 : 0);
        } else { q.x += q.d * (d < 420 ? (p.merg ? 190 : q.ave.v) : 120) * dt; q.y = clamp(q.y + Math.cos(q.t * 2) * 60 * dt, -950, -250); if (q.x < 520) q.d = 1; if (q.x > WX - 40) q.d = -1; }
        if (d < 88) {
          if (p.forte) {
            q.ok = true; p.carga = Math.min(4, p.carga + 2); bando.unshift({ x: q.x, y: q.y, ave: q.ave, t: 0, d: p.dir }); K.sfx('smash'); G.shake = 0.15; puf(q.x, q.y, 34, ['#fff', q.ave.c, q.ave.a], 380); K.banner('🎯 Apanhado a ' + p.kmh + ' km/h!', 1300); G.addStars(1);
            K.diz(K.esc(['Apanhaste ' + q.ave.n + '! Que velocidade!', 'Apanhado! Toma dois petiscos para as crias!', 'Ena, nem te vi chegar! Outra vez!']), true, 1.3);
          } else if (!visto.asas) { visto.asas = true; K.diz(q.solo ? 'Passarinhos no chão! Sobe bem alto e mergulha!' : 'Este foge! Sobe, encolhe as asas e mergulha!', true); }
        }
      } else if (d < 62 && !(q.cai > 0)) { if (p.carga < 4) { q.ok = true; p.carga++; K.sfx('pop'); puf(q.x, q.y, 8, ['#ff5d8f', '#fff']); if (p.carga === 4) K.diz('Já tens quatro! Leva-os ao ninho!', true); } else if (!visto.cheio) { visto.cheio = true; K.diz('Estás cheio! Vai ao ninho!', true); } }
    }
    coisas = coisas.filter(function (q) { return !q.ok; }); if (dia < 4) { if (coisas.filter(function (q) { return !q.asas; }).length < 7) coisas.push(pet(false)); if (coisas.filter(function (q) { return q.asas && !q.solo; }).length < 4) coisas.push(pet(true)); if (coisas.filter(function (q) { return q.solo; }).length < 6) coisas.push(petChao()); }

    bando.forEach(function (b, i) { b.t += dt; const k = rasto[Math.min(rasto.length - 1, 16 + i * 13)]; if (b.t > 9 || i > 4) { b.x += b.d * 300 * dt; b.y -= 190 * dt; } else if (k && b.t > 0.4) { b.d = k.d; b.x = lerp(b.x, k.x - k.d * 50, Math.min(1, dt * 4)); b.y = lerp(b.y, k.y - 46 + Math.sin(b.t * 4 + i) * 10, Math.min(1, dt * 4)); } }); bando = bando.filter(function (b) { return b.t < 13; });
    for (const c of corvos) {
      c.t += dt; c.zz = Math.max(0, c.zz - dt); const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (c.amigo) { const r = rasto[Math.min(rasto.length - 1, 30 + corvos.indexOf(c) * 12)]; if (r) { c.x = lerp(c.x, r.x - 40, Math.min(1, dt * 2)); c.y = lerp(c.y, r.y - 60 + Math.sin(c.t * 3) * 20, Math.min(1, dt * 2)); } continue; }
      const cheira = d < 480 && p.calma <= 0 && c.zz <= 0 && p.carga + (dia === 4 ? 1 : 0) > 0, a = cheira ? Math.atan2(p.y - c.y, p.x - c.x) : c.t * 0.7 + c.a, v = cheira ? 190 + dia * 12 : 110; c.x = clamp(c.x + Math.cos(a) * v * dt, 480, WX); c.y = clamp(c.y + Math.sin(a) * v * dt, -1300, -160); c.d = Math.cos(a) > 0 ? 1 : -1;
      if (d < 78 && p.forte) { c.amigo = true; K.sfx('star'); G.addStars(1); puf(c.x, c.y, 24, ['#1f2937', '#ffd166', '#fff']); K.diz(K.esc(['Que susto! Desculpa, já não roubo mais!', 'Uau, que rápido! Posso voar contigo?', 'Desculpa! Agora sou teu amigo!']), true, 1.4); p.inv = 1; }
      else if (d < 58 && p.inv <= 0 && p.calma <= 0 && c.zz <= 0 && !p.merg) { c.zz = 3; p.calma = 7; p.inv = 1.5; p.tonto = 0.5; K.sfx('boing'); if (p.carga) { larga(1); K.diz('O corvo roubou-te um petisco! Mergulha em cima dele!', true); } }
    }
    for (const n of nuvens) { n.t += dt; n.x += Math.sin(n.t * 0.5) * 24 * dt; const d = Math.hypot(n.x - p.x, (n.y - p.y) * 1.4); if (d < 88 && p.inv <= 0) { p.inv = 2; p.tonto = 1; larga(1); K.sfx('trovao'); G.shake = 0.3; K.diz('Bzzz! Cuidado com as nuvens escuras!', true); } }

    if (dia < 4 && p.carga && Math.hypot(p.x - NX - 90, p.y - NY + 40) < 175) {
      comidos += p.carga; crias.forEach(function (c) { c.boca = 1.4; }); puf(NX, NY - 40, 20, ['#ff5d8f', '#ffd166', '#fff']); K.sfx('nhac'); G.addStars(p.carga); p.carga = 0; K.diz(K.esc(['Piu piu! Que bom!', 'Nham nham! Obrigado!', 'Piu! Mais, mais!']), true, 1.7);
      if (comidos >= meta) acaba();
    }
    crias.forEach(function (c) { c.boca = Math.max(0, c.boca - dt); });
    if (dia === 4) { const a = argolas[proxA]; if (a && Math.hypot(a.x - p.x, a.y - p.y) < 95) { proxA++; K.sfx('star'); G.addStars(1); puf(a.x, a.y, 18, ['#ffd166', '#06d6a0', '#fff']); if (proxA >= argolas.length) acaba(); else if (proxA % 3 === 0) K.diz(K.esc(['Piu! Estou a voar!', 'Olha para mim!', 'Que alto!']), true, 1.7); } }
    cam.x = lerp(cam.x, clamp(p.x + p.dir * 90, -100 + G.W / 2 / z, WX + 150 - G.W / 2 / z), Math.min(1, dt * 5)); if (G.W / z > WX + 250) cam.x = WX / 2;
    cam.y = lerp(cam.y, Math.min(p.y + (p.merg ? 110 : 0), -(G.H * 0.5 - (G.H > G.W ? 235 : 130)) / z), Math.min(1, dt * 7));
    if (p.merg && p.vy > 500) { const q = tela(p.x, p.y); K.part(q.x + rnd(-30, 30), q.y - 30, { vx: -p.dir * 60, vy: -260, d: 0.35, r: 3, cor: '#fff' }); }
    K.acaba();
  };
  function acaba() { fase = 'festa'; ft = 0; dia++; if (dia > 4) { dia = 0; volta++; } guarda(); K.sfx('tada'); K.chuva(110); G.addStars(5); K.diz(dia === 0 ? 'As crias já voam sozinhas! És o melhor falcão do mundo!' : 'As crias estão de barriga cheia! Boa noite, crias!', true); }

  /* ---------- desenhos ---------- */
  function falcao(c, x, y, k, dir, t, o) {      // o: q a mergulhar, cinza cor das asas, tonto
    c.save(); c.translate(x, y); c.scale(k * dir, k); c.lineJoin = 'round'; const q = o.q, b = Math.sin(t * (o.bate || 9)) * 26, D = o.cor || '#475569', D2 = K.tom(D, 0.72); if (q) c.rotate(o.ang === undefined ? 0.95 : o.ang); else c.rotate((o.inc || 0) + (o.tonto ? Math.sin(t * 22) * 0.4 : 0));
    poli(c, [[-68, -6], [-30, -11], [-30, 6], [-70, 7]], D2, E, 2); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-62, -4, 4, 9); c.fillRect(-51, -6, 4, 11);
    if (!q) poli(c, [[-14, -8], [20, -8], [4, -18 - b], [-42, -30 - b * 1.6], [-18, -16 - b * 0.5]], D2, E, 2);
    c.beginPath(); c.ellipse(-2, 0, 38, 16, 0, 0, TAU); c.fillStyle = '#fdf6e3'; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke(); c.strokeStyle = D; c.lineWidth = 2.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-20 + i * 9, 5); c.lineTo(-16 + i * 9, 11); c.stroke(); }
    if (q) {
      c.beginPath(); c.moveTo(28, -14); c.quadraticCurveTo(-8, -24, -84, -4); c.quadraticCurveTo(-30, 6, 16, 1); c.closePath(); c.fillStyle = D; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(18, 12); c.quadraticCurveTo(-20, 19, -72, 5); c.quadraticCurveTo(-28, 6, 14, 5); c.closePath(); c.fillStyle = D2; c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(4 - i * 14, -12 + i * 2); c.lineTo(-34 - i * 12, -8 + i * 2); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -40); c.quadraticCurveTo(66, -38, 72, -6); c.quadraticCurveTo(64, 26, -30, 34); c.stroke(); for (let i = 0; i < 4; i++) { const w = (t * 420 + i * 40) % 90; c.beginPath(); c.moveTo(-70 - w, -26 + i * 17); c.lineTo(-104 - w, -26 + i * 17); c.stroke(); }
    } else { poli(c, [[-16, -5], [24, -5], [6, -10 - b * 1.1], [-50, -18 - b * 2], [-14, -9 - b * 0.6]], D, E, 3); c.strokeStyle = '#f59e0b'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 14); c.lineTo(-8, 24); c.moveTo(-12, 14); c.lineTo(-20, 23); c.stroke(); }
    circ(c, 35, -9, 16, '#fdf6e3', E, 3); c.beginPath(); c.arc(35, -10, 14.6, Math.PI * 0.94, Math.PI * 2.03); c.fillStyle = D2; c.fill(); poli(c, [[33, -11], [43, -11], [38, 4]], D2);
    circ(c, 40, -13, 6.5, '#fde047', E, 1.5); circ(c, 41.5, -13, 3.2, E); circ(c, 42.5, -14, 1.1, '#fff'); poli(c, [[48, -15], [58, -11], [57, 0], [48, -5]], '#f59e0b', E, 2); c.restore();
  }
  function cria(c, x, y, k, t, i, grande, boca) {   // bola de penugem
    c.save(); c.translate(x, y + Math.abs(Math.sin(t * 5 + i * 2)) * -5); c.scale(k, k); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; circ(c, Math.cos(a) * 15, -18 + Math.sin(a) * 15, 8, '#f8fafc'); } circ(c, 0, -18, 17, '#fff'); if (grande) { poli(c, [[-17, -22], [-6, -26], [-10, -2]], '#64748b'); poli(c, [[17, -22], [6, -26], [10, -2]], '#64748b'); }
    circ(c, -6, -24, 4, E); circ(c, 6, -24, 4, E); circ(c, -5, -25, 1.4, '#fff'); circ(c, 7, -25, 1.4, '#fff'); const a = boca > 0 ? 3 + Math.sin(t * 22) * 3 : 5 + Math.sin(t * 6 + i) * 4; poli(c, [[-6, -17], [6, -17], [0, -20 - a * 0.4]], '#f59e0b', E, 1.5); poli(c, [[-5, -16], [5, -16], [0, -14 + a]], '#fb7185', E, 1.5); c.restore();
  }
  function corvo(c, k, t) { c.save(); c.translate(k.x, k.y); c.scale(k.d || 1, 1); const b = Math.sin(t * 10 + k.a) * 26; poli(c, [[-46, 4], [-20, -8], [-20, 8]], '#111827'); poli(c, [[-12, -6], [16, -6], [-18, -14 - b * 1.3]], '#374151', '#0b1220', 2); c.beginPath(); c.ellipse(0, 0, 28, 15, 0, 0, TAU); c.fillStyle = '#1f2937'; c.fill(); circ(c, 25, -10, 13, '#1f2937'); poli(c, [[35, -14], [56, -7], [35, -3]], '#f59e0b', E, 2); circ(c, 28, -13, 5, '#fff'); circ(c, 29.5, -13, 2.4, E); if (!k.amigo) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -23); c.lineTo(34, -18); c.stroke(); } poli(c, [[-10, -4], [14, -4], [-24, -8 - b * 1.6]], '#4b5563', '#0b1220', 2); c.restore(); if (k.amigo) K.emoji(c, '💚', k.x, k.y - 44, 22); }
  function ave(c, q, t, laco) {
    const A = q.ave, b = Math.sin(t * 13) * 24; c.save(); c.translate(q.x, q.y); c.scale((q.d || 1) * A.k, A.k); c.lineJoin = 'round';
    if (q.solo) {
      const mar = DIAS[dia].mar, bica = !(q.salto > 0) && q.espera > 0.5 && Math.sin(t * 9) > 0; if (mar) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 16, 38, 7, 0, 0, TAU); c.stroke(); } else { c.strokeStyle = '#b45309'; c.lineWidth = 3; c.lineCap = 'round'; [-6, 6].forEach(function (x) { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 30); c.lineTo(x + 8, 30); c.stroke(); }); }
      c.rotate(bica && !mar ? 0.45 : 0); poli(c, [[-46, -12], [-18, -8], [-18, 6]], A.a, E, 2); c.beginPath(); c.ellipse(0, 0, 25, 17, 0, 0, TAU); c.fillStyle = A.c; c.fill(); c.strokeStyle = E; c.lineWidth = 2.5; c.stroke(); circ(c, 20, -16, 14, A.h, E, 2.5); poli(c, [[32, -20], [45, -14], [32, -10]], A.b, E, 2); circ(c, 24, -19, 5, '#fff', E, 1); circ(c, 25.5, -19, 2.6, E); c.beginPath(); c.ellipse(-7, -1, 16, 9, 0.2, 0, TAU); c.fillStyle = A.a; c.fill(); c.strokeStyle = E; c.lineWidth = 2; c.stroke(); c.restore(); return;
    }
    poli(c, [[-44, -4], [-20, -8], [-20, 7], [-46, 8]], A.a, E, 2); poli(c, [[-12, -6], [14, -6], [-20, -14 - b * 1.3]], K.tom(A.a, 0.8), E, 2); c.beginPath(); c.ellipse(0, 0, 27, 15, 0, 0, TAU); c.fillStyle = A.c; c.fill(); c.strokeStyle = E; c.lineWidth = 2.5; c.stroke();
    circ(c, 25, -11, 12, A.h, E, 2.5); poli(c, [[35, -14], [51, -8], [35, -4]], A.b, E, 2); circ(c, 28, -13, 4.5, '#fff', E, 1); circ(c, 29.5, -13, 2.2, E); poli(c, [[-10, -4], [14, -4], [-26, -8 - b * 1.6]], A.a, E, 2); c.restore(); if (laco) { K.emoji(c, '🎀', q.x + (q.d || 1) * 22 * A.k, q.y - 30 * A.k, 22); }
  }
  function petisco(c, q, t) {
    if (q.asas) { ave(c, q, t + q.t, false); return; } const y = q.y + Math.sin(q.t * 2) * 8;
    if (!(q.cai > 0)) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x, y - 14); c.lineTo(q.x, y - 34); c.stroke(); c.beginPath(); c.ellipse(q.x, y - 54, 18, 22, 0, 0, TAU); c.fillStyle = ['#ff5d8f', '#3a86ff', '#ffbe0b'][Math.floor(q.x) % 3]; c.fill(); circ(c, q.x - 6, y - 61, 4, 'rgba(255,255,255,.7)'); } K.emoji(c, '🍖', q.x, y, 34);
  }
  function mundo(c, W, H, t) {
    const D = DIAS[fase === 'festa' ? (dia + 4) % 5 : dia], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, D.ceu[0]); g.addColorStop(1, D.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); if (D !== DIAS[3]) G.gfx.sun(c, W * 0.8, H * 0.3, 30, t);
    const yc = tela(0, 0).y; for (let i = 0; i < 7; i++) { const f = 0.2 + (i % 3) * 0.12, x = ((i * 260 - cam.x * f * z) % (W + 300) + W + 300) % (W + 300) - 150; G.gfx.cloud(c, x, ((i * 173 - cam.y * f * z) % (H + 200) + H + 200) % (H + 200) - 100, 30 * z, 0.7); }
    [[0.25, 1.3, 1.2], [0.5, 0.8, 1]].forEach(function (n) { c.fillStyle = K.tom(D.monte, n[2]); const pas = 330 * n[1] * z, o = (cam.x * n[0] * z) % pas, k0 = Math.floor(cam.x * n[0] * z / pas); for (let i = -1; i < W / pas + 2; i++) { const h = (190 + Math.abs(Math.sin((i + k0) * 7.7)) * 190) * z * n[1]; c.beginPath(); c.moveTo(i * pas - o - pas * 0.35, yc); c.quadraticCurveTo(i * pas - o + pas * 0.5, yc - h * 1.7, i * pas - o + pas * 1.35, yc); c.fill(); } });
    c.fillStyle = D.chao; c.fillRect(0, yc, W, H); c.save(); c.translate(W / 2 - cam.x * z, H * 0.5 - cam.y * z); c.scale(z, z);
    if (D.mar) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; for (let i = 0; i < 24; i++) { const x = i * 150 + Math.sin(t + i) * 20; c.beginPath(); c.arc(x, 34 + (i % 3) * 34, 22, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } } else for (let i = 0; i < 26; i++) { const x = 420 + i * 118, h = 70 + (i * 37) % 50; poli(c, [[x - 34, 8], [x, -h], [x + 34, 8]], K.tom(D.chao, i % 2 ? 0.75 : 0.88)); }
    for (const v of ventos) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(v.x - v.w / 2, TETO, v.w, -TETO); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = -((i * 170 + t * 300) % 1500); c.beginPath(); c.moveTo(v.x - 26, y + 18); c.lineTo(v.x, y); c.lineTo(v.x + 26, y + 18); c.stroke(); } }
    // a falésia e o ninho
    poli(c, [[-400, 20], [-400, NY - 330], [40, NY - 330], [90, NY - 200], [70, NY], [290, NY], [250, NY + 90], [300, NY + 260], [262, NY + 420], [310, 20]], '#8d7b68', '#5c4f43', 5); c.strokeStyle = 'rgba(70,55,45,.35)'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-60 + i * 20, NY + 90 + i * 105); c.lineTo(150 + i * 18, NY + 110 + i * 105); c.stroke(); }
    if (!(dia === 4 && fase === 'joga')) crias.forEach(function (q, i) { cria(c, NX - 62 + i * 56, NY - 18, 1 + dia * 0.13, t, i, dia >= 2, q.boca); }); c.lineCap = 'round'; for (let i = 0; i < 16; i++) { c.strokeStyle = i % 2 ? '#7c5a36' : '#a47b4c'; c.lineWidth = 7; c.beginPath(); c.moveTo(NX - 100 + i * 11, NY - 28 + (i * 7) % 18); c.lineTo(NX - 60 + i * 11, NY - 6 - (i * 5) % 14); c.stroke(); }
    argolas.forEach(function (a, i) { const f = i < proxA, n = i === proxA; c.globalAlpha = f ? 0.25 : 1; c.lineWidth = n ? 16 : 10; c.strokeStyle = n ? '#ffd166' : '#fff'; c.beginPath(); c.ellipse(a.x, a.y, 58 + (n ? Math.sin(t * 6) * 5 : 0), 84, 0, 0, TAU); c.stroke(); K.letra(c, String(i + 1), a.x, a.y - 108, 30, n ? '#ffd166' : '#fff'); c.globalAlpha = 1; });
    coisas.forEach(function (q) { petisco(c, q, t); }); corvos.forEach(function (k) { corvo(c, k, t); }); bando.forEach(function (b, i) { ave(c, b, t + i, true); });
    if (mira && !mira.ok && fase === 'joga') { c.save(); c.translate(mira.x, mira.y); c.rotate(t * 1.5); c.strokeStyle = p.merg ? '#ff2d55' : '#ffd166'; c.lineWidth = 6; const rr = 62 + Math.sin(t * 8) * 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, rr, i * TAU / 4 + 0.25, i * TAU / 4 + 1.3); c.stroke(); } c.restore(); }
    nuvens.forEach(function (n) { [[-46, 6, 34], [0, -12, 46], [46, 6, 34], [0, 16, 36]].forEach(function (q) { circ(c, n.x + q[0], n.y + q[1], q[2], '#475569'); }); circ(c, n.x - 14, n.y - 4, 6, '#fff'); circ(c, n.x + 14, n.y - 4, 6, '#fff'); circ(c, n.x - 13, n.y - 3, 3, E); circ(c, n.x + 15, n.y - 3, 3, E); if (Math.sin(n.t * 5) > 0) K.emoji(c, '⚡', n.x, n.y + 74, 40); });
    if (dia === 4 && fase === 'joga') crias.forEach(function (q, i) { const r = rasto[Math.min(rasto.length - 1, 14 + i * 13)]; if (r) falcao(c, r.x - r.d * 30, r.y + 10, 0.62, r.d, t + i, { cor: '#a08c78', bate: 15 }); });
    if (!(p.inv > 0 && p.tonto > 0 && Math.floor(t * 14) % 2)) falcao(c, p.x, p.y, 1.15, p.dir, t, { q: p.merg, ang: clamp(Math.atan2(Math.max(p.vy, 120), Math.max(60, Math.abs(p.vx))), 0.2, 1.45), inc: clamp(p.vy * p.dir * 0.0008 * p.dir, -0.4, 0.4), tonto: p.tonto > 0 }); for (let i = 0; i < p.carga; i++) K.emoji(c, '🍖', p.x - 24 + i * 16, p.y + 42, 24); c.restore();
  }
  function seta(c, W, H, x, y, ic) { const q = tela(x, y), m = 74; if (q.x > 30 && q.x < W - 30 && q.y > 60 && q.y < H - 30) return; const a = Math.atan2(q.y - H / 2, q.x - W / 2), px = clamp(q.x, m, W - m), py = clamp(q.y, 170, H - 250 > 180 ? H - 250 : H - 90); circ(c, px, py, 30, 'rgba(255,255,255,.92)', '#ff5d8f', 4); K.emoji(c, ic, px, py, 32); c.save(); c.translate(px, py); c.rotate(a); poli(c, [[34, -13], [54, 0], [34, 13]], '#ff5d8f', '#fff', 2); c.restore(); }
  S.draw = function (c, t) {
    if (G.real) G.real.segue(cam.x * z, cam.y * z);      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H, sa = K.desenha(), dt = W > H; if (!z) z = 0.8; mundo(c, W, H, t); K.pinta(c);
    if (fase === 'festa') {
      c.fillStyle = 'rgba(15,25,60,.5)'; c.fillRect(0, 0, W, H); K.pinta(c); const k = Math.min(W, H) / 300; falcao(c, W / 2, H * 0.36 + Math.sin(t * 3) * 10, k, 1, t, {}); [0, 1, 2].forEach(function (i) { if (dia === 0) falcao(c, W / 2 + (i - 1) * 100 * k * 0.8, H * 0.52 + Math.sin(t * 4 + i) * 10, k * 0.45, 1, t + i, { cor: '#a08c78', bate: 15 }); else cria(c, W / 2 + (i - 1) * 60 * k, H * 0.56, k, t, i, dia > 2, 1); });
      K.letra(c, dia === 0 ? 'AS CRIAS JÁ VOAM!' : 'BARRIGA CHEIA!', W / 2, H * 0.66, 34, '#ffd166', W - 30); if (ft > 2.5) K.botao(c, 'segue', W / 2, H * 0.8, 40, '▶️', { brilha: true }); return;
    }
    if (dia < 4) { if (p.carga >= 3 || (p.carga && comidos + p.carga >= meta)) seta(c, W, H, NX, NY, '🐣'); else { let m = null, d = 1e9; coisas.forEach(function (q) { const k = Math.hypot(q.x - p.x, q.y - p.y); if (!q.asas && k < d) { d = k; m = q; } }); if (m) seta(c, W, H, m.x, m.y, '🍖'); } } else if (argolas[proxA]) seta(c, W, H, argolas[proxA].x, argolas[proxA].y, '⭕');
    caixa(c, sa.l + 10, sa.t + 12, 196, 44, 14, 'rgba(15,23,42,.62)'); const f = dia < 4 ? comidos / meta : proxA / argolas.length; K.emoji(c, dia < 4 ? '🐣' : '⭕', sa.l + 32, sa.t + 34, 24); caixa(c, sa.l + 52, sa.t + 24, 94, 20, 10, 'rgba(255,255,255,.25)'); if (f > 0) caixa(c, sa.l + 52, sa.t + 24, 94 * Math.min(1, f), 20, 10, '#ffd166'); K.letra(c, dia < 4 ? comidos + '/' + meta : proxA + '/' + argolas.length, sa.l + 176, sa.t + 34, 15, '#fff', 52);
    K.letra(c, (p.kmh || 0) + ' km/h', sa.l + 78, sa.t + 80, p.forte ? 28 : 19, p.forte ? '#ff5d8f' : '#fff', 150);
    const r = dt ? clamp(H * 0.17, 54, 80) : clamp(W * 0.18, 60, 88), by = H - sa.b - r - 16; K.stick(c, 'voo', sa.l + r + 14, by, r, '#3a86ff'); K.botao(c, 'mergulha', W - sa.r - r * 0.85 - 16, by, r * 0.85, '💨', { cor: '#ffd166', nome: 'MERGULHA', brilha: !!mira && !p.merg && fase === 'joga' });
  };
  S.api = function () { return { p: p, fase: fase, dia: dia, coisas: coisas, corvos: corvos, bando: bando, mira: mira, argolas: argolas, proxA: proxA, comidos: comidos, meta: meta, ninho: [NX + 90, NY - 40], poeDia: function (d) { dia = d; novoDia(); } }; };
  G.scenes.falcao = S;
})();
