/* Cena — O MERCADO ESTRAGADO, feito a partir de um desenho do Isaac (2026-12-17).

   O ditado: "Um drone que consegue nos disparar e nós conseguimos saltar a coisas de carga.
   Mas isto é num mercado todo estragado e há robôs e aranhas que saltam para nós. E há a nossa
   casa, com uma galinha que tem um capacete só a tapar os olhos. E nós temos pistolas muito
   compridas com foguetões que disparamos."

   Como se joga (visto de lado, como um jogo de plataformas):
   - Começa-se em A NOSSA CASA, o sítio seguro. Lá vive A GALINHA DO CAPACETE: o capacete tapa-lhe
     os olhos, por isso anda às cegas, bate nas paredes (TOINC!) e cacareja. Põe OVOS no ninho:
     cada ovo dá um ❤️. Com o botão 🐔 ela vem connosco pelo mercado (às cegas, claro) e de vez em
     quando põe um ovo pelo caminho. Carregar outra vez e ela fica.
   - Depois da casa vem O MERCADO ESTRAGADO, em 4 sítios cada vez mais partidos: O MERCADO VELHO,
     O MERCADO PARTIDO, O MERCADO DESFEITO (com buracos no chão) e O CORAÇÃO DO MERCADO, onde está
     o DRONÃO. Há bancas tombadas, toldos rasgados, CAIXOTES DE CARGA, contentores e paletes:
     salta-se por cima e para cima deles.
   - ⬅️ ➡️ andam, 🦘 salta (mais tempo carregado = mais alto), 🚀 dispara a PISTOLA MUITO COMPRIDA.
     Os FOGUETÕES procuram sozinhos o mau mais perto que está à frente e também rebentam as bolas
     do drone.
   - Os maus: os ROBÔS andam e empurram; os foguetões desmontam-nos e eles montam-se outra vez,
     agora AMIGOS. As ARANHAS agacham-se e SALTAM para nós; com um foguetão ficam tontas e depois
     amigas, com um laço. Os DRONES voam e disparam bolas lentas (dá para fugir ou rebentá-las);
     ficam tontos e depois amigos. Os amigos vão todos viver para a nossa casa.
   - Ninguém morre: quando nos acertam perdemos um ❤️ e piscamos. Sem corações, vamos descansar a
     casa e a galinha dá-nos força. Nunca há game over. Em casa, 🚩 leva-nos à última bandeira.
   - Quando o DRONÃO fica amigo, todos ficam amigos: festa e troféu 🏆 (guardado).
   - OS CARROS (pedido de 2026-12-24: "também podemos entrar em carros e conduzi-lo, mas lá dentro, e
     pode-se ver por várias vistas"): há 4 estacionados. Com 🚗 entra-se e guia-se pela rua do mercado,
     em 3D: a rua é o mesmo mundo (o mesmo x), com os mesmos robôs, aranhas e drones, e onde se sai do
     carro é onde se fica. 🎥 muda de vista: de dentro (com volante), de trás, de cima, de lado e de
     frente. No carro ninguém nos acerta, e quem leva um toque só dá um pulo para o lado.
   - Para afinar há um piloto automático: G.scenes.mercado.api.piloto(minutos). */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const NOME = 'mercado';
  const GUARDA = 'isaacMercado';

  /* ---------- afinação ---------- */
  const DIF = {
    SOBE: 260,
    GRAV: 2200, ANDA: 330, SALTO: 990, CORTA: 420, COYOTE: 0.1, BUFFER: 0.14,
    VIDAS: 5, INV: 1.6, FOG_V: 700, FOG_CD: 0.5, FOG_MAX: 2, FOG_VIRA: 2.8, FOG_VIDA: 1.4,
    ROBO_V: 85, ROBO_CORRE: 150, ARANHA_AGACHA: 0.55, ARANHA_CD: [1.6, 2.6],
    DRONE_TIRO: [3.0, 2.4, 2.1], BOLA_V: [210, 240, 260], DRONAO_HP: 18, DRONAO_TIRO: 2.2,
    OVO_NINHO: 9, OVO_GALINHA: 24
  };
  const MW = 8800;
  const ZONAS = [
    { id: 'casa', nome: 'A NOSSA CASA', x0: 0, x1: 900, cor: '#ffb703', ceu: ['#8ecae6', '#ffd6a5'], chao: '#bc8a5f', parte: 0 },
    { id: 'velho', nome: 'O MERCADO VELHO', x0: 900, x1: 2700, cor: '#e9c46a', ceu: ['#a8b8c8', '#e0c9a6'], chao: '#a89f91', parte: 0.25 },
    { id: 'partido', nome: 'O MERCADO PARTIDO', x0: 2700, x1: 4600, cor: '#f4a261', ceu: ['#8d99ae', '#c9ada7'], chao: '#8f877b', parte: 0.45 },
    { id: 'desfeito', nome: 'O MERCADO DESFEITO', x0: 4600, x1: 6600, cor: '#e76f51', ceu: ['#6c757d', '#9a8c98'], chao: '#7a7268', parte: 0.65 },
    { id: 'coracao', nome: 'O CORAÇÃO DO MERCADO', x0: 6600, x1: MW, cor: '#9d4edd', ceu: ['#4a4e69', '#8d6b7d'], chao: '#6b6160', parte: 0.85 }
  ];
  const BANDEIRAS = [940, 2740, 4640, 6640];
  const BURACOS = [{ x0: 5250, x1: 5400 }, { x0: 6320, x1: 6470 }, { x0: 7250, x1: 7400 }];
  const ARENA = 7980;
  const CASA = { x0: 60, x1: 640, porta: 640, ninho: 130 };
  const CAMA = { x0: 210, x1: 380 };
  const POLEIRO = { x: 500, h: 230 };

  let tempo, falaT, flash, festa, zonaAtual, dados, sa;
  let heroi, caixas, robos, aranhas, drones, dronao, bolas, fogs, ovos, galinha, parts, textos, decor, amigosCasa, fade, escadas, moedas, prendas;
  let camx, camy, camk, botoes, held, just, toques, stats, dicas;
  const SETAS = ['esq', 'dir'];
  let carros, carro = null, rua, vista = 0, cam3, zAtual = 0, fogsC, caixasR, moedasR;

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  let mudo = false;
  function sfx(n) { if (!mudo && G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (mudo) return;
    if (!ja && falaT > 0) return;
    falaT = 2.6;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (!mudo && G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (!mudo && G.addStars) G.addStars(n); }
  function texto(t, x, y, cor, tam) { if (mudo) return; textos.push({ z: zAtual, t: t, x: x, y: y, age: 0, life: 1.2, cor: cor || '#ffd60a', tam: tam || 30 }); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function zonaIdx(x) { for (let i = 0; i < ZONAS.length; i++) if (x < ZONAS[i].x1) return i; return ZONAS.length - 1; }
  function buracoEm(x, m) { m = m || 0; for (let i = 0; i < BURACOS.length; i++) { const b = BURACOS[i]; if (x > b.x0 + m && x < b.x1 - m) return b; } return null; }
  function pertoBuraco(x, m) { for (let i = 0; i < BURACOS.length; i++) { const b = BURACOS[i]; if (x > b.x0 - m && x < b.x1 + m) return b; } return null; }
  function puff(x, y, n, cor) {
    if (mudo) return;
    for (let i = 0; i < n; i++) parts.push({ z: zAtual, x: x, y: y, vx: rnd(-220, 220), vy: rnd(-260, -40), r: rnd(6, 14), age: 0, life: rnd(0.4, 0.8), cor: cor || 'rgba(200,200,200,0.85)', g: 200 });
  }
  function brilhos(x, y, n, cor) {
    if (mudo) return;
    for (let i = 0; i < n; i++) parts.push({ z: zAtual, x: x, y: y, vx: rnd(-260, 260), vy: rnd(-320, -60), r: rnd(3, 7), age: 0, life: rnd(0.5, 1), cor: cor || '#ffd60a', g: 400, brilho: true });
  }

  // a zona segura do ecrã (o entalhe do iPhone): os botões e o HUD ficam por dentro
  let sonda = null, saCache = null, saT = 0;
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

  /* ---------- guardar ---------- */
  function carrega() {
    const d = { trofeus: 0, bandeira: -1, moedas: 0 };
    try {
      if (typeof localStorage !== 'undefined') {
        const v = JSON.parse(localStorage.getItem(GUARDA) || 'null');
        if (v && typeof v === 'object') { d.trofeus = Math.max(0, v.trofeus | 0); d.bandeira = clamp(v.bandeira == null ? -1 : v.bandeira | 0, -1, BANDEIRAS.length - 1); d.moedas = Math.max(0, v.moedas | 0); }
      }
    } catch (e) { /* começa do zero */ }
    return d;
  }
  function guarda() {
    if (mudo) return;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(GUARDA, JSON.stringify(dados)); } catch (e) { /* nada */ }
  }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    tempo = 0; falaT = 0; flash = 0; festa = 0; zonaAtual = 0; fade = null; dicas = {};
    stats = { foguetes: 0, acertos: 0, levou: 0, quedas: 0, casa: 0, ovos: 0, amigos: 0, saltos: 0 };
    dados = carrega();
    sa = seguro();
    heroi = novoHeroi(380);
    criaMundo();
    camx = heroi.x; camy = -200; camk = 1;
    held = {}; just = {}; toques = {};
    botoes = [];
    layout();
    ligaToques();
    banner('🚀 O MERCADO ESTRAGADO 🐔', 2600);
    diz('Esta é a nossa casa, com a galinha do capacete! Vamos ao mercado estragado. Os foguetões fazem os maus ficar amigos!', true);
  };
  S.exit = function () { carro = null; desligaToques(); guarda(); };

  function novoHeroi(x) {
    return { x: x, y: 0, vx: 0, vy: 0, dir: 1, chao: true, coyote: 0, buffer: 0, passo: 0, vidas: DIF.VIDAS, inv: 0, cd: 0, recuo: 0, seguroX: x, seguroY: 0, sobre: null, deitado: false, bandeira: -1, escada: null };
  }

  function criaMundo() {
    criaCarros();
    caixas = [];
    // tipo: caixote (de carga), contentor, palete, banca (tombada, baixinha)
    function cx(x, w, h, tipo, em) {
      const base = em ? em.y : 0;
      const b = { x: x, y: base - h, w: w, h: h, tipo: tipo || 'caixote', s: semente(x, 1) };
      caixas.push(b); return b;
    }
    // as vigas no ar (os andares do desenho do Isaac)
    function viga(x, w, topo) { caixas.push({ x: x, y: topo, w: w, h: 18, tipo: 'viga', s: semente(x, 1) }); }
    viga(2110, 180, -200);
    viga(3470, 280, -250);
    viga(4440, 160, -190);
    viga(5810, 240, -250);
    viga(6960, 220, -200);
    // as escadas (pedido do Isaac): cada uma leva a um andar lá em cima com moedas ou uma surpresa 🎁
    escadas = []; moedas = []; prendas = [];
    function escada(x, baixo, cima) { escadas.push({ x: x, y0: baixo, y1: cima, casa: x < CASA.x1 }); }
    function moedasEm(x, w, topo, n) { for (let i = 0; i < n; i++) moedas.push({ x: x + w * (i + 1) / (n + 1), y: topo - 26, fase: i * 0.7, apanhada: false }); }
    function prenda(x, topo) { prendas.push({ x: x, y: topo, aberta: false }); }
    // na casa: o sótão por baixo da janela alta, com uma surpresa que volta sempre que se vem descansar
    caixas.push({ x: CASA.x0, y: -300, w: 190, h: 18, tipo: 'viga', sotao: true, s: 0 });
    escada(90, 0, -300); prenda(200, -300);
    // O MERCADO VELHO
    viga(1190, 170, -300); escada(1215, 0, -300); moedasEm(1190, 170, -300, 3);
    viga(1560, 150, -320); escada(1640, 0, -320); moedasEm(1560, 150, -320, 3);
    escada(2140, 0, -200); moedasEm(2110, 180, -200, 2);
    viga(2200, 180, -400); escada(2250, -200, -400); prenda(2330, -400);
    // O MERCADO PARTIDO
    escada(3500, 0, -250); moedasEm(3470, 280, -250, 4);
    viga(2980, 180, -380); escada(3100, -150, -380); prenda(3020, -380);
    viga(4180, 180, -330); escada(4235, 0, -330); moedasEm(4180, 180, -330, 3);
    // O MERCADO DESFEITO
    viga(4640, 150, -300); escada(4700, 0, -300); moedasEm(4640, 150, -300, 3);
    viga(4960, 180, -320); escada(5000, 0, -320); moedasEm(4960, 180, -320, 3);
    escada(5830, 0, -250); moedasEm(5810, 240, -250, 2);
    viga(5960, 180, -440); escada(6020, -250, -440); prenda(6100, -440);
    // O CORAÇÃO DO MERCADO
    escada(6990, 0, -200); moedasEm(6960, 220, -200, 2);
    viga(7040, 150, -400); escada(7150, -200, -400); prenda(7070, -400);
    viga(7440, 160, -330); escada(7480, 0, -330); moedasEm(7440, 160, -330, 3);
    viga(7760, 180, -320); escada(7800, 0, -320); prenda(7900, -320); moedasEm(7760, 120, -320, 2);
    // O MERCADO VELHO
    cx(1100, 80, 80);
    const a1 = cx(1400, 90, 90); cx(1490, 90, 90); cx(1445, 80, 80, 'caixote', a1);
    cx(1700, 130, 26, 'palete');
    cx(1900, 100, 100);
    cx(2010, 80, 80);
    cx(2300, 80, 80);
    const a2 = cx(2380, 80, 80); cx(2380, 80, 80, 'caixote', a2);
    // O MERCADO PARTIDO
    cx(2820, 80, 80);
    cx(2900, 260, 150, 'contentor');
    cx(3300, 80, 80);
    const a3 = cx(3380, 80, 80); cx(3380, 80, 80, 'caixote', a3);
    cx(3600, 130, 26, 'palete');
    cx(3800, 240, 140, 'contentor');
    cx(4100, 90, 90);
    const a4 = cx(4300, 80, 80); cx(4300, 80, 80, 'caixote', a4);
    // O MERCADO DESFEITO (com buracos: antes de cada buraco há chão para correr e depois chão para aterrar)
    cx(4780, 80, 80);
    cx(4860, 80, 80);
    cx(5560, 240, 160, 'contentor');
    cx(5920, 90, 90);
    // O CORAÇÃO DO MERCADO
    cx(6760, 80, 80);
    cx(6860, 90, 90);
    cx(7560, 90, 90);
    const a6 = cx(7650, 80, 80); cx(7650, 80, 80, 'caixote', a6);
    cx(8180, 80, 80);
    cx(8560, 80, 80);

    // os maus (zona = dificuldade)
    robos = []; aranhas = []; drones = []; bolas = []; fogs = []; parts = []; textos = []; amigosCasa = [];
    // cada robô anda no seu bocado de chão (ou em cima de um contentor), entre caixotes e buracos
    function robo(x, z) {
      const y = topoSpawn(x), v = vao(x, y);
      robos.push({ tipo: 'robo', x: x, x0: x, y: y, a: v.a, b: v.b, dir: -1, z: z, hp: [2, 2, 3, 3, 4][z], hpMax: [2, 2, 3, 3, 4][z], st: 'anda', t: 0, passo: rnd(0, 6), pecas: null, abana: 0 });
    }
    function aranha(x, z) {
      const y = topoSpawn(x);
      aranhas.push({ tipo: 'aranha', x: x, x0: x, y: y, y0: y, vx: 0, vy: 0, z: z, hp: z >= 3 ? 2 : 1, hpMax: z >= 3 ? 2 : 1, st: 'espera', t: rnd(0.5, 1.5), dir: -1, abana: 0 });
    }
    function drone(x, z) { drones.push({ tipo: 'drone', x: x, x0: x, y: -300, y0: -300, z: z, hp: z >= 3 ? 4 : 3, hpMax: z >= 3 ? 4 : 3, st: 'voa', t: rnd(1.5, 2.5), lado: 1, ladoT: 3, luz: 0, abana: 0, rot: 0 }); }
    robo(1250, 1); robo(1780, 1); robo(2150, 1); robo(2560, 1);
    aranha(1945, 1);
    robo(3230, 2); robo(3540, 2); robo(3920, 2); robo(4245, 2);
    aranha(3000, 2); aranha(3420, 2); aranha(4140, 2);
    drone(3700, 2);
    robo(5680, 3); robo(6180, 3);
    aranha(4900, 3); aranha(5720, 3); aranha(5965, 3); aranha(6550, 3);
    drone(5100, 3); drone(6000, 3);
    robo(7080, 4); robo(7860, 4); robo(8380, 4);
    aranha(6900, 4); aranha(7690, 4); aranha(8600, 4);
    drone(7300, 4);
    dronao = { tipo: 'dronao', x: 8450, x0: 8450, y: -290, z: 4, hp: DIF.DRONAO_HP, hpMax: DIF.DRONAO_HP, st: 'dorme', t: 2, lado: 1, luz: 0, abana: 0, rot: 0 };

    // a casa: a galinha e os ovos no ninho
    galinha = { x: POLEIRO.x, y: -POLEIRO.h, vx: 0, vy: 0, dir: -1, st: 'casa', t: 4, poleiro: true, sobe: false, passo: 0, toinc: 0, ovoT: DIF.OVO_GALINHA, bica: 0, asa: 0 };
    ovos = [{ x: CASA.ninho - 14, y: -16, ninho: true }, { x: CASA.ninho + 12, y: -16, ninho: true }];
    ovos.ninhoT = DIF.OVO_NINHO;

    // o que se vê e não se toca (bancas tombadas, toldos rasgados, fruta, candeeiros partidos)
    decor = [];
    for (let i = 0; i < 70; i++) {
      const x = 960 + i * 112 + semente(i, 2) * 60;
      if (x > MW - 60 || pertoBuraco(x, 40)) continue;
      const z = zonaIdx(x), r = semente(i, 3);
      const tipo = r < 0.25 ? 'banca' : r < 0.35 ? 'candeeiro' : r < 0.48 ? 'fruta' : r < 0.58 ? 'placa' : r < 0.66 ? 'pneu' : r < 0.76 ? 'carro' : r < 0.9 ? 'torre' : 'poca';
      decor.push({ x: x, tipo: tipo, z: z, s: semente(i, 4), s2: semente(i, 5) });
    }
  }

  /* o topo mais alto de uma caixa por baixo de x (entre y1 e y2), ou null */
  function topoEm(x, y1, y2, meia) {
    meia = meia || 0;
    let m = null;
    for (let i = 0; i < caixas.length; i++) {
      const b = caixas[i];
      if (x + meia > b.x && x - meia < b.x + b.w && b.y >= y1 && b.y <= y2) { if (m == null || b.y < m) m = b.y; }
    }
    return m;
  }
  // onde nasce um mau: em cima do caixote ou contentor que lá estiver (as vigas não contam)
  function topoSpawn(x) {
    let m = 0;
    caixas.forEach(function (b) { if (b.tipo !== 'viga' && x > b.x && x < b.x + b.w && b.y < m) m = b.y; });
    return m;
  }
  function vao(x, y) {
    const z = ZONAS[zonaIdx(x)];
    function livre(px) {
      if (px < z.x0 + 20 || px > z.x1 - 20) return false;
      if (y === 0) return !dentroCaixa(px, -10) && !buracoEm(px);
      return topoEm(px, y - 1, y + 1) != null && !dentroCaixa(px, y - 10);
    }
    let a = x, b = x;
    while (livre(a - 10)) a -= 10;
    while (livre(b + 10)) b += 10;
    return { a: a + 26, b: Math.max(a + 26, b - 26) };
  }
  function dentroCaixa(x, y) {
    for (let i = 0; i < caixas.length; i++) { const b = caixas[i]; if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return b; }
    return null;
  }

  /* =====================================================================
     TOQUES (multi-toque, botões desenhados no canvas)
     ===================================================================== */
  let cvEl = null;
  function ativo() { return typeof document === 'undefined' || document.body.classList.contains('scene-' + NOME); }
  function ptr(e) { return { x: e.clientX, y: e.clientY }; }
  function onDown(e) { if (!ativo()) return; if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onMove(e) { if (!ativo()) return; toqueMove(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onUp(e) { if (!ativo()) return; toqueUp(e.pointerId == null ? 1 : e.pointerId); }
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
    toques[id] = { tipo: 'tap' };
  }
  function toqueMove(id, p) {
    const t = toques[id];
    if (!t || t.tipo !== 'btn' || SETAS.indexOf(t.nome) < 0) return;
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (SETAS.indexOf(b.nome) >= 0 && b.nome !== t.nome && dist(p.x, p.y, b.x, b.y) <= b.r * 1.1) {
        held[t.nome] = false; t.nome = b.nome; held[b.nome] = true; just[b.nome] = true;
        return;
      }
    }
  }
  function toqueUp(id) {
    const t = toques[id];
    if (!t) return;
    if (t.tipo === 'btn') held[t.nome] = false;
    delete toques[id];
  }

  function pertoGalinha() { return Math.abs(galinha.x - heroi.x) < 150 && Math.abs(galinha.y - heroi.y) < 260; }
  function podeBandeira() { return dados.bandeira >= 0 && heroi.x < ZONAS[0].x1 - 60; }

  function layout() {
    saT -= 1;
    if (!saCache || saT <= 0) { saCache = seguro(); saT = 30; }
    sa = saCache;
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.09, 36, 56), d = R * 2.35;
    if (carro) { layoutCarro(W, H, deitado, R, d); return; }
    const fx = W - sa.r - 16 - R * 1.15, fy = H - sa.b - 16 - R * 1.15;
    botoes = [];
    botoes.push({ nome: 'fogo', x: fx, y: fy, r: R * 1.15, ic: '🚀', cor: '#d62828', carga: heroi.cd > 0 ? 1 - heroi.cd / DIF.FOG_CD : null });
    botoes.push({ nome: 'salto', x: deitado ? fx - d * 1.02 : fx - d * 1.02, y: deitado ? fy + R * 0.05 : fy + R * 0.05, r: R, ic: '🦘', cor: '#3a86ff' });
    let ky = fy - d * 1.02;
    if (pertoGalinha() && !fade) {
      botoes.push({ nome: 'galinha', x: fx, y: ky, r: R * 0.9, ic: '🐔', cor: galinha.st === 'segue' ? '#2b9348' : '#bc6c25', pisca: galinha.st !== 'segue' && !dicas.galinha });
      ky -= d * 0.92;
    }
    if (carroPerto() && !fade) { botoes.push({ nome: 'carro', x: fx, y: ky, r: R, ic: '🚗', cor: '#e11d2e', pisca: true }); ky -= d * 0.96; }
    if (podeBandeira() && !fade) botoes.push({ nome: 'bandeira', x: fx, y: ky, r: R * 0.9, ic: '🚩', cor: '#6a4c93', pisca: true });
    const r2 = R * 0.95, sp = r2 * 2.3;
    const ax = sa.l + 14 + r2, ay = H - sa.b - 16 - r2;
    botoes.push({ nome: 'esq', x: ax, y: ay, r: r2, ic: '⬅️', cor: '#495057', seta: true });
    botoes.push({ nome: 'dir', x: ax + sp, y: ay, r: r2, ic: '➡️', cor: '#495057', seta: true });
    if (heroi && escadas && escadaPerto() && !fade) {
      // encostado a uma escada: o 🛌 dá lugar às setas de subir e descer
      const ex = deitado ? ax + sp * 2 : ax + sp / 2, ey = deitado ? ay : ay - sp * 0.95;
      botoes.push({ nome: 'desce', x: ex, y: ey, r: r2 * 0.9, ic: '⬇️', cor: '#e85d04', seta: true });
      botoes.push({ nome: 'sobe', x: ex, y: ey - sp * 0.95, r: r2 * 0.9, ic: '⬆️', cor: '#e85d04', seta: true, pisca: !dicas.escada });
    } else if (deitado) botoes.push({ nome: 'deita', x: ax + sp * 2, y: ay, r: r2 * 0.9, ic: '🛌', cor: heroi.deitado ? '#2b9348' : '#6c757d' });
    else botoes.push({ nome: 'deita', x: ax + sp / 2, y: ay - sp * 0.95, r: r2 * 0.85, ic: '🛌', cor: heroi.deitado ? '#2b9348' : '#6c757d' });
  }

  const TECLAS = { fogo: 'fire', salto: 'jump', galinha: 'horn', bandeira: 'chama', deita: 'down', carro: 'campo', sair: 'campo', vista: 'chama', buzina: 'horn' };
  function carregou(n) { const I = G.input; return !!just[n] || !!(TECLAS[n] && I && I.just && I.just[TECLAS[n]]); }
  function segura(n) { const I = G.input; if (held[n]) return true; return !!(TECLAS[n] && I && I.held && I.held[TECLAS[n]]); }
  function eixo() {
    const I = G.input, k = (I && I.held) || {};
    let x = 0;
    if (held.esq || k.left) x -= 1;
    if (held.dir || k.right) x += 1;
    return x;
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt;
    if (falaT > 0) falaT -= dt;
    if (flash > 0) flash -= dt;
    layout();
    if (carro) atualizaCarro(dt);
    else if (fade) atualizaFade(dt);
    else if (carregou('carro') && carroPerto()) entraCarro(carroPerto());
    else atualizaHeroi(dt);
    atualizaFogs(dt);
    atualizaRobos(dt);
    atualizaAranhas(dt);
    atualizaDrones(dt);
    atualizaDronao(dt);
    atualizaBolas(dt);
    if (carro && galinha.st === 'segue') { galinha.x = heroi.x; galinha.y = 0; galinha.vy = 0; } else atualizaGalinha(dt);
    atualizaOvos(dt);
    atualizaParts(dt);
    atualizaZona();
    if (festa > 0) {
      festa -= dt;
      if (Math.random() < dt * 5) fogoArtificio(camx + rnd(-500, 500), camy - rnd(150, 420));
    }
    just = {};
    // a câmara
    const W = G.W, H = G.H, deitado = W > H;
    camk = deitado ? clamp(Math.min(W / 720, H / 470), 0.5, 1.2) : clamp(Math.min(W / 600, H / 760), 0.55, 1.2);
    const base = -(deitado ? 0.28 : 0.2) * H / camk;
    let ty = Math.min(base, heroi.y - 60 + 0.12 * H / camk);
    // na luta com o Dronão a câmara sobe para se verem os dois
    if ((dronao.st === 'luta' || dronao.st === 'tonto') && heroi.x > ARENA - 200) ty = Math.min(ty, (dronao.y + Math.min(heroi.y, 0)) / 2 - 50);
    const ax = dronao.st === 'luta' && heroi.x > ARENA ? (heroi.x + dronao.x) / 2 : heroi.x + heroi.dir * 90;
    camx += (ax - camx) * Math.min(1, dt * 4);
    camy += (ty - camy) * Math.min(1, dt * 4);
    const meia = W / 2 / camk;
    camx = clamp(camx, Math.min(meia, MW / 2) - 40, Math.max(MW - meia, MW / 2) + 40);
  };

  function atualizaHeroi(dt) {
    const h = heroi;
    if (h.inv > 0) h.inv -= dt;
    if (h.cd > 0) h.cd -= dt;
    if (h.recuo > 0) h.recuo -= dt * 5;
    let ax = eixo();
    // as escadas: encostado a uma, ⬆️ sobe e ⬇️ desce (no teclado, as setas de cima e de baixo)
    const K = (G.input && G.input.held) || {};
    const cima = !!(held.sobe || K.up), baixo = !!(held.desce || K.down);
    const esc = h.escada ? null : escadaPerto();
    if (esc && ((cima && h.y > esc.y1 + 4) || (baixo && h.chao && h.y < esc.y1 + 4))) {
      h.escada = esc; h.vx = 0; h.vy = 0; h.buffer = 0; h.deitado = false;
      if (!dicas.escada) { dicas.escada = true; diz(cima ? 'Vamos subir a escada!' : 'Vamos descer a escada!'); }
    }
    if (h.escada) {
      sobeEscada(dt, ax, cima, baixo, K);
    } else {
    // deitado no chão com a pistola no tripé: não anda, mas as bolas passam por cima
    const quer = segura('deita') && h.chao;
    if (quer && !h.deitado) { sfx('hop'); if (!dicas.deita) { dicas.deita = true; diz('Deitado no chão, as bolas do drone passam por cima!'); } }
    h.deitado = quer;
    if (h.deitado) { if (ax) h.dir = ax > 0 ? 1 : -1; ax = 0; }
    if (ax) h.dir = ax > 0 ? 1 : -1;
    const alvo = ax * DIF.ANDA;
    const acel = h.chao ? 2600 : 1700;
    if (h.vx < alvo) h.vx = Math.min(alvo, h.vx + acel * dt);
    else if (h.vx > alvo) h.vx = Math.max(alvo, h.vx - acel * dt);
    if (h.chao && Math.abs(h.vx) > 20) h.passo += dt * Math.abs(h.vx) / 26;
    // saltar (com uma pequena folga antes de aterrar e depois de sair da borda)
    if (carregou('salto')) h.buffer = DIF.BUFFER;
    else if (h.buffer > 0) h.buffer -= dt;
    if (h.chao) h.coyote = DIF.COYOTE; else if (h.coyote > 0) h.coyote -= dt;
    if (h.buffer > 0 && h.coyote > 0 && !h.deitado) {
      h.vy = -DIF.SALTO; h.chao = false; h.coyote = 0; h.buffer = 0; h.sobre = null; stats.saltos++;
      sfx('hop'); puff(h.x, h.y, 3, 'rgba(180,170,150,0.7)');
    }
    if (!segura('salto') && h.vy < -DIF.CORTA) h.vy = -DIF.CORTA;
    // disparar a pistola muito comprida
    if (carregou('fogo') || (segura('fogo') && h.cd <= 0 && tempo % 0.5 < dt)) dispara();
    // mexer em x (as caixas são paredes)
    h.x += h.vx * dt;
    const meia = 18, alt = 92;
    for (let i = 0; i < caixas.length; i++) {
      const b = caixas[i];
      if (h.y > b.y + 1 && h.y - alt < b.y + b.h && h.x + meia > b.x && h.x - meia < b.x + b.w) {
        if (h.x < b.x + b.w / 2) h.x = b.x - meia; else h.x = b.x + b.w + meia;
        h.vx = 0;
      }
    }
    h.x = clamp(h.x, 40, MW - 40);
    // mexer em y
    const yAntes = h.y;
    h.vy = Math.min(h.vy + DIF.GRAV * dt, 1500);
    h.y += h.vy * dt;
    h.chao = false; h.sobre = null;
    for (let i = 0; i < caixas.length; i++) {
      const b = caixas[i];
      if (h.x + meia > b.x && h.x - meia < b.x + b.w) {
        if (h.vy >= 0 && yAntes <= b.y + 1 && h.y >= b.y) { h.y = b.y; h.vy = 0; h.chao = true; h.sobre = b; }
        else if (h.vy < 0 && h.y - alt < b.y + b.h && yAntes - alt >= b.y + b.h - 1) { h.y = b.y + b.h + alt; h.vy = 0; }
      }
    }
    if (!h.chao && h.y >= 0 && yAntes <= 0.5 && !buracoEm(h.x, 14)) { h.y = 0; h.vy = 0; h.chao = true; }
    // caiu num buraco: perde um coração e volta à borda segura
    if (h.y > 420) {
      stats.quedas++;
      h.x = h.seguroX; h.y = h.seguroY - 10; h.vx = 0; h.vy = 0;
      magoa(null, 'Caí no buraco! Cuidado com os buracos!');
      puff(h.x, h.y, 6);
    }
    if (h.chao && !pertoBuraco(h.x, 70)) { h.seguroX = h.x; h.seguroY = h.y; }
    }
    // moedas e surpresas lá em cima
    moedas.forEach(function (m) {
      if (m.apanhada || Math.abs(m.x - h.x) > 30 || m.y < h.y - 100 || m.y > h.y + 10) return;
      m.apanhada = true; dados.moedas = (dados.moedas || 0) + 1; stats.moedas = (stats.moedas || 0) + 1;
      sfx('ping'); brilhos(m.x, m.y, 6, '#ffd60a'); texto('🪙', m.x, m.y - 30, '#ffd60a', 26);
      if (!dicas.moeda) { dicas.moeda = true; diz('Uma moeda! Lá em cima há moedas e surpresas!'); }
    });
    prendas.forEach(function (p) {
      if (p.aberta || Math.abs(p.x - h.x) > 50 || Math.abs(p.y - h.y) > 30) return;
      p.aberta = true; surpresa(p);
    });
    // ovos (os do ninho e os que a galinha põe pelo caminho)
    for (let i = ovos.length - 1; i >= 0; i--) {
      const o = ovos[i];
      if (Math.abs(o.x - h.x) < 34 && o.y > h.y - 90 && o.y < h.y + 10 && h.vidas < DIF.VIDAS) {
        ovos.splice(i, 1); h.vidas++; stats.ovos++;
        sfx('heart'); brilhos(o.x, o.y - 10, 8, '#ff4d6d'); texto('❤️ +1', o.x, o.y - 40, '#ff4d6d');
        diz('Um ovo da galinha! Mais um coração!');
      }
    }
    // a bandeira de cada sítio guarda-se ao passar
    for (let i = 0; i < BANDEIRAS.length; i++) {
      if (h.x > BANDEIRAS[i] && h.bandeira < i) {
        h.bandeira = i;
        if (dados.bandeira < i) { dados.bandeira = i; guarda(); }
        if (i > 0) { sfx('star'); texto('🚩', BANDEIRAS[i], -200, '#fff', 40); }
      }
    }
    // a galinha: vem connosco ou fica em casa
    if (carregou('galinha') && pertoGalinha()) {
      dicas.galinha = true;
      if (galinha.st === 'segue') { galinha.st = 'fica'; galinha.x0 = galinha.x; diz('Fica aqui, galinha! Depois vens para casa.', true); sfx('quack'); }
      else { galinha.st = 'segue'; galinha.poleiro = false; galinha.sobe = false; galinha.ovoT = DIF.OVO_GALINHA; diz('Anda, galinha! Vem comigo! Có-có-ró!', true); sfx('quack'); }
    }
    if (carregou('bandeira') && podeBandeira()) {
      const bx = BANDEIRAS[dados.bandeira] + 20;
      fade = { t: 0, meio: false, para: bx, tipo: 'bandeira' };
      sfx('whoosh'); diz('Para a bandeira!', true);
    }
    // contacto com os maus
    if (h.inv <= 0) {
      const cy = h.y - 46;
      robos.forEach(function (r) { if (r.st === 'anda' && Math.abs(r.x - h.x) < 42 && cy > r.y - 120 && cy < r.y + 10) magoa(r); });
      aranhas.forEach(function (a) { if ((a.st === 'salta' || a.st === 'espera' || a.st === 'agacha' || a.st === 'pausa') && dist(a.x, a.y - 20, h.x, cy) < 52) magoa(a); });
    }
  }

  function magoa(quem, frase) {
    const h = heroi;
    if (h.inv > 0 && quem) return;
    h.vidas--; h.inv = DIF.INV; stats.levou++;
    const de = 'de_' + (quem ? (quem.tipo || 'bola') : 'buraco'); stats[de] = (stats[de] || 0) + 1;
    flash = 0.25;
    if (quem) {
      const dd = h.x < quem.x ? -1 : 1; h.escada = null; h.vx = dd * 360; h.vy = -480; h.chao = false;
      if (quem.tipo === 'robo') { quem.recua = 1.2; quem.dir = -dd; }   // o robô também recua um bocado
    }
    sfx('ouch'); G.shake = Math.max(G.shake || 0, 0.25);
    if (h.vidas <= 0) {
      h.vidas = 0;
      fade = { t: 0, meio: false, para: 380, tipo: 'casa' };
      diz('Ufa! Estou cansado. Vamos descansar à nossa casa!', true);
    } else diz(frase || (h.vidas === 1 ? 'Ai! Só tenho um coração! Vai à casa buscar ovos!' : 'Ai! Cuidado!'), !!frase || h.vidas === 1);
  }

  /* ---------- as escadas ---------- */
  // a escada a que o herói está encostado (de pé no fundo, no topo, ou a meio)
  function escadaPerto() {
    const h = heroi;
    if (h.escada) return h.escada;
    for (let i = 0; i < escadas.length; i++) {
      const l = escadas[i];
      if (Math.abs(h.x - l.x) < 30 && h.y >= l.y1 - 4 && h.y <= l.y0 + 4) return l;
    }
    return null;
  }
  function sobeEscada(dt, ax, cima, baixo, K) {
    const h = heroi, l = h.escada;
    h.deitado = false; h.vx = 0; h.vy = 0; h.chao = false; h.coyote = 0; h.sobre = null;
    h.x += (l.x - h.x) * Math.min(1, dt * 14);
    if (ax) h.dir = ax > 0 ? 1 : -1;
    const v = (baixo ? 1 : 0) - (cima ? 1 : 0);
    h.y += v * DIF.SOBE * dt;
    if (v) h.passo += dt * 9;
    if (carregou('fogo') || (segura('fogo') && h.cd <= 0 && tempo % 0.5 < dt)) dispara();
    if (h.y <= l.y1) {
      // chegou lá acima: fica de pé no andar de cima
      h.y = l.y1; h.escada = null; h.chao = true; h.coyote = DIF.COYOTE;
      sfx('pop'); puff(h.x, h.y, 3, 'rgba(255,255,255,0.7)');
    } else if (h.y >= l.y0) {
      h.y = l.y0; h.escada = null; h.chao = true; h.coyote = DIF.COYOTE;
    } else if (carregou('salto') && !K.up) {
      // saltar da escada para o lado
      h.escada = null; h.vy = -DIF.SALTO * 0.7; h.vx = h.dir * DIF.ANDA; sfx('hop');
    }
  }
  // as surpresas: corações cheios, uma chuva de moedas ou fogo de artifício com estrelas
  let surpresaN = 0;
  function surpresa(p) {
    const qual = surpresaN++ % 3;
    sfx('magia'); brilhos(p.x, p.y - 30, 14, '#ffd60a');
    if (qual === 0) {
      heroi.vidas = DIF.VIDAS; texto('❤️❤️❤️', p.x, p.y - 60, '#ff4d6d', 30);
      diz('Uma surpresa! Corações cheios!', true);
    } else if (qual === 1) {
      dados.moedas = (dados.moedas || 0) + 5; stats.moedas = (stats.moedas || 0) + 5;
      texto('🪙 +5', p.x, p.y - 60, '#ffd60a', 32); brilhos(p.x, p.y - 40, 16, '#ffd60a');
      diz('Uma surpresa! Cinco moedas!', true);
    } else {
      for (let i = 0; i < 4; i++) fogoArtificio(p.x + rnd(-160, 160), p.y - rnd(120, 260));
      estrelas(3); texto('⭐⭐⭐', p.x, p.y - 60, '#fff', 30);
      diz('Uma surpresa! Fogo de artifício!', true);
    }
    guarda();
  }

  function atualizaFade(dt) {
    fade.t += dt;
    if (!fade.meio && fade.t > 0.7) {
      fade.meio = true;
      const h = heroi, bx = fade.para;
      const bandeira = h.bandeira, vidas = h.vidas;
      Object.assign(h, novoHeroi(bx));
      h.bandeira = bandeira; h.vidas = vidas;
      h.dir = 1; h.inv = 1;
      if (fade.tipo === 'casa') {
        stats.casa++;
        h.vidas = DIF.VIDAS;
        if (galinha.st === 'segue' || galinha.st === 'fica') { galinha.st = 'casa'; galinha.x = POLEIRO.x; galinha.y = -POLEIRO.h; galinha.poleiro = true; galinha.sobe = false; galinha.t = 4; }
        reiniciaMaus();
        prendas.forEach(function (p) { if (p.x < CASA.x1) p.aberta = false; });
      }
      if (galinha.st === 'segue') { galinha.x = bx - 90; galinha.y = -200; galinha.vy = 0; }
      camx = bx; bolas = []; fogs = [];
    }
    if (fade.t > 1.4) {
      if (fade.tipo === 'casa') { diz('A galinha deu-nos força! Corações cheios. Vamos outra vez!', true); sfx('heart'); }
      fade = null;
    }
  }
  // quando se vai descansar a casa, os maus que ainda não são amigos voltam ao seu sítio
  function reiniciaMaus() {
    robos.forEach(function (r) { if (r.st === 'anda') { r.x = r.x0; r.hp = r.hpMax; } });
    aranhas.forEach(function (a) { if (a.st !== 'amigo' && a.st !== 'tonta' && a.st !== 'casa') { a.x = a.x0; a.y = a.y0; a.vx = a.vy = 0; a.st = 'espera'; a.t = 1; a.hp = a.hpMax; } });
    drones.forEach(function (d) { if (d.st === 'voa') { d.x = d.x0; d.y = d.y0; d.hp = d.hpMax; } });
    if (dronao.st === 'luta' || dronao.st === 'dorme') { dronao.st = 'dorme'; dronao.x = dronao.x0; dronao.y = -290; }   // o Dronão guarda os foguetões que já levou
  }

  /* ---------- os foguetões ---------- */
  function dispara() {
    const h = heroi;
    if (h.cd > 0 || fogs.length >= DIF.FOG_MAX) return;
    h.cd = DIF.FOG_CD; h.recuo = 1; stats.foguetes++;
    const mx = h.x + h.dir * 165, my = h.y - (h.deitado ? 28 : 56);
    sfx('whoosh');
    // um mau colado a nós (entre nós e a ponta da pistola) leva logo com o foguetão
    const colado = mausVivos().filter(function (m) { const c = centro(m); return (c.x - h.x) * h.dir > -10 && (c.x - h.x) * h.dir < 170 + c.r * 0.5 && Math.abs(c.y - my) < c.r + 24; })[0];
    if (colado) { const c = centro(colado); explode(c.x, c.y); acerta(colado, { a: h.dir > 0 ? 0 : Math.PI }); return; }
    if (dentroCaixa(mx, my)) { explode(mx - h.dir * 20, my, true); return; }
    fogs.push({ x: mx, y: my, a: h.dir > 0 ? 0 : Math.PI, v: DIF.FOG_V, vida: DIF.FOG_VIDA, rasto: [] });
    puff(mx, my, 2, 'rgba(255,220,150,0.8)');
  }
  function mausVivos() {
    const l = [];
    robos.forEach(function (r) { if (r.st === 'anda') l.push(r); });
    aranhas.forEach(function (a) { if (a.st === 'espera' || a.st === 'agacha' || a.st === 'salta' || a.st === 'pausa') l.push(a); });
    drones.forEach(function (d) { if (d.st === 'voa') l.push(d); });
    if (dronao.st === 'luta') l.push(dronao);
    return l;
  }
  function centro(m) {
    if (m.tipo === 'robo') return { x: m.x, y: m.y - 62, r: 38 };
    if (m.tipo === 'aranha') return { x: m.x, y: m.y - 22, r: 36 };
    if (m.tipo === 'drone') return { x: m.x, y: m.y, r: 42 };
    return { x: m.x, y: m.y, r: 90 };
  }
  function atualizaFogs(dt) {
    const vivos = mausVivos();
    for (let i = fogs.length - 1; i >= 0; i--) {
      const f = fogs[i];
      f.vida -= dt;
      // procura o mau mais perto que está à frente
      let alvo = null, md = 620;
      const fx = Math.cos(f.a), fy = Math.sin(f.a);
      vivos.forEach(function (m) {
        const c = centro(m), dx = c.x - f.x, dy = c.y - f.y, d = Math.hypot(dx, dy);
        if (d < md && (dx * fx + dy * fy) > d * 0.25) { md = d; alvo = c; }
      });
      if (alvo) {
        const quer = Math.atan2(alvo.y - f.y, alvo.x - f.x);
        let dA = quer - f.a; while (dA > Math.PI) dA -= TAU; while (dA < -Math.PI) dA += TAU;
        f.a += clamp(dA, -DIF.FOG_VIRA * dt, DIF.FOG_VIRA * dt);
      }
      f.x += Math.cos(f.a) * f.v * dt; f.y += Math.sin(f.a) * f.v * dt;
      if (!mudo) { f.rasto.push({ x: f.x, y: f.y }); if (f.rasto.length > 16) f.rasto.shift(); }
      // bate em alguém?
      let bateu = false;
      for (let k = 0; k < vivos.length && !bateu; k++) {
        const m = vivos[k], c = centro(m);
        if (dist(f.x, f.y, c.x, c.y) < c.r) { bateu = true; acerta(m, f); }
      }
      for (let k = bolas.length - 1; k >= 0 && !bateu; k--) {
        if (dist(f.x, f.y, bolas[k].x, bolas[k].y) < 30) { bateu = true; texto('PUF!', bolas[k].x, bolas[k].y - 20, '#fff', 26); bolas.splice(k, 1); sfx('pop'); }
      }
      if (!bateu && (dentroCaixa(f.x, f.y) || (f.y > 0 && !buracoEm(f.x)) || f.vida <= 0 || f.x < 0 || f.x > MW)) bateu = true;
      if (bateu) { explode(f.x, f.y); fogs.splice(i, 1); }
    }
  }
  function explode(x, y, pequeno) {
    puff(x, y, pequeno ? 4 : 9, 'rgba(255,200,90,0.9)');
    puff(x, y, pequeno ? 2 : 5, 'rgba(160,160,160,0.85)');
    if (!pequeno) texto(['POW!', 'BUM!', 'ZÁS!'][Math.floor(Math.random() * 3)], x, y - 20, '#ffd60a', 30);
    sfx('pop');
  }
  function acerta(m, f) {
    stats.acertos++;
    m.hp--; m.abana = 0.3;
    if (m.tipo === 'robo') {
      m.x += Math.cos(f.a) * 18;
      if (m.hp <= 0) desmonta(m);
      else sfx('clong');
    } else if (m.tipo === 'aranha') {
      if (m.hp <= 0) { m.st = 'tonta'; m.t = 1.6; m.vx = Math.cos(f.a) * 120; m.vy = m.st === 'salta' ? 0 : -300; sfx('boing'); diz('A aranha ficou tonta!'); }
      else { m.vx = Math.cos(f.a) * 200; sfx('clong'); }
    } else if (m.tipo === 'drone') {
      if (m.hp <= 0) { m.st = 'tonto'; m.t = 1.8; sfx('whee'); diz('O drone está tonto!'); }
      else sfx('clong');
    } else if (m.tipo === 'dronao') {
      sfx('clong'); G.shake = Math.max(G.shake || 0, 0.15);
      if (m.hp <= 0) { m.st = 'tonto'; m.t = 2.6; sfx('whee'); diz('O Dronão está tonto! Conseguimos!', true); bolas = []; }
    }
  }

  /* ---------- os robôs ---------- */
  function desmonta(r) {
    r.st = 'desmonta'; r.t = 1.5;
    sfx('desmonta'); diz('Desmontou!');
    const pecas = [
      { p: 'cabeca', ox: 0, oy: -104 }, { p: 'corpo', ox: 0, oy: -62 },
      { p: 'braco', ox: -28, oy: -64 }, { p: 'braco', ox: 28, oy: -64 },
      { p: 'perna', ox: -11, oy: -18 }, { p: 'perna', ox: 11, oy: -18 }
    ];
    r.pecas = pecas.map(function (k) { return { p: k.p, ox: k.ox, oy: k.oy, x: r.x + k.ox, y: r.y + k.oy, vx: rnd(-260, 260), vy: rnd(-560, -240), rot: 0, vr: rnd(-9, 9), chao: false }; });
    brilhos(r.x, r.y - 60, 8, '#ffd60a');
  }
  function atualizaRobos(dt) {
    const h = heroi;
    robos.forEach(function (r) {
      if (r.abana > 0) r.abana -= dt;
      if (r.st === 'anda') {
        if (Math.abs(r.x - h.x) > 1100 || fade) return;
        if (r.recua > 0) {
          r.recua -= dt;
          r.x = clamp(r.x + r.dir * 70 * dt, r.a, r.b);
          return;
        }
        const ve = Math.abs(h.x - r.x) < 430 && Math.abs(h.y - r.y) < 110 && h.x > r.a - 300 && h.x < r.b + 300;
        if (ve) r.dir = h.x > r.x ? 1 : -1;
        const v = ve ? DIF.ROBO_CORRE + r.z * 8 : DIF.ROBO_V;
        const nx = r.x + r.dir * v * dt;
        if (nx < r.a || nx > r.b) { if (!ve) r.dir *= -1; r.x = clamp(nx, r.a, r.b); }
        else { r.x = nx; r.passo += dt * v / 22; }
      } else if (r.st === 'desmonta' || r.st === 'monta') {
        r.t -= dt;
        r.pecas.forEach(function (p) {
          if (r.st === 'desmonta') {
            if (!p.chao) {
              p.vy += DIF.GRAV * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
              const chao = r.y - 8;
              if (p.y > chao) { p.y = chao; p.vy *= -0.3; p.vx *= 0.5; if (Math.abs(p.vy) < 60) { p.chao = true; } }
            }
          } else {
            const k = Math.min(1, dt * 7);
            p.x += (r.x + p.ox - p.x) * k; p.y += (r.y + p.oy - p.y) * k; p.rot += (0 - p.rot) * k;
          }
        });
        if (r.t <= 0 && r.st === 'desmonta') { r.st = 'monta'; r.t = 0.9; sfx('monta'); }
        else if (r.t <= 0 && r.st === 'monta') { r.st = 'amigo'; r.t = 2.4; r.pecas = null; ficaAmigo(r, 'Montou-se outra vez! Agora é nosso amigo!'); }
      } else if (r.st === 'amigo') {
        r.t -= dt; r.dir = h.x > r.x ? 1 : -1;
        if (r.t <= 0) vaiParaCasa(r);
      }
    });
  }
  function ficaAmigo(m, frase) {
    if (carro) zAtual = zDe(m);
    stats.amigos++;
    sfx('tada'); estrelas(1);
    brilhos(m.x, (m.tipo === 'robo' ? m.y - 60 : m.y - 20), 14, '#7CFC00');
    texto('💚 AMIGO!', m.x, (m.tipo === 'robo' ? m.y - 140 : m.y - 70), '#7CFC00', 28);
    diz(frase, true);
  }
  function vaiParaCasa(m) {
    m.st = 'casa';
    puff(m.x, m.y - 40, 6, 'rgba(255,255,255,0.9)'); sfx('poof');
    amigosCasa.push({ tipo: m.tipo, fase: rnd(0, TAU) });
    texto('🏠', m.x, m.y - 80, '#fff', 30);
    if (!dicas.casaAmigos) { dicas.casaAmigos = true; setTimeout(function () { diz('Os amigos vão viver para a nossa casa!'); }, 1200); }
  }

  /* ---------- as aranhas que saltam ---------- */
  function atualizaAranhas(dt) {
    const h = heroi;
    aranhas.forEach(function (a) {
      if (a.abana > 0) a.abana -= dt;
      if (a.st === 'casa') return;
      if (Math.abs(a.x - h.x) > 1100 && a.st !== 'salta') return;
      a.t -= dt;
      const z = ZONAS[a.z];
      if (a.st === 'espera' || a.st === 'pausa') {
        if (fade) return;
        a.dir = h.x > a.x ? 1 : -1;
        const dx = h.x - a.x, perto = Math.abs(dx) < 400 && Math.abs(h.y - a.y) < 320 && h.x > z.x0 - 40;
        if (a.t <= 0 && perto) { a.st = 'agacha'; a.t = DIF.ARANHA_AGACHA - (a.z >= 3 ? 0.1 : 0); sfx('bicho'); }
      } else if (a.st === 'agacha') {
        if (a.t <= 0) {
          // salta para onde estamos
          const T = 0.72, dx = clamp(h.x - a.x, -480, 480);
          a.vx = dx / T;
          a.vy = clamp((h.y - a.y - 0.5 * DIF.GRAV * T * T) / T, -1150, -420);
          a.st = 'salta'; sfx('hop');
        }
      } else if (a.st === 'salta' || a.st === 'tonta' && a.vy !== 0) {
        voaFisica(a, dt);
        if (a.pousou) {
          a.pousou = false;
          if (a.st === 'salta') { a.st = 'pausa'; a.t = rnd(DIF.ARANHA_CD[0], DIF.ARANHA_CD[1]) - (a.z >= 3 ? 0.3 : 0); a.vx = 0; puff(a.x, a.y, 3, 'rgba(150,140,130,0.7)'); }
        }
      }
      if (a.st === 'tonta') {
        if (a.t <= 0 && a.vy === 0) { a.st = 'amigo'; a.t = 2.4; ficaAmigo(a, 'Olha, a aranha ficou amiga! Tem um laço!'); }
      } else if (a.st === 'amigo') {
        if (a.t <= 0) vaiParaCasa(a);
      }
      a.x = clamp(a.x, z.x0 - 200, z.x1 + 200);
    });
  }
  // gravidade, caixas e chão para a aranha (e para os ovos)
  function voaFisica(o, dt) {
    const yAntes = o.y;
    o.vy += DIF.GRAV * dt; o.x += o.vx * dt; o.y += o.vy * dt;
    if (dentroCaixa(o.x, o.y - 10) && o.vy < 0) { o.vx *= -0.3; }
    if (o.vy > 0) {
      const top = topoEm(o.x, yAntes - 1, o.y, 10);
      if (top != null) { o.y = top; o.vy = 0; o.vx = 0; o.pousou = true; return; }
      if (o.y >= 0 && yAntes <= 0.5 && !buracoEm(o.x, 10)) { o.y = 0; o.vy = 0; o.vx = 0; o.pousou = true; return; }
      if (o.y > 500) {
        // caiu num buraco: sobe pela parede e volta ao seu sítio
        o.x = o.x0 != null ? o.x0 : o.x; o.y = o.y0 != null ? o.y0 : 0; o.vy = 0; o.vx = 0; o.pousou = true;
      }
    }
  }

  /* ---------- os drones ---------- */
  function atualizaDrones(dt) {
    const h = heroi;
    drones.forEach(function (d) {
      if (d.abana > 0) d.abana -= dt;
      if (d.st === 'casa') return;
      const z = ZONAS[d.z];
      if (d.st === 'voa') {
        const aqui = h.x > z.x0 - 200 && h.x < z.x1 + 200 && !fade;
        let tx = d.x0, tyy = d.y0;
        if (aqui) {
          d.ladoT -= dt; if (d.ladoT <= 0) { d.ladoT = rnd(2.5, 4); d.lado *= -1; }
          tx = clamp(h.x + d.lado * 250, z.x0 - 100, d.z === 4 ? ARENA - 80 : z.x1 + 100);
          tyy = Math.min(h.y, 0) - 215 + Math.sin(tempo * 2 + d.x0) * 22;
        }
        d.x += clamp(tx - d.x, -240 * dt, 240 * dt);
        d.y += clamp(tyy - d.y, -200 * dt, 200 * dt);
        d.rot = clamp((tx - d.x) / 600, -0.25, 0.25);
        if (aqui && Math.abs(h.x - d.x) < 700) {
          d.t -= dt;
          d.luz = d.t < 0.55 ? 1 : 0;
          if (d.t <= 0) { d.t = DIF.DRONE_TIRO[d.z - 2] || 2.4; atira(d.x, d.y + 22, h.x, h.y - 46, DIF.BOLA_V[d.z - 2] || 240); }
        } else d.luz = 0;
      } else if (d.st === 'tonto') {
        d.t -= dt; d.rot += dt * 9;
        d.y = Math.min(d.y + dt * 60, -160);
        if (d.t <= 0) { d.st = 'amigo'; d.rot = 0; d.t = 2.4; ficaAmigo(d, 'O drone agora é nosso amigo!'); }
      } else if (d.st === 'amigo') {
        d.t -= dt; d.y += Math.sin(tempo * 4) * 0.4;
        if (d.t <= 0) vaiParaCasa(d);
      }
    });
  }
  function atira(x, y, tx, ty, v) {
    const a = Math.atan2(ty - y, tx - x);
    bolas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 5 });
    sfx('pew');
  }
  function atualizaBolas(dt) {
    const h = heroi;
    for (let i = bolas.length - 1; i >= 0; i--) {
      const b = bolas[i];
      b.vida -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
      let fora = b.vida <= 0 || dentroCaixa(b.x, b.y) || (b.y > 0 && !buracoEm(b.x)) || b.y > 500;
      if (!fora && !fade && h.inv <= 0 && (h.deitado ? dist(b.x, b.y, h.x, h.y - 14) < 22 : dist(b.x, b.y, h.x, h.y - 46) < 34)) { fora = true; magoa(b); }
      if (fora) { bolas.splice(i, 1); puff(b.x, b.y, 3, 'rgba(255,140,60,0.8)'); }
    }
  }

  /* ---------- o DRONÃO ---------- */
  function atualizaDronao(dt) {
    const d = dronao, h = heroi;
    if (d.abana > 0) d.abana -= dt;
    if (d.st === 'dorme') {
      if (h.x > ARENA && !fade) {
        d.st = 'luta'; d.t = 2.2;
        banner('🛸 O DRONÃO! 🛸', 2400); sfx('sirene');
        diz('O Dronão! É o chefe dos drones. Precisa de muitos foguetões!', true);
      }
      return;
    }
    if (d.st === 'luta') {
      if (fade) return;
      const tx = clamp(h.x + d.lado * 280, ARENA + 150, MW - 160);
      d.x += clamp(tx - d.x, -170 * dt, 170 * dt);
      d.y = -255 + Math.sin(tempo * 1.6) * 22;
      d.rot = clamp((tx - d.x) / 900, -0.18, 0.18);
      if (Math.abs(tx - d.x) < 10 && Math.random() < dt * 0.6) d.lado *= -1;
      d.t -= dt;
      d.luz = d.t < 0.7 ? 1 : 0;
      if (d.t <= 0) {
        d.t = DIF.DRONAO_TIRO * (d.hp < d.hpMax / 2 ? 0.85 : 1);
        const a0 = Math.atan2(h.y - 46 - d.y - 40, h.x - d.x);
        [-0.32, 0, 0.32].forEach(function (k) {
          const a = a0 + k;
          bolas.push({ x: d.x, y: d.y + 40, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, vida: 6, grande: true });
        });
        sfx('pew');
      }
    } else if (d.st === 'tonto') {
      d.t -= dt; d.rot = Math.sin(tempo * 14) * 0.4;
      d.y = Math.min(d.y + dt * 50, -200);
      if (d.t <= 0) ganha();
    } else if (d.st === 'amigo') {
      d.y = -270 + Math.sin(tempo * 2) * 20; d.rot = 0;
    }
  }
  function ganha() {
    const d = dronao;
    d.st = 'amigo';
    festa = 9;
    dados.trofeus++; guarda();
    stats.amigos++;
    banner('🏆 O DRONÃO É NOSSO AMIGO! 🏆', 3600);
    sfx('tada'); estrelas(5);
    brilhos(d.x, d.y, 30, '#7CFC00');
    diz('O Dronão ficou nosso amigo! E agora todos são amigos! O mercado está salvo! Ganhámos um troféu!', true);
    // todos os outros maus ficam amigos também
    robos.forEach(function (r) { if (r.st === 'anda') { r.st = 'amigo'; r.t = rnd(1.5, 3.5); } });
    aranhas.forEach(function (a) { if (a.st !== 'amigo' && a.st !== 'casa') { a.st = 'amigo'; a.t = rnd(1.5, 3.5); a.vx = 0; a.vy = 0; } });
    drones.forEach(function (x) { if (x.st === 'voa' || x.st === 'tonto') { x.st = 'amigo'; x.t = rnd(1.5, 3.5); x.rot = 0; } });
    bolas = [];
  }
  function fogoArtificio(x, y) {
    const cores = ['#ff4d6d', '#ffd60a', '#7CFC00', '#4cc9f0', '#c77dff'];
    const cor = cores[Math.floor(Math.random() * cores.length)];
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; parts.push({ z: zAtual, x: x, y: y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, r: 4, age: 0, life: 1.1, cor: cor, g: 120, brilho: true }); }
    sfx('pop');
  }

  /* ---------- a galinha do capacete ---------- */
  function atualizaGalinha(dt) {
    const g = galinha, h = heroi;
    if (g.toinc > 0) g.toinc -= dt;
    if (g.bica > 0) g.bica -= dt;
    g.asa = Math.max(0, g.asa - dt);
    if (g.st === 'casa' && g.poleiro) {
      // empoleirada lá em cima, presa à barra azul: cacareja e às vezes salta cá para baixo
      g.x = POLEIRO.x; g.y = -POLEIRO.h; g.vx = 0; g.vy = 0;
      g.t -= dt;
      if (g.t <= 0) {
        if (Math.random() < 0.35) { g.t = rnd(2, 4); g.dir = -g.dir; texto('CÓ!', g.x, g.y - 70, '#fff', 22); }
        else { g.poleiro = false; g.vy = -260; g.asa = 1.2; g.dir = Math.random() < 0.5 ? -1 : 1; g.vx = g.dir * 70; g.t = rnd(1.5, 3); texto('CÓ-CÓ!', g.x, g.y - 70, '#fff', 22); }
      }
      return;
    }
    if (g.st === 'casa' && g.sobe) {
      // a bater as asas até ao poleiro
      g.x += clamp(POLEIRO.x - g.x, -120 * dt, 120 * dt);
      g.vy += DIF.GRAV * 0.6 * dt; g.y += g.vy * dt; g.asa = 0.3;
      if (g.vy > 0 && g.y <= -POLEIRO.h + 6 && Math.abs(g.x - POLEIRO.x) < 8) { g.sobe = false; g.poleiro = true; g.t = rnd(4, 8); }
      else if (g.y >= 0) { g.y = 0; g.vy = 0; g.sobe = false; }
      return;
    }
    if (g.st === 'casa' || g.st === 'fica') {
      // anda às cegas para um lado e para o outro
      g.t -= dt;
      if (g.st === 'casa' && g.t <= 0 && g.vy === 0 && Math.abs(g.x - POLEIRO.x) < 60 && Math.random() < 0.5) { g.sobe = true; g.vy = -880; g.t = 1; return; }
      let v = 0;
      if (g.t <= 0) {
        g.t = rnd(1.2, 3);
        if (Math.random() < 0.3) { g.vx = 0; g.bica = 0.8; }
        else { g.dir = Math.random() < 0.5 ? -1 : 1; g.vx = g.dir * rnd(50, 80); }
        if (Math.random() < 0.18) texto('CÓ!', g.x, g.y - 70, '#fff', 22);
      }
      v = g.vx;
      const nx = g.x + v * dt;
      if (g.st === 'fica' && g.x0 == null) g.x0 = g.x;
      const lim0 = g.st === 'casa' ? CASA.x0 + 40 : g.x0 - 300, lim1 = g.st === 'casa' ? 860 : g.x0 + 300;
      const parede = g.st === 'casa' && ((g.x < CASA.porta - 10 && nx > CASA.porta - 30 && Math.random() < 0.5) || nx < lim0 || nx > lim1);
      if (parede || dentroCaixa(nx + g.dir * 16, -10) || buracoEm(nx, -30)) { toinc(); g.vx = -g.vx; g.dir = -g.dir; }
      else g.x = nx;
      if (Math.abs(g.vx) > 1) g.passo += dt * 10;
      if (g.st === 'casa') g.x0 = null;
      chaoGalinha(dt);
    } else if (g.st === 'segue') {
      const tx = h.x - h.dir * 85;
      let alvo = clamp((tx - g.x) * 2.2, -300, 300);
      alvo += Math.sin(tempo * 3.1) * 40;   // às cegas: vai aos zigue-zagues
      g.vx += (alvo - g.vx) * Math.min(1, dt * 4);
      if (Math.abs(tx - g.x) < 25) g.vx *= 0.8;
      if (Math.abs(g.vx) > 10) g.dir = g.vx > 0 ? 1 : -1;
      const nx = g.x + g.vx * dt;
      if (dentroCaixa(nx + g.dir * 16, g.y - 10)) {
        // bate no caixote (às cegas) e depois voa por cima
        if (g.toinc <= 0) toinc();
        if (g.vy === 0) { g.vy = -720; g.asa = 0.6; }
      } else g.x = nx;
      if (Math.abs(g.vx) > 10) g.passo += dt * Math.abs(g.vx) / 14;
      chaoGalinha(dt);
      // se ficou muito para trás, vem a voar
      if (Math.abs(h.x - g.x) > 650 && !fade) { g.x = h.x - h.dir * 260; g.y = Math.min(h.y, 0) - 300; g.vy = 0; g.asa = 1; sfx('quack'); }
      // põe ovos pelo caminho
      g.ovoT -= dt;
      if (g.ovoT <= 0 && g.vy === 0) {
        g.ovoT = DIF.OVO_GALINHA;
        if (ovos.filter(function (o) { return !o.ninho; }).length < 2) {
          ovos.push({ x: g.x - g.dir * 20, y: g.y - 10, vx: 0, vy: -200, voa: true });
          texto('🥚 CÓ-CÓ!', g.x, g.y - 70, '#fff', 22); sfx('quack');
          if (h.vidas < DIF.VIDAS) diz('A galinha pôs um ovo! Apanha-o!');
        }
      }
    }
  }
  function chaoGalinha(dt) {
    const g = galinha, yAntes = g.y;
    g.vy += DIF.GRAV * 0.6 * dt; g.y += g.vy * dt;
    if (g.asa > 0 && g.vy > 120) g.vy = 120;   // abre as asas e desce devagar
    const top = topoEm(g.x, yAntes - 1, g.y, 6);
    if (g.vy >= 0 && top != null) { g.y = top; g.vy = 0; }
    else if (g.y >= 0) { g.y = 0; g.vy = 0; }   // a galinha passa os buracos a bater as asas
  }
  function toinc() {
    const g = galinha;
    g.toinc = 0.9;
    texto('TOINC!', g.x + g.dir * 20, g.y - 60, '#ffd60a', 24);
    sfx('boing');
    if (Math.random() < 0.35) texto('CÓ-CÓ-RÓ!', g.x, g.y - 90, '#fff', 20);
    if (!dicas.toinc && Math.abs(heroi.x - g.x) < 500) { dicas.toinc = true; diz('Coitada da galinha! O capacete tapa-lhe os olhos e ela bate em tudo!'); }
  }

  function atualizaOvos(dt) {
    ovos.ninhoT -= dt;
    if (ovos.ninhoT <= 0) {
      ovos.ninhoT = DIF.OVO_NINHO;
      const noNinho = ovos.filter(function (o) { return o.ninho; }).length;
      if (noNinho < 3) {
        const xs = [CASA.ninho - 14, CASA.ninho + 12, CASA.ninho - 1];
        ovos.push({ x: xs[noNinho], y: noNinho === 2 ? -26 : -16, ninho: true });
        if (Math.abs(heroi.x - CASA.ninho) < 600) texto('🥚', CASA.ninho, -60, '#fff', 26);
      }
    }
    ovos.forEach(function (o) {
      if (o.voa) { voaFisica(o, dt); if (o.pousou) { o.voa = false; o.y -= 12; } }
    });
  }

  function atualizaParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.age > p.life) parts.splice(i, 1);
    }
    for (let i = textos.length - 1; i >= 0; i--) { textos[i].age += dt; textos[i].y -= dt * 40; if (textos[i].age > textos[i].life) textos.splice(i, 1); }
  }
  const FRASES = [
    'Em casa estamos seguros!',
    'O mercado velho! Cuidado com os robôs!',
    'O mercado partido! As aranhas saltam e o drone dispara bolas!',
    'O mercado desfeito! Há buracos no chão. Salta!',
    'O coração do mercado! Lá ao fundo está o Dronão!'
  ];
  function atualizaZona() {
    const z = zonaIdx(heroi.x);
    if (z !== zonaAtual) {
      const ant = zonaAtual;
      zonaAtual = z;
      if (z > ant || z === 0) { banner((z === 0 ? '🏠 ' : '🚩 ') + ZONAS[z].nome, 2000); diz(FRASES[z], true); }
    }
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  function mistura(a, b, k) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k);
    const g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k);
    const bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function corZona(x, qual) {
    const i = zonaIdx(x), z = ZONAS[i];
    const n = ZONAS[Math.min(ZONAS.length - 1, i + 1)];
    const k = clamp((x - (z.x1 - 300)) / 300, 0, 1);
    if (qual === 'chao') return mistura(z.chao, n.chao, k);
    return [mistura(z.ceu[0], n.ceu[0], k), mistura(z.ceu[1], n.ceu[1], k)];
  }

  S.draw = function (c, t) {
    const W = G.W, H = G.H, k = camk;
    if (carro) { desenhaRua(c, t); desenhaHud(c, t); desenhaBotoes(c, t); return; }
    // o céu
    const ceu = corZona(camx, 'ceu');
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, ceu[0]); gr.addColorStop(1, ceu[1]);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    desenhaLonge(c, t);
    c.save();
    c.translate(W / 2, H / 2); c.scale(k, k); c.translate(-camx, -camy);
    const x0 = camx - W / 2 / k - 200, x1 = camx + W / 2 / k + 200;
    desenhaChao(c, x0, x1, t);
    desenhaCasa(c, t);
    decor.forEach(function (d) { if (d.x > x0 && d.x < x1) desenhaDecor(c, d, t); });
    BANDEIRAS.forEach(function (bx, i) { if (bx > x0 && bx < x1) desenhaBandeira(c, bx, i, t); });
    caixas.forEach(function (b) { if (b.x + b.w > x0 && b.x < x1) desenhaCaixa(c, b); });
    escadas.forEach(function (l) { if (l.x > x0 && l.x < x1) desenhaEscada(c, l); });
    moedas.forEach(function (m) { if (!m.apanhada && m.x > x0 && m.x < x1) desenhaMoeda(c, m, t); });
    prendas.forEach(function (p) { if (!p.aberta && p.x > x0 && p.x < x1) desenhaPrenda(c, p, t); });
    carros.forEach(function (q) { if (q.x > x0 && q.x < x1) desenhaCarroLado(c, q, t); });
    ovos.forEach(function (o) { if (o.x > x0 && o.x < x1) desenhaOvo(c, o.x, o.y, t); });
    amigosNaCasa(c, t);
    robos.forEach(function (r) { if (r.st !== 'casa' && r.x > x0 && r.x < x1) desenhaRobo(c, r, t); });
    aranhas.forEach(function (a) { if (a.st !== 'casa' && a.x > x0 && a.x < x1) desenhaAranha(c, a.x, a.y, a, t, 1); });
    desenhaGalinha(c, galinha, t);
    desenhaHeroi(c, heroi, t);
    drones.forEach(function (d) { if (d.st !== 'casa' && d.x > x0 && d.x < x1) desenhaDrone(c, d.x, d.y, d, t, 1); });
    if (dronao.x > x0 - 200 && dronao.x < x1 + 200) desenhaDrone(c, dronao.x, dronao.y, dronao, t, 2.3);
    bolas.forEach(function (b) {
      const r = b.grande ? 17 : 14;
      circ(c, b.x, b.y, r + 5 + Math.sin(t * 20) * 2, 'rgba(255,140,40,0.35)');
      circ(c, b.x, b.y, r, '#ff7b00'); circ(c, b.x - 4, b.y - 4, r * 0.35, '#ffd29d');
    });
    fogs.forEach(function (f) { desenhaFoguetao(c, f, t); });
    parts.forEach(function (p) {
      const a = 1 - p.age / p.life;
      c.globalAlpha = Math.max(0, a);
      circ(c, p.x, p.y, p.brilho ? p.r : p.r * (1 + p.age * 1.5), p.cor);
    });
    c.globalAlpha = 1;
    textos.forEach(function (tx) {
      const a = 1 - tx.age / tx.life;
      c.globalAlpha = Math.max(0, Math.min(1, a * 2));
      c.font = 'bold ' + tx.tam + 'px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.strokeText(tx.t, tx.x, tx.y); c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, tx.y);
    });
    c.globalAlpha = 1;
    c.restore();
    if (flash > 0) { c.fillStyle = 'rgba(255,60,60,' + (flash * 1.2) + ')'; c.fillRect(0, 0, W, H); }
    desenhaHud(c, t);
    desenhaBotoes(c, t);
    if (dronao.st === 'luta' || dronao.st === 'tonto') desenhaVidaDronao(c);
    if (fade) {
      const a = fade.t < 0.7 ? fade.t / 0.7 : Math.max(0, 1 - (fade.t - 0.7) / 0.7);
      c.fillStyle = 'rgba(20,10,30,' + a + ')'; c.fillRect(0, 0, W, H);
      if (a > 0.5) { c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(fade.tipo === 'casa' ? '🏠 🐔 💤' : '🚩', W / 2, H / 2); }
    }
  };

  // ao longe: o telhado velho do mercado, com arcos (cada vez mais partidos)
  function desenhaLonge(c, t) {
    const W = G.W, H = G.H, k = camk, par = 0.35;
    const chaoY = (0 - camy) * k + H / 2;
    const off = camx * par;
    c.save();
    for (let i = Math.floor((off - W) / 260) - 1; i < Math.floor((off + W) / 260) + 2; i++) {
      const wx = i * 260 / par;   // posição no mundo aproximada (para saber a zona)
      const z = ZONAS[zonaIdx(clamp(wx, 0, MW - 1))];
      const sx = i * 260 - off + W / 2;
      if (z.id === 'casa') {
        // casas e árvores ao pé da nossa casa
        c.fillStyle = 'rgba(70,110,80,0.35)';
        c.beginPath(); c.arc(sx, chaoY - 90 * k, 70 * k, 0, TAU); c.fill();
        continue;
      }
      const s = semente(i, 9), partido = s < z.parte;
      c.fillStyle = 'rgba(60,55,70,0.28)';
      const ph = 300 * k, pw = 22 * k;
      c.fillRect(sx - pw / 2, chaoY - ph, pw, ph);
      if (!partido) {
        c.strokeStyle = 'rgba(60,55,70,0.28)'; c.lineWidth = 16 * k;
        c.beginPath(); c.arc(sx + 130 * k, chaoY - ph, 130 * k, Math.PI, 0); c.stroke();
      } else {
        // um bocado do arco caído
        c.save(); c.translate(sx + 60, chaoY - ph * 0.6); c.rotate(0.6 + s);
        c.fillRect(-60 * k, -8 * k, 120 * k, 16 * k); c.restore();
      }
    }
    c.restore();
  }

  function desenhaChao(c, x0, x1, t) {
    const passo = 60;
    for (let x = Math.floor(x0 / passo) * passo; x < x1; x += passo) {
      if (buracoEm(x + passo / 2, -passo / 2 + 1) && buracoEm(x + 1) && buracoEm(x + passo - 1)) continue;
      const i = x / passo, z = ZONAS[zonaIdx(x)];
      c.fillStyle = corZona(x, 'chao');
      c.fillRect(x, 0, passo + 1, 600);
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, 0, 2, 26);
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x, 0, passo, 4);
      // rachas (mais quanto mais estragado)
      if (semente(i, 11) < z.parte) {
        c.strokeStyle = 'rgba(30,20,20,0.45)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x + 10, 2); c.lineTo(x + 24, 12 + semente(i, 12) * 10); c.lineTo(x + 18, 30); c.lineTo(x + 40, 40); c.stroke();
      }
    }
    // os buracos: escuros, com bordas partidas e cones a avisar
    BURACOS.forEach(function (b) {
      if (b.x1 < x0 || b.x0 > x1) return;
      const gr = c.createLinearGradient(0, 0, 0, 400);
      gr.addColorStop(0, '#2b2118'); gr.addColorStop(1, '#000');
      c.fillStyle = gr; c.fillRect(b.x0, 0, b.x1 - b.x0, 600);
      c.fillStyle = corZona(b.x0, 'chao');
      c.beginPath(); c.moveTo(b.x0, 0); c.lineTo(b.x0 + 14, 0); c.lineTo(b.x0 + 4, 22); c.lineTo(b.x0, 40); c.fill();
      c.beginPath(); c.moveTo(b.x1, 0); c.lineTo(b.x1 - 12, 0); c.lineTo(b.x1 - 3, 26); c.lineTo(b.x1, 34); c.fill();
      [b.x0 - 30, b.x1 + 30].forEach(function (cx) {
        c.fillStyle = '#ff6d00'; c.beginPath(); c.moveTo(cx - 12, 0); c.lineTo(cx, -34); c.lineTo(cx + 12, 0); c.fill();
        c.fillStyle = '#fff'; c.fillRect(cx - 7, -18, 14, 5);
      });
    });
    // a parede do fim do mercado
    c.fillStyle = '#4a3b47'; c.fillRect(MW - 20, -700, 300, 1300);
  }

  // a casa como no desenho do Isaac: um prédio alto e estreito, com a galinha num poleiro alto
  // (presa a uma barra azul) e a cama às riscas pretas, azuis e vermelhas
  function desenhaCasa(c, t) {
    if (camx - G.W / camk > 1000) return;
    const x0 = CASA.x0, x1 = CASA.x1, topo = -560;
    // parede de fundo (vê-se por dentro)
    c.fillStyle = '#f1ece2'; c.fillRect(x0, topo, x1 - x0, -topo);
    c.fillStyle = '#e3dccd';
    for (let y = topo + 60; y < 0; y += 60) c.fillRect(x0, y, x1 - x0, 3);
    // o prédio: paredes grossas e telhado direito
    c.fillStyle = '#8d99ae'; c.fillRect(x0 - 24, topo - 30, x1 - x0 + 48, 34);
    c.fillStyle = '#6c757d'; c.fillRect(x0 - 24, topo, 26, -topo);
    c.fillStyle = '#495057'; c.fillRect(x0 + 60, topo - 70, 70, 42);   // a caixa do telhado
    // janela alta
    c.fillStyle = '#90e0ef'; rr(c, 120, -470, 100, 130, 8); c.fill();
    c.strokeStyle = '#495057'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.moveTo(170, -470); c.lineTo(170, -340); c.moveTo(120, -405); c.lineTo(220, -405); c.stroke();
    // um quadro com o desenho do Isaac
    c.fillStyle = '#fff'; c.fillRect(280, -460, 90, 70); c.strokeStyle = '#bc6c25'; c.lineWidth = 5; c.strokeRect(280, -460, 90, 70);
    c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText('🐔🛸', 325, -415);
    // a prateleira dos troféus
    c.fillStyle = '#8d5524'; c.fillRect(250, -300, 150, 10);
    c.font = '28px sans-serif';
    const n = Math.min(dados.trofeus, 4);
    for (let i = 0; i < n; i++) c.fillText('🏆', 270 + i * 34, -306);
    if (dados.trofeus > 4) { c.font = 'bold 18px sans-serif'; c.fillStyle = '#6d4c41'; c.fillText('x' + dados.trofeus, 380, -270); }
    // a cama às riscas (preto, azul e vermelho)
    const cx0 = CAMA.x0, cw = CAMA.x1 - CAMA.x0;
    c.fillStyle = '#5c4033'; c.fillRect(cx0 - 8, -96, 10, 96); c.fillRect(cx0 + cw - 2, -70, 10, 70);
    c.fillStyle = '#343a40'; c.fillRect(cx0, -66, cw * 0.4, 50);
    c.fillStyle = '#3a86ff'; c.fillRect(cx0 + cw * 0.4, -66, cw * 0.42, 50);
    c.fillStyle = '#e63946'; c.fillRect(cx0 + cw * 0.82, -66, cw * 0.18, 50);
    c.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = cx0 + 6; x < cx0 + cw; x += 9) c.fillRect(x, -66, 2, 50);
    c.fillStyle = '#fff'; rr(c, cx0 + 4, -84, 46, 20, 8); c.fill();   // a almofada
    c.fillStyle = '#5c4033'; c.fillRect(cx0, -16, cw, 12);
    if (fade && fade.tipo === 'casa' && fade.meio) { c.font = '26px sans-serif'; c.fillText('💤', cx0 + 30, -100 - Math.sin(t * 3) * 6); }
    // o poleiro alto da galinha, preso à parede por uma barra azul
    const px = POLEIRO.x, ph = POLEIRO.h;
    c.fillStyle = '#adb5bd'; c.fillRect(px - 30, -ph, 60, 10); c.fillRect(px - 6, -ph, 12, ph);
    c.fillStyle = '#6c757d'; c.fillRect(px - 34, -10, 68, 10);
    c.strokeStyle = '#4cc9f0'; c.lineWidth = 6; c.beginPath(); c.moveTo(px + 30, -ph + 4); c.lineTo(x1 - 50, -ph - 30); c.stroke();
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.ellipse(x1 - 46, -ph - 30, 10, 20, 0, 0, TAU); c.fill();
    c.fillStyle = '#adb5bd'; c.fillRect(x1 - 40, -ph - 140, 10, 260);
    // o ninho
    const nx = CASA.ninho;
    c.fillStyle = '#c9a227';
    c.beginPath(); c.ellipse(nx, -8, 46, 16, 0, 0, TAU); c.fill();
    c.strokeStyle = '#a07d1c'; c.lineWidth = 2;
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(nx + i * 12 - 10, -18); c.lineTo(nx + i * 12 + 10, 2); c.stroke(); }
    // a porta (aberta) e a placa do mercado
    c.fillStyle = '#6c757d'; c.fillRect(x1 - 6, topo, 22, -topo - 200);
    c.fillStyle = '#8d5524'; c.fillRect(x1 + 2, -200, 12, 200);
    c.fillStyle = '#b5651d'; c.fillRect(x1 + 8, -200, 50, 200);
    c.fillStyle = '#6d4c41'; c.fillRect(800, -110, 8, 110);
    c.fillStyle = '#ffd166'; rr(c, 740, -150, 150, 44, 8); c.fill(); c.strokeStyle = '#6d4c41'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#6d4c41'; c.font = 'bold 20px sans-serif'; c.fillText('MERCADO ➡', 815, -120);
    c.font = 'bold 24px sans-serif'; c.fillStyle = '#fff'; c.fillText('A NOSSA CASA', (x0 + x1) / 2, topo - 6);
  }

  function desenhaBandeira(c, x, i, t) {
    const passou = heroi.bandeira >= i;
    c.fillStyle = '#ddd'; c.fillRect(x - 3, -170, 6, 170);
    c.fillStyle = passou ? '#2b9348' : '#d62828';
    const o = Math.sin(t * 5 + i) * 6;
    c.beginPath(); c.moveTo(x + 3, -168); c.quadraticCurveTo(x + 30, -160 + o, x + 60, -150); c.lineTo(x + 3, -128); c.fill();
  }

  // a escada: dois corrimões e degraus (de madeira em casa, de ferro amarelo no mercado)
  function desenhaEscada(c, l) {
    const topo = l.y1 - 34, cor = l.casa ? '#8d5524' : '#f4a261', esc = l.casa ? '#6d4c41' : '#b5651d';
    c.fillStyle = esc;
    for (let y = l.y0 - 22; y > topo + 6; y -= 26) c.fillRect(l.x - 17, y, 34, 6);
    c.fillStyle = cor; c.fillRect(l.x - 21, topo, 7, l.y0 - topo); c.fillRect(l.x + 14, topo, 7, l.y0 - topo);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(l.x - 21, topo, 3, l.y0 - topo); c.fillRect(l.x + 14, topo, 3, l.y0 - topo);
    circ(c, l.x - 17.5, topo, 5, cor); circ(c, l.x + 17.5, topo, 5, cor);
  }
  function desenhaMoeda(c, m, t) {
    const y = m.y + Math.sin(t * 3 + m.fase) * 4, k = Math.abs(Math.cos(t * 2.5 + m.fase));
    c.save(); c.translate(m.x, y); c.scale(0.25 + 0.75 * k, 1);
    circ(c, 0, 0, 13, '#e09f3e'); circ(c, 0, 0, 10, '#ffd60a');
    c.fillStyle = '#e09f3e'; c.fillRect(-2, -6, 4, 12);
    c.restore();
  }
  function desenhaPrenda(c, p, t) {
    const s = 1 + Math.sin(t * 4) * 0.05;
    c.save(); c.translate(p.x, p.y); c.scale(s, s);
    c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 5); circ(c, 0, -22, 34, '#ffd60a'); c.globalAlpha = 1;
    c.font = '40px sans-serif'; c.textAlign = 'center'; c.fillText('🎁', 0, -4);
    c.restore();
  }

  function desenhaCaixa(c, b) {
    if (b.sotao) {
      // o chão de madeira do sótão da casa
      c.fillStyle = '#a0522d'; c.fillRect(b.x, b.y, b.w, b.h);
      c.fillStyle = '#6d4c41'; c.fillRect(b.x, b.y + b.h - 4, b.w, 4);
      for (let x = b.x + 30; x < b.x + b.w; x += 40) c.fillRect(x, b.y + 2, 3, b.h - 6);
      c.fillStyle = '#5c4033'; c.fillRect(b.x + b.w - 10, b.y + b.h, 8, 40);
      return;
    }
    if (b.tipo === 'viga') {
      // pilar, viga de ferro com rebites e a barra verde ou azul por cima
      c.fillStyle = '#868e96'; c.fillRect(b.x + 14, b.y + b.h, 12, -b.y - b.h);
      c.fillStyle = '#6c757d'; c.fillRect(b.x, b.y, b.w, b.h);
      c.fillStyle = '#495057'; c.fillRect(b.x, b.y, b.w, 4); c.fillRect(b.x, b.y + b.h - 4, b.w, 4);
      c.fillStyle = '#ced4da'; for (let x = b.x + 10; x < b.x + b.w - 4; x += 24) circ(c, x, b.y + b.h / 2, 2.5, '#ced4da');
      c.fillStyle = b.s < 0.5 ? '#2a9d8f' : '#4ea8de'; rr(c, b.x + b.w * 0.2, b.y - 10, b.w * 0.6, 10, 4); c.fill();
      return;
    }
    if (b.tipo === 'palete') {
      c.fillStyle = '#c8a165'; c.fillRect(b.x, b.y, b.w, 8); c.fillRect(b.x, b.y + b.h - 8, b.w, 8);
      c.fillStyle = '#9c7a48';
      for (let i = 0; i < 3; i++) c.fillRect(b.x + 4 + i * (b.w - 22) / 2, b.y + 8, 14, b.h - 16);
      return;
    }
    if (b.tipo === 'contentor') {
      const cores = ['#2a9d8f', '#e76f51', '#457b9d', '#e9c46a'];
      c.fillStyle = cores[Math.floor(b.s * cores.length)];
      c.fillRect(b.x, b.y, b.w, b.h);
      c.fillStyle = 'rgba(0,0,0,0.18)';
      for (let x = b.x + 10; x < b.x + b.w - 6; x += 18) c.fillRect(x, b.y + 8, 6, b.h - 16);
      c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 4; c.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
      // ferrugem e uma amolgadela (está estragado)
      c.fillStyle = 'rgba(140,60,20,0.45)'; c.beginPath(); c.ellipse(b.x + b.w * (0.2 + b.s * 0.5), b.y + b.h * 0.7, 26, 14, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center';
      c.fillText('CARGA', b.x + b.w / 2, b.y + 34);
      return;
    }
    // caixote de carga, em madeira, com a cruz e o carimbo
    c.fillStyle = '#c68642'; c.fillRect(b.x, b.y, b.w, b.h);
    c.strokeStyle = '#8b5a2b'; c.lineWidth = 6; c.strokeRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6);
    c.lineWidth = 7; c.beginPath(); c.moveTo(b.x + 6, b.y + 6); c.lineTo(b.x + b.w - 6, b.y + b.h - 6); c.moveTo(b.x + b.w - 6, b.y + 6); c.lineTo(b.x + 6, b.y + b.h - 6); c.stroke();
    c.fillStyle = 'rgba(60,30,10,0.75)'; c.font = 'bold ' + Math.round(b.w * 0.18) + 'px sans-serif'; c.textAlign = 'center';
    c.fillText('CARGA', b.x + b.w / 2, b.y + b.h / 2 + 6);
    if (b.s < 0.5) { c.fillStyle = 'rgba(40,20,0,0.6)'; c.fillRect(b.x + b.w * 0.65, b.y + 4, 8, 16); }   // uma tábua partida
  }

  function desenhaDecor(c, d, t) {
    const x = d.x;
    c.save();
    if (d.tipo === 'banca') {
      // banca tombada com o toldo rasgado às riscas
      c.translate(x, 0); c.rotate(-0.25 - d.s * 0.3);
      c.fillStyle = '#8d6e63'; c.fillRect(-60, -40, 120, 14); c.fillRect(-54, -26, 10, 26); c.fillRect(44, -26, 10, 26);
      const cores = [['#e63946', '#fff'], ['#2a9d8f', '#fff'], ['#f4a261', '#fff']][Math.floor(d.s2 * 3)];
      for (let i = 0; i < 6; i++) {
        c.fillStyle = cores[i % 2];
        c.beginPath(); c.moveTo(-60 + i * 20, -110); c.lineTo(-40 + i * 20, -110); c.lineTo(-40 + i * 20, -78 - (i % 3) * 8); c.lineTo(-50 + i * 20, -70 - (i % 2) * 14); c.lineTo(-60 + i * 20, -82); c.fill();
      }
      c.fillStyle = '#6d4c41'; c.fillRect(-62, -110, 4, 70); c.fillRect(58, -110, 4, 30);
    } else if (d.tipo === 'candeeiro') {
      c.translate(x, 0); c.rotate((d.s - 0.5) * 0.5 * (d.z >= 2 ? 1 : 0.3));
      c.fillStyle = '#495057'; c.fillRect(-4, -200, 8, 200);
      c.fillRect(-4, -200, 40, 6);
      c.fillStyle = d.s2 < 0.5 ? '#6c757d' : '#ffe066'; c.beginPath(); c.moveTo(26, -194); c.lineTo(46, -194); c.lineTo(50, -176); c.lineTo(22, -176); c.fill();
    } else if (d.tipo === 'fruta') {
      c.font = '24px sans-serif'; c.textAlign = 'center';
      const fr = ['🍎', '🍊', '🍌', '🍉', '🥕', '🍐'];
      for (let i = 0; i < 3; i++) c.fillText(fr[Math.floor(semente(x, i) * fr.length)], x + i * 22 - 22, -4 - (i === 1 ? 14 : 0));
    } else if (d.tipo === 'placa') {
      c.translate(x, -150); c.rotate((d.s - 0.5) * 0.7);
      c.fillStyle = '#6d4c41'; c.fillRect(-2, -10, 4, 20);
      c.fillStyle = '#f1faee'; rr(c, -60, 8, 120, 40, 6); c.fill(); c.strokeStyle = '#6d4c41'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#c1121f'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center';
      c.fillText(['FRUTA', 'PEIXE', 'PÃO', 'FLORES', 'QUEIJO'][Math.floor(d.s2 * 5)], 0, 34);
    } else if (d.tipo === 'pneu') {
      c.fillStyle = '#212529'; c.beginPath(); c.ellipse(x, -22, 26, 22, 0, 0, TAU); c.fill();
      circ(c, x, -22, 10, '#6c757d');
    } else if (d.tipo === 'carro') {
      // o carro escuro do desenho, velho e parado, com rodas de jantes azuis
      c.translate(x, 0); if (d.s < 0.5) c.scale(-1, 1);
      c.fillStyle = '#343a40';
      c.beginPath(); c.moveTo(-80, -20); c.lineTo(-74, -50); c.lineTo(-30, -54); c.lineTo(-10, -80); c.lineTo(40, -80); c.lineTo(62, -52); c.lineTo(84, -46); c.lineTo(84, -20); c.closePath(); c.fill();
      c.fillStyle = '#6c757d'; c.fillRect(-4, -74, 18, 20); c.fillRect(20, -74, 30, 20);
      [-50, 56].forEach(function (wx) { circ(c, wx, -16, 17, '#111'); circ(c, wx, -16, 8, '#4cc9f0'); });
    } else if (d.tipo === 'torre') {
      // as torres e estantes de carga, ao fundo
      c.globalAlpha = 0.85;
      c.fillStyle = '#9aa1a8'; c.fillRect(x - 24, -330, 48, 330);
      c.strokeStyle = '#6c757d'; c.lineWidth = 3; c.strokeRect(x - 24, -330, 48, 330);
      c.fillStyle = '#9aa1a8'; c.fillRect(x - 70, -300, 46, 40); c.strokeRect(x - 70, -300, 46, 40);
      c.fillStyle = '#868e96'; c.fillRect(x + 24, -250, 150, 10);
      c.fillStyle = d.s2 < 0.5 ? '#2a9d8f' : '#4ea8de'; c.fillRect(x + 50, -262, 100, 12);
      c.strokeStyle = '#6c757d'; c.beginPath(); c.moveTo(x + 24, -320); c.lineTo(x + 174, -250); c.stroke();
    } else if (d.tipo === 'poca') {
      c.fillStyle = 'rgba(120,170,200,0.55)'; c.beginPath(); c.ellipse(x, 3, 50, 7, 0, 0, TAU); c.fill();
    }
    c.restore();
  }

  function desenhaOvo(c, x, y, t) {
    c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(x, y, 10, 13, 0, 0, TAU); c.fill();
    c.strokeStyle = '#e0d5c0'; c.lineWidth = 2; c.stroke();
    if (heroi.vidas < DIF.VIDAS) { c.globalAlpha = 0.4 + 0.3 * Math.sin(t * 6); circ(c, x, y, 18, 'rgba(255,77,109,0.5)'); c.globalAlpha = 1; }
  }

  // a PISTOLA MUITO COMPRIDA do desenho: cano verde-azulado, mira em cima e o foguetão na ponta
  function arma(c, y, h) {
    const rc = Math.max(0, h.recuo) * 10;
    c.save(); c.translate(-rc, y);
    c.fillStyle = '#495057'; rr(c, -18, -7, 172, 14, 6); c.fill();
    c.fillStyle = '#2a9d8f'; c.fillRect(30, -5, 90, 9);
    c.fillStyle = '#4ea8de'; c.fillRect(30, -1, 90, 3);
    c.fillStyle = '#343a40'; c.fillRect(56, -20, 6, 14); c.fillRect(44, -26, 34, 9);   // a mira
    c.fillStyle = '#90e0ef'; c.fillRect(74, -24, 4, 5);
    c.fillStyle = '#343a40'; rr(c, 4, 5, 12, 18, 4); c.fill();                     // o cabo
    c.fillStyle = '#ffd60a'; c.fillRect(148, -9, 10, 18);                          // a boca larga
    if (h.cd <= 0) { c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(158, -6); c.lineTo(172, 0); c.lineTo(158, 6); c.fill(); }
    c.restore();
  }
  function capacete(c, x, y) {
    circ(c, x, y, 17, '#ced4da');
    c.strokeStyle = '#495057'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 17, 0, TAU); c.stroke();
    c.fillStyle = '#212529'; rr(c, x - 2, y - 6, 20, 9, 4); c.fill();   // a viseira
    c.fillStyle = 'rgba(144,224,239,0.8)'; c.fillRect(x + 4, y - 4, 8, 3);
    c.fillStyle = '#f1c27d'; c.beginPath(); c.arc(x + 6, y + 8, 7, 0, Math.PI); c.fill();
  }
  function desenhaHeroi(c, h, t) {
    c.save();
    c.translate(h.x, h.y);
    if (h.inv > 0 && Math.floor(t * 14) % 2) c.globalAlpha = 0.35;
    c.scale(h.dir, 1);
    if (h.deitado) {
      // deitado no chão, com a pistola no tripé (como no desenho)
      c.fillStyle = '#1d3557'; c.fillRect(-78, -16, 46, 12);
      c.fillStyle = '#343a40'; c.fillRect(-86, -20, 10, 18);
      c.fillStyle = '#f77f00'; rr(c, -36, -26, 40, 22, 8); c.fill();
      capacete(c, 14, -24);
      c.strokeStyle = '#343a40'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(100, -26); c.lineTo(88, 0); c.moveTo(100, -26); c.lineTo(112, 0); c.moveTo(100, -26); c.lineTo(100, 0); c.stroke();
      arma(c, -28, h);
      c.restore();
      return;
    }
    const anda = h.chao || h.escada ? Math.sin(h.passo) * 0.55 : 0.4;
    // pernas
    c.fillStyle = '#1d3557';
    [[-6, anda], [6, -anda]].forEach(function (p) {
      c.save(); c.translate(p[0], -40); c.rotate(p[1]);
      c.fillRect(-6, 0, 12, 36); c.fillStyle = '#343a40'; c.fillRect(-7, 32, 18, 8); c.fillStyle = '#1d3557';
      c.restore();
    });
    // corpo (casaco cor de laranja com mochila)
    c.fillStyle = '#495057'; rr(c, -26, -76, 14, 34, 5); c.fill();
    c.fillStyle = '#f77f00'; rr(c, -16, -78, 32, 42, 8); c.fill();
    c.fillStyle = '#fcbf49'; c.fillRect(-2, -78, 4, 42);
    // o capacete redondo com viseira
    capacete(c, 0, -96);
    arma(c, -56, h);
    // braço a segurar
    c.fillStyle = '#f77f00'; c.save(); c.translate(0, -68); c.rotate(0.9); c.fillRect(-4, 0, 9, 22); c.restore();
    circ(c, 12, -48, 6, '#f1c27d');
    c.restore();
  }
  function desenhaFoguetao(c, f, t) {
    f.rasto.forEach(function (p, i) { const k = f.rasto.length - i; c.globalAlpha = i / f.rasto.length * 0.45; circ(c, p.x, p.y + k * 0.6, 4 + k * 1.6, '#9a9a9a'); });
    f.rasto.forEach(function (p, i) { if (i > f.rasto.length - 4) { c.globalAlpha = 0.6; circ(c, p.x, p.y, 4, i % 2 ? '#ffd60a' : '#ff7b00'); } });
    c.globalAlpha = 1;
    c.save(); c.translate(f.x, f.y); c.rotate(f.a);
    c.fillStyle = '#ff7b00'; c.beginPath(); c.moveTo(-18, -5); c.lineTo(-30 - Math.random() * 12, 0); c.lineTo(-18, 5); c.fill();
    c.fillStyle = '#e63946'; rr(c, -18, -6, 28, 12, 4); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(10, -6); c.lineTo(22, 0); c.lineTo(10, 6); c.fill();
    c.fillStyle = '#9d0208'; c.beginPath(); c.moveTo(-18, -6); c.lineTo(-24, -12); c.lineTo(-10, -6); c.fill(); c.beginPath(); c.moveTo(-18, 6); c.lineTo(-24, 12); c.lineTo(-10, 6); c.fill();
    c.restore();
  }

  function desenhaRobo(c, r, t) {
    const amigo = r.st === 'amigo';
    if (r.pecas) { r.pecas.forEach(function (p) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); pecaRobo(c, p.p, r, false, t); c.restore(); }); return; }
    c.save();
    c.translate(r.x + (r.abana > 0 ? Math.sin(t * 60) * 4 : 0), r.y);
    if (amigo) c.translate(0, -Math.abs(Math.sin(t * 7)) * 8);
    const a = Math.sin(r.passo) * 0.45;
    c.save(); c.translate(-11, -36); c.rotate(r.st === 'anda' ? a : 0); pecaRobo(c, 'perna', r, amigo, t); c.restore();
    c.save(); c.translate(11, -36); c.rotate(r.st === 'anda' ? -a : 0); pecaRobo(c, 'perna', r, amigo, t); c.restore();
    c.save(); c.translate(0, -62); pecaRobo(c, 'corpo', r, amigo, t); c.restore();
    c.save(); c.translate(-28, -78); c.rotate(amigo ? -2.4 + Math.sin(t * 9) * 0.4 : a * 0.6); pecaRobo(c, 'braco', r, amigo, t); c.restore();
    c.save(); c.translate(28, -78); c.rotate(-a * 0.6); pecaRobo(c, 'braco', r, amigo, t); c.restore();
    c.save(); c.translate(0, -104); pecaRobo(c, 'cabeca', r, amigo, t); c.restore();
    if (r.st === 'anda' && r.hpMax > 1) {
      for (let i = 0; i < r.hpMax; i++) circ(c, -10 * (r.hpMax - 1) / 2 + i * 10, -140, 4, i < r.hp ? '#ff4d6d' : 'rgba(255,255,255,0.4)');
    }
    c.restore();
  }
  function pecaRobo(c, p, r, amigo, t) {
    const corpo = amigo ? '#8ecae6' : '#adb5bd', esc = amigo ? '#219ebc' : '#6c757d';
    if (p === 'perna') { c.fillStyle = esc; c.fillRect(-6, 0, 12, 30); c.fillStyle = '#343a40'; c.fillRect(-9, 28, 18, 8); }
    else if (p === 'braco') { c.fillStyle = esc; c.fillRect(-5, 0, 10, 34); circ(c, 0, 36, 7, '#343a40'); }
    else if (p === 'corpo') {
      c.fillStyle = corpo; rr(c, -24, -26, 48, 52, 8); c.fill();
      c.strokeStyle = esc; c.lineWidth = 3; c.stroke();
      c.fillStyle = amigo ? '#ff4d6d' : '#e63946'; c.fillRect(-8, -14, 16, 12);
      if (amigo) { c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('💚', 0, 18); }
      else { circ(c, -10, 12, 4, '#ffd60a'); circ(c, 2, 12, 4, '#4cc9f0'); }
    } else if (p === 'cabeca') {
      c.fillStyle = corpo; rr(c, -20, -16, 40, 32, 8); c.fill(); c.strokeStyle = esc; c.lineWidth = 3; c.stroke();
      c.fillStyle = esc; c.fillRect(-2, -30, 4, 14); circ(c, 0, -32, 5, amigo ? '#7CFC00' : '#e63946');
      // a viseira: vermelha e zangada, ou verde a sorrir
      c.fillStyle = '#212529'; rr(c, -15, -8, 30, 12, 4); c.fill();
      if (amigo) {
        circ(c, -7, -2, 3.5, '#7CFC00'); circ(c, 7, -2, 3.5, '#7CFC00');
        c.strokeStyle = '#7CFC00'; c.lineWidth = 2; c.beginPath(); c.arc(0, 6, 7, 0.2, Math.PI - 0.2); c.stroke();
      } else {
        c.fillStyle = '#ff3b30'; c.fillRect(-13, -4, 26, 4);
        c.strokeStyle = '#212529'; c.lineWidth = 3; c.beginPath(); c.moveTo(-16, -14); c.lineTo(-4, -9); c.moveTo(16, -14); c.lineTo(4, -9); c.stroke();
        c.beginPath(); c.moveTo(-6, 11); c.lineTo(6, 11); c.stroke();
      }
    }
  }

  function desenhaAranha(c, x, y, a, t, esc) {
    const amigo = a.st === 'amigo' || a.st === 'casa', tonta = a.st === 'tonta', agacha = a.st === 'agacha';
    c.save();
    c.translate(x + (a.abana > 0 || agacha ? Math.sin(t * 50) * 3 : 0), y);
    c.scale(esc * (a.dir || 1), esc);
    const by = agacha ? -14 : -24;
    // a aranha do desenho: grande, preta e PELUDA, com patas grossas e garras
    const corpo = amigo ? '#5a5a66' : '#141414', pelo = amigo ? '#7d7d8a' : '#3a3a3a';
    c.scale(1.2, 1.2);
    c.strokeStyle = corpo; c.lineWidth = 9; c.lineCap = 'round';
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i < 4; i++) {
        const ang = (i - 1.5) * 0.35, mexe = a.st === 'salta' ? 0.5 : Math.sin(t * 8 + i) * 0.15;
        const kx = s * (26 + i * 3), ky = by - 24 + Math.abs(ang) * 10 + (agacha ? 8 : 0);
        const px = s * (36 + i * 7), py = (a.st === 'salta' ? by + 10 : 0);
        c.beginPath(); c.moveTo(s * 10, by + i * 3 - 4); c.lineTo(kx, ky + mexe * 10); c.lineTo(px, py - 4); c.stroke();
        // pelos na pata e as garras na ponta
        c.save(); c.lineWidth = 1.5; c.strokeStyle = pelo;
        for (let k = 0; k < 3; k++) { const fx = kx + (px - kx) * (0.25 + k * 0.25), fy = ky + (py - ky) * (0.25 + k * 0.25); c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + s * 5, fy - 4); c.stroke(); }
        c.strokeStyle = amigo ? '#ced4da' : '#e9ecef'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(px, py - 3); c.lineTo(px + s * 6, py + 1); c.moveTo(px, py - 3); c.lineTo(px - s * 2, py + 2); c.stroke();
        c.restore();
      }
    }
    c.lineCap = 'butt';
    c.fillStyle = corpo; c.beginPath(); c.ellipse(-8, by, 26, 20, 0, 0, TAU); c.fill();
    circ(c, 14, by - 2, 15, corpo);
    // o pelo à volta
    c.strokeStyle = pelo; c.lineWidth = 2;
    for (let k = 0; k < 16; k++) {
      const an = k / 16 * TAU, rx = Math.cos(an) * 26, ry = Math.sin(an) * 20;
      c.beginPath(); c.moveTo(-8 + rx * 0.9, by + ry * 0.9); c.lineTo(-8 + rx * 1.18 + Math.sin(t * 6 + k) * 1.5, by + ry * 1.2); c.stroke();
    }
    // olhos grandes
    if (tonta) {
      c.strokeStyle = '#fff'; c.lineWidth = 2;
      [10, 22].forEach(function (ex) { c.beginPath(); for (let k = 0; k < 12; k++) { const r = k * 0.5, an = k * 0.9 + t * 10; c.lineTo(ex + Math.cos(an) * r, by - 6 + Math.sin(an) * r); } c.stroke(); });
      for (let k = 0; k < 3; k++) { const an = t * 5 + k * 2.1; c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', 6 + Math.cos(an) * 26, by - 36 + Math.sin(an) * 8); }
    } else {
      circ(c, 10, by - 6, 7, '#fff'); circ(c, 23, by - 6, 7, '#fff');
      circ(c, 12, by - 5, 3.5, '#000'); circ(c, 25, by - 5, 3.5, '#000');
      if (!amigo) {
        c.strokeStyle = '#ff006e'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(3, by - 16); c.lineTo(15, by - 12); c.moveTo(30, by - 16); c.lineTo(19, by - 12); c.stroke();
        c.fillStyle = '#fff'; c.fillRect(13, by + 6, 3, 5); c.fillRect(20, by + 6, 3, 5);
      } else {
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(17, by + 4, 6, 0.2, Math.PI - 0.2); c.stroke();
        // o laço
        c.fillStyle = '#ff4d6d';
        c.beginPath(); c.moveTo(6, by - 18); c.lineTo(-6, by - 28); c.lineTo(-6, by - 8); c.fill();
        c.beginPath(); c.moveTo(6, by - 18); c.lineTo(18, by - 28); c.lineTo(18, by - 8); c.fill();
        circ(c, 6, by - 18, 4, '#c9184a');
      }
    }
    if (agacha && !mudo) { c.scale(a.dir || 1, 1); c.fillStyle = '#ffd60a'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, by - 40); }
    c.restore();
  }

  function desenhaDrone(c, x, y, d, t, esc) {
    const amigo = d.st === 'amigo' || d.st === 'casa', tonto = d.st === 'tonto';
    if (d.tipo === 'dronao' && d.st === 'dorme' && heroi.x < ARENA - 700) return;
    c.save();
    c.translate(x + (d.abana > 0 ? Math.sin(t * 60) * 4 : 0), y);
    c.rotate(d.rot || 0);
    c.scale(esc, esc);
    // braços e hélices
    c.fillStyle = '#495057';
    c.fillRect(-46, -14, 92, 6);
    [-44, 44].forEach(function (hx) {
      c.fillStyle = '#343a40'; c.fillRect(hx - 3, -22, 6, 10);
      const w = 26 * Math.abs(Math.sin(t * 40 + hx));
      c.fillStyle = 'rgba(76,201,240,0.85)'; c.beginPath(); c.ellipse(hx, -24, Math.max(4, w), 4, 0, 0, TAU); c.fill();   // hélices azuis, como no desenho
    });
    // corpo
    const corpo = amigo ? '#90e0ef' : d.tipo === 'dronao' ? '#6a040f' : '#6c757d';
    c.fillStyle = corpo; rr(c, -30, -14, 60, 30, 12); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; c.stroke();
    // o canhão por baixo
    if (!amigo) { c.fillStyle = '#212529'; c.fillRect(-6, 14, 12, 12); circ(c, 0, 26, 6, d.luz ? (Math.floor(t * 16) % 2 ? '#ff3b30' : '#ffd60a') : '#495057'); }
    // o olho
    if (tonto) {
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath();
      for (let k = 0; k < 14; k++) { const r = k * 0.7, an = k * 0.9 + t * 12; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
      c.stroke();
      for (let k = 0; k < 3; k++) { const an = t * 5 + k * 2.1; c.font = '12px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', Math.cos(an) * 30, -30 + Math.sin(an) * 6); }
    } else {
      circ(c, 0, 0, 10, '#212529');
      circ(c, 0, 0, 7, amigo ? '#7CFC00' : '#ff3b30');
      circ(c, 2, -2, 2.5, '#fff');
      if (!amigo) { c.strokeStyle = '#212529'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -14); c.lineTo(-3, -9); c.moveTo(14, -14); c.lineTo(3, -9); c.stroke(); }
      else { c.strokeStyle = '#023047'; c.lineWidth = 2; c.beginPath(); c.arc(0, 6, 9, 0.3, Math.PI - 0.3); c.stroke(); }
    }
    if (d.tipo === 'dronao' && !amigo) { c.fillStyle = '#ffd60a'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('DRONÃO', 0, -2 + 14); }
    if (d.tipo === 'drone' && d.st === 'voa') for (let i = 0; i < d.hpMax; i++) circ(c, -10 + i * 10, -40, 4, i < d.hp ? '#ff4d6d' : 'rgba(255,255,255,0.4)');
    c.restore();
  }

  function desenhaGalinha(c, g, t) {
    c.save();
    c.translate(g.x, g.y);
    if (g.toinc > 0) c.rotate(Math.sin(t * 30) * 0.15);
    c.scale(g.dir, 1);
    const p = Math.sin(g.passo) * 6;
    // pernas
    c.strokeStyle = '#f4a100'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-4, -18); c.lineTo(-4 + p, 0); c.moveTo(6, -18); c.lineTo(6 - p, 0); c.stroke();
    // corpo
    const bica = g.bica > 0 ? 0.5 : 0;
    c.save(); c.rotate(bica);
    // a galinha do desenho é cor de laranja, com uma cauda grande em bico
    c.fillStyle = '#f4a261'; c.beginPath(); c.ellipse(0, -36, 26, 20, 0, 0, TAU); c.fill();
    c.strokeStyle = '#e76f51'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#e76f51';
    c.beginPath(); c.moveTo(-20, -44); c.lineTo(-44, -78); c.lineTo(-30, -40); c.fill();
    c.beginPath(); c.moveTo(-22, -34); c.lineTo(-50, -44); c.lineTo(-24, -26); c.fill();
    // asa (bate quando voa)
    c.fillStyle = '#ee9b54';
    c.save(); c.translate(-2, -38); c.rotate(g.asa > 0 || g.vy < 0 ? Math.sin(t * 30) * 0.9 - 0.5 : 0.1);
    c.beginPath(); c.ellipse(-4, 0, 14, 8, 0, 0, TAU); c.fill(); c.restore();
    // cabeça
    circ(c, 20, -58, 13, '#f4a261');
    c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(28, -48, 3, 6, 0, 0, TAU); c.fill();                     // barbela
    c.fillStyle = '#f4a100'; c.beginPath(); c.moveTo(31, -60); c.lineTo(42, -55); c.lineTo(31, -51); c.fill(); // bico
    // O CAPACETE que lhe tapa os olhos
    // (azul, com um bico em cima, como no desenho do Isaac)
    c.fillStyle = '#4cc9f0';
    c.beginPath(); c.moveTo(4, -55); c.lineTo(6, -66); c.lineTo(14, -92); c.lineTo(22, -72); c.lineTo(30, -86); c.lineTo(36, -64); c.lineTo(37, -55); c.closePath(); c.fill();
    c.strokeStyle = '#1d7a99'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#1d7a99'; c.fillRect(2, -58, 36, 5);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(14, -68, 5, 3, -0.5, 0, TAU); c.fill();
    c.restore();
    if (g.toinc > 0) for (let k = 0; k < 3; k++) { const an = t * 6 + k * 2.1; c.font = '13px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', 20 + Math.cos(an) * 20, -84 + Math.sin(an) * 5); }
    c.restore();
  }

  // os amigos que já vivem na nossa casa
  function amigosNaCasa(c, t) {
    if (camx - G.W / camk > 1200) return;
    amigosCasa.forEach(function (a, i) {
      const x = 110 + (i * 53) % 760, fila = Math.floor(i * 53 / 760);
      const salto = Math.abs(Math.sin(t * 3 + a.fase)) * 10;
      c.save(); c.globalAlpha = 0.95;
      if (a.tipo === 'robo') { c.translate(x, -salto); c.scale(0.6, 0.6); desenhaRobo(c, { st: 'amigo', x: 0, y: 0, passo: 0, abana: 0, hpMax: 0 }, t + a.fase); }
      else if (a.tipo === 'aranha') desenhaAranha(c, x, -salto * 0.5, { st: 'casa', dir: i % 2 ? 1 : -1 }, t + a.fase, 0.7);
      else desenhaDrone(c, x, -230 - fila * 50 + Math.sin(t * 2 + a.fase) * 10, { tipo: 'drone', st: 'casa', rot: 0 }, t + a.fase, 0.7);
      c.restore();
    });
  }

  function desenhaHud(c, t) {
    const x0 = sa.l + 10, y0 = sa.t + 10;
    const w = clamp(G.W - sa.l - sa.r - 150, 200, 380);
    c.fillStyle = 'rgba(25,15,35,0.6)'; rr(c, x0, y0, w, 84, 14); c.fill();
    c.textBaseline = 'middle'; c.textAlign = 'left';
    const tam = Math.min(24, (w * 0.55) / DIF.VIDAS);
    c.font = tam + 'px sans-serif';
    for (let i = 0; i < DIF.VIDAS; i++) {
      const fraco = heroi.vidas <= 1 && i === 0 && Math.sin(t * 8) > 0;
      c.fillText(i < heroi.vidas ? (fraco ? '💗' : '❤️') : '🤍', x0 + 10 + i * (tam + 4), y0 + 22);
    }
    const total = robos.length + aranhas.length + drones.length + 1;
    const am = robos.filter(function (r) { return r.st === 'amigo' || r.st === 'casa'; }).length + aranhas.filter(function (a) { return a.st === 'amigo' || a.st === 'casa'; }).length + drones.filter(function (d) { return d.st === 'amigo' || d.st === 'casa'; }).length + (dronao.st === 'amigo' ? 1 : 0);
    c.font = 'bold 18px sans-serif'; c.fillStyle = '#7CFC00'; c.textAlign = 'right';
    c.fillText('💚 ' + am + '/' + total, x0 + w - 10, y0 + 22);
    // o mapa: a casa, os 4 sítios, os buracos, o Dronão
    const mx0 = x0 + 12, mw = w - 24, my = y0 + 52;
    ZONAS.forEach(function (z) { c.fillStyle = z.cor; c.fillRect(mx0 + z.x0 / MW * mw, my, (z.x1 - z.x0) / MW * mw, 10); });
    BURACOS.forEach(function (b) { c.fillStyle = '#111'; c.fillRect(mx0 + b.x0 / MW * mw, my, Math.max(2, (b.x1 - b.x0) / MW * mw), 10); });
    c.textAlign = 'center'; c.font = '14px sans-serif';
    c.fillText('🏠', mx0 + 6, my - 6);
    c.fillText(dronao.st === 'amigo' ? '💚' : '🛸', mx0 + mw - 8, my - 6);
    BANDEIRAS.forEach(function (bx, i) { if (dados.bandeira >= i) { c.font = '11px sans-serif'; c.fillText('🚩', mx0 + bx / MW * mw, my - 5); } });
    const hx = mx0 + heroi.x / MW * mw;
    circ(c, hx, my + 5, 7, '#f77f00'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(hx, my + 5, 7, 0, TAU); c.stroke();
    if (galinha.st === 'segue') { c.font = '12px sans-serif'; c.fillText('🐔', mx0 + galinha.x / MW * mw, my + 22); }
    // as moedas que já apanhámos (ficam guardadas)
    const tm = '🪙 ' + (dados.moedas || 0);
    c.font = 'bold 18px sans-serif'; c.textAlign = 'left';
    const lw = c.measureText(tm).width + 20;
    c.fillStyle = 'rgba(25,15,35,0.6)'; rr(c, x0, y0 + 90, lw, 30, 12); c.fill();
    c.fillStyle = '#ffd60a'; c.fillText(tm, x0 + 10, y0 + 106);
    c.textBaseline = 'alphabetic';
  }
  function desenhaVidaDronao(c) {
    const W = G.W, w = Math.min(320, W - sa.l - sa.r - 40), x = (W - w) / 2, y = sa.t + (W < 600 ? 134 : 16);
    c.fillStyle = 'rgba(0,0,0,0.55)'; rr(c, x - 6, y - 6, w + 12, 34, 10); c.fill();
    c.fillStyle = '#6a040f'; rr(c, x, y, w, 22, 8); c.fill();
    const k = Math.max(0, dronao.hp) / dronao.hpMax;
    if (k > 0) { c.fillStyle = '#ff4d6d'; rr(c, x, y, Math.max(16, w * k), 22, 8); c.fill(); }
    c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('🛸 DRONÃO', x + w / 2, y + 12); c.textBaseline = 'alphabetic';
  }
  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.92, 0.92);
      if (b.pisca) { c.globalAlpha = 0.3 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.25, '#ffd60a'); c.globalAlpha = 1; }
      c.globalAlpha = 0.85;
      circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.carga != null && b.carga < 1) {
        c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, -Math.PI / 2 + b.carga * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
      }
      c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.92) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(b.ic, 0, 2);
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }


  /* =====================================================================
     OS CARROS: a rua do mercado em 3D (x ao longo do mercado, z para os lados, y para cima)
     ===================================================================== */
  const VISTAS = [{ id: 'dentro', nome: 'DE DENTRO' }, { id: 'tras', nome: 'DE TRÁS' }, { id: 'cima', nome: 'DE CIMA' }, { id: 'lado', nome: 'DE LADO' }, { id: 'frente', nome: 'DE FRENTE' }];
  const FIM_RUA = ARENA - 90, LADO = 205, RAMPA = 150, ALTO = 56;
  function criaCarros() {
    carro = null; cam3 = null; fogsC = []; caixasR = []; moedasR = []; rua = [];
    carros = [
      { x: 720, cor: '#e11d2e', esc: '#9b1020', nome: 'O carro de corrida', vmax: 820, asa: true, teto: 90 }, { x: 2680, cor: '#2a9d8f', esc: '#1b6b62', nome: 'O jipe', vmax: 640, teto: 112 },
      { x: 4560, cor: '#ffb703', esc: '#b57f00', nome: 'O carro amarelo', vmax: 700, teto: 98 }, { x: 6680, cor: '#3a86ff', esc: '#1f56ad', nome: 'O carro turbo', vmax: 900, asa: true, teto: 88 }
    ];
    for (let i = 0; i < 34; i++) [-1, 1].forEach(function (l) {
      const x = 800 + i * 235, s1 = semente(i, 20 + l), s2 = semente(i, 30 + l); if (x > MW - 100 || (l < 0 && x < 820)) return;
      rua.push({ x: x, z: l * (330 + s2 * 40), l: l, s: s1, s2: s2, tipo: s1 < 0.46 ? 'banca' : s1 < 0.66 ? 'contentor' : s1 < 0.85 ? 'caixotes' : 'torre' });
    });
  }
  function zDe(m) { return m.tipo === 'dronao' ? 0 : (semente(m.x0, 7) - 0.5) * 270 + (m.desvia || 0); }
  function altura(x) {
    for (let i = 0; i < BURACOS.length; i++) { const b = BURACOS[i]; if (x >= b.x0 && x <= b.x1) return -400; if (x > b.x0 - RAMPA && x < b.x0) return (x - b.x0 + RAMPA) / RAMPA * ALTO; if (x > b.x1 && x < b.x1 + RAMPA) return (b.x1 + RAMPA - x) / RAMPA * ALTO; }
    return 0;
  }
  function carroPerto() { const h = heroi; if (!carros || h.y < -10 || h.escada) return null; return carros.find(function (q) { return Math.abs(q.x - h.x) < 115; }) || null; }
  function entraCarro(q) {
    carro = Object.assign(q, { z: 0, y: 0, vy: 0, a: heroi.dir < 0 && q.x > 900 ? Math.PI : 0, v: 0, volante: 0, cd: 0, roda: 0, buz: 0 });
    fogsC = []; bolas = []; fogs = []; moedasR = []; caixasR = []; cam3 = null; heroi.vx = heroi.vy = 0; heroi.deitado = false;
    for (let i = 0; i < 66; i++) { const x = 980 + i * 105; if (!pertoBuraco(x, 190)) moedasR.push({ x: x, z: Math.sin(i * 0.55) * 130 }); }
    for (let i = 0; i < 26; i++) { const x = 1150 + i * 262 + semente(i, 41) * 90; if (!pertoBuraco(x, 260)) caixasR.push({ x: x, z: (semente(i, 42) - 0.5) * 330, y: 0, vx: 0, vy: 0, vz: 0, r: 0, voa: false }); }
    sfx('door'); setTimeout(function () { sfx('vroom'); }, 350); banner('🚗 VAMOS CONDUZIR!', 1900);
    diz(q.nome + '! Estamos lá dentro! Carrega na seta verde para andar, e na câmara para mudar de vista.', true);
  }
  function saiCarro() {
    const q = carro; let x = q.x;
    for (let k = 0; k < 90; k++) { const p = q.x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 12; if (p > 60 && p < FIM_RUA + 40 && !pertoBuraco(p, 80) && !dentroCaixa(p - 22, -10) && !dentroCaixa(p + 22, -10) && !dentroCaixa(p, -10)) { x = p; break; } }
    carro = null; zAtual = 0; q.x = x; const h = heroi; h.x = x; h.y = 0; h.vx = h.vy = 0; h.chao = true; h.dir = Math.cos(q.a) < 0 ? -1 : 1; h.inv = 2; h.seguroX = x; h.seguroY = 0; h.sobre = null; if (galinha.st === 'segue') { galinha.x = x - 60; galinha.y = 0; }
    camx = x; bolas = []; sfx('door'); diz('Saímos do carro!', true); guarda();
  }
  function layoutCarro(W, H, deitado, R, d) {
    const fx = W - sa.r - 16 - R * 1.2, fy = H - sa.b - 16 - R * 1.2, r2 = R, ax = sa.l + 14 + r2, ay = H - sa.b - 16 - r2, sp = r2 * 2.25;
    botoes = [{ nome: 'gas', x: fx, y: fy, r: R * 1.2, ic: '⬆️', cor: '#2b9348', pisca: Math.abs(carro.v) < 20 }, { nome: 'trava', x: fx - d * 1.02, y: fy + R * 0.2, r: R * 0.9, ic: '⬇️', cor: '#c1121f' },
      { nome: 'fogo', x: fx, y: fy - d * 1.05, r: R, ic: '🚀', cor: '#d62828', carga: carro.cd > 0 ? 1 - carro.cd / 0.45 : null }, { nome: 'vista', x: fx, y: fy - d * 1.98, r: R * 0.9, ic: '🎥', cor: '#6a4c93' },
      { nome: 'esq', x: ax, y: ay, r: r2, ic: '⬅️', cor: '#495057', seta: true }, { nome: 'dir', x: ax + sp, y: ay, r: r2, ic: '➡️', cor: '#495057', seta: true },
      { nome: 'sair', x: ax, y: ay - sp, r: r2 * 0.85, ic: '🚪', cor: '#bc6c25' }, { nome: 'buzina', x: deitado ? ax + sp : ax + sp, y: ay - sp, r: r2 * 0.85, ic: '📯', cor: '#e09f3e' }];
  }
  function atualizaCarro(dt) {
    const q = carro, h = heroi, I = (G.input && G.input.held) || {}, ax = eixo(), gas = held.gas || I.up, tr = held.trava || I.down, dirX = Math.cos(q.a) >= 0 ? 1 : -1;
    if (carregou('sair') && q.y < 5) { saiCarro(); return; }
    if (carregou('vista')) { vista = (vista + 1) % VISTAS.length; cam3 = null; sfx('clic'); banner('🎥 ' + VISTAS[vista].nome, 1200); diz(VISTAS[vista].nome.toLowerCase(), true); }
    if (carregou('buzina')) { q.buz = 0.5; sfx('horn'); }
    q.buz = Math.max(0, q.buz - dt); q.cd = Math.max(0, q.cd - dt); q.volante += (ax - q.volante) * Math.min(1, dt * 9);
    const noAr = q.y > altura(q.x) + 3;
    if (!noAr) {
      const alvo = tr ? -240 : gas ? q.vmax : 0; q.v += clamp(alvo - q.v, -(tr ? 1100 : 420) * dt, 520 * dt);
      const f = clamp(Math.abs(q.v) / 260, 0, 1) * (q.v < 0 ? -1 : 1); q.a += ax * 1.75 * f * dt;
      // sem mexer no volante, o carro endireita-se sozinho com a rua
      if (!ax && Math.abs(q.v) > 40) { const reto = dirX > 0 ? 0 : Math.PI; let e = reto - q.a; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU; q.a += clamp(e, -0.9 * dt, 0.9 * dt); }
      while (q.a > Math.PI) q.a -= TAU; while (q.a < -Math.PI) q.a += TAU;
      // na rampa ganha sempre balanço que chegue para o salto; de marcha-atrás não se salta
      BURACOS.forEach(function (b) {
        const antes = q.x > b.x0 - RAMPA - 60 && q.x < b.x0, depois = q.x > b.x1 && q.x < b.x1 + RAMPA + 60; if (!antes && !depois) return; const paraLa = (antes && dirX > 0) || (depois && dirX < 0), vaiX = Math.cos(q.a) * q.v;
        if (paraLa && q.v > 30) { q.v = Math.max(q.v, 640); q.a += clamp((dirX > 0 ? 0 : q.a > 0 ? Math.PI : -Math.PI) - q.a, -3 * dt, 3 * dt); if (!q.balanco) { q.balanco = true; sfx('whee'); diz('Vamos saltar!'); } }
        else if (!paraLa && ((antes && vaiX > 0) || (depois && vaiX < 0))) { q.v = 0; }
      });
    }
    const x0 = q.x; q.x += Math.cos(q.a) * q.v * dt; q.z += Math.sin(q.a) * q.v * dt; q.roda += q.v * dt / 20;
    if (Math.abs(q.z) > LADO) { q.z = clamp(q.z, -LADO, LADO); q.v *= Math.pow(0.35, dt); }
    if (q.x < 90) { q.x = 90; q.v = Math.min(q.v, 120); } if (q.x > FIM_RUA) { q.x = FIM_RUA; if (dirX > 0) q.v = Math.min(q.v, 0); if (!dicas.fimRua) { dicas.fimRua = true; banner('🛸 O DRONÃO ESTÁ ALI!', 2200); diz(dronao.st === 'amigo' ? 'A rua acaba aqui!' : 'O Dronão está ali! Sai do carro para lutar com ele!', true); } } else if (q.x < FIM_RUA - 400) dicas.fimRua = false;
    const ch = altura(q.x), antesCh = altura(x0);
    if (q.y <= antesCh + 3 && ch < antesCh - 20) { q.vy = 380; q.y = antesCh + 4; }      // saiu da ponta da rampa
    if (q.y > ch + 3) { q.vy -= 950 * dt; q.y += q.vy * dt; if (q.y <= ch) { q.y = ch; if (q.vy < -160) { sfx('boing'); G.shake = 0.15; } q.vy = 0; q.balanco = false; } if (q.y < -60) { const b = BURACOS.find(function (k) { return q.x >= k.x0 && q.x <= k.x1; }); if (b) q.x = dirX > 0 ? b.x1 + 20 : b.x0 - 20; q.y = ALTO; q.vy = 0; } } else { q.y = ch; q.vy = 0; if (ch === 0) q.balanco = false; }
    h.x = q.x; h.y = 0; h.vx = h.vy = 0; h.chao = true; h.inv = 1; h.dir = dirX; h.cd = 0; drones.forEach(function (d) { if (d.st === 'voa') d.t = 2; }); bolas = [];
    for (let i = 0; i < BANDEIRAS.length; i++) if (q.x > BANDEIRAS[i] && h.bandeira < i) { h.bandeira = i; if (dados.bandeira < i) { dados.bandeira = i; guarda(); } if (i > 0) sfx('star'); }
    zAtual = q.z;
    moedasR.forEach(function (m) { if (!m.ok && Math.abs(m.x - q.x) < 70 && Math.abs(m.z - q.z) < 72 && q.y < 60) { m.ok = true; dados.moedas = (dados.moedas || 0) + 1; sfx('ping'); texto('🪙', m.x, -70, '#ffd60a', 30); } });
    // os caixotes de cartão voam quando o carro lhes toca
    caixasR.forEach(function (b) {
      if (!b.voa && Math.abs(b.x - q.x) < 100 && Math.abs(b.z - q.z) < 76 && q.y < 45) { b.voa = true; b.vx = Math.cos(q.a) * (Math.abs(q.v) * 0.9 + 120) * (q.v < 0 ? -1 : 1); b.vz = (b.z - q.z) * 3; b.vy = 430; stats.caixas = (stats.caixas || 0) + 1; sfx('pop'); texto('PUM!', b.x, -100, '#ffd60a', 34); }
      if (b.voa && b.y > -300) { b.vy -= 900 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.r += dt * 6; }
    });
    // robôs e aranhas: o carro toca e eles saltam para o lado
    robos.concat(aranhas).forEach(function (m) {
      if (m.salto3 > 0) m.salto3 = Math.max(0, m.salto3 - dt); const z = zDe(m), vivo = m.st === 'anda' || m.st === 'espera' || m.st === 'agacha' || m.st === 'pausa' || m.st === 'salta';
      if (vivo && !(m.salto3 > 0) && Math.abs(m.x - q.x) < 115 && Math.abs(z - q.z) < 82) { const l = z >= q.z ? 1 : -1; m.desvia = (m.desvia || 0) + clamp(q.z + l * 150, -300, 300) - z; m.salto3 = 0.6; m.recua = 0.8; sfx('boing'); texto('BIP BIP!', m.x, -150, '#fff', 30); q.v *= 0.8; }
    });
    if (carregou('fogo') && q.cd <= 0 || (segura('fogo') && q.cd <= 0)) { q.cd = 0.45; stats.foguetes++; sfx('whoosh'); fogsC.push({ x: q.x + Math.cos(q.a) * 110, z: q.z + Math.sin(q.a) * 110, y: q.y + 60, a: q.a, vy: 0, t: 0 }); }
    for (let i = fogsC.length - 1; i >= 0; i--) {
      const f = fogsC[i]; f.t += dt; let al = null, md = 1000, ay = 0, az = 0; mausVivos().forEach(function (m) { const z = zDe(m), dx = m.x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d < md && dx * Math.cos(f.a) + dz * Math.sin(f.a) > d * 0.5) { md = d; al = m; az = z; ay = m.tipo === 'drone' || m.tipo === 'dronao' ? -m.y : m.tipo === 'robo' ? 62 : 26; } });
      if (al) { let e = Math.atan2(az - f.z, al.x - f.x) - f.a; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU; f.a += clamp(e, -4 * dt, 4 * dt); f.y += clamp(ay - f.y, -520 * dt, 520 * dt); }
      f.x += Math.cos(f.a) * 1150 * dt; f.z += Math.sin(f.a) * 1150 * dt; zAtual = f.z;
      if (al && Math.hypot(al.x - f.x, az - f.z) < 75) { explode(f.x, -f.y); acerta(al, { a: Math.cos(f.a) < 0 ? Math.PI : 0 }); fogsC.splice(i, 1); } else if (f.t > 1.5 || Math.abs(f.z) > 330) { explode(f.x, -f.y, true); fogsC.splice(i, 1); }
    }
    zAtual = q.z;
  }

  /* ---------- a câmara e as formas em 3D ---------- */
  function camara(W, H, t) {
    const q = carro, v = VISTAS[vista].id, ca = Math.cos(q.a), sa3 = Math.sin(q.a); let o;
    if (v === 'dentro') o = { x: q.x - ca * 12, z: q.z - sa3 * 12, y: q.y + 82, a: q.a, p: 0.1 - clamp(q.vy / 2600, -0.15, 0.15) };
    else if (v === 'tras') o = { x: q.x - ca * 350, z: q.z - sa3 * 350, y: q.y * 0.6 + 215, a: q.a, p: 0.33 };
    else if (v === 'cima') o = { x: q.x - ca * 90, z: q.z - sa3 * 90, y: 850, a: q.a, p: 1.36 };
    else if (v === 'lado') o = { x: q.x + Math.cos(q.a) * 60, z: 600, y: 170, a: -Math.PI / 2, p: 0.17 };
    else o = { x: q.x + ca * 370, z: q.z + sa3 * 370, y: q.y * 0.6 + 165, a: q.a + Math.PI, p: 0.24 };
    // as vistas de fora seguem o carro com um bocadinho de atraso
    if (cam3 && v !== 'dentro' && v !== 'lado') { let e = o.a - cam3.a; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU; const a = cam3.a + e * 0.12, d = v === 'tras' ? -350 : v === 'cima' ? -90 : -370; o.a = a; o.x = q.x + Math.cos(a) * d; o.z = q.z + Math.sin(a) * d; }
    o.ca = Math.cos(o.a); o.sa = Math.sin(o.a); o.cp = Math.cos(o.p); o.sp = Math.sin(o.p); o.F = (W + H) * (v === 'dentro' ? 0.4 : 0.44); o.W = W; o.H = H; o.cy = H * (v === 'dentro' ? 0.44 : 0.48); cam3 = o; return o;
  }
  function ponto(x, y, z) { const k = cam3, dx = x - k.x, dz = z - k.z, f = dx * k.ca + dz * k.sa; return { r: -dx * k.sa + dz * k.ca, u: (y - k.y) * k.cp + f * k.sp, d: f * k.cp + (k.y - y) * k.sp }; }
  function ecra3(x, y, z) { const p = ponto(x, y, z), k = cam3; if (p.d < 12) return null; return { x: k.W / 2 + p.r / p.d * k.F, y: k.cy - p.u / p.d * k.F, k: k.F / p.d, d: p.d }; }
  const PERTO = 10;
  function face(c, pts, cor, risco) {
    const l = pts.map(function (q) { return ponto(q[0], q[1], q[2]); }), o = [], k = cam3;
    for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; if (a.d >= PERTO) o.push(a); if ((a.d >= PERTO) !== (b.d >= PERTO)) { const m = (PERTO - a.d) / (b.d - a.d); o.push({ r: a.r + (b.r - a.r) * m, u: a.u + (b.u - a.u) * m, d: PERTO }); } }
    if (o.length < 3) return; c.beginPath(); o.forEach(function (p, i) { const x = k.W / 2 + p.r / p.d * k.F, y = k.cy - p.u / p.d * k.F; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); c.fillStyle = cor; c.fill(); if (risco) { c.strokeStyle = risco; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); }
  }
  // uma caixa rodada (a) no sítio (ox, oy, oz): só se desenham os lados que a câmara vê
  function caixa3(c, ox, oy, oz, a, x0, x1, y0, y1, z0, z1, cor, lado, topo, risco) {
    const ca = Math.cos(a), sn = Math.sin(a), T = function (x, y, z) { return [ox + x * ca - z * sn, oy + y, oz + x * sn + z * ca]; }, dx = cam3.x - ox, dz = cam3.z - oz, lx = dx * ca + dz * sn, lz = -dx * sn + dz * ca, ly = cam3.y - oy, R = risco || 'rgba(0,0,0,.35)';
    if (lx < x0) face(c, [T(x0, y0, z0), T(x0, y0, z1), T(x0, y1, z1), T(x0, y1, z0)], cor, R); if (lx > x1) face(c, [T(x1, y0, z0), T(x1, y0, z1), T(x1, y1, z1), T(x1, y1, z0)], cor, R);
    if (lz < z0) face(c, [T(x0, y0, z0), T(x1, y0, z0), T(x1, y1, z0), T(x0, y1, z0)], lado || cor, R); if (lz > z1) face(c, [T(x0, y0, z1), T(x1, y0, z1), T(x1, y1, z1), T(x0, y1, z1)], lado || cor, R); if (ly > y1) face(c, [T(x0, y1, z0), T(x1, y1, z0), T(x1, y1, z1), T(x0, y1, z1)], topo || cor, R);
  }
  function placar(c, x, y, z, f) { const p = ecra3(x, y, z); if (!p || p.d > 3000 || p.k > 6) return; c.save(); c.translate(p.x, p.y); c.scale(p.k, p.k); f(c); c.restore(); }
  function carro3(c, q, t) {
    const ca = Math.cos(q.a), sn = Math.sin(q.a), lz = -(cam3.x - q.x) * sn + (cam3.z - q.z) * ca, lx = (cam3.x - q.x) * ca + (cam3.z - q.z) * sn, B = function (x0, x1, y0, y1, z0, z1, a, b, d) { caixa3(c, q.x, q.y, q.z, q.a, x0, x1, y0, y1, z0, z1, a, b, d); };
    c.globalAlpha = 0.3; const ch = Math.max(0, altura(q.x)) + 1; face(c, [[-112, -54], [112, -54], [112, 54], [-112, 54]].map(function (k) { return [q.x + k[0] * ca - k[1] * sn, ch, q.z + k[0] * sn + k[1] * ca]; }), '#000'); c.globalAlpha = 1;
    const roda = function (x, z) { const p = []; for (let i = 0; i < 12; i++) p.push([x + Math.cos(i * TAU / 12) * 22, 22 + Math.sin(i * TAU / 12) * 22]); [[1, '#111827'], [0.5, '#cbd5e1']].forEach(function (k) { face(c, p.map(function (o) { const X = x + (o[0] - x) * k[0], Y = 22 + (o[1] - 22) * k[0]; return [q.x + X * ca - z * sn, q.y + Y, q.z + X * sn + z * ca]; }), k[1]); }); };
    const longe = lz > 0 ? -50 : 50; roda(-66, longe); roda(66, longe); B(-106, 106, 16, 56, -48, 48, q.cor, q.esc, q.cor); if (lx > 106) { [-34, 34].forEach(function (z) { B(106, 108, 32, 46, z - 11, z + 11, '#fef9c3', '#fef9c3'); }); } else if (lx < -106) [-34, 34].forEach(function (z) { B(-108, -106, 32, 44, z - 11, z + 11, '#ff5d5d', '#ff5d5d'); });
    roda(-66, -longe); roda(66, -longe); B(-62, 34, 56, q.teto, -40, 40, '#a5e3f5', '#a5e3f5', q.cor); if (q.asa) { B(-104, -96, 56, 84, -40, -34, '#1f2937'); B(-104, -96, 56, 84, 34, 40, '#1f2937'); B(-116, -84, 84, 90, -50, 50, '#ffd60a', '#ffd60a', '#ffd60a'); }
    if (lx > 0 || Math.abs(lz) > Math.abs(lx)) placar(c, q.x + ca * 6 - sn * (lz > 0 ? 14 : -14), q.y + 72, q.z + sn * 6 + ca * (lz > 0 ? 14 : -14), function (c) { c.scale(0.8, 0.8); capacete(c, 0, 0); }); if (galinha.st === 'segue') placar(c, q.x - ca * 30, q.y + q.teto - 4, q.z - sn * 30, function (c) { c.scale(0.75, 0.75); c.translate(-galinha.x, -galinha.y); desenhaGalinha(c, galinha, t); });
  }
  function lojaRua(c, b, t) {
    const z0 = b.z - 60, z1 = b.z + 60, cor = [['#e63946', '#fff'], ['#2a9d8f', '#fff'], ['#f4a261', '#fff'], ['#4ea8de', '#fff']][Math.floor(b.s2 * 4)];
    if (b.tipo === 'contentor') { const k = ['#2a9d8f', '#e76f51', '#457b9d', '#e9c46a'][Math.floor(b.s2 * 4)]; caixa3(c, b.x, 0, b.z, (b.s - 0.56) * 0.8, -100, 100, 0, 130, -55, 55, k, k, '#cbd5e1'); return; }
    if (b.tipo === 'caixotes') { caixa3(c, b.x - 40, 0, b.z, 0, -38, 38, 0, 76, -38, 38, '#c68642', '#b5752f', '#dda15e'); caixa3(c, b.x + 44, 0, b.z, 0.1, -38, 38, 0, 76, -38, 38, '#c68642', '#b5752f', '#dda15e'); caixa3(c, b.x, 76, b.z, 0.2, -36, 36, 0, 72, -36, 36, '#dda15e', '#c68642', '#e6b880'); return; }
    if (b.tipo === 'torre') { caixa3(c, b.x, 0, b.z, 0, -34, 34, 0, 330, -34, 34, '#9aa1a8', '#868e96', '#ced4da'); caixa3(c, b.x, 230, b.z, 0, -90, 90, 0, 14, -30, 30, '#2a9d8f', '#4ea8de', '#2a9d8f'); return; }
    // a banca: mesa, fruta e o toldo às riscas (alguns tortos, que o mercado está estragado)
    caixa3(c, b.x, 0, b.z, 0, -84, 84, 0, 48, -44, 44, '#a1887f', '#8d6e63', '#bcaaa4'); const torto = b.s * 90; [-84, 84].forEach(function (x) { caixa3(c, b.x + x, 0, b.z - b.l * 44, 0, -4, 4, 0, 150, -4, 4, '#6d4c41'); });
    placar(c, b.x, 48, b.z, function (c) { c.font = '34px sans-serif'; c.textAlign = 'center'; ['🍎', '🍊', '🍌', '🍉', '🥕', '🍐'].slice(Math.floor(b.s2 * 3), Math.floor(b.s2 * 3) + 3).forEach(function (e, i) { c.fillText(e, (i - 1) * 46, 0); }); });
    for (let i = 0; i < 6; i++) { const x0 = b.x - 90 + i * 30, h0 = 112 + (i / 6) * torto * 0.5; face(c, [[x0, h0 + 48, b.z + b.l * 50], [x0 + 30, h0 + 48, b.z + b.l * 50], [x0 + 30, h0, b.z - b.l * 62], [x0, h0, b.z - b.l * 62]], cor[i % 2]); }
  }
  function desenhaRua(c, t) {
    const W = G.W, H = G.H, q = carro, k = camara(W, H, t), v = VISTAS[vista].id, ceu = corZona(q.x, 'ceu'), hor = k.p > 1 ? -10 : k.cy - Math.tan(k.p) * k.F;
    c.fillStyle = corZona(q.x, 'chao'); c.fillRect(0, 0, W, H);
    if (hor > 0) {
      const g = c.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, ceu[0]); g.addColorStop(1, ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, hor);
      c.fillStyle = 'rgba(60,55,70,.3)'; for (let i = 0; i < 40; i++) { let e = i / 40 * TAU - k.a; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU; if (Math.abs(e) < 1.2) { const x = W / 2 + Math.tan(e) * k.F, h = 24 + semente(i, 50) * 70; c.fillRect(x - 34, hor - h, 68, h + 1); } }
    }
    const alc = v === 'cima' ? 1400 : 2700, a0 = Math.max(0, Math.floor((k.x - alc) / 160)), a1 = Math.min(Math.ceil(MW / 160), Math.ceil((k.x + alc) / 160));
    for (let i = a0; i < a1; i++) { const x = i * 160; face(c, [[x, 0, -250], [x + 161, 0, -250], [x + 161, 0, -228], [x, 0, -228]], i % 2 ? '#fff' : '#e63946'); face(c, [[x, 0, 228], [x + 161, 0, 228], [x + 161, 0, 250], [x, 0, 250]], i % 2 ? '#fff' : '#e63946'); face(c, [[x, 0, -228], [x + 161, 0, -228], [x + 161, 0, 228], [x, 0, 228]], i % 2 ? '#565b66' : '#5c616d'); face(c, [[x + 30, 0, -5], [x + 110, 0, -5], [x + 110, 0, 5], [x + 30, 0, 5]], '#fde68a'); }
    BURACOS.forEach(function (b) {
      if (Math.abs(b.x0 - k.x) > alc) return; face(c, [[b.x0, 0, -250], [b.x1, 0, -250], [b.x1, 0, 250], [b.x0, 0, 250]], '#160f0b');
      const rampas = [[b.x0 - RAMPA, b.x0], [b.x1 + RAMPA, b.x1]]; if (k.x < b.x0) rampas.reverse(); rampas.forEach(function (o) { [-228, 228].forEach(function (z) { face(c, [[o[0], 0, z], [o[1], ALTO, z], [o[1], 0, z]], '#9a6b1f'); }); if ((k.x - o[1]) * (o[1] - o[0]) > 0) face(c, [[o[1], 0, -228], [o[1], 0, 228], [o[1], ALTO, 228], [o[1], ALTO, -228]], '#7c5415'); for (let j = 0; j < 4; j++) { const m0 = j / 4, m1 = (j + 1) / 4, X = function (m) { return o[0] + (o[1] - o[0]) * m; }; face(c, [[X(m0), ALTO * m0, -228], [X(m1), ALTO * m1, -228], [X(m1), ALTO * m1, 228], [X(m0), ALTO * m0, 228]], j % 2 ? '#1f2937' : '#ffd60a'); } });
    });
    // tudo o que está de pé, do mais longe para o mais perto
    const l = [], mete = function (x, z, f) { if (v === 'lado' && z > 235) return; const p = ponto(x, 30, z); if (p.d > -120 && p.d < alc) l.push([p.d, f]); };
    rua.forEach(function (b) { if (Math.abs(b.x - k.x) < alc) mete(b.x, b.z, function () { lojaRua(c, b, t); }); });
    mete(350, -520, function () { caixa3(c, 350, 0, -500, 0, -290, 290, 0, 520, -170, 170, '#f1ece2', '#f1ece2', '#8d99ae'); caixa3(c, 350, 0, -326, 0, -60, 60, 0, 150, -4, 4, '#b5651d', '#b5651d'); [-180, 180].forEach(function (x) { caixa3(c, 350 + x, 230, -326, 0, -55, 55, 0, 110, -4, 4, '#90e0ef', '#90e0ef'); }); placar(c, 350, 400, -322, function (c) { c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#6d4c41'; c.fillText('A NOSSA CASA 🐔', 0, 0); }); });
    BANDEIRAS.forEach(function (x, i) { mete(x, 262, function () { placar(c, x, 0, 262, function (c) { c.translate(-x, 0); desenhaBandeira(c, x, i, t); }); }); });
    if (dronao.st !== 'casa') mete(dronao.x, 0, function () { placar(c, dronao.x, 230, 0, function (c) { desenhaDrone(c, 0, 0, dronao, t, 2.3); }); });
    mete(MW - 40, 0, function () { caixa3(c, MW, 0, 0, 0, -20, 40, 0, 420, -500, 500, '#4a3b47', '#4a3b47', '#6b5768'); });
    moedasR.forEach(function (m) { if (!m.ok && Math.abs(m.x - k.x) < alc) mete(m.x, m.z, function () { placar(c, m.x, 34 + Math.sin(t * 3 + m.x) * 4, m.z, function (c) { c.scale(1.5, 1.5); desenhaMoeda(c, { x: 0, y: 0, fase: m.x }, t); }); }); });
    caixasR.forEach(function (b) { if (b.y > -120 && Math.abs(b.x - k.x) < alc) mete(b.x, b.z, function () { caixa3(c, b.x, Math.max(b.y, b.voa ? b.y : 0), b.z, b.r, -30, 30, 0, 54, -30, 30, '#e0b27a', '#cf9d62', '#eec795'); }); });
    robos.forEach(function (m) { if (m.st !== 'casa' && Math.abs(m.x - k.x) < alc) mete(m.x, zDe(m), function () { placar(c, m.x, m.salto3 > 0 ? Math.sin(m.salto3 / 0.6 * Math.PI) * 90 : 0, zDe(m), function (c) { c.translate(-m.x, -m.y); desenhaRobo(c, m, t); }); }); });
    aranhas.forEach(function (m) { if (m.st !== 'casa' && Math.abs(m.x - k.x) < alc) mete(m.x, zDe(m), function () { placar(c, m.x, (m.salto3 > 0 ? Math.sin(m.salto3 / 0.6 * Math.PI) * 90 : 0) + Math.max(0, m.y0 - m.y), zDe(m), function (c) { desenhaAranha(c, 0, 0, m, t, 1); }); }); });
    drones.forEach(function (m) { if (m.st !== 'casa' && Math.abs(m.x - k.x) < alc) mete(m.x, zDe(m), function () { placar(c, m.x, -m.y, zDe(m), function (c) { desenhaDrone(c, 0, 0, m, t, 1); }); }); });
    carros.forEach(function (o) { if (o !== q && Math.abs(o.x - k.x) < alc) mete(o.x, 160, function () { carro3(c, Object.assign({}, o, { a: 0, y: 0, z: 160, parado: true }), t); }); });
    fogsC.forEach(function (f) { mete(f.x, f.z, function () { placar(c, f.x, f.y, f.z, function (c) { circ(c, 0, 0, 20 + Math.random() * 8, 'rgba(255,170,40,.55)'); c.font = '46px sans-serif'; c.textAlign = 'center'; c.fillText('🚀', 0, 16); }); }); });
    if (v !== 'dentro') mete(q.x, q.z, function () { carro3(c, q, t); });
    l.sort(function (a, b) { return b[0] - a[0]; }); l.forEach(function (o) { o[1](); });
    parts.forEach(function (p) { placar(c, p.x, Math.max(0, -p.y), p.z || 0, function (c) { c.globalAlpha = Math.max(0, 1 - p.age / p.life); circ(c, 0, 0, p.brilho ? p.r : p.r * (1 + p.age * 1.5), p.cor); }); }); c.globalAlpha = 1;
    textos.forEach(function (x) { const p = ecra3(x.x, -x.y, x.z || 0); if (!p) return; c.globalAlpha = clamp((1 - x.age / x.life) * 2, 0, 1); c.font = 'bold ' + Math.round(clamp(x.tam * p.k, 18, 54)) + 'px sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(x.t, p.x, p.y); c.fillStyle = x.cor; c.fillText(x.t, p.x, p.y); }); c.globalAlpha = 1;
    if (v === 'dentro') cockpit(c, W, H, q, t);
  }
  // lá dentro: o para-brisas, o tablier, o volante com as mãos do Isaac e a galinha ao lado
  function cockpit(c, W, H, q, t) {
    const deitado = W > H, base = H * (deitado ? 0.6 : 0.6), tr = Math.abs(q.v) > 30 ? Math.sin(t * 34) * 1.4 : 0, vr = clamp(Math.min(W * 0.24, H * 0.2), 66, 130), vx = W * (deitado ? 0.42 : 0.46), vy = base + vr * (deitado ? 0.78 : 0.86); c.save(); c.translate(0, tr);
    c.fillStyle = q.cor; c.beginPath(); c.moveTo(W * 0.1, base + 6); c.quadraticCurveTo(W / 2, base - H * 0.085, W * 0.9, base + 6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.stroke();      // o capô
    c.strokeStyle = '#111827'; c.lineWidth = Math.max(16, W * 0.03); c.beginPath(); c.moveTo(-6, base + 20); c.lineTo(W * 0.06, -10); c.moveTo(W + 6, base + 20); c.lineTo(W * 0.94, -10); c.stroke();
    c.fillStyle = '#1f2937'; c.beginPath(); c.moveTo(-10, base + 14); c.quadraticCurveTo(W / 2, base - 22, W + 10, base + 14); c.lineTo(W + 10, H + 20); c.lineTo(-10, H + 20); c.fill(); c.fillStyle = q.esc; c.beginPath(); c.moveTo(-10, base + 34); c.quadraticCurveTo(W / 2, base, W + 10, base + 34); c.lineTo(W + 10, base + 50); c.quadraticCurveTo(W / 2, base + 16, -10, base + 50); c.fill();
    // o velocímetro
    const mr = vr * (deitado ? 0.46 : 0.36), mx = deitado ? vx + vr * 1.75 : mr + 8, my = deitado ? vy - vr * 0.15 : base + 34 + mr; circ(c, mx, my, mr, '#0f172a'); c.strokeStyle = '#e5e7eb'; c.lineWidth = 4; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.stroke(); const ag = Math.PI * 0.8 + clamp(Math.abs(q.v) / 900, 0, 1) * Math.PI * 1.4; c.strokeStyle = '#ff4d6d'; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(ag) * mr * 0.8, my + Math.sin(ag) * mr * 0.8); c.stroke(); c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(mr * 0.42) + 'px sans-serif'; c.textAlign = 'center'; c.fillText(Math.round(Math.abs(q.v) / 6), mx, my + mr * 0.68);
    if (galinha.st === 'segue') { c.save(); c.translate(W * (deitado ? 0.72 : 0.86), base + 20); c.scale(-1.15, 1.15); c.translate(-galinha.x, -galinha.y); const d = galinha.dir; galinha.dir = 1; desenhaGalinha(c, galinha, t); galinha.dir = d; c.restore(); }
    // o volante roda com as setas
    c.save(); c.translate(vx, vy); c.rotate(q.volante * 1.1); c.strokeStyle = '#0b0f19'; c.lineWidth = vr * 0.2; c.beginPath(); c.arc(0, 0, vr, 0, TAU); c.stroke(); c.strokeStyle = '#4b5563'; c.lineWidth = vr * 0.08; c.beginPath(); c.arc(0, 0, vr * 1.02, 0, TAU); c.stroke(); c.strokeStyle = '#1f2937'; c.lineWidth = vr * 0.16; c.beginPath(); c.moveTo(-vr, 0); c.lineTo(vr, 0); c.moveTo(0, 0); c.lineTo(0, vr); c.stroke(); circ(c, 0, 0, vr * 0.3, q.buz > 0 ? '#ffd60a' : q.cor); c.font = Math.round(vr * 0.32) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🐔', 0, 2); c.textBaseline = 'alphabetic';
    [-1, 1].forEach(function (l) { c.save(); c.rotate(l * -0.25); c.fillStyle = '#f77f00'; rr(c, l * vr - vr * 0.2, vr * 0.12, vr * 0.4, vr * 0.5, 10); c.fill(); circ(c, l * vr, 0, vr * 0.23, '#f1c27d'); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.stroke(); c.restore(); }); c.restore(); c.restore();
  }
  // o carro estacionado, no jogo visto de lado
  function desenhaCarroLado(c, q, t) {
    c.save(); c.translate(q.x, 0); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 2, 112, 8, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 3; if (q.asa) { c.fillStyle = '#1f2937'; c.fillRect(-100, -84, 7, 30); c.fillStyle = '#ffd60a'; c.fillRect(-114, -92, 40, 9); }
    c.fillStyle = q.cor; c.beginPath(); c.moveTo(-66, -54); c.lineTo(-46, -q.teto); c.lineTo(20, -q.teto); c.lineTo(48, -54); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#a5e3f5'; c.beginPath(); c.moveTo(-54, -56); c.lineTo(-40, -q.teto + 8); c.lineTo(-14, -q.teto + 8); c.lineTo(-14, -56); c.fill(); c.beginPath(); c.moveTo(-6, -56); c.lineTo(-6, -q.teto + 8); c.lineTo(16, -q.teto + 8); c.lineTo(36, -56); c.fill();
    c.fillStyle = q.cor; rr(c, -106, -58, 212, 42, 12); c.fill(); c.stroke(); c.fillStyle = q.esc; c.fillRect(-100, -28, 200, 8); circ(c, 98, -42, 7, '#fef9c3'); c.fillStyle = '#ff5d5d'; c.fillRect(-104, -48, 6, 12); [-66, 66].forEach(function (x) { circ(c, x, -20, 22, '#111827'); circ(c, x, -20, 10, '#cbd5e1'); }); c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('🚗', 0, -q.teto - 24 + Math.sin(t * 4) * 5); c.restore();
  }

  /* =====================================================================
     PILOTO AUTOMÁTICO (para medir a dificuldade)
     Joga como uma criança que já percebeu o jogo: anda para a direita, salta os caixotes e os
     buracos (às vezes salta mal: `erro`), dispara quando há maus à frente e foge às bolas a saltar.
     ===================================================================== */
  function piloto(minutos, opt) {
    opt = opt || {};
    const erro = opt.erro == null ? 0.2 : opt.erro, dt = 1 / 30;
    const antes = mudo; mudo = true;
    const dadosAntes = dados;
    dados = { trofeus: 0, bandeira: -1 };
    heroi = novoHeroi(380); criaMundo(); fade = null; festa = 0;
    for (const k in stats) stats[k] = 0;
    const log = { rasto: [] }, bot = { saltoT: 0, reacao: opt.reacao == null ? 0.9 : opt.reacao };
    let tm = 0;
    while (tm < minutos * 60 && dronao.st !== 'amigo') {
      held = {}; just = {};
      botJoga(bot, erro, dt);
      S.update(dt);
      if (G.input && G.input.endFrame) G.input.endFrame();
      tm += dt;
      if (opt.espia) {
        (log.anel = log.anel || []).push(Math.round(heroi.x) + ',' + Math.round(heroi.y) + (heroi.chao ? 'C' : '') + (just.salto ? 'J' : '') + ' s' + Math.round(heroi.seguroX));
        if (log.anel.length > 30) log.anel.shift();
        if (stats.quedas >= opt.espia && !log.espiado) log.espiado = log.anel.slice();
      }
      if (Math.floor(tm / (opt.passo || 30)) !== Math.floor((tm - dt) / (opt.passo || 30))) log.rasto.push(Math.round(tm) + 's x' + Math.round(heroi.x) + ' ❤' + heroi.vidas + ' casa' + stats.casa);
    }
    log.minutos = +(tm / 60).toFixed(1); log.ganhou = dronao.st === 'amigo'; log.stats = JSON.parse(JSON.stringify(stats));
    mudo = antes; dados = dadosAntes;
    held = {}; just = {};
    heroi = novoHeroi(380); criaMundo(); fade = null; festa = 0;
    return log;
  }
  function opt_reacao(bot) { return bot.reacao == null ? 0 : rnd(bot.reacao * 0.5, bot.reacao * 1.5); }
  function botJoga(bot, erro, dt) {
    const h = heroi;
    if (fade) return;
    if (podeBandeira()) { just.bandeira = true; return; }
    // se tem poucos corações e está perto de casa, vai lá buscar ovos
    held.dir = true;
    if (dronao.st === 'luta' && h.x > ARENA) {
      // na arena: fica de frente para o Dronão, a uns passos dele
      const quer = dronao.x - 260 * (dronao.x > 8500 ? 1 : -1);
      held.dir = quer > h.x + 30; held.esq = quer < h.x - 30;
      if (!held.dir && !held.esq) { if (dronao.x > h.x) held.dir = h.dir < 0; else held.esq = h.dir > 0; }
    }
    const vivos = mausVivos();
    let perigo = false;
    vivos.forEach(function (m) { const c = centro(m); if ((c.x - h.x) * h.dir > -40 && (c.x - h.x) * h.dir < 650 && Math.abs(c.y - h.y) < 450) perigo = true; });
    bot.tiroT = (bot.tiroT || 0) - dt;
    if (perigo) {
      if (h.cd <= 0 && bot.tiroT <= 0) { just.fogo = true; bot.tiroT = opt_reacao(bot); }
      // não avança muito para o pé dos robôs
      const perto = vivos.some(function (m) { return m.tipo === 'robo' && m.x - h.x > 0 && m.x - h.x < 220; });
      if (perto && !pertoBuraco(h.x, 90) && Math.random() < 0.85 && h.dir > 0) held.dir = false;
    }
    // saltar caixotes e buracos que vêm aí, e aranhas a agachar
    bot.saltoT -= dt;
    if ((h.chao || h.coyote > 0 && h.vy >= 0) && bot.saltoT <= 0) {
      const caixa = caixas.some(function (b) { return b.x > h.x && b.x - h.x < 70 && b.y < h.y - 5 && b.y > h.y - 220; });
      const bur = BURACOS.some(function (b) { const e = b.x0 - h.x; return e > -10 && e < (Math.random() < erro ? 8 : 60); });
      const bola = bolas.some(function (b) { return dist(b.x, b.y, h.x, h.y - 46) < 140 && b.vx * (h.x - b.x) > 0; });
      const agacha = aranhas.some(function (a) { return a.st === 'agacha' && Math.abs(a.x - h.x) < 300; });
      if (caixa || bur || bola || agacha) { just.salto = true; held.salto = true; bot.saltoT = 0.12; held.dir = true; }
    } else if (!h.chao) held.salto = true;
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.api = {
    estado: function () {
      const h = heroi;
      return {
        heroi: { x: Math.round(h.x), y: Math.round(h.y), chao: h.chao, vidas: h.vidas, dir: h.dir, bandeira: h.bandeira, inv: h.inv > 0 },
        zona: ZONAS[zonaIdx(h.x)].id, fade: fade ? fade.tipo : null, festa: festa > 0,
        galinha: { x: Math.round(galinha.x), y: Math.round(galinha.y), st: galinha.st },
        ovos: ovos.length, fogs: fogs.length, bolas: bolas.length,
        robos: robos.map(function (r) { return r.st + '@' + Math.round(r.x); }),
        aranhas: aranhas.map(function (a) { return a.st + '@' + Math.round(a.x) + ',' + Math.round(a.y); }),
        drones: drones.map(function (d) { return d.st + '@' + Math.round(d.x) + ',' + Math.round(d.y); }),
        dronao: dronao.st + ' hp' + dronao.hp, amigosCasa: amigosCasa.length,
        escada: h.escada ? h.escada.x : null, moedas: moedas.filter(function (m) { return m.apanhada; }).length + '/' + moedas.length, prendas: prendas.filter(function (p) { return p.aberta; }).length + '/' + prendas.length,
        botoes: botoes.map(function (b) { return b.nome + b.ic + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
        carro: carro ? { x: Math.round(carro.x), z: Math.round(carro.z), y: Math.round(carro.y), a: +carro.a.toFixed(2), v: Math.round(carro.v), vista: VISTAS[vista].id } : null, carros: carros.map(function (q) { return Math.round(q.x); }),
        sa: sa, stats: stats, dados: dados
      };
    },
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    vai: function (x, y) { const h = heroi; h.escada = null; h.x = x; h.y = y || 0; h.vx = h.vy = 0; h.chao = !y; h.inv = 0; camx = x; camy = (y || 0) - 200; },
    vidas: function (n) { heroi.vidas = n; },
    toque: function (x, y) { toqueDown(99, { x: x, y: y }); toqueUp(99); },
    ganha: function () { dronao.st = 'luta'; dronao.hp = 0; acerta(dronao, { a: 0 }); },
    galinha: function () { return galinha; },
    piloto: piloto,
    carro: function () { return carro; },
    vista: function (i) { vista = i; cam3 = null; },
    apaga: function () { try { localStorage.removeItem(GUARDA); } catch (e) { /* nada */ } dados = carrega(); }
  };
  S.debug = S.api.estado;

  G.scenes[NOME] = S;
})();
