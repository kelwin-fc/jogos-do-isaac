/* Jogo nº 2 dos ROBÔS — O ROBÔ GIGANTE, ditado pelo Isaac (2026-12-14).

   "Preciso de fazer outro jogo do comando, porque só tenho um e precisamos de ter mais. Nós somos
   um robô gigante e disparamos aos robôs de mãos grandes. Mas tem que ser muito divertido. Vai ser
   o nosso jogo dos dois: tu e eu, Isaac."

   Como ficou:
   - Somos um ROBÔ GIGANTE, o mesmo do Comando (robôs nº 1 a 100, guardado em 'isaac-comando-robo').
     Anda pela cidade e pelo deserto e cada passo faz tremer o chão.
   - Os maus são ROBÔS DE MÃOS GRANDES: batem palmas, atiram carros, barris e catos, e agarram o
     nosso robô. Há pequenos, médios e grandes, e de 4 em 4 ondas vem o CHEFE das mãos gigantes.
   - Disparamos ⚡ raio laser, 🫧 míssil de espuma e 👊 punho-foguete. ⬆ é o PISÃO (salto que treme
     tudo). A mira é automática: vai sempre ao robô mau mais perto (ou à coisa que vem pelo ar).
   - Cada vez que acertamos, as mãos dele ENCOLHEM. Quando ficam pequeninas, desmontam-se: o robô
     cai de rabo, sai uma explosão de confettis, e ele fica AMIGO e dança. Ninguém se destrói.
   - "O nosso jogo dos dois": a dois no mesmo ecrã, o Isaac à esquerda e o pai à direita, cada um
     com o seu robô e os seus botões. Sozinho, o segundo robô é um amigo do computador (e o pai
     pode entrar a meio com 🙋).
   - Nunca há game over: ondas cada vez mais difíceis e o contador dos robôs que ficaram amigos. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const GUARDA = 'isaac-comando-robo';        // o robô do Isaac é o mesmo do Comando
  const GUARDA2 = 'isaac-robogigante-2';      // o robô do pai (ou do amigo do computador)

  /* ---------- utilidades ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(l) { return l[Math.floor(Math.random() * l.length)]; }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function semente(n, k) { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  let falaCd = 0;
  function diz(txt, forca) {
    if (!forca && falaCd > 0) return;
    falaCd = 2.6;
    if (G.audio && G.audio.fala) G.audio.fala(txt, false, 0.8);
  }
  function vibra(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibrar */ } }
  function rgb(a) {   // '#rrggbb' ou 'rgb(r,g,b)' -> [r, g, b]
    if (a.charAt(0) === '#') { const n = parseInt(a.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const m = a.match(/\d+/g) || [128, 128, 128];
    return [+m[0], +m[1], +m[2]];
  }
  function mistura(a, b, k) {
    const pa = rgb(a), pb = rgb(b);
    return 'rgb(' + Math.round(pa[0] * (1 - k) + pb[0] * k) + ',' + Math.round(pa[1] * (1 - k) + pb[1] * k) + ',' + Math.round(pa[2] * (1 - k) + pb[2] * k) + ')';
  }

  // a zona segura do ecrã (o entalhe do iPhone)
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

  // o aspeto de cada número vem do Comando (G.roboAspeto); se faltar, faz um igual
  const CORES = ['#9aa5b1', '#e63946', '#2a9d8f', '#ffb703', '#457b9d', '#8338ec', '#fb8500', '#06d6a0', '#ff70a6', '#3a86ff'];
  function aspeto(n) {
    if (G.roboAspeto) return G.roboAspeto(n);
    if (n === 1) return { cor: '#9aa5b1', plast: '#e63946', cabeca: 0, antena: 0, rodas: 0, olhos: '#7CFC00' };
    return {
      cor: CORES[Math.floor(semente(n, 1) * CORES.length)], plast: CORES[Math.floor(semente(n, 2) * CORES.length)],
      cabeca: Math.floor(semente(n, 3) * 3), antena: Math.floor(semente(n, 4) * 3), rodas: semente(n, 5) < 0.5 ? 0 : 1,
      olhos: ['#7CFC00', '#00e5ff', '#ffd60a', '#ff4d6d'][Math.floor(semente(n, 6) * 4)]
    };
  }

  /* ---------- estado ---------- */
  let tempo = 0, fase = 'escolha', modo = 1, onda = 1, amigos = 0, ondaEstado = 'luta', ondaT = 0;
  let cam = 0, cenA = 0, cenB = 0, cenMix = 0, passoCd = 0;
  let nums = [1, 2], jog = [], inimigos = [], fila = [], filaT = 0, tiros = [], feixes = [], coisas = [], parts = [];
  let botoes = [], held = {}, toques = {}, sa = { t: 0, r: 0, b: 0, l: 0 };
  let play = { x: 0, y: 0, w: 100, h: 100 }, U = 4, gy = 100, mundoW = 100, deitado = false, paineis = [];
  let repeteT = 0;

  const MAU = { vem: 1, palmas: 1, atira: 1, vaiAgarrar: 1, agarra: 1 };
  const NOMES = ['ISAAC', 'PAI'];
  const COR_J = ['#3a86ff', '#fb8500'];
  const COR_LASER = ['#00e5ff', '#ffbe0b'];
  const CORPO_MAU = ['#6a4c93', '#5a6b2f', '#2d6a6a', '#7f4f24', '#4a4e69'];
  const LUVAS = ['#ffb703', '#fb8500', '#06d6a0', '#ff70a6', '#8ecae6'];
  const CONF = ['#ff006e', '#ffbe0b', '#3a86ff', '#06d6a0', '#8338ec', '#fb5607', '#ffffff'];
  const COISAS = [['🚗', '🛢️', '📦', '🚌', '🛴'], ['🌵', '🪨', '🍉', '🥥', '🛢️']];

  function novoJogador(i) {
    return { i: i, x: i === 0 ? 0 : 0, y: 0, vy: 0, passo: 0, ultPasso: 0, cdL: 0, cdE: 0, cdP: 0, punhoFora: false,
      tonto: 0, braco: 0, agarrado: null, danca: 0, ia: false, iaT: 1, flash: 0 };
  }

  function guarda() {
    try { localStorage.setItem(GUARDA, String(nums[0])); localStorage.setItem(GUARDA2, String(nums[1])); } catch (e) { /* sem guardar */ }
  }

  /* ---------- começar ---------- */
  S.enter = function () {
    tempo = 0; fase = 'escolha'; held = {}; toques = {}; botoes = [];
    parts = []; tiros = []; feixes = []; coisas = []; inimigos = []; fila = [];
    try {
      nums[0] = clamp(parseInt(localStorage.getItem(GUARDA), 10) || 1, 1, 100);
      nums[1] = clamp(parseInt(localStorage.getItem(GUARDA2), 10) || (nums[0] % 100) + 1, 1, 100);
    } catch (e) { nums = [1, 2]; }
    jog = [novoJogador(0), novoJogador(1)];
    ligaToques();
    if (G.banner) G.banner('🦾 ROBÔ GIGANTE', 2400);
    diz('O robô gigante! Escolhe o teu robô e vamos disparar aos robôs de mãos grandes!', true);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function comeca(m) {
    modo = m; fase = 'jogo';
    guarda();
    onda = 1; amigos = 0; cam = 0; cenA = cenB = 0; cenMix = 0;
    inimigos = []; tiros = []; feixes = []; coisas = []; parts = [];
    jog = [novoJogador(0), novoJogador(1)];
    jog[1].ia = modo === 1;
    held = {};
    layout();   // já com os painéis do jogo, para saber a largura do mundo
    jog[0].x = mundoW * 0.14; jog[1].x = mundoW * 0.3;
    sfx('tada');
    diz(modo === 2 ? 'O Isaac e o pai! Dois robôs gigantes! Disparem!' : 'Robô gigante ligado! O meu amigo robô vem ajudar!', true);
    novaOnda();
  }

  /* ---------- ondas ---------- */
  function cenarioDa(n) { return Math.floor((n - 1) / 2) % 2; }   // 1-2 cidade, 3-4 deserto, 5-6 cidade...
  function novaOnda() {
    ondaEstado = 'luta'; ondaT = 0; fila = []; filaT = 0.8;
    const chefe = onda % 4 === 0;
    const n = chefe ? 1 + Math.floor(onda / 3) : Math.min(2 + onda, 10);
    if (chefe) fila.push({ tipo: 'chefe', d: 1.2 });
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      let tipo = 'peq';
      if (onda >= 2 && r < 0.25 + onda * 0.04) tipo = 'med';
      if (onda >= 3 && r < 0.08 + onda * 0.03) tipo = 'gra';
      fila.push({ tipo: tipo, d: clamp(2.6 - onda * 0.12, 0.9, 2.6) + rnd(0, 1) });
    }
    if (G.banner) G.banner(chefe ? '👐 ONDA ' + onda + ': O CHEFE!' : '🤖 ONDA ' + onda, 2000);
    if (chefe) { diz('Cuidado! Vem aí o chefe das mãos gigantes!', true); sfx('sirene'); }
    else if (onda > 1) diz('Onda ' + onda + '! Lá vêm eles!');
  }
  function criaInimigo(tipo) {
    const T = { peq: [0.75, 2], med: [1, 3], gra: [1.28, 5], chefe: [1.85, 12] }[tipo];
    const chefe = tipo === 'chefe';
    const e = {
      tipo: tipo, s: T[0], hpMax: chefe ? T[1] + onda * 2 : T[1] + Math.floor(onda / 3), estado: 'vem', t: 0,
      x: mundoW + 18 * T[0], y: 0, vy: 0, vel: (chefe ? 9 : 13) + onda * 0.7 + rnd(0, 3),
      paraX: rnd(mundoW * 0.55, mundoW * 0.86), anda: rnd(0, 6), mao: 1, maoAlvo: 1, flash: 0, espuma: 0,
      cor: chefe ? '#3d2c5e' : pick(CORPO_MAU), luva: chefe ? '#ff006e' : pick(LUVAS),
      palmaT: rnd(1.5, 4), jogaT: rnd(2.5, 5), agarraT: rnd(5, 10), obj: null, presa: null, bateu: false,
      rot: 0, sentado: 0, aterrou: 0, fx: -12, fy: -16, bx: 9, by: -14, dedos: 0
    };
    e.hp = e.hpMax;
    if (chefe) e.paraX = mundoW * 0.72;
    e.paraX = Math.max(e.paraX, jog[1].x + 26 + 10 * e.s);
    inimigos.push(e);
    sfx(chefe ? 'roar' : 'bicho');
  }
  function hostis() { return inimigos.filter(function (e) { return MAU[e.estado]; }); }

  /* ---------- geometria (unidades U: x para a direita, y para cima a partir do chão) ---------- */
  function mFator(e) { return e.tipo === 'chefe' ? 1.2 : 1; }
  function maoR(e) { return 8 * e.mao * mFator(e); }
  function maoMundo(e, frente) {
    const lx = frente ? e.fx : e.bx, ly = frente ? e.fy : e.by;
    return { x: e.x + lx * e.s, y: e.y - ly * e.s };
  }
  function ponto(e) {   // para onde se aponta: entre a mão da frente e o corpo
    const m = maoMundo(e, true);
    return { x: (m.x + e.x) / 2, y: (m.y + e.y + 16 * e.s) / 2 };
  }
  function ponta(p) { return { x: p.x + 21, y: p.y + 38 }; }   // a ponta do braço-canhão

  function alvoInim(p) {
    if (p.agarrado && MAU[p.agarrado.estado]) return p.agarrado;
    let melhor = null, md = 1e9;
    hostis().forEach(function (e) {
      if (e.x > mundoW + 4) return;
      const d = Math.abs(e.x - p.x) + (e.x < p.x - 4 ? 60 : 0);
      if (d < md) { md = d; melhor = e; }
    });
    return melhor;
  }
  function alvoCoisa(p) {
    let melhor = null, md = 1e9;
    coisas.forEach(function (k) {
      if (k.caindo || k.vx > 0) return;
      const d = k.x - p.x;
      if (d > 4 && d < 60 && d < md) { md = d; melhor = k; }
    });
    return melhor;
  }

  /* ---------- partículas e textos ---------- */
  function addPart(o) { if (parts.length < 600) parts.push(o); }
  function texto(x, y, txt, cor, tam) { addPart({ tipo: 'txt', x: x, y: y, vx: 0, vy: 14, t: 0, vida: 0.9, txt: txt, cor: cor || '#ffbe0b', s: tam || 1 }); }
  function confettis(x, y, n, forca) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), v = rnd(10, 40) * (forca || 1);
      addPart({ tipo: 'conf', x: x, y: y, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v + 15, t: 0, vida: rnd(1.6, 2.8), cor: pick(CONF), rot: rnd(0, TAU), vr: rnd(-10, 10), s: rnd(0.8, 1.6) });
    }
  }
  function poeira(x, y, n) {
    for (let i = 0; i < n; i++) addPart({ tipo: 'po', x: x + rnd(-6, 6), y: y + rnd(0, 2), vx: rnd(-14, 14), vy: rnd(2, 9), t: 0, vida: rnd(0.5, 0.9), s: rnd(2, 4.5) });
  }
  function bolhas(x, y, n) {
    for (let i = 0; i < n; i++) addPart({ tipo: 'bolha', x: x + rnd(-4, 4), y: y + rnd(-4, 4), vx: rnd(-12, 12), vy: rnd(-4, 16), t: 0, vida: rnd(0.6, 1.2), s: rnd(1, 2.6) });
  }

  /* ---------- acertar, ficar amigo ---------- */
  function dano(e, d, tipo) {
    if (!MAU[e.estado]) return;
    e.hp -= d; e.flash = 0.25;
    e.maoAlvo = 0.32 + 0.68 * Math.max(0, e.hp) / e.hpMax;
    const pt = ponto(e);
    if (tipo === 'laser') { texto(pt.x, pt.y + 6, pick(['BZZT!', 'ZAP!', 'PIU!']), '#00e5ff', 0.8); }
    if (tipo === 'espuma') { texto(pt.x, pt.y + 8, 'SPLOF!', '#ffffff', 1.1); e.espuma = Math.min(6, e.espuma + 2.5); bolhas(pt.x, pt.y, 14); sfx('splash'); }
    if (tipo === 'punho') { texto(pt.x, pt.y + 8, 'POW!', '#ff006e', 1.3); e.x += 3; G.shake = Math.max(G.shake, 0.25); sfx('smash'); }
    if (tipo === 'pisao') { texto(pt.x, pt.y + 10, 'BUM!', '#fb5607', 1.1); }
    if (Math.random() < 0.18) sfx(pick(['quack', 'giggle']));
    if (e.estado === 'agarra' || e.estado === 'vaiAgarrar') solta(e, true);
    if (e.hp <= 0) ficaAmigo(e);
  }
  function solta(e, susto) {
    if (e.presa && e.presa.agarrado === e) { e.presa.agarrado = null; e.presa.vy = 10; }
    e.presa = null;
    e.estado = 'vem'; e.t = 0; e.agarraT = rnd(9, 14);
    if (susto) texto(e.x, e.y + 34 * e.s, 'OPS!', '#ffffff', 0.9);
  }
  function ficaAmigo(e) {
    solta(e, false);
    e.estado = 'cai'; e.t = 0; e.vy = 26; e.aterrou = 0; e.obj = null;
    const f = maoMundo(e, true), b = maoMundo(e, false);
    // as mãos grandes desmontam-se e saltam pelo ar
    [f, b].forEach(function (m, i) {
      addPart({ tipo: 'mao', x: m.x, y: m.y, vx: (i ? 18 : -18) + rnd(-8, 8), vy: rnd(28, 42), t: 0, vida: 2.2, rot: 0, vr: rnd(-8, 8), s: e.s * 0.75 * mFator(e), cor: e.luva });
    });
    for (let i = 0; i < 10; i++) addPart({ tipo: 'peca', x: e.x + rnd(-5, 5), y: e.y + 18 * e.s, vx: rnd(-30, 30), vy: rnd(18, 45), t: 0, vida: rnd(1.2, 2), rot: 0, vr: rnd(-12, 12), s: rnd(1, 2) });
    confettis(e.x, e.y + 20 * e.s, e.tipo === 'chefe' ? 160 : 60, e.tipo === 'chefe' ? 1.6 : 1);
    texto(e.x, e.y + 40 * e.s, 'AMIGO!', '#06d6a0', 1.3);
    sfx('desmonta'); sfx('balao');
    G.shake = Math.max(G.shake, e.tipo === 'chefe' ? 0.8 : 0.3);
    amigos++;
    vibra(30);
    if (e.tipo === 'chefe') diz('Uau! O chefe das mãos gigantes ficou nosso amigo!', true);
    else if (amigos % 4 === 1) diz(pick(['Obrigado! Agora sou teu amigo!', 'As minhas mãos desmontaram! Vamos dançar!', 'Bip bop, amigos para sempre!', 'Desculpa! Já não atiro coisas!']));
  }

  /* ---------- disparar ---------- */
  function dispara(p, tipo) {
    const tp = ponta(p);
    p.braco = 1;
    if (tipo === 'laser') {
      const k = alvoCoisa(p);
      const e = k ? null : alvoInim(p);
      let fim;
      if (k) { fim = { x: k.x, y: k.y }; rebentaCoisa(k); }
      else if (e) { fim = ponto(e); dano(e, 1, 'laser'); }
      else fim = { x: mundoW + 20, y: tp.y + 4 };
      feixes.push({ x0: tp.x, y0: tp.y, x1: fim.x, y1: fim.y, t: 0, cor: COR_LASER[p.i] });
      p.cdL = 0.24; sfx('zap');
      return;
    }
    if (tipo === 'espuma') {
      tiros.push({ tipo: 'espuma', p: p, x: tp.x, y: tp.y, vx: 30, vy: 40, alvo: alvoInim(p), t: 0 });
      p.cdE = 0.65; sfx('whoosh');
      return;
    }
    if (tipo === 'punho' && !p.punhoFora) {
      p.punhoFora = true;
      tiros.push({ tipo: 'punho', p: p, x: tp.x, y: tp.y, vx: 110, vy: 0, alvo: alvoInim(p), t: 0, volta: false });
      sfx('canhao'); G.shake = Math.max(G.shake, 0.12);
    }
  }
  function salta(p) {
    if (p.agarrado) {   // o pisão também serve para fugir da mão
      const e = p.agarrado; solta(e, true); e.x += 8;
      texto(p.x, p.y + 64, 'LARGA!', '#ffffff', 1);
      p.vy = 50; sfx('hop');
      return;
    }
    if (p.y > 0.5) return;
    p.vy = 58; sfx('hop');
  }
  function aterra(p) {
    G.shake = Math.max(G.shake, 0.7); vibra(50);
    sfx('smash'); sfx('kick');
    poeira(p.x - 4, 0, 10); poeira(p.x + 8, 0, 10);
    texto(p.x + 2, 8, 'BUUM!', '#fb5607', 1.2);
    hostis().forEach(function (e) {
      if (Math.abs(e.x - p.x) < 34) { e.vy = 18; dano(e, 1, 'pisao'); }
      else e.vy = 9;   // os outros dão um saltinho de susto
    });
    coisas.forEach(function (k) { if (!k.caindo && Math.abs(k.x - p.x) < 40) rebentaCoisa(k); });
  }
  function rebentaCoisa(k) {
    k.morta = true;
    confettis(k.x, k.y, 24, 0.8);
    texto(k.x, k.y + 6, 'POP!', '#ffffff', 0.9);
    sfx('balao');
  }
  function atira(e) {
    const vivos = jog.filter(function (p) { return p; });
    const p = pick(vivos);
    const m = maoMundo(e, false);
    const T = clamp(1.5 - onda * 0.04, 0.95, 1.5), g = 55;
    const tx = p.x + 2, ty = p.y + 40;
    coisas.push({ x: m.x, y: m.y, vx: (tx - m.x) / T, vy: (ty - m.y) / T + 0.5 * g * T, g: g, rot: 0, vr: rnd(-6, -2), ic: e.obj || '📦', s: e.s, caindo: false });
    e.obj = null;
    sfx('whoosh');
  }
  function bonk(p, k) {
    p.tonto = 1.3; p.flash = 0.3;
    G.shake = Math.max(G.shake, 0.35);
    sfx('boing'); vibra(40);
    texto(p.x + 2, p.y + 66, 'BONK!', '#ffbe0b', 1.1);
    k.caindo = true; k.vx = 16; k.vy = 22;
  }

  /* ---------- toques (multi-toque, um lado para cada jogador) ---------- */
  let cvEl = null;
  function onDown(e) { if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, { x: e.clientX, y: e.clientY }); }
  function onUp(e) { toqueUp(e.pointerId == null ? 1 : e.pointerId); }
  function ligaToques() {
    if (typeof document === 'undefined') return;
    cvEl = document.getElementById('game');
    if (!cvEl) return;
    cvEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function desligaToques() {
    if (!cvEl) return;
    cvEl.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    cvEl = null;
  }
  function botaoEm(p) {
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (b.w ? (p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) : Math.hypot(p.x - b.x, p.y - b.y) <= b.r * 1.18) return b;
    }
    return null;
  }
  function toqueDown(id, p) {
    const b = botaoEm(p);
    if (!b) return;
    const k = b.nome + b.j;
    toques[id] = k; held[k] = true;
    carrega(b.nome, b.j);
  }
  function toqueUp(id) {
    const k = toques[id];
    if (k) held[k] = false;
    delete toques[id];
  }
  function muda(j, d) {
    nums[j] = ((nums[j] - 1 + d + 100) % 100) + 1;
    sfx('pop'); guarda();
  }
  function carrega(nome, j) {
    vibra(15);
    if (fase === 'escolha') {
      if (nome === 'menos') { muda(j, -1); repeteT = 0.45; }
      else if (nome === 'mais') { muda(j, 1); repeteT = 0.45; }
      else if (nome === 'sozinho') comeca(1);
      else if (nome === 'dois') comeca(2);
      return;
    }
    const p = jog[j];
    if (!p) return;
    if (nome === 'entrar') { p.ia = false; modo = 2; sfx('suit'); diz('O pai entrou! Agora somos dois robôs gigantes!', true); return; }
    if (p.ia) return;
    if (nome === 'laser' && p.cdL <= 0) dispara(p, 'laser');
    if (nome === 'espuma' && p.cdE <= 0) dispara(p, 'espuma');
    if (nome === 'punho') dispara(p, 'punho');
    if (nome === 'salto') salta(p);
  }
  function seg(nome, j) {
    const I = G.input;
    if (held[nome + j]) return true;
    if (j !== 0 || !I || !I.isHeld) return false;
    const map = { esq: 'left', dir: 'right', laser: 'fire', espuma: 'horn', punho: 'chama' };
    return !!(map[nome] && I.isHeld(map[nome]));
  }

  /* ---------- arrumar o ecrã ---------- */
  function layout() {
    sa = seguro();
    const W = G.W, H = G.H;
    deitado = W > H * 1.15;
    const L = sa.l + 10, R = W - sa.r - 10, T = sa.t + 8, B = H - sa.b - 10;
    const out = [];
    paineis = [];
    if (fase === 'escolha') {
      const topo = deitado ? T + 54 : T + 112;
      const bh = clamp(Math.min(H * 0.12, 86), 54, 86);
      const by = B - bh;
      const cw = (R - L - 14) / 2, ch = by - 14 - topo;
      [0, 1].forEach(function (j) {
        const cx = L + j * (cw + 14);
        paineis.push({ x: cx, y: topo, w: cw, h: ch, j: j });
        const r = clamp(Math.min(cw * 0.13, ch * 0.11), 20, 34);
        const ny = topo + ch - r - 10;
        out.push({ nome: 'menos', j: j, x: cx + r + 10, y: ny, r: r, ic: '◀', cor: '#ffd166' });
        out.push({ nome: 'mais', j: j, x: cx + cw - r - 10, y: ny, r: r, ic: '▶', cor: '#ffd166' });
      });
      const bw = (R - L - 14) / 2;
      out.push({ nome: 'sozinho', j: 0, x: L, y: by, w: bw, h: bh, txt: '🤖 SOZINHO', sub: 'com um amigo robô', cor: '#3a86ff' });
      out.push({ nome: 'dois', j: 0, x: L + bw + 14, y: by, w: bw, h: bh, txt: '👨‍👦 A DOIS', sub: 'o Isaac e o pai', cor: '#fb8500' });
      botoes = out;
      play = { x: 0, y: 0, w: W, h: H }; U = H / 100; gy = H * 0.9; mundoW = W / U;
      return;
    }
    let pain;
    if (deitado) {
      const r = clamp(Math.min((B - T - 70) / 7, W * 0.045), 22, 42);
      const pw = r * 4.7;
      const p1 = { x: L, y: T + 40, w: pw, h: B - T - 40, j: 0 };
      const p2 = { x: R - pw, y: T + 64, w: pw, h: B - T - 64, j: 1 };
      pain = [p1, p2];
      play = { x: p1.x + pw + 6, y: 0, w: p2.x - p1.x - pw - 12, h: H };
      pain.forEach(function (pn) { pn.r = r; pn.cols = 2; pn.ordem = ['laser', 'espuma', 'punho', 'salto', 'esq', 'dir']; });
    } else {
      const ph = clamp(H * 0.38, 210, 360);
      const top = B - ph;
      const pw = (R - L - 10) / 2;
      const r = clamp(Math.min(pw / 6.8, (ph - 34) / 5), 22, 42);
      pain = [{ x: L, y: top, w: pw, h: ph, j: 0 }, { x: L + pw + 10, y: top, w: pw, h: ph, j: 1 }];
      play = { x: 0, y: 0, w: W, h: top - 8 };
      pain.forEach(function (pn) { pn.r = r; pn.cols = 3; pn.ordem = ['laser', 'espuma', 'punho', 'esq', 'salto', 'dir']; });
    }
    U = play.h / 112;   // o robô gigante ocupa pouco mais de metade da altura
    if (deitado) U = Math.min(U, play.w / 130);
    gy = play.y + play.h - Math.max(8, play.h * 0.08);
    mundoW = play.w / U;
    const IC = { laser: ['⚡', '#00b4d8'], espuma: ['🫧', '#ff70a6'], punho: ['👊', '#e63946'], salto: ['⬆', '#8338ec'], esq: ['◀', '#2a9d8f'], dir: ['▶', '#2a9d8f'] };
    pain.forEach(function (pn) {
      paineis.push(pn);
      const p = jog[pn.j];
      if (p && p.ia) {
        out.push({ nome: 'entrar', j: pn.j, x: pn.x + 10, y: pn.y + pn.h * 0.42, w: pn.w - 20, h: clamp(pn.h * 0.26, 50, 80), txt: '🙋 PAI ENTRA', cor: COR_J[1] });
        return;
      }
      const rows = pn.ordem.length / pn.cols, lab = 30;
      const cw = pn.w / pn.cols, chh = (pn.h - lab) / rows;
      const r = Math.min(pn.r, cw * 0.42, chh * 0.42);
      pn.ordem.forEach(function (nome, k) {
        const col = k % pn.cols, lin = Math.floor(k / pn.cols);
        out.push({ nome: nome, j: pn.j, x: pn.x + cw * (col + 0.5), y: pn.y + lab + chh * (lin + 0.5), r: r, ic: IC[nome][0], cor: IC[nome][1] });
      });
    });
    botoes = out;
  }

  /* ---------- mexer ---------- */
  S.update = function (dt) {
    tempo += dt;
    falaCd = Math.max(0, falaCd - dt);
    if (fase === 'escolha') {
      repeteT -= dt;
      [0, 1].forEach(function (j) {
        if (repeteT <= 0 && (held['menos' + j] || held['mais' + j])) { muda(j, held['mais' + j] ? 1 : -1); repeteT = 0.1; }
      });
      const I = G.input;
      if (I && I.justPressed && I.justPressed('fire')) comeca(1);
      return;
    }
    passoCd = Math.max(0, passoCd - dt);
    // a onda
    ondaT += dt;
    if (ondaEstado === 'luta') {
      if (fila.length) {
        filaT -= dt;
        if (filaT <= 0) { const f = fila.shift(); criaInimigo(f.tipo); filaT = fila.length ? fila[0].d : 0; }
      } else if (!hostis().length) {
        ondaEstado = 'festa'; ondaT = 0;
        sfx('tada'); confettis(mundoW * 0.5, 70, 80, 1.3);
        if (G.banner) G.banner('🎉 ' + amigos + ' AMIGOS!', 2000);
        diz(pick(['Boa! Ficaram todos amigos!', 'Já são ' + amigos + ' robôs amigos!', 'Viva! Vamos dançar!']), true);
        jog.forEach(function (p) { p.danca = 2; });
      }
    } else if (ondaEstado === 'festa') {
      if (ondaT > 2.2) { ondaEstado = 'anda'; ondaT = 0; cenB = cenarioDa(onda + 1); cenMix = 0; }
    } else if (ondaEstado === 'anda') {
      const v = 34;
      cam += v * dt;
      inimigos.forEach(function (e) { e.x -= v * dt; });
      parts.forEach(function (q) { q.x -= v * dt; });
      if (cenA !== cenB) cenMix = Math.min(1, ondaT / 3.2);
      jog.forEach(function (p) { p.passo += dt * 7; });
      if (ondaT > 3.6) { cenA = cenB; cenMix = 0; onda++; novaOnda(); }
    }
    jog.forEach(function (p) { atualizaJogador(p, dt); });
    inimigos.forEach(function (e) { atualizaInimigo(e, dt); });
    inimigos = inimigos.filter(function (e) { return e.x > -40; });
    atualizaTiros(dt);
    atualizaCoisas(dt);
    feixes.forEach(function (f) { f.t += dt; }); feixes = feixes.filter(function (f) { return f.t < 0.14; });
    parts.forEach(function (q) {
      q.t += dt;
      if (q.tipo === 'conf') { q.vy -= 22 * dt; q.vx *= 1 - dt * 1.2; q.x += q.vx * dt + Math.sin(q.t * 6 + q.rot) * dt * 6; q.y += q.vy * dt; q.rot += q.vr * dt; if (q.y < 0) { q.y = 0; q.vy = 0; q.vx = 0; } }
      else if (q.tipo === 'mao' || q.tipo === 'peca') { q.vy -= 70 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; if (q.y < 0) { q.y = 0; q.vy = -q.vy * 0.4; q.vx *= 0.6; q.vr *= 0.6; } }
      else { q.x += q.vx * dt; q.y += q.vy * dt; if (q.tipo === 'po') q.vx *= 1 - dt * 2; }
    });
    parts = parts.filter(function (q) { return q.t < q.vida; });
  };

  function atualizaJogador(p, dt) {
    let esq = false, dir = false;
    if (p.ia) {
      const amigoX = jog[0].x + 16;
      const alvoX = clamp(amigoX, 8, mundoW * 0.45);
      if (p.x < alvoX - 3) dir = true; else if (p.x > alvoX + 3) esq = true;
      p.iaT -= dt;
      if (p.iaT <= 0 && ondaEstado === 'luta') {
        p.iaT = rnd(0.8, 1.5);   // o amigo ajuda, mas quem ganha é o Isaac
        const preso = jog[0].agarrado;
        if (preso && !p.punhoFora) dispara(p, 'punho');
        else if (alvoCoisa(p) && p.cdL <= 0) dispara(p, 'laser');
        else if (alvoInim(p)) {
          const r = Math.random(), e = alvoInim(p);
          if (Math.abs(e.x - p.x) < 30 && p.y < 0.5 && r < 0.12) salta(p);
          else if (r < 0.55 && p.cdL <= 0) dispara(p, 'laser');
          else if (r < 0.8 && p.cdE <= 0) dispara(p, 'espuma');
          else if (!p.punhoFora) dispara(p, 'punho');
        }
      }
    } else {
      esq = seg('esq', p.i); dir = seg('dir', p.i);
      if (p.i === 0 && G.input && G.input.justPressed && (G.input.justPressed('up') || G.input.justPressed('jump'))) salta(p);
      if (seg('laser', p.i) && p.cdL <= 0) dispara(p, 'laser');
      if (seg('espuma', p.i) && p.cdE <= 0) dispara(p, 'espuma');
      if (seg('punho', p.i) && !p.punhoFora) dispara(p, 'punho');
    }
    p.cdL -= dt; p.cdE -= dt;
    p.braco = Math.max(0, p.braco - dt * 6);
    p.tonto = Math.max(0, p.tonto - dt);
    p.flash = Math.max(0, p.flash - dt);
    p.danca = Math.max(0, p.danca - dt);
    if (p.agarrado) {
      if (!MAU[p.agarrado.estado]) p.agarrado = null;
      else { p.y = 9 + Math.sin(tempo * 26) * 1.6; p.vy = 0; return; }
    }
    const andar = ondaEstado !== 'anda' && (esq !== dir);
    if (andar) {
      p.x += (dir ? 1 : -1) * 28 * dt;
      p.passo += dt * 8;
    }
    p.x = clamp(p.x, 7, mundoW * 0.55);
    // passos que fazem tremer o chão
    const n = Math.floor(p.passo / Math.PI);
    if (n !== p.ultPasso) {
      p.ultPasso = n;
      if (p.y < 0.5) {
        G.shake = Math.max(G.shake, 0.12);
        poeira(p.x + (n % 2 ? 6 : -4), 0, 3);
        if (passoCd <= 0) { sfx('kick'); passoCd = 0.22; }
      }
    }
    if (p.y > 0 || p.vy > 0) {
      p.vy -= 130 * dt; p.y += p.vy * dt;
      if (p.y <= 0) { p.y = 0; const forte = p.vy < -40; p.vy = 0; if (forte) aterra(p); }
    }
  }

  function atualizaInimigo(e, dt) {
    e.t += dt;
    e.flash = Math.max(0, e.flash - dt);
    e.espuma = Math.max(0, e.espuma - dt * 0.35);
    e.mao += (e.maoAlvo - e.mao) * Math.min(1, dt * 7);
    if (e.y > 0 || e.vy > 0) { e.vy -= 80 * dt; e.y += e.vy * dt; if (e.y < 0) { e.y = 0; e.vy = 0; } }
    const bob = Math.sin(tempo * 4 + e.anda);
    // mãos no sítio normal (a da frente estica para nós)
    let fx = -12, fy = -16 + bob * 1.5, bx = 9, by = -14 - bob, dedos = 0.2 + 0.2 * Math.sin(tempo * 3 + e.anda);
    if (e.estado === 'vem') {
      const d = e.paraX - e.x;
      if (Math.abs(d) > 1) { e.x += Math.sign(d) * Math.min(Math.abs(d), e.vel * dt * (d > 0 ? 1.6 : 1)); e.anda += dt * 9; }
      else if (ondaEstado === 'luta') {
        e.palmaT -= dt; e.jogaT -= dt; e.agarraT -= dt;
        const livres = jog.filter(function (p) { return !p.agarrado && p.y < 0.5; });
        if (e.jogaT <= 0) { e.estado = 'atira'; e.t = 0; e.obj = pick(COISAS[cenA]); }
        else if (e.agarraT <= 0 && onda >= 2 && livres.length && !inimigos.some(function (o) { return o.estado === 'agarra' || o.estado === 'vaiAgarrar'; })) {
          e.estado = 'vaiAgarrar'; e.t = 0; e.presa = pick(livres);
        } else if (e.palmaT <= 0) { e.estado = 'palmas'; e.t = 0; }
      }
    } else if (e.estado === 'palmas') {
      const o = Math.abs(Math.cos(e.t * 11));
      fx = -10 - 5 * o; bx = -10 + 5 * o; fy = by = -19;
      dedos = 0;
      if (o < 0.2 && !e.bateu) { e.bateu = true; sfx('palma'); texto(e.x - 10 * e.s, e.y + 26 * e.s, 'CLAP!', '#ffffff', 0.7); }
      if (o > 0.6) e.bateu = false;
      if (e.t > 1.1) { e.estado = 'vem'; e.palmaT = rnd(2.5, 6); }
    } else if (e.estado === 'atira') {
      const k = Math.min(1, e.t / 0.7);
      bx = 9 - 6 * k; by = -14 - 22 * k; dedos = 0.8;
      if (e.t >= 0.75) { atira(e); e.estado = 'vem'; e.jogaT = Math.max(1.6, 5.2 - onda * 0.25) + rnd(0, 2.2); }
    } else if (e.estado === 'vaiAgarrar') {
      const p = e.presa;
      if (!p || p.agarrado) { solta(e, false); }
      else {
        const alvo = p.x + 16 + 10 * e.s;
        e.x += Math.sign(alvo - e.x) * Math.min(Math.abs(alvo - e.x), 32 * dt);
        e.anda += dt * 12;
        fx = -16; fy = -20; dedos = 0;
        if (Math.abs(alvo - e.x) < 1.5) {
          e.estado = 'agarra'; e.t = 0; p.agarrado = e;
          texto(p.x, p.y + 70, 'EI! LARGA!', '#ffffff', 1);
          sfx('boing'); vibra(40);
          diz(pick(['Ei! Larga o meu robô!', 'Socorro! Uma mão gigante!', 'Larga-me, mão grande!']));
        }
      }
    } else if (e.estado === 'agarra') {
      const p = e.presa;
      if (p) { fx = (p.x + 6 - e.x) / e.s; fy = -(p.y + 34) / e.s; dedos = 1; }
      if (e.t > 2.6) solta(e, false);
    } else if (e.estado === 'cai') {
      // cai de rabo: vai para trás, bate no chão e fica sentado com estrelinhas
      e.rot = Math.min(0.55, e.rot + dt * 3);
      e.sentado = Math.min(1, e.sentado + dt * 3);
      if (e.y <= 0 && e.vy <= 0 && e.t > 0.2 && e.aterrou < 2) {
        e.aterrou++;
        if (e.aterrou === 1) { e.vy = 12; sfx('rabo'); texto(e.x, e.y + 12, 'BOING!', '#ffbe0b', 1); G.shake = Math.max(G.shake, 0.2); poeira(e.x, 0, 8); }
      }
      if (e.t > 1.7) { e.estado = 'amigo'; e.t = 0; e.maoAlvo = 0.32; }
    } else if (e.estado === 'amigo') {
      e.rot *= 1 - Math.min(1, dt * 5); e.sentado = Math.max(0, e.sentado - dt * 3);
      fx = -8 + Math.sin(tempo * 9) * 2; fy = -30 + Math.cos(tempo * 9) * 2; bx = 8 - Math.sin(tempo * 9) * 2; by = -30 - Math.cos(tempo * 9) * 2;
      if (Math.random() < dt * 3) addPart({ tipo: Math.random() < 0.5 ? 'cor' : 'nota', x: e.x + rnd(-4, 4), y: e.y + 34 * e.s, vx: rnd(-4, 4), vy: 12, t: 0, vida: 1.3, s: 1 });
      if (e.t > 3.2) { e.estado = 'vai'; e.t = 0; }
    } else if (e.estado === 'vai') {
      e.x -= 16 * dt; e.anda += dt * 9;
      fx = -8; fy = -30 + Math.sin(tempo * 10) * 3; bx = 8; by = -18;
    }
    if (e.estado === 'cai') { fx = -12; fy = -14; bx = 8; by = -12; }
    e.fx = fx; e.fy = fy; e.bx = bx; e.by = by; e.dedos = dedos;
  }

  function bateEm(x, y, raio) {
    const hs = hostis();
    for (let i = 0; i < hs.length; i++) {
      const pt = ponto(hs[i]);
      if (Math.hypot(pt.x - x, pt.y - y) < raio + maoR(hs[i]) * hs[i].s * 0.6 + 8 * hs[i].s) return hs[i];
    }
    return null;
  }
  function atualizaTiros(dt) {
    tiros.forEach(function (s) {
      s.t += dt;
      if (s.alvo && !MAU[s.alvo.estado]) s.alvo = s.tipo === 'espuma' ? alvoInim(s.p) : null;
      coisas.forEach(function (k) { if (!k.morta && !k.caindo && Math.hypot(k.x - s.x, k.y - s.y) < 7) rebentaCoisa(k); });
      if (s.tipo === 'espuma') {
        if (s.alvo) {
          const pt = ponto(s.alvo), d = Math.hypot(pt.x - s.x, pt.y - s.y) || 1;
          const k = Math.min(1, dt * 3.5);
          s.vx += (pt.x - s.x) / d * 80 * k - s.vx * k; s.vy += (pt.y - s.y) / d * 80 * k - s.vy * k;
        } else s.vy -= 25 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (Math.random() < 0.6) addPart({ tipo: 'bolha', x: s.x, y: s.y, vx: rnd(-3, 3), vy: rnd(-2, 4), t: 0, vida: 0.5, s: rnd(0.8, 1.6) });
        const e = bateEm(s.x, s.y, 3);
        if (e) {
          dano(e, 2, 'espuma');
          hostis().forEach(function (o) { if (o !== e && Math.abs(o.x - e.x) < 18) dano(o, 1, 'espuma'); });
          s.morto = true;
        }
        if (s.t > 3.5 || s.y < 0 || s.x > mundoW + 30) { if (s.y < 0) bolhas(s.x, 0, 8); s.morto = true; }
      } else {
        const p = s.p;
        if (!s.volta) {
          if (s.alvo) { const pt = ponto(s.alvo), d = Math.hypot(pt.x - s.x, pt.y - s.y) || 1; s.vx = (pt.x - s.x) / d * 115; s.vy = (pt.y - s.y) / d * 115; }
          s.x += s.vx * dt; s.y += s.vy * dt;
          const e = bateEm(s.x, s.y, 4);
          if (e) { dano(e, 3, 'punho'); s.volta = true; }
          if (s.t > 1.1 || s.x > mundoW + 10) s.volta = true;
        } else {
          const tp = ponta(p), d = Math.hypot(tp.x - s.x, tp.y - s.y) || 1;
          const v = Math.min(d, 140 * dt);
          s.vx = (tp.x - s.x) / d; s.vy = (tp.y - s.y) / d;
          s.x += s.vx * v; s.y += s.vy * v;
          if (d < 4) { s.morto = true; p.punhoFora = false; sfx('clic'); }
        }
        if (Math.random() < 0.8) addPart({ tipo: 'fogo', x: s.x - (s.volta ? -3 : 3), y: s.y + rnd(-1, 1), vx: rnd(-6, 6), vy: rnd(-2, 4), t: 0, vida: 0.3, s: rnd(1.2, 2.2) });
      }
    });
    tiros = tiros.filter(function (s) { return !s.morto; });
  }
  function atualizaCoisas(dt) {
    coisas.forEach(function (k) {
      k.vy -= k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.vr * dt;
      if (!k.caindo && !k.morta) {
        jog.forEach(function (p) {
          if (k.caindo) return;
          if (Math.abs(k.x - (p.x + 2)) < 10 && k.y > p.y + 14 && k.y < p.y + 66) bonk(p, k);
        });
      }
      if (k.y < 0 && !k.morta) { k.morta = true; poeira(k.x, 0, 8); sfx('poof'); }
      if (k.x < -20 || k.x > mundoW + 40) k.morta = true;
    });
    coisas = coisas.filter(function (k) { return !k.morta; });
  }

  /* ---------- desenhar ---------- */
  function sx(x) { return play.x + x * U; }
  function sy(y) { return gy - y * U; }

  S.draw = function (c, t) {
    const W = G.W, H = G.H;
    layout();
    // o cenário (a cidade e o deserto misturam-se quando se muda)
    c.save();
    desenhaCenario(c, cenA, 1, t);
    if (cenMix > 0) { c.globalAlpha = cenMix; desenhaCenario(c, cenB, cenMix, t); c.globalAlpha = 1; }
    c.restore();
    if (fase === 'escolha') { desenhaEscolha(c, t); return; }
    c.save();
    // os robôs maus e os amigos
    inimigos.slice().sort(function (a, b) { return b.s - a.s; }).forEach(function (e) { desenhaInimigo(c, e, t); });
    // os nossos robôs gigantes (o do pai atrás)
    [jog[1], jog[0]].forEach(function (p) { desenhaJogador(c, p, t); });
    coisas.forEach(function (k) {
      c.save(); c.translate(sx(k.x), sy(k.y)); c.rotate(k.rot);
      c.font = Math.round(11 * U * Math.max(0.8, k.s)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(k.ic, 0, 0); c.restore();
    });
    feixes.forEach(function (f) {
      const a = 1 - f.t / 0.14;
      c.save(); c.lineCap = 'round';
      c.strokeStyle = f.cor; c.globalAlpha = 0.5 * a; c.lineWidth = 3.4 * U;
      c.beginPath(); c.moveTo(sx(f.x0), sy(f.y0)); c.lineTo(sx(f.x1), sy(f.y1)); c.stroke();
      c.strokeStyle = '#fff'; c.globalAlpha = a; c.lineWidth = 1.2 * U; c.stroke();
      c.restore();
      circ(c, sx(f.x1), sy(f.y1), 3 * U * a, 'rgba(255,255,255,' + a + ')');
    });
    tiros.forEach(function (s) { desenhaTiro(c, s, t); });
    desenhaParts(c, t);
    c.restore();
    desenhaHUD(c);
    paineis.forEach(function (pn) { desenhaPainel(c, pn); });
    botoes.forEach(function (b) { desenhaBotao(c, b, t); });
  };

  function desenhaCenario(c, cen, a, t) {
    const W = G.W, H = G.H, g0 = gy;
    if (cen === 0 && a === 1 && G.cidadeReal && G.cidadeReal.rua(c, W, H, g0, cam * U * 1.6, 0.62, G.cidadeReal.dia(0), t)) return;
    const ceu = c.createLinearGradient(0, 0, 0, g0);
    if (cen === 0) { ceu.addColorStop(0, '#4cc9f0'); ceu.addColorStop(1, '#caf0f8'); }
    else { ceu.addColorStop(0, '#ff9e00'); ceu.addColorStop(1, '#ffe8a3'); }
    c.fillStyle = ceu; c.fillRect(0, 0, W, g0);
    circ(c, W * 0.8, g0 * 0.2, Math.min(W, H) * 0.06, cen === 0 ? '#fff3b0' : '#fff7d6');
    if (cen === 0) {
      // nuvens
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 4; i++) {
        const x = ((i * 300 - cam * U * 0.1 + t * 8) % (W + 300) + W + 300) % (W + 300) - 150, y = g0 * (0.12 + (i % 2) * 0.12);
        c.beginPath(); c.arc(x, y, 22, 0, TAU); c.arc(x + 24, y - 10, 26, 0, TAU); c.arc(x + 50, y, 20, 0, TAU); c.fill();
      }
      // prédios ao longe e perto
      [[0.2, 0.55, '#8ecae6', 70], [0.5, 0.38, '#577590', 95]].forEach(function (L) {
        const bw = L[3], off = cam * U * L[0];
        const i0 = Math.floor(off / bw) - 1;
        for (let i = i0; i < i0 + W / bw + 3; i++) {
          const x = i * bw - off, h = g0 * L[1] * (0.45 + semente(i, L[0] * 10) * 0.55);
          c.fillStyle = L[2]; c.fillRect(x + 4, g0 - h, bw - 8, h);
          c.fillStyle = L[0] > 0.3 ? 'rgba(255,230,120,0.75)' : 'rgba(255,255,255,0.35)';
          for (let wy = g0 - h + 10; wy < g0 - 14; wy += 18) for (let wx = x + 12; wx < x + bw - 16; wx += 16) c.fillRect(wx, wy, 7, 9);
        }
      });
      // estrada
      c.fillStyle = '#6c757d'; c.fillRect(0, g0, W, H - g0);
      c.fillStyle = '#adb5bd'; c.fillRect(0, g0, W, 6);
      c.fillStyle = '#ffd60a';
      const off = (cam * U) % 80;
      for (let x = -off; x < W; x += 80) c.fillRect(x, g0 + 18, 40, 5);
    } else {
      // dunas e catos
      [[0.15, '#f4a261', 0.6], [0.4, '#e9c46a', 0.4]].forEach(function (L, k) {
        c.fillStyle = L[1]; c.beginPath(); c.moveTo(0, g0);
        for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, g0 - g0 * 0.18 * L[2] * (1.4 + Math.sin((x + cam * U * L[0]) * 0.006 + k * 2)));
        c.lineTo(W, g0); c.fill();
      });
      const off = cam * U * 0.6, bw = 230;
      for (let i = Math.floor(off / bw) - 1; i < Math.floor(off / bw) + W / bw + 2; i++) {
        if (semente(i, 9) < 0.35) continue;
        const x = i * bw - off + semente(i, 3) * 120, h = 40 + semente(i, 4) * 50;
        c.fillStyle = '#2a9d8f';
        rr(c, x - 8, g0 - h, 16, h, 8); c.fill();
        rr(c, x - 24, g0 - h * 0.7, 10, h * 0.35, 5); c.fill(); rr(c, x - 24, g0 - h * 0.45, 20, 9, 4); c.fill();
        rr(c, x + 14, g0 - h * 0.85, 10, h * 0.35, 5); c.fill(); rr(c, x + 4, g0 - h * 0.55, 20, 9, 4); c.fill();
      }
      c.fillStyle = '#e9b872'; c.fillRect(0, g0, W, H - g0);
      c.fillStyle = 'rgba(160,110,60,0.35)';
      const o2 = (cam * U) % 60;
      for (let x = -o2; x < W; x += 60) { c.beginPath(); c.ellipse(x + 20, g0 + 22, 6, 3, 0, 0, TAU); c.fill(); }
    }
  }

  function desenhaGigante(c, x, y, k, A, num, st, t) {
    c.save();
    c.translate(x, y); c.scale(k, k);
    if (st.danca > 0) { c.translate(0, -Math.abs(Math.sin(t * 9)) * 3); c.rotate(Math.sin(t * 9) * 0.08); }
    if (st.agarrado) c.rotate(Math.sin(t * 26) * 0.08);
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(0, 0, 15, 2.4, 0, 0, TAU); c.fill();
    const metal = function (x0, w) { const g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, A.cor); g.addColorStop(0.45, '#ffffff'); g.addColorStop(1, A.cor); return g; };
    const escuro = mistura(A.cor, '#000000', 0.35);
    // pernas (com rodas nas botas ou lagartas)
    [[-1, escuro], [1, null]].forEach(function (L) {
      const a = Math.sin(st.passo) * 0.42 * L[0];
      c.save(); c.translate(L[0] * 3, -22); c.rotate(a);
      c.fillStyle = L[1] || metal(-4, 8); rr(c, -4, 0, 8, 17.5, 3); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 0.5; c.stroke();
      circ(c, 0, 8.5, 2.2, A.plast);
      if (A.rodas === 0) {
        c.fillStyle = A.plast; rr(c, -5, 17, 12, 5, 2); c.fill();
        circ(c, -2.5, 21, 2.3, '#2b2d42'); circ(c, -2.5, 21, 0.9, '#adb5bd');
      } else {
        c.fillStyle = '#2b2d42'; rr(c, -6, 17, 14, 5, 2.4); c.fill();
        c.strokeStyle = '#8d99ae'; c.lineWidth = 0.6;
        for (let i = 0; i < 5; i++) { const xx = -5 + ((i * 2.8 + st.passo * 2) % 13); c.beginPath(); c.moveTo(xx, 17.4); c.lineTo(xx, 21.6); c.stroke(); }
      }
      c.restore();
    });
    // braço de trás
    c.save(); c.translate(-5, -41); c.rotate(-0.2 - Math.sin(st.passo) * 0.3);
    c.fillStyle = escuro; rr(c, -2.6, 0, 5.2, 15, 2.6); c.fill(); circ(c, 0, 16, 3.2, A.plast);
    c.restore();
    // corpo
    c.fillStyle = metal(-11, 22); rr(c, -11, -46, 22, 25, 5); c.fill();
    c.strokeStyle = '#495057'; c.lineWidth = 0.7; c.stroke();
    c.fillStyle = A.plast; rr(c, -7, -42, 14, 11, 2.5); c.fill();
    c.fillStyle = '#1d3557'; c.font = 'bold ' + (num > 9 ? 6.5 : 8) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(num), 0, -36.3);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-11, -27, 22, 2);
    [[-8.5, -44], [8.5, -44], [-8.5, -24], [8.5, -24]].forEach(function (b) { circ(c, b[0], b[1], 0.9, '#495057'); });
    // luzinhas no peito
    for (let i = 0; i < 3; i++) circ(c, -4 + i * 4, -29, 1, Math.sin(t * 5 + i * 2) > 0 ? A.olhos : 'rgba(0,0,0,0.3)');
    // pescoço e cabeça
    c.fillStyle = escuro; c.fillRect(-3, -50, 6, 5);
    c.fillStyle = A.plast;
    if (A.cabeca === 0) { rr(c, -8, -61, 16, 12.5, 3); c.fill(); }
    else if (A.cabeca === 1) { c.beginPath(); c.arc(0, -55, 7.8, 0, TAU); c.fill(); }
    else { c.beginPath(); c.ellipse(0, -54, 9, 6.6, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-2.5, -57, 3.4, 1.8, 0, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.6; c.stroke();
    // visor com os olhos a olhar para a frente
    c.fillStyle = '#0b1a2e'; rr(c, -2, -58.5, 10, 5.4, 2.4); c.fill();
    if (st.tonto > 0) {
      c.strokeStyle = A.olhos; c.lineWidth = 0.7;
      [1, 5.2].forEach(function (ex) { c.beginPath(); for (let a = 0; a < 9; a += 0.5) { const r = a * 0.2; c.lineTo(ex + Math.cos(a + t * 12) * r, -55.8 + Math.sin(a + t * 12) * r); } c.stroke(); });
    } else {
      const pisca = (t % 3.2) < 0.12 ? 0.3 : 1;
      c.fillStyle = A.olhos;
      c.beginPath(); c.ellipse(1, -55.8, 1.6, 1.6 * pisca, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(5.2, -55.8, 1.6, 1.6 * pisca, 0, 0, TAU); c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 0; i < 3; i++) c.fillRect(0.5 + i * 2, -51.8, 1.1, 1.6);
    // antena
    c.strokeStyle = '#495057'; c.lineWidth = 0.8;
    const pisc = Math.sin(t * 6) > 0 ? '#ffd60a' : '#e63946';
    const topo = A.cabeca === 1 ? -62.5 : -60.6;
    if (A.antena === 1) {
      [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * 3, topo + 0.5); c.lineTo(sd * 5, topo - 5); c.stroke(); circ(c, sd * 5, topo - 5, 1.5, pisc); });
    } else {
      c.beginPath(); c.moveTo(0, topo); c.lineTo(0, topo - 5.5); c.stroke();
      if (A.antena === 0) circ(c, 0, topo - 6, 1.8, pisc);
      else { c.fillStyle = pisc; c.font = '6px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 0, topo - 6.5); }
    }
    // ombro e braço-canhão da frente
    const rec = st.braco * 2;
    c.lineCap = 'round'; c.strokeStyle = escuro; c.lineWidth = 5.4;
    c.beginPath(); c.moveTo(4, -41); c.lineTo(10 - rec, -35.5); c.lineTo(16 - rec, -38); c.stroke();
    c.fillStyle = '#343a40'; rr(c, 11 - rec, -41.2, 8, 5.4, 1.6); c.fill();
    c.fillStyle = A.olhos; c.fillRect(13 - rec, -39.4, 4, 1.6);
    circ(c, 4.5, -42.5, 4.6, A.plast);
    if (!st.semMao) {
      circ(c, 20.5 - rec, -38, 3.8, A.plast);
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 0.5;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(22 - rec, -38 + i * 1.4); c.lineTo(24 - rec, -38 + i * 1.4); c.stroke(); }
    } else {
      circ(c, 19.5 - rec, -38, 2.2, '#212529'); circ(c, 19.5 - rec, -38, 1.2, Math.sin(t * 30) > 0 ? '#ffbe0b' : '#fb5607');
    }
    if (st.tonto > 0) {
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; c.fillStyle = '#ffd60a'; c.font = '5px sans-serif'; c.textAlign = 'center'; c.fillText('★', Math.cos(a) * 10, -64 + Math.sin(a) * 2.5); }
    }
    if (st.flash > 0) { c.globalAlpha = st.flash * 2; c.fillStyle = '#fff'; rr(c, -11, -61, 22, 40, 5); c.fill(); c.globalAlpha = 1; }
    c.restore();
  }

  function desenhaJogador(c, p, t) {
    const x = sx(p.x), y = sy(p.y);
    desenhaGigante(c, x, y, U, aspeto(nums[p.i]), nums[p.i], { passo: p.passo, semMao: p.punhoFora, tonto: p.tonto, braco: p.braco, danca: p.danca, flash: p.flash, agarrado: !!p.agarrado }, t);
    // a etiqueta com o nome
    const nome = p.ia ? '🤖 AMIGO' : NOMES[p.i];
    c.font = 'bold ' + Math.round(clamp(U * 3.6, 11, 17)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = c.measureText(nome).width + 14, ty = y - 74 * U - (p.i === 1 && Math.abs(jog[0].x - jog[1].x) < 24 ? 24 : 0);
    c.fillStyle = p.ia ? '#2a9d8f' : COR_J[p.i]; rr(c, x - tw / 2, ty - 10, tw, 20, 10); c.fill();
    c.fillStyle = '#fff'; c.fillText(nome, x, ty + 1);
  }

  function desenhaMao(c, x, y, r, rot, dedos, cor, lado) {
    // mão grande de luva: palma, 4 dedos e o polegar
    c.save(); c.translate(x, y); c.rotate(rot);
    const esc = mistura(cor, '#000000', 0.25);
    c.fillStyle = cor; c.strokeStyle = esc; c.lineWidth = Math.max(0.6, r * 0.08);
    const comp = r * (0.95 - dedos * 0.5);
    for (let i = 0; i < 4; i++) {
      const yy = -r * 0.55 + i * r * 0.37;
      rr(c, -r * 0.2 - comp, yy - r * 0.17, comp + r * 0.4, r * 0.34, r * 0.17); c.fill(); c.stroke();
    }
    c.beginPath(); c.ellipse(0, 0, r * 0.68, r * 0.78, 0, 0, TAU); c.fill(); c.stroke();
    c.save(); c.rotate(lado * -0.9 - 0.3);
    rr(c, -r * 0.15, -r * 0.95, r * 0.34, r * 0.6, r * 0.17); c.fill(); c.stroke();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(r * 0.15, -r * 0.25, r * 0.22, r * 0.14, -0.4, 0, TAU); c.fill();
    c.restore();
  }

  function desenhaInimigo(c, e, t) {
    const amigo = !MAU[e.estado] && e.estado !== 'cai';
    const k = U * e.s;
    const cor = amigo ? mistura(e.cor, '#ffffff', 0.45) : e.cor;
    const luva = amigo ? mistura(e.luva, '#ffffff', 0.35) : e.luva;
    const x0 = sx(e.x), y0 = sy(e.y);
    const hr = 8 * e.mao * mFator(e);
    c.save();
    c.translate(x0, y0); c.scale(k, k);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(0, -e.y / e.s * 0 + 0.3, 9, 1.6, 0, 0, TAU); c.fill();
    let dancaR = 0;
    if (e.estado === 'amigo') { dancaR = Math.sin(t * 9 + e.anda) * 0.15; c.translate(0, -Math.abs(Math.sin(t * 9 + e.anda)) * 3); }
    c.rotate(e.rot + dancaR);
    // pernas curtinhas
    const pa = Math.sin(e.anda) * 0.5;
    c.fillStyle = mistura(cor, '#000000', 0.3);
    [-1, 1].forEach(function (sd) {
      c.save(); c.translate(sd * 3, -8);
      c.rotate(e.sentado > 0 ? -1.3 * e.sentado : pa * sd);
      rr(c, -1.6, 0, 3.2, 7, 1.4); c.fill();
      c.fillStyle = '#2b2d42'; rr(c, -3.4, 6, 5, 2.2, 1); c.fill();
      c.restore();
      c.fillStyle = mistura(cor, '#000000', 0.3);
    });
    // braços finos até às mãos
    c.strokeStyle = '#495057'; c.lineWidth = 1.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-5, -19); c.quadraticCurveTo(-8, -14, e.fx, e.fy); c.stroke();
    c.beginPath(); c.moveTo(5, -19); c.quadraticCurveTo(8, -14, e.bx, e.by); c.stroke();
    // mão de trás (atrás do corpo)
    desenhaMao(c, e.bx, e.by, hr, 0.4, e.dedos, luva, 1);
    if (e.obj && e.estado === 'atira') { c.font = '10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e.obj, e.bx, e.by - hr * 0.9); }
    // corpo-barril
    c.fillStyle = cor; c.beginPath(); c.ellipse(0, -16, 8, 9, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(-2.5, -19, 2.6, 4.5, 0.3, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(-7.5, -13, 15, 1.4);
    // cabeça com um olho grande
    c.fillStyle = mistura(cor, '#ffffff', 0.15);
    c.beginPath(); c.arc(0, -26, 5.6, Math.PI, 0); c.lineTo(5.6, -24); c.lineTo(-5.6, -24); c.fill();
    c.strokeStyle = '#495057'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(0, -31.5); c.lineTo(0, -34.5); c.stroke();
    circ(c, 0, -35, 1.1, amigo ? '#ff70a6' : (Math.sin(t * 7) > 0 ? '#e63946' : '#ffd60a'));
    if (amigo) {
      c.strokeStyle = '#1d3557'; c.lineWidth = 0.9;
      c.beginPath(); c.arc(-2.2, -26.4, 1.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      circ(c, -4.4, -24.6, 1, 'rgba(255,112,166,0.7)'); circ(c, 1.2, -24.6, 1, 'rgba(255,112,166,0.7)');
    } else if (e.estado === 'cai') {
      c.strokeStyle = '#1d3557'; c.lineWidth = 0.6; c.beginPath();
      for (let a = 0; a < 10; a += 0.5) { const r = a * 0.22; c.lineTo(-2.2 + Math.cos(a + t * 14) * r, -26.6 + Math.sin(a + t * 14) * r); } c.stroke();
    } else {
      circ(c, -2.2, -26.6, 2.5, '#ffffff');
      circ(c, -3, -26.4, 1.2, '#1d3557');
      c.strokeStyle = '#1d3557'; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(-5, -30); c.lineTo(0.5, -29); c.stroke();   // sobrancelha zangada
    }
    // espuma colada
    for (let i = 0; i < Math.ceil(e.espuma); i++) circ(c, -5 + semente(i, 2) * 10, -10 - semente(i, 5) * 20, 1.4 + semente(i, 7) * 1.6, 'rgba(255,255,255,0.9)');
    // mão da frente (a que agarra e bate palmas)
    desenhaMao(c, e.fx, e.fy, hr, e.estado === 'agarra' ? 0 : -0.2, e.dedos, luva, -1);
    if (e.flash > 0) { c.globalAlpha = e.flash * 2.5; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -18, 9, 13, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (e.estado === 'cai' && e.t > 0.3) {
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; c.fillStyle = '#ffd60a'; c.font = '4px sans-serif'; c.textAlign = 'center'; c.fillText('★', Math.cos(a) * 7, -36 + Math.sin(a) * 2); }
    }
    c.restore();
    // a vida em mãos: bolinhas por cima dos maus (os chefes têm barra)
    if (MAU[e.estado] && e.x < mundoW + 4) {
      const bx = clamp(x0, play.x + 20 * U, play.x + play.w - 18 * U), by = Math.max(y0 - 40 * k, sa.t + 74);
      if (e.tipo === 'chefe') {
        const bw = 26 * k;
        c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, bx - bw / 2, by, bw, 8, 4); c.fill();
        c.fillStyle = '#ff006e'; rr(c, bx - bw / 2, by, bw * Math.max(0, e.hp) / e.hpMax, 8, 4); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(clamp(U * 3, 10, 15)) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('👑 CHEFE', bx, by - 9);
      } else {
        const n = Math.max(0, e.hp), r = clamp(U * 0.9, 3, 5);
        for (let i = 0; i < n; i++) circ(c, bx + (i - (n - 1) / 2) * r * 2.6, by, r, '#ffbe0b');
      }
    }
  }

  function desenhaTiro(c, s, t) {
    const x = sx(s.x), y = sy(s.y);
    if (s.tipo === 'espuma') {
      c.save(); c.translate(x, y); c.rotate(Math.atan2(-s.vy, s.vx));
      c.fillStyle = '#ffffff'; rr(c, -4 * U, -1.8 * U, 8 * U, 3.6 * U, 1.8 * U); c.fill();
      c.fillStyle = '#ff70a6'; c.fillRect(-1 * U, -1.8 * U, 1.4 * U, 3.6 * U);
      c.restore();
    } else {
      const A = aspeto(nums[s.p.i]);
      circ(c, x, y, 4 * U, A.plast);
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = Math.max(1, U * 0.5);
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + 1.5 * U * (s.volta ? -1 : 1), y + i * 1.4 * U); c.lineTo(x + 3.6 * U * (s.volta ? -1 : 1), y + i * 1.4 * U); c.stroke(); }
    }
  }

  function desenhaParts(c, t) {
    parts.forEach(function (q) {
      const x = sx(q.x), y = sy(q.y), a = Math.max(0, 1 - q.t / q.vida);
      if (q.tipo === 'conf') {
        c.save(); c.translate(x, y); c.rotate(q.rot); c.globalAlpha = Math.min(1, a * 2);
        c.fillStyle = q.cor; c.fillRect(-q.s * U * 0.7, -q.s * U * 0.35, q.s * U * 1.4, q.s * U * 0.7); c.restore();
      } else if (q.tipo === 'po') {
        circ(c, x, y, q.s * U * (1.5 - a * 0.5), 'rgba(222,205,170,' + (a * 0.7) + ')');
      } else if (q.tipo === 'bolha') {
        c.globalAlpha = a; circ(c, x, y, q.s * U, 'rgba(255,255,255,0.9)');
        c.strokeStyle = 'rgba(255,112,166,0.6)'; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
      } else if (q.tipo === 'fogo') {
        circ(c, x, y, q.s * U * a, a > 0.5 ? 'rgba(255,190,11,0.9)' : 'rgba(251,86,7,0.8)');
      } else if (q.tipo === 'mao') {
        c.globalAlpha = Math.min(1, a * 3);
        desenhaMao(c, x, y, 8 * q.s * U, q.rot, 0.3, q.cor, 1);
        c.globalAlpha = 1;
      } else if (q.tipo === 'peca') {
        c.save(); c.translate(x, y); c.rotate(q.rot); c.globalAlpha = Math.min(1, a * 3);
        circ(c, 0, 0, q.s * U, '#adb5bd'); circ(c, 0, 0, q.s * U * 0.4, '#495057');
        c.fillStyle = '#adb5bd'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.fillRect(-q.s * U * 0.25, -q.s * U * 1.35, q.s * U * 0.5, q.s * U * 0.5); }
        c.restore();
      } else if (q.tipo === 'txt') {
        const pop = Math.min(1, q.t * 8), f = Math.round(clamp(U * 6 * q.s, 14, 46) * (0.6 + 0.4 * pop));
        c.save(); c.globalAlpha = Math.min(1, a * 2.5);
        c.font = '900 ' + f + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = Math.max(3, f * 0.16); c.strokeStyle = '#1d3557'; c.strokeText(q.txt, x, y);
        c.fillStyle = q.cor; c.fillText(q.txt, x, y); c.restore();
      } else if (q.tipo === 'cor' || q.tipo === 'nota') {
        c.globalAlpha = a; c.font = Math.round(U * 5) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#ff70a6'; c.fillText(q.tipo === 'cor' ? '💖' : '♪', x, y); c.globalAlpha = 1;
      }
    });
  }

  function desenhaHUD(c) {
    const T = sa.t + 8;
    const x = deitado ? play.x + 4 : sa.l + 10;
    const f = Math.round(clamp(G.H * 0.03, 13, 20));
    c.font = 'bold ' + f + 'px sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
    const t1 = '🌊 ONDA ' + onda, t2 = '🤝 ' + amigos + ' AMIGOS';
    const w1 = c.measureText(t1).width + 20, w2 = c.measureText(t2).width + 20, h = f + 14;
    // se não couberem lado a lado antes do 🏠 e do 🔊, o dos amigos vai para baixo
    const lado = x + w1 + 8 + w2 < G.W - sa.r - 136;
    const x2 = lado ? x + w1 + 8 : x, y2 = lado ? T : T + h + 6;
    c.fillStyle = 'rgba(29,53,87,0.8)'; rr(c, x, T, w1, h, h / 2); c.fill();
    c.fillStyle = 'rgba(6,214,160,0.9)'; rr(c, x2, y2, w2, h, h / 2); c.fill();
    c.fillStyle = '#fff'; c.fillText(t1, x + 10, T + h / 2 + 1); c.fillText(t2, x2 + 10, y2 + h / 2 + 1);
  }

  function desenhaPainel(c, pn) {
    if (fase === 'escolha') return;
    const p = jog[pn.j];
    c.fillStyle = 'rgba(13,27,42,0.42)'; rr(c, pn.x, pn.y, pn.w, pn.h, 18); c.fill();
    c.strokeStyle = p.ia ? '#2a9d8f' : COR_J[pn.j]; c.lineWidth = 3; rr(c, pn.x, pn.y, pn.w, pn.h, 18); c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(clamp(pn.w * 0.1, 12, 17)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText((p.ia ? '🤖 AMIGO' : NOMES[pn.j]) + ' · Nº ' + nums[pn.j], pn.x + pn.w / 2, pn.y + 16);
    if (p.ia) {
      c.font = Math.round(clamp(pn.w * 0.075, 11, 15)) + 'px sans-serif'; c.fillStyle = 'rgba(255,255,255,0.85)';
      c.fillText('joga sozinho', pn.x + pn.w / 2, pn.y + 38);
    }
  }

  function desenhaBotao(c, b, t) {
    const p = jog[b.j];
    const prem = held[b.nome + b.j];
    if (b.w) {
      c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, b.x, b.y + 5, b.w, b.h, 18); c.fill();
      c.fillStyle = b.cor; rr(c, b.x, b.y + (prem ? 3 : 0), b.w, b.h, 18); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; rr(c, b.x + 2, b.y + 2 + (prem ? 3 : 0), b.w - 4, b.h - 4, 16); c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = Math.round(Math.min(b.h * 0.34, b.w * 0.11));
      c.font = 'bold ' + f + 'px sans-serif';
      c.fillText(b.txt, b.x + b.w / 2, b.y + b.h * (b.sub ? 0.38 : 0.5) + (prem ? 3 : 0));
      if (b.sub) { c.font = Math.round(f * 0.6) + 'px sans-serif'; c.fillText(b.sub, b.x + b.w / 2, b.y + b.h * 0.72 + (prem ? 3 : 0)); }
      return;
    }
    let pronto = 1;
    if (fase === 'jogo' && p) {
      if (b.nome === 'laser') pronto = p.cdL > 0 ? 0.6 : 1;
      if (b.nome === 'espuma') pronto = p.cdE > 0 ? 1 - p.cdE / 0.65 : 1;
      if (b.nome === 'punho') pronto = p.punhoFora ? 0.3 : 1;
    }
    c.save();
    circ(c, b.x, b.y + (prem ? 2 : 5), b.r, 'rgba(0,0,0,0.3)');
    c.globalAlpha = 0.55 + 0.45 * pronto;
    circ(c, b.x, b.y + (prem ? 3 : 0), b.r, b.cor);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3;
    c.beginPath(); c.arc(b.x, b.y + (prem ? 3 : 0), b.r - 2, 0, TAU); c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = Math.round(b.r * 0.95) + 'px sans-serif';
    c.fillText(b.ic, b.x, b.y + (prem ? 3 : 0) + b.r * 0.05);
    c.restore();
  }

  function desenhaEscolha(c, t) {
    const W = G.W, L = sa.l + 10, T = sa.t + 8;
    c.fillStyle = 'rgba(13,27,42,0.25)'; c.fillRect(0, 0, W, G.H);
    const f = Math.round(clamp(W * 0.06, 22, 40));
    c.font = '900 ' + f + 'px sans-serif'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeStyle = '#1d3557'; c.fillStyle = '#ffbe0b';
    if (deitado) { c.textAlign = 'left'; c.strokeText('🦾 ROBÔ GIGANTE', L + 4, T + 24); c.fillText('🦾 ROBÔ GIGANTE', L + 4, T + 24); }
    else { c.textAlign = 'center'; c.strokeText('🦾 ROBÔ GIGANTE', W / 2, T + 84); c.fillText('🦾 ROBÔ GIGANTE', W / 2, T + 84); }
    paineis.forEach(function (pn) {
      c.fillStyle = 'rgba(255,255,255,0.78)'; rr(c, pn.x, pn.y, pn.w, pn.h, 20); c.fill();
      c.strokeStyle = COR_J[pn.j]; c.lineWidth = 4; rr(c, pn.x, pn.y, pn.w, pn.h, 20); c.stroke();
      c.fillStyle = COR_J[pn.j]; c.font = 'bold ' + Math.round(clamp(pn.w * 0.085, 13, 22)) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText(pn.j === 0 ? '🧒 ISAAC' : '🧔 PAI ou 🤖', pn.x + pn.w / 2, pn.y + 20);
      const bot = botoes.filter(function (b) { return b.nome === 'menos' && b.j === pn.j; })[0];
      const altura = (bot ? bot.y - bot.r - 8 : pn.y + pn.h) - (pn.y + 34);
      const k = Math.min(altura / 72, pn.w / 46);
      desenhaGigante(c, pn.x + pn.w / 2 - 4 * k, pn.y + 34 + altura - 2 * k, k, aspeto(nums[pn.j]), nums[pn.j], { passo: Math.sin(t * 2) * 0.4, danca: 0 }, t);
      if (bot) {
        c.fillStyle = '#1d3557'; rr(c, bot.x + bot.r + 6, bot.y - bot.r * 0.8, pn.w - 4 * bot.r - 32, bot.r * 1.6, 10); c.fill();
        c.fillStyle = '#7CFC00'; c.font = 'bold ' + Math.round(bot.r * 0.9) + 'px sans-serif';
        c.fillText('Nº ' + nums[pn.j], pn.x + pn.w / 2, bot.y + 1);
      }
    });
    botoes.forEach(function (b) { desenhaBotao(c, b, t); });
  }

  // para testar à mão: G.scenes.robogigante.api
  S.api = {
    estado: function () {
      return { fase: fase, modo: modo, onda: onda, amigos: amigos, ondaEstado: ondaEstado, nums: nums.slice(),
        jog: jog.map(function (p) { return { x: p.x, y: p.y, ia: p.ia, agarrado: !!p.agarrado, tonto: p.tonto }; }),
        inimigos: inimigos.map(function (e) { return { tipo: e.tipo, estado: e.estado, hp: e.hp, x: e.x }; }), coisas: coisas.length, parts: parts.length,
        botoes: botoes.map(function (b) { return b.nome + b.j; }), U: U, mundoW: mundoW };
    },
    comeca: comeca, carrega: carrega, muda: muda,
    segura: function (n, j, v) { held[n + (j || 0)] = v !== false; },
    onda: function (n) { onda = n; inimigos = []; novaOnda(); },
    ganha: function () { hostis().forEach(function (e) { dano(e, 99, 'punho'); }); fila = []; },
    botao: function (n, j) { return botoes.filter(function (b) { return b.nome === n && b.j === (j || 0); })[0]; },
    toca: function (x, y) { toqueDown(99, { x: x, y: y }); toqueUp(99); }
  };
  G.scenes.robogigante = S;
})();
