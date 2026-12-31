/* A VIAGEM COM A MÃE — o Isaac e a mãe, a Noélia (pedido do Isaac, 2026-12-12):
   "A minha mãe chama-se Noélia e eu chamo-me Isaac. E vamos de carro a muitos países.
    E vamos à praia, só os dois. Mas é muito bonito. E às vezes vamos a uma ilha ficar juntos,
    depois vamos dormir num hotel, e quando chegamos à nossa casa brincamos juntos e comemos
    juntos: o almoço, o lanche, tudo."
   Jogo calmo e carinhoso, sem lutas e sem perder:
   - ESTRADA: conduz-se o carro (▶ acelerar, 🛑 parar, 📯 buzina) com os dois lá dentro, por
     Portugal, Espanha, França, Itália e a Suíça (o país da neve). Cada país tem bandeira,
     paisagem, casas, monumentos genéricos, música própria e uma banca de comida (🍽️).
     Os animais atravessam a estrada e o carro espera por eles.
   - PRAIA (em Espanha): castelos 🏰, nadar 🏊 e apanhar conchas (tocar nelas).
   - HOTEL (em França): lavar os dentes, a história, apagar a luz, estrelas e "boa noite".
   - ILHA (em Itália): de barco ⛵ com golfinhos; na ilha há cocos 🥥 e abraços 🤗.
   - CASA: brincar (legos 🧱, bola ⚽, desenhar 🖍️) e comer 🍽️ o pequeno-almoço, o almoço,
     o lanche e o jantar, a tocar nas comidas.
   - 📷 tira fotos (e há uma em cada sítio novo); 🖼️ abre o álbum da viagem.
   - Na barra de cima tocar num sítio (🏠 🏖️ 🏨 🏝️ 🏡) leva lá.
   A mãe é desenhada como uma mãe genérica e simpática (o site é público: só o primeiro nome).
   Os botões são desenhados no canvas, dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- a rota ---------- */
  const SEG = 3200;                       // comprimento de cada país (mundo)
  const VMAX = 430;
  const PAISES = [
    { id: 'portugal', nome: 'PORTUGAL', em: 'Portugal', chega: 'Estamos em Portugal, o nosso país!',
      monte: '#7cb86b', monte2: '#5f9e57', relva: '#8fd16f', arvore: 'sobreiro', casa: 'pt',
      monumentos: ['torre', 'eletrico'], comida: ['nata', 'nata'], comidaNome: 'pastéis de nata' },
    { id: 'espanha', nome: 'ESPANHA', em: 'Espanha', chega: 'Olha, mãe, chegámos a Espanha!',
      monte: '#d9a86c', monte2: '#c48a4f', relva: '#cfd27a', arvore: 'oliveira', casa: 'es',
      monumentos: ['moinhos', 'palacio'], comida: ['🥘', '🍊'], comidaNome: 'paelha' },
    { id: 'franca', nome: 'FRANÇA', em: 'França', chega: 'Olha, mãe, chegámos a França!',
      monte: '#86c27a', monte2: '#6aa863', relva: '#9ad58a', arvore: 'platano', casa: 'fr',
      monumentos: ['torreFerro', 'castelo'], comida: ['🥐', '🥖'], comidaNome: 'croissants' },
    { id: 'italia', nome: 'ITÁLIA', em: 'Itália', chega: 'Olha, mãe, chegámos a Itália!',
      monte: '#b9c46a', monte2: '#93a852', relva: '#b5d77a', arvore: 'cipreste', casa: 'it',
      monumentos: ['torreTorta', 'arena'], comida: ['🍕', '🍦'], comidaNome: 'piza e gelado' },
    { id: 'suica', nome: 'SUÍÇA', em: 'Suíça', chega: 'Olha, mãe, neve! Chegámos à Suíça!',
      monte: '#e9f1f7', monte2: '#b7c9d6', relva: '#f4f8fb', arvore: 'pinheiro', casa: 'ch', neve: true,
      monumentos: ['teleferico', 'boneco'], comida: ['☕', '🍫'], comidaNome: 'chocolate quente' }
  ];
  const PARAGENS = [
    { id: 'praia', x: 2 * SEG - 500, ic: '🏖️', nome: 'a praia' },
    { id: 'hotel', x: 3 * SEG - 450, ic: '🏨', nome: 'o hotel' },
    { id: 'ilha', x: 4 * SEG - 500, ic: '🏝️', nome: 'a ilha' },
    { id: 'casa', x: 5 * SEG - 300, ic: '🏡', nome: 'a nossa casa' }
  ];
  const FIM = 5 * SEG - 300;

  const REFEICOES = [
    { nome: '🥣 O PEQUENO-ALMOÇO', comidas: ['🥛', '🍞', '🍊', '🥣'], luz: 0.08,
      isaac: 'Bom dia, mãe! Vamos tomar o pequeno-almoço juntos!', mae: 'Bom dia, meu querido!' },
    { nome: '🍲 O ALMOÇO', comidas: ['🍲', '🍚', '🍗', '🥗'], luz: 0.45,
      isaac: 'Que fome! Vamos almoçar, mãe!', mae: 'Vamos! Primeiro a sopa.' },
    { nome: '🍰 O LANCHE', comidas: ['🍰', '🍎', '🍌', '🥛'], luz: 0.68,
      isaac: 'Mãe, é hora do lanche!', mae: 'Fiz um bolo para nós os dois.' },
    { nome: '🍝 O JANTAR', comidas: ['🍝', '🥦', '🍓', '🍮'], luz: 0.93,
      isaac: 'Já está escuro. Vamos jantar, mãe!', mae: 'O jantar está pronto, Isaac!' }
  ];

  const ISAAC_DIZ = ['Olha, mãe, que bonito!', 'Gosto muito de viajar contigo, mãe!', 'Mãe, és a melhor mãe do mundo!',
    'Que lindo, mãe!', 'Só nós os dois, mãe!', 'Mãe, olha ali!'];
  // as outras crianças (pedido do Isaac, 2026-12-12: "mais crianças no jogo")
  const AMIGOS = [
    { pele: '#8d5524', cabelo: '#1b1b1b', estilo: 'carac', cor: '#ffd60a' },
    { pele: '#f1c27d', cabelo: '#e0a94a', estilo: 'trancas', cor: '#9d4edd', saia: '#ff8fab' },
    { pele: '#c68642', cabelo: '#2b1d14', estilo: 'curto', cor: '#52b788' },
    { pele: '#ffdbac', cabelo: '#b5523b', estilo: 'trancas', cor: '#48cae4', saia: '#3a86ff' },
    { pele: '#e0ac69', cabelo: '#1b1b1b', estilo: 'rabo', cor: '#e63946', saia: '#ffd60a' },
    { pele: '#f6d2ad', cabelo: '#6d4c41', estilo: 'carac', cor: '#f77f00' }
  ];
  const AMIGO_DIZ = ['Olá, Isaac!', 'Queres brincar connosco?', 'Que divertido!', 'Somos amigos!', 'Vamos brincar!', 'Olá, Noélia!'];
  const OLA = { portugal: 'Olá!', espanha: 'Hola!', franca: 'Bonjour!', italia: 'Ciao!', suica: 'Grüezi!' };
  const MAE_DIZ = ['Gosto muito de ti, Isaac!', 'Que bom estarmos juntos!', 'És o meu menino querido!',
    'Que viagem tão bonita!', 'Estás a conduzir muito bem, Isaac!'];

  let modo, fade, falaT, tempo, sa, botoes, held, just, toques, alvos;
  let car, camx, objetos, bichos, paisAtual, visto, comer, nuvens;
  let album, albumAberto, albumPag, flash, fotoPedida, fotoLugar;
  let praia, ilha, hotel, casa, dia, festa, coracoes, stats;

  /* ---------- ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2400); }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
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
    const r = Math.round(A[0] + (B[0] - A[0]) * t), g = Math.round(A[1] + (B[1] - A[1]) * t), bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function ativo() { return typeof document !== 'undefined' && document.body.classList.contains('scene-viagem'); }

  // vozes: o Isaac (mais agudo) e a mãe; a segunda frase espera pela primeira
  function fala(txt, quem, fila) { if (G.audio && G.audio.fala) G.audio.fala(txt, fila, quem === 'mae' ? 1.0 : quem === 'amigo' ? 1.75 : 1.45); }
  function diz(txt, quem, ja) {
    if (!ja && falaT > 0) return false;
    falaT = 3.2;
    fala(txt, quem || 'isaac');
    return true;
  }
  function dizDois(a, b, ja) {
    if (!ja && falaT > 0) return;
    falaT = 5;
    fala(a, 'isaac');
    fala(b, 'mae', true);
  }
  function coracao(x, y, n) {
    for (let i = 0; i < (n || 1); i++) coracoes.push({ x: x + rnd(-20, 20), y: y + rnd(-10, 10), vy: rnd(-70, -40), vx: rnd(-15, 15), t: 0, vida: rnd(1.4, 2.2), ic: Math.random() < 0.8 ? '❤️' : '💕' });
  }

  // a zona segura do ecrã (o entalhe do iPhone)
  let sonda = null;
  function seguro() {
    if (typeof document === 'undefined' || !document.body) return { t: 0, r: 0, b: 0, l: 0 };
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
    tempo = 0; falaT = 0; fade = null; held = {}; just = {}; toques = {}; botoes = []; alvos = [];
    album = album || [];   // as fotos ficam enquanto a página estiver aberta
    albumAberto = false; albumPag = 0; flash = 0; fotoPedida = false;
    coracoes = []; festa = 0;
    stats = { estrelas: 0, fotos: 0, comidas: 0, conchas: 0, castelos: 0, abracos: 0, refeicoes: 0, paises: 0 };
    novaViagem();
    ligaToques();
    banner('🚗 A VIAGEM COM A MÃE 💕', 2800);
    setTimeout(function () { if (modo === 'estrada' && ativo()) dizDois('Vamos de viagem, mãe! Só os dois!', 'Vamos, Isaac! Carrega no pedal verde.', true); }, 600);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function novaViagem() {
    car = { x: 160, v: 0, roda: 0 };
    camx = 0; paisAtual = 0; dia = 1; comer = null; visto = {};
    criaMundo();
    nuvens = []; for (let i = 0; i < 8; i++) nuvens.push({ x: Math.random(), y: 0.06 + Math.random() * 0.3, s: 24 + Math.random() * 30 });
    PARAGENS.forEach(function (p) { p.feito = false; });
    modo = 'estrada';
    musica();
  }

  function criaMundo() {
    objetos = []; bichos = [];
    objetos.push({ tipo: 'casaFamilia', x: 20 });
    PAISES.forEach(function (p, i) {
      const base = i * SEG;
      if (i > 0) objetos.push({ tipo: 'arco', x: base, pais: i });
      objetos.push({ tipo: 'monumento', x: base + 1000, sub: p.monumentos[0], pais: i });
      objetos.push({ tipo: 'banca', x: base + 1750, pais: i });
      objetos.push({ tipo: 'criancas', x: base + (i === 0 ? 560 : 620), pais: i, n: 3, v0: i * 2, salto: [{}, {}, {}] });
      objetos.push({ tipo: 'criancas', x: base + 2780, pais: i, n: 2, v0: i * 2 + 3, salto: [{}, {}] });
      objetos.push({ tipo: 'monumento', x: base + 2350, sub: p.monumentos[1], pais: i });
      let x = base + 260, k = 0;
      while (x < base + SEG - 120) {
        const livre = Math.abs(x - (base + 620)) > 140 && Math.abs(x - (base + 2780)) > 120 && Math.abs(x - (base + 1000)) > 260 && Math.abs(x - (base + 2350)) > 260 && Math.abs(x - (base + 1750)) > 150 && x > base + 160;
        const perto = PARAGENS.some(function (s) { return Math.abs(x - s.x) < 380; });
        if (livre && !perto && !(i === 0 && x < 380)) {
          objetos.push({ tipo: semente(i * 50 + k, 1) < 0.38 ? 'casa' : 'arvore', x: x, pais: i, s: 0.8 + semente(i * 50 + k, 2) * 0.45, v: semente(i * 50 + k, 3) });
        }
        x += 150 + semente(i * 50 + k, 4) * 190; k++;
      }
    });
    PARAGENS.forEach(function (s) { objetos.push({ tipo: 'paragem', x: s.x, sub: s.id }); });
    objetos.sort(function (a, b) { return a.x - b.x; });
    bichos.push({ x: 2300, tipo: 'ovelha', n: 4, fase: 'espera', p: 0, pressa: 0 });
    bichos.push({ x: 2 * SEG + 1300, tipo: 'pato', n: 5, fase: 'espera', p: 0, pressa: 0 });
    bichos.push({ x: 4 * SEG + 1450, tipo: 'vaca', n: 2, fase: 'espera', p: 0, pressa: 0 });
  }

  function paisDe(x) { return clamp(Math.floor(x / SEG), 0, PAISES.length - 1); }
  function musica() {
    if (!G.audio) return;
    G.audio.tema = modo === 'estrada' ? 'viagem ' + PAISES[paisAtual].id : modo === 'cidade' ? 'viagem ' + cid.fase : 'viagem ' + modo;
  }

  /* hora do dia (0 manhã, 0.5 meio-dia, 0.8 fim da tarde, 1 noite) */
  function horaEstrada() {
    const hx = PARAGENS[1].x;
    if (dia === 1) return clamp(0.05 + (car.x / hx) * 0.78, 0, 0.83);
    return clamp(0.08 + (car.x - hx) / (FIM - hx) * 0.66, 0, 0.8);
  }
  function corCeu(h) {
    const K = [[0, '#a7dcff', '#eef9ff'], [0.45, '#5bb8ff', '#cfeeff'], [0.68, '#7fb8ef', '#ffe3b8'], [0.82, '#ff9a6b', '#ffd7a0'], [1, '#141a46', '#3a3f7a']];
    for (let i = 0; i < K.length - 1; i++) {
      if (h <= K[i + 1][0]) {
        const t = (h - K[i][0]) / (K[i + 1][0] - K[i][0]);
        return [mix(K[i][1], K[i + 1][1], t), mix(K[i][2], K[i + 1][2], t)];
      }
    }
    return [K[4][1], K[4][2]];
  }
  function desenhaCeu(c, t, h, y0, y1) {
    const W = G.W, cor = corCeu(h);
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, cor[0]); g.addColorStop(1, cor[1]);
    c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
    if (h > 0.85) {
      for (let i = 0; i < 60; i++) {
        const b = 0.5 + 0.5 * Math.sin(t * 2 + i);
        c.globalAlpha = (h - 0.85) / 0.15 * (0.4 + 0.6 * b);
        circ(c, semente(i, 7) * W, y0 + semente(i, 8) * (y1 - y0) * 0.8, 1 + semente(i, 9) * 1.6, '#ffffff');
      }
      c.globalAlpha = 1;
      circ(c, W * 0.8, y0 + (y1 - y0) * 0.2, 22, '#fff6cf');
      circ(c, W * 0.8 + 9, y0 + (y1 - y0) * 0.2 - 5, 19, cor[0]);
    } else if (G.gfx && G.gfx.sun) {
      const sx = W * (0.12 + 0.76 * h), sy = y0 + (y1 - y0) * (0.62 - Math.sin(clamp(h, 0, 1) * Math.PI) * 0.45);
      G.gfx.sun(c, sx, sy, Math.min(W, y1 - y0) * 0.07 + 10, t);
    }
  }

  /* =====================================================================
     TOQUES (botões desenhados no canvas)
     ===================================================================== */
  let cvEl = null;
  function onDown(e) { if (!ativo()) return; if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, { x: e.clientX, y: e.clientY }); }
  function onMove(e) { if (!ativo()) return; toqueMove(e.pointerId == null ? 1 : e.pointerId, { x: e.clientX, y: e.clientY }); }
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

  function toqueDown(id, p) {
    if (fade) return;
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (dist(p.x, p.y, b.x, b.y) <= b.r * 1.15) {
        toques[id] = { tipo: 'btn', nome: b.nome };
        held[b.nome] = true; just[b.nome] = true;
        sfx('clic');
        return;
      }
    }
    if (albumAberto) { toques[id] = { tipo: 'nada' }; return; }
    // a barra da viagem (tocar num sítio leva lá)
    if (barra && p.y > barra.y - 22 && p.y < barra.y + 22 && p.x > barra.x0 - 20 && p.x < barra.x1 + 20) {
      let melhor = null, md = 30;
      barra.marcas.forEach(function (m) { const d = Math.abs(m.sx - p.x); if (d < md) { md = d; melhor = m; } });
      if (melhor) { toques[id] = { tipo: 'nada' }; vaiPara(melhor.alvo); return; }
    }
    toques[id] = { tipo: 'tap', x: p.x, y: p.y };
    toqueNoMundo(p, id);
  }
  function toqueMove(id, p) {
    const t = toques[id];
    if (t && t.tipo === 'desenho' && casa) {
      const pp = casa.papel;
      if (!pp) return;
      const nx = clamp((p.x - pp.x) / pp.w, 0, 1), ny = clamp((p.y - pp.y) / pp.h, 0, 1);
      const tr = casa.tracos[casa.tracos.length - 1];
      if (tr) {
        const u = tr.pts[tr.pts.length - 1];
        if (!u || Math.hypot((u[0] - nx) * pp.w, (u[1] - ny) * pp.h) > 3) { tr.pts.push([nx, ny]); casa.pontos++; }
      }
    }
  }
  function toqueUp(id) {
    const t = toques[id];
    if (!t) return;
    if (t.tipo === 'btn') held[t.nome] = false;
    delete toques[id];
  }

  // tocar no Isaac ou na mãe: dizem uma coisa querida
  function toqueNasPessoas(p) {
    for (let i = alvos.length - 1; i >= 0; i--) {
      const a = alvos[i];
      if (p.x > a.x - a.w / 2 && p.x < a.x + a.w / 2 && p.y > a.y - a.h && p.y < a.y) {
        if (a.quem === 'amigo') { diz(a.ola || AMIGO_DIZ[Math.floor(Math.random() * AMIGO_DIZ.length)], 'amigo', true); a.o.salta = 1; }
        else if (a.quem === 'mae') diz(MAE_DIZ[Math.floor(Math.random() * MAE_DIZ.length)], 'mae', true);
        else diz(ISAAC_DIZ[Math.floor(Math.random() * ISAAC_DIZ.length)], 'isaac', true);
        coracao(a.x, a.y - a.h, 2); sfx('giggle');
        return true;
      }
    }
    return false;
  }

  function toqueNoMundo(p, id) {
    if (modo === 'estrada') {
      if (comer) { toqueComer(p); return; }
      toqueNasPessoas(p);
      return;
    }
    if (modo === 'praia') { toquePraia(p); return; }
    if (modo === 'ilha') { toqueIlha(p); return; }
    if (modo === 'hotel') { if (hotel.fase === 'contar') { just.toqueOvelha = true; return; } toqueNasPessoas(p); return; }
    if (modo === 'casa') { toqueCasa(p, id); return; }
    if (modo === 'cidade') { toqueCidade(p); return; }
  }

  /* ---------- os botões de cada sítio ---------- */
  let barra = null;
  function layout() {
    sa = seguro();
    const W = G.W, H = G.H;
    const R = clamp(Math.min(W, H) * 0.085, 34, 52), r2 = R * 0.8;
    const fx = W - sa.r - 18 - R, fy = H - sa.b - 18 - R;
    const lx = sa.l + 18 + R;
    const tx = sa.l + 14 + r2, ty = sa.t + 14 + r2;
    const out = [];
    if (albumAberto) {
      out.push({ nome: 'fecha', x: tx, y: ty, r: r2, ic: '✖', cor: '#3d405b' });
      const porPag = albumPorPag();
      if (album.length > porPag) {
        out.push({ nome: 'pagAnt', x: lx, y: fy, r: R * 0.85, ic: '◀', cor: '#457b9d' });
        out.push({ nome: 'pagSeg', x: fx, y: fy, r: R * 0.85, ic: '▶', cor: '#457b9d' });
      }
      botoes = out; barra = null;
      return;
    }
    out.push({ nome: 'album', x: tx, y: ty, r: r2, ic: '🖼️', cor: '#3d405b', n: album.length });
    if (!comer) out.push({ nome: 'foto', x: modo === 'estrada' ? lx + R * 2.3 : lx, y: fy, r: R * 0.9, ic: '📷', cor: '#6c757d' });
    if (modo === 'estrada' && !comer) {
      out.push({ nome: 'gas', x: fx, y: fy, r: R * 1.1, ic: '▶', cor: '#2a9d8f', pedal: true });
      out.push({ nome: 'trava', x: fx - R * 2.5, y: fy + R * 0.15, r: R * 0.85, ic: '🛑', cor: '#adb5bd' });
      out.push({ nome: 'buzina', x: lx, y: fy, r: R * 0.9, ic: '📯', cor: '#f4a261' });
      const b = bancaPerto();
      if (b) out.push({ nome: 'comer', x: fx, y: fy - R * 2.6, r: R, ic: '🍽️', cor: '#e76f51', pisca: true });
    } else if (modo === 'praia') {
      out.push({ nome: 'seguir', x: fx, y: fy, r: R, ic: '🚗', cor: '#2a9d8f' });
      out.push({ nome: 'castelo', x: fx, y: fy - R * 2.4, r: R * 0.9, ic: '🏰', cor: '#e9c46a' });
      out.push({ nome: 'nadar', x: fx - R * 2.4, y: fy, r: R * 0.9, ic: praia.nadar ? '🏖️' : '🏊', cor: '#48cae4' });
    } else if (modo === 'ilha') {
      if (ilha.fase === 'la') {
        out.push({ nome: 'seguir', x: fx, y: fy, r: R, ic: '⛵', cor: '#2a9d8f' });
        out.push({ nome: 'coco', x: fx, y: fy - R * 2.4, r: R * 0.9, ic: '🥥', cor: '#bc8a5f' });
        out.push({ nome: 'abraco', x: fx - R * 2.4, y: fy, r: R * 0.9, ic: '🤗', cor: '#ff8fab' });
      } else {
        out.push({ nome: 'gas', x: fx, y: fy, r: R * 1.1, ic: '⛵', cor: '#2a9d8f' });
        out.push({ nome: 'buzina', x: fx - R * 2.5, y: fy, r: R * 0.85, ic: '📯', cor: '#f4a261' });
      }
    } else if (modo === 'hotel') {
      if (hotel.fase === 'quarto') {
        out.push({ nome: 'luz', x: fx, y: fy, r: R, ic: '💡', cor: '#ffd166', pisca: hotel.dentes && hotel.historia });
        out.push({ nome: 'dentes', x: fx, y: fy - R * 2.4, r: R * 0.9, ic: '🪥', cor: '#90e0ef' });
        out.push({ nome: 'historia', x: fx - R * 2.4, y: fy, r: R * 0.9, ic: '📖', cor: '#cdb4db' });
        out.push({ nome: 'contar', x: fx - R * 2.4, y: fy - R * 2.4, r: R * 0.9, ic: '🐑', cor: '#b8c0ff', pisca: hotel.dentes && !hotel.contou });
        out.push({ nome: 'cantar', x: fx - R * 4.8, y: fy, r: R * 0.9, ic: '🎵', cor: '#ffafcc' });
      } else if (hotel.fase === 'contar') {
        out.push({ nome: 'ovelha', x: fx, y: fy, r: R * 1.05, ic: '🐑', cor: '#b8c0ff', pisca: hotel.ov.p < 0 });
        out.push({ nome: 'cantar', x: fx - R * 2.4, y: fy, r: R * 0.9, ic: '🎵', cor: '#ffafcc' });
      } else if (hotel.fase === 'noite') {
        out.push({ nome: 'sol', x: fx, y: fy, r: R, ic: '☀️', cor: '#3d405b' });
      } else {
        out.push({ nome: 'seguir', x: fx, y: fy, r: R, ic: '🚗', cor: '#2a9d8f', pisca: true });
      }
    } else if (modo === 'casa') {
      const ats = [['legos', '🧱', '#e63946'], ['bola', '⚽', '#52b788'], ['desenhar', '🖍️', '#f4a261'], ['comer', '🍽️', '#e76f51']];
      ats.forEach(function (a, i) {
        out.push({ nome: a[0], x: fx, y: fy - i * R * 2.15, r: R * 0.85, ic: a[1], cor: casa.ativ === a[0] ? a[2] : '#6c757d', marca: casa.ativ === a[0] });
      });
      out.push({ nome: 'campainha', x: lx + R * 2.3, y: fy, r: R * 0.9, ic: casa.amigos ? '👋' : '🔔', cor: '#ffb703' });
      if (casa.fim) out.push({ nome: 'denovo', x: lx + R * 4.6, y: fy, r: R * 0.9, ic: '🔁', cor: '#2a9d8f', pisca: true });
      out.push({ nome: 'sair', x: lx, y: fy - R * 2.3, r: R * 0.9, ic: '🚗', cor: '#4361ee' });
    } else if (modo === 'cidade') {
      if (cid.fase === 'mapa') out.push({ nome: 'paraCasa', x: fx, y: fy, r: R, ic: '🏡', cor: '#e76f51' });
      else {
        out.push({ nome: 'mapa', x: fx, y: fy, r: R, ic: '🗺️', cor: '#4361ee' });
        if (cid.fase === 'mercado') out.push({ nome: 'pagar', x: fx - R * 2.4, y: fy, r: R * 0.95, ic: '💰', cor: '#ffb703', pisca: cid.cesto.length > 0 && !cid.paga });
        if (cid.fase === 'shopping') out.push({ nome: 'carrossel', x: fx - R * 2.4, y: fy, r: R * 0.95, ic: '🎠', cor: '#ff8fab', pisca: !!cid.prendaI && cid.roda <= 0 });
        if (cid.fase === 'piscina') {
          out.push({ nome: 'escorrega', x: fx, y: fy - R * 2.4, r: R * 0.9, ic: '🛝', cor: '#ffb703' });
          out.push({ nome: 'saltar', x: fx - R * 2.4, y: fy, r: R * 0.9, ic: '🤸', cor: '#2a9d8f' });
          out.push({ nome: 'boia', x: fx - R * 2.4, y: fy - R * 2.4, r: R * 0.9, ic: '🛟', cor: cid.boia ? '#e63946' : '#6c757d', marca: cid.boia });
        }
      }
    }
    botoes = out;
    // a barra da viagem, em cima, entre o álbum e os botões 🏠 🔊 do jogo
    const x0 = tx + r2 + 26, x1 = W - sa.r - 140;
    if (x1 - x0 > 120) {
      const y = ty;
      const marcas = [{ x: 0, ic: '🏠', alvo: 'inicio' }];
      if (x1 - x0 > 300) PAISES.forEach(function (p, i) { if (i > 0) marcas.push({ x: i * SEG, bandeira: i, alvo: 'pais' + i }); });   // ao alto não cabem as bandeiras
      PARAGENS.forEach(function (s) { marcas.push({ x: s.x, ic: s.ic, alvo: s.id }); });
      marcas.forEach(function (m) { m.sx = x0 + (m.x / FIM) * (x1 - x0); });
      barra = { x0: x0, x1: x1, y: y, marcas: marcas };
    } else barra = null;
  }

  function vaiPara(alvo) {
    if (fade) return;
    if (modo === 'cidade' && alvo === 'casa') { voltaCasa(); return; }
    sfx('pop');
    comer = null;
    let x = 160, m = 'estrada';
    if (alvo === 'inicio') { x = 160; dia = 1; }
    else if (alvo.indexOf('pais') === 0) { const i = +alvo.slice(4); x = i * SEG + 120; dia = x > PARAGENS[1].x ? 2 : 1; }
    else { const s = PARAGENS.filter(function (p) { return p.id === alvo; })[0]; x = s.x; m = alvo; dia = x > PARAGENS[1].x ? 2 : 1; }
    fazFade(function () {
      car.x = x; car.v = 0;
      PARAGENS.forEach(function (p) { p.feito = p.x <= x; });
      bichos.forEach(function (b) { if (b.x > x) { b.fase = 'espera'; b.p = 0; } else b.fase = 'feito'; });
      paisAtual = paisDe(x);
      entra(m);
    });
  }

  function fazFade(fn) { fade = { t: 0, dur: 0.9, fn: fn, feito: false }; }

  function entra(m) {
    modo = m;
    comer = null;
    if (m === 'praia') entraPraia();
    else if (m === 'ilha') entraIlha();
    else if (m === 'hotel') entraHotel();
    else if (m === 'casa') entraCasa();
    else {
      modo = 'estrada';
      camx = car.x - G.W * 0.35 / escala();
    }
    musica();
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  S.update = function (dt, t) {
    tempo += dt;
    falaT = Math.max(0, falaT - dt);
    flash = Math.max(0, flash - dt * 2.5);
    festa = Math.max(0, festa - dt);
    if (fade) {
      fade.t += dt;
      if (!fade.feito && fade.t >= fade.dur / 2) { fade.feito = true; fade.fn(); }
      if (fade.t >= fade.dur) fade = null;
    }
    layout();
    const I = G.input;
    if (I && I.justPressed('fire')) just.foto = true;
    if (I && I.justPressed('horn')) just.buzina = true;

    if (just.album) { albumAberto = true; albumPag = Math.max(0, Math.ceil(album.length / albumPorPag()) - 1); sfx('pop'); }
    if (just.fecha) { albumAberto = false; sfx('pop'); }
    if (just.pagAnt) albumPag = Math.max(0, albumPag - 1);
    if (just.pagSeg) albumPag = Math.min(Math.max(0, Math.ceil(album.length / albumPorPag()) - 1), albumPag + 1);
    if (just.foto && !albumAberto) pedeFoto();

    if (!albumAberto) {
      if (modo === 'estrada') updEstrada(dt, t);
      else if (modo === 'praia') updPraia(dt, t);
      else if (modo === 'ilha') updIlha(dt, t);
      else if (modo === 'hotel') updHotel(dt, t);
      else if (modo === 'casa') updCasa(dt, t);
      else if (modo === 'cidade') updCidade(dt, t);
    }
    if (modo !== 'estrada' && G.audio && G.audio.engineSet) G.audio.engineSet(0);

    coracoes.forEach(function (h) { h.t += dt; h.x += h.vx * dt; h.y += h.vy * dt; });
    coracoes = coracoes.filter(function (h) { return h.t < h.vida; });
    just = {};
  };

  function lugarAgora() {
    if (modo === 'estrada') return PAISES[paisAtual].em;
    if (modo === 'praia') return 'A praia';
    if (modo === 'ilha') return ilha.fase === 'la' ? 'A ilha' : 'O barco';
    if (modo === 'hotel') return hotel.fase === 'noite' ? 'Boa noite' : 'O hotel';
    if (modo === 'casa') return 'Em casa';
    if (modo === 'cidade') return { mapa: 'A cidade', mercado: 'O mercado', shopping: 'O shopping', piscina: 'A piscina' }[cid.fase];
    return '';
  }
  function pedeFoto(lugar, calado) {
    fotoPedida = true; fotoLugar = lugar || lugarAgora();
    if (!calado) { flash = 1; sfx('ping'); }
  }

  /* ---------- a estrada ---------- */
  function bancaPerto() {
    if (comer) return null;
    for (let i = 0; i < objetos.length; i++) {
      const o = objetos[i];
      if (o.tipo === 'banca' && Math.abs(o.x - (car.x + 40)) < 230) return o;
    }
    return null;
  }

  function updEstrada(dt, t) {
    const I = G.input;
    if (comer) {
      car.v = Math.max(0, car.v - 900 * dt);
      comer.t += dt;
      comer.itens.forEach(function (it) { it.anim = Math.max(0, it.anim - dt * 3); });
      if (comer.itens.every(function (it) { return it.dentadas >= 3; })) {
        comer.fimT += dt;
        if (comer.fimT > 1.6) comer = null;
      }
      if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
      return;
    }
    const gas = held.gas || (I && (I.isHeld('right') || I.isHeld('up')));
    const trava = held.trava || (I && (I.isHeld('left') || I.isHeld('down')));
    if (gas) car.v = Math.min(VMAX, car.v + 290 * dt); else car.v = Math.max(0, car.v - 130 * dt);
    if (trava) car.v = Math.max(0, car.v - 750 * dt);
    if (just.buzina) {
      sfx('horn');
      bichos.forEach(function (b) { if (b.fase === 'atravessa') b.pressa = 2.5; });
      if (Math.random() < 0.5) diz('Pi-pi! Olá!', 'isaac');
    }
    if (just.comer) {
      const b = bancaPerto();
      if (b) abreComer(b.pais);
    }
    // os animais que atravessam: o carro espera por eles
    let limite = Infinity;
    bichos.forEach(function (b) {
      if (b.fase === 'espera' && car.x > b.x - 520 && car.x < b.x - 200) {
        b.fase = 'atravessa'; b.p = 0;
        const nome = b.tipo === 'ovelha' ? 'ovelhas' : b.tipo === 'pato' ? 'patinhos' : 'vacas';
        dizDois('Olha, mãe, ' + nome + '!', 'Vamos parar e esperar por elas.', true);
      }
      if (b.fase === 'atravessa') {
        b.pressa = Math.max(0, b.pressa - dt);
        b.p += dt * (b.pressa > 0 ? 0.55 : 0.2);
        if (b.p > 1 + b.n * 0.18) { b.fase = 'feito'; diz('Adeus! Já podemos ir!', 'isaac', true); estrelas(1); }
        limite = Math.min(limite, b.x - 240);
      }
    });
    car.x += car.v * dt;
    if (car.x > limite) { car.x = limite; car.v = 0; }
    if (car.x < 120) { car.x = 120; car.v = 0; }
    car.roda += car.v * dt / 18;
    if (G.audio && G.audio.engineSet) G.audio.engineSet(car.v / VMAX * 0.6);
    const k = escala();
    camx = car.x - G.W * 0.35 / k;

    // país novo
    const pi = paisDe(car.x);
    if (pi !== paisAtual) {
      paisAtual = pi;
      const p = PAISES[pi];
      if (!visto['pais' + pi]) {
        visto['pais' + pi] = true; stats.paises++;
        estrelas(2);
        setTimeout(function () { if (modo === 'estrada') pedeFoto(p.em, true); }, 900);
      }
      banner(p.nome, 2400);
      diz(p.chega, 'isaac', true);
      musica();
    }
    // monumentos: "olha, mãe!"
    objetos.forEach(function (o) {
      if (o.tipo !== 'monumento' || visto[o.x] || Math.abs(o.x - car.x) > 260) return;
      visto[o.x] = true;
      const F = { torre: 'Olha, mãe, uma torre no rio!', eletrico: 'Olha, mãe, o elétrico amarelo!', moinhos: 'Olha, mãe, os moinhos a rodar!',
        palacio: 'Olha, mãe, que palácio tão bonito!', torreFerro: 'Mãe, olha aquela torre tão alta!', castelo: 'Um castelo de princesas, mãe!',
        torreTorta: 'Mãe, aquela torre está torta!', arena: 'Olha, mãe, uma casa redonda muito antiga!', teleferico: 'Mãe, um teleférico a subir a montanha!',
        boneco: 'Olha, mãe, um boneco de neve gigante!' };
      diz(F[o.sub] || ISAAC_DIZ[0], 'isaac');
    });
    objetos.forEach(function (o) {
      if (o.tipo !== 'criancas' || visto['c' + o.x] || Math.abs(o.x - car.x) > 300) return;
      visto['c' + o.x] = true;
      falaT = 3.5;
      fala(OLA[PAISES[o.pais].id], 'amigo');
      fala(Math.random() < 0.5 ? 'Olá, meninos!' : 'Olha, mãe, crianças a dizer olá!', 'isaac', true);
    });
    // as paragens
    PARAGENS.forEach(function (s) {
      if (s.feito || car.x < s.x) return;
      s.feito = true; car.v = 0; car.x = s.x;
      const F = { praia: ['Chegámos à praia, mãe!', 'Vamos brincar na areia!'], hotel: ['Já está a ficar escuro, mãe.', 'Vamos dormir neste hotel.'],
        ilha: ['Mãe, um barco!', 'Vamos de barco até à ilha!'], casa: ['Agora vamos para casa, mãe!', 'Que viagem tão bonita, Isaac!'] };
      dizDois(F[s.id][0], F[s.id][1], true);
      fazFade(function () { entra(s.id); });
    });
    if (Math.random() < dt * 0.04 && car.v > 150) {
      if (Math.random() < 0.5) diz(ISAAC_DIZ[Math.floor(Math.random() * ISAAC_DIZ.length)], 'isaac');
      else diz(MAE_DIZ[Math.floor(Math.random() * MAE_DIZ.length)], 'mae');
    }
  }

  function abreComer(pi) {
    const p = PAISES[pi];
    car.v = 0;
    comer = { pais: pi, t: 0, fimT: 0, itens: p.comida.map(function (ic, i) { return { ic: ic, dentadas: 0, anim: 0, quem: i % 2 ? 'mae' : 'isaac' }; }) };
    dizDois('Mãe, tenho fome! Vamos comer ' + p.comidaNome + '!', 'Que bom! Toca na comida.', true);
  }
  function toqueComer(p) {
    if (!comer || !comer.geo) return;
    const g = comer.geo;
    let tocou = false;
    comer.itens.forEach(function (it, i) {
      const ix = g.ix[i];
      if (it.dentadas < 3 && dist(p.x, p.y, ix, g.iy) < g.r * 1.2) {
        it.dentadas++; it.anim = 1; tocou = true;
        sfx('nham'); stats.comidas++;
        coracao(ix, g.iy - g.r, 1);
        if (it.dentadas === 3) {
          estrelas(1);
          diz(it.quem === 'mae' ? 'Que delícia!' : 'Que bom, mãe!', it.quem, true);
        }
      }
    });
    if (!tocou && comer.itens.every(function (it) { return it.dentadas >= 3; })) comer = null;
  }

  /* ---------- a praia ---------- */
  function entraPraia() {
    praia = { conchas: [], apanhadas: 0, castelo: 0, enfeites: 0, nadar: false, isaac: { x: 0.36, alvo: 0.36, anda: 0 }, mae: { x: 0.24, alvo: 0.24, anda: 0 },
      salpicos: [], peixe: { t: 4, x: 0.5, p: -1 }, falou: false, onda: 0,
      amigos: [{ x: 0.46, v: 1, faz: 'papagaio', t: 0 }, { x: 0.81, v: 0, faz: 'bola', t: 0 }, { x: 0.6, v: 4, faz: 'balde', t: 0 }] };
    for (let i = 0; i < 7; i++) novaConcha();
    banner('🏖️ A PRAIA', 2200);
    setTimeout(function () { if (modo === 'praia' && !praia.falou) { praia.falou = true; diz('Toca nas conchas! E faz um castelo 🏰!', 'mae', true); } }, 2600);
    pedeFoto('A praia', true);
  }
  function novaConcha() {
    const ics = ['🐚', '🐚', '🐚', '⭐', '🦪'];
    praia.conchas.push({ x: rnd(0.08, 0.92), y: rnd(0, 1), ic: ics[Math.floor(Math.random() * ics.length)], vai: 0, s: rnd(0.8, 1.1) });
  }
  function geoPraia() {
    const W = G.W, H = G.H;
    const mar0 = H * 0.36, areia = H * 0.56;
    const sc = clamp(Math.min(W, H) / 560, 0.6, 1.35);
    const yMin = areia + 40 * sc, yMax = Math.max(yMin + 20, H - sa.b - 18 - clamp(Math.min(W, H) * 0.085, 34, 52) * 2.2);
    return { mar0: mar0, areia: areia, sc: sc, yMin: yMin, yMax: yMax, pe: Math.min(H * 0.8, yMax - 10), peMar: areia + 6 * sc };
  }
  function updPraia(dt, t) {
    const g = geoPraia();
    [praia.isaac, praia.mae].forEach(function (p) {
      const d = p.alvo - p.x;
      if (Math.abs(d) > 0.004) { p.x += Math.sign(d) * Math.min(Math.abs(d), dt * 0.25); p.anda += dt * 9; } else p.anda = 0;
    });
    praia.onda += dt;
    praia.conchas.forEach(function (s) { if (s.vai > 0) s.vai += dt * 1.6; });
    praia.conchas = praia.conchas.filter(function (s) { return s.vai < 1; });
    while (praia.conchas.filter(function (s) { return !s.vai; }).length < 5) novaConcha();
    praia.salpicos.forEach(function (s) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; });
    praia.salpicos = praia.salpicos.filter(function (s) { return s.t < 1; });
    // um peixinho salta de vez em quando quando estão a nadar
    praia.peixe.t -= dt;
    if (praia.peixe.p >= 0) { praia.peixe.p += dt * 0.9; if (praia.peixe.p > 1) praia.peixe.p = -1; }
    else if (praia.peixe.t <= 0) { praia.peixe.t = rnd(4, 7); praia.peixe.p = 0; praia.peixe.x = rnd(0.45, 0.85); }

    if (just.castelo) {
      praia.isaac.alvo = 0.54; praia.mae.alvo = 0.76; praia.nadar = false;
      if (praia.castelo < 5) {
        praia.castelo++; sfx('pop'); stats.castelos++;
        if (praia.castelo === 5) { estrelas(3); festa = 2; praia.amigos.forEach(function (a) { a.t = 2.5; a.salto = 1; }); dizDois('Olha o nosso castelo, mãe!', 'Que castelo tão bonito, Isaac!', true); coracao(G.W * 0.65, g.pe - 140 * g.sc, 5); }
        else diz(['Mais areia!', 'Mais uma torre!', 'Está a ficar grande!', 'Quase!'][praia.castelo - 1], 'isaac');
      } else if (praia.enfeites < 4) { praia.enfeites++; sfx('pop'); diz('Uma concha para enfeitar!', 'isaac'); }
      else diz('Está perfeito!', 'mae');
    }
    if (just.nadar) {
      praia.nadar = !praia.nadar;
      if (praia.nadar) { praia.isaac.alvo = 0.5; praia.mae.alvo = 0.38; sfx('splash'); dizDois('Vamos nadar, mãe!', 'A água está fresquinha!', true); }
      else { praia.isaac.alvo = 0.36; praia.mae.alvo = 0.24; diz('Vamos secar ao sol!', 'mae', true); }
    }
    praia.amigos.forEach(function (a) { a.t = Math.max(0, a.t - dt); a.salto = Math.max(0, (a.salto || 0) - dt * 1.6); });
    if (just.seguir) { dizDois('Adeus, praia!', 'Vamos continuar a viagem!', true); fazFade(function () { entra('estrada'); }); }
  }
  function toquePraia(p) {
    const g = geoPraia(), W = G.W, H = G.H;
    // conchas
    for (let i = 0; i < praia.conchas.length; i++) {
      const s = praia.conchas[i];
      if (s.vai) continue;
      const sx = s.x * W, sy = g.yMin + s.y * (g.yMax - g.yMin);
      if (dist(p.x, p.y, sx, sy) < 34 * g.sc + 8) {
        s.vai = 0.01; praia.apanhadas++; stats.conchas++;
        sfx('ping'); estrelas(1);
        if (!praia.nadar) praia.isaac.alvo = clamp(s.x, 0.05, 0.95);
        if (praia.apanhadas % 5 === 0) dizDois('Já temos ' + praia.apanhadas + ' conchas, mãe!', 'Que bonitas! Vamos levá-las para casa.', true);
        else diz(['Uma concha!', 'Mais uma!', 'Que bonita!', 'Olha, mãe!'][praia.apanhadas % 4], 'isaac');
        return;
      }
    }
    // as crianças da praia
    for (let i = 0; i < praia.amigos.length; i++) {
      const a = praia.amigos[i], ax = a.x * W, ay = g.pe - 26 * g.sc;
      if (p.x > ax - 30 * g.sc && p.x < ax + 30 * g.sc && p.y > ay - 90 * g.sc && p.y < ay + 10) {
        a.t = 2.2; a.salto = 1; sfx('giggle'); estrelas(1);
        const F = { papagaio: ['Olha o meu papagaio!', 'Que alto, mãe!'], bola: ['Isaac, apanha a bola!', 'Obrigado!'], balde: ['Vamos fazer castelos juntos?', 'Sim, vamos!'] }[a.faz];
        falaT = 4; fala(F[0], 'amigo'); fala(F[1], 'isaac', true);
        if (a.faz === 'balde' && !praia.nadar) { praia.isaac.alvo = 0.54; praia.mae.alvo = 0.76; }
        return;
      }
    }
    if (toqueNasPessoas(p)) return;
    // salpicos na água
    if (p.y > g.mar0 && p.y < g.areia + 10) {
      for (let i = 0; i < 8; i++) praia.salpicos.push({ x: p.x, y: p.y, vx: rnd(-90, 90), vy: rnd(-260, -120), t: 0 });
      sfx('splash');
      if (praia.peixe.p >= 0 && Math.abs(p.x - praia.peixe.x * W) < 60) { estrelas(1); diz('Um peixinho!', 'isaac', true); }
      return;
    }
    if (!praia.nadar && p.y > g.areia) praia.isaac.alvo = clamp(p.x / W, 0.05, 0.95);
  }

  /* ---------- a ilha (de barco) ---------- */
  const ILHA_DIST = 1700;
  function entraIlha() {
    ilha = { fase: 'ida', d: 0, v: 0, onda: 0, golfinhos: [], gT: 1.5, gaivotas: [], coco: 0, cocoT: 0, abraco: 0, caranguejo: { x: 0.2, dir: 1, aceno: 0 }, cocos: 0 };
    for (let i = 0; i < 3; i++) ilha.gaivotas.push({ x: Math.random(), y: 0.1 + Math.random() * 0.15, f: Math.random() * TAU });
    banner('⛵ DE BARCO PARA A ILHA', 2400);
  }
  function geoIlha() {
    const W = G.W, H = G.H;
    const mar = H * 0.58, sc = clamp(Math.min(W, H) / 560, 0.6, 1.35);
    const prog = ilha.fase === 'la' ? 1 : clamp(ilha.d / ILHA_DIST, 0, 1);
    const iw = Math.min(W * 0.78, 560 * sc);
    const ix = W * 0.6 + (1 - prog) * (W * 0.55 + iw);
    return { mar: mar, sc: sc, ix: ix, iw: iw, ih: 70 * sc, prog: prog };
  }
  function updIlha(dt, t) {
    const W = G.W;
    ilha.onda += dt;
    ilha.gaivotas.forEach(function (g) { g.x += dt * 0.03; if (g.x > 1.1) g.x = -0.1; g.f += dt * 6; });
    if (ilha.fase === 'ida') {
      const I = G.input;
      const gas = held.gas || (I && (I.isHeld('right') || I.isHeld('up')));
      ilha.v = gas ? Math.min(260, ilha.v + 200 * dt) : Math.max(70, ilha.v - 100 * dt);
      ilha.d += ilha.v * dt;
      if (just.buzina) { sfx('piui'); diz('Pouuu! O barco faz assim!', 'isaac'); }
      ilha.gT -= dt;
      if (ilha.gT <= 0) { ilha.gT = rnd(2.2, 4); ilha.golfinhos.push({ x: rnd(0.45, 0.9), p: 0, salto: false }); }
      if (ilha.d >= ILHA_DIST) {
        ilha.fase = 'la';
        dizDois('Chegámos à ilha, mãe! Só nós os dois!', 'Vamos ficar aqui juntinhos um bocadinho.', true);
        banner('🏝️ A ILHA', 2200);
        setTimeout(function () { if (modo === 'ilha') pedeFoto('A ilha', true); }, 1200);
      }
    } else {
      if (just.coco && ilha.cocoT <= 0) { ilha.cocoT = 2.4; sfx('boing'); ilha.cocos++; }
      if (ilha.cocoT > 0) {
        ilha.cocoT -= dt;
        if (ilha.cocoT <= 0) { estrelas(1); dizDois('Água de coco! Que bom!', 'Está fresquinha!', true); const g = geoIlha(); coracao(g.ix, g.mar - g.ih - 120 * g.sc, 3); }
      }
      if (just.abraco && ilha.abraco <= 0) {
        ilha.abraco = 3; stats.abracos++; sfx('heart'); estrelas(1);
        dizDois('Gosto muito de ti, mãe!', 'Eu também gosto muito de ti, Isaac!', true);
      }
      if (ilha.abraco > 0) {
        ilha.abraco -= dt;
        if (Math.random() < dt * 6) { const g = geoIlha(); coracao(g.ix, g.mar - g.ih - 110 * g.sc, 1); }
      }
      const cr = ilha.caranguejo;
      cr.x += cr.dir * dt * 0.05; if (cr.x > 0.85) cr.dir = -1; if (cr.x < 0.15) cr.dir = 1;
      cr.aceno = Math.max(0, cr.aceno - dt);
      if (just.seguir) { dizDois('Adeus, ilha!', 'Vamos voltar de barco para o carro.', true); fazFade(function () { entra('estrada'); }); }
    }
    ilha.golfinhos.forEach(function (gf) { gf.p += dt * (gf.salto ? 0.5 : 0.7); });
    ilha.golfinhos = ilha.golfinhos.filter(function (gf) { return gf.p < 1; });
  }
  function toqueIlha(p) {
    const W = G.W, g = geoIlha();
    for (let i = 0; i < ilha.golfinhos.length; i++) {
      const gf = ilha.golfinhos[i], pos = posGolfinho(gf, g);
      if (dist(p.x, p.y, pos.x, pos.y) < 60 * g.sc) {
        gf.salto = true; estrelas(1); sfx('whee');
        diz('Olha, mãe, um golfinho a dar piruetas!', 'isaac', true);
        return;
      }
    }
    if (ilha.fase === 'la') {
      const cr = ilha.caranguejo, cx = g.ix - g.iw / 2 + cr.x * g.iw, cy = g.mar - g.ih * 0.45;
      if (dist(p.x, p.y, cx, cy) < 40 * g.sc) { cr.aceno = 1.5; sfx('giggle'); diz('Olá, caranguejo!', 'isaac', true); return; }
    }
    toqueNasPessoas(p);
  }
  function posGolfinho(gf, g) {
    const W = G.W;
    const a = gf.p * Math.PI;
    return { x: gf.x * W - (gf.p - 0.5) * 140 * g.sc, y: g.mar + 30 * g.sc - Math.sin(a) * (gf.salto ? 170 : 100) * g.sc, a: a };
  }

  /* ---------- o hotel ---------- */
  function entraHotel() {
    hotel = { fase: 'quarto', t: 0, dentes: false, historia: false, dentesT: 0, histT: 0, noiteT: 0, manhaT: 0,
      ov: { n: 0, p: -1, espera: 0, fimT: 0 }, sono: 0, contou: false, cantaT: 0 };
    banner('🏨 O HOTEL', 2200);
  }
  function apagaLuz(calado) {
    hotel.fase = 'noite'; hotel.noiteT = 0; hotel.sono = 1; sfx('clic');
    G.audio && (G.audio.tema = 'viagem noite');
    falaT = 6;
    if (!calado) {
      fala('Boa noite, mãe. Gosto muito de ti.', 'isaac');
      fala('Boa noite, Isaac. Dorme bem, meu querido.', 'mae', true);
    } else fala('Boa noite, Isaac. Gosto muito de ti.', 'mae', true);
    setTimeout(function () { if (modo === 'hotel') pedeFoto('Boa noite', true); }, 1500);
  }
  // a canção de embalar da mãe (inventada por nós)
  const CANCAO = ['Dorme, dorme, meu menino,', 'as estrelas vão brilhar.', 'A mãe está aqui contigo,', 'amanhã vamos viajar.'];
  function cantar() {
    hotel.cantaT = 13; sfx('magia');
    if (G.audio) G.audio.tema = 'viagem embalar';
    falaT = 13;
    fala('Mãe, cantas para mim?', 'isaac');
    CANCAO.forEach(function (l) { if (G.audio && G.audio.fala) G.audio.fala(l, true, 1.25); });
  }
  function updHotel(dt, t) {
    hotel.t += dt;
    if (just.cantar && hotel.cantaT <= 0) cantar();
    if (hotel.cantaT > 0) {
      hotel.cantaT -= dt;
      if (Math.random() < dt * 3) coracoes.push({ x: G.W * (hotel.fase === 'contar' ? 0.73 : 0.6) + rnd(-20, 20), y: G.H * 0.45, vy: rnd(-60, -35), vx: rnd(-20, 20), t: 0, vida: 2.4, ic: Math.random() < 0.5 ? '🎵' : '🎶' });
      if (hotel.cantaT <= 0 && hotel.fase !== 'noite') musica();
    }
    hotel.dentesT = Math.max(0, hotel.dentesT - dt);
    hotel.histT = Math.max(0, hotel.histT - dt);
    if (hotel.fase === 'quarto') {
      if (just.dentes) { hotel.dentesT = 3; hotel.dentes = true; sfx('brrr'); dizDois('Vamos lavar os dentes, mãe!', 'Para cima e para baixo!', true); }
      if (just.historia) {
        hotel.histT = 9; hotel.historia = true;
        falaT = 9;
        fala('Era uma vez um menino e a mãe, que foram de carro a muitos países.', 'mae');
        fala('Viram a praia, uma ilha e a neve. E no fim voltaram a casa, muito felizes.', 'mae', true);
      }
      if (just.luz) apagaLuz();
      if (just.contar) {
        // contar com a mente, para adormecer (pedido do Isaac, 2026-12-12: "antes de dormir também podemos contar com a mente, é muito bom")
        hotel.fase = 'contar'; hotel.contou = true; hotel.ov = { n: 0, p: -1, espera: 0, fimT: 0 }; hotel.sono = 0; sfx('pop');
        falaT = 6;
        fala('Mãe, vamos contar ovelhinhas de cabeça?', 'isaac');
        fala('Vamos! Deita-te e fecha os olhinhos. Toca nas ovelhas para saltarem.', 'mae', true);
      }
    } else if (hotel.fase === 'contar') {
      const ov = hotel.ov;
      if (ov.n < 10) {
        ov.espera += dt;
        if ((just.ovelha || just.toqueOvelha) && ov.p < 0) { ov.p = 0; ov.espera = 0; sfx('hop'); }
        if (ov.p < 0 && ov.espera > 5) { ov.p = 0; ov.espera = 0; sfx('hop'); }   // se ninguém tocar, salta sozinha
        if (ov.p >= 0) {
          ov.p += dt * 1.1;
          if (ov.p >= 1) {
            ov.p = -1; ov.n++; ov.espera = 0;
            hotel.sono = ov.n / 10;
            const N = ['Uma', 'Duas', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'];
            falaT = 2;
            if (ov.n < 10) fala(N[ov.n - 1] + (ov.n === 1 ? ' ovelhinha' : ''), ov.n % 2 ? 'isaac' : 'mae');
            else { fala('Dez ovelhinhas...', 'isaac'); fala('Dez. Dorme bem, meu querido.', 'mae', true); }
          }
        }
      } else {
        ov.fimT += dt;
        if (ov.fimT > 3.5) apagaLuz(true);
      }
    } else if (hotel.fase === 'noite') {
      hotel.noiteT += dt;
      if (just.sol || hotel.noiteT > 11) {
        hotel.fase = 'manha'; hotel.manhaT = 0; sfx('tada'); estrelas(2);
        dia = 2;
        musica();
        dizDois('Bom dia, mãe!', 'Bom dia! Vamos continuar a viagem?', true);
      }
    } else {
      hotel.manhaT += dt;
      if (just.seguir) fazFade(function () { entra('estrada'); });
    }
  }

  /* ---------- a casa ---------- */
  function entraCasa() {
    casa = { ativ: 'comer', ref: 0, comidas: [], comeT: 0, proxT: 0, fim: false, luz: REFEICOES[0].luz,
      torres: [[]], cai: null, bola: { de: 0, para: 1, p: 1, passes: 0 }, amigos: 0, chegam: 0, compras: [], tracos: [], cor: 0, papel: null, pontos: 0, elogio: false, isaacAnda: 0 };
    cid = null;
    preparaRefeicao();
    banner('🏡 EM CASA', 2400);
    setTimeout(function () { if (modo === 'casa') { dizDois('Chegámos à nossa casa!', REFEICOES[0].mae, true); } }, 400);
    setTimeout(function () { if (modo === 'casa') pedeFoto('Em casa', true); }, 1500);
  }
  function preparaRefeicao() {
    const r = REFEICOES[casa.ref];
    const quem = casa.amigos ? ['isaac', 'amigo0', 'mae', 'amigo1'] : ['isaac', 'mae'];
    casa.comidas = r.comidas.map(function (ic, i) { return { ic: ic, comido: false, voa: 0, quem: quem[i % quem.length] }; });
    // o que comprámos no mercado também vai para a mesa
    casa.compras.splice(0, 2).forEach(function (ic) { casa.comidas.push({ ic: ic, comido: false, voa: 0, quem: quem[casa.comidas.length % quem.length] }); });
    casa.luz = r.luz;
  }
  function geoCasa() {
    const W = G.W, H = G.H;
    const sc = clamp(Math.min(W, H) / 560, 0.6, 1.3);
    const R = clamp(Math.min(W, H) * 0.085, 34, 52);
    const chao = H * (W > H ? 0.74 : 0.64);
    const dirLivre = W - sa.r - 18 - R * 2 - 16;      // à direita estão os botões
    const cx = (sa.l + dirLivre) / 2;
    return { sc: sc, chao: chao, cx: cx, larg: dirLivre - sa.l, pe: Math.min(H - sa.b - 16, chao + 70 * sc) };
  }
  function updCasa(dt, t) {
    ['legos', 'bola', 'desenhar', 'comer'].forEach(function (a) {
      if (just[a] && casa.ativ !== a) {
        casa.ativ = a; sfx('pop');
        const F = { legos: ['Mãe, vamos brincar aos legos!', 'Vamos fazer uma torre muito alta!'], bola: ['Mãe, vamos jogar à bola!', 'Passa-me a bola, Isaac!'],
          desenhar: ['Mãe, vamos desenhar!', 'Desenha com o dedo no papel!'], comer: [REFEICOES[casa.ref].isaac, REFEICOES[casa.ref].mae] };
        dizDois(F[a][0], F[a][1], true);
        if (a === 'comer') casa.luz = REFEICOES[casa.ref].luz;
      }
    });
    if (just.sair) { saiDeCasa(); return; }
    if (just.denovo) { fazFade(function () { novaViagem(); camx = car.x - G.W * 0.35 / escala(); }); dizDois('Vamos fazer outra viagem, mãe!', 'Vamos!', true); }
    // comer
    casa.comidas.forEach(function (f) { if (f.voa > 0 && f.voa < 1) { f.voa += dt * 2.2; if (f.voa >= 1) { f.voa = 1; f.comido = true; sfx('nham'); } } });
    if (casa.proxT > 0) {
      casa.proxT -= dt;
      if (casa.proxT <= 0) {
        if (casa.ref < REFEICOES.length - 1) {
          casa.ref++; preparaRefeicao();
          banner(REFEICOES[casa.ref].nome, 2200);
          if (casa.ativ === 'comer') dizDois(REFEICOES[casa.ref].isaac, REFEICOES[casa.ref].mae, true);
        }
      }
    }
    if (casa.ativ === 'comer' && casa.proxT <= 0 && casa.comidas.length && casa.comidas.every(function (f) { return f.comido; })) {
      stats.refeicoes++; estrelas(2); festa = 1.5;
      const g = geoCasa(); coracao(g.cx, g.chao - 120 * g.sc, 4);
      if (casa.ref < REFEICOES.length - 1) { casa.proxT = 2.6; diz('Que bom! Obrigado, mãe!', 'isaac', true); casa.comidas = []; }
      else {
        casa.comidas = []; casa.fim = true; festa = 4;
        dizDois('Que dia tão bonito, mãe! Gosto muito de ti.', 'Eu também gosto muito de ti, Isaac. Boa noite!', true);
        banner('💕 FIM DA VIAGEM 💕', 3000);
      }
    }
    // os amigos tocam à campainha e entram (ou vão para casa deles)
    if (just.campainha) {
      if (!casa.amigos) {
        casa.amigos = 2; casa.chegam = 0; sfx('ping');
        falaT = 5; fala('Trim-trim! Chegaram os nossos amigos!', 'isaac'); fala('Olá! Viemos brincar contigo, Isaac!', 'amigo', true);
        if (casa.bola.de > 1) casa.bola.de = 0;
      } else {
        casa.amigos = 0; sfx('pop');
        falaT = 4; fala('Adeus! Até amanhã!', 'amigo'); fala('Adeus, amigos!', 'isaac', true);
        casa.bola.de = 0; casa.bola.para = 1; casa.bola.p = 1;
      }
      casa.comidas.forEach(function (f, i) { if (f.voa === 0) f.quem = (casa.amigos ? ['isaac', 'amigo0', 'mae', 'amigo1'] : ['isaac', 'mae'])[i % (casa.amigos ? 4 : 2)]; });
    }
    casa.chegam = Math.min(1, casa.chegam + dt * 0.8);
    // legos
    if (casa.cai) { casa.cai.p += dt * 2.8; if (casa.cai.p >= 1) { casa.torres[casa.torres.length - 1].push(casa.cai.cor); casa.cai = null; sfx('monta'); torreFeita(); } }
    // bola
    const b = casa.bola;
    if (b.p < 1) { b.p = Math.min(1, b.p + dt * 1.15); if (b.p >= 1) { b.de = b.para; sfx('pop'); } }
  }
  function torreFeita() {
    const tr = casa.torres[casa.torres.length - 1];
    if (tr.length >= 10) {
      estrelas(2); festa = 1.5;
      dizDois('Olha a nossa torre, mãe!', 'Que torre tão alta!', true);
      if (casa.torres.length < 3) casa.torres.push([]);
    } else if (tr.length === 5) diz('Mais uma, mãe!', 'isaac');
  }
  const CORES_LEGO = ['#e63946', '#ffd60a', '#3a86ff', '#52b788', '#ff8fab', '#f77f00', '#ffffff'];
  const CORES_LAPIS = ['#e63946', '#f77f00', '#ffd60a', '#52b788', '#3a86ff', '#9d4edd', '#2b2d42'];
  function toqueCasa(p, id) {
    const g = geoCasa();
    if (casa.ativ === 'desenhar') {
      const pp = casa.papel;
      if (pp && casa.paleta) {
        for (let i = 0; i < casa.paleta.length; i++) {
          const q = casa.paleta[i];
          if (dist(p.x, p.y, q.x, q.y) < q.r + 6) { casa.cor = i; sfx('pop'); return; }
        }
      }
      if (pp && p.x > pp.x && p.x < pp.x + pp.w && p.y > pp.y && p.y < pp.y + pp.h) {
        casa.tracos.push({ cor: CORES_LAPIS[casa.cor], pts: [[(p.x - pp.x) / pp.w, (p.y - pp.y) / pp.h]] });
        if (casa.tracos.length > 80) casa.tracos.shift();
        toques[id] = { tipo: 'desenho' };
        if (!casa.elogio && casa.pontos > 40) { casa.elogio = true; estrelas(2); diz('Que desenho tão bonito, Isaac!', 'mae', true); }
        return;
      }
      if (casa.limpa && dist(p.x, p.y, casa.limpa.x, casa.limpa.y) < casa.limpa.r + 6) { casa.tracos = []; sfx('whoosh'); return; }
      toqueNasPessoas(p);
      return;
    }
    if (toqueNasPessoas(p)) return;
    if (casa.ativ === 'comer') {
      if (!casa.geoComida) return;
      casa.comidas.forEach(function (f, i) {
        const q = casa.geoComida[i];
        if (!f.comido && f.voa === 0 && q && dist(p.x, p.y, q.x, q.y) < q.r * 1.25) {
          f.voa = 0.01; stats.comidas++;
          coracao(q.x, q.y - 20, 1);
          if (Math.random() < 0.4) diz(f.quem === 'mae' ? 'Hum, que bom!' : f.quem === 'isaac' ? 'Que delícia, mãe!' : 'Obrigado, Noélia!', f.quem === 'mae' || f.quem === 'isaac' ? f.quem : 'amigo');
        }
      });
      return;
    }
    if (casa.ativ === 'legos') {
      if (casa.cai) return;
      const tr = casa.torres[casa.torres.length - 1];
      if (tr.length >= 10) { casa.torres = [[]]; diz('Vamos fazer outra vez!', 'mae', true); return; }
      casa.cai = { p: 0, cor: CORES_LEGO[Math.floor(Math.random() * CORES_LEGO.length)], quem: tr.length % 2 ? 'mae' : 'isaac' };
      sfx('clic');
      return;
    }
    if (casa.ativ === 'bola') {
      const b = casa.bola;
      if (b.p < 1) return;
      // jogadores: 0 Isaac, 1 mãe, 2 e 3 os amigos
      const n = casa.amigos ? 4 : 2;
      let para = b.de;
      while (para === b.de) para = Math.floor(Math.random() * n);
      if (b.de !== 0 && Math.random() < 0.5) para = 0;   // a bola volta muitas vezes ao Isaac
      b.para = para; b.p = 0; b.passes++; sfx('kick');
      if (b.passes % 6 === 0) { estrelas(2); dizDois('Boa, mãe!', 'Boa, Isaac! És um craque!', true); }
      else if (Math.random() < 0.35) diz(['Toma, mãe!', 'Agora tu, Isaac!', 'Para ti, Isaac!', 'Passa-me a bola!'][b.de], b.de === 0 ? 'isaac' : b.de === 1 ? 'mae' : 'amigo');
    }
  }

  /* =====================================================================
     DESENHAR — as pessoas
     ===================================================================== */
  const PELE_M = '#f2c9a0', PELE_I = '#f6d2ad';
  // cabeça: (x,y) = centro da cabeça; r = raio
  function cabeca(c, x, y, r, quem, o) {
    o = o || {};
    const mae = quem === 'mae';
    const am = quem === 'amigo' ? AMIGOS[(o.v || 0) % AMIGOS.length] : null;
    if (am) {
      c.fillStyle = am.cabelo;
      if (am.estilo === 'trancas') { circ(c, x - r * 1.05, y + r * 0.1, r * 0.42, am.cabelo); circ(c, x + r * 1.05, y + r * 0.1, r * 0.42, am.cabelo); }
      if (am.estilo === 'rabo') { c.beginPath(); c.ellipse(x - r * 1.05, y - r * 0.2, r * 0.35, r * 0.7, 0.5, 0, TAU); c.fill(); }
      circ(c, x, y, r, am.pele);
      if (am.estilo === 'carac') for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.15); circ(c, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.38, am.cabelo); }
      else { c.beginPath(); c.arc(x, y - r * 0.1, r * 1.03, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); }
    } else if (mae) {   // cabelo comprido castanho, por trás
      c.fillStyle = '#7b4b2a';
      rr(c, x - r * 1.12, y - r * 0.9, r * 2.24, r * 2.25, r * 0.9); c.fill();
    }
    if (!am) circ(c, x, y, r, mae ? PELE_M : PELE_I);
    if (am) { /* já tem cabelo */ } else if (mae) {
      c.fillStyle = '#7b4b2a';
      c.beginPath(); c.arc(x, y - r * 0.12, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(x - r * 0.45, y - r * 0.72, r * 0.55, r * 0.3, -0.4, 0, TAU); c.fill();
      circ(c, x + r * 0.95, y - r * 0.55, r * 0.2, '#ff8fab');   // o ganchinho do cabelo
    } else {
      c.fillStyle = '#3b2a20';
      c.beginPath(); c.arc(x, y - r * 0.1, r * 1.03, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(x + r * 0.1, y - r * 0.85, r * 0.75, r * 0.32, 0.2, 0, TAU); c.fill();
    }
    // cara
    c.fillStyle = '#2b2d42';
    if (o.sono >= 0.95) o = Object.assign({}, o, { dorme: true });
    if (o.dorme) {
      c.strokeStyle = '#2b2d42'; c.lineWidth = Math.max(1, r * 0.1);
      c.beginPath(); c.arc(x - r * 0.35, y + r * 0.05, r * 0.15, 0, Math.PI); c.stroke();
      c.beginPath(); c.arc(x + r * 0.35, y + r * 0.05, r * 0.15, 0, Math.PI); c.stroke();
    } else {
      circ(c, x - r * 0.35, y + r * 0.02, r * 0.11, '#2b2d42');
      circ(c, x + r * 0.35, y + r * 0.02, r * 0.11, '#2b2d42');
      if (o.sono > 0) {   // as pálpebras a descer
        c.fillStyle = am ? am.pele : mae ? PELE_M : PELE_I;
        const ph = r * 0.26 * o.sono;
        c.fillRect(x - r * 0.5, y + r * 0.02 - r * 0.13, r * 0.3, ph);
        c.fillRect(x + r * 0.2, y + r * 0.02 - r * 0.13, r * 0.3, ph);
      }
    }
    c.globalAlpha = 0.45; circ(c, x - r * 0.58, y + r * 0.35, r * 0.17, '#ff6b81'); circ(c, x + r * 0.58, y + r * 0.35, r * 0.17, '#ff6b81'); c.globalAlpha = 1;
    c.strokeStyle = '#9d0208'; c.lineWidth = Math.max(1, r * 0.1); c.lineCap = 'round';
    c.beginPath();
    if (o.come) c.arc(x, y + r * 0.42, r * 0.17, 0, TAU);
    else c.arc(x, y + r * 0.3, r * 0.3, 0.2, Math.PI - 0.2);
    c.stroke();
  }
  // pessoa de pé: (x,y) = pés; s = escala; quem = 'mae' | 'isaac'
  function pessoa(c, x, y, s, quem, o) {
    o = o || {};
    const mae = quem === 'mae';
    const am = quem === 'amigo' ? AMIGOS[(o.v || 0) % AMIGOS.length] : null;
    const h = (mae ? 128 : am ? 82 : 88) * s;
    const perna = h * 0.38, corpo = h * 0.36, r = h * 0.125;
    const passo = Math.sin(o.anda || 0) * (o.anda ? h * 0.06 : 0);
    if (o.salto) y -= o.salto;
    alvos.push({ x: x, y: y, w: h * 0.5, h: h, quem: quem, o: o.ref || {}, ola: o.ola });
    const pele = am ? am.pele : mae ? PELE_M : PELE_I;
    c.save();
    c.lineCap = 'round';
    // pernas
    c.strokeStyle = pele; c.lineWidth = h * 0.075;
    c.beginPath(); c.moveTo(x - h * 0.05, y - perna); c.lineTo(x - h * 0.06 + passo, y - 2); c.stroke();
    c.beginPath(); c.moveTo(x + h * 0.05, y - perna); c.lineTo(x + h * 0.06 - passo, y - 2); c.stroke();
    c.fillStyle = mae ? '#d62828' : '#1d3557';
    c.beginPath(); c.ellipse(x - h * 0.07 + passo, y - 1, h * 0.06, h * 0.03, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + h * 0.07 - passo, y - 1, h * 0.06, h * 0.03, 0, 0, TAU); c.fill();
    const top = y - perna - corpo;
    if (mae) {   // vestido
      c.fillStyle = o.cor || '#2a9d8f';
      c.beginPath(); c.moveTo(x - h * 0.12, top); c.lineTo(x + h * 0.12, top); c.lineTo(x + h * 0.2, y - perna + h * 0.08); c.lineTo(x - h * 0.2, y - perna + h * 0.08); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)';
      for (let i = 0; i < 5; i++) circ(c, x - h * 0.12 + i * h * 0.06, y - perna + h * 0.0 - (i % 2) * h * 0.08, h * 0.012, '#ffffff');
    } else {     // t-shirt e calções
      c.fillStyle = am ? am.cor : (o.cor || '#f77f00');
      rr(c, x - h * 0.15, top, h * 0.3, corpo * 0.8, h * 0.05); c.fill();
      if (am && am.saia) { c.fillStyle = am.saia; c.beginPath(); c.moveTo(x - h * 0.15, top + corpo * 0.7); c.lineTo(x + h * 0.15, top + corpo * 0.7); c.lineTo(x + h * 0.21, top + corpo * 1.12); c.lineTo(x - h * 0.21, top + corpo * 1.12); c.closePath(); c.fill(); }
      else { c.fillStyle = am ? '#495057' : '#264653'; rr(c, x - h * 0.14, top + corpo * 0.72, h * 0.28, corpo * 0.36, h * 0.03); c.fill(); }
      if (!am) emo(c, '⭐', x, top + corpo * 0.38, h * 0.11);
    }
    // braços
    c.strokeStyle = pele; c.lineWidth = h * 0.06;
    const ombro = top + h * 0.04;
    const lb = h * 0.3;
    const dir = o.dir || 1;
    // braço de trás
    c.beginPath(); c.moveTo(x - h * 0.13 * dir, ombro);
    if (o.abraco) c.lineTo(x + h * 0.16 * dir, ombro + lb * 0.3);
    else c.lineTo(x - h * 0.21 * dir, ombro + lb * 0.85);
    c.stroke();
    // braço da frente (acena, abraça, segura)
    let mx, my;
    if (o.acena || o.braco) { mx = x + h * 0.27 * dir; my = ombro - lb * 0.75 + Math.sin(tempo * 9) * lb * 0.15; }
    else if (o.abraco) { mx = x + h * 0.36 * dir; my = ombro + lb * 0.25; }
    else if (o.segura) { mx = x + h * 0.26 * dir; my = ombro + lb * 0.5; }
    else { mx = x + h * 0.2 * dir; my = ombro + lb * 0.85; }
    c.beginPath(); c.moveTo(x + h * 0.13 * dir, ombro); c.lineTo(mx, my); c.stroke();
    if (o.segura) emo(c, o.segura, mx + h * 0.03 * dir, my - h * 0.03, h * 0.2);
    cabeca(c, x, top - r * 0.85, r, quem, o);
    if (o.balao) {
      c.font = 'bold ' + Math.round(Math.max(13, h * 0.15)) + 'px sans-serif';
      const bw = c.measureText(o.balao).width + 16, bx = x - bw / 2, by = top - r * 2 - h * 0.28;
      c.fillStyle = '#ffffff'; rr(c, bx, by, bw, h * 0.22, 8); c.fill();
      c.beginPath(); c.moveTo(x - 5, by + h * 0.22 - 1); c.lineTo(x + 5, by + h * 0.22 - 1); c.lineTo(x, by + h * 0.28); c.fill();
      c.fillStyle = '#2b2d42'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.balao, x, by + h * 0.11);
    }
    c.restore();
  }

  /* ---------- o carro (de lado, virado para a direita) ---------- */
  function carro(c, x, y, s, t, v) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const bob = Math.sin(t * 13) * Math.min(1, v / 200) * 1.3;
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0, 2, 100, 9, 0, 0, TAU); c.fill();
    c.translate(0, bob);
    // mala no tejadilho
    c.fillStyle = '#6c757d'; c.fillRect(-48, -104, 92, 5);
    c.fillStyle = '#e9c46a'; rr(c, -40, -124, 52, 21, 5); c.fill();
    c.fillStyle = '#f4a261'; rr(c, 16, -120, 26, 17, 4); c.fill();
    c.strokeStyle = '#8d6e63'; c.lineWidth = 2; c.strokeRect(-14, -124, 1, 21);
    // cabine
    c.fillStyle = '#ff6b6b';
    c.beginPath(); c.moveTo(-70, -62); c.lineTo(-56, -100); c.lineTo(36, -100); c.lineTo(66, -62); c.closePath(); c.fill();
    // janelas com os dois lá dentro
    c.save();
    c.beginPath(); c.moveTo(-60, -64); c.lineTo(-50, -93); c.lineTo(-10, -93); c.lineTo(-10, -64); c.closePath();
    c.moveTo(-2, -64); c.lineTo(-2, -93); c.lineTo(32, -93); c.lineTo(56, -64); c.closePath();
    c.fillStyle = '#cdeffd'; c.fill(); c.clip();
    cabeca(c, -32, -76, 13, 'isaac');                 // o Isaac atrás, na cadeirinha
    cabeca(c, 20, -78, 14, 'mae');                    // a mãe a conduzir
    c.strokeStyle = '#2b2d42'; c.lineWidth = 3; c.beginPath(); c.arc(40, -64, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(-40, -93); c.lineTo(-30, -93); c.lineTo(-48, -64); c.lineTo(-58, -64); c.fill();
    c.restore();
    // carroçaria
    c.fillStyle = '#ff6b6b'; rr(c, -96, -66, 192, 46, 16); c.fill();
    c.fillStyle = '#e85d5d'; rr(c, -96, -36, 192, 16, 8); c.fill();
    c.strokeStyle = '#c94b4b'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -64); c.lineTo(-6, -24); c.stroke();
    c.fillStyle = '#fff3b0'; rr(c, 82, -58, 14, 12, 4); c.fill();
    c.fillStyle = '#ff4d4d'; rr(c, -98, -58, 8, 12, 3); c.fill();
    emo(c, '💕', -50, -44, 14);
    // rodas
    [-58, 58].forEach(function (wx) {
      circ(c, wx, -18, 19, '#2b2d42'); circ(c, wx, -18, 10, '#dee2e6');
      c.strokeStyle = '#6c757d'; c.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) { const a = car.roda + i * TAU / 3; c.beginPath(); c.moveTo(wx, -18); c.lineTo(wx + Math.cos(a) * 9, -18 + Math.sin(a) * 9); c.stroke(); }
    });
    c.restore();
  }

  /* ---------- bandeiras (desenhadas, porque as bandeiras emoji não aparecem em todo o lado) ---------- */
  function bandeira(c, x, y, w, h, i) {
    c.save();
    const id = PAISES[i].id;
    if (id === 'portugal') {
      c.fillStyle = '#046a38'; c.fillRect(x, y, w * 0.4, h);
      c.fillStyle = '#da291c'; c.fillRect(x + w * 0.4, y, w * 0.6, h);
      circ(c, x + w * 0.4, y + h / 2, h * 0.28, '#ffcd00');
      c.fillStyle = '#da291c'; rr(c, x + w * 0.4 - h * 0.13, y + h / 2 - h * 0.15, h * 0.26, h * 0.3, h * 0.08); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(x + w * 0.4 - h * 0.07, y + h / 2 - h * 0.08, h * 0.14, h * 0.16);
    } else if (id === 'espanha') {
      c.fillStyle = '#c60b1e'; c.fillRect(x, y, w, h);
      c.fillStyle = '#ffc400'; c.fillRect(x, y + h * 0.25, w, h * 0.5);
    } else if (id === 'franca') {
      c.fillStyle = '#0055a4'; c.fillRect(x, y, w / 3, h);
      c.fillStyle = '#ffffff'; c.fillRect(x + w / 3, y, w / 3, h);
      c.fillStyle = '#ef4135'; c.fillRect(x + 2 * w / 3, y, w / 3, h);
    } else if (id === 'italia') {
      c.fillStyle = '#009246'; c.fillRect(x, y, w / 3, h);
      c.fillStyle = '#ffffff'; c.fillRect(x + w / 3, y, w / 3, h);
      c.fillStyle = '#ce2b37'; c.fillRect(x + 2 * w / 3, y, w / 3, h);
    } else {
      c.fillStyle = '#da291c'; c.fillRect(x, y, w, h);
      const m = Math.min(w, h);
      c.fillStyle = '#ffffff';
      c.fillRect(x + w / 2 - m * 0.1, y + h / 2 - m * 0.32, m * 0.2, m * 0.64);
      c.fillRect(x + w / 2 - m * 0.32, y + h / 2 - m * 0.1, m * 0.64, m * 0.2);
    }
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1; c.strokeRect(x, y, w, h);
    c.restore();
  }

  /* ---------- a paisagem (em unidades do mundo: y=0 é a beira da estrada, para cima negativo) ---------- */
  function arvore(c, tipo, s, v, neve) {
    c.save(); c.scale(s, s);
    if (tipo === 'cipreste') {
      c.fillStyle = '#6d4c41'; c.fillRect(-4, -14, 8, 14);
      c.fillStyle = '#2d6a4f'; c.beginPath(); c.ellipse(0, -70, 16, 62, 0, 0, TAU); c.fill();
    } else if (tipo === 'pinheiro') {
      c.fillStyle = '#6d4c41'; c.fillRect(-5, -16, 10, 16);
      for (let i = 0; i < 3; i++) {
        const yy = -20 - i * 28, w = 42 - i * 10;
        c.fillStyle = '#2d6a4f'; c.beginPath(); c.moveTo(-w, yy); c.lineTo(w, yy); c.lineTo(0, yy - 44); c.closePath(); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-w * 0.45, yy - 24); c.lineTo(w * 0.45, yy - 24); c.lineTo(0, yy - 44); c.closePath(); c.fill();
      }
    } else {
      const cor = tipo === 'oliveira' ? '#8aa66b' : tipo === 'sobreiro' ? '#4f8a3c' : '#5fa04e';
      c.strokeStyle = '#6d4c41'; c.lineWidth = tipo === 'oliveira' ? 9 : 11; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(tipo === 'oliveira' ? 10 : 0, -30, 0, -52); c.stroke();
      c.fillStyle = cor;
      const w = tipo === 'sobreiro' ? 58 : 44;
      circ(c, -w * 0.5, -60, 26, cor); circ(c, w * 0.5, -62, 26, cor); circ(c, 0, -80, 30, cor);
      c.fillStyle = 'rgba(255,255,255,0.12)'; circ(c, -8, -88, 12, 'rgba(255,255,255,0.12)');
      if (tipo === 'platano' && v < 0.4) { circ(c, 18, -70, 4, '#e63946'); circ(c, -14, -58, 4, '#e63946'); }
    }
    c.restore();
  }
  function casaPais(c, tipo, s, v) {
    c.save(); c.scale(s, s);
    const w = 90, h = 64;
    const paredes = { pt: '#ffffff', es: '#fff8ec', fr: '#f3e3c3', it: '#e9a86b', ch: '#a1673f' };
    const telha = { pt: '#e76f51', es: '#c1440e', fr: '#5c677d', it: '#c8553d', ch: '#ffffff' };
    c.fillStyle = paredes[tipo]; c.fillRect(-w / 2, -h, w, h);
    if (tipo === 'pt') {   // a faixa de azulejos
      for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#1d4e89' : '#7fb3e6'; c.fillRect(-w / 2 + i * 10, -h + 20, 10, 10); }
    }
    if (tipo === 'ch') { c.fillStyle = '#7f4f24'; for (let i = 0; i < 6; i++) c.fillRect(-w / 2, -h + i * 11, w, 2); }
    c.fillStyle = telha[tipo];
    const alto = tipo === 'fr' || tipo === 'ch' ? 44 : 26;
    c.beginPath(); c.moveTo(-w / 2 - 10, -h); c.lineTo(w / 2 + 10, -h); c.lineTo(0, -h - alto); c.closePath(); c.fill();
    if (tipo === 'ch') { c.fillStyle = '#dbe7f0'; c.fillRect(-w / 2 - 10, -h - 2, w + 20, 4); }
    const jan = tipo === 'it' ? '#2d6a4f' : tipo === 'fr' ? '#3a86ff' : '#1d3557';
    c.fillStyle = '#9ad1f5'; c.fillRect(-30, -h + 34, 16, 16); c.fillRect(14, -h + 34, 16, 16);
    c.fillStyle = jan; c.fillRect(-36, -h + 34, 5, 16); c.fillRect(-13, -h + 34, 5, 16); c.fillRect(8, -h + 34, 5, 16); c.fillRect(31, -h + 34, 5, 16);
    c.fillStyle = tipo === 'ch' ? '#5a3825' : '#8d5524'; c.fillRect(-8, -26, 16, 26);
    if (tipo === 'es' || tipo === 'it') { circ(c, -22, -h + 54, 4, '#e63946'); circ(c, 22, -h + 54, 4, '#ff8fab'); }
    if (tipo === 'ch') emo(c, '❤️', 0, -h - 14, 10);
    c.restore();
  }
  function monumento(c, sub, t) {
    c.save();
    if (sub === 'torre') {      // uma torre de pedra na beira do rio
      c.fillStyle = '#4ea8de'; c.fillRect(-120, -16, 240, 16);
      c.fillStyle = '#e9dcc0'; c.fillRect(-36, -170, 72, 156);
      for (let i = 0; i < 5; i++) c.fillRect(-40 + i * 18, -184, 10, 16);
      c.fillStyle = '#d4c19c'; c.fillRect(-48, -110, 96, 12);
      c.fillStyle = '#5c677d'; rr(c, -9, -150, 18, 26, 9); c.fill(); rr(c, -9, -80, 18, 26, 9); c.fill();
      bandeira(c, 6, -226, 34, 22, 0); c.fillStyle = '#495057'; c.fillRect(4, -228, 3, 46);
    } else if (sub === 'eletrico') {
      c.strokeStyle = '#495057'; c.lineWidth = 2; c.beginPath(); c.moveTo(-160, -118); c.lineTo(160, -118); c.stroke();
      c.beginPath(); c.moveTo(10, -100); c.lineTo(30, -118); c.stroke();
      c.fillStyle = '#ffd60a'; rr(c, -70, -100, 140, 84, 12); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(-70, -40, 140, 8);
      c.fillStyle = '#9ad1f5'; for (let i = 0; i < 4; i++) rr(c, -60 + i * 32, -88, 24, 30, 4), c.fill();
      circ(c, -40, -12, 10, '#2b2d42'); circ(c, 40, -12, 10, '#2b2d42');
      c.fillStyle = '#d62828'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillText('28', 0, -24);
    } else if (sub === 'moinhos') {
      [-90, 0, 90].forEach(function (mx, i) {
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(mx - 22, 0); c.lineTo(mx + 22, 0); c.lineTo(mx + 16, -90); c.lineTo(mx - 16, -90); c.closePath(); c.fill();
        c.fillStyle = '#343a40'; c.beginPath(); c.moveTo(mx - 20, -90); c.lineTo(mx + 20, -90); c.lineTo(mx, -112); c.closePath(); c.fill();
        c.fillStyle = '#495057'; c.fillRect(mx - 6, -28, 12, 28);
        c.save(); c.translate(mx, -94); c.rotate(t * 0.8 + i);
        for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.fillStyle = '#c9a66b'; c.fillRect(2, -5, 56, 10); c.strokeStyle = '#8d6e63'; c.lineWidth = 1; c.strokeRect(2, -5, 56, 10); }
        c.restore();
      });
    } else if (sub === 'palacio') {
      c.fillStyle = '#f6e7cb'; c.fillRect(-140, -110, 280, 110);
      c.fillStyle = '#e07a5f'; c.fillRect(-150, -122, 300, 14);
      for (let i = 0; i < 5; i++) {
        const ax = -112 + i * 56;
        c.fillStyle = '#7f5539'; c.beginPath(); c.moveTo(ax - 18, 0); c.lineTo(ax - 18, -48); c.arc(ax, -52, 20, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(ax + 18, 0); c.closePath(); c.fill();
      }
      c.fillStyle = '#f6e7cb'; c.fillRect(-150, -170, 40, 60); c.fillRect(110, -170, 40, 60);
      c.fillStyle = '#e07a5f'; c.beginPath(); c.moveTo(-154, -170); c.lineTo(-106, -170); c.lineTo(-130, -200); c.fill(); c.beginPath(); c.moveTo(106, -170); c.lineTo(154, -170); c.lineTo(130, -200); c.fill();
    } else if (sub === 'torreFerro') {   // uma torre de ferro muito alta
      c.strokeStyle = '#8d6e63'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-80, 0); c.quadraticCurveTo(-30, -110, -10, -300); c.lineTo(10, -300); c.quadraticCurveTo(30, -110, 80, 0); c.stroke();
      c.lineWidth = 2;
      for (let i = 1; i < 12; i++) {
        const yy = -i * 24, w = 80 * Math.pow(1 - i / 12.5, 1.7) + 10;
        c.beginPath(); c.moveTo(-w, yy); c.lineTo(w, yy - 24); c.moveTo(w, yy); c.lineTo(-w, yy - 24); c.stroke();
      }
      c.fillStyle = '#8d6e63'; c.fillRect(-58, -92, 116, 8); c.fillRect(-30, -180, 60, 6);
      c.beginPath(); c.moveTo(-40, 0); c.arc(0, 0, 40, Math.PI, 0); c.fillStyle = PAISES[2].relva; c.fill();
      c.fillRect(-2, -330, 4, 30);
    } else if (sub === 'castelo') {
      c.fillStyle = '#f8f9fa'; c.fillRect(-100, -100, 200, 100);
      [-100, -30, 40, 100].forEach(function (tx, i) {
        const w = i === 1 || i === 2 ? 34 : 40, hh = i === 1 || i === 2 ? 150 : 130;
        c.fillStyle = '#f8f9fa'; c.fillRect(tx - w / 2, -hh, w, hh);
        c.fillStyle = '#3a6ea5'; c.beginPath(); c.moveTo(tx - w / 2 - 6, -hh); c.lineTo(tx + w / 2 + 6, -hh); c.lineTo(tx, -hh - 60); c.closePath(); c.fill();
        c.fillStyle = '#9ad1f5'; rr(c, tx - 6, -hh + 20, 12, 18, 6); c.fill();
      });
      c.fillStyle = '#8d5524'; c.beginPath(); c.moveTo(-18, 0); c.lineTo(-18, -34); c.arc(0, -34, 18, Math.PI, 0); c.lineTo(18, 0); c.fill();
    } else if (sub === 'torreTorta') {
      c.save(); c.rotate(0.09);
      c.fillStyle = '#f5f0e6'; c.fillRect(-34, -220, 68, 220);
      c.strokeStyle = '#d6ccb8'; c.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const yy = -i * 31 - 10;
        c.beginPath(); c.moveTo(-36, yy); c.lineTo(36, yy); c.stroke();
        for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(-24 + k * 16, yy - 12, 5, Math.PI, 0); c.stroke(); }
      }
      c.fillStyle = '#ece3d1'; c.fillRect(-26, -244, 52, 24);
      c.restore();
    } else if (sub === 'arena') {
      c.fillStyle = '#d9b382';
      c.beginPath(); c.moveTo(-170, 0); c.lineTo(-170, -120); c.quadraticCurveTo(-90, -150, 20, -140); c.lineTo(60, -100); c.lineTo(110, -110); c.lineTo(170, -80); c.lineTo(170, 0); c.closePath(); c.fill();
      c.fillStyle = '#7f5539';
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
        const ax = -150 + i * 38, ay = -14 - r * 38;
        if (ay < -100 && i > 4) continue;
        c.beginPath(); c.moveTo(ax - 10, ay); c.lineTo(ax - 10, ay - 16); c.arc(ax, ay - 16, 10, Math.PI, 0); c.lineTo(ax + 10, ay); c.fill();
      }
    } else if (sub === 'teleferico') {
      c.fillStyle = '#b7c9d6'; c.beginPath(); c.moveTo(-60, 0); c.lineTo(160, -230); c.lineTo(320, 0); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(110, -178); c.lineTo(160, -230); c.lineTo(210, -178); c.lineTo(180, -186); c.lineTo(160, -170); c.lineTo(135, -186); c.closePath(); c.fill();
      c.fillStyle = '#6c757d'; c.fillRect(-90, -100, 8, 100); c.fillRect(150, -250, 8, 30);
      c.strokeStyle = '#343a40'; c.lineWidth = 2; c.beginPath(); c.moveTo(-86, -100); c.lineTo(154, -246); c.stroke();
      const p = (t * 0.06) % 1, gx = -86 + p * 240, gy = -100 - p * 146;
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy + 14); c.stroke();
      c.fillStyle = '#e63946'; rr(c, gx - 16, gy + 14, 32, 24, 6); c.fill();
      c.fillStyle = '#cdeffd'; c.fillRect(gx - 11, gy + 18, 22, 9);
    } else if (sub === 'boneco') {
      circ(c, 0, -44, 46, '#ffffff'); circ(c, 0, -118, 34, '#ffffff'); circ(c, 0, -172, 26, '#ffffff');
      circ(c, -9, -178, 3.5, '#2b2d42'); circ(c, 9, -178, 3.5, '#2b2d42');
      c.fillStyle = '#f77f00'; c.beginPath(); c.moveTo(0, -172); c.lineTo(22, -168); c.lineTo(0, -165); c.fill();
      c.fillStyle = '#e63946'; c.fillRect(-28, -150, 56, 10); c.fillRect(14, -150, 10, 30);
      c.fillStyle = '#2b2d42'; c.fillRect(-22, -206, 44, 8); c.fillRect(-15, -232, 30, 26);
      circ(c, 0, -120, 4, '#2b2d42'); circ(c, 0, -100, 4, '#2b2d42'); circ(c, 0, -60, 4, '#2b2d42');
      c.strokeStyle = '#6d4c41'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-32, -120); c.lineTo(-70, -150 + Math.sin(t * 3) * 6); c.stroke();
      c.beginPath(); c.moveTo(32, -120); c.lineTo(70, -140); c.stroke();
    }
    c.restore();
  }
  function arco(c, i) {
    c.fillStyle = '#6c757d'; c.fillRect(-120, -150, 12, 150); c.fillRect(108, -150, 12, 150);
    c.fillStyle = '#ffffff'; rr(c, -130, -190, 260, 48, 10); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 3; rr(c, -130, -190, 260, 48, 10); c.stroke();
    bandeira(c, -118, -182, 50, 32, i);
    c.fillStyle = '#2b2d42'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(PAISES[i].nome, 28, -166);
  }
  function banca(c, i, t) {
    const p = PAISES[i];
    c.fillStyle = '#a0522d'; c.fillRect(-60, -62, 120, 62);
    c.fillStyle = '#deb887'; c.fillRect(-66, -66, 132, 8);
    // toldo às riscas com as cores da bandeira
    const cores = { portugal: ['#046a38', '#da291c'], espanha: ['#c60b1e', '#ffc400'], franca: ['#0055a4', '#ffffff'], italia: ['#009246', '#ce2b37'], suica: ['#da291c', '#ffffff'] }[p.id];
    for (let k = 0; k < 6; k++) { c.fillStyle = cores[k % 2]; c.beginPath(); c.moveTo(-70 + k * 23.3, -120); c.lineTo(-70 + (k + 1) * 23.3, -120); c.lineTo(-70 + (k + 1) * 23.3, -104); c.arc(-70 + k * 23.3 + 11.66, -104, 11.66, 0, Math.PI); c.closePath(); c.fill(); }
    c.fillStyle = '#6d4c41'; c.fillRect(-64, -120, 5, 58); c.fillRect(59, -120, 5, 58);
    p.comida.forEach(function (ic, k) { if (ic === 'nata') nata(c, -22 + k * 44, -76, 16); else emo(c, ic, -22 + k * 44, -80, 28); });
    emo(c, '🍽️', 0, -140 + Math.sin(t * 3) * 4, 24);
  }
  function nata(c, x, y, r) {   // o pastel de nata
    c.fillStyle = '#d4a056'; c.beginPath(); c.ellipse(x, y, r, r * 0.55, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(x, y - r * 0.08, r * 0.78, r * 0.4, 0, 0, TAU); c.fill();
    c.fillStyle = '#8b4513'; circ(c, x - r * 0.2, y - r * 0.12, r * 0.16, '#8b4513'); circ(c, x + r * 0.25, y - r * 0.02, r * 0.12, '#a0522d');
  }
  function paragem(c, sub, t, gyk) {
    if (sub === 'praia' || sub === 'ilha') {
      // o mar ao fundo
      c.fillStyle = '#f2d398'; c.fillRect(-520, -24, 820, 24);
      const g = c.createLinearGradient(0, -110, 0, -20);
      g.addColorStop(0, '#48cae4'); g.addColorStop(1, '#0096c7');
      c.fillStyle = g; c.fillRect(-520, -110, 820, 88);
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3;
      for (let i = 0; i < 9; i++) { const wx = -500 + i * 90 + Math.sin(t * 2 + i) * 10; c.beginPath(); c.arc(wx, -40 - (i % 3) * 22, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      if (sub === 'praia') {
        c.strokeStyle = '#6d4c41'; c.lineWidth = 5; c.beginPath(); c.moveTo(-140, 0); c.lineTo(-150, -110); c.stroke();
        c.fillStyle = '#ff595e'; c.beginPath(); c.arc(-150, -110, 60, Math.PI, 0); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-150, -110); c.lineTo(-170, -168); c.lineTo(-130, -168); c.closePath(); c.fill();
      } else {
        c.fillStyle = '#8d6e63'; c.fillRect(-60, -40, 260, 10);
        for (let i = 0; i < 6; i++) c.fillRect(-56 + i * 48, -40, 6, 40);
        const bob = Math.sin(t * 2) * 4;
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(60, -52 + bob); c.lineTo(180, -52 + bob); c.lineTo(160, -30 + bob); c.lineTo(78, -30 + bob); c.closePath(); c.fill();
        c.fillStyle = '#6d4c41'; c.fillRect(118, -150 + bob, 4, 98);
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(122, -148 + bob); c.lineTo(122, -60 + bob); c.lineTo(176, -60 + bob); c.closePath(); c.fill();
        c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(118, -146 + bob); c.lineTo(118, -70 + bob); c.lineTo(76, -70 + bob); c.closePath(); c.fill();
      }
      placa(c, 210, sub === 'praia' ? '🏖️' : '⛵');
    } else if (sub === 'hotel') {
      c.fillStyle = '#ffb4a2'; c.fillRect(-100, -260, 200, 260);
      c.fillStyle = '#e5989b'; c.fillRect(-110, -272, 220, 16);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) {
        c.fillStyle = (r + k) % 3 ? '#fff3b0' : '#9ad1f5';
        c.fillRect(-80 + k * 44, -240 + r * 44, 28, 26);
      }
      c.fillStyle = '#6d4c41'; c.fillRect(-22, -44, 44, 44);
      c.fillStyle = '#e63946'; rr(c, -70, -310, 140, 38, 8); c.fill();
      c.fillStyle = '#ffffff'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOTEL', 0, -290);
      emo(c, '⭐⭐⭐', 0, -326, 16);
    } else if (sub === 'casa') {
      placa(c, 0, '🏡');
    }
  }
  function placa(c, x, ic) {
    c.fillStyle = '#6d4c41'; c.fillRect(x - 4, -110, 8, 110);
    c.fillStyle = '#2a9d8f'; rr(c, x - 44, -160, 88, 56, 10); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; rr(c, x - 40, -156, 80, 48, 8); c.stroke();
    emo(c, ic, x, -132, 30);
  }
  function casaFamilia(c) {   // a nossa casa, de onde saem
    c.fillStyle = '#fefae0'; c.fillRect(-100, -120, 200, 120);
    c.fillStyle = '#bc4749'; c.beginPath(); c.moveTo(-120, -120); c.lineTo(120, -120); c.lineTo(0, -190); c.closePath(); c.fill();
    c.fillStyle = '#8d5524'; c.fillRect(-20, -60, 40, 60);
    c.fillStyle = '#9ad1f5'; c.fillRect(-80, -96, 40, 34); c.fillRect(40, -96, 40, 34);
    emo(c, '💕', 0, -150, 22);
    for (let i = 0; i < 5; i++) { circ(c, -90 + i * 12, -6, 6, ['#ff8fab', '#ffd60a', '#e63946', '#ffffff', '#9d4edd'][i]); }
  }
  function bicho(c, tipo, t, k) {
    const pas = Math.sin(t * 10 + k) * 3;
    if (tipo === 'ovelha') {
      c.fillStyle = '#2b2d42'; c.fillRect(-14, -14, 5, 14 + pas * 0.3); c.fillRect(10, -14, 5, 14 - pas * 0.3);
      ['#ffffff', '#f8f9fa'].forEach(function () {});
      for (let i = 0; i < 6; i++) circ(c, -16 + i * 7, -26 + (i % 2) * 6, 12, '#ffffff');
      circ(c, 26, -30, 9, '#2b2d42'); circ(c, 29, -32, 2, '#ffffff');
    } else if (tipo === 'pato') {
      c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(0, -10, 13, 9, 0, 0, TAU); c.fill();
      circ(c, 10, -22, 7, '#ffd60a'); circ(c, 12, -24, 1.6, '#2b2d42');
      c.fillStyle = '#f77f00'; c.beginPath(); c.moveTo(16, -22); c.lineTo(24, -20); c.lineTo(16, -18); c.fill();
      c.fillRect(-4, -2, 3, 3 + pas * 0.3); c.fillRect(3, -2, 3, 3 - pas * 0.3);
    } else {
      c.fillStyle = '#2b2d42'; [-26, -14, 14, 26].forEach(function (lx, i) { c.fillRect(lx, -24, 6, 24 + (i % 2 ? pas : -pas) * 0.3); });
      c.fillStyle = '#ffffff'; rr(c, -34, -58, 70, 36, 14); c.fill();
      c.fillStyle = '#2b2d42'; circ(c, -12, -44, 8, '#2b2d42'); circ(c, 14, -50, 6, '#2b2d42');
      c.fillStyle = '#ffffff'; rr(c, 30, -72, 26, 24, 10); c.fill();
      c.fillStyle = '#ffb4a2'; rr(c, 40, -58, 18, 12, 5); c.fill();
      circ(c, 40, -66, 2.4, '#2b2d42');
      c.fillStyle = '#ffd60a'; c.fillRect(30, -40, 6, 8);
    }
  }

  function escala() { return clamp(Math.min(G.H / 560, G.W / 380), 0.62, 1.5); }
  function chaoY() { return G.H * (G.W > G.H ? 0.66 : 0.62); }

  function desenhaEstrada(c, t) {
    const W = G.W, H = G.H, k = escala(), gy = chaoY();
    const h = horaEstrada();
    desenhaCeu(c, t, h, 0, gy);
    for (const n of nuvens) {
      const nx = ((n.x * W * 1.6 - camx * k * 0.05) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3;
      if (G.gfx && G.gfx.cloud) G.gfx.cloud(c, nx, n.y * gy, n.s * k, 0.85);
    }
    // montes ao longe (as cores mudam devagar na fronteira)
    const pi = paisDe(car.x), pr = PAISES[pi], ant = PAISES[Math.max(0, pi - 1)];
    const tb = pi > 0 ? clamp((car.x - pi * SEG) / 700, 0, 1) : 1;
    const noite = clamp((h - 0.7) / 0.3, 0, 1) * 0.35;
    const m1 = mix(mix(ant.monte2, pr.monte2, tb), '#1b2050', noite), m2 = mix(mix(ant.monte, pr.monte, tb), '#1b2050', noite);
    const neve = (pr.neve ? tb : 0) + (ant.neve ? 1 - tb : 0);
    [[0.12, m1, 170, 330], [0.3, m2, 110, 230]].forEach(function (L, li) {
      const off = camx * k * L[0];
      const esp = L[3] * k;
      c.fillStyle = L[1];
      c.beginPath(); c.moveTo(0, gy);
      const i0 = Math.floor(off / esp) - 1;
      for (let i = i0; i < i0 + W / esp + 3; i++) {
        const px = i * esp - off, ph = (L[2] * (0.6 + semente(i, li + 3) * 0.6)) * k * (neve > 0.5 && li === 0 ? 1.5 : 1);
        c.lineTo(px, gy - 10 * k); c.lineTo(px + esp / 2, gy - ph); c.lineTo(px + esp, gy - 10 * k);
      }
      c.lineTo(W, gy); c.closePath(); c.fill();
      if (neve > 0.05 && li === 0) {
        c.globalAlpha = neve; c.fillStyle = '#ffffff';
        for (let i = i0; i < i0 + W / esp + 3; i++) {
          const px = i * esp - off, ph = (L[2] * (0.6 + semente(i, li + 3) * 0.6)) * k * 1.5;
          c.beginPath(); c.moveTo(px + esp / 2, gy - ph); c.lineTo(px + esp / 2 - esp * 0.14, gy - ph * 0.72); c.lineTo(px + esp / 2 + esp * 0.14, gy - ph * 0.72); c.closePath(); c.fill();
        }
        c.globalAlpha = 1;
      }
    });
    // relva atrás da estrada
    c.fillStyle = mix(mix(ant.relva, pr.relva, tb), '#1b2050', noite);
    c.fillRect(0, gy - 26 * k, W, 26 * k + 2);
    if (pr.id === 'franca' || (ant.id === 'franca' && tb < 1)) {   // campos de lavanda
      c.globalAlpha = pr.id === 'franca' ? tb : 1 - tb;
      c.fillStyle = '#9d78c9';
      const off = camx * k * 0.6;
      for (let i = 0; i < W / 30 + 2; i++) { const px = i * 30 - (off % 30); c.fillRect(px, gy - 24 * k, 14, 18 * k); }
      c.globalAlpha = 1;
    }
    // os objetos ao pé da estrada
    const vx0 = camx - 400 / k, vx1 = camx + W / k + 400;
    objetos.forEach(function (o) {
      if (o.x < vx0 - 300 || o.x > vx1) return;
      if (o.tipo === 'criancas') {   // as crianças de cada país acenam ao carro
        const perto = Math.abs(o.x - car.x) < 420;
        for (let j = 0; j < o.n; j++) {
          const q = o.salto[j];
          q.salto = Math.max(0, (q.salto || 0) - 0.03);
          pessoa(c, (o.x + j * 38 - camx) * k, gy - 6 * k, k * 0.95, 'amigo', { v: o.v0 + j, acena: perto && (j + Math.floor(t * 1.3)) % 2 === 0 || q.salto > 0, dir: j % 2 ? -1 : 1,
            salto: Math.sin(q.salto * Math.PI) * 30 * k, ref: q, ola: OLA[PAISES[o.pais].id], balao: perto && j === 0 ? OLA[PAISES[o.pais].id] : null });
        }
        return;
      }
      const sx = (o.x - camx) * k;
      c.save(); c.translate(sx, gy - 4 * k); c.scale(k, k);
      const p = PAISES[o.pais || 0];
      if (o.tipo === 'arvore') arvore(c, p.arvore, o.s, o.v, p.neve);
      else if (o.tipo === 'casa') casaPais(c, p.casa, o.s * 0.95, o.v);
      else if (o.tipo === 'monumento') monumento(c, o.sub, t);
      else if (o.tipo === 'arco') arco(c, o.pais);
      else if (o.tipo === 'banca') banca(c, o.pais, t);
      else if (o.tipo === 'paragem') paragem(c, o.sub, t, k);
      else if (o.tipo === 'casaFamilia') casaFamilia(c);
      c.restore();
    });
    // a estrada
    const ry = gy, rh = 74 * k;
    c.fillStyle = pr.neve ? '#7b8794' : '#6c757d';
    c.fillRect(0, ry, W, rh);
    c.fillStyle = pr.neve ? '#ffffff' : '#adb5bd'; c.fillRect(0, ry, W, 4 * k); c.fillRect(0, ry + rh - 4 * k, W, 4 * k);
    c.fillStyle = '#ffffff';
    const tr = 80 * k, offr = (camx * k) % tr;
    for (let x = -offr; x < W; x += tr) c.fillRect(x, ry + rh / 2 - 2 * k, tr * 0.5, 4 * k);
    // relva da frente
    c.fillStyle = mix(mix(ant.relva, pr.relva, tb), '#1b2050', noite + 0.05);
    c.fillRect(0, ry + rh, W, H - ry - rh);
    const offf = camx * k * 1.15;
    for (let i = 0; i < W / 70 + 2; i++) {
      const idx = Math.floor(offf / 70) + i, px = idx * 70 - offf;
      if (pr.neve) { c.fillStyle = 'rgba(183,201,214,0.6)'; c.beginPath(); c.ellipse(px, ry + rh + 30 * k + semente(idx, 5) * 50 * k, 22 * k, 7 * k, 0, 0, TAU); c.fill(); }
      else emo(c, ['🌼', '🌷', '🌸', '🌿'][Math.floor(semente(idx, 6) * 4)], px, ry + rh + 26 * k + semente(idx, 5) * 60 * k, 16 * k);
    }
    // os animais que atravessam (atrás ou à frente do carro)
    const carY = ry + rh * 0.62;
    function desenhaBichos(frente) {
      bichos.forEach(function (b) {
        if (b.fase === 'espera' && Math.abs(b.x - car.x) > 900) return;
        for (let i = 0; i < b.n; i++) {
          const pp = b.fase === 'feito' ? 1.4 : b.fase === 'espera' ? 0 : clamp(b.p - i * 0.18, 0, 1.4);
          const by = ry - 8 * k + pp * (rh + 50 * k);
          if ((by > carY) !== frente) continue;
          const bx = (b.x + i * (b.tipo === 'vaca' ? 80 : 40) - camx) * k;
          c.save(); c.translate(bx, by); c.scale(k * (b.tipo === 'pato' ? 1 : 1.05), k);
          bicho(c, b.tipo, b.fase === 'atravessa' ? t : 0, i);
          c.restore();
        }
      });
    }
    desenhaBichos(false);
    carro(c, (car.x - camx) * k, carY + 22 * k, k * 0.95, t, car.v);
    alvos.push({ x: (car.x - camx) * k + 20 * k, y: carY - 40 * k, w: 60 * k, h: 60 * k, quem: 'mae' });
    alvos.push({ x: (car.x - camx) * k - 30 * k, y: carY - 40 * k, w: 50 * k, h: 60 * k, quem: 'isaac' });
    desenhaBichos(true);
    if (h > 0.7) { c.fillStyle = 'rgba(20,26,70,' + ((h - 0.7) * 1.2).toFixed(3) + ')'; c.fillRect(0, 0, W, H); }
  }

  function desenhaComer(c, t) {
    const W = G.W, H = G.H;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H);
    const r = clamp(Math.min(W, H) * 0.12, 44, 80);
    const px = W / 2, py = H * 0.55;
    // a mesa da esplanada
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(px, py + r * 0.5, r * 3.4, r * 1.5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#e63946'; c.lineWidth = 6; c.setLineDash([14, 10]); c.beginPath(); c.ellipse(px, py + r * 0.5, r * 3.2, r * 1.35, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    bandeira(c, px - r * 0.6, py - r * 2.9, r * 1.2, r * 0.8, comer.pais);
    const ix = comer.itens.map(function (it, i) { return px + (i - (comer.itens.length - 1) / 2) * r * 2.6; });
    comer.geo = { ix: ix, iy: py, r: r };
    comer.itens.forEach(function (it, i) {
      circ(c, ix[i], py + r * 0.15, r * 1.05, '#f1f3f5');
      circ(c, ix[i], py + r * 0.15, r * 0.85, '#ffffff');
      const sobra = 1 - it.dentadas / 3;
      if (sobra > 0) {
        const s = r * 1.3 * (0.5 + 0.5 * sobra) * (1 + it.anim * 0.15);
        if (it.ic === 'nata') nata(c, ix[i], py, s * 0.55); else emo(c, it.ic, ix[i], py, s);
        for (let d = 0; d < it.dentadas; d++) circ(c, ix[i] + s * 0.38, py - s * 0.2 + d * s * 0.2, s * 0.14, '#ffffff');
      } else emo(c, '✨', ix[i], py, r * 0.8);
      cabeca(c, ix[i], py + r * 1.55, r * 0.26, it.quem);
    });
    pessoa(c, px - r * 3.6, py + r * 1.4, clamp(r / 60, 0.6, 1.2), 'isaac', { come: comer.itens.some(function (it) { return it.quem === 'isaac' && it.anim > 0; }) });
    pessoa(c, px + r * 3.6, py + r * 1.4, clamp(r / 60, 0.6, 1.2) * 0.85, 'mae', { come: comer.itens.some(function (it) { return it.quem === 'mae' && it.anim > 0; }), dir: -1 });
    if (comer.t < 3) { c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6); emo(c, '👆', ix[0] + r * 0.6, py + r * 0.8, r * 0.7); c.globalAlpha = 1; }
  }

  function desenhaPraia(c, t) {
    const W = G.W, H = G.H, g = geoPraia();
    desenhaCeu(c, t, 0.4, 0, g.mar0);
    for (const n of nuvens) if (G.gfx && G.gfx.cloud) G.gfx.cloud(c, ((n.x * W + t * 8) % (W + 200)) - 100, n.y * g.mar0, n.s * g.sc, 0.9);
    // o mar
    const gm = c.createLinearGradient(0, g.mar0, 0, g.areia);
    gm.addColorStop(0, '#0096c7'); gm.addColorStop(1, '#48cae4');
    c.fillStyle = gm; c.fillRect(0, g.mar0, W, g.areia - g.mar0 + 6);
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) { const wx = (i * 97 + t * 20) % (W + 60) - 30, wy = g.mar0 + 12 + (i % 4) * (g.areia - g.mar0) / 4.5; c.beginPath(); c.arc(wx, wy, 10 * g.sc, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    // um barquinho ao longe
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(W * 0.78, g.mar0 + 6); c.lineTo(W * 0.78, g.mar0 - 30 * g.sc); c.lineTo(W * 0.78 + 22 * g.sc, g.mar0 + 6); c.fill();
    // a areia
    c.fillStyle = '#f2d398'; c.fillRect(0, g.areia, W, H - g.areia);
    const onda = Math.sin(praia.onda * 1.2) * 8 * g.sc;
    c.fillStyle = 'rgba(255,255,255,0.75)';
    c.beginPath(); c.moveTo(0, g.areia + 4 + onda);
    for (let x = 0; x <= W; x += 20) c.lineTo(x, g.areia + 4 + onda + Math.sin(x * 0.03 + t * 2) * 4);
    c.lineTo(W, g.areia - 2); c.lineTo(0, g.areia - 2); c.closePath(); c.fill();
    for (let i = 0; i < 40; i++) circ(c, semente(i, 1) * W, g.areia + 20 + semente(i, 2) * (H - g.areia), 1.5, '#d9b26f');
    // chapéu de sol, toalha e balde
    const ux = W * 0.12;
    c.fillStyle = '#ff8fab'; rr(c, ux - 30 * g.sc, g.pe - 18 * g.sc, 120 * g.sc, 26 * g.sc, 6); c.fill();
    c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) c.fillRect(ux - 30 * g.sc + i * 30 * g.sc, g.pe - 18 * g.sc, 12 * g.sc, 26 * g.sc);
    c.strokeStyle = '#6d4c41'; c.lineWidth = 5 * g.sc; c.beginPath(); c.moveTo(ux, g.pe); c.lineTo(ux + 10 * g.sc, g.pe - 170 * g.sc); c.stroke();
    c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(ux + 10 * g.sc, g.pe - 170 * g.sc, 80 * g.sc, Math.PI, 0); c.fill();
    c.fillStyle = '#e63946'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(ux + 10 * g.sc, g.pe - 170 * g.sc); c.arc(ux + 10 * g.sc, g.pe - 170 * g.sc, 80 * g.sc, Math.PI + i * Math.PI / 3, Math.PI + i * Math.PI / 3 + Math.PI / 6); c.fill(); }
    // o castelo de areia
    const cx = W * 0.65, cy = g.pe;
    if (praia.castelo > 0) {
      const s = g.sc;
      c.fillStyle = '#e0b56a';
      if (praia.castelo >= 1) { rr(c, cx - 70 * s, cy - 40 * s, 140 * s, 40 * s, 6); c.fill(); }
      if (praia.castelo >= 2) { c.fillRect(cx - 74 * s, cy - 80 * s, 34 * s, 80 * s); for (let i = 0; i < 3; i++) c.fillRect(cx - 74 * s + i * 12 * s, cy - 90 * s, 8 * s, 10 * s); }
      if (praia.castelo >= 3) { c.fillRect(cx + 40 * s, cy - 80 * s, 34 * s, 80 * s); for (let i = 0; i < 3; i++) c.fillRect(cx + 40 * s + i * 12 * s, cy - 90 * s, 8 * s, 10 * s); }
      if (praia.castelo >= 4) { c.fillRect(cx - 24 * s, cy - 120 * s, 48 * s, 120 * s); for (let i = 0; i < 4; i++) c.fillRect(cx - 24 * s + i * 13 * s, cy - 130 * s, 8 * s, 10 * s); c.fillStyle = '#8d6e63'; rr(c, cx - 10 * s, cy - 34 * s, 20 * s, 34 * s, 10 * s); c.fill(); }
      if (praia.castelo >= 5) { c.fillStyle = '#6d4c41'; c.fillRect(cx - 1.5 * s, cy - 170 * s, 3 * s, 40 * s); c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(cx, cy - 170 * s); c.lineTo(cx + 26 * s + Math.sin(t * 6) * 3 * s, cy - 162 * s); c.lineTo(cx, cy - 154 * s); c.fill(); }
      for (let i = 0; i < praia.enfeites; i++) emo(c, '🐚', cx - 50 * s + i * 33 * s, cy - 20 * s, 16 * s);
    }
    // as conchas
    praia.conchas.forEach(function (s) {
      let sx = s.x * W, sy = g.yMin + s.y * (g.yMax - g.yMin);
      if (s.vai) { sx += (sa.l + 60 - sx) * s.vai; sy += (sa.t + 120 - sy) * s.vai; }
      c.globalAlpha = s.vai ? 1 - s.vai : 1;
      emo(c, s.ic, sx, sy, 28 * g.sc * s.s);
      c.globalAlpha = 1;
    });
    // as outras crianças, um bocadinho mais atrás
    praia.amigos.forEach(function (a) {
      const ax = a.x * W, ay = g.pe - 26 * g.sc, js = Math.sin(clamp(a.salto || 0, 0, 1) * Math.PI) * 30 * g.sc;
      if (a.faz === 'papagaio') {
        const kx = ax + 70 * g.sc + Math.sin(t * 0.9) * 20 * g.sc, ky = g.mar0 - 40 * g.sc - (a.t > 0 ? 60 * g.sc : 0) + Math.sin(t * 1.3) * 12 * g.sc;
        c.strokeStyle = '#495057'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ax + 20 * g.sc, ay - 50 * g.sc - js); c.quadraticCurveTo(ax + 60 * g.sc, ay - 100 * g.sc, kx, ky + 26 * g.sc); c.stroke();
        c.save(); c.translate(kx, ky); c.rotate(Math.sin(t * 2) * 0.2 + (a.t > 0 ? t * 6 : 0));
        c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(0, -28 * g.sc); c.lineTo(20 * g.sc, 0); c.lineTo(0, 28 * g.sc); c.lineTo(-20 * g.sc, 0); c.closePath(); c.fill();
        c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(0, -28 * g.sc); c.lineTo(20 * g.sc, 0); c.lineTo(0, 0); c.closePath(); c.fill();
        c.strokeStyle = '#3a86ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 28 * g.sc); c.quadraticCurveTo(10 * g.sc, 40 * g.sc, 0, 52 * g.sc); c.stroke();
        c.restore();
      }
      pessoa(c, ax, ay, g.sc * 0.85, 'amigo', { v: a.v, acena: a.faz === 'papagaio' || a.t > 0, salto: js, dir: a.x > 0.6 ? -1 : 1, segura: a.faz === 'balde' ? '🪣' : null });
      if (a.faz === 'bola') {
        const bh = Math.abs(Math.sin(t * (a.t > 0 ? 6 : 3))) * (a.t > 0 ? 90 : 40) * g.sc;
        emo(c, '⚽', ax - 34 * g.sc, ay - 12 * g.sc - bh, 24 * g.sc);
      }
      if (a.faz === 'balde') {
        c.fillStyle = '#e0b56a'; rr(c, ax + 16 * g.sc, ay - 22 * g.sc, 34 * g.sc, 22 * g.sc, 4); c.fill();
        c.fillRect(ax + 22 * g.sc, ay - 34 * g.sc, 10 * g.sc, 14 * g.sc);
      }
    });
    // os dois
    const pe = praia.nadar ? g.peMar : g.pe, s = g.sc;
    const fazCastelo = !praia.nadar && praia.castelo > 0 && praia.castelo < 5;
    pessoa(c, praia.mae.x * W, pe, s * 0.95, 'mae', { anda: praia.mae.anda, cor: '#ff6b6b', acena: praia.nadar && Math.sin(t) > 0.3, dir: praia.mae.x > praia.isaac.x ? -1 : 1 });
    pessoa(c, praia.isaac.x * W, pe, s, 'isaac', { anda: praia.isaac.anda, cor: '#48cae4', acena: festa > 0 || (praia.nadar && Math.sin(t + 2) > 0.3), segura: fazCastelo ? '🪣' : null });
    if (praia.nadar) {   // a água por cima das pernas
      c.fillStyle = 'rgba(72,202,228,0.85)';
      c.beginPath(); c.moveTo(0, pe - 50 * s);
      for (let x = 0; x <= W; x += 16) c.lineTo(x, pe - 50 * s + Math.sin(x * 0.05 + t * 3) * 5 * s);
      c.lineTo(W, pe + 4); c.lineTo(0, pe + 4); c.closePath(); c.fill();
    }
    // o peixinho
    if (praia.peixe.p >= 0) {
      const a = praia.peixe.p * Math.PI, fx = praia.peixe.x * W + (praia.peixe.p - 0.5) * 80, fy = g.areia - 10 - Math.sin(a) * 70 * s;
      c.save(); c.translate(fx, fy); c.rotate(-Math.cos(a) * 0.9); emo(c, '🐟', 0, 0, 28 * s); c.restore();
    }
    praia.salpicos.forEach(function (sp) { c.globalAlpha = 1 - sp.t; circ(c, sp.x, sp.y, 4, '#ffffff'); }); c.globalAlpha = 1;
    // contador de conchas
    if (praia.apanhadas) {
      c.fillStyle = 'rgba(255,255,255,0.75)'; rr(c, sa.l + 14, sa.t + 90, 96, 40, 20); c.fill();
      emo(c, '🐚', sa.l + 38, sa.t + 110, 22);
      c.fillStyle = '#2b2d42'; c.font = 'bold 22px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('' + praia.apanhadas, sa.l + 58, sa.t + 111);
    }
  }

  function desenhaIlha(c, t) {
    const W = G.W, H = G.H, g = geoIlha();
    desenhaCeu(c, t, ilha.fase === 'la' ? 0.62 : 0.5, 0, g.mar);
    for (const n of nuvens) if (G.gfx && G.gfx.cloud) G.gfx.cloud(c, ((n.x * W - ilha.d * 0.1 + t * 6) % (W + 200) + W + 200) % (W + 200) - 100, n.y * g.mar, n.s * g.sc, 0.9);
    ilha.gaivotas.forEach(function (gv) {
      const x = gv.x * W, y = gv.y * H, a = Math.sin(gv.f) * 6 * g.sc;
      c.strokeStyle = '#2b2d42'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 14 * g.sc, y - a); c.quadraticCurveTo(x - 6 * g.sc, y - 8 * g.sc, x, y); c.quadraticCurveTo(x + 6 * g.sc, y - 8 * g.sc, x + 14 * g.sc, y - a); c.stroke();
    });
    const gm = c.createLinearGradient(0, g.mar, 0, H);
    gm.addColorStop(0, '#48cae4'); gm.addColorStop(1, '#023e8a');
    c.fillStyle = gm; c.fillRect(0, g.mar, W, H - g.mar);
    // a ilha
    const ix = g.ix, iw = g.iw, top = g.mar - g.ih;
    c.fillStyle = '#f2d398';
    c.beginPath(); c.moveTo(ix - iw / 2, g.mar + 6); c.quadraticCurveTo(ix - iw * 0.3, top, ix, top); c.quadraticCurveTo(ix + iw * 0.3, top, ix + iw / 2, g.mar + 6); c.closePath(); c.fill();
    c.fillStyle = '#80b918'; c.beginPath(); c.ellipse(ix + iw * 0.18, top + 8 * g.sc, iw * 0.2, 16 * g.sc, 0, Math.PI, 0); c.fill();
    // a palmeira
    const px = ix - iw * 0.26, py = g.mar - g.ih * 0.6;
    c.strokeStyle = '#8d6e63'; c.lineWidth = 12 * g.sc; c.lineCap = 'round';
    c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 30 * g.sc, py - 80 * g.sc, px + 10 * g.sc, py - 150 * g.sc); c.stroke();
    const tx = px + 10 * g.sc, ty = py - 150 * g.sc;
    c.fillStyle = '#2d6a4f';
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.55 + Math.sin(t * 1.5 + i) * 0.05;
      c.save(); c.translate(tx, ty); c.rotate(a + Math.PI / 2);
      c.beginPath(); c.ellipse(0, -46 * g.sc, 14 * g.sc, 50 * g.sc, 0, 0, TAU); c.fill(); c.restore();
    }
    for (let i = 0; i < 3; i++) emo(c, '🥥', tx - 12 * g.sc + i * 12 * g.sc, ty + 8 * g.sc, 18 * g.sc);
    // a cabana
    const hx = ix + iw * 0.3, hy = g.mar - g.ih * 0.55;
    c.fillStyle = '#bc8a5f'; c.fillRect(hx - 34 * g.sc, hy - 50 * g.sc, 68 * g.sc, 50 * g.sc);
    c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(hx - 50 * g.sc, hy - 46 * g.sc); c.lineTo(hx + 50 * g.sc, hy - 46 * g.sc); c.lineTo(hx, hy - 90 * g.sc); c.closePath(); c.fill();
    c.fillStyle = '#6d4c41'; c.fillRect(hx - 10 * g.sc, hy - 30 * g.sc, 20 * g.sc, 30 * g.sc);
    // o barco
    const bob = Math.sin(t * 2.2) * 5 * g.sc;
    const bx = ilha.fase === 'la' ? ix - iw / 2 - 60 * g.sc : W * 0.3, by = g.mar + 18 * g.sc + bob;
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(bx - 90 * g.sc, by - 22 * g.sc); c.lineTo(bx + 90 * g.sc, by - 22 * g.sc); c.lineTo(bx + 64 * g.sc, by + 12 * g.sc); c.lineTo(bx - 70 * g.sc, by + 12 * g.sc); c.closePath(); c.fill();
    c.fillStyle = '#1d4e89'; c.fillRect(bx - 84 * g.sc, by - 10 * g.sc, 164 * g.sc, 6 * g.sc);
    c.fillStyle = '#6d4c41'; c.fillRect(bx - 3 * g.sc, by - 170 * g.sc, 6 * g.sc, 150 * g.sc);
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(bx + 4 * g.sc, by - 166 * g.sc); c.lineTo(bx + 4 * g.sc, by - 30 * g.sc); c.lineTo(bx + 84 * g.sc, by - 30 * g.sc); c.closePath(); c.fill();
    c.fillStyle = '#ff8fab'; c.beginPath(); c.moveTo(bx - 4 * g.sc, by - 160 * g.sc); c.lineTo(bx - 4 * g.sc, by - 40 * g.sc); c.lineTo(bx - 64 * g.sc, by - 40 * g.sc); c.closePath(); c.fill();
    emo(c, '💕', bx + 34 * g.sc, by - 70 * g.sc, 18 * g.sc);
    if (ilha.fase !== 'la') {
      pessoa(c, bx - 50 * g.sc, by - 22 * g.sc, g.sc * 0.62, 'mae', { acena: Math.sin(t * 0.8) > 0.6 });
      pessoa(c, bx + 40 * g.sc, by - 22 * g.sc, g.sc * 0.62, 'isaac', { acena: Math.sin(t * 0.8 + 2) > 0.6 });
      // espuma atrás do barco
      c.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 6; i++) circ(c, bx - 100 * g.sc - i * 26 * g.sc - (t * 60 % 26), by + 6 * g.sc + Math.sin(t * 4 + i) * 3, (8 - i) * g.sc, 'rgba(255,255,255,0.7)');
    } else {
      // os dois na ilha, juntinhos
      const pe = g.mar - g.ih * 0.45;
      const ab = ilha.abraco > 0;
      const gap = ab ? 22 * g.sc : 50 * g.sc;
      c.fillStyle = '#ff8fab'; rr(c, ix - 80 * g.sc, pe - 6 * g.sc, 160 * g.sc, 14 * g.sc, 5); c.fill();
      const coco = ilha.cocoT > 0 && ilha.cocoT < 1.6;
      pessoa(c, ix + gap, pe, g.sc * 0.8, 'mae', { abraco: ab, dir: -1, segura: coco ? '🥥' : null });
      pessoa(c, ix - gap, pe, g.sc * 0.8, 'isaac', { abraco: ab, segura: coco ? '🥥' : null });
      if (ilha.cocoT > 1.6) {   // o coco a cair
        const p = (2.4 - ilha.cocoT) / 0.8;
        emo(c, '🥥', tx + 6 * g.sc, ty + 10 * g.sc + p * p * (pe - ty - 20 * g.sc), 22 * g.sc);
      }
      const cr = ilha.caranguejo, crx = ix - iw / 2 + cr.x * iw, cry = g.mar - g.ih * 0.42;
      c.save(); c.translate(crx, cry); if (cr.aceno > 0) c.rotate(Math.sin(t * 14) * 0.25);
      emo(c, '🦀', 0, 0, 30 * g.sc); c.restore();
    }
    // golfinhos
    ilha.golfinhos.forEach(function (gf) {
      const pos = posGolfinho(gf, g);
      c.save(); c.translate(pos.x, pos.y); c.rotate(-Math.cos(pos.a) * 0.9 + (gf.salto ? gf.p * TAU : 0));
      c.scale(-1, 1); emo(c, '🐬', 0, 0, 46 * g.sc); c.restore();
    });
    // ondas por cima
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2.5;
    for (let i = 0; i < 16; i++) { const wx = ((i * 113 - (ilha.fase === 'la' ? 0 : ilha.d * 0.6) + t * 10) % (W + 60) + W + 60) % (W + 60) - 30, wy = g.mar + 40 + (i % 5) * (H - g.mar) / 5.5; c.beginPath(); c.arc(wx, wy, 12 * g.sc, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  }

  function desenhaHotel(c, t) {
    const W = G.W, H = G.H;
    const sc = clamp(Math.min(W, H) / 560, 0.6, 1.3);
    const noite = hotel.fase === 'noite', contar = hotel.fase === 'contar';
    const chao = H * 0.72;
    c.fillStyle = noite ? '#2c2f5a' : '#ffe8d6'; c.fillRect(0, 0, W, chao);
    c.fillStyle = noite ? '#1f2244' : '#cb997e'; c.fillRect(0, chao, W, H - chao);
    // papel de parede às riscas
    c.fillStyle = noite ? 'rgba(255,255,255,0.03)' : 'rgba(255,183,3,0.12)';
    for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 18, chao);
    // a janela
    const jw = Math.min(W * 0.4, 260 * sc), jh = jw * 0.7, jx = W / 2 - jw / 2, jy = Math.max(sa.t + 70, chao - jh - 150 * sc);
    const hora = noite ? 1 : hotel.fase === 'manha' ? 0.1 : 0.8;
    c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip();
    desenhaCeu(c, t, hora, jy, jy + jh);
    c.fillStyle = noite ? '#141a46' : '#8d99ae';
    for (let i = 0; i < 6; i++) c.fillRect(jx + i * jw / 6 + 4, jy + jh - (30 + semente(i, 2) * 40) * sc, jw / 7, 80 * sc);
    if (noite) for (let i = 0; i < 12; i++) { c.fillStyle = '#ffd166'; c.fillRect(jx + semente(i, 4) * jw, jy + jh - semente(i, 5) * 50 * sc, 3, 3); }
    c.restore();
    c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(jx, jy, jw, jh);
    c.lineWidth = 4; c.beginPath(); c.moveTo(jx + jw / 2, jy); c.lineTo(jx + jw / 2, jy + jh); c.stroke();
    c.fillStyle = noite ? '#5e548e' : '#e56b6f';
    c.fillRect(jx - 30 * sc, jy - 14, 34 * sc, jh + 30); c.fillRect(jx + jw - 4, jy - 14, 34 * sc, jh + 30);
    // as camas
    const bw = Math.min(W * 0.34, 260 * sc), bh = 60 * sc;
    const camas = [{ x: W * 0.27, quem: 'isaac', cor: '#48cae4' }, { x: W * 0.73, quem: 'mae', cor: '#ff8fab' }];
    camas.forEach(function (b) {
      c.fillStyle = '#8d5524'; c.fillRect(b.x - bw / 2, chao - bh - 50 * sc, 14 * sc, bh + 50 * sc); c.fillRect(b.x + bw / 2 - 14 * sc, chao - bh, 14 * sc, bh);
      c.fillStyle = '#ffffff'; rr(c, b.x - bw / 2 + 10 * sc, chao - bh - 10 * sc, bw - 20 * sc, bh * 0.7, 8); c.fill();
      c.fillStyle = '#f8f9fa'; rr(c, b.x - bw / 2 + 16 * sc, chao - bh - 26 * sc, 60 * sc, 26 * sc, 10); c.fill();
    });
    if (noite || contar || hotel.fase === 'manha' && hotel.manhaT < 1.2) {
      camas.forEach(function (b, i) {
        cabeca(c, b.x - bw / 2 + 46 * sc, chao - bh - 26 * sc, (b.quem === 'mae' ? 17 : 14) * sc, b.quem, { dorme: noite, sono: contar ? (b.quem === 'mae' ? hotel.sono * 0.5 : hotel.sono) : 0, come: contar && hotel.cantaT > 0 && b.quem === 'mae' && Math.sin(t * 8) > 0 });
        c.fillStyle = b.cor; rr(c, b.x - bw / 2 + 64 * sc, chao - bh - 18 * sc, bw - 84 * sc, bh * 0.75, 10); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 4; k++) circ(c, b.x - bw / 2 + 90 * sc + k * 30 * sc, chao - bh, 4 * sc, 'rgba(255,255,255,0.5)');
        alvos.push({ x: b.x - bw / 2 + 46 * sc, y: chao - bh, w: 60 * sc, h: 60 * sc, quem: b.quem });
        if (noite) {
          const zt = (t * 0.5 + i * 0.5) % 1;
          c.globalAlpha = 1 - zt; c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round((16 + zt * 14) * sc) + 'px sans-serif'; c.textAlign = 'center';
          c.fillText('z', b.x - bw / 2 + 60 * sc + zt * 30 * sc, chao - bh - 50 * sc - zt * 60 * sc); c.globalAlpha = 1;
        }
      });
      if (noite) {
        // estrelinhas no quarto (a luz de presença)
        for (let i = 0; i < 18; i++) { c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.5 + i)); emo(c, '⭐', semente(i, 11) * W, semente(i, 12) * chao * 0.9, 12 * sc); }
        c.globalAlpha = 1;
        c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(34 * sc) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('Boa noite 🌙', W / 2, jy + jh * 0.42);
      }
    } else {
      // acordados, de pé ao pé das camas
      const pe = Math.min(H - sa.b - 16, chao + 50 * sc);
      const dentes = hotel.dentesT > 0;
      pessoa(c, W * 0.4, pe, sc * 1.05, 'isaac', { cor: '#90e0ef', segura: dentes ? '🪥' : null, acena: hotel.fase === 'manha' });
      pessoa(c, W * 0.6, pe, sc * 0.95, 'mae', { cor: '#cdb4db', dir: -1, segura: dentes ? '🪥' : (hotel.histT > 0 ? '📖' : null), acena: hotel.fase === 'manha' });
      if (dentes) for (let i = 0; i < 6; i++) emo(c, '🫧', W * 0.4 + Math.sin(t * 4 + i) * 30 * sc, pe - 120 * sc - ((t * 40 + i * 20) % 80) * sc, 14 * sc);
      if (hotel.fase === 'manha') { c.fillStyle = 'rgba(255,214,10,0.12)'; c.fillRect(0, 0, W, H); }
    }
    // o candeeiro
    const lx = W * 0.5, ly = chao - 10 * sc;
    c.fillStyle = '#6d4c41'; c.fillRect(lx - 30 * sc, ly - 40 * sc, 60 * sc, 40 * sc);
    c.fillStyle = noite ? '#495057' : '#ffd166'; c.beginPath(); c.moveTo(lx - 22 * sc, ly - 70 * sc); c.lineTo(lx + 22 * sc, ly - 70 * sc); c.lineTo(lx + 14 * sc, ly - 96 * sc); c.lineTo(lx - 14 * sc, ly - 96 * sc); c.closePath(); c.fill();
    if (noite) { c.fillStyle = 'rgba(10,12,40,0.25)'; c.fillRect(0, 0, W, H); }
    if (contar) {
      c.fillStyle = 'rgba(20,26,70,' + (0.25 + hotel.sono * 0.25).toFixed(3) + ')'; c.fillRect(0, 0, W, H);
      desenhaOvelhas(c, t, sc);
    }
  }
  // o sonho: as ovelhinhas a saltar a cerca, uma a uma
  function desenhaOvelhas(c, t, sc) {
    const W = G.W, H = G.H, ov = hotel.ov;
    const cw = Math.min(W * 0.84, 560 * sc + 80), ch = Math.min(H * 0.36, 230 * sc + 40);
    const cx = W / 2, cy = Math.max(sa.t + 80 + ch / 2, H * 0.32);
    // a nuvem do pensamento
    c.fillStyle = 'rgba(255,255,255,0.95)';
    rr(c, cx - cw / 2, cy - ch / 2, cw, ch, ch * 0.3); c.fill();
    for (let i = 0; i < 7; i++) circ(c, cx - cw / 2 + (i + 0.5) * cw / 7, cy - ch / 2 + 4, cw / 15, 'rgba(255,255,255,0.95)');
    circ(c, W * 0.27 + 40 * sc, cy + ch / 2 + 24 * sc, 12 * sc, 'rgba(255,255,255,0.9)');
    circ(c, W * 0.27 + 20 * sc, cy + ch / 2 + 52 * sc, 7 * sc, 'rgba(255,255,255,0.9)');
    c.save(); c.beginPath(); rr(c, cx - cw / 2 + 6, cy - ch / 2 + 6, cw - 12, ch - 12, ch * 0.28); c.clip();
    const relva = cy + ch * 0.28;
    c.fillStyle = '#1d2d5a'; c.fillRect(cx - cw / 2, cy - ch / 2, cw, relva - cy + ch / 2);
    for (let i = 0; i < 14; i++) circ(c, cx - cw / 2 + semente(i, 31) * cw, cy - ch / 2 + semente(i, 32) * (relva - cy + ch / 2) * 0.8, 1.6, '#fff6cf');
    circ(c, cx + cw * 0.36, cy - ch * 0.25, 14 * sc, '#fff6cf');
    c.fillStyle = '#8fd16f'; c.fillRect(cx - cw / 2, relva, cw, ch);
    // a cerca
    const k = clamp(ch / 230, 0.5, 1.3);
    c.fillStyle = '#d4a373';
    for (let i = -1; i <= 1; i++) c.fillRect(cx + i * 18 * k - 4 * k, relva - 56 * k, 8 * k, 56 * k);
    c.fillRect(cx - 30 * k, relva - 46 * k, 60 * k, 7 * k); c.fillRect(cx - 30 * k, relva - 24 * k, 60 * k, 7 * k);
    // as que ainda estão à espera (à esquerda) e as que já saltaram (à direita)
    const faltam = 10 - ov.n - (ov.p >= 0 ? 1 : 0);
    for (let i = 0; i < Math.min(faltam, 4); i++) {
      c.save(); c.translate(cx - 90 * k - i * 52 * k, relva + 4 * k); c.scale(k, k); bicho(c, 'ovelha', i === 0 ? t * 0.3 : 0, i); c.restore();
    }
    for (let i = 0; i < Math.min(ov.n, 4); i++) {
      c.save(); c.translate(cx + 90 * k + i * 52 * k, relva + 4 * k); c.scale(k, k); bicho(c, 'ovelha', 0, i); c.restore();
    }
    if (ov.p >= 0) {
      const p = ov.p, x = cx - 90 * k + 180 * k * p, y = relva + 4 * k - Math.sin(p * Math.PI) * 90 * k;
      c.save(); c.translate(x, y); c.scale(k, k); c.rotate(-Math.cos(p * Math.PI) * 0.35); bicho(c, 'ovelha', 0, 0); c.restore();
    }
    c.restore();
    // o número
    c.fillStyle = '#ffd166'; c.font = 'bold ' + Math.round(40 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(ov.n ? '' + ov.n : '', cx, cy - ch / 2 + 34 * k);
    if (!ov.n && ov.p < 0) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); emo(c, '👆', cx - 90 * k, relva - 50 * k, 34 * k); c.globalAlpha = 1; }
  }

  function desenhaCasa(c, t) {
    const W = G.W, H = G.H, g = geoCasa(), sc = g.sc;
    const luz = casa.luz, noite = luz > 0.86;
    c.fillStyle = noite ? '#8e7dbe' : '#fde2c8'; c.fillRect(0, 0, W, g.chao);
    c.fillStyle = noite ? 'rgba(255,255,255,0.04)' : 'rgba(231,111,81,0.08)';
    for (let y = 30; y < g.chao; y += 50) for (let x = (y / 50 % 2) * 25; x < W; x += 50) circ(c, x, y, 6, c.fillStyle);
    c.fillStyle = '#b5835a'; c.fillRect(0, g.chao, W, H - g.chao);
    c.strokeStyle = '#9c6b45'; c.lineWidth = 2;
    for (let x = 0; x < W; x += 70) { c.beginPath(); c.moveTo(x, g.chao); c.lineTo(x - 40, H); c.stroke(); }
    // a janela com o céu da hora do dia
    const jw = Math.min(g.larg * 0.36, 220 * sc), jh = jw * 0.72, jx = sa.l + 30, jy = Math.max(sa.t + 80, g.chao - jh - 160 * sc);
    c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip(); desenhaCeu(c, t, luz, jy, jy + jh);
    c.fillStyle = '#80b918'; c.fillRect(jx, jy + jh * 0.78, jw, jh * 0.22); c.restore();
    c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.strokeRect(jx, jy, jw, jh); c.lineWidth = 4; c.beginPath(); c.moveTo(jx, jy + jh / 2); c.lineTo(jx + jw, jy + jh / 2); c.stroke();
    // quadros e uma moldura com coração
    const qx = jx + jw + 50 * sc;
    if (qx + 70 * sc < g.cx + g.larg / 2) {
      c.fillStyle = '#ffffff'; c.fillRect(qx, jy + 10, 70 * sc, 54 * sc); c.strokeStyle = '#e9c46a'; c.lineWidth = 5; c.strokeRect(qx, jy + 10, 70 * sc, 54 * sc);
      emo(c, '💕', qx + 35 * sc, jy + 10 + 27 * sc, 30 * sc);
    }
    if (noite) { c.fillStyle = 'rgba(255,214,10,0.10)'; c.beginPath(); c.arc(g.cx, 0, H * 0.7, 0, Math.PI); c.fill(); }
    const pe = g.pe, cx = g.cx;
    const amp = Math.min(g.larg * 0.36, 280 * sc);
    // os amigos (entram a andar pela esquerda)
    function amigo(i, x, y, s, extra) {
      const o = { v: i === 0 ? 2 : 1, dir: i === 0 ? 1 : -1, anda: casa.chegam < 1 ? t * 10 : 0, acena: festa > 0 || casa.chegam < 1 };
      for (const kk in extra || {}) o[kk] = extra[kk];
      const xx = casa.chegam < 1 ? sa.l - 40 + (x - sa.l + 40) * casa.chegam : x;
      pessoa(c, xx, y, s, 'amigo', o);
      return xx;
    }
    if (casa.amigos && casa.ativ === 'comer') {
      const mw0 = Math.min(g.larg * 0.6, 500 * sc), my0 = g.chao + 34 * sc;
      casa.bocas = { amigo0: [amigo(0, cx - mw0 * 0.2, my0 - 4 * sc, sc * 1.05, { come: casa.comidas.some(function (f) { return f.quem === 'amigo0' && f.voa > 0.6 && !f.comido; }) }), my0 - 82 * sc * 0.95],
        amigo1: [amigo(1, cx + mw0 * 0.2, my0 - 4 * sc, sc * 1.05, { come: casa.comidas.some(function (f) { return f.quem === 'amigo1' && f.voa > 0.6 && !f.comido; }) }), my0 - 82 * sc * 0.95] };
    }
    if (casa.amigos && (casa.ativ === 'legos' || casa.ativ === 'desenhar')) {
      amigo(0, cx - amp * 0.62, g.chao + 20 * sc, sc * 1.0);
      amigo(1, cx + amp * 0.62, g.chao + 20 * sc, sc * 1.0);
    }
    if (casa.ativ === 'comer') {
      // a mesa e as cadeiras
      const my = g.chao + 34 * sc, mw = Math.min(g.larg * 0.6, 500 * sc);
      pessoa(c, cx - mw / 2 - 30 * sc, pe, sc * 1.25, 'isaac', { cor: '#f77f00', come: casa.comidas.some(function (f) { return f.quem === 'isaac' && f.voa > 0.6 && !f.comido; }), acena: festa > 0 });
      pessoa(c, cx + mw / 2 + 30 * sc, pe, sc * 1.12, 'mae', { cor: '#2a9d8f', dir: -1, come: casa.comidas.some(function (f) { return f.quem === 'mae' && f.voa > 0.6 && !f.comido; }), acena: festa > 0 });
      c.fillStyle = '#ffffff'; rr(c, cx - mw / 2, my - 14 * sc, mw, 22 * sc, 6); c.fill();
      c.fillStyle = '#e63946'; for (let i = 0; i < mw / 24; i++) if (i % 2) c.fillRect(cx - mw / 2 + i * 24, my - 14 * sc, 12, 22 * sc);
      c.fillStyle = '#8d5524'; c.fillRect(cx - mw / 2 + 16 * sc, my + 8 * sc, 12 * sc, pe - my - 8 * sc); c.fillRect(cx + mw / 2 - 28 * sc, my + 8 * sc, 12 * sc, pe - my - 8 * sc);
      const n = casa.comidas.length, r = clamp(mw / (n * 2.8), 22, 46);
      casa.geoComida = [];
      casa.comidas.forEach(function (f, i) {
        const fx = cx + (i - (n - 1) / 2) * (mw / n), fy = my - r * 0.75;
        c.fillStyle = '#dee2e6'; c.beginPath(); c.ellipse(fx, my - 3 * sc, r * 1.1, r * 0.32, 0, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(fx, my - 5 * sc, r * 0.85, r * 0.22, 0, 0, TAU); c.fill();
        let x = fx, y = fy, s = r * 1.5;
        if (f.voa > 0) {
          let qx = f.quem === 'mae' ? cx + mw / 2 + 30 * sc : cx - mw / 2 - 30 * sc;
          let qy = pe - (f.quem === 'mae' ? 128 * 1.12 : 88 * 1.25) * sc * 0.85;
          if (casa.bocas && casa.bocas[f.quem]) { qx = casa.bocas[f.quem][0]; qy = casa.bocas[f.quem][1]; }
          x = fx + (qx - fx) * f.voa; y = fy + (qy - fy) * f.voa - Math.sin(f.voa * Math.PI) * 50 * sc; s *= 1 - f.voa * 0.6;
        }
        casa.geoComida.push({ x: fx, y: fy, r: r });
        if (!f.comido) emo(c, f.ic, x, y, s);
      });
      if (casa.proxT <= 0 && !casa.fim && casa.comidas.every(function (f) { return f.voa === 0; })) {
        c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); emo(c, '👆', cx - (n - 1) / 2 * (mw / n) + r, my + 30 * sc, 34 * sc); c.globalAlpha = 1;
      }
      c.fillStyle = 'rgba(255,255,255,0.8)'; rr(c, cx - 120 * sc, sa.t + 74, 240 * sc, 36 * sc, 18); c.fill();
      c.fillStyle = '#2b2d42'; c.font = 'bold ' + Math.round(17 * sc) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(REFEICOES[casa.ref].nome, cx, sa.t + 74 + 18 * sc);
    } else if (casa.ativ === 'legos') {
      pessoa(c, cx - amp, pe, sc * 1.25, 'isaac', { cor: '#f77f00', acena: festa > 0, braco: casa.cai && casa.cai.quem === 'isaac' ? -0.6 : null });
      pessoa(c, cx + amp, pe, sc * 1.12, 'mae', { cor: '#2a9d8f', dir: -1, acena: festa > 0 });
      const bw = 54 * sc, bh = 20 * sc;
      c.fillStyle = '#52b788'; rr(c, cx - 170 * sc, pe - 10 * sc, 340 * sc, 12 * sc, 3); c.fill();
      casa.torres.forEach(function (tr, ti) {
        const tx = cx + (ti - 1) * 100 * sc;
        tr.forEach(function (cor, i) { lego(c, tx, pe - 10 * sc - (i + 1) * bh, bw, bh, cor); });
        if (ti === casa.torres.length - 1 && casa.cai) {
          const yAlvo = pe - 10 * sc - (tr.length + 1) * bh;
          const p = casa.cai.p;
          lego(c, tx, sa.t + 60 + (yAlvo - sa.t - 60) * p * p, bw, bh, casa.cai.cor);
        }
      });
      if (!casa.cai && casa.torres[casa.torres.length - 1].length === 0) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); emo(c, '👆', cx + 40 * sc, pe - 70 * sc, 34 * sc); c.globalAlpha = 1; }
    } else if (casa.ativ === 'bola') {
      const xi = cx - amp, xm = cx + amp, b = casa.bola;
      const chuta = b.p < 0.25;
      const xs = [xi + 30 * sc, xm - 30 * sc, cx - amp * 0.35, cx + amp * 0.35];
      if (casa.amigos) {
        xs[2] = amigo(0, xs[2], g.chao + 26 * sc, sc * 1.0, { anda: chuta && b.de === 2 ? t * 12 : (casa.chegam < 1 ? t * 10 : 0) });
        xs[3] = amigo(1, xs[3], g.chao + 26 * sc, sc * 1.0, { anda: chuta && b.de === 3 ? t * 12 : (casa.chegam < 1 ? t * 10 : 0) });
      }
      pessoa(c, xi, pe, sc * 1.25, 'isaac', { cor: '#f77f00', anda: chuta && b.de === 0 ? t * 12 : 0, acena: b.passes && b.passes % 6 === 0 && b.p < 1 });
      pessoa(c, xm, pe, sc * 1.12, 'mae', { cor: '#2a9d8f', dir: -1, anda: chuta && b.de === 1 ? t * 12 : 0 });
      const ys = [pe, pe, g.chao + 26 * sc, g.chao + 26 * sc];
      const p = b.p >= 1 ? 0 : b.p;
      const de = xs[b.de], para = xs[b.p >= 1 ? b.de : b.para];
      const yde = ys[b.de], ypara = ys[b.p >= 1 ? b.de : b.para];
      const bx = de + (para - de) * p, chaoB = yde + (ypara - yde) * p, by = chaoB - 14 * sc - Math.sin(p * Math.PI) * 120 * sc;
      c.fillStyle = 'rgba(0,0,0,0.15)'; c.beginPath(); c.ellipse(bx, chaoB - 2, 16 * sc, 5 * sc, 0, 0, TAU); c.fill();
      c.save(); c.translate(bx, by); c.rotate(p * 8); emo(c, '⚽', 0, 0, 30 * sc); c.restore();
      if (b.passes) { c.fillStyle = 'rgba(255,255,255,0.8)'; rr(c, cx - 50 * sc, sa.t + 74, 100 * sc, 40 * sc, 20); c.fill(); emo(c, '⚽', cx - 22 * sc, sa.t + 94, 22 * sc); c.fillStyle = '#2b2d42'; c.font = 'bold ' + Math.round(22 * sc) + 'px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('' + b.passes, cx, sa.t + 95); }
      if (!b.passes) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); emo(c, '👆', bx + 30 * sc, by - 20 * sc, 34 * sc); c.globalAlpha = 1; }
    } else if (casa.ativ === 'desenhar') {
      const pw = Math.min(g.larg * 0.7, 520), ph = Math.min(g.chao - sa.t - 110, pw * 0.62, 340);
      const pp = { x: cx - pw / 2, y: Math.max(sa.t + 74, g.chao - ph - 40 * sc), w: pw, h: ph };
      casa.papel = pp;
      pessoa(c, Math.max(sa.l + 30 * sc, pp.x - 50 * sc), pe, sc * 0.9, 'isaac', { cor: '#f77f00', segura: '🖍️' });
      pessoa(c, Math.min(g.cx + g.larg / 2 - 30 * sc, pp.x + pw + 50 * sc), pe, sc * 0.84, 'mae', { cor: '#2a9d8f', dir: -1, acena: casa.elogio && casa.pontos < 60 });
      c.fillStyle = '#8d5524'; c.fillRect(cx - 6, pp.y + ph, 12, pe - pp.y - ph);
      c.fillStyle = '#ffffff'; c.fillRect(pp.x, pp.y, pw, ph);
      c.strokeStyle = '#adb5bd'; c.lineWidth = 3; c.strokeRect(pp.x, pp.y, pw, ph);
      c.lineCap = 'round'; c.lineJoin = 'round';
      casa.tracos.forEach(function (tr) {
        c.strokeStyle = tr.cor; c.lineWidth = Math.max(5, pw * 0.014);
        c.beginPath();
        tr.pts.forEach(function (q, i) { const x = pp.x + q[0] * pw, y = pp.y + q[1] * ph; if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); });
        if (tr.pts.length === 1) c.lineTo(pp.x + tr.pts[0][0] * pw + 0.5, pp.y + tr.pts[0][1] * ph);
        c.stroke();
      });
      // as cores (por baixo do papel)
      const pr = clamp(pw / 22, 14, 22);
      casa.paleta = CORES_LAPIS.map(function (cor, i) { return { x: cx + (i - (CORES_LAPIS.length - 1) / 2) * pr * 2.6, y: pp.y + ph + pr + 12, r: pr, cor: cor }; });
      casa.paleta.forEach(function (q, i) {
        circ(c, q.x, q.y, q.r + (i === casa.cor ? 5 : 2), i === casa.cor ? '#2b2d42' : '#ffffff');
        circ(c, q.x, q.y, q.r, q.cor);
      });
      casa.limpa = { x: pp.x + pw - 22, y: pp.y + 22, r: 18 };
      emo(c, '🧽', casa.limpa.x, casa.limpa.y, 26);
      if (!casa.tracos.length) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); emo(c, '👆', cx, pp.y + ph / 2, 40 * sc); c.globalAlpha = 1; }
    }
    if (casa.fim) {
      for (let i = 0; i < 8; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i); emo(c, '💕', cx + Math.cos(i + t * 0.5) * amp * 0.9, g.chao * 0.5 + Math.sin(i * 2 + t) * 60 * sc, 26 * sc); }
      c.globalAlpha = 1;
    }
  }
  function lego(c, x, y, w, h, cor) {
    c.fillStyle = cor; rr(c, x - w / 2, y, w, h, 3); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 1.5; rr(c, x - w / 2, y, w, h, 3); c.stroke();
    for (let i = 0; i < 3; i++) { c.fillStyle = cor; rr(c, x - w / 2 + 5 + i * (w - 10) / 3, y - h * 0.25, (w - 10) / 3 - 4, h * 0.3, 2); c.fill(); }
  }

  /* =====================================================================
     A CIDADE: mercado, shopping e piscina com a mãe
     (pedido do Isaac, 2026-12-12: "podemos ir fora para um mercado, comprar queijo,
      e podemos ir ao shopping, à piscina, a tudo")
     ===================================================================== */
  let cid = null;
  const LUGARES = [
    { id: 'casa', ic: '🏡', nome: 'Casa', fx: 0.2, fy: 0.76 },
    { id: 'mercado', ic: '🧺', nome: 'Mercado', fx: 0.2, fy: 0.26 },
    { id: 'shopping', ic: '🛍️', nome: 'Shopping', fx: 0.78, fy: 0.26 },
    { id: 'piscina', ic: '🏊', nome: 'Piscina', fx: 0.78, fy: 0.76 }
  ];
  const BANCAS = [
    { nome: 'Queijo', cor: '#ffd166', itens: ['🧀', '🧀', '🥛'], diz: 'Queijo! Eu adoro queijo, mãe!' },
    { nome: 'Fruta', cor: '#ff8fab', itens: ['🍎', '🍌', '🍇', '🍓'], diz: 'Fruta fresquinha!' },
    { nome: 'Pão', cor: '#e9c46a', itens: ['🥖', '🥐', '🍞'], diz: 'Pão quentinho!' },
    { nome: 'Peixe', cor: '#90e0ef', itens: ['🐟', '🦐', '🐟'], diz: 'Peixe para o jantar!' },
    { nome: 'Legumes', cor: '#95d5b2', itens: ['🥕', '🥦', '🍅', '🥔'], diz: 'Legumes para a sopa!' }
  ];
  const CESTO_MAX = 8;
  function falaVendedor(txt) { if (G.audio && G.audio.fala) G.audio.fala(txt, true, 0.85); }

  function novaCidade() {
    return { fase: 'mapa', onde: 'casa', vai: null, cesto: [], voa: [], moedas: 30, paga: null, banca: 0, disse: {}, compradas: 0,
      andar: 0, sobe: null, prendaI: null, prendaM: null, gelado: 0, roda: 0, carrA: 0,
      ix: 0, mx: 0, alvoI: 0, boia: false, esc: -1, salto: -1, salp: [] };
  }
  function saiDeCasa() {
    if (!cid) cid = novaCidade();
    fazFade(function () {
      modo = 'cidade'; cid.fase = 'mapa'; cid.onde = 'casa'; cid.vai = null;
      musica();
      banner('🗺️ A CIDADE', 2000);
      dizDois('Mãe, vamos passear!', 'Onde queres ir? Ao mercado, ao shopping ou à piscina?', true);
    });
  }
  function voltaCasa() {
    fazFade(function () {
      modo = 'casa'; cid.fase = 'mapa'; cid.onde = 'casa'; cid.vai = null;
      // as compras do mercado vão para a refeição que está na mesa
      if (casa.compras.length && casa.comidas.length && casa.comidas.some(function (f) { return !f.comido; })) {
        const quem = casa.amigos ? ['isaac', 'amigo0', 'mae', 'amigo1'] : ['isaac', 'mae'];
        casa.compras.splice(0, 2).forEach(function (ic) { casa.comidas.push({ ic: ic, comido: false, voa: 0, quem: quem[casa.comidas.length % quem.length] }); });
        if (casa.ativ !== 'comer') { casa.ativ = 'comer'; casa.luz = REFEICOES[casa.ref].luz; }
      }
      musica();
      if (cid.compradas) dizDois('Chegámos! Trouxemos tantas compras!', 'Vamos arrumar. As compras ficam para as nossas refeições!', true);
      else dizDois('Chegámos a casa!', 'Que passeio tão bom, Isaac!', true);
      cid.compradas = 0;
    });
  }
  function abreLugar(id) {
    cid.fase = id; cid.onde = id; cid.vai = null;
    const z = geoZona();
    if (id === 'mercado') {
      cid.cesto = []; cid.voa = []; cid.moedas = 30; cid.paga = null;
      banner('🧺 O MERCADO', 2000);
      dizDois('Olha, mãe, tanta coisa!', 'Toca nas coisas para irem para o cesto. Depois eu pago com as moedas.', true);
    } else if (id === 'shopping') {
      cid.andar = 0; cid.sobe = null; cid.roda = 0; cid.gelado = 0;
      banner('🛍️ O SHOPPING', 2000);
      dizDois('Uau, o shopping é enorme!', 'Vamos escolher uma prenda. Também há gelados e um carrossel!', true);
    } else if (id === 'piscina') {
      const g = geoPisc();
      cid.ix = cid.alvoI = g.px0 + (g.px1 - g.px0) * 0.45; cid.mx = cid.ix + 70 * z.sc; cid.esc = -1; cid.salto = -1; cid.salp = [];
      banner('🏊 A PISCINA', 2000);
      sfx('splash');
      dizDois('Vamos nadar, mãe!', 'Eu nado contigo! Queres ir ao escorrega?', true);
    }
    musica();
    setTimeout(function () { if (modo === 'cidade' && cid.fase === id) pedeFoto(LUGARES.filter(function (l) { return l.id === id; })[0].nome, true); }, 1400);
  }
  function irPara(id) {
    if (cid.vai) return;
    if (id === cid.onde) { if (id === 'casa') voltaCasa(); else fazFade(function () { abreLugar(id); }); return; }
    const g = geoMapa(), a = g.lug[cid.onde], b = g.lug[id];
    const pts = [[a.x, a.cy], [a.x, g.ym], [b.x, g.ym], [b.x, b.cy]];
    let len = 0; for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    cid.vai = { id: id, p: 0, pts: pts, len: len, dur: clamp(len / (260 * g.z.sc), 1.2, 2.6) };
    sfx('horn');
    const F = { casa: 'Vamos para casa, mãe!', mercado: 'Vamos ao mercado comprar queijo!', shopping: 'Vamos ao shopping!', piscina: 'Vamos à piscina!' };
    diz(F[id], 'isaac', true);
  }
  function noCaminho(v) {
    let d = v.p * v.len;
    for (let i = 1; i < v.pts.length; i++) {
      const a = v.pts[i - 1], b = v.pts[i], l = dist(a[0], a[1], b[0], b[1]);
      if (d <= l || i === v.pts.length - 1) { const q = l ? clamp(d / l, 0, 1) : 1; return { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, dir: b[0] < a[0] ? -1 : b[0] > a[0] ? 1 : 0 }; }
      d -= l;
    }
    return { x: v.pts[v.pts.length - 1][0], y: v.pts[v.pts.length - 1][1], dir: 0 };
  }

  /* ---------- geometria ---------- */
  function geoZona() {
    const W = G.W, H = G.H;
    const R = clamp(Math.min(W, H) * 0.085, 34, 52), fx = W - sa.r - 18 - R, fy = H - sa.b - 18 - R;
    const sc = clamp(Math.min(W, H) / 560, 0.6, 1.3), deitado = W > H;
    return { sc: sc, R: R, deitado: deitado, x0: sa.l + 12, x1: deitado ? fx - R * 3.6 - 6 : W - sa.r - 12, y0: sa.t + 74, y1: deitado ? H - sa.b - 10 : fy - R * 3.5 };
  }
  function geoMapa() {
    const z = geoZona(), w = z.x1 - z.x0, h = z.y1 - z.y0, s = Math.min(w, h) * 0.2;
    const lug = {};
    LUGARES.forEach(function (l) { const x = z.x0 + l.fx * w, y = z.y0 + l.fy * h; lug[l.id] = { x: x, y: y, cy: y + s * 0.62, s: s, l: l }; });
    return { z: z, lug: lug, ym: z.y0 + h * 0.5, s: s };
  }
  function geoMercado() {
    const z = geoZona(), cols = z.deitado ? 5 : 3, rows = Math.ceil(BANCAS.length / cols);
    const yb = z.y0 + (z.y1 - z.y0) * (z.deitado ? 0.55 : 0.6);
    const sw = (z.x1 - z.x0) / cols, sh = (yb - z.y0) / rows;
    const bancas = BANCAS.map(function (b, i) {
      const col = i % cols, row = Math.floor(i / cols), nRow = Math.min(cols, BANCAS.length - row * cols);
      const x = z.x0 + (cols - nRow) * sw / 2 + col * sw + 5, y = z.y0 + row * sh + 5, bw = sw - 10, bh = sh - 10;
      const n = b.itens.length, r = Math.min(bw / (n * 1.1), bh * 0.24);
      const itens = b.itens.map(function (ic, j) { return { ic: ic, x: x + (j + 0.5) * bw / n, y: y + bh * 0.62 - r * 0.45, r: r }; });
      return { x: x, y: y, w: bw, h: bh, itens: itens };
    });
    const w = z.x1 - z.x0;
    const ix = z.x0 + w * 0.36, mx = z.x0 + w * 0.62;
    return { z: z, bancas: bancas, yb: yb, pe: z.y1 - 4, ix: ix, mx: mx, cesto: { x: ix + 52 * z.sc, y: z.y1 - 22 * z.sc } };
  }
  function geoShop() {
    const z = geoZona(), w = z.x1 - z.x0, h = z.y1 - z.y0;
    const y1f = z.y0 + h * 0.48, pe = z.y1 - 4;
    return { z: z, w: w, y1f: y1f, pe: pe,
      lojas: [
        { nome: 'Brinquedos', cor: '#ff8fab', itens: ['🧸', '🚂', '🪁', '🤖'], andar: 1, x: z.x0, w: w * 0.34, y: z.y0, h: y1f - z.y0 - 6 },
        { nome: 'Roupa', cor: '#a0c4ff', itens: ['👕', '🧢', '👟', '👗'], andar: 1, x: z.x0 + w * 0.36, w: w * 0.32, y: z.y0, h: y1f - z.y0 - 6 },
        { nome: 'Gelados', cor: '#fdffb6', itens: ['🍦', '🍨', '🍧'], andar: 0, x: z.x0 + (z.deitado ? z.R * 2.1 : 0), w: w * 0.3 - (z.deitado ? z.R * 1.2 : 0), y: y1f + 16, h: pe - y1f - 16 }
      ],
      esc: { xb: z.x0 + w * 0.97, yb: pe, xt: z.x0 + w * 0.78, yt: y1f },
      carr: { x: z.x0 + w * 0.53, y: pe - 8, r: Math.min(w * 0.17, 110 * z.sc, (pe - y1f) * 0.42) },
      fica: [[z.x0 + w * 0.78, z.x0 + w * 0.9], [z.x0 + w * 0.73, z.x0 + w * 0.86]]
    };
  }
  function geoPisc() {
    const z = geoZona(), w = z.x1 - z.x0, h = z.y1 - z.y0, sc = z.sc;
    const wy = z.y0 + h * 0.42;
    const px0 = z.x0 + Math.min(w * 0.24, 130 * sc), px1 = z.x1 - Math.min(w * 0.14, 70 * sc);
    const lx = z.x0 + 24 * sc, top = wy - 150 * sc;
    const by = wy - 26 * sc, bx1 = z.x1 - 6, bx0 = px1 - 70 * sc;
    return { z: z, sc: sc, wy: wy, wl: wy + 10 * sc, px0: px0, px1: px1, pb: z.y1,
      lx: lx, top: top, fimX: px0 + 60 * sc, by: by, bx0: bx0, bx1: bx1, cai: bx0 - 60 * sc };
  }
  function bez(a, b, c2, q) { const u = 1 - q; return [u * u * a[0] + 2 * u * q * b[0] + q * q * c2[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c2[1]]; }

  /* ---------- atualizar ---------- */
  function updCidade(dt, t) {
    const z = geoZona();
    if (cid.fase === 'mapa') {
      if (just.paraCasa) irPara('casa');
      if (cid.vai) {
        cid.vai.p += dt / cid.vai.dur; car.roda += dt * 12;
        if (cid.vai.p >= 1) { const id = cid.vai.id; cid.vai.p = 1; cid.onde = id; cid.vai = null; sfx('ping'); if (id === 'casa') voltaCasa(); else fazFade(function () { abreLugar(id); }); }
      }
      return;
    }
    if (just.mapa) {
      if (cid.fase === 'mercado' && (cid.cesto.length || cid.voa.length) && !cid.paga) { diz('Primeiro vamos pagar as compras! Carrega no 💰.', 'mae', true); }
      else if (!cid.paga) fazFade(function () { cid.fase = 'mapa'; cid.gelado = 0; cid.roda = 0; cid.sobe = null; musica(); diz('Onde vamos agora, mãe?', 'isaac', true); });
    }
    if (cid.fase === 'mercado') {
      const g = geoMercado();
      cid.voa.forEach(function (v) { v.p += dt * 2.2; if (v.p >= 1) { cid.cesto.push(v.ic); sfx('pop'); } });
      cid.voa = cid.voa.filter(function (v) { return v.p < 1; });
      if (just.pagar) {
        if (!cid.cesto.length) diz('Primeiro escolhe as coisas, Isaac!', 'mae', true);
        else if (!cid.paga) {
          const b = g.bancas[cid.banca];
          cid.paga = { p: 0, n: cid.cesto.length, x1: b.x + b.w / 2, y1: b.y + b.h * 0.45 };
          sfx('ping'); falaT = 4;
          fala('São ' + (cid.cesto.length === 1 ? 'uma moeda' : cid.cesto.length + ' moedas') + '. Aqui tem!', 'mae');
        }
      }
      if (cid.paga) {
        cid.paga.p += dt * 0.9;
        if (cid.paga.p >= 1) {
          cid.moedas = Math.max(0, cid.moedas - cid.paga.n);
          casa.compras = casa.compras.concat(cid.cesto); cid.compradas += cid.cesto.length;
          cid.cesto = []; cid.paga = null;
          estrelas(1); festa = 1.2; coracao(g.mx, g.pe - 140 * z.sc, 2); sfx('tada');
          falaVendedor('Obrigado! Até à próxima!');
          fala('Obrigado! Já temos comida para casa, mãe!', 'isaac', true);
          if (cid.moedas < CESTO_MAX) cid.moedas = 30;   // a carteira da mãe nunca fica vazia
        }
      }
    } else if (cid.fase === 'shopping') {
      cid.carrA += dt * (cid.roda > 0 ? 1.4 : 0.25);
      if (cid.roda > 0) { cid.roda -= dt; if (cid.roda <= 0) { musica(); dizDois('Outra vez, mãe!', 'Que divertido que foi!', true); } }
      cid.gelado = Math.max(0, cid.gelado - dt);
      if (cid.sobe) { cid.sobe.p += dt * 0.45; if (cid.sobe.p >= 1) { cid.andar = cid.sobe.para; const f = cid.sobe.depois; cid.sobe = null; if (f) f(); } }
      if (just.carrossel) vaiCarrossel();
    } else if (cid.fase === 'piscina') {
      const g = geoPisc();
      if (just.escorrega && cid.esc < 0 && cid.salto < 0) { cid.esc = 0; dizDois('Vou escorregar, mãe!', 'Escorrega, que eu apanho-te!', true); }
      if (just.saltar && cid.esc < 0 && cid.salto < 0) { cid.salto = 0; dizDois('Olha o meu salto, mãe!', 'Um, dois, três... salta!', true); }
      if (just.boia) { cid.boia = !cid.boia; sfx('pop'); diz(cid.boia ? 'Quero a boia, mãe!' : 'Já sei nadar sem boia!', 'isaac', true); }
      if (cid.esc >= 0) {
        const a = cid.esc; cid.esc += dt * 0.42;
        if (a < 0.3 && cid.esc >= 0.3) sfx('whee');
        if (a < 0.75 && cid.esc >= 0.75) { molha(g.fimX, g.wl); cid.ix = cid.alvoI = g.fimX; diz('Boa! Outra vez?', 'mae', true); estrelas(1); }
        if (cid.esc >= 1) cid.esc = -1;
      }
      if (cid.salto >= 0) {
        const a = cid.salto; cid.salto += dt * 0.55;
        if (a < 0.3 && cid.salto >= 0.3) sfx('boing');
        if (cid.salto >= 1) { molha(g.cai, g.wl); cid.ix = cid.alvoI = g.cai; cid.salto = -1; diz('Que salto tão grande!', 'mae', true); estrelas(1); }
      }
      const v = 150 * g.sc;
      if (cid.esc < 0 && cid.salto < 0) { const d = cid.alvoI - cid.ix; cid.ix += clamp(d, -v * dt, v * dt); }
      const alvoM = cid.esc >= 0 ? g.fimX + 70 * g.sc : cid.salto >= 0 ? g.cai - 70 * g.sc : cid.ix + (cid.ix > (g.px0 + g.px1) / 2 ? -70 : 70) * g.sc;
      cid.mx += clamp(alvoM - cid.mx, -v * 0.8 * dt, v * 0.8 * dt);
      cid.salp.forEach(function (s) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; });
      cid.salp = cid.salp.filter(function (s) { return s.t < 1; });
    }
  }
  function molha(x, y) {
    sfx('splash');
    for (let i = 0; i < 16; i++) cid.salp.push({ x: x + rnd(-14, 14), y: y, vx: rnd(-120, 120), vy: rnd(-320, -140), t: 0 });
  }
  // andar de escada rolante para o outro piso (e depois fazer alguma coisa)
  function escada(para, depois) {
    if (cid.sobe) return;
    if (cid.andar === para) { if (depois) depois(); return; }
    cid.sobe = { p: 0, de: cid.andar, para: para, depois: depois };
    sfx('whoosh');
    diz(para ? 'Vamos subir a escada rolante!' : 'Vamos descer a escada rolante!', 'isaac', true);
  }
  function vaiCarrossel() {
    if (cid.roda > 0) return;
    escada(0, function () {
      cid.roda = 10; sfx('whee'); estrelas(1);
      if (G.audio) G.audio.tema = 'viagem carrossel';
      dizDois('Uiii! Vamos no carrossel, mãe!', 'Segura-te bem, Isaac!', true);
    });
  }
  function escolhe(loja, ic) {
    if (loja.andar === 0) {
      escada(0, function () { cid.gelado = 7; sfx('nham'); estrelas(1); dizDois('Um gelado para mim e outro para ti, mãe!', 'Hum, que gelado tão bom!', true); });
      return;
    }
    escada(1, function () {
      const g = geoShop();
      sfx('ping'); estrelas(1); coracao(g.fica[1][0], g.y1f - 120 * g.z.sc, 2);
      if (!cid.prendaI) { cid.prendaI = ic; dizDois('Quero este, mãe!', 'É a tua prenda, meu querido. Agora escolhe uma para mim!', true); }
      else if (!cid.prendaM) { cid.prendaM = ic; dizDois('E esta é para ti, mãe!', 'Obrigada, Isaac! Gosto muito!', true); }
      else { cid.prendaI = ic; diz('Afinal quero este!', 'isaac', true); }
    });
  }

  /* ---------- tocar ---------- */
  function toqueCidade(p) {
    if (cid.fase === 'mapa') {
      const g = geoMapa();
      for (const id in g.lug) { const l = g.lug[id]; if (Math.abs(p.x - l.x) < l.s * 0.8 && p.y > l.y - l.s * 0.8 && p.y < l.y + l.s * 0.9) { irPara(id); return; } }
      return;
    }
    if (cid.fase === 'mercado') {
      const g = geoMercado();
      for (let i = 0; i < g.bancas.length; i++) for (let j = 0; j < g.bancas[i].itens.length; j++) {
        const it = g.bancas[i].itens[j];
        if (dist(p.x, p.y, it.x, it.y) < it.r * 0.75 + 8) {
          if (cid.paga) return;
          if (cid.cesto.length + cid.voa.length >= CESTO_MAX) { diz('O cesto está cheio! Vamos pagar 💰.', 'mae', true); return; }
          cid.voa.push({ ic: it.ic, x0: it.x, y0: it.y, p: 0 }); cid.banca = i; sfx('whoosh');
          if (!cid.disse[i]) { cid.disse[i] = true; diz(BANCAS[i].diz, 'isaac', true); }
          else if (Math.random() < 0.25) falaVendedor(['Muito bem!', 'É fresquinho!', 'Boa escolha!'][Math.floor(Math.random() * 3)]);
          return;
        }
      }
      toqueNasPessoas(p);
      return;
    }
    if (cid.fase === 'shopping') {
      if (cid.sobe || cid.roda > 0) return;
      const g = geoShop();
      for (let i = 0; i < g.lojas.length; i++) {
        const L = g.lojas[i];
        if (p.x > L.x && p.x < L.x + L.w && p.y > L.y && p.y < L.y + L.h) {
          const n = L.itens.length;
          const j = clamp(Math.floor((p.x - L.x) / (L.w / n)), 0, n - 1);
          escolhe(L, L.itens[j]);
          return;
        }
      }
      if (dist(p.x, p.y, g.carr.x, g.carr.y - g.carr.r * 0.8) < g.carr.r * 1.1) { vaiCarrossel(); return; }
      if (toqueNasPessoas(p)) return;
      const e = g.esc;
      if (p.x > Math.min(e.xb, e.xt) - 30 && p.x < Math.max(e.xb, e.xt) + 30 && p.y > e.yt - 20 && p.y < e.yb) escada(cid.andar ? 0 : 1);
      return;
    }
    if (cid.fase === 'piscina') {
      const g = geoPisc();
      if (toqueNasPessoas(p)) return;
      if (cid.esc >= 0 || cid.salto >= 0) return;
      if (p.x < g.px0 + 30 && p.y < g.wy + 20 && p.y > g.top - 30) { just.escorrega = true; return; }
      if (p.x > g.bx0 - 10 && p.y < g.wy && p.y > g.by - 60) { just.saltar = true; return; }
      if (p.y > g.wy && p.x > g.px0 && p.x < g.px1) { cid.alvoI = clamp(p.x, g.px0 + 30 * g.sc, g.px1 - 30 * g.sc); if (Math.random() < 0.3) diz(['Vem, mãe!', 'Estou a nadar!', 'Splash!'][Math.floor(Math.random() * 3)], 'isaac'); }
    }
  }

  /* ---------- desenhar ---------- */
  function desenhaCidade(c, t) {
    if (cid.fase === 'mapa') desenhaMapa(c, t);
    else if (cid.fase === 'mercado') desenhaMercado(c, t);
    else if (cid.fase === 'shopping') desenhaShopping(c, t);
    else desenhaPiscina(c, t);
  }
  function desenhaMapa(c, t) {
    const W = G.W, H = G.H, g = geoMapa(), z = g.z, s = g.s;
    c.fillStyle = '#a7d98a'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) circ(c, semente(i, 41) * W, semente(i, 42) * H, 10 + semente(i, 43) * 20, 'rgba(255,255,255,0.12)');
    // as estradas
    const rua = Math.max(18, s * 0.22);
    const L = g.lug;
    c.strokeStyle = '#8d99ae'; c.lineWidth = rua; c.lineCap = 'round';
    c.beginPath(); c.moveTo(L.casa.x, g.ym); c.lineTo(L.piscina.x, g.ym);
    ['casa', 'mercado', 'shopping', 'piscina'].forEach(function (id) { c.moveTo(L[id].x, L[id].cy); c.lineTo(L[id].x, g.ym); });
    c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.setLineDash([10, 10]);
    c.beginPath(); c.moveTo(L.casa.x, g.ym); c.lineTo(L.piscina.x, g.ym); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
    // árvores
    for (let i = 0; i < 12; i++) {
      const x = z.x0 + (0.04 + 0.92 * semente(i, 51)) * (z.x1 - z.x0), y = z.y0 + (0.04 + 0.92 * semente(i, 52)) * (z.y1 - z.y0);
      let longe = true; for (const id in L) if (dist(x, y, L[id].x, L[id].y) < s * 1.2) longe = false;
      if (longe && Math.abs(y - g.ym) > rua * 1.5) emo(c, '🌳', x, y, s * 0.4);
    }
    // os sítios
    for (const id in L) {
      const l = L[id], x = l.x, y = l.y;
      if (id !== cid.onde && !cid.vai) { c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 4); circ(c, x, y, s * 0.85, '#ffffff'); c.globalAlpha = 1; }
      if (id === 'casa') {
        c.fillStyle = '#fde2c8'; c.fillRect(x - s * 0.45, y - s * 0.2, s * 0.9, s * 0.6);
        c.fillStyle = '#e76f51'; c.beginPath(); c.moveTo(x - s * 0.58, y - s * 0.18); c.lineTo(x, y - s * 0.62); c.lineTo(x + s * 0.58, y - s * 0.18); c.closePath(); c.fill();
        c.fillStyle = '#8d5524'; c.fillRect(x - s * 0.1, y + s * 0.1, s * 0.2, s * 0.3);
        emo(c, '💕', x + s * 0.25, y, s * 0.22);
      } else if (id === 'mercado') {
        c.fillStyle = '#f4a261'; c.fillRect(x - s * 0.5, y - s * 0.05, s, s * 0.45);
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e63946'; c.fillRect(x - s * 0.55 + i * s * 0.1833, y - s * 0.4, s * 0.1833, s * 0.32); }
        emo(c, '🧀', x - s * 0.22, y + s * 0.12, s * 0.26); emo(c, '🍎', x + s * 0.2, y + s * 0.12, s * 0.26);
      } else if (id === 'shopping') {
        c.fillStyle = '#4361ee'; rr(c, x - s * 0.55, y - s * 0.6, s * 1.1, s, 8); c.fill();
        c.fillStyle = '#cdeffd'; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) c.fillRect(x - s * 0.47 + k * s * 0.25, y - s * 0.5 + r * s * 0.22, s * 0.17, s * 0.14);
        c.fillStyle = '#ffd60a'; c.fillRect(x - s * 0.15, y + s * 0.15, s * 0.3, s * 0.25);
        emo(c, '🛍️', x + s * 0.45, y - s * 0.6, s * 0.3);
      } else {
        c.fillStyle = '#ffffff'; rr(c, x - s * 0.6, y - s * 0.35, s * 1.2, s * 0.75, 10); c.fill();
        c.fillStyle = '#48cae4'; rr(c, x - s * 0.5, y - s * 0.27, s, s * 0.58, 8); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2;
        for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(x - s * 0.4 + i * s * 0.08, y - s * 0.12 + k * s * 0.15 + Math.sin(t * 3 + i + k) * 3); c.stroke(); }
        emo(c, '🛟', x + s * 0.4, y - s * 0.32, s * 0.26);
      }
      c.font = 'bold ' + Math.round(Math.max(13, s * 0.17)) + 'px sans-serif';
      const tw = c.measureText(l.l.nome).width + 16;
      c.fillStyle = 'rgba(255,255,255,0.9)'; rr(c, x - tw / 2, y + s * 0.45, tw, s * 0.24, 10); c.fill();
      c.fillStyle = '#2b2d42'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l.l.nome, x, y + s * 0.57);
    }
    // o carro com os dois
    let cx = L[cid.onde].x + s * 0.8, cy = L[cid.onde].cy, dir = 1;
    if (cid.onde === 'shopping' || cid.onde === 'piscina') { cx = L[cid.onde].x - s * 0.8; dir = -1; }
    if (cid.vai) { const q = noCaminho(cid.vai); cx = q.x; cy = q.y; dir = q.dir || 1; }
    c.save(); c.translate(cx, cy + 10); c.scale(dir, 1); carro(c, 0, 0, clamp(s / 300, 0.22, 0.45), t, cid.vai ? 200 : 0); c.restore();
    if (!cid.vai) {
      c.font = 'bold ' + Math.round(17 * z.sc) + 'px sans-serif';
      const txt = 'Onde vamos? 👆', tw = c.measureText(txt).width + 24;
      c.fillStyle = 'rgba(255,255,255,0.85)'; rr(c, (z.x0 + z.x1) / 2 - tw / 2, g.ym - 20 * z.sc, tw, 40 * z.sc, 20); c.fill();
      c.fillStyle = '#2b2d42'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, (z.x0 + z.x1) / 2, g.ym);
    }
  }
  function desenhaMercado(c, t) {
    const W = G.W, H = G.H, g = geoMercado(), z = g.z, sc = z.sc;
    const ceu = c.createLinearGradient(0, 0, 0, H); ceu.addColorStop(0, '#bde0fe'); ceu.addColorStop(1, '#fefae0');
    c.fillStyle = ceu; c.fillRect(0, 0, W, H);
    c.fillStyle = '#e9d8a6'; c.fillRect(0, g.yb, W, H - g.yb);
    for (let i = 0; i < 60; i++) circ(c, semente(i, 61) * W, g.yb + semente(i, 62) * (H - g.yb), 5, 'rgba(0,0,0,0.05)');
    g.bancas.forEach(function (b, i) {
      const B = BANCAS[i];
      // o vendedor atrás do balcão
      const vr = Math.min(b.h * 0.12, b.w * 0.13);
      c.fillStyle = '#ffffff'; c.fillRect(b.x + b.w / 2 - vr * 1.2, b.y + b.h * 0.45, vr * 2.4, b.h * 0.2);
      cabeca(c, b.x + b.w / 2, b.y + b.h * 0.42, vr, 'amigo', { v: i + 1 });
      // os postes e o toldo às riscas
      c.fillStyle = '#8d5524'; c.fillRect(b.x + 3, b.y + b.h * 0.2, 6, b.h * 0.6); c.fillRect(b.x + b.w - 9, b.y + b.h * 0.2, 6, b.h * 0.6);
      const nr = 6, rw = b.w / nr;
      for (let k = 0; k < nr; k++) {
        c.fillStyle = k % 2 ? '#ffffff' : B.cor;
        c.beginPath(); c.moveTo(b.x + k * rw, b.y); c.lineTo(b.x + (k + 1) * rw, b.y); c.lineTo(b.x + (k + 1) * rw, b.y + b.h * 0.24); c.arc(b.x + (k + 0.5) * rw, b.y + b.h * 0.24, rw / 2, 0, Math.PI); c.closePath(); c.fill();
      }
      c.font = 'bold ' + Math.round(clamp(b.h * 0.11, 11, 20)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.strokeText(B.nome, b.x + b.w / 2, b.y + b.h * 0.12); c.fillStyle = '#2b2d42'; c.fillText(B.nome, b.x + b.w / 2, b.y + b.h * 0.12);
      // o balcão
      c.fillStyle = mix(B.cor, '#6d4c41', 0.45); rr(c, b.x, b.y + b.h * 0.62, b.w, b.h * 0.38, 6); c.fill();
      c.fillStyle = mix(B.cor, '#ffffff', 0.3); c.fillRect(b.x, b.y + b.h * 0.6, b.w, 6);
      b.itens.forEach(function (it) { emo(c, it.ic, it.x, it.y + Math.sin(t * 2 + it.x) * 1.5, it.r * 1.25); });
    });
    // a mãe com a carteira e o Isaac com o cesto
    const pago = cid.paga;
    pessoa(c, g.ix, g.pe, sc * 1.05, 'isaac', { cor: '#f77f00', acena: festa > 0 || cid.voa.length > 0 });
    pessoa(c, g.mx, g.pe, sc * 0.98, 'mae', { cor: '#2a9d8f', dir: -1, segura: '👛', acena: !!pago });
    const k = g.cesto;
    cid.cesto.forEach(function (ic, i) { emo(c, ic, k.x - 24 * sc + (i % 4) * 16 * sc, k.y - 14 * sc - Math.floor(i / 4) * 12 * sc, 22 * sc); });
    c.strokeStyle = '#8d5524'; c.lineWidth = 4 * sc; c.beginPath(); c.arc(k.x, k.y - 8 * sc, 30 * sc, Math.PI, 0); c.stroke();
    c.fillStyle = '#c68b59'; c.beginPath(); c.moveTo(k.x - 36 * sc, k.y - 10 * sc); c.lineTo(k.x + 36 * sc, k.y - 10 * sc); c.lineTo(k.x + 28 * sc, k.y + 18 * sc); c.lineTo(k.x - 28 * sc, k.y + 18 * sc); c.closePath(); c.fill();
    c.strokeStyle = '#a0522d'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(k.x - 34 * sc + i, k.y - 2 * sc + i * 7 * sc); c.lineTo(k.x + 34 * sc - i, k.y - 2 * sc + i * 7 * sc); c.stroke(); }
    // a voar para o cesto
    cid.voa.forEach(function (v) { const x = v.x0 + (k.x - v.x0) * v.p, y = v.y0 + (k.y - 20 * sc - v.y0) * v.p - Math.sin(v.p * Math.PI) * 60 * sc; emo(c, v.ic, x, y, 30 * sc); });
    // as moedas da mãe
    const my = g.pe - 168 * sc;
    c.fillStyle = 'rgba(255,255,255,0.9)'; rr(c, g.mx - 38 * sc, my - 15 * sc, 76 * sc, 30 * sc, 15); c.fill();
    emo(c, '🪙', g.mx - 16 * sc, my, 20 * sc);
    c.fillStyle = '#2b2d42'; c.font = 'bold ' + Math.round(17 * sc) + 'px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('' + cid.moedas, g.mx, my + 1);
    if (pago) for (let i = 0; i < Math.min(pago.n, 5); i++) {
      const q = clamp(pago.p * 1.4 - i * 0.1, 0, 1); if (q <= 0 || q >= 1) continue;
      emo(c, '🪙', g.mx + (pago.x1 - g.mx) * q, g.pe - 100 * sc + (pago.y1 - g.pe + 100 * sc) * q - Math.sin(q * Math.PI) * 70 * sc, 24 * sc);
    }
    if (!cid.cesto.length && !cid.voa.length) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); const it = g.bancas[0].itens[0]; emo(c, '👆', it.x + it.r * 0.6, it.y + it.r, 30 * sc); c.globalAlpha = 1; }
  }
  function desenhaShopping(c, t) {
    const W = G.W, H = G.H, g = geoShop(), sc = g.z.sc;
    c.fillStyle = '#f1faee'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#e0e7ff'; c.fillRect(0, 0, W, g.y1f);
    c.fillStyle = 'rgba(189,224,254,0.7)'; c.fillRect(0, 0, W, sa.t + 60);
    c.fillStyle = '#ced4da'; c.fillRect(0, g.y1f, W, 14);
    c.fillStyle = '#e9ecef'; c.fillRect(0, g.pe, W, H - g.pe);
    c.strokeStyle = 'rgba(0,0,0,0.06)'; c.lineWidth = 1; for (let x = 0; x < W; x += 50) { c.beginPath(); c.moveTo(x, g.pe); c.lineTo(x - 30, H); c.stroke(); }
    // as lojas
    g.lojas.forEach(function (L) {
      c.fillStyle = mix(L.cor, '#ffffff', 0.55); c.fillRect(L.x, L.y, L.w, L.h);
      c.fillStyle = L.cor; c.fillRect(L.x, L.y, L.w, L.h * 0.24);
      c.font = 'bold ' + Math.round(clamp(L.h * 0.1, 12, 22)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#2b2d42'; c.fillText(L.nome, L.x + L.w / 2, L.y + L.h * 0.12);
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(L.x + 6, L.y + L.h * 0.3, L.w - 12, L.h * 0.62);
      c.fillStyle = '#adb5bd'; c.fillRect(L.x + 6, L.y + L.h * 0.86, L.w - 12, 4);
      const n = L.itens.length, r = Math.min(L.w / (n * 1.15), L.h * 0.3);
      L.itens.forEach(function (ic, j) {
        const x = L.x + (j + 0.5) * L.w / n, y = L.y + L.h * 0.86 - r * 0.6;
        if (ic === cid.prendaI || ic === cid.prendaM) { c.globalAlpha = 0.35; circ(c, x, y, r * 0.75, '#ffd60a'); c.globalAlpha = 1; }
        emo(c, ic, x, y + Math.sin(t * 2 + j) * 1.5, r * 1.1);
      });
    });
    // a escada rolante
    const e = g.esc, ew = 46 * sc;
    c.fillStyle = '#495057'; c.beginPath(); c.moveTo(e.xb + ew / 2, e.yb); c.lineTo(e.xt + ew / 2, e.yt); c.lineTo(e.xt - ew / 2, e.yt); c.lineTo(e.xb - ew / 2, e.yb); c.closePath(); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 3;
    for (let i = 0; i < 10; i++) { const q = ((i / 10) + t * 0.25) % 1; const x = e.xb + (e.xt - e.xb) * q, y = e.yb + (e.yt - e.yb) * q; c.beginPath(); c.moveTo(x - ew / 2 + 4, y); c.lineTo(x + ew / 2 - 4, y); c.stroke(); }
    c.strokeStyle = '#212529'; c.lineWidth = 6; c.beginPath(); c.moveTo(e.xb + ew / 2 + 3, e.yb - 30 * sc); c.lineTo(e.xt + ew / 2 + 3, e.yt - 30 * sc); c.stroke();
    // o carrossel
    const k = g.carr, rodar = cid.roda > 0;
    const topo = k.y - k.r * 1.75;
    const cavalos = [0, 1, 2, 3].map(function (i) { const a = cid.carrA + i * TAU / 4; return { i: i, a: a, x: k.x + Math.cos(a) * k.r * 0.78, fundo: Math.sin(a), y: k.y - k.r * 0.5 + Math.sin(a) * k.r * 0.1 + Math.sin(t * 3 + i) * (rodar ? 6 : 2) }; });
    function cavalo(h) {
      c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.beginPath(); c.moveTo(h.x, topo + k.r * 0.4); c.lineTo(h.x, k.y - 8); c.stroke();
      const sz = k.r * (0.5 + h.fundo * 0.06);
      c.save(); c.translate(h.x, h.y); if (Math.sin(h.a) < 0) c.scale(-1, 1); emo(c, '🐎', 0, 0, sz); c.restore();
      if (rodar && (h.i === 0 || h.i === 2)) cabeca(c, h.x, h.y - sz * 0.62, sz * 0.24, h.i === 0 ? 'isaac' : 'mae', {});
    }
    c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(k.x, k.y - 6, k.r * 1.02, k.r * 0.2, 0, 0, TAU); c.fill();
    cavalos.filter(function (h) { return h.fundo < 0; }).forEach(cavalo);
    c.fillStyle = '#ffd166'; c.fillRect(k.x - 5, topo + k.r * 0.3, 10, k.y - topo - k.r * 0.3);
    cavalos.filter(function (h) { return h.fundo >= 0; }).forEach(cavalo);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff8fab'; c.beginPath(); c.moveTo(k.x, topo); c.lineTo(k.x - k.r * 1.1 + i * k.r * 0.275, topo + k.r * 0.42); c.lineTo(k.x - k.r * 1.1 + (i + 1) * k.r * 0.275, topo + k.r * 0.42); c.closePath(); c.fill(); }
    emo(c, '⭐', k.x, topo - 6, k.r * 0.2);
    // o Isaac e a mãe
    if (!rodar) {
      let pI, pM, yI, yM;
      if (cid.sobe) {
        const qI = cid.sobe.de === 0 ? cid.sobe.p : 1 - cid.sobe.p, qM = clamp(cid.sobe.de === 0 ? qI - 0.15 : qI + 0.15, 0, 1);
        pI = e.xb + (e.xt - e.xb) * qI; yI = e.yb + (e.yt - e.yb) * qI;
        pM = e.xb + (e.xt - e.xb) * qM; yM = e.yb + (e.yt - e.yb) * qM;
      } else {
        const f = g.fica[cid.andar], y = cid.andar ? g.y1f : g.pe;
        pI = f[0]; pM = f[1]; yI = yM = y;
      }
      const gel = cid.gelado > 0;
      pessoa(c, pM, yM, sc * 0.9, 'mae', { cor: '#2a9d8f', dir: -1, segura: gel ? '🍨' : (cid.prendaM || '👛'), come: gel && Math.sin(t * 3) > 0.6 });
      pessoa(c, pI, yI, sc * 0.95, 'isaac', { cor: '#f77f00', segura: gel ? '🍦' : cid.prendaI, come: gel && Math.sin(t * 3 + 1) > 0.6, acena: festa > 0 });
    }
    if (!cid.prendaI && !cid.sobe) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); const L = g.lojas[0]; emo(c, '👆', L.x + L.w * 0.2, L.y + L.h * 0.9, 30 * sc); c.globalAlpha = 1; }
  }
  function desenhaPiscina(c, t) {
    const W = G.W, H = G.H, g = geoPisc(), sc = g.sc;
    const ceu = c.createLinearGradient(0, 0, 0, g.wy); ceu.addColorStop(0, '#8ecae6'); ceu.addColorStop(1, '#e0fbfc');
    c.fillStyle = ceu; c.fillRect(0, 0, W, g.wy);
    emo(c, '☀️', W * 0.82, sa.t + 110, 50 * sc);
    emo(c, '🌴', g.z.x0 + (g.z.x1 - g.z.x0) * 0.55, g.wy - 50 * sc, 90 * sc);
    emo(c, '⛱️', g.z.x0 + (g.z.x1 - g.z.x0) * 0.35, g.wy - 30 * sc, 60 * sc);
    // o chão de azulejos à volta
    c.fillStyle = '#f8f9fa'; c.fillRect(0, g.wy, W, H - g.wy);
    c.strokeStyle = '#dee2e6'; c.lineWidth = 1;
    for (let x = 0; x < W; x += 30) { c.beginPath(); c.moveTo(x, g.wy); c.lineTo(x, H); c.stroke(); }
    for (let y = g.wy; y < H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // a água (fundo)
    c.fillStyle = '#0096c7'; c.fillRect(g.px0, g.wl, g.px1 - g.px0, g.pb - g.wl);
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1;
    for (let x = g.px0; x < g.px1; x += 26) { c.beginPath(); c.moveTo(x, g.wl); c.lineTo(x, g.pb); c.stroke(); }
    // o escorrega
    c.strokeStyle = '#adb5bd'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(g.lx - 10 * sc, g.wy); c.lineTo(g.lx - 10 * sc, g.top); c.moveTo(g.lx + 10 * sc, g.wy); c.lineTo(g.lx + 10 * sc, g.top); c.stroke();
    for (let y = g.wy - 16 * sc; y > g.top; y -= 18 * sc) { c.beginPath(); c.moveTo(g.lx - 10 * sc, y); c.lineTo(g.lx + 10 * sc, y); c.stroke(); }
    c.strokeStyle = '#ffb703'; c.lineWidth = 14 * sc; c.lineCap = 'round';
    c.beginPath(); c.moveTo(g.lx + 10 * sc, g.top); c.quadraticCurveTo(g.lx + 40 * sc, g.wy - 10 * sc, g.fimX, g.wl - 2); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#ffb703'; c.fillRect(g.lx - 14 * sc, g.top - 6 * sc, 30 * sc, 8 * sc);
    // a prancha dos saltos
    c.fillStyle = '#6c757d'; c.fillRect(g.bx1 - 24 * sc, g.by, 14 * sc, g.wy - g.by);
    c.fillStyle = '#2a9d8f'; rr(c, g.bx0, g.by - 7 * sc, g.bx1 - g.bx0, 9 * sc, 4); c.fill();
    // as pessoas
    const sI = sc * 1.0, sM = sc * 0.95, hI = 88 * sI, hM = 128 * sM;
    pessoa(c, cid.mx, g.wl + hM * 0.68 + Math.sin(t * 2) * 3, sM, 'mae', { cor: '#ff6b6b', dir: cid.mx > cid.ix ? -1 : 1, acena: Math.sin(t * 1.5) > 0.4 || festa > 0 });
    let iX = cid.ix, iY = g.wl + hI * (cid.boia ? 0.5 : 0.6) + Math.sin(t * 2.4) * 3, fora = false;
    if (cid.esc >= 0 && cid.esc < 0.75) {
      fora = true;
      if (cid.esc < 0.3) { iX = g.lx; iY = g.wy - (g.wy - g.top) * (cid.esc / 0.3); }
      else { const q = bez([g.lx + 10 * sc, g.top], [g.lx + 40 * sc, g.wy - 10 * sc], [g.fimX, g.wl], (cid.esc - 0.3) / 0.45); iX = q[0]; iY = q[1]; }
    } else if (cid.salto >= 0) {
      fora = true;
      if (cid.salto < 0.3) { iX = g.bx1 - 20 * sc + (g.bx0 - g.bx1 + 20 * sc) * (cid.salto / 0.3); iY = g.by - 7 * sc; }
      else { const q = (cid.salto - 0.3) / 0.7; iX = g.bx0 + (g.cai - g.bx0) * q; iY = g.by - 7 * sc + (g.wl + hI * 0.6 - g.by) * q * q - Math.sin(q * Math.PI) * 90 * sc; }
    }
    pessoa(c, iX, iY, sI, 'isaac', { cor: '#3a86ff', acena: fora || festa > 0, anda: cid.esc >= 0 && cid.esc < 0.3 ? t * 10 : 0, dir: cid.salto >= 0 ? -1 : 1 });
    // a água por cima (os dois estão dentro de água)
    c.fillStyle = 'rgba(72,202,228,0.72)'; c.fillRect(g.px0, g.wl, g.px1 - g.px0, g.pb - g.wl);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2;
    c.beginPath(); for (let x = g.px0; x <= g.px1; x += 8) c.lineTo(x, g.wl + Math.sin(t * 3 + x * 0.05) * 2); c.stroke();
    if (cid.boia && !fora) {
      c.lineWidth = 9 * sc; c.strokeStyle = '#e63946'; c.beginPath(); c.ellipse(iX, g.wl + 2, 26 * sc, 8 * sc, 0, 0, TAU); c.stroke();
      c.strokeStyle = '#ffffff'; c.setLineDash([10 * sc, 10 * sc]); c.beginPath(); c.ellipse(iX, g.wl + 2, 26 * sc, 8 * sc, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    }
    c.fillStyle = '#ffffff'; c.fillRect(g.px0 - 6, g.wy, 6, g.pb - g.wy); c.fillRect(g.px1, g.wy, 6, g.pb - g.wy);
    cid.salp.forEach(function (s) { c.globalAlpha = 1 - s.t; circ(c, s.x, s.y, 4 * sc, '#caf0f8'); }); c.globalAlpha = 1;
  }

  /* ---------- HUD: barra da viagem, botões, álbum ---------- */
  function desenhaBarra(c) {
    if (!barra) return;
    const b = barra;
    c.fillStyle = 'rgba(255,255,255,0.75)'; rr(c, b.x0 - 22, b.y - 20, b.x1 - b.x0 + 44, 40, 20); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 4; c.setLineDash([8, 6]);
    c.beginPath(); c.moveTo(b.x0, b.y); c.lineTo(b.x1, b.y); c.stroke(); c.setLineDash([]);
    b.marcas.forEach(function (m) {
      if (m.bandeira != null) bandeira(c, m.sx - 9, b.y - 6, 18, 12, m.bandeira);
      else emo(c, m.ic, m.sx, b.y, 18);
    });
    // o carrinho (onde estamos)
    const x = modo === 'casa' || modo === 'cidade' ? b.x1 : b.x0 + clamp(car.x / FIM, 0, 1) * (b.x1 - b.x0);
    c.save(); c.translate(x, b.y - 12); emo(c, '🚗', 0, 0, 20); c.restore();
  }
  function desenhaBotoes(c, t) {
    botoes.forEach(function (b) {
      const pulso = b.pisca ? 1 + Math.sin(t * 6) * 0.06 : 1;
      const r = b.r * pulso * (held[b.nome] ? 0.92 : 1);
      c.globalAlpha = 0.9;
      circ(c, b.x, b.y, r, b.cor);
      c.globalAlpha = 1;
      c.strokeStyle = b.marca ? '#ffd60a' : 'rgba(255,255,255,0.9)'; c.lineWidth = b.marca ? 5 : 3;
      c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.stroke();
      if (b.pedal) {
        c.fillStyle = '#ffffff';
        c.beginPath(); c.moveTo(b.x - r * 0.3, b.y - r * 0.42); c.lineTo(b.x + r * 0.45, b.y); c.lineTo(b.x - r * 0.3, b.y + r * 0.42); c.closePath(); c.fill();
        if (b.ic === '⛵') { c.globalAlpha = 0.9; emo(c, '⛵', b.x + r * 0.55, b.y - r * 0.6, r * 0.55); c.globalAlpha = 1; }
      } else emo(c, b.ic, b.x, b.y + 1, r * 0.95);
      if (b.n) {
        circ(c, b.x + r * 0.72, b.y - r * 0.72, 12, '#e63946');
        c.fillStyle = '#ffffff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('' + b.n, b.x + r * 0.72, b.y - r * 0.72);
      }
    });
  }
  function albumPorPag() { return G.W > G.H ? 6 : 4; }
  function desenhaAlbum(c, t) {
    const W = G.W, H = G.H;
    c.fillStyle = '#fff4e6'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(231,111,81,0.08)'; for (let i = 0; i < 30; i++) emo(c, '💕', semente(i, 21) * W, semente(i, 22) * H, 18);
    c.fillStyle = '#e76f51'; c.font = 'bold ' + Math.round(clamp(W / 20, 20, 34)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('📷 O NOSSO ÁLBUM', W / 2, sa.t + 40);
    if (!album.length) {
      c.fillStyle = '#6c757d'; c.font = 'bold 22px sans-serif';
      c.fillText('Carrega no 📷 para tirar fotos!', W / 2, H / 2);
      return;
    }
    const deitado = W > H, cols = deitado ? 3 : 2, rows = deitado ? 2 : 2;
    const porPag = cols * rows;
    const top = sa.t + 80, bottom = H - sa.b - 20 - (album.length > porPag ? 100 : 0);
    const left = sa.l + 16, right = W - sa.r - 16;
    const cw = (right - left) / cols, ch = (bottom - top) / rows;
    const ini = albumPag * porPag;
    for (let i = 0; i < porPag; i++) {
      const f = album[ini + i];
      if (!f) break;
      const col = i % cols, row = Math.floor(i / cols);
      const x = left + col * cw + cw / 2, y = top + row * ch + ch / 2;
      const maxW = cw - 30, maxH = ch - 56;
      const k = Math.min(maxW / f.w, maxH / f.h);
      const w = f.w * k, h = f.h * k;
      c.save(); c.translate(x, y); c.rotate(((ini + i) % 3 - 1) * 0.04);
      c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(-w / 2 - 6, -h / 2 - 4, w + 16, h + 46);
      c.fillStyle = '#ffffff'; c.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 50);
      c.drawImage(f.img, -w / 2, -h / 2, w, h);
      c.fillStyle = '#2b2d42'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(f.txt, 0, h / 2 + 20);
      c.restore();
    }
    if (album.length > porPag) {
      c.fillStyle = '#6c757d'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center';
      c.fillText((albumPag + 1) + ' / ' + Math.ceil(album.length / porPag), W / 2, H - sa.b - 50);
    }
  }

  S.draw = function (c, t) {
    if (G.real) G.real.segue(camx * escala(), 0);      // as texturas do chão andam com o mundo
    alvos = [];
    if (modo === 'estrada') desenhaEstrada(c, t);
    else if (modo === 'praia') desenhaPraia(c, t);
    else if (modo === 'ilha') desenhaIlha(c, t);
    else if (modo === 'hotel') desenhaHotel(c, t);
    else if (modo === 'casa') desenhaCasa(c, t);
    else if (modo === 'cidade') desenhaCidade(c, t);
    // a foto é tirada antes dos botões (só a paisagem e os dois)
    if (fotoPedida && !fade) {
      fotoPedida = false;
      try {
        const cv = document.getElementById('game');
        const w = 240, h = Math.round(240 * G.H / G.W);
        const o = document.createElement('canvas'); o.width = w; o.height = h;
        o.getContext('2d').drawImage(cv, 0, 0, w, h);
        album.push({ img: o, txt: fotoLugar, w: w, h: h });
        if (album.length > 40) album.shift();
        stats.fotos++;
      } catch (e) { /* sem foto, não faz mal */ }
    }
    if (modo === 'estrada' && comer) desenhaComer(c, t);
    coracoes.forEach(function (h) { c.globalAlpha = clamp(1 - h.t / h.vida, 0, 1); emo(c, h.ic, h.x, h.y, 22); });
    c.globalAlpha = 1;
    if (albumAberto) desenhaAlbum(c, t);
    else desenhaBarra(c);
    desenhaBotoes(c, t);
    if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + (flash * 0.8).toFixed(3) + ')'; c.fillRect(0, 0, G.W, G.H); }
    if (fade) {
      const a = fade.t < fade.dur / 2 ? fade.t / (fade.dur / 2) : 1 - (fade.t - fade.dur / 2) / (fade.dur / 2);
      c.fillStyle = 'rgba(255,240,245,' + clamp(a, 0, 1).toFixed(3) + ')'; c.fillRect(0, 0, G.W, G.H);
    }
  };

  /* =====================================================================
     TESTES
     ===================================================================== */
  S.debug = function () {
    return {
      modo: modo, pais: PAISES[paisAtual].id, carX: Math.round(car.x), v: Math.round(car.v), dia: dia, hora: +horaEstrada().toFixed(2),
      comer: comer ? comer.itens.map(function (i) { return i.dentadas; }).join(',') : null, album: album.length, albumAberto: albumAberto,
      bichos: bichos.map(function (b) { return b.tipo + ':' + b.fase; }).join(','),
      praia: praia && modo === 'praia' ? { castelo: praia.castelo, conchas: praia.apanhadas, nadar: praia.nadar } : null,
      ilha: ilha && modo === 'ilha' ? { fase: ilha.fase, d: Math.round(ilha.d), golfinhos: ilha.golfinhos.length } : null,
      hotel: hotel && modo === 'hotel' ? hotel.fase + ':' + hotel.ov.n + ':' + hotel.sono.toFixed(1) + (hotel.cantaT > 0 ? ':canta' : '') : null,
      cidade: modo === 'cidade' ? { fase: cid.fase, onde: cid.onde, vai: !!cid.vai, cesto: cid.cesto.join(''), compras: casa.compras.join(''), moedas: cid.moedas, prendaI: cid.prendaI, prendaM: cid.prendaM, andar: cid.andar, roda: +cid.roda.toFixed(1), boia: cid.boia, esc: +cid.esc.toFixed(2), salto: +cid.salto.toFixed(2), ix: Math.round(cid.ix) } : null,
      casa: casa && modo === 'casa' ? { compras: casa.compras.join(''), comidas: casa.comidas.map(function (f) { return f.ic; }).join(''), amigos: casa.amigos, bolaDe: casa.bola.de, ativ: casa.ativ, ref: casa.ref, fim: casa.fim, torre: casa.torres.map(function (x) { return x.length; }).join(','), passes: casa.bola.passes, tracos: casa.tracos.length } : null,
      botoes: botoes.map(function (b) { return b.nome + '@' + Math.round(b.x) + ',' + Math.round(b.y) + 'r' + Math.round(b.r); }),
      fade: !!fade, stats: stats
    };
  };
  S.api = {
    estado: function () { return S.debug(); },
    botao: function (nome) { held[nome] = true; just[nome] = true; },
    larga: function (nome) { held[nome] = false; },
    amigos: function () { just.campainha = true; },
    irPara: function (id) { irPara(id); },
    bancas: function () { return geoMercado().bancas.map(function (b) { return b.itens.map(function (i) { return [Math.round(i.x), Math.round(i.y), i.ic]; }); }); },
    lojas: function () { return geoShop().lojas.map(function (L) { return [Math.round(L.x + L.w * 0.2), Math.round(L.y + L.h * 0.7), L.nome]; }); },
    toque: function (x, y, id) { toqueDown(id || 99, { x: x, y: y }); toqueUp(id || 99); },
    arrasta: function (pts) { toqueDown(97, { x: pts[0][0], y: pts[0][1] }); for (let i = 1; i < pts.length; i++) toqueMove(97, { x: pts[i][0], y: pts[i][1] }); toqueUp(97); },
    vai: function (alvo) { vaiPara(alvo); if (fade) { fade.fn(); fade.feito = true; fade = null; } return modo; },
    carX: function (x) { car.x = x; camx = car.x - G.W * 0.35 / escala(); return paisDe(x); },
    acabaFade: function () { if (fade) { if (!fade.feito) fade.fn(); fade = null; } return modo; },
    comer: function () { const b = objetos.filter(function (o) { return o.tipo === 'banca' && o.pais === paisAtual; })[0]; if (b) abreComer(b.pais); return !!comer; },
    comeTudo: function () { if (comer) comer.itens.forEach(function (it) { it.dentadas = 3; }); },
    comeCasa: function () { casa.comidas.forEach(function (f) { if (f.voa === 0) f.voa = 0.01; }); },
    ilhaChega: function () { ilha.d = ILHA_DIST; },
    geoComida: function () { return casa && casa.geoComida; },
    papel: function () { return casa && casa.papel; },
    conchas: function () { const g = geoPraia(); return praia.conchas.filter(function (s) { return !s.vai; }).map(function (s) { return [Math.round(s.x * G.W), Math.round(g.yMin + s.y * (g.yMax - g.yMin))]; }); }
  };

  G.scenes.viagem = S;
})();
