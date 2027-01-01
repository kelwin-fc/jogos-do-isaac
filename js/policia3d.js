/* O CARRO DA POLÍCIA (o Isaac, 2027-01-01: "somos o polícia, pomos uma rede de picos, o mau cai da mota e vai para a
   prisão... igualzinho àquele carro que parece de verdade"). Usa o motor d'O Carro Branco (G.criaCorrida, js/carrobranco.js).
   - cinco terras, um irmão Faísca em cada uma (são cinco gémeos), a fugir de mota com um saco de brinquedos;
   - 🔺 a tábua de picos cai 62 metros à frente do nosso carro (ou atrás, se já o passámos): tem de ficar no caminho dele;
   - ele desvia-se, larga óleo e, da terceira terra em diante, aguenta a primeira: só cai à segunda;
   - 💰 quem o apanha recebe dinheiro, que fica guardado;
   - quando cai, abre-se uma almofada gigante: ninguém se magoa. Algemas, prisão simpática e um pedido de desculpa;
   - 🏍️🪝 (o Isaac: "uma moto de corrida com um gancho") em vez do carro: o gancho agarra a mota do ladrão e temos de o puxar;
   - 🚪🪝 (o Isaac: "mauzões com um gancho para vir à porta do carro da polícia e tirar o amigo") depois de preso, leva-se o ladrão
     na gaiola até à prisão; os amigos puxam a porta com ganchos. Encosto, picos para trás, gancho ou turbo; se a abrem, ele foge outra vez;
   - 😈 (o Isaac: "também posso ser mau") no menu escolhe-se ser o mauzão: foge-se de mota com o saco, os carros da polícia vêm atrás,
     larga-se óleo, saltam-se os picos e chega-se ao esconderijo, onde há festa para todos. Apanhado? O irmão abre a porta e foge-se outra vez;
   - quem chega ao fim da terra sem o apanhar volta a passar nela: nunca há derrota. */
