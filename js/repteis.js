/* RÉPTEIS COMO OS DE VERDADE (para "A Aldeia dos Répteis", 2026-12-31; servem para qualquer jogo).
     G.reptil(c, id, pose)   desenha virado para a direita, com as patas em (0,0)
     G.reptil.info(id)       { nome, C meio corpo, alt altura do lombo, larg }
   pose: f = fase do passo, k = 0 parado .. 1 correr, at = ataque (0..1), boca (0..1), ar (no ar), t = tempo, dorme,
         some (0..1 camaleão escondido), gola (0..1 aberta), poder = animal de quem se está a usar o poder,
         arma = undefined ou a inclinação da pistola comprida que leva às costas, tiro (0..1 clarão) */
(function () {
  const TAU = Math.PI * 2, cache = {};
  // C meio corpo, r grossura, cauda, pe altura das pernas, w grossura das pernas, pesc pescoço, erg cabeça levantada
  const E = {
    crocodilo: { nome: 'Crocodilo', cor: '#66803c', ventre: '#e4dcab', C: 46, r: 19, cauda: 112, pe: 17, w: 13, pesc: 18, erg: 2, cab: 'croco', crista: 'placas', risca: '#475c28', olho: '#e8c43a' },
    komodo: { nome: 'Dragão-de-komodo', cor: '#7d7360', ventre: '#b3a588', C: 42, r: 18, cauda: 108, pe: 24, w: 12, pesc: 30, erg: 12, cab: 'komodo', risca: '#5d5546', olho: '#3a2a1a', lingua: true },
    iguana: { nome: 'Iguana', cor: '#58a946', ventre: '#c9e69a', C: 38, r: 16, cauda: 128, pe: 22, w: 9, pesc: 20, erg: 16, cab: 'iguana', crista: 'espinhos', risca: '#397a33', olho: '#f08a24', papo: true },
    lagartixa: { nome: 'Lagartixa', cor: '#f2a93b', ventre: '#fff0cc', C: 32, r: 12, cauda: 74, pe: 15, w: 7, pesc: 15, erg: 7, cab: 'gecko', pintas: '#8a3f1c', olho: '#ffd84a', dedos: true },
    camaleao: { nome: 'Camaleão', cor: '#35b58a', ventre: '#d9f0a0', C: 30, r: 20, cauda: 90, pe: 30, w: 7, pesc: 13, erg: 8, cab: 'camaleao', risca: '#e8c83a', olho: '#1d1d1d', enrola: true, arco: 10 },
    gola: { nome: 'Lagarto-de-gola', cor: '#c0804a', ventre: '#f0d9b0', C: 32, r: 14, cauda: 112, pe: 24, w: 8, pesc: 22, erg: 18, cab: 'gola', risca: '#8a5228', olho: '#3a2212' },
    tartaruga: { nome: 'Tartaruga', cor: '#7c9a4c', ventre: '#d9cd8d', C: 42, r: 13, cauda: 18, pe: 18, w: 14, pesc: 24, erg: 12, cab: 'tarta', casca: '#7a5a2e', olho: '#1d1d1d' },
    cobra: { nome: 'Cobra', cor: '#c79a3e', ventre: '#f4e6b4', C: 46, r: 12, cauda: 96, pe: 0, w: 0, pesc: 30, erg: 46, cab: 'cobra', manchas: '#5b3517', olho: '#e33b2e', lingua: true }
  };
  function tom(cor, k) { const q = cor + k; if (cache[q]) return cache[q]; const n = parseInt(cor.slice(1), 16), f = function (v) { return Math.round(Math.max(0, Math.min(255, k > 1 ? v + (255 - v) * (k - 1) : v * k))); }; return (cache[q] = 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'); }
  function el(c, x, y, a, b, cor, r) { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), r || 0, 0, TAU); c.fill(); }
  function linha(c, pts, w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); }
  // um tubo que segue os pontos [x, y, raio]: devolve os dois lados
  function lados(p) {
    const a = [], b = []; for (let i = 0; i < p.length; i++) { const u = p[Math.max(0, i - 1)], v = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = (v[1] - u[1]) / d, ny = -(v[0] - u[0]) / d; a.push([p[i][0] + nx * p[i][2], p[i][1] + ny * p[i][2]]); b.push([p[i][0] - nx * p[i][2], p[i][1] - ny * p[i][2]]); } return [a, b];
  }
  function curva(c, l) { for (let i = 1; i < l.length - 1; i++) c.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); const u = l[l.length - 1]; c.lineTo(u[0], u[1]); }
  function tubo(c, q) { const b = q[1].slice().reverse(); c.beginPath(); c.moveTo(q[0][0][0], q[0][0][1]); curva(c, q[0]); c.lineTo(b[0][0], b[0][1]); curva(c, b); c.closePath(); }
  function degrade(c, y0, y1, cor, ventre) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, tom(cor, 1.28)); g.addColorStop(0.35, cor); g.addColorStop(0.68, tom(cor, 0.78)); g.addColorStop(0.8, tom(ventre, 0.9)); g.addColorStop(1, tom(ventre, 0.68)); return g; }

  function perna(c, e, x, y, f, k, tras, longe, ar) {
    const cor = tom(e.cor, longe ? 0.62 : 0.94), l = e.pe + e.r * 0.5, px = ar ? x + (tras ? -l * 0.75 : l * 0.6) : x + (tras ? 5 : 7) + Math.cos(f) * l * 0.62 * k, py = ar ? y + l * 0.6 : -Math.max(0, Math.sin(f)) * l * 0.42 * k - 2;
    const jx = (x + px) / 2 + (tras ? 1 : -1) * l * 0.36, jy = (y + py) / 2 - l * 0.12; linha(c, [[x, y], [jx, jy]], e.w * 1.25, cor); linha(c, [[jx, jy], [px, py - e.w * 0.25]], e.w * 0.82, cor);
    for (let i = 0; i < 4; i++) { const dx = px + e.w * (0.25 + i * 0.3), dy = py - (3 - i) * 0.7; linha(c, [[px, py - 1], [dx, dy]], e.dedos ? 2.4 : 3, cor); if (e.dedos) el(c, dx, dy, 2.8, 2.2, tom(e.ventre, 0.85)); else if (e.cab !== 'camaleao') linha(c, [[dx, dy], [dx + 3.4, dy + 1.4]], 1.5, longe ? '#3a362c' : '#2a261e'); }
  }
  function olho(c, x, y, r, cor, fecha, fenda) { if (fecha) { linha(c, [[x - r, y], [x, y + r * 0.4], [x + r, y]], 1.8, '#2a2118'); return; } el(c, x, y, r * 1.22, r * 1.22, 'rgba(20,16,10,.55)'); el(c, x, y, r, r, cor); el(c, x + r * 0.15, y, r * (fenda ? 0.26 : 0.55), r * (fenda ? 0.85 : 0.55), '#0f0d0a'); el(c, x + r * 0.35, y - r * 0.38, r * 0.24, r * 0.24, '#fff'); }

  // o que o poder de cada animal lhe põe na cabeça
  function enfeite(c, q, r, t) {
    if (q === 'veado') { c.strokeStyle = '#8a5f38'; c.lineCap = 'round'; [-3, 5].forEach(function (x) { c.lineWidth = 4; c.beginPath(); c.moveTo(x, -r); c.quadraticCurveTo(x - 16, -r - 18, x - 8, -r - 42); c.moveTo(x - 9, -r - 18); c.lineTo(x + 6, -r - 30); c.moveTo(x - 10, -r - 29); c.lineTo(x - 22, -r - 40); c.stroke(); }); }
    else if (q === 'rino') { c.fillStyle = '#e6ddc8'; c.beginPath(); c.moveTo(r * 0.7, -r * 0.55); c.quadraticCurveTo(r * 1.35, -r * 1.3, r * 1.9, -r * 2.5); c.quadraticCurveTo(r * 2, -r * 0.9, r * 1.5, -r * 0.3); c.fill(); }
    else if (q === 'elefante') { [-1, 1].forEach(function (s) { el(c, -r * 0.6, -r * 0.5 + s * 2, r * (0.95 + Math.sin(t * 9) * 0.12), r * 1.35, s < 0 ? '#747983' : '#9aa0aa', -0.3); }); }
    else if (q === 'raposa' || q === 'lobo' || q === 'tigre' || q === 'urso') { const cor = { raposa: '#d9692b', lobo: '#7e8590', tigre: '#e38a2e', urso: '#7a4c2b' }[q]; [-7, 6].forEach(function (x) { if (q === 'urso' || q === 'tigre') { el(c, x, -r * 1.05, 6.5, 6.5, cor); el(c, x, -r * 1.02, 3.4, 3.4, '#e8b48a'); } else { c.fillStyle = cor; c.beginPath(); c.moveTo(x - 7, -r * 0.75); c.lineTo(x - 1, -r * 0.75 - 21); c.lineTo(x + 7, -r * 0.75); c.fill(); } }); }
  }
  function juba(c, r, t) { for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + j * 0.2, l = r * (j ? 1.45 : 1.95) + Math.sin(t * 7 + i * 2) * 2; c.fillStyle = j ? '#a8622c' : '#7a4320'; c.beginPath(); c.moveTo(Math.cos(a - 0.3) * r * 0.7 - r * 0.3, Math.sin(a - 0.3) * r * 0.7); c.lineTo(Math.cos(a) * l - r * 0.3, Math.sin(a) * l); c.lineTo(Math.cos(a + 0.3) * r * 0.7 - r * 0.3, Math.sin(a + 0.3) * r * 0.7); c.fill(); } }

  // a cabeça, em medidas próprias: (0,0) é onde pega o pescoço
  const CAB = { croco: { R: 15, F: 56, h: 9 }, komodo: { R: 13, F: 31, h: 9 }, iguana: { R: 14, F: 21, h: 10 }, gecko: { R: 12, F: 20, h: 8 }, camaleao: { R: 15, F: 23, h: 10 }, gola: { R: 12, F: 23, h: 8 }, tarta: { R: 11, F: 14, h: 9 }, cobra: { R: 13, F: 24, h: 8 } };
  function cabeca(c, e, o, t) {
    const q = CAB[e.cab], R = q.R, F = q.F, h = q.h, ab = Math.max(o.boca || 0, Math.sin(Math.PI * (o.at || 0))) * 0.62, cor = e.cor, w = e.ventre;
    if (o.poder === 'leao') juba(c, R, t); else if (o.poder === 'elefante') enfeite(c, 'elefante', R, t);
    if (e.cab === 'gola') { const g = 0.25 + 0.75 * Math.max(o.gola || 0, ab * 1.4), n = 11; for (let i = 0; i < n; i++) { const a = 0.75 + (i / (n - 1)) * (TAU - 1.5), a2 = a + 0.5, l = R + 33 * Math.min(1, g); c.fillStyle = i % 2 ? '#e8743a' : '#f4b14a'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-4 + Math.cos(a - 0.26) * l * 0.62, Math.sin(a - 0.26) * l); c.lineTo(-7 + Math.cos(a) * l * 0.7, Math.sin(a) * l * 1.08); c.lineTo(-4 + Math.cos(a2 - 0.24) * l * 0.62, Math.sin(a2 - 0.24) * l); c.fill(); } }
    if (e.lingua && !o.dorme && (ab > 0.1 || Math.sin(t * 2.4) > 0.45)) { const l = F + 17 + Math.sin(t * 24) * 3; c.strokeStyle = '#d8315b'; c.lineWidth = 2; c.beginPath(); c.moveTo(F * 0.6, 3); c.lineTo(l - 7, 4); c.lineTo(l, 0); c.moveTo(l - 7, 4); c.lineTo(l, 8); c.stroke(); }
    if (e.cab === 'camaleao' && o.at > 0) { const l = 150 * Math.sin(Math.PI * o.at); linha(c, [[F * 0.5, 4], [F * 0.5 + l, 2 - Math.sin(o.at * 6) * 3]], 5, '#e5647a'); el(c, F * 0.5 + l, 2, 9, 7.5, '#f08aa0'); }
    // queixo
    c.save(); c.translate(-R * 0.2, h * 0.35); c.rotate(ab); c.fillStyle = tom(w, 0.92); c.beginPath(); c.moveTo(-R * 0.5, -2); c.lineTo(F, -1); c.quadraticCurveTo(F + 3, h * 0.45, F * 0.75, h * 0.6); c.quadraticCurveTo(R * 0.6, h * 1.05, -R * 0.6, h * 0.8); c.fill();
    if (ab > 0.08) { c.fillStyle = '#c94a5e'; c.beginPath(); c.moveTo(0, 0); c.lineTo(F * 0.94, -1); c.lineTo(F * 0.9, -3); c.lineTo(0, -h * 0.5); c.fill(); if (e.cab !== 'tarta' && e.cab !== 'gecko' && e.cab !== 'camaleao') { c.fillStyle = '#fffbe8'; for (let x = R * 0.7; x < F - 1; x += e.cab === 'croco' ? 7 : 6) { c.beginPath(); c.moveTo(x, -1); c.lineTo(x + 2.4, -7); c.lineTo(x + 4.8, -1); c.fill(); } } } c.restore();
    // cabeça de cima
    c.save(); c.rotate(-ab * 0.55); const g = c.createLinearGradient(0, -R, 0, h * 0.6); g.addColorStop(0, tom(cor, 1.26)); g.addColorStop(0.55, cor); g.addColorStop(1, tom(cor, 0.7)); c.fillStyle = g; c.beginPath();
    if (e.cab === 'croco') { c.moveTo(-R * 0.9, h * 0.5); c.quadraticCurveTo(-R * 1.1, -R * 0.9, 1, -R * 0.95); c.quadraticCurveTo(9, -R * 1.25, 15, -R * 0.62); c.quadraticCurveTo(F * 0.6, -4, F - 9, -4); c.quadraticCurveTo(F - 4, -9, F + 1, -4); c.quadraticCurveTo(F + 5, 2, F, h * 0.42); }
    else if (e.cab === 'camaleao') { c.moveTo(-R * 0.7, h * 0.6); c.lineTo(-R * 1.25, -R * 1.65); c.quadraticCurveTo(R * 0.3, -R * 1.25, F * 0.7, -R * 0.42); c.quadraticCurveTo(F + 4, -1, F, h * 0.4); }
    else if (e.cab === 'cobra') { c.moveTo(-R, h * 0.4); c.quadraticCurveTo(-R * 1.1, -R * 0.85, 2, -R * 0.85); c.quadraticCurveTo(F * 0.8, -R * 0.6, F + 2, 0); c.quadraticCurveTo(F + 2, h * 0.5, F - 3, h * 0.45); }
    else { c.moveTo(-R * 0.95, h * 0.5); c.quadraticCurveTo(-R * 1.1, -R, R * 0.2, -R); c.quadraticCurveTo(F * 0.7, -R * 0.78, F, -h * 0.25); c.quadraticCurveTo(F + 3, h * 0.35, F - 3, h * 0.45); }
    c.closePath(); c.fill(); c.strokeStyle = tom(cor, 0.5); c.lineWidth = 1.2; c.beginPath(); c.moveTo(F, h * 0.4); c.quadraticCurveTo(F * 0.45, h * 0.15, -R * 0.35, h * 0.5); c.stroke();
    if (ab > 0.08 && (e.cab === 'croco' || e.cab === 'komodo' || e.cab === 'cobra' || e.cab === 'gola') || e.cab === 'croco') { c.fillStyle = '#fffbe8'; if (e.cab === 'cobra') { c.beginPath(); c.moveTo(F - 7, 3); c.lineTo(F - 6, 13); c.lineTo(F - 2, 3); c.fill(); } else for (let x = R * 0.8; x < F - 2; x += 7) { c.beginPath(); c.moveTo(x, h * 0.25); c.lineTo(x + 2.4, h * 0.25 + 6); c.lineTo(x + 5, h * 0.28); c.fill(); } }
    el(c, F - 3, -h * 0.22, 1.5, 1.2, tom(cor, 0.35)); if (e.cab === 'iguana') { el(c, -R * 0.25, h * 0.35, 5.4, 5.4, tom(cor, 1.35)); el(c, -R * 0.25, h * 0.35, 3, 3, tom(cor, 0.8)); } if (e.cab === 'tarta') { linha(c, [[-4, -R * 0.2], [-R, 2]], 2.4, '#d8d06a'); }
    const ox = e.cab === 'croco' ? 7 : R * 0.36, oy = e.cab === 'croco' ? -R * 0.72 : -R * 0.34; if (e.cab === 'camaleao') { el(c, ox, oy, 8, 8, tom(cor, 1.15)); el(c, ox, oy, 5.6, 5.6, tom(cor, 0.75)); if (o.dorme) olho(c, ox, oy, 3, cor, true); else { const a = Math.sin(t * 1.7) * 1.8; el(c, ox + a, oy + Math.cos(t * 1.1), 2.6, 2.6, '#111'); el(c, ox + a + 0.8, oy - 0.8, 0.9, 0.9, '#fff'); } } else olho(c, ox, oy, e.cab === 'gecko' ? 6 : 4.2, e.olho, o.dorme, e.cab !== 'tarta' && e.cab !== 'komodo');
    if (o.poder && o.poder !== 'leao' && o.poder !== 'elefante') enfeite(c, o.poder, R, t); c.restore();
  }

  // a pistola MUITO comprida, às costas: (0,0) é o suporte
  function pistola(c, a, tiro, t) {
    c.save(); c.fillStyle = '#5b4632'; c.fillRect(-6, -4, 12, 14); c.rotate(-a); const g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#eef3f7'); g.addColorStop(0.45, '#9fb0bf'); g.addColorStop(1, '#566574');
    c.fillStyle = '#7a4a26'; c.beginPath(); c.moveTo(-46, -7); c.lineTo(-6, -8); c.lineTo(-6, 8); c.lineTo(-42, 15); c.closePath(); c.fill(); c.fillStyle = g; c.fillRect(-12, -9, 54, 18); c.fillRect(42, -5, 186, 10); c.fillStyle = '#3f4c59'; c.fillRect(18, 9, 7, 13);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#36e28f' : '#ffd23f'; c.fillRect(62 + i * 26, -6.5, 6, 13); } el(c, 14, 0, 6, 6, '#1d3b2c'); el(c, 14, 0, 4.4 + Math.sin(t * 8) * 0.5, 4.4, '#59ffa8'); c.fillStyle = '#ff7a1a'; c.fillRect(224, -9, 14, 18); c.fillStyle = '#4a5866'; c.fillRect(-2, -15, 34, 5); el(c, 34, -12.5, 4, 4, '#19c8ff');
    if (tiro > 0) { el(c, 246, 0, 20 * tiro, 14 * tiro, 'rgba(120,255,180,.75)'); el(c, 244, 0, 10 * tiro, 8 * tiro, '#fff'); } c.restore();
  }

  function reptil(c, id, o) {
    o = o || {}; const e = E[id], t = o.t || 0, k = o.k || 0, f = o.f || 0, at = o.at || 0, d = !!o.dorme, bate = Math.sin(Math.PI * at), y0 = d ? -e.r * 0.9 : -(e.pe + e.r * 0.72) - Math.abs(Math.sin(f)) * k * 3 - Math.sin(t * 2.4) * 0.5, C = e.C, ar = !!o.ar; let i;
    c.save(); if (o.some) c.globalAlpha *= 1 - 0.72 * o.some; if (id === 'iguana' && at > 0) c.scale(-1, 1);
    const p = [], N = 10;
    for (i = N; i > 0; i--) {      // da ponta da cauda até à anca
      const u = i / N; let x = -C - u * e.cauda, y = y0 + u * u * (e.pe ? e.pe * 0.75 + e.r * 0.35 : 2) + Math.sin(f * (k ? 1 : 0) + t * 2 - u * 4) * u * (5 + 7 * k) * (d ? 0.2 : 1);
      if (e.enrola) { x = -C - u * 26; y = y0 + u * u * 13; }
      if (ar && !e.enrola) y -= u * 14; if (id === 'iguana' && at > 0) { x = -C - u * (e.cauda + 34 * bate); y = y0 - Math.sin(u * 3) * 24 * bate - u * 6; }
      p.push([x, y, Math.max(0.9, e.r * 0.86 * (e.enrola ? 1 - u * 0.68 : Math.pow(1 - u, 0.85)))]);
    }
    const base = p.length; if (id === 'cobra') { for (i = 0; i <= 6; i++) { const u = i / 6; p.push([-C + u * C * 1.75, y0 - Math.max(0, Math.sin(f + u * 7 + (k ? 0 : t))) * (4 + k * 9), e.r]); } }
    else for (i = 0; i <= 6; i++) { const u = i / 6; p.push([-C + u * C * 2, y0 - Math.sin(u * Math.PI) * ((e.arco || 0) + 3), e.r * (0.92 + Math.sin(u * Math.PI) * 0.16)]); }
    const u0 = p[p.length - 1], av = bate * (id === 'cobra' ? 74 : id === 'tartaruga' ? 26 : id === 'camaleao' || id === 'iguana' ? 4 : 24), hx = u0[0] + e.pesc + av, hy = Math.min(-CAB[e.cab].h, d ? -CAB[e.cab].h - 1 : y0 - e.erg + (id === 'cobra' ? bate * 30 : bate * 6) + Math.sin(t * 2.4) * 1.2), rp = CAB[e.cab].R * 0.82;
    if (id === 'cobra') p.push([u0[0] + 14, y0 - 10, e.r * 0.95], [u0[0] + 12 + av * 0.45, (y0 + hy) / 2, e.r * 0.86]); else p.push([(u0[0] + hx) / 2, (u0[1] + hy) / 2 + 1, (e.r * 0.8 + rp) / 2]); p.push([hx, hy, rp]);
    if (e.pe && !d) { perna(c, e, -C * 0.86, y0 + 2, f + Math.PI, k, true, true, ar); perna(c, e, C * 0.86, y0 + 2, f + 0.3, k, false, true, ar); }
    if (e.enrola) { const cx = -C - 25, cy = y0 + 32; let ax = cx, ay = cy - 19; for (i = 1; i <= 34; i++) { const u = i / 34, a = -u * 10.5, m = 19 * (1 - u * 0.86), x = cx + Math.sin(a) * m, y = cy - Math.cos(a) * m; linha(c, [[ax, ay], [x, y]], 11 * (1 - u * 0.75), i % 5 === 0 ? e.risca : tom(e.cor, 0.8 + 0.25 * Math.cos(a))); ax = x; ay = y; } }
    // corpo
    const l = lados(p); if (e.crista) { const pl = e.crista === 'placas'; c.fillStyle = tom(e.cor, pl ? 0.62 : 1.4); for (i = 2; i < p.length - 1; i++) for (let j = 0; j < 2; j++) { const a = l[0][i], b = l[0][Math.min(p.length - 1, i + 1)], x = a[0] + (b[0] - a[0]) * j / 2, y = a[1] + (b[1] - a[1]) * j / 2, h = pl ? 6 : 5 + 10 * Math.sin(i / p.length * Math.PI); c.beginPath(); c.moveTo(x - 4, y + 3); c.lineTo(x - (pl ? 1 : 5), y - h); c.lineTo(x + 5, y + 3); c.fill(); } }
    if (e.papo) { c.fillStyle = tom(e.cor, 1.25); c.beginPath(); c.moveTo(hx - 14, hy + 3); c.quadraticCurveTo(hx - 2, hy + 32, hx + 8, hy + 5); c.fill(); }
    tubo(c, l); c.fillStyle = degrade(c, y0 - e.r * 1.1 - (id === 'cobra' ? 20 : 0), y0 + e.r, e.cor, e.ventre); c.fill();
    c.save(); tubo(c, l); c.clip();
    if (e.risca) { c.strokeStyle = e.risca; c.lineWidth = id === 'camaleao' ? 6 : 5; c.globalAlpha *= 0.55; for (i = 1; i < p.length - 1; i++) { const a = l[0][i]; c.beginPath(); c.moveTo(a[0], a[1] - 2); c.lineTo(a[0] - 5, p[i][1] + p[i][2] * 0.35); c.stroke(); } c.globalAlpha /= 0.55; }
    if (e.pintas) for (i = 1; i < p.length; i++) for (let j = 0; j < 2; j++) el(c, p[i][0] + (j ? 5 : -3), p[i][1] - p[i][2] * (j ? 0.55 : 0.02), 3.2, 2.7, e.pintas);
    if (e.manchas) for (i = 1; i < p.length; i++) { el(c, p[i][0], p[i][1] - 3, 7, p[i][2] * 0.72, e.manchas, 0.2); el(c, p[i][0], p[i][1] - 3, 3.4, p[i][2] * 0.4, tom(e.cor, 1.3), 0.2); }
    c.strokeStyle = 'rgba(20,18,8,.17)'; c.lineWidth = 0.9; c.beginPath(); for (i = 0; i < p.length - 1; i++) for (let m = 0; m < 3; m++) { const x = p[i][0] + (p[i + 1][0] - p[i][0]) * m / 3, y = p[i][1] + (p[i + 1][1] - p[i][1]) * m / 3; for (let j = -2; j <= 2; j++) { const yy = y + j * p[i][2] * 0.4 + (m % 2) * 2; c.moveTo(x + 2.4, yy); c.arc(x, yy, 2.4, 0, Math.PI); } } c.stroke(); c.restore();
    if (e.casca) {
      const cy = y0 + 5, cas = function () { c.beginPath(); c.moveTo(-C - 9, cy); c.bezierCurveTo(-C - 4, cy - 58, C + 2, cy - 60, C + 9, cy); c.quadraticCurveTo(0, cy + 14, -C - 9, cy); c.closePath(); }; cas(); const g = c.createRadialGradient(-6, cy - 38, 4, 0, cy - 14, 62); g.addColorStop(0, tom(e.casca, 1.5)); g.addColorStop(0.5, e.casca); g.addColorStop(1, tom(e.casca, 0.55)); c.fillStyle = g; c.fill();
      c.save(); cas(); c.clip(); c.lineWidth = 2; [[-31, -15], [-11, -27], [11, -27], [31, -15], [0, -7], [-21, -2], [21, -2]].forEach(function (q) { c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + 0.52; c.lineTo(q[0] + Math.cos(a) * 11.5, cy + q[1] + Math.sin(a) * 10.5); } c.closePath(); c.fillStyle = 'rgba(214,170,84,.4)'; c.fill(); c.strokeStyle = 'rgba(50,32,12,.6)'; c.stroke(); }); c.restore(); linha(c, [[-C - 9, cy], [0, cy + 7], [C + 9, cy]], 4.5, tom(e.casca, 1.3));
    }
    if (e.pe && !d) { perna(c, e, -C * 0.78, y0 + 4, f, k, true, false, ar); perna(c, e, C * 0.8, y0 + 4, f + Math.PI + 0.3, k, false, false, ar); } else if (e.pe) [-C * 0.7, C * 0.8].forEach(function (x) { linha(c, [[x, -7], [x + 22, -4]], e.w, tom(e.cor, 0.85)); });
    c.save(); c.translate(hx, hy); if (d) c.rotate(0.08); cabeca(c, e, o, t); c.restore(); void base;
    if (o.arma !== undefined) { c.save(); c.translate(-8, (e.casca ? y0 - 40 : y0 - e.r - (e.arco || 0)) - 11); pistola(c, o.arma, o.tiro || 0, t); c.restore(); }
    c.restore();
  }
  function info(id) { const e = E[id]; return { nome: e.nome, C: e.C, alt: e.casca ? 66 : e.pe + e.r * 1.8 + (e.arco || 0), larg: e.C * 2 + e.pesc + e.cauda + CAB[e.cab].F, meio: e.enrola ? 0 : (e.C + e.pesc + CAB[e.cab].F - e.C - e.cauda) / 2, cor: e.cor, boca: e.C + e.pesc + CAB[e.cab].F }; }
  G.reptil = reptil;
  if (G.real && G.real.anima) G.reptil = G.real.anima(reptil, function (c, id, o) { const e = E[id]; return { l: e.C + e.cauda + 60, r: 270, t: 180, b: 24, chao: o && o.alto || 0 }; });
  G.reptil.info = info; G.reptil.lista = ['crocodilo', 'cobra', 'komodo', 'tartaruga', 'camaleao', 'lagartixa', 'iguana', 'gola'];
})();
