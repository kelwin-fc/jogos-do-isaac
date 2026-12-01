/* HISTÓRIA: A Laika, a cadela que foi ao espaço. Pedido do Isaac (2026-12-01). História
   verdadeira (Sputnik 2, 3 de novembro de 1957). Que ela não voltou conta-se com carinho,
   sem pormenores tristes; depois dela vieram a Belka e a Strelka, que voltaram, e o Gagarin.
   Usa as ajudas de G.HX (js/historias/ajudas.js). */
(function () {
  const X = G.HX, TAU = X.TAU;
  const { cl, suave, acaso, circ, el, poli, traco, caixa, texto, ceu, estrelas, brilho, nuvem, coracao, balao } = X;

  /* A cadela, vista de lado a olhar para a direita. x,y = patas; com s=1 mede ~90 px de
     comprido. o.cor (corpo), o.mancha, o.capacete, o.sentada, o.feliz (abana mais a cauda),
     o.arnes (o fatinho), o.dir (-1 olha para a esquerda). */
  function cadela(c, x, y, s, t, o) {
    o = o || {};
    const cor = o.cor || '#fbf3e4', mancha = o.mancha || '#8a5a34';
    c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
    const ab = Math.sin(t * (o.feliz ? 14 : 6)) * (o.feliz ? 0.6 : 0.3);
    // cauda enroladinha a abanar
    c.save(); c.translate(-36, o.sentada ? -18 : -38); c.rotate(-0.9 + ab);
    c.strokeStyle = cor; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -22, 8, -26); c.stroke();
    c.restore();
    // patas
    c.fillStyle = cor;
    if (o.sentada) {
      el(c, -18, -16, 22, 18, cor);
      c.fillRect(8, -30, 8, 30); c.fillRect(20, -30, 8, 30);
      el(c, -10, -3, 14, 5, cor);
    } else {
      const p = o.anda ? Math.sin(t * 10) * 5 : 0;
      c.fillRect(-30 + p, -26, 8, 26); c.fillRect(-18 - p, -26, 8, 26);
      c.fillRect(14 - p, -26, 8, 26); c.fillRect(26 + p, -26, 8, 26);
    }
    // corpo
    el(c, o.sentada ? -4 : 0, o.sentada ? -34 : -38, o.sentada ? 26 : 40, 18, cor);
    if (o.arnes) {
      c.save(); c.beginPath(); c.ellipse(o.sentada ? -4 : 0, o.sentada ? -34 : -38, o.sentada ? 26 : 40, 18, 0, 0, TAU); c.clip();
      c.fillStyle = o.arnes; c.fillRect(-14, -60, 30, 44);
      c.restore();
    }
    el(c, -12, o.sentada ? -42 : -46, 12, 8, mancha);
    // cabeça
    const hx = o.sentada ? 22 : 36, hy = o.sentada ? -62 : -58;
    el(c, hx, hy, 17, 15, cor);
    el(c, hx + 16, hy + 5, 11, 8, cor);                     // focinho
    el(c, hx - 2, hy - 2, 10, 11, mancha);                  // mancha à volta do olho
    poli(c, [hx - 12, hy - 8, hx - 4, hy - 30, hx + 2, hy - 10], mancha); // orelha em pé
    poli(c, [hx + 2, hy - 10, hx + 10, hy - 28, hx + 12, hy - 8], mancha);
    circ(c, hx + 1, hy - 3, 3, '#1b1b1b'); circ(c, hx + 2, hy - 4, 1, '#ffffff');
    circ(c, hx + 26, hy + 2, 3.5, '#1b1b1b');
    c.strokeStyle = '#5a3a22'; c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath(); c.arc(hx + 18, hy + 8, 5, 0.2, Math.PI - 0.6); c.stroke();
    if (o.lingua) el(c, hx + 18, hy + 14, 3, 4, '#ff7a8a');
    if (o.capacete) {
      c.beginPath(); c.arc(hx + 4, hy - 2, 32, 0, TAU);
      c.fillStyle = 'rgba(190,230,255,.25)'; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.arc(hx - 4, hy - 12, 18, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
    }
    c.restore();
  }

  function terra(c, x, y, r, t) {
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#6ec6ff'); g.addColorStop(1, '#1e5fa8');
    circ(c, x, y, r * 1.08, 'rgba(120,190,255,.25)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    for (let i = 0; i < 6; i++) {
      const fx = x - r * 1.6 + ((i * r * 0.62 + t * r * 0.08) % (r * 3.4));
      el(c, fx, y - r * 0.4 + acaso(i) * r * 0.9, r * (0.18 + acaso(i + 3) * 0.16), r * (0.12 + acaso(i + 9) * 0.14), '#4caf50', acaso(i + 4));
    }
    for (let i = 0; i < 5; i++) {
      const fx = x - r * 1.4 + ((i * r * 0.8 + t * r * 0.14) % (r * 3));
      el(c, fx, y - r * 0.6 + acaso(i + 20) * r * 1.2, r * 0.22, r * 0.06, 'rgba(255,255,255,.75)');
    }
    c.restore();
  }

  // o Sputnik 2: um cone com antenas (x,y = centro)
  function sputnik(c, x, y, s, t, janela) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 0.7) * 0.08);
    c.strokeStyle = '#cfd8dc'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) { const a = Math.PI * 0.6 + i * 0.25; c.beginPath(); c.moveTo(-20, 30); c.lineTo(-20 + Math.cos(a) * 90, 30 + Math.sin(a) * 50); c.stroke(); }
    poli(c, [-34, 40, 34, 40, 14, -50, -14, -50], '#b0bec5');
    poli(c, [0, 40, 34, 40, 14, -50, 0, -50], '#90a4ae');
    circ(c, 0, -52, 10, '#cfd8dc');
    c.fillStyle = '#78909c'; c.fillRect(-36, 0, 72, 6); c.fillRect(-30, -24, 60, 5);
    caixa(c, -40, 40, 80, 20, 6, '#c62828');
    if (janela) { circ(c, 0, 22, 12, '#263238'); circ(c, 0, 22, 9, 'rgba(130,200,255,.6)'); }
    c.restore();
  }

  // foguetão (x,y = base); fogo de 0 a 1
  function foguetao(c, x, y, s, t, fogo) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (fogo > 0) {
      for (let i = 0; i < 5; i++) {
        const f = fogo * (60 + 20 * Math.sin(t * 20 + i * 2));
        el(c, -14 + i * 7, 10 + f * 0.5, 9, f * 0.6, i % 2 ? 'rgba(255,183,3,.85)' : 'rgba(255,90,40,.8)');
      }
      el(c, 0, 14, 14, fogo * 30, '#fff3b0');
    }
    poli(c, [-28, 0, -44, 20, -24, 10], '#c62828'); poli(c, [28, 0, 44, 20, 24, 10], '#c62828');
    caixa(c, -24, -170, 48, 175, 10, '#eceff1');
    c.fillStyle = '#cfd8dc'; c.fillRect(-24, -110, 48, 6); c.fillRect(-24, -50, 48, 6);
    poli(c, [-24, -165, 24, -165, 0, -220], '#c62828');
    circ(c, 0, -135, 10, '#263238'); circ(c, 0, -135, 7, 'rgba(130,200,255,.7)');
    c.restore();
  }

  function fumo(c, x, y, t, n, larg) {
    for (let i = 0; i < n; i++) {
      const k = (t * 0.6 + i / n) % 1;
      circ(c, x + (acaso(i) - 0.5) * larg * (0.4 + k), y - k * 10 + 10, 18 + k * 40, 'rgba(235,235,235,' + (0.8 - k * 0.6) + ')');
    }
  }

  function cientista(c, x, y, s, t, o) {
    o = o || {};
    return X.pessoa(c, x, y, s, Object.assign({ bata: true, roupa: '#5d7fa3', calcas: '#3d4a5c', bob: Math.sin(t * 2 + x) * 1.2 }, o));
  }

  const cenas = {};

  cenas.capa = function (c, t, W, H) {
    ceu(c, W, '#050a24', '#1b2a5c', H);
    estrelas(c, W, H, 70, t);
    terra(c, 640, 560, 260, t);
    const sx = 330 + Math.sin(t * 0.6) * 20, sy = 210 + Math.cos(t * 0.8) * 10;
    sputnik(c, sx, sy, 1.4, t, false);
    cadela(c, 260, 330 + Math.sin(t * 1.4) * 8, 1.6, t, { capacete: true, feliz: true, arnes: '#c62828' });
    for (let i = 0; i < 8; i++) brilho(c, acaso(i + 5) * W, acaso(i + 11) * 260, 10, t, i);
  };

  // 1. ninguém tinha ido ao espaço
  cenas.pergunta = function (c, t, W, H) {
    ceu(c, W, '#0d1b4c', '#3d5a9e', 340);
    estrelas(c, W, 300, 40, t);
    circ(c, 650, 90, 40, '#f5f3ce'); circ(c, 664, 82, 34, '#3a4f8a');
    c.fillStyle = '#2f4f2f'; c.fillRect(0, 340, W, 160);
    c.fillStyle = '#3b6b3b'; c.beginPath(); c.moveTo(0, 360); c.quadraticCurveTo(400, 320, 800, 360); c.lineTo(800, 500); c.lineTo(0, 500); c.fill();
    // duas pessoas a olhar para cima, a apontar
    X.pessoa(c, 300, 450, 1.3, { roupa: '#8d6e63', bracoD: 2.6 + Math.sin(t * 2) * 0.1, bob: 0 });
    X.pessoa(c, 390, 450, 1.1, { roupa: '#c0392b', penteado: 'comprido', cabelo: '#6d4c41', bracoE: 0.3 });
    // pontos de interrogação a flutuar
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.3 + i / 3) % 1;
      c.save(); c.globalAlpha = Math.sin(k * Math.PI);
      texto(c, '?', 470 + i * 70, 260 - k * 120, 54, '#ffd166');
      c.restore();
    }
  };

  // 2. Laika nas ruas de Moscovo
  cenas.rua = function (c, t, W, H) {
    ceu(c, W, '#b3d4ee', '#e7eef5', 300);
    // prédios e uma cúpula colorida ao longe
    const pr = ['#c9b79c', '#b0a08a', '#d8c7a8', '#a9927a', '#c4b3a0'];
    for (let i = 0; i < 6; i++) {
      const h = 140 + acaso(i) * 100, x = i * 140 - 20;
      c.fillStyle = pr[i % 5]; c.fillRect(x, 320 - h, 120, h);
      c.fillStyle = 'rgba(255,240,180,.8)';
      for (let j = 0; j < 3; j++) for (let k = 0; k < Math.floor(h / 40); k++) c.fillRect(x + 14 + j * 36, 330 - h + 14 + k * 36, 18, 20);
    }
    c.fillStyle = '#e15b4f'; c.fillRect(540, 150, 30, 70);
    el(c, 555, 150, 22, 26, '#3aa17e'); poli(c, [548, 130, 562, 130, 555, 100], '#ffd700');
    // neve no chão
    c.fillStyle = '#f4f7fb'; c.fillRect(0, 320, W, 180);
    c.fillStyle = '#dfe6ee'; c.fillRect(0, 320, W, 10);
    for (let i = 0; i < 40; i++) {
      const fx = (acaso(i) * W + Math.sin(t + i) * 20) % W, fy = (acaso(i + 40) * 500 + t * 30) % 500;
      circ(c, fx, fy, 2.5, 'rgba(255,255,255,.9)');
    }
    const ax = 180 + ((t * 40) % 460);
    cadela(c, ax, 440, 1.6, t, { anda: true, feliz: true });
    coracao(c, ax + 70, 340 + Math.sin(t * 3) * 6, 1.2, '#ff6b8b');
  };

  // 3. os cientistas escolhem a Laika
  cenas.escolha = function (c, t, W, H) {
    c.fillStyle = '#e8eef3'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#cfd8dc'; c.fillRect(0, 380, W, 120);
    caixa(c, 520, 60, 220, 140, 8, '#ffffff');
    c.strokeStyle = '#90a4ae'; c.lineWidth = 2; G.gfx.rr(c, 520, 60, 220, 140, 8); c.stroke();
    traco(c, [540, 170, 590, 130, 630, 150, 700, 90], '#2a9d8f', 4);
    // três cadelas: a do meio está calminha
    cadela(c, 150, 440, 1.1, t + 1, { cor: '#d9b48c', mancha: '#6d4c41', feliz: true });
    cadela(c, 330, 440, 1.3, t * 0.4, { sentada: true });
    cadela(c, 500, 440, 1.0, t + 2, { cor: '#555', mancha: '#222', feliz: true, dir: -1 });
    const m = cientista(c, 640, 460, 1.5, t, { penteado: 'careca', cabelo: '#9e9e9e', oculos: '#333', bracoE: 1.2 + Math.sin(t * 2) * 0.1 });
    for (let i = 0; i < 3; i++) brilho(c, 300 + i * 40, 300 + Math.sin(i) * 10, 10, t, i);
    balao(c, 'Muito calma!', 640, 270, 22, suave(t - 0.6));
  };

  // 4. o treino: a caixa pequenina e a comida em gelatina
  cenas.treino = function (c, t, W, H) {
    c.fillStyle = '#f1ece2'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#d7ccc8'; c.fillRect(0, 390, W, 110);
    // caixa de treino com janelinha
    caixa(c, 150, 210, 260, 190, 18, '#90a4ae');
    caixa(c, 170, 230, 220, 150, 12, '#eceff1');
    cadela(c, 280, 380, 1.3, t, { sentada: true, arnes: '#c62828' });
    caixa(c, 150, 210, 260, 22, 8, '#78909c');
    // comida em gelatina a tremer
    const tr = Math.sin(t * 9) * 3;
    caixa(c, 500, 340, 120, 30, 8, '#bdbdbd');
    c.save(); c.translate(560, 340); c.scale(1 + tr * 0.01, 1 - tr * 0.01);
    caixa(c, -44, -50, 88, 50, 18, 'rgba(255,170,90,.85)');
    el(c, -14, -36, 10, 5, 'rgba(255,255,255,.5)');
    c.restore();
    texto(c, '🥣', 560, 410, 40, '#000');
    for (let i = 0; i < 3; i++) brilho(c, 520 + i * 40, 270 + i * 8, 9, t, i);
  };

  // 5. a nave Sputnik 2 por dentro
  cenas.nave = function (c, t, W, H) {
    c.fillStyle = '#263238'; c.fillRect(0, 0, W, H);
    // corte da nave: o cone com o lugar da Laika
    poli(c, [200, 470, 600, 470, 480, 40, 320, 40], '#b0bec5');
    poli(c, [230, 450, 570, 450, 460, 70, 340, 70], '#eceff1');
    c.fillStyle = '#cfd8dc'; c.fillRect(250, 300, 300, 6);
    // cabine almofadada
    caixa(c, 280, 320, 240, 120, 30, '#ffcc80');
    for (let i = 0; i < 4; i++) circ(c, 310 + i * 60, 380, 5, '#f4a261');
    cadela(c, 400, 430, 1.25, t, { sentada: true, arnes: '#c62828' });
    // ar, comida e luzinhas
    caixa(c, 330, 150, 140, 90, 10, '#90a4ae');
    for (let i = 0; i < 5; i++) circ(c, 350 + i * 25, 175, 6, Math.sin(t * 4 + i) > 0 ? '#66bb6a' : '#2e7d32');
    for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; circ(c, 360 + i * 40, 230 - k * 40, 6 + k * 6, 'rgba(200,240,255,' + (0.7 - k * 0.7) + ')'); }
    texto(c, '💨', 130, 200, 40, '#000'); texto(c, '🥣', 670, 200, 40, '#000'); texto(c, '🛏️', 130, 360, 40, '#000');
  };

  // 6. a partida do foguetão
  cenas.partida = function (c, t, W, H) {
    const sobe = Math.max(0, t - 1.2);
    ceu(c, W, '#1e3c72', '#ffb385', 420);
    estrelas(c, W, 200, 20, t);
    c.fillStyle = '#5d4037'; c.fillRect(0, 420, W, 80);
    // torre de lançamento
    c.strokeStyle = '#ff7043'; c.lineWidth = 6;
    c.strokeRect(470, 160, 50, 260);
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(470, 160 + i * 32); c.lineTo(520, 192 + i * 32); c.stroke(); }
    const y = 420 - sobe * sobe * 60;
    fumo(c, 400, 430, t, 10, 300 * cl(t, 0, 1));
    foguetao(c, 400, y, 1.4, t, cl(t / 1.2, 0.2, 1));
    if (t < 1.2) texto(c, String(3 - Math.floor(t / 0.4)), 640, 140, 80, '#ffd166');
    else texto(c, 'Lá vai!', 640, 140, 54, '#ffd166');
  };

  // 7. à volta da Terra
  cenas.orbita = function (c, t, W, H) {
    ceu(c, W, '#030616', '#0c1638', H);
    estrelas(c, W, H, 80, t, 7);
    terra(c, 400, 280, 150, t);
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([8, 10]); c.lineWidth = 2;
    c.beginPath(); c.ellipse(400, 280, 300, 150, -0.15, 0, TAU); c.stroke(); c.setLineDash([]);
    const a = t * 0.6;
    const sx = 400 + Math.cos(a) * 300, sy = 280 + Math.sin(a) * 150 * Math.cos(0.15) - Math.cos(a) * 300 * Math.sin(0.15);
    // atrás da Terra fica escondido
    if (Math.sin(a) > -0.2 || Math.abs(Math.cos(a)) > 0.55) {
      sputnik(c, sx, sy, 0.6, t, true);
    }
  };

  // 8. a Laika ficou no espaço: estrela que brilha
  cenas.estrela = function (c, t, W, H) {
    ceu(c, W, '#0a1030', '#2c3e7a', H);
    estrelas(c, W, H, 60, t, 3);
    terra(c, 160, 560, 220, t);
    const p = suave(t / 3);
    // a estrela da Laika a brilhar com suavidade
    const g = c.createRadialGradient(560, 170, 4, 560, 170, 120);
    g.addColorStop(0, 'rgba(255,240,180,.9)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = g; c.beginPath(); c.arc(560, 170, 120, 0, TAU); c.fill();
    G.gfx.star(c, 560, 170, 34 + Math.sin(t * 2) * 3, '#fff3b0', t * 0.3);
    c.save(); c.globalAlpha = p * 0.8;
    cadela(c, 520, 330, 1.2, t * 0.5, { sentada: true, cor: 'rgba(255,250,235,1)', mancha: '#c9a27a' });
    c.restore();
    coracao(c, 610, 270 + Math.sin(t * 2) * 6, 1.5, '#ff8fab');
  };

  // 9. os cientistas aprendem a fazer naves que voltam
  cenas.aprender = function (c, t, W, H) {
    c.fillStyle = '#e3f2fd'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#bbdefb'; c.fillRect(0, 400, W, 100);
    // quadro com o desenho de uma cápsula com paraquedas
    caixa(c, 120, 40, 380, 250, 10, '#2e4d3a');
    c.strokeStyle = '#ffffff'; c.lineWidth = 3;
    const dy = (t * 30) % 120;
    c.beginPath(); c.arc(310, 90 + dy, 50, Math.PI, TAU); c.stroke();
    c.beginPath(); c.moveTo(260, 90 + dy); c.lineTo(300, 150 + dy); c.moveTo(360, 90 + dy); c.lineTo(320, 150 + dy); c.stroke();
    c.beginPath(); c.arc(310, 165 + dy, 18, 0, TAU); c.stroke();
    traco(c, [150, 270, 470, 270], '#ffffff', 3);
    texto(c, '⬇', 430, 110, 40, '#ffd166');
    cientista(c, 600, 470, 1.6, t, { penteado: 'comprido', cabelo: '#4e342e', bracoE: 1.6 + Math.sin(t * 3) * 0.2 });
    cientista(c, 720, 470, 1.4, t + 1, { penteado: 'risca', cabelo: '#212121', oculos: '#333' });
    texto(c, '💡', 640, 220 + Math.sin(t * 3) * 6, 46, '#000');
  };

  // 10. Belka e Strelka voltam!
  cenas.voltam = function (c, t, W, H) {
    ceu(c, W, '#87ceeb', '#d8f1ff', 380);
    nuvem(c, 80, 80, 1.2); nuvem(c, 560, 60, 1);
    c.fillStyle = '#8bc34a'; c.fillRect(0, 380, W, 120);
    const desce = suave(t / 2.5);
    const cy = 60 + desce * 270;
    // paraquedas listrado
    c.fillStyle = '#ff7043';
    c.beginPath(); c.arc(400, cy - 70, 80, Math.PI, TAU); c.fill();
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(400, cy - 70); c.arc(400, cy - 70, 80, Math.PI + i * 0.785, Math.PI + i * 0.785 + 0.39); c.fill(); }
    c.strokeStyle = '#555'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(320, cy - 70); c.lineTo(385, cy); c.moveTo(480, cy - 70); c.lineTo(415, cy); c.stroke();
    circ(c, 400, cy + 18, 26, '#b0bec5');
    if (desce > 0.98) {
      cadela(c, 290, 440, 1.2, t, { feliz: true, lingua: true, dir: -1 });
      cadela(c, 520, 440, 1.2, t + 0.5, { feliz: true, lingua: true, cor: '#ffffff', mancha: '#a1887f' });
      for (let i = 0; i < 6; i++) brilho(c, 200 + i * 80, 300 + Math.sin(i * 2) * 30, 12, t, i, '#ffd166');
      texto(c, 'Belka', 290, 470, 22, '#2b2118'); texto(c, 'Strelka', 520, 470, 22, '#2b2118');
    }
  };

  // 11. Yuri Gagarin, a primeira pessoa no espaço
  cenas.gagarin = function (c, t, W, H) {
    ceu(c, W, '#050a24', '#14224e', H);
    estrelas(c, W, H, 60, t, 9);
    terra(c, 650, 520, 250, t);
    // o cosmonauta com fato laranja e capacete branco
    c.save(); c.translate(300, 260 + Math.sin(t * 1.2) * 10); c.rotate(Math.sin(t * 0.8) * 0.1);
    caixa(c, -40, -20, 80, 100, 26, '#ff8f00');
    caixa(c, -60, -10, 24, 70, 12, '#ff8f00'); caixa(c, 36, -10, 24, 70, 12, '#ff8f00');
    caixa(c, -34, 74, 28, 46, 10, '#ff8f00'); caixa(c, 6, 74, 28, 46, 10, '#ff8f00');
    circ(c, 0, -50, 46, '#fafafa');
    circ(c, 0, -46, 32, '#f2c9a5');
    circ(c, -10, -50, 3, '#1b1b1b'); circ(c, 10, -50, 3, '#1b1b1b');
    c.strokeStyle = '#7a3a22'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, -40, 12, 0.2, Math.PI - 0.2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(0, -46, 36, 0, TAU); c.stroke();
    caixa(c, -20, 10, 40, 22, 6, '#eceff1');
    texto(c, 'CCCP', 0, 21, 12, '#c62828');
    c.restore();
    texto(c, '1961', 600, 80, 50, '#ffd166');
  };

  // 12. a estátua e o obrigado
  cenas.heroina = function (c, t, W, H) {
    ceu(c, W, '#ffcf8a', '#ffe9c9', 400);
    c.fillStyle = '#b0a18e'; c.fillRect(0, 400, W, 100);
    // pedestal com foguetão e a Laika em cima
    caixa(c, 330, 330, 140, 80, 6, '#8d8d8d');
    poli(c, [370, 330, 430, 330, 400, 120], '#9e9e9e');
    poli(c, [400, 330, 430, 330, 400, 120], '#858585');
    cadela(c, 395, 150, 1.0, 0, { cor: '#a8a8a8', mancha: '#8a8a8a' });
    texto(c, 'LAIKA', 400, 372, 28, '#fff8e1');
    // flores e crianças a acenar
    for (let i = 0; i < 7; i++) { const fx = 300 + i * 30; traco(c, [fx, 410, fx, 395], '#2e7d32', 3); circ(c, fx, 392, 7, ['#e63946', '#ffb703', '#ff8fab'][i % 3]); }
    X.pessoa(c, 180, 480, 1.2, { roupa: '#43aa8b', bracoD: 2.4 + Math.sin(t * 6) * 0.4 });
    X.pessoa(c, 620, 480, 1.1, { roupa: '#f3722c', penteado: 'comprido', cabelo: '#f4d35e', bracoE: 2.4 + Math.sin(t * 6 + 1) * 0.4 });
    for (let i = 0; i < 5; i++) coracao(c, 250 + i * 80, 100 + Math.sin(t * 2 + i) * 12, 1.3, '#ff6b8b');
    balao(c, 'Obrigado, Laika!', 180, 330, 22, suave(t - 0.5));
  };

  G.registaHistoria({
    id: 'laika',
    titulo: 'A Laika no Espaço',
    subtitulo: 'A história verdadeira da cadela que foi ao espaço',
    ic: '🐕',
    cor: '#7fa7e8',
    capa: cenas.capa,
    paginas: [
      { texto: 'Há muitos anos, em 1957, ainda ninguém tinha ido ao espaço. Os cientistas perguntavam: será que um ser vivo consegue estar lá em cima?', cena: cenas.pergunta },
      { texto: 'Em Moscovo, uma cidade grande e muito fria, vivia uma cadela pequenina que andava pelas ruas. Era meiga e calma. Chamava-se Laika.', cena: cenas.rua },
      { texto: 'Os cientistas escolheram cadelas da rua, porque eram fortes e aguentavam o frio. A Laika era a mais tranquila de todas.', cena: cenas.escolha },
      { texto: 'A Laika treinou durante semanas. Aprendeu a ficar quietinha numa caixa pequena e a comer uma comida especial, em gelatina.', cena: cenas.treino },
      { texto: 'A nave chamava-se Sputnik 2. Tinha um lugar só para ela, almofadado, com ar para respirar e comida.', cena: cenas.nave },
      { texto: 'No dia 3 de novembro de 1957, o foguetão acendeu os motores. Fogo, fumo e... lá foi! Para cima, para cima, até ao espaço!', cena: cenas.partida },
      { texto: 'A Laika foi o primeiro animal a dar voltas à Terra, lá no espaço. Lá de cima, a Terra parece uma bola azul e branca.', cena: cenas.orbita },
      { texto: 'Naquele tempo, os cientistas ainda não sabiam fazer naves que voltassem. Por isso a Laika ficou lá em cima e não voltou para casa. Muitas pessoas ficaram tristes e gostam muito dela.', cena: cenas.estrela },
      { texto: 'Mas, graças à Laika, os cientistas aprenderam muito. E depois aprenderam a fazer naves que voltam à Terra, com paraquedas.', cena: cenas.aprender },
      { texto: 'Em 1960, duas cadelas, a Belka e a Strelka, foram ao espaço e voltaram as duas, sãs e salvas! Mais tarde, a Strelka até teve cachorrinhos.', cena: cenas.voltam },
      { texto: 'E em 1961 foi a primeira pessoa ao espaço: Yuri Gagarin. Deu uma volta à Terra e voltou para casa a sorrir.', cena: cenas.gagarin },
      { texto: 'A Laika é lembrada como uma heroína. Em Moscovo há uma estátua dela, em cima de um foguetão. Obrigado, Laika! E tu, Isaac, gostavas de ir ao espaço?', cena: cenas.heroina }
    ]
  });
})();
