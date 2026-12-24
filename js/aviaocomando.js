/* AVIÕES COM COMANDO (ditado do Isaac, 2026-12-24): "um jogo novo que é dos aviões que nós
   conduzimos com um comando". Somos o menino no campo com o comando na mão: a alavanca da
   esquerda é o MOTOR e o joystick da direita leva o avião. Mundo em 3D a sério (contas nossas,
   sem bibliotecas). Também funciona com um comando de consola ligado ao telemóvel ou computador.
   Missões: levantar voo, argolas, balões, largar encomendas e aterrar. Ninguém se magoa: o avião
   é de brincar, salta no chão como uma bola e, se foge para longe, o comando trá-lo de volta. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-aviao-comando';
  const K = G.kit('aviaocomando', { pirueta: 'fire', fumo: 'horn', vista: 'chama', larga: 'campo' },
    { pirueta: 0, larga: 1, fumo: 2, vista: 3, mais: 7, menos: 6 });
  const clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;

  const AVIOES = [
    { nome: 'FAÍSCA', cor: '#e63946', cor2: '#ffd166', vmax: 32, vira: 1.35, tipo: 'duplo' },
    { nome: 'RELÂMPAGO', cor: '#3a86ff', cor2: '#ffffff', vmax: 46, vira: 1.2, tipo: 'jato' },
    { nome: 'PATO', cor: '#ffb703', cor2: '#fb5607', vmax: 33, vira: 1.2, tipo: 'hidro' },
    { nome: 'GIGANTE', cor: '#f1f5f9', cor2: '#2a9d8f', vmax: 38, vira: 1.0, tipo: 'grande' }
  ];
  const MISSOES = [
    { id: 'descola', ic: '🛫', txt: 'Empurra a alavanca do motor!' },
    { id: 'argolas', ic: '⭕', txt: 'Passa dentro das argolas!' },
    { id: 'baloes', ic: '🎈', txt: 'Rebenta os balões com o avião!' },
    { id: 'cartas', ic: '📦', txt: 'Larga as encomendas nas casas!' },
    { id: 'aterra', ic: '🛬', txt: 'Volta à pista e aterra!' }
  ];
  const ALCANCE = 400, CHAO = 1.1, LAGO = { x: 170, z: -120, r: 72 }, MENINO = { x: -15, z: -22 };

  /* ---------- o mundo ---------- */
  let sem = 7;
  function rs() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
  const CASAS = [[-120, 60], [-150, -110], [60, 190], [-60, 230], [240, 60], [90, -230]].map(function (p, i) {
    return { x: p[0], z: p[1], cor: ['#ffadad', '#ffd6a5', '#caffbf', '#9bf6ff', '#bdb2ff', '#ffc6ff'][i], teto: ['#c1121f', '#bc6c25', '#2d6a4f', '#1d3557', '#5a189a', '#9d0208'][i] };
  });
  const ARVORES = [];
  while (ARVORES.length < 130) {
    const a = rs() * TAU, d = 30 + rs() * 400, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (Math.abs(x) < 26 && Math.abs(z) < 130) continue;
    if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.r + 8) continue;
    if (Math.hypot(x - 30, z + 34) < 16 || CASAS.some(function (h) { return Math.hypot(x - h.x, z - h.z) < 30; })) continue;
    ARVORES.push({ x: x, z: z, h: 6 + rs() * 6, pin: rs() < 0.4, k: rs() });
  }
  const NUVENS = []; for (let i = 0; i < 16; i++) NUVENS.push({ x: (rs() - 0.5) * 800, y: 48 + rs() * 40, z: (rs() - 0.5) * 800, s: 9 + rs() * 9 });
  const RELVA = []; for (let i = 0; i < 90; i++) RELVA.push([rs() * 60, rs() * 60, rs()]);

  /* ---------- modelos 3D dos aviões: listas de faces (x direita, y cima, z frente) ---------- */
  function tubo(f, cx, cy, est, cores, n) {
    for (let s = 0; s < est.length - 1; s++) for (let i = 0; i < n; i++) {
      const p = function (e, j) { const a = j / n * TAU + TAU / n / 2; return [cx + Math.cos(a) * e[1], cy + (e[2] || 0) + Math.sin(a) * e[1], e[0]]; };
      f.push({ p: [p(est[s], i), p(est[s], i + 1), p(est[s + 1], i + 1), p(est[s + 1], i)], cor: cores[s] });
    }
  }
  function asa(f, y, z, env, corda, flecha, cor, ponta, sobe) {
    [-1, 1].forEach(function (l) {
      const m = 0.72, q = function (k, zz) { return [l * env * k, y + (sobe || 0) * k, z - flecha * k + zz]; };
      f.push({ p: [q(0, corda / 2), q(m, corda * 0.44), q(m, -corda * 0.44), q(0, -corda / 2)], cor: cor, d: true });
      f.push({ p: [q(m, corda * 0.44), q(1, corda * 0.32), q(1, -corda * 0.36), q(m, -corda * 0.44)], cor: ponta, d: true });
    });
  }
  function modelo(av) {
    const f = [], a = av.cor, b = av.cor2, vidro = '#9be7ff';
    if (av.tipo === 'jato') {
      tubo(f, 0, 0, [[-2.6, 0.42], [-1.2, 0.55], [0.8, 0.5], [2.2, 0.28], [3.3, 0.02]], [a, a, a, b], 8);
      asa(f, -0.1, -0.4, 2.9, 2.2, 1.6, a, b); asa(f, 0, -2.1, 1.3, 0.9, 0.7, a, b);
      [-0.35, 0.35].forEach(function (x) { f.push({ p: [[x, 0.3, -1.4], [x * 1.8, 1.7, -2.5], [x * 1.8, 1.7, -3], [x, 0.3, -2.6]], cor: b, d: true }); });
      tubo(f, 0, 0.42, [[0, 0.02], [0.6, 0.3], [1.5, 0.02]], [vidro, vidro], 6);
    } else if (av.tipo === 'grande') {
      tubo(f, 0, 0, [[-3.4, 0.12, 0.35], [-1.8, 0.62], [2, 0.7], [2.9, 0.45, -0.05], [3.3, 0.05, -0.1]], [a, a, a, vidro], 8);
      asa(f, -0.15, 0.2, 4.4, 1.5, 0.9, a, b, 0.4); asa(f, 0.35, -2.9, 1.7, 0.9, 0.4, a, b);
      f.push({ p: [[0, 0.5, -2], [0, 2.1, -3], [0, 2.1, -3.6], [0, 0.4, -3.3]], cor: b, d: true });
      [-2.4, -1.3, 1.3, 2.4].forEach(function (x) { tubo(f, x, -0.4, [[-0.5, 0.18], [0.2, 0.3], [0.8, 0.24]], [b, '#64748b'], 6); });
    } else {
      tubo(f, 0, 0, [[-2.5, 0.1, 0.15], [-0.8, 0.48], [0.9, 0.58], [1.7, 0.45], [2.05, 0.12]], [a, a, a, b], 8);
      asa(f, av.tipo === 'duplo' ? -0.25 : 0.62, 0.55, 3, 1.2, 0, a, b);
      if (av.tipo === 'duplo') {
        asa(f, 1.05, 0.65, 3, 1.2, 0, a, b);
        [-1.9, 1.9].forEach(function (x) { f.push({ p: [[x, -0.25, 0.75], [x, 1.05, 0.85], [x, 1.05, 0.7], [x, -0.25, 0.6]], cor: '#6b4f3a', d: true }); });
      } else [-0.95, 0.95].forEach(function (x) {
        tubo(f, x, -1.15, [[-1.5, 0.08], [-0.5, 0.26], [1.2, 0.26], [1.9, 0.04, 0.12]], [b, b, b], 6);
        f.push({ p: [[x, -0.95, 0.4], [x * 0.4, -0.3, 0.4], [x * 0.4, -0.3, 0.1], [x, -0.95, 0.1]], cor: '#64748b', d: true });
      });
      asa(f, 0.15, -2.1, 1.15, 0.8, 0.15, a, b);
      f.push({ p: [[0, 0.2, -1.6], [0, 1.25, -2.2], [0, 1.2, -2.7], [0, 0.1, -2.5]], cor: b, d: true });
      tubo(f, 0, 0.45, [[-0.5, 0.05], [0, 0.32], [0.45, 0.05]], [vidro, vidro], 6);
      f.helice = 2.15;
    }
    if (av.tipo !== 'hidro') [[-0.7, -0.75, 0.6], [0.7, -0.75, 0.6]].forEach(function (r) {
      f.push({ p: [[r[0], r[1] - 0.28, r[2] - 0.28], [r[0], r[1] - 0.28, r[2] + 0.28], [r[0], r[1] + 0.28, r[2] + 0.28], [r[0], r[1] + 0.28, r[2] - 0.28]], cor: '#1f2937', d: true });
    });
    return f;
  }
  const MODELOS = AVIOES.map(modelo);

  /* ---------- a câmara ---------- */
  let cam = { x: 0, y: 5, z: 0, w: 0, a: 0, f: 400, cx: 0, cy: 0 };
  function olha(p) {
    const dx = p[0] - cam.x, dy = p[1] - cam.y, dz = p[2] - cam.z, cw = Math.cos(cam.w), sw = Math.sin(cam.w);
    const x = dx * cw - dz * sw, z = dx * sw + dz * cw, ca = Math.cos(cam.a), sa = Math.sin(cam.a);
    return [x, dy * ca - z * sa, dy * sa + z * ca];
  }
  function ecra(v) { return [cam.cx + v[0] / v[2] * cam.f, cam.cy - v[1] / v[2] * cam.f]; }
  function ponto(x, y, z) { const v = olha([x, y, z]); if (v[2] < 1) return null; const e = ecra(v); return { x: e[0], y: e[1], z: v[2], k: cam.f / v[2] }; }
  // polígono no mundo, cortado pelo plano da frente da câmara
  function plano(c, pts, cor) {
    const v = pts.map(olha), o = [];
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length];
      if (a[2] >= 1) o.push(a);
      if ((a[2] >= 1) !== (b[2] >= 1)) { const k = (1 - a[2]) / (b[2] - a[2]); o.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), 1]); }
    }
    if (o.length > 2) K.poli(c, o.map(ecra), cor);
  }
  function chaoRet(c, x0, z0, x1, z1, cor) { plano(c, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], cor); }
  function roda(q, o) {      // do avião para o mundo
    const cr = Math.cos(o.roll), sr = Math.sin(o.roll), cp = Math.cos(o.pitch), sp = Math.sin(o.pitch), cw = Math.cos(o.yaw), sw = Math.sin(o.yaw);
    const x1 = q[0] * cr + q[1] * sr, y1 = -q[0] * sr + q[1] * cr, y2 = y1 * cp + q[2] * sp, z2 = -y1 * sp + q[2] * cp;
    return [o.x + x1 * cw + z2 * sw, o.y + y2, o.z - x1 * sw + z2 * cw];
  }
  function desenhaAviao(c, i, o, t, motor) {
    const m = MODELOS[i], fs = [];
    for (const f of m) {
      const w = f.p.map(function (q) { return roda(q, o); }), v = w.map(olha);
      if (v.some(function (q) { return q[2] < 0.6; })) continue;
      const a = [w[1][0] - w[0][0], w[1][1] - w[0][1], w[1][2] - w[0][2]], b = [w[2][0] - w[0][0], w[2][1] - w[0][1], w[2][2] - w[0][2]];
      const nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0], n = Math.hypot(nx, ny, nz) || 1;
      fs.push({ z: v.reduce(function (s, q) { return s + q[2]; }, 0) / v.length, e: v.map(ecra), cor: K.tom(f.cor, clamp(0.68 + 0.42 * (f.d ? Math.abs(ny / n) : (ny / n + 1) / 2), 0, 1.1)) });
    }
    fs.sort(function (a, b) { return b.z - a.z; });
    c.lineJoin = 'round';
    for (const f of fs) K.poli(c, f.e, f.cor, f.cor, 1);
    if (m.helice && motor > 0.02) {
      const pts = []; for (let k = 0; k < 14; k++) pts.push(roda([Math.cos(k / 14 * TAU) * 1.1, Math.sin(k / 14 * TAU) * 1.1, m.helice], o));
      plano(c, pts, 'rgba(255,255,255,.17)');
    }
    if (AVIOES[i].tipo === 'jato' && motor > 0.1) {
      const q = ponto.apply(null, roda([0, 0, -2.9 - motor * 0.8], o));
      if (q) { K.circ(c, q.x, q.y, q.k * (0.35 + motor * 0.35) * (0.9 + 0.1 * Math.sin(t * 40)), 'rgba(255,150,40,.85)'); K.circ(c, q.x, q.y, q.k * 0.22, '#fff3bf'); }
    }
  }

  /* ---------- estado ---------- */
  let fase = 'escolha', qual = 0, p = null, pot = 0, vista = 0, mis = 0, alvos = [], feitos = 0, rasto = [], fumo = false, fumoT = 0;
  let pir = null, caixas = [], tempo = 0, festaT = 0, tacas = 0, avisoT = 0, sinal = 5, noChao = true, camW = 0, saltoCd = 0;

  function novo() {
    p = { x: 0, y: CHAO, z: -95, yaw: 0, pitch: 0, roll: 0, v: 0, vy: 0 };
    pot = 0; noChao = true; rasto = []; caixas = []; pir = null; camW = 0; mis = 0; preparaMissao();
  }
  function preparaMissao() {
    const id = MISSOES[mis].id; alvos = []; feitos = 0;
    const alto = Math.min(3, tacas) * 3;
    if (id === 'argolas') for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; alvos.push({ x: -130 + 130 * Math.cos(a), z: 60 + 130 * Math.sin(a), y: 18 + alto + 7 * Math.sin(i * 1.7), w: -a, r: 8 - Math.min(2, tacas * 0.5) }); }
    if (id === 'baloes') for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.4; alvos.push({ x: Math.sin(a) * (110 + (i % 3) * 45), z: Math.cos(a) * (110 + (i % 2) * 60), y: 15 + alto + (i % 4) * 5, cor: K.CONF[i % 6] }); }
    if (id === 'cartas') CASAS.slice(0, 4).forEach(function (h) { alvos.push({ x: h.x + 16, z: h.z, y: 0, r: 13 }); });
    if (id === 'aterra') alvos.push({ x: 0, z: 0, y: 0 });
    if (fase === 'voa') { K.banner(MISSOES[mis].ic + ' ' + MISSOES[mis].txt, 3200); K.diz(MISSOES[mis].txt, true); }
  }
  function missaoFeita() {
    G.addStars(3); K.sfx('tada'); K.chuva(40);
    if (mis === MISSOES.length - 1) {
      tacas++; K.guarda(GUARDA, { t: tacas, q: qual }); fase = 'festa'; festaT = 0; K.chuva(120);
      K.diz('Campeão dos aviões! Ganhaste a taça número ' + tacas + '!', true); return;
    }
    mis++; preparaMissao();
  }
  S.enter = function () {
    const g = K.le(GUARDA, { t: 0, q: 0 }); tacas = g.t || 0; qual = clamp(g.q || 0, 0, 3);
    K.reset(); fase = 'escolha'; tempo = 0; vista = 0; fumo = false; novo();
    K.banner('✈️ AVIÕES COM COMANDO', 2400); K.diz('Escolhe o teu avião!', true);
  };
  S.exit = function () { if (G.audio.engineSet) G.audio.engineSet(0); };
  function escolhe(i) { qual = i; fase = 'voa'; novo(); K.sfx('monta'); K.guarda(GUARDA, { t: tacas, q: qual }); }
  function noLago(x, z) { return Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.r; }
  function naPista(x, z) { return Math.abs(x) < 12 && Math.abs(z) < 125; }
  function alvo() {        // o próximo alvo
    if (MISSOES[mis].id === 'argolas') return alvos.find(function (a) { return !a.ok; });
    let m = null, d = 1e9; for (const a of alvos) if (!a.ok) { const q = Math.hypot(a.x - p.x, a.z - p.z); if (q < d) { d = q; m = a; } } return m;
  }
  function acerta(a, txt) { a.ok = true; feitos++; G.addStars(1); if (txt) K.banner(txt, 1000); if (feitos >= alvos.length) missaoFeita(); }

  /* ---------- update ---------- */
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; avisoT -= dt; saltoCd -= dt;
    if (fase === 'escolha') {
      for (let i = 0; i < 4; i++) if (K.tocou('av' + i) || K.tecla(String(i + 1))) { escolhe(i); K.acaba(); return; }
      if (G.input.justPressed('left')) { qual = (qual + 3) % 4; K.sfx('pop'); }
      if (G.input.justPressed('right')) { qual = (qual + 1) % 4; K.sfx('pop'); }
      if (K.tocou('pirueta')) escolhe(qual);
      K.acaba(); return;
    }
    if (fase === 'festa') {
      festaT += dt; if (Math.random() < dt * 8) K.chuva(4);
      if (festaT > 2 && (K.tocou('outra') || K.taps.length || K.tocou('pirueta'))) { fase = 'voa'; novo(); }
      if (G.audio.engineSet) G.audio.engineSet(0);
      K.acaba(); return;
    }
    if (K.tocou('trocar')) { fase = 'escolha'; if (G.audio.engineSet) G.audio.engineSet(0); K.acaba(); return; }
    if (K.tocou('vista')) { vista = (vista + 1) % 3; K.sfx('pop'); K.banner(['🎥 Atrás do avião', '🧒 Visto pelo menino', '👨‍✈️ Dentro do avião'][vista], 1200); }
    if (K.tocou('fumo')) { fumo = !fumo; K.sfx('melt'); }
    if (K.tocou('pirueta') && !noChao && !pir) { pir = { t: 0, loop: Math.random() < 0.5 }; K.sfx('whee'); K.diz('Pirueta!'); }
    if (K.tocou('larga')) {
      if (noChao) K.banner('📦 Só a voar!', 1000);
      else { caixas.push({ x: p.x, y: p.y - 1, z: p.z, vx: Math.sin(p.yaw) * p.v * 0.45, vz: Math.cos(p.yaw) * p.v * 0.45, t: 0 }); K.sfx('pop'); if (caixas.length > 12) caixas.shift(); }
    }

    // o comando: alavanca do motor e joystick
    const av = AVIOES[qual], e = K.eixo('volante'), d = K.dedo('motor');
    if (d) { const alv = clamp((d.b.y + d.b.r * 0.7 - d.y) / (d.b.r * 1.4), 0, 1); if (Math.floor(alv * 8) !== Math.floor(pot * 8)) G.audio.tick && G.audio.tick(alv); pot = alv; }
    if (K.segura('mais') || G.input.isHeld('gas')) pot = clamp(pot + dt * 0.7, 0, 1);
    if (K.segura('menos') || G.input.isHeld('desliza')) pot = clamp(pot - dt * 0.7, 0, 1);
    pot = clamp(pot - K.padEixo(3) * dt * 0.8, 0, 1);
    if (noChao && !K.dedo('volante') && G.input.isHeld('up')) pot = clamp(pot + dt * 0.6, 0, 1);
    if (G.audio.engineSet) G.audio.engineSet(pot * 0.8);

    let gira = e.x, sobe = -e.y;
    const longe = Math.hypot(p.x, p.z); sinal = clamp(Math.ceil((ALCANCE + 60 - longe) / 80), 0, 5);
    if (longe > ALCANCE) {   // o sinal está fraco: o avião volta sozinho
      const w = Math.atan2(-p.x, -p.z), dif = ((w - p.yaw + Math.PI * 5) % TAU) - Math.PI; gira = clamp(dif * 2, -1, 1);
      if (avisoT <= 0) { avisoT = 6; K.banner('📡 Muito longe! O avião volta', 1800); K.diz('Está muito longe! O avião volta para nós.'); }
    }
    p.v += (av.vmax * pot - p.v) * dt * (noChao ? 0.55 : 0.8);
    p.yaw += gira * av.vira * dt * (noChao ? clamp(p.v / 12, 0, 0.7) : 1);
    p.roll = lerp(p.roll, noChao ? 0 : gira * 0.85, Math.min(1, dt * 4));
    if (noChao) {
      p.pitch = lerp(p.pitch, 0, Math.min(1, dt * 5)); p.y = CHAO;
      if (p.v > 15 && sobe > 0.25) { noChao = false; p.vy = 4; p.pitch = 0.2; K.sfx('whoosh'); K.diz('Está a voar!'); }
      else if (p.v > av.vmax * 0.75 && mis === 0 && avisoT <= 0) { avisoT = 4; K.banner('⬆️ Agora joystick para cima!', 1800); K.diz('Agora empurra o joystick para cima!', true); }
    } else {
      p.pitch = lerp(p.pitch, sobe * 0.55, Math.min(1, dt * 3));
      p.vy = Math.sin(p.pitch) * Math.max(p.v, 6) - (p.v < 13 ? (13 - p.v) * 0.45 : 0);
      p.y += p.vy * dt;
      if (p.y > 75) { p.y = 75; p.pitch = Math.min(0, p.pitch); }
      if (p.y <= CHAO) {
        p.y = CHAO;
        const agua = noLago(p.x, p.z);
        if (agua && av.tipo !== 'hidro') { p.y = CHAO + 1; p.pitch = 0.45; p.v = Math.max(p.v, 18); pot = Math.max(pot, 0.6); K.sfx('splash'); K.diz('Chap! Só o Pato sabe pousar na água.'); }
        else if (p.vy < -9 && saltoCd <= 0) { p.y = CHAO + 0.3; p.pitch = 0.4; saltoCd = 0.7; K.sfx('boing'); K.diz('Boing! Devagarinho.'); }
        else { noChao = true; K.sfx(agua ? 'splash' : 'kick'); }
      }
    }
    p.x += Math.sin(p.yaw) * Math.cos(p.pitch) * p.v * dt; p.z += Math.cos(p.yaw) * Math.cos(p.pitch) * p.v * dt;
    camW += (((p.yaw - camW + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, dt * 3.2);

    // árvores e casas: fofas, o avião salta por cima
    if (saltoCd <= 0) {
      const toca = ARVORES.find(function (a) { return p.y < a.h && Math.hypot(a.x - p.x, a.z - p.z) < 2.6; }) || CASAS.find(function (h) { return p.y < 11 && Math.abs(h.x - p.x) < 7 && Math.abs(h.z - p.z) < 7; });
      if (toca) { saltoCd = 1; noChao = false; p.y = Math.max(p.y, toca.h || 11) + 0.6; p.pitch = 0.4; p.v = Math.max(16, p.v * 0.8); pot = Math.max(pot, 0.5); K.sfx('boing'); K.explode(cam.cx, cam.cy, 14, ['#52b788', '#95d5b2', '#2d6a4f'], 220); K.diz('Upa! Por cima!'); }
    }
    if (pir) { pir.t += dt / (pir.loop ? 1.3 : 0.9); if (pir.t >= 1) { pir = null; G.addStars(1); } }
    if (fumo && !noChao && (fumoT -= dt) < 0) { fumoT = 0.07; const q = roda([0, 0, -3], p); rasto.push({ x: q[0], y: q[1], z: q[2], t: 0, cor: K.CONF[Math.floor(tempo * 2) % 6] }); }
    for (const r of rasto) r.t += dt; rasto = rasto.filter(function (r) { return r.t < 7; });

    // encomendas a cair de paraquedas
    for (const b of caixas) {
      if (b.chao) continue;
      b.t += dt; b.y -= (b.t < 0.4 ? 9 : 7) * dt; b.vx *= 1 - dt * 0.7; b.vz *= 1 - dt * 0.7; b.x += b.vx * dt; b.z += b.vz * dt;
      if (b.y <= 0.8) {
        b.y = 0.8; b.chao = true; const a = MISSOES[mis].id === 'cartas' && alvos.find(function (q) { return !q.ok && Math.hypot(q.x - b.x, q.z - b.z) < q.r + 4; });
        if (a) { K.sfx('star'); K.diz('Obrigado pela encomenda!'); acerta(a, '📦 Entregue!'); } else K.sfx('kick');
      }
    }

    const id = MISSOES[mis].id;
    if (id === 'descola') { if (p.y > 12) missaoFeita(); }
    else if (id === 'argolas') { const a = alvo(); if (a && Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) < a.r) { K.sfx('star'); K.explode(cam.cx, cam.cy, 18); acerta(a, '⭕ ' + (feitos + 1) + ' de 8!'); } }
    else if (id === 'baloes') { for (const a of alvos) if (!a.ok && Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) < 5.5) { K.sfx('balao'); K.explode(cam.cx, cam.cy, 22, [a.cor, '#fff']); acerta(a, '🎈 ' + (feitos + 1) + ' de 10!'); break; } }
    else if (id === 'aterra' && noChao && naPista(p.x, p.z)) { pot = Math.max(0, pot - dt * 0.35); p.v = Math.max(0, p.v - dt * 7); if (p.v < 2.5) missaoFeita(); }
    K.acaba();
  };

  /* ---------- desenhar o mundo ---------- */
  function poeCamara(W, H, t) {
    const q = Math.min(W * 1.25, H * 0.95); cam.cx = W / 2; cam.cy = H * 0.5; cam.f = q;
    if (vista === 1) {
      cam.x = MENINO.x - 3; cam.y = 3; cam.z = MENINO.z - 4; const dx = p.x - cam.x, dy = p.y - cam.y, dz = p.z - cam.z, d = Math.hypot(dx, dz);
      cam.w = Math.atan2(dx, dz); cam.a = clamp(Math.atan2(dy, d), -0.1, 1.2); cam.f = q * clamp(d / 45, 1, 4.5);
    } else if (vista === 2) { cam.x = p.x + Math.sin(p.yaw) * 2; cam.y = p.y + 0.8; cam.z = p.z + Math.cos(p.yaw) * 2; cam.w = p.yaw; cam.a = p.pitch; cam.cy = H * 0.42; }
    else { cam.x = p.x - Math.sin(camW) * 11; cam.z = p.z - Math.cos(camW) * 11; cam.y = p.y + 3.2 - p.pitch * 2.5; cam.w = camW; cam.a = -0.13 + p.pitch * 0.35; }
  }
  function mundo(c, W, H, t) {
    const hor = cam.cy + Math.tan(cam.a) * cam.f, m = Math.max(W, H);
    const g = c.createLinearGradient(0, hor - H, 0, hor);
    g.addColorStop(0, '#2f8fe8'); g.addColorStop(1, '#cdefff'); c.fillStyle = g; c.fillRect(-m, -m, W + 2 * m, H + 2 * m);
    // sol e montanhas no horizonte, conforme para onde se olha
    const ang = function (a) { return ((a - cam.w + Math.PI * 7) % TAU) - Math.PI; };
    const s = ang(0.9); if (Math.abs(s) < 1.2) G.gfx.sun(c, cam.cx + Math.tan(s) * cam.f, hor - cam.f * 0.34, cam.f * 0.045, t);
    for (let i = 0; i < 26; i++) {
      const a = ang(i / 26 * TAU); if (Math.abs(a) > 1.25) continue;
      const x = cam.cx + Math.tan(a) * cam.f, h = cam.f * (0.045 + 0.06 * Math.abs(Math.sin(i * 2.3))), w = cam.f * 0.24;
      K.poli(c, [[x - w, hor + 2], [x - w * 0.2, hor - h], [x + w * 0.15, hor - h * 0.86], [x + w, hor + 2]], i % 2 ? '#7fa8c9' : '#93bdd6');
    }
    c.fillStyle = '#6cc070'; c.fillRect(-m, hor, W + 2 * m, H + 2 * m);
    // campos às cores, estrada, lago e pista
    [[-260, 60, -190, 140, '#d9c95a'], [70, 40, 150, 120, '#8bcf62'], [-240, -220, -170, -140, '#b7d968'], [20, 250, 130, 330, '#d9c95a'], [-90, -300, 30, -250, '#58ab63']].forEach(function (q) { chaoRet(c, q[0], q[1], q[2], q[3], q[4]); });
    chaoRet(c, -380, 26, -20, 33, '#a3a9b5'); chaoRet(c, 20, 26, 380, 33, '#a3a9b5');
    const lg = [], lb = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; lg.push([LAGO.x + Math.sin(a) * LAGO.r, 0, LAGO.z + Math.cos(a) * LAGO.r]); lb.push([LAGO.x + Math.sin(a) * (LAGO.r + 6), 0, LAGO.z + Math.cos(a) * (LAGO.r + 6)]); }
    plano(c, lb, '#f0dfa0'); plano(c, lg, '#4aa8e0');
    chaoRet(c, -12, -125, 12, 125, '#5b6472'); chaoRet(c, -11.4, -125, -10.8, 125, '#fff'); chaoRet(c, 10.8, -125, 11.4, 125, '#fff');
    for (let z = -110; z < 115; z += 16) chaoRet(c, -0.6, z, 0.6, z + 8, '#fff');
    for (let i = -4; i <= 4; i++) { chaoRet(c, i * 2.3 - 0.7, -123, i * 2.3 + 0.7, -115, '#fff'); chaoRet(c, i * 2.3 - 0.7, 115, i * 2.3 + 0.7, 123, '#fff'); }
    if (fase !== 'escolha' && MISSOES[mis].id === 'cartas') for (const a of alvos) if (!a.ok) [[1, '#fff'], [0.72, '#e63946'], [0.42, '#fff'], [0.18, '#e63946']].forEach(function (q) {
      const o = []; for (let i = 0; i < 18; i++) { const w = i / 18 * TAU; o.push([a.x + Math.sin(w) * a.r * q[0], 0, a.z + Math.cos(w) * a.r * q[0]]); } plano(c, o, q[1]);
    });
    // tufos de relva: é o que dá a sensação de velocidade
    const gx = Math.floor(cam.x / 60), gz = Math.floor(cam.z / 60);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const r of RELVA) {
      const x = (gx + i) * 60 + r[0], z = (gz + j) * 60 + r[1]; if (naPista(x, z) || noLago(x, z)) continue;
      const q = ponto(x, 0, z); if (!q || q.z > 130) continue;
      c.fillStyle = r[2] < 0.08 ? '#fff3b0' : (r[2] < 0.5 ? '#54a85b' : '#8bd58a'); const l = Math.min(7, q.k * 0.3); c.fillRect(q.x - l / 2, q.y - l, l, l);
    }
  }
  function coisas(c, t) {
    const l = [];
    const mete = function (x, y, z, f, max) { const q = ponto(x, y, z); if (q && q.z < (max || 420)) l.push({ z: q.z, f: function () { f(q); } }); };
    for (const a of ARVORES) mete(a.x, 0, a.z, function (q) {
      const h = a.h * q.k; c.fillStyle = '#7a5230'; c.fillRect(q.x - h * 0.05, q.y - h * 0.4, h * 0.1, h * 0.4);
      if (a.pin) { for (let i = 0; i < 3; i++) K.poli(c, [[q.x - h * (0.32 - i * 0.07), q.y - h * (0.22 + i * 0.22)], [q.x, q.y - h * (0.62 + i * 0.19)], [q.x + h * (0.32 - i * 0.07), q.y - h * (0.22 + i * 0.22)]], i % 2 ? '#2f8f57' : '#26784a'); }
      else { K.circ(c, q.x, q.y - h * 0.62, h * 0.33, '#3a9d4e'); K.circ(c, q.x - h * 0.1, q.y - h * 0.72, h * 0.2, '#57b963'); if (a.k < 0.3) for (let i = 0; i < 4; i++) K.circ(c, q.x + Math.cos(i * 2) * h * 0.18, q.y - h * 0.6 + Math.sin(i * 2) * h * 0.18, h * 0.035, '#e63946'); }
    }, 330);
    for (const h of CASAS) mete(h.x, 0, h.z, function (q) {
      const s = q.k * 10; K.caixa(c, q.x - s * 0.6, q.y - s * 0.62, s * 1.2, s * 0.62, 2, h.cor, 'rgba(0,0,0,.2)', 1);
      K.poli(c, [[q.x - s * 0.72, q.y - s * 0.6], [q.x, q.y - s * 1.1], [q.x + s * 0.72, q.y - s * 0.6]], h.teto);
      c.fillStyle = '#7a4b2a'; c.fillRect(q.x - s * 0.1, q.y - s * 0.34, s * 0.2, s * 0.34); c.fillStyle = '#bfe9ff'; c.fillRect(q.x - s * 0.45, q.y - s * 0.44, s * 0.22, s * 0.2); c.fillRect(q.x + s * 0.23, q.y - s * 0.44, s * 0.22, s * 0.2);
    });
    mete(34, 0, -34, function (q) {   // o hangar
      const s = q.k * 9; c.fillStyle = '#c8d3de'; c.beginPath(); c.arc(q.x, q.y - s * 0.4, s * 1.1, Math.PI, 0); c.lineTo(q.x + s * 1.1, q.y); c.lineTo(q.x - s * 1.1, q.y); c.closePath(); c.fill();
      K.caixa(c, q.x - s * 0.75, q.y - s * 0.85, s * 1.5, s * 0.85, 3, '#475569'); if (s > 14) K.letra(c, 'HANGAR', q.x, q.y - s * 1.05, s * 0.26);
    });
    if (vista !== 1) mete(MENINO.x, 0, MENINO.z, function (q) { menino(c, q.x, q.y, q.k * 3.4, t); });
    for (const n of NUVENS) mete(n.x, n.y, n.z, function (q) { G.gfx.cloud(c, q.x, q.y, Math.min(260, n.s * q.k), clamp((q.z - 12) / 40, 0, 0.85)); }, 520);
    for (const r of rasto) mete(r.x, r.y, r.z, function (q) { c.globalAlpha = 0.5 * (1 - r.t / 7); K.circ(c, q.x, q.y, Math.min(90, q.k * (0.5 + r.t * 0.35)), r.cor); c.globalAlpha = 1; });
    for (const b of caixas) mete(b.x, b.y, b.z, function (q) {
      const s = q.k * 1.3; if (!b.chao && b.t > 0.4) { c.fillStyle = '#ff70a6'; c.beginPath(); c.arc(q.x, q.y - s * 2, s * 1.3, Math.PI, 0); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x - s * 1.3, q.y - s * 2); c.lineTo(q.x, q.y - s * 0.5); c.lineTo(q.x + s * 1.3, q.y - s * 2); c.stroke(); }
      K.caixa(c, q.x - s / 2, q.y - s / 2, s, s, 2, '#c68642', '#8d5524', 1);
    });
    const id = MISSOES[mis].id;
    if (fase !== 'escolha') {
      const seg = alvo();
      if (id === 'argolas') for (const a of alvos) if (!a.ok) mete(a.x, a.y, a.z, function (q) {
        const o = []; for (let i = 0; i <= 26; i++) { const w = i / 26 * TAU, e = ponto(a.x + Math.cos(a.w) * Math.cos(w) * a.r, a.y + Math.sin(w) * a.r, a.z - Math.sin(a.w) * Math.cos(w) * a.r); if (!e) return; o.push(e); }
        const forte = a === seg; c.lineCap = 'round';
        [[1.5, '#fff'], [1.0, forte ? '#ffbe0b' : '#8ecae6']].forEach(function (z) { c.strokeStyle = z[1]; c.lineWidth = Math.max(2, q.k * z[0] * (forte ? 1 + 0.15 * Math.sin(t * 7) : 0.7)); c.beginPath(); o.forEach(function (e, i) { if (i) c.lineTo(e.x, e.y); else c.moveTo(e.x, e.y); }); c.stroke(); });
      });
      if (id === 'baloes') for (const a of alvos) if (!a.ok) mete(a.x, a.y + Math.sin(t * 1.5 + a.x) * 0.8, a.z, function (q) {
        const r = Math.max(4, q.k * 2.6); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x, q.y + r); c.quadraticCurveTo(q.x + r * 0.4, q.y + r * 1.7, q.x, q.y + r * 2.3); c.stroke();
        c.fillStyle = a.cor; c.beginPath(); c.ellipse(q.x, q.y, r * 0.88, r, 0, 0, TAU); c.fill(); K.circ(c, q.x - r * 0.3, q.y - r * 0.35, r * 0.2, 'rgba(255,255,255,.6)');
      });
    }
    if (vista !== 2) {
      const o = Object.assign({}, p);
      if (pir) { if (pir.loop) { o.pitch += pir.t * TAU; o.y += (1 - Math.cos(pir.t * TAU)) * 2.4; } else o.roll += pir.t * TAU; }
      const chao = ponto(p.x, 0.02, p.z);
      if (chao) l.push({ z: chao.z + 3, f: function () { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(chao.x, chao.y, Math.min(200, chao.k * 2.6), Math.min(60, chao.k * 0.7), 0, 0, TAU); c.fill(); } });
      const v = olha([p.x, p.y, p.z]); l.push({ z: v[2], f: function () { desenhaAviao(c, qual, o, t, pot); } });
    }
    l.sort(function (a, b) { return b.z - a.z; }); for (const q of l) q.f();
  }
  // o Isaac no campo, de costas para nada: com o comando na mão
  function menino(c, x, y, h, t) {
    c.save(); c.translate(x, y); c.scale(h / 100, h / 100);
    c.fillStyle = '#1d3557'; c.fillRect(-15, -34, 12, 30); c.fillRect(3, -34, 12, 30); c.fillStyle = '#e63946'; c.fillRect(-18, -7, 16, 8); c.fillRect(2, -7, 16, 8);
    K.caixa(c, -19, -66, 38, 36, 9, '#ffbe0b'); K.circ(c, 0, -80, 17, '#f2c6a0');
    c.fillStyle = '#4a2c17'; c.beginPath(); c.arc(0, -84, 17, Math.PI, 0); c.fill(); K.circ(c, -6, -79, 2.4, '#222'); K.circ(c, 6, -79, 2.4, '#222');
    c.strokeStyle = '#7a2e1d'; c.lineWidth = 2; c.beginPath(); c.arc(0, -75, 6, 0.2, Math.PI - 0.2); c.stroke();
    K.caixa(c, -16, -56, 32, 17, 4, '#334155', '#fff', 1.5); K.circ(c, -8, -48, 4, '#e63946'); K.circ(c, 8, -48, 4, '#3a86ff');
    c.strokeStyle = '#cbd5e1'; c.beginPath(); c.moveTo(10, -56); c.lineTo(18, -86 + Math.sin(t * 6) * 2); c.stroke();
    c.restore();
  }

  /* ---------- o comando no ecrã ---------- */
  function comando(c, W, H, t, sa) {
    const deitado = W > H, r = deitado ? clamp(H * 0.16, 46, 76) : clamp(W * 0.145, 46, 84);
    const h = r * 2 + 34 + sa.b, y = H - h, cy = y + r + 18, lx = sa.l + r + 20, rx = W - sa.r - r - 20;
    if (!deitado) { K.caixa(c, 4, y, W - 8, h + 30, 30, '#334155', '#94a3b8', 4); K.caixa(c, 14, y + 8, W - 28, 10, 5, 'rgba(255,255,255,.1)'); }
    else [lx, rx].forEach(function (x) { K.caixa(c, x - r - 14, cy - r - 14, r * 2 + 28, h + 40, 28, 'rgba(51,65,85,.85)', '#94a3b8', 3); });
    // alavanca do motor
    K.botao(c, 'motor', lx, cy, r, '', { cor: '#1e293b', borda: '#cbd5e1' });
    const topo = cy - r * 0.7, baixo = cy + r * 0.7, py = lerp(baixo, topo, pot);
    K.caixa(c, lx - 9, topo - 6, 18, r * 1.4 + 12, 9, '#0f172a'); K.caixa(c, lx - 6, py, 12, baixo - py + 4, 6, pot > 0.7 ? '#ef4444' : '#22c55e');
    K.caixa(c, lx - r * 0.5, py - 12, r, 24, 10, '#ffbe0b', '#fff', 3);
    K.letra(c, '🔥', lx + r * 0.72, topo, 16); K.letra(c, 'MOTOR', lx, cy + r + 8, 13);
    if (mis === 0 && pot < 0.3) K.emoji(c, '👆', lx, topo - 26 + Math.sin(t * 6) * 6, 34);
    K.stick(c, 'volante', rx, cy, r, AVIOES[qual].cor === '#f1f5f9' ? '#2a9d8f' : AVIOES[qual].cor);
    // botões do meio
    const bs = [['pirueta', '🔄'], ['larga', '📦'], ['fumo', '💨'], ['vista', '🎥'], ['trocar', '✈️']];
    if (deitado) {
      const br = 23; bs.forEach(function (q, i) { K.botao(c, q[0], W / 2 + (i - 2) * 56, H - sa.b - 32, br, q[1], { brilha: q[0] === 'larga' && MISSOES[mis].id === 'cartas', cor: q[0] === 'fumo' && fumo ? '#ffd166' : null }); });
    } else {
      const esp = rx - lx - 2 * r, br = Math.min(24, esp / 4.6);
      bs.forEach(function (q, i) { const l = i < 2 ? 0 : (i < 4 ? 1 : 2); K.botao(c, q[0], W / 2 + (i === 4 ? 0 : (i % 2 ? 1 : -1) * br * 1.15), cy - 6 + (l - 1) * br * 2.2, br, q[1], { brilha: q[0] === 'larga' && MISSOES[mis].id === 'cartas', cor: q[0] === 'fumo' && fumo ? '#ffd166' : null }); });
    }
    return deitado ? H : y;
  }
  function painel(c, W, H, t, sa) {
    const y = sa.t + 12, m = MISSOES[mis], tot = { argolas: 8, baloes: 10, cartas: 4 }[m.id];
    K.caixa(c, sa.l + 10, y, Math.min(W - 140, 210), 44, 14, 'rgba(15,23,42,.62)');
    K.emoji(c, m.ic, sa.l + 34, y + 23, 26); K.letra(c, tot ? feitos + ' / ' + tot : (m.id === 'aterra' ? 'ATERRAR' : 'DESCOLAR'), sa.l + 54, y + 23, 19, '#fff', 90, 'left');
    for (let i = 0; i < 5; i++) { c.fillStyle = i < sinal ? '#4ade80' : 'rgba(255,255,255,.25)'; c.fillRect(sa.l + 158 + i * 8, y + 32 - i * 5, 6, 5 + i * 5); }
    if (tacas) K.letra(c, '🏆 ' + tacas, sa.l + 40, y + 62, 18);
    // seta para o próximo alvo
    const a = m.id === 'descola' ? null : alvo();
    if (a) {
      const w = Math.atan2(a.x - p.x, a.z - p.z) - cam.w, d = Math.round(Math.hypot(a.x - p.x, a.z - p.z)), ay = y + (W > H ? 40 : 118);
      c.save(); c.translate(W / 2, ay); c.rotate(w); K.poli(c, [[0, -26], [19, 14], [0, 5], [-19, 14]], '#ffbe0b', '#fff', 3); c.restore();
      const dy = a.y - p.y; K.letra(c, d + ' m' + (a.y && dy > 5 ? '  ⬆️' : a.y && dy < -5 ? '  ⬇️' : ''), W / 2, ay + 32, 16);
    }
  }

  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha();
    if (fase === 'escolha') return escolha(c, W, H, t, sa);
    poeCamara(W, W > H ? H : H * 0.8, t);
    c.save(); if (vista !== 1) { c.translate(cam.cx, cam.cy); c.rotate(-p.roll * (vista === 2 ? 0.45 : 0.28)); c.translate(-cam.cx, -cam.cy); }
    mundo(c, W, H, t); coisas(c, t); c.restore();
    if (vista === 2) {   // a cabine
      const av = AVIOES[qual], y = H * (W > H ? 0.74 : 0.62); c.strokeStyle = av.cor; c.lineWidth = 16; c.beginPath(); c.moveTo(-10, y); c.quadraticCurveTo(W * 0.08, 0, W * 0.3, -20); c.moveTo(W + 10, y); c.quadraticCurveTo(W * 0.92, 0, W * 0.7, -20); c.stroke();
      K.poli(c, [[-5, y + 20], [W * 0.25, y], [W * 0.75, y], [W + 5, y + 20], [W + 5, H + 5], [-5, H + 5]], K.tom(av.cor, 0.75));
      [['🧭', 0.36], ['⛽', 0.5], ['🌡️', 0.64]].forEach(function (q) { K.circ(c, W * q[1], y + 30, 20, '#0f172a', '#cbd5e1', 3); K.emoji(c, q[0], W * q[1], y + 31, 20); });
    }
    K.pinta(c); comando(c, W, H, t, sa); painel(c, W, H, t, sa);
    if (fase === 'festa') {
      c.fillStyle = 'rgba(10,20,50,.5)'; c.fillRect(0, 0, W, H); K.pinta(c);
      K.emoji(c, '🏆', W / 2, H * 0.34 + Math.sin(t * 4) * 8, Math.min(W, H) * 0.32); K.letra(c, 'CAMPEÃO DOS AVIÕES!', W / 2, H * 0.58, 34, '#ffd166', W - 30);
      if (festaT > 2) K.botao(c, 'outra', W / 2, H * 0.75, 42, '🛫', { brilha: true });
    }
  };
  function escolha(c, W, H, t, sa) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f8fe8'); g.addColorStop(1, '#d9f3ff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) G.gfx.cloud(c, ((i * 0.27 + t * 0.012) % 1.2 - 0.1) * W, H * (0.2 + 0.16 * i), 34, 0.7);
    const topo = sa.t + 66; K.letra(c, 'ESCOLHE O TEU AVIÃO', W / 2, topo + 8, 26, '#fff', W - 40);
    const cols = W > H ? 4 : 2, ln = 4 / cols, y0 = topo + 36, m = 12, cw = (W - sa.l - sa.r - m * (cols + 1)) / cols, ch = Math.min((H - y0 - sa.b - m * ln) / ln, cw * 1.25);
    AVIOES.forEach(function (av, i) {
      const x = sa.l + m + (i % cols) * (cw + m), y = y0 + Math.floor(i / cols) * (ch + m);
      K.caixa(c, x, y, cw, ch, 20, i === qual ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.6)', i === qual ? '#ffbe0b' : '#fff', i === qual ? 6 : 3); K.zona('av' + i, x, y, cw, ch);
      cam = { x: 0, y: 3.2, z: -11, w: 0, a: -0.28, f: Math.min(cw, ch) * 1.25, cx: x + cw / 2, cy: y + ch * 0.44 };
      desenhaAviao(c, i, { x: 0, y: 0, z: 0, yaw: t * 0.8 + i, pitch: 0.1, roll: Math.sin(t + i) * 0.2 }, t, 0.6);
      K.letra(c, av.nome, x + cw / 2, y + ch - 20, 20, av.tipo === 'grande' ? '#fff' : av.cor2 === '#ffffff' ? '#bfe0ff' : '#fff', cw - 14);
    });
  }
  S.api = function () { return { fase: fase, mis: mis, p: p, pot: pot, feitos: feitos, alvo: p && alvo(), noChao: noChao,
    escolhe: escolhe, poe: function (o) { Object.assign(p, o); if (o.y > CHAO) noChao = false; }, motor: function (v) { pot = v; }, vista: function (v) { vista = v; }, missao: function (i) { mis = i; preparaMissao(); }, larga: function () { caixas.push({ x: p.x, y: p.y, z: p.z, vx: 0, vz: 0, t: 0 }); } }; };
  G.scenes.aviaocomando = S;
})();
