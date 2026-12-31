/* CENÁRIOS REALISTAS COMUNS (modo realista, js/realista.js). Servem para vários jogos:
     G.cenaReal.sala(c, x0, x1, yt, yb, o)   parede e soalho; y = 0 é onde a parede encontra o chão
     G.cenaReal.janela(c, x, y, w, h, ceu, cor)   vidro, caixilho e o sol a entrar (x, y = canto de cima)
   Tudo se desenha uma vez em folhas pequenas e depois só se copia. */
(function () {
  const N = G.cenaReal = {}, R = G.real, TAU = Math.PI * 2, P = CanvasRenderingContext2D.prototype;
  const al = N.al = function (s) { s = s % 2147483646 + 1; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const css = N.css = function (p, k, a) { return 'rgba(' + p.map(function (v) { return Math.round(Math.max(0, Math.min(255, v * (k == null ? 1 : k)))); }).join(',') + ',' + (a == null ? 1 : a) + ')'; };
  const mist = N.mist = function (p, q, k) { return p.map(function (v, i) { return v + (q[i] - v) * k; }); };
  const rgb = N.rgb = function (h) { if (h[0] !== '#') return (h.match(/[\d.]+/g) || [128, 128, 128]).slice(0, 3).map(Number); if (h.length < 7) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const feitas = G.cofre({}); N.folha = function (nome, w, h, fn) { if (feitas[nome]) return feitas[nome]; const v = R.tela(w, h); fn(v.getContext('2d'), w, h); return (feitas[nome] = v); };
  // enche um retângulo sem passar pela luz automática de js/real.js
  const cheio = N.cheio = function (c, x, y, w, h, cor) { c.fillStyle = cor; P.fillRect.call(c, x, y, w, h); };

  /* ---------------- dentro de casa ---------------- */
  N.soalho = function (cor) {
    return N.folha('soalho' + cor, 512, 256, function (b) {
      const r = al(77), p = rgb(cor), F = 6, h = 256 / F; for (let l = 0; l < F; l++) for (let k = -1; k < 3; k++) {
        const w = 256, x = k * w + (l * 97) % 256, y = l * h, q = 0.82 + ((l * 7 + (k + 3) % 2 * 5) % 6) * 0.055; b.save(); b.beginPath(); b.rect(x, y, w, h); b.clip(); b.fillStyle = css(p, q); b.fillRect(x, y, w, h);
        for (let i = 0; i < 26; i++) { const Y = y + ((i * 31 + l * 13) % 97) / 97 * h, d = ((i * 17) % 7 - 3) * 1.2; b.strokeStyle = i % 3 ? css(p, q * 0.7, 0.35) : css(p, q * 1.25, 0.3); b.lineWidth = 0.6 + i % 4 * 0.35; b.beginPath(); b.moveTo(x, Y); b.bezierCurveTo(x + w * 0.3, Y + d, x + w * 0.6, Y - d, x + w, Y); b.stroke(); }
        b.fillStyle = 'rgba(255,240,210,.22)'; b.fillRect(x, y, w, 1.2); b.fillStyle = 'rgba(0,0,0,.5)'; b.fillRect(x, y + h - 1.6, w, 1.6); b.fillRect(x + w - 1.5, y, 1.5, h); b.restore();
      } void r;
    });
  };
  // o: { parede: cor, chao: cor, risca: true, luz: 'r,g,b' }
  N.sala = function (c, x0, x1, yt, yb, o) {
    const w = x1 - x0, p = rgb(o.parede); cheio(c, x0, yt, w, -yt, css(p, 0.92)); if (o.risca !== false) for (let x = Math.ceil(x0 / 40) * 40; x < x1; x += 40) { cheio(c, x, yt, 15, -yt, 'rgba(255,255,255,.1)'); cheio(c, x + 15, yt, 1, -yt, 'rgba(0,0,0,.1)'); }
    c.save(); c.globalAlpha = 0.16; cheio(c, x0, yt, w, -yt, R.padrao(c, 'reboco')); c.restore();
    let g = c.createLinearGradient(0, -520, 0, 0); g.addColorStop(0, 'rgba(12,8,26,.5)'); g.addColorStop(0.45, 'rgba(12,8,26,.08)'); g.addColorStop(0.9, 'rgba(12,8,26,.04)'); g.addColorStop(1, 'rgba(12,8,26,.34)'); cheio(c, x0, yt, w, -yt, g);
    // rodapé
    g = c.createLinearGradient(0, -17, 0, 0); g.addColorStop(0, '#f1ebdf'); g.addColorStop(0.2, '#d8d0c0'); g.addColorStop(1, '#a69c8a'); cheio(c, x0, -17, w, 17, g); cheio(c, x0, -18.4, w, 1.4, 'rgba(0,0,0,.3)');
    const s = N.soalho(o.chao), alto = 150; c.save(); c.beginPath(); c.rect(x0, 0, w, yb); c.clip(); for (let y = 0, k = 1; y < yb; y += alto * k, k *= 1.5) for (let x = Math.floor(x0 / (300 * k)) * 300 * k; x < x1; x += 300 * k) c.drawImage(s, x, y, 300 * k + 0.6, alto * k + 0.6); c.restore();
    g = c.createLinearGradient(0, 0, 0, Math.max(200, yb)); g.addColorStop(0, 'rgba(10,6,16,.5)'); g.addColorStop(0.08, 'rgba(10,6,16,.06)'); g.addColorStop(0.35, 'rgba(255,240,210,.06)'); g.addColorStop(1, 'rgba(10,6,16,.55)'); cheio(c, x0, 0, w, yb, g);
  };
  N.janela = function (c, x, y, w, h, ceu, cor) {
    cheio(c, x - 9, y - 9, w + 18, h + 18, '#6d6558'); let g = c.createLinearGradient(x, y - 9, x, y + h + 9); g.addColorStop(0, '#f6f1e6'); g.addColorStop(1, '#cbc3b2'); cheio(c, x - 7, y - 7, w + 14, h + 14, g); g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, ceu[0]); g.addColorStop(1, ceu[ceu.length - 1]); cheio(c, x, y, w, h, g);
    g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(0.35, 'rgba(255,255,255,.05)'); g.addColorStop(0.36, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,20,.16)'); cheio(c, x, y, w, h, g); cheio(c, x + w / 2 - 3, y, 6, h, '#e4ddcf'); cheio(c, x, y + h * 0.42, w, 4, '#d8d0c0'); cheio(c, x, y, w, 3, 'rgba(0,0,0,.35)'); cheio(c, x - 14, y + h + 7, w + 28, 7, '#e9e2d3'); cheio(c, x - 14, y + h + 14, w + 28, 5, 'rgba(0,0,0,.25)');
    c.save(); c.globalCompositeOperation = 'lighter'; g = c.createLinearGradient(0, y + h * 0.4, 0, 120); g.addColorStop(0, 'rgba(' + cor + ',.15)'); g.addColorStop(1, 'rgba(' + cor + ',.02)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + w, y + 6); c.lineTo(x + w + (120 - y) * 0.72, 120); c.lineTo(x + (120 - y) * 0.72 - 40, 120); c.lineTo(x, y + h); c.lineTo(x + w, y + h); P.fill.call(c);
    c.fillStyle = 'rgba(' + cor + ',.2)'; const X = x - y * 0.66 + 20; [0, 1].forEach(function (i) { c.beginPath(); c.moveTo(X + i * w * 0.62, 26); c.lineTo(X + i * w * 0.62 + w * 0.54, 26); c.lineTo(X + i * w * 0.62 + w * 0.7, 92); c.lineTo(X + i * w * 0.62 + w * 0.1, 92); P.fill.call(c); }); c.restore();
  };
  // um tapete com franjas, deitado no chão
  N.tapete = function (c, x, y, rx, ry, cor) {
    const p = rgb(cor); c.save(); c.translate(x, y); c.scale(1, ry / rx); [[1, 0.62], [0.95, 0.95], [0.82, 0.7], [0.76, 1.05], [0.42, 0.75], [0.36, 1.1]].forEach(function (q) { c.fillStyle = css(p, q[1]); c.beginPath(); c.arc(0, 0, rx * q[0], 0, TAU); P.fill.call(c); }); c.globalAlpha = 0.5; c.fillStyle = R.padrao(c, 'grao'); c.beginPath(); c.arc(0, 0, rx, 0, TAU); P.fill.call(c); c.restore();
  };
})();
