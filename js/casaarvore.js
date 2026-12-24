/* A CASA DA ÁRVORE (ditado do Isaac por voz, 2026-12-24): "tu e eu temos um cãozinho e vivemos numa
   casa da árvore", o cãozinho chama-se Bolinha de Pelos, há um coelho que nada, "tipo família",
   "brincamos com o cãozinho e fazemos comida". O "tu" é a Clote, que anda sempre com o Isaac;
   começou por ser um robô, mas ele pediu "tipo uma pessoa, uma senhora, não um robô". Cada dia tem três coisas: brincar com a bola, nadar com o coelho e cozinhar; depois
   dorme-se, e de manhã há uma prenda nova para a casa. As brincadeiras ficam mais difíceis todos os
   dias (o Isaac e o pai gostam), mas nunca se perde: tenta-se outra vez. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-casa-arvore';
  const K = G.kit('casaarvore', { esq: 'left', dir: 'right', accao: 'fire', escada: 'up' }, { esq: 14, dir: 15, accao: 0, escada: 12 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const ANDAR = 190, ESCADA = 770, MIN = 330, MAX = 1960, CASA0 = 700, CASA1 = 1270;
  const SITIOS = [
    { id: 'nadar', x: 390, n: 0, ic: '🐰', nome: 'NADAR' }, { id: 'bola', x: 1720, n: 0, ic: '🎾', nome: 'BOLA' },
    { id: 'comer', x: 1130, n: 1, ic: '🍳', nome: 'COZINHAR' }, { id: 'cama', x: 900, n: 1, ic: '🛏️', nome: 'DORMIR' }
  ];
  const RECEITAS = [
    { nome: 'SOPA', ic: '🍲', p: ['🥕', '🥔', '🧅', '🥦'] }, { nome: 'PIZZA', ic: '🍕', p: ['🍅', '🧀', '🍄', '🫒'] },
    { nome: 'PANQUECAS', ic: '🥞', p: ['🥚', '🥛', '🧈', '🍯'] }, { nome: 'SALADA DE FRUTA', ic: '🍓', p: ['🍎', '🍌', '🍇', '🍓'] }, { nome: 'BOLO', ic: '🎂', p: ['🥚', '🍫', '🥛', '🍒'] }
  ];
  const PRENDAS = [['🎏', 'BANDEIRINHAS'], ['💡', 'LUZES'], ['🛝', 'UM ESCORREGA'], ['🏠', 'UMA CASOTA PARA O BOLINHA'], ['🔭', 'UM TELESCÓPIO'], ['🪁', 'UM PAPAGAIO'], ['🦆', 'PATINHOS NO LAGO'], ['🌈', 'UM ARCO-ÍRIS']];
  let fase, D, eu, cao, clote, coelhoT, tarefas, cx, cy, m, tempo, ft, u, chao, falaC, dica;

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { dia: Math.max(1, g.dia || 1), mimos: g.mimos || 0 }; K.reset(); tempo = 0; coelhoT = 0; m = null; novoDia(); cx = eu.x; cy = 0; K.banner('🌳 A CASA DA ÁRVORE', 2400); K.diz('Bem-vindo à nossa casa da árvore! Eu sou a Clote. Olha o Bolinha de Pelos!', true); };
  S.exit = function () { };
  function guarda() { K.guarda(GUARDA, D); }
  function tem(i) { return D.dia - 1 > i; }
  function novoDia() { fase = 'casa'; tarefas = {}; eu = { x: 980, n: 1, h: ANDAR, d: 1, anda: 0, sobe: 0 }; cao = { x: 1060, n: 1, h: ANDAR, d: -1, salto: 0 }; clote = { x: 910, n: 1, h: ANDAR, d: 1 }; falaC = null; dica = 3; guarda(); }
  function feitas() { return ['bola', 'nadar', 'comer'].filter(function (q) { return tarefas[q]; }).length; }
  function proxima() { return SITIOS.find(function (q) { return feitas() === 3 ? q.id === 'cama' : q.id !== 'cama' && !tarefas[q.id]; }); }
  function perto() { return SITIOS.find(function (q) { return !eu.sobe && q.n === eu.n && Math.abs(q.x - eu.x) < 62; }); }
  function feito(id, txt) { const novo = !tarefas[id]; tarefas[id] = true; fase = 'casa'; m = null; G.addStars(3); K.sfx('tada'); K.chuva(50); K.banner('⭐ ' + txt, 1800); if (novo && feitas() === 3) K.diz('Fizemos tudo hoje! Já é de noite. Vamos dormir na casa da árvore!', true); }

  /* ---------- update ---------- */
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; coelhoT += dt; u = clamp(Math.min(G.W, G.H) / 420, 0.75, 1.7); chao = G.H * (G.W > G.H ? 0.78 : 0.72); if (G.audio.engineSet) G.audio.engineSet(0);
    if (fase === 'casa') casa(dt); else if (fase === 'bola') bola(dt); else if (fase === 'nadar') nadar(dt); else if (fase === 'comer') cozinhar(dt); else if (fase === 'mesa') { ft += dt; if (Math.random() < dt * 5) K.sfx('nham'); if (ft > 4.5) feito('comer', 'QUE DELÍCIA!'); }
    else if (fase === 'dorme') { ft += dt; if (ft > 5 || (ft > 1.5 && K.taps.length)) { D.dia++; novoDia(); const q = PRENDAS[D.dia - 2]; fase = 'prenda'; ft = 0; m = { p: q || ['🌟', 'MAIS UMA ESTRELA'] }; K.sfx('tada'); K.chuva(70); K.diz('Bom dia! Há uma prenda para a nossa casa: ' + m.p[1].toLowerCase() + '!', true); } }
    else if (fase === 'prenda') { ft += dt; if (ft > 1.2 && (K.taps.length || K.tocou('accao'))) { fase = 'casa'; m = null; K.banner('☀️ DIA ' + D.dia, 1800); } }
    K.acaba();
  };
  function segue(b, alvo, dist, dt, vel) {      // a Clote e o cão vão atrás do Isaac, também pela escada
    if (b.sobe) { b.h += b.sobe * 210 * dt; if (b.sobe > 0 ? b.h >= ANDAR : b.h <= 0) { b.h = b.sobe > 0 ? ANDAR : 0; b.n = b.sobe > 0 ? 1 : 0; b.sobe = 0; } return; }
    const outro = b.n !== alvo.n && !alvo.sobe, ax = outro ? ESCADA : alvo.x - alvo.d * dist, dx = ax - b.x; if (outro && Math.abs(dx) < 14) { b.sobe = alvo.n ? 1 : -1; b.x = ESCADA; return; } b.anda = Math.abs(dx) > 10; if (b.anda) { b.d = Math.sign(dx); b.x += clamp(dx * 4, -vel, vel) * dt; }
    if (b.n) b.x = clamp(b.x, CASA0 + 25, CASA1 - 25);
  }
  function casa(dt) {
    if (eu.sobe) { eu.h += eu.sobe * 190 * dt; if (eu.desliza) eu.x += 230 * dt; if (eu.sobe > 0 ? eu.h >= ANDAR : eu.h <= 0) { eu.n = eu.sobe > 0 ? 1 : 0; eu.h = eu.n * ANDAR; eu.sobe = 0; eu.desliza = false; K.sfx('kick'); } }
    else {
      const d = (K.segura('dir') ? 1 : 0) - (K.segura('esq') ? 1 : 0); if (d) { eu.d = d; eu.x += d * 270 * dt; eu.anda += dt * 11; } else eu.anda = 0; eu.x = eu.n ? clamp(eu.x, CASA0 + 25, CASA1 - 25) : clamp(eu.x, MIN, MAX);
      if (Math.abs(eu.x - ESCADA) < 48 && K.tocou('escada')) { eu.x = ESCADA; eu.sobe = eu.n ? -1 : 1; K.sfx('clic'); }
      if (tem(2) && eu.n && eu.x > CASA1 - 60 && K.tocou('escorrega')) { eu.sobe = -1; eu.desliza = true; eu.d = 1; K.sfx('whee'); K.diz('Uiii! O escorrega!', true); }
      const q = perto(); if (q && K.tocou('accao')) abre(q.id);
    }
    segue(clote, eu, 70, dt, 300); segue(cao, eu, -62, dt, 380); cao.salto = Math.max(0, cao.salto - dt);
    if (K.tocou('mimo')) { cao.salto = 0.8; D.mimos++; K.sfx('rabo'); const p = ecra(cao.x, cao.h + 40); K.explode(p.x, p.y, 10, ['#ff70a6', '#ff595e', '#fff'], 160); K.diz(K.esc(['Ão ão! O Bolinha gosta de festinhas!', 'Que pelo tão fofinho!', 'O Bolinha está a abanar o rabo!'])); }
    dica -= dt; if (dica < 0) { dica = 13; const p = proxima(); if (p) K.diz({ nadar: 'Vamos ao lago nadar com o coelho!', bola: 'O Bolinha quer brincar com a bola!', comer: 'Tenho fome! Vamos cozinhar os dois!', cama: 'Já é de noite. Vamos dormir!' }[p.id]); }
    const alvo = eu.x + eu.d * 40, meia = G.W / 2 / u; cx = lerp(cx, clamp(alvo, Math.min(1100, meia + 20), Math.max(1100, 2230 - meia)), 1 - Math.pow(0.02, dt)); cy = lerp(cy, eu.h / ANDAR * Math.max(0, (ANDAR + 215) * u - chao + 70), 1 - Math.pow(0.02, dt));
  }
  function abre(id) {
    const n = D.dia; K.sfx('pop');
    if (id === 'cama') { if (feitas() < 3) { K.banner('☀️ Ainda é de dia!', 1300); K.diz('Ainda é de dia! Primeiro brincamos, nadamos e cozinhamos.', true); return; } fase = 'dorme'; ft = 0; K.sfx('uivo'); K.diz('Boa noite, Isaac. Boa noite, Bolinha. Dorme bem, coelhinho.', true); return; }
    fase = id; ft = 0;
    if (id === 'bola') { m = { ok: 0, quer: Math.min(6, 3 + Math.floor((n - 1) / 2)), t: 0, voo: 0, cao: 0.25, zona: rnd(0.4, 0.8), meia: Math.max(0.055, 0.13 - n * 0.008), vel: 1.7 + Math.min(10, n) * 0.18 }; K.diz('Carrega na bola quando a seta estiver no verde!', true); }
    if (id === 'nadar') { m = { y: 0.5, dist: 0, ok: 0, quer: Math.min(18, 8 + n), coisas: [], prox: 0.6, inv: 0, vel: 0.36 + Math.min(12, n) * 0.022 }; K.diz('Leva o coelho com o dedo! Apanha as cenouras e foge dos troncos!', true); }
    if (id === 'comer') { const r = RECEITAS[(n - 1) % RECEITAS.length], falsos = []; RECEITAS.forEach(function (q) { q.p.forEach(function (e) { if (r.p.indexOf(e) < 0 && falsos.indexOf(e) < 0) falsos.push(e); }); }); falsos.push('🧦', '🧸'); falsos.sort(function () { return Math.random() - 0.5; }); m = { r: r, passo: 0, i: 0, mexe: 0, lume: 0, t: 0, esconde: n > 2 ? Math.max(2.5, 5 - n * 0.2) : 1e9, cartas: r.p.concat(falsos.slice(0, 4)).sort(function () { return Math.random() - 0.5; }), meia: Math.max(0.07, 0.17 - n * 0.01), vel: 1.6 + Math.min(10, n) * 0.16, zona: 0.6, treme: 0 }; K.diz('Vamos fazer ' + r.nome.toLowerCase() + '! Põe as coisas pela ordem!', true); }
  }
  function sai() { if (K.tocou('sair')) { fase = 'casa'; m = null; K.sfx('pop'); return true; } return false; }
  function agulha() { return 0.5 + 0.5 * Math.sin(m.t * m.vel * 2); }
  function bola(dt) {
    if (sai()) return; m.t += dt;
    if (!m.voo) { if (K.tocou('atira') || K.tocou('accao')) { m.p = agulha(); m.boa = Math.abs(m.p - m.zona) < m.meia; m.voo = 0.001; K.sfx('whoosh'); } m.cao = lerp(m.cao, 0.25, dt * 3); return; }
    const a = m.voo; m.voo += dt / 1.15; m.cao = lerp(m.cao, m.voo < 1.5 ? m.p * 0.62 + 0.24 : 0.25, dt * 3.4);
    if (a < 1 && m.voo >= 1) { if (m.boa) { m.ok++; K.sfx('nhac'); m.salto = 1; const q = campo(m.p); K.explode(q.x, q.y - 60 * u, 18, ['#ffd60a', '#ff70a6', '#fff'], 240); G.addStars(1); K.diz(K.esc(['Apanhou no ar!', 'Boa, Bolinha!', 'Que salto!'])); } else { K.sfx('boing'); K.diz(m.p > m.zona ? 'Foi longe demais!' : 'Foi perto demais!'); } }
    if (m.salto) m.salto = Math.max(0, m.salto - dt * 1.6);
    if (m.voo > 2.5) { m.voo = 0; m.salto = 0; m.zona = rnd(0.25, 0.85); if (m.ok >= m.quer) feito('bola', 'BOA, BOLINHA DE PELOS!'); }
  }
  function campo(k) { return { x: G.W * (0.24 + 0.62 * k), y: chao }; }
  function nadar(dt) {
    if (sai()) return; const d = K.dedo('nado'), I = G.input; if (d) m.y = lerp(m.y, clamp((d.y - G.H * 0.24) / (G.H * 0.62), 0, 1), 1 - Math.pow(0.0005, dt)); m.y = clamp(m.y + ((I.isHeld('down') ? 1 : 0) - (I.isHeld('up') ? 1 : 0)) * dt * 1.1, 0, 1);
    m.inv = Math.max(0, m.inv - dt); m.dist += m.vel * dt; m.prox -= dt; if (m.prox <= 0) { m.prox = Math.max(0.42, 0.85 - D.dia * 0.025); const l = Math.random(); m.coisas.push({ x: 1.15, y: l, t: 'cenoura' }); if (Math.random() < Math.min(0.85, 0.45 + D.dia * 0.05)) m.coisas.push({ x: 1.15 + rnd(0, 0.12), y: (l + rnd(0.32, 0.68)) % 1, t: Math.random() < 0.6 ? 'tronco' : 'pato', f: rnd(0, 6) }); }
    m.coisas = m.coisas.filter(function (q) { q.x -= m.vel * dt; if (q.t === 'pato') q.y = clamp(q.y + Math.sin(tempo * 2 + q.f) * dt * 0.22, 0, 1); if (Math.abs(q.x - 0.25) * G.W < 44 * u && Math.abs(q.y - m.y) * G.H * 0.62 < 40 * u) { const x = q.x * G.W, y = G.H * (0.24 + 0.62 * q.y); if (q.t === 'cenoura') { m.ok++; K.sfx('nham'); K.explode(x, y, 8, ['#ff9f1c', '#8ac926'], 150); if (m.ok >= m.quer) m.fim = true; return false; } if (!m.inv) { m.inv = 1.2; m.ok = Math.max(0, m.ok - 1); G.shake = 0.2; K.sfx(q.t === 'pato' ? 'quack' : 'splash'); K.explode(x, y, 14, ['#90e0ef', '#fff'], 220); K.diz(q.t === 'pato' ? 'Quá quá! Desculpa, patinho!' : 'Cuidado com o tronco!'); } } return q.x > -0.15; });
    if (m.fim) feito('nadar', 'O COELHO NADA MUITO BEM!');
  }
  function cozinhar(dt) {
    if (sai()) return; m.t += dt; m.treme = Math.max(0, m.treme - dt); const x = G.W / 2, y = G.H * 0.42;
    if (m.passo === 0) { if (K.tocou('ver')) m.t = 0; m.cartas.forEach(function (e, i) { if (!e || !K.tocou('c' + i) || m.passo) return; if (e === m.r.p[m.i]) { m.cartas[i] = null; m.i++; K.sfx('splash'); K.explode(x, y, 12, ['#ffd166', '#fff'], 200); if (m.i === 4) { m.passo = 1; m.t = 0; K.diz('Agora mexe, mexe, mexe!', true); } } else { m.treme = 0.4; K.sfx('atchim'); K.diz(e === '🧦' ? 'Que nojo! Uma meia na comida não!' : e === '🧸' ? 'O ursinho não se come!' : 'Ainda não é essa! Olha para a receita!', true); } }); }
    else if (m.passo === 1) { if (K.tocou('mexe') || K.tocou('accao')) { m.mexe++; m.volta = (m.volta || 0) + 0.9; K.sfx('pop'); if (m.mexe >= 12) { m.passo = 2; m.t = 0; K.diz('Agora o lume! Carrega quando a seta estiver no verde!', true); } } }
    else if (K.tocou('lume') || K.tocou('accao')) { if (Math.abs(agulha() - m.zona) < m.meia) { m.lume++; m.zona = rnd(0.2, 0.85); K.sfx('ping'); K.explode(x, y, 16, ['#ff9f1c', '#ffd60a'], 220); if (m.lume >= 3) { fase = 'mesa'; ft = 0; K.sfx('tada'); K.diz('Está pronto! A família toda à mesa. Bom apetite!', true); } } else { m.treme = 0.5; K.sfx('melt'); K.explode(x, y - 30, 14, ['#6b7280', '#9ca3af'], 160); K.diz('Ui, quase queimava!', true); } }
  }

  /* ---------- a família ---------- */
  function menino(c, x, y, k, d, anda, extra) {
    c.save(); c.translate(x, y); c.scale(k * d, k); const p = Math.sin(anda || 0) * 9; c.fillStyle = '#1d3557'; c.fillRect(-13 + p, -30, 11, 28); c.fillRect(2 - p, -30, 11, 28); c.fillStyle = '#e63946'; c.fillRect(-15 + p, -5, 16, 7); c.fillRect(1 - p, -5, 16, 7);
    K.caixa(c, -17, -62, 34, 35, 9, '#ffbe0b'); c.strokeStyle = '#f2c6a0'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -54); c.lineTo(-20 - p * 0.6, -36); c.moveTo(14, -54); c.lineTo(extra ? 26 : 20 + p * 0.6, extra ? -66 : -36); c.stroke();
    K.circ(c, 0, -77, 17, '#f2c6a0'); c.fillStyle = '#4a2c17'; c.beginPath(); c.arc(0, -81, 17.5, Math.PI, 0); c.fill(); K.circ(c, 0, -76, 2.5, '#222'); K.circ(c, 9, -76, 2.5, '#222'); c.strokeStyle = '#7a2e1d'; c.lineWidth = 2; c.beginPath(); c.arc(4, -72, 6, 0.2, Math.PI - 0.3); c.stroke(); c.restore();
  }
  function senhora(c, x, y, k, d, t, anda) {      // a Clote: vestido cor de laranja, cabelo comprido e avental
    c.save(); c.translate(x, y); c.scale(k * d, k); const p = anda ? Math.sin(t * 11) * 8 : 0, b = Math.sin(t * 3) * 3; c.lineCap = 'round';
    c.fillStyle = '#7a3b1d'; c.beginPath(); c.ellipse(-4, -80, 22, 30, 0.08, 0, TAU); c.fill(); c.fillStyle = '#e9b893'; c.fillRect(-11 + p, -22, 8, 19); c.fillRect(4 - p, -22, 8, 19); K.caixa(c, -14 + p, -6, 15, 7, 3, '#6a4c93'); K.caixa(c, 2 - p, -6, 15, 7, 3, '#6a4c93');
    K.poli(c, [[-12, -68], [12, -68], [23, -17], [-23, -17]], '#e8825a'); K.poli(c, [[-8, -52], [9, -52], [14, -21], [-12, -21]], '#fff4e6'); K.emoji(c, '❤️', 1, -36, 12); c.strokeStyle = '#e9b893'; c.lineWidth = 7; c.beginPath(); c.moveTo(-12, -63); c.lineTo(-23 - p * 0.5, -42 + b); c.moveTo(12, -63); c.lineTo(23 + p * 0.5, -46 - b); c.stroke();
    K.circ(c, 2, -86, 17, '#f2c6a0'); c.fillStyle = '#8f4a26'; c.beginPath(); c.arc(1, -90, 18.5, Math.PI * 0.95, TAU * 1.01); c.quadraticCurveTo(8, -94, 2, -98); c.quadraticCurveTo(-8, -90, -17, -84); c.fill(); K.circ(c, -13, -102, 5, '#ffd166'); K.circ(c, -13, -102, 2, '#fff');
    if (Math.sin(t * 1.3) > 0.97) { c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -85); c.lineTo(3, -85); c.moveTo(8, -85); c.lineTo(14, -85); c.stroke(); } else { K.circ(c, 0, -85, 2.6, '#222'); K.circ(c, 11, -85, 2.6, '#222'); } K.circ(c, -5, -79, 3, 'rgba(255,120,120,.45)'); K.circ(c, 15, -79, 3, 'rgba(255,120,120,.45)'); c.strokeStyle = '#b23a48'; c.lineWidth = 2.2; c.beginPath(); c.arc(6, -80, 5.5, 0.2, Math.PI - 0.2); c.stroke(); c.restore();
  }
  function bolinha(c, x, y, k, d, t, corre, boca) {      // uma bola de pelo com patas
    c.save(); c.translate(x, y); c.scale(k * d, k); const p = corre ? Math.sin(t * 22) * 6 : 0; c.strokeStyle = '#c98d55'; c.lineWidth = 8; c.lineCap = 'round'; [-13, -4, 6, 14].forEach(function (q, i) { c.beginPath(); c.moveTo(q, -10); c.lineTo(q + (i % 2 ? p : -p), -1); c.stroke(); });
    c.save(); c.translate(-23, -26); c.rotate(Math.sin(t * 13) * 0.5 - 0.5); K.circ(c, -5, -4, 9, '#f5cf9c'); K.circ(c, -10, -9, 7, '#fff1da'); c.restore(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; K.circ(c, Math.cos(a) * 17, -23 + Math.sin(a) * 13, 10, i % 2 ? '#f0bf86' : '#f5cf9c'); } K.circ(c, 0, -23, 18, '#f5cf9c');
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; K.circ(c, 17 + Math.cos(a) * 12, -38 + Math.sin(a) * 11, 7, '#f8dab0'); } K.circ(c, 17, -38, 14, '#f8dab0'); c.fillStyle = '#c98d55'; c.beginPath(); c.ellipse(5, -42, 6, 12, 0.4, 0, TAU); c.ellipse(28, -45, 5, 10, -0.5, 0, TAU); c.fill(); K.circ(c, 14, -41, 3, '#222'); K.circ(c, 24, -41, 3, '#222'); K.circ(c, 20, -34, 3.6, '#3b2314'); c.fillStyle = '#ff7096'; c.beginPath(); c.ellipse(20, -27, 3.5, 5, 0, 0, TAU); c.fill(); if (boca) K.circ(c, 29, -31, 7, '#c6f135', '#fff', 1.5); c.restore();
  }
  function coelho(c, x, y, k, d, t, nada) {
    c.save(); c.translate(x, y); c.scale(k * d, k); if (nada) c.rotate(Math.sin(t * 6) * 0.08); c.fillStyle = '#fff'; [[0, -0.35], [9, -0.1]].forEach(function (q) { c.save(); c.translate(6 + q[0], -30); c.rotate(q[1] + Math.sin(t * 4) * 0.06); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -15, 6, 18, 0, 0, TAU); c.fill(); c.fillStyle = '#ffc2d1'; c.beginPath(); c.ellipse(0, -14, 3, 12, 0, 0, TAU); c.fill(); c.restore(); });
    c.fillStyle = '#f4f4f8'; c.beginPath(); c.ellipse(-8, -6, 25, 15, 0, 0, TAU); c.fill(); K.circ(c, -33, -9, 7, '#fff'); if (nada) { c.strokeStyle = '#e2e2ec'; c.lineWidth = 7; c.lineCap = 'round'; const a = t * 9; c.beginPath(); c.moveTo(-2, 2); c.lineTo(-2 + Math.cos(a) * 15, 8 + Math.sin(a) * 9); c.moveTo(-24, 3); c.lineTo(-36, 6 + Math.sin(a * 1.4) * 8); c.stroke(); } K.circ(c, 12, -18, 16, '#fff'); c.strokeStyle = '#ff006e'; c.lineWidth = 4; c.beginPath(); c.moveTo(-3, -22); c.lineTo(26, -22); c.stroke(); K.circ(c, 11, -21, 6.5, '#a8ecff', '#ff006e', 2.5); K.circ(c, 23, -21, 6, '#a8ecff', '#ff006e', 2.5); K.circ(c, 12, -20, 2.4, '#222'); K.circ(c, 23, -20, 2.4, '#222'); K.circ(c, 19, -12, 2.6, '#ff8fab'); c.restore();
  }
  function ecra(x, h) { return { x: G.W / 2 + (x - cx) * u, y: chao - h * u + cy }; }

  /* ---------- desenhos ---------- */
  function ceu(c, W, H, noite, t) {
    const g = c.createLinearGradient(0, 0, 0, H * 0.8); g.addColorStop(0, ['#4fb8ff', '#58aef5', '#ff9e6d', '#141a45'][noite]); g.addColorStop(1, ['#dff5ff', '#ffeec7', '#ffe0a3', '#4b3f86'][noite]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (noite === 3) { for (let i = 0; i < 50; i++) K.circ(c, (i * 91.7) % W, (i * 47.3) % (H * 0.6), 1 + (i % 3) * 0.6, 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 2 + i)) + ')'); K.circ(c, W * 0.72, H * 0.24, 26, '#fff6cf'); } else { K.circ(c, W * 0.72, H * (0.22 + noite * 0.09), 28, '#fff0a8'); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.31 + t * 0.008) % 1.2 - 0.1) * W, H * (0.2 + (i % 3) * 0.06), 26, 0.8); }
  }
  function mundo(c, W, H, t) {
    const noite = feitas(), y0 = ecra(0, 0).y, k = u; ceu(c, W, H, noite, t);
    if (tem(7)) { ['#ff595e', '#ff9f1c', '#ffe066', '#8ac926', '#4cc9f0', '#b388ff'].forEach(function (cor, i) { c.strokeStyle = cor; c.globalAlpha = 0.55; c.lineWidth = 9 * k; c.beginPath(); c.arc(ecra(1500, 0).x, y0, (430 - i * 9) * k, Math.PI, 0); c.stroke(); c.globalAlpha = 1; }); }
    for (let i = 0; i < 12; i++) { const x = W / 2 + (i * 260 - 200 - cx) * k * 0.5 + W * 0.2; K.circ(c, x, y0 + 14, (74 + (i * 31) % 40) * k, noite === 3 ? '#2c5a4c' : '#8fd18a'); }
    c.fillStyle = noite === 3 ? '#2f7a4c' : '#6cc464'; c.fillRect(0, y0, W, H); c.fillStyle = noite === 3 ? '#256240' : '#5bb255'; for (let i = 0; i < 40; i++) { const q = ecra(i * 60, -14 - (i * 23) % 60); c.fillRect(q.x, q.y, 10 * k, 4 * k); }
    // o lago, à esquerda, com o coelho a nadar
    const L = ecra(140, -22); c.fillStyle = '#f0dfa0'; c.beginPath(); c.ellipse(L.x, L.y, 205 * k, 42 * k, 0, 0, TAU); c.fill(); c.fillStyle = '#45aee6'; c.beginPath(); c.ellipse(L.x, L.y, 188 * k, 34 * k, 0, 0, TAU); c.fill(); const nx = Math.sin(coelhoT * 0.7) * 110; c.save(); c.beginPath(); c.rect(0, 0, W, L.y + 8 * k); c.clip(); coelho(c, L.x + nx * k, L.y + 6 * k, k, Math.cos(coelhoT * 0.7) > 0 ? 1 : -1, t, true); c.restore(); if (tem(6)) for (let i = 0; i < 3; i++) K.emoji(c, '🦆', L.x + (((i * 90 + t * 12) % 280) - 140) * k, L.y + 16 * k, 24 * k);
    // o tronco e a casa
    const a = ecra(985, 0), topo = ecra(985, ANDAR); K.poli(c, [[a.x - 80 * k, a.y + 8], [a.x - 46 * k, a.y - 60 * k], [a.x - 50 * k, topo.y - 210 * k], [a.x + 50 * k, topo.y - 210 * k], [a.x + 46 * k, a.y - 60 * k], [a.x + 84 * k, a.y + 8]], '#8a5a36'); [[-300, 175, 95], [-185, 235, 110], [-40, 268, 125], [120, 250, 118], [255, 200, 100]].forEach(function (q) { K.circ(c, a.x + q[0] * k, topo.y - q[1] * k, q[2] * k, noite === 3 ? '#2b6b45' : '#4caf50'); K.circ(c, a.x + (q[0] - 20) * k, topo.y - (q[1] + 24) * k, q[2] * 0.6 * k, noite === 3 ? '#347a50' : '#67c265'); });
    const e = ecra(CASA0, ANDAR), l = (CASA1 - CASA0) * k; K.caixa(c, e.x, e.y - 172 * k, l, 174 * k, 8, noite > 1 ? '#f7d08a' : '#f3dcb0', '#8a5a36', 5 * k); c.fillStyle = 'rgba(138,90,54,.16)'; for (let i = 1; i < 7; i++) c.fillRect(e.x, e.y - i * 25 * k, l, 3 * k); K.poli(c, [[e.x - 34 * k, e.y - 168 * k], [e.x + l / 2, e.y - 262 * k], [e.x + l + 34 * k, e.y - 168 * k]], '#c1443c', '#8f2f2a', 4); K.letra(c, 'ISAAC E CLOTE', e.x + l / 2, e.y - 192 * k, 21 * k, '#fff3c9'); K.caixa(c, e.x - 26 * k, e.y - 2, l + 52 * k, 15 * k, 5, '#7a4b2a');
    [[985, 105]].forEach(function (q) { const p = ecra(q[0], ANDAR + q[1]); K.circ(c, p.x, p.y, 30 * k, noite === 3 ? '#26306b' : '#aee6ff', '#8a5a36', 6 * k); c.strokeStyle = '#8a5a36'; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(p.x - 28 * k, p.y); c.lineTo(p.x + 28 * k, p.y); c.moveTo(p.x, p.y - 28 * k); c.lineTo(p.x, p.y + 28 * k); c.stroke(); });
    const b = ecra(885, ANDAR); K.caixa(c, b.x - 48 * k, b.y - 30 * k, 96 * k, 24 * k, 6, '#fff', '#8a5a36', 3); K.caixa(c, b.x - 14 * k, b.y - 34 * k, 64 * k, 26 * k, 7, '#6a7fdb'); K.caixa(c, b.x - 46 * k, b.y - 40 * k, 28 * k, 14 * k, 6, '#fff', '#cbd5e1', 1.5); c.fillStyle = '#8a5a36'; c.fillRect(b.x - 52 * k, b.y - 52 * k, 7 * k, 52 * k); K.caixa(c, b.x - 48 * k, b.y - 112 * k, 96 * k, 18 * k, 5, '#6a7fdb', '#8a5a36', 3); c.fillStyle = '#8a5a36'; c.fillRect(b.x + 44 * k, b.y - 118 * k, 6 * k, 118 * k);
    const f = ecra(1160, ANDAR); K.caixa(c, f.x - 38 * k, f.y - 54 * k, 76 * k, 54 * k, 6, '#e2e8f0', '#64748b', 3); K.caixa(c, f.x - 26 * k, f.y - 36 * k, 52 * k, 26 * k, 5, '#334155'); K.circ(c, f.x, f.y - 23 * k, 8 * k, '#ff9f1c'); K.emoji(c, '🍳', f.x, f.y - 66 * k, 32 * k); K.caixa(c, f.x - 36 * k, f.y - 130 * k, 92 * k, 8 * k, 3, '#8a5a36'); ['🫙', '🧂', '🍯'].forEach(function (q, i) { K.emoji(c, q, f.x + (-20 + i * 30) * k, f.y - 143 * k, 24 * k); });
    // a escada
    const s0 = ecra(ESCADA, 0), s1 = ecra(ESCADA, ANDAR); c.strokeStyle = '#b07a45'; c.lineWidth = 7 * k; c.beginPath(); [-20, 20].forEach(function (q) { c.moveTo(s0.x + q * k, s0.y); c.lineTo(s0.x + q * k, s1.y - 26 * k); }); c.stroke(); c.lineWidth = 5 * k; c.beginPath(); for (let h = 14; h < ANDAR + 20; h += 22) { c.moveTo(s0.x - 20 * k, s0.y - h * k); c.lineTo(s0.x + 20 * k, s0.y - h * k); } c.stroke();
    // as prendas de cada dia
    if (tem(0)) for (let i = 0; i < 15; i++) K.poli(c, [[e.x + i * l / 15, e.y - 170 * k], [e.x + (i + 0.9) * l / 15, e.y - 170 * k], [e.x + (i + 0.45) * l / 15, e.y - 150 * k]], K.CONF[i % K.CONF.length]); if (tem(1)) for (let i = 0; i < 16; i++) { const x = e.x + (i + 0.5) * l / 16; K.circ(c, x, e.y + 20 * k + Math.sin(i) * 4, 5 * k, Math.sin(t * 5 + i * 2) > 0 ? '#ffe066' : '#ff9f1c'); }
    if (tem(2)) { const p = ecra(CASA1, ANDAR), q = ecra(CASA1 + 232, 0); c.strokeStyle = '#ef476f'; c.lineWidth = 20 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y - 4); c.stroke(); c.strokeStyle = '#ffd166'; c.lineWidth = 8 * k; c.stroke(); }
    if (tem(3)) { const p = ecra(1585, 0); K.caixa(c, p.x - 34 * k, p.y - 46 * k, 68 * k, 46 * k, 4, '#4cc9f0', '#1d3557', 3); K.poli(c, [[p.x - 44 * k, p.y - 44 * k], [p.x, p.y - 80 * k], [p.x + 44 * k, p.y - 44 * k]], '#e63946'); c.fillStyle = '#22304a'; c.beginPath(); c.arc(p.x, p.y - 14 * k, 15 * k, Math.PI, 0); c.lineTo(p.x + 15 * k, p.y); c.lineTo(p.x - 15 * k, p.y); c.fill(); K.letra(c, 'BOLINHA', p.x, p.y - 54 * k, 11 * k); }
    if (tem(4)) { const p = ecra(1235, ANDAR); K.emoji(c, '🔭', p.x, p.y - 26 * k, 46 * k); } if (tem(5)) { const p = ecra(1850, 260); K.emoji(c, '🪁', p.x + Math.sin(t) * 20, p.y + Math.sin(t * 1.6) * 10, 54 * k); }
    [540, 1420, 1900, 2060].forEach(function (x, i) { const p = ecra(x, 0); K.emoji(c, ['🌻', '🌷', '🌳', '🌲'][i], p.x, p.y - (i > 1 ? 50 : 22) * k, (i > 1 ? 120 : 48) * k); }); const z = ecra(1720, 0); K.caixa(c, z.x - 30 * k, z.y - 20 * k, 60 * k, 20 * k, 5, '#c68642', '#7a4b2a', 3); K.circ(c, z.x - 13 * k, z.y - 24 * k, 9 * k, '#c6f135', '#fff', 2); K.circ(c, z.x + 10 * k, z.y - 25 * k, 9 * k, '#ff595e', '#fff', 2);
    // onde há coisas para fazer
    const px = proxima(); SITIOS.forEach(function (q) { const p = ecra(q.x, q.n * ANDAR + 128), sim = q === px; if (tarefas[q.id]) K.emoji(c, '✅', p.x, p.y, 26 * k); else if (sim) { K.circ(c, p.x, p.y + Math.sin(t * 5) * 5, 24 * k, '#fff', '#ffbe0b', 4); K.emoji(c, q.ic, p.x, p.y + Math.sin(t * 5) * 5, 28 * k); } });
    const pc = ecra(clote.x, clote.h), pb = ecra(cao.x, cao.h), pe = ecra(eu.x, eu.h); senhora(c, pc.x, pc.y, k, clote.d, t, clote.anda || clote.sobe); bolinha(c, pb.x, pb.y - Math.abs(Math.sin(cao.salto * 8)) * (cao.salto ? 26 : 0) * k, k, cao.d, t, cao.anda || cao.sobe); menino(c, pe.x, pe.y, k, eu.d, eu.sobe ? t * 12 : eu.anda, eu.desliza); K.zona('mimo', pb.x - 38 * k, pb.y - 66 * k, 76 * k, 74 * k);
  }
  function medidor(c, x, y, w, zona, meia) { K.caixa(c, x - w / 2, y, w, 30, 15, '#ef476f', '#fff', 4); K.caixa(c, x - w / 2 + w * (zona - meia * 1.8), y + 3, w * meia * 3.6, 24, 6, '#ffd166'); K.caixa(c, x - w / 2 + w * (zona - meia), y + 3, w * meia * 2, 24, 6, '#22c55e'); }
  function seta(c, x, y, w, v) { const q = x - w / 2 + w * v; K.poli(c, [[q - 13, y - 22], [q + 13, y - 22], [q, y + 4]], '#fff', '#1f2937', 3); }
  function titulo(c, W, sa, txt) { K.caixa(c, sa.l + 10, sa.t + 12, Math.min(W - 150, 270), 44, 14, 'rgba(15,23,42,.66)'); K.letra(c, txt, sa.l + 24, sa.t + 35, 21, '#fff', Math.min(W - 180, 240), 'left'); }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), R = clamp(Math.min(W, H) * 0.115, 42, 62), by = H - sa.b - R - 16; u = clamp(Math.min(W, H) / 420, 0.75, 1.7); chao = H * (W > H ? 0.78 : 0.72);
    if (fase === 'casa' || fase === 'dorme' || fase === 'prenda') {
      mundo(c, W, H, t); K.pinta(c);
      if (fase === 'dorme') { c.fillStyle = 'rgba(8,10,40,' + clamp(ft / 1.5, 0, 0.8) + ')'; c.fillRect(0, 0, W, H); K.emoji(c, '🌙', W * 0.5, H * 0.24, 90 * u); for (let i = 0; i < 30; i++) K.circ(c, (i * 83) % W, (i * 57) % (H * 0.5), 1.6, 'rgba(255,255,255,.8)'); const y = H * 0.66; K.caixa(c, W / 2 - 170 * u, y - 8 * u, 340 * u, 70 * u, 20, '#6a7fdb', '#fff', 4); [['m', -120], ['r', -42], ['b', 38], ['c', 118]].forEach(function (q, i) { const x = W / 2 + q[1] * u; c.save(); c.beginPath(); c.rect(0, 0, W, y + 6 * u); c.clip(); if (q[0] === 'm') menino(c, x, y + 46 * u, u, 1, 0); if (q[0] === 'r') senhora(c, x, y + 54 * u, u, 1, 0); if (q[0] === 'b') bolinha(c, x - 10 * u, y + 20 * u, u, 1, 0); if (q[0] === 'c') coelho(c, x, y + 12 * u, u, 1, 0); c.restore(); K.letra(c, 'z', x + 16 * u, y - (60 + ((t * 24 + i * 20) % 50)) * u, 20 * u, '#cdd7ff'); }); K.letra(c, 'BOA NOITE, FAMÍLIA!', W / 2, H * 0.42, 30, '#fff', W - 30); return; }
      if (fase === 'prenda') { c.fillStyle = 'rgba(255,240,190,.55)'; c.fillRect(0, 0, W, H); K.pinta(c); K.emoji(c, ft < 0.9 ? '🎁' : m.p[0], W / 2 + (ft < 0.9 ? Math.sin(t * 40) * 6 : 0), H * 0.42, Math.min(W, H) * 0.34); K.letra(c, ft < 0.9 ? 'UMA PRENDA!' : m.p[1] + '!', W / 2, H * 0.64, 32, '#ffd166', W - 30); if (ft > 1.2) K.botao(c, 'accao', W / 2, H * 0.8, 44, '👍', { brilha: true }); return; }
      titulo(c, W, sa, '☀️ DIA ' + D.dia); ['bola', 'nadar', 'comer'].forEach(function (q, i) { const x = sa.l + 34 + i * 48, y = sa.t + 82; K.circ(c, x, y, 20, tarefas[q] ? '#95d5b2' : 'rgba(255,255,255,.85)', '#fff', 3); K.emoji(c, ['🎾', '🐰', '🍳'][i], x, y, 23); if (tarefas[q]) K.emoji(c, '✅', x + 14, y + 13, 17); });
      const p = proxima(), dx = p ? (p.n !== eu.n ? ESCADA : p.x) - eu.x : 0; if (Math.abs(dx) > 70) { const x = W / 2, y = sa.t + (W > H ? 40 : 132), s = Math.sign(dx); K.poli(c, [[x + s * 34, y], [x - s * 6, y - 22], [x - s * 6, y - 9], [x - s * 32, y - 9], [x - s * 32, y + 9], [x - s * 6, y + 9], [x - s * 6, y + 22]], '#ffbe0b', '#fff', 4); }
      K.botao(c, 'esq', sa.l + R + 14, by, R, '⬅️'); K.botao(c, 'dir', sa.l + R * 3.3 + 14, by, R, '➡️'); const q = perto(); if (q) K.botao(c, 'accao', W - sa.r - R - 14, by, R * 1.05, q.ic, { brilha: true, cor: '#ffd166', nome: q.nome });
      if (!eu.sobe && Math.abs(eu.x - ESCADA) < 48) K.botao(c, 'escada', W - sa.r - R - 14, by, R * 1.05, eu.n ? '⬇️' : '⬆️', { brilha: true, cor: '#c6f135' }); if (tem(2) && eu.n && !eu.sobe && eu.x > CASA1 - 60) K.botao(c, 'escorrega', W - sa.r - R - 14, by, R * 1.05, '🛝', { brilha: true, cor: '#ff9ebb' }); return;
    }
    if (fase === 'bola') {
      ceu(c, W, H, Math.min(2, feitas()), t); c.fillStyle = '#6cc464'; c.fillRect(0, chao, W, H); for (let i = 0; i < 8; i++) K.emoji(c, i % 2 ? '🌼' : '🌿', W * (i + 0.5) / 8, chao + 16 + (i % 3) * 10, 20); menino(c, W * 0.12, chao, u, 1, 0, m.voo > 0 && m.voo < 0.4); senhora(c, W * 0.93 - 10, chao, u * 0.9, -1, t);
      const v = m.voo, x = W * m.cao, cor = v > 0; bolinha(c, x, chao - (m.salto || 0) * 70 * u * Math.sin((m.salto || 0) * Math.PI), u * 1.1, v > 1.5 ? -1 : 1, t, cor, v >= 1 && m.boa || v > 1.5); if (v > 0 && v < 1) { const f = campo(m.p); K.circ(c, lerp(W * 0.17, f.x, v), chao - 60 * u - Math.sin(v * Math.PI) * 150 * u, 11 * u, '#c6f135', '#fff', 2); } else if (v >= 1 && v <= 1.5 && !m.boa) K.circ(c, campo(m.p).x, chao - 8 * u, 11 * u, '#c6f135', '#fff', 2);
      K.pinta(c); titulo(c, W, sa, '🎾 ' + m.ok + ' / ' + m.quer); const w = Math.min(W * 0.8, 420), my = H * (W > H ? 0.3 : 0.27); medidor(c, W / 2, my, w, m.zona, m.meia); seta(c, W / 2, my, w, v ? m.p : agulha()); K.botao(c, 'atira', W / 2, by, R * 1.15, '🎾', { brilha: !v, apagado: !!v, cor: '#c6f135' }); K.botao(c, 'sair', sa.l + 40, by + R * 0.4, 28, '↩️'); return;
    }
    if (fase === 'nadar') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fd3f7'); g.addColorStop(1, '#1b7fc4'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#7ccf74'; c.fillRect(0, 0, W, H * 0.15); for (let i = 0; i < 7; i++) K.emoji(c, i % 2 ? '🌳' : '🌷', ((i / 6 - m.dist * 0.6) % 1.2 + 1.2) % 1.2 * W - W * 0.1, H * 0.12, i % 2 ? 60 : 30); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 22; i++) { const x = ((i * 0.137 - m.dist) % 1.1 + 1.1) % 1.1 * W, y = H * (0.2 + (i * 0.061) % 0.75); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 7, x + 24, y); c.stroke(); } K.zona('nado', 0, H * 0.15, W, H * 0.85);
      m.coisas.forEach(function (q) { const x = q.x * W, y = H * (0.24 + 0.62 * q.y); if (q.t === 'tronco') { K.caixa(c, x - 34 * u, y - 15 * u, 68 * u, 30 * u, 14 * u, '#8a5a36', '#5f3b1c', 3); K.circ(c, x + 24 * u, y, 11 * u, '#d9a86c', '#5f3b1c', 2); } else K.emoji(c, q.t === 'pato' ? '🦆' : '🥕', x, y + Math.sin(t * 4 + q.y * 9) * 4, (q.t === 'pato' ? 50 : 40) * u); }); if (!(m.inv > 0 && Math.floor(t * 14) % 2)) coelho(c, W * 0.25, H * (0.24 + 0.62 * m.y) + 10 * u, u * 1.25, 1, t, true);
      K.pinta(c); titulo(c, W, sa, '🥕 ' + m.ok + ' / ' + m.quer); if (m.dist < 0.8) K.emoji(c, '👆', W * 0.25 + 50, H * (0.55 + 0.14 * Math.sin(t * 4)), 46); K.botao(c, 'sair', sa.l + 40, H - sa.b - 42, 28, '↩️'); return;
    }
    // a cozinha e a mesa
    c.fillStyle = '#f6dfb2'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(138,90,54,.14)'; for (let i = 0; i < 14; i++) c.fillRect(0, i * H / 14, W, 4); c.fillStyle = '#a9714b'; c.fillRect(0, H * 0.58, W, H); c.fillStyle = '#c68642'; c.fillRect(0, H * 0.58, W, 14);
    if (fase === 'mesa') { const y = H * 0.56, l = Math.min(W, 640); menino(c, W / 2 - l * 0.36, y + 24 * u, u * 1.15, 1, 0); senhora(c, W / 2 - l * 0.13, y + 24 * u, u * 1.15, 1, t); bolinha(c, W / 2 + l * 0.12, y + 6 * u, u * 1.25, 1, t); coelho(c, W / 2 + l * 0.36, y - 2 * u, u * 1.25, -1, t); K.caixa(c, W / 2 - l * 0.48, y, l * 0.96, 30 * u, 10, '#fff', '#e63946', 4); c.fillStyle = '#8a5a36'; c.fillRect(W / 2 - l * 0.4, y + 30 * u, 14 * u, 110 * u); c.fillRect(W / 2 + l * 0.4 - 14 * u, y + 30 * u, 14 * u, 110 * u); for (let i = 0; i < 4; i++) { const x = W / 2 + l * (-0.36 + i * 0.24); if (ft < 3.4) K.emoji(c, m.r.ic, x + 20 * u, y - 10 * u, (44 - ft * 7) * u); K.emoji(c, '❤️', x, y - (110 + (t * 40 + i * 25) % 60) * u, 24 * u); } K.letra(c, 'BOM APETITE, FAMÍLIA!', W / 2, H * 0.2, 32, '#ffd166', W - 30); K.pinta(c); return; }
    const px = W / 2 + (m.treme ? Math.sin(t * 60) * 7 : 0), py = H * (W > H ? 0.5 : 0.45), pr = Math.min(W * 0.24, H * 0.17); senhora(c, W / 2 - pr * 1.75, H * 0.58, u, 1, t); bolinha(c, W / 2 + pr * 1.8, H * 0.58, u, -1, t); if (m.passo === 2) for (let i = 0; i < 5; i++) K.emoji(c, '🔥', px + (i - 2) * pr * 0.36, py + pr * 0.86 + Math.sin(t * 9 + i) * 3, pr * 0.42); K.caixa(c, px - pr, py - pr * 0.35, pr * 2, pr * 1.05, pr * 0.3, '#64748b', '#334155', 5); c.fillStyle = '#94a3b8'; c.beginPath(); c.ellipse(px, py - pr * 0.32, pr, pr * 0.3, 0, 0, TAU); c.fill(); c.fillStyle = ['#e07a3f', '#e63946', '#f4d58d', '#ff8fab', '#7b4b2a'][RECEITAS.indexOf(m.r)]; c.beginPath(); c.ellipse(px, py - pr * 0.32, pr * 0.87, pr * 0.23, 0, 0, TAU); c.fill();
    const vo = (m.volta || 0) + t * 0.3; for (let i = 0; i < m.i; i++) K.emoji(c, m.r.p[i], px + Math.cos(vo + i * 1.57) * pr * 0.5, py - pr * 0.35 + Math.sin(vo + i * 1.57) * pr * 0.12, pr * 0.3); if (m.passo) for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; c.globalAlpha = (1 - k) * 0.6; K.circ(c, px + Math.sin(i * 4 + t) * pr * 0.4, py - pr * (0.5 + k), 8 + k * 14, '#fff'); c.globalAlpha = 1; }
    K.pinta(c); titulo(c, W, sa, m.r.ic + ' ' + m.r.nome); const ve = m.t < m.esconde, ry = sa.t + (W > H ? 84 : 104), rs = Math.min(56, W * 0.14);
    if (m.passo === 0) {
      m.r.p.forEach(function (e, i) { const x = W / 2 + (i - 1.5) * rs * 1.25; K.caixa(c, x - rs / 2, ry - rs / 2, rs, rs, 12, i < m.i ? '#95d5b2' : '#fff', i === m.i ? '#ffbe0b' : '#8a5a36', i === m.i ? 5 : 2); if (ve || i < m.i) K.emoji(c, e, x, ry, rs * 0.62); else K.letra(c, '?', x, ry, rs * 0.6, '#8a5a36'); }); if (!ve) K.botao(c, 'ver', W / 2 + rs * 3.1, ry, 24, '👀');
      const cs = W > H ? 8 : 4, s = Math.min((W - 130 * (W > H)) / cs - 10, (H * 0.36 - sa.b) / (8 / cs) - 12, 92), y0 = H * (W > H ? 0.8 : 0.71); m.cartas.forEach(function (e, i) { if (!e) return; const x = W / 2 + (i % cs - (cs - 1) / 2) * (s + 10), y = y0 + Math.floor(i / cs) * (s + 10); K.caixa(c, x - s / 2, y - s / 2, s, s, 16, '#fffaf0', '#8a5a36', 3); K.emoji(c, e, x, y, s * 0.6); K.zona('c' + i, x - s / 2, y - s / 2, s, s); });
    } else if (m.passo === 1) { K.emoji(c, '🥄', px + Math.cos(vo) * pr * 0.5, py - pr * 0.75, pr * 0.8); K.letra(c, 'MEXE! ' + m.mexe + ' / 12', W / 2, ry, 30, '#ffd166', W - 30); K.botao(c, 'mexe', W / 2, H * 0.8, R * 1.2, '🥄', { brilha: true, cor: '#ffd166' }); }
    else { const w = Math.min(W * 0.8, 420); medidor(c, W / 2, ry, w, m.zona, m.meia); seta(c, W / 2, ry, w, agulha()); K.letra(c, '🔥 ' + m.lume + ' / 3', W / 2, ry + 52, 24); K.botao(c, 'lume', W / 2, H * 0.8, R * 1.2, '🔥', { brilha: true, cor: '#ff9f1c' }); }
    K.botao(c, 'sair', W - sa.r - 40, H - sa.b - 40, 28, '↩️');
  };
  S.api = function () { return { fase: fase, D: D, eu: eu, cao: cao, clote: clote, tarefas: tarefas, m: m, ft: ft, proxima: proxima(), agulha: m && m.vel ? agulha() : 0, ESCADA: ESCADA, abre: abre, novoDia: novoDia, perto: perto() }; };
  G.scenes.casaarvore = S;
})();
