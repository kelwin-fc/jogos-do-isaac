/* ANIMAIS COMO OS DE VERDADE (para "Os Salvadores de Animais", ditado por voz a 2026-12-24; servem para qualquer jogo).
     G.bicho(c, id, pose)   desenha virado para a direita, com as patas em (0,0)
     G.bicho.info(id, dorme) medidas: { C, B, yc, alt, larg } para pôr coisas em cima do corpo
   pose: f = fase do passo, k = 0 parado .. 0.5 andar .. 1 correr, come (0..1 cabeça no chão), alerta (0..1 cabeça alta),
         dorme (deitado, olhos fechados), tonto (0..1 com soninho), feliz, t = tempo */
(function () {
  const TAU = Math.PI * 2, HP = Math.PI / 2, cache = {};
  // C meio comprimento, P pernas, B meia altura do corpo, N pescoço, an inclinação dele, R cabeça, F focinho, rf grossura dele, w grossura das pernas
  const E = {
    zebra: { C: 46, P: 50, B: 25, N: 44, an: 0.85, R: 13, F: 20, rf: 8.5, w: 9, cor: '#f3f1ec', ventre: '#ffffff', casco: '#26221f', ore: 'cav', rabo: 'tufo', riscas: '#23201e', crina: '#23201e', nariz: '#2b2624' },
    leao: { C: 46, P: 38, B: 23, N: 20, an: 0.4, R: 17, F: 12, rf: 11, w: 12, cor: '#d9a357', ventre: '#f0d6a4', ore: 'red', rabo: 'tufo', juba: '#7a4320', nariz: '#4a2c22' },
    girafa: { C: 44, P: 102, B: 28, N: 116, an: 1.18, R: 13, F: 20, rf: 8, w: 10, cor: '#eac785', ventre: '#f7e6c2', casco: '#4a3527', ore: 'cav', rabo: 'tufo', manchas: '#a8622c', cornos: 'girafa', nariz: '#6b4a38', costas: 0.22 },
    rino: { C: 66, P: 36, B: 38, N: 24, an: 0.02, R: 20, F: 30, rf: 15, w: 21, cor: '#8f8f94', ventre: '#a5a3a4', casco: '#5d5a5a', ore: 'cav', rabo: 'fino', cornos: 'rino', pregas: true, nariz: '#66656a' },
    elefante: { C: 78, P: 68, B: 56, N: 18, an: 0.3, R: 36, F: 0, rf: 14, w: 28, cor: '#8d929c', ventre: '#a2a6ae', casco: '#d8d2c4', ore: 'elefante', rabo: 'fino', tromba: true, pregas: true, nariz: '#6a6e77' },
    veado: { C: 40, P: 52, B: 20, N: 36, an: 0.98, R: 11, F: 15, rf: 6, w: 7, cor: '#a9713f', ventre: '#ead2b0', casco: '#2f241c', ore: 'cav', rabo: 'curto', pintas: '#f3e2c4', cornos: 'veado', nariz: '#2a1d18' },
    raposa: { C: 28, P: 20, B: 11.5, N: 11, an: 0.55, R: 10, F: 12, rf: 4.6, w: 5.4, cor: '#d9692b', ventre: '#fff3e2', ore: 'bico', rabo: 'peludo', ponta: '#fff6ea', meias: '#3a2219', nariz: '#1d1512' },
    lobo: { C: 37, P: 34, B: 16.5, N: 18, an: 0.5, R: 12.5, F: 15, rf: 6, w: 7.4, cor: '#7e8590', ventre: '#d9dce0', ore: 'bico', rabo: 'peludo', ponta: '#4b505a', nariz: '#1b1c20' },
    urso: { C: 52, P: 32, B: 32, N: 17, an: 0.22, R: 20, F: 14, rf: 10, w: 19, cor: '#7a4c2b', ventre: '#8f5f38', ore: 'red', rabo: 'curto', claro: '#b98a5a', nariz: '#1f1613', costas: 0.14 },
    polar: { C: 56, P: 34, B: 32, N: 28, an: 0.3, R: 18, F: 15, rf: 9, w: 19, cor: '#f1efe6', ventre: '#ffffff', ore: 'red', rabo: 'curto', nariz: '#1c1a1a' },
    panda: { C: 42, P: 22, B: 32, N: 12, an: 0.42, R: 23, F: 9, rf: 10, w: 17, cor: '#f6f4ee', ventre: '#ffffff', ore: 'red', oreCor: '#1f1d1f', rabo: 'curto', meias: '#1f1d1f', todas: true, panda: true, nariz: '#1a1718' },
    tigre: { C: 50, P: 36, B: 23, N: 18, an: 0.35, R: 17.5, F: 11, rf: 11, w: 12.5, cor: '#e38a2e', ventre: '#fff1da', ore: 'red', rabo: 'riscas', tigre: '#2a1a12', nariz: '#c9716b' }
  };
  function tom(cor, k) { const q = cor + k; if (cache[q]) return cache[q]; const n = parseInt(cor.slice(1), 16), f = function (v) { return Math.round(Math.max(0, Math.min(255, k > 1 ? v + (255 - v) * (k - 1) : v * k))); }; return (cache[q] = 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'); }
  function el(c, x, y, a, b, cor, r) { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); c.fill(); }
  function fundo(c, y0, y1, cor, ventre) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, tom(cor, 1.2)); g.addColorStop(0.35, cor); g.addColorStop(0.75, tom(cor, 0.82)); g.addColorStop(1, ventre ? tom(ventre, 0.86) : tom(cor, 0.62)); return g; }
  // perna com coxa, joelho e pata
  function perna(c, e, x, y, comp, fase, k, tras, longe) {
    const cor = e.meias && (e.todas || !longe || true) ? e.cor : e.cor, a = Math.sin(fase) * (0.12 + 0.62 * k) * (k > 0 ? 1 : 0), dob = Math.max(0, Math.cos(fase)) * 1.1 * k, l1 = comp * 0.52, l2 = comp * 0.5, sg = tras ? 1 : -1;
    const x1 = x + Math.sin(a) * l1 - (tras ? l1 * 0.08 : 0), y1 = y + Math.cos(a) * l1, b = a + (tras ? -1 : -1) * dob, x2 = x1 + Math.sin(b) * l2 + (tras ? l2 * 0.06 : 0), y2 = Math.min(0, y1 + Math.cos(b) * l2), es = longe ? 0.68 : 1, pe = e.meias ? e.meias : cor; void sg;
    const troco = function (ax, ay, bx, by, wa, wb, co) { const an = Math.atan2(by - ay, bx - ax), nx = -Math.sin(an), ny = Math.cos(an), g = c.createLinearGradient(ax + nx * wa, ay + ny * wa, ax - nx * wa, ay - ny * wa); g.addColorStop(0, tom(co, 0.72 * es)); g.addColorStop(0.6, tom(co, 1.0 * es)); g.addColorStop(1, tom(co, longe ? 0.72 : 1.12)); c.fillStyle = g; c.beginPath(); c.moveTo(ax + nx * wa, ay + ny * wa); c.lineTo(bx + nx * wb, by + ny * wb); c.arc(bx, by, wb, an + HP, an - HP, true); c.lineTo(ax - nx * wa, ay - ny * wa); c.arc(ax, ay, wa, an - HP, an - HP * 3, true); c.fill(); };
    const w = e.w; troco(x, y, x1, y1, w * (tras ? 1.15 : 0.95), w * 0.58, e.todas ? pe : cor); troco(x1, y1, x2, y2 - w * 0.3, w * 0.58, w * 0.46, pe);
    if (e.riscas) { c.strokeStyle = tom(e.riscas, es); c.lineWidth = 2.4; for (let i = 1; i < 6; i++) { const u = i / 6, xx = u < 0.5 ? x + (x1 - x) * u * 2 : x1 + (x2 - x1) * (u - 0.5) * 2, yy = u < 0.5 ? y + (y1 - y) * u * 2 : y1 + (y2 - y1) * (u - 0.5) * 2; c.beginPath(); c.moveTo(xx - w * 0.6, yy); c.lineTo(xx + w * 0.6, yy + 1.5); c.stroke(); } }
    if (e.tigre && !longe) { c.strokeStyle = e.tigre; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const yy = y + comp * (0.12 + i * 0.15); c.beginPath(); c.moveTo(x - w * 0.8, yy); c.lineTo(x + w * 0.1, yy + 3); c.stroke(); } }
    if (e.casco && !e.tromba) { c.fillStyle = tom(e.casco, es); c.beginPath(); c.moveTo(x2 - w * 0.5, y2 - w * 0.75); c.lineTo(x2 + w * 0.5, y2 - w * 0.75); c.lineTo(x2 + w * 0.72, y2); c.lineTo(x2 - w * 0.6, y2); c.fill(); }
    else if (e.tromba) { for (let i = 0; i < 3; i++) el(c, x2 - w * 0.22 + i * w * 0.3, y2 - w * 0.13, w * 0.12, w * 0.13, tom(e.casco, es)); }
    else { el(c, x2 + w * 0.22, y2 - w * 0.28, w * 0.74, w * 0.34, tom(pe, longe ? 0.62 : 0.96)); c.strokeStyle = tom(pe, 0.5); c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 2; i++) { c.moveTo(x2 + w * (0.4 + i * 0.26), y2 - w * 0.44); c.lineTo(x2 + w * (0.46 + i * 0.26), y2 - w * 0.1); } c.stroke(); }
  }
  function corpo(c, e, y) {
    const C = e.C, B = e.B, o = e.costas || 0; c.beginPath(); c.moveTo(-C * 1.02, y); c.bezierCurveTo(-C * 1.06, y - B * 1.18, -C * 0.45, y - B * 1.02, 0, y - B * 0.92); c.bezierCurveTo(C * 0.4, y - B * (0.95 + o), C * 0.98, y - B * (1.1 + o), C * 1.03, y - B * 0.15); c.bezierCurveTo(C * 1.04, y + B * 0.75, C * 0.5, y + B * 0.98, 0, y + B * 0.86); c.bezierCurveTo(-C * 0.5, y + B * 0.72, -C * 0.98, y + B * 0.92, -C * 1.02, y); c.closePath();
  }
  function pele(c, e, y) {
    const C = e.C, B = e.B;
    if (e.riscas) { c.strokeStyle = e.riscas; for (let i = -7; i <= 7; i++) { const x = i * C * 0.15; c.lineWidth = 3.6 - Math.abs(i % 2) * 0.8; c.beginPath(); c.moveTo(x + (i < -2 ? -C * 0.12 : 0), y - B * 1.3); c.quadraticCurveTo(x + (i < -2 ? C * 0.22 : C * 0.05), y - B * 0.2, x + (i < -2 ? -C * 0.24 : 0), y + B * 0.66); c.stroke(); } }
    if (e.tigre) { c.fillStyle = e.tigre; for (let i = -6; i <= 6; i++) { const x = i * C * 0.16, h = B * (i % 2 ? 1.0 : 1.35); c.beginPath(); c.moveTo(x - 2.6, y - B * 1.3); c.quadraticCurveTo(x + 6, y - B * 0.5, x - 1, y - B * 1.1 + h); c.quadraticCurveTo(x + 1.5, y - B * 0.5, x + 3.4, y - B * 1.3); c.fill(); } }
    if (e.manchas) { c.fillStyle = e.manchas; for (let i = 0; i < 24; i++) { const x = ((i % 6) - 2.5) * C * 0.36 + (i % 12 > 5 ? C * 0.17 : 0), yy = y - B * 0.86 + Math.floor(i / 6) * B * 0.52, r = B * 0.27; c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + i, q = r * (0.82 + ((i * 7 + j * 5) % 5) * 0.08); c.lineTo(x + Math.cos(a) * q, yy + Math.sin(a) * q * 0.9); } c.fill(); } }
    if (e.pintas) for (let i = 0; i < 16; i++) el(c, -C * 0.8 + (i % 8) * C * 0.2, y - B * (0.62 - (i > 7 ? 0.42 : 0)) + (i % 3) * 2, 2, 1.6, e.pintas);
    if (e.pregas) { c.strokeStyle = tom(e.cor, 0.68); c.lineWidth = 1.8; c.beginPath(); c.moveTo(C * 0.52, y - B * 0.9); c.quadraticCurveTo(C * 0.36, y, C * 0.56, y + B * 0.7); c.moveTo(-C * 0.5, y - B * 0.7); c.quadraticCurveTo(-C * 0.3, y, -C * 0.46, y + B * 0.6); c.stroke(); }
    if (e.panda) { c.fillStyle = e.meias; c.beginPath(); c.ellipse(C * 0.62, y, C * 0.3, B * 1.3, 0.16, 0, TAU); c.fill(); }
  }
  function orelha(c, e, x, y, longe, t) {
    const R = e.R, cor = e.oreCor || e.cor, m = Math.sin(t * 1.7 + (longe ? 1 : 0)) * 0.08; c.save(); c.translate(x, y); c.rotate(m - (longe ? 0.1 : 0)); const k = longe ? 0.7 : 1;
    if (e.ore === 'red') { el(c, 0, -R * 0.12, R * 0.4, R * 0.42, tom(cor, 0.86 * k)); if (!longe) el(c, 0.5, -R * 0.08, R * 0.22, R * 0.25, tom(cor, 0.5)); }
    else if (e.ore === 'bico') { c.fillStyle = tom(cor, 0.88 * k); c.beginPath(); c.moveTo(-R * 0.42, R * 0.2); c.quadraticCurveTo(-R * 0.3, -R * 0.6, R * 0.02, -R * 1.05); c.quadraticCurveTo(R * 0.4, -R * 0.4, R * 0.4, R * 0.22); c.fill(); if (!longe) { c.fillStyle = tom(cor, 0.42); c.beginPath(); c.moveTo(-R * 0.18, R * 0.1); c.lineTo(R * 0.03, -R * 0.74); c.lineTo(R * 0.24, R * 0.1); c.fill(); } }
    else if (e.ore === 'cav') { c.rotate(-0.55); el(c, 0, -R * 0.52, R * 0.26, R * 0.66, tom(cor, 0.88 * k)); if (!longe) el(c, 0.8, -R * 0.46, R * 0.13, R * 0.46, tom(cor, 0.5)); }
    c.restore();
  }
  function cabeca(c, e, o, t) {
    const R = e.R, F = e.F, pisca = o.dorme || (o.tonto || 0) > 0.75 || (t % 3.7) < 0.12, meio = (o.tonto || 0) > 0.2;
    if (e.juba) { for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + j * 0.2, r = R * (1.42 - j * 0.34) + Math.sin(t * 2 + i) * 0.6; el(c, -R * 0.42 + Math.cos(a) * r * 0.86, R * 0.24 + Math.sin(a) * r, R * 0.52, R * 0.36, tom(e.juba, j ? 1.12 + (i % 3) * 0.05 : 0.8 + (i % 3) * 0.12), a); } el(c, -R * 0.3, R * 0.2, R * 1.22, R * 1.3, tom(e.juba, 1.08)); }
    orelha(c, e, R * 0.06, -R * 0.76, true, t);
    if (e.cornos === 'veado') { c.strokeStyle = '#8a6a48'; c.lineCap = 'round'; [0.7, 1].forEach(function (k, i) { c.save(); c.translate(-R * 0.1 + i * 3, -R * 0.8); c.globalAlpha = i ? 1 : 0.8; c.lineWidth = 3.2; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-12 * k, -14, -14 * k, -26, 2 * k, -42); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-7 * k, -14); c.lineTo(6, -22); c.moveTo(-9 * k, -25); c.lineTo(-18, -36); c.moveTo(-5 * k, -33); c.lineTo(9, -34); c.stroke(); c.restore(); }); }
    if (e.cornos === 'girafa') [-0.35, 0.12].forEach(function (k) { c.strokeStyle = tom(e.cor, 0.75); c.lineWidth = 3.4; c.beginPath(); c.moveTo(R * k, -R * 0.7); c.lineTo(R * (k - 0.12), -R * 1.55); c.stroke(); el(c, R * (k - 0.12), -R * 1.6, 3, 3, '#3b2a20'); });
    // o focinho e o crânio
    if (!e.tromba) { const an = 0.42, fx = R * 0.45 + Math.cos(an) * F, fy = R * 0.16 + Math.sin(an) * F, co = e.panda ? '#ffffff' : e.claro || e.cor; c.fillStyle = fundo(c, -R, R * 1.3 + F * 0.4, e.cor, e.ventre); c.beginPath(); c.ellipse(0, 0, R, R * 0.95, 0, 0, TAU); c.fill(); c.fillStyle = fundo(c, fy - e.rf * 1.2, fy + e.rf, co, e.claro ? e.claro : e.ventre); c.beginPath(); c.moveTo(R * 0.1, -R * 0.62); c.quadraticCurveTo(R * 0.8, -R * 0.5, fx + e.rf * 0.3, fy - e.rf * 0.9); c.arc(fx, fy, e.rf, -HP * 0.9, HP * 1.2); c.quadraticCurveTo(R * 0.5, R * 1.02, -R * 0.1, R * 0.9); c.closePath(); c.fill();
      if (e.ventre && (e.tigre || e.juba || e.ore === 'bico')) el(c, fx - e.rf * 0.4, fy + e.rf * 0.42, e.rf * 0.95, e.rf * 0.55, tom(e.ventre, 0.98), 0.3);
      if (e.casco) el(c, fx + e.rf * 0.1, fy + 1, e.rf * 0.86, e.rf * 0.86, tom(e.riscas ? '#4a4340' : e.nariz, e.riscas ? 1 : 1.15));
      if (e.casco) el(c, fx + e.rf * 0.44, fy - e.rf * 0.3, 1.5, 2, '#17110f'); else el(c, fx + e.rf * 0.66, fy - e.rf * 0.5, e.rf * 0.42, e.rf * 0.34, e.nariz, 0.3);
      c.strokeStyle = tom(e.cor, 0.38); c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx + e.rf * 0.62, fy + e.rf * 0.36); c.quadraticCurveTo(fx - e.rf * 0.2, fy + e.rf * (o.feliz ? 0.95 : 0.6), fx - e.rf * 0.9, fy + e.rf * (o.feliz ? 0.2 : 0.42)); c.stroke();
      if (e.riscas) { c.strokeStyle = e.riscas; c.lineWidth = 1.7; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-R * 0.5 + i * R * 0.42, -R * 0.82 + i * 2.4); c.lineTo(-R * 0.36 + i * R * 0.42, R * 0.62 + i * 1.6); c.stroke(); } }
      if (e.tigre) { c.strokeStyle = e.tigre; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-R * 0.3 + i * 5, -R * 0.94); c.lineTo(-R * 0.16 + i * 5, -R * 0.55); c.moveTo(-R * 0.94, -R * 0.1 + i * 6); c.lineTo(-R * 0.46, i * 4); } c.stroke(); }
      if (e.cornos === 'rino') { c.fillStyle = '#d8cfbd'; [[fx + 3, fy - e.rf * 0.8, 9, 30], [fx - 15, fy - e.rf * 1.25, 7, 15]].forEach(function (q) { c.beginPath(); c.moveTo(q[0] - q[2], q[1] + 4); c.quadraticCurveTo(q[0] - 2, q[1] - q[3] * 0.5, q[0] + 7, q[1] - q[3]); c.quadraticCurveTo(q[0] + 6, q[1] - q[3] * 0.4, q[0] + q[2], q[1] + 5); c.fill(); }); }
    } else {
      const g = c.createRadialGradient(-6, -14, 4, 0, 0, R * 1.2); g.addColorStop(0, tom(e.cor, 1.22)); g.addColorStop(1, tom(e.cor, 0.78)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, R, R * 0.98, 0, 0, TAU); c.fill();
      c.fillStyle = '#f3ecdb'; c.beginPath(); c.moveTo(R * 0.5, R * 0.42); c.quadraticCurveTo(R * 0.95, R * 1.15, R * 1.55, R * 0.86); c.quadraticCurveTo(R * 1.05, R * 0.96, R * 0.82, R * 0.3); c.fill();
      const chao = o.dorme, cu = Math.sin(t * 1.6) * 6; for (let i = 0; i <= 22; i++) { const u = i / 22, x = R * 0.66 + (chao ? u * 64 : Math.sin(u * 2.2) * 20 + (o.feliz ? u * 26 : u * u * cu)), y = R * 0.08 + (chao ? Math.sin(Math.min(1, u * 2) * HP) * R * 0.7 : o.feliz ? Math.sin(u * 3.4) * 34 - u * 30 : u * 78), r = R * (0.42 - 0.24 * u); el(c, x, y, r, r, tom(e.cor, (i % 3 ? 0.98 : 0.82))); }
      c.save(); c.translate(-R * 0.36, -R * 0.12); c.rotate(Math.sin(t * 1.5) * 0.09); c.fillStyle = fundo(c, -40, 44, e.cor); c.strokeStyle = tom(e.cor, 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(4, -28); c.bezierCurveTo(-26, -46, -56, -26, -48, 8); c.bezierCurveTo(-44, 34, -20, 50, -8, 36); c.quadraticCurveTo(8, 8, 4, -28); c.fill(); c.stroke(); c.restore();
    }
    if (e.panda) el(c, R * 0.34, -R * 0.02, R * 0.32, R * 0.4, e.meias, 0.5);
    if (!e.tromba) orelha(c, e, -R * 0.34, -R * 0.74, false, t);
    const ex = R * (e.tromba ? 0.44 : 0.36), ey = -R * (e.tromba ? 0.18 : 0.14), er = Math.max(2.3, R * (e.tromba ? 0.1 : 0.17));
    if (pisca) { c.strokeStyle = e.panda ? '#fff' : '#1d1411'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.arc(ex, ey - 1, er * 1.1, 0.2, Math.PI - 0.2); c.stroke(); }
    else { el(c, ex, ey, er * 1.18, er * 1.1, e.panda ? '#fff' : tom(e.cor, 0.42)); el(c, ex + 0.3, ey, er, er, e.juba || e.tigre || e.ore === 'bico' ? '#d99a2b' : '#3a2417'); el(c, ex + 0.6, ey, er * 0.62, er * 0.7, '#0d0908'); el(c, ex - er * 0.2, ey - er * 0.36, er * 0.28, er * 0.28, '#fff'); if (meio) { c.fillStyle = tom(e.cor, 0.8); c.fillRect(ex - er * 1.4, ey - er * 1.4, er * 2.8, er * 1.3); } }
  }
  function rabo(c, e, y, o, t) {
    const x = -e.C * 0.98, y0 = y - e.B * 0.42, ab = Math.sin(t * (o.feliz ? 12 : 2.4)) * (o.feliz ? 0.5 : 0.22), L = e.C * 0.95; c.save(); c.translate(x, y0); c.rotate((o.dorme ? 0.5 : 0) + ab + (o.k > 0.6 ? 0.6 : 0)); c.lineCap = 'round';
    if (e.rabo === 'curto') el(c, -3, 2, e.B * 0.24, e.B * 0.2, tom(e.cor, 0.9));
    else if (e.rabo === 'peludo') { c.rotate(-0.55); const g = c.createLinearGradient(0, 0, -L, 0); g.addColorStop(0, tom(e.cor, 0.85)); g.addColorStop(0.7, e.cor); g.addColorStop(0.74, e.ponta); g.addColorStop(1, e.ponta); c.fillStyle = g; c.beginPath(); c.moveTo(4, -3); c.bezierCurveTo(-L * 0.3, -e.B * 0.9, -L * 0.8, -e.B * 0.8, -L * 1.05, 0); c.bezierCurveTo(-L * 0.8, e.B * 0.6, -L * 0.3, e.B * 0.5, 4, 5); c.fill(); }
    else { const px = -L * 0.5, py = L * 0.72; c.strokeStyle = tom(e.cor, 0.84); c.lineWidth = e.rabo === 'fino' ? 4 : e.rabo === 'riscas' ? 7 : 4.4; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-L * 0.5, 0, -L * 0.4, L * 0.5, px, py); c.stroke(); if (e.rabo === 'riscas') { c.strokeStyle = e.tigre; c.setLineDash([4, 9]); c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); } else el(c, px, py + 5, 4.6, 9, e.juba || (e.riscas ? e.riscas : '#3a2a22')); }
    c.restore();
  }
  function info(id, dorme) { const e = E[id]; return { C: e.C, B: e.B, yc: dorme ? -e.B * 0.92 : -(e.P + e.B * 0.86), alt: e.P + e.B * 1.9 + Math.max(0, Math.sin(e.an) * e.N * 0.9), larg: e.C * 2.1 + e.N + e.R + e.F + (e.tromba ? 60 : 0) }; }
  G.bicho = function (c, id, o) {
    o = o || {}; const e = E[id], t = o.t || 0, k = o.k || 0, d = !!o.dorme, f = o.f || 0, C = e.C, B = e.B, comp = e.P + B * 0.62, resp = Math.sin(t * (d ? 1.8 : 2.6)) * B * 0.018, y = (d ? -B * 0.92 : -(e.P + B * 0.86) - Math.abs(Math.sin(f)) * k * B * 0.16) + resp;
    c.save(); if (o.tonto && !d) c.rotate(Math.sin(t * 3.2) * 0.05 * o.tonto);
    rabo(c, e, y, { feliz: o.feliz, dorme: d, k: k }, t);
    if (d) { [[-C * 0.5, 0.75], [C * 0.62, 0.8]].forEach(function (q) { c.strokeStyle = tom(e.meias || e.cor, q[1] * 0.8); c.lineCap = 'round'; c.lineWidth = e.w * 1.05; c.beginPath(); c.moveTo(q[0], -e.w * 0.9); c.lineTo(q[0] + Math.min(e.P * 0.7, C * 0.85), -e.w * 0.6); c.stroke(); }); }
    else { const y0 = y + B * 0.32; perna(c, e, -C * 0.56, y0, comp, f, k, true, true); perna(c, e, C * 0.76, y0, comp, f + Math.PI + 0.5, k, false, true); }
    // pescoço
    const an = d ? -0.12 : e.an + (o.alerta || 0) * 0.22 - (o.come || 0) * (e.an + (e.N > 60 ? 0.95 : 0.8)) - (o.tonto || 0) * 0.35, bx = C * 0.74, by = y - B * (d ? 0.0 : 0.34), nx = bx + Math.cos(an) * e.N, ny = Math.min(by - Math.sin(an) * e.N, -e.R * 0.98), wb = Math.min(B * 0.82, e.N > 60 ? 22 : B * 0.82), wt = e.R * (e.N > 60 ? 0.62 : 0.84), a = Math.atan2(ny - by, nx - bx), sx = -Math.sin(a), sy = Math.cos(a);
    const pesc = function () { c.beginPath(); c.moveTo(bx - sx * wb - Math.cos(a) * 14, by - sy * wb - Math.sin(a) * 14); c.lineTo(nx - sx * wt, ny - sy * wt); c.arc(nx, ny, wt, a - HP, a + HP); c.lineTo(bx + sx * wb - Math.cos(a) * 14, by + sy * wb - Math.sin(a) * 14); c.closePath(); };
    corpo(c, e, y); c.fillStyle = fundo(c, y - B, y + B, e.cor, e.ventre); c.fill(); c.save(); corpo(c, e, y); c.clip(); pele(c, e, y); c.restore();
    c.fillStyle = e.panda ? e.cor : fundo(c, Math.min(by, ny) - wb, Math.max(by, ny) + wb, e.cor); if (e.crina) { c.save(); c.strokeStyle = e.crina; c.lineWidth = 8; c.beginPath(); c.moveTo(bx - sx * wb * 0.9, by - sy * wb * 0.9); c.lineTo(nx - sx * wt * 1.1, ny - sy * wt * 1.1); c.stroke(); c.restore(); } pesc(); c.fill();
    if (e.riscas || e.manchas) { c.save(); pesc(); c.clip(); const n = e.manchas ? 13 : 7; for (let i = 0; i < n; i++) { const u = i / (n - 1), px = bx + (nx - bx) * u, py = by + (ny - by) * u; if (e.riscas) { c.strokeStyle = e.riscas; c.lineWidth = 3.2; c.beginPath(); c.moveTo(px - sx * 30, py - sy * 30); c.lineTo(px + sx * 30, py + sy * 30); c.stroke(); } else { c.save(); c.translate(px + sx * (i % 2 ? 8 : -8) * (1.2 - u * 0.6), py + sy * (i % 2 ? 8 : -8) * (1.2 - u * 0.6)); c.rotate(a + i); c.fillStyle = e.manchas; const q = 8.6 - u * 3; c.fillRect(-q, -q * 0.8, q * 2, q * 1.6); c.restore(); } } c.restore(); }
    if (d) [[-C * 0.62, 1], [C * 0.5, 1]].forEach(function (q) { const L = Math.min(e.P * 0.75, C * 0.9), g = c.createLinearGradient(0, -e.w * 1.6, 0, 0); g.addColorStop(0, tom(e.meias || e.cor, 1.12)); g.addColorStop(1, tom(e.meias || e.cor, 0.68)); el(c, q[0], -B * 0.42, C * 0.26, B * 0.44, tom(e.todas ? e.meias : e.cor, 0.95)); c.strokeStyle = g; c.lineCap = 'round'; c.lineWidth = e.w * 1.15; c.beginPath(); c.moveTo(q[0], -e.w * 0.62); c.lineTo(q[0] + L, -e.w * 0.6); c.stroke(); if (e.casco) el(c, q[0] + L + e.w * 0.3, -e.w * 0.6, e.w * 0.5, e.w * 0.56, e.casco); });
    else { const y0 = y + B * 0.32; perna(c, e, -C * 0.7, y0, comp, f + Math.PI, k, true, false); perna(c, e, C * 0.6, y0, comp, f + 0.5, k, false, false); }
    c.save(); c.translate(nx, ny); c.rotate(d ? 0.08 : (o.come || 0) * 0.75 + (o.tonto || 0) * 0.3 - (o.alerta || 0) * 0.12); cabeca(c, e, { dorme: d, tonto: o.tonto, feliz: o.feliz }, t); c.restore();
    c.restore(); return { nx: nx, ny: ny };
  };
  if (G.real && G.real.anima) G.bicho = G.real.anima(G.bicho, function (c, id) { const i = info(id), m = i.larg * 0.72 + 14; return { l: m, r: m, t: i.alt * 1.22 + 26, b: 20 }; });
  G.bicho.info = info; G.bicho.lista = Object.keys(E);
})();
