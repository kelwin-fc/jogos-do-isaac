/* AS HISTÓRIAS (pedido do Kelwin e do Isaac, 2026-11-21): além dos jogos, um livro de
   histórias com imagens animadas, o texto escrito em letra grande (para o Isaac ir lendo)
   e lido em voz alta, com a palavra que está a ser dita marcada a amarelo.

   Cada história vive no seu ficheiro (js/historias/<id>.js) e regista-se assim:
     G.registaHistoria({
       id: 'tutankamon', titulo: 'O Rei Menino', subtitulo: 'Tutankhamon', ic: '👑',
       cor: '#e9c46a',                     // cor do livro (capa e margens)
       capa: function (c, t, W, H) { ... },  // desenho da capa
       paginas: [ { texto: '...', cena: function (c, t, W, H) { ... } }, ... ]
     });
   As cenas desenham num quadro de W×H = 800×500 (o motor encaixa-o no ecrã) e `t` são os
   segundos desde que a página abriu, para as animações.

   Botões: ▶ página seguinte, ◀ página anterior (também se toca nas metades do ecrã),
   🔊 (btnFire) lê outra vez. Tocar numa palavra lê só essa palavra. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  G.historias = G.historias || [];
  G.registaHistoria = function (h) {
    for (let i = 0; i < G.historias.length; i++) if (G.historias[i].id === h.id) { G.historias[i] = h; return; }
    G.historias.push(h);
  };

  const QW = 800, QH = 500;          // o quadro das imagens
  const S = {};
  let hist = null, pag = -1, pagT = 0, tempo = 0, vira = 0, viraDir = 1;
  let palavras = [], palavraI = -1, aLer = false, leT = 0, houveLimite = false, ultimaLida = '';
  let lay = null;

  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function nPag() { return hist ? hist.paginas.length : 0; }
  function textoDe(p) {
    if (!hist) return '';
    if (p < 0) return hist.titulo + (hist.subtitulo ? '. ' + hist.subtitulo + '.' : '.');
    if (p >= nPag()) return 'Fim! Gostaste da história?';
    return hist.paginas[p].texto;
  }

  /* ---------- a voz que lê (e diz em que palavra vai) ---------- */
  function cala() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* nada */ } aLer = false; palavraI = -1; }
  function partePalavras(txt) {
    const r = [], re = /\S+/g;
    let m;
    while ((m = re.exec(txt))) r.push({ txt: m[0], i: m.index, f: m.index + m[0].length });
    return r;
  }
  function le(txt, soPalavra) {
    cala();
    if (!soPalavra) { palavras = partePalavras(txt); ultimaLida = txt; }
    if (!G.audio || !G.audio.on || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'pt-PT';
      const v = G.audio.voz && G.audio.voz();
      if (v) u.voice = v;
      u.rate = 0.85; u.pitch = 1.05;
      if (!soPalavra) {
        aLer = true; leT = 0; houveLimite = false; palavraI = 0;
        u.onboundary = function (e) {
          if (e.name && e.name !== 'word') return;
          houveLimite = true;
          for (let k = 0; k < palavras.length; k++) if (e.charIndex < palavras[k].f) { palavraI = k; break; }
        };
        u.onend = function () { aLer = false; palavraI = -1; };
        u.onerror = function () { aLer = false; palavraI = -1; };
      }
      speechSynthesis.speak(u);
    } catch (e) { aLer = false; }
  }

  function vaiPara(p) {
    const n = nPag();
    p = Math.max(-1, Math.min(n, p));
    if (p === pag) return;
    viraDir = p > pag ? 1 : -1; vira = 1;
    pag = p; pagT = 0;
    sfx('whoosh');
    le(textoDe(pag));
  }

  S.enter = function () {
    hist = null;
    for (const h of G.historias) if (h.id === G.historiaPedida) hist = h;
    if (!hist) hist = G.historias[0] || null;
    pag = -1; pagT = 0; vira = 0; palavras = []; palavraI = -1;
    if (hist) setTimeout(function () { if (G.scenes.historias === S) le(textoDe(pag)); }, 400);
  };
  S.sai = cala;

  /* ---------- o arranjo do ecrã: imagem e texto, deitado lado a lado, ao alto um por cima do outro ---------- */
  function arranjo() {
    const W = G.W, H = G.H, deitado = W > H * 1.15;
    const m = 14, topo = 70, baixo = 112;          // por baixo do 🏠/🔊 e por cima dos botões ◀ ▶ 🔊
    let img, txt;
    if (deitado) {
      const iw = (W - m * 3) * 0.6;
      img = { x: m, y: topo, w: iw, h: H - topo - baixo };
      txt = { x: m * 2 + iw, y: topo, w: W - iw - m * 3, h: H - topo - baixo };
    } else {
      const ih = Math.min((W - m * 2) * QH / QW, (H - topo - baixo) * 0.55);
      img = { x: m, y: topo, w: W - m * 2, h: ih };
      txt = { x: m, y: topo + ih + m, w: W - m * 2, h: H - topo - baixo - ih - m };
    }
    return { W: W, H: H, img: img, txt: txt, deitado: deitado };
  }

  // parte o texto em linhas que cabem na largura, guardando onde fica cada palavra
  function linhas(c, ps, w, fs) {
    c.font = 'bold ' + fs + 'px "Comic Sans MS", "Trebuchet MS", sans-serif';
    const esp = c.measureText(' ').width, L = [];
    let x = 0, y = 0;
    const pos = [];
    for (let k = 0; k < ps.length; k++) {
      const pw = c.measureText(ps[k].txt).width;
      if (x > 0 && x + pw > w) { x = 0; y++; }
      pos.push({ x: x, l: y, w: pw });
      x += pw + esp;
    }
    return { pos: pos, n: y + 1 };
  }

  S.update = function (dt) {
    tempo += dt; pagT += dt;
    if (vira > 0) vira = Math.max(0, vira - dt * 3.2);
    if (aLer) leT += dt;
    // se a voz não diz em que palavra vai (há telemóveis assim), anda-se a olho
    if (aLer && !houveLimite && leT > 0.8) palavraI = Math.min(palavras.length - 1, Math.floor((leT - 0.3) * 2.2));
    const I = G.input;
    if (!hist) return;
    if (I.justPressed('right')) vaiPara(pag + 1);
    else if (I.justPressed('left')) vaiPara(pag - 1);
    else if (I.justPressed('fire')) { sfx('pop'); if (pag >= nPag()) vaiPara(-1); else le(textoDe(pag)); }
    else if (I.tap && lay) {
      const tx = I.tap.x, ty = I.tap.y, T = lay.txt;
      // tocar numa palavra: lê só essa
      if (lay.pal && tx > T.x && tx < T.x + T.w && ty > T.y && ty < T.y + T.h) {
        for (let k = 0; k < lay.pal.length; k++) {
          const p = lay.pal[k];
          if (tx >= p.x - 4 && tx <= p.x + p.w + 4 && ty >= p.y - p.h / 2 && ty <= p.y + p.h / 2) {
            cala(); palavraI = k; le(palavras[k].txt.replace(/[.,!?;:«»"—()]/g, ''), true); sfx('pop'); return;
          }
        }
        return;
      }
      if (pag < 0) vaiPara(0);                    // na capa, toca-se em qualquer lado para começar
      else if (pag >= nPag()) vaiPara(-1);
      else if (tx > lay.W * 0.5) vaiPara(pag + 1);
      else vaiPara(pag - 1);
    }
  };

  /* ---------- desenho ---------- */
  function quadro(c, R, fn, t) {
    const k = Math.min(R.w / QW, R.h / QH);
    const w = QW * k, h = QH * k, x = R.x + (R.w - w) / 2, y = R.y + (R.h - h) / 2;
    c.save();
    c.fillStyle = 'rgba(0,0,0,.18)'; G.gfx.rr(c, x + 5, y + 7, w, h, 18); c.fill();
    c.beginPath(); G.gfx.rr(c, x, y, w, h, 18); c.clip();
    c.translate(x, y); c.scale(k, k);
    try { fn(c, t, QW, QH); } catch (e) { c.fillStyle = '#eee'; c.fillRect(0, 0, QW, QH); }
    c.restore();
    c.strokeStyle = hist.cor || '#e9c46a'; c.lineWidth = 6;
    G.gfx.rr(c, x, y, w, h, 18); c.stroke();
    return { x: x, y: y, w: w, h: h };
  }

  function fundo(c, t) {
    const W = G.W, H = G.H, cor = (hist && hist.cor) || '#e9c46a';
    c.fillStyle = cor; c.fillRect(0, 0, W, H);
    // o papel do livro
    c.fillStyle = '#fff8e7'; G.gfx.rr(c, 6, 6, W - 12, H - 12, 22); c.fill();
    c.fillStyle = 'rgba(160,120,60,.06)';
    for (let y = 30; y < H; y += 34) c.fillRect(20, y, W - 40, 2);
  }

  function desenhaTexto(c, T, txt, grande) {
    const ps = palavras.length && txt === ultimaLida ? palavras : partePalavras(txt);
    // o maior tamanho de letra que cabe
    let fs = grande ? 46 : 34, L;
    for (; fs >= 16; fs -= 2) {
      L = linhas(c, ps, T.w - 28, fs);
      if (L.n * fs * 1.5 <= T.h - 24) break;
    }
    const lh = fs * 1.5, alt = L.n * lh;
    const y0 = T.y + Math.max(12, (T.h - alt) / 2) + lh / 2;
    c.fillStyle = 'rgba(255,255,255,.75)'; G.gfx.rr(c, T.x, T.y, T.w, T.h, 16); c.fill();
    c.textBaseline = 'middle'; c.textAlign = 'left';
    const pal = [];
    for (let k = 0; k < ps.length; k++) {
      const p = L.pos[k], x = T.x + 14 + p.x, y = y0 + p.l * lh;
      if (k === palavraI) {
        c.fillStyle = '#ffd166'; G.gfx.rr(c, x - 5, y - fs * 0.62, p.w + 10, fs * 1.24, 8); c.fill();
      }
      c.fillStyle = k === palavraI ? '#7a3e00' : '#2b2118';
      c.fillText(ps[k].txt, x, y);
      pal.push({ x: x, y: y, w: p.w, h: fs * 1.3 });
    }
    return pal;
  }

  S.draw = function (c, t) {
    fundo(c, t);
    lay = arranjo();
    const W = lay.W, H = lay.H;
    if (!hist) {
      G.gfx.label(c, 'Ainda não há histórias 📚', W / 2, H / 2, 30, '#2b2118', 'center');
      return;
    }
    const slide = vira > 0 ? viraDir * vira * vira * W * 0.25 : 0;
    c.save(); c.translate(slide, 0); c.globalAlpha = 1 - vira * 0.6;
    if (pag < 0) {
      // a capa: o desenho grande e o título
      const R = lay.deitado ? { x: lay.img.x, y: lay.img.y, w: lay.img.w, h: lay.img.h } : lay.img;
      quadro(c, R, hist.capa || function (cc) { cc.fillStyle = hist.cor; cc.fillRect(0, 0, QW, QH); }, pagT);
      lay.pal = desenhaTexto(c, lay.txt, textoDe(-1), true);
      const pul = 1 + Math.sin(t * 4) * 0.06;
      c.save(); c.translate(lay.txt.x + lay.txt.w / 2, lay.txt.y + lay.txt.h - 26); c.scale(pul, pul);
      G.gfx.label(c, '▶ Toca para começar', 0, 0, 20, '#2b2118', 'center');
      c.restore();
    } else if (pag >= nPag()) {
      const R = lay.img;
      quadro(c, R, function (cc, tt, QW_, QH_) {
        cc.fillStyle = hist.cor || '#e9c46a'; cc.fillRect(0, 0, QW_, QH_);
        for (let k = 0; k < 9; k++) G.gfx.star(cc, 80 + k * 80, 120 + Math.sin(tt * 3 + k) * 40, 22, '#fff8e1', tt + k);
        cc.fillStyle = '#2b2118'; cc.font = 'bold 120px "Comic Sans MS", sans-serif'; cc.textAlign = 'center'; cc.textBaseline = 'middle';
        cc.fillText('FIM', QW_ / 2, QH_ / 2 + 40);
      }, pagT);
      lay.pal = desenhaTexto(c, lay.txt, textoDe(pag), true);
      G.gfx.label(c, '🔊 para ler outra vez desde o início', lay.txt.x + lay.txt.w / 2, lay.txt.y + lay.txt.h - 22, 16, '#2b2118', 'center');
    } else {
      const P = hist.paginas[pag];
      quadro(c, lay.img, P.cena, pagT);
      lay.pal = desenhaTexto(c, lay.txt, P.texto, false);
    }
    c.restore();
    // as bolinhas das páginas, em cima
    const n = nPag() + 2, r = Math.min(7, (W * 0.5) / n / 3), x0 = W / 2 - (n - 1) * r * 1.5;
    for (let k = 0; k < n; k++) {
      c.fillStyle = k === pag + 1 ? '#2b2118' : 'rgba(43,33,24,.25)';
      c.beginPath(); c.arc(x0 + k * r * 3, 36, k === pag + 1 ? r * 1.3 : r, 0, Math.PI * 2); c.fill();
    }
    G.gfx.label(c, (hist.ic || '📖') + ' ' + hist.titulo, 18, 36, 16, '#2b2118', 'left');
  };

  S.debug = function () {
    return { historia: hist && hist.id, pagina: pag, paginas: nPag(), aLer: aLer, palavra: palavraI, historias: G.historias.map(function (h) { return h.id; }) };
  };
  S.api = { vai: vaiPara, le: function () { le(textoDe(pag)); } };
  G.scenes.historias = S;
})();
