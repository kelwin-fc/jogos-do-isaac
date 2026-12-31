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
   - EXAMES ("podes fazer alguma coisa mais? Uma coisa que tu tiveres na ideia", 2026-12-25): cinco tratamentos que se
     fazem com o dedo: raio-X e encaixar o osso, ouvir o coração, apanhar pulgas para um frasco, escovar os dentes e
     enrolar a ligadura à volta da pata. Enquanto se faz um exame o sono gasta-se mais devagar.
   - CAMINHONETE ("podes ter tipo um carro, uma caminhonete", 2026-12-25): vamos nela até perto do animal. A andar faz
     barulho e assusta; parada é um bom sítio para atirar, e os ferozes não nos tocam lá dentro. Longe dela, o Zé trá-la.
   - Se acordar a meio, afasta-se e o que já está tratado fica tratado. Sem dardos, o Zé traz mais. Nunca se perde.
   Desenhos dos animais em js/animais.js, pessoas em js/humano.js. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, HP = Math.PI / 2, GUARDA = 'isaac-salvadores', L = 6200, GD = 620, ANG = 0.3;
  const K = G.kit('salvadores', { mira: 'fire', salta: 'jump', agacha: 'down', carro: 'campo' }, { salta: 0, agacha: 1, mira: 2, carro: 3 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, tom = K.tom;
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
    corda: { passos: [['corta', 3], ['limpa', 2]], txt: 'uma corda presa' }, febre: { passos: [['remedio', 1]], txt: 'febre' },
    osso: { passos: [['exame', 1]], txt: 'uma pata partida' }, coracao: { passos: [['exame', 1]], txt: 'o coração a bater esquisito' }, pulgas: { passos: [['exame', 1]], txt: 'muitas pulgas' },
    dentes: { passos: [['exame', 1]], txt: 'os dentes sujos' }, pata: { passos: [['exame', 1]], txt: 'uma pata torcida' }
  };
  const EXAMES = {
    osso: { ic: '🩻', tit: '🩻 PROCURA O OSSO PARTIDO', diz: 'Arrasta o raio-X e procura o osso partido!' }, coracao: { ic: '💓', tit: '💓 TOCA AO RITMO DO CORAÇÃO', diz: 'Toca quando a roda chega ao coração!' },
    pulgas: { ic: '🐜', tit: '🫙 APANHA AS PULGAS', diz: 'Apanha as pulgas para o frasquinho!' }, dentes: { ic: '🪥', tit: '🪥 ESCOVA OS DENTES', diz: 'Esfrega os dentes sujos com a escova!' }, pata: { ic: '🦶', tit: '🩹 ENROLA A LIGADURA', diz: 'Anda com o dedo à volta da pata!' }
  }, ORDEM = ['osso', 'pulgas', 'pata', 'coracao', 'dentes'];
  const PELO = { zebra: '#e9e4da', girafa: '#dfae62', leao: '#d5a052', elefante: '#98938f', rino: '#8d8780', raposa: '#d8742f', veado: '#a9713f', lobo: '#8b8f96', urso: '#7a5033', panda: '#ece9e4', tigre: '#e08a35', polar: '#efeadd' };
  let D, T, fase, ft, tempo, p, a, moitas, arvs, dardos, dardo, forca, vento, ze, cam, males, ferr, sono, sonoM, ex, car, erro, fugas, erros, fais, abana, viu, gasto;

  function colete(c) { c.fillStyle = '#4f7a3a'; c.beginPath(); c.moveTo(-12, -112); c.quadraticCurveTo(-14, -90, -11, -74); c.lineTo(9, -74); c.quadraticCurveTo(14, -92, 10, -112); c.closePath(); c.fill(); c.fillStyle = '#fff'; K.rr(c, -5, -101, 13, 13, 3); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-0.4, -99, 3.6, 9); c.fillRect(-3.2, -96.3, 9.2, 3.6); }
  function chapeu(c) { const g = c.createLinearGradient(0, -20, 0, -5); g.addColorStop(0, '#e2cd9c'); g.addColorStop(1, '#a88a55'); c.fillStyle = g; c.beginPath(); c.ellipse(1, -7.4, 17, 3.4, 0.05, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-9.6, -7.6); c.bezierCurveTo(-10, -20, 9, -21, 10.4, -7.6); c.closePath(); c.fill(); c.fillStyle = '#5d6b45'; c.fillRect(-9.8, -10.4, 20, 2.8); }
  function arma(c) { c.fillStyle = '#7a4c2b'; c.beginPath(); c.moveTo(-14, 5); c.lineTo(-15, -3); c.lineTo(8, -5); c.lineTo(8, 1); c.closePath(); c.fill(); c.fillStyle = '#3d4654'; K.rr(c, 4, -5.4, 42, 4.6, 2); c.fill(); c.fillStyle = '#5b6678'; K.rr(c, 4, -10.4, 15, 4, 2); c.fill(); c.fillStyle = '#4cc9f0'; K.rr(c, 44, -5.8, 8, 5.4, 2); c.fill(); }
  function lim(x) { return clamp(x, 60, L - 60); }
  function po(x, y, n, cor) { for (let i = 0; i < n; i++) fais.push({ x: x + rnd(-14, 14), y: y + rnd(-8, 0), vx: rnd(-70, 70), vy: rnd(-90, -10), t: 0, d: rnd(0.4, 0.8), r: rnd(5, 12), cor: cor || 'rgba(215,195,150,.6)' }); if (fais.length > 160) fais.splice(0, 40); }

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(0, g.n || 0), salvos: g.salvos || {} }; K.reset(); tempo = 0; viu = {}; missao(); };
  S.exit = function () { if (G.audio.engineSet) G.audio.engineSet(0); K.guarda(GUARDA, D); };
  function terra(n) { let i = 0, m = n % 17; while (m >= TERRAS[i].ids.length) { m -= TERRAS[i].ids.length; i++; } return [i, m]; }
  function dif() { return Math.min(16, D.n); }
  function missao() {
    const q = terra(D.n); T = TERRAS[q[0]]; const id = T.ids[q[1]], n = dif(); fase = 'chama'; ft = 0; fais = []; abana = 0; fugas = 0; erros = 0; dardo = null; dardos = 5; forca = -1; ze = null; cam = null; ferr = null; erro = 0; gasto = 0; ex = null;
    p = { x: 260, y: 0, v: 0, vy: 0, dir: 1, f: 0, chao: true, cai: 0, inv: 0, ag: false, tiro: 0 };
    a = { id: id, x: rnd(3000, 4200), dir: Math.random() < 0.5 ? 1 : -1, st: 'come', c: rnd(2, 4), f: 0, k: 0, medo: 0, dose: 0, doseT: 0, come: 1, alerta: 0, tonto: 0 };
    car = { x: 260, v: 0, dir: 1, f: 0, dentro: true, vem: false, cd: 0 };
    moitas = []; for (let x = 420; x < L - 200; x += rnd(210, 330)) moitas.push({ x: x, h: rnd(74, 96), s: Math.floor(rnd(0, 99)) }); arvs = []; for (let x = -200; x < L + 400; x += rnd(190, 380)) arvs.push({ x: x, h: rnd(190, 320), s: Math.floor(rnd(0, 99)) });
    vento = Math.round(rnd(-1, 1) * (20 + n * 9)); const ne = n < 4 ? 1 : n < 11 ? 2 : 3, nm = Math.min(5 - ne, 2 + Math.floor((n + 1) / 3)), l = ['espinho', 'ferida', 'lama', 'corda', 'febre'], lug = [[-0.78, 0.05], [-0.38, -0.42], [-0.02, 0.4], [0.36, -0.42], [0.72, 0.3]].sort(function () { return Math.random() - 0.5; }); males = [];
    for (let i = 0; i < nm; i++) { const t = i === 0 ? l[D.n % 5] : K.esc(l.filter(function (k) { return !males.some(function (m) { return m.t === k; }); })); males.push({ t: t, u: lug[i][0], v: lug[i][1], i: 0, n: 0, ok: false, s: rnd(0, 6) }); }
    for (let i = 0; i < ne; i++) males.unshift({ t: ORDEM[(D.n + i * 2) % 5], u: lug[nm + i][0], v: lug[nm + i][1], i: 0, n: 0, ok: false, s: rnd(0, 6) });
    K.diz('Socorro! ' + NOME[id][0].toUpperCase() + NOME[id].slice(1) + ' tem ' + MALES[males[0].t].txt + '! Vamos salvar!', true);
  }

  /* ---------------- seguir o animal ---------------- */
  function escondido() { return p.ag && p.chao && moitas.some(function (m) { return Math.abs(m.x - p.x) < 52; }); }
  function alcance(f) { return 300 + 540 * f; }
  function arco(f) { const v = alcance(f), y0 = p.y - (car.dentro ? 126 : p.ag ? 58 : 92); return { x: p.x + p.dir * (car.dentro ? -8 : 58), y: y0, vx: Math.cos(ANG) * v * p.dir, vy: -Math.sin(ANG) * v }; }
  function sai() { car.dentro = false; car.v = 0; p.x = lim(car.x + car.dir * 92); if (Math.abs(p.x - a.x) < 100) p.x = lim(car.x - car.dir * 92); p.v = 0; p.y = 0; p.vy = 0; p.chao = true; forca = -1; car.cd = 0.4; K.sfx('door'); if (G.audio.engineSet) G.audio.engineSet(0); }
  function conduz(dt) {      // ao volante
    const e = K.eixo('mov'), quer = Math.abs(e.x) > 0.2 && forca < 0 ? clamp(e.x * 1.15, -1, 1) : 0, d = a.x - car.x; if (quer) car.dir = Math.sign(quer);
    car.v = lerp(car.v, quer * 660, Math.min(1, dt * (quer ? 1.7 : 4.2))); if (Math.abs(car.v) < 8 && !quer) car.v = 0; let nx = lim(car.x + car.v * dt);
    if (['sono', 'dorme'].indexOf(a.st) >= 0 && Math.abs(nx - a.x) < 190 && Math.abs(nx - a.x) < Math.abs(d)) { nx = car.x; car.v = 0; }      // nunca chega em cima de quem dorme
    car.f += (nx - car.x) / 25; if (Math.abs(car.v) > 260 && Math.random() < dt * 16) po(car.x - car.dir * 96, 0, 1); car.x = nx; p.x = nx; p.v = car.v; p.dir = car.dir; p.y = 0; p.chao = true; p.ag = false; p.cai = 0; p.tiro = Math.max(0, p.tiro - dt);
    if (G.audio.engineSet) G.audio.engineSet(0.12 + Math.abs(car.v) / 1500);
    if (!viu.perto && Math.abs(d) < 1000) { viu.perto = 1; K.diz('Devagar! O motor faz barulho! Pára e atira daqui, ou sai a pé!', true); }
    if ((K.tocou('carro') || K.tocou('salta')) && car.cd <= 0) { sai(); return; } if (a.st === 'dorme' && Math.abs(d) < 215 && Math.abs(car.v) < 60) sai();
  }
  function carroSo(dt) {      // o Zé traz a caminhonete, ou entramos nela
    car.cd = Math.max(0, car.cd - dt); if (car.dentro) return; const d = p.x - p.dir * 150 - car.x, perto = Math.abs(car.x - p.x) < 175;
    if (car.vem) { car.dir = Math.sign(d) || 1; car.v = lerp(car.v, Math.sign(d) * Math.min(720, Math.abs(d) * 3 + 60), Math.min(1, dt * 4)); car.x += car.v * dt; car.f += car.v * dt / 25; if (Math.abs(d) < 24 || perto) { car.vem = false; car.v = 0; K.sfx('door'); } }
    if (K.tocou('carro') && car.cd <= 0 && p.chao && p.cai <= 0) { if (perto) { car.dentro = true; car.vem = false; car.v = 0; car.cd = 0.4; p.x = car.x; p.ag = false; forca = -1; K.sfx('door'); K.sfx('vroom'); } else if (!car.vem) { car.vem = true; K.sfx('horn'); K.diz('O Zé traz a caminhonete!', true); } }
  }
  function eu(dt) {
    carroSo(dt); if (car.dentro) conduz(dt);
    const e = K.eixo('mov'), carrega = K.segura('mira') && dardos > 0 && !dardo && p.cai <= 0 && fase === 'segue' && (!car.dentro || Math.abs(car.v) < 45); if (car.dentro) { mirar(dt, carrega); return; } p.cai = Math.max(0, p.cai - dt); p.inv = Math.max(0, p.inv - dt); p.tiro = Math.max(0, p.tiro - dt); p.ag = p.chao && p.cai <= 0 && (K.segura('agacha') || e.y > 0.55);
    const vm = p.cai > 0 ? 0 : forca >= 0 ? 40 : p.ag ? 105 : 285, quer = Math.abs(e.x) > 0.22 ? Math.sign(e.x) : 0; if (quer && p.cai <= 0) p.dir = quer; p.v = lerp(p.v, quer * vm, Math.min(1, dt * 9)); p.x = lim(p.x + p.v * dt); p.f += Math.abs(p.v) * dt * 0.034;
    if (K.tocou('salta') && p.chao && p.cai <= 0) { p.vy = -820; p.chao = false; forca = -1; K.sfx('hop'); } if (!p.chao) { p.vy += 1900 * dt; p.y += p.vy * dt; if (p.y >= 0) { p.y = 0; p.vy = 0; p.chao = true; po(p.x, 0, 3); } }
    mirar(dt, carrega);
  }
  function mirar(dt, carrega) {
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
      let g = 0; if (dist < visao() && !escondido()) { const perto = 1 - dist / visao(), barulho = car.dentro ? (Math.abs(p.v) > 250 ? 1.7 : Math.abs(p.v) > 30 ? 0.8 : 0.16) : !p.chao ? 1 : Math.abs(p.v) > 150 ? 0.95 : p.ag ? (Math.abs(p.v) > 30 ? 0.2 : 0.1) + n * 0.012 : Math.abs(p.v) > 30 ? 0.55 : 0.3; g = (0.25 + perto) * barulho * (Math.sign(d) === a.dir ? 1.15 : 0.6) * (0.85 + n * 0.035); if (dist < par * 0.8) g += p.ag ? 0.3 : 1; if (a.st === 'olha' && a.o > 0.7) g = Math.abs(p.v) > 26 || !p.chao ? 1.5 + n * 0.05 : p.ag || car.dentro ? 0.02 : 0.35; }
      a.medo = clamp(a.medo + (g > 0 ? g : -0.24) * dt, 0, 1); if (a.medo > 0.45 && !a.avisou) { a.avisou = true; K.sfx('ping'); K.diz('Chiu! Ele ouviu! Esconde-te!'); } if (a.medo < 0.2) a.avisou = false; if (a.medo >= 1) assusta();
    } else if (a.st === 'ruge') { al = 1; a.dir = Math.sign(d) || 1; if (a.c <= 0) { a.st = 'carga'; a.c = 2.6; a.bateu = false; } }
    else if (a.st === 'carga') { k = 1; a.x += a.dir * vel * (0.86 + n * 0.012) * dt; if (car.dentro && !a.bateu && dist < 120) { a.bateu = true; abana = 0.4; a.dir *= -1; a.c = 1.4; K.sfx('clong'); K.diz('Aqui dentro estamos seguros!', true); } if (!car.dentro && !a.bateu && dist < 62 && p.y > -78 && p.inv <= 0) { a.bateu = true; p.cai = 1.5; p.inv = 2.6; forca = -1; abana = 0.5; fugas++; K.sfx('boing'); K.diz('Ups! Da próxima vez, salta por cima!', true); } if (a.c <= 0 || a.x < 80 || a.x > L - 80) { a.x = lim(a.x); a.st = 'come'; a.c = 3; a.medo = 0; } }
    else if (a.st === 'foge') { k = 1; a.x += a.dir * vel * dt; if (Math.random() < dt * 14) po(a.x - a.dir * 40, 0, 1); if (a.x < 80 || a.x > L - 80) { a.x = lim(a.x); a.dir *= -1; } if (a.c <= 0) { a.st = 'come'; a.c = rnd(2, 4); a.medo = 0.15; } }
    else if (a.st === 'sono') { if (a.c > 1) { k = 0.3; a.x = lim(a.x + a.dir * 36 * dt); } if (a.c <= 0) { a.st = 'dorme'; K.sfx('uuu'); po(a.x, 0, 8); K.banner('💤 ADORMECEU! CORRE PARA LÁ!', 1700); K.diz('Adormeceu! Corre para o tratar!', true); } }
    else if (a.st === 'dorme' && dist < 130 && p.chao && !car.dentro) trata();
    a.k = lerp(a.k, k, Math.min(1, dt * 8)); a.come = lerp(a.come, come, Math.min(1, dt * 4)); a.alerta = lerp(a.alerta, al, Math.min(1, dt * 6)); a.f += dt * (k > 0.7 ? 13 : 6) * (a.id === 'elefante' || a.id === 'girafa' ? 0.7 : 1);
  }
  function assusta() {
    a.medo = 1; if (FEROZ[a.id] && Math.abs(p.x - a.x) < 620) { a.st = 'ruge'; a.c = Math.max(0.6, 1 - dif() * 0.02); K.sfx('roar'); K.banner(car.dentro ? '🛻 AQUI ESTÁS SEGURO!' : '⬆️ SALTA POR CIMA!', 1300); K.diz(car.dentro ? 'Vem aí! Fica na caminhonete!' : 'Vem aí! Salta!', true); return; }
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
  function trata() { fase = 'trata'; ft = 0; ex = null; ferr = null; forca = -1; erro = 0; const falta = males.filter(function (m) { return !m.ok; }).length; sonoM = sono = Math.max(9, 11 + falta * 3.9 + males.filter(function (m) { return !m.ok && EXAMES[m.t]; }).length * 4 - dif() * 0.45 + (D.n < 3 ? 9 : D.n < 6 ? 4 : 0)); K.sfx('pop'); K.diz(D.n < 2 ? 'Escolhe a ferramenta, e toca na ferida!' : 'Depressa, antes que acorde!', true); }
  function passo(m) { return MALES[m.t].passos[m.i]; }
  function ponteiro() { return 0.5 + 0.5 * Math.sin(tempo * (2.6 + dif() * 0.13)); }
  function mesa() { const W = G.W, H = G.H, dt = W > H, f = G.bicho.info(a.id, true), s = Math.min(W * (dt ? 0.62 : 0.86) / f.larg, H * (dt ? 0.42 : 0.3) / (f.B * 2)), tr = f.larg - f.C * 2.1; return { s: s, x: W / 2 - tr * 0.42 * s, y: H * (dt ? 0.68 : 0.58), f: f }; }
  function ponto(m) { const q = mesa(); return [q.x + m.u * q.f.C * q.s, q.y + (q.f.yc + m.v * q.f.B) * q.s]; }
  function curou(m, x, y) { m.ok = true; K.sfx('star'); K.explode(x, y, 12, ['#7dff9a', '#ffe08a', '#ffffff']); const f = males.filter(function (e) { return !e.ok; }).length; if (f) K.diz(f === 1 ? 'Boa! Só falta uma!' : 'Boa! Faltam ' + f + '!', true); }

  /* ---------------- os exames: um quadro de 440 x 300, com o zero no meio ---------------- */
  function quadro() { const W = G.W, H = G.H, sa = K.sa || { t: 0, b: 0 }, dt = W > H, y0 = sa.t + (dt ? 56 : 104), h = H - y0 - sa.b - 14, u = Math.min((W - 24) / 452, h / 352); return { u: u, x: W / 2, y: y0 + (dt ? h / 2 : Math.min(h / 2, 200 * u + 20)) + 18 * u }; }
  function abre(m) {
    const n = dif(); ex = { m: m, t: m.t, et: 0, fim: 0, n: 0 }; K.sfx('pop'); K.diz(EXAMES[m.t].diz, true);
    if (m.t === 'osso') { ex.lx = -150; ex.ly = 95; ex.q = K.esc([-132, 0, 132]) + rnd(-16, 16); if (Math.abs(ex.q + 150) < 60) ex.q = rnd(0, 140); ex.ve = 0; ex.et2 = 0; ex.pc = []; const np = n < 5 ? 1 : n < 11 ? 2 : 3; for (let i = 0; i < np; i++) ex.pc.push({ s: (i - (np - 1) / 2) * 74, x: (np === 1 ? 90 : (np - 1 - i - (np - 1) / 2) * 120), y: 92, ok: false }); }
    else if (m.t === 'coracao') { ex.f = 0; ex.p = Math.max(0.95, 1.45 - n * 0.03); ex.max = 5; }
    else if (m.t === 'pulgas') { ex.l = []; ex.max = 5 + Math.floor(n / 4); for (let i = 0; i < ex.max; i++) ex.l.push({ x: rnd(-170, 150), y: rnd(-80, 100), c: rnd(0.5, 1.4), z: 0 }); }
    else if (m.t === 'dentes') { ex.l = []; const suj = 4 + Math.floor(n / 4), o = []; for (let i = 0; i < 12; i++) o.push(i); o.sort(function () { return Math.random() - 0.5; }); for (let i = 0; i < 12; i++) ex.l.push({ s: o.indexOf(i) < suj ? 1 : 0 }); ex.lx = 0; ex.ly = 0; }
    else { ex.a = null; ex.g = 0; ex.max = 4 + Math.floor(n / 6); }
  }
  function dente(i) { return [(i % 6 - 2.5) * 56, i < 6 ? -46 : 50]; }
  function exPasso(dt) {
    const q = quadro(), L2 = function (o) { return [(o.x - q.x) / q.u, (o.y - q.y) / q.u]; }, d = K.dedo('ex'), l = d ? L2(d) : null, n = dif(); ex.et += dt;
    if (ex.fim > 0) { ex.fim -= dt; if (ex.fim <= 0) { const m = ex.m, z = ponto(m); ex = null; curou(m, z[0], z[1]); } return; }
    const acaba = function (txt) { ex.fim = 0.9; K.sfx('tada'); K.diz(txt, true); K.explode(q.x, q.y, 18, ['#7dff9a', '#ffe08a', '#ffffff']); };
    if (ex.t === 'osso') {
      if (!ex.et2) {
        if (l) { ex.lx = clamp(l[0], -190, 190); ex.ly = clamp(l[1], -110, 120); } if (Math.hypot(ex.lx - ex.q, ex.ly) < 40) { ex.ve += dt; if (ex.ve > 0.7) { ex.et2 = 0.01; K.sfx('ping'); K.diz('Encontraste! Agora encaixa o osso no lugar!', true); } } else ex.ve = Math.max(0, ex.ve - dt * 2); return;
      }
      ex.et2 += dt; if (!l) { ex.na = null; return; } if (!ex.na && ex.et2 > 0.35) { let md = 62; for (const o of ex.pc) if (!o.ok) { const w = Math.hypot(o.x - l[0], o.y - l[1]); if (w < md) { md = w; ex.na = o; } } }
      const o = ex.na; if (o) { o.x = clamp(l[0], -205, 205); o.y = clamp(l[1], -110, 125); if (Math.hypot(o.x - o.s, o.y + 30) < 20 - n * 0.4) { o.x = o.s; o.y = -30; o.ok = true; ex.na = null; K.sfx('tampa'); if (ex.pc.every(function (e) { return e.ok; })) acaba('O osso está direitinho!'); } }
    } else if (ex.t === 'coracao') {
      const a0 = ex.f; ex.f += dt / ex.p; if (Math.floor(a0) !== Math.floor(ex.f)) ex.bom = false; ex.bate = Math.max(0, (ex.bate || 0) - dt * 4); ex.mau = Math.max(0, (ex.mau || 0) - dt * 3); if (Math.floor(a0 + 0.3) !== Math.floor(ex.f + 0.3)) { ex.bate = 1; K.sfx('kick'); }
      if ((K.taps.length || K.tocou('mira') || K.tocou('salta')) && !ex.bom && ex.et > 0.3) { if (Math.abs(ex.f % 1 - 0.7) < 0.15 - n * 0.003) { ex.bom = true; ex.n++; K.sfx('ping'); if (ex.n >= ex.max) acaba('O coração está a bater bem!'); } else { ex.mau = 1; sono -= 0.5; K.sfx('boing'); } }
    } else if (ex.t === 'pulgas') {
      for (const o of ex.l) { if (o.ok) { o.x = lerp(o.x, 185, Math.min(1, dt * 7)); o.y = lerp(o.y, 95, Math.min(1, dt * 7)); continue; } o.c -= dt; if (o.c <= 0) { o.c = rnd(0.75, 1.5) - n * 0.02; o.a = [o.x, o.y]; o.b = [clamp(o.x + rnd(-120, 120), -185, 135), clamp(o.y + rnd(-90, 90), -85, 110)]; o.z = 1; } if (o.z > 0) { o.z = Math.max(0, o.z - dt * 4); const k = 1 - o.z; o.x = lerp(o.a[0], o.b[0], k); o.y = lerp(o.a[1], o.b[1], k) - Math.sin(k * Math.PI) * 34; } }
      for (const w of K.taps) { const v = L2(w); let m = null, md = Math.max(38, 26 / q.u); for (const o of ex.l) if (!o.ok) { const z = Math.hypot(o.x - v[0], o.y - v[1]); if (z < md) { md = z; m = o; } } if (m) { m.ok = true; ex.n++; K.sfx('pop'); if (ex.n >= ex.max) acaba('Já não há pulgas! Que alívio!'); } }
    } else if (ex.t === 'dentes') {
      if (!l) { ex.u = null; return; } const mv = ex.u ? Math.min(60, Math.hypot(l[0] - ex.u[0], l[1] - ex.u[1])) : 0; ex.u = l; ex.lx = l[0]; ex.ly = l[1]; ex.som = (ex.som || 0) + mv; if (ex.som > 90) { ex.som = 0; K.sfx('splash'); }
      ex.l.forEach(function (o, i) { if (o.s <= 0) return; const z = dente(i); if (Math.abs(z[0] - l[0]) < 38 && Math.abs(z[1] - l[1]) < 46) { o.s -= mv / (170 + n * 8); if (o.s <= 0) { o.s = 0; o.b = 1; K.sfx('star'); if (ex.l.every(function (e) { return e.s <= 0; })) acaba('Que dentes tão branquinhos!'); } } });
    } else {
      if (!l || Math.hypot(l[0], l[1]) < 22) { ex.a = null; return; } const an = Math.atan2(l[1], l[0]); ex.lx = l[0]; ex.ly = l[1]; if (ex.a !== null) { const w = ((an - ex.a + Math.PI * 3) % TAU) - Math.PI; if (!ex.s && Math.abs(ex.g + w) > 0.4) ex.s = Math.sign(ex.g + w); ex.g = ex.s ? (ex.s > 0 ? Math.max(0, ex.g + w) : Math.min(0, ex.g + w)) : ex.g + w; if (ex.s && ex.g === 0 && !ex.n) ex.s = 0; } ex.a = an;
      const v = Math.floor(Math.abs(ex.g) / TAU); if (v > ex.n) { ex.n = v; K.sfx('tampa'); if (v >= ex.max) acaba('Que ligadura tão bem feita!'); }
    }
  }
  function pele(c, cor) { c.fillStyle = cor; c.fillRect(-214, -112, 428, 250); c.strokeStyle = tom(cor, 0.82); c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 90; i++) { const x = -205 + (i * 157.3) % 410, y = -104 + (i * 97 + (i % 7) * 31) % 228; c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 5, x + 4, y + 12); } c.stroke(); }
  function ossoD(c, x, y, w, cor) { c.fillStyle = cor; const h = 15; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (k) { c.beginPath(); c.arc(x + k[0] * (w / 2 - 6), y + k[1] * 8, 11, 0, TAU); c.fill(); }); c.fillRect(x - w / 2 + 4, y - h / 2, w - 8, h); }
  function perna(c, cor) { const g = c.createLinearGradient(0, -62, 0, 62); g.addColorStop(0, tom(cor, 1.18)); g.addColorStop(1, tom(cor, 0.72)); c.fillStyle = g; c.beginPath(); c.moveTo(-214, -58); c.bezierCurveTo(-120, -50, -40, -36, 70, -40); c.bezierCurveTo(130, -56, 200, -44, 206, 0); c.bezierCurveTo(206, 48, 130, 54, 70, 42); c.bezierCurveTo(-40, 40, -120, 56, -214, 62); c.closePath(); c.fill(); c.strokeStyle = tom(cor, 0.6); c.lineWidth = 3; [-18, 4, 24].forEach(function (y) { c.beginPath(); c.moveTo(202, y); c.lineTo(176, y); c.stroke(); }); }
  function exDes(c, t, W, H) {
    const q = quadro(), cor = PELO[a.id]; c.fillStyle = 'rgba(10,20,30,.55)'; c.fillRect(0, 0, W, H); c.save(); c.translate(q.x, q.y); c.scale(q.u, q.u); K.caixa(c, -224, -158, 448, 306, 22, '#fdfaf2', '#3f8f86', 6); K.letra(c, ex.t === 'osso' && ex.et2 ? '🦴 ENCAIXA O OSSO' : EXAMES[ex.t].tit, 0, -136, 22, '#fff', 420);
    c.save(); c.beginPath(); K.rr(c, -214, -114, 428, 252, 14); c.clip();
    if (ex.t === 'osso') {
      if (!ex.et2) {
        c.fillStyle = '#cfe6df'; c.fillRect(-214, -114, 428, 254); perna(c, cor); c.save(); c.beginPath(); c.arc(ex.lx, ex.ly, 58, 0, TAU); c.clip(); c.fillStyle = '#0d2236'; c.fillRect(-214, -114, 428, 254); c.globalAlpha = 0.35; perna(c, '#5f8fb5'); c.globalAlpha = 1; [-132, 0, 132].forEach(function (x) { ossoD(c, x, 2, 120, '#dff3ff'); }); c.strokeStyle = '#0d2236'; c.lineWidth = 6; c.beginPath(); c.moveTo(ex.q - 5, -22); c.lineTo(ex.q + 6, -4); c.lineTo(ex.q - 6, 6); c.lineTo(ex.q + 5, 26); c.stroke(); K.circ(c, ex.q, 2, 24 + Math.sin(t * 6) * 3, 'rgba(255,80,80,.3)', '#ff6b6b', 3); c.restore();
        K.circ(c, ex.lx, ex.ly, 58, 'rgba(160,220,255,.1)', '#2b4a63', 9); if (ex.ve > 0) { c.strokeStyle = '#7ddc6a'; c.lineWidth = 9; c.beginPath(); c.arc(ex.lx, ex.ly, 58, -HP, -HP + TAU * clamp(ex.ve / 0.7, 0, 1)); c.stroke(); } if (ex.et < 4 && !K.dedo('ex')) K.emoji(c, '👆', ex.lx + 12 + Math.sin(t * 4) * 16, ex.ly + 34, 40);
      } else {
        c.fillStyle = '#0d2236'; c.fillRect(-214, -114, 428, 254); const np = ex.pc.length, w = np * 74, b = 200 - w / 2; [-1, 1].forEach(function (k) { ossoD(c, k * (w / 2 + b / 2 + 2), -30, b, '#dff3ff'); c.fillStyle = '#0d2236'; c.fillRect(k > 0 ? w / 2 - 14 : -w / 2 - 2, -56, 16, 52); });
        ex.pc.forEach(function (o, i) { c.setLineDash([6, 5]); c.strokeStyle = 'rgba(160,220,255,.7)'; c.lineWidth = 2.5; c.strokeRect(o.s - 35, -45, 70, 30); c.setLineDash([]); c.save(); c.translate(o.x, o.y); const z = 6 + i * 3; K.poli(c, [[-35, -13], [-35 + z, 0], [-35, 13], [35, 13], [35 - z, 0], [35, -13]], o.ok ? '#b8ffc4' : '#fff4cf', o === ex.na ? '#ffd60a' : '#7fb6d6', 3); if (np > 1) K.letra(c, String(i + 1), 0, 1, 17, '#fff'); c.restore(); if (np > 1 && !o.ok) K.letra(c, String(i + 1), o.s, -30, 17, '#9fd8ff'); });
      }
    } else if (ex.t === 'coracao') {
      pele(c, cor); const k = 1 + (ex.bate || 0) * 0.14, f = ex.f % 1; c.save(); c.translate(0, 6); c.scale(k, k); K.emoji(c, ex.mau > 0 ? '💔' : '❤️', 0, 0, 92); c.restore(); K.circ(c, 0, 6, 64, 'rgba(0,0,0,0)', 'rgba(255,255,255,.9)', 5); const raio = f < 0.7 ? 64 + (0.7 - f) / 0.7 * 90 : 64 - (f - 0.7) / 0.3 * 34, certo = Math.abs(f - 0.7) < 0.15 - dif() * 0.003; K.circ(c, 0, 6, raio, 'rgba(0,0,0,0)', certo ? '#38d65a' : '#ff5d8f', 9); K.emoji(c, '🩺', 122, -48, 60); for (let i = 0; i < ex.max; i++) K.emoji(c, i < ex.n ? '💚' : '🤍', (i - (ex.max - 1) / 2) * 44, 114, 32); if (ex.et < 5 && certo) K.emoji(c, '👆', 40, 52, 44);
    } else if (ex.t === 'pulgas') {
      pele(c, cor); K.emoji(c, '🫙', 185, 98, 66); for (const o of ex.l) { if (o.ok && Math.hypot(o.x - 185, o.y - 95) < 6) continue; c.save(); c.translate(o.x, o.y); if (o.ok) c.scale(0.6, 0.6); c.strokeStyle = '#2a1a14'; c.lineWidth = 3; c.beginPath(); [-8, 0, 8].forEach(function (x) { c.moveTo(x, 4); c.lineTo(x - 5, 15); c.moveTo(x, 4); c.lineTo(x + 7, 15); }); c.stroke(); c.fillStyle = '#5a2f22'; c.beginPath(); c.ellipse(0, 0, 17, 11, 0, 0, TAU); c.fill(); K.circ(c, 9, -5, 5.5, '#fff'); K.circ(c, 10.5, -5, 2.6, '#111'); c.restore(); } K.letra(c, ex.n + ' / ' + ex.max, 180, 46, 22, '#fff', 70);
    } else if (ex.t === 'dentes') {
      c.fillStyle = cor; c.fillRect(-214, -114, 428, 254); c.fillStyle = '#7d2436'; c.beginPath(); c.ellipse(0, 4, 206, 112, 0, 0, TAU); c.fill(); c.fillStyle = '#e8798c'; c.beginPath(); c.ellipse(0, 84, 110, 34, 0, 0, TAU); c.fill(); c.fillStyle = '#f2a0ac'; c.beginPath(); c.ellipse(0, -84, 178, 24, 0, 0, TAU); c.ellipse(0, 90, 178, 22, 0, 0, TAU); c.fill();
      ex.l.forEach(function (o, i) { const z = dente(i), cima = i < 6 ? 1 : -1, can = i % 6 === 1 || i % 6 === 4, h = can ? 78 : 58; c.save(); c.translate(z[0], z[1]); c.scale(1, cima); c.fillStyle = '#fffdf4'; c.strokeStyle = '#d9cfb4'; c.lineWidth = 2; c.beginPath(); c.moveTo(-24, -34); c.lineTo(24, -34); c.quadraticCurveTo(24, h - 44, can ? 3 : 14, h - 34); c.lineTo(can ? -3 : -14, h - 34); c.quadraticCurveTo(-24, h - 44, -24, -34); c.fill(); c.stroke(); if (o.s > 0) { c.globalAlpha = 0.25 + o.s * 0.7; [[-9, -14, 11], [8, -4, 12], [-4, 8, 9]].forEach(function (e) { K.circ(c, e[0], e[1], e[2], '#8a7a2c'); }); c.globalAlpha = 1; } c.restore(); if (o.b > 0) { o.b -= 0.02; K.emoji(c, '✨', z[0] + 10, z[1] - 12, 30); } });
      K.emoji(c, '🪥', ex.lx + 22, ex.ly + 20, 74); if (K.dedo('ex')) for (let i = 0; i < 4; i++) K.circ(c, ex.lx + Math.sin(t * 9 + i * 2) * 24, ex.ly + Math.cos(t * 8 + i) * 18, 8, 'rgba(255,255,255,.85)');
    } else {
      c.fillStyle = '#cfe6df'; c.fillRect(-214, -114, 428, 254); const v = Math.abs(ex.g) / TAU, g = c.createLinearGradient(-44, 0, 44, 0); g.addColorStop(0, tom(cor, 1.15)); g.addColorStop(1, tom(cor, 0.7)); c.fillStyle = g; c.beginPath(); c.moveTo(-40, -116); c.lineTo(-36, 74); c.bezierCurveTo(-56, 96, -54, 128, 0, 128); c.bezierCurveTo(54, 128, 56, 96, 36, 74); c.lineTo(40, -116); c.closePath(); c.fill(); if (v < 1) K.circ(c, 0, 0, 30, 'rgba(255,90,80,.35)'); const h = 120 / ex.max; for (let i = 0; i < Math.min(ex.max, Math.ceil(v)); i++) { const k = clamp(v - i, 0, 1), y = 62 - i * h; c.save(); c.beginPath(); c.rect(-52, y - h - 8, 104 * k, h + 24); c.clip(); K.poli(c, [[-46, y - h + 8], [46, y - h - 4], [46, y], [-46, y + 12]], i % 2 ? '#ffffff' : '#f1ede0', '#cfc8b4', 2); c.restore(); }
      const an = ex.a === null ? t * 2.4 * (ex.s || 1) : ex.a, rx = ex.a === null ? Math.cos(an) * 104 : ex.lx, ry = ex.a === null ? Math.sin(an) * 84 : ex.ly; c.setLineDash([12, 10]); c.strokeStyle = 'rgba(63,143,134,.75)'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 104, 84, 0, 0, TAU); c.stroke(); c.setLineDash([]); if (!ex.fim) { c.strokeStyle = '#f7f3e6'; c.lineWidth = 14; c.beginPath(); c.moveTo(Math.cos(an) * 38, Math.min(v, ex.max - 1) * -h + 50); c.lineTo(rx, ry); c.stroke(); K.circ(c, rx, ry, 19, '#fffdf6', '#d9d2bf', 4); K.circ(c, rx, ry, 7, '#d9d2bf'); if (ex.a === null) K.emoji(c, '👆', rx + 8, ry + 28, 40); } K.letra(c, Math.min(ex.n, ex.max) + ' / ' + ex.max, 172, -88, 24, '#fff', 80);
    }
    c.restore(); if (ex.fim > 0) { K.emoji(c, '✅', 0, 0, 110 * Math.min(1, (0.9 - ex.fim) * 5)); } c.restore();
    if (ex.t !== 'coracao' && ex.t !== 'pulgas') K.zona('ex', q.x - 224 * q.u, q.y - 158 * q.u, 448 * q.u, 306 * q.u);
  }
  function trataPasso(dt) {
    if (ex) { gasto += dt; if (!ex.fim) sono -= dt * 0.6; exPasso(dt); if (sono > 0) { if (sono < 4 && !ex) K.diz('Depressa!', true); if (males.some(function (m) { return !m.ok; })) return; } }
    sono -= dt; gasto += dt; erro = Math.max(0, erro - dt); for (const k in FERR) if (K.tocou('f_' + k)) { ferr = k; K.sfx('clic'); }
    if (sono < 5 && sono + dt >= 5) K.diz('Está quase a acordar! Depressa!', true); const raio = clamp(Math.min(G.W, G.H) * 0.13, 44, 80);
    for (const q of K.taps) {
      let m = null, md = raio; for (const e of males) if (!e.ok) { const s = ponto(e), d = Math.hypot(s[0] - q.x, s[1] - q.y); if (d < md) { md = d; m = e; } } if (!m) continue; const s = ponto(m), ps = passo(m);
      if (EXAMES[m.t]) { abre(m); return; }
      if (!ferr) { K.diz('Primeiro escolhe a ferramenta!', true); continue; }
      if (ferr !== ps[0]) { sono -= 2.2; erro = 0.4; K.sfx('boing'); K.diz(ferr === 'liga' && ps[0] === 'limpa' ? 'Primeiro limpa!' : 'Essa não serve! Precisa de ' + { limpa: 'limpar', pinca: 'tirar o espinho', corta: 'cortar a corda', liga: 'uma ligadura', remedio: 'remédio' }[ps[0]] + '!', true); continue; }
      if (ferr === 'remedio' && Math.abs(ponteiro() - 0.5) > 0.17) { sono -= 1.6; erro = 0.4; K.sfx('boing'); K.diz('Só quando o ponteiro está no verde!', true); continue; }
      m.n++; m.b = 0.25; K.sfx({ limpa: 'splash', pinca: 'pop', corta: 'clic', liga: 'tampa', remedio: 'star' }[ferr]); for (let i = 0; i < 5; i++) K.part(s[0], s[1], { vx: rnd(-120, 120), vy: rnd(-160, -20), g: 300, d: 0.6, r: 18, txt: { limpa: '🫧', pinca: '✨', corta: '✨', liga: '💚', remedio: '💚' }[ferr] });
      if (m.n >= ps[1]) { viu[ps[0]] = (viu[ps[0]] || 0) + 1; m.n = 0; m.i++; if (m.i >= MALES[m.t].passos.length) curou(m, s[0], s[1]); }
    }
    for (const m of males) m.b = Math.max(0, (m.b || 0) - dt);
    if (males.every(function (m) { return m.ok; })) { fase = 'acorda'; ft = 0; a.st = 'livre'; a.dir = 1; a.feliz = true; a.tonto = 0; p.dir = 1; p.x = lim(a.x - G.bicho.info(a.id).C - 90); p.ag = false; D.salvos[a.id] = (D.salvos[a.id] || 0) + 1; G.addStars(estrelas()); K.sfx('tada'); K.chuva(40); K.diz('Conseguiste! ' + NOME[a.id][0].toUpperCase() + NOME[a.id].slice(1) + ' está bom! Obrigado!', true); return; }
    if (sono <= 0) { ex = null; fase = 'segue'; ft = 0; a.st = 'foge'; a.c = 1.6; a.dose = DOSE[a.id] - 1; a.doseT = 30; a.medo = 0; a.dir = a.x > L / 2 ? -1 : 1; fugas++; dardos = Math.max(dardos, 2); K.sfx('uuu'); K.banner('😮 ACORDOU!', 1500); K.diz('Acordou! Só precisa de mais um dardo. O que já trataste ficou bom!', true); }
  }
  function estrelas() { const m = fugas + Math.floor(erros / 2); return m <= 1 ? 3 : m <= 4 ? 2 : 1; }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; abana = Math.max(0, abana - dt); for (let i = fais.length - 1; i >= 0; i--) { const q = fais[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > q.d) fais.splice(i, 1); }
    if (fase === 'chama') { if (ft > 0.6 && (K.tocou('vai') || K.tocou('mira') || K.tocou('salta'))) { fase = 'segue'; ft = 0; K.sfx('vroom'); K.diz(D.n < 2 ? 'Leva a caminhonete até ao animal! Ao pé dele, devagar!' : 'Vamos!', true); } }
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
  const ZECO = { alt: 104, cab: 1.3, forte: 0.3, pele: '#e8b48c', camisola: '#2a9d6f', manga: 'curta', calca: '#2f4b7a', sapato: '#d14b4b', cabelo: '#5a3417', corte: 'menino', humor: 'feliz' };
  function carroDes(c, x, t) {
    const an = Math.abs(car.v), sal = an > 60 ? Math.abs(Math.sin(car.x * 0.021)) * 5 + Math.sin(t * 34) * 1.2 : 0, atira = car.dentro && (forca >= 0 || p.tiro > 0 || dardo); c.save(); c.translate(x, 0); c.scale(car.dir, 1); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 2, 128, 8, 0, 0, TAU); c.fill(); c.save(); c.translate(0, -sal);
    // quem vai lá dentro: ao volante, ou de pé atrás para atirar
    if (car.dentro || car.vem) { c.save(); c.beginPath(); c.rect(-130, -240, 260, 176); c.clip(); c.translate(atira ? -66 : 8, atira ? -34 : 12); const ps = atira ? { pa: -0.14, da: 0.1, pb: 0.14, db: 0.08, bA: -ANG * 0.9 + (p.tiro > 0 ? -0.15 : 0), eA: 0, bB: 0.1, eB: -0.35, t: t } : { pa: -0.1, da: 0, pb: 0.1, db: 0, bA: 1.1, eA: -0.3, bB: 1.2, eB: -0.4, t: t }; if (!atira) c.scale(0.84, 0.84); G.humano(c, ps, car.vem ? ZECO : atira ? ARMADO : CORPO); c.restore(); }
    c.fillStyle = '#20262e'; K.rr(c, -108, -34, 218, 14, 5); c.fill(); const g = c.createLinearGradient(0, -110, 0, -24); g.addColorStop(0, '#6fa35a'); g.addColorStop(0.55, '#4c7f3d'); g.addColorStop(1, '#2f5528');
    c.fillStyle = g; c.beginPath(); c.moveTo(-122, -30); c.lineTo(-122, -70); c.lineTo(-24, -70); c.lineTo(-24, -72); c.lineTo(58, -72); c.bezierCurveTo(88, -70, 114, -66, 118, -54); c.lineTo(120, -28); c.lineTo(-122, -28); c.closePath(); c.fill();
    c.strokeStyle = '#3d6a32'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-21, -72); c.lineTo(-19, -116); c.lineTo(32, -116); c.lineTo(57, -73); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-21, -72); c.lineTo(57, -72); c.stroke();
    c.fillStyle = 'rgba(190,230,250,.3)'; c.beginPath(); c.moveTo(-16, -74); c.lineTo(-14, -112); c.lineTo(30, -112); c.lineTo(51, -74); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(34, -100); c.lineTo(24, -80); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; c.strokeRect(-20, -68, 58, 38); c.beginPath(); c.moveTo(-118, -52); c.lineTo(-26, -52); c.stroke(); c.fillStyle = '#d8dee4'; K.rr(c, 20, -60, 13, 4, 2); c.fill(); K.circ(c, 0, -49, 13, '#ffffff'); c.fillStyle = '#e63946'; c.fillRect(-2.6, -57, 5.2, 16); c.fillRect(-8, -51.6, 16, 5.2); K.emoji(c, '🐾', -72, -50, 24);
    c.fillStyle = '#c9d1d9'; K.rr(c, 106, -36, 20, 9, 3); c.fill(); K.rr(c, -128, -36, 14, 9, 3); c.fill(); K.circ(c, 112, -50, 7, '#fff3b0', '#d8dee4', 2); c.fillStyle = '#e63946'; c.fillRect(-122, -62, 5, 12); c.fillStyle = '#ffb703'; K.rr(c, -2, -127, 22, 9, 4); c.fill(); c.restore();
    [-74, 76].forEach(function (w) { c.fillStyle = '#1b2027'; c.beginPath(); c.arc(w, -28 - sal * 0.5, 31, Math.PI, TAU); c.fill(); K.circ(c, w, -24, 25, '#23282f', '#0e1115', 3); K.circ(c, w, -24, 13, '#b9c2cb'); c.strokeStyle = '#59636e'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 5; i++) { const q = car.f * car.dir + i * TAU / 5; c.moveTo(w, -24); c.lineTo(w + Math.cos(q) * 12, -24 + Math.sin(q) * 12); } c.stroke(); }); c.restore();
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
    if (G.real) G.real.segue((cam ? cam.x : 0) * (G.W > G.H ? Math.min(G.H / 520, G.W / 1050) : Math.max(0.4, G.W / 860)), 0);      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H, sa = K.desenha(), dt = W > H, s = dt ? Math.min(H / 520, W / 1050) : Math.max(0.4, W / 860), oy = H * (dt ? 0.76 : 0.6), meio = W / s;
    if (fase === 'trata') { mesaDes(c, t, sa, W, H, dt); return; }
    const alvo = fase === 'chama' ? a.x + (dt ? meio * 0.24 : 0) : fase === 'acorda' ? p.x + meio * 0.24 : p.x + p.dir * meio * (forca >= 0 ? 0.33 : car.dentro ? 0.26 : 0.2); if (!cam) cam = { x: alvo }; cam.x = lerp(cam.x, alvo, fase === 'chama' ? 1 : 0.055); const cx = clamp(cam.x, meio / 2 - 160, L - meio / 2 + 160), tx = abana > 0 ? Math.sin(t * 60) * 8 * abana : 0;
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
    if (fase !== 'chama') { const esc = escondido(); if (Math.abs(X(car.x)) < fora) carroDes(c, X(car.x), t); if (!car.dentro) { if (esc) c.globalAlpha = 0.9; pessoa(c, X(p.x), t); c.globalAlpha = 1; } }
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
    else if (EXAMES[m.t]) { K.circ(c, 0, 0, 34 + Math.sin(t * 5) * 3, '#fff6d6', '#ffb703', 5); K.emoji(c, EXAMES[m.t].ic, 0, 0, 46); }
    else { K.circ(c, 0, 0, 28 + Math.sin(t * 5) * 4, 'rgba(255,80,60,.35)'); K.emoji(c, '🌡️', 0, 0, 44); }
    if (ps && ps[0] === 'liga') K.circ(c, 0, 0, 26, 'rgba(255,255,255,.35)', 'rgba(255,255,255,.9)', 3); c.restore();
  }
  function mesaDes(c, t, sa, W, H, dt) {
    const q = mesa(), s = q.s, oy = q.y; paisagem(c, W, H, oy, 1, a.x, t); chaoDes(c, W, H, oy, 1, a.x);
    // a manta do veterinário
    c.fillStyle = '#3f8f86'; c.beginPath(); c.ellipse(W / 2, oy + 6, W * (dt ? 0.4 : 0.47), H * 0.075, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.ellipse(W / 2, oy + 6, W * (dt ? 0.375 : 0.44), H * 0.06, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    const u = sono / sonoM, mexe = u < 0.25 ? Math.sin(t * 24) * 3 : 0; c.save(); c.translate(q.x + mexe + (erro > 0 ? Math.sin(t * 70) * 6 : 0), oy + 6); c.scale(s, s); G.bicho(c, a.id, { dorme: true, t: t }); c.restore();
    const r0 = clamp(Math.min(W, H) * 0.1, 34, 62); males.forEach(function (m) { const z = ponto(m); if (m.ok) { K.circ(c, z[0], z[1], r0 * 0.6, 'rgba(255,255,255,.85)', '#7ddc6a', 3); K.emoji(c, m.t === 'febre' || m.t === 'coracao' ? '💚' : m.t === 'lama' || m.t === 'dentes' || m.t === 'pulgas' ? '✨' : '🩹', z[0], z[1], r0 * 0.8); return; } K.circ(c, z[0], z[1], r0 * (1 + Math.sin(t * 4 + m.s) * 0.05), 'rgba(255,255,255,.4)', '#fff', 3); mal(c, m, z[0], z[1], r0 / 54, t); const ps = passo(m); if (EXAMES[m.t]) { if (D.n < 3 || Object.keys(viu).length === 0) K.emoji(c, '👆', z[0] + r0 * 0.5, z[1] + r0 * 0.8 + Math.sin(t * 6) * 4, r0 * 0.7); } else if (ps[0] === 'liga' || (viu[ps[0]] || 0) < 2) K.emoji(c, FERR[ps[0]].ic, z[0] + r0 * 0.86, z[1] - r0 * 0.86, r0 * 0.62); });
    for (let i = 0; i < 3; i++) { const v = (t * 0.35 + i / 3) % 1; c.globalAlpha = (1 - v) * clamp(u * 2, 0, 1); K.letra(c, 'z', W * 0.72 + v * 40, oy - H * 0.3 - v * 60, 20 + v * 20, '#fff'); c.globalAlpha = 1; }
    if (ex) exDes(c, t, W, H);
    // quanto falta para acordar
    const bw = Math.min(W * 0.42, 340), bx = dt ? W / 2 - bw / 2 : sa.l + 14, by = sa.t + 14; K.caixa(c, bx, by, bw, 34, 17, 'rgba(20,25,40,.7)'); c.fillStyle = u < 0.25 ? '#ff4d5e' : u < 0.5 ? '#ffb703' : '#8f7bff'; K.rr(c, bx + 38, by + 8, Math.max(14, (bw - 48) * clamp(u, 0, 1)), 18, 9); c.fill(); K.emoji(c, u < 0.25 ? '😮' : '💤', bx + 20, by + 17, 24);
    // o ponteiro do remédio
    if (ex) { K.pinta(c); return; }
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
    if (fase === 'segue' && a.st === 'olha' && Math.abs(d) < 760) K.letra(c, '🗿 QUIETO! ESTÁ A OLHAR!', W / 2, tp + (dt ? 58 : 142), 23, '#ffe08a', W - 40); else if (ft < 7 && D.n < 2 && fase === 'segue') K.letra(c, car.dentro ? '🛻 VAI ATÉ AO ANIMAL' : '⬇️ AGACHA-TE E VAI DEVAGAR', W / 2, tp + (dt ? 20 : 104), 20, '#fff', dt ? 330 : W - 30);
    const r = clamp(Math.min(W, H) * 0.12, 40, 62), by = H - sa.b - r - 14, rx = W - sa.r - r - 14; K.stick(c, 'mov', sa.l + r * 1.15 + 14, by - 4, r * 1.12, '#4f7a3a'); K.botao(c, 'mira', rx, by, r, '🎯', { cor: '#e76f51', nome: 'DARDO', apagado: dardos <= 0 || !!dardo }); if (car.dentro) K.botao(c, 'carro', rx - r * 2.05, by + r * 0.24, r * 0.8, '🚪', { cor: '#ffb703', nome: 'SAIR', brilha: Math.abs(car.v) < 40 && Math.abs(d) < 900 }); else { const pe = Math.abs(car.x - p.x) < 175; K.botao(c, 'carro', rx - r * 2.25, by - r * 1.65, r * 0.7, '🛻', { cor: '#ffb703', nome: pe ? 'ENTRAR' : 'CHAMAR', apagado: car.vem }); K.botao(c, 'agacha', rx - r * 2.05, by + r * 0.24, r * 0.76, '⬇️', { cor: '#7ab35a', nome: 'AGACHA' }); K.botao(c, 'salta', rx - r * 0.35, by - r * 2.05, r * 0.76, '⬆️', { cor: '#39a7ff', nome: 'SALTA', brilha: a.st === 'ruge' || a.st === 'carga' }); }
    if (forca >= 0) { const h = r * 2.6, x = W - sa.r - 24, y = by - r * 3.2 - h * 0.6; K.caixa(c, x - 8, y, 16, h, 8, 'rgba(20,25,35,.6)', '#fff', 2); c.fillStyle = forca > 0.75 ? '#ff5d5d' : forca > 0.4 ? '#ffc53d' : '#7ddc6a'; const z = (h - 6) * forca; K.rr(c, x - 5, y + h - 3 - z, 10, Math.max(6, z), 5); c.fill(); }
  }
  S.api = function () { return { car: car, D: D, p: p, a: a, fase: fase, males: males, moitas: moitas, dardos: dardos, dardo: dardo, forca: forca, vento: vento, ex: ex, quadro: quadro, dente: dente, sono: sono, sonoM: sonoM, fugas: fugas, erros: erros, ferr: ferr, gasto: gasto, ponto: ponto, passo: passo, ponteiro: ponteiro, arco: arco, info: G.bicho.info(a.id), DOSE: DOSE, escondido: escondido, estrelas: estrelas, GD: GD, L: L, salta: function (n) { D.n = n; missao(); } }; };
  G.scenes.salvadores = S;
})();
