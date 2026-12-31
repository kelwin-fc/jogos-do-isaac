/* Cena — CARROS VOADORES, ditada pelo Isaac (2026-12-09).

   "Eu quero fazer um jogo novo, que é de carros voadores. E lá tem a costa. A costa é aquele que
   está com pesadas coisas e de cargas de barco. E também tem lá umas coisas brilhantes e um puzzle
   lá que nos transforma em drão. Se nós transformarmos em drão, quer dizer que nós já estamos
   prontos para ser drões. E estamos no aeroporto também a buscar peças e podemos sair do carro.
   A aldeia o castelo do rei vermelho. E há um botão. Vamos conquistarmos o reino todo. Há um botão
   que nos faz ficar às vezes a turbo quando estamos a voar. A aldeia dos moinhos. Conquistamos o
   reino."

   Como ficou (visto de cima, tudo inventado por nós):
   - O nosso CARRO VOADOR é azul com riscas amarelas. Anda no chão e ✈️ voa (as rodas recolhem e
     saem as asas); 🛬 aterra. A voar há o botão 🚀 TURBO, que vai muito depressa um bocadinho e
     depois recarrega. O dedo do lado esquerdo é o volante (aparece onde se toca).
   - 🎨 atira bolas de tinta AZUL. Os soldados do Rei Vermelho, quando levam tinta azul que chegue,
     ficam AZUIS e passam para a nossa equipa (como no "Rei a cavalo"). Ninguém se magoa: as bolas
     deles são de tinta vermelha e só fazem "splash" no carro. Nunca há derrota.
   - 🚪 no chão sai-se do carro e anda-se a pé; 🚗 ao pé do carro volta-se a entrar.
   - O AEROPORTO (a nossa casa): pista, torre, aviões e o hangar. Lá há 6 PEÇAS para ir buscar a
     pé; de duas em duas o carro melhora (asas grandes, canhão duplo, turbo dourado).
   - A COSTA: o porto com navios de carga, contentores pesados e gruas. Lá há 💎 BRILHANTES e o
     PUZZLE 🧩 do dragão. Quem acaba o puzzle fica PRONTO PARA SER DRAGÃO: daí em diante o botão
     🐉 transforma o carro num dragão azul que voa e deita FOGO AZUL mágico (e o 🚗 volta a carro).
   - Para CONQUISTAR O REINO TODO há três terras do Rei Vermelho: a COSTA, a ALDEIA DOS MOINHOS e o
     CASTELO DO REI VERMELHO com a sua aldeia. Quando os soldados de uma terra ficam todos azuis, a
     bandeira passa a ser a nossa. No castelo, o Rei Vermelho tem uma bolha até os guardas ficarem
     azuis; depois também fica nosso amigo. As três terras nossas = O REINO É NOSSO! (festa).
   - 🗺️ MAPA: tocar num sítio leva-nos lá a voar sozinhos.
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const DIF = {
    V_CHAO: 270, V_AR: 390, V_PE: 175, V_DRAGAO: 450, NIVEL_V: 45, TURBO_X: 2.1, TURBO_T: 2.4, TURBO_CD: 4.5,
    TINTA_V: 900, TINTA_T: 0.85, TINTA_CD: 0.24, MIRA: 650, MIRA_ANG: 0.9,
    SOLDADO_HP: 3, REI_HP: 10, MAU_ALCANCE: 560, MAU_CD: [2.2, 3.6], BOLA_V: 270, TONTO: 0.9,
    FOGO_ALCANCE: 270, FOGO_DPS: 4.2, AMIGO_ALCANCE: 420, AMIGO_CD: [1.8, 2.8], AMIGO_DANO: 0.5
  };

  const MW = 6400, MH = 4800;            // o tamanho do reino
  const MAR_X = 5500;                    // daqui para a direita é mar
  const LUGARES = [
    { id: 'aeroporto', nome: 'O AEROPORTO', ic: '✈️', x: 1450, y: 3850, r: 900, nosso: true, fala: 'O aeroporto! Aqui há peças para o carro.' },
    { id: 'costa', nome: 'A COSTA', ic: '🚢', x: 4900, y: 3350, r: 800, nosso: false, fala: 'A costa! Navios de carga e contentores pesados.' },
    { id: 'moinhos', nome: 'A ALDEIA DOS MOINHOS', ic: '🌾', x: 1450, y: 1150, r: 800, nosso: false, fala: 'A aldeia dos moinhos! Vamos conquistá-la!' },
    { id: 'castelo', nome: 'O CASTELO DO REI VERMELHO', ic: '🏰', x: 4100, y: 1150, r: 900, nosso: false, fala: 'O castelo do Rei Vermelho e a sua aldeia!' }
  ];
  const CAST = { x: 4100, y: 1150, h: 330 };      // o castelo (meia largura das muralhas)
  const PUZZLE_POS = { x: 4620, y: 3980 };        // a banca do puzzle na costa
  const NIVEIS = ['', 'ASAS GRANDES', 'CANHÃO DUPLO', 'TURBO DOURADO'];

  let tempo, falaT, stats, sa, modo, mapaAberto, reinoNosso, festa;
  let carro, pessoa, soldados, tintas, bolas, chamas, parts, textos, pecas, brilhos, arvores, casas, nuvens, aviao;
  let pecasTidas, nivel, dragaoPronto, puzzle, camx, camy, camk;
  let botoes, joy, held, just, toques;

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function angDif(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.8;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#ffd60a' }); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function lugar(id) { for (let i = 0; i < LUGARES.length; i++) if (LUGARES[i].id === id) return LUGARES[i]; return null; }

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
    tempo = 0; falaT = 0; mapaAberto = false; reinoNosso = false; festa = 0;
    modo = 'carro';
    stats = { tempo: 0, tiros: 0, convertidos: 0, voos: 0, turbos: 0, saidas: 0, pecas: 0, brilhos: 0, puzzle: 0, dragao: 0, terras: 0, splash: 0, estrelas: 0, autopiloto: 0 };
    sa = seguro();
    LUGARES.forEach(function (l) { l.nosso = l.id === 'aeroporto'; l.bandeiraT = 0; });
    carro = { x: 1250, y: 3700, a: -Math.PI / 2, v: 0, alt: 0, voar: false, dragao: false, turboT: 0, turboCd: 0, cd: 0, tonto: 0, trans: 0, auto: null, asa: 0 };
    pessoa = { x: 0, y: 0, a: 0, anda: 0 };
    pecasTidas = 0; nivel = 0; dragaoPronto = false; puzzle = null;
    tintas = []; bolas = []; chamas = []; parts = []; textos = [];
    camx = carro.x; camy = carro.y; camk = 1;
    criaMundo();
    held = {}; just = {}; toques = {};
    joy = { on: false, id: null, cx: 0, cy: 0, dx: 0, dy: 0, R: 70 };
    botoes = [];
    layout();
    ligaToques();
    banner('🚗✈️ CARROS VOADORES ✈️🚗', 2600);
    diz('O nosso carro voador! Vamos conquistar o reino todo!', true);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function criaMundo() {
    // os soldados do Rei Vermelho, em cada terra
    soldados = [];
    function sold(lug, x, y, extra) {
      const s = { lugar: lug, x: x, y: y, casa: { x: x, y: y }, hp: DIF.SOLDADO_HP, estado: 'mau', cd: rnd(1, 3), flash: 0, salto: 0, a: rnd(0, TAU), fase: rnd(0, TAU), muro: false, rei: false };
      if (extra) for (const k in extra) s[k] = extra[k];
      soldados.push(s);
      return s;
    }
    // a costa: entre os contentores
    [[4560, 2950], [4880, 2860], [5200, 3050], [4700, 3500], [5150, 3620], [4950, 4050]].forEach(function (p) { sold('costa', p[0], p[1]); });
    // a aldeia dos moinhos
    [[1050, 900], [1500, 760], [1900, 1000], [1150, 1400], [1650, 1250], [1900, 1550], [1350, 1700]].forEach(function (p) { sold('moinhos', p[0], p[1]); });
    // o castelo: guardas nas muralhas e na aldeia à volta
    const h = CAST.h;
    [[-h, -h], [h, -h], [-h, h], [h, h], [0, -h], [-h, 0], [h, 0]].forEach(function (p) { sold('castelo', CAST.x + p[0], CAST.y + p[1], { muro: true }); });
    [[3550, 1700], [3600, 650], [4650, 1700], [4700, 650], [4100, 1700]].forEach(function (p) { sold('castelo', p[0], p[1]); });
    sold('castelo', CAST.x, CAST.y - 10, { rei: true, hp: DIF.REI_HP });

    // as peças no aeroporto (só se apanham a pé)
    pecas = [[880, 3500], [1050, 3460], [1720, 3480], [2150, 3620], [600, 4380], [2250, 4380]].map(function (p, i) { return { x: p[0], y: p[1], tipo: i % 3, tida: false }; });
    // as coisas brilhantes na costa
    brilhos = [];
    for (let i = 0; i < 12; i++) brilhos.push({ x: 4500 + semente(i, 4) * 880, y: 2700 + semente(i, 5) * 1450, tido: false, f: semente(i, 6) * TAU });

    // árvores (longe das terras e do mar)
    arvores = [];
    for (let i = 0; arvores.length < 260 && i < 2000; i++) {
      const x = 120 + semente(i, 7) * (MAR_X - 300), y = 120 + semente(i, 8) * (MH - 240);
      if (LUGARES.some(function (l) { return dist(x, y, l.x, l.y) < l.r * 0.85; })) continue;
      if (perto_estrada(x, y)) continue;
      arvores.push({ x: x, y: y, r: 26 + semente(i, 9) * 22, tom: semente(i, 10) });
    }
    // casinhas das aldeias
    casas = [];
    [[1200, 1050], [1700, 1050], [1300, 1250], [1780, 1350], [1000, 1150], [1550, 1550], [1100, 1650]].forEach(function (p, i) { casas.push({ x: p[0], y: p[1], w: 110, h: 80, cor: i % 3, lugar: 'moinhos' }); });
    [[3550, 1550], [3700, 1830], [4500, 1840], [4680, 1550], [3500, 800], [4720, 800], [3900, 1850], [4300, 1850]].forEach(function (p, i) { casas.push({ x: p[0], y: p[1], w: 120, h: 86, cor: (i + 1) % 3, lugar: 'castelo' }); });
    nuvens = [];
    for (let i = 0; i < 26; i++) nuvens.push({ x: semente(i, 11) * MW, y: semente(i, 12) * MH, s: 60 + semente(i, 13) * 80, v: 12 + semente(i, 14) * 14 });
    aviao = { t: 0 };
  }
  // as estradas entre as terras (para as árvores não ficarem no caminho)
  const ESTRADAS = [[1450, 3500, 1450, 1650], [1900, 3700, 4450, 3400], [1900, 1150, 3700, 1150], [4100, 1550, 4800, 2800], [1700, 3400, 3800, 1450]];
  function perto_estrada(x, y) {
    for (let i = 0; i < ESTRADAS.length; i++) {
      const e = ESTRADAS[i], dx = e[2] - e[0], dy = e[3] - e[1], L = dx * dx + dy * dy;
      const t = clamp(((x - e[0]) * dx + (y - e[1]) * dy) / L, 0, 1);
      if (dist(x, y, e[0] + dx * t, e[1] + dy * t) < 120) return true;
    }
    return false;
  }

  /* =====================================================================
     TOQUES (multi-toque, botões desenhados no canvas)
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
    if (puzzle && puzzle.aberto) { puzzleDown(id, p); return; }
    if (mapaAberto) {
      if (botoes.some(function (b) { return b.nome === 'mapa' && dist(p.x, p.y, b.x, b.y) <= b.r * 1.18; })) { mapaAberto = false; sfx('clic'); return; }
      toqueMapa(p); return;
    }
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (dist(p.x, p.y, b.x, b.y) <= b.r * 1.18) {
        toques[id] = { tipo: 'btn', nome: b.nome };
        held[b.nome] = true; just[b.nome] = true;
        sfx('clic');
        return;
      }
    }
    if (p.x < G.W * 0.6) {
      toques[id] = { tipo: 'joy' };
      joy.id = id; joy.on = true; joy.cx = p.x; joy.cy = p.y; joy.dx = 0; joy.dy = 0;
      return;
    }
    toques[id] = { tipo: 'tap' };
  }
  function toqueMove(id, p) {
    if (puzzle && puzzle.aberto) { puzzleMove(id, p); return; }
    if (joy.id === id) {
      const dx = p.x - joy.cx, dy = p.y - joy.cy, m = Math.hypot(dx, dy), R = joy.R;
      if (m > R) { joy.dx = dx / m; joy.dy = dy / m; } else { joy.dx = dx / R; joy.dy = dy / R; }
    }
  }
  function toqueUp(id, p) {
    if (puzzle && puzzle.aberto) { puzzleUp(id, p); }
    const t = toques[id];
    if (!t) return;
    if (t.tipo === 'btn') held[t.nome] = false;
    if (t.tipo === 'joy' && joy.id === id) { joy.id = null; joy.on = false; joy.dx = 0; joy.dy = 0; }
    delete toques[id];
  }

  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.085, 36, 54), r2 = R * 0.78, d = R * 2.4;
    const fx = W - sa.r - 18 - R, fy = H - sa.b - 18 - R;
    const out = [];
    const ac = acaoAtual();
    // os lugares dos botões à direita, à volta do botão grande do canto
    const sitios = deitado
      ? [[fx, fy], [fx - d, fy], [fx, fy - d], [fx - d, fy - d], [fx - d * 2, fy]]
      : [[fx, fy], [fx - d, fy], [fx, fy - d], [fx - d, fy - d], [fx, fy - d * 2]];
    let n = 0;
    function poe(b) { const s = sitios[n++]; b.x = s[0]; b.y = s[1]; if (!b.r) b.r = R; out.push(b); }
    if (modo === 'carro') {
      poe({ nome: 'fogo', ic: carro.dragao ? '🔥' : '🎨', cor: carro.dragao ? '#f3722c' : '#1e6fd9' });
      if (!carro.dragao) poe({ nome: 'voa', ic: carro.voar ? '🛬' : '✈️', cor: '#4361ee' });
      if (carro.voar || carro.dragao) poe({ nome: 'turbo', ic: '🚀', cor: '#e63946', r: R * 0.95, carga: carro.turboCd > 0 ? 1 - carro.turboCd / DIF.TURBO_CD : 1, ativo: carro.turboT > 0 });
      if (dragaoPronto) poe({ nome: 'dragao', ic: carro.dragao ? '🚗' : '🐉', cor: '#7b2cbf', r: R * 0.9 });
      if (ac) poe({ nome: 'acao', ic: ac.ic, cor: '#2a9d8f', pisca: true });
    } else {
      if (ac) poe({ nome: 'acao', ic: ac.ic, cor: '#2a9d8f', pisca: true });
    }
    const tx = sa.l + 14 + r2, ty = sa.t + 14 + r2;
    out.push({ nome: 'mapa', x: tx, y: ty, r: r2, ic: mapaAberto ? '✖' : '🗺️', cor: '#3d405b' });
    botoes = out;
    joy.R = clamp(Math.min(W, H) * 0.14, 55, 82);
    joy.rx = sa.l + 26 + joy.R; joy.ry = H - sa.b - 26 - joy.R;
  }

  /* o que faz o botão de ação aqui (ou nada) */
  function acaoAtual() {
    if (modo === 'carro') {
      if (carro.dragao || carro.alt > 0.05 || carro.voar) return null;
      return { ic: '🚪', o: 'sair' };
    }
    if (modo === 'pe') {
      if (dist(pessoa.x, pessoa.y, PUZZLE_POS.x, PUZZLE_POS.y) < 120 && !dragaoPronto) return { ic: '🧩', o: 'puzzle' };
      if (dist(pessoa.x, pessoa.y, carro.x, carro.y) < 110) return { ic: '🚗', o: 'entrar' };
      if (dist(pessoa.x, pessoa.y, PUZZLE_POS.x, PUZZLE_POS.y) < 120) return { ic: '🧩', o: 'puzzle' };
    }
    return null;
  }

  function carregou(n) {
    const I = G.input;
    const teclas = { fogo: 'fire', voa: 'up', turbo: 'horn', dragao: 'chama', acao: 'campo', mapa: 'desliza' };
    return !!just[n] || !!(teclas[n] && I && I.just && I.just[teclas[n]]);
  }
  function segura(n) {
    const I = G.input;
    if (held[n]) return true;
    if (n === 'fogo' && I && I.held) return !!I.held.fire;
    return false;
  }
  // o volante: o joystick no ecrã ou as setas do teclado
  function volante() {
    if (joy.on) return { x: joy.dx, y: joy.dy };
    const I = G.input, h = (I && I.held) || {};
    let x = (h.right ? 1 : 0) - (h.left ? 1 : 0), y = (h.down ? 1 : 0) - (h.up && modo === 'pe' ? 1 : 0);
    // a seta ↑ do teclado é o ✈️ quando estamos no carro: aí o W/↑ não anda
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
    layout();

    if (puzzle && puzzle.aberto) { atualizaPuzzle(dt); just = {}; return; }

    if (carregou('mapa')) { mapaAberto = !mapaAberto; }
    if (mapaAberto) { just = {}; atualizaMundo(dt); return; }

    if (modo === 'carro') atualizaCarro(dt); else atualizaPe(dt);
    atualizaMundo(dt);

    // a câmara segue o carro (ou o menino a pé)
    const alvo = modo === 'carro' ? carro : pessoa;
    const kb = clamp(Math.min(G.W, G.H) / 640, 0.55, 1.05);
    const kAlvo = modo === 'pe' ? kb * 1.15 : kb * (1 - carro.alt * 0.18);
    camk += (kAlvo - camk) * Math.min(1, dt * 2.5);
    camx += (alvo.x - camx) * Math.min(1, dt * 6);
    camy += (alvo.y - camy) * Math.min(1, dt * 6);
    const mx = G.W / 2 / camk, my = G.H / 2 / camk;
    camx = clamp(camx, Math.min(mx, MW / 2), Math.max(MW - mx, MW / 2));
    camy = clamp(camy, Math.min(my, MH / 2), Math.max(MH - my, MH / 2));
    if (G.audio && G.audio.engineSet) G.audio.engineSet(modo === 'carro' && !carro.dragao ? Math.min(1, Math.abs(carro.v) / 400) * 0.7 : 0);
    just = {};
  };

  function velMax() {
    let v;
    if (carro.dragao) v = DIF.V_DRAGAO;
    else v = carro.alt > 0.5 ? DIF.V_AR + nivel * DIF.NIVEL_V : DIF.V_CHAO + nivel * 20;
    if (carro.turboT > 0) v *= DIF.TURBO_X;
    if (carro.tonto > 0) v *= 0.55;
    return v;
  }

  function atualizaCarro(dt) {
    const c = carro;
    if (c.cd > 0) c.cd -= dt;
    if (c.tonto > 0) c.tonto -= dt;
    if (c.trans > 0) c.trans -= dt;
    if (c.turboCd > 0) c.turboCd -= dt;
    if (c.turboT > 0) { c.turboT -= dt; if (c.turboT <= 0) c.turboCd = DIF.TURBO_CD; }
    if (c.dragao) c.voar = true;

    // botões
    if (carregou('voa') && !c.dragao) {
      if (!c.voar) { c.voar = true; stats.voos++; sfx('whee'); diz('A voar! Carro voador!'); }
      else if (c.x > MAR_X - 40) { diz('Aqui é mar! Vamos aterrar em terra.', true); }
      else { c.voar = false; c.turboT = 0; c.auto = null; sfx('hop'); diz('A aterrar!'); }
    }
    if (carregou('turbo') && (c.voar || c.dragao) && c.alt > 0.5) {
      if (c.turboT <= 0 && c.turboCd <= 0) {
        c.turboT = DIF.TURBO_T + (nivel >= 3 ? 1.2 : 0); stats.turbos++; sfx('whoosh');
        diz('Turbo!'); texto('🚀 TURBO!', c.x, c.y - 70, '#ff6b6b');
      } else if (c.turboT <= 0) diz('O turbo está a carregar.');
    }
    if (carregou('dragao') && dragaoPronto) transforma(!c.dragao);
    if (carregou('acao')) { const ac = acaoAtual(); if (ac && ac.o === 'sair') sai(); }

    // altitude
    const altAlvo = c.voar ? 1 : 0;
    c.alt += clamp(altAlvo - c.alt, -dt * 1.2, dt * 1.2);
    c.asa += dt * (c.dragao ? 7 : 3);

    // conduzir: o carro vira para onde aponta o volante
    const vol = volante();
    let m = Math.hypot(vol.x, vol.y);
    let alvoA = null, alvoV = 0;
    if (m > 0.15) {
      c.auto = null;
      alvoA = Math.atan2(vol.y, vol.x); alvoV = velMax() * Math.min(1, m * 1.1);
    } else if (c.auto) {
      const dx = c.auto.x - c.x, dy = c.auto.y - c.y, d = Math.hypot(dx, dy);
      if (d < 170) {
        diz('Chegámos! ' + c.auto.nome + '.', true); c.auto = null;
      } else { alvoA = Math.atan2(dy, dx); alvoV = velMax(); if (!c.voar) { c.voar = true; stats.voos++; } }
    }
    if (alvoA != null) {
      const vira = (c.alt > 0.5 ? 4.2 : 3.4) * dt;
      c.a += clamp(angDif(c.a, alvoA), -vira, vira);
      const alinhado = Math.max(0.2, Math.cos(angDif(c.a, alvoA)));
      c.v += (alvoV * alinhado - c.v) * Math.min(1, dt * 2.2);
    } else {
      c.v += (0 - c.v) * Math.min(1, dt * (c.alt > 0.5 ? 1.2 : 3));
    }
    if (c.turboT > 0 && c.v < velMax() * 0.8) c.v = velMax() * 0.8;
    let nx = c.x + Math.cos(c.a) * c.v * dt, ny = c.y + Math.sin(c.a) * c.v * dt;
    nx = clamp(nx, 60, MW - 60); ny = clamp(ny, 60, MH - 60);
    if (c.alt < 0.5 && nx > MAR_X - 40) { nx = MAR_X - 40; c.v *= 0.5; if (falaT <= 0) diz('Água! Carrega no avião para voar.'); }
    // no chão não se atravessa as muralhas do castelo (só pelo portão, quando está aberto)
    if (c.alt < 0.5) {
      const r = colideCastelo(nx, ny, 34);
      if (r) { nx = r.x; ny = r.y; c.v *= 0.6; }
    }
    c.x = nx; c.y = ny;
    if (c.turboT > 0 && Math.random() < 0.6) parts.push({ x: c.x - Math.cos(c.a) * 50, y: c.y - Math.sin(c.a) * 50, vx: -Math.cos(c.a) * 120 + rnd(-40, 40), vy: -Math.sin(c.a) * 120 + rnd(-40, 40), t: 0, vida: 0.5, cor: Math.random() < 0.5 ? '#ffd166' : '#ff6b35', r: rnd(5, 10), alt: c.alt });

    // disparar: tinta azul (carro) ou fogo azul (dragão)
    if (segura('fogo')) {
      if (c.dragao) deitaFogo(dt);
      else if (c.cd <= 0) atiraTinta();
    }
    // apanhar brilhantes com o carro
    apanhaBrilhos(c.x, c.y, 70);
    // perto de uma peça de carro: avisar para sair
    if (!c.voar && c.alt < 0.1 && pecas.some(function (p) { return !p.tida && dist(p.x, p.y, c.x, c.y) < 230; })) diz('Uma peça! Sai do carro com a porta para a ir buscar.');
    if (!c.dragao && c.alt < 0.1 && !dragaoPronto && dist(c.x, c.y, PUZZLE_POS.x, PUZZLE_POS.y) < 260) diz('O puzzle do dragão! Sai do carro para o fazer.');
    avisaLugar(c.x, c.y);
  }

  let ultimoLugar = null;
  function avisaLugar(x, y) {
    let aqui = null;
    LUGARES.forEach(function (l) { if (dist(x, y, l.x, l.y) < l.r * 0.75) aqui = l; });
    if (aqui && aqui !== ultimoLugar) {
      banner(aqui.ic + ' ' + aqui.nome + (aqui.nosso ? ' 💙' : ''), 2000);
      if (!aqui.nosso) diz(aqui.fala, true); else if (aqui.id === 'aeroporto') diz(aqui.fala, true); else diz(aqui.nome.toLowerCase() + ' já é nossa!', true);
    }
    ultimoLugar = aqui;
  }

  function colideCastelo(x, y, r) {
    const h = CAST.h, dx = x - CAST.x, dy = y - CAST.y;
    const porta = castelo_aberto() && Math.abs(dx) < 70 && dy > 0;
    // a muralha é um quadrado de lado 2h com 30 de grossura
    const dentro = Math.abs(dx) < h - 15 - r && Math.abs(dy) < h - 15 - r;
    const fora = Math.abs(dx) > h + 15 + r || Math.abs(dy) > h + 15 + r;
    if (dentro || fora || porta) return null;
    // empurra para o lado mais perto (dentro ou fora)
    const ex = Math.abs(dx) - h, ey = Math.abs(dy) - h;
    if (Math.abs(ex) < Math.abs(ey) || Math.abs(dy) < h) {
      if (Math.abs(dx) >= h - 15 - r && Math.abs(dy) <= h + 15) {
        const lado = Math.sign(dx) || 1, fora2 = Math.abs(dx) > h;
        return { x: CAST.x + lado * (fora2 ? h + 16 + r : h - 16 - r), y: y };
      }
    }
    const lado = Math.sign(dy) || 1, fora3 = Math.abs(dy) > h;
    return { x: x, y: CAST.y + lado * (fora3 ? h + 16 + r : h - 16 - r) };
  }
  function castelo_aberto() { return soldados.every(function (s) { return s.lugar !== 'castelo' || !s.muro || s.estado === 'amigo'; }); }

  function alvoPerto(x, y, a, alcance, cone) {
    let best = null, bd = 1e9;
    soldados.forEach(function (s) {
      if (s.estado !== 'mau') return;
      const d = dist(x, y, s.x, s.y);
      if (d > alcance) return;
      const da = Math.abs(angDif(a, Math.atan2(s.y - y, s.x - x)));
      if (da > cone) return;
      const sc = d + da * 300;
      if (sc < bd) { bd = sc; best = s; }
    });
    return best;
  }
  function atiraTinta() {
    const c = carro;
    c.cd = DIF.TINTA_CD;
    const alvo = alvoPerto(c.x, c.y, c.a, DIF.MIRA, DIF.MIRA_ANG);
    const a = alvo ? Math.atan2(alvo.y - c.y, alvo.x - c.x) : c.a;
    const canos = nivel >= 2 ? [-16, 16] : [0];
    canos.forEach(function (o) {
      const px = c.x + Math.cos(c.a) * 44 - Math.sin(c.a) * o, py = c.y + Math.sin(c.a) * 44 + Math.cos(c.a) * o;
      tintas.push({ x: px, y: py, vx: Math.cos(a) * DIF.TINTA_V + Math.cos(c.a) * c.v * 0.4, vy: Math.sin(a) * DIF.TINTA_V + Math.sin(c.a) * c.v * 0.4, t: 0, amigo: true, dano: 1 });
    });
    stats.tiros++;
    sfx('pop');
  }
  function deitaFogo(dt) {
    const c = carro;
    if (Math.random() < 0.9) {
      const a = c.a + rnd(-0.25, 0.25), v = rnd(380, 520);
      chamas.push({ x: c.x + Math.cos(c.a) * 60, y: c.y + Math.sin(c.a) * 60, vx: Math.cos(a) * v + Math.cos(c.a) * c.v, vy: Math.sin(a) * v + Math.sin(c.a) * c.v, t: 0, vida: 0.55, r: rnd(10, 18) });
    }
    if (c.cd <= 0) { c.cd = 0.35; sfx('whoosh'); stats.tiros++; }
    soldados.forEach(function (s) {
      if (s.estado !== 'mau') return;
      const d = dist(c.x, c.y, s.x, s.y);
      if (d > DIF.FOGO_ALCANCE + 20) return;
      if (Math.abs(angDif(c.a, Math.atan2(s.y - c.y, s.x - c.x))) > 0.55) return;
      acerta(s, DIF.FOGO_DPS * dt, true);
    });
  }

  function acerta(s, dano, fogo) {
    if (s.estado !== 'mau') return;
    if (s.rei && !reiPodeSer()) {
      if (!s.bolhaT || s.bolhaT <= 0) { s.bolhaT = 0.6; sfx('boing'); texto('BOING!', s.x, s.y - 60, '#ffffff'); diz('O rei tem uma bolha! Primeiro os guardas do castelo.'); }
      return;
    }
    s.hp -= dano;
    s.flash = 0.15;
    if (!fogo) { sfx('splash'); for (let i = 0; i < 6; i++) parts.push({ x: s.x, y: s.y, vx: rnd(-120, 120), vy: rnd(-120, 120), t: 0, vida: 0.4, cor: '#4cc9f0', r: rnd(4, 8), alt: 0 }); }
    if (s.hp <= 0) converte(s);
  }
  function reiPodeSer() { return soldados.every(function (s) { return s.lugar !== 'castelo' || s.rei || s.estado === 'amigo'; }); }

  function converte(s) {
    s.estado = 'amigo'; s.salto = 1.2; s.cd = rnd(DIF.AMIGO_CD[0], DIF.AMIGO_CD[1]);
    stats.convertidos++;
    sfx(s.rei ? 'tada' : 'heart');
    texto(s.rei ? '👑 AMIGO!' : '💙 AMIGO!', s.x, s.y - 50, '#4cc9f0');
    for (let i = 0; i < 14; i++) parts.push({ x: s.x, y: s.y, vx: rnd(-160, 160), vy: rnd(-160, 160), t: 0, vida: 0.7, cor: ['#4cc9f0', '#ffd60a', '#ffffff'][i % 3], r: rnd(3, 7), alt: 0 });
    if (s.rei) { estrelas(3); diz('O Rei Vermelho agora é nosso amigo! Até mudou a capa para azul!', true); }
    else if (Math.random() < 0.5) diz(['Agora sou da vossa equipa!', 'Viva! Tinta azul!', 'Sou azul! Vou ajudar!'][Math.floor(Math.random() * 3)]);
    if (!s.rei && s.lugar === 'castelo' && reiPodeSer()) { diz('Os guardas são nossos! A bolha do rei desapareceu!', true); banner('👑 A BOLHA DO REI ACABOU!', 2200); }
    if (s.lugar === 'castelo' && s.muro && castelo_aberto() && !S._portaAvisada) { S._portaAvisada = true; texto('🚪 O PORTÃO ABRIU!', CAST.x, CAST.y + CAST.h + 60, '#ffd60a'); }
    verificaTerras();
  }

  function verificaTerras() {
    LUGARES.forEach(function (l) {
      if (l.nosso) return;
      const falta = soldados.some(function (s) { return s.lugar === l.id && s.estado === 'mau'; });
      if (!falta) {
        l.nosso = true; l.bandeiraT = 1.5; stats.terras++;
        estrelas(3); sfx('tada');
        banner('💙 ' + l.nome + ' É NOSSA! 💙', 2800);
        diz(l.nome.toLowerCase() + ' agora é nossa! A bandeira é azul!', true);
      }
    });
    if (!reinoNosso && LUGARES.every(function (l) { return l.nosso; })) {
      reinoNosso = true; festa = 8;
      estrelas(10);
      setTimeout(function () { if (reinoNosso) { banner('👑 CONQUISTÁMOS O REINO TODO! 👑', 4200); diz('Conquistámos o reino todo! O reino é nosso! Boa, Isaac e Zé!', true); sfx('golo'); } }, 1800);
    }
  }

  function sai() {
    modo = 'pe'; stats.saidas++;
    carro.v = 0; carro.turboT = 0; carro.auto = null;
    pessoa.x = carro.x + Math.cos(carro.a + Math.PI / 2) * 70; pessoa.y = carro.y + Math.sin(carro.a + Math.PI / 2) * 70;
    pessoa.a = carro.a; pessoa.anda = 0;
    sfx('door');
    diz('Saímos do carro! Anda com o dedo.', true);
  }
  function entra() {
    modo = 'carro'; sfx('door');
    diz('Para dentro do carro!', true);
  }

  function atualizaPe(dt) {
    const p = pessoa;
    const vol = volante();
    const m = Math.hypot(vol.x, vol.y);
    if (m > 0.15) {
      const v = DIF.V_PE * Math.min(1, m * 1.2);
      p.a = Math.atan2(vol.y, vol.x);
      let nx = p.x + vol.x / Math.max(m, 1) * v * dt, ny = p.y + vol.y / Math.max(m, 1) * v * dt;
      nx = clamp(nx, 40, MAR_X - 30); ny = clamp(ny, 40, MH - 40);
      const r = colideCastelo(nx, ny, 14);
      if (r) { nx = r.x; ny = r.y; }
      p.x = nx; p.y = ny;
      p.anda += dt * 10;
    }
    if (carregou('acao')) {
      const ac = acaoAtual();
      if (ac && ac.o === 'entrar') entra();
      else if (ac && ac.o === 'puzzle') abrePuzzle();
    }
    // apanhar as peças e os brilhantes a pé
    pecas.forEach(function (pc) {
      if (pc.tida || dist(pc.x, pc.y, p.x, p.y) > 50) return;
      pc.tida = true; pecasTidas++; stats.pecas++;
      sfx('star'); estrelas(1);
      texto('🔧 PEÇA!', pc.x, pc.y - 40, '#ffd60a');
      const novo = Math.min(3, Math.floor(pecasTidas / 2));
      if (novo > nivel) {
        nivel = novo;
        banner('🔧 O CARRO TEM ' + NIVEIS[nivel] + '!', 2600);
        diz(['', 'O carro ficou com asas grandes! Voa mais depressa!', 'Canhão duplo! Duas bolas de tinta de cada vez!', 'Turbo dourado! O turbo dura mais!'][nivel], true);
        sfx('suit');
      } else diz(pecasTidas >= 6 ? 'Já temos as peças todas!' : 'Uma peça! Leva-a para o carro.', true);
    });
    apanhaBrilhos(p.x, p.y, 46);
    avisaLugar(p.x, p.y);
  }

  function apanhaBrilhos(x, y, r) {
    brilhos.forEach(function (b) {
      if (b.tido || dist(b.x, b.y, x, y) > r) return;
      b.tido = true; stats.brilhos++;
      sfx('ping'); estrelas(1);
      texto('💎', b.x, b.y - 30, '#bde0fe');
      const n = brilhos.filter(function (q) { return q.tido; }).length;
      if (n === brilhos.length) { diz('Apanhámos as coisas brilhantes todas!', true); banner('💎 TODOS OS BRILHANTES! 💎', 2400); }
      else if (n === 1) diz('Uma coisa brilhante! Há mais na costa.', true);
    });
  }

  function transforma(paraDragao) {
    const c = carro;
    c.dragao = paraDragao; c.trans = 0.8; c.turboT = 0;
    if (paraDragao) { c.voar = true; stats.dragao++; sfx('roar'); diz('Somos um dragão! Fogo azul mágico!', true); }
    else { c.voar = true; sfx('magia'); diz('Outra vez carro voador!', true); }
    for (let i = 0; i < 24; i++) parts.push({ x: c.x, y: c.y, vx: rnd(-220, 220), vy: rnd(-220, 220), t: 0, vida: 0.8, cor: ['#c77dff', '#4cc9f0', '#ffd60a'][i % 3], r: rnd(4, 9), alt: 1 });
  }

  function atualizaMundo(dt) {
    // os soldados
    const alvoX = modo === 'carro' ? carro.x : pessoa.x, alvoY = modo === 'carro' ? carro.y : pessoa.y;
    soldados.forEach(function (s) {
      if (s.flash > 0) s.flash -= dt;
      if (s.salto > 0) s.salto -= dt;
      if (s.bolhaT > 0) s.bolhaT -= dt;
      s.fase += dt;
      if (!s.muro && !s.rei) {
        // passeiam um bocadinho à volta de casa
        s.x = s.casa.x + Math.cos(s.fase * 0.4) * 40; s.y = s.casa.y + Math.sin(s.fase * 0.55) * 30;
      }
      const d = dist(s.x, s.y, alvoX, alvoY);
      if (s.estado === 'mau') {
        s.a = Math.atan2(alvoY - s.y, alvoX - s.x);
        if (modo === 'carro' && d < DIF.MAU_ALCANCE && !mapaAberto) {
          s.cd -= dt;
          if (s.cd <= 0) {
            s.cd = rnd(DIF.MAU_CD[0], DIF.MAU_CD[1]) * (s.rei ? 0.6 : 1);
            const a = Math.atan2(carro.y - s.y, carro.x - s.x) + rnd(-0.12, 0.12);
            bolas.push({ x: s.x, y: s.y, vx: Math.cos(a) * DIF.BOLA_V, vy: Math.sin(a) * DIF.BOLA_V, t: 0, r: s.rei ? 13 : 9 });
          }
        }
      } else {
        // os amigos ajudam quando estamos perto
        if (d < 800) {
          s.cd -= dt;
          if (s.cd <= 0) {
            s.cd = rnd(DIF.AMIGO_CD[0], DIF.AMIGO_CD[1]);
            const alvo = alvoPerto(s.x, s.y, 0, DIF.AMIGO_ALCANCE, 9);
            if (alvo && !(alvo.rei && !reiPodeSer())) {
              const a = Math.atan2(alvo.y - s.y, alvo.x - s.x);
              tintas.push({ x: s.x, y: s.y, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, t: 0, amigo: true, dano: DIF.AMIGO_DANO, pequena: true });
            }
          }
        }
        if (d < 300) s.a = Math.atan2(alvoY - s.y, alvoX - s.x);
      }
    });
    // a tinta azul
    tintas = tintas.filter(function (b) {
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.t > DIF.TINTA_T) return false;
      for (let i = 0; i < soldados.length; i++) {
        const s = soldados[i];
        if (s.estado !== 'mau') continue;
        if (dist(b.x, b.y, s.x, s.y) < (s.rei ? 52 : 38)) { acerta(s, b.dano, false); return false; }
      }
      return true;
    });
    // as bolas de tinta vermelha (só fazem splash)
    bolas = bolas.filter(function (b) {
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.t > 2.4) return false;
      if (modo === 'carro' && dist(b.x, b.y, carro.x, carro.y) < 38) {
        if (carro.dragao) { sfx('boing'); texto('BOING!', carro.x, carro.y - 60, '#ffffff'); }
        else {
          carro.tonto = DIF.TONTO; stats.splash++;
          sfx('splash'); texto('SPLASH!', carro.x, carro.y - 60, '#ff6b6b');
          for (let i = 0; i < 8; i++) parts.push({ x: carro.x, y: carro.y, vx: rnd(-140, 140), vy: rnd(-140, 140), t: 0, vida: 0.5, cor: '#ef233c', r: rnd(4, 8), alt: carro.alt });
          if (Math.random() < 0.4) diz(['Ai, tinta vermelha! Não faz mal.', 'Splash! O carro fica a pingar.', 'Eles têm tinta vermelha!'][Math.floor(Math.random() * 3)]);
        }
        return false;
      }
      return true;
    });
    chamas = chamas.filter(function (f) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; return f.t < f.vida; });
    parts = parts.filter(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; return p.t < p.vida; });
    textos = textos.filter(function (t) { t.age += dt; return t.age < t.life; });
    nuvens.forEach(function (n) { n.x += n.v * dt; if (n.x > MW + 200) n.x = -200; });
    LUGARES.forEach(function (l) { if (l.bandeiraT > 0) l.bandeiraT -= dt; });
    aviao.t += dt;
    if (festa > 0) {
      festa -= dt;
      if (Math.random() < dt * 5) {
        const fx = camx + rnd(-G.W / 2, G.W / 2) / camk, fy = camy + rnd(-G.H / 2, G.H / 3) / camk;
        const cor = ['#ffd60a', '#4cc9f0', '#ff6b6b', '#c77dff', '#80ffdb'][Math.floor(Math.random() * 5)];
        for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; parts.push({ x: fx, y: fy, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0, vida: 1.1, cor: cor, r: 5, alt: 1 }); }
        sfx('pop');
      }
    }
  }

  /* =====================================================================
     O MAPA
     ===================================================================== */
  function mapaRect() {
    const top = sa.t + 80, bot = sa.b + 30, lad = Math.max(sa.l, sa.r) + 20;
    const s = Math.min((G.W - 2 * lad) / MW, (G.H - top - bot) / MH);
    const w = MW * s, h = MH * s;
    return { x: (G.W - w) / 2, y: top + ((G.H - top - bot) - h) / 2, s: s, w: w, h: h };
  }
  function toqueMapa(p) {
    const m = mapaRect();
    const wx = (p.x - m.x) / m.s, wy = (p.y - m.y) / m.s;
    if (wx < 0 || wy < 0 || wx > MW || wy > MH) return;
    let melhor = null, bd = 1e9;
    LUGARES.forEach(function (l) { const d = dist(wx, wy, l.x, l.y); if (d < bd) { bd = d; melhor = l; } });
    if (melhor && bd < 900) mapaVai(melhor);
  }
  function mapaVai(l) {
    mapaAberto = false;
    if (modo !== 'carro') { diz('Primeiro entra no carro!', true); return; }
    carro.auto = { x: l.x, y: l.id === 'castelo' ? l.y + CAST.h + 250 : l.y, nome: l.nome.toLowerCase() };
    if (!carro.voar) { carro.voar = true; stats.voos++; }
    stats.autopiloto++;
    sfx('whee');
    diz('Vamos a voar para ' + l.nome.toLowerCase() + '!', true);
  }

  /* =====================================================================
     O PUZZLE DO DRAGÃO (na costa)
     ===================================================================== */
  const PZ_C = 3, PZ_L = 2;     // 3 colunas e 2 linhas = 6 peças
  let pzImg = null; G.cofre(function () { pzImg = null; });
  function imagemPuzzle() {
    if (pzImg || typeof document === 'undefined') return pzImg;
    const cv = document.createElement('canvas');
    cv.width = 300; cv.height = 200;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, '#8ecae6'); g.addColorStop(1, '#e0fbfc');
    c.fillStyle = g; c.fillRect(0, 0, 300, 200);
    circ(c, 262, 36, 22, '#ffd166');
    c.fillStyle = '#95d5b2'; c.beginPath(); c.ellipse(80, 215, 150, 50, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(250, 220, 120, 50, 0, 0, TAU); c.fill();
    dragaoDeLado(c, 146, 118, 0.86);
    return (pzImg = cv);
  }
  // o nosso dragão azul visto de lado (para o puzzle)
  function dragaoDeLado(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    // cauda
    c.strokeStyle = '#1e6fd9'; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-40, 20); c.quadraticCurveTo(-110, 40, -120, -10); c.stroke();
    c.fillStyle = '#f77f00'; c.beginPath(); c.moveTo(-120, -10); c.lineTo(-138, -30); c.lineTo(-108, -26); c.closePath(); c.fill();
    // asa de trás
    c.fillStyle = '#7b2cbf'; c.beginPath(); c.moveTo(-10, -20); c.lineTo(-70, -85); c.lineTo(-40, -40); c.lineTo(-60, -40); c.lineTo(10, -10); c.closePath(); c.fill();
    // corpo
    c.fillStyle = '#1e6fd9'; c.beginPath(); c.ellipse(0, 14, 58, 36, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffb703'; c.beginPath(); c.ellipse(8, 26, 40, 20, 0, 0, TAU); c.fill();
    // pernas
    c.fillStyle = '#1e6fd9'; rr(c, -36, 34, 20, 30, 8); c.fill(); rr(c, 18, 34, 20, 30, 8); c.fill();
    // pescoço e cabeça
    c.beginPath(); c.moveTo(30, -4); c.quadraticCurveTo(54, -40, 62, -52); c.lineTo(84, -44); c.quadraticCurveTo(66, -10, 52, 16); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(80, -58, 34, 24, -0.15, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(104, -50, 18, 13, -0.1, 0, TAU); c.fill();
    // chifres
    c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(66, -78); c.lineTo(58, -100); c.lineTo(76, -80); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(82, -80); c.lineTo(84, -104); c.lineTo(92, -78); c.closePath(); c.fill();
    // olho e sorriso
    circ(c, 88, -64, 9, '#ffffff'); circ(c, 91, -64, 5, '#1d3557'); circ(c, 93, -66, 2, '#ffffff');
    c.strokeStyle = '#1d3557'; c.lineWidth = 3; c.beginPath(); c.arc(104, -48, 9, 0.2, 1.4); c.stroke();
    circ(c, 116, -54, 2.5, '#1d3557');
    // asa da frente
    c.fillStyle = '#9d4edd'; c.beginPath(); c.moveTo(-4, -8); c.lineTo(-30, -100); c.lineTo(-4, -64); c.lineTo(14, -96); c.lineTo(26, -54); c.lineTo(40, -70); c.lineTo(30, -6); c.closePath(); c.fill();
    // picos nas costas
    c.fillStyle = '#ffd60a';
    for (let i = 0; i < 4; i++) { const px = -40 + i * 18; c.beginPath(); c.moveTo(px, -16 + i * -2); c.lineTo(px + 8, -32 + i * -2); c.lineTo(px + 14, -14 + i * -2); c.closePath(); c.fill(); }
    // um bocadinho de fogo azul
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.moveTo(120, -50); c.quadraticCurveTo(140, -64, 150, -50); c.quadraticCurveTo(140, -38, 120, -48); c.closePath(); c.fill();
    c.restore();
  }

  function abrePuzzle() {
    if (!puzzle) {
      const ordem = [0, 1, 2, 3, 4, 5].sort(function () { return Math.random() - 0.5; });
      puzzle = { aberto: true, pecas: [], feito: false, fimT: 0, arrasta: null };
      for (let i = 0; i < PZ_C * PZ_L; i++) puzzle.pecas.push({ i: i, col: i % PZ_C, lin: Math.floor(i / PZ_C), casa: ordem.indexOf(i), posta: false, x: 0, y: 0, arr: false });
    }
    puzzle.aberto = true; puzzle.arrasta = null;
    joy.on = false; joy.id = null; joy.dx = joy.dy = 0; held = {}; toques = {};
    stats.puzzle++;
    sfx('magia');
    diz('O puzzle do dragão! Arrasta as peças para o sítio certo.', true);
  }
  function pzLayout() {
    const W = G.W, H = G.H, deitado = W > H;
    const top = sa.t + (deitado ? 70 : 120), bot = sa.b + 16, lad = Math.max(sa.l, sa.r) + 16;
    let cel, bx, by, tray;
    if (deitado) {
      cel = Math.min((W - 2 * lad) * 0.55 / PZ_C, (H - top - bot) / (PZ_L + 0.3));
      bx = lad + 10; by = top + ((H - top - bot) - cel * PZ_L) / 2;
      tray = { x: bx + cel * PZ_C + 30, y: top, w: W - lad - (bx + cel * PZ_C + 30), h: H - top - bot, cols: 2 };
    } else {
      cel = Math.min((W - 2 * lad) / (PZ_C + 0.2), (H - top - bot) * 0.45 / PZ_L);
      bx = (W - cel * PZ_C) / 2; by = top;
      tray = { x: lad, y: by + cel * PZ_L + 24, w: W - 2 * lad, h: H - bot - (by + cel * PZ_L + 24), cols: 3 };
    }
    const k = Math.min(1, Math.min(tray.w / tray.cols, tray.h / Math.ceil(6 / tray.cols)) / (cel * 1.08));
    return { cel: cel, bx: bx, by: by, tray: tray, k: k };
  }
  function pzCasa(pc, L) {
    const t = L.tray, cols = t.cols, rows = Math.ceil(6 / cols);
    const cx = t.x + (pc.casa % cols + 0.5) * t.w / cols, cy = t.y + (Math.floor(pc.casa / cols) + 0.5) * t.h / rows;
    return { x: cx, y: cy };
  }
  function pzSitio(pc, L) { return { x: L.bx + (pc.col + 0.5) * L.cel, y: L.by + (pc.lin + 0.5) * L.cel }; }
  function pzFechar() { const r = 28; return { x: sa.l + 14 + r, y: sa.t + 14 + r, r: r }; }
  function puzzleDown(id, p) {
    const f = pzFechar();
    if (dist(p.x, p.y, f.x, f.y) < f.r * 1.3) { puzzle.aberto = false; sfx('clic'); diz('Voltamos ao puzzle quando quiseres.', true); return; }
    if (puzzle.feito || puzzle.arrasta) return;
    const L = pzLayout();
    for (let i = puzzle.pecas.length - 1; i >= 0; i--) {
      const pc = puzzle.pecas[i];
      if (pc.posta) continue;
      const h = pzCasa(pc, L), meia = L.cel * L.k / 2;
      if (Math.abs(p.x - h.x) < meia + 8 && Math.abs(p.y - h.y) < meia + 8) {
        puzzle.arrasta = { id: id, pc: pc, ox: p.x - h.x, oy: p.y - h.y };
        pc.arr = true; pc.x = h.x; pc.y = h.y;
        sfx('clic');
        return;
      }
    }
  }
  function puzzleMove(id, p) {
    const a = puzzle.arrasta;
    if (!a || a.id !== id) return;
    a.pc.x = p.x - a.ox; a.pc.y = p.y - a.oy;
  }
  function puzzleUp(id, p) {
    const a = puzzle.arrasta;
    if (!a || a.id !== id) return;
    const L = pzLayout(), pc = a.pc, s = pzSitio(pc, L);
    pc.arr = false; puzzle.arrasta = null;
    if (dist(pc.x, pc.y, s.x, s.y) < L.cel * 0.55) pzPoe(pc);
    else { sfx('boing'); diz('Esse não é o sítio. Olha para o desenho clarinho!'); }
  }
  function pzPoe(pc) {
    pc.posta = true; sfx('pop');
    const faltam = puzzle.pecas.filter(function (q) { return !q.posta; }).length;
    if (faltam === 0) {
      puzzle.feito = true; puzzle.fimT = 2.2;
      sfx('tada'); estrelas(3);
      diz('Acabámos o puzzle! Estamos prontos para ser dragão!', true);
    } else diz(['Boa!', 'Muito bem!', 'Encaixou!', 'Isso mesmo!'][faltam % 4]);
  }
  function atualizaPuzzle(dt) {
    if (puzzle.feito && puzzle.fimT > 0) {
      puzzle.fimT -= dt;
      if (puzzle.fimT <= 0) {
        puzzle.aberto = false; dragaoPronto = true;
        modo = 'carro';
        carro.x = pessoa.x; carro.y = pessoa.y - 60;
        transforma(true);
        banner('🐉 PRONTOS PARA SER DRAGÃO! 🐉', 3000);
        diz('Estamos prontos para ser dragão! O botão do dragão troca entre carro e dragão.', true);
      }
    }
    parts = parts.filter(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < p.vida; });
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    if (G.real) G.real.segue(camx * camk, camy * camk);      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H;
    c.fillStyle = '#7cc47f'; c.fillRect(0, 0, W, H);
    c.save();
    c.translate(W / 2, H / 2); c.scale(camk, camk); c.translate(-camx, -camy);
    const vx0 = camx - W / 2 / camk - 150, vx1 = camx + W / 2 / camk + 150, vy0 = camy - H / 2 / camk - 150, vy1 = camy + H / 2 / camk + 150;
    function ve(x, y, m) { return x > vx0 - (m || 0) && x < vx1 + (m || 0) && y > vy0 - (m || 0) && y < vy1 + (m || 0); }

    desenhaChao(c, t, ve);
    desenhaAeroporto(c, t);
    desenhaCosta(c, t);
    desenhaMoinhos(c, t);
    desenhaCastelo(c, t);
    casas.forEach(function (h) { if (ve(h.x, h.y)) desenhaCasa(c, h); });
    arvores.forEach(function (a) { if (ve(a.x, a.y)) desenhaArvore(c, a); });
    // peças e brilhantes
    pecas.forEach(function (p) { if (!p.tida && ve(p.x, p.y)) desenhaPeca(c, p, t); });
    brilhos.forEach(function (b) { if (!b.tido && ve(b.x, b.y)) desenhaBrilho(c, b, t); });
    if (!dragaoPronto) desenhaBancaPuzzle(c, t);
    // soldados
    soldados.forEach(function (s) { if (ve(s.x, s.y)) desenhaSoldado(c, s, t); });
    // tinta
    bolas.forEach(function (b) { circ(c, b.x, b.y, b.r, '#ef233c'); circ(c, b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.35, 'rgba(255,255,255,0.6)'); });
    tintas.forEach(function (b) { const r = b.pequena ? 7 : 10; circ(c, b.x, b.y, r, '#1e90ff'); circ(c, b.x - r * 0.3, b.y - r * 0.3, r * 0.35, 'rgba(255,255,255,0.7)'); });
    parts.forEach(function (p) { if (p.alt > 0.5) return; c.globalAlpha = 1 - p.t / p.vida; circ(c, p.x, p.y, p.r, p.cor); });
    c.globalAlpha = 1;
    // o menino a pé e o carro
    if (modo === 'pe') { desenhaCarro(c, t); desenhaPessoa(c, t); }
    else desenhaCarro(c, t);
    chamas.forEach(function (f) { const k = f.t / f.vida; c.globalAlpha = 1 - k; circ(c, f.x, f.y, f.r * (1 + k), k < 0.3 ? '#e0fbfc' : '#4cc9f0'); });
    c.globalAlpha = 1;
    parts.forEach(function (p) { if (p.alt <= 0.5) return; c.globalAlpha = 1 - p.t / p.vida; circ(c, p.x, p.y, p.r, p.cor); });
    c.globalAlpha = 1;
    // nuvens por cima quando se voa
    const na = modo === 'carro' ? carro.alt : 0;
    nuvens.forEach(function (n) {
      if (!ve(n.x, n.y, 200)) return;
      c.globalAlpha = 0.25 + 0.35 * na;
      circ(c, n.x, n.y, n.s, '#ffffff'); circ(c, n.x + n.s * 0.8, n.y + n.s * 0.15, n.s * 0.75, '#ffffff'); circ(c, n.x - n.s * 0.8, n.y + n.s * 0.2, n.s * 0.65, '#ffffff');
    });
    c.globalAlpha = 1;
    // textos
    textos.forEach(function (tx) {
      c.globalAlpha = 1 - tx.age / tx.life;
      c.font = 'bold 30px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.strokeText(tx.t, tx.x, tx.y - tx.age * 40);
      c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, tx.y - tx.age * 40);
    });
    c.globalAlpha = 1;
    c.restore();

    desenhaHUD(c, t);
    if (joy.on) {
      c.globalAlpha = 0.35; circ(c, joy.cx, joy.cy, joy.R, '#ffffff'); c.globalAlpha = 0.8;
      circ(c, joy.cx + joy.dx * joy.R, joy.cy + joy.dy * joy.R, joy.R * 0.42, '#ffffff'); c.globalAlpha = 1;
    } else if (tempo < 8 && !mapaAberto && !(puzzle && puzzle.aberto)) {
      c.globalAlpha = 0.18 + 0.1 * Math.sin(t * 3); circ(c, joy.rx, joy.ry, joy.R, '#ffffff'); c.globalAlpha = 1;
      c.font = Math.round(joy.R * 0.6) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('👆', joy.rx, joy.ry); c.textBaseline = 'alphabetic';
    }
    if (mapaAberto) desenhaMapa(c, t);
    if (!(puzzle && puzzle.aberto)) desenhaBotoes(c, t);
    else desenhaPuzzle(c, t);
  };

  function desenhaChao(c, t, ve) {
    // relva com manchas
    for (let i = 0; i < 60; i++) {
      const x = semente(i, 20) * MAR_X, y = semente(i, 21) * MH;
      if (!ve(x, y, 300)) continue;
      c.fillStyle = i % 2 ? '#6fb873' : '#8bd08b';
      c.beginPath(); c.ellipse(x, y, 260, 160, semente(i, 22) * 3, 0, TAU); c.fill();
    }
    // estradas
    c.lineCap = 'round';
    ESTRADAS.forEach(function (e) {
      c.strokeStyle = '#d4b483'; c.lineWidth = 110; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.stroke();
      c.strokeStyle = '#e9d5a8'; c.lineWidth = 80; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.stroke();
    });
    // um lago
    c.fillStyle = '#48cae4'; c.beginPath(); c.ellipse(2900, 2500, 380, 230, 0.3, 0, TAU); c.fill();
    c.strokeStyle = '#ade8f4'; c.lineWidth = 6; c.beginPath(); c.ellipse(2900, 2500, 380, 230, 0.3, 0, TAU); c.stroke();
    // a praia e o mar
    c.fillStyle = '#f1dca7'; c.fillRect(MAR_X - 90, 0, 120, MH);
    const g = c.createLinearGradient(MAR_X, 0, MW, 0);
    g.addColorStop(0, '#3fa7d6'); g.addColorStop(1, '#1b6ca8');
    c.fillStyle = g; c.fillRect(MAR_X, 0, MW - MAR_X + 400, MH);
    c.fillRect(MAR_X, -400, MW, 400);
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 4;
    for (let i = 0; i < 40; i++) {
      const x = MAR_X + 60 + semente(i, 30) * (MW - MAR_X), y = semente(i, 31) * MH + Math.sin(t + i) * 8;
      if (!ve(x, y)) continue;
      c.beginPath(); c.arc(x, y, 18, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    }
    // fora do reino: mar à volta (para a câmara)
    c.fillStyle = '#5aa469';
    c.fillRect(-2000, -2000, 2000, MH + 4000); c.fillRect(0, -2000, MAR_X, 2000); c.fillRect(0, MH, MAR_X, 2000);
  }

  function desenhaAeroporto(c, t) {
    // a pista
    c.fillStyle = '#495057'; c.fillRect(650, 4120, 1700, 170);
    c.fillStyle = '#ffffff';
    for (let x = 720; x < 2300; x += 120) c.fillRect(x, 4198, 70, 14);
    c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.fillText('09', 700, 4225);
    // caminho até ao hangar e chão de cimento
    c.fillStyle = '#adb5bd'; c.fillRect(800, 3350, 1500, 520); c.fillRect(1350, 3860, 140, 270);
    // o hangar (aberto)
    c.fillStyle = '#6c757d'; c.fillRect(840, 3380, 520, 300);
    c.fillStyle = '#8d99ae'; for (let i = 0; i < 7; i++) c.fillRect(850 + i * 72, 3390, 60, 280);
    c.fillStyle = '#343a40'; c.fillRect(900, 3670, 400, 20);
    c.fillStyle = '#ffffff'; c.font = 'bold 46px sans-serif'; c.fillText('HANGAR', 1100, 3550);
    // a torre de controlo
    circ(c, 1950, 3520, 90, '#e9ecef'); circ(c, 1950, 3520, 66, '#90e0ef'); circ(c, 1950, 3520, 30, '#e63946');
    c.strokeStyle = '#495057'; c.lineWidth = 5; c.beginPath(); c.arc(1950, 3520, 90, 0, TAU); c.stroke();
    // aviões parados
    desenhaAviao(c, 1700, 3760, -Math.PI / 2, 1, '#ffffff', '#e63946');
    desenhaAviao(c, 2120, 3760, -Math.PI / 2, 0.9, '#ffffff', '#4361ee');
    // um avião que descola de vez em quando
    const ciclo = aviao.t % 14;
    if (ciclo < 7) {
      const k = ciclo / 7, x = 680 + k * k * 2600, esc = 1 + Math.max(0, k - 0.55) * 1.6;
      if (esc > 1.05) { c.globalAlpha = 0.25; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, 4205 + (esc - 1) * 90, 70, 30, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
      desenhaAviao(c, x, 4205 - (esc - 1) * 60, 0, esc, '#ffffff', '#ffb703');
    }
    bandeira(c, 1500, 3330, true, t);
  }
  function desenhaAviao(c, x, y, a, k, cor, risca) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
    c.fillStyle = cor;
    rr(c, -80, -14, 160, 28, 14); c.fill();
    c.beginPath(); c.moveTo(-10, 0); c.lineTo(-40, -95); c.lineTo(-15, -95); c.lineTo(30, 0); c.lineTo(-15, 95); c.lineTo(-40, 95); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-60, 0); c.lineTo(-82, -36); c.lineTo(-70, -36); c.lineTo(-50, 0); c.lineTo(-70, 36); c.lineTo(-82, 36); c.closePath(); c.fill();
    c.fillStyle = risca; c.fillRect(-60, -4, 120, 8);
    c.fillStyle = '#90e0ef'; rr(c, 52, -9, 18, 18, 6); c.fill();
    c.restore();
  }

  function desenhaCosta(c, t) {
    // o cais de cimento
    c.fillStyle = '#9aa1a8'; c.fillRect(4380, 2550, MAR_X - 4380 + 40, 1700);
    c.fillStyle = '#868e96'; c.fillRect(MAR_X, 2700, 200, 300); c.fillRect(MAR_X, 3500, 200, 300);
    c.strokeStyle = '#ffd60a'; c.lineWidth = 8; c.setLineDash([30, 24]);
    c.beginPath(); c.moveTo(4400, 3300); c.lineTo(MAR_X, 3300); c.stroke(); c.setLineDash([]);
    // contentores pesados
    const cores = ['#e63946', '#f4a261', '#2a9d8f', '#457b9d', '#e9c46a', '#8338ec'];
    for (let i = 0; i < 18; i++) {
      const col = i % 6, lin = Math.floor(i / 6);
      const x = 4460 + col * 150, y = 2620 + lin * 210 + (lin > 1 ? 600 : 0);
      contentor(c, x, y, cores[(i * 7) % 6]);
      if (i % 4 === 0) contentor(c, x + 6, y - 8, cores[(i * 3 + 2) % 6]);
    }
    // gruas
    [[5300, 2780], [5300, 3600]].forEach(function (g, i) {
      c.fillStyle = '#ffb703'; c.fillRect(g[0] - 40, g[1] - 40, 80, 80);
      const a = Math.PI + Math.sin(t * 0.4 + i * 2) * 0.9;
      c.save(); c.translate(g[0], g[1]); c.rotate(a);
      c.fillStyle = '#fb8500'; c.fillRect(-30, -14, 420, 28);
      c.strokeStyle = '#ffb703'; c.lineWidth = 3;
      for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(k * 30 - 30, -14); c.lineTo(k * 30, 14); c.stroke(); }
      contentor(c, 320, -38, '#2a9d8f', 0.8);
      c.restore();
      circ(c, g[0], g[1], 22, '#023047');
    });
    // navios de carga no mar
    [[5950, 2860, 0], [6050, 3700, 1]].forEach(function (n, i) {
      const y = n[1] + Math.sin(t * 0.8 + i) * 6;
      c.save(); c.translate(n[0], y);
      c.fillStyle = i ? '#1d3557' : '#9d0208';
      c.beginPath(); c.moveTo(-140, -360); c.quadraticCurveTo(0, -470, 140, -360); c.lineTo(140, 360); c.lineTo(-140, 360); c.closePath(); c.fill();
      c.fillStyle = '#f1faee'; c.fillRect(-110, 250, 220, 90);
      c.fillStyle = '#90e0ef'; c.fillRect(-90, 262, 180, 20);
      for (let k = 0; k < 10; k++) { contentor(c, -100 + (k % 2) * 105, -330 + Math.floor(k / 2) * 110, cores[(k + i * 3) % 6], 0.85); }
      c.restore();
    });
    bandeira(c, 4450, 2560, lugar('costa').nosso, t, lugar('costa').bandeiraT);
  }
  function contentor(c, x, y, cor, k) {
    k = k || 1;
    const w = 130 * k, h = 60 * k;
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 6, y + 6, w, h);
    c.fillStyle = cor; c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2;
    for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(x + i * w / 8, y + 3); c.lineTo(x + i * w / 8, y + h - 3); c.stroke(); }
  }

  function desenhaMoinhos(c, t) {
    // campos
    [[900, 500, '#e9c46a'], [1650, 450, '#a7c957'], [2050, 1350, '#e9c46a'], [800, 1550, '#a7c957']].forEach(function (f) {
      c.fillStyle = f[2]; c.fillRect(f[0] - 170, f[1] - 110, 340, 220);
      c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 4;
      for (let i = -150; i < 170; i += 30) { c.beginPath(); c.moveTo(f[0] + i, f[1] - 110); c.lineTo(f[0] + i, f[1] + 110); c.stroke(); }
    });
    // os moinhos
    [[1050, 700], [1850, 720], [1500, 1350], [2150, 1700]].forEach(function (m, i) {
      c.fillStyle = 'rgba(0,0,0,0.2)'; circ(c, m[0] + 10, m[1] + 12, 58, 'rgba(0,0,0,0.2)');
      circ(c, m[0], m[1], 56, '#f8f9fa'); circ(c, m[0], m[1], 38, '#bc6c25');
      c.save(); c.translate(m[0], m[1]); c.rotate(t * (1.2 + i * 0.2));
      for (let k = 0; k < 4; k++) {
        c.rotate(TAU / 4);
        c.fillStyle = '#6c584c'; c.fillRect(-5, 0, 10, 150);
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(5, 30, 34, 118);
        c.strokeStyle = '#6c584c'; c.lineWidth = 2; for (let j = 40; j < 148; j += 22) { c.beginPath(); c.moveTo(5, j); c.lineTo(39, j); c.stroke(); }
      }
      c.restore();
      circ(c, m[0], m[1], 12, '#3a2e26');
    });
    bandeira(c, 1450, 950, lugar('moinhos').nosso, t, lugar('moinhos').bandeiraT);
  }

  function desenhaCastelo(c, t) {
    const x = CAST.x, y = CAST.y, h = CAST.h;
    const nosso = lugar('castelo').nosso, aberto = castelo_aberto();
    // o pátio
    c.fillStyle = '#c9ada7'; c.fillRect(x - h, y - h, h * 2, h * 2);
    // a torre do meio (onde está o rei)
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x - 110 + 12, y - 110 + 12, 220, 220);
    c.fillStyle = '#adb5bd'; c.fillRect(x - 110, y - 110, 220, 220);
    c.fillStyle = '#ced4da'; c.fillRect(x - 85, y - 85, 170, 170);
    ameias(c, x - 110, y - 110, 220, 220);
    // as muralhas
    c.fillStyle = '#8d99ae';
    c.fillRect(x - h - 18, y - h - 18, h * 2 + 36, 36);
    c.fillRect(x - h - 18, y - h - 18, 36, h * 2 + 36);
    c.fillRect(x + h - 18, y - h - 18, 36, h * 2 + 36);
    // a muralha de baixo com o portão
    c.fillRect(x - h - 18, y + h - 18, h - 52, 36);
    c.fillRect(x + 70, y + h - 18, h - 52, 36);
    ameias(c, x - h - 18, y - h - 18, h * 2 + 36, h * 2 + 36);
    // o portão
    c.fillStyle = aberto ? '#6b4423' : '#5c3d2e';
    if (aberto) { c.fillRect(x - 70, y + h + 18, 22, 60); c.fillRect(x + 48, y + h + 18, 22, 60); }
    else { c.fillRect(x - 70, y + h - 16, 140, 32); c.strokeStyle = '#2b2118'; c.lineWidth = 4; for (let i = -60; i <= 60; i += 20) { c.beginPath(); c.moveTo(x + i, y + h - 16); c.lineTo(x + i, y + h + 16); c.stroke(); } }
    // as torres dos cantos
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (k) {
      circ(c, x + k[0] * h + 8, y + k[1] * h + 10, 62, 'rgba(0,0,0,0.25)');
      circ(c, x + k[0] * h, y + k[1] * h, 60, '#8d99ae'); circ(c, x + k[0] * h, y + k[1] * h, 44, '#adb5bd');
    });
    bandeira(c, x - h, y - h - 40, nosso, t, lugar('castelo').bandeiraT);
    bandeira(c, x + h, y - h - 40, nosso, t, lugar('castelo').bandeiraT);
    bandeira(c, x + 70, y - 150, nosso, t, lugar('castelo').bandeiraT);
  }
  function ameias(c, x, y, w, h) {
    c.fillStyle = '#6c757d';
    for (let i = 0; i < w; i += 36) { c.fillRect(x + i, y, 18, 10); c.fillRect(x + i, y + h - 10, 18, 10); }
    for (let i = 0; i < h; i += 36) { c.fillRect(x, y + i, 10, 18); c.fillRect(x + w - 10, y + i, 10, 18); }
  }
  function bandeira(c, x, y, nossa, t, anim) {
    c.fillStyle = '#5c3d2e'; c.fillRect(x - 4, y - 70, 8, 80);
    const cor = nossa ? '#1e6fd9' : '#d62828', ond = Math.sin(t * 4 + x) * 6;
    const s = anim > 0 ? 1 + Math.sin(anim * 12) * 0.2 : 1;
    c.save(); c.translate(x + 4, y - 70); c.scale(s, s);
    c.fillStyle = cor; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -8 + ond, 64, 4 + ond); c.lineTo(64, 40 + ond); c.quadraticCurveTo(30, 30 - ond, 0, 40); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText(nossa ? '★' : '♛', 30, 30);
    c.restore();
  }

  function desenhaCasa(c, h) {
    const cores = [['#e76f51', '#c44536'], ['#f4a261', '#d08c4f'], ['#e9c46a', '#c9a646']], k = cores[h.cor];
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(h.x - h.w / 2 + 10, h.y - h.h / 2 + 12, h.w, h.h);
    c.fillStyle = k[0]; c.beginPath(); c.moveTo(h.x - h.w / 2, h.y - h.h / 2); c.lineTo(h.x + h.w / 2, h.y - h.h / 2); c.lineTo(h.x + h.w / 2, h.y); c.lineTo(h.x - h.w / 2, h.y); c.closePath(); c.fill();
    c.fillStyle = k[1]; c.fillRect(h.x - h.w / 2, h.y, h.w, h.h / 2);
    c.fillStyle = '#6c584c'; c.fillRect(h.x + h.w / 4 - 8, h.y - h.h / 2 - 6, 16, 18);
  }
  function desenhaArvore(c, a) {
    circ(c, a.x + 10, a.y + 12, a.r, 'rgba(0,0,0,0.18)');
    circ(c, a.x, a.y, a.r, a.tom < 0.5 ? '#2d6a4f' : '#40916c');
    circ(c, a.x - a.r * 0.3, a.y - a.r * 0.3, a.r * 0.55, a.tom < 0.5 ? '#40916c' : '#52b788');
  }
  function desenhaPeca(c, p, t) {
    const s = 1 + Math.sin(t * 4 + p.x) * 0.1;
    c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 5); circ(c, p.x, p.y, 40, '#ffd60a'); c.globalAlpha = 1;
    c.save(); c.translate(p.x, p.y); c.scale(s, s);
    if (p.tipo === 0) {   // roda
      circ(c, 0, 0, 24, '#212529'); circ(c, 0, 0, 12, '#adb5bd'); circ(c, 0, 0, 4, '#212529');
    } else if (p.tipo === 1) {   // asa
      c.fillStyle = '#4361ee'; c.beginPath(); c.moveTo(-26, 10); c.lineTo(26, -14); c.lineTo(26, 0); c.lineTo(-26, 18); c.closePath(); c.fill();
      c.fillStyle = '#ffd60a'; c.fillRect(-6, -2, 12, 8);
    } else {   // motor
      c.fillStyle = '#6c757d'; rr(c, -22, -14, 44, 28, 8); c.fill();
      circ(c, 22, 0, 10, '#ff6b35'); c.fillStyle = '#adb5bd'; c.fillRect(-16, -8, 30, 4); c.fillRect(-16, 4, 30, 4);
    }
    c.restore();
    c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText('🔧', p.x, p.y - 38);
  }
  function desenhaBrilho(c, b, t) {
    const s = 0.8 + 0.25 * Math.sin(t * 5 + b.f);
    c.save(); c.translate(b.x, b.y); c.scale(s, s);
    c.globalAlpha = 0.4; circ(c, 0, 0, 30, '#bde0fe'); c.globalAlpha = 1;
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.moveTo(0, -20); c.lineTo(16, -4); c.lineTo(0, 22); c.lineTo(-16, -4); c.closePath(); c.fill();
    c.fillStyle = '#caf0f8'; c.beginPath(); c.moveTo(0, -20); c.lineTo(7, -4); c.lineTo(0, 10); c.lineTo(-7, -4); c.closePath(); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.rotate(t * 2 + b.f);
    c.beginPath(); c.moveTo(-34, 0); c.lineTo(-24, 0); c.moveTo(24, 0); c.lineTo(34, 0); c.stroke();
    c.restore();
  }
  function desenhaBancaPuzzle(c, t) {
    const x = PUZZLE_POS.x, y = PUZZLE_POS.y;
    c.globalAlpha = 0.3 + 0.2 * Math.sin(t * 4); circ(c, x, y, 90, '#c77dff'); c.globalAlpha = 1;
    c.fillStyle = '#7b2cbf'; rr(c, x - 60, y - 40, 120, 80, 12); c.fill();
    c.fillStyle = '#ffffff'; rr(c, x - 48, y - 30, 96, 60, 8); c.fill();
    c.font = '48px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🧩', x - 18, y); c.fillText('🐉', x + 24, y); c.textBaseline = 'alphabetic';
  }

  function desenhaSoldado(c, s, t) {
    const amigo = s.estado === 'amigo';
    const tun = amigo ? '#1e6fd9' : '#d62828', esc = amigo ? '#164e9c' : '#9d0208';
    const k = s.rei ? 2 : 1.35, pula = s.salto > 0 ? Math.abs(Math.sin(s.salto * 10)) * 14 : 0;
    c.save(); c.translate(s.x, s.y - pula);
    circ(c, 4, 8 + pula, 20 * k, 'rgba(0,0,0,0.22)');
    c.scale(k, k);
    if (s.rei) {   // a capa
      c.fillStyle = esc; c.beginPath(); c.arc(0, 4, 26, 0, TAU); c.fill();
    }
    c.rotate(s.a);
    // braços e a bola de tinta na mão
    circ(c, 4, -16, 7, '#f1c27d'); circ(c, 4, 16, 7, '#f1c27d');
    circ(c, 12, 16, 7, amigo ? '#1e90ff' : '#ef233c');
    // corpo
    c.fillStyle = s.flash > 0 ? '#ffffff' : tun; c.beginPath(); c.ellipse(0, 0, 14, 19, 0, 0, TAU); c.fill();
    c.rotate(-s.a);
    // cabeça com elmo ou coroa
    circ(c, 0, 0, 11, '#f1c27d');
    if (s.rei) {
      c.fillStyle = '#ffd60a';
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.5; c.beginPath(); c.arc(Math.cos(a) * 8, Math.sin(a) * 8, 4, 0, TAU); c.fill(); }
      circ(c, 0, 0, 6, '#ffd60a');
    } else { c.fillStyle = amigo ? '#4cc9f0' : '#adb5bd'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); circ(c, 0, 0, 4, tun); }
    c.restore();
    if (s.rei && s.estado === 'mau' && !reiPodeSer()) {
      c.globalAlpha = 0.25 + 0.15 * Math.sin(t * 4) + (s.bolhaT > 0 ? 0.3 : 0);
      circ(c, s.x, s.y, 62, '#ff99c8'); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.beginPath(); c.arc(s.x, s.y, 62, 0, TAU); c.stroke();
    }
    // a vida (pontinhos) dos maus
    if (s.estado === 'mau' && s.hp < (s.rei ? DIF.REI_HP : DIF.SOLDADO_HP)) {
      const tot = s.rei ? DIF.REI_HP : DIF.SOLDADO_HP, w = s.rei ? 80 : 40;
      c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(s.x - w / 2, s.y - 44 * k, w, 8);
      c.fillStyle = '#1e90ff'; c.fillRect(s.x - w / 2, s.y - 44 * k, w * (1 - Math.max(0, s.hp) / tot), 8);
    }
    if (amigo && s.salto > 0) { c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText('💙', s.x, s.y - 40 * k); }
  }

  function desenhaPessoa(c, t) {
    const p = pessoa, bal = Math.sin(p.anda) * 8;
    circ(c, p.x + 4, p.y + 6, 18, 'rgba(0,0,0,0.22)');
    c.save(); c.translate(p.x, p.y); c.rotate(p.a);
    // pés
    c.fillStyle = '#343a40'; c.beginPath(); c.ellipse(bal, -8, 8, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-bal, 8, 8, 5, 0, 0, TAU); c.fill();
    // braços
    circ(c, -bal * 0.6, -16, 6, '#f1c27d'); circ(c, bal * 0.6, 16, 6, '#f1c27d');
    // corpo (casaco amarelo do piloto)
    c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(0, 0, 12, 17, 0, 0, TAU); c.fill();
    c.rotate(-p.a);
    // cabeça e cabelo
    circ(c, 0, 0, 11, '#f1c27d');
    c.fillStyle = '#6f4518'; c.beginPath(); c.arc(0, 0, 11, Math.PI * 0.9 + p.a * 0, Math.PI * 2.1); c.fill();
    c.restore();
  }

  function desenhaCarro(c, t) {
    const k = carro, alt = k.alt;
    // a sombra
    c.globalAlpha = 0.28 - alt * 0.12;
    c.fillStyle = '#000';
    c.save(); c.translate(k.x + alt * 50, k.y + alt * 80); c.rotate(k.a); c.beginPath(); c.ellipse(0, 0, 52, 30, 0, 0, TAU); c.fill(); c.restore();
    c.globalAlpha = 1;
    const esc = 1 + alt * 0.3 + (k.trans > 0 ? Math.sin(k.trans * 20) * 0.15 : 0);
    c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.scale(esc, esc);
    if (k.tonto > 0) c.rotate(Math.sin(t * 30) * 0.08);
    if (k.dragao) desenhaDragaoCima(c, t);
    else desenhaCarroCima(c, t, alt);
    c.restore();
    if (k.trans > 0) { c.globalAlpha = k.trans; circ(c, k.x, k.y, 90 * (1.4 - k.trans), '#ffffff'); c.globalAlpha = 1; }
  }
  function desenhaCarroCima(c, t, alt) {
    const turbo = carro.turboT > 0;
    // jatos de trás
    if (alt > 0.2) {
      const L = (turbo ? 60 : 22) * (0.8 + Math.random() * 0.4);
      c.fillStyle = turbo ? (nivel >= 3 ? '#ffd60a' : '#ff6b35') : '#4cc9f0';
      c.beginPath(); c.moveTo(-46, -12); c.lineTo(-46 - L, -6); c.lineTo(-46, 0); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-46, 12); c.lineTo(-46 - L, 6); c.lineTo(-46, 0); c.closePath(); c.fill();
    }
    // asas (saem quando voa)
    if (alt > 0.02) {
      const wa = (nivel >= 1 ? 62 : 44) * alt;
      c.fillStyle = nivel >= 1 ? '#ffd60a' : '#4361ee';
      c.beginPath(); c.moveTo(-14, -20); c.lineTo(-28, -20 - wa); c.lineTo(6, -20 - wa * 0.7); c.lineTo(16, -20); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-14, 20); c.lineTo(-28, 20 + wa); c.lineTo(6, 20 + wa * 0.7); c.lineTo(16, 20); c.closePath(); c.fill();
    }
    // rodas (recolhem quando voa)
    const rw = 1 - alt;
    if (rw > 0.05) {
      c.fillStyle = '#212529';
      [[-28, -24], [28, -24], [-28, 24], [28, 24]].forEach(function (r) { rr(c, r[0] - 11, r[1] - 6 * rw, 22, 12 * rw, 4); c.fill(); });
    }
    // corpo
    c.fillStyle = '#1e6fd9'; rr(c, -48, -24, 96, 48, 16); c.fill();
    c.fillStyle = '#ffd60a'; c.fillRect(-48, -5, 96, 10);
    // vidros
    c.fillStyle = '#bde0fe'; rr(c, 8, -18, 20, 36, 6); c.fill();
    c.fillStyle = '#a2d2ff'; rr(c, -30, -16, 14, 32, 5); c.fill();
    // tejadilho com o Isaac lá dentro
    c.fillStyle = '#164e9c'; rr(c, -16, -18, 24, 36, 6); c.fill();
    circ(c, -4, -6, 7, '#f1c27d'); c.fillStyle = '#6f4518'; c.beginPath(); c.arc(-4, -6, 7, Math.PI * 0.5, Math.PI * 1.5); c.fill();
    // faróis
    circ(c, 46, -16, 5, '#fff3b0'); circ(c, 46, 16, 5, '#fff3b0');
    // o canhão de tinta
    c.fillStyle = '#343a40';
    if (nivel >= 2) { c.fillRect(30, -20, 26, 7); c.fillRect(30, 13, 26, 7); } else c.fillRect(30, -4, 28, 8);
    // aileron dourado do turbo
    if (nivel >= 3) { c.fillStyle = '#ffd60a'; c.fillRect(-54, -26, 10, 52); }
  }
  function desenhaDragaoCima(c, t) {
    const bat = Math.sin(carro.asa) * 0.35;
    // cauda
    c.strokeStyle = '#1e6fd9'; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(-80, Math.sin(t * 4) * 30, -120, Math.sin(t * 4 + 1) * 20); c.stroke();
    c.fillStyle = '#f77f00'; c.beginPath(); c.arc(-124, Math.sin(t * 4 + 1) * 20, 9, 0, TAU); c.fill();
    // asas a bater
    c.fillStyle = '#9d4edd';
    [-1, 1].forEach(function (lado) {
      c.save(); c.scale(1, lado); c.rotate(-bat);
      c.beginPath(); c.moveTo(-14, -18); c.lineTo(-40, -110); c.lineTo(-10, -80); c.lineTo(10, -112); c.lineTo(24, -70); c.lineTo(40, -88); c.lineTo(26, -18); c.closePath(); c.fill();
      c.restore();
    });
    // corpo
    c.fillStyle = '#1e6fd9'; c.beginPath(); c.ellipse(0, 0, 46, 26, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffd60a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-30 + i * 16, -5); c.lineTo(-22 + i * 16, 0); c.lineTo(-30 + i * 16, 5); c.closePath(); c.fill(); }
    // cabeça
    c.fillStyle = '#1e6fd9'; c.beginPath(); c.ellipse(52, 0, 24, 18, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(40, -12); c.lineTo(28, -30); c.lineTo(48, -16); c.closePath(); c.fill(); c.beginPath(); c.moveTo(40, 12); c.lineTo(28, 30); c.lineTo(48, 16); c.closePath(); c.fill();
    circ(c, 58, -9, 5, '#ffffff'); circ(c, 58, 9, 5, '#ffffff'); circ(c, 60, -9, 2.5, '#1d3557'); circ(c, 60, 9, 2.5, '#1d3557');
    // o Isaac às cavalitas
    circ(c, -2, 0, 10, '#ffd60a'); circ(c, 2, 0, 7, '#f1c27d');
    if (carro.turboT > 0) { c.fillStyle = '#4cc9f0'; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(-40, -20); c.lineTo(-120, 0); c.lineTo(-40, 20); c.closePath(); c.fill(); c.globalAlpha = 1; }
  }

  function desenhaHUD(c, t) {
    const W = G.W, deitado = W > G.H;
    const y = deitado || W > 560 ? sa.t + 14 : sa.t + 76;
    const terras = LUGARES.filter(function (l) { return l.id !== 'aeroporto'; });
    const nb = brilhos.filter(function (b) { return b.tido; }).length;
    const itens = terras.map(function (l) { return { ic: l.ic, cor: l.nosso ? '#1e6fd9' : '#d62828' }; });
    const w = itens.length * 46 + 2 * 78 + 20, x0 = W / 2 - w / 2;
    c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, x0, y, w, 44, 22); c.fill();
    c.textBaseline = 'middle'; c.textAlign = 'center';
    itens.forEach(function (it, i) {
      const x = x0 + 16 + i * 46 + 18;
      circ(c, x, y + 22, 18, it.cor);
      c.font = '20px sans-serif'; c.fillText(it.ic, x, y + 23);
    });
    let x = x0 + 16 + itens.length * 46 + 4;
    c.font = 'bold 20px sans-serif'; c.fillStyle = '#ffffff'; c.textAlign = 'left';
    c.fillText('💎' + nb, x, y + 23); x += 78;
    c.fillText('🔧' + pecasTidas, x, y + 23);
    c.textBaseline = 'alphabetic';
    if (reinoNosso) { c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('👑', W / 2, y + 74 + Math.sin(t * 3) * 4); }
  }

  function desenhaMapa(c, t) {
    const m = mapaRect();
    c.fillStyle = 'rgba(10,20,40,0.82)'; c.fillRect(0, 0, G.W, G.H);
    c.save(); c.translate(m.x, m.y); c.scale(m.s, m.s);
    c.fillStyle = '#7cc47f'; c.fillRect(0, 0, MAR_X, MH);
    c.fillStyle = '#3fa7d6'; c.fillRect(MAR_X, 0, MW - MAR_X, MH);
    c.lineCap = 'round'; c.strokeStyle = '#e9d5a8'; c.lineWidth = 110;
    ESTRADAS.forEach(function (e) { c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.stroke(); });
    c.fillStyle = '#48cae4'; c.beginPath(); c.ellipse(2900, 2500, 380, 230, 0.3, 0, TAU); c.fill();
    LUGARES.forEach(function (l) {
      c.globalAlpha = 0.45; circ(c, l.x, l.y, l.r * 0.7, l.nosso ? '#1e6fd9' : '#d62828'); c.globalAlpha = 1;
      c.font = '380px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l.ic, l.x, l.y);
      c.font = 'bold 170px sans-serif'; c.fillStyle = '#ffffff'; c.lineWidth = 30; c.strokeStyle = 'rgba(0,0,0,0.6)';
      const nome = l.nome.replace('O CASTELO DO REI VERMELHO', 'CASTELO DO REI').replace('A ALDEIA DOS MOINHOS', 'MOINHOS');
      c.strokeText(nome, l.x, l.y + 330); c.fillText(nome, l.x, l.y + 330);
    });
    // nós
    const eu = modo === 'carro' ? carro : pessoa;
    const pul = 1 + Math.sin(t * 6) * 0.2;
    circ(c, eu.x, eu.y, 150 * pul, '#ffd60a');
    c.font = '220px sans-serif'; c.fillText(modo === 'carro' ? (carro.dragao ? '🐉' : '🚗') : '🧒', eu.x, eu.y);
    c.restore();
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#ffffff'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center';
    c.fillText('Toca num sítio para ir lá a voar', G.W / 2, m.y + m.h + 22 > G.H - 4 ? G.H - 8 : m.y + m.h + 22);
  }

  function desenhaPuzzle(c, t) {
    const L = pzLayout(), img = imagemPuzzle();
    c.fillStyle = 'rgba(40,10,60,0.92)'; c.fillRect(0, 0, G.W, G.H);
    c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(clamp(G.W / 22, 18, 30)) + 'px sans-serif'; c.textAlign = 'center';
    c.fillText('🧩 O PUZZLE DO DRAGÃO 🐉', G.W / 2, sa.t + (G.W > G.H ? 44 : 100));
    // o quadro com o desenho clarinho
    c.fillStyle = '#ffffff'; c.fillRect(L.bx - 6, L.by - 6, L.cel * PZ_C + 12, L.cel * PZ_L + 12);
    if (img) { c.globalAlpha = 0.22; c.drawImage(img, L.bx, L.by, L.cel * PZ_C, L.cel * PZ_L); c.globalAlpha = 1; }
    c.strokeStyle = 'rgba(123,44,191,0.5)'; c.lineWidth = 2;
    for (let i = 0; i <= PZ_C; i++) { c.beginPath(); c.moveTo(L.bx + i * L.cel, L.by); c.lineTo(L.bx + i * L.cel, L.by + L.cel * PZ_L); c.stroke(); }
    for (let i = 0; i <= PZ_L; i++) { c.beginPath(); c.moveTo(L.bx, L.by + i * L.cel); c.lineTo(L.bx + L.cel * PZ_C, L.by + i * L.cel); c.stroke(); }
    function peca(pc, x, y, k, sombra) {
      const s = L.cel * k;
      if (sombra) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x - s / 2 + 6, y - s / 2 + 8, s, s); }
      if (img) c.drawImage(img, pc.col * 100, pc.lin * 100, 100, 100, x - s / 2, y - s / 2, s, s);
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.strokeRect(x - s / 2, y - s / 2, s, s);
    }
    puzzle.pecas.forEach(function (pc) { if (pc.posta) { const s = pzSitio(pc, L); peca(pc, s.x, s.y, 1, false); } });
    puzzle.pecas.forEach(function (pc) { if (!pc.posta && !pc.arr) { const h = pzCasa(pc, L); peca(pc, h.x, h.y, L.k, true); } });
    puzzle.pecas.forEach(function (pc) { if (pc.arr) peca(pc, pc.x, pc.y, 1.05, true); });
    if (puzzle.feito) {
      c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8);
      c.font = 'bold 40px sans-serif'; c.fillStyle = '#ffd60a'; c.fillText('🐉 BOA! 🐉', G.W / 2, L.by + L.cel * PZ_L / 2);
      c.globalAlpha = 1;
    }
    // o ✖ para sair
    const f = pzFechar();
    circ(c, f.x, f.y, f.r, '#3d405b'); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.stroke();
    c.fillStyle = '#ffffff'; c.font = Math.round(f.r) + 'px sans-serif'; c.textBaseline = 'middle'; c.fillText('✖', f.x, f.y + 1); c.textBaseline = 'alphabetic';
  }

  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      if (mapaAberto && b.nome !== 'mapa') return;
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.92, 0.92);
      if (b.pisca) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.22, b.cor); c.globalAlpha = 1; }
      if (b.ativo) { c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 20); circ(c, 0, 0, b.r * 1.3, '#ffd60a'); c.globalAlpha = 1; }
      c.globalAlpha = 0.85;
      circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.carga != null && b.carga < 1) {
        c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, -Math.PI / 2 + b.carga * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
      }
      c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.95) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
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
      modo: modo, mapa: mapaAberto, reino: reinoNosso, nivel: nivel, pecas: pecasTidas, dragaoPronto: dragaoPronto,
      carro: carro ? { x: Math.round(carro.x), y: Math.round(carro.y), alt: +carro.alt.toFixed(2), voar: carro.voar, dragao: carro.dragao, v: Math.round(carro.v), turbo: +carro.turboT.toFixed(1), turboCd: +carro.turboCd.toFixed(1), auto: carro.auto } : null,
      pessoa: modo === 'pe' ? { x: Math.round(pessoa.x), y: Math.round(pessoa.y) } : null,
      terras: LUGARES.map(function (l) { return l.id + ':' + (l.nosso ? 'nossa' : soldados.filter(function (s) { return s.lugar === l.id && s.estado === 'mau'; }).length); }).join(' '),
      brilhos: brilhos ? brilhos.filter(function (b) { return b.tido; }).length : 0,
      puzzle: puzzle ? { aberto: puzzle.aberto, postas: puzzle.pecas.filter(function (p) { return p.posta; }).length, feito: puzzle.feito } : null,
      acao: acaoAtual() ? acaoAtual().o : null,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      stats: stats
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    // carregar num botão: nome = fogo, voa, turbo, dragao, acao, mapa
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99, { x: x, y: y }); },
    arrasta: function (x0, y0, x1, y1) { toqueDown(98, { x: x0, y: y0 }); toqueMove(98, { x: x1, y: y1 }); toqueUp(98, { x: x1, y: y1 }); },
    joy: function (dx, dy) { if (dx == null) { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; } else { joy.on = true; joy.id = -5; joy.cx = joy.rx; joy.cy = joy.ry; joy.dx = dx; joy.dy = dy; } },
    vai: function (x, y) { const e = modo === 'carro' ? carro : pessoa; e.x = x; e.y = y; if (modo === 'carro') carro.v = 0; camx = x; camy = y; },
    lugar: function (id) { const l = lugar(id); S.api.vai(l.x, l.id === 'castelo' ? l.y + CAST.h + 200 : l.y); return l.nome; },
    converteTerra: function (id) { soldados.forEach(function (s) { if (s.lugar === id && s.estado === 'mau' && !s.rei) converte(s); }); soldados.forEach(function (s) { if (s.lugar === id && s.estado === 'mau') converte(s); }); return lugar(id).nosso; },
    pecas: function () { pecas.forEach(function (p) { if (!p.tida) { if (modo !== 'pe') sai(); pessoa.x = p.x; pessoa.y = p.y; atualizaPe(0.016); } }); return nivel; },
    puzzle: function () { if (modo !== 'pe') sai(); pessoa.x = PUZZLE_POS.x; pessoa.y = PUZZLE_POS.y + 60; abrePuzzle(); return puzzle.aberto; },
    resolvePuzzle: function () { puzzle.pecas.forEach(function (p) { if (!p.posta) pzPoe(p); }); return puzzle.feito; },
    pzPos: function () { const L = pzLayout(); return puzzle.pecas.map(function (p) { return { casa: pzCasa(p, L), sitio: pzSitio(p, L), posta: p.posta }; }); },
    mapaVai: function (id) { mapaAberto = true; mapaVai(lugar(id)); return carro.auto; }
  };

  G.scenes.carrosvoadores = S;
})();
