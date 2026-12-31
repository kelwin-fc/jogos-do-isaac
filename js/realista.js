/* O MODO REALISTA (o pai do Isaac, 2026-12-31: "vamos ter 2 modos, o modo atual e o modo realista").
   O botão 🎨/📷 do menu escolhe; fica guardado. O modo normal não muda em nada. No realista:
     - cada forma opaca leva textura por cima da luz de js/real.js, e os contornos de desenho quase desaparecem;
     - antes do painel (ou no fim, nos jogos sem G.kit) o ecrã passa pela "câmara": brilho, contraste e grão de filme;
     - as partículas redondas passam a ser macias.
   Um jogo que queira ir mais longe (js/salvacidade.js) usa:
     R.real             verdadeiro enquanto uma cena se desenha em modo realista
     R.luz              { x: de que lado vem a luz (1 = direita), cor: 'r,g,b' da beira, forca, noite: 0..1, sombra: 0..1 }
     R.focos            luzes do cenário: [{ x, y, r, cor: 'r,g,b', f }]
     R.actor(c, caixa, fn, o)   desenha alguém numa folha à parte, ilumina-o e põe-lhe a sombra no chão
     R.textura(nome)    imagem que se repete: grao, asfalto, pedra, filme, pocas, reboco
     R.macio(cor)       bola de luz ou de fumo sem beira
   Os jogos da Nicole ficam sempre no modo normal. Nos de Lego não há grão, porque são de plástico. */
