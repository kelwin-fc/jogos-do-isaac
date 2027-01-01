/* A CORRIDA DAS BOLAS (o Isaac, 2027-01-01: "corrida normal das bolas. Podem ter rampas e nós clicamos no botão e as bolas vão disparar-se").
   Vista de lado: segura-se o botão, larga-se no verde e as bolas disparam pelo tubo. Descem rampas, saltam buracos e dão voltas em loopings.
   Turbo (três, e apanham-se mais) e salto (mais alto na ponta das rampas). Quem cai num buraco volta por um tubo de ar. Sem armas: só corrida. Sem caixas no caminho (o Isaac mandou tirá-las a 2027-01-01). */
(function () {
  const U = G.aventura.U, TAU = Math.PI * 2, DX = 12, R = 20;
  const TERRAS = [
    { nome: 'O QUINTAL', ic: '🌻', cor: '#4ade80', ceu: ['#5fb4ea', '#d8f2fb'], pista: '#e8b04a', monte: '#7fc08a', L: 19000, ia: 0.86 },
    { nome: 'A PRAIA', ic: '🏖️', cor: '#38bdf8', ceu: ['#38a8e0', '#ffe9b8'], pista: '#f0785a', monte: '#5ac0c8', L: 23000, ia: 0.91 },
    { nome: 'O GELO', ic: '🧊', cor: '#93c5fd', ceu: ['#6a8fc8', '#eaf4ff'], pista: '#6ab8f0', monte: '#b8d0ea', L: 27000, ia: 0.94 },
    { nome: 'A FÁBRICA', ic: '🏭', cor: '#fb923c', ceu: ['#4a4a6a', '#d89a7a'], pista: '#9aa3b2', monte: '#5a5a78', L: 30000, ia: 0.965 },
    { nome: 'A LUA', ic: '🌕', cor: '#c4b5fd', ceu: ['#070a22', '#2a2a5e'], pista: '#b8a8f0', monte: '#3a3a6a', L: 34000, ia: 0.99, noite: true, g: 0.72 }];
  const BOLAS = [['VERMELHA', '#ef4444'], ['AZUL', '#3b82f6'], ['AMARELA', '#facc15'], ['VERDE', '#22c55e'], ['ROXA', '#a855f7'], ['LARANJA', '#fb923c'], ['ROSA', '#f472b6']];
  let hs, loops, coisas, bolas, eu, est, forca, sent, tcorr, fimL, chegou, bandas;
  function hz(i, j) { return U.hz(i, j); }
  // a pista: troços com a mesma altura nas pontas; null = buraco
  function pista(A) {
    const T = A.T; hs = []; loops = []; coisas = []; bandas = []; let h = 0, i = 0; const s = A.n * 17 + 3, n = Math.floor(T.L / DX), poe = function (v) { hs.push(v); if (v != null) h = v; };
    const rampa = function (c, d) { const m = Math.round(c / DX), h0 = h; for (let k = 1; k <= m; k++) { const u = k / m; poe(h0 + d * u * u * (3 - 2 * u)); } };
    rampa(420, 0); rampa(620, 330); let ant = -1;
    while (hs.length < n) {
      i++; let q = Math.floor(hz(i, s) * 6); if (q === ant) q = (q + 1) % 6; ant = q; const x = hs.length * DX;
      if (q === 0) { rampa(700, 230 + hz(i, s + 1) * 120); coisas.push({ k: 'turbo', x: x + 760 }); rampa(240, 0); }
      else if (q === 1) { rampa(420, 190); rampa(170, 0); const h1 = h, m = 22; for (let k = 1; k <= m; k++) poe(h1 - 105 * Math.pow(k / m, 1.7)); coisas.push({ k: 'lábio', x: hs.length * DX }); const b = Math.round((230 + A.n * 28 + hz(i, s + 2) * 70) / DX); for (let k = 0; k < b; k++) hs.push(null); h = h1 + 40; poe(h); rampa(420, 150); }
      else if (q === 2) { rampa(520, 270); rampa(260, 0); loops.push({ x: hs.length * DX, r: 120 + hz(i, s + 3) * 30, y: h }); rampa(340, 0); }
      else if (q === 3) { for (let k = 0; k < 3; k++) { rampa(200, 86); rampa(190, -52); } rampa(300, 70); coisas.push({ k: 'raio', x: x + 390 }, { k: 'raio', x: x + 780 }); }
      else if (q === 4) { rampa(420, 180); const xb = hs.length * DX; coisas.push({ k: 'raio', x: xb + 260 }); rampa(620, 0); }
      else { rampa(380, 200); const xb = hs.length * DX; coisas.push({ k: 'lama', x: xb + 100, w: 170 }, { k: 'raio', x: xb + 190, y: -120 }); rampa(430, 0); }
    }
    fimL = hs.length * DX; rampa(1500, 40);
  }
  function alt(x) { const i = x / DX, a = Math.floor(i), p0 = hs[a], p1 = hs[a + 1]; if (a < 0) return hs[0] || 0; if (p0 == null || p1 == null) return null; return p0 + (p1 - p0) * (i - a); }
  function monta(A) { pista(A); const D = A.D; if (D.bola == null) D.bola = 0; bolas = []; const l = BOLAS.map(function (q, i) { return i; }).filter(function (i) { return i !== D.bola; }); for (let i = 0; i < 6; i++) { const e = i === 5; bolas.push({ b: e ? D.bola : l[i], eu: e, x: 130 - i * 9, y: -R, vx: 0, vy: 0, a: 0, t3: 3, ar: false, ia: A.T.ia * rndi(i) * (1 - Math.min(5, perdidas) * 0.02), lo: null, tb: 0, volta: 0, fim: 0, prox: rnd(3, 6), usado: {} }); } eu = bolas[5]; est = 'espera'; forca = 0; sent = 1; tcorr = 0; chegou = 0; A.cam.x = 200; A.cam.y = 60; }
  let perdidas = 0;   // cada corrida perdida deixa as outras um bocadinho mais lentas
  function rndi(i) { return 0.93 + i * 0.028 + Math.random() * 0.03; }
  const A = G.aventura({ cena: 'corridabolas', titulo: 'A CORRIDA DAS BOLAS', convite: 'A corrida das bolas! Escolhe a tua bola!', terras: TERRAS, vidas: 3, stick: false, monta: monta, passo: passo, pinta: pinta, menu: menu, passoMenu: function (A) { for (let i = 0; i < 7; i++) if (K.tocou('b' + i)) { A.D.bola = i; K.sfx('pop'); K.diz('Bola ' + BOLAS[i][0].toLowerCase() + '!', true); monta(A); } }, sobre: sobre,
    botoes: function () { if (est === 'espera') return [{ id: 'a', ic: '🚀', cor: '#fca5a5', nome: 'SEGURA!', brilha: true, r: 1.15 }]; if (est === 'fim') return [{ id: 'a', ic: '🔁', cor: '#22c55e', nome: 'OUTRA VEZ', brilha: true }]; return [{ id: 'a', ic: '⚡', cor: '#fde047', nome: 'TURBO ' + eu.t3, apagado: !eu.t3 }, { id: 'b', ic: '⬆️', cor: '#7dd3fc', nome: 'SALTAR', p: [K.sa.l + (A.raio || 60) + 18, G.H - K.sa.b - (A.raio || 60) - 20], r: 0.95 }]; } }), K = A.K, clamp = K.clamp, rnd = K.rnd;
  function menu(A, c, W, H, sa, d) { const r = d ? 17 : 19, y = d ? H * 0.66 : H * 0.65; K.letra(c, 'A TUA BOLA', W / 2, y - r - 18, 16, '#fff'); BOLAS.forEach(function (q, i) { const x = W / 2 + (i - 3) * r * 2.55; K.zona('b' + i, x - r * 1.25, y - r * 1.4, r * 2.5, r * 2.8); if (A.D.bola === i) K.circ(c, x, y, r + 6, '#ffd166'); bola(c, x, y, r, q[1], 0.5); }); }
  function turbo(b) { b.tb = 0.55; b.vx += 250; if (b.eu) { K.sfx('whoosh'); A.treme = 5; } }
  function salta(b) { if (b.ar || b.lo) return; const pt = coisas.some(function (q) { return q.k === 'lábio' && q.x - b.x > -10 && q.x - b.x < 130; }); b.vy = Math.min(b.vy, 0) - (pt ? 520 : 400); b.y -= 4; b.ar = true; if (b.eu) { K.sfx(pt ? 'whee' : 'hop'); if (pt) A.letra(b.x, b.y - 50, 'SUPER SALTO!'); } }

  function passo(A, dt) {
    if (est === 'espera') {
      A.aviso('s', 'Segura no botão e larga quando estiver no verde!'); if (K.segura('a') || K.tocou('a')) { S.car = true; forca += sent * dt * (0.95 + A.n * 0.1); if (forca > 1) { forca = 1; sent = -1; } if (forca < 0) { forca = 0; sent = 1; } }
      else if (S.car) { S.car = false; est = 'corre'; const per = Math.abs(forca - 0.85), q = per < 0.06 ? 1.12 : 1 - per * 0.75; eu.vx = 760 * q; bolas.forEach(function (b) { if (!b.eu) b.vx = 760 * rnd(0.8, 1.02) * b.ia; }); K.sfx('canhao'); A.treme = 14; A.bum(240, -30, 24); if (per < 0.06) { K.diz('Disparo perfeito!', true); A.letra(300, -90, 'PERFEITO!'); } else K.diz('Disparou!', true); }
      A.obj = '🏁 ' + A.T.nome; A.vista(520, 470); A.segue(300, 30, dt, 4); return;
    }
    if (est === 'fim') { S.ff += dt; if (K.tocou('a')) { A.recomeca(); return; } }
    tcorr += dt; const gr = 1500 * (A.T.g || 1);
    if (est === 'corre') { if (K.tocou('a') && eu.t3 > 0 && !eu.volta) { eu.t3--; turbo(eu); } if (K.tocou('b')) salta(eu); }
    for (const b of bolas) {
      if (b.fim) { b.vx *= Math.pow(0.35, dt); } b.tb = Math.max(0, b.tb - dt); if (b.volta > 0) { b.volta -= dt; if (b.volta <= 0) { b.x = b.vx0; b.y = alt(b.x) - 190; b.vy = 0; b.vx = 300; b.ar = true; if (b.eu) K.sfx('pop'); } continue; }
      if (b.lo) { const l = b.lo, v = Math.max(320, b.vx); b.la += v / (l.r - R) * dt; b.a += v / R * dt; b.x = l.x + Math.sin(b.la) * (l.r - R); b.y = l.y - l.r + Math.cos(b.la) * (l.r - R); if (b.la > TAU) { b.lo = null; b.x = l.x + 4; b.y = l.y - R; b.vx = v * 0.97 + 30; b.vy = 0; } continue; }
      if (!b.eu && !b.fim) { b.prox -= dt; if (b.prox < 0) { b.prox = rnd(4.4, 7.5) / b.ia; turbo(b); } const l = coisas.some(function (q) { return q.k === 'lábio' && q.x - b.x > 20 && q.x - b.x < 75; }); if (l && !b.sj) { b.sj = 1; if (Math.random() < 0.86 * b.ia) salta(b); } if (!l) b.sj = 0; }
      const vm = (b.eu ? 1 : b.ia) * (A.n === 2 ? 900 : 860) + (b.tb > 0 ? 260 : 0), x0 = b.x; const h = alt(b.x);
      if (!b.ar) { const h2 = alt(b.x + 6), sl = h != null && h2 != null ? (h2 - h) / 6 : 0; b.vx += (sl * gr * 0.62 + (b.vx < 430 ? 330 : 0)) * dt; b.vx *= Math.pow(b.vx > vm ? 0.45 : A.n === 2 ? 0.955 : 0.93, dt); b.vx = Math.max(90, b.vx); b.x += b.vx * dt; const hn = alt(b.x); if (hn == null) { b.ar = true; } else { const vy = (hn - (h == null ? hn : h)) / dt; if (vy > b.vy + gr * dt * 2.4 && b.vy <= vy - 120) { b.ar = true; b.y += b.vy * dt; } else { b.y = hn - R; b.vy = vy; } } }
      else { b.vy += gr * dt; b.x += b.vx * dt; b.y += b.vy * dt; const hn = alt(b.x); if (hn != null && b.y >= hn - R) { if (b.y - (hn - R) > 70 && b.vy < 900 && alt(x0) == null) { b.x = x0; b.vx = 0; } else { const sl = ((alt(b.x + 6) || hn) - hn) / 6, imp = b.vy - sl * b.vx; b.y = hn - R; b.ar = false; b.vx += sl > 0 ? Math.min(150, imp * 0.16) : -Math.min(120, imp * 0.1); b.vy = sl * b.vx; if (b.eu && imp > 420) { K.sfx('boing'); A.treme = 6; A.bum(b.x, hn, 8, ['#fff', A.T.pista]); } } } if (b.y > 170 + (S.fundo = ultima(b.x))) { b.volta = 0.9; b.vx0 = proxima(b.x); if (b.eu) { K.sfx('uuu'); A.diga('🕳️ Caíste! Salta na ponta da rampa!'); } } }
      b.a += b.vx / R * dt; for (const l of loops) if (!b.ar && x0 < l.x && b.x >= l.x && Math.abs(b.y + R - l.y) < 30) { if (b.vx > 400) { b.lo = l; b.la = 0; if (b.eu) K.sfx('whee'); } else b.vx = Math.max(b.vx, 380); }
      coisas.forEach(function (q, i) { if (b.usado[i] || b.x < q.x - 26 || b.x > q.x + (q.w || 0) + 30) return; const hq = alt(q.x) || 0; if (q.k === 'turbo' && !b.ar) { b.usado[i] = 1; b.vx += 210; b.tb = 0.4; if (b.eu) K.sfx('whoosh'); } else if (q.k === 'raio' && b.eu && Math.abs(b.y - (hq - 58 + (q.y || 0) * 0.5)) < 52) { b.usado[i] = 1; b.t3 = Math.min(5, b.t3 + 1); A.estrela(1); K.sfx('star'); A.letra(b.x, b.y - 40, '+⚡'); } else if (q.k === 'lama' && !b.ar && b.x > q.x && b.x < q.x + q.w) { b.vx *= Math.pow(0.32, dt); if (b.eu && Math.random() < dt * 20) A.solta(b.x, hq, { vx: -80, vy: -120, g: 500, r: 6, cor: '#7a5230' }); } });
      if (!b.fim && b.x > fimL) { chegou++; b.fim = chegou; if (b.eu) { chega(A); } }
      if (b.eu && b.tb > 0) A.solta(b.x - 16, b.y, { vx: -120, r: 11, cor: K.esc(['#ffd23f', '#ff8a3a', '#fff']), d: 0.3 });
    }
    // encostões entre bolas
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = bolas[i], b = bolas[j], d = Math.abs(a.x - b.x); if (d < R * 1.7 && Math.abs(a.y - b.y) < R * 1.6 && !a.lo && !b.lo && !a.volta && !b.volta && tcorr > 1.4) { const f = a.x > b.x ? a : b, t = f === a ? b : a, dv = t.vx - f.vx; if (dv > 0) { f.vx += dv * 0.6; t.vx -= dv * 0.5; if (f.eu || t.eu) K.sfx('clic'); } } }
    const lug = 1 + bolas.filter(function (b) { return !b.eu && (b.fim && (!eu.fim || b.fim < eu.fim) || !b.fim && !eu.fim && b.x > eu.x); }).length; S.lug = eu.fim || lug; A.obj = '🏁 ' + S.lug + '.º    ⏱️ ' + tcorr.toFixed(1); A.vista(540, 470); A.segue(eu.x + clamp(eu.vx * 0.22, 60, 230) / (A.deit() ? 1 : 2), eu.y - 20, dt, 9);
  }
  function ultima(x) { let i = Math.floor(x / DX); while (i > 0 && hs[i] == null) i--; return hs[i] || 0; }
  function proxima(x) { let i = Math.floor(x / DX); while (i < hs.length && hs[i] == null) i++; return (i + 5) * DX; }
  function chega(A) { S.ff = 0; if (eu.fim <= 1) { perdidas = 0; A.estrela(5); A.ganha('🏆 GANHASTE A CORRIDA!', 'Primeiro lugar! Que bola tão rápida!'); return; } perdidas++; est = 'fim'; K.sfx('melt'); K.diz('Ficaste em ' + ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto'][eu.fim] + '! Vamos outra vez?', true); }
  const S = A.S;

  /* ---------------- desenhar ---------------- */
  function bola(c, x, y, r, cor, a) { c.save(); c.translate(x, y); const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, K.tom(cor, 1.6)); g.addColorStop(0.45, cor); g.addColorStop(1, K.tom(cor, 0.5)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.save(); c.clip(); c.rotate(a); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * 0.2; c.beginPath(); c.arc(r * 0.9, 0, r * 0.95, 0, TAU); c.moveTo(0, 0); c.arc(-r * 0.9, 0, r * 0.95, 0, TAU); c.stroke(); c.restore(); K.circ(c, -r * 0.35, -r * 0.42, r * 0.2, 'rgba(255,255,255,.85)'); c.restore(); }
  function pinta(A, c, t, W, H) {
    if (A.fase === 'menu') { A.vista(520, 470); A.cam.x = 300; A.cam.y = 30; } const T = A.T, k = A.cam.k, dx = A.cam.x * k; U.ceu(c, W, H, T.ceu, T.noite, t); if (T.noite) { K.circ(c, W * 0.78, H * 0.2, 44, '#4a8ad8'); K.circ(c, W * 0.77, H * 0.18, 17, '#5ac07a'); } else U.nuvens(c, W, H * 0.12, dx * 0.12, t); U.montes(c, W, H, H * 0.72, H * 0.3, dx * 0.1, T.monte, A.n); U.montes(c, W, H, H * 0.86, H * 0.24, dx * 0.24, K.tom(T.monte, 0.8), A.n + 5);
    A.mundo(c, function (c) {
      const x0 = Math.max(-10 * DX, A.cam.x - W / k), x1 = A.cam.x + W / k, i0 = Math.max(0, Math.floor(x0 / DX)), i1 = Math.min(hs.length - 1, Math.ceil(x1 / DX)), yb = A.cam.y + H / k + 60;
      if (x0 < 0) { c.fillStyle = K.tom(T.pista, 0.6); c.fillRect(-400, 0, 402, yb); }
      let i = i0; while (i < i1) { if (hs[i] == null) { i++; continue; } let j = i; while (j < i1 && hs[j + 1] != null) j++; c.beginPath(); c.moveTo(i * DX, yb); for (let q = i; q <= j; q++) c.lineTo(q * DX, hs[q]); c.lineTo(j * DX, yb); c.closePath(); const g = c.createLinearGradient(0, A.cam.y - 200, 0, yb); g.addColorStop(0, K.tom(T.pista, 0.72)); g.addColorStop(1, K.tom(T.pista, 0.3)); c.fillStyle = g; c.fill(); c.lineJoin = 'round'; [[13, K.tom(T.pista, 0.55), 5], [9, T.pista, 2], [3, K.tom(T.pista, 1.6), -1]].forEach(function (w) { c.strokeStyle = w[1]; c.lineWidth = w[0]; c.beginPath(); for (let q = i; q <= j; q++) { if (q === i) c.moveTo(q * DX, hs[q] + w[2]); else c.lineTo(q * DX, hs[q] + w[2]); } c.stroke(); }); for (let q = i + 6 - i % 6; q < j; q += 12) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(q * DX, hs[q] + 14, 26, yb); } i = j + 1; }
      coisas.forEach(function (q) { if (q.x < x0 - 200 || q.x > x1 + 60) return; const h = alt(q.x) == null ? ultima(q.x) : alt(q.x); if (q.k === 'turbo') for (let z = 0; z < 3; z++) K.poli(c, [[q.x - 30 + z * 22, h - 3], [q.x - 12 + z * 22, h - 14], [q.x - 30 + z * 22, h - 25]], (Math.floor(t * 8) + 3 - z) % 3 ? '#ffb020' : '#fff23f'); else if (q.k === 'raio') { if (!eu.usado[coisas.indexOf(q)]) { const y = h - 58 + (q.y || 0) * 0.5 + Math.sin(t * 4 + q.x) * 5; K.circ(c, q.x, y, 21, 'rgba(255,240,120,.4)', '#fff', 2); K.emoji(c, '⚡', q.x, y, 26); } } else if (q.k === 'lama') { c.fillStyle = A.n === 2 ? '#eef8ff' : '#6e4a2a'; c.beginPath(); c.ellipse(q.x + q.w / 2, h - 1, q.w / 2, 10, 0, 0, TAU); c.fill(); } else if (q.k === 'lábio') { K.poli(c, [[q.x - 8, h - 2], [q.x - 8, h - 64], [q.x + 30, h - 50], [q.x - 8, h - 38]], '#ff4d6d', '#fff', 2); } });
      for (const l of loops) { if (l.x < x0 - 300 || l.x > x1 + 300) continue; c.strokeStyle = K.tom(T.pista, 0.55); c.lineWidth = 17; c.beginPath(); c.arc(l.x, l.y - l.r, l.r, 0, TAU); c.stroke(); c.strokeStyle = T.pista; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
      const hf = alt(fimL) || 0; if (fimL < x1 + 100) { for (let y = 0; y < 8; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#111' : '#fff'; c.fillRect(fimL + x * 14, hf - 240 + y * 30, 14, 30); } K.caixa(c, fimL - 90, hf - 290, 220, 50, 12, '#ef4444', '#fff', 4); K.letra(c, 'META', fimL + 20, hf - 264, 32, '#fff'); }
      if (x0 < 300) { const f = est === 'espera' ? forca : 0; c.save(); K.caixa(c, -46, -62, 270, 66, 30, 'rgba(180,230,255,.35)', '#fff', 4); K.caixa(c, -90 - f * 34, -56, 62 + f * 34, 54, 12, '#ef4444', '#8a1f1f', 4); for (let z = 0; z < 6; z++) { c.strokeStyle = '#9aa3b2'; c.lineWidth = 6; c.beginPath(); c.moveTo(-28 + z * (12 - f * 6), -52); c.lineTo(-22 + z * (12 - f * 6), -6); c.stroke(); } c.restore(); }
      for (const b of bolas) { if (b.volta > 0) { const x = b.x, y = ultima(b.x) + 110 - (0.9 - b.volta) * 90; K.emoji(c, '💨', x, y + 30, 40); bola(c, x, y, R, BOLAS[b.b][1], t * 8); continue; } const e = est === 'espera'; if (!b.ar && !b.lo) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x, b.y + R, R, 5, 0, 0, TAU); c.fill(); } if (b.eu) K.circ(c, b.x, b.y, R + 5, 'rgba(255,255,255,.55)'); bola(c, e ? b.x + (b.eu ? 60 : 0) : b.x, b.y, b.eu ? R + 2 : R, BOLAS[b.b][1], b.a); if (b.eu) K.poli(c, [[b.x - 10 + (e ? 60 : 0), b.y - 50], [b.x + 10 + (e ? 60 : 0), b.y - 50], [b.x + (e ? 60 : 0), b.y - 34]], '#ffe066', '#5b4300', 2); }
    });
  }
  function sobre(A, c, W, H, sa, d) {
    if (est === 'espera') { const w = Math.min(W * 0.7, 380), x = W / 2 - w / 2, y = d ? H * 0.62 : H * 0.66; K.caixa(c, x, y, w, 34, 17, '#2b3142', '#fff', 3); c.fillStyle = '#ef4444'; c.fillRect(x + 14, y + 6, w * 0.5, 22); c.fillStyle = '#facc15'; c.fillRect(x + w * 0.5, y + 6, w * 0.28, 22); c.fillStyle = '#22c55e'; c.fillRect(x + w * 0.78, y + 6, w * 0.14, 22); c.fillStyle = '#facc15'; c.fillRect(x + w * 0.92, y + 6, w * 0.05, 22); const q = x + w * forca; K.poli(c, [[q - 13, y - 16], [q + 13, y - 16], [q, y + 8]], '#fff', '#111', 3); return; }
    const w = Math.min(W * 0.5, 330), x = d ? W - sa.r - w - 80 : W / 2 - w / 2, y = d ? sa.t + 74 : sa.t + 128; K.caixa(c, x, y, w, 8, 4, 'rgba(255,255,255,.45)'); bolas.forEach(function (b) { K.circ(c, x + w * clamp(b.x / fimL, 0, 1), y + 4, b.eu ? 9 : 6, BOLAS[b.b][1], b.eu ? '#ffe066' : '#fff', b.eu ? 3 : 1.5); }); K.emoji(c, '🏁', x + w + 14, y + 3, 20); if (est === 'fim') { K.letra(c, S.lug + '.º LUGAR', W / 2, H * 0.32, 44, '#fff', W - 40); K.letra(c, 'Chega em primeiro para passar!', W / 2, H * 0.32 + 44, 20, '#ffe066', W - 40); }
  }
  S.ver = function () { return { eu: eu, bolas: bolas, est: est, forca: forca, coisas: coisas, loops: loops, fimL: fimL, alt: alt, tcorr: tcorr, hs: hs }; };
})();
