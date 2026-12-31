/* Cena — O PILOTO DE MOTAS (ficheiro motas.js), pedido do Isaac (2026-12-16).

   "Nós somos uma pessoa e temos vistas e temos moto de corrida e de montanhas. Saltamos pelas
   montanhas e podemos entrar em corridas."

   Como ficou:
   - Somos um PILOTO: uma pessoa com capacete e fato, desenhada por nós (sem marcas).
   - DUAS MOTAS (botão com a mota seguinte): 🏍️ MOTA DE CORRIDA (rápida e baixinha, boa no alcatrão,
     o piloto deita-se nas curvas) e 🏔️ MOTA DE MONTANHA (pneus de pitons e suspensão alta, boa na
     terra). Com 3 taças de ouro aparece a ⚡ MOTA RELÂMPAGO, boa em todo o lado.
   - 🎥 VISTAS: de lado (a melhor para os saltos), de trás (estrada a vir para nós, com curvas) e de cima.
   - O MUNDO é um caminho comprido: a estrada da cidade, as montanhas (subidas, descidas e rampas),
     a pista grande e a montanha gigante com saltos enormes.
   - TRUQUES: ⬆ salto, 🐴 cavalinho (no chão e no ar) e 🔄 pirueta no ar. Os truques enchem o 💨 TURBO.
     Se aterrar torto, o piloto cai, levanta-se logo e diz "Estou bem!". Ninguém se magoa.
   - CORRIDAS: 4 bandeiras 🏁 pelo mundo. Ao chegar a uma, carrega-se na 🏁 e começa a corrida contra
     3 pilotos. No fim há PÓDIO e taça 🏆 para o 1.º. Pode-se perder: 🔁 tenta-se outra vez.
   - As taças, as cores desbloqueadas e a mota escolhida ficam guardadas (localStorage 'motasDados').
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação ---------- */
  const DIF = {
    GRAV: 1500, ACEL: 430, TRAVA: 950, SALTO: 470, SALTO_MT: 560,
    FLIP_T: 0.6, CAI_ANG: 1.05, CAI_T: 1.7, TURBO_GASTA: 30, TURBO_T: 1.6, TURBO_X: 1.42,
    LANE: 95
  };
  const MOTAS = {
    corrida: { nome: 'MOTA DE CORRIDA', ic: '🏍️', asfalto: 640, terra: 360, salto: DIF.SALTO },
    montanha: { nome: 'MOTA DE MONTANHA', ic: '🏔️', asfalto: 500, terra: 570, salto: DIF.SALTO_MT },
    super: { nome: 'MOTA RELÂMPAGO', ic: '⚡', asfalto: 660, terra: 600, salto: DIF.SALTO_MT }
  };
  const CORES = [
    { nome: 'VERMELHA', c: '#e63946', c2: '#8d0a14' },
    { nome: 'AZUL', c: '#1d6fe0', c2: '#0b2e6b' },
    { nome: 'VERDE', c: '#2a9d8f', c2: '#14524a' },
    { nome: 'AMARELA', c: '#ffc300', c2: '#9a6b00' },
    { nome: 'ROXA', c: '#8e44ec', c2: '#3c1470' },
    { nome: 'LARANJA', c: '#ff7b00', c2: '#8a3c00' },
    { nome: 'PRETA', c: '#2b2d42', c2: '#000000' }
  ];
  const L = 54000;
  const ZONAS = [
    { id: 'cidade', a: 0, b: 13000, nome: 'A ESTRADA DA CIDADE', solo: 'asfalto', ic: '🏙️', ceu: ['#5bc0eb', '#cdeffd'], relva: '#57cc99', relva2: '#38a3a5', longe: '#8ecae6' },
    { id: 'montanha', a: 13000, b: 27000, nome: 'AS MONTANHAS', solo: 'terra', ic: '🏔️', ceu: ['#48cae4', '#e0fbfc'], relva: '#6a994e', relva2: '#386641', longe: '#7d8597' },
    { id: 'pista', a: 27000, b: 40000, nome: 'A PISTA GRANDE', solo: 'asfalto', ic: '🏁', ceu: ['#4ea8de', '#d8f3ff'], relva: '#70e000', relva2: '#38b000', longe: '#a2d2ff' },
    { id: 'gigante', a: 40000, b: L, nome: 'A MONTANHA GIGANTE', solo: 'terra', ic: '🗻', ceu: ['#5e60ce', '#c8b6ff'], relva: '#90a955', relva2: '#4f772d', longe: '#e9ecef' }
  ];
  const CORRIDAS = [
    { id: 'cidade', nome: 'CORRIDA DA CIDADE', ini: 900, fim: 12300, mota: 'corrida', skill: [0.9, 0.86, 0.81] },
    { id: 'montanha', nome: 'CORRIDA DAS MONTANHAS', ini: 13500, fim: 26300, mota: 'montanha', skill: [0.97, 0.92, 0.86] },
    { id: 'pista', nome: 'GRANDE PRÉMIO DA PISTA', ini: 27500, fim: 39300, mota: 'corrida', skill: [1.03, 0.97, 0.9] },
    { id: 'gigante', nome: 'OS SALTOS GIGANTES', ini: 40500, fim: 53300, mota: 'montanha', skill: [1.04, 0.98, 0.92] }
  ];
  const RIVAIS = [
    { nome: 'RITA RAIO', cor: '#ff70a6', cor2: '#9d174d', cap: '#ffffff' },
    { nome: 'TÓ TROVÃO', cor: '#38b000', cor2: '#1b5e20', cap: '#ffd60a' },
    { nome: 'LEO LINCE', cor: '#ff9f1c', cor2: '#9a4c00', cap: '#3a86ff' }
  ];
  const VISTAS = ['lado', 'tras', 'cima'];
  const NOMEVISTA = { lado: 'DE LADO', tras: 'DE TRÁS', cima: 'DE CIMA' };
  const PRETO = '#1b1b1e';
  const ESC_T = 0.66;   // o tamanho das motas vistas de trás

  let tempo, falaT, stats, sa, P, vista, camx, camy, k, chaoY, dados, zonaAtual, avisoT;
  let corrida, podio, parts, textos, dicas, viraT;
  let botoes, joy, held, just, toques;

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.6;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function texto(t, x, y, cor, grande) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.3, cor: cor || '#ffffff', g: grande ? 1.5 : 1 }); }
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
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fillStyle = cor; c.fill(); }
  function linha(c, x1, y1, x2, y2, cor, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = cor; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }
  function angDif(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
  function zonaDe(x) { for (let i = 0; i < ZONAS.length; i++) if (x < ZONAS[i].b) return ZONAS[i]; return ZONAS[ZONAS.length - 1]; }
  function soloDe(x) { return zonaDe(x).solo; }
  function hexMix(a, b, q) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(lerp(pa >> 16, pb >> 16, q)), g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, q)), bl = Math.round(lerp(pa & 255, pb & 255, q));
    return '#' + [r, g, bl].map(function (v) { return v.toString(16).padStart(2, '0'); }).join('');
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

  /* ---------- os dados guardados ---------- */
  function lerDados() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem('motasDados') || 'null'); } catch (e) { d = null; }
    d = d || {};
    return { tacas: d.tacas || {}, cor: d.cor || 0, mota: d.mota || 'corrida', vistos: d.vistos || 2 };
  }
  function guardaDados() { try { localStorage.setItem('motasDados', JSON.stringify(dados)); } catch (e) { /* sem guardar */ } }
  function ouros() { let n = 0; for (const k2 in dados.tacas) if (dados.tacas[k2] === 1) n++; return n; }
  function coresAbertas() { return Math.min(CORES.length, 2 + ouros() + (ouros() >= 4 ? 1 : 0)); }
  function temSuper() { return ouros() >= 3; }

  /* =====================================================================
     O TERRENO (alturas a cada 8 unidades; y para cima)
     ===================================================================== */
  const DXT = 8, NT = Math.ceil(L / DXT) + 2;
  const TER = new Float32Array(NT), RAMPA = new Uint8Array(NT);
  const RAMPAS = [];
  (function constroi() {
    function janela(x, a, b) {
      const m = 260;
      const e = clamp((x - a + m) / (2 * m), 0, 1), d = clamp((b + m - x) / (2 * m), 0, 1);
      const s = function (q) { return q * q * (3 - 2 * q); };
      return s(e) * s(d);
    }
    function fz(id, x) {
      if (id === 'cidade') return 40 * Math.sin(x / 900) + 12 * Math.sin(x / 330);
      if (id === 'montanha') return 170 + 150 * Math.sin((x - 13000) / 480 - 1.2) + 45 * Math.sin(x / 170);
      if (id === 'pista') return 30;
      return 380 + 250 * Math.sin((x - 40000) / 620 - 1.4) + 60 * Math.sin(x / 210);
    }
    for (let i = 0; i < NT; i++) {
      const x = i * DXT;
      let h = 0, w = 0;
      ZONAS.forEach(function (z) { const q = janela(x, z.a, z.b); h += q * fz(z.id, x); w += q; });
      TER[i] = w > 0 ? h / w : 0;
    }
    // as rampas: sobem em curva e acabam num degrau (é aí que se salta)
    function rampa(x0, len, alt) {
      RAMPAS.push({ x: x0, len: len, alt: alt });
      for (let i = Math.floor(x0 / DXT); i * DXT <= x0 + len + 48; i++) {
        const x = i * DXT;
        if (x < x0) continue;
        let add;
        if (x <= x0 + len) add = alt * Math.pow((x - x0) / len, 1.6);
        else add = alt * Math.max(0, 1 - (x - x0 - len) / 48);
        TER[i] += add;
        if (x <= x0 + len) RAMPA[i] = 1;
      }
    }
    // as rampas espalhadas pelas zonas (sempre iguais)
    let sr = 11;
    function r() { sr = (sr * 16807) % 2147483647; return sr / 2147483647; }
    ZONAS.forEach(function (z) {
      const passo = z.id === 'cidade' ? 2600 : z.id === 'pista' ? 2200 : z.id === 'montanha' ? 700 : 820;
      for (let x = z.a + 1200; x < z.b - 600; x += passo * (0.8 + r() * 0.4)) {
        if (z.id === 'cidade' || z.id === 'pista') rampa(Math.round(x), 90 + r() * 30, 30 + r() * 14);
        else if (z.id === 'montanha') rampa(Math.round(x), 120 + r() * 30, 55 + r() * 30);
        else rampa(Math.round(x), 190 + r() * 40, 110 + r() * 45);
      }
    });
  })();
  function alt(x) {
    const f = clamp(x, 0, L) / DXT, i = Math.floor(f), q = f - i;
    return TER[i] + (TER[Math.min(NT - 1, i + 1)] - TER[i]) * q;
  }
  function declive(x) { return (alt(x + 4) - alt(x - 4)) / 8; }
  function eRampa(x) { const i = Math.round(clamp(x, 0, L) / DXT); return RAMPA[i] === 1; }
  // as curvas (só se veem de trás e de cima)
  function curva(x) { return 0.0011 * Math.sin(x / 520) + 0.0006 * Math.sin(x / 233 + 1); }
  function lat(x) { return 150 * Math.sin(x / 700) + 60 * Math.sin(x / 260 + 2); }
  function latD(x) { return (lat(x + 5) - lat(x - 5)) / 10; }

  /* ---------- a paisagem (sempre igual) ---------- */
  const OBJ = [];
  (function paisagem() {
    let s = 7;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (let x = 120; x < L; x += 90 + r() * 120) {
      const z = zonaDe(x), lado = r() < 0.5 ? -1 : 1, u = lado * (200 + r() * 260);
      let tipo;
      if (z.id === 'cidade') tipo = r() < 0.45 ? 'casa' : r() < 0.6 ? 'arvore' : 'poste';
      else if (z.id === 'montanha') tipo = r() < 0.6 ? 'pinheiro' : 'rocha';
      else if (z.id === 'pista') tipo = r() < 0.4 ? 'bancada' : r() < 0.6 ? 'pneus' : 'bandeirola';
      else tipo = r() < 0.55 ? 'pinheiro' : r() < 0.7 ? 'rocha' : 'neve';
      OBJ.push({ x: x, u: u, tipo: tipo, cor: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f4a261'][Math.floor(r() * 5)] });
    }
  })();

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    tempo = 0; falaT = 0; avisoT = 0; viraT = 0;
    dados = lerDados();
    if (dados.mota === 'super' && !temSuper()) dados.mota = 'corrida';
    dados.cor = clamp(dados.cor, 0, coresAbertas() - 1);
    vista = 'lado';
    stats = { tempo: 0, saltos: 0, piruetas: 0, cavalinhos: 0, quedas: 0, corridas: 0, vitorias: 0, turbos: 0, vistas: 0, trocas: 0, estrelas: 0, ar: 0 };
    sa = seguro();
    held = {}; just = {}; toques = {};
    joy = { on: false, id: null, cx: 0, cy: 0, dx: 0, dy: 0, R: 70, rx: 0, ry: 0 };
    botoes = []; parts = []; textos = []; dicas = {};
    corrida = null; podio = null;
    P = novoPiloto(260, 0.25, dados.mota);
    camx = P.x; camy = P.y;
    zonaAtual = zonaDe(P.x).id;
    layout();
    ligaToques();
    banner('🏍️ O PILOTO DE MOTAS 🏔️', 2600);
    diz('Eu sou o piloto! Vamos dar uma volta de mota!', true);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function novoPiloto(x, u, mota) {
    return {
      x: x, y: alt(x), v: 0, vy: 0, u: u, face: 1, ar: false, rot: 0, mota: mota,
      flip: false, flipAc: 0, flipsSalto: 0, cav: 0, cavAr: false, turbo: 30, turboT: 0,
      caido: 0, caidoRot: 0, roda: 0, inclina: 0, tempoAr: 0, eu: true
    };
  }
  function corPiloto() { const c = CORES[dados.cor]; return { cor: c.c, cor2: c.c2, cap: '#ffffff', risca: c.c }; }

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
    if (podio) { toques[id] = { tipo: 'tap' }; return; }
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
  function carregou(n) {
    const I = G.input, j = (I && I.just) || {};
    const teclas = { salta: 'fire', cav: 'horn', flip: 'chama', turbo: 'desliza', vista: 'campo' };
    if (just[n]) return true;
    if (teclas[n] && j[teclas[n]]) return true;
    if (n === 'salta' && vista === 'lado' && j.jump) return true;
    return false;
  }
  function segura(n) {
    const I = G.input, h = (I && I.held) || {};
    if (held[n]) return true;
    if (n === 'cav') return !!h.horn;
    if (n === 'flip') return !!h.chama;
    return false;
  }
  function volante() {
    if (joy.on) return { x: joy.dx, y: joy.dy };
    const I = G.input, h = (I && I.held) || {};
    return { x: (h.right ? 1 : 0) - (h.left ? 1 : 0), y: (h.down ? 1 : 0) - (h.up ? 1 : 0) };
  }

  /* ---------- os botões ---------- */
  function bandeiraPerto() {
    if (corrida || podio) return null;
    for (let i = 0; i < CORRIDAS.length; i++) if (Math.abs(P.x - CORRIDAS[i].ini) < 190 && !P.ar) return i;
    return null;
  }
  function proximaMota() {
    const ord = temSuper() ? ['corrida', 'montanha', 'super'] : ['corrida', 'montanha'];
    return ord[(ord.indexOf(P.mota) + 1) % ord.length];
  }
  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H;
    const R = clamp(Math.min(W, H) * 0.08, 34, 52), d = R * 2.35, rp = R * 0.74;
    const fx = W - sa.r - 16 - R, fy = H - sa.b - 16 - R;
    const out = [];
    if (podio) {
      if (podio.t > 1.2) {
        out.push({ nome: 'denovo', x: W / 2 - R * 1.6, y: H - sa.b - 24 - R, r: R * 1.1, ic: '🔁', cor: '#2a9d8f', pisca: podio.lugar > 1 });
        out.push({ nome: 'segue', x: W / 2 + R * 1.6, y: H - sa.b - 24 - R, r: R * 1.1, ic: '➡️', cor: '#3a86ff', pisca: podio.lugar === 1 });
      }
    } else {
      out.push({ nome: 'salta', ic: '⬆', cor: '#2a9d8f', x: fx, y: fy, r: R * 1.1 });
      out.push({ nome: 'cav', ic: '🐴', cor: '#e63946', x: fx - d, y: fy, r: R, ativo: P.cav > 0.3 || P.cavAr });
      out.push({ nome: 'flip', ic: '🔄', cor: '#7b2cbf', x: fx, y: fy - d, r: R, ativo: P.flip, apagado: !P.ar });
      out.push({ nome: 'turbo', ic: '💨', cor: '#f77f00', x: fx - d, y: fy - d, r: R, carga: P.turbo / DIF.TURBO_GASTA, ativo: P.turboT > 0, apagado: P.turbo < DIF.TURBO_GASTA });
      // a fila dos botões pequenos: vistas, trocar de mota e a cor
      const yp = fy - d * 1.5 - rp;
      out.push({ nome: 'vista', ic: '🎥', cor: '#3d405b', x: fx, y: yp, r: rp });
      if (!corrida) {
        out.push({ nome: 'mota', ic: MOTAS[proximaMota()].ic, mini: '🔄', cor: '#5a189a', x: fx - rp * 2.3, y: yp, r: rp });
        out.push({ nome: 'cor', ic: '🎨', cor: CORES[dados.cor].c, x: fx - rp * 4.6, y: yp, r: rp });
      }
      const bi = bandeiraPerto();
      if (bi != null) out.push({ nome: 'corrida', ic: '🏁', cor: '#ffb703', x: deitado ? W * 0.62 : W / 2, y: deitado ? H * 0.36 : H * 0.25, r: R * 1.35, pisca: true, rotulo: 'CORRIDA!' });
    }
    botoes = out;
    joy.R = clamp(Math.min(W, H) * 0.13, 52, 80);
    joy.rx = sa.l + 24 + joy.R; joy.ry = H - sa.b - 24 - joy.R;
    k = clamp(Math.min(W, H) / 430, 0.62, 1.35);
    chaoY = deitado ? H * 0.64 : H * 0.54;
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt; stats.tempo += dt;
    if (falaT > 0) falaT -= dt;
    if (avisoT > 0) avisoT -= dt;
    layout();

    if (podio) {
      podio.t += dt;
      if (Math.random() < dt * 8) confetes(G.W * rnd(0.1, 0.9), -10);
      if (carregou('denovo')) { const i = podio.i; podio = null; comecaCorrida(i); }
      else if (carregou('segue')) { podio = null; corrida = null; P.v = 0; diz('Vamos passear outra vez!', true); }
      atualizaParts(dt);
      just = {};
      return;
    }

    if (carregou('vista')) {
      vista = VISTAS[(VISTAS.indexOf(vista) + 1) % VISTAS.length];
      stats.vistas++; sfx('clic');
      banner('🎥 VISTA ' + NOMEVISTA[vista], 1200);
    }
    if (!corrida && carregou('mota')) trocaMota(proximaMota());
    if (!corrida && carregou('cor')) {
      dados.cor = (dados.cor + 1) % coresAbertas(); guardaDados(); sfx('pop');
      banner('🎨 MOTA ' + CORES[dados.cor].nome + (coresAbertas() < CORES.length ? '  (ganha 🏆 para mais cores)' : ''), 1500);
    }
    if (carregou('corrida')) { const bi = bandeiraPerto(); if (bi != null) comecaCorrida(bi); }

    // a corrida
    if (corrida) atualizaCorrida(dt);

    const pode = !corrida || corrida.fase !== 'conta';
    controla(P, dt, pode);
    fisica(P, dt);
    truques(dt);
    if (corrida) corrida.rivais.forEach(function (o) { pilotoIA(o, dt); fisica(o, dt); });

    // a zona nova
    const z = zonaDe(P.x);
    if (z.id !== zonaAtual && !podio && !(corrida && corrida.fase === 'fim')) {
      zonaAtual = z.id;
      banner(z.ic + ' ' + z.nome, 2000);
      if (!corrida) {
        const boa = z.solo === 'terra' ? 'montanha' : 'corrida';
        if (P.mota !== boa && P.mota !== 'super') diz(z.solo === 'terra' ? 'Terra! Aqui é melhor a mota de montanha.' : 'Estrada! Aqui é melhor a mota de corrida.', true);
      }
    }
    // a bandeira de uma corrida ali à frente
    const bi = bandeiraPerto();
    if (bi != null && !dicas['b' + bi]) { dicas['b' + bi] = 1; diz('Uma corrida! Carrega na bandeira!', true); banner('🏁 ' + CORRIDAS[bi].nome + '! Carrega na 🏁', 2400); }

    atualizaParts(dt);
    if (G.audio && G.audio.engineSet) G.audio.engineSet(P.caido > 0 ? 0 : clamp(Math.abs(P.v) / 900 + (P.turboT > 0 ? 0.25 : 0), 0, 1));

    // a câmara (de lado): vai um bocadinho à frente da mota
    const alvoX = P.x + P.face * Math.min(G.W * 0.18 / k, 220) * clamp(Math.abs(P.v) / 400, 0, 1);
    camx += (alvoX - camx) * Math.min(1, dt * 4);
    const alvoY = Math.max(P.y - 40, alt(P.x));
    camy += (alvoY - camy) * Math.min(1, dt * 3.5);
    just = {};
  };

  function trocaMota(m) {
    P.mota = m; dados.mota = m; guardaDados(); stats.trocas++;
    sfx('vroom');
    banner(MOTAS[m].ic + ' ' + MOTAS[m].nome, 1500);
    diz(m === 'corrida' ? 'Mota de corrida! Rápida no alcatrão!' : m === 'montanha' ? 'Mota de montanha! Boa para a terra e os saltos!' : 'A mota relâmpago!', true);
    for (let i = 0; i < 14; i++) parts.push({ x: P.x + rnd(-50, 50), y: P.y + rnd(0, 80), vx: rnd(-90, 90), vy: rnd(40, 200), t: 0, vida: rnd(0.4, 0.8), r: rnd(3, 7), cor: '#ffffff', grav: true });
  }

  // o volante: acelerar, travar, virar e mudar de faixa
  function controla(o, dt, pode) {
    const m = MOTAS[o.mota];
    const vmax = (soloDe(o.x) === 'terra' ? m.terra : m.asfalto) * (o.turboT > 0 ? DIF.TURBO_X : 1) * (o.cav > 0.5 && !o.ar ? 1.06 : 1);
    let acel = 0, lado = 0;
    if (pode && o.caido <= 0) {
      const vo = volante();
      if (vista === 'lado') {
        acel = Math.abs(vo.x) > 0.18 ? vo.x : 0;
        lado = Math.abs(vo.y) > 0.35 ? vo.y * 0.6 : 0;
        if (acel !== 0 && Math.sign(acel) !== o.face && Math.abs(o.v) < 40 && !o.ar) { o.face = Math.sign(acel); sfx('re'); }
        acel = acel * o.face;   // agora: + é para a frente
      } else {
        acel = vo.y < -0.2 ? -vo.y : vo.y > 0.35 ? -vo.y : 0;
        lado = Math.abs(vo.x) > 0.15 ? vo.x : 0;
        if (vista === 'cima' || vista === 'tras') { /* ok */ }
        // para trás muito tempo parado: dá a volta
        if (acel < -0.3 && Math.abs(o.v) < 40 && !o.ar) {
          viraT += dt;
          if (viraT > 0.35) { viraT = 0; o.face = -o.face; o.v = 0; sfx('re'); banner('↩️ DEMOS A VOLTA', 900); }
        } else viraT = 0;
      }
      if (o.turboT > 0) acel = Math.max(acel, 1);
    }
    if (o.caido > 0) { o.v *= Math.max(0, 1 - dt * 6); return; }
    const vf = o.v * o.face;   // velocidade para a frente
    if (!o.ar) {
      let alvo = acel > 0 ? acel * vmax : 0;
      if (acel < 0) alvo = 0;
      let nv = vf;
      if (alvo > nv) nv = Math.min(alvo, nv + DIF.ACEL * (o.turboT > 0 ? 2 : 1) * dt);
      else if (acel < 0) nv = Math.max(0, nv - DIF.TRAVA * dt);
      else nv = Math.max(alvo, nv - (nv > vmax ? 500 : 140) * dt);
      // a subir custa, a descer ajuda
      nv -= declive(o.x) * o.face * 300 * dt;
      o.v = Math.max(-60, nv) * o.face;
    }
    o.u = clamp(o.u + lado * dt * 2.2, -1, 1);
    o.inclina = lerp(o.inclina, lado * 0.45 + (vista === 'tras' ? curva(o.x) * o.face * 170 * clamp(Math.abs(o.v) / 500, 0, 1) : 0), Math.min(1, dt * 6));
  }

  // as leis da mota (para nós e para os outros pilotos)
  function fisica(o, dt) {
    o.roda += o.v * dt / 18;
    if (o.caido > 0) {
      o.caido -= dt;
      if (!o.ar) o.y = alt(o.x);
      if (o.caido <= 0) {
        o.rot = Math.atan(declive(o.x) * o.face);
        if (o.eu) { banner('👍 ESTOU BEM!', 1200); diz('Estou bem! Vamos outra vez!', true); sfx('hop'); }
      }
    }
    if (o.turboT > 0) o.turboT -= dt;
    const x0 = o.x;
    o.x = clamp(o.x + o.v * dt, 40, L - 40);
    if (o.x === 40 || o.x === L - 40) {
      if (o.eu && avisoT <= 0 && Math.abs(o.v) > 30) { avisoT = 2.5; banner('🚧 Fim do caminho! Dá a volta ↩️', 1800); }
      o.v = 0;
    }
    if (!o.ar) {
      const g = alt(o.x);
      const vy = (g - alt(x0)) / Math.max(dt, 1e-4);
      // a crista de uma rampa ou de um monte: se o chão foge, voamos
      const prev = o.y + o.vy * dt;
      if (prev > g + 3 && Math.abs(o.v) > 120) {
        o.ar = true; o.y = prev; o.tempoAr = 0; o.flipsSalto = 0;
        if (o.eu) { stats.saltos++; if (o.vy > 250) sfx('whoosh'); }
      } else {
        o.y = g; o.vy = vy;
        if (o.caido <= 0) o.rot = lerp(o.rot, Math.atan(declive(o.x) * o.face) + o.cav * 0.5, Math.min(1, dt * 12));
      }
    } else {
      o.tempoAr += dt;
      o.vy -= DIF.GRAV * dt;
      o.y += o.vy * dt;
      if (!o.flip && o.caido <= 0) {
        const alvo = clamp(Math.atan2(o.vy, Math.max(120, Math.abs(o.v))) * 0.6, -0.7, 0.7);
        o.rot = lerp(o.rot, alvo, Math.min(1, dt * 3));
      }
      const g = alt(o.x);
      if (o.y <= g) aterra(o, g);
    }
  }

  function aterra(o, g) {
    o.y = g; o.ar = false;
    const chao = Math.atan(declive(o.x) * o.face);
    const d = Math.abs(angDif(o.rot, chao));
    const tAr = o.tempoAr;
    if (o.caido <= 0 && d > DIF.CAI_ANG) {
      // caiu! levanta-se logo, sem se magoar
      o.caido = DIF.CAI_T; o.caidoRot = o.rot; o.flip = false; o.flipAc = 0; o.v *= 0.2; o.vy = 0;
      if (o.eu) { stats.quedas++; sfx('poof'); diz('Ups! Caí, mas não faz mal!', true); }
      poeira(o.x, g, 16, '#c9a227');
      return;
    }
    o.flip = false; o.flipAc = 0;
    o.vy = 0; o.v *= 0.97;
    poeira(o.x, g, tAr > 0.5 ? 12 : 5, soloDe(o.x) === 'terra' ? '#b08968' : '#ced4da');
    if (o.eu) {
      if (tAr > 0.35) sfx('kick');
      if (o.flipsSalto > 0) {
        const n = o.flipsSalto;
        o.turbo = Math.min(100, o.turbo + 40 * n);
        stats.piruetas += n;
        estrelas(n);
        banner(n > 1 ? '🔄 PIRUETA ×' + n + '! 🤩' : '🔄 PIRUETA! 💨 turbo', 1400);
        texto('+💨', o.x, g + 120, '#ffb703', true);
        if (n > 1) diz('Uau! Pirueta dupla!', true); else diz('Pirueta!');
        sfx('tada');
      } else if (o.cavAr) {
        o.turbo = Math.min(100, o.turbo + 15);
        texto('🐴 +💨', o.x, g + 120, '#ffb703');
      } else if (tAr > 0.8) {
        texto('Grande salto!', o.x, g + 120, '#ffffff');
        o.turbo = Math.min(100, o.turbo + 10);
      }
      o.cavAr = false;
    }
    o.flipsSalto = 0;
  }

  // os truques do piloto: salto, cavalinho, pirueta e turbo
  function truques(dt) {
    if (P.caido > 0 || (corrida && corrida.fase === 'conta')) { P.cav = Math.max(0, P.cav - dt * 4); return; }
    if (carregou('salta') && !P.ar) {
      P.ar = true; P.vy = Math.max(P.vy, 0) + MOTAS[P.mota].salto; P.tempoAr = 0; P.flipsSalto = 0; P.y += 2;
      stats.saltos++; sfx('boing');
    }
    const cav = segura('cav');
    if (!P.ar) {
      P.cav = clamp(P.cav + (cav && Math.abs(P.v) > 60 ? dt * 3 : -dt * 4), 0, 1);
      if (P.cav > 0.6) {
        P.turbo = Math.min(100, P.turbo + 9 * dt);
        if (!dicas.cav) { dicas.cav = 1; stats.cavalinhos++; diz('Cavalinho! A roda da frente no ar!'); }
      } else if (P.cav < 0.2) dicas.cav = 0;
    } else {
      P.cav = Math.max(0, P.cav - dt * 3);
      if (cav && P.tempoAr > 0.15 && !P.cavAr) { P.cavAr = true; stats.cavalinhos++; banner('🐴 CAVALINHO NO AR!', 1000); sfx('whee'); }
    }
    if (P.ar && carregou('flip') && !P.flip) { P.flip = true; P.flipAc = 0; sfx('whoosh'); }
    if (P.flip) {
      const w = TAU / DIF.FLIP_T * dt;
      P.rot += w; P.flipAc += w;
      if (P.flipAc >= TAU) {
        P.flipAc -= TAU; P.flipsSalto++; P.rot -= TAU;
        if (!segura('flip')) { P.flip = false; P.flipAc = 0; }
      }
    } else if (!P.ar && carregou('flip') && !dicas.flipChao) {
      dicas.flipChao = 1; banner('🔄 A pirueta faz-se no AR! Salta primeiro ⬆', 1800);
    }
    if (carregou('turbo')) {
      if (P.turbo >= DIF.TURBO_GASTA && P.turboT <= 0) {
        P.turbo -= DIF.TURBO_GASTA; P.turboT = DIF.TURBO_T; stats.turbos++;
        sfx('vroom'); banner('💨 TURBO!', 900);
      } else if (P.turbo < DIF.TURBO_GASTA) { banner('💨 Faz truques para encher o turbo!', 1500); }
    }
  }

  /* =====================================================================
     AS CORRIDAS
     ===================================================================== */
  function comecaCorrida(i) {
    const C = CORRIDAS[i];
    podio = null;
    if (P.mota !== C.mota) { P.mota = C.mota; banner(MOTAS[C.mota].ic + ' Para esta corrida: ' + MOTAS[C.mota].nome, 1800); }
    const lanes = [-0.78, -0.26, 0.26, 0.78];
    P.x = C.ini; P.y = alt(C.ini); P.v = 0; P.vy = 0; P.ar = false; P.face = 1; P.u = lanes[2]; P.caido = 0; P.flip = false; P.rot = 0; P.turboT = 0;
    P.turbo = Math.max(P.turbo, 30);
    camx = P.x; camy = P.y;
    const rivais = RIVAIS.map(function (R, j) {
      const o = novoPiloto(C.ini, lanes[j === 2 ? 3 : j], C.mota);
      o.eu = false; o.nome = R.nome; o.cor = R.cor; o.cor2 = R.cor2; o.cap = R.cap; o.skill = C.skill[j]; o.ritmo = rnd(0, TAU);
      return o;
    });
    corrida = { i: i, C: C, fase: 'conta', t: 0, rivais: rivais, chegada: [], ultimo: 4 };
    stats.corridas++;
    sfx('apito');
    diz('Atenção! Três, dois, um...', true);
  }
  function lugarDe(o) {
    if (!corrida) return 1;
    const todos = [P].concat(corrida.rivais);
    let n = 1;
    todos.forEach(function (q) {
      if (q === o) return;
      const iq = corrida.chegada.indexOf(q), io = corrida.chegada.indexOf(o);
      if (iq >= 0 && (io < 0 || iq < io)) n++;
      else if (iq < 0 && io < 0 && q.x > o.x) n++;
    });
    return n;
  }
  function atualizaCorrida(dt) {
    const R = corrida;
    R.t += dt;
    if (R.fase === 'conta') {
      P.v = 0;
      const n = 3 - Math.floor(R.t);
      if (n !== R.ultimo && n >= 1) { R.ultimo = n; sfx('beep'); }
      if (R.t >= 3) { R.fase = 'corre'; R.t = 0; sfx('apito'); banner('🏁 JÁ!', 900); diz('Já!', true); }
      return;
    }
    // quem passou a meta?
    [P].concat(R.rivais).forEach(function (o) {
      if (o.x >= R.C.fim && R.chegada.indexOf(o) < 0) {
        R.chegada.push(o);
        if (o === P) {
          R.fase = 'fim'; R.t = 0;
          R.lugar = R.chegada.length;
          if (R.lugar === 1) { sfx('golo'); banner('🏆 GANHASTE! 🏆', 2200); diz('Ganhei! Sou o primeiro!', true); }
          else { sfx('tada'); banner('🏁 Chegaste em ' + R.lugar + '.º lugar!', 2200); diz(R.lugar === 4 ? 'Quase! Vamos tentar outra vez!' : 'Boa! Fiquei em ' + R.lugar + '.º lugar!', true); }
          for (let i = 0; i < 40; i++) confetes(G.W * rnd(0, 1), -10);
        }
      }
    });
    if (R.fase === 'corre') {
      const l = lugarDe(P);
      if (R.lugarAntes && l < R.lugarAntes) { sfx('pop'); texto('ULTRAPASSEI!', P.x, P.y + 140, '#80ed99'); }
      R.lugarAntes = l;
    }
    if (R.fase === 'fim' && R.t > 2.4) abrePodio();
  }
  function abrePodio() {
    const R = corrida;
    const ordem = R.chegada.slice();
    R.rivais.slice().sort(function (a, b) { return b.x - a.x; }).forEach(function (o) { if (ordem.indexOf(o) < 0) ordem.push(o); });
    const lugar = ordem.indexOf(P) + 1;
    const antes = dados.tacas[R.C.id] || 9;
    const abertasAntes = coresAbertas(), superAntes = temSuper();
    if (lugar < antes) dados.tacas[R.C.id] = lugar;
    guardaDados();
    if (lugar === 1) { stats.vitorias++; estrelas(antes === 1 ? 2 : 5); }
    else if (lugar <= 3) estrelas(1);
    const cp = corPiloto();
    podio = {
      t: 0, i: R.i, lugar: lugar, nome: R.C.nome,
      gente: ordem.map(function (o) { return o === P ? { nome: 'EU', cor: cp.cor, cor2: cp.cor2, cap: cp.cap, risca: cp.risca, eu: true } : { nome: o.nome, cor: o.cor, cor2: o.cor2, cap: o.cap, risca: o.cor }; }),
      novaCor: coresAbertas() > abertasAntes ? CORES[coresAbertas() - 1] : null,
      novaMota: !superAntes && temSuper()
    };
    corrida = null;
    P.v = 0; P.turboT = 0;
    if (podio.novaMota) setTimeout(function () { if (podio) diz('Uma mota nova! A mota relâmpago!', true); }, 1800);
    else if (podio.novaCor) setTimeout(function () { if (podio) diz('Uma cor nova para a mota!', true); }, 1800);
  }

  // os outros pilotos: aceleram, saltam as rampas sozinhos e às vezes fazem piruetas
  function pilotoIA(o, dt) {
    const R = corrida;
    if (R.fase === 'conta') { o.v = 0; return; }
    const m = MOTAS[o.mota];
    let vmax = (soloDe(o.x) === 'terra' ? m.terra : m.asfalto) * o.skill;
    if (o.x >= R.C.fim) vmax *= 0.35;                       // depois da meta vão devagar
    else {
      const gap = o.x - P.x;
      if (gap > 700) vmax *= 0.9; else if (gap < -700) vmax *= 1.07;   // ninguém fica muito para trás
      vmax *= 1 + 0.03 * Math.sin(R.t * 0.8 + o.ritmo);
    }
    if (o.caido > 0) { o.v *= Math.max(0, 1 - dt * 6); return; }
    if (!o.ar) {
      let nv = o.v;
      if (nv < vmax) nv = Math.min(vmax, nv + DIF.ACEL * dt); else nv = Math.max(vmax, nv - 300 * dt);
      nv -= declive(o.x) * 300 * dt;
      o.v = Math.max(0, nv);
    }
    if (o.ar && !o.flip && o.tempoAr < 0.08 && o.vy > 430 && Math.random() < 0.5) { o.flip = true; o.flipAc = 0; }
    if (o.flip) {
      const w = TAU / DIF.FLIP_T * dt;
      o.rot += w; o.flipAc += w;
      if (o.flipAc >= TAU) { o.flip = false; o.flipAc = 0; o.rot -= TAU; }
    }
    // os outros mudam de faixa devagarinho para não ficarem atrás uns dos outros
    o.u = clamp(o.u + Math.sin(R.t * 0.5 + o.ritmo) * dt * 0.15, -0.95, 0.95);
  }

  /* ---------- partículas ---------- */
  function poeira(x, y, n, cor) {
    for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-30, 30), y: y + rnd(0, 10), vx: rnd(-160, 160), vy: rnd(40, 220), t: 0, vida: rnd(0.35, 0.8), r: rnd(3, 8), cor: cor, grav: true });
  }
  function confetes(sx, sy) {
    parts.push({ ecra: true, x: sx, y: sy, vx: rnd(-40, 40), vy: rnd(80, 200), t: 0, vida: rnd(2, 3.5), r: rnd(4, 8), cor: ['#ffd60a', '#4cc9f0', '#f72585', '#80ed99', '#ff9f1c'][Math.floor(rnd(0, 5))], rodar: rnd(0, TAU) });
  }
  function atualizaParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.t > p.vida) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt;
      if (p.ecra) { p.y += p.vy * dt; p.rodar += dt * 5; }
      else { p.y += p.vy * dt; if (p.grav) p.vy -= 700 * dt; }
    }
    for (let i = textos.length - 1; i >= 0; i--) { textos[i].age += dt; if (textos[i].age > textos[i].life) textos.splice(i, 1); }
    if (P.turboT > 0 && Math.random() < dt * 30) parts.push({ x: P.x - P.face * 55, y: P.y + 25, vx: -P.face * rnd(60, 160), vy: rnd(-20, 40), t: 0, vida: 0.35, r: rnd(4, 9), cor: Math.random() < 0.5 ? '#ffb703' : '#fb5607', fogo: true });
  }

  /* =====================================================================
     DESENHAR — o piloto e as motas
     ===================================================================== */
  // a roda (com pitons na mota de montanha)
  function roda(c, x, y, r, fase, pitons) {
    circ(c, x, y, r, '#141414');
    if (pitons) {
      c.fillStyle = '#141414';
      for (let i = 0; i < 14; i++) {
        const a = fase + i * TAU / 14;
        c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a); c.fillRect(-2.5, -3.5, 5, 7); c.restore();
      }
    }
    circ(c, x, y, r * 0.62, '#adb5bd');
    circ(c, x, y, r * 0.5, '#495057');
    c.strokeStyle = '#ced4da'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = fase + i * TAU / 3;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); c.stroke();
    }
    circ(c, x, y, r * 0.15, '#e9ecef');
  }
  // o capacete visto de lado (viseira escura à frente)
  function capacete(c, x, y, r, cor, risca) {
    circ(c, x, y, r, cor);
    if (risca) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = risca; c.fillRect(x - r, y - r * 0.55, r * 2, r * 0.4); c.restore(); }
    c.beginPath(); c.arc(x, y, r, -0.6, 0.7); c.lineTo(x + r * 0.2, y + r * 0.2); c.closePath(); c.fillStyle = '#1d3557'; c.fill();
    c.beginPath(); c.arc(x, y, r, -0.5, -0.1); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.stroke();
    linha(c, x - r * 0.9, y - r * 0.15, x + r * 0.2, y - r * 0.95, 'rgba(255,255,255,0.75)', 3);
  }
  // a mota e o piloto, vistos de lado. o: {mota, cor, cor2, cap, rot, face, roda, cav, cavAr, turboT}
  function motaLado(c, o, t) {
    const m = o.mota, mt = m === 'montanha';
    const cor = o.cor, cor2 = o.cor2, cap = o.cap;
    c.save();
    c.scale(o.face, 1);
    c.rotate(-o.rot);
    // rodas
    const R = mt ? 21 : 17, wb = mt ? 41 : 42;
    const yR = -R - (mt ? 4 : 0);
    if (o.turboT > 0) {
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.7 - i * 0.2; circ(c, -wb - 22 - i * 14 + Math.sin(t * 40 + i) * 3, yR - 18, 9 - i * 2, i ? '#fb5607' : '#ffd166'); }
      c.globalAlpha = 1;
    }
    roda(c, -wb, -R, R, o.roda, mt);
    roda(c, wb, -R, R, o.roda, mt);
    if (mt) {
      // suspensão alta (garfo comprido) e o amortecedor de trás
      linha(c, wb, -R, wb - 14, -74, '#adb5bd', 6);
      linha(c, wb, -R, wb - 14, -74, '#e9ecef', 2);
      linha(c, -wb, -R, -8, -50, '#6c757d', 6);
      c.strokeStyle = '#ffd60a'; c.lineWidth = 3;
      c.beginPath(); for (let i = 0; i <= 6; i++) { const q = i / 6; c.lineTo(lerp(-wb + 6, -12, q) + (i % 2 ? 4 : -4), lerp(-R - 6, -48, q)); } c.stroke();
      // quadro fininho e alto
      c.fillStyle = cor;
      c.beginPath(); c.moveTo(-30, -56); c.lineTo(22, -62); c.lineTo(30, -70); c.lineTo(10, -48); c.lineTo(-14, -42); c.closePath(); c.fill();
      c.strokeStyle = PRETO; c.lineWidth = 2; c.stroke();
      // guarda-lamas altos
      c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(wb - 30, -66); c.quadraticCurveTo(wb + 10, -64, wb + 26, -48); c.lineTo(wb + 18, -50); c.quadraticCurveTo(wb, -58, wb - 26, -60); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-26, -60); c.lineTo(-wb - 26, -56); c.lineTo(-wb - 20, -50); c.lineTo(-24, -52); c.closePath(); c.fillStyle = cor; c.fill(); c.stroke();
      // número
      circ(c, wb - 12, -66, 7, '#ffffff'); c.fillStyle = PRETO; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('1', wb - 12, -63);
      // guiador
      linha(c, wb - 16, -76, wb - 22, -84, PRETO, 4);
    } else {
      // mota de corrida: baixinha, carenagem a cobrir tudo
      linha(c, wb, -R, wb - 10, -50, '#adb5bd', 5);
      linha(c, -wb, -R, -6, -26, '#6c757d', 6);
      c.fillStyle = cor;
      c.beginPath();
      c.moveTo(-wb - 14, -46); c.lineTo(-20, -44); c.lineTo(10, -38); c.lineTo(34, -46); c.lineTo(wb + 14, -40);
      c.lineTo(wb + 6, -24); c.lineTo(10, -16); c.lineTo(-18, -18); c.lineTo(-32, -34); c.closePath(); c.fill();
      c.strokeStyle = PRETO; c.lineWidth = 2; c.stroke();
      // vidro da frente
      c.fillStyle = 'rgba(170,220,255,0.85)';
      c.beginPath(); c.moveTo(24, -46); c.lineTo(38, -60); c.lineTo(44, -46); c.closePath(); c.fill();
      // risca e número
      c.fillStyle = cor2; c.fillRect(-10, -34, 40, 5);
      if (m === 'super') { c.fillStyle = '#ffd60a'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText('⚡', 6, -22); }
      else { circ(c, 18, -28, 7, '#ffffff'); c.fillStyle = PRETO; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('1', 18, -25); }
      // escape
      caixa(c, -wb - 6, -30, 26, 7, 3, '#adb5bd', false);
    }
    // o piloto (fato inteiro, botas, luvas e capacete)
    if (o.semPiloto) { c.restore(); return; }
    const cv = o.cav || 0;
    if (mt) {
      // de pé nos poisa-pés (pose de montanha)
      const ag = o.ar ? 0.1 : 0;
      const pe = [-2, -38], joelho = [10, -58 + ag * 30], anca = [-6, -72], ombro = [6 - cv * 8, -98], cab = [14 - cv * 10, -110], mao = [wb - 20, -82];
      linha(c, pe[0], pe[1], joelho[0], joelho[1], '#343a40', 9);
      linha(c, joelho[0], joelho[1], anca[0], anca[1], '#343a40', 10);
      caixa(c, pe[0] - 6, pe[1] - 4, 16, 9, 3, PRETO, false);
      linha(c, anca[0], anca[1], ombro[0], ombro[1], cor2, 16);
      linha(c, anca[0] + 2, anca[1] - 4, ombro[0] + 2, ombro[1] + 4, cor, 4);
      linha(c, ombro[0], ombro[1], mao[0], mao[1], cor2, 7);
      circ(c, mao[0], mao[1], 4.5, PRETO);
      capacete(c, cab[0], cab[1], 13, cap, o.risca);
      // pala do capacete de motocross
      c.fillStyle = cap; c.beginPath(); c.moveTo(cab[0] + 4, cab[1] - 10); c.lineTo(cab[0] + 20, cab[1] - 6); c.lineTo(cab[0] + 10, cab[1] - 3); c.closePath(); c.fill();
    } else {
      // deitado na mota de corrida
      const anca = [-14, -50], joelho = [6, -36], pe = [-6, -24], ombro = [14 - cv * 10, -64 - cv * 6], cab = [26 - cv * 12, -72 - cv * 8], mao = [32, -52];
      linha(c, pe[0], pe[1], joelho[0], joelho[1], '#343a40', 8);
      linha(c, joelho[0], joelho[1], anca[0], anca[1], '#343a40', 10);
      caixa(c, pe[0] - 8, pe[1] - 3, 15, 8, 3, PRETO, false);
      linha(c, anca[0], anca[1], ombro[0], ombro[1], cor2, 16);
      linha(c, anca[0] + 2, anca[1] - 3, ombro[0] + 1, ombro[1] + 3, cor, 4);
      linha(c, ombro[0], ombro[1], mao[0], mao[1], cor2, 6);
      circ(c, mao[0], mao[1], 4.5, PRETO);
      capacete(c, cab[0], cab[1], 13, cap, o.risca);
    }
    c.restore();
  }
  // a mota vista de trás (s = escala, inc = inclinação nas curvas)
  function motaTras(c, x, y, s, o, inc, t) {
    const mt = o.mota === 'montanha';
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(inc);
    // sombra
    c.globalAlpha = 0.3; c.beginPath(); c.ellipse(0, 0, 30, 7, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1;
    const rh = mt ? 44 : 34, rw = mt ? 15 : 17;
    // pneu de trás
    caixa(c, -rw / 2, -rh, rw, rh, 6, '#141414', false);
    if (mt) { c.fillStyle = '#343a40'; for (let i = 0; i < 6; i++) c.fillRect(-rw / 2 - 2, -rh + 4 + i * 7, rw + 4, 3); }
    if (o.turboT > 0) { circ(c, -14, -rh * 0.7, 8 + Math.sin(t * 40) * 2, '#ffd166'); circ(c, -14, -rh * 0.7, 5, '#fb5607'); }
    // escape
    caixa(c, -20, -rh * 0.75, 8, 14, 3, '#adb5bd', false);
    // guarda-lamas e matrícula
    const yb = mt ? -rh - 24 : -rh - 10;
    caixa(c, -18, yb, 36, mt ? 26 : 16, 6, o.cor, PRETO);
    caixa(c, -9, yb + 3, 18, 8, 2, '#ffffff', false);
    c.fillStyle = '#ff4d6d'; c.fillRect(-15, yb + 1, 6, 4); c.fillRect(9, yb + 1, 6, 4);
    // o piloto de costas
    const yc = yb - (mt ? 6 : 2);
    if (mt) {
      linha(c, -10, yc + 10, -14, yc + 34, o.cor2, 8); linha(c, 10, yc + 10, 14, yc + 34, o.cor2, 8);
      caixa(c, -16, yc - 40, 32, 46, 10, o.cor2, PRETO); linha(c, 0, yc - 36, 0, yc + 2, o.cor, 4);
      linha(c, -14, yc - 34, -34, yc - 18, o.cor, 7); linha(c, 14, yc - 34, 34, yc - 18, o.cor, 7);
      circ(c, -34, yc - 18, 4, PRETO); circ(c, 34, yc - 18, 4, PRETO);
      linha(c, -38, yc - 20, 38, yc - 20, PRETO, 3);
      circ(c, 0, yc - 52, 14, o.cap); linha(c, 0, yc - 66, 0, yc - 40, o.risca || '#ffffff', 5);
    } else {
      linha(c, -12, yc + 6, -22, yc + 22, o.cor2, 8); linha(c, 12, yc + 6, 22, yc + 22, o.cor2, 8);
      caixa(c, -17, yc - 24, 34, 30, 10, o.cor2, PRETO); linha(c, 0, yc - 20, 0, yc + 2, o.cor, 4);
      linha(c, -14, yc - 18, -26, yc - 10, o.cor, 7); linha(c, 14, yc - 18, 26, yc - 10, o.cor, 7);
      circ(c, -26, yc - 10, 4, PRETO); circ(c, 26, yc - 10, 4, PRETO);
      circ(c, 0, yc - 34, 14, o.cap); linha(c, 0, yc - 48, 0, yc - 22, o.risca || '#ffffff', 5);
    }
    c.restore();
  }
  // a mota vista de cima (o nariz para cima no ecrã)
  function motaCima(c, x, y, s, ang, o) {
    const mt = o.mota === 'montanha';
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(ang);
    caixa(c, -6, -50, 12, 22, 5, '#141414', false);
    caixa(c, -7, 26, 14, 24, 5, '#141414', false);
    if (mt) { c.fillStyle = '#343a40'; for (let i = 0; i < 4; i++) { c.fillRect(-9, -48 + i * 5, 18, 2); c.fillRect(-10, 28 + i * 5, 20, 2); } }
    caixa(c, -13, -32, 26, 62, 10, o.cor, PRETO);
    linha(c, -26, -28, 26, -28, PRETO, 4);
    // o piloto: ombros, braços e capacete
    c.beginPath(); c.ellipse(0, 4, 20, 12, 0, 0, TAU); c.fillStyle = o.cor2; c.fill(); c.strokeStyle = PRETO; c.lineWidth = 2; c.stroke();
    linha(c, -16, 0, -24, -26, o.cor, 6); linha(c, 16, 0, 24, -26, o.cor, 6);
    circ(c, 0, -4, 12, o.cap); if (o.risca) linha(c, 0, -15, 0, 7, o.risca, 4);
    c.beginPath(); c.arc(0, -4, 12, -2.4, -0.7); c.lineWidth = 4; c.strokeStyle = '#1d3557'; c.stroke();
    if (o.turboT > 0) { circ(c, 0, 58, 7, '#ffd166'); circ(c, 0, 64, 5, '#fb5607'); }
    c.restore();
  }
  // uma pessoa de pé (no pódio e quando cai), com capacete na mão ou na cabeça
  function pessoa(c, x, y, s, g, t, acena) {
    c.save(); c.translate(x, y); c.scale(s, s);
    linha(c, -7, 0, -6, -28, g.cor2, 9); linha(c, 7, 0, 6, -28, g.cor2, 9);
    caixa(c, -13, -4, 12, 6, 2, PRETO, false); caixa(c, 1, -4, 12, 6, 2, PRETO, false);
    caixa(c, -13, -62, 26, 38, 8, g.cor, PRETO);
    const br = acena ? Math.sin(t * 8) * 0.4 : 0;
    linha(c, -12, -56, -24, -78 + br * 10, g.cor, 7); linha(c, 12, -56, 24, -40, g.cor, 7);
    circ(c, -24, -78 + br * 10, 4, PRETO); circ(c, 24, -40, 4, PRETO);
    capacete(c, 0, -74, 13, g.cap, g.risca);
    c.restore();
  }

  /* =====================================================================
     DESENHAR — cena
     ===================================================================== */
  S.draw = function (c, t) {
    if (G.real) G.real.segue(camx * k, -camy * k);      // as texturas do chão andam com o mundo
    if (podio) { desenhaPodio(c, t); desenhaBotoes(c, t); desenhaPartsEcra(c); return; }
    if (vista === 'tras') desenhaTras(c, t);
    else if (vista === 'cima') desenhaCima(c, t);
    else desenhaLado(c, t);
    desenhaHUD(c, t);
    if (corrida && corrida.fase === 'conta') desenhaConta(c, t);
    desenhaBotoes(c, t);
    desenhaJoy(c);
    desenhaPartsEcra(c);
  };
  function aparencia(o) {
    if (o.eu) { const cp = corPiloto(); return { mota: o.mota, cor: cp.cor, cor2: cp.cor2, cap: cp.cap, risca: cp.risca, rot: o.rot, face: o.face, roda: o.roda, cav: o.cav, ar: o.ar, turboT: o.turboT }; }
    return { mota: o.mota, cor: o.cor, cor2: o.cor2, cap: o.cap, risca: o.cor, rot: o.rot, face: o.face, roda: o.roda, cav: 0, ar: o.ar, turboT: 0 };
  }

  /* ---------- DE LADO ---------- */
  function ceu(c, W, H, z, ate) {
    const g = c.createLinearGradient(0, 0, 0, ate);
    g.addColorStop(0, z.ceu[0]); g.addColorStop(1, z.ceu[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, ate + 2);
  }
  function desenhaLado(c, t) {
    const W = G.W, H = G.H, z = zonaDe(P.x);
    ceu(c, W, H, z, H);
    // montanhas lá ao longe (andam devagar)
    for (let camada = 0; camada < 2; camada++) {
      const par = camada ? 0.35 : 0.15, base = chaoY - (camada ? 30 : 90) * k - (camy - 100) * k * 0.1;
      c.fillStyle = camada ? hexMix(z.longe, '#ffffff', 0.15) : hexMix(z.longe, '#ffffff', 0.45);
      c.beginPath(); c.moveTo(0, H);
      for (let sx = -20; sx <= W + 20; sx += 20) {
        const wx = (sx - W / 2) / k + camx * par;
        const hh = (z.id === 'gigante' || z.id === 'montanha' ? 220 : 90) * (0.5 + 0.5 * Math.sin(wx / (camada ? 230 : 410) + camada * 3)) + 40 * Math.sin(wx / 97);
        c.lineTo(sx, base - hh * k);
      }
      c.lineTo(W + 20, H); c.closePath(); c.fill();
      if (z.id === 'gigante' && camada === 0) { /* picos com neve */ }
    }
    const sx0 = function (x) { return W / 2 + (x - camx) * k; };
    const sy0 = function (y) { return chaoY - (y - camy) * k; };
    const x0 = camx - W / 2 / k - 40, x1 = camx + W / 2 / k + 40;
    // a paisagem por trás da estrada
    OBJ.forEach(function (o) { if (o.u > 0 && o.x > x0 - 100 && o.x < x1 + 100) objetoLado(c, o, sx0(o.x), sy0(alt(o.x)) - 4 * k, k * 0.8, t); });
    // as bandeiras de partida e as metas
    CORRIDAS.forEach(function (C, i) {
      if (C.ini > x0 - 200 && C.ini < x1 + 200) arcoLado(c, sx0(C.ini), sy0(alt(C.ini)), k, '🏁 PARTIDA', dados.tacas[C.id], t, false);
      if (C.fim > x0 - 200 && C.fim < x1 + 200) arcoLado(c, sx0(C.fim), sy0(alt(C.fim)), k, 'META', null, t, true);
    });
    // o chão
    c.beginPath(); c.moveTo(sx0(x0), H + 10);
    for (let x = x0; x <= x1; x += DXT) c.lineTo(sx0(x), sy0(alt(x)));
    c.lineTo(sx0(x1), H + 10); c.closePath();
    c.fillStyle = z.solo === 'terra' ? '#9c6644' : z.relva2; c.fill();
    // a camada de cima (relva / alcatrão / terra) por zonas
    for (let x = x0; x < x1; x += DXT) {
      const zz = zonaDe(x), ra = eRampa(x);
      c.beginPath(); c.moveTo(sx0(x), sy0(alt(x))); c.lineTo(sx0(x + DXT), sy0(alt(x + DXT)));
      c.strokeStyle = ra ? '#c68b59' : zz.solo === 'terra' ? '#7f5539' : '#343a40';
      c.lineWidth = 16 * k; c.lineCap = 'butt'; c.stroke();
      if (!ra && zz.solo === 'asfalto' && Math.floor(x / 64) % 2 === 0) {
        c.beginPath(); c.moveTo(sx0(x), sy0(alt(x)) - 1); c.lineTo(sx0(x + DXT), sy0(alt(x + DXT)) - 1);
        c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
      }
      if (!ra && zz.solo === 'terra') { c.beginPath(); c.moveTo(sx0(x), sy0(alt(x)) - 7 * k); c.lineTo(sx0(x + DXT), sy0(alt(x + DXT)) - 7 * k); c.strokeStyle = zz.relva; c.lineWidth = 4 * k; c.stroke(); }
    }
    // as rampas com setas
    RAMPAS.forEach(function (r) {
      if (r.x + r.len < x0 || r.x > x1) return;
      const xm = r.x + r.len * 0.7;
      c.fillStyle = '#ffd60a'; c.font = 'bold ' + Math.round(18 * k) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText('⬆', sx0(xm), sy0(alt(xm)) + 20 * k);
      // o suporte de madeira por baixo do salto
      linha(c, sx0(r.x + r.len), sy0(alt(r.x + r.len)), sx0(r.x + r.len), sy0(alt(r.x + r.len + 60)), '#7f5539', 5 * k);
    });
    // os outros pilotos (mais pequenos quando estão na faixa de trás)
    const gente = corrida ? corrida.rivais.slice() : [];
    gente.push(P);
    gente.sort(function (a, b) { return b.u - a.u; });
    gente.forEach(function (o) {
      const s = k * (1 - o.u * 0.08), yo = -o.u * 10 * k;
      sombraLado(c, sx0(o.x), sy0(alt(o.x)) + yo, s, o.y - alt(o.x));
      c.save(); c.translate(sx0(o.x), sy0(o.y) + yo); c.scale(s, s);
      if (o.caido > 0) caidoLado(c, o, t);
      else motaLado(c, aparencia(o), t);
      c.restore();
      if (!o.eu && corrida) nomeSobre(c, sx0(o.x), sy0(o.y) + yo - 125 * s, o.nome, o.cor);
    });
    // partículas e textos no mundo
    desenhaPartsMundo(c, function (x, y) { return [sx0(x), sy0(y)]; }, k);
  }
  function sombraLado(c, x, y, s, h) {
    c.save(); c.globalAlpha = clamp(0.35 - h / 900, 0.08, 0.35);
    c.beginPath(); c.ellipse(x, y, 55 * s * (1 - clamp(h / 800, 0, 0.5)), 6 * s, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.restore();
  }
  function caidoLado(c, o, t) {
    const a = aparencia(o), q = 1 - o.caido / DIF.CAI_T;
    // a mota deitada no chão
    c.save(); c.translate(-30 * o.face, 0); c.scale(0.9, 0.5); c.rotate(o.face * 0.1);
    const b = Object.assign({}, a); b.rot = 0; b.semPiloto = true;
    motaLado(c, b, t); c.restore();
    // o piloto rebola e depois levanta-se a dizer que está bem
    if (q < 0.45) {
      c.save(); c.translate(40 * o.face * (0.5 + q), -16); c.rotate(q * 14 * o.face);
      pessoa(c, 0, 16, 0.75, a, t, false); c.restore();
      c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText('💫', 40 * o.face, -70);
    } else {
      pessoa(c, 50 * o.face, 0, 0.8, a, t, true);
      c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.strokeStyle = PRETO; c.lineWidth = 4;
      c.strokeText('Estou bem! 👍', 50 * o.face, -88); c.fillText('Estou bem! 👍', 50 * o.face, -88);
    }
  }
  function nomeSobre(c, x, y, nome, cor) {
    c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
    const w = c.measureText(nome).width + 12;
    caixa(c, x - w / 2, y - 14, w, 18, 8, cor, false);
    c.fillStyle = '#ffffff'; c.fillText(nome, x, y);
  }
  function arcoLado(c, x, y, s, txt, taca, t, meta) {
    c.save(); c.translate(x, y); c.scale(s, s);
    linha(c, -10, 0, -10, -170, '#e9ecef', 8); linha(c, 10, 0, 10, -170, '#e9ecef', 8);
    // o pano xadrez lá em cima
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#111111'; c.fillRect(-48 + i * 12, -200 + j * 12, 12, 12); }
    caixa(c, -60, -232, 120, 30, 8, meta ? '#2b2d42' : '#ffb703', PRETO);
    c.fillStyle = meta ? '#ffffff' : PRETO; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText(txt, 0, -211);
    if (taca) { c.font = '26px sans-serif'; c.fillText(taca === 1 ? '🏆' : taca === 2 ? '🥈' : taca === 3 ? '🥉' : '', 0, -240); }
    c.restore();
  }
  function objetoLado(c, o, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (o.tipo === 'casa') {
      caixa(c, -50, -90, 100, 90, 4, o.cor, PRETO);
      c.fillStyle = '#9d0208'; c.beginPath(); c.moveTo(-60, -88); c.lineTo(0, -140); c.lineTo(60, -88); c.closePath(); c.fill();
      caixa(c, -12, -44, 24, 44, 3, '#7f5539', false);
      caixa(c, -40, -74, 20, 18, 2, '#caf0f8', false); caixa(c, 20, -74, 20, 18, 2, '#caf0f8', false);
    } else if (o.tipo === 'arvore') {
      linha(c, 0, 0, 0, -60, '#7f5539', 10); circ(c, 0, -80, 36, '#2d6a4f'); circ(c, -18, -66, 24, '#40916c');
    } else if (o.tipo === 'poste') {
      linha(c, 0, 0, 0, -130, '#6c757d', 5); linha(c, 0, -130, 24, -130, '#6c757d', 5); circ(c, 26, -126, 7, '#ffd166');
    } else if (o.tipo === 'pinheiro' || o.tipo === 'neve') {
      linha(c, 0, 0, 0, -30, '#7f5539', 8);
      c.fillStyle = '#2d6a4f';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-34 + i * 7, -20 - i * 34); c.lineTo(0, -70 - i * 34); c.lineTo(34 - i * 7, -20 - i * 34); c.closePath(); c.fill(); }
      if (o.tipo === 'neve') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-12, -112); c.lineTo(0, -138); c.lineTo(12, -112); c.closePath(); c.fill(); }
    } else if (o.tipo === 'rocha') {
      c.fillStyle = '#8d99ae'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-30, -34); c.lineTo(4, -48); c.lineTo(36, -22); c.lineTo(42, 0); c.closePath(); c.fill();
    } else if (o.tipo === 'bancada') {
      for (let i = 0; i < 4; i++) caixa(c, -70 + i * 6, -20 - i * 20, 140 - i * 12, 20, 2, i % 2 ? '#adb5bd' : '#dee2e6', false);
      for (let i = 0; i < 9; i++) { const px = -56 + (i % 5) * 26 + Math.floor(i / 5) * 12, py = -28 - Math.floor(i / 5) * 40 - Math.abs(Math.sin(t * 4 + i)) * 4; circ(c, px, py, 7, ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'][i % 4]); }
    } else if (o.tipo === 'pneus') {
      for (let i = 0; i < 3; i++) { circ(c, -18 + i * 18, -12, 11, '#212529'); circ(c, -18 + i * 18, -12, 5, '#6c757d'); }
      circ(c, -9, -32, 11, '#212529'); circ(c, 9, -32, 11, '#212529');
    } else {
      linha(c, 0, 0, 0, -90, '#adb5bd', 4);
      c.fillStyle = o.cor; c.beginPath(); c.moveTo(0, -90); c.lineTo(36 + Math.sin(t * 6 + o.x) * 4, -80); c.lineTo(0, -68); c.closePath(); c.fill();
    }
    c.restore();
  }

  /* ---------- DE TRÁS (pseudo-3D, com subidas, descidas e curvas) ---------- */
  function desenhaTras(c, t) {
    const W = G.W, H = G.H, deitado = W > H, z = zonaDe(P.x);
    const hy = H * (deitado ? 0.36 : 0.34), CD = 300;
    const alvoY = deitado ? H * 0.82 : H * 0.66;
    const F = deitado ? H * 1.05 : W * 1.05;
    const CH = (alvoY - hy) * CD / F;
    const camY = camy + CH + 30, camU = P.u * DIF.LANE * 0.5;
    ceu(c, W, H, z, hy);
    // montes ao longe no horizonte (mexem com as curvas)
    c.fillStyle = hexMix(z.longe, '#ffffff', 0.3);
    c.beginPath(); c.moveTo(0, hy + 2);
    const desloc = (lat(P.x) * 2 + P.x * 0.05) % 400;
    for (let sx = 0; sx <= W + 20; sx += 20) c.lineTo(sx, hy - (z.id === 'gigante' || z.id === 'montanha' ? 70 : 28) * (0.5 + 0.5 * Math.sin((sx + desloc) / 90)) * (H / 600));
    c.lineTo(W, hy + 2); c.closePath(); c.fill();
    c.fillStyle = z.relva2; c.fillRect(0, hy, W, H - hy);

    // os pontos do caminho, de perto para longe
    const passo = 22, n = 130, pts = [];
    let off = 0, dxc = 0;
    for (let i = 0; i <= n; i++) {
      const dz = -CD + 34 + i * passo, wx = P.x + P.face * dz;
      const zc = dz + CD, s = F / zc;
      dxc += curva(wx) * P.face * passo; off += dxc;
      pts.push({ wx: wx, dz: dz, s: s, Y: alt(wx), off: off });
    }
    // a estrada fica direita debaixo da mota
    const iP = Math.round((CD - 34) / passo), o0 = pts[iP].off;
    pts.forEach(function (p) { p.off -= o0; p.sx = W / 2 + (p.off - camU) * p.s; p.sy = hy + (camY - p.Y) * p.s; });
    // os bonecos e a paisagem: em que bocado do caminho ficam
    const balde = [];
    function poe(dz, f) { const i = Math.floor((dz + CD - 34) / passo); if (i >= 0 && i < n) (balde[i] = balde[i] || []).push(f); }
    const xMin = P.x - P.face * CD, xMax = P.x + P.face * (n * passo);
    const lo = Math.min(xMin, xMax), hi = Math.max(xMin, xMax);
    OBJ.forEach(function (o) { if (o.x > lo && o.x < hi) poe((o.x - P.x) * P.face, function (p, q) { objetoTras(c, o, p, q, t); }); });
    CORRIDAS.forEach(function (C) {
      [[C.ini, false], [C.fim, true]].forEach(function (a) { if (a[0] > lo && a[0] < hi) poe((a[0] - P.x) * P.face, function (p, q) { arcoTras(c, p, q, a[1] ? 'META' : '🏁 PARTIDA', a[1], dados.tacas[C.id]); }); });
    });
    RAMPAS.forEach(function (r) { const xm = r.x + r.len; if (xm > lo && xm < hi) poe((xm - P.x) * P.face, function (p, q) { if (P.face > 0) setaTras(c, p, q); }); });
    if (corrida) corrida.rivais.forEach(function (o) {
      const dz = (o.x - P.x) * P.face;
      if (dz > -CD + 60) poe(dz, function (p, q) {
        const fr = (dz - p.dz) / passo, s = lerp(p.s, q.s, fr), off = lerp(p.off, q.off, fr);
        const sx = W / 2 + (off + o.u * DIF.LANE - camU) * s, sy = hy + (camY - o.y) * s;
        const syc = hy + (camY - alt(o.x)) * s;
        c.save(); c.globalAlpha = 0.3; c.beginPath(); c.ellipse(sx, syc, 30 * s * ESC_T, 7 * s * ESC_T, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.restore();
        motaTras(c, sx, sy, s * ESC_T, aparencia(o), o.caido > 0 ? 1.2 : 0, t);
        if (s > 0.25) nomeSobre(c, sx, sy - 120 * s * ESC_T, o.nome, o.cor);
      });
    });

    // pintar de longe para perto (os montes de perto tapam o que está atrás)
    for (let i = n; i >= 1; i--) {
      const p = pts[i], q = pts[i - 1];   // p longe, q perto
      if (q.sy > p.sy + 0.2) {
        const zz = zonaDe(p.wx), riscas = Math.floor(p.wx / 140) % 2 === 0, ra = eRampa(p.wx);
        c.fillStyle = riscas ? zz.relva : zz.relva2;
        c.fillRect(0, p.sy, W, q.sy - p.sy + 1);
        const rw = 170;
        quad(c, p.sx, p.sy, rw * 1.15 * p.s, q.sx, q.sy, rw * 1.15 * q.s, zz.solo === 'terra' ? (riscas ? '#9c6644' : '#7f5539') : (riscas ? '#e63946' : '#ffffff'));
        quad(c, p.sx, p.sy - 1, rw * p.s, q.sx, q.sy, rw * q.s, ra ? (riscas ? '#c68b59' : '#a47148') : zz.solo === 'terra' ? (riscas ? '#b08968' : '#a07a5a') : (riscas ? '#495057' : '#444b52'));
        if (zz.solo === 'asfalto' && riscas && !ra) quad(c, p.sx, p.sy - 1, 5 * p.s, q.sx, q.sy, 5 * q.s, '#ffffff');
      }
      if (balde[i - 1]) balde[i - 1].forEach(function (f) { f(pts[i - 1], pts[i]); });
    }
    // eu (a mota no meio, mais acima quando salto)
    const sP = F / CD;
    const syChao = hy + (camY - alt(P.x)) * sP, syP = hy + (camY - P.y) * sP;
    const sxP = W / 2 + (P.u * DIF.LANE - camU) * sP;
    c.save(); c.globalAlpha = 0.35; c.beginPath(); c.ellipse(sxP, syChao, 34 * sP * ESC_T, 8 * sP * ESC_T, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.restore();
    const a = aparencia(P);
    let inc = P.inclina + (P.flip ? Math.sin(P.flipAc) * 0.5 : 0);
    if (P.caido > 0) inc = 1.3 * (P.caido / DIF.CAI_T > 0.5 ? 1 : (P.caido / DIF.CAI_T) * 2);
    motaTras(c, sxP, syP, sP * ESC_T * (P.flip ? 1 + Math.sin(P.flipAc / 2) * 0.15 : 1), a, inc, t);
    if (P.flip) { c.font = Math.round(40 * sP * ESC_T) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('🔄', sxP + 60 * sP * ESC_T, syP - 110 * sP * ESC_T); }
    if (P.caido > 0) falaBolha(c, sxP, syP - 150 * sP * ESC_T, P.caido / DIF.CAI_T > 0.5 ? 'Ups! 💫' : 'Estou bem! 👍');
    desenhaPartsTras(c, sxP, syP, sP * ESC_T);
  }
  function quad(c, x1, y1, w1, x2, y2, w2, cor) {
    c.fillStyle = cor;
    c.beginPath(); c.moveTo(x1 - w1, y1); c.lineTo(x1 + w1, y1); c.lineTo(x2 + w2, y2 + 0.5); c.lineTo(x2 - w2, y2 + 0.5); c.closePath(); G.real.raso = true; c.fill(); G.real.raso = false;
  }
  function noCaminho(p, q, u) { return { x: p.sx + u * p.s, y: p.sy, s: p.s }; }
  function objetoTras(c, o, p, q, t) {
    const a = noCaminho(p, q, o.u);
    if (a.s < 0.05 || a.x < -300 || a.x > G.W + 300) return;
    objetoLado(c, o, a.x, a.y, a.s * 0.9, t);
  }
  function arcoTras(c, p, q, txt, meta, taca) {
    const s = p.s, x = p.sx, y = p.sy;
    linha(c, x - 200 * s, y, x - 200 * s, y - 190 * s, '#e9ecef', Math.max(2, 9 * s));
    linha(c, x + 200 * s, y, x + 200 * s, y - 190 * s, '#e9ecef', Math.max(2, 9 * s));
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#111111'; c.fillRect(x + (-200 + i * 25) * s, y + (-215 + j * 13) * s, 25 * s + 1, 13 * s + 1); }
    caixa(c, x - 90 * s, y - 250 * s, 180 * s, 34 * s, 8 * s, meta ? '#2b2d42' : '#ffb703', false);
    c.fillStyle = meta ? '#ffffff' : PRETO; c.font = 'bold ' + Math.max(6, Math.round(20 * s)) + 'px sans-serif'; c.textAlign = 'center';
    c.fillText(txt + (taca === 1 ? ' 🏆' : ''), x, y - 226 * s);
  }
  function setaTras(c, p, q) {
    c.fillStyle = '#ffd60a'; c.font = 'bold ' + Math.max(6, Math.round(60 * p.s)) + 'px sans-serif'; c.textAlign = 'center';
    c.fillText('⬆', p.sx, p.sy - 10 * p.s);
  }
  function falaBolha(c, x, y, txt) {
    c.font = 'bold 18px sans-serif'; c.textAlign = 'center';
    const w = c.measureText(txt).width + 20;
    caixa(c, x - w / 2, y - 22, w, 32, 14, '#ffffff', PRETO);
    c.fillStyle = PRETO; c.fillText(txt, x, y);
  }

  /* ---------- DE CIMA ---------- */
  function desenhaCima(c, t) {
    const W = G.W, H = G.H, deitado = W > H;
    const kc = clamp(Math.min(W, H) / 560, 0.55, 1.2) * (deitado ? 0.9 : 1);
    const by = H * (deitado ? 0.66 : 0.6);
    const camU = P.u * DIF.LANE * 0.4;
    const passo = 14;
    const xa = P.x - P.face * (H - by + 60) / kc, xb = P.x + P.face * (by + 60) / kc;
    const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
    const sxOf = function (x, u) { return W / 2 + (lat(x) - lat(P.x) + u - camU) * kc; };
    const syOf = function (x) { return by - (x - P.x) * P.face * kc; };
    for (let x = Math.floor(lo / passo) * passo; x <= hi; x += passo) {
      const zz = zonaDe(x), h = alt(x), y1 = syOf(x), y2 = syOf(x + passo);
      const top = Math.min(y1, y2), hh = Math.abs(y2 - y1) + 1;
      // a relva mais clara lá no alto dos montes
      c.fillStyle = hexMix(Math.floor(x / 140) % 2 ? zz.relva : hexMix(zz.relva, '#000000', 0.08), '#ffffff', clamp(h / 900, 0, 0.45));
      c.fillRect(0, top, W, hh);
      // as linhas de nível (mostram os montes vistos de cima)
      if (Math.floor(h / 45) !== Math.floor(alt(x + passo) / 45)) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, top, W, 2); }
      const cx = sxOf(x, 0), rw = 150 * kc, ra = eRampa(x);
      c.fillStyle = zz.solo === 'terra' ? '#7f5539' : (Math.floor(x / 140) % 2 ? '#e63946' : '#ffffff');
      c.fillRect(cx - rw * 1.13, top, rw * 2.26, hh);
      c.fillStyle = ra ? '#c68b59' : hexMix(zz.solo === 'terra' ? '#b08968' : '#495057', '#ffffff', clamp(h / 1600, 0, 0.2));
      c.fillRect(cx - rw, top, rw * 2, hh);
      if (ra) { c.fillStyle = '#a47148'; for (let i = -3; i <= 3; i++) c.fillRect(cx + i * rw / 3.5 - 2, top, 4, hh); }
      else if (zz.solo === 'asfalto' && Math.floor(x / 60) % 2 === 0) { c.fillStyle = '#ffffff'; c.fillRect(cx - 3, top, 6, hh); }
    }
    // setas nas rampas, arcos de partida e meta
    RAMPAS.forEach(function (r) { const xm = r.x + r.len * 0.5; if (xm > lo && xm < hi) { c.fillStyle = '#ffd60a'; c.font = 'bold ' + Math.round(34 * kc) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(sxOf(xm, 0), syOf(xm)); if (P.face < 0) c.rotate(Math.PI); c.fillText('⬆', 0, 0); c.restore(); c.textBaseline = 'alphabetic'; } });
    CORRIDAS.forEach(function (C) {
      [[C.ini, '🏁 PARTIDA'], [C.fim, 'META']].forEach(function (a) {
        if (a[0] < lo || a[0] > hi) return;
        const y = syOf(a[0]), cx = sxOf(a[0], 0), rw = 150 * kc * 1.13;
        for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#111111'; c.fillRect(cx - rw + i * rw / 6, y - 8 * kc + j * 8 * kc, rw / 6 + 1, 8 * kc + 1); }
        c.fillStyle = '#ffffff'; c.strokeStyle = PRETO; c.lineWidth = 4; c.font = 'bold ' + Math.round(16 * kc) + 'px sans-serif'; c.textAlign = 'left';
        c.strokeText(a[1], cx + rw + 8, y + 6); c.fillText(a[1], cx + rw + 8, y + 6);
      });
    });
    // a paisagem vista de cima
    OBJ.forEach(function (o) {
      if (o.x < lo || o.x > hi) return;
      const x = sxOf(o.x, o.u), y = syOf(o.x);
      if (x < -60 || x > W + 60) return;
      objetoCima(c, o, x, y, kc, t);
    });
    // os pilotos (no ar ficam maiores e a sombra afasta-se)
    const gente = corrida ? corrida.rivais.slice() : [];
    gente.push(P);
    gente.forEach(function (o) {
      const x = sxOf(o.x, o.u * DIF.LANE), y = syOf(o.x), h = o.y - alt(o.x);
      const s = kc * (1 + clamp(h / 380, 0, 0.8));
      c.save(); c.globalAlpha = 0.3; c.beginPath(); c.ellipse(x + h * kc * 0.25, y + h * kc * 0.15, 18 * kc, 44 * kc, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.restore();
      let ang = Math.atan(latD(o.x)) * P.face * (o.face === P.face ? 1 : -1) + (o.face === P.face ? 0 : Math.PI);
      ang += o.eu ? (o.inclina || 0) * 0.6 : 0;
      if (o.caido > 0) ang += (1 - o.caido / DIF.CAI_T) * TAU * 1.5;
      motaCima(c, x, y, s, ang, aparencia(o));
      if (o.eu && o.flip) { c.font = Math.round(34 * kc) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('🔄', x + 50 * kc, y - 40 * kc); }
      if (o.eu && o.caido > 0) falaBolha(c, x, y - 70 * kc, o.caido / DIF.CAI_T > 0.5 ? 'Ups! 💫' : 'Estou bem! 👍');
      if (!o.eu) nomeSobre(c, x, y - 60 * kc, o.nome, o.cor);
    });
    desenhaPartsMundo(c, function (x, y) { return [sxOf(x, P.u * DIF.LANE), syOf(x)]; }, kc, true);
  }
  function objetoCima(c, o, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (o.tipo === 'casa') { caixa(c, -40, -34, 80, 68, 4, '#9d0208', PRETO); linha(c, -40, 0, 40, 0, '#6a040f', 4); }
    else if (o.tipo === 'arvore') { circ(c, 0, 0, 32, '#2d6a4f'); circ(c, -8, -8, 18, '#40916c'); }
    else if (o.tipo === 'pinheiro' || o.tipo === 'neve') { circ(c, 0, 0, 26, '#1b4332'); circ(c, 0, 0, 16, '#2d6a4f'); if (o.tipo === 'neve') circ(c, 0, 0, 8, '#ffffff'); }
    else if (o.tipo === 'rocha') { c.fillStyle = '#8d99ae'; c.beginPath(); c.moveTo(-30, -10); c.lineTo(-6, -28); c.lineTo(26, -12); c.lineTo(20, 20); c.lineTo(-22, 22); c.closePath(); c.fill(); }
    else if (o.tipo === 'bancada') { caixa(c, -30, -70, 60, 140, 4, '#adb5bd', PRETO); for (let i = 0; i < 8; i++) circ(c, -12 + (i % 2) * 24, -56 + i * 16, 7, ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'][i % 4]); }
    else if (o.tipo === 'pneus') { for (let i = 0; i < 4; i++) { circ(c, -24 + i * 16, 0, 9, '#212529'); circ(c, -24 + i * 16, 0, 4, '#6c757d'); } }
    else if (o.tipo === 'poste') { circ(c, 0, 0, 6, '#6c757d'); circ(c, 14, 0, 9, 'rgba(255,214,102,0.6)'); }
    else { circ(c, 0, 0, 5, '#adb5bd'); c.fillStyle = o.cor; c.fillRect(0, -4, 24, 10); }
    c.restore();
  }

  /* ---------- partículas ---------- */
  function desenhaPartsMundo(c, proj, s, cima) {
    parts.forEach(function (p) {
      if (p.ecra) return;
      const a = proj(p.x, cima ? P.y : p.y);
      c.globalAlpha = clamp(1 - p.t / p.vida, 0, 1);
      circ(c, a[0], a[1] - (cima ? (p.y - P.y) * s * 0.3 : 0), p.r * s, p.cor);
    });
    c.globalAlpha = 1;
    textos.forEach(function (tx) {
      const a = proj(tx.x, cima ? P.y : tx.y);
      const y = a[1] - tx.age * 50 - (cima ? 60 : 0);
      c.globalAlpha = clamp(1.4 - tx.age / tx.life, 0, 1);
      c.font = 'bold ' + Math.round(22 * tx.g) + 'px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 5; c.strokeStyle = PRETO; c.strokeText(tx.t, a[0], y); c.fillStyle = tx.cor; c.fillText(tx.t, a[0], y);
    });
    c.globalAlpha = 1;
  }
  function desenhaPartsTras(c, sx, sy, s) {
    // de trás só se veem os textos (a poeira fica escondida pela mota)
    textos.forEach(function (tx) {
      const y = sy - 150 * s - tx.age * 50;
      c.globalAlpha = clamp(1.4 - tx.age / tx.life, 0, 1);
      c.font = 'bold ' + Math.round(22 * tx.g) + 'px sans-serif'; c.textAlign = 'center';
      c.lineWidth = 5; c.strokeStyle = PRETO; c.strokeText(tx.t, sx, y); c.fillStyle = tx.cor; c.fillText(tx.t, sx, y);
    });
    c.globalAlpha = 1;
  }
  function desenhaPartsEcra(c) {
    parts.forEach(function (p) {
      if (!p.ecra) return;
      c.save(); c.translate(p.x, p.y); c.rotate(p.rodar); c.fillStyle = p.cor; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore();
    });
  }

  /* ---------- HUD ---------- */
  function barra(c, x, y, w, h, q, cor, ic) {
    caixa(c, x, y, w, h, h / 2, 'rgba(0,0,0,0.45)', 'rgba(255,255,255,0.8)');
    if (q > 0) caixa(c, x + 2, y + 2, (w - 4) * clamp(q, 0, 1), h - 4, (h - 4) / 2, cor, false);
    c.font = Math.round(h * 1.1) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(ic, x - h * 0.75, y + h / 2 + 1);
    c.textBaseline = 'alphabetic';
  }
  function contorno(c, txt, x, y, cor) { c.lineWidth = 4; c.strokeStyle = PRETO; c.strokeText(txt, x, y); c.fillStyle = cor || '#ffffff'; c.fillText(txt, x, y); }
  function desenhaHUD(c, t) {
    const W = G.W;
    const x0 = sa.l + 16, y0 = sa.t + 14;
    const bw = clamp(W * 0.3, 120, 240);
    const f1 = Math.round(clamp(W * 0.03, 12, 19));
    c.font = 'bold ' + f1 + 'px sans-serif'; c.textAlign = 'left';
    if (corrida) {
      contorno(c, '🏁 ' + corrida.C.nome, x0, y0 + 14);
      // a barra da corrida com os pilotos
      const C = corrida.C, by = y0 + 30, bwr = clamp(W * 0.42, 150, 360);
      caixa(c, x0, by, bwr, 14, 7, 'rgba(0,0,0,0.45)', 'rgba(255,255,255,0.8)');
      c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillText('🏁', x0 + bwr + 12, by + 13);
      corrida.rivais.concat([P]).forEach(function (o) {
        const q = clamp((o.x - C.ini) / (C.fim - C.ini), 0, 1);
        circ(c, x0 + 7 + q * (bwr - 14), by + 7, o.eu ? 9 : 7, o.eu ? corPiloto().cor : o.cor);
        if (o.eu) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(x0 + 7 + q * (bwr - 14), by + 7, 9, 0, TAU); c.stroke(); }
      });
      const l = corrida.fase === 'fim' ? corrida.lugar : lugarDe(P);
      c.font = 'bold ' + Math.round(clamp(W * 0.07, 28, 52)) + 'px sans-serif'; c.textAlign = 'left';
      contorno(c, l + '.º', x0, by + 18 + Math.round(clamp(W * 0.07, 28, 52)), l === 1 ? '#ffd60a' : '#ffffff');
      barra(c, x0 + 30 + clamp(W * 0.12, 60, 100), by + 34, bw * 0.6, 14, P.turbo / 100, P.turbo >= DIF.TURBO_GASTA ? '#ffb703' : '#adb5bd', '💨');
    } else {
      const z = zonaDe(P.x);
      contorno(c, z.ic + ' ' + z.nome, x0, y0 + 14);
      c.font = 'bold ' + Math.round(f1 * 0.9) + 'px sans-serif';
      contorno(c, MOTAS[P.mota].ic + ' ' + MOTAS[P.mota].nome + '  🎥 ' + NOMEVISTA[vista], x0, y0 + 36, '#ffd60a');
      barra(c, x0 + 22, y0 + 48, bw, 14, P.turbo / 100, P.turbo >= DIF.TURBO_GASTA ? '#ffb703' : '#adb5bd', '💨');
      // as taças das 4 corridas
      let s = '';
      CORRIDAS.forEach(function (C) { const tq = dados.tacas[C.id]; s += tq === 1 ? '🏆' : tq === 2 ? '🥈' : tq === 3 ? '🥉' : '⬜'; });
      c.font = Math.round(clamp(W * 0.034, 15, 22)) + 'px sans-serif'; c.textAlign = 'left';
      c.fillText(s, x0, y0 + 90);
      // onde fica a próxima corrida
      let prox = null;
      CORRIDAS.forEach(function (C) { const d = (C.ini - P.x) * P.face; if (d > 190 && (!prox || d < prox.d)) prox = { d: d, C: C }; });
      if (prox && prox.d < 2500) { c.font = 'bold ' + Math.round(f1 * 0.85) + 'px sans-serif'; contorno(c, '🏁 corrida a ' + Math.round(prox.d / 10) + ' m', x0, y0 + 114, '#ffffff'); }
    }
    // a dica da mota errada para o chão
    const solo = soloDe(P.x), m = P.mota;
    if (m !== 'super' && Math.abs(P.v) > 100 && ((solo === 'terra' && m === 'corrida') || (solo === 'asfalto' && m === 'montanha')) && !corrida) {
      c.font = 'bold ' + Math.round(f1 * 0.9) + 'px sans-serif'; c.textAlign = 'center';
      contorno(c, solo === 'terra' ? 'Na terra é melhor a 🏔️ mota de montanha!' : 'No alcatrão é melhor a 🏍️ mota de corrida!', W / 2, G.H * 0.2 + sa.t, '#ffd60a');
    }
  }
  function desenhaConta(c, t) {
    const W = G.W, H = G.H, n = 3 - Math.floor(corrida.t);
    const q = corrida.t % 1;
    c.save(); c.textAlign = 'center';
    c.font = 'bold ' + Math.round(clamp(Math.min(W, H) * 0.3, 80, 200) * (1.3 - q * 0.3)) + 'px sans-serif';
    c.globalAlpha = 1 - q * 0.5;
    contorno(c, String(n), W / 2, H * 0.42, n === 1 ? '#80ed99' : '#ffd60a');
    // os semáforos
    for (let i = 0; i < 3; i++) { circ(c, W / 2 + (i - 1) * 46, H * 0.42 + 50, 18, PRETO); circ(c, W / 2 + (i - 1) * 46, H * 0.42 + 50, 14, i < 3 - n + 1 ? '#ff4d6d' : '#495057'); }
    c.restore();
  }
  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      const prem = held[b.nome];
      c.save(); c.translate(b.x, b.y);
      if (prem) c.scale(0.92, 0.92);
      if (b.pisca) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 6); circ(c, 0, 0, b.r * 1.25, b.cor); c.globalAlpha = 1; }
      if (b.ativo) { c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 20); circ(c, 0, 0, b.r * 1.3, '#ffd60a'); c.globalAlpha = 1; }
      c.globalAlpha = b.apagado ? 0.45 : 0.88;
      circ(c, 0, 0, b.r, prem ? '#ffffff' : b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.stroke();
      if (b.carga != null && b.carga < 1) {
        c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, -Math.PI / 2 + clamp(b.carga, 0, 1) * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
      }
      c.fillStyle = '#ffffff'; c.font = Math.round(b.r * 0.95) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(b.ic, 0, 2);
      if (b.mini) { circ(c, b.r * 0.62, -b.r * 0.62, b.r * 0.38, '#ffffff'); c.font = Math.round(b.r * 0.42) + 'px sans-serif'; c.fillText(b.mini, b.r * 0.62, -b.r * 0.6); }
      if (b.rotulo) { c.font = 'bold ' + Math.round(b.r * 0.36) + 'px sans-serif'; c.lineWidth = 4; c.strokeStyle = PRETO; c.strokeText(b.rotulo, 0, b.r + 16); c.fillStyle = '#ffffff'; c.fillText(b.rotulo, 0, b.r + 16); }
      c.restore();
    });
    c.textBaseline = 'alphabetic';
  }
  function desenhaJoy(c) {
    if (podio) return;
    const on = joy.on && joy.id !== -5;
    const cx = on ? joy.cx : joy.rx, cy = on ? joy.cy : joy.ry;
    c.save();
    c.globalAlpha = on ? 0.5 : 0.22;
    circ(c, cx, cy, joy.R, '#ffffff');
    c.globalAlpha = on ? 0.85 : 0.4;
    circ(c, cx + joy.dx * joy.R * 0.6, cy + joy.dy * joy.R * 0.6, joy.R * 0.42, '#ffd60a');
    c.restore();
  }

  /* ---------- O PÓDIO ---------- */
  function desenhaPodio(c, t) {
    const W = G.W, H = G.H, deitado = W > H;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#3a0ca3'); g.addColorStop(1, '#f72585');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // holofotes
    c.save(); c.globalAlpha = 0.12; c.fillStyle = '#ffffff';
    for (let i = 0; i < 3; i++) { const a = Math.sin(t * 0.8 + i * 2) * 0.3; c.beginPath(); c.moveTo(W * (0.2 + i * 0.3), 0); c.lineTo(W * (0.2 + i * 0.3) + Math.sin(a) * H - 120, H); c.lineTo(W * (0.2 + i * 0.3) + Math.sin(a) * H + 120, H); c.closePath(); c.fill(); }
    c.restore();
    const f = Math.round(clamp(Math.min(W, H) * 0.055, 18, 38));
    c.textAlign = 'center';
    c.font = 'bold ' + f + 'px sans-serif';
    const yt = sa.t + (deitado ? 14 : 70);   // ao alto, por baixo do 🏠 e do 🔊
    contorno(c, '🏁 ' + podio.nome, W / 2, yt + f, '#ffffff');
    const msg = podio.lugar === 1 ? '🏆 GANHASTE A TAÇA! 🏆' : podio.lugar <= 3 ? 'Ficaste em ' + podio.lugar + '.º! 🏅 Tenta outra vez para a 🏆' : 'Quase! Tenta outra vez! 💪';
    c.font = 'bold ' + Math.round(f * 0.75) + 'px sans-serif';
    contorno(c, msg, W / 2, yt + f * 2 + 8, podio.lugar === 1 ? '#ffd60a' : '#ffffff');
    // os degraus
    const s = clamp(Math.min(W / 520, H / 520), 0.55, 1.3);
    const base = H - sa.b - (deitado ? 100 : 150) * Math.max(1, s);
    const dw = 120 * s, alts = [150, 105, 70];
    const xs = [W / 2, W / 2 - dw, W / 2 + dw];
    const sobe = clamp(podio.t / 1, 0, 1);
    [1, 2, 0].forEach(function (i) {
      const h = alts[i] * s * sobe;
      caixa(c, xs[i] - dw / 2, base - h, dw, h, 4, i === 0 ? '#ffd60a' : i === 1 ? '#ced4da' : '#d4a373', PRETO);
      c.fillStyle = PRETO; c.font = 'bold ' + Math.round(40 * s) + 'px sans-serif';
      if (sobe > 0.6) c.fillText(String(i + 1), xs[i], base - h + 44 * s);
      const gg = podio.gente[i];
      if (gg && sobe >= 1) {
        const salta = gg.eu || i === 0 ? Math.abs(Math.sin(t * 5 + i)) * 10 * s : 0;
        pessoa(c, xs[i], base - h - salta, s * 1.1, gg, t, true);
        nomeSobre(c, xs[i], base - h - 110 * s - salta, gg.nome, gg.eu ? gg.cor : gg.cor);
        if (i === 0) { c.font = Math.round(46 * s) + 'px sans-serif'; c.fillText('🏆', xs[i] + 34 * s, base - h - 70 * s - salta); }
        else { c.font = Math.round(30 * s) + 'px sans-serif'; c.fillText(i === 1 ? '🥈' : '🥉', xs[i] + 28 * s, base - h - 54 * s); }
      }
    });
    // o 4.º fica ao lado, a bater palmas
    const q4 = podio.gente[3];
    if (q4 && sobe >= 1) {
      const x4 = Math.min(W / 2 + dw * 2.1, W - sa.r - 62);
      pessoa(c, x4, base, s * 0.95, q4, t, false);
      nomeSobre(c, x4, base - 100 * s, '4.º ' + q4.nome, q4.cor);
    }
    caixa(c, 0, base, W, H - base, 0, '#2b2d42', false);
    if (podio.t > 2) {
      c.font = 'bold ' + Math.round(f * 0.6) + 'px sans-serif';
      if (podio.novaMota) contorno(c, '⚡ MOTA NOVA: A MOTA RELÂMPAGO! ⚡', W / 2, base + Math.round(f * 0.9), '#ffd60a');
      else if (podio.novaCor) contorno(c, '🎨 COR NOVA: ' + podio.novaCor.nome + '!', W / 2, base + Math.round(f * 0.9), podio.novaCor.c);
    }
  }

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      vista: vista, zona: zonaDe(P.x).id, podio: podio ? { lugar: podio.lugar, i: podio.i, gente: podio.gente.map(function (g) { return g.nome; }) } : null,
      P: { x: Math.round(P.x), y: Math.round(P.y), chao: Math.round(alt(P.x)), v: Math.round(P.v), vy: Math.round(P.vy), ar: P.ar, rot: +P.rot.toFixed(2), u: +P.u.toFixed(2), face: P.face, mota: P.mota, turbo: Math.round(P.turbo), caido: +P.caido.toFixed(2), flip: P.flip, cav: +P.cav.toFixed(2) },
      corrida: corrida ? { i: corrida.i, fase: corrida.fase, t: +corrida.t.toFixed(1), lugar: lugarDe(P), rivais: corrida.rivais.map(function (o) { return o.nome + '@' + Math.round(o.x); }) } : null,
      dados: dados,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      sa: sa, stats: stats
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    // nomes dos botões: salta, cav, flip, turbo, vista, mota, cor, corrida, denovo, segue
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99); },
    joy: function (dx, dy) { if (dx == null) { joy.on = false; joy.id = null; joy.dx = joy.dy = 0; } else { joy.on = true; joy.id = -5; joy.cx = joy.rx; joy.cy = joy.ry; joy.dx = dx; joy.dy = dy; } },
    vista: function (v) { vista = v; return vista; },
    mota: function (m) { trocaMota(m); return P.mota; },
    vai: function (x) { P.x = x; P.y = alt(x); P.ar = false; P.vy = 0; camx = x; camy = P.y; },
    corrida: function (i) { comecaCorrida(i); return corrida.C.nome; },
    turbo: function (n) { P.turbo = n; },
    alt: alt,
    rampas: function () { return RAMPAS.slice(); },
    apagaDados: function () { try { localStorage.removeItem('motasDados'); } catch (e) { /* */ } dados = lerDados(); }
  };

  G.scenes.motas = S;
})();
