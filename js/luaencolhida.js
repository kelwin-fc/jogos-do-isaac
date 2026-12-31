/* A Lua Encolhida (o segundo jogo do Inventor e dos Pipocas).
   Ditado do Isaac (2026-12-13): "Também vai haver outro jogo dos Minions, que temos que encolher
   a lua e depois as nossas filhas ficam presas num mauzão e depois nós resgatamos e a lua
   parte-se e a lua fica no céu. E ganhamos."
   Os Minions e o Gru "têm dono", por isso os personagens são os NOSSOS de js/pipocas.js:
   o Inventor (careca, casaco comprido preto, ⚡ ao peito, pistolas do Raio Amarelo e judo),
   os Pipocas (amarelos, de formas diferentes, calças com alças cor de laranja) e as três
   meninas, a Rita, a Tina e a Lili. O mauzão também é nosso: o BARÃO BOLHA, de cartola, bigode
   branco enrolado e monóculo, que anda numa banheira voadora a fazer bolhas de sabão.
   Depois o Isaac pediu: "tem que ser mais grande. E o doutor faz uma pistola que encolhe coisas."
   O doutor é o Professor Bolota (o velhinho de bata verde do jogo dos Pipocas): é ele que faz
   a PISTOLA QUE ENCOLHE. A história tem sete partes e acaba com vitória:
   1. LABORATÓRIO: o Professor Bolota inventa a pistola que encolhe e dá-a ao Inventor;
   2. CIDADE: encolher as coisas gigantes que estão no caminho até à nave;
   3. NAVE: a caminho da lua, e a pistola do Professor encolhe-a até caber num frasco;
   4. RAPTO: o Barão leva as meninas numa jaula de brincar e o frasco com a lua;
   5. RESGATE: no Esconderijo Bolha, os Bolhobôs ficam amigos com o Raio Amarelo e o Barão
      perde a banheira (desce de paraquedas); a chave abre a jaula;
   6. A LUA: a lua cresce, parte o Raio Encolhedor do Barão e volta para o céu;
   7. FESTA: o Barão pede desculpa e fica amigo. GANHÁMOS!
   Ninguém se magoa: as bolhas só prendem um bocadinho e as bolhas azuis só deixam pequenino. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const S = {};
  const TAU = Math.PI * 2;
  const NOME = 'luaencolhida';

  /* ---------- ajudas (as mesmas do jogo dos Pipocas) ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }
  function suave(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pega(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2400); }
  function estrelas(n) { if (G.addStars) G.addStars(n); }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fillStyle = cor; c.fill(); }
  function elipse(c, x, y, rx, ry, cor) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); c.fillStyle = cor; c.fill(); }
  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function emo(c, ch, x, y, size) {
    c.font = Math.round(size) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(ch, x, y);
  }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, t) {
    const A = hex(a), B = hex(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }
  function ativo() { return typeof document !== 'undefined' && document.body.classList.contains('scene-' + NOME); }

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

  /* ---------- vozes ---------- */
  const PIPOCA_DIZ = ['Pipo-pa!', 'Bubi bu!', 'Tchiki tchiki!', 'Lalá popó!', 'Bapi bapi!', 'Pipocaaa!', 'Tutu lalá!'];
  const BOT_DIZ = ['Bip bop! Bolhas!', 'Blub blub!', 'Bzzz bolha!'];
  const AMIGO_DIZ = ['Bip! Amigo!', 'Obrigado! Bip bip!', 'Já não faço bolhas más!'];
  let falaT = 0;
  function fala(txt, tom, fila) {
    if (!G.audio || !G.audio.fala) return;
    if (!fila && falaT > 0) return;
    falaT = 1.3;
    G.audio.fala(txt, !!fila, tom || 1.2);
  }
  // as vozes de cada um
  function falaInventor(txt) { poeFala(p, txt, 2.6, 124); fala(txt, 0.85, true); }
  function falaMeninas(txt) { poeFala(MEN, txt, 2.6, 92); fala(txt, 1.7, true); }
  function falaProf(txt) { poeFala(PROF, txt, 2.8, 96); fala(txt, 0.8, true); }
  function falaBarao(txt) { poeFala(BAR, txt, 2.8, fase === 'festa' ? 172 : 132); fala(txt, 0.6, true); }

  /* ---------- o estado ---------- */
  let k = 1, VW = 800, VH = 400, GY = 300;
  let sa = { t: 0, r: 0, b: 0, l: 0 };
  let tempo, fase, ft, fade, camx, vitorias;
  let p;                        // o Inventor
  let pipocas;                  // os Pipocas que vão connosco
  let MEN, BAR, PROF;           // as meninas, o Barão Bolha e o Professor Bolota
  let coisas = [];              // as coisas gigantes que se encolhem
  let parts, falas, raios, bolhas, ajudas;
  let held = {}, just = {}, toques = {}, botoes = [], alvoY = null;
  let roteiro, rIdx;            // as cenas de filme (rapto, lua, festa)
  const CHAVE = 'isaacLuaVitorias';

  function vitoriasGuardadas() { try { return parseInt(localStorage.getItem(CHAVE), 10) || 0; } catch (e) { return 0; } }
  function guardaVitorias() { try { localStorage.setItem(CHAVE, String(vitorias)); } catch (e) { /* sem guardar */ } }

  S.enter = function () {
    tempo = 0; fade = null; camx = 0;
    held = {}; just = {}; toques = {}; botoes = []; alvoY = null;
    vitorias = vitoriasGuardadas(); contou = false;
    p = { x: 160, y: 0, vx: 0, vy: 0, dir: 1, arma: 1, judo: 0, chao: true, mira: 0, cool: 0, disparo: 0,
      anda: 0, esc: 1, mini: 0, preso: 0, triplo: 0 };
    pipocas = [];
    for (let i = 0; i < 6; i++) {
      const s = { x: 0, y: 0, vy: 0, r: 17 + semente(i, 4) * 6, seed: 11 + i * 37, fase: i, falaT: rnd(5, 12), salta: 0 };
      poeForma(s);
      pipocas.push(s);
    }
    MEN = { tipo: 'meninas', x: 0, y: 0, viva: 0, presas: false };
    PROF = { tipo: 'prof', x: 0, y: 0, salta: 0 };
    lua = null; coisas = [];
    BAR = { tipo: 'barao', x: 0, y: 0, voa: true, hp: 12, hpMax: 12, hit: 0, amigo: false, tonto: 0, raio: true, lua: false, candeeiro: false, para: false, sentado: false };
    medidas();
    iniciaFase('lab');
    ligaToques();
    banner('🌙 A LUA ENCOLHIDA 🚀', 2800);
    setTimeout(function () {
      if (ativo() && fase === 'lab') fala('Missão especial! Vamos encolher a lua!', 1.0, true);
    }, 700);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function medidas() {
    const W = G.W || 800, H = G.H || 400;
    k = clamp(Math.min(W / 640, H / 400), 0.7, 1.5);
    VW = W / k; VH = H / k;
    GY = VH - Math.max(118, VH * 0.2);
    sa = seguro();
  }

  function poeForma(o) {
    const f = Math.floor(semente(o.seed, 8) * 3);
    o.forma = f;
    o.rx = o.r * (f === 0 ? 0.78 : f === 1 ? 1.22 : 1);
    o.ry = o.r * (f === 0 ? 1.38 : f === 1 ? 0.95 : 1.05);
    o.olhos = semente(o.seed, 9) < 0.45 ? 1 : 2;
  }

  function iniciaFase(f) {
    fase = f; ft = 0;
    parts = []; falas = []; raios = []; bolhas = []; ajudas = [];
    roteiro = null; rIdx = 0; camx = 0; alvoY = null;
    held = {}; toques = {};
    if (G.audio) G.audio.tema = NOME + ' ' + f;
    if (f === 'lab') iniciaLab();
    else if (f === 'cidade') iniciaCidade();
    else if (f === 'nave') iniciaNave();
    else if (f === 'rapto') iniciaRapto();
    else if (f === 'resgate') iniciaResgate();
    else if (f === 'lua') iniciaLua();
    else if (f === 'festa') iniciaFesta();
  }
  function vai(f) { if (!fade) fade = { t: 0, para: f, feito: false }; }
  function corre(lista) { roteiro = lista; rIdx = 0; }

  /* =====================================================================
     1. O LABORATÓRIO: o Professor Bolota faz a pistola que encolhe (filme)
     ===================================================================== */
  let lab;
  function iniciaLab() {
    PROF.x = VW * 0.3; PROF.y = GY; PROF.salta = 0;
    p.x = VW * 0.8; p.y = GY; p.dir = -1; p.vx = 0; p.esc = 1; p.mini = 0; p.preso = 0; p.arma = 1;
    pipocas.forEach(function (s, i) { s.x = p.x + 30 + (i % 3) * 26 - (i > 2 ? 80 : 0); s.y = GY; s.vy = 0; });
    lab = { mesa: PROF.x + 62, caixaX: VW * 0.56, caixa: 1, tiro: -1, voa: -1, pist: 'mesa' };
    banner('🧪 O LABORATÓRIO DO PROFESSOR BOLOTA', 2400);
    corre([
      [0.5, function () { falaProf('Tac, tac, tac! Estou a inventar uma coisa!'); PROF.salta = 2; sfx('kick'); }],
      [1.4, function () { sfx('kick'); }],
      [2.2, function () { sfx('kick'); }],
      [3.4, function () { falaProf('Pronto! Uma PISTOLA QUE ENCOLHE coisas!'); sfx('magia'); PROF.salta = 1; for (let i = 0; i < 16; i++) brilho(lab.mesa, GY - 50, pega(['#7df9ff', '#ffffff'])); }],
      [6.2, function () { lab.tiro = ft; sfx('teia'); }],
      [7.0, function () { sfx('melt'); }],
      [7.6, function () { falaProf('Vês? A caixa gigante ficou pequenina!'); }],
      [10.4, function () { lab.voa = ft; lab.pist = 'voa'; sfx('whee'); }],
      [11.4, function () { lab.pist = 'mao'; p.arma = 3; falaInventor('Obrigado, Professor! Com a pistola que encolhe vamos encolher a lua!'); }],
      [15.4, function () { vai('cidade'); }]
    ]);
  }
  function atualizaLab(dt) {
    if (PROF.salta > 0) PROF.salta -= dt;
    if (ft > 0.5 && ft < 3.2 && Math.random() < dt * 14) brilho(lab.mesa + rnd(-10, 10), GY - 46, pega(['#ffe14d', '#ff9f43', '#ffffff']));
    if (lab.tiro >= 0) lab.caixa = lerp(1, 0.2, (ft - lab.tiro - 0.5) / 0.6);
    pipocas.forEach(function (s) { s.fase += dt; s.vy += 1500 * dt; s.y = Math.min(GY, s.y + s.vy * dt); if (s.y >= GY) { s.vy = 0; if (Math.random() < dt * 0.4) s.vy = -rnd(120, 240); } });
  }

  /* =====================================================================
     2. A CIDADE: encolher as coisas gigantes que estão no caminho
     ===================================================================== */
  const ZC = 3200;
  function novaCoisa(tipo, x) {
    const T = { caixa: [150, 180], autocarro: [240, 170], pedra: [170, 170], bolo: [160, 200], urso: [170, 210], muro: [110, 230] }[tipo];
    return { tipo: tipo, x: x, w: T[0], h: T[1], esc: 1, hit: 0, feito: false };
  }
  function iniciaCidade() {
    p.x = 120; p.y = GY; p.vx = 0; p.vy = 0; p.dir = 1; p.chao = true; p.esc = 1; p.mini = 0; p.preso = 0; p.arma = 3;
    pipocas.forEach(function (s, i) { s.x = p.x - 50 - i * 30; s.y = GY; s.vy = 0; });
    coisas = [novaCoisa('caixa', 620), novaCoisa('autocarro', 1150), novaCoisa('pedra', 1650), novaCoisa('bolo', 2150), novaCoisa('urso', 2600)];
    banner('🏙️ A CIDADE: encolhe o que está no caminho!', 2600);
    setTimeout(function () { if (ativo() && fase === 'cidade') fala('Há coisas gigantes no caminho! Dispara a pistola que encolhe!', 1.0, true); }, 900);
  }
  function atualizaCidade(dt) {
    mexeInventor(dt, 30, ZC - 30);
    seguePipocas(dt, false);
    atualizaRaios(dt);
    coisas.forEach(function (o) { if (o.hit > 0) o.hit -= dt; });
    if (p.x > ZC - 330 && !fade) {
      vai('nave');
      falaInventor('Chegámos à nave! Vamos à lua!');
    }
    camx += (clamp(p.x - VW * 0.4, 0, Math.max(0, ZC - VW)) - camx) * Math.min(1, dt * 5);
  }
  // as coisas gigantes não deixam passar até ficarem pequeninas
  function bateCoisas() {
    coisas.forEach(function (o) {
      if (o.esc <= 0.25) return;
      const meio = o.w * o.esc / 2 + 14;
      if (Math.abs(p.x - o.x) < meio && p.y > GY - o.h * o.esc + 6) {
        p.x = o.x + (p.x < o.x ? -meio : meio);
        if (!p.bateT || p.bateT <= 0) {
          p.bateT = 2.5;
          poeFala(p, p.arma === 3 ? 'É gigante! Vou encolher!' : 'Preciso da pistola que encolhe! 🔄', 1.6, 124);
        }
      }
    });
  }
  function raioCoisas(b, x0) {
    if (x0 == null) x0 = b.x;
    const xa = Math.min(x0, b.x), xb = Math.max(x0, b.x);
    for (let i = 0; i < coisas.length; i++) {
      const o = coisas[i];
      if (o.esc <= 0.25) continue;
      const hw = o.w * o.esc / 2;
      if (xb > o.x - hw && xa < o.x + hw && b.y > GY - o.h * o.esc && b.y < GY) {
        if (b.tipo === 'encolhe') {
          o.esc = Math.max(0.2, o.esc - 0.16); o.hit = 0.15; sfx('teia');
          for (let j = 0; j < 6; j++) brilho(b.x, b.y, pega(['#7df9ff', '#ffffff']));
          if (o.esc <= 0.25 && !o.feito) {
            o.feito = true; sfx('magia'); estrelas(1);
            for (let j = 0; j < 16; j++) brilho(o.x + rnd(-20, 20), GY - 20 + rnd(-20, 20), pega(['#7df9ff', '#ffe14d', '#ffffff']));
            poeFala(p, pega(['Ficou pequenino!', 'Encolheu!', 'Agora já passo!']), 1.4, 124);
          }
        } else { sfx('boing'); poeFala(p, 'Isto só encolhe com a pistola 🔵!', 1.6, 124); }
        return true;
      }
    }
    return false;
  }

  /* =====================================================================
     3. A NAVE: ir até à lua e encolhê-la
     ===================================================================== */
  const DISTANCIA = 2600;
  let nave, rochas, brilhos, lua, viagem, sub, subT, tiros;
  function iniciaNave() {
    nave = { x: VW * 0.2, y: VH * 0.5, vy: 0, bate: 0, cool: 0, disparo: 0 };
    rochas = []; brilhos = []; tiros = [];
    lua = null; viagem = 0; sub = 'viagem'; subT = 0;
    banner('🚀 A CAMINHO DA LUA', 2200);
  }
  function atualizaNave(dt) {
    const cima = held.cima || (G.input && G.input.isHeld('up'));
    const baixo = held.baixo || (G.input && G.input.isHeld('down'));
    const fogo = held.fogo || (G.input && G.input.isHeld('fire'));
    let quer = (baixo ? 1 : 0) - (cima ? 1 : 0);
    if (alvoY != null) quer = clamp((alvoY - nave.y) / 40, -1, 1);
    nave.vy += (quer * 320 - nave.vy) * Math.min(1, dt * 8);
    nave.y = clamp(nave.y + nave.vy * dt, 56, VH - 56);
    nave.x = VW * 0.2;
    if (nave.bate > 0) nave.bate -= dt;
    if (nave.cool > 0) nave.cool -= dt;
    if (nave.disparo > 0) nave.disparo -= dt;
    if (fogo && nave.cool <= 0 && (sub === 'viagem' || sub === 'encolher')) {
      nave.cool = 0.24; nave.disparo = 0.1;
      tiros.push({ x: nave.x + 96, y: nave.y + 26, vx: 720, vida: 1.6, fase: 0 });
      sfx('pew');
    }
    subT += dt;
    if (sub === 'viagem') {
      viagem += 240 * dt;
      if (Math.random() < dt * 0.9 && viagem < DISTANCIA - 300) rochas.push({ x: VW + 60, y: rnd(70, VH - 70), r: rnd(22, 36), vx: -rnd(170, 260), gira: 0, vg: rnd(-1, 1), seed: Math.floor(Math.random() * 999) });
      if (Math.random() < dt * 1.2 && viagem < DISTANCIA - 200) brilhos.push({ x: VW + 30, y: rnd(60, VH - 60), vx: -230, fase: Math.random() * TAU });
      if (viagem >= DISTANCIA) {
        sub = 'encolher'; subT = 0;
        const R0 = Math.min(VH * 0.38, VW * 0.3);
        lua = { x: VW + R0, y: VH * 0.5, R0: R0, esc: 1, alvoX: VW * 0.72, hit: 0, fase: 0 };
        banner('🌙 Chegámos à lua! Encolhe-a com a pistola do Professor!', 2600);
        fala('Chegámos à lua! Dispara a pistola que encolhe até ela ficar pequenina!', 1.0, true);
      }
    }
    rochas.forEach(function (r) {
      r.x += r.vx * dt; r.gira += r.vg * dt;
      if (r.vy) { r.y += r.vy * dt; r.vy *= Math.pow(0.3, dt); }
      if (!r.bateu && dist(r.x, r.y, nave.x + 10, nave.y) < r.r + 34) {
        r.bateu = true; r.vx = 260; r.vy = (r.y < nave.y ? -1 : 1) * 200; r.vg = 6;
        nave.bate = 0.6; nave.vy = (r.y < nave.y ? 1 : -1) * 260;
        poeFala(nave, pega(['Ups! Uma pedra!', 'Boing!', 'Segurem-se, Pipocas!']), 1.4, 70);
        sfx('boing');
      }
    });
    rochas = rochas.filter(function (r) { return r.x > -80 && r.x < VW + 120; });
    brilhos.forEach(function (b) {
      b.x += b.vx * dt; b.fase += dt * 4;
      if (dist(b.x, b.y, nave.x + 10, nave.y) < 46) { b.apanhado = true; estrelas(1); sfx('star'); for (let i = 0; i < 6; i++) brilho(b.x, b.y, '#ffe14d'); }
    });
    brilhos = brilhos.filter(function (b) { return !b.apanhado && b.x > -40; });
    tiros.forEach(function (b) {
      b.x += b.vx * dt; b.vida -= dt; b.fase += dt * 20;
      if (b.x > VW + 40) b.vida = 0;
      for (let i = 0; i < rochas.length; i++) {
        const r = rochas[i];
        if (!r.bateu && dist(b.x, b.y, r.x, r.y) < r.r + 6) {   // a pedra fica uma estrela
          b.vida = 0;
          brilhos.push({ x: r.x, y: r.y, vx: -140, fase: 0 });
          r.x = -999;
          for (let j = 0; j < 8; j++) brilho(b.x, b.y, pega(['#7df9ff', '#ffffff']));
          sfx('pop');
          break;
        }
      }
      if (b.vida > 0 && lua && sub === 'encolher' && dist(b.x, b.y, lua.x, lua.y) < lua.R0 * lua.esc + 6) {
        b.vida = 0;
        lua.esc = Math.max(0.1, lua.esc - 0.055); lua.hit = 0.15;
        for (let j = 0; j < 8; j++) brilho(b.x, b.y, pega(['#7df9ff', '#ffffff', '#f7f1c6']));
        sfx('zap');
        if (lua.esc <= 0.12) {
          sub = 'apanha'; subT = 0;
          sfx('magia');
          banner('🌙 A lua ficou pequenina!', 2200);
        }
      }
    });
    tiros = tiros.filter(function (b) { return b.vida > 0; });
    if (lua) {
      lua.fase += dt;
      if (lua.hit > 0) lua.hit -= dt;
      if (sub === 'encolher') {
        lua.x += (lua.alvoX - lua.x) * Math.min(1, dt * 1.5);
        lua.y = VH * 0.5 + Math.sin(lua.fase * 0.9) * VH * 0.18;
      } else if (sub === 'apanha') {
        const tx = nave.x + 8, ty = nave.y - 46;
        lua.x += (tx - lua.x) * Math.min(1, dt * 3); lua.y += (ty - lua.y) * Math.min(1, dt * 3);
        if (dist(lua.x, lua.y, tx, ty) < 8 || subT > 2) {
          sub = 'feito'; subT = 0; lua.no = true;
          sfx('tada'); estrelas(3);
          fala('Apanhámos a lua! Cabe num frasco! Vamos para casa!', 1.0, true);
          poeFala(nave, 'Apanhámos a lua!', 2, 70);
        }
      } else if (sub === 'feito' && subT > 2.6) vai('rapto');
    }
  }

  /* =====================================================================
     4. O RAPTO: o Barão Bolha leva as meninas e a lua (cena de filme)
     ===================================================================== */
  let jarra, jaula;
  function iniciaRapto() {
    p.x = VW * 0.2; p.y = GY; p.dir = 1; p.vx = 0; p.esc = 1; p.mini = 0; p.preso = 0;
    pipocas.forEach(function (s, i) { s.x = p.x - 40 - (i % 3) * 30 + (i > 2 ? 140 : 0); s.y = GY; s.vy = 0; });
    MEN.x = VW * 0.62; MEN.y = GY; MEN.presas = false; MEN.viva = 0;
    BAR.x = VW + 200; BAR.y = GY - 280; BAR.voa = true; BAR.raio = true; BAR.lua = false; BAR.amigo = false;
    jarra = { x: VW * 0.42, y: GY - 44, voa: false };
    jaula = { x: MEN.x, y: -200, desce: false, aberta: 0, pendura: false };
    const yA = GY - Math.min(200, GY * 0.5);
    banner('🏠 Em casa, com a lua no frasco', 2200);
    corre([
      [0.4, function () { falaMeninas('Que lua tão pequenina e tão fofa!'); MEN.viva = 1.5; }],
      [2.2, function () { BAR.anda = { de: [BAR.x, BAR.y], para: [MEN.x, yA], t0: ft, dur: 1.8 }; sfx('whoosh'); }],
      [3.2, function () { falaBarao('Ah ah ah! Eu sou o Barão Bolha!'); }],
      [5.6, function () { falaBarao('A lua é minha! E as meninas vêm comigo!'); }],
      [6.4, function () { jaula.desce = true; jaula.t0 = ft; jaula.y = BAR.y + 40; sfx('door'); }],
      [7.4, function () { MEN.presas = true; sfx('algemas'); G.shake = 0.2; }],
      [7.8, function () { jarra.voa = true; jarra.t0 = ft; jarra.de = [jarra.x, jarra.y]; sfx('whee'); }],
      [8.8, function () { BAR.lua = true; jarra.x = -999; jaula.pendura = true; falaMeninas('Pai! Ajuda-nos!'); }],
      [9.4, function () { BAR.anda = { de: [BAR.x, BAR.y], para: [VW + 260, -160], t0: ft, dur: 2.6 }; sfx('whoosh'); }],
      [11.2, function () { falaInventor('Não tenham medo! Vamos resgatar-vos!'); p.dir = 1; }],
      [14.4, function () { vai('resgate'); }]
    ]);
  }
  function mexeBarao() {
    const a = BAR.anda;
    if (!a) return;
    const q = suave((ft - a.t0) / a.dur);
    BAR.x = lerp(a.de[0], a.para[0], q); BAR.y = lerp(a.de[1], a.para[1], q);
    if (q >= 1) BAR.anda = null;
  }
  function atualizaRapto(dt) {
    mexeBarao();
    if (jaula.desce && !jaula.pendura) jaula.y = lerp(BAR.y + 40, GY, (ft - jaula.t0) / 0.9);
    if (jaula.pendura) { jaula.y = BAR.y + 150; MEN.x = BAR.x; jaula.x = BAR.x; MEN.y = jaula.y; }
    if (jarra.voa && jarra.x > -900) {
      const q = suave((ft - jarra.t0) / 1.0);
      jarra.x = lerp(jarra.de[0], BAR.x - 58, q); jarra.y = lerp(jarra.de[1], BAR.y - 20, q) - Math.sin(q * Math.PI) * 60;
    }
    pipocas.forEach(function (s) { s.fase += dt; if (s.y >= GY && Math.random() < dt * 0.5) s.vy = -rnd(120, 220); s.vy += 1500 * dt; s.y = Math.min(GY, s.y + s.vy * dt); if (s.y >= GY) s.vy = 0; });
    if (MEN.viva > 0) MEN.viva -= dt;
  }

  /* =====================================================================
     5. O RESGATE: o Esconderijo Bolha, os Bolhobôs e o Barão
     ===================================================================== */
  const ZW = 4700;
  const MIRAS = [0, 0.42, 0.85];
  // 0 uma pistola amarela, 1 duas, 2 judo, 3 a pistola que encolhe do Professor Bolota
  const ARMAS = ['🔫', '🔫🔫', '🥋', '🔵'];
  const ARMA_NOME = ['UMA PISTOLA', 'DUAS PISTOLAS', 'JUDO!', 'A PISTOLA QUE ENCOLHE'];
  let bots, chefe, raioId = 0, ajudaT = 4, chave, livresT;
  function iniciaResgate() {
    p.x = 140; p.y = GY; p.vx = 0; p.vy = 0; p.dir = 1; p.chao = true; p.esc = 1; p.mini = 0; p.preso = 0; p.arma = 1;   // volta às duas pistolas amarelas (a que encolhe está no 🔄)
    pipocas.forEach(function (s, i) { s.x = p.x - 50 - i * 30; s.y = GY; s.vy = 0; });
    bots = [700, 980, 1240, 1500, 1950, 2200, 2450, 2950, 3200, 3450, 3900].map(function (x, i) {
      return { x: x, y: GY, vx: 0, vy: 0, chao: true, r: 22, hp: 3, hpMax: 3, amigo: false, hit: 0, tonto: 0, bolhaT: rnd(1, 3), fase: Math.random() * TAU, seed: i * 13 + 5, acorda: false, salta: 0 };
    });
    chefe = 'longe';
    coisas = [novaCoisa('muro', 1720), novaCoisa('muro', 2700), novaCoisa('muro', 3680)];   // muros de bolhas: só se passa encolhidos
    jaula = { x: ZW - 170, y: GY, aberta: 0 };
    MEN.x = jaula.x; MEN.y = GY; MEN.presas = true; MEN.viva = 0;
    BAR.x = ZW - 450; BAR.y = -200; BAR.voa = true; BAR.hp = BAR.hpMax = 12; BAR.hit = 0; BAR.tonto = 0; BAR.raio = true; BAR.lua = true;
    BAR.para = false; BAR.sentado = false; BAR.anda = null; BAR.tiroT = 2; BAR.vai = 1;
    chave = null; livresT = 0;
    banner('🫧 O ESCONDERIJO BOLHA', 2400);
    setTimeout(function () { if (ativo() && fase === 'resgate') fala('Os Bolhobôs fazem bolhas. Acerta-lhes com o Raio Amarelo e ficam amigos!', 1.0, true); }, 900);
  }
  function baraoY() { return GY - Math.min(220, GY * 0.6); }
  function arena() { return Math.max(0, ZW - VW); }

  function dispara() {
    if (p.cool > 0 || p.preso > 0) return;
    if (p.arma === 2) { judo(); return; }
    p.cool = p.arma === 1 ? 0.4 : 0.3; p.disparo = 0.12;
    const a = MIRAS[p.mira];
    const canos = p.arma === 1 ? [-6, 8] : [0];
    const tipo = p.arma === 3 ? 'encolhe' : 'amarelo';
    canos.forEach(function (dy) {
      const ox = p.x + p.dir * 66 * p.esc * Math.cos(a), oy = p.y - (50 - dy) * p.esc - 66 * p.esc * Math.sin(a);
      raios.push({ id: ++raioId, tipo: tipo, px: p.x, x: ox, y: oy, vx: p.dir * 820 * Math.cos(a), vy: -820 * Math.sin(a), vida: 0.9 });
    });
    sfx(tipo === 'encolhe' ? 'teia' : 'pew');
  }
  function judo() {
    p.cool = 0.55; p.judo = 0.45;
    let alvo = null, md = 1e9;
    (bots || []).forEach(function (b) {
      if (b.amigo) return;
      const dx = b.x - p.x;
      if (dx * p.dir > -20 && Math.abs(dx) < 80 && Math.abs(b.y - p.y) < 70) { if (Math.abs(dx) < md) { md = Math.abs(dx); alvo = b; } }
    });
    if (!alvo) { sfx('whoosh'); poeFala(p, 'Hai-ya!', 0.8, 124); return; }
    acertaBot(alvo, 2, -p.dir);
    if (!alvo.amigo) { alvo.vx = -p.dir * 300; alvo.vy = -560; alvo.chao = false; alvo.tonto = 1.3; }
    poeFala(p, pega(['Ippon!', 'Hai-ya!', 'Judo!']), 1.0, 124);
    sfx('kick'); G.shake = 0.15;
  }
  function acertaBot(b, forca, dir) {
    b.hp -= forca; b.hit = 0.15; b.tonto = Math.max(b.tonto, 0.4); b.vx = (dir || 1) * 150;
    sfx('zap');
    if (b.hp <= 0 && !b.amigo) {
      b.amigo = true; b.tonto = 0; b.vy = -300; b.chao = false;
      sfx('magia'); estrelas(1);
      poeFala(b, pega(AMIGO_DIZ), 1.8, 74);
      for (let i = 0; i < 14; i++) brilho(b.x + rnd(-20, 20), b.y - 30 + rnd(-20, 20), pega(['#ffe14d', '#7df9ff', '#ffffff']));
    }
  }
  function acertaBarao(forca) {
    if (chefe !== 'luta') return;
    BAR.hp -= forca; BAR.hit = 0.15;
    sfx('zap');
    for (let i = 0; i < 4; i++) parts.push({ x: BAR.x + rnd(-60, 60), y: BAR.y + rnd(-10, 30), vx: rnd(-120, 120), vy: rnd(-200, -60), vida: 1.2, cor: pega(['#dfe6e9', '#74b9ff', '#ffffff', '#fd79a8']), tipo: 'papel', rot: Math.random() * TAU });
    if (BAR.hp <= 0) {
      chefe = 'cai'; BAR.para = true; BAR.vyP = 0;
      sfx('poof'); G.shake = 0.3;
      banner('🪂 A banheira avariou! O Barão desce de paraquedas!', 2600);
      falaBarao('Ai, ai! A minha banheira!');
    } else if (BAR.hp === Math.ceil(BAR.hpMax / 2)) falaBarao('Grrr! Bolhas encolhedoras!');
  }

  function mexeInventor(dt, minX, maxX) {
    const esq = held.esq || (G.input && G.input.isHeld('left'));
    const dir = held.dir || (G.input && G.input.isHeld('right'));
    const salto = just.salto || (G.input && G.input.justPressed('jump'));
    const fogo = held.fogo || (G.input && G.input.isHeld('fire'));
    const mira = just.mira || (G.input && (G.input.justPressed('horn') || G.input.justPressed('chama')));
    // o Inventor
    let quer = 0;
    if (esq) quer -= 1;
    if (dir) quer += 1;
    if (p.preso > 0) {   // dentro de uma bolha de sabão: flutua um bocadinho e a bolha rebenta
      p.preso -= dt; quer = 0; p.vx = 0;
      p.y = Math.max(GY - 70, p.y - 50 * dt); p.vy = 0;
      if (p.preso <= 0) { sfx('pop'); poeFala(p, 'Pop! Livre!', 1.0, 124); for (let i = 0; i < 10; i++) brilho(p.x, p.y - 40, '#d6f4ff'); }
    } else {
      p.vx = quer * 270;
      if (quer) { p.dir = quer; p.anda += dt * 10; }
      if (salto && p.chao) { p.vy = -640; p.chao = false; sfx('hop'); }
      p.vy += 1500 * dt; p.y += p.vy * dt;
    }
    if (p.y >= GY) { p.y = GY; p.vy = 0; p.chao = true; } else p.chao = false;
    p.x = clamp(p.x + p.vx * dt, minX, maxX);
    bateCoisas();
    if (mira) { p.mira = (p.mira + 1) % MIRAS.length; sfx('clic'); }
    if (just.arma || (G.input && G.input.justPressed('campo'))) {
      p.arma = (p.arma + 1) % ARMAS.length; p.cool = 0.15;
      banner(ARMAS[p.arma] + ' ' + ARMA_NOME[p.arma], 1200); sfx('clic');
    }
    ['judo', 'cool', 'disparo', 'mini', 'cocegasT', 'bateT'].forEach(function (n) { if (p[n] > 0) p[n] -= dt; });
    p.esc += ((p.mini > 0 ? 0.55 : 1) - p.esc) * Math.min(1, dt * 6);
    if (fogo) dispara();
  }
  // os Pipocas seguem o Inventor
  function seguePipocas(dt, festa) {
    pipocas.forEach(function (s, i) {
      const alvo = p.x - p.dir * (52 + i * 34);
      const dx = alvo - s.x;
      if (Math.abs(dx) > 6) s.x += Math.sign(dx) * Math.min(Math.abs(dx), (Math.abs(dx) > 200 ? 420 : 240) * dt);
      s.vy += 1500 * dt; s.y += s.vy * dt;
      if (s.y >= GY) { s.y = GY; s.vy = 0; if (Math.abs(dx) > 14 || festa || Math.random() < dt * 0.4) s.vy = -rnd(150, festa ? 520 : 260); }
      s.fase += dt;
      s.falaT -= dt;
      if (s.falaT <= 0) { s.falaT = rnd(7, 14); poeFala(s, pega(PIPOCA_DIZ), 1.6, s.r * 2.6 + 18); }
    });
  }
  // os raios (amarelos ou da pistola que encolhe)
  function atualizaRaios(dt) {
    raios.forEach(function (b) {
      const x0 = b.px != null ? b.px : b.x;   // o raio conta o caminho todo (encostado a um muro também acerta)
      b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt; b.px = b.x;
      if (b.y > GY) b.vida = 0;
      if (b.vida > 0 && raioCoisas(b, x0)) b.vida = 0;
      if (fase !== 'resgate') return;
      for (let i = 0; i < bots.length && b.vida > 0; i++) {
        const o = bots[i];
        if (!o.amigo && o.acorda && dist(b.x, b.y, o.x, o.y - 28) < o.r + 8) {
          if (b.tipo === 'encolhe') { o.mini = true; acertaBot(o, 9, Math.sign(b.vx)); } else acertaBot(o, 1, Math.sign(b.vx));
          b.vida = 0;
        }
      }
      for (let i = 0; i < bolhas.length && b.vida > 0; i++) {   // os raios também rebentam bolhas
        const q = bolhas[i];
        if (dist(b.x, b.y, q.x, q.y) < q.r + 6) { q.vida = 0; b.vida = 0; sfx('pop'); for (let j = 0; j < 5; j++) brilho(q.x, q.y, '#d6f4ff'); }
      }
      if (b.vida > 0 && chefe === 'luta' && Math.abs(b.x - BAR.x) < 72 && b.y > BAR.y - 70 && b.y < BAR.y + 40) { acertaBarao(1); b.vida = 0; }
    });
    raios = raios.filter(function (b) { return b.vida > 0; });
  }

  function atualizaResgate(dt) {
    const maxX = (chefe !== 'longe' && chefe !== 'livres') ? jaula.x - 70 : ZW - 30;   // a jaula está fechada
    mexeInventor(dt, chefe === 'longe' ? 30 : arena() + 30, maxX);

    // os Bolhobôs
    bots.forEach(function (b) {
      b.fase += dt;
      if (b.hit > 0) b.hit -= dt;
      if (b.salta > 0) b.salta -= dt;
      b.vy += 1500 * dt; b.y += b.vy * dt;
      if (b.y >= GY) { if (!b.chao && b.tonto > 0) { poeira(b.x, GY, 6); sfx('smash'); } b.y = GY; b.vy = 0; b.chao = true; }
      if (b.amigo) {   // ficam a dançar onde estão
        if (b.chao && Math.random() < dt * 0.8) { b.vy = -rnd(150, 260); b.chao = false; }
        b.x += b.vx * dt; b.vx *= Math.pow(0.05, dt);
        return;
      }
      if (!b.acorda && Math.abs(b.x - p.x) < VW * 0.7) { b.acorda = true; poeFala(b, pega(BOT_DIZ), 1.6, 74); }
      if (!b.acorda) return;
      if (b.tonto > 0) { b.tonto -= dt; b.x += b.vx * dt; b.vx *= Math.pow(0.05, dt); }
      else {
        const dx = p.x - b.x, longe = Math.abs(dx);
        b.dir = Math.sign(dx) || 1;
        if (longe > 170) b.x += b.dir * 70 * dt; else if (longe < 110) b.x -= b.dir * 50 * dt;
        b.bolhaT -= dt;
        if (b.bolhaT <= 0 && longe < VW * 0.75) {
          b.bolhaT = rnd(2.4, 3.8);
          bolhas.push({ x: b.x + b.dir * 26, y: b.y - 50, vx: b.dir * 80, vy: -20, r: 15, vida: 5, tipo: 'sabao', fase: 0 });
          sfx('pop');
        }
      }
      b.x = clamp(b.x, 30, chefe === 'longe' ? ZW - 260 : jaula.x - 90);
      coisas.forEach(function (o) { if (o.esc > 0.25 && Math.abs(b.x - o.x) < o.w * o.esc / 2 + 20) b.x = o.x + (b.x < o.x ? -1 : 1) * (o.w * o.esc / 2 + 20); });
      // encostar no Inventor: só o empurra
      if (Math.abs(b.x - p.x) < 34 && Math.abs(b.y - p.y) < 40 && p.preso <= 0) {
        b.vx = -Math.sign(p.x - b.x || 1) * 160; b.tonto = 0.3;
        if (!p.cocegasT || p.cocegasT <= 0) { poeFala(p, 'Ei! Bolhobô, calma!', 1.2, 124); p.cocegasT = 1.5; }
      }
    });

    // o Barão
    if (chefe === 'longe' && p.x > ZW - VW * 0.75) {
      chefe = 'chega'; BAR.anda = { de: [jaula.x - 260, -180], para: [jaula.x - 300, baraoY()], t0: ft, dur: 1.6 };
      sfx('whoosh');
      banner('🛁 O BARÃO BOLHA! Usa a mira ↗', 2800);
      setTimeout(function () { if (ativo() && fase === 'resgate') falaBarao('Ninguém leva as minhas prisioneiras! Bolhas!'); }, 600);
    }
    if (chefe === 'chega') { mexeBarao(); if (!BAR.anda) { chefe = 'luta'; BAR.t = 0; } }
    if (chefe === 'luta') {
      BAR.t += dt;
      if (BAR.hit > 0) BAR.hit -= dt;
      const xa = arena() + 110, xb = jaula.x - 110;
      BAR.x += BAR.vai * 110 * dt;
      if (BAR.x > xb) BAR.vai = -1; else if (BAR.x < xa) BAR.vai = 1;
      BAR.y = baraoY() + Math.sin(BAR.t * 1.6) * 24;
      BAR.tiroT -= dt;
      if (BAR.tiroT <= 0) {
        BAR.tiroT = rnd(1.4, 2.2);
        const azul = Math.random() < 0.5;
        bolhas.push({ x: BAR.x + 40, y: BAR.y + 30, vx: (p.x - BAR.x) * 0.35, vy: 40, r: azul ? 13 : 16, vida: 6, tipo: azul ? 'encolhe' : 'sabao', fase: 0, cai: true });
        sfx(azul ? 'teia' : 'pop');
      }
    }
    if (chefe === 'cai') {   // desce devagarinho de paraquedas
      BAR.vyP = Math.min(90, (BAR.vyP || 0) + 120 * dt);
      BAR.y += BAR.vyP * dt; BAR.x += Math.sin(ft * 2) * 20 * dt;
      if (BAR.y >= GY - 40) {
        BAR.y = GY - 40; chefe = 'chao'; BAR.para = false; BAR.voa = false; BAR.tonto = 99;
        poeira(BAR.x, GY, 14); sfx('tampa');
        chave = { x: BAR.x, y: BAR.y - 60, t0: ft, de: [BAR.x, BAR.y - 60] };
        sfx('ping');
        banner('🔑 Caiu a chave da jaula!', 2200);
      }
    }
    if (chave) {
      const q = suave((ft - chave.t0) / 1.4);
      chave.x = lerp(chave.de[0], jaula.x, q); chave.y = lerp(chave.de[1], GY - 60, q) - Math.sin(q * Math.PI) * 120;
      if (q >= 1) {
        chave = null; chefe = 'livres'; livresT = 0;
        sfx('door'); sfx('tada'); estrelas(5);
        MEN.presas = false; MEN.viva = 3;
        falaMeninas('Obrigada, pai! És o maior!');
        for (let i = 0; i < 24; i++) brilho(jaula.x + rnd(-40, 40), GY - rnd(10, 90), pega(['#ffe14d', '#fd79a8', '#ffffff']));
      }
    }
    if (chefe === 'livres') {
      jaula.aberta = Math.min(1, jaula.aberta + dt * 1.5);
      livresT += dt;
      if (MEN.viva > 0) MEN.viva -= dt;
      if (livresT > 3.2) vai('lua');
    }

    // os Pipocas seguem o Inventor e ajudam
    seguePipocas(dt, chefe === 'livres');
    ajudaT -= dt;
    if (ajudaT <= 0) {
      ajudaT = 4.2;
      let alvo = null, md = 480;
      bots.forEach(function (b) { if (!b.amigo && b.acorda) { const d = Math.abs(b.x - p.x); if (d < md) { md = d; alvo = b; } } });
      if (!alvo && chefe === 'luta') alvo = BAR;
      if (alvo) {
        const s = pega(pipocas);
        ajudas.push({ x: s.x, y: s.y - s.r * 1.5, alvo: alvo, vida: 3.5, vx: 0, vy: -140 });
        poeFala(s, 'Bubi bu!', 1.0, s.r * 2.6 + 18);
        sfx('pop');
      }
    }

    atualizaRaios(dt);
    coisas.forEach(function (o) { if (o.hit > 0) o.hit -= dt; });
    ajudas.forEach(function (b) {
      b.vida -= dt;
      const o = b.alvo;
      if (!o || o.amigo || (o === BAR && chefe !== 'luta')) { b.vida = 0; return; }
      const oy = o === BAR ? BAR.y : o.y - 28;
      const dx = o.x - b.x, dy = oy - b.y, d = Math.hypot(dx, dy) || 1;
      b.vx += dx / d * 520 * dt; b.vy += dy / d * 520 * dt;
      const v = Math.hypot(b.vx, b.vy);
      if (v > 240) { b.vx *= 240 / v; b.vy *= 240 / v; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (d < (o === BAR ? 50 : o.r + 6)) { b.vida = 0; if (o === BAR) acertaBarao(1); else acertaBot(o, 1, Math.sign(b.vx)); }
    });
    ajudas = ajudas.filter(function (b) { return b.vida > 0; });
    // as bolhas de sabão (prendem um bocadinho) e as azuis (encolhem um bocadinho)
    bolhas.forEach(function (q) {
      q.vida -= dt; q.fase += dt;
      if (q.cai) { q.vy = Math.min(150, q.vy + 120 * dt); }
      else { const dx = p.x - q.x, dy = (p.y - 40) - q.y, d = Math.hypot(dx, dy) || 1; q.vx += dx / d * 60 * dt; q.vy += dy / d * 60 * dt; const v = Math.hypot(q.vx, q.vy); if (v > 95) { q.vx *= 95 / v; q.vy *= 95 / v; } }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.y > GY - 4) q.vida = 0;
      if (p.preso <= 0 && dist(q.x, q.y, p.x, p.y - 45 * p.esc) < q.r + 22 * p.esc) {
        q.vida = 0;
        if (q.tipo === 'encolhe') { p.mini = 2.6; poeFala(p, 'Fiquei pequenino!', 1.4, 124); sfx('melt'); }
        else { p.preso = 1.3; poeFala(p, 'Uma bolha! Hihi!', 1.2, 124); sfx('giggle'); }
      }
    });
    bolhas = bolhas.filter(function (q) { return q.vida > 0; });

    // a câmara (na luta fica parada no fim do esconderijo)
    const cx = chefe === 'longe' ? p.x - VW * 0.4 : arena();
    camx += (clamp(cx, 0, arena()) - camx) * Math.min(1, dt * 5);
  }

  /* =====================================================================
     6. A LUA: cresce, parte o Raio Encolhedor e volta para o céu (filme)
     ===================================================================== */
  let luaC;
  function iniciaLua() {
    // fica tudo onde estava no fim do esconderijo
    camx = arena();
    MEN.presas = false; jaula.aberta = 1;
    MEN.x = jaula.x;
    BAR.voa = false; BAR.tonto = 99; BAR.lua = true; BAR.raio = true;
    BAR.x = clamp(BAR.x, camx + 260, Math.max(camx + 260, jaula.x - 200)); BAR.y = GY - 40;
    p.x = BAR.x - 170;   // o Inventor fica a ver, ao lado da banheira
    p.esc = 1; p.mini = 0; p.preso = 0; p.vx = 0; p.y = GY; p.dir = 1;
    pipocas.forEach(function (s, i) { s.x = p.x - 50 - i * 30; s.y = GY; s.vy = 0; });
    coisas = [];
    luaC = { x: BAR.x - 58, y: BAR.y - 26, r: 7, brilha: 0, solta: false };
    corre([
      [0.5, function () { falaBarao('A minha lua! Está a brilhar muito!'); luaC.brilha = 1; sfx('magia'); }],
      [2.0, function () { luaC.solta = true; BAR.lua = false; sfx('quebra'); for (let i = 0; i < 12; i++) parts.push({ x: luaC.x, y: luaC.y, vx: rnd(-160, 160), vy: rnd(-260, -40), vida: 1, cor: '#d6f4ff', tipo: 'brilho' }); }],
      [3.6, function () {
        BAR.raio = false; sfx('smash'); G.shake = 0.35;
        for (let i = 0; i < 22; i++) parts.push({ x: BAR.x + 80, y: BAR.y - 10, vx: rnd(-260, 260), vy: rnd(-420, -120), vida: 1.6, cor: pega(['#636e72', '#7df9ff', '#b2bec3', '#ffe14d']), tipo: 'papel', rot: Math.random() * TAU });
        banner('💥 A lua partiu o Raio Encolhedor!', 2600);
        fala('Crac! A lua partiu o Raio Encolhedor! Já ninguém encolhe nada!', 1.0, true);
      }],
      [6.4, function () { banner('🌙 A lua voltou para o céu!', 2400); sfx('whee'); }],
      [9.0, function () { vai('festa'); }]
    ]);
  }
  function atualizaLua(dt) {
    if (luaC.solta) {
      const t1 = ft - 2.0;
      if (t1 < 1.6) {   // cresce e vai contra o raio
        luaC.r = lerp(7, 34, t1 / 1.6);
        luaC.x = lerp(BAR.x - 58, BAR.x + 80, suave(t1 / 1.6));
        luaC.y = lerp(BAR.y - 26, BAR.y - 40, t1 / 1.6) - Math.sin(t1 / 1.6 * Math.PI) * 60;
      } else {          // sobe para o céu, cada vez maior
        const q = (t1 - 1.6) / 4;
        luaC.r = lerp(34, 120, q);
        luaC.x = lerp(BAR.x + 80, camx + VW * 0.55, suave(q));
        luaC.y = lerp(BAR.y - 40, -160, suave(q));
        if (Math.random() < dt * 20) brilho(luaC.x + rnd(-luaC.r, luaC.r), luaC.y + rnd(-luaC.r, luaC.r), pega(['#f7f1c6', '#ffffff']));
      }
    }
    pipocas.forEach(function (s) { s.fase += dt; s.vy += 1500 * dt; s.y = Math.min(GY, s.y + s.vy * dt); if (s.y >= GY) { s.vy = 0; if (Math.random() < dt * 0.6) s.vy = -rnd(150, 300); } });
  }

  /* =====================================================================
     7. A FESTA: o Barão fica amigo e GANHÁMOS!
     ===================================================================== */
  let fogos, ganhou, contou = false;
  function iniciaFesta() {
    camx = 0; fogos = 0; ganhou = false;
    p.x = VW * 0.28; p.y = GY; p.dir = 1; p.esc = 1; p.vx = 0; p.arma = 1;
    MEN.x = VW * 0.52; MEN.y = GY; MEN.presas = false; MEN.viva = 2;
    PROF.x = VW * 0.4; PROF.y = GY; PROF.salta = 0;
    BAR.x = VW * 0.72; BAR.y = GY; BAR.voa = false; BAR.tonto = 0; BAR.amigo = false; BAR.candeeiro = false; BAR.para = false;
    pipocas.forEach(function (s, i) { s.x = VW * 0.1 + i * VW * 0.15 + rnd(-10, 10); s.y = GY; s.vy = 0; });
    corre([
      [0.4, function () {
        ganhou = true;
        if (!contou) { contou = true; vitorias++; guardaVitorias(); }   // rodar o telemóvel não conta outra vez
        sfx('tada'); estrelas(10);
        banner('🏆 GANHÁMOS! 🏆', 3000);
        fala('Ganhámos! A lua está outra vez no céu e as meninas estão em casa!', 1.0, true);
      }],
      [4.8, function () { falaBarao('Desculpem... Eu só queria uma luz para dormir.'); }],
      [8.6, function () { falaInventor('Toma, Barão! Uma luz de presença. Agora és nosso amigo!'); }],
      [10.6, function () { BAR.amigo = true; BAR.candeeiro = true; sfx('magia'); for (let i = 0; i < 20; i++) brilho(BAR.x, GY - 70, pega(['#ffe14d', '#ffffff'])); }],
      [12.0, function () { falaBarao('Obrigado! Viva o Inventor!'); }],
      [15.0, function () { falaProf('A minha pistola que encolhe foi a melhor!'); PROF.salta = 2; }],
      [18.0, function () { falaMeninas('Viva! Ganhámos!'); MEN.viva = 4; }]
    ]);
  }
  function atualizaFesta(dt) {
    fogos -= dt;
    if (fogos <= 0) {
      fogos = rnd(0.5, 1.1);
      const fx = rnd(VW * 0.1, VW * 0.9), fy = rnd(GY * 0.12, GY * 0.5), cor = pega(['#ffe14d', '#ff6b6b', '#4ecdc4', '#a29bfe', '#fd79a8', '#ffffff']);
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; parts.push({ x: fx, y: fy, vx: Math.cos(a) * rnd(120, 180), vy: Math.sin(a) * rnd(120, 180), vida: 1.3, cor: cor, tipo: 'fogo' }); }
      sfx('pop');
    }
    pipocas.forEach(function (s) {
      s.fase += dt; s.vy += 1500 * dt; s.y += s.vy * dt;
      if (s.y >= GY) { s.y = GY; s.vy = Math.random() < 0.5 ? -rnd(250, 520) : 0; }
      s.falaT -= dt;
      if (s.falaT <= 0) { s.falaT = rnd(4, 9); poeFala(s, pega(PIPOCA_DIZ), 1.6, s.r * 2.6 + 18); }
    });
    if (MEN.viva > 0) MEN.viva -= dt;
    if (BAR.salta > 0) BAR.salta -= dt;
    if (PROF.salta > 0) PROF.salta -= dt;
  }
  function reinicia() { S.enter(); }

  /* ---------- falas em balões e partículas ---------- */
  function poeFala(o, txt, dur, alt) { falas = falas.filter(function (f) { return f.o !== o; }); falas.push({ o: o, txt: txt, t: dur || 1.8, alt: alt || 60 }); }
  function brilho(x, y, cor) { parts.push({ x: x, y: y, vx: rnd(-140, 140), vy: rnd(-200, 40), vida: rnd(0.4, 0.8), cor: cor, tipo: 'brilho' }); }
  function poeira(x, y, n) { for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-40, 40), y: y, vx: rnd(-120, 120), vy: rnd(-120, -20), vida: 0.6, cor: 'rgba(220,220,220,0.8)', tipo: 'brilho' }); }

  /* ---------- update ---------- */
  S.update = function (dt) {
    if (!p) return;
    dt = Math.min(dt, 1 / 20);
    tempo += dt; ft += dt;
    if ((G.W / k) !== VW || (G.H / k) !== VH) {
      const gy0 = GY, vw0 = VW, vh0 = VH;
      medidas();
      if (gy0 !== GY) ajustaChao(GY - gy0);
      if (fase === 'nave' && nave) { nave.y *= VH / vh0; if (lua) { lua.alvoX = VW * 0.72; lua.R0 = Math.min(VH * 0.38, VW * 0.3); } }
      if ((fase === 'lab' || fase === 'rapto' || fase === 'festa') && vw0 !== VW) iniciaFase(fase);   // cenas curtas: recomeçam no ecrã novo
    }
    if (falaT > 0) falaT -= dt;
    if (fade) {
      fade.t += dt;
      if (!fade.feito && fade.t >= 0.6) { fade.feito = true; iniciaFase(fade.para); }
      if (fade.t >= 1.2) fade = null;
    }
    while (roteiro && rIdx < roteiro.length && ft >= roteiro[rIdx][0]) roteiro[rIdx++][1]();
    if (fase === 'lab') atualizaLab(dt);
    else if (fase === 'cidade') atualizaCidade(dt);
    else if (fase === 'nave') atualizaNave(dt);
    else if (fase === 'rapto') atualizaRapto(dt);
    else if (fase === 'resgate') atualizaResgate(dt);
    else if (fase === 'lua') atualizaLua(dt);
    else if (fase === 'festa') atualizaFesta(dt);
    if (BAR.hit > 0 && fase !== 'resgate') BAR.hit -= dt;

    parts.forEach(function (q) {
      q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.tipo === 'papel') { q.vy += 300 * dt; q.vx *= Math.pow(0.4, dt); q.rot += dt * 5; if (fase !== 'nave' && q.y > GY) { q.y = GY; q.vy = 0; q.vx = 0; } }
      else if (q.tipo === 'brilho') q.vy += 400 * dt;
      else if (q.tipo === 'fogo') { q.vy += 90 * dt; q.vx *= Math.pow(0.5, dt); q.vy *= Math.pow(0.7, dt); }
    });
    parts = parts.filter(function (q) { return q.vida > 0; });
    if (parts.length > 500) parts.splice(0, parts.length - 500);
    falas.forEach(function (f) { f.t -= dt; });
    falas = falas.filter(function (f) { return f.t > 0; });
    just = {};
  };
  function ajustaChao(d) {
    [p].concat(pipocas, bots || []).forEach(function (o) { if (o) o.y += d; });
    if (MEN) MEN.y += d;
    if (BAR && !BAR.voa) BAR.y += d;
  }

  /* ---------- toques (botões desenhados no canvas) ---------- */
  let cvEl = null;
  function onDown(e) { if (!ativo()) return; if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, { x: e.clientX, y: e.clientY }); }
  function onMove(e) { if (!ativo()) return; const id = e.pointerId == null ? 1 : e.pointerId; if (toques[id] === 'alvo') alvoY = e.clientY / k; }
  function onUp(e) { if (!ativo()) return; toqueUp(e.pointerId == null ? 1 : e.pointerId); }
  function ligaToques() {
    if (typeof document === 'undefined' || cvEl) return;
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
  function toqueDown(id, pt) {
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (dist(pt.x, pt.y, b.x, b.y) <= b.r * 1.15) {
        if (b.nome === 'outra') { sfx('clic'); reinicia(); return; }
        if (b.nome === 'saltar') { sfx('clic'); saltaFilme(); return; }
        toques[id] = b.nome; held[b.nome] = true; just[b.nome] = true;
        return;
      }
    }
    // na nave: tocar no ecrã leva a nave para essa altura
    if (fase === 'nave' && pt.x < G.W * 0.7) { toques[id] = 'alvo'; alvoY = pt.y / k; return; }
    const wx = pt.x / k + camx, wy = pt.y / k;
    // tocar nos amigos: falam e saltam
    for (let i = 0; i < pipocas.length; i++) {
      const s = pipocas[i];
      if (dist(wx, wy, s.x, s.y - s.r) < s.r + 18) { poeFala(s, pega(PIPOCA_DIZ), 1.6, s.r * 2.6 + 18); fala(pega(PIPOCA_DIZ), 1.9, true); s.vy = -320; return; }
    }
    if (fase === 'festa') {
      if (Math.abs(wx - MEN.x) < 50 && wy > GY - 90) { MEN.viva = 2; falaMeninas(pega(['Viva o pai!', 'Que lua tão bonita!', 'Ganhámos!'])); return; }
      if (Math.abs(wx - BAR.x) < 50 && wy > GY - 160) { BAR.salta = 1; falaBarao(pega(['Sou amigo agora!', 'Que luz tão fofinha!', 'Bolhas boas para todos!'])); return; }
      if (Math.abs(wx - PROF.x) < 40 && wy > GY - 100) { PROF.salta = 1; falaProf(pega(['Que bela festa!', 'Viva a ciência!', 'Encolhe, encolhe!'])); return; }
      if (Math.abs(wx - p.x) < 40 && wy > GY - 120) { falaInventor(pega(['Ganhámos!', 'Boa noite, lua!', 'Viva os Pipocas!'])); return; }
    }
  }
  function toqueUp(id) {
    const n = toques[id];
    if (n === 'alvo') alvoY = null;
    else if (n) held[n] = false;
    delete toques[id];
  }
  // as cenas de filme podem passar à frente
  function saltaFilme() {
    if (fade) return;
    if (fase === 'lab') vai('cidade');
    else if (fase === 'rapto') vai('resgate');
    else if (fase === 'lua') vai('festa');
  }

  /* =====================================================================
     DESENHO
     ===================================================================== */
  // o corpo dos Pipocas (copiado do jogo dos Pipocas)
  function corpo(c, x, y, rx, ry, r, cor, t, seed) {
    elipse(c, x, y, rx, ry, cor);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + (seed || 0);
      circ(c, x + Math.cos(a) * rx * 0.95, y + Math.sin(a) * ry * 0.95, r * 0.15, cor);
    }
  }
  // um Pipoca amarelo, alto, largo ou redondo, com um olho ou dois e calças com alças cor de laranja
  function desenhaPipoca(c, o, t, dir, festa) {
    const r = o.r, x = o.x, base = o.y, rx = o.rx || r, ry = o.ry || r;
    const cor = '#ffd23f', escuro = '#e0a800';
    const cy = base - ry - 6;
    const seed = o.seed || 0;
    c.save();
    c.globalAlpha = 0.18; elipse(c, x, GY + 2, rx * 0.9, r * 0.2, '#000'); c.globalAlpha = 1;
    c.fillStyle = escuro; c.fillRect(x - rx * 0.42, cy + ry * 0.8, r * 0.16, base - 4 - (cy + ry * 0.8)); c.fillRect(x + rx * 0.3, cy + ry * 0.8, r * 0.16, base - 4 - (cy + ry * 0.8));
    elipse(c, x - rx * 0.38, base - 4, r * 0.28, r * 0.15, '#4a2b0f');
    elipse(c, x + rx * 0.38, base - 4, r * 0.28, r * 0.15, '#4a2b0f');
    c.strokeStyle = escuro; c.lineWidth = Math.max(3, r * 0.13); c.lineCap = 'round';
    const ab = festa ? Math.sin(t * 12 + seed) * 0.9 : 0.3;
    c.beginPath(); c.moveTo(x - rx * 0.9, cy + ry * 0.1); c.lineTo(x - rx * 0.9 - r * 0.5, cy - ab * r * 0.6 - (festa ? r * 0.4 : 0)); c.stroke();
    c.beginPath(); c.moveTo(x + rx * 0.9, cy + ry * 0.1); c.lineTo(x + rx * 0.9 + r * 0.5, cy + ab * r * 0.6 - (festa ? r * 0.4 : 0)); c.stroke();
    // antenas de pompom
    c.lineWidth = Math.max(2, r * 0.08);
    const ba = Math.sin(t * 6 + seed) * r * 0.15, ty = cy - ry * 0.85, topo = cy - ry - r * 0.6;
    c.beginPath(); c.moveTo(x - rx * 0.25, ty); c.quadraticCurveTo(x - rx * 0.4, topo + r * 0.2, x - rx * 0.5 + ba, topo); c.stroke();
    c.beginPath(); c.moveTo(x + rx * 0.25, ty); c.quadraticCurveTo(x + rx * 0.4, topo + r * 0.2, x + rx * 0.5 - ba, topo); c.stroke();
    circ(c, x - rx * 0.5 + ba, topo, r * 0.16, '#ff8c42');
    circ(c, x + rx * 0.5 - ba, topo, r * 0.16, '#ff8c42');
    corpo(c, x, cy, rx, ry, r, cor, t, seed);
    // calças com alças
    const cint = cy + ry * 0.22;
    c.save();
    c.beginPath(); c.ellipse(x, cy, rx * 1.02, ry * 1.02, 0, 0, TAU); c.clip();
    c.fillStyle = '#ff8c42'; c.fillRect(x - rx * 1.1, cint, rx * 2.2, ry * 1.2);
    c.fillRect(x - rx * 0.4, cint - ry * 0.28, rx * 0.8, ry * 0.3);
    c.fillStyle = '#e8702a'; c.fillRect(x - rx * 1.1, cint - 1, rx * 2.2, 3);
    c.restore();
    c.strokeStyle = '#ff8c42'; c.lineWidth = Math.max(2.5, r * 0.11);
    c.beginPath(); c.moveTo(x - rx * 0.32, cint - ry * 0.26); c.lineTo(x - rx * 0.62, cy - ry * 0.55); c.stroke();
    c.beginPath(); c.moveTo(x + rx * 0.32, cint - ry * 0.26); c.lineTo(x + rx * 0.62, cy - ry * 0.55); c.stroke();
    c.fillStyle = '#e8702a'; rr(c, x - r * 0.2, cint - ry * 0.22, r * 0.4, r * 0.3, 3); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(r * 0.26) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('P', x, cint - ry * 0.22 + r * 0.16);
    // olhos
    const ey = cy - ry * 0.32, ol = dir * r * 0.08;
    const lista = o.olhos === 1 ? [[0, r * 0.34]] : [[-rx * 0.33, r * 0.23], [rx * 0.33, r * 0.23]];
    lista.forEach(function (e) {
      circ(c, x + e[0], ey, e[1], '#fff');
      c.strokeStyle = escuro; c.lineWidth = 1.5; c.beginPath(); c.arc(x + e[0], ey, e[1], 0, TAU); c.stroke();
      circ(c, x + e[0] + ol, ey + 1, e[1] * 0.5, '#6d4c41');
      circ(c, x + e[0] + ol, ey + 1, e[1] * 0.28, '#111');
      circ(c, x + e[0] + ol + e[1] * 0.2, ey - e[1] * 0.2, e[1] * 0.15, '#fff');
    });
    c.fillStyle = '#7a2e12';
    c.beginPath(); c.arc(x, cy - r * 0.02, r * (festa ? 0.26 : 0.2), 0.1 * Math.PI, 0.9 * Math.PI); c.fill();
    c.restore();
  }

  // a pistola comprida do Raio Amarelo
  // a pistola que encolhe, feita pelo Professor Bolota: azul, com anéis na ponta
  function pistolaEncolhe(c) {
    c.fillStyle = '#0984e3'; rr(c, 12, -8, 30, 14, 5); c.fill();
    c.fillStyle = '#065a9e'; c.fillRect(16, 3, 7, 9);
    c.fillStyle = '#b2bec3'; c.fillRect(40, -4, 18, 6);
    c.strokeStyle = '#7df9ff'; c.lineWidth = 2.5;
    [58, 64].forEach(function (x, i) { c.beginPath(); c.ellipse(x, -1, 3, 8 - i * 2, 0, 0, TAU); c.stroke(); });
    circ(c, 28, -1, 4, '#7df9ff');
  }
  function pistola(c, escura) {
    if (p.arma === 3 && !escura) { pistolaEncolhe(c); return; }
    c.fillStyle = escura ? '#3d4a57' : '#576574'; rr(c, 12, -7, 30, 12, 4); c.fill();
    c.fillStyle = escura ? '#2d3640' : '#3d4a57'; c.fillRect(16, 3, 7, 9);
    c.fillStyle = escura ? '#7f8c8d' : '#a4b0be'; c.fillRect(40, -4, 22, 6);
    c.fillStyle = '#ffd23f'; c.fillRect(24, -5, 12, 3);
    c.beginPath(); c.moveTo(60, -6); c.lineTo(68, -10); c.lineTo(68, 6); c.lineTo(60, 2); c.closePath(); c.fill();
  }

  // o Inventor: careca, sem bigode nem barba, casaco comprido preto e o ⚡ amarelo ao peito
  function desenhaInventor(c, t, festa) {
    const x = p.x, y = p.y, d = p.dir;
    c.save();
    c.globalAlpha = 0.2; elipse(c, x, GY + 2, 26 * p.esc, 6, '#000'); c.globalAlpha = 1;
    c.translate(x, y); c.scale(d * p.esc, p.esc);
    const passo = p.chao && Math.abs(p.vx) > 1 ? Math.sin(p.anda) * 6 : 0;
    const judo = p.arma === 2, golpe = p.judo > 0 ? p.judo / 0.45 : 0;
    if (golpe) c.rotate(-0.25 * Math.sin(golpe * Math.PI));
    if (festa) c.translate(0, -Math.abs(Math.sin(t * 5)) * 8);
    const a = festa ? 0.85 : MIRAS[p.mira];
    if (p.arma === 1) {
      c.save(); c.translate(-2, -50); c.rotate(-a);
      c.fillStyle = '#1e272e'; rr(c, 0, -4, 16, 8, 4); c.fill();
      circ(c, 16, 0, 4, '#e0b58c');
      pistola(c, true);
      c.restore();
    }
    c.fillStyle = '#2f3640';
    c.fillRect(-10, -26, 8, 24 + passo * 0.3); c.fillRect(3, -26, 8, 24 - passo * 0.3);
    c.fillStyle = '#111'; rr(c, -12 + passo, -7, 15, 7, 3); c.fill(); rr(c, 1 - passo, -7, 15, 7, 3); c.fill();
    c.fillStyle = '#1e272e'; c.strokeStyle = '#485460'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-15, -68); c.lineTo(16, -68); c.lineTo(22, -16); c.lineTo(-21, -16); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(1, -66); c.lineTo(1, -18); c.stroke();
    c.fillStyle = '#ffd23f';
    c.beginPath(); c.moveTo(8, -60); c.lineTo(3, -51); c.lineTo(7, -51); c.lineTo(4, -43); c.lineTo(11, -54); c.lineTo(7, -54); c.closePath(); c.fill();
    if (judo) { c.fillStyle = '#f5f6fa'; c.fillRect(-19, -36, 40, 5); }
    c.fillStyle = '#e0b58c'; c.fillRect(-4, -72, 9, 6);
    circ(c, 0, -82, 15, '#f2c79b');
    circ(c, -14, -81, 4, '#e8b088');
    c.globalAlpha = 0.6; elipse(c, -4, -92, 6, 3, '#fff3e0'); c.globalAlpha = 1;
    c.strokeStyle = '#3d2b1f'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -88); c.lineTo(9, -87); c.stroke();
    circ(c, 6, -83, 2.4, '#1b1b1b');
    circ(c, 14, -79, 3.2, '#e8b088');
    c.strokeStyle = '#7a3b1d'; c.lineWidth = 2;
    c.beginPath(); c.arc(8, -70, festa ? 4 : 3, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    c.save();
    c.translate(4, -54);
    if (judo) {
      c.rotate(golpe ? -1.6 * Math.sin(golpe * Math.PI) : 0.1);
      c.fillStyle = '#1e272e'; rr(c, 0, -4, 22, 9, 4); c.fill();
      circ(c, 24, 0, 5.5, '#f2c79b');
    } else {
      c.rotate(-a);
      c.fillStyle = '#1e272e'; rr(c, 0, -4, 18, 8, 4); c.fill();
      circ(c, 18, 0, 4, '#f2c79b');
      pistola(c, false);
      if (p.disparo > 0) { c.globalAlpha = 0.8; circ(c, 70, -2, 9, p.arma === 3 ? '#7df9ff' : '#fff59d'); c.globalAlpha = 1; }
    }
    c.restore();
    c.restore();
    if (p.preso > 0) {   // dentro de uma bolha de sabão
      const R = 52 * p.esc;
      c.globalAlpha = 0.35; circ(c, x, y - 46 * p.esc, R, '#d6f4ff'); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y - 46 * p.esc, R, 0, TAU); c.stroke();
      c.globalAlpha = 0.8; elipse(c, x - R * 0.4, y - 46 * p.esc - R * 0.45, R * 0.18, R * 0.1, '#fff'); c.globalAlpha = 1;
    }
  }

  // as três meninas, a Rita, a Tina e a Lili (as filhas do Inventor)
  function desenhaMeninas(c, n, t) {
    const viva = n.viva > 0;
    const M = [
      { dx: -30, h: 52, vest: '#e84393', pele: '#f5cba7', cab: '#6d4c41', estilo: 'tranças' },
      { dx: 0, h: 46, vest: '#0984e3', pele: '#e0ac69', cab: '#1b1b1b', estilo: 'rabo' },
      { dx: 26, h: 36, vest: '#fdcb6e', pele: '#ffe0bd', cab: '#f6d365', estilo: 'carrapito' }
    ];
    const base = n.y != null ? n.y : GY;
    M.forEach(function (m, i) {
      const pulo = viva ? Math.abs(Math.sin(t * 9 + i)) * 12 : 0;
      const x = n.x + m.dx, y = base - pulo, h = m.h;
      if (base >= GY - 1) { c.globalAlpha = 0.18; elipse(c, x, GY + 2, 11, 3, '#000'); c.globalAlpha = 1; }
      c.fillStyle = '#5d4037'; c.fillRect(x - 5, y - h * 0.25, 3, h * 0.25); c.fillRect(x + 2, y - h * 0.25, 3, h * 0.25);
      c.fillStyle = m.vest;
      c.beginPath(); c.moveTo(x - 4, y - h * 0.72); c.lineTo(x + 4, y - h * 0.72); c.lineTo(x + 11, y - h * 0.22); c.lineTo(x - 11, y - h * 0.22); c.closePath(); c.fill();
      c.strokeStyle = m.pele; c.lineWidth = 3; c.lineCap = 'round';
      const br = viva || n.presas ? -h * 0.25 : 0;
      c.beginPath(); c.moveTo(x - 4, y - h * 0.65); c.lineTo(x - 11, y - h * 0.45 + br * 1.4); c.stroke();
      c.beginPath(); c.moveTo(x + 4, y - h * 0.65); c.lineTo(x + 11, y - h * 0.45 + br * 1.4); c.stroke();
      const hy = y - h * 0.86, hr = h * 0.17;
      circ(c, x, hy, hr, m.pele);
      c.fillStyle = m.cab;
      c.beginPath(); c.arc(x, hy - 1, hr + 1, Math.PI, TAU); c.fill();
      if (m.estilo === 'tranças') { circ(c, x - hr - 2, hy + 3, 3.5, m.cab); circ(c, x - hr - 3, hy + 9, 3, m.cab); circ(c, x + hr + 2, hy + 3, 3.5, m.cab); circ(c, x + hr + 3, hy + 9, 3, m.cab); }
      else if (m.estilo === 'rabo') { elipse(c, x - hr - 3, hy - 1, 4, 9, m.cab); }
      else { circ(c, x, hy - hr - 3, 5, m.cab); }
      circ(c, x - hr * 0.35, hy, 1.6, '#222'); circ(c, x + hr * 0.35, hy, 1.6, '#222');
      c.strokeStyle = '#a0522d'; c.lineWidth = 1.5; c.beginPath();
      if (n.presas) c.arc(x, hy + 4, hr * 0.25, 0, TAU);   // "oh!"
      else c.arc(x, hy + 2, hr * 0.4, 0.15 * Math.PI, 0.85 * Math.PI);
      c.stroke();
    });
  }

  // a jaula de brincar: grades às cores e balões em cima
  function desenhaJaula(c, x, base, t, aberta) {
    const w = 120, h = 96, top = base - h;
    c.save();
    c.fillStyle = '#a29bfe'; rr(c, x - w / 2 - 6, base - 8, w + 12, 10, 4); c.fill();
    // a porta sobe quando abre
    const sobe = aberta * h * 0.9;
    const cores = ['#ff6b6b', '#ffd23f', '#4ecdc4', '#a29bfe', '#fd79a8'];
    for (let i = 0; i <= 8; i++) {
      const bx = x - w / 2 + i * w / 8;
      c.strokeStyle = cores[i % cores.length]; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(bx, top); c.lineTo(bx, base - 8 - sobe); c.stroke();
    }
    c.fillStyle = '#a29bfe'; c.beginPath(); c.moveTo(x - w / 2 - 6, top + 4); c.quadraticCurveTo(x, top - 40, x + w / 2 + 6, top + 4); c.closePath(); c.fill();
    circ(c, x, top - 22, 6, '#ffd23f');
    // balões
    [['#ff6b6b', -38], ['#4ecdc4', 0], ['#fdcb6e', 38]].forEach(function (b, i) {
      const by = top - 52 + Math.sin(t * 2 + i) * 4;
      c.strokeStyle = '#555'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + b[1] * 0.5, top - 14); c.lineTo(x + b[1], by + 14); c.stroke();
      elipse(c, x + b[1], by, 12, 15, b[0]);
    });
    if (aberta < 0.2) emo(c, '🔒', x, base - h * 0.45, 24);
    c.restore();
  }

  // o Barão Bolha: cartola, bigode branco enrolado, monóculo, capa roxa e colete verde
  function desenhaBarao(c, x, base, t, opc) {
    opc = opc || {};
    c.save();
    c.translate(x, base);
    if (opc.salta) c.translate(0, -Math.abs(Math.sin(t * 9)) * 12);
    if (!opc.semSombra) { c.globalAlpha = 0.2; elipse(c, 0, 2, 28, 6, '#000'); c.globalAlpha = 1; }
    // pernas e sapatos
    c.fillStyle = '#4a235a'; c.fillRect(-13, -30, 10, 28); c.fillRect(4, -30, 10, 28);
    elipse(c, -9, -3, 10, 5, '#111'); elipse(c, 10, -3, 10, 5, '#111');
    // capa
    c.fillStyle = '#6c3483';
    c.beginPath(); c.moveTo(-24, -86); c.lineTo(24, -86); c.lineTo(36, -18); c.lineTo(-36, -18); c.closePath(); c.fill();
    // barriga com colete verde e botões dourados
    elipse(c, 0, -52, 26, 30, '#27ae60');
    c.fillStyle = '#f5f6fa'; c.beginPath(); c.moveTo(-8, -80); c.lineTo(8, -80); c.lineTo(0, -60); c.closePath(); c.fill();
    circ(c, 0, -52, 3, '#f1c40f'); circ(c, 0, -40, 3, '#f1c40f'); circ(c, 0, -28, 3, '#f1c40f');
    // braços
    c.strokeStyle = '#6c3483'; c.lineWidth = 8; c.lineCap = 'round';
    const ab = opc.amigo ? Math.sin(t * 6) * 0.5 : Math.sin(t * 3) * 0.2;
    c.beginPath(); c.moveTo(-22, -70); c.lineTo(-38, -50 - ab * 20); c.stroke();
    c.beginPath(); c.moveTo(22, -70); c.lineTo(opc.candeeiro ? 34 : 38, opc.candeeiro ? -78 : -50 + ab * 20); c.stroke();
    circ(c, -38, -50 - ab * 20, 5, '#f8c9a8');
    circ(c, opc.candeeiro ? 34 : 38, opc.candeeiro ? -78 : -50 + ab * 20, 5, '#f8c9a8');
    if (opc.candeeiro) {   // a luz de presença em forma de lua
      c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3); circ(c, 36, -100, 22, '#fff59d'); c.globalAlpha = 1;
      emo(c, '🌙', 36, -98, 20);
    }
    // cabeça
    circ(c, 0, -100, 18, '#f8c9a8');
    c.globalAlpha = 0.5; circ(c, -11, -94, 4, '#ff7675'); circ(c, 11, -94, 4, '#ff7675'); c.globalAlpha = 1;
    // olhos e sobrancelhas
    circ(c, -7, -104, 2.4, '#111'); circ(c, 7, -104, 2.4, '#111');
    c.strokeStyle = '#f1c40f'; c.lineWidth = 1.8; c.beginPath(); c.arc(7, -104, 5.5, 0, TAU); c.stroke();   // monóculo
    c.strokeStyle = '#f1c40f'; c.lineWidth = 1; c.beginPath(); c.moveTo(12, -102); c.quadraticCurveTo(16, -88, 12, -78); c.stroke();
    c.strokeStyle = '#ecf0f1'; c.lineWidth = 3;
    if (opc.amigo) { c.beginPath(); c.moveTo(-11, -112); c.lineTo(-3, -113); c.stroke(); c.beginPath(); c.moveTo(3, -113); c.lineTo(11, -112); c.stroke(); }
    else { c.beginPath(); c.moveTo(-12, -113); c.lineTo(-3, -109); c.stroke(); c.beginPath(); c.moveTo(3, -109); c.lineTo(12, -113); c.stroke(); }
    if (opc.tonto) for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; emo(c, '⭐', Math.cos(a) * 22, -128 + Math.sin(a) * 6, 11); }
    // nariz e bigode enrolado
    circ(c, 0, -97, 5, '#e17055');
    c.fillStyle = '#ecf0f1';
    c.save(); c.translate(-9, -89); c.rotate(-0.25); elipse(c, 0, 0, 12, 4.5, '#ecf0f1'); c.restore();
    c.save(); c.translate(9, -89); c.rotate(0.25); elipse(c, 0, 0, 12, 4.5, '#ecf0f1'); c.restore();
    circ(c, -20, -93, 4, '#ecf0f1'); circ(c, 20, -93, 4, '#ecf0f1');
    // boca
    c.strokeStyle = '#7a3b1d'; c.lineWidth = 2; c.beginPath();
    if (opc.amigo) c.arc(0, -86, 5, 0.1 * Math.PI, 0.9 * Math.PI); else c.arc(0, -79, 5, 1.15 * Math.PI, 1.85 * Math.PI);
    c.stroke();
    // cartola com fita cor-de-rosa e uma bolha em cima
    c.fillStyle = '#2c2c54'; c.fillRect(-14, -146, 28, 32); c.fillRect(-23, -118, 46, 6);
    c.fillStyle = '#fd79a8'; c.fillRect(-14, -126, 28, 6);
    c.globalAlpha = 0.6; circ(c, 6, -154 - Math.abs(Math.sin(t * 2)) * 4, 6, '#d6f4ff'); c.globalAlpha = 1;
    c.restore();
  }

  // a banheira voadora do Barão (o Bolhamóvel) com o Raio Encolhedor e o frasco da lua
  function desenhaBanheira(c, x, y, t, opc) {
    opc = opc || {};
    c.save();
    // voa com jatos de bolhas por baixo (o Isaac não quer hélices)
    if (opc.voa) {
      for (let i = 0; i < 8; i++) {
        const q = ((t * 1.6 + i / 8) % 1), bx = x + ((i % 3) - 1) * 38 + Math.sin(t * 5 + i) * 4;
        c.globalAlpha = 0.6 * (1 - q); circ(c, bx, y + 48 + q * 46, 5 + q * 7, '#d6f4ff'); c.globalAlpha = 1;
      }
    }
    if (opc.para) {   // paraquedas às riscas
      c.strokeStyle = '#999'; c.lineWidth = 1.5;
      [-60, 0, 60].forEach(function (dx) { c.beginPath(); c.moveTo(x + dx * 0.9, y - 6); c.lineTo(x + dx * 1.3, y - 120); c.stroke(); });
      const cores = ['#ff6b6b', '#ffffff', '#ff6b6b', '#ffffff', '#ff6b6b'];
      for (let i = 0; i < 5; i++) {
        c.fillStyle = cores[i]; c.beginPath(); c.moveTo(x, y - 160);
        c.arc(x, y - 120, 82, Math.PI + i * Math.PI / 5, Math.PI + (i + 1) * Math.PI / 5); c.closePath(); c.fill();
      }
    }
    // o Barão dentro da banheira
    desenhaBarao(c, x + 6, y + 34, t, { semSombra: true, tonto: opc.tonto, amigo: false });
    // o frasco com a lua (atrás)
    if (opc.lua) {
      const jx = x - 58, jy = y - 22;
      c.globalAlpha = 0.45; rr(c, jx - 14, jy - 20, 28, 38, 6); c.fillStyle = '#d6f4ff'; c.fill(); c.globalAlpha = 1;
      c.fillStyle = '#b2bec3'; c.fillRect(jx - 15, jy - 24, 30, 6);
      desenhaLua(c, jx, jy, 8 + (opc.brilha ? Math.sin(t * 12) * 1.5 : 0), t, true, opc.brilha);
    }
    // a banheira
    c.fillStyle = '#f5f6fa'; c.strokeStyle = '#74b9ff'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x - 76, y - 4); c.lineTo(x + 76, y - 4); c.quadraticCurveTo(x + 72, y + 38, x + 40, y + 40); c.lineTo(x - 40, y + 40); c.quadraticCurveTo(x - 72, y + 38, x - 76, y - 4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#74b9ff'; rr(c, x - 80, y - 9, 160, 9, 4); c.fill();
    // pés dourados
    [-48, 48].forEach(function (dx) { circ(c, x + dx, y + 44, 6, '#f1c40f'); });
    // espuma
    for (let i = 0; i < 9; i++) circ(c, x - 70 + i * 17, y - 10 + Math.sin(t * 4 + i) * 2, 8 + semente(i, 5) * 4, i % 3 ? '#ffffff' : '#fdcfe8');
    // o Raio Encolhedor (à frente)
    const rx = x + 70, ry = y - 2;
    if (opc.raio) {
      c.fillStyle = '#636e72'; rr(c, rx, ry - 10, 44, 18, 6); c.fill();
      c.fillStyle = '#b2bec3'; c.fillRect(rx + 40, ry - 6, 22, 10);
      circ(c, rx + 66, ry - 1, 8, '#7df9ff');
      c.globalAlpha = 0.4 + 0.3 * Math.sin(t * 8); circ(c, rx + 66, ry - 1, 13, '#7df9ff'); c.globalAlpha = 1;
    } else {
      c.fillStyle = '#636e72'; rr(c, rx, ry - 6, 14, 12, 3); c.fill();
    }
    if (opc.hit) { c.globalAlpha = 0.5; rr(c, x - 80, y - 60, 160, 104, 20); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; }
    c.restore();
  }

  // a lua, com cara a dormir e a sorrir
  function desenhaLua(c, x, y, R, t, cara, brilha) {
    c.save();
    c.globalAlpha = brilha ? 0.5 + 0.3 * Math.sin(t * 10) : 0.22; circ(c, x, y, R * 1.35, '#fff9c4'); c.globalAlpha = 1;
    circ(c, x, y, R, '#f7f1c6');
    [[-0.35, -0.3, 0.2], [0.4, -0.1, 0.14], [0.05, 0.45, 0.16], [-0.5, 0.25, 0.1], [0.35, 0.45, 0.08]].forEach(function (q) { circ(c, x + q[0] * R, y + q[1] * R, q[2] * R, '#e2dba2'); });
    if (cara && R > 6) {
      c.strokeStyle = '#8d7b3d'; c.lineWidth = Math.max(1, R * 0.06); c.lineCap = 'round';
      c.beginPath(); c.arc(x - R * 0.3, y - R * 0.08, R * 0.12, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
      c.beginPath(); c.arc(x + R * 0.3, y - R * 0.08, R * 0.12, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
      c.beginPath(); c.arc(x, y + R * 0.15, R * 0.22, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.globalAlpha = 0.4; circ(c, x - R * 0.48, y + R * 0.12, R * 0.09, '#ff7675'); circ(c, x + R * 0.48, y + R * 0.12, R * 0.09, '#ff7675'); c.globalAlpha = 1;
    }
    c.restore();
  }

  // a nave do Inventor, com os Pipocas às janelas e o Raio Encolhedor por baixo
  function desenhaNave(c, t, n) {
    n = n || nave;
    const x = n.x, y = n.y;
    c.save();
    c.translate(x, y);
    if (n.bate > 0) c.rotate(Math.sin(n.bate * 30) * 0.12);
    else c.rotate(clamp(n.vy / 1600, -0.2, 0.2));
    // chama
    const fl = 18 + Math.sin(t * 40) * 6;
    elipse(c, -80 - fl / 2, 0, fl, 10, '#ff9f43'); elipse(c, -78 - fl / 3, 0, fl * 0.6, 6, '#ffe14d');
    // asas
    c.fillStyle = '#e17055';
    c.beginPath(); c.moveTo(-50, -18); c.lineTo(-78, -44); c.lineTo(-30, -20); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-50, 18); c.lineTo(-78, 44); c.lineTo(-30, 20); c.closePath(); c.fill();
    // corpo
    elipse(c, 0, 0, 74, 26, '#ecf0f1');
    c.fillStyle = '#ffd23f'; c.fillRect(-60, -4, 110, 8);
    c.fillStyle = '#e17055'; c.beginPath(); c.moveTo(62, -16); c.quadraticCurveTo(104, 0, 62, 16); c.closePath(); c.fill();
    emo(c, '⚡', -52, -12, 14);
    // o Raio Encolhedor
    c.fillStyle = '#636e72'; rr(c, 24, 18, 52, 12, 5); c.fill();
    circ(c, 80, 24, 6, '#7df9ff');
    if (n.disparo > 0) { c.globalAlpha = 0.7; circ(c, 84, 24, 12, '#7df9ff'); c.globalAlpha = 1; }
    // janelas com Pipocas
    [[-30, 0], [-6, 0]].forEach(function (w, i) {
      circ(c, w[0], w[1] - 1, 11, '#2d3436');
      circ(c, w[0], w[1] - 1, 9, '#74b9ff');
      circ(c, w[0], w[1] + 2, 7, '#ffd23f');
      if (i === 0) circ(c, w[0], w[1] + 1, 2.8, '#fff'), circ(c, w[0] + 0.6, w[1] + 1, 1.4, '#111');
      else { circ(c, w[0] - 2.5, w[1] + 1, 2, '#fff'); circ(c, w[0] + 2.5, w[1] + 1, 2, '#fff'); circ(c, w[0] - 2.2, w[1] + 1, 1, '#111'); circ(c, w[0] + 2.8, w[1] + 1, 1, '#111'); }
      circ(c, w[0] - 3, w[1] - 8 + Math.sin(t * 6 + i) * 1.5, 1.8, '#ff8c42'); circ(c, w[0] + 3, w[1] - 8 + Math.sin(t * 6 + i) * 1.5, 1.8, '#ff8c42');
    });
    // cabine com o Inventor
    c.globalAlpha = 0.5; circ(c, 30, -20, 18, '#a5f3fc'); c.globalAlpha = 1;
    circ(c, 30, -20, 10, '#f2c79b');
    c.globalAlpha = 0.6; elipse(c, 27, -27, 4, 2, '#fff3e0'); c.globalAlpha = 1;
    circ(c, 35, -21, 1.8, '#111'); circ(c, 40, -18, 2.4, '#e8b088');
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.arc(30, -20, 18, Math.PI, TAU); c.stroke();
    if (n === nave && lua && lua.no) desenhaLua(c, 0, -32, 9, t, true, false);
    c.restore();
  }

  // um Bolhobô: robô de brincar redondo, com corda nas costas e uma varinha de bolhas
  function desenhaBolhobo(c, b, t) {
    const x = b.x, y = b.y, d = b.dir || -1, am = b.amigo;
    const cor = am ? '#81ecec' : '#8e8ea8', esc = am ? '#00cec9' : '#5f5f7a';
    c.save();
    if (b.mini) { c.translate(x, y); c.scale(0.55, 0.55); c.translate(-x, -y); }   // encolhido pela pistola do Professor
    c.globalAlpha = 0.2; elipse(c, x, GY + 2, 22, 5, '#000'); c.globalAlpha = 1;
    // rodas
    circ(c, x - 12, y - 6, 7, '#2d3436'); circ(c, x + 12, y - 6, 7, '#2d3436');
    // corda nas costas
    c.save(); c.translate(x - d * 24, y - 30); c.rotate(t * 4);
    c.fillStyle = '#f1c40f'; c.fillRect(-2, -10, 4, 20); c.fillRect(-8, -3, 16, 6); c.restore();
    // corpo
    circ(c, x, y - 30, 22, cor);
    c.fillStyle = esc; c.fillRect(x - 22, y - 26, 44, 5);
    if (b.hit > 0) { c.globalAlpha = 0.6; circ(c, x, y - 30, 23, '#fff'); c.globalAlpha = 1; }
    // olho-ecrã
    rr(c, x - 13 + d * 3, y - 44, 26, 16, 5); c.fillStyle = '#2d3436'; c.fill();
    if (am) emo(c, '😊', x + d * 3, y - 36, 14);
    else { circ(c, x + d * 5, y - 36, 4.5, b.tonto > 0 ? '#ffe14d' : '#ff9f43'); }
    // antena: varinha das bolhas ou uma flor
    c.strokeStyle = esc; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 52); c.lineTo(x + d * 6, y - 66); c.stroke();
    if (am) emo(c, '🌼', x + d * 6, y - 72, 16);
    else { c.strokeStyle = '#fd79a8'; c.lineWidth = 2.5; c.beginPath(); c.arc(x + d * 8, y - 72, 6, 0, TAU); c.stroke(); }
    if (b.tonto > 0 && !am) for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; emo(c, '⭐', x + Math.cos(a) * 18, y - 64 + Math.sin(a) * 4, 10); }
    c.restore();
    if (!am && b.acorda) for (let i = 0; i < b.hp; i++) circ(c, x - (b.hp - 1) * 4 + i * 8, y - 84, 3, '#a29bfe');
  }

  function desenhaBolha(c, q, t) {
    const azul = q.tipo === 'encolhe';
    const r = q.r * (1 + 0.06 * Math.sin(q.fase * 6));
    c.globalAlpha = azul ? 0.55 : 0.35; circ(c, q.x, q.y, r, azul ? '#7df9ff' : '#d6f4ff'); c.globalAlpha = 1;
    c.strokeStyle = azul ? '#00a8c6' : 'rgba(255,255,255,0.9)'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.stroke();
    c.globalAlpha = 0.85; circ(c, q.x - r * 0.35, q.y - r * 0.35, r * 0.2, '#fff'); c.globalAlpha = 1;
    if (azul) { c.fillStyle = '#006a80'; c.font = 'bold ' + Math.round(r) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('↓', q.x, q.y + 1); }
  }

  // o Professor Bolota (do jogo dos Pipocas): bata verde, bengala, cabelo branco de lado e barba
  function desenhaProf(c, n, t) {
    const x = n.x, pulo = n.salta > 0 ? Math.abs(Math.sin(t * 7)) * 8 : 0, y = GY - pulo;
    c.globalAlpha = 0.18; elipse(c, x, GY + 2, 18, 4, '#000'); c.globalAlpha = 1;
    c.strokeStyle = '#8d6e63'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x - 16, y - 34); c.arc(x - 11, y - 34, 5, Math.PI, 0); c.stroke();
    c.fillStyle = '#4e342e'; c.fillRect(x - 8, y - 18, 6, 18); c.fillRect(x + 2, y - 18, 6, 18);
    c.fillStyle = '#55a37a';
    c.beginPath(); c.moveTo(x - 12, y - 50); c.lineTo(x + 10, y - 52); c.lineTo(x + 14, y - 16); c.lineTo(x - 15, y - 16); c.closePath(); c.fill();
    c.strokeStyle = '#f1d3b3'; c.lineWidth = 4; c.lineCap = 'round';
    const mart = n.salta > 0 ? Math.sin(t * 18) * 0.6 : 0;
    c.beginPath(); c.moveTo(x + 6, y - 44); c.lineTo(x + 16 + Math.cos(mart) * 4, y - 36 + Math.sin(mart) * 8); c.stroke();
    circ(c, x, y - 62, 12, '#f1d3b3');
    circ(c, x - 12, y - 66, 6, '#ecf0f1'); circ(c, x + 12, y - 66, 6, '#ecf0f1'); circ(c, x - 10, y - 72, 5, '#ecf0f1'); circ(c, x + 10, y - 72, 5, '#ecf0f1');
    c.fillStyle = '#ecf0f1'; c.beginPath(); c.moveTo(x - 9, y - 58); c.quadraticCurveTo(x, y - 38, x + 9, y - 58); c.fill();
    c.strokeStyle = '#2c3e50'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(x - 4, y - 64, 3.5, 0, TAU); c.stroke(); c.beginPath(); c.arc(x + 5, y - 64, 3.5, 0, TAU); c.stroke();
    circ(c, x - 4, y - 64, 1.3, '#111'); circ(c, x + 5, y - 64, 1.3, '#111');
  }

  // as coisas gigantes (encolhem a partir do chão)
  function desenhaCoisa(c, o, t) {
    const w = o.w, h = o.h;
    c.save();
    c.translate(o.x, GY);
    c.globalAlpha = 0.18; elipse(c, 0, 2, w * o.esc * 0.55, 6 * o.esc + 1, '#000'); c.globalAlpha = 1;
    c.scale(o.esc, o.esc);
    if (o.tipo === 'caixa') {
      c.fillStyle = '#c08552'; rr(c, -w / 2, -h, w, h, 6); c.fill();
      c.fillStyle = '#e3b77d'; c.fillRect(-w / 2, -h * 0.55, w, 16); c.fillRect(-8, -h, 16, h);
      c.strokeStyle = '#8b5a2b'; c.lineWidth = 3; rr(c, -w / 2, -h, w, h, 6); c.stroke();
      emo(c, '⬆️', -w * 0.28, -h * 0.25, 26);
    } else if (o.tipo === 'autocarro') {
      c.fillStyle = '#e74c3c'; rr(c, -w / 2, -h + 6, w, h - 30, 16); c.fill();
      c.fillStyle = '#d6f4ff'; for (let i = 0; i < 4; i++) { rr(c, -w / 2 + 16 + i * 54, -h + 22, 42, 38, 6); c.fill(); }
      c.fillStyle = '#ffe14d'; c.fillRect(-w / 2, -h * 0.32, w, 10);
      circ(c, -w * 0.3, -24, 22, '#2d3436'); circ(c, w * 0.3, -24, 22, '#2d3436'); circ(c, -w * 0.3, -24, 9, '#b2bec3'); circ(c, w * 0.3, -24, 9, '#b2bec3');
    } else if (o.tipo === 'pedra') {
      c.fillStyle = '#7f8c8d'; c.beginPath(); c.ellipse(0, -h / 2, w / 2, h / 2, 0, 0, TAU); c.fill();
      circ(c, -w * 0.2, -h * 0.65, w * 0.12, '#95a5a6'); circ(c, w * 0.22, -h * 0.35, w * 0.1, '#6c7a7d');
      c.strokeStyle = '#2d3436'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.arc(-w * 0.15, -h * 0.5, 10, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
      c.beginPath(); c.arc(w * 0.15, -h * 0.5, 10, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
      emo(c, '💤', w * 0.38, -h * 0.95, 26);
    } else if (o.tipo === 'bolo') {
      c.fillStyle = '#fdcfe8'; rr(c, -w / 2, -h * 0.45, w, h * 0.45, 10); c.fill();
      c.fillStyle = '#fff'; rr(c, -w * 0.36, -h * 0.8, w * 0.72, h * 0.37, 10); c.fill();
      for (let i = 0; i < 6; i++) circ(c, -w / 2 + 14 + i * (w - 28) / 5, -h * 0.45, 9, '#fd79a8');
      for (let i = 0; i < 3; i++) { c.fillStyle = '#74b9ff'; c.fillRect(-30 + i * 26, -h * 0.8 - 26, 8, 26); circ(c, -26 + i * 26, -h * 0.8 - 32 + Math.sin(t * 9 + i) * 2, 6, '#ffb703'); }
      circ(c, 0, -h * 0.6, 10, '#e74c3c');
    } else if (o.tipo === 'urso') {
      const cor = '#b07a4f', cl = '#e3b98c';
      circ(c, 0, -h * 0.32, w * 0.42, cor); circ(c, 0, -h * 0.3, w * 0.25, cl);
      circ(c, 0, -h * 0.74, w * 0.32, cor);
      circ(c, -w * 0.28, -h * 0.94, w * 0.13, cor); circ(c, w * 0.28, -h * 0.94, w * 0.13, cor);
      circ(c, 0, -h * 0.68, w * 0.13, cl); circ(c, 0, -h * 0.72, 7, '#2d3436');
      circ(c, -w * 0.12, -h * 0.8, 6, '#2d3436'); circ(c, w * 0.12, -h * 0.8, 6, '#2d3436');
      circ(c, -w * 0.36, -h * 0.1, w * 0.13, cor); circ(c, w * 0.36, -h * 0.1, w * 0.13, cor);
      c.fillStyle = '#e74c3c'; c.beginPath(); c.moveTo(0, -h * 0.52); c.lineTo(-22, -h * 0.58); c.lineTo(-22, -h * 0.46); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(0, -h * 0.52); c.lineTo(22, -h * 0.58); c.lineTo(22, -h * 0.46); c.closePath(); c.fill();
    } else {   // muro de bolhas cor-de-rosa
      for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) {
        const bx = -w / 2 + 18 + q * (w - 36) / 2 + (r % 2 ? 10 : -6), by = -20 - r * (h - 30) / 5;
        c.globalAlpha = 0.75; circ(c, bx, by, 24, q % 2 ? '#fd79a8' : '#e056a0'); c.globalAlpha = 1;
        circ(c, bx - 8, by - 8, 5, '#ffffff');
      }
    }
    if (o.hit > 0) { c.globalAlpha = 0.5; rr(c, -w / 2, -h, w, h, 10); c.fillStyle = '#7df9ff'; c.fill(); c.globalAlpha = 1; }
    c.restore();
    if (o.esc > 0.25 && o.esc < 1) for (let i = 0; i < 2; i++) emo(c, '✨', o.x + Math.cos(t * 3 + i * 3) * w * o.esc * 0.5, GY - h * o.esc - 10 + Math.sin(t * 4 + i) * 6, 14);
  }

  function fundoLab(c, t) {
    const g = c.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, '#12333b'); g.addColorStop(1, '#2b5d66');
    c.fillStyle = g; c.fillRect(0, 0, VW, GY);
    for (let i = 0; i < Math.ceil(VW / 200) + 1; i++) {
      const sx = i * 200 - 20;
      c.fillStyle = '#1e4a53'; c.fillRect(sx + 20, GY - 210, 110, 120);
      c.fillStyle = '#0be881'; c.globalAlpha = 0.6; c.fillRect(sx + 30, GY - 200, 90, 56); c.globalAlpha = 1;
      c.strokeStyle = '#0be881'; c.lineWidth = 2; c.beginPath();
      for (let xx = 0; xx <= 90; xx += 6) c.lineTo(sx + 30 + xx, GY - 172 + Math.sin(t * 4 + xx * 0.2 + i) * 12);
      c.stroke();
      const cor = i % 2 ? '#ffd23f' : '#7df9ff';
      c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, sx + 150, GY - 160, 30, 160, 12); c.fill();
      c.fillStyle = cor; c.globalAlpha = 0.8; rr(c, sx + 154, GY - 110, 22, 106, 9); c.fill(); c.globalAlpha = 1;
      circ(c, sx + 165 + Math.sin(t * 3 + i) * 4, GY - 20 - ((t * 40 + i * 37) % 90), 4, '#ffffff');
    }
    c.fillStyle = '#dfe6e9'; c.fillRect(0, GY, VW, VH - GY);
    c.fillStyle = '#b2bec3'; c.fillRect(0, GY, VW, 8);
  }
  function drawLab(c, t) {
    fundoLab(c, t);
    const mx = lab.mesa;
    c.fillStyle = '#8d6e63'; c.fillRect(mx - 34, GY - 34, 68, 8); c.fillRect(mx - 28, GY - 26, 6, 26); c.fillRect(mx + 22, GY - 26, 6, 26);
    emo(c, '🔧', mx - 20, GY - 44, 14); emo(c, '🔩', mx + 22, GY - 42, 12);
    desenhaCoisa(c, { tipo: 'caixa', x: lab.caixaX, w: 110, h: 140, esc: lab.caixa, hit: 0 }, t);
    if (lab.tiro >= 0 && ft - lab.tiro < 0.6) {
      const q = (ft - lab.tiro) / 0.6;
      desenhaRaioAmarelo(c, { tipo: 'encolhe', x: lerp(mx + 20, lab.caixaX, q), y: GY - 46, vx: 1, vy: 0 });
    }
    if (lab.pist !== 'mao' && ft > 3.2) {
      let px = mx, py = GY - 46;
      if (lab.pist === 'voa') { const q = suave((ft - lab.voa) / 1.0); px = lerp(mx, p.x, q); py = lerp(GY - 46, GY - 60, q) - Math.sin(q * Math.PI) * 70; }
      c.save(); c.translate(px - 36, py); pistolaEncolhe(c); c.restore();
    }
    desenhaProf(c, PROF, t);
    pipocas.forEach(function (s) { desenhaPipoca(c, s, t, -1, false); });
    desenhaInventor(c, t, false);
    desenhaParts(c);
  }
  function fundoCidade(c, t) {
    const g = c.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, '#4aa3ff'); g.addColorStop(1, '#c9ecff');
    c.fillStyle = g; c.fillRect(0, 0, VW, GY);
    const par = 0.35, esp = 200;
    const i0 = Math.floor((camx * par) / esp) - 1, i1 = i0 + Math.ceil(VW / esp) + 3;
    for (let i = i0; i <= i1; i++) {
      const sx = i * esp - camx * par, s = semente(i + 50, 1), h = 120 + s * 170;
      const cores = ['#e17055', '#00b894', '#6c5ce7', '#fdcb6e', '#74b9ff'];
      c.fillStyle = cores[Math.floor(s * 5)]; c.fillRect(sx, GY - h, 150, h);
      c.fillStyle = 'rgba(255,255,255,0.7)';
      for (let yy = GY - h + 16; yy < GY - 30; yy += 30) for (let xx = sx + 14; xx < sx + 140; xx += 34) c.fillRect(xx, yy, 18, 16);
    }
    c.fillStyle = '#7f8c8d'; c.fillRect(0, GY, VW, VH - GY);
    c.fillStyle = '#95a5a6'; c.fillRect(0, GY, VW, 8);
    const e2 = 80, j0 = Math.floor(camx / e2) - 1, j1 = j0 + Math.ceil(VW / e2) + 2;
    for (let j = j0; j <= j1; j++) { c.fillStyle = '#ecf0f1'; c.fillRect(j * e2 - camx + 20, GY + 40, 40, 6); }
  }
  function drawCidade(c, t) {
    fundoCidade(c, t);
    c.save();
    c.translate(-camx, 0);
    const fx = ZC - 170;   // a nave à espera, de pé na plataforma
    c.fillStyle = '#636e72'; c.fillRect(fx - 60, GY - 10, 120, 10);
    c.save(); c.translate(fx, GY - 106); c.rotate(-Math.PI / 2);
    desenhaNave(c, t, { x: 0, y: 0, bate: 0, vy: 0, disparo: 0 });
    c.restore();
    coisas.forEach(function (o) { desenhaCoisa(c, o, t); });
    for (let i = pipocas.length - 1; i >= 0; i--) desenhaPipoca(c, pipocas[i], t, p.dir, false);
    desenhaInventor(c, t, false);
    raios.forEach(function (b) { desenhaRaioAmarelo(c, b); });
    desenhaParts(c);
    c.restore();
  }

  /* ---------- fundos ---------- */
  function fundoEspaco(c, t) {
    const g = c.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#05051a'); g.addColorStop(1, '#1b1b3a');
    c.fillStyle = g; c.fillRect(0, 0, VW, VH);
    const mov = fase === 'nave' ? viagem : 0;
    for (let i = 0; i < 120; i++) {
      const vel = 0.2 + semente(i, 7) * 0.6;
      const sx = (((semente(i, 1) * VW * 3 - mov * vel) % VW) + VW) % VW;
      c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
      circ(c, sx, semente(i, 2) * VH, 0.8 + semente(i, 3) * 1.6, '#fff');
    }
    c.globalAlpha = 1;
    // a Terra a ficar para trás
    const tx = VW * 0.08 - viagem * 0.05, ty = VH * 0.85;
    if (tx > -120) { circ(c, tx, ty, 70, '#2e86de'); circ(c, tx - 20, ty - 18, 24, '#27ae60'); circ(c, tx + 24, ty + 16, 18, '#27ae60'); }
  }
  function fundoCasa(c, t, comLua) {
    const g = c.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, '#0b1446'); g.addColorStop(1, '#2c3e7a');
    c.fillStyle = g; c.fillRect(0, 0, VW, GY);
    for (let i = 0; i < 70; i++) {
      c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
      circ(c, semente(i, 1) * VW, semente(i, 2) * GY * 0.8, 0.8 + semente(i, 3) * 1.4, '#fff');
    }
    c.globalAlpha = 1;
    if (comLua) { const R = Math.min(70, GY * 0.16); desenhaLua(c, VW * 0.8, Math.max(R + 20 + (sa.t + 70) / k, GY * 0.3), R, t, true, false); }   // abaixo do 🏠 e do 🔊
    // a casa do Inventor
    const hx = VW * 0.02, hw = Math.min(200, VW * 0.3), hh = Math.min(170, GY * 0.55);
    c.fillStyle = '#4b4b5e'; c.fillRect(hx, GY - hh, hw, hh);
    c.fillStyle = '#2d2d3a'; c.beginPath(); c.moveTo(hx - 14, GY - hh); c.lineTo(hx + hw / 2, GY - hh - 60); c.lineTo(hx + hw + 14, GY - hh); c.closePath(); c.fill();
    c.fillStyle = '#ffe28a'; circ(c, hx + hw * 0.3, GY - hh * 0.65, 16, '#ffe28a'); c.fillRect(hx + hw * 0.62, GY - hh * 0.75, 30, 26);
    c.fillStyle = '#1e272e'; rr(c, hx + hw * 0.45, GY - 64, 34, 64, 6); c.fill();
    emo(c, '⚡', hx + hw * 0.45 + 17, GY - 40, 18);
    // relva
    c.fillStyle = '#2e7d32'; c.fillRect(0, GY, VW, VH - GY);
    c.fillStyle = '#1b5e20'; c.fillRect(0, GY, VW, 6);
    for (let i = 0; i < 30; i++) { const fx = semente(i, 6) * VW; emo(c, i % 3 ? '🌼' : '🌷', fx, GY + 20 + semente(i, 7) * (VH - GY - 40), 12); }
  }
  function fundoEsconderijo(c, t) {
    const g = c.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, '#2d1b4e'); g.addColorStop(1, '#7a3b8f');
    c.fillStyle = g; c.fillRect(0, 0, VW, GY);
    // bolhas a flutuar ao fundo
    for (let i = 0; i < 26; i++) {
      const sx = (((semente(i, 1) * VW * 2 - camx * 0.2) % VW) + VW) % VW;
      const sy = GY - ((t * (14 + semente(i, 2) * 20) + semente(i, 3) * GY) % GY);
      c.globalAlpha = 0.25; c.strokeStyle = '#fdcfe8'; c.lineWidth = 1.5; c.beginPath(); c.arc(sx, sy, 6 + semente(i, 4) * 10, 0, TAU); c.stroke();
    }
    c.globalAlpha = 1;
    // estalactites e canos de sabão (parallax)
    const par = 0.5, esp = 180;
    const i0 = Math.floor((camx * par) / esp) - 1, i1 = i0 + Math.ceil(VW / esp) + 3;
    for (let i = i0; i <= i1; i++) {
      const sx = i * esp - camx * par, s = semente(i, 1);
      c.fillStyle = '#4a2b6b';
      c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + 30, 40 + s * 60); c.lineTo(sx + 60, 0); c.closePath(); c.fill();
      c.fillStyle = '#5d3a7f'; c.fillRect(sx + 100, GY - 150 - s * 60, 22, 150 + s * 60);
      circ(c, sx + 111, GY - 150 - s * 60, 18, '#fd79a8');
      c.globalAlpha = 0.5; circ(c, sx + 111 + Math.sin(t + i) * 6, GY - 180 - s * 60 - ((t * 30 + i * 20) % 70), 7, '#ffffff'); c.globalAlpha = 1;
    }
    // chão de azulejos cor-de-rosa
    c.fillStyle = '#e77f9f'; c.fillRect(0, GY, VW, VH - GY);
    c.fillStyle = '#c45c7e'; c.fillRect(0, GY, VW, 6);
    const e2 = 60, j0 = Math.floor(camx / e2) - 1, j1 = j0 + Math.ceil(VW / e2) + 2;
    for (let j = j0; j <= j1; j++) { if (j % 2) { c.fillStyle = '#f8a5c2'; c.fillRect(j * e2 - camx, GY + 6, e2, 24); } }
    // a parede do fim
    const fx = ZW - camx;
    if (fx < VW + 40) { c.fillStyle = '#4a2b6b'; c.fillRect(fx, 0, 60, VH); }
    if (camx < 40) { c.fillStyle = '#4a2b6b'; c.fillRect(-camx - 60, 0, 60, VH); }
  }

  /* ---------- botões, letreiros e balões ---------- */
  function poeBotoes() {
    const W = G.W, H = G.H;
    const R = clamp(Math.min(W, H) * 0.085, 30, 46);
    const yb = H - sa.b - 16 - R;
    botoes = [];
    if (fade) return;
    if (fase === 'nave') {
      botoes = [
        { nome: 'cima', x: sa.l + 16 + R, y: yb - R * 2.3, r: R, txt: '▲' },
        { nome: 'baixo', x: sa.l + 16 + R, y: yb, r: R, txt: '▼' },
        { nome: 'fogo', x: W - sa.r - 16 - R * 1.2, y: H - sa.b - 16 - R * 1.2, r: R * 1.2, txt: '🔫' }
      ];
    } else if (fase === 'resgate' || fase === 'cidade') {
      botoes = [
        { nome: 'esq', x: sa.l + 16 + R, y: yb, r: R, txt: '◀' },
        { nome: 'dir', x: sa.l + 16 + R * 3.3, y: yb, r: R, txt: '▶' },
        { nome: 'fogo', x: W - sa.r - 16 - R * 1.2, y: H - sa.b - 16 - R * 1.2, r: R * 1.2, txt: '🔫' },
        { nome: 'salto', x: W - sa.r - 16 - R * 3.6, y: yb, r: R, txt: '⬆' },
        { nome: 'mira', x: W - sa.r - 16 - R * 1.2, y: H - sa.b - 16 - R * 3.5, r: R * 0.85, txt: ['➡', '↗', '⬆'][p.mira] },
        { nome: 'arma', x: W - sa.r - 16 - R * 3.6, y: H - sa.b - 16 - R * 3.5, r: R * 0.85, txt: '🔄' }
      ];
    } else if (fase === 'lab' || fase === 'rapto' || fase === 'lua') {
      botoes = [{ nome: 'saltar', x: W - sa.r - 16 - R * 0.9, y: H - sa.b - 16 - R * 0.9, r: R * 0.9, txt: '⏩' }];
    } else if (fase === 'festa' && ft > 2) {
      botoes = [{ nome: 'outra', x: W / 2, y: H - sa.b - 16 - R * 1.1, r: R * 1.1, txt: '🔁' }];
    }
  }
  function desenhaBotoes(c) {
    botoes.forEach(function (b) {
      const on = held[b.nome];
      c.globalAlpha = on ? 0.85 : 0.6;
      const andar = fase === 'resgate' || fase === 'cidade';
      const cor = b.nome === 'fogo' ? (p.arma === 2 && andar ? '#ff9f43' : (fase === 'nave' || (andar && p.arma === 3)) ? '#7df9ff' : '#ffd23f') : b.nome === 'mira' ? '#a29bfe' : b.nome === 'arma' ? '#7bed9f' : b.nome === 'outra' ? '#ffd23f' : '#ffffff';
      circ(c, b.x, b.y, b.r, cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke();
      c.fillStyle = '#2d3436';
      if (b.nome === 'fogo') {
        if (andar && p.arma === 1) { emo(c, '🔫', b.x - b.r * 0.22, b.y - b.r * 0.2, b.r * 0.7); emo(c, '🔫', b.x + b.r * 0.15, b.y + b.r * 0.25, b.r * 0.7); }
        else emo(c, andar ? ARMAS[p.arma] : '🔫', b.x, b.y, b.r * 0.95);
      } else if (b.nome === 'arma') emo(c, ARMAS[(p.arma + 1) % ARMAS.length].slice(0, 2), b.x, b.y, b.r * 0.8);
      else if (b.nome === 'outra' || b.nome === 'saltar') emo(c, b.txt, b.x, b.y, b.r * 0.9);
      else { c.font = 'bold ' + Math.round(b.r * 0.9) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.txt, b.x, b.y + 2); }
      c.font = 'bold ' + Math.round(b.r * 0.34) + 'px sans-serif'; c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (b.nome === 'mira') c.fillText('mira', b.x, b.y - b.r - 8);
      if (b.nome === 'arma') c.fillText('trocar', b.x, b.y - b.r - 8);
      if (b.nome === 'outra') c.fillText('outra vez', b.x, b.y - b.r - 9);
      if (b.nome === 'fogo' && (fase === 'nave' || (andar && p.arma === 3))) c.fillText('encolhe', b.x, b.y - b.r - 8);
    });
  }
  function barra(c, x, y, w, q, cor1, cor2, txt) {
    c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, x - 4, y - 4, w + 8, 22, 8); c.fill();
    c.fillStyle = cor1; rr(c, x, y, Math.max(0, w * q), 14, 6); c.fill();
    if (cor2) { c.fillStyle = cor2; rr(c, x + w * q, y, w * (1 - q), 14, 6); c.fill(); }
    c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, x + w / 2, y + 7);
  }
  const TITULOS = { lab: '🧪 1 · O PROFESSOR', cidade: '🏙️ 2 · A CIDADE', nave: '🚀 3 · A NAVE', rapto: '🛁 4 · O BARÃO BOLHA', resgate: '🫧 5 · O RESGATE', lua: '🌙 6 · A LUA', festa: '🎉 7 · A FESTA' };
  function desenhaHud(c) {
    const x = sa.l + 12, y = sa.t + 12, W = G.W;
    const larg = Math.min(250, W - x - 140);
    c.fillStyle = 'rgba(0,0,0,0.42)'; rr(c, x, y, larg, 58, 12); c.fill();
    c.fillStyle = '#ffe14d'; c.font = 'bold 16px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(TITULOS[fase], x + 10, y + 8);
    c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif';
    let linha = '';
    if (fase === 'lab') linha = 'A pistola que encolhe!';
    else if (fase === 'cidade') linha = '🔵 Encolhidas: ' + coisas.filter(function (o) { return o.feito; }).length + '/' + coisas.length;
    else if (fase === 'nave') linha = sub === 'viagem' ? 'A caminho da lua...' : sub === 'encolher' ? 'Encolhe a lua com o raio!' : 'A lua está no frasco!';
    else if (fase === 'resgate') linha = '🤖 Bolhobôs amigos: ' + bots.filter(function (b) { return b.amigo; }).length + '/' + bots.length;
    else if (fase === 'rapto') linha = 'Levaram as meninas!';
    else if (fase === 'lua') linha = 'A lua volta para o céu';
    else linha = '🏆 Vitórias: ' + vitorias;
    c.fillText(linha, x + 10, y + 34);
    const bw = Math.min(260, W * 0.5), bx = (W - bw) / 2, by = y + 70;
    if (fase === 'nave' && sub === 'viagem') barra(c, bx, by, bw, viagem / DISTANCIA, '#7df9ff', null, '🌍 → 🌙');
    if (fase === 'nave' && sub === 'encolher' && lua) barra(c, bx, by, bw, (lua.esc - 0.12) / 0.88, '#f7f1c6', '#7df9ff', 'LUA GRANDE → PEQUENINA');
    if (fase === 'resgate' && chefe === 'luta') barra(c, bx, by, bw, BAR.hp / BAR.hpMax, '#6c3483', '#ffd23f', 'BANHEIRA DO BARÃO');
  }
  function desenhaFalas(c) {
    falas.forEach(function (f) {
      const o = f.o;
      const x = o.x - camx, y = (o.y != null ? o.y : GY) - f.alt;
      c.font = 'bold 14px sans-serif';
      const w = c.measureText(f.txt).width + 18;
      const xx = clamp(x, w / 2 + 4, VW - w / 2 - 4), yy = Math.max(34, y);
      c.globalAlpha = Math.min(1, f.t * 3);
      c.fillStyle = '#fff'; rr(c, xx - w / 2, yy - 26, w, 26, 10); c.fill();
      c.beginPath(); c.moveTo(clamp(x, xx - w / 2 + 10, xx + w / 2 - 10) - 6, yy); c.lineTo(clamp(x, xx - w / 2 + 10, xx + w / 2 - 10) + 6, yy); c.lineTo(clamp(x, xx - w / 2 + 10, xx + w / 2 - 10), yy + 8); c.fill();
      c.fillStyle = '#2d3436'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.txt, xx, yy - 13);
      c.globalAlpha = 1;
    });
  }
  function desenhaParts(c) {
    parts.forEach(function (q) {
      c.globalAlpha = clamp(q.vida * 2, 0, 1);
      if (q.tipo === 'papel') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = q.cor; c.fillRect(-5, -3, 10, 6); c.restore(); }
      else circ(c, q.x, q.y, q.tipo === 'fogo' ? 2.6 : 3, q.cor);
    });
    c.globalAlpha = 1;
  }
  function desenhaRaioAmarelo(c, b) {
    if (b.tipo === 'encolhe') {
      const d = Math.sign(b.vx) || 1;
      c.strokeStyle = '#7df9ff'; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.9 - i * 0.25; c.beginPath(); c.ellipse(b.x - d * i * 12, b.y, 4, 8 - i * 1.5, 0, 0, TAU); c.stroke(); }
      c.globalAlpha = 1; circ(c, b.x, b.y, 3.5, '#ffffff');
      return;
    }
    c.strokeStyle = '#fff59d'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025); c.stroke();
    circ(c, b.x, b.y, 5, '#ffd23f');
  }

  /* ---------- desenhar cada parte ---------- */
  function drawNave(c, t) {
    fundoEspaco(c, t);
    if (lua && !lua.no) {
      const R = lua.R0 * lua.esc;
      desenhaLua(c, lua.x, lua.y, R, t, true, sub === 'apanha');
      if (lua.hit > 0) { c.globalAlpha = 0.5; circ(c, lua.x, lua.y, R, '#7df9ff'); c.globalAlpha = 1; }
    }
    rochas.forEach(function (r) {
      c.save(); c.translate(r.x, r.y); c.rotate(r.gira);
      circ(c, 0, 0, r.r, '#7f8c8d');
      circ(c, -r.r * 0.3, -r.r * 0.3, r.r * 0.25, '#95a5a6'); circ(c, r.r * 0.35, r.r * 0.2, r.r * 0.18, '#6c7a7d');
      c.strokeStyle = '#2d3436'; c.lineWidth = 2;   // olhos a dormir
      c.beginPath(); c.arc(-r.r * 0.3, 0, r.r * 0.12, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
      c.beginPath(); c.arc(r.r * 0.3, 0, r.r * 0.12, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
      c.restore();
    });
    brilhos.forEach(function (b) { emo(c, '⭐', b.x, b.y + Math.sin(b.fase) * 4, 26); });
    tiros.forEach(function (b) {
      c.strokeStyle = '#7df9ff'; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.9 - i * 0.25; c.beginPath(); c.ellipse(b.x - i * 14, b.y, 4, 8 - i * 1.5, 0, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
      circ(c, b.x + 4, b.y, 4, '#ffffff');
    });
    desenhaNave(c, t);
    desenhaParts(c);
  }
  function drawRapto(c, t) {
    fundoCasa(c, t, false);
    // a mesa com o frasco da lua
    const tx = VW * 0.42;
    c.fillStyle = '#8d6e63'; c.fillRect(tx - 30, GY - 24, 60, 6); c.fillRect(tx - 24, GY - 18, 6, 18); c.fillRect(tx + 18, GY - 18, 6, 18);
    if (jarra.x > -900) {
      c.globalAlpha = 0.45; rr(c, jarra.x - 14, jarra.y - 20, 28, 38, 6); c.fillStyle = '#d6f4ff'; c.fill(); c.globalAlpha = 1;
      c.fillStyle = '#b2bec3'; c.fillRect(jarra.x - 15, jarra.y - 24, 30, 6);
      desenhaLua(c, jarra.x, jarra.y, 8, t, true, false);
    }
    pipocas.forEach(function (s) { desenhaPipoca(c, s, t, 1, false); });
    desenhaInventor(c, t, false);
    if (jaula.pendura) {   // a jaula pendurada na banheira
      c.strokeStyle = '#636e72'; c.lineWidth = 3; c.beginPath(); c.moveTo(BAR.x, BAR.y + 40); c.lineTo(jaula.x, jaula.y - 120); c.stroke();
    } else if (jaula.desce) {
      c.strokeStyle = '#636e72'; c.lineWidth = 3; c.beginPath(); c.moveTo(BAR.x, BAR.y + 40); c.lineTo(jaula.x, jaula.y - 120); c.stroke();
    }
    desenhaMeninas(c, MEN, t);
    if (jaula.desce || jaula.pendura) desenhaJaula(c, jaula.x, jaula.y, t, 0);
    desenhaBanheira(c, BAR.x, BAR.y, t, { voa: true, raio: BAR.raio, lua: BAR.lua });
    desenhaParts(c);
  }
  function drawResgate(c, t) {
    fundoEsconderijo(c, t);
    c.save();
    c.translate(-camx, 0);
    desenhaJaula(c, jaula.x, GY, t, jaula.aberta);
    desenhaMeninas(c, MEN, t);
    // a jaula à frente das meninas (só as grades da frente)
    if (jaula.aberta < 1) { c.globalAlpha = 0.55; desenhaJaula(c, jaula.x, GY, t, jaula.aberta); c.globalAlpha = 1; }
    coisas.forEach(function (o) { if (o.x > camx - 200 && o.x < camx + VW + 200) desenhaCoisa(c, o, t); });
    bots.forEach(function (b) { if (b.x > camx - 80 && b.x < camx + VW + 80) desenhaBolhobo(c, b, t); });
    if (chefe !== 'longe') {
      if (BAR.voa) desenhaBanheira(c, BAR.x, BAR.y, t, { voa: !BAR.para, para: BAR.para, raio: BAR.raio, lua: BAR.lua, hit: BAR.hit > 0 });
      else desenhaBanheira(c, BAR.x, BAR.y, t, { raio: BAR.raio, lua: BAR.lua, tonto: true });
    }
    for (let i = pipocas.length - 1; i >= 0; i--) desenhaPipoca(c, pipocas[i], t, p.dir, chefe === 'livres');
    desenhaInventor(c, t, false);
    raios.forEach(function (b) { desenhaRaioAmarelo(c, b); });
    ajudas.forEach(function (b) { c.globalAlpha = 0.8; circ(c, b.x, b.y, 8, '#ffe14d'); c.globalAlpha = 1; circ(c, b.x - 3, b.y - 3, 2.5, '#fff'); });
    bolhas.forEach(function (q) { desenhaBolha(c, q, t); });
    if (chave) emo(c, '🔑', chave.x, chave.y, 28);
    desenhaParts(c);
    c.restore();
  }
  function drawLua(c, t) {
    fundoEsconderijo(c, t);
    c.save();
    c.translate(-camx, 0);
    desenhaJaula(c, jaula.x, GY, t, 1);
    desenhaMeninas(c, MEN, t);
    desenhaBanheira(c, BAR.x, BAR.y, t, { raio: BAR.raio, lua: BAR.lua, tonto: true, brilha: luaC.brilha > 0 });
    for (let i = pipocas.length - 1; i >= 0; i--) desenhaPipoca(c, pipocas[i], t, 1, true);
    desenhaInventor(c, t, false);
    if (luaC.solta) desenhaLua(c, luaC.x, luaC.y, luaC.r, t, true, true);
    desenhaParts(c);
    c.restore();
  }
  function drawFesta(c, t) {
    fundoCasa(c, t, true);
    desenhaParts(c);
    bots && bots.filter(function (b) { return b.amigo; }).slice(0, 3).forEach(function (b, i) {
      desenhaBolhobo(c, { x: VW * (0.6 + i * 0.12), y: GY - Math.abs(Math.sin(t * 5 + i)) * 14, dir: -1, amigo: true, hp: 0, fase: 0 }, t);
    });
    desenhaBarao(c, BAR.x, GY, t, { amigo: BAR.amigo, candeeiro: BAR.candeeiro, salta: BAR.salta > 0 });
    desenhaProf(c, PROF, t);
    desenhaMeninas(c, MEN, t);
    pipocas.forEach(function (s) { desenhaPipoca(c, s, t, 1, true); });
    desenhaInventor(c, t, true);
    // o letreiro da vitória
    if (ganhou) {
      // em cima ao meio (entre o quadro e o 🏠); ao alto vai para baixo do quadro
      const w = Math.min(VW * 0.8, 300), x = VW / 2 - w / 2, y = (sa.t + (G.W < 600 ? 84 : 10)) / k;
      const pulsa = 1 + 0.04 * Math.sin(t * 4);
      c.save(); c.translate(VW / 2, y + 30); c.scale(pulsa, pulsa); c.translate(-VW / 2, -(y + 30));
      c.fillStyle = 'rgba(255,255,255,0.92)'; rr(c, x, y, w, 60, 18); c.fill();
      c.strokeStyle = '#ffd23f'; c.lineWidth = 4; rr(c, x, y, w, 60, 18); c.stroke();
      c.fillStyle = '#e17055'; c.font = 'bold ' + Math.round(Math.min(32, w / 10)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('🏆 GANHÁMOS! 🏆', VW / 2, y + 31);
      c.restore();
    }
  }

  S.draw = function (c) {
    if (!p) return;
    if (G.real) G.real.segue(camx * k, 0);      // as texturas do chão andam com o mundo
    const t = tempo;
    poeBotoes();
    c.save();
    c.scale(k, k);
    if (fase === 'lab') drawLab(c, t);
    else if (fase === 'cidade') drawCidade(c, t);
    else if (fase === 'nave') drawNave(c, t);
    else if (fase === 'rapto') drawRapto(c, t);
    else if (fase === 'resgate') drawResgate(c, t);
    else if (fase === 'lua') drawLua(c, t);
    else drawFesta(c, t);
    desenhaFalas(c);
    c.restore();
    desenhaHud(c);
    desenhaBotoes(c);
    if (fade) {
      c.globalAlpha = fade.t < 0.6 ? fade.t / 0.6 : Math.max(0, 1 - (fade.t - 0.6) / 0.6);
      c.fillStyle = '#0b1446'; c.fillRect(0, 0, G.W, G.H);
      c.globalAlpha = 1;
    }
  };

  /* ---------- para os testes ---------- */
  S.api = {
    estado: function () {
      return { fase: fase, ft: ft, sub: sub, viagem: viagem, lua: lua ? { esc: lua.esc, no: !!lua.no } : null, chefe: chefe,
        bots: bots ? bots.filter(function (b) { return b.amigo; }).length : 0, barao: BAR ? BAR.hp : 0, presas: MEN ? MEN.presas : null,
        ganhou: !!ganhou, vitorias: vitorias, arma: p.arma, p: { x: p.x, y: p.y, esc: p.esc, preso: p.preso },
        k: k, GY: GY, VW: VW, VH: VH, sa: sa, botoes: botoes.map(function (b) { return { n: b.nome, x: Math.round(b.x), y: Math.round(b.y), r: Math.round(b.r) }; }) };
    },
    fase: function (f) { fade = null; iniciaFase(f); },
    chegaLua: function () { viagem = DISTANCIA; },
    coisas: function () { return coisas.map(function (o) { return o.tipo + ':' + o.esc.toFixed(2); }); },
    encolheTudo: function () { coisas.forEach(function (o) { o.esc = 0.2; o.feito = true; }); },
    encolhe: function () { if (lua) lua.esc = 0.13; },
    amigos: function () { bots.forEach(function (b) { if (!b.amigo) { b.acorda = true; acertaBot(b, 9, 1); } }); },
    vai: function (x) { p.x = x; },
    baraoQuase: function () { BAR.hp = 1; },
    acertaBarao: function () { acertaBarao(1); },
    carrega: function (n) { if (n === 'fogo' && fase === 'resgate') dispara(); else { just[n] = true; held[n] = true; } },
    larga: function (n) { held[n] = false; },
    toca: function (x, y) { toqueDown(99, { x: x, y: y }); toqueUp(99); }
  };

  G.scenes[NOME] = S;
})();
