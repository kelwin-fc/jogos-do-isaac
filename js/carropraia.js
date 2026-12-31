/* A CORRIDA ATÉ À PRAIA (ditado do Isaac por voz, 2026-12-24): "um jogo novo que nós estamos num carro de
   corrida com um cãozinho... só eu a conduzir... até à praia para nos divertir com alguma coisa".
   A Clote vai no carro e brinca em tudo na praia ("no carro também estás tu... e na prancha, em tudo").
   Quem conduz é sempre o menino; o cãozinho vai ao lado e ladra quando há perigo, a apontar para o lado livre.
   Primeiro a estrada (cidade, bosque, montanha, campo e costa), antes que o sol se ponha; depois a praia, com
   quatro brincadeiras: ondas, bola, castelo e gelado. "Eu quero ver tudo de verdade": chave, semáforo, mudanças
   (automáticas ou à mão), conta-rotações, espelho, faróis e vista de dentro com o volante. Cada viagem é mais difícil, mas nunca se perde. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-carro-praia';
  const K = G.kit('carropraia', { gas: 'up', chave: 'fire', trava: 'down', turbo: 'fire', accao: 'fire' }, { gas: 7, trava: 6, turbo: 0, accao: 0, chave: 0, sobe: 5, desce: 4, vista: 3 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const SEG = 6, MEIA = 6.6, VER = 105, ZP = 7, TOTAL = 900, META = TOTAL * SEG, VMAX = 60;
  const ZONAS = [
    { ate: 170, nome: 'A CIDADE', ic: '🏙️', chao: ['#8fb87a', '#86ae72'], lados: ['predio'] },
    { ate: 360, nome: 'O BOSQUE', ic: '🌲', chao: ['#4f9f5a', '#479252'], lados: ['🌲', '🌳', '🌲', '🍄'] },
    { ate: 550, nome: 'A MONTANHA', ic: '⛰️', chao: ['#a89a7c', '#9d8f72'], lados: ['🪨', '🌲', '🪨', '🐐'] },
    { ate: 730, nome: 'O CAMPO', ic: '🌻', chao: ['#8bcf62', '#81c459'], lados: ['🌻', '🐄', '🌻', '🏡', '🌾'] },
    { ate: 9999, nome: 'A COSTA', ic: '🌴', chao: ['#f0dfa0', '#e8d592'], lados: ['🌴', '⛱️', '🌴', '🐚'] }
  ];
  const BRINCA = [{ id: 'onda', ic: '🏄', nome: 'ONDAS' }, { id: 'bola', ic: '🎾', nome: 'BOLA' }, { id: 'castelo', ic: '🏰', nome: 'CASTELO' }, { id: 'gelado', ic: '🍦', nome: 'GELADO' }];
  const MUD = [13, 23, 34, 45, 55, 62];      // até onde puxa cada mudança, em m/s
  let dentro = false, manual = false;
  let fase, D, tempo, ft, estrada, obs, eu, relogio, limite, aviso, zona, feitas, b, estrelas, bate;

  const selos = G.cofre({});
  function selo(c, e, x, y, tam) {
    let k = selos[e]; if (!k) { k = selos[e] = document.createElement('canvas'); k.width = k.height = 160; K.emoji(k.getContext('2d'), e, 80, 84, 120); }
    const l = tam * 160 / 120; c.drawImage(k, x - l / 2, y - l / 2, l, l);
  }

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), rec: g.rec || 0 }; K.reset(); tempo = 0; novaViagem(); K.diz('Vamos à praia! Eu sou a Clote e vou ao teu lado! Tu conduzes, e o cãozinho avisa-te! Roda a chave para ligar o motor!', true); };
  S.exit = function () { if (G.audio.engineSet) G.audio.engineSet(0); };

  /* ---------- a estrada ---------- */
  function novaViagem() {
    fase = 'conduz'; ft = 0; relogio = 0; aviso = null; zona = -1; feitas = {}; b = null; estrelas = 0; bate = 0;
    eu = { d: 20, x: 0, v: 0, g: 1, corte: 0, rot: 0, ligado: false, luz: 0, turbo: 0, ossos: 0, pisca: 0, roda: 0, vira: 0 };
    const n = D.n, forca = Math.min(1.5, 0.95 + n * 0.09); limite = 138 - Math.min(16, n * 2);
    estrada = []; let c = 0, alvo = 0, falta = 26, y = 0, dy = 0, ady = 0;
    for (let i = 0; i < TOTAL + VER + 40; i++) {
      if (falta-- <= 0) { alvo = i > TOTAL - 40 ? 0 : (Math.random() < 0.22 ? 0 : (Math.random() < 0.5 ? -1 : 1) * rnd(0.03, 0.1) * forca); ady = i > TOTAL - 60 ? 0 : rnd(-1, 1) * (i > 360 && i < 550 ? 0.62 : 0.3); falta = Math.floor(rnd(18, 42)); }
      c += (alvo - c) * 0.1; dy += (ady - dy) * 0.08; y += dy; if (y > 34 || y < -34) ady = -Math.sign(y) * 0.4;
      estrada.push({ c: c, y: y });
    }
    obs = []; let z = 210, ult = '';
    while (z < META - 170) {
      const q = Math.random(), faixa = (Math.floor(Math.random() * 3) - 1) * 4.2; let t = q < 0.42 ? 'carro' : q < 0.54 ? 'camiao' : q < 0.68 ? 'poca' : q < 0.84 ? 'cones' : q < 0.9 ? 'patos' : 'carro';
      if (t === 'patos' && ult === 'patos') t = 'cones'; ult = t;
      const o = { t: t, z: z, x: faixa, v: 0 };
      if (t === 'carro' || t === 'camiao') { o.v = t === 'carro' ? rnd(20, 30) : rnd(15, 20); o.cor = ['#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0', '#f1f5f9'][Math.floor(Math.random() * 5)]; o.muda = n > 1 && Math.random() < 0.25 + n * 0.06; o.fx = o.x; }
      if (t === 'cones' && n > 1 && Math.random() < 0.5) obs.push({ t: 'cones', z: z, x: faixa > 0 ? faixa - 4.2 : faixa + 4.2, v: 0 });      // só fica uma faixa livre
      obs.push(o);
      const ox = [-4.2, 0, 4.2].filter(function (f) { return f !== faixa; })[Math.floor(Math.random() * 2)]; if (Math.random() < 0.62) for (let i = 0; i < 3; i++) obs.push({ t: 'osso', z: z + 24 + i * 9, x: ox, v: 0 });
      z += Math.max(54, 96 - n * 6) + rnd(0, 28);
    }
  }
  function troco(d) { return estrada[clamp(Math.floor(d / SEG), 0, estrada.length - 1)]; }
  function alt(d) { const i = clamp(Math.floor(d / SEG), 0, estrada.length - 2); return lerp(estrada[i].y, estrada[i + 1].y, clamp(d / SEG - i, 0, 1)); }
  function qualZona(i) { return ZONAS.findIndex(function (q) { return i < q.ate; }); }

  // chave e semáforo; devolve true quando já se pode andar
  function arranque(dt) {
    if (!eu.ligado) { if (K.tocou('chave') || K.tocou('gas')) { eu.ligado = true; eu.luz = 0; K.sfx('canhao'); K.banner('🔑 Vrum! Motor ligado!', 1100); } return false; }
    const antes = eu.luz; eu.luz += dt; [0.9, 1.7].forEach(function (q) { if (antes < q && eu.luz >= q) K.sfx('pop'); }); if (antes < 2.5 && eu.luz >= 2.5) { K.sfx('star'); K.banner('🟢 ARRANCA!', 900); K.diz('Verde! Arranca!', true); }
    if (G.audio.engineSet) G.audio.engineSet(K.segura('gas') ? 0.5 : 0.12); eu.rot = lerp(eu.rot, K.segura('gas') ? 0.75 : 0.14, dt * 6); return eu.luz >= 2.5;
  }
  function caixa(dt, gas) {
    eu.corte = Math.max(0, eu.corte - dt); const r = eu.v / MUD[eu.g - 1];
    if (manual) { if ((K.tocou('sobe') || K.tecla('e')) && eu.g < 6) { eu.g++; eu.corte = 0.12; K.sfx('kick'); } if ((K.tocou('desce') || K.tecla('q')) && eu.g > 1) { eu.g--; K.sfx('kick'); } }
    else if (r > 0.95 && eu.g < 6) { eu.g++; eu.corte = 0.16; } else if (eu.g > 1 && eu.v < MUD[eu.g - 2] * 0.72) eu.g--;
    eu.rot = lerp(eu.rot, clamp(eu.v / MUD[eu.g - 1], 0.13, 1.06), Math.min(1, dt * 11)); return !gas || eu.corte > 0 ? 0 : r < 0.3 && eu.g > 1 ? 0.3 : 1;
  }
  function conduz(dt) {
    if (K.tocou('vista') || K.tecla('c')) { dentro = !dentro; K.sfx('pop'); K.banner(dentro ? '🎥 Dentro do carro' : '🎥 Atrás do carro', 900); }
    if (K.tocou('caixa') || K.tecla('m')) { manual = !manual; K.sfx('pop'); K.banner(manual ? '🕹️ Mudanças à mão!' : '🅰️ Mudanças automáticas', 1100); K.diz(manual ? 'Agora tu metes as mudanças!' : 'Mudanças automáticas!', true); }
    if (!arranque(dt)) return;
    relogio += dt; const e = K.eixo('volante'), gas = K.segura('gas') || K.tecla(' '), trava = K.segura('trava');
    const fora = Math.abs(eu.x) > MEIA + 0.4; let vm = eu.turbo > 0 ? 84 : VMAX; if (fora) vm = 20; const forca = caixa(dt, gas); if (manual && eu.turbo <= 0 && eu.g < 6) vm = Math.min(vm, MUD[eu.g - 1] * 1.02);
    if (eu.para > 0) { eu.para -= dt; eu.v = 0; }
    else if (trava) eu.v = Math.max(0, eu.v - 46 * dt);
    else if (gas || eu.turbo > 0) eu.v += (vm - eu.v) * dt * (eu.v > vm ? 1.8 : eu.turbo > 0 ? 1.3 : (manual ? 0.72 * forca * (vm < VMAX ? 1.7 : 1) : 0.62 * forca));
    else eu.v = Math.max(0, eu.v - 9 * dt);
    if (eu.v > vm) eu.v += (vm - eu.v) * dt * 2.4;
    eu.turbo = Math.max(0, eu.turbo - dt); eu.pisca = Math.max(0, eu.pisca - dt); eu.gira = Math.max(0, (eu.gira || 0) - dt);
    if (K.tocou('turbo') && eu.ossos >= 5 && eu.turbo <= 0) { eu.ossos = 0; eu.turbo = 3; K.sfx('whoosh'); K.banner('🚀 TURBO!', 900); }
    const c = troco(eu.d + ZP).c; eu.vira = lerp(eu.vira, eu.gira > 0 ? Math.sin(tempo * 14) : e.x, Math.min(1, dt * 8));
    eu.x += eu.vira * 12.5 * Math.min(1, eu.v / 22) * dt - c / (SEG * SEG) * eu.v * eu.v * 0.5 * dt; eu.x = clamp(eu.x, -MEIA * 1.75, MEIA * 1.75);
    eu.d += eu.v * dt; eu.roda += eu.v * dt;
    if (fora && eu.v > 8 && Math.random() < dt * 14) K.part(G.W / 2 + rnd(-40, 40), carroY() - 6, { vx: rnd(-60, 60), vy: rnd(-120, -40), g: 260, d: 0.5, r: rnd(3, 6), cor: '#d9c48f' });
    if (G.audio.engineSet) G.audio.engineSet(clamp(eu.rot * 0.75 + eu.v / 300, 0.08, 1));

    const zi = qualZona(Math.floor(eu.d / SEG)); if (zi !== zona) { zona = zi; K.banner(ZONAS[zi].ic + ' ' + ZONAS[zi].nome, 1600); if (zi) K.diz(['', 'Entrámos no bosque!', 'Agora a montanha! Cuidado com as curvas!', 'Olha as vaquinhas!', 'Já cheira a mar! Falta pouco!'][zi], true); }
    const lado = eu.d + ZP; aviso = null;
    for (const o of obs) {
      const g = o.z - lado; if (g > 420) continue;
      if (o.v) { o.z += o.v * dt; if (o.muda && g < 130 && g > 30) { if (o.fx === o.x && !o.ja) { o.ja = true; o.fx = o.x === 0 ? (Math.random() < 0.5 ? -4.2 : 4.2) : 0; } o.x += clamp(o.fx - o.x, -3 * dt, 3 * dt); } }
      if (g < -8) continue;
      if (o.t === 'patos') { if (g < 170 && o.p === undefined) { o.p = -8.5; o.s = Math.random() < 0.5 ? 1 : -1; } if (o.p !== undefined) o.p += dt * 2.3; }
      const perto = o.t === 'patos' ? o.p !== undefined && patosEmFrente(o) : Math.abs(o.x - eu.x) < 2.7;
      if (o.t !== 'osso' && perto && g > 0 && g < 100 && (!aviso || g < aviso.g)) aviso = { g: g, d: o.t === 'patos' ? 0 : (o.x > 2 || (o.x > -2 && eu.x < o.x) ? -1 : 1) };
      if (o.fora) continue;
      if (o.t === 'osso') { if (Math.abs(g) < 3 + eu.v * dt && Math.abs(o.x - eu.x) < 2.1) { o.fora = true; eu.ossos = Math.min(5, eu.ossos + 1); K.sfx('star'); if (eu.ossos === 5) K.diz('Turbo pronto!'); } }
      else if (o.t === 'patos') {
        if (patosEmFrente(o) && g < 5 + eu.v * 0.16 && g > -1) { if (!o.susto && eu.v > 12) { o.susto = true; eu.para = 1.6; K.sfx('boing'); K.banner('🦆 Deixa passar os patinhos!', 1500); K.diz('Cuidado! Deixa passar os patinhos!', true); } eu.v = Math.min(eu.v, Math.max(0, g - 3)); if (g < 3.5) eu.d = o.z - ZP - 3.5; }
      } else if (Math.abs(g) < 2.4 + eu.v * dt * 0.5 && eu.pisca <= 0 && Math.abs(o.x - eu.x) < (o.t === 'poca' ? 1.5 : o.t === 'camiao' ? 2.2 : 1.9)) {
        bate++; (eu.contra = eu.contra || {})[o.t] = (eu.contra[o.t] || 0) + 1; eu.pisca = 1.3;
        if (o.t === 'poca') { eu.gira = 1; eu.v *= 0.6; K.sfx('splash'); K.explode(G.W / 2, carroY(), 20, ['#90e0ef', '#fff', '#48cae4'], 260); K.diz('Chap! Escorregaste na poça!'); }
        else if (o.t === 'cones') { o.fora = true; eu.v *= 0.5; K.sfx('smash'); K.explode(G.W / 2, carroY() - 30, 18, ['#fb5607', '#fff'], 260); K.diz('Pum! Os cones voaram!'); }
        else { eu.v = o.v * 0.55; o.z += 5; K.sfx('boing'); eu.x += (eu.x < o.x ? -1 : 1) * 1.6; K.explode(G.W / 2, carroY() - 30, 14); K.diz('Boing! Foi só um encontrão!'); }
      }
    }
    if (aviso && aviso.g > 25 && (eu.ladra || 0) < tempo) { eu.ladra = tempo + 1.6; K.sfx('pop'); }
    if (eu.d >= META) chega();
  }
  function patosEmFrente(o) { if (o.p > 8.5 + 5 * 1.5) return false; for (let i = 0; i < 5; i++) { const x = (o.p - i * 1.5) * o.s; if (Math.abs(x) < MEIA + 1 && Math.abs(x - eu.x) < 2.6) return true; } return false; }
  function chega() {
    fase = 'chegou'; ft = 0; estrelas = relogio < limite * 0.86 ? 3 : relogio < limite ? 2 : 1; G.addStars(estrelas * 2); if (!D.rec || relogio < D.rec) D.rec = Math.round(relogio); K.guarda(GUARDA, D);
    K.sfx('tada'); K.chuva(70); K.banner('🏖️ CHEGÁMOS À PRAIA!', 2600); K.diz('Chegámos à praia! Vamos divertir-nos!', true);
  }

  /* ---------- as brincadeiras ---------- */
  function abre(id) {
    fase = 'brinca'; const n = Math.min(6, D.n); b = { id: id, t: 0, n: 0, falhas: 0, msg: 0 };
    if (id === 'onda') { b.ang = 0; b.va = 0; b.alto = 0; b.vy = 0; b.boias = [{ x: 1.5 }]; b.dura = 22; b.dif = 1 + n * 0.14; K.diz('Eu vou contigo na prancha! Equilibra-te, e salta por cima das boias!', true); }
    if (id === 'bola') { b.alvo = 3; b.larg = 0.27 - n * 0.018; b.meio = 0.7; b.voo = null; K.diz('Atira a bola quando a seta estiver no verde!', true); }
    if (id === 'castelo') { b.alvo = 5; b.torre = []; b.cai = null; K.diz('Larga os baldes de areia uns em cima dos outros!', true); }
    if (id === 'gelado') { b.alvo = 7; b.x = 0.5; b.bolas = []; b.pilha = []; b.prox = 0.4; K.diz('Apanha as bolas de gelado! Foge das algas!', true); }
  }
  function ganhou() {
    if (b.fim) return; b.fim = 0.01; K.sfx('tada'); K.chuva(40); G.addStars(2); feitas[b.id] = true;
    const todas = BRINCA.every(function (q) { return feitas[q.id]; });
    if (todas) { K.banner('🌟 DIA DE PRAIA PERFEITO!', 2600); K.diz('Que dia de praia perfeito! Fizeste tudo!', true); } else { K.banner(BRINCA.find(function (q) { return q.id === b.id; }).ic + ' MUITO BEM!', 1500); K.diz('Muito bem! O cãozinho está contente!', true); }
  }
  function agulha() { return 0.5 + 0.5 * Math.sin(b.t * (2.5 + Math.min(6, D.n) * 0.22 + b.n * 0.35)); }
  function balde() { return Math.sin(b.t * (1.7 + Math.min(6, D.n) * 0.13 + b.torre.length * 0.2)); }
  function brinca(dt) {
    b.t += dt; b.msg = Math.max(0, b.msg - dt); if (K.tocou('sair')) { fase = 'praia'; ft = 0; return; }
    if (b.fim) { b.fim += dt; if (b.fim > 2.2) { fase = 'praia'; ft = 0; } return; }
    const toca = K.tocou('accao'), e = K.eixo('volante');
    if (b.id === 'onda') {
      if (b.cai > 0) { b.cai -= dt; if (b.cai <= 0) { b.ang = 0; b.va = 0; b.alto = 0; b.vy = 0; b.boias = [{ x: 1.6 }]; } return; }
      b.n += dt; b.va += (b.ang * 1.5 * b.dif + (Math.sin(b.t * 1.7) + Math.sin(b.t * 2.9 + 1) * 0.8) * 0.75 * b.dif + e.x * 6.4) * dt; b.va *= 1 - dt * 1.6; if (b.alto <= 0) b.ang += b.va * dt; else b.ang *= 1 - dt * 1.5;
      if (toca && b.alto <= 0) { b.vy = 1.75; b.alto = 0.001; K.sfx('whoosh'); }
      if (b.alto > 0) { b.alto += b.vy * dt; b.vy -= 3.9 * dt; if (b.alto <= 0) { b.alto = 0; K.sfx('splash'); } }
      for (const q of b.boias) { q.x -= dt * (0.4 + b.dif * 0.07); if (Math.abs(q.x - 0.4) < 0.035 && b.alto < 0.08) return cai(); } b.boias = b.boias.filter(function (q) { return q.x > -0.2; }); if (!b.boias.length || b.boias[b.boias.length - 1].x < 0.15) b.boias.push({ x: rnd(1.15, 1.5) });
      if (Math.abs(b.ang) > 1) return cai(); if (b.n >= b.dura) ganhou();
    } else if (b.id === 'bola') {
      if (b.voo) {
        b.voo.t += dt; if (b.voo.t > 2.3) { if (b.voo.bom) { b.n++; K.sfx('star'); b.larg *= 0.86; b.meio = rnd(0.35, 0.85); if (b.n >= b.alvo) ganhou(); } b.voo = null; }
      } else if (toca) { const f = agulha(), bom = Math.abs(f - b.meio) < b.larg / 2; b.voo = { t: 0, f: f, bom: bom }; K.sfx('kick'); K.diz(bom ? 'Boa! Apanha, cãozinho!' : 'Ups! Foi para a água! O cãozinho vai buscá-la.', true); }
    } else if (b.id === 'castelo') {
      if (b.cai) {
        b.cai.y += dt * 1.9; const topo = 1 - b.torre.length * 0.13; if (b.cai.y >= topo) {
          const base = b.torre.length ? b.torre[b.torre.length - 1] : 0, dx = b.cai.x - base; if (!b.torre.length || Math.abs(dx) < 0.17 - Math.min(6, D.n) * 0.008) { b.torre.push(b.cai.x); K.sfx('kick'); if (b.torre.length >= b.alvo) ganhou(); } else { K.sfx('melt'); b.msg = 1.2; K.diz('Escorregou! O cãozinho está a rir. Outra vez!'); if (b.torre.length > 1) b.torre.pop(); } b.cai = null; }
      } else if (toca) { b.cai = { x: balde() * 0.42, y: 0 }; K.sfx('pop'); }
    } else {
      b.x = clamp(b.x + e.x * dt * 1.05, 0.08, 0.92); const d = K.dedo('areia'); if (d) b.x += clamp(d.x / G.W - b.x, -dt * 1.4, dt * 1.4); b.prox -= dt;
      if (b.prox <= 0) { b.prox = Math.max(0.55, 1.05 - D.n * 0.06); const mau = Math.random() < 0.3; b.bolas.push({ x: clamp(b.x + rnd(-0.42, 0.42), 0.08, 0.92), y: -0.05, mau: mau, cor: K.esc ? K.esc(['#ff8fab', '#a0522d', '#caffbf', '#ffd166', '#bde0fe']) : ['#ff8fab', '#a0522d', '#caffbf', '#ffd166', '#bde0fe'][Math.floor(Math.random() * 5)] }); }
      const alto = 0.76 - b.pilha.length * 0.045;
      b.bolas = b.bolas.filter(function (q) { q.y += dt * (0.4 + D.n * 0.025); if (Math.abs(q.y - alto) < 0.03 && Math.abs(q.x - b.x) < 44 / G.W + 0.015) { if (q.mau) { b.pilha.pop(); K.sfx('melt'); K.diz('Blhec! Uma alga!'); } else { b.pilha.push(q.cor); K.sfx('star'); if (b.pilha.length >= b.alvo) ganhou(); } return false; } return q.y < 0.95; });
    }
  }
  function cai() { b.cai = 1.7; b.falhas++; b.n = Math.max(0, b.n - 3); K.sfx('splash'); K.explode(G.W / 2, G.H * 0.55, 34, ['#90e0ef', '#fff', '#48cae4'], 320); K.diz('Chap! O cãozinho traz-te a prancha!', true); }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt;
    if (fase === 'conduz') conduz(dt);
    else if (fase === 'chegou') { if (G.audio.engineSet) G.audio.engineSet(0); eu.v = Math.max(0, eu.v - 26 * dt); eu.d += eu.v * dt; eu.x *= 1 - dt * 2; if (ft > 3.4) { fase = 'praia'; ft = 0; } }
    else if (fase === 'praia') { BRINCA.forEach(function (q) { if (fase === 'praia' && K.tocou('b_' + q.id)) { K.sfx('pop'); abre(q.id); } }); if (fase === 'praia' && K.tocou('outra')) { if (Object.keys(feitas).length) { D.n++; K.guarda(GUARDA, D); } novaViagem(); K.diz('Outra viagem! Agora é mais difícil!', true); } }
    else brinca(dt);
    K.acaba();
  };

  /* ---------- desenhar a estrada ---------- */
  function medidas() { const W = G.W, H = G.H, deit = W > H; return { W: W, H: H, deit: deit, hor: H * (deit ? 0.4 : 0.36) + (dentro && fase === 'conduz' ? H * 0.04 : 0), f: deit ? H * 0.95 : W * 1.05 }; }
  function carroY() { const m = medidas(); return m.hor + m.f / ZP * 3.1; }
  function mix(a, z, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(lerp(v, z[i], k)); }).join() + ')'; }
  function desenhaEstrada(c, t) {
    const m = medidas(), W = m.W, H = m.H, tarde = clamp(relogio / limite, 0, 1.15), k = clamp((tarde - 0.45) / 0.6, 0, 1), hor = m.hor;
    const g = c.createLinearGradient(0, 0, 0, hor + 40); g.addColorStop(0, mix([47, 143, 232], [70, 50, 130], k)); g.addColorStop(1, mix([205, 239, 255], [255, 170, 110], k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.gfx.sun(c, W * 0.74, lerp(hor * 0.36, hor * 0.98, Math.min(1, tarde)), m.f * 0.055, t); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.31 + t * 0.006 - eu.x * 0.004) % 1.2 + 1.2) % 1.2 * W - W * 0.1, hor * (0.3 + 0.14 * i), 26, 0.8);
    const cab = dentro && fase === 'conduz', cd = cab ? eu.d + ZP - 1.4 : eu.d, base = Math.floor(cd / SEG), frac = cd / SEG - base; let des = 0; for (let i = base; i < base + 40 && i < estrada.length; i++) des += estrada[i].c;
    c.fillStyle = mix([143, 178, 205], [150, 110, 150], k); c.beginPath(); c.moveTo(0, hor + 60); for (let i = 0; i <= 16; i++) c.lineTo(W * i / 16, hor - m.f * 0.05 - Math.abs(Math.sin(i * 1.7 + eu.d * 0.0006 + des * 0.1)) * m.f * 0.09); c.lineTo(W, hor + 60); c.closePath(); c.fill();
    const cy = alt(eu.d + ZP) + (cab ? 1.55 : 3.1), cx = cab ? eu.x - 0.45 : eu.x * 0.82, pr = function (x, y, z) { const s = m.f / z; return [W / 2 + (x - cx) * s, hor + (cy - y) * s, s]; };
    const z0 = ZONAS[Math.max(0, qualZona(base))]; c.fillStyle = z0.chao[0]; c.fillRect(0, hor + 2, W, H - hor);
    let x = 0, dx = -estrada[clamp(base, 0, estrada.length - 1)].c * frac, clip = H + 40; const vis = [];
    for (let n = 0; n < VER; n++) {
      const i = base + n, q = estrada[i], r = estrada[i + 1]; if (!r) break; const za = Math.max(0.9, (i * SEG) - cd), zb = (i + 1) * SEG - cd; const a = pr(x, q.y, za), e = pr(x + dx, r.y, zb); vis.push({ i: i, x: x, dx: dx, y: q.y, z: za, a: a, clip: clip }); x += dx; dx += q.c;
      if (e[1] >= clip || zb < 1) continue; const par = Math.floor(i / 3) % 2, zo = ZONAS[qualZona(i)], y1 = Math.min(a[1], clip) + 1, costa = zo === ZONAS[4];
      c.fillStyle = zo.chao[par]; c.fillRect(0, e[1], W, y1 - e[1]);
      if (costa) { c.fillStyle = par ? '#3aa6dd' : '#46b1e6'; const w = pr(x - 17, q.y, za)[0]; c.fillRect(0, e[1], Math.max(0, Math.min(W, w)), y1 - e[1]); c.fillStyle = '#fff'; c.fillRect(w - 6, e[1], Math.max(2, a[2] * 0.5), y1 - e[1]); }
      const tira = function (l1, l2, cor, b) { c.fillStyle = cor; c.beginPath(); c.moveTo(a[0] + l1 * a[2], a[1] + (b || 2.5)); c.lineTo(e[0] + l1 * e[2], e[1]); c.lineTo(e[0] + l2 * e[2], e[1]); c.lineTo(a[0] + l2 * a[2], a[1] + (b || 2.5)); c.closePath(); c.fill(); };
      tira(-MEIA - 0.9, MEIA + 0.9, par ? '#e63946' : '#ffffff', 1); tira(-MEIA, MEIA, par ? '#5d6470' : '#59606c'); if (par && n < 70) { tira(-2.25, -1.95, '#f8f9fa'); tira(1.95, 2.25, '#f8f9fa'); }
      if (i === TOTAL || i === TOTAL + 1) for (let j = 0; j < 8; j++) tira(-MEIA + j * MEIA / 4, -MEIA + (j + 1) * MEIA / 4, (j + i) % 2 ? '#111' : '#fff');
      clip = e[1];
    }
    // de longe para perto: lados, coisas na estrada e o nosso carro
    const porSeg = {}; for (const o of obs) if (!o.fora) { const i = Math.floor(o.z / SEG); (porSeg[i] = porSeg[i] || []).push(o); }
    for (let n = vis.length - 1; n >= 0; n--) {
      const v = vis[n], i = v.i;
      if (v.a[2] * 8 > 2 && v.z > 2.5) {
        if (i % 4 === 0) [-1, 1].forEach(function (l) {
          const h = Math.abs(Math.sin(i * 12.9 + l * 7.3) * 4375) % 1, zo = ZONAS[qualZona(i)]; if (l < 0 && zo === ZONAS[4]) return; const q = pr(v.x + l * (MEIA + 5 + h * 9), v.y, v.z), e = zo.lados[Math.floor(h * 97) % zo.lados.length], s = q[2]; if (q[0] < -s * 12 || q[0] > W + s * 12 || q[1] - s * 14 > v.clip) return;
          c.save(); c.beginPath(); c.rect(0, 0, W, v.clip + 1); c.clip();
          if (e === 'predio') { const al = (9 + h * 14) * s, la = 8 * s; c.fillStyle = ['#c9ada7', '#a3b18a', '#8ecae6', '#e9c46a', '#cdb4db'][Math.floor(h * 41) % 5]; c.fillRect(q[0] - la / 2, q[1] - al, la, al); if (s > 1.6) { c.fillStyle = k > 0.5 ? '#ffe28a' : 'rgba(255,255,255,.65)'; for (let a = 0; a < 3; a++) for (let d = 1; d * 3 * s < al - s; d++) c.fillRect(q[0] - la * 0.36 + a * la * 0.27, q[1] - al + (d * 3 - 1.8) * s, la * 0.16, 1.4 * s); } }
          else { const T = { '🌲': 9, '🌳': 8.5, '🌴': 9, '🪨': 3.4, '🏡': 8, '⛱️': 5, '🐚': 1.6, '🍄': 1.8, '🌾': 3, '🌻': 3.4, '🐄': 3.4, '🐐': 2.8 }[e] * s; selo(c, e, q[0], q[1] - T * 0.45, Math.min(T, H * 1.4)); }
          c.restore();
        });
        if (i === TOTAL) { const l = pr(v.x - MEIA - 1.4, v.y, v.z), r = pr(v.x + MEIA + 1.4, v.y, v.z), s = v.a[2]; c.fillStyle = '#6b4226'; c.fillRect(l[0] - s * 0.3, l[1] - s * 7, s * 0.6, s * 7); c.fillRect(r[0] - s * 0.3, r[1] - s * 7, s * 0.6, s * 7); K.caixa(c, l[0], l[1] - s * 8.4, r[0] - l[0], s * 2.4, s * 0.4, '#ffbe0b', '#fff', Math.max(1, s * 0.15)); K.letra(c, '🏖️ PRAIA 🏖️', (l[0] + r[0]) / 2, l[1] - s * 7.2, Math.max(6, s * 1.7), '#fff', r[0] - l[0]); }
      }
      if (porSeg[i]) for (const o of porSeg[i].sort(function (a, z) { return z.z - a.z; })) {
        const zr = o.z - cd; if (zr < (cab ? 1.6 : 2.2)) continue; const k2 = o.z / SEG - i, q = pr(v.x + v.dx * k2 + o.x, alt(o.z), zr); if (q[1] - q[2] * 5 > v.clip) continue; c.save(); c.beginPath(); c.rect(0, 0, W, v.clip + 2); c.clip(); coisa(c, o, q, t, pr, v, k2, cd); c.restore();
      }
      if (n === 1 && !cab) { const q = pr(eu.x, alt(eu.d + ZP), ZP); if (eu.pisca <= 0 || Math.sin(tempo * 30) > -0.4) nosso(c, q[0], q[1], q[2], t); }
    }
    if (k > 0.35) {      // anoitece: escurece um bocadinho e acendem-se os faróis
      c.fillStyle = 'rgba(20,16,60,' + (0.34 * (k - 0.35) / 0.65) + ')'; c.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'lighter'; const y0 = cab ? H * 0.9 : carroY() - 20, g2 = c.createLinearGradient(0, y0, 0, hor); g2.addColorStop(0, 'rgba(255,240,180,' + 0.26 * k + ')'); g2.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g2; const l = m.f * 0.25; c.beginPath(); c.moveTo(W / 2 - l * 0.6, y0); c.lineTo(W / 2 - l * 1.1, hor + 8); c.lineTo(W / 2 + l * 1.1, hor + 8); c.lineTo(W / 2 + l * 0.6, y0); c.closePath(); c.fill(); c.restore();
    }
    if (cab) cabine(c, W, H, t, m);
  }
  function coisa(c, o, q, t, pr, v, k2, cd) {
    const s = q[2], x = q[0], y = q[1];
    if (o.t === 'osso') { selo(c, '🦴', x, y - s * (1 + Math.sin(t * 5 + o.z) * 0.2), s * 1.7); return; }
    if (o.t === 'poca') { c.fillStyle = 'rgba(72,170,225,.9)'; c.beginPath(); c.ellipse(x, y, s * 2, s * 0.42, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x - s * 0.5, y - s * 0.08, s * 0.6, s * 0.1, 0, 0, TAU); c.fill(); return; }
    if (o.t === 'cones') { [-1.2, 0, 1.2].forEach(function (d) { const a = x + d * s; K.poli(c, [[a - s * 0.5, y], [a - s * 0.1, y - s * 1.5], [a + s * 0.1, y - s * 1.5], [a + s * 0.5, y]], '#fb5607'); K.poli(c, [[a - s * 0.33, y - s * 0.6], [a - s * 0.22, y - s * 1], [a + s * 0.22, y - s * 1], [a + s * 0.33, y - s * 0.6]], '#fff'); }); return; }
    if (o.t === 'patos') { if (o.p === undefined) { selo(c, '🦆', x - 0, y - s * 0.6, 0.01); return; } for (let i = 0; i < 5; i++) { const a = (o.p - i * 1.5) * o.s; if (Math.abs(a) > 10) continue; const p = pr(v.x + v.dx * k2 + a, alt(o.z), o.z - cd), l = p[2] * (i ? 1.1 : 1.7); c.save(); c.translate(p[0], p[1] - l * 0.42 - Math.abs(Math.sin(t * 9 + i)) * l * 0.12); c.scale(-o.s, 1); selo(c, '🦆', 0, 0, l); c.restore(); } return; }
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y, s * 1.9, s * 0.3, 0, 0, TAU); c.fill();
    if (o.t === 'camiao') { K.caixa(c, x - s * 1.7, y - s * 0.8, s * 0.6, s * 0.8, 2, '#222'); K.caixa(c, x + s * 1.1, y - s * 0.8, s * 0.6, s * 0.8, 2, '#222'); K.caixa(c, x - s * 1.8, y - s * 4.2, s * 3.6, s * 3.7, s * 0.2, o.cor, '#fff', Math.max(1, s * 0.08)); if (s > 5) selo(c, '🍉', x, y - s * 2.5, s * 1.7); }
    else { K.caixa(c, x - s * 1.5, y - s * 0.6, s * 0.55, s * 0.6, 2, '#222'); K.caixa(c, x + s * 0.95, y - s * 0.6, s * 0.55, s * 0.6, 2, '#222'); K.caixa(c, x - s * 1.6, y - s * 1.25, s * 3.2, s * 0.95, s * 0.25, o.cor); K.caixa(c, x - s * 1.15, y - s * 1.95, s * 2.3, s * 0.85, s * 0.3, o.cor); K.caixa(c, x - s * 0.95, y - s * 1.82, s * 1.9, s * 0.58, s * 0.2, '#2b3a55'); }
    K.circ(c, x - s * 1.3, y - s * 0.95, s * 0.17, '#ff4d4d'); K.circ(c, x + s * 1.3, y - s * 0.95, s * 0.17, '#ff4d4d');
  }
  function cabecaCao(c, x, y, r, t, abana) {
    K.circ(c, x, y, r, '#d9a066'); [-1, 1].forEach(function (l) { c.save(); c.translate(x + l * r * 0.82, y - r * 0.45); c.rotate(l * (0.5 + abana * (0.7 + Math.sin(t * 17 + l) * 0.35))); c.fillStyle = '#8a5a34'; c.beginPath(); c.ellipse(0, r * 0.45, r * 0.32, r * 0.7, 0, 0, TAU); c.fill(); c.restore(); });
  }
  // a Clote de costas: cabelo comprido ao vento
  function cloteCostas(c, x, y, r, t, v) {
    c.fillStyle = '#7a3f1d'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(x + i * r * 0.36 + Math.sin(t * 9 + i) * r * 0.16 * v, y + r * 0.72, r * 0.3, r * 0.85, Math.sin(t * 7 + i) * 0.2 * v, 0, TAU); c.fill(); } K.circ(c, x, y, r, '#8b4a24'); K.caixa(c, x - r * 0.98, y - r * 0.42, r * 1.96, r * 0.3, r * 0.1, '#f97316');
  }
  // o carro de corrida, de trás: o menino de capacete a conduzir e o cãozinho ao lado
  function nosso(c, x, y, s, t) {
    const v = eu.vira, treme = Math.sin(t * 40) * Math.min(1.2, eu.v * 0.02); c.save(); c.translate(x, y + treme); c.rotate(v * 0.05 + (eu.gira > 0 ? Math.sin(tempo * 14) * 0.3 : 0)); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, 2.3, 0.32, 0, 0, TAU); c.fill();
    if (eu.turbo > 0) [-0.5, 0.5].forEach(function (d) { K.circ(c, d, -0.55, 0.45 + Math.sin(t * 40 + d) * 0.12, '#ff7b00'); K.circ(c, d, -0.55, 0.25, '#ffe66d'); });
    [-1, 1].forEach(function (l) { K.caixa(c, l * 1.72 - 0.42, -1.18, 0.84, 1.18, 0.18, '#1b1b22'); K.caixa(c, l * 1.72 - 0.3, -1.05 + (eu.roda * 1.2 % 0.5), 0.6, 0.1, 0.02, '#4a4a55'); });
    K.poli(c, [[-1.25, -0.3], [-0.95, -1.35], [0.95, -1.35], [1.25, -0.3]], '#e63946'); K.caixa(c, -0.9, -0.78, 1.8, 0.4, 0.12, '#7d1420');
    // lá dentro
    const inc = -v * 0.1; K.circ(c, -0.72 + inc, -1.95, 0.4, '#ffbe0b'); K.caixa(c, -1.1 + inc, -2.02, 0.76, 0.12, 0.03, '#fff'); K.caixa(c, -1.03, -1.6, 0.64, 0.4, 0.14, '#3a86ff'); K.caixa(c, 0.4, -1.62, 0.64, 0.42, 0.14, '#f97316'); cloteCostas(c, 0.72 + inc, -2, 0.36, t, clamp(eu.v / 40, 0.15, 1));
    c.save(); c.translate(inc, -1.72 + Math.abs(Math.sin(t * 6)) * -0.05); cabecaCao(c, 0, 0, 0.27, t, clamp(eu.v / 50, 0, 1)); c.restore(); K.caixa(c, -0.24, -1.52, 0.48, 0.3, 0.12, '#d9a066'); K.caixa(c, -0.24, -1.5, 0.48, 0.1, 0.04, '#e63946');
    K.caixa(c, -1.05, -1.42, 2.1, 0.32, 0.1, '#c1121f'); K.caixa(c, -1.7, -1.24, 3.4, 0.26, 0.06, '#f8f9fa'); c.fillStyle = '#e63946'; c.fillRect(-1.7, -1.24, 0.6, 0.26); c.fillRect(1.1, -1.24, 0.6, 0.26);
    c.restore(); K.letra(c, '7', x, y - s * 0.58, s * 0.5, '#fff');
  }
  function mostrador(c, x, y, r, k, txt, sub, verm) {
    K.circ(c, x, y, r, '#0b1020', '#cbd5e1', Math.max(2, r * 0.07)); const a0 = Math.PI * 0.78, a1 = Math.PI * 2.22; for (let i = 0; i <= 8; i++) { const a = lerp(a0, a1, i / 8); c.strokeStyle = i / 8 > verm ? '#ef4444' : '#e2e8f0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); c.lineTo(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88); c.stroke(); }
    const a = lerp(a0, a1, clamp(k, 0, 1.04)); c.strokeStyle = '#ff7b00'; c.lineWidth = Math.max(2, r * 0.08); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74); c.stroke(); K.circ(c, x, y, r * 0.12, '#ff7b00'); K.letra(c, txt, x, y + r * 0.42, r * 0.42, '#fff', r * 1.2); K.letra(c, sub, x, y + r * 0.76, r * 0.22, '#94a3b8');
  }
  // por dentro: tablier, mostradores, volante com as mãos, espelho e o cãozinho no banco do lado
  function cabine(c, W, H, t, m) {
    const deit = m.deit, y = H * (deit ? 0.68 : 0.58), u = Math.min(W * 0.24, H * 0.17), vx = W * (deit ? 0.42 : 0.36); c.strokeStyle = '#8d0a14'; c.lineWidth = u * 0.22; c.beginPath(); c.moveTo(-10, y + 10); c.lineTo(W * 0.1, -10); c.moveTo(W + 10, y + 10); c.lineTo(W * 0.9, -10); c.stroke();
    // capô
    K.poli(c, [[vx - u * 1.5, y + 6], [vx - u * 0.8, y - u * 0.42], [vx + u * 1.5, y - u * 0.42], [vx + u * 2.3, y + 6]], '#e63946'); K.poli(c, [[vx + u * 0.2, y + 6], [vx + u * 0.28, y - u * 0.42], [vx + u * 0.44, y - u * 0.42], [vx + u * 0.6, y + 6]], '#fff');
    // o cãozinho de patas no tablier, a olhar para a estrada
    const dx = W * (deit ? 0.61 : 0.68), r = u * (deit ? 0.42 : 0.38), qx = W * (deit ? 0.735 : 0.88), qr = u * 0.44, qy = y - qr * 0.95 + Math.sin(t * 5) * 2; cloteCara(c, qx, qy, qr, t, clamp(eu.v / 40, 0.15, 1)); cabecaCao(c, dx, y - r * 0.7 + Math.sin(t * 7) * 2, r, t, clamp(eu.v / 50, 0, 1)); K.caixa(c, dx - r * 0.7, y - r * 0.05, r * 1.4, r * 0.24, 4, '#e63946');
    c.fillStyle = '#1f2937'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y + 12); c.quadraticCurveTo(vx, y - u * 0.3, W, y + 12); c.lineTo(W, H); c.closePath(); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 4; c.stroke(); [-1, 1].forEach(function (l) { K.caixa(c, dx + l * r * 0.55 - r * 0.22, y - r * 0.12, r * 0.44, r * 0.5, r * 0.2, '#d9a066'); });
    const my = y + u * 0.46; mostrador(c, vx - u * 0.56, my, u * 0.42, eu.rot, String(eu.g), 'MUDANÇA', 0.84); mostrador(c, vx + u * 0.56, my, u * 0.42, eu.v / 84, String(Math.round(eu.v * 3.6)), 'km/h', 0.9);
    // volante
    c.save(); c.translate(vx, my + u * 0.5); c.scale(1, 0.86); c.rotate(eu.vira * 1.15); c.strokeStyle = '#0b0f19'; c.lineWidth = u * 0.15; c.beginPath(); c.arc(0, 0, u * 0.86, 0, TAU); c.stroke(); c.strokeStyle = '#334155'; c.lineWidth = u * 0.03; c.beginPath(); c.arc(0, 0, u * 0.86, 0, TAU); c.stroke(); c.strokeStyle = '#0b0f19'; c.lineWidth = u * 0.13; c.beginPath(); c.moveTo(-u * 0.8, 0); c.lineTo(u * 0.8, 0); c.moveTo(0, 0); c.lineTo(0, u * 0.8); c.stroke(); K.circ(c, 0, 0, u * 0.2, '#e63946', '#fff', 2); [-1, 1].forEach(function (l) { K.circ(c, l * u * 0.86, -u * 0.06, u * 0.17, '#f2c6a0', '#c98f66', 2); for (let i = 0; i < 3; i++) K.circ(c, l * u * 0.75, -u * 0.17 + i * u * 0.1, u * 0.06, '#f2c6a0', '#c98f66', 1); }); c.restore();
    // espelho: o que vem atrás de nós
    const ew = Math.min(190, W * 0.4), eh = ew * 0.3, ex = W / 2 - ew / 2 + (deit ? 34 : 10), ey = K.sa.t + (deit ? 12 : 74); c.save(); K.caixa(c, ex, ey, ew, eh, 9, '#bfe3f7', '#1f2937', 6); c.beginPath(); c.rect(ex + 3, ey + 3, ew - 6, eh - 6); c.clip(); c.fillStyle = ZONAS[Math.max(0, qualZona(Math.floor(eu.d / SEG)))].chao[0]; c.fillRect(ex, ey + eh * 0.42, ew, eh); const px = ex + ew / 2; K.poli(c, [[px - 4, ey + eh * 0.42], [px + 4, ey + eh * 0.42], [px + ew * 0.42, ey + eh], [px - ew * 0.42, ey + eh]], '#5d6470');
    for (const o of obs) if (o.v) { const g = eu.d + ZP - o.z; if (g > 3 && g < 110) { const s = 60 / (g + 8) * ew / 190, x = px - (o.x - eu.x) * s * 1.3, yy = ey + eh * 0.42 + s * 3.4; K.caixa(c, x - s * 1.5, yy - s * 2, s * 3, s * 1.8, s * 0.4, o.cor); K.caixa(c, x - s, yy - s * 1.75, s * 2, s * 0.7, s * 0.2, '#2b3a55'); } } c.restore();
  }
  function cloteCara(c, x, y, r, t, v) {
    c.fillStyle = '#7a3f1d'; [-1, 1].forEach(function (l) { c.beginPath(); c.ellipse(x + l * r * 0.8 + Math.sin(t * 8 + l) * r * 0.1 * v, y + r * 0.6, r * 0.42, r * 1.15, l * -0.12, 0, TAU); c.fill(); }); K.circ(c, x, y - r * 0.08, r * 1.02, '#7a3f1d'); K.circ(c, x, y + r * 0.08, r * 0.84, '#f2c6a0'); c.fillStyle = '#8b4a24'; c.beginPath(); c.arc(x, y - r * 0.08, r * 0.95, Math.PI * 1.04, Math.PI * 1.96); c.quadraticCurveTo(x, y - r * 0.3, x - r * 0.9, y - r * 0.1); c.fill(); K.caixa(c, x - r * 0.95, y - r * 0.72, r * 1.9, r * 0.2, r * 0.08, '#f97316');
    const p = Math.sin(t * 1.3) > 0.97; [-1, 1].forEach(function (l) { if (p) K.caixa(c, x + l * r * 0.32 - r * 0.12, y + r * 0.08, r * 0.24, r * 0.05, 1, '#3b2314'); else K.circ(c, x + l * r * 0.32, y + r * 0.1, r * 0.11, '#3b2314'); K.circ(c, x + l * r * 0.5, y + r * 0.36, r * 0.12, 'rgba(251,113,133,.5)'); }); c.strokeStyle = '#a13a2a'; c.lineWidth = Math.max(1.5, r * 0.08); c.beginPath(); c.arc(x, y + r * 0.32, r * 0.26, 0.2, Math.PI - 0.2); c.stroke();
  }
  function semaforo(c, W, H, t) {
    if (eu.ligado && eu.luz > 3.3) return; const x = W / 2, y = H * 0.2, r = Math.min(22, H * 0.05); if (!eu.ligado) return; K.caixa(c, x - r * 4.2, y - r * 1.5, r * 8.4, r * 3, r, '#111827', '#fff', 3); [['#ef4444', eu.luz < 1.7], ['#facc15', eu.luz >= 0.9 && eu.luz < 2.5], ['#22c55e', eu.luz >= 2.5]].forEach(function (q, i) { K.circ(c, x + (i - 1) * r * 2.6, y, r, q[1] ? q[0] : '#374151'); });
  }
  function pedais(c, W, H, sa, t) {
    const deit = W > H, r = deit ? clamp(H * 0.16, 46, 76) : clamp(W * 0.145, 46, 84), y = H - sa.b - r - 18, rx = W - sa.r - r - 16;
    K.stick(c, 'volante', sa.l + r + 18, y, r, '#e63946'); K.botao(c, 'gas', rx, y, r * 0.95, '🏁', { cor: '#22c55e', nome: 'ACELERA', brilha: eu.v < 2 && eu.luz >= 2.5 }); K.botao(c, 'trava', rx - r * 1.75, y + r * 0.3, r * 0.6, '🛑', { cor: '#fff', nome: 'TRAVA', brilha: !!(aviso && aviso.d === 0) });
    K.botao(c, 'turbo', rx, y - r * 1.8, r * 0.6, '🚀', { cor: '#8338ec', apagado: eu.ossos < 5, brilha: eu.ossos >= 5 }); for (let i = 0; i < 5; i++) { c.globalAlpha = i < eu.ossos ? 1 : 0.28; selo(c, '🦴', rx - r * 0.75 - 18 * (5 - i), y - r * 1.8, 20); } c.globalAlpha = 1;
  }
  function painel(c, W, H, sa, t) {
    const dt2 = W > H, mx = W / 2, myy = H - sa.b - (dt2 ? 34 : 30); if (eu.ligado) { const ry = dt2 ? myy : H * 0.53, x0 = dt2 ? (dentro ? W * 0.575 : mx - 54) : 30; K.botao(c, 'vista', x0, ry, 22, '🎥'); K.botao(c, 'caixa', dt2 ? x0 + 54 : 30, dt2 ? ry : ry + 52, 22, manual ? '🕹️' : '🅰️'); }
    if (manual) { const qx = dt2 ? sa.l + 208 : W - sa.r - 34, qy = dt2 ? H - sa.b - 96 : H * 0.44; K.botao(c, 'sobe', qx, qy, 27, '⬆️', { cor: '#ffd166', brilha: eu.rot > 0.92 && eu.g < 6 }); K.botao(c, 'desce', qx, qy + 62, 27, '⬇️', { cor: '#fff', brilha: eu.rot < 0.3 && eu.g > 1 }); }
    if (!eu.ligado) K.botao(c, 'chave', mx, H * 0.36, 50, '🔑', { cor: '#ffd166', brilha: true, nome: 'LIGAR O MOTOR' }); semaforo(c, W, H, t);
    if (!dentro) { const gx = dt2 ? mx + 66 : W - sa.r - 46, gy = dt2 ? H - sa.b - 46 : H * 0.33; mostrador(c, gx, gy, dt2 ? 36 : 36, eu.rot, String(eu.g), 'MUDANÇA', 0.84); }
    const y = sa.t + 14, w = Math.min(W - sa.l - sa.r - 160, 330), x = sa.l + 12; K.caixa(c, x, y, w, 46, 14, 'rgba(15,23,42,.62)'); const k = clamp(eu.d / META, 0, 1), a = x + 20, l = w - 56;
    K.caixa(c, a, y + 20, l, 8, 4, 'rgba(255,255,255,.35)'); K.caixa(c, a, y + 20, Math.max(8, l * k), 8, 4, '#4ade80'); selo(c, '🏎️', a + l * k, y + 20, 24); selo(c, '🏖️', x + w - 20, y + 23, 26);
    K.letra(c, Math.round(eu.v * 3.6) + ' km/h', x + 4, y + 66, 22, eu.turbo > 0 ? '#ffd166' : '#fff', 130, 'left'); const f = Math.max(0, Math.round(limite - relogio)); K.letra(c, '🌅 ' + (f ? f + ' s' : 'pôr do sol'), x + 4, y + 92, 17, f < 20 ? '#ffb4a2' : '#fff', 140, 'left'); K.letra(c, 'VIAGEM ' + D.n, x + 4, y + 115, 14, '#ffd166', 120, 'left');
    if (aviso) { const p = carroY() - medidas().f / ZP * 3.6; K.caixa(c, W / 2 - 62, p - 24, 124, 44, 20, '#fff', '#e63946', 4); K.letra(c, aviso.d ? (aviso.d < 0 ? '⬅️ AU AU!' : 'AU AU! ➡️') : '🛑 AU AU!', W / 2, p - 1, 19, '#fff', 110); }
  }

  /* ---------- desenhar a praia ---------- */
  function mar(c, W, H, hor, areia, t) {
    const k = clamp((relogio / limite - 0.45) / 0.6, 0, 1), g = c.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, mix([80, 170, 240], [90, 60, 140], k)); g.addColorStop(1, mix([215, 243, 255], [255, 180, 120], k)); c.fillStyle = g; c.fillRect(0, 0, W, hor + 2); G.gfx.sun(c, W * 0.78, hor * lerp(0.4, 0.86, k), Math.min(W, H) * 0.06, t); G.gfx.cloud(c, W * 0.25 + Math.sin(t * 0.1) * 20, hor * 0.45, 30, 0.85);
    c.fillStyle = '#2f9bd6'; c.fillRect(0, hor, W, areia - hor + 14); if (G.real && G.real.espelho) G.real.espelho(c, hor, 0, W, areia + 14, 0.5); for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2 + i * 0.6; c.beginPath(); const y = lerp(hor + 6, areia - 8, i / 5); for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, y + Math.sin(x * 0.03 + t * (1 + i * 0.2) + i * 2) * 3); c.stroke(); }
    c.fillStyle = '#f2dfa3'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, areia); for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, areia + Math.sin(x * 0.02 + t * 0.8) * 5); c.lineTo(W, H); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, areia + Math.sin(x * 0.02 + t * 0.8) * 5); c.stroke();
  }
  function menino(c, x, y, h, t, o) {
    o = o || {}; const u = h / 100; c.save(); c.translate(x, y - (o.salta ? Math.abs(Math.sin(t * 8)) * 12 * u : 0)); c.rotate(o.ang || 0); c.scale(u, u); K.caixa(c, -13, -26, 10, 26, 4, '#f2c6a0'); K.caixa(c, 3, -26, 10, 26, 4, '#f2c6a0'); K.caixa(c, -17, -40, 34, 18, 6, '#e63946'); K.caixa(c, -16, -64, 32, 28, 9, '#f2c6a0'); K.circ(c, 0, -80, 17, '#f2c6a0'); c.fillStyle = '#4a2c17'; c.beginPath(); c.arc(0, -84, 17.5, Math.PI, 0); c.fill(); K.circ(c, -6, -79, 2.4, '#222'); K.circ(c, 6, -79, 2.4, '#222'); c.strokeStyle = '#7a2e1d'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -76, 7, 0.2, Math.PI - 0.2); c.stroke();
    c.strokeStyle = '#f2c6a0'; c.lineWidth = 8; c.lineCap = 'round'; const a = o.bracos ? -78 : -44; [-1, 1].forEach(function (l) { c.beginPath(); c.moveTo(l * 15, -58); c.lineTo(l * 30, a + (o.bracos ? Math.sin(t * 9 + l) * 5 : 0)); c.stroke(); }); c.restore();
  }
  // a Clote na praia: vestido cor de laranja e cabelo comprido, um bocadinho mais alta do que o Isaac
  function clote(c, x, y, h, t, o) {
    o = o || {}; const u = h / 100; c.save(); c.translate(x, y - (o.salta ? Math.abs(Math.sin(t * 7 + 1)) * 11 * u : 0)); c.rotate(o.ang || 0); c.scale(u, u); [-9, 2].forEach(function (q) { K.caixa(c, q, -30, 7, 30, 3, '#f2c6a0'); }); K.poli(c, [[-10, -76], [10, -76], [21, -24], [-21, -24]], '#f97316'); K.caixa(c, -11, -58, 22, 5, 2, '#fff3c9'); c.strokeStyle = '#f2c6a0'; c.lineWidth = 7; c.lineCap = 'round'; [-1, 1].forEach(function (l) { c.beginPath(); c.moveTo(l * 11, -71); if (o.bracos) c.lineTo(l * 27, -96 + Math.sin(t * 8 + l) * 5); else c.lineTo(l * 24, -48); c.stroke(); }); cloteCara(c, 0, -94, 16, t, 0.6); c.restore();
  }
  function cao(c, x, y, h, t, d, corre) {
    const u = h / 60; c.save(); c.translate(x, y - (corre ? Math.abs(Math.sin(t * 11)) * 7 * u : 0)); c.scale(u * (d || 1), u); const a = corre ? Math.sin(t * 16) * 7 : 0; [-16, -9, 9, 16].forEach(function (l, i) { K.caixa(c, l - 3 + (i % 2 ? a : -a), -16, 6, 16, 3, '#b97f47'); }); c.strokeStyle = '#d9a066'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-19, -28); c.lineTo(-29, -40 + Math.sin(t * 14) * 6); c.stroke();
    K.caixa(c, -21, -34, 42, 21, 10, '#d9a066'); K.circ(c, 21, -41, 14, '#d9a066'); K.circ(c, 32, -37, 6, '#eec39a'); K.circ(c, 36, -39, 3, '#222'); K.circ(c, 24, -45, 2.4, '#222'); c.fillStyle = '#8a5a34'; c.beginPath(); c.ellipse(12, -40, 6, 12, 0.25, 0, TAU); c.fill(); K.caixa(c, 10, -30, 16, 5, 2, '#e63946'); c.restore();
  }
  function praia(c, t, sa) {
    const W = G.W, H = G.H, deit = W > H, hor = H * 0.32, areia = H * (deit ? 0.5 : 0.45); mar(c, W, H, hor, areia, t);
    const h = Math.min(W, H) * (deit ? 0.27 : 0.22), y = areia + (H - areia) * (deit ? 0.3 : 0.16); selo(c, '⛱️', W * 0.5, y - h * 0.65, h * 1.5); menino(c, W * 0.4, y, h, t, { bracos: true, salta: ft < 2 }); clote(c, W * (deit ? 0.7 : 0.78), y, h, t, { bracos: true, salta: ft < 2 }); cao(c, W * 0.6, y + 4, h * 0.6, t, -1, ft < 2);
    c.save(); c.translate(W * (deit ? 0.17 : 0.2), y + 2); c.scale(-1, 1); selo(c, '🏎️', 0, -h * 0.32, h * 1.1); c.restore();
    const todas = BRINCA.every(function (q) { return feitas[q.id]; }), alg = Object.keys(feitas).length, r = deit ? Math.min(46, W * 0.055) : Math.min(50, W * 0.12);
    BRINCA.forEach(function (q, i) { const x = deit ? W * (0.17 + i * 0.165) : W * (i % 2 ? 0.7 : 0.3), yy = deit ? H - sa.b - r - 26 : H - sa.b - r * (i < 2 ? 5.9 : 3.3) - 40; K.botao(c, 'b_' + q.id, x, yy, r, q.ic, { brilha: !feitas[q.id], nome: q.nome, cor: feitas[q.id] ? '#95d5b2' : '#fff' }); if (feitas[q.id]) selo(c, '✅', x + r * 0.75, yy - r * 0.75, 24); });
    K.botao(c, 'outra', deit ? W * 0.86 : W / 2, H - sa.b - (deit ? r + 26 : r * 0.9 + 14), r * 0.85, '🏎️', { cor: '#ffd166', brilha: alg > 0, nome: 'OUTRA VIAGEM' });
    K.letra(c, todas ? 'DIA DE PRAIA PERFEITO!' : 'O QUE VAMOS FAZER?', W / 2, sa.t + (deit ? 34 : 92), 26, '#fff', W - (deit ? 330 : 40)); K.letra(c, '⭐'.repeat(estrelas) + '  ' + Math.round(relogio) + ' s' + (D.rec ? '   🏆 ' + D.rec + ' s' : ''), W / 2, sa.t + (deit ? 64 : 124), 18, '#ffd166', W - 40); K.pinta(c);
  }
  function brincaDesenha(c, t, sa) {
    const W = G.W, H = G.H, deit = W > H, r = deit ? clamp(H * 0.16, 46, 76) : clamp(W * 0.145, 46, 84), by = H - sa.b - r - 18, h = Math.min(W, H) * 0.24; let info = '';
    if (b.id === 'onda') {
      mar(c, W, H, H * 0.22, H * 1.2, t); const L = function (x) { return H * 0.56 + Math.sin(x * 0.012 + t * 2.4) * H * 0.045; }; c.fillStyle = '#1b7fb8'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 14; x += 14) c.lineTo(x, L(x)); c.lineTo(W, H); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); for (let x = 0; x <= W + 14; x += 14) c.lineTo(x, L(x)); c.stroke(); for (let i = 0; i < 14; i++) { const x = ((i * 0.09 - t * 0.35) % 1 + 1) % 1 * W; K.circ(c, x, L(x) + 26 + i % 4 * 22, 4 + i % 3 * 2, 'rgba(255,255,255,.4)'); }
      const x = W * 0.4, y = L(x) - b.alto * H * 0.62; (b.boias || []).forEach(function (q) { const a = q.x * W; K.circ(c, a, L(a) - 12, 17, '#e63946', '#fff', 5); K.caixa(c, a - 3, L(a) - 44, 6, 20, 2, '#fff'); });
      if (b.cai > 0) { menino(c, x, L(x) + h * 0.55, h, t, { bracos: true }); clote(c, x - h * 0.75, L(x + 9) + h * 0.55, h, t, { bracos: true }); cao(c, x + h * 1.2 - (1.7 - b.cai) * h * 0.4, L(x) + h * 0.1, h * 0.5, t, -1, true); } else { c.save(); c.translate(x, y); c.rotate(b.ang * 0.6); c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(0, 0, h * 0.95, h * 0.09, 0, 0, TAU); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-h * 0.7, -2, h * 1.4, 4); clote(c, -h * 0.52, -h * 0.05, h, t, { bracos: true, ang: -b.ang * 0.25 }); menino(c, h * 0.08, -h * 0.05, h, t, { bracos: true, ang: -b.ang * 0.25 }); cao(c, h * 0.62, -h * 0.05, h * 0.36, t, 1, false); c.restore(); }
      const bw = Math.min(260, W * 0.6), y2 = sa.t + (deit ? 92 : 140); K.caixa(c, W / 2 - bw / 2, y2, bw, 18, 9, '#ef4444', '#fff', 3); K.caixa(c, W / 2 - bw * 0.3, y2, bw * 0.6, 18, 2, '#22c55e'); K.circ(c, W / 2 + clamp(b.ang, -1, 1) * bw / 2, y2 + 9, 13, '#ffd166', '#333', 3); info = '🏄 ' + Math.max(0, Math.ceil(b.dura - b.n)) + ' s';
      K.stick(c, 'volante', sa.l + r + 18, by, r, '#ffbe0b'); K.botao(c, 'accao', W - sa.r - r - 16, by, r, '⬆️', { cor: '#ffd166', nome: 'SALTAR', brilha: !!(b.boias || []).find(function (q) { return q.x > 0.42 && q.x < 0.66; }) });
    } else if (b.id === 'bola') {
      const areia = H * 0.4, y = H * (deit ? 0.68 : 0.62); mar(c, W, H, H * 0.24, areia, t); const x0 = W * 0.14, x1 = W * 0.88; clote(c, W * (deit ? 0.3 : 0.42), y - h * 0.5, h, t, { bracos: !!(b.fim || b.voo && b.voo.bom), salta: !!b.fim }); menino(c, x0, y, h, t, { bracos: b.voo && b.voo.t < 0.4 }); let dx = x0 + h * 0.6, dd = 1;
      if (b.voo) { const v = b.voo, a = clamp(v.t / 1, 0, 1), fx = lerp(x0 + 30, v.bom ? x1 - 20 : W * (0.5 + v.f * 0.4), 1), bx = lerp(x0 + 30, fx, a), ty = v.bom ? y - h * 0.2 : areia - 14; dx = v.t < 1.15 ? lerp(x0 + h * 0.6, fx - 14, clamp(v.t / 1.15, 0, 1)) : lerp(fx, x0 + h * 0.6, clamp((v.t - 1.15) / 1.1, 0, 1)); dd = v.t < 1.15 ? 1 : -1; const my = v.bom ? y : lerp(y, areia + 12, v.t < 1.15 ? clamp(v.t / 1.15, 0, 1) : 1 - clamp((v.t - 1.15) / 1.1, 0, 1)); cao(c, dx, my, h * 0.6, t, dd, true); if (v.t < 1.15) K.circ(c, bx, lerp(y - h * 0.6, ty, a) - Math.sin(a * Math.PI) * H * 0.26, 11, '#c8f031', '#fff', 2); else K.circ(c, dx + dd * h * 0.34, my - h * 0.32, 9, '#c8f031', '#fff', 2); } else { cao(c, dx, y, h * 0.6, t, 1, true); }
      const bw = Math.min(420, W * 0.8), bx = W / 2 - bw / 2, y2 = sa.t + (deit ? 90 : 150); K.caixa(c, bx, y2, bw, 28, 14, '#334155', '#fff', 3); K.caixa(c, bx + bw * (b.meio - b.larg / 2), y2 + 2, bw * b.larg, 24, 4, '#22c55e'); const f = b.voo ? b.voo.f : agulha(); K.poli(c, [[bx + bw * f - 11, y2 - 16], [bx + bw * f + 11, y2 - 16], [bx + bw * f, y2 + 6]], '#ffbe0b', '#fff', 2); info = '🎾 ' + b.n + ' / ' + b.alvo; K.botao(c, 'accao', W - sa.r - r - 16, by, r, '🎾', { cor: '#ffd166', brilha: !b.voo, nome: 'ATIRAR' });
    } else if (b.id === 'castelo') {
      const areia = H * 0.36; mar(c, W, H, H * 0.2, areia, t); const chao = H * (deit ? 0.86 : 0.74), topo = sa.t + (deit ? 90 : 160), esc = Math.min(W * 0.8, H * 0.9), px = function (x) { return W / 2 + x * esc; }, py = function (y) { return lerp(topo, chao, y); }, a = (chao - topo) * 0.13, bw = esc * 0.24; c.fillStyle = '#e0c785'; c.beginPath(); c.ellipse(W / 2, chao, esc * 0.42, 18, 0, 0, TAU); c.fill();
      const torre = function (x, y, w) { K.caixa(c, x - w / 2, y - a, w, a, 5, '#e6b566', '#c9964a', 2); for (let i = 0; i < 4; i++) c.fillRect(x - w / 2 + i * w * 0.27, y - a - a * 0.18, w * 0.17, a * 0.2); }; b.torre.forEach(function (x, i) { c.fillStyle = '#e6b566'; torre(px(x), py(1) - i * a, bw * (1 - i * 0.09)); });
      if (b.fim) selo(c, '🚩', px(b.torre[b.torre.length - 1]) + 10, py(1) - b.torre.length * a - 24, 46); else if (b.cai) { c.fillStyle = '#e6b566'; torre(px(b.cai.x), py(b.cai.y), bw * (1 - b.torre.length * 0.09)); } else { const x = px(balde() * 0.42); selo(c, '🪣', x, topo - 4, 56); c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([5, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(x, topo + 26); c.lineTo(x, chao - b.torre.length * a); c.stroke(); c.setLineDash([]); }
      clote(c, W * (deit ? 0.75 : 0.89), chao + 8, h * 0.95, t, { bracos: !!b.fim, salta: !!b.fim }); menino(c, W * 0.1, chao + 10, h * 0.9, t, { bracos: !!b.fim }); cao(c, W * (deit ? 0.24 : 0.2), chao + 22, h * 0.45, t, 1, b.msg > 0); info = '🏰 ' + b.torre.length + ' / ' + b.alvo; K.botao(c, 'accao', W - sa.r - r - 16, by, r, '🪣', { cor: '#ffd166', brilha: !b.cai, nome: 'LARGAR' });
    } else {
      mar(c, W, H, H * 0.2, H * 0.4, t); K.zona('areia', 0, H * 0.25, W, H * 0.75); const x = b.x * W, y = H * 0.76, rb = H * 0.0225 * 1.6; b.bolas.forEach(function (q) { if (q.mau) selo(c, '🥬', q.x * W, q.y * H, 36); else { K.circ(c, q.x * W, q.y * H, rb, q.cor, '#fff', 2); K.circ(c, q.x * W - rb * 0.3, q.y * H - rb * 0.3, rb * 0.25, 'rgba(255,255,255,.6)'); } });
      const qx = W * (deit ? 0.84 : 0.86), qy = H * (deit ? 0.66 : 0.62); clote(c, qx, qy, h * 0.9, t, { bracos: !!b.fim, salta: !!b.fim }); if (!b.fim) selo(c, '🍦', qx - h * 0.24, qy - h * 0.52, h * 0.32); menino(c, x - 34, H * 0.9, h, t, { bracos: !!b.fim }); K.poli(c, [[x - 20, y + 8], [x + 20, y + 8], [x, y + H * 0.1]], '#d99a4e', '#a8672a', 2); b.pilha.forEach(function (q, i) { K.circ(c, x + Math.sin(t * 3 + i * 0.6) * i * 0.8, y - i * H * 0.045 * 0.95, rb, q, '#fff', 2); }); cao(c, clamp(x + h * 0.9, 40, W - 40), H * 0.92, h * 0.5, t, -1, true); info = '🍦 ' + b.pilha.length + ' / ' + b.alvo; if (deit || K.temPad) K.stick(c, 'volante', sa.l + r + 18, by, r, '#ff8fab'); else if (b.t < 4) selo(c, '👆', W / 2 + Math.sin(t * 3) * W * 0.2, H * 0.62, 44);
    }
    K.caixa(c, sa.l + 12, sa.t + 14, 132, 46, 14, 'rgba(15,23,42,.62)'); K.letra(c, info, sa.l + 78, sa.t + 38, 22, '#fff', 118); K.botao(c, 'sair', sa.l + 40, sa.t + 92, 24, '↩️'); K.pinta(c);
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha();
    if (fase === 'praia') return praia(c, t, sa); if (fase === 'brinca') return brincaDesenha(c, t, sa);
    desenhaEstrada(c, t); if (eu.turbo > 0 || eu.v > 55) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t, l = Math.max(W, H) * 0.45; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * l, H * 0.45 + Math.sin(a) * l); c.lineTo(W / 2 + Math.cos(a) * l * 1.25, H * 0.45 + Math.sin(a) * l * 1.25); c.stroke(); } }
    K.pinta(c); if (fase === 'conduz') { pedais(c, W, H, sa, t); painel(c, W, H, sa, t); } else K.letra(c, '⭐'.repeat(estrelas) + '  ' + Math.round(relogio) + ' s', W / 2, H * 0.3, 44, '#ffd166', W - 30);
  };
  S.api = function () { return { fase: fase, D: D, eu: eu, obs: obs, relogio: relogio, limite: limite, aviso: aviso, b: b, feitas: feitas, bate: bate, estrelas: estrelas, META: META, ZP: ZP, abre: abre, chega: chega, agulha: agulha, balde: balde, nova: novaViagem, modo: function (d, m) { dentro = d; manual = m; }, curva: function () { return troco(eu.d + ZP + 12).c; }, patos: patosEmFrente }; };
  G.scenes.carropraia = S;
})();
