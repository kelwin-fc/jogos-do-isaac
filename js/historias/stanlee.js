/* HISTÓRIA: Stan Lee e a banda desenhada da Marvel. Pedido do Isaac (2026-12-01): "um conto
   sobre a Marvel e se calhar o Stan Lee". Factos: como se faz uma BD (argumento, lápis,
   tinta, letras, cor, impressão); Stanley Lieber nasceu em Nova Iorque em 1922; com 17 anos
   entrou na editora que viria a ser a Marvel (enchia tinteiros, ia buscar o almoço); criou
   heróis com Jack Kirby (Quarteto Fantástico, Hulk, Thor, X-Men) e Steve Ditko (Homem-Aranha
   em 1962, Doutor Estranho); o "método Marvel"; "Excelsior!"; as pequenas aparições nos
   filmes (carteiro, barbeiro, guarda); viveu até aos 95 anos.
   DESENHOS SÓ ORIGINAIS: nenhum herói nem logótipo da Marvel é desenhado. Há quadradinhos
   genéricos, um lápis, heróis inventados com cores nossas e um senhor de óculos e bigode
   (sem copiar fotografias). Usa as ajudas de G.HX (js/historias/ajudas.js). */
(function () {
  const X = G.HX, TAU = X.TAU;
  const { cl, suave, acaso, circ, el, poli, traco, caixa, texto, ceu, estrelas, brilho, nuvem, coracao, balao, pum } = X;

  // o Stan: óculos grandes escurinhos, bigode e cabelo grisalhos, sempre a sorrir
  function stan(c, x, y, s, t, o) {
    return X.pessoa(c, x, y, s, Object.assign({
      roupa: '#3d5a80', calcas: '#2b2d42', penteado: 'risca', cabelo: '#d9d9d9',
      oculos: '#2b2118', lentes: 'rgba(120,90,60,.45)', bigode: '#cfcfcf', gravata: '#c0392b',
      bob: Math.sin(t * 2) * 1.2
    }, o || {}));
  }
  function stanNovo(c, x, y, s, t, o) {
    return X.pessoa(c, x, y, s, Object.assign({
      roupa: '#f4f1de', calcas: '#3d405b', penteado: 'risca', cabelo: '#3b2a1e', gravata: '#2a9d8f',
      bob: Math.sin(t * 2) * 1.2
    }, o || {}));
  }

  /* Herói inventado (não é nenhum herói a sério): capa, máscara nos olhos e uma estrela no
     peito. o.cor, o.capa, o.voa */
  function heroi(c, x, y, s, t, o) {
    o = o || {};
    const capa = o.capa || '#e63946', cor = o.cor || '#457b9d';
    c.save(); c.translate(x, y); c.scale(s, s);
    if (o.voa) c.rotate(-0.25);
    const on = Math.sin(t * 6) * 6;
    poli(c, [-16, -86, 16, -86, 30 + on, -8, -30 - on, -8], capa);
    c.restore();
    const m = X.pessoa(c, x, y, s, { roupa: cor, calcas: cor, pele: o.pele || '#f2c9a5', cabelo: o.cabelo || '#2b2118', bracoD: o.bracoD == null ? 2.8 : o.bracoD, bracoE: o.bracoE == null ? 0.4 : o.bracoE, bob: Math.sin(t * 3) * 1.5 });
    c.save(); c.translate(x, y); c.scale(s, s);
    G.gfx.star(c, 0, -66, 9, '#ffd166', 0);
    // máscara nos olhos
    c.fillStyle = o.mascara || '#1d3557';
    c.beginPath(); c.ellipse(-6, -105, 7, 5, 0, 0, TAU); c.ellipse(6, -105, 7, 5, 0, 0, TAU); c.fill();
    circ(c, -6, -105, 2, '#ffffff'); circ(c, 6, -105, 2, '#ffffff');
    c.restore();
    return m;
  }

  // página de BD com quadradinhos (x,y,w,h); n = quantos já estão prontos (0..6)
  function paginaBD(c, x, y, w, h, n, t, modo) {
    caixa(c, x, y, w, h, 6, '#fffdf5');
    c.strokeStyle = '#d6cfc0'; c.lineWidth = 2; G.gfx.rr(c, x, y, w, h, 6); c.stroke();
    const q = [[0, 0, 0.55, 0.32], [0.58, 0, 0.42, 0.32], [0, 0.35, 0.36, 0.3], [0.39, 0.35, 0.61, 0.3], [0, 0.68, 0.62, 0.32], [0.65, 0.68, 0.35, 0.32]];
    const pad = 10, iw = w - pad * 2, ih = h - pad * 2;
    q.forEach(function (r, i) {
      if (i >= n) return;
      const qx = x + pad + r[0] * iw, qy = y + pad + r[1] * ih, qw = r[2] * iw, qh = r[3] * ih;
      const cores = modo === 'cor';
      if (cores) caixa(c, qx, qy, qw, qh, 3, ['#bde0fe', '#ffd6a5', '#caffbf', '#ffadad', '#fdffb6', '#a0c4ff'][i]);
      c.strokeStyle = modo === 'lapis' ? '#9e9e9e' : '#2b2118'; c.lineWidth = modo === 'lapis' ? 1.5 : 3;
      c.strokeRect(qx, qy, qw, qh);
      // bonecos simples lá dentro
      const bx = qx + qw * 0.5, by = qy + qh * 0.8, k = Math.min(qw, qh) / 90;
      c.strokeStyle = modo === 'lapis' ? '#9e9e9e' : '#2b2118';
      c.lineWidth = modo === 'lapis' ? 1.5 : 2.5;
      c.beginPath(); c.arc(bx, by - 46 * k, 9 * k, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(bx, by - 37 * k); c.lineTo(bx, by - 14 * k); c.lineTo(bx - 8 * k, by); c.moveTo(bx, by - 14 * k); c.lineTo(bx + 8 * k, by);
      c.moveTo(bx - 12 * k, by - 30 * k); c.lineTo(bx + 12 * k, by - 34 * k - (i % 2) * 8 * k); c.stroke();
      if (i % 3 === 1) {
        if (modo === 'cor' || modo === 'letras') pum(c, qx + qw * 0.25, qy + qh * 0.3, 18 * k + 6, '', '#ffd166', t, i);
      }
      if ((modo === 'letras' || modo === 'cor') && i % 2 === 0) {
        caixa(c, qx + qw * 0.55, qy + 6, qw * 0.4, qh * 0.28, 8, '#ffffff');
        c.strokeStyle = '#2b2118'; c.lineWidth = 1.5; G.gfx.rr(c, qx + qw * 0.55, qy + 6, qw * 0.4, qh * 0.28, 8); c.stroke();
        traco(c, [qx + qw * 0.6, qy + 6 + qh * 0.1, qx + qw * 0.88, qy + 6 + qh * 0.1], '#2b2118', 1.5);
        traco(c, [qx + qw * 0.6, qy + 6 + qh * 0.18, qx + qw * 0.8, qy + 6 + qh * 0.18], '#2b2118', 1.5);
      }
    });
  }

  // lápis (ponta em x,y)
  function lapis(c, x, y, s, ang) {
    c.save(); c.translate(x, y); c.rotate(ang || -0.8); c.scale(s, s);
    poli(c, [0, 0, 10, -18, -10, -18], '#f3d2a2'); poli(c, [0, 0, 4, -7, -4, -7], '#2b2118');
    caixa(c, -10, -118, 20, 100, 2, '#ffbe0b');
    c.fillStyle = '#e09f00'; c.fillRect(-3, -118, 6, 100);
    caixa(c, -10, -132, 20, 14, 3, '#c0c0c0'); caixa(c, -10, -146, 20, 16, 5, '#ff8fab');
    c.restore();
  }
  function pincel(c, x, y, s, ang, cor) {
    c.save(); c.translate(x, y); c.rotate(ang || -0.8); c.scale(s, s);
    el(c, 0, -10, 7, 14, cor || '#2b2118');
    c.fillStyle = '#c0c0c0'; c.fillRect(-6, -30, 12, 10);
    caixa(c, -4, -120, 8, 92, 3, '#8d5a2b');
    c.restore();
  }
  function mesa(c, x, y, w) {
    poli(c, [x, y, x + w, y, x + w - 30, y + 26, x + 30, y + 26], '#a1785a');
    c.fillStyle = '#7a563d'; c.fillRect(x + 40, y + 26, 12, 120); c.fillRect(x + w - 52, y + 26, 12, 120);
  }
  function cidade(c, W, ate, t, noite) {
    const cores = noite ? ['#2b2d42', '#3d405b', '#22223b'] : ['#9aa5b1', '#b8c1cc', '#7d8a99'];
    for (let i = 0; i < 12; i++) {
      const h = 120 + acaso(i + 3) * 200, w = 50 + acaso(i + 8) * 40, x = i * 70 - 10;
      c.fillStyle = cores[i % 3]; c.fillRect(x, ate - h, w, h);
      c.fillStyle = noite ? 'rgba(255,230,140,.85)' : 'rgba(255,255,255,.5)';
      for (let j = 0; j < Math.floor(h / 26); j++) for (let k = 0; k < 2; k++) {
        if (acaso(i * 31 + j * 7 + k) > 0.45) c.fillRect(x + 8 + k * (w / 2 - 4), ate - h + 10 + j * 26, 10, 12);
      }
    }
  }

  const cenas = {};

  cenas.capa = function (c, t, W, H) {
    ceu(c, W, '#ffcb77', '#fef9ef', H);
    // raios de BD atrás
    c.save(); c.translate(400, 250);
    for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); poli(c, [0, 0, 700, -60, 700, 60], i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(255,140,90,.18)'); }
    c.restore();
    paginaBD(c, 470, 70, 280, 380, 6, t, 'cor');
    stan(c, 260, 470, 2.4, t, { bracoD: 1.6 + Math.sin(t * 2) * 0.15 });
    lapis(c, 380, 250, 0.9, -0.5 + Math.sin(t * 2) * 0.1);
    pum(c, 120, 100, 60, 'UAU!', '#ffd166', t, 2);
    for (let i = 0; i < 6; i++) brilho(c, acaso(i + 3) * W, acaso(i + 9) * 200 + 20, 10, t, i);
  };

  // 1. começa com uma ideia e um argumento
  cenas.ideia = function (c, t, W, H) {
    c.fillStyle = '#f6efe2'; c.fillRect(0, 0, W, H);
    mesa(c, 120, 330, 560);
    // máquina de escrever e folha
    caixa(c, 290, 260, 220, 80, 12, '#4a4e69');
    for (let i = 0; i < 8; i++) circ(c, 312 + i * 25, 320, 7, Math.sin(t * 12 + i * 2) > 0.7 ? '#ffd166' : '#f2e9e4');
    const sobe = (t * 12) % 60;
    caixa(c, 330, 180 - sobe * 0.5, 140, 90 + sobe * 0.5, 4, '#ffffff');
    for (let i = 0; i < 5; i++) traco(c, [345, 195 + i * 14 - sobe * 0.5, 345 + 50 + acaso(i) * 60, 195 + i * 14 - sobe * 0.5], '#9e9e9e', 2);
    // a lâmpada da ideia
    const p = 0.5 + 0.5 * Math.sin(t * 3);
    const g = c.createRadialGradient(620, 120, 4, 620, 120, 90);
    g.addColorStop(0, 'rgba(255,230,120,' + (0.5 + p * 0.5) + ')'); g.addColorStop(1, 'rgba(255,230,120,0)');
    c.fillStyle = g; c.beginPath(); c.arc(620, 120, 90, 0, TAU); c.fill();
    texto(c, '💡', 620, 120, 70, '#000');
    texto(c, '1, 2, 3...', 160, 120, 34, '#2b2118');
  };

  // 2. a lápis, depois a tinta
  cenas.lapis = function (c, t, W, H) {
    c.fillStyle = '#efe6d6'; c.fillRect(0, 0, W, H);
    const k = (t * 0.6) % 2;
    paginaBD(c, 60, 50, 300, 400, 6, t, 'lapis');
    paginaBD(c, 440, 50, 300, 400, Math.min(6, Math.floor(k * 4)), t, 'tinta');
    lapis(c, 240, 300 + Math.sin(t * 6) * 10, 1, -0.6 + Math.sin(t * 4) * 0.1);
    pincel(c, 600, 250 + Math.sin(t * 5) * 30, 1, -0.5);
    texto(c, '✏️ lápis', 210, 475, 24, '#2b2118');
    texto(c, '🖌️ tinta', 590, 475, 24, '#2b2118');
  };

  // 3. letras, cores e a impressão
  cenas.impressao = function (c, t, W, H) {
    c.fillStyle = '#dfe7ef'; c.fillRect(0, 0, W, H);
    paginaBD(c, 50, 60, 230, 320, 6, t, 'letras');
    paginaBD(c, 300, 60, 230, 320, 6, t, 'cor');
    // a máquina de imprimir a cuspir revistas
    caixa(c, 560, 230, 200, 140, 14, '#6c757d');
    for (let i = 0; i < 3; i++) { c.save(); c.translate(600 + i * 60, 300); c.rotate(t * 3 + i); c.fillStyle = '#adb5bd'; c.fillRect(-14, -3, 28, 6); c.fillRect(-3, -14, 6, 28); c.restore(); }
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.5 + i / 4) % 1;
      c.save(); c.translate(560 - k * 200, 400 + Math.sin(k * Math.PI) * -30); c.rotate(-0.2 + k * 0.4);
      caixa(c, -30, -40, 60, 80, 4, ['#ffadad', '#bde0fe', '#caffbf', '#fdffb6'][i]);
      c.strokeStyle = '#2b2118'; c.lineWidth = 2; c.strokeRect(-24, -34, 48, 30);
      c.restore();
    }
    texto(c, '📚', 690, 150, 50, '#000');
  };

  // 4. Nova Iorque, 1922: o menino Stanley adorava ler
  cenas.menino = function (c, t, W, H) {
    ceu(c, W, '#a8dadc', '#f1faee', 380);
    cidade(c, W, 380, t, false);
    c.fillStyle = '#6c757d'; c.fillRect(0, 380, W, 120);
    // o menino sentado num degrau a ler
    caixa(c, 260, 400, 280, 30, 4, '#8d6e63');
    X.pessoa(c, 400, 430, 1.6, { roupa: '#e9c46a', calcas: '#264653', cabelo: '#3b2a1e', penteado: 'risca', bracoE: 1.0, bracoD: 1.0, bob: Math.sin(t * 2) });
    // o livro aberto
    c.save(); c.translate(400, 352); c.scale(0.8, 0.8);
    poli(c, [-50, 0, 0, 8, 0, -40, -50, -48], '#ffffff'); poli(c, [50, 0, 0, 8, 0, -40, 50, -48], '#f8f9fa');
    c.strokeStyle = '#c0392b'; c.lineWidth = 3; c.beginPath(); c.moveTo(-50, 0); c.lineTo(0, 8); c.lineTo(50, 0); c.stroke();
    c.restore();
    for (let i = 0; i < 5; i++) brilho(c, 330 + i * 35, 230 - Math.sin(t * 2 + i) * 20, 10, t, i, '#ffd166');
    texto(c, '1922', 680, 440, 40, '#ffffff');
  };

  // 5. com 17 anos: tinteiros e almoços, e depois escrever
  cenas.trabalho = function (c, t, W, H) {
    c.fillStyle = '#f2e8cf'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#bc6c25'; c.fillRect(0, 400, W, 100);
    // desenhadores atrás das mesas
    X.pessoa(c, 140, 420, 1.2, { roupa: '#606c38', cabelo: '#2b2118', bracoD: 1.4 + Math.sin(t * 7) * 0.15 });
    X.pessoa(c, 660, 420, 1.2, { roupa: '#283618', cabelo: '#6d4c41', penteado: 'comprido', bracoE: 1.4 + Math.sin(t * 6) * 0.15 });
    mesa(c, 40, 320, 300); mesa(c, 460, 320, 300);
    caixa(c, 90, 300, 70, 20, 3, '#ffffff'); caixa(c, 610, 300, 70, 20, 3, '#ffffff');
    // tinteiros na mesa
    for (let i = 0; i < 3; i++) caixa(c, 230 + i * 30, 300, 20, 22, 4, '#1b263b');
    // o jovem Stan a correr com o almoço
    const x = 300 + Math.sin(t * 1.2) * 120;
    const m = stanNovo(c, x, 470, 1.6, t, { bracoD: 1.3, bracoE: 1.3 });
    texto(c, '🥪', m.d.x + 14, m.d.y - 12, 34, '#000');
    texto(c, '🖋️', m.e.x - 14, m.e.y - 12, 30, '#000');
    texto(c, '17', 720, 80, 50, '#bc6c25');
  };

  // 6. a editora passou a chamar-se Marvel; ele escrevia e outros desenhavam
  cenas.editora = function (c, t, W, H) {
    ceu(c, W, '#cdeffd', '#f5fbff', 400);
    cidade(c, W, 400, t, false);
    c.fillStyle = '#adb5bd'; c.fillRect(0, 400, W, 100);
    // o edifício da editora, com uma tabuleta que diz "MARVEL" em letras simples (não é o logótipo)
    c.fillStyle = '#e9ecef'; c.fillRect(260, 120, 280, 280);
    c.fillStyle = '#ced4da'; for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) c.fillRect(285 + k * 64, 140 + j * 55, 40, 34);
    caixa(c, 300, 340, 200, 50, 10, '#ffffff');
    c.strokeStyle = '#2b2118'; c.lineWidth = 3; G.gfx.rr(c, 300, 340, 200, 50, 10); c.stroke();
    texto(c, 'Marvel', 400, 366, 30, '#2b2118');
    // revistas a voar de lá para fora
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.3 + i / 5) % 1;
      c.save(); c.translate(400 + Math.cos(i * 1.3) * k * 330, 200 - Math.sin(k * Math.PI) * 120 + k * 40); c.rotate(k * 3 + i);
      caixa(c, -18, -24, 36, 48, 3, ['#ffadad', '#bde0fe', '#caffbf', '#fdffb6', '#ffc6ff'][i]);
      c.restore();
    }
  };

  // 7. Jack Kirby: desenhos com muita força
  cenas.kirby = function (c, t, W, H) {
    c.fillStyle = '#fff1d0'; c.fillRect(0, 0, W, H);
    // um desenhador (genérico) a desenhar com muita energia, atrás da mesa
    X.pessoa(c, 220, 440, 1.4, { roupa: '#f4f1de', calcas: '#3d405b', cabelo: '#2b2118', penteado: 'curto', bracoD: 1.2 + Math.sin(t * 8) * 0.25, bob: 0 });
    mesa(c, 60, 330, 360);
    caixa(c, 200, 310, 120, 20, 3, '#ffffff');
    stan(c, 420, 470, 1.5, t, { bracoE: 2.4 + Math.sin(t * 3) * 0.2 });
    // a página com heróis inventados e explosões de energia
    paginaBD(c, 500, 40, 260, 260, 0, t, 'cor');
    c.save(); G.gfx.rr(c, 500, 40, 260, 260, 6); c.clip();
    c.save(); c.translate(630, 170);
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); poli(c, [0, 0, 220, -14, 220, 14], i % 2 ? '#ffd166' : '#ff8fab'); }
    c.restore();
    heroi(c, 590, 290, 1.1, t, { cor: '#2a9d8f', capa: '#e76f51' });
    heroi(c, 690, 290, 1.0, t + 1, { cor: '#6d597a', capa: '#ffb703', bracoD: 0.4, bracoE: 2.8 });
    c.restore();
    for (let i = 0; i < 4; i++) circ(c, 540 + i * 50, 370 + Math.sin(t * 4 + i) * 10, 8, '#ff7b00');
    pum(c, 640, 400, 46, 'BUM!', '#ffd166', t, 1);
  };

  // 8. Steve Ditko e o herói do bairro, em 1962
  cenas.ditko = function (c, t, W, H) {
    ceu(c, W, '#14213d', '#3a506b', 400);
    estrelas(c, W, 200, 30, t);
    cidade(c, W, 420, t, true);
    c.fillStyle = '#22223b'; c.fillRect(0, 420, W, 80);
    // um herói inventado a saltar de prédio em prédio
    const k = (t * 0.4) % 1;
    const hx = 100 + k * 600, hy = 260 - Math.sin(k * Math.PI) * 140;
    heroi(c, hx, hy, 0.9, t, { cor: '#4361ee', capa: '#f72585', mascara: '#3a0ca3', voa: true, bracoD: 2.9, bracoE: 2.9 });
    // o desenhador (genérico), com um caderno, a imaginar
    X.pessoa(c, 690, 490, 1.3, { roupa: '#8d99ae', calcas: '#2b2d42', cabelo: '#3b2a1e', penteado: 'risca', bracoE: 1.1 });
    caixa(c, 600, 390, 60, 44, 4, '#ffffff');
    texto(c, '1962', 110, 80, 44, '#ffd166');
  };

  // 9. trabalho em equipa: a ideia, os desenhos, os balões
  cenas.equipa = function (c, t, W, H) {
    c.fillStyle = '#fef6e4'; c.fillRect(0, 0, W, H);
    const passo = Math.floor(t / 1.6) % 4;
    // 1: a ideia
    caixa(c, 30, 60, 220, 260, 16, passo === 0 ? '#ffe8a3' : '#ffffff');
    stan(c, 140, 300, 1.2, t, { bracoD: 2.4 });
    texto(c, '💡', 200, 110, 40, '#000');
    // 2: os desenhos
    caixa(c, 290, 60, 220, 260, 16, passo === 1 ? '#ffe8a3' : '#ffffff');
    X.pessoa(c, 360, 300, 1.2, { roupa: '#f4f1de', cabelo: '#2b2118', bracoD: 1.3 + Math.sin(t * 8) * 0.2 });
    paginaBD(c, 400, 120, 90, 120, 6, t, 'tinta');
    // 3: os balões
    caixa(c, 550, 60, 220, 260, 16, passo === 2 ? '#ffe8a3' : '#ffffff');
    paginaBD(c, 590, 90, 140, 200, 6, t, 'letras');
    // setas
    texto(c, '➜', 270, 190, 36, '#2b2118'); texto(c, '➜', 530, 190, 36, '#2b2118');
    // 4: todos contentes
    if (passo === 3) for (let i = 0; i < 8; i++) brilho(c, 100 + i * 90, 380 + Math.sin(i) * 20, 14, t, i, '#ffd166');
    texto(c, '🤝', 400, 420, 60, '#000');
  };

  // 10. heróis com problemas normais, como os trabalhos da escola
  cenas.normais = function (c, t, W, H) {
    c.fillStyle = '#e9f5db'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#b5c99a'; c.fillRect(0, 400, W, 100);
    // um quarto: secretária com cadernos
    mesa(c, 240, 320, 360);
    caixa(c, 320, 290, 80, 30, 3, '#ffffff'); caixa(c, 420, 285, 70, 35, 3, '#ffadad');
    lapis(c, 470, 300, 0.4, -1.2);
    heroi(c, 300, 420, 1.3, t, { cor: '#4cc9f0', capa: '#7209b7', bracoD: 1.1, bracoE: 0.5 });
    // pensamentos: escola, dinheiro, saudades
    const p = ['📚', '🪙', '💭', '🏫'];
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.35 + i / 4) % 1;
      c.save(); c.globalAlpha = Math.sin(k * Math.PI);
      texto(c, p[i], 340 + Math.sin(i * 2) * 80, 220 - k * 160, 40, '#000');
      c.restore();
    }
    texto(c, '😅', 520, 160, 50, '#000');
  };

  // 11. Excelsior! Sempre mais para cima!
  cenas.excelsior = function (c, t, W, H) {
    ceu(c, W, '#4cc9f0', '#caf0f8', H);
    nuvem(c, 80, 380, 1.6); nuvem(c, 560, 420, 1.4); nuvem(c, 300, 300, 1);
    // uma escada que sobe até às estrelas
    for (let i = 0; i < 8; i++) caixa(c, 120 + i * 70, 440 - i * 45, 80, 18, 4, '#ffffff');
    const k = (t * 0.25) % 1, i = Math.floor(k * 8);
    stan(c, 160 + i * 70, 440 - i * 45, 1.0, t, { bracoD: 2.8 });
    G.gfx.star(c, 720, 80, 34 + Math.sin(t * 3) * 3, '#ffd166', t);
    caixa(c, 220, 30, 360, 70, 18, '#ffffff');
    c.strokeStyle = '#2b2118'; c.lineWidth = 3; G.gfx.rr(c, 220, 30, 360, 70, 18); c.stroke();
    texto(c, 'Excelsior! ⬆', 400, 65, 40, '#e63946');
  };

  // 12. as aparições nos filmes: encontra o senhor dos óculos!
  cenas.cameo = function (c, t, W, H) {
    c.fillStyle = '#1b1b2f'; c.fillRect(0, 0, W, H);
    // o ecrã do cinema
    caixa(c, 60, 30, 680, 320, 10, '#fefae0');
    c.save(); G.gfx.rr(c, 60, 30, 680, 320, 10); c.clip();
    const cena = Math.floor(t / 2.2) % 3;
    if (cena === 0) {
      // carteiro com saco de cartas
      ceu(c, 800, '#bde0fe', '#e9f5ff', 350); c.fillStyle = '#adb5bd'; c.fillRect(0, 290, 800, 60);
      const m = stan(c, 400, 330, 1.9, t, { roupa: '#1d4e89', bracoD: 0.9 });
      caixa(c, m.d.x - 10, m.d.y - 10, 50, 40, 6, '#8d5a2b'); texto(c, '✉️', 470, 150, 40, '#000');
    } else if (cena === 1) {
      // barbeiro com tesoura
      c.fillStyle = '#ffe5ec'; c.fillRect(0, 0, 800, 350);
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e63946' : '#ffffff'; c.fillRect(120, 60 + i * 30, 30, 30); }
      stan(c, 420, 340, 1.9, t, { roupa: '#ffffff', bracoD: 1.6 + Math.sin(t * 10) * 0.15 });
      texto(c, '✂️', 520, 160, 46, '#000');
    } else {
      // guarda com boné
      c.fillStyle = '#dee2e6'; c.fillRect(0, 0, 800, 350);
      stan(c, 400, 340, 1.9, t, { roupa: '#343a40', gravata: '#ffd166', bracoE: 2.2 + Math.sin(t * 6) * 0.3 });
      caixa(c, 370, 100, 60, 14, 6, '#212529');
      texto(c, '🔦', 500, 180, 40, '#000');
    }
    c.restore();
    // plateia
    for (let i = 0; i < 9; i++) { circ(c, 60 + i * 85, 450, 34, '#3a3a5a'); circ(c, 60 + i * 85, 400 + Math.sin(t * 3 + i) * 3, 20, '#4a4a6a'); }
    texto(c, '🍿', 720, 410, 40, '#000');
    balao(c, 'Olha o Stan!', 200, 390, 22, 0.6 + 0.4 * Math.sin(t * 2));
  };

  // 13. os heróis continuam; e tu, que herói inventavas?
  cenas.fim = function (c, t, W, H) {
    ceu(c, W, '#ffcb77', '#fff3e0', H);
    c.save(); c.translate(400, 260);
    for (let i = 0; i < 16; i++) { c.rotate(TAU / 16 + 0.002); poli(c, [0, 0, 700, -60, 700, 60], i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(255,140,90,.15)'); }
    c.restore();
    stan(c, 400, 450, 2.0, t, { bracoD: 2.8 + Math.sin(t * 5) * 0.2, bracoE: 0.3 });
    heroi(c, 170, 460, 1.4, t, { cor: '#2a9d8f', capa: '#e76f51' });
    heroi(c, 630, 460, 1.4, t + 1, { cor: '#6d597a', capa: '#ffb703', bracoD: 0.4, bracoE: 2.8 });
    // um lugar vazio para o herói do Isaac
    c.setLineDash([10, 8]); c.strokeStyle = '#2b2118'; c.lineWidth = 3;
    G.gfx.rr(c, 680, 50, 100, 140, 12); c.stroke(); c.setLineDash([]);
    texto(c, '?', 730, 120, 70, '#e63946');
    caixa(c, 30, 40, 300, 60, 16, 'rgba(255,255,255,.85)');
    texto(c, 'E tu, Isaac? ✏️', 180, 70, 28, '#2b2118');
  };

  G.registaHistoria({
    id: 'stanlee',
    titulo: 'Stan Lee e os Heróis',
    subtitulo: 'Como nascem os heróis da banda desenhada',
    ic: '✏️',
    cor: '#e85d75',
    capa: cenas.capa,
    paginas: [
      { texto: 'Sabes como se faz uma banda desenhada? Começa com uma ideia. Depois alguém escreve a história, quadradinho a quadradinho.', cena: cenas.ideia },
      { texto: 'Um desenhador desenha tudo a lápis. Depois passa-se tinta preta por cima, para os traços ficarem fortes.', cena: cenas.lapis },
      { texto: 'A seguir escrevem-se as palavras dentro dos balões e pinta-se tudo com cores. No fim, imprime-se em papel, para todos lerem!', cena: cenas.impressao },
      { texto: 'Em 1922, em Nova Iorque, nasceu um menino chamado Stanley. Adorava ler livros de aventuras. Mais tarde ficou conhecido como Stan Lee.', cena: cenas.menino },
      { texto: 'Com 17 anos, foi trabalhar para uma editora de banda desenhada. Ao início enchia os tinteiros e ia buscar o almoço. Depois começou a escrever histórias!', cena: cenas.trabalho },
      { texto: 'Essa editora, anos mais tarde, passou a chamar-se Marvel. O Stan Lee escrevia as histórias e outros artistas faziam os desenhos.', cena: cenas.editora },
      { texto: 'Um grande colega era o Jack Kirby, um desenhador com desenhos cheios de força. Juntos criaram o Quarteto Fantástico, o Hulk, o Thor e os X-Men.', cena: cenas.kirby },
      { texto: 'Com outro desenhador, o Steve Ditko, criou o Homem-Aranha, em 1962. E também o Doutor Estranho.', cena: cenas.ditko },
      { texto: 'O Stan contava a ideia, o desenhador fazia os desenhos, e depois o Stan escrevia o que cada um dizia nos balões. Trabalhavam em equipa!', cena: cenas.equipa },
      { texto: 'Os heróis do Stan Lee tinham superpoderes, mas também tinham problemas normais, como os trabalhos da escola. Por isso parecem nossos amigos.', cena: cenas.normais },
      { texto: 'Quando escrevia aos leitores, o Stan terminava com uma palavra especial: Excelsior! Quer dizer: sempre mais para cima!', cena: cenas.excelsior },
      { texto: 'Quando fizeram filmes com os seus heróis, o Stan Lee aparecia um bocadinho em muitos deles: de carteiro, de barbeiro, de guarda... Era uma brincadeira: encontra o Stan!', cena: cenas.cameo },
      { texto: 'O Stan Lee viveu até aos 95 anos. Os seus heróis continuam nos livros e nos filmes. E tu, Isaac, que herói é que inventavas?', cena: cenas.fim }
    ]
  });
})();
