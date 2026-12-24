/* O SALTO DA RAMPA (ditado do Isaac por voz, 2026-12-24): "somos uma pessoa e entramos em um carro e
   o carro vai tão rápido que salta por uma rampa numa corrida". Anda-se a pé até um dos três carros,
   entra-se, e é uma corrida vista de lado com rampas cada vez maiores. Quem não chega ao outro lado é
   levado por balões: ninguém se magoa e a corrida continua sempre. Pediu depois: "tem que ser muito
   difícil, o meu pai e eu gostamos de jogos difíceis". Por isso o motor aquece com o gás sempre a
   fundo, a cambalhota tem de acabar antes de tocar no chão, e os adversários são mais rápidos. y para cima; o chão é y = 0. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-rampa';
  const K = G.kit('rampa', { esq: 'left', dir: 'right', gas: 'up', turbo: 'fire', volta: 'horn', entra: 'campo' }, { gas: 7, turbo: 0, volta: 2, entra: 3, esq: 14, dir: 15 });
  const clamp = K.clamp, lerp = K.lerp, GRAV = 1100;
  const CARROS = [{ nome: 'RAIO', cor: '#e11d2e', esc: '#8f1220', x: -620 }, { nome: 'TROVÃO', cor: '#3a86ff', esc: '#1f4fa3', x: -330 }, { nome: 'FOGUETE', cor: '#ffb703', esc: '#b57f00', x: -40 }];
  const PISTAS = [
    { nome: 'A CIDADE', ceu: ['#6ec6ff', '#e6f7ff'], chao: '#6b7280', longe: '#9db4c8', tipo: 'cidade', fundo: 'autocarros' },
    { nome: 'O DESERTO', ceu: ['#ff9e5e', '#ffe9b8'], chao: '#d9a05b', longe: '#c97b4a', tipo: 'deserto', fundo: 'agua' },
    { nome: 'A NEVE', ceu: ['#7fa8e8', '#f1f8ff'], chao: '#e8f1fa', longe: '#a9c1de', tipo: 'neve', fundo: 'agua' }
  ];
  const DIF = { rival: 860, passo: 20, aquece: 2.6, arrefece: 2.1 };
  let fase, D, qual, pes, eu, rivais, pista, rampas, moedas, setas, META, cam, t0, fimT, conta, lugar, maior, tempo, aviso;

  function criaPista() {
    pista = D.pista % 3; const dif = Math.min(3, Math.floor(D.pista / 3)); rampas = []; moedas = []; setas = [];
    [[1500, 260, 100, 260], [3300, 300, 130, 360], [5200, 320, 150, 440], [7200, 340, 170, 520], [9500, 440, 250, 860], [12400, 300, 130, 400], [14300, 320, 150, 480], [16300, 340, 170, 540], [18400, 360, 180, 580], [21000, 460, 270, 980]].forEach(function (r, i) { rampas.push({ x: r[0], l: r[1], h: r[2], gap: r[3] + dif * 25, mega: i === 4 || i === 9 }); setas.push(r[0] - 260); });
    rampas.forEach(function (r) { for (let i = 0; i < 7; i++) { const k = (i + 0.5) / 7; moedas.push({ x: r.x + r.l + r.gap * k, y: r.h + 40 + Math.sin(k * Math.PI) * (r.mega ? 190 : 90) }); } });
    for (let x = 500; x < 23400; x += 170) if (terra(x) === 0 && terra(x + 60) === 0) moedas.push({ x: x, y: 34 });
    META = 24200;
  }
  function terra(x) {
    for (const r of rampas) { const a = r.x + r.l, b = a + r.gap, d = r.l * 1.3; if (x >= r.x && x <= a) return (x - r.x) / r.l * r.h; if (x > a && x < b) return -420; if (x >= b && x <= b + d) return (1 - (x - b) / d) * r.h * 0.85; }
    return 0;
  }
  function carro(i, x, vmax) { return { i: i, x: x, y: 0, vx: 0, vy: 0, a: 0, ar: false, vmax: vmax, turbo: 0, roda: 0, pir: 0, balao: 0, salto: 0, calor: 0, fumo: 0 }; }

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { pista: g.pista || 0, tacas: g.tacas || 0, maior: g.maior || 0, moedas: g.moedas || 0 }; tempo = 0; K.reset(); garagem(); K.banner('🏎️ O SALTO DA RAMPA', 2400); K.diz('Vai a pé até um carro e entra! O carro é tão rápido que salta a rampa!', true); };
  S.exit = function () { if (G.audio.engineSet) G.audio.engineSet(0); };
  function guarda() { K.guarda(GUARDA, D); }
  function garagem() { fase = 'pe'; criaPista(); pes = { x: -860, dir: 1, anda: 0 }; eu = null; rivais = []; cam = { x: -700, y: 0, z: 1 }; maior = 0; aviso = 0; }
  function perto() { return CARROS.findIndex(function (q) { return Math.abs(q.x - pes.x) < 95; }); }
  function entra(i) {
    qual = i; fase = 'entra'; t0 = 0; eu = carro(i, CARROS[i].x, 900); K.sfx('door'); K.diz(CARROS[i].nome + '! Põe o cinto!', true);
    rivais = [0, 1, 2].map(function (k) { const r = carro(3 + k, 60 - k * 130, DIF.rival + k * DIF.passo + Math.min(8, D.pista) * 6); r.nome = ['🐸', '🐼', '🦊'][k]; return r; });
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; const mot = eu ? clamp(Math.abs(eu.vx) / 1200, 0, 1) : 0; if (G.audio.engineSet) G.audio.engineSet(fase === 'corre' ? 0.15 + mot * 0.8 : 0);
    if (fase === 'pe') {
      const e = (K.segura('dir') ? 1 : 0) - (K.segura('esq') ? 1 : 0); pes.x = clamp(pes.x + e * 260 * dt, -960, 120); if (e) { pes.dir = e; pes.anda += dt * 10; } const i = perto();
      if (i >= 0 && (K.tocou('entra') || K.tocou('gas') || K.tocou('turbo'))) entra(i);
      cam.x = lerp(cam.x, pes.x + 60, Math.min(1, dt * 5)); cam.y = lerp(cam.y, 0, dt * 4); cam.z = lerp(cam.z, 1.15, dt * 3);
    } else if (fase === 'entra') {      // o carro vai para a linha de partida
      t0 += dt; if (t0 > 0.9) { const k = Math.min(1, dt * 3); eu.vx = (190 - eu.x) * 3; eu.roda += eu.vx * dt / 22; eu.x = lerp(eu.x, 190, k); } cam.x = lerp(cam.x, eu.x + 40, Math.min(1, dt * 5));
      if (t0 > 2.6) { eu.x = 190; eu.vx = 0; fase = 'conta'; conta = 3.6; K.banner('🏁 ' + PISTAS[pista].nome, 1500); }
    } else if (fase === 'conta') {
      const c0 = Math.ceil(conta - 0.6); conta -= dt; const c1 = Math.ceil(conta - 0.6); if (c1 !== c0 && c1 >= 0) { K.sfx(c1 ? 'bip' : 'apito'); K.diz(c1 ? ['', 'um', 'dois', 'três'][c1] : 'Partida!', true); } if (conta <= 0.6) { fase = 'corre'; t0 = 0; } camara(dt);
    } else if (fase === 'corre') {
      t0 += dt; if (K.tocou('volta') && eu.ar && !eu.pir) { eu.pir = 0.001; K.sfx('whee'); K.diz('Cambalhota!'); }
      if (K.tocou('turbo') && eu.carga >= 1 && !eu.balao) { eu.carga = 0; eu.turbo = 1.6; eu.calor += 0.12; K.sfx('vroom'); K.banner('⚡ TURBO!', 700); }
      eu.carga = Math.min(1, (eu.carga === undefined ? 1 : eu.carga) + dt / 7);
      const gas = K.segura('gas') || K.segura('dir'); if (eu.fumo > 0) { eu.fumo -= dt; eu.calor = Math.max(0, eu.fumo / 2); } else { eu.calor = Math.max(0, eu.calor + (gas && !eu.ar ? dt / DIF.aquece : -dt / DIF.arrefece)); if (eu.calor > 0.75 && !eu.avisou) { eu.avisou = true; K.sfx('beep'); K.diz('O motor está quente! Larga o gás!', true); } if (eu.calor < 0.4) eu.avisou = false; if (eu.calor >= 1) { eu.fumo = 2; eu.turbo = 0; K.sfx('melt'); K.banner('🔥 MOTOR QUENTE!', 1500); } }
      anda(eu, dt, gas && eu.fumo <= 0, K.segura('esq'), true);
      rivais.forEach(function (r) { if (!r.ar && rampas.some(function (q) { return q.mega && r.x > q.x - 450 && r.x < q.x; })) r.turbo = 0.5; anda(r, dt, true, false, false); });
      moedas.forEach(function (m) { if (!m.ok && Math.abs(m.x - eu.x) < 62 && Math.abs(m.y - eu.y - 26) < 62) { m.ok = true; D.moedas++; K.sfx('ping'); eu.carga = Math.min(1, eu.carga + 0.008); } });
      const r = rampas.filter(function (q) { return q.mega; })[aviso]; if (r && eu.x > r.x - 1100) { aviso++; K.banner('🚀 MEGA RAMPA!', 1600); K.diz('A rampa gigante! Carrega no turbo!', true); }
      if (eu.x > META) { lugar = 1 + rivais.filter(function (q) { return q.x > META; }).length; fase = 'fim'; fimT = 0; D.pista++; if (lugar === 1) D.tacas++; D.maior = Math.max(D.maior, maior); guarda(); G.addStars(lugar === 1 ? 5 : 3); K.sfx('tada'); K.chuva(90); K.diz((lugar === 1 ? 'Ganhaste a corrida!' : 'Muito bem! Ficaste em ' + lugar + '.º lugar!') + ' O teu maior salto foi de ' + maior + ' metros!', true); }
      camara(dt);
    } else if (fase === 'fim') {
      fimT += dt; anda(eu, dt, false, true, false); rivais.forEach(function (r) { anda(r, dt, r.x < META, r.x > META, false); }); if (lugar === 1 && Math.random() < dt * 8) K.chuva(3); camara(dt);
      if (fimT > 2 && (K.tocou('outra') || K.tocou('turbo') || K.tocou('entra'))) { garagem(); K.sfx('door'); K.banner('🏁 A seguir: ' + PISTAS[pista].nome, 1800); K.diz('Escolhe outro carro!', true); }
    }
    K.acaba();
  };
  function anda(q, dt, gas, trava, meu) {
    if (q.balao > 0) {      // balões levam o carro para o outro lado
      q.balao += dt / 2.4; const k = Math.min(1, q.balao), s = k * k * (3 - 2 * k); q.x = lerp(q.bx, q.px, s); q.y = lerp(q.by, 0, s) + Math.sin(k * Math.PI) * 330; q.a = lerp(q.a, 0, dt * 4); if (k >= 1) { q.balao = 0; q.y = 0; q.ar = false; q.vx = 300; q.vy = 0; if (meu) K.sfx('balao'); } return;
    }
    if (q.pir) { q.pir += dt / 0.75; if (q.pir >= 1) { q.pir = 0; if (meu) { eu.carga = Math.min(1, eu.carga + 0.15); K.banner('🔄 +⚡', 700); G.addStars(1); K.sfx('star'); } } }
    q.turbo = Math.max(0, q.turbo - dt); const max = q.turbo > 0 ? 1180 : q.vmax;
    if (!q.ar) { const alvo = trava ? 0 : gas ? max : 0; q.vx += clamp(alvo - q.vx, -(trava ? 1000 : q.vx > max ? 380 : 300) * dt, (q.turbo > 0 ? 900 : 430) * dt); if (setas.some(function (s) { return q.x > s && q.x < s + 150; }) && q.vx > 60) { if (meu && q.vx < 700) K.sfx('whoosh'); q.vx = Math.max(q.vx, 700); } }
    q.vx = Math.max(0, q.vx); const xa = q.x; q.x += q.vx * dt; q.roda += q.vx * dt / 22; const ga = terra(xa), g = terra(q.x);
    if (!q.ar) {
      const r = rampas.find(function (k) { return xa <= k.x + k.l && q.x > k.x + k.l; });
      if (r) { q.ar = true; q.vy = q.vx * r.h / r.l * 0.95; q.y = r.h; q.sx = r.x + r.l; if (meu) { K.sfx('whee'); if (r.mega) K.diz('Uau! Estamos a voar!', true); } } else { q.y = g; q.a = lerp(q.a, Math.atan2(g - ga, Math.max(1, q.x - xa)), Math.min(1, dt * 14)); }
    }
    if (q.ar) {
      q.vy -= GRAV * dt; q.y += q.vy * dt; q.a = lerp(q.a, clamp(Math.atan2(q.vy, Math.max(200, q.vx)), -0.5, 0.5), Math.min(1, dt * 4));
      if (q.y <= g) {
        if (g - q.y > 90) cai(q, meu); else { const mal = q.pir > 0 && q.pir < 0.86; q.ar = false; q.y = g; q.vy = 0; q.pir = 0; if (mal) { q.vx *= 0.35; q.turbo = 0; if (meu) { K.sfx('kick'); K.explode(G.W / 2, G.H * 0.55, 16, ['#94a3b8', '#fff'], 220); K.diz('Ai! A cambalhota não acabou a tempo!', true); } } if (meu) { const m = Math.round((q.x - q.sx) / 18); q.salto = m; maior = Math.max(maior, m); K.sfx('boing'); G.shake = 0.18; K.banner('📏 ' + m + ' METROS!', 1300); } }
      } else if (q.y < -60) cai(q, meu);
    }
  }
  function cai(q, meu) { const r = rampas.find(function (k) { return q.x < k.x + k.l + k.gap + k.l * 1.3; }); q.balao = 0.001; q.bx = q.x; q.by = Math.max(q.y, -60); q.px = r.x + r.l + r.gap + r.l * 1.3 + 60; q.ar = true; q.pir = 0; q.vx = 0; if (meu) { K.sfx('splash'); K.diz('Ups! Faltou velocidade! Os balões ajudam.', true); } }
  function camara(dt) { const k = Math.min(1, dt * 7); cam.x = fase === 'conta' ? lerp(cam.x, eu.x + 60, k) : eu.x + lerp(60, 190, clamp(eu.vx / 900, 0, 1)); cam.y = lerp(cam.y, Math.max(0, eu.y * 0.72), k); cam.z = lerp(cam.z, eu.ar ? 0.78 : 1, Math.min(1, dt * 3)); }

  /* ---------- desenhos ---------- */
  function pessoa(c, x, y, s, t, anda, dir, sentada) {      // o Isaac com o capacete da corrida
    c.save(); c.translate(x, y); c.scale(s * dir, s); if (!sentada) { const w = Math.sin(anda) * 10; c.strokeStyle = '#1d3557'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, -30); c.lineTo(-3 + w, -4); c.moveTo(3, -30); c.lineTo(3 - w, -4); c.stroke(); K.caixa(c, -15, -62, 30, 36, 9, '#e63946', '#8f1220', 2); K.letra(c, '1', 0, -44, 16); c.strokeStyle = '#e63946'; c.lineWidth = 8; c.beginPath(); c.moveTo(4, -54); c.lineTo(12 - w, -34); c.stroke(); }
    K.circ(c, 0, -76, 16, '#f2c6a0'); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -78, 18, Math.PI * 0.95, Math.PI * 2.1); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-18, -88, 35, 5); K.circ(c, 8, -74, 2.4, '#222'); c.strokeStyle = '#7a2e1d'; c.lineWidth = 2; c.beginPath(); c.arc(7, -70, 5, 0.2, 2.2); c.stroke(); c.restore();
  }
  function desenhaCarro(c, q, t, cheio) {
    const cor = CARROS[q.i] || { cor: ['#2a9d8f', '#8338ec', '#fb5607'][q.i - 3], esc: '#1f2937' }; c.save(); c.translate(q.x, -q.y - 30); c.rotate(-q.a - (q.pir ? q.pir * TAU : 0)); c.translate(0, 30);
    if (q.turbo > 0 || q.vx > 1000) { const f = 40 + Math.random() * 30; K.poli(c, [[-68, -34], [-68 - f, -24], [-68, -14]], '#ff7b00'); K.poli(c, [[-68, -30], [-68 - f * 0.6, -24], [-68, -18]], '#ffe066'); }
    c.fillStyle = '#1f2937'; c.fillRect(-66, -62, 6, 26); K.caixa(c, -78, -68, 32, 8, 3, cor.esc);
    if (cheio) { if (q.i < 3) pessoa(c, -6, 22, 0.86, t, 0, 1, true); else K.emoji(c, q.nome, -6, -48, 34); }
    K.poli(c, [[-36, -40], [-26, -44], [-26, -38]], cor.esc); c.fillStyle = cor.cor; c.beginPath(); c.moveTo(-70, -14); c.lineTo(-70, -38); c.lineTo(-24, -42); c.lineTo(22, -38); c.quadraticCurveTo(66, -34, 76, -14); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.5; c.stroke();
    K.poli(c, [[16, -39], [26, -40], [12, -56]], 'rgba(170,230,255,.85)', '#fff', 1.5); c.fillStyle = '#fff'; c.fillRect(-66, -26, 128, 5); K.circ(c, 66, -24, 4, '#fff7b0'); K.circ(c, -30, -26, 10, '#fff'); K.letra(c, String(q.i + 1), -30, -25, 13);
    [-44, 44].forEach(function (x) { K.circ(c, x, -14, 16, '#111827'); K.circ(c, x, -14, 8, '#cbd5e1'); c.strokeStyle = '#475569'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - Math.cos(q.roda) * 8, -14 - Math.sin(q.roda) * 8); c.lineTo(x + Math.cos(q.roda) * 8, -14 + Math.sin(q.roda) * 8); c.stroke(); }); c.restore();
    if (q.fumo > 0) for (let i = 0; i < 4; i++) { const k = (t * 1.2 + i / 4) % 1; c.globalAlpha = 1 - k; K.circ(c, q.x + 40 - k * 60, -q.y - 40 - k * 80, 10 + k * 20, '#6b7280'); c.globalAlpha = 1; }
    if (q.balao) ['#ff4d6d', '#ffd60a', '#3a86ff', '#06d6a0'].forEach(function (b, i) { const x = q.x - 42 + i * 28, y = -q.y - 128 - (i % 2) * 20; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x, -q.y - 40); c.lineTo(x, y); c.stroke(); c.fillStyle = b; c.beginPath(); c.ellipse(x, y - 14, 17, 21, 0, 0, TAU); c.fill(); });
  }
  function fundo(c, W, H, y, s, P) {
    const g = c.createLinearGradient(0, 0, 0, Math.max(60, y)); g.addColorStop(0, P.ceu[0]); g.addColorStop(1, P.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); K.circ(c, W * 0.8, H * 0.24, 30, '#fff3b0'); for (let i = 0; i < 4; i++) G.gfx.cloud(c, (((i * 0.3 - cam.x * 0.00006 + tempo * 0.005) % 1.2 + 1.2) % 1.2 - 0.1) * W, H * (0.2 + (i % 3) * 0.08), 26, 0.8);
    for (let n = 0; n < 2; n++) {
      const v = n ? 0.35 : 0.15, L = n ? 150 : 220, off = cam.x * v * s; c.globalAlpha = n ? 0.9 : 0.5; c.fillStyle = P.longe; for (let i = Math.floor(off / L) - 1; i * L - off < W + L; i++) {
        const x = i * L - off, k = Math.abs(Math.sin(i * 12.9 + n * 4)), h = (60 + k * 110) * (n ? 0.8 : 1.3); if (P.tipo === 'cidade') { c.fillRect(x, y - h, L * 0.72, h + 4); if (n) { c.fillStyle = 'rgba(255,255,220,.6)'; for (let a = 0; a < 3; a++) for (let b = 14; b < h - 10; b += 24) c.fillRect(x + 14 + a * 32, y - h + b, 14, 11); c.fillStyle = P.longe; } }
        else { K.poli(c, [[x - 30, y + 3], [x + L * 0.5, y - h], [x + L + 30, y + 3]], P.longe); if (P.tipo === 'neve') { c.fillStyle = '#fff'; const m = 0.3, a = (L * 0.5 + 30) * m; c.beginPath(); c.moveTo(x + L * 0.5, y - h); c.lineTo(x + L * 0.5 + a, y - h * (1 - m)); c.lineTo(x + L * 0.5 - a, y - h * (1 - m)); c.fill(); c.fillStyle = P.longe; } }
      } c.globalAlpha = 1;
    }
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), deitado = W > H, s = (deitado ? W / 1150 : W / 640) * cam.z, cy = H * (deitado ? 0.7 : 0.62), P = PISTAS[pista], y0 = cy + cam.y * s; fundo(c, W, H, y0, s, P);
    c.save(); c.translate(W / 2, cy); c.scale(s, s); c.translate(-cam.x, cam.y); const x0 = cam.x - W / 2 / s - 60, x1 = cam.x + W / 2 / s + 60, fim = cam.y * -1 + H / s + 500;
    // o chão, com as rampas e os fossos
    c.fillStyle = P.chao; c.beginPath(); c.moveTo(x0, fim + 600); c.lineTo(x0, -Math.max(0, terra(x0))); const nos = [x0]; rampas.forEach(function (r) { const a = r.x + r.l; [r.x, a, a + 0.1, a + r.gap - 0.1, a + r.gap, a + r.gap + r.l * 1.3].forEach(function (x) { if (x > x0 && x < x1) nos.push(x); }); }); nos.push(x1); nos.forEach(function (x) { c.lineTo(x, -terra(x)); }); c.lineTo(x1, fim + 600); c.fill();
    c.strokeStyle = P.tipo === 'neve' ? '#8fb3d9' : '#374151'; c.lineWidth = 7; c.beginPath(); nos.forEach(function (x, i) { if (i) c.lineTo(x, -terra(x) + 3); else c.moveTo(x, -terra(x) + 3); }); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) if (terra(x) === 0 && terra(x + 60) === 0) c.fillRect(x, 24, 60, 7);
    rampas.forEach(function (r) {
      const a = r.x + r.l, b = a + r.gap; if (b + r.l * 1.3 < x0 || r.x > x1) return; for (let i = 0; i < 6; i++) { const k0 = i / 6, k1 = (i + 1) / 6; K.poli(c, [[r.x + r.l * k0, -r.h * k0], [r.x + r.l * k1, -r.h * k1], [r.x + r.l * k1, -r.h * k1 + 18], [r.x + r.l * k0, -r.h * k0 + 18]], i % 2 ? '#fff' : '#e63946'); }
      K.letra(c, r.mega ? '🚀 MEGA RAMPA' : 'RAMPA', r.x - 40, -110, r.mega ? 34 : 26, '#ffd60a');
      if (P.fundo === 'agua') { c.fillStyle = '#2f9fe0'; c.beginPath(); c.moveTo(a + 1, 420); for (let x = a + 1; x < b; x += 20) c.lineTo(x, 34 + Math.sin(x * 0.05 + t * 3) * 5); c.lineTo(b - 1, 420); c.fill(); K.emoji(c, r.mega ? '🐋' : '🐟', (a + b) / 2, 80 + Math.sin(t * 2) * 8, r.mega ? 90 : 46); }
      else { c.fillStyle = '#4b5563'; c.fillRect(a + 1, 44, r.gap - 2, 380); const n = Math.floor(r.gap / 130), l = r.gap / n; for (let i = 0; i < n; i++) { const x = a + i * l + 6; K.caixa(c, x, -42, l - 12, 78, 10, ['#ffbe0b', '#ff70a6', '#06d6a0', '#8ecae6'][i % 4], '#1f2937', 3); for (let j = 0; j < 3; j++) K.caixa(c, x + 9 + j * (l - 24) / 3, -32, (l - 48) / 3, 24, 4, '#e6fbff'); K.circ(c, x + 24, 38, 12, '#111'); K.circ(c, x + l - 36, 38, 12, '#111'); } }
    });
    setas.forEach(function (x) { for (let i = 0; i < 3; i++) { const k = x + i * 50 + (t * 60) % 50; K.poli(c, [[k, 6], [k + 24, 14], [k, 22], [k + 8, 14]], '#22e36b'); } });
    [[330, '🏁 PARTIDA'], [META, '🏁 META']].forEach(function (m) { c.fillStyle = '#374151'; c.fillRect(m[0] - 5, -230, 10, 230); for (let i = 0; i < 20; i++) { c.fillStyle = (i + (i / 10 | 0)) % 2 ? '#fff' : '#111'; c.fillRect(m[0] - 80 + (i % 10) * 16, -250 + (i / 10 | 0) * 16, 16, 16); } K.letra(c, m[1], m[0], -272, 28); });
    if (x0 < 200) { K.caixa(c, -780, -260, 900, 260, 10, '#cbd5e1', '#64748b', 4); c.fillStyle = '#94a3b8'; c.fillRect(-780, -260, 900, 40); K.letra(c, 'GARAGEM', -330, -238, 28); }
    moedas.forEach(function (m) { if (!m.ok && m.x > x0 && m.x < x1) K.circ(c, m.x, -m.y, 15, '#ffd60a', '#d9a400', 3); });
    if (fase === 'pe' || fase === 'entra') CARROS.forEach(function (q, i) { if (fase === 'entra' && i === qual) return; desenhaCarro(c, { i: i, x: q.x, y: 0, a: 0, vx: 0, turbo: 0, roda: 0 }, t); K.letra(c, q.nome, q.x, -112, 24, q.cor === '#ffb703' ? '#ffd166' : '#fff'); });
    rivais.forEach(function (r) { desenhaCarro(c, r, t, true); }); if (eu) { desenhaCarro(c, eu, t, fase !== 'entra' || t0 > 0.5); if (fase === 'corre') K.letra(c, 'TU', eu.x, -eu.y - 118, 20, '#ffd60a'); } if (fase === 'pe' || (fase === 'entra' && t0 < 0.5)) pessoa(c, pes.x, 0, 1.15, t, pes.anda, pes.dir);
    c.restore(); if (eu && eu.vx > 850 && fase === 'corre') { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = (i * 97 + 40) % (H * 0.7), x = W - ((t * 1900 + i * 211) % (W + 200)); c.beginPath(); c.moveTo(x, y + 60); c.lineTo(x + 90, y + 60); c.stroke(); } } K.pinta(c);
    const R = clamp(Math.min(W, H) * 0.105, 38, 58), by = H - sa.b - R - 18, dx = W - sa.r - R - 16, ex = sa.l + R + 14;
    if (fase === 'pe') { K.botao(c, 'esq', ex, by, R, '⬅️'); K.botao(c, 'dir', ex + R * 2.3, by, R, '➡️', { brilha: perto() < 0 }); if (perto() >= 0) K.botao(c, 'entra', dx - R * 0.4, by - R * 0.4, R * 1.35, '🚗', { brilha: true, nome: 'ENTRAR', cor: '#ffd166' }); }
    if (fase === 'corre' || fase === 'conta') {
      K.botao(c, 'esq', ex, by, R * 0.9, '🛑'); K.botao(c, 'gas', dx - R * 0.3, by - R * 0.3, R * 1.3, '⬆️', { cor: eu.fumo > 0 ? '#9ca3af' : eu.calor > 0.75 ? '#ff6b6b' : '#7ae582', brilha: eu.vx < 60 }); K.botao(c, 'turbo', dx - R * 2.9, by, R, '⚡', { cor: '#ffd166', brilha: eu.carga === undefined || eu.carga >= 1, apagado: eu.carga < 1 }); K.botao(c, 'volta', dx, by - R * 2.85, R, '🔄', { brilha: eu.ar && !eu.pir && !eu.balao, apagado: !eu.ar });
      const w = Math.min(W - 150, 330), x = sa.l + 14, y = sa.t + 18, pos = 1 + rivais.filter(function (r) { return r.x > eu.x; }).length; K.caixa(c, x, y, w, 44, 14, 'rgba(15,23,42,.62)'); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 14, y + 26, w - 28, 5); rampas.forEach(function (r) { K.poli(c, [[x + 14 + (w - 28) * r.x / META - 5, y + 26], [x + 14 + (w - 28) * r.x / META + 6, y + 26], [x + 14 + (w - 28) * r.x / META + 6, y + 16]], '#ff595e'); }); rivais.forEach(function (r) { K.emoji(c, r.nome, x + 14 + (w - 28) * clamp(r.x / META, 0, 1), y + 28, 17); }); K.circ(c, x + 14 + (w - 28) * clamp(eu.x / META, 0, 1), y + 28, 8, CARROS[qual].cor, '#fff', 3);
      K.caixa(c, x, y + 92, 130, 20, 10, 'rgba(15,23,42,.62)'); if (eu.calor > 0.02) K.caixa(c, x + 4, y + 96, 122 * Math.min(1, eu.calor), 12, 6, eu.calor > 0.75 ? '#ff3b3b' : eu.calor > 0.45 ? '#ffb703' : '#4ade80'); K.emoji(c, eu.fumo > 0 ? '🔥' : '🌡️', x + 146, y + 102, 20);
      K.letra(c, pos + '.º', x + 24, y + 66, 26, pos === 1 ? '#ffd60a' : '#fff'); K.letra(c, Math.round(eu.vx / 4) + ' km/h', x + 98, y + 66, 18); K.letra(c, '🪙 ' + D.moedas, x + 180, y + 66, 18); if (eu.ar && !eu.balao) K.letra(c, '📏 ' + Math.max(0, Math.round((eu.x - eu.sx) / 18)) + ' m', W / 2, H * 0.26, 34, '#ffd60a');
    }
    if (fase === 'conta') { const n = Math.ceil(conta - 0.6); if (n > 0 && n < 4) K.letra(c, String(n), W / 2, H * 0.32, 90, '#ffd60a'); }
    if (fase === 'fim') { c.fillStyle = 'rgba(15,20,50,.45)'; c.fillRect(0, 0, W, H); K.pinta(c); K.emoji(c, ['🏆', '🥈', '🥉', '🏅'][lugar - 1], W / 2, H * 0.28, Math.min(W, H) * 0.24); K.letra(c, lugar === 1 ? 'GANHASTE!' : lugar + '.º LUGAR!', W / 2, H * 0.46, 36, '#ffd60a', W - 30); K.letra(c, '📏 Maior salto: ' + maior + ' m', W / 2, H * 0.55, 22, '#fff', W - 30); K.letra(c, '🏆 ' + D.tacas + '   🪙 ' + D.moedas, W / 2, H * 0.62, 20); if (fimT > 2) K.botao(c, 'outra', W / 2, H * 0.78, 44, '🏎️', { brilha: true }); }
  };
  S.api = function () { return { fase: fase, eu: eu, pes: pes, rivais: rivais, D: D, rampas: rampas, lugar: lugar, maior: maior, META: META, DIF: DIF, entra: entra, garagem: garagem }; };
  G.scenes.rampa = S;
})();
