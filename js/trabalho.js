/* O TRABALHO DO OURO (ditado do Isaac por voz, 2026-12-24): "o meu trabalho vai ser de caça ao ouro.
   Vais pôr um colibri, uma bolsa de ouro e um falcão peregrino. E nós podemos abrir o trabalho e vai
   haver jogos." Um trabalho em cartolina que se abre; lá dentro há três desenhos e cada um é um jogo:
   o colibri bebe o néctar dourado das flores, a bolsa apanha o ouro que cai, e o falcão mergulha
   até às pegas, que devolvem as moedas. Ninguém se magoa e nunca se perde. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-trabalho-ouro';
  const K = G.kit('trabalho', { ok: 'fire' }, { ok: 0 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const JOGOS = [
    { id: 'colibri', nome: 'O COLIBRI', meta: 12, cor: '#8ee3b5', txt: 'Leva o colibri às flores para beber o néctar dourado!' },
    { id: 'bolsa', nome: 'A BOLSA DE OURO', meta: 20, cor: '#ffe08a', txt: 'Mexe a bolsa para apanhar o ouro! Foge das pedras!' },
    { id: 'falcao', nome: 'O FALCÃO PEREGRINO', meta: 10, cor: '#a8d8ff', txt: 'Toca nas pegas que levam ouro! O falcão fecha as asas e mergulha!' }
  ];
  let fase, abre, jogo, n, D, b, coisas, prox, fimT, u, tempo, dica;

  S.enter = function () { D = K.le(GUARDA, null); if (!D || !Array.isArray(D.feito)) D = { ouro: 0, feito: [0, 0, 0] }; K.reset(); fase = 'capa'; abre = 0; tempo = 0; K.banner('💼 O TRABALHO DO OURO', 2200); K.diz('Este é o trabalho do Isaac, sobre a caça ao ouro. Toca para abrir!', true); };
  S.exit = function () { };
  function comeca(i) {
    jogo = i; n = 0; fase = 'jogo'; prox = 0; fimT = 0; coisas = []; dica = 0; b = { x: G.W / 2, y: G.H * 0.45, vx: 0, dir: 1, st: 'voa', t: 0, tonto: 0 };
    if (i === 1) b.y = G.H * 0.8; if (i === 2) { b.x = G.W * 0.2; b.y = G.H * 0.2; b.mx = G.W / 2; b.my = G.H * 0.5; }
    if (i === 0) for (let k = 0; k < 6; k++) coisas.push({ fx: (k + 0.5) / 6, fy: 0.36 + (k % 3) * 0.13, nectar: 1, t: k, cor: K.CONF[k % 5] });
    if (i === 0) coisas.push({ abelha: true, x: 0, y: 0, t: 0 });
    K.sfx('pop'); K.banner(JOGOS[i].nome, 1800); K.diz(JOGOS[i].txt, true);
  }
  function ganha(x, y) {
    n++; D.ouro++; K.guarda(GUARDA, D); K.sfx('ping'); K.explode(x, y, 10, ['#ffd60a', '#fff3b0', '#ffb703'], 180);
    if (n >= JOGOS[jogo].meta && fase === 'jogo') {
      fase = 'fim'; fimT = 0; D.feito[jogo]++; K.guarda(GUARDA, D); G.addStars(3); K.sfx('tada'); K.chuva(80);
      const tudo = D.feito.every(function (q) { return q > 0; }); K.diz(tudo ? 'Muito bem! O trabalho está completo! Nota: cinco estrelas!' : 'Boa! Ganhaste um carimbo no trabalho!', true);
    }
  }
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; const W = G.W, H = G.H; u = Math.min(W, H) / 400;
    if (fase === 'capa') { if (K.tocou('abrir') || K.tocou('ok') || K.taps.length) { fase = 'aberto'; K.sfx('whoosh'); K.diz('O colibri, a bolsa de ouro e o falcão peregrino. Escolhe um jogo!', true); } K.acaba(); return; }
    if (fase === 'aberto') { abre = Math.min(1, abre + dt * 1.8); if (abre >= 1) for (let i = 0; i < 3; i++) if (K.tocou('j' + i) || K.tecla(String(i + 1))) { comeca(i); break; } K.acaba(); return; }
    if (fase === 'fim') { fimT += dt; if (fimT > 1.6 && (K.taps.length || K.tocou('volta') || K.tocou('ok'))) { fase = 'aberto'; K.sfx('door'); } K.acaba(); return; }
    if (K.tocou('volta')) { fase = 'aberto'; K.sfx('door'); K.acaba(); return; }
    b.tonto = Math.max(0, b.tonto - dt); const d = K.dedo('campo'), e = K.eixo('nada');
    if (jogo === 0) jogoColibri(dt, W, H, d, e); else if (jogo === 1) jogoBolsa(dt, W, H, d, e); else jogoFalcao(dt, W, H, d, e);
    K.acaba();
  };
  function segue(dt, d, e, W, H, v, soX) {      // vai atrás do dedo (ou das setas)
    const x0 = b.x; if (b.tonto <= 0) { if (d) { const k = 1 - Math.pow(0.002, dt); b.x = lerp(b.x, d.x, k); if (!soX) b.y = lerp(b.y, d.y - 40 * u, k); } b.x += e.x * v * dt; if (!soX) b.y += e.y * v * dt; }
    b.x = clamp(b.x, 30, W - 30); b.y = clamp(b.y, H * 0.17, H * 0.86); b.vx = (b.x - x0) / Math.max(dt, 0.001);
  }
  function flor(q, W, H) { return { x: q.fx * W + Math.sin(tempo + q.t) * 6, y: q.fy * H }; }
  function jogoColibri(dt, W, H, d, e) {
    segue(dt, d, e, W, H, 420 * u); let perto = null, dm = 58 * u;
    coisas.forEach(function (q) {
      if (q.abelha) {      // o abelhão distraído: só dá um encontrão
        q.t += dt * (0.55 + Math.min(3, D.feito[0]) * 0.12); q.x = W * (0.5 + 0.55 * Math.sin(q.t)); q.y = H * (0.45 + 0.24 * Math.sin(q.t * 1.7)); if (b.tonto <= 0 && Math.hypot(q.x - b.x, q.y - b.y) < 36 * u) { b.tonto = 0.8; K.sfx('boing'); K.diz('Bzz! Desculpa, estava distraído!'); } return;
      }
      if (q.nectar < 1) { q.nectar = Math.min(1, q.nectar + dt / 3.5); if (q.bebida) { if (q.nectar >= 1) q.bebida = false; } return; }
      const f = flor(q, W, H), l = Math.hypot(f.x - b.x, f.y - b.y); if (l < dm) { dm = l; perto = q; }
    });
    if (perto && b.tonto <= 0) { if (b.flor !== perto) { b.flor = perto; b.bebe = 0; } b.dir = flor(perto, W, H).x >= b.x ? 1 : -1; b.bebe += dt; if (b.bebe > 0.8) { const f = flor(perto, W, H); perto.nectar = 0; b.flor = null; b.bebe = 0; K.sfx('gulp'); ganha(f.x, f.y); if (n === 4) K.diz('Sabias que o colibri é o único pássaro que voa para trás?', true); } }
    else { b.flor = null; b.bebe = 0; if (Math.abs(b.vx) > 40) b.dir = b.vx > 0 ? 1 : -1; }
  }
  function jogoBolsa(dt, W, H, d, e) {
    segue(dt, d, e, W, H, 620 * u, true); b.y = H * 0.8; prox -= dt; const niv = Math.min(4, D.feito[1]);
    if (prox <= 0) { prox = rnd(0.45, 0.8) - niv * 0.05; const pedra = Math.random() < 0.2 + niv * 0.03; coisas.push({ x: rnd(36, W - 36), y: -30, v: (rnd(150, 230) + niv * 20) * u, a: 0, tipo: pedra ? '🪨' : K.esc(['🪙', '🪙', '✨', '👑']) }); }
    coisas = coisas.filter(function (q) {
      q.y += q.v * dt; q.a += dt * 2;
      if (Math.abs(q.x - b.x) < 50 * u && q.y > b.y - 50 * u && q.y < b.y + 20 * u) { if (q.tipo === '🪨') { K.sfx('kick'); b.tonto = 0.5; G.shake = 0.15; if (n > 0) { n--; K.part(b.x, b.y - 50 * u, { vx: rnd(-120, 120), vy: -260, g: 600, d: 1, r: 30, txt: '🪙' }); } K.diz('Ai, uma pedra! Caiu uma moeda.'); } else ganha(q.x, b.y - 40 * u); return false; }
      return q.y < H + 40;
    });
  }
  function jogoFalcao(dt, W, H, d, e) {
    prox -= dt; const niv = Math.min(4, D.feito[2]);
    if (prox <= 0 && coisas.filter(function (q) { return !q.amiga; }).length < 4) { prox = rnd(0.7, 1.3); const l = Math.random() < 0.5 ? 1 : -1; coisas.push({ x: l > 0 ? -40 : W + 40, y0: rnd(0.4, 0.78) * H, y: 0, v: l * (rnd(60, 95) + niv * 12) * u, t: rnd(0, 6) }); }
    coisas = coisas.filter(function (q) { q.t += dt; if (q.amiga) { q.at += dt; q.x += (b.x - 50 * u - q.x) * dt * 2; q.y += (b.y - 30 * u - q.y) * dt * 2; return q.at < 2; } q.x += q.v * dt; q.y = q.y0 + Math.sin(q.t * 2) * 16 * u; return q.x > -80 && q.x < W + 80; });
    b.mx = clamp(b.mx + e.x * 500 * u * dt, 20, W - 20); b.my = clamp(b.my + e.y * 500 * u * dt, H * 0.3, H * 0.85);
    if (b.st === 'voa') {
      b.t += dt; b.x = lerp(b.x, W * (0.5 + 0.34 * Math.sin(b.t * 0.8)), Math.min(1, dt * 3)); b.y = lerp(b.y, H * 0.22, Math.min(1, dt * 4)); b.dir = Math.cos(b.t * 0.8) >= 0 ? 1 : -1;
      const tocou = K.tocou('campo') && d ? { x: d.x, y: d.y } : K.tocou('ok') ? { x: b.mx, y: b.my } : null;
      if (tocou) { let m = null, dm = 90 * u; coisas.forEach(function (q) { const l = Math.hypot(q.x - tocou.x, q.y - tocou.y); if (!q.amiga && l < dm) { dm = l; m = q; } }); b.st = 'mergulha'; b.presa = m; b.ax = tocou.x; b.ay = tocou.y; b.t2 = 0; K.sfx('whoosh'); }
    } else {
      const ax = b.presa ? b.presa.x : b.ax, ay = b.presa ? b.presa.y : b.ay, l = Math.hypot(ax - b.x, ay - b.y), v = 1150 * u * dt; b.t2 += dt; b.dir = ax >= b.x ? 1 : -1; b.ang = Math.atan2(ay - b.y, Math.abs(ax - b.x));
      if (l <= v + 14 * u || b.t2 > 1.5) { if (b.presa) { b.presa.amiga = true; b.presa.at = 0; K.sfx('piui'); ganha(b.presa.x, b.presa.y); K.diz('Toma o ouro! Queres ser meu amigo?'); } b.st = 'voa'; b.presa = null; } else { b.x += (ax - b.x) / l * v; b.y += (ay - b.y) / l * v; }
    }
  }

  /* ---------- desenhos ---------- */
  function colibri(c, x, y, s, dir, t, bebe) {
    c.save(); c.translate(x, y + Math.sin(t * 5) * 3 * s); c.scale(dir * s, s); const w = Math.sin(t * 60);
    c.fillStyle = 'rgba(190,240,255,.65)'; c.beginPath(); c.ellipse(-8, -16 - w * 5, 9, 25, -0.5 + w * 0.5, 0, TAU); c.fill();
    K.poli(c, [[-16, 6], [-42, 20], [-34, 24], [-40, 32], [-10, 14]], '#0b7a53'); c.fillStyle = '#12b886'; c.beginPath(); c.ellipse(-2, 4, 21, 13, -0.45, 0, TAU); c.fill(); c.fillStyle = '#e9fff5'; c.beginPath(); c.ellipse(2, 9, 13, 7, -0.45, 0, TAU); c.fill();
    K.circ(c, 15, -9, 11, '#0ca678'); c.fillStyle = '#e63987'; c.beginPath(); c.arc(16, -5, 9, 0.2, 2.4); c.fill(); K.circ(c, 18, -12, 2.8, '#111'); K.circ(c, 19, -13, 1, '#fff'); c.strokeStyle = '#222'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(25, -9); c.lineTo(48 + (bebe ? 6 : 0), -7); c.stroke();
    c.fillStyle = 'rgba(220,250,255,.75)'; c.beginPath(); c.ellipse(-3, -14 + w * 5, 9, 26, 0.4 - w * 0.5, 0, TAU); c.fill(); c.restore();
  }
  function bolsa(c, x, y, s, cheia) {
    c.save(); c.translate(x, y); c.scale(s, s); if (cheia > 0) for (let i = 0; i < 5; i++) K.circ(c, -24 + i * 12, -40 - (i % 2) * 7 * cheia, 10, '#ffd60a', '#d9a400', 2);
    c.fillStyle = '#a4703a'; c.beginPath(); c.moveTo(-32, -36); c.bezierCurveTo(-62, 0, -52, 36, 0, 36); c.bezierCurveTo(52, 36, 62, 0, 32, -36); c.closePath(); c.fill(); c.strokeStyle = '#6f4518'; c.lineWidth = 3; c.stroke(); K.caixa(c, -36, -42, 72, 11, 5, '#c68b4f', '#6f4518', 2);
    K.circ(c, 0, 4, 15, '#ffd60a', '#d9a400', 3); K.circ(c, -7, 1, 2.4, '#5b3a00'); K.circ(c, 7, 1, 2.4, '#5b3a00'); c.strokeStyle = '#5b3a00'; c.lineWidth = 2; c.beginPath(); c.arc(0, 5, 6, 0.3, Math.PI - 0.3); c.stroke(); c.restore();
  }
  function falcao(c, x, y, s, dir, t, mergulha, ang) {
    c.save(); c.translate(x, y); c.scale(dir * s, s); if (mergulha) c.rotate(ang || 0.8); const w = mergulha ? 0 : Math.sin(t * 6) * 16;
    if (!mergulha) K.poli(c, [[6, -4], [-10, -36 - w], [-34, -46 - w], [-14, 0]], '#33415c'); K.poli(c, [[-20, -5], [-50, -8], [-52, 4], [-20, 7]], '#4a5a78', '#26324a', 1.5); c.fillStyle = '#f3efe4'; c.beginPath(); c.ellipse(0, 1, 28, mergulha ? 9 : 12, 0, 0, TAU); c.fill(); c.strokeStyle = '#6b7280'; c.lineWidth = 1.5; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 8, 3); c.lineTo(i * 8 + 3, 9); c.stroke(); }
    c.fillStyle = '#3d4d6b'; c.beginPath(); c.ellipse(-3, -5, 27, 7, 0, 0, TAU); c.fill(); K.circ(c, 26, -5, 11, '#26324a'); K.poli(c, [[23, 0], [31, -1], [29, 9], [23, 6]], '#f3efe4'); K.poli(c, [[35, -8], [45, -2], [35, 1]], '#f4b400'); K.circ(c, 29, -8, 3.4, '#f4b400'); K.circ(c, 29.5, -8, 2, '#111');
    if (mergulha) { K.poli(c, [[16, -6], [-44, -9], [-14, 5]], '#33415c'); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; [-14, 0, 14].forEach(function (k) { c.beginPath(); c.moveTo(-58, k); c.lineTo(-100, k); c.stroke(); }); } else K.poli(c, [[12, -4], [-6, -30 + w * 2], [-34, -38 + w * 2.4], [-14, 2]], '#4a5a78', '#26324a', 1.5); c.restore();
  }
  function pega(c, q, t) {
    c.save(); c.translate(q.x, q.y); c.scale((q.v > 0 ? 1 : -1) * u, u); const w = Math.sin(t * 12 + q.t) * 14; K.poli(c, [[-14, 0], [-50, -4], [-50, 5], [-14, 6]], '#1d3557'); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 4, 19, 11, 0, 0, TAU); c.fill(); K.circ(c, 17, -5, 11, '#14181f'); K.poli(c, [[26, -7], [37, -3], [26, 0]], '#333'); K.circ(c, 20, -8, 3, '#fff'); K.circ(c, 21, -8, 1.6, '#111'); K.poli(c, [[8, 0], [-4, -26 + w], [-24, -28 + w], [-12, 3]], '#14181f'); if (q.amiga) K.emoji(c, '❤️', 0, -36, 24); else { K.circ(c, 4, 22, 11, '#ffd60a', '#d9a400', 3); } c.restore();
  }
  function cartolina(c, W, H, sa) {
    c.fillStyle = '#c89b6d'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,50,20,.16)'; c.lineWidth = 3; for (let y = 20; y < H; y += 46) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + 12, W * 0.6, y - 12, W, y + 4); c.stroke(); }
    return { x: sa.l + 14, y: sa.t + 74, w: W - sa.l - sa.r - 28, h: H - sa.t - sa.b - 92 };
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(); u = Math.min(W, H) / 400;
    if (fase === 'capa' || fase === 'aberto') {
      const q = cartolina(c, W, H, sa), deitado = W > H, cx = q.x + q.w / 2;
      K.caixa(c, q.x, q.y, q.w, q.h, 14, '#fff8e1', '#e0b84c', 5);
      const tH = deitado ? 44 : 58; K.letra(c, 'O TRABALHO DO OURO', cx, q.y + tH * 0.55, 26, '#ffd166', q.w - 150); K.letra(c, '🪙 ' + D.ouro, q.x + q.w - 12, q.y + tH * 0.55, 20, '#fff', 70, 'right');
      JOGOS.forEach(function (j, i) {
        const m = 10, w = deitado ? (q.w - m * 4) / 3 : q.w - m * 2, h = deitado ? q.h - tH - m : (q.h - tH - m * 3) / 3, x = deitado ? q.x + m + i * (w + m) : q.x + m, y = deitado ? q.y + tH : q.y + tH + i * (h + m), s = Math.min(w, h) / 130;
        K.caixa(c, x, y, w, h, 16, j.cor, '#fff', 4); if (fase === 'aberto' && abre >= 1) K.zona('j' + i, x, y, w, h); const mx = x + w / 2, my = y + h * 0.42;
        if (i === 0) { K.emoji(c, '🌺', mx + 52 * s, my + 4 * s, 40 * s); colibri(c, mx - 14 * s, my, s, 1, t); } else if (i === 1) bolsa(c, mx, my + 4 * s, s * 0.95, 1); else falcao(c, mx, my, s * 1.15, 1, t);
        K.letra(c, j.nome, mx, y + h - 20, 20, '#fff', w - 16); if (D.feito[i]) { K.emoji(c, '🏅', x + w - 28, y + 28, 34); if (D.feito[i] > 1) K.letra(c, '×' + D.feito[i], x + w - 28, y + 54, 14); }
      });
      if (abre < 1) {      // a capa vira-se para a esquerda, como um livro
        const k = Math.cos(abre * Math.PI / 2); c.save(); c.translate(q.x, 0); c.scale(k, 1); K.caixa(c, 0, q.y, q.w, q.h, 14, '#f4b400', '#b57f00', 6); K.caixa(c, 16, q.y + 16, q.w - 32, q.h - 32, 10, '#ffd34d'); const s = Math.min(q.w, q.h) / 330, my = q.y + q.h * 0.52;
        K.letra(c, 'O TRABALHO', q.w / 2, q.y + q.h * 0.16, 34, '#fff', q.w - 60); K.letra(c, 'DO OURO', q.w / 2, q.y + q.h * 0.16 + 40, 34, '#fff', q.w - 60); bolsa(c, q.w / 2, my, s * 1.3, 1); colibri(c, q.w / 2 - 105 * s, my - 40 * s, s * 1.1, 1, t); falcao(c, q.w / 2 + 105 * s, my - 40 * s, s * 0.95, -1, t);
        K.letra(c, 'feito pelo Isaac', q.w / 2, q.y + q.h * 0.76, 22, '#fff', q.w - 60); if (fase === 'capa') { K.emoji(c, '👆', q.w / 2, q.y + q.h * 0.87 + Math.sin(t * 5) * 6, 40); } c.restore(); if (fase === 'capa') K.zona('abrir', q.x, q.y, q.w, q.h);
      }
      K.pinta(c); return;
    }
    const g = c.createLinearGradient(0, 0, 0, H); [['#8fe3ff', '#e9fff0'], ['#5b3f8f', '#f7a072'], ['#3d9be9', '#dff4ff']][jogo].forEach(function (k, i) { g.addColorStop(i, k); }); c.fillStyle = g; c.fillRect(0, 0, W, H); K.zona('campo', 0, 0, W, H);
    if (jogo === 0) {
      c.fillStyle = '#5fb56a'; c.fillRect(0, H * 0.86, W, H); coisas.forEach(function (q) {
        if (q.abelha) return; const f = flor(q, W, H), r = 17 * u, cheio = q.nectar >= 1; c.strokeStyle = '#2f8f57'; c.lineWidth = 6 * u; c.beginPath(); c.moveTo(q.fx * W, H * 0.9); c.quadraticCurveTo(q.fx * W + 14, (f.y + H) / 2, f.x, f.y); c.stroke();
        for (let i = 0; i < 6; i++) K.circ(c, f.x + Math.cos(i / 6 * TAU) * r, f.y + Math.sin(i / 6 * TAU) * r, r * 0.72, q.cor, 'rgba(0,0,0,.12)', 1.5); K.circ(c, f.x, f.y, r * 0.75, cheio ? '#ffd60a' : '#8d6e63', '#b57f00', 2); if (cheio) K.emoji(c, '✨', f.x + r, f.y - r + Math.sin(t * 4 + q.t) * 3, 20 * u);
      });
      const a = coisas.find(function (q) { return q.abelha; }); K.emoji(c, '🐝', a.x, a.y, 40 * u); colibri(c, b.x, b.y, u * 1.25, b.dir, t, b.flor); if (b.flor) { c.strokeStyle = '#ffd60a'; c.lineWidth = 6; c.beginPath(); c.arc(b.x, b.y, 46 * u, -Math.PI / 2, -Math.PI / 2 + b.bebe / 0.8 * TAU); c.stroke(); } if (b.tonto) K.emoji(c, '💫', b.x, b.y - 40 * u, 28 * u);
    } else if (jogo === 1) {
      K.poli(c, [[0, H * 0.72], [W * 0.25, H * 0.5], [W * 0.5, H * 0.7], [W * 0.78, H * 0.46], [W, H * 0.68], [W, H], [0, H]], '#6b4a7e'); c.fillStyle = '#e9b872'; c.fillRect(0, H * 0.87, W, H); coisas.forEach(function (q) { c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(q.a) * 0.4); K.emoji(c, q.tipo, 0, 0, 40 * u); c.restore(); }); bolsa(c, b.x, b.y, u * 1.05, n / 20); if (b.tonto) K.emoji(c, '💫', b.x, b.y - 66 * u, 28 * u);
    } else {
      for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.3 + t * 0.015) % 1.2 - 0.1) * W, H * (0.2 + i * 0.12), 32, 0.8); K.poli(c, [[0, H * 0.9], [W * 0.3, H * 0.8], [W * 0.6, H * 0.9], [W, H * 0.78], [W, H], [0, H]], '#5fb56a'); coisas.forEach(function (q) { pega(c, q, t); }); falcao(c, b.x, b.y, u * 1.2, b.dir, t, b.st === 'mergulha', b.ang);
      if (G.input.isHeld('left') || G.input.isHeld('right') || G.input.isHeld('up') || G.input.isHeld('down')) b.mira = 3; if ((b.mira = (b.mira || 0) - 1 / 60) > 0) { c.strokeStyle = '#ff4d6d'; c.lineWidth = 4; c.beginPath(); c.arc(b.mx, b.my, 24, 0, TAU); c.stroke(); }
    }
    K.pinta(c); K.caixa(c, sa.l + 10, sa.t + 12, 128, 44, 14, 'rgba(15,23,42,.62)'); K.emoji(c, '🪙', sa.l + 34, sa.t + 35, 26); K.letra(c, n + ' / ' + JOGOS[jogo].meta, sa.l + 54, sa.t + 35, 20, '#fff', 78, 'left'); if (fase === 'jogo') K.botao(c, 'volta', sa.l + 36, sa.t + 88, 24, '📖');
    if (fase === 'fim') { c.fillStyle = 'rgba(20,20,50,.55)'; c.fillRect(0, 0, W, H); K.pinta(c); const tudo = D.feito.every(function (q) { return q > 0; }); K.emoji(c, tudo ? '🏆' : '🏅', W / 2, H * 0.36, Math.min(W, H) * 0.3); K.letra(c, tudo ? 'TRABALHO COMPLETO!' : 'GANHASTE UM CARIMBO!', W / 2, H * 0.57, 30, '#ffd166', W - 30); if (tudo) K.emoji(c, '⭐⭐⭐⭐⭐', W / 2, H * 0.64, 28); if (fimT > 1.6) K.botao(c, 'volta', W / 2, H * 0.78, 42, '📖', { brilha: true }); }
  };
  S.api = function () { return { fase: fase, n: n, b: b, coisas: coisas, D: D, jogo: jogo, abre: abre, comeca: comeca, flor: flor }; };
  G.scenes.trabalho = S;
})();
