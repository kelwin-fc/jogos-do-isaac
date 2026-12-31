/* Cena — LUTA DE DRAGÕES (js/lutadragoes.js), pedido do Isaac (2026-12-12), ditado:

   "Luta de dragões. Vamos fazer uma luta contra outros dragões e depois vamos ter um leão e vai
   aparecer um tigre e nós perdemos. O nosso dono dá-nos comida e ficamos mais fortes e atacamos o
   tigre e depois vamos à cidade e ficamos em cão para sempre. Na nossa casa podemos comer, mas esse
   jogo nunca acaba."

   Como ficou (uma história e depois brincar para sempre):
   1. Somos o DRAGÃO VERDE e lutamos contra o DRAGÃO ROXO, o AZUL e o PRETO: 🔥 FOGO (aponta sozinho),
      🐾 GARRAS (de perto), 🛡️ ASAS (defender) e ⭐ GRANDE FOGO quando a barra das estrelas enche.
      Voa-se com o dedo do lado esquerdo (ou as setas). Os dragões vencidos ficam AMIGOS (💚) ou
      vão-se embora a voar, ENVERGONHADOS (😳). Ninguém morre. Sem força, descansa-se um bocadinho.
   2. Vem o LEÃO (no chão, salta e dá patadas).
   3. Vem o TIGRE, fortíssimo, e NÓS PERDEMOS — foi o Isaac que o pediu. O dragão fica cansado e
      deitado a dormir (💤), sem nada triste.
   4. O NOSSO DONO, um menino, traz COMIDA: toca-se na comida e o dragão come, cresce e fica MAIS
      FORTE (fogo maior). Voltamos ao tigre e ganhamos: o tigre fica nosso amigo.
   5. Voamos para a CIDADE e o dragão transforma-se em CÃO "para sempre": o cão do nosso dono (com o
      lenço verde e dois corninhos, para se saber que é o nosso dragão). O botão 🐉 volta a dragão
      por um bocadinho, para voar; o normal é ser cão.
   6. A NOSSA CASA 🚪: tigela, osso, água, bolacha e maçã — comer dá FORÇA (fica guardada). Há uma
      caminha para dormir.
   7. O JOGO NUNCA ACABA: na cidade aparecem lutas novas de vez em quando (o cão vira dragão, luta,
      o dragão mau fica amigo ou vai-se embora, e voltamos a ser cão). Não há ecrã de fim.
   Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const NOS = { cor: '#2ec27e', escura: '#17804f', clara: '#ffd166' };
  const LUTAS = {
    roxo: { tipo: 'dragao', cor: '#7b2cbf', escura: '#4a1580', clara: '#d7b4ff', nome: 'O DRAGÃO ROXO', hp: 60, fim: 'amigo', dano: 7, cd: [1.7, 2.7], tiros: 1, bloq: 0.08, lugar: 'montanhas' },
    azul: { tipo: 'dragao', cor: '#1d6fe0', escura: '#0b3c8c', clara: '#a5d8ff', nome: 'O DRAGÃO AZUL', hp: 80, fim: 'envergonhado', dano: 8, cd: [1.5, 2.4], tiros: 1, bloq: 0.18, lugar: 'montanhas' },
    preto: { tipo: 'dragao', cor: '#33364a', escura: '#15161f', clara: '#adb5bd', nome: 'O DRAGÃO PRETO', hp: 100, fim: 'amigo', dano: 9, cd: [1.3, 2.1], tiros: 3, bloq: 0.25, lugar: 'montanhas' },
    leao: { tipo: 'leao', nome: 'O LEÃO', hp: 110, fim: 'amigo', dano: 10, cd: [1.2, 2.0], lugar: 'savana' },
    tigre1: { tipo: 'tigre', nome: 'O TIGRE', hp: 500, perde: true, dano: 14, cd: [0.8, 1.3], lugar: 'savana' },
    tigre2: { tipo: 'tigre', nome: 'O TIGRE', hp: 140, fim: 'amigo', dano: 10, cd: [1.1, 1.9], lugar: 'savana' }
  };
  const HIST = ['roxo', 'azul', 'preto', 'leao', 'tigre1', 'dono', 'tigre2', 'voa'];
  const CORES_CIDADE = [
    { cor: '#e63946', escura: '#8d0f1a', clara: '#ffb3b8', nome: 'VERMELHO' },
    { cor: '#f77f00', escura: '#9a4b00', clara: '#ffd8a8', nome: 'LARANJA' },
    { cor: '#868e96', escura: '#495057', clara: '#e9ecef', nome: 'CINZENTO' },
    { cor: '#d63384', escura: '#7d1a4c', clara: '#fcc2d7', nome: 'COR-DE-ROSA' },
    { cor: '#0ca678', escura: '#065c42', clara: '#c3fae8', nome: 'ESMERALDA' }
  ];
  const LC = 7000;                       // o comprimento da cidade (rua, praia e um mar grande para a mota)
  const PRAIA = 2800, MAR = 3050;        // depois da rua vem a praia e depois o MAR (pedido do Isaac: "podemos entrar no mar")
  const V_MOTA = 640, V_TURBO = 1050;    // a mota de água corre muito
  // "cada vez vamos mais longe da terra [...] mais para debaixo da água": o mar fica mais fundo
  // "podemos ir longe a uma ilha": a ilha fica lá longe no mar (de mota ~10 s, de golfinho ~12 s)
  const ILHA0 = MAR + 6000, ILHA1 = MAR + 7600;
  const BAU_X = ILHA0 + 450, GRUTA_X = ILHA0 + 1050;
  const ILHA_BICHOS = [
    { ic: '🦜', x: ILHA0 + 140, alto: 150, nome: 'papagaio' },
    { ic: '🐒', x: ILHA0 + 720, alto: 0, nome: 'macaquinho' },
    { ic: '🦀', x: ILHA0 + 880, alto: 0, nome: 'caranguejo' },
    { ic: '🐢', x: ILHA0 + 1380, alto: 0, nome: 'tartaruga' }
  ];
  function naIlha(x) { return x > ILHA0 && x < ILHA1; }
  // 🌿 os arbustos e a erva alta onde o leão se esconde para caçar
  const ARBUSTOS = [];
  for (let x = 640; x < PRAIA - 150; x += 380) ARBUSTOS.push(x);
  ARBUSTOS.push(ILHA0 + 300, ILHA0 + 820, ILHA0 + 1450);
  // 🐶 "quando tivermos cão bebé [...] e vai haver mais, até tivermos todos": 8 cachorrinhos para encontrar
  const CAES = [
    { nome: 'Bolinha', cor: '#f8f9fa', esc: '#adb5bd', clara: '#ffffff', lenco: '#e63946', x: 1150, onde: 'caixa', dica: 'numa caixa na rua' },
    { nome: 'Chocolate', cor: '#7f5539', esc: '#4a2c17', clara: '#b08968', lenco: '#ffd166', x: 1880, onde: 'rua', dica: 'debaixo de uma árvore' },
    { nome: 'Pipoca', cor: '#ffd6a5', esc: '#d4a373', clara: '#fff3e0', lenco: '#4cc9f0', x: 2480, onde: 'caixa', dica: 'noutra caixa' },
    { nome: 'Mancha', cor: '#ffffff', esc: '#1b1b1e', clara: '#ffffff', lenco: '#f72585', manchas: true, x: PRAIA + 330, onde: 'praia', dica: 'na praia' },
    { nome: 'Bóia', cor: '#ffb703', esc: '#9a6700', clara: '#ffe8a3', lenco: '#0077b6', x: MAR + 1300, onde: 'boia', dica: 'numa boia no mar' },
    { nome: 'Coco', cor: '#9c6644', esc: '#6f4518', clara: '#e6ccb2', lenco: '#2ec27e', x: ILHA0 + 600, onde: 'rua', dica: 'na ilha' },
    { nome: 'Estrela', cor: '#adb5bd', esc: '#495057', clara: '#e9ecef', lenco: '#ffd166', x: ILHA0 + 1250, onde: 'rua', dica: 'ao pé da gruta' },
    { nome: 'Soninho', cor: '#e9c46a', esc: '#b5838d', clara: '#fff8e7', lenco: '#7b2cbf', x: null, onde: 'casa', dica: 'num cesto em casa' }
  ];
  function atrasArbusto(x) { return ARBUSTOS.some(function (b) { return Math.abs(b - x) < 80; }); }
  function emAgua(x) { return x > MAR && !naIlha(x); }
  function fundoMax(wx) {
    const d = wx < ILHA0 ? ILHA0 - wx : wx > ILHA1 ? wx - ILHA1 : 0;   // perto da ilha o fundo sobe
    return Math.min(clamp((wx - MAR) * 0.3, 30, 1100), Math.max(30, d * 0.5));
  }
  const FORMAS_C = ['cao', 'dragao', 'leao'];   // na cidade: cão, dragão e LEÃO ("podemos nos transformar num leão")
  const FORMA_IC = { cao: '🐶', dragao: '🐉', leao: '🦁', golfinho: '🐬' };
  const BICHOS_P = ['🐟', '🐠', '🐡', '🦐', '🦑', '🐟', '🐠'];
  const BICHOS_G = ['🐋', '🦈', '🐢', '🐙', '🐳', '🐬'];
  const NOME_BICHO = { '🐋': 'uma baleia', '🐳': 'uma baleia', '🦈': 'um tubarão', '🐢': 'uma tartaruga', '🐙': 'um polvo', '🐬': 'um golfinho' };
  const CASA_X = 380;                    // a porta da nossa casa

  let tempo, falaT, sa, k, chaoY, botoes, joy, held, just, toques;
  let fase, faseT, passo, P, E, luta, tiros, parts, textos, raio, forca, amigosCidade, lutasCidade, amigosLista;
  let C, D, camx, camY = 0, lutaT, comidas, itens, voaT, dormeT, naCidade, viuBicho = {}, avisoFundo = 0;
  let ilhaEst = { bau: false, ovo: false, bebe: null }, avisos = {};
  let cubs = [], gaz = [], gazelasAmigas = 0, brinca = {}, amigosMar = {}, segueMar = [];
  let caes = [], caesPos = [], festaT = 0;   // os cachorrinhos que já são nossos (para sempre)

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.4;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); }
  function texto(t, x, y, cor, g) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.2, cor: cor || '#ffffff', g: g || 1 }); }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function elipse(c, x, y, rx, ry, cor, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = cor; c.fill(); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function emoji(c, ic, x, y, size) {
    c.font = Math.round(size) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(ic, x, y); c.textBaseline = 'alphabetic';
  }
  function letreiro(c, txt, x, y, size, cor) {
    c.font = 'bold ' + Math.round(size) + 'px sans-serif'; c.textAlign = 'center';
    c.lineWidth = Math.max(3, size * 0.18); c.strokeStyle = '#1b1b1e'; c.lineJoin = 'round';
    c.strokeText(txt, x, y); c.fillStyle = cor || '#ffffff'; c.fillText(txt, x, y);
  }
  function brilhos(x, y, n, cores, forcaV) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), v = rnd(60, 240) * (forcaV || 1) * k;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40 * k, t: 0, vida: rnd(0.4, 0.9), r: rnd(3, 7) * k, cor: cores[Math.floor(rnd(0, cores.length))], grav: 1 });
    }
  }
  function coracoes(x, y, n) {
    for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-30, 30) * k, y: y, vx: rnd(-30, 30) * k, vy: rnd(-120, -60) * k, t: 0, vida: rnd(0.9, 1.5), r: rnd(16, 26) * k, ic: '💚', grav: 0 });
  }

  // a zona segura do ecrã (o entalhe do iPhone): os botões e o HUD ficam por dentro
  let sonda = null;
  function seguro() {
    if (typeof document === 'undefined' || !document.body || typeof getComputedStyle === 'undefined') return { t: 0, r: 0, b: 0, l: 0 };
    if (!sonda) {
      sonda = document.createElement('div');
      sonda.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(sonda);
    }
    const cs = getComputedStyle(sonda);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  }
  function ler(ch, def) { try { const v = localStorage.getItem(ch); return v == null ? def : v; } catch (e) { return def; } }
  function grava(ch, v) { try { localStorage.setItem(ch, String(v)); } catch (e) { /* sem guardar */ } }
  function guardaForca() { grava('lutaDragoesForca', forca.toFixed(2)); }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    tempo = 0; falaT = 0;
    held = {}; just = {}; toques = {};
    joy = { on: false, id: null, cx: 0, cy: 0, dx: 0, dy: 0, R: 70, rx: 0, ry: 0 };
    botoes = []; tiros = []; parts = []; textos = []; raio = null; E = null;
    forca = clamp(+ler('lutaDragoesForca', 1.6) || 1.6, 1.6, 3);
    amigosCidade = clamp(+ler('lutaDragoesAmigos', 0) || 0, 0, 99);
    // quem são os amigos da cidade: 'l' = leão, um número = a cor do dragão
    amigosLista = String(ler('lutaDragoesAmigosLista', '')).split(',').filter(function (x) { return x !== ''; });
    while (amigosLista.length < amigosCidade) amigosLista.push(String(amigosLista.length % CORES_CIDADE.length));
    lutasCidade = 0;
    gazelasAmigas = clamp(+ler('lutaDragoesGazelas', 0) || 0, 0, 999);
    segueMar = String(ler('lutaDragoesMar', '')).split(',').filter(function (x) { return x !== ''; }).slice(-6);
    gaz = []; cubs = []; brinca = {}; amigosMar = {}; festaT = 0;
    caes = String(ler('lutaDragoesCaes', '')).split(',').filter(function (x) { return x !== '' && CAES[+x]; }).map(Number);
    caes = caes.filter(function (v, i) { return caes.indexOf(v) === i; });
    caesPos = [];
    if (typeof document !== 'undefined' && document.body) document.body.classList.add('scene-lutadragoes');
    layout();
    ligaToques();
    if (ler('lutaDragoesHist', '0') === '1') {
      entraCidade(true);
      banner('🐶 LUTA DE DRAGÕES — estamos na cidade!', 2600);
      diz('Olá! Somos o cão do nosso dono. E às vezes somos dragão!', true);
    } else {
      comecaHistoria();
    }
  };
  S.exit = function () {
    desligaToques();
    if (typeof document !== 'undefined' && document.body) document.body.classList.remove('scene-lutadragoes');
  };

  function novoP() {
    return { x: G.W * 0.28, y: G.H * 0.45, vx: 0, vy: 0, face: 1, energia: 100, super: 0, inv: 0, flash: 0,
      fogoCd: 0, garraT: 0, garraCd: 0, defende: false, descansa: 0, tam: 1, asa: 0, boca: 0, cresce: 0,
      leao: false, passo: 0, rugeCd: 0, rugeT: 0, saltoBateu: false, superSalto: false };
  }

  function comecaHistoria() {
    passo = 0; naCidade = false;
    P = novoP();
    banner('🐉 LUTA DE DRAGÕES 🐉', 2600);
    diz('Eu sou o dragão verde! Vamos lutar contra os outros dragões!', true);
    comecaPasso();
  }

  function forcaAgora() { return naCidade ? forca : (passo >= 6 || (fase === 'dono' && D && D.fim) ? 1.6 : 1); }

  function comecaPasso() {
    const id = HIST[passo];
    tiros = []; raio = null;
    if (id === 'dono') { comecaDono(); return; }
    if (id === 'voa') { fase = 'voa'; voaT = 0; E = null; banner('🏙️ Vamos à cidade!', 2400); diz('Agora vamos voar até à cidade!', true); return; }
    fase = 'entre'; faseT = passo === 0 ? 2.2 : 1.8;
    luta = LUTAS[id];
    E = null;
    if (passo > 0) {
      banner(luta.tipo === 'dragao' ? '🐉 Vem aí ' + luta.nome.toLowerCase() + '!' : (luta.tipo === 'leao' ? '🦁 Vem aí o leão!' : '🐯 Vem aí o tigre!'), 2000);
      if (luta.tipo === 'tigre' && luta.perde) diz('Cuidado! É um tigre muito, muito forte!', true);
      else if (luta.tipo === 'tigre') diz('Agora somos mais fortes! Vamos ao tigre!', true);
      else if (luta.tipo === 'leao') diz('Olha, um leão!', true);
    }
  }

  function novoE(L) {
    const ch = L.tipo !== 'dragao';
    const s = escalaE(L);
    return {
      L: L, tipo: L.tipo, x: G.W + 120 * k, y: ch ? chaoY - 36 * s : G.H * 0.4, vx: 0, vy: 0, face: -1,
      hp: L.hp, hpMax: L.hp, estado: 'entra', cd: rnd(1.2, 1.8), acao: null, defende: 0, flash: 0, inv: 0,
      asa: rnd(0, TAU), passo: 0, noAr: false, ruge: 0, t: 0, golpeou: false
    };
  }
  function escalaE(L) { return k * (L.tipo === 'tigre' ? (L.perde ? 1.45 : 1.3) : L.tipo === 'leao' ? 1.15 : 1.15); }
  function escalaP() { return k * 1.15 * P.tam; }

  function comecaLuta() {
    fase = 'luta';
    E = novoE(luta);
    P.descansa = 0; P.inv = 0.6;
    if (!naCidade) diz(luta.tipo === 'dragao' ? 'Toca no fogo! Fogo!' : (luta.tipo === 'leao' ? 'O leão salta! Cuidado com as patas!' : 'O tigre! Grrr!'));
    sfx('roar');
  }

  /* ---------- o dono e a comida ---------- */
  function comecaDono() {
    fase = 'dono'; faseT = 0; E = null;
    P.flash = 0;
    D = { x: G.W + 60 * k, alvo: Math.min(G.W - sa.r - 50 * k, P.x + 400 * k), passo: 0, chegou: false };
    comidas = [];
    banner('🧒 Vem aí o nosso dono!', 2400);
    diz('Olha! É o nosso dono! Trouxe comida!', true);
  }
  function poeComidas() {
    const ics = ['🍖', '🍎', '🐟', '🥕', '🍗'];
    const x0 = P.x + 95 * k, x1 = Math.max(x0 + 40 * k, D.x - 55 * k);
    comidas = ics.map(function (ic, i) {
      return { ic: ic, x: x0 + (x1 - x0) * (i / (ics.length - 1)), y: chaoY - 22 * k, comido: false, voa: -1, aparece: i * 0.25 };
    });
  }
  function comeComida(f) {
    if (f.comido || f.voa >= 0) return;
    f.voa = 0;
    sfx('pop');
  }

  /* ---------- a cidade ---------- */
  function entraCidade(primeira) {
    naCidade = true; fase = 'cidade'; E = null; tiros = []; raio = null;
    if (!C) C = { x: CASA_X + 120, h: 0, vh: 0, face: 1, forma: 'cao', passo: 0, ladraT: 0, cauda: 0, transT: 0 };
    if (primeira) { C.x = CASA_X + 120; C.h = 0; C.vh = 0; C.forma = 'cao'; }
    if (!D || D.cx == null) D = { cx: C.x - 70, passo: 0 };
    D.cx = C.x - 70 * C.face;
    camx = C.x;
    lutaT = rnd(35, 55);
    if (!P) P = novoP();
    P.tam = 1.3; P.energia = 100;
    grava('lutaDragoesHist', '1');
  }

  function entraCasa() {
    fase = 'casa'; faseT = 0; dormeT = 0;
    const W = G.W;
    itens = [
      { id: 'tigela', ic: '🥣', nome: 'a tigela', fx: 0.30, mesa: false, volta: 0 },
      { id: 'agua', ic: '💧', nome: 'a água', fx: 0.43, mesa: false, volta: 0 },
      { id: 'osso', ic: '🦴', nome: 'o osso', fx: 0.66, mesa: true, volta: 0 },
      { id: 'bolacha', ic: '🍪', nome: 'a bolacha', fx: 0.75, mesa: true, volta: 0 },
      { id: 'maca', ic: '🍎', nome: 'a maçã', fx: 0.84, mesa: true, volta: 0 },
      { id: 'cama', ic: '🛏️', nome: 'a cama', fx: 0.14, mesa: false, volta: 0 }
    ];
    if (caes.indexOf(7) < 0) itens.push({ id: 'cesto', ic: '🧺', nome: 'o cesto', fx: 0.53, mesa: false, volta: 0 });
    C.cx = W * 0.56; C.alvo = null; C.come = 0;
    banner('🏠 A NOSSA CASA — toca na comida!', 2400);
    diz('Estamos em casa! Toca na comida para comer!', true);
  }

  function lutaNaCidade() {
    lutasCidade++;
    const n = amigosCidade + lutasCidade;
    let L;
    if (Math.random() < 0.4) {   // "podemos ter leões, igual ao outro leão": vêm mais leões
      L = { tipo: 'leao', nome: 'UM LEÃO', hp: Math.min(170, 100 + n * 6), fim: 'amigo', dano: 10, cd: [1.1, 1.9], lugar: 'cidade' };
    } else {
      const ci = Math.floor(rnd(0, CORES_CIDADE.length)), cc = CORES_CIDADE[ci];
      L = { tipo: 'dragao', ci: ci, cor: cc.cor, escura: cc.escura, clara: cc.clara, nome: 'O DRAGÃO ' + cc.nome, hp: Math.min(180, 90 + n * 7), fim: Math.random() < 0.6 ? 'amigo' : 'envergonhado',
        dano: 8 + Math.min(4, n * 0.4), cd: [Math.max(1.0, 1.6 - n * 0.04), Math.max(1.6, 2.4 - n * 0.05)], tiros: n > 3 ? 3 : 1, bloq: Math.min(0.3, 0.1 + n * 0.02), lugar: 'cidade' };
    }
    luta = L;
    P = P || novoP();
    P.x = G.W * 0.28; P.y = G.H * 0.45; P.vx = P.vy = 0; P.energia = 100; P.tam = 1.3 + Math.min(0.3, (forca - 1.6) * 0.25);
    P.descansa = 0; P.super = Math.max(P.super, 0);
    // "nas lutas novas também podemos virar um leão": se já éramos leão, lutamos como leão; o 🔄 troca na luta
    P.leao = !!(C && C.forma === 'leao'); P.vy = 0; P.superSalto = false; P.rugeCd = 0; P.cubT = 2.5; P.cubAnim = null;
    P.forteAgua = !!(C && C.forteAgua && P.leao);
    if (P.leao) P.y = limitesP().y1;
    fase = 'entre'; faseT = 2.0;
    sfx('roar');
    const quem = L.tipo === 'dragao' ? '🐉 Vem aí ' + L.nome.toLowerCase() + '!' : '🦁 Vem aí um leão!';
    banner(quem + (P.leao ? (P.forteAgua ? ' LEÃO da água: MAIS FORTE! 💪' : ' Lutamos como LEÃO! 🦁') : ' Somos dragão! (🔄 = leão)'), 2600);
    diz(P.leao ? 'Uma luta nova! Vamos lutar como leão!' : 'Uma luta nova! Viramos dragão! Também podemos ser leão!', true);
  }

  /* =====================================================================
     TOQUES (multi-toque, botões desenhados no canvas)
     ===================================================================== */
  let cvEl = null;
  function ptr(e) { return { x: e.clientX, y: e.clientY }; }
  function onDown(e) { if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onMove(e) { toqueMove(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onUp(e) { toqueUp(e.pointerId == null ? 1 : e.pointerId); }
  function ligaToques() {
    if (typeof document === 'undefined') return;
    cvEl = document.getElementById('game');
    if (!cvEl) return;
    cvEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function desligaToques() {
    if (!cvEl) return;
    cvEl.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    cvEl = null;
  }
  function toqueDown(id, p) {
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (dist(p.x, p.y, b.x, b.y) <= b.r * 1.15) {
        toques[id] = { tipo: 'btn', nome: b.nome };
        held[b.nome] = true; just[b.nome] = true;
        return;
      }
    }
    // tocar na comida (o dono) e nas coisas da casa
    if (fase === 'dono') {
      for (let i = 0; i < comidas.length; i++) {
        const f = comidas[i];
        if (!f.comido && f.voa < 0 && f.aparece <= 0 && dist(p.x, p.y, f.x, f.y) < 46 * k + 14) { comeComida(f); toques[id] = { tipo: 'tap' }; return; }
      }
    }
    if (fase === 'casa') {
      for (let i = 0; i < itens.length; i++) {
        const it = itens[i];
        if (it.sx != null && dist(p.x, p.y, it.sx, it.sy) < it.r * 1.3) { escolheItem(it); toques[id] = { tipo: 'tap' }; return; }
      }
    }
    if (p.x < G.W * 0.55 && (fase === 'luta' || fase === 'cidade')) {
      toques[id] = { tipo: 'joy' };
      joy.id = id; joy.on = true; joy.cx = p.x; joy.cy = p.y; joy.dx = 0; joy.dy = 0;
      return;
    }
    toques[id] = { tipo: 'tap' };
  }
  function toqueMove(id, p) {
    if (joy.id === id) {
      const dx = p.x - joy.cx, dy = p.y - joy.cy, m = Math.hypot(dx, dy), R = joy.R;
      if (m > R) { joy.dx = dx / m; joy.dy = dy / m; } else { joy.dx = dx / R; joy.dy = dy / R; }
    }
  }
  function toqueUp(id) {
    const t = toques[id];
    if (!t) return;
    if (t.tipo === 'btn') held[t.nome] = false;
    if (t.tipo === 'joy' && joy.id === id) { joy.id = null; joy.on = false; joy.dx = 0; joy.dy = 0; }
    delete toques[id];
  }

  function carregou(n) {
    const I = G.input;
    const teclas = { fogo: 'fire', garra: 'horn', trans: 'chama', super: 'desliza', salta: 'jump', ladra: 'horn', come: 'fire', porta: 'campo', sair: 'campo', historia: 'desliza', mota: 'campo', turbo: 'fire', ruge: 'horn', patada: 'fire', golfinho: 'chama', desce: 'desliza', esconde: 'campo', bau: 'campo', gruta: 'campo', ovo: 'fire', eco: 'horn' };
    return !!just[n] || !!(teclas[n] && I && I.just && I.just[teclas[n]]);
  }
  function segura(n) {
    const I = G.input, h = (I && I.held) || {};
    if (held[n]) return true;
    if (n === 'def') return !!h.campo;
    return false;
  }
  function volante() {
    if (joy.on) return { x: joy.dx, y: joy.dy };
    const I = G.input, h = (I && I.held) || {};
    return { x: (h.right ? 1 : 0) - (h.left ? 1 : 0), y: (h.down ? 1 : 0) - (h.up ? 1 : 0) };
  }

  /* ---------- onde ficam os botões ---------- */
  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.08, 34, 52), d = R * 2.35;
    const fx = W - sa.r - 16 - R, fy = H - sa.b - 16 - R;
    const sitios = deitado
      ? [[fx, fy], [fx - d, fy], [fx, fy - d], [fx - d, fy - d], [fx - d * 2, fy], [fx - d * 2, fy - d]]
      : [[fx, fy], [fx - d, fy], [fx, fy - d], [fx - d, fy - d], [fx, fy - d * 2], [fx - d, fy - d * 2]];
    const out = [];
    let n = 0;
    function poe(b) { const s = sitios[n++]; b.x = s[0]; b.y = s[1]; if (!b.r) b.r = R; out.push(b); }
    if (fase === 'luta' && P && P.descansa <= 0 && P.leao) {
      // 🦁 a lutar como leão: patada, salto, rugido que deixa o outro tonto
      poe({ nome: 'patada', ic: '🐾', cor: '#d9a441', r: R * 1.12, carga: P.garraCd > 0 ? 1 - P.garraCd / 0.45 : 1 });
      poe({ nome: 'salta', ic: '⬆', cor: '#2a9d8f' });
      poe({ nome: 'ruge', ic: '🦁', cor: '#9c4a1a', carga: P.rugeCd > 0 ? 1 - P.rugeCd / 3.5 : 1 });
      poe({ nome: 'def', ic: '🛡️', cor: '#457b9d' });
      if (naCidade) poe({ nome: 'trans', ic: '🐉', cor: '#2ec27e', mini: '🔄' });
      if (P.super >= 100) poe({ nome: 'super', ic: '⭐', cor: '#ffb703', pisca: true });
    } else if (fase === 'luta' && P && P.descansa <= 0) {
      poe({ nome: 'fogo', ic: '🔥', cor: '#e63946', r: R * 1.12, carga: P.fogoCd > 0 ? 1 - P.fogoCd / 0.38 : 1 });
      poe({ nome: 'garra', ic: '🐾', cor: '#f77f00' });
      poe({ nome: 'def', ic: '🛡️', cor: '#457b9d' });
      if (naCidade) poe({ nome: 'trans', ic: '🦁', cor: '#d9a441', mini: '🔄' });
      if (P.super >= 100) poe({ nome: 'super', ic: '⭐', cor: '#ffb703', pisca: true });
    } else if (fase === 'dono' && comidas.length && comidas.some(function (f) { return !f.comido; })) {
      poe({ nome: 'come', ic: '🍖', cor: '#e76f51', r: R * 1.15, pisca: true });
    } else if (fase === 'cidade' && C.gruta) {
      if (!ilhaEst.ovo) poe({ nome: 'ovo', ic: '🥚', cor: '#e9c46a', r: R * 1.1, pisca: true });
      poe({ nome: 'eco', ic: '📣', cor: '#7b2cbf' });
      poe({ nome: 'sair', ic: '🚪', cor: '#9c6644' });
    } else if (fase === 'cidade') {
      const prox = FORMA_IC[proximaForma()];
      const agua = emAgua(C.x) && !C.mota;
      if (C.forma === 'golfinho') {
        poe({ nome: 'salta', ic: '⬆', cor: '#2a9d8f', r: R * 1.1 });
        poe({ nome: 'ladra', ic: '🎵', cor: '#4ea8de' });
        poe({ nome: 'trans', ic: prox, cor: '#2ec27e', mini: '🔄' });
        poe({ nome: 'desce', ic: '⬇', cor: '#023e8a' });
      } else if (animal() && C.mota) {
        poe({ nome: 'turbo', ic: '💨', cor: '#e63946', r: R * 1.1, carga: C.turboCd > 0 ? 1 - C.turboCd / 2 : 1, pisca: C.turboT > 0 });
        poe({ nome: 'mota', ic: '🏊', cor: '#0077b6' });
        poe({ nome: 'salta', ic: '⬆', cor: '#2a9d8f' });
      } else if (animal()) {
        poe({ nome: 'ladra', ic: C.forma === 'leao' ? '🦁' : '🐶', cor: C.forma === 'leao' ? '#d9a441' : '#e76f51', r: R * 1.1 });
        poe({ nome: 'salta', ic: '⬆', cor: '#2a9d8f' });
        poe({ nome: 'trans', ic: prox, cor: '#2ec27e', mini: '🔄' });
        if (C.forma === 'leao' && !emAgua(C.x)) poe({ nome: 'esconde', ic: '🌿', cor: C.agachado ? '#2d6a4f' : '#52b788', pisca: C.agachado });
        if (agua && C.x > MAR + 60) poe({ nome: 'desce', ic: '⬇', cor: '#023e8a' });   // mergulhar
        if (pertoAgua(C.x) && !(C.fundo > 5)) poe({ nome: 'mota', ic: '🚤', cor: '#0077b6', pisca: C.x < MAR + 300 });
      } else {
        poe({ nome: 'fogo', ic: '🔥', cor: '#e63946', r: R * 1.1 });
        poe({ nome: 'trans', ic: prox, cor: '#e76f51', mini: '🔄' });
        if (agua && C.h <= 2) poe({ nome: 'desce', ic: '⬇', cor: '#023e8a' });   // os dragões nadam e mergulham
      }
      if (agua && C.forma !== 'golfinho') poe({ nome: 'golfinho', ic: '🐬', cor: '#4ea8de', pisca: true });
      if (naIlha(C.x) && Math.abs(C.x - BAU_X) < 100 && C.h < 5 && !ilhaEst.bau) poe({ nome: 'bau', ic: '🗝️', cor: '#b5838d', pisca: true });
      if (naIlha(C.x) && Math.abs(C.x - GRUTA_X) < 110 && C.h < 5) poe({ nome: 'gruta', ic: '🔦', cor: '#495057', pisca: true });
      if (Math.abs(C.x - CASA_X) < 90 && C.h < 5) poe({ nome: 'porta', ic: '🚪', cor: '#9c6644', pisca: true });
    } else if (fase === 'casa') {
      poe({ nome: 'sair', ic: '🚪', cor: '#9c6644', r: R * 1.05 });
      poe({ nome: 'historia', ic: '📖', cor: '#7b2cbf' });
    }
    botoes = out;
    joy.R = clamp(Math.min(W, H) * 0.13, 52, 80);
    joy.rx = sa.l + 24 + joy.R; joy.ry = H - sa.b - 24 - joy.R;
    k = clamp(Math.min(W, H) / (deitado ? 600 : 480), 0.55, 1.25);   // ao alto os bonecos ficam um bocadinho maiores
    chaoY = deitado ? H - sa.b - Math.max(36, H * 0.12) : H - sa.b - Math.max(R * 2 + d + 40, H * 0.3);
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt;
    if (falaT > 0) falaT -= dt;
    layout();
    if (fase === 'entre') {
      faseT -= dt;
      P.energia = Math.min(100, P.energia + dt * 60);
      moveP(dt, true);
      if (faseT <= 0) comecaLuta();
    } else if (fase === 'luta') atualizaLuta(dt);
    else if (fase === 'cansado') atualizaCansado(dt);
    else if (fase === 'dono') atualizaDono(dt);
    else if (fase === 'voa') atualizaVoa(dt);
    else if (fase === 'cidade') atualizaCidade(dt);
    else if (fase === 'casa') atualizaCasa(dt);
    atualizaParts(dt);
    just = {};
  };

  function limitesP() {
    const s = escalaP();
    return { x0: sa.l + 60 * s, x1: G.W - sa.r - 60 * s, y0: sa.t + 120 + 40 * s, y1: chaoY - 36 * s };
  }
  function moveP(dt, livre) {
    const v = volante(), lim = limitesP();
    const vel = 340 * k * (P.defende ? 0.55 : 1);
    if (P.leao) {
      // o leão anda no chão e salta (não voa)
      const vl = 380 * k * (P.defende ? 0.55 : 1);
      if (P.descansa > 0) P.vx *= 0.9;
      else if (!P.superSalto) P.vx += (v.x * vl - P.vx) * Math.min(1, dt * (P.y < lim.y1 - 2 ? 3 : 9));
      P.vy += 2000 * k * dt;
      P.x = clamp(P.x + P.vx * dt, lim.x0, lim.x1);
      P.y = Math.min(lim.y1, Math.max(sa.t + 80, P.y + P.vy * dt));
      if (P.y >= lim.y1) { if (P.vy > 300 * k && P.superSalto) aterraSuper(); P.vy = 0; P.saltoBateu = false; P.superSalto = false; }
      if (Math.abs(P.vx) > 20 * k && P.y >= lim.y1) P.passo += dt * 10;
      if (E && E.estado === 'luta') P.face = E.x > P.x ? 1 : -1;
      else if (Math.abs(v.x) > 0.2) P.face = v.x > 0 ? 1 : -1;
      if (P.inv > 0) P.inv -= dt;
      if (P.flash > 0) P.flash -= dt;
      if (P.garraT > 0) P.garraT -= dt;
      if (P.garraCd > 0) P.garraCd -= dt;
      if (P.rugeCd > 0) P.rugeCd -= dt;
      if (P.rugeT > 0) P.rugeT -= dt;
      return;
    }
    if (P.descansa > 0) {
      P.vx *= 0.9; P.vy = 200 * k;
    } else {
      P.vx += (v.x * vel - P.vx) * Math.min(1, dt * 8);
      P.vy += (v.y * vel - P.vy) * Math.min(1, dt * 8);
    }
    P.x = clamp(P.x + P.vx * dt, lim.x0, lim.x1);
    P.y = clamp(P.y + P.vy * dt, lim.y0, lim.y1);
    if (E && E.estado === 'luta') P.face = E.x > P.x ? 1 : -1;
    else if (Math.abs(v.x) > 0.2) P.face = v.x > 0 ? 1 : -1;
    P.asa += dt * (P.descansa > 0 ? 0 : (livre ? 7 : 9));
    if (P.inv > 0) P.inv -= dt;
    if (P.flash > 0) P.flash -= dt;
    if (P.boca > 0) P.boca -= dt;
    if (P.garraT > 0) P.garraT -= dt;
    if (P.fogoCd > 0) P.fogoCd -= dt;
    if (P.garraCd > 0) P.garraCd -= dt;
  }

  /* ---------- a luta ---------- */
  function atualizaLuta(dt) {
    P.defende = segura('def') && P.descansa <= 0;
    moveP(dt, false);
    if (P.descansa > 0) {
      P.descansa -= dt;
      P.energia = Math.min(100, P.energia + dt * 45);
      if (P.descansa <= 0) { P.energia = 100; P.inv = 1.2; banner('💪 Já descansámos! Vamos!', 1500); diz('Já está! Vamos outra vez!', true); }
    } else if (P.leao) {
      if (carregou('patada') && P.garraCd <= 0) patada();
      if (carregou('salta') && P.y >= limitesP().y1 - 2) { P.vy = -980 * k; P.saltoBateu = false; sfx('boing'); }
      if (carregou('ruge') && P.rugeCd <= 0) rugeLuta();
      if (carregou('super') && P.super >= 100) superSalto();
      // a cair em cima do outro também conta
      if (E && E.estado === 'luta' && P.y < limitesP().y1 - 30 * k && P.vy > 0 && !P.saltoBateu &&
          dist(P.x, P.y, E.x, alvoY(E)) < 60 * escalaP() + 40 * escalaE(E.L)) {
        P.saltoBateu = true;
        if (P.superSalto) aterraSuper();
        else { bateE(9 * forcaAgora(), P.face); brilhos(E.x, E.y - 20 * k, 10, ['#ffd166', '#ffffff'], 0.8); }
      }
    } else {
      if (carregou('fogo') && P.fogoCd <= 0) cospeFogo();
      if (carregou('garra') && P.garraCd <= 0) garras();
      if (carregou('super') && P.super >= 100) grandeFogo();
    }
    if (naCidade && P.descansa <= 0 && carregou('trans')) trocaLeao();
    // 🐱 os leõezinhos ajudam o leão: de vez em quando um salta e dá uma patadinha
    if (P.leao && naCidade && E && E.estado === 'luta' && P.descansa <= 0) {
      P.cubT -= dt;
      if (P.cubT <= 0) { P.cubT = rnd(2.5, 3.5); P.cubAnim = { t: 0, i: Math.floor(rnd(0, 2)) }; }
    }
    if (P.cubAnim) {
      P.cubAnim.t += dt;
      if (P.cubAnim.t > 0.45 && !P.cubAnim.bateu) { P.cubAnim.bateu = true; if (E && E.estado === 'luta') { bateE(3 * forcaAgora(), P.face, false); texto('🐾 miau!', E.x, E.y - 60 * k, '#ffd166', 0.9); sfx('giggle'); } }
      if (P.cubAnim.t > 0.9) P.cubAnim = null;
    }
    if (raio) atualizaRaio(dt);
    if (E) atualizaE(dt);
    atualizaTiros(dt);
    // na primeira luta com o tigre, ao fim de um bocado ele ganha mesmo
    if (luta.perde && E && E.estado === 'luta') {
      E.t += dt;
      if (E.t > 22) P.energia -= dt * 8;
      if (P.energia <= 0) perdemos();
    }
  }

  function cospeFogo() {
    const s = escalaP();
    const bx = P.x + P.face * 70 * s, by = P.y - 34 * s;
    let ang = P.face > 0 ? 0 : Math.PI;
    // aponta sozinho para o bicho (para um menino de 5 anos acertar)
    if (E && E.estado === 'luta') {
      const a = Math.atan2(alvoY(E) - by, E.x - bx);
      const dif = Math.atan2(Math.sin(a - ang), Math.cos(a - ang));
      if (Math.abs(dif) < 1.1) ang = a;
    }
    const f = forcaAgora(), v = 720 * k;
    tiros.push({ x: bx, y: by, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: (12 + 6 * (f - 1)) * k * P.tam, nosso: true, dano: 4.5 * f, vida: 1.6, t: 0 });
    P.fogoCd = 0.38; P.boca = 0.25;
    sfx('whoosh');
  }
  function alvoY(e) { return e.tipo === 'dragao' ? e.y - 10 * escalaE(e.L) : e.y - 10 * escalaE(e.L); }
  function garras() {
    P.garraT = 0.28; P.garraCd = 0.42;
    sfx('kick');
    if (!E || E.estado !== 'luta') return;
    const s = escalaP();
    const d = dist(P.x, P.y, E.x, E.y);
    const frente = (E.x - P.x) * P.face > -20 * k;
    if (d < 130 * s + 40 * escalaE(E.L) && frente) {
      bateE(10 * forcaAgora(), P.face);
      brilhos(E.x - P.face * 20 * k, E.y - 10 * k, 8, ['#ffffff', '#ffd166'], 0.8);
    } else texto('🐾', P.x + P.face * 80 * s, P.y - 30 * s, '#ffffff');
  }
  // ---- os golpes do nosso leão ----
  function patada() {
    P.garraT = 0.28; P.garraCd = 0.45; P.rugeT = 0.2;
    P.vx += P.face * 420 * k;   // dá um salto pequenino para a frente
    sfx('kick');
    if (!E || E.estado !== 'luta') return;
    const s = escalaP();
    const d = dist(P.x, P.y, E.x, alvoY(E));
    const frente = (E.x - P.x) * P.face > -20 * k;
    if (d < 150 * s + 50 * escalaE(E.L) && frente) {
      bateE(6.5 * forcaAgora() * (P.forteAgua ? 1.3 : 1), P.face);
      brilhos(E.x - P.face * 20 * k, E.y - 10 * k, 8, ['#ffffff', '#ffd166'], 0.8);
    } else texto('🐾', P.x + P.face * 80 * s, P.y - 30 * s, '#ffffff');
  }
  function rugeLuta() {
    P.rugeCd = 3.5; P.rugeT = 0.9;
    sfx('roar'); G.shake = Math.max(G.shake || 0, 0.3);
    texto('ROAR!', P.x + P.face * 60 * k, P.y - 90 * k, '#ffd166', 1.4);
    if (E && E.estado === 'luta' && dist(P.x, P.y, E.x, E.y) < 460 * k) {
      E.tonto = 1.7; E.acao = null;
      tiros = tiros.filter(function (t) { return t.nosso; });
      bateE(4 * forcaAgora(), P.face, true);
      texto('💫 TONTO!', E.x, E.y - 80 * k, '#ffffff', 1.1);
      diz('Roar! Ficou tonto!', true);
    }
  }
  function superSalto() {
    P.super = 0; P.superSalto = true; P.saltoBateu = false;
    P.vy = -1150 * k;
    if (E) P.vx = clamp((E.x - P.x) / 1.1, -800 * k, 800 * k);
    sfx('tornado'); banner('⭐ SUPER SALTO DO LEÃO! ⭐', 1500); diz('Super salto!', true);
  }
  function aterraSuper() {
    if (!P.superSalto) return;
    P.superSalto = false;
    G.shake = Math.max(G.shake || 0, 0.5); sfx('roar');
    brilhos(P.x, chaoY - 10 * k, 24, ['#ffd166', '#ffb703', '#ffffff'], 1.3);
    if (E && E.estado === 'luta' && Math.abs(E.x - P.x) < 260 * k) { E.tonto = 1.5; bateE(24 * forcaAgora(), P.face); }
  }
  function trocaLeao() {
    P.leao = !P.leao; P.vy = 0; P.superSalto = false; raio = null;
    C.forma = P.leao ? 'leao' : 'dragao';
    sfx('magia');
    brilhos(P.x, P.y - 30 * k, 24, ['#ffd166', '#2ec27e', '#ffffff'], 1.1);
    banner(P.leao ? '🦁 Agora lutamos como LEÃO!' : '🐉 Outra vez dragão!', 1600);
    diz(P.leao ? 'Agora sou um leão! Roar!' : 'Outra vez dragão!', true);
  }
  function grandeFogo() {
    P.super = 0;
    raio = { t: 0, vida: 1.0, face: P.face, bateu: 0 };
    P.boca = 1.0;
    sfx('tornado'); G.shake = Math.max(G.shake || 0, 0.4);
    banner('⭐ GRANDE FOGO! ⭐', 1500);
    diz('Grande fogo!', true);
  }
  function atualizaRaio(dt) {
    raio.t += dt; raio.face = P.face;
    if (E && E.estado === 'luta' && raio.bateu < 6) {
      const s = escalaP(), by = P.y - 34 * s, alto = 70 * k * P.tam;
      if ((E.x - P.x) * raio.face > 0 && Math.abs(alvoY(E) - by) < alto + 40 * escalaE(E.L)) {
        raio.bateu += dt * 8;
        bateE(dt * 34 * forcaAgora(), raio.face, true);
      }
    }
    if (raio.t > raio.vida) raio = null;
  }

  function bateE(dano, dir, semInv) {
    if (!E || E.estado !== 'luta') return;
    if (!semInv && E.inv > 0) return;
    if (E.defende > 0) { dano *= 0.3; texto('🛡️', E.x, E.y - 60 * k, '#ffffff'); }
    if (luta.perde) { dano = Math.min(dano, 1); if (Math.random() < 0.35) texto('💪 forte demais!', E.x, E.y - 70 * k, '#ffd166', 0.9); }
    E.hp -= dano; E.flash = 0.12;
    if (!semInv) { E.inv = 0.12; E.vx += dir * 260 * k; }
    P.super = Math.min(100, P.super + dano * (semInv ? 0 : 1.6));
    if (!semInv) texto('-' + Math.max(1, Math.round(dano)), E.x + rnd(-20, 20) * k, E.y - 50 * k, '#ffdd57');
    if (E.hp <= 0 && !luta.perde) vence();
  }

  function bateP(dano, dir) {
    if (P.inv > 0 || P.descansa > 0) return;
    if (P.defende) { dano *= 0.25; texto('🛡️', P.x, P.y - 70 * k, '#ffffff'); sfx('escudo'); }
    else sfx('ouch');
    P.energia -= dano; P.flash = 0.15; P.inv = 0.55;
    P.vx += dir * 300 * k;
    if (P.energia <= 0) {
      P.energia = 0;
      if (luta.perde) { perdemos(); return; }
      P.descansa = 2.6; P.super = Math.min(100, P.super + 20);
      tiros = tiros.filter(function (t) { return t.nosso; });
      if (naCidade) { banner('🍖 O nosso dono deu-nos comida! Ñham!', 2200); diz('O nosso dono deu-nos comida!', true); sfx('nham'); }
      else { banner('😴 Descansa um bocadinho...', 2000); diz('Estou cansado... vou descansar um bocadinho.', true); }
    }
  }

  function atualizaE(dt) {
    const e = E, L = e.L, s = escalaE(L);
    const chao = L.tipo !== 'dragao';
    const yChao = chaoY - 36 * s;
    e.t += 0; // (o tempo da luta conta no atualizaLuta)
    e.asa += dt * 8;
    if (e.flash > 0) e.flash -= dt;
    if (e.inv > 0) e.inv -= dt;
    if (e.defende > 0) e.defende -= dt;
    if (e.ruge > 0) e.ruge -= dt;
    e.vx *= Math.pow(0.04, dt);

    if (e.estado === 'entra') {
      const ax = G.W * 0.72;
      e.x += (ax - e.x) * Math.min(1, dt * 2.5);
      if (chao) { e.y = yChao; e.passo += dt * 10; }
      e.face = -1;
      if (Math.abs(e.x - ax) < 8 * k) { e.estado = 'luta'; if (chao) { e.ruge = 0.8; sfx('roar'); } }
      return;
    }
    if (e.estado === 'amigo') {
      // fica a sorrir e vai sentar-se ao canto
      const ax = G.W - sa.r - 70 * k;
      e.x += (ax - e.x) * Math.min(1, dt * 1.5);
      e.y += ((chao ? yChao : chaoY - 40 * s) - e.y) * Math.min(1, dt * 2);
      e.face = -1;
      return;
    }
    if (e.estado === 'envergonhado') {
      e.x += 260 * k * dt; e.y -= 170 * k * dt; e.face = 1;
      return;
    }
    if (e.estado === 'sai') {   // o tigre que ganhou vai-se embora
      e.x += 200 * k * dt; e.face = 1; e.passo += dt * 10;
      return;
    }
    if (e.estado === 'dorme') return;
    if (e.tonto > 0) {   // 💫 tonto com o rugido: fica parado um bocadinho
      e.tonto -= dt; e.acao = null; e.noAr = false; e.vy = 0;
      if (chao) e.y = yChao;
      e.x = clamp(e.x + e.vx * dt, sa.l + 50 * k, G.W - sa.r - 50 * k);
      return;
    }

    // a lutar
    const dx = P.x - e.x;
    if (!e.acao) e.face = dx > 0 ? 1 : -1;
    const espera = P.descansa > 0;
    if (!e.acao) e.cd -= dt * (espera ? 0 : 1);

    if (L.tipo === 'dragao') {
      const lado = e.x > P.x ? 1 : -1;
      const ax = espera ? (lado > 0 ? G.W - sa.r - 100 * k : sa.l + 100 * k) : P.x + lado * 250 * k;
      const ay = espera ? G.H * 0.38 : P.y - 20 * k + Math.sin(tempo * 1.3) * 60 * k;
      if (!e.acao || e.acao.tipo === 'fogo') {
        e.vx += (clamp(ax - e.x, -1, 1) * Math.min(1, Math.abs(ax - e.x) / (80 * k)) * 170 * k - e.vx) * Math.min(1, dt * 3);
        e.vy += (clamp(ay - e.y, -1, 1) * Math.min(1, Math.abs(ay - e.y) / (80 * k)) * 150 * k - e.vy) * Math.min(1, dt * 3);
      }
      // às vezes defende-se do nosso fogo com as asas
      if (e.defende <= 0 && !e.acao && Math.random() < dt * 3) {
        const vem = tiros.some(function (t) { return t.nosso && dist(t.x, t.y, e.x, e.y) < 200 * k && (e.x - t.x) * t.vx > 0; });
        if (vem && Math.random() < L.bloq * 2.5) e.defende = 0.7;
      }
      if (!e.acao && e.cd <= 0) {
        const d = dist(P.x, P.y, e.x, e.y);
        if (d < 230 * k) e.acao = { tipo: 'garra', t: 0, avisa: 0.55 };
        else e.acao = { tipo: 'fogo', t: 0, avisa: 0.45, disparou: 0 };
        e.golpeou = false;
      }
      if (e.acao) atuaDragao(e, dt, s);
    } else {
      // o leão e o tigre andam no chão e saltam
      if (!e.noAr) {
        const ax = espera ? (e.x > P.x ? G.W - sa.r - 90 * k : sa.l + 90 * k) : P.x - Math.sign(dx || 1) * 150 * k;
        if (!e.acao) e.vx += (clamp(ax - e.x, -1, 1) * Math.min(1, Math.abs(ax - e.x) / (60 * k)) * (L.tipo === 'tigre' ? 210 : 180) * k - e.vx) * Math.min(1, dt * 4);
        e.y = yChao;
        if (Math.abs(e.vx) > 20 * k) e.passo += dt * 10;
      }
      if (!e.acao && e.cd <= 0) {
        const baixo = P.y > chaoY - 230 * k * P.tam;
        const d = Math.abs(dx);
        if (baixo && d < 200 * k) e.acao = { tipo: 'patada', t: 0, avisa: 0.5 };
        else if (Math.random() < 0.2) e.acao = { tipo: 'ruge', t: 0, avisa: 0.1 };
        else e.acao = { tipo: 'salto', t: 0, avisa: 0.55 };
        e.golpeou = false;
      }
      if (e.acao) atuaFelino(e, dt, s, yChao);
    }
    e.x += e.vx * dt;
    if (!chao || !e.noAr) { if (!chao) e.y += e.vy * dt; }
    e.x = clamp(e.x, sa.l + 50 * k, G.W - sa.r - 50 * k);
    if (!chao) e.y = clamp(e.y, sa.t + 140, chaoY - 40 * s);
    // não se sobrepõem
    const dd = dist(P.x, P.y, e.x, e.y), minD = 70 * k;
    if (dd < minD && dd > 0.01) {
      const px = (P.x - e.x) / dd, py = (P.y - e.y) / dd, emp = (minD - dd) * 0.5;
      P.x += px * emp; P.y += py * emp;
    }
  }

  function atuaDragao(e, dt, s) {
    const a = e.acao, L = e.L;
    a.t += dt;
    if (a.tipo === 'fogo') {
      if (a.t >= a.avisa && a.disparou < (L.tiros || 1)) {
        const st = a.avisa + a.disparou * 0.22;
        if (a.t >= st) {
          a.disparou++;
          const bx = e.x + e.face * 60 * s, by = e.y - 30 * s;
          const ang = Math.atan2(P.y - 20 * k - by, P.x - bx) + (L.tiros > 1 ? (a.disparou - 2) * 0.18 : 0);
          const v = 380 * k;
          tiros.push({ x: bx, y: by, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 13 * k, nosso: false, dano: L.dano, vida: 2.6, t: 0, cor: L.cor });
          sfx('whoosh');
        }
      }
      if (a.t > a.avisa + 0.25 * (L.tiros || 1) + 0.2) { e.acao = null; e.cd = rnd(L.cd[0], L.cd[1]); }
    } else {
      // garra: avisa, depois atira-se a nós
      if (a.t < a.avisa) { e.vx *= 0.9; e.vy *= 0.9; }
      else if (a.t < a.avisa + 0.3) {
        const ang = Math.atan2(P.y - e.y, P.x - e.x);
        e.vx = Math.cos(ang) * 520 * k; e.vy = Math.sin(ang) * 520 * k;
        if (!e.golpeou && dist(P.x, P.y, e.x, e.y) < 90 * k + 40 * s) { e.golpeou = true; bateP(L.dano * 1.3, e.face); }
      } else { e.acao = null; e.cd = rnd(L.cd[0], L.cd[1]); e.vx *= 0.3; e.vy *= 0.3; }
    }
  }

  function atuaFelino(e, dt, s, yChao) {
    const a = e.acao, L = e.L;
    a.t += dt;
    if (a.tipo === 'ruge') {
      if (a.t < 0.2 && e.ruge <= 0) { e.ruge = 1.0; sfx('roar'); G.shake = Math.max(G.shake || 0, 0.25); }
      if (a.t > 1.0) { e.acao = null; e.cd = rnd(L.cd[0], L.cd[1]) * 0.6; }
      return;
    }
    if (a.tipo === 'patada') {
      e.vx *= 0.85;
      if (a.t >= a.avisa && !e.golpeou) {
        e.golpeou = true;
        sfx('kick');
        const perto = Math.abs(P.x - e.x) < 150 * k + 40 * s && P.y > chaoY - 260 * k * P.tam && (P.x - e.x) * e.face > 0;
        if (perto) bateP(L.dano, e.face);
      }
      if (a.t > a.avisa + 0.35) { e.acao = null; e.cd = rnd(L.cd[0], L.cd[1]); }
      return;
    }
    // salto
    if (a.t < a.avisa) { e.vx *= 0.85; return; }
    if (!e.noAr && !a.saltou) {
      a.saltou = true; e.noAr = true;
      const alt = clamp(yChao - P.y + 40 * k, 120 * k, G.H * 0.8);
      const g = 1500 * k;
      e.vy = -Math.sqrt(2 * g * alt);
      const tVoo = (-e.vy / g) * 1.9;
      e.vx = clamp((P.x - e.x) / tVoo, -700 * k, 700 * k);
      sfx('boing');
    }
    if (e.noAr) {
      e.vy += 1500 * k * dt;
      e.y += e.vy * dt;
      if (!e.golpeou && dist(P.x, P.y, e.x, e.y - 10 * s) < 70 * k + 40 * s) { e.golpeou = true; bateP(L.dano * 1.2, e.face); }
      if (e.y >= yChao) { e.y = yChao; e.noAr = false; e.vx *= 0.3; e.acao = null; e.cd = rnd(L.cd[0], L.cd[1]); }
    }
  }

  function atualizaTiros(dt) {
    const lista = tiros.slice();
    for (let i = lista.length - 1; i >= 0; i--) {
      const t = lista[i];
      if (tiros.indexOf(t) < 0) continue;   // (uma luta que acabou já limpou o fogo)
      t.x += t.vx * dt; t.y += t.vy * dt; t.t += dt;
      if (Math.random() < dt * 30) parts.push({ x: t.x, y: t.y, vx: rnd(-30, 30) * k, vy: rnd(-30, 30) * k, t: 0, vida: 0.3, r: t.r * 0.6, cor: t.nosso ? '#ffb703' : (t.cor || '#ff6b6b'), grav: 0 });
      let fora = t.t > t.vida || t.x < -50 || t.x > G.W + 50 || t.y < -50 || t.y > chaoY + 10;
      if (!fora && t.nosso && E && E.estado === 'luta' && dist(t.x, t.y, E.x, alvoY(E)) < t.r + 48 * escalaE(E.L)) {
        bateE(t.dano, Math.sign(t.vx) || 1);
        brilhos(t.x, t.y, 8, ['#ffb703', '#e63946', '#ffd166'], 0.7);
        fora = true;
      }
      if (!fora && !t.nosso && dist(t.x, t.y, P.x, P.y - 20 * k) < t.r + 42 * escalaP()) {
        bateP(t.dano, Math.sign(t.vx) || 1);
        brilhos(t.x, t.y, 6, ['#ff6b6b', '#ffd166'], 0.6);
        fora = true;
      }
      if (fora) { const j = tiros.indexOf(t); if (j >= 0) tiros.splice(j, 1); }
    }
  }

  function vence() {
    const L = luta;
    E.estado = L.fim === 'envergonhado' ? 'envergonhado' : 'amigo';
    E.acao = null; E.noAr = false; E.vx = E.vy = 0;
    tiros = [];
    estrelas(3);
    if (E.estado === 'amigo') {
      sfx('magia'); coracoes(E.x, E.y - 40 * k, 8);
      banner('💚 ' + L.nome + ' É NOSSO AMIGO! 💚', 2600);
      diz(L.tipo === 'tigre' ? 'Ganhámos! O tigre agora é nosso amigo!' : 'Boa! Agora é nosso amigo!', true);
    } else {
      sfx('giggle');
      banner('😳 ' + L.nome + ' foi-se embora envergonhado!', 2600);
      diz('Ele foi-se embora a voar, envergonhado!', true);
    }
    fase = 'ganhou'; faseT = 2.8;
  }

  function perdemos() {
    fase = 'cansado'; faseT = 0;
    P.energia = 0; P.descansa = 0; P.defende = false; P.flash = 0; P.inv = 0; P.boca = 0; P.garraT = 0; raio = null; tiros = [];
    if (E) { E.estado = 'sai'; E.acao = null; E.noAr = false; E.ruge = 1.2; }
    sfx('roar'); G.shake = Math.max(G.shake || 0, 0.3);
    banner('😴 O tigre era forte demais... ficámos cansados.', 3000);
    diz('O tigre ganhou. Estamos muito cansados... precisamos de comida.', true);
  }

  function atualizaCansado(dt) {
    faseT += dt;
    P.flash = 0;
    P.vx = 0; P.vy = 0;
    P.y = Math.min(limitesP().y1, P.y + 220 * k * dt);
    if (E) atualizaE(dt);
    if (Math.random() < dt * 1.2) texto('💤', P.x + 30 * k, P.y - 60 * k, '#ffffff', 1.2);
    if (faseT > 4.2) { passo++; comecaPasso(); }
  }

  function atualizaDono(dt) {
    faseT += dt;
    // o dragão cansado fica bem à vista, do lado esquerdo
    P.x += (Math.max(sa.l + 80 * k, G.W * 0.16) - P.x) * Math.min(1, dt * 2); P.face = 1;
    P.y = Math.min(limitesP().y1, P.y + 200 * k * dt);
    const comeu = comidas.filter(function (f) { return f.comido; }).length;
    if (comeu < comidas.length || !comidas.length) {
      if (Math.random() < dt * 0.8) texto('💤', P.x + 30 * k, P.y - 60 * k, '#ffffff', 1.1);
    }
    // o dono chega a andar
    if (!D.chegou) {
      D.x += (D.alvo - D.x > 0 ? -1 : -1) * 150 * k * dt;
      D.passo += dt * 9;
      if (D.x <= D.alvo) { D.x = D.alvo; D.chegou = true; poeComidas(); banner('🍖 Toca na comida!', 2600); diz('Toca na comida para o dragão comer!', true); }
    }
    if (carregou('come')) {
      const f = comidas.find(function (q) { return !q.comido && q.voa < 0 && q.aparece <= 0; });
      if (f) comeComida(f);
    }
    const s = escalaP();
    const bx = P.x + P.face * 66 * s, by = P.y - 30 * s;
    comidas.forEach(function (f) {
      if (f.aparece > 0) { f.aparece -= dt; return; }
      if (f.voa >= 0 && !f.comido) {
        f.voa += dt * 2.2;
        const q = Math.min(1, f.voa);
        f.dx = f.x + (bx - f.x) * q; f.dy = f.y + (by - f.y) * q - Math.sin(q * Math.PI) * 90 * k;
        P.boca = 0.3;
        if (q >= 1) {
          f.comido = true; sfx('nham');
          P.tam = Math.min(1.3, P.tam + 0.06); P.energia = Math.min(100, P.energia + 22);
          brilhos(bx, by, 12, ['#ffd166', '#2ec27e', '#ffffff'], 0.9);
          texto('💪 MAIS FORTE!', P.x, P.y - 90 * k, '#ffd166', 1.1);
        }
      }
    });
    if (comidas.length && comidas.every(function (f) { return f.comido; })) {
      if (!D.fim) {
        D.fim = faseT;
        P.tam = 1.3; P.energia = 100;
        sfx('suit'); G.shake = Math.max(G.shake || 0, 0.3);
        brilhos(P.x, P.y - 30 * k, 30, ['#ffd166', '#2ec27e', '#ff6b6b', '#ffffff'], 1.4);
        banner('💪 ESTAMOS MAIS FORTES! 💪', 2600);
        diz('Obrigado, dono! Estamos mais fortes! Agora vamos ao tigre!', true);
      }
      P.y = Math.max(limitesP().y0 + 40 * k, P.y - 120 * k * dt);
      P.asa += dt * 9;
      if (faseT - D.fim > 3.2) { passo++; comecaPasso(); }
    }
  }

  function atualizaVoa(dt) {
    voaT += dt;
    P.asa += dt * 9;
    const W = G.W;
    if (voaT < 3.6) {
      P.x += (W * 0.5 - P.x) * Math.min(1, dt * 1.5);
      P.y += (G.H * 0.38 - P.y) * Math.min(1, dt * 1.5);
      P.face = 1;
    } else if (voaT < 4.6) {
      P.y += (chaoY - 40 * escalaP() - P.y) * Math.min(1, dt * 3);
    } else if (!P.virou) {
      P.virou = true;
      sfx('magia'); G.shake = Math.max(G.shake || 0, 0.2);
      brilhos(P.x, P.y - 20 * k, 40, ['#ffd166', '#2ec27e', '#c77dff', '#ffffff'], 1.5);
      banner('🐶 Agora somos um CÃO para sempre! O cão do nosso dono!', 3200);
      diz('Uau! Agora somos um cão! O cão do nosso dono, para sempre!', true);
    }
    if (voaT > 6.4) { P.virou = false; C = null; D = null; entraCidade(true); estrelas(5); }
  }

  /* ---------- a cidade ---------- */
  function atualizaCidade(dt) {
    const v = volante();
    C.transT = Math.max(0, C.transT - dt);
    if (C.ladraT > 0) C.ladraT -= dt;
    if (C.turboCd > 0) C.turboCd -= dt;
    if (C.turboT > 0) C.turboT -= dt;
    if (C.gruta) { atualizaGruta(dt); return; }
    const noMar = emAgua(C.x);
    const x0 = C.x;
    if (C.fundo == null) C.fundo = 0;
    if (C.forma === 'golfinho') {
      // 🐬 o golfinho: nada muito depressa, salta fora de água e faz piruetas
      C.vx = (C.vx || 0) + (v.x * 560 - (C.vx || 0)) * Math.min(1, dt * 4);
      if (carregou('salta') && C.fundo <= 5 && C.h <= 0) {
        C.fundo = 0; C.vh = 780 + Math.min(200, Math.abs(C.vx) * 0.3); C.rot = 0; sfx('whee'); splash(C.x, 14);
        C.piruetas = (C.piruetas || 0) + 1;
        texto(C.piruetas % 3 === 0 ? 'SUPER PIRUETA!' : 'PIRUETA!', sx(C.x), chaoY - 160 * k - camY, '#caf0f8', 1.2);
      }
      if (C.h > 0 || C.vh > 0) {
        C.vh -= 1500 * dt; C.h += C.vh * dt; C.rot = (C.rot || 0) + dt * 9;
        if (C.h <= 0) { C.h = 0; C.vh = 0; C.rot = 0; splash(C.x, 16); estrelas(1); }
      } else mergulho(dt, v, 320);
      if (carregou('ladra')) { sfx('beep'); texto('🎵 IIII-IIII!', sx(C.x) + C.face * 40 * k, chaoY + (C.fundo - 60) * k - camY, '#ffffff', 1.1); brincaMar(); }
      if (Math.abs(C.vx) > 200 && C.h <= 0 && C.fundo <= 0 && Math.random() < dt * 20) espuma(C.x - C.face * 40, 0.6);
    } else if (animal() && C.mota) {
      // 🚤 a mota de água: corre muito, salta nas ondas e 💨 turbo
      const vel = C.turboT > 0 ? V_TURBO : V_MOTA;
      C.vx = (C.vx || 0) + (v.x * vel - (C.vx || 0)) * Math.min(1, dt * 3);
      if (C.turboT > 0 && Math.abs(v.x) < 0.2) C.vx += C.face * V_TURBO * dt * 2;
      if (carregou('turbo') && !(C.turboCd > 0)) { C.turboT = 1.1; C.turboCd = 2; sfx('vroom'); diz('Turbo! Vrum!'); }
      if (carregou('salta') && C.h <= 0) { C.vh = 600; sfx('whee'); }
      if (carregou('mota')) { C.mota = false; D.cx = C.x - C.face * 60; sfx('splash'); diz('Splash! Agora estamos a nadar, eu e o dono!'); }
      C.vh -= 1500 * dt; C.h += C.vh * dt;
      if (C.h <= 0) { if (C.vh < -200) splash(C.x, 14); C.h = 0; C.vh = 0; }
      if (Math.abs(C.vx) > 120 && C.h <= 0 && Math.random() < dt * 30) espuma(C.x - C.face * 40, Math.abs(C.vx) / V_MOTA);
    } else if (animal()) {
      const leao = C.forma === 'leao';
      // no mar nada-se (mais devagar); o leão corre mais e na água fica mais forte ("ir à água mais forte")
      if (!leao || noMar) C.agachado = false;
      if (leao && !noMar && carregou('esconde')) {
        C.agachado = !C.agachado; sfx(C.agachado ? 'hop' : 'whoosh');
        if (C.agachado) { diz(atrasArbusto(C.x) ? 'Escondido na erva! Devagarinho...' : 'Agachado! Vai para trás de um arbusto 🌿', true); if (!avisos.caca) { avisos.caca = true; banner('🌿 Escondido e devagar, as gazelas não te veem! Perto delas: ⬆ SALTA!', 3000); } }
      }
      const vel = noMar ? (leao ? 270 : 150) : (leao ? (C.agachado ? 110 : 310) : 230);
      if (!(C.pulo && C.h > 0)) C.vx = (C.vx || 0) + (v.x * vel - (C.vx || 0)) * Math.min(1, dt * 10);
      if (leao && noMar && !avisos.leaoAgua) { avisos.leaoAgua = true; banner('💪 O leão na água fica MAIS FORTE!', 2400); diz('Na água o leão fica mais forte!', true); }
      mergulho(dt, v, leao ? 260 : 190);
      if (carregou('salta') && C.h <= 0 && C.fundo <= 0) {
        if (leao && !noMar) {
          // 🦁 o pulo de caça: grande e para a frente
          const alvo = gaz.filter(function (g) { return !g.laco && !g.escapou && (g.x - C.x) * C.face > -20 && Math.abs(g.x - C.x) < 420; })
            .sort(function (a, b) { return Math.abs(a.x - C.x) - Math.abs(b.x - C.x); })[0];
          if (alvo) C.face = alvo.x > C.x ? 1 : -1;
          C.vh = 640; C.vx = C.face * (alvo ? clamp(Math.abs(alvo.x - C.x) * 1.15, 260, 640) : 520);
          C.pulo = true; C.puloApanhou = false; C.agachado = false;
          sfx('boing'); texto('ROAR!', sx(C.x) + C.face * 40 * k, chaoY - 130 * k - camY, '#ffd166', 1.1);
        } else { C.vh = noMar ? 380 : (leao ? 620 : 520); sfx(noMar ? 'splash' : 'hop'); }
      }
      if (carregou('ladra')) { if (leao) ruge(); else ladra(); if (noMar) brincaMar(); }
      if (carregou('mota') && pertoAgua(C.x) && C.fundo <= 5) {
        C.fundo = 0;
        C.mota = true; C.x = praAgua(C.x); C.face = C.x < ILHA0 + 10 && C.x > ILHA0 - 200 ? -1 : 1; C.vx = 0;
        sfx('vroom'); splash(C.x, 16);
        banner('🚤 A MOTA DE ÁGUA! O dono vem connosco!', 2000); diz('Uma mota de água! Anda, dono, vamos depressa!', true);
      }
      C.vh -= 1500 * dt; C.h += C.vh * dt;
      if (C.h <= 0) {
        if (noMar && C.vh < -200) splash(C.x, 8);
        C.h = 0; C.vh = 0;
        if (C.pulo) { C.pulo = false; C.vx *= 0.3; if (!C.puloApanhou) falhouPulo(); }
      }
      if (noMar && !C.noMar) { splash(C.x, 12); diz(leao ? 'Splash! O leão a nadar!' : 'Splash! Estamos no mar!'); }
      if (noMar && Math.abs(C.vx) > 40 && Math.random() < dt * 8) espuma(C.x - C.face * 20, 0.4);
    } else {
      const vel = 320;
      C.vx = (C.vx || 0) + (v.x * vel - (C.vx || 0)) * Math.min(1, dt * 6);
      C.vh = (C.vh || 0) + (-v.y * vel - (C.vh || 0)) * Math.min(1, dt * 6);
      // 🐉 os dragões nadam: à superfície e a mergulhar
      if (C.fundo > 0) { C.h = 0; C.vh = 0; }
      C.h = clamp(C.h + C.vh * dt, 0, Math.max(120, (chaoY - sa.t - 160) / k));
      if (noMar && C.h <= 1) {
        if (!C.nadaDragao) { C.nadaDragao = true; if (!avisos.dragaoNada) { avisos.dragaoNada = true; banner('🐉 Os dragões também nadam! ⬇ para mergulhar', 2400); } splash(C.x, 12); }
        mergulho(dt, v, 220);
        if (Math.abs(C.vx) > 60 && C.fundo <= 0 && Math.random() < dt * 8) espuma(C.x - C.face * 30, 0.5);
      } else C.nadaDragao = false;
      if (carregou('fogo') && C.fundo > 0) {   // debaixo de água o fogo sai em bolhas
        for (let i = 0; i < 8; i++) bolha(C.x + C.face * (60 + i * 14), C.fundo + rnd(-10, 10));
        sfx('splash'); brincaMar();
      } else if (carregou('fogo')) {
        if (noMar) brincaMar();
        sfx('whoosh');
        const sx0 = G.W / 2 + (C.x - camx) * k + C.face * 70 * k * 1.1, sy0 = chaoY - C.h * k - 60 * k;
        tiros.push({ x: sx0, y: sy0, vx: C.face * 600 * k, vy: -40 * k, r: 13 * k, nosso: true, dano: 0, vida: 0.7, t: 0, enfeite: true });
      }
    }
    if (Math.abs(v.x) > 0.2) C.face = v.x > 0 ? 1 : -1;
    C.x = clamp(C.x + C.vx * dt, C.mota || C.forma === 'golfinho' ? MAR + 40 : 40, 1e9);   // "a água nunca acaba": o mar não tem fim
    if (C.forma === 'golfinho' && !emAgua(C.x)) {   // o golfinho não sai da água
      C.x = emAgua(x0) ? x0 : praAgua(x0); C.vx = 0;
      if (!avisos.golfTerra || tempo - avisos.golfTerra > 6) { avisos.golfTerra = tempo; diz('O golfinho fica na água! Carrega no 🔄 para sair.', true); }
    }
    if (C.mota && naIlha(C.x)) {   // a mota chega à praia da ilha
      C.mota = false; C.x = C.vx > 0 ? ILHA0 + 60 : ILHA1 - 60; C.vx = 0; C.h = 0; C.vh = 0;
      D.cx = C.x - C.face * 60; sfx('splash');
    }
    if (naIlha(C.x) && !C.naIlha) {
      ilhaEst.bau = false; ilhaEst.ovo = false; ilhaEst.bebe = null;
      banner('🏝️ A ILHA! Há um tesouro 🗝️ e uma gruta 🔦 para descobrir!', 2800);
      diz('Chegámos à ilha! Vamos descobrir o tesouro e a gruta!', true);
      sfx('magia');
    }
    C.naIlha = naIlha(C.x);
    if (C.naIlha) olhaIlha();
    if (carregou('golfinho') && emAgua(C.x) && C.forma !== 'golfinho') transformaCidade(false, 'golfinho');
    if (carregou('bau') && naIlha(C.x) && Math.abs(C.x - BAU_X) < 100 && !ilhaEst.bau) abreBau();
    if (carregou('gruta') && naIlha(C.x) && Math.abs(C.x - GRUTA_X) < 110) entraGruta();
    atualizaLeao(dt);
    atualizaCaes(dt);
    C.noMar = emAgua(C.x);
    if (Math.abs(C.vx) > 15) C.passo += dt * Math.abs(C.vx) / 22;
    C.cauda += dt * (Math.abs(C.vx) > 15 ? 14 : 8);
    if (carregou('trans') && C.transT <= 0) transformaCidade();
    if (carregou('porta') && Math.abs(C.x - CASA_X) < 90 && C.h < 5) { if (C.forma !== 'cao') transformaCidade(true, 'cao'); sfx('door'); entraCasa(); return; }
    // os tiros de enfeite (o fogo na cidade) desaparecem sozinhos
    for (let i = tiros.length - 1; i >= 0; i--) {
      const t = tiros[i]; t.x += t.vx * dt; t.y += t.vy * dt; t.t += dt;
      if (Math.random() < dt * 30) parts.push({ x: t.x, y: t.y, vx: rnd(-30, 30) * k, vy: rnd(-30, 30) * k, t: 0, vida: 0.3, r: t.r * 0.6, cor: '#ffb703', grav: 0 });
      if (t.t > t.vida) { brilhos(t.x, t.y, 6, ['#ffb703', '#ff6b6b', '#ffd166'], 0.6); tiros.splice(i, 1); }
    }
    // o dono anda atrás de nós
    // o dono vem connosco: na mota de água vai sentado atrás, no mar nada ao nosso lado
    if (C.mota) { D.cx = C.x - C.face * 22; D.face = C.face; }
    else {
      D.fundo = (D.fundo || 0) + ((C.fundo || 0) - (D.fundo || 0)) * Math.min(1, dt * 3);
      const ax = C.x - C.face * 75;
      const dd = ax - D.cx;
      const vd = Math.max(200, Math.abs(C.vx) * 1.1);
      if (Math.abs(dd) > 8) { D.cx += Math.sign(dd) * Math.min(Math.abs(dd), vd * dt); D.passo += dt * 9; D.face = Math.sign(dd); }
    }
    // a câmara
    const meio = G.W / 2 / k;
    const alvo = Math.max(meio, C.x + C.face * 40);
    camx += (alvo - camx) * Math.min(1, dt * 4);
    const alvoY = Math.max(0, chaoY + (C.fundo || 0) * k - G.H * 0.55);
    camY += (alvoY - camY) * Math.min(1, dt * 4);
    // de vez em quando há uma luta nova (o jogo nunca acaba)
    lutaT -= dt;
    if (lutaT <= 0) { lutaT = rnd(40, 65); C.forteAgua = C.forma === 'leao' && emAgua(C.x); if (C.forma !== 'leao') C.forma = 'dragao'; C.mota = false; C.fundo = 0; camY = 0; lutaNaCidade(); }
  }

  function adota(i) {
    if (caes.indexOf(i) >= 0) return;
    caes.push(i); grava('lutaDragoesCaes', caes.join(','));
    const cd = CAES[i];
    caesPos[caes.length - 1] = { x: cd.x != null ? cd.x : C.x, h: 0, vh: 0, passo: 0 };
    sfx('magia'); estrelas(2);
    coracoes(fase === 'casa' ? G.W * 0.53 : sx(cd.x != null ? cd.x : C.x), chaoY - 60 * k - (fase === 'casa' ? 0 : camY), 6);
    if (caes.length >= CAES.length) {
      festaT = 6; estrelas(10); sfx('tornado');
      banner('🎉 TEMOS TODOS OS CACHORRINHOS! 🐶 ' + CAES.length + ' de ' + CAES.length + ' — FESTA! 🎉', 4000);
      diz('Temos todos os cachorrinhos! Vamos fazer uma festa!', true);
    } else {
      banner('🐶 Encontrámos o ' + cd.nome + '! Fica connosco para sempre! (' + caes.length + ' de ' + CAES.length + ')', 2600);
      diz('Olá ' + cd.nome + '! Agora és nosso para sempre!', true);
    }
  }
  function atualizaCaes(dt) {
    // encontrar um cachorrinho perdido: só o cão é que o pode adotar
    CAES.forEach(function (cd, i) {
      if (cd.x == null || caes.indexOf(i) >= 0 || Math.abs(C.x - cd.x) > 70 || C.h > 20 || C.fundo > 30) return;
      if (C.forma === 'cao') adota(i);
      else if (!avisos.caoBebe || tempo - avisos.caoBebe > 8) { avisos.caoBebe = tempo; diz('Um cachorrinho! Vira cão 🐶 para ficar com ele!', true); texto('🐶❓', sx(cd.x), chaoY - 110 * k - camY, '#ffffff', 1.1); }
    });
    // os nossos cachorrinhos seguem o cão em fila (se não formos cão, ficam à espera)
    caes.forEach(function (ci, n) {
      if (!caesPos[n]) caesPos[n] = { x: C.x - C.face * (70 + n * 40), h: 0, vh: 0, passo: 0 };
      const cp = caesPos[n];
      if (C.forma === 'cao') {
        const ax = C.x - C.face * (70 + n * 42);
        const vmax = Math.max(260, Math.abs(C.vx || 0) * 1.15);
        const dd = ax - cp.x;
        if (Math.abs(dd) > 5) { cp.x += Math.sign(dd) * Math.min(Math.abs(dd), vmax * dt); cp.passo += dt * 14; cp.face = Math.sign(dd); }
        else cp.face = C.face;
      }
      if (cp.h > 0 || cp.vh > 0) { cp.vh -= 1500 * dt; cp.h += cp.vh * dt; if (cp.h <= 0) { cp.h = 0; cp.vh = 0; } }
      else if (!emAgua(cp.x) && Math.random() < dt * (festaT > 0 ? 3 : 0.25)) cp.vh = festaT > 0 ? 420 : 240;   // brincam aos saltinhos
    });
    if (festaT > 0) {
      festaT -= dt;
      if (Math.random() < dt * 10) brilhos(rnd(0, G.W), rnd(G.H * 0.1, G.H * 0.5), 10, ['#ffd166', '#2ec27e', '#4cc9f0', '#f72585', '#ffffff'], 1.2);
    }
  }
  function pertoAgua(x) { return emAgua(x) || emAgua(x + 140) || emAgua(x - 140); }
  function praAgua(x) {
    if (emAgua(x)) return Math.max(x, MAR + 60);
    if (naIlha(x)) return x - ILHA0 < ILHA1 - x ? ILHA0 - 60 : ILHA1 + 60;
    return MAR + 60;
  }
  // 🤿 mergulhar (cão, leão, dragão e golfinho): quanto mais longe da terra, mais fundo dá para ir
  function mergulho(dt, v, vel) {
    const agua = emAgua(C.x) && C.x > MAR + 40;
    const quer = agua && C.h <= 1 && (segura('desce') || v.y > 0.35) ? 1 : (C.fundo > 0 && (v.y < -0.35 || carregou('salta')) ? -1 : 0);
    if (quer > 0 && C.fundo <= 0) { splash(C.x, 10); if (!C.mergulhou) { C.mergulhou = true; banner('🤿 Debaixo de água! Quanto mais longe, mais fundo!', 2400); } diz('Vamos para debaixo de água!'); }
    const fm = agua ? fundoMax(C.x) - 45 : 0;
    C.fundo = clamp(C.fundo + quer * vel * dt + (!agua ? -300 * dt : 0), 0, Math.max(0, fm));
    if (C.fundo > 0 && quer < 0 && C.fundo < 6) { C.fundo = 0; splash(C.x, 8); }
    if (C.fundo > 0) {
      C.h = 0; C.vh = 0;
      if (Math.random() < dt * 4) bolha(C.x + C.face * 30, C.fundo + 30);
      if (fm > 500 && avisoFundo < 1) { avisoFundo = 1; banner('🌊 Cada vez mais fundo! Olha os animais grandes!', 2400); }
      if (fm > 900 && avisoFundo < 2) { avisoFundo = 2; banner('🐋 Tão fundo! Aqui vivem as baleias!', 2400); }
      olhaBichos();
    }
  }
  // 🏝️ a ilha: o tesouro, a gruta e os animais amigos
  function abreBau() {
    ilhaEst.bau = true; estrelas(5); sfx('magia'); G.shake = Math.max(G.shake || 0, 0.2);
    const x = sx(BAU_X), y = chaoY - 40 * k - camY;
    brilhos(x, y, 30, ['#ffd166', '#ffb703', '#ffffff', '#4cc9f0'], 1.3);
    ['🪙', '💎', '🪙', '👑', '🪙'].forEach(function (ic, i) { texto(ic, x + (i - 2) * 30 * k, y - 40 * k - i * 6 * k, '#ffffff', 1.4); });
    banner('💰 O TESOURO DA ILHA! Moedas, brilhantes e uma coroa!', 2600);
    diz('Encontrámos o tesouro! Moedas, brilhantes e uma coroa!', true);
  }
  function entraGruta() {
    C.gruta = true; C.grutaT = 0; sfx('door');
    banner('🔦 A GRUTA! Está escuro... mas há brilhantes!', 2400);
    diz('Estamos na gruta! Olha os brilhantes! E um ovo!', true);
  }
  function atualizaGruta(dt) {
    C.grutaT += dt;
    if (carregou('sair')) { C.gruta = false; sfx('door'); diz('Saímos da gruta!'); return; }
    if (carregou('eco')) {
      sfx('beep');
      ['OLÁ!', 'olá...', 'olá...', 'olá'].forEach(function (t2, i) { texto(t2, G.W * (0.35 + i * 0.12), G.H * (0.3 + i * 0.06), '#ffffff', 1.3 - i * 0.2); });
    }
    if (carregou('ovo') && !ilhaEst.ovo) {
      ilhaEst.ovo = true;
      const ci = Math.floor(rnd(0, CORES_CIDADE.length));
      ilhaEst.bebe = { ci: ci, t: 0 };
      amigosCidade++; amigosLista.push(String(ci));
      grava('lutaDragoesAmigos', amigosCidade); grava('lutaDragoesAmigosLista', amigosLista.join(','));
      sfx('magia'); estrelas(3);
      brilhos(G.W * 0.5, G.H * 0.62, 30, ['#ffd166', '#ffffff', CORES_CIDADE[ci].cor], 1.2);
      coracoes(G.W * 0.5, G.H * 0.55, 6);
      banner('🐣 Nasceu um dragão bebé! Vai viver connosco na cidade!', 2800);
      diz('Nasceu um dragão bebé! Olá, bebé!', true);
    }
    if (ilhaEst.bebe) ilhaEst.bebe.t += dt;
  }
  function olhaIlha() {
    ILHA_BICHOS.forEach(function (b) {
      if (Math.abs(b.x - C.x) > 120) return;
      if (viuBicho[b.ic] && tempo - viuBicho[b.ic] < 20) return;
      viuBicho[b.ic] = tempo; b.feliz = 2;
      diz('Olá, ' + b.nome + '!', true);
      coracoes(sx(b.x), chaoY - (40 + b.alto) * k - camY, 3);
    });
  }
  // 🐟 lutar a brincar com os animais do mar: 3 toques e ficam amigos (e vêm connosco)
  function brincaMar() {
    if (!emAgua(C.x)) return;
    const perto = bichosDoMar(C.x - 260, C.x + 260, tempo).filter(function (b) {
      return NOME_BICHO[b.ic] && !amigosMar[b.id] && Math.abs(b.x - C.x) < 230 && Math.abs(b.d - (C.fundo || 0)) < 230;
    });
    if (!perto.length) return;
    const b = perto[0];
    brinca[b.id] = (brinca[b.id] || 0) + 1;
    const x = sx(b.x), y = chaoY + b.d * k - camY;
    sfx('kick');
    texto(brinca[b.id] < 3 ? '💥 a brincar!' : '💚', x, y - 40 * k, '#ffffff', 1.1);
    C.vx = (C.vx || 0) - C.face * 180;   // empurra a brincar
    if (brinca[b.id] >= 3) {
      amigosMar[b.id] = true;
      segueMar.push(b.ic); if (segueMar.length > 6) segueMar.shift();
      grava('lutaDragoesMar', segueMar.join(','));
      sfx('magia'); coracoes(x, y - 30 * k, 6); estrelas(2);
      const nome = NOME_BICHO[b.ic];
      banner('💚 ' + nome.charAt(0).toUpperCase() + nome.slice(1) + ' ficou nosso amigo e vem connosco!', 2600);
      diz('Agora ' + nome + ' é nosso amigo!', true);
    }
  }
  // 🦁 quando somos leão: os leõezinhos seguem-nos e há gazelas para apanhar a brincar
  function atualizaLeao(dt) {
    const leao = C.forma === 'leao' && !C.mota;
    if (leao && !cubs.length) {
      cubs = [0, 1, 2].map(function (i) { return { x: C.x - C.face * (70 + i * 45), h: 0, vh: 0 }; });
      if (!avisos.cubs) { avisos.cubs = true; banner('🐱 Os nossos gatinhos leões vêm connosco!', 2400); diz('Os nossos gatinhos vêm connosco!', true); }
    }
    if (!leao) cubs = [];
    cubs.forEach(function (cb, i) {
      const ax = C.x - C.face * (80 + i * 48);
      cb.x += (ax - cb.x) * Math.min(1, dt * (3 - i * 0.5));
      cb.passo = (cb.passo || 0) + dt * 12;
      if (cb.h > 0 || cb.vh > 0) { cb.vh -= 1500 * dt; cb.h += cb.vh * dt; if (cb.h <= 0) { cb.h = 0; cb.vh = 0; } }
      else if (Math.random() < dt * 0.4 && !emAgua(cb.x)) cb.vh = 300;
    });
    // as gazelas (só em terra: na rua e na ilha)
    if (leao && !emAgua(C.x)) {
      const livres = gaz.filter(function (g) { return !g.laco && !g.escapou; }).length;
      if (livres < 2 && Math.random() < dt * 0.5) {
        const gx = C.x + (Math.random() < 0.7 ? C.face : -C.face) * rnd(550, 850);
        if (!emAgua(gx) && gx > 80 && !(gx > MAR - 250 && gx < MAR + 10)) {
          gaz.push({ x: gx, vx: 0, face: Math.random() < 0.5 ? 1 : -1, passo: 0, laco: false, estado: 'pasta', alerta: 0, fogeT: 0 });
          if (!avisos.gaz) { avisos.gaz = true; banner('🦌 Gazelas! 🌿 Esconde-te, aproxima-te devagar e ⬆ SALTA!', 3000); diz('Olha, gazelas! Escondemo-nos e depois saltamos!', true); }
        }
      }
    }
    // o salto apanha a gazela (a brincar: fica com um laço e vem connosco)
    if (C.pulo && C.h > 0 && !C.puloApanhou) {
      gaz.forEach(function (g) {
        if (C.puloApanhou || g.laco || g.escapou || Math.abs(g.x - C.x) > 75) return;
        C.puloApanhou = true; apanhaGazela(g);
      });
    }
    if (!leao) gaz = gaz.filter(function (g) { return g.laco; });
    let fila = 0;
    gaz.forEach(function (g) {
      g.passo += dt * (Math.abs(g.vx) > 20 ? 12 : 2);
      if (g.laco) {
        // já é nossa amiga: vem atrás de nós (mas não entra no mar)
        fila++;
        let ax = C.x - C.face * (230 + fila * 60);
        if (emAgua(ax)) ax = g.x;   // fica à beira da água à nossa espera
        g.vx = clamp((ax - g.x) * 3, -360, 360);
      } else if (g.escapou) {
        // escapou: vai a correr esconder-se e desaparece
        g.vx = Math.sign(g.vx || 1) * 380; g.some = (g.some || 0) + dt;
      } else {
        const dx = g.x - C.x, d = Math.abs(dx);
        // o leão vê-se? escondido (agachado atrás da erva) e devagar não se vê
        const devagar = Math.abs(C.vx || 0) < 130;
        const visto = leao && !C.pulo && (!C.agachado || (!atrasArbusto(C.x) && !devagar) || d < 70);
        if (g.estado === 'foge') {
          // 🏃 a perseguição: foge a correr; se se afastar muito, escapa
          g.fogeT += dt;
          const vf = g.fogeT < 5 ? 300 : 230;   // ao fim de um bocado cansa-se
          g.vx = Math.sign(dx || 1) * vf;
          if (d > 950) {
            g.escapou = true; sfx('whoosh');
            banner('🦌 A gazela fugiu e foi esconder-se! Tenta outra vez 🌿', 2400);
            diz('Ela fugiu! Vamos tentar outra vez, escondidos!', true);
          } else if (g.fogeT > 14) { g.estado = 'pasta'; g.alerta = 0; }
        } else {
          const meioVisto = leao && C.agachado && !atrasArbusto(C.x) && d < 300;   // agachado mas à vista: fica desconfiada
          if (visto && d < 450) g.alerta += dt * (d < 200 ? 2.5 : 1);
          else if (meioVisto) g.alerta += dt * 0.45;
          else g.alerta = Math.max(0, g.alerta - dt * 0.6);
          g.estado = g.alerta > 0.3 ? 'desconfia' : 'pasta';
          if (g.estado === 'desconfia') { g.vx *= Math.pow(0.05, dt); g.face = dx > 0 ? -1 : 1; }   // olha para nós
          else { g.vx = Math.sin(tempo * 0.4 + g.x) * 25; }   // a pastar devagarinho
          if (g.alerta > 1.3 || (visto && d < 150)) comecaFuga(g, false);
        }
      }
      const nx = g.x + g.vx * dt;
      if (emAgua(nx) || nx < 60 || (!g.laco && nx > MAR - 220 && nx < MAR + 10)) {
        g.vx = 0;   // encurralada: fica parada a olhar para nós
        if (g.escapou) g.some = 9;
      } else g.x = nx;
      if (Math.abs(g.vx) > 10) g.face = g.vx > 0 ? 1 : -1;
    });
    // as gazelas que ficaram muito para trás vão para casa (e as que escaparam desaparecem)
    gaz = gaz.filter(function (g) { return Math.abs(g.x - C.x) < 2500 && !(g.escapou && g.some > 1.6); });
    while (gaz.filter(function (g) { return g.laco; }).length > 5) { const i = gaz.findIndex(function (g) { return g.laco; }); gaz.splice(i, 1); }
  }
  function apanhaGazela(g) {
    g.laco = true; g.estado = 'amiga'; gazelasAmigas++; grava('lutaDragoesGazelas', gazelasAmigas);
    sfx('magia'); estrelas(2); coracoes(sx(g.x), chaoY - 60 * k - camY, 5);
    banner('🎀 Apanhámos a gazela a brincar! Agora é nossa amiga! (' + gazelasAmigas + ')', 2200);
    diz('Apanhei! Agora és nossa amiga!', true);
  }
  function comecaFuga(g, falhou) {
    if (g.estado === 'foge') return;
    g.estado = 'foge'; g.fogeT = 0; sfx('whoosh');
    texto('💨', sx(g.x), chaoY - 110 * k - camY, '#ffffff', 1.2);
    if (!avisos.fuga || tempo - avisos.fuga > 8) {
      avisos.fuga = tempo;
      banner(falhou ? '💨 Falhou! A gazela foge — corre atrás dela e ⬆ salta outra vez!' : '👀 Viu-nos! Foge a correr — atrás dela!', 2200);
      diz(falhou ? 'Falhei! Corre atrás dela!' : 'Ela viu-nos! Atrás dela!', true);
    }
  }
  function falhouPulo() {
    gaz.forEach(function (g) { if (!g.laco && !g.escapou && Math.abs(g.x - C.x) < 500) comecaFuga(g, true); });
  }
  function splash(wx, n) {
    sfx('splash');
    const x = G.W / 2 + (wx - camx) * k;
    for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-20, 20) * k, y: chaoY - 4 * k - camY, vx: rnd(-140, 140) * k, vy: rnd(-320, -120) * k, t: 0, vida: rnd(0.4, 0.8), r: rnd(3, 7) * k, cor: ['#ffffff', '#90e0ef', '#caf0f8'][i % 3], grav: 1 });
  }
  function espuma(wx, f) {
    const x = G.W / 2 + (wx - camx) * k;
    parts.push({ x: x, y: chaoY - 6 * k - camY, vx: rnd(-60, 60) * k, vy: rnd(-200, -60) * k * f, t: 0, vida: rnd(0.3, 0.6), r: rnd(3, 6) * k, cor: Math.random() < 0.5 ? '#ffffff' : '#caf0f8', grav: 1 });
  }
  function ruge() {
    C.ladraT = 0.6; sfx('roar'); G.shake = Math.max(G.shake || 0, 0.15);
    const sx0 = G.W / 2 + (C.x - camx) * k, sy0 = chaoY - C.h * k - 80 * k - camY + (C.fundo || 0) * k;
    texto('ROAR!', sx0 + C.face * 30 * k, sy0, '#ffd166', 1.3);
    amigosNaRua().forEach(function (a) {
      if (Math.abs(a.x - C.x) < 300) { a.feliz = 1.4; coracoes(G.W / 2 + (a.x - camx) * k, chaoY - 60 * k, 2); }
    });
  }
  function bolha(wx, fundo) {
    parts.push({ x: G.W / 2 + (wx - camx) * k, y: chaoY + fundo * k - camY, vx: rnd(-10, 10) * k, vy: -rnd(50, 90) * k, t: 0, vida: rnd(0.8, 1.4), r: rnd(3, 6) * k, cor: 'rgba(255,255,255,0.7)', grav: 0 });
  }
  // os animais do mar: pequenos perto da praia, grandes lá longe e lá no fundo
  function hashR(i, j) { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }
  function bichosDoMar(x0, x1, t) {
    const out = [];
    for (let i = Math.floor(x0 / 400); i <= Math.ceil(x1 / 400); i++) {
      for (let j = 0; j < 4; j++) {
        const r1 = hashR(i, j), r2 = hashR(i, j + 7), r3 = hashR(i, j + 13), r4 = hashR(i, j + 21);
        const bx = i * 400 + r1 * 400;
        if (bx < MAR + 150) continue;
        const fm = fundoMax(bx);
        let ic, tam, d;
        if (r4 < 0.22) { ic = '🦀'; tam = 30; d = fm - 12; }
        else if (fm > 300 && r2 < 0.35 + Math.min(0.3, (bx - MAR) / 20000)) { ic = BICHOS_G[Math.floor(r3 * BICHOS_G.length)]; tam = ic === '🐋' || ic === '🐳' ? 170 : ic === '🦈' ? 110 : 75; d = 80 + r3 * (fm - 160); }
        else { ic = BICHOS_P[Math.floor(r2 * BICHOS_P.length)]; tam = 30 + r3 * 10; d = 30 + r3 * (fm - 60); }
        const fase = t * (0.25 + r2 * 0.3) + i + j;
        const amp = ic === '🦀' ? 40 : 140;
        const xx = bx + Math.sin(fase) * amp;
        if (!emAgua(xx - 60) || !emAgua(xx + 60)) continue;
        out.push({ id: i + '_' + j, ic: ic, tam: tam, x: xx, d: d + (ic === '🦀' ? 0 : Math.sin(fase * 1.7) * 12), dir: Math.cos(fase) >= 0 ? 1 : -1 });
      }
    }
    return out;
  }
  function olhaBichos() {
    bichosDoMar(C.x - 300, C.x + 300, tempo).forEach(function (b) {
      const nome = NOME_BICHO[b.ic];
      if (!nome || Math.abs(b.x - C.x) > 260 || Math.abs(b.d - C.fundo) > 220) return;
      if (viuBicho[b.ic] && tempo - viuBicho[b.ic] < 25) return;
      viuBicho[b.ic] = tempo;
      diz('Olha! ' + nome.charAt(0).toUpperCase() + nome.slice(1) + '!', true);
      coracoes(G.W / 2 + (b.x - camx) * k, chaoY + b.d * k - camY - 40 * k, 2);
    });
  }
  function ladra() {
    C.ladraT = 0.5; sfx('beep');
    const sx0 = G.W / 2 + (C.x - camx) * k, sy0 = chaoY - C.h * k - 70 * k;
    texto('AU AU!', sx0 + C.face * 30 * k, sy0, '#ffffff', 1.1);
    // os amigos à volta ficam contentes
    amigosNaRua().forEach(function (a) {
      if (Math.abs(a.x - C.x) < 260) { a.feliz = 1.2; coracoes(G.W / 2 + (a.x - camx) * k, chaoY - a.h * k - 60 * k, 2); }
    });
  }
  function animal() { return C.forma === 'cao' || C.forma === 'leao'; }
  function proximaForma() { return C.forma === 'golfinho' ? 'cao' : FORMAS_C[(FORMAS_C.indexOf(C.forma) + 1) % FORMAS_C.length]; }
  function transformaCidade(calado, para) {
    C.transT = 0.6;
    C.forma = para || proximaForma();
    C.mota = false;
    if (C.forma !== 'dragao') C.vh = 0;
    else if (emAgua(C.x)) { C.vh = 0; }   // na água o dragão fica a nadar
    else { C.h = Math.max(C.h, 40); C.vh = 0; C.fundo = 0; }
    if (C.forma === 'golfinho') { C.h = 0; C.vh = 0; C.rot = 0; C.x = praAgua(C.x); }
    else if (!emAgua(C.x)) C.fundo = 0;
    sfx('magia');
    brilhos(G.W / 2 + (C.x - camx) * k, chaoY - C.h * k - 40 * k, 24, ['#ffd166', '#2ec27e', '#ffffff'], 1.1);
    if (!calado) {
      if (C.forma === 'cao') diz('Outra vez cão! Au au!'); else if (C.forma === 'leao') { diz('Agora sou um leão! Roar!'); sfx('roar'); }
      else if (C.forma === 'golfinho') { banner('🐬 Somos um GOLFINHO! ⬆ para saltar e fazer piruetas!', 2400); diz('Sou um golfinho! Iiii!'); sfx('splash'); }
      else diz(emAgua(C.x) ? 'Dragão! A nadar!' : 'Dragão! A voar!');
    }
  }

  // os amigos que vivem na cidade (os da história e os que ganhámos lá)
  let rua = null;
  function amigosNaRua() {
    if (rua && rua.n === amigosCidade) return rua.lista;
    const lista = [
      { tipo: 'dragao', L: LUTAS.roxo, x: 950, h: 0, poleiro: 'telhado' },
      { tipo: 'leao', x: 1550, h: 0, deitado: true },
      { tipo: 'tigre', x: 2150, h: 0, deitado: true },
      { tipo: 'dragao', L: LUTAS.preto, x: 2500, h: 0, poleiro: 'chao' }
    ];
    // o primeiro leão amigo vai para a praia, debaixo do chapéu de sol
    let praia = false;
    for (let i = 0; i < Math.min(amigosLista.length, 12); i++) {
      const a = amigosLista[i];
      if (a === 'l') {
        if (!praia) { praia = true; lista.push({ tipo: 'leao', x: PRAIA + 150, h: 0, deitado: true }); }
        else lista.push({ tipo: 'leao', x: 820 + (i * 230) % 1850, h: 0, deitado: true });
        continue;
      }
      const cc = CORES_CIDADE[(+a || 0) % CORES_CIDADE.length];
      const telhado = i % 2 === 0;
      lista.push({ tipo: 'dragao', L: { cor: cc.cor, escura: cc.escura, clara: cc.clara }, x: telhado ? 650 + 300 * ((i * 3 + 1) % 7) : 760 + (i * 230) % 1850, h: 0, poleiro: telhado ? 'telhado' : 'chao', peq: true });
    }
    rua = { n: amigosCidade, lista: lista };
    return lista;
  }

  /* ---------- a casa ---------- */
  function escolheItem(it) {
    if (it.volta > 0 || C.come > 0 || dormeT > 0) return;
    C.alvo = it;
  }
  function atualizaCasa(dt) {
    faseT += dt;
    C.cauda += dt * 10;
    itens.forEach(function (it) { if (it.volta > 0) { it.volta -= dt; if (it.volta <= 0) brilhos(it.sx || 0, it.sy || 0, 8, ['#ffd166', '#ffffff'], 0.6); } });
    if (dormeT > 0) {
      dormeT -= dt;
      if (Math.random() < dt * 1.5) texto('💤', C.cx + 30 * k, chaoY - 70 * k, '#ffffff', 1.2);
      if (dormeT <= 0) { P.energia = 100; banner('☀️ Que bom sono!', 1500); diz('Que bom sono! Já tenho energia!', true); }
    } else if (C.come > 0) {
      C.come -= dt;
      if (C.come <= 0) acabaDeComer(C.alvoFeito);
    } else if (C.alvo) {
      const ax = C.alvo.sx != null ? C.alvo.sx : G.W * C.alvo.fx;
      const dd = ax - C.cx;
      C.face = dd > 0 ? 1 : -1;
      C.cx += Math.sign(dd) * Math.min(Math.abs(dd), 320 * k * dt);
      C.passo = (C.passo || 0) + dt * 12;
      if (Math.abs(dd) < 4) {
        const it = C.alvo; C.alvo = null;
        if (it.id === 'cesto') { it.volta = 1e9; adota(7); }
        else if (it.id === 'cama') { dormeT = 3; banner('😴 A dormir na caminha...', 2000); diz('Vou dormir um bocadinho na minha caminha.', true); }
        else { C.come = 1.0; C.alvoFeito = it; sfx('nham'); }
      }
    }
    if (carregou('sair')) { sfx('door'); entraCidade(false); C.x = CASA_X + 10; caesPos = []; D.cx = CASA_X - 60; camx = C.x; banner('🏙️ Vamos passear na cidade!', 1800); return; }
    if (carregou('historia')) { sfx('suit'); comecaHistoria(); }
  }
  function acabaDeComer(it) {
    it.volta = 6;
    forca = Math.min(3, forca + 0.05);
    P.energia = 100;
    guardaForca();
    estrelas(1);
    texto('💪 +FORÇA', C.cx, chaoY - 110 * k, '#ffd166', 1.2);
    brilhos(C.cx + C.face * 30 * k, chaoY - 50 * k, 12, ['#ffd166', '#2ec27e', '#ffffff'], 0.8);
    const frases = { tigela: 'Ñham ñham! Que bom!', agua: 'Glu glu glu! Água fresquinha!', osso: 'Um osso! O meu preferido!', bolacha: 'Uma bolacha! Crunch!', maca: 'Uma maçã! Que doce!' };
    diz(frases[it.id] || 'Ñham!', true);
    sfx(it.id === 'agua' ? 'gulp' : 'star');
  }

  /* ---------- quando se ganha uma luta ---------- */
  function atualizaGanhou(dt) {
    faseT -= dt;
    moveP(dt, true);
    if (E) atualizaE(dt);
    atualizaTiros(dt);
    if (Math.random() < dt * 5) brilhos(rnd(0, G.W), rnd(G.H * 0.15, G.H * 0.5), 8, ['#ffd166', '#2ec27e', '#4cc9f0', '#f72585'], 1);
    if (faseT <= 0) {
      if (naCidade) {
        if (luta.fim === 'amigo') {
          amigosCidade++; grava('lutaDragoesAmigos', amigosCidade);
          amigosLista.push(luta.tipo === 'leao' ? 'l' : String(luta.ci || 0));
          grava('lutaDragoesAmigosLista', amigosLista.join(','));
          if (luta.tipo === 'leao') { banner('🦁 O leão ficou a viver na cidade, como o outro leão!', 2400); }
        }
        C.mota = false;
        E = null;
        fase = 'cidade';
        C.forma = 'cao'; C.h = 0; C.vh = 0; C.fundo = 0;
        tiros = [];
        brilhos(G.W / 2 + (C.x - camx) * k, chaoY - 40 * k, 24, ['#ffd166', '#2ec27e', '#ffffff'], 1.1);
        banner('🐶 Voltámos a ser cão!', 2000);
        diz('Voltámos a ser cão! Au au!', true);
        sfx('magia');
      } else { passo++; comecaPasso(); }
    }
  }
  const updOrig = S.update;
  S.update = function (dt) {
    if (fase === 'ganhou') {
      dt = Math.min(dt, 0.05); tempo += dt; if (falaT > 0) falaT -= dt; layout();
      atualizaGanhou(dt); atualizaParts(dt); just = {};
      return;
    }
    updOrig(dt);
  };

  function atualizaParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.grav) p.vy += 500 * k * dt;
      if (p.t > p.vida) parts.splice(i, 1);
    }
    for (let i = textos.length - 1; i >= 0; i--) {
      textos[i].age += dt;
      if (textos[i].age > textos[i].life) textos.splice(i, 1);
    }
    if (parts.length > 400) parts.splice(0, parts.length - 400);
  }

  /* =====================================================================
     DESENHAR — os bonecos
     ===================================================================== */
  // o dragão de lado, com o centro do corpo em (x, y) e a olhar para a direita (face 1)
  function desenhaDragao(c, x, y, s, face, o) {
    c.save();
    c.translate(x, y); c.scale(face * s, s);
    const cor = o.flash ? '#ffffff' : o.cor, esc = o.flash ? '#dddddd' : o.escura, cla = o.clara;
    const deit = !!o.deitado;
    if (deit) c.translate(0, 18);
    const flap = deit ? -0.6 : (o.defende ? 0.2 : Math.sin(o.asa || 0));
    // a asa de trás
    asaDragao(c, -6, -16, flap, esc, cla, 0.85);
    // a cauda
    c.strokeStyle = cor; c.lineCap = 'round'; c.lineWidth = 13;
    const cw = Math.sin((o.asa || 0) * 0.5) * 6;
    c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(-62, 24 + cw, -92, deit ? 14 : 4 + cw); c.stroke();
    c.fillStyle = esc;
    c.beginPath(); c.moveTo(-90, (deit ? 14 : 4 + cw) - 10); c.lineTo(-112, (deit ? 14 : 4 + cw)); c.lineTo(-90, (deit ? 14 : 4 + cw) + 10); c.closePath(); c.fill();
    // as pernas (no ar ficam encolhidas)
    const noAr = !deit && o.voa;
    c.strokeStyle = esc; c.lineWidth = 10;
    [[-18, 1], [18, -1]].forEach(function (pp) {
      c.beginPath(); c.moveTo(pp[0], 14);
      if (deit) c.lineTo(pp[0] + 14, 22);
      else if (noAr) c.lineTo(pp[0] - 8, 30);
      else c.lineTo(pp[0], 34);
      c.stroke();
    });
    // o corpo e a barriga
    elipse(c, 0, 0, 40, 25, cor);
    elipse(c, 6, 9, 29, 13, cla);
    // os picos das costas
    c.fillStyle = esc;
    for (let i = 0; i < 5; i++) { const px = -26 + i * 12; c.beginPath(); c.moveTo(px - 5, -21 + Math.abs(i - 2) * 1.2); c.lineTo(px, -32 + Math.abs(i - 2) * 1.5); c.lineTo(px + 5, -21 + Math.abs(i - 2) * 1.2); c.closePath(); c.fill(); }
    // o pescoço e a cabeça
    const hy = deit ? 8 : 0;
    c.strokeStyle = cor; c.lineWidth = 18;
    c.beginPath(); c.moveTo(24, -6); c.quadraticCurveTo(40, -16 + hy, 52, -32 + hy * 2.4); c.stroke();
    const cx0 = 58, cy0 = -36 + hy * 2.6;
    // os cornos
    c.fillStyle = '#fff3d6';
    c.beginPath(); c.moveTo(48, cy0 - 8); c.lineTo(34, cy0 - 26); c.lineTo(54, cy0 - 12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(54, cy0 - 10); c.lineTo(46, cy0 - 30); c.lineTo(60, cy0 - 12); c.closePath(); c.fill();
    elipse(c, cx0, cy0, 18, 13, cor);
    // o focinho e a boca
    const boca = Math.min(1, o.boca || 0) * 9;
    elipse(c, cx0 + 15, cy0 + 2 - boca * 0.3, 13, 8, cor);
    if (boca > 0) { elipse(c, cx0 + 13, cy0 + 9 + boca * 0.4, 12, 4 + boca * 0.3, cor); elipse(c, cx0 + 16, cy0 + 6, 8, boca * 0.45, '#7a1020'); }
    circ(c, cx0 + 25, cy0 - 2 - boca * 0.3, 2, esc);
    // o olho
    if (deit || o.dorme) {
      c.strokeStyle = '#1b1b1e'; c.lineWidth = 2.5; c.beginPath(); c.arc(cx0 + 2, cy0 - 4, 5, 0.2, Math.PI - 0.2); c.stroke();
    } else {
      circ(c, cx0 + 2, cy0 - 5, 6, '#ffffff');
      circ(c, cx0 + 4, cy0 - 5, 3.2, o.mau ? '#c1121f' : '#1b1b1e');
      circ(c, cx0 + 5, cy0 - 6.5, 1.2, '#ffffff');
      if (o.mau) { c.strokeStyle = '#1b1b1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx0 - 6, cy0 - 14); c.lineTo(cx0 + 8, cy0 - 10); c.stroke(); }
    }
    if (o.blush) { c.globalAlpha = 0.7; elipse(c, cx0 + 8, cy0 + 3, 6, 3.5, '#ff4d6d'); c.globalAlpha = 1; }
    if (o.sorri && !boca) { c.strokeStyle = '#1b1b1e'; c.lineWidth = 2; c.beginPath(); c.arc(cx0 + 14, cy0 + 2, 6, 0.3, Math.PI - 0.6); c.stroke(); }
    // a asa da frente (ou as asas a tapar, a defender)
    if (o.defende) {
      c.globalAlpha = 0.92;
      c.fillStyle = cla; c.strokeStyle = esc; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-10, -40); c.quadraticCurveTo(70, -70, 92, -10); c.quadraticCurveTo(80, 30, 30, 40); c.quadraticCurveTo(10, 0, -10, -40); c.closePath(); c.fill(); c.stroke();
      c.globalAlpha = 1;
    } else asaDragao(c, 4, -18, flap, cor, cla, 1);
    // as garras a riscar
    if (o.garra > 0) {
      const q = 1 - o.garra / 0.28;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 5;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(70, -10 + i * 12, 34, -1.2 + q * 1.4, -0.4 + q * 1.4); c.stroke(); }
    }
    c.restore();
  }
  function asaDragao(c, ox, oy, flap, cor, cla, a) {
    const up = flap * 26;
    c.save(); c.globalAlpha = a;
    c.fillStyle = cla; c.strokeStyle = cor; c.lineWidth = 5; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(ox + 12, oy);
    c.lineTo(ox - 2, oy - 52 - up);
    c.quadraticCurveTo(ox - 20, oy - 34 - up * 0.7, ox - 26, oy - 44 - up * 0.8);
    c.quadraticCurveTo(ox - 38, oy - 24 - up * 0.5, ox - 48, oy - 28 - up * 0.5);
    c.quadraticCurveTo(ox - 40, oy - 6 - up * 0.2, ox - 14, oy + 4);
    c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(ox - 2, oy - 52 - up); c.lineTo(ox - 14, oy + 2); c.moveTo(ox - 26, oy - 44 - up * 0.8); c.lineTo(ox - 10, oy + 2); c.stroke();
    c.restore();
  }

  // o leão e o tigre de lado, com o centro do corpo em (x, y)
  function desenhaFelino(c, x, y, s, face, o) {
    c.save();
    c.translate(x, y); c.scale(face * s, s);
    const tigre = !!o.tigre;
    const cor = o.flash ? '#ffffff' : (tigre ? '#f4842a' : '#d9a441');
    const esc = tigre ? '#1b1b1e' : '#8a5a1b';
    const deit = !!o.deitado;
    const salto = o.salto ? 1 : 0;
    if (deit) c.translate(0, 18);
    if (salto) c.rotate(-0.25);
    // a cauda
    c.strokeStyle = cor; c.lineWidth = 7; c.lineCap = 'round';
    const cw = Math.sin((o.passo || 0) * 0.5 + tempo * 2) * 8;
    c.beginPath(); c.moveTo(-42, -6); c.quadraticCurveTo(-66, -12, -74, -32 + cw); c.stroke();
    if (!tigre) circ(c, -74, -34 + cw, 7, '#9c4a1a');
    else { c.strokeStyle = esc; c.lineWidth = 7; c.beginPath(); c.moveTo(-72, -26 + cw); c.lineTo(-74, -33 + cw); c.stroke(); }
    // as pernas
    const pa = Math.sin(o.passo || 0) * 8;
    c.fillStyle = cor;
    const pernas = deit ? [[-30, 0], [-16, 0], [22, 0], [36, 0]] : [[-32, pa], [-18, -pa], [22, -pa], [36, pa]];
    pernas.forEach(function (p) {
      if (deit) { rr(c, p[0] - 2, 12, 22, 10, 5); c.fill(); }
      else if (salto) { c.save(); c.translate(p[0], 12); c.rotate(p[0] < 0 ? 0.9 : -0.9); rr(c, -6, 0, 12, 26, 5); c.fill(); c.restore(); }
      else { rr(c, p[0] - 6 + p[1] * 0.4, 10, 12, 27, 5); c.fill(); }
    });
    // o corpo
    elipse(c, 0, 0, 46, 22, cor);
    elipse(c, 4, 9, 32, 10, tigre ? '#fff3e0' : '#f1d08b');
    if (tigre) {
      c.strokeStyle = esc; c.lineWidth = 4;
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 11 - 4, -21); c.quadraticCurveTo(i * 11 + 3, -10, i * 11 - 2, -2); c.stroke(); }
    }
    // a cabeça
    const hx = 46, hy = -14;
    if (!tigre && !o.bebe) {
      c.fillStyle = '#9c4a1a';
      c.beginPath();
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = i % 2 ? 24 : 30; c.lineTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r); }
      c.closePath(); c.fill();
    }
    circ(c, hx - 8, hy - 15, 6, cor); circ(c, hx + 6, hy - 16, 6, cor);
    if (tigre) { circ(c, hx - 8, hy - 15, 3, esc); circ(c, hx + 6, hy - 16, 3, esc); }
    circ(c, hx, hy, 17, cor);
    if (tigre) {
      c.strokeStyle = esc; c.lineWidth = 3;
      c.beginPath(); c.moveTo(hx - 4, hy - 16); c.lineTo(hx - 2, hy - 8); c.moveTo(hx + 3, hy - 17); c.lineTo(hx + 3, hy - 9); c.moveTo(hx - 15, hy - 4); c.lineTo(hx - 8, hy - 2); c.stroke();
    }
    elipse(c, hx + 12, hy + 5, 10, 8, tigre ? '#ffffff' : '#f1d08b');
    c.fillStyle = '#5a2d0c'; c.beginPath(); c.moveTo(hx + 17, hy - 1); c.lineTo(hx + 23, hy - 1); c.lineTo(hx + 20, hy + 3); c.closePath(); c.fill();
    if (o.ruge) { elipse(c, hx + 14, hy + 11, 7, 6, '#7a1020'); c.fillStyle = '#ffffff'; c.fillRect(hx + 9, hy + 6, 3, 3); c.fillRect(hx + 16, hy + 6, 3, 3); }
    if (deit && o.dorme) { c.strokeStyle = '#1b1b1e'; c.lineWidth = 2.5; c.beginPath(); c.arc(hx + 4, hy - 4, 4, 0.2, Math.PI - 0.2); c.stroke(); }
    else {
      circ(c, hx + 4, hy - 5, 4.5, tigre ? '#fff3b0' : '#ffffff');
      circ(c, hx + 5.5, hy - 5, 2.6, o.mau ? '#2b9348' : '#1b1b1e');
      if (o.mau) { c.strokeStyle = '#1b1b1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 3, hy - 13); c.lineTo(hx + 10, hy - 9); c.stroke(); }
    }
    if (o.sorri && !o.ruge) { c.strokeStyle = '#1b1b1e'; c.lineWidth = 2; c.beginPath(); c.arc(hx + 14, hy + 6, 5, 0.2, Math.PI - 0.6); c.stroke(); }
    if (o.nosso) {
      c.fillStyle = NOS.cor;
      c.beginPath(); c.moveTo(hx - 6, hy - 24); c.lineTo(hx - 10, hy - 38); c.lineTo(hx - 1, hy - 26); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(hx + 4, hy - 25); c.lineTo(hx + 4, hy - 40); c.lineTo(hx + 11, hy - 24); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(hx - 22, hy + 10); c.lineTo(hx - 2, hy + 18); c.lineTo(hx - 14, hy + 32); c.closePath(); c.fill();
    }
    if (o.garra) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(70, 4 + i * 10, 30, -1, 0.2); c.stroke(); } }
    c.restore();
  }

  // o nosso cão: os pés em (x, y); lenço verde e dois corninhos (é o nosso dragão)
  function desenhaCao(c, x, y, s, face, o) {
    c.save();
    c.translate(x, y); c.scale(face * s, s);
    const cor = o.cor || '#d4a373', esc = o.esc || '#9c6644', clara = o.clara || '#f3d5b5';
    const dorme = !!o.dorme;
    if (dorme) c.translate(0, 8);
    // a cauda a abanar
    const cw = Math.sin(o.cauda || 0) * 0.6;
    c.save(); c.translate(-25, -32); c.rotate(-0.9 + cw);
    c.strokeStyle = cor; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -14, 2, -24); c.stroke(); c.restore();
    // as pernas
    const pa = Math.sin(o.passo || 0) * 7;
    c.fillStyle = esc;
    if (!dorme) {
      [[-18, pa], [-8, -pa], [12, -pa], [22, pa]].forEach(function (p) { rr(c, p[0] - 4 + p[1] * 0.4, -20, 9, 20, 4); c.fill(); });
    }
    // o corpo
    elipse(c, 0, dorme ? -14 : -27, 29, 15, cor);
    elipse(c, 4, dorme ? -8 : -20, 18, 7, clara);
    if (o.manchas) { circ(c, -10, dorme ? -18 : -31, 7, esc); circ(c, 8, dorme ? -16 : -30, 5, esc); }
    // a cabeça
    const hx = 28, hy = dorme ? -24 : -44;
    // os corninhos verdes (os cachorrinhos bebés não têm)
    if (!o.bebe) {
      c.fillStyle = NOS.cor;
      c.beginPath(); c.moveTo(hx - 6, hy - 11); c.lineTo(hx - 9, hy - 22); c.lineTo(hx - 1, hy - 13); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(hx + 2, hy - 13); c.lineTo(hx + 2, hy - 24); c.lineTo(hx + 8, hy - 12); c.closePath(); c.fill();
    }
    circ(c, hx, hy, 14, cor);
    elipse(c, hx - 9, hy + 2, 6, 12, esc, 0.25);       // a orelha caída
    elipse(c, hx + 13, hy + 4, 10, 7, clara);      // o focinho
    circ(c, hx + 21, hy + 1, 3.5, '#1b1b1e');          // o nariz
    if (dorme) { c.strokeStyle = '#1b1b1e'; c.lineWidth = 2; c.beginPath(); c.arc(hx + 3, hy - 3, 3.5, 0.2, Math.PI - 0.2); c.stroke(); }
    else { circ(c, hx + 4, hy - 4, 3, '#1b1b1e'); circ(c, hx + 5, hy - 5, 1, '#ffffff'); }
    if (o.ladra || o.come) { elipse(c, hx + 14, hy + 10, 6, (o.come ? 3 + Math.abs(Math.sin(tempo * 16)) * 3 : 5), '#7a1020'); }
    else if (!dorme) { c.fillStyle = '#ff8fa3'; rr(c, hx + 11, hy + 9, 6, 9, 3); c.fill(); }
    // o lenço verde
    c.fillStyle = o.lenco || NOS.cor;
    c.beginPath(); c.moveTo(hx - 14, hy + 8); c.lineTo(hx + 4, hy + 13); c.lineTo(hx - 6, hy + 24); c.closePath(); c.fill();
    circ(c, hx - 4, hy + 13, 2.5, NOS.clara);
    c.restore();
  }

  // o nosso dono, um menino: os pés em (x, y)
  function desenhaDono(c, x, y, s, face, passoD, o) {
    c.save();
    c.translate(x, y); c.scale(face * s, s);
    const pa = Math.sin(passoD || 0) * 9;
    c.fillStyle = '#3a3a5a';
    rr(c, -9 + pa * 0.4, -44, 8, 44, 4); c.fill();
    rr(c, 1 - pa * 0.4, -44, 8, 44, 4); c.fill();
    c.fillStyle = '#1b1b1e'; rr(c, -11 + pa * 0.4, -5, 12, 6, 3); c.fill(); rr(c, -1 - pa * 0.4, -5, 12, 6, 3); c.fill();
    c.fillStyle = '#3d6fd8'; rr(c, -12, -56, 24, 16, 5); c.fill();
    c.fillStyle = '#e63946'; rr(c, -14, -86, 28, 34, 9); c.fill();
    // os braços
    c.strokeStyle = '#f1c27d'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-10, -80); c.lineTo(-14 - pa * 0.3, -56); c.stroke();
    c.beginPath(); c.moveTo(10, -80);
    if (o && o.estende) c.lineTo(30, -66); else c.lineTo(14 + pa * 0.3, -56);
    c.stroke();
    // a cabeça
    circ(c, 0, -100, 14, '#f1c27d');
    c.fillStyle = '#5a3825';
    c.beginPath(); c.arc(0, -103, 14.5, Math.PI, TAU); c.fill();
    c.fillStyle = '#2a9d8f'; rr(c, -15, -116, 30, 9, 4); c.fill(); rr(c, 4, -110, 18, 5, 2); c.fill();   // o boné
    circ(c, 6, -101, 2, '#1b1b1e');
    c.strokeStyle = '#1b1b1e'; c.lineWidth = 2; c.beginPath(); c.arc(5, -95, 5, 0.3, Math.PI - 0.6); c.stroke();
    c.restore();
  }

  function desenhaE(c, e) {
    const L = e.L, s = escalaE(L);
    const flash = e.flash > 0;
    const amigo = e.estado === 'amigo';
    const avisa = e.acao && e.acao.t < e.acao.avisa && e.acao.tipo !== 'ruge';
    if (L.tipo === 'dragao') {
      desenhaDragao(c, e.x, e.y, s, e.face, { cor: L.cor, escura: L.escura, clara: L.clara, asa: e.asa, voa: true, flash: flash,
        boca: e.acao && e.acao.tipo === 'fogo' && e.acao.t > e.acao.avisa - 0.15 ? 1 : 0, defende: e.defende > 0,
        blush: e.estado === 'envergonhado', sorri: amigo, mau: e.estado === 'luta' });
    } else {
      desenhaFelino(c, e.x, e.y, s, e.face, { tigre: L.tipo === 'tigre', passo: e.passo, flash: flash, salto: e.noAr, ruge: e.ruge > 0,
        garra: e.acao && e.acao.tipo === 'patada' && e.acao.t >= e.acao.avisa, sorri: amigo, mau: e.estado === 'luta' || e.estado === 'sai',
        deitado: amigo });
    }
    if (avisa && Math.floor(tempo * 10) % 2 === 0) { c.fillStyle = '#ffd60a'; emoji(c, '❗', e.x, e.y - 90 * s, 34 * k); }
    if (amigo && Math.random() < 0.03) coracoes(e.x, e.y - 50 * k, 1);
  }

  /* =====================================================================
     DESENHAR — os sítios
     ===================================================================== */
  function ceu(c, a, b) {
    const g = c.createLinearGradient(0, 0, 0, G.H);
    g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  }
  function fundoMontanhas(c, t, desl) {
    const W = G.W, H = G.H;
    desl = desl || 0;
    ceu(c, '#4ea8de', '#caf0f8');
    if (G.gfx && G.gfx.sun) G.gfx.sun(c, W * 0.85, H * 0.14, Math.min(W, H) * 0.06, t);
    for (let i = 0; i < 5; i++) {
      const x = ((i * 0.27 + t * 0.01 - desl * 0.0002) % 1.2 + 1.2) % 1.2 * (W + 200) - 100;
      if (G.gfx && G.gfx.cloud) G.gfx.cloud(c, x, H * (0.12 + (i % 3) * 0.08), 30 + i * 6, 0.85);
    }
    // as montanhas
    [['#7a8fa6', 0.55, 0.2], ['#5c7a6b', 0.65, 0.45]].forEach(function (m, j) {
      c.fillStyle = m[0];
      c.beginPath(); c.moveTo(0, chaoY);
      for (let x = -200; x <= W + 200; x += 160) {
        const xx = x - ((desl * m[2]) % 320);
        c.lineTo(xx, chaoY - H * (m[1] - 0.3) - (Math.sin(x * 0.013 + j * 2) * 0.5 + 0.5) * H * 0.22);
        c.lineTo(xx + 80, chaoY - H * 0.08);
      }
      c.lineTo(W, chaoY); c.closePath(); c.fill();
    });
    c.fillStyle = '#6ab04c'; c.fillRect(0, chaoY, W, H - chaoY);
    c.fillStyle = '#4c8c34'; c.fillRect(0, chaoY, W, 6);
  }
  function fundoSavana(c, t) {
    const W = G.W, H = G.H;
    ceu(c, '#ffb56b', '#ffe8b6');
    circ(c, W * 0.8, H * 0.2, Math.min(W, H) * 0.08, '#fff1c1');
    c.fillStyle = '#d9a44a';
    c.beginPath(); c.moveTo(0, chaoY - H * 0.06); c.quadraticCurveTo(W * 0.5, chaoY - H * 0.16, W, chaoY - H * 0.05); c.lineTo(W, chaoY); c.lineTo(0, chaoY); c.fill();
    // as acácias
    [0.12, 0.55, 0.9].forEach(function (fx, i) {
      const x = W * fx, h = H * (0.18 + i * 0.03);
      c.strokeStyle = '#6b4226'; c.lineWidth = 8 * k; c.beginPath(); c.moveTo(x, chaoY - H * 0.04); c.lineTo(x + 6 * k, chaoY - h); c.stroke();
      elipse(c, x + 6 * k, chaoY - h, 70 * k, 18 * k, '#5b8c2a');
    });
    c.fillStyle = '#e9c46a'; c.fillRect(0, chaoY, W, H - chaoY);
    c.fillStyle = '#c99a2e';
    for (let x = 0; x < W; x += 22) { c.beginPath(); c.moveTo(x, chaoY + 2); c.lineTo(x + 5, chaoY - 10 - (x % 3) * 3); c.lineTo(x + 10, chaoY + 2); c.fill(); }
  }
  function predios(c, x0, base, larg, i, escuro) {
    const cores = escuro ? ['#3d405b', '#4a4e69', '#22223b'] : ['#e9c46a', '#f4a261', '#84a59d', '#a8dadc', '#e5989b', '#b5838d'];
    const alt = (120 + ((i * 53) % 5) * 40) * k;
    c.fillStyle = cores[i % cores.length];
    c.fillRect(x0, base - alt, larg, alt);
    c.fillStyle = escuro ? 'rgba(255, 230, 120, 0.7)' : 'rgba(255,255,255,0.75)';
    for (let yy = base - alt + 14 * k; yy < base - 30 * k; yy += 28 * k) {
      for (let xx = x0 + 10 * k; xx < x0 + larg - 18 * k; xx += 24 * k) c.fillRect(xx, yy, 12 * k, 14 * k);
    }
    return alt;
  }
  function fundoCidadeLuta(c, t) {
    const W = G.W, H = G.H;
    ceu(c, '#5e60ce', '#ffafcc');
    for (let i = 0; i < 9; i++) predios(c, i * W / 8 - 20, chaoY, W / 9, i + 3, true);
    c.fillStyle = '#6c757d'; c.fillRect(0, chaoY, W, H - chaoY);
    c.fillStyle = '#adb5bd'; c.fillRect(0, chaoY, W, 8 * k);
  }

  /* ---------- a luta ---------- */
  function desenhaLuta(c, t) {
    const lugar = luta ? luta.lugar : 'montanhas';
    if (lugar === 'savana') fundoSavana(c, t);
    else if (lugar === 'cidade') fundoCidadeLuta(c, t);
    else fundoMontanhas(c, t);
    // as sombras no chão
    const s = escalaP();
    c.globalAlpha = 0.18;
    elipse(c, P.x, chaoY + 4, 50 * s * (1 - (chaoY - P.y) / G.H * 0.6), 8 * s, '#000000');
    if (E) elipse(c, E.x, chaoY + 4, 50 * escalaE(E.L), 8 * k, '#000000');
    c.globalAlpha = 1;
    if (E) desenhaE(c, E);
    // o nosso dragão
    const deit = fase === 'cansado' || fase === 'dono' && !(D && D.fim) || P.descansa > 0;
    if (E && E.tonto > 0) {
      const ty = E.y - 70 * escalaE(E.L);
      for (let i = 0; i < 3; i++) { const a = tempo * 5 + i * TAU / 3; emoji(c, i ? '⭐' : '💫', E.x + Math.cos(a) * 30 * k, ty + Math.sin(a) * 8 * k, 20 * k); }
    }
    if (P.leao && !(P.inv > 0 && P.descansa <= 0 && Math.floor(tempo * 16) % 2 === 0 && fase === 'luta')) {
      const sl = s * 0.95;
      desenhaFelino(c, P.x, P.y, sl, P.face, { passo: P.passo, salto: P.y < limitesP().y1 - 4, ruge: P.rugeT > 0, garra: P.garraT > 0, flash: P.flash > 0,
        deitado: deit, dorme: deit && fase !== 'luta', sorri: true, nosso: true });
      if (naCidade && fase === 'luta') [0, 1].forEach(function (i) {
        let cx2 = P.x - P.face * (70 + i * 45) * k, cy2 = chaoY - 18 * k, salto = false;
        if (P.cubAnim && P.cubAnim.i === i && E) {
          const q = Math.min(1, P.cubAnim.t / 0.45), vol = P.cubAnim.t > 0.45 ? 1 - (P.cubAnim.t - 0.45) / 0.45 : q;
          cx2 = cx2 + (E.x - cx2) * vol; cy2 = cy2 + (E.y - cy2) * vol - Math.sin(vol * Math.PI) * 80 * k; salto = true;
        }
        desenhaFelino(c, cx2, cy2, k * 0.45, P.face, { passo: tempo * 6, sorri: true, bebe: true, salto: salto });
      });
      if (P.defende) { c.strokeStyle = 'rgba(69,123,157,0.8)'; c.lineWidth = 6 * k; c.beginPath(); c.arc(P.x + P.face * 30 * sl, P.y, 70 * sl, (P.face > 0 ? 0 : Math.PI) - 1.3, (P.face > 0 ? 0 : Math.PI) + 1.3); c.stroke(); }
    } else if (!(P.inv > 0 && P.descansa <= 0 && Math.floor(tempo * 16) % 2 === 0 && fase === 'luta')) {
      desenhaDragao(c, P.x, P.y, s, P.face, { cor: NOS.cor, escura: NOS.escura, clara: NOS.clara, asa: P.asa, voa: !deit && P.y < limitesP().y1 - 4,
        boca: P.boca * 4, garra: P.garraT, defende: P.defende, flash: P.flash > 0, deitado: deit, sorri: fase !== 'luta' && !deit });
    }
    if (P.descansa > 0 && naCidade) desenhaDono(c, P.x + 80 * k, chaoY, k * 1.1, -1, 0, { estende: true });
    // o fogo
    tiros.forEach(function (tr) {
      const g = c.createRadialGradient(tr.x, tr.y, 1, tr.x, tr.y, tr.r);
      if (tr.nosso) { g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#ffb703'); g.addColorStop(1, 'rgba(230,57,70,0.2)'); }
      else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, tr.cor || '#ff6b6b'); g.addColorStop(1, 'rgba(0,0,0,0)'); }
      c.fillStyle = g; c.beginPath(); c.arc(tr.x, tr.y, tr.r * 1.3, 0, TAU); c.fill();
    });
    if (raio) {
      const by = P.y - 34 * s, x0 = P.x + raio.face * 70 * s, alto = 70 * k * P.tam * (0.7 + 0.3 * Math.sin(tempo * 40));
      const g = c.createLinearGradient(0, by - alto, 0, by + alto);
      g.addColorStop(0, 'rgba(255,183,3,0)'); g.addColorStop(0.3, '#ffb703'); g.addColorStop(0.5, '#fff3b0'); g.addColorStop(0.7, '#ffb703'); g.addColorStop(1, 'rgba(230,57,70,0)');
      c.fillStyle = g;
      if (raio.face > 0) c.fillRect(x0, by - alto, G.W - x0, alto * 2); else c.fillRect(0, by - alto, x0, alto * 2);
    }
  }

  function desenhaDonoCena(c, t) {
    desenhaLuta(c, t);
    desenhaDono(c, D.x, chaoY, k * 1.2, -1, D.chegou ? 0 : D.passo, { estende: D.chegou && !D.fim });
    comidas.forEach(function (f) {
      if (f.comido || f.aparece > 0) return;
      const x = f.voa >= 0 ? f.dx : f.x, y = f.voa >= 0 ? f.dy : f.y + Math.sin(tempo * 4 + f.x) * 3;
      if (f.voa < 0) { c.globalAlpha = 0.25 + 0.2 * Math.sin(tempo * 6); circ(c, x, y, 34 * k, '#ffffff'); c.globalAlpha = 1; }
      emoji(c, f.ic, x, y, 44 * k);
    });
  }

  function desenhaVoa(c, t) {
    const W = G.W, H = G.H;
    const q = clamp(voaT / 3.6, 0, 1);
    fundoMontanhas(c, t, voaT * 900 * k);
    // a cidade aparece ao longe
    c.save();
    c.globalAlpha = q;
    const base = chaoY;
    for (let i = 0; i < 10; i++) predios(c, W * (1 - q * 0.9) + i * W / 9, base, W / 10, i, false);
    c.restore();
    if (voaT < 4.6) {
      desenhaDragao(c, P.x, P.y, escalaP(), 1, { cor: NOS.cor, escura: NOS.escura, clara: NOS.clara, asa: P.asa, voa: voaT < 4.0, sorri: true });
    } else {
      const s2 = clamp((voaT - 4.6) / 0.6, 0, 1);
      if (s2 < 1) desenhaDragao(c, P.x, P.y, escalaP() * (1 - s2 * 0.7), 1, { cor: NOS.cor, escura: NOS.escura, clara: NOS.clara, asa: P.asa, sorri: true, flash: true });
      if (s2 > 0.3) desenhaCao(c, P.x, chaoY, k * 1.3 * s2, 1, { cauda: tempo * 14 });
    }
  }

  /* ---------- a cidade ---------- */
  function sx(wx) { return G.W / 2 + (wx - camx) * k; }
  function desenhaCidade(c, t) {
    if (C.gruta) { desenhaGruta(c, t); return; }
    c.save();
    c.translate(0, -camY);   // debaixo de água a câmara desce
    desenhaCidadeMundo(c, t);
    c.restore();
  }
  function desenhaCaesPerdidos(c, t) {
    CAES.forEach(function (cd, i) {
      if (cd.x == null || caes.indexOf(i) >= 0) return;
      const x = sx(cd.x); if (x < -100 || x > G.W + 100) return;
      const o = { passo: 0, cauda: t * 12 + i, bebe: true, cor: cd.cor, esc: cd.esc, clara: cd.clara, lenco: cd.lenco, manchas: cd.manchas, ladra: Math.sin(t * 3 + i) > 0.85 };
      const s = k * 0.55;
      if (cd.onde === 'boia') {
        const y = chaoY + 6 * k + Math.sin(t * 2.5 + i) * 4 * k;
        c.lineWidth = 9 * k;
        for (let q = 0; q < 8; q++) { c.strokeStyle = q % 2 ? '#ffffff' : '#e63946'; c.beginPath(); c.ellipse(x, y, 34 * k, 11 * k, 0, q * TAU / 8, (q + 1) * TAU / 8); c.stroke(); }
        desenhaCao(c, x, y - 4 * k, s, -1, o);
      } else if (cd.onde === 'caixa') {
        desenhaCao(c, x, chaoY - 14 * k, s, -1, o);
        c.fillStyle = '#c08552'; c.fillRect(x - 30 * k, chaoY - 26 * k, 60 * k, 26 * k);
        c.fillStyle = '#a0693b'; c.beginPath(); c.moveTo(x - 30 * k, chaoY - 26 * k); c.lineTo(x - 42 * k, chaoY - 40 * k); c.lineTo(x - 18 * k, chaoY - 26 * k); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(x + 30 * k, chaoY - 26 * k); c.lineTo(x + 42 * k, chaoY - 40 * k); c.lineTo(x + 18 * k, chaoY - 26 * k); c.closePath(); c.fill();
      } else desenhaCao(c, x, chaoY, s, -1, o);
      emoji(c, '💛', x, chaoY - 70 * k - Math.abs(Math.sin(t * 3 + i)) * 10 * k + (cd.onde === 'boia' ? 10 * k : 0), 20 * k);
    });
  }
  function semIlha(c) {   // a água não tapa a ilha
    const a = sx(ILHA0), b = sx(ILHA1);
    c.beginPath(); c.rect(-10, -1e4, Math.max(0, a + 10), 3e4); c.rect(b, -1e4, Math.max(0, G.W - b + 10), 3e4); c.clip();
  }
  function desenhaIlha(c, t) {
    const a = sx(ILHA0), b = sx(ILHA1), W = G.W;
    if (b < -400 * k || a > W + 400 * k) return;
    const fundoY = chaoY + 700 * k;
    // a areia da ilha (com as encostas que descem para o fundo do mar)
    c.fillStyle = '#f6d58e';
    c.beginPath(); c.moveTo(a - 330 * k, fundoY); c.quadraticCurveTo(a - 60 * k, chaoY + 40 * k, a, chaoY);
    c.lineTo(b, chaoY); c.quadraticCurveTo(b + 60 * k, chaoY + 40 * k, b + 330 * k, fundoY); c.closePath(); c.fill();
    c.fillStyle = '#e9c46a'; c.fillRect(a, chaoY, b - a, 6 * k);
    // a gruta: um monte de pedra com a entrada escura
    const gx = sx(GRUTA_X);
    c.fillStyle = '#6c757d';
    c.beginPath(); c.moveTo(gx - 170 * k, chaoY); c.quadraticCurveTo(gx - 120 * k, chaoY - 230 * k, gx + 10 * k, chaoY - 240 * k); c.quadraticCurveTo(gx + 150 * k, chaoY - 220 * k, gx + 180 * k, chaoY); c.closePath(); c.fill();
    circ(c, gx - 60 * k, chaoY - 150 * k, 26 * k, '#5c636a'); circ(c, gx + 70 * k, chaoY - 110 * k, 20 * k, '#5c636a');
    c.fillStyle = '#1b1b1e';
    c.beginPath(); c.moveTo(gx - 55 * k, chaoY); c.quadraticCurveTo(gx - 50 * k, chaoY - 110 * k, gx, chaoY - 112 * k); c.quadraticCurveTo(gx + 50 * k, chaoY - 110 * k, gx + 55 * k, chaoY); c.closePath(); c.fill();
    c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3); emoji(c, '💎', gx + 10 * k, chaoY - 50 * k, 22 * k); c.globalAlpha = 1;
    // as palmeiras
    [ILHA0 + 120, ILHA0 + 610, ILHA0 + 1260, ILHA0 + 1520].forEach(function (wx, i) {
      const x = sx(wx); if (x < -150 || x > W + 150) return;
      const alt = (170 + (i % 2) * 40) * k, inc = (i % 2 ? -1 : 1) * 30 * k;
      c.strokeStyle = '#8d6e3f'; c.lineWidth = 12 * k; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, chaoY); c.quadraticCurveTo(x + inc * 0.2, chaoY - alt * 0.6, x + inc, chaoY - alt); c.stroke();
      const tx = x + inc, ty = chaoY - alt;
      c.strokeStyle = '#2d6a4f'; c.lineWidth = 9 * k;
      for (let f = 0; f < 6; f++) {
        const ang = -Math.PI / 2 + (f - 2.5) * 0.55 + Math.sin(t * 1.5 + i + f) * 0.06;
        c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(ang) * 50 * k, ty + Math.sin(ang) * 50 * k - 10 * k, tx + Math.cos(ang) * 85 * k, ty + Math.sin(ang) * 85 * k + 30 * k); c.stroke();
      }
      circ(c, tx - 6 * k, ty + 8 * k, 8 * k, '#6b4226'); circ(c, tx + 7 * k, ty + 10 * k, 8 * k, '#6b4226');
    });
    // o baú do tesouro
    const bx = sx(BAU_X);
    if (bx > -100 && bx < W + 100) {
      c.fillStyle = '#8d5524'; rr(c, bx - 34 * k, chaoY - 40 * k, 68 * k, 40 * k, 6 * k); c.fill();
      c.fillStyle = '#ffd166'; c.fillRect(bx - 34 * k, chaoY - 24 * k, 68 * k, 5 * k); c.fillRect(bx - 4 * k, chaoY - 30 * k, 8 * k, 14 * k);
      if (ilhaEst.bau) {
        c.fillStyle = '#6f4518'; c.beginPath(); c.moveTo(bx - 34 * k, chaoY - 40 * k); c.lineTo(bx - 28 * k, chaoY - 82 * k); c.lineTo(bx + 30 * k, chaoY - 82 * k); c.lineTo(bx + 34 * k, chaoY - 40 * k); c.closePath(); c.fill();
        ['🪙', '💎', '👑'].forEach(function (ic, i) { emoji(c, ic, bx + (i - 1) * 20 * k, chaoY - 46 * k - Math.abs(Math.sin(t * 3 + i)) * 6 * k, 20 * k); });
      } else { c.fillStyle = '#6f4518'; rr(c, bx - 36 * k, chaoY - 56 * k, 72 * k, 20 * k, 10 * k); c.fill(); }
    }
    // os animais da ilha
    ILHA_BICHOS.forEach(function (bb) {
      const x = sx(bb.x); if (x < -80 || x > W + 80) return;
      const salt = bb.feliz > 0 ? Math.abs(Math.sin(t * 8)) * 14 * k : 0;
      if (bb.feliz > 0) bb.feliz -= 1 / 60;
      emoji(c, bb.ic, x, chaoY - (22 + bb.alto) * k - salt, 40 * k);
    });
    // a placa
    const px = sx(ILHA0 + 40);
    if (px > -100 && px < W + 100) {
      c.fillStyle = '#9c6644'; c.fillRect(px - 4 * k, chaoY - 80 * k, 8 * k, 80 * k);
      c.fillStyle = '#fefae0'; rr(c, px - 50 * k, chaoY - 110 * k, 100 * k, 36 * k, 8 * k); c.fill();
      letreiro(c, '🏝️ ILHA', px, chaoY - 85 * k, 16 * k + 2, '#0077b6');
    }
  }
  function desenhaGruta(c, t) {
    const W = G.W, H = G.H;
    const g = c.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, Math.max(W, H) * 0.7);
    g.addColorStop(0, '#3d3a4b'); g.addColorStop(1, '#0b0a10');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // as estalactites
    c.fillStyle = '#25232e';
    for (let i = 0; i < 14; i++) { const x = (i + 0.5) * W / 14, l = (40 + hashR(i, 2) * 90) * k; c.beginPath(); c.moveTo(x - 18 * k, 0); c.lineTo(x, l); c.lineTo(x + 18 * k, 0); c.closePath(); c.fill(); }
    c.fillRect(0, H * 0.78, W, H * 0.22);
    // os brilhantes que brilham
    for (let i = 0; i < 9; i++) {
      const x = W * (0.08 + i * 0.105), y = H * (0.72 + hashR(i, 4) * 0.08);
      c.globalAlpha = 0.25; circ(c, x, y, 26 * k, ['#4cc9f0', '#f72585', '#ffd166'][i % 3]); c.globalAlpha = 0.7 + 0.3 * Math.sin(t * 3 + i);
      emoji(c, '💎', x, y, 26 * k); c.globalAlpha = 1;
    }
    // os morcegos amigos (de cabeça para baixo)
    for (let i = 0; i < 4; i++) {
      const x = W * (0.15 + i * 0.23), y = sa.t + 90 * k + Math.sin(t * 2 + i) * 4 * k;
      c.save(); c.translate(x, y); c.scale(1, -1); emoji(c, '🦇', 0, 0, 34 * k); c.restore();
    }
    // o ninho com o ovo (ou o dragão bebé)
    const nx = W * 0.5, ny = H * 0.62;
    elipse(c, nx, ny + 34 * k, 70 * k, 18 * k, '#8d6e3f');
    if (!ilhaEst.ovo) {
      c.save(); c.translate(nx, ny); c.rotate(Math.sin(t * 6) * 0.08); elipse(c, 0, 0, 30 * k, 40 * k, '#fff8e7');
      circ(c, -8 * k, -10 * k, 5 * k, '#2ec27e'); circ(c, 10 * k, 6 * k, 6 * k, '#2ec27e'); c.restore();
    } else if (ilhaEst.bebe) {
      const cc = CORES_CIDADE[ilhaEst.bebe.ci];
      const pula = Math.abs(Math.sin(ilhaEst.bebe.t * 4)) * 14 * k;
      desenhaDragao(c, nx, ny - pula, k * 0.6, 1, { cor: cc.cor, escura: cc.escura, clara: cc.clara, asa: t * 12, sorri: true, voa: true });
    }
    letreiro(c, ilhaEst.ovo ? '🐣 O dragão bebé vai viver connosco!' : '🥚 Um ovo! Toca no 🥚', W / 2, sa.t + 170 * k, 18 * k + 4, '#ffd166');
  }
  // 🐬 o nosso golfinho (com o lenço verde e os corninhos do dragão)
  function desenhaGolfinho(c, x, y, s, face, rot) {
    c.save(); c.translate(x, y); c.scale(face * s, s); c.rotate(-rot);
    c.fillStyle = '#4ea8de';
    c.beginPath(); c.moveTo(-40, 0); c.lineTo(-66, -18); c.lineTo(-58, 0); c.lineTo(-66, 18); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-6, -16); c.lineTo(4, -36); c.lineTo(18, -16); c.closePath(); c.fill();
    elipse(c, 0, 0, 50, 19, '#4ea8de');
    elipse(c, 6, 7, 36, 9, '#caf0f8');
    elipse(c, 52, 4, 16, 6, '#4ea8de');
    c.beginPath(); c.moveTo(8, 8); c.lineTo(-6, 26); c.lineTo(20, 12); c.closePath(); c.fillStyle = '#3a86c8'; c.fill();
    c.fillStyle = NOS.cor;
    c.beginPath(); c.moveTo(22, -16); c.lineTo(20, -30); c.lineTo(28, -17); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(32, -15); c.lineTo(34, -29); c.lineTo(38, -13); c.closePath(); c.fill();
    c.fillRect(14, -14, 8, 28);
    circ(c, 34, -4, 5, '#ffffff'); circ(c, 35.5, -4, 3, '#1b1b1e');
    c.strokeStyle = '#1b1b1e'; c.lineWidth = 2; c.beginPath(); c.arc(50, 4, 9, 0.4, 1.4); c.stroke();
    c.restore();
  }
  // 🦌 uma gazela (pés em y)
  function desenhaGazela(c, x, y, s, face, passo, laco) {
    if (x < -100 || x > G.W + 100) return;
    c.save(); c.translate(x, y); c.scale(face * s, s);
    const pa = Math.sin(passo) * 10;
    c.strokeStyle = '#a0522d'; c.lineWidth = 5; c.lineCap = 'round';
    [[-22, pa], [-12, -pa], [18, -pa], [28, pa]].forEach(function (p) { c.beginPath(); c.moveTo(p[0], -42); c.lineTo(p[0] + p[1] * 0.6, 0); c.stroke(); });
    elipse(c, 3, -50, 36, 15, '#c68b59');
    elipse(c, 5, -43, 26, 6, '#fff3e0');
    c.strokeStyle = '#c68b59'; c.lineWidth = 10; c.beginPath(); c.moveTo(30, -56); c.lineTo(40, -82); c.stroke();
    elipse(c, 48, -86, 13, 9, '#c68b59');
    c.strokeStyle = '#3d2b1f'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(42, -94); c.quadraticCurveTo(34, -116, 44, -124); c.moveTo(48, -95); c.quadraticCurveTo(44, -116, 54, -122); c.stroke();
    elipse(c, 40, -92, 4, 7, '#c68b59');
    circ(c, 51, -88, 2.6, '#1b1b1e');
    c.strokeStyle = '#1b1b1e'; c.lineWidth = 1.5; c.beginPath(); c.arc(56, -83, 4, 0.3, 1.5); c.stroke();
    elipse(c, -33, -56, 4, 8, '#3d2b1f');
    c.restore();
    if (laco) emoji(c, '🎀', x + face * 30 * s, y - 70 * s, 26 * s);
  }
  function desenhaCidadeMundo(c, t) {
    const W = G.W, H = G.H + camY;
    ceu(c, '#74c0fc', '#e7f5ff');
    if (camY > 0) { c.fillStyle = '#e7f5ff'; c.fillRect(0, G.H, W, camY); }
    if (G.gfx && G.gfx.sun) G.gfx.sun(c, W * 0.85, H * 0.13, Math.min(W, H) * 0.05, t);
    // prédios ao longe (devagarinho)
    c.globalAlpha = 0.5 * clamp(1 - (camx - MAR) / 1800, 0, 1);
    if (c.globalAlpha > 0.01) for (let i = -2; i < 14; i++) {
      const x = i * 160 * k - ((camx * 0.3 * k) % (160 * k));
      predios(c, x, chaoY - 6 * k, 140 * k, i + Math.floor(camx * 0.3 / 160) + 20, false);
    }
    c.globalAlpha = 1;
    // a rua: passeio, estrada
    c.fillStyle = '#ced4da'; c.fillRect(0, chaoY, W, 18 * k);
    c.fillStyle = '#495057'; c.fillRect(0, chaoY + 18 * k, W, H - chaoY);
    c.fillStyle = '#ffffff';
    for (let wx = Math.floor((camx - W / k) / 120) * 120; wx < camx + W / k; wx += 120) c.fillRect(sx(wx), chaoY + 18 * k + Math.min(60 * k, (H - chaoY) * 0.35), 60 * k, 6 * k);
    // os prédios da nossa rua (de 300 em 300) e a nossa casa
    for (let i = 0; i * 300 < LC + 300; i++) {
      const wx = 650 + i * 300;
      if (wx > PRAIA - 150) break;
      const x = sx(wx);
      if (x < -260 * k || x > W + 260 * k) continue;
      predios(c, x - 100 * k, chaoY, 200 * k, i * 7 + 1, false);
      // um parque com árvores no meio da rua
    }
    for (let wx = 500; wx < PRAIA - 100; wx += 300) {
      const x = sx(wx);
      if (x < -60 || x > W + 60) continue;
      c.fillStyle = '#6b4226'; c.fillRect(x - 5 * k, chaoY - 70 * k, 10 * k, 70 * k);
      circ(c, x, chaoY - 86 * k, 34 * k, '#40916c'); circ(c, x - 20 * k, chaoY - 72 * k, 22 * k, '#52b788');
    }
    desenhaCasaFora(c, sx(CASA_X));
    desenhaPraia(c, t);
    desenhaFundoMar(c, t);
    desenhaIlha(c, t);
    desenhaCaesPerdidos(c, t);
    // os amigos que vivem na cidade
    amigosNaRua().forEach(function (a) {
      const x = sx(a.x);
      if (x < -150 || x > W + 150) return;
      if (a.feliz > 0) a.feliz -= 1 / 60;
      if (a.tipo === 'dragao') {
        const telhado = a.poleiro === 'telhado';
        const sc = k * (a.peq ? 0.8 : 1);
        const y = telhado ? chaoY - (120 + (((Math.round((a.x - 650) / 300)) * 7 + 1) * 53 % 5) * 40) * k - 30 * sc : chaoY - 36 * sc;
        desenhaDragao(c, x, y, sc, -1, { cor: a.L.cor, escura: a.L.escura, clara: a.L.clara, asa: tempo * 2, sorri: true, deitado: !(a.feliz > 0) && telhado, voa: false });
      } else {
        desenhaFelino(c, x, chaoY - 36 * k, k * 0.95, -1, { tigre: a.tipo === 'tigre', deitado: !(a.feliz > 0), dorme: !(a.feliz > 0), sorri: true });
        if (!(a.feliz > 0) && Math.floor(tempo * 0.7 + a.x) % 3 === 0) { c.fillStyle = '#ffffff'; emoji(c, '💤', x + 40 * k, chaoY - 80 * k - (tempo * 10 % 20), 20 * k); }
      }
    });
    // o dono e o nosso cão
    if (!(C.mota && animal())) {
      if (emAgua(D.cx)) desenhaDono(c, sx(D.cx), chaoY + 70 * k + (D.fundo || 0) * k + Math.sin(tempo * 4) * 3 * k, k * 1.1, D.face || 1, tempo * 6);   // a nadar (e a mergulhar connosco)
      else desenhaDono(c, sx(D.cx), chaoY + 2 * k, k * 1.1, D.face || 1, D.passo);
    }
    const cx = sx(C.x), cy = chaoY - C.h * k;
    // os nossos cachorrinhos
    caes.forEach(function (ci, n) {
      const cp = caesPos[n]; if (!cp) return;
      const x = sx(cp.x); if (x < -80 || x > G.W + 80) return;
      const cd = CAES[ci], ag = emAgua(cp.x);
      desenhaCao(c, x, chaoY - cp.h * k + (ag ? 20 * k + Math.sin(tempo * 5 + n) * 3 * k : 0), k * 0.55, cp.face || C.face,
        { passo: cp.passo, cauda: tempo * 14 + n, bebe: true, cor: cd.cor, esc: cd.esc, clara: cd.clara, lenco: cd.lenco, manchas: cd.manchas });
    });
    // as gazelas, os leõezinhos e os animais do mar amigos
    gaz.forEach(function (g) {
      const gx = sx(g.x);
      if (g.escapou) c.globalAlpha = clamp(1 - (g.some || 0) / 1.6, 0, 1);
      desenhaGazela(c, gx, chaoY, k * 0.8, g.face, g.passo, g.laco);
      c.globalAlpha = 1;
      if (g.estado === 'desconfia') emoji(c, '❓', gx, chaoY - 125 * k + Math.sin(tempo * 8) * 3 * k, 24 * k);
      else if (g.estado === 'foge' && !g.escapou) emoji(c, '💨', gx - g.face * 40 * k, chaoY - 40 * k, 22 * k);
    });
    cubs.forEach(function (cb) {
      const ag = emAgua(cb.x);
      desenhaFelino(c, sx(cb.x), chaoY - 18 * k - cb.h * k + (ag ? 22 * k + (C.fundo || 0) * k * 0.9 + Math.sin(tempo * 5 + cb.x) * 3 * k : 0), k * 0.45, C.face, { passo: cb.passo, sorri: true, bebe: true, salto: cb.h > 2 });
    });
    if (emAgua(C.x) && !C.mota) segueMar.forEach(function (ic, i) {
      const lado = i % 2 ? 1 : -1, wx = C.x - C.face * (90 + i * 55);
      const yy = chaoY + Math.max(40, (C.fundo || 0) + 40 + lado * 30) * k + Math.sin(tempo * 2 + i) * 10 * k;
      c.save(); c.translate(sx(wx), yy); c.scale(C.face > 0 ? -1 : 1, 1); emoji(c, ic, 0, 0, (ic === '🐋' || ic === '🐳' ? 90 : 55) * k); c.restore();
    });
    if (animal() && C.mota) {
      desenhaMota(c, cx, cy + 6 * k + Math.sin(tempo * 6) * 2 * k, k * 1.15, C.face);
    } else if (C.forma === 'golfinho') {
      desenhaGolfinho(c, cx, chaoY + 12 * k + (C.fundo || 0) * k - C.h * k + (C.h > 0 ? 0 : Math.sin(tempo * 4) * 3 * k), k * 1.1, C.face, C.rot || 0);
    } else if (C.forma === 'leao') {
      // o nosso leão (com o lenço verde): a andar, a nadar ou a mergulhar
      const ny = emAgua(C.x) ? cy + 22 * k + (C.fundo || 0) * k + Math.sin(tempo * 5) * 3 * k : cy;
      if (!emAgua(C.x)) { c.globalAlpha = 0.2; elipse(c, cx, chaoY + 3, 46 * k, 6 * k, '#000000'); c.globalAlpha = 1; }
      if (C.agachado && !emAgua(C.x)) {
        // agachado (rente ao chão, à espreita)
        c.save(); c.translate(cx, cy); c.scale(1, 0.68);
        desenhaFelino(c, 0, -36 * k, k * 0.95, C.face, { passo: C.passo * 0.5, nosso: true });
        c.restore();
      } else desenhaFelino(c, cx, ny - 36 * k, k * 0.95, C.face, { passo: emAgua(C.x) ? tempo * 10 : C.passo, sorri: true, nosso: true, ruge: C.ladraT > 0 || C.pulo, salto: C.pulo && C.h > 2 });
    } else if (C.forma === 'dragao' && emAgua(C.x) && C.h <= 1) {
      // 🐉 o dragão a nadar (ou a mergulhar)
      desenhaDragao(c, cx, chaoY + 6 * k + (C.fundo || 0) * k + Math.sin(tempo * 3) * 4 * k, k * 1.1, C.face, { cor: NOS.cor, escura: NOS.escura, clara: NOS.clara, asa: tempo * 3, voa: false, sorri: true });
    } else if (C.forma === 'cao' && emAgua(C.x)) {
      // a nadar: só se vê a cabeça e as costas por cima da água (ou lá em baixo, a mergulhar)
      desenhaCao(c, cx, cy + 22 * k + (C.fundo || 0) * k + Math.sin(tempo * 5) * 3 * k, k * 1.15, C.face, { passo: tempo * 10, cauda: C.cauda, ladra: C.ladraT > 0 });
    } else if (C.forma === 'cao') {
      c.globalAlpha = 0.2; elipse(c, cx, chaoY + 3, 30 * k, 5 * k, '#000000'); c.globalAlpha = 1;
      desenhaCao(c, cx, cy, k * 1.15, C.face, { passo: C.passo, cauda: C.cauda, ladra: C.ladraT > 0 });
    } else {
      c.globalAlpha = 0.2; elipse(c, cx, chaoY + 3, 50 * k, 7 * k, '#000000'); c.globalAlpha = 1;
      desenhaDragao(c, cx, cy - 40 * k * 1.1, k * 1.1, C.face, { cor: NOS.cor, escura: NOS.escura, clara: NOS.clara, asa: tempo * 9, voa: C.h > 2, sorri: true });
    }
    tiros.forEach(function (tr) {
      const g = c.createRadialGradient(tr.x, tr.y, 1, tr.x, tr.y, tr.r);
      g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#ffb703'); g.addColorStop(1, 'rgba(230,57,70,0.2)');
      c.fillStyle = g; c.beginPath(); c.arc(tr.x, tr.y, tr.r * 1.3, 0, TAU); c.fill();
    });
    // 🌿 os arbustos e a erva alta (à frente: o leão esconde-se atrás deles)
    ARBUSTOS.forEach(function (wx, i) {
      const x = sx(wx); if (x < -120 || x > G.W + 120) return;
      const esc = C.agachado && Math.abs(C.x - wx) < 80;
      c.globalAlpha = esc ? 0.85 : 1;
      circ(c, x - 38 * k, chaoY - 26 * k, 30 * k, '#40916c'); circ(c, x + 36 * k, chaoY - 24 * k, 28 * k, '#40916c');
      circ(c, x, chaoY - 40 * k, 38 * k, '#52b788');
      c.strokeStyle = '#2d6a4f'; c.lineWidth = 4 * k; c.lineCap = 'round';
      for (let j = -3; j <= 3; j++) { const bx = x + j * 14 * k, sw = Math.sin(t * 2 + j + i) * 4 * k; c.beginPath(); c.moveTo(bx, chaoY); c.quadraticCurveTo(bx + sw, chaoY - 40 * k, bx + sw * 2, chaoY - (62 + (j & 1) * 14) * k); c.stroke(); }
      c.globalAlpha = 1;
    });
    desenhaAguaFrente(c, t);
    if (naIlha(C.x) && Math.abs(C.x - BAU_X) < 100 && !ilhaEst.bau) letreiro(c, '🗝️ Abrir o tesouro', sx(BAU_X), chaoY - 120 * k, 16 * k + 4, '#ffd166');
    if (naIlha(C.x) && Math.abs(C.x - GRUTA_X) < 110) letreiro(c, '🔦 Entrar na gruta', sx(GRUTA_X), chaoY - 270 * k, 16 * k + 4, '#ffffff');
    if (animal() && !C.mota && C.x > MAR - 140 && C.x < MAR + 400 && !(C.fundo > 5)) letreiro(c, '🚤 Mota de água', sx(Math.max(C.x, MAR)), chaoY - 120 * k, 16 * k + 4, '#caf0f8');
    if (Math.abs(C.x - CASA_X) < 90 && C.h < 5) { c.fillStyle = '#ffffff'; letreiro(c, '🚪 Entrar em casa', sx(CASA_X), chaoY - 190 * k, 18 * k + 4); }
  }
  // a praia e o mar (por trás dos bonecos)
  function desenhaPraia(c, t) {
    const W = G.W, H = G.H + camY;
    const xp = sx(PRAIA), xm = sx(MAR);
    if (xp > W) return;
    // a areia
    c.fillStyle = '#f6d58e'; c.fillRect(Math.max(0, xp), chaoY, W - Math.max(0, xp), H - chaoY);
    c.fillStyle = '#e9c46a'; c.fillRect(Math.max(0, xp), chaoY, W - Math.max(0, xp), 6 * k);
    // o mar ao fundo (até ao horizonte)
    const hz = chaoY - 110 * k;
    if (xm < W) {
      const g = c.createLinearGradient(0, hz, 0, H);
      g.addColorStop(0, '#48cae4'); g.addColorStop(1, '#0077b6');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(xm - 120 * k, chaoY); c.lineTo(xm + 60 * k, hz); c.lineTo(W, hz); c.lineTo(W, H); c.lineTo(xm, H); c.closePath(); c.fill();
      // o golfinho amigo a saltar 🐬
      const ciclo = (t % 5) / 5;
      if (ciclo < 0.45) {
        const q = ciclo / 0.45, gx = sx(Math.max(MAR + 500, camx + (Math.floor(t / 5) % 2 ? 1 : -1) * 0.25 * G.W / k)) + (q - 0.5) * 160 * k;
        if (gx > xm) emoji(c, '🐬', gx, hz + 20 * k - Math.sin(q * Math.PI) * 90 * k, 40 * k);
      }
      // de 2400 em 2400 há barcos e uma ilha (repete-se para sempre)
      const base = Math.floor((camx - MAR) / 2400) * 2400 + MAR;
      [-2400, 0, 2400].forEach(function (o) {
        [700, 1500, 2100].forEach(function (bx, i) {
          const wx = base + o + bx;
          if (wx < MAR + 300) return;
          emoji(c, i === 1 ? '🏝️' : '⛵', sx(wx) - (i === 1 ? 0 : (t * 8) % 300) * k, hz - (i === 1 ? 20 : 14) * k, (i === 1 ? 60 : 34) * k);
        });
      });
    }
    // o chapéu de sol e a placa
    const xs = sx(PRAIA + 150);
    if (xs > -100 && xs < W + 100) {
      c.strokeStyle = '#6b4226'; c.lineWidth = 5 * k; c.beginPath(); c.moveTo(xs, chaoY + 4 * k); c.lineTo(xs + 10 * k, chaoY - 130 * k); c.stroke();
      c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(xs - 80 * k, chaoY - 110 * k); c.quadraticCurveTo(xs + 10 * k, chaoY - 190 * k, xs + 100 * k, chaoY - 110 * k); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(xs - 20 * k, chaoY - 128 * k); c.quadraticCurveTo(xs + 10 * k, chaoY - 190 * k, xs + 40 * k, chaoY - 128 * k); c.closePath(); c.fill();
    }
    if (xp > -120 && xp < W + 120) {
      c.fillStyle = '#9c6644'; c.fillRect(xp - 4 * k, chaoY - 80 * k, 8 * k, 80 * k);
      c.fillStyle = '#fefae0'; rr(c, xp - 50 * k, chaoY - 110 * k, 100 * k, 36 * k, 8 * k); c.fill();
      letreiro(c, '🏖️ PRAIA', xp, chaoY - 85 * k, 16 * k + 2, '#0077b6');
    }
  }
  // a água à frente (tapa a barriga de quem nada)
  function desenhaAguaFrente(c, t) {
    c.save(); semIlha(c);
    desenhaAguaFrente2(c, t);
    c.restore();
  }
  function desenhaAguaFrente2(c, t) {
    const W = G.W, H = G.H + camY, xm = sx(MAR);
    if (xm > W) return;
    const x0 = Math.max(0, xm);
    const g = c.createLinearGradient(0, chaoY - 10 * k, 0, chaoY + 40 * k);
    g.addColorStop(0, '#48cae4'); g.addColorStop(1, '#0096c7');
    c.fillStyle = g;
    // por baixo da superfície a água é transparente (para se verem os animais); à superfície tapa a barriga de quem nada
    [[H, 0.22], [chaoY + 30 * k, 0.6]].forEach(function (cam) {
      c.globalAlpha = cam[1];
      c.beginPath(); c.moveTo(x0, cam[0]);
      for (let x = x0; x <= W + 20; x += 20) c.lineTo(x, chaoY - 4 * k + Math.sin(x * 0.04 + t * 3) * 4 * k);
      c.lineTo(W + 20, cam[0]); c.closePath(); c.fill();
    });
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3 * k;
    c.beginPath();
    for (let x = x0; x <= W + 20; x += 20) { const y = chaoY - 4 * k + Math.sin(x * 0.04 + t * 3) * 4 * k; if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    // a espuma na beira-mar
    c.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 4; i++) circ(c, xm + Math.sin(t * 2 + i) * 8 * k, chaoY + (6 + i * 14) * k, (10 - i) * k, 'rgba(255,255,255,0.6)');
  }
  // o fundo do mar: cada vez mais fundo, com algas, e os animais pequenos e grandes
  function desenhaFundoMar(c, t) {
    const W = G.W, H = G.H + camY, xm = sx(MAR);
    if (xm > W) return;
    const x0 = Math.max(0, xm - 20);
    c.save(); semIlha(c);
    // a água fica mais escura lá em baixo
    const g = c.createLinearGradient(0, chaoY, 0, chaoY + 1100 * k);
    g.addColorStop(0, 'rgba(0,150,199,0)'); g.addColorStop(1, 'rgba(3,4,94,0.85)');
    c.fillStyle = g; c.fillRect(x0, chaoY, W - x0, H - chaoY);
    // os animais
    const wx0 = camx - W / 2 / k - 200, wx1 = camx + W / 2 / k + 200;
    bichosDoMar(wx0, wx1, t).forEach(function (b) {
      if (amigosMar[b.id] || !emAgua(b.x)) return;
      const x = sx(b.x), y = chaoY + b.d * k;
      if (y < camY - 100 || y > H + 100) return;
      c.save(); c.translate(x, y); c.scale(b.dir > 0 ? -1 : 1, 1);
      emoji(c, b.ic, 0, 0, b.tam * k);
      c.restore();
    });
    c.restore();
    // a areia do fundo e as algas
    c.fillStyle = '#e9d8a6';
    c.beginPath(); c.moveTo(x0, H);
    for (let x = x0; x <= W + 16; x += 16) { const wx = camx + (x - W / 2) / k; c.lineTo(x, chaoY + (wx < MAR ? 0 : fundoMax(wx)) * k + Math.sin(wx * 0.02) * 6 * k); }
    c.lineTo(W + 16, H); c.closePath(); c.fill();
    c.strokeStyle = '#2d6a4f'; c.lineWidth = 5 * k; c.lineCap = 'round';
    for (let wx = Math.floor(wx0 / 90) * 90; wx < wx1; wx += 90) {
      if (wx < MAR + 100 || !emAgua(wx)) continue;
      const x = sx(wx), yb = chaoY + fundoMax(wx) * k, alt = (30 + hashR(wx, 3) * 60) * k;
      c.beginPath(); c.moveTo(x, yb);
      c.quadraticCurveTo(x + Math.sin(t * 2 + wx) * 14 * k, yb - alt * 0.5, x + Math.sin(t * 2 + wx + 1) * 10 * k, yb - alt);
      c.stroke();
    }
    // 🐉 "e os dragões nadam": dragões amigos a nadar à superfície e lá em baixo
    for (let i = Math.max(0, Math.floor((wx0 - MAR - 1200) / 1700)); i <= Math.floor((wx1 - MAR - 1200) / 1700) + 1; i++) {
      const base = MAR + 1200 + i * 1700, mov = Math.sin(t * 0.25 + i * 1.7);
      const wx = base + mov * 260;
      if (!emAgua(wx - 80) || !emAgua(wx + 80)) continue;
      const cc = CORES_CIDADE[i % CORES_CIDADE.length];
      const fundo = i % 3 === 2 ? Math.max(0, Math.min(fundoMax(wx) - 120, 260 + hashR(i, 5) * 400)) : 0;
      const face = Math.cos(t * 0.25 + i * 1.7) >= 0 ? 1 : -1;
      desenhaDragao(c, sx(wx), chaoY + 6 * k + fundo * k + Math.sin(t * 3 + i) * 4 * k, k * 0.9, face, { cor: cc.cor, escura: cc.escura, clara: cc.clara, asa: t * 3 + i, voa: false, sorri: true });
    }
  }
  // o nosso cão na mota de água 🚤 (os pés do cão no assento)
  function desenhaMota(c, x, y, s, face) {
    desenhaDono(c, x - face * 28 * s, y - 10 * s, s * 0.85, face, 0);   // o nosso dono vai sentado atrás
    c.save(); c.translate(x, y); c.scale(face * s, s);
    // o casco
    c.fillStyle = '#e63946';
    c.beginPath(); c.moveTo(-52, -6); c.lineTo(46, -6); c.quadraticCurveTo(70, -8, 74, -22); c.lineTo(40, -26); c.lineTo(-20, -24); c.lineTo(-52, -18); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-48, -14, 92, 5);
    c.fillStyle = '#1b1b1e'; rr(c, -30, -32, 40, 9, 4); c.fill();          // o assento
    c.strokeStyle = '#1b1b1e'; c.lineWidth = 4; c.beginPath(); c.moveTo(22, -26); c.lineTo(28, -48); c.lineTo(36, -50); c.stroke();   // o guiador
    c.restore();
    if (C && C.forma === 'leao') desenhaFelino(c, x - face * 2 * s, y - 50 * s, s * 0.7, face, { passo: 0, sorri: true, nosso: true });
    else desenhaCao(c, x - face * 4 * s, y - 28 * s, s * 0.95, face, { passo: 0, cauda: tempo * 14, ladra: false });
  }
  function desenhaCasaFora(c, x) {
    if (x < -200 * k || x > G.W + 200 * k) return;
    const w = 190 * k, h = 130 * k;
    c.fillStyle = '#fefae0'; c.fillRect(x - w / 2, chaoY - h, w, h);
    c.fillStyle = '#c1121f';
    c.beginPath(); c.moveTo(x - w / 2 - 16 * k, chaoY - h); c.lineTo(x, chaoY - h - 70 * k); c.lineTo(x + w / 2 + 16 * k, chaoY - h); c.closePath(); c.fill();
    c.fillStyle = '#9c6644'; rr(c, x - 20 * k, chaoY - 72 * k, 40 * k, 72 * k, 6 * k); c.fill();
    circ(c, x + 11 * k, chaoY - 36 * k, 3 * k, '#ffd166');
    c.fillStyle = '#a8dadc'; c.fillRect(x - 78 * k, chaoY - 100 * k, 40 * k, 34 * k); c.fillRect(x + 38 * k, chaoY - 100 * k, 40 * k, 34 * k);
    letreiro(c, 'A NOSSA CASA', x, chaoY - h + 22 * k, 15 * k + 2, '#ffd166');
    emoji(c, '🐾', x, chaoY - h - 30 * k, 22 * k);
  }

  /* ---------- a casa por dentro ---------- */
  function desenhaCasa(c, t) {
    const W = G.W, H = G.H;
    c.fillStyle = '#ffe8cc'; c.fillRect(0, 0, W, chaoY);
    c.fillStyle = '#ffd8a8';
    for (let x = 0; x < W; x += 40 * k) c.fillRect(x, 0, 18 * k, chaoY);
    c.fillStyle = '#b08968'; c.fillRect(0, chaoY, W, H - chaoY);
    c.fillStyle = '#7f5539'; c.fillRect(0, chaoY, W, 8 * k);
    // a janela com a cidade lá fora
    const jx = W * 0.5, jy = Math.max(sa.t + 130, chaoY - 260 * k);
    c.fillStyle = '#74c0fc'; c.fillRect(jx - 70 * k, jy, 140 * k, 90 * k);
    c.fillStyle = '#495057'; c.fillRect(jx - 50 * k, jy + 40 * k, 30 * k, 50 * k); c.fillRect(jx + 10 * k, jy + 25 * k, 36 * k, 65 * k);
    c.strokeStyle = '#ffffff'; c.lineWidth = 6 * k; c.strokeRect(jx - 70 * k, jy, 140 * k, 90 * k);
    c.beginPath(); c.moveTo(jx, jy); c.lineTo(jx, jy + 90 * k); c.stroke();
    // a mesa dos petiscos
    const mx0 = W * 0.6, mx1 = W * 0.9, my = chaoY - 70 * k;
    c.fillStyle = '#9c6644'; c.fillRect(mx0, my, mx1 - mx0, 12 * k);
    c.fillRect(mx0 + 10 * k, my, 10 * k, 70 * k); c.fillRect(mx1 - 20 * k, my, 10 * k, 70 * k);
    // a caminha
    const bx = W * 0.14;
    elipse(c, bx, chaoY - 14 * k, 60 * k, 20 * k, '#e63946');
    elipse(c, bx, chaoY - 18 * k, 46 * k, 12 * k, '#ffccd5');
    // as coisas (comida, água, cama)
    itens.forEach(function (it) {
      it.sx = W * it.fx;
      it.sy = it.mesa ? my - 24 * k : chaoY - 22 * k;
      it.r = 36 * k;
      if (it.id === 'cama') { it.sy = chaoY - 30 * k; it.r = 50 * k; }
      if (it.volta > 0) { if (it.id !== 'cama') { c.globalAlpha = 0.25; emoji(c, it.ic, it.sx, it.sy, 40 * k); c.globalAlpha = 1; } return; }
      if (it.id !== 'cama') {
        c.globalAlpha = 0.22 + 0.15 * Math.sin(t * 5 + it.fx * 9); circ(c, it.sx, it.sy, it.r, '#ffffff'); c.globalAlpha = 1;
        emoji(c, it.ic, it.sx, it.sy, 46 * k);
      } else if (dormeT <= 0) { emoji(c, '💤', it.sx, it.sy - 46 * k, 22 * k); }
    });
    // o cesto do Soninho (ainda por adotar)
    if (caes.indexOf(7) < 0) {
      const bx2 = W * 0.53, cd = CAES[7];
      desenhaCao(c, bx2, chaoY - 16 * k, k * 0.55, -1, { dorme: true, bebe: true, cor: cd.cor, esc: cd.esc, clara: cd.clara, lenco: cd.lenco });
      c.fillStyle = '#b5835a'; rr(c, bx2 - 40 * k, chaoY - 22 * k, 80 * k, 22 * k, 8 * k); c.fill();
      emoji(c, '💤', bx2 + 30 * k, chaoY - 50 * k - (t * 10 % 16) * k, 16 * k);
    }
    // os nossos cachorrinhos em casa: comem connosco e dormem connosco
    caes.forEach(function (ci, n) {
      const cd = CAES[ci];
      const dormem = dormeT > 0;
      const px = dormem ? W * 0.14 + (n - (caes.length - 1) / 2) * 22 * k : W * (0.2 + (n % 4) * 0.06) + Math.floor(n / 4) * 14 * k;
      const salta = !dormem && C.come > 0 ? Math.abs(Math.sin(t * 8 + n)) * 10 * k : 0;
      desenhaCao(c, px, chaoY - (dormem ? 20 * k : 0) - salta + (n >= 4 ? 10 * k : 0), k * 0.55, n % 2 ? -1 : 1,
        { dorme: dormem, come: C.come > 0, cauda: t * 12 + n, bebe: true, cor: cd.cor, esc: cd.esc, clara: cd.clara, lenco: cd.lenco, manchas: cd.manchas });
    });
    // o nosso cão
    const dorme = dormeT > 0;
    const cx = dorme ? W * 0.14 : C.cx;
    desenhaCao(c, cx, chaoY - (dorme ? 16 * k : 0), k * 1.3, C.face || 1, { passo: C.alvo ? C.passo : 0, cauda: C.cauda, come: C.come > 0, dorme: dorme });
    letreiro(c, '🏠 A NOSSA CASA', W / 2, sa.t + 104 + 20 * k, 18 * k + 6, '#ffd166');
  }

  /* ---------- o HUD (as barras) ---------- */
  function barra(c, x, y, w, h, v, cor, ic) {
    c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, x, y, w, h, h / 2); c.fill();
    c.fillStyle = cor; rr(c, x + 2, y + 2, Math.max(0, (w - 4) * clamp(v, 0, 1)), h - 4, (h - 4) / 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; rr(c, x, y, w, h, h / 2); c.stroke();
    if (ic) emoji(c, ic, x - h * 0.7, y + h / 2, h * 1.1);
  }
  function desenhaHUD(c) {
    const W = G.W;
    const x = sa.l + 40, y = sa.t + 12, w = clamp(W * 0.26, 110, 220), h = 18;
    const lutaOn = fase === 'luta' || fase === 'entre' || fase === 'ganhou' || fase === 'cansado' || fase === 'dono';
    if (lutaOn) {
      barra(c, x, y, w, h, P.energia / 100, P.energia > 35 ? '#2ec27e' : '#ffb703', '❤️');
      barra(c, x, y + 26, w, h - 4, P.super / 100, '#ffd60a', '⭐');
    }
    const fz = naCidade ? forca : forcaAgora();
    barra(c, x, y + (lutaOn ? 48 : 0), w, h - 4, fz / 3, '#e76f51', '💪');
    if (naCidade && (fase === 'cidade' || fase === 'casa')) {
      c.fillStyle = '#ffffff'; letreiro(c, '💚 ' + (4 + Math.min(amigosCidade, 99)) + ' amigos', x + w / 2, y + 44, 15, '#ffffff');
      letreiro(c, '🐶 ' + caes.length + ' de ' + CAES.length + (caes.length >= CAES.length ? ' 🎉' : ''), x + w / 2, y + 66, 15, '#ffd166');
    }
    // a barra do bicho mau
    if (E && (E.estado === 'luta' || E.estado === 'entra')) {
      const pequeno = W < 640;
      const ew = pequeno ? W * 0.62 : 240, ex = pequeno ? (W - ew) / 2 : W / 2 - 120, ey = pequeno ? sa.t + 84 : sa.t + 14;
      c.fillStyle = '#ffffff'; letreiro(c, E.L.nome, ex + ew / 2, ey - 1, 14, '#ffffff');
      barra(c, ex, ey + 4, ew, 16, luta.perde ? 1 : E.hp / E.hpMax, luta.perde ? '#9d0208' : '#e63946');
      if (luta.perde) letreiro(c, '💪💪💪', ex + ew / 2, ey + 18, 12, '#ffffff');
    }
  }

  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.92, 0.92);
      if (b.pisca) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.22, b.cor); c.globalAlpha = 1; }
      c.globalAlpha = 0.85;
      circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.carga != null && b.carga < 1) {
        c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, -Math.PI / 2 + b.carga * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
      }
      c.fillStyle = '#ffffff'; emoji(c, b.ic, 0, 2, b.r * 0.95);
      if (b.mini) { circ(c, b.r * 0.62, -b.r * 0.62, b.r * 0.36, '#ffffff'); emoji(c, b.mini, b.r * 0.62, -b.r * 0.6, b.r * 0.42); }
      c.restore();
    });
  }
  function desenhaJoy(c) {
    if (fase !== 'luta' && fase !== 'cidade') return;
    if (fase === 'luta' && P.descansa > 0) return;
    const on = joy.on && joy.id !== -5;
    const cx = on ? joy.cx : joy.rx, cy = on ? joy.cy : joy.ry;
    c.save();
    c.globalAlpha = on ? 0.5 : 0.22;
    circ(c, cx, cy, joy.R, '#ffffff');
    c.globalAlpha = on ? 0.85 : 0.4;
    circ(c, cx + joy.dx * joy.R * 0.6, cy + joy.dy * joy.R * 0.6, joy.R * 0.42, '#ffd60a');
    c.restore();
  }
  function desenhaParts(c) {
    parts.forEach(function (p) {
      const a = 1 - p.t / p.vida;
      c.globalAlpha = Math.max(0, a);
      if (p.ic) { emoji(c, p.ic, p.x, p.y, p.r); }
      else circ(c, p.x, p.y, p.r, p.cor);
    });
    c.globalAlpha = 1;
    textos.forEach(function (tx) {
      c.globalAlpha = Math.max(0, 1 - tx.age / tx.life);
      letreiro(c, tx.t, tx.x, tx.y - tx.age * 50 * k, 20 * tx.g * Math.max(0.8, k), tx.cor);
    });
    c.globalAlpha = 1;
  }

  S.draw = function (c, t) {
    if (G.real) G.real.segue(camx * k, 0);      // as texturas do chão andam com o mundo
    if (fase === 'cidade') desenhaCidade(c, t);
    else if (fase === 'casa') desenhaCasa(c, t);
    else if (fase === 'dono') desenhaDonoCena(c, t);
    else if (fase === 'voa') desenhaVoa(c, t);
    else desenhaLuta(c, t);
    desenhaParts(c);
    if (fase !== 'voa') desenhaHUD(c);
    desenhaBotoes(c, t);
    desenhaJoy(c);
  };

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      fase: fase, passo: passo, historia: HIST[passo], naCidade: naCidade, forca: +forca.toFixed(2), amigos: amigosCidade,
      P: P ? { x: Math.round(P.x), y: Math.round(P.y), energia: Math.round(P.energia), super: Math.round(P.super), tam: +P.tam.toFixed(2), descansa: +P.descansa.toFixed(1) } : null,
      E: E ? { tipo: E.tipo, nome: E.L.nome, estado: E.estado, hp: Math.round(E.hp), x: Math.round(E.x), y: Math.round(E.y) } : null,
      C: C ? { x: Math.round(C.x), h: Math.round(C.h), forma: C.forma, fundo: Math.round(C.fundo || 0), mota: !!C.mota } : null, camY: Math.round(camY),
      lutaT: lutaT != null ? +lutaT.toFixed(1) : null,
      comidas: comidas ? comidas.filter(function (f) { return !f.comido; }).length : null,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      k: +k.toFixed(2), chaoY: Math.round(chaoY), sa: sa
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99); },
    joy: function (dx, dy) { if (dx == null) { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; } else { joy.on = true; joy.id = -5; joy.cx = joy.rx; joy.cy = joy.ry; joy.dx = dx; joy.dy = dy; } },
    vence: function () { if (E && E.estado === 'luta') { if (luta.perde) perdemos(); else { E.hp = 0; vence(); } } return fase; },
    passo: function (n) { passo = n; naCidade = false; P = P || novoP(); if (n >= 6) P.tam = 1.3; comecaPasso(); return HIST[passo]; },
    cidade: function () { C = null; D = null; entraCidade(true); return fase; },
    casa: function () { if (fase !== 'cidade') S.api.cidade(); entraCasa(); return fase; },
    leaoAmigo: function () { amigosCidade++; amigosLista.push('l'); grava('lutaDragoesAmigos', amigosCidade); grava('lutaDragoesAmigosLista', amigosLista.join(',')); return amigosLista.join(','); },
    vai: function (x) { C.x = x; camx = x; C.mota = false; C.h = 0; C.vh = 0; C.fundo = 0; D.cx = x - 70; return { agua: emAgua(x), ilha: naIlha(x) }; },
    forma: function (f) { transformaCidade(true, f); return C.forma; },
    caes: function () { return { caes: caes.slice(), pos: caesPos.map(function (p) { return p && Math.round(p.x); }), festa: festaT > 0 }; },
    extra: function () { return { agachado: !!C.agachado, arb: atrasArbusto(C.x), gazE: gaz.map(function (g) { return g.escapou ? 'escapou' : g.estado; }), gaz: gaz.map(function (g) { return [Math.round(g.x), g.laco]; }), cubs: cubs.length, ilha: ilhaEst, mar: segueMar.slice(), brinca: brinca, gruta: !!C.gruta, rot: C.rot, h: Math.round(C.h), fundo: Math.round(C.fundo || 0), forma: C.forma, x: Math.round(C.x), mota: !!C.mota }; },
    lutaJa: function () { if (fase === 'cidade') lutaT = 0.01; return fase; },
    energia: function (n) { P.energia = n; return n; },
    superCheio: function () { P.super = 100; },
    invencivel: function () { P.inv = 9999; },
    apaga: function () { try { localStorage.removeItem('lutaDragoesHist'); localStorage.removeItem('lutaDragoesForca'); localStorage.removeItem('lutaDragoesAmigos'); } catch (e) { /* nada */ } }
  };

  G.scenes.lutadragoes = S;
})();
