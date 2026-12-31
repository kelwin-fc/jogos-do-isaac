/* O CAÇADOR E AS POÇÕES (o Isaac por voz, 2026-12-31): "nós somos um caçador e há monstros e nós estamos a dizer
   como é que nós vamos fazer as poções. E a última tem que brilhar se nós chamamos o monstro a dispará-lo."
   E "ela vai ajudar-nos": a avó Olga, que sabe as receitas, e a Clote, que atira cestos com mais frascos.

   Cada monstro tem duas partes:
   1. A CABANA: três poções. A 1.ª é da receita da avó (vê-se e depois esconde-se), a 2.ª inventamos nós
      (o primeiro ingrediente manda no que acontece ao monstro) e a 3.ª tem de ficar a brilhar.
   2. O BOSQUE: toca-se onde a poção deve cair. A 1.ª deixa-o lento, a 2.ª pára-o, e ele esconde-se.
      Depois agita-se a última até brilhar, chama-se o monstro e atira-se enquanto brilha: fica nosso amigo.
   Ninguém se magoa e nunca se perde: sem frascos vem um cesto, com lama limpamo-nos. */
(function () {
  const S = {}; window.G = window.G || {}; G.scenes = G.scenes || {}; G.scenes.pocoes = S;
  const K = G.kit('pocoes', { atira: 'fire', mexe: 'fire', salta: 'jump', agita: 'horn', chama: 'chama' }, { atira: 2, mexe: 0, salta: 0, agita: 1, chama: 3 });
  const clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, esc = K.esc, TAU = K.TAU, HP = Math.PI / 2, GUARDA = 'isaac-pocoes';

  // os ingredientes; o efeito é o que faz a poção inventada quando este entra primeiro
  const ING = [
    { e: '🍄', nome: 'cogumelo', cor: '#e4572e', ef: 'saltos', diz: 'fica aos saltinhos no mesmo sítio' },
    { e: '🌿', nome: 'folha verde', cor: '#4caf50', ef: 'sono', diz: 'fica cheio de sono' },
    { e: '🫐', nome: 'mirtilo', cor: '#4361ee', ef: 'azul', diz: 'fica todo azul' },
    { e: '🍯', nome: 'mel', cor: '#f4a300', ef: 'cola', diz: 'fica colado ao chão' },
    { e: '🌶️', nome: 'malagueta', cor: '#d00000', ef: 'fumo', diz: 'deita fumo pelas orelhas' },
    { e: '🌸', nome: 'flor', cor: '#ff70a6', ef: 'flores', diz: 'espirra flores' },
    { e: '🧊', nome: 'gelo', cor: '#7fd8ff', ef: 'gelo', diz: 'fica geladinho' },
    { e: '🪶', nome: 'pena', cor: '#b08968', ef: 'cocegas', diz: 'ri-se com cócegas' }
  ];
  const MONSTROS = [
    { id: 'peludo', nome: 'O PELUDO', cor: '#5aa845', k: 1, mov: ['anda'], v: 120, ceu: ['#6fc3f0', '#e3f6e6'], monte: '#8fc48a', chao: '#6cae4f', copa: '#3f8f3f', oi: 'Vive no bosque e rouba as nossas cestas!' },
    { id: 'olhudo', nome: 'O TRÊS OLHOS', cor: '#8a55c9', k: 0.95, mov: ['salta'], v: 170, ceu: ['#7e78b8', '#f0cfe0'], monte: '#8c86a8', chao: '#6f8a4a', copa: '#4f7a4a', oi: 'Vive no pântano e salta muito!' },
    { id: 'pedrao', nome: 'O PEDRÃO', cor: '#8d8478', k: 1.12, mov: ['toca'], v: 190, ceu: ['#f2b87a', '#ffe9c4'], monte: '#c79a6b', chao: '#b08a5c', copa: '#7a8f3e', oi: 'É de pedra e esconde-se debaixo da terra!' },
    { id: 'gelado', nome: 'O GELADO', cor: '#dcebf5', k: 1.15, mov: ['corre'], v: 430, ceu: ['#8fb9dc', '#f2f8fc'], monte: '#c3d6e6', chao: '#eaf2f7', copa: '#4d7f73', neve: true, oi: 'Desliza na neve muito depressa!' },
    { id: 'morcegao', nome: 'O ASAS GRANDES', cor: '#c9503c', k: 0.92, mov: ['voa'], v: 210, ceu: ['#5b2c3f', '#f08a4b'], monte: '#6e4040', chao: '#7a5a48', copa: '#8a5a2e', oi: 'Este voa! Aponta para o ar!' },
    { id: 'rei', nome: 'O REI MONSTRÃO', cor: '#3f6fb5', k: 1.45, mov: ['anda', 'salta', 'corre', 'toca'], v: 200, ceu: ['#101a3d', '#46518c'], monte: '#2b3564', chao: '#3f5a4a', copa: '#27503f', noite: true, oi: 'O rei faz tudo o que os outros fazem!' }
  ];
  const CACADOR = { alt: 128, forte: 0.3, pele: '#f0c09a', cabelo: '#6b4226', corte: 'menino', iris: '#5b3a21', humor: 'feliz', camisola: '#4f7942', camisolaB: '#38572f', calca: '#6b4f35', sapato: '#3c2a1e', bota: true, cab: 1.12,
    cabeca: function (c) { K.poli(c, [[-15, -8], [13, -9], [9, -20], [1, -26], [-9, -19]], '#3f6b36'); c.fillStyle = '#31552a'; c.beginPath(); c.ellipse(0, -8, 17, 3.4, -0.04, 0, TAU); c.fill(); c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(-9, -24, 2.6, 9, -0.5, 0, TAU); c.fill(); },
    costas: function (c) { K.caixa(c, -27, -110, 17, 33, 6, '#8a5a34', '#5e3c22', 1.5); K.circ(c, -22, -113, 4, '#e4572e'); K.circ(c, -14, -113, 4, '#4361ee'); } };
  const OLGA = G.avoOlga = { alt: 126, forte: 0.35, pele: '#f0c6a6', cabelo: '#d8d3cd', corte: 'curto', iris: '#4b6b4a', humor: 'feliz', camisola: '#8e6bb0', camisolaB: '#6d4f8c', saia: '#5a4a86', sapato: '#3b2b3a',
    peito: function (c) { K.poli(c, [[-5, -108], [9, -108], [12, -78], [-7, -78]], '#fff4e6'); },
    cabeca: function (c) { K.circ(c, -9, -13, 6.5, '#d8d3cd', '#b9b3ac', 1); c.strokeStyle = '#7a4b2a'; c.lineWidth = 1; c.beginPath(); c.arc(2.8, -0.6, 3.6, 0, TAU); c.moveTo(11, -0.6); c.arc(8, -0.6, 3, 0, TAU); c.stroke(); } };
  const CLOTE = { alt: 138, forte: 0.25, pele: '#f2c6a0', cabelo: '#8f4a26', corte: 'comprido', iris: '#6b4a2a', humor: 'feliz', camisola: '#e8825a', camisolaB: '#c4663f', saia: '#e8825a', sapato: '#6a4c93' };

  let D, fase, n, M, tempo, ft, poc, qp, passo, falta, erros, agulha, sentido, acertos, verReceita, ferve, bolhas;
  let k, A, chao, eu, m, frascos, tiros, lamas, cesto, brilho, aceso, poca, amigoT, dicaT, atirou, cam, tremor;

  function dif() { return Math.min(11, n + (D.volta || 0) * 3); }
  function guarda() { K.guarda(GUARDA, D); }

  S.enter = function () {
    const g = K.le(GUARDA, {}) || {}; D = { n: clamp(g.n || 0, 0, MONSTROS.length - 1), volta: g.volta || 0, amigos: g.amigos || 0 };
    K.reset(); tempo = 0; cam = 0; tremor = 0; mede(); cabana(D.n);
  };
  S.exit = function () { K.reset(); };
  function mede() { const W = G.W, H = G.H; k = Math.min(H / 430, W / 600); A = W / k; chao = W > H ? H * 0.7 : H * 0.64; }

  /* ---------- a cabana ---------- */
  function cabana(i) {
    n = i; M = MONSTROS[i]; fase = 'cabana'; ft = 0; bolhas = []; const d = dif();
    poc = [{ ing: [], cor: '#4caf50', fr: 0 }, { ing: [], cor: '#ff70a6', fr: 0 }, { ing: [], cor: '#ffd60a', fr: 0 }];
    poc[0].rec = receita(3 + (d >= 3 ? 1 : 0) + (d >= 7 ? 1 : 0)); poc[2].rec = receita(4 + (d >= 4 ? 1 : 0) + (d >= 8 ? 1 : 0)); qp = -1; proxima();
    K.banner('🧪 ' + M.nome, 2600); K.diz((D.amigos || D.volta ? '' : 'Olá, caçador! Sou a avó Olga. ') + 'Hoje vamos procurar ' + M.nome.toLowerCase() + '. ' + M.oi, true);
  }
  function receita(q) { const r = []; while (r.length < q) { const i = Math.floor(rnd(0, ING.length)); if (r[r.length - 1] !== i) r.push(i); } return r; }
  function proxima() {
    qp++; erros = 0; acertos = 0; ferve = 0; agulha = 0; sentido = 1;
    if (qp > 2) { fase = 'pronto'; ft = 0; K.sfx('tada'); K.chuva(40); K.diz('As três poções estão prontas! Vamos ao bosque!', true); return; }
    passo = 'junta'; falta = qp === 1 ? 4 : poc[qp].rec.length; verReceita = qp === 1 ? 0 : 2.6 + falta * 0.8 - dif() * 0.12;
    if (qp === 1) { K.banner('💡 INVENTA TU!', 2200); if (ft > 0) K.diz('Esta inventas tu! Diz-me o que pomos lá dentro. O primeiro é o mais importante!', true); }
    else if (qp === 2) { K.banner('✨ A POÇÃO QUE BRILHA', 2200); K.diz('Agora a última! Esta tem de brilhar. Decora a receita!', true); }
  }
  function deita(i) {
    const p = poc[qp], g = ING[i];
    if (qp !== 1 && p.rec[p.ing.length] !== i) {
      erros++; K.sfx('atchim'); tremor = 0.3; fumarada('#6b7280'); if (erros % 3 === 0) { verReceita = 2.4; K.diz('Eu mostro outra vez!', true); } else K.diz('Ups! Não era ' + g.nome + '!', true); return;
    }
    p.ing.push(i); p.cor = mistura(p.ing); K.sfx('gulp'); fumarada(g.cor); K.diz(g.nome, true);
    if (p.ing.length >= falta) {
      passo = 'mexe'; ferve = 1; agulha = 0;
      if (qp === 1) K.diz('Boa ideia! Com esta poção, o monstro ' + ING[p.ing[0]].diz + '! Agora mexe!', true); else K.diz('Muito bem! Agora mexe quando o ponteiro estiver no verde!', true);
    }
  }
  function mistura(l) { const s = [0, 0, 0]; l.forEach(function (i, j) { const q = parseInt(ING[i].cor.slice(1), 16), w = j ? 1 : 2; s[0] += (q >> 16) * w; s[1] += ((q >> 8) & 255) * w; s[2] += (q & 255) * w; }); return '#' + s.map(function (v) { return ('0' + Math.round(v / (l.length + 1)).toString(16)).slice(-2); }).join(''); }
  function fumarada(cor) { const p = sitio(); K.explode(p.x, p.y - 20 * p.s, 16, [cor, '#fff'], 200); }
  function alvoMexe() { return { c: Math.sin(acertos * 2.4 + qp) * 0.62, l: qp === 2 ? 0.17 - dif() * 0.005 : 0.22 - dif() * 0.006 }; }
  function mexe() {
    const a = alvoMexe(); if (Math.abs(agulha - a.c) > a.l) { erros++; K.sfx('boing'); tremor = 0.25; K.banner('Quase! Espera pelo verde', 900); return; }
    acertos++; K.sfx(qp === 2 ? 'magia' : 'splash'); fumarada(qp === 2 ? '#ffe45e' : poc[qp].cor);
    if (acertos >= 3) { const p = poc[qp]; p.fr = Math.max(3, 5 - Math.floor(erros / 2)); passo = 'feita'; ferve = 0; ft = 0; K.sfx('tada'); if (qp === 2) K.diz('Uau! Está a brilhar!', true); }
  }
  function atualizaCabana(dt) {
    if (passo === 'junta') {
      if (verReceita > 0) verReceita -= dt;
      else if (qp !== 1 && (K.tocou('olga') || K.tecla('r'))) { verReceita = 2.2; erros += 0.5; K.diz('Está aqui a receita!', true); }
      for (let i = 0; i < ING.length; i++) if (K.tocou('ing' + i) || K.tecla(String(i + 1))) { if (verReceita > 0) verReceita = Math.min(verReceita, 0); deita(i); break; }
    } else if (passo === 'mexe') {
      agulha += sentido * dt * (1.15 + dif() * 0.07 + (qp === 2 ? 0.35 : 0)); if (agulha > 1) { agulha = 1; sentido = -1; } if (agulha < -1) { agulha = -1; sentido = 1; }
      if (K.tocou('mexe')) mexe();
    } else if (ft > 1.5) proxima();
  }

  /* ---------- o bosque ---------- */
  function bosque() {
    fase = 'bosque'; ft = 0; mede(); frascos = poc.map(function (p) { return p.fr; }); tiros = []; lamas = []; cesto = null; brilho = 0; aceso = false; poca = null; amigoT = 9; dicaT = 0; atirou = 0;
    eu = { x: A * 0.18, y: 0, vy: 0, v: 0, dir: 1, f: 0, lama: 0, tiro: 0, inv: 0 };
    const d = dif(); m = { x: A * 0.8, y: 0, vy: 0, st: 0, inv: 0, falta: 3 + Math.floor(d / 3), alvo: A * 0.7, para: 1, cd: 2.5, mov: M.mov[0], movT: 6, ef: null, efT: 0, lento: 0, dir: -1, esc: 0, fund: 0, av: 0, f: 0, feliz: 0 };
    K.banner('🏹 ' + M.nome, 2000); K.sfx('roar'); K.diz('Lá está ele! Toca onde queres que a poção caia!', true);
  }
  function mw() { return M.k * 52; }
  function centro() { return { x: m.x, y: m.y - M.k * 62 }; }
  function visivel() { return m.esc < 0.4 && m.fund < 0.5; }
  function atira(tx, ty) {
    if (eu.tiro > 0 || eu.lama > 0 || m.st > 2) return;
    if (m.st === 2 && !(aceso && m.fora)) { K.banner(aceso ? '📣 Primeiro chama o monstro!' : '✨ Primeiro agita até brilhar!', 1100); eu.tiro = 0.3; return; }
    if (frascos[m.st] <= 0) { K.banner('🧺 Apanha o cesto da Clote!', 1200); eu.tiro = 0.4; return; }
    const x0 = eu.x + 18 * eu.dir, y0 = eu.y - 105, T = clamp(0.42 + Math.abs(tx - x0) / 1500, 0.42, 0.95), g = 1300;
    eu.dir = tx >= eu.x ? 1 : -1; tiros.push({ x: x0, y: y0, vx: (tx - x0) / T, vy: (ty - y0) / T - g * T / 2, g: g, a: 0, q: m.st }); frascos[m.st]--; eu.tiro = 0.5; atirou++; K.sfx('whoosh');
  }
  function acerta(b) {
    const cor = poc[b.q].cor, p = centro(); rebenta(p.x, p.y, cor, 26); m.pisca = 0.3;
    if (b.q !== m.st) return;
    if (m.inv > 0) { K.sfx('ping'); if (m.inv > 0.5) K.banner('Espera que a poção acabe!', 800); return; }
    m.falta--; m.inv = 1.7; m.para = 0; m.alvo = m.x > A * 0.68 ? rnd(A * 0.44, A * 0.58) : rnd(A * 0.78, A - 50);
    if (m.st === 0) { m.lento = 4.5; K.sfx('poof'); if (m.falta > 0) K.diz('Boa pontaria! Ficou mais lento!'); }
    else if (m.st === 1) { m.ef = ING[poc[1].ing[0]].ef; m.efT = 2.4; m.inv = 2.7; K.sfx(m.ef === 'cocegas' ? 'giggle' : m.ef === 'flores' ? 'atchim' : 'magia'); K.diz('Olha, ele ' + ING[poc[1].ing[0]].diz + '!', true); }
    if (m.falta > 0) { if (m.st === 2) { K.sfx('magia'); K.diz('Mais uma a brilhar!', true); } return; }
    if (m.st === 0) { m.st = 1; m.falta = 2 + Math.floor(dif() / 3); K.banner('🧪 AGORA A TUA POÇÃO!', 1700); K.diz('Agora a poção que tu inventaste!', true); }
    else if (m.st === 1) { m.st = 2; m.falta = M.id === 'rei' ? 3 : dif() >= 3 ? 2 : 1; m.fora = false; K.banner('🌳 ELE ESCONDEU-SE!', 2000); K.diz('Escondeu-se! Agita a última poção até ela brilhar!', true); lamas = []; escolheEsconde(); }
    else { m.st = 3; m.feliz = 0; ft = 0; fase = 'amigo'; m.y = 0; m.fund = 0; m.esc = 0; lamas = []; tiros = []; D.amigos++; const ult = n === MONSTROS.length - 1; if (ult) { D.n = 0; D.volta++; } else D.n = n + 1; guarda(); G.addStars(5); K.sfx('tada'); K.chuva(70); K.banner('💛 FICOU NOSSO AMIGO!', 2600); K.diz(ult ? 'Conseguimos! O rei dos monstros é nosso amigo! Hoje há festa!' : 'A poção brilhante funcionou! ' + M.nome.toLowerCase() + ' é nosso amigo!', true); }
  }
  function escolheEsconde() { m.casa = esconde()[Math.floor(rnd(0, 3))]; }
  function esconde() { return [A * 0.5, A * 0.7, A * 0.9]; }
  function rebenta(x, y, cor, q) { const s = ecra(x, y); K.explode(s.x, s.y, q, [cor, '#fff', cor], 230); }
  function ecra(x, y) { return { x: x * k, y: chao + y * k }; }

  function atualizaBosque(dt) {
    const e = K.eixo('mov'), nor = eu.lama <= 0;
    eu.lama = Math.max(0, eu.lama - dt); eu.tiro = Math.max(0, eu.tiro - dt); eu.inv = Math.max(0, eu.inv - dt);
    const agita = m.st === 2 && !m.fora && nor && K.segura('agita');
    const quer = nor && !agita && Math.abs(e.x) > 0.2 ? e.x * 270 : 0; eu.v = lerp(eu.v, quer, Math.min(1, dt * 10)); eu.x = clamp(eu.x + eu.v * dt, 34, A * 0.62); eu.f += Math.abs(eu.v) * dt * 0.036;
    if (quer) eu.dir = Math.sign(quer); else if (m.st < 2 || m.fora) eu.dir = m.x > eu.x ? 1 : -1;
    if (nor && eu.y >= 0 && (K.tocou('salta') || e.y < -0.7)) { eu.vy = -620; eu.y = -1; K.sfx('hop'); }
    if (eu.y < 0) { eu.vy += 1700 * dt; eu.y = Math.min(0, eu.y + eu.vy * dt); if (eu.y === 0) eu.vy = 0; }
    // atirar: tocar no sítio, ou o botão (que aponta para onde ele está agora)
    for (const t of K.taps) if (t.y < chao + 30) { atira(t.x / k, Math.min(-6, (t.y - chao) / k)); break; }
    if (K.tocou('atira')) { const p = visivel() ? centro() : { x: m.x, y: -20 }; atira(p.x, p.y); }
    // a última poção: agitar até brilhar e chamar
    if (m.st === 2) {
      if (agita) { brilho = Math.min(1, brilho + dt * 0.62); if (Math.random() < dt * 14) { K.sfx('ping'); const s = ecra(eu.x + 20 * eu.dir, eu.y - 100); K.explode(s.x, s.y, 3, ['#ffe45e', '#fff'], 120); } if (brilho >= 1 && !aceso) { aceso = true; K.sfx('magia'); K.banner('✨ ESTÁ A BRILHAR! CHAMA-O!', 1600); K.diz('Está a brilhar! Chama o monstro!', true); } }
      else brilho = Math.max(0, brilho - dt / (m.fora ? 10.5 - dif() * 0.3 : 14));
      if (aceso && brilho <= 0.02) { aceso = false; if (m.fora) { m.fora = false; escolheEsconde(); K.sfx('uuu'); K.diz('A luz apagou-se e ele fugiu! Agita outra vez!', true); } }
      if (K.tocou('chama') && nor) { if (!aceso) K.banner('✨ Primeiro agita até brilhar!', 1100); else if (!m.fora) { m.fora = true; m.para = 0.5; m.cd = 2.2; m.alvo = A * 0.6; K.sfx('horn'); K.sfx('roar'); K.banner('📣 ' + M.nome + ', ANDA CÁ!', 1400); K.diz('Ele vem aí! Atira agora!', true); } }
    }
    moveMonstro(dt);
    // as poções no ar
    for (let i = tiros.length - 1; i >= 0; i--) {
      const b = tiros[i]; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 11; const p = centro();
      if (visivel() && Math.hypot((b.x - p.x) / (mw() * 0.95), (b.y - p.y) / (M.k * 66)) < 1) { tiros.splice(i, 1); acerta(b); if (fase !== 'bosque') return; }
      else if (b.y > 0) { tiros.splice(i, 1); K.sfx('splash'); rebenta(b.x, 0, poc[b.q].cor, 14); poca = { x: b.x, t: 1.6, cor: poc[b.q].cor }; }
    }
    if (poca && (poca.t -= dt) <= 0) poca = null;
    // a lama
    for (let i = lamas.length - 1; i >= 0; i--) {
      const b = lamas[i]; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (eu.inv <= 0 && Math.abs(b.x - eu.x) < 24 && b.y > eu.y - 118 && b.y < eu.y + 4) { lamas.splice(i, 1); eu.lama = 1.1; eu.inv = 2.6; if (frascos[m.st] > 1) frascos[m.st]--; tremor = 0.3; K.sfx('melt'); rebenta(b.x, b.y, '#7a5230', 18); K.diz('Ai, que lama!'); }
      else if (b.y > 0) { rebenta(b.x, 0, '#7a5230', 8); lamas.splice(i, 1); }
    }
    // sem frascos, a Clote atira um cesto
    if (!cesto && frascos[m.st] <= 0 && !tiros.length) { cesto = { x: clamp(eu.x + (Math.random() < 0.5 ? -1 : 1) * rnd(130, 220), 50, A * 0.58), y: -430, t: 0 }; K.diz('Segura! Vai um cesto com mais frascos!', true); }
    if (cesto) { cesto.t += dt; cesto.y = Math.min(0, cesto.y + 170 * dt); if (Math.abs(cesto.x - eu.x) < 46 && cesto.y > eu.y - 110) { frascos[m.st] += 3; cesto = null; K.sfx('star'); K.banner('🧪 +3', 900); } }
    // os amigos de antes gritam e o monstro pára a olhar
    if (D.amigos > 0 && m.st < 2 && (amigoT -= dt) <= 0) { amigoT = rnd(13, 18); m.para = Math.max(m.para, 1.7); atirou = 0; K.sfx('bicho'); K.banner('👋 O amigo distraiu-o!', 1100); m.olha = 1.7; }
    if (m.olha > 0) m.olha -= dt;
    if ((dicaT += dt) > 12) { dicaT = 0; if (m.st === 2 && !aceso) K.diz('Segura no botão das estrelas para agitar!'); else if (M.mov[0] === 'voa') K.diz('Ele voa! Aponta para cima!'); else K.diz('Espera que ele pare e atira!'); }
  }
  function moveMonstro(dt) {
    const d = dif(); m.pisca = Math.max(0, (m.pisca || 0) - dt); m.inv = Math.max(0, m.inv - dt); m.lento = Math.max(0, m.lento - dt); m.f += dt * 6;
    if (m.efT > 0) { m.efT -= dt; if (m.ef === 'saltos') m.y = -Math.abs(Math.sin(m.efT * 7)) * 34; else if (m.mov !== 'voa') m.y = Math.min(0, m.y + 500 * dt); if (m.efT <= 0) { m.ef = null; m.vy = 0; m.cd = Math.max(m.cd, 1); } return; }
    if (m.st === 2 && !m.fora) {      // escondido atrás de um arbusto, só com os olhos de fora
      m.fund = 0; m.y = Math.min(0, m.y + 500 * dt); m.vy = 0; const l = m.casa - m.x; if (Math.abs(l) > 6) { m.dir = Math.sign(l); m.x += Math.sign(l) * Math.min(Math.abs(l), 420 * dt); } else m.esc = Math.min(1, m.esc + dt * 3); return;
    }
    m.esc = Math.max(0, m.esc - dt * 3);
    if (M.mov.length > 1 && (m.movT -= dt) <= 0 && m.y >= 0 && m.fund <= 0) { m.movT = rnd(5, 8); m.mov = esc(M.mov); }
    const vel = M.v * (1 + d * 0.03) * (m.lento > 0 ? 0.5 : 1) * (m.st === 2 ? 1.12 : 1), min = Math.max(A * 0.4, eu.x + 120 > A * 0.7 ? A * 0.4 : A * 0.42), max = A - 50;
    // antes de atirar lama levanta os braços e fica parado: é a boa altura
    m.cd -= dt * (m.lento > 0 ? 0.7 : 1);
    if (m.av > 0) { m.av -= dt; if (m.av <= 0) { const nl = 1 + (d >= 4 ? 1 : 0) + (d >= 8 ? 1 : 0); for (let i = 0; i < nl; i++) { const T = 1.05 + i * 0.22, x0 = m.x - 26, y0 = m.y - M.k * 95, tx = eu.x + (i ? rnd(-130, 130) : 0); lamas.push({ x: x0, y: y0, vx: (tx - x0) / T, vy: (-20 - y0) / T - 900 * T / 2, tx: tx }); } K.sfx('kick'); m.cd = rnd(2, 3.4) - d * 0.12; } return; }
    if (m.cd <= 0 && m.fund <= 0 && (m.y >= 0 || m.mov === 'voa')) { m.av = 0.85 - d * 0.025; K.sfx('bicho'); return; }
    if (m.para > 0) { m.para -= dt; if (m.mov !== 'voa') { m.y = Math.min(0, m.y + 600 * dt); } m.fund = Math.max(0, m.fund - dt * 3); return; }
    const l = m.alvo - m.x; if (Math.abs(l) < 12) { m.alvo = rnd(min, max); m.para = m.mov === 'corre' ? rnd(0.7, 1.1) : m.mov === 'toca' ? rnd(1.3, 1.9) : rnd(0.3, 0.6) - d * 0.015; if (m.mov === 'corre' && Math.abs(m.alvo - m.x) < 160) m.alvo = m.x > (min + max) / 2 ? min : max; return; }
    m.dir = Math.sign(l);
    if (m.mov === 'salta') { if (m.y >= 0 && m.vy >= 0) { m.vy = -430; m.y = -1; } m.vy += 1050 * dt; m.y = Math.min(0, m.y + m.vy * dt); if (m.y >= 0) m.vy = 0; }
    else if (m.mov === 'voa') m.y = lerp(m.y, -120 - Math.sin(tempo * 1.7) * 62, Math.min(1, dt * 3));
    else m.y = Math.min(0, m.y + 600 * dt);
    if (m.mov === 'toca') { m.fund = Math.min(1, m.fund + dt * 3); if (m.fund < 1) return; if (Math.random() < dt * 12) rebenta(m.x, 0, M.chao, 3); } else m.fund = Math.max(0, m.fund - dt * 3);
    m.x += Math.sign(l) * Math.min(Math.abs(l), vel * dt);
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; tremor = Math.max(0, tremor - dt); mede();
    if (fase === 'cabana') atualizaCabana(dt);
    else if (fase === 'pronto') { if (ft > 1 && (K.tocou('ir') || K.tocou('mexe')) || ft > 9) bosque(); }
    else if (fase === 'bosque') atualizaBosque(dt);
    else if (fase === 'amigo') { m.x = lerp(m.x, eu.x + 130, Math.min(1, dt * 1.2)); m.f += dt * 6; m.feliz += dt; eu.y = Math.min(0, eu.y + 400 * dt); eu.v = 0; if (Math.random() < dt * 5) K.part(m.x * k + rnd(-50, 50), chao - 120 * k, { vy: -60, d: 1.4, r: 20, txt: esc(['💛', '⭐', '🎉']) }); if (ft > 2 && (K.tocou('segue') || K.tocou('mexe')) || ft > 14) cabana(D.n); }
    K.acaba();
  };

  /* ---------- desenhos ---------- */
  function luz(c, x, y, r, rgb, a) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }
  function frasco(c, x, y, s, cor, a, bri) {
    if (bri > 0) luz(c, x, y, s * (2.4 + 0.3 * Math.sin(tempo * 12)) * (0.5 + bri), '255,226,90', 0.5 * bri);
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s / 20, s / 20);
    c.fillStyle = 'rgba(225,245,255,.75)'; c.beginPath(); c.moveTo(-5, -17); c.lineTo(5, -17); c.lineTo(5, -6); c.bezierCurveTo(19, 1, 15, 18, 0, 18); c.bezierCurveTo(-15, 18, -19, 1, -5, -6); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,90,110,.7)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = cor; c.beginPath(); c.moveTo(-12, 3); c.quadraticCurveTo(-5, 0, 0, 3); c.quadraticCurveTo(6, 6, 12, 3); c.bezierCurveTo(12, 14, 6, 16, 0, 16); c.bezierCurveTo(-6, 16, -12, 14, -12, 3); c.fill();
    K.circ(c, -4, 9, 1.8, 'rgba(255,255,255,.7)'); K.circ(c, 3, 7, 1.3, 'rgba(255,255,255,.7)'); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-8, 2, 1.8, 5, 0.5, 0, TAU); c.fill(); K.caixa(c, -6, -23, 12, 8, 2, '#a9744a', '#6f4a2c', 1); c.restore();
  }
  // o monstro: pés em (0,0), virado para o.dir; feliz muda a cara
  function pelo(c, rx, ry, q, w) { c.beginPath(); for (let i = 0; i <= q; i++) { const a = i / q * TAU, r = i % 2 ? 1 : 1 + w; const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); }
  function corpo(c, id) {
    if (id === 'olhudo') { c.beginPath(); c.moveTo(-46, 46); c.bezierCurveTo(-58, -10, -36, -56, 0, -56); c.bezierCurveTo(36, -56, 58, -10, 46, 46); c.quadraticCurveTo(34, 36, 23, 47); c.quadraticCurveTo(11, 37, 0, 47); c.quadraticCurveTo(-12, 37, -23, 47); c.quadraticCurveTo(-34, 36, -46, 46); c.closePath(); }
    else if (id === 'pedrao') { c.beginPath(); [[-50, 20], [-46, -22], [-24, -50], [10, -56], [38, -40], [52, -6], [46, 34], [18, 50], [-24, 48]].forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
    else if (id === 'morcegao') { c.beginPath(); c.moveTo(0, -48); c.bezierCurveTo(44, -48, 50, 6, 32, 34); c.quadraticCurveTo(0, 56, -32, 34); c.bezierCurveTo(-50, 6, -44, -48, 0, -48); c.closePath(); }
    else pelo(c, id === 'gelado' ? 46 : 48, id === 'gelado' ? 54 : 50, id === 'rei' ? 44 : 52, 0.1);
  }
  function desenhaMonstro(c, B, o) {
    const t = o.t || 0, id = B.id, cor = o.cor || B.cor, bra = o.bravo || 0, fel = !!o.feliz, an = Math.sin((o.f || 0)) * (o.anda ? 1 : 0.15), esc2 = K.tom(cor, 0.62), cla = K.tom(cor, 1.35);
    c.save(); c.scale((o.dir || 1) * B.k, B.k); c.lineCap = 'round'; c.lineJoin = 'round';
    if (id === 'morcegao') { [-1, 1].forEach(function (l) { const b = Math.sin(t * 9) * 0.45; c.save(); c.translate(l * 30, -72); c.scale(l, 1); c.rotate(-b); c.fillStyle = K.tom(cor, 0.55); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(34, -52, 88, -34); c.quadraticCurveTo(74, -12, 78, 12); c.quadraticCurveTo(60, 2, 48, 22); c.quadraticCurveTo(34, 6, 0, 22); c.closePath(); c.fill(); c.strokeStyle = K.tom(cor, 0.85); c.lineWidth = 3; c.beginPath(); c.moveTo(4, 2); c.lineTo(82, -32); c.moveTo(20, -8); c.lineTo(76, 10); c.moveTo(12, 2); c.lineTo(48, 20); c.stroke(); c.restore(); }); }
    if (id === 'rei') { c.fillStyle = '#9d1b32'; c.beginPath(); c.moveTo(-30, -98); c.lineTo(28, -98); c.quadraticCurveTo(44, -40, 56 + an * 4, -4); c.lineTo(-62 + an * 4, -4); c.quadraticCurveTo(-46, -46, -30, -98); c.fill(); }
    // pés e braço de trás
    if (id !== 'olhudo') [-1, 1].forEach(function (l) { c.fillStyle = esc2; c.beginPath(); c.ellipse(l * 20 + l * an * 7, -7 - Math.max(0, l * an) * 9, 17, 9, 0, 0, TAU); c.fill(); for (let i = -1; i < 2; i++) K.circ(c, l * 20 + l * an * 7 + 9 + i * 5 - 4, -3 - Math.max(0, l * an) * 9, 2.6, '#f4ead2'); });
    const braco = function (l) { const sobe = fel ? 1.15 + Math.sin(t * 8 + l) * 0.25 : bra ? 1.35 : 0.1 + an * 0.3 * l; c.save(); c.translate(l * 40, -70); c.rotate(-l * sobe); c.strokeStyle = K.tom(cor, l < 0 ? 0.68 : 0.88); c.lineWidth = id === 'pedrao' ? 21 : 16; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 22, 12, l * 24, 36); c.stroke(); for (let i = -1; i < 2; i++) { c.fillStyle = '#f4ead2'; c.beginPath(); c.moveTo(l * 24 + i * 6 - 2.6, 41); c.lineTo(l * 24 + i * 6 + 2.6, 41); c.lineTo(l * 24 + i * 7, 50); c.fill(); } c.restore(); };
    if (id !== 'morcegao') braco(-1);
    // chifres e orelhas, por trás da cabeça
    if (id === 'peludo' || id === 'gelado' || id === 'rei') [-1, 1].forEach(function (l) { c.fillStyle = '#efe0bf'; c.beginPath(); c.moveTo(l * 20, -100); c.quadraticCurveTo(l * 44, -112, l * 40, -134); c.quadraticCurveTo(l * 28, -118, l * 34 - l * 28, -108); c.closePath(); c.fill(); c.strokeStyle = 'rgba(120,90,50,.4)'; c.lineWidth = 1.4; c.stroke(); });
    if (id === 'morcegao') [-1, 1].forEach(function (l) { K.poli(c, [[l * 10, -100], [l * 36, -128], [l * 36, -88]], cor); K.poli(c, [[l * 18, -100], [l * 32, -116], [l * 32, -92]], '#f7a48b'); });
    if (id === 'olhudo') [-22, 22].forEach(function (x, i) { c.strokeStyle = cor; c.lineWidth = 7; c.beginPath(); c.moveTo(x * 0.7, -104); c.quadraticCurveTo(x, -124, x * 1.3 + Math.sin(t * 3 + i) * 4, -132); c.stroke(); K.circ(c, x * 1.3 + Math.sin(t * 3 + i) * 4, -134, 7, '#d6f36b'); });
    // o corpo, redondo e com luz de cima
    c.save(); c.translate(0, -58); corpo(c, id); const g = c.createRadialGradient(14, -26, 6, 0, 0, 70); g.addColorStop(0, cla); g.addColorStop(0.45, cor); g.addColorStop(1, esc2); c.fillStyle = g; c.fill(); c.save(); corpo(c, id); c.clip();
    if (id === 'pedrao') { c.strokeStyle = 'rgba(50,40,30,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-24, -50); c.lineTo(-14, -26); c.lineTo(-36, -4); c.moveTo(38, -40); c.lineTo(26, -20); c.moveTo(18, 50); c.lineTo(10, 34); c.lineTo(30, 22); c.stroke(); c.fillStyle = '#6f9440'; c.beginPath(); c.ellipse(-6, -56, 40, 11, 0.05, 0, TAU); c.fill(); }
    else if (id === 'olhudo') [[-26, 14, 7], [30, 22, 9], [-12, 32, 5], [32, -18, 5]].forEach(function (q) { K.circ(c, q[0], q[1], q[2], 'rgba(255,255,255,.16)'); });
    else if (id !== 'morcegao') { c.fillStyle = id === 'gelado' ? 'rgba(150,190,220,.4)' : 'rgba(255,255,235,.26)'; c.beginPath(); c.ellipse(4, 26, 27, 24, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i * 7) % 34, x = Math.cos(a) * r, y = Math.sin(a) * r * 1.05; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 3, y + 7); } c.stroke(); }
    else { c.fillStyle = 'rgba(255,214,170,.35)'; c.beginPath(); c.ellipse(3, 16, 22, 26, 0, 0, TAU); c.fill(); }
    c.restore();
    // a cara
    const olho = function (x, y, r) { K.circ(c, x, y, r, '#fffdf2', 'rgba(0,0,0,.25)', 1.4); if (o.sono) { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r + 0.8, Math.PI, TAU); c.fill(); } K.circ(c, x + r * 0.28, y + r * 0.1, r * 0.55, fel ? '#4a2c12' : '#a61b1b'); K.circ(c, x + r * 0.32, y + r * 0.1, r * 0.3, '#111'); K.circ(c, x + r * 0.5, y - r * 0.2, r * 0.18, '#fff'); if (!fel) { c.strokeStyle = K.tom(cor, 0.45); c.lineWidth = 4; const l = x < 6 ? 1 : -1; c.beginPath(); c.moveTo(x - l * r, y - r * 1.15); c.lineTo(x + l * r * 0.9, y - r * 0.55); c.stroke(); } };
    if (id === 'olhudo') { olho(-17, -22, 9); olho(6, -33, 11); olho(28, -20, 9); } else { olho(-7, -20, 11); olho(23, -20, 10); }
    const ab = fel ? 9 : bra ? 15 : 7; c.fillStyle = '#4a1420'; c.beginPath(); if (fel) { c.moveTo(-14, 0); c.quadraticCurveTo(8, 6, 30, 0); c.quadraticCurveTo(26, 8 + ab * 1.7, 8, 8 + ab * 1.7); c.quadraticCurveTo(-10, 8 + ab * 1.7, -14, 0); } else c.ellipse(8, 7, 21, ab, 0, 0, TAU); c.fill();
    c.fillStyle = '#ff8fa3'; c.beginPath(); c.ellipse(9, 7 + ab * 0.65, 10, ab * 0.35, 0, 0, TAU); c.fill(); c.fillStyle = '#fffbe8'; [-7, 3, 13, 22].forEach(function (x) { c.beginPath(); c.moveTo(x - 4, fel ? 2 : 8 - ab * 0.9); c.lineTo(x + 3, fel ? 2.4 : 8 - ab * 0.95); c.lineTo(x - 0.5, (fel ? 2 : 8 - ab * 0.9) + 7); c.fill(); });
    if (fel) { K.circ(c, -20, -4, 5, 'rgba(255,110,130,.45)'); K.circ(c, 35, -4, 4.4, 'rgba(255,110,130,.45)'); } c.restore();
    if (id !== 'morcegao') braco(1);
    if (id === 'rei') { K.poli(c, [[-24, -104], [-28, -134], [-13, -120], [0, -140], [13, -120], [28, -134], [24, -104]], '#ffd21f', '#b8860b', 2); K.circ(c, 0, -113, 4.5, '#e63946'); K.circ(c, -15, -111, 3, '#3a86ff'); K.circ(c, 15, -111, 3, '#3a86ff'); }
    c.restore();
  }
  const R = G.real, monstro = R && R.anima ? R.anima(desenhaMonstro, function (c, B, o) { return { l: 70 * B.k, r: 70 * B.k, t: 142 * B.k, b: 6, sombra: !o.ar }; }) : desenhaMonstro;

  /* a cabana */
  function sitio() { const W = G.W, H = G.H, dt = W > H, s = dt ? Math.min(H / 430, W / 760) : Math.min(W / 400, H / 700); return { x: W / 2, y: dt ? H * 0.5 : H * 0.44, s: s }; }
  function pintaCabana(c, W, H, t, sa) {
    const q = sitio(), s = q.s, dt = W > H, sol = dt ? H * 0.68 : H * 0.57;
    const g = c.createLinearGradient(0, 0, 0, sol); g.addColorStop(0, '#6b4528'); g.addColorStop(1, '#a87445'); c.fillStyle = g; c.fillRect(0, 0, W, sol);
    c.strokeStyle = 'rgba(50,28,12,.35)'; c.lineWidth = 2; c.beginPath(); for (let y = 34 * s; y < sol; y += 34 * s) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    const g2 = c.createLinearGradient(0, sol, 0, H); g2.addColorStop(0, '#8a5a34'); g2.addColorStop(1, '#5c3a20'); c.fillStyle = g2; c.fillRect(0, sol, W, H - sol);
    if (R && R.real && G.cenaReal) {      // tábuas de verdade na parede e no chão
      const pa = G.cenaReal.soalho('#8a5a34'), l = 460 * s, a = l / 2; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); for (let y = 0; y < H; y += a) for (let x = 0; x < W; x += l) c.drawImage(pa, x, y, l + 1, a + 1);
      const so = c.createLinearGradient(0, 0, 0, sol); so.addColorStop(0, 'rgba(20,8,0,.62)'); so.addColorStop(1, 'rgba(20,8,0,.3)'); G.cenaReal.cheio(c, 0, 0, W, sol, so); G.cenaReal.cheio(c, 0, sol, W, 7 * s, 'rgba(30,14,4,.8)'); c.restore();
    }
    // a janela, com o monstro de hoje a espreitar lá fora
    const jx = dt ? W * 0.8 : W * 0.82, jy = (dt ? H * 0.31 : H * 0.27), jr = 46 * s; c.save(); K.rr(c, jx - jr, jy - jr, jr * 2, jr * 2, 10); c.fillStyle = M.ceu[1]; c.fill(); c.clip(); c.fillStyle = M.chao; c.fillRect(jx - jr, jy + jr * 0.55, jr * 2, jr); c.save(); c.translate(jx, jy + jr * (0.95 + 0.12 * Math.sin(t * 1.5))); c.scale(s * 0.62 / M.k, s * 0.62 / M.k); desenhaMonstro(c, M, { t: t, dir: -1 }); c.restore(); c.restore(); c.strokeStyle = '#b07a48'; c.lineWidth = 7 * s; K.rr(c, jx - jr, jy - jr, jr * 2, jr * 2, 10); c.stroke(); c.lineWidth = 3 * s; c.beginPath(); c.moveTo(jx, jy - jr); c.lineTo(jx, jy - jr * 0.55); c.stroke();
    // a prateleira com as poções já feitas
    const px = dt ? W * 0.17 : W * 0.2, py = dt ? H * 0.36 : H * 0.29; K.caixa(c, px - 74 * s, py, 148 * s, 9 * s, 3, '#b07a48'); for (let i = 0; i < 3; i++) { if (poc[i].fr) frasco(c, px + (i - 1) * 46 * s, py - 19 * s, 20 * s, i === 2 ? '#ffe45e' : poc[i].cor, 0, i === 2 ? 0.8 : 0); else { c.globalAlpha = 0.3; frasco(c, px + (i - 1) * 46 * s, py - 19 * s, 20 * s, '#7a6a5a', 0, 0); c.globalAlpha = 1; } }
    // a avó Olga e o caçador ao lado do caldeirão
    const ry = sol + 18 * s, pes = function (dx, d, est, pose) { c.save(); c.translate(q.x + dx * s, ry); c.scale(d * s * 1.12, s * 1.12); G.humano(c, pose, est); c.restore(); };
    const mx = passo === 'mexe' && fase === 'cabana' ? Math.sin(t * 6) * 0.25 : 0; pes(-122, 1, OLGA, { bA: 0.45 + mx, eA: 0.25, bB: 1.2, eB: 0.5, t: t }); pes(122, -1, CACADOR, { bA: 0.55 + Math.sin(t * 2) * 0.08, eA: 0.5, bB: 1.5, eB: 0.3, t: t });
    // o caldeirão
    const cx = q.x, cy = sol - 20 * s, cor = fase === 'cabana' && poc[qp] && poc[qp].ing.length ? poc[qp].cor : '#7fb8c9', bri = fase === 'cabana' && qp === 2 ? acertos / 3 : 0;
    luz(c, cx, sol + 30 * s, 120 * s, '255,140,40', 0.4 + 0.06 * Math.sin(t * 17)); for (let i = -2; i < 3; i++) { const h = (26 + 9 * Math.sin(t * 11 + i * 2)) * s; c.fillStyle = i % 2 ? '#ffb703' : '#fb5607'; c.beginPath(); c.moveTo(cx + i * 15 * s - 9 * s, sol + 42 * s); c.quadraticCurveTo(cx + i * 15 * s - 6 * s, sol + 42 * s - h * 0.6, cx + i * 15 * s, sol + 42 * s - h); c.quadraticCurveTo(cx + i * 15 * s + 7 * s, sol + 42 * s - h * 0.5, cx + i * 15 * s + 9 * s, sol + 42 * s); c.fill(); }
    if (bri) luz(c, cx, cy - 30 * s, (90 + bri * 120) * s, '255,226,90', 0.3 + bri * 0.5);
    const gc = c.createLinearGradient(cx - 62 * s, 0, cx + 62 * s, 0); gc.addColorStop(0, '#20242b'); gc.addColorStop(0.35, '#5b6472'); gc.addColorStop(1, '#15181d'); c.fillStyle = gc; c.beginPath(); c.moveTo(cx - 56 * s, cy - 26 * s); c.bezierCurveTo(cx - 86 * s, cy + 50 * s, cx + 86 * s, cy + 50 * s, cx + 56 * s, cy - 26 * s); c.closePath(); c.fill();
    c.fillStyle = '#3a414d'; c.beginPath(); c.ellipse(cx, cy - 26 * s, 62 * s, 15 * s, 0, 0, TAU); c.fill(); c.fillStyle = cor; c.beginPath(); c.ellipse(cx, cy - 26 * s, 53 * s, 11 * s, 0, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) { const u = (t * (0.5 + i * 0.07) + i * 0.37) % 1; c.globalAlpha = 1 - u; K.circ(c, cx + Math.sin(i * 2.4) * 40 * s, cy - (26 + u * 34) * s, (3 + i % 3 * 2) * s, K.tom(cor, 1.4)); } c.globalAlpha = 1;
    if (passo === 'mexe' && fase === 'cabana') { const a = t * 5; c.strokeStyle = '#9b6a3f'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + Math.cos(a) * 28 * s, cy - 24 * s + Math.sin(a) * 6 * s); c.lineTo(cx - 48 * s + Math.cos(a) * 12 * s, cy - 86 * s); c.stroke(); }
    if (G.real && G.real.antesDoPainel) { /* o resto é painel */ K.pinta(c); }
    const topo = sa.t + (dt ? 14 : 66), pw = Math.min(W - (dt ? 300 : 24), 420), pcx = W / 2;
    if (fase === 'pronto') { K.letra(c, 'AS POÇÕES ESTÃO PRONTAS!', W / 2, topo + 30, 26, '#ffe45e', W - 40); const r = clamp(Math.min(W, H) * 0.13, 44, 64); K.botao(c, 'ir', W / 2, H - sa.b - r - 22, r, '🌲', { brilha: true, cor: '#95d5b2', nome: 'AO BOSQUE!' }); return; }
    // o pergaminho com a receita
    const p = poc[qp], mostra = verReceita > 0, nq = falta, cs = Math.min(46, (pw - 40) / nq); K.caixa(c, pcx - pw / 2, topo, pw, 82, 14, '#f4e3bd', '#a47a45', 3);
    const tit = ['A RECEITA DA AVÓ OLGA', 'INVENTA A TUA POÇÃO!', 'A ÚLTIMA: TEM DE BRILHAR'][qp]; c.font = 'bold 15px "Trebuchet MS",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#6b4423'; c.fillText(tit, pcx, topo + 16);
    for (let i = 0; i < nq; i++) { const x = pcx + (i - (nq - 1) / 2) * cs, y = topo + 51, posto = i < p.ing.length, prox = i === p.ing.length && passo === 'junta'; K.caixa(c, x - cs * 0.44, y - cs * 0.44, cs * 0.88, cs * 0.88, 9, posto ? '#c9efb8' : prox ? '#fff3bf' : '#e6cf9c', prox ? '#ff9f1c' : '#c19a5b', prox ? 3 : 1.5); if (posto) K.emoji(c, ING[p.ing[i]].e, x, y + 1, cs * 0.6); else if (mostra && qp !== 1) K.emoji(c, ING[p.rec[i]].e, x, y + 1, cs * 0.6); else { c.fillStyle = '#a47a45'; c.font = 'bold ' + cs * 0.5 + 'px "Trebuchet MS",sans-serif'; c.fillText('?', x, y + 2); } }
    if (passo === 'junta') {
      if (qp !== 1 && !mostra) K.botao(c, 'olga', dt ? sa.l + 46 : 42, dt ? H * 0.56 : topo + 122, 27, '👵', { cor: '#d8c4ef', nome: 'RECEITA' });
      const cols = dt ? 8 : 4, cel = Math.min((W - sa.l - sa.r - 24) / cols, dt ? H * 0.2 : H * 0.12, 92), lin = 8 / cols, y0 = H - sa.b - cel * (lin - 0.5) - 14;
      ING.forEach(function (g, i) { const x = W / 2 + (i % cols - (cols - 1) / 2) * cel, y = y0 + Math.floor(i / cols) * cel, r = cel * 0.44; K.caixa(c, x - r, y - r + 4, r * 2, r * 2, 14, 'rgba(0,0,0,.3)'); K.caixa(c, x - r, y - r, r * 2, r * 2, 14, '#fff6df', g.cor, 3); K.emoji(c, g.e, x, y + 1, r * 1.15); K.zona('ing' + i, x - r, y - r, r * 2, r * 2); });
    } else if (passo === 'mexe') {
      const a = alvoMexe(), bw = Math.min(W - 60, 380), by = H - sa.b - (dt ? 118 : 170), r = clamp(Math.min(W, H) * 0.11, 38, 54); K.caixa(c, W / 2 - bw / 2 - 6, by - 19, bw + 12, 38, 19, '#2b1a0e', '#f4e3bd', 3); K.caixa(c, W / 2 + (a.c - a.l) * bw / 2, by - 13, a.l * bw, 26, 12, qp === 2 ? '#ffe45e' : '#52c41a'); K.caixa(c, W / 2 + agulha * bw / 2 - 4, by - 21, 8, 42, 4, '#fff', '#e63946', 2);
      for (let i = 0; i < 3; i++) K.emoji(c, i < acertos ? '⭐' : '⚪', W / 2 + (i - 1) * 30, by - 38, 20); K.botao(c, 'mexe', W / 2, H - sa.b - r - 14, r, qp === 2 ? '✨' : '🥄', { brilha: Math.abs(agulha - a.c) < a.l, cor: '#ffd166' });
    } else { frasco(c, W / 2, H * (dt ? 0.8 : 0.78), 46, qp === 2 ? '#ffe45e' : p.cor, Math.sin(t * 5) * 0.12, qp === 2 ? 1 : 0); K.letra(c, '× ' + p.fr, W / 2 + 62, H * (dt ? 0.8 : 0.78), 30); }
  }

  /* o bosque */
  function arvore(c, x, y, s, cor, q) {
    c.fillStyle = M.neve ? '#6e5847' : '#6b4a2f'; c.beginPath(); c.moveTo(x - 9 * s, y); c.quadraticCurveTo(x - 4 * s, y - 50 * s, x - 6 * s, y - 100 * s); c.lineTo(x + 6 * s, y - 100 * s); c.quadraticCurveTo(x + 4 * s, y - 50 * s, x + 11 * s, y); c.fill();
    const l = q % 2 ? [[-26, -104, 28], [26, -100, 27], [0, -134, 34], [-6, -100, 26]] : [[-20, -112, 26], [22, -112, 29], [2, -142, 28], [4, -108, 24]]; c.fillStyle = cor; c.beginPath(); l.forEach(function (p) { c.moveTo(x + (p[0] + p[2]) * s, y + p[1] * s); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, TAU); }); c.fill();
    if (M.neve) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x + 1 * s, y - 158 * s, 22 * s, 9 * s, 0, 0, TAU); c.ellipse(x - 28 * s, y - 126 * s, 14 * s, 6 * s, -0.4, 0, TAU); c.ellipse(x + 30 * s, y - 124 * s, 14 * s, 6 * s, 0.4, 0, TAU); c.fill(); }
  }
  function arbusto(c, x, y, s, cor) { c.fillStyle = cor; c.beginPath(); [[-40, -20, 26], [40, -20, 26], [-14, -38, 32], [20, -36, 30], [0, -16, 30]].forEach(function (p) { c.moveTo(x + (p[0] + p[2]) * s, y + p[1] * s); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, TAU); }); c.fill(); }
  function pintaBosque(c, W, H, t, sa) {
    const g = c.createLinearGradient(0, 0, 0, chao); g.addColorStop(0, M.ceu[0]); g.addColorStop(1, M.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, chao);
    if (M.noite) { for (let i = 0; i < 40; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); K.circ(c, (i * 137.5) % W, (i * 61.8) % (chao * 0.6), 1 + i % 3 * 0.6, '#ffe45e'); } c.globalAlpha = 1; K.circ(c, W * 0.82, H * 0.17, 28, '#fff3c4'); }
    c.fillStyle = M.monte; c.beginPath(); c.moveTo(0, chao); for (let i = 0; i <= 12; i++) c.lineTo(i / 12 * W, chao - (70 + 44 * Math.sin(i * 1.3 + n * 2) + 22 * Math.sin(i * 2.9)) * k); c.lineTo(W, chao); c.fill();
    if (M.noite) { const x = W * 0.6, y = chao - 70 * k; c.fillStyle = '#1b2348'; c.fillRect(x - 50 * k, y - 60 * k, 100 * k, 100 * k); [-58, 42].forEach(function (d) { c.fillRect(x + d * k, y - 92 * k, 18 * k, 130 * k); K.poli(c, [[x + (d - 5) * k, y - 92 * k], [x + (d + 9) * k, y - 126 * k], [x + (d + 23) * k, y - 92 * k]], '#6b2447'); }); [-20, 14].forEach(function (d) { K.caixa(c, x + d * k, y - 36 * k, 12 * k, 18 * k, 5, '#ffd166'); }); }
    for (let i = 0; i < 9; i++) arvore(c, ((i * 0.127 + 0.03) * 1.06 % 1.06) * W, chao - 4 * k, (0.72 + (i * 37 % 5) * 0.06) * k, K.tom(M.copa, 0.86), i);
    const gc = c.createLinearGradient(0, chao, 0, H); gc.addColorStop(0, M.chao); gc.addColorStop(1, K.tom(M.chao, 0.6)); c.fillStyle = gc; c.fillRect(0, chao - 5 * k, W, H - chao + 5 * k);
    if (!M.neve) for (let i = 0; i < 26; i++) { const x = (i * 97.3) % W, y = chao + 6 + (i * 53.7) % Math.max(20, H - chao); c.strokeStyle = K.tom(M.chao, 0.78); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 6, y - 8); c.moveTo(x, y); c.lineTo(x, y - 10); c.moveTo(x + 4, y); c.lineTo(x + 7, y - 7); c.stroke(); }
    // os amigos que já fizemos ficam atrás de nós
    const am = Math.min(D.amigos - (fase === 'amigo' ? 1 : 0), 5); for (let i = 0; i < am; i++) { const B = MONSTROS[(i + (D.volta ? n + 1 : 0)) % 6]; if (B === M) continue; c.save(); c.translate((26 + i * 34) * k, chao - (8 - i * 1.5) * k); c.scale(k * 0.36 / B.k, k * 0.36 / B.k); monstro(c, B, { t: t + i, f: t * 5 + i, feliz: true, dir: 1 }); c.restore(); }
    const casas = esconde();
    if (fase === 'bosque' && m.st >= 2) { /* o monstro escondido fica por trás dos arbustos */ if (m.esc > 0.3) poeMonstro(c, t); }
    casas.forEach(function (x, i) { arbusto(c, x * k, chao + 3 * k, k * 0.92, K.tom(M.copa, 1.06 - i * 0.05)); });
    if (fase === 'bosque' && m.st === 2 && m.esc > 0.8) { const x = m.casa * k, y = chao - 34 * k; if (Math.sin(t * 1.9) > -0.85) [-9, 9].forEach(function (d) { K.circ(c, x + d * k, y, 6 * k, '#fffbe0'); K.circ(c, x + d * k + Math.sin(t) * 2 * k, y, 3 * k, '#111'); }); }
    if (poca) { c.globalAlpha = clamp(poca.t, 0, 1); c.fillStyle = poca.cor; c.beginPath(); c.ellipse(poca.x * k, chao + 4 * k, 30 * k, 7 * k, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    lamas.forEach(function (b) { c.globalAlpha = 0.4; c.fillStyle = '#3b2412'; c.beginPath(); c.ellipse(b.tx * k, chao + 4 * k, 24 * k, 6 * k, 0, 0, TAU); c.fill(); c.globalAlpha = 1; });
    if (!(fase === 'bosque' && m.st >= 2 && m.esc > 0.3)) poeMonstro(c, t);
    // o caçador
    const x = eu.x * k, y = chao + eu.y * k, andar = Math.abs(eu.v) > 25, agi = fase === 'bosque' && m.st === 2 && !m.fora && K.segura('agita');
    let po = eu.y < 0 ? { chao: false, pa: -0.6, da: 0.9, pb: 0.3, db: 0.8, bA: 0.2, eA: 0.4, bB: 2.4, eB: 0.4 } : andar ? G.humano.passo(eu.f, 0.9) : { bA: 0.7, eA: 0.7, bB: 1.6, eB: 0.3 };
    if (eu.tiro > 0.25) { po.bA = -0.9 + (0.5 - eu.tiro) * 5; po.eA = 0.1; } if (agi) { po.bA = -0.4 + Math.sin(t * 26) * 0.35; po.eA = 0.5; } if (fase === 'amigo') { po = { bA: -1 + Math.sin(t * 8) * 0.2, eA: 0.2, bB: -1.1, eB: 0.2 }; } po.t = t;
    if (!(R && R.real)) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, chao + 3 * k, 26 * k, 6 * k, 0, 0, TAU); c.fill(); }
    const q = fase === 'bosque' ? Math.min(m.st, 2) : 2, bri = q === 2 ? (fase === 'amigo' ? 1 : brilho) : 0;
    c.save(); c.translate(x, y); c.scale(k * eu.dir, k); G.humano(c, po, Object.assign({}, CACADOR, { mao: eu.tiro > 0.2 || fase !== 'bosque' || frascos[q] <= 0 ? null : function (cc) { frasco(cc, 5, -5, 12, q === 2 ? lerpCor(bri) : poc[q].cor, 0.2, bri); }, humor: eu.lama > 0 ? 'neutro' : 'feliz' })); c.restore();
    if (eu.lama > 0) [[-8, -118, 8], [9, -100, 10], [-6, -78, 11], [8, -50, 8], [3, -128, 6]].forEach(function (p) { K.circ(c, x + p[0] * k, y + p[1] * k, p[2] * k, '#7a5230'); });
    if (bri > 0.05) luz(c, x + 26 * eu.dir * k, y - 85 * k, 80 * k * (0.5 + bri), '255,226,90', 0.26 * bri);
    if (cesto) { const cx = cesto.x * k, cy = chao + cesto.y * k; if (cesto.y < 0) { c.fillStyle = '#ff9f1c'; c.beginPath(); c.arc(cx, cy - 62 * k, 32 * k, Math.PI, TAU); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 32 * k, cy - 62 * k); c.lineTo(cx, cy - 22 * k); c.lineTo(cx + 32 * k, cy - 62 * k); c.stroke(); } K.caixa(c, cx - 20 * k, cy - 24 * k, 40 * k, 24 * k, 6, '#b5793f', '#7a4d24', 2); [-10, 0, 10].forEach(function (d) { frasco(c, cx + d * k, cy - 28 * k, 9 * k, poc[Math.min(2, m.st)].cor, 0, 0); }); if (cesto.y >= 0) K.emoji(c, '👇', cx, cy - (62 + 6 * Math.sin(t * 6)) * k, 24); }
    tiros.forEach(function (b) { frasco(c, b.x * k, chao + b.y * k, 15 * k, b.q === 2 ? '#ffe45e' : poc[b.q].cor, b.a, b.q === 2 ? 1 : 0); });
    lamas.forEach(function (b) { K.circ(c, b.x * k, chao + b.y * k, 13 * k, '#7a5230'); K.circ(c, b.x * k - 4 * k, chao + b.y * k - 4 * k, 4 * k, '#a77b50'); });
    K.pinta(c); painel(c, W, H, t, sa);
  }
  function lerpCor(b) { return b > 0.99 ? '#ffe45e' : K.tom('#c9a21f', 0.7 + b * 0.7); }
  function poeMonstro(c, t) {
    const x = m.x * k, y = chao + m.y * k, ar = m.y < -6, ef = m.efT > 0 ? m.ef : null, fel = fase === 'amigo';
    if (!(R && R.real && !ar) && m.fund < 0.9 && m.esc < 0.5) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, chao + 3 * k, mw() * k * clamp(1 + m.y / 500, 0.4, 1), 8 * k, 0, 0, TAU); c.fill(); }
    if (m.fund > 0) { c.fillStyle = K.tom(M.chao, 0.72); c.beginPath(); c.ellipse(x, chao + 2 * k, 62 * k * M.k * Math.min(1, m.fund * 2), 17 * k, 0, 0, TAU); c.fill(); }
    if (m.fund < 1) {
      c.save(); if (m.fund > 0 || m.esc > 0) { c.beginPath(); c.rect(x - 220 * k, chao - 420 * k, 440 * k, 422 * k); c.clip(); } c.translate(x, y + (m.fund * 150 + m.esc * 88) * k * M.k); c.scale(k, k); if (ef === 'cocegas') c.rotate(Math.sin(t * 24) * 0.09);
      const olha = fel || m.olha > 0 ? -1 : m.av > 0 || m.para > 0 ? (eu.x < m.x ? -1 : 1) : m.dir, efeito = ef === 'azul' ? '#3f63f0' : ef === 'gelo' ? '#a9dcf2' : null;
      if (m.inv > 0 && !ef && !fel) c.globalAlpha = 0.62 + 0.38 * Math.sin(t * 26); monstro(c, M, { t: t, f: m.f, anda: m.para <= 0 && !ef && m.av <= 0 && !fel, dir: olha, bravo: m.av > 0, feliz: fel || ef === 'cocegas', sono: ef === 'sono', cor: efeito, ar: ar || m.fund > 0 }); c.restore();
      const cy = y - M.k * 62 * k;
      if (ef === 'gelo') { K.caixa(c, x - mw() * 1.25 * k, y - M.k * 128 * k, mw() * 2.5 * k, M.k * 130 * k, 14, 'rgba(170,225,255,.4)', 'rgba(255,255,255,.8)', 3); } else if (ef === 'cola') { c.fillStyle = '#f4a300'; c.beginPath(); c.ellipse(x, y + 2 * k, mw() * 1.2 * k, 12 * k, 0, 0, TAU); c.fill(); }
      const ic = { sono: '💤', fumo: '💨', flores: '🌸', cocegas: '😂', saltos: '🍄' }[ef]; if (ic) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; c.globalAlpha = 1 - u; K.emoji(c, ic, x + (i - 1) * 34 * k + Math.sin(u * 6 + i) * 8, cy - (60 + u * 60) * k, 24 * k); } c.globalAlpha = 1;
      if (m.av > 0) K.letra(c, '!', x, y - M.k * 160 * k, 40 * k, '#ff4d4d'); if (m.lento > 0 && !ef) K.emoji(c, '🐌', x, y - M.k * 152 * k, 24 * k);
    }
  }
  function painel(c, W, H, t, sa) {
    const dt = W > H, r = clamp(Math.min(W, H) * 0.115, 38, 56), by = H - sa.b - r - 16;
    if (fase === 'amigo') { const q = clamp(ft / 1, 0, 1); c.globalAlpha = q; K.letra(c, D.n === 0 && n === MONSTROS.length - 1 ? '🏆 OS MONSTROS SÃO TODOS AMIGOS!' : '💛 ' + M.nome + ' É NOSSO AMIGO!', W / 2, sa.t + (dt ? 74 : 110), 26, '#ffe45e', W - 40); c.globalAlpha = 1; if (ft > 2) K.botao(c, 'segue', W / 2, by, r, '🧪', { brilha: true, cor: '#95d5b2', nome: 'PRÓXIMO' }); return; }
    // o que falta: as três poções, com a de agora maior
    const y = sa.t + 34; for (let i = 0; i < 3; i++) { const x = sa.l + 34 + i * 62, ag = i === Math.min(2, m.st); K.caixa(c, x - 26, y - 24, 54, 52, 13, ag ? 'rgba(255,243,191,.92)' : 'rgba(20,25,45,.45)', ag ? '#ff9f1c' : 'rgba(255,255,255,.5)', ag ? 4 : 2); c.globalAlpha = i < m.st ? 0.35 : 1; frasco(c, x - 7, y + 1, 15, i === 2 ? lerpCor(brilho) : poc[i].cor, 0, i === 2 ? brilho : 0); K.letra(c, i < m.st ? '✔️' : String(frascos[i]), x + 15, y + 14, 17); c.globalAlpha = 1; }
    const fx = sa.l + 214; for (let i = 0; i < m.falta; i++) K.emoji(c, '🎯', fx + i * 25, y, 20);
    K.stick(c, 'mov', sa.l + r + 20, by, r, '#4f7942');
    const bx = W - sa.r - r - 18;
    if (m.st === 2 && !m.fora) {
      K.botao(c, 'agita', bx, by, r, '✨', { cor: '#ffe45e', brilha: !aceso, nome: 'AGITA' }); c.strokeStyle = '#ff9f1c'; c.lineWidth = 7; c.beginPath(); c.arc(bx, by, r + 7, -HP, -HP + TAU * brilho); c.stroke(); K.botao(c, 'chama', bx - r * 2.35, by, r, '📣', { cor: '#ffadad', apagado: !aceso, brilha: aceso, nome: 'CHAMA' });
    } else { K.botao(c, 'atira', bx, by, r, '🧪', { cor: '#bde0fe', apagado: frascos[m.st] <= 0, brilha: visivel() && (m.av > 0 || m.efT > 0 || m.para > 0.3), nome: 'ATIRA' }); K.botao(c, 'salta', bx - r * 2.35, by, r * 0.86, '⬆️', { cor: '#caffbf', nome: 'SALTA' }); if (m.st === 2) { const bw = Math.min(260, W * 0.4); K.caixa(c, W / 2 - bw / 2, sa.t + (dt ? 66 : 96), bw, 16, 8, 'rgba(0,0,0,.45)', '#fff', 2); K.caixa(c, W / 2 - bw / 2 + 2, sa.t + (dt ? 68 : 98), (bw - 4) * brilho, 12, 6, '#ffe45e'); } }
    if (ft < 7 && m.st === 0) K.letra(c, 'Toca onde a poção deve cair!', W / 2, sa.t + (dt ? 84 : 116), 19, '#fff', W - 40);
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(); c.save(); if (tremor > 0) c.translate(rnd(-5, 5) * tremor * 3, rnd(-4, 4) * tremor * 3);
    if (fase === 'cabana' || fase === 'pronto') pintaCabana(c, W, H, t, sa); else pintaBosque(c, W, H, t, sa); c.restore();
  };
  S.api = function () { return { fase: fase, D: D, n: n, qp: qp, passo: passo, poc: poc, agulha: agulha, alvo: fase === 'cabana' ? alvoMexe() : null, deita: deita, mexe: mexe, bosque: bosque, cabana: cabana, eu: eu, m: m, frascos: frascos, lamas: lamas, tiros: tiros, cesto: cesto, brilho: brilho, aceso: aceso, atira: atira, centro: m && centro, visivel: m && visivel, A: A, ft: ft, poe: function (o) { if ('brilho' in o) brilho = o.brilho; if ('aceso' in o) aceso = o.aceso; } }; };
})();
