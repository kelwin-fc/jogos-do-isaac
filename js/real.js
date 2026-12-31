/* A LUZ DE VERDADE (pedido do Isaac por voz, 2026-12-24: "quero que os meus jogos sejam mais de verdade").
   Uma camada só, para todos os jogos: enquanto uma cena se desenha, cada forma opaca que ela pinta leva por cima
   uma passagem de luz (vem sempre de cima, da esquerda do ecrã) e sombra em baixo, e as bolas ficam redondas.
   Os contornos de desenho animado ficam mais finos à vista, o sol e as nuvens deixam de ser bonecos e o ecrã
   ganha uma sombra leve nos cantos. Nenhum jogo precisa de saber disto.
   Se o aparelho não aguentar, baixa sozinha de nível: 2 (tudo), 1 (só formas grandes), 0 (desligada). */
(function () {
  const TAU = Math.PI * 2, R = G.real = { nivel: 2, activa: false, raso: false, sombras: 0 };
  // raso = true enquanto se pinta um chão em perspetiva: o chão é plano, não leva volume
  /* Quando a placa gráfica bloqueia ou reinicia, o browser apaga os desenhos guardados. Quem guarda telas
     mete-as aqui, G.cofre({}), e main.js esvazia tudo em 'contextrestored' para se voltarem a fazer. */
  const cofres = [function () { vinheta = nuvens = brilho = null; }]; G.cofre = function (o) { cofres.push(o); return o; };
  G.cofre.esvazia = function () { cofres.forEach(function (o) { if (typeof o === 'function') o(); else for (const k in o) delete o[k]; }); };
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
  let circs = [], cantos = false;      // cantos: caixa de cantos redondos, um cartão ou um botão
  function limpa() { circs.length = 0; cantos = false; m = null; x0 = y0 = 1e9; x1 = y1 = -1e9; ops = 0; redondo = false; pintado = false; }

  function ilumina(forca) {
    const w = x1 - x0, h = y1 - y0, min = (R.nivel > 1 ? 9 : 26) * dpr;
    if (w < min || h < min || w > W * 0.62 || h > H * 1.1 || w > h * 6 || x1 < 0 || y1 < 0 || x0 > W || y0 > H) return;
    const alfa = c.globalAlpha, estilo = c.fillStyle, grande = Math.max(w / W, h / H), bola = redondo && ops === 1 && grande < 0.3; R.sombras++;
    if (grande > 0.25) forca *= Math.max(0.3, 0.25 / grande);   // montes, painéis e paredes: só um toque de luz
    const t = c.getTransform(); P.setTransform.call(c, w, 0, 0, h, x0, y0);
    c.globalAlpha = alfa * forca; c.fillStyle = bola ? luzRedonda : luzPlana; P.fill.call(c);
    P.setTransform.call(c, t); c.globalAlpha = alfa; c.fillStyle = estilo;
  }
  // modo realista: cada superfície leva o seu material (js/realista.js escolhe pela cor e pelo tamanho).
  // As formas pequenas levam-no preso a si; os chãos e os montes, preso ao mundo (R.camX para quem desenha em medidas do ecrã)
  function veste(px, py, w, h, reto, pinta) {
    const min = R.minGrao * dpr; if (R.liso2 || w < min || h < min || R.nivel < 1 || R.graos > 220 || px + w < 0 || py + h < 0 || px > W || py > H) return;
    const grande = w > W * 0.45, tq = c.getTransform(), cartao = grande && (Math.abs(tq.e) < 1 || cantos) && px > W * 0.012 && px + w < W * 0.988, q = cartao ? null : R.material(c.fillStyle, w / dpr, h / dpr, grande, reto || cantos && !grande, (py + h / 2) / H, redondo && !reto && ops === 1); if (!q) return; R.graos++;
    const t = c.getTransform(), l = Math.hypot(t.a, t.b) || 1, u = dpr * q.u, alfa = c.globalAlpha, estilo = c.fillStyle, par = grande && !reto && Math.abs(t.e) < 1 && py < H * 0.62 ? 0.3 : 1, ox = grande ? t.e - (Math.abs(t.e) < 1 ? R.camX * dpr * par : 0) : px + w / 2, oy = grande ? t.f - (Math.abs(t.f) < 1 ? R.camY * dpr * par : 0) : py + h / 2;
    if (grande && Math.abs(t.b) < 0.01) P.setTransform.call(c, u, 0, 0, u, ox, oy); else P.setTransform.call(c, t.a / l * u, t.b / l * u, -t.b / l * u, t.a / l * u, ox, oy); c.globalAlpha = alfa * q.f; c.fillStyle = R.padrao(c, q.m); pinta(t); P.setTransform.call(c, t); c.globalAlpha = alfa; c.fillStyle = estilo;
    if (grande && reto && q.m === 'relva' && py > H * 0.25 && h > 26 * dpr && Math.abs(t.b) < 0.01) { R.franja(c, px, py, w, estilo, ox, dpr, alfa); if (ox) R.tufos(c, px, py, w, h, estilo, ox, dpr, alfa); }
    if (grande && q.m === 'agua' && !R.espelhou && R.aguaLisa && py > H * 0.24 && h > 24 * dpr && Math.abs(t.b) < 0.01) { R.espelhou = true; c.save(); if (!reto) P.clip.call(c); R.espelha(c, px, py, w, h, 0.42); c.restore(); }
  }
  function encheCaminho() { P.fill.call(c); }
  function grao() { veste(x0, y0, x1 - x0, y1 - y0, false, encheCaminho); }
  // uma sombra desenhada com uma elipse escura passa a ser macia
  function sombraMacia() {
    const f = c.fillStyle; if (!redondo || ops !== 1 || typeof f !== 'string' || f.slice(0, 13) !== 'rgba(0, 0, 0,' || y1 - y0 > (x1 - x0) * 0.62 || c.globalCompositeOperation !== 'source-over') return false; const a = parseFloat(f.slice(13)); if (!(a > 0.02 && a < 0.62)) return false;
    const t = c.getTransform(), q = c.globalAlpha, w = (x1 - x0) * 0.72, h = (y1 - y0) * 0.85, x = (x0 + x1) / 2, y = (y0 + y1) / 2; P.setTransform.call(c, 1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, q * a * 2.1); P.drawImage.call(c, R.macio('rgb(6,8,22)'), x - w, y - h, w * 2, h * 2); P.setTransform.call(c, t); c.globalAlpha = q; return true;
  }
  // três ou mais bolas brancas juntas, lá em cima, são uma nuvem
  function nuvemDeBolas() {
    const f = c.fillStyle, w = x1 - x0, h = y1 - y0; if (typeof f !== 'string' || w < 40 * dpr || w < h * 1.25 || (y0 + y1) / 2 > H * 0.74 || c.globalCompositeOperation !== 'source-over') return false; const a = f === '#ffffff' ? 1 : f.slice(0, 19) === 'rgba(255, 255, 255,' ? parseFloat(f.slice(19)) : 0; if (a < 0.4) return false;
    const t = c.getTransform(), X = (x0 + x1) / 2, Y = (y0 + y1) / 2 + h * 0.1, q = c.globalAlpha; P.setTransform.call(c, 1, 0, 0, 1, 0, 0); nuvemReal(c, X, Y, w / 2.7, q * a); P.setTransform.call(c, t); c.globalAlpha = q; return true;
  }
  // um disco amarelo muito claro, lá em cima, é o sol
  function solDeCor() { const f = c.fillStyle; if (typeof f !== 'string' || f.charCodeAt(0) !== 35) return false; const q = R.hsl(f); return q.l > 0.72 && q.s > 0.45 && q.h > 32 && q.h < 62; }
  function opaca() { const f = c.fillStyle; return typeof f === 'string' && f.charCodeAt(0) === 35 && c.globalCompositeOperation === 'source-over' && !c.shadowBlur; }

  // desenha noutra folha com a mesma luz
  R.em = function (folha, fn) {
    if (!folha.temLuz) { const g = c; c = folha; enfeita(); folha.temLuz = true; c = g; }
    const antes = c; c = folha; limpa(); try { fn(folha); } finally { c = antes; limpa(); }
  };
  R.prepara = function (ctx) {
    c = ctx; R.tela0 = c.canvas; P = CanvasRenderingContext2D.prototype; limpa(); enfeita();
    const sol = G.gfx.sun, nuvem = G.gfx.cloud;
    G.gfx.sun = function (k, x, y, r, t) { if (R.activa && k === c) solReal(k, x, y, r); else sol(k, x, y, r, t); };
    G.gfx.cloud = function (k, x, y, s, a) { if (R.activa && k === c) nuvemReal(k, x, y, s, a); else nuvem(k, x, y, s, a); };
  };
  function enfeita() {
    luzPlana = c.createLinearGradient(0.2, 0, 0.45, 1); luzPlana.addColorStop(0, 'rgba(255,255,255,.34)'); luzPlana.addColorStop(0.42, 'rgba(255,255,255,0)'); luzPlana.addColorStop(0.55, 'rgba(0,0,20,0)'); luzPlana.addColorStop(1, 'rgba(0,0,20,.36)');
    luzRedonda = c.createRadialGradient(0.34, 0.27, 0.02, 0.47, 0.45, 0.6); luzRedonda.addColorStop(0, 'rgba(255,255,255,.55)'); luzRedonda.addColorStop(0.3, 'rgba(255,255,255,.12)'); luzRedonda.addColorStop(0.55, 'rgba(0,0,20,.03)'); luzRedonda.addColorStop(1, 'rgba(0,0,20,.46)');
    const folha = c, troca = function (nome, f) { folha[nome] = f; };
    troca('beginPath', function () { if (R.activa) limpa(); P.beginPath.call(c); });
    ['moveTo', 'lineTo'].forEach(function (n) { const o = P[n]; troca(n, function (x, y) { if (R.activa) { ponto(x, y); ops++; } o.call(c, x, y); }); });
    troca('arc', function (x, y, r, a, b, s) { if (R.activa) { quadro(x, y, r, r); ops++; redondo = Math.abs(b - a) > 6.2; if (R.real && redondo) { const t = c.getTransform(), l = Math.hypot(t.a, t.b) * r, X = t.a * x + t.c * y + t.e, Y = t.b * x + t.d * y + t.f; circs.push([X - l, Y - l, X + l, Y + l]); } } P.arc.call(c, x, y, r, a, b, !!s); });
    troca('ellipse', function (x, y, rx, ry, q, a, b, s) { if (R.activa) { const co = Math.cos(q), si = Math.sin(q); quadro(x, y, Math.hypot(rx * co, ry * si), Math.hypot(rx * si, ry * co)); ops++; redondo = Math.abs(b - a) > 6.2; } P.ellipse.call(c, x, y, rx, ry, q, a, b, !!s); });
    troca('arcTo', function (a, b, d, e, r) { if (R.activa) { ponto(a, b); ponto(d, e); ops++; cantos = true; } P.arcTo.call(c, a, b, d, e, r); });
    troca('quadraticCurveTo', function (a, b, x, y) { if (R.activa) { ponto((a + x) / 2, (b + y) / 2); ponto(x, y); ops++; } P.quadraticCurveTo.call(c, a, b, x, y); });
    troca('bezierCurveTo', function (a, b, d, e, x, y) { if (R.activa) { ponto((a + d) / 2, (b + e) / 2); ponto(x, y); ops++; } P.bezierCurveTo.call(c, a, b, d, e, x, y); });
    troca('rect', function (x, y, w, h) { if (R.activa) { ponto(x, y); ponto(x + w, y + h); ops++; } P.rect.call(c, x, y, w, h); });
    if (P.roundRect) troca('roundRect', function (x, y, w, h, r) { if (R.activa) { ponto(x, y); ponto(x + w, y + h); ops++; cantos = true; } P.roundRect.call(c, x, y, w, h, r); });
    troca('fill', function (a, b) {
      if (a !== undefined) { if (b !== undefined) P.fill.call(c, a, b); else P.fill.call(c, a); return; }
      if (R.real && !R.painel && ops === 1 && sombraMacia()) return;
      if (R.real && !R.painel && !R.plastico && ops === 1 && redondo && R.folhagem && R.copa(c, x0, y0, x1, y1, dpr)) { pintado = true; return; }
      if (R.real && !R.painel && !R.plastico && ops > 2 && circs.length === ops && circs.every(function (q) { return R.copa(c, q[0], q[1], q[2], q[3], dpr); })) { pintado = true; return; }      // várias bolas verdes juntas são uma árvore
      if (R.real && !R.painel && !R.plastico && ops > 2 && circs.length === ops && nuvemDeBolas()) { pintado = true; return; }
      P.fill.call(c); if (!R.activa) return; pintado = true; if (R.real && !R.painel && c.canvas === R.tela0) { if (c.shadowBlur > 0) R.acende(x0, y0, x1, y1, c.shadowColor); else if (ops === 1 && redondo && !R.sol && y1 < H * 0.5 && x1 - x0 > 34 * dpr && x1 - x0 < 130 * dpr && solDeCor()) R.sol = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }; } if (!ops) return; const op = opaca(); if (!R.raso && op) ilumina(1); if (R.real && !R.painel && !R.plastico && (op || c.fillStyle.cor) && c.globalCompositeOperation === 'source-over') grao();
    });
    // as passagens de cor guardam a cor do meio, para se saber de que material são
    ['createLinearGradient', 'createRadialGradient'].forEach(function (n) { const o = P[n]; troca(n, function (a, b, d, e, f, h) { const g = n === 'createLinearGradient' ? o.call(c, a, b, d, e) : o.call(c, a, b, d, e, f, h); if (R.real && !R.painel) { const cs = []; g.addColorStop = function (p, cor) { CanvasGradient.prototype.addColorStop.call(g, p, cor); cs.push(cor); g.cor = cs.every(function (q) { return q.charCodeAt(0) === 35 || q.slice(0, 4) === 'rgb('; }) ? cs[cs.length >> 1] : null; g.cores = cs; }; } return g; }); });
    troca('stroke', function (a) {
      if (a !== undefined) return P.stroke.call(c, a);
      if (R.activa && pintado && escuro(c.strokeStyle)) { const q = c.globalAlpha; c.globalAlpha = q * (R.real && !R.painel ? 0.16 : 0.5); P.stroke.call(c); c.globalAlpha = q; } else P.stroke.call(c);
    });
    troca('fillRect', function (x, y, w, h) {
      P.fillRect.call(c, x, y, w, h); if (!R.activa || w <= 0 || h <= 0) return; const op = opaca(), real = R.real && !R.painel; if (!op && !(real && c.fillStyle.cor)) return;
      const t = c.getTransform(), lw = Math.hypot(t.a, t.b) * w, lh = Math.hypot(t.c, t.d) * h;
      if (real && c.globalCompositeOperation === 'source-over') {
        const px = t.a * (x + w / 2) + t.c * (y + h / 2) + t.e - lw / 2, py = t.b * (x + w / 2) + t.d * (y + h / 2) + t.f - lh / 2; if (!R.ceuFeito && lw > W * 0.95 && lh > H * 0.3 && py < 3) { R.ceuFeito = true; if (R.ceu(c, W, H, Math.min(H, py + lh), dpr)) return; }
        if (!R.plastico && !(lw > W * 0.45 && Math.abs(t.b) > 0.01)) { const g = lw > W * 0.45; ops = 0; veste(px, py, lw, lh, true, function () { const u = c.getTransform(), k = Math.hypot(u.a, u.b); if (g) P.fillRect.call(c, (px - u.e) / k, (py - u.f) / k, lw / k, lh / k); else P.fillRect.call(c, -lw / k / 2, -lh / k / 2, lw / k, lh / k); }); }
      }
      if (!op) return;
      if (lw < 14 * dpr || lh < 14 * dpr || lw > W * 0.5 || lh > H * 0.9 || lw > lh * 5) return;
      const alfa = c.globalAlpha, estilo = c.fillStyle; R.sombras++; P.transform.call(c, w, 0, 0, h, x, y); c.globalAlpha = alfa * 0.6; c.fillStyle = luzPlana; P.fillRect.call(c, 0, 0, 1, 1); P.setTransform.call(c, t); c.globalAlpha = alfa; c.fillStyle = estilo;
    });
  }
  const tons = {};
  function escuro(s) { if (typeof s !== 'string' || s.charCodeAt(0) !== 35) return false; let v = tons[s]; if (v === undefined) { const n = parseInt(s.slice(1), 16); v = tons[s] = (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 75; } return v; }

  // o sol: um disco quente com o brilho à volta, sem cara
  function solReal(k, x, y, r) {
    if (R.real && k === c) { const t = k.getTransform(); R.sol = { x: t.a * x + t.e, y: t.d * y + t.f }; }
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
  R.liga = function (nome) { dpr = c.canvas.width / Math.max(1, G.W); W = c.canvas.width; H = c.canvas.height; R.sombras = 0; R.raso = false; R.activa = R.nivel > 0 && !FORA[nome]; R.real = R.activa && !!R.serve && R.serve(nome); R.plastico = R.real && R.liso(nome); R.painel = false; R.mat = 0; R.liso2 = 0; R.camX = R.camY = 0; R.ceuFeito = false; R.folhagem = false; if (R.graos > 70) R.minGrao *= 1.12; R.graos = 0; R.luz = null; if (R.real) { R.novoQuadro(); R.arruma(nome); } limpa(); };
  // o jogo acabou de pintar o mundo: passa a câmara por cima, e o painel e os botões ficam limpos
  R.antesDoPainel = function (k) { if (!R.real || R.painel || k !== c) return; R.painel = true; R.camara(c, 1); };
  R.desliga = function () {
    if (!R.activa) return; if (R.real && !R.painel) R.camara(c, 0.6); R.activa = false; R.real = false;
    if (!vinheta || vinheta.width !== Math.ceil(W / 8) || vinheta.height !== Math.ceil(H / 8)) { vinheta = document.createElement('canvas'); const w = vinheta.width = Math.ceil(W / 8), h = vinheta.height = Math.ceil(H / 8), b = vinheta.getContext('2d'); b.scale(w, h); const g = b.createRadialGradient(0.5, 0.45, 0.42, 0.5, 0.5, 0.78); g.addColorStop(0, 'rgba(8,10,35,0)'); g.addColorStop(1, 'rgba(8,10,35,.3)'); b.fillStyle = g; b.fillRect(0, 0, 1, 1); }
    c.drawImage(vinheta, 0, 0, G.W, G.H);
  };
  // se as imagens começam a chegar devagar, faz menos contas de luz. Se nem assim andar mais depressa, a culpa
  // não é da luz (telemóvel a poupar bateria, ecrã preso a 30 imagens): volta ao que estava e não mexe mais.
  let lentos = 0, vistos = 0, espera = 0, tempos = 0, antes = null, desiste = false;
  R.mede = function (dt) {
    if (desiste || (!R.nivel && !antes)) return; if (espera > 0) { espera -= dt; return; } vistos++; tempos += dt; if (dt > 0.027) lentos++;
    if (vistos < 120) return; const media = tempos / vistos;
    if (antes && media < antes.media * 0.88) antes = null;       // valeu a pena
    if (lentos > 60 && R.nivel > 0) { if (!antes) antes = { media: media, nivel: R.nivel }; R.nivel--; espera = 1.5; }
    else if (antes && lentos > 60) { R.nivel = antes.nivel; antes = null; desiste = true; }
    vistos = lentos = tempos = 0;
  };
  R.minGrao = 12; R.graos = 0;   // com muitas formas, só as maiores levam textura (sempre as mesmas, para não piscar)
  R.cena = function () { R.minGrao = 12; R.graos = 0; vistos = lentos = tempos = 0; espera = 2; if (antes) { R.nivel = antes.nivel; antes = null; } desiste = false; };
})();
