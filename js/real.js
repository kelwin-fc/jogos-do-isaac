/* A LUZ DE VERDADE (pedido do Isaac por voz, 2026-12-24: "quero que os meus jogos sejam mais de verdade").
   Uma camada só, para todos os jogos: enquanto uma cena se desenha, cada forma opaca que ela pinta leva por cima
   uma passagem de luz (vem sempre de cima, da esquerda do ecrã) e sombra em baixo, e as bolas ficam redondas.
   Os contornos de desenho animado ficam mais finos à vista, o sol e as nuvens deixam de ser bonecos e o ecrã
   ganha uma sombra leve nos cantos. Nenhum jogo precisa de saber disto.
   Se o aparelho não aguentar, baixa sozinha de nível: 2 (tudo), 1 (só formas grandes), 0 (desligada). */
(function () {
  const TAU = Math.PI * 2, R = G.real = { nivel: 2, activa: false, raso: false, sombras: 0 };
  // raso = true enquanto se pinta um chão em perspetiva: o chão é plano, não leva volume
  const FORA = {};      // cenas que ficam como estavam
  let c, P, luzPlana, luzRedonda, dpr = 1, W = 0, H = 0, vinheta = null, nuvens = null, brilho = null;
  // o caminho actual, medido em pontos do ecrã a sério (com a posição que a tela tinha quando ele foi feito)
  let m = null, x0, y0, x1, y1, ops, redondo, pintado;

  function ponto(x, y) {
    if (!m) m = c.getTransform();
    const a = m.a * x + m.c * y + m.e, b = m.b * x + m.d * y + m.f;
    if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
  }
  function quadro(x, y, rx, ry) { ponto(x - rx, y - ry); ponto(x + rx, y - ry); ponto(x - rx, y + ry); ponto(x + rx, y + ry); }
  function limpa() { m = null; x0 = y0 = 1e9; x1 = y1 = -1e9; ops = 0; redondo = false; pintado = false; }

  function ilumina(forca) {
    const w = x1 - x0, h = y1 - y0, min = (R.nivel > 1 ? 9 : 26) * dpr;
    if (w < min || h < min || w > W * 0.62 || h > H * 1.1 || w > h * 6 || x1 < 0 || y1 < 0 || x0 > W || y0 > H) return;
    const alfa = c.globalAlpha, estilo = c.fillStyle, grande = Math.max(w / W, h / H), bola = redondo && ops === 1 && grande < 0.3; R.sombras++;
    if (grande > 0.25) forca *= Math.max(0.3, 0.25 / grande);   // montes, painéis e paredes: só um toque de luz
    const t = c.getTransform(); P.setTransform.call(c, w, 0, 0, h, x0, y0);
    c.globalAlpha = alfa * forca; c.fillStyle = bola ? luzRedonda : luzPlana; P.fill.call(c);
    P.setTransform.call(c, t); c.globalAlpha = alfa; c.fillStyle = estilo;
  }
  function opaca() { const f = c.fillStyle; return typeof f === 'string' && f.charCodeAt(0) === 35 && c.globalCompositeOperation === 'source-over' && !c.shadowBlur; }

  R.prepara = function (ctx) {
    c = ctx; P = CanvasRenderingContext2D.prototype; limpa();
    luzPlana = c.createLinearGradient(0.2, 0, 0.45, 1); luzPlana.addColorStop(0, 'rgba(255,255,255,.34)'); luzPlana.addColorStop(0.42, 'rgba(255,255,255,0)'); luzPlana.addColorStop(0.55, 'rgba(0,0,20,0)'); luzPlana.addColorStop(1, 'rgba(0,0,20,.36)');
    luzRedonda = c.createRadialGradient(0.34, 0.27, 0.02, 0.47, 0.45, 0.6); luzRedonda.addColorStop(0, 'rgba(255,255,255,.55)'); luzRedonda.addColorStop(0.3, 'rgba(255,255,255,.12)'); luzRedonda.addColorStop(0.55, 'rgba(0,0,20,.03)'); luzRedonda.addColorStop(1, 'rgba(0,0,20,.46)');
    const troca = function (nome, f) { c[nome] = f; };
    troca('beginPath', function () { if (R.activa) limpa(); P.beginPath.call(c); });
    ['moveTo', 'lineTo'].forEach(function (n) { const o = P[n]; troca(n, function (x, y) { if (R.activa) { ponto(x, y); ops++; } o.call(c, x, y); }); });
    troca('arc', function (x, y, r, a, b, s) { if (R.activa) { quadro(x, y, r, r); ops++; redondo = Math.abs(b - a) > 6.2; } P.arc.call(c, x, y, r, a, b, !!s); });
    troca('ellipse', function (x, y, rx, ry, q, a, b, s) { if (R.activa) { const co = Math.cos(q), si = Math.sin(q); quadro(x, y, Math.hypot(rx * co, ry * si), Math.hypot(rx * si, ry * co)); ops++; redondo = Math.abs(b - a) > 6.2; } P.ellipse.call(c, x, y, rx, ry, q, a, b, !!s); });
    troca('arcTo', function (a, b, d, e, r) { if (R.activa) { ponto(a, b); ponto(d, e); ops++; } P.arcTo.call(c, a, b, d, e, r); });
    troca('quadraticCurveTo', function (a, b, x, y) { if (R.activa) { ponto((a + x) / 2, (b + y) / 2); ponto(x, y); ops++; } P.quadraticCurveTo.call(c, a, b, x, y); });
    troca('bezierCurveTo', function (a, b, d, e, x, y) { if (R.activa) { ponto((a + d) / 2, (b + e) / 2); ponto(x, y); ops++; } P.bezierCurveTo.call(c, a, b, d, e, x, y); });
    troca('rect', function (x, y, w, h) { if (R.activa) { ponto(x, y); ponto(x + w, y + h); ops++; } P.rect.call(c, x, y, w, h); });
    if (P.roundRect) troca('roundRect', function (x, y, w, h, r) { if (R.activa) { ponto(x, y); ponto(x + w, y + h); ops++; } P.roundRect.call(c, x, y, w, h, r); });
    troca('fill', function (a, b) {
      if (a !== undefined) { if (b !== undefined) P.fill.call(c, a, b); else P.fill.call(c, a); return; }
      P.fill.call(c); if (!R.activa) return; pintado = true; if (ops && !R.raso && opaca()) ilumina(1);
    });
    troca('stroke', function (a) {
      if (a !== undefined) return P.stroke.call(c, a);
      if (R.activa && pintado && escuro(c.strokeStyle)) { const q = c.globalAlpha; c.globalAlpha = q * 0.5; P.stroke.call(c); c.globalAlpha = q; } else P.stroke.call(c);
    });
    troca('fillRect', function (x, y, w, h) {
      P.fillRect.call(c, x, y, w, h); if (!R.activa || w <= 0 || h <= 0 || !opaca()) return;
      const t = c.getTransform(), lw = Math.hypot(t.a, t.b) * w, lh = Math.hypot(t.c, t.d) * h; if (lw < 14 * dpr || lh < 14 * dpr || lw > W * 0.5 || lh > H * 0.9 || lw > lh * 5) return;
      const alfa = c.globalAlpha, estilo = c.fillStyle; R.sombras++; P.transform.call(c, w, 0, 0, h, x, y); c.globalAlpha = alfa * 0.6; c.fillStyle = luzPlana; P.fillRect.call(c, 0, 0, 1, 1); P.setTransform.call(c, t); c.globalAlpha = alfa; c.fillStyle = estilo;
    });
    const sol = G.gfx.sun, nuvem = G.gfx.cloud;
    G.gfx.sun = function (k, x, y, r, t) { if (R.activa && k === c) solReal(k, x, y, r); else sol(k, x, y, r, t); };
    G.gfx.cloud = function (k, x, y, s, a) { if (R.activa && k === c) nuvemReal(k, x, y, s, a); else nuvem(k, x, y, s, a); };
  };
  const tons = {};
  function escuro(s) { if (typeof s !== 'string' || s.charCodeAt(0) !== 35) return false; let v = tons[s]; if (v === undefined) { const n = parseInt(s.slice(1), 16); v = tons[s] = (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 75; } return v; }

  // o sol: um disco quente com o brilho à volta, sem cara
  function solReal(k, x, y, r) {
    if (!brilho) { brilho = document.createElement('canvas'); brilho.width = brilho.height = 256; const b = brilho.getContext('2d'), g = b.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fffef6'); g.addColorStop(0.2, '#fff8d8'); g.addColorStop(0.235, 'rgba(255,238,170,.72)'); g.addColorStop(0.45, 'rgba(255,220,130,.24)'); g.addColorStop(1, 'rgba(255,205,110,0)'); b.fillStyle = g; b.fillRect(0, 0, 256, 256); }
    k.drawImage(brilho, x - r * 4.6, y - r * 4.6, r * 9.2, r * 9.2);
  }
  // três nuvens feitas de muitos tufos macios, claras em cima e cinzentas em baixo
  function nuvemReal(k, x, y, s, a) {
    if (!nuvens) nuvens = [1, 2, 3].map(function (z) {
      const q = document.createElement('canvas'); q.width = 320; q.height = 170; const b = q.getContext('2d'); let n = z * 9301; const al = function () { n = (n * 9301 + 49297) % 233280; return n / 233280; };
      const tufo = function (px, py, r, cor, f) { const g = b.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(' + cor + ',' + f + ')'); g.addColorStop(0.55, 'rgba(' + cor + ',' + f * 0.55 + ')'); g.addColorStop(1, 'rgba(' + cor + ',0)'); b.fillStyle = g; b.fillRect(px - r, py - r, r * 2, r * 2); };
      for (let i = 0; i < 70; i++) { const u = al() * 2 - 1, alt = (1 - u * u) * 62, v = al(); tufo(160 + u * 112, 118 - v * alt, 20 + al() * 22, v < 0.25 ? '176,190,212' : v < 0.5 ? '222,230,242' : '255,255,255', 0.5); }
      for (let i = 0; i < 22; i++) { const u = al() * 1.5 - 0.75; tufo(152 + u * 100, 112 - (1 - u * u) * 58, 14 + al() * 14, '255,255,255', 0.55); } return q;
    });
    const o = k.globalAlpha, l = s * 4.4; k.globalAlpha = o * Math.min(1, (a == null ? 0.9 : a) * 1.05); k.drawImage(nuvens[Math.abs(Math.round(s * 7)) % 3], x - l / 2, y - l * 0.32, l, l * 0.53); k.globalAlpha = o;
  }

  // antes e depois de a cena se desenhar
  R.liga = function (nome) { dpr = c.canvas.width / Math.max(1, G.W); W = c.canvas.width; H = c.canvas.height; R.sombras = 0; R.raso = false; R.activa = R.nivel > 0 && !FORA[nome]; limpa(); };
  R.desliga = function () {
    if (!R.activa) return; R.activa = false;
    if (!vinheta || vinheta.width !== Math.ceil(W / 8) || vinheta.height !== Math.ceil(H / 8)) { vinheta = document.createElement('canvas'); const w = vinheta.width = Math.ceil(W / 8), h = vinheta.height = Math.ceil(H / 8), b = vinheta.getContext('2d'); b.scale(w, h); const g = b.createRadialGradient(0.5, 0.45, 0.42, 0.5, 0.5, 0.78); g.addColorStop(0, 'rgba(8,10,35,0)'); g.addColorStop(1, 'rgba(8,10,35,.3)'); b.fillStyle = g; b.fillRect(0, 0, 1, 1); }
    c.drawImage(vinheta, 0, 0, G.W, G.H);
  };
  // se as imagens começam a chegar devagar, faz menos contas de luz
  let lentos = 0, vistos = 0, espera = 0;
  R.mede = function (dt) {
    if (!R.nivel) return; if (espera > 0) { espera -= dt; return; } vistos++; if (dt > 0.027) lentos++;
    if (vistos >= 120) { if (lentos > 60) { R.nivel--; espera = 1.5; } vistos = lentos = 0; }
  };
  R.cena = function () { vistos = lentos = 0; espera = 2; };
})();
