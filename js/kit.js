/* Caixa de ferramentas dos jogos novos (2026-12-24): botões e joysticks desenhados no canvas
   para vários dedos ao mesmo tempo, teclado, comando de consola a sério (Gamepad), zona segura
   do iPhone, partículas e letras. Cada jogo faz o seu: const K = G.kit('nome-da-cena', {...}). */
(function () {
  window.G = window.G || {};
  const TAU = Math.PI * 2;
  const CONF = ['#ff006e', '#ffbe0b', '#3a86ff', '#06d6a0', '#8338ec', '#fb5607', '#ffffff'];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function esc(l) { return l[Math.floor(Math.random() * l.length)]; }
  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function caixa(c, x, y, w, h, r, cor, borda, lw) {
    rr(c, x, y, w, h, r); c.fillStyle = cor; c.fill();
    if (borda) { c.strokeStyle = borda; c.lineWidth = lw || 2; c.stroke(); }
  }
  function circ(c, x, y, r, cor, borda, lw) {
    c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fillStyle = cor; c.fill();
    if (borda) { c.strokeStyle = borda; c.lineWidth = lw || 2; c.stroke(); }
  }
  function poli(c, pts, cor, borda, lw) {
    c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.closePath(); c.fillStyle = cor; c.fill();
    if (borda) { c.strokeStyle = borda; c.lineWidth = lw || 2; c.stroke(); }
  }
  // letras com contorno; encolhe para caber em max
  function letra(c, txt, x, y, tam, cor, max, al) {
    c.font = 'bold ' + tam + 'px "Trebuchet MS", sans-serif';
    c.textAlign = al || 'center'; c.textBaseline = 'middle';
    if (max) { const w = c.measureText(txt).width; if (w > max) c.font = 'bold ' + Math.floor(tam * max / w) + 'px "Trebuchet MS", sans-serif'; }
    c.lineJoin = 'round'; c.lineWidth = Math.max(3, tam * 0.2); c.strokeStyle = 'rgba(20,20,45,.75)';
    c.strokeText(txt, x, y); c.fillStyle = cor || '#fff'; c.fillText(txt, x, y);
  }
  function emoji(c, txt, x, y, tam) {
    c.font = tam + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(txt, x, y);
  }
  // clareia (k>1) ou escurece (k<1) uma cor #rrggbb
  function tom(cor, k) {
    const n = parseInt(cor.slice(1), 16);
    const f = function (v) { return Math.round(clamp(k > 1 ? v + (255 - v) * (k - 1) : v * k, 0, 255)); };
    return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
  }

  let sonda = null;
  function seguro() {
    if (!sonda) {
      sonda = document.createElement('div');
      sonda.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(sonda);
    }
    const s = getComputedStyle(sonda);
    return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
  }

  // teclas: { idDoBotao: nome no G.input }; pad: { idDoBotao: nº do botão no comando de consola }
  G.kit = function (cena, teclas, pad) {
    const K = { clamp: clamp, rnd: rnd, lerp: lerp, esc: esc, rr: rr, caixa: caixa, circ: circ, poli: poli, letra: letra,
      emoji: emoji, tom: tom, TAU: TAU, CONF: CONF, parts: [], taps: [], temPad: false };
    let botoes = [], toques = {}, just = {}, raw = {}, padAntes = {}, padJust = {}, padHeld = {}, padEixo = [0, 0, 0, 0], sa = null, saT = 0;
    let falaT = -9;
    teclas = teclas || {}; pad = pad || {};
    function activa() { return document.body.classList.contains('scene-' + cena); }

    const cv = document.getElementById('game');
    cv.addEventListener('pointerdown', function (e) {
      if (!activa()) return;
      const x = e.clientX, y = e.clientY;
      let b = null;
      for (let i = botoes.length - 1; i >= 0 && !b; i--) {
        const q = botoes[i];
        if (q.w ? (x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h) : Math.hypot(x - q.x, y - q.y) < q.r * 1.18) b = q;
      }
      toques[e.pointerId] = { x: x, y: y, b: b };
      if (b) { just[b.id] = true; if (navigator.vibrate && !b.stick) { try { navigator.vibrate(12); } catch (err) { /* sem vibrar */ } } }
      else K.taps.push({ x: x, y: y });
    });
    window.addEventListener('pointermove', function (e) { const t = toques[e.pointerId]; if (t) { t.x = e.clientX; t.y = e.clientY; } });
    function larga(e) { delete toques[e.pointerId]; }
    window.addEventListener('pointerup', larga);
    window.addEventListener('pointercancel', larga);
    window.addEventListener('blur', function () { toques = {}; });
    window.addEventListener('keydown', function (e) { if (activa() && !e.repeat) raw[e.key.toLowerCase()] = true; });

    K.reset = function () { botoes = []; toques = {}; just = {}; raw = {}; K.parts = []; K.taps = []; falaT = -9; };
    K.segura = function (id) {
      for (const k in toques) if (toques[k].b && toques[k].b.id === id) return true;
      return !!(teclas[id] && G.input.isHeld(teclas[id])) || !!padHeld[id];
    };
    K.tocou = function (id) { return !!just[id] || !!(teclas[id] && G.input.justPressed(teclas[id])) || !!padJust[id]; };
    K.tecla = function (t) { return !!raw[t]; };
    K.dedo = function (id) { for (const k in toques) if (toques[k].b && toques[k].b.id === id) return toques[k]; return null; };
    // joystick (-1..1; y positivo = para baixo): dedo, setas do teclado ou comando de consola
    K.eixo = function (id) {
      const t = K.dedo(id); let x = 0, y = 0;
      if (t) { x = (t.x - t.b.x) / (t.b.r * 0.75); y = (t.y - t.b.y) / (t.b.r * 0.75); }
      const I = G.input;
      if (I.isHeld('left')) x -= 1; if (I.isHeld('right')) x += 1;
      if (I.isHeld('up')) y -= 1; if (I.isHeld('down')) y += 1;
      if (Math.abs(padEixo[0]) > 0.15) x += padEixo[0]; if (Math.abs(padEixo[1]) > 0.15) y += padEixo[1];
      return { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
    };
    K.padEixo = function (i) { return Math.abs(padEixo[i]) > 0.15 ? padEixo[i] : 0; };
    // chamar no princípio do update: lê o comando de consola, se houver um ligado
    K.comeca = function (dt) {
      K.agora = (K.agora || 0) + dt;
      padJust = {}; padHeld = {}; padEixo = [0, 0, 0, 0]; K.temPad = false;
      let gp = null;
      try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of l) if (g && g.connected) { gp = g; break; } } catch (e) { /* sem comando */ }
      if (gp) {
        K.temPad = true;
        for (let i = 0; i < 4; i++) padEixo[i] = gp.axes[i] || 0;
        const b = function (n) { return !!(gp.buttons[n] && gp.buttons[n].pressed); };
        if (b(14)) padEixo[0] = -1; if (b(15)) padEixo[0] = 1; if (b(12)) padEixo[1] = -1; if (b(13)) padEixo[1] = 1;
        for (const id in pad) { const p = b(pad[id]); padHeld[id] = p; padJust[id] = p && !padAntes[id]; padAntes[id] = p; }
      }
      for (let i = K.parts.length - 1; i >= 0; i--) {
        const p = K.parts[i]; p.t += dt;
        if (p.t >= p.d) { K.parts.splice(i, 1); continue; }
        p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.va || 0) * dt;
      }
    };
    // chamar no fim do update
    K.acaba = function () { just = {}; raw = {}; K.taps = []; };
    // chamar no princípio do draw: os botões desenhados neste frame são os que contam
    K.desenha = function () { botoes = []; if (!sa || ++saT % 60 === 0) sa = seguro(); K.sa = sa; return sa; };
    K.zona = function (id, x, y, w, h) { botoes.push({ id: id, x: x, y: y, w: w, h: h }); };
    // os botões não levam textura no modo realista
    function liso(fn) { return function () { const R = G.real; if (R) R.liso2 = 1; fn.apply(null, arguments); if (R) R.liso2 = 0; }; }
    K.botao = liso(function (c, id, x, y, r, txt, o) {
      o = o || {};
      botoes.push({ id: id, x: x, y: y, r: r });
      const p = K.segura(id);
      c.save(); c.globalAlpha = o.apagado ? 0.45 : 1;
      if (o.brilha) circ(c, x, y, r * (1.16 + 0.1 * Math.sin((K.agora || 0) * 9)), 'rgba(255,240,120,.75)');
      circ(c, x, y + (p ? 1 : 4), r, 'rgba(0,0,0,.28)');
      circ(c, x, y, r * (p ? 0.94 : 1), o.cor || 'rgba(255,255,255,.82)', o.borda || 'rgba(255,255,255,.95)', 3);
      emoji(c, txt, x, y + 1, r * (o.tam || 1));
      if (o.nome) letra(c, o.nome, x, y + r * 0.95, Math.max(10, r * 0.38), '#fff', r * 2.4);
      c.restore();
    });
    K.stick = liso(function (c, id, x, y, r, cor) {
      botoes.push({ id: id, x: x, y: y, r: r, stick: true });
      const e = K.eixo(id);
      circ(c, x, y, r, 'rgba(15,20,35,.55)', 'rgba(255,255,255,.75)', 3);
      ['▲', '▶', '▼', '◀'].forEach(function (s, i) {
        c.fillStyle = 'rgba(255,255,255,.6)'; c.font = 'bold ' + r * 0.26 + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(s, x + [0, 1, 0, -1][i] * r * 0.8, y + [-1, 0, 1, 0][i] * r * 0.8);
      });
      circ(c, x + e.x * r * 0.45, y + e.y * r * 0.45, r * 0.46, cor || '#ff595e', '#fff', 3);
      circ(c, x + e.x * r * 0.45 - r * 0.12, y + e.y * r * 0.45 - r * 0.14, r * 0.14, 'rgba(255,255,255,.5)');
    });
    K.part = function (x, y, o) {
      K.parts.push({ x: x, y: y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, t: 0, d: o.d || 0.8, r: o.r || 5, cor: o.cor, txt: o.txt, a: rnd(0, 6), va: o.va || 0, q: o.q });
      if (K.parts.length > 320) K.parts.shift();
    };
    K.explode = function (x, y, n, cores, f) {
      for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(0.3, 1) * (f || 260); K.part(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 420, d: rnd(0.5, 1.1), r: rnd(3, 8), cor: esc(cores || CONF), q: Math.random() < 0.5, va: rnd(-9, 9) }); }
    };
    K.chuva = function (n) { for (let i = 0; i < n; i++) K.part(rnd(0, G.W), rnd(-40, 0), { vx: rnd(-30, 30), vy: rnd(90, 220), d: rnd(2, 4), r: rnd(4, 8), cor: esc(CONF), q: true, va: rnd(-6, 6) }); };
    K.pinta = function (c) {
      for (const p of K.parts) {
        c.save(); c.globalAlpha = Math.min(1, (1 - p.t / p.d) * 2); c.translate(p.x, p.y);
        if (p.txt) emoji(c, p.txt, 0, 0, p.r); else if (p.q) { c.rotate(p.a); c.fillStyle = p.cor; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); } else if (G.real && G.real.real) { const z = p.r * 1.9 * (0.7 + p.t / p.d); c.drawImage(G.real.macio(p.cor), -z, -z, z * 2, z * 2); } else circ(c, 0, 0, p.r, p.cor);
        c.restore();
      }
      if (G.real && G.real.antesDoPainel) G.real.antesDoPainel(c);
    };
    K.sfx = function (n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); };
    // voz: sem forca, não fala se falou há pouco
    K.diz = function (txt, forca, tom2) {
      if (!forca && (K.agora || 0) - falaT < 3.5) return;
      falaT = K.agora || 0; if (G.audio && G.audio.fala) G.audio.fala(txt, false, tom2 || 1.1);
    };
    K.banner = function (txt, ms) { if (G.banner) G.banner(txt, ms || 2200); };
    K.le = function (chave, omissao) { try { const v = localStorage.getItem(chave); return v === null ? omissao : JSON.parse(v); } catch (e) { return omissao; } };
    K.guarda = function (chave, v) { try { localStorage.setItem(chave, JSON.stringify(v)); } catch (e) { /* sem guardar */ } };
    return K;
  };
})();
