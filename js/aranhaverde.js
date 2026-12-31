/* Cena — O ARANHÃO VERDE, pedido pelo Isaac (2026-12-12).

   "Também vamos fazer outro jogo novo do Spidey Hulk, que é o Spidey verde, que podemos andar
   pela cidade. [...] Mas tem que ser difícil."

   O herói é NOSSO (as personagens das marcas não entram nos nossos jogos): O ARANHÃO VERDE, um
   herói-aranha verde, enorme e muito forte, com cinto cor de laranja, olhos amarelos e uma aranha
   preta no peito.

   Como ficou (a cidade vista de lado, tudo inventado por nós):
   - A CIDADE é grande: a casa e a PRISÃO SIMPÁTICA, o MERCADO, os ARRANHA-CÉUS, a AVENIDA com o
     hospital, os TELHADOS e o ESTALEIRO. Os prédios estão atrás da rua; em frente a um prédio
     o botão 🧗 TREPA a parede até ao telhado.
   - 🕸️ (segurar) atira uma teia para a esquina de um prédio e BALANÇA; largar = voar.
   - 🦘 salta; a SEGURAR carrega o SALTO GIGANTE, e quando o Aranhão cai lá de cima o chão
     TREME (TUM!) e os vilões à volta ficam tontos.
   - 👊 SOCO forte. Ao pé de um carro, 💪 LEVANTA o carro; com o carro no ar, 🚗 ATIRA-O. Os
     carros nunca se partem: caem com BOING.
   - 🎯 BOLA DE TEIA: cola os pés dos vilões; um vilão colado (ou tonto) que leve outra bola fica
     EMBRULHADO. Os ladrões vão no carro da polícia para a prisão simpática (lá têm gelados); os
     robôs, o Pintamuros e o gigante ficam nossos amigos. Ninguém se magoa e nunca há derrota: o
     que os vilões atiram só deixa o Aranhão tonto um bocadinho.
   - DIFÍCIL: os ladrões são rápidos, fogem, saltam por cima das bolas e atiram tomates; os
     robôs-mosquito fogem a voar; o Pintamuros corre pelos telhados e escapa duas vezes; o vilão
     grande, o GIGANTE BETONEIRA, só acorda depois das outras 4 missões e precisa de muita força.
   - As 5 MISSÕES: os ladrões do mercado; o gatinho no arranha-céus mais alto e os 3
     robôs-mosquito; os 3 carros que não deixam passar a ambulância; o Pintamuros; o gigante.
     A seta mostra para onde ir.
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone.

   Acrescentos do Isaac (2026-12-12): "Nós podemos cair ao fundo da água, como o jogo do Batman, e
   também a seta de cima é para ir para a frente."
   - SETAS no ecrã (e no teclado): ⬆ anda PARA A FRENTE, para onde o Aranhão está virado; ⬅ ➡ viram;
     ⬇ desce (do telhado, na parede, no mar). O salto passou para o botão 🦘. Em frente a um prédio
     aparece o botão 🧗 para trepar; na parede ⬆ sobe, ⬇ desce e ⬅ ➡ andam para o lado.
   - O MAR no fim da cidade, depois do cais: o Aranhão é tão pesado que vai ao FUNDO. Lá anda na
     areia, ⬆ nada para a frente e 🦘 dá braçadas para cima; à superfície 🦘 salta para fora (ao pé do
     cais, para cima do cais, onde há uma escada). Peixes, algas, corais, um polvo amigo, 6 pérolas
     e o tesouro do barco afundado. Ninguém se afoga e dá sempre para sair. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const DIF = {
    GRAV: 2000, CORRE: 340, TREPA: 300, SALTO: 950, SALTO_GIG: 1550, CARGA: 0.5, TREMOR_V: 1150, TREMOR_R: 420,
    TEIA_MIN: 170, TEIA_MAX: 720, TEIA_L: 400, BOLA_V: 950, BOLA_T: 0.85, BOLA_CD: 0.32,
    COLADO: 1.8, TONTO: 2.4, LADRAO_V: 300, LADRAO_DASH: 440, PINTOR_V: 360, ROBO_V: 330,
    GIG_FORCA: 20, GIG_CAIDO: 9, GIG_EMBRULHOS: 5
  };
  const MW = 12600;                        // a largura da cidade (com o mar no fim)
  const XMIN = -4300;                      // à esquerda da casa fica o PARQUE DE DIVERSÕES (x negativo)
  const MAR_X0 = 9500, SUP = 70, FUNDO = 950;   // o cais, a superfície da água e o fundo do mar
  const ZONAS = [
    { id: 'parque', nome: 'O PARQUE DE DIVERSÕES', x0: XMIN, x1: 0, cor: '#ff70a6' },
    { id: 'casa', nome: 'A PRISÃO SIMPÁTICA', x0: 0, x1: 1250, cor: '#8ecae6' },
    { id: 'mercado', nome: 'O MERCADO', x0: 1250, x1: 2950, cor: '#f4a261' },
    { id: 'ceus', nome: 'OS ARRANHA-CÉUS', x0: 2950, x1: 4150, cor: '#9fb4c7' },
    { id: 'avenida', nome: 'A AVENIDA', x0: 4150, x1: 5850, cor: '#e0b1cb' },
    { id: 'telhados', nome: 'OS TELHADOS', x0: 5850, x1: 7550, cor: '#c9a27e' },
    { id: 'estaleiro', nome: 'O ESTALEIRO', x0: 7550, x1: MAR_X0, cor: '#ffd166' },
    { id: 'mar', nome: 'O MAR', x0: MAR_X0, x1: MW, cor: '#3a86ff' }
  ];
  const CORES_PREDIO = ['#c9a27e', '#9fb4c7', '#d8c3a5', '#a3b18a', '#e0b1cb', '#b8c0ff', '#f4a261', '#8ecae6', '#cdb4db'];
  const GRUA = { x: 8350, h: 950, j0: 8050, j1: 8950 };

  let tempo, falaT, stats, sa, festa, ganhou, gigAcordou;
  let diaR = null;      // no modo realista: a luz da cidade
  let heroi, predios, ancoras, viloes, bolas, tiros, carros, policias, parts, textos, skyline, nuvens;
  let gato, menina, ambul, missoes, prisioneiros, mural, parque;
  let camx, camy, camk, botoes, held, just, toques, prevSalto, avisoTrepa, mar;
  let luta, avisoLuta, avisoDorme, dv;   // dv = as diversões do parque   // a luta (pedido do Isaac: "andamos à vontade e depois lutamos")
  const SETAS = ['cima', 'baixo', 'esq', 'dir'];

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.6;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function texto(t, x, y, cor, tam) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.3, cor: cor || '#ffd60a', tam: tam || 34 }); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function poeira(x, y, n, cor) {
    for (let i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-260, 260), vy: rnd(-260, -40), r: rnd(6, 14), age: 0, life: rnd(0.5, 0.9), cor: cor || 'rgba(190,170,140,0.8)', g: 300 });
  }
  function fiapos(x, y, n) {
    for (let i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-180, 180), vy: rnd(-180, 120), r: rnd(3, 6), age: 0, life: rnd(0.3, 0.6), cor: '#ffffff', g: 0 });
  }
  function zonaDe(x) { for (let i = 0; i < ZONAS.length; i++) if (x < ZONAS[i].x1) return ZONAS[i]; return ZONAS[ZONAS.length - 1]; }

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
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    tempo = 0; falaT = 0; festa = 0; ganhou = false; gigAcordou = false; prisioneiros = 0; mural = null; parque = 0;
    stats = { tempo: 0, defesas: 0, pontapes: 0, lutas: 0, socos: 0, teias: 0, bolas: 0, saltosGig: 0, tremores: 0, carros: 0, atirados: 0, embrulhados: 0, presos: 0, amigos: 0, tontoHeroi: 0, estrelas: 0, missoes: 0 };
    sa = seguro();
    heroi = { x: 900, y: 0, vx: 0, vy: 0, dir: 1, st: 'chao', roof: null, b: null, corda: null, carga: 0, gig: false, tonto: 0, inv: 0,
      lama: 0, pintado: 0, socoT: 0, socoCd: 0, bolaCd: 0, carro: null, gato: false, passo: 0, dropT: 0, chuteT: 0, defende: false,
      passeio: null, rot: 0, doce: 0, peluches: 0, rl: null };
    criaCidade();
    bolas = []; tiros = []; policias = []; parts = []; textos = [];
    camx = heroi.x; camy = -300; camk = 1;
    held = {}; just = {}; toques = {}; prevSalto = false; avisoTrepa = false;
    luta = null; avisoLuta = false; avisoDorme = false;
    botoes = [];
    layout();
    ligaToques();
    banner('🕷️💚 O ARANHÃO VERDE 💚🕷️', 2600);
    diz('Eu sou o Aranhão Verde! Anda à vontade pela cidade. Lá atrás, à esquerda, há um parque de diversões!', true);
  };
  S.exit = function () { desligaToques(); };

  function predio(x, w, h, tipo) {
    const i = predios.length;
    predios.push({ x: x, w: w, h: h, tipo: tipo || 'normal', cor: CORES_PREDIO[Math.floor(semente(i, 1) * CORES_PREDIO.length)], luz: semente(i, 2), teto: Math.floor(semente(i, 3) * 3) });
  }

  function criaCidade() {
    predios = [];
    // a casa e a prisão simpática
    predio(70, 210, 230, 'casa'); predio(330, 400, 300, 'prisao'); predio(790, 240, 400); predio(1070, 160, 210);
    // o mercado: prédios baixinhos com bancas no meio
    let x = 1320, i = 0;
    while (x < 2850) { const w = 190 + semente(i, 4) * 80; predio(x, w, 150 + semente(i, 5) * 120, 'mercado'); x += w + 230 + semente(i, 6) * 90; i++; }
    // os arranha-céus (o mais alto tem o gatinho lá em cima)
    x = 2990; i = 0;
    while (x < 4050) { const w = 220 + semente(i, 7) * 80; predio(x, w, 620 + semente(i, 8) * 380); x += w + 110 + semente(i, 9) * 90; i++; }
    let alto = null;
    predios.forEach(function (b) { if (b.x > 2950 && b.x < 4150 && (!alto || b.h > alto.h)) alto = b; });
    alto.h = 1150; alto.tipo = 'alto';
    // a avenida com o hospital
    predio(4180, 320, 430, 'hospital');
    x = 4620; i = 0;
    while (x < 5780) { const w = 220 + semente(i, 10) * 90; predio(x, w, 300 + semente(i, 11) * 230); x += w + 140 + semente(i, 12) * 110; i++; }
    // os telhados: prédios médios muito juntinhos (é por aqui que corre o Pintamuros)
    x = 5880; i = 0;
    while (x < 7450) { const w = 220 + semente(i, 13) * 120; predio(x, w, 260 + semente(i, 14) * 200, 'telhado'); x += w + 70 + semente(i, 15) * 100; i++; }
    // o estaleiro: duas pilhas de contentores
    predio(7700, 260, 160, 'contentor'); predio(9050, 240, 240, 'contentor');

    // onde se pode prender a teia: as esquinas dos telhados e o braço da grua
    ancoras = [];
    predios.forEach(function (b) {
      ancoras.push({ x: b.x + 6, y: -b.h }); ancoras.push({ x: b.x + b.w - 6, y: -b.h });
      if (b.w > 260) ancoras.push({ x: b.x + b.w / 2, y: -b.h });
    });
    for (let gx = GRUA.j0; gx <= GRUA.j1; gx += 150) ancoras.push({ x: gx, y: -GRUA.h, grua: true });

    // a cidade lá ao fundo e as nuvens
    skyline = [];
    for (let k = -45; k < 120; k++) skyline.push({ x: k * 110 + semente(k, 20) * 40, w: 70 + semente(k, 21) * 70, h: 180 + semente(k, 22) * 420 });
    nuvens = [];
    for (let k = 0; k < 24; k++) nuvens.push({ x: XMIN + semente(k, 23) * (MW - XMIN), y: -900 - semente(k, 24) * 700, s: 60 + semente(k, 25) * 70 });

    // os vilões
    viloes = [];
    [1500, 1850, 2250, 2650].forEach(function (lx, k) {
      viloes.push({ tipo: 'ladrao', x: lx, y: 0, vx: 0, vy: 0, dir: k % 2 ? 1 : -1, st: 'livre', t: 0, cd: rnd(2, 4), dashT: 0, dashCd: 0, z0: 1300, z1: 2900, chao: true, cor: ['#7b2cbf', '#e63946', '#3a86ff', '#fb8500'][k], fase: rnd(0, TAU), esq: 0 });
    });
    [[3150, -760], [3500, -1050], [3850, -880]].forEach(function (p, k) {
      viloes.push({ tipo: 'robo', x: p[0], y: p[1], hx: p[0], hy: p[1], vx: 0, vy: 0, dir: 1, st: 'livre', t: 0, cd: rnd(1.5, 3), fase: k * 2.1, zipT: 0, n: k });
    });
    viloes.push({ tipo: 'parafusao', x: -3950, y: 0, vx: 0, vy: 0, dir: 1, st: 'livre', t: 0, cd: 2, dashT: 0, dashCd: 0, z0: -4200, z1: -3750, chao: true, fase: 0, esq: 0 });
    const tp = predios.filter(function (b) { return b.tipo === 'telhado'; })[2];
    viloes.push({ tipo: 'pintor', x: tp.x + tp.w / 2, y: -tp.h, vx: 0, vy: 0, dir: 1, st: 'livre', t: 0, cd: 2.5, dashT: 0, dashCd: 0, z0: 5900, z1: 7450, fugas: 0, v: DIF.PINTOR_V, chao: true, roof: tp });
    viloes.push({ tipo: 'gigante', x: 8650, y: 0, vx: 0, vy: 0, dir: -1, st: 'dorme', t: 0, cd: 2, forca: DIF.GIG_FORCA, embrulhos: 0, golpe: 0, lamaCd: 3, z0: 7650, z1: 9350 });

    // carros estacionados (todos se levantam) e os 3 que não deixam passar a ambulância
    carros = [];
    const cores = ['#e63946', '#ffb703', '#219ebc', '#8338ec', '#06d6a0', '#fb5607'];
    [600, 1150, 2050, 3300, 3900, 6100, 6800, 7400, 8000].forEach(function (cx, k) { carros.push(novoCarro(cx, cores[k % cores.length], false)); });
    [4650, 4980, 5310].forEach(function (cx, k) { carros.push(novoCarro(cx, cores[(k + 2) % cores.length], true)); });
    ambul = { x: 4400, y: 0, estado: 'espera', t: 0 };

    gato = { b: alto, x: alto.x + alto.w * 0.7, y: -alto.h, salvo: false };
    menina = { x: alto.x - 60, y: 0 };

    // O MAR, no fim da cidade, depois do cais
    mar = { visitou: false, achadas: 0, bolhas: [], peixes: [], algas: [], corais: [], perolas: [], bau: { x: 11950, y: FUNDO, aberto: false }, polvo: { x: 10750, y: FUNDO, ola: false }, barco: { x: 10350 } };
    const coresPeixe = [['#ff9f1c', '#ffbf69'], ['#4cc9f0', '#bde0fe'], ['#f15bb5', '#fee440'], ['#06d6a0', '#caffbf'], ['#ff595e', '#ffca3a']];
    for (let k = 0; k < 16; k++) { const y = SUP + 120 + semente(k, 40) * (FUNDO - SUP - 220); mar.peixes.push({ x: MAR_X0 + 200 + semente(k, 41) * (MW - MAR_X0 - 400), y: y, y0: y, dir: semente(k, 42) < 0.5 ? -1 : 1, v: 50 + semente(k, 43) * 70, f: k, cor: coresPeixe[k % 5], s: 0.8 + semente(k, 44) * 0.6 }); }
    for (let k = 0; k < 40; k++) mar.algas.push({ x: MAR_X0 + 80 + semente(k, 45) * (MW - MAR_X0 - 160), h: 70 + semente(k, 46) * 140, f: semente(k, 47) * TAU });
    for (let k = 0; k < 18; k++) mar.corais.push({ x: MAR_X0 + 120 + semente(k, 48) * (MW - MAR_X0 - 240), r: 18 + semente(k, 49) * 22, cor: ['#ff6b6b', '#ff9f1c', '#f15bb5', '#c77dff', '#ffd166'][k % 5] });
    [9900, 10500, 11100, 11450, 12250, 12450].forEach(function (px) { mar.perolas.push({ x: px, y: FUNDO - 14, tida: false }); });

    criaParque();

    missoes = [
      { id: 'ladroes', nome: 'OS LADRÕES', ic: '🍎', feito: false },
      { id: 'gato', nome: 'O GATINHO', ic: '🐱', feito: false },
      { id: 'ambul', nome: 'A AMBULÂNCIA', ic: '🚑', feito: false },
      { id: 'pintor', nome: 'O PINTAMUROS', ic: '🎨', feito: false },
      { id: 'gigante', nome: 'O GIGANTE', ic: '🏗️', feito: false }
    ];
  }
  function novoCarro(x, cor, bloqueia) { return { x: x, y: 0, vx: 0, vy: 0, cor: cor, bloqueia: bloqueia, ox: x, estado: 'parado', rot: 0, pulo: 0 }; }

  /* =====================================================================
     TOQUES (multi-toque, botões desenhados no canvas)
     ===================================================================== */
  let cvEl = null;
  function ativo() { return typeof document === 'undefined' || document.body.classList.contains('scene-aranhaverde'); }
  function ptr(e) { return { x: e.clientX, y: e.clientY }; }
  function onDown(e) { if (!ativo()) return; if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onMove(e) { if (!ativo()) return; toqueMove(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
  function onUp(e) { if (!ativo()) return; toqueUp(e.pointerId == null ? 1 : e.pointerId, ptr(e)); }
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
  // o dedo pode escorregar de uma seta para a outra sem levantar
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

  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.085, 36, 54), d = R * 2.35;
    const fx = W - sa.r - 18 - R * 1.1, fy = H - sa.b - 18 - R * 1.1;
    const h = heroi;
    let icSoco = '👊';
    if (h.carro) icSoco = '🚗';
    else if (carroPerto()) icSoco = '💪';
    botoes = [
      { nome: 'soco', x: fx, y: fy, r: R * 1.1, ic: icSoco, cor: h.carro ? '#e85d04' : '#d62828' },
      { nome: 'teia', x: fx - d, y: fy + R * 0.1, r: R, ic: '🕸️', cor: '#2b9348', ativo: h.st === 'teia' },
      { nome: 'salto', x: fx, y: fy - d, r: R, ic: '🦘', cor: '#3a86ff', carga: h.carga > 0 ? h.carga : null },
      { nome: 'bola', x: fx - d, y: fy - d, r: R * 0.92, ic: '🎯', cor: '#6a4c93', carga2: h.bolaCd > 0 ? 1 - h.bolaCd / DIF.BOLA_CD : null }
    ];
    if (deitado) { botoes[3].x = fx - d * 2; botoes[3].y = fy + R * 0.2; botoes[1].y = fy - d * 0.55; botoes[1].x = fx - d * 1.05; }
    // 🧗 trepar: só aparece em frente a um prédio (ou na parede, para largar)
    if (luta) {
      // na luta: 🦶 pontapé no sítio do 🧗 e 🛡️ defender no sítio da ⚔️
      botoes.push({ nome: 'pontape', x: deitado ? fx - d * 2 : fx - d, y: deitado ? fy - d * 0.95 : fy - d * 2, r: R * 0.92, ic: '🦶', cor: '#9d0208', carga2: h.socoCd > 0 && h.chuteT > 0 ? 0 : null });
      botoes.push({ nome: 'defesa', x: deitado ? fx - d * 1.05 : fx, y: deitado ? fy - d * 1.55 : fy - d * 2, r: R * 0.92, ic: '🛡️', cor: '#0077b6', ativo: h.defende });
    } else if (h.st === 'agua' && mar.resgate && mar.resgate.fase === 'boia') {
      botoes.push({ nome: 'brincar', x: deitado ? fx - d * 1.05 : fx, y: deitado ? fy - d * 1.55 : fy - d * 2, r: R * 0.92, ic: '🛟', cor: '#ef233c', pisca: true });
    } else if (h.st === 'passeio') {
      botoes.push({ nome: 'brincar', x: deitado ? fx - d * 1.05 : fx, y: deitado ? fy - d * 1.55 : fy - d * 2, r: R * 0.92, ic: '🚶', cor: '#6a994e' });
    } else if (brincadeira()) {
      const bq = brincadeira();
      botoes.push({ nome: 'brincar', x: deitado ? fx - d * 1.05 : fx, y: deitado ? fy - d * 1.55 : fy - d * 2, r: R * 0.92, ic: bq.ic, cor: '#ff70a6', pisca: true });
    } else if (rivalPerto()) {
      botoes.push({ nome: 'lutar', x: deitado ? fx - d * 1.05 : fx, y: deitado ? fy - d * 1.55 : fy - d * 2, r: R * 0.92, ic: '⚔️', cor: '#d00000', pisca: true });
    }
    if (!luta && (h.st === 'parede' || h.st === 'roda' || trepavel() || rodaPerto())) {
      botoes.push({ nome: 'trepa', x: deitado ? fx - d * 2 : fx - d, y: deitado ? fy - d * 0.95 : fy - d * 2, r: R * 0.92, ic: '🧗', cor: '#f77f00', ativo: h.st === 'parede' || h.st === 'roda', pisca: h.st !== 'parede' && h.st !== 'roda' });
    }
    // as setas (pedido do Isaac): ⬆ anda para a frente, ⬅ ➡ viram, ⬇ desce
    const estreito = W < 440;   // telemóvel ao alto: as setas encolhem um bocadinho para não tocarem nos botões
    const r2 = R * (estreito ? 0.76 : 0.8), sp = r2 * (estreito ? 1.9 : 2.05);
    const cx = sa.l + 12 + r2 + sp, cy = H - sa.b - 12 - r2 - sp;
    botoes.push({ nome: 'cima', x: cx, y: cy - sp, r: r2, ic: '⬆️', cor: '#495057', seta: true });
    botoes.push({ nome: 'baixo', x: cx, y: cy + sp, r: r2, ic: '⬇️', cor: '#495057', seta: true });
    botoes.push({ nome: 'esq', x: cx - sp, y: cy, r: r2, ic: '⬅️', cor: h.dir < 0 ? '#2b9348' : '#495057', seta: true });
    botoes.push({ nome: 'dir', x: cx + sp, y: cy, r: r2, ic: '➡️', cor: h.dir > 0 ? '#2b9348' : '#495057', seta: true });
  }

  function carregou(n) {
    const I = G.input;
    const teclas = { soco: 'fire', teia: 'horn', bola: 'chama', salto: 'campo', trepa: 'desliza', pontape: 'desliza', lutar: 'desliza', brincar: 'desliza' };
    return !!just[n] || !!(teclas[n] && I && I.just && I.just[teclas[n]]);
  }
  function segura(n) {
    const I = G.input;
    if (held[n]) return true;
    const teclas = { soco: 'fire', teia: 'horn', bola: 'chama', salto: 'campo', trepa: 'desliza', pontape: 'desliza', lutar: 'desliza', brincar: 'desliza' };
    return !!(teclas[n] && I && I.held && I.held[teclas[n]]);
  }
  // as setas: as do ecrã e as do teclado
  function setas() {
    const I = G.input, k = (I && I.held) || {};
    return { fwd: !!(held.cima || k.up), down: !!(held.baixo || k.down), esq: !!(held.esq || k.left), dir: !!(held.dir || k.right) };
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt; stats.tempo += dt;
    if (falaT > 0) falaT -= dt;
    layout();
    atualizaHeroi(dt);
    atualizaViloes(dt);
    atualizaLuta(dt);
    atualizaBolas(dt);
    atualizaTiros(dt);
    atualizaCarros(dt);
    atualizaPolicias(dt);
    atualizaMissoes(dt);
    atualizaMar(dt);
    atualizaResgate(dt);
    atualizaParque(dt);
    atualizaEfeitos(dt);
    // a câmara
    camk = clamp(Math.min(G.W / 640, G.H / 600), 0.5, 1.15);
    const vw = G.W / camk;
    // na luta a câmara fica a meio, para se verem os dois
    const tx = luta ? (heroi.x + luta.e.x) / 2 : heroi.x + heroi.dir * vw * 0.08 + heroi.vx * 0.25;
    camx += (tx - camx) * Math.min(1, dt * 4);
    camx = clamp(camx, XMIN + vw / 2, MW - vw / 2);
    const fundoCam = (heroi.st === 'agua' || heroi.x > MAR_X0 - 100) ? FUNDO + 60 : 0;
    // ao alto (telemóvel em pé) a rua sobe, para não ficar atrás dos botões
    const chaoMax = fundoCam - (G.H > G.W * 1.2 ? 0.13 : 0.30) * G.H / camk;
    const ty = Math.min(heroi.y - 60, chaoMax);
    camy += (ty - camy) * Math.min(1, dt * 5);
    just = {};
  };

  function carroPerto() {
    const h = heroi;
    if (h.carro || h.st === 'teia' || h.st === 'parede' || h.st === 'passeio' || h.st === 'roda') return null;
    let melhor = null, md = 130;
    carros.forEach(function (c) {
      if (c.estado !== 'parado') return;
      const d = Math.abs(c.x - h.x);
      if (d < md && Math.abs(c.y - h.y) < 60) { md = d; melhor = c; }
    });
    return melhor;
  }
  function facadeEm(x, y) {
    for (let i = 0; i < predios.length; i++) {
      const b = predios[i];
      if (x > b.x + 8 && x < b.x + b.w - 8 && y > -b.h + 4) return b;
    }
    return null;
  }

  function atualizaHeroi(dt) {
    const h = heroi;
    let s = setas();
    if (h.tonto > 0) { h.tonto -= dt; s = { fwd: false, down: false, esq: false, dir: false }; }
    if (h.inv > 0) h.inv -= dt;
    if (h.lama > 0) h.lama -= dt;
    if (h.pintado > 0) h.pintado -= dt;
    if (h.socoT > 0) h.socoT -= dt;
    if (h.chuteT > 0) h.chuteT -= dt;
    if (h.socoCd > 0) h.socoCd -= dt;
    if (h.bolaCd > 0) h.bolaCd -= dt;
    if (h.dropT > 0) h.dropT -= dt;
    const lento = (h.lama > 0 ? 0.55 : 1) * (h.pintado > 0 ? 0.75 : 1);
    // ⬅ ➡ viram o Aranhão; ⬆ anda para a frente, para onde ele está virado (pedido do Isaac)
    if (s.esq && !s.dir) h.dir = -1; else if (s.dir && !s.esq) h.dir = 1;
    // 🛡️ defender (ou ⬇ na luta): fica parado e nada lhe acontece
    h.defende = !!luta && h.st === 'chao' && h.tonto <= 0 && !h.carro && (segura('defesa') || s.down);
    const v = { x: s.fwd && !h.defende ? h.dir : 0 };
    // ⚔️ começar a luta com o vilão que está perto
    if (carregou('lutar') && !luta) { const r = rivalPerto(); if (r) comecaLuta(r); }
    if (h.doce > 0) h.doce -= dt;
    // 🎡 a andar nas diversões (ou a trepar a roda gigante)
    if (h.st === 'passeio' || h.st === 'roda') { atualizaPasseio(dt, s); posicoesColo(); return; }
    if (carregou('brincar')) { const bq = brincadeira(); if (bq) entraDiversao(bq); }

    if (h.st === 'agua') { if (!resgatePuxa()) atualizaAgua(dt, s, lento); posicoesColo(); return; }

    // 🦘 a segurar carrega o salto gigante; ao largar salta
    const saltoAgora = segura('salto');
    if (saltoAgora && h.st === 'chao' && h.tonto <= 0) h.carga = Math.min(1, h.carga + dt / DIF.CARGA);
    if (!saltoAgora && prevSalto && h.tonto <= 0) {
      if (h.st === 'chao') {
        const gig = h.carga >= 1;
        h.vy = -(gig ? DIF.SALTO_GIG : DIF.SALTO) * (h.lama > 0 ? 0.8 : 1);
        h.st = 'ar'; h.roof = null; h.gig = gig;
        if (gig) { stats.saltosGig++; texto('SALTO GIGANTE!', h.x, h.y - 150, '#7CFC00', 28); sfx('whee'); poeira(h.x, h.y, 10); }
        else sfx('hop');
      } else if (h.st === 'parede') {
        h.st = 'ar'; h.vy = -DIF.SALTO * 0.9; h.vx = h.dir * 320; sfx('hop');
      }
      h.carga = 0;
    }
    if (!saltoAgora && h.st !== 'chao') h.carga = 0;
    prevSalto = saltoAgora;

    // 🕸️ teia: segurar = balançar
    if (carregou('teia') && h.st !== 'teia' && h.tonto <= 0) atiraTeia(v);
    if (h.st === 'teia' && !segura('teia')) {
      h.st = 'ar'; h.corda = null;
      h.vy = Math.min(h.vy - 280, h.vy * 1.05); h.vx *= 1.12;
      sfx('whoosh');
    }

    // 👊 soco / levantar / atirar carro
    if (carregou('soco') && h.tonto <= 0 && !h.defende) socoOuCarro();
    // 🦶 pontapé (só na luta)
    if (luta && carregou('pontape') && h.tonto <= 0 && !h.defende) pontape();
    // 🎯 bola de teia
    if (carregou('bola') && h.bolaCd <= 0 && h.tonto <= 0) atiraBola();

    // 🧗 trepar o prédio que está atrás (e na parede, 🧗 outra vez = largar)
    if (!luta && carregou('trepa') && h.tonto <= 0) {
      if (h.st === 'parede') { h.st = 'ar'; h.vy = 0; h.vx = 0; }
      else {
        const b = trepavel();
        if (b) { h.st = 'parede'; h.b = b; h.vx = 0; h.vy = 0; h.roof = null; h.corda = null; sfx('hop'); }
        else if (rodaPerto()) comecaRoda();
      }
    }
    if (!avisoTrepa && trepavel() && h.st === 'chao') { avisoTrepa = true; diz('Carrega no botão de trepar para subir o prédio!'); }

    const py = h.y;
    if (h.st === 'parede') {
      // na parede: ⬆ sobe, ⬇ desce, ⬅ ➡ andam para o lado
      const b = h.b;
      const mx = (s.dir ? 1 : 0) - (s.esq ? 1 : 0), my = (s.down ? 1 : 0) - (s.fwd ? 1 : 0);
      h.x += mx * DIF.TREPA * lento * dt;
      h.y += my * DIF.TREPA * lento * dt;
      h.passo += (Math.abs(mx) + Math.abs(my)) * dt * 9;
      if (h.x < b.x + 4 || h.x > b.x + b.w - 4) { h.st = 'ar'; h.vy = 0; h.vx = mx * 200; }
      else if (h.y <= -b.h) { h.y = -b.h; h.st = 'chao'; h.roof = b; h.vy = 0; sfx('hop'); texto('🏢', h.x, h.y - 140, '#fff', 26); }
      else if (h.y >= 0) { h.y = 0; if (my > 0) { h.st = 'chao'; h.roof = null; } }
    } else if (h.st === 'teia') {
      const cr = h.corda;
      h.vy += DIF.GRAV * dt;
      h.vx += v.x * 900 * dt;
      if (cr.L > DIF.TEIA_L) cr.L = Math.max(DIF.TEIA_L, cr.L - 500 * dt);   // a teia encolhe e puxa
      h.x += h.vx * dt; h.y += h.vy * dt;
      const dx = h.x - cr.x, dy = (h.y - 95) - cr.y, d = Math.hypot(dx, dy);
      if (d > cr.L) {
        const nx = dx / d, ny = dy / d;
        h.x = cr.x + nx * cr.L; h.y = cr.y + ny * cr.L + 95;
        const vr = h.vx * nx + h.vy * ny;
        if (vr > 0) { h.vx -= vr * nx; h.vy -= vr * ny; }
      }
      const sp = Math.hypot(h.vx, h.vy);
      if (sp > 1300) { h.vx *= 1300 / sp; h.vy *= 1300 / sp; }
      if (h.x >= MAR_X0 && h.y >= SUP) entraAgua();
      else if (h.y > 0 && h.x < MAR_X0) { h.y = 0; if (h.vy > 0) h.vy = 0; }
      if (h.st === 'teia') pousaTelhado(py);
    } else if (h.st === 'ar') {
      h.vy += DIF.GRAV * dt;
      const alvo = v.x * DIF.CORRE * lento;
      if (!h.paraCais) h.vx += clamp(alvo - h.vx, -900 * dt, 900 * dt);   // a sair da água vai direito ao cais
      h.x += h.vx * dt; h.y += h.vy * dt;
      const vyAntes = h.vy;
      if (h.vy > 0 && h.y >= 0 && h.x < MAR_X0) h.paraCais = false;
      if (pousaTelhado(py) || (h.y >= 0 && h.x < MAR_X0)) {
        if (h.y >= 0) { h.y = 0; h.roof = null; }
        h.st = 'chao'; h.vy = 0;
        if (vyAntes > DIF.TREMOR_V || h.gig) tremor(h.x, h.y);
        else if (vyAntes > 500) { poeira(h.x, h.y, 4); }
        h.gig = false;
      } else if (h.x >= MAR_X0 && h.y >= SUP && h.vy > 0) entraAgua();
    } else {   // no chão ou num telhado
      const alvo = v.x * DIF.CORRE * lento;
      h.vx += clamp(alvo - h.vx, -2600 * dt, 2600 * dt);
      h.x += h.vx * dt;
      h.passo += Math.abs(h.vx) * dt * 0.05;
      if (h.roof) {
        if (h.x < h.roof.x - 10 || h.x > h.roof.x + h.roof.w + 10) { h.st = 'ar'; h.roof = null; h.vy = 0; }
        else if (s.down && !luta) { h.st = 'ar'; h.roof = null; h.dropT = 0.3; h.vy = 80; }
      } else if (h.x >= MAR_X0) { h.st = 'ar'; h.vy = 0; }   // caiu do cais
    }
    h.x = clamp(h.x, XMIN + 40, MW - 40);
    if (h.st === 'teia' && (h.x <= XMIN + 40 || h.x >= MW - 40)) h.vx = 0;
    posicoesColo();
  }
  function posicoesColo() {
    const h = heroi;
    if (h.carro) { h.carro.x = h.x; h.carro.y = h.y - 175; }
    if (h.gato) { gato.x = h.x - h.dir * 10; gato.y = h.y - 128; }
  }
  function trepavel() {
    const h = heroi;
    if (h.carro || (h.st !== 'chao' && h.st !== 'ar')) return null;
    const b = facadeEm(h.x, h.y - 10);
    if (!b || (h.st === 'chao' && h.roof === b)) return null;
    return b;
  }

  /* ---------------- O MAR (pedido do Isaac: "cair ao fundo da água, como no jogo do Batman") ----------------
     O Aranhão é tão pesado que vai ao fundo devagarinho. Lá em baixo anda no chão de areia; ⬆ nada
     para a frente, ⬇ desce mais depressa e 🦘 dá uma braçada para cima. À superfície, 🦘 salta para
     fora (ao pé do cais vai para cima do cais). Ninguém se afoga e dá sempre para sair. */
  function entraAgua() {
    const h = heroi;
    h.st = 'agua'; h.boia = false; h.paraCais = false; h.corda = null; h.roof = null; h.carga = 0; h.gig = false;
    if (h.y < SUP) h.y = SUP;
    h.vy = Math.min(Math.max(h.vy, 0) * 0.35, 320); h.vx *= 0.4;
    if (h.carro) { const c = h.carro; c.estado = 'voa'; c.vx = 0; c.vy = 0; h.carro = null; }
    for (let i = 0; i < 16; i++) parts.push({ x: h.x + rnd(-40, 40), y: SUP, vx: rnd(-220, 220), vy: rnd(-520, -180), r: rnd(5, 10), age: 0, life: rnd(0.5, 0.9), cor: 'rgba(200,240,255,0.9)', g: 1200 });
    texto('SPLASH!', h.x, SUP - 60, '#bde0fe', 40);
    sfx('splash');
    if (!mar.visitou) { mar.visitou = true; diz('Splash! O Aranhão é tão pesado que vai ao fundo! Carrega no canguru para nadar para cima.', true); }
    comecaResgate();
  }
  /* =====================================================================
     OS AMIGOS AJUDAM (pedido do Isaac: "quando caímos à água, os nossos amigos que já atacamos ajudam-nos")
     Os mauzões que já são amigos vêm a correr para o cais e atiram uma boia com corda.
     Agarra-se a boia (nadando até ela ou com 🛟) e eles puxam o Aranhão até ao cais.
     ===================================================================== */
  function amigosAjuda() { return viloes.filter(function (e) { return e.st === 'amigo'; }); }
  function comecaResgate() {
    const am = amigosAjuda();
    if (!am.length || (mar.resgate && mar.resgate.fase !== 'fim')) return;
    const nomes = { robo: 'robô', pintor: 'Pintamuros', parafusao: 'Parafusão', gigante: 'Gigante Betoneira' };
    // no cais ficam os que andam a pé; os robôs amigos voam por cima da água
    const cais = am.filter(function (e) { return e.tipo === 'pintor' || e.tipo === 'parafusao'; });
    const robos = am.filter(function (e) { return e.tipo === 'robo'; });
    const ajud = cais.map(function (e, i) { return { tipo: e.tipo, x: MAR_X0 - 120 - i * 90, x0: MAR_X0 - 700 - i * 120, y: 0 }; });
    // o gigante a sério vem até à beira do cais
    am.forEach(function (e) { if (e.tipo === 'gigante') e.x = MAR_X0 - 300; });
    if (!ajud.length && robos.length) ajud.push({ tipo: 'robo', x: MAR_X0 - 60, x0: MAR_X0 - 500, y: -150 });
    mar.resgate = { fase: 'vem', t: 0, ajud: ajud, robos: robos.length, bx: MAR_X0 - 60, by: -110, vx: 0, vy: 0 };
    const quem = am.map(function (e) { return nomes[e.tipo]; }).filter(function (n, i, a) { return a.indexOf(n) === i; });
    diz('Aranhão! Nós ajudamos-te! Somos ' + (quem.length > 1 ? quem.slice(0, -1).join(', ') + ' e ' + quem[quem.length - 1] : 'o ' + quem[0]) + '!', true);
  }
  function atualizaResgate(dt) {
    const r = mar.resgate, h = heroi;
    if (!r) return;
    r.t += dt;
    const mao = { x: MAR_X0 - 60, y: -110 };
    if (r.fase === 'fim') { if (r.t > 2.5) mar.resgate = null; return; }
    // saiu da água sozinho: os amigos acenam e vão-se embora
    if (h.st !== 'agua' && r.fase !== 'puxa') { mar.resgate = null; return; }
    if (r.fase === 'vem') {
      if (r.t > 1.2) {
        r.fase = 'atira'; r.t = 0;
        const T = 0.9, tx = clamp(h.x, MAR_X0 + 120, MAR_X0 + 1400), ty = SUP + 6;
        r.bx = mao.x; r.by = mao.y; r.vx = (tx - mao.x) / T; r.vy = (ty - mao.y - 0.5 * 1200 * T * T) / T;
        sfx('whoosh');
      }
      return;
    }
    if (r.fase === 'atira') {
      r.vy += 1200 * dt; r.bx += r.vx * dt; r.by += r.vy * dt;
      if (r.by >= SUP + 6 && r.vy > 0) {
        r.by = SUP + 6; r.fase = 'boia'; r.t = 0;
        for (let i = 0; i < 8; i++) parts.push({ x: r.bx + rnd(-20, 20), y: SUP, vx: rnd(-120, 120), vy: rnd(-300, -100), r: rnd(3, 6), age: 0, life: 0.6, cor: 'rgba(200,240,255,0.9)', g: 1200 });
        sfx('splash');
        diz('Agarra a boia, Aranhão!', true);
      }
      return;
    }
    if (r.fase === 'boia' || r.fase === 'desce') {
      // a boia anda à superfície por cima do Aranhão; com 🛟 desce até ele
      if (carregou('brincar') && r.fase === 'boia') { r.fase = 'desce'; sfx('whoosh'); }
      if (r.fase === 'boia') { r.bx += (clamp(h.x, MAR_X0 + 80, MW - 80) - r.bx) * Math.min(1, dt * 0.8); r.by = SUP + 6 + Math.sin(tempo * 3) * 4; }
      else { r.bx += (h.x - r.bx) * Math.min(1, dt * 5); r.by = Math.min(h.y - 90, r.by + 700 * dt); }
      if (dist(r.bx, r.by, h.x, h.y - 80) < 80) {
        r.fase = 'puxa'; r.t = 0; h.boia = false; h.vx = 0; h.vy = 0;
        sfx('hop'); texto('🛟 AGARREI!', h.x, h.y - 170, '#ffffff', 28);
      }
      return;
    }
    if (r.fase === 'puxa') {
      // eles puxam a corda: primeiro para cima, depois até ao cais
      if (r.by > SUP + 10) r.by = Math.max(SUP + 10, r.by - 420 * dt);
      else r.bx = Math.max(MAR_X0 + 60, r.bx - 460 * dt);
      h.x = r.bx; h.y = r.by + 80; h.dir = -1; h.vx = 0; h.vy = 0;
      if (r.bx <= MAR_X0 + 61 && r.by <= SUP + 10) {
        // lá para cima, para o cais
        h.st = 'ar'; h.boia = false; h.y = SUP - 2; h.vy = -1080; h.vx = -Math.max(260, (h.x - MAR_X0 + 120) / 0.95); h.paraCais = true;
        r.fase = 'fim'; r.t = 0;
        stats.resgates = (stats.resgates || 0) + 1;
        estrelas(1); sfx('tada');
        texto('OBRIGADO, AMIGOS! 💚', MAR_X0 - 100, -260, '#7CFC00', 34);
        diz('Obrigado, amigos!', true);
      }
    }
  }
  // o Aranhão agarrado à boia: são os amigos que o puxam
  function resgatePuxa() { return mar.resgate && mar.resgate.fase === 'puxa'; }
  function desenhaResgate(c, t) {
    const r = mar.resgate;
    if (!r) return;
    const mao = { x: MAR_X0 - 60, y: -110 };
    // os amigos no cais (chegam a correr)
    r.ajud.forEach(function (a, i) {
      const u = r.fase === 'vem' ? Math.min(1, r.t / 1.1) : 1;
      const f = { tipo: a.tipo, x: a.x0 + (a.x - a.x0) * u, y: a.y, dir: 1, st: 'amigo', vx: u < 1 ? 200 : 0, vy: 0, fase: tempo * 10, forca: 0, golpe: 0, varreT: 0, embrulhos: 0, colT: 0, n: 0 };
      desenhaVilao(c, f, t);
      if (r.fase === 'fim') { c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText('🎉', f.x, -170 - Math.abs(Math.sin(t * 6 + i)) * 14); }
    });
    if (r.fase === 'vem' || r.fase === 'fim') return;
    // a corda e a boia
    c.strokeStyle = '#f1faee'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(mao.x, mao.y); c.quadraticCurveTo((mao.x + r.bx) / 2, Math.max(mao.y, r.by) + 40, r.bx, r.by); c.stroke();
    c.lineWidth = 12; c.strokeStyle = '#ef233c'; c.beginPath(); c.arc(r.bx, r.by, 24, 0, TAU); c.stroke();
    c.strokeStyle = '#ffffff'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(r.bx, r.by, 24, k * Math.PI / 2, k * Math.PI / 2 + 0.5); c.stroke(); }
    if (r.fase === 'boia') { c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('🛟 agarra!', r.bx, r.by - 40 - Math.abs(Math.sin(t * 4)) * 8); }
  }
  function atualizaAgua(dt, s, lento) {
    const h = heroi;
    const noFundo = h.y >= FUNDO - 1;
    // quando chega lá acima fica a BOIAR (⬇ volta a mergulhar); ao cair à água vai ao fundo
    if (h.boia && s.down) { h.boia = false; h.vy = 150; }
    if (h.boia) { h.vy = 0; h.y += ((SUP + 28 + Math.sin(tempo * 3) * 4) - h.y) * Math.min(1, dt * 6); }
    else {
      h.vy += 420 * dt;
      if (s.down) h.vy += 600 * dt;
      h.vy = clamp(h.vy, -700, s.down ? 420 : 200);
    }
    const alvo = s.fwd ? h.dir * (noFundo ? 230 : 270) * lento : 0;
    h.vx += clamp(alvo - h.vx, -700 * dt, 700 * dt);
    prevSalto = segura('salto');
    if (carregou('salto') && h.tonto <= 0) {
      if (h.boia || h.y < SUP + 70) {
        // à superfície: salta para fora de água
        h.st = 'ar'; h.boia = false; h.vy = -1080; h.y = Math.min(h.y, SUP - 2);
        if (h.x < MAR_X0 + 320) { h.vx = -Math.max(260, (h.x - MAR_X0 + 120) / 0.95); h.paraCais = true; }
        for (let i = 0; i < 10; i++) parts.push({ x: h.x + rnd(-30, 30), y: SUP, vx: rnd(-160, 160), vy: rnd(-420, -150), r: rnd(4, 8), age: 0, life: 0.7, cor: 'rgba(200,240,255,0.9)', g: 1200 });
        sfx('hop');
        return;
      }
      if (h.boia) return;
      h.vy = -580; sfx('whoosh');
      for (let i = 0; i < 5; i++) mar.bolhas.push({ x: h.x + rnd(-20, 20), y: h.y - 100, r: rnd(4, 9), v: rnd(80, 150), t: 0 });
    }
    if (carregou('soco') && h.tonto <= 0) socoOuCarro();
    if (carregou('bola') && h.bolaCd <= 0 && h.tonto <= 0) atiraBola();
    h.x += h.vx * dt; h.y += h.vy * dt;
    if (h.y > FUNDO) { h.y = FUNDO; h.vy = 0; }
    if (!h.boia && h.y < SUP + 30 && h.vy < 0) {
      h.boia = true; h.vy = 0;
      if (!mar.boiou) { mar.boiou = true; diz('Estou a boiar! Vai até à escada do cais e carrega no canguru para sair.'); }
    }
    if (h.y < SUP) { h.y = SUP; if (h.vy < 0) h.vy = 0; }
    if (h.x < MAR_X0 + 34) { h.x = MAR_X0 + 34; if (h.vx < 0) h.vx = 0; }
    h.x = clamp(h.x, 40, MW - 40);
    h.passo += Math.abs(h.vx) * dt * 0.04;
    if (Math.random() < dt * 2.5) mar.bolhas.push({ x: h.x + h.dir * 12, y: h.y - 118, r: rnd(3, 6), v: rnd(70, 120), t: 0 });
  }
  function atualizaMar(dt) {
    const h = heroi;
    mar.bolhas.forEach(function (b) { b.t += dt; b.y -= b.v * dt; b.x += Math.sin(b.t * 4 + b.r) * 14 * dt; });
    mar.bolhas = mar.bolhas.filter(function (b) { return b.y > SUP && b.t < 8; });
    if (Math.random() < dt * 2) { const x = rnd(MAR_X0 + 60, MW - 40); mar.bolhas.push({ x: x, y: FUNDO - 10, r: rnd(3, 7), v: rnd(40, 90), t: 0 }); }
    mar.peixes.forEach(function (p) {
      p.f += dt * 6;
      const d = dist(p.x, p.y, h.x, h.y - 60);
      let v = p.v;
      if (h.st === 'agua' && d < 220) { p.dir = p.x > h.x ? 1 : -1; v *= 2.6; }
      p.x += p.dir * v * dt; p.y = p.y0 + Math.sin(p.f * 0.3) * 18;
      if (p.x < MAR_X0 + 60) { p.x = MAR_X0 + 60; p.dir = 1; }
      if (p.x > MW - 60) { p.x = MW - 60; p.dir = -1; }
    });
    if (h.st !== 'agua') return;
    mar.perolas.forEach(function (p) {
      if (p.tida || dist(p.x, p.y, h.x, h.y - 40) > 80) return;
      p.tida = true; mar.achadas++;
      estrelas(1); sfx('star');
      texto('🐚 ' + mar.achadas + '/' + mar.perolas.length, p.x, p.y - 80, '#ffffff', 30);
      if (mar.achadas === mar.perolas.length) { banner('🐚 ENCONTRASTE AS PÉROLAS TODAS! 🐚', 2600); sfx('tada'); estrelas(3); }
    });
    const b = mar.bau;
    if (!b.aberto && dist(b.x, b.y, h.x, h.y) < 110) {
      b.aberto = true; estrelas(5); sfx('tada');
      banner('💰 O TESOURO DO BARCO AFUNDADO! 💰', 2800);
      diz('Um tesouro! Moedas e brilhantes lá no fundo do mar!', true);
      for (let i = 0; i < 24; i++) parts.push({ x: b.x, y: b.y - 40, vx: rnd(-200, 200), vy: rnd(-420, -150), r: rnd(5, 9), age: 0, life: rnd(1, 1.6), cor: i % 2 ? '#ffd60a' : '#7df9ff', g: 260, conf: true });
    }
    if (dist(mar.polvo.x, mar.polvo.y, h.x, h.y) < 160 && !mar.polvo.ola) { mar.polvo.ola = true; diz('Olá, Aranhão! Eu sou o polvo! Há pérolas escondidas e um tesouro lá ao fundo.'); }
  }

  function pousaTelhado(py) {
    const h = heroi;
    if (h.vy <= 0 || h.dropT > 0) return false;
    for (let i = 0; i < predios.length; i++) {
      const b = predios[i], top = -b.h;
      if (h.x >= b.x - 6 && h.x <= b.x + b.w + 6 && py <= top + 1 && h.y >= top) {
        const vyAntes = h.vy;
        h.y = top; h.roof = b; h.vy = 0;
        if (h.st === 'teia') { h.st = 'chao'; h.corda = null; }
        if (vyAntes > DIF.TREMOR_V || h.gig) { tremor(h.x, h.y); h.gig = false; }
        return true;
      }
    }
    return false;
  }

  function atiraTeia(v) {
    const h = heroi;
    // o carrinho da montanha-russa a passar perto: o Aranhão vai pendurado por cima dele
    if (!dv.mr.estragada) {
      const cp = posMR(dv.mr.s);
      if (dist(h.x, h.y - 95, cp.x, cp.y) < 560) {
        h.st = 'passeio'; h.passeio = { tipo: 'montanha', pendurado: true, solto: true }; h.corda = null; h.carga = 0;
        texto('🕸️ APANHEI O CARRINHO!', h.x, h.y - 170, '#ffffff', 24); sfx('teia'); stats.teias++;
        return;
      }
    }
    const pd = Math.abs(v.x) > 0.2 ? Math.sign(v.x) : h.dir;
    const ox = h.x, oy = h.y - 95;
    let melhor = null, ms = 1e9;
    for (let i = 0; i < ancoras.length; i++) {
      const a = ancoras[i];
      const dx = a.x - ox, dy = a.y - oy;
      if (dy > -120) continue;
      const d = Math.hypot(dx, dy);
      if (d < DIF.TEIA_MIN || d > DIF.TEIA_MAX) continue;
      const fr = dx * pd;
      if (fr < -80) continue;
      const s = Math.abs(d - 420) + (fr < 60 ? 160 : 0) - Math.min(250, -dy) * 0.25;
      if (s < ms) { ms = s; melhor = a; }
    }
    let ax, ay;
    if (melhor) { ax = melhor.x; ay = melhor.y; }
    else { ax = ox + pd * 300; ay = oy - 430; }   // a teia mágica que se prende ao céu
    h.st = 'teia'; h.roof = null; h.b = null; h.carga = 0;
    h.corda = { x: ax, y: ay, L: Math.hypot(ox - ax, oy - ay), ceu: !melhor };
    if (h.vy > 0) h.vy *= 0.5;
    h.vx += pd * 260;
    stats.teias++;
    sfx('teia');
  }

  function socoOuCarro() {
    const h = heroi;
    if (h.carro) {
      const c = h.carro;
      c.estado = 'voa'; c.vx = h.dir * 760 + h.vx * 0.4; c.vy = -520; c.rot = 0; c.atirador = true;
      h.carro = null; stats.atirados++;
      texto('ZUUM!', h.x, h.y - 200, '#ffb703');
      sfx('whoosh');
      return;
    }
    const perto = viloes.some(function (e) { return e.st !== 'amigo' && e.st !== 'embrulhado' && e.st !== 'preso' && e.st !== 'dorme' && Math.abs(e.x - h.x) < 160 && Math.abs(e.y - h.y) < 140; });
    const c = carroPerto();
    if (c && !perto) {
      c.estado = 'levantado'; h.carro = c; stats.carros++;
      texto('💪 FORÇA!', h.x, h.y - 220, '#7CFC00', 30);
      sfx('monta');
      if (c.bloqueia) diz('Este carro pesa muito! Atira-o para longe da estrada!');
      return;
    }
    if (h.socoCd > 0) return;
    h.socoT = 0.25; h.socoCd = 0.3; stats.socos++;
    sfx('smash');
    vilaoDefende(150);
    let acertou = false;
    viloes.forEach(function (e) {
      if (e.st === 'amigo' || e.st === 'embrulhado' || e.st === 'preso' || e.st === 'dorme') return;
      const alc = e.tipo === 'gigante' ? 230 : 150, alt = e.tipo === 'gigante' ? 320 : 140;
      const dx = (e.x - h.x) * h.dir, ey = e.tipo === 'robo' ? e.y + 20 : e.y;
      if (dx > -30 && dx < alc && Math.abs(ey - h.y) < alt) { golpeia(e, 'soco', h.dir); acertou = true; }
    });
    if (acertou) { texto('POW!', h.x + h.dir * 90, h.y - 110, '#ffd60a', 40); G.shake = Math.max(G.shake, 0.15); }
  }

  // 🎯 a bola de teia vai para a frente; se houver um vilão à frente, um bocadinho para cima ou para baixo, aponta para ele
  function atiraBola() {
    const h = heroi;
    const ox = h.x + h.dir * 50, oy = h.y - 85;
    let ang = 0, md = 760;
    const alvos = [];
    viloes.forEach(function (e) {
      if (e.st === 'amigo' || e.st === 'embrulhado' || e.st === 'preso' || e.st === 'dorme') return;
      alvos.push({ x: e.x, y: e.tipo === 'robo' ? e.y : e.tipo === 'gigante' ? e.y - 160 : e.y - 45, a: 0.95 });
    });
    dv.latas.forEach(function (l) { if (!l.cai) alvos.push({ x: l.x, y: l.y - 17, a: 0.95 }); });
    if (dv.mr.estragada) alvos.push({ x: dv.mr.buraco.x, y: dv.mr.buraco.y, a: 1.35, prefere: 400 });
    alvos.forEach(function (o) {
      const dx = (o.x - ox) * h.dir, dy = o.y - oy, d = Math.hypot(dx, dy) - (o.prefere || 0);
      if (dx < 20 || d > md || d + (o.prefere || 0) > 900) return;
      const a = Math.atan2(dy, dx);
      if (Math.abs(a) > o.a) return;
      md = d; ang = a;
    });
    bolas.push({ x: ox, y: oy, vx: h.dir * Math.cos(ang) * DIF.BOLA_V + h.vx * 0.3, vy: Math.sin(ang) * DIF.BOLA_V, age: 0, amigo: false });
    h.bolaCd = DIF.BOLA_CD; stats.bolas++;
    sfx('teia');
  }

  function tremor(x, y) {
    stats.tremores++;
    G.shake = Math.max(G.shake, 0.6);
    texto('TUM!', x, y - 60, '#ff9f1c', 54);
    sfx('smash'); sfx('tampa');
    poeira(x - 40, y, 12); poeira(x + 40, y, 12);
    parts.push({ onda: true, x: x, y: y, age: 0, life: 0.6 });
    viloes.forEach(function (e) {
      if (e.st === 'amigo' || e.st === 'embrulhado' || e.st === 'preso' || e.st === 'dorme') return;
      if (Math.abs(e.x - x) < DIF.TREMOR_R && Math.abs(e.y - y) < 220) golpeia(e, 'tremor', Math.sign(e.x - x) || 1);
    });
    carros.forEach(function (c) { if (c.estado === 'parado' && Math.abs(c.x - x) < DIF.TREMOR_R && Math.abs(c.y - y) < 100) c.pulo = 0.35; });
  }

  /* um vilão leva uma pancada (soco, tremor do chão ou carro atirado): fica tonto, nunca se magoa */
  function golpeia(e, como, dir) {
    e.trepa = null;
    if (!luta && lutavel(e)) comecaLuta(e);
    if (luta && luta.e === e && e.tipo !== 'gigante') { golpeLuta(e, como, dir); return; }
    if (e.tipo === 'gigante') {
      if (e.st === 'caido') return;
      if (e.st === 'livre' && (!luta || luta.e !== e)) return;
      if (como === 'soco' || como === 'pontape') {
        // aos socos seguidos não dói: é preciso esperar um bocadinho (e ao terceiro ele empurra)
        if (e.hitCd > 0) { texto('NÃO DOEU!', e.x, e.y - 330, '#ffffff', 26); return; }
        e.hitCd = 0.75; e.combo = (e.combo || 0) + 1;
      }
      const dano = como === 'carro' ? 3 : como === 'tremor' || como === 'pontape' ? 2 : 1;
      e.forca = Math.max(0, e.forca - dano);
      if (como !== 'soco' && como !== 'pontape') { e.vx = dir * 160; e.golpe = 0; e.atordoa = 0.4; }
      else if (e.combo >= 3) { e.combo = 0; e.golpe = 0.35; }
      texto(como === 'carro' ? 'BOING!' : como === 'pontape' ? 'PUM!' : 'UF!', e.x, e.y - 320, '#ffd60a', 40);
      sfx('boing');
      if (e.forca <= 0) {
        e.st = 'caido'; e.t = DIF.GIG_CAIDO; e.embrulhos = 0;
        banner('🕸️ ESTÁ SENTADO! EMBRULHA-O COM 🎯 TEIAS!', 2600);
        diz('O gigante está tonto! Embrulha-o com teias, depressa!', true);
        sfx('tampa'); G.shake = Math.max(G.shake, 0.5);
      } else if (e.forca <= 6 && !e.zangou) { e.zangou = true; diz('Ele está a ficar zangado! Cuidado com a lama!'); sfx('roar'); }
      return;
    }
    if (e.tipo === 'robo') { e.st = 'tonto'; e.t = 1.6; e.vy = 60; e.vx = dir * 120; fiapos(e.x, e.y, 4); texto('BZZ!', e.x, e.y - 40, '#ffd60a', 26); return; }
    e.st = 'tonto'; e.t = DIF.TONTO; e.vx = dir * 260; e.vy = -300; e.dashT = 0;
    texto('@_@', e.x, e.y - 110, '#ffffff', 26);
  }

  /* uma bola de teia acerta num vilão */
  function teiaAcerta(e) {
    e.trepa = null;
    if (!luta && lutavel(e)) comecaLuta(e);
    if (luta && luta.e === e && e.tipo !== 'gigante') {
      // na luta a teia só cola um bocadinho; quando ele está CANSADO, embrulha
      if (e.st === 'tonto' && e.cansado) { e.cansado = false; embrulha(e); return; }
      if (e.st === 'colado' || e.colImune > 0) { texto('ESCAPOU-SE!', e.x, e.y - 110, '#ffffff', 22); return; }
      e.st = 'colado'; e.t = 1.3; e.vx = 0; e.ataque = null;
      fiapos(e.x, e.y - 10, 6); texto('COLADO!', e.x, e.y - 110, '#ffffff', 26);
      return;
    }
    if (e.tipo === 'gigante') {
      if (e.st === 'livre' && (!luta || luta.e !== e)) return;
      if (e.st === 'caido') {
        e.embrulhos++;
        fiapos(e.x, e.y - 120, 10);
        texto('🕸️ ' + e.embrulhos + '/' + DIF.GIG_EMBRULHOS, e.x, e.y - 260, '#ffffff', 30);
        if (e.embrulhos >= DIF.GIG_EMBRULHOS) ficaAmigo(e);
      } else if (e.st === 'livre') { e.colT = 1.5; fiapos(e.x, e.y - 30, 6); texto('COLADO!', e.x, e.y - 330, '#ffffff', 26); }
      return;
    }
    if (e.tipo === 'robo') { embrulha(e); return; }
    if (e.st === 'colado' || e.st === 'tonto') { embrulha(e); return; }
    e.st = 'colado'; e.t = DIF.COLADO; e.vx = 0; e.dashT = 0;
    fiapos(e.x, e.y - 10, 6);
    texto('COLADO!', e.x, e.y - 110, '#ffffff', 26);
    if (e.tipo === 'ladrao' && Math.random() < 0.5) diz('Está colado! Mais uma teia!');
  }

  function embrulha(e) {
    e.st = 'embrulhado'; e.t = 0; e.vx = 0; e.vy = 0;
    stats.embrulhados++;
    fiapos(e.x, e.y - 40, 12);
    sfx('rede');
    estrelas(1);
    if (e.tipo === 'ladrao') { texto('EMBRULHADO!', e.x, e.y - 130, '#7CFC00', 28); e.policia = false; }
    if (e.tipo === 'robo') { texto('APANHADO!', e.x, e.y - 60, '#7CFC00', 28); e.t = 1.2; }
    if (e.tipo === 'parafusao') { texto('EMBRULHADO!', e.x, e.y - 130, '#7CFC00', 28); e.t = 1.3; }
    if (e.tipo === 'pintor') {
      if (e.fugas < 2) { e.t = 1.3; texto('ELE ESTÁ A FUGIR!', e.x, e.y - 140, '#ff4d6d', 26); }
      else { e.t = 1.0; }
    }
  }

  function ficaAmigo(e) {
    e.st = 'amigo'; e.t = 0; e.vx = 0; e.vy = 0;
    stats.amigos++;
    sfx('tada');
    if (e.tipo === 'robo') { texto('AMIGO! 💚', e.x, e.y - 60, '#7CFC00', 28); diz('O robô agora é nosso amigo!'); }
    if (e.tipo === 'pintor') {
      texto('DESCULPA! 💚', e.x, e.y - 140, '#7CFC00', 30);
      diz('Desculpa! Agora vou pintar flores bonitas na cidade!', true);
      let mb = null, md = 1e9;
      predios.forEach(function (b) { const d = Math.abs(b.x + b.w / 2 - e.x); if (b.tipo === 'telhado' && d < md) { md = d; mb = b; } });
      mural = mb;
    }
    if (e.tipo === 'parafusao') {
      texto('DESCULPA! 💚', e.x, e.y - 140, '#7CFC00', 30);
      diz(dv.mr.estragada ? 'Desculpa, Aranhão! Eu só queria andar primeiro. Arranja a montanha-russa com teias, que eu aperto os parafusos!' : 'Desculpa, Aranhão! Agora sou o mecânico do parque!', true);
      estrelas(2);
    }
    if (e.tipo === 'gigante') {
      texto('AMIGO! 💚', e.x, e.y - 340, '#7CFC00', 44);
      diz('Desculpa, Aranhão! Eu só queria brincar. Vou construir um parque para os meninos!', true);
    }
  }

  /* o Aranhão leva com alguma coisa: só fica tonto um bocadinho */
  function levaCom(tipo, dir) {
    const h = heroi;
    if (h.inv > 0 || h.st === 'passeio' || h.st === 'roda') return;
    if (h.defende) {
      h.inv = 0.25; stats.defesas++;
      texto('DEFENDEU! 🛡️', h.x, h.y - 160, '#8ecae6', 28); sfx('tampa');
      h.vx = (dir || 0) * 120;
      return;
    }
    h.inv = (tipo === 'murro' || tipo === 'pontape') ? 0.8 : 1.4; stats.tontoHeroi++;
    if (tipo === 'murro' || tipo === 'pontape') {
      const forte = tipo === 'pontape';
      h.tonto = forte ? 0.6 : 0.45; h.vx = dir * (forte ? 520 : 380); h.vy = forte ? -380 : -240;
      if (h.st === 'chao') { h.st = 'ar'; h.roof = null; }
      h.carga = 0;
      texto(forte ? 'PUM! 🦶' : 'PAF! 👊', h.x, h.y - 160, '#ff4d6d', 30); sfx('boing');
      G.shake = Math.max(G.shake, 0.2);
      return;
    }
    if (tipo === 'tomate') { h.tonto = 0.6; texto('SPLAT! 🍅', h.x, h.y - 150, '#e63946', 28); sfx('splash'); }
    else if (tipo === 'laser') { h.tonto = 0.5; texto('BZZT!', h.x, h.y - 150, '#ff4d6d', 28); sfx('zap'); }
    else if (tipo === 'tinta') { h.pintado = 1.6; texto('SPLASH! 🎨', h.x, h.y - 150, '#ff7eb6', 28); sfx('splash'); }
    else if (tipo === 'porca') { h.tonto = 0.45; texto('TOINC! 🔩', h.x, h.y - 150, '#adb5bd', 28); sfx('boing'); }
    else if (tipo === 'lama') { h.lama = 1.6; h.tonto = 0.3; texto('LAMA!', h.x, h.y - 150, '#8d6e4a', 30); sfx('splash'); }
    else if (tipo === 'braco') {
      h.tonto = 0.7; h.vx = dir * 650; h.vy = -450; h.st = 'ar'; h.roof = null; h.corda = null;
      texto('BOING!', h.x, h.y - 160, '#ffd60a', 36); sfx('boing');
    }
    if (h.st === 'teia' && tipo !== 'braco') { /* continua pendurado */ }
  }

  /* ---------------- os vilões ---------------- */
  function moveCorpo(e, dt, telhados) {
    e.vy += DIF.GRAV * dt;
    const py = e.y;
    e.x += e.vx * dt; e.y += e.vy * dt; e.chao = false;
    if (telhados && e.vy > 0) {
      for (let i = 0; i < predios.length; i++) {
        const b = predios[i], top = -b.h;
        if (e.x >= b.x && e.x <= b.x + b.w && py <= top + 1 && e.y >= top) { e.y = top; e.vy = 0; e.chao = true; e.roof = b; break; }
      }
    }
    if (e.y >= 0) { e.y = 0; e.vy = 0; e.chao = true; e.roof = null; }
    if (e.chao && e.roof && (e.x < e.roof.x || e.x > e.roof.x + e.roof.w)) { e.chao = false; e.roof = null; }
  }

  function atualizaViloes(dt) {
    const h = heroi;
    viloes.forEach(function (e) {
      if (e.st === 'preso') return;
      if (e.tipo === 'ladrao') atualizaLadrao(e, dt, h);
      else if (e.tipo === 'robo') atualizaRobo(e, dt, h);
      else if (e.tipo === 'pintor') atualizaPintor(e, dt, h);
      else if (e.tipo === 'parafusao') atualizaParafusao(e, dt, h);
      else atualizaGigante(e, dt, h);
    });
  }

  function atualizaLadrao(e, dt, h) {
    e.fase += dt * 10;
    if (e.st === 'embrulhado') {
      // o casulo desce devagarinho até à rua e espera pela polícia
      e.y = Math.min(0, e.y + 220 * dt);
      if (e.y >= 0 && !e.policia) { e.policia = true; chamaPolicia(e); }
      return;
    }
    if (e.st === 'colado') { e.t -= dt; e.vx = 0; moveCorpo(e, dt, false); if (e.t <= 0) { e.st = 'livre'; e.dashCd = 0; } return; }
    if (luta && luta.e === e) { atualizaLutador(e, dt, h); return; }
    if (e.st === 'tonto') { e.t -= dt; e.vx *= 0.9; moveCorpo(e, dt, false); if (e.t <= 0) e.st = 'livre'; return; }
    // livre e calmo: passeia pelo mercado e espera que o Aranhão o chame para a luta
    if (e.y < -2 || !e.chao) { e.vx *= 0.95; moveCorpo(e, dt, false); return; }
    { const dx = h.x - e.x, perto = Math.abs(dx) < 340 && Math.abs(h.y - e.y) < 500;
      let vAlvo = Math.sin(tempo * 0.6 + e.fase * 0.01) * 80;
      if (perto) { vAlvo = 0; e.dir = dx > 0 ? 1 : -1; desafia(e); }
      else if (Math.abs(vAlvo) > 10) e.dir = Math.sign(vAlvo);
      e.vx += clamp(vAlvo - e.vx, -1800 * dt, 1800 * dt);
      moveCorpo(e, dt, false);
      if (e.x < e.z0) { e.x = e.z0; e.vx = Math.abs(e.vx); }
      if (e.x > e.z1) { e.x = e.z1; e.vx = -Math.abs(e.vx); }
      return; }
    // (antigo: fugia do Aranhão)
    if (e.dashT > 0) e.dashT -= dt;
    if (e.dashCd > 0) e.dashCd -= dt;
    if (e.esq > 0) e.esq -= dt;
    const dx = e.x - h.x, d = Math.abs(dx) + Math.abs(e.y - h.y) * 0.5;
    let vAlvo;
    if (d < 560) {
      let fuga = Math.sign(dx) || 1;
      if ((fuga > 0 && e.x > e.z1 - 120) || (fuga < 0 && e.x < e.z0 + 120)) {
        // encurralado: passa por cima do Aranhão com um salto
        fuga = -fuga;
        if (e.chao && Math.abs(dx) < 260) { e.vy = -900; }
      }
      e.dir = fuga;
      if (d < 240 && e.dashCd <= 0) { e.dashT = 0.9; e.dashCd = 2.6; texto('💨', e.x, e.y - 90, '#fff', 24); }
      vAlvo = fuga * (e.dashT > 0 ? DIF.LADRAO_DASH : DIF.LADRAO_V);
      // atira tomates
      e.cd -= dt;
      if (e.cd <= 0 && d < 480 && e.chao) {
        e.cd = rnd(2.6, 4.2);
        const T = 0.8, tx = h.x - e.x, ty = (h.y - 70) - (e.y - 60);
        tiros.push({ tipo: 'tomate', x: e.x, y: e.y - 60, vx: tx / T, vy: (ty - 0.5 * 1300 * T * T) / T, g: 1300, age: 0 });
        sfx('pop');
      }
    } else {
      vAlvo = Math.sin(tempo * 0.6 + e.fase * 0.01) * 80;
      if (Math.abs(vAlvo) > 10) e.dir = Math.sign(vAlvo);
    }
    // salta por cima das bolas de teia que vêm na sua direção
    if (e.chao && e.esq <= 0) {
      for (let i = 0; i < bolas.length; i++) {
        const b = bolas[i];
        if (!b.visto && Math.abs(b.y - (e.y - 40)) < 80 && (e.x - b.x) * Math.sign(b.vx) > 0 && Math.abs(e.x - b.x) < 190) {
          b.visto = true;
          if (Math.random() < 0.45) { e.vy = -820; e.esq = 0.8; texto('HOP!', e.x, e.y - 100, '#fff', 22); break; }
        }
      }
    }
    e.vx += clamp(vAlvo - e.vx, -1800 * dt, 1800 * dt);
    moveCorpo(e, dt, false);
    if (e.x < e.z0) { e.x = e.z0; e.vx = Math.abs(e.vx); }
    if (e.x > e.z1) { e.x = e.z1; e.vx = -Math.abs(e.vx); }
  }

  function atualizaRobo(e, dt, h) {
    e.fase += dt;
    if (e.st === 'embrulhado') {
      e.vy = Math.min(e.vy + 700 * dt, 420); e.y += e.vy * dt;
      if (e.y >= -30) e.y = -30;
      e.t -= dt;
      if (e.t <= 0 && e.y >= -31) ficaAmigo(e);
      return;
    }
    if (e.st === 'amigo') {
      // segue o Aranhão e ajuda com bolas de teia
      const ox = h.x - h.dir * (70 + e.n * 55), oy = h.y - 170 - e.n * 22 + Math.sin(tempo * 3 + e.n) * 10;
      e.x += (ox - e.x) * Math.min(1, dt * 3); e.y += (oy - e.y) * Math.min(1, dt * 3);
      e.cd -= dt;
      if (e.cd <= 0) {
        e.cd = rnd(4, 5.5);
        let alvo = null;
        const o = luta && luta.e;
        if (o && o.tipo !== 'gigante' && o.st === 'livre' && dist(e.x, e.y, o.x, o.y - 40) < 480) alvo = o;
        if (alvo) {
          const dx = alvo.x - e.x, dy = (alvo.y - 40) - e.y, m = Math.hypot(dx, dy) || 1;
          bolas.push({ x: e.x, y: e.y, vx: dx / m * 800, vy: dy / m * 800, age: 0, amigo: true });
          sfx('teia');
        }
      }
      return;
    }
    if (e.st === 'tonto') {
      e.t -= dt; e.y += e.vy * dt; e.x += e.vx * dt; e.vx *= 0.95;
      if (e.t <= 0) e.st = 'livre';
      return;
    }
    // livre: voa à volta do arranha-céus e foge quando o Aranhão se aproxima
    const d = dist(e.x, e.y, h.x, h.y - 80);
    if (e.zipT > 0) e.zipT -= dt;
    if (d < 260 && e.zipT <= 0) { e.zipT = 1.0; e.vx = (Math.sign(e.x - h.x) || 1) * DIF.ROBO_V * 1.6; e.vy = rnd(-200, 120); sfx('zap'); }
    if (e.zipT > 0) { e.x += e.vx * dt; e.y += e.vy * dt; }
    else {
      const tx = e.hx + Math.sin(e.fase * 0.9) * 220, ty = e.hy + Math.sin(e.fase * 1.7) * 90;
      e.x += (tx - e.x) * Math.min(1, dt * 1.6); e.y += (ty - e.y) * Math.min(1, dt * 1.6);
    }
    e.x = clamp(e.x, 2980, 4120); e.y = clamp(e.y, -1250, -250);
    e.dir = h.x > e.x ? 1 : -1;
    // calmos: já não disparam raios (o Isaac quer andar à vontade)
  }

  function atualizaPintor(e, dt, h) {
    if (e.st === 'amigo') { e.vx = 0; moveCorpo(e, dt, true); e.dir = h.x > e.x ? 1 : -1; return; }
    if (e.st === 'embrulhado') {
      moveCorpo(e, dt, true); e.vx = 0;
      e.t -= dt;
      if (e.t <= 0) {
        if (e.fugas < 2) {
          e.fugas++; e.st = 'livre'; e.v += 45; e.fz = 7; e.ataque = null; e.cansado = false;
          e.vy = -900; e.vx = (Math.sign(e.x - h.x) || 1) * 420; e.dir = Math.sign(e.vx);
          fiapos(e.x, e.y - 40, 10);
          texto('ESCAPOU! Mais ' + (3 - e.fugas) + '!', e.x, e.y - 150, '#ff4d6d', 28);
          diz(e.fugas === 1 ? 'Escapou! Ele é muito rápido! Apanha-o outra vez!' : 'Escapou outra vez! Só mais uma!', true);
          sfx('whoosh');
        } else ficaAmigo(e);
      }
      return;
    }
    if (e.st === 'colado') { e.t -= dt; e.vx = 0; moveCorpo(e, dt, true); if (e.t <= 0) e.st = 'livre'; return; }
    if (luta && luta.e === e) { atualizaLutador(e, dt, h); return; }
    if (e.st === 'tonto') { e.t -= dt; e.vx *= 0.9; moveCorpo(e, dt, true); if (e.t <= 0) e.st = 'livre'; return; }
    // livre e calmo: passeia pelos telhados devagarinho
    const perto = Math.abs(h.x - e.x) < 340 && Math.abs(h.y - e.y) < 760;
    if (perto) desafia(e);
    if (Math.random() < dt * 0.4) e.dir = -e.dir;
    const v = e.v * (perto ? 0.25 : 0.4);
    if (e.chao) e.vx += clamp(e.dir * v - e.vx, -2000 * dt, 2000 * dt);
    // salta de telhado em telhado
    if (e.chao && e.roof) {
      const borda = e.dir > 0 ? e.roof.x + e.roof.w - e.x : e.x - e.roof.x;
      if (borda < 40) { e.vy = -840; e.vx = e.dir * Math.max(v, 360); }
    }
    // caiu à rua: trepa o prédio mais perto
    if (e.trepa || (!e.roof && e.y > -5)) {
      const b = e.trepa || facadeEm(e.x, e.y - 5);
      if (b) {
        e.trepa = b; e.y -= 380 * dt; e.vy = 0; e.vx = 0;
        if (e.y <= -b.h) { e.y = -b.h; e.roof = b; e.trepa = null; e.chao = true; }
        return;
      }
    }
    moveCorpo(e, dt, true);
    if (e.x < e.z0) { e.x = e.z0; e.dir = 1; e.vx = Math.abs(e.vx); }
    if (e.x > e.z1) { e.x = e.z1; e.dir = -1; e.vx = -Math.abs(e.vx); }
  }

  function atualizaGigante(e, dt, h) {
    if (e.st === 'dorme') return;
    if (e.st === 'amigo') { e.vx = 0; e.dir = h.x > e.x ? 1 : -1; return; }
    if (e.st === 'livre' && (!luta || luta.e !== e)) {
      // acordado mas calmo: espera que o Aranhão venha lutar
      e.dir = h.x > e.x ? 1 : -1; e.golpe = 0; e.varreT = 0;
      if (Math.abs(h.x - e.x) < 420 && Math.abs(h.y - e.y) < 500) desafia(e);
      return;
    }
    if (e.st === 'caido') {
      e.t -= dt;
      if (e.t <= 0) {
        e.st = 'livre'; e.forca = 4; e.embrulhos = 0;
        texto('LEVANTOU-SE!', e.x, e.y - 330, '#ff4d6d', 32);
        diz('Ele levantou-se! Mais uns socos!', true);
        sfx('roar');
      }
      return;
    }
    const zangado = e.forca <= 6;
    if (e.hitCd > 0) e.hitCd -= dt;
    if (e.colT > 0) e.colT -= dt;
    if (e.atordoa > 0) { e.atordoa -= dt; e.x += e.vx * dt; e.vx *= 0.9; return; }
    const dx = h.x - e.x;
    e.dir = dx > 0 ? 1 : -1;
    const lento = e.colT > 0 ? 0.35 : 1;
    if (e.golpe > 0) {
      // a levantar o braço (o "!" avisa) e depois varre
      e.golpe -= dt;
      if (e.golpe <= 0) {
        e.varreT = 0.3;
        sfx('whoosh');
        if (Math.abs(dx) < 280 && h.y > -330) levaCom('braco', e.dir);
      }
    } else {
      if (Math.abs(dx) > 170) e.x += e.dir * (zangado ? 175 : 125) * lento * dt;
      e.cd -= dt;
      if (Math.abs(dx) < 240 && e.cd <= 0) { e.golpe = zangado ? 0.5 : 0.7; e.cd = zangado ? 1.6 : 2.2; }
      e.lamaCd -= dt;
      if (e.lamaCd <= 0 && Math.abs(dx) > 260) {
        e.lamaCd = zangado ? 2.0 : 3.2;
        const n = zangado ? 2 : 1;
        for (let k = 0; k < n; k++) {
          const T = 1.0 + k * 0.25, tx = h.x - e.x + k * e.dir * 120, ty = (h.y - 70) - (e.y - 280);
          tiros.push({ tipo: 'lama', x: e.x, y: e.y - 280, vx: tx / T, vy: (ty - 0.5 * 1200 * T * T) / T, g: 1200, age: 0 });
        }
        sfx('gulp');
      }
    }
    if (e.varreT > 0) e.varreT -= dt;
    e.x = clamp(e.x, e.z0, e.z1);
  }

  /* =====================================================================
     O PARQUE DE DIVERSÕES (pedido do Isaac: "podíamos ir a um parque")
     Fica à esquerda da casa. Montanha-russa, roda gigante, carrinhos de choque,
     carrossel, tiro às latas e algodão doce. O Parafusão estragou a montanha-russa.
     ===================================================================== */
  const MR_EST = -2960;                             // a estação da montanha-russa
  const RODA = { cx: -2480, cy: -440, R: 330 };
  const CARROSSEL = { x: -820, R: 175 };
  const ARENA = { x0: -2130, x1: -1590 };
  const BARRACA = { x: -1270 };
  const DOCE = { x: -430 };
  function sm(u) { return u * u * (3 - 2 * u); }
  function criaParque() {
    dv = { entrou: false, mr: null, rodaRot: 0, carTh: 0, choques: [], latas: [], premioT: 0, boincT: 0 };
    // a montanha-russa: ida para a esquerda (subida, descida, looping) e volta lá atrás
    const pts = [];
    function add(x, y, o) { pts.push({ x: x, y: y, ida: o.ida, sobe: !!o.sobe }); }
    for (let k = 0; k <= 10; k++) add(MR_EST - k * 20, -60, { ida: true });
    for (let k = 1; k <= 25; k++) { const u = k / 25; add(MR_EST - 200 - 300 * u, -60 - 700 * sm(u), { ida: true, sobe: true }); }
    for (let k = 1; k <= 25; k++) { const u = k / 25; add(MR_EST - 500 - 250 * u, -760 + 670 * sm(u), { ida: true }); }
    const LX = MR_EST - 840, LR = 210;
    add(LX, -90, { ida: true });
    for (let k = 1; k <= 48; k++) { const a = Math.PI / 2 + TAU * k / 48; add(LX + LR * Math.cos(a) - 130 * k / 48, -90 - LR + LR * Math.sin(a), { ida: true }); }
    for (let k = 1; k <= 8; k++) add(LX - 130 - k * 26, -90, { ida: true });
    const XV = LX - 130 - 8 * 26;                    // a curva do fim (dá a volta)
    const NV = Math.round((MR_EST - XV) / 25);
    for (let k = 1; k <= NV; k++) { const u = k / NV; add(XV + (MR_EST - XV) * u, -70 - 140 * Math.pow(Math.sin(Math.PI * u * 3), 2) - 10 * (1 - u), { ida: false }); }
    let L = 0; pts[0].s = 0;
    for (let k = 1; k < pts.length; k++) { L += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y); pts[k].s = L; }
    L += Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y);
    let sVolta = 0; for (let k = 0; k < pts.length; k++) if (pts[k].ida) sVolta = pts[k].s;
    // o buraco que o Parafusão fez: a meio da subida
    let bur = pts[0]; pts.forEach(function (p) { if (p.sobe && Math.abs(p.x - (MR_EST - 360)) < Math.abs(bur.x - (MR_EST - 360))) bur = p; });
    dv.mr = { pts: pts, L: L, sVolta: sVolta, s: 0, v: 0, estragada: true, buraco: { x: bur.x, y: bur.y, s: bur.s, teias: 0, precisa: 5 } };
    // onde se prende a teia no parque: o topo da subida, o arco da entrada e a roda gigante
    ancoras.push({ x: MR_EST - 500, y: -760 }); ancoras.push({ x: -120, y: -330 }); ancoras.push({ x: RODA.cx, y: RODA.cy - RODA.R - 20 });
    ancoras.push({ x: RODA.cx - 200, y: RODA.cy - 260 }); ancoras.push({ x: RODA.cx + 200, y: RODA.cy - 260 }); ancoras.push({ x: CARROSSEL.x, y: -330 });
    // os carrinhos de choque: 3 meninos e um livre para o Aranhão
    ['#ff595e', '#1982c4', '#8ac926'].forEach(function (cor, k) {
      dv.choques.push({ x: ARENA.x0 + 90 + k * 150, v: 0, vAlvo: 0, dir: k % 2 ? -1 : 1, cor: cor, menino: true, t: rnd(0.5, 2), pele: ['#ffd7ba', '#e0ac69', '#8d5524'][k], cab: ['#6f4518', '#f9c74f', '#222'][k] });
    });
    dv.choques.push({ x: ARENA.x1 - 70, v: 0, vAlvo: 0, dir: -1, cor: '#ffbe0b', menino: false, t: 0 });
    poeLatas();
  }
  function poeLatas() {
    dv.latas = [];
    const x = BARRACA.x;
    [[-34, 0, 0], [0, 0, 1], [34, 0, 2], [-17, 1, 0], [17, 1, 1], [0, 2, 0]].forEach(function (p) {
      dv.latas.push({ x: x + p[0], y: -83 - p[1] * 34, r: p[1], j: p[2], cai: false, vx: 0, vy: 0, rot: 0, t: 0, cor: ['#e63946', '#ffb703', '#219ebc'][(p[1] + p[2]) % 3] });
    });
  }
  // a posição do carrinho na montanha-russa (s = distância ao longo dos carris)
  function posMR(s) {
    const mr = dv.mr, P = mr.pts;
    s = ((s % mr.L) + mr.L) % mr.L;
    let k = 0;
    while (k < P.length - 1 && P[k + 1].s <= s) k++;
    const a = P[k], b = k < P.length - 1 ? P[k + 1] : P[0];
    const sb = k < P.length - 1 ? b.s : mr.L;
    const u = (s - a.s) / Math.max(1, sb - a.s);
    const tx = b.x - a.x, ty = b.y - a.y, m = Math.hypot(tx, ty) || 1;
    const ida = s <= mr.sVolta;
    const dir = ida ? -1 : 1;
    return { x: a.x + tx * u, y: a.y + ty * u, tx: tx / m, ty: ty / m, ida: ida, dir: dir, sobe: a.sobe, rot: Math.atan2(dir * ty / m, dir * tx / m) };
  }
  function velMR(p, s) {
    const mr = dv.mr;
    if (p.sobe) return 230;
    let v = clamp(Math.sqrt(2 * 1300 * Math.max(0, p.y + 800)), 260, 920);
    const dc = Math.min(Math.abs(s - mr.sVolta), s, mr.L - s);
    if (dc < 160) v = Math.min(v, 230);
    return v;
  }
  function rodaPerto() {
    const h = heroi;
    if (h.carro || h.st === 'roda' || (h.st !== 'chao' && h.st !== 'ar')) return false;
    return Math.abs(h.x - RODA.cx) < RODA.R * 0.85 && h.y > RODA.cy - RODA.R - 40;
  }
  function brincadeira() {
    const h = heroi;
    if (h.st !== 'chao' || h.carro || luta || h.x > 0) return null;
    if (Math.abs(h.x - (MR_EST - 40)) < 140) return { tipo: 'montanha', ic: '🎢' };
    if (Math.abs(h.x - CARROSSEL.x) < 170) return { tipo: 'carrossel', ic: '🎠' };
    if (Math.abs(h.x - RODA.cx) < 110) return { tipo: 'roda', ic: '🎡' };
    const livre = dv.choques.filter(function (k) { return !k.menino; })[0];
    if (livre && Math.abs(h.x - livre.x) < 120) return { tipo: 'choque', ic: '🚙' };
    if (Math.abs(h.x - DOCE.x) < 110) return { tipo: 'doce', ic: '🍭' };
    return null;
  }
  function gondola(k) {
    const a = dv.rodaRot + k * TAU / 8;
    return { x: RODA.cx + RODA.R * Math.cos(a), y: RODA.cy + RODA.R * Math.sin(a) };
  }
  function cavalo(k) {
    const a = dv.carTh + k * TAU / 6;
    return { x: CARROSSEL.x + CARROSSEL.R * Math.sin(a), z: Math.cos(a), y: -100 + 16 * Math.sin(tempo * 2.4 + k * 1.7) };
  }
  function entraDiversao(bq) {
    const h = heroi;
    if (bq.tipo === 'doce') {
      h.doce = 25; sfx('giggle');
      texto('NHAM! 🍭', h.x, h.y - 170, '#ff70a6', 32);
      diz('Algodão doce! Que bom! Obrigado!', true);
      return;
    }
    if (bq.tipo === 'montanha' && dv.mr.estragada) {
      diz('A montanha-russa está estragada! O Parafusão tirou um bocado. Arranja-a com teias 🎯!', true);
      texto('🔧 ESTRAGADA!', h.x, h.y - 170, '#ff4d6d', 26);
      return;
    }
    h.st = 'passeio'; h.passeio = { tipo: bq.tipo }; h.vx = 0; h.vy = 0; h.roof = null; h.corda = null; h.carga = 0;
    if (bq.tipo === 'montanha') { dv.mr.s = 0; dv.mr.v = 230; sfx('whee'); diz('Segura-te bem! Lá vamos nós!', true); }
    if (bq.tipo === 'roda') {
      let mk = 0, my = -1e9;
      for (let k = 0; k < 8; k++) { const g = gondola(k); if (g.y > my) { my = g.y; mk = k; } }
      h.passeio.k = mk; sfx('hop'); diz('Lá em cima vê-se a cidade toda!', true);
    }
    if (bq.tipo === 'carrossel') {
      let mk = 0, mz = -2;
      for (let k = 0; k < 6; k++) { const cv = cavalo(k); if (cv.z > mz) { mz = cv.z; mk = k; } }
      h.passeio.k = mk; sfx('giggle'); diz('Upa, upa, cavalinho!', true);
    }
    if (bq.tipo === 'choque') { h.passeio.c = dv.choques.filter(function (k) { return !k.menino; })[0]; sfx('hop'); diz('Carrinhos de choque! Choques fofinhos, ninguém se magoa!', true); }
  }
  function saiPasseio(vx, vy) {
    const h = heroi;
    h.st = 'ar'; h.passeio = null; h.rot = 0; h.vx = vx || 0; h.vy = vy || 0; h.roof = null; h.corda = null; h.rl = null;
    sfx('hop');
  }
  function comecaRoda() {
    const h = heroi;
    const dx = h.x - RODA.cx, dy = (h.y - 40) - RODA.cy;
    const r = Math.min(Math.hypot(dx, dy), RODA.R + 10);
    h.st = 'roda'; h.rl = { a: Math.atan2(dy, dx) - dv.rodaRot, r: r }; h.vx = 0; h.vy = 0; h.roof = null; h.corda = null;
    sfx('hop');
  }
  function atualizaPasseio(dt, s) {
    const h = heroi, p = h.passeio;
    prevSalto = segura('salto');
    if (h.st === 'roda') {
      // a trepar a roda gigante: as setas mexem-no e a roda leva-o à volta
      const a = h.rl.a + dv.rodaRot;
      let wx = RODA.cx + h.rl.r * Math.cos(a), wy = RODA.cy + h.rl.r * Math.sin(a);
      const mx = (s.dir ? 1 : 0) - (s.esq ? 1 : 0), my = (s.down ? 1 : 0) - (s.fwd ? 1 : 0);
      wx += mx * DIF.TREPA * dt; wy += my * DIF.TREPA * dt;
      h.passo += (Math.abs(mx) + Math.abs(my)) * dt * 9;
      const dx = wx - RODA.cx, dy = wy - RODA.cy;
      h.rl.r = Math.min(Math.hypot(dx, dy), RODA.R + 10); h.rl.a = Math.atan2(dy, dx) - dv.rodaRot;
      const a2 = h.rl.a + dv.rodaRot;
      h.x = RODA.cx + h.rl.r * Math.cos(a2); h.y = RODA.cy + h.rl.r * Math.sin(a2) + 40;
      if (carregou('trepa')) saiPasseio(0, 0);
      else if (carregou('salto')) saiPasseio(h.dir * 260, -DIF.SALTO * 0.9);
      else if (h.y - 40 < RODA.cy - RODA.R + 20 && !p) { if (!dv.topoRoda) { dv.topoRoda = true; texto('NO TOPO! 🎡', h.x, h.y - 170, '#ffd60a', 30); sfx('star'); } }
      return;
    }
    if (carregou('brincar')) {
      if (p.tipo === 'montanha') { const cp = posMR(dv.mr.s); saiPasseio(cp.tx * dv.mr.v * 0.5, Math.min(0, cp.ty * dv.mr.v * 0.5) - 300); }
      else saiPasseio(0, -300);
      return;
    }
    if (p.tipo === 'montanha') {
      const cp = posMR(dv.mr.s);
      // 🕸️ a segurar: vai pendurado numa teia por cima do carrinho
      if (!p.solto) p.pendurado = segura('teia');
      else if (!segura('teia') && !held.teia) { saiPasseio(cp.tx * dv.mr.v * 0.6, -400); texto('LARGUEI!', h.x, h.y - 160, '#ffffff', 24); return; }
      const up = { x: Math.sin(cp.rot), y: -Math.cos(cp.rot) };
      if (p.pendurado) {
        const tx = cp.x - cp.dir * 120 + Math.sin(tempo * 3) * 30, ty = cp.y - 230 + Math.sin(tempo * 4) * 20 + 95;
        h.x += (tx - h.x) * Math.min(1, dt * 9); h.y += (ty - h.y) * Math.min(1, dt * 9);
        h.rot = 0; h.dir = cp.dir;
      } else {
        h.x = cp.x + up.x * 22; h.y = cp.y + up.y * 22; h.rot = cp.rot; h.dir = cp.dir;
      }
      if (cp.y < -600 && !p.gritou) { p.gritou = true; diz('Iupiiii!'); }
      if (cp.y > -200) p.gritou = false;
      return;
    }
    if (p.tipo === 'roda') { const g = gondola(p.k); h.x = g.x; h.y = g.y + 44; h.rot = 0; return; }
    if (p.tipo === 'carrossel') { const cv = cavalo(p.k); h.x = cv.x; h.y = cv.y - 4; h.dir = cv.z >= 0 ? 1 : -1; h.rot = 0; return; }
    if (p.tipo === 'choque') {
      const c = p.c;
      c.dir = h.dir;
      c.vAlvo = s.fwd ? h.dir * 330 : 0;
      h.x = c.x; h.y = -14; h.rot = 0;
    }
  }
  function atualizaParque(dt) {
    const h = heroi, mr = dv.mr;
    if (!dv.entrou && h.x < -80) {
      dv.entrou = true;
      banner('🎡 O PARQUE DE DIVERSÕES 🎢', 2600);
      diz('Bem-vindo ao parque de diversões! Mas o Parafusão estragou a montanha-russa!', true);
    }
    // a montanha-russa anda sozinha (quando está arranjada)
    if (!mr.estragada) {
      const cp = posMR(mr.s);
      const alvo = velMR(cp, ((mr.s % mr.L) + mr.L) % mr.L);
      mr.v += clamp(alvo - mr.v, -900 * dt, 1400 * dt);
      mr.s = (mr.s + mr.v * dt) % mr.L;
    }
    dv.rodaRot += 0.22 * dt;
    dv.carTh += 0.8 * dt;
    // os carrinhos de choque
    const cs = dv.choques;
    cs.forEach(function (k) {
      if (k.menino) {
        k.t -= dt;
        if (k.t <= 0) { k.t = rnd(0.8, 2.2); k.vAlvo = rnd(-260, 260); if (Math.abs(k.vAlvo) > 40) k.dir = Math.sign(k.vAlvo); }
      } else if (!(h.passeio && h.passeio.c === k)) k.vAlvo = 0;
      k.v += clamp(k.vAlvo - k.v, -600 * dt, 600 * dt);
      k.x += k.v * dt;
      if (k.x < ARENA.x0 + 60) { k.x = ARENA.x0 + 60; k.v = Math.abs(k.v) * 0.8; k.vAlvo = Math.abs(k.vAlvo); if (k.menino) k.dir = 1; }
      if (k.x > ARENA.x1 - 60) { k.x = ARENA.x1 - 60; k.v = -Math.abs(k.v) * 0.8; k.vAlvo = -Math.abs(k.vAlvo); if (k.menino) k.dir = -1; }
    });
    if (dv.boincT > 0) dv.boincT -= dt;
    const ord = cs.slice().sort(function (a, b) { return a.x - b.x; });
    for (let i = 0; i < ord.length - 1; i++) {
      const a = ord[i], b = ord[i + 1];
      if (b.x - a.x < 104) {
        const m = (a.x + b.x) / 2; a.x = m - 52; b.x = m + 52;
        const va = a.v, vb = b.v;
        if (va - vb > 20) {
          a.v = Math.min(vb * 0.9, -90); b.v = Math.max(va * 0.9, 90);
          if (a.menino) a.vAlvo = a.v; if (b.menino) b.vAlvo = b.v;
          if (dv.boincT <= 0) {
            dv.boincT = 0.3; sfx('boing');
            texto(Math.random() < 0.5 ? 'BOINC!' : 'PLOF! 😄', m, -150, '#ffd60a', 28);
            for (let q = 0; q < 6; q++) parts.push({ x: m, y: -60, vx: rnd(-160, 160), vy: rnd(-260, -80), r: rnd(3, 6), age: 0, life: 0.6, cor: '#fff3b0', g: 500 });
            if ((h.passeio && (h.passeio.c === a || h.passeio.c === b))) G.shake = Math.max(G.shake, 0.12);
          }
        }
      }
    }
    // as latas
    dv.latas.forEach(function (l) {
      if (!l.cai) {
        if (l.r > 0) {
          const baixo = dv.latas.filter(function (o) { return o.r === l.r - 1 && (o.j === l.j || o.j === l.j + 1); });
          if (baixo.some(function (o) { return o.cai; })) { l.cai = true; l.vx = rnd(-120, 120); l.vy = -80; }
        }
        return;
      }
      l.t += dt; l.vy += 1500 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vx * 0.02 * dt;
      if (l.y > 0) { l.y = 0; l.vy = -l.vy * 0.3; l.vx *= 0.6; }
    });
    if (dv.premioT > 0) { dv.premioT -= dt; if (dv.premioT <= 0) poeLatas(); }
    else if (dv.latas.every(function (l) { return l.cai; })) {
      dv.premioT = 3; h.peluches++; estrelas(1); sfx('tada');
      texto('🧸 PRÉMIO!', BARRACA.x, -280, '#ff70a6', 36);
      diz(h.peluches === 1 ? 'Deitaste as latas todas! Ganhaste um peluche!' : 'Mais um peluche!', true);
    }
  }
  /* uma bola de teia no parque: deita latas ou tapa o buraco da montanha-russa */
  function bolaNoParque(b) {
    if (b.x > 0) return false;
    const mr = dv.mr;
    if (mr.estragada && dist(b.x, b.y, mr.buraco.x, mr.buraco.y) < 70) {
      mr.buraco.teias++;
      fiapos(b.x, b.y, 8); sfx('rede');
      texto('🕸️ ' + mr.buraco.teias + '/' + mr.buraco.precisa, mr.buraco.x, mr.buraco.y - 60, '#ffffff', 30);
      if (mr.buraco.teias >= mr.buraco.precisa) {
        mr.estragada = false; mr.s = 0; mr.v = 0;
        estrelas(2); sfx('tada');
        banner('🎢 A MONTANHA-RUSSA ESTÁ ARRANJADA! 🎢', 2800);
        diz('Arranjaste a montanha-russa com teias! Vai à estação e carrega no botão para andar!', true);
      }
      return true;
    }
    for (let i = 0; i < dv.latas.length; i++) {
      const l = dv.latas[i];
      if (!l.cai && Math.abs(b.x - l.x) < 20 && b.y > l.y - 38 && b.y < l.y + 4) {
        l.cai = true; l.vx = Math.sign(b.vx) * rnd(160, 300) * -1 * -1; l.vy = -320;
        sfx('pop'); texto('PLIM!', l.x, l.y - 50, '#ffffff', 22);
        return true;
      }
    }
    return false;
  }
  function dicaParque() {
    const h = heroi, p = h.passeio;
    const par = viloes.filter(function (e) { return e.tipo === 'parafusao'; })[0];
    if (p) return { montanha: p.pendurado ? '🕸️ Pendurado! Larga a teia para sair' : '🎢 Iupi! Segura 🕸️ para ir pendurado', roda: '🎡 Lá em cima! 🚶 para sair', carrossel: '🎠 Upa, upa! 🚶 para sair', choque: '🚙 ⬆ anda, ⬅ ➡ viram. Choques fofos!' }[p.tipo];
    if (h.st === 'roda') return '🧗 A trepar a roda! 🧗 para largar';
    if (dv.mr.estragada) return '🔧 Arranja a montanha-russa: 🎯 ' + dv.mr.buraco.teias + '/' + dv.mr.buraco.precisa;
    if (par.st !== 'amigo') return '⚔️ O Parafusão está a fazer asneiras';
    return '🎡 O PARQUE!' + (h.peluches ? '  🧸 ' + h.peluches : '');
  }

  function atualizaParafusao(e, dt, h) {
    e.fase += dt * 10;
    if (e.st === 'amigo') {
      // agora é o mecânico do parque: fica ao pé da estação
      const alvo = MR_EST - 160;
      e.vx = clamp((alvo - e.x) * 2, -200, 200); if (Math.abs(alvo - e.x) < 10) e.vx = 0;
      e.dir = Math.abs(e.vx) > 20 ? Math.sign(e.vx) : (h.x > e.x ? 1 : -1);
      moveCorpo(e, dt, false);
      return;
    }
    if (e.st === 'embrulhado') { e.vx = 0; moveCorpo(e, dt, false); e.t -= dt; if (e.t <= 0) ficaAmigo(e); return; }
    if (luta && luta.e === e) { atualizaLutador(e, dt, h); return; }
    if (e.st === 'colado') { e.t -= dt; e.vx = 0; moveCorpo(e, dt, false); if (e.t <= 0) e.st = 'livre'; return; }
    if (e.st === 'tonto') { e.t -= dt; e.vx *= 0.9; moveCorpo(e, dt, false); if (e.t <= 0) e.st = 'livre'; return; }
    // calmo: passeia por baixo da montanha-russa com a chave inglesa
    const dx = h.x - e.x, perto = Math.abs(dx) < 340 && Math.abs(h.y - e.y) < 760;
    let vAlvo = Math.sin(tempo * 0.5) * 90;
    if (perto) { vAlvo = 0; e.dir = dx > 0 ? 1 : -1; desafia(e); }
    else if (Math.abs(vAlvo) > 10) e.dir = Math.sign(vAlvo);
    e.vx += clamp(vAlvo - e.vx, -1800 * dt, 1800 * dt);
    moveCorpo(e, dt, false);
    if (e.x < e.z0) { e.x = e.z0; e.vx = Math.abs(e.vx); }
    if (e.x > e.z1) { e.x = e.z1; e.vx = -Math.abs(e.vx); }
  }
  function desenhaParafusao(c, e, t) {
    if (e.st === 'embrulhado') { desenhaCasulo(c, e.x, e.y, 64, 100, '#f1c27d'); return; }
    c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
    const corre = Math.abs(e.vx) > 40, s = corre ? Math.sin(e.fase) : 0;
    c.lineCap = 'round';
    c.strokeStyle = '#3d405b'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(-7, -40); c.lineTo(-7 + s * 14, -3); c.moveTo(7, -40); c.lineTo(7 - s * 14, -3); c.stroke();
    // o fato-macaco cor de laranja
    c.fillStyle = '#f3722c'; rr(c, -20, -88, 40, 52, 10); c.fill();
    c.fillStyle = '#f8961e'; c.fillRect(-12, -84, 24, 16);
    c.fillStyle = '#3d405b'; circ(c, -8, -78, 3, '#3d405b'); circ(c, 8, -78, 3, '#3d405b');
    // o braço com a chave inglesa enorme
    c.strokeStyle = '#f1c27d'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(-14, -80); c.lineTo(-24 - s * 8, -54); c.moveTo(14, -80); c.lineTo(30, -70); c.stroke();
    c.save(); c.translate(32, -70); c.rotate(e.st === 'amigo' ? -0.4 : -0.9 + Math.sin(tempo * 3) * 0.2);
    c.fillStyle = '#adb5bd'; c.fillRect(-4, -46, 8, 46); c.beginPath(); c.arc(0, -50, 12, Math.PI * 0.15, Math.PI * 1.85); c.lineTo(0, -50); c.closePath(); c.fill();
    c.restore();
    c.lineCap = 'butt';
    // a cabeça com boné e bigode
    circ(c, 2, -102, 15, '#f1c27d');
    c.fillStyle = '#000'; c.fillRect(6, -107, 3, 4); c.fillRect(12, -107, 3, 4);
    c.fillStyle = '#5e3023'; c.beginPath(); c.ellipse(10, -96, 9, 3.5, 0, 0, TAU); c.fill();
    if (e.st === 'amigo') { c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.arc(10, -93, 4, 0.2, Math.PI - 0.2); c.stroke(); }
    c.fillStyle = '#277da1'; c.beginPath(); c.arc(2, -108, 15, Math.PI, TAU); c.fill(); c.fillRect(2, -110, 24, 5);
    c.restore();
    if (e.st === 'colado') { c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.ellipse(e.x, e.y - 8, 30, 12, 0, 0, TAU); c.fill(); desenhaBolaTeia(c, e.x, e.y - 8, 14, 0); }
    if (e.st === 'tonto') estrelasTonto(c, e.x, e.y - 124, t);
    if (e.st === 'amigo') { c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('🔧💚', e.x, e.y - 132 - Math.abs(Math.sin(t * 3)) * 8); }
  }

  /* ---------------- desenhar o parque ---------------- */
  function desenhaParqueDiv(c, t, x0, x1) {
    const h = heroi;
    // relva
    const gx1 = Math.min(x1, 0);
    if (gx1 > x0) { c.fillStyle = '#80b918'; c.fillRect(x0, -4, gx1 - x0, 38); c.fillStyle = '#55a630'; for (let x = Math.floor(x0 / 40) * 40; x < gx1; x += 40) c.fillRect(x, -8, 6, 8); }
    // árvores
    [-4250, -3330, -1480, -560, -230].forEach(function (x, k) {
      if (x < x0 - 100 || x > x1 + 100) return;
      c.fillStyle = '#7f5539'; c.fillRect(x - 10, -120, 20, 120);
      circ(c, x, -150, 60, '#55a630'); circ(c, x - 40, -120, 40, '#2b9348'); circ(c, x + 40, -125, 42, '#2b9348');
    });
    // o arco da entrada
    if (x0 < 120 && x1 > -360) {
      c.fillStyle = '#ff70a6'; c.fillRect(-330, -300, 26, 300); c.fillRect(-40, -300, 26, 300);
      c.fillStyle = '#ffd670'; rr(c, -350, -350, 356, 66, 20); c.fill();
      c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#d00000'; c.fillText('🎡 PARQUE DE DIVERSÕES 🎢', -172, -306);
      for (let i = 0; i < 12; i++) circ(c, -340 + i * 30, -350, 6, Math.floor(t * 4 + i) % 2 ? '#ffffff' : '#ff595e');
    }
    if (x0 < 160 && x1 > -40) { c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('⬅ 🎡', 120, -200); }
    // ---- a montanha-russa ----
    if (x0 < MR_EST + 200 && x1 > XMIN) desenhaMontanha(c, t);
    // ---- a roda gigante ----
    if (x0 < RODA.cx + 420 && x1 > RODA.cx - 420) desenhaRoda(c, t);
    // ---- os carrinhos de choque ----
    if (x0 < ARENA.x1 + 50 && x1 > ARENA.x0 - 50) desenhaArena(c, t);
    // ---- a barraca do tiro às latas ----
    if (x0 < BARRACA.x + 250 && x1 > BARRACA.x - 250) desenhaBarraca(c, t);
    // ---- o carrossel ----
    if (x0 < CARROSSEL.x + 300 && x1 > CARROSSEL.x - 300) desenhaCarrossel(c, t);
    // ---- o algodão doce ----
    if (x0 < DOCE.x + 150 && x1 > DOCE.x - 150) {
      const x = DOCE.x;
      c.fillStyle = '#90e0ef'; rr(c, x - 70, -110, 140, 100, 10); c.fill();
      c.fillStyle = '#fff'; c.fillRect(x - 70, -60, 140, 10);
      circ(c, x - 45, -8, 14, '#495057'); circ(c, x + 45, -8, 14, '#495057');
      c.fillStyle = '#ff70a6'; c.beginPath(); c.moveTo(x - 85, -110); c.lineTo(x + 85, -110); c.lineTo(x + 60, -170); c.lineTo(x - 60, -170); c.closePath(); c.fill();
      circ(c, x - 20, -135, 22, '#ffc8dd'); circ(c, x + 8, -142, 18, '#ffafcc'); circ(c, x + 30, -130, 16, '#ffc8dd');
      // o senhor do algodão doce
      circ(c, x + 100, -95, 14, '#e0ac69'); c.fillStyle = '#fff'; rr(c, x + 86, -82, 28, 48, 8); c.fill();
      c.fillStyle = '#fff'; c.fillRect(x + 90, -114, 20, 8); c.fillRect(x + 94, -124, 12, 12);
      c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#d00000'; c.fillText('🍭', x, -180);
    }
  }
  function desenhaMontanha(c, t) {
    const mr = dv.mr, P = mr.pts;
    const bur = mr.buraco;
    const partido = function (p) { return mr.estragada && Math.abs(p.s - bur.s) < 55; };
    // os postes
    c.strokeStyle = '#8d99ae'; c.lineWidth = 7;
    for (let k = 0; k < P.length; k += 3) { const p = P[k]; if (p.y < -30) { c.beginPath(); c.moveTo(p.x, p.y + 8); c.lineTo(p.x, 0); c.stroke(); } }
    // a volta, lá atrás
    c.strokeStyle = '#6c757d'; c.lineWidth = 9; c.beginPath();
    P.forEach(function (p, k) { if (!p.ida) { if (P[k - 1] && P[k - 1].ida) c.moveTo(P[k - 1].x, P[k - 1].y); c.lineTo(p.x, p.y); } });
    c.lineTo(P[0].x, P[0].y); c.stroke();
    // a ida, com os carris vermelhos
    [['#9d0208', 12], ['#ff595e', 6]].forEach(function (st) {
      c.strokeStyle = st[0]; c.lineWidth = st[1]; c.beginPath();
      let liga = false;
      P.forEach(function (p) {
        if (!p.ida || partido(p)) { liga = false; return; }
        if (!liga) { c.moveTo(p.x, p.y); liga = true; } else c.lineTo(p.x, p.y);
      });
      c.stroke();
    });
    if (mr.estragada) {
      // o buraco: faíscas e as teias que já lá estão
      for (let i = 0; i < bur.teias; i++) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bur.x + 45, bur.y + 30 - i * 14); c.lineTo(bur.x - 45, bur.y - 30 - i * 12); c.stroke(); }
      if (Math.sin(t * 9) > 0) { circ(c, bur.x + rnd(-30, 30), bur.y + rnd(-30, 30), 4, '#ffd60a'); circ(c, bur.x + rnd(-30, 30), bur.y + rnd(-30, 30), 3, '#fff'); }
      c.font = '40px sans-serif'; c.textAlign = 'center'; c.fillText('🔧', bur.x - 70, bur.y + 10 + Math.sin(t * 4) * 5);
      c.font = 'bold 24px sans-serif'; c.fillStyle = '#ff4d6d'; c.fillText('⚠️ ' + bur.teias + '/' + bur.precisa, bur.x + 90, bur.y);
    }
    // a estação
    c.fillStyle = '#ffbe0b'; c.fillRect(MR_EST - 180, -60, 230, 14);
    c.fillStyle = '#fb5607'; c.beginPath(); c.moveTo(MR_EST - 200, -200); c.lineTo(MR_EST + 70, -200); c.lineTo(MR_EST + 40, -240); c.lineTo(MR_EST - 170, -240); c.closePath(); c.fill();
    c.fillStyle = '#8d99ae'; c.fillRect(MR_EST - 190, -200, 10, 140); c.fillRect(MR_EST + 52, -200, 10, 140);
    c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('🎢', MR_EST - 65, -210);
    // o carrinho (se o Aranhão vai sentado, desenha-se por cima dele)
    if (!(heroi.passeio && heroi.passeio.tipo === 'montanha' && !heroi.passeio.pendurado)) desenhaCarrinhoMR(c, t);
  }
  function desenhaCarrinhoMR(c, t) {
    const cp = posMR(dv.mr.s);
    c.save(); c.translate(cp.x, cp.y); c.rotate(cp.rot); c.scale(cp.dir, 1);
    if (!cp.ida) c.scale(0.85, 0.85);
    c.fillStyle = '#d00000'; rr(c, -55, -48, 110, 44, 14); c.fill();
    c.fillStyle = '#ffd60a'; c.fillRect(-55, -30, 110, 8);
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(55, -48); c.quadraticCurveTo(80, -40, 62, -8); c.lineTo(55, -8); c.closePath(); c.fill();
    circ(c, -30, -4, 9, '#343a40'); circ(c, 30, -4, 9, '#343a40');
    c.restore();
  }
  function desenhaRoda(c, t) {
    const R = RODA.R, cx = RODA.cx, cy = RODA.cy;
    c.strokeStyle = '#6c757d'; c.lineWidth = 16;
    c.beginPath(); c.moveTo(cx - 200, 0); c.lineTo(cx, cy); c.lineTo(cx + 200, 0); c.stroke();
    c.strokeStyle = '#ff70a6'; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    c.strokeStyle = '#ffafcc'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, R * 0.6, 0, TAU); c.stroke();
    c.strokeStyle = '#ced4da'; c.lineWidth = 4;
    for (let k = 0; k < 16; k++) { const a = dv.rodaRot + k * TAU / 16; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); c.stroke(); }
    circ(c, cx, cy, 26, '#ffd60a');
    for (let k = 0; k < 16; k++) { const a = dv.rodaRot + k * TAU / 16; circ(c, cx + R * Math.cos(a), cy + R * Math.sin(a), 6, Math.floor(t * 3 + k) % 2 ? '#fff' : '#ffd60a'); }
    for (let k = 0; k < 8; k++) desenhaGondola(c, k, false);
  }
  function desenhaGondola(c, k, frente) {
    const g = gondola(k), cores = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff924c', '#52a675', '#4267ac'];
    c.strokeStyle = '#495057'; c.lineWidth = 4; c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x, g.y + 18); c.stroke();
    c.fillStyle = cores[k];
    if (!frente) { rr(c, g.x - 40, g.y + 14, 80, 10, 5); c.fill(); }
    rr(c, g.x - 42, g.y + 22, 84, 34, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(g.x - 34, g.y + 28, 68, 6);
  }
  function desenhaArena(c, t) {
    const a = ARENA;
    c.fillStyle = '#5a189a'; c.fillRect(a.x0, -16, a.x1 - a.x0, 16);
    c.fillStyle = '#7b2cbf'; c.fillRect(a.x0, -260, 14, 244); c.fillRect(a.x1 - 14, -260, 14, 244);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2;
    for (let x = a.x0; x <= a.x1; x += 30) { c.beginPath(); c.moveTo(x, -260); c.lineTo(x + 15, -250); c.stroke(); }
    c.fillStyle = '#ff006e'; rr(c, a.x0 - 10, -290, a.x1 - a.x0 + 20, 34, 10); c.fill();
    c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('🚙 CARRINHOS DE CHOQUE 🚙', (a.x0 + a.x1) / 2, -265);
    dv.choques.forEach(function (k) { if (!(heroi.passeio && heroi.passeio.c === k)) desenhaChoque(c, k, t, false); });
  }
  function desenhaChoque(c, k, t, soFrente) {
    const x = k.x, y = -16;
    if (!soFrente) {
      c.strokeStyle = '#adb5bd'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - k.dir * 30, y - 40); c.lineTo(x - k.dir * 30, -258); c.stroke();
      if (Math.sin(t * 20 + x) > 0.6) circ(c, x - k.dir * 30, -258, 6, '#ffd60a');
      if (k.menino) {
        circ(c, x + k.dir * 4, y - 66, 15, k.pele);
        c.fillStyle = k.cab; c.beginPath(); c.arc(x + k.dir * 4, y - 70, 15, Math.PI, TAU); c.fill();
        c.fillStyle = '#000'; c.fillRect(x + k.dir * 10, y - 70, 3, 3);
        c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.arc(x + k.dir * 8, y - 62, 4, 0.2, Math.PI - 0.2); c.stroke();
      }
    }
    c.fillStyle = '#212529'; rr(c, x - 56, y - 26, 112, 26, 13); c.fill();
    c.fillStyle = k.cor; rr(c, x - 48, y - 52, 96, 36, 12); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x - 38, y - 46, 76, 6);
  }
  function desenhaBarraca(c, t) {
    const x = BARRACA.x;
    c.fillStyle = '#ffe5ec'; c.fillRect(x - 150, -260, 300, 200);
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ef233c'; c.fillRect(x - 160 + i * 32, -290, 32, 40); }
    c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ef233c'; c.fillText('🎯 TIRO ÀS LATAS 🧸', x, -298);
    c.fillStyle = '#8d6e63'; c.fillRect(x - 70, -83, 140, 8);
    // os peluches pendurados (o prémio)
    ['🧸', '🐶', '🐻', '🦄'].forEach(function (p, i) { c.font = '28px sans-serif'; c.fillText(p, x - 105 + i * 70, -215); });
    dv.latas.forEach(function (l) {
      if (l.cai && l.t > 1.4) return;
      c.save(); c.translate(l.x, l.y); c.rotate(l.rot);
      c.fillStyle = l.cor; rr(c, -13, -34, 26, 34, 4); c.fill();
      c.fillStyle = '#e9ecef'; c.fillRect(-13, -30, 26, 4); c.fillRect(-13, -8, 26, 4);
      c.restore();
    });
    c.fillStyle = '#9c6644'; c.fillRect(x - 160, -60, 320, 60);
    c.fillStyle = '#7f5539'; c.fillRect(x - 160, -60, 320, 8);
  }
  function desenhaCarrossel(c, t) {
    const X = CARROSSEL.x, h = heroi;
    c.fillStyle = '#fcbf49'; c.beginPath(); c.ellipse(X, -24, CARROSSEL.R + 40, 26, 0, 0, TAU); c.fill();
    c.fillStyle = '#f77f00'; c.fillRect(X - CARROSSEL.R - 40, -24, (CARROSSEL.R + 40) * 2, 20);
    const lista = [];
    for (let k = 0; k < 6; k++) lista.push(Object.assign({ k: k }, cavalo(k)));
    lista.sort(function (a, b) { return a.z - b.z; });
    let poste = false;
    lista.forEach(function (cv) {
      if (!poste && cv.z >= 0) { poste = true; c.fillStyle = '#e9c46a'; c.fillRect(X - 14, -300, 28, 280); }
      desenhaCavalo(c, cv, t);
      if (h.passeio && h.passeio.tipo === 'carrossel' && h.passeio.k === cv.k) desenhaHeroi(c, h, t);
    });
    if (!poste) { c.fillStyle = '#e9c46a'; c.fillRect(X - 14, -300, 28, 280); }
    // o telhado às riscas
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e63946'; c.beginPath(); c.moveTo(X, -380); c.lineTo(X - CARROSSEL.R - 40 + i * (CARROSSEL.R + 40) / 4, -300); c.lineTo(X - CARROSSEL.R - 40 + (i + 1) * (CARROSSEL.R + 40) / 4, -300); c.closePath(); c.fill(); }
    circ(c, X, -384, 10, '#ffd60a');
  }
  function desenhaCavalo(c, cv, t) {
    const s = 0.8 + 0.2 * (cv.z + 1) / 2, d = cv.z >= 0 ? 1 : -1;
    const cores = ['#ffffff', '#ffafcc', '#bde0fe', '#caffbf', '#ffd6a5', '#cdb4db'];
    c.strokeStyle = '#ced4da'; c.lineWidth = 4; c.beginPath(); c.moveTo(cv.x, -300); c.lineTo(cv.x, -24); c.stroke();
    c.save(); c.translate(cv.x, cv.y); c.scale(d * s, s);
    if (cv.z < 0) c.globalAlpha = 0.8;
    c.fillStyle = cores[cv.k];
    c.beginPath(); c.ellipse(0, 0, 44, 20, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(30, -6); c.lineTo(52, -40); c.lineTo(68, -34); c.lineTo(46, 4); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(62, -38, 16, 10, 0.3, 0, TAU); c.fill();
    c.strokeStyle = cores[cv.k]; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-28, 12); c.lineTo(-38, 40); c.moveTo(28, 12); c.lineTo(40, 38); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(-4, -18, 16, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#9d4edd'; c.beginPath(); c.moveTo(44, -46); c.lineTo(34, -20); c.lineTo(40, -18); c.closePath(); c.fill();
    c.fillStyle = '#000'; circ(c, 66, -42, 3, '#000');
    c.globalAlpha = 1;
    c.restore();
  }
  /* o que fica por cima do Aranhão quando ele vai sentado: o carrinho, a cabine ou o carrinho de choque */
  function desenhaFrente(c, t) {
    const h = heroi, p = h.passeio;
    if (!p) return;
    if (p.tipo === 'montanha') {
      if (p.pendurado) {
        const cp = posMR(dv.mr.s);
        c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(h.x + h.dir * 20, h.y - 120); c.lineTo(cp.x, cp.y - 40); c.stroke();
      } else desenhaCarrinhoMR(c, t);
    }
    if (p.tipo === 'roda') desenhaGondola(c, p.k, true);
    if (p.tipo === 'choque') desenhaChoque(c, p.c, t, true);
  }

  /* ---------------- A LUTA ---------------- */
  // pedido do Isaac: "andamos à vontade e depois lutamos". Os vilões estão calmos até começar a luta.
  function lutavel(e) {
    if (e.tipo === 'gigante') return gigAcordou && e.st === 'livre';
    return (e.tipo === 'ladrao' || e.tipo === 'pintor' || e.tipo === 'parafusao') && e.st === 'livre';
  }
  function rivalPerto() {
    const h = heroi;
    if (h.st === 'agua' || h.st === 'passeio' || h.st === 'roda') return null;
    let melhor = null, md = 1e9;
    viloes.forEach(function (e) {
      if (!lutavel(e)) return;
      const alc = e.tipo === 'gigante' ? 480 : 340;
      const dx = Math.abs(e.x - h.x), dy = Math.abs(e.y - h.y);
      if (dx < alc && dy < 760 && dx < md) { md = dx; melhor = e; }
    });
    return melhor;
  }
  const DESAFIOS = {
    ladrao: ['Ei, Aranhão! Anda lutar comigo!', 'Aposto que não me ganhas!', 'Vem cá, Aranhão! Eu sou muito forte!', 'Ah ah! Luta comigo se fores capaz!'],
    pintor: ['Sou o Pintamuros! Anda lutar comigo lá em cima!'],
    gigante: ['Sou o Gigante Betoneira! Anda cá lutar comigo, Aranhão!'],
    parafusao: ['Ah ah! Eu sou o Parafusão e desparafusei a montanha-russa! Luta comigo!']
  };
  function desafia(e) {
    if (e.desafiou || luta || falaT > 0) return;
    e.desafiou = true;
    const l = DESAFIOS[e.tipo];
    let frase = l[Math.floor(Math.random() * l.length)];
    if (!avisoLuta) { avisoLuta = true; frase += ' Carrega nas espadas para lutar!'; }
    diz(frase, true);
    texto('⚔️', e.x, e.y - (e.tipo === 'gigante' ? 400 : 140), '#ffffff', 40);
  }
  function comecaLuta(e) {
    if (luta) return;
    luta = { e: e, t: 0 };
    stats.lutas++;
    if (e.tipo !== 'gigante') {
      e.fzMax = e.tipo === 'pintor' ? 12 : e.tipo === 'parafusao' ? 11 : 10;
      if (e.fz == null || e.fz <= 0) e.fz = e.fzMax;
      e.ataque = null; e.guarda = 0; e.acd = 0.8; e.atordoa = 0; e.combo = 0; e.comboT = 0; e.colImune = 0; e.cansado = false; e.trepa = null;
    } else { e.cd = 1.2; e.lamaCd = 2.5; e.golpe = 0; }
    banner('⚔️ LUTA! ⚔️', 1800);
    sfx('roar');
    if (e.tipo === 'gigante') diz('A luta com o gigante! Cuidado com o braço! Defende com o escudo!', true);
    else diz(stats.lutas === 1 ? 'Luta! Dá socos e pontapés. Quando ele levantar o braço, defende com o escudo!' : 'Luta!', true);
  }
  function acabaLuta(ganhei) {
    const e = luta.e;
    luta = null;
    if (ganhei) {
      banner('🏆 GANHASTE A LUTA! 🏆', 2600);
      estrelas(2); sfx('tada');
      if (e.tipo === 'ladrao') diz('Ganhaste! O ladrão vai para a prisão simpática comer gelados.', true);
    } else {
      if (e.tipo !== 'gigante') { e.fz = e.fzMax; if (e.st === 'tonto' || e.st === 'colado') e.st = 'livre'; e.ataque = null; e.cansado = false; }
      e.desafiou = false;
      diz('A luta acabou. Volta quando quiseres!', true);
    }
  }
  function atualizaLuta(dt) {
    if (!luta) return;
    const e = luta.e, h = heroi;
    luta.t += dt;
    if ((e.tipo === 'ladrao' && (e.st === 'embrulhado' || e.st === 'preso')) || e.st === 'amigo') { acabaLuta(true); return; }
    if (h.st === 'agua' || Math.abs(h.x - e.x) > 900) acabaLuta(false);
  }
  // quando o Aranhão dá um soco, o vilão da luta às vezes defende
  function vilaoDefende(alc) {
    if (!luta) return;
    const e = luta.e, h = heroi;
    if (e.tipo === 'gigante' || e.st !== 'livre' || e.ataque || e.atordoa > 0) return;
    const dx = (e.x - h.x) * h.dir;
    if (dx < -30 || dx > alc || Math.abs(e.y - h.y) > 140) return;
    if (Math.random() < (e.tipo === 'pintor' ? 0.45 : 0.4)) e.guarda = 0.6;
  }
  function pontape() {
    const h = heroi;
    if (h.socoCd > 0 || h.carro) return;
    h.chuteT = 0.3; h.socoCd = 0.5; stats.pontapes++;
    sfx('whoosh');
    let acertou = false;
    viloes.forEach(function (e) {
      if (e.st === 'amigo' || e.st === 'embrulhado' || e.st === 'preso' || e.st === 'dorme') return;
      if (e.tipo === 'robo') return;
      const alc = e.tipo === 'gigante' ? 250 : 180, alt = e.tipo === 'gigante' ? 320 : 130;
      const dx = (e.x - h.x) * h.dir;
      if (dx > -30 && dx < alc && Math.abs(e.y - h.y) < alt) { golpeia(e, 'pontape', h.dir); acertou = true; }
    });
    if (acertou) { texto('PUM!', h.x + h.dir * 100, h.y - 60, '#ffd60a', 42); G.shake = Math.max(G.shake, 0.2); sfx('smash'); }
  }
  /* um golpe no vilão da luta: perde força; com a força a zero fica CANSADO e a teia embrulha-o */
  function golpeLuta(e, como, dir) {
    if (e.st === 'tonto' && e.cansado) { texto('😵 TEIA! 🎯', e.x, e.y - 130, '#ffffff', 24); return; }
    // aos socos seguidos ele aprende a defender (e responde): é preciso misturar com pontapés
    if (como === 'soco') {
      e.combo = (e.comboT > 0 ? e.combo : 0) + 1; e.comboT = 1.2;
      if (e.combo >= 3 && e.st === 'livre') { e.combo = 0; e.guarda = 0.5; e.ataque = { tipo: 'soco', t: 0.3 }; }
    }
    if (e.guarda > 0 && e.st === 'livre') {
      if (como === 'soco') {
        texto('DEFENDEU!', e.x, e.y - 120, '#ffffff', 24); sfx('tampa');
        e.vx = dir * 120;
        return;
      }
      e.guarda = 0;
      texto('PARTIU A DEFESA!', e.x, e.y - 150, '#ffd60a', 24);
    }
    const dano = como === 'carro' ? 3 : como === 'tremor' ? 2 : como === 'pontape' ? 1.5 : 1;
    e.fz = Math.max(0, e.fz - dano);
    sfx('boing');
    if (e.st === 'colado') texto(como === 'pontape' ? 'PUM!' : 'POW!', e.x, e.y - 120, '#ffd60a', 30);
    else {
      e.ataque = null; e.atordoa = como === 'pontape' ? 0.5 : 0.3;
      e.vx = dir * (como === 'pontape' ? 460 : como === 'soco' ? 240 : 320); e.vy = como === 'soco' ? -120 : -320;
      texto(como === 'pontape' ? 'PUM!' : 'UF!', e.x, e.y - 120, '#ffd60a', 30);
    }
    if (e.fz <= 0) {
      e.st = 'tonto'; e.t = 5; e.cansado = true; e.ataque = null; e.guarda = 0;
      texto('CANSADO! 😵', e.x, e.y - 150, '#7CFC00', 30);
      banner('🎯 ESTÁ CANSADO! EMBRULHA-O COM TEIA!', 2400);
      diz('Está cansado! Atira-lhe uma teia, depressa!', true);
    }
  }
  /* o ladrão ou o Pintamuros a lutar: aproxima-se, dá socos e pontapés (avisa antes), defende, atira coisas de longe */
  function atualizaLutador(e, dt, h) {
    if (e.fase != null) e.fase += dt * 10;
    if (e.colImune > 0) e.colImune -= dt;
    if (e.comboT > 0) e.comboT -= dt;
    if (e.vis > 0) e.vis -= dt;
    if (e.st === 'colado') { e.t -= dt; e.vx = 0; moveCorpo(e, dt, true); if (e.t <= 0) { e.st = 'livre'; e.colImune = 1.6; e.acd = 0.3; } return; }
    if (e.st === 'tonto') {
      e.t -= dt; e.vx *= 0.9; moveCorpo(e, dt, true);
      if (e.t <= 0) { e.st = 'livre'; e.cansado = false; e.fz = 2; texto('JÁ DESCANSOU!', e.x, e.y - 130, '#ff4d6d', 24); }
      return;
    }
    if (e.guarda > 0) e.guarda -= dt;
    if (e.acd > 0) e.acd -= dt;
    const dx = h.x - e.x, adx = Math.abs(dx), dy = h.y - e.y;
    if (e.atordoa > 0) { e.atordoa -= dt; e.vx *= Math.pow(0.02, dt); moveCorpo(e, dt, true); limitaLuta(e); return; }
    if (e.ataque) {
      e.ataque.t -= dt; e.vx *= Math.pow(0.01, dt);
      if (e.ataque.t <= 0) {
        const pe = e.ataque.tipo === 'pontape', alc = pe ? 175 : 140;
        e.vis = 0.22; e.visTipo = e.ataque.tipo;
        sfx('whoosh');
        if (adx < alc && Math.abs(dy) < 130 && dx * e.dir > -25) {
          const defendeu = h.defende;
          levaCom(pe ? 'pontape' : 'murro', e.dir);
          if (!defendeu && h.tonto > 0) e.fz = Math.min(e.fzMax, e.fz + 1);
        }
        e.ataque = null; e.acd = e.tipo === 'pintor' ? rnd(0.45, 0.9) : rnd(0.55, 1.1);
      }
      moveCorpo(e, dt, true); limitaLuta(e);
      return;
    }
    e.dir = dx > 0 ? 1 : -1;
    const vel = e.tipo === 'pintor' ? 300 : 260;
    let vAlvo = 0;
    if (dy > 120 && e.roof && e.chao) {
      // o Aranhão está lá em baixo: vai até à beira do telhado e salta
      const b = e.roof, esq = e.x - b.x, dir = b.x + b.w - e.x;
      vAlvo = (adx > 60 ? e.dir : (esq < dir ? -1 : 1)) * vel;
    } else if (adx > 120) vAlvo = e.dir * vel;
    else if (adx < 70) vAlvo = -e.dir * 140;
    // o Aranhão está mais acima: salta para lá
    if (e.chao && dy < -120 && adx < 420) { e.vy = -Math.sqrt(2 * DIF.GRAV * (-dy + 90)); e.vx = clamp(dx * 1.3, -440, 440); }
    if (e.chao) e.vx += clamp(vAlvo - e.vx, -1800 * dt, 1800 * dt);
    if (e.acd <= 0 && e.chao && e.guarda <= 0) {
      if (adx < 190 && Math.abs(dy) < 120) {
        const pe = Math.random() < 0.4;
        e.ataque = { tipo: pe ? 'pontape' : 'soco', t: pe ? 0.6 : 0.45 };
      } else if (adx > 260 && adx < 600) {
        e.acd = rnd(2.0, 2.8);
        const T = 0.8, tx = h.x - e.x, ty = (h.y - 70) - (e.y - 60);
        if (e.tipo === 'pintor') tiros.push({ tipo: 'tinta', x: e.x, y: e.y - 70, vx: tx / T, vy: (ty - 0.5 * 1300 * T * T) / T, g: 1300, age: 0, cor: ['#ff006e', '#8338ec', '#ffbe0b', '#3a86ff'][Math.floor(Math.random() * 4)] });
        else tiros.push({ tipo: e.tipo === 'parafusao' ? 'porca' : 'tomate', x: e.x, y: e.y - 60, vx: tx / T, vy: (ty - 0.5 * 1300 * T * T) / T, g: 1300, age: 0 });
        sfx('pop');
      }
    }
    moveCorpo(e, dt, true);
    limitaLuta(e);
  }
  function limitaLuta(e) {
    if (e.x < Math.max(XMIN + 60, e.z0 - 400)) { e.x = Math.max(XMIN + 60, e.z0 - 400); e.vx = Math.abs(e.vx) * 0.3; }
    if (e.x > e.z1 + 400) { e.x = e.z1 + 400; e.vx = -Math.abs(e.vx) * 0.3; }
  }

  /* ---------------- bolas de teia, tiros dos vilões, carros ---------------- */
  function atualizaBolas(dt) {
    for (let i = bolas.length - 1; i >= 0; i--) {
      const b = bolas[i];
      b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 200 * dt;
      let fim = b.age > DIF.BOLA_T || b.y > 0;
      if (!fim && !b.amigo) fim = bolaNoParque(b);
      if (!fim) {
        for (let j = 0; j < viloes.length; j++) {
          const e = viloes[j];
          if (e.st === 'amigo' || e.st === 'embrulhado' || e.st === 'preso' || e.st === 'dorme') continue;
          if (b.amigo && (e.tipo === 'robo' || e.tipo === 'gigante')) continue;
          let hit;
          if (e.tipo === 'gigante') hit = Math.abs(b.x - e.x) < 110 && b.y > e.y - 320 && b.y < e.y + 10;
          else if (e.tipo === 'robo') hit = dist(b.x, b.y, e.x, e.y) < 52;
          else hit = Math.abs(b.x - e.x) < 42 && b.y > e.y - 95 && b.y < e.y + 10;
          if (hit) { teiaAcerta(e); fim = true; break; }
        }
      }
      if (fim) { if (b.age <= DIF.BOLA_T) fiapos(b.x, b.y, 4); bolas.splice(i, 1); }
    }
  }

  function atualizaTiros(dt) {
    const h = heroi;
    for (let i = tiros.length - 1; i >= 0; i--) {
      const t = tiros[i];
      t.age += dt; t.vy += t.g * dt; t.x += t.vx * dt; t.y += t.vy * dt;
      let fim = t.age > 3 || t.y > 0;
      if (!fim && Math.abs(t.x - h.x) < 45 && t.y > h.y - 125 && t.y < h.y + 5) { levaCom(t.tipo, Math.sign(t.vx)); fim = true; }
      // uma bola de teia apanha o tiro no ar
      if (!fim) for (let j = bolas.length - 1; j >= 0; j--) if (dist(bolas[j].x, bolas[j].y, t.x, t.y) < 30) { fim = true; fiapos(t.x, t.y, 5); bolas.splice(j, 1); break; }
      if (fim) {
        if (t.tipo === 'tomate') poeira(t.x, Math.min(t.y, 0), 4, 'rgba(230,57,70,0.85)');
        else if (t.tipo === 'tinta') poeira(t.x, Math.min(t.y, 0), 5, t.cor);
        else if (t.tipo === 'lama') poeira(t.x, Math.min(t.y, 0), 6, 'rgba(120,90,60,0.9)');
        tiros.splice(i, 1);
      }
    }
  }

  function atualizaCarros(dt) {
    carros.forEach(function (c) {
      if (c.pulo > 0) c.pulo -= dt;
      if (c.estado === 'voa') {
        c.vy += DIF.GRAV * 0.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vx * 0.004 * dt;
        c.x = clamp(c.x, XMIN + 60, MW - 60);
        if (c.y > 0 && c.x < MAR_X0 + 60 && c.x > MAR_X0 - 80) c.x = MAR_X0 + 60;
        viloes.forEach(function (e) {
          if (e.st === 'amigo' || e.st === 'embrulhado' || e.st === 'preso' || e.st === 'dorme' || e.st === 'caido') return;
          const alc = e.tipo === 'gigante' ? 130 : 80, alt = e.tipo === 'gigante' ? 330 : 120;
          if (!c.ja && Math.abs(e.x - c.x) < alc && c.y > e.y - alt && c.y < e.y + 30) { golpeia(e, 'carro', Math.sign(c.vx) || 1); c.ja = true; }
        });
        const chao = c.x >= MAR_X0 ? FUNDO : 0;
        if (c.x >= MAR_X0 && c.y > SUP) { c.vy = Math.min(c.vy, 220); c.vx *= Math.pow(0.2, dt); if (!c.molhado) { c.molhado = true; texto('SPLASH!', c.x, SUP - 40, '#bde0fe', 30); sfx('splash'); } }
        if (c.y >= chao) {
          c.y = chao;
          if (c.vy > 260) { c.vy = -c.vy * 0.3; c.vx *= 0.6; texto('BOING!', c.x, -80, '#ffd60a', 30); sfx('boing'); poeira(c.x, 0, 6); }
          else { c.vy = 0; c.estado = 'desliza'; }
        }
      } else if (c.estado === 'desliza') {
        c.vx *= Math.pow(0.05, dt); c.x += c.vx * dt; c.rot *= Math.pow(0.01, dt);
        if (Math.abs(c.vx) < 20) {
          c.estado = 'parado'; c.rot = 0; c.ja = false;
          if (c.bloqueia) {
            c.bloqueia = false;
            texto('ARRUMADO! ✅', c.x, -120, '#7CFC00', 28);
            sfx('star'); estrelas(1);
            const falta = carros.filter(function (o) { return o.bloqueia; }).length;
            if (falta > 0) diz(falta === 1 ? 'Só falta um carro!' : 'Faltam ' + falta + ' carros!');
          }
        }
      }
    });
    // a ambulância
    if (ambul.estado === 'espera' && !carros.some(function (c) { return c.bloqueia; })) {
      ambul.estado = 'vai'; sfx('sirene');
      diz('A ambulância já pode passar! Obrigado, Aranhão Verde!', true);
    }
    if (ambul.estado === 'vai') { ambul.x += 420 * dt; if (ambul.x > 6300) ambul.estado = 'foi'; }
    ambul.t += dt;
  }

  function chamaPolicia(e) {
    const vw = G.W / camk;
    const esq = e.x - (camx - vw / 2) < (camx + vw / 2) - e.x;
    const x0 = esq ? camx - vw / 2 - 220 : camx + vw / 2 + 220;
    policias.push({ x: x0, dir: esq ? 1 : -1, alvo: e, fase: 'vai', t: 0 });
    sfx('sirene');
  }
  function atualizaPolicias(dt) {
    const vw = G.W / camk;
    for (let i = policias.length - 1; i >= 0; i--) {
      const p = policias[i];
      p.t += dt;
      if (p.fase === 'vai') {
        const dx = p.alvo.x - p.x;
        if (Math.abs(dx) < 30) { p.fase = 'para'; p.t = 0; }
        else { p.dir = Math.sign(dx); p.x += p.dir * 520 * dt; }
      } else if (p.fase === 'para') {
        if (p.t > 0.8) {
          p.alvo.st = 'preso'; prisioneiros++; stats.presos++;
          texto('PARA A PRISÃO SIMPÁTICA! 🍦', p.x, -130, '#8ecae6', 24);
          sfx('algemas');
          p.fase = 'volta'; p.t = 0; p.dir = p.x > camx ? 1 : -1;
        }
      } else {
        p.x += p.dir * 560 * dt;
        if (p.t > 6 || p.x < camx - vw / 2 - 500 || p.x > camx + vw / 2 + 500) policias.splice(i, 1);
      }
    }
  }

  /* ---------------- as missões ---------------- */
  function missao(id) { for (let i = 0; i < missoes.length; i++) if (missoes[i].id === id) return missoes[i]; return null; }
  function feita(m, msg) {
    if (m.feito) return;
    m.feito = true; stats.missoes++;
    estrelas(3); sfx('tada');
    banner('✅ ' + msg, 2800);
    for (let i = 0; i < 30; i++) parts.push({ x: heroi.x + rnd(-200, 200), y: heroi.y - 300 + rnd(-100, 50), vx: rnd(-150, 150), vy: rnd(-200, 50), r: rnd(4, 8), age: 0, life: rnd(1, 1.8), cor: ['#ff006e', '#ffbe0b', '#3a86ff', '#7CFC00', '#fb5607'][i % 5], g: 260, conf: true });
  }
  function atualizaMissoes(dt) {
    const h = heroi;
    const lad = viloes.filter(function (e) { return e.tipo === 'ladrao'; });
    if (!missao('ladroes').feito && lad.every(function (e) { return e.st === 'embrulhado' || e.st === 'preso'; })) {
      feita(missao('ladroes'), 'OS LADRÕES ESTÃO TODOS APANHADOS!');
      diz('Apanhaste os ladrões todos! Vão para a prisão simpática comer gelados.', true);
    }
    // o gatinho
    if (!gato.salvo && !h.gato && dist(h.x, h.y - 60, gato.x, gato.y - 15) < 90) {
      h.gato = true; sfx('giggle'); texto('MIAU! 🐱', gato.x, gato.y - 60, '#ffb703', 30);
      diz('Apanhaste o gatinho! Leva-o à menina lá em baixo.', true);
    }
    if (h.gato && h.y > -5 && Math.abs(h.x - menina.x) < 130) {
      h.gato = false; gato.salvo = true; gato.x = menina.x + 22; gato.y = -40;
      texto('OBRIGADA! 💚', menina.x, -170, '#ff7eb6', 30); sfx('heart'); estrelas(1);
      diz('Obrigada, Aranhão Verde! Salvaste o meu gatinho!', true);
    }
    const robos = viloes.filter(function (e) { return e.tipo === 'robo'; });
    if (!missao('gato').feito && gato.salvo && robos.every(function (e) { return e.st === 'amigo'; })) {
      feita(missao('gato'), 'O GATINHO ESTÁ SALVO E OS ROBÔS SÃO AMIGOS!');
    }
    if (!missao('ambul').feito && ambul.estado !== 'espera') feita(missao('ambul'), 'A AMBULÂNCIA JÁ PASSOU!');
    const pint = viloes.filter(function (e) { return e.tipo === 'pintor'; })[0];
    if (!missao('pintor').feito && pint.st === 'amigo') feita(missao('pintor'), 'O PINTAMUROS É NOSSO AMIGO!');
    const gig = viloes.filter(function (e) { return e.tipo === 'gigante'; })[0];
    const quatro = missoes.filter(function (m) { return m.feito && m.id !== 'gigante'; }).length === 4;
    if (quatro && !gigAcordou) {
      gigAcordou = true; gig.st = 'livre';
      banner('🏗️ O GIGANTE BETONEIRA ACORDOU! 🏗️', 3000);
      diz('O Gigante Betoneira acordou! Está no estaleiro. Vai lá lutar com ele quando quiseres!', true);
      sfx('roar');
    }
    if (!quatro && !avisoDorme && gig.st === 'dorme' && Math.abs(h.x - gig.x) < 400 && falaT <= 0) { avisoDorme = true; diz('Chiu! O gigante está a dormir. Primeiro ajuda a cidade!'); }
    if (!missao('gigante').feito && gig.st === 'amigo') {
      feita(missao('gigante'), 'O GIGANTE É NOSSO AMIGO!');
      ganhou = true; festa = 7; estrelas(10);
      banner('🎉 A CIDADE ESTÁ SALVA! 🎉', 4000);
      sfx('golo');
    }
    if (ganhou && parque < 1) parque = Math.min(1, parque + dt * 0.25);
    if (festa > 0) {
      festa -= dt;
      if (Math.random() < dt * 20) parts.push({ x: camx + rnd(-600, 600), y: camy - G.H / camk * 0.5, vx: rnd(-60, 60), vy: rnd(40, 140), r: rnd(4, 8), age: 0, life: 3, cor: ['#ff006e', '#ffbe0b', '#3a86ff', '#7CFC00', '#fb5607'][Math.floor(Math.random() * 5)], g: 60, conf: true });
    }
  }

  /* o sítio para onde a seta aponta: o objetivo mais perto ainda por fazer */
  function alvoMissao() {
    const h = heroi;
    const lista = [];
    if (!missao('ladroes').feito) viloes.forEach(function (e) { if (e.tipo === 'ladrao' && e.st !== 'embrulhado' && e.st !== 'preso') lista.push({ x: e.x, y: e.y - 50, ic: '🍎', m: 'ladroes' }); });
    if (!missao('gato').feito) {
      if (!gato.salvo) lista.push(h.gato ? { x: menina.x, y: -60, ic: '👧', m: 'gato' } : { x: gato.x, y: gato.y, ic: '🐱', m: 'gato' });
      viloes.forEach(function (e) { if (e.tipo === 'robo' && e.st !== 'amigo' && e.st !== 'embrulhado') lista.push({ x: e.x, y: e.y, ic: '🤖', m: 'gato' }); });
    }
    if (!missao('ambul').feito) carros.forEach(function (c) { if (c.bloqueia) lista.push({ x: c.x, y: -40, ic: '🚗', m: 'ambul' }); });
    if (!missao('pintor').feito) viloes.forEach(function (e) { if (e.tipo === 'pintor') lista.push({ x: e.x, y: e.y - 50, ic: '🎨', m: 'pintor' }); });
    if (gigAcordou && !missao('gigante').feito) viloes.forEach(function (e) { if (e.tipo === 'gigante') lista.push({ x: e.x, y: e.y - 150, ic: '🏗️', m: 'gigante' }); });
    let melhor = null, md = 1e9;
    lista.forEach(function (a) { const d = Math.abs(a.x - h.x) + Math.abs(a.y - h.y) * 0.3; if (d < md) { md = d; melhor = a; } });
    return melhor;
  }
  function progresso(id) {
    if (id === 'ladroes') return viloes.filter(function (e) { return e.tipo === 'ladrao' && (e.st === 'embrulhado' || e.st === 'preso'); }).length + '/4';
    if (id === 'gato') return viloes.filter(function (e) { return e.tipo === 'robo' && e.st === 'amigo'; }).length + '/3 🤖 ' + (gato.salvo ? '✅' : '🐱');
    if (id === 'ambul') return carros.filter(function (c) { return c.ox && !c.bloqueia && [4650, 4980, 5310].indexOf(c.ox) >= 0; }).length + '/3';
    if (id === 'pintor') { const p = viloes.filter(function (e) { return e.tipo === 'pintor'; })[0]; return (p.st === 'amigo' ? 3 : p.fugas) + '/3'; }
    if (id === 'gigante') { const g = viloes.filter(function (e) { return e.tipo === 'gigante'; })[0]; return g.st === 'caido' ? '🕸️ ' + g.embrulhos + '/' + DIF.GIG_EMBRULHOS : '💪 ' + g.forca; }
    return '';
  }

  function atualizaEfeitos(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (!p.onda) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      if (p.age > p.life) parts.splice(i, 1);
    }
    for (let i = textos.length - 1; i >= 0; i--) { textos[i].age += dt; textos[i].y -= 40 * dt; if (textos[i].age > textos[i].life) textos.splice(i, 1); }
    if (parts.length > 400) parts.splice(0, parts.length - 400);
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    const W = G.W, H = G.H, k = camk;
    const vw = W / k, vh = H / k;
    const x0 = camx - vw / 2 - 200, x1 = camx + vw / 2 + 200;
    // o céu
    const g = c.createLinearGradient(0, 0, 0, H);
    if (ganhou) { g.addColorStop(0, '#ffafcc'); g.addColorStop(0.6, '#ffd6a5'); g.addColorStop(1, '#fdffb6'); }
    else { g.addColorStop(0, '#4cc9f0'); g.addColorStop(0.65, '#bde0fe'); g.addColorStop(1, '#e9f5ff'); }
    const RC = G.real && G.real.real && G.cidadeReal; if (!RC) { c.fillStyle = g; c.fillRect(0, 0, W, H); }
    diaR = RC ? RC.dia(ganhou ? 1 : 0) : null;
    if (RC) { G.real.luz = diaR.luz; RC.fundo(c, W, H, { x: camx, y: camy, k: k }, diaR, t); } else
    circ(c, W * 0.82, H * 0.14, Math.min(W, H) * 0.06, 'rgba(255,230,120,0.95)');

    c.save();
    c.translate(W / 2, H / 2); c.scale(k, k); c.translate(-camx, -camy);
    // a cidade lá ao fundo (mexe-se mais devagar)
    c.fillStyle = 'rgba(150,175,210,0.35)';
    if (!RC) skyline.forEach(function (s) {
      const xx = s.x + camx * 0.55 - 2000;
      if (xx + s.w < x0 || xx > x1) return;
      c.fillRect(xx, -s.h - 60 + camy * 0.6, s.w, s.h + 60 - camy * 0.6 + 10);
    });
    if (!RC) nuvens.forEach(function (n) {
      const xx = n.x + tempo * 15;
      if (xx < x0 - 200 || xx > x1 + 200) return;
      if (G.gfx && G.gfx.cloud) G.gfx.cloud(c, xx, n.y, n.s, 0.85);
    });
    // a grua do estaleiro
    if (GRUA.j0 < x1 && GRUA.j1 > x0) desenhaGrua(c, t);
    // os prédios
    predios.forEach(function (b) { if (b.x + b.w > x0 && b.x < x1) desenhaPredio(c, b, t); });
    if (ganhou && 8300 < x1 && 9100 > x0) desenhaParque(c, t);
    // a rua
    const rx1 = Math.min(x1, MAR_X0), ybot = camy + vh * 0.6 + 100;
    if (rx1 > x0 && RC) RC.chao(c, x0, rx1, Math.max(210, ybot), diaR);
    else if (rx1 > x0) {
      c.fillStyle = '#adb5bd'; c.fillRect(x0, 0, rx1 - x0, 34);
      c.fillStyle = '#495057'; c.fillRect(x0, 34, rx1 - x0, 200);
      c.fillStyle = '#8d7b68'; c.fillRect(x0, 234, rx1 - x0, Math.max(0, ybot - 234));
      c.fillStyle = '#f8f9fa';
      for (let xx = Math.floor(x0 / 160) * 160; xx < rx1 - 80; xx += 160) c.fillRect(xx, 120, 80, 10);
      c.fillStyle = '#6c757d'; c.fillRect(x0, 30, rx1 - x0, 6);
    }
    if (x1 > MAR_X0 - 50) desenhaMar(c, t, x0, x1, ybot);
    if (x0 < 300) desenhaParqueDiv(c, t, x0, x1);
    // candeeiros e bancas
    for (let xx = Math.floor(x0 / 520) * 520 + 260; xx < Math.min(x1, MAR_X0 - 60); xx += 520) desenhaCandeeiro(c, xx);
    if (x0 < 2950 && x1 > 1250) desenhaBancas(c, x0, x1);
    // a menina e o gatinho
    desenhaMenina(c, t);
    if (!heroi.gato) desenhaGato(c, gato.x, gato.y, t, false);
    // carros, ambulância, polícia
    carros.forEach(function (cr) { if (cr.x > x0 - 100 && cr.x < x1 + 100 && cr.estado !== 'levantado') desenhaCarro(c, cr.x, cr.y - (cr.pulo > 0 ? Math.sin(cr.pulo / 0.35 * Math.PI) * 30 : 0), cr.cor, 'normal', cr.rot, cr.bloqueia, t); });
    if (ambul.estado !== 'foi' && ambul.x > x0 - 200 && ambul.x < x1 + 200) desenhaCarro(c, ambul.x, 0, '#ffffff', 'ambul', 0, false, t);
    policias.forEach(function (p) { desenhaCarro(c, p.x, 0, '#ffffff', 'policia', 0, false, t, p.dir); });
    // vilões
    viloes.forEach(function (e) { if (e.st !== 'preso' && e.x > x0 - 300 && e.x < x1 + 300) desenhaVilao(c, e, t); });
    // o Aranhão e a teia
    if (!(heroi.passeio && heroi.passeio.tipo === 'carrossel')) desenhaHeroi(c, heroi, t);
    desenhaFrente(c, t);
    if (x1 > MAR_X0) {   // a água por cima de quem está lá dentro
      c.fillStyle = 'rgba(30,110,200,0.22)'; c.fillRect(Math.max(x0, MAR_X0), SUP, x1 - Math.max(x0, MAR_X0), FUNDO - SUP);
      c.fillStyle = 'rgba(255,255,255,0.7)';
      mar.bolhas.forEach(function (b) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); });
    }
    if (x1 > MAR_X0 - 900) desenhaResgate(c, t);
    if (heroi.carro) { const cr = heroi.carro; desenhaCarro(c, cr.x, cr.y, cr.cor, 'normal', Math.sin(t * 3) * 0.05, cr.bloqueia, t); }
    if (heroi.gato) desenhaGato(c, gato.x, gato.y, t, true);
    // bolas de teia e tiros
    bolas.forEach(function (b) { desenhaBolaTeia(c, b.x, b.y, 13, b.age * 9); });
    tiros.forEach(function (tr) { desenhaTiro(c, tr, t); });
    // partículas
    parts.forEach(function (p) {
      const a = 1 - p.age / p.life;
      if (p.onda) { c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.beginPath(); c.ellipse(p.x, p.y, 40 + p.age * 700, 12 + p.age * 120, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; return; }
      c.globalAlpha = Math.max(0, a);
      if (p.conf) { c.fillStyle = p.cor; c.save(); c.translate(p.x, p.y); c.rotate(p.age * 8); c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); }
      else circ(c, p.x, p.y, p.r * (0.6 + a * 0.4), p.cor);
      c.globalAlpha = 1;
    });
    textos.forEach(function (tx) {
      const a = 1 - tx.age / tx.life;
      c.globalAlpha = Math.max(0, a);
      c.font = 'bold ' + tx.tam + 'px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.strokeText(tx.t, tx.x, tx.y);
      c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, tx.y);
      c.globalAlpha = 1;
    });
    c.restore();

    desenhaSeta(c, t);
    desenhaHud(c, t);
    desenhaBotoes(c, t);
    if (heroi.lama > 0 || heroi.pintado > 0) {
      c.fillStyle = heroi.lama > 0 ? 'rgba(120,90,60,0.12)' : 'rgba(255,126,182,0.12)';
      c.fillRect(0, 0, W, H);
    }
  };

  function desenhaPredio(c, b, t) {
    const x = b.x, y = -b.h, w = b.w, h = b.h;
    if (b.tipo === 'contentor') {
      const cores = ['#e63946', '#219ebc', '#ffb703', '#2a9d8f'];
      for (let yy = 0, i = 0; yy < h - 1; yy += 80, i++) {
        c.fillStyle = cores[(i + Math.floor(x)) % 4]; c.fillRect(x, -yy - 80, w, 80);
        c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3;
        for (let xx = x + 15; xx < x + w; xx += 22) { c.beginPath(); c.moveTo(xx, -yy - 76); c.lineTo(xx, -yy - 4); c.stroke(); }
      }
      return;
    }
    const cor = b.tipo === 'prisao' ? '#a8dadc' : b.tipo === 'hospital' ? '#f1faee' : b.cor;
    if (diaR) { const q = b.rb || (b.rb = { x: x, w: w, h: h, cor: cor, i: predios.indexOf(b) }); c.drawImage(G.cidadeReal.predio(q, diaR), x, y, w, h); if (b.tipo !== 'casa') G.cidadeReal.telhado(c, q, diaR); } else {
    c.fillStyle = cor;
    c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + w - 14, y, 14, h);
    // a beira do telhado
    c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x - 6, y - 10, w + 12, 12);
    // janelas
    const cols = Math.max(2, Math.floor((w - 30) / 48)), gap = (w - 30) / cols;
    for (let yy = y + 40; yy < -70; yy += 62) {
      for (let i = 0; i < cols; i++) {
        const wx = x + 15 + i * gap + gap * 0.18, ww = gap * 0.64;
        const acesa = semente(Math.floor(wx), Math.floor(yy)) < 0.25 + b.luz * 0.2;
        c.fillStyle = acesa ? '#ffe66d' : '#457b9d';
        c.fillRect(wx, yy, ww, 36);
        if (b.tipo === 'prisao') {
          c.fillStyle = '#495057';
          for (let gx = wx + 6; gx < wx + ww; gx += 10) c.fillRect(gx, yy, 3, 36);
        }
      }
    }
    // porta
    c.fillStyle = '#6d4c41'; c.fillRect(x + w / 2 - 22, -66, 44, 66);
    // coisas no telhado
    if (b.h > 500 && b.teto === 0) { c.fillStyle = '#6c757d'; c.fillRect(x + w * 0.65, y - 70, 6, 60); circ(c, x + w * 0.65 + 3, y - 74, 6, '#e63946'); }
    else if (b.teto === 1) { c.fillStyle = '#8d6e63'; c.fillRect(x + 20, y - 44, 40, 34); c.fillStyle = '#6d4c41'; c.fillRect(x + 16, y - 50, 48, 8); }
    }
    // letreiros
    c.textAlign = 'center';
    if (b.tipo === 'prisao') {
      c.fillStyle = '#1d3557'; rr(c, x + 20, y + 4, w - 40, 32, 8); c.fill();
      c.fillStyle = '#ffffff'; c.font = 'bold 20px sans-serif'; c.fillText('PRISÃO SIMPÁTICA 🍦', x + w / 2, y + 27);
      // os presos à janela, a comer gelados
      for (let i = 0; i < Math.min(prisioneiros, 6); i++) {
        const px = x + 40 + i * ((w - 80) / 5), py = -150 + (i % 2) * 0;
        circ(c, px, py, 13, '#ffd7ba');
        c.fillStyle = '#000'; c.fillRect(px - 9, py - 4, 18, 5);
        c.font = '18px sans-serif'; c.fillText('🍦', px + 14, py + 10);
      }
    } else if (b.tipo === 'hospital') {
      c.fillStyle = '#e63946'; c.fillRect(x + w / 2 - 30, y + 20, 60, 18); c.fillRect(x + w / 2 - 9, y + 0, 18, 60);
    } else if (b.tipo === 'mercado') {
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e63946'; c.fillRect(x + i * w / 6, -110, w / 6, 26); }
    } else if (b.tipo === 'casa') {
      c.fillStyle = '#9c2a2a'; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + w / 2, y - 80); c.lineTo(x + w + 10, y); c.closePath(); c.fill();
    }
    if (mural === b) {
      for (let i = 0; i < 9; i++) {
        const fx = x + 30 + semente(i, 30) * (w - 60), fy = -60 - semente(i, 31) * (h - 120);
        const cor = ['#ff006e', '#ffbe0b', '#8338ec', '#fb5607'][i % 4];
        for (let p = 0; p < 5; p++) circ(c, fx + Math.cos(p * TAU / 5) * 12, fy + Math.sin(p * TAU / 5) * 12, 9, cor);
        circ(c, fx, fy, 8, '#ffe66d');
      }
    }
  }

  function desenhaMar(c, t, x0, x1, ybot) {
    const sx0 = Math.max(x0, MAR_X0), w = x1 - sx0;
    // a água
    const g = c.createLinearGradient(0, SUP, 0, FUNDO);
    g.addColorStop(0, '#48cae4'); g.addColorStop(0.5, '#0096c7'); g.addColorStop(1, '#023e8a');
    c.fillStyle = g; c.fillRect(sx0, SUP, w, FUNDO - SUP);
    if (G.real && G.real.espelho) G.real.espelho(c, SUP, sx0, x1, SUP + 190, 0.45);
    // raios de sol dentro de água
    c.fillStyle = 'rgba(255,255,255,0.07)';
    for (let xx = Math.floor(sx0 / 300) * 300; xx < x1; xx += 300) { c.beginPath(); c.moveTo(xx + Math.sin(t + xx) * 20, SUP); c.lineTo(xx + 80, SUP); c.lineTo(xx + 220, FUNDO); c.lineTo(xx + 120, FUNDO); c.closePath(); c.fill(); }
    // a areia
    c.fillStyle = '#e9c46a'; c.fillRect(sx0, FUNDO, w, Math.max(0, ybot - FUNDO));
    c.fillStyle = '#d4a373'; for (let xx = Math.floor(sx0 / 90) * 90; xx < x1; xx += 90) circ(c, xx + 30, FUNDO + 18, 6, '#d4a373');
    // o barco afundado e o baú do tesouro
    if (11400 < x1 && 12300 > x0) {
      c.save(); c.translate(11700, FUNDO); c.rotate(-0.12);
      c.fillStyle = '#6d4c41'; c.beginPath(); c.moveTo(-260, -40); c.lineTo(260, -60); c.lineTo(200, 10); c.lineTo(-200, 20); c.closePath(); c.fill();
      c.fillStyle = '#5d4037'; c.fillRect(-20, -300, 16, 250);
      c.fillStyle = 'rgba(240,240,230,0.6)'; c.beginPath(); c.moveTo(-4, -290); c.lineTo(120, -200); c.lineTo(-4, -150); c.closePath(); c.fill();
      c.fillStyle = '#3e2723'; for (let i = -180; i < 200; i += 70) circ(c, i, -30, 10, '#3e2723');
      c.restore();
      const b = mar.bau;
      c.fillStyle = '#8d5524'; rr(c, b.x - 40, b.y - 44, 80, 44, 6); c.fill();
      c.fillStyle = '#ffd60a'; c.fillRect(b.x - 40, b.y - 30, 80, 6); c.fillRect(b.x - 6, b.y - 36, 12, 14);
      if (b.aberto) { c.fillStyle = '#a0522d'; c.save(); c.translate(b.x - 40, b.y - 44); c.rotate(-1.1); rr(c, 0, -22, 80, 22, 6); c.fill(); c.restore(); c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText('💰💎', b.x, b.y - 48); }
      else { c.fillStyle = '#a0522d'; rr(c, b.x - 42, b.y - 64, 84, 24, 8); c.fill(); c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('✨', b.x + 30 * Math.sin(t * 2), b.y - 74); }
    }
    // algas e corais
    mar.algas.forEach(function (a) {
      if (a.x < x0 - 50 || a.x > x1 + 50) return;
      c.strokeStyle = '#2d6a4f'; c.lineWidth = 7; c.beginPath(); c.moveTo(a.x, FUNDO);
      for (let k = 1; k <= 5; k++) c.lineTo(a.x + Math.sin(t * 1.5 + a.f + k * 0.8) * 10 * k / 3, FUNDO - a.h * k / 5);
      c.stroke();
    });
    mar.corais.forEach(function (o) {
      if (o.x < x0 - 50 || o.x > x1 + 50) return;
      c.strokeStyle = o.cor; c.lineWidth = 8; c.lineCap = 'round';
      for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(o.x, FUNDO); c.lineTo(o.x + k * o.r * 0.8, FUNDO - o.r * (1.4 - Math.abs(k) * 0.4)); c.stroke(); }
      c.lineCap = 'butt';
    });
    // as pérolas
    mar.perolas.forEach(function (p) {
      if (p.tida || p.x < x0 - 50 || p.x > x1 + 50) return;
      c.fillStyle = '#f4acb7'; c.beginPath(); c.ellipse(p.x, p.y, 22, 12, 0, Math.PI, TAU); c.fill();
      c.fillStyle = '#ffccd5'; c.beginPath(); c.ellipse(p.x, p.y - 4, 22, 10, -0.5, Math.PI, TAU); c.fill();
      circ(c, p.x, p.y - 4, 8, '#ffffff');
      c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 4 + p.x); circ(c, p.x + 3, p.y - 7, 3, '#ffffff'); c.globalAlpha = 1;
    });
    // o polvo amigo
    const po = mar.polvo;
    if (po.x > x0 - 100 && po.x < x1 + 100) {
      c.save(); c.translate(po.x, po.y - Math.abs(Math.sin(t * 1.5)) * 10);
      c.strokeStyle = '#c77dff'; c.lineWidth = 10; c.lineCap = 'round';
      for (let k = 0; k < 6; k++) { const a0 = -30 + k * 12; c.beginPath(); c.moveTo(a0, -30); c.quadraticCurveTo(a0 + Math.sin(t * 3 + k) * 18, -10, a0 + (k - 2.5) * 10, 0); c.stroke(); }
      c.beginPath(); c.moveTo(30, -40); c.quadraticCurveTo(60, -70 + Math.sin(t * 5) * 15, 70, -100); c.stroke();
      c.lineCap = 'butt';
      c.fillStyle = '#c77dff'; c.beginPath(); c.ellipse(0, -60, 40, 44, 0, 0, TAU); c.fill();
      circ(c, -12, -62, 8, '#fff'); circ(c, 12, -62, 8, '#fff'); circ(c, -11, -61, 4, '#000'); circ(c, 13, -61, 4, '#000');
      c.strokeStyle = '#000'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, -48, 8, 0.2, Math.PI - 0.2); c.stroke();
      c.restore();
    }
    // os peixes
    mar.peixes.forEach(function (p) {
      if (p.x < x0 - 60 || p.x > x1 + 60) return;
      c.save(); c.translate(p.x, p.y); c.scale(p.dir * p.s, p.s);
      c.fillStyle = p.cor[0]; c.beginPath(); c.ellipse(0, 0, 26, 15, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-22, 0); c.lineTo(-40, -13 + Math.sin(p.f) * 4); c.lineTo(-40, 13 + Math.sin(p.f) * 4); c.closePath(); c.fill();
      c.fillStyle = p.cor[1]; c.fillRect(-6, -13, 6, 26);
      circ(c, 14, -4, 4, '#fff'); circ(c, 15, -4, 2, '#000');
      c.restore();
    });
    // o barco à superfície
    const bx = mar.barco.x;
    if (bx > x0 - 200 && bx < x1 + 200) {
      c.save(); c.translate(bx, SUP + Math.sin(t * 1.6) * 6); c.rotate(Math.sin(t * 1.3) * 0.04);
      c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(-130, -40); c.lineTo(130, -40); c.lineTo(100, 20); c.lineTo(-100, 20); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-50, -90, 90, 50); c.fillStyle = '#457b9d'; c.fillRect(-38, -80, 24, 20); c.fillRect(0, -80, 24, 20);
      c.restore();
    }
    // a superfície da água
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 5; c.beginPath();
    for (let xx = sx0; xx <= x1; xx += 30) { const yy = SUP + Math.sin(xx * 0.03 + t * 3) * 5; if (xx === sx0) c.moveTo(xx, yy); else c.lineTo(xx, yy); }
    c.stroke();
    // o cais com a escada
    if (MAR_X0 > x0 - 100 && MAR_X0 < x1 + 100) {
      c.fillStyle = '#6c757d'; c.fillRect(MAR_X0 - 16, 0, 16, ybot);
      c.fillStyle = '#343a40'; c.fillRect(MAR_X0 - 60, -30, 22, 30); circ(c, MAR_X0 - 49, -32, 13, '#343a40');
      c.strokeStyle = '#ffd60a'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(MAR_X0 + 4, -20); c.lineTo(MAR_X0 + 4, SUP + 140); c.moveTo(MAR_X0 + 30, -20); c.lineTo(MAR_X0 + 30, SUP + 140); c.stroke();
      for (let yy = 0; yy < SUP + 140; yy += 30) { c.beginPath(); c.moveTo(MAR_X0 + 4, yy); c.lineTo(MAR_X0 + 30, yy); c.stroke(); }
      c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('🌊 O MAR', MAR_X0 - 110, -200);
    }
  }

  function desenhaGrua(c, t) {
    c.strokeStyle = '#f4a261'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(GRUA.x - 30, 0); c.lineTo(GRUA.x - 30, -GRUA.h); c.moveTo(GRUA.x + 30, 0); c.lineTo(GRUA.x + 30, -GRUA.h); c.stroke();
    c.lineWidth = 4;
    for (let y = 0; y > -GRUA.h; y -= 60) { c.beginPath(); c.moveTo(GRUA.x - 30, y); c.lineTo(GRUA.x + 30, y - 60); c.stroke(); }
    c.fillStyle = '#f4a261'; c.fillRect(GRUA.j0, -GRUA.h - 16, GRUA.j1 - GRUA.j0, 22);
    c.fillStyle = '#e76f51'; c.fillRect(GRUA.x - 40, -GRUA.h + 6, 80, 50);
    c.strokeStyle = '#333'; c.lineWidth = 3; const gx = GRUA.j1 - 80;
    c.beginPath(); c.moveTo(gx, -GRUA.h + 6); c.lineTo(gx, -GRUA.h + 260 + Math.sin(t) * 10); c.stroke();
    c.fillStyle = '#ffb703'; c.fillRect(gx - 40, -GRUA.h + 260 + Math.sin(t) * 10, 80, 20);
  }

  function desenhaParque(c, t) {
    const a = parque, bx = 8350;
    c.save(); c.globalAlpha = a;
    // escorrega
    c.strokeStyle = '#e63946'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx, -170); c.lineTo(bx + 40, -170); c.lineTo(bx + 200, 0); c.stroke();
    // baloiços
    c.strokeStyle = '#3a86ff'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(bx + 300, 0); c.lineTo(bx + 360, -200); c.lineTo(bx + 520, -200); c.lineTo(bx + 580, 0); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#333';
    [400, 480].forEach(function (o, i) {
      const s = Math.sin(t * 2 + i) * 0.4;
      const ex = bx + o + Math.sin(s) * 140, ey = -200 + Math.cos(s) * 140;
      c.beginPath(); c.moveTo(bx + o, -200); c.lineTo(ex, ey); c.stroke();
      c.fillStyle = '#ffbe0b'; c.fillRect(ex - 18, ey, 36, 8);
    });
    c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#2b9348';
    c.fillText('🎉 PARQUE DO GIGANTE 🎉', bx + 290, -240);
    c.restore();
  }

  function desenhaCandeeiro(c, x) {
    if (diaR) { G.cidadeReal.candeeiro(c, x, diaR); return; }
    c.fillStyle = '#343a40'; c.fillRect(x - 4, -170, 8, 170);
    c.fillRect(x - 4, -170, 34, 6);
    circ(c, x + 30, -160, 10, '#ffe66d');
  }
  function desenhaBancas(c, x0, x1) {
    const frutas = ['🍎', '🍌', '🍊', '🍉', '🍇'];
    for (let x = 1400; x < 2900; x += 300) {
      if (x < x0 - 200 || x > x1) continue;
      c.fillStyle = '#8d6e63'; c.fillRect(x, -60, 120, 60);
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#2a9d8f'; c.fillRect(x - 10 + i * 28, -110, 28, 22); }
      c.fillStyle = '#6d4c41'; c.fillRect(x - 6, -110, 6, 110); c.fillRect(x + 120, -110, 6, 110);
      c.font = '20px sans-serif'; c.textAlign = 'center';
      for (let i = 0; i < 3; i++) c.fillText(frutas[(x / 300 + i) % 5 | 0], x + 22 + i * 38, -64);
    }
  }

  const MENINA = { alt: 92, cab: 1.3, forte: 0, pele: '#f0c3a0', cabelo: '#6d4326', corte: 'comprido', camisola: '#ff7eb6', camisolaB: '#d95f97', manga: 'curta', saia: '#ff7eb6', sapato: '#ffffff' };
  function desenhaMenina(c, t) {
    const x = menina.x, y = 0;
    c.save(); c.translate(x, y);
    const salta = gato.salvo ? Math.abs(Math.sin(t * 5)) * 10 : 0;
    c.translate(0, -salta);
    MENINA.humor = gato.salvo ? 'feliz' : 'neutro';
    G.humano(c, { pa: -0.05, da: 0.05, pb: 0.08, db: 0.05, bA: gato.salvo ? -1.1 : 0.7, eA: 0.9, bB: gato.salvo ? 4.2 : 1.7, eB: 0.3, cabeca: gato.salvo ? 0 : 0.18, t: t }, MENINA);
    // o balão
    c.strokeStyle = '#555'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(12, -50); c.lineTo(26, -120); c.stroke();
    circ(c, 26, -135, 16, '#e63946');
    if (!gato.salvo) { c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('😢', 0, -98); }
    c.restore();
  }
  function desenhaGato(c, x, y, t, colo) {
    c.save(); c.translate(x, y);
    const mia = !colo && !gato.salvo && Math.sin(t * 3) > 0.7;
    circ(c, 0, -14, 14, '#f4a261');
    circ(c, 12, -26, 10, '#f4a261');
    c.fillStyle = '#f4a261';
    c.beginPath(); c.moveTo(6, -32); c.lineTo(9, -42); c.lineTo(13, -33); c.fill();
    c.beginPath(); c.moveTo(14, -33); c.lineTo(19, -42); c.lineTo(20, -30); c.fill();
    c.fillStyle = '#000'; c.fillRect(10, -28, 2, 3); c.fillRect(16, -28, 2, 3);
    c.strokeStyle = '#f4a261'; c.lineWidth = 4; c.beginPath(); c.moveTo(-12, -14); c.quadraticCurveTo(-26, -30 + Math.sin(t * 4) * 6, -20, -40); c.stroke();
    if (mia) { c.font = 'bold 18px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('MIAU!', 10, -52); }
    c.restore();
  }

  function desenhaCarro(c, x, y, cor, tipo, rot, bloqueia, t, dir) {
    c.save(); c.translate(x, y - 2); c.rotate(rot || 0);
    if (dir < 0) c.scale(-1, 1);
    const w = tipo === 'ambul' ? 170 : 140, hh = tipo === 'ambul' ? 74 : 44;
    c.fillStyle = cor; rr(c, -w / 2, -hh - 14, w, hh, 12); c.fill();
    if (tipo !== 'ambul') { c.fillStyle = cor; rr(c, -w * 0.3, -hh - 44, w * 0.55, 36, 12); c.fill(); c.fillStyle = '#bde0fe'; rr(c, -w * 0.25, -hh - 38, w * 0.2, 24, 5); c.fill(); rr(c, -w * 0.01, -hh - 38, w * 0.2, 24, 5); c.fill(); }
    else { c.fillStyle = '#bde0fe'; rr(c, w * 0.22, -hh - 6, w * 0.22, 30, 5); c.fill(); }
    if (tipo === 'ambul') { c.fillStyle = '#e63946'; c.fillRect(-30, -hh + 6, 40, 12); c.fillRect(-16, -hh - 8, 12, 40); }
    if (tipo === 'policia') { c.fillStyle = '#1d3557'; c.fillRect(-w / 2, -40, w, 12); c.font = 'bold 13px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('POLÍCIA', 0, -30); }
    if (tipo === 'ambul' || tipo === 'policia') {
      const pisca = Math.floor(t * 6) % 2;
      circ(c, -10, tipo === 'ambul' ? -hh - 20 : -hh - 50, 8, pisca ? '#e63946' : '#3a86ff');
      circ(c, 10, tipo === 'ambul' ? -hh - 20 : -hh - 50, 8, pisca ? '#3a86ff' : '#e63946');
    }
    circ(c, -w * 0.3, -12, 15, '#212529'); circ(c, w * 0.3, -12, 15, '#212529');
    circ(c, -w * 0.3, -12, 6, '#adb5bd'); circ(c, w * 0.3, -12, 6, '#adb5bd');
    c.restore();
    if (bloqueia) { c.font = '30px sans-serif'; c.textAlign = 'center'; c.fillText('⚠️', x, y - 110 - Math.abs(Math.sin(t * 4)) * 8); }
  }

  function estrelasTonto(c, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const a = t * 5 + i * TAU / 3;
      c.font = '18px sans-serif'; c.textAlign = 'center';
      c.fillText('⭐', x + Math.cos(a) * 26, y + Math.sin(a) * 8);
    }
  }
  function desenhaCasulo(c, x, y, w, h, rosto) {
    c.fillStyle = '#f8f9fa'; c.beginPath(); c.ellipse(x, y - h / 2, w / 2, h / 2, 0, 0, TAU); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2;
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x - w / 2, y - h * i / 6); c.quadraticCurveTo(x, y - h * i / 6 + 10, x + w / 2, y - h * i / 6); c.stroke(); }
    if (rosto) { circ(c, x, y - h * 0.8, w * 0.22, rosto); c.fillStyle = '#000'; c.fillRect(x - 6, y - h * 0.82, 3, 3); c.fillRect(x + 3, y - h * 0.82, 3, 3); }
  }
  function desenhaBolaTeia(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.rotate(Math.PI / 4); }
    c.beginPath(); c.arc(0, 0, r * 0.6, 0, TAU); c.stroke();
    c.restore();
  }
  function desenhaTiro(c, tr, t) {
    if (tr.tipo === 'tomate') { circ(c, tr.x, tr.y, 11, '#e63946'); c.fillStyle = '#2b9348'; c.fillRect(tr.x - 3, tr.y - 14, 6, 5); }
    else if (tr.tipo === 'laser') { circ(c, tr.x, tr.y, 9, 'rgba(255,77,109,0.9)'); circ(c, tr.x, tr.y, 4, '#fff'); }
    else if (tr.tipo === 'tinta') { circ(c, tr.x, tr.y, 13, tr.cor); c.strokeStyle = '#333'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tr.x, tr.y + 13); c.lineTo(tr.x, tr.y + 22); c.stroke(); }
    else if (tr.tipo === 'porca') { c.save(); c.translate(tr.x, tr.y); c.rotate(tr.age * 12); c.fillStyle = '#adb5bd'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); } c.closePath(); c.fill(); circ(c, 0, 0, 4, '#495057'); c.restore(); }
    else if (tr.tipo === 'lama') { circ(c, tr.x, tr.y, 20, '#7f5539'); circ(c, tr.x - 6, tr.y - 6, 7, '#9c6644'); }
  }

  /* ---------------- o Aranhão Verde ---------------- */
  const FATO = { alt: 140, forte: 1.35, fato: true, sapato: '#0b3d16', bota: true, luva: '#0f5a22', olhos: '#ffd60a',
    peito: function (c) {
      c.fillStyle = '#10141c'; c.beginPath(); c.ellipse(3, -97, 2.6, 4.6, 0, 0, TAU); c.fill(); circ(c, 3, -103, 2, '#10141c');
      c.strokeStyle = '#10141c'; c.lineWidth = 1.3;
      for (let i = 0; i < 4; i++) { const y = -102 + i * 2.2, k = i < 2 ? -1 : 1; [-1, 1].forEach(function (d) { c.beginPath(); c.moveTo(3, y); c.lineTo(3 + d * 6.5, y + k * 3); c.lineTo(3 + d * 9, y + k * 8); c.stroke(); }); }
      c.fillStyle = '#ff9f1c'; c.fillRect(-14, -81, 14 * 2, 5); c.fillStyle = '#ffd60a'; rr(c, -1, -82, 8, 7, 1.5); c.fill();
    } };
  function desenhaHeroi(c, h, t) {
    // a teia
    if (h.st === 'teia' && h.corda) {
      const hx = h.x + h.dir * 20, hy = h.y - 120;
      c.strokeStyle = '#ffffff'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(h.corda.x, h.corda.y); c.stroke();
      desenhaBolaTeia(c, h.corda.x, h.corda.y, 10, 0);
    }
    c.save(); c.translate(h.x, h.y);
    if (h.rot) c.rotate(h.rot);
    if (h.inv > 0 && h.inv < 1.2 && Math.floor(t * 12) % 2) c.globalAlpha = 0.7;
    c.scale(h.dir, 1);
    const verde = h.pintado > 0 ? '#ff7eb6' : h.lama > 0 ? '#8d6e4a' : '#36c752';
    const escuro = h.pintado > 0 ? '#c9184a' : h.lama > 0 ? '#6b4f33' : '#1f8f39';
    let pa = 0, pb = 0, da = 0, db = 0;
    let bA = 1.3, bB = 1.7;    // ângulo do braço da frente e do de trás (0 = para a frente)
    let incl = 0, eA = 0.35, eB = 0.35;
    if (h.st === 'chao') {
      if (Math.abs(h.vx) > 30) { const q = G.humano.passo(h.passo * 2.2, clamp(Math.abs(h.vx) / 260, 0.3, 1)); pa = q.pa; pb = q.pb; da = q.da; db = q.db; bA = q.bA; bB = q.bB; eA = q.eA; eB = q.eB; incl = q.incl; }
      else { const r = Math.sin(t * 2.5) * 0.04; bA = 1.45 + r; bB = 1.85 - r; pa = -0.1; pb = 0.12; }
      if (h.carga > 0) { pa = pb = -0.75 * h.carga; da = db = 1.5 * h.carga; incl = 0.35 * h.carga; bA = 1.5 + 0.7 * h.carga; bB = 1.8 + 0.7 * h.carga; }
    } else if (h.st === 'ar') { pa = -0.5; pb = 0.4; da = 0.9; db = 0.6; bA = -0.7; bB = 2.4; eB = 0.9; incl = 0.1; }
    else if (h.st === 'parede') { const s = Math.sin(h.passo); pa = -0.6 + s * 0.4; pb = -0.2 - s * 0.4; da = 1.0; db = 1.0; bA = -1.6 + s * 0.5; bB = -1.6 - s * 0.5; }
    else if (h.st === 'teia') {
      const hx = h.x + h.dir * 20, hy = h.y - 120;
      bA = Math.atan2(h.corda.y - hy, (h.corda.x - hx) * h.dir);
      bB = -0.4; pa = 0.5; pb = -0.3; da = 0.7; db = 0.9; incl = clamp(h.vx * h.dir * 0.0004, -0.3, 0.4);
    }
    else if (h.st === 'agua') {
      const s = Math.sin(t * 6), fundo = h.y >= FUNDO - 1;
      if (fundo && Math.abs(h.vx) > 30) { const w = Math.sin(h.passo * 6); pa = w * 0.5; pb = -w * 0.5; da = 0.3; db = 0.3; bA = 1.2 - w * 0.5; bB = 1.2 + w * 0.5; }
      else if (!fundo) { pa = s * 0.4; pb = -s * 0.4; da = 0.5; db = 0.5; bA = -0.5 + s * 0.6; bB = -0.5 - s * 0.6; incl = Math.abs(h.vx) > 60 ? 0.6 : 0.1; }
    }
    else if (h.st === 'roda') { const s = Math.sin(h.passo); pa = -0.6 + s * 0.4; pb = -0.2 - s * 0.4; da = 1.0; db = 1.0; bA = -1.6 + s * 0.5; bB = -1.6 - s * 0.5; }
    else if (h.st === 'passeio') {
      if (h.passeio.pendurado) { bA = -1.75; bB = -1.3; pa = 0.5; pb = -0.4; da = 0.5; db = 0.8; incl = -0.2; }
      else { c.translate(0, 24); pa = -1.35; pb = -1.2; da = 1.35; db = 1.35; bA = 0.55; bB = 0.8; if (h.passeio.tipo === 'montanha' && Math.sin(t * 7) > 0.3) { bA = -1.9; bB = -2.1; } }
    }
    if (h.carro) { bA = -1.57; bB = -1.57; }
    if (h.socoT > 0) bA = -0.05;
    if (h.defende) { bA = -0.9; bB = -0.7; pa = 0.15; pb = -0.15; incl = -0.08; }
    if (h.chuteT > 0) { pa = -1.45; da = 0; pb = 0.25; incl = -0.15; }
    c.rotate(incl);
    if (h.socoT > 0) { eA = 0; bB = 1.4; eB = 1.5; } else if (h.defende) { eA = 0.9; eB = 1; } else if (h.st === 'teia') eA = 0.05;
    // o corpo de pessoa, forte (js/humano.js)
    FATO.camisola = FATO.mascara = verde; FATO.camisolaB = escuro; FATO.calca = h.pintado > 0 ? '#a4133c' : '#17672a'; 
    G.humano(c, { pa: pa, da: da, pb: pb, db: db, bA: bA, eA: eA, bB: bB, eB: eB, estica: h.socoT > 0 ? 1.12 : 1, chao: h.st === 'chao', t: t }, FATO);
    if (h.socoT > 0) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(60, -112 + i * 12); c.lineTo(92, -112 + i * 12); c.stroke(); } }
    c.restore();
    if (h.doce > 0) {   // o algodão doce na mão
      const bx = h.x - h.dir * 34, by = h.y - (h.st === 'passeio' && !h.passeio.pendurado ? 70 : 96);
      c.strokeStyle = '#f1faee'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by + 10); c.lineTo(bx, by + 36); c.stroke();
      circ(c, bx, by, 17, '#ffafcc'); circ(c, bx - 10, by - 6, 11, '#ffc8dd'); circ(c, bx + 9, by - 8, 10, '#ffc8dd');
    }
    if (h.chuteT > 0) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { const xx = h.x + h.dir * 85; c.beginPath(); c.moveTo(xx, h.y - 58 + i * 10); c.lineTo(xx + h.dir * 30, h.y - 58 + i * 10); c.stroke(); } }
    if (h.defende) {
      c.fillStyle = 'rgba(100,180,255,0.25)'; c.strokeStyle = 'rgba(160,215,255,0.9)'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(h.x + h.dir * 10, h.y - 70, 70, 88, 0, 0, TAU); c.fill(); c.stroke();
      c.font = '30px sans-serif'; c.textAlign = 'center'; c.fillText('🛡️', h.x + h.dir * 52, h.y - 80);
    }
    if (h.tonto > 0) estrelasTonto(c, h.x, h.y - 145, t);
  }

  /* ---------------- os vilões ---------------- */
  function desenhaVilao(c, e, t) {
    if (e.tipo === 'ladrao') desenhaLadrao(c, e, t);
    else if (e.tipo === 'robo') desenhaRobo(c, e, t);
    else if (e.tipo === 'pintor') desenhaPintor(c, e, t);
    else if (e.tipo === 'parafusao') desenhaParafusao(c, e, t);
    else desenhaGigante(c, e, t);
    if (e.tipo === 'ladrao' || e.tipo === 'pintor' || e.tipo === 'parafusao') desenhaLutador(c, e, t);
    // ⚔️ por cima de quem quer lutar
    if (!luta && lutavel(e) && rivalPerto() === e) {
      const yy = e.y - (e.tipo === 'gigante' ? 450 : 135) - Math.abs(Math.sin(t * 4)) * 10;
      c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('⚔️', e.x, yy);
    }
  }
  // os golpes, a defesa e a barra da força do vilão que está a lutar
  function desenhaLutador(c, e, t) {
    if (!luta || luta.e !== e || e.st === 'embrulhado' || e.st === 'amigo') return;
    const d = e.dir;
    const gente = e.tipo !== 'parafusao';      // o ladrão e o pintor fazem o golpe com o corpo
    c.lineCap = 'round';
    if (e.ataque) {
      // o aviso: "!" e o braço (ou a perna) para trás
      c.font = 'bold 44px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ff4d6d';
      c.fillText('!', e.x, e.y - 118 - Math.sin(t * 30) * 3);
      c.strokeStyle = '#ffd60a'; c.lineWidth = 8;
      if (gente) { /* já está no corpo */ } else if (e.ataque.tipo === 'pontape') { c.beginPath(); c.moveTo(e.x, e.y - 34); c.lineTo(e.x - d * 30, e.y - 20); c.stroke(); }
      else { c.beginPath(); c.moveTo(e.x + d * 10, e.y - 64); c.lineTo(e.x - d * 26, e.y - 74); c.stroke(); }
    } else if (e.vis > 0) {
      c.strokeStyle = e.tipo === 'pintor' ? '#e0ac69' : '#212529'; c.lineWidth = 9;
      if (gente) { /* já está no corpo */ } else if (e.visTipo === 'pontape') { c.beginPath(); c.moveTo(e.x + d * 4, e.y - 36); c.lineTo(e.x + d * 52, e.y - 44); c.stroke(); circ(c, e.x + d * 56, e.y - 44, 8, '#2b2d42'); }
      else { c.beginPath(); c.moveTo(e.x + d * 12, e.y - 64); c.lineTo(e.x + d * 52, e.y - 66); c.stroke(); circ(c, e.x + d * 55, e.y - 66, 9, '#ffd7ba'); }
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(e.x + d * 66, e.y - 76 + i * 12); c.lineTo(e.x + d * 90, e.y - 76 + i * 12); c.stroke(); }
    }
    if (!gente && e.guarda > 0 && e.st === 'livre') {
      c.strokeStyle = e.tipo === 'pintor' ? '#e0ac69' : '#212529'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(e.x, e.y - 66); c.lineTo(e.x + d * 18, e.y - 86); c.moveTo(e.x - d * 4, e.y - 62); c.lineTo(e.x + d * 20, e.y - 76); c.stroke();
    }
    c.lineCap = 'butt';
    // a barra da força
    const bw = 90, bx = e.x - bw / 2, by = e.y - 150;
    c.fillStyle = 'rgba(0,0,0,0.5)'; rr(c, bx - 3, by - 3, bw + 6, 16, 6); c.fill();
    c.fillStyle = e.cansado ? '#7CFC00' : '#ff9f1c'; rr(c, bx, by, bw * (e.cansado ? 1 : e.fz / e.fzMax), 10, 4); c.fill();
    c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(e.cansado ? '😵' : '💪', bx - 14, by + 10);
  }
  // andar, correr, dar o golpe, defender ou estar tonto: o que o vilão está a fazer, com o corpo todo
  function poseVilao(e, f, t) {
    const q = e.st === 'livre' && Math.abs(e.vx) > 40 ? G.humano.passo(f, 1) : { pa: -0.1, da: 0.1, pb: 0.14, db: 0.08, bA: 1.45 + Math.sin(t * 2.4) * 0.04, eA: 0.4, bB: 1.75, eB: 0.35, incl: 0 };
    q.t = t; q.chao = e.y > -2;
    if (e.st === 'tonto') { q.incl = Math.sin(t * 5) * 0.12; q.cabeca = Math.sin(t * 6) * 0.25; q.bA = 1.7; q.bB = 1.5; }
    else if (e.st === 'livre' && luta && luta.e === e) {
      if (e.ataque) { if (e.ataque.tipo === 'pontape') { q.pa = 0.5; q.da = 1; q.incl = -0.05; } else { q.bA = 2.5; q.eA = 2.1; q.incl = -0.1; } }
      else if (e.vis > 0) { if (e.visTipo === 'pontape') { q.pa = -1.45; q.da = 0; q.pb = 0.2; q.incl = -0.3; } else { q.bA = -0.03; q.eA = 0; q.estica = 1.1; q.incl = 0.14; } }
      else if (e.guarda > 0) { q.bA = 0.9; q.eA = 2; q.bB = 0.8; q.eB = 2; }
      else if (Math.abs(e.vx) <= 40) { q.bA = 1.15; q.eA = 1.7; q.bB = 1.25; q.eB = 1.7; q.pa = -0.3; q.da = 0.35; q.pb = 0.25; q.db = 0.3; }
    }
    return q;
  }
  const LADRAO = { alt: 118, forte: 0.35, pele: '#e8b48c', cabelo: '#3b2618', corte: 'curto', camisola: '#f1f3f5', camisolaB: '#b8bcc4', calca: '#2b2d42', sapato: '#1b1b1f',
    peito: function (c, L) {      // a camisola às riscas
      c.strokeStyle = '#22252b'; c.lineWidth = 4.4; for (let i = 0; i < 4; i++) { const y = -107 + i * 8.4, l = L - 1.6 - i * 1.3; c.beginPath(); c.moveTo(-l, y); c.quadraticCurveTo(2, y + 2.4, l, y); c.stroke(); }
    },
    costas: function (c) { c.fillStyle = '#b98d62'; c.beginPath(); c.ellipse(-19, -97, 12, 15, 0.2, 0, TAU); c.fill(); c.fillStyle = '#8d6742'; c.fillRect(-17, -114, 7, 6); c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('🍎', -20, -92); },
    cabeca: function (c) {        // o gorro e a mascarilha
      c.fillStyle = '#17181d'; c.beginPath(); c.moveTo(-9, -4.4); c.lineTo(9.3, -4.2); c.lineTo(9.4, 1.6); c.quadraticCurveTo(5, 2.8, -0.6, 1.4); c.lineTo(-9, -0.6); c.closePath(); c.fill();
      [[2.8, 2], [7.4, 1.3]].forEach(function (q) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(q[0], -1, q[1], 1.5, 0, 0, TAU); c.fill(); circ(c, q[0] + 0.6, -1, 0.95, '#1b1210'); });
      c.fillStyle = LADRAO.gorro; c.beginPath(); c.moveTo(-10.6, -4.6); c.bezierCurveTo(-11.6, -17.4, 9.6, -18.4, 10, -5.4); c.closePath(); c.fill(); rr(c, -11.4, -7, 22, 4, 2); c.fill();
    } };
  const PINTOR = { alt: 122, forte: 0.3, pele: '#c98f5f', cabelo: '#2a1a10', corte: 'curto', camisola: '#f4f1ea', camisolaB: '#c9c4b8', manga: 'curta', calca: '#3a6fd8', sapato: '#6b4a2f',
    peito: function (c) {         // as jardineiras com pingos de tinta
      c.fillStyle = '#3a6fd8'; rr(c, -9, -101, 20, 25, 3); c.fill(); c.strokeStyle = '#3a6fd8'; c.lineWidth = 3; c.beginPath(); c.moveTo(-7, -100); c.lineTo(-9, -113); c.moveTo(9, -100); c.lineTo(9, -113); c.stroke();
      ['#ff006e', '#ffbe0b', '#7CFC00', '#8338ec'].forEach(function (cor, i) { circ(c, -4 + (i % 2) * 9, -95 + Math.floor(i / 2) * 9 + (i % 2) * 3, 2.1, cor); });
    },
    cabeca: function (c) { c.fillStyle = '#c1272d'; c.beginPath(); c.ellipse(-2, -12.6, 13, 5, -0.18, 0, TAU); c.fill(); circ(c, -1, -17, 1.6, '#c1272d'); },
    mao: function (c) { c.save(); c.rotate(0.1); c.fillStyle = '#adb5bd'; rr(c, 1, -9, 8, 17, 2); c.fill(); c.fillStyle = '#ff006e'; c.fillRect(1, -5, 8, 6); c.fillStyle = '#495057'; c.fillRect(3, -12, 4, 3); c.restore(); } };
  function desenhaLadrao(c, e, t) {
    if (e.st === 'embrulhado') {
      if (e.y < -2) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(e.x, e.y - 80); c.lineTo(e.x, e.y - 400); c.stroke(); }
      desenhaCasulo(c, e.x, e.y, 54, 84, '#ffd7ba'); return;
    }
    c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
    LADRAO.gorro = e.cor; LADRAO.humor = e.st === 'amigo' ? 'feliz' : 'zangado';
    G.humano(c, poseVilao(e, e.fase, t), LADRAO);
    c.restore();
    if (e.st === 'colado') { c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.ellipse(e.x, e.y - 8, 26, 12, 0, 0, TAU); c.fill(); desenhaBolaTeia(c, e.x, e.y - 8, 14, 0); }
    if (e.st === 'tonto') estrelasTonto(c, e.x, e.y - 104, t);
  }
  function desenhaRobo(c, e, t) {
    if (e.st === 'embrulhado') { desenhaCasulo(c, e.x, e.y + 26, 50, 52, null); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(e.x, e.y - 26); c.lineTo(e.x, e.y - 300); c.stroke(); return; }
    const amigo = e.st === 'amigo', s = amigo ? 0.7 : 1;
    c.save(); c.translate(e.x, e.y); c.scale(e.dir * s, s);
    c.fillStyle = 'rgba(220,240,255,0.7)';
    const bate = Math.sin(t * 60) * 6;
    c.beginPath(); c.ellipse(-10, -24, 22, 8 + bate * 0.5, -0.4, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(10, -24, 22, 8 - bate * 0.5, 0.4, 0, TAU); c.fill();
    circ(c, 0, 0, 22, '#6c757d'); circ(c, 0, 0, 17, '#adb5bd');
    c.fillStyle = '#495057'; c.fillRect(-17, 2, 34, 5);
    c.fillStyle = '#6c757d'; c.fillRect(18, -3, 22, 6); circ(c, 42, 0, 5, '#495057');
    circ(c, 8, -6, 7, amigo ? '#7CFC00' : '#ff4d6d'); circ(c, 9, -7, 3, '#fff');
    c.strokeStyle = '#495057'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-8, 20); c.lineTo(-14, 34); c.moveTo(8, 20); c.lineTo(14, 34); c.stroke();
    c.restore();
    if (e.st === 'tonto') estrelasTonto(c, e.x, e.y - 34, t);
  }
  function desenhaPintor(c, e, t) {
    if (e.st === 'embrulhado') { desenhaCasulo(c, e.x, e.y, 56, 90, '#e0ac69'); return; }
    c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
    PINTOR.humor = e.st === 'amigo' ? 'feliz' : 'zangado';
    G.humano(c, poseVilao(e, tempo * 11, t), PINTOR);
    c.restore();
    if (e.st === 'colado') { c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.ellipse(e.x, e.y - 8, 26, 12, 0, 0, TAU); c.fill(); desenhaBolaTeia(c, e.x, e.y - 8, 14, 0); }
    if (e.st === 'tonto') estrelasTonto(c, e.x, e.y - 110, t);
    if (e.st === 'amigo') { c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('💚', e.x, e.y - 118 - Math.abs(Math.sin(t * 3)) * 8); }
  }
  function desenhaGigante(c, e, t) {
    const caido = e.st === 'caido', dorme = e.st === 'dorme', amigo = e.st === 'amigo';
    c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
    if (caido || dorme) c.translate(0, 70);
    // pernas
    c.fillStyle = '#6c757d';
    if (!caido && !dorme) { const s = Math.sin(tempo * 5) * (Math.abs(e.vx) > 5 || e.golpe <= 0 ? 0.15 : 0); c.save(); c.rotate(s); rr(c, -60, -90, 44, 92, 14); c.fill(); c.restore(); c.save(); c.rotate(-s); rr(c, 16, -90, 44, 92, 14); c.fill(); c.restore(); }
    else { rr(c, -80, -36, 160, 36, 14); c.fill(); }
    c.fillStyle = '#343a40'; rr(c, -70, -8, 60, 14, 6); c.fill(); rr(c, 10, -8, 60, 14, 6); c.fill();
    // a barriga de betoneira, sempre a rodar
    c.save(); c.translate(0, -180);
    c.fillStyle = amigo ? '#ffb703' : '#f77f00'; c.beginPath(); c.ellipse(0, 0, 105, 110, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(0, 0, 105, 110, 0, 0, TAU); c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 16;
    const rodar = (tempo * (amigo ? 1 : 2.5)) % 1;
    for (let i = -3; i < 4; i++) { const yy = (i + rodar) * 50; c.beginPath(); c.moveTo(-120, yy - 40); c.lineTo(120, yy + 40); c.stroke(); }
    c.restore();
    c.restore();
    // braços
    c.fillStyle = '#868e96';
    const levanta = e.golpe > 0 ? -2.3 : (e.varreT > 0 ? 0.2 : (amigo ? -2.4 + Math.sin(tempo * 6) * 0.4 : 0.9));
    c.save(); c.translate(80, -230); c.rotate(levanta); rr(c, -10, -22, 140, 44, 20); c.fill(); circ(c, 140, 0, 32, '#868e96'); c.restore();
    c.save(); c.translate(-80, -230); c.rotate(Math.PI - 0.9); rr(c, -10, -22, 120, 44, 20); c.fill(); circ(c, 120, 0, 30, '#868e96'); c.restore();
    // a cabeça com capacete
    circ(c, 10, -305, 42, '#adb5bd');
    c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(10, -315, 46, Math.PI, TAU); c.fill(); c.fillRect(-42, -318, 104, 10);
    c.fillStyle = '#000';
    if (dorme) { c.fillRect(16, -300, 12, 3); c.fillRect(34, -300, 10, 3); }
    else if (caido) { c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('x', 22, -294); c.fillText('x', 40, -294); }
    else { circ(c, 22, -298, 5, '#000'); circ(c, 40, -298, 5, '#000'); if (!amigo) { c.fillRect(12, -312, 16, 4); c.fillRect(34, -312, 14, 4); } }
    c.strokeStyle = '#000'; c.lineWidth = 3; c.beginPath();
    if (amigo) c.arc(30, -284, 10, 0.2, Math.PI - 0.2); else c.arc(30, -276, 9, Math.PI + 0.3, TAU - 0.3);
    c.stroke();
    c.restore();
    if (e.golpe > 0) { c.font = 'bold 50px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ff4d6d'; c.fillText('!', e.x, e.y - 380); }
    if (dorme) { c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Z z z', e.x + 60, e.y - 300 - Math.sin(tempo * 2) * 10); }
    if (caido) {
      estrelasTonto(c, e.x, e.y - 300, t);
      for (let i = 0; i < e.embrulhos; i++) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 6; c.beginPath(); c.ellipse(e.x, e.y - 130 - i * 30, 110, 20, 0, 0, TAU); c.stroke(); }
    }
    if (e.colT > 0) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(e.x, e.y - 8, 90, 18, 0, 0, TAU); c.fill(); }
    // a barra da força
    if (e.st === 'livre' && luta && luta.e === e) {
      const bw = 180, bx = e.x - bw / 2, by = e.y - 420;
      c.fillStyle = 'rgba(0,0,0,0.5)'; rr(c, bx - 4, by - 4, bw + 8, 22, 8); c.fill();
      c.fillStyle = '#ff9f1c'; rr(c, bx, by, bw * e.forca / DIF.GIG_FORCA, 14, 6); c.fill();
      c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('💪', bx - 20, by + 14);
    }
  }

  /* ---------------- o HUD ---------------- */
  function desenhaSeta(c, t) {
    if (luta || heroi.x < 0) return;
    const a = alvoMissao();
    if (!a) return;
    const k = camk, sx = (a.x - camx) * k + G.W / 2, sy = (a.y - camy) * k + G.H / 2;
    const m = 60;
    if (sx > sa.l + m && sx < G.W - sa.r - m && sy > sa.t + 110 && sy < G.H - sa.b - m) {
      // à vista: uma setinha a saltar por cima
      const b = Math.abs(Math.sin(t * 5)) * 10;
      c.font = '30px sans-serif'; c.textAlign = 'center'; c.fillText('⬇️', sx, sy - 70 - b);
      return;
    }
    const cx = G.W / 2, cy = G.H / 2;
    const ang = Math.atan2(sy - cy, sx - cx);
    const ex = clamp(cx + Math.cos(ang) * G.W, sa.l + 44, G.W - sa.r - 44);
    const ey = clamp(cy + Math.sin(ang) * G.H, sa.t + 150, Math.max(sa.t + 150, G.H - sa.b - 200));
    c.save(); c.translate(ex, ey);
    const pul = 1 + Math.sin(t * 6) * 0.08; c.scale(pul, pul);
    circ(c, 0, 0, 30, 'rgba(255,214,10,0.92)');
    c.save(); c.rotate(ang); c.fillStyle = '#d62828'; c.beginPath(); c.moveTo(44, 0); c.lineTo(28, -12); c.lineTo(28, 12); c.closePath(); c.fill(); c.restore();
    c.font = '28px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.ic, 0, 2); c.textBaseline = 'alphabetic';
    c.restore();
  }

  function desenhaHud(c, t) {
    const x0 = sa.l + 10, y0 = sa.t + 10;
    const w = clamp(G.W - sa.l - sa.r - 150, 200, 340);
    c.fillStyle = 'rgba(0,40,10,0.55)'; rr(c, x0, y0, w, 92, 14); c.fill();
    // as 5 missões
    const r = 15;
    missoes.forEach(function (m, i) {
      const mx = x0 + 22 + i * 36, my = y0 + 22;
      const bloqueada = m.id === 'gigante' && !gigAcordou;
      circ(c, mx, my, r, m.feito ? '#2b9348' : bloqueada ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.3)');
      c.font = '17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.globalAlpha = bloqueada ? 0.45 : 1; c.fillText(m.ic, mx, my + 1); c.globalAlpha = 1;
      if (m.feito) { c.font = 'bold 14px sans-serif'; c.fillStyle = '#fff'; c.fillText('✓', mx + 11, my + 11); }
    });
    c.textBaseline = 'alphabetic';
    // o que fazer agora
    const a = alvoMissao();
    c.textAlign = 'left'; c.fillStyle = '#fff';
    c.font = 'bold ' + (w < 260 ? 13 : 15) + 'px sans-serif';
    let txt;
    if (ganhou) txt = '🏆 A CIDADE ESTÁ SALVA!';
    else if (a) { const m = missao(a.m); txt = m.ic + ' ' + m.nome + '  ' + progresso(m.id); }
    else txt = '🕷️ Anda pela cidade!';
    if (heroi.st === 'agua' && !ganhou) txt = (mar.resgate && mar.resgate.fase === 'boia' ? '🛟 Agarra a boia dos amigos!  ' : '🌊 O MAR  ') + '🐚 ' + mar.achadas + '/' + mar.perolas.length + (mar.bau.aberto ? '  💰' : '');
    else if (heroi.x < 0 && !luta) txt = dicaParque();
    else if (luta) { const e = luta.e; txt = '⚔️ LUTA!  ' + (e.tipo === 'gigante' ? (e.st === 'caido' ? '🕸️ ' + e.embrulhos + '/' + DIF.GIG_EMBRULHOS : '💪 ' + e.forca) : e.cansado ? '😵 TEIA! 🎯' : '💪 ' + Math.ceil(e.fz)); }
    else if (rivalPerto()) txt = '⚔️ Carrega nas espadas para lutar!';
    c.fillText(txt, x0 + 10, y0 + 60);
    // a cidade em ponto pequenino
    const mx0 = x0 + 10, mw = w - 20, my = y0 + 74;
    const LW = MW - XMIN, mxx = function (x) { return mx0 + (x - XMIN) / LW * mw; };
    ZONAS.forEach(function (z) { c.fillStyle = z.cor; c.fillRect(mxx(z.x0), my, (z.x1 - z.x0) / LW * mw, 8); });
    if (a && !luta) { c.fillStyle = '#ff4d6d'; c.fillRect(mxx(a.x) - 2, my - 3, 4, 14); }
    circ(c, mxx(heroi.x), my + 4, 6, '#36c752'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(mxx(heroi.x), my + 4, 6, 0, TAU); c.stroke();
  }

  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.92, 0.92);
      if (b.pisca) { c.globalAlpha = 0.3 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.25, '#ffd60a'); c.globalAlpha = 1; }
      if (b.ativo) { c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 16); circ(c, 0, 0, b.r * 1.25, '#7CFC00'); c.globalAlpha = 1; }
      c.globalAlpha = 0.85;
      circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.carga != null) {
        c.strokeStyle = b.carga >= 1 ? '#7CFC00' : '#ffd60a'; c.lineWidth = 8;
        c.beginPath(); c.arc(0, 0, b.r + 7, -Math.PI / 2, -Math.PI / 2 + b.carga * TAU); c.stroke();
      }
      if (b.carga2 != null && b.carga2 < 1) {
        c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, -Math.PI / 2 + b.carga2 * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
      }
      c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.92) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(b.ic, 0, 2);
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      heroi: heroi ? { x: Math.round(heroi.x), y: Math.round(heroi.y), st: heroi.st, vx: Math.round(heroi.vx), vy: Math.round(heroi.vy), roof: heroi.roof ? heroi.roof.tipo : null, carro: !!heroi.carro, gato: heroi.gato, tonto: +heroi.tonto.toFixed(2), carga: +heroi.carga.toFixed(2) } : null,
      missoes: missoes.map(function (m) { return m.id + (m.feito ? ':✓' : ':' + progresso(m.id)); }).join(' '),
      viloes: viloes.map(function (e) { return e.tipo + ':' + e.st + '@' + Math.round(e.x) + ',' + Math.round(e.y); }),
      prisioneiros: prisioneiros, ambul: ambul.estado, gigAcordou: gigAcordou, ganhou: ganhou,
      alvo: alvoMissao(),
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      sa: sa, camk: +camk.toFixed(2),
      stats: stats
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    // carregar num botão: nome = soco, teia, salto, bola
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    // as setas: nome = cima, baixo, esq, dir (on = true/false)
    seta: function (nome, on) { held[nome] = on !== false; if (on !== false) just[nome] = true; },
    setas: function () { SETAS.forEach(function (n) { held[n] = false; }); },
    mar: function () { return { achadas: mar.achadas, bau: mar.bau.aberto, visitou: mar.visitou }; },
    vai: function (x, y) { heroi.x = x; heroi.y = y || 0; heroi.vx = heroi.vy = 0; heroi.st = x >= MAR_X0 ? (heroi.y >= SUP ? 'agua' : 'ar') : ((y || 0) >= 0 ? 'chao' : 'ar'); heroi.roof = null; heroi.corda = null; camx = x; camy = (y || 0) - 200; },
    vilao: function (tipo) { return viloes.filter(function (e) { return e.tipo === tipo; }); },
    embrulha: function (tipo) { viloes.forEach(function (e) { if (e.tipo === tipo && e.st !== 'amigo' && e.st !== 'preso' && e.st !== 'embrulhado') { if (e.tipo === 'gigante') { e.st = 'caido'; e.embrulhos = DIF.GIG_EMBRULHOS - 1; teiaAcerta(e); } else { e.st = 'colado'; teiaAcerta(e); } } }); },
    pintorAmigo: function () { const p = viloes.filter(function (e) { return e.tipo === 'pintor'; })[0]; p.fugas = 2; p.st = 'colado'; teiaAcerta(p); p.t = 0.01; },
    salvaGato: function () { heroi.gato = true; S.api.vai(menina.x, 0); },
    arrumaCarros: function () { carros.forEach(function (c) { if (c.bloqueia) { c.estado = 'desliza'; c.vx = 0; } }); },
    gigante: function () { return viloes.filter(function (e) { return e.tipo === 'gigante'; })[0]; },
    predios: function () { return predios.map(function (b) { return b.tipo + '@' + Math.round(b.x) + ' w' + Math.round(b.w) + ' h' + Math.round(b.h); }); },
    alto: function () { return { x: gato.b.x, w: gato.b.w, h: gato.b.h }; },
    luta: function () { return luta ? { tipo: luta.e.tipo, st: luta.e.st, fz: luta.e.tipo === 'gigante' ? luta.e.forca : luta.e.fz, cansado: !!luta.e.cansado, ataque: luta.e.ataque ? luta.e.ataque.tipo : null } : null; },
    rival: function () { const r = rivalPerto(); return r ? r.tipo : null; },
    parque: function () { return { estragada: dv.mr.estragada, teias: dv.mr.buraco.teias, s: Math.round(dv.mr.s), passeio: heroi.passeio ? heroi.passeio.tipo + (heroi.passeio.pendurado ? '+teia' : '') : null, st: heroi.st, latas: dv.latas.filter(function (l) { return !l.cai; }).length, peluches: heroi.peluches, doce: heroi.doce > 0, brinca: brincadeira() ? brincadeira().tipo : null, roda: rodaPerto() }; },
    posMR: function (s) { return posMR(s); },
    resgate: function () { const r = mar.resgate; return r ? { fase: r.fase, ajud: r.ajud.map(function (a) { return a.tipo; }), robos: r.robos, bx: Math.round(r.bx), by: Math.round(r.by) } : null; },
    amigos: function (tipos) { viloes.forEach(function (e) { if (tipos.indexOf(e.tipo) >= 0) e.st = 'amigo'; }); },
    acordaGigante: function () { missoes.forEach(function (m) { if (m.id !== 'gigante') m.feito = true; }); }
  };

  G.scenes.aranhaverde = S;
})();
