/* Cena — A NAVE DOS FOGUETÕES, ditada pelo Isaac (2026-12-17), feita a partir de um desenho dele.

   "O outro vai ser de uma nave que estamos lá fora e conseguimos ir a uma coisa tapada, e também
   aranhas, e também dispara foguetões, e há naves que disparam tantos foguetões e acabam estragadas.
   E a água: nós passamos por cima da água."

   Como ficou (visto de lado, tudo inventado por nós):
   - A NOSSA NAVE é cor de laranja com uma risca verde-água, uma bolha de vidro com o piloto lá
     dentro e dois tubos de foguetões. Voa LÁ FORA, por cima de prados, montanhas, rios e do MAR.
     Rente à água levanta salpicos e deixa um rasto de espuma.
   - 🚀 DISPARA FOGUETÕES (a segurar, dispara sempre). O dedo do lado esquerdo é o volante.
   - As NAVES INIMIGAS (roxas) disparam MUITOS foguetões, lentos, que dá para desviar (e os nossos
     foguetões rebentam-nos no ar). Se nos acertam, perdemos um coração. Quando as acertamos que
     chegue ficam ESTRAGADAS: fumegam, caem devagar e aterram (ou boiam), o piloto salta de
     paraquedas a acenar e depois a nave fica arranjada, AMIGA, e vem voar ao nosso lado.
   - ARANHAS: aranhas gigantes nas rochas das montanhas atiram bolas de teia (a nave fica presa e
     lenta um bocadinho) e aranhas-robô saltam do chão para a nave. Com foguetões ficam amigas.
   - A COISA TAPADA: em cada zona há um sítio fechado (hangar, gruta, cúpula tapada, base
     escondida, fortaleza). Aterra-se na plataforma, 🚪 o piloto sai a pé e lá dentro há
     TESOUROS, uma PEÇA para a nave (foguetões duplos, escudo de bolha, foguetões triplos) e um
     AMIGO PRESO numa jaula: 🔓 abre-se e ele vem connosco na nave dele.
   - NUNCA HÁ GAME OVER: sem corações, os amigos arranjam a nave e continua-se. As zonas ficam
     cada vez mais difíceis; na 5.ª está o grande Capitão Fumaça, que também acaba amigo. Depois
     as zonas recomeçam, mais difíceis, para sempre.
   - A NAVE GRANDE da nossa equipa (pedido do Isaac, 2026-12-18: "uma nave maior da nossa equipa,
     entramos lá e conduzimos com o volante de dentro"). É laranja como a nossa e anda atrás de nós;
     quando a nave pequena se aproxima aparece 🚪 e entramos. Por dentro vê-se pela janela grande da
     frente, com o painel e um VOLANTE: roda-se com o dedo (para a esquerda sobe, para a direita
     desce) ou com as setas. ⏩ ⏪ mais depressa e mais devagar, 🚀 foguetões grandes, 🎥 vista de
     fora para ver a nave grande toda, 🚪 sair para a nave pequena. Rente à água os salpicos são
     maiores e molham o vidro.
   - NAVES MAIORES (pedido por voz, 2026-12-24: "aquelas naves foram mais grandes"): todas cresceram e as
     zonas são mais compridas. A zona de toque da nossa cresceu menos do que o desenho, para ser justo.
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const L = 11000;           // o comprimento de cada zona (cerca de um minuto a voar)
  const STEP = 40;           // de quantos em quantos se guarda a altura do chão
  const FUNDO = 600;         // o fundo do mundo (y para baixo)
  const AGUA_Y = 545;        // a superfície da água
  const CHAO = 520;          // o chão normal
  const TOPO = 60;           // o mais alto que a nave sobe
  const DIF = {
    V_BASE: 170, V_MAIS: 230, V_VERT: 270, FOG_V: 640, FOG_T: 1.5, FOG_CD: 0.26,
    MAX_HP: 5, INV: 1.6, ESCOLTA_MAX: 3, TEIA_T: 2.6, CONSERTO_T: 2.6, ESCUDO_CD: 9
  };
  const NIVEIS = ['', 'FOGUETÕES DUPLOS', 'ESCUDO DE BOLHA', 'FOGUETÕES TRIPLOS'];

  const ZONAS = [
    { nome: 'O VALE DOS RIOS', ceu: ['#5fb4ff', '#d8f1ff'], terra: '#6cc04a', terra2: '#3f8f2c', monteCor: '#8a7a66', agua: 0.32, monte: 0.18, aranhas: 0.25,
      base: 'hangar', baseNome: 'O HANGAR TAPADO', longe: '#9fc9a0' },
    { nome: 'AS MONTANHAS DAS ARANHAS', ceu: ['#7a8fd6', '#e5d8ff'], terra: '#7cab52', terra2: '#4f7a34', monteCor: '#7a6a5c', agua: 0.18, monte: 0.55, aranhas: 0.9,
      base: 'gruta', baseNome: 'A GRUTA ESCONDIDA', longe: '#a497c6' },
    { nome: 'O MAR GRANDE', ceu: ['#3fa0ff', '#cdf3ff'], terra: '#f2d38a', terra2: '#c9a85a', monteCor: '#9b8b70', agua: 0.78, monte: 0.08, aranhas: 0.3,
      base: 'cupula', baseNome: 'A CÚPULA TAPADA', longe: '#8fd0e8' },
    { nome: 'O DESERTO VERMELHO', ceu: ['#ff9f68', '#ffe6b8'], terra: '#e0884a', terra2: '#a85a2a', monteCor: '#b0603a', agua: 0.14, monte: 0.4, aranhas: 0.6,
      base: 'escondida', baseNome: 'A BASE ESCONDIDA', longe: '#e8b08a' },
    { nome: 'A BASE DO CAPITÃO FUMAÇA', ceu: ['#6c6f8f', '#d9d2e9'], terra: '#7d8b6a', terra2: '#525c45', monteCor: '#6a6470', agua: 0.25, monte: 0.3, aranhas: 0.6,
      base: 'fortaleza', baseNome: 'A FORTALEZA TAPADA', longe: '#9a96b0', chefe: true }
  ];
  function tema(z) { return ZONAS[((z % ZONAS.length) + ZONAS.length) % ZONAS.length]; }

  let tempo, falaT, stats, sa, modo, festa, zonaAtual, zonaMax, conserto;
  let nave, inimigas, amigas, fogN, fogM, teias, aranhasG, aranhasR, pilotos, parts, textos, nuvens;
  let zonas, bases, chefe, chefeFeito, dentro, camx, camk, baseY, viewW;
  let botoes, joy, held, just, toques, diamantes, salpicoT, splashSom, spawnT, escudoT;
  let grande, roda, vistaDentro, gotasVidro;
  const RODA_MAX = 1.6;     // o volante roda até quase um quarto de volta para cada lado

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.6;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.5, cor: cor || '#ffd60a' }); }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function gerador(seed) {
    let s = (seed >>> 0) || 1;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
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

  /* =====================================================================
     O MUNDO: cada zona é gerada quando a nave se aproxima
     ===================================================================== */
  function geraZona(z) {
    if (zonas[z]) return zonas[z];
    const T = tema(z), r = gerador(z * 9973 + 17);
    const n = Math.round(L / STEP) + 1;
    const h = new Float32Array(n), ag = new Uint8Array(n), arv = new Uint8Array(n);
    const padI = Math.round(n * 0.55), padA = padI - 9, padB = padI + 9;
    const x0 = z * L;
    function terra(i) { h[i] = CHAO + Math.sin(i * 0.31 + z) * 8 + Math.sin(i * 0.07) * 6; ag[i] = 0; arv[i] = r() < 0.18 ? 1 + Math.floor(r() * 3) : 0; }
    let i = 0;
    for (; i < 8; i++) terra(i);
    while (i < n) {
      if (i >= padA && i <= padB) {
        for (; i <= padB; i++) { h[i] = CHAO - 5; ag[i] = 0; arv[i] = 0; }
        continue;
      }
      const v = r();
      let tipo = v < T.agua ? 'agua' : v < T.agua + T.monte ? 'monte' : 'terra';
      let len = tipo === 'agua' ? (T.agua > 0.6 ? 26 + r() * 30 : 10 + r() * 12) : tipo === 'monte' ? 12 + r() * 12 : 10 + r() * 14;
      len = Math.round(len);
      if (i < padA) len = Math.min(len, padA - i);
      if (i + len > n - 5) len = n - 5 - i;
      if (len <= 0) { for (; i < n; i++) terra(i); break; }
      if (tipo === 'agua' && len < 5) tipo = 'terra';
      if (tipo === 'monte' && len < 8) tipo = 'terra';
      if (tipo === 'agua') {
        for (let k = 0; k < len; k++) { h[i + k] = 625; ag[i + k] = 1; arv[i + k] = 0; }
      } else if (tipo === 'monte') {
        const pico = (130 + r() * 170) * (T.monte > 0.5 ? 1 : 0.75);
        for (let k = 0; k < len; k++) {
          const t = (k + 0.5) / len;
          h[i + k] = CHAO - pico * Math.pow(Math.sin(Math.PI * t), 0.8); ag[i + k] = 0; arv[i + k] = r() < 0.1 ? 1 : 0;
        }
        // uma aranha gigante em cima da rocha
        if (z > 0 ? r() < T.aranhas : r() < 0.35) {
          const kx = i + Math.floor(len / 2);
          aranhasG.push({ zona: z, x: x0 + kx * STEP, y: h[kx] - 8, hp: 3 + Math.min(5, z), cd: 2 + r() * 2, estado: 'ma', flash: 0, fase: r() * TAU, amigaT: 0 });
        }
      } else {
        for (let k = 0; k < len; k++) terra(i + k);
        // aranhas-robô no chão
        if (len > 10 && r() < T.aranhas * (z === 0 ? 0.6 : 1)) {
          const kx = i + Math.floor(len / 2);
          aranhasR.push({ zona: z, x: x0 + kx * STEP, y: 0, vy: 0, chaoX: x0 + kx * STEP, estado: 'chao', cd: 0, dir: 1, fase: r() * TAU, amigaT: 0, salto: false });
        }
      }
      i += len;
    }
    for (; i < n; i++) terra(i);
    for (let k = n - 5; k < n; k++) terra(k);
    // suaviza o chão (as margens dos rios ficam praias)
    for (let p = 0; p < 2; p++) {
      const c2 = Float32Array.from(h);
      for (let k = 1; k < n - 1; k++) if (k < padA - 1 || k > padB + 1) h[k] = (c2[k - 1] + 2 * c2[k] + c2[k + 1]) / 4;
    }
    aranhasR.forEach(function (a) { if (a.zona === z && !a.y) a.y = chaoEm(a.x, h, x0); });
    aranhasG.forEach(function (a) { if (a.zona === z) a.y = chaoEm(a.x, h, x0) - 8; });
    const zz = { h: h, ag: ag, arv: arv, n: n, x0: x0 };
    zonas[z] = zz;
    // a coisa tapada desta zona
    bases[z] = { zona: z, x: x0 + padI * STEP, tipo: T.base, nome: T.baseNome, visitada: false, itens: null };
    return zz;
  }
  function chaoEm(x, h, x0) { const f = (x - x0) / STEP, i = Math.floor(f); return h[i] + (h[i + 1] - h[i]) * (f - i); }

  function chao(x) {
    if (x < 0) return CHAO;
    const z = Math.floor(x / L), zz = zonas[z] || geraZona(z);
    const f = (x - zz.x0) / STEP, i = Math.min(zz.n - 2, Math.floor(f));
    return zz.h[i] + (zz.h[i + 1] - zz.h[i]) * (f - i);
  }
  function eAgua(x) {
    if (x < 0) return false;
    const z = Math.floor(x / L), zz = zonas[z] || geraZona(z);
    return zz.ag[Math.round((x - zz.x0) / STEP)] === 1;
  }
  // onde uma coisa pousa: no chão ou a boiar na água
  function pouso(x) { return eAgua(x) ? AGUA_Y : chao(x); }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    tempo = 0; falaT = 0; festa = 0; zonaAtual = 0; zonaMax = 0; conserto = 0;
    modo = 'voar';
    stats = { tempo: 0, tiros: 0, estragadas: 0, amigas: 0, aranhas: 0, tesouros: 0, pecas: 0, presos: 0, bases: 0, toques: 0, teias: 0, salpicos: 0, consertos: 0, chefes: 0, estrelas: 0 };
    sa = seguro();
    zonas = {}; bases = {}; chefe = null; chefeFeito = {}; dentro = null;
    inimigas = []; amigas = []; fogN = []; fogM = []; teias = []; aranhasG = []; aranhasR = []; pilotos = []; parts = []; textos = [];
    nuvens = [];
    for (let i = 0; i < 9; i++) nuvens.push({ x: Math.random(), y: rnd(0.05, 0.5), s: rnd(0.6, 1.3), v: rnd(0.15, 0.4) });
    geraZona(0); geraZona(1);
    nave = { x: 220, y: 380, vx: 0, vy: 0, hp: DIF.MAX_HP, inv: 0, cd: 0, teia: 0, nivel: 0, escudo: false, tilt: 0, pousada: false };
    diamantes = 0; textosDentro = []; salpicoT = 0; splashSom = 0; spawnT = 4; escudoT = 0;
    camx = 0; camk = 1; baseY = 0; viewW = 1000;
    held = {}; just = {}; toques = {};
    joy = { on: false, id: null, cx: 0, cy: 0, dx: 0, dy: 0, R: 70 };
    grande = { x: 620, y: 250, vx: 0, vy: 0, t: 0, visto: false };
    roda = { a: 0, held: false, x: 0, y: 0, R: 70 };
    vistaDentro = true; gotasVidro = [];
    botoes = [];
    vista();
    camx = nave.x - viewW * 0.28;
    layout();
    ligaToques();
    banner('🚀 A NAVE DOS FOGUETÕES 🚀', 2600);
    diz('A nossa nave! Vamos voar lá fora e disparar foguetões!', true);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  // o mais alto que se voa: ao alto há mais céu, por isso pode-se subir mais
  function topoVoo() { return Math.min(TOPO, FUNDO - (baseY - sa.t - 90) / camk); }

  // a escala do mundo: deitado vê-se tudo; ao alto o chão fica um pouco acima dos botões
  function vista() {
    const W = G.W, H = G.H, deitado = W >= H;
    camk = Math.min(W / 620, H / 560);
    if (!deitado) camk = Math.min(W / 600, H / 700);
    viewW = W / camk;
    baseY = deitado ? H : H - Math.min(H * 0.16, 140);
    if (modo === 'grande') {
      if (vistaDentro) baseY = H - painelH() + 20 * camk;   // o chão e a água veem-se logo por cima do painel
      else { camk *= 0.8; viewW = W / camk; }           // de fora afasta-se para caber a nave toda
    }
  }
  // a altura do painel do cockpit da nave grande
  function painelH() { return G.W >= G.H ? G.H * 0.3 : G.H * 0.24; }

  /* =====================================================================
     TOQUES E BOTÕES
     ===================================================================== */
  let cvEl = null;
  function ptr(e) { return { x: e.clientX, y: e.clientY }; }
  function onDown(e) { if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onMove(e) { toqueMove(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onUp(e) { toqueUp(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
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
      if (dist(p.x, p.y, b.x, b.y) <= b.r * 1.2) {
        toques[id] = { tipo: 'btn', nome: b.nome };
        held[b.nome] = true; just[b.nome] = true;
        return;
      }
    }
    if (modo === 'grande') {
      // o volante: roda-se com o dedo à volta do centro
      if (dist(p.x, p.y, roda.x, roda.y) <= roda.R * 1.3) { toques[id] = { tipo: 'roda', ult: Math.atan2(p.y - roda.y, p.x - roda.x) }; roda.held = true; }
      else toques[id] = { tipo: 'tap' };
      return;
    }
    if (p.x < G.W * 0.62) {
      toques[id] = { tipo: 'joy' };
      joy.id = id; joy.on = true; joy.cx = p.x; joy.cy = p.y; joy.dx = 0; joy.dy = 0;
      return;
    }
    toques[id] = { tipo: 'tap' };
  }
  function toqueMove(id, p) {
    const tq = toques[id];
    if (tq && tq.tipo === 'roda') {
      const a = Math.atan2(p.y - roda.y, p.x - roda.x);
      let d = a - tq.ult; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      tq.ult = a; roda.a = clamp(roda.a + d, -RODA_MAX, RODA_MAX);
      return;
    }
    if (joy.id === id) {
      const dx = p.x - joy.cx, dy = p.y - joy.cy, m = Math.hypot(dx, dy), R = joy.R;
      if (m > R) { joy.dx = dx / m; joy.dy = dy / m; } else { joy.dx = dx / R; joy.dy = dy / R; }
    }
  }
  function toqueUp(id) {
    const t = toques[id];
    if (!t) return;
    if (t.tipo === 'btn') held[t.nome] = false;
    if (t.tipo === 'roda') roda.held = false;
    if (t.tipo === 'joy' && joy.id === id) { joy.id = null; joy.on = false; joy.dx = 0; joy.dy = 0; }
    delete toques[id];
  }

  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.095, 38, 58), d = R * 2.35;
    const fx = W - sa.r - 18 - R, fy = H - sa.b - 18 - R;
    const out = [];
    const ac = acaoAtual();
    if (modo === 'voar') {
      out.push({ nome: 'fogo', ic: '🚀', cor: '#e85d04', x: fx, y: fy, r: R });
      if (ac) out.push({ nome: 'acao', ic: ac.ic, cor: '#2a9d8f', pisca: true, x: deitado ? fx - d : fx, y: deitado ? fy : fy - d, r: R * 0.92 });
    } else if (modo === 'dentro') {
      if (ac) out.push({ nome: 'acao', ic: ac.ic, cor: '#2a9d8f', pisca: true, x: fx, y: fy, r: R });
    } else if (modo === 'grande') {
      const st = deitado ? [[fx, fy], [fx - d, fy], [fx, fy - d], [fx - d, fy - d], [fx - 2 * d, fy]]
                         : [[fx, fy], [fx - d, fy], [fx, fy - d], [fx - d, fy - d], [fx, fy - 2 * d]];
      [{ nome: 'fogo', ic: '🚀', cor: '#e85d04', r: R * 1.05 }, { nome: 'mais', ic: '⏩', cor: '#4361ee' }, { nome: 'acao', ic: '🚪', cor: '#2a9d8f' },
       { nome: 'vista', ic: vistaDentro ? '🎥' : '🪟', cor: '#3d405b' }, { nome: 'menos', ic: '⏪', cor: '#4361ee' }].forEach(function (b, i) {
        b.x = st[i][0]; b.y = st[i][1]; if (!b.r) b.r = R * 0.85; out.push(b);
      });
    }
    botoes = out;
    roda.R = clamp(Math.min(W, H) * 0.17, 55, 92);
    roda.x = sa.l + 22 + roda.R; roda.y = H - sa.b - 14 - roda.R;
    joy.R = clamp(Math.min(W, H) * 0.14, 55, 82);
    joy.rx = sa.l + 26 + joy.R; joy.ry = H - sa.b - 26 - joy.R;
  }

  /* o que faz o botão de ação aqui (ou nada) */
  function acaoAtual() {
    if (modo === 'voar') {
      const b = basePerto();
      if (b && conserto <= 0) return { ic: '🚪', o: 'entrar' };
      if (grandePerto() && conserto <= 0) return { ic: '🚪', o: 'grande' };
      return null;
    }
    if (modo === 'grande') return { ic: '🚪', o: 'sairGrande' };
    if (modo === 'dentro' && dentro) {
      const p = dentro.piloto;
      for (let i = 0; i < dentro.itens.length; i++) {
        const it = dentro.itens[i];
        if (it.k === 'jaula' && !it.aberta && Math.abs(p.x - it.x) < 110) return { ic: '🔓', o: 'abrir', it: it };
      }
      if (Math.abs(p.x - dentro.porta) < 90) return { ic: '🚪', o: 'sair' };
    }
    return null;
  }
  // a nave pequena está ao pé da nave grande?
  function grandePerto() { return modo === 'voar' && grande && dist(nave.x, nave.y, grande.x, grande.y) < 270; }
  // a nave que levamos toca neste ponto? (a grande é comprida, por isso conta como uma elipse)
  function tocaNave(x, y, e) {
    if (modo === 'grande') { const dx = (x - nave.x) / (135 + e), dy = (y - nave.y) / (52 + e); return dx * dx + dy * dy < 1; }
    return dist(x, y, nave.x, nave.y) < 37 + e;
  }
  // a nave está pousada (ou quase) na plataforma da coisa tapada?
  function basePerto() {
    const b = bases[Math.floor(nave.x / L)];
    if (!b) return null;
    if (Math.abs(nave.x - b.x) < 150 && nave.y > chao(b.x) - 95) return b;
    return null;
  }

  function carregou(n) {
    const I = G.input;
    const teclas = { fogo: 'fire', acao: 'campo' };
    return !!just[n] || !!(teclas[n] && I && I.just && I.just[teclas[n]]) || (n === 'acao' && I && I.just && I.just.horn);
  }
  function segura(n) {
    const I = G.input;
    if (held[n]) return true;
    if (n === 'fogo' && I && I.held) return !!I.held.fire;
    return false;
  }
  function volante() {
    if (joy.on) return { x: joy.dx, y: joy.dy };
    const I = G.input, h = (I && I.held) || {};
    let x = (h.right ? 1 : 0) - (h.left ? 1 : 0), y = (h.down ? 1 : 0) - (h.up ? 1 : 0);
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x: x, y: y };
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt; stats.tempo += dt;
    if (falaT > 0) falaT -= dt;
    vista();
    layout();
    if (modo === 'dentro') atualizaDentro(dt);
    else atualizaVoo(dt);
    atualizaParts(dt);
    just = {};
  };

  function atualizaVoo(dt) {
    // as zonas à frente e atrás existem sempre
    const zc = Math.floor(nave.x / L);
    geraZona(zc); geraZona(zc + 1);
    if (zc > zonaMax) entraZona(zc);
    else zonaAtual = Math.max(0, zc);

    const G2 = modo === 'grande';
    const v = G2 ? volanteGrande(dt) : volante();
    const lento = nave.teia > 0 ? 0.45 : 1;
    if (conserto > 0) {
      conserto -= dt;
      nave.vx += (40 - nave.vx) * Math.min(1, dt * 3);
      nave.vy = Math.sin(tempo * 3) * 20;
      if (Math.random() < dt * 12) parts.push({ x: nave.x + rnd(-40, 40), y: nave.y + rnd(-25, 20), vx: 0, vy: -40, life: 0.7, age: 0, tipo: 'faisca', cor: '#ffd60a', r: 4 });
      if (conserto <= 0) {
        nave.hp = DIF.MAX_HP; nave.inv = 2;
        banner('🔧 A NAVE ESTÁ ARRANJADA! 🔧', 2000); sfx('tada');
        diz('Os amigos arranjaram a nave! Vamos outra vez!', true);
      }
    } else {
      let alvoVx = (G2 ? 135 + v.x * 190 : DIF.V_BASE + v.x * DIF.V_MAIS) * lento;
      // perto da coisa tapada, a nave abranda sozinha se estiver baixinha (para ser fácil aterrar)
      const b = bases[zc];
      if (!G2 && b && Math.abs(nave.x - b.x) < 260 && nave.y > chao(b.x) - 140 && v.x <= 0.2) alvoVx = Math.min(alvoVx, Math.abs(nave.x - b.x) < 60 ? 0 : 60);
      nave.vx += (alvoVx - nave.vx) * Math.min(1, dt * 3);
      nave.vy += (v.y * DIF.V_VERT * (G2 ? 0.85 : 1) * lento - nave.vy) * Math.min(1, dt * (G2 ? 3 : 5));
    }
    nave.x += nave.vx * dt; nave.y += nave.vy * dt;
    if (nave.x < 120) { nave.x = 120; nave.vx = Math.max(0, nave.vx); }
    // o chefe não deixa passar enquanto não é amigo
    const longe = G2 ? 380 : 300;
    if (chefe && chefe.estado === 'mau' && nave.x > chefe.x - longe) { nave.x = chefe.x - longe; nave.vx = Math.min(nave.vx, 0); }
    const topo = topoVoo() + (G2 ? 30 : 0), fundo = pouso(nave.x) - (G2 ? (eAgua(nave.x) ? 32 : 48) : (eAgua(nave.x) ? 20 : 26));
    if (nave.y < topo) { nave.y = topo; nave.vy = 0; }
    nave.pousada = false;
    if (nave.y > fundo) { nave.y = fundo; nave.vy = Math.min(0, nave.vy); nave.pousada = !eAgua(nave.x); }
    nave.tilt += ((nave.vy / 600) - nave.tilt) * Math.min(1, dt * 6);
    if (nave.inv > 0) nave.inv -= dt;
    if (nave.teia > 0) nave.teia -= dt;
    if (nave.nivel >= 2 && !nave.escudo) { escudoT -= dt; if (escudoT <= 0) { nave.escudo = true; texto('🫧', nave.x, nave.y - 50, '#bde0fe'); } }

    // a água: rente à água há salpicos e espuma
    if (eAgua(nave.x) && nave.y > AGUA_Y - (G2 ? 80 : 55)) {
      salpicoT -= dt; splashSom -= dt;
      if (salpicoT <= 0) {
        salpicoT = 0.03;
        // a nave grande levanta salpicos muito maiores
        for (let k = 0; k < (G2 ? 6 : 2); k++) parts.push({ x: nave.x - (G2 ? rnd(30, 140) : rnd(20, 50)), y: AGUA_Y - 2, vx: rnd(-160, -40), vy: G2 ? rnd(-420, -180) : rnd(-260, -120), life: rnd(0.5, 0.9), age: 0, tipo: 'gota', cor: '#e0f7ff', r: G2 ? rnd(4, 8) : rnd(2.5, 5), g: 700 });
      }
      if (G2 && vistaDentro && Math.random() < dt * 20) gotasVidro.push({ x: Math.random(), y: Math.random() * 0.8, r: rnd(4, 11), age: 0 });
      if (splashSom <= 0) { splashSom = 1.4; sfx('splash'); stats.salpicos++; if (stats.salpicos === 1) diz('Uau! Estamos a passar rente à água!'); }
    }

    // os nossos foguetões
    if (nave.cd > 0) nave.cd -= dt;
    if (segura('fogo') && nave.cd <= 0 && conserto <= 0) { if (G2) disparaGrande(); else dispara(); }

    // a coisa tapada e a nave grande
    if (carregou('acao')) {
      const ac = acaoAtual();
      if (ac && ac.o === 'entrar') entraBase(basePerto());
      else if (ac && ac.o === 'grande') entraGrande();
      else if (ac && ac.o === 'sairGrande') saiGrande();
    }
    if (modo === 'grande' && carregou('vista')) { vistaDentro = !vistaDentro; sfx('clic'); }
    if (modo === 'grande') { grande.x = nave.x; grande.y = nave.y; grande.vx = nave.vx; grande.t += dt; }
    else seguirGrande(dt);
    gotasVidro.forEach(function (g) { g.age += dt; g.y += dt * 0.06; });
    gotasVidro = gotasVidro.filter(function (g) { return g.age < 2.2; });

    atualizaInimigas(dt);
    atualizaChefe(dt);
    atualizaAmigas(dt);
    atualizaFoguetoes(dt);
    atualizaAranhas(dt);
    atualizaPilotos(dt);
    if (festa > 0) {
      festa -= dt;
      if (Math.random() < dt * 8) fogoArtificio(camx + rnd(0.2, 0.9) * viewW, rnd(80, 300));
    }

    // a câmara segue a nave
    const alvo = nave.x - viewW * (modo === 'grande' ? (vistaDentro ? 0.1 : 0.45) : 0.28);
    camx += (alvo - camx) * Math.min(1, dt * 4);
    // limpa o que ficou muito para trás
    const atras = camx - 900;
    inimigas = inimigas.filter(function (e) { return e.x > atras || e.estado === 'amiga'; });
    aranhasG = aranhasG.filter(function (a) { return a.x > atras; });
    aranhasR = aranhasR.filter(function (a) { return a.x > atras; });
    pilotos = pilotos.filter(function (p) { return p.x > atras && p.age < 12; });
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  }

  function entraZona(z) {
    zonaAtual = z; zonaMax = z;
    const T = tema(z), volta = Math.floor(z / ZONAS.length);
    banner('🗺️ ZONA ' + (z + 1) + ': ' + T.nome + (volta > 0 ? ' ⭐'.repeat(Math.min(3, volta)) : ''), 2800);
    diz('Zona ' + (z + 1) + '! ' + T.nome.charAt(0) + T.nome.slice(1).toLowerCase() + '. Está mais difícil!', true);
    estrelas(5);
    spawnT = 3;
  }

  /* ---------- a nave grande ---------- */
  // o volante: com o dedo, ou com as setas (↑ e ↓ rodam o volante, ← e → mais devagar e mais depressa)
  function volanteGrande(dt) {
    const I = G.input, h = (I && I.held) || {};
    if (!roda.held) {
      const k = (h.down ? 1 : 0) - (h.up ? 1 : 0);
      if (k) roda.a = clamp(roda.a + k * dt * 3.2, -RODA_MAX, RODA_MAX);
      else roda.a *= Math.max(0, 1 - dt * 2.5);     // larga-se e o volante volta ao meio sozinho
    }
    const x = ((held.mais || h.right) ? 1 : 0) - ((held.menos || h.left) ? 1 : 0);
    return { x: x, y: roda.a / RODA_MAX };
  }
  // quando não vamos lá dentro, a nave grande segue-nos; se abrandarmos, vem ter connosco
  function seguirGrande(dt) {
    if (!grande) return;
    grande.t += dt;
    const vem = nave.vx < 90;
    const tx = nave.x - (vem ? 130 : 340);
    const ty = clamp(nave.y - (vem ? 120 : 185), topoVoo() + 50, pouso(tx) - 70);
    grande.vx += ((tx - grande.x) * 2 - grande.vx) * Math.min(1, dt * 2);
    grande.vy += ((ty - grande.y) * 2 - grande.vy) * Math.min(1, dt * 2);
    grande.x += grande.vx * dt; grande.y += grande.vy * dt + Math.sin(grande.t * 1.4) * 8 * dt;
    if (!grande.visto && grande.x > camx && grande.x < camx + viewW && tempo > 4) {
      grande.visto = true;
      diz('Olha a nave grande da nossa equipa! Abranda, chega-te a ela e carrega na porta para entrar!', true);
    }
  }
  function entraGrande() {
    modo = 'grande'; vistaDentro = true; roda.a = 0; stats.grande = (stats.grande || 0) + 1;
    nave.x = grande.x; nave.y = grande.y; nave.vx = Math.max(0, grande.vx); nave.vy = 0;
    sfx('door');
    banner('🚀 A NAVE GRANDE 🚀', 2400);
    diz('Entrámos na nave grande! Roda o volante para subir e descer!', true);
  }
  function saiGrande() {
    modo = 'voar';
    grande.x = nave.x; grande.y = nave.y; grande.vx = nave.vx; grande.vy = 0;
    nave.x += 30; nave.y = Math.min(nave.y + 80, pouso(nave.x) - 30); nave.inv = 1; nave.vy = 0;
    gotasVidro = [];
    sfx('door');
    diz('Saímos para a nave pequena!', true);
  }
  function disparaGrande() {
    nave.cd = 0.34;
    stats.tiros++;
    const vx = DIF.FOG_V * 0.9 + Math.max(0, nave.vx);
    const tubos = nave.nivel >= 3 ? [-26, -9, 9, 26] : [-20, 0, 20];
    tubos.forEach(function (dy, i) {
      const spread = nave.nivel >= 3 ? (i - 1.5) * 40 : 0;
      fogN.push({ x: nave.x + 165, y: nave.y + dy, vx: vx, vy: nave.vy * 0.3 + spread, age: 0, life: DIF.FOG_T, dono: 'nos', grande: true, dano: 2 });
    });
    sfx('canhao');
  }

  function dispara() {
    nave.cd = DIF.FOG_CD;
    stats.tiros++;
    const vx = DIF.FOG_V + Math.max(0, nave.vx);
    const tubos = nave.nivel >= 3 ? [-14, 0, 14] : nave.nivel >= 1 ? [-11, 11] : [8];
    tubos.forEach(function (dy, i) {
      const spread = nave.nivel >= 3 ? (i - 1) * 50 : 0;
      fogN.push({ x: nave.x + 56, y: nave.y + dy, vx: vx, vy: nave.vy * 0.3 + spread, age: 0, life: DIF.FOG_T, dono: 'nos' });
    });
    sfx('pew');
  }

  /* ---------- as naves inimigas ---------- */
  function dificuldade() {
    const z = zonaAtual;
    return {
      max: Math.min(5, 2 + Math.floor(z / 1.5)),
      rajada: Math.min(7, 2 + z),
      hp: Math.min(9, 2 + Math.floor(z * 0.7)),
      cd: Math.max(1.6, 3.4 - z * 0.25),
      vel: Math.min(230, 130 + z * 14),
      spawn: Math.max(2.2, 6 - z * 0.55)
    };
  }
  function atualizaInimigas(dt) {
    const D = dificuldade();
    const mas = inimigas.filter(function (e) { return e.estado === 'ma'; }).length;
    const lutaChefe = chefe && chefe.estado === 'mau';
    if (!lutaChefe && conserto <= 0 && nave.x > 700) {
      spawnT -= dt;
      if (spawnT <= 0 && mas < D.max) {
        spawnT = D.spawn * rnd(0.7, 1.2);
        const ex = camx + viewW + 120;
        const ey = clamp(rnd(Math.max(110, topoVoo() + 60), 380), TOPO + 20, chao(ex) - 120);
        inimigas.push({ x: ex, y: ey, vx: 0, vy: 0, hp: D.hp, hpMax: D.hp, estado: 'ma', cd: rnd(1.2, 2.2), rajada: 0, rajT: 0, flash: 0, alvoY: ey, alvoDx: rnd(330, 520), fase: rnd(0, TAU), ang: 0, t: 0, cor: Math.floor(rnd(0, 3)) });
      }
    }
    inimigas.forEach(function (e) {
      e.t += dt; if (e.flash > 0) e.flash -= dt;
      if (e.estado === 'ma') {
        // fica à frente da nave, a balançar, e vai mudando de altura
        const tx = nave.x + e.alvoDx * Math.min(1.2, viewW / 900);
        e.vx += ((tx - e.x) * 1.4 - e.vx) * Math.min(1, dt * 2);
        if (Math.random() < dt * 0.4) e.alvoY = clamp(nave.y + rnd(-160, 160), topoVoo() + 20, chao(e.x) - 90);
        e.vy += ((e.alvoY - e.y) * 1.2 - e.vy) * Math.min(1, dt * 2);
        e.x += e.vx * dt; e.y += e.vy * dt + Math.sin(e.t * 2 + e.fase) * 18 * dt;
        e.y = Math.min(e.y, chao(e.x) - 70);
        // muitos foguetões, às rajadas
        if (conserto <= 0) {
          if (e.rajada > 0) {
            e.rajT -= dt;
            if (e.rajT <= 0) { e.rajT = 0.32; e.rajada--; disparaMau(e.x - 40, e.y + 6, D.vel, 0.25); }
          } else {
            e.cd -= dt;
            if (e.cd <= 0 && e.x < camx + viewW - 20) { e.cd = D.cd * rnd(0.85, 1.3); e.rajada = D.rajada; e.rajT = 0; }
          }
        }
      } else if (e.estado === 'estragada') {
        // a fumegar, a cair devagar
        e.vy = Math.min(e.vy + 40 * dt, 75); e.vx *= (1 - dt * 0.8);
        e.x += e.vx * dt; e.y += e.vy * dt; e.ang = Math.min(0.5, e.ang + dt * 0.4);
        if (Math.random() < dt * 14) fumo(e.x + rnd(-15, 15), e.y - 12);
        const py = pouso(e.x) - 18;
        if (e.y >= py) {
          e.y = py; e.estado = 'aterrada'; e.t = 0; e.ang = 0.15;
          if (eAgua(e.x)) { splash(e.x, 1); } else { sfx('kick'); for (let k = 0; k < 8; k++) fumo(e.x + rnd(-30, 30), e.y + 10); }
        }
      } else if (e.estado === 'aterrada') {
        if (Math.random() < dt * 4) fumo(e.x, e.y - 14);
        if (eAgua(e.x)) e.y = AGUA_Y - 18 + Math.sin(e.t * 3) * 3;
        // arranjo mágico: a nave fica amiga
        if (e.t > 2.4 || e.x < camx - 200) fazAmiga(e);
      } else if (e.estado === 'casa') {
        e.x += 260 * dt; e.y -= 60 * dt;
      }
    });
    inimigas = inimigas.filter(function (e) { return e.estado !== 'fora' && !(e.estado === 'casa' && (e.y < -300 || e.x > camx + viewW + 300)); });
  }
  function disparaMau(x, y, vel, erro) {
    const dx = nave.x - x, dy = nave.y - y;
    let a = Math.atan2(dy, dx) + rnd(-erro, erro);
    // os foguetões vão sempre para a esquerda (para trás da nave inimiga)
    if (Math.cos(a) > -0.3) a = Math.PI + (dy > 0 ? -0.3 : 0.3);
    fogM.push({ x: x, y: y, vx: Math.cos(a) * vel + nave.vx * 0.55, vy: Math.sin(a) * vel, age: 0, life: 6, fumoT: 0 });
    if (Math.random() < 0.5) sfx('whoosh');
  }
  function estraga(e) {
    e.estado = 'estragada'; e.vy = 10; e.t = 0;
    stats.estragadas++;
    sfx('poof'); G.shake = Math.max(G.shake || 0, 0.25);
    for (let k = 0; k < 12; k++) parts.push({ x: e.x, y: e.y, vx: rnd(-160, 160), vy: rnd(-160, 60), life: rnd(0.4, 0.8), age: 0, tipo: 'faisca', cor: k % 2 ? '#ffd60a' : '#ff8c42', r: rnd(3, 6) });
    texto('ESTRAGADA!', e.x, e.y - 50, '#ffb703');
    // o piloto salta de paraquedas a acenar
    pilotos.push({ x: e.x, y: e.y - 20, vx: rnd(-20, 20), vy: -120, aberto: false, age: 0, chao: false, cor: '#6b5b95' });
    if (stats.estragadas === 1) diz('Boa! A nave ficou estragada! O piloto saltou de paraquedas!', true);
    else if (Math.random() < 0.4) diz(['Estragada!', 'Lá vai o paraquedas!', 'Mais uma!'][Math.floor(Math.random() * 3)]);
    estrelas(1);
  }
  function fazAmiga(e) {
    stats.amigas++;
    sfx('magia');
    for (let k = 0; k < 10; k++) parts.push({ x: e.x + rnd(-30, 30), y: e.y + rnd(-20, 10), vx: rnd(-40, 40), vy: rnd(-120, -40), life: 1, age: 0, tipo: 'estrela', cor: '#ffd60a', r: 6 });
    texto('AMIGA! 💚', e.x, e.y - 40, '#8ac926');
    // o piloto volta para dentro dela
    pilotos.forEach(function (p) { if (Math.abs(p.x - e.x) < 220 && p.chao) p.age = 99; });
    if (amigas.length < DIF.ESCOLTA_MAX) {
      amigas.push({ x: e.x, y: e.y, vx: 0, vy: 0, cd: rnd(1, 2), cor: e.cor, slot: amigas.length, t: 0 });
      e.estado = 'fora';
      if (stats.amigas === 1) diz('A nave estragada foi arranjada! Agora é nossa amiga e vem connosco!', true);
    } else {
      e.estado = 'casa';
    }
    estrelas(1);
  }

  /* ---------- o grande Capitão Fumaça ---------- */
  function atualizaChefe(dt) {
    const z = zonaAtual, T = tema(z);
    if (T.chefe && !chefe && !chefeFeito[z]) {
      const cx = z * L + L * 0.82;
      if (nave.x > cx - viewW * 0.9) {
        chefe = { x: cx + viewW * 0.7, y: 230, vx: 0, vy: 0, hp: 40 + z * 3, hpMax: 40 + z * 3, estado: 'mau', cd: 2.5, fase: 0, t: 0, flash: 0, ang: 0, alvoX: cx, zona: z };
        banner('💨 O CAPITÃO FUMAÇA! 💨', 2600);
        diz('Cuidado! É o grande Capitão Fumaça, com tantos foguetões!', true);
        sfx('sirene');
      }
    }
    if (!chefe) return;
    const c = chefe; c.t += dt; if (c.flash > 0) c.flash -= dt;
    if (c.estado === 'mau') {
      c.x += (c.alvoX - c.x) * Math.min(1, dt * 0.8);
      c.y = 230 + Math.sin(c.t * 0.9) * 90;
      c.cd -= dt;
      if (c.cd <= 0 && conserto <= 0) {
        c.cd = Math.max(1.6, 2.6 - z * 0.05);
        const n = Math.min(9, 5 + Math.floor(z / 5));
        const base = Math.atan2(nave.y - c.y, nave.x - c.x);
        for (let k = 0; k < n; k++) {
          const a = base + (k - (n - 1) / 2) * 0.17;
          fogM.push({ x: c.x - 90, y: c.y + 10, vx: Math.cos(a) * 125, vy: Math.sin(a) * 125, age: 0, life: 7, fumoT: 0, grande: true });
        }
        sfx('canhao');
      }
      if (Math.random() < dt * 3) fumo(c.x + 90, c.y - 30);
    } else if (c.estado === 'estragada') {
      c.vy = Math.min(c.vy + 30 * dt, 60); c.y += c.vy * dt; c.ang = Math.min(0.25, c.ang + dt * 0.2);
      if (Math.random() < dt * 25) fumo(c.x + rnd(-80, 80), c.y - 30);
      const py = pouso(c.x) - 50;
      if (c.y >= py) {
        c.y = py; c.estado = 'aterrada'; c.t = 0; G.shake = 0.6; sfx('smash');
        for (let k = 0; k < 20; k++) fumo(c.x + rnd(-120, 120), c.y + 30);
      }
    } else if (c.estado === 'aterrada') {
      if (Math.random() < dt * 5) fumo(c.x + rnd(-60, 60), c.y - 30);
      if (c.t > 3) {
        c.estado = 'amigo'; c.t = 0;
        chefeFeito[c.zona] = true; stats.chefes++;
        festa = 6; sfx('tada');
        banner('🎉 O CAPITÃO FUMAÇA É NOSSO AMIGO! 🎉', 3500);
        diz('Desculpa! Agora sou vosso amigo! Ganhámos a zona do Capitão Fumaça!', true);
        pilotos.forEach(function (p) { if (p.capitao) p.age = 99; });
        estrelas(30);
      }
    } else if (c.estado === 'amigo') {
      if (c.t > 8 && c.x < camx - 400) chefe = null;
    }
  }

  /* ---------- as naves amigas (a escolta) ---------- */
  function atualizaAmigas(dt) {
    amigas.forEach(function (a, i) {
      a.t += dt;
      const tx = nave.x - 135 - (i % 2) * 50 - Math.floor(i / 2) * 80 - (modo === 'grande' ? 150 : 0);
      const ty = clamp(nave.y + (i === 0 ? -95 : i === 1 ? 95 : -185), topoVoo(), chao(tx) - 50);
      a.vx += ((tx - a.x) * 3 - a.vx) * Math.min(1, dt * 3);
      a.vy += ((ty - a.y) * 3 - a.vy) * Math.min(1, dt * 3);
      a.x += a.vx * dt; a.y += a.vy * dt + Math.sin(a.t * 2.5 + i) * 10 * dt;
      // também disparam foguetões contra as naves más
      a.cd -= dt;
      if (a.cd <= 0) {
        const alvo = maisPerto(a.x, a.y);
        if (alvo && alvo.x > a.x && alvo.x < camx + viewW) {
          a.cd = rnd(1.8, 2.8);
          const ang = Math.atan2(alvo.y - a.y, alvo.x - a.x);
          fogN.push({ x: a.x + 30, y: a.y, vx: Math.cos(ang) * 520 + Math.max(0, nave.vx), vy: Math.sin(ang) * 520, age: 0, life: 1.6, dono: 'amiga' });
        } else a.cd = 0.6;
      }
    });
  }
  function maisPerto(x, y) {
    let m = null, md = 1e9;
    inimigas.forEach(function (e) { if (e.estado === 'ma') { const d = dist(x, y, e.x, e.y); if (d < md) { md = d; m = e; } } });
    if (chefe && chefe.estado === 'mau') { const d = dist(x, y, chefe.x, chefe.y); if (d < md) { m = chefe; } }
    return m;
  }

  /* ---------- foguetões no ar ---------- */
  function atualizaFoguetoes(dt) {
    fogN.forEach(function (f) {
      f.age += dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (Math.random() < dt * 30) parts.push({ x: f.x - 14, y: f.y, vx: rnd(-30, 0), vy: rnd(-10, 10), life: 0.3, age: 0, tipo: 'fumo', cor: 'rgba(255,255,255,0.7)', r: 4 });
      if (f.y > pouso(f.x) - 4) { f.age = 99; if (eAgua(f.x)) splash(f.x, 0.4); else puff(f.x, f.y); }
      // nos maus
      inimigas.forEach(function (e) {
        if (f.age < 99 && e.estado === 'ma' && dist(f.x, f.y, e.x, e.y) < (f.grande ? 74 : 62)) {
          f.age = 99; e.hp -= (f.dano || 1); e.flash = 0.15; puff(f.x, f.y); sfx('pop');
          if (e.hp <= 0) estraga(e);
        }
      });
      if (f.age < 99 && chefe && chefe.estado === 'mau' && Math.abs(f.x - chefe.x) < 160 && Math.abs(f.y - chefe.y) < (f.grande ? 100 : 82)) {
        f.age = 99; chefe.hp -= (f.dano || 1); chefe.flash = 0.12; puff(f.x, f.y); sfx('pop');
        if (chefe.hp <= 0) {
          chefe.estado = 'estragada'; chefe.vy = 0; stats.estragadas++;
          G.shake = 0.7; sfx('trovao');
          texto('ESTRAGADA!', chefe.x, chefe.y - 125, '#ffb703');
          pilotos.push({ x: chefe.x, y: chefe.y - 50, vx: -30, vy: -160, aberto: false, age: 0, chao: false, cor: '#3d405b', capitao: true });
          diz('O navio do Capitão Fumaça ficou estragado!', true);
        }
      }
      // nos foguetões deles (rebentam no ar)
      fogM.forEach(function (m) {
        if (f.age < 99 && m.age < 99 && dist(f.x, f.y, m.x, m.y) < (m.grande ? 26 : 20)) { f.age = 99; m.age = 99; puff(m.x, m.y); texto('💥', m.x, m.y - 10, '#fff'); }
      });
      // nas teias
      teias.forEach(function (t) { if (f.age < 99 && t.age < 99 && dist(f.x, f.y, t.x, t.y) < 22) { f.age = 99; t.age = 99; puff(t.x, t.y); } });
      // nas aranhas
      aranhasG.forEach(function (a) {
        if (f.age < 99 && a.estado === 'ma' && dist(f.x, f.y, a.x, a.y - 36) < 50) {
          f.age = 99; a.hp--; a.flash = 0.15; puff(f.x, f.y); sfx('pop');
          if (a.hp <= 0) aranhaAmiga(a, true);
        }
      });
      aranhasR.forEach(function (a) {
        if (f.age < 99 && a.estado !== 'amiga' && dist(f.x, f.y, a.x, a.y - 12) < 30) {
          f.age = 99; puff(f.x, f.y); aranhaAmiga(a, false);
        }
      });
    });
    fogN = fogN.filter(function (f) { return f.age < f.life; });

    fogM.forEach(function (m) {
      m.age += dt; m.x += m.vx * dt; m.y += m.vy * dt;
      m.fumoT -= dt;
      if (m.fumoT <= 0) { m.fumoT = 0.05; parts.push({ x: m.x + 12, y: m.y, vx: rnd(0, 20), vy: rnd(-15, 5), life: 0.7, age: 0, tipo: 'fumo', cor: 'rgba(120,120,130,0.5)', r: 5 }); }
      if (m.y > pouso(m.x) - 4) { m.age = 99; if (eAgua(m.x)) splash(m.x, 0.4); else puff(m.x, m.y); }
      if (m.age < 99 && tocaNave(m.x, m.y, m.grande ? 6 : 0)) { m.age = 99; puff(m.x, m.y); dano('foguetao'); }
    });
    fogM = fogM.filter(function (m) { return m.age < m.life && m.x > camx - 200; });

    teias.forEach(function (t) {
      t.age += dt; t.vy += 140 * dt; t.x += t.vx * dt; t.y += t.vy * dt;
      if (t.age < 99 && tocaNave(t.x, t.y, 6)) {
        t.age = 99;
        if (nave.escudo) { nave.escudo = false; escudoT = DIF.ESCUDO_CD; puff(t.x, t.y); sfx('ping'); }
        else { nave.teia = DIF.TEIA_T; stats.teias++; sfx('teia'); texto('PRESOS NA TEIA!', nave.x, nave.y - 50, '#ffffff'); diz('Ai! Ficámos presos na teia! Estamos lentos!'); }
      }
      if (t.y > pouso(t.x)) t.age = 99;
    });
    teias = teias.filter(function (t) { return t.age < 6; });
  }

  function dano(porque) {
    if (nave.inv > 0 || conserto > 0) return;
    if (nave.escudo) {
      nave.escudo = false; escudoT = DIF.ESCUDO_CD; nave.inv = 0.8;
      sfx('ping'); texto('🫧 ESCUDO!', nave.x, nave.y - 50, '#bde0fe');
      return;
    }
    nave.hp--; nave.inv = DIF.INV; stats.toques++;
    G.shake = Math.max(G.shake || 0, 0.35);
    sfx('ouch');
    texto('-❤️', nave.x, nave.y - 50, '#ff5d8f');
    if (nave.hp <= 0) {
      nave.hp = 0; conserto = DIF.CONSERTO_T; stats.consertos++;
      // os foguetões que estavam no ar desaparecem: ninguém dispara enquanto se arranja a nave
      fogM.forEach(function (m) { puff(m.x, m.y); }); fogM = []; teias = [];
      banner('🔧 A ARRANJAR A NAVE... 🔧', 2400);
      diz('Os amigos vão arranjar a nave! Espera um bocadinho.', true);
    } else if (porque === 'aranha') diz('Uma aranha-robô saltou para a nave!');
    else if (Math.random() < 0.35) diz(['Ai! Desvia dos foguetões!', 'Cuidado com os foguetões!', 'Ui! Foi por pouco!'][Math.floor(Math.random() * 3)]);
  }

  /* ---------- as aranhas ---------- */
  function atualizaAranhas(dt) {
    aranhasG.forEach(function (a) {
      if (a.flash > 0) a.flash -= dt;
      if (a.estado === 'amiga') { a.amigaT += dt; return; }
      const dx = a.x - nave.x;
      if (dx < 650 && dx > -250 && conserto <= 0 && a.x < camx + viewW) {
        a.cd -= dt;
        if (a.cd <= 0) {
          a.cd = Math.max(1.8, 3.6 - zonaAtual * 0.2) * rnd(0.85, 1.2);
          // uma bola de teia em arco, a apontar para onde a nave vai estar
          const tVoo = 1.1;
          const tx = nave.x + nave.vx * tVoo, ty = nave.y;
          const vx = (tx - a.x) / tVoo, vy = (ty - (a.y - 50) - 0.5 * 140 * tVoo * tVoo) / tVoo;
          teias.push({ x: a.x, y: a.y - 50, vx: vx, vy: vy, age: 0 });
          sfx('teia');
        }
      }
    });
    aranhasR.forEach(function (a) {
      if (a.estado === 'amiga') {
        a.amigaT += dt;
        if (a.salto) { a.vy += 900 * dt; a.y += a.vy * dt; const gy = chao(a.x); if (a.y >= gy) { a.y = gy; a.salto = false; a.vy = 0; } }
        return;
      }
      const gy = chao(a.x);
      if (a.estado === 'chao') {
        a.fase += dt * 5;
        a.x += a.dir * 30 * dt;
        if (Math.abs(a.x - a.chaoX) > 70) a.dir *= -1;
        a.y = gy;
        a.cd -= dt;
        const dx = a.x - nave.x;
        if (a.cd <= 0 && dx > -40 && dx < 260 && nave.y > gy - 330 && conserto <= 0) {
          // salta para a nave
          const tVoo = 0.75, tx = nave.x + nave.vx * tVoo;
          a.vx = (tx - a.x) / tVoo; a.vy = (nave.y - gy - 0.5 * 900 * tVoo * tVoo) / tVoo;
          a.vy = Math.max(a.vy, -900);
          a.estado = 'salto'; a.cd = 2.5; sfx('hop');
        }
      } else if (a.estado === 'salto') {
        a.vy += 900 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.fase += dt * 12;
        if (tocaNave(a.x, a.y - 12, 6)) {
          dano('aranha'); a.vx = -a.vx * 0.3 - 60; a.vy = -150; sfx('boing');
        }
        const g2 = chao(a.x);
        if (a.vy > 0 && a.y >= g2) {
          if (eAgua(a.x)) { a.x = a.chaoX; a.y = chao(a.chaoX); splash(a.x, 0.3); }
          a.y = chao(a.x); a.estado = 'chao'; a.vx = 0; a.vy = 0; a.chaoX = a.x;
        }
      }
    });
  }
  function aranhaAmiga(a, gigante) {
    a.estado = 'amiga'; a.amigaT = 0;
    stats.aranhas++;
    sfx('magia');
    texto(gigante ? 'ARANHA AMIGA! 🎀' : 'ROBÔ AMIGO! 💚', a.x, a.y - (gigante ? 110 : 50), '#c77dff');
    for (let k = 0; k < 8; k++) parts.push({ x: a.x + rnd(-20, 20), y: a.y - 20, vx: rnd(-60, 60), vy: rnd(-140, -40), life: 0.9, age: 0, tipo: 'estrela', cor: '#ffd60a', r: 5 });
    if (gigante) {
      // a aranha amiga dá-nos um coração
      if (nave.hp < DIF.MAX_HP && conserto <= 0) { nave.hp++; texto('+❤️', nave.x, nave.y - 60, '#ff5d8f'); sfx('heart'); }
      diz('A aranha gigante ficou nossa amiga! Deu-nos um coração!', stats.aranhas === 1);
      estrelas(3);
    } else {
      if (a.estado === 'amiga' && a.y < chao(a.x) - 2) { a.salto = true; a.vy = 0; }
      if (stats.aranhas === 1) diz('A aranha-robô ficou amiga! Está a dançar!', true);
      estrelas(1);
    }
  }

  /* ---------- os pilotos de paraquedas ---------- */
  function atualizaPilotos(dt) {
    pilotos.forEach(function (p) {
      p.age += dt;
      if (p.chao) { if (eAgua(p.x)) p.y = AGUA_Y - 4 + Math.sin(p.age * 3) * 2; return; }
      if (!p.aberto) { p.vy += 400 * dt; if (p.vy > 0) { p.aberto = true; sfx('pop'); } }
      else { p.vy += (45 - p.vy) * Math.min(1, dt * 3); p.vx += (Math.sin(p.age * 1.5) * 25 - p.vx) * Math.min(1, dt); }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const gy = pouso(p.x) - 4;
      if (p.y >= gy) { p.y = gy; p.chao = true; if (eAgua(p.x)) splash(p.x, 0.3); }
    });
  }

  /* ---------- partículas ---------- */
  function fumo(x, y) { parts.push({ x: x, y: y, vx: rnd(-15, 15), vy: rnd(-50, -25), life: rnd(1, 1.6), age: 0, tipo: 'fumo', cor: 'rgba(90,90,100,0.45)', r: rnd(7, 12) }); }
  function puff(x, y) { for (let k = 0; k < 6; k++) parts.push({ x: x, y: y, vx: rnd(-90, 90), vy: rnd(-90, 60), life: 0.4, age: 0, tipo: 'faisca', cor: k % 2 ? '#ffd166' : '#ff9f1c', r: rnd(3, 5) }); }
  function splash(x, k) {
    for (let i = 0; i < 14 * k + 4; i++) parts.push({ x: x + rnd(-20, 20), y: AGUA_Y - 2, vx: rnd(-120, 120), vy: rnd(-320, -120), life: rnd(0.5, 0.9), age: 0, tipo: 'gota', cor: '#e0f7ff', r: rnd(2.5, 5), g: 700 });
    sfx('splash');
  }
  function fogoArtificio(x, y) {
    const cores = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#c77dff'], cor = cores[Math.floor(Math.random() * cores.length)];
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; parts.push({ x: x, y: y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 1, age: 0, tipo: 'faisca', cor: cor, r: 4, g: 120 }); }
    if (Math.random() < 0.3) sfx('pop');
  }
  function atualizaParts(dt) {
    parts.forEach(function (p) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; });
    parts = parts.filter(function (p) { return p.age < p.life; });
    if (parts.length > 500) parts.splice(0, parts.length - 500);
    textos.forEach(function (t) { t.age += dt; t.y -= 30 * dt; });
    textos = textos.filter(function (t) { return t.age < t.life; });
  }

  /* =====================================================================
     A COISA TAPADA: lá dentro, a pé
     ===================================================================== */
  const PRESOS = {
    hangar: { nome: 'o piloto Tomé', tipo: 'piloto' },
    gruta: { nome: 'a aranha bebé', tipo: 'aranhinha' },
    cupula: { nome: 'o robô Parafuso', tipo: 'robo' },
    escondida: { nome: 'a pilota Rita', tipo: 'piloto' },
    fortaleza: { nome: 'o passarinho Piu', tipo: 'passaro' }
  };
  function entraBase(b) {
    if (!b) return;
    if (!b.itens) {
      const r = gerador(b.zona * 331 + 5), its = [];
      const tes = ['💎', '💰', '👑', '🪙', '💍', '🏆'];
      for (let k = 0; k < 5; k++) its.push({ k: 'tesouro', x: 330 + k * 230 + r() * 60, alto: r() < 0.4, ic: tes[Math.floor(r() * tes.length)], tido: false });
      its.push({ k: nave.nivel < 3 ? 'peca' : 'tesouro', x: 1250, alto: false, ic: '💎', tido: false });
      its.push({ k: 'jaula', x: 1520, aberta: false, quem: PRESOS[b.tipo] || PRESOS.hangar, saltoT: 0 });
      b.itens = its;
    }
    if (!b.visitada) { b.visitada = true; stats.bases++; }
    modo = 'dentro';
    dentro = { base: b, w: 1700, porta: 110, itens: b.itens, piloto: { x: 150, vx: 0, dir: 1, anda: 0 }, cam: 0, t: 0 };
    nave.vx = 0; nave.vy = 0; nave.y = chao(b.x) - 26; nave.x = b.x;
    sfx('door');
    banner('🚪 ' + b.nome, 2200);
    diz('Entrámos ' + (b.nome.indexOf('A ') === 0 ? 'na ' : 'no ') + b.nome.slice(2).toLowerCase() + '! O piloto sai a pé. Procura tesouros!', true);
  }
  function atualizaDentro(dt) {
    const d = dentro, p = d.piloto;
    d.t += dt;
    const v = volante();
    p.vx += (v.x * 230 - p.vx) * Math.min(1, dt * 8);
    p.x = clamp(p.x + p.vx * dt, 60, d.w - 60);
    if (Math.abs(p.vx) > 10) { p.dir = p.vx > 0 ? 1 : -1; p.anda += dt * 10; }
    // apanhar tesouros e a peça
    d.itens.forEach(function (it) {
      if (it.k === 'jaula') { if (it.aberta) it.saltoT += dt; return; }
      if (!it.tido && Math.abs(p.x - it.x) < 45) {
        it.tido = true;
        if (it.k === 'tesouro') {
          diamantes++; stats.tesouros++; sfx('star'); estrelas(2);
          textosDentro.push({ t: it.ic + ' +2⭐', x: it.x, age: 0 });
          if (stats.tesouros === 1) diz('Um tesouro!');
        } else {
          nave.nivel = Math.min(3, nave.nivel + 1); stats.pecas++;
          if (nave.nivel >= 2) { nave.escudo = true; escudoT = 0; }
          sfx('suit'); estrelas(5);
          textosDentro.push({ t: '🔧 ' + NIVEIS[nave.nivel], x: it.x, age: 0 });
          banner('🔧 PEÇA NOVA: ' + NIVEIS[nave.nivel] + '!', 2600);
          diz('Uma peça para a nave! Agora temos ' + NIVEIS[nave.nivel].toLowerCase() + '!', true);
        }
      }
    });
    textosDentro.forEach(function (t) { t.age += dt; });
    textosDentro = textosDentro.filter(function (t) { return t.age < 1.6; });
    if (carregou('acao')) {
      const ac = acaoAtual();
      if (ac && ac.o === 'abrir') abreJaula(ac.it);
      else if (ac && ac.o === 'sair') saiBase();
    }
    d.cam += ((p.x - G.W / kDentro() * 0.45) - d.cam) * Math.min(1, dt * 5);
    d.cam = clamp(d.cam, 0, Math.max(0, d.w - G.W / kDentro()));
  }
  let textosDentro = [];
  function abreJaula(it) {
    it.aberta = true; it.saltoT = 0; stats.presos++;
    sfx('tada'); estrelas(5);
    textosDentro.push({ t: 'OBRIGADO! 💚', x: it.x, age: 0 });
    diz('Libertámos ' + it.quem.nome + '! Obrigado! Agora vem connosco na nave dele!', true);
    // vem connosco: mais uma nave amiga (ou, se a escolta está cheia, um coração)
    if (amigas.length < DIF.ESCOLTA_MAX) amigas.push({ x: nave.x - 120, y: nave.y - 80, vx: 0, vy: 0, cd: 1, cor: 3, slot: amigas.length, t: 0 });
    else if (nave.hp < DIF.MAX_HP) nave.hp++;
  }
  function saiBase() {
    modo = 'voar';
    sfx('door');
    nave.y = chao(nave.x) - 60; nave.inv = 1.2;
    const falta = dentro.itens.filter(function (it) { return (it.k !== 'jaula' && !it.tido) || (it.k === 'jaula' && !it.aberta); }).length;
    diz(falta ? 'De volta à nave! Ficaram coisas lá dentro.' : 'De volta à nave! Vamos!', true);
    dentro = null;
  }
  // ao alto vê-se menos de lado, mas tudo maior (senão ficava pequenino no meio do ecrã)
  function kDentro() { return G.W >= G.H ? Math.min(G.W / 560, G.H / 430) : Math.min(G.H * 0.62 / 430, G.W / 330); }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    if (G.real) G.real.segue(camx * camk, 0);      // as texturas do chão andam com o mundo
    if (modo === 'dentro' && dentro) { desenhaDentro(c, t); desenhaHUD(c, t); desenhaBotoes(c, t); desenhaJoy(c); return; }
    const W = G.W, H = G.H, T = tema(Math.max(0, Math.floor(nave.x / L)));
    // o céu
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // o sol e as nuvens
    circ(c, W * 0.8, H * 0.18, Math.min(W, H) * 0.07, 'rgba(255,240,170,0.9)');
    nuvens.forEach(function (n) {
      const x = ((n.x * (W + 300) - camx * camk * n.v * 0.3) % (W + 300) + W + 300) % (W + 300) - 150;
      nuvem(c, x, n.y * H * 0.7, 26 * n.s * Math.max(0.8, camk));
    });
    // montanhas lá longe
    c.fillStyle = T.longe;
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) {
      const wx = (x / camk + camx * 0.35);
      const y = baseY - (140 + Math.sin(wx * 0.004) * 60 + Math.sin(wx * 0.011) * 30) * camk;
      c.lineTo(x, y);
    }
    c.lineTo(W, H); c.closePath(); c.fill();

    c.save();
    c.translate(-camx * camk, baseY - FUNDO * camk);
    c.scale(camk, camk);
    desenhaChao(c, t, T);
    desenhaBases(c, t);
    aranhasG.forEach(function (a) { aranhaGigante(c, a, t); });
    aranhasR.forEach(function (a) { aranhaRobo(c, a, t); });
    pilotos.forEach(function (p) { piloto(c, p, t); });
    inimigas.forEach(function (e) { if (e.estado !== 'fora') naveMa(c, e, t); });
    if (chefe) naveChefe(c, chefe, t);
    teias.forEach(function (w) { bolaTeia(c, w.x, w.y, t); });
    fogM.forEach(function (m) { foguetao(c, m.x, m.y, Math.atan2(m.vy, m.vx - nave.vx * 0.9), true, m.grande, t); });   // virados para onde vão no ecrã
    fogN.forEach(function (f) { foguetao(c, f.x, f.y, Math.atan2(f.vy, f.vx), false, f.grande, t); });
    amigas.forEach(function (a) { naveAmiga(c, a, t); });
    const cockpit = modo === 'grande' && vistaDentro;
    if (!cockpit) naveGrande(c, t);
    if (modo !== 'grande') desenhaNossa(c, t);
    parts.forEach(function (p) { particula(c, p); });
    textos.forEach(function (tx) {
      c.globalAlpha = Math.max(0, 1 - tx.age / tx.life);
      c.font = 'bold 24px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.5)'; c.strokeText(tx.t, tx.x, tx.y);
      c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, tx.y);
      c.globalAlpha = 1;
    });
    c.restore();

    // ao alto, por baixo do mundo continua o chão (onde ficam os botões)
    if (baseY < H) {
      c.fillStyle = eAgua(nave.x) ? '#1d6fa5' : T.terra2;
      c.fillRect(0, baseY - 1, W, H - baseY + 1);
    }
    if (cockpit) desenhaCockpit(c, t);
    desenhaHUD(c, t);
    desenhaBotoes(c, t);
    if (modo === 'grande') desenhaRoda(c, t); else desenhaJoy(c);
  };

  /* ---------- a nave grande, vista de fora ---------- */
  function naveGrande(c, t) {
    if (!grande) return;
    const G2 = modo === 'grande';
    if (!G2 && (grande.x < camx - 300 || grande.x > camx + viewW + 300)) return;
    c.save(); c.translate(grande.x, grande.y);
    c.rotate(G2 ? clamp(nave.tilt, -0.25, 0.25) : Math.sin(grande.t * 1.5) * 0.03);
    if (G2 && nave.inv > 0 && conserto <= 0 && Math.floor(t * 12) % 2 === 0) c.globalAlpha = 0.45;
    c.scale(3.4, 3.4);
    chama(c, t, G2 && nave.vx > 220 ? 1 : 0);
    corpoNave(c, '#ff8c2a', '#14b8a6');
    // as janelinhas redondas ao longo do corpo
    for (let i = -3; i <= 1; i++) { circ(c, i * 9, -3, 3.4, '#ffffff'); circ(c, i * 9, -3, 2.5, '#bde8ff'); }
    // a bolha da frente, com o piloto lá dentro (quando vamos nós)
    c.fillStyle = 'rgba(189,232,255,0.92)'; c.beginPath(); c.ellipse(26, -11, 15, 10, 0, Math.PI, 0); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.stroke();
    if (G2) {
      circ(c, 28, -12, 5, '#f2c6a0');
      c.fillStyle = '#e85d04'; c.beginPath(); c.arc(28, -13.5, 5.6, Math.PI, 0); c.fill();
      circ(c, 30, -12, 1, '#2b2d42');
    }
    // o letreiro da nossa equipa
    c.fillStyle = '#ffffff'; c.font = 'bold 6px sans-serif'; c.textAlign = 'center'; c.fillText('🧡 EQUIPA', -14, 13);
    if (G2 && nave.teia > 0) {
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 0.8;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 50, Math.sin(a) * 22); c.stroke(); }
    }
    c.restore();
    c.globalAlpha = 1;
    if (G2 && nave.escudo) {
      c.strokeStyle = 'rgba(160,220,255,' + (0.6 + Math.sin(t * 5) * 0.2) + ')'; c.lineWidth = 4;
      c.fillStyle = 'rgba(190,230,255,0.15)';
      c.beginPath(); c.ellipse(grande.x, grande.y - 6, 225, 104, 0, 0, TAU); c.fill(); c.stroke();
    }
    if (G2 && conserto > 0) { c.font = '40px sans-serif'; c.textAlign = 'center'; c.fillText('🔧', grande.x + Math.sin(t * 8) * 30, grande.y - 105); }
    // quando a nave pequena está perto, mostra a porta
    if (!G2 && modo === 'voar' && dist(nave.x, nave.y, grande.x, grande.y) < 440) {
      const bob = Math.sin(t * 5) * 6, perto = grandePerto();
      c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.5)';
      const txt = perto ? '🚪 ENTRAR' : '⬅ NAVE GRANDE';
      c.strokeText(txt, grande.x, grande.y - 100 + bob); c.fillStyle = perto ? '#ffd60a' : '#ffffff'; c.fillText(txt, grande.x, grande.y - 100 + bob);
    }
  }

  /* ---------- o cockpit da nave grande: a janela grande, o painel e o radar ---------- */
  function caminhoRR(c, x, y, w, h, r) {
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function desenhaCockpit(c, t) {
    const W = G.W, H = G.H, ph = painelH();
    const wl = sa.l + 8, wr = W - sa.r - 8, wt = 6, wb = H - ph + 8;
    // o vidro: um reflexo, gotas de água e a teia
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.beginPath(); c.moveTo(wl + (wr - wl) * 0.55, wt); c.lineTo(wl + (wr - wl) * 0.7, wt); c.lineTo(wl + (wr - wl) * 0.45, wb); c.lineTo(wl + (wr - wl) * 0.3, wb); c.closePath(); c.fill();
    gotasVidro.forEach(function (g) {
      const gx = wl + g.x * (wr - wl), gy = wt + g.y * (wb - wt);
      c.globalAlpha = Math.max(0, 1 - g.age / 2.2) * 0.8;
      circ(c, gx, gy, g.r, 'rgba(220,245,255,0.55)'); circ(c, gx - g.r * 0.3, gy - g.r * 0.3, g.r * 0.3, '#ffffff');
      c.globalAlpha = 1;
    });
    if (nave.teia > 0) {
      const cx = (wl + wr) / 2, cy = wt + (wb - wt) * 0.45, Rr = Math.min(wr - wl, wb - wt) * 0.6;
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2;
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr); c.stroke(); }
      for (let r = Rr * 0.2; r < Rr; r += Rr * 0.2) { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); }
    }
    // a moldura da janela (laranja escuro), com um buraco para ver lá fora
    c.fillStyle = nave.inv > 0 && conserto <= 0 && Math.floor(t * 10) % 2 === 0 ? '#c2410c' : '#9a3412';
    c.beginPath(); c.rect(0, 0, W, H); caminhoRR(c, wl, wt, wr - wl, wb - wt, 30); c.fill('evenodd');
    c.strokeStyle = '#fdba74'; c.lineWidth = 3; c.beginPath(); caminhoRR(c, wl, wt, wr - wl, wb - wt, 30); c.stroke();
    // rebites
    c.fillStyle = '#fed7aa';
    for (let x = wl + 30; x < wr - 20; x += 70) circ(c, x, wt - 2.5, 2, '#fed7aa');
    // o painel
    const gp = c.createLinearGradient(0, wb - 20, 0, H);
    gp.addColorStop(0, '#ea580c'); gp.addColorStop(1, '#7c2d12');
    c.fillStyle = gp;
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, wb + 6); c.quadraticCurveTo(W / 2, wb - 26, W, wb + 6); c.lineTo(W, H); c.closePath(); c.fill();
    c.strokeStyle = '#fdba74'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, wb + 6); c.quadraticCurveTo(W / 2, wb - 26, W, wb + 6); c.stroke();
    // luzinhas a piscar
    for (let i = 0; i < 9; i++) { const x = W * (0.1 + i * 0.1), y = wb + 6 - 32 * (1 - Math.pow((x - W / 2) / (W / 2), 2)) * 0.5 + 12; circ(c, x, y, 4, ['#ffd60a', '#8ac926', '#4cc9f0'][(i + Math.floor(t * 3)) % 3]); }
    // o radar, entre o volante e os botões
    let menorX = W;
    botoes.forEach(function (b) { if (b.y > wb - 10) menorX = Math.min(menorX, b.x - b.r); });
    const ex = roda.x + roda.R * 1.15, livre = menorX - ex;
    if (livre > 70) {
      const rr2 = Math.min(livre * 0.42, ph * 0.36, 60), rx = ex + livre / 2, ry = H - sa.b - ph * 0.45;
      circ(c, rx, ry, rr2 + 4, '#2b2d42'); circ(c, rx, ry, rr2, '#0b3d2e');
      c.strokeStyle = 'rgba(82,210,115,0.5)'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(rx, ry, rr2 * 0.5, 0, TAU); c.moveTo(rx - rr2, ry); c.lineTo(rx + rr2, ry); c.moveTo(rx, ry - rr2); c.lineTo(rx, ry + rr2); c.stroke();
      const sw = t * 2.5;
      c.strokeStyle = 'rgba(82,210,115,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(sw) * rr2, ry + Math.sin(sw) * rr2); c.stroke();
      const esc = rr2 / 1400;
      function ponto(x, y, r, cor) { const dx = (x - nave.x) * esc, dy = (y - nave.y) * esc; if (dx * dx + dy * dy < rr2 * rr2) circ(c, rx + dx, ry + dy, r, cor); }
      inimigas.forEach(function (e) { if (e.estado === 'ma') ponto(e.x, e.y, 3.5, '#ff4d6d'); });
      amigas.forEach(function (a) { ponto(a.x, a.y, 3, '#8ac926'); });
      if (chefe && chefe.estado === 'mau') ponto(chefe.x, chefe.y, 6, '#ff4d6d');
      const b = bases[zonaAtual]; if (b && !b.visitada) ponto(b.x, chao(b.x), 3.5, '#ffd60a');
      circ(c, rx, ry, 4, '#ff8c2a');
    }
  }
  // o volante (no painel, ou por cima do jogo na vista de fora)
  function desenhaRoda(c, t) {
    const R = roda.R;
    c.save(); c.translate(roda.x, roda.y);
    if (!vistaDentro) { c.globalAlpha = 0.85; circ(c, 0, 0, R * 1.05, 'rgba(0,0,0,0.25)'); }
    // as setas a dizer para onde roda
    c.font = 'bold ' + Math.round(R * 0.34) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffffff';
    c.fillText('↺⬆', -R * 0.78, -R * 1.02);
    c.fillText('⬇↻', R * 0.78, -R * 1.02);
    c.rotate(roda.a);
    c.strokeStyle = '#2b2d42'; c.lineWidth = R * 0.2; c.beginPath(); c.arc(0, 0, R * 0.86, 0, TAU); c.stroke();
    c.strokeStyle = '#495057'; c.lineWidth = R * 0.07; c.beginPath(); c.arc(0, 0, R * 0.86, 0, TAU); c.stroke();
    // os raios do volante
    c.strokeStyle = '#3d405b'; c.lineWidth = R * 0.14; c.lineCap = 'round';
    [Math.PI, 0, Math.PI / 2].forEach(function (a) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8); c.stroke(); });
    c.lineCap = 'butt';
    // a marca de cima, para se ver quanto está rodado
    c.fillStyle = '#ffd60a'; c.fillRect(-R * 0.08, -R * 0.98, R * 0.16, R * 0.24);
    circ(c, 0, 0, R * 0.3, '#ff8c2a');
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * 0.3, 0, TAU); c.stroke();
    c.fillStyle = '#ffffff'; c.font = Math.round(R * 0.28) + 'px sans-serif'; c.fillText('🧡', 0, 1);
    c.restore();
    c.globalAlpha = 1; c.textBaseline = 'alphabetic';
  }

  function nuvem(c, x, y, s) {
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath();
    c.arc(x - s, y, s * 0.7, 0, TAU); c.arc(x, y - s * 0.4, s, 0, TAU); c.arc(x + s, y, s * 0.75, 0, TAU); c.arc(x, y + s * 0.2, s * 0.8, 0, TAU);
    c.fill();
  }

  function desenhaChao(c, t, Tc) {
    const x0 = Math.floor((camx - 60) / STEP) * STEP, x1 = camx + viewW + 80;
    // a terra (cada zona com a sua cor)
    let zPrev = null, inicio = x0;
    function pinta(xa, xb) {
      const T = tema(Math.max(0, Math.floor((xa + 1) / L)));
      c.beginPath(); c.moveTo(xa, FUNDO + 400);
      for (let x = xa; x <= xb + 0.1; x += STEP) c.lineTo(x, chao(x));
      c.lineTo(xb, FUNDO + 400); c.closePath();
      const gr = c.createLinearGradient(0, 260, 0, FUNDO);
      gr.addColorStop(0, T.monteCor); gr.addColorStop(0.55, T.terra); gr.addColorStop(1, T.terra2);
      c.fillStyle = gr; c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 3;
      c.beginPath();
      for (let x = xa; x <= xb + 0.1; x += STEP) { const y = chao(x); if (x === xa) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
    }
    for (let x = x0; x <= x1; x += STEP) {
      const z = Math.floor(x / L);
      if (zPrev === null) zPrev = z;
      if (z !== zPrev) { pinta(inicio, x); inicio = x; zPrev = z; }
    }
    pinta(inicio, x1);
    // árvores, cactos e pedras
    for (let x = x0; x <= x1; x += STEP) {
      if (x < 0) continue;
      const z = Math.floor(x / L), zz = zonas[z]; if (!zz) continue;
      const i = Math.round((x - zz.x0) / STEP), a = zz.arv[i];
      if (!a || zz.ag[i]) continue;
      const y = chao(x), T = tema(z);
      if (T.base === 'escondida') { cacto(c, x, y, a); continue; }
      if (T.base === 'cupula') { palmeira(c, x, y, t); continue; }
      arvore(c, x, y, a, T.base === 'fortaleza' ? '#556b2f' : '#2f8f46');
    }
    // a água
    for (let x = x0; x <= x1; x += STEP) {
      if (!eAgua(x)) continue;
      let xb = x; while (xb + STEP <= x1 && eAgua(xb + STEP)) xb += STEP;
      const xa = x - STEP / 2, xe = xb + STEP / 2;
      const gr = c.createLinearGradient(0, AGUA_Y, 0, FUNDO + 200);
      gr.addColorStop(0, '#3aa7e0'); gr.addColorStop(1, '#105a8c');
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(xa, FUNDO + 400);
      for (let wx = xa; wx <= xe; wx += 12) c.lineTo(wx, AGUA_Y + Math.sin(wx * 0.05 + t * 3) * 3);
      c.lineTo(xe, FUNDO + 400); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3;
      c.beginPath();
      for (let wx = xa; wx <= xe; wx += 12) { const wy = AGUA_Y + Math.sin(wx * 0.05 + t * 3) * 3; if (wx === xa) c.moveTo(wx, wy); else c.lineTo(wx, wy); }
      c.stroke();
      // brilhos na água
      c.fillStyle = 'rgba(255,255,255,0.5)';
      for (let wx = Math.ceil(xa / 90) * 90; wx < xe; wx += 90) c.fillRect(wx + Math.sin(wx + t) * 10, AGUA_Y + 18 + (wx % 3) * 10, 18, 3);
      x = xb;
    }
    // o rasto de espuma da nave rente à água
    if (eAgua(nave.x) && nave.y > AGUA_Y - 55) {
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let k = 0; k < 8; k++) { const wx = nave.x - 30 - k * 22; if (eAgua(wx)) { c.beginPath(); c.ellipse(wx, AGUA_Y + 1, 14 - k, 4, 0, 0, TAU); c.fill(); } }
    }
  }
  function arvore(c, x, y, a, cor) {
    const s = 0.8 + a * 0.2;
    c.fillStyle = '#7a4e2d'; c.fillRect(x - 4 * s, y - 30 * s, 8 * s, 32 * s);
    circ(c, x, y - 40 * s, 20 * s, cor); circ(c, x - 12 * s, y - 30 * s, 14 * s, cor); circ(c, x + 12 * s, y - 30 * s, 14 * s, cor);
  }
  function cacto(c, x, y, a) {
    c.fillStyle = '#3f9e4a';
    rr(c, x - 6, y - 40 - a * 6, 12, 42 + a * 6, 6); c.fill();
    rr(c, x - 18, y - 30, 8, 18, 4); c.fill(); rr(c, x + 10, y - 36, 8, 16, 4); c.fill();
  }
  function palmeira(c, x, y, t) {
    c.strokeStyle = '#8b5a2b'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 30, x + 4, y - 56); c.stroke();
    c.strokeStyle = '#2f9e44'; c.lineWidth = 5;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.6 + Math.sin(t * 2 + x) * 0.05;
      c.beginPath(); c.moveTo(x + 4, y - 56); c.quadraticCurveTo(x + 4 + Math.cos(a) * 20, y - 66 + Math.sin(a) * 10, x + 4 + Math.cos(a) * 34, y - 50 + Math.sin(a) * 14); c.stroke();
    }
  }

  // as coisas tapadas, com a plataforma para aterrar
  function desenhaBases(c, t) {
    for (const k in bases) {
      const b = bases[k];
      if (b.x < camx - 400 || b.x > camx + viewW + 400) continue;
      const y = chao(b.x);
      c.save(); c.translate(b.x, y);
      const ox = 150;   // o edifício fica um bocadinho à direita da plataforma
      if (b.tipo === 'hangar') {
        c.fillStyle = '#8d99ae'; c.beginPath(); c.moveTo(ox - 110, 0); c.lineTo(ox - 110, -90); c.quadraticCurveTo(ox, -170, ox + 110, -90); c.lineTo(ox + 110, 0); c.closePath(); c.fill();
        c.strokeStyle = '#5c677d'; c.lineWidth = 4; c.stroke();
        c.fillStyle = '#5c677d'; c.fillRect(ox - 70, -80, 140, 80);
        c.strokeStyle = '#3d405b'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(ox - 70, -64 + i * 16); c.lineTo(ox + 70, -64 + i * 16); c.stroke(); }
        c.fillStyle = '#ffd60a'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.fillText('🔒', ox, -95);
      } else if (b.tipo === 'gruta') {
        c.fillStyle = '#7a6a5c'; c.beginPath(); c.moveTo(ox - 150, 0); c.quadraticCurveTo(ox - 120, -200, ox, -210); c.quadraticCurveTo(ox + 140, -200, ox + 160, 0); c.closePath(); c.fill();
        c.fillStyle = '#2b2118'; c.beginPath(); c.ellipse(ox, 0, 55, 80, 0, Math.PI, 0); c.fill();
        // a pedra que tapa a gruta
        c.fillStyle = '#9b8b7a'; c.beginPath(); c.ellipse(ox + 10, -30, 50, 36, 0.2, 0, TAU); c.fill();
        c.strokeStyle = '#6a5a4a'; c.lineWidth = 3; c.stroke();
        // teias à porta
        c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5;
        for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(ox - 55, -60); c.lineTo(ox - 55 + i * 12, -90 + i * 6); c.stroke(); }
      } else if (b.tipo === 'cupula') {
        c.fillStyle = '#e9edf2'; c.beginPath(); c.arc(ox, 0, 115, Math.PI, 0); c.fill();
        // o pano que a tapa
        c.fillStyle = '#e76f51'; c.beginPath(); c.moveTo(ox - 120, 0); c.quadraticCurveTo(ox - 100, -130, ox, -120); c.quadraticCurveTo(ox + 100, -130, ox + 120, 0);
        for (let i = 0; i < 6; i++) c.quadraticCurveTo(ox + 120 - i * 40 - 20, -10 - (i % 2) * 14, ox + 120 - (i + 1) * 40, 0);
        c.closePath(); c.fill();
        c.strokeStyle = '#9d3c22'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#ffd60a'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillText('❓', ox, -60);
      } else if (b.tipo === 'escondida') {
        c.fillStyle = '#6b705c'; c.beginPath(); c.moveTo(ox - 130, 0); c.quadraticCurveTo(ox, -190, ox + 130, 0); c.closePath(); c.fill();
        // a rede de camuflagem
        c.strokeStyle = '#3a5a40'; c.lineWidth = 2;
        for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(ox + i * 20, -5); c.lineTo(ox + i * 12, -90 + Math.abs(i) * 8); c.stroke(); }
        ['#588157', '#a3b18a', '#344e41'].forEach(function (cor, i) { circ(c, ox - 60 + i * 55, -50 - (i % 2) * 30, 22, cor); });
      } else {
        // a fortaleza tapada do Capitão Fumaça
        c.fillStyle = '#5c5470'; c.fillRect(ox - 120, -130, 240, 130);
        for (let i = 0; i < 6; i++) c.fillRect(ox - 120 + i * 44, -150, 24, 22);
        c.fillStyle = '#3d3450'; c.fillRect(ox - 40, -80, 80, 80);
        c.fillStyle = '#b5a8d6'; c.beginPath(); c.arc(ox, -130, 60, Math.PI, 0); c.fill();
        c.fillStyle = '#ffd60a'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillText('🔒', ox, -150);
      }
      // a plataforma de aterrar, com luzes
      c.fillStyle = '#495057'; rr(c, -70, -6, 140, 12, 5); c.fill();
      c.fillStyle = '#ffd60a'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('H', 0, 5);
      for (let i = 0; i < 5; i++) circ(c, -60 + i * 30, -6, 4, Math.floor(t * 4 + i) % 2 ? '#ffd60a' : '#ff6b6b');
      // uma seta a mostrar onde aterrar
      if (!b.visitada || Math.abs(nave.x - b.x) < 600) {
        const bob = Math.sin(t * 5) * 8;
        c.fillStyle = b.visitada ? 'rgba(255,255,255,0.7)' : '#ffd60a';
        c.beginPath(); c.moveTo(-18, -110 + bob); c.lineTo(18, -110 + bob); c.lineTo(0, -80 + bob); c.closePath(); c.fill();
        c.strokeStyle = '#3d405b'; c.lineWidth = 3; c.stroke();
        c.font = 'bold 18px sans-serif'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.5)';
        c.strokeText(b.visitada ? '✔' : 'ATERRA AQUI', 0, -120 + bob); c.fillStyle = '#ffffff'; c.fillText(b.visitada ? '✔' : 'ATERRA AQUI', 0, -120 + bob);
      }
      c.restore();
    }
  }

  /* ---------- a nossa nave (cor de laranja, riscas verde-água, bolha de vidro) ---------- */
  function corpoNave(c, cor, risca, opts) {
    opts = opts || {};
    // tubos de foguetões por baixo
    c.fillStyle = '#5c677d';
    rr(c, -18, 10, 44, 11, 5); c.fill();
    c.fillStyle = '#ffffff'; circ(c, 27, 15.5, 4, '#ffd166');
    // asa de trás e barbatana
    c.fillStyle = risca;
    c.beginPath(); c.moveTo(-30, -6); c.lineTo(-52, -30); c.lineTo(-38, -30); c.lineTo(-14, -8); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-20, 8); c.lineTo(-44, 26); c.lineTo(-30, 28); c.lineTo(-4, 12); c.closePath(); c.fill();
    // o corpo
    c.fillStyle = cor;
    c.beginPath(); c.ellipse(0, 0, 48, 17, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2.5; c.stroke();
    // a risca
    c.fillStyle = risca; c.beginPath(); c.ellipse(-4, 4, 40, 4.5, 0, 0, TAU); c.fill();
    // o nariz
    c.fillStyle = opts.nariz || '#ffffff'; c.beginPath(); c.ellipse(44, 0, 7, 8, 0, -Math.PI / 2, Math.PI / 2); c.fill();
    // o motor de trás
    c.fillStyle = '#495057'; rr(c, -56, -8, 12, 16, 4); c.fill();
  }
  function chama(c, t, k) {
    const f = 14 + Math.sin(t * 40) * 4 + (k || 0) * 10;
    c.fillStyle = '#ffb703'; c.beginPath(); c.moveTo(-56, -6); c.lineTo(-56 - f, 0); c.lineTo(-56, 6); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-56, -3); c.lineTo(-56 - f * 0.5, 0); c.lineTo(-56, 3); c.closePath(); c.fill();
  }
  function desenhaNossa(c, t) {
    if (nave.inv > 0 && conserto <= 0 && Math.floor(t * 12) % 2 === 0) return;
    c.save(); c.translate(nave.x, nave.y); c.rotate(clamp(nave.tilt, -0.35, 0.35)); c.scale(1.35, 1.35);
    chama(c, t, nave.vx > 250 ? 1 : 0);
    corpoNave(c, '#ff8c2a', '#14b8a6');
    // a bolha de vidro com o piloto
    c.fillStyle = 'rgba(189,232,255,0.9)'; c.beginPath(); c.ellipse(10, -14, 20, 14, 0, Math.PI, 0); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
    circ(c, 12, -16, 8, '#f2c6a0');          // a cara
    c.fillStyle = '#e85d04'; c.beginPath(); c.arc(12, -18, 9, Math.PI, 0); c.fill();   // o capacete
    circ(c, 15, -16, 1.6, '#2b2d42');
    c.strokeStyle = '#2b2d42'; c.lineWidth = 1.5; c.beginPath(); c.arc(14, -13, 3, 0.2, Math.PI - 0.4); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(2, -20, 5, 3, -0.4, 0, TAU); c.fill();
    // presos na teia
    if (nave.teia > 0) {
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 50, Math.sin(a) * 26); c.stroke(); }
      for (let r = 14; r < 50; r += 12) { c.beginPath(); c.ellipse(0, 0, r, r * 0.52, 0, 0, TAU); c.stroke(); }
    }
    c.restore();
    if (nave.escudo) {
      c.strokeStyle = 'rgba(160,220,255,' + (0.6 + Math.sin(t * 5) * 0.2) + ')'; c.lineWidth = 3;
      c.fillStyle = 'rgba(190,230,255,0.15)';
      c.beginPath(); c.ellipse(nave.x, nave.y - 2, 90, 57, 0, 0, TAU); c.fill(); c.stroke();
    }
    if (conserto > 0) {
      c.font = '30px sans-serif'; c.textAlign = 'center';
      c.fillText('🔧', nave.x - 20 + Math.sin(t * 8) * 14, nave.y - 46);
    }
  }

  const CORES_MAS = ['#6b5b95', '#5e548e', '#7b4f8a'];
  const CORES_AMIGAS = [['#8ac926', '#1982c4'], ['#ffca3a', '#ff595e'], ['#4cc9f0', '#f72585'], ['#ff99c8', '#6a4c93']];
  function naveMa(c, e, t) {
    c.save(); c.translate(e.x, e.y);
    c.scale(-1.4, 1.4);                   // viradas para a esquerda
    c.rotate(e.estado === 'ma' ? Math.sin(e.t * 2 + e.fase) * 0.06 : -e.ang);
    if (e.estado === 'ma') chama(c, t, 0);
    const cor = e.flash > 0 ? '#ffffff' : (e.estado === 'ma' ? CORES_MAS[e.cor] : '#55505f');
    corpoNave(c, cor, '#e63946', { nariz: '#2b2d42' });
    // a viseira com os olhos zangados (de desenho animado)
    c.fillStyle = '#2b2d42'; c.beginPath(); c.ellipse(10, -13, 20, 12, 0, Math.PI, 0); c.fill();
    if (e.estado === 'ma') {
      circ(c, 6, -16, 4, '#ffffff'); circ(c, 18, -16, 4, '#ffffff');
      circ(c, 7.5, -15.5, 2, '#e63946'); circ(c, 19.5, -15.5, 2, '#e63946');
      c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(1, -23); c.lineTo(10, -20); c.moveTo(23, -23); c.lineTo(14, -20); c.stroke();
    } else {
      // tontinha: olhos em espiral
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
      [6, 18].forEach(function (ox) { c.beginPath(); for (let a = 0; a < 10; a += 0.5) c.lineTo(ox + Math.cos(a + t * 6) * a * 0.45, -16 + Math.sin(a + t * 6) * a * 0.45); c.stroke(); });
    }
    c.restore();
    // a barra da vida (em corações pequeninos)
    if (e.estado === 'ma' && e.hp < e.hpMax) {
      const w = 60; c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, e.x - w / 2, e.y - 60, w, 7, 3); c.fill();
      c.fillStyle = '#ffd60a'; rr(c, e.x - w / 2, e.y - 60, w * e.hp / e.hpMax, 7, 3); c.fill();
    }
  }
  function naveAmiga(c, a, t) {
    const cs = CORES_AMIGAS[a.cor % CORES_AMIGAS.length];
    c.save(); c.translate(a.x, a.y); c.scale(1.12, 1.12); c.rotate(clamp(a.vy / 700, -0.3, 0.3));
    chama(c, t, 0);
    corpoNave(c, cs[0], cs[1]);
    c.fillStyle = 'rgba(189,232,255,0.9)'; c.beginPath(); c.ellipse(10, -13, 18, 12, 0, Math.PI, 0); c.fill();
    circ(c, 12, -15, 6.5, '#f2c6a0');
    circ(c, 14, -16, 1.4, '#2b2d42');
    c.strokeStyle = '#2b2d42'; c.lineWidth = 1.4; c.beginPath(); c.arc(13, -13, 2.6, 0.2, Math.PI - 0.3); c.stroke();
    c.restore();
    c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('💚', a.x - 42, a.y - 32);
  }
  function naveChefe(c, b, t) {
    c.save(); c.translate(b.x, b.y);
    c.scale(-3.2, 3.2); c.rotate(b.estado === 'mau' ? Math.sin(b.t) * 0.04 : -b.ang);
    if (b.estado === 'mau') chama(c, t, 1);
    const cor = b.flash > 0 ? '#ffffff' : (b.estado === 'amigo' ? '#8ac926' : b.estado === 'mau' ? '#4a4458' : '#55505f');
    corpoNave(c, cor, b.estado === 'amigo' ? '#1982c4' : '#e63946', { nariz: '#2b2d42' });
    // as chaminés de fumo (é o Capitão Fumaça)
    c.fillStyle = '#2b2d42'; rr(c, -26, -30, 8, 16, 2); c.fill(); rr(c, -12, -34, 8, 20, 2); c.fill();
    c.fillStyle = b.estado === 'amigo' ? 'rgba(189,232,255,0.9)' : '#2b2d42'; c.beginPath(); c.ellipse(12, -13, 20, 12, 0, Math.PI, 0); c.fill();
    if (b.estado === 'amigo') {
      circ(c, 14, -15, 7, '#f2c6a0'); circ(c, 16, -16, 1.4, '#2b2d42');
      c.strokeStyle = '#2b2d42'; c.lineWidth = 1.3; c.beginPath(); c.arc(15, -13, 2.8, 0.2, Math.PI - 0.3); c.stroke();
    } else if (b.estado === 'mau') {
      circ(c, 8, -16, 4, '#ffffff'); circ(c, 20, -16, 4, '#ffffff'); circ(c, 9.5, -15.5, 2, '#e63946'); circ(c, 21.5, -15.5, 2, '#e63946');
    }
    c.restore();
    if (b.estado === 'mau') {
      const w = 220; c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, b.x - w / 2, b.y - 95, w, 12, 5); c.fill();
      c.fillStyle = '#ffd60a'; rr(c, b.x - w / 2, b.y - 95, w * b.hp / b.hpMax, 12, 5); c.fill();
      c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.fillText('CAPITÃO FUMAÇA', b.x, b.y - 102);
    } else if (b.estado === 'amigo') {
      c.font = '28px sans-serif'; c.textAlign = 'center'; c.fillText('💚👋', b.x, b.y - 70);
    }
  }
  function foguetao(c, x, y, ang, mau, grande, t) {
    c.save(); c.translate(x, y); c.rotate(ang);
    const s = grande ? 1.5 : 1; c.scale(s, s);
    // chama
    c.fillStyle = '#ffb703'; c.beginPath(); c.moveTo(-10, -3); c.lineTo(-18 - Math.sin(t * 50) * 4, 0); c.lineTo(-10, 3); c.closePath(); c.fill();
    c.fillStyle = mau ? '#adb5bd' : '#ffffff'; rr(c, -11, -3.5, 20, 7, 3); c.fill();
    c.fillStyle = mau ? '#e63946' : '#ff8c2a'; c.beginPath(); c.moveTo(9, -3.5); c.lineTo(15, 0); c.lineTo(9, 3.5); c.closePath(); c.fill();
    c.fillStyle = mau ? '#6b5b95' : '#14b8a6'; c.beginPath(); c.moveTo(-11, -3.5); c.lineTo(-14, -7); c.lineTo(-6, -3.5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-11, 3.5); c.lineTo(-14, 7); c.lineTo(-6, 3.5); c.closePath(); c.fill();
    c.restore();
  }
  function bolaTeia(c, x, y, t) {
    circ(c, x, y, 13, 'rgba(255,255,255,0.85)');
    c.strokeStyle = '#adb5bd'; c.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI + t * 3; c.beginPath(); c.moveTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); c.lineTo(x - Math.cos(a) * 13, y - Math.sin(a) * 13); c.stroke(); }
    c.beginPath(); c.arc(x, y, 7, 0, TAU); c.stroke();
  }
  function aranhaGigante(c, a, t) {
    c.save(); c.translate(a.x, a.y);
    const amiga = a.estado === 'amiga';
    const corpo = a.flash > 0 ? '#ffffff' : (amiga ? '#9d4edd' : '#4a3426');
    // as pernas agarradas à rocha
    c.strokeStyle = corpo; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      [-1, 1].forEach(function (s) {
        const mex = amiga ? Math.sin(t * 6 + i) * 6 : Math.sin(t * 2 + i + a.fase) * 2;
        c.beginPath(); c.moveTo(s * 14, -30); c.lineTo(s * (40 + i * 6), -56 + i * 10 + mex); c.lineTo(s * (50 + i * 8), -4 + i * 2); c.stroke();
      });
    }
    c.lineCap = 'butt';
    // o corpo peludo
    circ(c, 0, -44, 34, corpo);
    circ(c, 0, -14, 20, corpo);
    if (!amiga) { c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(-6, -50); c.lineTo(6, -50); c.lineTo(0, -38); c.closePath(); c.fill(); }
    // os olhos (seis, simpáticos)
    [[-8, -20], [8, -20], [-14, -12], [14, -12], [-4, -10], [4, -10]].forEach(function (p, i) {
      circ(c, p[0], p[1], i < 2 ? 5 : 3, '#ffffff'); circ(c, p[0], p[1] + 1, i < 2 ? 2.4 : 1.4, '#2b2d42');
    });
    if (amiga) {
      c.strokeStyle = '#2b2d42'; c.lineWidth = 2; c.beginPath(); c.arc(0, -5, 5, 0.2, Math.PI - 0.2); c.stroke();
      // o laço
      c.fillStyle = '#ff5d8f'; c.beginPath(); c.moveTo(0, -76); c.lineTo(-16, -86); c.lineTo(-16, -66); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(0, -76); c.lineTo(16, -86); c.lineTo(16, -66); c.closePath(); c.fill(); circ(c, 0, -76, 5, '#ff5d8f');
      if (a.amigaT < 3) { c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('👋', 46, -80 + Math.sin(t * 8) * 4); }
    }
    c.restore();
  }
  function aranhaRobo(c, a, t) {
    c.save(); c.translate(a.x, a.y);
    const amiga = a.estado === 'amiga';
    if (amiga) c.translate(0, -Math.abs(Math.sin(t * 6 + a.fase)) * 8);   // a dançar
    c.strokeStyle = '#6c757d'; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      [-1, 1].forEach(function (s) {
        const mex = Math.sin(a.fase + i * 1.3 + (s > 0 ? 0 : 1.5)) * 4;
        c.beginPath(); c.moveTo(s * 6, -12); c.lineTo(s * (16 + i * 3), -22 + mex); c.lineTo(s * (20 + i * 4), 0); c.stroke();
      });
    }
    c.fillStyle = amiga ? '#adb5bd' : '#868e96'; c.beginPath(); c.ellipse(0, -14, 18, 11, 0, 0, TAU); c.fill();
    c.strokeStyle = '#495057'; c.lineWidth = 2; c.stroke();
    circ(c, 0, -15, 5, amiga ? '#52d273' : (Math.floor(t * 4) % 2 ? '#ff4d4d' : '#ff9999'));
    c.restore();
  }
  function piloto(c, p, t) {
    c.save(); c.translate(p.x, p.y);
    if (p.aberto && !p.chao) {
      // o paraquedas às riscas
      c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(-26, -46); c.lineTo(0, -12); c.lineTo(26, -46); c.stroke();
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i % 2 ? '#ffffff' : '#ff595e';
        c.beginPath(); c.moveTo(0, -46); c.arc(0, -46, 30, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); c.closePath(); c.fill();
      }
    }
    const k = p.capitao ? 1.3 : 1;
    c.scale(k, k);
    c.fillStyle = p.cor; rr(c, -6, -14, 12, 14, 4); c.fill();
    circ(c, 0, -19, 6, '#f2c6a0');
    c.fillStyle = p.capitao ? '#2b2d42' : '#adb5bd'; c.beginPath(); c.arc(0, -21, 6.5, Math.PI, 0); c.fill();
    circ(c, 2, -19, 1.1, '#2b2d42');
    // a acenar
    const ac = Math.sin(t * 9 + p.x) * 0.6;
    c.strokeStyle = '#f2c6a0'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(5, -11); c.lineTo(5 + Math.cos(-1.2 + ac) * 10, -11 + Math.sin(-1.2 + ac) * 10); c.stroke();
    c.lineCap = 'butt';
    c.restore();
  }
  function particula(c, p) {
    const k = 1 - p.age / p.life;
    c.globalAlpha = Math.max(0, k);
    if (p.tipo === 'fumo') circ(c, p.x, p.y, p.r * (1.6 - k * 0.6), p.cor);
    else if (p.tipo === 'estrela') { c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', p.x, p.y); }
    else circ(c, p.x, p.y, p.r, p.cor);
    c.globalAlpha = 1;
  }

  /* ---------- lá dentro da coisa tapada ---------- */
  const DENTRO = {
    hangar: { parede: '#adb5bd', chao: '#6c757d', luz: '#fff3bf' },
    gruta: { parede: '#5a4a3a', chao: '#3b2f25', luz: '#ffd166' },
    cupula: { parede: '#cfe8ff', chao: '#8ecae6', luz: '#ffffff' },
    escondida: { parede: '#6b705c', chao: '#4a4e3c', luz: '#e9f5db' },
    fortaleza: { parede: '#5c5470', chao: '#3d3450', luz: '#ffd6ff' }
  };
  function desenhaDentro(c, t) {
    const W = G.W, H = G.H, d = dentro, k = kDentro(), C = DENTRO[d.base.tipo] || DENTRO.hangar;
    c.fillStyle = '#1b1b2f'; c.fillRect(0, 0, W, H);
    c.save();
    const oy = (H - 430 * k) / 2;
    c.translate(-d.cam * k, oy); c.scale(k, k);
    // paredes, teto e chão
    c.fillStyle = C.parede; c.fillRect(0, 0, d.w, 430);
    c.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = 0; x < d.w; x += 120) c.fillRect(x, 0, 4, 340);
    c.fillStyle = C.chao; c.fillRect(0, 340, d.w, 90);
    // candeeiros
    for (let x = 200; x < d.w; x += 360) {
      c.strokeStyle = '#2b2d42'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 40); c.stroke();
      circ(c, x, 48, 12, C.luz);
      c.fillStyle = 'rgba(255,255,200,0.08)'; c.beginPath(); c.moveTo(x - 10, 50); c.lineTo(x - 90, 340); c.lineTo(x + 90, 340); c.lineTo(x + 10, 50); c.closePath(); c.fill();
    }
    if (d.base.tipo === 'gruta') {
      // estalactites e uma aranha amiga a dormir no teto
      c.fillStyle = '#4a3a2c';
      for (let x = 60; x < d.w; x += 140) { c.beginPath(); c.moveTo(x - 18, 0); c.lineTo(x, 40 + (x % 3) * 12); c.lineTo(x + 18, 0); c.closePath(); c.fill(); }
      c.font = '30px sans-serif'; c.textAlign = 'center'; c.fillText('🕸️', 760, 60); c.fillText('💤', 800, 40 + Math.sin(t * 2) * 5);
    }
    // a porta (por onde se volta para a nave)
    c.fillStyle = '#3d405b'; rr(c, d.porta - 45, 210, 90, 130, 10); c.fill();
    c.fillStyle = '#ffd60a'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillText('🚀', d.porta, 270);
    c.fillStyle = '#ffffff'; c.font = 'bold 16px sans-serif'; c.fillText('NAVE', d.porta, 300);
    // as prateleiras
    c.fillStyle = '#8d6e63';
    d.itens.forEach(function (it) { if (it.k === 'tesouro' && it.alto) c.fillRect(it.x - 40, 236, 80, 10); });
    // os itens
    d.itens.forEach(function (it) {
      if (it.k === 'jaula') { jaula(c, it, t); return; }
      if (it.tido) return;
      const y = (it.alto ? 222 : 326) + Math.sin(t * 3 + it.x) * 4;
      if (it.k === 'peca') {
        c.save(); c.translate(it.x, y - 6); c.rotate(t);
        c.fillStyle = '#adb5bd';
        for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.fillRect(-4, -26, 8, 10); }
        circ(c, 0, 0, 19, '#adb5bd'); circ(c, 0, 0, 7, C.parede);
        c.restore();
        c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffd60a'; c.fillText('PEÇA!', it.x, y - 42);
      } else {
        c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 4 + it.x); circ(c, it.x, y - 10, 24, '#fff3bf'); c.globalAlpha = 1;
        c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText(it.ic, it.x, y);
      }
    });
    // o piloto a pé (somos nós)
    const p = d.piloto;
    c.save(); c.translate(p.x, 340); c.scale(p.dir, 1);
    const pa = Math.sin(p.anda) * 8;
    c.strokeStyle = '#14b8a6'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, -30); c.lineTo(-4 - pa * 0.5, 0); c.moveTo(4, -30); c.lineTo(4 + pa * 0.5, 0); c.stroke();
    c.fillStyle = '#ff8c2a'; rr(c, -13, -66, 26, 40, 8); c.fill();
    c.strokeStyle = '#ff8c2a'; c.beginPath(); c.moveTo(10, -58); c.lineTo(18, -40 + pa * 0.3); c.stroke();
    c.lineCap = 'butt';
    circ(c, 0, -80, 14, '#f2c6a0');
    c.fillStyle = '#e85d04'; c.beginPath(); c.arc(0, -84, 15, Math.PI, 0); c.fill();
    c.fillStyle = 'rgba(189,232,255,0.8)'; rr(c, 2, -86, 14, 7, 3); c.fill();
    circ(c, 7, -78, 2, '#2b2d42');
    c.strokeStyle = '#2b2d42'; c.lineWidth = 2; c.beginPath(); c.arc(5, -73, 4, 0.2, Math.PI - 0.4); c.stroke();
    c.restore();
    // textos
    textosDentro.forEach(function (tx) {
      c.globalAlpha = Math.max(0, 1 - tx.age / 1.6);
      c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.5)';
      c.strokeText(tx.t, tx.x, 180 - tx.age * 30); c.fillStyle = '#ffd60a'; c.fillText(tx.t, tx.x, 180 - tx.age * 30);
      c.globalAlpha = 1;
    });
    c.restore();
  }
  function jaula(c, it, t) {
    const x = it.x, q = it.quem;
    // o amigo
    const salta = it.aberta ? Math.abs(Math.sin(it.saltoT * 6)) * 30 : 0;
    const ax = it.aberta ? x - Math.min(it.saltoT, 2) * 40 : x;
    c.save(); c.translate(ax, 330 - salta);
    if (q.tipo === 'piloto') {
      c.fillStyle = '#4361ee'; rr(c, -10, -34, 20, 30, 6); c.fill();
      circ(c, 0, -44, 11, '#e0ac69'); c.fillStyle = '#4361ee'; c.beginPath(); c.arc(0, -47, 12, Math.PI, 0); c.fill();
      circ(c, 4, -44, 1.8, '#2b2d42');
    } else if (q.tipo === 'aranhinha') {
      c.strokeStyle = '#9d4edd'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-20 - i * 2, -4); c.lineTo(0, -16); c.lineTo(20 + i * 2, -4); c.stroke(); }
      circ(c, 0, -18, 14, '#9d4edd'); circ(c, -5, -20, 4, '#fff'); circ(c, 5, -20, 4, '#fff'); circ(c, -5, -19, 2, '#2b2d42'); circ(c, 5, -19, 2, '#2b2d42');
    } else if (q.tipo === 'robo') {
      c.fillStyle = '#adb5bd'; rr(c, -14, -40, 28, 36, 6); c.fill(); rr(c, -11, -60, 22, 18, 5); c.fill();
      circ(c, -4, -51, 3, '#4cc9f0'); circ(c, 4, -51, 3, '#4cc9f0');
      c.strokeStyle = '#495057'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -68); c.stroke(); circ(c, 0, -70, 3, '#ff595e');
    } else {
      circ(c, 0, -18, 14, '#ffca3a'); c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(12, -20); c.lineTo(22, -17); c.lineTo(12, -14); c.closePath(); c.fill();
      circ(c, 5, -22, 2.5, '#2b2d42');
      c.fillStyle = '#ffb703'; c.beginPath(); c.ellipse(-6, -14, 9, 5, -0.5 + Math.sin(t * 12) * 0.4, 0, TAU); c.fill();
    }
    c.restore();
    if (it.aberta) {
      if (it.saltoT < 3) { c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText('💚', ax, 250 - salta); }
      // a jaula aberta
      c.strokeStyle = '#6c757d'; c.lineWidth = 4;
      c.strokeRect(x - 45, 240, 90, 100);
      c.save(); c.translate(x + 45, 240); c.rotate(-1.2); c.strokeRect(0, 0, 4, 100); c.restore();
      return;
    }
    c.strokeStyle = '#495057'; c.lineWidth = 5;
    c.strokeRect(x - 45, 240, 90, 100);
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x - 45 + i * 15, 240); c.lineTo(x - 45 + i * 15, 340); c.stroke(); }
    c.fillStyle = '#ffd60a'; c.font = '24px sans-serif'; c.textAlign = 'center'; c.fillText('🔒', x, 300);
    c.fillStyle = '#ffffff'; c.font = 'bold 18px sans-serif'; c.fillText('SOCORRO!', x, 228 + Math.sin(t * 4) * 3);
  }

  /* ---------- o HUD: corações, zona e tesouros ---------- */
  function desenhaHUD(c, t) {
    const x0 = sa.l + 14, y0 = sa.t + 14;
    const deitado = G.W > G.H;
    const hs = clamp(Math.min(G.W, G.H) * 0.055, 20, 30);
    c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, x0 - 6, y0 - 6, hs * DIF.MAX_HP * 1.15 + 12, hs + 12, 10); c.fill();
    for (let i = 0; i < DIF.MAX_HP; i++) {
      const vivo = i < nave.hp;
      coracao(c, x0 + hs * 0.55 + i * hs * 1.15, y0 + hs * 0.5, hs, vivo ? '#ff4d6d' : 'rgba(255,255,255,0.35)');
    }
    const fs = Math.round(clamp(Math.min(G.W, G.H) / 26, 13, 20));
    c.font = 'bold ' + fs + 'px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
    const linha = modo === 'dentro' && dentro ? '🚪 ' + dentro.base.nome : '🗺️ ZONA ' + (zonaAtual + 1) + ' · ' + tema(zonaAtual).nome + (zonaAtual >= ZONAS.length ? ' ⭐' : '');
    const l2 = '💎 ' + diamantes + '   🤝 ' + amigas.length + (nave.nivel ? '   🔧 ' + NIVEIS[nave.nivel] : '');
    const y1 = deitado ? y0 + hs + 14 : Math.max(y0 + hs + 14, sa.t + 74);
    const cabe = G.W - x0 - 12;
    let fz = fs; while (fz > 10 && c.measureText(linha).width > cabe) { fz--; c.font = 'bold ' + fz + 'px sans-serif'; }
    c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.55)';
    // ao alto a linha da zona não pode ir para baixo do 🏠 🔊 (ficam em cima à direita): está debaixo dos corações
    c.strokeText(linha, x0, y1); c.fillStyle = '#ffffff'; c.fillText(linha, x0, y1);
    c.font = 'bold ' + fs + 'px sans-serif';
    c.strokeText(l2, x0, y1 + fs + 6); c.fillStyle = '#ffe066'; c.fillText(l2, x0, y1 + fs + 6);
    // a barra do caminho até à coisa tapada / ao fim da zona
    if (modo !== 'dentro') {
      const zx = zonaAtual * L, f = clamp((nave.x - zx) / L, 0, 1);
      const bw = deitado ? Math.min(220, G.W * 0.25) : Math.min(180, G.W * 0.4), by = y1 + fs * 2 + 18;
      c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, x0, by, bw, 10, 5); c.fill();
      c.fillStyle = '#8ac926'; rr(c, x0, by, bw * f, 10, 5); c.fill();
      c.font = '14px sans-serif'; c.textBaseline = 'middle';
      c.fillText(bases[zonaAtual] && bases[zonaAtual].visitada ? '✔' : '🔒', x0 + bw * 0.55 - 7, by + 5);
      c.fillText('🏁', x0 + bw - 4, by + 5);
      c.fillText('🚀', x0 + bw * f - 8, by + 5);
    }
    c.textBaseline = 'alphabetic';
  }
  function coracao(c, x, y, s, cor) {
    c.save(); c.translate(x, y); c.scale(s / 24, s / 24);
    c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-16, -4, -9, -16, 0, -7); c.bezierCurveTo(9, -16, 16, -4, 0, 8);
    c.fillStyle = cor; c.fill();
    c.restore();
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
      c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.95) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(b.ic, 0, 2);
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }
  function desenhaJoy(c) {
    const on = joy.on, cx = on ? joy.cx : joy.rx, cy = on ? joy.cy : joy.ry;
    c.globalAlpha = on ? 0.55 : 0.25;
    c.strokeStyle = '#ffffff'; c.lineWidth = 4;
    c.beginPath(); c.arc(cx, cy, joy.R, 0, TAU); c.stroke();
    circ(c, cx + joy.dx * joy.R * 0.6, cy + joy.dy * joy.R * 0.6, joy.R * 0.42, '#ffffff');
    c.globalAlpha = 1;
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      modo: modo, zona: zonaAtual, hp: nave.hp, nivel: nave.nivel, escudo: nave.escudo, teia: +nave.teia.toFixed(1), conserto: +conserto.toFixed(1),
      nave: { x: Math.round(nave.x), y: Math.round(nave.y), vx: Math.round(nave.vx), agua: eAgua(nave.x), pousada: nave.pousada },
      inimigas: inimigas.map(function (e) { return e.estado + (e.estado === 'ma' ? e.hp : ''); }).join(' '),
      amigas: amigas.length, aranhasG: aranhasG.length, aranhasR: aranhasR.length, pilotos: pilotos.length,
      fogN: fogN.length, fogM: fogM.length, teias: teias.length, diamantes: diamantes,
      chefe: chefe ? chefe.estado + ':' + chefe.hp : null,
      base: bases[zonaAtual] ? { x: bases[zonaAtual].x, tipo: bases[zonaAtual].tipo, visitada: bases[zonaAtual].visitada } : null,
      grande: grande ? { x: Math.round(grande.x), y: Math.round(grande.y), perto: grandePerto(), roda: +roda.a.toFixed(2), vistaDentro: vistaDentro } : null,
      dentro: dentro ? { x: Math.round(dentro.piloto.x), itens: dentro.itens.map(function (it) { return it.k + (it.k === 'jaula' ? (it.aberta ? '+' : '-') : (it.tido ? '+' : '-')); }).join(' ') } : null,
      acao: acaoAtual() ? acaoAtual().o : null,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      stats: stats
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99); },
    joy: function (dx, dy) { if (dx == null) { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; } else { joy.on = true; joy.id = -5; joy.cx = joy.rx; joy.cy = joy.ry; joy.dx = dx; joy.dy = dy; } },
    vai: function (x, y) { nave.x = x; if (y != null) nave.y = y; camx = x - viewW * 0.28; geraZona(Math.floor(x / L)); return S.debug().nave; },
    // vai para a plataforma da coisa tapada desta zona e entra
    // põe a nave pequena ao pé da nave grande (e entra, se entra)
    grandeVai: function (entra) { nave.x = grande.x + 40; nave.y = grande.y + 70; nave.vx = 0; if (entra) entraGrande(); return S.debug(); },
    roda: function (a) { if (a == null) { roda.held = false; } else { roda.held = true; roda.a = clamp(a, -RODA_MAX, RODA_MAX); } return roda.a; },
    base: function (entra) { const z = Math.floor(nave.x / L); geraZona(z); const b = bases[z]; nave.x = b.x; nave.y = chao(b.x) - 30; nave.vx = 0; camx = nave.x - viewW * 0.28; if (entra) entraBase(b); return S.debug(); },
    pilotoVai: function (x) { if (dentro) dentro.piloto.x = x; return S.debug().dentro; },
    dano: function () { nave.inv = 0; dano('teste'); return nave.hp; },
    zona: function (z) { S.api.vai(z * L + 200, 300); return zonaAtual; },
    estragaTodas: function () { inimigas.forEach(function (e) { if (e.estado === 'ma') estraga(e); }); return inimigas.length; },
    chefeVai: function () { const z = zonaAtual; if (!tema(z).chefe) return 'esta zona não tem chefe'; S.api.vai(z * L + L * 0.82 - 700, 300); return 'ok'; },
    chefeEstraga: function () { if (chefe) chefe.hp = 1; return chefe ? chefe.hp : null; },
    agua: function () { for (let x = nave.x; x < nave.x + L; x += STEP) if (eAgua(x)) { S.api.vai(x + 60, AGUA_Y - 30); return x; } return null; },
    spawn: function () { spawnT = 0; },
    sim: function (seg) { for (let i = 0; i < seg * 60; i++) { S.update(1 / 60); if (G.input) G.input.endFrame(); } return S.debug(); }
  };

  G.scenes.navefoguetoes = S;
})();
