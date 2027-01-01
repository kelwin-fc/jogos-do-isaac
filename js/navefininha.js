/* A NAVE FININHA (o Isaac, 2027-01-01: "uma nave muito fininha, mas rápida e com asas muito compridas. E uma nave muito gorda que é dos
   mauzões, e nós somos um super-herói"). Visto de cima e em Lego, com heróis e mauzões nossos.
   Asas abertas: três lasers, mas são largas e partem-se. Asas fechadas: um laser, mais depressa, e cabe nos buracos dos muros; ao fechar
   dá um arranque em que nada nos toca. No fim de cada sítio vem a nave gorda: tiram-se as peças, depois a rolha, e ela esvazia como um balão.
   O mundo usa (u, v): u para a frente e v para o lado. Deitado, a frente é a direita; ao alto, a frente é para cima. */
(function () {
  const U = G.aventura.U, TAU = Math.PI * 2, LAD = 225;
  const TERRAS = [
    { nome: 'A CIDADE', ic: '🏙️', cor: '#3b82f6', chao: '#6fae5c', dur: 38, ritmo: 2.4, tiro: 108, mix: 'bbbtp', hp: 11, pecas: ['canhao', 'canhao', 'leque'], g: ['#f59e0b', '#7c4a12'], cap: 'O BARÃO BOLACHA', pele: '#f2c94c' },
    { nome: 'O MAR', ic: '🌊', cor: '#06b6d4', chao: '#2f86c9', dur: 42, ritmo: 2.16, tiro: 118, mix: 'bbtpkb', hp: 12, pecas: ['canhao', 'leque', 'laser', 'canhao'], g: ['#ec4899', '#7a1d4d'], cap: 'A RAINHA GELATINA', pele: '#f9a8d4' },
    { nome: 'A NEVE', ic: '❄️', cor: '#93c5fd', chao: '#dbe9f6', dur: 46, ritmo: 1.95, tiro: 127, mix: 'btpkmb', hp: 13, pecas: ['leque', 'laser', 'minis', 'canhao'], g: ['#38bdf8', '#124a6e'], cap: 'O DOUTOR FRIGORÍFICO', pele: '#bfe3ff' },
    { nome: 'A LAVA', ic: '🌋', cor: '#f97316', chao: '#4a2b2b', dur: 50, ritmo: 1.76, tiro: 136, mix: 'btpkmpk', hp: 14, pecas: ['canhao', 'laser', 'suga', 'leque', 'canhao'], g: ['#ef4444', '#6b1414'], cap: 'O CAPITÃO TORRESMO', pele: '#fb923c' },
    { nome: 'O ESPAÇO', ic: '🪐', cor: '#8b5cf6', chao: '#0c0d26', dur: 54, ritmo: 1.6, tiro: 146, mix: 'btpkmpkt', hp: 15, pecas: ['laser', 'leque', 'suga', 'minis', 'canhao', 'laser'], g: ['#8b5cf6', '#2e1a66'], cap: 'O GRANDE PANÇUDO', pele: '#a3e635' }];
  const HEROIS = [
    { nome: 'ARANHÃO VERDE', ic: '🕸️', cor: '#22a35a', cor2: '#0d4f2a', fala: 'A teia prende tudo!' },
    { nome: 'RELÂMPAGO VERDE', ic: '⚡', cor: '#84cc16', cor2: '#3f6212', fala: 'Um raio em todos!' },
    { nome: 'MORCEGO NEGRO', ic: '🦇', cor: '#374151', cor2: '#0b0f19', fala: 'Somos uma sombra!' },
    { nome: 'MENINA LASER', ic: '🌟', cor: '#ec4899', cor2: '#831843', fala: 'Laser gigante!' },
    { nome: 'ROBÔ AMARELO', ic: '🚀', cor: '#facc15', cor2: '#7a5a00', fala: 'Foguetões!' }];
  const ONDE = { 3: [-100, 0, 100], 4: [-125, -50, 50, 125], 5: [-135, -75, 0, 75, 135], 6: [-145, -95, -38, 38, 95, 145] };
  const IC = { canhao: '💣', leque: '🎇', laser: '🔴', suga: '🌀', minis: '🛸' }, RU = 150, RV = 178;
  let n, meus, seus, maus, gorda, fase, prox, feitos, rola, maxU, minU, prenda, fogs, D;

  const A = G.aventura({ cena: 'navefininha', titulo: 'A NAVE FININHA', convite: 'A nave fininha contra a nave gorda dos mauzões! Escolhe o teu herói!', terras: TERRAS, vidas: 5, deCima: true, monta: monta, passo: passo, pinta: pinta, menu: menu, passoMenu: passoMenu,
    levanta: function () { seus = []; if (gorda) { gorda.raio = null; gorda.at = 0; } },
    botoes: function () { return [{ id: 'a', ic: '🔫', cor: '#ef4444', nome: 'LASER' }, { id: 'b', ic: n.ab ? '🪽' : '➖', cor: n.cd > 0 ? '#9ca3af' : '#38bdf8', nome: n.ab ? 'FECHAR' : 'ABRIR', apagado: n.parte > 0, carga: n.parte > 0 ? 1 - n.parte / 1.8 : null }, { id: 'c', ic: her().ic, cor: n.en >= 1 ? '#fde047' : '#e5e7eb', nome: 'PODER', brilha: n.en >= 1, apagado: n.en < 1, carga: n.en }]; } });
  const K = A.K, S = A.S, clamp = K.clamp, rnd = K.rnd;
  function her() { return HEROIS[clamp(A.D.heroi || 0, 0, 4)]; }
  function P(u, v) { return D ? [u, v] : [v, -u]; }
  function bum(u, v, q, cs, f) { const p = P(u, v); A.bum(p[0], p[1], q, cs, f); }
  function letra(u, v, t, cor) { const p = P(u, v); A.letra(p[0], p[1], t, cor); }
  function solta(u, v, o) { const p = P(u, v), w = P(o.vx || 0, o.vy || 0); A.solta(p[0], p[1], Object.assign({}, o, { vx: w[0], vy: w[1] })); }
  function medidas() { D = A.deit(); A.vista(520, 520); A.cam.x = A.cam.y = 0; const k = A.cam.k; if (D) { maxU = G.W / 2 / k; minU = -maxU + 110; } else { maxU = G.H * 0.44 / k; minU = -(G.H * 0.56 - Math.min(G.W * 0.27, 148) - 76) / k; } }

  function monta() {
    medidas(); n = { u: minU + 90, v: 0, ab: 1, a: 1, cd: 0, arr: 0, parte: 0, rec: 0, en: 0, pod: 0, incl: 0 }; meus = []; seus = []; maus = []; fogs = []; gorda = null; prenda = null; fase = 'voa'; prox = 1.5; feitos = 0; rola = 0;
  }
  function tiroMau(u, v, a, vel, r, cor) { seus.push({ u: u, v: v, a: Math.cos(a) * vel, b: Math.sin(a) * vel, r: r || 10, cor: cor || '#ff5c5c' }); }
  function aponta(u, v) { return Math.atan2(n.v - v, n.u - u); }
  function parteAsas() { if (n.parte > 0 || n.pod > 0 && A.D.heroi === 2) return; n.parte = 1.8; n.qp = (n.qp || 0) + 1; n.ab = 0; K.sfx('desmonta'); bum(n.u, n.v - 60, 9, [her().cor, '#fff']); bum(n.u, n.v + 60, 9, [her().cor, '#fff']); if (n.qp < 3) A.diga('🧱 As asas partiram-se! Já se montam outra vez.', 2); }
  function livre() { return n.arr > 0 || n.pod > 0 && A.D.heroi === 2; }
  // um perigo redondo: no corpo tira um coração, nas asas só as parte
  function toca(u, v, r, txt) {
    if (livre()) return false; const du = Math.max(0, Math.abs(u - n.u) - 30), dv = Math.abs(v - n.v);
    if (du * du + Math.max(0, dv - 8) * Math.max(0, dv - 8) < r * r) { A.dano(txt); return true; }
    if (n.a > 0.6 && n.parte <= 0 && Math.abs(u - n.u + 8) < r + 9 && dv < 84 + r) { parteAsas(); return true; } return false;
  }
  function feito(m, i) { maus.splice(i, 1); feitos++; A.estrela(1); K.sfx('pop'); bum(m.u, m.v, 14, [A.T.g[0], '#fff', '#ffd166']); solta(m.u, m.v, { txt: '🎈', r: 30, d: 1.5, vx: 30 }); if (m.k === 'm') for (let j = 0; j < 6; j++) tiroMau(m.u, m.v, j / 6 * TAU + 0.3, A.T.tiro * 0.62, 9, '#a3e635'); if (feitos % 11 === 0 && !prenda) prenda = { u: m.u, v: m.v, ic: '❤️' }; else if (feitos % 5 === 0 && !prenda) prenda = { u: m.u, v: m.v, ic: '⚡' }; }
  function fere(m, q) { m.hp -= q; m.pisca = 0.09; n.en = Math.min(1, n.en + 0.013 * q); }

  function nasce() {
    const T = A.T, k = T.mix[Math.floor(Math.random() * T.mix.length)], v = rnd(-LAD + 30, LAD - 30), u = maxU + 60;
    if (k === 'p') { if (maus.some(function (m) { return m.k === 'p' && m.u > 0; })) return nasce2(u, v); maus.push({ k: 'p', u: u + 60, v: clamp(n.v + rnd(-150, 150), -150, 150), m: 74 - A.n * 2, hp: 1e9, t: 0 }); A.aviso('p', '🧱 Um muro! Fecha as asas e passa no buraco!'); }
    else if (k === 'k') maus.push({ k: 'k', u: u, v: clamp(n.v, -LAD, LAD), hp: 3, t: 0, r: 20 });
    else if (k === 't') maus.push({ k: 't', u: u, v: v, hp: 6 + A.n, t: 0, r: 27, alvo: maxU - (D ? 130 : 215) - rnd(0, 70), cd: 1.4 });
    else if (k === 'm') maus.push({ k: 'm', u: u, v: v, hp: 4, t: 0, r: 23 });
    else nasce2(u, v);
  }
  function nasce2(u, v) { const q = A.n > 1 && Math.random() < 0.4 ? 3 : 2; for (let i = 0; i < q; i++) maus.push({ k: 'b', u: u + i * 62, v: v, v0: v, hp: 3, t: -i * 0.35, r: 22, cd: rnd(0.8, 2.4) }); }

  function passo(A, dt) {
    const T = A.T; medidas(); A.aviso('t', '🔫 Dispara! 🪽 Com as asas fechadas és fininho e passas em todo o lado!', 7);
    const preso = n.pod > 0 && A.D.heroi === 0, dm = preso ? 0 : dt, e = K.eixo('anda'), em = Math.max(1, Math.hypot(e.x, e.y)), x = (D ? e.x : -e.y) / em, y = (D ? e.y : e.x) / em;
    /* a nossa nave */
    n.cd = Math.max(0, n.cd - dt); n.arr = Math.max(0, n.arr - dt); n.pod = Math.max(0, n.pod - dt); n.rec -= dt;
    if (n.parte > 0) { n.parte -= dt; if (n.parte <= 0) { n.parte = 0; n.ab = 1; K.sfx('monta'); } }
    if (K.tocou('b') && n.parte <= 0) { n.ab = n.ab ? 0 : 1; K.sfx(n.ab ? 'clic' : 'whoosh'); if (!n.ab && n.cd <= 0) { n.arr = 0.42; n.cd = 1.5; n.du = Math.hypot(x, y) > 0.2 ? x : 0.6; n.dv = Math.hypot(x, y) > 0.2 ? y : 0; } }
    n.a += (n.ab - n.a) * Math.min(1, dt * 16); const vel = n.ab ? 290 : 410;
    n.u += x * vel * dt; n.v += y * vel * dt; if (n.arr > 0) { n.u += n.du * 430 * dt; n.v += n.dv * 430 * dt; solta(n.u - 40, n.v, { r: 12, d: 0.3, cor: her().cor, vx: -120 }); }
    n.incl += (y - n.incl) * Math.min(1, dt * 9); if (Math.random() < dt * 40) solta(n.u - 52, n.v, { vx: -200, vy: rnd(-16, 16), r: 6, d: 0.25, cor: K.esc(['#7dd3fc', '#fff', '#ffb020']) });
    if (K.segura('a') && n.rec <= 0) { n.rec = 0.15; K.sfx('pew'); meus.push({ u: n.u + 50, v: n.v, q: n.ab ? 1 : 1.5 }); if (n.ab && n.a > 0.6) meus.push({ u: n.u + 6, v: n.v - 74, q: 1 }, { u: n.u + 6, v: n.v + 74, q: 1 }); }
    if (K.tocou('c')) { if (n.en >= 1) poder(); else K.sfx('beep'); }
    if (n.pod > 0 && A.D.heroi === 3) { A.treme = 4; maus.slice().forEach(function (m) { if (m.k !== 'p' && m.u > n.u && Math.abs(m.v - n.v) < 40 + m.r) fere(m, dt * 26); }); seus = seus.filter(function (q) { return !(q.u > n.u && Math.abs(q.v - n.v) < 42); }); if (gorda) feixe(dt * 21); n.en = 0; }

    /* a viagem e a nave gorda */
    rola += dm * (fase === 'voa' ? 210 : 90);
    if (fase === 'voa') {
      if (A.t < T.dur) { prox -= dm; if (prox <= 0) { prox = T.ritmo * rnd(0.75, 1.25); nasce(); } } else if (!maus.length) { fase = 'vem'; gorda = nova(); K.sfx('roar'); A.diga('😱 A NAVE GORDA! É ' + T.cap + '!', 4); K.diz('Cuidado, a nave gorda! É ' + T.cap.toLowerCase() + '!', true); A.treme = 14; }
      A.obj = '🛣️ ' + Math.min(100, Math.floor(A.t / T.dur * 100)) + '%';
    } else passoGorda(dt, dm);

    /* lasers e foguetões nossos */
    for (let i = meus.length - 1; i >= 0; i--) {
      const q = meus[i], a = q.u; q.u += 900 * dt; let bate = q.u > maxU + 40;
      if (!bate) for (let j = maus.length - 1; j >= 0; j--) { const m = maus[j]; if (m.k === 'p') { if (m.u > a - 34 && m.u < q.u + 34 && Math.abs(q.v - m.v) > m.m) { bate = true; break; } } else if (m.u > a - m.r && m.u < q.u + m.r && Math.abs(q.v - m.v) < m.r + 7) { fere(m, q.q); bate = true; break; } }
      if (!bate && gorda && fase === 'luta') bate = naGorda(q, a);
      if (bate) { if (q.u < maxU + 40) solta(q.u, q.v, { r: 8, d: 0.14, cor: '#fff' }); meus.splice(i, 1); }
    }
    for (let i = fogs.length - 1; i >= 0; i--) {
      const f = fogs[i]; f.t += dt; if (f.t < 0) continue; let al = null, dd = 1e9; if (gorda && fase === 'luta') { const p = vivas()[i % Math.max(1, vivas().length)]; if (p) al = { u: gorda.u + p.du, v: gorda.v + p.dv, p: p }; } else maus.forEach(function (m) { const d = Math.hypot(m.u - f.u, m.v - f.v); if (m.k !== 'p' && d < dd) { dd = d; al = { u: m.u, v: m.v, m: m }; } });
      if (al) { const a = Math.atan2(al.v - f.v, al.u - f.u); f.a += Math.atan2(Math.sin(a - f.a), Math.cos(a - f.a)) * Math.min(1, dt * 9); } f.u += Math.cos(f.a) * 520 * dt; f.v += Math.sin(f.a) * 520 * dt; solta(f.u, f.v, { r: 6, d: 0.3, cor: '#ffb020' });
      if (al && Math.hypot(al.u - f.u, al.v - f.v) < 34) { if (al.p) ferePeca(al.p, 8); else fere(al.m, 9); bum(f.u, f.v, 8); K.sfx('smash'); fogs.splice(i, 1); } else if (f.t > 3 || f.u > maxU + 60) fogs.splice(i, 1);
    }

    /* os mauzões pequenos */
    for (let i = maus.length - 1; i >= 0; i--) {
      const m = maus[i]; m.t += dm; m.pisca = Math.max(0, (m.pisca || 0) - dt); if (m.hp <= 0) { feito(m, i); continue; }
      if (m.k === 'b') { m.u -= (115 + A.n * 13) * dm; m.v = clamp(m.v0 + Math.sin(m.t * 2.1) * 62, -LAD - 10, LAD + 10); m.cd -= dm; if (m.cd <= 0 && m.u > n.u + 190 && m.u < maxU - 20) { m.cd = rnd(2.2, 3.6) - A.n * 0.2; tiroMau(m.u - 20, m.v, aponta(m.u, m.v), T.tiro); K.sfx('zap'); } }
      else if (m.k === 't') { if (m.t < 9) m.u += (m.alvo - m.u) * Math.min(1, dm * 2.2); else m.u -= 260 * dm; m.v += Math.sin(m.t * 1.3) * 42 * dm; m.cd -= dm; if (m.cd <= 0 && m.t < 9) { m.cd = 1.75 - A.n * 0.12; const a = aponta(m.u, m.v); tiroMau(m.u, m.v, a, T.tiro * 1.08); if (A.n > 1) { tiroMau(m.u, m.v, a + 0.3, T.tiro); tiroMau(m.u, m.v, a - 0.3, T.tiro); } K.sfx('zap'); } }
      else if (m.k === 'k') { if (m.t < 0.95) { m.u = maxU - (D ? 24 : 120); } else m.u -= 640 * dm; }
      else if (m.k === 'm') { m.u -= 88 * dm; m.v += clamp(n.v - m.v, -1, 1) * 34 * dm; }
      else { m.u -= 200 * dm; if (Math.abs(m.u - n.u) < 62 && !livre()) { const d = Math.abs(n.v - m.v); if (d > m.m - 9) { if (A.dano('🧱 Ai, o muro!')) { bum(n.u, n.v, 10); } n.v += (m.v - n.v) * Math.min(1, dt * 7); } else if (n.a > 0.55 && d + 82 > m.m && n.parte <= 0) parteAsas(); } }
      if (m.k !== 'p' && toca(m.u, m.v, m.r, '💥 Um mauzão!')) { m.hp = 0; }
      if (m.u < -maxU - (D ? 80 : 500)) maus.splice(i, 1);
    }
    /* os tiros deles */
    for (let i = seus.length - 1; i >= 0; i--) { const q = seus[i]; q.u += q.a * dm; q.v += q.b * dm; if (Math.abs(q.v) > 420 || q.u > maxU + 200 || q.u < -maxU - 300 || toca(q.u, q.v, q.r)) seus.splice(i, 1); }
    if (prenda) { prenda.u -= 95 * dt; prenda.v = clamp(prenda.v, -LAD + 20, LAD - 20); if (Math.hypot(prenda.u - n.u, (prenda.v - n.v) * (n.a > 0.5 ? 0.5 : 1)) < 48) { if (prenda.ic === '❤️') A.cura(); else { n.en = Math.min(1, n.en + 0.3); K.sfx('star'); } letra(prenda.u, prenda.v, prenda.ic); prenda = null; } else if (prenda.u < -maxU - 300) prenda = null; }
    n.u = clamp(n.u, minU, maxU - (D ? 190 : 250)); n.v = clamp(n.v, -LAD, LAD);
  }

  function poder() {
    const h = A.D.heroi || 0; n.en = 0; A.treme = 10; K.sfx(['teia', 'trovao', 'poof', 'repulsor', 'canhao'][h]); K.diz(HEROIS[h].fala, true);
    if (h === 0) n.pod = 4; else if (h === 2) n.pod = 5; else if (h === 3) n.pod = 2.6;
    else if (h === 1) { n.raio = 0.45; seus = []; maus.forEach(function (m) { if (m.k !== 'p') m.hp -= 12; }); if (gorda && fase === 'luta') vivas().forEach(function (p) { ferePeca(p, 11, true); }); }
    else for (let i = 0; i < 9; i++) fogs.push({ u: n.u, v: n.v, a: (i - 4) * 0.35, t: -i * 0.07 });
  }

  /* ---------------- a nave gorda ---------------- */
  function nova() {
    const T = A.T, o = ONDE[T.pecas.length]; return { u: maxU + 260, v: 0, t: 0, at: 1.5, raiva: 0, raio: null, suga: 0, inv: 7, modo: 'paira', mt: 0, pecas: T.pecas.map(function (k, i) { return { k: k, dv: o[i], du: -RU * Math.sqrt(1 - Math.pow(o[i] / RV, 2)) - 4, hp: T.hp, max: T.hp, r: 24, cd: 1.5 + i * 0.9 }; }) };
  }
  function vivas() { if (!gorda) return []; const l = gorda.pecas.filter(function (p) { return p.hp > 0; }); return l.length ? l : gorda.rolha && gorda.rolha.hp > 0 ? [gorda.rolha] : []; }
  function ferePeca(p, q, sem) {
    if (p.hp <= 0) return; p.hp -= q; p.pisca = 0.09; if (!sem) n.en = Math.min(1, n.en + 0.009 * Math.min(q, 2)); if (p.hp > 0) return;
    const u = gorda.u + p.du, v = gorda.v + p.dv; K.sfx('smash'); A.treme = 12; bum(u, v, 30, [A.T.g[0], '#ffd166', '#fff', '#ef4444'], 320);
    if (p === gorda.rolha) { fase = 'pfff'; gorda.t = 0; seus = []; maus = []; gorda.raio = null; gorda.suga = 0; K.sfx('atchim'); K.diz('Pfffff! A nave gorda está a esvaziar!', true); letra(u, v, 'PFFFF!'); A.estrela(5); return; }
    A.estrela(2); letra(u, v, 'PUM!'); if (gorda.raio && gorda.raio.p === p) gorda.raio = null; if (p.k === 'suga') gorda.suga = 0; if (!prenda) prenda = { u: u - 30, v: clamp(v, -LAD, LAD), ic: A.vida < A.max && gorda.pecas.filter(function (z) { return z.hp <= 0; }).length % 2 === 0 ? '❤️' : '⚡' };
    if (!gorda.pecas.some(function (z) { return z.hp > 0; })) { gorda.rolha = { k: 'rolha', du: -RU - 6, dv: 0, hp: A.T.hp * 1.5, max: A.T.hp * 1.5, r: 30, cd: 1 }; A.diga('🍾 Agora tira-lhe a rolha!', 4); K.diz('Agora a rolha! Dispara na rolha!', true); }
  }
  function naGorda(q, a) {
    for (const p of vivas()) { const u = gorda.u + p.du, v = gorda.v + p.dv; if (u > a - p.r && u < q.u + p.r && Math.abs(q.v - v) < p.r + 5) { ferePeca(p, q.q); return true; } }
    const dv = (q.v - gorda.v) / RV; if (Math.abs(dv) < 1 && q.u > gorda.u - RU * Math.sqrt(1 - dv * dv)) { if (Math.random() < 0.15) K.sfx('ping'); return true; } return false;
  }
  function feixe(q) { if (fase === 'luta') vivas().forEach(function (p) { if (Math.abs(gorda.v + p.dv - n.v) < 42 + p.r) ferePeca(p, q); }); }
  function passoGorda(dt, dm) {
    const g = gorda, T = A.T, casa = maxU - (D ? 250 : 265); g.t += dt; g.pecas.concat(g.rolha || []).forEach(function (p) { p.pisca = Math.max(0, (p.pisca || 0) - dt); });
    const tot = g.pecas.length * T.hp + T.hp * 1.5, v = g.pecas.reduce(function (s, p) { return s + Math.max(0, p.hp); }, 0) + (g.rolha ? Math.max(0, g.rolha.hp) : T.hp * 1.5);
    A.chefe = { nome: T.cap, v: v / tot, cor: T.g[0] }; A.obj = g.rolha ? '🍾 A rolha!' : '🔧 Peças: ' + g.pecas.filter(function (p) { return p.hp > 0; }).length;
    if (fase === 'vem') { g.u += (casa - g.u) * Math.min(1, dt * 1.6); if (g.t > 2.6) fase = 'luta'; return; }
    if (fase === 'pfff') {   // esvazia como um balão às voltas
      A.chefe = null; const q = g.t; g.u = casa * 0.4 + Math.cos(q * 5) * (230 - q * 40); g.v = Math.sin(q * 6.5) * 170; g.esv = Math.max(0.16, 1 - q * 0.3); g.gira = q * 7; if (Math.random() < dt * 40) solta(g.u, g.v, { r: 16, d: 0.6, cr: 2, cor: 'rgba(255,255,255,.7)', vx: rnd(-90, 90), vy: rnd(-90, 90) });
      if (q > 3) { bum(g.u, g.v, 50, null, 380); A.ganha('🎈 A NAVE GORDA ESVAZIOU!', 'Conseguimos! A nave gorda esvaziou e os mauzões agora são nossos amigos!'); } return;
    }
    const rai = 1 + (1 - v / tot) * 0.5 + (g.rolha ? 0.15 : 0), cheio = vivas(); g.inv -= dm * rai; g.mt += dm;
    /* barrigada: avisa a faixa, vem a correr e volta */
    if (g.modo === 'paira') {
      g.u += (casa - g.u) * Math.min(1, dm * 3); const am = 60 + A.n * 8; g.v += (Math.sin(g.t * (0.55 + A.n * 0.05)) * am - g.v) * Math.min(1, dm * 2.5);
      if (g.inv <= 0 && !g.raio && g.suga <= 0) { g.modo = 'aviso'; g.mt = 0; g.lado = n.v > 0 ? 1 : -1; K.sfx('sirene'); A.diga('⚠️ BARRIGADA! Foge para o outro lado!', 1.6); }
    } else if (g.modo === 'aviso') { g.u += (casa + 40 - g.u) * Math.min(1, dm * 4); g.v += (g.lado * 140 - g.v) * Math.min(1, dm * 5); if (g.mt > 1.35 - A.n * 0.06) { g.modo = 'corre'; g.mt = 0; K.sfx('whoosh'); } }
    else if (g.modo === 'corre') { g.u -= (760 + A.n * 35) * dm; if (g.u < minU + 40) { g.modo = 'volta'; A.treme = 14; K.sfx('boing'); } }
    else { g.u += 420 * dm; if (g.u >= casa) { g.modo = 'paira'; g.inv = rnd(9, 12) - A.n * 0.5; } }
    if (!livre()) { const du = (n.u - g.u) / (RU + 24), dv = (n.v - g.v) / (RV + 4); if (du * du + dv * dv < 1) { A.dano('💥 Que barriga tão gorda!'); const s = n.v > g.v ? 1 : -1; n.v += s * 420 * dt; n.u -= 260 * dt; } }
    /* cada peça ataca à sua maneira; só duas ou três ao mesmo tempo */
    if (g.modo === 'paira') for (const p of cheio) {
      p.cd -= dm * rai; if (p.cd > 0) continue; const u = g.u + p.du - 20, w = g.v + p.dv, a = aponta(u, w);
      if (p.k === 'canhao') { p.cd = 1.9; tiroMau(u, w, a, T.tiro * 1.15, 12); K.sfx('canhao'); }
      else if (p.k === 'leque' || p.k === 'rolha') { p.cd = p.k === 'rolha' ? 1.9 : 2.9; const q = 2 + (A.n > 1 ? 1 : 0); for (let i = -q; i <= q; i++) tiroMau(u, w, Math.PI + i * 0.27 + Math.sin(g.t * 3) * 0.14, T.tiro * 0.85, 10, '#ffb020'); K.sfx('zap'); }
      else if (p.k === 'laser') { if (g.raio || g.suga > 0) { p.cd = 0.6; continue; } p.cd = 5.2; g.raio = { p: p, t: 0 }; K.sfx('beep'); }
      else if (p.k === 'suga') { if (g.raio || g.suga > 0) { p.cd = 0.6; continue; } p.cd = 8; g.suga = 2.6; K.sfx('tornado'); A.diga('🌀 Está a sugar! Foge para trás!', 1.8); }
      else if (p.k === 'minis') { p.cd = 5.5; if (maus.length < 5) for (let i = -1; i < 2; i += 2) maus.push({ k: 'b', u: u, v: w, v0: clamp(w + i * 70, -LAD, LAD), hp: 3, t: 0, r: 22, cd: 1.5 }); K.sfx('pop'); }
    }
    if (g.raio) { const r = g.raio; r.t += dm; r.v = g.v + r.p.dv; if (r.t > 1.15 && !r.f) { r.f = 1; K.sfx('repulsor'); A.treme = 8; } if (r.f && !livre() && n.u < g.u + r.p.du) { if (Math.abs(n.v - r.v) < 24) A.dano('🔴 O laser gigante!'); else if (n.a > 0.6 && Math.abs(n.v - r.v) < 92) parteAsas(); } if (r.t > 1.95) g.raio = null; }
    if (g.suga > 0) { g.suga -= dm; const p = g.pecas.filter(function (z) { return z.k === 'suga'; })[0]; n.u += 185 * dm; n.v += clamp(g.v + p.dv - n.v, -1, 1) * 70 * dm; if (Math.random() < 0.6) { const q = rnd(-LAD, LAD); solta(n.u + rnd(-160, 120), q, { r: 4, d: 0.5, cor: '#fff', vx: 420, vy: (g.v + p.dv - q) * 1.3 }); } }
  }

  /* ---------------- escolher o herói ---------------- */
  function passoMenu(A) { for (let i = 0; i < 5; i++) if (K.tocou('h' + i) && A.D.heroi !== i) { A.D.heroi = i; A.guarda(); K.sfx('pop'); K.diz(HEROIS[i].nome.toLowerCase(), true); } }
  function menu(A, c, W, H, sa, d) {
    const r = d ? H * 0.06 : Math.min(W * 0.068, H * 0.045), y = d ? H * 0.645 : H * 0.635; if (d) K.letra(c, her().ic + ' ' + her().nome, W * 0.8, H - sa.b - 34, 18, '#fff', W * 0.34); else K.letra(c, 'O TEU HERÓI: ' + her().nome + ' ' + her().ic, W / 2, y - r * 1.75, 18, '#fff', W - 30);
    HEROIS.forEach(function (h, i) { const x = W / 2 + (i - 2) * (d ? r * 3.3 : W * 0.185), s = i === (A.D.heroi || 0); K.zona('h' + i, x - r * 1.35, y - r * 1.3, r * 2.7, r * 2.6); K.circ(c, x, y, r * 1.25, s ? '#ffd166' : 'rgba(255,255,255,.25)'); cabeca(c, x, y + r * 0.1, r * 0.92, i); });
  }
  // cabeça de Lego dos nossos heróis
  function cabeca(c, x, y, r, i) {
    const h = HEROIS[i], dark = '#15171f'; c.save(); c.translate(x, y); c.scale(r / 20, r / 20); K.caixa(c, -7, -23, 14, 8, 2, i === 3 ? '#7c3f1d' : h.cor, h.cor2, 1.5); K.caixa(c, -15, -16, 30, 31, 8, i === 3 ? '#f2c94c' : h.cor, h.cor2, 2);
    if (i === 0) { c.strokeStyle = h.cor2; c.lineWidth = 1.2; c.beginPath(); for (let a = 0; a < 8; a++) { c.moveTo(0, 0); c.lineTo(Math.cos(a * TAU / 8) * 14, Math.sin(a * TAU / 8) * 14); } c.arc(0, 0, 8, 0, TAU); c.stroke(); }
    if (i === 1) { K.caixa(c, -14, -7, 28, 10, 4, '#15803d', dark, 1.5); K.poli(c, [[2, -15], [-5, -8], [0, -8], [-3, -3], [6, -10], [1, -10]], '#ffe066'); }
    if (i === 2) { K.poli(c, [[-15, -12], [-13, -28], [-4, -16]], h.cor, h.cor2, 1.5); K.poli(c, [[15, -12], [13, -28], [4, -16]], h.cor, h.cor2, 1.5); K.caixa(c, -11, 4, 22, 10, 4, '#f2c94c'); }
    if (i === 3) { c.fillStyle = '#7c3f1d'; c.beginPath(); c.moveTo(-17, 8); c.lineTo(-17, -12); c.quadraticCurveTo(0, -26, 17, -12); c.lineTo(17, 8); c.lineTo(12, -7); c.lineTo(-12, -7); c.fill(); K.caixa(c, -13, -5, 26, 9, 4, h.cor, h.cor2, 1); }
    if (i === 4) { K.caixa(c, -12, -8, 24, 11, 4, '#1f2937'); K.circ(c, -19, 0, 4, '#9ca3af', dark, 1); K.circ(c, 19, 0, 4, '#9ca3af', dark, 1); }
    [-1, 1].forEach(function (l) { c.fillStyle = i === 4 ? '#67e8f9' : '#fff'; c.beginPath(); c.ellipse(l * 6, -2, i === 0 ? 5 : 3.6, i === 0 ? 4 : 3, l * (i === 0 ? -0.5 : 0), 0, TAU); c.fill(); if (i === 3 || i === 1) K.circ(c, l * 6, -2, 1.7, dark); });
    c.strokeStyle = i === 4 ? '#fff' : dark; c.lineWidth = 1.8; if (i !== 0) { c.beginPath(); c.arc(0, 6, 5, 0.25, Math.PI - 0.25); c.stroke(); } c.restore();
  }

  /* ---------------- desenhar ---------------- */
  function pino(c, x, y, r, cor) { K.circ(c, x + 1.5, y + 2, r, 'rgba(0,0,0,.22)'); K.circ(c, x, y, r, cor); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.25, r * 0.55, 0, TAU); c.fill(); }
  function tijolo(c, x, y, w, h, cor, pu, pv) { K.caixa(c, x + 5, y + 7, w, h, 4, 'rgba(0,0,0,.25)'); K.caixa(c, x, y, w, h, 4, cor, K.tom(cor, 0.62), 2); for (let i = 0; i < pu; i++) for (let j = 0; j < pv; j++) pino(c, x + w * (i + 0.5) / pu, y + h * (j + 0.5) / pv, Math.min(w / pu, h / pv) * 0.27, K.tom(cor, 1.1)); }
  function direito(c, u, v, fn) { c.save(); c.translate(u, v); if (!D) c.rotate(Math.PI / 2); fn(); c.restore(); }
  function emo(c, ic, u, v, s) { direito(c, u, v, function () { K.emoji(c, ic, 0, 0, s); }); }

  // chão de Lego visto de cima, a passar por baixo
  function chao(c, t) {
    const T = A.T, Z = 150, U0 = -maxU - (D ? 60 : 460), i0 = Math.floor((U0 + rola) / Z), i1 = Math.ceil((maxU + 60 + rola) / Z), hz = U.hz, n0 = A.n;
    for (let i = i0; i <= i1; i++) for (let j = -2; j < 2; j++) {
      const u = i * Z - rola, v = j * Z, a = hz(i, j + 5), b = hz(i + 40, j);
      if (n0 === 4) { for (let q = 0; q < 3; q++) K.circ(c, u + hz(i, j * 3 + q) * Z, v + hz(i + 9, j * 3 + q) * Z, 1 + hz(q, i) * 1.8, '#ffe9a0'); if (a > 0.86) { const r = 26 + b * 26, cor = ['#d8895a', '#5aa0d8', '#c084fc'][Math.floor(b * 3)]; K.circ(c, u + 75, v + 75, r, cor); pino(c, u + 68, v + 66, r * 0.28, K.tom(cor, 1.15)); pino(c, u + 84, v + 86, r * 0.2, K.tom(cor, 1.15)); } continue; }
      c.fillStyle = K.tom(T.chao, (i + j) % 2 ? 1 : 0.95); c.fillRect(u - 0.5, v - 0.5, Z + 1, Z + 1);
      if (n0 === 1) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.beginPath(); c.arc(u + 75, v + 70 + Math.sin(t + i) * 8, 22, 0.3, 2.3); c.stroke(); if (a > 0.72) { K.circ(c, u + 75, v + 75, 54, '#e9d48b'); K.circ(c, u + 75, v + 75, 37, '#5fae58'); pino(c, u + 65, v + 68, 8, '#77c46c'); pino(c, u + 88, v + 82, 8, '#77c46c'); } else if (a < 0.12) tijolo(c, u + 40, v + 60, 64, 26, '#f4f4f4', 3, 1); continue; }
      c.fillStyle = 'rgba(0,0,0,.07)'; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(u + 37 + (q % 2) * 75, v + 37 + (q >> 1) * 75, 11, 0, TAU); c.fill(); }
      if (n0 === 0) { if (((j % 2) + 2) % 2 === 0) { c.fillStyle = '#565c68'; c.fillRect(u - 1, v - 22, Z + 2, 44); c.fillStyle = '#ffe066'; c.fillRect(u + 20, v - 2, 46, 4); c.fillRect(u + 95, v - 2, 46, 4); } if (a > 0.35) tijolo(c, u + 24, v + 34, 62 + b * 44, 52 + a * 34, ['#e2574c', '#f4f1e6', '#4a90e2', '#f2c230'][Math.floor(b * 4)], 3, 2); else { pino(c, u + 52, v + 74, 24, '#3f8f49'); pino(c, u + 100, v + 88, 19, '#4aa354'); } }
      else if (n0 === 2) { if (a > 0.5) { K.poli(c, [[u + 20, v + 75], [u + 75, v + 20], [u + 130, v + 75], [u + 75, v + 130]], '#b9d2e8'); pino(c, u + 75, v + 75, 24, '#ffffff'); } else if (a < 0.2) tijolo(c, u + 40, v + 50, 58, 46, '#9a5b3c', 2, 2); }
      else if (a > 0.45) { K.circ(c, u + 75, v + 75, 46, '#2f1a1a'); K.circ(c, u + 75, v + 75, 33 + Math.sin(t * 2 + i * 3) * 3, '#ff6a1a'); K.circ(c, u + 75, v + 75, 18, '#ffd166'); } else tijolo(c, u + 34, v + 44, 74, 58, '#5d3a3a', 2, 2);
    }
    if (n0 === 3 || n0 === 2) { c.fillStyle = n0 === 3 ? '#ffb020' : '#fff'; for (let i = 0; i < 26; i++) { const l = maxU * 2 + 500, u = ((hz(i, 2) * l - t * (110 + i * 6)) % l + l) % l - maxU - 440; c.globalAlpha = 0.7; c.beginPath(); c.arc(u, (hz(i, 4) - 0.5) * 560 + Math.sin(t + i) * 20, 2 + hz(i, 6) * 2, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  }

  // a nossa: fininha, comprida e com umas asas enormes que se fecham
  function fininha(c, t) {
    const h = her(), a = n.a, somb = n.pod > 0 && A.D.heroi === 2; if (A.inv > 0 && A.fase === 'joga' && Math.sin(t * 34) > 0.3) return;
    c.save(); c.translate(n.u, n.v); c.save(); c.translate(-12, 20); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 54, 8, 0, 0, TAU); c.fill(); if (n.parte <= 0) { c.beginPath(); c.ellipse(-8, 0, 9, 84 * a + 8, 0, 0, TAU); c.fill(); } c.restore();
    if (somb) c.globalAlpha = 0.45; c.rotate(n.incl * 0.07);
    K.poli(c, [[-50, -6], [-72 - Math.random() * 22, 0], [-50, 6]], '#ffb020'); K.poli(c, [[-50, -3], [-62 - Math.random() * 12, 0], [-50, 3]], '#fff6c8');
    if (n.parte <= 0) [-1, 1].forEach(function (l) {   // asas: abertas ficam de lado, fechadas deitam-se para trás
      c.save(); c.translate(4, l * 5); c.scale(1, l); c.rotate((1 - a) * 1.42); K.poli(c, [[10, 0], [2, 82], [-9, 88], [-12, 82], [-20, 0]], h.cor, h.cor2, 2); K.poli(c, [[3, 10], [-2, 74], [-6, 74], [-8, 10]], 'rgba(255,255,255,.35)'); for (let i = 0; i < 4; i++) pino(c, -6, 15 + i * 17, 4, K.tom(h.cor, 1.25)); K.caixa(c, -10, 70, 30, 8, 3, '#e5e7eb', '#4b5563', 1.5); K.circ(c, 20, 74, 3.5, '#ff5c5c'); c.restore();
    });
    K.poli(c, [[-38, -4], [-54, -17], [-50, 0], [-54, 17], [-38, 4]], h.cor, h.cor2, 2);
    const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a9b4c4'); K.poli(c, [[62, 0], [38, -6], [-10, -9], [-50, -6], [-50, 6], [-10, 9], [38, 6]], g, '#4b5563', 2); K.poli(c, [[62, 0], [42, -5], [42, 5]], h.cor, h.cor2, 1.5);
    direito(c, 6, 0, function () { cabeca(c, 0, 0, 13, clamp(A.D.heroi || 0, 0, 4)); }); c.fillStyle = 'rgba(160,220,255,.3)'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(6, 0, 21, 15, 0, 0, TAU); c.fill(); c.stroke();
    if (n.arr > 0) { c.strokeStyle = 'rgba(160,230,255,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(4, 0, 74, 24, 0, 0, TAU); c.stroke(); } c.restore();
  }

  function mini(c, m, t) {
    const T = A.T, cor = m.pisca > 0 ? '#ffffff' : T.g[0], r = m.r; c.save(); c.translate(m.u, m.v);
    if (m.k === 'k' && m.t < 0.95) { c.globalAlpha = 0.35 + 0.3 * Math.sin(t * 24); c.fillStyle = '#ff4040'; c.fillRect(-maxU * 2 - 400, -17, maxU * 2 + 400, 34); c.globalAlpha = 1; }
    K.circ(c, -6, 14, r, 'rgba(0,0,0,.2)');
    if (m.k === 'm') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; K.circ(c, Math.cos(a) * r, Math.sin(a) * r, 5, '#4d7c0f'); } K.circ(c, 0, 0, r, m.pisca > 0 ? '#fff' : '#84cc16', '#365314', 3); pino(c, 0, 0, 8, '#bef264'); c.restore(); return; }
    if (m.k === 'k') K.poli(c, [[r, -8], [r + 22 + Math.random() * 12, 0], [r, 8]], '#ffb020');
    K.caixa(c, -6, -r - 8, 14, r * 2 + 16, 4, T.g[1]); K.circ(c, 0, 0, r, cor, T.g[1], 3); pino(c, 9, -9, 4.5, cor); pino(c, 9, 9, 4.5, cor); if (m.k === 't') { K.caixa(c, -r - 15, -6, 22, 12, 3, '#4b5563', '#1f2937', 2); }
    direito(c, -4, 0, function () { K.caixa(c, -9, -9, 18, 18, 5, '#f2c94c', '#7a5a00', 1.5); K.caixa(c, -9, -5, 18, 6, 2, '#1f2937'); K.circ(c, -4, -2, 1.8, '#fff'); K.circ(c, 4, -2, 1.8, '#fff'); }); c.restore();
  }
  function muro(c, m) {
    const cor = ['#e2574c', '#f2c230', '#7fa9d4', '#8a4a3a', '#7c6ad0'][A.n], h = 46; for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const v = l > 0 ? m.v + m.m + i * h : m.v - m.m - (i + 1) * h; if (v > 330 || v < -380) break; tijolo(c, m.u - 30, v, 60, h - 1, K.tom(cor, i % 2 ? 1 : 0.88), 2, 1); }
    c.globalAlpha = 0.5 + 0.4 * Math.sin(A.tt * 10); for (let i = 0; i < 3; i++) K.poli(c, [[m.u - 60 - i * 26, m.v], [m.u - 74 - i * 26, m.v - 15], [m.u - 66 - i * 26, m.v], [m.u - 74 - i * 26, m.v + 15]], '#ffe066'); c.globalAlpha = 1;
  }

  // a dos mauzões: gorda, gorda, gorda, com umas asinhas pequeninas
  function gordona(c, t) {
    const g = gorda, T = A.T, e = g.esv || 1, res = 1 + Math.sin(t * 2.4) * 0.018, cor = T.g[0], esc = T.g[1]; c.save(); c.translate(g.u, g.v);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(-16, 30, RU * e, RV * e, 0, 0, TAU); c.fill(); if (g.gira) c.rotate(g.gira); c.scale(e * res, e * (2 - res));
    [-1, 1].forEach(function (l) { c.save(); c.scale(1, l); K.poli(c, [[40, RV - 24], [52, RV + 24], [8, RV + 28], [-8, RV - 12]], K.tom(cor, 0.8), esc, 4); K.poli(c, [[RU - 22, 60], [RU + 30, 48], [RU + 34, 92], [RU - 36, 104]], '#6b7280', '#1f2937', 3); K.poli(c, [[RU + 32, 52], [RU + 62 + Math.random() * 24, 70], [RU + 32, 88]], '#ffb020'); c.restore(); });
    const gr = c.createRadialGradient(-50, -60, 20, 0, 0, RV); gr.addColorStop(0, K.tom(cor, 1.3)); gr.addColorStop(0.55, cor); gr.addColorStop(1, K.tom(cor, 0.6)); c.fillStyle = gr; c.strokeStyle = esc; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, RU, RV, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = esc; c.globalAlpha = 0.45; c.lineWidth = 4; [-0.55, 0.5].forEach(function (q) { c.beginPath(); c.ellipse(RU * q, 0, 16, RV * Math.sqrt(1 - q * q) - 3, 0, 0, TAU); c.stroke(); }); c.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26; pino(c, Math.cos(a) * RU * 0.76, Math.sin(a) * RV * 0.77, 11, K.tom(cor, 1.1)); }
    K.circ(c, 6, 0, 66, '#374151', '#111827', 5); direito(c, 6, 0, function () {   // o capitão na cúpula
      const z = g.esv ? 1 : 0, b = Math.sin(t * 5) * 2; K.caixa(c, -17, -49 + b, 34, 12, 3, esc); K.caixa(c, -31, -40 + b, 62, 62, 15, T.pele, K.tom(T.pele, 0.55), 3); K.caixa(c, -38, 20, 76, 30, 10, esc);
      if (A.n === 1) { K.poli(c, [[-28, -38 + b], [-30, -62 + b], [-14, -48 + b], [0, -66 + b], [14, -48 + b], [30, -62 + b], [28, -38 + b]], '#ffd166', '#8a6200', 2); } else if (A.n === 0) { K.circ(c, 13, -12 + b, 13, 'rgba(255,255,255,.35)', '#ffd166', 3); } else if (A.n === 2) { K.caixa(c, -32, -30 + b, 64, 10, 4, '#e5f3ff', '#5b8fb5', 2); } else if (A.n === 3) { K.caixa(c, -34, -46 + b, 68, 15, 5, '#1f2937', '#ffd166', 2); } else { K.circ(c, -23, -50 + b, 7, '#ffd166'); K.circ(c, 23, -50 + b, 7, '#ffd166'); c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.beginPath(); c.moveTo(-16, -38 + b); c.lineTo(-23, -48 + b); c.moveTo(16, -38 + b); c.lineTo(23, -48 + b); c.stroke(); }
      [-1, 1].forEach(function (l) { K.circ(c, l * 13, -12 + b, 8, '#fff'); K.circ(c, l * 13 + (z ? Math.cos(t * 20) * 3 : 0), -11 + b, 4, '#15171f'); if (!z) { c.strokeStyle = '#15171f'; c.lineWidth = 4; c.beginPath(); c.moveTo(l * 22, -26 + b); c.lineTo(l * 6, -20 + b); c.stroke(); } });
      c.strokeStyle = '#15171f'; c.lineWidth = 3.5; c.beginPath(); if (z) c.arc(0, 10 + b, 7, 0, TAU); else c.arc(0, 16 + b, 11, Math.PI + 0.3, -0.3); c.stroke();
    }); c.fillStyle = 'rgba(170,225,255,.22)'; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(6, 0, 62, 0, TAU); c.fill(); c.stroke();
    c.restore(); if (fase === 'pfff') return;
    g.pecas.concat(g.rolha || []).forEach(function (p) {
      const u = g.u + p.du, v = g.v + p.dv; if (p.hp <= 0) { K.circ(c, u + 8, v, 17, '#1f2937'); if (Math.random() < 0.1) solta(u, v, { r: 8, d: 0.7, cr: 2, cor: 'rgba(90,90,100,.6)', vx: 30, vy: rnd(-20, 20) }); return; }
      c.save(); c.translate(u, v); const cl = p.pisca > 0 ? '#fff' : null;
      if (p.k === 'rolha') { K.caixa(c, -26, -24, 50, 48, 9, cl || '#c98d4f', '#6b4420', 4); K.caixa(c, -34, -29, 15, 58, 6, cl || '#e0ab6e', '#6b4420', 3); }
      else { K.caixa(c, -14, -21, 36, 42, 7, cl || '#4b5563', '#111827', 3); if (p.k === 'canhao') K.caixa(c, -38, -11, 32, 22, 5, cl || '#6b7280', '#111827', 3); else if (p.k === 'leque') [-0.5, 0, 0.5].forEach(function (a) { c.save(); c.rotate(a); K.caixa(c, -36, -6, 26, 12, 3, cl || '#f59e0b', '#111827', 2); c.restore(); }); else if (p.k === 'laser') { K.caixa(c, -34, -8, 24, 16, 4, cl || '#991b1b', '#111827', 2); K.circ(c, -34, 0, 9, '#ff4040', '#fff', 2); } else if (p.k === 'suga') { c.save(); c.scale(0.55, 1); K.circ(c, -44, 0, 27, cl || '#111827', '#9ca3af', 5); c.restore(); } else K.circ(c, -18, 0, 15, cl || '#22d3ee', '#111827', 3); emo(c, IC[p.k], 8, 0, 19); }
      c.restore(); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(u - 20, v + 27, 40, 6); c.fillStyle = '#4ade80'; c.fillRect(u - 20, v + 27, 40 * Math.max(0, p.hp / p.max), 6);
    });
  }

  function pinta(A, c, t, W, H) {
    if (!n) return; medidas(); if (A.fase === 'menu') { rola += 2; n.u = D ? -maxU * 0.55 : minU + 60; n.v = Math.sin(t) * 40; n.a = 0.5 + 0.5 * Math.sin(t * 0.8); } c.fillStyle = A.T.chao; c.fillRect(0, 0, W, H);
    A.mundo(c, function (c) {
      c.save(); if (!D) c.rotate(-Math.PI / 2); chao(c, t); const g = gorda;
      maus.forEach(function (m) { if (m.k === 'p') muro(c, m); });
      if (g && g.modo === 'aviso') { c.globalAlpha = 0.4 + 0.2 * Math.sin(t * 16); c.fillStyle = '#ff2020'; c.fillRect(-maxU - 500, g.v - RV, maxU + 500 + g.u, RV * 2); c.globalAlpha = 1; c.fillStyle = '#ffe066'; c.fillRect(-maxU - 500, g.v - RV, maxU + 500 + g.u, 6); c.fillRect(-maxU - 500, g.v + RV - 6, maxU + 500 + g.u, 6); c.globalAlpha = 1; emo(c, '⚠️', g.u - RU - 90, g.v, 60); }
      if (g) gordona(c, t);
      if (g && g.raio && g.raio.v != null) { const r = g.raio, u1 = g.u + r.p.du - 34, u0 = -maxU - 500; if (r.f) { [[26, 'rgba(255,60,60,.45)'], [17, '#ff5050'], [8, '#fff']].forEach(function (q) { const w = q[0] * (0.9 + Math.random() * 0.2); c.fillStyle = q[1]; c.fillRect(u0, r.v - w, u1 - u0, w * 2); }); } else { c.globalAlpha = 0.35 + 0.35 * Math.sin(r.t * 26); c.fillStyle = '#ff4040'; c.fillRect(u0, r.v - 24, u1 - u0, 48); c.globalAlpha = 1; } }
      maus.forEach(function (m) { if (m.k !== 'p') mini(c, m, t); });
      if (prenda) { K.circ(c, prenda.u, prenda.v, 24 + Math.sin(t * 6) * 3, 'rgba(255,255,255,.4)', '#ffe066', 3); emo(c, prenda.ic, prenda.u, prenda.v, 30); }
      if (n.pod > 0 && A.D.heroi === 3) [[38, 'rgba(236,72,153,.4)'], [24, '#f472b6'], [11, '#fff']].forEach(function (q) { const w = q[0] * (0.9 + Math.random() * 0.2); c.fillStyle = q[1]; c.fillRect(n.u + 55, n.v - w, maxU + 200 - n.u, w * 2); });
      meus.forEach(function (q) { K.caixa(c, q.u - 20, q.v - 5, 36, 10, 5, 'rgba(120,255,170,.45)'); K.caixa(c, q.u - 16, q.v - 2.5, 30, 5, 2.5, '#eafff2'); });
      fogs.forEach(function (f) { if (f.t < 0) return; c.save(); c.translate(f.u, f.v); c.rotate(f.a); K.caixa(c, -14, -5, 24, 10, 4, '#f3f4f6', '#6b7280', 1.5); K.poli(c, [[9, -6], [20, 0], [9, 6]], '#ef4444'); c.restore(); });
      if (A.fase !== 'menu' || D) fininha(c, t);
      seus.forEach(function (q) { K.circ(c, q.u, q.v, q.r + 4, 'rgba(255,255,255,.85)'); K.circ(c, q.u, q.v, q.r, q.cor, '#5b0f0f', 2); K.circ(c, q.u - 3, q.v - 3, q.r * 0.35, '#fff'); });
      if (n.pod > 0 && A.D.heroi === 0) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; const q = maxU * 0.5; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.moveTo(q, 0); c.lineTo(q + Math.cos(a) * 900, Math.sin(a) * 900); } for (let r = 50; r < 620; r += 70) { c.moveTo(q + r, 0); for (let i = 1; i <= 14; i++) { const a = i / 14 * TAU; c.lineTo(q + Math.cos(a) * r, Math.sin(a) * r); } } c.stroke(); }
      if (n.raio > 0) { n.raio -= 1 / 60; c.strokeStyle = '#fff27a'; c.lineWidth = 7; maus.map(function (m) { return [m.u, m.v]; }).concat(vivas().map(function (p) { return [g.u + p.du, g.v + p.dv]; }), [[maxU, -120], [maxU, 120]]).forEach(function (q) { c.beginPath(); c.moveTo(n.u + 50, n.v); for (let i = 1; i < 6; i++) c.lineTo(K.lerp(n.u + 50, q[0], i / 6) + rnd(-14, 14), K.lerp(n.v, q[1], i / 6) + rnd(-26, 26)); c.lineTo(q[0], q[1]); c.stroke(); }); }
      c.restore();
    });
  }
  S.ver = function () { return { n: n, maus: maus, seus: seus, gorda: gorda, fase: fase, minU: minU, maxU: maxU, D: D, vivas: vivas, prenda: prenda, LAD: LAD, mete: function (f) { fase = f; } }; };
})();
