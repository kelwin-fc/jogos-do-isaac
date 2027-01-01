/* O CARRO DA POLÍCIA (o Isaac, 2027-01-01: "somos o polícia, pomos uma rede de picos, o mau cai da mota e vai para a
   prisão... igualzinho àquele carro que parece de verdade"). Usa o motor d'O Carro Branco (G.criaCorrida, js/carrobranco.js).
   - cinco terras, um irmão Faísca em cada uma (são cinco gémeos), a fugir de mota com um saco de brinquedos;
   - 🔺 a tábua de picos cai 62 metros à frente do nosso carro (ou atrás, se já o passámos): tem de ficar no caminho dele;
   - ele desvia-se, larga óleo e, da terceira terra em diante, aguenta a primeira: só cai à segunda;
   - 💰 quem o apanha recebe dinheiro, que fica guardado;
   - quando cai, abre-se uma almofada gigante: ninguém se magoa. Algemas, prisão simpática e um pedido de desculpa;
   - quem chega ao fim da terra sem o apanhar volta a passar nela: nunca há derrota. */
(function () {
  const TAU = Math.PI * 2, LADRAO = { nome: 'o Faísca', pele: '#f6cfae', cab: '#c4682a', olho: '#3c6a8a', corte: 'caracois' };
  const IRMAOS = [{ n: 'ZECA FAÍSCA', c: '#e01b24' }, { n: 'NECA FAÍSCA', c: '#22a24a' }, { n: 'TECA FAÍSCA', c: '#ff8a00' }, { n: 'JUCA FAÍSCA', c: '#8b3fe0' }, { n: 'BECA FAÍSCA', c: '#15171c' }];
  const CIVIS = ['#1456c4', '#f2b705', '#138a72', '#e8e9ee', '#c8553d'], ALC = 62, LARG = 3, FUNDO = 1.6;
  G.criaCorrida('policia3d', 'isaac-policia3d', [{ salta: 'jump', turbo: 'fire', vista: 'horn', trava: 'down', picos: 'campo' }, { salta: 0, turbo: 2, vista: 3, trava: 1, picos: 5 }], function (m) {
    const K = m.K, V3 = m.V3, C3 = m.C3, cor = m.cor, DS = m.DS, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, H = {};
    let lad, picos = [], oleo = [], carga = 1, proxOleo = 4, sir = 0, flash = 0, box = null, ft = 0, oops = 0, visto = 0, uo = null;
    const sm = function (a, b, v) { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
    H.ola = 'Somos a polícia! Vamos apanhar os irmãos Faísca!'; H.titulo = 'O CARRO DA POLÍCIA'; H.cel = [0.75, 0.375];
    H.resumo = function () { return 'RONDA ' + m.D.n + '  ·  5 ladrões de mota' + (m.D.taca ? '  ·  🔒 ' + m.D.taca + ' na prisão' : '') + (m.D.din ? '  ·  💰 ' + m.D.din + ' €' : ''); };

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
      b = E.obra(); for (const s of [-1, 1]) b.torno([[0, 0.33, D2, 0.1], [s * 0.06, 0.32, D2, 0.1], [s * 0.085, 0.28, '#17181d', 0.15], [s * 0.075, 0.225, D2, 0.1], [s * 0.05, 0.22, AC, 0.95], [s * 0.03, 0.19, '#4a4e58', 0.8]], 32, 0); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; b.tubo([[0, 0, 0], [0, Math.cos(a) * 0.21, Math.sin(a) * 0.21]], 0.014, AC, 0.9, 0, 6); } b.bola(0, 0, 0, 0.07, 0.05, 0.05, AC, 0.9, 0, null, 12, 8); M.pRoda = E.malha(b);
      // o saco dos brinquedos roubados
      b = E.obra(); b.bola(0, 0.95, 1.12, 0.3, 0.34, 0.27, '#b98a4a', 0.05, 2, null, 22, 16); b.tubo([[0, 1.22, 1.12], [0, 1.36, 1.14]], [0.07, 0.13], '#a87a3e', 0.05, 2, 12); b.tubo([[-0.08, 1.24, 1.12], [0.08, 1.24, 1.12]], 0.03, '#d62839', 0.2, 0, 8); b.bola(0.13, 1.36, 1.08, 0.08, 0.09, 0.08, '#8a5a34', 0.1, 2, null, 12, 10); for (const e of [-1, 1]) b.bola(0.13 + e * 0.06, 1.43, 1.08, 0.03, 0.03, 0.03, '#8a5a34', 0.1, 2, null, 8, 6); b.bola(-0.12, 1.38, 1.15, 0.075, 0.075, 0.075, '#1f8fff', 0.9, 0, null, 14, 10); M.pSaco = E.malha(b);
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
    };

    /* ---------------- a perseguição ---------------- */
    H.prepara = function () {
      const p = m.p, n = m.D.terra; picos = []; oleo = []; carga = 1; proxOleo = 4; box = null; oops = 0; visto = 0;
      lad = { moto: true, q: 'foge', t: 0, furos: 0, precisa: n + m.D.n > 2 ? 2 : 1, s: p.s + 110, x: 0, v: 0, y: 0, base: 0, jeito: 0.5, psi: 0, rodas: 0, air: 0, agil: 4.3 + n * 0.45 + Math.min(1.5, m.D.n * 0.2), alvo: 0, ta: 1, c: cor(IRMAOS[n].c), nome: IRMAOS[n].n, lean: 0, fuga: 0 };
      m.riv = [lad].concat(CIVIS.map(function (c, i) { return { nome: '', c: cor(c), num: 0, s: p.s + 190 + i * 120, x: i % 2 ? 3.5 : -3.5, lado: i % 2 ? 3.5 : -3.5, v: 30, y: 0, alvo: 0, jeito: (i * 0.37) % 1, quem: 4, psi: 0, rodas: 0, air: 0 }; })); m.riv.forEach(function (r) { r.y = r.base = m.chaoEm(r.s, r.x); });
    };
    H.vel = function (r, d) {
      if (!r.moto) { if (d < -80) { r.s = m.p.s + rnd(380, 620); r.x = r.lado; r.base = r.y = m.chaoEm(r.s, r.x); r.v = 36; } return 34 + r.jeito * 10 + m.D.terra * 1.5; }
      let v = 58 + m.D.terra * 1.7 + Math.min(8, m.D.n * 1.2) - r.furos * 6 + 5 * Math.sin(m.tempo * 0.7 + 1) + (r.fuga > 0 ? 13 : 0); if (d > 80) v -= clamp((d - 80) / 4, 0, 26); if (d > 150) v = Math.min(v, m.p.v * 0.7 + 4); if (d < -12) v += clamp(-d / 12, 0, 9); return v;
    };
    H.pista = function (r, q, d, dt) {
      if (!r.moto) { const e = m.obs.find(function (o) { return !o.foi && o.q === 'pedra' && o.s > r.s && o.s - r.s < 70; }); return e && Math.abs(e.x - r.lado) < 3 ? q : r.lado; }
      r.ta -= dt; r.fuga = Math.max(0, r.fuga - dt); if (r.ta < 0) { r.ta = rnd(0.7, 1.7) - m.D.terra * 0.08; r.alvo = rnd(-5.3, 5.3); } let a = r.alvo;
      // não bate nos carros nem nas pedras
      for (const w of m.riv) if (!w.moto && w.s - r.s > -4 && w.s - r.s < 42 && Math.abs(w.x - a) < 2.4) a = w.x > 0 ? -2.2 - m.D.terra * 0.3 : 2.2 + m.D.terra * 0.3; for (const o of m.obs) if (!o.foi && o.q === 'pedra' && o.s - r.s > 0 && o.s - r.s < 55 && Math.abs(o.x - a) < 2.1) a = o.x > 0 ? o.x - 3.4 : o.x + 3.4;
      // vê os picos cair e tenta fugir-lhes
      for (const k of picos) if (k.t >= k.voo && k.s > r.s && k.s - r.s < 30 + m.D.terra * 4 && Math.abs(k.x - r.x) < LARG + 0.9) a = k.x + (r.x >= k.x ? 1 : -1) * (LARG + 1.3) * (Math.abs(k.x + (r.x >= k.x ? 1 : -1) * 3.8) > 6.2 ? -1 : 1);
      return clamp(a, -6, 6);
    };
    function atira() {
      const p = m.p, d = lad.s - p.s; if (carga < 1 || lad.q !== 'foge' || p.agua > 0 || p.box) return; carga = 0; const tras = d < -2, voo = tras ? 0.12 : 0.34; picos.push({ s0: p.s, s: tras ? p.s - 6 : p.s + ALC + p.v * voo, x0: p.x, x: p.x, t: 0, voo: voo, y0: p.y }); K.sfx('clong'); K.sfx('whoosh');
    }
    function fura() {
      const r = lad; r.furos++; K.sfx('ping'); K.sfx('quebra'); m.sopra(r.s, r.x, r.y + 0.2, 22, { c: [0.8, 0.8, 0.82], a: 0.5, r: 0.25, cr: 1.6, sobe: 2, f: 3, d: 0.9 });
      if (r.furos < r.precisa) { r.v *= 0.8; r.fuga = 2.2; m.p.feliz = 2; { const q = r.precisa - r.furos; K.banner('💥 PNEU FURADO! ' + (q > 1 ? 'FALTAM ' + q : 'FALTA 1') + '!', 1500); K.diz(q > 1 ? 'Boa! Faltam duas vezes!' : 'Boa! Falta mais uma vez!', true); } return; }
      r.q = 'cai'; r.t = 0; r.vy = 8.5; r.h = 0.3; r.gira = rnd(0, 1) < 0.5 ? -1 : 1; m.p.feliz = 5; G.shake = 0.4; K.sfx('whee'); K.sfx('balao'); const din = 100 + m.D.terra * 50; m.D.din = (m.D.din || 0) + din; r.din = din; m.guarda(); K.sfx('star'); K.banner('🛵 CAIU! 💰 +' + din + ' €', 2200); K.diz('Apanhado! Ganhámos ' + din + ' euros!', true); m.sopra(r.s, r.x, r.y + 1.4, 46, { c: [1, 0.8, 0.12], a: 1, r: 0.11, cr: 0, sobe: 10, f: 6, g: 11, d: 2 }); oleo = [];
      for (let i = 0; i < 4; i++) m.sopra(r.s, r.x, r.y + 1, 12, { c: [[1, 0.3, 0.4], [0.2, 0.6, 1], [1, 0.8, 0.1], [0.3, 0.9, 0.4]][i], a: 0.95, r: 0.09, cr: 0, sobe: 9, f: 5, g: 11, d: 1.6 });
    }
    H.passo = function (dt) {
      const p = m.p, r = lad; r.t += dt; r.lean = lerp(r.lean, clamp(-r.psi * 7, -0.65, 0.65), Math.min(1, dt * 7)); carga = Math.min(1, carga + dt / 2.6); p.tur = Math.min(1, p.tur + dt * 0.03); oops = Math.max(0, oops - dt); flash = Math.max(0, flash - dt * 1.6);
      sir -= dt; if (sir < 0) { sir = 9; K.sfx('sirene'); } if (K.tocou('picos')) atira();
      for (const k of picos) { const a = k.t; k.t += dt; if (a < k.voo && k.t >= k.voo) { K.sfx('clong'); m.sopra(k.s, k.x, m.chaoEm(k.s, k.x) + 0.1, 8, { c: [0.7, 0.66, 0.6], a: 0.3, r: 0.3, cr: 1.5, f: 3 }); } if (k.t >= k.voo && r.q === 'foge' && !k.usada) { const ant = r.s - r.v * dt - 1; if (ant <= k.s && r.s + 0.6 >= k.s) { if (Math.abs(r.x - k.x) < LARG + 0.25 && r.y - m.chaoEm(r.s, r.x) < 0.5) { k.usada = true; fura(); } else if (!k.falhou) { k.falhou = true; if (Math.abs(r.x - k.x) < LARG + 2) { K.banner('😮 QUASE!', 800); K.sfx('apito'); } } } } }
      picos = picos.filter(function (k) { return k.t < 7 && k.s > p.s - 90; });
      if (r.q === 'foge') {
        const d = r.s - p.s; if (!visto && m.tempo > 2) { visto = 1; K.diz(r.nome.toLowerCase() + ' roubou os brinquedos! Atira os picos!', true); }
        if (m.tempo < 1.5) r.v = Math.max(r.v, 52); proxOleo -= dt; if (proxOleo < 0 && d > 16 && d < 110 && !m.GAP[Math.floor(r.s / DS)]) { proxOleo = rnd(3.4, 5.2) - m.D.terra * 0.45; oleo.push({ s: r.s - 2, x: r.x, a: rnd(0, 6) }); K.sfx('splash'); }
        for (const o of oleo) if (!o.foi && Math.abs(o.s - p.s) < 1.9 && Math.abs(o.x - p.x) < 1.9 && !p.ar && !p.box && !(p.agua > 0)) { o.foi = 1; oops = 1; p.pat = 1; p.der += 0.5 * (Math.random() < 0.5 ? -1 : 1); p.psi += p.der * 0.5; p.v *= 0.72; p.dano = Math.min(100, (p.dano || 0) + 6); K.sfx('whee'); K.banner('🛢️ ÓLEO! Escorrega!', 1000); G.shake = 0.3; }
        oleo = oleo.filter(function (o) { return o.s > p.s - 40; });
        // fim da terra: dá-se a volta e passa-se outra vez
        const fim = (m.I0 + (m.D.terra + 1) * m.LT - 75) * DS; if (p.s > fim && !p.box && !(p.agua > 0)) { const q = (m.LT - 190) * DS; p.s -= q; p.ar = false; p.x *= 0.4; p.y = m.chaoEm(p.s, p.x); m.riv.forEach(function (w) { w.s -= q; w.base = w.y = m.chaoEm(w.s, w.x); }); m.obs.forEach(function (o) { o.foi = 0; o.viu = false; }); picos = []; oleo = []; m.limpaRiscos(); flash = 1; K.sfx('whoosh'); K.banner('🔄 OUTRA VOLTA! Ele ainda anda por aqui', 1900); p.salvo = 2; }
      }
    };
    // depois de ele cair, o carro vai lá ter sozinho
    H.conduz = function (dt) {
      const p = m.p, r = lad; if (r.q === 'foge') return false; p.agua = 0; p.box = null; p.mar = false; p.tira = 0; p.uso = 0; p.st *= 1 - Math.min(1, dt * 6);
      const i = Math.floor(r.s / DS), mau = m.GAP[i] || m.GAP[i + 2] || m.Y[i] - m.B[i] > 0.15 || m.Y[i + 3] - m.B[i + 3] > 0.15;
      if (r.q === 'cai') { r.v = mau ? Math.max(20, r.v - dt * 10) : Math.max(0, r.v - dt * 27); r.s += r.v * dt; r.x = lerp(r.x, clamp(r.x, -3, 3), dt); r.y = m.GAP[i] ? lerp(r.y, m.B[i] + 1.5, 0.3) : m.chaoEm(r.s, r.x); r.vy -= 17 * dt; r.h += r.vy * dt; if (r.h < 0.42) { r.h = 0.42; if (r.vy < -2) { r.vy *= -0.55; K.sfx('boing'); } else r.vy = 0; } }
      const alvo = r.s - 7.5, d = alvo - p.s, ax = r.x > 0 ? r.x - 3.4 : r.x + 3.4; if (d > 0) { const v = Math.min(75, Math.sqrt(2 * 21 * d) + 1); p.pat = p.v > v + 1 && p.v > 20 ? 0.6 : p.pat * 0.9; p.v = p.v > v ? Math.max(v, p.v - 45 * dt) : Math.min(v, p.v + 22 * dt); p.s += Math.min(d, p.v * dt); } else { p.v = Math.max(0, p.v - 45 * dt); p.s += p.v * dt + d * Math.min(1, dt * 1.6); } p.rodas += p.v * dt / 0.36;
      p.x = lerp(p.x, clamp(ax, -5.5, 5.5), Math.min(1, dt * 2.2)); p.psi *= 1 - Math.min(1, dt * 5); p.der *= 1 - Math.min(1, dt * 5); const ch = m.chaoEm(p.s, p.x); if (m.GAP[Math.floor(p.s / DS)]) { p.y = lerp(p.y, m.B[Math.floor(p.s / DS)] + 1.5, 0.3); } else if (p.y > ch + 0.05) { p.vy = (p.vy || 0) - 17 * dt; p.y = Math.max(ch, p.y + Math.min(0, p.vy) * dt); } else { p.y = ch; p.vy = 0; } p.ar = false; p.incl = m.inclina(p.s);
      for (const w of m.riv) if (!w.moto && Math.abs(w.s - r.s) < 45) w.x = lerp(w.x, r.x > 0 ? -6 : 6, dt * 4);
      if (r.q === 'cai' && r.v < 0.5 && Math.abs(alvo - p.s) < 1.5 && r.t > 2) { r.q = 'espera'; r.t = 0; K.diz('Carrega nas algemas!', true); }
      if (r.q === 'espera' && (r.t > 8 || r.t > 0.3 && (K.tocou('algemas') || K.tocou('picos') || K.tocou('salta') || K.tocou('turbo')))) { r.q = 'preso'; r.t = 0; K.sfx('algemas'); K.sfx('clic'); m.p.feliz = 4; }
      if (r.q === 'preso' && r.t > 0.9) prende();
      return true;
    };
    function prende() { const p = m.p; box = m.boxes.slice().sort(function (a, b) { return Math.abs(a.s - p.s) - Math.abs(b.s - p.s); })[0]; p.s = box.s + 1; p.x = 3.4; p.y = m.chaoEm(p.s, p.x); p.v = p.psi = p.pat = p.der = 0; m.limpaRiscos(); ft = 0; flash = 1; m.fase = 'prisao'; m.D.taca++; lad.estrelas = m.tempo < 55 ? 3 : m.tempo < 110 ? 2 : 1; m.guarda(); }
    H.fases = { prisao: function (dt) {
      const a = ft; ft += dt; flash = Math.max(0, flash - dt * 1.6); const em = function (x) { return a < x && ft >= x; }; m.p.pat = 0;
      if (em(1.7)) { K.sfx('prisao'); K.sfx('clong'); G.shake = 0.25; K.chuva(50); } if (em(2.3)) K.diz('Desculpa! Não volto a roubar brinquedos!', true); if (em(3.1)) K.sfx('tada');
      if (ft > 3 && (K.tocou('segue') || K.tocou('salta') || K.tocou('turbo') || K.tocou('picos'))) { const D = m.D; if (D.terra === 4) { D.terra = 0; D.n++; K.chuva(120); K.diz('Apanhaste os cinco irmãos Faísca! És o chefe da polícia!', true); } else D.terra++; m.prepara(); flash = 1; m.guarda(); if (D.terra) m.parte(); else m.fase = 'menu'; }
    } };
    H.semBox = function (b) { return b === box; };

    /* ---------------- pintar ---------------- */
    function daqui(c, o, y) { return V3.base(c.r, c.u, [-c.f[0], -c.f[1], -c.f[2]], [c.x - o[0], c.y + (y || 0) - o[1], c.z - o[2]]); }
    function naCasa(b, x, y, z) { const w = m.noSitio(b.s, 0), c = Math.cos(w.h), s = Math.sin(w.h); return [w.x + c * x - s * z, m.B[b.i] + y, w.z + s * x + c * z]; }
    function pessoa(ops, M, E, quem, roupa, cel, mo) { const pe = G.carrinhos3D.pessoa(E, quem, roupa); void M; ops.push({ m: pe.pe, M: mo, sombra: true }, { m: pe.cabeca, M: V3.vezes(mo, V3.anda(0, pe.y, 0)), cel: cel, sombra: true }); }
    H.desenha = function (ops, vid, pts, cam, t, A) {
      const M = m.M, E = M.E, o = uo = cam.o, p = m.p, r = lad, c0 = cam.c, mc = daqui(c0, o), pisca = Math.floor(t * 7) % 2;
      ops.push({ m: M.pArco, M: mc, sombra: true }); [-1, 1].forEach(function (e, i) { const liga = pisca === i, cr = e < 0 ? [1, 0.05, 0.08] : [0.08, 0.25, 1], x = e * 0.34; ops.push({ m: M.pLuz[i + (liga ? 2 : 0)], M: V3.vezes(mc, V3.anda(x, 0, 0)) }); if (liga) { const q = [0, 1, 2].map(function (k) { return [c0.x, c0.y, c0.z][k] + c0.r[k] * x + c0.u[k] * 1.33 - c0.f[k] * 0.98 - o[k]; }); pts.push(q[0], q[1], q[2], 1.2 + A.noite * 0.3, cr[0], cr[1], cr[2], 0.14 + A.noite * 0.02); } });
      if (m.fase === 'prisao' && box) {
        const q = m.noSitio(box.s, 0), rd = V3.rodaY(-q.h), y = m.B[box.i], base = V3.vezes(V3.anda(q.x - o[0], y - o[1], q.z - o[2]), rd), ab = 1 - sm(1.1, 1.7, ft), anda = sm(0.1, 1.2, ft), pe = function (x, z, a, pulo) { return V3.vezes(V3.vezes(base, V3.anda(x, 0.2 + (pulo || 0), z)), V3.rodaY(a)); };
        ops.push({ m: M.pCasa, M: base, sombra: true }, { m: M.pPorta, M: V3.vezes(base, V3.anda(0, 0, ab * 2.1)), sombra: true }); pessoa(ops, M, E, 7, 9, [0.75, ft > 3.2 ? 0.125 : 0], pe(lerp(-8.4, -10.3, anda), -2.9, -Math.PI / 2, anda < 1 ? Math.abs(Math.sin(t * 9)) * 0.06 : 0));
        pessoa(ops, M, E, [0, 1, 4, 5][m.D.quem], 8, C3.cara(m.D.quem, ft > 1.7 ? 2 : 0), pe(-8.1, 0.5, -Math.PI / 2 - 0.35, ft > 1.7 ? Math.abs(Math.sin(t * 6)) * 0.09 : 0)); ops.push({ m: M.pSaco, M: V3.vezes(base, V3.anda(-8.3, -0.35, 1.0)), sombra: true }); return;
      }
      if (m.fase === 'menu') return;
      const d = r.s - p.s; if (d > -60 && d < 700) {
        const ch = m.chaoEm(r.s, r.x), cai = r.q !== 'foge', k = cai ? Math.min(1, r.q === 'cai' ? r.t * 2.5 : 1) : 0, c = m.corpoEm(r.s - k * 2.4, r.x + k * 2.9 * (r.x > 0 ? 1 : -1), r.y + k * 0.16, r.psi + k * 1.9 * (r.gira || 1), m.GAP[Math.floor(r.s / DS)] ? 0 : Math.atan(m.inclina(r.s)), r.lean * (1 - k) + k * 1.32 * (r.gira || 1)), mo = V3.vezes(daqui(c, o), [1.2, 0, 0, 0, 0, 1.2, 0, 0, 0, 0, 1.2, 0, 0, 0, 0, 1]), g = G.carrinhos3D.pessoa(E, 7, 9), roda = V3.rodaX(-(r.rodas * 0.36 / 0.33 % TAU)), so = Math.abs(d) < 45;
        ops.push({ m: M.pMota, M: mo, tinta: r.c, sombra: so }); [-0.98, 1.0].forEach(function (z) { ops.push({ m: M.pRoda, M: V3.vezes(V3.vezes(mo, V3.anda(0, 0.33, z)), roda), sombra: so }); }); if (!cai) ops.push({ m: M.pSaco, M: mo, sombra: so });
        if (!cai) ops.push({ m: g.sentado, M: mo, sombra: so }, { m: M.pernas[4], M: mo, sombra: so }, { m: g.cabeca, M: V3.vezes(mo, V3.anda(0, 0.95, 0.44)), cel: [0.75, r.q === 'foge' ? 0 : 0.125], sombra: so });
        else { const c2 = m.corpoEm(r.s, r.x, r.y, 0.5, Math.atan(m.inclina(r.s)), 0), m2 = daqui(c2, o), inc = Math.min(1, r.q === 'cai' ? r.t * 3 : 1), ap = 1 - 0.12 * Math.max(0, 1 - Math.abs(r.h - 0.42) * 2) * (Math.abs(r.vy) > 1 ? 1 : 0); ops.push({ m: M.pPuf, M: V3.vezes(m2, [inc, 0, 0, 0, 0, inc * ap, 0, 0, 0, 0, inc, 0, 0, 0, 0, 1]), sombra: true }); const m3 = V3.vezes(V3.vezes(daqui(c2, o, r.h), V3.rodaY(Math.PI * (r.q === 'cai' ? 0.9 : 1.85) + (r.q === 'cai' ? Math.max(0, 1.4 - r.t) * 6 : 0))), V3.rodaX(r.q === 'cai' ? Math.max(0, 1 - r.t) * -1.2 : 0)); ops.push({ m: g.sentado, M: m3, sombra: true }, { m: M.pernas[4], M: m3, sombra: true }, { m: g.cabeca, M: V3.vezes(m3, V3.anda(0, 0.95, 0.44)), cel: [0.75, r.q === 'foge' ? 0 : 0.125], sombra: true });
          if (r.q !== 'cai' || r.t > 1) for (let i = 0; i < 5; i++) { const a = t * 3 + i / 5 * TAU; pts.push(c2.x + Math.cos(a) * 0.5 - o[0], r.y + r.h + 1.45 - o[1], c2.z + Math.sin(a) * 0.5 - o[2], 0.16, 1, 0.85, 0.2, 1); } }
        if (r.furos && !cai && Math.random() < 0.5) m.sopra(r.s - 1, r.x, ch + 0.1, 1, { c: [0.3, 0.3, 0.32], a: 0.4, r: 0.2, cr: 1.6, sobe: 1 });
      }
      for (const k of picos) { const u = Math.min(1, k.t / k.voo), s = lerp(k.s0, k.s, u), x = lerp(k.x0, k.x, u), y = u < 1 ? lerp(k.y0 + 1.3, m.chaoEm(k.s, k.x), u) + Math.sin(u * Math.PI) * 3.2 : m.chaoEm(s, x), e = u < 1 ? 0.25 : Math.min(1, 0.25 + (k.t - k.voo) * 9), c = m.corpoEm(s, x, y, u < 1 ? u * 9 : 0, u < 1 ? 0 : Math.atan(m.inclina(s)), 0); ops.push({ m: M.pPicos, M: V3.vezes(daqui(c, o), [e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), sombra: true }); }
      for (const q of oleo) { const c = m.corpoEm(q.s, q.x, m.chaoEm(q.s, q.x) + 0.02, 0, Math.atan(m.inclina(q.s)), 0); ops.push({ m: M.pOleo, M: V3.vezes(daqui(c, o), V3.rodaY(q.a)) }); }
      // onde vão cair os picos: verde quando ele está mesmo no caminho
      if (m.fase === 'corre' && r.q === 'foge' && carga >= 1 && !p.ar && !p.box && !(p.agua > 0)) { const s = d < -2 ? p.s - 6 : p.s + ALC, c = m.corpoEm(s, p.x, m.chaoEm(s, p.x) + 0.03, 0, Math.atan(m.inclina(s)), 0); if (!m.GAP[Math.floor(s / DS)]) vid.push({ m: M.pMira, M: daqui(c, o), tinta: certo(d) ? [0.15, 1, 0.3] : [1, 0.85, 0.2], alfa: 0.38 + 0.12 * Math.sin(t * 9) }); }
    };
    function certo(d) { return Math.abs(lad.x - m.p.x) < LARG - 0.3 && d > 8 && d < ALC - 3; }
    H.camara = function (t, deit) {
      const c = m.corpoEm(m.p.s, m.p.x, m.p.y, m.p.psi, m.p.pit, m.p.rol); let o, a, fov;
      if (m.fase === 'prisao' && box) { const k = sm(0, 2.2, ft); o = naCasa(box, lerp(-0.5, -5.5, k) + (deit ? 0 : 2.8), 2.0, lerp(2.6, -1.0, k) + Math.sin(t * 0.5) * 0.15); a = naCasa(box, -11, 1.25, lerp(-0.6, -1.5, k)); fov = deit ? 0.9 : 1.15; }
      else if (lad && m.fase === 'corre' && (lad.q === 'espera' || lad.q === 'preso')) { const e = lad.x > 0 ? -1 : 1, q = m.noSitio(lad.s + 5.6, lad.x + e * 2.6), w = m.noSitio(lad.s - 1.5, lad.x - e * 0.5); o = [q.x, lad.y + 1.9 + Math.sin(t) * 0.1, q.z]; a = [w.x, lad.y + 0.9, w.z]; fov = deit ? 0.85 : 1.2; }
      else if (lad && m.fase === 'corre' && lad.q === 'cai') { const e = lad.x > 0 ? 1 : -1, q = m.noSitio(lad.s - 8.5 + Math.min(3, lad.t), lad.x + e * 1.2), w = m.noSitio(lad.s, lad.x); o = [q.x, lad.y + 2.5, q.z]; a = [w.x, lad.y + 0.9 + Math.min(1.5, (lad.h || 0) * 0.3), w.z]; fov = deit ? 0.95 : 1.25; }
      else return null; return { o: o, dir: V3.uni([a[0] - o[0], a[1] - o[1], a[2] - o[2]]), fov: fov, perto: 0.1, cima: [0, 1, 0], semCara: false, c: c };
    };
    // de um ponto do mundo para o ecrã
    function noEcra(w, o, W, H2) { const V = m.M.E.VP, x = w[0] - o[0], y = w[1] - o[1], z = w[2] - o[2], q = V[3] * x + V[7] * y + V[11] * z + V[15]; return q > 0 ? [((V[0] * x + V[4] * y + V[8] * z + V[12]) / q + 1) / 2 * W, (1 - (V[1] * x + V[5] * y + V[9] * z + V[13]) / q) / 2 * H2] : null; }
    function branco(c, W, H2) { if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, flash) + ')'; c.fillRect(0, 0, W, H2); } }
    H.ecra = function (c, W, H2, sa, t, deit) {
      if (m.fase === 'prisao') {
        K.letra(c, '💰 ' + (m.D.din || 0) + ' €' + (lad.din ? '  (+' + lad.din + ')' : ''), deit ? sa.l + 20 : W / 2, deit ? H2 - sa.b - 40 : sa.t + 200, 24, '#ffd166', 260, deit ? 'left' : null); K.letra(c, '🔒 ' + lad.nome + ' ESTÁ PRESO!', W / 2, sa.t + (deit ? 34 : 100), deit ? 32 : 30, '#ffe066', W - 40); if (ft > 2.3) { const w = Math.min(W * 0.62, 360); K.caixa(c, W / 2 - w / 2, sa.t + (deit ? 58 : 130), w, 38, 16, '#fff', '#15171c', 3); c.font = 'bold 17px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#15171c'; c.fillText('Desculpa! Não volto a roubar brinquedos.', W / 2, sa.t + (deit ? 78 : 150), w - 16); }
        for (let i = 0; i < 3; i++) if (ft > 1.9 + i * 0.3) K.emoji(c, i < lad.estrelas ? '⭐' : '▫️', W / 2 + (i - 1) * 54, H2 - sa.b - (deit ? 46 : 190), i < lad.estrelas ? 44 : 26); if (ft > 3) { const u = m.D.terra === 4; K.botao(c, 'segue', deit ? W - sa.r - 78 : W / 2, H2 - sa.b - 82, 50, '▶️', { cor: '#22c55e', brilha: true, nome: u ? 'FIM DA RONDA' : 'OUTRO LADRÃO' }); } branco(c, W, H2); return true;
      }
      if (lad.q !== 'foge' && m.fase === 'corre') { if (lad.q === 'espera') K.botao(c, 'algemas', deit ? W - sa.r - 100 : W / 2, H2 - sa.b - 100, 66, '🔗', { cor: '#ffd166', brilha: true, nome: 'ALGEMAS!' }); if (lad.q === 'preso') K.letra(c, '🔗 CLIC!', W / 2, H2 * 0.3, 54, '#ffe066'); branco(c, W, H2); return true; }
      return false;
    };
    H.topo = function (c, x, y, w, t) {
      const r = lad, d = Math.round(r.s - m.p.s); if (uo && d > 6 && d < 260 && r.q === 'foge') { const q = m.noSitio(r.s, r.x), e = noEcra([q.x, r.y + 2.5, q.z], uo, G.W, G.H); if (e && e[0] > 0 && e[0] < G.W) K.letra(c, '▼', e[0], e[1] - 8 - Math.abs(Math.sin(t * 5)) * 6, 24, certo(d) ? '#4ade80' : '#ff5a5a'); } K.caixa(c, x, y, w, 50, 14, 'rgba(12,16,28,.62)'); K.emoji(c, '🏍️', x + 24, y + 26, 28); K.letra(c, r.nome, x + 46, y + 15, 16, '#fff', w - 130, 'left'); K.letra(c, d >= 0 ? '⬆️ ' + d + ' m' : '⬇️ ' + -d + ' m', x + 46, y + 36, 17, certo(d) ? '#4ade80' : '#ffd166', 110, 'left');
      for (let i = 0; i < r.precisa; i++) { K.circ(c, x + w - 22 - i * 30, y + 25, 11, i < r.furos ? '#ef4444' : '#15171c', '#cfd4dd', 3); K.letra(c, i < r.furos ? '✕' : '', x + w - 22 - i * 30, y + 26, 14, '#fff'); } K.letra(c, 'LADRÃO ' + (m.D.terra + 1) + ' de 5' + (m.D.din ? '  💰 ' + m.D.din : ''), x + 4, y + 66, 15, '#fff', w, 'left'); void t; branco(c, G.W, G.H);
    };
    H.botoes = function (c, rx, by, r, t) {
      const d = lad.s - m.p.s, ok = certo(d) || d < -4 && Math.abs(lad.x - m.p.x) < LARG, x = rx - r * 1.8, y = by - r * 1.66, q = r * 0.84; K.botao(c, 'picos', x, y, q, '▲▲▲', { cor: ok ? '#4ade80' : '#fca5a5', nome: 'PICOS', brilha: carga >= 1 && ok, apagado: carga < 1 }); c.lineWidth = 6; c.strokeStyle = '#ffe066'; c.beginPath(); c.arc(x, y, q * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * carga); c.stroke();
      if (m.fase === 'corre' && m.tempo < 9) K.letra(c, '🔺 Põe a marca no caminho da mota!', G.W / 2, G.H * 0.3, 20, '#ffd166', G.W * 0.55); void t;
    };
    H.ver = function () { return { lad: lad, picos: picos, oleo: oleo, carga: carga, certo: certo, ALC: ALC, fura: fura, ft: ft }; };
    return H;
  });
})();
