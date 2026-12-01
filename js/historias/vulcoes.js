/* HISTÓRIA: Os Vulcões. Pedido do Isaac (2026-12-01). O que é um vulcão, magma e lava,
   vulcões famosos (Etna, Fuji, Havai) e as ilhas que nascem de vulcões, como os Açores
   (Capelinhos, Pico, Furnas). Nada assustador: as pessoas ficam sempre em segurança.
   Usa as ajudas de G.HX (js/historias/ajudas.js). */
(function () {
  const X = G.HX, TAU = X.TAU;
  const { cl, suave, acaso, circ, el, poli, traco, caixa, texto, ceu, estrelas, brilho, nuvem, balao } = X;

  /* Vulcão: x,y = meio da base, w = largura, h = altura.
     o.cor, o.cor2 (sombra), o.lava (0..1 escorre), o.fumo, o.neve, o.cara (sorriso) */
  function vulcao(c, x, y, w, h, t, o) {
    o = o || {};
    const top = w * 0.12;
    if (o.fumo) fumo(c, x, y - h - 10, t, o.fumo, o.cinza);
    poli(c, [x - w / 2, y, x - top, y - h, x + top, y - h, x + w / 2, y], o.cor || '#6d4c41');
    poli(c, [x, y, x + top * 0.2, y - h, x + top, y - h, x + w / 2, y], o.cor2 || '#5d4037');
    // cratera a brilhar
    el(c, x, y - h, top, top * 0.3, o.lava ? '#ff7b00' : '#3e2723');
    if (o.lava) {
      const g = c.createRadialGradient(x, y - h, 2, x, y - h, top * 3);
      g.addColorStop(0, 'rgba(255,170,0,.6)'); g.addColorStop(1, 'rgba(255,120,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y - h, top * 3, 0, TAU); c.fill();
      // rios de lava a descer
      const L = cl(o.lava, 0, 1);
      [[-0.6, -0.32], [0.15, 0.08], [0.7, 0.36]].forEach(function (r, i) {
        c.beginPath();
        const x0 = x + top * r[0], y0 = y - h, x1 = x + w * r[1], y1 = y - h + h * L * (0.75 + i * 0.1);
        c.moveTo(x0, y0);
        c.quadraticCurveTo((x0 + x1) / 2 + Math.sin(i * 3) * 18, (y0 + y1) / 2, x1, y1);
        c.strokeStyle = '#ff6d00'; c.lineWidth = 12 - i * 2; c.lineCap = 'round'; c.stroke();
        c.strokeStyle = 'rgba(255,214,0,' + (0.6 + 0.4 * Math.sin(t * 5 + i)) + ')'; c.lineWidth = 4; c.stroke();
      });
    }
    if (o.neve) {
      poli(c, [x - top - w * 0.1, y - h + h * 0.22, x - top, y - h, x + top, y - h, x + top + w * 0.1, y - h + h * 0.22,
        x + w * 0.08, y - h + h * 0.16, x, y - h + h * 0.24, x - w * 0.08, y - h + h * 0.15], '#fafafa');
    }
    if (o.cara) {
      const cy = y - h * 0.45;
      circ(c, x - 18, cy, 5, '#2b2118'); circ(c, x + 18, cy, 5, '#2b2118');
      c.strokeStyle = '#2b2118'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.arc(x, cy + 10, 16, 0.2, Math.PI - 0.2); c.stroke();
      el(c, x - 32, cy + 12, 8, 5, 'rgba(255,120,100,.5)'); el(c, x + 32, cy + 12, 8, 5, 'rgba(255,120,100,.5)');
    }
  }
  function fumo(c, x, y, t, n, cinza) {
    for (let i = 0; i < n; i++) {
      const k = (t * 0.25 + i / n) % 1;
      circ(c, x + Math.sin(i * 2.1 + k * 3) * 30 * k + k * 60, y - k * 200, 16 + k * 40,
        cinza ? 'rgba(110,110,110,' + (0.75 - k * 0.6) + ')' : 'rgba(240,240,240,' + (0.75 - k * 0.6) + ')');
    }
  }
  function mar(c, W, y, H, t, cor) {
    const g = c.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, cor || '#2f8fd8'); g.addColorStop(1, '#0d4a8a');
    c.fillStyle = g; c.fillRect(0, y, W, H - y);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const xx = ((i * 71 + t * 20) % (W + 60)) - 30, yy = y + 14 + (i % 4) * 22;
      if (yy > H) continue;
      c.beginPath(); c.arc(xx, yy, 10, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
    }
  }
  function vulcanologo(c, x, y, s, t, o) {
    return X.pessoa(c, x, y, s, Object.assign({ roupa: '#cfd8dc', calcas: '#b0bec5', penteado: 'careca', cabelo: '#b0bec5', bob: Math.sin(t * 2 + x) }, o || {}));
  }
  function capacete(c, x, y, s, cor) {
    c.beginPath(); c.arc(x, y, 18 * s, Math.PI, TAU); c.fillStyle = cor || '#ffd166'; c.fill();
    c.fillStyle = cor || '#ffd166'; c.fillRect(x - 22 * s, y - 2 * s, 44 * s, 5 * s);
  }
  function vaca(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#fafafa';
    c.fillRect(-26, -22, 7, 22); c.fillRect(-12, -22, 7, 22); c.fillRect(10, -22, 7, 22); c.fillRect(22, -22, 7, 22);
    el(c, 0, -34, 34, 18, '#fafafa');
    el(c, -10, -38, 10, 7, '#222'); el(c, 14, -30, 8, 6, '#222');
    el(c, 38, -42 + Math.sin(t * 2) * 2, 13, 11, '#fafafa'); el(c, 46, -38 + Math.sin(t * 2) * 2, 8, 6, '#f8bbd0');
    circ(c, 36, -46, 2, '#222');
    c.restore();
  }
  function hortensia(c, x, y, s, k) {
    traco(c, [x, y, x, y - 14 * s], '#2e7d32', 3);
    const cores = ['#7b9fe0', '#a98fe0', '#8ec5ff'];
    for (let i = 0; i < 6; i++) circ(c, x + Math.cos(i) * 7 * s, y - 18 * s + Math.sin(i * 2) * 5 * s, 5 * s, cores[(i + k) % 3]);
  }

  const cenas = {};

  cenas.capa = function (c, t, W, H) {
    ceu(c, W, '#2b1055', '#ff7e5f', 380);
    estrelas(c, W, 180, 25, t);
    mar(c, W, 400, H, t);
    vulcao(c, 400, 410, 520, 280, t, { lava: 0.4 + suave(t / 2) * 0.6, fumo: 6, cara: true });
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.7 + i / 6) % 1;
      circ(c, 400 + (acaso(i) - 0.5) * 160 * k, 130 - Math.sin(k * Math.PI) * 90, 6, '#ffb703');
    }
  };

  // 1. a Terra por dentro é quentíssima
  cenas.terra = function (c, t, W, H) {
    ceu(c, W, '#020617', '#0b1c45', H);
    estrelas(c, W, H, 50, t);
    const cx = 400, cy = 260, R = 210;
    // a Terra cortada, como uma laranja
    circ(c, cx, cy, R, '#2f8fd8');
    c.save(); c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R + 2, -Math.PI / 2, 0); c.closePath(); c.clip();
    circ(c, cx, cy, R, '#8d6e63');
    circ(c, cx, cy, R * 0.85, '#ff7043');
    circ(c, cx, cy, R * 0.55, '#ffa000');
    circ(c, cx, cy, R * 0.3 + Math.sin(t * 3) * 3, '#fff176');
    c.restore();
    el(c, cx - 90, cy - 60, 50, 34, '#4caf50'); el(c, cx - 40, cy + 110, 60, 30, '#4caf50'); el(c, cx + 80, cy + 90, 40, 26, '#4caf50');
    texto(c, '🌡️', cx + 130, cy - 110, 46, '#000');
    for (let i = 0; i < 4; i++) brilho(c, cx + 40 + i * 25, cy - 30 - i * 20, 10, t, i, '#fff59d');
  };

  // 2. o magma lá em baixo
  cenas.magma = function (c, t, W, H) {
    ceu(c, W, '#8fd3ff', '#cdeeff', 130);
    c.fillStyle = '#7cb342'; c.fillRect(0, 120, W, 20);
    // camadas de rocha
    const cam = ['#a1887f', '#8d6e63', '#795548', '#6d4c41'];
    cam.forEach(function (cor, i) { c.fillStyle = cor; c.fillRect(0, 140 + i * 60, W, 60); });
    // a bolsa de magma a borbulhar
    const g = c.createRadialGradient(400, 460, 20, 400, 460, 260);
    g.addColorStop(0, '#fff176'); g.addColorStop(0.4, '#ff9800'); g.addColorStop(1, '#d84315');
    c.fillStyle = g; c.beginPath(); c.ellipse(400, 480, 340, 120, 0, 0, TAU); c.fill();
    for (let i = 0; i < 8; i++) {
      const k = (t * 0.6 + i / 8) % 1;
      circ(c, 160 + i * 65, 470 - k * 70, 6 + 6 * Math.sin(k * Math.PI), 'rgba(255,240,150,' + (1 - k) + ')');
    }
    // um caminho a subir
    const s = suave((t % 4) / 3);
    c.fillStyle = '#ff7b00'; c.fillRect(385, 380 - s * 240, 30, s * 240);
    texto(c, '⬆', 450, 300 - s * 100, 40, '#ffd166');
    X.pessoa(c, 150, 125, 0.8, { roupa: '#e76f51' });
    c.save(); c.translate(240, 125); vaca(c, 0, 0, 0.7, t); c.restore();
  };

  // 3. o magma sai: é lava, e o buraco é um vulcão
  cenas.vulcao = function (c, t, W, H) {
    ceu(c, W, '#7ec8f0', '#e0f4ff', 420);
    nuvem(c, 80, 80, 1); nuvem(c, 600, 60, 0.9);
    c.fillStyle = '#81c784'; c.fillRect(0, 420, W, 80);
    vulcao(c, 400, 430, 460, 300, t, { lava: suave(t / 2.5), fumo: 5 });
    if (t > 1.2) {
      c.save(); c.globalAlpha = suave(t - 1.2);
      caixa(c, 520, 170, 150, 50, 14, '#ffffff'); texto(c, 'LAVA', 595, 196, 28, '#e65100');
      traco(c, [520, 200, 470, 240], '#ffffff', 3);
      caixa(c, 100, 90, 190, 50, 14, '#ffffff'); texto(c, 'VULCÃO', 195, 116, 28, '#5d4037');
      traco(c, [290, 120, 360, 150], '#ffffff', 3);
      c.restore();
    }
  };

  // 4. rio de fogo, devagarinho
  cenas.rio = function (c, t, W, H) {
    ceu(c, W, '#3d2c5c', '#c06c84', 250);
    c.fillStyle = '#4e342e'; c.fillRect(0, 230, W, 270);
    // o rio de lava a serpentear
    c.beginPath(); c.moveTo(-20, 260);
    for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, 300 + Math.sin(x * 0.01) * 50 + x * 0.15);
    for (let x = W + 20; x >= -20; x -= 20) c.lineTo(x, 360 + Math.sin(x * 0.01) * 50 + x * 0.15);
    c.closePath(); c.fillStyle = '#ff6d00'; c.fill();
    for (let i = 0; i < 18; i++) {
      const x = ((i * 50 + t * 25) % (W + 40)) - 20;
      const y = 330 + Math.sin(x * 0.01) * 50 + x * 0.15;
      el(c, x, y, 18, 6, 'rgba(255,235,59,' + (0.5 + 0.4 * Math.sin(t * 4 + i)) + ')');
      el(c, x + 20, y + 14, 10, 4, 'rgba(62,39,35,.6)');
    }
    // um caracol a passar muito longe, para comparar a velocidade
    texto(c, '🐌', 120, 450, 40, '#000');
    texto(c, 'devagarinho...', 330, 455, 26, '#ffe0b2');
  };

  // 5. a lava arrefece e fica rocha, camada a camada
  cenas.camadas = function (c, t, W, H) {
    ceu(c, W, '#a1d9f7', '#e9f7ff', 440);
    c.fillStyle = '#9ccc65'; c.fillRect(0, 440, W, 60);
    const n = 1 + Math.floor((t * 0.8) % 5);
    for (let i = 0; i < n; i++) {
      const w = 520 - i * 90, h = 60;
      const y = 450 - i * 60;
      const ultima = i === n - 1;
      poli(c, [400 - w / 2, y, 400 - w / 2 + 50, y - h, 400 + w / 2 - 50, y - h, 400 + w / 2, y], ultima ? '#ff7b00' : ['#5d4037', '#4e342e', '#6d4c41', '#3e2723', '#5d4037'][i]);
      if (ultima) {
        c.save(); c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5);
        poli(c, [400 - w / 2 + 20, y - 8, 400 - w / 2 + 60, y - h + 8, 400 + w / 2 - 60, y - h + 8, 400 + w / 2 - 20, y - 8], '#ffd54f');
        c.restore();
      }
    }
    texto(c, '🔥 → 🪨', 640, 100, 40, '#000');
  };

  // 6. fumo e cinza; vulcanólogos com fato prateado avisam as pessoas
  cenas.cientistas = function (c, t, W, H) {
    ceu(c, W, '#b0bec5', '#eceff1', 400);
    c.fillStyle = '#8d8d7a'; c.fillRect(0, 400, W, 100);
    vulcao(c, 620, 410, 400, 260, t, { lava: 0.5, fumo: 7, cinza: true });
    // fatos prateados a brilhar
    vulcanologo(c, 200, 470, 1.6, t, { bracoD: 1.4 + Math.sin(t * 2) * 0.1 });
    capacete(c, 200, 470 - 104 * 1.6 - 14, 1.6, '#e0e0e0');
    brilho(c, 175, 380, 12, t, 1); brilho(c, 225, 330, 10, t, 2);
    vulcanologo(c, 330, 470, 1.4, t + 1, { bracoE: 2.2 + Math.sin(t * 5) * 0.3 });
    capacete(c, 330, 470 - 104 * 1.4 - 12, 1.4, '#e0e0e0');
    // um tablet com o desenho do vulcão
    caixa(c, 370, 330, 80, 60, 8, '#263238');
    traco(c, [380, 380, 410, 345, 440, 380], '#ff7043', 3);
    balao(c, 'Vamos todos para longe!', 330, 210, 20, suave(t - 0.5));
    // o carro das pessoas a afastar-se, em segurança
    const cx = 40 - ((t * 30) % 140);
    texto(c, '🚙', 90 + cx, 440, 40, '#000');
  };

  // 7. vulcões famosos: Etna e Fuji
  cenas.famosos = function (c, t, W, H) {
    ceu(c, W, '#ffd6a5', '#fff1e0', 400);
    c.fillStyle = '#a5d6a7'; c.fillRect(0, 400, W, 100);
    // o Fuji com neve e cerejeiras
    vulcao(c, 210, 420, 380, 220, t, { cor: '#5c6bc0', cor2: '#3f51b5', neve: true });
    for (let i = 0; i < 5; i++) { circ(c, 60 + i * 70, 400, 18, '#f8bbd0'); c.fillStyle = '#6d4c41'; c.fillRect(57 + i * 70, 405, 6, 20); }
    // o Etna a deitar um fiozinho de fumo
    vulcao(c, 590, 420, 360, 200, t, { cor: '#6d4c41', cor2: '#5d4037', fumo: 4, lava: 0.25 });
    caixa(c, 120, 440, 180, 42, 10, '#ffffff'); texto(c, 'Fuji — Japão', 210, 461, 20, '#2b2118');
    caixa(c, 495, 440, 190, 42, 10, '#ffffff'); texto(c, 'Etna — Itália', 590, 461, 20, '#2b2118');
  };

  // 8. Havai: a lava chega ao mar e faz shhhh
  cenas.havai = function (c, t, W, H) {
    ceu(c, W, '#ff9a8b', '#ffd3a5', 300);
    mar(c, W, 330, H, t, '#1e88e5');
    // a terra preta a entrar no mar
    poli(c, [0, 250, 380, 290, 470, 340, 480, 500, 0, 500], '#3e2723');
    // lava a cair na água
    c.strokeStyle = '#ff6d00'; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(150, 270); c.quadraticCurveTo(350, 280, 460, 345); c.stroke();
    c.strokeStyle = '#ffd54f'; c.lineWidth = 5; c.stroke();
    // vapor
    for (let i = 0; i < 9; i++) {
      const k = (t * 0.5 + i / 9) % 1;
      circ(c, 470 + Math.sin(i) * 30 + k * 40, 330 - k * 220, 14 + k * 36, 'rgba(255,255,255,' + (0.85 - k * 0.8) + ')');
    }
    texto(c, 'SHHHHH!', 650, 150 + Math.sin(t * 4) * 4, 40, '#ffffff');
    // palmeira simples
    traco(c, [80, 260, 90, 170], '#6d4c41', 8);
    for (let i = 0; i < 5; i++) { c.save(); c.translate(90, 170); c.rotate(-2.6 + i * 0.55 + Math.sin(t * 1.5) * 0.05); el(c, 30, 0, 32, 8, '#43a047'); c.restore(); }
  };

  // 9. um vulcão debaixo do mar faz uma ilha nova
  cenas.ilha = function (c, t, W, H) {
    ceu(c, W, '#8fd3ff', '#d6f1ff', 200);
    nuvem(c, 120, 70, 1); nuvem(c, 600, 90, 0.8);
    mar(c, W, 200, H, t, '#29b6f6');
    const k = (t * 0.25) % 1.4;
    const cresce = suave(k);
    const h = 60 + cresce * 200;
    // o vulcão a crescer lá do fundo
    poli(c, [400 - 260, 500, 400 - 40, 500 - h, 400 + 40, 500 - h, 400 + 260, 500], '#5d4037');
    el(c, 400, 500 - h, 40, 10, '#ff7b00');
    for (let i = 0; i < 5; i++) {
      const b = (t * 0.7 + i / 5) % 1;
      circ(c, 400 + Math.sin(i * 3) * 20, 500 - h - b * 120, 5 + b * 4, 'rgba(255,255,255,' + (1 - b) + ')');
    }
    if (h > 230) {
      texto(c, 'Uma ilha nova!', 400, 120, 40, '#2b2118');
      for (let i = 0; i < 5; i++) X.brilho(c, 300 + i * 50, 170, 10, t, i);
    }
    texto(c, '🐠', 150 + Math.sin(t) * 40, 420, 34, '#000'); texto(c, '🐟', 650 - Math.sin(t * 0.8) * 40, 360, 34, '#000');
  };

  // 10. as nove ilhas dos Açores
  cenas.acores = function (c, t, W, H) {
    mar(c, W, 0, H, t, '#4fb3e8');
    // as ilhas, mais ou menos onde estão
    const ilhas = [
      ['Flores', 80, 150, 30, 20], ['Corvo', 100, 90, 14, 10],
      ['Faial', 290, 250, 30, 20], ['Pico', 380, 270, 60, 18], ['São Jorge', 380, 200, 70, 12],
      ['Graciosa', 360, 120, 22, 14], ['Terceira', 500, 160, 42, 24],
      ['São Miguel', 650, 330, 90, 22], ['Santa Maria', 700, 430, 26, 18]
    ];
    ilhas.forEach(function (il, i) {
      const p = suave(t * 1.4 - i * 0.25);
      if (p <= 0) return;
      el(c, il[1], il[2], il[3] * p, il[4] * p, '#66bb6a');
      el(c, il[1] - il[3] * 0.2 * p, il[2] - il[4] * 0.2 * p, il[3] * 0.5 * p, il[4] * 0.45 * p, '#43a047');
      if (il[0] === 'Pico') poli(c, [il[1] - 24 * p, il[2] - 4, il[1], il[2] - 50 * p, il[1] + 24 * p, il[2] - 4], '#5d4037');
      c.save(); c.globalAlpha = p; texto(c, il[0], il[1], il[2] + il[4] + 18, 18, '#0d2b4a'); c.restore();
    });
    caixa(c, 20, 420, 300, 60, 14, 'rgba(255,255,255,.85)');
    texto(c, '9 ilhas, 9 vulcões 🌋', 170, 450, 24, '#2b2118');
  };

  // 11. Capelinhos (1957) e a montanha do Pico
  cenas.capelinhos = function (c, t, W, H) {
    ceu(c, W, '#a8dcff', '#e6f6ff', 300);
    mar(c, W, 300, H, t);
    // o Pico ao fundo, o mais alto de Portugal
    vulcao(c, 600, 310, 360, 230, t, { cor: '#546e7a', cor2: '#455a64', neve: true });
    caixa(c, 520, 30, 170, 40, 10, '#ffffff'); texto(c, 'Pico 2351 m', 605, 50, 20, '#2b2118');
    // o farol dos Capelinhos e a terra nova ao lado
    poli(c, [0, 300, 230, 300, 280, 330, 0, 340], '#7cb342');
    poli(c, [160, 320, 300, 300, 370, 330, 220, 345], '#3e2723');
    caixa(c, 120, 200, 30, 110, 4, '#f5f5f5'); caixa(c, 114, 190, 42, 16, 4, '#c62828');
    circ(c, 135, 182, 9, 'rgba(255,240,150,' + (0.5 + 0.5 * Math.sin(t * 3)) + ')');
    texto(c, 'terra nova!', 280, 365, 22, '#ffffff');
    caixa(c, 30, 410, 230, 50, 12, '#ffffff'); texto(c, 'Capelinhos 1957', 145, 435, 22, '#2b2118');
  };

  // 12. Furnas: cozido na terra e águas quentes
  cenas.furnas = function (c, t, W, H) {
    ceu(c, W, '#bfe6ff', '#effaff', 260);
    c.fillStyle = '#7cb342'; c.fillRect(0, 250, W, 250);
    for (let i = 0; i < 9; i++) hortensia(c, 30 + i * 90, 290, 1.5, i);
    // a panela a sair da terra quente
    c.fillStyle = '#a1887f'; c.fillRect(120, 360, 260, 120);
    const sobe = suave(t / 2) * 60;
    caixa(c, 190, 400 - sobe, 120, 70, 10, '#546e7a');
    c.fillStyle = '#37474f'; c.fillRect(180, 396 - sobe, 140, 10);
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.6 + i / 4) % 1;
      circ(c, 220 + i * 20, 380 - sobe - k * 80, 8 + k * 14, 'rgba(255,255,255,' + (0.8 - k * 0.8) + ')');
    }
    X.pessoa(c, 80, 480, 1.3, { roupa: '#f4a261', bracoD: 1.2 });
    texto(c, '😋', 400, 330, 40, '#000');
    // a piscina de água quente e cor de laranja
    el(c, 620, 430, 150, 50, '#d2913d');
    el(c, 620, 425, 130, 40, '#e8a95a');
    for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; circ(c, 560 + i * 40, 410 - k * 60, 10 + k * 10, 'rgba(255,255,255,' + (0.6 - k * 0.6) + ')'); }
    X.pessoa(c, 620, 460, 0.9, { roupa: '#ef476f', bracoE: 2.5, bracoD: 2.5 + Math.sin(t * 4) * 0.2 });
  };

  // 13. vulcões fazem terra nova e solo bom
  cenas.fim = function (c, t, W, H) {
    ceu(c, W, '#ffe29f', '#ffa99f', 330);
    c.fillStyle = '#8bc34a'; c.fillRect(0, 330, W, 170);
    vulcao(c, 400, 340, 420, 240, t, { cor: '#6d8f4e', cor2: '#5b7a40', fumo: 3, cara: true });
    // campos, vinha e vacas nos Açores
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#7cb342' : '#9ccc65'; c.fillRect(i * 140, 380, 130, 40); }
    for (let i = 0; i < 12; i++) traco(c, [20 + i * 30, 470, 20 + i * 30, 440], '#5d4037', 3), circ(c, 20 + i * 30, 438, 7, '#6a1b9a');
    vaca(c, 560, 480, 1.1, t); vaca(c, 700, 470, 0.9, t + 2);
    caixa(c, 230, 30, 340, 60, 16, 'rgba(255,255,255,.85)');
    texto(c, 'E tu, Isaac? 🌋', 400, 60, 28, '#2b2118');
  };

  G.registaHistoria({
    id: 'vulcoes',
    titulo: 'Os Vulcões',
    subtitulo: 'Montanhas de fogo que fazem ilhas novas',
    ic: '🌋',
    cor: '#f28c38',
    capa: cenas.capa,
    paginas: [
      { texto: 'Sabias que a Terra, lá muito no fundo, é quentíssima? Tão quente que as rochas derretem e ficam moles, como chocolate derretido.', cena: cenas.terra },
      { texto: 'A essa rocha derretida chama-se magma. O magma está debaixo do chão e, às vezes, procura um caminho para subir.', cena: cenas.magma },
      { texto: 'Quando o magma sai cá para fora, passa a chamar-se lava. E a montanha por onde ela sai é um vulcão!', cena: cenas.vulcao },
      { texto: 'A lava é cor de laranja e muito, muito quente. Desce a montanha devagarinho, como um rio de fogo.', cena: cenas.rio },
      { texto: 'Quando a lava arrefece, fica dura e escura: volta a ser rocha! Assim, camada a camada, o vulcão fica cada vez mais alto.', cena: cenas.camadas },
      { texto: 'Os vulcões também deitam fumo e cinza. Os vulcanólogos estudam os vulcões, às vezes com fatos prateados, e avisam as pessoas para irem para longe. Assim ficam todos em segurança.', cena: cenas.cientistas },
      { texto: 'Há vulcões muito famosos. O monte Fuji, no Japão, tem neve no cimo. O Etna, em Itália, é o maior vulcão ativo da Europa.', cena: cenas.famosos },
      { texto: 'No Havai, a lava corre até ao mar. Quando toca na água faz shhhh, sai muito vapor, e a ilha fica um bocadinho maior!', cena: cenas.havai },
      { texto: 'Alguns vulcões nascem no fundo do mar. A lava amontoa-se, amontoa-se, até sair da água. E nasce uma ilha nova!', cena: cenas.ilha },
      { texto: 'Foi assim que nasceram as ilhas dos Açores, em Portugal. São nove ilhas, e todas vieram de vulcões, no meio do oceano Atlântico.', cena: cenas.acores },
      { texto: 'Em 1957, nos Açores, o vulcão dos Capelinhos nasceu no mar e a ilha do Faial ficou maior. E na ilha do Pico está a montanha mais alta de Portugal, que é um vulcão!', cena: cenas.capelinhos },
      { texto: 'Nas Furnas, em São Miguel, o chão é tão quente que se faz um cozido enterrado na terra! E há piscinas de água quentinha.', cena: cenas.furnas },
      { texto: 'Os vulcões são fortes e poderosos, mas também fazem terra nova e chão bom para plantar. E tu, Isaac, gostavas de ver um vulcão?', cena: cenas.fim }
    ]
  });
})();
