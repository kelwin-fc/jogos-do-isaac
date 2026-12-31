/* A CORRIDA NA TERRA (ditado do Isaac por voz, 2026-12-24): "Terra. Uma corrida. Moto de montanha... a terra e
   os saltos". É motocrosse visto de lado com física a sério: a mota segue a inclinação da terra, salta das
   rampas com a velocidade que leva e, no ar, inclina-se para aterrar direita com o chão. Aterrar bem dá turbo;
   aterrar torto faz cair, mas o piloto levanta-se logo ("Estou bem!"). Cada pista é mais difícil do que a outra.
   É diferente d'O Piloto de Motas (motas.js), que é um passeio pelo mundo com três vistas. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-moto-terra';
  const K = G.kit('mototerra', { gas: 'up', trava: 'down', turbo: 'fire' }, { gas: 7, trava: 6, turbo: 0, truque: 2 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const GR = 15, VMAX = 25, VOLTAS = 2;
  const PISTAS = [
    { nome: 'O MONTE DAS CABRAS', ceu: ['#4aa3ea', '#d9f3ff'], terra: '#a9713f', erva: '#6cb35a', monte: '#8fb3a0' },
    { nome: 'A SERRA VERMELHA', ceu: ['#f08a4b', '#ffe3b3'], terra: '#b5532c', erva: '#d9a05b', monte: '#c98468' },
    { nome: 'O VALE DA LAMA', ceu: ['#7f9bb0', '#dfe8ec'], terra: '#7a5637', erva: '#5b8f52', monte: '#8a9ba5' },
    { nome: 'A MONTANHA DO VENTO', ceu: ['#3b6fd1', '#cfe6ff'], terra: '#8d6e53', erva: '#e8eef2', monte: '#aebfd4' },
    { nome: 'O DESFILADEIRO GIGANTE', ceu: ['#5b2a86', '#ffb26b'], terra: '#96502e', erva: '#c98a4b', monte: '#7f4f73' }
  ];
  const RIVAIS = [{ nome: 'RITA', cor: '#8338ec' }, { nome: 'TOMÉ', cor: '#06a77d' }, { nome: 'NINA', cor: '#ff70a6' }, { nome: 'GIL', cor: '#ffbe0b' }];
  let fase, D, tempo, ft, chao, L, lama, eu, motas, cam, po, relogio, lugar, dica;

  const selos = G.cofre({});
  function selo(c, e, x, y, tam) {
    let k = selos[e]; if (!k) { k = selos[e] = document.createElement('canvas'); k.width = k.height = 160; K.emoji(k.getContext('2d'), e, 80, 84, 120); }
    const l = tam * 160 / 120; c.drawImage(k, x - l / 2, y - l / 2, l, l);
  }
  function tema() { return PISTAS[(D.n - 1) % PISTAS.length]; }

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), tacas: g.tacas || 0 }; K.reset(); tempo = 0; nova(); K.diz('Corrida na terra! Acelera, salta, e aterra direitinho!', true); };
  S.exit = function () { if (G.audio.engineSet) G.audio.engineSet(0); };

  /* ---------- a pista: um ponto por metro ---------- */
  function nova() {
    const n = Math.min(8, D.n); chao = []; lama = []; let y = 0;
    const plano = function (m) { for (let i = 0; i < m; i++) chao.push(y); };
    const curva = function (m, dy) { const y0 = y; for (let i = 1; i <= m; i++) chao.push(y0 + dy * (0.5 - 0.5 * Math.cos(i / m * Math.PI))); y = y0 + dy; };
    // a rampa sobe cada vez mais a pique e acaba de repente: é ela que atira a mota ao ar
    const rampa = function (alt, m) { const y0 = y; for (let i = 1; i <= m; i++) chao.push(y0 + alt * Math.pow(i / m, 1.7)); y = y0 + alt; };
    plano(34); let ant = -1;
    for (let k = 0; k < 11 + n; k++) {
      let t; do { t = Math.floor(rnd(0, 6)); } while (t === ant); ant = t; const g = 1 + n * 0.07;
      if (t === 0) { const a = rnd(3, 4) * g; rampa(a, 12); y -= a; chao.push(y + a * 0.2); plano(Math.round(9 + n)); curva(7, a * 0.8); curva(15, -a * 0.8); }      // salto duplo
      else if (t === 1) { const a = rnd(2.8, 3.8) * g; rampa(a, 11); plano(Math.round(13 + n * 1.5)); curva(14, -a); }      // mesa
      else if (t === 2) for (let i = 0; i < 4 + (n >> 1); i++) { curva(4, 1.05); curva(4, -1.05); }      // lombas
      else if (t === 3) { const a = rnd(6, 9) * g; curva(30, a); plano(5); rampa(1.5, 6); y -= 1.5; curva(30, -a); }      // monte com degrau no cimo
      else if (t === 4) { const m = 10 + n; curva(8, -1.2); lama.push([chao.length, chao.length + m]); plano(m); curva(8, 1.2); }      // lama
      else { const a = rnd(4, 5) * g; rampa(a, 14); y -= a + 2.5; chao.push(y + 1); plano(Math.round(14 + n)); curva(20, 2.5); }      // salto grande para baixo
      plano(Math.round(rnd(13, 22)));
    }
    curva(40, -y); y = 0; plano(24); L = chao.length;
    const nova1 = function (i, r) { return { x: 14 - i * 2.1, y: 0, v: 0, vy: 0, ang: 0, va: 0, ar: false, tAr: 0, gira: 0, turbo: 0, cai: 0, roda: 0, mola: 0, vm: 1, r: r, i: i, fim: 0 }; };
    eu = nova1(0, null); eu.poder = 0; motas = RIVAIS.map(function (r, i) { const m = nova1(i + 1, r); m.vm = [0.88, 0.925, 0.96, 0.985][i] + Math.min(0.03, n * 0.004); m.erro = rnd(0, 6); return m; }); motas.push(eu);
    motas.forEach(function (m) { m.y = alt(m.x); }); po = []; relogio = 0; fase = 'partida'; ft = 0; lugar = 0; dica = 0; cam = { x: eu.x, y: 0, z: 1 };
    K.banner('🏍️ ' + tema().nome, 2000);
  }
  function mod(x) { return ((x % L) + L) % L; }
  function alt(x) { x = mod(x); const i = Math.floor(x), a = chao[i], b = chao[(i + 1) % L]; return a + (b - a) * (x - i); }
  function decl(x) { return Math.atan2(alt(x + 0.9) - alt(x - 0.9), 1.8); }
  function naLama(x) { x = mod(x); return lama.some(function (q) { return x > q[0] && x < q[1]; }); }
  function giro(a) { return ((a % TAU) + TAU + Math.PI) % TAU - Math.PI; }

  // a mesma física para todos; o = {gas, trava, inc (-1 para trás, 1 para a frente), truque}
  function fisica(m, o, dt) {
    const meu = m === eu; m.turbo = Math.max(0, m.turbo - dt); m.mola *= 1 - Math.min(1, dt * 7); m.roda += m.v * dt * 1.7;
    if (m.cai > 0) { m.cai -= dt; m.v *= 1 - dt * 2; m.x += m.v * dt; m.y = Math.max(alt(m.x), m.y - 9 * dt); if (m.cai <= 0) { m.ar = false; m.ang = decl(m.x); m.va = 0; m.v = 6; if (meu) K.diz('Estou bem!', true); } return; }
    const vm = VMAX * m.vm * (m.turbo > 0 ? 1.34 : 1);
    if (!m.ar) {
      const d = decl(m.x), lamado = naLama(m.x); let ac = 0; if (o.gas) ac = (vm * (lamado ? 0.5 : 1) - m.v) * (m.turbo > 0 ? 1.7 : 0.95); else ac = -m.v * 0.32; if (o.trava) ac = -24; if (m.v > vm) ac = (vm - m.v) * 1.2;
      m.v = Math.max(0, m.v + (ac - Math.sin(d) * GR * 0.62) * dt); if (lamado && m.v > 13) m.v -= (m.v - 13) * dt * 2.2; if (o.gas && m.v < 2.5) m.v = 2.5;
      m.cav = lerp(m.cav || 0, o.inc < -0.4 && o.gas ? 0.5 : 0, Math.min(1, dt * 5)); m.ang = d + m.cav;
      const vx = m.v * Math.cos(d), nx = m.x + vx * dt, ny = m.y + m.v * Math.sin(d) * dt, g = alt(nx); if (meu && o.gas && m.v > 4 && Math.random() < dt * 40) poeira(m.x - 0.9, m.y + 0.2, -m.v * 0.25, rnd(1, 4), lamado);
      if (ny - g > 0.12 && m.v > 8) { m.ar = true; m.tAr = 0; m.gira = 0; m.vy = m.v * Math.sin(d); m.vx = vx; m.va = m.vy > 5 ? rnd(0.1, 0.9) : 0; m.y = ny; m.x = nx; m.ang = d; if (meu && m.vy > 7) K.sfx('whoosh'); } else { m.x = nx; m.y = g; }
    } else {
      m.tAr += dt; m.vy -= GR * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.va += (-o.inc * 13 - m.va * 2.6 - (o.inc ? 0 : 0.35)) * dt; m.ang += m.va * dt; m.gira += m.va * dt; const g = alt(m.x);
      if (m.y <= g) {
        const d = decl(m.x), dif = Math.abs(giro(m.ang - d)), voltas = Math.floor((Math.abs(m.gira) + 0.9) / TAU); m.y = g; m.ar = false; const bate = clamp(-(m.vy - Math.tan(d) * m.vx) / 18, 0, 1); m.mola = bate; m.v = Math.max(3, m.vx * Math.cos(d) + m.vy * Math.sin(d) * 0.6);
        if (m.tAr > 0.35 && (dif > 0.78 || (meu && o.truque))) { m.cai = 1.5; m.va = 0; if (meu) { eu.quedas = (eu.quedas || 0) + 1; K.sfx('smash'); K.banner(o.truque ? '🤸 Agarra-te antes de aterrar!' : '💥 Aterraste torto!', 1300); } for (let i = 0; i < 14; i++) poeira(m.x, m.y + 0.4, rnd(-6, 6), rnd(2, 8), false); return; }
        if (meu && m.tAr > 0.6) {
          K.sfx('kick'); for (let i = 0; i < 9; i++) poeira(m.x, m.y + 0.2, rnd(-6, 2), rnd(1, 5), false);
          if (voltas > 0) { poder(voltas * 0.5); K.banner('🔄 ' + (voltas > 1 ? voltas + ' PIRUETAS!' : 'PIRUETA!'), 1200); K.sfx('tada'); G.addStars(voltas); K.diz('Pirueta!'); }
          else if (dif < 0.27) { poder(0.34); m.v = Math.min(VMAX * 1.3, m.v + 5); K.banner('✨ ATERRAGEM PERFEITA!', 900); K.sfx('star'); } else if (dif > 0.42) { m.v *= 0.68; K.sfx('boing'); }
        }
        if (!meu && dif > 0.6) m.v *= 0.75; m.ang = d;
      }
    }
  }
  function poder(k) { eu.poder = Math.min(1, eu.poder + k); if (eu.poder >= 1) K.diz('Turbo pronto!'); }
  function poeira(x, y, vx, vy, l) { po.push({ x: x, y: y, vx: vx + rnd(-1, 1), vy: vy, t: 0, r: rnd(0.1, 0.32), cor: l ? '#5a3d25' : tema().terra }); if (po.length > 130) po.shift(); }
  // os outros pilotos: endireitam a mota no ar e às vezes enganam-se
  function piloto(m) { if (!m.ar) return { gas: true, inc: 0 }; const d = giro(decl(m.x + m.vx * 0.35) + Math.sin(m.erro + m.x * 0.05) * 0.22 - m.ang - m.va * 0.28); return { gas: true, inc: clamp(-d * 2.6, -1, 1) }; }
  function posicao() { return 1 + motas.filter(function (m) { return m !== eu && (m.fim || 1e9) < (eu.fim || 1e9) || (m !== eu && !m.fim && !eu.fim && m.x > eu.x); }).length; }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; const e = K.eixo('volante'), gas = K.segura('gas') || K.tecla(' ');
    if (fase === 'partida') {
      if (G.audio.engineSet) G.audio.engineSet(gas ? 0.6 : 0.15); [1, 2].forEach(function (q) { if (ft >= q && ft - dt < q) K.sfx('pop'); }); if (ft >= 3) { fase = 'corre'; ft = 0; K.sfx('canhao'); K.banner('🟢 ARRANCA!', 900); K.diz('Arranca!', true); if (gas) eu.v = 5; }
    } else if (fase === 'corre') {
      relogio += dt; if (K.tocou('turbo') && eu.poder >= 1 && eu.turbo <= 0) { eu.poder = 0; eu.turbo = 2.6; K.sfx('whoosh'); K.banner('🔥 TURBO!', 800); }
      const era = Math.floor(eu.x / L); eu.pose = eu.ar && (K.segura('truque') || K.tecla('z') || K.segura('truque')); if (eu.pose && eu.tAr > 0.3) { eu.tPose = (eu.tPose || 0) + dt; if (eu.tPose > 0.45 && !eu.deu) { eu.deu = true; poder(0.34); G.addStars(1); K.banner('🤸 SEM MÃOS!', 800); K.sfx('star'); } } if (!eu.ar) { eu.tPose = 0; eu.deu = false; }
      for (const m of motas) { fisica(m, m === eu ? { gas: gas && !eu.fim, trava: K.segura('trava'), inc: e.x, truque: eu.pose } : piloto(m), dt); if (!m.fim && m.x >= VOLTAS * L) m.fim = relogio; }
      if (Math.floor(eu.x / L) > era && !eu.fim) { K.banner('🏁 ÚLTIMA VOLTA!', 1500); K.diz('Última volta!', true); }
      if (G.audio.engineSet) G.audio.engineSet(eu.cai > 0 ? 0.05 : clamp((gas ? 0.35 : 0.1) + eu.v / 40, 0, 1)); lugar = posicao();
      if (eu.fim) { fase = 'fim'; ft = 0; if (lugar === 1) { D.tacas++; G.addStars(5); K.sfx('tada'); K.chuva(80); K.diz('Ganhaste! És o campeão da terra!', true); } else { K.sfx('pop'); K.diz(lugar <= 3 ? 'Foste ao pódio! Muito bem!' : 'Boa corrida! Vamos tentar outra vez?', true); } D.ganhou = lugar === 1; K.guarda(GUARDA, { n: D.n + (lugar === 1 ? 1 : 0), tacas: D.tacas }); }
    } else { for (const m of motas) fisica(m, m === eu ? { gas: false, trava: m.v > 2, inc: 0 } : piloto(m), dt); if (G.audio.engineSet) G.audio.engineSet(0); if (ft > 1.4 && (K.tocou('outra') || K.tocou('turbo'))) { if (D.ganhou) D.n++; D.ganhou = false; nova(); } }
    for (const q of po) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 12 * dt; } po = po.filter(function (q) { return q.t < 0.8; });
    const alto = eu.y - alt(eu.x); cam.x = eu.x; cam.y = lerp(cam.y, eu.y - alto * 0.42, Math.min(1, dt * 6)); cam.z = lerp(cam.z, 1 / (1 + clamp(alto, 0, 12) * 0.035 + eu.v * 0.006), Math.min(1, dt * 3)); K.acaba();
  };

  /* ---------- desenhar ---------- */
  function mota(c, m, x, y, s, t) {
    const cor = m.r ? m.r.cor : '#e63946', a = m.cai > 0 ? m.cai * 9 : 0; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-m.ang + (m.cai > 0 ? 0.5 : 0));
    const mola = m.mola * 0.22, roda = function (rx) { c.save(); c.translate(rx, -0.42); K.circ(c, 0, 0, 0.42, '#23232b'); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + m.roda; c.fillStyle = '#23232b'; c.fillRect(Math.cos(w) * 0.42 - 0.05, Math.sin(w) * 0.42 - 0.05, 0.1, 0.1); } K.circ(c, 0, 0, 0.27, '#cbd5e1'); K.circ(c, 0, 0, 0.21, '#4b5563'); c.strokeStyle = '#cbd5e1'; c.lineWidth = 0.035; for (let i = 0; i < 4; i++) { const w = i / 4 * Math.PI + m.roda; c.beginPath(); c.moveTo(Math.cos(w) * 0.26, Math.sin(w) * 0.26); c.lineTo(-Math.cos(w) * 0.26, -Math.sin(w) * 0.26); c.stroke(); } c.restore(); };
    c.lineCap = 'round'; c.strokeStyle = '#94a3b8'; c.lineWidth = 0.13; c.beginPath(); c.moveTo(0.82, -0.42); c.lineTo(0.48, -1.35 + mola); c.stroke(); c.strokeStyle = '#475569'; c.lineWidth = 0.12; c.beginPath(); c.moveTo(-0.82, -0.42); c.lineTo(-0.05, -0.62 + mola); c.stroke(); roda(-0.82); roda(0.82);
    c.translate(0, mola); K.caixa(c, -0.32, -0.92, 0.64, 0.46, 0.12, '#374151'); K.circ(c, 0.02, -0.68, 0.17, '#9ca3af'); c.strokeStyle = '#d1d5db'; c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.2, -0.58); c.lineTo(-0.35, -0.5); c.lineTo(-0.95, -0.82); c.stroke();
    K.poli(c, [[-1.12, -1.32], [-0.25, -1.12], [0.42, -1.4], [0.55, -1.22], [0.2, -0.85], [-0.3, -0.92]], cor); K.poli(c, [[-0.5, -1.22], [0.05, -1.2], [-0.02, -1.06], [-0.4, -1.08]], '#1f2937'); K.poli(c, [[0.42, -1.02], [1.24, -1.06], [1.1, -0.93], [0.45, -0.9]], cor); if (m === eu) { K.caixa(c, 0.5, -1.62, 0.26, 0.34, 0.05, '#fff'); } c.strokeStyle = '#111'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(0.48, -1.38); c.lineTo(0.36, -1.62); c.stroke();
    // o piloto: de pé nos saltos, sentado no chão
    if (m.cai <= 0) {
      const p = m === eu && eu.pose, h = m.ar ? 0.2 : 0, inc = (m.v - 10) * 0.008, corpo = [[-0.22 - (p ? 0.5 : 0), -1.38 - h - (p ? 0.35 : 0)], [0.05 + inc - (p ? 0.1 : 0), -2.02 - h * 0.8 - (p ? 0.2 : 0)]]; c.strokeStyle = m.r ? K.tom(cor, 0.62) : '#1d3557'; c.lineWidth = 0.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(corpo[0][0], corpo[0][1]); if (p) { c.lineTo(-1.15, -1.75); c.lineTo(-1.6, -1.5); } else { c.lineTo(0.2, -1.12 - h * 0.6); c.lineTo(-0.02, -0.66); } c.stroke(); K.caixa(c, p ? -1.8 : -0.14, p ? -1.6 : -0.74, 0.34, 0.16, 0.05, '#111');
      c.strokeStyle = m.r ? cor : '#3a86ff'; c.lineWidth = 0.34; c.beginPath(); c.moveTo(corpo[0][0], corpo[0][1]); c.lineTo(corpo[1][0], corpo[1][1]); c.stroke(); c.lineWidth = 0.15; c.beginPath(); c.moveTo(corpo[1][0], corpo[1][1] + 0.05); if (p) c.lineTo(0.55, -2.7); else { c.lineTo(0.32, -1.72 - h * 0.3); c.lineTo(0.38, -1.6); } c.stroke();
      const hx = corpo[1][0] + 0.1, hy = corpo[1][1] - 0.32; K.circ(c, hx, hy, 0.29, m.r ? K.tom(cor, 1.15) : '#ffbe0b'); K.caixa(c, hx + 0.02, hy - 0.12, 0.29, 0.2, 0.07, '#1f2937'); K.poli(c, [[hx - 0.05, hy - 0.26], [hx + 0.46, hy - 0.25], [hx + 0.24, hy - 0.13]], m.r ? cor : '#e63946');
    }
    if (m.turbo > 0) K.poli(c, [[-1, -0.95], [-1.9 - Math.sin(t * 50) * 0.3, -0.75], [-1, -0.62]], '#ff7b00');
    c.restore();
    if (m.cai > 0) { c.save(); c.translate(x + s * 1.3, y - s * (0.7 + Math.abs(Math.sin(a)) * 0.5)); c.rotate(m.cai > 0.5 ? a : 0); c.scale(s, s); K.caixa(c, -0.22, -0.4, 0.44, 0.7, 0.15, m.r ? cor : '#3a86ff'); K.circ(c, 0, -0.62, 0.3, m.r ? cor : '#ffbe0b'); K.caixa(c, 0, -0.74, 0.3, 0.2, 0.06, '#1f2937'); c.restore(); }
  }
  S.draw = function (c, t) {
    if (G.real) G.real.segue(cam.x * G.H / 13.5, -cam.y * G.H / 13.5);      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H, T = tema(), s = (deit ? H / 13.5 : W / 11.5) * cam.z, ox = W * (deit ? 0.36 : 0.34), oy = H * (deit ? 0.62 : 0.52);
    const X = function (x) { return ox + (x - cam.x) * s; }, Y = function (y) { return oy - (y - cam.y) * s; };
    const g = c.createLinearGradient(0, 0, 0, H * 0.8); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); G.gfx.sun(c, W * 0.78, H * 0.2, Math.min(W, H) * 0.055, t);
    for (let i = 0; i < 4; i++) G.gfx.cloud(c, (((i * 0.31 - cam.x * 0.0009 + t * 0.004) % 1.25 + 1.25) % 1.25 - 0.12) * W, H * (0.12 + i * 0.07), 28, 0.8);
    [[0.0012, 0.17, 0.75, 1.12], [0.003, 0.1, 0.8, 0.96]].forEach(function (q, k) { c.fillStyle = K.tom(T.monte, q[3]); c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 30; i++) { const w = i / 30 * 5 + cam.x * q[0] * 5 + k * 9; c.lineTo(W * i / 30, oy + cam.y * s * 0.12 * (k + 1) - H * 0.02 - Math.abs(Math.sin(w) + 0.45 * Math.sin(w * 2.3)) * H * q[1]); } c.lineTo(W, H); c.closePath(); c.fill(); });
    // cenário atrás da pista
    const x0 = cam.x - ox / s - 3, x1 = cam.x + (W - ox) / s + 3;
    for (let i = Math.floor(x0 / 9); i <= x1 / 9; i++) { const k = ((i % Math.round(L / 9)) + Math.round(L / 9)) % Math.round(L / 9), h = Math.abs(Math.sin(k * 91.7) * 431) % 1, x = i * 9 + h * 5; if (naLama(x)) continue; const y = Y(alt(x)); if (h < 0.42) selo(c, D.n % 5 === 2 ? '🌵' : '🌲', X(x), y - s * 1.7, s * 3.8); else if (h < 0.6) { selo(c, ['🙋', '🙌', '👏'][k % 3], X(x), y - s * 0.7 - Math.abs(Math.sin(t * 6 + k)) * s * 0.3, s * 1.4); } else if (h < 0.75) { c.fillStyle = '#fff'; c.fillRect(X(x), y - s * 2.6, s * 0.1, s * 2.6); K.poli(c, [[X(x) + s * 0.1, y - s * 2.6], [X(x) + s * (1.3 + Math.sin(t * 8 + k) * 0.1), y - s * 2.2], [X(x) + s * 0.1, y - s * 1.8]], K.CONF ? K.CONF[k % 6] : '#e63946'); } }
    // meta
    for (let v = 0; v <= VOLTAS; v++) { const mx = X(v * L + 16); if (mx < -200 || mx > W + 200) continue; const y = Y(alt(16)); c.fillStyle = '#334155'; c.fillRect(mx - s * 0.15, y - s * 5.4, s * 0.3, s * 5.4); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(mx - s * 2 + i * s * 0.5, y - s * 5.6 + j * s * 0.5, s * 0.5 + 0.5, s * 0.5 + 0.5); } }
    // a terra, com camadas
    const pts = []; for (let x = Math.floor(x0); x <= x1 + 1; x++) pts.push([X(x), Y(alt(x))]); const faixa = function (d, cor) { c.fillStyle = cor; c.beginPath(); c.moveTo(pts[0][0], H + 5); pts.forEach(function (p) { c.lineTo(p[0], p[1] + d * s); }); c.lineTo(pts[pts.length - 1][0], H + 5); c.closePath(); c.fill(); };
    faixa(-0.12, T.erva); faixa(0.1, T.terra); faixa(1.1, K.tom(T.terra, 0.86)); faixa(2.7, K.tom(T.terra, 0.74)); faixa(5, K.tom(T.terra, 0.62));
    for (let i = Math.floor(x0 / 3); i <= x1 / 3; i++) { const h = Math.abs(Math.sin(i * 12.7) * 97) % 1; K.circ(c, X(i * 3 + h * 2), Y(alt(i * 3 + h * 2)) + s * (0.6 + h * 3.4), s * (0.08 + h * 0.16), K.tom(T.terra, h > 0.5 ? 1.2 : 0.7)); }
    for (let v = Math.floor(x0 / L) - 1; v <= x1 / L; v++) lama.forEach(function (q) { const a = X(v * L + q[0]), b = X(v * L + q[1]); if (b < 0 || a > W) return; const y = Y(alt((q[0] + q[1]) / 2)); c.fillStyle = '#4a3220'; c.beginPath(); c.ellipse((a + b) / 2, y + s * 0.1, (b - a) / 2, s * 0.42, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse((a + b) / 2 - s, y, (b - a) / 5, s * 0.1, 0, 0, TAU); c.fill(); });
    motas.forEach(function (m) { const x = X(m.x), prof = m === eu ? 0.14 : -0.1 - m.i * 0.05; if (x < -80 || x > W + 80) return; const y = Y(m.y) + prof * s, ys = Y(alt(m.x)) + prof * s; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, ys, s * 1.1 / (1 + (ys - y) / s * 0.12), s * 0.14, -decl(m.x), 0, TAU); c.fill(); mota(c, m, x, y, s, t); if (m.r) K.letra(c, m.r.nome, x, y - s * 3, Math.max(10, s * 0.5), m.r.cor); });
    for (const q of po) { c.globalAlpha = 1 - q.t / 0.8; K.circ(c, X(q.x), Y(q.y), q.r * s, q.cor); } c.globalAlpha = 1;
    painel(c, W, H, sa, t, deit); K.pinta(c);
  };
  function painel(c, W, H, sa, t, deit) {
    const x = sa.l + 12, y = sa.t + 14, w = Math.min(W - 150, 320); K.caixa(c, x, y, w, 46, 14, 'rgba(15,23,42,.62)'); K.letra(c, (lugar || 5) + 'º', x + 26, y + 24, 26, lugar === 1 ? '#ffd166' : '#fff', 44); const a = x + 58, l = w - 78; K.caixa(c, a, y + 20, l, 7, 3, 'rgba(255,255,255,.35)'); c.fillStyle = '#fff'; c.fillRect(a + l / 2 - 1, y + 14, 3, 19);
    motas.forEach(function (m) { K.circ(c, a + l * clamp(m.x / (VOLTAS * L), 0, 1), y + 23, m === eu ? 9 : 6, m.r ? m.r.cor : '#e63946', '#fff', 2); }); K.letra(c, 'PISTA ' + D.n + (D.tacas ? '   🏆 ' + D.tacas : ''), x + 4, y + 64, 16, '#ffd166', 200, 'left'); K.letra(c, Math.round(eu.v * 3.6) + ' km/h', x + 4, y + 88, 18, '#fff', 120, 'left');
    if (fase === 'fim') {
      if (ft < 1) return; c.fillStyle = 'rgba(10,20,50,.45)'; c.fillRect(0, 0, W, H); const ord = motas.slice().sort(function (p, q) { return (p.fim || 1e9 - p.x) - (q.fim || 1e9 - q.x); }), u = Math.min(W / 4.4, H * 0.24), by = H * (deit ? 0.66 : 0.6); K.letra(c, lugar === 1 ? '🏆 GANHASTE!' : lugar <= 3 ? '🎉 PÓDIO! ' + lugar + 'º LUGAR' : lugar + 'º LUGAR', W / 2, sa.t + (deit ? 40 : 130), 34, '#ffd166', W - (deit ? 300 : 30));
      [[1, -1, 0.62], [0, 0, 0.95], [2, 1, 0.42]].forEach(function (q) { const m = ord[q[0]], px = W / 2 + q[1] * u * 1.12; K.caixa(c, px - u / 2, by - u * q[2], u, u * q[2], 6, ['#ffd166', '#cbd5e1', '#d99a4e'][q[0]], '#fff', 3); K.letra(c, String(q[0] + 1), px, by - u * q[2] / 2, u * 0.34); c.save(); const z = u * 0.4; mota(c, { r: m.r, ang: 0, cai: 0, v: 0, roda: 0, mola: 0, turbo: 0, ar: false }, px, by - u * q[2], z, t); c.restore(); K.letra(c, m.r ? m.r.nome : 'TU!', px, by + 18, 18, m.r ? '#fff' : '#ffd166', u); });
      K.botao(c, 'outra', W / 2, H - sa.b - 58, 44, lugar === 1 ? '➡️' : '🔁', { cor: '#ffd166', brilha: true, nome: lugar === 1 ? 'PISTA NOVA' : 'OUTRA VEZ' }); return;
    }
    const r = deit ? clamp(H * 0.16, 46, 76) : clamp(W * 0.145, 46, 84), by = H - sa.b - r - 18, rx = W - sa.r - r - 16; K.stick(c, 'volante', sa.l + r + 18, by, r, '#e63946'); K.letra(c, '↺ INCLINA ↻', sa.l + r + 18, by - r - 12, 13); K.botao(c, 'gas', rx, by, r * 0.95, '🏍️', { cor: '#22c55e', nome: 'ACELERA', brilha: fase === 'corre' && eu.v < 3 }); K.botao(c, 'trava', rx - r * 1.75, by + r * 0.3, r * 0.58, '🛑', { cor: '#fff' });
    K.botao(c, 'turbo', rx, by - r * 1.8, r * 0.6, '🔥', { cor: '#ff7b00', apagado: eu.poder < 1, brilha: eu.poder >= 1 }); K.botao(c, 'truque', rx - r * 1.5, by - r * 1.15, r * 0.5, '🤸', { cor: '#ffd166', apagado: !eu.ar || eu.tAr < 0.2 }); K.caixa(c, rx - r * 1.9, by - r * 2.2, r * 1.1, 11, 5, 'rgba(15,23,42,.6)'); K.caixa(c, rx - r * 1.9, by - r * 2.2, Math.max(6, r * 1.1 * eu.poder), 11, 5, '#ff7b00');
    if (fase === 'partida') { const z = Math.min(24, H * 0.055), yy = H * 0.25; K.caixa(c, W / 2 - z * 4.2, yy - z * 1.5, z * 8.4, z * 3, z, '#111827', '#fff', 3); ['#ef4444', '#facc15', '#22c55e'].forEach(function (q, i) { K.circ(c, W / 2 + (i - 1) * z * 2.6, yy, z, ft >= i && ft < i + 1 ? q : '#374151'); }); }
    // no ar: mostra-se como a terra está inclinada onde se vai cair
    if (eu.ar && eu.tAr > 0.25 && eu.cai <= 0) { const dif = giro(eu.ang - decl(eu.x + eu.vx * 0.3)), ok = Math.abs(dif) < 0.4; K.letra(c, ok ? '✅' : dif > 0 ? 'PARA A FRENTE ↻' : '↺ PARA TRÁS', W / 2, deit ? 88 : H * 0.2, 20, ok ? '#fff' : '#ffd166', W - 40); }
  }
  S.api = function () { return { fase: fase, D: D, eu: eu, motas: motas, L: L, lugar: lugar, relogio: relogio, nova: nova, decl: decl, giro: giro, alt: alt }; };
  G.scenes.mototerra = S;
})();
