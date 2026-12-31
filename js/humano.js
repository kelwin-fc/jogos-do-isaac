/* PESSOAS COMO AS DE VERDADE (o Isaac por voz, 2026-12-24: "podes pôr tipo mais de verdade. O que eu me referia
   era tipo eu. Tu já sabes como é que são os humanos, não sabes?").
   Um corpo com proporções de pessoa: pescoço, ombros, cintura, coxa e canela com joelho, braço e antebraço com
   cotovelo, mão com polegar, sapato, e uma cara com nariz, orelha, olhos e cabelo. Serve para qualquer jogo:

     G.humano(c, pose, estilo)   desenha virado para a direita, com os pés em (0,0); quem chama faz translate/scale
     G.humano.passo(f, k)        a pose de andar (k = 0.5) ou de correr (k = 1) na fase f

   pose: pa, da / pb, db = coxa e joelho da perna da frente / de trás (coxa: 0 = para baixo, negativo = para a frente)
         bA, eA / bB, eB = braço e cotovelo da frente / de trás (braço: 0 = para a frente, PI/2 = para baixo)
         incl = inclinação do corpo; chao = false deixa os pés onde caírem (no ar); estica = soco (braço maior)
         cabeca = inclinação da cabeça
   estilo: alt (altura), forte (0 magrinho .. 1.4 musculado), pele, camisola, manga ('curta' mostra o antebraço),
           calca, calcao (mostra a canela), sapato, bota, luva, cabelo, corte ('curto' | 'menino' | 'comprido' | null),
           mascara (cor: cabeça tapada), olhos (cor das lentes), fato (true: linhas dos músculos), saia,
           humor ('feliz' | 'zangado' | 'neutro'), peito(c, L), costas(c), cabeca(c), mao(c) = desenhos por cima */
