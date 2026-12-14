/* Aplicação — O COMANDO DO ROBÔ, pedida pelo Kelwin para o Isaac (2026-12-08).

   "Vai ser a aplicação número 1 dos robôs. É tipo um comando onde o Isaac, na vida real, depois
   vai conseguir guiar o seu robô. [...] Eu quero ter um comando de brincadeira com os botões para
   guiar o robô. [...] Vou lá pôr metal e um pouco de plástico dos brinquedos [...] e tu vais pôr lá
   um comando na aplicação número 1 e número 2 e todos os números, até o número 100."

   É um comando de brincar: não liga a nada a sério. O robô de verdade (de metal e plástico dos
   brinquedos) anda pela mão de quem brinca, e o ecrã do comando mostra o robô a fazer o mesmo.

   Como ficou:
   - Em cima escolhe-se o ROBÔ Nº 1 a 100: ◀ ▶ passam um a um e tocar no número abre a grelha
     com os 100. Cada número tem o seu robô (cor, cabeça, antena, rodas ou lagartas) e fica guardado.
   - O ECRÃ mostra o robô visto de cima numa sala: ⬆ anda para a frente, ⬇ para trás, ⬅ ➡ vira.
   - Botões: 💡 luzes, 📢 o robô fala, 🦾 abre e fecha a pinça, 💃 dança, 🚀 turbo e 🛑 PARA tudo.
   - Cada toque faz "bip" e o telemóvel vibra um bocadinho, como um comando a sério.
   - Os botões são desenhados no canvas e ficam dentro da zona segura do iPhone. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const GUARDA = 'isaac-comando-robo';

  let tempo = 0, numero = 1, grelha = false, grelhaT = 0;
  let robo = null, rastos = [], notas = [], toques = {}, held = {}, botoes = [], sa = { t: 0, r: 0, b: 0, l: 0 };
  let ecra = { x: 0, y: 0, w: 100, h: 100 }, sinal = 0, ultimo = '';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function semente(n, k) { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt) { ultimo = txt; if (G.audio && G.audio.fala) G.audio.fala(txt, false, 0.7); }
  function vibra(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibrar */ } }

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

  /* ---------- o robô de cada número ---------- */
  const CORES = ['#9aa5b1', '#e63946', '#2a9d8f', '#ffb703', '#457b9d', '#8338ec', '#fb8500', '#06d6a0', '#ff70a6', '#3a86ff'];
  function aspeto(n) {
    if (n === 1) return { cor: '#9aa5b1', plast: '#e63946', cabeca: 0, antena: 0, rodas: 0, olhos: '#7CFC00' };   // o nº 1: metal com plástico vermelho dos brinquedos
    return {
      cor: CORES[Math.floor(semente(n, 1) * CORES.length)],
      plast: CORES[Math.floor(semente(n, 2) * CORES.length)],
      cabeca: Math.floor(semente(n, 3) * 3),     // 0 quadrada, 1 redonda, 2 cúpula
      antena: Math.floor(semente(n, 4) * 3),     // 0 bola, 1 duas, 2 estrela
      rodas: semente(n, 5) < 0.5 ? 0 : 1,        // 0 rodas, 1 lagartas
      olhos: ['#7CFC00', '#00e5ff', '#ffd60a', '#ff4d6d'][Math.floor(semente(n, 6) * 4)]
    };
  }
  G.roboAspeto = aspeto;   // o Robô Gigante desenha o mesmo robô de cada número
  function novoRobo() {
    robo = { x: 0.5, y: 0.55, a: -Math.PI / 2, v: 0, va: 0, luzes: false, pinca: 0, pincaAlvo: 0, danca: 0, turbo: false, fala: 0, roda: 0, parado: 0 };
    rastos = []; notas = [];
  }
  function escolhe(n, falar) {
    numero = clamp(Math.round(n), 1, 100);
    grelha = false;
    try { localStorage.setItem(GUARDA, String(numero)); } catch (e) { /* sem guardar */ }
    novoRobo();
    sinal = 1;
    if (falar) diz('Robô número ' + numero + ' ligado!');
  }

  /* ---------- começar ---------- */
  S.enter = function () {
    tempo = 0; grelha = false; grelhaT = 0;
    toques = {}; held = {}; botoes = [];
    let n = 1;
    try { n = parseInt(localStorage.getItem(GUARDA), 10) || 1; } catch (e) { /* começa no 1 */ }
    escolhe(n, false);
    ligaToques();
    if (G.banner) G.banner('🎮 COMANDO DO ROBÔ', 2400);
    diz('O comando do robô! Robô número ' + numero + ' ligado!');
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  /* ---------- toques (multi-toque) ---------- */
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
      if (b.w ? (p.x >= b.x - 8 && p.x <= b.x + b.w + 8 && p.y >= b.y - 8 && p.y <= b.y + b.h + 8) : dist(p.x, p.y, b.x, b.y) <= b.r * 1.15) return b;
    }
    return null;
  }
  function toqueDown(id, p) {
    if (grelha) { if (grelhaT > 0.25) toqueGrelha(p); return; }
    const b = botaoEm(p);
    if (!b) return;
    toques[id] = b.nome;
    held[b.nome] = true;
    carrega(b.nome);
  }
  function toqueUp(id) {
    const n = toques[id];
    if (n) held[n] = false;
    delete toques[id];
  }

  function carrega(nome) {
    vibra(18); sinal = 1;
    if (nome === 'up' || nome === 'down' || nome === 'left' || nome === 'right') { sfx('beep'); return; }
    if (nome === 'menos') { sfx('pop'); escolhe(numero <= 1 ? 100 : numero - 1, true); return; }
    if (nome === 'mais') { sfx('pop'); escolhe(numero >= 100 ? 1 : numero + 1, true); return; }
    if (nome === 'numero') { sfx('pop'); grelha = true; grelhaT = 0; return; }
    if (nome === 'luzes') { robo.luzes = !robo.luzes; sfx('star'); diz(robo.luzes ? 'Luzes ligadas!' : 'Luzes desligadas.'); return; }
    if (nome === 'falar') {
      sfx('beep'); robo.fala = 2.2;
      const frases = ['Bip bop! Eu sou o robô número ' + numero + '!', 'Olá Isaac! Vamos brincar?', 'Bip bip! Estou pronto!', 'Sou feito de metal e de brinquedos!', 'Para onde vamos, capitão?'];
      diz(frases[Math.floor(Math.random() * frases.length)]);
      return;
    }
    if (nome === 'pinca') { robo.pincaAlvo = robo.pincaAlvo ? 0 : 1; sfx('door'); diz(robo.pincaAlvo ? 'Pinça aberta!' : 'Pinça fechada. Apanhei!'); return; }
    if (nome === 'dancar') { robo.danca = 3; sfx('tada'); diz('A dançar! Bip bop bip bop!'); return; }
    if (nome === 'turbo') { robo.turbo = !robo.turbo; sfx(robo.turbo ? 'whoosh' : 'pop'); diz(robo.turbo ? 'Turbo!' : 'Devagarinho.'); return; }
    if (nome === 'parar') { robo.v = 0; robo.va = 0; robo.danca = 0; robo.turbo = false; robo.parado = 1; sfx('re'); vibra(60); diz('Parado!'); }
  }
  function toqueGrelha(p) {
    const g = layoutGrelha();
    if (p.x < g.x || p.x > g.x + g.w || p.y < g.y || p.y > g.y + g.h) { grelha = false; sfx('pop'); return; }
    const col = Math.floor((p.x - g.x) / g.c), lin = Math.floor((p.y - g.y) / g.c);
    if (col < 0 || col > 9 || lin < 0 || lin > 9) return;
    grelha = false; vibra(18); sfx('pop');
    escolhe(lin * 10 + col + 1, true);
  }
  function layoutGrelha() {
    const W = G.W, H = G.H;
    const top = Math.max(sa.t + 70, 70), bot = H - sa.b - 16;
    const c = Math.floor(Math.min((W - sa.l - sa.r - 24) / 10, (bot - top - 40) / 10));
    const w = c * 10;
    return { x: Math.round((W - w) / 2), y: top + 40, w: w, h: w, c: c, ty: top + 16 };
  }

  /* ---------- arrumar o comando no ecrã ---------- */
  function layout() {
    sa = seguro();
    const W = G.W, H = G.H, deitado = W > H * 1.15;
    const L = sa.l + 12, R = W - sa.r - 12, T = sa.t + 10, B = H - sa.b - 12;
    const out = [];
    // barra do número (à esquerda, para não ficar debaixo do 🏠 e do 🔊)
    const nh = clamp(Math.min(W, H) * 0.12, 46, 64);
    const nw = Math.min(R - L - 140, nh * 4.6);
    const ny = T;
    out.push({ nome: 'menos', x: L + nh / 2, y: ny + nh / 2, r: nh / 2, ic: '◀', cor: '#ffd166' });
    out.push({ nome: 'numero', x: L + nh + 8, y: ny, w: nw - 2 * nh - 16, h: nh, cor: '#1d3557' });
    out.push({ nome: 'mais', x: L + nw - nh / 2, y: ny + nh / 2, r: nh / 2, ic: '▶', cor: '#ffd166' });
    const topo = ny + nh + 12;
    let dpad, acoes, ac;
    if (deitado) {
      const dr = clamp(Math.min((B - topo) / 6.4, W * 0.075), 26, 62);
      dpad = { cx: L + dr * 3.1, cy: (topo + B) / 2, r: dr };
      ac = clamp(Math.min((B - topo) * 0.14, W * 0.055), 26, 46);
      acoes = { x: R - ac * 4.6, y: topo + Math.max(0, (B - topo - ac * 6.9) / 2), c: ac };
      const ex = dpad.cx + dr * 3.2, ew = acoes.x - ex - ac * 0.4;
      ecra = { x: ex, y: topo, w: ew, h: B - topo };
    } else {
      const baixo = clamp((B - topo) * 0.46, 220, 420);
      ecra = { x: L, y: topo, w: R - L, h: B - topo - baixo - 8 };
      const zy = ecra.y + ecra.h + 12;
      const dr = clamp(Math.min((W - L - sa.r) * 0.085, (B - zy) * 0.2), 28, 60);
      dpad = { cx: L + dr * 3.1, cy: zy + (B - zy) / 2, r: dr };
      ac = clamp(Math.min((W - L - sa.r) * 0.075, (B - zy) * 0.15), 24, 46);
      acoes = { x: R - ac * 4.6, y: zy + Math.max(0, (B - zy - ac * 6.9) / 2), c: ac };
    }
    const d = dpad.r * 2.05;
    out.push({ nome: 'up', x: dpad.cx, y: dpad.cy - d, r: dpad.r, ic: '⬆', cor: '#3a86ff' });
    out.push({ nome: 'down', x: dpad.cx, y: dpad.cy + d, r: dpad.r, ic: '⬇', cor: '#3a86ff' });
    out.push({ nome: 'left', x: dpad.cx - d, y: dpad.cy, r: dpad.r, ic: '⬅', cor: '#3a86ff' });
    out.push({ nome: 'right', x: dpad.cx + d, y: dpad.cy, r: dpad.r, ic: '➡', cor: '#3a86ff' });
    const lista = [['luzes', '💡', '#ffd60a'], ['falar', '📢', '#06d6a0'], ['pinca', '🦾', '#8ecae6'], ['dancar', '💃', '#ff70a6'], ['turbo', '🚀', '#fb8500'], ['parar', '🛑', '#e63946']];
    lista.forEach(function (l, i) {
      const col = i % 2, lin = Math.floor(i / 2);
      out.push({ nome: l[0], x: acoes.x + ac * (1.1 + col * 2.4), y: acoes.y + ac * (1.1 + lin * 2.35), r: ac, ic: l[1], cor: l[2] });
    });
    botoes = out;
    return { dpad: dpad, deitado: deitado };
  }

  /* ---------- mexer ---------- */
  S.update = function (dt) {
    tempo += dt;
    if (grelha) { grelhaT += dt; return; }
    const I = G.input;
    const k = function (n) { return held[n] || (I && I.isHeld && I.isHeld(n)); };
    if (I && I.justPressed) {
      ['fire', 'horn', 'chama', 'campo'].forEach(function (n, i) { if (I.justPressed(n)) carrega(['falar', 'luzes', 'pinca', 'dancar'][i]); });
    }
    const vmax = robo.turbo ? 0.42 : 0.2;
    let alvoV = 0, alvoVa = 0;
    if (k('up')) alvoV += vmax;
    if (k('down')) alvoV -= vmax * 0.7;
    if (k('left')) alvoVa -= robo.turbo ? 3.6 : 2.4;
    if (k('right')) alvoVa += robo.turbo ? 3.6 : 2.4;
    robo.v += (alvoV - robo.v) * Math.min(1, dt * 7);
    robo.va += (alvoVa - robo.va) * Math.min(1, dt * 9);
    if (robo.danca > 0) { robo.danca -= dt; robo.va = Math.sin(tempo * 9) * 5; if (Math.random() < dt * 5) notas.push({ x: robo.x, y: robo.y, t: 0, s: Math.random() < 0.5 ? '♪' : '♫', dx: (Math.random() - 0.5) * 0.1 }); }
    robo.a += robo.va * dt;
    const asp = ecra.w / Math.max(1, ecra.h);
    robo.x += Math.cos(robo.a) * robo.v * dt / Math.max(1, asp);
    robo.y += Math.sin(robo.a) * robo.v * dt;
    // bate de leve nas paredes da sala (não se magoa, faz "boing")
    const mx = 0.07, my = 0.09;
    if (robo.x < mx || robo.x > 1 - mx || robo.y < my || robo.y > 1 - my) {
      if (Math.abs(robo.v) > 0.05) { sfx('boing'); vibra(40); }
      robo.x = clamp(robo.x, mx, 1 - mx); robo.y = clamp(robo.y, my, 1 - my); robo.v = 0;
    }
    robo.roda += (Math.abs(robo.v) * 30 + Math.abs(robo.va) * 2) * dt;
    robo.pinca += (robo.pincaAlvo - robo.pinca) * Math.min(1, dt * 8);
    robo.fala = Math.max(0, robo.fala - dt);
    robo.parado = Math.max(0, robo.parado - dt * 1.5);
    if (Math.abs(robo.v) > 0.03 && Math.random() < dt * 14) rastos.push({ x: robo.x, y: robo.y, a: robo.a, t: 0 });
    rastos.forEach(function (r) { r.t += dt; }); rastos = rastos.filter(function (r) { return r.t < 2.5; });
    notas.forEach(function (n) { n.t += dt; n.y -= dt * 0.12; n.x += n.dx * dt; }); notas = notas.filter(function (n) { return n.t < 1.6; });
    sinal = Math.max(0, sinal - dt * 2.5);
    if (G.audio && G.audio.engineSet) G.audio.engineSet(Math.min(0.5, Math.abs(robo.v) * 1.6 + Math.abs(robo.va) * 0.04));
  };

  /* ---------- desenhar ---------- */
  S.draw = function (c, t) {
    const W = G.W, H = G.H;
    const lay = layout();
    // corpo do comando: plástico amarelo com parafusos
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ffcf3f'); g.addColorStop(1, '#f49d1a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((i * 173) % W, (i * 311) % H, 40 + (i % 3) * 30, 0, TAU); c.fill(); }
    [[16, 16], [W - 16, H - 16], [16, H - 16]].forEach(function (p) { parafuso(c, p[0] + (p[0] < W / 2 ? sa.l : -sa.r), p[1] + (p[1] < H / 2 ? sa.t : -sa.b)); });
    desenhaEcra(c, t);
    // fundo do d-pad (a cruz)
    const dp = lay.dpad, dd = dp.r * 2.05;
    c.fillStyle = 'rgba(29,53,87,0.25)';
    rr(c, dp.cx - dp.r * 1.15, dp.cy - dd - dp.r * 1.15, dp.r * 2.3, dd * 2 + dp.r * 2.3, dp.r); c.fill();
    rr(c, dp.cx - dd - dp.r * 1.15, dp.cy - dp.r * 1.15, dd * 2 + dp.r * 2.3, dp.r * 2.3, dp.r); c.fill();
    circ(c, dp.cx, dp.cy, dp.r * 0.55, '#1d3557');
    botoes.forEach(function (b) { desenhaBotao(c, b, t); });
    if (grelha) desenhaGrelha(c);
  };

  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function parafuso(c, x, y) {
    circ(c, x, y, 7, '#c9c9c9'); c.strokeStyle = '#777'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.stroke();
  }

  function desenhaBotao(c, b, t) {
    const prem = held[b.nome] || (b.nome === 'luzes' && robo.luzes) || (b.nome === 'turbo' && robo.turbo) || (b.nome === 'pinca' && robo.pincaAlvo);
    const fundo = prem ? 2 : 6;
    if (b.nome === 'numero') {
      c.fillStyle = '#0b1a2e'; rr(c, b.x, b.y + 5, b.w, b.h, 14); c.fill();
      c.fillStyle = b.cor; rr(c, b.x, b.y, b.w, b.h, 14); c.fill();
      c.fillStyle = '#7CFC00'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = Math.min(b.h * 0.42, b.w * 0.16);
      c.font = 'bold ' + Math.round(f * 0.62) + 'px sans-serif';
      c.fillText('ROBÔ Nº', b.x + b.w / 2, b.y + b.h * 0.27);
      c.font = 'bold ' + Math.round(f * 1.2) + 'px sans-serif';
      c.fillText(String(numero), b.x + b.w / 2, b.y + b.h * 0.66);
      return;
    }
    c.save();
    circ(c, b.x, b.y + fundo, b.r, 'rgba(0,0,0,0.3)');
    circ(c, b.x, b.y + (prem ? 3 : 0), b.r, b.cor);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3;
    c.beginPath(); c.arc(b.x, b.y + (prem ? 3 : 0), b.r - 2, 0, TAU); c.stroke();
    if (prem && b.nome !== 'up' && b.nome !== 'down' && b.nome !== 'left' && b.nome !== 'right' && b.nome !== 'menos' && b.nome !== 'mais') {
      c.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 8)) + ')'; c.lineWidth = 4;
      c.beginPath(); c.arc(b.x, b.y + 3, b.r + 5, 0, TAU); c.stroke();
    }
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = Math.round(b.r * 0.95) + 'px sans-serif';
    c.fillText(b.ic, b.x, b.y + (prem ? 3 : 0) + b.r * 0.05);
    c.restore();
  }

  function desenhaEcra(c, t) {
    const e = ecra;
    if (e.w < 40 || e.h < 40) return;
    c.save();
    c.fillStyle = '#1d3557'; rr(c, e.x - 6, e.y - 6, e.w + 12, e.h + 12, 18); c.fill();
    rr(c, e.x, e.y, e.w, e.h, 12); c.clip();
    // a sala: chão de tábuas com tapete
    c.fillStyle = '#d4a373'; c.fillRect(e.x, e.y, e.w, e.h);
    c.strokeStyle = 'rgba(120,70,30,0.25)'; c.lineWidth = 2;
    for (let y = e.y; y < e.y + e.h; y += 28) { c.beginPath(); c.moveTo(e.x, y); c.lineTo(e.x + e.w, y); c.stroke(); }
    c.fillStyle = 'rgba(58,134,255,0.25)'; rr(c, e.x + e.w * 0.25, e.y + e.h * 0.3, e.w * 0.5, e.h * 0.45, 20); c.fill();
    // brinquedos da sala (blocos e uma bola)
    [[0.15, 0.2, '#e63946'], [0.82, 0.25, '#2a9d8f'], [0.18, 0.8, '#ffb703'], [0.85, 0.78, '#8338ec']].forEach(function (b) {
      c.fillStyle = b[2]; rr(c, e.x + e.w * b[0] - 12, e.y + e.h * b[1] - 12, 24, 24, 4); c.fill();
      circ(c, e.x + e.w * b[0] - 5, e.y + e.h * b[1] - 5, 3.5, 'rgba(255,255,255,0.5)');
      circ(c, e.x + e.w * b[0] + 5, e.y + e.h * b[1] - 5, 3.5, 'rgba(255,255,255,0.5)');
    });
    // marcas das rodas
    rastos.forEach(function (r) {
      c.save(); c.translate(e.x + r.x * e.w, e.y + r.y * e.h); c.rotate(r.a);
      c.fillStyle = 'rgba(60,40,20,' + (0.25 * (1 - r.t / 2.5)) + ')';
      c.fillRect(-4, -15, 8, 4); c.fillRect(-4, 11, 8, 4);
      c.restore();
    });
    const tam = clamp(Math.min(e.w, e.h) * 0.17, 28, 70);
    const rx = e.x + robo.x * e.w, ry = e.y + robo.y * e.h;
    if (robo.luzes) {
      c.save(); c.translate(rx, ry); c.rotate(robo.a);
      const lg = c.createRadialGradient(tam, 0, 4, tam, 0, tam * 4);
      lg.addColorStop(0, 'rgba(255,250,180,0.75)'); lg.addColorStop(1, 'rgba(255,250,180,0)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(tam * 0.7, -tam * 0.4); c.lineTo(tam * 4.5, -tam * 1.8); c.lineTo(tam * 4.5, tam * 1.8); c.lineTo(tam * 0.7, tam * 0.4); c.fill();
      c.restore();
    }
    desenhaRobo(c, rx, ry, robo.a, tam, t);
    notas.forEach(function (n) {
      c.fillStyle = 'rgba(255,112,166,' + (1 - n.t / 1.6) + ')'; c.font = 'bold ' + Math.round(tam * 0.7) + 'px sans-serif';
      c.textAlign = 'center'; c.fillText(n.s, e.x + n.x * e.w, e.y + n.y * e.h - tam);
    });
    if (robo.fala > 0) {
      const txt = ultimo.length > 34 ? ultimo.slice(0, 32) + '…' : ultimo;
      c.font = 'bold ' + Math.round(clamp(e.w * 0.04, 13, 20)) + 'px sans-serif';
      const tw = c.measureText(txt).width + 22, bx = clamp(rx - tw / 2, e.x + 6, e.x + e.w - tw - 6), by = Math.max(e.y + 8, ry - tam * 2.2);
      c.fillStyle = '#fff'; rr(c, bx, by, tw, 30, 12); c.fill();
      c.fillStyle = '#1d3557'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, bx + 11, by + 15);
    }
    // estado em cima do ecrã: sinal e bateria (de brincar)
    c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, e.x + 8, e.y + 8, 132, 26, 8); c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = sinal > 0.05 && i === 3 ? '#ffd60a' : '#7CFC00'; c.fillRect(e.x + 16 + i * 7, e.y + 26 - i * 4, 5, 4 + i * 4); }
    c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(robo.turbo ? 'TURBO!' : 'LIGADO', e.x + 50, e.y + 21);
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(e.x + 108, e.y + 14, 22, 13); c.fillStyle = '#fff'; c.fillRect(e.x + 130, e.y + 18, 3, 5);
    c.fillStyle = '#7CFC00'; c.fillRect(e.x + 110, e.y + 16, 18, 9);
    if (robo.parado > 0) {
      c.fillStyle = 'rgba(230,57,70,' + robo.parado * 0.5 + ')'; c.fillRect(e.x, e.y, e.w, e.h);
      c.fillStyle = 'rgba(255,255,255,' + robo.parado + ')'; c.font = 'bold ' + Math.round(Math.min(e.w, e.h) * 0.16) + 'px sans-serif';
      c.textAlign = 'center'; c.fillText('PARADO!', e.x + e.w / 2, e.y + e.h / 2);
    }
    c.restore();
  }

  function desenhaRobo(c, x, y, a, s, t) {
    const A = aspeto(numero);
    c.save(); c.translate(x, y);
    if (robo.danca > 0) c.scale(1 + Math.sin(t * 14) * 0.06, 1 - Math.sin(t * 14) * 0.06);
    c.rotate(a + Math.PI / 2);   // o robô olha "para cima" no desenho; a = direção em que anda
    // sombra
    c.fillStyle = 'rgba(0,0,0,0.25)'; rr(c, -s * 0.62, -s * 0.66, s * 1.32, s * 1.44, s * 0.3); c.fill();
    // rodas ou lagartas
    c.fillStyle = '#2b2d42';
    if (A.rodas === 0) {
      [[-1, -0.4], [1, -0.4], [-1, 0.45], [1, 0.45]].forEach(function (w) { rr(c, w[0] * s * 0.62 - s * 0.13, w[1] * s - s * 0.2, s * 0.26, s * 0.4, s * 0.08); c.fill(); });
    } else {
      [-1, 1].forEach(function (sd) {
        rr(c, sd * s * 0.62 - s * 0.14, -s * 0.62, s * 0.28, s * 1.28, s * 0.1); c.fill();
        c.strokeStyle = '#8d99ae'; c.lineWidth = 2;
        for (let k = 0; k < 6; k++) { const yy = -s * 0.55 + ((k * s * 0.22 + robo.roda * 6) % (s * 1.2)); c.beginPath(); c.moveTo(sd * s * 0.62 - s * 0.12, yy); c.lineTo(sd * s * 0.62 + s * 0.12, yy); c.stroke(); }
      });
    }
    // pinça à frente (dois dedos que abrem e fecham)
    c.strokeStyle = '#6c757d'; c.lineWidth = Math.max(3, s * 0.1); c.lineCap = 'round';
    const ab = 0.15 + robo.pinca * 0.55;
    [-1, 1].forEach(function (sd) {
      c.beginPath(); c.moveTo(sd * s * 0.15, -s * 0.55); c.lineTo(sd * s * (0.15 + Math.sin(ab) * 0.35), -s * 0.55 - Math.cos(ab) * s * 0.4); c.stroke();
    });
    // corpo de metal com peças de plástico
    const cg = c.createLinearGradient(-s * 0.5, 0, s * 0.5, 0);
    cg.addColorStop(0, A.cor); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(1, A.cor);
    c.fillStyle = cg; rr(c, -s * 0.5, -s * 0.55, s, s * 1.15, s * 0.18); c.fill();
    c.strokeStyle = '#495057'; c.lineWidth = 2; c.stroke();
    c.fillStyle = A.plast; rr(c, -s * 0.3, s * 0.15, s * 0.6, s * 0.3, s * 0.08); c.fill();
    [[-0.35, -0.42], [0.35, -0.42], [-0.35, 0.48], [0.35, 0.48]].forEach(function (p) { circ(c, p[0] * s, p[1] * s, s * 0.05, '#495057'); });
    // cabeça
    c.fillStyle = A.plast;
    if (A.cabeca === 0) { rr(c, -s * 0.3, -s * 0.42, s * 0.6, s * 0.45, s * 0.08); c.fill(); }
    else if (A.cabeca === 1) { c.beginPath(); c.arc(0, -s * 0.2, s * 0.28, 0, TAU); c.fill(); }
    else { c.beginPath(); c.ellipse(0, -s * 0.2, s * 0.34, s * 0.24, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-s * 0.08, -s * 0.28, s * 0.12, s * 0.07, 0, 0, TAU); c.fill(); }
    // olhos (brilham com as luzes)
    const brilho = robo.luzes ? 1 : 0.65 + 0.35 * Math.sin(t * 3);
    c.globalAlpha = brilho;
    circ(c, -s * 0.12, -s * 0.3, s * 0.08, A.olhos); circ(c, s * 0.12, -s * 0.3, s * 0.08, A.olhos);
    c.globalAlpha = 1;
    // antena
    c.strokeStyle = '#495057'; c.lineWidth = 2;
    const pis = robo.fala > 0 && Math.sin(t * 20) > 0 ? '#ffd60a' : '#e63946';
    if (A.antena === 1) {
      [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * s * 0.12, -s * 0.1); c.lineTo(sd * s * 0.22, s * 0.05); c.stroke(); circ(c, sd * s * 0.22, s * 0.05, s * 0.06, pis); });
    } else {
      c.beginPath(); c.moveTo(0, -s * 0.1); c.lineTo(0, s * 0.05); c.stroke();
      if (A.antena === 0) circ(c, 0, s * 0.05, s * 0.07, pis);
      else { c.fillStyle = pis; c.font = Math.round(s * 0.25) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 0, s * 0.06); }
    }
    // número pintado no corpo
    c.fillStyle = '#1d3557'; c.font = 'bold ' + Math.round(s * (numero > 9 ? 0.22 : 0.28)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(numero), 0, s * 0.3);
    // turbo: chamas atrás
    if (robo.turbo && robo.v > 0.05) {
      [-1, 1].forEach(function (sd) {
        c.fillStyle = Math.sin(t * 30 + sd) > 0 ? '#ffb703' : '#fb8500';
        c.beginPath(); c.moveTo(sd * s * 0.25 - s * 0.1, s * 0.6); c.lineTo(sd * s * 0.25, s * (0.95 + Math.random() * 0.3)); c.lineTo(sd * s * 0.25 + s * 0.1, s * 0.6); c.fill();
      });
    }
    c.restore();
  }

  function desenhaGrelha(c) {
    const W = G.W, H = G.H, g = layoutGrelha();
    c.fillStyle = 'rgba(13,27,42,0.88)'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(clamp(g.c * 0.5, 16, 28)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Escolhe o robô: 1 a 100', W / 2, g.ty);
    for (let i = 0; i < 100; i++) {
      const col = i % 10, lin = Math.floor(i / 10), n = i + 1;
      const x = g.x + col * g.c, y = g.y + lin * g.c;
      c.fillStyle = n === numero ? '#7CFC00' : CORES[Math.floor(semente(n, 1) * CORES.length)];
      if (n === 1 && numero !== 1) c.fillStyle = '#9aa5b1';
      rr(c, x + 2, y + 2, g.c - 4, g.c - 4, Math.max(4, g.c * 0.2)); c.fill();
      c.fillStyle = n === numero ? '#0d1b2a' : '#fff';
      c.font = 'bold ' + Math.round(g.c * 0.4) + 'px sans-serif';
      c.fillText(String(n), x + g.c / 2, y + g.c / 2 + 1);
    }
  }

  // para testar à mão: G.scenes.comando.api
  S.api = {
    estado: function () { return { numero: numero, grelha: grelha, x: robo.x, y: robo.y, a: robo.a, luzes: robo.luzes, turbo: robo.turbo, pinca: robo.pincaAlvo, danca: robo.danca, botoes: botoes.map(function (b) { return b.nome; }) }; },
    carrega: carrega, escolhe: escolhe,
    segura: function (n, v) { held[n] = v !== false; },
    toca: function (x, y) { toqueDown(99, { x: x, y: y }); toqueUp(99); },
    botao: function (n) { return botoes.filter(function (b) { return b.nome === n; })[0]; }
  };
  G.scenes.comando = S;
})();
