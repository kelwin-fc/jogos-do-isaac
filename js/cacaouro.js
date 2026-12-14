/* Cena — A CAÇA AO OURO, pedido pelo Isaac (2026-12-14).

   "Vamos fazer um jogo de caça-ouro: temos que caçar ouro até ganhar moedas e ganharmos tudo.
   E nós somos o Aranhão Verde, mas sem músculos."
   Depois: "Tem que ser muito, muito, muito difícil." e "Mas não temos o martelo. Nós é que
   destruímos para ganhar ouro."

   O herói é o NOSSO Aranhão Verde (js/aranhaverde.js), com o mesmo fato verde, o cinto cor de
   laranja, os olhos amarelos e a aranha preta no peito, mas MAGRINHO: corpo fininho e ágil.

   Como se joga (tudo visto de lado):
   - Anda-se por 6 sítios: A VILA (banco, loja, terreno da casa), O RIO, A MINA, AS MONTANHAS,
     A GRUTA (escura) e O DESERTO.
   - SETAS como no Aranhão: ⬆ anda para a frente, ⬅ ➡ viram, ⬇ desce de uma rocha. 🦘 salta.
   - NADA DE FERRAMENTAS: o Aranhão parte tudo com 👊 SOCOS e 🦶 PONTAPÉS: pedregulhos, rochas e
     paredes da mina, os baús da gruta e os X escondidos no deserto. Cada coisa precisa de MUITOS
     golpes. 🕸️ puxa o ouro longe ou alto e também PEDRAS soltas: com a pedra nas mãos, 🕸️ (ou 👊)
     atira-a contra uma rocha e parte-a de uma vez. 🥣 peneira dentro do rio.
   - É MUITO DIFÍCIL (mas nunca acaba mal): o ouro é raro e está escondido; o rio tem uma corrente
     funda; há buracos nas montanhas e na gruta escura; areia movediça no deserto; pedras a cair na
     mina, nas montanhas e na gruta (a sombra avisa). Se o Aranhão cair, perde algum ouro do saco e
     volta ao último sítio seguro.
   - Os BANDIDOS DO BIGODE são rápidos, roubam metade do saco e fogem; saltam por cima das bolas de
     teia e precisam de 3 teias seguidas para ficarem num casulo. Depois devolvem o ouro e ficam
     AMIGOS. Ninguém se magoa.
   - O ouro troca-se por 🪙 no BANCO da vila ou na BALANÇA do deserto. A LOJA é cara: luvas fortes,
     botas de saltar, peneira grande, lanterna, carrinho de mina, cavalo, balão e a casa. Com tudo:
     festa e troféu 🏆, e pode-se continuar.
   - As moedas, o saco, as compras e os amigos ficam guardados no localStorage.
   - Para afinar há um piloto automático: G.scenes.cacaouro.api.piloto(minutos). */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const NOME = 'cacaouro';
  const GUARDA = 'isaacCacaOuro';

  /* ---------- afinação (medida com o piloto automático) ---------- */
  const DIF = {
    GRAV: 2100, ANDA: 340, CAVALO: 620, BALAO: 280, SALTO: 960, SALTO_BOTAS: 1180, SALTO_CAV: 1060,
    SACO: 15, SACO_CARRINHO: 40, TEIA_MAX: 700, ZIP_V: 1200, BOLA_V: 1000, BOLA_CD: 0.55,
    SOCO: 1, PONTAPE: 3, LUVAS: 2, PEDRA: 6,
    BANDIDO_V: 310, BANDIDO_DASH: 440, FOGE_V: 400, BANDIDO_VE: 600, TEIAS_PRENDE: 5, DESVIA: 0.45,
    CORRENTE: 110, PERDE: 0.3, PEDRAS_CAEM: [2.2, 4.2]
  };
  const RENASCE = { 1: 90, 3: 150, 10: 300 };   // segundos até o ouro voltar a aparecer
  const MW = 9600;
  const ZONAS = [
    { id: 'vila', nome: 'A VILA', x0: 0, x1: 1500, cor: '#f4a261' },
    { id: 'rio', nome: 'O RIO', x0: 1500, x1: 3100, cor: '#48cae4' },
    { id: 'mina', nome: 'A MINA', x0: 3100, x1: 4700, cor: '#7f5539' },
    { id: 'montanhas', nome: 'AS MONTANHAS', x0: 4700, x1: 6300, cor: '#9a8c98' },
    { id: 'gruta', nome: 'A GRUTA', x0: 6300, x1: 7800, cor: '#3c096c' },
    { id: 'deserto', nome: 'O DESERTO', x0: 7800, x1: MW, cor: '#e9c46a' }
  ];
  const RIO0 = 1750, RIO1 = 2900;
  // os perigos do chão: a corrente funda do rio, os buracos e a areia movediça
  const PERIGOS = [
    { x0: 2230, x1: 2470, tipo: 'corrente' },
    { x0: 5010, x1: 5250, tipo: 'buraco' },
    { x0: 5770, x1: 6000, tipo: 'buraco' },
    { x0: 7140, x1: 7370, tipo: 'buraco' },
    { x0: 8990, x1: 9200, tipo: 'areia' }
  ];
  const BANCO = { x: 430, nome: 'BANCO' }, BALANCA = { x: 7960, nome: 'BALANÇA' }, LOJA_X = 930, CASA_X = 1250;
  const TETO_MINA = -400, TETO_GRUTA = -440;
  const LOJA = [
    { id: 'luvas', ic: '🥊', nome: 'LUVAS FORTES', preco: 120, diz: 'Luvas fortes! Agora os socos e os pontapés partem o dobro!' },
    { id: 'botas', ic: '👢', nome: 'BOTAS DE SALTAR', preco: 160, diz: 'Botas de saltar! Agora salto muito mais alto e mais longe!' },
    { id: 'peneira', ic: '🥣', nome: 'PENEIRA GRANDE', preco: 140, diz: 'Uma peneira grande! No rio sai mais ouro de cada vez!' },
    { id: 'lanterna', ic: '🔦', nome: 'LANTERNA', preco: 180, diz: 'Uma lanterna! Na gruta escura já vejo os baús e os buracos!' },
    { id: 'carrinho', ic: '🛒', nome: 'CARRINHO DE MINA', preco: 260, diz: 'Um carrinho de mina! Agora levo muito mais ouro de cada vez!' },
    { id: 'cavalo', ic: '🐴', nome: 'CAVALO', preco: 340, diz: 'Um cavalo! Carrega no botão do cavalo para ir a galopar e saltar longe!' },
    { id: 'balao', ic: '🎈', nome: 'BALÃO', preco: 440, diz: 'Um balão! Carrega no balão e voa por cima dos buracos!' },
    { id: 'casa', ic: '🏡', nome: 'A CASA', preco: 640, diz: 'Uma casa só nossa, lá na vila!' },
    { id: 'fogos', ic: '🎆', nome: 'FOGO DE ARTIFÍCIO', preco: 40, repete: true, diz: 'Fogo de artifício! Olha para o céu!' }
  ];
  const TUDO = ['luvas', 'botas', 'peneira', 'lanterna', 'carrinho', 'cavalo', 'balao', 'casa'];
  // o que se parte: vida (golpes), ouro que dá, e segundos até voltar
  const COVA = {
    pedra: { hp: 8, cd: 120, alt: 70 },
    rocha: { hp: 12, cd: 150, alt: 80 },
    parede: { hp: 20, cd: 240, alt: 200 },
    bau: { hp: 10, cd: 240, alt: 70 },
    x: { hp: 8, cd: 240, alt: 40 }
  };

  let tempo, falaT, stats, sa, dados, festa, zonaAtual, zonaT, dicaSaco, flash, caemT, dicas;
  let heroi, plats, pontos, ouros, covas, pedras, caem, bandidos, bolas, voadores, parts, textos, nuvens, cactos, camelo;
  let camx, camy, camk, botoes, held, just, toques, loja, hudMoedas;
  const SETAS = ['cima', 'baixo', 'esq', 'dir'];

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  let mudo = false;   // o piloto automático corre calado
  function sfx(n) { if (!mudo && G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (mudo) return;
    if (!ja && falaT > 0) return;
    falaT = 2.8;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (!mudo && G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (!mudo && G.addStars) G.addStars(n); }
  function texto(t, x, y, cor, tam) { if (mudo) return; textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#ffd60a', tam: tam || 34 }); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function zonaDe(x) { for (let i = 0; i < ZONAS.length; i++) if (x < ZONAS[i].x1) return ZONAS[i]; return ZONAS[ZONAS.length - 1]; }
  function brilhos(x, y, n, cor) {
    if (mudo) return;
    for (let i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-220, 220), vy: rnd(-300, -40), r: rnd(3, 7), age: 0, life: rnd(0.4, 0.9), cor: cor || '#ffd60a', g: 500 });
  }
  function poeira(x, y, n, cor) {
    if (mudo) return;
    for (let i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-200, 200), vy: rnd(-240, -40), r: rnd(5, 12), age: 0, life: rnd(0.4, 0.8), cor: cor || 'rgba(160,130,100,0.8)', g: 300 });
  }
  function noRio(x) { return x > RIO0 && x < RIO1; }
  function perigoEm(x) { for (let i = 0; i < PERIGOS.length; i++) { const p = PERIGOS[i]; if (x > p.x0 && x < p.x1) return p; } return null; }
  function pertoDePerigo(x, m) { for (let i = 0; i < PERIGOS.length; i++) { const p = PERIGOS[i]; if (x > p.x0 - m && x < p.x1 + m) return p; } return null; }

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
    const d = { moedas: 0, saco: 0, tem: {}, amigos: {}, trofeu: false, fogos: 0 };
    try {
      if (typeof localStorage !== 'undefined') {
        const v = JSON.parse(localStorage.getItem(GUARDA) || 'null');
        if (v && typeof v === 'object') {
          d.moedas = Math.max(0, v.moedas | 0); d.saco = Math.max(0, v.saco | 0);
          d.tem = v.tem || {}; d.amigos = v.amigos || {}; d.trofeu = !!v.trofeu; d.fogos = v.fogos | 0;
        }
      }
    } catch (e) { /* começa do zero */ }
    return d;
  }
  function guarda() {
    if (mudo) return;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(GUARDA, JSON.stringify(dados)); } catch (e) { /* sem guardar */ }
  }
  function cap() { return dados.tem.carrinho ? DIF.SACO_CARRINHO : DIF.SACO; }
  function cheio() { return dados.saco >= cap(); }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    tempo = 0; falaT = 0; festa = 0; zonaAtual = null; zonaT = 0; dicaSaco = 0; flash = 0; caemT = 3; dicas = {};
    stats = { pepitas: 0, peneiradas: 0, golpes: 0, partidas: 0, pedradas: 0, teias: 0, trocas: 0, compras: 0, roubos: 0, roubado: 0, amigos: 0, quedas: 0, perdido: 0, cabecadas: 0 };
    dados = carrega();
    hudMoedas = dados.moedas;
    sa = seguro();
    heroi = { x: 700, y: 0, vx: 0, vy: 0, dir: 1, st: 'chao', plat: null, modo: 'pe', acao: null, passo: 0, inv: 0, zip: null, fio: null,
      golpeCd: 0, bolaCd: 0, caiT: 0, tonto: 0, levT: 0, pedra: null, seguroX: 700 };
    criaMundo();
    bolas = []; voadores = []; parts = []; textos = []; caem = [];
    camx = heroi.x; camy = -200; camk = 1;
    held = {}; just = {}; toques = {};
    loja = { aberta: false, t: 0, msg: null, msgT: 0, brilho: null };
    botoes = [];
    layout();
    ligaToques();
    banner('🕷️💰 A CAÇA AO OURO 💰🕷️', 2600);
    if (dados.moedas || dados.saco || Object.keys(dados.tem).length) diz('Olá outra vez! Vamos caçar mais ouro!', true);
    else diz('Eu sou o Aranhão Verde, magrinho e rápido! Parto as pedras com socos e pontapés para encontrar ouro. É muito difícil!', true);
  };
  S.exit = function () { desligaToques(); guarda(); };

  function criaMundo() {
    // as rochas das montanhas (plataformas: aterra-se por cima)
    plats = [
      { x: 4820, w: 180, y: -210 }, { x: 5110, w: 200, y: -420 }, { x: 5390, w: 230, y: -630 },
      { x: 5700, w: 200, y: -430 }, { x: 6010, w: 190, y: -220 }, { x: 5440, w: 170, y: -850 },
      { x: 8380, w: 120, y: -170 }   // o cacto grande do deserto (só pela teia)
    ];
    // onde nasce o ouro solto (pouco, e quase sempre em sítios difíceis)
    pontos = [];
    function p(x, y, v) { pontos.push({ x: x, y: y, v: v, cd: 0 }); }
    p(1350, 0, 1);                                                   // a vila: só um, para aprender
    p(3020, 0, 1);                                                   // a margem do rio
    p(3560, TETO_MINA + 40, 3); p(4380, TETO_MINA + 40, 3);          // no teto da mina (teia)
    p(plats[2].x + 120, plats[2].y, 3); p(plats[4].x + 90, plats[4].y, 1); p(plats[5].x + 85, plats[5].y, 3);
    p(6240, 0, 1);
    p(5525, -1240, 10);                                              // o ninho dourado lá no alto
    p(6520, 0, 1); p(6760, TETO_GRUTA + 40, 3); p(7255, TETO_GRUTA + 40, 3);   // a gruta (um por cima do buraco)
    p(8620, 0, 1); p(8440, -170, 3);                                 // o deserto
    ouros = [];
    pontos.forEach(function (q) { nasceOuro(q); });
    // o que se parte com socos e pontapés
    covas = [];
    function cv(x, tipo) { const k = COVA[tipo]; covas.push({ x: x, y: 0, tipo: tipo, hp: k.hp, hpMax: k.hp, cd: 0, cdMax: k.cd, abana: 0, visto: tipo !== 'x' }); }
    cv(1660, 'pedra'); cv(3040, 'pedra');
    cv(3330, 'rocha'); cv(3640, 'parede'); cv(3880, 'rocha'); cv(4250, 'parede'); cv(4470, 'rocha');
    cv(4900, 'pedra'); cv(6130, 'pedra');
    cv(6650, 'bau'); cv(7030, 'bau'); cv(7600, 'bau'); cv(6850, 'pedra');
    cv(8270, 'x'); cv(8760, 'x'); cv(9320, 'x'); cv(8560, 'pedra');
    // as pedras soltas que a teia puxa e se atiram contra as rochas
    pedras = [];
    [1580, 3480, 4120, 4770, 6220, 6560, 8150, 8700].forEach(function (x) { pedras.push({ x: x, y: 0, hx: x, st: 'chao', vx: 0, vy: 0, cd: 0, rot: 0 }); });
    // os bandidos do bigode (um em cada sítio)
    bandidos = [];
    [
      { nome: 'Bigodes', x: 2600, z0: 1550, z1: 3080, cor: '#e63946' },
      { nome: 'Chapelão', x: 4000, z0: 3150, z1: 4680, cor: '#3a86ff' },
      { nome: 'Dedos-Leves', x: 5500, z0: 4720, z1: 6280, cor: '#8338ec' },
      { nome: 'Barbas', x: 6900, z0: 6320, z1: 7780, cor: '#fb8500' },
      { nome: 'Sacola', x: 8700, z0: 8050, z1: 9550, cor: '#2a9d8f' }
    ].forEach(function (b, i) {
      bandidos.push({ nome: b.nome, x: b.x, y: 0, vx: 0, dir: i % 2 ? 1 : -1, z0: b.z0, z1: b.z1, cor: b.cor, st: dados.amigos[b.nome] ? 'amigo' : 'anda', t: rnd(1, 3), roubado: 0, dica: false,
        presenteCd: 10, passo: rnd(0, 6), teias: 0, teiaT: 0, lento: 0, salto: 0, dashT: 0, dashCd: rnd(2, 4), yOff: 0 });
    });
    nuvens = [];
    for (let k = 0; k < 16; k++) nuvens.push({ x: semente(k, 3) * MW, y: -700 - semente(k, 4) * 600, s: 50 + semente(k, 5) * 60 });
    cactos = [];
    for (let k = 0; k < 9; k++) { const x = 8050 + k * 190 + semente(k, 6) * 80; if (!pertoDePerigo(x, 30)) cactos.push({ x: x, h: 60 + semente(k, 7) * 70 }); }
    camelo = { x: 9420 };
  }
  function nasceOuro(q) {
    q.cd = 0;
    ouros.push({ x: q.x, y: q.y, v: q.v, ponto: q, vy: 0, vx: 0, voa: false, chao: true, fase: rnd(0, TAU) });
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
    if (loja.aberta) { toqueLoja(p); return; }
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
      if (SETAS.indexOf(b.nome) >= 0 && b.nome !== t.nome && dist(p.x, p.y, b.x, b.y) <= b.r * 1.05) {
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

  /* ---------- o botão grande muda conforme o sítio ---------- */
  function livre() { const h = heroi; return h.tonto <= 0 && h.st !== 'levado' && h.st !== 'afunda' && h.st !== 'zip'; }
  function acaoAqui() {
    const h = heroi;
    if (loja.aberta || !livre()) return null;
    const noChao = h.st === 'chao' && h.y > -5 && h.modo !== 'balao' || (h.modo === 'balao' && h.y > -20);
    if (noChao && !h.pedra) {
      if (Math.abs(h.x - LOJA_X) < 120) return { tipo: 'loja', ic: '🛍️', cor: '#e76f51' };
      if (dados.saco > 0 && (Math.abs(h.x - BANCO.x) < 140 || Math.abs(h.x - BALANCA.x) < 130)) return { tipo: 'troca', ic: '💰', cor: '#f4a100' };
    }
    const cv = covaPerto();
    if (cv && h.y > -60) return { tipo: 'soco', ic: '👊', cor: '#d62828', cova: cv, pisca: true };
    if (noChao && !h.pedra && noRio(h.x) && !perigoEm(h.x)) return { tipo: 'peneira', ic: '🥣', cor: '#0096c7' };
    return { tipo: 'soco', ic: '👊', cor: '#9d0208', vazio: true };
  }
  function covaPerto() {
    let m = null, md = 100;
    covas.forEach(function (cv) { if (cv.cd > 0) return; const d = Math.abs(cv.x - heroi.x); if (d < md) { md = d; m = cv; } });
    return m;
  }
  function modos() { const m = ['pe']; if (dados.tem.cavalo) m.push('cavalo'); if (dados.tem.balao) m.push('balao'); return m; }
  const IC_MODO = { pe: '🚶', cavalo: '🐴', balao: '🎈' };

  function layout() {
    saT -= 1;
    if (!saCache || saT <= 0) { saCache = seguro(); saT = 30; }
    sa = saCache;
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.085, 36, 54), d = R * 2.35;
    const fx = W - sa.r - 18 - R * 1.1, fy = H - sa.b - 18 - R * 1.1;
    const h = heroi;
    botoes = [];
    if (loja.aberta) return;
    const a = acaoAqui() || { ic: '👊', cor: '#9d0208', vazio: true };
    botoes.push({ nome: 'acao', x: fx, y: fy, r: R * 1.1, ic: h.pedra ? '🪨' : a.ic, cor: a.cor, pisca: !!a.pisca || a.tipo === 'troca' || a.tipo === 'loja', apagado: !!a.vazio && !h.pedra });
    botoes.push({ nome: 'teia', x: fx - d, y: fy + R * 0.1, r: R, ic: h.pedra ? '🪨' : '🕸️', cor: '#2b9348', ativo: !!h.fio || !!h.pedra });
    botoes.push({ nome: 'salto', x: fx, y: fy - d, r: R, ic: h.modo === 'balao' ? '⏫' : '🦘', cor: '#3a86ff' });
    const alvo = banditoAlvo();
    botoes.push({ nome: 'bola', x: fx - d, y: fy - d, r: R * 0.92, ic: '🎯', cor: '#6a4c93', carga2: h.bolaCd > 0 ? 1 - h.bolaCd / DIF.BOLA_CD : null, pisca: !!alvo && alvo.st !== 'anda' });
    botoes.push({ nome: 'pontape', x: fx - d * 2, y: fy - d * 0.45, r: R * 0.92, ic: '🦶', cor: '#9d0208', pisca: !!(a && a.cova), carga2: h.golpeCd > 0 && h.acao && h.acao.tipo === 'pontape' ? 0 : null });
    if (deitado) { botoes[3].x = fx - d * 2; botoes[3].y = fy + R * 0.2; botoes[1].y = fy - d * 0.55; botoes[1].x = fx - d * 1.05; botoes[4].x = fx - d * 2.05; botoes[4].y = fy - d * 1.0; }
    else { botoes[4].x = fx - d; botoes[4].y = fy - d * 2; }
    const ms = modos();
    if (ms.length > 1) {
      const prox = ms[(ms.indexOf(h.modo) + 1) % ms.length];
      botoes.push({ nome: 'modo', x: deitado ? fx - d * 1.05 : fx, y: deitado ? fy - d * 1.55 : fy - d * 2, r: R * 0.92, ic: IC_MODO[prox], cor: '#bc6c25' });
    }
    // as setas (como no Aranhão): ⬆ anda para a frente, ⬅ ➡ viram, ⬇ desce
    const estreito = W < 440;
    const r2 = R * (estreito ? 0.76 : 0.8), sp = r2 * (estreito ? 1.9 : 2.05);
    const cx = sa.l + 12 + r2 + sp, cy = H - sa.b - 12 - r2 - sp;
    botoes.push({ nome: 'cima', x: cx, y: cy - sp, r: r2, ic: '⬆️', cor: '#495057', seta: true });
    botoes.push({ nome: 'baixo', x: cx, y: cy + sp, r: r2, ic: '⬇️', cor: '#495057', seta: true });
    botoes.push({ nome: 'esq', x: cx - sp, y: cy, r: r2, ic: '⬅️', cor: h.dir < 0 ? '#2b9348' : '#495057', seta: true });
    botoes.push({ nome: 'dir', x: cx + sp, y: cy, r: r2, ic: '➡️', cor: h.dir > 0 ? '#2b9348' : '#495057', seta: true });
  }

  const TECLAS = { acao: 'fire', teia: 'horn', bola: 'chama', salto: 'campo', pontape: 'desliza' };
  function carregou(n) { const I = G.input; return !!just[n] || !!(TECLAS[n] && I && I.just && I.just[TECLAS[n]]); }
  function segura(n) { const I = G.input; if (held[n]) return true; return !!(TECLAS[n] && I && I.held && I.held[TECLAS[n]]); }
  function setas() {
    const I = G.input, k = (I && I.held) || {}, j = (I && I.just) || {};
    return { fwd: !!(held.cima || k.up), down: !!(held.baixo || k.down), esq: !!(held.esq || k.left), dir: !!(held.dir || k.right), jd: !!(just.baixo || j.down) };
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
    if (loja.aberta) atualizaLoja(dt);
    else {
      atualizaHeroi(dt);
      atualizaBandidos(dt);
      atualizaBolas(dt);
      atualizaPedras(dt);
      atualizaCaem(dt);
    }
    atualizaOuro(dt);
    atualizaCovas(dt);
    atualizaParts(dt);
    atualizaZona(dt);
    hudMoedas += (dados.moedas - hudMoedas) * Math.min(1, dt * 6);
    if (Math.abs(hudMoedas - dados.moedas) < 0.5) hudMoedas = dados.moedas;
    if (festa > 0) {
      festa -= dt;
      if (Math.random() < dt * 4) fogo(camx + rnd(-500, 500), camy - rnd(150, 450));
    }
    // a câmara
    const W = G.W, H = G.H, deitado = W > H;
    camk = deitado ? clamp(Math.min(W / 780, H / 600), 0.42, 1.1) : clamp(Math.min(W / 560, H / 760), 0.5, 1.1);
    const f = deitado ? 0.7 : 0.6;
    const base = (0.5 - f) * H / camk;
    const ty = Math.min(base, heroi.y - 70 + 0.15 * H / camk);
    camx += (heroi.x + heroi.dir * 80 - camx) * Math.min(1, dt * 4);
    camy += (ty - camy) * Math.min(1, dt * 4);
    just = {};
  };

  function atualizaZona(dt) {
    zonaT -= dt;
    const z = zonaDe(heroi.x);
    if (z !== zonaAtual) {
      const antes = zonaAtual;
      zonaAtual = z;
      if (antes && zonaT <= 0) {
        banner(z.nome, 1600); zonaT = 3;
        const falas = {
          rio: 'O rio! Peneira na água baixinha. Cuidado com a corrente funda: salta por cima!',
          mina: 'A mina! Parte as rochas e as paredes com socos e pontapés. Cuidado com as pedras que caem: olha para a sombra!',
          montanhas: 'As montanhas! Há buracos no chão. Salta de rocha em rocha. Lá no alto há um ninho dourado!',
          gruta: dados.tem.lanterna ? 'A gruta! Com a lanterna vejo os baús e o buraco!' : 'A gruta está muito escura! Há um buraco escondido. Procura os brilhos: são baús!',
          deserto: 'O deserto! Há tesouros enterrados, mas os X estão escondidos. E cuidado com a areia movediça!',
          vila: 'A vila! O banco troca o ouro por moedas e a loja vende coisas fixes, mas caras.'
        };
        if (falas[z.id]) diz(falas[z.id]);
      }
    }
  }

  function atualizaHeroi(dt) {
    const h = heroi, s = setas();
    if (h.inv > 0) h.inv -= dt;
    if (h.bolaCd > 0) h.bolaCd -= dt;
    if (h.golpeCd > 0) h.golpeCd -= dt;
    if (h.fio) { h.fio.t -= dt; if (h.fio.t <= 0) h.fio = null; }

    // levado pela corrente ou a afundar na areia
    if (h.st === 'levado' || h.st === 'afunda') {
      h.levT -= dt;
      if (h.st === 'levado') { h.x += 420 * dt; h.y = Math.sin(tempo * 10) * 8 + 10; if (Math.random() < dt * 20) poeira(h.x, 0, 1, 'rgba(255,255,255,0.8)'); }
      else { h.y += 70 * dt; if (Math.random() < dt * 12) poeira(h.x, 0, 1, 'rgba(233,196,106,0.9)'); }
      if (h.levT <= 0) volta(h.st === 'levado' ? 'corrente' : 'areia');
      return;
    }
    if (h.tonto > 0) { h.tonto -= dt; h.vx *= 0.8; h.acao = null; }
    const pode = h.tonto <= 0;
    if (pode && s.esq) h.dir = -1;
    if (pode && s.dir) h.dir = 1;

    // trocar de transporte (a pé, cavalo, balão)
    if (pode && carregou('modo')) {
      const ms = modos();
      if (ms.length > 1) {
        h.modo = ms[(ms.indexOf(h.modo) + 1) % ms.length];
        h.acao = null;
        if (h.modo === 'cavalo') { sfx('hop'); diz('Upa, cavalinho!'); if (h.y < -5 && !h.plat) h.st = 'ar'; }
        else if (h.modo === 'balao') { sfx('whee'); diz('Lá vamos nós de balão!'); h.st = 'balao'; h.plat = null; h.vy = -120; }
        else { sfx('pop'); h.st = 'ar'; h.plat = null; }
        poeira(h.x, h.y, 8, 'rgba(255,255,255,0.8)');
      }
    }

    // a ação: socos e pontapés, peneirar, trocar, a loja
    const a = acaoAqui();
    if (h.acao) {
      h.acao.t += dt;
      const ac = h.acao;
      if ((ac.tipo === 'soco' || ac.tipo === 'pontape') && !ac.bateu && ac.t >= (ac.tipo === 'soco' ? 0.1 : 0.22)) { ac.bateu = true; golpe(ac.tipo); }
      if (ac.tipo === 'soco' && ac.t >= 0.26) h.acao = null;
      else if (ac.tipo === 'pontape' && ac.t >= 0.5) h.acao = null;
      else if (ac.tipo === 'peneira') {
        if (!mudo && Math.random() < dt * 8) parts.push({ x: h.x + h.dir * 40 + rnd(-20, 20), y: h.y - 30, vx: rnd(-60, 60), vy: rnd(-120, -40), r: rnd(3, 5), age: 0, life: 0.5, cor: 'rgba(170,220,255,0.9)', g: 400 });
        if (ac.t >= 2) { h.acao = null; acabaPeneira(); }
      }
    } else if (pode && a) {
      if (h.pedra && (carregou('acao') || carregou('teia'))) atiraPedra();
      else if (carregou('pontape') || (segura('pontape') && h.golpeCd <= 0)) {
        if (h.modo === 'balao' && h.y < -20) { /* no ar não dá */ }
        else { desmonta(); h.acao = { tipo: 'pontape', t: 0 }; h.golpeCd = 0.55; viraParaCova(); }
      } else if (carregou('acao') || (a.tipo === 'soco' && segura('acao') && h.golpeCd <= 0)) {
        if (a.tipo === 'loja') abreLoja();
        else if (a.tipo === 'troca') troca();
        else if (a.tipo === 'peneira') {
          if (cheio()) { diz('O saco está cheio! Leva o ouro ao banco!'); sfx('boing'); }
          else { desmonta(); h.acao = { tipo: 'peneira', t: 0 }; sfx('splash'); stats.peneiradas++; }
        } else if (!(h.modo === 'balao' && h.y < -20)) { desmonta(); h.acao = { tipo: 'soco', t: 0 }; h.golpeCd = 0.3; viraParaCova(); }
      }
    }
    const preso = !!h.acao && h.acao.tipo === 'peneira';

    if (pode && !h.acao && !h.pedra && carregou('teia')) atiraTeia();
    if (pode && carregou('bola') && h.bolaCd <= 0 && !preso) atiraBola();

    if (h.modo === 'balao') { atualizaBalao(dt, s); return; }

    // a andar (⬆ = para a frente); no rio a corrente empurra
    const naAgua = noRio(h.x) && h.y > -5 && h.st === 'chao';
    const vmax = (h.modo === 'cavalo' ? DIF.CAVALO : DIF.ANDA) * (naAgua && h.modo === 'pe' ? 0.75 : 1) * (h.pedra ? 0.8 : 1);
    const quer = pode && !preso && !h.acao && s.fwd ? h.dir * vmax : 0;
    h.vx += (quer - h.vx) * Math.min(1, dt * (quer ? 10 : 14));
    if (Math.abs(h.vx) > 20) h.passo += dt * Math.abs(h.vx) / 120;

    if (h.st === 'zip') {
      const z = h.zip, dx = z.x - h.x, dy = z.y - h.y, dd = Math.hypot(dx, dy);
      const st = DIF.ZIP_V * dt;
      if (dd <= st) { h.x = z.x; h.y = z.y; h.vx = 0; h.vy = 0; h.st = 'chao'; h.plat = z.plat; h.zip = null; sfx('hop'); poeira(h.x, h.y, 6); }
      else { h.x += dx / dd * st; h.y += dy / dd * st; }
      return;
    }
    if (h.st === 'chao') {
      if (carregou('salto') && pode && !preso) {
        h.vy = -(h.modo === 'cavalo' ? DIF.SALTO_CAV : dados.tem.botas ? DIF.SALTO_BOTAS : DIF.SALTO);
        h.st = 'ar'; h.plat = null; h.acao = null; sfx('hop');
      } else if (h.plat && s.jd && !preso) { h.st = 'ar'; h.plat = null; h.y += 4; h.caiT = 0.25; }
    }
    h.x += (h.vx + (naAgua && !h.acao && h.inv <= 0 ? DIF.CORRENTE : 0)) * dt;
    h.x = clamp(h.x, 40, MW - 40);
    if (h.st === 'chao' && h.plat) {
      const p = h.plat;
      if (h.x < p.x - 10 || h.x > p.x + p.w + 10) { h.st = 'ar'; h.plat = null; h.vy = 0; }
    }
    // o chão tem perigos
    if (h.st === 'chao' && !h.plat) {
      const pg = perigoEm(h.x);
      if (pg) entraPerigo(pg);
      else if (!pertoDePerigo(h.x, 140) && !naAgua && h.tonto <= 0) h.seguroX = h.x;
    }
    if (h.st === 'ar') {
      if (h.caiT > 0) h.caiT -= dt;
      const y0 = h.y;
      h.vy += DIF.GRAV * dt;
      h.y += h.vy * dt;
      if (h.vy > 0 && h.caiT <= 0) {
        for (let i = 0; i < plats.length; i++) {
          const p = plats[i];
          if (h.x >= p.x - 8 && h.x <= p.x + p.w + 8 && y0 <= p.y + 2 && h.y >= p.y) { h.y = p.y; h.vy = 0; h.st = 'chao'; h.plat = p; poeira(h.x, h.y, 4); break; }
        }
      }
      if (h.st === 'ar' && h.y >= 0) {
        const pg = perigoEm(h.x);
        if (pg && pg.tipo === 'buraco') { if (h.y > 420) volta('buraco'); }
        else if (y0 <= 2) { h.y = 0; h.vy = 0; h.st = 'chao'; h.plat = null; poeira(h.x, 0, 4); if (pg) entraPerigo(pg); }
        else if (h.y > 420) volta('buraco');
      }
    }
  }
  function entraPerigo(pg) {
    const h = heroi;
    h.acao = null;
    if (pg.tipo === 'buraco') { h.st = 'ar'; h.vy = 80; h.plat = null; sfx('whee'); }
    else if (pg.tipo === 'corrente') { h.st = 'levado'; h.levT = 1.3; h.vx = 0; sfx('splash'); diz('Socorro! A corrente leva-me!', true); }
    else if (pg.tipo === 'areia') { h.st = 'afunda'; h.levT = 1.3; h.vx = 0; sfx('gulp'); }
  }
  function desmonta() { const h = heroi; if (h.modo !== 'pe') { h.modo = 'pe'; if (h.y < -5) { h.st = 'ar'; h.plat = null; } else { h.st = 'chao'; h.y = 0; } } }
  function viraParaCova() { const cv = covaPerto(); if (cv) heroi.dir = cv.x >= heroi.x ? 1 : -1; }

  // cair, ser levado ou afundar: perde algum ouro e volta ao último sítio seguro (nunca acaba mal)
  function volta(motivo) {
    const h = heroi;
    const perde = dados.saco > 0 ? Math.max(1, Math.round(dados.saco * DIF.PERDE)) : 0;
    dados.saco -= perde; stats.quedas++; stats.perdido += perde;
    if (h.pedra) { largaPedra(h.pedra); h.pedra = null; }
    h.x = h.seguroX; h.y = 0; h.vx = h.vy = 0; h.st = 'chao'; h.plat = null; h.acao = null; h.zip = null; h.fio = null; h.inv = 1.5; h.tonto = 0;
    if (h.modo === 'balao') h.modo = 'pe';
    camx = h.x; flash = 0.6;
    const o = { buraco: 'Ai! Caí no buraco!', corrente: 'A corrente levou-me!', areia: 'Areia movediça! Puxa, puxa!' }[motivo] || 'Ai!';
    diz(o + (perde ? ' Perdi ' + perde + ' de ouro. ' : ' ') + 'Vamos outra vez!', true);
    if (perde) texto('-' + perde + ' 💰', h.x, h.y - 170, '#ff4d6d', 36);
    sfx('boing');
    guarda();
  }

  function atualizaBalao(dt, s) {
    const h = heroi;
    h.st = 'balao'; h.plat = null;
    const quer = s.fwd && !h.acao && h.tonto <= 0 ? h.dir * DIF.BALAO : 0;
    h.vx += (quer - h.vx) * Math.min(1, dt * 3);
    let qy = 0;
    if (segura('salto')) qy = -240;
    else if (s.down) qy = 240;
    h.vy += (qy - h.vy) * Math.min(1, dt * 3);
    h.x = clamp(h.x + h.vx * dt, 40, MW - 40);
    h.y = clamp(h.y + h.vy * dt, -1500, 0);
    const ceu = zonaDe(h.x).id;
    if ((ceu === 'mina' || ceu === 'gruta') && h.y < -300) { h.y = -300; h.vy = Math.max(0, h.vy); }
  }

  /* ---------- a teia: ouro, pedras, subir ---------- */
  function atiraTeia() {
    const h = heroi, hx = h.x + h.dir * 14, hy = h.y - 110;
    stats.teias++;
    // 1) o ouro ou a pedra solta mais perto (o ouro longe ou alto)
    let alvo = null, md = DIF.TEIA_MAX, tipo = null;
    ouros.forEach(function (o) {
      if (o.voa) return;
      const d = dist(hx, hy, o.x, o.y - 10);
      if (d < md && (o.y < h.y - 120 || d > 210)) { md = d; alvo = o; tipo = 'ouro'; }
    });
    pedras.forEach(function (p) {
      if (p.st !== 'chao' || p.cd > 0) return;
      const d = dist(hx, hy, p.x, p.y - 20);
      if (d < md && d > 50) { md = d; alvo = p; tipo = 'pedra'; }
    });
    if (alvo && tipo === 'ouro') {
      if (cheio()) { diz('O saco está cheio! Primeiro troca o ouro por moedas.'); sfx('boing'); return; }
      alvo.voa = true; alvo.chao = false;
      if (alvo.ponto) { alvo.ponto.cd = RENASCE[alvo.v] || 90; alvo.ponto = null; }
      h.fio = { x: alvo.x, y: alvo.y, t: 0.5, o: alvo };
      h.dir = alvo.x >= h.x ? 1 : -1;
      sfx('teia');
      return;
    }
    if (alvo && tipo === 'pedra') {
      alvo.st = 'puxa';
      h.fio = { x: alvo.x, y: alvo.y, t: 0.6, p: alvo };
      h.dir = alvo.x >= h.x ? 1 : -1;
      sfx('teia');
      return;
    }
    // 2) uma rocha lá em cima para onde subir
    if (h.modo !== 'balao') {
      let pl = null, pd = 1e9;
      plats.forEach(function (p) {
        if (p.y >= h.y - 60) return;
        const tx = clamp(h.x, p.x + 20, p.x + p.w - 20);
        const d = dist(h.x, h.y, tx, p.y);
        if (Math.abs(tx - h.x) < 320 && h.y - p.y < 520 && d < pd) { pd = d; pl = p; }
      });
      if (pl) {
        const tx = clamp(h.x, pl.x + 20, pl.x + pl.w - 20);
        h.st = 'zip'; h.zip = { x: tx, y: pl.y, plat: pl }; h.plat = null; h.vy = 0;
        h.fio = { x: tx, y: pl.y, t: 0.7 };
        h.acao = null;
        sfx('teia');
        return;
      }
    }
    // 3) a teia vai ao céu e dá um pulinho
    h.fio = { x: h.x + h.dir * 160, y: h.y - 420, t: 0.35 };
    sfx('teia');
    if (h.modo !== 'balao' && h.st === 'chao') { h.vy = -700; h.st = 'ar'; h.plat = null; }
  }
  function atiraPedra() {
    const h = heroi, p = h.pedra;
    if (!p) return;
    h.pedra = null;
    p.st = 'voa'; p.x = h.x + h.dir * 30; p.y = h.y - 130; p.vx = h.dir * 950; p.vy = -220;
    viraParaCova();
    p.vx = h.dir * 950;
    h.acao = { tipo: 'soco', t: 0.12, bateu: true };
    sfx('whoosh');
  }
  function largaPedra(p) { p.st = 'parte'; p.cd = 8; }
  function atualizaPedras(dt) {
    const h = heroi;
    pedras.forEach(function (p) {
      if (p.st === 'parte') { p.cd -= dt; if (p.cd <= 0) { p.st = 'chao'; p.x = p.hx; p.y = 0; p.cd = 0; } return; }
      if (p.st === 'puxa') {
        const tx = h.x, ty = h.y - 150, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), st = 900 * dt;
        if (h.fio && h.fio.p === p) { h.fio.x = p.x; h.fio.y = p.y; h.fio.t = Math.max(h.fio.t, 0.05); }
        if (d <= st + 5) {
          p.st = 'mao'; h.pedra = p; h.fio = null; sfx('pop');
          if (!dicas.pedra) { dicas.pedra = true; diz('Apanhei uma pedra! Agora atira-a contra uma rocha com a teia ou com o soco!', true); }
        } else { p.x += dx / d * st; p.y += dy / d * st; }
        return;
      }
      if (p.st === 'mao') { p.x = h.x; p.y = h.y - 150; return; }
      if (p.st === 'voa') {
        p.vy += 1400 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 12;
        // bateu numa rocha?
        for (let i = 0; i < covas.length; i++) {
          const cv = covas[i];
          if (cv.cd > 0 || !cv.visto) continue;
          if (Math.abs(p.x - cv.x) < 70 && p.y > cv.y - COVA[cv.tipo].alt - 20) {
            stats.pedradas++;
            texto('💥 PUM!', cv.x, cv.y - 140, '#ffffff', 40);
            danificaCova(cv, DIF.PEDRA);
            largaPedra(p); poeira(p.x, p.y, 10, 'rgba(120,110,100,0.9)');
            return;
          }
        }
        // ou num bandido?
        for (let i = 0; i < bandidos.length; i++) {
          const b = bandidos[i];
          if (b.st === 'amigo' || b.st === 'casulo') continue;
          if (dist(p.x, p.y, b.x, b.y - 60) < 70) { acertaBandido(b); largaPedra(p); return; }
        }
        if (p.y >= 0) {
          if (perigoEm(p.x) || p.x < 0 || p.x > MW) largaPedra(p);
          else { p.y = 0; p.st = 'chao'; poeira(p.x, 0, 5); sfx('kick'); }
        }
      }
    });
  }

  /* ---------- as pedras que caem (a sombra avisa) ---------- */
  function atualizaCaem(dt) {
    const h = heroi, z = zonaDe(h.x).id;
    if ((z === 'mina' || z === 'montanhas' || z === 'gruta') && h.st !== 'levado') {
      caemT -= dt;
      if (caemT <= 0) {
        caemT = rnd(DIF.PEDRAS_CAEM[0], DIF.PEDRAS_CAEM[1]);
        const x = clamp(h.x + h.vx * 0.9 + rnd(-150, 150), 60, MW - 60);
        // cai até à rocha por baixo (ou até ao chão)
        let alvoY = 0;
        plats.forEach(function (p) { if (x >= p.x && x <= p.x + p.w && p.y >= h.y - 5 && p.y < alvoY) alvoY = p.y; });
        if (perigoEm(x) && alvoY === 0) alvoY = 400;
        caem.push({ x: x, y: h.y - 700, alvoY: alvoY, vy: 0, aviso: 0.95, r: rnd(18, 26) });
      }
    }
    for (let i = caem.length - 1; i >= 0; i--) {
      const r = caem[i];
      if (r.aviso > 0) { r.aviso -= dt; continue; }
      r.vy += DIF.GRAV * dt; r.y += r.vy * dt;
      if (h.inv <= 0 && h.tonto <= 0 && dist(r.x, r.y, h.x, h.y - 80) < r.r + 32) { caem.splice(i, 1); cabecada(r); continue; }
      if (r.y >= r.alvoY) { caem.splice(i, 1); poeira(r.x, r.alvoY, 8, 'rgba(120,110,100,0.9)'); sfx('kick'); }
    }
  }
  function cabecada(r) {
    const h = heroi;
    stats.cabecadas++;
    h.tonto = 1.3; h.inv = 2.4; h.acao = null;
    poeira(r.x, r.y, 10, 'rgba(120,110,100,0.9)');
    sfx('ouch');
    const n = Math.min(2, dados.saco);
    if (n > 0) {
      dados.saco -= n;
      for (let k = 0; k < n; k++) ouros.push({ x: h.x, y: h.y - 60, v: 1, vx: rnd(-320, 320), vy: rnd(-600, -400), voa: false, chao: false, fase: 0, ponto: null, vida: 6, base: h.plat ? h.plat.y : 0 });
      guarda();
    }
    diz(n ? 'Ai! Uma pedra na cabeça! O ouro saltou do saco! Olha para as sombras!' : 'Ai! Uma pedra na cabeça! Olha para as sombras!', true);
  }

  /* ---------- os bandidos e a bola de teia ---------- */
  function banditoAlvo() {
    let m = null, md = 760;
    bandidos.forEach(function (b) {
      if (b.st === 'amigo' || b.st === 'casulo') return;
      const d = dist(heroi.x, heroi.y - 60, b.x, b.y - 60);
      if (d < md) { md = d; m = b; }
    });
    return m;
  }
  function atiraBola() {
    const h = heroi, b = banditoAlvo();
    h.bolaCd = DIF.BOLA_CD;
    const x = h.x + h.dir * 30, y = h.y - 90;
    if (b) h.dir = b.x >= h.x ? 1 : -1;
    bolas.push({ x: x, y: y, vx: (b ? (b.x >= h.x ? 1 : -1) : h.dir) * DIF.BOLA_V, vy: 0, alvo: b, t: 0, rot: 0, testou: false });
    sfx('teia');
  }
  function atualizaBolas(dt) {
    for (let i = bolas.length - 1; i >= 0; i--) {
      const bo = bolas[i];
      bo.t += dt; bo.rot += dt * 10;
      const b0 = bo.alvo;
      if (b0 && b0.st !== 'amigo' && b0.st !== 'casulo') {
        const tx = b0.x, ty = b0.y - 60, dx = tx - bo.x, dy = ty - bo.y, d = Math.hypot(dx, dy) || 1;
        bo.vx += (dx / d * DIF.BOLA_V - bo.vx) * Math.min(1, dt * 5);
        bo.vy += (dy / d * DIF.BOLA_V - bo.vy) * Math.min(1, dt * 5);
        // os bandidos são espertos: às vezes saltam por cima da bola
        if (!bo.testou && d < 190) { bo.testou = true; if (Math.random() < DIF.DESVIA && b0.salto <= 0) { b0.salto = 0.65; bo.alvo = null; texto('Hop!', b0.x, b0.y - 190, '#ffffff', 26); } }
      }
      bo.x += bo.vx * dt; bo.y += bo.vy * dt;
      let acertou = false;
      bandidos.forEach(function (b) {
        if (acertou || b.st === 'amigo' || b.st === 'casulo' || b.yOff < -50) return;
        if (dist(bo.x, bo.y, b.x, b.y - 60 + b.yOff) < 60) { acertou = true; acertaBandido(b); }
      });
      if (acertou || bo.t > 1.2) bolas.splice(i, 1);
    }
  }
  function acertaBandido(b) {
    b.teias++; b.teiaT = 3.5; b.lento = 1.3;
    sfx('rede'); brilhos(b.x, b.y - 60, 8, '#ffffff');
    if (b.teias >= DIF.TEIAS_PRENDE) prende(b);
    else texto('🕸️ ' + b.teias + '/' + DIF.TEIAS_PRENDE, b.x, b.y - 180, '#ffffff', 30);
    if (!dicas.teias) { dicas.teias = true; diz('Ele é forte! São precisas ' + DIF.TEIAS_PRENDE + ' teias seguidas para o prender!', true); }
  }
  function prende(b) {
    b.st = 'casulo'; b.t = 2.5; b.vx = 0; b.teias = 0; b.yOff = 0;
    sfx('rede'); brilhos(b.x, b.y - 60, 14, '#ffffff');
    texto('🕸️ APANHADO!', b.x, b.y - 170, '#ffffff', 34);
  }
  function atualizaBandidos(dt) {
    const h = heroi;
    bandidos.forEach(function (b) {
      b.t -= dt;
      const dx = h.x - b.x, d = Math.abs(dx);
      if (b.st === 'casulo') { if (b.t <= 0) fazAmigo(b); return; }
      if (b.st === 'amigo') {
        // os amigos trabalham no sítio deles e de vez em quando dão uma pepita ao Aranhão
        b.presenteCd -= dt;
        if (d < 320 && Math.abs(h.y - b.y) < 300 && b.presenteCd <= 0 && !cheio()) {
          b.presenteCd = 90;
          voadores.push({ x: b.x, y: b.y - 80, v: 1, t: 0, vy: -420, vx: dx > 0 ? 120 : -120 });
          diz(['Toma, Aranhão! Encontrei uma pepita para ti!', 'Olá amigo! Isto é para ti!'][Math.floor(Math.random() * 2)]);
          texto('🎁', b.x, b.y - 160, '#fff', 34);
        }
        b.vx = 0; b.yOff = 0;
        if (d < 260) b.dir = dx > 0 ? 1 : -1;
        b.passo += dt * 2;
        return;
      }
      if (b.lento > 0) b.lento -= dt;
      if (b.salto > 0) b.salto -= dt;
      if (b.teiaT > 0) { b.teiaT -= dt; if (b.teiaT <= 0 && b.teias > 0) { b.teias = 0; texto('Solto!', b.x, b.y - 180, '#ffd60a', 26); } }
      const temOuro = dados.saco > 0;
      const perto = d < DIF.BANDIDO_VE && Math.abs(h.y - b.y) < 260 && h.modo !== 'balao' && livre();
      const k = b.lento > 0 ? 0.3 : 1;
      if (b.st === 'foge') {
        b.vx = (dx > 0 ? -1 : 1) * DIF.FOGE_V * k;
        if (b.t <= 0) { b.st = 'anda'; b.t = rnd(2, 4); }
      } else if (temOuro && perto && b.x > b.z0 - 150 && b.x < b.z1 + 150) {
        if (b.st !== 'persegue') {
          b.st = 'persegue';
          if (!b.dica) { b.dica = true; diz('Cuidado! É o bandido ' + b.nome + '! É muito rápido e quer o teu ouro!', true); }
          else texto('😈 O OURO!', b.x, b.y - 170, '#ff4d6d', 28);
        }
        b.dashCd -= dt;
        if (b.dashCd <= 0) { b.dashT = 0.6; b.dashCd = rnd(2, 4); }
        if (b.dashT > 0) b.dashT -= dt;
        b.vx = (dx > 0 ? 1 : -1) * (b.dashT > 0 ? DIF.BANDIDO_DASH : DIF.BANDIDO_V) * k;
        if (d < 55 && Math.abs(h.y - b.y) < 90 && h.inv <= 0 && b.salto <= 0) rouba(b);
      } else {
        if (b.st === 'persegue') { b.st = 'anda'; b.t = 1; }
        if (b.t <= 0) { b.t = rnd(2, 5); b.vx = Math.random() < 0.3 ? 0 : (Math.random() < 0.5 ? -1 : 1) * 90; }
        if (b.x < b.z0) b.vx = Math.abs(b.vx) || 90;
        if (b.x > b.z1) b.vx = -(Math.abs(b.vx) || 90);
      }
      b.x = clamp(b.x + b.vx * dt, b.z0 - 300, b.z1 + 300);
      if (Math.abs(b.vx) > 5) { b.dir = b.vx > 0 ? 1 : -1; b.passo += dt * Math.abs(b.vx) / 60; }
      // os bandidos saltam por cima dos buracos (conhecem o caminho) e das bolas de teia
      const pg = perigoEm(b.x);
      b.yOff = pg ? -130 * Math.sin(Math.PI * (b.x - pg.x0) / (pg.x1 - pg.x0)) : 0;
      if (b.salto > 0) b.yOff = Math.min(b.yOff, -150 * Math.sin(Math.PI * b.salto / 0.65));
    });
  }
  function rouba(b) {
    const n = Math.min(dados.saco, Math.max(4, Math.ceil(dados.saco * 0.5)));
    if (n <= 0) return;
    dados.saco -= n; b.roubado += n; stats.roubos++; stats.roubado += n;
    heroi.inv = 2.5;
    b.st = 'foge'; b.t = 6;
    sfx('giggle');
    if (!mudo) for (let i = 0; i < Math.min(12, n); i++) parts.push({ x: heroi.x, y: heroi.y - 70, vx: (b.x - heroi.x) * 2 + rnd(-60, 60), vy: rnd(-380, -200), r: 8, age: 0, life: 0.6, cor: '#ffd60a', g: 900 });
    texto('-' + n, heroi.x, heroi.y - 160, '#ff4d6d', 32);
    diz('O ' + b.nome + ' roubou ' + n + ' de ouro! Apanha-o com 3 bolas de teia!', true);
    guarda();
  }
  function fazAmigo(b) {
    b.st = 'amigo'; b.presenteCd = 20;
    dados.amigos[b.nome] = true; stats.amigos++;
    const devolve = b.roubado + 1;
    b.roubado = 0;
    for (let i = 0; i < devolve; i++) voadores.push({ x: b.x, y: b.y - 70, v: 1, t: -i * 0.06, vy: rnd(-500, -320), vx: rnd(-140, 140) });
    sfx('heart'); estrelas(1);
    texto('💚 AMIGO!', b.x, b.y - 180, '#7CFC00', 38);
    diz('Desculpa, Aranhão! Toma o ouro de volta. Agora sou teu amigo!', true);
    guarda();
    if (bandidos.every(function (x) { return x.st === 'amigo'; })) { banner('💚 OS BANDIDOS SÃO TODOS AMIGOS! 💚', 2600); sfx('suit'); }
  }

  /* ---------- partir as coisas com socos e pontapés ---------- */
  function golpe(tipo) {
    const h = heroi, cv = covaPerto();
    stats.golpes++;
    if (!mudo) { const xx = h.x + h.dir * 60; for (let i = 0; i < 3; i++) parts.push({ x: xx, y: h.y - (tipo === 'soco' ? 95 : 50), vx: h.dir * rnd(100, 220), vy: rnd(-80, 80), r: 3, age: 0, life: 0.2, cor: '#ffffff', g: 0 }); }
    if (!cv) { sfx('kick'); return; }
    const base = tipo === 'soco' ? DIF.SOCO : DIF.PONTAPE;
    danificaCova(cv, base * (dados.tem.luvas ? DIF.LUVAS : 1));
  }
  function danificaCova(cv, dano) {
    if (!cv || cv.cd > 0) return;
    if (!cv.visto) { cv.visto = true; texto('❌ UM X!', cv.x, cv.y - 120, '#ff4d6d', 30); diz('Encontrei um X escondido! Há aqui um tesouro enterrado!', true); }
    cv.hp -= dano; cv.abana = 0.3;
    const cor = cv.tipo === 'x' ? 'rgba(233,196,106,0.9)' : cv.tipo === 'bau' ? 'rgba(160,120,80,0.9)' : 'rgba(120,110,100,0.9)';
    poeira(cv.x, cv.y - 20, 5, cor);
    sfx('kick');
    if (cv.hp > 0) {
      if (!mudo && !dicas['c' + cv.tipo]) { dicas['c' + cv.tipo] = true; diz({ pedra: 'Este pedregulho é duro! Muitos socos e pontapés!', rocha: 'Uma rocha com ouro! Dá-lhe com força!', parede: 'Uma parede da mina! É muito dura. Atira-lhe pedras com a teia!', bau: 'Um baú fechado! Parte o cadeado!', x: 'Escava com os pés!' }[cv.tipo], true); }
      return;
    }
    // partiu!
    stats.partidas++;
    cv.hp = cv.hpMax; cv.cd = cv.cdMax;
    if (cv.tipo === 'x') cv.visto = false;
    const premio = [];
    if (cv.tipo === 'pedra') { premio.push(1); if (Math.random() < 0.5) premio.push(1); if (Math.random() < 0.15) premio.push(3); }
    if (cv.tipo === 'rocha') { premio.push(1, 1); if (Math.random() < 0.4) premio.push(3); }
    if (cv.tipo === 'parede') { premio.push(1, 1, 3); if (Math.random() < 0.3) premio.push(10); }
    if (cv.tipo === 'x') { premio.push(10); texto('💎 TESOURO!', cv.x, cv.y - 150, '#ffd60a', 40); diz('Um tesouro escondido no deserto!', true); }
    if (cv.tipo === 'bau') { premio.push(10, 1); texto('🧰 UM BAÚ!', cv.x, cv.y - 150, '#ffd60a', 40); diz('Um baú cheio de ouro!', true); }
    if (premio.some(function (v) { return v >= 10; })) { sfx('tada'); estrelas(1); } else { sfx('star'); diz('Partiu! Olha o ouro!'); }
    poeira(cv.x, cv.y - 30, 14, cor);
    premio.forEach(function (v, i) {
      ouros.push({ x: cv.x, y: cv.y - 30, v: v, vx: rnd(-160, 160) + (i - premio.length / 2) * 30, vy: rnd(-650, -420), voa: false, chao: false, fase: rnd(0, TAU), ponto: null, vida: 40, base: 0 });
    });
    brilhos(cv.x, cv.y - 30, 18);
  }
  function acabaPeneira() {
    const tem = dados.tem.peneira;
    const premio = [];
    if (Math.random() > (tem ? 0.25 : 0.4)) premio.push(1);
    if (tem && Math.random() < 0.5) premio.push(1);
    if (Math.random() < (tem ? 0.18 : 0.08)) premio.push(3);
    if (!premio.length) { texto('só areia...', heroi.x, heroi.y - 170, '#ffffff', 26); if (!dicas.areia) { dicas.areia = true; diz('Só areia! No rio o ouro é raro. Tenta outra vez!'); } return; }
    let total = 0;
    premio.forEach(function (v, i) {
      total += v;
      voadores.push({ x: heroi.x + heroi.dir * 40 + i * 14, y: heroi.y - 30, v: v, t: -i * 0.12, vy: -380, vx: rnd(-60, 60) });
    });
    texto('+' + total + ' ✨', heroi.x, heroi.y - 170, '#ffd60a', 34);
    sfx('star');
  }

  /* ---------- trocar o ouro por moedas ---------- */
  function proximaCompra() { const id = TUDO.filter(function (i) { return !dados.tem[i]; })[0]; return id ? LOJA.filter(function (l) { return l.id === id; })[0] : null; }
  function troca() {
    const n = dados.saco;
    if (n <= 0) return;
    const onde = Math.abs(heroi.x - BANCO.x) < 160 ? BANCO : BALANCA;
    dados.moedas += n; dados.saco = 0; stats.trocas++;
    guarda();
    sfx('tada'); estrelas(1);
    if (!mudo) for (let i = 0; i < Math.min(30, n + 6); i++) parts.push({ x: onde.x + rnd(-40, 40), y: -160, vx: rnd(-260, 260), vy: rnd(-520, -200), r: 9, age: 0, life: rnd(0.8, 1.3), cor: '#ffd60a', g: 900, moeda: true });
    texto('+' + n + ' 🪙', onde.x, -260, '#ffd60a', 48);
    const prox = proximaCompra();
    if (!prox) diz('Tlim, tlim! Já tens ' + dados.moedas + ' moedas!', true);
    else diz('Tlim, tlim! ' + n + ' moedas! Agora tens ' + dados.moedas + '.' + (dados.moedas >= prox.preco ? ' Já dá para comprar ' + prox.nome.toLowerCase() + '!' : ' Para ' + prox.nome.toLowerCase() + ' faltam ' + (prox.preco - dados.moedas) + '.'), true);
  }

  /* ---------- o ouro ---------- */
  function apanha(v, x, y) {
    dados.saco += v; stats.pepitas++;
    if (v >= 10) texto('+' + v + ' 💰', x, y - 60, '#ffd60a', 42);
    else texto('+' + v, x, y - 60, '#ffd60a', v >= 3 ? 34 : 26);
    sfx(v >= 3 ? 'star' : 'pop');
    brilhos(x, y - 20, v >= 3 ? 10 : 5);
    if (cheio() && dicaSaco <= 0) { dicaSaco = 12; diz('O saco está cheio! Leva o ouro ao banco da vila ou à balança do deserto!', true); banner('💰 SACO CHEIO!', 1800); }
    guarda();
  }
  function atualizaOuro(dt) {
    const h = heroi, hx = h.x, hy = h.y - 60;
    if (dicaSaco > 0) dicaSaco -= dt;
    pontos.forEach(function (q) { if (q.cd > 0) { q.cd -= dt; if (q.cd <= 0) nasceOuro(q); } });
    for (let i = ouros.length - 1; i >= 0; i--) {
      const o = ouros[i];
      o.fase += dt * 3;
      if (o.voa) {
        const dx = hx - o.x, dy = hy - o.y, d = Math.hypot(dx, dy);
        const v = Math.max(700, d * 5) * dt;
        if (d <= v + 10) { ouros.splice(i, 1); apanha(o.v, hx, h.y); continue; }
        o.x += dx / d * v; o.y += dy / d * v;
        if (h.fio && h.fio.o === o) { h.fio.x = o.x; h.fio.y = o.y; h.fio.t = Math.max(h.fio.t, 0.05); }
        continue;
      }
      if (!o.chao) {
        o.vy += DIF.GRAV * dt; o.x += o.vx * dt; o.y += o.vy * dt;
        const base = o.base || 0;
        if (o.y >= base && !(base === 0 && perigoEm(o.x))) { o.y = base; o.vy = -o.vy * 0.3; o.vx *= 0.5; if (Math.abs(o.vy) < 60) { o.vy = 0; o.vx = 0; o.chao = true; } }
        if (o.y > 500) { ouros.splice(i, 1); continue; }   // caiu no buraco
        if (base < 0) { const pl = plats.filter(function (p) { return o.x >= p.x && o.x <= p.x + p.w && p.y === base; })[0]; if (!pl) o.base = 0; }
      }
      if (o.vida != null) { o.vida -= dt; if (o.vida <= 0) { ouros.splice(i, 1); continue; } }
      if (h.st === 'levado' || h.st === 'afunda') continue;
      if (dist(hx, hy, o.x, o.y - 10) < 85) {
        if (cheio()) { if (dicaSaco <= 0) { dicaSaco = 8; diz('O saco está cheio! Leva o ouro ao banco!'); } continue; }
        if (o.ponto) o.ponto.cd = RENASCE[o.v] || 90;
        ouros.splice(i, 1);
        apanha(o.v, o.x, o.y);
        if (o.v >= 10 && o.y < -1000) diz('O ninho dourado! Que tesouro!', true);
      }
    }
    for (let i = voadores.length - 1; i >= 0; i--) {
      const v = voadores[i];
      v.t += dt;
      if (v.t < 0) continue;
      if (v.t < 0.35) { v.vy += 1400 * dt; v.x += v.vx * dt; v.y += v.vy * dt; continue; }
      const dx = hx - v.x, dy = hy - v.y, d = Math.hypot(dx, dy), st = Math.max(600, d * 6) * dt;
      if (d <= st + 8) { voadores.splice(i, 1); dados.saco += v.v; stats.pepitas++; sfx('pop'); brilhos(hx, hy, 4); guarda(); continue; }
      v.x += dx / d * st; v.y += dy / d * st;
    }
  }
  function atualizaCovas(dt) {
    covas.forEach(function (cv) {
      if (cv.abana > 0) cv.abana -= dt;
      if (cv.cd > 0) cv.cd -= dt;
    });
  }

  /* ---------- a loja ---------- */
  function abreLoja() { loja.aberta = true; loja.t = 0; loja.msg = null; sfx('door'); diz('Bem-vindo à loja! Aqui tudo é caro!', true); held = {}; toques = {}; }
  function fechaLoja() { loja.aberta = false; sfx('door'); }
  function layoutLoja() {
    const W = G.W, H = G.H, deitado = W > H, s = seguro();
    const cols = deitado ? 5 : 3, rows = Math.ceil(LOJA.length / cols);
    const top = s.t + (deitado ? 78 : 130), bot = s.b + 50, pad = 16 + Math.max(s.l, s.r), gap = 10;
    let cw = Math.min(200, (W - pad * 2 - gap * (cols - 1)) / cols);
    let ch = Math.min(cw * 1.05, (H - top - bot - gap * (rows - 1)) / rows);
    cw = Math.min(cw, ch * 1.5);
    const x0 = (W - (cw * cols + gap * (cols - 1))) / 2;
    const R = LOJA.map(function (l, i) { const col = i % cols, row = Math.floor(i / cols); return { x: x0 + col * (cw + gap), y: top + row * (ch + gap), w: cw, h: ch }; });
    const fr = 30;
    return { R: R, fx: s.l + 16 + fr, fy: s.t + 16 + fr, fr: fr, top: top };
  }
  function toqueLoja(p) {
    const L = layoutLoja();
    if (dist(p.x, p.y, L.fx, L.fy) <= L.fr * 1.3) { fechaLoja(); return; }
    for (let i = 0; i < L.R.length; i++) {
      const r = L.R[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { compra(LOJA[i].id); return; }
    }
  }
  function compra(id) {
    const l = LOJA.filter(function (x) { return x.id === id; })[0];
    if (!l) return { ok: false };
    if (!l.repete && dados.tem[id]) { loja.msg = 'Já tens ' + l.nome.toLowerCase() + '!'; loja.msgT = 2; diz(loja.msg, true); return { ok: false, motivo: 'tem' }; }
    if (dados.moedas < l.preco) {
      const falta = l.preco - dados.moedas;
      loja.msg = 'Faltam ' + falta + ' 🪙 para ' + l.nome.toLowerCase() + '. Vai caçar mais ouro!'; loja.msgT = 2.5;
      diz('Faltam ' + falta + ' moedas. Vamos caçar mais ouro!', true); sfx('boing');
      return { ok: false, motivo: 'moedas' };
    }
    dados.moedas -= l.preco; stats.compras++;
    if (l.repete) { dados.fogos++; if (!mudo) for (let k = 0; k < 6; k++) setTimeout(function () { fogo(camx + rnd(-500, 500), camy - rnd(150, 450)); }, k * 300); }
    else dados.tem[id] = true;
    guarda();
    sfx('suit'); estrelas(1);
    loja.brilho = { i: LOJA.indexOf(l), t: 1 };
    loja.msg = l.ic + ' ' + l.nome + '!'; loja.msgT = 2.5;
    diz(l.diz, true);
    if (id === 'cavalo' || id === 'balao') heroi.modo = 'pe';
    if (!dados.trofeu && TUDO.every(function (x) { return dados.tem[x]; })) {
      dados.trofeu = true; guarda();
      if (mudo) ganhaTudo(); else setTimeout(ganhaTudo, 1800);
    }
    return { ok: true, moedas: dados.moedas };
  }
  function ganhaTudo() {
    loja.aberta = false;
    festa = 9;
    banner('🏆 GANHASTE TUDO! 🏆', 4000);
    sfx('tada'); estrelas(5);
    diz('Ganhámos tudo! As luvas, as botas, a peneira, a lanterna, o carrinho, o cavalo, o balão e a casa! Festa! Toma o troféu do caçador de ouro!', true);
  }
  function atualizaLoja(dt) {
    loja.t += dt;
    if (loja.msgT > 0) loja.msgT -= dt;
    if (loja.brilho) { loja.brilho.t -= dt; if (loja.brilho.t <= 0) loja.brilho = null; }
    if (G.input && G.input.just && (G.input.just.fire || G.input.just.esc)) fechaLoja();
  }

  /* ---------- partículas e fogo de artifício ---------- */
  function fogo(x, y) {
    const cores = ['#ffd60a', '#ff4d6d', '#4cc9f0', '#7CFC00', '#c77dff', '#ff9f1c'];
    const cor = cores[Math.floor(Math.random() * cores.length)];
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = rnd(220, 380); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(4, 7), age: 0, life: rnd(0.8, 1.3), cor: cor, g: 160 }); }
    sfx('pop');
  }
  function atualizaParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt; if (p.age >= p.life) { parts.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = textos.length - 1; i >= 0; i--) { const t = textos[i]; t.age += dt; t.y -= 50 * dt; if (t.age >= t.life) textos.splice(i, 1); }
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    const W = G.W, H = G.H, k = camk;
    const vw = W / k, vh = H / k;
    const x0 = camx - vw / 2 - 200, x1 = camx + vw / 2 + 200;
    const ytop = camy - vh / 2 - 50, ybot = camy + vh / 2 + 50;
    const z = zonaDe(camx);
    const g = c.createLinearGradient(0, 0, 0, H);
    if (festa > 0) { g.addColorStop(0, '#2b2d42'); g.addColorStop(1, '#5a189a'); }
    else if (z.id === 'deserto') { g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#ffe8a3'); }
    else { g.addColorStop(0, '#4cc9f0'); g.addColorStop(0.7, '#bde0fe'); g.addColorStop(1, '#e9f5ff'); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (festa <= 0) circ(c, W * 0.8, H * 0.15 + sa.t, Math.min(W, H) * 0.06, z.id === 'deserto' ? 'rgba(255,240,150,1)' : 'rgba(255,230,120,0.95)');

    c.save();
    c.translate(W / 2, H / 2); c.scale(k, k); c.translate(-camx, -camy);
    desenhaFundo(c, x0, x1);
    nuvens.forEach(function (n) {
      const xx = n.x + tempo * 12;
      if (xx < x0 - 200 || xx > x1 + 200) return;
      if (G.gfx && G.gfx.cloud) G.gfx.cloud(c, xx, n.y, n.s, 0.85);
    });
    if (x0 < 1500) desenhaVila(c, t, x0, x1);
    if (x1 > 3100 && x0 < 4700) desenhaMina(c, t, ytop);
    if (x1 > 4700 && x0 < 6300) desenhaMontanhas(c, t, ytop);
    if (x1 > 6300 && x0 < 7800) desenhaGruta(c, t, ytop);
    if (x1 > 7800) desenhaDeserto(c, t, x0, x1);
    // o chão
    ZONAS.forEach(function (zz) {
      const a = Math.max(x0, zz.x0), b = Math.min(x1, zz.x1);
      if (b <= a) return;
      const cores = { vila: ['#80b918', '#7f5539'], rio: ['#55a630', '#7f5539'], mina: ['#6f4518', '#432818'], montanhas: ['#6a994e', '#7f5539'], gruta: ['#3c3c54', '#22223b'], deserto: ['#e9c46a', '#d4a373'] }[zz.id];
      c.fillStyle = cores[0]; c.fillRect(a, 0, b - a, 22);
      c.fillStyle = cores[1]; c.fillRect(a, 22, b - a, ybot - 22);
    });
    if (x1 > RIO0 && x0 < RIO1) desenhaRio(c, t);
    PERIGOS.forEach(function (p) { if (p.x1 > x0 && p.x0 < x1 && p.tipo !== 'corrente') desenhaPerigo(c, p, t, ybot); });
    if (x1 > 7800) desenhaBalanca(c, t);
    plats.forEach(function (p, i) { if (p.x + p.w > x0 && p.x < x1) desenhaRocha(c, p, i); });
    covas.forEach(function (cv) { if (cv.x > x0 && cv.x < x1) desenhaCova(c, cv, t); });
    pedras.forEach(function (p) { if (p.st !== 'parte' && p.x > x0 && p.x < x1) desenhaPedra(c, p); });
    ouros.forEach(function (o) { if (o.x > x0 && o.x < x1) desenhaOuro(c, o.x, o.y, o.v, o.fase, t); });
    // a sombra das pedras que vão cair
    caem.forEach(function (r) {
      const a = r.aviso > 0 ? 1 - r.aviso / 0.95 : 1;
      c.fillStyle = 'rgba(0,0,0,' + (0.2 + 0.35 * a) + ')'; c.beginPath(); c.ellipse(r.x, r.alvoY + 2, r.r * (0.6 + a), 8, 0, 0, TAU); c.fill();
      if (r.aviso > 0 && Math.sin(t * 20) > 0) { c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ff4d6d'; c.fillText('❗', r.x, r.alvoY - 40); }
    });
    bandidos.forEach(function (b) { if (b.x > x0 - 100 && b.x < x1 + 100) desenhaBandido(c, b, t); });
    if (dados.tem.carrinho && heroi.modo === 'pe' && heroi.st === 'chao') desenhaCarrinho(c, heroi.x - heroi.dir * 95, heroi.y, t);
    desenhaHeroi(c, heroi, t);
    caem.forEach(function (r) { if (r.aviso <= 0) { circ(c, r.x, r.y, r.r, '#6c757d'); circ(c, r.x - r.r * 0.3, r.y - r.r * 0.3, r.r * 0.35, '#adb5bd'); } });
    // a frente da areia movediça e da água funda tapa o Aranhão
    PERIGOS.forEach(function (p) {
      if (p.x1 < x0 || p.x0 > x1) return;
      if (p.tipo === 'areia') { c.fillStyle = '#c9a227'; c.fillRect(p.x0, 8, p.x1 - p.x0, ybot - 8); }
    });
    if (x1 > RIO0 && x0 < RIO1) desenhaFunda(c, t);
    bolas.forEach(function (bo) { desenhaBolaTeia(c, bo.x, bo.y, 14, bo.rot); });
    voadores.forEach(function (v) { if (v.t >= 0) desenhaOuro(c, v.x, v.y, v.v, 0, t, true); });
    parts.forEach(function (p) {
      c.globalAlpha = 1 - p.age / p.life;
      if (p.moeda) { c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('🪙', p.x, p.y); }
      else circ(c, p.x, p.y, p.r, p.cor);
    });
    c.globalAlpha = 1;
    if (x1 > 6300 && x0 < 7800) desenhaEscuro(c, t, ytop, ybot);
    textos.forEach(function (tx) {
      c.globalAlpha = 1 - tx.age / tx.life;
      c.font = 'bold ' + tx.tam + 'px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.strokeText(tx.t, tx.x, tx.y);
      c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, tx.y);
    });
    c.globalAlpha = 1;
    c.restore();

    if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + (flash / 0.6 * 0.8) + ')'; c.fillRect(0, 0, W, H); }
    desenhaSeta(c, t);
    desenhaHud(c, t);
    desenhaBotoes(c, t);
    if (loja.aberta) desenhaLoja(c, t);
  };

  /* ---------------- o fundo e os sítios ---------------- */
  function desenhaFundo(c, x0, x1) {
    c.fillStyle = 'rgba(120,140,170,0.35)';
    for (let k = Math.floor((x0 - 2000) / 500); k < (x1 + 2000) / 500; k++) {
      const xx = k * 500 + camx * 0.45 - 1500, hh = 250 + semente(k, 9) * 350;
      if (xx > x1 || xx + 700 < x0) continue;
      c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx + 350, -hh); c.lineTo(xx + 700, 0); c.closePath(); c.fill();
    }
  }
  function casinha(c, x, w, h, cor, teto) {
    c.fillStyle = cor; c.fillRect(x, -h, w, h);
    c.fillStyle = teto; c.beginPath(); c.moveTo(x - 14, -h); c.lineTo(x + w / 2, -h - w * 0.45); c.lineTo(x + w + 14, -h); c.closePath(); c.fill();
    c.fillStyle = '#6d4c41'; rr(c, x + w / 2 - 18, -64, 36, 64, 6); c.fill();
    c.fillStyle = '#bde0fe'; c.fillRect(x + 16, -h + 24, 30, 26); c.fillRect(x + w - 46, -h + 24, 30, 26);
  }
  function placa(c, x, y, txt, cor) {
    c.font = 'bold 28px sans-serif'; c.textAlign = 'center';
    const w = c.measureText(txt).width + 30;
    c.fillStyle = cor || '#fff8e1'; rr(c, x - w / 2, y - 30, w, 42, 8); c.fill();
    c.strokeStyle = '#5d4037'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#3e2723'; c.fillText(txt, x, y);
  }
  function desenhaVila(c, t, x0, x1) {
    casinha(c, 60, 180, 160, '#ffcad4', '#c9184a');
    const bx = BANCO.x;
    c.fillStyle = '#e9ecef'; c.fillRect(bx - 150, -230, 300, 230);
    c.fillStyle = '#adb5bd'; c.beginPath(); c.moveTo(bx - 170, -230); c.lineTo(bx, -320); c.lineTo(bx + 170, -230); c.closePath(); c.fill();
    c.fillStyle = '#ced4da'; for (let i = 0; i < 5; i++) c.fillRect(bx - 130 + i * 60, -215, 20, 200);
    c.fillStyle = '#6d4c41'; rr(c, bx - 26, -90, 52, 90, 6); c.fill();
    placa(c, bx, -248, '🪙 BANCO');
    const lx = LOJA_X;
    c.fillStyle = '#fff3b0'; c.fillRect(lx - 120, -200, 240, 200);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e76f51'; c.fillRect(lx - 135 + i * 33.75, -200, 34, 34); }
    c.fillStyle = '#bde0fe'; c.fillRect(lx - 95, -140, 80, 70);
    c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('🥊', lx - 70, -92); c.fillText('🎈', lx - 34, -100);
    c.fillStyle = '#6d4c41'; rr(c, lx + 30, -100, 50, 100, 6); c.fill();
    placa(c, lx, -214, '🛍️ LOJA');
    const cx = CASA_X;
    if (dados.tem.casa) {
      casinha(c, cx - 110, 220, 190, '#caffbf', '#2b9348');
      c.fillStyle = '#5d4037'; c.fillRect(cx + 120, -300, 5, 120);
      c.fillStyle = '#36c752'; c.beginPath(); c.moveTo(cx + 125, -300); c.lineTo(cx + 185, -280); c.lineTo(cx + 125, -260); c.closePath(); c.fill();
      c.font = '20px sans-serif'; c.fillText('🕷️', cx + 147, -273);
    } else {
      c.strokeStyle = '#8d6e63'; c.lineWidth = 5;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(cx - 120 + i * 48, 0); c.lineTo(cx - 120 + i * 48, -50); c.stroke(); }
      c.beginPath(); c.moveTo(cx - 125, -36); c.lineTo(cx + 125, -36); c.stroke();
      placa(c, cx, -80, '🏡 À VENDA', '#ffe5ec');
    }
    if (dados.tem.cavalo && heroi.modo !== 'cavalo') desenhaCavalo(c, cx + 230, 0, -1, t, false);
    if (dados.trofeu) {
      const px = 660;
      c.fillStyle = '#adb5bd'; c.fillRect(px - 40, -70, 80, 70);
      c.font = '70px sans-serif'; c.textAlign = 'center'; c.fillText('🏆', px, -78 + Math.sin(t * 3) * 4);
      if (Math.sin(t * 5) > 0.6) { c.font = '22px sans-serif'; c.fillText('✨', px + 34, -130); }
    }
  }
  function desenhaRio(c, t) {
    c.fillStyle = '#7f5539'; c.fillRect(RIO0 - 20, 4, RIO1 - RIO0 + 40, 60);
    const g = c.createLinearGradient(0, -8, 0, 60);
    g.addColorStop(0, '#48cae4'); g.addColorStop(1, '#0077b6');
    c.fillStyle = g; c.fillRect(RIO0, -8, RIO1 - RIO0, 68);
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3;
    for (let x = RIO0 + 30; x < RIO1 - 40; x += 90) {
      const xx = x + ((t * 60) % 90);
      if (xx > RIO1 - 30) continue;
      c.beginPath(); c.moveTo(xx, -2); c.quadraticCurveTo(xx + 15, -8, xx + 30, -2); c.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const x = RIO0 + 60 + semente(i, 31) * (RIO1 - RIO0 - 120), on = Math.sin(t * 3 + i * 1.7);
      if (on > 0.6 && !perigoEm(x)) { c.globalAlpha = on; circ(c, x, 34, 3, '#ffd60a'); c.globalAlpha = 1; }
    }
    [RIO0 - 40, RIO1 + 20].forEach(function (x) { circ(c, x, -6, 22, '#adb5bd'); c.strokeStyle = '#2d6a4f'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + 30 + k * 10, 0); c.lineTo(x + 26 + k * 12, -60 - k * 8); c.stroke(); } });
    [1560, 3060].forEach(function (x) { c.fillStyle = '#6d4c41'; c.fillRect(x - 10, -150, 20, 150); circ(c, x, -170, 60, '#2d6a4f'); circ(c, x - 40, -140, 40, '#40916c'); circ(c, x + 40, -140, 40, '#40916c'); });
    placa(c, PERIGOS[0].x0 - 90, -120, '⚠️ FUNDO', '#ffe5ec');
  }
  function desenhaFunda(c, t) {
    // a parte funda do rio, com a corrente (desenha-se por cima do Aranhão)
    const p = PERIGOS[0];
    c.fillStyle = 'rgba(2,62,138,0.85)'; c.fillRect(p.x0, -14, p.x1 - p.x0, 80);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const xx = p.x0 + ((t * 260 + i * 60) % (p.x1 - p.x0 - 30));
      c.beginPath(); c.moveTo(xx, -8 + (i % 2) * 18); c.lineTo(xx + 26, -8 + (i % 2) * 18); c.lineTo(xx + 18, -14 + (i % 2) * 18); c.stroke();
    }
  }
  function desenhaPerigo(c, p, t, ybot) {
    if (p.tipo === 'buraco') {
      const g = c.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, '#2b2118'); g.addColorStop(1, '#000000');
      c.fillStyle = g; c.fillRect(p.x0, -2, p.x1 - p.x0, ybot + 4);
      c.fillStyle = '#5c4033'; c.fillRect(p.x0 - 8, -2, 10, 40); c.fillRect(p.x1 - 2, -2, 10, 40);
    } else if (p.tipo === 'areia') {
      c.fillStyle = '#c9a227'; c.fillRect(p.x0, -4, p.x1 - p.x0, 12);
      c.strokeStyle = 'rgba(120,90,20,0.6)'; c.lineWidth = 3;
      const mx = (p.x0 + p.x1) / 2;
      for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(mx, 2, i * 28 + Math.sin(t * 3 + i) * 4, i * 3, 0, 0, TAU); c.stroke(); }
    }
  }
  function desenhaMina(c, t, ytop) {
    c.fillStyle = '#6a994e'; c.beginPath(); c.moveTo(3050, 0); c.quadraticCurveTo(3900, -1500, 4750, 0); c.closePath(); c.fill();
    c.fillStyle = '#8d6e63'; c.fillRect(3150, TETO_MINA - 300, 1500, 300);
    c.fillStyle = '#3b2416'; c.fillRect(3150, TETO_MINA, 1500, -TETO_MINA);
    c.fillStyle = '#7f5539';
    for (let x = 3150; x < 4650; x += 60) { c.beginPath(); c.moveTo(x, TETO_MINA); c.lineTo(x + 30, TETO_MINA + 18 + semente(x, 1) * 20); c.lineTo(x + 60, TETO_MINA); c.closePath(); c.fill(); }
    for (let x = 3200; x < 4650; x += 300) {
      c.fillStyle = '#a47148'; c.fillRect(x, TETO_MINA, 22, -TETO_MINA); c.fillRect(x - 10, TETO_MINA, 160, 18);
      circ(c, x + 80, TETO_MINA + 60, 12, 'rgba(255,200,80,0.95)');
      c.globalAlpha = 0.1; circ(c, x + 80, TETO_MINA + 60, 55 + Math.sin(t * 4 + x) * 4, '#ffd166'); c.globalAlpha = 1;
    }
    c.fillStyle = '#495057'; c.fillRect(3150, -6, 1500, 5);
    for (let x = 3160; x < 4650; x += 40) { c.fillStyle = '#6d4c41'; c.fillRect(x, -4, 22, 8); }
    c.fillStyle = '#a47148'; c.fillRect(3130, TETO_MINA - 20, 34, -TETO_MINA + 20); c.fillRect(3100, TETO_MINA - 40, 110, 30);
    placa(c, 3160, TETO_MINA - 60, '👊 MINA');
    c.fillStyle = '#a47148'; c.fillRect(4640, TETO_MINA - 20, 34, -TETO_MINA + 20);
  }
  function desenhaMontanhas(c, t, ytop) {
    c.fillStyle = '#8d99ae';
    c.beginPath(); c.moveTo(4700, 0); c.lineTo(5000, -700); c.lineTo(5250, -450); c.lineTo(5530, -1100); c.lineTo(5800, -500); c.lineTo(6050, -800); c.lineTo(6300, 0); c.closePath(); c.fill();
    c.fillStyle = '#f8f9fa';
    c.beginPath(); c.moveTo(5450, -930); c.lineTo(5530, -1100); c.lineTo(5610, -930); c.closePath(); c.fill();
    const nx = 5525, ny = -1240;
    c.fillStyle = '#8d6e63'; c.beginPath(); c.ellipse(nx, ny + 12, 60, 20, 0, 0, TAU); c.fill();
    c.strokeStyle = '#6d4c41'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(nx - 60 + i * 20, ny + 4); c.lineTo(nx - 40 + i * 20, ny + 22); c.stroke(); }
  }
  function desenhaGruta(c, t, ytop) {
    c.fillStyle = '#495057'; c.beginPath(); c.moveTo(6250, 0); c.quadraticCurveTo(7050, -1400, 7850, 0); c.closePath(); c.fill();
    c.fillStyle = '#1b1b2f'; c.fillRect(6340, TETO_GRUTA, 1420, -TETO_GRUTA);
    c.fillStyle = '#3c3c54';
    for (let x = 6340; x < 7760; x += 70) { const hh = 30 + semente(x, 2) * 70; c.beginPath(); c.moveTo(x, TETO_GRUTA); c.lineTo(x + 35, TETO_GRUTA + hh); c.lineTo(x + 70, TETO_GRUTA); c.closePath(); c.fill(); }
    for (let i = 0; i < 10; i++) {
      const x = 6400 + semente(i, 51) * 1300, cor = ['#c77dff', '#4cc9f0', '#80ffdb'][i % 3];
      if (perigoEm(x) || perigoEm(x + 20)) continue;
      c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2 + i);
      c.fillStyle = cor; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 10, -40 - i % 3 * 10); c.lineTo(x + 20, 0); c.closePath(); c.fill();
      c.globalAlpha = 1;
    }
    c.fillStyle = '#495057'; c.fillRect(6300, TETO_GRUTA - 40, 50, -TETO_GRUTA + 40); c.fillRect(7760, TETO_GRUTA - 40, 50, -TETO_GRUTA + 40);
  }
  function desenhaEscuro(c, t, ytop, ybot) {
    const luz = dados.tem.lanterna;
    const r0 = luz ? 260 : 70, r1 = luz ? 760 : 260;
    const hx = heroi.x + (luz ? heroi.dir * 120 : 0), hy = heroi.y - 70;
    const g = c.createRadialGradient(hx, hy, r0, hx, hy, r1);
    g.addColorStop(0, 'rgba(5,5,20,0)'); g.addColorStop(1, luz ? 'rgba(5,5,20,0.6)' : 'rgba(5,5,20,0.93)');
    c.fillStyle = g; c.fillRect(6345, TETO_GRUTA - 60, 1410, ybot - TETO_GRUTA + 60);
    covas.forEach(function (cv) {
      if (cv.tipo !== 'bau' || cv.cd > 0) return;
      const on = luz ? 1 : Math.max(0, Math.sin(t * 1.5 + cv.x) - 0.3);
      if (on <= 0.05) return;
      c.globalAlpha = Math.min(1, on); c.font = (luz ? 34 : 22) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText('✨', cv.x, cv.y - 70 + Math.sin(t * 4) * 5); c.globalAlpha = 1;
    });
    if (luz) PERIGOS.forEach(function (p) { if (p.x0 > 6300 && p.x1 < 7800) { c.font = '30px sans-serif'; c.textAlign = 'center'; c.fillText('⚠️', (p.x0 + p.x1) / 2, -40); } });
    ouros.forEach(function (o) { if (o.x > 6340 && o.x < 7760 && !luz) { const on = 0.5 + 0.5 * Math.sin(t * 3 + o.fase); c.globalAlpha = on * 0.8; circ(c, o.x, o.y - 8, 6, '#ffd60a'); c.globalAlpha = 1; } });
  }
  function desenhaDeserto(c, t, x0, x1) {
    c.fillStyle = '#f4d58d';
    for (let k = 0; k < 6; k++) { const x = 7850 + k * 320; c.beginPath(); c.ellipse(x + 160, 0, 220, 80 + semente(k, 61) * 60, 0, Math.PI, TAU); c.fill(); }
    cactos.forEach(function (ca) {
      c.fillStyle = '#2d6a4f'; rr(c, ca.x - 12, -ca.h, 24, ca.h, 12); c.fill();
      rr(c, ca.x - 34, -ca.h * 0.7, 14, ca.h * 0.35, 7); c.fill(); c.fillRect(ca.x - 30, -ca.h * 0.42, 20, 10);
      rr(c, ca.x + 20, -ca.h * 0.85, 14, ca.h * 0.35, 7); c.fill(); c.fillRect(ca.x + 10, -ca.h * 0.57, 20, 10);
    });
    const p = plats[6];
    c.fillStyle = '#2d6a4f'; rr(c, p.x + 30, p.y, 60, -p.y, 26); c.fill();
    rr(c, p.x - 6, p.y + 50, 30, 80, 14); c.fill(); c.fillRect(p.x + 10, p.y + 100, 30, 18);
    rr(c, p.x + 96, p.y + 30, 30, 70, 14); c.fill(); c.fillRect(p.x + 80, p.y + 80, 30, 18);
    const cx = camelo.x;
    c.fillStyle = '#c68b59';
    c.beginPath(); c.ellipse(cx, -95, 70, 38, 0, 0, TAU); c.fill();
    circ(c, cx - 20, -130, 24, '#c68b59'); circ(c, cx + 22, -126, 22, '#c68b59');
    c.fillRect(cx - 55, -80, 14, 80); c.fillRect(cx - 25, -80, 14, 80); c.fillRect(cx + 15, -80, 14, 80); c.fillRect(cx + 45, -80, 14, 80);
    c.save(); c.translate(cx + 62, -110); c.rotate(-0.6); c.fillRect(0, -10, 70, 20); c.restore();
    c.beginPath(); c.ellipse(cx + 112, -168, 26, 16, 0, 0, TAU); c.fill();
    circ(c, cx + 120, -172, 3.5, '#000');
  }
  function desenhaBalanca(c, t) {
    const x = BALANCA.x;
    c.fillStyle = '#d4a373'; c.fillRect(x - 110, -150, 220, 150);
    c.fillStyle = '#bc6c25'; c.fillRect(x - 125, -170, 250, 24);
    c.fillStyle = '#6c757d'; c.fillRect(x - 4, -260, 8, 100); c.fillRect(x - 80, -262, 160, 6);
    const inc = Math.sin(t * 1.5) * 0.08;
    c.save(); c.translate(x, -258); c.rotate(inc);
    c.strokeStyle = '#6c757d'; c.lineWidth = 2;
    [-70, 70].forEach(function (dx) { c.beginPath(); c.moveTo(dx, 0); c.lineTo(dx - 18, 50); c.moveTo(dx, 0); c.lineTo(dx + 18, 50); c.stroke(); c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(dx, 52, 26, 7, 0, 0, TAU); c.fill(); });
    c.restore();
    placa(c, x, -290, '⚖️ BALANÇA');
  }
  function desenhaRocha(c, p, i) {
    if (i === 6) return;
    c.fillStyle = '#6c757d'; rr(c, p.x, p.y, p.w, 46, 14); c.fill();
    c.fillStyle = '#80b918'; rr(c, p.x - 4, p.y - 6, p.w + 8, 16, 8); c.fill();
    c.fillStyle = '#495057'; c.beginPath(); c.moveTo(p.x + 20, p.y + 44); c.lineTo(p.x + p.w / 2, p.y + 100); c.lineTo(p.x + p.w - 20, p.y + 44); c.closePath(); c.fill();
  }
  function rachas(c, cv, w, h) {
    const n = Math.floor((1 - cv.hp / cv.hpMax) * 6);
    c.strokeStyle = '#212529'; c.lineWidth = 2;
    for (let i = 0; i < n; i++) { const a = semente(i, cv.x) * w - w / 2, b = -semente(i, cv.x + 1) * h; c.beginPath(); c.moveTo(a, b); c.lineTo(a + 10, b + 16); c.lineTo(a + 2, b + 30); c.stroke(); }
  }
  function desenhaCova(c, cv, t) {
    const x = cv.x, ab = cv.abana > 0 ? Math.sin(cv.abana * 60) * 5 : 0;
    if (cv.cd > 0) {
      if (cv.tipo === 'x') return;   // o X fica escondido outra vez
      c.fillStyle = 'rgba(60,40,20,0.6)'; c.beginPath(); c.ellipse(x, 4, 40, 9, 0, 0, TAU); c.fill();
      if (cv.tipo === 'parede' || cv.tipo === 'rocha' || cv.tipo === 'pedra') { c.fillStyle = '#6c757d'; for (let i = 0; i < 4; i++) circ(c, x - 30 + i * 20, -6, 8, '#868e96'); }
      return;
    }
    c.save(); c.translate(x + ab, cv.y);
    if (cv.tipo === 'pedra') {
      c.fillStyle = '#868e96'; c.beginPath(); c.ellipse(0, -30, 52, 36, 0, 0, TAU); c.fill();
      c.fillStyle = '#adb5bd'; c.beginPath(); c.ellipse(-14, -44, 16, 10, -0.3, 0, TAU); c.fill();
      if (Math.sin(t * 3 + x) > 0.6) circ(c, 18, -30, 4, '#ffd60a');
      rachas(c, cv, 70, 60);
    } else if (cv.tipo === 'rocha') {
      c.fillStyle = '#6c757d'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(-40, -50); c.lineTo(-5, -80); c.lineTo(35, -60); c.lineTo(52, 0); c.closePath(); c.fill();
      c.strokeStyle = '#ffd60a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -20); c.lineTo(-10, -40); c.lineTo(10, -30); c.lineTo(30, -48); c.stroke();
      if (Math.sin(t * 4 + x) > 0.5) { c.font = '18px sans-serif'; c.textAlign = 'center'; c.fillText('✨', 20, -62); }
      rachas(c, cv, 70, 70);
    } else if (cv.tipo === 'parede') {
      c.fillStyle = '#5c4033'; rr(c, -60, -200, 120, 200, 10); c.fill();
      c.strokeStyle = '#3b2416'; c.lineWidth = 3;
      for (let r = 0; r < 6; r++) { c.beginPath(); c.moveTo(-60, -r * 34 - 30); c.lineTo(60, -r * 34 - 30); c.stroke(); for (let k = 0; k < 3; k++) { const xx = -40 + k * 40 + (r % 2) * 20; c.beginPath(); c.moveTo(xx, -r * 34 - 30); c.lineTo(xx, -r * 34 - 64); c.stroke(); } }
      c.strokeStyle = '#ffd60a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-40, -150); c.lineTo(-10, -120); c.lineTo(20, -140); c.lineTo(45, -100); c.stroke();
      rachas(c, cv, 100, 180);
    } else if (cv.tipo === 'x') {
      if (!cv.visto) {
        // escondido: só se vê um montinho de areia quando se está mesmo ao pé
        if (Math.abs(heroi.x - x) < 260) { c.fillStyle = '#ddb56a'; c.beginPath(); c.ellipse(0, 0, 44, 12, 0, Math.PI, TAU); c.fill(); }
      } else {
        c.fillStyle = '#d4a373'; c.beginPath(); c.ellipse(0, 0, 54, 18, 0, Math.PI, TAU); c.fill();
        c.strokeStyle = '#c1121f'; c.lineWidth = 9; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-22, -16); c.lineTo(22, 2); c.moveTo(22, -16); c.lineTo(-22, 2); c.stroke(); c.lineCap = 'butt';
        rachas(c, cv, 60, 20);
      }
    } else if (cv.tipo === 'bau') {
      c.fillStyle = '#6f4518'; rr(c, -38, -50, 76, 50, 8); c.fill();
      c.fillStyle = '#8b5e34'; rr(c, -40, -62, 80, 22, 10); c.fill();
      c.fillStyle = '#ffd60a'; c.fillRect(-40, -44, 80, 5);
      c.fillStyle = '#adb5bd'; rr(c, -9, -40, 18, 20, 4); c.fill();
      rachas(c, cv, 70, 50);
    }
    c.restore();
  }
  function desenhaPedra(c, p) {
    c.save(); c.translate(p.x, p.y - 18); c.rotate(p.rot);
    c.fillStyle = '#7d8597'; c.beginPath(); c.ellipse(0, 0, 22, 18, 0, 0, TAU); c.fill();
    c.fillStyle = '#adb5bd'; c.beginPath(); c.ellipse(-6, -6, 7, 5, 0, 0, TAU); c.fill();
    c.restore();
  }
  function desenhaOuro(c, x, y, v, fase, t, voa) {
    const r = v >= 10 ? 22 : v >= 3 ? 15 : 9;
    const by = y - r - (voa ? 0 : Math.abs(Math.sin(fase)) * 4);
    if (v >= 10) {
      c.fillStyle = '#8b5e34'; c.beginPath(); c.ellipse(x, by + 4, r, r * 0.9, 0, 0, TAU); c.fill();
      circ(c, x - 8, by - 12, 8, '#ffd60a'); circ(c, x + 6, by - 14, 9, '#ffc300'); circ(c, x, by - 20, 7, '#ffe066');
    } else {
      c.fillStyle = '#e0a800';
      c.beginPath(); c.moveTo(x - r, by + 2); c.lineTo(x - r * 0.5, by - r * 0.8); c.lineTo(x + r * 0.6, by - r * 0.9); c.lineTo(x + r, by + 1); c.lineTo(x + r * 0.4, by + r * 0.8); c.lineTo(x - r * 0.6, by + r * 0.7); c.closePath(); c.fill();
      c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(x - r * 0.15, by - r * 0.2, r * 0.6, r * 0.45, -0.3, 0, TAU); c.fill();
      circ(c, x - r * 0.35, by - r * 0.4, r * 0.18, '#fff8d6');
    }
    const s = Math.sin(t * 5 + x * 0.01);
    if (s > 0.5) { c.globalAlpha = (s - 0.5) * 2; c.font = (v >= 3 ? 22 : 16) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('✨', x + r, by - r); c.globalAlpha = 1; }
  }
  function desenhaCarrinho(c, x, y, t) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#6c757d'; c.beginPath(); c.moveTo(-46, -60); c.lineTo(46, -60); c.lineTo(36, -16); c.lineTo(-36, -16); c.closePath(); c.fill();
    c.fillStyle = '#495057'; c.fillRect(-48, -64, 96, 8);
    const n = Math.min(1, dados.saco / cap());
    if (n > 0) { for (let i = 0; i < Math.ceil(n * 7); i++) circ(c, -32 + (i % 4) * 20 + (i > 3 ? 10 : 0), -66 - (i > 3 ? 12 : 0), 10, i % 2 ? '#ffd60a' : '#ffc300'); }
    circ(c, -24, -12, 11, '#212529'); circ(c, 24, -12, 11, '#212529'); circ(c, -24, -12, 4, '#adb5bd'); circ(c, 24, -12, 4, '#adb5bd');
    c.strokeStyle = '#8d6e63'; c.lineWidth = 3; c.beginPath(); c.moveTo(heroi.dir * 46, -40); c.lineTo(heroi.dir * 84, -70); c.stroke();
    c.restore();
  }
  function desenhaCavalo(c, x, y, dir, t, corre) {
    c.save(); c.translate(x, y); c.scale(dir, 1);
    const s = corre ? Math.sin(t * 16) : 0;
    c.fillStyle = '#8d5524';
    [[-40, s], [-22, -s], [30, -s], [46, s]].forEach(function (p) { c.save(); c.translate(p[0], -62); c.rotate(p[1] * 0.5); c.fillRect(-6, 0, 12, 62); c.fillStyle = '#3e2723'; c.fillRect(-7, 54, 14, 8); c.fillStyle = '#8d5524'; c.restore(); });
    c.beginPath(); c.ellipse(0, -84, 64, 30, 0, 0, TAU); c.fill();
    c.save(); c.translate(52, -100); c.rotate(-0.8); c.fillRect(-10, -12, 56, 26); c.restore();
    c.beginPath(); c.ellipse(90, -146, 30, 16, 0.5, 0, TAU); c.fill();
    c.fillStyle = '#3e2723';
    c.beginPath(); c.moveTo(54, -120); c.quadraticCurveTo(66, -170, 82, -160); c.lineTo(70, -110); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-60, -90); c.quadraticCurveTo(-96, -70 + s * 8, -86, -30); c.lineTo(-70, -80); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(76, -160); c.lineTo(80, -178); c.lineTo(88, -160); c.closePath(); c.fill();
    circ(c, 98, -150, 3.5, '#000');
    c.fillStyle = '#c1121f'; c.fillRect(-20, -116, 40, 10);
    c.restore();
  }

  /* ---------------- o Aranhão Verde MAGRINHO ---------------- */
  function bracoF(c, sx, sy, ang, len, cor, luva) {
    c.save(); c.translate(sx, sy); c.rotate(ang);
    c.fillStyle = cor; rr(c, -3, -5, len + 3, 10, 5); c.fill();
    circ(c, len, 0, luva ? 10 : 7, luva ? '#e63946' : cor);
    c.restore();
  }
  function pernaF(c, hx, ang, dobra, bota) {
    c.save(); c.translate(hx, -50); c.rotate(ang);
    c.fillStyle = '#145a24'; rr(c, -6, -2, 12, 27, 6); c.fill();
    c.translate(0, 24); c.rotate(dobra || 0);
    c.fillStyle = '#1e7b34'; rr(c, -5.5, -2, 11, 28, 5); c.fill();
    c.fillStyle = bota ? '#8d5524' : '#0b3d16'; rr(c, -6, bota ? 14 : 22, bota ? 22 : 20, bota ? 16 : 8, 4); c.fill();
    if (bota) { c.fillStyle = '#ffd60a'; c.fillRect(-6, 28, 22, 3); }
    c.restore();
  }
  function estrelasTonto(c, x, y, t) {
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; c.font = '18px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', x + Math.cos(a) * 26, y + Math.sin(a) * 8); }
  }
  function desenhaHeroi(c, h, t) {
    if (h.fio) {
      c.strokeStyle = '#ffffff'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(h.x + h.dir * 18, h.y - 100); c.lineTo(h.fio.x, h.fio.y - 10); c.stroke();
      desenhaBolaTeia(c, h.fio.x, h.fio.y - 10, 9, 0);
    }
    let yy = h.y;
    if (h.modo === 'balao') desenhaBalaoAtras(c, h, t);
    if (h.modo === 'cavalo') { desenhaCavalo(c, h.x, h.y, h.dir, t, Math.abs(h.vx) > 40); yy = h.y - 70; }
    c.save(); c.translate(h.x, yy);
    if (h.inv > 0 && Math.floor(t * 12) % 2) c.globalAlpha = 0.6;
    c.scale(h.dir, 1);
    const verde = '#36c752', escuro = '#1f8f39', luva = !!dados.tem.luvas, bota = !!dados.tem.botas;
    let pa = 0, pb = 0, da = 0, db = 0, bA = 1.35, bB = 1.7, incl = 0, lenA = 44;
    if (h.modo === 'cavalo') { pa = -1.0; pb = -0.8; da = 1.2; db = 1.2; bA = 0.4; bB = 0.6; incl = Math.abs(h.vx) > 40 ? 0.15 : 0; }
    else if (h.modo === 'balao') { bA = -1.4; bB = -1.7; }
    else if (h.st === 'levado') { bA = -2.2 + Math.sin(t * 12) * 0.4; bB = -2.6 - Math.sin(t * 12) * 0.4; pa = 0.5; pb = -0.5; incl = Math.sin(t * 8) * 0.3; }
    else if (h.st === 'afunda') { bA = -2.4; bB = -2.8; incl = Math.sin(t * 10) * 0.1; }
    else if (h.acao && h.acao.tipo === 'soco') { bA = -0.05; lenA = 56; incl = 0.08; bB = 1.0; }
    else if (h.acao && h.acao.tipo === 'pontape') { const k = h.acao.t / 0.5; pa = k < 0.6 ? -1.5 * (k / 0.6) : -1.5; da = 0; pb = 0.25; incl = -0.15; bA = -0.6; bB = 0.4; }
    else if (h.acao && h.acao.tipo === 'peneira') { const s = Math.sin(h.acao.t * 22) * 0.1; incl = 0.16; bA = 0.75 + s; bB = 0.9 + s; pa = 0.25; pb = -0.15; da = 0.3; db = 0.3; }
    else if (h.st === 'chao') {
      if (Math.abs(h.vx) > 30) { const s = Math.sin(h.passo * 6); pa = s * 0.7; pb = -s * 0.7; da = Math.max(0, -s) * 0.7; db = Math.max(0, s) * 0.7; bA = 1.5 - s * 0.8; bB = 1.5 + s * 0.8; incl = 0.12; }
      else { const r = Math.sin(t * 2.5) * 0.05; bA = 1.35 + r; bB = 1.6 - r; }
    } else if (h.st === 'ar') { pa = -0.6; pb = 0.4; da = 1.0; db = 0.6; bA = -0.8; bB = -2.3; incl = 0.1; }
    else if (h.st === 'zip') { bA = -1.4; bB = -1.7; pa = 0.3; pb = -0.3; da = 0.5; db = 0.7; }
    if (h.pedra) { bA = -1.75; bB = -1.45; }
    if (h.fio && h.st !== 'zip') bA = Math.atan2(h.fio.y - 10 - (yy - 100), (h.fio.x - h.x) * h.dir);
    c.rotate(incl);
    pernaF(c, -6, pb, db, bota);
    bracoF(c, -10, -98, bB, 42, escuro, luva);
    const n = Math.min(1, dados.saco / cap());
    const sr = 12 + n * 12;
    c.fillStyle = '#a47148'; c.beginPath(); c.ellipse(-22, -78, sr * 0.8, sr, 0, 0, TAU); c.fill();
    c.fillStyle = '#7f5539'; c.fillRect(-26, -78 - sr - 6, 8, 8);
    if (n > 0) circ(c, -22, -78 - sr + 4, 5, '#ffd60a');
    if (n >= 1) { c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('✨', -36, -78 - sr); }
    c.fillStyle = verde;
    c.beginPath(); c.moveTo(-13, -102); c.quadraticCurveTo(0, -108, 13, -102); c.lineTo(10, -54); c.lineTo(-10, -54); c.closePath(); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.ellipse(1, -84, 3.5, 5.5, 0, 0, TAU); c.fill(); circ(c, 1, -91, 2.6, '#111');
    c.strokeStyle = '#111'; c.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const y = -88 + i * 3;
      c.beginPath(); c.moveTo(1, y); c.lineTo(-6, y - 3 + i * 2); c.lineTo(-8, y + 2 + i * 2); c.stroke();
      c.beginPath(); c.moveTo(1, y); c.lineTo(8, y - 3 + i * 2); c.lineTo(10, y + 2 + i * 2); c.stroke();
    }
    c.fillStyle = '#ff9f1c'; c.fillRect(-11, -60, 22, 7);
    c.fillStyle = '#ffd60a'; rr(c, -4, -61, 8, 9, 2); c.fill();
    c.fillStyle = '#0b3d16'; c.fillRect(-10, -54, 20, 6);
    c.fillStyle = verde; c.fillRect(-3, -110, 7, 8);
    circ(c, 3, -122, 15, verde);
    c.fillStyle = escuro; c.fillRect(-10, -132, 26, 4);
    c.save(); c.translate(10, -123); c.rotate(-0.25);
    c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(0, 0, 5.5, 3.4, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(-1, -123); c.rotate(0.25);
    c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(0, 0, 4, 3, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = escuro; c.lineWidth = 1.3;
    c.beginPath(); c.arc(3, -122, 9, -2.6, -0.5); c.stroke();
    pernaF(c, 6, pa, da, bota);
    bracoF(c, 10, -98, bA, lenA, verde, luva);
    if (h.acao && h.acao.tipo === 'soco') { c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(72, -108 + i * 10); c.lineTo(96, -108 + i * 10); c.stroke(); } }
    if (h.acao && h.acao.tipo === 'pontape' && h.acao.t > 0.2) { c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(70, -60 + i * 10); c.lineTo(96, -60 + i * 10); c.stroke(); } }
    if (h.acao && h.acao.tipo === 'peneira') {
      const s = Math.sin(h.acao.t * 22) * 6;
      c.fillStyle = '#6c757d'; c.beginPath(); c.ellipse(44 + s, -60, 30, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#90e0ef'; c.beginPath(); c.ellipse(44 + s, -63, 24, 5, 0, 0, TAU); c.fill();
      if (dados.tem.peneira) { c.strokeStyle = '#ffd60a'; c.lineWidth = 2; c.beginPath(); c.ellipse(44 + s, -60, 32, 10, 0, 0, TAU); c.stroke(); }
    }
    c.restore();
    if (h.pedra) desenhaPedra(c, h.pedra);
    if (h.modo === 'balao') desenhaCesto(c, h, t);
    if (noRio(h.x) && h.y > -5 && h.modo !== 'balao' && h.st !== 'levado') {
      c.fillStyle = 'rgba(72,202,228,0.75)'; c.fillRect(h.x - 40, -8, 80, 14);
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(h.x, -4, 36 + Math.sin(t * 6) * 4, 5, 0, 0, TAU); c.stroke();
    }
    if (h.tonto > 0) estrelasTonto(c, h.x, yy - 150, t);
  }
  function desenhaBalaoAtras(c, h, t) {
    const bx = h.x, by = h.y - 300;
    c.strokeStyle = '#6d4c41'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(bx - 50, h.y - 60); c.lineTo(bx - 70, by + 80); c.moveTo(bx + 50, h.y - 60); c.lineTo(bx + 70, by + 80); c.stroke();
    const cores = ['#36c752', '#ffd60a', '#36c752', '#ffd60a', '#36c752'];
    for (let i = 0; i < 5; i++) { c.fillStyle = cores[i]; c.beginPath(); c.ellipse(bx, by, 130 - i * 26, 150, 0, 0, TAU); c.fill(); }
    c.font = '50px sans-serif'; c.textAlign = 'center'; c.fillText('🕷️', bx, by + 18);
  }
  function desenhaCesto(c, h, t) {
    c.fillStyle = '#a47148'; rr(c, h.x - 55, h.y - 70, 110, 70, 10); c.fill();
    c.strokeStyle = '#7f5539'; c.lineWidth = 3;
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(h.x - 55 + i * 22, h.y - 70); c.lineTo(h.x - 55 + i * 22, h.y); c.stroke(); }
    c.beginPath(); c.moveTo(h.x - 55, h.y - 35); c.lineTo(h.x + 55, h.y - 35); c.stroke();
  }
  function desenhaBolaTeia(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.rotate(Math.PI / 4); }
    c.beginPath(); c.arc(0, 0, r * 0.6, 0, TAU); c.stroke();
    c.restore();
  }

  /* ---------------- os bandidos do bigode ---------------- */
  function desenhaBandido(c, b, t) {
    if (b.st === 'casulo') {
      c.fillStyle = '#f8f9fa'; c.beginPath(); c.ellipse(b.x, b.y - 60, 42, 62, 0, 0, TAU); c.fill();
      c.strokeStyle = '#adb5bd'; c.lineWidth = 2;
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(b.x - 40, b.y - 120 + i * 20); c.quadraticCurveTo(b.x, b.y - 110 + i * 20, b.x + 40, b.y - 120 + i * 20); c.stroke(); }
      circ(c, b.x, b.y - 100, 16, '#f1c27d');
      c.fillStyle = '#111'; c.fillRect(b.x - 12, b.y - 96, 24, 4);
      c.fillRect(b.x - 6, b.y - 106, 3, 4); c.fillRect(b.x + 3, b.y - 106, 3, 4);
      return;
    }
    const by = b.y + (b.yOff || 0);
    c.save(); c.translate(b.x, by); c.scale(b.dir, 1);
    const s = Math.abs(b.vx) > 5 ? Math.sin(b.passo * 4) : 0;
    c.fillStyle = '#343a40';
    c.save(); c.translate(-10, -40); c.rotate(s * 0.5); c.fillRect(-6, 0, 12, 40); c.fillStyle = '#212529'; c.fillRect(-6, 34, 18, 7); c.restore();
    c.save(); c.translate(10, -40); c.rotate(-s * 0.5); c.fillStyle = '#343a40'; c.fillRect(-6, 0, 12, 40); c.fillStyle = '#212529'; c.fillRect(-6, 34, 18, 7); c.restore();
    c.fillStyle = b.cor; c.beginPath(); c.ellipse(0, -70, 30, 36, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-28, -86 + i * 16); c.lineTo(28, -86 + i * 16); c.stroke(); }
    if (b.roubado > 0) { c.fillStyle = '#a47148'; c.beginPath(); c.ellipse(-30, -80, 18, 22, 0, 0, TAU); c.fill(); circ(c, -30, -100, 6, '#ffd60a'); }
    circ(c, 4, -118, 20, '#f1c27d');
    c.fillStyle = '#5d4037'; c.fillRect(-22, -136, 52, 7); rr(c, -12, -160, 34, 26, 6); c.fill();
    c.fillStyle = '#3e2723'; c.beginPath(); c.ellipse(10, -108, 14, 5, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(0, -106, 8, 4, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(20, -106, 8, 4, -0.4, 0, TAU); c.fill();
    circ(c, 12, -122, 3, '#111'); circ(c, 0, -122, 3, '#111');
    if (b.st === 'amigo') {
      c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(9, -104, 6, 0.2, Math.PI - 0.2); c.stroke();
      c.save(); c.translate(24, -78); c.rotate(-0.6 + Math.sin(b.passo * 2) * 0.3);
      c.fillStyle = '#8d6e63'; c.fillRect(0, -3, 50, 6); c.fillStyle = '#adb5bd'; rr(c, 44, -10, 18, 20, 4); c.fill(); c.restore();
    } else {
      c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -128); c.lineTo(5, -126); c.moveTo(10, -126); c.lineTo(17, -128); c.stroke();
      c.fillStyle = 'rgba(30,30,30,0.85)'; c.fillRect(-14, -126, 36, 7);
      // as teias que já o prendem
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3;
      for (let i = 0; i < b.teias; i++) { c.beginPath(); c.moveTo(-32, -50 - i * 22); c.quadraticCurveTo(0, -40 - i * 22, 32, -56 - i * 22); c.stroke(); }
    }
    c.restore();
    c.font = 'bold 20px sans-serif'; c.textAlign = 'center';
    c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.5)';
    const nm = (b.st === 'amigo' ? '💚 ' : '') + b.nome;
    c.strokeText(nm, b.x, by - 172); c.fillStyle = b.st === 'amigo' ? '#b9fbc0' : '#ffffff'; c.fillText(nm, b.x, by - 172);
    if (b.st === 'persegue') { c.font = '28px sans-serif'; c.fillText('😈', b.x, by - 200 + Math.sin(t * 8) * 3); }
  }

  /* ---------------- a seta, o HUD e os botões ---------------- */
  function alvoSeta() {
    const h = heroi;
    if (cheio()) { const a = Math.abs(h.x - BANCO.x) < Math.abs(h.x - BALANCA.x) ? BANCO : BALANCA; return { x: a.x, ic: a === BANCO ? '🪙' : '⚖️' }; }
    const prox = proximaCompra();
    if (prox && dados.moedas >= prox.preco) return { x: LOJA_X, ic: '🛍️' };
    const ladrao = bandidos.filter(function (b) { return b.st === 'foge' || (b.roubado > 0 && b.st !== 'amigo' && b.st !== 'casulo'); })[0];
    if (ladrao) return { x: ladrao.x, ic: '😈' };
    return null;
  }
  function desenhaSeta(c, t) {
    const a = alvoSeta();
    if (!a || Math.abs(a.x - heroi.x) < 250) return;
    const W = G.W, H = G.H, dir = a.x > heroi.x ? 1 : -1;
    const x = dir > 0 ? W - sa.r - 70 : sa.l + 70, y = H * 0.42 + Math.sin(t * 5) * 6;
    c.save(); c.translate(x + dir * Math.sin(t * 6) * 6, y);
    c.fillStyle = 'rgba(255,214,10,0.95)'; c.strokeStyle = '#7f5539'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(dir * 40, 0); c.lineTo(-dir * 10, -32); c.lineTo(-dir * 10, -14); c.lineTo(-dir * 40, -14); c.lineTo(-dir * 40, 14); c.lineTo(-dir * 10, 14); c.lineTo(-dir * 10, 32); c.closePath(); c.fill(); c.stroke();
    c.font = '26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.ic, -dir * 12, 0); c.textBaseline = 'alphabetic';
    c.restore();
  }
  function desenhaHud(c, t) {
    const x0 = sa.l + 10, y0 = sa.t + 10;
    const w = clamp(G.W - sa.l - sa.r - 150, 220, 390);
    c.fillStyle = 'rgba(40,25,5,0.6)'; rr(c, x0, y0, w, 104, 14); c.fill();
    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.font = 'bold 24px sans-serif'; c.fillStyle = '#ffd60a';
    c.fillText('🪙 ' + Math.round(hudMoedas), x0 + 10, y0 + 22);
    const sx = x0 + Math.min(130, w * 0.42), sw = w - (sx - x0) - 12;
    c.font = '20px sans-serif'; c.fillText('💰', sx, y0 + 22);
    const n = Math.min(1, dados.saco / cap());
    c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, sx + 28, y0 + 12, sw - 28, 20, 10); c.fill();
    c.fillStyle = n >= 1 ? (Math.sin(t * 8) > 0 ? '#ff4d6d' : '#ffd60a') : '#ffd60a'; if (n > 0) { rr(c, sx + 28, y0 + 12, Math.max(20, (sw - 28) * n), 20, 10); c.fill(); }
    c.fillStyle = '#3e2723'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center';
    c.fillText(dados.saco + ' / ' + cap(), sx + 28 + (sw - 28) / 2, y0 + 23);
    c.textAlign = 'center'; c.font = '18px sans-serif';
    const step = Math.min(34, (w - 20) / (TUDO.length + 1));
    TUDO.forEach(function (id, i) {
      const l = LOJA.filter(function (x) { return x.id === id; })[0], ix = x0 + 20 + i * step, iy = y0 + 54;
      circ(c, ix, iy, Math.min(15, step / 2 - 1), dados.tem[id] ? 'rgba(124,252,0,0.45)' : 'rgba(255,255,255,0.15)');
      c.globalAlpha = dados.tem[id] ? 1 : 0.35; c.fillText(l.ic, ix, iy + 1); c.globalAlpha = 1;
    });
    if (dados.trofeu) c.fillText('🏆', x0 + 20 + TUDO.length * step, y0 + 54);
    const mx0 = x0 + 10, mw = w - 20, my = y0 + 82;
    ZONAS.forEach(function (z) { c.fillStyle = z.cor; c.fillRect(mx0 + z.x0 / MW * mw, my, (z.x1 - z.x0) / MW * mw, 9); });
    PERIGOS.forEach(function (p) { c.fillStyle = '#111'; c.fillRect(mx0 + p.x0 / MW * mw, my, Math.max(2, (p.x1 - p.x0) / MW * mw), 9); });
    [BANCO.x, BALANCA.x].forEach(function (x) { c.font = '12px sans-serif'; c.fillText('🪙', mx0 + x / MW * mw, my - 3); });
    circ(c, mx0 + heroi.x / MW * mw, my + 4, 6, '#36c752'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(mx0 + heroi.x / MW * mw, my + 4, 6, 0, TAU); c.stroke();
    c.textBaseline = 'alphabetic';
  }
  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.92, 0.92);
      if (b.pisca) { c.globalAlpha = 0.3 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.25, '#ffd60a'); c.globalAlpha = 1; }
      if (b.ativo) { c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 16); circ(c, 0, 0, b.r * 1.25, '#7CFC00'); c.globalAlpha = 1; }
      c.globalAlpha = b.apagado ? 0.5 : 0.85;
      circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.carga2 != null && b.carga2 < 1) {
        c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, -Math.PI / 2 + b.carga2 * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
      }
      c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.92) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(b.ic, 0, 2);
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }
  function desenhaLoja(c, t) {
    const W = G.W, H = G.H, L = layoutLoja();
    c.fillStyle = 'rgba(30,15,0,0.82)'; c.fillRect(0, 0, W, H);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold ' + (W < 500 ? 24 : 32) + 'px sans-serif'; c.fillStyle = '#ffd60a';
    const ty = L.top - (W > H ? 40 : 66);
    c.fillText('🛍️ A LOJA', W / 2, ty);
    c.font = 'bold ' + (W < 500 ? 20 : 24) + 'px sans-serif'; c.fillStyle = '#fff';
    c.fillText('Tens 🪙 ' + dados.moedas, W / 2, ty + (W > H ? 30 : 34));
    LOJA.forEach(function (l, i) {
      const r = L.R[i], tem = !l.repete && dados.tem[l.id], da = dados.moedas >= l.preco;
      const br = loja.brilho && loja.brilho.i === i;
      c.fillStyle = tem ? '#2b9348' : da ? '#fff3b0' : '#ced4da';
      rr(c, r.x, r.y, r.w, r.h, 14); c.fill();
      c.strokeStyle = br ? '#7CFC00' : da && !tem ? '#ffd60a' : 'rgba(255,255,255,0.6)'; c.lineWidth = br ? 7 : 4; c.stroke();
      const s = Math.min(r.w, r.h);
      c.font = Math.round(s * 0.4) + 'px sans-serif'; c.fillStyle = '#000';
      c.globalAlpha = tem || da ? 1 : 0.55;
      c.fillText(l.ic, r.x + r.w / 2, r.y + r.h * 0.36);
      c.globalAlpha = 1;
      c.font = 'bold ' + Math.max(9, Math.round(s * 0.1)) + 'px sans-serif'; c.fillStyle = tem ? '#fff' : '#3e2723';
      c.fillText(l.nome, r.x + r.w / 2, r.y + r.h * 0.69, r.w - 8);
      c.font = 'bold ' + Math.max(11, Math.round(s * 0.13)) + 'px sans-serif';
      c.fillText(tem ? '✓ JÁ É TEU' : '🪙 ' + l.preco, r.x + r.w / 2, r.y + r.h * 0.87, r.w - 6);
    });
    if (loja.msg && loja.msgT > 0) {
      c.font = 'bold ' + (W < 500 ? 17 : 22) + 'px sans-serif'; c.fillStyle = '#ffd60a';
      c.fillText(loja.msg, W / 2, H - sa.b - 26, W - 40);
    }
    circ(c, L.fx, L.fy, L.fr, '#d62828');
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(L.fx, L.fy, L.fr, 0, TAU); c.stroke();
    c.font = Math.round(L.fr) + 'px sans-serif'; c.fillStyle = '#fff'; c.fillText('✖', L.fx, L.fy + 2);
    c.textBaseline = 'alphabetic';
  }

  /* =====================================================================
     PILOTO AUTOMÁTICO (para medir a dificuldade)
     Joga como uma criança que já percebeu o jogo: procura o ouro que compensa mais, parte as
     coisas com socos e pontapés, salta os perigos (às vezes salta mal: `erro`), atira teias aos
     bandidos, vai trocar quando o saco enche e compra pela ordem da loja.
     ===================================================================== */
  function piloto(minutos, opt) {
    opt = opt || {};
    const erro = opt.erro == null ? 0.2 : opt.erro, dt = 1 / 30;
    const antes = mudo; mudo = true;
    dados = { moedas: 0, saco: 0, tem: {}, amigos: {}, trofeu: false, fogos: 0 };
    criaMundo(); bolas = []; voadores = []; caem = []; parts = []; textos = [];
    heroi.x = 700; heroi.y = 0; heroi.st = 'chao'; heroi.modo = 'pe'; heroi.acao = null; heroi.pedra = null; heroi.seguroX = 700; heroi.tonto = 0; heroi.inv = 0;
    for (const k in stats) stats[k] = 0;
    loja.aberta = false; tempo = 0;
    const log = { compras: [], amigos: [], rasto: [] }, bot = { salto: null, conhecidos: {}, alvo: null, alvoT: 0 };
    const amigosAntes = {};
    const total = minutos * 60;
    let tm = 0;
    while (tm < total) {
      held = {}; just = {}; bot.saltou = false;
      const nc = stats.compras;
      botJoga(bot, erro);
      S.update(dt);
      if (G.input && G.input.endFrame) G.input.endFrame();
      tm += dt;
      if (opt.espia) {
        (log.anel = log.anel || []).push(Math.round(heroi.x) + ',' + Math.round(heroi.y) + ' ' + heroi.st + ' ' + heroi.modo + ' vx' + Math.round(heroi.vx) + ' d' + heroi.dir + ' ' + (bot.ultimo || '') + ' em' + (bot.salto ? Math.round(bot.salto.em) + (bot.salto.p.tipo) : '-') + (bot.saltou ? ' SALTA' : '') + (held.dir ? ' >' : '') + (held.esq ? ' <' : ''));
        if (log.anel.length > 40) log.anel.shift();
        if (stats.quedas > 200 && !log.espiado) { log.espiado = log.anel.slice(); }
      }
      if (opt.rasto && Math.floor(tm / (opt.passo || 20)) !== Math.floor((tm - dt) / (opt.passo || 20))) log.rasto.push(Math.round(tm) + 's x' + Math.round(heroi.x) + ' ' + heroi.st + ' saco' + dados.saco + ' 🪙' + dados.moedas + ' alvo:' + (bot.ultimo || '') + ' q' + stats.quedas + ' ' + heroi.modo + ' seg' + Math.round(heroi.seguroX));
      if (stats.compras > nc) log.compras.push({ id: Object.keys(dados.tem).filter(function (k) { return !log.compras.some(function (c) { return c.id === k; }); })[0], min: +(tm / 60).toFixed(1) });
      bandidos.forEach(function (b) { if (b.st === 'amigo' && !amigosAntes[b.nome]) { amigosAntes[b.nome] = true; log.amigos.push(b.nome + '@' + (tm / 60).toFixed(1)); } });
      if (dados.trofeu && !log.tudo) log.tudo = +(tm / 60).toFixed(1);
    }
    log.moedas = dados.moedas; log.saco = dados.saco; log.stats = JSON.parse(JSON.stringify(stats));
    mudo = antes;
    held = {}; just = {};
    dados = carrega(); hudMoedas = dados.moedas;
    criaMundo(); heroi.x = 700; heroi.y = 0; heroi.st = 'chao'; heroi.seguroX = 700; heroi.modo = 'pe'; heroi.pedra = null;
    return log;
  }
  function botJoga(bot, erro) {
    const h = heroi;
    if (loja.aberta) { const p = proximaCompra(); if (p && dados.moedas >= p.preco) compra(p.id); else fechaLoja(); return; }
    if (!livre()) return;
    covas.forEach(function (cv) { if (Math.abs(cv.x - h.x) < 260) bot.conhecidos[cv.x] = true; });
    // bandidos perto: bola de teia
    const bd = banditoAlvo();
    if (bd && h.bolaCd <= 0 && (bd.st !== 'anda' || bd.roubado > 0) && Math.abs(bd.x - h.x) < 650) just.bola = true;
    // escolher o objetivo
    const prox = proximaCompra();
    let alvo = null;
    if (cheio() || (dados.saco > 0 && prox && dados.moedas + dados.saco >= prox.preco)) {
      const ex = Math.abs(h.x - BANCO.x) + (h.x > BANCO.x ? 0 : 0) < Math.abs(h.x - BALANCA.x) ? BANCO : BALANCA;
      alvo = { x: ex.x, tipo: 'troca' };
    } else if (prox && dados.moedas >= prox.preco) alvo = { x: LOJA_X, tipo: 'loja' };
    else {
      let best = -1;
      const dps = (dados.tem.luvas ? 2 : 1) * 3.6;
      covas.forEach(function (cv) {
        if (cv.cd > 0 || (cv.tipo === 'x' && !bot.conhecidos[cv.x])) return;
        const val = { pedra: 1.6, rocha: 3.2, parede: 8, bau: 11, x: 10 }[cv.tipo];
        const sc = val / (Math.abs(cv.x - h.x) / 340 + cv.hp / dps + 2);
        if (sc > best) { best = sc; alvo = { x: cv.x, tipo: 'cova' }; }
      });
      ouros.forEach(function (o) {
        if (o.voa || perigoEm(o.x) && o.y >= 0) return;
        if (o.y < -60 && Math.hypot(0, o.y + 110) > 640) return;   // lá no alto demais: a teia não chega do chão
        const sc = o.v / (Math.abs(o.x - h.x) / 340 + 1.5);
        if (sc > best) { best = sc; alvo = { x: o.x, tipo: o.y < -60 ? 'alto' : 'chao', o: o }; }
      });
      const rio = 2000, scr = 0.7 / (Math.abs(rio - h.x) / 340 + 2.5);
      if (scr > best || !alvo) alvo = { x: Math.abs(h.x - 2000) < 200 && noRio(h.x) && !pertoDePerigo(h.x, 30) ? h.x : rio, tipo: 'rio' };
      // explorar o deserto de vez em quando à procura dos X
      if (!alvo) alvo = { x: 8800, tipo: 'explora' };
    }
    bot.ultimo = alvo.tipo + '@' + Math.round(alvo.x);
    const dx = alvo.x - h.x, perto = alvo.tipo === 'alto' ? 380 : 40;
    // a modo de transporte: cavalo para longe
    if (dados.tem.cavalo && h.modo === 'pe' && Math.abs(dx) > 1500 && h.st === 'chao' && !h.plat) just.modo = true;
    if (Math.abs(dx) > perto) {
      if (dx > 0) held.dir = true; else held.esq = true;
      held.cima = true;
      if ((dx > 0) !== (h.dir > 0)) return;
      // saltar os perigos que vêm aí
      if (h.st === 'chao' && !h.plat) {
        PERIGOS.forEach(function (p) {
          const e = h.dir > 0 ? p.x0 - h.x : h.x - p.x1;
          if (e > 0 && e < 260) {
            if (!bot.salto || bot.salto.p !== p) bot.salto = { p: p, em: Math.random() < erro ? rnd(110, 200) : rnd(15, 55) };
            if (e - Math.abs(h.vx) / 30 <= bot.salto.em) { just.salto = true; bot.salto = null; bot.saltou = true; }
          }
        });
      }
      return;
    }
    // chegou
    if (alvo.tipo === 'troca' || alvo.tipo === 'loja') { just.acao = true; return; }
    if (alvo.tipo === 'cova') { held.acao = true; if (h.golpeCd <= 0 && Math.random() < 0.5) just.pontape = true; else just.acao = true; return; }
    if (alvo.tipo === 'alto') { just.teia = true; return; }
    if (alvo.tipo === 'rio') { just.acao = true; return; }
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.api = {
    estado: function () {
      const h = heroi;
      return {
        heroi: { x: Math.round(h.x), y: Math.round(h.y), st: h.st, modo: h.modo, acao: h.acao ? h.acao.tipo : null, plat: h.plat ? plats.indexOf(h.plat) : -1, pedra: !!h.pedra, seguroX: Math.round(h.seguroX), tonto: h.tonto > 0 },
        moedas: dados.moedas, saco: dados.saco, cap: cap(), tem: Object.keys(dados.tem).filter(function (k) { return dados.tem[k]; }), trofeu: dados.trofeu,
        zona: zonaDe(h.x).id, acaoAqui: acaoAqui() ? acaoAqui().tipo : null, ouros: ouros.length, loja: loja.aberta, festa: festa > 0,
        bandidos: bandidos.map(function (b) { return b.nome + ':' + b.st + '@' + Math.round(b.x) + (b.roubado ? '$' + b.roubado : '') + (b.teias ? '#' + b.teias : ''); }),
        botoes: botoes.map(function (b) { return b.nome + b.ic + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
        sa: sa, stats: stats
      };
    },
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    seta: function (nome, on) { held[nome] = on !== false; if (on !== false) just[nome] = true; },
    setas: function () { SETAS.forEach(function (n) { held[n] = false; }); },
    vai: function (x, y) { const h = heroi; h.x = x; h.y = y || 0; h.vx = h.vy = 0; h.st = (y || 0) < 0 ? 'ar' : 'chao'; h.plat = null; h.zip = null; h.acao = null; h.tonto = 0; camx = x; camy = (y || 0) - 200; },
    saco: function (n) { dados.saco = n; },
    moedas: function (n) { dados.moedas = n; hudMoedas = n; },
    compra: function (id) { return compra(id); },
    tem: function (ids) { ids.forEach(function (id) { dados.tem[id] = true; }); },
    loja: function (on) { if (on === false) fechaLoja(); else abreLoja(); },
    toque: function (x, y) { toqueDown(99, { x: x, y: y }); toqueUp(99); },
    layoutLoja: function () { return layoutLoja(); },
    covas: function () { return covas.map(function (cv) { return cv.tipo + '@' + cv.x + (cv.cd > 0 ? ' cd' : ' hp' + cv.hp); }); },
    pedras: function () { return pedras.map(function (p) { return p.st + '@' + Math.round(p.x); }); },
    bandido: function (nome) { return bandidos.filter(function (b) { return b.nome === nome; })[0]; },
    semPedrasCair: function () { caemT = 1e9; caem = []; },
    ganha: function () { ganhaTudo(); },
    piloto: piloto,
    apaga: function () { try { localStorage.removeItem(GUARDA); } catch (e) { /* nada */ } dados = carrega(); hudMoedas = 0; }
  };
  S.debug = S.api.estado;

  G.scenes[NOME] = S;
})();