(function () {
  const TAU = Math.PI * 2, HP = Math.PI / 2, cache = {};
  function tom(cor, k) {
    const q = cor + k; if (cache[q]) return cache[q];
    const n = parseInt(cor.slice(1), 16), f = function (v) { return Math.round(Math.max(0, Math.min(255, k > 1 ? v + (255 - v) * (k - 1) : v * k))); };
    return (cache[q] = 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')');
  }
  function redondo(c, x0, y0, x1, y1, cor) {   // sombreado de coisa redonda: claro de um lado, escuro do outro
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, tom(cor, 1.22)); g.addColorStop(0.35, cor); g.addColorStop(0.75, tom(cor, 0.78)); g.addColorStop(1, tom(cor, 0.6)); return g;
  }
  // um bocado de braço ou perna: grosso ao pé do corpo, com músculo, fino na articulação
  function membro(c, x, y, a, L, r0, rm, r1, cor) {
    c.save(); c.translate(x, y); c.rotate(a);
    const s = Math.cos(a) - Math.sin(a) * 0.6 >= 0 ? 1 : -1;
    c.fillStyle = redondo(c, 0, -rm * s, 0, rm * s, cor);
    c.beginPath(); c.moveTo(0, -r0); c.bezierCurveTo(L * 0.25, -rm * 1.12, L * 0.55, -rm, L, -r1);
    c.arc(L, 0, r1, -HP, HP); c.bezierCurveTo(L * 0.55, rm * 0.92, L * 0.25, rm, 0, r0); c.arc(0, 0, r0, HP, HP * 3); c.fill();
    c.restore();
    return [x + Math.cos(a) * L, y + Math.sin(a) * L];
  }
  function mao(c, p, a, r, cor) {
    c.save(); c.translate(p[0], p[1]); c.rotate(a);
    c.fillStyle = redondo(c, 0, -r, 0, r, cor);
    c.beginPath(); c.moveTo(-r * 0.7, -r * 0.7); c.quadraticCurveTo(r * 0.8, -r * 1.25, r * 1.75, -r * 0.5); c.quadraticCurveTo(r * 2, r * 0.7, r * 0.9, r * 0.95); c.quadraticCurveTo(0, r * 1.05, -r * 0.7, r * 0.7); c.closePath(); c.fill();
    c.strokeStyle = tom(cor, 0.62); c.lineWidth = r * 0.16; c.lineCap = 'round';
    c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(r * 0.95, (-0.42 + i * 0.42) * r); c.lineTo(r * 1.7, (-0.36 + i * 0.36) * r); } c.stroke();
    c.fillStyle = tom(cor, 1.08); c.beginPath(); c.ellipse(r * 0.45, -r * 0.62, r * 0.75, r * 0.34, 0.45, 0, TAU); c.fill();   // o polegar
    c.restore();
  }
  function pe(c, p, a, cor, k) {
    c.save(); c.translate(p[0], p[1]); c.rotate(a);
    c.fillStyle = redondo(c, 0, -4 * k, 0, 6 * k, cor);
    c.beginPath(); c.moveTo(-5 * k, -4 * k); c.quadraticCurveTo(0, -5.5 * k, 4.4 * k, -3.6 * k); c.quadraticCurveTo(8 * k, -0.4 * k, 13 * k, 0.4 * k); c.quadraticCurveTo(16 * k, 1.4 * k, 15.4 * k, 4 * k); c.lineTo(-6 * k, 4 * k); c.quadraticCurveTo(-7.4 * k, 0, -5 * k, -4 * k); c.fill();
    c.fillStyle = tom(cor, 0.45); c.fillRect(-6 * k, 3.2 * k, 21.4 * k, 1.8 * k);
    c.restore();
  }
  function contornoCabeca(c) {
    c.beginPath(); c.moveTo(-9.4, -1); c.bezierCurveTo(-10.4, -12.6, 8, -14.4, 9.2, -3.4); c.lineTo(9.3, 1);
    c.bezierCurveTo(9.4, 6, 7.6, 10.8, 4, 11.6); c.bezierCurveTo(-0.6, 11.8, -4.6, 8.6, -5.8, 4.4); c.bezierCurveTo(-8, 4, -9.2, 2, -9.4, -1); c.closePath();
  }
  function cabeca(c, e, t) {
    const cor = e.mascara || e.pele || '#e8b48c';
    if (!e.mascara && e.corte === 'comprido') { c.fillStyle = tom(e.cabelo, 0.72); c.beginPath(); c.moveTo(-6, -9); c.bezierCurveTo(-15, -4, -13, 12, -12, 20); c.quadraticCurveTo(-5, 23, 0, 18); c.lineTo(0, 0); c.closePath(); c.fill(); }
    contornoCabeca(c); c.fillStyle = redondo(c, 4, -13, -8, 10, cor); c.fill();
    if (e.mascara) {
      // a máscara: a costura ao meio, os riscos e as duas lentes
      c.save(); contornoCabeca(c); c.clip(); c.strokeStyle = tom(cor, 0.62); c.lineWidth = 0.8; c.beginPath(); c.moveTo(3, -13); c.quadraticCurveTo(8.4, -4, 7, 10); c.moveTo(-8.6, -5); c.quadraticCurveTo(0, -9.5, 8.6, -6); c.moveTo(-7.4, 3.6); c.quadraticCurveTo(0, 6.6, 9, 4); c.stroke(); c.restore();
      [[1.4, 1], [7.2, 0.72]].forEach(function (q, i) {
        c.save(); c.translate(q[0], -1.6); c.scale(q[1], 1); c.fillStyle = '#10141c'; c.beginPath(); c.moveTo(-4.6, -2.6); c.quadraticCurveTo(1, -3.4, 3.4, 1.6); c.quadraticCurveTo(-1.6, 4, -4.4, 1); c.closePath(); c.fill();
        c.fillStyle = e.olhos || '#ffffff'; c.beginPath(); c.moveTo(-3.6, -1.8); c.quadraticCurveTo(0.6, -2.4, 2.5, 1.3); c.quadraticCurveTo(-1.3, 3, -3.4, 0.7); c.closePath(); c.fill();
        if (!i) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-1.8, -0.7, 1, 0.6, 0.3, 0, TAU); c.fill(); } c.restore();
      });
    } else {
      const humor = e.humor || 'neutro', cria = (e.cab || 1) > 1.2, pisca = ((t || 0) + (e.alt || 0) * 0.037) % 3.7 < 0.12;
      c.fillStyle = tom(cor, 0.9); c.beginPath(); c.ellipse(-3.6, 1.2, 2, 3, -0.15, 0, TAU); c.fill(); c.strokeStyle = tom(cor, 0.66); c.lineWidth = 0.6; c.beginPath(); c.arc(-3.4, 1, 1.2, 1.6, 5); c.stroke();
      c.save(); if (cria) { c.translate(3.6, 1); c.scale(0.62, 0.7); }      // nas crianças é pequenino
      c.fillStyle = tom(cor, 1.06); c.beginPath(); c.moveTo(7.8, -2); c.quadraticCurveTo(9.6, 1, 11.6, 3); c.quadraticCurveTo(10.6, 4.6, 7.8, 4); c.closePath(); c.fill();   // o nariz
      c.strokeStyle = tom(cor, 0.68); c.lineWidth = 0.6; c.beginPath(); c.moveTo(8.4, 4.2); c.quadraticCurveTo(10.4, 4.8, 11.4, 3.2); c.stroke(); c.restore();
      [[2.8, 1], [7.5, 0.66]].forEach(function (q) {
        c.save(); c.translate(q[0], -0.6); c.scale(q[1] * (cria ? 1.12 : 1), cria ? 1.3 : 1);
        if (pisca) { c.strokeStyle = tom(cor, 0.5); c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2, 0.3); c.quadraticCurveTo(0, 1.2, 2, 0.3); c.stroke(); }
        else { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 2.2, 1.5, 0, 0, TAU); c.fill(); c.fillStyle = e.iris || '#5b3a21'; c.beginPath(); c.arc(0.6, 0, 1.25, 0, TAU); c.fill(); c.fillStyle = '#0c0c10'; c.beginPath(); c.arc(0.7, 0, 0.65, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(0.2, -0.8, 0.6, 0.6); c.strokeStyle = tom(cor, 0.42); c.lineWidth = 0.7; c.beginPath(); c.moveTo(-2.3, -0.2); c.quadraticCurveTo(0, -2.1, 2.3, -0.4); c.stroke(); }
        c.strokeStyle = tom(e.cabelo || '#4a2f1b', 0.8); c.lineWidth = cria ? 0.6 : 1; c.beginPath(); if (humor === 'zangado') { c.moveTo(-2.6, -3.9); c.lineTo(2.2, -2.4); } else { c.moveTo(-2.2, -3.2); c.quadraticCurveTo(0, -4.5, 2, -3.6); } c.stroke(); c.restore();
      });
      c.lineCap = 'round';
      if (humor === 'feliz') { c.fillStyle = '#7a2632'; c.beginPath(); c.moveTo(2.8, 6); c.quadraticCurveTo(6, 7, 8.4, 5.8); c.quadraticCurveTo(7, 9.4, 4.4, 8.6); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(4, 6.3, 3.6, 0.9); c.fillStyle = 'rgba(255,110,100,.22)'; c.beginPath(); c.arc(1.2, 4, 2, 0, TAU); c.fill(); }
      else { c.strokeStyle = '#8f3f3a'; c.lineWidth = 1; c.beginPath(); if (humor === 'zangado') { c.moveTo(3.8, 7.8); c.quadraticCurveTo(6, 6.4, 8, 7.6); } else { c.moveTo(3.4, 6.6); c.quadraticCurveTo(5.8, 8.4, 8.2, 6.4); } c.stroke(); }
      if (e.corte === 'menino') {      // cabelo de rapaz: rente dos lados, orelha à mostra e popa espetada
        c.fillStyle = tom(e.cabelo, 0.86); c.beginPath(); c.moveTo(-1.4, -6.4); c.quadraticCurveTo(-3.6, -4.6, -4.2, -1.8); c.quadraticCurveTo(-6.4, -1.4, -6.8, 1.6); c.quadraticCurveTo(-8.6, 2, -9.4, -0.8); c.bezierCurveTo(-10.6, -7, -7, -12, 0, -13); c.closePath(); c.fill();
        c.fillStyle = redondo(c, 2, -15, -8, 8, e.cabelo); c.beginPath(); c.moveTo(8.6, -6.4); c.lineTo(11.4, -10.6); c.lineTo(8.4, -10.4); c.lineTo(9.6, -15); c.lineTo(5.4, -13.2); c.lineTo(4.4, -17.4); c.lineTo(0.6, -14.2); c.lineTo(-2.6, -17); c.lineTo(-4.4, -13); c.lineTo(-8.4, -13.6); c.lineTo(-8, -9.8); c.quadraticCurveTo(-9.4, -7.6, -8.8, -5.6); c.quadraticCurveTo(-4, -8.4, 0, -7); c.quadraticCurveTo(4.6, -5.6, 8.6, -6.4); c.closePath(); c.fill();
        c.strokeStyle = tom(e.cabelo, 1.3); c.lineWidth = 0.6; c.beginPath(); c.moveTo(7.8, -8); c.lineTo(8.4, -12.6); c.moveTo(3.8, -8.4); c.lineTo(3.8, -14.6); c.moveTo(-1, -9); c.lineTo(-2.4, -14.4); c.moveTo(-5, -9); c.lineTo(-7, -12.4); c.stroke();
        if (humor !== 'zangado') { c.strokeStyle = tom(e.cabelo, 0.7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(0.4, -3.9); c.lineTo(4.8, -4.4); c.moveTo(6.4, -4.3); c.lineTo(8.9, -3.9); c.stroke(); }      // sobrancelhas direitas
      } else if (e.corte) {      // o cabelo, com madeixas
        c.fillStyle = redondo(c, 2, -15, -8, 6, e.cabelo); c.beginPath(); c.moveTo(8.8, -5.2); c.quadraticCurveTo(10.4, -13, 3, -14.4); c.bezierCurveTo(-8, -16.4, -13, -7, -10.4, 2.6); c.quadraticCurveTo(-8.6, 4.8, -6.4, 4.4); c.quadraticCurveTo(-6.4, 0.6, -4.4, -2.4); c.quadraticCurveTo(-2.4, -3.4, -1.6, -6.2); c.quadraticCurveTo(4, -5.2, 8.8, -8.2); c.closePath(); c.fill();
        c.strokeStyle = tom(e.cabelo, 1.3); c.lineWidth = 0.6; c.beginPath(); c.moveTo(6, -11.6); c.quadraticCurveTo(-1, -12.6, -5.4, -6.6); c.moveTo(3, -9); c.quadraticCurveTo(-4, -10, -7.6, -2); c.stroke();
      }
    }
    if (e.cabeca) e.cabeca(c);
  }

  function humano(c, p, e) {
    const k = (e.alt || 138) / 138, f = e.forte == null ? 0.3 : e.forte, g = 1 + f * 0.42, pele = e.pele || '#e8b48c';
    const COXA = 35, CANELA = 33, BR = 27, AN = 24, ombroX = 9 + f * 9, larg = 12 + f * 9.5, cint = 9.5 + f * 3.2, anca = 9.5 + f * 2.2;
    const manga = e.camisola || pele, mangaB = e.camisolaB || tomHex(manga, 0.72), calca = e.calca || '#33415c', calcaB = tomHex(calca, 0.72);
    c.save(); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
    // os pés assentam mesmo no chão, dobre as pernas como dobrar
    const incl = p.incl || 0, bacia = -71;
    const fim = function (a, d) { return Math.cos(a) * COXA + Math.cos(a + d) * CANELA; };
    let baixo = p.chao === false ? 0 : COXA + CANELA - Math.max(fim(p.pa || 0, p.da || 0), fim(p.pb || 0, p.db || 0));
    c.translate(0, baixo);
    const perna = function (x, a, d, cor, sap) {
      const j = [x - Math.sin(a) * COXA, bacia + Math.cos(a) * COXA], n = a + d, t = [j[0] - Math.sin(n) * CANELA, j[1] + Math.cos(n) * CANELA], corC = e.calcao || e.saia ? pele : cor;
      membro(c, j[0], j[1], n + HP, CANELA, 5.6 * g, 6.6 * g, 3.7 * g, e.bota ? sap : corC);
      membro(c, x, bacia, a + HP, COXA, 7.8 * g, 8.8 * g, 5.7 * g, e.saia ? pele : cor);
      if (e.bota) { c.save(); c.translate(j[0], j[1]); c.rotate(n); c.fillStyle = tom(sap, 1.25); c.fillRect(-6.6 * g, 8, 13.2 * g, 3.4); c.restore(); }
      pe(c, [t[0], t[1] - 1], p.chao === false ? n * 0.6 + 0.25 : Math.max(0, n) * 0.85, sap, 0.78 + f * 0.16);
    };
    const braco = function (x, a, d, cor, L, frente) {
      const y = -108 + (frente ? 0 : -1), q = [x + Math.cos(a) * BR * L, y + Math.sin(a) * BR * L], h = a - d, curta = e.manga === 'curta';
      const r = [q[0] + Math.cos(h) * AN * L, q[1] + Math.sin(h) * AN * L];
      membro(c, q[0], q[1], h, AN * L, 4.7 * g, 5.3 * g, 3 * g, curta ? (frente ? pele : tomHex(pele, 0.8)) : cor);
      if (e.luva) { membro(c, (q[0] + r[0]) / 2, (q[1] + r[1]) / 2, h, AN * L * 0.45, 4.8 * g, 4.8 * g, 3.8 * g, e.luva); }
      mao(c, r, h, 4 * (1 + f * 0.4), e.luva || (e.mascara ? cor : frente ? pele : tomHex(pele, 0.8)));
      membro(c, x, y, a, BR * L, 6.6 * g, 6.4 * g, 4.6 * g, cor);
      return r;
    };
    const eixo = function (fn) { c.save(); c.translate(0, bacia); c.rotate(incl); c.translate(0, -bacia); fn(); c.restore(); };
    let mF;
    eixo(function () { braco(-ombroX * 0.72, p.bB == null ? 1.7 : p.bB, p.eB == null ? 0.3 : p.eB, mangaB, 1, false); if (e.costas) e.costas(c); });
    perna(-3.6 - f, p.pb || 0, p.db || 0, calcaB, tomHex(e.sapato || '#2b2d42', 0.75)); perna(3.6 + f, p.pa || 0, p.da || 0, calca, e.sapato || '#2b2d42');
    eixo(function () {
      if (e.saia) { c.fillStyle = redondo(c, -14, 0, 18, 0, e.saia); c.beginPath(); c.moveTo(-cint, -80); c.lineTo(cint, -80); c.quadraticCurveTo(14, -60, 19, -44); c.quadraticCurveTo(0, -39, -18, -44); c.quadraticCurveTo(-13, -60, -cint, -80); c.fill(); }
      else { c.fillStyle = redondo(c, -anca, 0, anca + 3, 0, calca); c.beginPath(); c.moveTo(-cint, -80); c.lineTo(cint, -80); c.quadraticCurveTo(anca + 3, -72, anca + 1.4, -64); c.quadraticCurveTo(0, -57, -anca - 1.4, -64); c.quadraticCurveTo(-anca - 3, -72, -cint, -80); c.fill(); }
      // o pescoço (por baixo da gola)
      c.fillStyle = redondo(c, -4, 0, 6, 0, tomHex(e.mascara || pele, 0.86)); c.beginPath(); c.moveTo(-3.8 - f * 1.6, -122); c.lineTo(-5.4 - f * 4, -111); c.lineTo(6 + f * 4, -111); c.lineTo(4.8 + f * 1.2, -122); c.closePath(); c.fill();
      // o tronco: ombros largos, cintura fina
      const tr = e.camisola || pele; c.fillStyle = redondo(c, larg * 0.7, -118, -larg, -80, tr);
      c.beginPath(); c.moveTo(-4.6, -114.5); c.quadraticCurveTo(-larg * 0.8, -114.5, -larg, -108); c.bezierCurveTo(-larg - 1.5, -97, -cint - 2, -88, -cint, -77.5); c.quadraticCurveTo(0, -75, cint, -77.5); c.bezierCurveTo(cint + 2.4, -88, larg + 2.6, -97, larg, -108); c.quadraticCurveTo(larg * 0.8, -114.5, 5.4, -114.5); c.quadraticCurveTo(0.6, -111.5, -4.6, -114.5); c.fill();
      if (e.fato && f > 0.6) {      // peitorais e barriga, com sombra suave
        c.strokeStyle = 'rgba(0,25,10,.32)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(3, -109); c.lineTo(3, -80); c.moveTo(3, -98); c.quadraticCurveTo(larg * 0.7, -93, larg * 0.95, -101); c.moveTo(3, -98); c.quadraticCurveTo(-larg * 0.6, -93, -larg * 0.9, -101); c.stroke();
        c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 2; i++) { c.moveTo(-cint * 0.6, -91 + i * 6); c.quadraticCurveTo(3, -89.5 + i * 6, cint * 0.9, -91 + i * 6); } c.stroke();
      } else if (!e.fato) { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(cint * 0.8, -80); c.quadraticCurveTo(cint * 0.2, -84, -2, -82); c.moveTo(-cint * 0.7, -84); c.quadraticCurveTo(-cint * 0.2, -88, 2, -88); c.stroke(); }
      if (e.peito) e.peito(c, larg);
      c.save(); c.translate(1.6, -126.5 - ((e.cab || 1) - 1) * 12); c.rotate((p.cabeca || 0) - incl * 0.7); const kc = e.cab || 1; c.scale(kc, kc); cabeca(c, e, p.t); c.restore();
      mF = braco(ombroX * 0.78, p.bA == null ? 1.45 : p.bA, p.eA == null ? 0.35 : p.eA, manga, p.estica || 1, true);
      if (e.mao) { c.save(); c.translate(mF[0], mF[1]); e.mao(c); c.restore(); }
    });
    c.restore();
  }
  const tons = {};
  function tomHex(cor, k) { const q = cor + k; if (tons[q]) return tons[q]; const n = parseInt(cor.slice(1), 16), f = function (v) { return ('0' + Math.round(v * k).toString(16)).slice(-2); }; return (tons[q] = '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255)); }

  // andar e correr: o joelho dobra quando a perna vem para a frente e os braços vão ao contrário das pernas
  humano.passo = function (f, k) {
    const s = Math.sin(f), co = Math.cos(f), A = 0.35 + 0.45 * k;
    return { pa: -A * s - 0.1 * k, da: 0.12 + (0.5 + k) * Math.max(0, co), pb: A * s - 0.1 * k, db: 0.12 + (0.5 + k) * Math.max(0, -co), bA: 1.6 + A * s, bB: 1.6 - A * s, eA: 0.3 + k, eB: 0.3 + k, incl: 0.03 + 0.12 * k };
  };
  const passa = function (c, p, e) { const R = G.real, m = R && R.mat; if (R && R.real) R.mat = 0.24; humano(c, p, e); if (R) R.mat = m; };
  const caixa = function (c, p, e) { const k = (e.alt || 138) / 138; return { l: 78 * k, r: 104 * k, t: 178 * k, b: 14 * k, sombra: p.chao !== false }; };
  G.humano = G.real && G.real.anima ? G.real.anima(passa, caixa) : passa;
  G.humano.passo = humano.passo;   // no modo realista leva grão de pele e de pano
})();