(function () {
  const TAU = Math.PI * 2, LADRAO = { nome: 'o Faísca', pele: '#f6cfae', cab: '#c4682a', olho: '#3c6a8a', corte: 'caracois' };
  const IRMAOS = [{ n: 'ZECA FAÍSCA', c: '#e01b24' }, { n: 'NECA FAÍSCA', c: '#22a24a' }, { n: 'TECA FAÍSCA', c: '#ff8a00' }, { n: 'JUCA FAÍSCA', c: '#8b3fe0' }, { n: 'BECA FAÍSCA', c: '#15171c' }];
  const CIVIS = ['#1456c4', '#f2b705', '#138a72', '#e8e9ee', '#c8553d'], ALC = 62, LARG = 3, FUNDO = 1.6;
  G.criaCorrida('policia3d', 'isaac-policia3d', [{ salta: 'jump', turbo: 'fire', vista: 'horn', trava: 'down', picos: 'campo' }, { salta: 0, turbo: 2, vista: 3, trava: 1, picos: 5 }], function (m) {
    const K = m.K, V3 = m.V3, C3 = m.C3, cor = m.cor, DS = m.DS, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, H = {};
    let lad, picos = [], oleo = [], carga = 1, proxOleo = 4, sir = 0, flash = 0, box = null, ft = 0, oops = 0, visto = 0, uo = null, vp = null, vo = null, gan = null, lev = null, resg = [], fugas = 0, fg = null, pol = [], preso = false;
    const sm = function (a, b, v) { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
    const mau = function () { return !!(m.D && m.D.mau); };
    H.ola = 'Somos a polícia! Vamos apanhar os irmãos Faísca!'; H.titulo = 'O CARRO DA POLÍCIA'; H.cel = [0.75, 0.375];
    H.resumo = function () { if (mau()) return 'RONDA ' + m.D.n + '  ·  Chega ao esconderijo!'; return 'RONDA ' + m.D.n + '  ·  5 ladrões de mota' + (m.D.taca ? '  ·  🔒 ' + m.D.taca + ' na prisão' : '') + (m.D.din ? '  ·  💰 ' + m.D.din + ' €' : ''); };

    /* ---------------- as imagens e as malhas ---------------- */
    H.letras = function () {
      const q = C3.letras(), c = q.getContext('2d'); [0, 2].forEach(function (h, i) { c.clearRect(768, i * 256, 256, 256); C3.rosto(c, 768, i * 256, LADRAO, h); });
      // o emblema da polícia, no sítio dos números
      c.fillStyle = '#17357a'; c.fillRect(768, 768, 256, 256); const x = 832, y = 832; c.fillStyle = '#ffd21f'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 38 : 58; c.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r); } c.fill(); c.fillStyle = '#17357a'; c.beginPath(); c.arc(x, y, 32, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '900 46px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', x, y + 4);
      c.fillStyle = '#17357a'; c.fillRect(0, 1024, 1024, 128); c.fillStyle = '#fff'; c.font = '900 84px "Arial Black", Arial, sans-serif'; c.fillText('POLÍCIA · PRISÃO', 512, 1092, 980); return q;
    };
    H.malhas = function (E, M) {
      let b = E.obra(); const D2 = '#15171c', AC = '#c9cdd4';
      // a mota, parada no zero; os assentos são os mesmos do carro, para o condutor caber
      b.bola(0, 0.56, -0.2, 0.19, 0.16, 0.42, '#ffffff', 1, 5, null, 26, 16); b.bola(0, 0.62, -0.72, 0.22, 0.27, 0.26, '#ffffff', 1, 5, null, 24, 16); b.bola(0, 0.4, 0.62, 0.17, 0.1, 0.5, '#1c1f27', 0.3, 0, null, 22, 12); b.bola(0, 0.56, 1.14, 0.13, 0.09, 0.32, '#ffffff', 1, 5, null, 20, 12);
      b.caixa(0, 0.3, 0.04, 0.3, 0.3, 0.52, '#3a3f4a', 0.7, 0); for (let k = 0; k < 4; k++) b.caixa(0, 0.2 + k * 0.07, 0.04, 0.36, 0.025, 0.46, '#8d939e', 0.8, 0); for (const e of [-1, 1]) { b.tubo([[e * 0.1, 0.8, -0.52], [e * 0.1, 0.34, -0.98]], 0.035, AC, 0.9, 0, 10); b.tubo([[e * 0.11, 0.32, 0.2], [e * 0.11, 0.34, 1.0]], 0.035, '#5b6270', 0.8, 0, 8); b.tubo([[e * 0.15, 0.2, -0.1], [e * 0.2, 0.17, 0.5], [e * 0.21, 0.36, 1.25]], [0.035, 0.045, 0.06], AC, 0.95, 0, 12); b.tubo([[e * 0.14, 0.77, -0.3], [e * 0.36, 0.775, 0.04]], 0.026, D2, 0.3, 0, 8); b.bola(e * 0.1, 0.68, -0.955, 0.06, 0.05, 0.05, '#fff6e0', 1, 7, null, 12, 8); }
      b.placa([[-0.17, 0.82, -0.84], [0.17, 0.82, -0.84], [0.12, 1.02, -0.6], [-0.12, 1.02, -0.6]], '#2b3a4a', 1, 0); b.bola(0, 0.58, 1.46, 0.08, 0.035, 0.03, '#ff3322', 1, 7, null, 12, 8); M.pMota = E.malha(b);
      // mais duas (o Isaac: "podemos ter mais duas"): a de montanha, alta e com pneus de tacos, e a gigante, com malas e escudo
      b = E.obra(); b.bola(0, 0.66, -0.25, 0.15, 0.14, 0.34, '#ffffff', 1, 5, null, 24, 14); b.caixa(0, 0.62, 0.55, 0.2, 0.09, 1.1, '#1c1f27', 0.3, 0); b.placa([[-0.13, 0.7, -0.66], [0.13, 0.7, -0.66], [0.1, 0.8, -1.36], [-0.1, 0.8, -1.36]], '#ffffff', 1, 5); b.caixa(0, 0.72, -1.0, 0.2, 0.04, 0.72, '#ffffff', 1, 5); b.caixa(0, 0.74, 1.26, 0.18, 0.04, 0.55, '#ffffff', 1, 5); b.caixa(0, 0.86, -0.72, 0.24, 0.26, 0.06, '#ffffff', 1, 5); b.bola(0, 0.86, -0.76, 0.08, 0.07, 0.04, '#fff6e0', 1, 7, null, 12, 8); b.bola(0, 0.76, 1.54, 0.07, 0.03, 0.03, '#ff3322', 1, 7, null, 12, 8);
      b.caixa(0, 0.38, 0.04, 0.24, 0.3, 0.42, '#3a3f4a', 0.7, 0); for (let k = 0; k < 4; k++) b.caixa(0, 0.3 + k * 0.07, 0.04, 0.3, 0.025, 0.38, '#8d939e', 0.8, 0); b.tubo([[0.14, 0.42, 0], [0.2, 0.5, 0.45], [0.2, 0.66, 1.1]], [0.035, 0.05, 0.065], AC, 0.95, 0, 12); for (const e of [-1, 1]) { b.tubo([[e * 0.1, 0.9, -0.6], [e * 0.1, 0.37, -0.98]], [0.045, 0.03], '#f2b705', 0.8, 0, 10); b.tubo([[e * 0.09, 0.4, 0.2], [e * 0.1, 0.37, 1.0]], 0.035, AC, 0.8, 0, 8); b.tubo([[0, 0.9, -0.56], [e * 0.36, 0.84, 0.04]], 0.026, D2, 0.3, 0, 8); b.caixa(e * 0.36, 0.86, -0.05, 0.16, 0.13, 0.04, '#ffffff', 0.8, 5); } M.pMota1 = E.malha(b);
      b = E.obra(); for (const e of [-1, 1]) { b.caixa(e * 0.42, 0.5, 1.02, 0.3, 0.4, 0.66, '#ffffff', 1, 5); b.caixa(e * 0.575, 0.5, 1.02, 0.02, 0.1, 0.67, '#1d4ed8', 0.6, 0); b.tubo([[e * 0.2, 0.2, -0.28], [e * 0.44, 0.24, -0.3], [e * 0.44, 0.52, -0.34], [e * 0.2, 0.56, -0.36]], 0.035, AC, 0.95, 0, 10); b.caixa(e * 0.24, 0.48, -0.62, 0.2, 0.42, 0.16, '#ffffff', 1, 5); b.tubo([[e * 0.3, 0.16, 0.1], [e * 0.3, 0.16, 1.7]], [0.06, 0.08], AC, 1, 0, 14); } b.caixa(0, 0.84, 1.26, 0.5, 0.34, 0.42, '#ffffff', 1, 5); b.caixa(0, 0.84, 1.475, 0.3, 0.08, 0.02, '#ff3322', 0.8, 7); b.caixa(0, 0.86, -0.8, 0.5, 0.2, 0.03, '#cfe6f5', 0.6, 0); b.bola(0, 0.66, -0.96, 0.13, 0.13, 0.06, '#fff6e0', 1, 7, null, 16, 10); M.pMota2 = E.malha(b);
      b = E.obra(); for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; for (const x of [-0.055, 0.055]) { const y = Math.cos(a + (x > 0 ? 0.12 : 0)) * 0.345, z = Math.sin(a + (x > 0 ? 0.12 : 0)) * 0.345; b.bola(x, y, z, 0.035, 0.028, 0.028, '#15171c', 0.1, 0, null, 6, 5); } } M.pTacos = E.malha(b);
      b = E.obra(); for (const s of [-1, 1]) b.torno([[0, 0.33, D2, 0.1], [s * 0.06, 0.32, D2, 0.1], [s * 0.085, 0.28, '#17181d', 0.15], [s * 0.075, 0.225, D2, 0.1], [s * 0.05, 0.22, AC, 0.95], [s * 0.03, 0.19, '#4a4e58', 0.8]], 32, 0); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; b.tubo([[0, 0, 0], [0, Math.cos(a) * 0.21, Math.sin(a) * 0.21]], 0.014, AC, 0.9, 0, 6); } b.bola(0, 0, 0, 0.07, 0.05, 0.05, AC, 0.9, 0, null, 12, 8); M.pRoda = E.malha(b);
      // o saco dos brinquedos roubados
      b = E.obra(); b.bola(0, 0.95, 1.12, 0.3, 0.34, 0.27, '#b98a4a', 0.05, 2, null, 22, 16); b.tubo([[0, 1.22, 1.12], [0, 1.36, 1.14]], [0.07, 0.13], '#a87a3e', 0.05, 2, 12); b.tubo([[-0.08, 1.24, 1.12], [0.08, 1.24, 1.12]], 0.03, '#d62839', 0.2, 0, 8); b.bola(0.13, 1.36, 1.08, 0.08, 0.09, 0.08, '#8a5a34', 0.1, 2, null, 12, 10); for (const e of [-1, 1]) b.bola(0.13 + e * 0.06, 1.43, 1.08, 0.03, 0.03, 0.03, '#8a5a34', 0.1, 2, null, 8, 6); b.bola(-0.12, 1.38, 1.15, 0.075, 0.075, 0.075, '#1f8fff', 0.9, 0, null, 14, 10); M.pSaco = E.malha(b);
      // a corda e o gancho
      b = E.obra(); b.tubo([[0, 0, 0], [0, 0, 1]], 0.03, '#e8c27a', 0.2, 0, 8); M.pCorda = E.malha(b);
      b = E.obra(); { const P = []; for (let k = 0; k <= 12; k++) { const a = -0.5 + k / 12 * 4.2; P.push([0, -Math.sin(a) * 0.2, 0.2 - Math.cos(a) * 0.2 + 0.1]); } b.tubo(P, 0.05, '#dfe4ec', 1, 0, 10); b.bola(0, 0, 0, 0.08, 0.08, 0.08, '#ffcc00', 0.6, 0, null, 12, 10); } M.pGancho = E.malha(b);
      // a gaiola de quem vai preso: grades dos lados, telhado azul e uma porta amarela de cada lado
      b = E.obra(); b.caixa(0, 0.66, 1.62, 1.24, 0.1, 1.0, '#23262e', 0.4, 0); b.caixa(0, 1.74, 1.62, 1.24, 0.08, 1.0, '#17357a', 0.6, 0); for (const e of [-1, 1]) for (const z of [1.14, 2.1]) b.tubo([[e * 0.58, 0.68, z], [e * 0.58, 1.74, z]], 0.04, '#4a4e58', 0.8, 0, 8); for (let k = 0; k < 7; k++) b.tubo([[-0.5 + k / 6, 0.7, 2.1], [-0.5 + k / 6, 1.72, 2.1]], 0.018, '#c9cdd4', 0.9, 0, 6); M.pGaiola = E.malha(b);
      b = E.obra(); for (const y of [0.74, 1.68]) b.caixa(0, y, 0.46, 0.05, 0.07, 0.92, '#ffcc00', 0.5, 0); for (let k = 0; k < 6; k++) b.tubo([[0, 0.74, 0.03 + k * 0.172], [0, 1.68, 0.03 + k * 0.172]], 0.02, '#ffcc00', 0.6, 0, 6); M.pPortinha = E.malha(b);
      // o atrelado que leva a gaiola atrás da mota
      b = E.obra(); b.tubo([[0, 0.45, 0.9], [0, 0.42, 2.3]], 0.05, '#4a4e58', 0.8, 0, 8); b.caixa(0, 0.42, 2.86, 1.2, 0.12, 1.1, '#ffffff', 0.5, 0); M.pAtrelado = E.malha(b);
      // a tábua de picos (o Isaac: "não é uma rede nem uma fita: é um retângulo muito grande e comprido, com picos"): 6 por 3,2 metros
      b = E.obra(); b.caixa(0, 0.05, 0, LARG * 2, 0.1, FUNDO * 2, '#3a3f49', 0.5, 0); for (const e of [-1, 1]) { for (let k = 0; k < 16; k++) b.caixa(-LARG + (k + 0.5) * LARG / 8, 0.09, e * (FUNDO - 0.1), LARG / 8, 0.12, 0.22, k % 2 ? '#15171c' : '#ffcc00', 0.3, 0); for (let k = 0; k < 8; k++) b.caixa(e * (LARG - 0.1), 0.09, -FUNDO + (k + 0.5) * FUNDO / 4, 0.22, 0.12, FUNDO / 4, k % 2 ? '#15171c' : '#ffcc00', 0.3, 0); }
      for (let j = 0; j < 7; j++) for (let k = 0; k < 14; k++) { const x = -LARG + 0.42 + (k + (j % 2) * 0.5) * 0.4, z = -FUNDO + 0.44 + j * 0.39; if (x < LARG - 0.3) b.tubo([[x, 0.08, z], [x, 0.17, z], [x, 0.66, z]], [0.13, 0.11, 0.004], '#e9edf3', 1, 0, 10); } M.pPicos = E.malha(b);
      b = E.obra(); b.placa([[-LARG, 0.05, -FUNDO], [LARG, 0.05, -FUNDO], [LARG, 0.05, FUNDO], [-LARG, 0.05, FUNDO]], '#ffffff', 0.5, 5); M.pMira = E.malha(b);
      // a almofada gigante
      b = E.obra(); b.bola(0, 0.42, 0, 1.7, 0.42, 1.5, '#ffd21f', 0.5, 0, null, 36, 18); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.bola(Math.sin(a) * 1.35, 0.42, Math.cos(a) * 1.2, 0.5, 0.4, 0.5, k % 2 ? '#ff7a1a' : '#ffe680', 0.5, 0, null, 18, 12); } M.pPuf = E.malha(b);
      b = E.obra(); { const c = [0.01, 0.01, 0.014], P = []; for (const r of [0.01, 0.7, 1.25]) { const l = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * TAU, e = r * (1 + (r > 1 ? 0.22 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5) : 0)); l.push([Math.sin(a) * e, 0.035, Math.cos(a) * e, c, 1]); } P.push(l); } b.grelha(P, 0, 1); } M.pOleo = E.malha(b);
      // as luzes do nosso carro, num arco atrás de quem conduz, e os quadrados azuis dos lados
      b = E.obra(); b.tubo([[-0.5, 0.62, 1.0], [-0.46, 1.16, 0.98], [0.46, 1.16, 0.98], [0.5, 0.62, 1.0]], 0.035, '#23262e', 0.5, 0, 10); b.caixa(0, 1.22, 0.98, 1.16, 0.08, 0.26, '#23262e', 0.5, 0); b.caixa(0, 1.31, 0.98, 0.2, 0.1, 0.22, '#e9edf3', 0.9, 0);
      for (const e of [-1, 1]) for (let k = 0; k < 10; k++) for (let j = 0; j < 2; j++) { const z = -1.0 + k * 0.22, w = e * (C3.meia(z) * 1.012 + 0.007), w2 = e * (C3.meia(z + 0.22) * 1.012 + 0.007), y = 0.27 + j * 0.1; if ((k + j) % 2) b.placa([[w, y, z], [w2, y, z + 0.22], [w2, y + 0.1, z + 0.22], [w, y + 0.1, z]], '#1c4fd0', 0.9, 0); } M.pArco = E.malha(b);
      M.pLuz = [['#5a1016', 0], ['#14245c', 0], ['#ff1020', 7], ['#1030ff', 7]].map(function (q) { const g = E.obra(); g.caixa(0, 1.31, 0.98, 0.44, 0.12, 0.22, q[0], q[1] ? 0.3 : 0.9, q[1]); return E.malha(g); });
      // a prisão: casa azul-clara à beira da estrada, com cama, janela, bolo e grades que correm
      b = E.obra(); b.caixa(-12.5, -0.85, 0, 10, 2.1, 13, '#9aa3b2', 0.2, 0); b.caixa(-17.2, 2, 0, 0.3, 3.8, 12.6, '#bfe0f5', 0.15, 0); for (const z of [-6.2, 0, 6.2]) b.caixa(-13.2, 2, z, 8, 3.8, 0.2, '#cfe8f7', 0.15, 0); b.caixa(-12.6, 4, 0, 10.2, 0.25, 13.4, '#17357a', 0.5, 0); b.placa([[-7.4, 3.75, 5.6], [-7.4, 3.75, -5.6], [-7.4, 5.15, -5.6], [-7.4, 5.15, 5.6]], '#ffffff', 0.2, 9, C3.faixa(0)); b.caixa(-7.52, 4.45, 0, 0.2, 1.6, 11.5, '#17357a', 0.5, 0);
      b.caixa(-15.9, 0.62, -4.9, 2.2, 0.4, 1.9, '#8a5a34', 0.1, 2); b.bola(-15.8, 0.92, -4.9, 1.1, 0.2, 0.9, '#ff8fb0', 0.1, 0, null, 20, 12); b.bola(-16.6, 1.12, -4.9, 0.3, 0.14, 0.55, '#ffffff', 0.1, 0, null, 16, 10); b.caixa(-17.0, 2.6, -2.2, 0.1, 1.1, 1.5, '#8fd0ff', 0.9, 7); for (let k = 0; k < 4; k++) b.tubo([[-16.9, 2.05, -2.8 + k * 0.4], [-16.9, 3.15, -2.8 + k * 0.4]], 0.035, '#4a4e58', 0.8, 0, 8);
      b.caixa(-14.2, 0.95, -0.9, 0.9, 0.08, 0.9, '#a9713f', 0.2, 2); b.tubo([[-14.2, 0.2, -0.9], [-14.2, 0.95, -0.9]], 0.07, '#a9713f', 0.2, 0, 8); b.tubo([[-14.2, 0.99, -0.9], [-14.2, 1.17, -0.9]], 0.27, '#fff1d6', 0.2, 0, 22); b.bola(-14.2, 1.18, -0.9, 0.27, 0.05, 0.27, '#ff5f8f', 0.5, 0, null, 20, 8); b.bola(-14.2, 1.27, -0.9, 0.06, 0.06, 0.06, '#d3121f', 0.9, 0, null, 10, 8);
      for (let k = 0; k < 16; k++) { const z = -6 + k * 0.38; if (z > -4.0 && z < -1.9) continue; b.tubo([[-9.3, 0.2, z], [-9.3, 3.85, z]], 0.05, '#5b6270', 0.9, 0, 10); } for (const y of [0.3, 2.9]) { b.caixa(-9.3, y, -5.05, 0.12, 0.1, 2.1, '#4a4e58', 0.8, 0); b.caixa(-9.3, y, -0.95, 0.12, 0.1, 1.9, '#4a4e58', 0.8, 0); } b.caixa(-9.3, 2.95, -2.95, 0.14, 0.14, 2.2, '#4a4e58', 0.8, 0);
      b.caixa(-13.6, 1.05, 3.6, 1.3, 0.1, 2.8, '#a9713f', 0.3, 2); b.caixa(-13.6, 0.6, 3.6, 1.0, 0.85, 2.5, '#8a5a34', 0.2, 2); b.caixa(-13.7, 1.4, 3.2, 0.06, 0.5, 0.8, '#15171c', 0.6, 0); b.caixa(-13.64, 1.4, 3.2, 0.02, 0.42, 0.72, '#7fd0ff', 1, 7); for (const z of [-5, 5]) b.caixa(-11, 3.8, z * 0.6, 2.4, 0.06, 0.3, '#fff6dc', 0.8, 7); M.pCasa = E.malha(b);
      b = E.obra(); for (let k = 0; k < 6; k++) b.tubo([[-9.18, 0.24, -3.9 + k * 0.38], [-9.18, 2.9, -3.9 + k * 0.38]], 0.045, '#8d939e', 0.95, 0, 10); for (const y of [0.3, 1.5, 2.85]) b.caixa(-9.18, y, -2.95, 0.1, 0.1, 2.1, '#8d939e', 0.95, 0); b.caixa(-9.1, 1.5, -2.02, 0.14, 0.34, 0.24, '#ffd21f', 0.9, 0); M.pPorta = E.malha(b);
      // o esconderijo dos irmãos Faísca: uma cabana de madeira com luzinhas, brinquedos e um bolo
      b = E.obra(); b.caixa(-12.5, -0.85, 0, 10, 2.1, 13, '#8a6a48', 0.1, 2); for (let k = 0; k < 12; k++) b.caixa(-17.2, 2, -5.8 + k * 1.055, 0.3, 3.8, 1.0, k % 2 ? '#9c6b3e' : '#8a5a34', 0.1, 2); for (const z of [-6.2, 6.2]) b.caixa(-13.2, 2, z, 8, 3.8, 0.2, '#a9713f', 0.1, 2); b.caixa(-12.6, 4, 0, 10.2, 0.25, 13.4, '#5f3f26', 0.1, 2);
      for (const e of [-1, 1]) b.tubo([[-7.8, 0, e * 6], [-7.8, 4, e * 6]], 0.16, '#5f3f26', 0.1, 2, 10); for (let k = 0; k < 19; k++) { const u = k / 18; b.bola(-7.8, 3.75 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.4, -5.9 + u * 11.8, 0.1, 0.12, 0.1, ['#ff4d4d', '#ffd21f', '#37d67a', '#3fa9ff'][k % 4], 1, 7, null, 10, 8); } for (const z of [-4, 0.5]) b.caixa(-12, 3.8, z, 2.4, 0.06, 0.3, '#fff6dc', 0.8, 7);
      b.caixa(-13.6, 1.05, -0.4, 1.3, 0.1, 2.0, '#a9713f', 0.3, 2); b.caixa(-13.6, 0.6, -0.4, 1.0, 0.85, 1.7, '#8a5a34', 0.2, 2); b.tubo([[-13.6, 1.1, -0.4], [-13.6, 1.45, -0.4]], 0.42, '#fff1d6', 0.2, 0, 26); b.tubo([[-13.6, 1.45, -0.4], [-13.6, 1.7, -0.4]], 0.28, '#ff8fb0', 0.3, 0, 22); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; b.tubo([[-13.6 + Math.sin(a) * 0.18, 1.7, -0.4 + Math.cos(a) * 0.18], [-13.6 + Math.sin(a) * 0.18, 1.88, -0.4 + Math.cos(a) * 0.18]], 0.02, '#3fa9ff', 0.3, 0, 6); b.bola(-13.6 + Math.sin(a) * 0.18, 1.92, -0.4 + Math.cos(a) * 0.18, 0.03, 0.05, 0.03, '#ffd21f', 1, 7, null, 8, 6); }
      for (const y of [1.3, 2.3]) b.caixa(-16.8, y, -3.6, 0.6, 0.08, 3.4, '#a9713f', 0.2, 2); for (let k = 0; k < 6; k++) { const z = -5 + k * 0.56, c = ['#e01b24', '#3fa9ff', '#ffd21f', '#37d67a', '#ff8a00', '#8b3fe0'][k]; b.bola(-16.7, 1.54, z, 0.19, 0.19, 0.19, c, 0.8, 0, null, 16, 12); b.caixa(-16.7, 2.52, z, 0.34, 0.34, 0.34, c, 0.5, 0); } M.pToca = E.malha(b);
    };

    /* ---------------- a perseguição ---------------- */
    H.prepara = function () {
      const p = m.p, n = m.D.terra; picos = []; oleo = []; carga = 1; proxOleo = 4; box = null; oops = 0; visto = 0; gan = null; lev = null; resg = []; fugas = 0; fg = null; pol = []; H.titulo = mau() ? 'FOGE DA POLÍCIA' : 'O CARRO DA POLÍCIA'; H.ola = mau() ? 'Somos os mauzões! Vamos fugir da polícia!' : 'Somos a polícia! Vamos apanhar os irmãos Faísca!';
      lad = { moto: true, q: 'foge', t: 0, furos: 0, precisa: n + m.D.n > 2 ? 2 : 1, s: p.s + 110, x: 0, v: 0, y: 0, base: 0, jeito: 0.5, psi: 0, rodas: 0, air: 0, agil: 4.3 + n * 0.45 + Math.min(1.5, m.D.n * 0.2), alvo: 0, ta: 1, c: cor(IRMAOS[n].c), nome: IRMAOS[n].n, lean: 0, fuga: 0 };
      m.riv = [lad].concat(CIVIS.map(function (c, i) { return { nome: '', c: cor(c), num: 0, s: p.s + 190 + i * 120, x: i % 2 ? 3.5 : -3.5, lado: i % 2 ? 3.5 : -3.5, v: 30, y: 0, alvo: 0, jeito: (i * 0.37) % 1, quem: 4, psi: 0, rodas: 0, air: 0 }; })); if (mau()) { lad.q = 'mau'; fg = { falta: 3300 + n * 160, tot: 3300 + n * 160, mao: 0, pior: 0, picos: 7, junto: 0, aviso: 0 }; const qt = n > 1 || m.D.n > 1 ? 3 : 2; for (let i = 0; i < qt; i++) pol.push({ nome: '', pol: true, c: cor('#f4f6fb'), num: 5, s: p.s - 70 - i * 32, x: i % 2 ? 2.4 : -2.4, v: 0, y: 0, alvo: 0, jeito: (i * 0.37 + 0.1) % 1, quem: 4, psi: 0, rodas: 0, air: 0, agil: 4.6 + n * 0.25, lado: i % 2 ? 1 : -1, alvoD: [0.4, -0.6, -8][i], tonto: 0 }); m.riv = pol.concat(m.riv.slice(1)); }
      m.riv.forEach(function (r) { r.y = r.base = m.chaoEm(r.s, r.x); });
    };
    H.moto = function () { return !!(m.D && (m.D.moto || m.D.mau)); };
    H.recua = function () { return H.moto() && lad && lad.q === 'levado' ? 2.1 : 0; };
    H.passoMenu = function () { for (const q of ['soupol', 'soumau']) if (K.tocou(q)) { m.D.mau = q === 'soumau'; m.prepara(); m.p.feliz = 1.4; K.sfx(m.D.mau ? 'whee' : 'sirene'); K.diz(m.D.mau ? 'Agora és o mauzão! Foge da polícia!' : 'Agora és o polícia!', true); m.guarda(); } for (const q of ['veicarro', 'veimota0', 'veimota1', 'veimota2']) if (K.tocou(q)) { m.D.moto = q !== 'veicarro'; if (m.D.moto) m.D.mot = +q[7]; m.p.feliz = 1.4; K.sfx('vroom'); K.diz(m.D.mau ? ['A mota de corrida!', 'A mota de montanha! Não abranda fora da estrada!', 'A mota gigante! Aguenta os encontrões!'][m.D.mot] : m.D.moto ? ['A mota de corrida, com um gancho!', 'A mota de montanha! Não abranda fora da estrada!', 'A mota gigante! O gancho chega mais longe!'][m.D.mot] : 'O carro da polícia, com picos!', true); m.guarda(); } };
    H.menu = function (c, W, H2, sa, r, x0, y, deit) { const q = deit ? 28 : 30, pa = deit ? 84 : 90, yy = y - r - (deit ? 78 : 92), x = deit ? x0 + r * 0.4 : W / 2 - pa * 1.5; { const q2 = deit ? 30 : 32, sx = deit ? W - sa.r - 86 : W / 2, sy = deit ? sa.t + 122 : yy - 92; K.letra(c, 'QUEM ÉS TU?', sx, sy - q2 - 12, 16, '#fff', 160); [['soupol', '👮', 'POLÍCIA'], ['soumau', '😈', 'MAUZÃO']].forEach(function (v, k) { K.botao(c, v[0], sx + (k ? 40 : -40), sy, q2, v[1], { cor: mau() === !!k ? '#ffd166' : '#e5e7eb', nome: v[2] }); }); } [['veicarro', '🚓', 'CARRO'], ['veimota0', '🏍️', 'CORRIDA'], ['veimota1', '⛰️', 'MONTANHA'], ['veimota2', '🦏', 'GIGANTE']].forEach(function (v, k) { if (!k && mau()) return; const on = k ? H.moto() && m.D.mot === k - 1 : !m.D.moto; K.botao(c, v[0], x + k * pa, yy, q, v[1], { cor: on ? '#ffd166' : '#e5e7eb', nome: v[2] }); }); };
    H.vel = function (r, d) {
      if (r.pol) { const p = m.p; if (r.tonto > 0) return Math.max(0, p.v - 34); if (d < -230) { r.s = p.s - 150; r.v = Math.max(r.v, p.v); r.base = r.y = m.chaoEm(r.s, r.x); } return clamp(p.v + clamp(((p.box || p.agua > 0 || p.salvo > 0.5 ? -42 : r.alvoD) - d) * 0.95, -18, 24), 10, 85 + m.D.terra * 1.2 + Math.min(8, m.D.n * 1.5)); }
      if (r.resg) { const p = m.p; if (r.tonto > 0) return Math.max(20, p.v - 14); const fora = p.box || p.agua > 0 || p.ar && d > -8 && d < 4 && r.est === 'vem'; return clamp(p.v + clamp(((fora ? -34 : r.alvoD) - d) * 1.05, -18, 27), 12, 96 + m.D.terra * 1.5); }
      if (!r.moto) { if (d < -80) { r.s = m.p.s + rnd(380, 620); r.x = r.lado; r.base = r.y = m.chaoEm(r.s, r.x); r.v = 36; } return 34 + r.jeito * 10 + m.D.terra * 1.5; }
      let v = (H.moto() ? 51 : 58) + m.D.terra * 1.7 + Math.min(8, m.D.n * 1.2) - r.furos * 6 + 5 * Math.sin(m.tempo * 0.7 + 1) + (r.fuga > 0 ? 13 : 0); if (gan && gan.q === 'puxa') return Math.max(24, m.p.v + (d > 15 ? -7 : d < 9 ? 5 : 0)); if (d > 80) v -= clamp((d - 80) / 4, 0, 26); if (d > 150) v = Math.min(v, m.p.v * 0.7 + 4); if (d < -12) v += clamp(-d / 12, 0, 9); return v;
    };
    H.pista = function (r, q, d, dt) {
      if (r.pol) {      // vem por trás e põe-se ao nosso lado, para nos agarrar
        const p = m.p; if (r.tonto > 0) return clamp(r.x + Math.sin(r.tonto * 8) * 2, -6, 6); if (p.x + r.lado * 2.7 > 6.3 || p.x + r.lado * 2.7 < -6.3) r.lado *= -1; if (Math.abs(r.x - q) > 0.1) { const o = m.obs.find(function (o) { return !o.foi && o.q === 'pedra' && o.s > r.s && o.s - r.s < 60 && Math.abs(o.x - r.x) < 3; }); if (o && d < -8) return q; }
        return clamp(p.x + r.lado * (d < -12 ? 1.2 : 2.6), -6.3, 6.3);
      }
      if (!r.moto) { const e = m.obs.find(function (o) { return !o.foi && o.q === 'pedra' && o.s > r.s && o.s - r.s < 70; }); return e && Math.abs(e.x - r.lado) < 3 ? q : r.lado; }
      if (r.resg) {      // vem por trás aos esses e depois põe-se ao lado da porta
        const p = m.p; if (r.tonto > 0) return clamp(r.x + Math.sin(r.t * 9) * 2, -6, 6); if (d < -11) { if (p.x + r.lado * 2.7 > 6.5 || p.x + r.lado * 2.7 < -6.5) r.lado *= -1; return clamp(p.x + r.lado * 1.5 + Math.sin(r.t * 1.9 + r.jeito * 6) * 2.3, -6.2, 6.2); }
        const x = p.x + r.lado * 2.75; if (Math.abs(x) > 6.9 && r.est !== 'puxa') r.lado *= -1; return clamp(p.x + r.lado * 2.75, -6.9, 6.9);
      }
      if (gan && gan.q === 'puxa') { r.ta -= dt; if (r.ta < 0) { r.ta = rnd(0.45, 0.85); r.alvo = rnd(-5.5, 5.5); } return r.alvo; } r.ta -= dt; r.fuga = Math.max(0, r.fuga - dt); if (r.ta < 0) { r.ta = rnd(0.7, 1.7) - m.D.terra * 0.08; r.alvo = rnd(-5.3, 5.3); } let a = r.alvo;
      // não bate nos carros nem nas pedras
      for (const w of m.riv) if (!w.moto && w.s - r.s > -4 && w.s - r.s < 42 && Math.abs(w.x - a) < 2.4) a = w.x > 0 ? -2.2 - m.D.terra * 0.3 : 2.2 + m.D.terra * 0.3; for (const o of m.obs) if (!o.foi && o.q === 'pedra' && o.s - r.s > 0 && o.s - r.s < 55 && Math.abs(o.x - a) < 2.1) a = o.x > 0 ? o.x - 3.4 : o.x + 3.4;
      // vê os picos cair e tenta fugir-lhes
      for (const k of picos) if (k.t >= k.voo && k.s > r.s && k.s - r.s < 30 + m.D.terra * 4 && Math.abs(k.x - r.x) < LARG + 0.9) a = k.x + (r.x >= k.x ? 1 : -1) * (LARG + 1.3) * (Math.abs(k.x + (r.x >= k.x ? 1 : -1) * 3.8) > 6.2 ? -1 : 1);
      return clamp(a, -6, 6);
    };
    /* ---------------- o gancho da mota ---------------- */
    function lanca() {
      const p = m.p; if (carga < 1 || gan || p.agua > 0 || p.box) return;
      if (lad.q === 'levado') { const r = perto(); if (!r) { K.sfx('bip'); return; } carga = 0; gan = { q: 'pesca', t: 0, r: r }; } else if (lad.q === 'foge') { carga = 0; gan = { q: 'vai', t: 0, a: 2, x: p.x, h: 0 }; } else return; K.sfx('whoosh'); K.sfx('clong');
    }
    function perto() { let b = null; for (const r of resg) if (r.q === 'foge' && !(r.tonto > 0) && Math.abs(r.s - m.p.s) < 24 && Math.abs(r.x - m.p.x) < 7 && (!b || Math.abs(r.s - m.p.s) < Math.abs(b.s - m.p.s))) b = r; return b; }
    const gancho = function () { return m.D.mot === 2 ? 60 : 46; };      // a mota gigante tem uma corda maior
    function passoGancho(dt) {
      const p = m.p, g = gan; if (!g) return; g.t += dt; const d = lad.s - p.s;
      if (g.q === 'vai') { g.a += dt * 85; if (d > 0 && g.a >= d - 1 && !g.viu) { g.viu = true; if (Math.abs(lad.x - g.x) < 2 && lad.q === 'foge') { g.q = 'puxa'; g.t = 0; g.h = (lad.canso || 0) * 0.7; lad.ta = 0.3; K.sfx('algemas'); K.banner('🪝 AGARRADO! Fica atrás dele!', 1500); K.diz('Agarrado! Fica atrás dele!', true); return; } if (Math.abs(lad.x - g.x) < 3.5) K.banner('😮 QUASE!', 800); } if (g.a > gancho()) { g.q = 'volta'; g.t = 0; } }
      else if (g.q === 'volta') { g.a = Math.max(2, g.a - dt * 110); if (g.a <= 2) gan = null; }
      else if (g.q === 'puxa') { g.h += dt * (m.D.mot === 2 ? 1.45 : 1) / Math.min(2.4, 1.3 + m.D.terra * 0.13 + m.D.n * 0.1); lad.canso = g.h; if (Math.random() < dt * 14) m.faiscas(lad.s - 1, lad.x, lad.y + 0.1, 3, 3, 0); if (Math.abs(lad.x - p.x) > 4.7 || d > gancho() + 10 || d < 1 || p.agua > 0 || p.box) { gan = { q: 'volta', t: 0, a: Math.max(2, d), x: lad.x }; K.sfx('ping'); K.banner('🪢 A CORDA SOLTOU-SE!', 1200); } else if (g.h >= 1) { gan = null; lad.furos = lad.precisa - 1; fura(); } }
      else if (g.q === 'pesca') { if (g.r.q !== 'foge') gan = null; else if (g.t > 0.28) { gan = null; golpe(g.r); } }
    }

    /* ---------------- levar o preso, com os amigos dele atrás ---------------- */
    function comecaLevar() {
      const p = m.p, n = m.D.terra, qt = Math.max(1, Math.min(3, 1 + (n > 0 || m.D.n > 1 ? 1 : 0) + (m.D.n > 2 ? 1 : 0)) - fugas); lad.q = 'levado'; lad.t = 0; lev = { falta: 1800 + n * 170, tot: 1800 + n * 170, porta: 0, mais: fugas ? 0 : n > 0 || m.D.n > 1 ? 2 : 1, livre: false }; picos = []; gan = null; carga = 1; flash = 1; p.salvo = 2; p.v = Math.max(p.v, 12); resg = []; for (let i = 0; i < qt; i++) chega(i);
      K.sfx('sirene'); K.banner('🔒 LEVA-O À PRISÃO!', 2000); K.diz('Leva-o à prisão! Cuidado, os amigos dele vêm com ganchos à porta!', true);
    }
    function chega(i) {
      const p = m.p, n = m.D.terra, r = { moto: true, resg: true, q: 'foge', est: 'vem', t: 0, s: p.s - 95 - i * 60, x: i % 2 ? 2 : -2, v: 50, y: 0, base: 0, jeito: (i * 0.37 + 0.2) % 1, psi: 0, rodas: 0, air: 0, agil: 5.4 + n * 0.2, c: cor(IRMAOS[(n + 1 + i) % 5].c), lean: 0, lado: i % 2 ? 1 : -1, vidas: n > 2 || m.D.n > 2 ? 3 : 2, tonto: 0, alvoD: -1.1 - i * 3.1, lugar: i, h: 0 };
      r.y = r.base = m.chaoEm(r.s, r.x); resg.push(r); m.riv = m.riv.concat([r]);
    }
    function golpe(r, tudo) {
      r.est = 'vem'; r.h = 0; r.lado *= -1; if (!tudo && --r.vidas > 0) { r.tonto = 2.6; r.v *= 0.78; K.sfx('whee'); K.sfx('smash'); m.faiscas(r.s, r.x, r.y + 0.4, 26, 4, 0); K.banner('💥 BOA! LARGOU O GANCHO!', 1200); m.p.feliz = 1.5; return; }
      r.q = 'cai'; r.t = 0; r.vy = 8; r.h = 0.3; r.gira = r.lado; m.D.din = (m.D.din || 0) + 50; lad.din = (lad.din || 0) + 50; m.guarda(); m.p.feliz = 2; K.sfx('balao'); K.sfx('star'); K.banner('🛵 CAIU NA ALMOFADA! 💰 +50 €', 1500); K.diz(lev && lev.mais > 0 ? 'Boa! Mas vem aí outro!' : 'Menos um!', true); if (lev && lev.mais > 0) { lev.mais--; chega(r.lugar); }
    }
    function foge(r) {
      const p = m.p; fugas++; Object.assign(lad, { q: 'foge', t: 0, s: Math.max(r.s, p.s) + 7, x: r.x, v: p.v + 20, furos: 0, precisa: 1, fuga: 4, saco: false, c: r.c, psi: 0, alvo: r.x, ta: 0.6 }); lad.base = lad.y = m.chaoEm(lad.s, lad.x); m.riv = m.riv.filter(function (w) { return !w.resg; }); resg = []; lev = null; gan = null; carga = 1; proxOleo = 3; K.sfx('quebra'); K.sfx('whee'); G.shake = 0.4; K.banner('🚪 ABRIRAM A PORTA! ATRÁS DELE!', 2200); K.diz('Ai! Abriram a porta! Vamos apanhá-lo outra vez!', true);
    }
    function passoLevar(dt) {
      const p = m.p, seguro = p.box || p.agua > 0; lad.s = p.s; lad.x = p.x; lad.y = p.y; lev.falta -= p.v * dt; let puxam = 0;
      for (const r of resg.slice()) {
        r.t += dt; r.lean = lerp(r.lean, clamp(-r.psi * 7, -0.6, 0.6), Math.min(1, dt * 7)); const d = r.s - p.s, dx = r.x - p.x;
        if (r.q === 'cai') { r.v = Math.max(m.GAP[Math.floor(r.s / DS)] ? 20 : 0, r.v - dt * 27); r.s += r.v * dt; r.y = m.chaoEm(r.s, r.x); r.vy -= 17 * dt; r.h += r.vy * dt; if (r.h < 0.42) { r.h = 0.42; r.vy = r.vy < -2 ? r.vy * -0.55 : 0; } if (r.t > 5) { resg.splice(resg.indexOf(r), 1); m.riv = m.riv.filter(function (w) { return w !== r; }); } continue; }
        r.tonto = Math.max(0, r.tonto - dt); if (r.tonto > 0) continue;
        // um encosto: só conta quando somos nós a virar para cima dele
        if (Math.abs(d) < 4.6 && Math.abs(dx) < 2.3 && Math.abs(r.y - p.y) < 1.2 && !seguro && p.st * Math.sign(dx) > 0.35) { golpe(r); continue; }
        const junto = Math.abs(d - r.alvoD) < 4.2 && Math.abs(dx) < 5 && !seguro;
        if (r.est === 'vem') { r.h = junto ? r.h + dt : Math.max(0, r.h - dt); if (r.h > 0.75) { r.est = 'puxa'; r.h = 0; K.sfx('clong'); K.sfx('whoosh'); K.banner('🪝 UM GANCHO NA PORTA!', 1100); K.diz('Um gancho na porta! Dá-lhe um encosto!'); } }
        else { r.h += dt; if (Math.abs(d - r.alvoD) > 13 || Math.abs(dx) > 8.5 || seguro) { r.est = 'vem'; r.h = 0; r.tonto = 1.2; K.sfx('ping'); K.banner('🪢 A CORDA PARTIU-SE!', 1100); continue; } puxam++; lev.porta += dt / Math.max(2.6, 4 - m.D.terra * 0.2 - m.D.n * 0.12); if (Math.random() < dt * 9) { K.sfx('ping'); m.faiscas(p.s - 1.6, p.x + r.lado * 0.7, p.y + 1.1, 4, 2.5, r.lado); } if (lev.porta >= 1) { foge(r); return; } }
      }
      if (!puxam) lev.porta = Math.max(0, lev.porta - dt * 0.07); lev.puxam = puxam;
      if (!lev.livre && !resg.some(function (r) { return r.q === 'foge'; })) { lev.livre = true; lev.falta = Math.min(lev.falta, 320); K.sfx('tada'); K.banner('✅ CAMINHO LIVRE!', 1500); K.diz('Caminho livre! A prisão está já ali!', true); }
      if (lev.falta <= 0 && !p.ar && !seguro && !m.GAP[Math.floor(p.s / DS)]) { m.riv = m.riv.filter(function (w) { return !w.resg; }); resg = []; lev = null; gan = null; prende(); }
    }
    function atira() {
      if (H.moto()) { lanca(); return; }
      if (lad.q === 'levado') { const p = m.p; if (carga < 1 || p.agua > 0 || p.box || p.ar) return; carga = 0; picos.push({ s0: p.s, s: p.s - 6, x0: p.x, x: p.x, t: 0, voo: 0.12, y0: p.y }); K.sfx('clong'); K.sfx('whoosh'); return; }
      const p = m.p, d = lad.s - p.s; if (carga < 1 || lad.q !== 'foge' || p.agua > 0 || p.box) return; carga = 0; const tras = d < -2, voo = tras ? 0.12 : 0.34; picos.push({ s0: p.s, s: tras ? p.s - 6 : p.s + ALC + p.v * voo, x0: p.x, x: p.x, t: 0, voo: voo, y0: p.y }); K.sfx('clong'); K.sfx('whoosh');
    }
    function fura() {
      const r = lad; r.furos++; K.sfx('ping'); K.sfx('quebra'); m.sopra(r.s, r.x, r.y + 0.2, 22, { c: [0.8, 0.8, 0.82], a: 0.5, r: 0.25, cr: 1.6, sobe: 2, f: 3, d: 0.9 });
      if (r.furos < r.precisa) { r.v *= 0.8; r.fuga = 2.2; m.p.feliz = 2; { const q = r.precisa - r.furos; K.banner('💥 PNEU FURADO! ' + (q > 1 ? 'FALTAM ' + q : 'FALTA 1') + '!', 1500); K.diz(q > 1 ? 'Boa! Faltam duas vezes!' : 'Boa! Falta mais uma vez!', true); } return; }
      r.q = 'cai'; r.t = 0; r.vy = 8.5; r.h = 0.3; r.gira = rnd(0, 1) < 0.5 ? -1 : 1; m.p.feliz = 5; G.shake = 0.4; K.sfx('whee'); K.sfx('balao'); const din = r.pago ? 0 : 100 + m.D.terra * 50; r.pago = true; m.D.din = (m.D.din || 0) + din; r.din = (r.din || 0) + din; gan = null; m.guarda(); K.sfx('star'); K.banner('🛵 CAIU!' + (din ? ' 💰 +' + din + ' €' : ' OUTRA VEZ!'), 2200); K.diz(din ? 'Apanhado! Ganhámos ' + din + ' euros!' : 'Apanhado outra vez!', true); m.sopra(r.s, r.x, r.y + 1.4, 46, { c: [1, 0.8, 0.12], a: 1, r: 0.11, cr: 0, sobe: 10, f: 6, g: 11, d: 2 }); oleo = [];
      for (let i = 0; i < 4; i++) m.sopra(r.s, r.x, r.y + 1, 12, { c: [[1, 0.3, 0.4], [0.2, 0.6, 1], [1, 0.8, 0.1], [0.3, 0.9, 0.4]][i], a: 0.95, r: 0.09, cr: 0, sobe: 9, f: 5, g: 11, d: 1.6 });
    }
    // fim da terra: dá-se a volta e passa-se outra vez
    function volta() {
      const p = m.p;         const fim = (m.I0 + (m.D.terra + 1) * m.LT - 75) * DS; if (p.s > fim && !p.box && !(p.agua > 0)) { const q = (m.LT - 190) * DS; p.s -= q; p.ar = false; p.x *= 0.4; p.y = m.chaoEm(p.s, p.x); m.riv.forEach(function (w) { w.s -= q; w.base = w.y = m.chaoEm(w.s, w.x); }); m.obs.forEach(function (o) { o.foi = 0; o.viu = false; }); picos = []; oleo = []; m.limpaRiscos(); flash = 1; K.sfx('whoosh'); if (lad.q === 'foge') K.banner('🔄 OUTRA VOLTA! Ele ainda anda por aqui', 1900); p.salvo = 2; }
    }
    /* ---------------- ser o mauzão: fugir da polícia ---------------- */
    function larga() { const p = m.p; if (carga < 1 || p.ar || p.agua > 0 || p.box) return; carga = 0; oleo.push({ s: p.s - 3, x: p.x, a: rnd(0, 6), meu: true }); K.sfx('splash'); }
    function tonto(r, quanto, txt) { r.tonto = quanto; r.v *= 0.7; r.lado *= -1; m.p.feliz = 1.5; m.faiscas(r.s, r.x, r.y + 0.4, 22, 4, 0); K.sfx('whee'); K.banner(txt, 1100); }
    function passoMau(dt) {
      const p = m.p, f = fg, seguro = p.box || p.agua > 0; if (!f) return; lad.s = p.s; lad.x = p.x; lad.y = p.y; f.falta -= p.v * dt; f.aviso = Math.max(0, f.aviso - dt); carga = Math.min(1, carga + dt / 2.3); p.tur = Math.min(1, p.tur + dt * 0.02); let n = 0;
      if (!visto && m.tempo > 1.5) { visto = 1; K.diz('Foge! Larga óleo para os carros da polícia escorregarem!', true); }
      if (K.tocou('picos')) larga();
      for (const r of pol) {
        r.tonto = Math.max(0, r.tonto - dt); const d = r.s - p.s, dx = r.x - p.x; if (r.tonto > 0) { r.psi = Math.sin(r.tonto * 5) * 0.9 * Math.min(1, r.tonto / 1.5); continue; }
        for (const o of oleo) if (o.meu && !o.foi && r.air <= 0 && r.s + 1 >= o.s && r.s - r.v * dt - 2 <= o.s && Math.abs(o.x - r.x) < 2.1) { o.foi = 1; tonto(r, 4.2, '🛢️ ESCORREGOU!'); K.diz('Boa! Escorregou!'); break; } if (r.tonto > 0 || seguro) continue;
        if (Math.abs(d) < 5.5 && Math.abs(dx) < 3.5 && Math.abs(r.y - p.y) < 1.3) { if (Math.abs(dx) < 2.3 && p.st * Math.sign(dx) > 0.35 && m.D.mot === 2) { tonto(r, 1.8, '💥 ENCONTRÃO!'); continue; } n++; }
      }
      f.junto = n; if (n) { f.mao += dt * Math.min(2, n) / Math.max(2.6, 4.2 - m.D.terra * 0.2 - m.D.n * 0.12); if (!f.aviso) { f.aviso = 5; K.diz('Estão a agarrar-te! Usa o turbo!', true); K.sfx('bip'); } } else f.mao = Math.max(0, f.mao - dt * 0.13); f.pior = Math.max(f.pior, f.mao);
      // a polícia põe tábuas de picos na estrada: desviar ou saltar
      f.picos -= dt; if (f.picos < 0 && !seguro) { const s = p.s + 230, i = Math.floor(s / DS); let mau2 = false; for (let j = -4; j < 5; j++) if (m.GAP[i + j]) mau2 = true; if (mau2 || m.obs.some(function (o) { return !o.foi && Math.abs(o.s - s) < 45; })) f.picos = 0.4; else { const x = rnd(0, 1) < 0.34 ? 0 : rnd(0, 1) < 0.5 ? -3.6 : 3.6; picos.push({ s0: s, s: s, x0: x, x: x, t: 1, voo: 0.01, y0: m.chaoEm(s, x), dela: true }); f.picos = rnd(6, 9) - m.D.terra * 0.5; K.sfx('apito'); K.banner('🔺 PICOS À FRENTE!', 1300); } }
      for (const k of picos) { k.t += dt; if (k.usada || seguro || p.ar || !(p.s >= k.s - 1.6 && p.s - p.v * dt <= k.s + 1.6)) continue; if (Math.abs(p.x - k.x) < LARG + 0.3) { k.usada = true; p.v *= 0.5; p.dano = Math.min(100, (p.dano || 0) + 10); p.pat = 1; f.mao = Math.min(0.97, f.mao + 0.1); G.shake = 0.35; K.sfx('ping'); K.sfx('quebra'); K.banner('💥 PNEU FURADO!', 1200); K.diz('Ai, os picos! Salta por cima!'); } }
      picos = picos.filter(function (k) { return k.s > p.s - 60; }); oleo = oleo.filter(function (o) { return o.s > p.s - 190; }); volta();
      if (f.mao >= 1) acabaFuga(true); else if (f.falta <= 0 && !p.ar && !seguro && !m.GAP[Math.floor(p.s / DS)]) acabaFuga(false);
    }
    function acabaFuga(apanhado) {
      const f = fg; preso = apanhado; lad.estrelas = f.pior < 0.45 ? 3 : f.pior < 0.8 ? 2 : 1; lad.din = apanhado ? 0 : 100 + m.D.terra * 50; m.D.din = (m.D.din || 0) + lad.din; m.riv = m.riv.filter(function (w) { return !w.pol; }); pol = []; picos = []; oleo = []; para(); m.guarda(); K.sfx(apanhado ? 'algemas' : 'tada'); K.diz(apanhado ? 'Apanhado! Mas a tua irmã Teca vem abrir a porta!' : 'Conseguiste! Chegámos ao esconderijo!', true);
    }
    H.passo = function (dt) {
      const p = m.p, r = lad; r.t += dt; r.lean = lerp(r.lean, clamp(-r.psi * 7, -0.65, 0.65), Math.min(1, dt * 7)); if (r.q !== 'mau') carga = gan ? 0 : Math.min(1, carga + dt / (lad.q === 'levado' ? 4 : 2.6)); p.tur = Math.min(1, p.tur + dt * 0.03); oops = Math.max(0, oops - dt); flash = Math.max(0, flash - dt * 1.6);
      sir -= dt; if (sir < 0) { sir = 9; K.sfx('sirene'); } if (r.q === 'mau') { passoMau(dt); return; } if (K.tocou('picos')) atira(); passoGancho(dt); if (lad.q === 'levado') passoLevar(dt); if (m.fase !== 'corre') return;
      for (const k of picos) { const a = k.t; k.t += dt; if (a < k.voo && k.t >= k.voo) { K.sfx('clong'); m.sopra(k.s, k.x, m.chaoEm(k.s, k.x) + 0.1, 8, { c: [0.7, 0.66, 0.6], a: 0.3, r: 0.3, cr: 1.5, f: 3 }); } if (k.t >= k.voo && r.q === 'foge' && !k.usada) { const ant = r.s - r.v * dt - 1; if (ant <= k.s && r.s + 0.6 >= k.s) { if (Math.abs(r.x - k.x) < LARG + 0.25 && r.y - m.chaoEm(r.s, r.x) < 0.5) { k.usada = true; fura(); } else if (!k.falhou) { k.falhou = true; if (Math.abs(r.x - k.x) < LARG + 2) { K.banner('😮 QUASE!', 800); K.sfx('apito'); } } } } }
      for (const k of picos) if (k.t >= k.voo && !k.usada) for (const w of resg) if (w.q === 'foge' && w.s - w.v * dt - 1 <= k.s && w.s + 0.6 >= k.s && Math.abs(w.x - k.x) < LARG + 0.25 && w.y - m.chaoEm(w.s, w.x) < 0.6) { k.usada = true; K.sfx('quebra'); golpe(w, true); break; }
      picos = picos.filter(function (k) { return k.t < 7 && k.s > p.s - 90; });
      if (r.q === 'foge' || r.q === 'levado') {
        const d = r.s - p.s; if (!visto && m.tempo > 2) { visto = 1; K.diz(r.nome.toLowerCase() + ' roubou os brinquedos! Atira os picos!', true); }
        if (m.tempo < 1.5) r.v = Math.max(r.v, 52); proxOleo -= dt; if (proxOleo < 0 && r.q === 'foge' && d > 16 && d < 110 && !m.GAP[Math.floor(r.s / DS)]) { proxOleo = rnd(3.4, 5.2) - m.D.terra * 0.45; oleo.push({ s: r.s - 2, x: r.x, a: rnd(0, 6) }); K.sfx('splash'); }
        for (const o of oleo) if (!o.foi && Math.abs(o.s - p.s) < 1.9 && Math.abs(o.x - p.x) < 1.9 && !p.ar && !p.box && !(p.agua > 0)) { o.foi = 1; oops = 1; p.pat = 1; p.der += 0.5 * (Math.random() < 0.5 ? -1 : 1); p.psi += p.der * 0.5; p.v *= 0.72; p.dano = Math.min(100, (p.dano || 0) + 6); K.sfx('whee'); K.banner('🛢️ ÓLEO! Escorrega!', 1000); G.shake = 0.3; }
        oleo = oleo.filter(function (o) { return o.s > p.s - 40; });
        volta();
      }
    };
    // depois de ele cair, o carro vai lá ter sozinho
    H.conduz = function (dt) {
      const p = m.p, r = lad; if (r.q === 'foge' || r.q === 'levado' || r.q === 'mau') return false; p.agua = 0; p.box = null; p.mar = false; p.tira = 0; p.uso = 0; p.st *= 1 - Math.min(1, dt * 6);
      const i = Math.floor(r.s / DS), mau = m.GAP[i] || m.GAP[i + 2] || m.Y[i] - m.B[i] > 0.15 || m.Y[i + 3] - m.B[i + 3] > 0.15;
      if (r.q === 'cai') { r.v = mau ? Math.max(20, r.v - dt * 10) : Math.max(0, r.v - dt * 27); r.s += r.v * dt; r.x = lerp(r.x, clamp(r.x, -3, 3), dt); r.y = m.GAP[i] ? lerp(r.y, m.B[i] + 1.5, 0.3) : m.chaoEm(r.s, r.x); r.vy -= 17 * dt; r.h += r.vy * dt; if (r.h < 0.42) { r.h = 0.42; if (r.vy < -2) { r.vy *= -0.55; K.sfx('boing'); } else r.vy = 0; } }
      const alvo = r.s - 7.5, d = alvo - p.s, ax = r.x > 0 ? r.x - 3.4 : r.x + 3.4; if (d > 0) { const v = Math.min(75, Math.sqrt(2 * 21 * d) + 1); p.pat = p.v > v + 1 && p.v > 20 ? 0.6 : p.pat * 0.9; p.v = p.v > v ? Math.max(v, p.v - 45 * dt) : Math.min(v, p.v + 22 * dt); p.s += Math.min(d, p.v * dt); } else { p.v = Math.max(0, p.v - 45 * dt); p.s += p.v * dt + d * Math.min(1, dt * 1.6); } p.rodas += p.v * dt / 0.36;
      p.x = lerp(p.x, clamp(ax, -5.5, 5.5), Math.min(1, dt * 2.2)); p.psi *= 1 - Math.min(1, dt * 5); p.der *= 1 - Math.min(1, dt * 5); const ch = m.chaoEm(p.s, p.x); if (m.GAP[Math.floor(p.s / DS)]) { p.y = lerp(p.y, m.B[Math.floor(p.s / DS)] + 1.5, 0.3); } else if (p.y > ch + 0.05) { p.vy = (p.vy || 0) - 17 * dt; p.y = Math.max(ch, p.y + Math.min(0, p.vy) * dt); } else { p.y = ch; p.vy = 0; } p.ar = false; p.incl = m.inclina(p.s);
      for (const w of m.riv) if (!w.moto && Math.abs(w.s - r.s) < 45) w.x = lerp(w.x, r.x > 0 ? -6 : 6, dt * 4);
      if (r.q === 'cai' && r.v < 0.5 && Math.abs(alvo - p.s) < 1.5 && r.t > 2) { r.q = 'espera'; r.t = 0; K.diz('Carrega nas algemas!', true); }
      if (r.q === 'espera' && (r.t > 8 || r.t > 0.3 && (K.tocou('algemas') || K.tocou('picos') || K.tocou('salta') || K.tocou('turbo')))) { r.q = 'preso'; r.t = 0; K.sfx('algemas'); K.sfx('clic'); m.p.feliz = 4; }
      if (r.q === 'preso' && r.t > 0.9) comecaLevar();
      return true;
    };
    function para() { const p = m.p; box = m.boxes.slice().sort(function (a, b) { return Math.abs(a.s - p.s) - Math.abs(b.s - p.s); })[0]; p.s = box.s + 1; p.x = 3.4; p.y = m.chaoEm(p.s, p.x); p.v = p.psi = p.pat = p.der = 0; m.limpaRiscos(); ft = 0; flash = 1; m.fase = 'prisao'; }
    function prende() { para(); m.D.taca++; lad.estrelas = fugas ? (fugas > 1 ? 1 : 2) : m.tempo < 130 ? 3 : 2; m.guarda(); }
    H.fases = { prisao: function (dt) {
      const a = ft; ft += dt; flash = Math.max(0, flash - dt * 1.6); const em = function (x) { return a < x && ft >= x; }; m.p.pat = 0;
      if (mau()) {
        if (preso) { if (em(1.7)) { K.sfx('prisao'); K.sfx('clong'); } if (em(3.4)) { K.sfx('clic'); K.sfx('whoosh'); K.diz('A porta está aberta! Foge outra vez!', true); } } else { if (em(0.8)) K.chuva(70); if (em(2.6)) { K.sfx('balao'); K.diz('Há bolo e brinquedos para todos! Até os polícias vieram à festa!', true); } }
        if (ft > 3.6 && (K.tocou('segue') || K.tocou('salta') || K.tocou('turbo') || K.tocou('picos'))) { const D = m.D; if (!preso) { if (D.terra === 4) { D.terra = 0; D.n++; K.chuva(120); K.diz('Fugiste nas cinco terras! És o rei dos mauzões!', true); } else D.terra++; } m.prepara(); flash = 1; m.guarda(); if (preso || D.terra) m.parte(); else m.fase = 'menu'; } return;
      }
      if (em(1.7)) { K.sfx('prisao'); K.sfx('clong'); G.shake = 0.25; K.chuva(50); } if (em(2.3)) K.diz('Desculpa! Não volto a roubar brinquedos!', true); if (em(3.1)) K.sfx('tada');
      if (ft > 3 && (K.tocou('segue') || K.tocou('salta') || K.tocou('turbo') || K.tocou('picos'))) { const D = m.D; if (D.terra === 4) { D.terra = 0; D.n++; K.chuva(120); K.diz('Apanhaste os cinco irmãos Faísca! És o chefe da polícia!', true); } else D.terra++; m.prepara(); flash = 1; m.guarda(); if (D.terra) m.parte(); else m.fase = 'menu'; }
    } };
    H.semBox = function (b) { return b === box; };

    /* ---------------- pintar ---------------- */
    function daqui(c, o, y) { return V3.base(c.r, c.u, [-c.f[0], -c.f[1], -c.f[2]], [c.x - o[0], c.y + (y || 0) - o[1], c.z - o[2]]); }
    function naCasa(b, x, y, z) { const w = m.noSitio(b.s, 0), c = Math.cos(w.h), s = Math.sin(w.h); return [w.x + c * x - s * z, m.B[b.i] + y, w.z + s * x + c * z]; }
    function pessoa(ops, M, E, quem, roupa, cel, mo) { const pe = G.carrinhos3D.pessoa(E, quem, roupa); void M; ops.push({ m: pe.pe, M: mo, sombra: true }, { m: pe.cabeca, M: V3.vezes(mo, V3.anda(0, pe.y, 0)), cel: cel, sombra: true }); }
    const MAIOR = [1.2, 0, 0, 0, 0, 1.2, 0, 0, 0, 0, 1.2, 0, 0, 0, 0, 1];
    function de(c, x, y, z) { return [c.x + c.r[0] * x + c.u[0] * y - c.f[0] * z, c.y + c.r[1] * x + c.u[1] * y - c.f[1] * z, c.z + c.r[2] * x + c.u[2] * y - c.f[2] * z]; }
    function corda(ops, a, b, o) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]); if (l < 0.1) return; const u = [d[0] / l, d[1] / l, d[2] / l], x = V3.uni(V3.cruz([0, 1, 0], u)), y = V3.cruz(u, x);
      ops.push({ m: m.M.pCorda, M: V3.base(x, y, d, [a[0] - o[0], a[1] - o[1], a[2] - o[2]]), sombra: true }, { m: m.M.pGancho, M: V3.base(x, y, u, [b[0] - o[0], b[1] - o[1], b[2] - o[2]]), sombra: true });
    }
    // a nossa mota de corrida, com as luzes atrás
    function minhaMota(ops, cam, o, t) {
      const M = m.M, p = m.p, q = m.D.quem, qm = m.D.mot | 0, mm = V3.vezes(daqui(cam.c, o), MAIOR), EG = 1.22, mo = qm === 1 ? V3.vezes(mm, V3.anda(0, 0.05, 0)) : mm, me = qm === 2 ? V3.vezes(mm, [EG, 0, 0, 0, 0, EG, 0, 0, 0, 0, EG, 0, 0, 0, 0, 1]) : mo, gente = qm === 2 ? V3.vezes(mm, V3.anda(0, 0.14, 0)) : mo, g = G.carrinhos3D.pessoa(M.E, [0, 1, 4, 5][q], mau() ? 9 : 8), roda = V3.rodaX(-(p.rodas * 0.36 / 0.33 % TAU)), pisca = Math.floor(t * 7) % 2;
      ops.push({ m: qm === 1 ? M.pMota1 : M.pMota, M: me, tinta: mau() ? [[0.02, 0.02, 0.03], [0.32, 0.03, 0.5], [0.55, 0.02, 0.03]][qm] : qm === 1 ? [0.1, 0.35, 1] : [0.82, 0.88, 1], sombra: true }, { m: g.sentado, M: gente, sombra: true }, { m: M.pernas[mau() ? 4 : q], M: gente, sombra: true }); if (mau()) ops.push({ m: M.pSaco, M: me, sombra: true }); if (qm === 2) ops.push({ m: M.pMota2, M: me, tinta: mau() ? [0.3, 0.02, 0.03] : [0.9, 0.94, 1], sombra: true }); [-0.98, 1.0].forEach(function (z, i) { const w = V3.vezes(V3.vezes(V3.vezes(me, V3.anda(0, 0.33, z)), V3.rodaY(i ? 0 : -p.st * 0.2)), roda); ops.push({ m: M.pRoda, M: w, sombra: true }); if (qm === 1) ops.push({ m: M.pTacos, M: w }); });
      if (!mau()) for (const e of [0, 1]) ops.push({ m: M.pLuz[e + (pisca === e ? 2 : 0)], M: V3.vezes(me, [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, e ? 0.12 : -0.12, 0.03, 0.62, 1]) });
      if (!cam.semCara) ops.push({ m: g.cabeca, M: V3.vezes(V3.vezes(gente, V3.anda(0, 0.95, 0.44)), V3.rodaY(-p.st * 0.4)), cel: C3.cara(q, p.feliz > 0 ? 2 : 0), sombra: true });
    }
    // a gaiola com o preso virado para trás: em cima do carro, ou num atrelado da mota
    function gaiola(ops, cam, o, t) {
      const M = m.M, p = m.p, cc = H.moto() ? m.corpoEm(p.s, p.x, p.y, p.psi + p.der, p.pit, p.rol * 0.15) : cam.c, mc = V3.vezes(daqui(cc, o), H.moto() ? V3.anda(0, -0.2, 1.4) : V3.anda(0, 0, 0)), g = G.carrinhos3D.pessoa(M.E, 7, 9), ab = lev.porta, tr = lev.puxam ? Math.sin(t * 40) * 0.03 : 0;
      if (H.moto()) { const ma = daqui(cc, o); ops.push({ m: M.pAtrelado, M: ma, sombra: true }); for (const e of [-1, 1]) ops.push({ m: M.pRoda, M: V3.vezes(V3.vezes(ma, V3.anda(e * 0.72, 0.33, 3.0)), V3.rodaX(-(m.p.rodas % TAU))), sombra: true }); }
      ops.push({ m: M.pGaiola, M: mc, sombra: true }); for (const e of [-1, 1]) { const puxa = resg.some(function (r) { return r.est === 'puxa' && r.lado === e; }); ops.push({ m: M.pPortinha, M: V3.vezes(V3.vezes(mc, V3.anda(e * 0.6, 0, 1.14)), V3.rodaY(e * (puxa ? 0.12 + ab * 0.9 + tr : 0))), sombra: true }); }
      const mp = V3.vezes(V3.vezes(mc, V3.anda(0, 0.32 + Math.abs(Math.sin(t * 5)) * 0.02, 1.9)), V3.rodaY(Math.PI)); ops.push({ m: g.sentado, M: mp, sombra: true }, { m: M.pernas[4], M: mp, sombra: true }, { m: g.cabeca, M: V3.vezes(V3.vezes(mp, V3.anda(0, 0.95, 0.44)), V3.rodaY(Math.sin(t * 1.3) * 0.5)), cel: [0.75, lev.puxam ? 0 : 0.125], sombra: true });
    }
    H.desenha = function (ops, vid, pts, cam, t, A) {
      const M = m.M, E = M.E, o = uo = cam.o, p = m.p, r0 = lad, c0 = cam.c, mc = daqui(c0, o), pisca = Math.floor(t * 7) % 2;
      if (H.moto()) minhaMota(ops, cam, o, t); else ops.push({ m: M.pArco, M: mc, sombra: true }); if (!H.moto()) [-1, 1].forEach(function (e, i) { const liga = pisca === i, cr = e < 0 ? [1, 0.05, 0.08] : [0.08, 0.25, 1], x = e * 0.34; ops.push({ m: M.pLuz[i + (liga ? 2 : 0)], M: V3.vezes(mc, V3.anda(x, 0, 0)) }); if (liga) { const q = [0, 1, 2].map(function (k) { return [c0.x, c0.y, c0.z][k] + c0.r[k] * x + c0.u[k] * 1.33 - c0.f[k] * 0.98 - o[k]; }); pts.push(q[0], q[1], q[2], 1.2 + A.noite * 0.3, cr[0], cr[1], cr[2], 0.14 + A.noite * 0.02); } });
      for (const r of pol) { const d = r.s - p.s; if (m.fase !== 'corre' && m.fase !== 'grelha' || d < -60 || d > 650) continue; const c = m.corpoEm(r.s, r.x, r.y + m.altoDe(r.s), r.psi, m.GAP[Math.floor(r.s / DS)] ? 0 : Math.atan(m.inclina(r.s)), 0); if (Math.hypot(c.x - o[0], c.z - o[2]) < 2.7) continue; const mp = daqui(c, o); ops.push({ m: M.pArco, M: mp, sombra: true }); for (const e of [0, 1]) { const x = e ? 0.34 : -0.34, liga = pisca === e; ops.push({ m: M.pLuz[e + (liga ? 2 : 0)], M: V3.vezes(mp, V3.anda(x, 0, 0)) }); if (liga) { const q = de(c, x, 1.33, 0.98); pts.push(q[0] - o[0], q[1] - o[1], q[2] - o[2], 1.3, e ? 0.08 : 1, e ? 0.25 : 0.05, e ? 1 : 0.08, 0.16); } } }
      if (m.fase === 'prisao' && box && mau()) {
        const q = m.noSitio(box.s, 0), y = m.B[box.i], base = V3.vezes(V3.anda(q.x - o[0], y - o[1], q.z - o[2]), V3.rodaY(-q.h)), eu = [0, 1, 4, 5][m.D.quem], ri = C3.cara(m.D.quem, 2), pula = function (f, a) { return Math.abs(Math.sin(t * f)) * a; }, pe = function (x, z, a, pulo) { return V3.vezes(V3.vezes(base, V3.anda(x, 0.2 + (pulo || 0), z)), V3.rodaY(a)); };
        if (preso) { const ab = ft < 3.4 ? 1 - sm(1.1, 1.7, ft) : sm(3.4, 4, ft), an = sm(0.1, 1.2, ft) * (1 - sm(3.9, 4.9, ft)); ops.push({ m: M.pCasa, M: base, sombra: true }, { m: M.pPorta, M: V3.vezes(base, V3.anda(0, 0, ab * 2.1)), sombra: true }); pessoa(ops, M, E, eu, 9, C3.cara(m.D.quem, ft > 3.4 ? 2 : 0), pe(lerp(-8.4, -10.3, an), -2.9, ft > 3.4 ? -Math.PI / 2 : Math.PI / 2, 0)); if (ft < 3.2) pessoa(ops, M, E, m.D.quem === 1 ? 5 : 1, 8, C3.cara(m.D.quem === 1 ? 3 : 1, 0), pe(-8.1, 0.5, -Math.PI / 2 - 0.35)); else pessoa(ops, M, E, 7, 9, [0.75, 0.125], pe(-8.1, -0.4, -Math.PI / 2 + 0.5, pula(6, 0.08))); return; }
        ops.push({ m: M.pToca, M: base, sombra: true }, { m: M.pSaco, M: V3.vezes(base, V3.anda(-10.6, -0.35, -2.4)), sombra: true }); pessoa(ops, M, E, eu, 9, ri, pe(-10.2, -2.3, -Math.PI / 2 - 0.15, pula(6, 0.12))); pessoa(ops, M, E, 7, 9, [0.75, 0.125], pe(-11.4, -3.7, -Math.PI / 2 - 0.2, pula(5.3, 0.1))); pessoa(ops, M, E, 7, 9, [0.75, 0.125], pe(-11.6, 0.9, -Math.PI / 2 + 0.3, pula(5.7, 0.1))); if (ft > 2.4) pessoa(ops, M, E, m.D.quem === 1 ? 5 : 1, 8, C3.cara(m.D.quem === 1 ? 3 : 1, 2), pe(-9.9, lerp(4.5, -0.3, sm(2.4, 3.6, ft)), ft < 3.6 ? 0 : -Math.PI / 2 + 0.3, pula(6, 0.07))); return;
      }
      if (m.fase === 'prisao' && box) {
        const q = m.noSitio(box.s, 0), rd = V3.rodaY(-q.h), y = m.B[box.i], base = V3.vezes(V3.anda(q.x - o[0], y - o[1], q.z - o[2]), rd), ab = 1 - sm(1.1, 1.7, ft), anda = sm(0.1, 1.2, ft), pe = function (x, z, a, pulo) { return V3.vezes(V3.vezes(base, V3.anda(x, 0.2 + (pulo || 0), z)), V3.rodaY(a)); };
        ops.push({ m: M.pCasa, M: base, sombra: true }, { m: M.pPorta, M: V3.vezes(base, V3.anda(0, 0, ab * 2.1)), sombra: true }); pessoa(ops, M, E, 7, 9, [0.75, ft > 3.2 ? 0.125 : 0], pe(lerp(-8.4, -10.3, anda), -2.9, -Math.PI / 2, anda < 1 ? Math.abs(Math.sin(t * 9)) * 0.06 : 0));
        pessoa(ops, M, E, [0, 1, 4, 5][m.D.quem], 8, C3.cara(m.D.quem, ft > 1.7 ? 2 : 0), pe(-8.1, 0.5, -Math.PI / 2 - 0.35, ft > 1.7 ? Math.abs(Math.sin(t * 6)) * 0.09 : 0)); ops.push({ m: M.pSaco, M: V3.vezes(base, V3.anda(-8.3, -0.35, 1.0)), sombra: true }); return;
      }
      if (m.fase === 'menu') return;
      if (lad.q === 'levado' && lev) gaiola(ops, cam, o, t);
      for (const r of resg) if (r.est === 'puxa' && r.q === 'foge') { const c = m.corpoEm(r.s, r.x, r.y, r.psi, Math.atan(m.inclina(r.s)), r.lean), z = H.moto() ? 2.95 : 1.55, b = de(c0, r.lado * 0.64, H.moto() ? 1.0 : 1.22, z), a = de(c, 0, 1.15, 0), k = Math.min(1, r.h / 0.2); corda(ops, a, [0, 1, 2].map(function (i) { return lerp(a[i], b[i], k); }), o); }
      if (gan) { const a = de(c0, 0, 0.95, -1.1); let b; if (gan.q === 'pesca') { const k = Math.min(1, gan.t / 0.24), w = m.noSitio(gan.r.s, gan.r.x), e = [w.x, gan.r.y + 1, w.z]; b = [0, 1, 2].map(function (i) { return lerp(a[i], e[i], k); }); } else { const s = gan.q === 'puxa' ? lad.s - 1.5 : p.s + gan.a, x = gan.q === 'puxa' ? lad.x : gan.q === 'volta' ? lerp(p.x, gan.x, Math.min(1, gan.a / 20)) : gan.x, w = m.noSitio(s, x); b = [w.x, (gan.q === 'puxa' ? lad.y : m.chaoEm(s, x)) + 0.95, w.z]; } corda(ops, a, b, o); }
      if (H.moto() && m.fase === 'corre' && lad.q === 'foge' && carga >= 1 && !p.ar && !p.box && !(p.agua > 0)) for (let k = 1; k < 7; k++) { const s = p.s + k * gancho() / 7, j = m.GAP[Math.floor(s / DS)], c = m.corpoEm(s, p.x, m.chaoEm(s, p.x) + 0.03, 0, Math.atan(m.inclina(s)), 0); if (!j) vid.push({ m: M.pMira, M: V3.vezes(daqui(c, o), [0.42, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0.55, 0, 0, 0, 0, 1]), tinta: certo(lad.s - p.s) ? [0.15, 1, 0.3] : [1, 0.85, 0.2], alfa: 0.34 + 0.12 * Math.sin(t * 9 - k) }); }
      for (const r of [lad].concat(resg)) { if (r.q === 'levado' || r.q === 'mau') continue;
      const d = r.s - p.s; if (d > -60 && d < 700) {
        const ch = m.chaoEm(r.s, r.x), cai = r.q !== 'foge', k = cai ? Math.min(1, r.q === 'cai' ? r.t * 2.5 : 1) : 0, c = m.corpoEm(r.s - k * 2.4, r.x + k * 2.9 * (r.x > 0 ? 1 : -1), r.y + k * 0.16, r.psi + k * 1.9 * (r.gira || 1), m.GAP[Math.floor(r.s / DS)] ? 0 : Math.atan(m.inclina(r.s)), r.lean * (1 - k) + k * 1.32 * (r.gira || 1)), mo = V3.vezes(daqui(c, o), [1.2, 0, 0, 0, 0, 1.2, 0, 0, 0, 0, 1.2, 0, 0, 0, 0, 1]), g = G.carrinhos3D.pessoa(E, 7, 9), roda = V3.rodaX(-(r.rodas * 0.36 / 0.33 % TAU)), so = Math.abs(d) < 45;
        ops.push({ m: M.pMota, M: mo, tinta: r.c, sombra: so }); [-0.98, 1.0].forEach(function (z) { ops.push({ m: M.pRoda, M: V3.vezes(V3.vezes(mo, V3.anda(0, 0.33, z)), roda), sombra: so }); }); if (!cai && !r.resg && r.saco !== false) ops.push({ m: M.pSaco, M: mo, sombra: so });
        if (!cai) ops.push({ m: g.sentado, M: mo, sombra: so }, { m: M.pernas[4], M: mo, sombra: so }, { m: g.cabeca, M: V3.vezes(mo, V3.anda(0, 0.95, 0.44)), cel: [0.75, r.q === 'foge' ? 0 : 0.125], sombra: so });
        else { const c2 = m.corpoEm(r.s, r.x, r.y, 0.5, Math.atan(m.inclina(r.s)), 0), m2 = daqui(c2, o), inc = Math.min(1, r.q === 'cai' ? r.t * 3 : 1), ap = 1 - 0.12 * Math.max(0, 1 - Math.abs(r.h - 0.42) * 2) * (Math.abs(r.vy) > 1 ? 1 : 0); ops.push({ m: M.pPuf, M: V3.vezes(m2, [inc, 0, 0, 0, 0, inc * ap, 0, 0, 0, 0, inc, 0, 0, 0, 0, 1]), sombra: true }); const m3 = V3.vezes(V3.vezes(daqui(c2, o, r.h), V3.rodaY(Math.PI * (r.q === 'cai' ? 0.9 : 1.85) + (r.q === 'cai' ? Math.max(0, 1.4 - r.t) * 6 : 0))), V3.rodaX(r.q === 'cai' ? Math.max(0, 1 - r.t) * -1.2 : 0)); ops.push({ m: g.sentado, M: m3, sombra: true }, { m: M.pernas[4], M: m3, sombra: true }, { m: g.cabeca, M: V3.vezes(m3, V3.anda(0, 0.95, 0.44)), cel: [0.75, r.q === 'foge' ? 0 : 0.125], sombra: true });
          if (r.q !== 'cai' || r.t > 1) for (let i = 0; i < 5; i++) { const a = t * 3 + i / 5 * TAU; pts.push(c2.x + Math.cos(a) * 0.5 - o[0], r.y + r.h + 1.45 - o[1], c2.z + Math.sin(a) * 0.5 - o[2], 0.16, 1, 0.85, 0.2, 1); } }
        if (r.furos && !cai && Math.random() < 0.5) m.sopra(r.s - 1, r.x, ch + 0.1, 1, { c: [0.3, 0.3, 0.32], a: 0.4, r: 0.2, cr: 1.6, sobe: 1 });
      }
      }
      const r = r0, d = r.s - p.s; for (const k of picos) { const u = Math.min(1, k.t / k.voo), s = lerp(k.s0, k.s, u), x = lerp(k.x0, k.x, u), y = u < 1 ? lerp(k.y0 + 1.3, m.chaoEm(k.s, k.x), u) + Math.sin(u * Math.PI) * 3.2 : m.chaoEm(s, x), e = u < 1 ? 0.25 : Math.min(1, 0.25 + (k.t - k.voo) * 9), c = m.corpoEm(s, x, y, u < 1 ? u * 9 : 0, u < 1 ? 0 : Math.atan(m.inclina(s)), 0); ops.push({ m: M.pPicos, M: V3.vezes(daqui(c, o), [e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), sombra: true }); }
      for (const q of oleo) { const c = m.corpoEm(q.s, q.x, m.chaoEm(q.s, q.x) + 0.02, 0, Math.atan(m.inclina(q.s)), 0); ops.push({ m: M.pOleo, M: V3.vezes(daqui(c, o), V3.rodaY(q.a)) }); }
      // onde vão cair os picos: verde quando ele está mesmo no caminho
      if (!H.moto() && m.fase === 'corre' && r.q === 'foge' && carga >= 1 && !p.ar && !p.box && !(p.agua > 0)) { const s = d < -2 ? p.s - 6 : p.s + ALC, c = m.corpoEm(s, p.x, m.chaoEm(s, p.x) + 0.03, 0, Math.atan(m.inclina(s)), 0); if (!m.GAP[Math.floor(s / DS)]) vid.push({ m: M.pMira, M: daqui(c, o), tinta: certo(d) ? [0.15, 1, 0.3] : [1, 0.85, 0.2], alfa: 0.38 + 0.12 * Math.sin(t * 9) }); }
    };
    function certo(d) { if (lad.q === 'levado') return H.moto() ? !!perto() : resg.some(function (r) { const e = r.s - m.p.s; return r.q === 'foge' && e < -8 && e > -24 && Math.abs(r.x - m.p.x) < LARG; }); if (H.moto()) return Math.abs(lad.x - m.p.x) < 1.7 && d > 4 && d < gancho() - 5; return Math.abs(lad.x - m.p.x) < LARG - 0.3 && d > 8 && d < ALC - 3; }
    H.camara = function (t, deit) {
      const c = m.corpoEm(m.p.s, m.p.x, m.p.y, m.p.psi, m.p.pit, m.p.rol); let o, a, fov;
      if (m.fase === 'prisao' && box) { const k = sm(0, 2.2, ft); o = naCasa(box, lerp(-0.5, -5.5, k) + (deit ? 0 : 2.8), 2.0, lerp(2.6, -1.0, k) + Math.sin(t * 0.5) * 0.15); a = naCasa(box, -11, 1.25, lerp(-0.6, -1.5, k)); fov = deit ? 0.9 : 1.15; }
      else if (lad && m.fase === 'corre' && (lad.q === 'espera' || lad.q === 'preso')) { const e = lad.x > 0 ? -1 : 1, q = m.noSitio(lad.s + 5.6, lad.x + e * 2.6), w = m.noSitio(lad.s - 1.5, lad.x - e * 0.5); o = [q.x, lad.y + 1.9 + Math.sin(t) * 0.1, q.z]; a = [w.x, lad.y + 0.9, w.z]; fov = deit ? 0.85 : 1.2; }
      else if (lad && m.fase === 'corre' && lad.q === 'cai') { const e = lad.x > 0 ? 1 : -1, q = m.noSitio(lad.s - 8.5 + Math.min(3, lad.t), lad.x + e * 1.2), w = m.noSitio(lad.s, lad.x); o = [q.x, lad.y + 2.5, q.z]; a = [w.x, lad.y + 0.9 + Math.min(1.5, (lad.h || 0) * 0.3), w.z]; fov = deit ? 0.95 : 1.25; }
      else return null; return { o: o, dir: V3.uni([a[0] - o[0], a[1] - o[1], a[2] - o[2]]), fov: fov, perto: 0.1, cima: [0, 1, 0], semCara: false, c: c };
    };
    // de um ponto do mundo para o ecrã
    function noEcra(w, o, W, H2) { const V = vp, x = w[0] - o[0], y = w[1] - o[1], z = w[2] - o[2], q = V[3] * x + V[7] * y + V[11] * z + V[15]; return q > 0 ? [((V[0] * x + V[4] * y + V[8] * z + V[12]) / q + 1) / 2 * W, (1 - (V[1] * x + V[5] * y + V[9] * z + V[13]) / q) / 2 * H2] : null; }
    function branco(c, W, H2) { if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, flash) + ')'; c.fillRect(0, 0, W, H2); } }
    H.ecra = function (c, W, H2, sa, t, deit) {
      vp = Array.from(m.M.E.VP); vo = uo;      // a câmara grande: a janelinha da cara pinta-se a seguir com outra
      if (m.fase === 'prisao' && mau()) {
        K.letra(c, preso ? '👮 APANHADO!' : '😈 FUGISTE!', W / 2, sa.t + (deit ? 34 : 100), deit ? 34 : 36, '#ffe066', W - 40); if (preso ? ft > 3.4 : ft > 2.6) K.letra(c, preso ? 'A Teca abriu a porta!' : '🎂 Há festa para todos!', W / 2, sa.t + (deit ? 70 : 142), 22, '#fff', W - 40);
        if (!preso) { K.letra(c, '💰 ' + (m.D.din || 0) + ' €  (+' + lad.din + ')', deit ? sa.l + 20 : W / 2, deit ? H2 - sa.b - 40 : sa.t + 178, 24, '#ffd166', 260, deit ? 'left' : null); for (let i = 0; i < 3; i++) if (ft > 1.4 + i * 0.3) K.emoji(c, i < lad.estrelas ? '⭐' : '▫️', W / 2 + (i - 1) * 54, H2 - sa.b - (deit ? 46 : 190), i < lad.estrelas ? 44 : 26); }
        if (ft > 3.6) K.botao(c, 'segue', deit ? W - sa.r - 78 : W / 2, H2 - sa.b - 82, 50, preso ? '🏃' : '▶️', { cor: '#22c55e', brilha: true, nome: preso ? 'FUGIR!' : m.D.terra === 4 ? 'FIM DA RONDA' : 'OUTRA FUGA' }); branco(c, W, H2); return true;
      }
      if (m.fase === 'prisao') {
        K.letra(c, '💰 ' + (m.D.din || 0) + ' €' + (lad.din ? '  (+' + lad.din + ')' : ''), deit ? sa.l + 20 : W / 2, deit ? H2 - sa.b - 40 : sa.t + 200, 24, '#ffd166', 260, deit ? 'left' : null); K.letra(c, '🔒 ' + lad.nome + ' ESTÁ PRESO!', W / 2, sa.t + (deit ? 34 : 100), deit ? 32 : 30, '#ffe066', W - 40); if (ft > 2.3) { const w = Math.min(W * 0.62, 360); K.caixa(c, W / 2 - w / 2, sa.t + (deit ? 58 : 130), w, 38, 16, '#fff', '#15171c', 3); c.font = 'bold 17px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#15171c'; c.fillText('Desculpa! Não volto a roubar brinquedos.', W / 2, sa.t + (deit ? 78 : 150), w - 16); }
        for (let i = 0; i < 3; i++) if (ft > 1.9 + i * 0.3) K.emoji(c, i < lad.estrelas ? '⭐' : '▫️', W / 2 + (i - 1) * 54, H2 - sa.b - (deit ? 46 : 190), i < lad.estrelas ? 44 : 26); if (ft > 3) { const u = m.D.terra === 4; K.botao(c, 'segue', deit ? W - sa.r - 78 : W / 2, H2 - sa.b - 82, 50, '▶️', { cor: '#22c55e', brilha: true, nome: u ? 'FIM DA RONDA' : 'OUTRO LADRÃO' }); } branco(c, W, H2); return true;
      }
      if (lad.q !== 'foge' && lad.q !== 'levado' && lad.q !== 'mau' && m.fase === 'corre') { if (lad.q === 'espera') K.botao(c, 'algemas', deit ? W - sa.r - 100 : W / 2, H2 - sa.b - 100, 66, '🔗', { cor: '#ffd166', brilha: true, nome: 'ALGEMAS!' }); if (lad.q === 'preso') K.letra(c, '🔗 CLIC!', W / 2, H2 * 0.3, 54, '#ffe066'); branco(c, W, H2); return true; }
      return false;
    };
    function topoLevar(c, x, y, w, t) {
      const W = G.W, H2 = G.H, deit = W > H2, k = clamp(1 - lev.falta / lev.tot, 0, 1), pr = clamp(lev.porta, 0, 1); K.caixa(c, x, y, w, 50, 14, 'rgba(12,16,28,.62)'); K.emoji(c, '🚓', x + 20, y + 15, 18); K.caixa(c, x + 38, y + 11, w - 76, 9, 4, 'rgba(255,255,255,.3)'); K.caixa(c, x + 38, y + 11, Math.max(9, (w - 76) * k), 9, 4, '#4ade80'); K.emoji(c, '🔒', x + w - 20, y + 15, 18);
      K.emoji(c, '🚪', x + 20, y + 37, 17); K.caixa(c, x + 38, y + 32, w - 76, 10, 5, 'rgba(255,255,255,.3)'); if (pr > 0.01) K.caixa(c, x + 38, y + 32, Math.max(10, (w - 76) * pr), 10, 5, pr > 0.6 ? '#ef4444' : '#ffb020'); K.emoji(c, '🪝', x + w - 20, y + 37, 17); K.letra(c, 'PRISÃO: ' + Math.max(0, Math.round(lev.falta)) + ' m', x + 4, y + 66, 15, '#fff', 140, 'left');
      let ap = null; for (const r of resg) { if (r.q !== 'foge') continue; const d = r.s - m.p.s; if (r.est === 'puxa') ap = r; if (d < -5) { const e = clamp((r.x - m.p.x) * 24, -W * 0.3, W * 0.3); K.emoji(c, '🏍️', W / 2 + e, H2 * (deit ? 0.9 : 0.68), 26); K.letra(c, '🪝 ' + Math.round(-d) + ' m', W / 2 + e, H2 * (deit ? 0.9 : 0.68) + 22, 14, d > -24 && Math.abs(r.x - m.p.x) < LARG ? '#4ade80' : '#ffd166'); } }
      if (ap) K.letra(c, ap.lado < 0 ? '⬅️ ENCOSTA-TE A ELE!' : 'ENCOSTA-TE A ELE! ➡️', W / 2, H2 * 0.34, 25 + Math.sin(t * 12) * 2, '#ffe066', W * 0.7); branco(c, W, H2);
    }
    function topoMau(c, x, y, w, t) {
      const W = G.W, H2 = G.H, deit = W > H2, k = clamp(1 - fg.falta / fg.tot, 0, 1), pr = clamp(fg.mao, 0, 1); K.caixa(c, x, y, w, 50, 14, 'rgba(12,16,28,.62)'); K.emoji(c, '😈', x + 20, y + 15, 18); K.caixa(c, x + 38, y + 11, w - 76, 9, 4, 'rgba(255,255,255,.3)'); K.caixa(c, x + 38, y + 11, Math.max(9, (w - 76) * k), 9, 4, '#4ade80'); K.emoji(c, '🏠', x + w - 20, y + 15, 18);
      K.emoji(c, '👮', x + 20, y + 37, 17); K.caixa(c, x + 38, y + 32, w - 76, 10, 5, 'rgba(255,255,255,.3)'); if (pr > 0.01) K.caixa(c, x + 38, y + 32, Math.max(10, (w - 76) * pr), 10, 5, pr > 0.6 ? '#ef4444' : '#ffb020'); K.emoji(c, '🔒', x + w - 20, y + 37, 17); K.letra(c, '🏠 ' + Math.max(0, Math.round(fg.falta)) + ' m', x + 4, y + 66, 15, '#fff', 140, 'left');
      const yy = H2 * (deit ? 0.9 : 0.68); for (const r of pol) { const d = r.s - m.p.s; if (d > -6 || d < -200) continue; const e = clamp((r.x - m.p.x) * 24, -W * 0.3, W * 0.3); K.emoji(c, r.tonto > 0 ? '💫' : '🚓', W / 2 + e, yy, 26); K.letra(c, Math.round(-d) + ' m', W / 2 + e, yy + 22, 14, Math.abs(r.x - m.p.x) < 2 && d > -45 ? '#4ade80' : '#ffd166'); }
      for (const k of picos) { const d = k.s - m.p.s; if (!vo || d < 8 || k.usada) continue; const q = m.noSitio(k.s, k.x), e = noEcra([q.x, m.chaoEm(k.s, k.x) + 1.6, q.z], vo, W, H2); if (e && e[0] > 0 && e[0] < W) { K.emoji(c, '🔺', e[0], e[1] - 12 - Math.abs(Math.sin(t * 6)) * 5, 26); K.letra(c, Math.round(d) + ' m', e[0], e[1] - 36, 15, '#ff8a8a'); } }
      if (fg.junto) K.letra(c, '🚨 FOGE! TURBO!', W / 2, H2 * 0.34, 27 + Math.sin(t * 12) * 2, '#ff6b6b', W * 0.7); branco(c, W, H2);
    }
    H.topo = function (c, x, y, w, t) {
      if (mau() && fg) { topoMau(c, x, y, w, t); return; }
      if (lad.q === 'levado' && lev) { topoLevar(c, x, y, w, t); return; } if (gan && gan.q === 'puxa') { const l = Math.min(260, G.W * 0.5), yy = G.H * (G.W > G.H ? 0.12 : 0.4); K.letra(c, '🪝 PUXA! FICA ATRÁS DELE!', G.W / 2, yy, 22, '#ffe066', G.W * 0.7); K.caixa(c, G.W / 2 - l / 2, yy + 18, l, 14, 7, 'rgba(12,16,28,.62)'); K.caixa(c, G.W / 2 - l / 2, yy + 18, Math.max(14, l * gan.h), 14, 7, '#4ade80'); }
      const r = lad, d = Math.round(r.s - m.p.s); if (vo && d > 6 && d < 260 && r.q === 'foge') { const q = m.noSitio(r.s, r.x), e = noEcra([q.x, r.y + 2.5, q.z], vo, G.W, G.H); if (e && e[0] > 0 && e[0] < G.W) K.letra(c, '▼', e[0], e[1] - 8 - Math.abs(Math.sin(t * 5)) * 6, 24, certo(d) ? '#4ade80' : '#ff5a5a'); } K.caixa(c, x, y, w, 50, 14, 'rgba(12,16,28,.62)'); K.emoji(c, '🏍️', x + 24, y + 26, 28); K.letra(c, r.nome, x + 46, y + 15, 16, '#fff', w - 130, 'left'); K.letra(c, d >= 0 ? '⬆️ ' + d + ' m' : '⬇️ ' + -d + ' m', x + 46, y + 36, 17, certo(d) ? '#4ade80' : '#ffd166', 110, 'left');
      for (let i = 0; i < (H.moto() ? 0 : r.precisa); i++) { K.circ(c, x + w - 22 - i * 30, y + 25, 11, i < r.furos ? '#ef4444' : '#15171c', '#cfd4dd', 3); K.letra(c, i < r.furos ? '✕' : '', x + w - 22 - i * 30, y + 26, 14, '#fff'); } K.letra(c, 'LADRÃO ' + (m.D.terra + 1) + ' de 5' + (m.D.din ? '  💰 ' + m.D.din : ''), x + 4, y + 66, 15, '#fff', w, 'left'); void t; branco(c, G.W, G.H);
    };
    H.botoes = function (c, rx, by, r, t) {
      if (mau()) { const x = rx - r * 1.8, y = by - r * 1.66, q = r * 0.84, ok = pol.some(function (w) { const d = w.s - m.p.s; return !(w.tonto > 0) && d < -4 && d > -45 && Math.abs(w.x - m.p.x) < 2; }); K.botao(c, 'picos', x, y, q, '🛢️', { cor: ok ? '#4ade80' : '#fca5a5', nome: 'ÓLEO', brilha: carga >= 1 && ok, apagado: carga < 1 }); c.lineWidth = 6; c.strokeStyle = '#ffe066'; c.beginPath(); c.arc(x, y, q * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * carga); c.stroke(); if (m.fase === 'corre' && m.tempo < 7 && !fg.junto) K.letra(c, '🛢️ Larga óleo quando eles estão atrás de ti!', G.W / 2, G.H * 0.3, 20, '#ffd166', G.W * 0.55); return; }
      const d = lad.s - m.p.s, ok = certo(d) || !H.moto() && lad.q === 'foge' && d < -4 && Math.abs(lad.x - m.p.x) < LARG, x = rx - r * 1.8, y = by - r * 1.66, q = r * 0.84; K.botao(c, 'picos', x, y, q, H.moto() ? '🪝' : '▲▲▲', { cor: ok ? '#4ade80' : '#fca5a5', nome: H.moto() ? 'GANCHO' : 'PICOS', brilha: carga >= 1 && ok, apagado: carga < 1 }); c.lineWidth = 6; c.strokeStyle = '#ffe066'; c.beginPath(); c.arc(x, y, q * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * carga); c.stroke();
      if (m.fase === 'corre' && m.tempo < 9 && lad.q === 'foge') K.letra(c, H.moto() ? '🪝 Chega perto, aponta e atira o gancho!' : '🔺 Põe a marca no caminho da mota!', G.W / 2, G.H * 0.3, 20, '#ffd166', G.W * 0.55); void t;
    };
    H.ver = function () { return { lad: lad, picos: picos, oleo: oleo, carga: carga, certo: certo, ALC: ALC, fura: fura, ft: ft, lev: lev, resg: resg, gan: gan, fugas: fugas, levar: comecaLevar, prende: prende, fg: fg, pol: pol, preso: preso, acabaFuga: acabaFuga }; };
    return H;
  });
})();
