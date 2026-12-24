/* Cena — POLÍCIAS E MAUZÕES, pedida pelo Isaac (2026-12-08).

   "Nós somos mauzões e às vezes podemos ir para a prisão e às vezes nos deixam ser polícias, mas
   quando somos mauzões podíamos trocar de pistola ou de máscara. Também podemos tapar a boca, mas
   os olhos não, e podemos ver. (...) E pode-se ver de cima, dos lados, de frente ou de trás. E
   podemos entrar num carro de polícia, numa nave de polícia, numa caminhoneta de polícia, numa
   nave de mauzão, num carro de mauzões, ou num helicóptero de polícia ou de mauzão."

   Um jogo de "polícias e ladrões" de brincar, numa cidade de 5 x 5 quarteirões. Tudo inventado.

   - MAUZÃO: camisola às riscas e uma MÁSCARA que se troca (🎭): lenço na boca, máscara de olhos,
     gorro, óculos com bigode, nariz de palhaço. Os olhos ficam sempre à vista. PISTOLA de brincar
     que se troca: água 💦, tinta 🎨, espuma 🫧 e confetes 🎉. Os tiros molham, pintam ou deixam
     tonto com estrelinhas. Ninguém se magoa.
   - 💰 à porta do BANCO ou das LOJAS tira um saco de moedas (até 3, às costas). Toca a sirene e os
     polícias vêm atrás de nós (🚨). 📦 no ESCONDERIJO guarda os sacos.
   - Se um polícia nos toca vamos para a PRISÃO de brincar (cama, sopa, pão e gelado, um guarda
     simpático) e saímos ao fim de 10 s. Às vezes o guarda deixa-nos ser POLÍCIA. Na rua há também
     um polícia simpático (⭐) que nos deixa ser polícia (👮).
   - POLÍCIA: farda azul e boné, sem máscara; também troca de pistola. Apanha os mauzões (basta
     tocar-lhes; com um tiro ficam quietos) e eles vão para a prisão; o dinheiro volta ao banco.
     No esconderijo dá para voltar a ser mauzão (🦹).
   - VEÍCULOS (entrar com o botão do veículo, sair com 🚪): polícia — carro, carrinha, helicóptero e
     nave; mauzão — carro, helicóptero e nave. O helicóptero e a nave voam por cima dos prédios.
   - 4 VISTAS (🎥): de CIMA (o jogo normal), de LADO (câmara fixa a olhar para norte, os prédios da
     frente ficam transparentes), de TRÁS e de FRENTE (câmara pseudo-3D atrás ou à frente do boneco;
     o dedo para cima anda para a frente e para os lados vira).
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const DIF = {
    PE_V: 240, PROCURADO: 25, PROCURADO_TIRO: 10, TONTO: 3, TONTO_EU: 0.9, IMUNE: 2.5, GRACA: 4,
    POL_PATRULHA: 105, POL_PERSEGUE: 200, MAU_V: 150, MAU_FOGE: 185, CIVIL_V: 70,
    PRISAO: 10, PRISAO_NPC: 25, VISTA_POL: 650, SACOS: 3
  };
  const CEL = 620, RUA = 170, N = 5, MUNDO = N * CEL;
  const VEIC = {
    carro: { v: 480, len: 92, larg: 48, alto: 40, voa: false, ic: '🚗' },
    carrinha: { v: 420, len: 116, larg: 58, alto: 56, voa: false, ic: '🚐' },
    heli: { v: 440, len: 96, larg: 44, alto: 50, voa: true, ic: '🚁' },
    nave: { v: 580, len: 104, larg: 104, alto: 44, voa: true, ic: '🛸' },
    // 4.ª ronda: robôs e dragão onde se entra, e o robô gigante (transformação)
    robo: { v: 300, len: 50, larg: 50, alto: 84, voa: false, anda: true, ic: '🤖' },
    dragao: { v: 520, len: 130, larg: 110, alto: 60, voa: true, ic: '🐉' },
    gigante: { v: 330, len: 110, larg: 90, alto: 300, voa: false, anda: true, gigante: true, ic: '🦾' }
  };
  const NOMEV = { carro: 'o carro', carrinha: 'a carrinha', heli: 'o helicóptero', nave: 'a nave', robo: 'o robô', dragao: 'o dragão', gigante: 'o robô gigante' };
  const TRANSFORMA = { carro: true, carrinha: true, robo: true, dragao: true, gigante: true };
  const ARMAS = [
    { id: 'agua', nome: 'a pistola de água', ic: '💦', cor: '#4cc9f0', cd: 0.18, v: 720, vida: 0.65, r: 7 },
    { id: 'tinta', nome: 'a pistola de tinta', ic: '🎨', cor: '#e63946', cd: 0.3, v: 640, vida: 0.7, r: 9 },
    { id: 'espuma', nome: 'a pistola de espuma', ic: '🫧', cor: '#ffffff', cd: 0.42, v: 480, vida: 0.8, r: 14 },
    { id: 'confetes', nome: 'a pistola de confetes', ic: '🎉', cor: '#ffbe0b', cd: 0.14, v: 680, vida: 0.55, r: 5 }
  ];
  const TINTAS = ['#e63946', '#ffbe0b', '#3a86ff', '#8338ec', '#06d6a0', '#ff006e'];
  const MASCARAS = ['o lenço na boca', 'a máscara de olhos', 'o gorro', 'os óculos e o bigode', 'o nariz de palhaço'];
  const VISTAS = ['cima', 'lado', 'frente', 'tras'];
  const NOMEVISTA = { cima: 'de cima', lado: 'de lado', frente: 'de frente', tras: 'de trás' };
  const PELES = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];

  let modo, vista, fade, tempo, falaT, stats, sa;
  let eu, gente, presos, veiculos, tiros, manchas, textos, predios, lugares;
  let botoes, joy, held, just, toques;
  let cam, camYaw, prisao, ultimaAcao, avisoT;
  let guarda, trancada;   // de guarda à porta da prisão (somos polícia)

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function angDif(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
  function lerpAng(a, b, k) { return a + angDif(a, b) * k; }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  function escolhe(a) { return a[Math.floor(Math.random() * a.length)]; }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.6;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.5, cor: cor || '#ffd60a' }); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function elip(c, x, y, rx, ry, cor) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); c.fillStyle = cor; c.fill(); }
  function caixa(c, x, y, w, h, cor) { c.fillStyle = cor; c.fillRect(x, y, w, h); }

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
     A CIDADE
     ===================================================================== */
  const ESPECIAIS = {
    '2,2': { tipo: 'banco', nome: 'o banco', ic: '🏦', cor: '#e9c46a' },
    '0,2': { tipo: 'loja', nome: 'a padaria', ic: '🥐', cor: '#f4a261' },
    '3,1': { tipo: 'loja', nome: 'a loja de brinquedos', ic: '🧸', cor: '#ff8fab' },
    '1,4': { tipo: 'loja', nome: 'a gelataria', ic: '🍦', cor: '#90e0ef' },
    '4,3': { tipo: 'loja', nome: 'a loja de doces', ic: '🍬', cor: '#cdb4db' },
    '4,0': { tipo: 'esconderijo', nome: 'o esconderijo', ic: '🏚️', cor: '#6d597a' },
    '0,0': { tipo: 'esquadra', nome: 'a esquadra', ic: '🚓', cor: '#4361ee' },
    '1,1': { tipo: 'parque' }
  };
  const CORES_PREDIO = ['#adb5bd', '#e5989b', '#b5838d', '#a3b18a', '#8ecae6', '#ffb4a2', '#d4a373', '#bde0fe'];
  function criaCidade() {
    predios = []; lugares = {}; lugares.lojas = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const esp = ESPECIAIS[i + ',' + j];
      const x0 = i * CEL + RUA / 2, y0 = j * CEL + RUA / 2, L = CEL - RUA;
      if (esp && esp.tipo === 'parque') {
        const arv = [];
        for (let k = 0; k < 9; k++) arv.push({ x: x0 + 60 + semente(k, 4) * (L - 120), y: y0 + 60 + semente(k, 5) * (L - 120) });
        lugares.parque = { x: x0, y: y0, w: L, h: L, arvores: arv };
        continue;
      }
      const m = 34 + Math.round(semente(i * 7 + j, 1) * 30);
      const b = {
        i: i, j: j, x: x0 + m, y: y0 + 34, w: L - m * 2, h: L - 34 - m,
        alto: esp ? 150 : 110 + Math.round(semente(i * 7 + j, 2) * 200),
        cor: esp ? esp.cor : CORES_PREDIO[Math.floor(semente(i * 7 + j, 3) * CORES_PREDIO.length)],
        esp: esp || null
      };
      b.porta = { x: b.x + b.w / 2, y: b.y + b.h + 20 };
      predios.push(b);
      if (esp) {
        const l = { tipo: esp.tipo, nome: esp.nome, ic: esp.ic, predio: b, x: b.porta.x, y: b.porta.y };
        if (esp.tipo === 'loja') lugares.lojas.push(l); else lugares[esp.tipo] = l;
      }
    }
  }
  function dentroPredio(x, y, m) {
    m = m || 0;
    for (let k = 0; k < predios.length; k++) {
      const b = predios[k];
      if (x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m) return b;
    }
    return null;
  }
  // empurra um círculo para fora dos prédios (e para dentro da cidade)
  function empurra(o, r) {
    for (let k = 0; k < predios.length; k++) {
      const b = predios[k];
      if (o.x < b.x - r || o.x > b.x + b.w + r || o.y < b.y - r || o.y > b.y + b.h + r) continue;
      const px = clamp(o.x, b.x, b.x + b.w), py = clamp(o.y, b.y, b.y + b.h);
      const dx = o.x - px, dy = o.y - py, d = Math.hypot(dx, dy);
      if (d > 0.001) {
        if (d < r) { o.x = px + dx / d * r; o.y = py + dy / d * r; }
      } else {
        // o centro está lá dentro: sai pelo lado mais perto
        const e = [o.x - b.x, b.x + b.w - o.x, o.y - b.y, b.y + b.h - o.y];
        const mi = Math.min.apply(null, e);
        if (mi === e[0]) o.x = b.x - r; else if (mi === e[1]) o.x = b.x + b.w + r;
        else if (mi === e[2]) o.y = b.y - r; else o.y = b.y + b.h + r;
      }
    }
    o.x = clamp(o.x, r, MUNDO - r); o.y = clamp(o.y, r, MUNDO - r);
  }
  function pontoRua() {
    if (Math.random() < 0.5) return { x: Math.floor(Math.random() * (N + 1)) * CEL, y: rnd(40, MUNDO - 40) };
    return { x: rnd(40, MUNDO - 40), y: Math.floor(Math.random() * (N + 1)) * CEL };
  }
  function bandaV(x, tol) { const i = Math.round(x / CEL); return Math.abs(x - i * CEL) < RUA / 2 + (tol || 0) ? i : -1; }
  function bandaH(y, tol) { const j = Math.round(y / CEL); return Math.abs(y - j * CEL) < RUA / 2 + (tol || 0) ? j : -1; }
  // para onde ir a seguir para chegar a (tx, ty) andando pelas ruas
  function rumo(p, tx, ty) {
    const vi = bandaV(p.x), hj = bandaH(p.y);
    if ((vi >= 0 && vi === bandaV(tx, 60)) || (hj >= 0 && hj === bandaH(ty, 60))) return { x: tx, y: ty };
    const ni = clamp(Math.round(p.x / CEL), 0, N), nj = clamp(Math.round(p.y / CEL), 0, N);
    const ti = clamp(Math.round(tx / CEL), 0, N), tj = clamp(Math.round(ty / CEL), 0, N);
    const nx = ni * CEL, ny = nj * CEL;
    if (dist(p.x, p.y, nx, ny) > 45) return { x: nx, y: ny };
    if (ni === ti && nj === tj) return { x: tx, y: ty };
    if (ni !== ti) return { x: (ni + Math.sign(ti - ni)) * CEL, y: ny };
    return { x: nx, y: (nj + Math.sign(tj - nj)) * CEL };
  }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  function novaPessoa(papel, x, y) {
    return {
      papel: papel, x: x, y: y, a: rnd(0, TAU), anda: 0, movendo: false, tonto: 0, efeito: null, efT: 0, efCor: '#e63946',
      mascara: Math.floor(Math.random() * MASCARAS.length), arma: Math.floor(Math.random() * ARMAS.length),
      cor: escolhe(['#e76f51', '#2a9d8f', '#f4a261', '#9b5de5', '#00bbf9', '#f15bb5', '#fee440']),
      pele: escolhe(PELES), sacos: 0, procurado: 0, alvo: null, estado: 'anda', t: 0, cd: rnd(1.5, 3.5), pensa: 0, way: null
    };
  }
  S.enter = function () {
    tempo = 0; falaT = 0; fade = null; ultimaAcao = null; avisoT = 0;
    stats = { transformacoes: 0, tempo: 0, tiros: 0, acertos: 0, roubos: 0, guardados: 0, prisoes: 0, apanhados: 0, devolvidos: 0, entradas: 0,
      mascaras: 0, armas: 0, guardaVezes: 0, perguntas: 0, novosPolicias: 0, fugasTravadas: 0, fugiram: 0, vistas: 0, policia: 0, mauzao: 0, comeu: 0, dormiu: 0, estrelas: 0, guardadoTotal: 0 };
    sa = seguro();
    criaCidade();
    const esc = lugares.esconderijo;
    eu = novaPessoa('mau', esc.x, esc.y + 50);
    eu.eu = true; eu.mascara = 0; eu.arma = 0; eu.a = Math.PI / 2; eu.pele = '#f1c27d';
    eu.veiculo = null; eu.cd = 0; eu.imune = 0; eu.graca = 0; eu.z = 0;
    gente = []; presos = []; tiros = []; manchas = []; textos = [];
    veiculos = [
      { tipo: 'carro', lado: 'policia', x: 170, y: CEL, a: 0 },
      { tipo: 'carrinha', lado: 'policia', x: 360, y: CEL, a: 0 },
      { tipo: 'heli', lado: 'policia', x: CEL, y: 420, a: Math.PI / 2 },
      { tipo: 'nave', lado: 'policia', x: CEL, y: 230, a: Math.PI / 2 },
      { tipo: 'carro', lado: 'mau', x: 4 * CEL + 440, y: CEL, a: Math.PI },
      { tipo: 'heli', lado: 'mau', x: 4 * CEL + 160, y: CEL, a: Math.PI },
      { tipo: 'nave', lado: 'mau', x: 4 * CEL, y: 300, a: Math.PI / 2 },
      { tipo: 'robo', lado: 'policia', x: CEL, y: 820, a: Math.PI / 2 },
      { tipo: 'dragao', lado: 'policia', x: 2 * CEL, y: 330, a: Math.PI / 2 },
      { tipo: 'gigante', lado: 'policia', x: 930, y: 2 * CEL, a: 0 },
      { tipo: 'robo', lado: 'mau', x: 4 * CEL, y: 880, a: Math.PI / 2 },
      { tipo: 'dragao', lado: 'mau', x: 3 * CEL, y: 330, a: Math.PI / 2 },
      { tipo: 'gigante', lado: 'mau', x: 3 * CEL + 300, y: 2 * CEL, a: Math.PI }
    ];
    veiculos.forEach(function (v) { v.z = 0; v.rotor = 0; v.passo = 0; v.trans = 0; });
    for (let k = 0; k < 6; k++) { const p = pontoRua(); gente.push(novaPessoa('civil', p.x, p.y)); }
    ajustaGente();
    vista = 'cima'; camYaw = Math.PI / 2;
    cam = { x: 0, y: 0, z: 120, cs: 1, sn: 0, F: 400, hor: 200 };
    held = {}; just = {}; toques = {}; botoes = [];
    joy = { id: null, cx: 0, cy: 0, dx: 0, dy: 0, R: 70, on: false };
    prisao = null; guarda = null; trancada = false;
    modo = 'rua';
    ligaToques();
    banner('🦹 POLÍCIAS E MAUZÕES 🚓', 2600);
    diz('Somos mauzões! Vai ao banco buscar sacos de moedas e leva-os para o esconderijo.', true);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  // quantos polícias e mauzões andam na rua (depende de quem nós somos)
  function ajustaGente() {
    const querPol = eu.papel === 'mau' ? 4 : 2, querMau = eu.papel === 'mau' ? 2 : 3;
    function acerta(papel, quer) {
      const l = gente.filter(function (p) { return p.papel === papel && !p.amigo; });   // os polícias amigos (ex-presos) não contam
      for (let k = l.length; k < quer; k++) {
        let p;
        for (let tent = 0; tent < 20; tent++) { p = pontoRua(); if (dist(p.x, p.y, eu.x, eu.y) > 700) break; }
        const n = novaPessoa(papel, p.x, p.y);
        if (papel === 'policia' && !gente.some(function (g) { return g.simpatico; })) n.simpatico = true;
        gente.push(n);
      }
      for (let k = l.length - 1; k >= quer; k--) {
        const p = l[k];
        if (p.simpatico) continue;
        gente.splice(gente.indexOf(p), 1);
      }
    }
    acerta('policia', querPol);
    acerta('mau', querMau);
    if (!gente.some(function (g) { return g.simpatico; })) {
      const pol = gente.filter(function (g) { return g.papel === 'policia'; });
      if (pol.length) pol[0].simpatico = true;
    }
  }

  /* =====================================================================
     TOQUES (multi-toque, botões desenhados no canvas)
     ===================================================================== */
  let cvEl = null;
  function ptr(e) { return { x: e.clientX, y: e.clientY }; }
  // o main.js não chama S.exit ao voltar ao menu: os toques só contam com este jogo aberto
  function aqui() { return document.body.classList.contains('scene-policias'); }
  function onDown(e) { if (!aqui()) return; if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onMove(e) { if (aqui()) toqueMove(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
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
  function dentroBotao(b, p) {
    if (b.w) return p.x > b.x - b.w / 2 && p.x < b.x + b.w / 2 && p.y > b.y - b.h / 2 && p.y < b.y + b.h / 2;
    return dist(p.x, p.y, b.x, b.y) <= b.r * 1.18;
  }
  function toqueDown(id, p) {
    if (fade) return;
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (dentroBotao(b, p)) {
        toques[id] = { tipo: 'btn', nome: b.nome };
        held[b.nome] = true; just[b.nome] = true;
        sfx('clic');
        return;
      }
    }
    if (modo === 'rua' && p.x < G.W * 0.6 && p.y > G.H * 0.28) {
      toques[id] = { tipo: 'joy' };
      joy.id = id; joy.on = true; joy.cx = p.x; joy.cy = p.y; joy.dx = 0; joy.dy = 0;
      return;
    }
    toques[id] = { tipo: 'tap' };
    if (modo === 'prisao') toquePrisao(p);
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

  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.085, 36, 54), r2 = R * 0.78;
    const out = [];
    const tx = sa.l + 14 + r2, ty = sa.t + 14 + r2;
    if (modo === 'rua') {
      const fx = W - sa.r - 18 - R, fy = H - sa.b - 18 - R;
      out.push({ nome: 'fogo', x: fx, y: fy, r: R, ic: '🔫', cor: '#e63946' });
      out.push({ nome: 'arma', x: fx - R * 2.4, y: fy, r: R * 0.9, cor: '#6c757d', arma: eu.arma });
      if (eu.papel === 'mau') out.push({ nome: 'mascara', x: deitado ? fx - R * 4.7 : fx - R * 2.4, y: deitado ? fy : fy - R * 2.4, r: R * 0.9, cor: '#7b2cbf', mascara: eu.mascara });
      const ac = acaoAtual();
      if (ac) out.push({ nome: 'acao', x: fx, y: fy - R * 2.4, r: R, ic: ac.ic, cor: '#2a9d8f', pisca: true });
      if (eu.veiculo && TRANSFORMA[eu.veiculo.tipo]) {
        const gg = eu.veiculo.tipo === 'gigante';
        out.push({ nome: 'transforma', x: fx - R * 2.4, y: fy - R * (eu.papel === 'mau' && !deitado ? 4.8 : 2.4), r: R * 0.9, ic: gg ? VEIC[eu.veiculo.forma || (eu.veiculo.lado === 'policia' ? 'carrinha' : 'carro')].ic : '🤖', cor: '#ff9f1c', pisca: !gg });
      }
      if (eu.veiculo) out.push({ nome: 'sair', x: fx, y: fy - R * (ac ? 4.8 : 2.4), r: R * 0.9, ic: '🚪', cor: '#bc6c25' });
      out.push({ nome: 'vista', x: tx, y: ty, r: r2, ic: '🎥', cor: '#3d405b', etiqueta: NOMEVISTA[vista] });
    } else if (modo === 'guarda') {
      const fx = W - sa.r - 18 - R, fy = H - sa.b - 18 - R;
      out.push({ nome: 'fogo', x: fx, y: fy, r: R, ic: '🔫', cor: '#e63946', pisca: !!(guarda && guarda.fuga) });
      out.push({ nome: 'arma', x: fx - R * 2.4, y: fy, r: R * 0.9, cor: '#6c757d', arma: eu.arma });
      if (guarda && guarda.maus.length && !guarda.conversa && !(guarda.fuga && guarda.fuga.fase !== 'volta')) out.push({ nome: 'pergunta', x: fx - R * 2.4, y: fy - R * 2.4, r: R * 0.9, ic: '🤝', cor: '#f4a261', pisca: true });
      out.push({ nome: 'tranca', x: fx, y: fy - R * 2.4, r: R, ic: trancada ? '🔒' : '🔓', cor: trancada ? '#2a9d8f' : '#6c757d' });
      out.push({ nome: 'sair', x: tx, y: ty, r: r2, ic: '🚪', cor: '#bc6c25' });
    } else if (modo === 'escolha') {
      const bw = Math.min(W * 0.84, 440), bh = clamp(H * 0.12, 64, 92);
      out.push({ nome: 'serPolicia', x: W / 2, y: H * 0.58, w: bw, h: bh, ic: '👮 Sim! Quero ser polícia', cor: '#1d4e89' });
      out.push({ nome: 'serMau', x: W / 2, y: H * 0.58 + bh + 22, w: bw, h: bh, ic: '🦹 Não, sou mauzão', cor: '#5a189a' });
    }
    botoes = out;
    joy.R = clamp(Math.min(W, H) * 0.14, 55, 82);
    joy.rx = sa.l + 26 + joy.R; joy.ry = H - sa.b - 26 - joy.R;
  }

  /* o que faz o botão de ação aqui (ou nada) */
  function acaoAtual() {
    if (modo !== 'rua') return null;
    const v = eu.veiculo;
    const voa = v && (VEIC[v.tipo].voa || VEIC[v.tipo].gigante);   // lá de cima (ou do robô gigante) não se rouba
    const vp = v ? null : veiculoPerto();
    const entrar = vp ? { ic: VEIC[vp.tipo].ic, o: 'entrar', v: vp } : null;
    if (voa) return null;
    const r = v ? 110 : 80;
    if (eu.papel === 'mau') {
      if (eu.sacos < DIF.SACOS) {
        const loja = [lugares.banco].concat(lugares.lojas).find(function (l) { return dist(eu.x, eu.y, l.x, l.y) < r; });
        if (loja) return { ic: '💰', o: 'roubar', l: loja };
      }
      if (eu.sacos > 0 && dist(eu.x, eu.y, lugares.esconderijo.x, lugares.esconderijo.y) < r) return { ic: '📦', o: 'guardar' };
      if (!v) {
        const sim = gente.find(function (g) { return g.simpatico && dist(g.x, g.y, eu.x, eu.y) < 90; });
        if (sim) return { ic: '👮', o: 'serPolicia', p: sim };
      }
    } else {
      if (!v && dist(eu.x, eu.y, lugares.esconderijo.x, lugares.esconderijo.y) < r) return { ic: '🦹', o: 'serMau' };
      if (!v && dist(eu.x, eu.y, lugares.esquadra.x, lugares.esquadra.y) < r) return { ic: '💂', o: 'guarda' };
    }
    return entrar;
  }
  function veiculoPerto() {
    let best = null, bd = 95;
    veiculos.forEach(function (v) {
      if (v.lado !== eu.papel) return;
      const d = dist(v.x, v.y, eu.x, eu.y);
      if (d < bd) { bd = d; best = v; }
    });
    return best;
  }
  function veiculoErrado() {
    return veiculos.find(function (v) { return v.lado !== eu.papel && dist(v.x, v.y, eu.x, eu.y) < 80; });
  }

  function carregou(n) {
    const I = G.input;
    const teclas = { fogo: 'fire', arma: 'horn', mascara: 'chama', acao: 'campo', vista: 'desliza', sair: 'door' };
    return !!just[n] || !!(teclas[n] && I && I.just && I.just[teclas[n]]);
  }
  function segura(n) {
    const I = G.input;
    if (held[n]) return true;
    return !!(n === 'fogo' && I && I.held && I.held.fire);
  }
  function eixo() {
    const I = G.input;
    let x = joy.on ? joy.dx : 0, y = joy.on ? joy.dy : 0;
    if (I && I.held) {
      if (I.held.left) x -= 1;
      if (I.held.right) x += 1;
      if (I.held.up) y -= 1;
      if (I.held.down) y += 1;
    }
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x: x, y: y };
  }

  /* =====================================================================
     MUDAR DE SÍTIO (com um fundido a preto)
     ===================================================================== */
  function muda(fn) { fade = { t: 0, dur: 1.0, fn: fn, feito: false }; }
  function largaToques() { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; held = {}; toques = {}; }

  function apanhado(quem) {
    if (modo !== 'rua' || fade) return;
    sfx('apito');
    diz('Mãos ao ar! Vais para a prisão.', true);
    banner('🚓 APANHADO! 🚓', 1800);
    if (quem) quem.tonto = 0;
    muda(function () {
      largaToques();
      if (eu.veiculo) saiVeiculo(true);
      devolve(eu.sacos, eu);
      eu.sacos = 0; eu.procurado = 0; eu.tonto = 0;
      stats.prisoes++;
      const oferta = stats.prisoes % 2 === 0 || Math.random() < 0.35;
      prisao = { t: 0, dur: DIF.PRISAO, comeu: false, dormiu: false, oferta: oferta, nham: 0, zzz: 0 };
      modo = 'prisao';
      sfx('prisao');
      diz('A prisão de brincar! Tem cama e comida. Sais daqui a bocadinho.', true);
    });
  }
  function devolve(n, de) {
    if (!n) return;
    stats.devolvidos += n;
    texto('💰 volta ao banco', de.x, de.y - 50, '#ffd60a');
  }
  function saiDaPrisao(policia) {
    muda(function () {
      prisao = null; modo = 'rua'; largaToques();
      const e = lugares.esquadra;
      eu.x = e.x; eu.y = e.y + 40; eu.a = Math.PI / 2; eu.graca = DIF.GRACA; eu.tonto = 0;
      if (policia) viraPolicia(); else { banner('🦹 ESTÁS LIVRE! 🦹', 2000); diz('Estás livre! Continuas a ser mauzão.', true); }
    });
  }
  function viraPolicia() {
    eu.papel = 'policia'; eu.procurado = 0;
    if (eu.sacos) { devolve(eu.sacos, eu); eu.sacos = 0; }
    stats.policia++;
    ajustaGente();
    sfx('suit');
    banner('👮 AGORA ÉS POLÍCIA! 👮', 2400);
    diz('Agora és polícia! Tiraste a máscara. Apanha os mauzões e leva-os para a prisão.', true);
    estrelas(1);
  }
  function viraMau() {
    eu.papel = 'mau'; eu.graca = DIF.GRACA;
    stats.mauzao++;
    ajustaGente();
    sfx('suit');
    banner('🦹 VOLTASTE A SER MAUZÃO! 🦹', 2400);
    diz('Voltaste a ser mauzão! Põe a máscara e vai ao banco.', true);
  }

  /* ---------- veículos ---------- */
  function entraVeiculo(v) {
    eu.veiculo = v; v.ocupado = true;
    eu.x = v.x; eu.y = v.y; eu.a = v.a;
    stats.entradas++;
    sfx(VEIC[v.tipo].voa ? 'whoosh' : 'vroom');
    const quem = v.lado === 'policia' ? 'de polícia' : 'dos mauzões';
    diz('Entraste n' + NOMEV[v.tipo] + ' ' + quem + '!', true);
    texto(VEIC[v.tipo].ic, v.x, v.y - 60, '#ffffff');
  }
  function saiVeiculo(calado) {
    const v = eu.veiculo;
    if (!v) return;
    v.ocupado = false;
    eu.veiculo = null;
    // pousa (o helicóptero e a nave descem para a rua se estiverem por cima de um prédio)
    empurra(v, VEIC[v.tipo].larg * 0.6);
    eu.x = v.x + Math.cos(v.a + Math.PI / 2) * (VEIC[v.tipo].larg / 2 + 26);
    eu.y = v.y + Math.sin(v.a + Math.PI / 2) * (VEIC[v.tipo].larg / 2 + 26);
    empurra(eu, 16);
    eu.a = v.a;
    if (!calado) { const nm = NOMEV[v.tipo]; sfx('door'); diz('Saíste ' + (nm[0] === 'a' ? 'da ' : 'do ') + nm.slice(2) + '.', true); }
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt; stats.tempo += dt;
    falaT = Math.max(0, falaT - dt);
    avisoT = Math.max(0, avisoT - dt);
    layout();
    if (fade) {
      fade.t += dt;
      if (!fade.feito && fade.t >= fade.dur / 2) { fade.feito = true; fade.fn(); }
      if (fade.t >= fade.dur) fade = null;
    }
    textos.forEach(function (t) { t.age += dt; t.y -= 30 * dt; });
    textos = textos.filter(function (t) { return t.age < t.life; });
    if (modo === 'rua') atualizaRua(dt);
    else if (modo === 'prisao') atualizaPrisao(dt);
    else if (modo === 'guarda') atualizaGuarda(dt);
    else if (modo === 'escolha') {
      if (carregou('serPolicia')) { modo = 'saindo'; saiDaPrisao(true); }
      else if (carregou('serMau')) { modo = 'saindo'; saiDaPrisao(false); }
    }
    // os presos (mauzões da rua) saem ao fim de um bocado
    // com a porta trancada, ou connosco de guarda, ficam lá para sempre
    if (!trancada && modo !== 'guarda') presos.forEach(function (p) { p.t -= dt; });
    const livres = presos.filter(function (p) { return p.t <= 0; });
    presos = presos.filter(function (p) { return p.t > 0; });
    livres.forEach(function (p) {
      const e = lugares.esquadra;
      const n = novaPessoa('mau', e.x + rnd(-30, 30), e.y + 30);
      n.mascara = p.mascara; n.arma = p.arma;
      gente.push(n);
    });
    if (livres.length) ajustaGente();
    just = {};
  };

  function atualizaRua(dt) {
    eu.cd = Math.max(0, eu.cd - dt);
    eu.imune = Math.max(0, eu.imune - dt);
    eu.graca = Math.max(0, eu.graca - dt);
    eu.tonto = Math.max(0, eu.tonto - dt);
    eu.efT = Math.max(0, eu.efT - dt);
    if (eu.procurado > 0) {
      eu.procurado -= dt;
      if (eu.procurado <= 0) { eu.procurado = 0; diz('Os polícias já não andam à tua procura.'); }
    }

    // botões
    if (carregou('vista')) {
      vista = VISTAS[(VISTAS.indexOf(vista) + 1) % VISTAS.length];
      stats.vistas++;
      banner('🎥 Vista ' + NOMEVISTA[vista], 1400);
      if (vista === 'frente' || vista === 'tras') camYaw = vista === 'tras' ? eu.a : eu.a + Math.PI;
      if (vista === 'lado') camYaw = -Math.PI / 2;
      diz({ cima: 'Vista de cima.', lado: 'Vista de lado.', frente: 'Vista de frente. Vês a cara!', tras: 'Vista de trás.' }[vista], true);
    }
    if (carregou('arma')) {
      eu.arma = (eu.arma + 1) % ARMAS.length; stats.armas++;
      sfx('pop'); diz('Agora tens ' + ARMAS[eu.arma].nome + '!', true);
      texto(ARMAS[eu.arma].ic, eu.x, eu.y - 60, '#ffffff');
    }
    if (carregou('mascara') && eu.papel === 'mau') {
      eu.mascara = (eu.mascara + 1) % MASCARAS.length; stats.mascaras++;
      sfx('poof'); diz('Agora tens ' + MASCARAS[eu.mascara] + '!', true);
      texto('🎭', eu.x, eu.y - 60, '#ffffff');
    }
    if (carregou('sair') && eu.veiculo) saiVeiculo();
    if (carregou('transforma') && eu.veiculo && TRANSFORMA[eu.veiculo.tipo]) transforma();
    const ac = acaoAtual();
    if (carregou('acao') && ac) fazAcao(ac);
    if (!ac && !eu.veiculo) {
      const vw = veiculoErrado();
      if (vw && avisoT <= 0) { avisoT = 4; diz(vw.lado === 'policia' ? 'Esse é dos polícias!' : 'Esse é dos mauzões!'); }
    }

    // andar
    const ax = eixo();
    const v = eu.veiculo;
    const vel = v ? VEIC[v.tipo].v : DIF.PE_V;
    let mx = 0, my = 0;
    if (eu.tonto <= 0) {
      if (vista === 'cima' || vista === 'lado') {
        mx = ax.x; my = ax.y;
        const m = Math.hypot(mx, my);
        if (m > 0.15) eu.a = lerpAng(eu.a, Math.atan2(my, mx), 1 - Math.exp(-dt * (v ? 6 : 14)));
        if (v && !VEIC[v.tipo].voa && !VEIC[v.tipo].anda && m > 0.15) {
          // os carros andam para onde apontam (viram com jeito)
          mx = Math.cos(eu.a) * m; my = Math.sin(eu.a) * m;
        }
      } else {
        const vira = vista === 'tras' ? ax.x : -ax.x;
        const frente = vista === 'tras' ? -ax.y : ax.y;
        eu.a += vira * dt * (v ? 2.2 : 3.0);
        const f = Math.abs(frente) > 0.15 ? frente : 0;
        mx = Math.cos(eu.a) * f; my = Math.sin(eu.a) * f;
      }
    }
    eu.x += mx * vel * dt; eu.y += my * vel * dt;
    eu.movendo = Math.hypot(mx, my) > 0.15;
    if (eu.movendo) eu.anda += dt * 11;
    if (v) {
      const voa = VEIC[v.tipo].voa;
      v.z += ((voa ? 170 : 0) - v.z) * Math.min(1, dt * 3);
      if (!voa && !VEIC[v.tipo].gigante) empurra(eu, VEIC[v.tipo].larg * 0.55); else {   // o gigante passa por cima dos prédios
        eu.x = clamp(eu.x, 30, MUNDO - 30); eu.y = clamp(eu.y, 30, MUNDO - 30); }
      v.x = eu.x; v.y = eu.y; v.a = eu.a;
      v.rotor += dt * 30;
      if (eu.movendo) v.passo += dt * (VEIC[v.tipo].gigante ? 5 : 11);
      v.movendo = eu.movendo;
      if (G.audio && G.audio.engineSet) G.audio.engineSet(eu.movendo ? 0.6 : 0.25);
    } else {
      empurra(eu, 16);
      if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
    }
    eu.z = v ? v.z : 0;
    veiculos.forEach(function (w) { w.trans = Math.max(0, (w.trans || 0) - dt); if (w !== v) w.movendo = false; });
    veiculos.forEach(function (w) { if (w !== v && w.z > 0) { w.z = Math.max(0, w.z - dt * 120); w.rotor += dt * 10; } });

    // disparar (segurar dispara sempre)
    if (segura('fogo') && eu.cd <= 0 && eu.tonto <= 0) dispara(eu, true);

    atualizaGente(dt);
    atualizaTiros(dt);
    atualizaCamara(dt);
  }

  function fazAcao(ac) {
    if (ac.o === 'entrar') entraVeiculo(ac.v);
    else if (ac.o === 'roubar') {
      eu.sacos++; stats.roubos++;
      eu.procurado = DIF.PROCURADO;
      sfx('sirene');
      texto('💰 +1', eu.x, eu.y - 60);
      banner('🚨 ' + ac.l.ic + ' Saco de moedas! 🚨', 1600);
      diz(eu.sacos >= DIF.SACOS ? 'Já tens três sacos! Leva-os para o esconderijo depressa!' : 'Tiraste um saco de moedas! Os polícias vêm aí!', true);
    } else if (ac.o === 'guardar') {
      const n = eu.sacos;
      eu.sacos = 0; stats.guardados += n; stats.guardadoTotal += n * 100;
      sfx('tada'); estrelas(n);
      texto('📦 +' + n * 100 + ' moedas', eu.x, eu.y - 60);
      banner('📦 ' + n * 100 + ' moedas no esconderijo!', 1800);
      diz('Guardaste ' + (n === 1 ? 'um saco' : n + ' sacos') + ' no esconderijo!', true);
    } else if (ac.o === 'serPolicia') {
      ac.p.a = Math.atan2(eu.y - ac.p.y, eu.x - ac.p.x);
      diz('O polícia simpático diz: queres ser polícia? Tira a máscara!', true);
      viraPolicia();
    } else if (ac.o === 'serMau') viraMau();
    else if (ac.o === 'guarda') entraGuarda();
  }

  /* ---------- disparar ---------- */
  function dispara(p, doEu) {
    const A = ARMAS[p.arma];
    p.cd = A.cd;
    let ang = p.a;
    // mira que ajuda: vira um bocadinho para o mais perto à frente
    const alvos = alvosDe(p);
    let best = null, bd = 480;
    alvos.forEach(function (o) {
      const d = dist(p.x, p.y, o.x, o.y);
      if (d < bd && Math.abs(angDif(p.a, Math.atan2(o.y - p.y, o.x - p.x))) < 0.6) { bd = d; best = o; }
    });
    if (best) ang = Math.atan2(best.y - p.y, best.x - p.x);
    const n = A.id === 'confetes' ? 3 : 1;
    for (let k = 0; k < n; k++) {
      const a = ang + (n > 1 ? (k - 1) * 0.16 : 0);
      const gig = p.eu && eu.veiculo && VEIC[eu.veiculo.tipo].gigante;
      tiros.push({ x: p.x + Math.cos(a) * (gig ? 70 : 24), y: p.y + Math.sin(a) * (gig ? 70 : 24), vx: Math.cos(a) * A.v, vy: Math.sin(a) * A.v, t: 0, vida: A.vida * (gig ? 1.4 : 1),
        arma: A.id, r: A.r * (gig ? 2.2 : 1), cor: A.id === 'tinta' || A.id === 'confetes' ? escolhe(TINTAS) : A.cor, de: p, lado: p.papel, eu: !!doEu, z: p.eu ? (eu.z || 0) + 34 : 34 });
    }
    if (doEu) stats.tiros++;
    sfx(A.id === 'agua' ? 'splash' : A.id === 'espuma' ? 'poof' : A.id === 'confetes' ? 'pop' : 'pew');
  }
  function alvosDe(p) {
    const lado = p.papel;
    const l = gente.filter(function (g) { return g !== p && g.papel !== lado && g.papel !== 'civil' && !(g.simpatico && p.eu); });
    if (!p.eu && eu.papel !== lado && !eu.veiculo) l.push(eu);
    return l;
  }
  function atualizaTiros(dt) {
    tiros.forEach(function (s) {
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.z < 60 && dentroPredio(s.x, s.y)) s.t = s.vida + 1;
    });
    tiros.forEach(function (s) {
      if (s.t > s.vida) return;
      // acerta em alguém?
      const quem = gente.concat([eu]);
      for (let k = 0; k < quem.length; k++) {
        const o = quem[k];
        if (o === s.de) continue;
        if (o.eu && (eu.veiculo && VEIC[eu.veiculo.tipo].voa)) continue;
        if (Math.abs((o.eu ? eu.z : 0) + 34 - s.z) > 70) continue;
        if (dist(s.x, s.y, o.x, o.y) > (o.eu && eu.veiculo ? 46 : 24) + s.r) continue;
        if (o.papel === s.lado && !o.eu && !s.eu) continue;     // não se acerta nos da nossa equipa
        acerta(o, s);
        s.t = s.vida + 1;
        break;
      }
    });
    tiros.forEach(function (s) {
      if (s.t > s.vida && s.t < s.vida + 0.9 && s.arma === 'tinta') manchas.push({ x: s.x, y: s.y, r: rnd(8, 15), cor: s.cor, s: Math.random() * 10 });
    });
    if (manchas.length > 90) manchas.splice(0, manchas.length - 90);
    tiros = tiros.filter(function (s) { return s.t <= s.vida; });
  }
  function acerta(o, s) {
    o.efeito = s.arma; o.efT = 6; o.efCor = s.cor;
    if (s.eu) stats.acertos++;
    if (o.eu) {
      if (eu.veiculo) { texto('splash!', eu.x, eu.y - 50, '#ffffff'); return; }
      if (eu.imune > 0) return;
      eu.tonto = DIF.TONTO_EU; eu.imune = DIF.IMUNE;
      sfx('splash'); texto('💫', eu.x, eu.y - 60, '#ffffff');
      return;
    }
    if (o.papel === 'civil') { sfx('giggle'); texto('hihi!', o.x, o.y - 50, '#ffffff'); o.tonto = 0.8; return; }
    if (o.eu === undefined || !o.eu) {
      o.tonto = DIF.TONTO;
      sfx(s.arma === 'espuma' ? 'poof' : 'splash');
      texto(s.arma === 'agua' ? 'molhado!' : s.arma === 'tinta' ? 'pintado!' : s.arma === 'espuma' ? 'espuma!' : 'confetes!', o.x, o.y - 50, '#ffffff');
      if (s.eu && eu.papel === 'mau' && o.papel === 'policia') eu.procurado = Math.max(eu.procurado, DIF.PROCURADO_TIRO);
    }
  }

  /* ---------- a gente da rua ---------- */
  function andaPara(p, tx, ty, vel, dt) {
    p.pensa -= dt;
    if (p.pensa <= 0 || !p.way) { p.way = rumo(p, tx, ty); p.pensa = 0.25; }
    const dx = p.way.x - p.x, dy = p.way.y - p.y, d = Math.hypot(dx, dy);
    if (d < 6) { p.pensa = 0; p.movendo = false; return dist(p.x, p.y, tx, ty) < 20; }
    const k = Math.min(1, vel * dt / d);
    p.x += dx * k; p.y += dy * k;
    p.a = lerpAng(p.a, Math.atan2(dy, dx), 1 - Math.exp(-dt * 10));
    p.movendo = true; p.anda += dt * vel / 22;
    empurra(p, 14);
    return false;
  }
  function euApanhavel() {
    return eu.papel === 'mau' && eu.procurado > 0 && eu.graca <= 0 && !(eu.veiculo && (VEIC[eu.veiculo.tipo].voa || VEIC[eu.veiculo.tipo].gigante)) && !fade && modo === 'rua';   // ao robô gigante ninguém apanha
  }
  function atualizaGente(dt) {
    const apanhaNpc = [];
    gente.forEach(function (p) {
      p.tonto = Math.max(0, p.tonto - dt);
      p.efT = Math.max(0, p.efT - dt);
      p.cd = Math.max(0, p.cd - dt);
      if (p.procurado > 0) p.procurado -= dt;
      if (p.tonto > 0) { p.movendo = false; return; }
      if (p.papel === 'civil') {
        if (!p.alvo || andaPara(p, p.alvo.x, p.alvo.y, DIF.CIVIL_V, dt)) p.alvo = pontoRua();
      } else if (p.papel === 'policia') {
        // procura o mauzão procurado mais perto
        let alvo = null, bd = DIF.VISTA_POL;
        if (euApanhavel() && !p.simpatico && !p.amigo) { const d = dist(p.x, p.y, eu.x, eu.y); if (d < bd) { bd = d; alvo = eu; } }
        gente.forEach(function (g) {
          if (g.papel !== 'mau' || g.procurado <= 0) return;
          const d = dist(p.x, p.y, g.x, g.y);
          if (d < bd) { bd = d; alvo = g; }
        });
        if (alvo) {
          p.estado = 'persegue';
          andaPara(p, alvo.x, alvo.y, DIF.POL_PERSEGUE * (p.simpatico ? 0.8 : 1), dt);
          const toca = alvo === eu ? (eu.veiculo ? 60 : 38) : 34;
          if (dist(p.x, p.y, alvo.x, alvo.y) < toca) {
            if (alvo === eu) apanhado(p); else apanhaNpc.push({ mau: alvo, por: p });
          } else if (bd < 380 && p.cd <= 0) {
            p.a = Math.atan2(alvo.y - p.y, alvo.x - p.x);
            dispara(p, false); p.cd = rnd(2.4, 3.8);
          }
        } else if (p.amigo && eu.papel === 'policia' && dist(p.x, p.y, eu.x, eu.y) < 900) {
          // o polícia amigo (era um mauzão preso) anda connosco
          p.estado = 'connosco';
          if (dist(p.x, p.y, eu.x, eu.y) > 80) andaPara(p, eu.x - Math.cos(eu.a) * 60, eu.y - Math.sin(eu.a) * 60, DIF.POL_PERSEGUE, dt);
          else p.movendo = false;
        } else {
          p.estado = 'patrulha';
          if (!p.alvo || andaPara(p, p.alvo.x, p.alvo.y, DIF.POL_PATRULHA, dt)) p.alvo = pontoRua();
        }
      } else if (p.papel === 'mau') {
        // o ciclo dos mauzões: loja → saco → esconderijo
        let foge = null;
        if (eu.papel === 'policia' && dist(p.x, p.y, eu.x, eu.y) < 320) foge = eu;
        gente.forEach(function (g) { if (!foge && g.papel === 'policia' && g.estado === 'persegue' && dist(p.x, p.y, g.x, g.y) < 260) foge = g; });
        const vel = foge ? DIF.MAU_FOGE : DIF.MAU_V;
        if (foge && foge === eu && p.cd <= 0 && !eu.veiculo) { p.a = Math.atan2(eu.y - p.y, eu.x - p.x); dispara(p, false); p.cd = rnd(2.8, 4.4); }
        if (p.estado === 'rouba') {
          p.t -= dt; p.movendo = false;
          if (p.t <= 0) { p.sacos = Math.min(3, p.sacos + 1); p.procurado = DIF.PROCURADO; p.estado = 'foge'; if (dist(p.x, p.y, eu.x, eu.y) < 600) { sfx('sirene'); texto('🚨', p.x, p.y - 50, '#ffffff'); } }
        } else if (p.sacos > 0) {
          const e = lugares.esconderijo;
          if (andaPara(p, e.x, e.y, vel, dt)) {
            p.sacos = 0; p.procurado = 0; p.estado = 'anda'; p.alvo = null;
            if (dist(p.x, p.y, eu.x, eu.y) < 700) texto('📦', p.x, p.y - 50, '#ffffff');
          }
        } else {
          if (!p.alvo || p.alvo.tipo === undefined) p.alvo = escolhe([lugares.banco].concat(lugares.lojas));
          if (andaPara(p, p.alvo.x, p.alvo.y, vel, dt)) { p.estado = 'rouba'; p.t = 1.2; p.alvo = null; }
        }
      }
    });
    // nós, polícias, apanhamos um mauzão ao tocar-lhe
    if (eu.papel === 'policia' && modo === 'rua') {
      gente.forEach(function (g) {
        if (g.papel !== 'mau' || (eu.veiculo && VEIC[eu.veiculo.tipo].voa)) return;
        if (dist(g.x, g.y, eu.x, eu.y) < (eu.veiculo ? (VEIC[eu.veiculo.tipo].gigante ? 115 : 62) : 44)) apanhaNpc.push({ mau: g, por: eu });
      });
    }
    apanhaNpc.forEach(function (o) {
      const g = o.mau;
      const i = gente.indexOf(g);
      if (i < 0) return;
      gente.splice(i, 1);
      presos.push(novoPreso(g));
      if (g.sacos) devolve(g.sacos, g);
      if (o.por === eu) {
        stats.apanhados++;
        sfx('algemas'); estrelas(1);
        texto('⛓️ Para a prisão!', g.x, g.y - 50, '#ffffff');
        banner('⛓️ Apanhaste um mauzão!', 1600);
        diz(g.sacos ? 'Apanhaste um mauzão! O dinheiro volta ao banco.' : 'Apanhaste um mauzão! Vai para a prisão.', true);
      } else if (dist(g.x, g.y, eu.x, eu.y) < 700) {
        sfx('algemas'); texto('⛓️', g.x, g.y - 50, '#ffffff');
      }
    });
    if (apanhaNpc.length) ajustaGente();
  }

  /* ---------- prisão ---------- */
  function areasPrisao() {
    const W = G.W, H = G.H, alto = H > W, ch = H * (alto ? 0.66 : 0.78);
    const k = clamp(Math.min(W / 480, H / 560), 0.55, 1.6);
    if (alto) return {
      k: k, chao: ch, alto: true,
      cama: { x: W * 0.03, y: ch - 90 * k, w: 200 * k, h: 90 * k },
      mesa: { x: W * 0.5, y: ch - 110 * k, w: 170 * k, h: 110 * k },
      eu: { x: W * 0.5, y: ch + 80 * k }, guarda: { x: W * 0.86, y: ch + 70 * k }
    };
    return {
      k: k, chao: ch,
      cama: { x: W * 0.05, y: ch - 90 * k, w: 200 * k, h: 90 * k },
      mesa: { x: W * 0.62 - 90 * k, y: ch - 110 * k, w: 180 * k, h: 110 * k },
      eu: { x: W * 0.4, y: ch + 8 * k }, guarda: { x: Math.min(W - 40 * k, W * 0.8 + 150 * k), y: ch + 6 * k }
    };
  }
  function toquePrisao(p) {
    const A = areasPrisao();
    const dentro = function (r) { return p.x > r.x && p.x < r.x + r.w && p.y > r.y - 60 * A.k && p.y < r.y + r.h; };
    if (dentro(A.mesa)) {
      prisao.nham = 1.2; sfx('nham');
      if (!prisao.comeu) { prisao.comeu = true; stats.comeu++; estrelas(1); }
      diz(escolhe(['Que sopa tão boa!', 'Pão quentinho!', 'Um gelado! Nham!']), true);
    } else if (dentro(A.cama)) {
      prisao.zzz = 2; sfx('uuu');
      if (!prisao.dormiu) { prisao.dormiu = true; stats.dormiu++; estrelas(1); }
      diz('Uma soneca na cama da prisão.', true);
    } else {
      diz('O guarda diz: portas-te bem? Já sais!', false);
    }
  }
  function atualizaPrisao(dt) {
    prisao.t += dt;
    prisao.nham = Math.max(0, prisao.nham - dt);
    prisao.zzz = Math.max(0, prisao.zzz - dt);
    if (prisao.t >= prisao.dur && !fade) {
      if (prisao.oferta) {
        modo = 'escolha'; sfx('ping');
        diz('O guarda diz: portaste-te bem! Queres ser polícia?', true);
      } else { modo = 'saindo'; saiDaPrisao(false); }
    }
  }

  /* =====================================================================
     DE GUARDA À PRISÃO — ideia do Isaac (2026-12-08): "estar fora da prisão com a pistola à
     frente para ele não sair nunca mais da prisão... os maus dois".
     Somos polícia, ficamos do lado de fora das grades com a pistola. Os mauzões lá dentro dormem,
     comem e jogam às cartas. De vez em quando um tenta sair pela porta: um esguicho e ele volta
     para dentro a dizer "Está bem, está bem!". 🔒 tranca a porta: assim ninguém tenta fugir e
     ficam lá para sempre (também depois de sairmos). Se ninguém disparar, ele foge para a rua e
     é só ir apanhá-lo outra vez. Nunca há derrota.
     ===================================================================== */
  const ATIVIDADES = ['dorme', 'come', 'cartas'];
  function novoPreso(g) {
    return { t: DIF.PRISAO_NPC, mascara: g ? g.mascara : Math.floor(Math.random() * MASCARAS.length), arma: g ? g.arma : Math.floor(Math.random() * ARMAS.length),
      pele: g && g.pele ? g.pele : escolhe(PELES), atv: escolhe(ATIVIDADES), x: 0, anda: 0, molhado: 0, fala: 0, efeito: null, efT: 0 };
  }
  function areasGuarda() {
    const W = G.W, H = G.H, alto = H > W;
    const k = clamp(Math.min(W / 520, H / 560), 0.55, 1.6);
    const ch = H * (alto ? 0.66 : 0.8);
    const grade = W * (alto ? 0.6 : 0.64);
    return { k: k, chao: ch, grade: grade, porta: grade, eu: W * (alto ? 0.82 : 0.82),
      cama: W * 0.04, mesa: grade * 0.62, sitios: { dorme: W * 0.04 + 100 * k, come: grade * 0.62 - 30 * k, cartas: grade * 0.62 + 40 * k } };
  }
  // cada mauzão tem o seu lugar (à mesa ficam um de cada lado)
  function sitio(A, m) {
    const i = Math.max(0, presos.indexOf(m));
    if (m.atv === 'dorme') return A.sitios.dorme;
    if (m.atv === 'ouve') return A.grade - 60 * A.k;   // vem às grades ouvir o que lhe perguntamos
    return clamp(A.mesa + (i % 2 ? 95 : -45) * A.k + Math.floor(i / 2) * 20 * A.k, 40 * A.k, A.grade - 70 * A.k);   // nunca em cima das grades
  }
  function entraGuarda() {
    muda(function () {
      largaToques();
      // os maus dois: se a prisão tiver menos de dois, chega mais um (de brincar)
      while (presos.length < 2) presos.push(novoPreso(null));
      const A = areasGuarda();
      guarda = { t: 0, cd: rnd(3, 5), fuga: null, jatos: [], troca: 6, maus: presos, conversa: null, proxSim: Math.random() < 0.5, forca: null };
      // não podem fazer os dois a mesma coisa à mesma hora (a não ser as cartas, que é a dois)
      guarda.maus.forEach(function (m, i) { m.atv = i === 0 ? 'dorme' : 'cartas'; m.x = sitio(A, m); m.efT = 0; });
      modo = 'guarda'; stats.guardaVezes++;
      eu.a = Math.PI;
      diz(trancada ? 'A porta está trancada. Os mauzões ficam lá para sempre!' : 'Estás de guarda à prisão! Se um mauzão tentar sair, dá-lhe um esguicho!', true);
      banner('💂 DE GUARDA À PRISÃO', 2000);
    });
  }
  function saiGuarda() {
    muda(function () {
      guarda = null; modo = 'rua'; largaToques();
      const e = lugares.esquadra;
      eu.x = e.x; eu.y = e.y + 40; eu.a = Math.PI / 2;
      if (trancada) diz('A prisão fica trancada. Os mauzões ficam lá dentro.', true);
    });
  }
  function atualizaGuarda(dt) {
    const A = areasGuarda(), k = A.k;
    guarda.t += dt;
    eu.cd = Math.max(0, eu.cd - dt);
    guarda.maus = presos;
    guarda.maus.forEach(function (m) { m.efT = Math.max(0, m.efT - dt); m.fala = Math.max(0, m.fala - dt); if (m.x === 0) { m.atv = escolhe(ATIVIDADES); m.x = sitio(A, m); } });
    if (carregou('sair')) { saiGuarda(); return; }
    if (carregou('arma')) { eu.arma = (eu.arma + 1) % ARMAS.length; stats.armas++; sfx('pop'); diz('Agora tens ' + ARMAS[eu.arma].nome + '!', true); }
    if (carregou('tranca')) {
      trancada = !trancada; sfx(trancada ? 'algemas' : 'door');
      diz(trancada ? 'Porta trancada! Ficam lá dentro para sempre.' : 'Porta destrancada.', true);
      if (trancada && guarda.fuga && !guarda.fuga.amigo) voltaParaDentro(guarda.fuga.m, false);
    }
    if (carregou('pergunta') && !guarda.conversa && guarda.maus.length && !(guarda.fuga && guarda.fuga.fase !== 'volta')) pergunta();
    if (guarda.conversa) atualizaConversa(dt);
    // disparar através das grades
    if (segura('fogo') && eu.cd <= 0) {
      const Ar = ARMAS[eu.arma];
      eu.cd = Ar.cd; stats.tiros++;
      const n = Ar.id === 'confetes' ? 3 : 1;
      for (let q = 0; q < n; q++) guarda.jatos.push({ x: A.eu - 40 * k, y: A.chao - (66 + (q - (n - 1) / 2) * 8) * k, v: Ar.v * k, arma: Ar.id, r: Ar.r * k, cor: Ar.id === 'tinta' || Ar.id === 'confetes' ? escolhe(TINTAS) : Ar.cor, t: 0 });
      sfx(Ar.id === 'agua' ? 'splash' : Ar.id === 'espuma' ? 'poof' : Ar.id === 'confetes' ? 'pop' : 'pew');
    }
    guarda.jatos.forEach(function (j) {
      j.t += dt; j.x -= j.v * dt;
      const f = guarda.fuga;
      if (f && j.x < f.m.x + 18 * k && j.x > f.m.x - 30 * k) { j.t = 9; travaFuga(f.m, j); }
    });
    guarda.jatos = guarda.jatos.filter(function (j) { return j.t < 1.2 && j.x > -40; });
    // o que fazem lá dentro
    guarda.troca -= dt;
    if (guarda.troca <= 0) {
      guarda.troca = rnd(5, 8);
      const quietos = guarda.maus.filter(function (m) { return (!guarda.fuga || guarda.fuga.m !== m) && (!guarda.conversa || guarda.conversa.m !== m); });
      if (quietos.length) { const m = escolhe(quietos); m.atv = escolhe(ATIVIDADES); m.alvoX = sitio(A, m); }
    }
    guarda.maus.forEach(function (m) {
      if (guarda.fuga && guarda.fuga.m === m) return;
      if (m.alvoX != null) {
        const d = m.alvoX - m.x;
        if (Math.abs(d) < 3) { m.alvoX = null; m.movendo = false; }
        else { m.x += Math.sign(d) * Math.min(Math.abs(d), 70 * k * dt); m.movendo = true; m.anda += dt * 9; m.dir = Math.sign(d); }
      }
    });
    // alguém tenta fugir?
    if (!trancada && !guarda.fuga && !guarda.conversa && guarda.maus.length) {
      guarda.cd -= dt;
      if (guarda.cd <= 0) {
        const m = escolhe(guarda.maus);
        guarda.fuga = { m: m, fase: 'vai', t: 0 }; m.alvoX = null;
        sfx('guincho'); diz('Olha! Um mauzão quer fugir! Dispara!', true);
      }
    }
    const f = guarda.fuga;
    if (f) {
      const m = f.m; f.t += dt;
      if (f.fase === 'vai') {
        m.x += 62 * k * dt; m.movendo = true; m.anda += dt * 9; m.dir = 1;
        if (m.x >= A.porta - 24 * k) { f.fase = 'abre'; f.t = 0; sfx('door'); }
      } else if (f.fase === 'abre') {
        m.movendo = false;
        if (f.t > 1.4) { f.fase = 'sai'; f.t = 0; }
      } else if (f.fase === 'sai') {
        m.x += 80 * k * dt; m.movendo = true; m.anda += dt * 10;
        if (m.x > A.porta + 70 * k) fugiu(m);
      } else if (f.fase === 'volta') {
        m.x -= 90 * k * dt; m.movendo = true; m.anda += dt * 10; m.dir = -1;
        if (m.x <= m.alvoX || f.t > 4) { m.movendo = false; m.alvoX = null; guarda.fuga = null; guarda.cd = rnd(5, 9); }
      }
    }
  }
  /* ---------- "Portaste-te bem! Queres ser polícia?" — ideia do Isaac (2026-12-08) ----------
     O nosso polícia pergunta a um preso. Ele responde à vez (sim, não, sim...), começando ao
     calhas: SIM veste a farda e o boné, sai pela porta e fica polícia amigo que anda connosco;
     NÃO diz "Ainda não!" e fica na prisão, bem-disposto. Pode-se perguntar outra vez. */
  function pergunta() {
    const quietos = guarda.maus.filter(function (m) { return !guarda.fuga || guarda.fuga.m !== m; });
    if (!quietos.length) return;
    // pergunta-se primeiro a quem há mais tempo não se pergunta
    quietos.sort(function (a, b) { return (a.perguntado || 0) - (b.perguntado || 0); });
    const m = quietos[0];
    m.perguntado = tempo;
    stats.perguntas++;
    guarda.conversa = { m: m, fase: 'pergunta', t: 0 };
    m.atv = 'ouve'; m.alvoX = sitio(areasGuarda(), m);
    sfx('ping');
    diz('Portaste-te bem! Queres ser polícia?', true);
  }
  function atualizaConversa(dt) {
    const cv = guarda.conversa, m = cv.m;
    cv.t += dt;
    if (cv.fase === 'pergunta' && cv.t > 2.2) {
      const sim = guarda.forca != null ? guarda.forca : guarda.proxSim;
      guarda.forca = null;
      guarda.proxSim = !sim;
      cv.fase = 'resposta'; cv.t = 0; cv.sim = sim;
      m.fala = 2.4; m.falaTxt = sim ? 'Sim! Quero ser polícia!' : 'Ainda não!';
      if (sim) {
        sfx('suit'); m.policia = true; estrelas(1);
        diz('Sim! Quero ser polícia! Vou vestir a farda.', true);
      } else {
        sfx('giggle');
        diz('Ainda não! Fico aqui mais um bocadinho.', true);
      }
    } else if (cv.fase === 'resposta' && cv.t > 2.4) {
      guarda.conversa = null;
      if (!cv.sim) { m.atv = escolhe(ATIVIDADES); m.alvoX = sitio(areasGuarda(), m); }   // volta ao que estava a fazer, bem-disposto
      if (cv.sim) {
        // sai pela porta, já de farda (abrimos nós a porta, mesmo trancada)
        guarda.fuga = { m: m, fase: 'vai', t: 0, amigo: true };
      }
    }
  }
  function travaFuga(m, j) {
    const f = guarda.fuga;
    if (!f || f.fase === 'volta' || f.amigo) return;
    m.efeito = j.arma; m.efT = 4; m.efCor = j.cor;
    stats.fugasTravadas++; estrelas(1);
    sfx('splash');
    voltaParaDentro(m, true);
  }
  function voltaParaDentro(m, molhado) {
    const A = areasGuarda();
    m.fala = 2.2; m.falaTxt = null;
    diz(molhado ? 'Está bem, está bem! Eu volto para dentro!' : 'Está bem, está bem! Já não saio!', true);
    m.atv = escolhe(ATIVIDADES); m.alvoX = sitio(A, m);
    guarda.fuga = { m: m, fase: 'volta', t: 0 };
  }
  function fugiu(m) {
    const i = presos.indexOf(m);
    if (i >= 0) presos.splice(i, 1);
    const e = lugares.esquadra;
    if (guarda.fuga && guarda.fuga.amigo) {
      const n = novaPessoa('policia', e.x + rnd(-30, 30), e.y + 30);
      n.amigo = true; n.pele = m.pele; n.arma = m.arma;
      gente.push(n);
      stats.novosPolicias++;
      guarda.fuga = null; guarda.cd = rnd(5, 9);
      sfx('tada'); banner('👮 Mais um polícia amigo!', 1800);
      diz('Agora é polícia como tu! Vai andar contigo pela cidade.', true);
      if (!presos.length) saiGuarda();
      return;
    }
    const n = novaPessoa('mau', e.x + rnd(-30, 30), e.y + 30);
    n.mascara = m.mascara; n.arma = m.arma; n.pele = m.pele;
    gente.push(n);
    stats.fugiram++;
    guarda.fuga = null; guarda.cd = rnd(5, 9);
    sfx('whoosh'); banner('🏃 Fugiu um! Vai apanhá-lo!', 1800);
    diz('Fugiu um mauzão! Vai à rua e apanha-o outra vez.', true);
    if (!presos.length) saiGuarda();
  }
  function desenhaGuarda(c, t) {
    const W = G.W, H = G.H, A = areasGuarda(), k = A.k;
    // a cela, por dentro, com riscas na parede
    c.fillStyle = '#ffe8a3'; c.fillRect(0, 0, A.grade, A.chao);
    c.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = 0; x < A.grade; x += 60 * k) c.fillRect(x, 0, 28 * k, A.chao);
    // o corredor, cá fora, onde estamos nós
    c.fillStyle = '#cfd8e3'; c.fillRect(A.grade, 0, W - A.grade, A.chao);
    c.fillStyle = '#d4a373'; c.fillRect(0, A.chao, W, H - A.chao);
    // janela da cela e a TV
    const jx = A.grade * 0.35, jy = A.chao - 320 * k;
    caixa(c, jx, jy, 100 * k, 76 * k, '#90e0ef'); circ(c, jx + 74 * k, jy + 22 * k, 10 * k, '#ffd60a');
    for (let q = 1; q < 4; q++) caixa(c, jx + q * 25 * k - 3 * k, jy, 6 * k, 76 * k, TINTAS[q]);
    // cama
    const cx = A.cama, cy = A.chao - 80 * k, cw = 190 * k;
    caixa(c, cx, cy + 28 * k, cw, 34 * k, '#8d6e63'); caixa(c, cx, cy - 16 * k, 12 * k, 96 * k, '#6d4c41');
    rr(c, cx + 12 * k, cy + 12 * k, cw - 14 * k, 26 * k, 10 * k); c.fillStyle = '#4361ee'; c.fill();
    rr(c, cx + 16 * k, cy, 46 * k, 18 * k, 8 * k); c.fillStyle = '#ffffff'; c.fill();
    // os mauzões (atrás da mesa os que estão sentados)
    const mx = A.mesa;
    const baloes = [];   // os balões desenham-se no fim, por cima das grades e do cadeado
    guarda.maus.forEach(function (m) {
      const p = { papel: m.policia ? 'policia' : 'mau', mascara: m.mascara, arma: m.arma, pele: m.pele, movendo: !!m.movendo, anda: m.anda, efeito: m.efeito, efT: m.efT, efCor: m.efCor, tonto: 0, sacos: 0 };
      const fugindo = guarda.fuga && guarda.fuga.m === m;
      c.save();
      const quieto = !fugindo && m.alvoX == null;
      if (quieto && m.atv === 'dorme') {
        // deitado na cama, a dormir
        c.translate(cx + cw - 16 * k, cy + 18 * k); c.rotate(-Math.PI / 2); c.scale(1.5 * k, 1.5 * k);   // pés à direita, cabeça na almofada
        desenhaBoneco(c, p, 'frente', t);
        c.restore();
        c.font = Math.round(24 * k) + 'px sans-serif'; c.textAlign = 'center';
        c.fillText('💤', cx + 30 * k + Math.sin(t * 2) * 6 * k, cy - 30 * k - ((t * 20) % 30) * k);
        rr(c, cx + 70 * k, cy + 8 * k, cw - 72 * k, 28 * k, 10 * k); c.fillStyle = '#4361ee'; c.fill();
        return;
      }
      c.translate(m.x, A.chao + (quieto ? -10 * k : 0)); c.scale(2 * k, 2 * k);
      if (fugindo || m.movendo) { if ((m.dir || 1) < 0) c.scale(-1, 1); desenhaBoneco(c, p, 'lado', t); }
      else desenhaBoneco(c, p, 'frente', t);
      c.restore();
      if (m.fala > 0) baloes.push(m);
      if (quieto && m.atv === 'cartas') {
        c.save(); c.translate(m.x, A.chao - 98 * k);
        const ab = Math.sin(t * 3 + m.mascara) * 0.2;
        for (let q = 0; q < 3; q++) { c.save(); c.rotate(-0.4 + q * 0.4 + ab); caixa(c, -6 * k, -22 * k, 12 * k, 18 * k, '#ffffff'); c.fillStyle = q === 1 ? '#e63946' : '#111'; c.font = Math.round(9 * k) + 'px sans-serif'; c.textAlign = 'center'; c.fillText(q === 1 ? '♥' : '♠', 0, -10 * k); c.restore(); }
        c.restore();
      }
      if (quieto && m.atv === 'come') {
        c.font = Math.round(22 * k) + 'px sans-serif'; c.textAlign = 'center';
        c.fillText(Math.floor(t * 2) % 2 ? '😋' : '🍲', m.x + 26 * k, A.chao - 110 * k);
      }
    });
    // a mesa (à frente de quem está sentado)
    caixa(c, mx - 70 * k, A.chao - 70 * k, 190 * k, 12 * k, '#a47148');
    caixa(c, mx - 60 * k, A.chao - 58 * k, 10 * k, 58 * k, '#7f5539'); caixa(c, mx + 100 * k, A.chao - 58 * k, 10 * k, 58 * k, '#7f5539');
    c.font = Math.round(26 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom';
    c.fillText('🍞', mx - 40 * k, A.chao - 68 * k); c.fillText('🍦', mx + 90 * k, A.chao - 68 * k);
    for (let q = 0; q < 4; q++) caixa(c, mx + (q * 12 - 4) * k, A.chao - 74 * k, 9 * k, 4 * k, q % 2 ? '#ffffff' : '#e63946');
    // as grades, com a porta (abre quando alguém a empurra)
    const top = A.chao - 380 * k, pw = 90 * k;
    const f = guarda.fuga, aberta = f && (f.fase === 'abre' || f.fase === 'sai') ? Math.min(1, f.fase === 'sai' ? 1 : f.t / 1.2) : 0;
    caixa(c, A.grade - pw / 2 - 16 * k, top, 12 * k, A.chao - top, '#6c757d');
    caixa(c, A.grade + pw / 2 + 4 * k, top, 12 * k, A.chao - top, '#6c757d');
    // porta com barras (vista de lado: encolhe quando abre)
    const dw = pw * (1 - aberta * 0.85);
    c.save(); c.translate(A.grade, 0);
    for (let q = 0; q < 5; q++) caixa(c, -4 * k + (q - 2) * dw / 5, top + 40 * k, 7 * k, A.chao - top - 40 * k, trancada ? '#2a9d8f' : '#adb5bd');
    caixa(c, -dw / 2 - 4 * k, top + 40 * k, dw + 8 * k, 9 * k, '#495057');
    caixa(c, -dw / 2 - 4 * k, A.chao - 70 * k, dw + 8 * k, 9 * k, '#495057');
    if (trancada) { c.font = Math.round(34 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🔒', 0, A.chao - 150 * k); }
    c.restore();
    caixa(c, 0, top - 16 * k, W, 16 * k, '#495057');
    // os esguichos
    guarda.jatos.forEach(function (j) { desenhaTiroCima(c, { x: j.x, y: j.y, vx: -j.v, vy: 0, r: j.r, cor: j.cor, arma: j.arma, z: 34 }, t); });
    // nós, cá fora, com a pistola à frente
    const meu = { papel: 'policia', arma: eu.arma, pele: eu.pele, movendo: false, efT: 0, tonto: 0, sacos: 0 };
    c.save(); c.translate(A.eu, A.chao + 4 * k); c.scale(-2.1 * k, 2.1 * k); desenhaBoneco(c, meu, 'lado', t); c.restore();
    // letreiro
    c.textAlign = 'center'; c.textBaseline = 'middle';
    baloes.forEach(function (m) {
      c.font = 'bold ' + Math.round(16 * k + 4) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const txt = m.falaTxt || 'Está bem, está bem!', tw = c.measureText(txt).width + 20, by = A.chao - 175 * k;
      const bx = clamp(m.x, tw / 2 + 6, W - tw / 2 - 6);
      rr(c, bx - tw / 2, by - 18, tw, 36, 14); c.fillStyle = '#ffffff'; c.fill();
      c.fillStyle = '#5a189a'; c.fillText(txt, bx, by + 1);
    });
    // o nosso balão quando perguntamos
    if (guarda.conversa && guarda.conversa.fase === 'pergunta') {
      c.font = 'bold ' + Math.round(14 * k + 4) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const l1 = 'Portaste-te bem!', l2 = 'Queres ser polícia?';
      const bw = Math.max(c.measureText(l1).width, c.measureText(l2).width) + 24, by = A.chao - 215 * k;
      const bx = clamp(A.eu - 20 * k, bw / 2 + 6, W - bw / 2 - 6);
      rr(c, bx - bw / 2, by - 30, bw, 60, 16); c.fillStyle = '#ffffff'; c.fill();
      c.beginPath(); c.moveTo(bx - 8, by + 28); c.lineTo(bx + 8, by + 28); c.lineTo(bx + 4, by + 42); c.closePath(); c.fill();
      c.fillStyle = '#1d4e89'; c.fillText(l1, bx, by - 11); c.fillText(l2, bx, by + 13);
    }
    const amigoSai = f && f.amigo;
    const ty = sa.t + 150, msg = amigoSai ? '👮 Vai ser polícia!' : trancada ? '🔒 Ficam lá para sempre!' : f && f.fase !== 'volta' ? '🔫 Dispara! Ele quer fugir!' : '💂 De guarda: ' + guarda.maus.length + ' mauzões';
    c.font = 'bold ' + Math.round(clamp(W / 24, 15, 24)) + 'px sans-serif';
    const tw = c.measureText(msg).width + 36;
    rr(c, W / 2 - tw / 2, ty - 24, tw, 48, 24);
    c.fillStyle = f && !f.amigo && f.fase !== 'volta' && Math.floor(t * 4) % 2 ? 'rgba(230,57,70,0.9)' : 'rgba(0,0,0,0.55)'; c.fill();
    c.fillStyle = '#ffffff'; c.fillText(msg, W / 2, ty);
  }

  /* =====================================================================
     CÂMARA (pseudo-3D)
     ===================================================================== */
  function atualizaCamara(dt) {
    if (vista === 'cima') return;
    const W = G.W, H = G.H;
    cam.F = Math.max(W, H * 0.8) * 0.78;
    let alvoYaw, d, z;
    if (vista === 'lado') { const gig = eu.veiculo && VEIC[eu.veiculo.tipo].gigante; alvoYaw = -Math.PI / 2; d = gig ? 680 : 330; z = gig ? 250 : 120; cam.hor = H * 0.36; }
    else { alvoYaw = vista === 'tras' ? eu.a : eu.a + Math.PI; const gig = eu.veiculo && VEIC[eu.veiculo.tipo].gigante; d = gig ? 600 : eu.veiculo ? 360 : 300; z = gig ? 250 : eu.veiculo ? 135 : 110; cam.hor = H * 0.36; }
    camYaw = lerpAng(camYaw, alvoYaw, 1 - Math.exp(-dt * 4));
    cam.cs = Math.cos(camYaw); cam.sn = Math.sin(camYaw);
    cam.x = eu.x - cam.cs * d; cam.y = eu.y - cam.sn * d;
    cam.z = z + (eu.z || 0) * 0.85;
    cam.d = d;
  }

  /* =====================================================================
     DESENHAR — os bonecos
     ===================================================================== */
  function desenhaArma(c, i, k) {
    c.save(); c.scale(k, k);
    if (i === 0) {          // água
      caixa(c, 2, 2, 7, 11, '#0077b6');
      rr(c, 0, -7, 26, 9, 4); c.fillStyle = '#4cc9f0'; c.fill();
      caixa(c, 26, -5, 7, 4, '#ffb703');
      circ(c, 11, -11, 6, '#fb8500');
    } else if (i === 1) {   // tinta
      caixa(c, 2, 2, 7, 11, '#386641');
      rr(c, 0, -7, 26, 9, 3); c.fillStyle = '#80b918'; c.fill();
      caixa(c, 26, -5, 6, 5, '#333');
      circ(c, 6, -11, 4, '#e63946'); circ(c, 13, -12, 4, '#ffbe0b'); circ(c, 20, -11, 4, '#3a86ff');
    } else if (i === 2) {   // espuma
      caixa(c, 3, 2, 8, 11, '#e85d04');
      rr(c, 0, -9, 28, 12, 5); c.fillStyle = '#ffd60a'; c.fill();
      circ(c, 31, -3, 8, '#ffffff'); circ(c, 31, -3, 4, '#caf0f8');
      circ(c, 38, -10, 4, 'rgba(255,255,255,0.9)');
    } else {                // confetes
      caixa(c, 2, 2, 7, 11, '#3c096c');
      c.beginPath(); c.moveTo(0, -4); c.lineTo(28, -11); c.lineTo(28, 9); c.lineTo(0, 3); c.closePath(); c.fillStyle = '#9d4edd'; c.fill();
      for (let q = 0; q < 6; q++) caixa(c, 30 + (q % 3) * 3, -9 + q * 3, 3, 3, TINTAS[q]);
    }
    c.restore();
  }

  // cabeça vista de frente / de trás / de lado, centrada em (0,0), raio 10
  function desenhaCabeca(c, p, orient, t) {
    const pol = p.papel === 'policia', mau = p.papel === 'mau';
    const pele = p.pele || '#f1c27d';
    if (orient === 'costas') {
      circ(c, 0, 0, 10, pele);
      c.beginPath(); c.arc(0, -1, 10.5, Math.PI * 1.05, Math.PI * 1.95 + 0.6); c.lineTo(0, 4); c.closePath(); c.fillStyle = '#5c3d2e'; c.fill();
      if (mau && !pol) {
        if (p.mascara === 0) { circ(c, 0, 3, 3, '#d62828'); caixa(c, -2, 4, 2, 6, '#d62828'); caixa(c, 1, 4, 2, 5, '#d62828'); }
        if (p.mascara === 1) { caixa(c, -10, -3, 20, 3, '#111'); circ(c, 0, -2, 2.5, '#111'); }
        if (p.mascara === 2) { c.beginPath(); c.arc(0, -1, 11, Math.PI, 0); c.fillStyle = '#264653'; c.fill(); caixa(c, -11, -2, 22, 4, '#2a9d8f'); circ(c, 0, -12, 4, '#e9c46a'); }
        if (p.mascara === 3) caixa(c, -10, -3, 20, 2, '#111');
        if (p.mascara === 4) { circ(c, -9, -4, 4, '#ff006e'); circ(c, 9, -4, 4, '#3a86ff'); circ(c, 0, -10, 4, '#ffbe0b'); }
      }
      if (pol) { c.beginPath(); c.arc(0, -3, 11, Math.PI, 0); c.fillStyle = '#14213d'; c.fill(); caixa(c, -11, -4, 22, 3, '#0b132b'); }
      return;
    }
    const lado = orient === 'lado';
    circ(c, 0, 0, 10, pele);
    if (lado) { circ(c, 9.5, 1, 2.6, pele); }
    // cabelo
    c.beginPath(); c.arc(lado ? -1 : 0, -2, 10.4, Math.PI * 1.02, Math.PI * 1.98); c.fillStyle = '#5c3d2e'; c.fill();
    // olhos (sempre à vista!) e boca
    const ex = lado ? [5] : [-4, 4];
    ex.forEach(function (x) { circ(c, x, -1, 2.4, '#ffffff'); circ(c, x + (lado ? 0.8 : 0), -0.8, 1.3, '#1b1b1b'); });
    const tapada = mau && (p.mascara === 0);
    if (!tapada) {
      c.strokeStyle = '#7a3e2b'; c.lineWidth = 1.4; c.beginPath();
      if (lado) c.arc(5, 4, 2.5, 0.2, 1.5); else c.arc(0, 4, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
      c.stroke();
    }
    if (mau) {
      if (p.mascara === 0) {        // lenço na boca (os olhos à vista)
        c.beginPath();
        if (lado) { c.moveTo(-3, 1); c.lineTo(12, 1); c.lineTo(9, 9); c.lineTo(0, 9); }
        else { c.moveTo(-10.5, 1); c.lineTo(10.5, 1); c.lineTo(8, 7); c.lineTo(0, 12); c.lineTo(-8, 7); }
        c.closePath(); c.fillStyle = '#d62828'; c.fill();
        c.fillStyle = '#ffffff';
        [[-5, 4], [0, 7], [5, 4], [0, 3]].forEach(function (q) { if (!lado || q[0] >= 0) circ(c, q[0] + (lado ? 2 : 0), q[1], 1, '#ffffff'); });
      } else if (p.mascara === 1) { // máscara de olhos
        c.fillStyle = '#111';
        if (lado) { rr(c, 0, -4, 12, 6, 3); c.fill(); }
        else { rr(c, -11, -4.5, 22, 7, 3.5); c.fill(); }
        ex.forEach(function (x) { circ(c, x, -1, 2.4, '#ffffff'); circ(c, x + (lado ? 0.8 : 0), -0.8, 1.3, '#1b1b1b'); });
      } else if (p.mascara === 2) { // gorro
        c.beginPath(); c.arc(lado ? -1 : 0, -3, 11, Math.PI, 0); c.fillStyle = '#264653'; c.fill();
        caixa(c, lado ? -12 : -11, -5, lado ? 23 : 22, 4, '#2a9d8f');
        circ(c, 0, -14, 4, '#e9c46a');
      } else if (p.mascara === 3) { // óculos e bigode
        c.strokeStyle = '#111'; c.lineWidth = 1.8;
        ex.forEach(function (x) { c.beginPath(); c.arc(x, -1, 3.8, 0, TAU); c.fillStyle = 'rgba(144,224,239,0.45)'; c.fill(); c.stroke(); });
        if (!lado) { c.beginPath(); c.moveTo(-0.5, -1); c.lineTo(0.5, -1); c.stroke(); }
        c.fillStyle = '#4a2c1d'; c.beginPath();
        if (lado) c.ellipse(7, 3.5, 4, 1.8, 0, 0, TAU); else { c.ellipse(-3, 3.2, 3.6, 1.8, -0.2, 0, TAU); c.ellipse(3, 3.2, 3.6, 1.8, 0.2, 0, TAU); }
        c.fill();
      } else if (p.mascara === 4) { // nariz de palhaço
        circ(c, -10, -4, 4, '#ff006e'); circ(c, 10, -4, 4, '#3a86ff'); circ(c, lado ? -6 : 0, -11, 4, '#ffbe0b');
        circ(c, lado ? 10 : 0, 1.5, 3, '#ef233c');
      }
    }
    if (pol) {                       // boné de polícia
      c.beginPath(); c.arc(lado ? -1 : 0, -4, 11, Math.PI, 0); c.fillStyle = '#14213d'; c.fill();
      if (lado) caixa(c, 2, -5, 13, 3, '#0b132b'); else caixa(c, -12, -5, 24, 3.5, '#0b132b');
      circ(c, lado ? 3 : 0, -9, 2.4, '#ffd60a');
    }
  }

  // boneco em pé (pés em 0,0, cabeça em -56); orient: 'frente', 'costas', 'lado' (a olhar para +x)
  function desenhaBoneco(c, p, orient, t) {
    const pol = p.papel === 'policia', mau = p.papel === 'mau';
    const sw = p.movendo ? Math.sin(p.anda) : 0;
    elip(c, 0, 0, 16, 5, 'rgba(0,0,0,0.22)');
    const calca = pol ? '#14213d' : mau ? '#2b2d42' : '#3a506b';
    const lado = orient === 'lado';
    const corpoW = lado ? 9 : 13;
    // pernas
    if (lado) {
      [1, -1].forEach(function (s) {
        c.save(); c.translate(0, -26); c.rotate(sw * 0.45 * s);
        caixa(c, -3.5, 0, 7, 24, calca); caixa(c, -3.5, 22, 10, 4, '#222');
        c.restore();
      });
    } else {
      caixa(c, -9, -26 - Math.max(0, sw) * 3, 7, 26 - Math.max(0, sw) * 3, calca);
      caixa(c, 2, -26 + Math.min(0, sw) * 3, 7, 26 + Math.min(0, sw) * 3, calca);
      caixa(c, -10, -4 - Math.max(0, sw) * 3, 9, 4, '#222'); caixa(c, 1, -4 + Math.min(0, sw) * 3, 9, 4, '#222');
    }
    // sacos às costas (de trás veem-se bem; de lado espreitam)
    if (p.sacos && orient !== 'frente') {
      for (let k = 0; k < p.sacos; k++) {
        const sx = lado ? -12 - k * 4 : (k - (p.sacos - 1) / 2) * 11, sy = -36 - k * 3;
        circ(c, sx, sy, 9, '#a47148'); caixa(c, sx - 3, sy - 12, 6, 4, '#7f5539');
        c.fillStyle = '#ffd60a'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', sx, sy + 1);
      }
    }
    // corpo
    rr(c, -corpoW, -49, corpoW * 2, 25, 5);
    c.fillStyle = pol ? '#1d4e89' : mau ? '#f8f9fa' : p.cor; c.fill();
    if (mau) { c.save(); rr(c, -corpoW, -49, corpoW * 2, 25, 5); c.clip(); for (let k = 0; k < 4; k++) caixa(c, -corpoW, -46 + k * 6.5, corpoW * 2, 3.2, '#212529'); c.restore(); }
    if (pol && orient === 'frente') { circ(c, -6, -42, 3, '#ffd60a'); caixa(c, -corpoW, -28, corpoW * 2, 3, '#0b132b'); }
    if (pol && orient === 'costas') { c.fillStyle = '#ffd60a'; c.font = 'bold 6px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POLÍCIA', 0, -40); }
    // braços (o direito segura a pistola)
    const corBraco = pol ? '#1d4e89' : mau ? '#212529' : p.cor;
    if (lado) {
      c.save(); c.translate(0, -46); c.rotate(-1.35);
      caixa(c, -3, 0, 6, 18, corBraco); circ(c, 0, 19, 3.5, p.pele || '#f1c27d');
      c.restore();
      if (p.papel !== 'civil') { c.save(); c.translate(14, -45); desenhaArma(c, p.arma, 0.42); c.restore(); }
    } else {
      caixa(c, -corpoW - 5, -48 - sw * 2, 5, 20, corBraco); circ(c, -corpoW - 2.5, -27 - sw * 2, 3.5, p.pele || '#f1c27d');
      caixa(c, corpoW, -48 + sw * 2, 5, 20, corBraco); circ(c, corpoW + 2.5, -27 + sw * 2, 3.5, p.pele || '#f1c27d');
      if (orient === 'frente' && p.papel !== 'civil') { c.save(); c.translate(corpoW + 2, -30); circ(c, 0, 0, 4.5, '#333'); circ(c, 0, 0, 2.6, ARMAS[p.arma].cor === '#ffffff' ? '#ffd60a' : ARMAS[p.arma].cor); c.restore(); }
    }
    c.save(); c.translate(0, -59); desenhaCabeca(c, p, orient, t); c.restore();
    if (p.sacos && orient === 'frente') { circ(c, -corpoW - 6, -30, 6, '#a47148'); }
    desenhaEfeito(c, p, t);
  }
  function desenhaEfeito(c, p, t) {
    if (p.efT > 0 && p.efeito) {
      c.save(); c.globalAlpha = Math.min(1, p.efT / 1.5);
      if (p.efeito === 'agua') {
        for (let k = 0; k < 5; k++) { const y = -60 + ((t * 40 + k * 13) % 60); circ(c, -12 + k * 6, y, 2.2, '#4cc9f0'); }
      } else if (p.efeito === 'tinta') {
        [[-6, -40, 5], [5, -32, 4], [-2, -55, 3.5], [8, -46, 3]].forEach(function (q) { circ(c, q[0], q[1], q[2], p.efCor); });
      } else if (p.efeito === 'espuma') {
        [[-8, -36, 7], [6, -42, 8], [0, -28, 6], [-4, -50, 5], [9, -30, 5]].forEach(function (q) { circ(c, q[0], q[1], q[2], 'rgba(255,255,255,0.92)'); });
      } else {
        for (let k = 0; k < 9; k++) caixa(c, -14 + semente(k, 1) * 28, -62 + semente(k, 2) * 60, 3, 3, TINTAS[k % TINTAS.length]);
      }
      c.restore();
    }
    if (p.tonto > 0 && p.papel !== 'civil') {
      for (let k = 0; k < 3; k++) {
        const a = t * 4 + k * TAU / 3;
        c.fillStyle = '#ffd60a'; c.font = '11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('⭐', Math.cos(a) * 14, -74 + Math.sin(a) * 4);
      }
    }
    if (p.simpatico && eu.papel === 'mau') { c.font = '14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⭐', 0, -80 + Math.sin(t * 3) * 2); }
  }

  // boneco visto de cima (centrado, a olhar para p.a)
  function desenhaPessoaCima(c, p, t) {
    c.save(); c.translate(p.x, p.y);
    if (p.eu) { c.strokeStyle = 'rgba(255,214,10,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.stroke(); }
    elip(c, 3, 4, 14, 12, 'rgba(0,0,0,0.2)');
    c.rotate(p.a);
    const sw = p.movendo ? Math.sin(p.anda) * 6 : 0;
    const pol = p.papel === 'policia', mau = p.papel === 'mau';
    elip(c, sw, -6, 5, 3.5, '#222'); elip(c, -sw, 6, 5, 3.5, '#222');
    if (p.sacos) for (let k = 0; k < p.sacos; k++) { circ(c, -13 - k * 5, (k - 1) * 6, 7, '#a47148'); }
    elip(c, 0, 0, 9, 15, pol ? '#1d4e89' : mau ? '#f8f9fa' : p.cor);
    if (mau) { c.save(); c.beginPath(); c.ellipse(0, 0, 9, 15, 0, 0, TAU); c.clip(); for (let k = -2; k <= 2; k++) caixa(c, k * 4 - 1, -15, 2, 30, '#212529'); c.restore(); }
    // braço com a pistola
    caixa(c, 2, 9, 12, 4, pol ? '#1d4e89' : mau ? '#212529' : p.cor);
    if (p.papel !== 'civil') { c.save(); c.translate(12, 11); desenhaArma(c, p.arma, 0.45); c.restore(); }
    circ(c, 0, 0, 8.5, p.pele || '#f1c27d');
    if (pol) { circ(c, -1, 0, 8.5, '#14213d'); caixa(c, 5, -6, 5, 12, '#0b132b'); circ(c, 0, 0, 2, '#ffd60a'); }
    else if (mau) {
      if (p.mascara === 0) { c.beginPath(); c.arc(0, 0, 8.6, -1.1, 1.1); c.closePath(); c.fillStyle = '#d62828'; c.fill(); circ(c, -2, 0, 4, '#5c3d2e'); }
      else if (p.mascara === 1) { circ(c, -2, 0, 6, '#5c3d2e'); caixa(c, 3, -7, 3.5, 14, '#111'); }
      else if (p.mascara === 2) { circ(c, 0, 0, 8.8, '#264653'); circ(c, -1, 0, 3, '#e9c46a'); }
      else if (p.mascara === 3) { circ(c, -2, 0, 6, '#5c3d2e'); circ(c, 7, -3.5, 2.6, '#111'); circ(c, 7, 3.5, 2.6, '#111'); }
      else { circ(c, -2, 0, 6, '#ffbe0b'); circ(c, 8.5, 0, 2.6, '#ef233c'); }
    } else circ(c, -2, 0, 6, '#5c3d2e');
    c.restore();
    if (p.tonto > 0 && p.papel !== 'civil') {
      for (let k = 0; k < 3; k++) { const a = t * 4 + k * TAU / 3; c.font = '11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⭐', p.x + Math.cos(a) * 15, p.y - 18 + Math.sin(a) * 5); }
    }
    if (p.efT > 0 && p.efeito) {
      c.save(); c.globalAlpha = Math.min(1, p.efT / 1.5) * 0.85;
      const cor = p.efeito === 'agua' ? '#4cc9f0' : p.efeito === 'espuma' ? '#ffffff' : p.efCor;
      for (let k = 0; k < 4; k++) circ(c, p.x - 9 + semente(k, 3) * 18, p.y - 9 + semente(k, 4) * 18, p.efeito === 'espuma' ? 6 : 3, cor);
      c.restore();
    }
    if (p.simpatico && eu.papel === 'mau') { c.font = '16px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⭐', p.x, p.y - 26); }
  }

  /* ---------- os veículos ---------- */
  function coresV(v) {
    return v.lado === 'policia' ? { corpo: '#f8f9fa', faixa: '#1d4e89', vidro: '#48cae4' } : { corpo: '#5a189a', faixa: '#ffd60a', vidro: '#2b2d42' };
  }
  function luzes(c, x, y, w, t, v) {
    if (v.lado !== 'policia') return;
    const on = Math.floor(t * 6) % 2 === 0;
    caixa(c, x - w / 2, y, w / 2, 4, on ? '#ff4d4d' : '#8d0a14');
    caixa(c, x, y, w / 2, 4, on ? '#1d3557' : '#4cc9f0');
  }
  function desenhaVeiculoCima(c, v, t) {
    if (v.tipo === 'robo' || v.tipo === 'dragao' || v.tipo === 'gigante') { desenhaBichoCima(c, v, t); return; }
    const T = VEIC[v.tipo], C = coresV(v);
    c.save(); c.translate(v.x, v.y);
    if (v.z > 2) { elip(c, v.z * 0.25, v.z * 0.35, T.len * 0.45, T.larg * 0.4, 'rgba(0,0,0,0.22)'); c.translate(0, -v.z * 0.35); c.scale(1 + v.z / 900, 1 + v.z / 900); }
    c.rotate(v.a);
    const L = T.len, Wd = T.larg;
    if (v.tipo === 'carro' || v.tipo === 'carrinha') {
      [[-L * 0.32, -Wd / 2], [L * 0.28, -Wd / 2], [-L * 0.32, Wd / 2 - 6], [L * 0.28, Wd / 2 - 6]].forEach(function (q) { caixa(c, q[0] - 8, q[1], 16, 6, '#111'); });
      rr(c, -L / 2, -Wd / 2 + 3, L, Wd - 6, 10); c.fillStyle = C.corpo; c.fill();
      caixa(c, -L * 0.15, -Wd / 2 + 3, L * 0.3, Wd - 6, C.faixa);
      rr(c, v.tipo === 'carro' ? -L * 0.05 : L * 0.12, -Wd / 2 + 8, L * 0.24, Wd - 16, 4); c.fillStyle = C.vidro; c.fill();
      if (v.tipo === 'carrinha') { rr(c, -L * 0.45, -Wd / 2 + 7, L * 0.5, Wd - 14, 4); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fill(); }
      if (v.lado === 'policia') { c.save(); c.rotate(Math.PI / 2); luzes(c, 0, -2, 22, t, v); c.restore(); }
      else { c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🎭', -L * 0.3, 0); }
      circ(c, L / 2 - 3, -Wd / 2 + 9, 3, '#fff3b0'); circ(c, L / 2 - 3, Wd / 2 - 9, 3, '#fff3b0');
    } else if (v.tipo === 'heli') {
      caixa(c, -L * 0.85, -4, L * 0.6, 8, C.corpo);
      caixa(c, -L * 0.85, -12, 8, 24, C.faixa);
      elip(c, 0, 0, L * 0.38, Wd * 0.45, C.corpo);
      elip(c, L * 0.18, 0, L * 0.16, Wd * 0.32, C.vidro);
      caixa(c, -L * 0.12, -Wd * 0.45, 8, Wd * 0.9, C.faixa);
      c.save(); c.rotate(v.rotor || 0); c.strokeStyle = 'rgba(30,30,30,0.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-L * 0.7, 0); c.lineTo(L * 0.7, 0); c.moveTo(0, -L * 0.7); c.lineTo(0, L * 0.7); c.stroke(); c.restore();
      circ(c, 0, 0, 5, '#333');
    } else {
      circ(c, 0, 0, L / 2, C.corpo);
      c.strokeStyle = C.faixa; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, L / 2 - 8, 0, TAU); c.stroke();
      circ(c, 0, 0, L * 0.22, C.vidro);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + t; circ(c, Math.cos(a) * (L / 2 - 8), Math.sin(a) * (L / 2 - 8), 3.5, Math.floor(t * 4 + k) % 2 ? '#ffd60a' : (v.lado === 'policia' ? '#ff4d4d' : '#9d4edd')); }
      caixa(c, L * 0.18, -3, L * 0.2, 6, C.faixa);
    }
    if (eu.veiculo === v) { c.rotate(-v.a); circ(c, 0, 0, 7, eu.pele); if (eu.papel === 'policia') circ(c, 0, -1, 7, '#14213d'); }
    c.restore();
  }
  // veículo visto de lado/frente/costas, com as rodas em (0,0)
  function desenhaVeiculo3D(c, v, orient, t) {
    if (v.tipo === 'robo' || v.tipo === 'dragao' || v.tipo === 'gigante') { desenhaBicho3D(c, v, orient, t); return; }
    const T = VEIC[v.tipo], C = coresV(v);
    const comigo = eu.veiculo === v;
    if (v.tipo === 'carro' || v.tipo === 'carrinha') {
      const alto = T.alto, cab = v.tipo === 'carro';
      if (orient === 'lado') {
        const L = T.len;
        rr(c, -L / 2, -alto * 0.62, L, alto * 0.45, 6); c.fillStyle = C.corpo; c.fill();
        caixa(c, -L / 2, -alto * 0.42, L, 5, C.faixa);
        const cx0 = cab ? -L * 0.25 : -L * 0.45, cx1 = cab ? L * 0.2 : L * 0.3;
        c.beginPath(); c.moveTo(cx0, -alto * 0.6); c.lineTo(cx0 + 8, -alto); c.lineTo(cx1 - 6, -alto); c.lineTo(cx1 + (cab ? 10 : 2), -alto * 0.6); c.closePath(); c.fillStyle = C.corpo; c.fill();
        rr(c, cx1 - 26, -alto * 0.94, 24, alto * 0.3, 3); c.fillStyle = C.vidro; c.fill();
        if (comigo) { c.save(); c.translate(cx1 - 14, -alto * 0.72); c.scale(0.55, 0.55); desenhaCabeca(c, eu, 'lado', t); c.restore(); }
        if (v.lado === 'policia') luzes(c, (cx0 + cx1) / 2, -alto - 4, 20, t, v);
        else { c.font = '14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🎭', -L * 0.28, -alto * 0.42); }
        [-L * 0.3, L * 0.3].forEach(function (x) { circ(c, x, -9, 9.5, '#111'); circ(c, x, -9, 4, '#adb5bd'); });
        circ(c, L / 2 - 2, -alto * 0.5, 3, '#fff3b0');
      } else {
        const Wd = T.larg;
        caixa(c, -Wd / 2 + 2, -14, 9, 14, '#111'); caixa(c, Wd / 2 - 11, -14, 9, 14, '#111');
        rr(c, -Wd / 2, -alto * 0.62, Wd, alto * 0.48, 6); c.fillStyle = C.corpo; c.fill();
        caixa(c, -Wd / 2, -alto * 0.4, Wd, 5, C.faixa);
        c.beginPath(); c.moveTo(-Wd / 2 + 4, -alto * 0.6); c.lineTo(-Wd / 2 + 10, -alto); c.lineTo(Wd / 2 - 10, -alto); c.lineTo(Wd / 2 - 4, -alto * 0.6); c.closePath(); c.fillStyle = C.corpo; c.fill();
        rr(c, -Wd / 2 + 10, -alto * 0.95, Wd - 20, alto * 0.3, 3); c.fillStyle = C.vidro; c.fill();
        if (comigo && orient === 'frente') { c.save(); c.translate(-Wd * 0.15, -alto * 0.74); c.scale(0.55, 0.55); desenhaCabeca(c, eu, 'frente', t); c.restore(); }
        if (comigo && orient === 'costas') { c.save(); c.translate(-Wd * 0.15, -alto * 0.74); c.scale(0.55, 0.55); desenhaCabeca(c, eu, 'costas', t); c.restore(); }
        const luz = orient === 'frente' ? '#fff3b0' : '#ff4d4d';
        circ(c, -Wd / 2 + 7, -alto * 0.5, 4, luz); circ(c, Wd / 2 - 7, -alto * 0.5, 4, luz);
        if (v.lado === 'policia') luzes(c, 0, -alto - 4, 22, t, v);
      }
    } else if (v.tipo === 'heli') {
      const rot = Math.abs(Math.cos(v.rotor || 0));
      if (orient === 'lado') {
        caixa(c, -14, -6, 40, 3, '#333'); caixa(c, -10, -12, 3, 8, '#333'); caixa(c, 20, -12, 3, 8, '#333');
        caixa(c, -78, -34, 50, 7, C.corpo); caixa(c, -82, -46, 8, 20, C.faixa);
        circ(c, -78, -30, 8 * rot + 2, 'rgba(40,40,40,0.5)');
        elip(c, 0, -30, 36, 18, C.corpo);
        elip(c, 16, -32, 16, 12, C.vidro);
        caixa(c, -30, -26, 46, 5, C.faixa);
        if (comigo) { c.save(); c.translate(14, -32); c.scale(0.55, 0.55); desenhaCabeca(c, eu, 'lado', t); c.restore(); }
        caixa(c, -2, -52, 4, 6, '#333');
        caixa(c, -60 * rot - 4, -54, 120 * rot + 8, 4, 'rgba(30,30,30,0.8)');
        if (v.lado === 'policia') luzes(c, 0, -50, 12, t, v);
      } else {
        caixa(c, -22, -6, 6, 3, '#333'); caixa(c, 16, -6, 6, 3, '#333'); caixa(c, -24, -4, 48, 3, '#333');
        circ(c, 0, -30, 20, C.corpo);
        if (orient === 'frente') { circ(c, 0, -32, 14, C.vidro); if (comigo) { c.save(); c.translate(0, -32); c.scale(0.55, 0.55); desenhaCabeca(c, eu, 'frente', t); c.restore(); } }
        else { caixa(c, -4, -36, 8, 10, C.faixa); circ(c, 0, -30, 6 * rot + 2, 'rgba(40,40,40,0.5)'); }
        caixa(c, -20, -24, 40, 4, C.faixa);
        caixa(c, -2, -54, 4, 6, '#333');
        caixa(c, -60 * (1 - rot * 0.5), -56, 120 * (1 - rot * 0.5), 4, 'rgba(30,30,30,0.8)');
      }
    } else {
      // a nave é redonda: igual de todos os lados
      elip(c, 0, -20, 52, 13, C.corpo);
      elip(c, 0, -16, 52, 6, C.faixa);
      c.beginPath(); c.arc(0, -28, 20, Math.PI, 0); c.fillStyle = C.vidro; c.fill();
      if (comigo) { c.save(); c.translate(0, -34); c.scale(0.6, 0.6); desenhaCabeca(c, eu, orient === 'costas' ? 'costas' : orient === 'lado' ? 'lado' : 'frente', t); c.restore(); }
      for (let k = 0; k < 7; k++) circ(c, -42 + k * 14, -18, 3, Math.floor(t * 5 + k) % 2 ? '#ffd60a' : (v.lado === 'policia' ? '#ff4d4d' : '#c77dff'));
      c.globalAlpha = 0.35; c.beginPath(); c.moveTo(-16, -10); c.lineTo(16, -10); c.lineTo(26, 0); c.lineTo(-26, 0); c.closePath(); c.fillStyle = v.lado === 'policia' ? '#90e0ef' : '#c77dff'; c.fill(); c.globalAlpha = 1;
    }
  }

  /* =====================================================================
     ROBÔS, DRAGÃO E O ROBÔ GIGANTE — 4.ª ronda, pedida pelo Isaac (2026-12-08):
     "podemos nos transformar num robô gigante... caminhoneta de polícia, dragão, robô pequeno, e a
     caminhoneta tem uns pauzinhos que são os pés. E a cauda é de dragão e uma cobra. E nesses
     animais e robôs podemos entrar."
     - O ROBÔ pequeno anda (não roda) e o DRAGÃO-robô voa como o helicóptero. Há dos dois lados.
     - 🤖 dentro do carro, da carrinha, do robô ou do dragão TRANSFORMA no ROBÔ GIGANTE: o corpo é a
       carrinha da polícia (ou o carro roxo dos mauzões), com cabeça de robô, pernas de pauzinhos e
       uma cauda de dragão que acaba numa cobra. Passa por cima dos prédios, ninguém o apanha, e
       os esguichos dele são grandes. O mesmo botão desfaz a transformação. Também há um gigante
       já transformado à espera em cada lado da cidade.
     ===================================================================== */
  function transforma() {
    const v = eu.veiculo;
    v.trans = 0.9; stats.transformacoes++;
    G.shake = Math.max(G.shake || 0, 0.25);
    sfx('magia');
    if (v.tipo === 'gigante') {
      v.tipo = v.forma || (v.lado === 'policia' ? 'carrinha' : 'carro'); v.forma = null;
      banner(VEIC[v.tipo].ic + ' Outra vez ' + NOMEV[v.tipo].slice(2) + '!', 1600);
      diz('Já não és robô gigante. Outra vez ' + NOMEV[v.tipo].slice(2) + '!', true);
    } else {
      v.forma = v.tipo; v.tipo = 'gigante';
      banner('🦾 ROBÔ GIGANTE! 🦾', 1800);
      diz('Transformar! Robô gigante! Tem pés de pauzinhos e cauda de dragão com uma cobra!', true);
    }
    texto('✨', v.x, v.y - 80, '#ffd60a');
  }
  function brilhoTrans(c, v, t, raio) {
    if (!(v.trans > 0)) return;
    c.save(); c.globalAlpha = Math.min(1, v.trans * 1.4);
    c.strokeStyle = '#ffd60a'; c.lineWidth = 5;
    for (let q = 0; q < 10; q++) { const a = q * TAU / 10 + t * 3, r0 = raio * (1.1 - v.trans * 0.5); c.beginPath(); c.moveTo(Math.cos(a) * r0 * 0.6, Math.sin(a) * r0 * 0.6); c.lineTo(Math.cos(a) * r0 * 1.2, Math.sin(a) * r0 * 1.2); c.stroke(); }
    c.restore();
  }
  // a cauda de dragão com a cobra na ponta, vista de cima (para trás = -x)
  function caudaCima(c, t, comp, larg) {
    const n = 7;
    for (let q = n; q >= 1; q--) {
      const f = q / n, x = -40 - f * comp, y = Math.sin(t * 3 - f * 4) * 22 * f;
      circ(c, x, y, larg * (1 - f * 0.55), q % 2 ? '#2d6a4f' : '#40916c');
    }
    const fx = -40 - comp - 22, fy = Math.sin(t * 3 - 4) * 22;
    elip(c, fx, fy, 16, 11, '#80b918');
    circ(c, fx - 6, fy - 5, 2.5, '#111'); circ(c, fx - 6, fy + 5, 2.5, '#111');
    c.strokeStyle = '#e63946'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx - 15, fy); c.lineTo(fx - 26, fy); c.lineTo(fx - 30, fy - 4); c.moveTo(fx - 26, fy); c.lineTo(fx - 30, fy + 4); c.stroke();
  }
  function desenhaBichoCima(c, v, t) {
    const C = coresV(v), sw = v.movendo ? Math.sin(v.passo || 0) : 0;
    c.save(); c.translate(v.x, v.y);
    if (v.z > 2) { elip(c, v.z * 0.25, v.z * 0.35, 50, 30, 'rgba(0,0,0,0.22)'); c.translate(0, -v.z * 0.35); c.scale(1 + v.z / 900, 1 + v.z / 900); }
    if (v.tipo === 'gigante') elip(c, 30, 40, 90, 60, 'rgba(0,0,0,0.25)');
    c.rotate(v.a);
    if (v.tipo === 'robo') {
      elip(c, 4, 4, 26, 24, 'rgba(0,0,0,0.2)');
      caixa(c, -6 + sw * 8, -20, 14, 9, '#495057'); caixa(c, -6 - sw * 8, 11, 14, 9, '#495057');
      rr(c, -20, -20, 40, 40, 8); c.fillStyle = C.corpo; c.fill();
      caixa(c, -20, -4, 40, 8, C.faixa);
      caixa(c, -4 - sw * 6, -30, 12, 10, C.corpo); caixa(c, -4 + sw * 6, 20, 12, 10, C.corpo);
      circ(c, 4, 0, 12, '#adb5bd'); caixa(c, 10, -7, 4, 14, '#4cc9f0');
      circ(c, 0, 0, 3, Math.floor(t * 4) % 2 ? '#ff4d4d' : '#4cc9f0');
    } else if (v.tipo === 'dragao') {
      const asa = Math.sin(t * 8) * 0.5 + 0.6;
      c.fillStyle = C.faixa;
      [-1, 1].forEach(function (sg) { c.beginPath(); c.moveTo(-10, sg * 10); c.lineTo(-40, sg * 62 * asa); c.lineTo(-4, sg * 58 * asa); c.lineTo(20, sg * 12); c.closePath(); c.fill(); });
      for (let q = 4; q >= 1; q--) circ(c, -34 - q * 12, Math.sin(t * 4 - q) * 6, 12 - q * 2, C.corpo);
      elip(c, 0, 0, 34, 18, C.corpo);
      for (let q = -2; q <= 2; q++) circ(c, q * 10, 0, 3.5, C.faixa);
      elip(c, 40, 0, 16, 12, C.corpo);
      circ(c, 46, -6, 3, '#ffd60a'); circ(c, 46, 6, 3, '#ffd60a');
      caixa(c, 30, -14, 6, 5, '#adb5bd'); caixa(c, 30, 9, 6, 5, '#adb5bd');
    } else {
      // o robô gigante visto de cima: pernas de pauzinhos, cauda com cobra, a carrinha às costas
      caudaCima(c, t, 120, 20);
      circ(c, sw * 26, -34, 10, '#495057'); circ(c, -sw * 26, 34, 10, '#495057');
      caixa(c, -6 - sw * 20, -62, 26, 16, C.corpo); caixa(c, -6 + sw * 20, 46, 26, 16, C.corpo);
      circ(c, 20 - sw * 20, -56, 11, '#adb5bd'); circ(c, 20 + sw * 20, 56, 11, '#adb5bd');
      rr(c, -52, -40, 104, 80, 12); c.fillStyle = C.corpo; c.fill();
      caixa(c, -52, -10, 104, 20, C.faixa);
      rr(c, 18, -30, 24, 60, 5); c.fillStyle = C.vidro; c.fill();
      if (v.lado === 'policia') { c.save(); c.rotate(Math.PI / 2); luzes(c, 0, 30, 40, t, v); c.restore(); }
      circ(c, -4, 0, 24, '#adb5bd'); caixa(c, 12, -12, 8, 24, '#ffd60a');
      circ(c, -4, 0, 6, v.lado === 'policia' ? '#1d4e89' : '#5a189a');
    }
    if (eu.veiculo === v) { c.rotate(-v.a); circ(c, 0, 0, 7, eu.pele); if (eu.papel === 'policia') circ(c, 0, -1, 7, '#14213d'); }
    c.rotate(-v.a);
    brilhoTrans(c, v, t, v.tipo === 'gigante' ? 110 : 60);
    c.restore();
  }
  function cabecaDentro(c, x, y, k, orient, t) {
    c.save(); c.translate(x, y); c.scale(k, k); desenhaCabeca(c, eu, orient, t); c.restore();
  }
  // vistos de lado / frente / costas, com os pés em (0,0)
  function desenhaBicho3D(c, v, orient, t) {
    const C = coresV(v), comigo = eu.veiculo === v, sw = v.movendo ? Math.sin(v.passo || 0) : 0;
    const lado = orient === 'lado';
    if (v.tipo === 'robo') {
      elip(c, 0, 0, 24, 6, 'rgba(0,0,0,0.25)');
      if (lado) { [1, -1].forEach(function (s) { c.save(); c.translate(0, -30); c.rotate(sw * 0.5 * s); caixa(c, -5, 0, 10, 28, '#495057'); caixa(c, -7, 26, 16, 5, '#212529'); c.restore(); }); }
      else { caixa(c, -15, -30 + Math.max(0, sw) * 4, 10, 30 - Math.max(0, sw) * 4, '#495057'); caixa(c, 5, -30 - Math.min(0, sw) * 4, 10, 30 + Math.min(0, sw) * 4, '#495057'); }
      const bw = lado ? 30 : 44;
      rr(c, -bw / 2, -68, bw, 40, 8); c.fillStyle = C.corpo; c.fill();
      caixa(c, -bw / 2, -52, bw, 7, C.faixa);
      if (orient === 'frente') {
        rr(c, -11, -66, 22, 14, 4); c.fillStyle = C.vidro; c.fill();
        if (comigo) cabecaDentro(c, 0, -60, 0.45, 'frente', t);
        if (v.lado === 'policia') circ(c, -12, -40, 4, '#ffd60a');
      }
      caixa(c, -bw / 2 - 8, -66 - sw * 3, 8, 30, '#adb5bd'); caixa(c, bw / 2, -66 + sw * 3, 8, 30, '#adb5bd');
      rr(c, lado ? -12 : -15, -92, lado ? 24 : 30, 24, 6); c.fillStyle = '#adb5bd'; c.fill();
      if (orient === 'frente') { circ(c, -7, -81, 4, '#4cc9f0'); circ(c, 7, -81, 4, '#4cc9f0'); caixa(c, -6, -74, 12, 2, '#333'); }
      else if (lado) { circ(c, 7, -81, 4, '#4cc9f0'); }
      caixa(c, -1, -104, 2, 12, '#333');
      circ(c, 0, -106, 4, Math.floor(t * 4) % 2 ? '#ff4d4d' : '#4cc9f0');
    } else if (v.tipo === 'dragao') {
      const asa = Math.sin(t * 8);
      if (lado) {
        // cauda para trás, corpo, asa a bater, pescoço e cabeça à frente
        c.strokeStyle = C.corpo; c.lineWidth = 10; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-30, -38); c.quadraticCurveTo(-70, -20 + asa * 6, -95, -44); c.stroke();
        c.fillStyle = C.faixa; c.beginPath(); c.moveTo(-95, -44); c.lineTo(-110, -54); c.lineTo(-104, -36); c.closePath(); c.fill();
        caixa(c, -18, -26, 7, 22, '#495057'); caixa(c, 12, -26, 7, 22, '#495057');
        elip(c, 0, -38, 42, 17, C.corpo);
        for (let q = -2; q <= 2; q++) circ(c, q * 13, -53, 4, C.faixa);
        if (comigo) cabecaDentro(c, -4, -62, 0.6, 'lado', t);
        c.fillStyle = C.faixa; c.beginPath(); c.moveTo(-14, -48); c.lineTo(-40, -48 - 50 * (0.6 + asa * 0.4)); c.lineTo(18, -50); c.closePath(); c.fill();
        c.strokeStyle = C.corpo; c.lineWidth = 12; c.beginPath(); c.moveTo(30, -44); c.lineTo(48, -66); c.stroke(); c.lineCap = 'butt';
        rr(c, 40, -80, 36, 20, 7); c.fillStyle = C.corpo; c.fill();
        circ(c, 62, -74, 3.5, '#ffd60a'); caixa(c, 60, -64, 16, 3, '#333');
        c.fillStyle = '#adb5bd'; c.beginPath(); c.moveTo(44, -80); c.lineTo(40, -92); c.lineTo(52, -80); c.closePath(); c.fill();
      } else {
        const fr = orient === 'frente';
        c.fillStyle = C.faixa;
        [-1, 1].forEach(function (sg) { c.beginPath(); c.moveTo(sg * 14, -46); c.lineTo(sg * 80, -60 - asa * 30); c.lineTo(sg * 60, -30); c.closePath(); c.fill(); });
        caixa(c, -16, -26, 8, 22, '#495057'); caixa(c, 8, -26, 8, 22, '#495057');
        elip(c, 0, -38, 24, 19, C.corpo);
        if (!fr) { c.strokeStyle = C.corpo; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(10, -6, 26, -10); c.stroke(); if (comigo) cabecaDentro(c, 0, -60, 0.6, 'costas', t); }
        else {
          if (comigo) cabecaDentro(c, 0, -66, 0.5, 'frente', t);
          rr(c, -17, -64, 34, 26, 8); c.fillStyle = C.corpo; c.fill();
          circ(c, -8, -55, 4, '#ffd60a'); circ(c, 8, -55, 4, '#ffd60a'); caixa(c, -9, -45, 18, 3, '#333');
          c.fillStyle = '#adb5bd'; c.beginPath(); c.moveTo(-14, -64); c.lineTo(-18, -76); c.lineTo(-7, -64); c.moveTo(14, -64); c.lineTo(18, -76); c.lineTo(7, -64); c.fill();
        }
      }
    } else {
      // O ROBÔ GIGANTE (cerca de 300 de altura)
      elip(c, 0, 0, 80, 16, 'rgba(0,0,0,0.25)');
      const cauda = function (lx, ly, dx, dy) {
        // a cauda de dragão, aos gomos, e a cobra na ponta
        c.strokeStyle = '#2d6a4f'; c.lineWidth = 22; c.lineCap = 'round';
        const ex = lx + dx, ey = ly + dy + Math.sin(t * 3) * 10;
        c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx + dx * 0.5, ly + 60, ex, ey); c.stroke();
        c.strokeStyle = '#40916c'; c.lineWidth = 8; c.setLineDash([10, 12]);
        c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx + dx * 0.5, ly + 60, ex, ey); c.stroke();
        c.setLineDash([]); c.lineCap = 'butt';
        const sg = Math.sign(dx) || 1;
        elip(c, ex + sg * 14, ey - 6, 22, 14, '#80b918');
        circ(c, ex + sg * 20, ey - 12, 3.5, '#111');
        c.strokeStyle = '#e63946'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(ex + sg * 34, ey - 4); c.lineTo(ex + sg * 50, ey - 4); c.lineTo(ex + sg * 56, ey - 10); c.moveTo(ex + sg * 50, ey - 4); c.lineTo(ex + sg * 56, ey + 2); c.stroke();
      };
      if (lado) cauda(-36, -120, -150, 60);
      else if (orient === 'costas') cauda(0, -120, 70, 90);
      else cauda(30, -120, 110, 40);
      // as pernas de pauzinhos
      if (lado) {
        [1, -1].forEach(function (s) { c.save(); c.translate(0, -124); c.rotate(sw * 0.4 * s); caixa(c, -5, 0, 10, 118, '#6c757d'); caixa(c, -18, 116, 36, 8, '#343a40'); c.restore(); });
      } else {
        caixa(c, -34, -124 + Math.max(0, sw) * 12, 10, 124 - Math.max(0, sw) * 12, '#6c757d'); caixa(c, 24, -124 - Math.min(0, sw) * 12, 10, 124 + Math.min(0, sw) * 12, '#6c757d');
        caixa(c, -44, -8 + Math.max(0, sw) * 12 * 0, 30, 8, '#343a40'); caixa(c, 14, -8, 30, 8, '#343a40');
      }
      // o corpo é a carrinha (ou o carro dos mauzões)
      const bw = lado ? 130 : 104, bx = -bw / 2;
      rr(c, bx, -236, bw, 114, 14); c.fillStyle = C.corpo; c.fill();
      caixa(c, bx, -188, bw, 14, C.faixa);
      [-1, 1].forEach(function (s) { circ(c, s * (bw / 2 - 6), -226, 16, '#111'); circ(c, s * (bw / 2 - 6), -226, 7, '#adb5bd'); });
      if (lado) { rr(c, 18, -228, 40, 30, 5); c.fillStyle = C.vidro; c.fill(); if (comigo) cabecaDentro(c, 38, -212, 0.9, 'lado', t); }
      else if (orient === 'frente') { rr(c, -36, -228, 72, 32, 6); c.fillStyle = C.vidro; c.fill(); if (comigo) cabecaDentro(c, 0, -212, 0.9, 'frente', t); circ(c, -42, -140, 6, '#fff3b0'); circ(c, 42, -140, 6, '#fff3b0'); }
      else { caixa(c, -2, -228, 4, 100, 'rgba(0,0,0,0.25)'); circ(c, -42, -140, 6, '#ff4d4d'); circ(c, 42, -140, 6, '#ff4d4d'); }
      if (v.lado === 'policia') { c.fillStyle = '#ffffff'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(orient === 'costas' || lado ? 'POLÍCIA' : '', 0, -181); }
      else { c.font = '22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🎭', lado ? -30 : 0, -160); }
      // os braços com punhos grandes
      const ab = sw * 14;
      if (lado) { caixa(c, -10, -226 + ab, 20, 84, '#adb5bd'); circ(c, 0, -138 + ab, 16, '#6c757d'); }
      else { caixa(c, bx - 20, -226 + ab, 20, 84, '#adb5bd'); circ(c, bx - 10, -138 + ab, 16, '#6c757d'); caixa(c, -bx, -226 - ab, 20, 84, '#adb5bd'); circ(c, -bx + 10, -138 - ab, 16, '#6c757d'); }
      // as luzes da polícia nos ombros
      if (v.lado === 'policia') luzes(c, 0, -244, 60, t, v);
      // a cabeça de robô
      caixa(c, -10, -256, 20, 14, '#6c757d');
      rr(c, lado ? -24 : -34, -306, lado ? 48 : 68, 52, 10); c.fillStyle = '#adb5bd'; c.fill();
      if (orient === 'frente') {
        rr(c, -26, -294, 52, 14, 6); c.fillStyle = '#ffd60a'; c.fill();
        circ(c, -12, -287, 4, '#ff9f1c'); circ(c, 12, -287, 4, '#ff9f1c');
        for (let q = 0; q < 4; q++) caixa(c, -14 + q * 8, -272, 4, 10, '#495057');
      } else if (lado) { rr(c, 6, -294, 20, 14, 6); c.fillStyle = '#ffd60a'; c.fill(); }
      else caixa(c, -20, -286, 40, 6, '#6c757d');
      caixa(c, -2, -322, 4, 16, '#333'); circ(c, 0, -324, 6, Math.floor(t * 4) % 2 ? '#ff4d4d' : '#4cc9f0');
    }
    brilhoTrans(c, v, t, v.tipo === 'gigante' ? 200 : 70);
  }

  /* =====================================================================
     DESENHAR — a vista de cima
     ===================================================================== */
  function escalaCima() { return clamp(Math.min(G.W, G.H) / 600, 0.55, 1.25) * (eu.veiculo && (VEIC[eu.veiculo.tipo].voa || VEIC[eu.veiculo.tipo].gigante) ? 0.75 : eu.veiculo ? 0.9 : 1); }
  function desenhaCima(c, t) {
    const W = G.W, H = G.H, k = escalaCima();
    c.fillStyle = '#74c69d'; c.fillRect(0, 0, W, H);
    c.save();
    c.translate(W / 2, H / 2); c.scale(k, k); c.translate(-eu.x, -eu.y);
    const vx0 = eu.x - W / 2 / k - 50, vx1 = eu.x + W / 2 / k + 50, vy0 = eu.y - H / 2 / k - 250, vy1 = eu.y + H / 2 / k + 50;
    caixa(c, -RUA / 2, -RUA / 2, MUNDO + RUA, MUNDO + RUA, '#ced4da');
    for (let i = 0; i <= N; i++) {
      caixa(c, i * CEL - RUA / 2, -RUA / 2, RUA, MUNDO + RUA, '#495057');
      caixa(c, -RUA / 2, i * CEL - RUA / 2, MUNDO + RUA, RUA, '#495057');
    }
    c.fillStyle = '#f8f9fa';
    for (let i = 0; i <= N; i++) {
      for (let y = Math.max(0, Math.floor(vy0 / 70) * 70); y < Math.min(MUNDO, vy1); y += 70) if (bandaH(y) < 0) c.fillRect(i * CEL - 2, y, 4, 34);
      for (let x = Math.max(0, Math.floor(vx0 / 70) * 70); x < Math.min(MUNDO, vx1); x += 70) if (bandaV(x) < 0) c.fillRect(x, i * CEL - 2, 34, 4);
    }
    const pq = lugares.parque;
    rr(c, pq.x + 10, pq.y + 10, pq.w - 20, pq.h - 20, 30); c.fillStyle = '#52b788'; c.fill();
    pq.arvores.forEach(function (a) { circ(c, a.x + 6, a.y + 8, 30, 'rgba(0,0,0,0.18)'); circ(c, a.x, a.y, 30, '#2d6a4f'); circ(c, a.x - 8, a.y - 8, 14, '#40916c'); });
    manchas.forEach(function (m) { circ(c, m.x, m.y, m.r, m.cor); circ(c, m.x + m.r * 0.8, m.y - m.r * 0.5, m.r * 0.35, m.cor); });
    // prédios
    predios.forEach(function (b) {
      if (b.x > vx1 || b.x + b.w < vx0 || b.y > vy1 || b.y + b.h < vy0 - 100) return;
      const lev = b.alto * 0.12;
      caixa(c, b.x + 10, b.y + 10, b.w, b.h, 'rgba(0,0,0,0.2)');
      caixa(c, b.x, b.y, b.w, b.h, sombra(b.cor, 0.7));
      caixa(c, b.x, b.y - lev, b.w, b.h, b.cor);
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; c.strokeRect(b.x, b.y - lev, b.w, b.h);
      c.fillStyle = 'rgba(255,255,255,0.35)';
      for (let yy = b.y - lev + 30; yy < b.y - lev + b.h - 30; yy += 60) for (let xx = b.x + 30; xx < b.x + b.w - 30; xx += 60) c.fillRect(xx, yy, 22, 16);
      caixa(c, b.porta.x - 22, b.y + b.h - 6, 44, 10, '#7f5539');
      if (b.esp) {
        c.font = '64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(b.esp.ic, b.x + b.w / 2, b.y - lev + b.h / 2 - 14);
        c.font = 'bold 26px sans-serif'; c.fillStyle = '#1b1b1b';
        c.fillText(b.esp.nome.toUpperCase(), b.x + b.w / 2, b.y - lev + b.h / 2 + 46);
        if (b.esp.tipo === 'esquadra' && trancada) { c.font = '40px sans-serif'; c.fillText('🔒', b.x + b.w - 40, b.y - lev + 40); }
        if (b.esp.tipo === 'esquadra' && presos.length) {
          for (let q = 0; q < presos.length; q++) { const px = b.x + 40 + q * 34, py = b.y - lev + 36; caixa(c, px - 14, py - 14, 28, 28, '#ffe8d6'); circ(c, px, py + 2, 9, '#f1c27d'); c.strokeStyle = '#333'; c.lineWidth = 2; for (let g = -1; g <= 1; g++) { c.beginPath(); c.moveTo(px + g * 8, py - 14); c.lineTo(px + g * 8, py + 14); c.stroke(); } }
        }
      }
    });
    // os sítios onde há ação (círculo a piscar)
    const ac = acaoAtual();
    if (ac && (ac.o === 'roubar' || ac.o === 'guardar' || ac.o === 'serMau')) {
      const l = ac.l || lugares.esconderijo;
      c.globalAlpha = 0.4 + 0.3 * Math.sin(t * 6); c.strokeStyle = '#ffd60a'; c.lineWidth = 6; c.beginPath(); c.arc(l.x, l.y, 46, 0, TAU); c.stroke(); c.globalAlpha = 1;
    }
    // coisas no chão, ordenadas pela altura no ecrã
    const coisas = [];
    veiculos.forEach(function (v) { if (v.z < 5 && !VEIC[v.tipo].gigante) coisas.push({ y: v.y, f: function () { desenhaVeiculoCima(c, v, t); } }); });
    gente.forEach(function (p) { coisas.push({ y: p.y, f: function () { desenhaPessoaCima(c, p, t); } }); });
    if (!eu.veiculo) coisas.push({ y: eu.y, f: function () { desenhaPessoaCima(c, eu, t); } });
    coisas.sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { o.f(); });
    tiros.forEach(function (s) { desenhaTiroCima(c, s, t); });
    veiculos.forEach(function (v) { if (VEIC[v.tipo].gigante) desenhaVeiculoCima(c, v, t); });   // o gigante é mais alto que os prédios
    veiculos.forEach(function (v) { if (v.z >= 5) desenhaVeiculoCima(c, v, t); });
    // setas para os sítios importantes, escritas no mundo
    textos.forEach(function (tx) {
      c.globalAlpha = 1 - tx.age / tx.life;
      c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.strokeText(tx.t, tx.x, tx.y); c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, tx.y);
      c.globalAlpha = 1;
    });
    c.restore();
    setaPara(c, t, k);
  }
  function desenhaTiroCima(c, s, t) {
    const yz = s.z > 60 ? -(s.z - 34) * 0.35 : 0;
    if (s.arma === 'agua') { elip(c, s.x, s.y + yz, s.r + 3, s.r, s.cor); circ(c, s.x - s.vx * 0.012, s.y + yz - s.vy * 0.012, s.r * 0.6, 'rgba(76,201,240,0.6)'); }
    else if (s.arma === 'espuma') { circ(c, s.x, s.y + yz, s.r, '#ffffff'); circ(c, s.x - 4, s.y + yz - 4, s.r * 0.4, '#caf0f8'); }
    else if (s.arma === 'confetes') { c.save(); c.translate(s.x, s.y + yz); c.rotate(t * 12); caixa(c, -s.r, -s.r / 2, s.r * 2, s.r, s.cor); c.restore(); }
    else circ(c, s.x, s.y + yz, s.r, s.cor);
  }
  function sombra(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  // uma seta na borda do ecrã a apontar para onde ir a seguir
  function destino() {
    if (eu.papel === 'mau') {
      if (eu.sacos >= DIF.SACOS || (eu.sacos > 0 && eu.procurado > 0)) return lugares.esconderijo;
      return lugares.banco;
    }
    let best = null, bd = 1e9;
    gente.forEach(function (g) { if (g.papel === 'mau') { const d = dist(g.x, g.y, eu.x, eu.y); if (d < bd) { bd = d; best = g; } } });
    return best;
  }
  function setaPara(c, t, k) {
    const d = destino();
    if (!d) return;
    const dx = (d.x - eu.x) * k, dy = (d.y - eu.y) * k;
    if (Math.abs(dx) < G.W / 2 - 40 && Math.abs(dy) < G.H / 2 - 40) return;
    const ang = Math.atan2(dy, dx), mg = 64;
    const ex = clamp(G.W / 2 + Math.cos(ang) * G.W, sa.l + mg, G.W - sa.r - mg), ey = clamp(G.H / 2 + Math.sin(ang) * G.H, sa.t + mg + 110, G.H - sa.b - 150);
    c.save(); c.translate(ex, ey);
    c.globalAlpha = 0.85; circ(c, 0, 0, 26, 'rgba(0,0,0,0.45)'); c.globalAlpha = 1;
    c.font = '24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.ic || '🦹', 0, 1);
    c.rotate(ang); c.beginPath(); c.moveTo(38, 0); c.lineTo(26, -9); c.lineTo(26, 9); c.closePath(); c.fillStyle = '#ffd60a'; c.fill();
    c.restore();
  }

  /* =====================================================================
     DESENHAR — as vistas pseudo-3D (lado, frente, trás)
     ===================================================================== */
  const NEAR = 12;
  function camEsp(x, y, z) { const dx = x - cam.x, dy = y - cam.y; return { s: -dx * cam.sn + dy * cam.cs, f: dx * cam.cs + dy * cam.sn, z: z }; }
  function projP(q) { return { x: G.W / 2 + q.s / q.f * cam.F, y: cam.hor + (cam.z - q.z) / q.f * cam.F }; }
  function poli3D(c, pts, cor) {
    let ps = pts.map(function (p) { return camEsp(p[0], p[1], p[2]); });
    const out = [];
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i], b = ps[(i + 1) % ps.length];
      const ain = a.f >= NEAR, bin = b.f >= NEAR;
      if (ain) out.push(a);
      if (ain !== bin) { const k = (NEAR - a.f) / (b.f - a.f); out.push({ s: a.s + (b.s - a.s) * k, f: NEAR, z: a.z + (b.z - a.z) * k }); }
    }
    if (out.length < 3) return;
    c.beginPath();
    out.forEach(function (q, i) { const p = projP(q); if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); });
    c.closePath(); c.fillStyle = cor; c.fill();
  }
  function quadChao(c, x0, y0, x1, y1, cor, z) { z = z || 0; G.real.raso = !z; poli3D(c, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], cor); G.real.raso = false; }

  function desenha3D(c, t) {
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, cam.hor);
    g.addColorStop(0, '#4895ef'); g.addColorStop(1, '#bde0fe');
    c.fillStyle = g; c.fillRect(0, 0, W, cam.hor + 1);
    c.fillStyle = '#74c69d'; c.fillRect(0, cam.hor, W, H - cam.hor);
    // chão: passeios, ruas, riscas e o parque
    quadChao(c, -RUA / 2, -RUA / 2, MUNDO + RUA / 2, MUNDO + RUA / 2, '#ced4da');
    for (let i = 0; i <= N; i++) {
      quadChao(c, i * CEL - RUA / 2, -RUA / 2, i * CEL + RUA / 2, MUNDO + RUA / 2, '#495057');
      quadChao(c, -RUA / 2, i * CEL - RUA / 2, MUNDO + RUA / 2, i * CEL + RUA / 2, '#495057');
    }
    const R2 = 1300;
    for (let i = 0; i <= N; i++) {
      const lx = i * CEL;
      if (Math.abs(lx - cam.x) < R2) for (let y = Math.floor((cam.y - R2) / 80) * 80; y < cam.y + R2; y += 80) if (y > 0 && y < MUNDO && bandaH(y) < 0 && bandaH(y + 40) < 0) quadChao(c, lx - 2.5, y, lx + 2.5, y + 40, '#f8f9fa');
      if (Math.abs(lx - cam.y) < R2) for (let x = Math.floor((cam.x - R2) / 80) * 80; x < cam.x + R2; x += 80) if (x > 0 && x < MUNDO && bandaV(x) < 0 && bandaV(x + 40) < 0) quadChao(c, x, lx - 2.5, x + 40, lx + 2.5, '#f8f9fa');
    }
    const pq = lugares.parque;
    quadChao(c, pq.x + 10, pq.y + 10, pq.x + pq.w - 10, pq.y + pq.h - 10, '#52b788');
    manchas.forEach(function (m) { if (dist(m.x, m.y, cam.x, cam.y) < 900) quadChao(c, m.x - m.r, m.y - m.r, m.x + m.r, m.y + m.r, m.cor, 0.5); });

    // tudo o resto, do mais longe para o mais perto
    const fEu = camEsp(eu.x, eu.y, 0).f;
    const lista = [];
    const longe = 2300;
    predios.forEach(function (b) {
      const px = clamp(cam.x, b.x, b.x + b.w), py = clamp(cam.y, b.y, b.y + b.h);
      const d = dist(cam.x, cam.y, px, py);
      if (d > longe) return;
      // atrás da câmara?
      const cs = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]];
      if (cs.every(function (q) { return camEsp(q[0], q[1], 0).f < NEAR; })) return;
      const pf = camEsp(px, py, 0).f;
      lista.push({ d: d, f: function () { desenhaPredio3D(c, b, pf < fEu - 15, t); } });
    });
    pq.arvores.forEach(function (a) { spriteLista(c, lista, a.x, a.y, 0, function (k) { c.font = Math.round(110 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText('🌳', 0, 8 * k); }); });
    veiculos.forEach(function (v) {
      spriteLista(c, lista, v.x, v.y, v.z, function (k, sh) {
        if (v.z > 3 && sh) { const q = camEsp(v.x, v.y, 0); if (q.f > NEAR) { const p = projP(q); elip(c, p.x - sh.x, p.y - sh.y, VEIC[v.tipo].len * 0.4 * cam.F / q.f, 6 * cam.F / q.f, 'rgba(0,0,0,0.2)'); } }
        const o = orientacao(v.a);
        c.scale(k, k); if (o.flip) c.scale(-1, 1);
        desenhaVeiculo3D(c, v, o.o, t);
      });
    });
    gente.forEach(function (p) { spriteLista(c, lista, p.x, p.y, 0, function (k) { const o = orientacao(p.a); c.scale(k, k); if (o.flip) c.scale(-1, 1); desenhaBoneco(c, p, o.o, t); }); });
    if (!eu.veiculo) spriteLista(c, lista, eu.x, eu.y, 0, function (k) {
      const o = orientacao(eu.a);
      c.scale(k, k);
      c.strokeStyle = 'rgba(255,214,10,0.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 22, 7, 0, 0, TAU); c.stroke();
      if (o.flip) c.scale(-1, 1);
      desenhaBoneco(c, eu, o.o, t);
    });
    tiros.forEach(function (s) {
      spriteLista(c, lista, s.x, s.y, s.z, function (k) { c.scale(k, k); const fake = { x: 0, y: 0, vx: 0, vy: 0, r: s.r, cor: s.cor, arma: s.arma, z: 34 }; desenhaTiroCima(c, fake, t); });
    });
    // sinais por cima dos prédios especiais
    predios.forEach(function (b) {
      if (!b.esp) return;
      spriteLista(c, lista, b.x + b.w / 2, b.y + b.h / 2, b.alto + 50, function (k) {
        k = Math.min(k, 1.1);   // ao pé da câmara o letreiro não tapa o ecrã
        c.font = Math.round(90 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.esp.ic, 0, 0);
        c.font = 'bold ' + Math.round(26 * k) + 'px sans-serif'; c.lineWidth = 4 * k; c.strokeStyle = 'rgba(0,0,0,0.6)';
        c.strokeText(b.esp.nome.toUpperCase(), 0, 64 * k); c.fillStyle = '#ffffff'; c.fillText(b.esp.nome.toUpperCase(), 0, 64 * k);
      }, true);
    });
    lista.sort(function (a, b) { return b.d - a.d; }).forEach(function (o) { c.save(); o.f(); c.restore(); });
    // textos a flutuar
    textos.forEach(function (tx) {
      const q = camEsp(tx.x, tx.y, 80 + (eu.z || 0));
      if (q.f < NEAR) return;
      const p = projP(q);
      c.globalAlpha = 1 - tx.age / tx.life;
      c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.strokeText(tx.t, p.x, p.y); c.fillStyle = tx.cor; c.fillText(tx.t, p.x, p.y);
      c.globalAlpha = 1;
    });
    miniMapa(c, t);
  }
  function spriteLista(c, lista, x, y, z, fn, porCima) {
    const q = camEsp(x, y, z);
    if (q.f < NEAR + 8 || q.f > 2300) return;
    const p = projP(q), k = cam.F / q.f;
    if (p.x < -300 * k || p.x > G.W + 300 * k) return;
    const d = dist(cam.x, cam.y, x, y) - (porCima ? 1 : 0);
    lista.push({ d: d, f: function () { const sh = { x: p.x, y: p.y }; c.translate(p.x, p.y); fn(k, { x: 0, y: 0 }); } });
  }
  function orientacao(a) {
    const rel = angDif(camYaw, a);
    if (Math.abs(rel) < Math.PI / 4) return { o: 'costas', flip: false };
    if (Math.abs(rel) > Math.PI * 3 / 4) return { o: 'frente', flip: false };
    return { o: 'lado', flip: Math.sin(rel) < 0 };
  }
  function desenhaPredio3D(c, b, transp, t) {
    if (transp) c.globalAlpha = 0.28;
    const x0 = b.x, x1 = b.x + b.w, y0 = b.y, y1 = b.y + b.h, h = b.alto;
    const faces = [];
    if (cam.y < y0) faces.push({ p: [[x0, y0], [x1, y0]], k: 0.78 });
    if (cam.y > y1) faces.push({ p: [[x1, y1], [x0, y1]], k: 0.95, sul: true });
    if (cam.x < x0) faces.push({ p: [[x0, y1], [x0, y0]], k: 0.7 });
    if (cam.x > x1) faces.push({ p: [[x1, y0], [x1, y1]], k: 0.85 });
    const perto = dist(cam.x, cam.y, clamp(cam.x, x0, x1), clamp(cam.y, y0, y1)) < 1100;
    faces.forEach(function (fc) {
      const a = fc.p[0], bb = fc.p[1];
      poli3D(c, [[a[0], a[1], 0], [bb[0], bb[1], 0], [bb[0], bb[1], h], [a[0], a[1], h]], sombra(b.cor, fc.k));
      if (perto) {
        // janelas
        const len = Math.hypot(bb[0] - a[0], bb[1] - a[1]), ux = (bb[0] - a[0]) / len, uy = (bb[1] - a[1]) / len;
        const nx = -uy * 0.6, ny = ux * 0.6;
        for (let z = 60; z < h - 25; z += 55) for (let s = 40; s < len - 40; s += 70) {
          const sx = a[0] + ux * s + nx, sy = a[1] + uy * s + ny;
          poli3D(c, [[sx, sy, z], [sx + ux * 26, sy + uy * 26, z], [sx + ux * 26, sy + uy * 26, z + 22], [sx, sy, z + 22]], 'rgba(255,255,255,0.45)');
        }
        if (fc.sul) {
          const mx = b.porta.x;
          poli3D(c, [[mx - 22, y1 + 1, 0], [mx + 22, y1 + 1, 0], [mx + 22, y1 + 1, 52], [mx - 22, y1 + 1, 52]], '#7f5539');
        }
      }
    });
    if (cam.z > h) poli3D(c, [[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], b.cor);
    c.globalAlpha = 1;
  }
  // nas vistas 3D um mapa pequenino ajuda a saber onde estamos
  function miniMapa(c, t) {
    const m = clamp(Math.min(G.W, G.H) * 0.26, 80, 140);
    const x = G.W - sa.r - 14 - m, y = sa.t + 74;
    const k = m / MUNDO;
    c.save();
    c.globalAlpha = 0.85; rr(c, x - 4, y - 4, m + 8, m + 8, 8); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fill(); c.globalAlpha = 1;
    caixa(c, x, y, m, m, '#6c757d');
    predios.forEach(function (b) { caixa(c, x + b.x * k, y + b.y * k, b.w * k, b.h * k, b.esp ? b.cor : '#adb5bd'); });
    gente.forEach(function (p) { if (p.papel !== 'civil') circ(c, x + p.x * k, y + p.y * k, 2.5, p.papel === 'policia' ? '#4cc9f0' : '#ff006e'); });
    c.translate(x + eu.x * k, y + eu.y * k); c.rotate(eu.a);
    c.beginPath(); c.moveTo(7, 0); c.lineTo(-5, -5); c.lineTo(-5, 5); c.closePath(); c.fillStyle = '#ffd60a'; c.fill();
    c.restore();
  }

  /* =====================================================================
     DESENHAR — a prisão
     ===================================================================== */
  function desenhaPrisao(c, t) {
    const W = G.W, H = G.H, A = areasPrisao(), k = A.k;
    c.fillStyle = '#ffe8a3'; c.fillRect(0, 0, W, A.chao);
    c.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = 0; x < W; x += 60 * k) c.fillRect(x, 0, 28 * k, A.chao);
    c.fillStyle = '#d4a373'; c.fillRect(0, A.chao, W, H - A.chao);
    // janela com grades de brincar
    const jx = W * 0.3, jy = A.chao - 330 * k, jw = 120 * k, jh = 90 * k;
    caixa(c, jx, jy, jw, jh, '#90e0ef'); circ(c, jx + jw * 0.75, jy + jh * 0.3, 12 * k, '#ffd60a');
    for (let q = 1; q < 4; q++) caixa(c, jx + q * jw / 4 - 3 * k, jy, 6 * k, jh, TINTAS[q]);
    // cama
    const cm = A.cama;
    caixa(c, cm.x, cm.y + cm.h * 0.35, cm.w, cm.h * 0.4, '#8d6e63');
    caixa(c, cm.x, cm.y - 20 * k, 12 * k, cm.h + 20 * k, '#6d4c41');
    rr(c, cm.x + 12 * k, cm.y + cm.h * 0.15, cm.w - 14 * k, cm.h * 0.3, 10 * k); c.fillStyle = '#4361ee'; c.fill();
    rr(c, cm.x + 16 * k, cm.y + cm.h * 0.02, 50 * k, cm.h * 0.22, 8 * k); c.fillStyle = '#ffffff'; c.fill();
    if (prisao.zzz > 0) { c.font = Math.round(30 * k) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('💤', cm.x + 40 * k, cm.y - 20 * k - (2 - prisao.zzz) * 20 * k); }
    // mesa com comida
    const ms = A.mesa;
    caixa(c, ms.x, ms.y + 20 * k, ms.w, 12 * k, '#a47148');
    caixa(c, ms.x + 10 * k, ms.y + 32 * k, 10 * k, ms.h - 32 * k, '#7f5539'); caixa(c, ms.x + ms.w - 20 * k, ms.y + 32 * k, 10 * k, ms.h - 32 * k, '#7f5539');
    c.font = Math.round(36 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom';
    const sobe = prisao.nham > 0 ? Math.sin(prisao.nham * 12) * 4 * k : 0;
    c.fillText('🍲', ms.x + ms.w * 0.2, ms.y + 22 * k + sobe); c.fillText('🍞', ms.x + ms.w * 0.5, ms.y + 22 * k - sobe); c.fillText('🍦', ms.x + ms.w * 0.8, ms.y + 22 * k + sobe);
    // TV
    caixa(c, W * 0.52, A.chao - 300 * k, 90 * k, 60 * k, '#222');
    caixa(c, W * 0.52 + 6 * k, A.chao - 294 * k, 78 * k, 48 * k, ['#4cc9f0', '#ffbe0b', '#06d6a0'][Math.floor(t) % 3]);
    // nós
    const meu = Object.assign({}, eu, { movendo: false, tonto: 0, efT: 0, sacos: 0 });
    c.save(); c.translate(A.eu.x, A.eu.y); c.scale(k * 2.2, k * 2.2); desenhaBoneco(c, meu, 'frente', t); c.restore();
    // grades à direita, com a porta, e o guarda simpático lá fora
    const gx = W * 0.8;
    for (let q = 0; q < 6; q++) caixa(c, gx + q * 18 * k, A.chao - 380 * k, 7 * k, 380 * k, '#adb5bd');
    caixa(c, gx, A.chao - 380 * k, 110 * k, 10 * k, '#6c757d');
    const guarda = { papel: 'policia', pele: '#c68642', arma: 0, movendo: false, efT: 0, tonto: 0 };
    c.save(); c.translate(A.guarda.x, A.guarda.y); c.scale(k * 2, k * 2); c.scale(-1, 1); desenhaBoneco(c, guarda, 'lado', t); c.restore();
    // relógio
    const falta = Math.max(0, Math.ceil(prisao.dur - prisao.t));
    c.textBaseline = 'middle'; c.textAlign = 'center';
    const ty = sa.t + 170;
    rr(c, W / 2 - 150, ty - 26, 300, 52, 26); c.fillStyle = 'rgba(0,0,0,0.55)'; c.fill();
    c.fillStyle = '#ffffff'; c.font = 'bold 24px sans-serif';
    c.fillText(modo === 'escolha' ? 'Já podes sair!' : '⛓️ Sais daqui a ' + falta + ' s', W / 2, ty);
    if (modo === 'prisao') {
      c.font = 'bold 18px sans-serif'; c.fillStyle = '#5c3d2e';
      c.fillText('Toca na comida ou na cama!', W / 2, ty + 48);
    }
    if (modo === 'escolha') {
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H);
      const bw = Math.min(W * 0.9, 480);
      rr(c, W / 2 - bw / 2, H * 0.3, bw, 74, 18); c.fillStyle = '#ffffff'; c.fill();
      c.fillStyle = '#1d4e89'; c.font = 'bold ' + Math.round(clamp(W / 22, 16, 24)) + 'px sans-serif';
      c.fillText('👮 Portaste-te bem!', W / 2, H * 0.3 + 24);
      c.fillText('Queres ser polícia?', W / 2, H * 0.3 + 52);
    }
  }

  /* =====================================================================
     DESENHAR — tudo
     ===================================================================== */
  S.draw = function (c, t) {
    if (!eu) return;
    if (modo === 'guarda') desenhaGuarda(c, t);
    else if (modo === 'prisao' || modo === 'escolha' || (modo === 'saindo' && prisao)) desenhaPrisao(c, t);
    else if (vista === 'cima') desenhaCima(c, t);
    else desenha3D(c, t);
    if (modo === 'rua' || modo === 'saindo') { desenhaHud(c, t); if (!prisao) desenhaJoy(c); }
    desenhaBotoes(c, t);
    if (fade) {
      const a = fade.t < fade.dur / 2 ? fade.t / (fade.dur / 2) : 1 - (fade.t - fade.dur / 2) / (fade.dur / 2);
      c.fillStyle = 'rgba(0,0,0,' + clamp(a, 0, 1) + ')'; c.fillRect(0, 0, G.W, G.H);
    }
  };
  function pilula(c, x, y, txt, cor) {
    c.font = 'bold 17px sans-serif';
    const w = c.measureText(txt).width + 24;
    rr(c, x, y - 16, w, 32, 16); c.fillStyle = cor || 'rgba(0,0,0,0.55)'; c.fill();
    c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, x + 12, y + 1);
    return w;
  }
  function desenhaHud(c, t) {
    const R = clamp(Math.min(G.W, G.H) * 0.085, 36, 54), r2 = R * 0.78;
    let y = sa.t + 14 + r2 * 2 + 30 + (G.W < 640 ? 56 : 0);   // no telemóvel ao alto fica por baixo da faixa do título
    const x = sa.l + 14;
    pilula(c, x, y, eu.papel === 'mau' ? '🦹 MAUZÃO' : '👮 POLÍCIA', eu.papel === 'mau' ? 'rgba(90,24,154,0.85)' : 'rgba(29,78,137,0.9)');
    y += 38;
    pilula(c, x, y, eu.papel === 'mau' ? '📦 ' + stats.guardadoTotal + ' moedas' : '⛓️ ' + stats.apanhados + ' apanhados');
    y += 38;
    if (eu.papel === 'mau' && eu.sacos) { pilula(c, x, y, '💰'.repeat(eu.sacos) + ' às costas'); y += 38; }
    if (eu.procurado > 0) {
      const on = Math.floor(t * 4) % 2 === 0;
      pilula(c, x, y, '🚨 Polícias atrás de ti!', on ? 'rgba(230,57,70,0.9)' : 'rgba(29,53,87,0.9)');
    }
  }
  function desenhaJoy(c) {
    const R = joy.R;
    const cx = joy.on ? joy.cx : joy.rx, cy = joy.on ? joy.cy : joy.ry;
    c.save();
    c.globalAlpha = joy.on ? 0.45 : 0.22;
    circ(c, cx, cy, R, '#ffffff');
    c.globalAlpha = joy.on ? 0.85 : 0.4;
    circ(c, cx + joy.dx * R * 0.6, cy + joy.dy * R * 0.6, R * 0.45, '#ffffff');
    c.restore();
  }
  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.94, 0.94);
      if (b.w) {
        rr(c, -b.w / 2, -b.h / 2, b.w, b.h, 22); c.fillStyle = prem ? '#ffffff' : b.cor; c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.stroke();
        let fs = Math.round(clamp(b.h * 0.34, 18, 30));
        c.font = 'bold ' + fs + 'px sans-serif';
        const tw = c.measureText(b.ic).width;
        if (tw > b.w - 30) { fs = Math.floor(fs * (b.w - 30) / tw); c.font = 'bold ' + fs + 'px sans-serif'; }
        c.fillStyle = prem ? b.cor : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(b.ic, 0, 2);
        c.restore(); return;
      }
      if (b.pisca) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.22, b.cor); c.globalAlpha = 1; }
      c.globalAlpha = 0.82; circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.arma != null) {
        const kk = b.r / 30;
        c.save(); c.translate(-15 * kk, -2 * kk); desenhaArma(c, b.arma, kk); c.restore();
        for (let i = 0; i < ARMAS.length; i++) circ(c, (i - 1.5) * b.r * 0.28, b.r * 0.6, b.r * (i === b.arma ? 0.12 : 0.07), i === b.arma ? '#ffd60a' : 'rgba(255,255,255,0.7)');
      } else if (b.mascara != null) {
        c.save(); c.translate(0, -2); c.scale(b.r / 16, b.r / 16); desenhaCabeca(c, { papel: 'mau', mascara: b.mascara, pele: eu.pele }, 'frente', t); c.restore();
        for (let i = 0; i < MASCARAS.length; i++) circ(c, (i - 2) * b.r * 0.24, b.r * 0.68, b.r * (i === b.mascara ? 0.11 : 0.065), i === b.mascara ? '#ffd60a' : 'rgba(255,255,255,0.7)');
      } else {
        c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.95) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(b.ic, 0, 2);
      }
      if (b.etiqueta) {
        c.font = 'bold 15px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
        const w = c.measureText(b.etiqueta).width + 18;
        rr(c, b.r + 8, -14, w, 28, 14); c.fillStyle = 'rgba(0,0,0,0.55)'; c.fill();
        c.fillStyle = '#ffffff'; c.fillText(b.etiqueta, b.r + 17, 1);
      }
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      modo: modo, vista: vista, fade: !!fade,
      eu: eu ? { papel: eu.papel, x: Math.round(eu.x), y: Math.round(eu.y), a: +eu.a.toFixed(2), mascara: MASCARAS[eu.mascara], arma: ARMAS[eu.arma].nome,
        sacos: eu.sacos, procurado: +eu.procurado.toFixed(1), veiculo: eu.veiculo ? eu.veiculo.lado + ':' + eu.veiculo.tipo : null, z: Math.round(eu.z || 0), tonto: +eu.tonto.toFixed(2) } : null,
      acao: acaoAtual() ? acaoAtual().o : null,
      gente: gente ? gente.map(function (p) { return p.papel[0] + (p.simpatico ? '*' : '') + (p.amigo ? '+' : '') + (p.sacos ? '$' : ''); }).join('') : '',
      presos: presos ? presos.length : 0, tiros: tiros ? tiros.length : 0,
      prisao: prisao ? { t: +prisao.t.toFixed(1), oferta: prisao.oferta } : null,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y); }),
      guarda: guarda ? { maus: guarda.maus.map(function (m) { return (m.policia ? 'P:' : '') + m.atv + ':' + Math.round(m.x); }).join(','), fuga: guarda.fuga ? guarda.fuga.fase + (guarda.fuga.amigo ? '*' : '') : null, conversa: guarda.conversa ? guarda.conversa.fase + (guarda.conversa.sim != null ? ':' + guarda.conversa.sim : '') : null } : null, trancada: trancada,
      stats: stats
    };
  };
  function vaiA(x, y) { if (eu.veiculo) saiVeiculo(true); eu.x = x; eu.y = y; eu.tonto = 0; }
  S.api = {
    estado: function () { return S.debug(); },
    // botões: fogo, arma, mascara, acao, sair, vista, serPolicia, serMau
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99); },
    joy: function (dx, dy) { if (dx == null) { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; } else { joy.on = true; joy.id = -5; joy.cx = joy.rx; joy.cy = joy.ry; joy.dx = dx; joy.dy = dy; } },
    vista: function (v) { if (v) vista = v; if (v === 'lado') camYaw = -Math.PI / 2; if (v === 'tras') camYaw = eu.a; if (v === 'frente') camYaw = eu.a + Math.PI; return vista; },
    vai: function (x, y) { vaiA(x, y); return S.api.estado().acao; },
    // perto de um sítio: banco, esconderijo, esquadra, loja (0-3)
    perto: function (o, i) {
      const l = o === 'loja' ? lugares.lojas[i || 0] : lugares[o];
      vaiA(l.x, l.y + 10);
      return acaoAtual() ? acaoAtual().o : null;
    },
    pertoVeiculo: function (tipo, lado) {
      const v = veiculos.find(function (w) { return w.tipo === tipo && w.lado === (lado || eu.papel); });
      if (!v) return null;
      vaiA(v.x + 40, v.y + 40);
      return acaoAtual() ? acaoAtual().o : null;
    },
    papel: function (p) { if (p === 'policia') viraPolicia(); else if (p === 'mau') viraMau(); return eu.papel; },
    apanhado: function () { eu.procurado = 5; eu.graca = 0; apanhado(null); return modo; },
    acabaFade: function () { if (fade) { if (!fade.feito) fade.fn(); fade = null; } return modo; },
    acabaPrisao: function () { if (prisao) prisao.t = prisao.dur; return modo; },
    oferta: function (b) { if (prisao) prisao.oferta = !!b; return prisao && prisao.oferta; },
    // põe um polícia (ou mauzão) mesmo ao nosso lado
    policiaPerto: function (simpatico) {
      let p = gente.find(function (g) { return g.papel === 'policia' && !!g.simpatico === !!simpatico; });
      if (!p) return null;
      p.x = eu.x + 30; p.y = eu.y; p.tonto = 0;
      return p.simpatico ? 'simpatico' : 'policia';
    },
    mauPerto: function (dx) {
      let p = gente.find(function (g) { return g.papel === 'mau'; });
      if (!p) return null;
      p.x = eu.x + (dx || 120); p.y = eu.y; p.tonto = 0; p.estado = 'anda';
      return gente.filter(function (g) { return g.papel === 'mau'; }).length;
    },
    guarda: function () { fade = null; eu.papel = 'policia'; if (eu.veiculo) saiVeiculo(true); entraGuarda(); if (fade) { fade.fn(); fade = null; } return modo; },
    fuga: function () { if (guarda) { guarda.cd = 0; atualizaGuarda(0.001); } return guarda && guarda.fuga ? guarda.fuga.fase : null; },
    // a que distância de nós andam os polícias amigos (ex-presos)
    amigos: function () { return gente.filter(function (g) { return g.amigo; }).map(function (g) { return Math.round(dist(g.x, g.y, eu.x, eu.y)) + ':' + g.estado; }); },
    // perguntar a um preso se quer ser polícia (sim = true/false força a resposta seguinte)
    pergunta: function (sim) { if (!guarda) return null; if (sim != null) guarda.forca = !!sim; guarda.conversa = null; if (guarda.fuga && !guarda.fuga.amigo) guarda.fuga = null; pergunta(); return guarda.conversa ? 'pergunta' : null; },
    tranca: function (b) { trancada = b == null ? !trancada : !!b; return trancada; },
    // transformar o veículo onde estamos no robô gigante (e outra vez de volta)
    transforma: function () { if (eu.veiculo && TRANSFORMA[eu.veiculo.tipo]) transforma(); return eu.veiculo ? eu.veiculo.tipo : null; },
    disparaA: function () { const p = gente.find(function (g) { return g.papel !== eu.papel && g.papel !== 'civil'; }); if (!p) return null; eu.a = Math.atan2(p.y - eu.y, p.x - eu.x); eu.cd = 0; dispara(eu, true); return tiros.length; }
  };

  G.scenes.policias = S;
})();
