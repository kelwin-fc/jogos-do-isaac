/* Cena — O ZUMBIDO AMARELO, pedido do Isaac (2026-12-12).

   "Eu quero fazer um jogo novo de lutas dos Transformers. Eu sou o Bumblebee, que é o carro de
   corrida, e podemos nos transformar em roupa e em nave. [...] O do Bumblebee é uma luta. Mas tem
   que ser difícil."

   Os robôs dos filmes têm dono (não podem entrar cá, como o Batman que passou a Morcego Negro).
   Por isso o nosso robô é NOSSO: o ZUMBIDO AMARELO, um robô amarelo com riscas pretas, como uma
   abelha, com antenas de bolinha. Tudo desenhado por nós.

   Como ficou (visto de lado, uma luta a sério e DIFÍCIL):
   - 👊 SOCO (três seguidos = soco forte), 🦶 PONTAPÉ (parte a guarda dos robôs de escudo e, no ar,
     apanha os voadores), 🛡️ DEFENDER (segurar: o golpe faz TÓIN e o mau fica tonto), ⬆ SALTAR e
     ⭐ SUPER-GOLPE (o RAIO ZUMBIDO, quando a barra das estrelas enche a bater).
   - 🔄 TRANSFORMAR (o botão mostra a forma seguinte):
       🏎️ CARRO DE CORRIDA amarelo com riscas de abelha: muito rápido, dá ENCONTRÕES, 💨 turbo.
          É baixinho, por isso os punhos-foguete do Ferrugão passam-lhe por cima.
       🧒 FATO DE ROBÔ: o robô abre-se e o menino veste-o (a "roupa" do Isaac). Lento mas forte,
          leva metade das pancadas, 👊 socão e 💥 bater no chão (atordoa os que estão perto).
       🛸 NAVE abelha: voa para cima e para baixo e dispara 💡 LUZ que só atordoa. Gasta bateria;
          quando acaba volta a robô.
   - Os robôs maus NUNCA se destroem: quando ficam sem energia DESMONTAM-SE em peças e voltam a
     MONTAR-SE como amigos (azuis, a sorrir). Os amigos ficam na bancada a torcer e, quando a nossa
     energia está fraca, atiram-nos uma 🔋.
   - Se o Zumbido fica sem energia, vai à OFICINA 🔧 e volta arranjado. Nunca há derrota.
   - 5 ARENAS cada vez mais difíceis (a garagem, a cidade, o deserto, a fábrica e a Lua) e no fim
     o FERRUGÃO, o robô mau gigante. A arena a que se chegou fica guardada.
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const DIF = {
    GRAV: 1800, SALTO: 680, ENERGIA: 100,
    V_ROBO: 270, V_CARRO: 540, V_FATO: 175, V_NAVE: 330,
    SOCO_ALC: 108, PONT_ALC: 140, FATO_ALC: 128, CHAO_ALC: 280, CHAO_CD: 3.5,
    TURBO_T: 0.45, TURBO_CD: 2.4, LUZ_CD: 0.26, LUZ_V: 820, TONTO_LUZ: 1.4,
    BAT_GASTA: 11, BAT_ENCHE: 16, TRANS_CD: 0.7, INV: 0.55, SUPER_POR_DANO: 7,
    PILHA_CD: 9, PILHA: 22
  };
  const TIPOS = {
    basico: { hp: 6, alt: 150, larg: 46, v: 150, alc: 95, wind: 1, dano: 1, cor: '#5e548e', nome: 'ROBÔ MAU' },
    rapido: { hp: 5, alt: 128, larg: 40, v: 230, alc: 88, wind: 0.75, dano: 0.8, cor: '#9d0208', nome: 'ROBÔ RÁPIDO' },
    escudo: { hp: 8, alt: 155, larg: 52, v: 120, alc: 98, wind: 1.1, dano: 1.1, cor: '#495057', nome: 'ROBÔ ESCUDO' },
    voador: { hp: 4, alt: 80, larg: 46, v: 170, alc: 0, wind: 1, dano: 0.9, cor: '#3a0ca3', nome: 'ROBÔ VOADOR' },
    chefe: { hp: 75, alt: 300, larg: 100, v: 95, alc: 215, wind: 1.35, dano: 1.4, cor: '#a0522d', nome: 'O FERRUGÃO' }
  };
  const ARENAS = [
    { nome: 'A GARAGEM', fundo: 'garagem', ondas: [['basico'], ['basico', 'basico']], maxAtk: 1, cd: [1.6, 2.5], wind: 0.58, dano: 8, bloq: 0, lados: 'd' },
    { nome: 'A CIDADE', fundo: 'cidade', ondas: [['basico', 'rapido'], ['rapido', 'basico', 'basico']], maxAtk: 2, cd: [1.35, 2.2], wind: 0.5, dano: 9, bloq: 0.1, lados: 'de' },
    { nome: 'O DESERTO', fundo: 'deserto', ondas: [['voador', 'basico'], ['rapido', 'voador', 'escudo']], maxAtk: 2, cd: [1.15, 1.95], wind: 0.46, dano: 10, bloq: 0.15, lados: 'de' },
    { nome: 'A FÁBRICA', fundo: 'fabrica', ondas: [['escudo', 'escudo', 'rapido'], ['voador', 'rapido', 'basico', 'escudo']], maxAtk: 3, cd: [1.0, 1.75], wind: 0.42, dano: 11, bloq: 0.22, lados: 'de' },
    { nome: 'A LUA', fundo: 'lua', ondas: [['rapido', 'escudo', 'voador'], ['chefe']], maxAtk: 2, cd: [0.95, 1.6], wind: 0.4, dano: 12, bloq: 0.25, lados: 'de' }
  ];
  const FORMAS = ['robo', 'carro', 'fato', 'nave'];
  const FORMA_IC = { robo: '🤖', carro: '🏎️', fato: '🧒', nave: '🛸' };
  const FORMA_NOME = { robo: 'ROBÔ', carro: 'CARRO DE CORRIDA', fato: 'FATO DE ROBÔ', nave: 'NAVE' };
  const L = 1700;                     // o comprimento de cada arena
  const AMARELO = '#ffd60a', AMARELO2 = '#f4a700', PRETO = '#1b1b1e';

  let tempo, falaT, stats, sa, arena, onda, ondaT, P, maus, amigos, tiros, parts, textos, raio;
  let camx, k, chaoY, ganhaT, festa, oficinaT, pilhaCd, dicas;
  let botoes, joy, held, just, toques, joyCima;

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
  function texto(t, x, h, cor, grande) { textos.push({ t: t, x: x, h: h, age: 0, life: 1.1, cor: cor || '#ffffff', g: grande ? 1.5 : 1 }); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function caixa(c, x, y, w, h, r, cor, borda) {
    rr(c, x, y, w, h, r); c.fillStyle = cor; c.fill();
    if (borda !== false) { c.strokeStyle = borda || PRETO; c.lineWidth = 3; c.stroke(); }
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function aro(c, x, y, r, cor, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = cor; c.lineWidth = lw || 3; c.stroke(); }
  function poeira(x, h, n, cor, forca) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), v = rnd(60, 260) * (forca || 1);
      parts.push({ x: x, h: h, vx: Math.cos(a) * v, vh: Math.abs(Math.sin(a)) * v, t: 0, vida: rnd(0.35, 0.8), r: rnd(3, 7), cor: cor || '#ffd60a', grav: true });
    }
  }
  function A() { return ARENAS[arena]; }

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
  function lerArena() {
    try { return clamp(+(localStorage.getItem('zumbidoArena') || 0) || 0, 0, ARENAS.length - 1); } catch (e) { return 0; }
  }
  function guardaArena(n) { try { localStorage.setItem('zumbidoArena', String(n)); } catch (e) { /* sem guardar */ } }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    tempo = 0; falaT = 0; festa = 0;
    stats = { tempo: 0, socos: 0, pontapes: 0, defesas: 0, transforma: 0, encontroes: 0, luzes: 0, chao: 0, supers: 0, amigos: 0, oficina: 0, pilhas: 0, arenas: 0, estrelas: 0, levou: 0 };
    sa = seguro();
    held = {}; just = {}; toques = {}; joyCima = false;
    joy = { on: false, id: null, cx: 0, cy: 0, dx: 0, dy: 0, R: 70, rx: 0, ry: 0 };
    botoes = [];
    dicas = {};
    comecaArena(lerArena());
    layout();
    ligaToques();
    banner('🐝🤖 O ZUMBIDO AMARELO 🤖🐝', 2600);
    diz('Eu sou o Zumbido Amarelo! Vamos lutar!', true);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function novoP() {
    return {
      x: 220, h: 0, vx: 0, vh: 0, kb: 0, face: 1, forma: 'robo', energia: DIF.ENERGIA, super: 0, bat: 100,
      acao: null, defende: false, inv: 0, flash: 0, transT: 0, transCd: 0, turboT: 0, turboCd: 0, chaoCd: 0, luzCd: 0,
      combo: 0, ultSoco: -9, passo: 0
    };
  }

  function comecaArena(n) {
    arena = n; onda = 0; ondaT = 0.6; ganhaT = 0; oficinaT = 0; pilhaCd = 3; raio = null; festa = 0;
    const velho = P;
    P = novoP();
    if (velho) { P.super = velho.super; }
    maus = []; amigos = []; tiros = []; parts = []; textos = [];
    camx = P.x;
    guardaArena(n);
    banner('ARENA ' + (n + 1) + ': ' + A().nome, 2400);
  }

  function lancaOnda() {
    const lista = A().ondas[onda];
    lista.forEach(function (tipo, i) {
      const T = TIPOS[tipo];
      const ladoE = A().lados.indexOf('e') >= 0 && i % 2 === 1;
      const e = {
        tipo: tipo, T: T, x: ladoE ? -90 : L + 90, h: tipo === 'voador' ? 170 : 0, face: ladoE ? 1 : -1,
        hp: T.hp, estado: 'espera', espera: i * 0.9, alvoX: ladoE ? rnd(120, 360) : rnd(L - 360, L - 120),
        acao: null, cd: rnd(0.6, 1.4), tonto: 0, flash: 0, kb: 0, ramCd: 0, semGuarda: 0, bloqT: 0, passo: rnd(0, TAU),
        pecas: null, t: 0, fase: rnd(0, TAU), furia: false
      };
      maus.push(e);
    });
    if (lista.indexOf('chefe') >= 0) {
      banner('😠 O FERRUGÃO! O robô mau gigante!', 2800);
      diz('Cuidado! É o Ferrugão, o robô gigante!', true);
    }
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
    if (p.x < G.W * 0.55) {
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

  function proximaForma() {
    let i = FORMAS.indexOf(P.forma);
    for (let n = 0; n < 4; n++) {
      i = (i + 1) % FORMAS.length;
      if (FORMAS[i] === 'nave' && P.bat < 25) continue;   // sem bateria não há nave
      return FORMAS[i];
    }
    return 'robo';
  }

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
    if (!festa && oficinaT <= 0) {
      const f = P.forma;
      if (f === 'robo') {
        poe({ nome: 'a', ic: '👊', cor: '#e63946', r: R * 1.1 });
        poe({ nome: 'b', ic: '🦶', cor: '#f77f00' });
        poe({ nome: 'salta', ic: '⬆', cor: '#2a9d8f' });
        poe({ nome: 'def', ic: '🛡️', cor: '#457b9d' });
      } else if (f === 'carro') {
        poe({ nome: 'a', ic: '💨', cor: '#e63946', r: R * 1.1, carga: P.turboCd > 0 ? 1 - P.turboCd / DIF.TURBO_CD : 1, ativo: P.turboT > 0 });
        poe({ nome: 'salta', ic: '⬆', cor: '#2a9d8f' });
      } else if (f === 'fato') {
        poe({ nome: 'a', ic: '👊', cor: '#e63946', r: R * 1.1 });
        poe({ nome: 'b', ic: '💥', cor: '#f77f00', carga: P.chaoCd > 0 ? 1 - P.chaoCd / DIF.CHAO_CD : 1 });
        poe({ nome: 'def', ic: '🛡️', cor: '#457b9d' });
      } else {
        poe({ nome: 'a', ic: '💡', cor: '#e9c46a', r: R * 1.1 });
      }
      poe({ nome: 'trans', ic: FORMA_IC[proximaForma()], cor: '#7b2cbf', mini: '🔄', carga: P.transCd > 0 ? 1 - P.transCd / DIF.TRANS_CD : 1 });
      if (P.super >= 100) poe({ nome: 'super', ic: '⭐', cor: '#ffb703', pisca: true });
    }
    if (festa && festa > 2) {
      out.push({ nome: 'denovo', x: W / 2, y: H - sa.b - 30 - R, r: R * 1.2, ic: '🔁', cor: '#2a9d8f', pisca: true });
    }
    botoes = out;
    joy.R = clamp(Math.min(W, H) * 0.13, 52, 80);
    joy.rx = sa.l + 24 + joy.R; joy.ry = H - sa.b - 24 - joy.R;
    // a câmara: o tamanho dos bonecos e onde fica o chão
    k = clamp(Math.min(W, H) / 600, 0.55, 1.3);
    chaoY = deitado ? H - sa.b - Math.max(40, H * 0.13) : H - sa.b - Math.max(R * 2 + d + 40, H * 0.32);
  }

  function carregou(n) {
    const I = G.input;
    const teclas = { a: 'fire', b: 'horn', trans: 'chama', super: 'desliza', salta: 'jump' };
    return !!just[n] || !!(teclas[n] && I && I.just && I.just[teclas[n]]);
  }
  function segura(n) {
    const I = G.input, h = (I && I.held) || {};
    if (held[n]) return true;
    if (n === 'def') return !!h.campo || !!h.down && P.forma !== 'nave';
    if (n === 'a') return !!h.fire;
    return false;
  }
  function volante() {
    if (joy.on) return { x: joy.dx, y: joy.dy };
    const I = G.input, h = (I && I.held) || {};
    return { x: (h.right ? 1 : 0) - (h.left ? 1 : 0), y: (h.down ? 1 : 0) - (h.up ? 1 : 0) };
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt; stats.tempo += dt;
    if (falaT > 0) falaT -= dt;
    layout();

    if (festa) {
      festa += dt;
      if (Math.random() < dt * 6) poeira(rnd(camx - 300, camx + 300), rnd(150, 380), 10, ['#ffd60a', '#4cc9f0', '#f72585', '#80ed99'][Math.floor(rnd(0, 4))], 1.3);
      if (carregou('denovo')) { festa = 0; comecaArena(0); }
      atualizaAmigos(dt); atualizaParts(dt);
      just = {};
      return;
    }

    if (oficinaT > 0) {
      oficinaT -= dt;
      if (oficinaT <= 0) {
        P.energia = DIF.ENERGIA; P.forma = 'robo'; P.h = 0; P.vh = 0; P.vx = 0; P.acao = null; P.inv = 1.6;
        P.x = clamp(P.x, 120, L - 120);
        banner('🔧 O ZUMBIDO ESTÁ ARRANJADO!', 1800);
        diz('Arranjado! Vamos outra vez!', true);
        sfx('monta');
      }
      atualizaMaus(dt); atualizaAmigos(dt); atualizaTiros(dt); atualizaParts(dt);
      just = {};
      return;
    }

    // as ondas de robôs maus
    if (ondaT > 0) { ondaT -= dt; if (ondaT <= 0) lancaOnda(); }
    else if (!ganhaT && maus.length && maus.every(function (e) { return e.estado === 'amigo'; })) {
      if (onda < A().ondas.length - 1) {
        onda++; ondaT = 1.6; maus = [];
        banner('🤖 Vêm aí mais robôs maus!', 1600);
      } else {
        ganhaArena();
      }
    }
    if (ganhaT > 0) {
      ganhaT -= dt;
      if (Math.random() < dt * 4) poeira(rnd(camx - 250, camx + 250), rnd(180, 320), 8, ['#ffd60a', '#4cc9f0', '#80ed99'][Math.floor(rnd(0, 3))], 1.1);
      if (ganhaT <= 0) {
        if (arena < ARENAS.length - 1) comecaArena(arena + 1);
      }
    }

    atualizaJogador(dt);
    atualizaMaus(dt);
    atualizaAmigos(dt);
    atualizaTiros(dt);
    atualizaParts(dt);
    if (raio) { raio.t += dt; if (raio.t > raio.vida) raio = null; }

    // a câmara segue o Zumbido
    const meio = G.W / 2 / k;
    const alvo = L <= meio * 2 ? L / 2 : clamp(P.x + P.face * 60, meio, L - meio);
    camx += (alvo - camx) * Math.min(1, dt * 5);
    just = {};
  };

  function ganhaArena() {
    stats.arenas++;
    if (arena === ARENAS.length - 1) {
      festa = 0.01;
      estrelas(10);
      sfx('tada');
      banner('🏆 GANHÁMOS! O FERRUGÃO É NOSSO AMIGO! 🏆', 4200);
      diz('Ganhámos! Todos os robôs são nossos amigos!', true);
      guardaArena(0);
    } else {
      ganhaT = 3.4;
      estrelas(3);
      sfx('tada');
      banner('⭐ ARENA GANHA! ⭐', 2200);
      diz('Boa! Arena ganha!', true);
      guardaArena(arena + 1);
    }
  }

  /* ---------- o Zumbido ---------- */
  function noChao() { return P.h <= 0.5; }
  function corpo() {   // a altura do corpo do Zumbido (para os golpes acertarem)
    const f = P.forma;
    return f === 'carro' ? 58 : f === 'fato' ? 170 : f === 'nave' ? 60 : 150;
  }
  function transforma(nova) {
    if (nova === P.forma) return;
    P.forma = nova; P.transT = 0.5; P.transCd = DIF.TRANS_CD; P.acao = null; P.defende = false;
    stats.transforma++;
    sfx('suit');
    poeira(P.x, P.h + 70, 16, AMARELO, 0.9);
    if (nova === 'nave') { P.vh = 0; if (P.h < 70) P.h = 70; diz('Nave! A voar!'); }
    else if (nova === 'carro') diz('Carro de corrida!');
    else if (nova === 'fato') diz('Fato de robô! Agora sou o menino lá dentro!');
    else diz('Robô outra vez!');
  }

  function atualizaJogador(dt) {
    const v = volante();
    P.inv = Math.max(0, P.inv - dt); P.flash = Math.max(0, P.flash - dt);
    P.transT = Math.max(0, P.transT - dt); P.transCd = Math.max(0, P.transCd - dt);
    P.turboCd = Math.max(0, P.turboCd - dt); P.chaoCd = Math.max(0, P.chaoCd - dt); P.luzCd = Math.max(0, P.luzCd - dt);
    if (P.forma !== 'nave') P.bat = Math.min(100, P.bat + DIF.BAT_ENCHE * dt);

    if (carregou('trans') && P.transCd <= 0) transforma(proximaForma());
    if (carregou('super') && P.super >= 100) superGolpe();

    const f = P.forma;
    // o joystick para cima também salta (uma vez por empurrão)
    const cima = v.y < -0.65;
    const saltou = carregou('salta') || (cima && !joyCima && joy.on);
    joyCima = cima;

    let alvoVx = 0;
    if (f === 'robo' || f === 'fato') {
      P.defende = segura('def') && noChao() && !P.acao;
      if (P.defende && !P.defendia) sfx('escudo');
      P.defendia = P.defende;
      const V = f === 'robo' ? DIF.V_ROBO : DIF.V_FATO;
      const lento = P.acao ? 0.25 : 1;
      if (!P.defende) alvoVx = (Math.abs(v.x) > 0.2 ? v.x : 0) * V * lento;
      if (Math.abs(v.x) > 0.25 && !P.acao) P.face = v.x > 0 ? 1 : -1;
      if (saltou && noChao() && !P.defende) { P.vh = f === 'robo' ? DIF.SALTO : DIF.SALTO * 0.8; sfx('hop'); }
      if (!P.acao && !P.defende) {
        if (carregou('a')) {
          if (f === 'robo') {
            P.combo = tempo - P.ultSoco < 0.6 ? P.combo + 1 : 1;
            P.ultSoco = tempo;
            const forte = P.combo >= 3;
            if (forte) P.combo = 0;
            P.acao = { tipo: 'soco', t: 0, dur: forte ? 0.36 : 0.26, hit: forte ? 0.14 : 0.09, feito: false, forte: forte, braco: P.combo % 2 };
          } else {
            P.acao = { tipo: 'socao', t: 0, dur: 0.5, hit: 0.28, feito: false };
          }
          stats.socos++;
          sfx('whoosh');
        } else if (carregou('b')) {
          if (f === 'robo') { P.acao = { tipo: 'pontape', t: 0, dur: 0.42, hit: 0.18, feito: false, ar: !noChao() }; stats.pontapes++; sfx('whoosh'); }
          else if (P.chaoCd <= 0) { P.acao = { tipo: 'chao', t: 0, dur: 0.62, hit: 0.36, feito: false }; P.chaoCd = DIF.CHAO_CD; if (noChao()) P.vh = 380; }
        }
      }
    } else if (f === 'carro') {
      P.defende = false;
      if (Math.abs(v.x) > 0.2) { alvoVx = v.x * DIF.V_CARRO; P.face = v.x > 0 ? 1 : -1; }
      if (saltou && noChao()) { P.vh = DIF.SALTO * 0.75; sfx('hop'); }
      if (carregou('a') && P.turboCd <= 0) { P.turboT = DIF.TURBO_T; P.turboCd = DIF.TURBO_CD; sfx('vroom'); }
      if (P.turboT > 0) { P.turboT -= dt; alvoVx = P.face * 980; if (Math.random() < 0.6) parts.push({ x: P.x - P.face * 70, h: 15, vx: -P.face * rnd(80, 200), vh: rnd(10, 60), t: 0, vida: 0.4, r: rnd(5, 9), cor: '#adb5bd' }); }
    } else {   // nave
      P.defende = false;
      alvoVx = (Math.abs(v.x) > 0.15 ? v.x : 0) * DIF.V_NAVE;
      if (Math.abs(v.x) > 0.2) P.face = v.x > 0 ? 1 : -1;
      const alvoVh = (Math.abs(v.y) > 0.15 ? -v.y : 0) * 300;
      P.vh += (alvoVh - P.vh) * Math.min(1, dt * 8);
      P.h = clamp(P.h + P.vh * dt, 40, 320);
      if (segura('a') && P.luzCd <= 0) {
        P.luzCd = DIF.LUZ_CD;
        // a luz procura sozinha o robô mau que está à nossa frente (inclina-se para ele)
        const h0 = P.h + 24;
        let vh = 0, melhor = 9999;
        maus.forEach(function (e) {
          if (!lutavel(e)) return;
          const dx = (e.x - P.x) * P.face;
          if (dx < 30 || dx > 700 || dx > melhor) return;
          melhor = dx;
          vh = clamp((e.h + e.T.alt * 0.5 - h0) / (dx / DIF.LUZ_V), -520, 520);
        });
        tiros.push({ dono: 'nos', tipo: 'luz', x: P.x + P.face * 60, h: h0, vx: P.face * DIF.LUZ_V, vh: vh, vida: 1.1, t: 0 });
        stats.luzes++;
        sfx('pew');
      }
      P.bat -= DIF.BAT_GASTA * dt;
      if (P.bat <= 0) {
        P.bat = 0;
        transforma('robo');
        banner('🔋 A nave ficou sem bateria!', 1600);
      }
    }

    // mexer
    const ac = f === 'carro' ? 4 : 12;
    P.vx += (alvoVx - P.vx) * Math.min(1, dt * ac);
    P.x += (P.vx + P.kb) * dt;
    P.kb *= Math.exp(-dt * 7);
    if (f !== 'nave') {
      P.vh -= DIF.GRAV * dt;
      P.h += P.vh * dt;
      if (P.h <= 0) {
        if (P.vh < -500) poeira(P.x, 0, 6, '#ced4da', 0.6);
        P.h = 0; P.vh = 0;
      }
    }
    if (P.x < 50) { P.x = 50; if (f === 'carro') P.vx = 0; }
    if (P.x > L - 50) { P.x = L - 50; if (f === 'carro') P.vx = 0; }
    if (Math.abs(P.vx) > 20 && noChao()) P.passo += dt * Math.abs(P.vx) * 0.045;
    if (G.audio && G.audio.engineSet) G.audio.engineSet(f === 'carro' ? clamp(Math.abs(P.vx) / 700, 0.15, 1) : 0);

    // os golpes
    if (P.acao) {
      const a = P.acao;
      a.t += dt;
      if (!a.feito && a.t >= a.hit) { a.feito = true; resolveGolpe(a); }
      if (a.t >= a.dur) P.acao = null;
    }
    // os encontrões do carro
    if (f === 'carro' && Math.abs(P.vx) > 220) {
      maus.forEach(function (e) {
        if (!lutavel(e) || e.ramCd > 0 || e.tipo === 'voador') return;
        if (Math.abs(e.x - P.x) < 70 + e.T.larg * 0.5 * esc(e) && P.h < e.T.alt * esc(e) * 0.6) {
          const turbo = P.turboT > 0;
          e.ramCd = 0.5;
          acerta(e, turbo ? 3 : 1.6, (P.vx > 0 ? 1 : -1) * (turbo ? 720 : 480), { quebra: true, tonto: turbo ? 0.8 : 0.4 });
          stats.encontroes++;
          texto(turbo ? 'TURBO!' : 'PUM!', e.x, e.T.alt * esc(e) + 20, '#ffd60a', turbo);
          sfx('smash');
          G.shake = Math.max(G.shake, 0.25);
          if (e.tipo === 'chefe') { P.vx = -P.vx * 0.5; P.kb = -Math.sign(P.vx || 1) * 200; }
        }
      });
    }
  }

  function lutavel(e) { return e.estado === 'mau'; }
  function esc(e) { return e.tipo === 'chefe' ? 1 : 1; }
  function sobrepoe(a0, a1, b0, b1) { return a0 < b1 && b0 < a1; }

  function resolveGolpe(a) {
    let alc, dano, kb, quebra = false, tonto = 0.18, h0 = P.h, h1 = P.h + corpo(), todos = false;
    if (a.tipo === 'soco') { alc = DIF.SOCO_ALC; dano = a.forte ? 2 : 1; kb = a.forte ? 420 : 140; h0 = P.h + 60; tonto = a.forte ? 0.5 : 0.2; }
    else if (a.tipo === 'pontape') { alc = DIF.PONT_ALC; dano = 1.5; kb = 300; quebra = true; tonto = 0.35; if (a.ar) { h0 = P.h - 20; h1 = P.h + 190; dano = 2; } }
    else if (a.tipo === 'socao') { alc = DIF.FATO_ALC; dano = 2.5; kb = 520; quebra = true; tonto = 0.5; h0 = P.h + 40; }
    else if (a.tipo === 'chao') { alc = DIF.CHAO_ALC; dano = 2; kb = 380; quebra = true; tonto = 1.3; todos = true; h0 = -10; h1 = 60; }
    let acertou = false;
    maus.forEach(function (e) {
      if (!lutavel(e)) return;
      const dx = (e.x - P.x) * (todos ? Math.sign(e.x - P.x || 1) : P.face);
      const meia = e.T.larg * 0.5;
      if (dx < -meia * 0.6 || dx > alc + meia) return;
      if (!sobrepoe(h0, h1, e.h, e.h + e.T.alt)) return;
      // os robôs maus também sabem defender
      const deFrente = e.face === -Math.sign(e.x - P.x || 1);
      const guarda = (e.tipo === 'escudo' && e.semGuarda <= 0) || (e.bloqT > 0);
      if (deFrente && !e.acao && e.tonto <= 0 && (guarda || (Math.random() < A().bloq && e.tipo !== 'chefe'))) {
        if (quebra && (e.tipo === 'escudo' || guarda)) {
          e.semGuarda = 2.4; e.bloqT = 0;
          texto('PARTI A GUARDA!', e.x, e.T.alt + 30, '#ffb703');
          sfx('quebra');
        } else {
          e.bloqT = Math.max(e.bloqT, 0.6);
          texto('TÓIN!', e.x, e.T.alt + 20, '#adb5bd');
          sfx('escudo');
          poeira(e.x - Math.sign(e.x - P.x) * meia, e.h + e.T.alt * 0.6, 4, '#e9ecef', 0.5);
          if (!dicas.guarda && e.tipo === 'escudo') { dicas.guarda = 1; diz('Esse tem escudo! Dá-lhe um pontapé!', true); }
          return;
        }
      }
      acerta(e, dano, Math.sign(e.x - P.x || P.face) * kb, { tonto: tonto });
      acertou = true;
    });
    if (a.tipo === 'chao') {
      stats.chao++;
      sfx('smash');
      G.shake = Math.max(G.shake, 0.45);
      poeira(P.x - 60, 0, 12, '#ced4da', 1.3); poeira(P.x + 60, 0, 12, '#ced4da', 1.3);
    } else if (acertou) {
      sfx(a.forte || a.tipo === 'socao' ? 'smash' : 'kick');
      if (a.forte || a.tipo === 'socao') G.shake = Math.max(G.shake, 0.25);
    }
  }

  function acerta(e, dano, kb, o) {
    o = o || {};
    if (e.tipo === 'chefe') { kb *= 0.25; if (o.tonto) o.tonto = Math.min(o.tonto, 0.35); }
    e.hp -= dano;
    e.flash = 0.18;
    e.kb += kb;
    if (o.tonto) e.tonto = Math.max(e.tonto, o.tonto);
    // o golpe dele só fica cortado se ainda estava no começo (é difícil: não dá para só carregar no 👊)
    if (e.acao && e.tipo !== 'chefe' && e.acao.t < e.acao.hit * 0.5) e.acao = null;
    // levou muitos seguidos? põe a guarda e responde logo
    e.seguidos = (tempo - (e.ultLevou || -9) < 1.3 ? (e.seguidos || 0) : 0) + 1;
    e.ultLevou = tempo;
    if (e.seguidos >= 3 && e.tipo !== 'chefe' && e.tipo !== 'voador' && !o.semGuardar) {
      e.seguidos = 0; e.bloqT = 0.9; e.cd = 0.15;
      if (e.tipo === 'rapido') e.kb += Math.sign(e.x - P.x || 1) * 380;   // o rápido foge para trás
    }
    if (o.quebra && e.tipo === 'escudo') e.semGuarda = Math.max(e.semGuarda, 1.6);
    P.super = Math.min(100, P.super + dano * DIF.SUPER_POR_DANO * (e.tipo === 'chefe' ? 0.5 : 1));   // no Ferrugão a ⭐ enche mais devagar
    poeira(e.x, e.h + e.T.alt * 0.6, 6, '#ffd60a', 0.7);
    texto(['POW!', 'BUM!', 'ZÁS!', 'PAM!'][Math.floor(rnd(0, 4))], e.x + rnd(-20, 20), e.h + e.T.alt + 10, '#ffffff');
    if (e.tipo === 'chefe' && !e.furia && e.hp < e.T.hp * 0.5) {
      e.furia = true;
      banner('😤 O Ferrugão ficou zangado! Está mais rápido!', 2200);
    }
    if (e.hp <= 0) desmonta(e);
  }

  function desmonta(e) {
    e.estado = 'desmonta'; e.t = 0; e.acao = null; e.kb = 0;
    const s = e.tipo === 'chefe' ? 2 : 1, cor = e.T.cor;
    const al = e.T.alt;
    e.pecas = [
      { nome: 'cabeca', ox: 0, oy: -al * 0.88, w: 34 * s, h: 30 * s },
      { nome: 'tronco', ox: 0, oy: -al * 0.6, w: e.T.larg, h: al * 0.36 },
      { nome: 'braco', ox: -e.T.larg * 0.62, oy: -al * 0.6, w: 13 * s, h: al * 0.3 },
      { nome: 'braco', ox: e.T.larg * 0.62, oy: -al * 0.6, w: 13 * s, h: al * 0.3 },
      { nome: 'perna', ox: -e.T.larg * 0.25, oy: -al * 0.2, w: 15 * s, h: al * 0.38 },
      { nome: 'perna', ox: e.T.larg * 0.25, oy: -al * 0.2, w: 15 * s, h: al * 0.38 }
    ];
    if (e.tipo === 'voador') { e.pecas.length = 3; e.pecas[1].oy = -al * 0.4; }
    e.pecas.forEach(function (p) {
      p.dx = 0; p.dy = 0; p.rot = 0; p.cor = cor;
      p.vx = rnd(-260, 260) * (s > 1 ? 1.4 : 1); p.vy = -rnd(300, 620); p.vr = rnd(-9, 9);
    });
    sfx('desmonta');
    poeira(e.x, e.h + al * 0.5, 18, '#adb5bd', 1.2);
    G.shake = Math.max(G.shake, e.tipo === 'chefe' ? 0.7 : 0.3);
    texto('DESMONTOU!', e.x, e.h + al + 40, '#ffb703', true);
  }

  function superGolpe() {
    if (P.forma !== 'robo') { P.forma = 'robo'; P.transT = 0.3; if (P.h > 0 && P.forma !== 'nave') P.vh = 0; }
    P.super = 0; P.acao = { tipo: 'raio', t: 0, dur: 0.7, hit: 99, feito: true };
    raio = { x: P.x, h: P.h + 112, face: P.face, t: 0, vida: 0.75 };
    stats.supers++;
    sfx('trovao'); sfx('magia');
    G.shake = Math.max(G.shake, 0.6);
    banner('⭐ RAIO ZUMBIDO! ⭐', 1500);
    diz('Raio Zumbido!', true);
    maus.forEach(function (e) {
      if (!lutavel(e)) return;
      const dx = (e.x - P.x) * P.face;
      if (dx > -40 && dx < 1100) { e.semGuarda = 2; acerta(e, 5, P.face * 500, { tonto: 1.2, semGuardar: true }); }
    });
  }

  function levaGolpe(dano, deX, podeBloquear, oQue) {
    if (P.inv > 0 || oficinaT > 0 || ganhaT > 0) return false;
    const vemDe = Math.sign(deX - P.x) || 1;
    if (podeBloquear && P.defende && vemDe === P.face) {
      stats.defesas++;
      P.super = Math.min(100, P.super + 5);
      texto('DEFENDI!', P.x, P.h + corpo() + 20, '#90e0ef');
      sfx('escudo');
      poeira(P.x + P.face * 40, P.h + 100, 6, '#90e0ef', 0.6);
      P.kb = -vemDe * 120;
      return 'bloq';
    }
    const mult = P.forma === 'fato' ? 0.5 : 1;
    P.energia -= dano * mult;
    P.inv = DIF.INV; P.flash = 0.3;
    P.kb = -vemDe * 330;
    stats.levou++;
    sfx('ouch');
    G.shake = Math.max(G.shake, 0.3);
    poeira(P.x, P.h + corpo() * 0.6, 6, '#ff8fa3', 0.7);
    if (P.forma === 'carro' && !dicas.carro && oQue === 'soco') { dicas.carro = 1; }
    if (P.energia <= 0) vaiOficina();
    return true;
  }

  function vaiOficina() {
    P.energia = 0;
    oficinaT = 2.8;
    stats.oficina++;
    P.acao = null; P.defende = false; P.turboT = 0;
    tiros = tiros.filter(function (t) { return t.dono === 'nos'; });
    maus.forEach(function (e) { e.acao = null; e.cd = 2.5; e.kb += Math.sign(e.x - P.x || 1) * 500; });
    banner('🔧 O Zumbido vai à oficina!', 2200);
    diz('Ai! Vamos à oficina arranjar o Zumbido!', true);
    sfx('boing');
  }

  /* ---------- os robôs maus ---------- */
  function atacantes() { let n = 0; maus.forEach(function (e) { if (e.estado === 'mau' && (e.acao || e.perto)) n++; }); return n; }

  function atualizaMaus(dt) {
    const ar = A();
    maus.forEach(function (e) {
      e.fase += dt;
      e.flash = Math.max(0, e.flash - dt); e.ramCd = Math.max(0, e.ramCd - dt);
      e.semGuarda = Math.max(0, e.semGuarda - dt); e.bloqT = Math.max(0, e.bloqT - dt);
      if (e.estado === 'espera') { e.espera -= dt; if (e.espera <= 0) e.estado = 'entra'; return; }
      if (e.estado === 'desmonta' || e.estado === 'monta') { atualizaPecas(e, dt); return; }
      if (e.estado === 'amigo') return;
      if (e.estado === 'entra') {
        const d = e.alvoX - e.x;
        e.face = d > 0 ? 1 : -1;
        e.x += e.face * e.T.v * 1.3 * dt;
        e.passo += dt * 8;
        if (Math.abs(d) < 10) e.estado = 'mau';
        return;
      }
      // a lutar
      e.x += e.kb * dt;
      e.kb *= Math.exp(-dt * 6);
      e.x = clamp(e.x, 40, L - 40);
      if (e.tipo === 'voador') { atualizaVoador(e, dt); return; }
      if (e.tonto > 0) { e.tonto -= dt; e.perto = false; return; }
      e.cd -= dt * (e.furia ? 1.4 : 1);
      const dx = P.x - e.x, ad = Math.abs(dx);
      if (!e.acao) e.face = dx > 0 ? 1 : -1;
      if (oficinaT > 0 || ganhaT > 0) { e.perto = false; return; }

      if (e.acao) { atualizaAcaoMau(e, dt); return; }

      // o Zumbido lá em cima na nave: atiram porcas
      if (P.forma === 'nave' && P.h > 120) {
        e.perto = false;
        const longe = 220;
        if (ad < longe - 30) { e.x -= Math.sign(dx) * e.T.v * 0.5 * dt; e.passo += dt * 6; }
        if (e.cd <= 0 && ad < 650) {
          e.acao = { tipo: 'atira', t: 0, dur: 0.55, hit: 0.35, feito: false };
          return;
        }
        return;
      }
      const vagas = atacantes() < ar.maxAtk || e.perto;
      const alc = e.T.alc;
      const quer = vagas ? alc * 0.75 : 260 + (maus.indexOf(e) % 3) * 70;
      if (ad > quer + 10) { e.x += Math.sign(dx) * e.T.v * (e.furia ? 1.3 : 1) * dt; e.passo += dt * 8; }
      else if (ad < quer - 40 && !vagas) { e.x -= Math.sign(dx) * e.T.v * 0.6 * dt; e.passo += dt * 6; }
      e.perto = vagas && ad < alc + 60;
      if (vagas && ad < alc + 20 && e.cd <= 0 && P.h < e.T.alt * 0.9) {
        if (e.tipo === 'chefe') escolheGolpeChefe(e);
        else e.acao = { tipo: 'soco', t: 0, dur: ar.wind * e.T.wind + 0.28, hit: ar.wind * e.T.wind, feito: false };
      } else if (e.tipo === 'chefe' && e.cd <= 0 && ad < 700) {
        escolheGolpeChefe(e);
      }
    });
  }

  function escolheGolpeChefe(e) {
    const ad = Math.abs(P.x - e.x), w = A().wind * e.T.wind * (e.furia ? 0.8 : 1);
    let tipo;
    if (ad < e.T.alc + 20) tipo = Math.random() < 0.6 ? 'socao' : 'pisao';
    else tipo = Math.random() < 0.55 ? 'foguete' : 'pisao';
    e.acao = { tipo: tipo, t: 0, dur: w + 0.45, hit: w, feito: false };
    if (tipo === 'foguete' && !dicas.foguete) { dicas.foguete = 1; diz('Punho-foguete! Defende ou transforma em carro para passar por baixo!', true); }
    if (tipo === 'pisao' && !dicas.pisao) { dicas.pisao = 1; diz('Ele vai pisar o chão! Salta!', true); }
  }

  function atualizaAcaoMau(e, dt) {
    const a = e.acao, ar = A();
    a.t += dt;
    if (!a.feito && a.t >= a.hit) {
      a.feito = true;
      const dano = ar.dano * e.T.dano;
      if (a.tipo === 'soco' || a.tipo === 'socao') {
        const alc = e.T.alc + 25;
        const dx = (P.x - e.x) * e.face;
        if (dx > -20 && dx < alc + 30 && P.h < e.T.alt * 0.85) {
          const r = levaGolpe(a.tipo === 'socao' ? dano * 1.2 : dano, e.x, true, 'soco');
          if (r === 'bloq') { e.tonto = e.tipo === 'chefe' ? 0.5 : 0.9; e.kb -= e.face * 160; }
        }
        sfx('whoosh');
      } else if (a.tipo === 'atira') {
        const dx = P.x - e.x, dh = (P.h + 30) - (e.T.alt * 0.85), m = Math.hypot(dx, dh) || 1;
        tiros.push({ dono: 'mau', tipo: 'porca', x: e.x + e.face * 30, h: e.T.alt * 0.85, vx: dx / m * 360, vh: dh / m * 360, vida: 2.4, t: 0, dano: dano * 0.8 });
        sfx('arco');
      } else if (a.tipo === 'pisao') {
        G.shake = Math.max(G.shake, 0.6);
        sfx('smash');
        poeira(e.x, 0, 16, '#ced4da', 1.3);
        tiros.push({ dono: 'mau', tipo: 'onda', x: e.x - 60, h: 0, vx: -440, vh: 0, vida: 2.6, t: 0, dano: dano });
        tiros.push({ dono: 'mau', tipo: 'onda', x: e.x + 60, h: 0, vx: 440, vh: 0, vida: 2.6, t: 0, dano: dano });
      } else if (a.tipo === 'foguete') {
        tiros.push({ dono: 'mau', tipo: 'punho', x: e.x + e.face * 90, h: 105, vx: e.face * 470, vh: 0, vida: 3.5, t: 0, dano: dano });
        sfx('canhao');
      }
    }
    if (a.t >= a.dur) {
      e.acao = null;
      const cdb = ar.cd;
      e.cd = rnd(cdb[0], cdb[1]) * (e.tipo === 'rapido' ? 0.7 : e.tipo === 'chefe' ? 0.75 : 1);
    }
  }

  function atualizaVoador(e, dt) {
    if (e.tonto > 0) {
      e.tonto -= dt;
      e.h = Math.max(70, e.h - 60 * dt);   // tonto, desce um bocadinho (dá para lhe chegar a saltar)
      return;
    }
    e.cd -= dt;
    const alvoX = P.x + Math.sin(e.fase * 0.7) * 160;
    e.x += clamp(alvoX - e.x, -1, 1) * Math.min(Math.abs(alvoX - e.x), e.T.v * dt);
    const alvoH = 165 + Math.sin(e.fase * 2) * 25;
    e.h += (alvoH - e.h) * Math.min(1, dt * 2);
    e.face = P.x > e.x ? 1 : -1;
    if (e.cd <= 0 && oficinaT <= 0 && ganhaT <= 0) {
      const dx = P.x - e.x, dh = (P.h + 40) - e.h, m = Math.hypot(dx, dh) || 1;
      tiros.push({ dono: 'mau', tipo: 'porca', x: e.x, h: e.h, vx: dx / m * 300, vh: dh / m * 300, vida: 2.4, t: 0, dano: A().dano * e.T.dano });
      sfx('arco');
      e.cd = rnd(A().cd[0], A().cd[1]) * 1.3;
      if (!dicas.voador) { dicas.voador = 1; diz('Um robô voador! Salta e dá-lhe um pontapé, ou vai de nave!', true); }
    }
  }

  function atualizaPecas(e, dt) {
    e.t += dt;
    if (e.estado === 'desmonta') {
      e.pecas.forEach(function (p) {
        p.vy += 1500 * dt;
        p.dx += p.vx * dt; p.dy += p.vy * dt; p.rot += p.vr * dt;
        const chao = -(p.oy) - (e.h);   // até onde a peça cai (o chão)
        if (p.dy > chao) { p.dy = chao; p.vy *= -0.35; p.vx *= 0.6; p.vr *= 0.5; }
      });
      if (e.h > 0) e.h = Math.max(0, e.h - 200 * dt);
      if (e.t > 1.3) {
        e.estado = 'monta'; e.t = 0;
        e.pecas.forEach(function (p) { p.sx = p.dx; p.sy = p.dy; p.sr = p.rot; });
        sfx('monta');
      }
    } else {
      const q = Math.min(1, e.t / 0.9), m = 1 - Math.pow(1 - q, 3);
      e.pecas.forEach(function (p) {
        p.dx = p.sx * (1 - m); p.dy = p.sy * (1 - m) - Math.sin(q * Math.PI) * 40; p.rot = p.sr * (1 - m);
        p.cor = q > 0.5 ? '#4cc9f0' : e.T.cor;
      });
      if (q >= 1) ficaAmigo(e);
    }
  }

  function ficaAmigo(e) {
    e.estado = 'amigo'; e.pecas = null;
    stats.amigos++;
    estrelas(e.tipo === 'chefe' ? 5 : 1);
    sfx('star');
    poeira(e.x, e.T.alt * 0.6, 14, '#4cc9f0', 1);
    texto(e.tipo === 'chefe' ? 'SOU TEU AMIGO!' : 'AMIGO!', e.x, e.T.alt + 40, '#80ed99', true);
    if (e.tipo === 'chefe') diz('Desculpa, Zumbido! Agora sou teu amigo!', true);
    else diz(['Desculpa! Agora sou teu amigo!', 'Obrigado, Zumbido! Já sou bom!', 'Fiquei amigo!'][Math.floor(rnd(0, 3))]);
    // vai para a bancada torcer por nós
    const n = amigos.length;
    amigos.push({ tipo: e.tipo, T: e.T, x: e.x, h: e.tipo === 'voador' ? 120 : 0, alvoX: 120 + ((n * 290) % (L - 240)), salto: 0, vh: 0, fase: rnd(0, TAU), face: 1 });
  }

  function atualizaAmigos(dt) {
    pilhaCd = Math.max(0, pilhaCd - dt);
    amigos.forEach(function (a) {
      a.fase += dt;
      const d = a.alvoX - a.x;
      if (Math.abs(d) > 6) { a.x += Math.sign(d) * Math.min(Math.abs(d), 160 * dt); a.face = d > 0 ? 1 : -1; }
      else a.face = P.x > a.x ? 1 : -1;
      if (a.tipo !== 'voador') {
        a.vh -= 1400 * dt; a.salto += a.vh * dt;
        if (a.salto <= 0) { a.salto = 0; a.vh = Math.random() < (festa ? 0.08 : 0.012) ? rnd(250, 420) : 0; }
      }
    });
    // quando a energia está fraca, um amigo atira-nos uma pilha
    if (!festa && oficinaT <= 0 && amigos.length && P.energia < 35 && pilhaCd <= 0) {
      pilhaCd = DIF.PILHA_CD;
      const a = amigos[Math.floor(rnd(0, amigos.length))];
      const dx = P.x - a.x;
      tiros.push({ dono: 'amigo', tipo: 'pilha', x: a.x, h: 120, vx: dx / 1.1, vh: 600, vida: 3, t: 0, grav: true });
      sfx('hop');
      diz('Toma uma pilha, Zumbido!');
    }
  }

  function atualizaTiros(dt) {
    for (let i = tiros.length - 1; i >= 0; i--) {
      const t = tiros[i];
      t.t += dt;
      t.x += t.vx * dt; t.h += t.vh * dt;
      if (t.grav) t.vh -= 1000 * dt;
      let fora = t.t > t.vida || t.x < -100 || t.x > L + 100;
      if (t.dono === 'nos') {
        maus.forEach(function (e) {
          if (fora || !lutavel(e)) return;
          if (Math.abs(e.x - t.x) < e.T.larg * 0.6 + 12 && t.h > e.h - 10 && t.h < e.h + e.T.alt + 10) {
            acerta(e, 0.4, Math.sign(t.vx) * 60, { tonto: e.tipo === 'voador' ? 2.2 : DIF.TONTO_LUZ, semGuardar: true });
            if (e.tipo === 'voador') e.h = Math.max(70, e.h - 30);
            sfx('zap');
            poeira(t.x, t.h, 5, '#fff3b0', 0.5);
            fora = true;
          }
        });
      } else if (t.dono === 'amigo') {
        if (Math.abs(t.x - P.x) < 70 && t.h > P.h - 20 && t.h < P.h + corpo() + 30) {
          P.energia = Math.min(DIF.ENERGIA, P.energia + DIF.PILHA);
          stats.pilhas++;
          texto('+🔋', P.x, P.h + corpo() + 20, '#80ed99', true);
          sfx('heart');
          fora = true;
        }
        if (t.h < 0) { t.h = 0; t.vh = 0; t.vx = 0; t.grav = false; }   // fica no chão à espera
      } else {
        // os tiros dos maus
        const hb = corpo();
        if (t.tipo === 'onda') {
          if (Math.abs(t.x - P.x) < 50 && P.h < 45) { levaGolpe(t.dano, t.x, false, 'onda'); fora = true; }
          if (Math.random() < 0.5) parts.push({ x: t.x, h: 5, vx: rnd(-40, 40), vh: rnd(60, 160), t: 0, vida: 0.4, r: rnd(4, 8), cor: '#adb5bd', grav: true });
        } else if (Math.abs(t.x - P.x) < 46 && t.h > P.h - 8 && t.h < P.h + hb) {
          const r = levaGolpe(t.dano, t.x - t.vx, true, t.tipo);
          if (r) fora = true;
        }
        if (t.tipo === 'porca' && t.h < 0) { fora = true; poeira(t.x, 0, 4, '#adb5bd', 0.4); }
      }
      if (fora) tiros.splice(i, 1);
    }
  }

  function atualizaParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      p.x += p.vx * dt; p.h += p.vh * dt;
      if (p.grav) p.vh -= 900 * dt;
      if (p.t > p.vida) parts.splice(i, 1);
    }
    for (let i = textos.length - 1; i >= 0; i--) { textos[i].age += dt; if (textos[i].age > textos[i].life) textos.splice(i, 1); }
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    const W = G.W, H = G.H;
    desenhaFundo(c, t);
    c.save();
    c.translate(W / 2 - camx * k, chaoY);
    c.scale(k, k);
    // os amigos na bancada (atrás)
    amigos.forEach(function (a) {
      c.save(); c.translate(a.x, -a.h - a.salto - 6); c.scale(0.72, 0.72);
      c.globalAlpha = 0.95;
      desenhaRoboMau(c, { tipo: a.tipo, T: a.T, face: a.face, passo: a.fase * 3, fase: a.fase, estado: 'amigo', flash: 0, acao: null, tonto: 0, semGuarda: 0, bloqT: 0 }, t, true);
      c.restore();
    });
    c.globalAlpha = 1;
    // sombras
    maus.forEach(function (e) { if (e.estado !== 'espera') sombra(c, e.x, e.T.larg * (e.tipo === 'chefe' ? 1.2 : 0.9), e.h); });
    sombra(c, P.x, P.forma === 'carro' ? 80 : 50, P.h);
    // os robôs maus
    maus.forEach(function (e) {
      if (e.estado === 'espera') return;
      if (e.estado === 'desmonta' || e.estado === 'monta') { desenhaPecas(c, e, t); return; }
      if (e.estado === 'amigo') return;
      c.save(); c.translate(e.x, -e.h);
      desenhaRoboMau(c, e, t, false);
      c.restore();
    });
    // o Zumbido
    if (oficinaT <= 0 && !(P.inv > 0 && Math.floor(t * 14) % 2 === 0 && P.inv < DIF.INV + 1)) {
      c.save(); c.translate(P.x, -P.h);
      desenhaZumbido(c, P, t);
      c.restore();
    }
    // tiros
    tiros.forEach(function (o) { desenhaTiro(c, o, t); });
    // o raio
    if (raio) {
      const q = raio.t / raio.vida, larg = 1100;
      c.save();
      c.globalAlpha = 1 - q * q;
      const g = c.createLinearGradient(raio.x, 0, raio.x + raio.face * larg, 0);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#fff3b0'); g.addColorStop(1, 'rgba(255,214,10,0)');
      c.fillStyle = g;
      const esp = 40 + Math.sin(t * 50) * 8;
      c.fillRect(raio.face > 0 ? raio.x : raio.x - larg, -raio.h - esp / 2, larg, esp);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      c.fillRect(raio.face > 0 ? raio.x : raio.x - larg, -raio.h - 6, larg, 12);
      c.restore();
    }
    // partículas e letras
    parts.forEach(function (p) { c.globalAlpha = Math.max(0, 1 - p.t / p.vida); circ(c, p.x, -p.h, p.r, p.cor); });
    c.globalAlpha = 1;
    textos.forEach(function (tx) {
      const q = tx.age / tx.life;
      c.globalAlpha = 1 - q * q;
      c.font = 'bold ' + Math.round(26 * tx.g) + 'px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 5; c.strokeStyle = PRETO; c.strokeText(tx.t, tx.x, -tx.h - q * 40);
      c.fillStyle = tx.cor; c.fillText(tx.t, tx.x, -tx.h - q * 40);
    });
    c.globalAlpha = 1;
    c.restore();

    if (oficinaT > 0) desenhaOficina(c, t);
    if (!festa) desenhaHUD(c, t);
    desenhaBotoes(c, t);
    desenhaJoy(c);
    if (festa) desenhaFesta(c, t);
  };

  function sombra(c, x, r, h) {
    c.fillStyle = 'rgba(0,0,0,' + (0.28 * Math.max(0.3, 1 - h / 400)) + ')';
    c.beginPath(); c.ellipse(x, 2, r * Math.max(0.5, 1 - h / 600), 9, 0, 0, TAU); c.fill();
  }

  /* ---------- fundos das arenas ---------- */
  function desenhaFundo(c, t) {
    const W = G.W, H = G.H, f = A().fundo;
    const par = -camx * k * 0.3;   // as coisas lá ao fundo andam devagar
    let g;
    if (f === 'garagem') {
      c.fillStyle = '#8d99ae'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#6c7a91';
      for (let i = -1; i < W / 120 + 2; i++) { const x = ((i * 120 + par) % (W + 120) + W + 120) % (W + 120) - 120; c.fillRect(x, 0, 6, chaoY); }
      // quadro das ferramentas e pneus
      for (let i = 0; i < 4; i++) {
        const x = ((i * 380 + 80 + par) % (W + 400) + W + 400) % (W + 400) - 200;
        caixa(c, x, chaoY - 260 * k, 170 * k, 110 * k, 8, '#a5734a');
        c.fillStyle = '#495057'; c.font = Math.round(40 * k) + 'px sans-serif'; c.textAlign = 'center';
        c.fillText('🔧🔨', x + 85 * k, chaoY - 190 * k);
        circ(c, x + 40 * k, chaoY - 40 * k, 34 * k, '#212529'); circ(c, x + 40 * k, chaoY - 40 * k, 14 * k, '#6c757d');
      }
      c.fillStyle = '#495057'; c.fillRect(0, chaoY, W, H - chaoY);
      c.fillStyle = '#ffd60a';
      for (let i = -1; i < W / 80 + 2; i++) { const x = ((i * 80 - camx * k) % (W + 80) + W + 80) % (W + 80) - 80; c.fillRect(x, chaoY + 8, 40, 6); }
    } else if (f === 'cidade') {
      g = c.createLinearGradient(0, 0, 0, chaoY); g.addColorStop(0, '#48cae4'); g.addColorStop(1, '#caf0f8');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 12; i++) {
        const bw = 90 + (i * 37) % 60, bh = 140 + (i * 71) % 180;
        const x = ((i * 150 + par) % (W + 300) + W + 300) % (W + 300) - 150;
        c.fillStyle = ['#6d6875', '#b5838d', '#577590', '#4d908e'][i % 4];
        c.fillRect(x, chaoY - bh * k, bw * k, bh * k);
        c.fillStyle = '#ffe8a3';
        for (let yy = 1; yy < bh / 36; yy++) for (let xx = 0; xx < bw / 30 - 1; xx++) c.fillRect(x + (10 + xx * 30) * k, chaoY - bh * k + yy * 36 * k, 14 * k, 18 * k);
      }
      c.fillStyle = '#343a40'; c.fillRect(0, chaoY, W, H - chaoY);
      c.fillStyle = '#f8f9fa';
      for (let i = -1; i < W / 120 + 2; i++) { const x = ((i * 120 - camx * k) % (W + 120) + W + 120) % (W + 120) - 120; c.fillRect(x, chaoY + 26, 60, 6); }
    } else if (f === 'deserto') {
      g = c.createLinearGradient(0, 0, 0, chaoY); g.addColorStop(0, '#f4a261'); g.addColorStop(1, '#ffe8d6');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      circ(c, W * 0.78, H * 0.18, Math.min(W, H) * 0.08, '#fff3b0');
      c.fillStyle = '#e9c46a';
      c.beginPath(); c.moveTo(0, chaoY);
      for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, chaoY - (40 + Math.sin((x - par) * 0.008) * 30) * k);
      c.lineTo(W, chaoY); c.fill();
      for (let i = 0; i < 5; i++) {
        const x = ((i * 330 + 120 + par * 1.5) % (W + 300) + W + 300) % (W + 300) - 150;
        c.font = Math.round(60 * k) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('🌵', x, chaoY - 20 * k);
      }
      c.fillStyle = '#ddb892'; c.fillRect(0, chaoY, W, H - chaoY);
    } else if (f === 'fabrica') {
      c.fillStyle = '#3d405b'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        const x = ((i * 260 + par) % (W + 300) + W + 300) % (W + 300) - 150;
        c.fillStyle = '#5c677d'; c.fillRect(x, 0, 34 * k, chaoY);
        c.save(); c.translate(x + 120 * k, chaoY - 200 * k); c.rotate(t * (i % 2 ? 1 : -1));
        c.fillStyle = '#8d99ae';
        for (let d = 0; d < 8; d++) { c.rotate(TAU / 8); c.fillRect(-10 * k, -62 * k, 20 * k, 20 * k); }
        circ(c, 0, 0, 48 * k, '#8d99ae'); circ(c, 0, 0, 16 * k, '#3d405b');
        c.restore();
      }
      c.fillStyle = '#22223b'; c.fillRect(0, chaoY, W, H - chaoY);
      c.fillStyle = '#ffb703';
      for (let i = -1; i < W / 60 + 2; i++) {
        const x = ((i * 60 - camx * k - t * 40) % (W + 60) + W + 60) % (W + 60) - 60;
        c.beginPath(); c.moveTo(x, chaoY + 4); c.lineTo(x + 30, chaoY + 4); c.lineTo(x + 15, chaoY + 18); c.fill();
      }
    } else {   // a Lua
      c.fillStyle = '#0b132b'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) {
        const x = ((i * 97.3 + par * 0.3) % W + W) % W, y = (i * 53.7) % (chaoY * 0.9);
        circ(c, x, y, (i % 3) * 0.6 + 0.8, 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 2 + i)) + ')');
      }
      circ(c, W * 0.2 + par * 0.2, H * 0.2, Math.min(W, H) * 0.09, '#4ea8de');
      circ(c, W * 0.2 + par * 0.2 + 12, H * 0.2 - 8, Math.min(W, H) * 0.04, '#80ed99');
      c.fillStyle = '#adb5bd'; c.fillRect(0, chaoY, W, H - chaoY);
      for (let i = 0; i < 8; i++) {
        const x = ((i * 230 - camx * k) % (W + 230) + W + 230) % (W + 230) - 115;
        c.fillStyle = '#868e96'; c.beginPath(); c.ellipse(x, chaoY + 30, 50 * k, 10 * k, 0, 0, TAU); c.fill();
      }
    }
    // os limites da arena
    c.fillStyle = 'rgba(0,0,0,0.25)';
    const xe = G.W / 2 - camx * k, xd = G.W / 2 + (L - camx) * k;
    if (xe > 0) c.fillRect(0, 0, xe, H);
    if (xd < W) c.fillRect(xd, 0, W - xd, H);
  }

  /* ---------- o Zumbido Amarelo (as quatro formas) ---------- */
  function desenhaZumbido(c, p, t) {
    c.save();
    if (p.transT > 0) {
      const q = p.transT / 0.5;
      c.scale(1 - Math.sin(q * Math.PI) * 0.35, 1 + Math.sin(q * Math.PI) * 0.2);
      c.rotate(Math.sin(q * Math.PI * 4) * 0.15);
    }
    c.scale(p.face, 1);
    if (p.flash > 0) c.globalAlpha = 0.6;
    if (p.forma === 'carro') desenhaCarro(c, p, t);
    else if (p.forma === 'nave') desenhaNave(c, p, t);
    else if (p.forma === 'fato') desenhaFato(c, p, t);
    else desenhaRobo(c, p, t);
    c.restore();
    if (p.transT > 0) {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + t * 10;
        circ(c, Math.cos(a) * 80, -70 + Math.sin(a) * 80, 6, i % 2 ? AMARELO : '#ffffff');
      }
    }
  }

  function perna(c, x, y, ang, comp, cor) {
    c.save(); c.translate(x, y); c.rotate(ang);
    caixa(c, -9, 0, 18, comp, 6, cor);
    caixa(c, -11, comp - 4, 26, 12, 4, PRETO, false);
    c.restore();
  }
  function braco(c, x, y, ang, comp, cor, punho) {
    c.save(); c.translate(x, y); c.rotate(ang);
    caixa(c, -7, 0, 14, comp, 6, cor);
    circ(c, 0, comp + 4, punho || 11, '#adb5bd'); aro(c, 0, comp + 4, punho || 11, PRETO, 3);
    c.restore();
  }
  function cabecaZumbido(c, x, y, t) {
    // antenas de abelha
    c.strokeStyle = PRETO; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 8, y - 16); c.quadraticCurveTo(x - 16, y - 34, x - 22, y - 38); c.stroke();
    c.beginPath(); c.moveTo(x + 8, y - 16); c.quadraticCurveTo(x + 14, y - 36, x + 6, y - 42); c.stroke();
    circ(c, x - 22, y - 38, 5, PRETO); circ(c, x + 6, y - 42, 5, PRETO);
    circ(c, x, y, 21, AMARELO); aro(c, x, y, 21, PRETO, 3);
    // a viseira e os olhos azuis
    caixa(c, x - 6, y - 8, 26, 13, 6, '#1d3557', false);
    const pis = Math.sin(t * 3) > 0.97 ? 0.2 : 1;
    c.fillStyle = '#4cc9f0';
    c.fillRect(x - 1, y - 5, 7, 7 * pis); c.fillRect(x + 10, y - 5, 7, 7 * pis);
    c.strokeStyle = PRETO; c.lineWidth = 2; c.beginPath(); c.arc(x + 8, y + 9, 5, 0.2, Math.PI - 0.2); c.stroke();
  }

  function desenhaRobo(c, p, t) {
    const a = p.acao, anda = Math.abs(p.vx) > 20 && noChao() ? Math.sin(p.passo) : 0;
    const noAr = !noChao();
    let pe1 = anda * 0.5, pe2 = -anda * 0.5, b1 = -anda * 0.5 + 0.2, b2 = anda * 0.5 - 0.2;
    let alcB = 0;
    if (noAr) { pe1 = -0.5; pe2 = 0.4; }
    if (a && a.tipo === 'pontape') { const q = Math.sin(Math.min(1, a.t / a.dur) * Math.PI); pe1 = -1.6 * q; pe2 = 0.3; }
    if (a && a.tipo === 'soco') { const q = Math.sin(Math.min(1, a.t / a.dur) * Math.PI); alcB = q; }
    if (a && a.tipo === 'raio') { b1 = -1.57; b2 = -1.4; }
    // a perna de trás, o braço de trás
    perna(c, -8, -70, pe2, 58, AMARELO2);
    if (p.defende) braco(c, 6, -118, -2.2, 42, AMARELO2);
    else braco(c, -14, -118, (a && a.tipo === 'soco' && a.braco === 1) ? -1.57 * alcB : b2, 40 + ((a && a.braco === 1) ? alcB * 20 : 0), AMARELO2);
    // o tronco com riscas pretas
    caixa(c, -26, -128, 52, 62, 12, AMARELO);
    c.save(); rr(c, -26, -128, 52, 62, 12); c.clip();
    c.fillStyle = PRETO; c.fillRect(-26, -108, 52, 9); c.fillRect(-26, -88, 52, 9);
    c.restore();
    circ(c, 10, -116, 6, '#4cc9f0'); aro(c, 10, -116, 6, PRETO, 2);
    // as asinhas de abelha nas costas
    c.save(); c.globalAlpha = 0.55; c.fillStyle = '#e0fbfc';
    c.beginPath(); c.ellipse(-30, -130, 10, 22, -0.6 + Math.sin(t * 30) * 0.15, 0, TAU); c.fill();
    c.restore();
    perna(c, 8, -70, pe1, 58, AMARELO);
    cabecaZumbido(c, 2, -150, t);
    // o braço da frente
    if (p.defende) {
      braco(c, 12, -118, -2.0, 42, AMARELO);
      c.save(); c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 12);
      c.fillStyle = '#90e0ef'; c.beginPath(); c.ellipse(46, -95, 16, 62, 0, 0, TAU); c.fill();
      c.restore();
    } else {
      const ang = (a && a.tipo === 'soco' && a.braco !== 1) ? -1.57 * alcB : b1;
      braco(c, 14, -118, ang, 40 + ((a && a.tipo === 'soco' && a.braco !== 1) ? alcB * 22 : 0), AMARELO, a && a.forte ? 15 : 11);
    }
    if (a && a.forte && a.t < a.dur) { c.globalAlpha = 0.6; circ(c, 80, -118, 22 * Math.sin(a.t / a.dur * Math.PI), '#ffd60a'); c.globalAlpha = 1; }
  }

  function desenhaCarro(c, p, t) {
    const roda = (p.x / 22) % TAU;
    // carroçaria baixa de corrida
    c.beginPath();
    c.moveTo(-78, -18); c.lineTo(-74, -42); c.lineTo(-30, -48); c.quadraticCurveTo(-8, -72, 26, -66);
    c.lineTo(56, -46); c.lineTo(82, -38); c.quadraticCurveTo(88, -26, 84, -14); c.closePath();
    c.fillStyle = AMARELO; c.fill(); c.strokeStyle = PRETO; c.lineWidth = 3; c.stroke();
    // as riscas de abelha (ao alto)
    c.save(); c.clip();
    c.fillStyle = PRETO;
    [-50, -22, 34].forEach(function (x) { c.fillRect(x, -80, 12, 80); });
    c.restore();
    // o vidro
    c.beginPath(); c.moveTo(-20, -50); c.quadraticCurveTo(-4, -66, 22, -62); c.lineTo(40, -48); c.closePath();
    c.fillStyle = '#90e0ef'; c.fill(); c.strokeStyle = PRETO; c.lineWidth = 2; c.stroke();
    // a cara do Zumbido lá dentro (olhos azuis)
    c.fillStyle = '#4cc9f0'; c.fillRect(6, -58, 5, 5); c.fillRect(15, -58, 5, 5);
    // a asa de trás com asinhas de abelha
    caixa(c, -84, -58, 22, 7, 2, PRETO, false);
    c.fillRect(-76, -52, 4, 10);
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#e0fbfc';
    const bate = Math.abs(p.vx) > 200 ? Math.sin(t * 40) * 0.4 : 0;
    c.beginPath(); c.ellipse(-60, -66, 8, 18, -0.9 + bate, 0, TAU); c.fill();
    c.restore();
    // farol
    circ(c, 80, -30, 5, '#fff3b0');
    // rodas
    [[-48, -14], [52, -14]].forEach(function (r) {
      circ(c, r[0], r[1], 17, PRETO);
      circ(c, r[0], r[1], 8, '#adb5bd');
      c.strokeStyle = '#495057'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(r[0] + Math.cos(roda) * 7, r[1] + Math.sin(roda) * 7); c.lineTo(r[0] - Math.cos(roda) * 7, r[1] - Math.sin(roda) * 7); c.stroke();
    });
    if (p.turboT > 0) {
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.6 - i * 0.18; circ(c, -88 - i * 14, -26, 9 - i * 2, i ? '#ffb703' : '#ffffff'); }
      c.globalAlpha = 1;
    }
  }

  function desenhaFato(c, p, t) {
    const a = p.acao, anda = Math.abs(p.vx) > 20 && noChao() ? Math.sin(p.passo) : 0;
    let alcB = 0, cima = 0;
    if (a && a.tipo === 'socao') alcB = Math.sin(Math.min(1, a.t / a.dur) * Math.PI);
    if (a && a.tipo === 'chao') cima = a.t < a.hit ? 1 : 0;
    perna(c, -14, -78, -anda * 0.4, 62, AMARELO2);
    // braço de trás
    c.save(); c.translate(-26, -132); c.rotate(cima ? -2.8 : anda * 0.4 + 0.15);
    caixa(c, -11, 0, 22, 54, 9, AMARELO2); circ(c, 0, 58, 16, '#adb5bd'); aro(c, 0, 58, 16, PRETO, 3);
    c.restore();
    // o fato grande
    caixa(c, -38, -146, 76, 76, 18, AMARELO);
    c.save(); rr(c, -38, -146, 76, 76, 18); c.clip();
    c.fillStyle = PRETO; c.fillRect(-38, -120, 76, 10); c.fillRect(-38, -98, 76, 10);
    c.restore();
    perna(c, 14, -78, anda * 0.4, 62, AMARELO);
    // a cúpula de vidro com o menino lá dentro
    circ(c, 4, -170, 30, 'rgba(202,240,248,0.7)'); aro(c, 4, -170, 30, PRETO, 3);
    circ(c, 4, -168, 17, '#f1c27d');
    c.fillStyle = '#5a3825'; c.beginPath(); c.arc(4, -173, 17, Math.PI * 1.05, Math.PI * 1.95); c.fill();
    circ(c, 10, -169, 2.5, PRETO); circ(c, 0, -169, 2.5, PRETO);
    c.strokeStyle = PRETO; c.lineWidth = 2; c.beginPath(); c.arc(5, -163, 6, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-8, -184, 6, 10, -0.5, 0, TAU); c.fill();
    // antenas no capacete
    c.strokeStyle = PRETO; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-10, -197); c.lineTo(-20, -214); c.stroke(); circ(c, -20, -214, 5, PRETO);
    c.beginPath(); c.moveTo(16, -197); c.lineTo(24, -214); c.stroke(); circ(c, 24, -214, 5, PRETO);
    // braço da frente
    c.save(); c.translate(30, -132); c.rotate(cima ? -2.8 : (alcB ? -1.57 * alcB : -anda * 0.4 + 0.15));
    caixa(c, -11, 0, 22, 54 + alcB * 22, 9, AMARELO); circ(c, 0, 58 + alcB * 22, 18, '#adb5bd'); aro(c, 0, 58 + alcB * 22, 18, PRETO, 3);
    c.restore();
    if (p.defende) {
      c.save(); c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 12);
      c.fillStyle = '#90e0ef'; c.beginPath(); c.ellipse(56, -100, 18, 76, 0, 0, TAU); c.fill();
      c.restore();
    }
  }

  function desenhaNave(c, p, t) {
    const bate = Math.sin(t * 38);
    // asas transparentes
    c.save(); c.globalAlpha = 0.55; c.fillStyle = '#e0fbfc'; c.strokeStyle = '#90e0ef'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(-10, -70, 18, 38, -0.5 + bate * 0.35, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(10, -66, 16, 34, 0.4 - bate * 0.35, 0, TAU); c.fill(); c.stroke();
    c.restore();
    // corpo de abelha
    c.beginPath(); c.ellipse(0, -30, 62, 28, 0, 0, TAU);
    c.fillStyle = AMARELO; c.fill(); c.strokeStyle = PRETO; c.lineWidth = 3; c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, -30, 62, 28, 0, 0, TAU); c.clip();
    c.fillStyle = PRETO; [-40, -18, 4].forEach(function (x) { c.fillRect(x, -60, 11, 60); });
    c.restore();
    // a cabine com os olhos azuis
    c.beginPath(); c.ellipse(34, -40, 18, 13, 0, 0, TAU); c.fillStyle = '#1d3557'; c.fill(); c.strokeStyle = PRETO; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#4cc9f0'; c.fillRect(32, -44, 5, 5); c.fillRect(41, -44, 5, 5);
    // o ferrão que dispara luz
    c.beginPath(); c.moveTo(58, -32); c.lineTo(82, -28); c.lineTo(58, -22); c.closePath(); c.fillStyle = '#495057'; c.fill();
    circ(c, 82, -28, 4 + (P.luzCd > DIF.LUZ_CD * 0.6 ? 4 : 0), '#fff3b0');
    // chama de trás
    c.globalAlpha = 0.7; circ(c, -66, -30, 7 + Math.sin(t * 30) * 2, '#ffb703'); c.globalAlpha = 1;
  }

  /* ---------- os robôs (maus e amigos) ---------- */
  function desenhaRoboMau(c, e, t, amigo) {
    const T = e.T, s = e.tipo === 'chefe' ? 2 : 1;
    const cor = amigo ? (e.tipo === 'chefe' ? '#48cae4' : '#4cc9f0') : T.cor;
    const cor2 = amigo ? '#0096c7' : shade(T.cor);
    const olho = amigo ? '#80ed99' : '#ff4d6d';
    c.save();
    c.scale(e.face, 1);
    if (e.flash > 0) c.globalAlpha = 0.55;
    if (e.tipo === 'voador') {
      // hélice por cima, corpo redondo
      c.strokeStyle = PRETO; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -70); c.lineTo(0, -84); c.stroke();
      const hl = Math.cos(t * 40) * 40;
      c.fillStyle = '#6c757d'; c.fillRect(-Math.abs(hl), -88, Math.abs(hl) * 2, 6);
      circ(c, 0, -40, 30, cor); aro(c, 0, -40, 30, PRETO, 3);
      caixa(c, -2, -52, 26, 12, 5, '#212529', false);
      c.fillStyle = olho; c.fillRect(4, -49, 6, 6); c.fillRect(14, -49, 6, 6);
      braco(c, -18, -30, 0.4, 16, cor2, 7); braco(c, 18, -30, -0.4, 16, cor2, 7);
      if (amigo) { c.strokeStyle = PRETO; c.lineWidth = 2; c.beginPath(); c.arc(12, -32, 6, 0.3, Math.PI - 0.3); c.stroke(); }
      c.restore();
      if (!amigo && e.tonto > 0) estrelinhas(c, 0, -100, t);
      return;
    }
    c.scale(s, s);
    const a = e.acao;
    const anda = Math.sin(e.passo || 0);
    let alcB = 0, levanta = 0;
    if (a && (a.tipo === 'soco' || a.tipo === 'socao')) {
      if (a.t < a.hit) alcB = -0.6 * (a.t / a.hit);          // puxa o braço atrás (aviso!)
      else alcB = Math.sin(Math.min(1, (a.t - a.hit) / (a.dur - a.hit)) * Math.PI) * 1.2 + 0.2;
    }
    if (a && a.tipo === 'atira') alcB = a.t < a.hit ? -0.8 : 1;
    if (a && a.tipo === 'foguete') alcB = a.t < a.hit ? -0.5 : 1.1;
    if (a && a.tipo === 'pisao') levanta = a.t < a.hit ? Math.min(1, a.t / a.hit) : 0;
    const h = e.tipo === 'rapido' ? 128 : 150, lw = e.tipo === 'escudo' ? 52 : e.tipo === 'rapido' ? 40 : 46;
    const yT = -h + 22;
    perna(c, -8, -h * 0.47, -anda * 0.5 - levanta * 0.3, h * 0.39, cor2);
    braco(c, -lw * 0.55, yT + 10, anda * 0.4 + 0.2, h * 0.27, cor2);
    // tronco anguloso
    c.beginPath();
    c.moveTo(-lw / 2, yT); c.lineTo(lw / 2, yT); c.lineTo(lw / 2 - 6, -h * 0.46); c.lineTo(-lw / 2 + 6, -h * 0.46); c.closePath();
    c.fillStyle = cor; c.fill(); c.strokeStyle = PRETO; c.lineWidth = 3; c.stroke();
    if (!amigo) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-lw / 2 + 8, yT + 10, lw - 16, 6); }
    else { c.fillStyle = '#ffffff'; c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillText('♥', 0, yT + 28); }
    perna(c, 8, -h * 0.47, anda * 0.5 - levanta * 1.2, h * 0.39, cor);
    // cabeça quadrada
    caixa(c, -18, yT - 34, 36, 32, 6, cor);
    caixa(c, -4, yT - 26, 26, 11, 4, '#212529', false);
    c.fillStyle = olho;
    if (amigo) { circ(c, 3, yT - 20, 4, olho); circ(c, 15, yT - 20, 4, olho); }
    else {
      c.beginPath(); c.moveTo(-1, yT - 24); c.lineTo(9, yT - 20); c.lineTo(-1, yT - 17); c.fill();
      c.beginPath(); c.moveTo(21, yT - 24); c.lineTo(11, yT - 20); c.lineTo(21, yT - 17); c.fill();
    }
    c.strokeStyle = PRETO; c.lineWidth = 2;
    c.beginPath();
    if (amigo) c.arc(8, yT - 10, 5, 0.3, Math.PI - 0.3); else { c.moveTo(2, yT - 7); c.lineTo(15, yT - 7); }
    c.stroke();
    // antena
    c.beginPath(); c.moveTo(0, yT - 34); c.lineTo(-4, yT - 46); c.stroke(); circ(c, -4, yT - 47, 4, amigo ? '#80ed99' : '#ff4d6d');
    // braço da frente (o que dá o soco)
    braco(c, lw * 0.55, yT + 10, -anda * 0.4 + 0.2 - alcB * 1.4, h * 0.27 + Math.max(0, alcB) * 14, cor, a && a.tipo === 'socao' ? 14 : 11);
    // o escudo
    if (e.tipo === 'escudo' && !amigo) {
      const temGuarda = e.semGuarda <= 0;
      c.save(); c.globalAlpha = temGuarda ? 1 : 0.35;
      caixa(c, lw * 0.5 + 6, yT + 2, 14, 70, 6, temGuarda ? '#adb5bd' : '#6c757d');
      c.restore();
    } else if (e.bloqT > 0 && !amigo) {
      c.save(); c.globalAlpha = 0.5; caixa(c, lw * 0.5 + 6, yT, 10, 60, 5, '#ced4da', false); c.restore();
    }
    c.restore();
    // o aviso de que vai bater
    if (!amigo && a && a.t < a.hit && a.tipo !== 'atira') {
      c.fillStyle = '#ff006e'; c.font = 'bold ' + (26 * s) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText('!', 0, -h * s - 26);
    }
    if (!amigo && e.tonto > 0) estrelinhas(c, 0, -h * s - 18, t);
    if (!amigo && e.estado === 'mau') {   // a barra da energia dele
      const bw = 50 * s, q = Math.max(0, e.hp / T.hp);
      caixa(c, -bw / 2, -h * s - (e.tipo === 'chefe' ? 30 : 10), bw, 7, 3, 'rgba(0,0,0,0.5)', false);
      caixa(c, -bw / 2, -h * s - (e.tipo === 'chefe' ? 30 : 10), bw * q, 7, 3, '#ff4d6d', false);
    }
  }
  function shade(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, (n >> 16) - 35), g = Math.max(0, ((n >> 8) & 255) - 35), b = Math.max(0, (n & 255) - 35);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function estrelinhas(c, x, y, t) {
    c.font = '16px sans-serif'; c.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; c.fillText('⭐', x + Math.cos(a) * 18, y + Math.sin(a) * 5); }
  }

  function desenhaPecas(c, e, t) {
    const s = e.tipo === 'chefe' ? 2 : 1;
    e.pecas.forEach(function (p) {
      c.save();
      c.translate(e.x + p.ox * (s > 1 ? 1 : 1) * 1 + p.dx, -e.h + p.oy * (s > 1 ? 1 : 1) + p.dy);
      c.rotate(p.rot);
      caixa(c, -p.w / 2, -p.h / 2, p.w, p.h, 5, p.cor);
      if (p.nome === 'cabeca') { c.fillStyle = e.estado === 'monta' && e.t > 0.45 ? '#80ed99' : '#ff4d6d'; c.fillRect(-6, -4, 5, 5); c.fillRect(4, -4, 5, 5); }
      c.restore();
    });
    if (e.estado === 'monta') {
      c.font = '20px sans-serif'; c.textAlign = 'center';
      for (let i = 0; i < 4; i++) { const a = t * 6 + i * TAU / 4; c.fillText('✨', e.x + Math.cos(a) * 50 * s, -e.T.alt * 0.5 + Math.sin(a) * 30 * s); }
    }
  }

  function desenhaTiro(c, o, t) {
    const x = o.x, y = -o.h;
    if (o.tipo === 'luz') {
      c.save(); c.globalAlpha = 0.5; circ(c, x - Math.sign(o.vx) * 14, y, 10, '#fff3b0'); c.globalAlpha = 1;
      circ(c, x, y, 9, '#ffffff'); aro(c, x, y, 11, '#ffd60a', 3); c.restore();
    } else if (o.tipo === 'porca') {
      c.save(); c.translate(x, y); c.rotate(o.t * 12);
      c.fillStyle = '#6c757d'; c.beginPath();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); }
      c.closePath(); c.fill(); c.strokeStyle = PRETO; c.lineWidth = 2; c.stroke();
      circ(c, 0, 0, 4, '#343a40');
      c.restore();
    } else if (o.tipo === 'onda') {
      c.save(); c.globalAlpha = 0.8;
      c.fillStyle = '#ced4da';
      c.beginPath(); c.moveTo(x - 30, 0); c.quadraticCurveTo(x, -50 - Math.sin(t * 30) * 6, x + 30, 0); c.fill();
      c.restore();
    } else if (o.tipo === 'punho') {
      c.save(); c.translate(x, y); c.scale(Math.sign(o.vx), 1);
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.5 - i * 0.15; circ(c, -34 - i * 14, 0, 9 - i * 2, '#ffb703'); }
      c.globalAlpha = 1;
      caixa(c, -30, -10, 26, 20, 5, '#a0522d');
      circ(c, 4, 0, 18, '#8d5524'); aro(c, 4, 0, 18, PRETO, 3);
      c.restore();
    } else if (o.tipo === 'pilha') {
      c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('🔋', x, y + 12);
    }
  }

  /* ---------- a oficina ---------- */
  function desenhaOficina(c, t) {
    const W = G.W, H = G.H;
    c.fillStyle = 'rgba(20,24,40,0.82)'; c.fillRect(0, 0, W, H);
    const q = 1 - oficinaT / 2.8;
    c.save(); c.translate(W / 2, H * 0.55); c.scale(k * 1.2, k * 1.2);
    // o Zumbido deitado na oficina a ser arranjado
    caixa(c, -120, 10, 240, 22, 6, '#6c757d');
    c.save(); c.rotate(-0.08 + Math.sin(t * 6) * 0.02);
    desenhaRobo(c, { acao: null, vx: 0, passo: 0, defende: false, h: 0 }, t);
    c.restore();
    c.font = '54px sans-serif'; c.textAlign = 'center';
    c.save(); c.translate(70, -110); c.rotate(Math.sin(t * 12) * 0.6); c.fillText('🔧', 0, 0); c.restore();
    c.save(); c.translate(-70, -90); c.rotate(-Math.sin(t * 10) * 0.5); c.fillText('🔩', 0, 0); c.restore();
    c.restore();
    c.fillStyle = '#ffd60a'; c.font = 'bold ' + Math.round(clamp(W * 0.06, 22, 40)) + 'px sans-serif'; c.textAlign = 'center';
    c.fillText('🔧 NA OFICINA 🔧', W / 2, sa.t + H * 0.18);
    caixa(c, W / 2 - 120, sa.t + H * 0.18 + 18, 240, 18, 8, 'rgba(255,255,255,0.2)', false);
    caixa(c, W / 2 - 120, sa.t + H * 0.18 + 18, 240 * q, 18, 8, '#80ed99', false);
  }

  /* ---------- HUD ---------- */
  function barra(c, x, y, w, h, q, cor, ic) {
    caixa(c, x, y, w, h, h / 2, 'rgba(0,0,0,0.45)', 'rgba(255,255,255,0.8)');
    if (q > 0) caixa(c, x + 2, y + 2, (w - 4) * clamp(q, 0, 1), h - 4, (h - 4) / 2, cor, false);
    c.font = Math.round(h * 1.1) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(ic, x - h * 0.75, y + h / 2 + 1);
    c.textBaseline = 'alphabetic';
  }
  function desenhaHUD(c, t) {
    const W = G.W;
    const x0 = sa.l + 44, y0 = sa.t + 14;
    const bw = clamp(W * 0.32, 130, 260);
    // título da arena
    c.font = 'bold ' + Math.round(clamp(W * 0.032, 13, 20)) + 'px sans-serif'; c.textAlign = 'left';
    c.lineWidth = 4; c.strokeStyle = PRETO;
    const tit = 'ARENA ' + (arena + 1) + '/5 · ' + A().nome;
    c.strokeText(tit, sa.l + 16, y0 + 14); c.fillStyle = '#ffffff'; c.fillText(tit, sa.l + 16, y0 + 14);
    const q = P.energia / DIF.ENERGIA;
    barra(c, x0, y0 + 26, bw, 18, q, q > 0.5 ? '#80ed99' : q > 0.25 ? '#ffb703' : '#ff4d6d', '⚡');
    barra(c, x0, y0 + 52, bw, 14, P.super / 100, P.super >= 100 ? (Math.sin(t * 10) > 0 ? '#ffd60a' : '#ffffff') : '#ffd60a', '⭐');
    if (P.forma === 'nave' || P.bat < 100) barra(c, x0, y0 + 74, bw * 0.6, 12, P.bat / 100, '#4cc9f0', '🔋');
    // a forma de agora
    c.font = 'bold ' + Math.round(clamp(W * 0.028, 12, 17)) + 'px sans-serif'; c.textAlign = 'left';
    const fy = y0 + (P.forma === 'nave' || P.bat < 100 ? 104 : 88);
    c.strokeText(FORMA_IC[P.forma] + ' ' + FORMA_NOME[P.forma], sa.l + 16, fy);
    c.fillStyle = AMARELO; c.fillText(FORMA_IC[P.forma] + ' ' + FORMA_NOME[P.forma], sa.l + 16, fy);
    // quantos robôs maus faltam
    let faltam = 0;
    ARENAS[arena].ondas.forEach(function (o, i) { if (i > onda) faltam += o.length; });
    maus.forEach(function (e) { if (e.estado !== 'amigo') faltam++; });
    if (ondaT > 0 && onda < A().ondas.length && maus.length === 0) faltam = 0;
    let s = '';
    for (let i = 0; i < amigos.length; i++) s += '💙';
    c.font = Math.round(clamp(W * 0.03, 13, 18)) + 'px sans-serif';
    c.fillText(s + (faltam ? '  🤖×' + faltam : ''), sa.l + 16, fy + 24);
  }

  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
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
      if (b.mini) { circ(c, b.r * 0.62, -b.r * 0.62, b.r * 0.36, '#ffffff'); c.font = Math.round(b.r * 0.42) + 'px sans-serif'; c.fillText(b.mini, b.r * 0.62, -b.r * 0.6); }
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }

  function desenhaJoy(c) {
    if (festa || oficinaT > 0) return;
    const on = joy.on && joy.id !== -5;
    const cx = on ? joy.cx : joy.rx, cy = on ? joy.cy : joy.ry;
    c.save();
    c.globalAlpha = on ? 0.5 : 0.22;
    circ(c, cx, cy, joy.R, '#ffffff');
    c.globalAlpha = on ? 0.85 : 0.4;
    circ(c, cx + joy.dx * joy.R * 0.6, cy + joy.dy * joy.R * 0.6, joy.R * 0.42, '#ffd60a');
    c.restore();
  }

  function desenhaFesta(c, t) {
    const W = G.W, H = G.H;
    c.save();
    c.textAlign = 'center';
    c.font = 'bold ' + Math.round(clamp(W * 0.07, 24, 52)) + 'px sans-serif';
    c.lineWidth = 6; c.strokeStyle = PRETO;
    const y = sa.t + H * 0.42 + Math.sin(t * 3) * 6;
    c.strokeText('🏆 GANHÁMOS! 🏆', W / 2, y); c.fillStyle = '#ffd60a'; c.fillText('🏆 GANHÁMOS! 🏆', W / 2, y);
    c.font = 'bold ' + Math.round(clamp(W * 0.035, 14, 24)) + 'px sans-serif';
    c.strokeText('Todos os robôs ficaram amigos do Zumbido!', W / 2, y + 40); c.fillStyle = '#ffffff'; c.fillText('Todos os robôs ficaram amigos do Zumbido!', W / 2, y + 40);
    c.restore();
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      arena: arena, nomeArena: A().nome, onda: onda, festa: !!festa, oficina: +oficinaT.toFixed(1), ganha: +ganhaT.toFixed(1),
      P: { x: Math.round(P.x), h: Math.round(P.h), forma: P.forma, energia: Math.round(P.energia), super: Math.round(P.super), bat: Math.round(P.bat), face: P.face, acao: P.acao ? P.acao.tipo : null, defende: P.defende },
      maus: maus.map(function (e) { return e.tipo + ':' + e.estado + ':' + Math.max(0, e.hp).toFixed(1) + '@' + Math.round(e.x); }),
      amigos: amigos.length,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      k: +k.toFixed(2), chaoY: Math.round(chaoY), sa: sa,
      stats: stats
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    // nomes dos botões: a, b, def, salta, trans, super, denovo
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99); },
    joy: function (dx, dy) { if (dx == null) { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; } else { joy.on = true; joy.id = -5; joy.cx = joy.rx; joy.cy = joy.ry; joy.dx = dx; joy.dy = dy; } },
    forma: function (f) { transforma(f); return P.forma; },
    arena: function (n) { comecaArena(n); return A().nome; },
    vai: function (x) { P.x = x; camx = x; },
    energia: function (n) { P.energia = n; if (n <= 0) vaiOficina(); return P.energia; },
    superCheio: function () { P.super = 100; },
    // acaba a onda de agora (desmonta todos os robôs maus)
    desmontaTodos: function () { maus.forEach(function (e) { if (e.estado === 'espera' || e.estado === 'entra') { e.estado = 'mau'; e.x = clamp(e.alvoX, 40, L - 40); } if (e.estado === 'mau') { e.hp = 0; desmonta(e); } }); },
    ganhaArena: function () { maus = []; onda = A().ondas.length - 1; ondaT = 0; ganhaArena(); return arena; },
    invencivel: function () { P.inv = 9999; }
  };

  G.scenes.zumbido = S;
})();