(function () {
  const R = G.real, TAU = Math.PI * 2;
  const NUNCA = { legos: 1, caezinhos: 1, natalnicole: 1, historias: 1, comando: 1 };
  const PLASTICO = { marvel: 1, casamarvel: 1, corridamarvel: 1, mauzoes: 1, ninjaslego: 1, ninjavermelho: 1, cacadores: 1, morcegonegro: 1, navebranca: 1, navelego: 1, starwars: 1, halloween: 1 };
  try { G.modo = localStorage.getItem('isaacModo') === 'realista' ? 'realista' : 'normal'; } catch (e) { G.modo = 'normal'; }
  R.serve = function (nome) { return G.modo === 'realista' && !NUNCA[nome]; };
  R.liso = function (nome) { return !!PLASTICO[nome]; };
  G.trocaModo = function () { G.modo = G.modo === 'realista' ? 'normal' : 'realista'; R.nivel = 2; R.cena(); setTimeout(R.aquece, 200); try { localStorage.setItem('isaacModo', G.modo); } catch (e) { /* sem guardar */ } return G.modo; };

  function tela(w, h) { const q = document.createElement('canvas'); q.width = Math.max(1, Math.ceil(w)); q.height = Math.max(1, Math.ceil(h)); return q; }
  R.tela = tela;
  // ruído que se repete sem costura: N x N valores de 0 a 1
  function ruido(N, celulas, oitavas, semente) {
    const o = new Float32Array(N * N); let s = semente * 7919 + 13, soma = 0, amp = 1; const al = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let k = 0; k < oitavas; k++) {
      const n = celulas << k, l = new Float32Array(n * n); for (let i = 0; i < l.length; i++) l[i] = al();
      for (let y = 0; y < N; y++) { const fy = y / N * n, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), a = (iy % n) * n, b = ((iy + 1) % n) * n; for (let x = 0; x < N; x++) { const fx = x / N * n, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), p = ix % n, q = (ix + 1) % n; o[y * N + x] += amp * ((l[a + p] * (1 - sx) + l[a + q] * sx) * (1 - sy) + (l[b + p] * (1 - sx) + l[b + q] * sx) * sy); } }
      soma += amp; amp *= 0.55;
    }
    for (let i = 0; i < o.length; i++) o[i] /= soma; return o;
  }
  R.ruido = ruido;
  function pinta(N, fn) { const q = tela(N, N), b = q.getContext('2d'), d = b.createImageData(N, N); for (let i = 0; i < N * N; i++) { const p = fn(i % N, Math.floor(i / N), i); d.data[i * 4] = p[0]; d.data[i * 4 + 1] = p[1]; d.data[i * 4 + 2] = p[2]; d.data[i * 4 + 3] = p[3]; } b.putImageData(d, 0, 0); return q; }
  const FAZ = {
    grao: function () { const a = ruido(256, 5, 4, 3), b = ruido(256, 90, 1, 8); return pinta(256, function (x, y, i) { const v = (a[i] - 0.5) * 1.5 + (b[i] - 0.5) * 0.55; return v > 0 ? [255, 255, 250, Math.min(90, v * 200)] : [0, 0, 15, Math.min(110, -v * 260)]; }); },
    filme: function () { return pinta(256, function () { const v = Math.random() - 0.5; return v > 0 ? [255, 255, 255, v * 90] : [0, 0, 0, -v * 90]; }); },
    asfalto: function () { const a = ruido(512, 4, 5, 21), b = ruido(512, 200, 1, 5); return pinta(512, function (x, y, i) { const p = Math.random(), v = 50 + (a[i] - 0.5) * 46 + (b[i] - 0.5) * 34 + (p > 0.985 ? 55 : p < 0.03 ? -22 : 0); return [v, v * 1.01, v * 1.05, 255]; }); },
    pedra: function () { const a = ruido(512, 6, 5, 33), b = ruido(512, 170, 1, 9); return pinta(512, function (x, y, i) { const v = 158 + (a[i] - 0.5) * 78 + (b[i] - 0.5) * 34 - (Math.random() < 0.02 ? 30 : 0); return [v, v * 0.97, v * 0.92, 255]; }); },
    reboco: function () { const a = ruido(512, 4, 6, 41), b = ruido(512, 128, 1, 17); return pinta(512, function (x, y, i) { const v = (a[i] - 0.5) * 1.7 + (b[i] - 0.5) * 0.4; return v > 0 ? [255, 250, 235, Math.min(80, v * 150)] : [15, 10, 5, Math.min(120, -v * 230)]; }); },
    pocas: function () { const a = ruido(512, 3, 4, 55); return pinta(512, function (x, y, i) { const v = (a[i] - 0.47) * 9; return [255, 255, 255, Math.max(26, Math.min(255, v * 255))]; }); }
  };
  // as texturas fazem-se no menu, uma de cada vez, para o jogo não encravar ao abrir
  R.aquece = function () { if (G.modo !== 'realista') return; const n = Object.keys(FAZ).find(function (k) { return !feitas[k]; }); if (n) { R.textura(n); setTimeout(R.aquece, 120); } };
  setTimeout(R.aquece, 900);
  const feitas = {}, padroes = {}, macios = {};
  R.textura = function (n) { return feitas[n] || (feitas[n] = FAZ[n]()); };
  R.padrao = function (c, n) { return padroes[n] || (padroes[n] = c.createPattern(R.textura(n), 'repeat')); };
  R.macio = function (cor) {
    if (macios[cor]) return macios[cor]; const q = tela(64, 64), b = q.getContext('2d'), g = b.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,.62)'); g.addColorStop(0.7, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = g; b.fillRect(0, 0, 64, 64); b.globalCompositeOperation = 'source-in'; b.fillStyle = cor; b.fillRect(0, 0, 64, 64); return (macios[cor] = q);
  };
  // uma luz que se soma ao que já lá está
  R.clarao = function (c, x, y, r, cor, a) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(R.macio('rgb(' + cor + ')'), x - r, y - r, r * 2, r * 2); c.restore(); };

  /* ---------------- alguém iluminado, com sombra ---------------- */
  R.luz = null; R.focos = [];
  const folhas = [], beira = tela(8, 8), silh = tela(8, 8), cb = beira.getContext('2d'), cs = silh.getContext('2d'); let usadas = 0;
  R.quadros = 0;   // copiar o ecrã custa: o brilho refaz-se numa imagem e as poças na outra
  R.novoQuadro = function () { R.quadros++; usadas = 0; R.focos.length = 0; };
  function cresce(q, w, h) { if (q.width < w || q.height < h) { q.width = Math.max(q.width, Math.ceil(w / 64) * 64); q.height = Math.max(q.height, Math.ceil(h / 64) * 64); return true; } return false; }
  // caixa: { x, y (os pés), l, r, t, b } em medidas do jogo. o: { chao: y do chão onde cai a sombra, sombra: false, beira: 0..1 }
  R.actor = function (c, q, fn, o) {
    o = o || {}; const M = c.getTransform(), s = Math.abs(M.a), L = R.luz || { x: 1, cor: '255,244,220', forca: 0.6, noite: 0, sombra: 0.5 }, w = Math.ceil((q.l + q.r) * s), h = Math.ceil((q.t + q.b) * s), X = M.a * (q.x - q.l) + M.e, Y = M.d * (q.y - q.t) + M.f;
    if (X > c.canvas.width + 80 || X + w < -80 || Y > c.canvas.height || Y + h < 0 || w < 2 || h < 2) return;
    if (R.nivel < 1 || w > 1600 || h > 1600) { fn(c); return; }
    if (!folhas[usadas]) { const f = tela(64, 64); folhas[usadas] = { q: f, c: f.getContext('2d') }; } const F = folhas[usadas++], a = F.c; cresce(F.q, w, h);
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, F.q.width, F.q.height); a.save(); a.setTransform(s, 0, 0, s, -(q.x - q.l) * s, -(q.y - q.t) * s); R.em(a, fn); a.restore();
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-atop';
    // a luz do sítio: mais escuro para baixo e do lado contrário ao da luz
    let g = a.createLinearGradient(L.x > 0 ? w : 0, 0, L.x > 0 ? w * 0.25 : w * 0.75, h); g.addColorStop(0, 'rgba(' + L.cor + ',' + 0.16 * L.forca + ')'); g.addColorStop(0.4, 'rgba(10,14,40,' + 0.34 * L.noite + ')'); g.addColorStop(1, 'rgba(8,10,34,' + (0.13 + 0.4 * L.noite) + ')'); a.fillStyle = g; CanvasRenderingContext2D.prototype.fillRect.call(a, 0, 0, w, h);
    for (const f of R.focos) { const fx = (f.x - q.x + q.l) * s, fy = (f.y - q.y + q.t) * s, r = f.r * s; if (fx + r < 0 || fx - r > w || fy + r < 0 || fy - r > h) continue; a.globalAlpha = Math.min(0.75, f.f); a.drawImage(R.macio('rgb(' + f.cor + ')'), fx - r, fy - r, r * 2, r * 2); } a.globalAlpha = 1;
    if (R.nivel > 1 && o.beira !== 0) {      // a beira iluminada em contraluz
      const d = Math.max(1, 1.5 * s); cresce(beira, w, h); cb.setTransform(1, 0, 0, 1, 0, 0); cb.globalCompositeOperation = 'source-over'; cb.clearRect(0, 0, w + 2, h + 2); cb.drawImage(F.q, 0, 0, w, h, 0, 0, w, h); cb.globalCompositeOperation = 'source-in'; cb.fillStyle = 'rgb(' + L.cor + ')'; cb.fillRect(0, 0, w, h); cb.globalCompositeOperation = 'destination-out'; cb.drawImage(F.q, 0, 0, w, h, -d * L.x, d * 0.9, w, h);
      a.globalAlpha = (o.beira || 0.62) * L.forca; a.drawImage(beira, 0, 0, w, h, 0, 0, w, h); a.globalAlpha = 1;
    }
    if (o.sombra !== false) {      // a silhueta deitada no chão: nítida ao pé dos pés, a desfazer-se ao longe
      const k = 0.25, sw = Math.max(2, Math.ceil(w * k)), sh = Math.max(2, Math.ceil(q.t * s * k)), gy = o.chao == null ? q.y : o.chao, alto = Math.max(0, gy - q.y), f = L.sombra * Math.max(0.12, 1 - alto / 420);
      if (o.deita !== false && gy > q.y - 2) {
        cresce(silh, sw, sh); cs.setTransform(1, 0, 0, 1, 0, 0); cs.globalCompositeOperation = 'source-over'; cs.clearRect(0, 0, silh.width, silh.height); cs.drawImage(F.q, 0, 0, w, q.t * s, 0, 0, sw, sh); cs.globalCompositeOperation = 'source-in'; g = cs.createLinearGradient(0, 0, 0, sh); g.addColorStop(0, 'rgba(6,8,26,.12)'); g.addColorStop(1, 'rgba(6,8,26,1)'); cs.fillStyle = g; cs.fillRect(0, 0, sw, sh);
        c.save(); c.globalAlpha = f; c.transform(1, 0, L.x * 0.85, -0.3, q.x - L.x * alto * 0.35, gy + 3); c.drawImage(silh, 0, 0, sw, sh, -q.l, -q.t, q.l + q.r, q.t); c.globalAlpha = f * 0.4; c.drawImage(silh, 0, 0, sw, sh, -q.l - 4, -q.t * 1.04, q.l + q.r + 8, q.t * 1.04); c.restore();
      }
      const lw = (o.pes || (q.l + q.r) * 0.3) * (1 + alto / 300); c.save(); c.globalAlpha = f * 0.95; c.drawImage(R.macio('rgb(5,6,18)'), q.x - lw, gy - 7, lw * 2, 16); c.restore();
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(F.q, 0, 0, w, h, X, Y, w, h); c.restore();
  };

  /* ---------------- a câmara: brilho, contraste e grão ---------------- */
  const p4 = tela(8, 8), p5 = tela(8, 8), c5 = p5.getContext('2d'), p16 = tela(8, 8), c4 = p4.getContext('2d'), c16 = p16.getContext('2d');
  R.camara = function (c, forca) {
    if (R.nivel < 1) return; const W = c.canvas.width, H = c.canvas.height, w = Math.ceil(W / 6), h = Math.ceil(H / 6), w2 = Math.ceil(W / 20), h2 = Math.ceil(H / 20);
    let novo = R.quadros % 2 === 0; if (p4.width !== w || p4.height !== h) { novo = true; p4.width = p5.width = w; p4.height = p5.height = h; p16.width = w2; p16.height = h2; } c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (R.nivel > 1) {
      if (novo) { c5.globalCompositeOperation = 'copy'; c5.drawImage(c.canvas, 0, 0, w, h); }
      c.globalAlpha = 0.3 * forca; c.globalCompositeOperation = 'soft-light'; c.drawImage(p5, 0, 0, W, H);
      if (novo) { c4.globalCompositeOperation = 'copy'; c4.drawImage(p5, 0, 0); c4.globalCompositeOperation = 'multiply'; c4.drawImage(p5, 0, 0); c4.drawImage(p5, 0, 0); c4.drawImage(p5, 0, 0);       // só fica o que é mesmo claro
        c16.globalCompositeOperation = 'copy'; c16.drawImage(p4, 0, 0, w2, h2); }
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.14 * forca; c.drawImage(p16, 0, 0, W, H); c.globalAlpha = 0.06 * forca; c.drawImage(p4, 0, 0, W, H);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.2; c.translate(-Math.random() * 256, -Math.random() * 256); c.fillStyle = R.padrao(c, 'filme'); c.fillRect(0, 0, W + 256, H + 256); c.restore();
  };
})();
