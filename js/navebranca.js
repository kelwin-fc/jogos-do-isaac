/* Cena — A NAVE BRANCA, pedida pelo Isaac (2026-12-08).

   "Nós estamos num foguetão e disparamos. Sabes o do Lego branco? Nós estamos num desses com o
   bebé. É do Lego e disparamos. Nós temos naves e disparamos aos mauzões. Mas nós temos que ver a
   nave de dentro e podemos ir a mais naves maiores que podem ser a nossa casa. E também podemos
   estar na neve e tem mapa."

   Tudo inventado por nós (nada de nomes nem desenhos de filmes): a nossa nave é uma nave de Lego
   BRANCA, com o PILOTO BRANCO (armadura branca, viseira azul, risca laranja) e o BEBÉ VERDE ao lado.
   Os mauzões andam em caças cinzentos com risca vermelha.

   Como ficou:
   - ESPAÇO visto de cima. O dedo do lado esquerdo é um joystick (aparece onde se toca); 🔫 dispara
     (segurar dispara sempre, com mira que ajuda); ✨ é a Força do bebé (os mauzões do ecrã ficam
     tontos e perdem tijolos). Os caças dos mauzões DESMONTAM-SE em peças de Lego e o piloto deles
     foge numa cápsula a pedir desculpa: vai viver para a nossa casa como amigo.
   - Um tiro deles só tira um escudo. Sem escudos, os robôs arranjam a nave. Nunca há derrota.
   - 🚪 = ver a nave POR DENTRO (motor, beliches, a cápsula do bebé, caixa de Lego e o cockpit com a
     janela). Anda-se com ◀ ▶, 🔄 troca entre o piloto e o bebé, 🚀 volta a pilotar.
   - NAVES-MÃE: a nossa casa (branca) e duas dos mauzões (cinzentas). Nas dos mauzões rebentam-se os
     4 geradores vermelhos e a nave-mãe fica NOSSA CASA também. Perto de uma casa, 🏠 entra: hangar
     com a nave, sala de comando com o mapa, sala dos amigos, quarto (💤 dormir) e sala dos Legos.
   - PLANETA DE NEVE: 🛬 aterra. A pé na neve, com pinheiros, bonecos de neve e fofinhos; os robôs
     dos mauzões desmontam-se e montam-se outra vez como amigos que nos seguem; um robô-aranha gigante;
     e a bandeira no fim. 🚀 ao pé da nave volta ao espaço.
   - 🗺️ MAPA do espaço com o planeta, as casas e os mauzões. Tocar num sítio = piloto automático.
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const DIF = {
    VMAX: 430, TIRO_V: 980, TIRO_T: 0.85, TIRO_CD: 0.17, MIRA: 720, MIRA_ANG: 1.0,
    MAUS: 6, MAUS_CASA: 3, MAU_V: 235, MAU_HP: 3, MAU_TIRO: [2.4, 4.0], BALA_V: 320,
    ESCUDO: 5, CONSERTO: 2.6, FORCA_CD: 9, GERADOR_HP: 4, CASA_SEGURA: 900,
    PE_V: 260, ROBO_HP: 3, ANDADOR_HP: 12, ARANHA_V: 210
  };

  const MUNDO = 7000;
  const HW = 460, HH = 170;                         // meia largura e meia altura das naves-mãe
  const GERADORES = [[-300, -HH], [300, -HH], [-300, HH], [300, HH]];
  const NEVE_LEN = 5200, NAVE_NEVE = 260, BANDEIRA = 5000;
  const DENTRO_LEN = 1120, MAE_LEN = 4700;
  // a sala de brincar da casa (pedido do Isaac: "a casa tem que ser mais divertida")
  const ESCORREGA = 3010, TRAMPOLIM = 3450, PISCINA = 3770, GELADOS = 4050, PISTA = 4300;
  const CHAO = 470;
  const ESC = 1.3;                                  // tamanho dos bonecos nas vistas de lado                                 // o chão nas vistas de lado (mundo de 600 de altura)

  let modo, mapaAberto, fade, tempo, falaT, stats, sa, casaAtual, ultimaAcao;
  let nave, casas, planeta, maus, balas, balasMau, pecas, capsulas, textos, asteroides, spawnT;
  let quem, ped, camx, kPe, oyPe;
  let neve, tirosPe, bolas, flocos, arma;
  // as três pistolas de raios de brincar do piloto (pedido do Isaac: "pistolas compridas, pequenas e médias")
  const ARMAS = [
    { nome: 'a pistola pequena', cd: 0.15, v: 950, vida: 0.45, dano: 1, comp: 16, grossura: 5, cor: '#ffd166', cano: 14 },
    { nome: 'a pistola média', cd: 0.3, v: 1000, vida: 0.85, dano: 1, comp: 30, grossura: 7, cor: '#48cae4', cano: 24 },
    { nome: 'a pistola comprida', cd: 0.55, v: 1300, vida: 1.35, dano: 2, comp: 56, grossura: 10, cor: '#c77dff', cano: 44 }
  ];
  let toys, sono, luzes, cidade;
  let vol, estrelas3d, brinca;
  let botoes, joy, held, just, toques;
  let estrelasFundo;

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function angDif(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
  function lerpAng(a, b, k) { return a + angDif(a, b) * k; }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.8;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#ffd60a', modo: modo }); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function noEspaco() { return modo === 'espaco' || modo === 'cockpit'; }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }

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
    tempo = 0; falaT = 0; mapaAberto = false; fade = null; ultimaAcao = null;
    stats = { tempo: 0, tiros: 0, acertos: 0, desmontados: 0, amigos: 0, geradores: 0, casasAmigas: 0, aterragens: 0, entradas: 0,
      dentro: 0, armas: 0, aranha: 0, cidade: 0, lojas: 0, metros: 0, robosCidade: 0, robos: 0, andador: 0, bandeira: 0, cockpit: 0, dormidas: 0, consertos: 0, forcas: 0, estrelas: 0, mapa: 0, autopiloto: 0 };
    sa = seguro();
    casas = [
      { nome: 'a nossa casa', x: 1300, y: 3600, amiga: true, cor: 0, geradores: [] },
      { nome: 'a nave-mãe dos mauzões', x: 5200, y: 5300, amiga: false, cor: 1, geradores: [] },
      { nome: 'a nave-mãe grande', x: 3400, y: 1100, amiga: false, cor: 2, geradores: [] }
    ];
    casas.forEach(function (cs) {
      cs.geradores = GERADORES.map(function (g) { return { dx: g[0], dy: g[1], hp: cs.amiga ? 0 : DIF.GERADOR_HP, partido: cs.amiga, flash: 0, cd: rnd(1, 3) }; });
      cs.amigos = 0;
    });
    planeta = { nome: 'o planeta de neve', x: 5600, y: 1900, r: 420 };
    nave = { x: casas[0].x + HW + 260, y: casas[0].y, vx: 0, vy: 0, a: 0, escudo: DIF.ESCUDO, conserto: 0, cd: 0, lado: 1, inv: 0, forcaCd: 0, forcaT: 0, auto: null };
    maus = []; balas = []; balasMau = []; pecas = []; capsulas = []; textos = []; spawnT = 1.5;
    asteroides = [];
    for (let i = 0; i < 46; i++) {
      const x = rnd(300, MUNDO - 300), y = rnd(300, MUNDO - 300);
      if (casas.some(function (cs) { return dist(x, y, cs.x, cs.y) < 900; }) || dist(x, y, planeta.x, planeta.y) < planeta.r + 300) continue;
      const pts = []; const n = 7 + Math.floor(Math.random() * 4), r = rnd(22, 70);
      for (let k = 0; k < n; k++) pts.push(r * rnd(0.7, 1.15));
      asteroides.push({ x: x, y: y, r: r, pts: pts, a: rnd(0, TAU), va: rnd(-0.4, 0.4) });
    }
    estrelasFundo = [0, 1, 2].map(function (l) {
      const a = []; for (let i = 0; i < 70; i++) a.push({ x: Math.random(), y: Math.random(), r: 0.6 + l * 0.6 + Math.random() * 0.8, b: Math.random() });
      return a;
    });
    quem = 'piloto';
    ped = { piloto: { x: 0, y: 0, vy: 0, dir: 1, anda: 0, tonto: 0, faz: null, fazT: 0, gelado: 0 }, bebe: { x: 0, y: 0, vy: 0, dir: 1, anda: 0, tonto: 0, faz: null, fazT: 0, gelado: 0 } };
    camx = 0; casaAtual = 0;
    toys = []; sono = 0; luzes = 0;
    vol = { s: 0, ang: 0, id: null, x0: 0, dragS: 0, geo: null, dano: 0 };
    estrelas3d = []; for (let i = 0; i < 140; i++) estrelas3d.push({ x: rnd(-1, 1), y: rnd(-1, 1), z: rnd(0.05, 1) });
    brinca = { festa: 0, cometa: 0, carro: 0, turbo: 0, bola: 0, bolaT: 0, chuto: null, golos: 0, bolinhas: [], gelados: 0, saltos: 0, escorregas: 0, mergulhos: 0 };
    cidade = { blocos: new Map(), lojas: 0, maior: 0 };
    criaNeve();
    held = {}; just = {}; toques = {}; botoes = [];
    joy = { id: null, cx: 0, cy: 0, dx: 0, dy: 0, R: 70, on: false };
    modo = 'espaco';
    ligaToques();
    banner('🚀 A NAVE BRANCA 🚀', 2600);
    diz('A nave branca! O piloto e o bebé verde. Vamos disparar aos mauzões!', true);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function criaNeve() {
    neve = { arvores: [], bonecos: [], fofinhos: [], robos: [], andador: null, bandeira: false, salvo: false };
    for (let x = 520, i = 0; x < NEVE_LEN - 150; i++) { neve.arvores.push({ x: x, s: 0.7 + semente(i, 1) * 0.6, fundo: semente(i, 2) < 0.5 }); x += 120 + semente(i, 3) * 220; }
    [900, 2300, 4150].forEach(function (x) { neve.bonecos.push({ x: x, acena: 0 }); });
    [700, 1500, 1900, 2800, 3200, 4500].forEach(function (x, i) { neve.fofinhos.push({ x: x, casa: x, fase: i, salto: 0, y: 0, dir: 1, ri: 0 }); });
    [1250, 1700, 2100, 2600, 3000, 4300, 4700].forEach(function (x) {
      neve.robos.push({ x: x, casa: x, dir: -1, hp: DIF.ROBO_HP, estado: 'mau', t: 0, cd: rnd(1.5, 3), flash: 0, tonto: 0, anda: 0, fila: 0 });
    });
    neve.andador = { x: 3700, dir: -1, hp: DIF.ANDADOR_HP, estado: 'mau', t: 0, cd: 3, flash: 0, tonto: 0, anda: 0, montado: false };
    tirosPe = []; bolas = [];
    if (arma == null) arma = 1;
    flocos = []; for (let i = 0; i < 90; i++) flocos.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5, v: 0.04 + Math.random() * 0.08, f: Math.random() * TAU });
  }

  /* =====================================================================
     TOQUES (multi-toque, botões desenhados no canvas)
     ===================================================================== */
  let cvEl = null;
  function ptr(e) { return { x: e.clientX, y: e.clientY }; }
  function onDown(e) {
    if (e.preventDefault) e.preventDefault();
    toqueDown(e.pointerId == null ? 1 : e.pointerId, ptr(e));
  }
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
    if (fade) return;
    if (mapaAberto) { toqueMapa(p); return; }
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (dist(p.x, p.y, b.x, b.y) <= b.r * 1.18) {
        toques[id] = { tipo: 'btn', nome: b.nome };
        held[b.nome] = true; just[b.nome] = true;
        sfx('clic');
        return;
      }
    }
    if (modo === 'cockpit') {
      // no cockpit, arrastar o dedo para os lados (no volante ou em qualquer sítio) vira a nave
      toques[id] = { tipo: 'volante' };
      vol.id = id; vol.x0 = p.x; vol.dragS = 0;
      return;
    }
    if (modo === 'espaco' && p.x < G.W * 0.55 && p.y > G.H * 0.3) {
      toques[id] = { tipo: 'joy' };
      joy.id = id; joy.on = true; joy.cx = p.x; joy.cy = p.y; joy.dx = 0; joy.dy = 0;
      return;
    }
    toques[id] = { tipo: 'tap' };
    toqueNoMundo(p);
  }
  function toqueMove(id, p) {
    if (vol && vol.id === id) { const g = vol.geo; vol.dragS = clamp((p.x - vol.x0) / ((g ? g.r : 80) * 0.9), -1, 1); }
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
    if (t.tipo === 'volante' && vol.id === id) { vol.id = null; vol.dragS = 0; }
    delete toques[id];
  }

  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.085, 36, 54), r2 = R * 0.78;
    const fx = W - sa.r - 18 - R, fy = H - sa.b - 18 - R;
    const pe = !noEspaco();
    const out = [];
    const ac = acaoAtual();
    const temFogo = true;
    out.push({ nome: 'fogo', x: fx, y: fy, r: R, ic: pe && quem === 'bebe' ? '✨' : '🔫', cor: '#e63946' });
    if (pe && quem === 'piloto' && !(modo === 'neve' && neve.andador.montado)) {
      const wx = deitado ? fx - R * 2.4 : fx - R * 2.4, wy = deitado && modo === 'neve' ? fy - R * 2.4 : fy;
      out.push({ nome: 'arma', x: wx, y: wy, r: R * 0.9, ic: '', cor: '#6c757d', arma: arma });
    }
    const ax = temFogo ? fx : fx, ay = temFogo ? fy - R * 2.4 : fy;
    if (ac) out.push({ nome: 'acao', x: ax, y: ay, r: R, ic: ac.ic, cor: '#2a9d8f', pisca: true });
    if (noEspaco() || modo === 'neve') {
      const fpx = deitado ? fx - R * 2.4 : fx, fpy = deitado ? fy : fy - R * 4.8;
      out.push({ nome: 'forca', x: fpx, y: fpy, r: R * 0.9, ic: '✨', cor: '#52b788', carga: nave.forcaCd > 0 ? 1 - nave.forcaCd / DIF.FORCA_CD : 1 });
    }
    if (pe || modo === 'cockpit') {
      out.push({ nome: 'esq', x: sa.l + 18 + R, y: fy, r: R, ic: '◀', cor: '#457b9d' });
      out.push({ nome: 'dir', x: sa.l + 18 + R * 3.4, y: fy, r: R, ic: '▶', cor: '#457b9d' });
    }
    const tx = sa.l + 14 + r2, ty = sa.t + 14 + r2;
    out.push({ nome: 'mapa', x: tx, y: ty, r: r2, ic: mapaAberto ? '✖' : '🗺️', cor: '#3d405b' });
    if (modo === 'espaco') out.push({ nome: 'dentro', x: tx + r2 * 2.35, y: ty, r: r2, ic: '🚪', cor: '#3d405b' });
    else if (modo === 'cockpit') {
      out.push({ nome: 'vista', x: tx + r2 * 2.35, y: ty, r: r2, ic: '🛰️', cor: '#3d405b' });
      out.push({ nome: 'troca', x: tx + r2 * 4.7, y: ty, r: r2, ic: '🔄', cor: '#3d405b' });
    } else out.push({ nome: 'troca', x: tx + r2 * 2.35, y: ty, r: r2, ic: '🔄', cor: '#3d405b' });
    botoes = out;
    // o volante do cockpit: ao meio, em baixo (ao alto fica por cima da fila de botões)
    if (modo === 'cockpit') {
      const wr = clamp(Math.min(W, H) * 0.17, 58, 115);
      vol.geo = { x: W / 2, y: deitado ? H - sa.b - 14 - wr : fy - R - 16 - wr, r: wr };
    }
    joy.R = clamp(Math.min(W, H) * 0.14, 55, 82);
    joy.rx = sa.l + 26 + joy.R; joy.ry = H - sa.b - 26 - joy.R;
  }

  /* o que faz o botão de ação aqui (ou nada) */
  function acaoAtual() {
    if (noEspaco()) {
      if (nave.conserto > 0) return null;
      if (dist(nave.x, nave.y, planeta.x, planeta.y) < planeta.r + 280) return { ic: '🛬', o: 'aterra' };
      const c = casaPerto();
      if (c) return { ic: '🏠', o: 'casa', casa: c };
      return null;
    }
    const eu = ped[quem];
    if (modo === 'dentro') return eu.x > 850 ? { ic: '🎮', o: 'volante' } : { ic: '🚀', o: 'pilotar' };
    if (modo === 'mae') {
      if (Math.abs(eu.x - 470) < 260) return { ic: '🚀', o: 'descolar' };
      if (Math.abs(eu.x - 2280) < 200) return { ic: '💤', o: 'dormir' };
      if (eu.x > MAE_LEN - 190) return { ic: '🏙️', o: 'cidade' };
      if (eu.faz) return null;
      if (Math.abs(eu.x - ESCORREGA) < 90) return { ic: '🛝', o: 'escorrega' };
      if (Math.abs(eu.x - TRAMPOLIM) < 110) return { ic: '🤸', o: 'trampolim' };
      if (Math.abs(eu.x - PISCINA) < 130) return { ic: '🔴', o: 'bolas' };
      if (Math.abs(eu.x - GELADOS) < 90) return { ic: '🍦', o: 'gelado' };
      if (Math.abs(eu.x - 1250) < 200) return { ic: '🗺️', o: 'mapa' };
      return null;
    }
    if (modo === 'cidade') {
      if (eu.x < CASA_RUA + 120) return { ic: '🏠', o: 'voltaCasa' };
      return null;
    }
    if (modo === 'neve') {
      const ar = neve.andador;
      if (ar.montado) return { ic: '🚪', o: 'saiAranha' };
      if (Math.abs(eu.x - NAVE_NEVE) < 230) return { ic: '🚀', o: 'descolar' };
      if (ar.estado === 'amigo' && Math.abs(eu.x - ar.x) < 230) return { ic: '🕷️', o: 'aranha' };
      return null;
    }
    return null;
  }
  function casaPerto() {
    for (let i = 0; i < casas.length; i++) {
      const cs = casas[i];
      if (!cs.amiga) continue;
      const dx = Math.max(Math.abs(nave.x - cs.x) - HW, 0), dy = Math.max(Math.abs(nave.y - cs.y) - HH, 0);
      if (Math.hypot(dx, dy) < 260) return cs;
    }
    return null;
  }

  function carregou(n) {
    const I = G.input;
    const teclas = { fogo: 'fire', forca: 'horn', acao: 'campo', troca: 'chama', dentro: 'chama', vista: 'chama', mapa: 'desliza', arma: 'down' };
    return !!just[n] || !!(teclas[n] && I && I.just && I.just[teclas[n]]);
  }
  function segura(n) {
    const I = G.input;
    if (held[n]) return true;
    if (!I || !I.held) return false;
    if (n === 'fogo') return !!I.held.fire;
    if (n === 'esq') return !!I.held.left;
    if (n === 'dir') return !!I.held.right;
    return false;
  }

  /* =====================================================================
     MUDAR DE SÍTIO (com um fundido a preto)
     ===================================================================== */
  function muda(fn) { fade = { t: 0, dur: 1.0, fn: fn, feito: false }; }
  function vaiPara(novo) {
    modo = novo;
    pecas = pecas.filter(function (p) { return p.modo === novo; });
    textos = textos.filter(function (t) { return t.modo === novo; });
    joy.on = false; joy.id = null; joy.dx = joy.dy = 0;
    held = {}; toques = {}; tirosPe = []; bolas = [];
    if (novo !== 'espaco' && novo !== 'cockpit') {
      nave.vx = nave.vy = 0; nave.auto = null;
    }
  }
  function entraDentro() {
    vaiPara('dentro'); stats.dentro++;
    ped.piloto.x = 1000; ped.bebe.x = 920; ped.piloto.dir = -1; ped.bebe.dir = -1; quem = 'piloto';
    camx = 900;
    diz('Estamos dentro da nave! Anda com as setas.', true);
  }
  function entraCasa(cs) {
    casaAtual = casas.indexOf(cs);
    vaiPara('mae'); stats.entradas++;
    ped.piloto.x = 640; ped.bebe.x = 580; ped.piloto.dir = 1; ped.bebe.dir = 1; quem = 'piloto';
    camx = 640;
    banner('🏠 ' + (casaAtual === 0 ? 'A NOSSA CASA' : 'CASA NOVA'), 2200);
    diz(casaAtual === 0 ? 'Chegámos a casa! O hangar, a sala dos amigos e o quarto.' : 'Esta nave-mãe agora é a nossa casa!', true);
  }
  /* a cidade que nunca acaba (pedido do Isaac: "podemos sair da nossa casa em pessoa... e a cidade
     nunca acaba"). A nossa casa está pousada no princípio da rua; para a direita a cidade vai-se
     inventando aos bocadinhos (blocos de 900) à medida que se anda, sempre diferente e sem fim. */
  function entraCidade() {
    vaiPara('cidade'); stats.cidade++;
    ped.piloto.x = CASA_RUA + 220; ped.bebe.x = CASA_RUA + 150; ped.piloto.dir = ped.bebe.dir = 1; quem = 'piloto';
    camx = ped.piloto.x;
    banner('🏙️ A CIDADE QUE NUNCA ACABA 🏙️', 2600);
    diz('Saímos de casa a pé! Esta cidade nunca acaba!', true);
  }
  function aterra() {
    vaiPara('neve'); stats.aterragens++;
    neve.andador.montado = false;
    ped.piloto.x = NAVE_NEVE + 140; ped.bebe.x = NAVE_NEVE + 80; ped.piloto.dir = 1; ped.bebe.dir = 1; quem = 'piloto';
    camx = ped.piloto.x;
    banner('❄️ O PLANETA DE NEVE ❄️', 2400);
    diz('Aterrámos na neve! Cuidado com os robôs dos mauzões.', true);
  }
  function descolaDaNeve() {
    vaiPara('espaco');
    const a = Math.atan2(nave.y - planeta.y, nave.x - planeta.x) || Math.PI;
    nave.x = planeta.x + Math.cos(a) * (planeta.r + 200); nave.y = planeta.y + Math.sin(a) * (planeta.r + 200);
    nave.a = a; nave.vx = Math.cos(a) * 200; nave.vy = Math.sin(a) * 200;
    diz('Vamos para o espaço!', true);
  }
  function descolaDaCasa() {
    vaiPara('espaco');
    const cs = casas[casaAtual];
    nave.x = cs.x + HW + 200; nave.y = cs.y; nave.a = 0; nave.vx = 260; nave.vy = 0;
    diz('Descolar! Lá vamos nós!', true);
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt || 0.016, 0.05);
    tempo += dt; stats.tempo += dt;
    falaT = Math.max(0, falaT - dt);
    layout();

    if (fade) {
      fade.t += dt;
      if (!fade.feito && fade.t >= fade.dur / 2) { fade.feito = true; fade.fn(); }
      if (fade.t >= fade.dur) fade = null;
    }

    if (!fade && carregou('mapa')) { mapaAberto = !mapaAberto; if (mapaAberto) stats.mapa++; sfx('pop'); }
    if (mapaAberto) { just = {}; atualizaParticulas(dt); return; }

    if (!fade) {
      if (modo === 'espaco') atualizaEspaco(dt);
      else if (modo === 'cockpit') { atualizaEspaco(dt); atualizaCockpit(dt); }
      else if (modo === 'dentro') atualizaDentro(dt);
      else if (modo === 'mae') atualizaMae(dt);
      else if (modo === 'neve') atualizaNeve(dt);
      else if (modo === 'cidade') atualizaCidade(dt);
    }
    atualizaParticulas(dt);
    if (G.audio && G.audio.engineSet) G.audio.engineSet(noEspaco() && !fade ? clamp(0.08 + Math.hypot(nave.vx, nave.vy) / DIF.VMAX * 0.5, 0.08, 0.6) : 0);
    just = {};
  };

  function fazAcao() {
    const ac = acaoAtual();
    if (!ac) return;
    sfx('door');
    if (ac.o === 'aterra') { muda(aterra); }
    else if (ac.o === 'casa') { const cs = ac.casa; muda(function () { entraCasa(cs); }); }
    else if (ac.o === 'volante') { muda(entraCockpit); }
    else if (ac.o === 'escorrega' || ac.o === 'trampolim' || ac.o === 'bolas' || ac.o === 'gelado') { brinca_(ac.o); }
    else if (ac.o === 'pilotar') { muda(function () { vaiPara('espaco'); diz('Ao comando! Vamos voar!', true); }); }
    else if (ac.o === 'descolar') { muda(modo === 'neve' ? descolaDaNeve : descolaDaCasa); }
    else if (ac.o === 'dormir') { dormir(); }
    else if (ac.o === 'aranha') { entraAranha(); }
    else if (ac.o === 'cidade') { muda(entraCidade); }
    else if (ac.o === 'voltaCasa') { muda(function () { entraCasa(casas[casaAtual]); ped.piloto.x = MAE_LEN - 230; ped.bebe.x = MAE_LEN - 300; ped.piloto.dir = ped.bebe.dir = -1; camx = ped.piloto.x; }); }
    else if (ac.o === 'saiAranha') { saiAranha(); }
    else if (ac.o === 'mapa') { mapaAberto = true; stats.mapa++; }
  }

  /* ---------------- ESPAÇO ---------------- */
  function atualizaEspaco(dt) {
    const I = G.input;
    let jx = joy.dx, jy = joy.dy;
    if (I && I.held) {
      if (I.held.left) jx -= 1; if (I.held.right) jx += 1; if (I.held.up) jy -= 1; if (I.held.down) jy += 1;
    }
    let m = Math.hypot(jx, jy);
    if (m > 1) { jx /= m; jy /= m; m = 1; }
    const cock = modo === 'cockpit';
    if (cock) {
      // ao volante: o volante vira a nave e ela anda sempre para a frente (↑ mais depressa, ↓ devagar)
      if (Math.abs(vol.s) > 0.2) nave.auto = null;
      if (!nave.auto && nave.conserto <= 0) nave.a += vol.s * 1.7 * dt;
      const sp = I && I.held && I.held.up ? 1 : (I && I.held && I.held.down ? 0.3 : 0.72);
      jx = Math.cos(nave.a) * sp; jy = Math.sin(nave.a) * sp;
    } else if (m > 0.2) nave.auto = null;

    if (!cock && carregou('dentro')) { sfx('door'); muda(entraDentro); return; }
    if (cock && carregou('vista')) { sfx('door'); muda(function () { vaiPara('espaco'); diz('Agora vemos a nave de cima!', true); }); return; }
    if (cock && just.troca) {
      quem = outroDe(quem); sfx('pop');
      diz(quem === 'bebe' ? 'Agora conduz o bebé verde!' : 'Agora conduz o piloto!', true);
    }
    if (carregou('acao')) { fazAcao(); if (fade) return; }

    nave.inv = Math.max(0, nave.inv - dt);
    nave.forcaCd = Math.max(0, nave.forcaCd - dt);
    nave.forcaT = Math.max(0, nave.forcaT - dt);

    let tvx = 0, tvy = 0;
    if (nave.conserto > 0) {
      nave.conserto -= dt;
      if (nave.conserto <= 0) { nave.conserto = 0; nave.escudo = DIF.ESCUDO; nave.inv = 1.5; sfx('monta'); diz('A nave está arranjada! Vamos!', true); }
    } else if (nave.auto) {
      const d = dist(nave.x, nave.y, nave.auto.x, nave.auto.y);
      if (d < 140) { nave.auto = null; sfx('ping'); diz('Chegámos!', true); }
      else { tvx = (nave.auto.x - nave.x) / d * DIF.VMAX * 1.15; tvy = (nave.auto.y - nave.y) / d * DIF.VMAX * 1.15; }
    } else { tvx = jx * DIF.VMAX; tvy = jy * DIF.VMAX; }
    const kk = Math.min(1, dt * 3.2);
    nave.vx += (tvx - nave.vx) * kk; nave.vy += (tvy - nave.vy) * kk;
    nave.x += nave.vx * dt; nave.y += nave.vy * dt;
    // a borda do espaço empurra devagarinho para dentro
    if (nave.x < 200) nave.vx += (200 - nave.x) * dt * 6; if (nave.x > MUNDO - 200) nave.vx -= (nave.x - MUNDO + 200) * dt * 6;
    if (nave.y < 200) nave.vy += (200 - nave.y) * dt * 6; if (nave.y > MUNDO - 200) nave.vy -= (nave.y - MUNDO + 200) * dt * 6;
    nave.x = clamp(nave.x, 60, MUNDO - 60); nave.y = clamp(nave.y, 60, MUNDO - 60);
    const vel = Math.hypot(nave.vx, nave.vy);

    // disparar: a mira ajuda
    nave.cd -= dt;
    const alvo = alvoMira();
    if (cock && !nave.auto) { /* ao volante quem manda na direção é o volante */ }
    else if (vel > 40) nave.a = lerpAng(nave.a, Math.atan2(nave.vy, nave.vx), Math.min(1, dt * 7));
    else if (alvo && segura('fogo')) nave.a = lerpAng(nave.a, Math.atan2(alvo.y - nave.y, alvo.x - nave.x), Math.min(1, dt * 6));
    if (segura('fogo') && nave.cd <= 0 && nave.conserto <= 0) {
      nave.cd = DIF.TIRO_CD;
      const ang = alvo ? Math.atan2(alvo.y - nave.y, alvo.x - nave.x) : nave.a;
      nave.lado = -nave.lado;
      const ox = Math.cos(nave.a + Math.PI / 2) * 40 * nave.lado, oy = Math.sin(nave.a + Math.PI / 2) * 40 * nave.lado;
      balas.push({ x: nave.x + ox + Math.cos(nave.a) * 20, y: nave.y + oy + Math.sin(nave.a) * 20, vx: Math.cos(ang) * DIF.TIRO_V + nave.vx * 0.4, vy: Math.sin(ang) * DIF.TIRO_V + nave.vy * 0.4, t: 0, a: ang });
      stats.tiros++;
      sfx('pew');
    }
    // a Força do bebé
    if (carregou('forca')) forcaEspaco();

    // naves-mãe dos mauzões: os geradores disparam devagar
    casas.forEach(function (cs) {
      if (cs.amiga) return;
      cs.geradores.forEach(function (g) {
        g.flash = Math.max(0, g.flash - dt);
        if (g.partido) return;
        const gx = cs.x + g.dx, gy = cs.y + g.dy;
        g.cd -= dt;
        if (g.cd <= 0 && dist(gx, gy, nave.x, nave.y) < 750 && !emCasaSegura()) {
          g.cd = rnd(3, 4.5);
          dispMau(gx, gy, 0.15);
        } else if (g.cd <= 0) g.cd = 1;
      });
    });

    // os caças dos mauzões
    spawnT -= dt;
    const quer = DIF.MAUS + casas.filter(function (cs) { return !cs.amiga && dist(cs.x, cs.y, nave.x, nave.y) < 1800; }).length * DIF.MAUS_CASA;
    if (spawnT <= 0) { spawnT = 1.8; if (maus.length < quer) poeMau(); }
    const segura0 = emCasaSegura() || nave.conserto > 0;
    for (let i = maus.length - 1; i >= 0; i--) {
      const mm = maus[i];
      mm.flash = Math.max(0, mm.flash - dt);
      mm.tonto = Math.max(0, mm.tonto - dt);
      const dx = nave.x - mm.x, dy = nave.y - mm.y, d = Math.hypot(dx, dy) || 1;
      let ux = dx / d, uy = dy / d;
      let vx, vy;
      if (mm.tonto > 0) { mm.a += dt * 9; vx = mm.vx * 0.9; vy = mm.vy * 0.9; }
      else if (segura0) { vx = -ux * DIF.MAU_V; vy = -uy * DIF.MAU_V; }
      else if (cock) {
        // ao volante os mauzões voam à nossa frente, para se verem pela janela
        const lat = mm.dir * 150 + Math.sin(tempo * 0.8 + i * 1.7) * 170, fr = 420 + (i % 3) * 170;
        const tx = nave.x + Math.cos(nave.a) * fr - Math.sin(nave.a) * lat, ty = nave.y + Math.sin(nave.a) * fr + Math.cos(nave.a) * lat;
        const ddx = tx - mm.x, ddy = ty - mm.y, dd = Math.hypot(ddx, ddy) || 1, sp = Math.min(dd * 2, DIF.MAU_V * 2.2);
        vx = ddx / dd * sp; vy = ddy / dd * sp;
      } else {
        const tang = mm.dir;
        let rad = d > 430 ? 1 : (d < 260 ? -0.8 : 0.1);
        vx = (ux * rad + -uy * tang * 0.8) * DIF.MAU_V;
        vy = (uy * rad + ux * tang * 0.8) * DIF.MAU_V;
      }
      mm.vx += (vx - mm.vx) * Math.min(1, dt * 2); mm.vy += (vy - mm.vy) * Math.min(1, dt * 2);
      mm.x += mm.vx * dt; mm.y += mm.vy * dt;
      if (mm.tonto <= 0) mm.a = lerpAng(mm.a, segura0 ? Math.atan2(mm.vy, mm.vx) : Math.atan2(dy, dx), Math.min(1, dt * 5));
      mm.cd -= dt;
      if (mm.cd <= 0) {
        mm.cd = rnd(DIF.MAU_TIRO[0], DIF.MAU_TIRO[1]);
        if (!segura0 && mm.tonto <= 0 && d < 680) dispMau(mm.x, mm.y, 0.22);
      }
      if (d > 2600) maus.splice(i, 1);
    }

    // os nossos tiros
    for (let i = balas.length - 1; i >= 0; i--) {
      const b = balas[i];
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      let bateu = false;
      for (let j = 0; j < maus.length && !bateu; j++) {
        const mm = maus[j];
        if (dist(b.x, b.y, mm.x, mm.y) < 34) { bateu = true; acertaMau(mm, 1); }
      }
      for (let k = 0; k < casas.length && !bateu; k++) {
        const cs = casas[k];
        if (cs.amiga) continue;
        for (let j = 0; j < cs.geradores.length; j++) {
          const g = cs.geradores[j];
          if (g.partido) continue;
          if (dist(b.x, b.y, cs.x + g.dx, cs.y + g.dy) < 44) { bateu = true; acertaGerador(cs, g, 1); break; }
        }
      }
      if (bateu || b.t > DIF.TIRO_T) balas.splice(i, 1);
    }
    // os tiros deles
    for (let i = balasMau.length - 1; i >= 0; i--) {
      const b = balasMau[i];
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.t > 3.2) { balasMau.splice(i, 1); continue; }
      if (dist(b.x, b.y, nave.x, nave.y) < 32) {
        balasMau.splice(i, 1);
        if (nave.inv > 0 || nave.conserto > 0) continue;
        nave.escudo -= 1; nave.inv = 1.0; vol.dano = 0.6;
        sfx('boing'); abana(0.25);
        texto('🛡️ -1', nave.x, nave.y - 50, '#8ecae6');
        if (nave.escudo <= 0) {
          nave.escudo = 0; nave.conserto = DIF.CONSERTO; stats.consertos++; nave.auto = null;
          banner('🔧 Os robôs estão a arranjar a nave!', 2400);
          diz('Ups! Os robôs estão a arranjar a nave. Já fica boa!', true);
          balasMau = [];
          break;
        }
      }
    }
    // as cápsulas dos pilotos que ficaram amigos vão para a casa amiga mais perto
    for (let i = capsulas.length - 1; i >= 0; i--) {
      const cp = capsulas[i];
      cp.t += dt;
      const cs = casaAmigaPerto(cp.x, cp.y);
      const d = dist(cp.x, cp.y, cs.x, cs.y) || 1;
      const sp = Math.min(520, 120 + cp.t * 140);
      cp.vx += ((cs.x - cp.x) / d * sp - cp.vx) * Math.min(1, dt * 1.5);
      cp.vy += ((cs.y - cp.y) / d * sp - cp.vy) * Math.min(1, dt * 1.5);
      cp.x += cp.vx * dt; cp.y += cp.vy * dt;
      if (d < 120 || cp.t > 12) { cs.amigos++; capsulas.splice(i, 1); }
    }
    asteroides.forEach(function (a) { a.a += a.va * dt; });

    // dicas
    const ac = acaoAtual();
    const chave = ac ? ac.o + (ac.casa ? casas.indexOf(ac.casa) : '') : null;
    if (chave && chave !== ultimaAcao) {
      if (ac.o === 'aterra') diz('O planeta de neve! Carrega no botão verde para aterrar.');
      else if (ac.o === 'casa') diz('Uma casa! Carrega no botão da casinha para entrar.');
    }
    ultimaAcao = chave;
  }

  function emCasaSegura() {
    return casas.some(function (cs) { return cs.amiga && dist(cs.x, cs.y, nave.x, nave.y) < DIF.CASA_SEGURA; });
  }
  function casaAmigaPerto(x, y) {
    let best = casas[0], bd = 1e9;
    casas.forEach(function (cs) { if (!cs.amiga) return; const d = dist(x, y, cs.x, cs.y); if (d < bd) { bd = d; best = cs; } });
    return best;
  }
  function alvoMira() {
    let best = null, bd = DIF.MIRA;
    function ve(x, y, o) {
      const d = dist(nave.x, nave.y, x, y);
      if (d > bd) return;
      if (Math.abs(angDif(nave.a, Math.atan2(y - nave.y, x - nave.x))) > DIF.MIRA_ANG) return;
      bd = d; best = { x: x, y: y, o: o };
    }
    maus.forEach(function (mm) { ve(mm.x, mm.y, mm); });
    casas.forEach(function (cs) { if (!cs.amiga) cs.geradores.forEach(function (g) { if (!g.partido) ve(cs.x + g.dx, cs.y + g.dy, g); }); });
    return best;
  }
  function poeMau() {
    let x, y;
    const perto = casas.filter(function (cs) { return !cs.amiga && dist(cs.x, cs.y, nave.x, nave.y) < 1800; })[0];
    if (perto && Math.random() < 0.6) { x = perto.x + rnd(-HW, HW); y = perto.y + rnd(-HH, HH); }
    else {
      const a = rnd(0, TAU), d = rnd(1100, 1500);
      x = clamp(nave.x + Math.cos(a) * d, 100, MUNDO - 100); y = clamp(nave.y + Math.sin(a) * d, 100, MUNDO - 100);
    }
    if (casas.some(function (cs) { return cs.amiga && dist(cs.x, cs.y, x, y) < DIF.CASA_SEGURA; })) return;
    maus.push({ x: x, y: y, vx: 0, vy: 0, a: Math.atan2(nave.y - y, nave.x - x), hp: DIF.MAU_HP, flash: 0, tonto: 0, cd: rnd(1.5, 3), dir: Math.random() < 0.5 ? -1 : 1 });
  }
  function dispMau(x, y, erro) {
    const lead = 0.5;
    const tx = nave.x + nave.vx * lead, ty = nave.y + nave.vy * lead;
    const a = Math.atan2(ty - y, tx - x) + rnd(-erro, erro);
    balasMau.push({ x: x, y: y, vx: Math.cos(a) * DIF.BALA_V, vy: Math.sin(a) * DIF.BALA_V, t: 0 });
  }
  function acertaMau(mm, n) {
    mm.hp -= n; mm.flash = 0.15; stats.acertos++;
    sfx('pop');
    if (mm.hp <= 0) desmontaMau(mm);
  }
  function desmontaMau(mm) {
    const i = maus.indexOf(mm); if (i >= 0) maus.splice(i, 1);
    stats.desmontados++; stats.amigos++;
    tijolos(mm.x, mm.y, 14, ['#5c5f66', '#3a3d42', '#e63946', '#8d99ae'], 260);
    capsulas.push({ x: mm.x, y: mm.y, vx: mm.vx * 0.3 + rnd(-80, 80), vy: mm.vy * 0.3 + rnd(-80, 80), t: 0 });
    texto(['Desculpa!', 'Vou ser amigo!', 'Ai os meus Legos!', 'Somos amigos?'][stats.desmontados % 4], mm.x, mm.y - 40, '#ffffff');
    sfx('desmonta'); abana(0.12);
    estrelas(1);
    if (stats.desmontados === 1) diz('Boa! A nave desfez-se em Legos e o piloto vai viver para a nossa casa!', true);
    else if (stats.desmontados % 5 === 0) diz('Já temos ' + stats.amigos + ' amigos em casa!');
  }
  function acertaGerador(cs, g, n) {
    g.hp -= n; g.flash = 0.15; stats.acertos++;
    sfx('pop');
    if (g.hp > 0) return;
    g.partido = true; stats.geradores++;
    tijolos(cs.x + g.dx, cs.y + g.dy, 12, ['#e63946', '#ff8fa3', '#5c5f66'], 220);
    sfx('desmonta'); abana(0.2); estrelas(1);
    const falta = cs.geradores.filter(function (x) { return !x.partido; }).length;
    if (falta > 0) { diz('Boa! Faltam ' + falta + ' geradores vermelhos!'); return; }
    cs.amiga = true; stats.casasAmigas++;
    estrelas(5); sfx('tada'); abana(0.4);
    banner('🏠 A nave-mãe agora é nossa casa! 🏠', 3200);
    diz('Viva! A nave-mãe ficou branca. Agora é nossa casa também!', true);
    tijolos(cs.x, cs.y, 30, ['#ffffff', '#ffd166', '#8ecae6'], 420);
    maus.forEach(function (mm) { if (dist(mm.x, mm.y, cs.x, cs.y) < 1600) mm.tonto = 0.8; });
  }
  function forcaEspaco() {
    if (nave.forcaCd > 0) { sfx('boing'); return; }
    nave.forcaCd = DIF.FORCA_CD; nave.forcaT = 1.2; stats.forcas++;
    sfx('magia'); abana(0.2);
    diz('A Força do bebé!', true);
    const k = kEspaco(), meioW = G.W / 2 / k + 80, meioH = G.H / 2 / k + 80;
    // no cockpit a Força vai para tudo o que se vê pela janela
    function apanha(x, y) {
      if (modo !== 'cockpit') return Math.abs(x - nave.x) < meioW && Math.abs(y - nave.y) < meioH;
      const r = relNave(x, y);
      return (r.f > 0 && r.f < 1300 && Math.abs(r.l) < r.f * 0.9 + 200) || Math.hypot(r.f, r.l) < 350;
    }
    maus.slice().forEach(function (mm) {
      if (apanha(mm.x, mm.y)) { mm.tonto = 1.6; acertaMau(mm, 2); }
    });
    casas.forEach(function (cs) {
      if (cs.amiga) return;
      cs.geradores.forEach(function (g) {
        if (!g.partido && apanha(cs.x + g.dx, cs.y + g.dy)) acertaGerador(cs, g, 2);
      });
    });
    balasMau = [];
  }

  function tijolos(x, y, n, cores, v) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), s = rnd(0.3, 1) * v;
      pecas.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (noEspaco() ? 0 : 200), a: rnd(0, TAU), va: rnd(-8, 8),
        cor: cores[i % cores.length], w: rnd(12, 22), h: rnd(8, 12), t: 0, life: rnd(1.2, 2.0), modo: modo });
    }
  }
  function atualizaParticulas(dt) {
    const grav = noEspaco() ? 0 : 900;
    for (let i = pecas.length - 1; i >= 0; i--) {
      const p = pecas[i];
      p.t += dt; p.vy += grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      if (noEspaco()) { p.vx *= Math.exp(-dt * 1.2); p.vy *= Math.exp(-dt * 1.2); }
      else if (p.y > chaoDe(p.x)) { p.y = chaoDe(p.x); p.vy *= -0.3; p.vx *= 0.6; p.va *= 0.5; }
      if (p.t > p.life) pecas.splice(i, 1);
    }
    for (let i = textos.length - 1; i >= 0; i--) { const t = textos[i]; t.age += dt; t.y -= 40 * dt; if (t.age > t.life) textos.splice(i, 1); }
  }
  function chaoDe(x) { return modo === 'neve' ? chaoN(x) : CHAO; }
  const CASA_RUA = 330, BLOCO = 900, CIDADE_LEN = 1e9;
  const LOJAS = [
    { ic: '🍦', nome: 'GELADOS', cor: '#ff8fab', fala: 'Um gelado de estrelas!' },
    { ic: '🍕', nome: 'PIZZAS', cor: '#f77f00', fala: 'Pizza espacial!' },
    { ic: '🧸', nome: 'BRINQUEDOS', cor: '#9d4edd', fala: 'Tantos brinquedos!' },
    { ic: '🚀', nome: 'PEÇAS DE NAVES', cor: '#457b9d', fala: 'Peças para a nossa nave!' },
    { ic: '🍩', nome: 'DONUTS', cor: '#e76f51', fala: 'Um donut gigante!' },
    { ic: '🧱', nome: 'LEGOS', cor: '#e63946', fala: 'Legos novos!' },
    { ic: '🎈', nome: 'BALÕES', cor: '#2a9d8f', fala: 'Um balão para o bebé!' },
    { ic: '🍌', nome: 'FRUTA', cor: '#ffb703', fala: 'Fruta dos planetas!' }
  ];
  const CORES_PREDIO = ['#cdb4db', '#ffc8dd', '#bde0fe', '#a2d2ff', '#ffd6a5', '#caffbf', '#e9edc9', '#d8e2dc'];
  function bloco(i) {
    let b = cidade.blocos.get(i);
    if (b) return b;
    const sm = function (k) { return semente(i * 13 + k, 33); };
    const x0 = i * BLOCO;
    b = { i: i, predios: [], loja: null, pessoas: [], robos: [], carro: null };
    for (let j = 0; j < 4; j++) {
      const x = x0 + j * 225 + 10;
      if (x < CASA_RUA + 40) continue;
      b.predios.push({ x: x, w: 170 + sm(j) * 40, h: 170 + sm(j + 10) * 230, cor: CORES_PREDIO[Math.floor(sm(j + 20) * CORES_PREDIO.length)], luz: j + i, forma: Math.floor(sm(j + 30) * 3) });
    }
    if (i >= 1 || x0 + 600 > CASA_RUA) {
      b.loja = { x: Math.max(CASA_RUA + 300, x0 + 260 + sm(40) * 300), tipo: Math.floor(sm(41) * LOJAS.length), visitada: false };
    }
    for (let k = 0; k < 3; k++) b.pessoas.push({ x: x0 + 100 + sm(50 + k) * 700, tipo: Math.floor(sm(60 + k) * 3), cor: CORES_PREDIO[Math.floor(sm(70 + k) * 8)], fase: sm(80 + k) * 10, v: 0.4 + sm(90 + k) * 0.6, ola: 0 });
    if (i >= 1 && sm(100) < 0.75) b.robos.push({ x: x0 + 150 + sm(101) * 600, hp: 2, estado: 'mau', t: 0, flash: 0, anda: 0, dir: -1 });
    b.carro = { y: 110 + sm(110) * 110, v: 70 + sm(111) * 110, fase: sm(112) * BLOCO, cor: CORES_PREDIO[Math.floor(sm(113) * 8)], dir: sm(114) < 0.5 ? -1 : 1 };
    cidade.blocos.set(i, b);
    return b;
  }
  function blocosVisiveis() {
    const meio = G.W / 2 / (kPe || 1) + 300;
    const a = Math.floor((camx - meio) / BLOCO), z = Math.floor((camx + meio) / BLOCO);
    const out = [];
    for (let i = Math.max(0, a); i <= z; i++) out.push(bloco(i));
    return out;
  }
  function atualizaCidade(dt) {
    andaPe(dt, CIDADE_LEN);
    if (fade) return;
    disparaPe(dt);
    const eu = ped[quem];
    const m = Math.floor((eu.x - CASA_RUA) / 10);
    if (m > stats.metros) {
      stats.metros = m;
      if (Math.floor(m / 500) > cidade.maior) { cidade.maior = Math.floor(m / 500); diz(['Já andámos ' + m + ' metros!', 'A cidade nunca acaba!', 'Olha, mais prédios!', 'Ainda há mais cidade!'][cidade.maior % 4]); }
    }
    const bs = blocosVisiveis();
    bs.forEach(function (b) {
      b.robos.forEach(function (r) {
        r.flash = Math.max(0, r.flash - dt); r.t += dt;
        if (r.estado === 'mau') { r.dir = Math.sign(eu.x - r.x) || -1; r.anda += dt * 2; }
        else if (r.estado === 'partido' && r.t > 1.4) {
          r.estado = 'amigo'; r.t = 0; stats.robosCidade++;
          tijolos(r.x, CHAO - 40, 6, ['#ffffff', '#8ecae6'], 140); sfx('monta'); estrelas(1);
          texto('Desculpa! Somos amigos!', r.x, CHAO - 130, '#ffffff');
        }
      });
      b.pessoas.forEach(function (p) { p.ola = Math.max(0, p.ola - dt); });
    });
    for (let i = tirosPe.length - 1; i >= 0; i--) {
      const sh = tirosPe[i];
      sh.t += dt; sh.x += sh.dir * sh.v * dt;
      let bateu = false;
      bs.forEach(function (b) {
        b.robos.forEach(function (r) {
          if (bateu || r.estado !== 'mau' || Math.abs(r.x - sh.x) > 28) return;
          bateu = true; r.hp -= sh.dano || 1; r.flash = 0.15; stats.acertos++; sfx('pop');
          if (r.hp <= 0) { r.estado = 'partido'; r.t = 0; tijolos(r.x, CHAO - 40, 12, ['#3a3d42', '#5c5f66', '#e63946'], 240); sfx('desmonta'); }
        });
      });
      if (!bateu && sh.x < CASA_RUA) { tijolos(CASA_RUA, CHAO - 56, 3, ['#ffffff', sh.cor || '#48cae4'], 120); sfx('ping'); bateu = true; }
      if (bateu || sh.t > sh.vida) tirosPe.splice(i, 1);
    }
    const ac = acaoAtual(), chave = ac ? ac.o : null;
    if (chave === 'voltaCasa' && ultimaAcao !== 'voltaCasa' && stats.metros > 30) diz('A nossa casa! Carrega na casinha para entrar.');
    ultimaAcao = chave;
  }

  /* ---------------- A PÉ (dentro, casa e neve) ---------------- */
  function outroDe(q) { return q === 'piloto' ? 'bebe' : 'piloto'; }
  function andaPe(dt, larg) {
    if (carregou('troca') && !ped[quem].faz) {
      quem = outroDe(quem); sfx('pop');
      diz(quem === 'bebe' ? 'Agora és o bebé verde!' : 'Agora és o piloto branco!', true);
    }
    const dirIn = (segura('dir') ? 1 : 0) - (segura('esq') ? 1 : 0);
    const eu = ped[quem], ou = ped[outroDe(quem)];
    eu.tonto = Math.max(0, eu.tonto - dt); ou.tonto = Math.max(0, ou.tonto - dt);
    const ar = modo === 'neve' && neve.andador.montado ? neve.andador : null;
    if (ar) {
      if (dirIn) { ar.x += dirIn * DIF.ARANHA_V * dt; ar.dir = dirIn; ar.anda += dt * 5; }
      ar.x = clamp(ar.x, 260, larg - 260);
      eu.x = ou.x = ar.x; eu.dir = ou.dir = ar.dir; eu.tonto = ou.tonto = 0;
    } else if (dirIn && eu.tonto <= 0 && !eu.faz) { eu.x += dirIn * DIF.PE_V * (quem === 'bebe' ? 0.85 : 1) * dt; eu.dir = dirIn; eu.anda += dt * 11; }
    eu.x = clamp(eu.x, 50, larg - 50);
    const alvo = eu.x - eu.dir * 75, d = alvo - ou.x;
    if (ar) { /* lá dentro vão os dois juntos */ }
    else if (Math.abs(d) > 10 && ou.tonto <= 0) { ou.x += Math.sign(d) * Math.min(Math.abs(d), DIF.PE_V * 1.1 * dt); ou.dir = Math.sign(d); ou.anda += dt * 11; }
    else if (Math.abs(eu.x - ou.x) > 4) ou.dir = Math.sign(eu.x - ou.x);
    ou.x = clamp(ou.x, 40, larg - 40);
    escalaPe();
    const meio = G.W / 2 / kPe;
    let alvoCam = eu.x;
    if (larg * kPe <= G.W) alvoCam = larg / 2; else alvoCam = clamp(alvoCam, meio, larg - meio);
    camx += (alvoCam - camx) * Math.min(1, dt * 5);
    if (larg * kPe > G.W) camx = clamp(camx, meio, larg - meio);
    if (carregou('acao')) fazAcao();
  }
  function escalaPe() {
    kPe = Math.min(G.H / 600, G.W / 520);
    kPe = clamp(kPe, 0.45, 1.7);
    oyPe = Math.max(0, (G.H - 600 * kPe) * 0.7);
  }
  function aEcra(wx, wy) { return { x: (wx - camx) * kPe + G.W / 2, y: wy * kPe + oyPe }; }
  function doEcra(px, py) { return { x: camx + (px - G.W / 2) / kPe, y: (py - oyPe) / kPe }; }

  function atualizaDentro(dt) {
    andaPe(dt, DENTRO_LEN);
    disparaPe(dt); atualizaTirosDentro(dt, DENTRO_LEN);
    const ac = acaoAtual(), chave = ac ? ac.o : null;
    if (chave === 'volante' && chave !== ultimaAcao) diz('O volante! Carrega no botão verde para conduzir.');
    ultimaAcao = chave;
    luzes = Math.max(0, luzes - dt);
    nave.vx *= Math.exp(-dt); nave.vy *= Math.exp(-dt);
    nave.x += nave.vx * dt; nave.y += nave.vy * dt;
    maus.forEach(function (mm) { mm.x += (mm.x - nave.x) * dt * 0.2; mm.y += (mm.y - nave.y) * dt * 0.2; });
  }
  function atualizaMae(dt) {
    andaPe(dt, MAE_LEN);
    disparaPe(dt); atualizaTirosDentro(dt, MAE_LEN);
    atualizaBrinca(dt);
    const ac = acaoAtual(), chave = ac ? ac.o : null;
    if (chave && chave !== ultimaAcao) {
      const dica = { escorrega: 'O escorrega! Carrega no botão verde.', trampolim: 'O trampolim! Vamos saltar?', bolas: 'A piscina de bolas!', gelado: 'A máquina de gelados!', cidade: 'A porta da rua! Vamos à cidade?' }[chave];
      if (dica) diz(dica);
    }
    ultimaAcao = chave;
    if (sono > 0) {
      sono -= dt;
      if (sono <= 0) { sono = 0; banner('☀️ Bom dia!', 2000); diz('Bom dia! Dormimos muito bem.', true); estrelas(1); sfx('tada'); nave.escudo = DIF.ESCUDO; }
    }
  }
  function dormir() {
    if (sono > 0) return;
    sono = 3.2; stats.dormidas++;
    sfx('uuu');
    diz('Boa noite, piloto! Boa noite, bebé!', true);
  }

  /* ---------------- PLANETA DE NEVE ---------------- */
  function chaoN(x) {
    const w = clamp((x - 420) / 320, 0, 1);
    return CHAO + (38 * Math.sin(x / 420) + 22 * Math.sin(x / 170 + 1.3)) * w;
  }
  /* disparar a pé (dentro das naves e na neve): o piloto usa a pistola escolhida,
     o bebé atira bolinhas da Força. São raios de luz de brincar. */
  function disparaPe(dt) {
    const eu = ped[quem];
    nave.cd -= dt;
    if (carregou('arma') && quem === 'piloto') {
      arma = (arma + 1) % ARMAS.length; stats.armas++; nave.cd = 0.15;
      sfx('clic'); sfx('pop');
      diz(['Pistola pequena! Dispara depressa.', 'Pistola média!', 'Pistola comprida! Vai muito longe.'][arma], true);
    }
    const ar = modo === 'neve' && neve.andador.montado ? neve.andador : null;
    if (ar && segura('fogo') && nave.cd <= 0) {
      nave.cd = 0.35;
      tirosPe.push({ x: ar.x + ar.dir * 120, dir: ar.dir, t: 0, forca: false, v: 1100, vida: 1.3, dano: 3, comp: 70, gros: 14, cor: '#48cae4', alto: 250 });
      stats.tiros++; sfx('zap');
      return;
    }
    if (segura('fogo') && nave.cd <= 0 && eu.tonto <= 0) {
      const A = ARMAS[arma];
      const bebe = quem === 'bebe';
      nave.cd = bebe ? 0.42 : A.cd;
      tirosPe.push({ x: eu.x + eu.dir * (bebe ? 20 : 30 + A.cano * ESC * 0.6), dir: eu.dir, t: 0, forca: bebe, v: bebe ? 640 : A.v, vida: bebe ? 0.75 : A.vida,
        dano: bebe ? 1 : A.dano, comp: A.comp, gros: A.grossura, cor: A.cor });
      stats.tiros++;
      sfx(bebe ? 'magia' : (arma === 2 ? 'zap' : 'pew'));
    }
  }
  // dentro das naves os raios voam até à parede e fazem faíscas
  function atualizaTirosDentro(dt, larg) {
    for (let i = tirosPe.length - 1; i >= 0; i--) {
      const s = tirosPe[i];
      s.t += dt; s.x += s.dir * s.v * dt;
      if (s.x < 20 || s.x > larg - 20) { tijolos(clamp(s.x, 20, larg - 20), CHAO - 56, 3, [s.forca ? '#b7e4c7' : s.cor, '#ffffff'], 120); sfx('ping'); tirosPe.splice(i, 1); continue; }
      if (s.t > s.vida) tirosPe.splice(i, 1);
    }
  }
  function desenhaTirosPe(c) {
    tirosPe.forEach(function (s) {
      const sy = chaoDe(s.x) - (s.alto || 56);
      if (s.forca) { circ(c, s.x, sy, 14, 'rgba(183,228,199,0.5)'); circ(c, s.x, sy, 8, '#b7e4c7'); return; }
      const L = s.comp, g = s.gros;
      c.globalAlpha = 0.45; c.fillStyle = s.cor; rr(c, s.x - L / 2 - 4, sy - g / 2 - 4, L + 8, g + 8, (g + 8) / 2); c.fill();
      c.globalAlpha = 1; rr(c, s.x - L / 2, sy - g / 2, L, g, g / 2); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(s.x - L / 2 + 4, sy - 1.5, L - 8, 3);
    });
  }
  function desenhaArma(c, i, esc) {
    const A = ARMAS[i];
    c.fillStyle = '#495057'; c.fillRect(0, -3, A.cano * esc, 6 * esc);
    c.fillStyle = '#343a40'; c.fillRect(0, 2 * esc, 6 * esc, 8 * esc);
    if (i === 2) { c.fillStyle = '#6c757d'; c.fillRect(-8 * esc, -1, 10 * esc, 5 * esc); c.fillRect(A.cano * esc * 0.35, -6 * esc, 10 * esc, 4 * esc); }
    if (i >= 1) { c.fillStyle = '#adb5bd'; c.fillRect(A.cano * esc * 0.2, -3, 4 * esc, 6 * esc); }
    c.fillStyle = A.cor; c.fillRect(A.cano * esc - 3 * esc, -3.5, 4 * esc, 7 * esc);
  }

  function atualizaNeve(dt) {
    andaPe(dt, NEVE_LEN);
    if (fade) return;
    const eu = ped[quem];
    nave.forcaCd = Math.max(0, nave.forcaCd - dt);
    nave.forcaT = Math.max(0, nave.forcaT - dt);
    disparaPe(dt);
    if (carregou('forca')) {
      if (nave.forcaCd > 0) sfx('boing');
      else {
        nave.forcaCd = DIF.FORCA_CD; nave.forcaT = 1.2; stats.forcas++;
        sfx('magia'); abana(0.2); diz('A Força do bebé!', true);
        const meio = G.W / 2 / kPe + 60;
        neve.robos.forEach(function (r) { if (r.estado === 'mau' && Math.abs(r.x - camx) < meio) { r.tonto = 1.5; acertaRobo(r, 2); } });
        const an = neve.andador;
        if (an.estado === 'mau' && Math.abs(an.x - camx) < meio + 150) { an.tonto = 1.5; acertaAndador(3); }
        bolas = [];
      }
    }
    for (let i = tirosPe.length - 1; i >= 0; i--) {
      const s = tirosPe[i];
      s.t += dt; s.x += s.dir * s.v * dt;
      let bateu = false;
      const dano = s.dano || 1;
      for (let j = 0; j < neve.robos.length && !bateu; j++) {
        const r = neve.robos[j];
        if (r.estado === 'mau' && Math.abs(r.x - s.x) < 28) { bateu = true; acertaRobo(r, dano); }
      }
      const an = neve.andador;
      if (!bateu && an.estado === 'mau' && Math.abs(an.x - s.x) < 150) { bateu = true; acertaAndador(dano); tijolos(s.x, chaoN(s.x) - 60, 2, ['#5c5f66', '#e63946'], 120); }
      if (bateu || s.t > s.vida) tirosPe.splice(i, 1);
    }
    // robôs
    let filaAmigos = 0;
    neve.robos.forEach(function (r) {
      r.flash = Math.max(0, r.flash - dt); r.tonto = Math.max(0, r.tonto - dt);
      r.t += dt;
      const dx = eu.x - r.x;
      if (r.estado === 'mau') {
        if (r.tonto > 0) return;
        if (Math.abs(dx) < 820) {
          r.dir = Math.sign(dx) || 1;
          if (Math.abs(dx) > 340) { r.x += r.dir * 70 * dt; r.anda += dt * 8; }
          r.cd -= dt;
          if (r.cd <= 0 && Math.abs(dx) < 720) { r.cd = rnd(2.8, 4.2); lanca(r.x + r.dir * 30, chaoN(r.x) - 68, eu.x, false); }
        } else {
          r.x += r.dir * 30 * dt; r.anda += dt * 4;
          if (Math.abs(r.x - r.casa) > 90) r.dir = -Math.sign(r.x - r.casa);
        }
      } else if (r.estado === 'partido') {
        if (r.t > 1.6) {
          r.estado = 'amigo'; r.t = 0; stats.robos++;
          tijolos(r.x, chaoN(r.x) - 40, 6, ['#ffffff', '#8ecae6'], 140);
          sfx('monta'); estrelas(1);
          texto('Olá! Sou amigo!', r.x, chaoN(r.x) - 110, '#ffffff');
          if (stats.robos === 1) diz('O robô montou-se outra vez e agora é nosso amigo!', true);
        }
      } else {
        filaAmigos++;
        r.fila = filaAmigos;
        const alvo = ped[outroDe(quem)].x - eu.dir * (60 + 55 * r.fila);
        const d = alvo - r.x;
        if (Math.abs(d) > 12) { r.x += Math.sign(d) * Math.min(Math.abs(d), 250 * dt); r.dir = Math.sign(d); r.anda += dt * 9; }
        else r.dir = eu.dir;
      }
      r.x = clamp(r.x, 40, NEVE_LEN - 40);
    });
    // o andador gigante
    const an = neve.andador;
    an.flash = Math.max(0, an.flash - dt); an.tonto = Math.max(0, an.tonto - dt); an.t += dt;
    if (an.estado === 'mau' && an.tonto <= 0) {
      const dx = eu.x - an.x;
      an.x += an.dir * 40 * dt; an.anda += dt * 2.5;
      if (an.x < 3450) an.dir = 1; if (an.x > 3950) an.dir = -1;
      an.cd -= dt;
      if (an.cd <= 0 && Math.abs(dx) < 900) { an.cd = rnd(2.6, 3.6); lanca(an.x + Math.sign(dx) * 120, chaoN(an.x) - 290, eu.x, true); }
    } else if (an.estado === 'partido' && an.t > 2.2) {
      an.estado = 'amigo'; an.t = 0; stats.andador++;
      tijolos(an.x, chaoN(an.x) - 200, 24, ['#ffffff', '#8ecae6', '#ffd166'], 260);
      sfx('tada'); estrelas(5);
      banner('🕷️ O robô-aranha gigante é nosso amigo!', 2800);
      diz('O robô-aranha gigante montou-se outra vez e agora é nosso amigo!', true);
    }
    // bolas dos mauzões (vão em arco e caem na neve)
    for (let i = bolas.length - 1; i >= 0; i--) {
      const b = bolas[i];
      b.t += dt; b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const ey = chaoN(eu.x);
      if (an.montado && Math.abs(b.x - an.x) < 170 && b.y > chaoN(an.x) - 330) {
        bolas.splice(i, 1); sfx('boing'); texto('Boing!', b.x, b.y - 20, '#ffffff'); continue;
      }
      if (!an.montado && Math.abs(b.x - eu.x) < (b.grande ? 44 : 30) && b.y > ey - 110 && b.y < ey + 6 && eu.tonto <= 0) {
        bolas.splice(i, 1);
        eu.tonto = 0.9; sfx('boing'); abana(0.15);
        tijolos(eu.x, ey - 30, 5, ['#ffffff', '#dff3ff'], 160);
        texto('Ups! Neve!', eu.x, ey - 100, '#ffffff');
        continue;
      }
      if (b.y > chaoN(b.x) || b.t > 4) { tijolos(b.x, chaoN(b.x) - 4, 3, ['#ffffff', '#ffb3c1'], 90); bolas.splice(i, 1); }
    }
    // fofinhos e bonecos de neve
    neve.fofinhos.forEach(function (f) {
      f.fase += dt; f.ri = Math.max(0, f.ri - dt);
      f.salto = Math.max(0, f.salto - dt);
      if (Math.sin(f.fase * 2.2) > 0.6) { f.x += f.dir * 50 * dt; }
      if (Math.abs(f.x - f.casa) > 70) f.dir = -Math.sign(f.x - f.casa);
      f.y = Math.abs(Math.sin(f.fase * 5)) * (f.salto > 0 ? 60 : 10);
    });
    neve.bonecos.forEach(function (b) { b.acena = Math.max(0, b.acena - dt); });
    // a bandeira
    if (!neve.bandeira && eu.x > BANDEIRA - 60) {
      neve.bandeira = true; stats.bandeira++;
      estrelas(3); sfx('tada');
      const faltam = neve.robos.filter(function (r) { return r.estado !== 'amigo'; }).length + (an.estado !== 'amigo' ? 1 : 0);
      banner('🚩 Chegámos à bandeira!', 2600);
      diz(faltam ? 'Chegámos à bandeira! Ainda há robôs dos mauzões lá atrás.' : 'Chegámos à bandeira! O planeta de neve está salvo!', true);
    }
    if (!neve.salvo && neve.robos.every(function (r) { return r.estado === 'amigo'; }) && an.estado === 'amigo') {
      neve.salvo = true; estrelas(3);
      banner('❄️ Planeta de neve salvo! ❄️', 3000);
    }
    const ac = acaoAtual(), chave = ac ? ac.o : null;
    if (chave === 'descolar' && ultimaAcao !== 'descolar' && stats.tempo > 3) diz('A nossa nave! Carrega no foguetão para voltar ao espaço.');
    ultimaAcao = chave;
  }
  /* entrar na aranha gigante (pedido do Isaac: "e nós podíamos entrar na aranha gigante").
     Quando ela já é amiga, o 🕷️ põe o piloto e o bebé lá dentro, na janela da cúpula: as setas
     fazem-na andar, o 🔫 dispara raios grandes pelos olhos e as bolas dos mauzões fazem boing. */
  function entraAranha() {
    const ar = neve.andador;
    ar.montado = true; ar.t = 0; stats.aranha++;
    sfx('monta'); abana(0.15);
    banner('🕷️ Dentro da aranha gigante!', 2400);
    diz('Entrámos na aranha gigante! Anda com as setas e dispara raios!', true);
  }
  function saiAranha() {
    const ar = neve.andador;
    ar.montado = false;
    ped.piloto.x = clamp(ar.x + 190, 60, NEVE_LEN - 60); ped.bebe.x = ped.piloto.x - 70; ped.piloto.dir = ped.bebe.dir = 1;
    sfx('door'); diz('Saímos da aranha. Até já, aranha!', true);
  }

  function lanca(x, y, tx, grande) {
    const T = grande ? 1.4 : 1.15;
    const ty = chaoN(tx) - 40;
    bolas.push({ x: x, y: y, vx: (tx - x) / T + rnd(-30, 30), vy: (ty - y - 0.5 * 520 * T * T) / T, t: 0, grande: grande });
  }
  function acertaRobo(r, n) {
    if (r.estado !== 'mau') return;
    r.hp -= n; r.flash = 0.15; stats.acertos++; sfx('pop');
    if (r.hp > 0) return;
    r.estado = 'partido'; r.t = 0;
    tijolos(r.x, chaoN(r.x) - 40, 12, ['#3a3d42', '#5c5f66', '#e63946'], 240);
    sfx('desmonta'); abana(0.12);
  }
  function acertaAndador(n) {
    const an = neve.andador;
    if (an.estado !== 'mau') return;
    an.hp -= n; an.flash = 0.15; stats.acertos++; sfx('pop');
    if (an.hp > 0) { if (an.hp === 6) diz('O robô-aranha está quase! Continua!'); return; }
    an.estado = 'partido'; an.t = 0;
    tijolos(an.x, chaoN(an.x) - 220, 40, ['#3a3d42', '#5c5f66', '#e63946', '#8d99ae'], 380);
    sfx('desmonta'); abana(0.5);
    diz('O robô-aranha desfez-se em Legos!', true);
  }

  /* ---------------- tocar no mundo ---------------- */
  function toqueNoMundo(p) {
    if (modo === 'espaco') {
      const k = kEspaco();
      const wx = nave.x + (p.x - G.W / 2) / k, wy = nave.y + (p.y - G.H / 2) / k;
      if (dist(wx, wy, planeta.x, planeta.y) < planeta.r) { autoPara(planeta.x - planeta.r - 120, planeta.y, 'o planeta de neve'); return; }
      for (let i = 0; i < casas.length; i++) {
        const cs = casas[i];
        if (Math.abs(wx - cs.x) < HW && Math.abs(wy - cs.y) < HH && cs.amiga) { autoPara(cs.x + HW + 120, cs.y, cs.nome); return; }
      }
      return;
    }
    escalaPe();
    const w = doEcra(p.x, p.y);
    if (modo === 'dentro') {
      if (w.x > 60 && w.x < 230 && w.y > 160 && w.y < CHAO) { sfx('vroom'); abana(0.15); tijolos(140, 300, 6, ['#8ecae6', '#ffffff'], 160); texto('VRUUM!', 140, 200, '#8ecae6'); }
      else if (w.x > 270 && w.x < 430 && w.y > 230 && w.y < CHAO) { sfx('uuu'); texto('Zzz...', 350, 240, '#ffffff'); }
      else if (w.x > 470 && w.x < 610 && w.y > 230 && w.y < CHAO) { sfx('giggle'); texto('Hihi!', 540, 250, '#b7e4c7'); ped.bebe.tonto = 0; }
      else if (w.x > 640 && w.x < 780 && w.y > 330 && w.y < CHAO) { sfx('monta'); tijolos(710, 360, 8, ['#e63946', '#ffd166', '#219ebc', '#52b788'], 220); }
      else if (Math.abs(w.x - 990) < 45 && w.y > 250 && w.y < 340) { sfx('door'); muda(entraCockpit); }
      else if (w.x > 820 && w.y > 300 && w.y < CHAO) { luzes = 1.5; sfx('beep'); texto('Bip bip!', 900, 300, '#ffd166'); }
      else if (w.x > 800 && w.y < 300) { sfx('ping'); texto('Espaço!', 980, 200, '#ffffff'); }
      return;
    }
    if (modo === 'mae') {
      if (toqueBrinca(w)) return;
      if (w.x > 1080 && w.x < 1420 && w.y > 150 && w.y < 360) { mapaAberto = true; stats.mapa++; sfx('pop'); return; }
      if (w.x > 2500 && w.x < 2900 && w.y > 300 && w.y < CHAO + 20) {
        toys.push({ x: w.x, n: 3 + Math.floor(Math.random() * 4), cor: Math.floor(Math.random() * 4) });
        if (toys.length > 12) toys.shift();
        sfx('monta'); return;
      }
      if (w.x > 1500 && w.x < 2050) { sfx('giggle'); texto(['Olá!', 'Obrigado!', 'Que bom!', 'Bolo!'][Math.floor(Math.random() * 4)], w.x, w.y - 40, '#ffffff'); return; }
      if (w.x > 2100 && w.x < 2480 && w.y > 300) { dormir(); return; }
      return;
    }
    if (modo === 'cidade') {
      const bs = blocosVisiveis();
      for (let k = 0; k < bs.length; k++) {
        const b = bs[k], lj = b.loja;
        if (lj && w.x > lj.x - 10 && w.x < lj.x + 200 && w.y > CHAO - 190 && w.y < CHAO + 20) {
          const L = LOJAS[lj.tipo];
          sfx('nham'); texto(L.ic + ' ' + L.fala, lj.x + 95, CHAO - 210, '#ffffff'); diz(L.fala, true);
          tijolos(lj.x + 95, CHAO - 120, 5, [L.cor, '#ffffff', '#ffd166'], 160);
          if (!lj.visitada) { lj.visitada = true; stats.lojas++; estrelas(1); }
          return;
        }
        for (let j = 0; j < b.pessoas.length; j++) {
          const p = b.pessoas[j], px = posPessoa(p);
          if (Math.abs(w.x - px) < 40 && w.y > CHAO - 130) { p.ola = 1.6; sfx('giggle'); texto(['Olá!', 'Bem-vindos!', 'Que nave tão bonita!', 'Olá, bebé!'][j % 4], px, CHAO - 140, '#ffffff'); return; }
        }
      }
      return;
    }
    if (modo === 'neve') {
      for (let i = 0; i < neve.bonecos.length; i++) {
        const b = neve.bonecos[i];
        if (Math.abs(w.x - b.x) < 70 && w.y > chaoN(b.x) - 170) { b.acena = 2; sfx('giggle'); texto('Olá!', b.x, chaoN(b.x) - 180, '#ffffff'); return; }
      }
      for (let i = 0; i < neve.fofinhos.length; i++) {
        const f = neve.fofinhos[i];
        if (Math.abs(w.x - f.x) < 60 && w.y > chaoN(f.x) - 120) { f.salto = 1.2; f.ri = 1.2; sfx('hop'); return; }
      }
    }
  }
  function autoPara(x, y, nome) {
    nave.auto = { x: clamp(x, 100, MUNDO - 100), y: clamp(y, 100, MUNDO - 100), nome: nome };
    stats.autopiloto++;
    sfx('beep');
    diz('Piloto automático' + (nome ? ' para ' + nome : '') + '!', true);
  }

  /* ---------------- o mapa ---------------- */
  function rectMapa() {
    const top = sa.t + 90, bot = sa.b + 24, lad = Math.max(sa.l, sa.r) + 20;
    const s = Math.min((G.W - 2 * lad) / MUNDO, (G.H - top - bot) / MUNDO);
    const w = MUNDO * s;
    return { x: (G.W - w) / 2, y: top + ((G.H - top - bot) - w) / 2, s: s, w: w };
  }
  function toqueMapa(p) {
    const b = botoes.find(function (x) { return x.nome === 'mapa'; });
    if (b && dist(p.x, p.y, b.x, b.y) <= b.r * 1.2) { mapaAberto = false; sfx('pop'); return; }
    const m = rectMapa();
    if (p.x < m.x || p.x > m.x + m.w || p.y < m.y || p.y > m.y + m.w) { mapaAberto = false; return; }
    const wx = (p.x - m.x) / m.s, wy = (p.y - m.y) / m.s;
    mapaVai(wx, wy);
  }
  function mapaVai(wx, wy) {
    if (!noEspaco()) { diz('Primeiro temos de voltar para a nave!', true); mapaAberto = false; return; }
    let nome = null, tx = wx, ty = wy;
    if (dist(wx, wy, planeta.x, planeta.y) < planeta.r + 300) { tx = planeta.x - planeta.r - 140; ty = planeta.y; nome = 'o planeta de neve'; }
    casas.forEach(function (cs) {
      if (Math.abs(wx - cs.x) < HW + 250 && Math.abs(wy - cs.y) < HH + 250) {
        nome = cs.nome;
        if (cs.amiga) { tx = cs.x + HW + 140; ty = cs.y; } else { tx = cs.x; ty = cs.y + HH + 420; }
      }
    });
    autoPara(tx, ty, nome);
    mapaAberto = false;
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  function kEspaco() { return clamp(Math.min(G.W, G.H) / 650, 0.55, 1.1); }

  S.draw = function (c, t) {
    t = t || tempo;
    if (!botoes.length) layout();
    if (modo === 'espaco') desenhaEspaco(c, t);
    else if (modo === 'dentro') desenhaDentro(c, t);
    else if (modo === 'mae') desenhaMae(c, t);
    else if (modo === 'neve') desenhaNeve(c, t);
    else if (modo === 'cidade') desenhaCidade(c, t);
    else if (modo === 'cockpit') desenhaCockpit(c, t);
    if (mapaAberto) desenhaMapa(c, t);
    desenhaHud(c, t);
    desenhaBotoes(c, t);
    if (fade) {
      const a = 1 - Math.abs(fade.t / (fade.dur / 2) - 1);
      c.fillStyle = 'rgba(5,8,25,' + clamp(a, 0, 1) + ')'; c.fillRect(0, 0, G.W, G.H);
    }
  };

  function fundoEstrelado(c, ox, oy, t) {
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#070b24'); g.addColorStop(1, '#141a46');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    estrelasFundo.forEach(function (camada, l) {
      const f = 0.08 + l * 0.12, T = 900;
      c.fillStyle = '#ffffff';
      camada.forEach(function (s) {
        const x = ((s.x * T - ox * f) % T + T) % T, y = ((s.y * T - oy * f) % T + T) % T;
        for (let ix = x; ix < W; ix += T) for (let iy = y; iy < H; iy += T) {
          c.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + s.b * 9));
          c.fillRect(ix, iy, s.r, s.r);
        }
      });
    });
    c.globalAlpha = 1;
  }

  function desenhaEspaco(c, t) {
    const k = kEspaco();
    fundoEstrelado(c, nave.x, nave.y, t);
    c.save();
    c.translate(G.W / 2, G.H / 2); c.scale(k, k); c.translate(-nave.x, -nave.y);
    // nebulosas
    [[2000, 2000, '#7b2cbf'], [5200, 3600, '#0077b6'], [1500, 6000, '#c9184a']].forEach(function (n) {
      const gr = c.createRadialGradient(n[0], n[1], 0, n[0], n[1], 1300);
      gr.addColorStop(0, n[2] + '44'); gr.addColorStop(1, n[2] + '00');
      c.fillStyle = gr; c.fillRect(n[0] - 1300, n[1] - 1300, 2600, 2600);
    });
    // borda do espaço
    c.strokeStyle = 'rgba(142,202,230,0.25)'; c.lineWidth = 8; c.setLineDash([40, 30]);
    c.strokeRect(0, 0, MUNDO, MUNDO); c.setLineDash([]);
    desenhaPlaneta(c, planeta.x, planeta.y, planeta.r, t);
    asteroides.forEach(function (a) { desenhaAsteroide(c, a); });
    casas.forEach(function (cs) { desenhaCasaTopo(c, cs, t); });
    capsulas.forEach(function (cp) { desenhaCapsula(c, cp, t); });
    pecas.forEach(function (p) { desenhaPeca(c, p); });
    balas.forEach(function (b) {
      c.save(); c.translate(b.x, b.y); c.rotate(b.a);
      c.fillStyle = '#8ecae6'; rr(c, -18, -3.5, 36, 7, 3.5); c.fill();
      c.fillStyle = '#ffffff'; rr(c, -12, -1.5, 24, 3, 1.5); c.fill();
      c.restore();
    });
    balasMau.forEach(function (b) {
      circ(c, b.x, b.y, 11, 'rgba(230,57,70,0.35)'); circ(c, b.x, b.y, 7, '#e63946'); circ(c, b.x - 2, b.y - 2, 3, '#ffb3c1');
    });
    maus.forEach(function (mm) { desenhaMau(c, mm, t); });
    desenhaNaveTopo(c, nave, t);
    if (nave.auto) {
      c.strokeStyle = 'rgba(255,214,10,0.8)'; c.lineWidth = 5; c.setLineDash([18, 14]);
      c.beginPath(); c.moveTo(nave.x, nave.y); c.lineTo(nave.auto.x, nave.auto.y); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(nave.auto.x, nave.auto.y); c.rotate(t);
      c.strokeStyle = '#ffd60a'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke(); c.restore();
    }
    textos.forEach(function (tx) { desenhaTexto(c, tx, 1 / k); });
    c.restore();
    // setas na borda para as casas, o planeta e as naves-mãe
    setasBorda(c, k, t);
    // joystick
    if (!mapaAberto) {
      const cx = joy.on ? joy.cx : joy.rx, cy = joy.on ? joy.cy : joy.ry;
      c.globalAlpha = joy.on ? 0.55 : 0.32;
      circ(c, cx, cy, joy.R, 'rgba(255,255,255,0.25)');
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, joy.R, 0, TAU); c.stroke();
      circ(c, cx + joy.dx * joy.R * 0.7, cy + joy.dy * joy.R * 0.7, joy.R * 0.42, '#ffffff');
      c.globalAlpha = 1;
      if (!joy.on && stats.tempo < 8) {
        c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(joy.R * 0.3) + 'px sans-serif'; c.textAlign = 'center';
        c.fillText('👆 voar', cx, cy - joy.R - 12);
      }
    }
  }

  function setasBorda(c, k, t) {
    const alvos = [{ x: planeta.x, y: planeta.y, ic: '❄️' }];
    casas.forEach(function (cs) { alvos.push({ x: cs.x, y: cs.y, ic: cs.amiga ? '🏠' : '😠' }); });
    const W = G.W, H = G.H, mg = 46;
    alvos.forEach(function (a) {
      const sx = (a.x - nave.x) * k + W / 2, sy = (a.y - nave.y) * k + H / 2;
      if (sx > -40 && sx < W + 40 && sy > -40 && sy < H + 40) return;
      const ang = Math.atan2(sy - H / 2, sx - W / 2);
      const ex = clamp(W / 2 + Math.cos(ang) * W, sa.l + mg, W - sa.r - mg), ey = clamp(H / 2 + Math.sin(ang) * H, sa.t + mg + 150, H - sa.b - 170);
      c.save(); c.translate(ex, ey);
      c.globalAlpha = 0.75 + 0.25 * Math.sin(t * 4);
      circ(c, 0, 0, 22, 'rgba(10,14,40,0.7)');
      c.rotate(ang); c.fillStyle = '#ffd60a';
      c.beginPath(); c.moveTo(30, 0); c.lineTo(18, -9); c.lineTo(18, 9); c.closePath(); c.fill();
      c.rotate(-ang);
      c.fillStyle = '#ffffff'; c.font = '22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(a.ic, 0, 1);
      c.restore();
    });
    c.globalAlpha = 1; c.textBaseline = 'alphabetic';
  }

  function desenhaTexto(c, tx, esc) {
    const a = 1 - tx.age / tx.life;
    c.save(); c.globalAlpha = clamp(a * 1.5, 0, 1);
    c.font = 'bold ' + Math.round(26 * (esc || 1)) + 'px sans-serif'; c.textAlign = 'center';
    c.lineWidth = 5 * (esc || 1); c.strokeStyle = 'rgba(0,0,0,0.55)'; c.strokeText(tx.t, tx.x, tx.y);
    c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, tx.y);
    c.restore();
  }

  function desenhaPeca(c, p) {
    const a = clamp((p.life - p.t) / 0.4, 0, 1);
    c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.a);
    c.fillStyle = p.cor; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    c.fillRect(-p.w / 4 - 3, -p.h / 2 - 4, 6, 4); c.fillRect(p.w / 4 - 3, -p.h / 2 - 4, 6, 4);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.5; c.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
    c.restore();
  }

  function desenhaPlaneta(c, x, y, r, t) {
    const gr = c.createRadialGradient(x, y, r * 0.8, x, y, r * 1.35);
    gr.addColorStop(0, 'rgba(180,230,255,0.45)'); gr.addColorStop(1, 'rgba(180,230,255,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * 1.35, 0, TAU); c.fill();
    const g2 = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.6, '#dff3ff'); g2.addColorStop(1, '#8ecae6');
    c.fillStyle = g2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    for (let i = 0; i < 14; i++) {
      const a = semente(i, 9) * TAU + t * 0.03, d = semente(i, 8) * r * 0.85;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      c.fillStyle = i % 3 ? 'rgba(144,190,220,0.5)' : '#2d6a4f';
      if (i % 3) { c.beginPath(); c.arc(px, py, 18 + semente(i, 7) * 40, 0, TAU); c.fill(); }
      else { c.beginPath(); c.moveTo(px, py - 26); c.lineTo(px - 14, py + 8); c.lineTo(px + 14, py + 8); c.closePath(); c.fill(); }
    }
    c.restore();
    c.fillStyle = '#ffffff'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center';
    c.fillText('❄️', x, y - r - 30);
  }

  function desenhaAsteroide(c, a) {
    c.save(); c.translate(a.x, a.y); c.rotate(a.a);
    c.fillStyle = '#6c5f5b'; c.strokeStyle = '#3e3532'; c.lineWidth = 4;
    c.beginPath();
    a.pts.forEach(function (r, i) { const an = i / a.pts.length * TAU; if (i) c.lineTo(Math.cos(an) * r, Math.sin(an) * r); else c.moveTo(Math.cos(an) * r, Math.sin(an) * r); });
    c.closePath(); c.fill(); c.stroke();
    circ(c, a.r * 0.2, -a.r * 0.15, a.r * 0.2, '#574b47');
    c.restore();
  }

  /* a nossa nave vista de cima (aponta para a direita) */
  function desenhaNaveTopo(c, n, t) {
    c.save(); c.translate(n.x, n.y); c.rotate(n.a);
    const pisca = n.inv > 0 && Math.floor(t * 14) % 2 === 0;
    if (pisca) c.globalAlpha = 0.45;
    // chamas
    const v = Math.hypot(n.vx, n.vy) / DIF.VMAX;
    const fl = 18 + v * 36 + Math.sin(t * 40) * 4;
    [-16, 16].forEach(function (oy) {
      const gr = c.createLinearGradient(-50, 0, -50 - fl, 0);
      gr.addColorStop(0, '#caf0f8'); gr.addColorStop(1, 'rgba(0,180,255,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(-48, oy - 7); c.lineTo(-48 - fl, oy); c.lineTo(-48, oy + 7); c.closePath(); c.fill();
    });
    // asas
    c.fillStyle = '#f1f3f5'; c.strokeStyle = '#8d99ae'; c.lineWidth = 3;
    [-1, 1].forEach(function (s) {
      c.beginPath(); c.moveTo(12, 10 * s); c.lineTo(-20, 52 * s); c.lineTo(-44, 52 * s); c.lineTo(-30, 10 * s); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f77f00'; c.fillRect(-36, 40 * s - 4, 18, 8); c.fillStyle = '#f1f3f5';
      c.fillStyle = '#adb5bd'; c.fillRect(-22, 52 * s - 4, 36, 8); c.fillStyle = '#f1f3f5';   // canhões
      circ(c, -14, 28 * s, 3.5, '#dee2e6'); circ(c, -26, 30 * s, 3.5, '#dee2e6'); c.fillStyle = '#f1f3f5';
    });
    // corpo
    c.fillStyle = '#ffffff'; c.strokeStyle = '#8d99ae';
    c.beginPath(); c.moveTo(52, 0); c.lineTo(30, -14); c.lineTo(-48, -16); c.lineTo(-48, 16); c.lineTo(30, 14); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f77f00'; c.fillRect(-40, -3, 52, 6);
    for (let i = 0; i < 4; i++) { circ(c, -36 + i * 12, -9, 3, '#e9ecef'); circ(c, -36 + i * 12, 9, 3, '#e9ecef'); }
    // cockpit com o piloto e o bebé
    c.fillStyle = '#48cae4'; c.beginPath(); c.ellipse(22, 0, 14, 10, 0, 0, TAU); c.fill();
    circ(c, 24, -4, 4.5, '#ffffff'); circ(c, 18, 5, 4, '#74c69d');
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(26, -5, 5, 2.5, -0.4, 0, TAU); c.fill();
    c.globalAlpha = 1;
    // escudo
    if (n.inv > 0 || n.forcaT > 0) {
      c.strokeStyle = n.forcaT > 0 ? 'rgba(149,213,178,0.8)' : 'rgba(142,202,230,0.7)'; c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, 66 + (n.forcaT > 0 ? (1.2 - n.forcaT) * 260 : 0), 0, TAU); c.stroke();
    }
    c.restore();
    // a reparar
    if (n.conserto > 0) {
      for (let i = 0; i < 3; i++) {
        const a = t * 3 + i * TAU / 3, rx = n.x + Math.cos(a) * 70, ry = n.y + Math.sin(a) * 70;
        circ(c, rx, ry, 12, '#dee2e6'); circ(c, rx, ry - 3, 5, '#219ebc');
        if (Math.floor(t * 10 + i) % 2) circ(c, (rx + n.x) / 2, (ry + n.y) / 2, 5, '#ffd60a');
      }
      c.fillStyle = '#ffffff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('🔧', n.x, n.y - 80);
    }
  }

  function desenhaMau(c, mm, t) {
    c.save(); c.translate(mm.x, mm.y); c.rotate(mm.a);
    const fl = 12 + Math.sin(t * 35 + mm.x) * 4;
    c.fillStyle = 'rgba(255,120,80,0.8)';
    c.beginPath(); c.moveTo(-22, -6); c.lineTo(-22 - fl, 0); c.lineTo(-22, 6); c.closePath(); c.fill();
    c.fillStyle = mm.flash > 0 ? '#ffffff' : '#4a4e57'; c.strokeStyle = '#1f2125'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(34, 0); c.lineTo(-24, -30); c.lineTo(-12, 0); c.lineTo(-24, 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(20, 0); c.lineTo(-16, -20); c.lineTo(-12, -14); c.lineTo(12, 0); c.lineTo(-12, 14); c.lineTo(-16, 20); c.closePath(); c.fill();
    circ(c, 6, 0, 7, '#ff595e'); circ(c, 8, -2, 2.5, '#ffccd5');
    c.restore();
    if (mm.tonto > 0) {
      for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; c.fillStyle = '#ffd60a'; c.font = '18px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', mm.x + Math.cos(a) * 30, mm.y - 30 + Math.sin(a) * 8); }
    }
    if (mm.hp < DIF.MAU_HP) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(mm.x - 24, mm.y + 36, 48, 7); c.fillStyle = '#ffd166'; c.fillRect(mm.x - 24, mm.y + 36, 48 * mm.hp / DIF.MAU_HP, 7); }
  }

  function desenhaCapsula(c, cp, t) {
    c.save(); c.translate(cp.x, cp.y);
    circ(c, 0, 0, 18, 'rgba(200,240,255,0.5)');
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.stroke();
    circ(c, 0, 0, 9, '#ffd166'); c.fillStyle = '#e63946'; c.fillRect(-9, -5, 18, 4);
    c.fillStyle = '#1b1b1b'; c.fillRect(-4, 0, 2, 2); c.fillRect(2, 0, 2, 2);
    c.restore();
    c.fillStyle = '#ffffff'; c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText('👋', cp.x + 18, cp.y - 20 + Math.sin(t * 8) * 3);
  }

  const CORES_CASA = [
    { casco: '#f8f9fa', borda: '#adb5bd', faixa: '#f77f00', luz: '#48cae4' },
    { casco: '#e9ecef', borda: '#adb5bd', faixa: '#4cc9f0', luz: '#90e0ef' },
    { casco: '#fff8e7', borda: '#c9b79c', faixa: '#52b788', luz: '#b7e4c7' }
  ];
  function desenhaCasaTopo(c, cs, t) {
    c.save(); c.translate(cs.x, cs.y);
    const cor = cs.amiga ? CORES_CASA[cs.cor] : { casco: '#4a4e57', borda: '#1f2125', faixa: '#e63946', luz: '#ff595e' };
    // sombra
    c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, -HW + 20, -HH + 24, HW * 2, HH * 2, 90); c.fill();
    // casco
    c.fillStyle = cor.casco; c.strokeStyle = cor.borda; c.lineWidth = 8;
    c.beginPath();
    c.moveTo(HW, -HH * 0.5); c.lineTo(HW - 80, -HH); c.lineTo(-HW + 120, -HH); c.quadraticCurveTo(-HW, -HH, -HW, -HH + 110);
    c.lineTo(-HW, HH - 110); c.quadraticCurveTo(-HW, HH, -HW + 120, HH); c.lineTo(HW - 80, HH); c.lineTo(HW, HH * 0.5); c.closePath();
    c.fill(); c.stroke();
    // pinos de Lego
    for (let ix = -HW + 90; ix < HW - 100; ix += 56) for (let iy = -HH + 50; iy < HH - 30; iy += 56) {
      if (Math.abs(iy) < 60 && ix > -120 && ix < 120) continue;
      circ(c, ix, iy, 11, 'rgba(0,0,0,0.12)'); circ(c, ix - 1.5, iy - 1.5, 10, cor.casco);
    }
    // faixas
    c.fillStyle = cor.faixa; c.fillRect(-HW + 60, -10, HW * 2 - 160, 20);
    // torre de comando
    c.fillStyle = cor.casco; c.strokeStyle = cor.borda; c.lineWidth = 6;
    rr(c, -110, -80, 220, 160, 30); c.fill(); c.stroke();
    for (let i = 0; i < 5; i++) circ(c, -80 + i * 40, -40, 9, cor.luz);
    c.fillStyle = cor.faixa; c.fillRect(-90, 20, 180, 18);
    // hangar (à frente)
    c.fillStyle = cs.amiga ? '#1d3557' : '#1f2125'; c.fillRect(HW - 110, -60, 90, 120);
    for (let i = 0; i < 4; i++) circ(c, HW - 30, -45 + i * 30, 6, (Math.floor(t * 3 + i) % 2) ? cor.luz : '#264653');
    // geradores
    cs.geradores.forEach(function (g) {
      if (g.partido) {
        if (!cs.amiga) { circ(c, g.dx, g.dy, 30, '#2b2d42'); circ(c, g.dx, g.dy, 16, '#1b1b1b'); }
        return;
      }
      circ(c, g.dx, g.dy, 40, g.flash > 0 ? '#ffffff' : '#8d0a14');
      circ(c, g.dx, g.dy, 28, g.flash > 0 ? '#ffffff' : '#e63946');
      circ(c, g.dx - 8, g.dy - 8, 9, '#ffb3c1');
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(g.dx - 34, g.dy + 46, 68, 9);
      c.fillStyle = '#ffd166'; c.fillRect(g.dx - 34, g.dy + 46, 68 * g.hp / DIF.GERADOR_HP, 9);
    });
    c.restore();
    c.fillStyle = '#ffffff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center';
    c.fillText(cs.amiga ? '🏠' : '😠', cs.x, cs.y - HH - 30);
  }

  /* ---------- bonecos de Lego vistos de lado (y = pés) ---------- */
  function desenhaPiloto(c, x, y, dir, anda, t, tonto) {
    c.save(); c.translate(x, y); c.scale(dir * ESC, ESC);
    if (tonto > 0) c.rotate(Math.sin(t * 20) * 0.15);
    const p = Math.sin(anda) * 6;
    c.lineWidth = 2; c.strokeStyle = '#6c757d';
    // pernas
    c.fillStyle = '#f8f9fa';
    c.fillRect(-12 + p * 0.4, -28, 11, 28); c.strokeRect(-12 + p * 0.4, -28, 11, 28);
    c.fillRect(1 - p * 0.4, -28, 11, 28); c.strokeRect(1 - p * 0.4, -28, 11, 28);
    c.fillStyle = '#343a40'; c.fillRect(-13, -32, 26, 6);
    // tronco
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-15, -32); c.lineTo(15, -32); c.lineTo(12, -62); c.lineTo(-12, -62); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f77f00'; c.fillRect(-10, -52, 20, 4);
    c.fillStyle = '#adb5bd'; c.fillRect(-8, -45, 16, 3);
    // braço e pistola
    c.fillStyle = '#ffffff'; c.fillRect(6, -60, 9, 20); c.strokeRect(6, -60, 9, 20);
    c.save(); c.translate(10, -44); desenhaArma(c, arma == null ? 1 : arma, 1); c.restore();
    // capacete
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, -76, 14, Math.PI, 0); c.lineTo(14, -64); c.lineTo(-14, -64); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#0077b6'; rr(c, -2, -79, 16, 8, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(2, -78, 5, 2);
    c.fillStyle = '#f77f00'; c.fillRect(-12, -70, 8, 3);
    circ(c, -6, -92, 2.5, Math.floor(t * 2) % 2 ? '#ffd60a' : '#f77f00');
    c.strokeStyle = '#adb5bd'; c.beginPath(); c.moveTo(-6, -90); c.lineTo(-6, -84); c.stroke();
    c.restore();
  }
  function desenhaBebe(c, x, y, dir, anda, t, tonto, brilho) {
    c.save(); c.translate(x, y); c.scale(dir * ESC, ESC);
    if (tonto > 0) c.rotate(Math.sin(t * 20) * 0.15);
    const p = Math.sin(anda) * 3;
    if (brilho) { const g = c.createRadialGradient(0, -30, 4, 0, -30, 60); g.addColorStop(0, 'rgba(183,228,199,0.8)'); g.addColorStop(1, 'rgba(183,228,199,0)'); c.fillStyle = g; c.fillRect(-60, -90, 120, 120); }
    c.fillStyle = '#6f4e37'; c.fillRect(-7 + p, -12, 6, 12); c.fillRect(1 - p, -12, 6, 12);
    c.fillStyle = '#a47148'; c.beginPath(); c.moveTo(-12, -10); c.lineTo(12, -10); c.lineTo(8, -32); c.lineTo(-8, -32); c.closePath(); c.fill();
    c.fillStyle = '#8a5a44'; c.fillRect(-9, -34, 18, 5);
    // cabeça e orelhas grandes
    c.fillStyle = '#74c69d'; c.strokeStyle = '#40916c'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-8, -46); c.lineTo(-30, -54); c.lineTo(-8, -40); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(8, -46); c.lineTo(30, -54); c.lineTo(8, -40); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffb3c1'; c.beginPath(); c.moveTo(-10, -46); c.lineTo(-24, -52); c.lineTo(-10, -43); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(10, -46); c.lineTo(24, -52); c.lineTo(10, -43); c.closePath(); c.fill();
    c.fillStyle = '#74c69d'; c.beginPath(); c.arc(0, -44, 12, 0, TAU); c.fill(); c.stroke();
    circ(c, 4, -46, 3.6, '#1b1b1b'); circ(c, -3, -46, 3.6, '#1b1b1b');
    circ(c, 5, -47, 1.2, '#ffffff'); circ(c, -2, -47, 1.2, '#ffffff');
    c.strokeStyle = '#2d6a4f'; c.beginPath(); c.arc(1, -40, 3, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
  }
  function desenhaPares(c, t, filtro) {
    const ord = quem === 'piloto' ? ['bebe', 'piloto'] : ['piloto', 'bebe'];
    if (modo === 'neve' && neve.andador.montado) return;
    ord.forEach(function (q) {
      const p = ped[q];
      if (filtro && !filtro(p)) return;
      let y = chaoDe(p.x) + (modo === 'mae' ? (p.y || 0) : 0);
      if (modo === 'mae' && brinca.festa > 0 && !p.faz) y -= Math.abs(Math.sin(t * 6 + (q === 'bebe' ? 1 : 0))) * 14;
      if (q === 'piloto') desenhaPiloto(c, p.x, y, p.dir, p.anda, t, p.tonto);
      else desenhaBebe(c, p.x, y, p.dir, p.anda, t, p.tonto, nave.forcaT > 0);
      if (p.gelado > 0) {
        // o gelado na mão, por cima da cabeça
        const gx = p.x - p.dir * 22, gy = y - (q === 'piloto' ? 96 : 66) * ESC;
        c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(gx - 9, gy); c.lineTo(gx + 9, gy); c.lineTo(gx, gy + 24); c.closePath(); c.fill();
        circ(c, gx, gy - 4, 10, '#ff8fab'); circ(c, gx + 3, gy - 13, 8, '#ffe5ec'); circ(c, gx, gy - 20, 3, '#e63946');
      }
      if (q === quem) {
        c.fillStyle = '#ffd60a'; c.beginPath();
        const yy = y - (q === 'piloto' ? 112 : 76) * ESC + Math.sin(t * 5) * 4;
        c.moveTo(p.x, yy + 12); c.lineTo(p.x - 9, yy); c.lineTo(p.x + 9, yy); c.closePath(); c.fill();
      }
    });
  }

  /* a nossa nave vista de lado (parada, com as pernas de aterrar) */
  function desenhaNaveLado(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#6c757d'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-70, -40); c.lineTo(-90, 0); c.moveTo(60, -40); c.lineTo(80, 0); c.stroke();
    c.fillStyle = '#495057'; c.fillRect(-104, -4, 30, 6); c.fillRect(66, -4, 30, 6);
    c.fillStyle = '#ffffff'; c.strokeStyle = '#8d99ae'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(150, -62); c.lineTo(100, -94); c.lineTo(-130, -96); c.lineTo(-140, -40); c.lineTo(110, -38); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-60, -96); c.lineTo(-110, -150); c.lineTo(-140, -150); c.lineTo(-120, -96); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f77f00'; c.fillRect(-120, -72, 200, 8);
    c.fillStyle = '#48cae4'; c.beginPath(); c.moveTo(130, -64); c.lineTo(96, -86); c.lineTo(60, -86); c.lineTo(60, -64); c.closePath(); c.fill();
    for (let i = 0; i < 8; i++) circ(c, -110 + i * 26, -99, 5, '#e9ecef');
    c.fillStyle = '#adb5bd'; c.fillRect(-150, -80, 12, 30);
    circ(c, -150, -65, 9 + Math.sin(t * 6) * 2, 'rgba(72,202,228,0.6)');
    c.restore();
  }

  /* ---------------- vista de dentro da nave ---------------- */
  function desenhaDentro(c, t) {
    escalaPe();
    const W = G.W, H = G.H;
    c.fillStyle = '#1d2236'; c.fillRect(0, 0, W, H);
    c.save();
    c.translate(G.W / 2 - camx * kPe, oyPe); c.scale(kPe, kPe);
    // casco por dentro
    c.fillStyle = '#dee2e6'; rr(c, 0, 90, DENTRO_LEN, 420, 60); c.fill();
    c.fillStyle = '#ced4da';
    for (let x = 40; x < DENTRO_LEN; x += 120) { c.fillRect(x, 110, 4, 360); }
    c.fillStyle = '#adb5bd'; c.fillRect(0, CHAO, DENTRO_LEN, 40);
    c.fillStyle = '#868e96'; for (let x = 10; x < DENTRO_LEN; x += 40) c.fillRect(x, CHAO + 6, 24, 4);
    c.fillStyle = '#f77f00'; c.fillRect(30, 140, DENTRO_LEN - 260, 10);
    // janelas redondas com estrelas
    [330, 560, 760].forEach(function (wx, i) {
      circ(c, wx, 200, 38, '#8d99ae');
      c.save(); c.beginPath(); c.arc(wx, 200, 31, 0, TAU); c.clip();
      c.fillStyle = '#0b1033'; c.fillRect(wx - 32, 168, 64, 64);
      c.fillStyle = '#ffffff';
      for (let s = 0; s < 8; s++) { const sx = wx - 32 + ((semente(s, i) * 64 - (nave.x * 0.05 + t * 12)) % 64 + 64) % 64; c.fillRect(sx, 170 + semente(s, i + 4) * 60, 2, 2); }
      c.restore();
    });
    // o motor
    const pul = 0.5 + 0.5 * Math.sin(t * 4);
    c.fillStyle = '#495057'; rr(c, 70, 170, 150, CHAO - 170, 20); c.fill();
    const gm = c.createLinearGradient(90, 0, 200, 0); gm.addColorStop(0, '#0096c7'); gm.addColorStop(0.5, '#caf0f8'); gm.addColorStop(1, '#0096c7');
    c.fillStyle = gm; rr(c, 95, 190, 100, CHAO - 210, 40); c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.5 * pul) + ')'; c.fillRect(95, 220 + i * 60 + (t * 40 % 60), 100, 6); }
    // beliches
    c.fillStyle = '#6c757d'; c.fillRect(280, 250, 8, CHAO - 250); c.fillRect(420, 250, 8, CHAO - 250);
    [290, 380].forEach(function (by) {
      c.fillStyle = '#8d99ae'; c.fillRect(280, by, 148, 14);
      c.fillStyle = '#219ebc'; rr(c, 288, by - 16, 132, 18, 6); c.fill();
      c.fillStyle = '#ffffff'; rr(c, 292, by - 26, 38, 14, 6); c.fill();
    });
    // a cápsula do bebé (flutua)
    const fy = 330 + Math.sin(t * 2) * 8;
    c.fillStyle = 'rgba(183,228,199,0.35)'; c.beginPath(); c.ellipse(540, CHAO - 6, 60, 10, 0, 0, TAU); c.fill();
    c.fillStyle = '#f8f9fa'; c.strokeStyle = '#adb5bd'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(540, fy, 62, 34, 0, 0, Math.PI); c.fill(); c.stroke();
    c.fillStyle = '#48cae4'; c.fillRect(480, fy - 2, 120, 6);
    c.fillStyle = '#74c69d'; c.fillRect(500, fy + 12, 80, 6);
    // caixa de Lego
    c.fillStyle = '#ffd166'; c.fillRect(650, 390, 120, CHAO - 390);
    c.fillStyle = '#e63946'; c.fillRect(650, 390, 120, 12);
    [['#e63946', 664], ['#219ebc', 694], ['#52b788', 724], ['#f77f00', 748]].forEach(function (b, i) {
      c.fillStyle = b[0]; c.fillRect(b[1], 372 - (i % 2) * 8, 22, 16); c.fillRect(b[1] + 3, 368 - (i % 2) * 8, 6, 4); c.fillRect(b[1] + 13, 368 - (i % 2) * 8, 6, 4);
    });
    // cockpit: vidro grande com o espaço lá fora
    c.save();
    c.beginPath(); c.moveTo(860, 110); c.lineTo(1040, 110); c.lineTo(1110, 300); c.lineTo(860, 300); c.closePath(); c.clip();
    c.fillStyle = '#0b1033'; c.fillRect(850, 100, 280, 210);
    const vel = Math.hypot(nave.vx, nave.vy);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2;
    for (let s = 0; s < 26; s++) {
      const sx = 860 + ((semente(s, 3) * 260 - t * (20 + vel * 0.6)) % 260 + 260) % 260, sy = 110 + semente(s, 5) * 190;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 2 + vel * 0.03, sy); c.stroke();
    }
    if (dist(nave.x, nave.y, planeta.x, planeta.y) < 2200) { circ(c, 1050, 250, 70, '#dff3ff'); circ(c, 1030, 235, 20, '#8ecae6'); }
    c.restore();
    c.strokeStyle = '#8d99ae'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(860, 110); c.lineTo(1040, 110); c.lineTo(1110, 300); c.stroke();
    // painel
    c.fillStyle = '#495057'; c.beginPath(); c.moveTo(860, 320); c.lineTo(1100, 320); c.lineTo(1110, 380); c.lineTo(860, 380); c.closePath(); c.fill();
    const cores = ['#e63946', '#ffd166', '#52b788', '#48cae4', '#f77f00'];
    for (let i = 0; i < 10; i++) {
      const on = luzes > 0 ? Math.floor(t * 12 + i) % 2 : Math.floor(t * 2 + i * 0.7) % 3 === 0;
      circ(c, 880 + i * 22, 345 + (i % 2) * 14, 7, on ? cores[i % 5] : '#343a40');
    }
    // o volante (para conduzir por dentro)
    c.fillStyle = '#495057'; c.fillRect(985, 300, 10, 22);
    c.save(); c.translate(990, 292); c.rotate(Math.sin(t * 1.5) * 0.3);
    c.strokeStyle = '#343a40'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.moveTo(0, 0); c.lineTo(0, 22); c.stroke();
    circ(c, 0, 0, 7, '#f77f00');
    c.restore();
    // cadeiras
    [930, 1030].forEach(function (cx) {
      c.fillStyle = '#343a40'; c.fillRect(cx - 4, 410, 8, CHAO - 410);
      c.fillStyle = '#6c757d'; rr(c, cx - 30, 390, 60, 22, 8); c.fill(); rr(c, cx - 34, 330, 16, 70, 8); c.fill();
    });
    pecas.forEach(function (p) { desenhaPeca(c, p); });
    desenhaPares(c, t);
    desenhaTirosPe(c);
    textos.forEach(function (tx) { desenhaTexto(c, tx, 1); });
    c.restore();
    // por baixo do chão
    const yb = oyPe + (CHAO + 40) * kPe;
    if (yb < H) { c.fillStyle = '#2b2f45'; c.fillRect(0, yb, W, H - yb); }
  }

  /* ---------------- por dentro da nave-mãe (a casa) ---------------- */
  function desenhaMae(c, t) {
    escalaPe();
    const W = G.W, H = G.H;
    const cs = casas[casaAtual];
    const cor = CORES_CASA[cs.cor];
    c.fillStyle = '#20253a'; c.fillRect(0, 0, W, H);
    c.save();
    c.translate(G.W / 2 - camx * kPe, oyPe); c.scale(kPe, kPe);
    // paredes
    c.fillStyle = cor.casco; c.fillRect(0, 60, MAE_LEN, CHAO - 60);
    c.fillStyle = 'rgba(0,0,0,0.06)'; for (let x = 0; x < MAE_LEN; x += 80) c.fillRect(x, 60, 3, CHAO - 60);
    c.fillStyle = cor.faixa; c.fillRect(0, 100, MAE_LEN, 12);
    c.fillStyle = '#adb5bd'; c.fillRect(0, CHAO, MAE_LEN, 60);
    c.fillStyle = '#868e96'; for (let x = 0; x < MAE_LEN; x += 60) c.fillRect(x + 6, CHAO + 10, 40, 5);
    // HANGAR: porta aberta para o espaço
    c.fillStyle = '#0b1033'; c.fillRect(20, 130, 120, CHAO - 130);
    c.fillStyle = '#ffffff'; for (let s = 0; s < 14; s++) c.fillRect(20 + semente(s, 1) * 120, 130 + semente(s, 2) * (CHAO - 130), 2, 2);
    c.fillStyle = 'rgba(72,202,228,0.25)'; c.fillRect(20, 130, 120, CHAO - 130);
    c.strokeStyle = cor.borda; c.lineWidth = 8; c.strokeRect(20, 130, 120, CHAO - 130);
    for (let i = 0; i < 6; i++) circ(c, 180 + i * 120, CHAO - 4, 7, Math.floor(t * 3 + i) % 2 ? cor.luz : '#6c757d');
    desenhaNaveLado(c, 470, CHAO - 2, 1.1, t);
    // robozinhos amigos no hangar
    for (let i = 0; i < 2; i++) {
      const rx = 700 + Math.sin(t * 0.6 + i * 3) * 120;
      desenhaRoboLado(c, rx, CHAO, Math.cos(t * 0.6 + i * 3) > 0 ? 1 : -1, t * 6, 'amigo', 0, t);
    }
    c.fillStyle = '#6c757d'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('HANGAR', 470, 160);
    // porta
    c.fillStyle = cor.borda; c.fillRect(930, 140, 40, CHAO - 140);
    // SALA DE COMANDO: ecrã com o mapa e janela grande
    c.fillStyle = '#0b1033'; rr(c, 1080, 150, 340, 210, 20); c.fill();
    c.strokeStyle = cor.luz; c.lineWidth = 6; rr(c, 1080, 150, 340, 210, 20); c.stroke();
    const ms = 190 / MUNDO;
    c.save(); c.translate(1155, 160);
    c.strokeStyle = 'rgba(142,202,230,0.4)'; c.lineWidth = 1; c.strokeRect(0, 0, 190, 190);
    circ(c, planeta.x * ms, planeta.y * ms, planeta.r * ms + 2, '#dff3ff');
    casas.forEach(function (o, i) { c.fillStyle = o.amiga ? (i === casaAtual ? '#ffd60a' : '#ffffff') : '#e63946'; c.fillRect(o.x * ms - 9, o.y * ms - 4, 18, 8); });
    maus.forEach(function (mm) { circ(c, mm.x * ms, mm.y * ms, 2, '#ff595e'); });
    c.restore();
    c.fillStyle = '#ffffff'; c.font = 'bold 26px sans-serif'; c.fillText('🗺️ MAPA', 1250, 400);
    c.fillStyle = '#6c757d'; rr(c, 1200, 420, 100, 26, 10); c.fill(); c.fillRect(1245, 440, 10, CHAO - 440);
    // SALA DOS AMIGOS
    c.fillStyle = cor.borda; c.fillRect(1480, 140, 30, CHAO - 140);
    c.fillStyle = '#ffd6a5'; c.fillRect(1530, 120, 500, 50);
    c.fillStyle = '#6c757d'; c.font = 'bold 28px sans-serif'; c.fillText('🤝 AMIGOS: ' + cs.amigos, 1780, 155);
    c.fillStyle = '#a47148'; c.fillRect(1640, 380, 280, 16); c.fillRect(1660, 396, 12, CHAO - 396); c.fillRect(1890, 396, 12, CHAO - 396);
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(1780, 372, 46, 14, 0, 0, TAU); c.fill();
    c.fillStyle = '#ff8fab'; c.fillRect(1750, 340, 60, 32); c.fillStyle = '#ffffff'; c.fillRect(1750, 338, 60, 8);
    circ(c, 1780, 330, 6, '#e63946');
    desenhaFestaCozinha(c, t);
    const nA = Math.min(cs.amigos, 12);
    for (let i = 0; i < nA; i++) {
      const ax = 1550 + (i % 6) * 80 + (i >= 6 ? 40 : 0);
      desenhaAmigo(c, ax, CHAO - (i >= 6 ? 0 : 0), (i % 2) ? 1 : -1, t + i, i);
    }
    if (!cs.amigos) { c.fillStyle = '#6c757d'; c.font = '22px sans-serif'; c.fillText('Ainda não há amigos aqui.', 1780, 250); c.fillText('Dispara aos mauzões!', 1780, 280); }
    // QUARTO
    c.fillStyle = cor.borda; c.fillRect(2060, 140, 30, CHAO - 140);
    c.fillStyle = '#1d3557'; rr(c, 2160, 160, 220, 120, 60); c.fill();
    c.fillStyle = '#ffd60a'; c.font = '40px sans-serif'; c.fillText(sono > 0 ? '🌙' : '☀️', 2270, 238);
    c.fillStyle = '#8d99ae'; c.fillRect(2120, 400, 220, 20);
    c.fillStyle = '#457b9d'; rr(c, 2126, 378, 208, 26, 10); c.fill();
    c.fillStyle = '#ffffff'; rr(c, 2130, 366, 56, 18, 8); c.fill();
    c.fillStyle = '#6c757d'; c.fillRect(2124, 420, 10, CHAO - 420); c.fillRect(2326, 420, 10, CHAO - 420);
    c.fillStyle = '#b7e4c7'; rr(c, 2360, 420, 90, 30, 12); c.fill();
    c.fillStyle = '#6c757d'; c.fillRect(2366, 450, 8, CHAO - 450); c.fillRect(2436, 450, 8, CHAO - 450);
    c.fillText('💤', 2230, 350);
    // a porta da rua (para a cidade)
    c.fillStyle = '#6c757d'; rr(c, MAE_LEN - 110, 200, 90, CHAO - 200, 14); c.fill();
    c.fillStyle = '#ffd166'; rr(c, MAE_LEN - 100, 212, 70, CHAO - 212, 10); c.fill();
    circ(c, MAE_LEN - 42, 350, 6, '#6c757d');
    c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('🏙️', MAE_LEN - 65, 185);
    // SALA DOS LEGOS
    c.fillStyle = cor.borda; c.fillRect(2480, 140, 30, CHAO - 140);
    c.fillStyle = '#6c757d'; c.font = 'bold 26px sans-serif'; c.fillText('🧱 LEGOS', 2690, 170);
    const LC = ['#e63946', '#ffd166', '#219ebc', '#52b788'];
    for (let i = 0; i < 18; i++) { c.fillStyle = LC[i % 4]; c.fillRect(2560 + semente(i, 4) * 180, CHAO - 14 - (i % 3) * 14, 26, 14); }
    toys.forEach(function (ty, i) {
      for (let j = 0; j < ty.n; j++) {
        c.fillStyle = LC[(ty.cor + j) % 4];
        c.fillRect(ty.x - 16, CHAO - 18 - j * 18, 32, 18);
        c.fillRect(ty.x - 12, CHAO - 22 - j * 18, 8, 4); c.fillRect(ty.x + 4, CHAO - 22 - j * 18, 8, 4);
      }
    });
    desenhaSalaBrincar(c, t, cor);
    pecas.forEach(function (p) { desenhaPeca(c, p); });
    // quem está a mergulhar fica atrás da parede da piscina; os outros passam à frente
    desenhaPares(c, t, function (p) { return p.faz === 'bolas'; });
    desenhaFrenteBrincar(c, t);
    desenhaPares(c, t, function (p) { return p.faz !== 'bolas'; });
    desenhaTirosPe(c);
    textos.forEach(function (tx) { desenhaTexto(c, tx, 1); });
    c.restore();
    const yb = oyPe + (CHAO + 60) * kPe;
    if (yb < H) { c.fillStyle = '#2b2f45'; c.fillRect(0, yb, W, H - yb); }
    if (sono > 0) {
      const a = Math.min(1, Math.min(3.2 - sono, sono) * 2) * 0.8;
      c.fillStyle = 'rgba(5,8,30,' + a + ')'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.font = 'bold 48px sans-serif'; c.textAlign = 'center';
      c.fillText('Zzz...', W / 2 + Math.sin(t * 2) * 10, H / 2);
    }
  }
  function desenhaAmigo(c, x, y, dir, t, i) {
    c.save(); c.translate(x, y); c.scale(dir * ESC, ESC);
    const danca = brinca && brinca.festa > 0;
    const sl = Math.abs(Math.sin(t * (danca ? 6 : 3))) * (danca ? 18 : 4);
    c.translate(0, -sl);
    if (danca) c.rotate(Math.sin(t * 5 + i) * 0.3);
    c.fillStyle = '#4a4e57'; c.fillRect(-11, -28, 10, 28); c.fillRect(1, -28, 10, 28);
    c.fillStyle = '#5c5f66'; c.beginPath(); c.moveTo(-14, -30); c.lineTo(14, -30); c.lineTo(11, -58); c.lineTo(-11, -58); c.closePath(); c.fill();
    c.fillStyle = '#e63946'; c.fillRect(-9, -48, 18, 4);
    c.save(); c.translate(10, -54); c.rotate(-2.2 + Math.sin(t * 6) * 0.5);
    c.fillStyle = '#5c5f66'; c.fillRect(0, -4, 18, 8); circ(c, 20, 0, 5, '#ffd166'); c.restore();
    circ(c, 0, -70, 12, '#ffd166');
    c.fillStyle = '#1b1b1b'; c.fillRect(2, -74, 3, 3); c.fillRect(-5, -74, 3, 3);
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -68, 5, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = '#e63946'; rr(c, -12, -84, 24, 6, 3); c.fill();
    c.fillStyle = ['#3d2b1f', '#e9c46a', '#111', '#a0522d'][i % 4]; c.fillRect(-12, -82, 24, 0);
    c.restore();
  }

  /* ---------------- planeta de neve ---------------- */
  function desenhaRoboLado(c, x, y, dir, anda, estado, flash, t) {
    c.save(); c.translate(x, y); c.scale(dir * ESC, ESC);
    const mau = estado === 'mau';
    const corpo = flash > 0 ? '#ffffff' : (mau ? '#4a4e57' : '#f1f3f5'), esc = mau ? '#1f2125' : '#adb5bd';
    const p = Math.sin(anda) * 5;
    c.fillStyle = esc; c.fillRect(-12 + p * 0.5, -24, 9, 24); c.fillRect(3 - p * 0.5, -24, 9, 24);
    c.fillStyle = corpo; c.strokeStyle = esc; c.lineWidth = 2;
    rr(c, -18, -60, 36, 38, 6); c.fill(); c.stroke();
    c.fillStyle = mau ? '#e63946' : '#52b788'; c.fillRect(-12, -48, 24, 5);
    rr(c, -14, -86, 28, 24, 6); c.fillStyle = corpo; c.fill(); c.stroke();
    c.fillStyle = mau ? '#ff595e' : '#48cae4'; rr(c, -2, -80, 14, 8, 3); c.fill();
    c.strokeStyle = esc; c.beginPath(); c.moveTo(-4, -86); c.lineTo(-6, -98); c.stroke();
    circ(c, -6, -99, 3, mau ? '#e63946' : '#ffd60a');
    // braço: os maus seguram um lança-bolas, os amigos acenam
    c.save(); c.translate(12, -54);
    if (mau) { c.fillStyle = esc; c.fillRect(0, -3, 22, 7); c.fillStyle = '#e63946'; c.fillRect(20, -4, 5, 9); }
    else { c.rotate(-2.1 + Math.sin((t || 0) * 7) * 0.5); c.fillStyle = corpo; c.fillRect(0, -4, 18, 8); }
    c.restore();
    c.restore();
  }
  function desenhaAndador(c, an, t) {
    const y = chaoN(an.x);
    if (an.estado === 'partido') return;
    const mau = an.estado === 'mau', amigo = !mau;
    const corpo = an.flash > 0 ? '#ffffff' : (mau ? '#4a4e57' : '#f1f3f5'), esc = mau ? '#1f2125' : '#adb5bd';
    c.save(); c.translate(an.x, y); c.scale(an.dir, 1);
    const sent = amigo && !an.montado ? 70 : 0;
    // o robô-aranha gigante: 6 pernas dobradas e uma cúpula redonda com 3 olhos
    c.strokeStyle = esc; c.lineWidth = 16; c.lineCap = 'round'; c.lineJoin = 'round';
    [-1, 1].forEach(function (lado) {
      [60, 120, 175].forEach(function (lx, i) {
        const p = mau || an.montado ? Math.sin(an.anda * 2 + i * 2 + (lado > 0 ? 1 : 0)) * 14 : 0;
        c.beginPath(); c.moveTo(lado * lx * 0.5, -200 + sent); c.lineTo(lado * (lx + 30) + p, -300 + sent * 1.4 + i * 20); c.lineTo(lado * (lx + 60) + p * 0.5, 0); c.stroke();
      });
    });
    c.lineCap = 'butt'; c.lineJoin = 'miter';
    c.fillStyle = corpo; c.strokeStyle = esc; c.lineWidth = 5;
    c.beginPath(); c.ellipse(0, -200 + sent, 150, 120, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillRect(-150, -205 + sent, 300, 36); c.strokeRect(-150, -205 + sent, 300, 36);
    for (let i = 0; i < 5; i++) circ(c, -88 + i * 44, -296 + sent + Math.abs(i - 2) * 14, 9, corpo);
    c.fillStyle = mau ? '#e63946' : '#52b788'; c.fillRect(-140, -195 + sent, 280, 12);
    [-50, 0, 50].forEach(function (ox) { circ(c, ox, -245 + sent, 17, esc); circ(c, ox + 3, -247 + sent, 11, mau ? '#ff595e' : '#48cae4'); });
    if (amigo && !an.montado) { c.strokeStyle = '#1b1b1b'; c.lineWidth = 4; c.beginPath(); c.arc(0, -220 + sent, 26, 0.3, Math.PI - 0.3); c.stroke(); }
    if (an.montado) {
      // a janela da cúpula com o piloto e o bebé lá dentro
      c.fillStyle = '#caf0f8'; c.strokeStyle = '#adb5bd'; c.lineWidth = 5;
      c.beginPath(); c.ellipse(0, -232, 64, 40, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.ellipse(0, -232, 62, 38, 0, Math.PI, 0); c.closePath(); c.clip();
      circ(c, 18, -252, 15, '#ffffff'); c.fillStyle = '#0077b6'; rr(c, 18, -258, 16, 7, 3); c.fill();
      circ(c, -20, -246, 11, '#74c69d'); c.fillStyle = '#74c69d';
      c.beginPath(); c.moveTo(-28, -250); c.lineTo(-46, -258); c.lineTo(-28, -244); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-12, -250); c.lineTo(6, -258); c.lineTo(-12, -244); c.closePath(); c.fill();
      circ(c, -17, -248, 2.5, '#1b1b1b'); circ(c, -23, -248, 2.5, '#1b1b1b');
      c.restore();
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-24, -258, 16, 6, -0.3, 0, TAU); c.fill();
    }
    c.restore();
    if (mau) {
      c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(an.x - 80, y - 350, 160, 12);
      c.fillStyle = '#ffd166'; c.fillRect(an.x - 80, y - 350, 160 * an.hp / DIF.ANDADOR_HP, 12);
    }
    if (an.tonto > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; c.font = '28px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', an.x + Math.cos(a) * 80, y - 370 + Math.sin(a) * 10); }
  }
  function desenhaNeve(c, t) {
    escalaPe();
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8ecae6'); g.addColorStop(1, '#e0f4ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // montanhas ao longe (parallax)
    c.fillStyle = '#c8e6f5';
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 40; x += 40) {
      const wx = x + camx * kPe * 0.25;
      c.lineTo(x, oyPe + (260 + 70 * Math.sin(wx / 230) + 40 * Math.sin(wx / 97)) * kPe);
    }
    c.lineTo(W, H); c.closePath(); c.fill();
    c.save();
    c.translate(G.W / 2 - camx * kPe, oyPe); c.scale(kPe, kPe);
    const x0 = camx - W / 2 / kPe - 100, x1 = camx + W / 2 / kPe + 100;
    neve.arvores.forEach(function (a) { if (a.fundo && a.x > x0 && a.x < x1) desenhaPinheiro(c, a.x, chaoN(a.x) - 10, a.s * 0.8, true); });
    // chão de neve
    c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(x0, 900);
    for (let x = x0; x <= x1; x += 20) c.lineTo(x, chaoN(x));
    c.lineTo(x1, 900); c.closePath(); c.fill();
    c.strokeStyle = '#bde0fe'; c.lineWidth = 4; c.beginPath();
    for (let x = x0; x <= x1; x += 20) { if (x === x0) c.moveTo(x, chaoN(x)); else c.lineTo(x, chaoN(x)); }
    c.stroke();
    desenhaNaveLado(c, NAVE_NEVE, chaoN(NAVE_NEVE), 1, t);
    neve.arvores.forEach(function (a) { if (!a.fundo && a.x > x0 && a.x < x1) desenhaPinheiro(c, a.x, chaoN(a.x), a.s, false); });
    neve.bonecos.forEach(function (b) { if (b.x > x0 && b.x < x1) desenhaBoneco(c, b, t); });
    neve.fofinhos.forEach(function (f) { if (f.x > x0 && f.x < x1) desenhaFofinho(c, f, t); });
    // bandeira
    const by = chaoN(BANDEIRA);
    c.fillStyle = '#6c757d'; c.fillRect(BANDEIRA - 4, by - 200, 8, 200);
    c.fillStyle = neve.bandeira ? '#52b788' : '#ffffff'; c.strokeStyle = '#adb5bd'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(BANDEIRA + 4, by - 200); c.lineTo(BANDEIRA + 90 + Math.sin(t * 5) * 6, by - 176); c.lineTo(BANDEIRA + 4, by - 150); c.closePath(); c.fill(); c.stroke();
    c.font = '28px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', BANDEIRA + 36, by - 166);
    desenhaAndador(c, neve.andador, t);
    neve.robos.forEach(function (r) {
      if (r.estado === 'partido' || r.x < x0 || r.x > x1) return;
      desenhaRoboLado(c, r.x, chaoN(r.x), r.dir, r.anda, r.estado, r.flash, t + r.casa);
      if (r.estado === 'mau' && r.hp < DIF.ROBO_HP) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(r.x - 22, chaoN(r.x) - 116, 44, 7); c.fillStyle = '#ffd166'; c.fillRect(r.x - 22, chaoN(r.x) - 116, 44 * r.hp / DIF.ROBO_HP, 7); }
      if (r.tonto > 0) { c.font = '18px sans-serif'; c.textAlign = 'center'; c.fillText('⭐', r.x + Math.cos(t * 6) * 20, chaoN(r.x) - 110); }
    });
    desenhaPares(c, t);
    desenhaTirosPe(c);
    bolas.forEach(function (b) { circ(c, b.x, b.y, b.grande ? 18 : 11, '#e63946'); circ(c, b.x - 3, b.y - 3, b.grande ? 7 : 4, '#ffb3c1'); });
    pecas.forEach(function (p) { desenhaPeca(c, p); });
    textos.forEach(function (tx) { desenhaTexto(c, tx, 1); });
    c.restore();
    const yb = oyPe + 900 * kPe;
    if (yb < H) { c.fillStyle = '#ffffff'; c.fillRect(0, yb, W, H - yb); }
    // flocos a cair
    c.fillStyle = '#ffffff';
    flocos.forEach(function (f) {
      const fx = ((f.x * W + Math.sin(t + f.f) * 20 - camx * kPe * 0.3) % W + W) % W, fy = ((f.y + t * f.v) % 1) * H;
      c.globalAlpha = 0.8; c.beginPath(); c.arc(fx, fy, f.r, 0, TAU); c.fill();
    });
    c.globalAlpha = 1;
  }
  function desenhaPinheiro(c, x, y, s, fundo) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = fundo ? '#7aa6a1' : '#6f4e37'; c.fillRect(-8, -30, 16, 30);
    const v = fundo ? '#8fb9b3' : '#2d6a4f';
    for (let i = 0; i < 3; i++) {
      const yy = -30 - i * 50;
      c.fillStyle = v; c.beginPath(); c.moveTo(0, yy - 80); c.lineTo(-60 + i * 12, yy); c.lineTo(60 - i * 12, yy); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, yy - 80); c.lineTo(-22 + i * 4, yy - 48); c.lineTo(22 - i * 4, yy - 48); c.closePath(); c.fill();
    }
    c.restore();
  }
  function desenhaBoneco(c, b, t) {
    const y = chaoN(b.x);
    c.save(); c.translate(b.x, y);
    circ(c, 0, -40, 42, '#ffffff'); circ(c, 0, -104, 32, '#ffffff'); circ(c, 0, -152, 24, '#ffffff');
    c.strokeStyle = '#bde0fe'; c.lineWidth = 2;
    [[0, -40, 42], [0, -104, 32], [0, -152, 24]].forEach(function (k) { c.beginPath(); c.arc(k[0], k[1], k[2], 0, TAU); c.stroke(); });
    circ(c, -8, -158, 3.5, '#1b1b1b'); circ(c, 8, -158, 3.5, '#1b1b1b');
    c.fillStyle = '#f77f00'; c.beginPath(); c.moveTo(0, -150); c.lineTo(22, -146); c.lineTo(0, -144); c.closePath(); c.fill();
    for (let i = 0; i < 3; i++) circ(c, 0, -116 + i * 14, 3.5, '#1b1b1b');
    c.fillStyle = '#e63946'; c.fillRect(-26, -134, 52, 10);
    c.fillStyle = '#1d3557'; c.fillRect(-22, -194, 44, 26); c.fillRect(-30, -172, 60, 6);
    c.strokeStyle = '#6f4e37'; c.lineWidth = 5;
    const ac = b.acena > 0 ? Math.sin(t * 12) * 0.5 : 0;
    c.beginPath(); c.moveTo(-28, -108); c.lineTo(-70, -130); c.stroke();
    c.save(); c.translate(28, -108); c.rotate(-0.5 + ac - (b.acena > 0 ? 0.6 : 0)); c.beginPath(); c.moveTo(0, 0); c.lineTo(44, -10); c.stroke(); c.restore();
    c.restore();
  }
  function desenhaFofinho(c, f, t) {
    const y = chaoN(f.x) - f.y;
    c.save(); c.translate(f.x, y);
    circ(c, 0, -22, 24, '#ffffff');
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t; circ(c, Math.cos(a) * 20, -22 + Math.sin(a) * 20, 8, '#ffffff'); }
    circ(c, -8 * f.dir + 6 * f.dir, -26, 5, '#1d3557'); circ(c, 8 * f.dir + 6 * f.dir, -26, 5, '#1d3557');
    circ(c, -7 * f.dir + 6 * f.dir, -28, 1.8, '#ffffff'); circ(c, 9 * f.dir + 6 * f.dir, -28, 1.8, '#ffffff');
    circ(c, 6 * f.dir, -16, f.ri > 0 ? 5 : 3, '#ff8fab');
    c.restore();
  }

  /* ---------------- a cidade ---------------- */
  function posPessoa(p) { return p.x + Math.sin(tempo * p.v + p.fase) * 90; }
  function desenhaCidadao(c, x, y, dir, t, p) {
    c.save(); c.translate(x, y); c.scale(dir * ESC, ESC);
    const a = Math.sin(t * 8) * 4;
    c.fillStyle = '#3d405b'; c.fillRect(-10 + a * 0.4, -26, 9, 26); c.fillRect(1 - a * 0.4, -26, 9, 26);
    c.fillStyle = p.cor; c.beginPath(); c.moveTo(-13, -28); c.lineTo(13, -28); c.lineTo(10, -54); c.lineTo(-10, -54); c.closePath(); c.fill();
    if (p.ola > 0) { c.save(); c.translate(9, -50); c.rotate(-2.1 + Math.sin(t * 12) * 0.5); c.fillStyle = p.cor; c.fillRect(0, -4, 16, 8); c.restore(); }
    if (p.tipo === 0) {        // pessoa com cabeça amarela de Lego
      circ(c, 0, -66, 11, '#ffd166'); c.fillStyle = '#1b1b1b'; c.fillRect(2, -70, 3, 3); c.fillRect(-5, -70, 3, 3);
      c.fillStyle = '#6f4e37'; c.fillRect(-11, -79, 22, 6);
    } else if (p.tipo === 1) { // extraterrestre verde com antenas
      circ(c, 0, -66, 12, '#80ed99'); circ(c, 4, -68, 4, '#ffffff'); circ(c, 5, -68, 2, '#1b1b1b');
      c.strokeStyle = '#38b000'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, -77); c.lineTo(-8, -90); c.moveTo(4, -77); c.lineTo(8, -90); c.stroke();
      circ(c, -8, -91, 3, '#ff8fab'); circ(c, 8, -91, 3, '#ff8fab');
    } else {                   // extraterrestre azul de três olhos
      c.fillStyle = '#90e0ef'; rr(c, -12, -80, 24, 26, 8); c.fill();
      [-6, 0, 6].forEach(function (ox) { circ(c, ox, -70, 3, '#ffffff'); circ(c, ox + 1, -70, 1.4, '#1b1b1b'); });
    }
    c.restore();
  }
  function desenhaCidade(c, t) {
    escalaPe();
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5e60ce'); g.addColorStop(0.6, '#ffafcc'); g.addColorStop(1, '#ffc8dd');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // dois planetas no céu
    circ(c, W * 0.8, H * 0.14, Math.min(W, H) * 0.06, '#ffd6a5'); circ(c, W * 0.2, H * 0.1, Math.min(W, H) * 0.03, '#bde0fe');
    // prédios lá longe (parallax, inventados pela posição)
    const pk = 0.3, off = camx * kPe * pk;
    c.fillStyle = 'rgba(94,96,206,0.45)';
    for (let sx = -((off % 70) + 70); sx < W + 70; sx += 70) {
      const id = Math.floor((sx + off) / 70);
      const h = (120 + semente(id, 5) * 200) * kPe;
      c.fillRect(sx, oyPe + CHAO * kPe - h - 30 * kPe, 62, h);
    }
    c.save();
    c.translate(G.W / 2 - camx * kPe, oyPe); c.scale(kPe, kPe);
    const bs = blocosVisiveis();
    // carros voadores
    bs.forEach(function (b) {
      const cr = b.carro, x = b.i * BLOCO + (((cr.fase + tempo * cr.v * cr.dir) % BLOCO) + BLOCO) % BLOCO;
      c.save(); c.translate(x, cr.y + Math.sin(tempo * 2 + b.i) * 6); c.scale(cr.dir, 1);
      c.fillStyle = cr.cor; rr(c, -40, -12, 80, 24, 12); c.fill();
      c.fillStyle = '#caf0f8'; rr(c, -6, -22, 30, 14, 7); c.fill();
      c.fillStyle = 'rgba(72,202,228,0.6)'; c.beginPath(); c.moveTo(-40, -6); c.lineTo(-62 - Math.sin(tempo * 30) * 4, 0); c.lineTo(-40, 6); c.closePath(); c.fill();
      c.restore();
    });
    // prédios
    bs.forEach(function (b) {
      b.predios.forEach(function (p) {
        const top = CHAO - p.h;
        c.fillStyle = p.cor;
        if (p.forma === 1) { c.beginPath(); c.moveTo(p.x, CHAO); c.lineTo(p.x, top + 40); c.quadraticCurveTo(p.x + p.w / 2, top - 40, p.x + p.w, top + 40); c.lineTo(p.x + p.w, CHAO); c.closePath(); c.fill(); }
        else c.fillRect(p.x, top, p.w, p.h);
        if (p.forma === 2) { c.fillStyle = '#adb5bd'; c.fillRect(p.x + p.w / 2 - 3, top - 50, 6, 50); circ(c, p.x + p.w / 2, top - 52, 7, Math.floor(tempo * 2) % 2 ? '#ff595e' : '#ffd166'); }
        for (let yy = top + 30; yy < CHAO - 60; yy += 46) for (let xx = p.x + 18; xx < p.x + p.w - 30; xx += 40) {
          const on = semente(Math.floor(xx), Math.floor(yy) + p.luz) > 0.35;
          c.fillStyle = on ? '#fff3b0' : 'rgba(61,64,91,0.35)'; rr(c, xx, yy, 24, 28, 5); c.fill();
        }
      });
    });
    // passeio e estrada
    const x0 = camx - W / 2 / kPe - 50, x1 = camx + W / 2 / kPe + 50;
    c.fillStyle = '#dee2e6'; c.fillRect(x0, CHAO, x1 - x0, 30);
    c.fillStyle = '#495057'; c.fillRect(x0, CHAO + 30, x1 - x0, 400);
    c.fillStyle = '#ffd166'; for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) c.fillRect(x, CHAO + 70, 60, 8);
    // candeeiros e placas com os metros
    for (let x = Math.ceil(x0 / 300) * 300; x < x1; x += 300) {
      if (x < CASA_RUA + 50) continue;
      c.fillStyle = '#6c757d'; c.fillRect(x - 4, CHAO - 170, 8, 170);
      circ(c, x, CHAO - 176, 13, '#fff3b0');
      if (x % 1800 === 0) {
        c.fillStyle = '#2a9d8f'; rr(c, x + 12, CHAO - 150, 110, 40, 8); c.fill();
        c.fillStyle = '#ffffff'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center';
        c.fillText('📍 ' + Math.round((x - CASA_RUA) / 10) + ' m', x + 67, CHAO - 123);
      }
    }
    // a nossa casa, pousada no princípio da rua
    if (x0 < CASA_RUA + 50) {
      c.fillStyle = '#f8f9fa'; c.strokeStyle = '#adb5bd'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(-400, CHAO); c.lineTo(-400, 40); c.quadraticCurveTo(CASA_RUA, 20, CASA_RUA, 200); c.lineTo(CASA_RUA, CHAO); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f77f00'; c.fillRect(-400, 150, CASA_RUA + 380, 14);
      for (let i = 0; i < 5; i++) circ(c, -300 + i * 110, 110, 18, '#48cae4');
      c.fillStyle = '#ffd166'; rr(c, CASA_RUA - 130, 290, 90, CHAO - 290, 12); c.fill();
      circ(c, CASA_RUA - 58, 380, 6, '#6c757d');
      c.font = '40px sans-serif'; c.textAlign = 'center'; c.fillText('🏠', CASA_RUA - 85, 270);
    }
    // lojas
    bs.forEach(function (b) {
      const lj = b.loja; if (!lj) return;
      const L = LOJAS[lj.tipo];
      c.fillStyle = '#ffffff'; c.fillRect(lj.x, CHAO - 170, 190, 170);
      c.fillStyle = '#caf0f8'; c.fillRect(lj.x + 14, CHAO - 120, 90, 80);
      c.fillStyle = '#8d99ae'; c.fillRect(lj.x + 120, CHAO - 120, 56, 120);
      for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#ffffff' : L.cor; c.fillRect(lj.x - 6 + k * 34, CHAO - 170, 34, 30); }
      c.fillStyle = L.cor; rr(c, lj.x + 10, CHAO - 230, 170, 52, 12); c.fill();
      c.fillStyle = '#ffffff'; c.font = 'bold 19px sans-serif'; c.textAlign = 'center';
      c.fillText(L.nome, lj.x + 95, CHAO - 197);
      c.font = '44px sans-serif'; c.fillText(L.ic, lj.x + 59, CHAO - 64);
      if (lj.visitada) c.fillText('⭐', lj.x + 170, CHAO - 238);
    });
    // pessoas e robôs
    bs.forEach(function (b) {
      b.pessoas.forEach(function (p) {
        const px = posPessoa(p);
        desenhaCidadao(c, px, CHAO, Math.cos(tempo * p.v + p.fase) >= 0 ? 1 : -1, tempo + p.fase, p);
      });
      b.robos.forEach(function (r) {
        if (r.estado === 'partido') return;
        desenhaRoboLado(c, r.x, CHAO, r.dir, r.anda, r.estado, r.flash, tempo + r.x);
        if (r.estado === 'mau' && r.hp < 2) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(r.x - 22, CHAO - 140, 44, 7); c.fillStyle = '#ffd166'; c.fillRect(r.x - 22, CHAO - 140, 22, 7); }
      });
    });
    desenhaPares(c, t);
    desenhaTirosPe(c);
    pecas.forEach(function (p) { desenhaPeca(c, p); });
    textos.forEach(function (tx) { desenhaTexto(c, tx, 1); });
    c.restore();
    const yb = oyPe + (CHAO + 430) * kPe;
    if (yb < H) { c.fillStyle = '#495057'; c.fillRect(0, yb, W, H - yb); }
    // os metros andados
    c.fillStyle = 'rgba(10,14,40,0.55)'; const tx = '📍 ' + stats.metros + ' m';
    c.font = 'bold 20px sans-serif'; const tw = c.measureText(tx).width + 20;
    const bm = botoes.find(function (x) { return x.nome === 'mapa'; });
    const yy = bm ? bm.y + bm.r + 66 : 120;
    rr(c, sa.l + 14, yy - 16, tw, 32, 16); c.fill();
    c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(tx, sa.l + 24, yy + 1); c.textBaseline = 'alphabetic';
  }

  /* ---------------- o mapa ---------------- */
  function desenhaMapa(c, t) {
    const W = G.W, H = G.H;
    c.fillStyle = 'rgba(5,8,25,0.88)'; c.fillRect(0, 0, W, H);
    const m = rectMapa();
    c.fillStyle = '#0b1033'; c.fillRect(m.x, m.y, m.w, m.w);
    c.strokeStyle = '#8ecae6'; c.lineWidth = 3; c.strokeRect(m.x, m.y, m.w, m.w);
    c.strokeStyle = 'rgba(142,202,230,0.15)'; c.lineWidth = 1;
    for (let i = 1; i < 7; i++) {
      c.beginPath(); c.moveTo(m.x + m.w * i / 7, m.y); c.lineTo(m.x + m.w * i / 7, m.y + m.w); c.stroke();
      c.beginPath(); c.moveTo(m.x, m.y + m.w * i / 7); c.lineTo(m.x + m.w, m.y + m.w * i / 7); c.stroke();
    }
    function P(x, y) { return { x: m.x + x * m.s, y: m.y + y * m.s }; }
    const fs = clamp(m.w / 16, 16, 34);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    asteroides.forEach(function (a) { const p = P(a.x, a.y); circ(c, p.x, p.y, Math.max(1.5, a.r * m.s), '#6c5f5b'); });
    let p = P(planeta.x, planeta.y);
    circ(c, p.x, p.y, planeta.r * m.s, '#dff3ff');
    c.font = fs + 'px sans-serif'; c.fillText('❄️', p.x, p.y);
    casas.forEach(function (cs) {
      const q = P(cs.x, cs.y);
      c.fillStyle = cs.amiga ? '#ffffff' : '#4a4e57'; c.strokeStyle = cs.amiga ? '#ffd60a' : '#e63946'; c.lineWidth = 3;
      rr(c, q.x - HW * m.s, q.y - HH * m.s, HW * 2 * m.s, HH * 2 * m.s, 8); c.fill(); c.stroke();
      c.fillText(cs.amiga ? '🏠' : '😠', q.x, q.y);
    });
    maus.forEach(function (mm) { const q = P(mm.x, mm.y); circ(c, q.x, q.y, 4, '#ff595e'); });
    if (nave.auto) { const q = P(nave.auto.x, nave.auto.y); c.strokeStyle = '#ffd60a'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 10, 0, TAU); c.stroke(); }
    p = P(nave.x, nave.y);
    c.save(); c.translate(p.x, p.y); c.rotate(nave.a);
    const pis = 0.6 + 0.4 * Math.sin(t * 8);
    c.globalAlpha = pis; circ(c, 0, 0, 16, 'rgba(255,214,10,0.4)'); c.globalAlpha = 1;
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, -8); c.lineTo(-4, 0); c.lineTo(-8, 8); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(fs * 0.8) + 'px sans-serif'; c.textBaseline = 'alphabetic';
    c.fillText(noEspaco() ? '👆 Toca para ir lá!' : '🗺️ O mapa do espaço', W / 2, m.y + m.w + Math.min(36, sa.b + 30) > H ? m.y - 10 : m.y + m.w + 30);
  }

  /* ---------------- HUD e botões ---------------- */
  function desenhaHud(c, t) {
    const b = botoes.find(function (x) { return x.nome === 'mapa'; });
    if (!b) return;
    const x = sa.l + 14, y = b.y + b.r + 26;
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = 'bold 22px sans-serif';
    const txt = '⭐ ' + (G.state ? G.state.stars : stats.estrelas) + '   🤝 ' + stats.amigos;
    const w = c.measureText(txt).width + 20;
    c.fillStyle = 'rgba(10,14,40,0.55)'; rr(c, x, y - 17, w, 34, 17); c.fill();
    c.fillStyle = '#ffffff'; c.fillText(txt, x + 10, y + 1);
    if (noEspaco()) {
      const y2 = y + 40;
      c.fillStyle = 'rgba(10,14,40,0.55)'; rr(c, x, y2 - 15, DIF.ESCUDO * 24 + 16, 30, 15); c.fill();
      for (let i = 0; i < DIF.ESCUDO; i++) {
        const on = i < nave.escudo;
        c.fillStyle = on ? '#48cae4' : 'rgba(255,255,255,0.2)';
        c.beginPath(); const cx = x + 20 + i * 24;
        c.moveTo(cx, y2 - 9); c.lineTo(cx + 8, y2 - 5); c.lineTo(cx + 7, y2 + 4); c.lineTo(cx, y2 + 10); c.lineTo(cx - 7, y2 + 4); c.lineTo(cx - 8, y2 - 5); c.closePath(); c.fill();
      }
    }
    c.textBaseline = 'alphabetic';
  }
  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      if (mapaAberto && b.nome !== 'mapa') return;
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.92, 0.92);
      if (b.pisca) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.22, b.cor); c.globalAlpha = 1; }
      c.globalAlpha = 0.82;
      circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.carga != null && b.carga < 1) {
        c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, -Math.PI / 2 + b.carga * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
      }
      if (b.arma != null) {
        // a pistola escolhida desenhada no botão e três pontinhos (pequena, média, comprida)
        const A = ARMAS[b.arma], k = b.r * 1.3 / Math.max(30, A.cano + 8);
        c.save(); c.translate(-A.cano * k / 2, -2); desenhaArma(c, b.arma, k); c.restore();
        for (let i = 0; i < 3; i++) circ(c, (i - 1) * b.r * 0.32, b.r * 0.55, b.r * (i === b.arma ? 0.13 : 0.08), i === b.arma ? '#ffd60a' : 'rgba(255,255,255,0.7)');
      } else {
        c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.95) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(b.ic, 0, 2);
      }
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }

  /* =====================================================================
     AO VOLANTE (pedido do Isaac: "dentro da nossa nave conseguíamos conduzir porque tinha
     um volante lá dentro"). Senta-se na cadeira da frente e vê-se o espaço pela janela grande:
     o volante vira a nave, os mauzões e os asteroides passam lá fora e dispara-se na mesma.
     ===================================================================== */
  function entraCockpit() {
    vaiPara('cockpit'); stats.cockpit++;
    vol.s = 0; vol.ang = 0; vol.dragS = 0; vol.id = null; vol.dano = 0; vol.dica = tempo;
    if (Math.hypot(nave.vx, nave.vy) < 60) { nave.vx = Math.cos(nave.a) * 160; nave.vy = Math.sin(nave.a) * 160; }
    banner('🎮 AO VOLANTE! 🎮', 2400);
    diz(quem === 'bebe' ? 'O bebé vai conduzir! Vira o volante!' : 'Ao volante! Vira o volante para os lados e dispara!', true);
  }
  function relNave(x, y) {
    const dx = x - nave.x, dy = y - nave.y, ca = Math.cos(nave.a), sn = Math.sin(nave.a);
    return { f: dx * ca + dy * sn, l: -dx * sn + dy * ca };
  }
  function atualizaCockpit(dt) {
    const I = G.input;
    const tecla = I && I.held ? (I.held.right ? 1 : 0) - (I.held.left ? 1 : 0) : 0;
    const btn = (held.dir ? 1 : 0) - (held.esq ? 1 : 0);
    const alvo = clamp(vol.dragS + tecla + btn, -1, 1);
    vol.s += (alvo - vol.s) * Math.min(1, dt * 9);
    let ver = vol.s;
    if (nave.auto) ver = clamp(angDif(nave.a, Math.atan2(nave.auto.y - nave.y, nave.auto.x - nave.x)) * 1.5, -1, 1);
    vol.ang += (ver * 1.2 - vol.ang) * Math.min(1, dt * 10);
    vol.dano = Math.max(0, vol.dano - dt);
    // as estrelas vêm ao nosso encontro (mais depressa quanto mais depressa vamos)
    const vel = Math.hypot(nave.vx, nave.vy), vira = (nave.auto ? ver : vol.s) * 1.7;
    estrelas3d.forEach(function (s) {
      s.z -= dt * (0.06 + vel / DIF.VMAX * 0.7);
      s.x -= vira * dt * s.z * 0.9;
      if (s.z < 0.04 || Math.abs(s.x / s.z) > 2.2) { s.z = rnd(0.7, 1); s.x = rnd(-1, 1); s.y = rnd(-1, 1); }
    });
    if (nave.conserto > 0) vol.s *= 0.9;
  }

  function desenhaCockpit(c, t) {
    const W = G.W, H = G.H, g = vol.geo || { x: W / 2, y: H - 120, r: 90 };
    const dashY = g.y - g.r * 0.25;
    const cx = W / 2, hz = dashY * 0.52, F = Math.max(W * 0.62, dashY * 0.55);
    const ab = (G.shake || 0) * 30;
    // o espaço lá fora
    const gr = c.createLinearGradient(0, 0, 0, dashY);
    gr.addColorStop(0, '#060a22'); gr.addColorStop(1, '#16205a');
    c.fillStyle = gr; c.fillRect(0, 0, W, dashY + 10);
    c.save();
    c.translate(rnd(-ab, ab), rnd(-ab, ab));
    // nebulosa que roda com a direção da nave
    const neb = ((-nave.a / TAU) % 1 + 1) % 1;
    for (let k = 0; k < 2; k++) {
      const nx = ((neb + k * 0.5) % 1) * W * 2.2 - W * 0.6;
      const ng = c.createRadialGradient(nx, hz, 0, nx, hz, W * 0.45);
      ng.addColorStop(0, k ? 'rgba(201,24,74,0.22)' : 'rgba(123,44,191,0.25)'); ng.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = ng; c.fillRect(0, 0, W, dashY);
    }
    // estrelas a passar (riscos quando se vai depressa)
    const vel = Math.hypot(nave.vx, nave.vy);
    c.strokeStyle = '#ffffff';
    estrelas3d.forEach(function (s) {
      const k = F * 0.9 / Math.max(0.04, s.z);
      const x = cx + s.x * k * 0.25, y = hz + s.y * k * 0.18;
      if (x < -20 || x > W + 20 || y < -20 || y > dashY + 20) return;
      const r = clamp((1.1 - s.z) * 3, 0.6, 3.2);
      c.globalAlpha = clamp(1.2 - s.z, 0.2, 1);
      if (vel > 120) {
        const k2 = F * 0.9 / Math.max(0.04, s.z + 0.03 + vel / DIF.VMAX * 0.05);
        c.lineWidth = r; c.beginPath(); c.moveTo(cx + s.x * k2 * 0.25, hz + s.y * k2 * 0.18); c.lineTo(x, y); c.stroke();
      } else { c.fillStyle = '#ffffff'; c.fillRect(x - r / 2, y - r / 2, r, r); }
    });
    c.globalAlpha = 1;
    // as coisas do espaço, das mais longe para as mais perto
    function P(x, y, h) {
      const r = relNave(x, y);
      if (r.f < 40) return null;
      const s = F / r.f;
      return { x: cx + r.l * s, y: hz - h * s, s: s, f: r.f };
    }
    const lista = [];
    const p0 = P(planeta.x, planeta.y, -120);
    if (p0 && p0.f < 6000) lista.push({ f: p0.f, d: function () { desenhaPlaneta(c, p0.x, p0.y, planeta.r * p0.s, t); } });
    asteroides.forEach(function (a) {
      if (a.alt == null) a.alt = rnd(-260, 260);
      const p = P(a.x, a.y, a.alt);
      if (!p || p.f > 3200 || p.x < -300 || p.x > W + 300) return;
      lista.push({ f: p.f, d: function () { c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s); desenhaAsteroide(c, { x: 0, y: 0, a: a.a, r: a.r, pts: a.pts }); c.restore(); } });
    });
    casas.forEach(function (cs) {
      const r0 = relNave(cs.x, cs.y);
      if (r0.f < 60 || r0.f > 5000) return;
      lista.push({ f: r0.f, d: function () { desenhaCasaFrente(c, cs, P, t); } });
    });
    capsulas.forEach(function (cp) {
      const p = P(cp.x, cp.y, 0);
      if (!p) return;
      lista.push({ f: p.f, d: function () { c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s); circ(c, 0, 0, 16, '#f8f9fa'); circ(c, 0, -3, 7, '#52b788'); c.restore(); } });
    });
    pecas.forEach(function (pc) {
      const p = P(pc.x, pc.y, 0);
      if (!p) return;
      lista.push({ f: p.f, d: function () { c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s); desenhaPeca(c, { x: 0, y: 0, a: pc.a, cor: pc.cor, w: pc.w, h: pc.h, t: pc.t, life: pc.life }); c.restore(); } });
    });
    maus.forEach(function (mm) {
      if (mm.alt == null) mm.alt = rnd(-60, 60);
      const p = P(mm.x, mm.y, mm.alt);
      if (!p || p.x < -200 || p.x > W + 200) return;
      lista.push({ f: p.f, d: function () { desenhaMauFrente(c, p.x, p.y, p.s, mm, t); } });
    });
    balasMau.forEach(function (b) {
      const p = P(b.x, b.y, 0);
      if (!p) return;
      lista.push({ f: p.f, d: function () { circ(c, p.x, p.y, Math.max(3, 14 * p.s), 'rgba(230,57,70,0.4)'); circ(c, p.x, p.y, Math.max(2, 8 * p.s), '#e63946'); } });
    });
    balas.forEach(function (b) {
      const p = P(b.x, b.y, -18), q = P(b.x - b.vx * 0.04, b.y - b.vy * 0.04, -18);
      if (!p || !q) return;
      lista.push({ f: p.f, d: function () {
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(142,202,230,0.55)'; c.lineWidth = Math.max(4, 16 * p.s); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(p.x, p.y); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(2, 6 * p.s); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(p.x, p.y); c.stroke();
        c.lineCap = 'butt';
      } });
    });
    lista.sort(function (a, b) { return b.f - a.f; });
    lista.forEach(function (o) { o.d(); });
    // a mira mostra para onde vão os tiros
    const alvo = alvoMira();
    if (alvo) {
      const p = P(alvo.x, alvo.y, alvo.o && alvo.o.alt != null ? alvo.o.alt : 0);
      if (p) {
        const s = clamp(50 * p.s, 22, 90);
        c.strokeStyle = '#ffd60a'; c.lineWidth = 4;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) {
          c.beginPath(); c.moveTo(p.x + k[0] * s, p.y + k[1] * s * 0.5); c.lineTo(p.x + k[0] * s, p.y + k[1] * s); c.lineTo(p.x + k[0] * s * 0.5, p.y + k[1] * s); c.stroke();
        });
      }
    }
    textos.forEach(function (tx) {
      const p = P(tx.x, tx.y, 70);
      if (!p) return;
      c.globalAlpha = clamp(1 - tx.age / tx.life, 0, 1);
      c.font = 'bold ' + Math.round(clamp(40 * p.s, 18, 42)) + 'px sans-serif'; c.textAlign = 'center';
      c.fillStyle = '#000000'; c.fillText(tx.t, p.x + 2, p.y + 2);
      c.fillStyle = tx.cor; c.fillText(tx.t, p.x, p.y);
      c.globalAlpha = 1;
    });
    if (nave.auto) {
      const p = P(nave.auto.x, nave.auto.y, 0);
      c.fillStyle = '#ffd60a'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center';
      if (p && p.x > 0 && p.x < W) { c.save(); c.translate(p.x, p.y); c.rotate(t); c.strokeStyle = '#ffd60a'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke(); c.restore(); }
      c.fillText('🧭 Piloto automático' + (nave.auto.nome ? ': ' + nave.auto.nome : ''), cx, Math.max(sa.t + 40, hz - dashY * 0.38));
    }
    c.restore();
    // a moldura branca da janela (a nave é de Lego branco)
    c.fillStyle = '#f1f3f5'; c.strokeStyle = '#adb5bd'; c.lineWidth = 3;
    const topo = Math.max(12, sa.t * 0.5);
    c.fillRect(0, 0, W, topo);
    c.beginPath(); c.moveTo(0, topo); c.lineTo(W * 0.12, topo); c.lineTo(W * 0.03, dashY); c.lineTo(0, dashY); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(W, topo); c.lineTo(W * 0.88, topo); c.lineTo(W * 0.97, dashY); c.lineTo(W, dashY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e9ecef'; c.beginPath(); c.moveTo(cx - 9, topo); c.lineTo(cx + 9, topo); c.lineTo(cx + 5, topo + dashY * 0.12); c.lineTo(cx - 5, topo + dashY * 0.12); c.closePath(); c.fill();
    c.fillStyle = '#f77f00'; c.fillRect(0, topo - 4, W, 4);
    // pancada: a janela fica vermelha um bocadinho
    if (vol.dano > 0) {
      const vg = c.createRadialGradient(cx, hz, Math.min(W, dashY) * 0.3, cx, hz, Math.max(W, dashY) * 0.75);
      vg.addColorStop(0, 'rgba(230,57,70,0)'); vg.addColorStop(1, 'rgba(230,57,70,' + (vol.dano * 0.9) + ')');
      c.fillStyle = vg; c.fillRect(0, 0, W, dashY);
    }
    if (nave.forcaT > 0) { c.fillStyle = 'rgba(183,228,199,' + (nave.forcaT * 0.35) + ')'; c.fillRect(0, 0, W, dashY); }
    // o painel
    c.fillStyle = '#dee2e6';
    c.beginPath(); c.moveTo(0, dashY + 18); c.quadraticCurveTo(cx, dashY - 26, W, dashY + 18); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, dashY + 18); c.quadraticCurveTo(cx, dashY - 26, W, dashY + 18); c.stroke();
    c.fillStyle = '#495057'; rr(c, cx - g.r * 1.6, dashY + 2, g.r * 3.2, Math.min(34, g.r * 0.4), 10); c.fill();
    const cores = ['#e63946', '#ffd166', '#52b788', '#48cae4', '#f77f00'];
    for (let i = 0; i < 9; i++) {
      const on = Math.floor(t * 3 + i * 0.7) % 3 !== 0;
      circ(c, cx - g.r * 1.4 + i * g.r * 0.35, dashY + 2 + Math.min(17, g.r * 0.2), Math.max(4, g.r * 0.07), on ? cores[i % 5] : '#343a40');
    }
    // o escudo e a velocidade em cima do painel
    const ky = dashY - 4;
    for (let i = 0; i < DIF.ESCUDO; i++) circ(c, cx - g.r * 1.45 + i * 16, ky - 10, 6, i < nave.escudo ? '#48cae4' : '#6c757d');
    const vk = clamp(vel / DIF.VMAX, 0, 1);
    for (let i = 0; i < 6; i++) { c.fillStyle = i < vk * 6 + 0.2 ? (i < 4 ? '#52b788' : '#ffd166') : '#6c757d'; c.fillRect(cx + g.r * 0.95 + i * 12, ky - 6 - i * 3, 8, 6 + i * 3); }
    // o volante
    desenhaVolante(c, g.x, g.y, g.r, vol.ang, t);
    // radar redondo no canto: a frente da nave é para cima
    desenhaRadar(c, t);
    if (nave.conserto > 0) {
      c.fillStyle = 'rgba(10,14,40,0.65)'; rr(c, cx - 170, hz - 30, 340, 56, 22); c.fill();
      c.fillStyle = '#ffffff'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.fillText('🔧 Os robôs estão a arranjar...', cx, hz + 6);
    }
    if (vol.dica != null && tempo - vol.dica < 6 && !mapaAberto) {
      c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(clamp(W * 0.045, 14, 26)) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText('👆 arrasta para os lados para virar', cx, dashY * 0.84);
    }
  }
  function desenhaVolante(c, x, y, r, ang, t) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#6c757d'; c.fillRect(-r * 0.12, r * 0.2, r * 0.24, r * 1.4);
    c.rotate(ang);
    c.lineWidth = r * 0.2; c.strokeStyle = '#343a40';
    c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.stroke();
    c.lineWidth = r * 0.08; c.strokeStyle = '#6c757d';
    c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.stroke();
    c.lineWidth = r * 0.14; c.strokeStyle = '#495057'; c.lineCap = 'round';
    [-0.25, Math.PI + 0.25, Math.PI / 2].forEach(function (a) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); c.stroke(); });
    c.lineCap = 'butt';
    circ(c, 0, 0, r * 0.3, '#f8f9fa'); circ(c, 0, 0, r * 0.22, '#f77f00');
    c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(r * 0.24) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 0, 1);
    c.textBaseline = 'alphabetic';
    // as mãos de quem conduz: luvas brancas do piloto ou mãozinhas verdes do bebé
    const bebe = quem === 'bebe';
    [-1, 1].forEach(function (lado) {
      const a = lado < 0 ? Math.PI + 0.35 : -0.35, hx = Math.cos(a) * r * 0.88, hy = Math.sin(a) * r * 0.88;
      circ(c, hx, hy, r * (bebe ? 0.15 : 0.19), bebe ? '#74c69d' : '#ffffff');
      c.strokeStyle = bebe ? '#40916c' : '#adb5bd'; c.lineWidth = 2; c.beginPath(); c.arc(hx, hy, r * (bebe ? 0.15 : 0.19), 0, TAU); c.stroke();
    });
    c.restore();
    if (quem === 'bebe') {
      // as orelhas grandes do bebé espreitam por cima do volante
      c.fillStyle = '#74c69d'; c.strokeStyle = '#40916c'; c.lineWidth = 2;
      [-1, 1].forEach(function (lado) {
        c.beginPath(); c.moveTo(x + lado * r * 0.25, y + r * 1.05); c.lineTo(x + lado * r * 1.15, y + r * 0.55 + Math.sin(t * 3) * 3); c.lineTo(x + lado * r * 0.3, y + r * 0.8); c.closePath(); c.fill(); c.stroke();
      });
    }
  }
  function desenhaRadar(c, t) {
    const R = clamp(Math.min(G.W, G.H) * 0.08, 34, 56);
    const x = G.W - sa.r - 14 - R, y = sa.t + 78 + R, esc = R / 2600;
    c.fillStyle = 'rgba(8,28,21,0.85)'; circ(c, x, y, R, 'rgba(8,28,21,0.85)');
    c.strokeStyle = '#52b788'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
    c.lineWidth = 1; c.beginPath(); c.arc(x, y, R * 0.5, 0, TAU); c.stroke();
    c.save(); c.beginPath(); c.arc(x, y, R - 2, 0, TAU); c.clip();
    function ponto(wx, wy, r, cor) {
      const q = relNave(wx, wy);
      let px = q.l * esc, py = -q.f * esc;
      const m = Math.hypot(px, py); if (m > R - 5) { px *= (R - 5) / m; py *= (R - 5) / m; }
      circ(c, x + px, y + py, r, cor);
    }
    ponto(planeta.x, planeta.y, 6, '#dff3ff');
    casas.forEach(function (cs) { ponto(cs.x, cs.y, 5, cs.amiga ? '#ffffff' : '#ff595e'); });
    maus.forEach(function (mm) { ponto(mm.x, mm.y, 2.5, '#ff595e'); });
    const va = (t * 2) % TAU;
    c.fillStyle = 'rgba(82,183,136,0.25)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, va, va + 0.6); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x - 5, y + 5); c.lineTo(x + 5, y + 5); c.closePath(); c.fill();
  }
  // o caça dos mauzões visto de frente: uma nave larga de cara zangada, com cornos e olhos vermelhos
  function desenhaMauFrente(c, x, y, s, mm, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (mm.tonto > 0) c.rotate(t * 9);
    const fl = mm.flash > 0, corpo = fl ? '#ffffff' : '#5c5f66', esc = fl ? '#ffffff' : '#3a3d42';
    c.strokeStyle = '#1f2125'; c.lineWidth = 3;
    // cornos
    c.fillStyle = esc;
    [-1, 1].forEach(function (l) { c.beginPath(); c.moveTo(l * 18, -14); c.lineTo(l * 34, -40); c.lineTo(l * 38, -12); c.closePath(); c.fill(); c.stroke(); });
    // barbatanas de baixo
    [-1, 1].forEach(function (l) { c.beginPath(); c.moveTo(l * 30, 10); c.lineTo(l * 46, 30); c.lineTo(l * 18, 16); c.closePath(); c.fill(); c.stroke(); });
    // casco largo
    c.fillStyle = corpo; c.beginPath(); c.ellipse(0, 0, 62, 22, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = fl ? '#ffffff' : '#e63946'; c.fillRect(-56, 6, 112, 5);
    // olhos zangados
    [-1, 1].forEach(function (l) {
      c.fillStyle = fl ? '#ffffff' : '#ff595e';
      c.beginPath(); c.moveTo(l * 8, -8); c.lineTo(l * 30, -12); c.lineTo(l * 28, 0); c.lineTo(l * 10, 0); c.closePath(); c.fill();
      circ(c, l * 20, -5, 2.5, '#ffd6d9');
    });
    c.fillStyle = '#1f2125'; c.fillRect(-14, 4, 28, 3);
    c.restore();
  }
  // as naves-mãe vistas de frente: o casco entre as quatro pontas e os geradores vermelhos
  function desenhaCasaFrente(c, cs, P, t) {
    const cnt = [[-HW, -HH], [HW, -HH], [HW, HH], [-HW, HH]].map(function (k) { return P(cs.x + k[0], cs.y + k[1], 0); }).filter(Boolean);
    const pc = P(cs.x, cs.y, 0);
    if (!pc || cnt.length < 2) return;
    let x0 = 1e9, x1 = -1e9;
    cnt.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); });
    if (x1 < -50 || x0 > G.W + 50) return;
    const h = HH * 0.75 * pc.s;
    const cor = cs.amiga ? CORES_CASA[cs.cor] : { casco: '#4a4e57', borda: '#2b2d31', faixa: '#e63946', luz: '#ff595e' };
    c.fillStyle = cor.casco; c.strokeStyle = cor.borda; c.lineWidth = Math.max(2, 8 * pc.s);
    rr(c, x0, pc.y - h, x1 - x0, h * 2, Math.min(h, (x1 - x0) / 2) * 0.6); c.fill(); c.stroke();
    c.fillStyle = cor.faixa; c.fillRect(x0 + (x1 - x0) * 0.05, pc.y - h * 0.15, (x1 - x0) * 0.9, h * 0.3);
    const nJ = Math.max(2, Math.min(12, Math.floor((x1 - x0) / 40)));
    for (let i = 0; i < nJ; i++) circ(c, x0 + (i + 0.5) * (x1 - x0) / nJ, pc.y - h * 0.55, Math.max(1.5, 12 * pc.s), Math.floor(t * 2 + i) % 3 ? cor.luz : '#ffffff');
    if (!cs.amiga) cs.geradores.forEach(function (g) {
      if (g.partido) return;
      const p = P(cs.x + g.dx, cs.y + g.dy, g.dy < 0 ? HH * 0.6 : -HH * 0.6);
      if (!p) return;
      circ(c, p.x, p.y, Math.max(5, 46 * p.s), 'rgba(230,57,70,0.35)');
      circ(c, p.x, p.y, Math.max(3, 30 * p.s), g.flash > 0 ? '#ffffff' : '#e63946');
      circ(c, p.x - 8 * p.s, p.y - 8 * p.s, Math.max(1.5, 9 * p.s), '#ffb3c1');
      if (g.alt == null) g.alt = g.dy < 0 ? HH * 0.6 : -HH * 0.6;
    });
    if (cs.amiga && pc.s > 0.25) {
      c.fillStyle = '#6c757d'; c.font = 'bold ' + Math.round(clamp(60 * pc.s, 12, 40)) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText('🏠', pc.x, pc.y + h * 0.15);
    }
  }

  /* =====================================================================
     A SALA DE BRINCAR DA CASA (pedido do Isaac: "a casa tem que ser mais divertida").
     Escorrega, trampolim até à janela do espaço, piscina de bolas, máquina de gelados,
     pista de carrinhos na parede e robôs a jogar à bola. Na sala dos amigos há uma bola
     de discoteca (festa: todos dançam) e um robô cozinheiro que faz panquecas.
     ===================================================================== */
  const SLIDE = [[ESCORREGA + 50, 232], [ESCORREGA + 110, CHAO - 10], [ESCORREGA + 300, CHAO - 6]];
  function ptSlide(u) {
    const a = SLIDE[0], b = SLIDE[1], d = SLIDE[2], v = 1 - u;
    return { x: v * v * a[0] + 2 * v * u * b[0] + u * u * d[0], y: v * v * a[1] + 2 * v * u * b[1] + u * u * d[1] };
  }
  function brinca_(o) {
    const eu = ped[quem];
    if (eu.faz) return;
    if (o === 'gelado') {
      eu.gelado = 7; brinca.gelados++; brinca.maquina = 1.2;
      sfx('nham'); texto('🍦 Gelado de estrelas!', GELADOS, 250, '#ffffff');
      diz(quem === 'bebe' ? 'Um gelado para o bebé! Que bom!' : 'Um gelado de estrelas! Que bom!', true);
      if (brinca.gelados === 1) estrelas(1);
      return;
    }
    eu.faz = o; eu.fazT = 0; eu.vy = 0; eu.saltos = 0; eu.x0 = eu.x;
    if (o === 'escorrega') { brinca.escorregas++; sfx('hop'); diz('Para o escorrega! Uiii!', true); if (brinca.escorregas === 1) estrelas(1); }
    else if (o === 'trampolim') { eu.x = clamp(eu.x, TRAMPOLIM - 60, TRAMPOLIM + 60); eu.vy = -800; brinca.saltos++; sfx('boing'); brinca.mola = 0.3; diz('Trampolim! Mais alto, mais alto!', true); if (brinca.saltos === 1) estrelas(1); }
    else if (o === 'bolas') { brinca.mergulhos++; sfx('hop'); diz('Para dentro da piscina de bolas!', true); if (brinca.mergulhos === 1) estrelas(1); }
  }
  function salpicaBolas(x, n) {
    const CB = ['#e63946', '#ffd166', '#219ebc', '#52b788', '#ff8fab', '#9d4edd'];
    for (let i = 0; i < n; i++) brinca.bolinhas.push({ x: x + rnd(-40, 40), y: CHAO - 62, vx: rnd(-260, 260), vy: rnd(-700, -320), cor: CB[i % CB.length], t: 0 });
    if (brinca.bolinhas.length > 60) brinca.bolinhas.splice(0, brinca.bolinhas.length - 60);
  }
  function atualizaBrinca(dt) {
    brinca.festa = Math.max(0, brinca.festa - dt);
    brinca.cometa = Math.max(0, brinca.cometa - dt);
    brinca.turbo = Math.max(0, brinca.turbo - dt);
    brinca.maquina = Math.max(0, (brinca.maquina || 0) - dt);
    brinca.mola = Math.max(0, (brinca.mola || 0) - dt);
    brinca.panq = Math.max(0, (brinca.panq || 0) - dt);
    brinca.carro = (brinca.carro + dt * (0.9 + (brinca.turbo > 0 ? 4 : 0))) % TAU;
    if (brinca.festa > 0 && Math.floor(brinca.festa * 2.5) !== Math.floor((brinca.festa + dt) * 2.5)) sfx(['ping', 'beep', 'pop'][Math.floor(brinca.festa * 2.5) % 3]);
    // a bola de futebol dos robôs: vai e vem, e quando se toca nela é golo
    if (brinca.chuto) {
      const k = brinca.chuto; k.t += dt;
      const u = Math.min(1, k.t / 0.7);
      brinca.bolaX = k.x0 + (PISTA + 190 - k.x0) * u; brinca.bolaY = -Math.sin(u * Math.PI) * 120;
      if (u >= 1 && !k.golo) {
        k.golo = true; brinca.golos++; sfx('tada'); estrelas(1);
        texto('⚽ GOLO!', PISTA + 190, CHAO - 150, '#ffd60a'); diz('Golo! Que chuto!', true);
      }
      if (k.t > 1.6) brinca.chuto = null;
    } else {
      brinca.bolaT += dt * 1.6;
      const u = (Math.sin(brinca.bolaT) + 1) / 2;
      brinca.bolaX = PISTA - 120 + u * 220; brinca.bolaY = -Math.abs(Math.cos(brinca.bolaT)) * 40;
    }
    brinca.bolinhas.forEach(function (b) {
      b.t += dt; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const chao = Math.abs(b.x - PISCINA) < 125 ? CHAO - 62 : CHAO - 9;
      if (b.y > chao) { b.y = chao; b.vy *= -0.45; b.vx *= 0.7; }
    });
    brinca.bolinhas = brinca.bolinhas.filter(function (b) { return b.t < 3.5; });
    ['piloto', 'bebe'].forEach(function (q) {
      const p = ped[q];
      p.gelado = Math.max(0, p.gelado - dt);
      if (!p.faz) { p.y = 0; return; }
      p.fazT += dt;
      const T = p.fazT;
      if (p.faz === 'escorrega') {
        // sobe a escada e escorrega pela curva até ao chão
        if (T < 0.9) { const u = T / 0.9; p.x = p.x0 + (ESCORREGA - 30 - p.x0) * Math.min(1, u * 3); p.y = (232 - CHAO) * Math.max(0, (u - 0.25) / 0.75); p.anda += dt * 10; }
        else if (T < 2.1) {
          if (!p.uii) { p.uii = true; sfx('uuu'); texto('Uiii!', ESCORREGA + 120, 260, '#ffffff'); }
          const u = (T - 0.9) / 1.2, e = u * u * (3 - 2 * u), s = ptSlide(e);
          p.x = s.x; p.y = s.y - CHAO; p.dir = 1;
        } else { p.faz = null; p.y = 0; p.uii = false; sfx('hop'); }
      } else if (p.faz === 'trampolim') {
        // três saltos, cada um mais alto (o último chega à janela do espaço)
        p.vy += 1600 * dt; p.y += p.vy * dt;
        if (p.y >= -40 && p.vy > 0) {
          p.saltos++;
          if (p.saltos >= 3) { p.faz = null; p.y = 0; texto('Boing!', TRAMPOLIM, CHAO - 140, '#ffd166'); }
          else { p.y = -40; p.vy = p.saltos === 1 ? -950 : -1100; brinca.mola = 0.3; sfx('boing'); if (p.saltos === 2) { brinca.cometa = 2.4; texto('Uau, o espaço!', TRAMPOLIM, 120, '#ffffff'); } }
        }
        p.y = Math.max(p.y, -380);
      } else if (p.faz === 'bolas') {
        // salta lá para dentro, afunda nas bolas e sai a rir
        if (T < 0.6) { const u = T / 0.6; p.x = p.x0 + (PISCINA - p.x0) * u; p.y = -Math.sin(u * Math.PI) * 140 - 62 * u + 50 * Math.max(0, u - 0.7) / 0.3; }
        else if (T < 2.0) { if (!p.splash) { p.splash = true; salpicaBolas(PISCINA, 18); sfx('pop'); texto('Splash!', PISCINA, CHAO - 150, '#ffffff'); } p.y = 30 + Math.sin(T * 6) * 8; }
        else if (T < 2.5) { const u = (T - 2.0) / 0.5; p.y = 30 - Math.sin(u * Math.PI) * 170 - 30 * u; p.x = PISCINA + 170 * u; }
        else { p.faz = null; p.y = 0; p.splash = false; sfx('giggle'); }
      }
    });
  }
  function toqueBrinca(w) {
    const eu = ped[quem];
    if (dist(w.x, w.y, 1600, 215) < 70) { brinca.festa = 6; sfx('tada'); diz('Festa! Toda a gente a dançar!', true); banner('🪩 FESTA! 🪩', 1800); return true; }
    if (w.x > 1935 && w.x < 2050 && w.y > 300) { brinca.panq = 1.4; sfx('nham'); tijolos(1990, 360, 3, ['#e9c46a', '#f4a261'], 120); texto('🥞 Panquecas!', 1990, 300, '#ffffff'); return true; }
    if (dist(w.x, w.y, TRAMPOLIM, 205) < 95) { brinca.cometa = 2.4; sfx('magia'); texto('Uau!', TRAMPOLIM, 120, '#ffffff'); return true; }
    if (Math.abs(w.x - PISTA) < 150 && w.y > 140 && w.y < 330) { brinca.turbo = 2.2; sfx('vroom'); texto('VRUUM!', PISTA, 150, '#ffd166'); return true; }
    if (Math.abs(w.x - brinca.bolaX) < 70 && w.y > CHAO - 140) { if (!brinca.chuto) { brinca.chuto = { x0: brinca.bolaX, t: 0 }; sfx('hop'); } return true; }
    if (eu.faz) return false;
    if (w.x > ESCORREGA - 60 && w.x < ESCORREGA + 300 && w.y > 200) { brinca_('escorrega'); return true; }
    if (Math.abs(w.x - TRAMPOLIM) < 110 && w.y > 330) { eu.x = TRAMPOLIM; brinca_('trampolim'); return true; }
    if (Math.abs(w.x - PISCINA) < 135 && w.y > 340) { brinca_('bolas'); return true; }
    if (Math.abs(w.x - GELADOS) < 60 && w.y > 260) { brinca_('gelado'); return true; }
    return false;
  }

  function desenhaSalaBrincar(c, t, cor) {
    c.fillStyle = cor.borda; c.fillRect(2900, 140, 30, CHAO - 140);
    c.fillStyle = '#ff8fab'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('🎉 SALA DE BRINCAR 🎉', 3230, 160);
    // bandeirinhas
    for (let i = 0; i < 26; i++) {
      const bx = 2950 + i * 66, by = 182 + Math.sin(i * 0.9) * 6;
      c.fillStyle = ['#e63946', '#ffd166', '#219ebc', '#52b788'][i % 4];
      c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 30, by); c.lineTo(bx + 15, by + 22); c.closePath(); c.fill();
    }
    // ESCORREGA: escada, plataforma e a curva amarela
    c.strokeStyle = '#6c757d'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(ESCORREGA - 50, CHAO); c.lineTo(ESCORREGA - 50, 230); c.moveTo(ESCORREGA - 10, CHAO); c.lineTo(ESCORREGA - 10, 230); c.stroke();
    c.lineWidth = 5; for (let y = CHAO - 30; y > 240; y -= 34) { c.beginPath(); c.moveTo(ESCORREGA - 50, y); c.lineTo(ESCORREGA - 10, y); c.stroke(); }
    c.fillStyle = '#219ebc'; c.fillRect(ESCORREGA - 56, 228, 120, 14);
    c.strokeStyle = '#219ebc'; c.lineWidth = 5; c.beginPath(); c.moveTo(ESCORREGA - 54, 228); c.lineTo(ESCORREGA - 54, 196); c.lineTo(ESCORREGA + 50, 196); c.lineTo(ESCORREGA + 50, 228); c.stroke();
    c.fillStyle = '#6c757d'; c.fillRect(ESCORREGA + 40, 242, 8, CHAO - 242);
    c.lineCap = 'round';
    c.strokeStyle = '#f77f00'; c.lineWidth = 30; c.beginPath(); c.moveTo(SLIDE[0][0], SLIDE[0][1]); c.quadraticCurveTo(SLIDE[1][0], SLIDE[1][1], SLIDE[2][0], SLIDE[2][1]); c.stroke();
    c.strokeStyle = '#ffd166'; c.lineWidth = 20; c.beginPath(); c.moveTo(SLIDE[0][0], SLIDE[0][1]); c.quadraticCurveTo(SLIDE[1][0], SLIDE[1][1], SLIDE[2][0], SLIDE[2][1]); c.stroke();
    c.lineCap = 'butt';
    c.font = '30px sans-serif'; c.fillText('🛝', ESCORREGA + 10, 186);
    // JANELA DO ESPAÇO por cima do trampolim
    c.save();
    circ(c, TRAMPOLIM, 205, 92, '#8d99ae');
    c.beginPath(); c.arc(TRAMPOLIM, 205, 80, 0, TAU); c.clip();
    c.fillStyle = '#0b1033'; c.fillRect(TRAMPOLIM - 82, 123, 164, 164);
    c.fillStyle = '#ffffff';
    for (let s = 0; s < 22; s++) { const sx = TRAMPOLIM - 80 + ((semente(s, 7) * 160 - t * 6) % 160 + 160) % 160; c.fillRect(sx, 125 + semente(s, 8) * 160, 2, 2); }
    circ(c, TRAMPOLIM + 40, 250, 46, '#dff3ff'); circ(c, TRAMPOLIM + 26, 236, 12, '#8ecae6');
    const nv = (t * 0.25) % 1;
    desenhaNaveLadoMini(c, TRAMPOLIM - 100 + nv * 200, 170, t);
    if (brinca.cometa > 0) {
      const u = 1 - brinca.cometa / 2.4, kx = TRAMPOLIM + 90 - u * 200, ky = 140 + u * 90;
      const gc = c.createLinearGradient(kx, ky, kx + 70, ky - 32); gc.addColorStop(0, '#ffffff'); gc.addColorStop(1, 'rgba(255,214,10,0)');
      c.strokeStyle = gc; c.lineWidth = 8; c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx + 70, ky - 32); c.stroke();
      circ(c, kx, ky, 7, '#ffffff');
    }
    c.restore();
    c.strokeStyle = '#ced4da'; c.lineWidth = 6; c.beginPath(); c.moveTo(TRAMPOLIM - 80, 205); c.lineTo(TRAMPOLIM + 80, 205); c.moveTo(TRAMPOLIM, 125); c.lineTo(TRAMPOLIM, 285); c.stroke();
    // TRAMPOLIM
    const afunda = brinca.mola > 0 ? Math.sin(brinca.mola / 0.3 * Math.PI) * 14 : 0;
    c.fillStyle = '#495057'; c.fillRect(TRAMPOLIM - 92, CHAO - 44, 10, 44); c.fillRect(TRAMPOLIM + 82, CHAO - 44, 10, 44);
    c.strokeStyle = '#1d3557'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(TRAMPOLIM - 90, CHAO - 42); c.quadraticCurveTo(TRAMPOLIM, CHAO - 42 + afunda * 2, TRAMPOLIM + 90, CHAO - 42); c.stroke();
    c.strokeStyle = '#e63946'; c.lineWidth = 6; c.beginPath(); c.moveTo(TRAMPOLIM - 96, CHAO - 46); c.lineTo(TRAMPOLIM - 84, CHAO - 46); c.moveTo(TRAMPOLIM + 84, CHAO - 46); c.lineTo(TRAMPOLIM + 96, CHAO - 46); c.stroke();
    c.font = '28px sans-serif'; c.fillText('🤸', TRAMPOLIM, CHAO + 40);
    // PISCINA DE BOLAS (a parte de trás e as bolas)
    const CB = ['#e63946', '#ffd166', '#219ebc', '#52b788', '#ff8fab', '#9d4edd'];
    c.fillStyle = '#48cae4'; rr(c, PISCINA - 132, CHAO - 80, 264, 80, 16); c.fill();
    for (let i = 0; i < 46; i++) circ(c, PISCINA - 118 + semente(i, 9) * 236, CHAO - 58 - semente(i, 10) * 18, 11, CB[i % 6]);
    c.font = '28px sans-serif'; c.fillStyle = '#6c757d'; c.fillText('🔴🟡🔵', PISCINA, CHAO - 110);
    // MÁQUINA DE GELADOS
    const mq = brinca.maquina > 0;
    c.fillStyle = '#ffffff'; c.strokeStyle = '#ff8fab'; c.lineWidth = 5;
    rr(c, GELADOS - 45, 290, 90, CHAO - 290, 14); c.fill(); c.stroke();
    c.fillStyle = '#ff8fab'; c.beginPath(); c.arc(GELADOS, 292, 45, Math.PI, 0); c.fill();
    c.fillStyle = '#ffffff'; c.font = '34px sans-serif'; c.fillText('🍦', GELADOS, 284);
    c.fillStyle = '#6c757d'; c.fillRect(GELADOS - 10, 330, 20, 18);
    if (mq) { const sw = Math.sin(t * 20) * 3; c.fillStyle = '#ffe5ec'; rr(c, GELADOS - 8 + sw, 348, 16, 22, 8); c.fill(); }
    c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(GELADOS - 14, 372); c.lineTo(GELADOS + 14, 372); c.lineTo(GELADOS, 400); c.closePath(); c.fill();
    for (let i = 0; i < 3; i++) circ(c, GELADOS - 20 + i * 20, 430, 7, ['#ff8fab', '#ffd166', '#b7e4c7'][i]);
    c.fillStyle = '#6c757d'; c.font = 'bold 18px sans-serif'; c.fillText('GELADOS', GELADOS, 460);
    // PISTA DE CARRINHOS na parede
    c.strokeStyle = '#495057'; c.lineWidth = 24; c.beginPath(); c.ellipse(PISTA, 245, 130, 66, 0, 0, TAU); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.setLineDash([10, 10]); c.beginPath(); c.ellipse(PISTA, 245, 130, 66, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    const ca = brinca.carro, carX = PISTA + Math.cos(ca) * 130, carY = 245 + Math.sin(ca) * 66;
    c.save(); c.translate(carX, carY); c.rotate(Math.atan2(Math.cos(ca) * 66, -Math.sin(ca) * 130));
    c.fillStyle = '#e63946'; rr(c, -18, -9, 36, 18, 6); c.fill();
    c.fillStyle = '#48cae4'; c.fillRect(-2, -7, 10, 14);
    c.fillStyle = '#1b1b1b'; c.fillRect(-14, -12, 8, 4); c.fillRect(6, -12, 8, 4); c.fillRect(-14, 8, 8, 4); c.fillRect(6, 8, 8, 4);
    if (brinca.turbo > 0) { c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(-18, -5); c.lineTo(-34 - Math.random() * 10, 0); c.lineTo(-18, 5); c.closePath(); c.fill(); }
    c.restore();
    c.fillStyle = '#6c757d'; c.font = '26px sans-serif'; c.fillText('🏎️', PISTA, 252);
    // FUTEBOL dos robôs com uma baliza pequenina
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.strokeRect(PISTA + 170, CHAO - 70, 50, 70);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1;
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(PISTA + 170 + i * 10, CHAO - 70); c.lineTo(PISTA + 170 + i * 10, CHAO); c.stroke(); c.beginPath(); c.moveTo(PISTA + 170, CHAO - 70 + i * 14); c.lineTo(PISTA + 220, CHAO - 70 + i * 14); c.stroke(); }
    desenhaRoboLado(c, PISTA - 150, CHAO, 1, brinca.bolaT * 4, 'amigo', 0, t);
    desenhaRoboLado(c, PISTA + 130, CHAO, -1, brinca.bolaT * 4 + 1, 'amigo', 0, t);
    circ(c, brinca.bolaX, CHAO - 12 + brinca.bolaY, 12, '#ffffff');
    c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(brinca.bolaX, CHAO - 12 + brinca.bolaY, 5, 0, TAU); c.fill();
    c.font = '20px sans-serif'; c.fillStyle = '#6c757d'; c.fillText('⚽ ' + brinca.golos, PISTA + 195, CHAO - 82);
  }
  function desenhaNaveLadoMini(c, x, y, t) {
    c.save(); c.translate(x, y); c.scale(0.18, 0.18); desenhaNaveLado(c, 0, 0, 1, t); c.restore();
  }
  // o que fica à frente dos bonecos: a parede da piscina de bolas e as bolinhas que saltam
  function desenhaFrenteBrincar(c, t) {
    brinca.bolinhas.forEach(function (b) { circ(c, b.x, b.y, 11, b.cor); circ(c, b.x - 3, b.y - 3, 3, 'rgba(255,255,255,0.6)'); });
    const CB = ['#e63946', '#ffd166', '#219ebc', '#52b788', '#ff8fab', '#9d4edd'];
    for (let i = 0; i < 20; i++) circ(c, PISCINA - 120 + (i % 10) * 26.5, CHAO - 50 + Math.floor(i / 10) * 10, 12, CB[(i + 3) % 6]);
    c.fillStyle = 'rgba(0,150,199,0.88)'; rr(c, PISCINA - 136, CHAO - 44, 272, 104, 16); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; rr(c, PISCINA - 136, CHAO - 44, 272, 104, 16); c.stroke();
  }
  // a sala dos amigos mais divertida: bola de discoteca e o robô cozinheiro
  function desenhaFestaCozinha(c, t) {
    c.strokeStyle = '#6c757d'; c.lineWidth = 2; c.beginPath(); c.moveTo(1600, 112); c.lineTo(1600, 185); c.stroke();
    c.save(); c.translate(1600, 215); c.rotate(t * (brinca.festa > 0 ? 3 : 0.5));
    circ(c, 0, 0, 30, '#ced4da');
    for (let i = 0; i < 12; i++) { c.fillStyle = (i + Math.floor(t * 6)) % 3 ? '#ffffff' : '#90e0ef'; c.fillRect(Math.cos(i) * 18 - 4, Math.sin(i * 1.7) * 18 - 4, 8, 8); }
    c.restore();
    c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#6c757d'; c.fillText('🪩', 1600, 270);
    if (brinca.festa > 0) {
      for (let i = 0; i < 7; i++) {
        const lx = 1530 + ((i * 97 + t * 160 * (i % 2 ? 1 : -1)) % 520 + 520) % 520;
        c.fillStyle = ['rgba(230,57,70,0.25)', 'rgba(255,214,10,0.25)', 'rgba(72,202,228,0.25)', 'rgba(157,78,221,0.25)'][i % 4];
        c.beginPath(); c.moveTo(1600, 215); c.lineTo(lx - 40, CHAO); c.lineTo(lx + 40, CHAO); c.closePath(); c.fill();
      }
    }
    // fogão e robô cozinheiro
    c.fillStyle = '#495057'; rr(c, 1945, 400, 100, CHAO - 400, 8); c.fill();
    circ(c, 1975, 400, 12, '#e63946'); circ(c, 2015, 400, 12, '#343a40');
    c.fillStyle = '#212529'; c.fillRect(1960, 392, 34, 6); c.fillRect(1992, 393, 20, 3);
    const pq = brinca.panq > 0 ? Math.sin((1.4 - brinca.panq) / 1.4 * Math.PI) * 60 : 0;
    c.fillStyle = '#e9c46a'; c.beginPath(); c.ellipse(1977, 388 - pq, 14, 4, 0, 0, TAU); c.fill();
    desenhaRoboLado(c, 2030, CHAO, -1, 0, 'amigo', 0, t);
    const hy = CHAO - 86 * ESC;
    c.fillStyle = '#ffffff'; c.fillRect(2030 - 17, hy - 12, 34, 13);
    circ(c, 2022, hy - 20, 13, '#ffffff'); circ(c, 2038, hy - 22, 12, '#ffffff'); circ(c, 2030, hy - 28, 12, '#ffffff');
    c.fillStyle = '#6c757d'; c.font = '20px sans-serif'; c.fillText('🥞', 1995, 470 + 30);
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      modo: modo, mapa: mapaAberto, fade: !!fade, quem: quem, arma: arma, tirosPe: tirosPe ? tirosPe.length : 0,
      nave: nave ? { x: Math.round(nave.x), y: Math.round(nave.y), escudo: nave.escudo, conserto: +nave.conserto.toFixed(2), auto: nave.auto, forcaCd: +nave.forcaCd.toFixed(1) } : null,
      maus: maus ? maus.length : 0, balas: balas ? balas.length : 0, balasMau: balasMau ? balasMau.length : 0, capsulas: capsulas ? capsulas.length : 0,
      casas: casas ? casas.map(function (cs) { return { nome: cs.nome, amiga: cs.amiga, amigos: cs.amigos, geradores: cs.geradores.filter(function (g) { return !g.partido; }).length }; }) : null,
      ped: ped ? { piloto: Math.round(ped.piloto.x), bebe: Math.round(ped.bebe.x) } : null,
      acao: acaoAtual() ? acaoAtual().o : null,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      neve: neve ? { robos: neve.robos.map(function (r) { return r.estado; }).join(','), andador: neve.andador.estado + ':' + neve.andador.hp, bandeira: neve.bandeira, salvo: neve.salvo } : null,
      vol: vol ? { s: +vol.s.toFixed(2), ang: +vol.ang.toFixed(2), a: nave ? +nave.a.toFixed(2) : 0 } : null,
      brinca: brinca ? { festa: +brinca.festa.toFixed(1), golos: brinca.golos, gelados: brinca.gelados, saltos: brinca.saltos, escorregas: brinca.escorregas, mergulhos: brinca.mergulhos, bolinhas: brinca.bolinhas.length, faz: ped[quem].faz, y: Math.round(ped[quem].y) } : null,
      stats: stats
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    // carregar num botão: nome = fogo, forca, acao, mapa, dentro, troca, esq, dir
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    // toque no ecrã (coordenadas CSS), como se fosse um dedo
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99); },
    joy: function (dx, dy) { if (dx == null) { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; } else { joy.on = true; joy.id = -5; joy.cx = joy.rx; joy.cy = joy.ry; joy.dx = dx; joy.dy = dy; } },
    vai: function (x, y) { nave.x = x; nave.y = y; nave.vx = nave.vy = 0; nave.auto = null; },
    modo: function (m, casa) {
      fade = null; mapaAberto = false;
      if (m === 'dentro') entraDentro();
      else if (m === 'mae') entraCasa(casas[casa || 0]);
      else if (m === 'neve') aterra();
      else if (m === 'cockpit') entraCockpit();
      else vaiPara('espaco');
      return modo;
    },
    acabaFade: function () { if (fade) { if (!fade.feito) fade.fn(); fade = null; } return modo; },
    perto: function (o) {
      if (o === 'planeta') S.api.vai(planeta.x - planeta.r - 150, planeta.y);
      else { const cs = casas[o || 0]; S.api.vai(cs.x + HW + 150, cs.y); }
      return acaoAtual() ? acaoAtual().o : null;
    },
    mauAFrente: function () { maus.push({ x: nave.x + 260, y: nave.y, vx: 0, vy: 0, a: Math.PI, hp: DIF.MAU_HP, flash: 0, tonto: 0, cd: 9, dir: 1 }); nave.a = 0; return maus.length; },
    partirMau: function () { if (!maus.length) S.api.mauAFrente(); desmontaMau(maus[0]); return stats.desmontados; },
    partirGeradores: function (i) { const cs = casas[i == null ? 1 : i]; cs.geradores.forEach(function (g) { if (!g.partido) { g.hp = 1; acertaGerador(cs, g, 1); } }); return cs.amiga; },
    mapa: function (on) { mapaAberto = on == null ? !mapaAberto : !!on; return mapaAberto; },
    mapaVai: function (wx, wy) { mapaAberto = true; mapaVai(wx, wy); return nave.auto; },
    tiroNoEu: function () { balasMau.push({ x: nave.x + 60, y: nave.y, vx: -DIF.BALA_V, vy: 0, t: 0 }); },
    robosAmigos: function () { neve.robos.forEach(function (r) { if (r.estado === 'mau') { r.hp = 1; acertaRobo(r, 1); } }); },
    peX: function (x) { ped[quem].x = x; ped[outroDe(quem)].x = x - 70; camx = x; },
    arma: function (i) { if (i != null) arma = i; return ARMAS[arma].nome; },
    aranha: function () { if (neve.andador.estado !== 'amigo') { S.api.andadorAmigo(); neve.andador.estado = 'amigo'; } entraAranha(); return neve.andador.montado; },
    cidade: function () { fade = null; mapaAberto = false; entraCidade(); return modo; },
    // volante: -1 (esquerda) a 1 (direita), como se o dedo arrastasse
    volante: function (v) { vol.dragS = v || 0; },
    brinca: function (o) { brinca_(o); return ped[quem].faz || o; },
    // tocar num sítio do mundo (vistas de lado)
    toqueMundo: function (wx, wy) { escalaPe(); const p = aEcra(wx, wy); toqueDown(98, p); toqueUp(98); },
    andadorAmigo: function () { neve.andador.hp = 1; acertaAndador(1); }
  };

  G.scenes.navebranca = S;
})();
