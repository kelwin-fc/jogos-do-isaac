/* OS SALVADORES DE ANIMAIS (ditado do Isaac por voz, 2026-12-24: "aqueles que têm pistolas para salvar os animais...
   Podemos fazer um jogo disso?"). Somos veterinários de animais selvagens: a espingarda dispara um dardo que só dá
   soninho, tratamos o animal enquanto dorme, e ele volta para a natureza.
   - SEGUIR: o animal ouve e vê. A correr assusta-se depressa; agachado quase nada; escondido num arbusto, nada.
     Se o olho encher, ele foge; os ferozes (leão, tigre, ursos, lobo) rugem e correm para nós: é preciso saltar.
   - ESTÁTUA: às vezes levanta a cabeça e olha (👀): quem se mexer é visto; parado e agachado, não.
   - DARDO: segurar 🎯 enche a força, largar dispara. O dardo cai em arco e o vento empurra-o. Os animais grandes
     precisam de mais dardos, e se demorar o primeiro perde o efeito.
   - TRATAR: escolher a ferramenta certa e tocar na ferida, antes de ele acordar. A ferida limpa-se primeiro e só
     depois leva a ligadura; o remédio dá-se quando o ponteiro está no verde.
   - Se acordar a meio, afasta-se e o que já está tratado fica tratado. Sem dardos, o Zé traz mais. Nunca se perde.
   Desenhos dos animais em js/animais.js, pessoas em js/humano.js. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, HP = Math.PI / 2, GUARDA = 'isaac-salvadores', L = 3800, GD = 620, ANG = 0.3;
  const K = G.kit('salvadores', { mira: 'fire', salta: 'jump', agacha: 'down' }, { salta: 0, agacha: 1, mira: 2 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, tom = K.tom;
  const TERRAS = [
    { nome: '🦁 A SAVANA', ids: ['zebra', 'girafa', 'leao', 'elefante', 'rino'], ceu: ['#f2a65a', '#ffe9b8'], longe: '#c98f5a', chao: ['#d9b364', '#a87b3a'], moita: '#a8a03c', arv: 'acacia' },
    { nome: '🌲 A FLORESTA', ids: ['raposa', 'veado', 'lobo', 'urso'], ceu: ['#7cc0e8', '#e6f6ec'], longe: '#6f9f7c', chao: ['#7fae57', '#3f6b35'], moita: '#3f8a3f', arv: 'pinheiro' },
    { nome: '🎋 A SELVA', ids: ['panda', 'tigre', 'elefante', 'tigre'], ceu: ['#8fd3c1', '#eefbd9'], longe: '#5fa07a', chao: ['#5f9a4a', '#2f5a30'], moita: '#2f8a4a', arv: 'bambu' },
    { nome: '❄️ A NEVE', ids: ['raposa', 'lobo', 'veado', 'polar'], ceu: ['#86aedb', '#f3f9ff'], longe: '#b9cde2', chao: ['#f4f8fd', '#a9bdd6'], moita: '#7f9fb0', arv: 'nevado', neve: true }
  ];
  const NOME = { zebra: 'a zebra', girafa: 'a girafa', leao: 'o leão', elefante: 'o elefante', rino: 'o rinoceronte', raposa: 'a raposa', veado: 'o veado', lobo: 'o lobo', urso: 'o urso', panda: 'o panda', tigre: 'o tigre', polar: 'o urso polar' };
  const DOSE = { zebra: 1, girafa: 2, leao: 2, elefante: 3, rino: 3, raposa: 1, veado: 1, lobo: 1, urso: 2, panda: 1, tigre: 2, polar: 2 }, FEROZ = { leao: 1, tigre: 1, urso: 1, polar: 1, lobo: 1, rino: 1 };
  const VEL = { zebra: 520, girafa: 430, leao: 500, elefante: 380, rino: 440, raposa: 480, veado: 540, lobo: 500, urso: 430, panda: 300, tigre: 520, polar: 440 };
  const CORPO = { alt: 126, cab: 1.15, forte: 0.42, pele: '#e8b48c', camisola: '#c9b184', manga: 'curta', calca: '#5d6b45', sapato: '#5a3a24', bota: '#5a3a24', cabelo: '#4a2c17', corte: 'menino', humor: 'feliz', peito: colete, cabeca: chapeu };
  const FERR = { limpa: { ic: '🧽', nome: 'LIMPAR' }, pinca: { ic: '🤏', nome: 'TIRAR' }, corta: { ic: '✂️', nome: 'CORTAR' }, liga: { ic: '🩹', nome: 'LIGADURA' }, remedio: { ic: '💉', nome: 'REMÉDIO' } };
  const MALES = {
    espinho: { passos: [['pinca', 3], ['liga', 1]], txt: 'um espinho' }, ferida: { passos: [['limpa', 4], ['liga', 1]], txt: 'uma ferida' }, lama: { passos: [['limpa', 5]], txt: 'lama que faz comichão' },
    corda: { passos: [['corta', 3], ['limpa', 2]], txt: 'uma corda presa' }, febre: { passos: [['remedio', 1]], txt: 'febre' }
  };
  let D, T, fase, ft, tempo, p, a, moitas, arvs, dardos, dardo, forca, vento, ze, cam, males, ferr, sono, sonoM, erro, fugas, erros, fais, abana, viu, gasto;

  function colete(c) { c.fillStyle = '#4f7a3a'; c.beginPath(); c.moveTo(-12, -112); c.quadraticCurveTo(-14, -90, -11, -74); c.lineTo(9, -74); c.quadraticCurveTo(14, -92, 10, -112); c.closePath(); c.fill(); c.fillStyle = '#fff'; K.rr(c, -5, -101, 13, 13, 3); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-0.4, -99, 3.6, 9); c.fillRect(-3.2, -96.3, 9.2, 3.6); }
  function chapeu(c) { const g = c.createLinearGradient(0, -20, 0, -5); g.addColorStop(0, '#e2cd9c'); g.addColorStop(1, '#a88a55'); c.fillStyle = g; c.beginPath(); c.ellipse(1, -7.4, 17, 3.4, 0.05, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-9.6, -7.6); c.bezierCurveTo(-10, -20, 9, -21, 10.4, -7.6); c.closePath(); c.fill(); c.fillStyle = '#5d6b45'; c.fillRect(-9.8, -10.4, 20, 2.8); }
  function arma(c) { c.fillStyle = '#7a4c2b'; c.beginPath(); c.moveTo(-14, 5); c.lineTo(-15, -3); c.lineTo(8, -5); c.lineTo(8, 1); c.closePath(); c.fill(); c.fillStyle = '#3d4654'; K.rr(c, 4, -5.4, 42, 4.6, 2); c.fill(); c.fillStyle = '#5b6678'; K.rr(c, 4, -10.4, 15, 4, 2); c.fill(); c.fillStyle = '#4cc9f0'; K.rr(c, 44, -5.8, 8, 5.4, 2); c.fill(); }
  function lim(x) { return clamp(x, 60, L - 60); }
  function po(x, y, n, cor) { for (let i = 0; i < n; i++) fais.push({ x: x + rnd(-14, 14), y: y + rnd(-8, 0), vx: rnd(-70, 70), vy: rnd(-90, -10), t: 0, d: rnd(0.4, 0.8), r: rnd(5, 12), cor: cor || 'rgba(215,195,150,.6)' }); if (fais.length > 160) fais.splice(0, 40); }

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(0, g.n || 0), salvos: g.salvos || {} }; K.reset(); tempo = 0; viu = {}; missao(); };
  S.exit = function () { K.guarda(GUARDA, D); };
  function terra(n) { let i = 0, m = n % 17; while (m >= TERRAS[i].ids.length) { m -= TERRAS[i].ids.length; i++; } return [i, m]; }
  function dif() { return Math.min(16, D.n); }
  function missao() {
    const q = terra(D.n); T = TERRAS[q[0]]; const id = T.ids[q[1]], n = dif(); fase = 'chama'; ft = 0; fais = []; abana = 0; fugas = 0; erros = 0; dardo = null; dardos = 5; forca = -1; ze = null; cam = null; ferr = null; erro = 0; gasto = 0;
    p = { x: 260, y: 0, v: 0, vy: 0, dir: 1, f: 0, chao: true, cai: 0, inv: 0, ag: false, tiro: 0 };
    a = { id: id, x: rnd(1500, 2300), dir: Math.random() < 0.5 ? 1 : -1, st: 'come', c: rnd(2, 4), f: 0, k: 0, medo: 0, dose: 0, doseT: 0, come: 1, alerta: 0, tonto: 0 };
    moitas = []; for (let x = 420; x < L - 200; x += rnd(210, 330)) moitas.push({ x: x, h: rnd(74, 96), s: Math.floor(rnd(0, 99)) }); arvs = []; for (let x = -200; x < L + 400; x += rnd(190, 380)) arvs.push({ x: x, h: rnd(190, 320), s: Math.floor(rnd(0, 99)) });
    vento = Math.round(rnd(-1, 1) * (20 + n * 9)); const nm = Math.min(5, 2 + Math.floor((n + 1) / 3)), l = ['espinho', 'ferida', 'lama', 'corda', 'febre'], lug = [[-0.78, 0.05], [-0.38, -0.42], [-0.02, 0.4], [0.36, -0.42], [0.72, 0.3]].sort(function () { return Math.random() - 0.5; }); males = [];
    for (let i = 0; i < nm; i++) { const t = i === 0 ? l[D.n % 5] : K.esc(l.filter(function (k) { return !males.some(function (m) { return m.t === k; }); })); males.push({ t: t, u: lug[i][0], v: lug[i][1], i: 0, n: 0, ok: false, s: rnd(0, 6) }); }
    K.diz('Socorro! ' + NOME[id][0].toUpperCase() + NOME[id].slice(1) + ' tem ' + MALES[males[0].t].txt + '! Vamos salvar!', true);
  }

  /* ---------------- seguir o animal ---------------- */
  function escondido() { return p.ag && p.chao && moitas.some(function (m) { return Math.abs(m.x - p.x) < 52; }); }
  function alcance(f) { return 300 + 540 * f; }
  function arco(f) { const v = alcance(f), y0 = p.y - (p.ag ? 58 : 92); return { x: p.x + p.dir * 58, y: y0, vx: Math.cos(ANG) * v * p.dir, vy: -Math.sin(ANG) * v }; }
  function eu(dt) {
    const e = K.eixo('mov'), carrega = K.segura('mira') && dardos > 0 && !dardo && p.cai <= 0 && fase === 'segue'; p.cai = Math.max(0, p.cai - dt); p.inv = Math.max(0, p.inv - dt); p.tiro = Math.max(0, p.tiro - dt); p.ag = p.chao && p.cai <= 0 && (K.segura('agacha') || e.y > 0.55);
    const vm = p.cai > 0 ? 0 : forca >= 0 ? 40 : p.ag ? 105 : 285, quer = Math.abs(e.x) > 0.22 ? Math.sign(e.x) : 0; if (quer && p.cai <= 0) p.dir = quer; p.v = lerp(p.v, quer * vm, Math.min(1, dt * 9)); p.x = lim(p.x + p.v * dt); p.f += Math.abs(p.v) * dt * 0.034;
    if (K.tocou('salta') && p.chao && p.cai <= 0) { p.vy = -820; p.chao = false; forca = -1; K.sfx('hop'); } if (!p.chao) { p.vy += 1900 * dt; p.y += p.vy * dt; if (p.y >= 0) { p.y = 0; p.vy = 0; p.chao = true; po(p.x, 0, 3); } }
    if (carrega && p.chao) { if (forca < 0) { forca = 0; p.sobe = 1; } forca += p.sobe * dt * (0.7 + dif() * 0.045); if (forca >= 1) { forca = 1; p.sobe = -1; } if (forca <= 0) { forca = 0; p.sobe = 1; } }
    else if (forca >= 0) { if (p.chao && p.cai <= 0 && fase === 'segue') { const q = arco(forca); dardo = { x: q.x, y: q.y, vx: q.vx, vy: q.vy, t: 0 }; dardos--; p.tiro = 0.25; K.sfx('pew'); } forca = -1; }
  }
  function visao() { return 560 + dif() * 12; }
  function animal(dt) {
    const d = p.x - a.x, dist = Math.abs(d), n = dif(), vel = VEL[a.id], par = 190; a.c -= dt; if (a.dose > 0 && a.st !== 'sono') { a.doseT -= dt; if (a.doseT <= 0) { a.dose = 0; K.banner('💤 O SONO PASSOU!', 1400); K.diz('Demorámos muito! O soninho passou!', true); } } a.tonto = lerp(a.tonto, a.st === 'sono' ? 1 : a.dose / DOSE[a.id] * 0.6, Math.min(1, dt * 3));
    let k = 0, come = 0, al = clamp(a.medo * 1.4, 0, 1);
    if (a.st === 'come' || a.st === 'anda' || a.st === 'olha') {
      if (a.c <= 0) { if (a.st !== 'olha' && dist < 1000 && Math.random() < 0.6 + n * 0.02) { a.st = 'olha'; a.c = 2 + Math.min(1, n * 0.06); a.o = 0; a.dir = Math.sign(d) || 1; K.sfx('ping'); if (n < 4) K.diz('Está a olhar! Quieto, como uma estátua!', true); } else if (a.st === 'come') { a.st = 'anda'; a.c = rnd(1.4, 3.2); a.dir = a.x < 700 ? 1 : a.x > L - 600 ? -1 : Math.random() < 0.5 ? 1 : -1; } else { a.st = 'come'; a.c = Math.max(1.5, rnd(2.4, 4.4) - n * 0.09); } }
      if (a.st === 'olha') { a.o += dt; al = 1; }
      if (a.medo < 0.35) { if (a.st === 'anda') { a.x = lim(a.x + a.dir * (62 + n * 3) * (1 - a.tonto * 0.5) * dt); k = 0.42; } else if (a.st === 'come') come = 1; }
      // o que ele ouve e vê
      let g = 0; if (dist < visao() && !escondido()) { const perto = 1 - dist / visao(), barulho = !p.chao ? 1 : Math.abs(p.v) > 150 ? 0.95 : p.ag ? (Math.abs(p.v) > 30 ? 0.2 : 0.1) + n * 0.012 : Math.abs(p.v) > 30 ? 0.55 : 0.3; g = (0.25 + perto) * barulho * (Math.sign(d) === a.dir ? 1.15 : 0.6) * (0.85 + n * 0.035); if (dist < par * 0.8) g += p.ag ? 0.3 : 1; if (a.st === 'olha' && a.o > 0.7) g = Math.abs(p.v) > 26 || !p.chao ? 1.5 + n * 0.05 : p.ag ? 0.02 : 0.35; }
      a.medo = clamp(a.medo + (g > 0 ? g : -0.24) * dt, 0, 1); if (a.medo > 0.45 && !a.avisou) { a.avisou = true; K.sfx('ping'); K.diz('Chiu! Ele ouviu! Esconde-te!'); } if (a.medo < 0.2) a.avisou = false; if (a.medo >= 1) assusta();
    } else if (a.st === 'ruge') { al = 1; a.dir = Math.sign(d) || 1; if (a.c <= 0) { a.st = 'carga'; a.c = 2.6; a.bateu = false; } }
    else if (a.st === 'carga') { k = 1; a.x += a.dir * vel * (0.86 + n * 0.012) * dt; if (!a.bateu && dist < 62 && p.y > -78 && p.inv <= 0) { a.bateu = true; p.cai = 1.5; p.inv = 2.6; forca = -1; abana = 0.5; fugas++; K.sfx('boing'); K.diz('Ups! Da próxima vez, salta por cima!', true); } if (a.c <= 0 || a.x < 80 || a.x > L - 80) { a.x = lim(a.x); a.st = 'come'; a.c = 3; a.medo = 0; } }
    else if (a.st === 'foge') { k = 1; a.x += a.dir * vel * dt; if (Math.random() < dt * 14) po(a.x - a.dir * 40, 0, 1); if (a.x < 80 || a.x > L - 80) { a.x = lim(a.x); a.dir *= -1; } if (a.c <= 0) { a.st = 'come'; a.c = rnd(2, 4); a.medo = 0.15; } }
    else if (a.st === 'sono') { if (a.c > 1) { k = 0.3; a.x = lim(a.x + a.dir * 36 * dt); } if (a.c <= 0) { a.st = 'dorme'; K.sfx('uuu'); po(a.x, 0, 8); K.banner('💤 ADORMECEU! CORRE PARA LÁ!', 1700); K.diz('Adormeceu! Corre para o tratar!', true); } }
    else if (a.st === 'dorme' && dist < 130 && p.chao) trata();
    a.k = lerp(a.k, k, Math.min(1, dt * 8)); a.come = lerp(a.come, come, Math.min(1, dt * 4)); a.alerta = lerp(a.alerta, al, Math.min(1, dt * 6)); a.f += dt * (k > 0.7 ? 13 : 6) * (a.id === 'elefante' || a.id === 'girafa' ? 0.7 : 1);
  }
  function assusta() {
    a.medo = 1; if (FEROZ[a.id] && Math.abs(p.x - a.x) < 620) { a.st = 'ruge'; a.c = Math.max(0.6, 1 - dif() * 0.02); K.sfx('roar'); K.banner('⬆️ SALTA POR CIMA!', 1300); K.diz('Vem aí! Salta!', true); return; }
    fugas++; a.st = 'foge'; a.c = 2.1; a.dir = a.x > p.x ? 1 : -1; if (a.x > L - 700) a.dir = -1; if (a.x < 700) a.dir = 1; K.sfx('whoosh'); K.banner('💨 ASSUSTOU-SE!', 1200); K.diz('Fugiu! Devagarinho, agachado!', true);
  }
  function voaDardo(dt) {
    if (!dardo) return; const b = dardo, f = G.bicho.info(a.id); b.t += dt; b.vy += GD * dt; b.vx += vento * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (['sono', 'dorme'].indexOf(a.st) < 0 && Math.abs(b.x - a.x) < f.C * 1.08 && b.y > f.yc - f.B * 1.15 && b.y < f.yc + f.B * 1.5) {
      dardo = null; a.dose++; a.doseT = Math.max(13, 24 - dif() * 0.6); a.medo = 0; K.sfx('star'); for (let i = 0; i < 8; i++) fais.push({ x: b.x, y: b.y, vx: rnd(-90, 90), vy: rnd(-150, -20), t: 0, d: 1, r: 20, txt: K.esc(['💤', '⭐']) });
      if (a.dose >= DOSE[a.id]) { a.st = 'sono'; a.c = 2.4; K.banner('🎯 EM CHEIO!', 1200); K.diz('Em cheio! Está a ficar com soninho!', true); } else { a.st = 'foge'; a.c = 1.1; a.dir = a.x > p.x ? 1 : -1; if (a.x > L - 500) a.dir = -1; if (a.x < 500) a.dir = 1; K.banner('💤 ' + a.dose + ' DE ' + DOSE[a.id], 1200); K.diz('Boa! ' + (DOSE[a.id] - a.dose === 1 ? 'Só falta um dardo!' : 'Faltam dois dardos!'), true); }
    } else if (b.y >= 0 || b.x < -200 || b.x > L + 200) { po(b.x, 0, 4); K.sfx('clic'); erros++; if (['come', 'anda', 'olha'].indexOf(a.st) >= 0 && Math.abs(b.x - a.x) < 260) { a.medo = Math.min(0.95, a.medo + 0.3); } K.diz((b.x - a.x) * Math.sign(b.vx) < 0 ? 'Foi curto! Mais força!' : 'Foi longe demais! Menos força!'); dardo = null; }
    if (!dardo && dardos <= 0 && ['sono', 'dorme'].indexOf(a.st) < 0) { ze = { x: p.x - 640, c: 0 }; K.diz('Acabaram os dardos! O Zé traz mais!', true); }
  }
  function zeVem(dt) { if (!ze) return; if (!ze.c) { ze.x += 420 * dt * Math.sign(p.x - 70 - ze.x || 1); if (Math.abs(p.x - 70 - ze.x) < 14) { ze.c = 0.01; dardos = 5; K.sfx('tada'); K.banner('🧰 MAIS 5 DARDOS!', 1200); } } else { ze.c += dt; if (ze.c > 1.2) ze.x -= 420 * dt; if (ze.c > 3.5) ze = null; } }

  /* ---------------- tratar ---------------- */
  function trata() { fase = 'trata'; ft = 0; ferr = null; forca = -1; erro = 0; const falta = males.filter(function (m) { return !m.ok; }).length; sonoM = sono = Math.max(9, 11 + falta * 3.9 - dif() * 0.45); K.sfx('pop'); K.diz(D.n < 2 ? 'Escolhe a ferramenta, e toca na ferida!' : 'Depressa, antes que acorde!', true); }
  function passo(m) { return MALES[m.t].passos[m.i]; }
  function ponteiro() { return 0.5 + 0.5 * Math.sin(tempo * (2.6 + dif() * 0.13)); }
  function mesa() { const W = G.W, H = G.H, dt = W > H, f = G.bicho.info(a.id, true), s = Math.min(W * (dt ? 0.62 : 0.86) / f.larg, H * (dt ? 0.42 : 0.3) / (f.B * 2)), tr = f.larg - f.C * 2.1; return { s: s, x: W / 2 - tr * 0.42 * s, y: H * (dt ? 0.68 : 0.58), f: f }; }
  function ponto(m) { const q = mesa(); return [q.x + m.u * q.f.C * q.s, q.y + (q.f.yc + m.v * q.f.B) * q.s]; }
  function trataPasso(dt) {
    sono -= dt; gasto += dt; erro = Math.max(0, erro - dt); for (const k in FERR) if (K.tocou('f_' + k)) { ferr = k; K.sfx('clic'); }
    if (sono < 5 && sono + dt >= 5) K.diz('Está quase a acordar! Depressa!', true); const raio = clamp(Math.min(G.W, G.H) * 0.13, 44, 80);
    for (const q of K.taps) {
      let m = null, md = raio; for (const e of males) if (!e.ok) { const s = ponto(e), d = Math.hypot(s[0] - q.x, s[1] - q.y); if (d < md) { md = d; m = e; } } if (!m) continue; const s = ponto(m), ps = passo(m);
      if (!ferr) { K.diz('Primeiro escolhe a ferramenta!', true); continue; }
      if (ferr !== ps[0]) { sono -= 2.2; erro = 0.4; K.sfx('boing'); K.diz(ferr === 'liga' && ps[0] === 'limpa' ? 'Primeiro limpa!' : 'Essa não serve! Precisa de ' + { limpa: 'limpar', pinca: 'tirar o espinho', corta: 'cortar a corda', liga: 'uma ligadura', remedio: 'remédio' }[ps[0]] + '!', true); continue; }
      if (ferr === 'remedio' && Math.abs(ponteiro() - 0.5) > 0.17) { sono -= 1.6; erro = 0.4; K.sfx('boing'); K.diz('Só quando o ponteiro está no verde!', true); continue; }
      m.n++; m.b = 0.25; K.sfx({ limpa: 'splash', pinca: 'pop', corta: 'clic', liga: 'tampa', remedio: 'star' }[ferr]); for (let i = 0; i < 5; i++) K.part(s[0], s[1], { vx: rnd(-120, 120), vy: rnd(-160, -20), g: 300, d: 0.6, r: 18, txt: { limpa: '🫧', pinca: '✨', corta: '✨', liga: '💚', remedio: '💚' }[ferr] });
      if (m.n >= ps[1]) { viu[ps[0]] = (viu[ps[0]] || 0) + 1; m.n = 0; m.i++; if (m.i >= MALES[m.t].passos.length) { m.ok = true; K.sfx('star'); K.explode(s[0], s[1], 12, ['#7dff9a', '#ffe08a', '#ffffff']); const f = males.filter(function (e) { return !e.ok; }).length; if (f) K.diz(f === 1 ? 'Boa! Só falta uma!' : 'Boa! Faltam ' + f + '!', true); } }
    }
    for (const m of males) m.b = Math.max(0, (m.b || 0) - dt);
    if (males.every(function (m) { return m.ok; })) { fase = 'acorda'; ft = 0; a.st = 'livre'; a.dir = 1; a.feliz = true; a.tonto = 0; p.dir = 1; p.x = lim(a.x - G.bicho.info(a.id).C - 90); p.ag = false; D.salvos[a.id] = (D.salvos[a.id] || 0) + 1; G.addStars(estrelas()); K.sfx('tada'); K.chuva(40); K.diz('Conseguiste! ' + NOME[a.id][0].toUpperCase() + NOME[a.id].slice(1) + ' está bom! Obrigado!', true); return; }
    if (sono <= 0) { fase = 'segue'; ft = 0; a.st = 'foge'; a.c = 1.6; a.dose = DOSE[a.id] - 1; a.doseT = 30; a.medo = 0; a.dir = a.x > L / 2 ? -1 : 1; fugas++; dardos = Math.max(dardos, 2); K.sfx('uuu'); K.banner('😮 ACORDOU!', 1500); K.diz('Acordou! Só precisa de mais um dardo. O que já trataste ficou bom!', true); }
  }
  function estrelas() { const m = fugas + Math.floor(erros / 2); return m <= 1 ? 3 : m <= 4 ? 2 : 1; }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; abana = Math.max(0, abana - dt); for (let i = fais.length - 1; i >= 0; i--) { const q = fais[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > q.d) fais.splice(i, 1); }
    if (fase === 'chama') { if (ft > 0.6 && (K.tocou('vai') || K.tocou('mira') || K.tocou('salta'))) { fase = 'segue'; ft = 0; K.sfx('pop'); K.diz(D.n < 2 ? 'Vai devagarinho! Agacha-te para ele não ouvir!' : 'Vamos!', true); } }
    else if (fase === 'segue') { eu(dt); animal(dt); if (fase === 'segue') { voaDardo(dt); zeVem(dt); } }
    else if (fase === 'trata') trataPasso(dt);
    else if (fase === 'acorda') { if (ft > 2.6) { a.k = lerp(a.k, 0.8, dt * 3); a.x += a.k * 420 * dt; a.f += dt * 11; } if (ft > 5) { D.n++; K.guarda(GUARDA, D); fase = 'fim'; ft = 0; } }
    else if (ft > 0.6 && (K.tocou('vai') || K.tocou('mira') || K.tocou('salta'))) missao();
    K.acaba();
  };

  /* ---------------- desenhar ---------------- */
  function arvore(c, q, x) {
    const h = q.h; c.save(); c.translate(x, 0);
    if (T.arv === 'acacia') { c.strokeStyle = '#7a5634'; c.lineCap = 'round'; c.lineWidth = h * 0.06; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-h * 0.03, -h * 0.4, h * 0.02, -h * 0.62); c.stroke(); c.lineWidth = h * 0.032; c.beginPath(); c.moveTo(0, -h * 0.45); c.lineTo(-h * 0.32, -h * 0.78); c.moveTo(0, -h * 0.5); c.lineTo(h * 0.34, -h * 0.82); c.stroke(); [[-0.3, -0.82, 0.36], [0.32, -0.86, 0.38], [0, -0.94, 0.44]].forEach(function (b, i) { c.fillStyle = ['#7d8a35', '#8a9a3c', '#9aac48'][i]; c.beginPath(); c.ellipse(h * b[0], h * b[1], h * b[2], h * 0.1, 0, 0, TAU); c.fill(); }); }
    else if (T.arv === 'bambu') { for (let i = 0; i < 5; i++) { const xx = (i - 2) * h * 0.09, hh = h * (1.05 + ((q.s + i * 7) % 5) * 0.09), b = Math.sin(tempo + i + q.s) * 4; c.strokeStyle = ['#7fb04a', '#6a9c3e', '#93c05a'][i % 3]; c.lineWidth = 9; c.beginPath(); c.moveTo(xx, 0); c.quadraticCurveTo(xx, -hh * 0.5, xx + b * 2, -hh); c.stroke(); c.strokeStyle = 'rgba(40,80,30,.5)'; c.lineWidth = 2; for (let j = 1; j < 7; j++) { c.beginPath(); c.moveTo(xx - 5, -hh * j / 7); c.lineTo(xx + 5, -hh * j / 7); c.stroke(); } c.fillStyle = '#4f9a3f'; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(xx + b * 2 + (j % 2 ? 16 : -16), -hh * (0.6 + j * 0.13), 20, 5, j % 2 ? 0.5 : -0.5, 0, TAU); c.fill(); } } }
    else { c.fillStyle = '#6b4a2f'; c.fillRect(-h * 0.035, -h * 0.25, h * 0.07, h * 0.25); for (let i = 0; i < 4; i++) { const y = -h * (0.16 + i * 0.2), w = h * (0.3 - i * 0.055); c.fillStyle = ['#2f6b43', '#357849', '#3c8651', '#45955b'][i]; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + h * 0.05, w, y); c.lineTo(0, y - h * 0.3); c.fill(); if (T.neve) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-w * 0.55, y - h * 0.135); c.quadraticCurveTo(0, y - h * 0.09, w * 0.55, y - h * 0.135); c.lineTo(0, y - h * 0.3); c.fill(); } } }
    c.restore();
  }
  function moita(c, m, x) { const h = m.h, b = Math.abs(m.x - p.x) < 52 && p.ag ? Math.sin(tempo * 9) * 1.5 : 0; [[-0.55, 0.3, 0.42], [0.55, 0.32, 0.44], [-0.2, 0.55, 0.46], [0.24, 0.58, 0.44], [0, 0.28, 0.5]].forEach(function (q, i) { const g = c.createRadialGradient(x + q[0] * h - 8 + b, -q[1] * h - 12, 4, x + q[0] * h + b, -q[1] * h, q[2] * h); g.addColorStop(0, tom(T.moita, 1.3)); g.addColorStop(1, tom(T.moita, 0.72 + i * 0.03)); c.fillStyle = g; c.beginPath(); c.arc(x + q[0] * h + b, -q[1] * h, q[2] * h, 0, TAU); c.fill(); }); if (T.neve) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x, -h * 0.96, h * 0.42, h * 0.1, 0, 0, TAU); c.fill(); } }
  function pessoa(c, x, t) {
    c.save(); c.translate(x, p.y); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, -p.y + 2, 28, 5, 0, 0, TAU); c.fill(); c.scale(p.dir, 1); let ps; const an = Math.abs(p.v);
    if (p.cai > 0) ps = { pa: -1.35, da: 0.2, pb: -1.2, db: 0.3, bA: 1.9, eA: 0, bB: 2.4, eB: 0, incl: -0.3, t: t };
    else if (!p.chao) ps = { pa: -1.1, da: 1.4, pb: 0.3, db: 1.3, bA: 0.2, eA: -0.4, bB: 2.4, eB: -0.6, chao: false, t: t };
    else if (p.ag) ps = { pa: -1.15 + Math.sin(p.f * 2) * (an > 10 ? 0.25 : 0), da: 1.75, pb: -0.25 - Math.sin(p.f * 2) * (an > 10 ? 0.25 : 0), db: 1.9, bA: 0.3, eA: -0.2, bB: 0.7, eB: -0.5, incl: 0.25, t: t };
    else if (an > 20) { ps = G.humano.passo(p.f, an > 150 ? 0.9 : 0.4); ps.t = t; ps.bA = 0.55; ps.eA = -0.3; }
    else ps = { pa: -0.14, da: 0.1, pb: 0.14, db: 0.08, bA: 0.6, eA: -0.3, bB: 0.9, eB: -0.6, t: t };
    if (forca >= 0 || p.tiro > 0) { ps.bA = -ANG * 0.9 + (p.tiro > 0 ? -0.15 : 0); ps.eA = 0; ps.bB = 0.1; ps.eB = -0.35; }
    const e = fase === 'acorda' || fase === 'fim' ? CORPO : ARMADO; if (fase === 'acorda') { ps.bA = -1.2 + Math.sin(t * 9) * 0.3; ps.eA = -0.2; } G.humano(c, ps, e); c.restore();
  }
  const ARMADO = Object.assign({}, CORPO, { mao: arma });
  function paisagem(c, W, H, oy, s, cx, t) {
    const g = c.createLinearGradient(0, 0, 0, oy); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); G.gfx.sun(c, W * 0.78, H * 0.2, Math.min(W, H) * 0.06, t); for (let i = 0; i < 3; i++) G.gfx.cloud(c, (((i * 0.4 - cx * 0.00006 + t * 0.003) % 1.3 + 1.3) % 1.3 - 0.15) * W, H * (0.12 + i * 0.07), 28, 0.75);
    [[0.08, 0.7, 90], [0.18, 0.95, 52]].forEach(function (q, j) { c.fillStyle = j ? tom(T.longe, 0.86) : tom(T.longe, 1.25); c.beginPath(); c.moveTo(0, oy + 6); for (let i = 0; i <= 24; i++) { const x = W * i / 24, u = (x + cx * q[0] * s) * 0.006 * q[1]; c.lineTo(x, oy - (q[2] * 0.6 + Math.sin(u) * q[2] * 0.4 + Math.sin(u * 2.3 + 1) * q[2] * 0.22) * (s + 0.3)); } c.lineTo(W, oy + 6); c.fill(); });
  }
  function chaoDes(c, W, H, oy, s, cx) {
    const g = c.createLinearGradient(0, oy - 6, 0, H); g.addColorStop(0, T.chao[0]); g.addColorStop(1, T.chao[1]); c.fillStyle = g; c.fillRect(0, oy - 6, W, H - oy + 6); c.strokeStyle = tom(T.neve ? '#c4d4e6' : T.moita, 0.95); c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 46; i++) { const x = (((i * 137.5 - cx * s * (1 + (i % 4) * 0.08)) % (W + 60)) + W + 60) % (W + 60) - 30, y = oy + 8 + (i * 53) % Math.max(20, H - oy - 16), h = 6 + (i % 4) * 2 + (y - oy) * 0.05; c.moveTo(x - 4, y); c.lineTo(x - 6, y - h); c.moveTo(x, y); c.lineTo(x + 1, y - h * 1.3); c.moveTo(x + 4, y); c.lineTo(x + 7, y - h); } c.stroke();
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), dt = W > H, s = dt ? Math.min(H / 520, W / 1050) : Math.max(0.4, W / 860), oy = H * (dt ? 0.76 : 0.6), meio = W / s;
    if (fase === 'trata') { mesaDes(c, t, sa, W, H, dt); return; }
    const alvo = fase === 'chama' ? a.x + (dt ? meio * 0.24 : 0) : fase === 'acorda' ? p.x + meio * 0.24 : p.x + p.dir * meio * (forca >= 0 ? 0.33 : 0.2); if (!cam) cam = { x: alvo }; cam.x = lerp(cam.x, alvo, fase === 'chama' ? 1 : 0.055); const cx = clamp(cam.x, meio / 2 - 160, L - meio / 2 + 160), tx = abana > 0 ? Math.sin(t * 60) * 8 * abana : 0;
    paisagem(c, W, H, oy, s, cx, t); chaoDes(c, W, H, oy, s, cx); c.save(); c.translate(W / 2 + tx, oy); c.scale(s, s); const X = function (x) { return x - cx; }, fora = meio / 2 + 220;
    for (const q of arvs) { const x = (q.x - cx) * 0.82 + 0; if (Math.abs(x) < fora) { c.globalAlpha = 0.92; arvore(c, q, x); c.globalAlpha = 1; } }
    // só o arbusto onde estamos fica à frente; os outros ficam atrás, para não taparem o animal
    const frente = function (m) { return fase === 'segue' && Math.abs(m.x - p.x) < 70; }; for (const m of moitas) if (Math.abs(X(m.x)) < fora && !frente(m)) moita(c, m, X(m.x));
    const f = G.bicho.info(a.id); if (Math.abs(X(a.x)) < fora) {
      c.save(); c.translate(X(a.x), 4); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, f.C * 1.25, 8, 0, 0, TAU); c.fill(); c.scale(a.dir, 1); G.bicho(c, a.id, { t: t, f: a.f, k: a.k, come: fase === 'chama' ? 0 : a.come, alerta: a.alerta, tonto: a.tonto, dorme: a.st === 'dorme', feliz: a.feliz }); if (fase !== 'acorda') males.forEach(function (m) { if (!m.ok) mal(c, m, m.u * f.C, (a.st === 'dorme' ? -f.B * 0.92 : f.yc) + m.v * f.B, f.B * 0.0085 + 0.12, t); else K.emoji(c, '🩹', m.u * f.C, (a.st === 'dorme' ? -f.B * 0.92 : f.yc) + m.v * f.B, f.B * 0.5); }); c.restore();
      const y = -f.alt - 34, x = X(a.x); if (fase === 'segue' && a.st !== 'dorme' && a.st !== 'sono') { K.caixa(c, x - 46, y - 13, 92, 24, 12, 'rgba(20,25,35,.65)'); c.fillStyle = a.medo > 0.66 ? '#ff4d5e' : a.medo > 0.33 ? '#ffb703' : '#7ddc6a'; K.rr(c, x - 20, y - 7, Math.max(8, 60 * a.medo), 12, 6); c.fill(); K.emoji(c, '👁️', x - 33, y - 1, 19); for (let i = 0; i < DOSE[a.id]; i++) { c.globalAlpha = i < a.dose ? 1 : 0.4; K.emoji(c, '💤', x + (i - (DOSE[a.id] - 1) / 2) * 26, y - 30, 21); c.globalAlpha = 1; } if (a.st === 'ruge') K.letra(c, 'GRRR!', x, y - 58, 34, '#ff5d5d'); if (a.st === 'olha') { K.emoji(c, '👀', x, y - 60 - Math.abs(Math.sin(t * 7)) * 8, 40); } }
      if (a.st === 'dorme') { K.emoji(c, '💤', x + f.C * 0.7, -f.B * 2 - 34 + Math.sin(t * 2) * 8, 34); K.emoji(c, '👇', x, -f.B * 2 - 70 + Math.abs(Math.sin(t * 5)) * -14, 40); } if (fase === 'acorda') for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; c.globalAlpha = 1 - u; K.emoji(c, '💚', x + (i - 1.5) * 34, -f.alt - u * 90, 28); c.globalAlpha = 1; } }
    // a mira: vê-se só o princípio do arco
    if (forca >= 0) { const q = arco(forca); let x = q.x, y = q.y, vy = q.vy, vx = q.vx; const tot = Math.max(0.34, 0.95 - dif() * 0.035); for (let i = 0; i < tot * 46; i++) { vy += GD * 0.033; vx += vento * 0.033; x += vx * 0.033; y += vy * 0.033; if (y > 0) break; if (i % 2 === 0) K.circ(c, X(x), y, 5 - i * 0.06, 'rgba(255,255,255,' + (0.95 - i * 0.017) + ')', 'rgba(30,60,90,.5)', 1); } }
    if (fase !== 'chama') { const esc = escondido(); if (esc) c.globalAlpha = 0.9; pessoa(c, X(p.x), t); c.globalAlpha = 1; }
    if (ze) { c.save(); c.translate(X(ze.x), 0); const an = !ze.c || ze.c > 1.2; if (ze.c > 1.2) c.scale(-1, 1); const ps = an ? G.humano.passo(tempo * 11, 0.9) : { pa: -0.15, da: 0.1, pb: 0.15, db: 0.1, bA: 0.1, eA: 0, bB: 1.6, eB: 0 }; ps.t = t; G.humano(c, ps, { alt: 104, cab: 1.3, forte: 0.3, pele: '#e8b48c', camisola: '#2a9d6f', manga: 'curta', calca: '#2f4b7a', sapato: '#d14b4b', cabelo: '#5a3417', corte: 'menino', humor: 'feliz' }); if (!ze.c) K.emoji(c, '🧰', 26, -62, 32); c.restore(); }
    for (const m of moitas) if (frente(m)) { c.globalAlpha = 0.82; moita(c, m, X(m.x)); c.globalAlpha = 1; }
    if (dardo) { const b = dardo; c.save(); c.translate(X(b.x), b.y); c.rotate(Math.atan2(b.vy, b.vx)); c.fillStyle = '#dfe7ef'; c.fillRect(4, -1.4, 18, 2.8); c.fillStyle = '#4cc9f0'; K.rr(c, -14, -4.5, 20, 9, 3); c.fill(); c.fillStyle = '#ff5d8f'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-26, -8); c.lineTo(-21, 0); c.lineTo(-26, 8); c.fill(); c.restore(); }
    for (const q of fais) { c.globalAlpha = Math.max(0, 1 - q.t / q.d); if (q.txt) K.emoji(c, q.txt, X(q.x), q.y, q.r); else K.circ(c, X(q.x), q.y, q.r, q.cor); c.globalAlpha = 1; } c.restore();
    if (T.neve) for (let i = 0; i < 40; i++) K.circ(c, (((i * 97 - cx * 0.4 + t * vento * 0.5) % W) + W) % W, (i * 61 + t * (38 + i % 5 * 12)) % H, 1.5 + i % 3, 'rgba(255,255,255,.85)'); painel(c, t, sa, W, H, dt, meio, cx); K.pinta(c);
  };
  function mal(c, m, x, y, k, t) {   // k = tamanho
    c.save(); c.translate(x, y); c.scale(k, k); const ps = passo(m), tr = m.b > 0 ? Math.sin(t * 60) * 4 : 0; c.translate(tr, 0);
    if (m.t === 'espinho') { K.circ(c, 0, 0, 20, 'rgba(214,72,72,.55)'); if (m.i === 0) for (let i = 0; i < 3 - m.n; i++) { c.save(); c.rotate(-0.8 + i * 0.7); K.poli(c, [[-5, 0], [5, 0], [0, -50]], '#6b4a26'); K.poli(c, [[-1, -4], [2, -4], [0, -46]], '#a88350'); c.restore(); } }
    else if (m.t === 'ferida') { c.fillStyle = 'rgba(214,72,72,.75)'; c.beginPath(); c.ellipse(0, 0, 32, 11, 0.4, 0, TAU); c.fill(); c.fillStyle = '#e88'; c.beginPath(); c.ellipse(0, 0, 22, 5, 0.4, 0, TAU); c.fill(); if (m.i === 0) for (let i = 0; i < 4 - m.n; i++) K.circ(c, [-22, 16, -6, 26][i], [-8, 12, 14, -9][i], 11, '#6b4a2c'); }
    else if (m.t === 'lama') { for (let i = 0; i < 5 - m.n; i++) { K.circ(c, [0, -24, 22, -10, 14][i], [0, 12, 8, -20, -18][i], [22, 16, 17, 15, 14][i], ['#5f4025', '#6b4a2c', '#553820', '#73522f', '#64452a'][i]); } }
    else if (m.t === 'corda') { if (m.i === 0) for (let i = 0; i < 3 - m.n; i++) { c.strokeStyle = '#7a5a30'; c.lineWidth = 10; c.beginPath(); c.moveTo(-14 + i * 14, -46); c.quadraticCurveTo(2 + i * 14, 0, -14 + i * 14, 46); c.stroke(); c.strokeStyle = '#d9b878'; c.lineWidth = 5; c.setLineDash([7, 5]); c.stroke(); c.setLineDash([]); } else for (let i = 0; i < 2 - m.n; i++) K.circ(c, -10 + i * 22, 0, 14, 'rgba(200,90,80,.7)'); }
    else { K.circ(c, 0, 0, 28 + Math.sin(t * 5) * 4, 'rgba(255,80,60,.35)'); K.emoji(c, '🌡️', 0, 0, 44); }
    if (ps && ps[0] === 'liga') K.circ(c, 0, 0, 26, 'rgba(255,255,255,.35)', 'rgba(255,255,255,.9)', 3); c.restore();
  }
  function mesaDes(c, t, sa, W, H, dt) {
    const q = mesa(), s = q.s, oy = q.y; paisagem(c, W, H, oy, 1, a.x, t); chaoDes(c, W, H, oy, 1, a.x);
    // a manta do veterinário
    c.fillStyle = '#3f8f86'; c.beginPath(); c.ellipse(W / 2, oy + 6, W * (dt ? 0.4 : 0.47), H * 0.075, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.ellipse(W / 2, oy + 6, W * (dt ? 0.375 : 0.44), H * 0.06, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    const u = sono / sonoM, mexe = u < 0.25 ? Math.sin(t * 24) * 3 : 0; c.save(); c.translate(q.x + mexe + (erro > 0 ? Math.sin(t * 70) * 6 : 0), oy + 6); c.scale(s, s); G.bicho(c, a.id, { dorme: true, t: t }); c.restore();
    const r0 = clamp(Math.min(W, H) * 0.1, 34, 62); males.forEach(function (m) { const z = ponto(m); if (m.ok) { K.circ(c, z[0], z[1], r0 * 0.6, 'rgba(255,255,255,.85)', '#7ddc6a', 3); K.emoji(c, m.t === 'febre' ? '💚' : m.t === 'lama' ? '✨' : '🩹', z[0], z[1], r0 * 0.8); return; } K.circ(c, z[0], z[1], r0 * (1 + Math.sin(t * 4 + m.s) * 0.05), 'rgba(255,255,255,.4)', '#fff', 3); mal(c, m, z[0], z[1], r0 / 54, t); const ps = passo(m); if (ps[0] === 'liga' || (viu[ps[0]] || 0) < 2) K.emoji(c, FERR[ps[0]].ic, z[0] + r0 * 0.86, z[1] - r0 * 0.86, r0 * 0.62); });
    for (let i = 0; i < 3; i++) { const v = (t * 0.35 + i / 3) % 1; c.globalAlpha = (1 - v) * clamp(u * 2, 0, 1); K.letra(c, 'z', W * 0.72 + v * 40, oy - H * 0.3 - v * 60, 20 + v * 20, '#fff'); c.globalAlpha = 1; }
    // quanto falta para acordar
    const bw = Math.min(W * 0.42, 340), bx = dt ? W / 2 - bw / 2 : sa.l + 14, by = sa.t + 14; K.caixa(c, bx, by, bw, 34, 17, 'rgba(20,25,40,.7)'); c.fillStyle = u < 0.25 ? '#ff4d5e' : u < 0.5 ? '#ffb703' : '#8f7bff'; K.rr(c, bx + 38, by + 8, Math.max(14, (bw - 48) * clamp(u, 0, 1)), 18, 9); c.fill(); K.emoji(c, u < 0.25 ? '😮' : '💤', bx + 20, by + 17, 24);
    // o ponteiro do remédio
    if (ferr === 'remedio' && males.some(function (m) { return !m.ok && passo(m)[0] === 'remedio'; })) { const w = Math.min(260, W * 0.6), x = W / 2 - w / 2, y = by + (dt ? 48 : 96); K.caixa(c, x, y, w, 26, 13, '#e8505b', '#fff', 3); c.fillStyle = '#ffc53d'; c.fillRect(x + w * 0.2, y + 3, w * 0.6, 20); c.fillStyle = '#4fc26b'; c.fillRect(x + w * 0.33, y + 3, w * 0.34, 20); const xx = x + w * ponteiro(); K.poli(c, [[xx - 9, y - 9], [xx + 9, y - 9], [xx, y + 10]], '#1d2433'); }
    const l = Object.keys(FERR), r = clamp(dt ? H * 0.092 : W * 0.082, 26, 48), g = Math.min(r * 2.7, (W - sa.l - sa.r - 20) / l.length), y = H - sa.b - r - 18; l.forEach(function (k, i) { K.botao(c, 'f_' + k, W / 2 + (i - (l.length - 1) / 2) * g, y, r * (ferr === k ? 1.12 : 1), FERR[k].ic, { cor: ferr === k ? '#ffe08a' : '#ffffff', brilha: ferr === k, nome: FERR[k].nome }); }); K.pinta(c);
  }
  function painel(c, t, sa, W, H, dt, meio, cx) {
    if (fase === 'chama' || fase === 'fim') {
      const ld = dt && fase === 'chama', m = Math.min(ld ? W * 0.47 : W - 32, 500), h = fase === 'fim' ? 238 : 196, x = ld ? W - sa.r - m - 18 : W / 2 - m / 2, y = ld ? H / 2 - h / 2 : dt ? H - h - 12 - sa.b : H * 0.64, X0 = W; W = 2 * x + m; K.caixa(c, x, y, m, h, 22, 'rgba(24,52,40,.93)', '#bfe8a0', 4);
      if (fase === 'chama') { K.letra(c, '📻 SOCORRO!  ' + T.nome, W / 2, y + 30, 21, '#ffe08a', m - 30); K.letra(c, NOME[a.id].toUpperCase() + ' precisa de ajuda', W / 2, y + 66, 23, '#fff', m - 30); K.letra(c, '💤'.repeat(DOSE[a.id]) + (DOSE[a.id] > 1 ? ' dardos' : ' dardo') + (FEROZ[a.id] ? '    ⚠️ é feroz: salta!' : ''), W / 2, y + 100, 18, '#d9f3c9', m - 30); }
      else { const e = estrelas(); K.letra(c, '💚 ' + NOME[a.id].toUpperCase() + ' ESTÁ BOM!', W / 2, y + 32, 23, '#ffe08a', m - 30); for (let i = 0; i < 3; i++) G.gfx.star(c, W / 2 + (i - 1) * 56, y + 76, 22, i < e ? '#ffd60a' : 'rgba(255,255,255,.2)', 0); const l = G.bicho.lista, g = (m - 40) / l.length; l.forEach(function (k, i) { const f = G.bicho.info(k), z = Math.min(g * 0.85 / f.larg, 44 / f.alt), tem = D.salvos[k]; c.save(); c.globalAlpha = tem ? 1 : 0.16; c.translate(x + 20 + g * (i + 0.42), y + 160); c.scale(z, z); G.bicho(c, k, { t: t, feliz: !!tem }); c.restore(); }); }
      K.caixa(c, W / 2 - 125, y + h - 62, 250, 50, 25, '#2f9e44', '#fff', 3); K.zona('vai', W / 2 - 125, y + h - 62, 250, 50); K.letra(c, fase === 'fim' ? '▶️ OUTRO ANIMAL' : '🚙 VAMOS SALVAR!', W / 2, y + h - 36, 20, '#fff', 230); W = X0; return;
    }
    if (fase === 'acorda') { K.letra(c, '💚 OBRIGADO!', W / 2, sa.t + (dt ? 40 : 110), 32, '#fff', W - 60); return; }
    const le = sa.l + 12, tp = sa.t + 10; K.caixa(c, le, tp, 196, 36, 18, 'rgba(20,35,30,.68)'); for (let i = 0; i < 5; i++) { c.save(); c.globalAlpha = i < dardos ? 1 : 0.2; c.translate(le + 24 + i * 25, tp + 18); c.rotate(-0.7); c.fillStyle = '#4cc9f0'; K.rr(c, -8, -4, 15, 8, 3); c.fill(); c.fillStyle = '#fff'; c.fillRect(7, -1, 7, 2); c.fillStyle = '#ff5d8f'; K.poli(c, [[-7, 0], [-14, -5], [-14, 5]], '#ff5d8f'); c.restore(); } K.letra(c, Math.abs(vento) < 8 ? '🍃 0' : (vento > 0 ? '🍃' + '▶'.repeat(Math.min(3, 1 + Math.floor(Math.abs(vento) / 50))) : '◀'.repeat(Math.min(3, 1 + Math.floor(Math.abs(vento) / 50))) + '🍃'), le + 164, tp + 18, 15, '#fff', 60);
    if (escondido()) K.letra(c, '🌿 ESCONDIDO', le + 4, tp + 54, 17, '#c9ffb0', 200, 'left'); const d = a.x - cx; if (Math.abs(d) > meio / 2 - 20) { const y = H * (dt ? 0.42 : 0.4), tx = Math.round(Math.abs(a.x - p.x) / 20) + ' m'; K.letra(c, d > 0 ? tx + ' 🐾 ▶' : '◀ 🐾 ' + tx, d > 0 ? W - sa.r - 62 : sa.l + 62, y, 20, '#fff', 116); }
    if (fase === 'segue' && a.st === 'olha' && Math.abs(d) < 760) K.letra(c, '🗿 QUIETO! ESTÁ A OLHAR!', W / 2, tp + (dt ? 58 : 142), 23, '#ffe08a', W - 40); else if (ft < 7 && D.n < 2 && fase === 'segue') K.letra(c, '⬇️ AGACHA-TE E VAI DEVAGAR', W / 2, tp + (dt ? 20 : 104), 20, '#fff', dt ? 330 : W - 30);
    const r = clamp(Math.min(W, H) * 0.12, 40, 62), by = H - sa.b - r - 14, rx = W - sa.r - r - 14; K.stick(c, 'mov', sa.l + r * 1.15 + 14, by - 4, r * 1.12, '#4f7a3a'); K.botao(c, 'mira', rx, by, r, '🎯', { cor: '#e76f51', nome: 'DARDO', apagado: dardos <= 0 || !!dardo }); K.botao(c, 'agacha', rx - r * 2.05, by + r * 0.24, r * 0.76, '⬇️', { cor: '#7ab35a', nome: 'AGACHA' }); K.botao(c, 'salta', rx - r * 0.35, by - r * 2.05, r * 0.76, '⬆️', { cor: '#39a7ff', nome: 'SALTA', brilha: a.st === 'ruge' || a.st === 'carga' });
    if (forca >= 0) { const h = r * 2.6, x = W - sa.r - 24, y = by - r * 3.2 - h * 0.6; K.caixa(c, x - 8, y, 16, h, 8, 'rgba(20,25,35,.6)', '#fff', 2); c.fillStyle = forca > 0.75 ? '#ff5d5d' : forca > 0.4 ? '#ffc53d' : '#7ddc6a'; const z = (h - 6) * forca; K.rr(c, x - 5, y + h - 3 - z, 10, Math.max(6, z), 5); c.fill(); }
  }
  S.api = function () { return { D: D, p: p, a: a, fase: fase, males: males, moitas: moitas, dardos: dardos, dardo: dardo, forca: forca, vento: vento, sono: sono, sonoM: sonoM, fugas: fugas, erros: erros, ferr: ferr, gasto: gasto, ponto: ponto, passo: passo, ponteiro: ponteiro, arco: arco, info: G.bicho.info(a.id), DOSE: DOSE, escondido: escondido, estrelas: estrelas, GD: GD, L: L, salta: function (n) { D.n = n; missao(); } }; };
  G.scenes.salvadores = S;
})();
