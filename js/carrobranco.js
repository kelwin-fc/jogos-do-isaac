/* O CARRO BRANCO (o Isaac, 2026-12-31: "um carro de corrida branco numa corrida... verdadeiro... tem para nós
   saltarmos e ver a quem está a conduzir e podemos conduzir a grandes distâncias").
   Corrida em 3D a sério (js/gl3d.js) por cinco terras seguidas: 25 quilómetros, contra sete carros.
   - escolhe-se quem conduz (o Isaac, o pai, a Clote ou o Zé) e vê-se a cara dele sempre, na janelinha do canto;
   - 🎥 troca de vista: de trás, a cara do condutor, de dentro, de lado e à volta;
   - 🚘 põe e tira o teto, como um descapotável, mesmo a andar;
   - ⬆️ salta por cima dos troncos; as rampas atiram o carro por cima dos rios (é preciso ir depressa);
   - saltar, ir colado a trás de outro e aterrar direito enchem o turbo;
   - nunca há derrota: quem cai ao rio volta à estrada, e quem não ganha repete a corrida.
   O caminho fica guardado em cada terra, porque uma corrida leva uns seis minutos. */
(function () {
  const GUARDA = 'isaac-carrobranco', V3 = G.cria3D.V, cor = G.cria3D.cor, C3 = G.carro3D, TAU = Math.PI * 2;
  const DS = 5, LT = 1000, NT = 5, I0 = 40, FIM = I0 + LT * NT, TOT = FIM + 160, CH = 40, META = LT * NT * DS, GR = 17;
  const K = G.kit('carrobranco', { salta: 'jump', turbo: 'fire', vista: 'horn', trava: 'down', teto: 'campo' }, { salta: 0, turbo: 2, vista: 3, trava: 1, teto: 4 });
  const clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, S = {};
  const VISTAS = ['DE TRÁS', 'QUEM CONDUZ', 'DE DENTRO', 'DE LADO', 'À VOLTA'];
  // cada terra: céu, luz, névoa, cores do chão, tamanho dos montes e o que lá cresce (casa do atlas, altura mínima e máxima)
  const T = [
    { relva: 15, altE: 0.95, molha: 0, vol: 0.05, nome: 'A COSTA', ic: '🏖️', zen: '#2f7fd6', hor: '#cfe6f5', chao: '#6f7a55', sol: [0.5, 0.62, -0.6], solC: [3.1, 2.85, 2.4], nev: 0.00085, nuv: 0.34, mon: 0.5, neve: 0, monC: '#5d7a5a', cA: '#7f9a48', cB: '#b9a878', amp: 9, onda: 2.4, dens: 1.1, pl: [[2, 8, 13], [2, 7, 11], [3, 1.6, 3], [0, 6, 10]], erva: [6, 7], noite: 0 },
    { relva: 34, altE: 1.15, molha: 0.62, vol: 0.13, nome: 'A FLORESTA', ic: '🌲', zen: '#3b84cf', hor: '#c9ddd8', chao: '#4a5a35', sol: [-0.55, 0.5, -0.6], solC: [2.9, 2.6, 2.05], nev: 0.0012, nuv: 0.42, mon: 0.8, neve: 0.2, monC: '#3f5f43', cA: '#54803a', cB: '#6f7a45', amp: 26, onda: 8, dens: 4.4, pl: [[1, 11, 21], [1, 9, 17], [0, 9, 16], [0, 8, 14], [3, 1.5, 3]], erva: [6, 6, 7], noite: 0 },
    { relva: 5, altE: 0.9, molha: 0, vol: 0.09, nome: 'O DESERTO', ic: '🌵', zen: '#3f6fb5', hor: '#f3bd86', chao: '#9a6238', sol: [0.6, 0.24, -0.75], solC: [3.5, 2.15, 1.15], nev: 0.0009, nuv: 0.3, mon: 1, neve: 0, monC: '#a5532c', cA: '#cda878', cB: '#b3845a', amp: 17, onda: 6, dens: 0.55, pl: [[5, 3, 6.5], [5, 2.5, 5], [9, 4, 7], [8, 1, 1.8]], erva: [8], noite: 0 },
    { relva: 0, altE: 1, molha: 0.3, vol: 0.05, nome: 'A NEVE', ic: '❄️', zen: '#5b8fd0', hor: '#dfe8f2', chao: '#b9c6da', sol: [-0.4, 0.38, -0.75], solC: [2.5, 2.35, 2.2], nev: 0.0016, nuv: 0.5, mon: 1.5, neve: 1, monC: '#5a6a80', cA: '#e9eef6', cB: '#cfd9e8', amp: 32, onda: 10, dens: 2.9, pl: [[4, 9, 18], [4, 7, 14], [9, 5, 8]], erva: [8], noite: 0, neva: 1 },
    { relva: 14, altE: 0.7, molha: 1, vol: 0, nome: 'A CIDADE À NOITE', ic: '🌃', zen: '#0f1a40', hor: '#3c3f6c', chao: '#22263a', sol: [-0.35, 0.42, -0.8], solC: [0.62, 0.72, 1.05], nev: 0.0011, nuv: 0.3, mon: 0.6, neve: 0, monC: '#1a2036', cA: '#3f5a38', cB: '#55585f', amp: 5, onda: 3, dens: 0.5, pl: [[0, 6, 10], [3, 1.4, 2.4]], erva: [6], noite: 1, disco: 0.9988 }
  ];
  const RIVAIS = [{ n: 'BIA', c: '#c1121f' }, { n: 'TOMÉ', c: '#1456c4' }, { n: 'RITA', c: '#f2b705' }, { n: 'GIL', c: '#141519' }, { n: 'LÉO', c: '#e85d04' }, { n: 'MIA', c: '#7b2cbf' }, { n: 'ZÉ', c: '#138a72' }];
  const ORDEM = [1, 2, 3, 4, 6, 7, 8];      // o nosso é o 5, como os anos do Isaac

  let M = null, D, fase, ft, tempo, p, riv, obs, X, Z, Y, B, TH, KU, GAP, VAL, vista, fumo, hc, lugar, conta, avisos, tem3D = true, esc = 1, lentoT = 0, medT = 0, medN = 0, ult = 0, sombras = true, chega, rampas, tk = 0, fg = {}, qual = 0;

  /* ---------------- a estrada ---------------- */
  function dados(s) { return function () { s = (s * 16807) % 2147483647; return (s & 0xffffff) / 0x1000000; }; }
  function sm(a, b, v) { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function hz(i, j) { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); }
  function mancha(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(hz(i, j), hz(i + 1, j), u), lerp(hz(i, j + 1), hz(i + 1, j + 1), u), v); }
  function terraDe(i) { return clamp(Math.floor((i - I0) / LT), 0, NT - 1); }
  // a terra em que estamos e quanto já é a seguinte (mistura-se nos últimos 400 metros)
  function mistura(i) { const u = clamp((i - I0) / LT, 0, NT - 0.0001), k = Math.floor(u), f = u - k; return [k, Math.min(NT - 1, k + 1), k < NT - 1 ? sm(0.92, 1, f) : 0]; }
  function geraEstrada(n) {
    const r = dados(n * 7919 + 13), N = TOT + 2; X = new Float64Array(N); Z = new Float64Array(N); Y = new Float64Array(N); B = new Float64Array(N); TH = new Float64Array(N); KU = new Float32Array(N); GAP = new Uint8Array(N); VAL = new Float32Array(N); obs = []; rampas = [];
    const dif = Math.min(1, (n - 1) / 6); let i = I0 + 60, h = 0;
    while (i < FIM - 60) { i += 14 + Math.floor(r() * 46); const L = 22 + Math.floor(r() * 44), dura = r() < 0.3 + dif * 0.25, k0 = (dura ? 0.0052 + r() * (0.0018 + dif * 0.0012) : 0.0016 + r() * 0.003), s = h > 0.75 ? -1 : h < -0.75 ? 1 : r() < 0.5 ? -1 : 1, kk = Math.min(k0, 1.5 / (L * DS)); for (let j = 0; j < L && i + j < FIM; j++) KU[i + j] = s * kk * Math.min(1, j / 7, (L - 1 - j) / 7); h += s * kk * (L - 7) * DS; i += L; }
    // onde se salta: em cada terra há rios, rampas, troncos e pedras; ali a estrada é direita
    for (let t = 0; t < NT; t++) { let k = I0 + t * LT + 70; const lista = ['tronco', 'mesa', 'pedras', 'rio', 'tronco', 'pedras', 'rio', 'tronco', 'mesa', 'pedras', 'tronco', 'rio', 'pedras']; for (let q = lista.length - 1; q > 0; q--) { const w = 1 + Math.floor(r() * q); const x = lista[q]; lista[q] = lista[w]; lista[w] = x; } if (t === 0) lista.unshift('mesa'); for (const q of lista) { const passo = Math.round((62 - dif * 14) * (0.8 + r() * 0.4)); if (k > I0 + (t + 1) * LT - 60) break; obs.push({ q: q, i: k }); k += passo; } }
    for (const o of obs) { const salto = o.q === 'rio' || o.q === 'mesa', a = o.i - (salto ? 22 : 8), b = o.i + (salto ? 30 : 6); for (let j = a; j <= b; j++) KU[j] *= salto ? 0 : 0.35; for (let j = 1; j < 7; j++) { KU[a - j] *= j / 7; KU[b + j] *= j / 7; } }
    const f1 = r() * 6, f2 = r() * 6; for (let j = 1; j < N; j++) { TH[j] = TH[j - 1] + KU[j - 1] * DS; const m = (TH[j] + TH[j - 1]) / 2; X[j] = X[j - 1] + Math.sin(m) * DS; Z[j] = Z[j - 1] - Math.cos(m) * DS; }
    for (let j = 0; j < N; j++) { const m = mistura(j), a = lerp(T[m[0]].onda, T[m[1]].onda, m[2]); B[j] = 9 + a * (Math.sin(j / 61 + f1) + 0.55 * Math.sin(j / 27 + f2)) * 0.62 + a * 0.4; Y[j] = B[j]; }
    const L2 = []; for (const o of obs) {
      if (o.q === 'rio' || o.q === 'mesa') { const L = o.i, h2 = o.q === 'rio' ? 3.4 : 2.7, g = o.q === 'rio' ? 8 + Math.round(dif * 3) : 0; for (let j = -7; j <= 0; j++) Y[L + j] = B[L + j] + h2 * Math.pow((j + 7) / 7, 1.6); if (g) { for (let j = 0; j < g; j++) GAP[L + j] = 1; for (let j = 1; j < g; j++) VAL[L + j] = 13; for (let j = 0; j < 9; j++) Y[L + g + j] = B[L + g + j] + 1.1 * (1 - j / 9); } rampas.push({ i: L, g: g, q: o.q }); }
      else if (o.q === 'tronco') L2.push({ q: 'tronco', s: o.i * DS, x: 0, i: o.i }); else { const lado = r() < 0.5 ? -1 : 1, m = r(); [0, 1, 2].slice(0, dif > 0.3 ? 3 : 2).forEach(function (j) { L2.push({ q: 'pedra', s: o.i * DS + (m < 0.5 ? 0 : j * 11), x: j < 2 ? lado * (1.4 + j * 3.3) : -lado * 5.2, i: o.i, a: r() * 6 }); }); }
    }
    obs = L2;
  }
  function noSitio(s, x) { const q = clamp(s / DS, 0, TOT), i = Math.floor(q), u = q - i, h = lerp(TH[i], TH[i + 1], u); return { x: lerp(X[i], X[i + 1], u) + Math.cos(h) * x, z: lerp(Z[i], Z[i + 1], u) + Math.sin(h) * x, h: h, i: i, u: u, k: KU[i] }; }
  function chaoEm(s, x) { const q = clamp(s / DS, 0, TOT), i = Math.floor(q), u = q - i; if (GAP[i]) return lerp(B[i], B[i + 1], u) - 13; return Math.abs(x) > 7.6 ? lerp(B[i], B[i + 1], u) - 0.12 : lerp(Y[i], Y[i + 1], u); }
  function inclina(s) { let i = Math.floor(s / DS); if (GAP[i] || (i > 0 && Y[i + 1] - Y[i] < -1.5)) i = Math.max(1, i - 1); return (Y[i + 1] - Y[i]) / DS; }

  /* ---------------- construir o mundo aos bocados de 200 metros ---------------- */
  // do mais bonito ao mais leve: [tamanho, efeitos, sombras]
  const QUALI = [[1, 3, 1], [0.86, 3, 1], [0.8, 2, 1], [0.76, 1, 1], [0.7, 0, 1], [0.58, 0, 1], [0.5, 0, 0]];
  const QUAL = { 0: 'arv', 1: 'pin', 2: 'palma', 4: 'pin', 5: 'cacto' };
  const LADOS = [-330, -210, -140, -92, -60, -40, -27, -18, -12, -8.4, -6.8, 6.8, 8.4, 12, 18, 27, 40, 60, 92, 140, 210, 330];
  function alturaTerra(i, off) {
    const a = Math.abs(off), m = mistura(i), c = Math.cos(TH[i]), s = Math.sin(TH[i]), x = X[i] + c * off, z = Z[i] + s * off, amp = lerp(T[m[0]].amp, T[m[1]].amp, m[2]); let h = B[i] - (a < 8 ? 0.35 : 0.12);
    h += sm(13, 95, a) * amp * (mancha(x * 0.011, z * 0.011) * 1.5 - 0.42) + sm(10, 30, a) * (mancha(x * 0.06, z * 0.06) - 0.5) * 2.2; const mar = (m[0] === 0 ? 1 - m[2] : 0) * sm(17, 46, off); if (mar > 0) h = lerp(h, -5, mar); return h - VAL[i] * (1 - 0.0 * a);
  }
  function constroi(ci) {
    const E = M.E, b = E.obra(), i0 = ci * CH, ox = X[i0], oz = Z[i0], gx = Math.floor(ox / 256) * 256, gz = Math.floor(oz / 256) * 256, r = dados(ci * 977 + D.n * 31 + 5), uv = function (x, z) { return [x - gx, z - gz]; }, L3 = {}, conta3 = [];
    // cada planta é só uma linha de números: a malha é a mesma para todas
    const planta = function (qual, x, y, z, rot, w, h, tom, casa) { (L3[qual] = L3[qual] || []).push(x, y, z, rot, w, h, tom, casa || 0); };
    const em = function (i, off, y) { return [X[i] + Math.cos(TH[i]) * off - ox, y, Z[i] + Math.sin(TH[i]) * off - oz]; }, P = [];
    const ROCHA = cor('#7d766c'), BERMA = cor('#8b7b62');
    for (let i = i0; i <= i0 + CH; i++) {
      const m = mistura(i), A = T[m[0]], Q = T[m[1]], cA = cor(A.cA), cB = cor(A.cB), qA = cor(Q.cA), qB = cor(Q.cB), l = [], hs = LADOS.map(function (o) { return alturaTerra(i, o); });
      LADOS.forEach(function (o, j) { const q = em(i, o, hs[j]), a = Math.abs(o), w = uv(q[0] + ox, q[2] + oz), n = mancha((q[0] + ox) * 0.03, (q[2] + oz) * 0.03), j2 = Math.min(LADOS.length - 1, j + 1), inc = Math.abs(hs[j2] - hs[j]) / Math.max(1, Math.abs(LADOS[j2] - o)), ro = Math.max(sm(0.5, 0.95, inc), VAL[i] > 1 ? 0.75 : 0) * (m[0] === 2 ? 0.2 : 1), be = 1 - sm(8.2, 13, a), mr = m[0] === 0 && o > 0 ? sm(14, 30, o) * (1 - m[2]) : 0, c = [0, 1, 2].map(function (e) { let v = lerp(lerp(cA[e], cB[e], n), lerp(qA[e], qB[e], n), m[2]); v = lerp(v, [0.72, 0.56, 0.36][e], mr); v = lerp(v, ROCHA[e], ro); return lerp(v, BERMA[e] * (A.noite ? 0.5 : 1), be * 0.75); }); l.push([q[0], q[1], q[2], c, 0, w[0], w[1]]); }); P.push(l);
    }
    b.grelha(P, 2, 0);
    // o alcatrão, os muros das rampas e os rios
    const fx = [-7, -6.45, -3.4, 0, 3.4, 6.45, 7], CIM = '#8c8d92';
    for (let i = i0; i < i0 + CH; i++) {
      const s0 = (i - i0) * DS; if (!GAP[i]) {
        const dir = [cor('#000000'), cor('#ffffff')][Math.abs(KU[i]) > 0.0013 ? 1 : 0], ix = [0, 1].map(function (d) { const e = i + d, inc = (Y[Math.min(TOT, e + 1)] - Y[Math.max(0, e - 1)]) / (2 * DS), h = TH[e]; return fx.map(function (o) { const q = em(e, o, Y[e] + 0.02); return b.v(q[0], q[1], q[2], -Math.sin(h) * inc, 1, Math.cos(h) * inc, dir, 0, o, s0 + d * DS, 1); }); }); for (let j = 0; j < 6; j++) b.q(ix[0][j], ix[0][j + 1], ix[1][j + 1], ix[1][j]);
        if (Y[i] - B[i] > 0.05 || Y[i + 1] - B[i + 1] > 0.05) [-7, 7].forEach(function (o) { b.placa([em(i, o, B[i] - 0.6), em(i + 1, o, B[i + 1] - 0.6), em(i + 1, o, Y[i + 1] + 0.02), em(i, o, Y[i] + 0.02)], CIM, 0.05, 0); });
      }
      if (GAP[i] !== GAP[i + 1]) { const e = i + 1; b.placa([em(e, -7, B[e] - 13), em(e, 7, B[e] - 13), em(e, 7, Y[e] + 0.02), em(e, -7, Y[e] + 0.02)], CIM, 0.05, 0); [-5, 0, 5].forEach(function (o) { b.placa([em(e, o - 0.6, Y[e] - 0.7), em(e, o + 0.6, Y[e] - 0.7), em(e, o + 0.6, Y[e] - 0.1), em(e, o - 0.6, Y[e] - 0.1)].map(function (q) { const s = GAP[i] ? 0.03 : -0.03; return [q[0] + Math.sin(TH[e]) * -s, q[1], q[2] + Math.cos(TH[e]) * s]; }), '#e0b000', 0.1, 0); }); }
      const la = terraDe(i);
      // a guarda de metal nas curvas, à beira do mar e na cidade
      if (!VAL[i] && !VAL[i + 1] && !GAP[i]) [-1, 1].forEach(function (l) { if (Math.abs(KU[i]) < 0.0011 && la !== 4 && !(la === 0 && l > 0)) return; const o = l * 8.7, y0 = B[i], y1 = B[i + 1]; b.placa([em(i, o, y0 + 0.42), em(i + 1, o, y1 + 0.42), em(i + 1, o - l * 0.05, y1 + 0.6), em(i, o - l * 0.05, y0 + 0.6)], '#b4b8bf', 0.55, 0); b.placa([em(i, o - l * 0.05, y0 + 0.6), em(i + 1, o - l * 0.05, y1 + 0.6), em(i + 1, o, y1 + 0.8), em(i, o, y0 + 0.8)], '#c9cdd4', 0.55, 0); const q = em(i, o + l * 0.12, y0 + 0.35); b.caixa(q[0], q[1], q[2], 0.1, 0.9, 0.1, '#7c8087', 0.3, 0); });
      conta3.push((L3.erva || []).length / 8); if (i < I0 - 6) continue;
      // o que cresce à beira da estrada
      const t = T[la]; for (const l of [-1, 1]) {
        const mar = la === 0 && l > 0; let n = t.dens * (mar ? 0.25 : 1); while (n > 0) { if (r() < n) { const off = l * (mar ? 12 + r() * 9 : 13.5 + Math.pow(r(), 1.5) * 105), k = t.pl[Math.floor(r() * t.pl.length)], h = k[1] + r() * (k[2] - k[1]), y = alturaTerra(i, off), q = em(i, off, y - 0.15), v = 0.72 + r() * 0.4; if (VAL[i] < 1 && VAL[i + 1] < 1) planta(QUAL[k[0]] || 'cruz', q[0], q[1], q[2], r() * 6.28, k[0] === 2 || k[0] === 0 ? h * 0.95 : k[0] === 3 ? h * 1.4 : h * 0.6, h, v, k[0]); } n--; }
        for (let e = 0; e < 3; e++) if (VAL[i] < 1 && r() < (la === 3 || la === 2 ? 0.4 : 0.85)) { const off = l * (9.6 + Math.pow(r(), 1.6) * 26), y = alturaTerra(i, off), q = em(i, off, y - 0.06), h = 0.45 + r() * 0.75, v = 0.8 + r() * 0.35; if (!(mar && Math.abs(off) > 22)) planta('cruz', q[0], q[1], q[2], r() * 3, h * 1.5, h, v, t.erva[Math.floor(r() * t.erva.length)]); }
        // a erva a sério, folha a folha, só ao pé da estrada
        if (VAL[i] < 1) for (let e = 0; e < t.relva; e++) { const off = l * (8.9 + Math.pow(r(), 1.5) * 30), a = i + r(), i2 = Math.floor(a), f = a - i2; if (mar && Math.abs(off) > 19) continue; const y = lerp(alturaTerra(i2, off), alturaTerra(i2 + 1, off), f), q = em(i2, off, y - 0.03), q2 = em(i2 + 1, off, y), h = (0.2 + r() * 0.34) * t.altE; planta('erva', lerp(q[0], q2[0], f), q[1], lerp(q[2], q2[2], f), r() * 6.28, 0.7 + r() * 0.6, h, 0.7 + r() * 0.6, 0); }
        if (la === 2 && r() < 0.07) { const off = l * (45 + r() * 150), h = 9 + r() * 26, w = 9 + r() * 20, q = em(i, off, alturaTerra(i, off) - 3), a = r() * 3; for (let e = 0; e < 4; e++) b.caixa(q[0], q[1] + h * (0.14 + e * 0.25), q[2], w * (1.25 - e * 0.13 + (e % 2) * 0.1), h * 0.27, w * (0.95 - e * 0.08), ['#8f4a28', '#b3643a', '#a0522d', '#c27a4a'][e], 0, 2, function (g) { const x = g[0] - q[0], z = g[2] - q[2], k = 1 + 0.16 * Math.sin(x * 3 + z * 5 + e); return [q[0] + (x * Math.cos(a) - z * Math.sin(a)) * k, g[1], q[2] + (x * Math.sin(a) + z * Math.cos(a)) * k]; }); }
        if ((la === 1 || la === 3) && r() < 0.12) { const off = l * (12 + r() * 40), q = em(i, off, alturaTerra(i, off)), e = 0.5 + r() * 1.6; planta('pedra', q[0], q[1] - e * 0.2, q[2], r() * 6, e * 2.6, e * 1.5, la === 3 ? 1.5 : 0.8, 0); }
        if (la === 4 && i % 5 === 0) { const off = l * (26 + r() * 14), w = 13 + r() * 9, h = 14 + Math.pow(r(), 1.6) * 62, q = em(i, off, B[i] - 1), g = 0.1 + r() * 0.16, a = -TH[i], cx = Math.cos(a), sx = Math.sin(a), c = [g, g * (0.9 + r() * 0.2), g * (0.9 + r() * 0.35)]; const gira = function (e) { const x = e[0] - q[0], z = e[2] - q[2]; return [q[0] + x * cx + z * sx, e[1], q[2] - x * sx + z * cx]; }; b.caixa(q[0], q[1] + h / 2, q[2], w, h, 20, c, 0.12, 8, gira); if (r() < 0.6) { const F = [[1.0, 0.12, 0.3], [0.1, 0.6, 1.0], [1, 0.55, 0.08], [0.25, 0.95, 0.45]][Math.floor(r() * 4)]; b.caixa(q[0] - l * (w / 2 + 0.1), q[1] + 5 + r() * 3, q[2], 0.16, 1.6, 9 + r() * 7, F, 0.5, 7, gira); } }
        if (la === 4 && i % 8 === (l > 0 ? 0 : 4)) { const q = em(i, l * 9.7, B[i]), c = Math.cos(TH[i]), s = Math.sin(TH[i]); b.tubo([[q[0], q[1], q[2]], [q[0], q[1] + 7, q[2]], [q[0] - c * l * 1, q[1] + 7.9, q[2] - s * l * 1], [q[0] - c * l * 2.6, q[1] + 8, q[2] - s * l * 2.6]], 0.08, '#4a4e58', 0.3, 0, 6); b.bola(q[0] - c * l * 2.7, q[1] + 7.9, q[2] - s * l * 2.7, 0.42, 0.13, 0.42, '#ffd9a0', 1, 7, null, 8, 6); }
        if (la === 0 && l < 0 && r() < 0.045 && VAL[i] < 1) { const off = -(24 + r() * 34), y = alturaTerra(i, off), q = em(i, off, y), w = 7 + r() * 4, h = 4 + Math.floor(r() * 2) * 2.6; b.caixa(q[0], q[1] + h / 2 - 1, q[2], w, h + 2, w * 0.9, '#efe9dc', 0.05, 8); for (let e = 0; e < 5; e++) b.caixa(q[0], q[1] + h + 0.2 + e * 0.42, q[2], w * (1.12 - e * 0.24), 0.44, w * 1.0, e % 2 ? '#a5492f' : '#b5553a', 0.05, 0); }
      }
      if (la === 0 && i % 5 === 0) { const f = Math.min(i + 5, TOT); b.placa([em(i, 14, 0), em(i, 900, 0), em(f, 900, 0), em(f, 14, 0)], '#0a4a5e', 0, 4); const k = b.d.length - 52; for (let e = 0; e < 4; e++) { const o = k + e * 13, w = uv(b.d[o] + ox, b.d[o + 2] + oz); b.d[o + 10] = w[0]; b.d[o + 11] = w[1]; } }
    }
    for (const R of rampas) if (R.g && R.i >= i0 && R.i < i0 + CH) { const y = B[R.i] - 8.5, a = R.i - 1, f = R.i + R.g + 1; b.placa([em(a, -330, y), em(a, 330, y), em(f, 330, y), em(f, -330, y)], '#12505c', 0, 4); const k = b.d.length - 52; for (let e = 0; e < 4; e++) { const o = k + e * 13, w = uv(b.d[o] + ox, b.d[o + 2] + oz); b.d[o + 10] = w[0]; b.d[o + 11] = w[1]; } }
    // placas, arcos e quem está a ver
    const placa = function (i, off, qual) { if (i < i0 || i >= i0 + CH) return; const u = C3.placa(qual), y = B[i], a = 1.15; const q = em(i, off, 0); b.tubo([[q[0], y - 0.4, q[2]], [q[0], y + 1.5, q[2]]], 0.06, '#80848c', 0.4, 0, 6); b.placa([em(i, off - a, y + 1.3), em(i, off + a, y + 1.3), em(i, off + a, y + 3.6), em(i, off - a, y + 3.6)], '#ffffff', 0.1, 9, u); };
    const gente = function (i, l, off, y0) { const q = em(i, l * off, y0), v = T[terraDe(i)].noite ? 1.5 : 1; planta('um', q[0], q[1], q[2], -(TH[i] + l * 0.5), 2.35, 2.35, v, 10 + Math.floor(r() * 5)); };
    for (const o of obs) if (o.q === 'tronco') { placa(o.i - 30, -9.8, 0); placa(o.i - 30, 9.8, 0); } for (const R of rampas) { placa(R.i - 40, -9.8, 3); placa(R.i - 40, 9.8, 3); }
    for (let i = i0; i < i0 + CH; i++) if (Math.abs(KU[i]) > 0.0049 && i % 6 === 0) placa(i, KU[i] > 0 ? -10.2 : 10.2, KU[i] > 0 ? 2 : 1);
    const arcos = [[I0, 0], [FIM, 0]]; for (let k = 1; k < NT; k++) arcos.push([I0 + k * LT, k + 1]); for (const a of arcos) {
      const i = a[0]; if (i >= i0 && i < i0 + CH) { const y = B[i]; [-1, 1].forEach(function (l) { const q = em(i, l * 9, y + 3.8); b.caixa(q[0], q[1], q[2], 0.5, 8.4, 0.5, '#d9dce2', 0.4, 0); }); b.placa([em(i, -9.3, y + 6), em(i, 9.3, y + 6), em(i, 9.3, y + 8.3), em(i, -9.3, y + 8.3)], '#ffffff', 0.1, 9, C3.faixa(a[1])); if (!a[1]) for (let k = 0; k < 14; k++) for (let j = 0; j < 2; j++) { const q = function (o, d) { const w = em(i, o, y + 0.035); return [w[0] + Math.sin(TH[i]) * d, w[1], w[2] - Math.cos(TH[i]) * d]; }; b.placa([q(-7 + k, j * 0.9), q(-6 + k, j * 0.9), q(-6 + k, j * 0.9 + 0.9), q(-7 + k, j * 0.9 + 0.9)], (k + j) % 2 ? '#e8e8e8' : '#121318', 0.1, 0); } }
      for (let k = -14; k < 26; k++) { const e = i + k; if (e >= i0 && e < i0 + CH) [-1, 1].forEach(function (l) { if (!a[1]) { for (let f = 0; f < 3; f++) { const q = em(e, l * (12.4 + f * 1.7), B[e] + 0.3 + f * 0.8); b.caixa(q[0], q[1] - 0.3 - f * 0.4, q[2], 1.75, 0.5 + f * 0.8, DS * 1.02, '#a7abb3', 0.1, 0, function (g) { const x = g[0] - q[0], z = g[2] - q[2], c = Math.cos(TH[e]), s = Math.sin(TH[e]); return [q[0] + x * c - z * s, g[1], q[2] + x * s + z * c]; }); gente(e, l, 12.4 + f * 1.7, B[e] + 0.25 + f * 0.8 - 0.05); } } else if (k % 2 === 0 && !(a[1] === 1 && l > 0)) gente(e, l, 10.4, alturaTerra(e, l * 10.4)); }); }
    }
    const m = E.malha(b); m.ox = ox; m.oz = oz; m.pl = {}; for (const k in L3) m.pl[k] = E.muitos(L3[k]); m.conta = conta3; return m;
  }
  function arranca3D() {
    let E = null; try { E = G.cria3D(M && M.fig || C3.figuras(), M && M.let || C3.letras()); } catch (e) { if (window.console) console.warn(e); } if (!E) { tem3D = false; return; }
    const m = { E: E, let: M && M.let || C3.letras(), blocos: {}, car: C3.malhas(E), pl: C3.plantas(E) }; let b = E.obra(); b.tubo([[-7.4, 0.42, 0], [-3, 0.44, 0.05], [2, 0.42, -0.04], [7.4, 0.4, 0]], [0.44, 0.42, 0.4, 0.37], '#6b4a30', 0.03, 2, 14); [-7.4, 7.4].forEach(function (x) { b.bola(x, x < 0 ? 0.42 : 0.4, 0, 0.03, 0.42, 0.42, '#c79a63', 0.05, 0); }); [[-4, 1], [1.5, -1], [4.6, 1]].forEach(function (q) { b.tubo([[q[0], 0.6, 0], [q[0] + 0.3, 1.0, q[1] * 0.3]], [0.1, 0.05], '#5a3d26', 0.03, 2, 7); }); m.tronco = E.malha(b);
    b = E.obra(); [[0, 0.55, 0, 1.15, 0.85, 0.95], [0.85, 0.3, 0.4, 0.6, 0.45, 0.55], [-0.8, 0.28, -0.3, 0.55, 0.42, 0.6]].forEach(function (q, i) { b.bola(q[0], q[1], q[2], q[3], q[4], q[5], i ? '#7b756b' : '#8b857a', 0.06, 2, function (x, y, z) { return [x * 5 + i, z * 5 + y * 4]; }, 8, 6); }); m.pedra = E.malha(b); M = m;
  }
  function deitaBloco(k) { const m = M.blocos[k]; for (const q in m.pl) M.E.deitaMuitos(m.pl[q]); M.E.deita(m); delete M.blocos[k]; }
  function blocos(i, tudo) { const c = Math.floor(i / CH), quero = []; for (let k = c - 1; k <= c + 6; k++) if (k >= 0 && (k + 1) * CH <= TOT) quero.push(k); for (const k in M.blocos) if (quero.indexOf(+k) < 0) deitaBloco(k); let feito = 0; for (const k of quero) if (!M.blocos[k] && (tudo || feito < 1)) { M.blocos[k] = constroi(k); feito++; } return quero; }

  /* ---------------- começar ---------------- */
  function guarda() { K.guarda(GUARDA, { n: D.n, km: Math.round(D.km * 10) / 10, quem: D.quem, terra: D.terra, taca: D.taca, teto: D.teto, vista: vista }); }
  function prepara() {
    geraEstrada(D.n); if (M) { for (const k in M.blocos) deitaBloco(k); }
    const s0 = (I0 + D.terra * LT) * DS - 14; p = { s: s0, x: 1.8, v: 0, psi: 0, y: 0, vy: 0, ar: false, arT: 0, st: 0, pit: 0, rol: 0, tur: 0.5, uso: 0, bate: 0, agua: 0, feliz: 0, desl: 0, rodas: 0, mola: 0, saltos: 0, maior: 0, puxa: 0, salvo: 0 }; p.y = chaoEm(p.s, p.x);
    riv = RIVAIS.map(function (q, i) { return { nome: q.n, c: cor(q.c), num: ORDEM[i], s: s0 + 8 + i * 7.5, x: i % 2 ? 2.6 : -2.6, v: 0, y: 0, alvo: 0, jeito: [0.2, 0.62, 0.35, 1, 0.5, 0.8, 0.05][i], quem: i === 6 ? 3 : 4 + i % 2, psi: 0, rodas: 0, air: 0 }; }); riv.forEach(function (r) { r.y = r.base = chaoEm(r.s, r.x); });
    if (D.quem === 3) { riv[6].nome = 'ISAAC'; riv[6].quem = 0; } fumo = []; hc = TH[Math.floor(s0 / DS)]; tempo = 0; fg = { s: p.s, alt: p.y }; avisos = {}; chega = 0; lugar = 8; conta = 0; K.reset();
  }
  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), km: g.km || 0, quem: clamp(g.quem | 0, 0, 3), terra: clamp(g.terra | 0, 0, NT - 1), taca: g.taca || 0, teto: !!g.teto }; tk = D.teto ? 1 : 0; vista = clamp(g.vista | 0, 0, 4); fase = 'menu'; ft = 0; prepara(); K.diz('Um carro de corrida branco! Quem é que conduz hoje?', true); };
  S.exit = function () { if (D) guarda(); if (G.audio.engineSet) G.audio.engineSet(0); };
  function parte() { fase = 'grelha'; ft = 0; conta = 4; K.sfx('vroom'); K.diz('Preparar!', true); guarda(); }

  /* ---------------- conduzir ---------------- */
  function sopra(s, x, y, n, o) { for (let i = 0; i < n; i++) { const q = noSitio(s + rnd(-0.4, 0.4), x + rnd(-0.5, 0.5)); fumo.push({ x: q.x, y: y + rnd(0, 0.3), z: q.z, vx: rnd(-1, 1) * (o.f || 1) + Math.sin(q.h) * (o.v || 0), vy: rnd(0.3, 1) * (o.sobe || 1.4), vz: rnd(-1, 1) * (o.f || 1) - Math.cos(q.h) * (o.v || 0), g: o.g || 0, r: o.r || 0.5, cr: o.cr == null ? 1.6 : o.cr, c: o.c, a: o.a || 0.3, t: 0, d: o.d || 0.9 }); } while (fumo.length > 170) fumo.shift(); }
  function choque(k, txt) { p.v *= k; p.bate = 0.5; G.shake = 0.5; K.sfx('smash'); if (txt) K.banner(txt, 1100); }
  function conduz(dt) {
    const i = Math.floor(p.s / DS), m = mistura(i), neve = m[0] === 3, e = K.eixo('volante'), alvo = e.x; p.st += clamp(alvo - p.st, -dt * 5.5, dt * 5.5);
    p.uso = Math.max(0, p.uso - dt * 3); const turbo = K.segura('turbo') && p.tur > 0.01 && !p.agua; if (turbo) { p.tur = Math.max(0, p.tur - dt * 0.3); if (p.uso < 0.2) K.sfx('whoosh'); p.uso = 1; } else p.tur = Math.min(1, p.tur + dt * 0.018);
    const trava = K.segura('trava') || e.y > 0.75, fora = Math.abs(p.x) > 7.3, q = noSitio(p.s, p.x), cone = p.puxa > 0 ? 4 : 0; let vm = (turbo ? 96 : 77) + cone; if (fora) vm = terraDe(i) === 2 ? 62 : 36;
    if (p.agua > 0) { p.agua -= dt; p.v = Math.max(0, p.v - dt * 40); p.y = Math.max(B[i] - 8.9, p.y - dt * 6); if (Math.random() < 0.5) sopra(p.s, p.x, B[i] - 8.4, 1, { c: [0.8, 0.9, 1], a: 0.4, r: 0.6 }); if (p.agua <= 0) { let j = i; while (GAP[j] || VAL[j]) j++; p.s = (j + 2) * DS; p.x = 0; p.psi = 0; p.v = 34; p.y = chaoEm(p.s, 0) + 2.5; p.vy = 0; p.ar = true; p.salvo = 2; K.sfx('boing'); K.diz('Estás outra vez na estrada! Vai!'); } return; }
    if (!p.ar) { if (trava) p.v = Math.max(8, p.v - dt * 34); else if (p.v < vm) p.v = Math.min(vm, p.v + dt * (turbo ? 21 : 13) * (1.08 - p.v / (vm * 1.35)) - dt * inclina(p.s) * 9); else p.v = Math.max(vm, p.v - dt * (fora ? 46 : 9)); }
    // virar: a curva puxa para fora; depressa de mais, o carro escorrega
    const sen = p.v / 60, vira = p.st * lerp(1.15, 0.5, clamp(p.v / 95, 0, 1)) * clamp(p.v / 12, 0, 1); if (!p.ar) { p.psi += (vira - q.k * p.v * 0.62) * dt * 0.9; p.psi -= p.psi * dt * (Math.abs(p.st) < 0.1 ? 3.4 : 1.7); p.psi = clamp(p.psi, -0.42, 0.42); }
    const aperta = Math.abs(q.k) * p.v * p.v, limite = neve ? 23 : 31, foge = !p.ar && aperta > limite ? -Math.sign(q.k) * (aperta - limite) * 0.42 : 0; p.desl = lerp(p.desl, clamp(foge / 7 + (Math.abs(p.st) > 0.7 && p.v > 45 ? p.st * 0.4 : 0), -1, 1), dt * 6); p.x += (Math.sin(p.psi) * p.v + foge) * dt; p.s += Math.cos(p.psi) * p.v * dt / (1 - clamp(q.k * p.x, -0.3, 0.3)); D.km += p.v * dt / 1000;
    if (Math.abs(p.desl) > 0.35 && !p.ar && Math.random() < 0.6) { sopra(p.s - 1.4, p.x, p.y + 0.1, 1, { c: neve ? [0.95, 0.97, 1] : [0.62, 0.62, 0.64], a: 0.2, r: 0.5, cr: 3 }); if (Math.random() < 0.03) K.sfx('guincho'); }
    if (fora && !p.ar && p.v > 10 && Math.random() < 0.7) sopra(p.s - 1.6, p.x, p.y + 0.1, 1, { c: neve ? [0.95, 0.97, 1] : [0.5, 0.4, 0.28], a: 0.3, r: 0.6, cr: 3 }); if (Math.abs(p.x) > 10.4 && !GAP[i]) { p.x = clamp(p.x, -10.4, 10.4); if (Math.abs(p.psi) > 0.05 && p.bate <= 0) { choque(0.82); sopra(p.s, p.x, p.y + 0.5, 9, { c: [1, 0.7, 0.25], a: 0.9, r: 0.09, cr: 0, f: 5, sobe: 5, g: 14, d: 0.5 }); } p.psi = -Math.sign(p.x) * 0.1; }
    // no ar e no chão
    const ch = chaoEm(p.s, p.x); if (!p.ar) { if (K.tocou('salta') && p.v > 6) { p.vy = Math.max(0, inclina(p.s) * p.v) + 7.6; p.ar = true; p.arT = 0; p.y += 0.05; K.sfx('boing'); } else { const cai = p.y - ch; if (cai > 0.32) { p.ar = true; p.arT = 0; p.vy = p.incl * p.v; } else { p.y = ch; p.incl = inclina(p.s); if (p.incl > 0.09 && !p.lanc) p.lanc = true; } } }
    if (p.ar) {
      p.arT += dt; p.vy -= GR * dt; p.y += p.vy * dt; p.tur = Math.min(1, p.tur + dt * 0.24); if (p.arT > 0.7 && !p.gritou) { p.gritou = true; p.feliz = 2.2; K.sfx('whee'); }
      if (GAP[i] && p.y < B[i] - 1.8) { p.cai = true; let j = i; while (GAP[j]) j++; p.s = Math.min(p.s, j * DS - 3.2); p.v = Math.min(p.v, (j * DS - 3.1 - p.s) * 3 + 1); }   // já não chega à outra margem
      if (GAP[i] && p.y < B[i] - 8.4) { p.agua = 1.5; p.ar = false; p.cai = false; p.gritou = false; K.sfx('splash'); sopra(p.s, p.x, B[i] - 8.3, 60, { c: [0.72, 0.84, 0.92], a: 0.42, r: 0.16, cr: 0.35, sobe: 10, f: 6, g: 14, d: 1.2 }); K.banner('💦 CHAPA! O rio! Mais depressa na próxima!', 1800); return; }
      if (p.y <= ch && !(GAP[i] && p.y < ch + 1)) {
        if (ch - p.y > 2.2 && !GAP[i]) { p.v *= 0.55; G.shake = 0.6; K.sfx('smash'); p.salvo = 1.2; }
        const f = clamp(-p.vy / 14, 0, 1); p.ar = false; p.y = ch; p.mola = f; p.vy = 0; if (p.arT > 0.62) { const m2 = Math.round(p.arT * p.v); p.maior = Math.max(p.maior, m2); p.saltos++; const bom = Math.abs(p.psi) < 0.09; if (p.arT > 0.95) { K.banner((bom ? '✨ ATERRAGEM PERFEITA! ' : '🚀 SALTO DE ') + m2 + ' m', 1500); if (bom) { p.tur = Math.min(1, p.tur + 0.14); K.sfx('star'); } else p.v *= 0.94; } } if (f > 0.35) { K.sfx('kick'); G.shake = f * 0.35; sopra(p.s - 1, p.x, p.y + 0.05, 7, { c: neve ? [0.95, 0.97, 1] : [0.6, 0.56, 0.5], a: 0.3, r: 0.6, cr: 3, f: 2.4 }); } p.gritou = false; p.lanc = false;
      }
    }
    const RD = rodasDe(p.s); if (turbo) sopra(p.s - 2.5, p.x, p.y + 0.36 + RD.alto, 1, { c: [0.35, 0.6, 1], a: 0.8, r: 0.13, cr: -0.4, d: 0.14, v: p.v * 0.85, sobe: 0.1, f: 0.3 });
    // a neve salta dos esquis e a areia das rodas gigantes
    if (!p.ar && p.v > 14 && (RD.n === 2 || RD.n === 3) && Math.random() < dt * 34) { const l = Math.random() < 0.5 ? -1 : 1; sopra(p.s - 1.7, p.x + l * 1.1, p.y + 0.12, 1, RD.n === 3 ? { c: [0.96, 0.98, 1], a: 0.34, r: 0.28, cr: 2.2, sobe: 2.2, d: 0.8, v: p.v * 0.35 } : { c: [0.78, 0.55, 0.34], a: 0.26, r: 0.4, cr: 2.8, sobe: 1.8, d: 0.9, v: p.v * 0.3 }); }
    // troncos e pedras
    for (const o of obs) { const d = o.s - p.s; if (d > 260) break; if (o.foi) { o.foi += dt; continue; } if (Math.abs(d) < (o.q === 'tronco' ? 2.2 : 2.6) && p.y - B[o.i] < (o.q === 'tronco' ? 0.72 : 1.0) && (o.q === 'tronco' ? Math.abs(p.x) < 8 : Math.abs(p.x - o.x) < 1.95) && p.salvo <= 0) { o.foi = 0.01; o.vx = (p.x - o.x) * -1.5; choque(o.q === 'tronco' ? 0.42 : 0.38, o.q === 'tronco' ? '🪵 PUM! Salta por cima!' : '🪨 PUM! Desvia-te!'); sopra(o.s, p.x, p.y + 0.6, 16, { c: o.q === 'tronco' ? [0.45, 0.3, 0.18] : [0.55, 0.53, 0.5], a: 0.8, r: 0.2, cr: 0.3, f: 6, sobe: 6, g: 13 }); } else if (o.q === 'tronco' && !o.viu && d < 130 && d > 0) { o.viu = true; if (D.n < 3) K.diz('Um tronco! Salta!'); } }
    p.puxa = Math.max(0, p.puxa - dt); p.salvo = Math.max(0, p.salvo - dt); p.bate = Math.max(0, p.bate - dt); p.feliz = Math.max(0, p.feliz - dt); p.mola = Math.max(0, p.mola - dt * 3.2); p.rodas += p.v * dt / 0.36;
    // passar de terra
    const t = terraDe(Math.floor(p.s / DS)); if (t > D.terra && p.s < FIM * DS) { D.terra = t; guarda(); K.sfx('tada'); K.sfx('monta'); K.banner(T[t].ic + ' ' + T[t].nome + ' · ' + RODAS[t], 2600); K.diz(T[t].nome.toLowerCase() + '! ' + RODAS[t].toLowerCase() + '!', true); }
    if (p.s >= FIM * DS) acabou();
  }
  function osOutros(dt) {
    const base = 60.5 + Math.min(14, D.n * 1.5); for (const r of riv) {
      const i = Math.floor(r.s / DS), d = r.s - p.s; let vm = base + r.jeito * 9; if (d > 160) vm -= clamp((d - 160) / 28, 0, 9); else if (d < -130) vm += clamp((-d - 130) / 30, 0, 7); let k = 0; for (let j = 4; j < 26; j += 4) k = Math.max(k, Math.abs(KU[Math.min(TOT, i + j)])); vm = Math.min(vm, Math.sqrt(36 / Math.max(0.0001, k))); if (r.s > FIM * DS + 250) vm = 0;
      r.v += clamp(vm - r.v, -22 * dt, 12.5 * dt); let q = r.pista == null ? (r.jeito * 5 % 1 - 0.5) * 8 : r.pista; if (Math.random() < dt * 0.25) r.pista = rnd(-4.4, 4.4); for (const o of obs) { if (o.foi || o.q !== 'pedra') continue; const e = o.s - r.s; if (e > 0 && e < 75 && Math.abs(o.x - q) < 3) q = o.x > 0 ? o.x - 3.6 : o.x + 3.6; } for (const w of riv) if (w !== r && Math.abs(w.s - r.s) < 9 && Math.abs(w.x - r.x) < 2.4) q = r.x + (r.x >= w.x ? 2.2 : -2.2); q = clamp(q, -5.6, 5.6);
      const vx = clamp(q - r.x, -1, 1) * 3.4 * clamp(r.v / 25, 0, 1); r.x += vx * dt; r.psi = lerp(r.psi, vx / Math.max(12, r.v), dt * 5); r.s += r.v * dt; r.rodas += r.v * dt / 0.36;
      // saltam os rios e os troncos sozinhos
      const j = Math.floor(r.s / DS); r.air = Math.max(0, r.air - dt); let y = chaoEm(r.s, r.x); if (GAP[j]) { const R = rampas.find(function (z) { return z.g && j >= z.i && j < z.i + z.g; }); if (R) { const u = (r.s / DS - R.i) / R.g; y = lerp(Y[R.i], Y[R.i + R.g], u) + Math.sin(u * Math.PI) * 1.8; } } else if (r.base - y > 0.3) y = Math.max(y, r.base - dt * 9); r.base = y; for (const o of obs) if (o.q === 'tronco' && !o.foi && o.s - r.s > 0 && o.s - r.s < r.v * 0.42 && r.air <= 0) r.air = 0.85; if (r.air > 0) y += Math.sin((1 - r.air / 0.85) * Math.PI) * 1.5; r.y = y;
      // tocar-se: boing, ninguém se magoa
      const dx = r.x - p.x; if (Math.abs(d) < 4.7 && Math.abs(dx) < 2.02 && Math.abs(r.y - p.y) < 1.1 && !p.agua) { const l = dx >= 0 ? 1 : -1; r.x += l * dt * 7; p.x -= l * dt * 5; if (Math.abs(dx) < 1.45) { if (d > 0) { p.v = Math.min(p.v, r.v * 0.96); r.v += dt * 12; } else r.v = Math.min(r.v, p.v * 0.95); } if (!(p.toca > 0)) { p.toca = 0.6; K.sfx('boing'); G.shake = 0.18; sopra((p.s + r.s) / 2, (p.x + r.x) / 2, p.y + 0.5, 6, { c: [1, 0.75, 0.3], a: 0.9, r: 0.08, cr: 0, f: 4, sobe: 4, g: 12, d: 0.4 }); } }
      if (d > 5 && d < 26 && Math.abs(dx) < 1.5 && p.v > 40) { if (p.puxa <= 0 && !avisos.cone) { avisos.cone = true; K.banner('💨 VAIS COLADO! O turbo enche', 1600); } p.puxa = 0.4; p.tur = Math.min(1, p.tur + dt * 0.13); }
    }
    p.toca = Math.max(0, (p.toca || 0) - dt); if (!chega) { const n = 1 + riv.filter(function (r) { return r.s > p.s; }).length; if (n < lugar && tempo > 6) { K.sfx('ding'); if (n === 1) { p.feliz = 2; K.diz('Vais em primeiro!', true); } } lugar = n; }
  }
  /* a câmara tem peso: vai presa ao carro por molas e sente a força das curvas, das travagens, do turbo e dos saltos.
     lat: para fora da curva; lon: para trás quando acelera, para a frente quando trava; alt: atrasa-se nos saltos; abana: o chão */
  function mola(o, n, alvo, dt, f, z) { const k = f * f; o['v' + n] = (o['v' + n] || 0) + ((alvo - (o[n] || 0)) * k - (o['v' + n] || 0) * 2 * z * f) * dt; o[n] = (o[n] || 0) + o['v' + n] * dt; }
  function forcas(dt) {
    const q = noSitio(p.s, p.x), i = q.i, g = fg; dt = Math.min(dt, 0.04); if (Math.abs(p.s - (g.s == null ? p.s : g.s)) > 40) fg = { s: p.s, y: p.y, yv: 0, hv: p.v }; g.s = p.s; const ac = (p.v - (g.hv == null ? p.v : g.hv)) / Math.max(dt, 0.001); g.hv = p.v;
    const curva = p.ar ? 0 : (q.k * p.v * p.v) / 34 + p.st * clamp(p.v / 60, 0, 1.2) * 0.55; mola(g, 'lat', clamp(curva, -1.5, 1.5), dt, 5.2, 0.62); mola(g, 'lon', clamp(ac / 24, -1.4, 1), dt, 5, 0.7);
    mola(g, 'alt', p.y, dt, p.ar ? 6 : 13, p.ar ? 0.9 : 0.72); g.alt = clamp(g.alt, p.y - 1.6, p.y + 0.75); let k = 0; for (let j = 3; j < 15; j += 3) k += KU[Math.min(TOT, i + j)] / 4; mola(g, 'olha', clamp(k * 55, -0.3, 0.3), dt, 3.4, 1);
    g.abana = lerp(g.abana || 0, p.ar ? 0 : clamp((p.v - 45) / 50, 0, 1) * 0.35 + (Math.abs(p.x) > 7.3 ? clamp(p.v / 25, 0, 1) * 1.6 : 0) + p.uso * 0.5 + p.mola * 1.6 + p.bate * 2.4, Math.min(1, dt * 9));
  }
  function acabou() {
    chega = lugar; fase = 'fim'; ft = 0; D.terra = 0; p.feliz = 99; const ganhou = chega === 1; if (ganhou) { D.taca++; D.n++; K.sfx('tada'); K.diz('Ganhaste a corrida! Foste o primeiro!', true); K.chuva(90); } else if (chega <= 3) { K.sfx('star'); K.diz('Pódio! Ficaste em ' + (chega === 2 ? 'segundo' : 'terceiro') + '!', true); K.chuva(40); } else { K.sfx('horn'); K.diz('Chegaste ao fim! Vinte e cinco quilómetros! Outra vez?', true); } if (G.audio.engineSet) G.audio.engineSet(0); guarda();
  }
  S.update = function (dt, t) {
    K.comeca(dt); ft += dt; for (let i = fumo.length - 1; i >= 0; i--) { const f = fumo[i]; f.t += dt; if (f.t > f.d) { fumo.splice(i, 1); continue; } f.vy -= f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.r = Math.max(0.02, f.r + f.cr * dt); }
    if (K.tocou('vista') && fase !== 'menu') { vista = (vista + 1) % 5; K.sfx('clic'); K.banner('🎥 ' + VISTAS[vista], 1000); guarda(); }
    if (K.tocou('teto')) { D.teto = !D.teto; K.sfx('clic'); K.sfx('whoosh'); K.banner(D.teto ? '🚘 TETO POSTO' : '☀️ TETO TIRADO', 1000); K.diz(D.teto ? 'Com teto!' : 'Descapotável!'); guarda(); } tk = clamp(tk + (D.teto ? dt : -dt) / 1.1, 0, 1);
    if (fase === 'menu') {
      for (let i = 0; i < 4; i++) if (K.tocou('quem' + i) || K.tecla(String(i + 1))) { D.quem = i; p.feliz = 1.4; K.sfx('pop'); K.diz(['Conduz o Isaac!', 'Conduz o pai!', 'Conduzo eu, a Clote!', 'Conduz o Zé!'][i], true); const T2 = D.terra; prepara(); D.terra = T2; p.feliz = 1.4; }
      p.feliz = Math.max(0, p.feliz - dt); if (K.tocou('inicio')) { D.terra = 0; prepara(); K.sfx('pop'); } if (K.tocou('parte') || K.tocou('turbo') || K.tocou('salta')) parte();
    } else if (fase === 'grelha') { const n = 4 - Math.floor(ft / 0.9); if (n < conta) { conta = n; if (n > 0) K.sfx('beep'); } if (G.audio.engineSet) G.audio.engineSet(0.15 + 0.25 * Math.abs(Math.sin(ft * 5))); if (ft > 3.6) { fase = 'corre'; ft = 0; K.sfx('vroom'); K.banner('🏁 VAI, VAI, VAI!', 1300); K.diz('Vai, vai, vai!', true); } }
    else if (fase === 'corre') { tempo += dt; conduz(dt); osOutros(dt); if (G.audio.engineSet) { const g = p.v / 96, mud = (g * 6) % 1; G.audio.engineSet(p.agua > 0 ? 0 : clamp(0.25 + mud * 0.45 + g * 0.35 + p.uso * 0.12, 0, 1)); } }
    else { osOutros(dt); p.v = Math.max(0, p.v - dt * 16); p.s = Math.min((TOT - 30) * DS, p.s + p.v * dt); p.x *= 1 - dt; p.psi *= 1 - dt * 3; if (!p.ar) p.y = chaoEm(p.s, p.x); else { p.vy -= GR * dt; p.y += p.vy * dt; if (p.y < chaoEm(p.s, p.x)) p.ar = false; } p.rodas += p.v * dt / 0.36; if (ft > 1.6 && (K.tocou('outra') || K.tocou('turbo') || K.tocou('salta'))) { fase = 'menu'; ft = 0; prepara(); } }
    const alvo = TH[Math.floor(p.s / DS)] + p.psi * 0.55; hc += (alvo - hc) * Math.min(1, dt * 5.5); forcas(dt);
    // inclinação do carro
    const inc = p.ar ? clamp(p.vy / Math.max(20, p.v), -0.22, 0.26) * 0.9 : fase === 'corre' ? Math.atan(p.incl || 0) : Math.atan(inclina(p.s)); p.pit += (inc - p.mola * 0.05 - p.pit) * Math.min(1, dt * (p.ar ? 4 : 14)); p.rol += (clamp(-p.st * p.v / 95 * 0.05 - p.desl * 0.03, -0.09, 0.09) - p.rol) * Math.min(1, dt * 7); K.acaba();
  };

  /* ---------------- pintar ---------------- */
  function mudaCor(a, b, k) { a = cor(a); b = cor(b); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  function ambiente(i) { const m = mistura(i), a = T[m[0]], b = T[m[1]], k = m[2], L = function (n) { return lerp(a[n], b[n], k); }; return { sol: V3.uni([0, 1, 2].map(function (e) { return lerp(a.sol[e], b.sol[e], k); })), solC: [0, 1, 2].map(function (e) { return lerp(a.solC[e], b.solC[e], k); }), zen: mudaCor(a.zen, b.zen, k), hor: mudaCor(a.hor, b.hor, k), chao: mudaCor(a.chao, b.chao, k), noite: L('noite'), nevoa: L('nev'), nuvens: L('nuv'), molha: L('molha'), vol: L('vol'), relva: mudaCor(a.cA, b.cA, k), montes: L('mon'), neve: L('neve'), monteC: mudaCor(a.monC, b.monC, k), disco: a.noite || b.noite && k > 0.5 ? 0.9988 : 0.99945, neva: L('neva') || (a.neva ? 1 - k : b.neva ? k : 0) }; }
  // a matriz de um carro na estrada, sem a câmara
  function corpoEm(s, x, y, psi, pit, rol) { const q = noSitio(s, x), h = q.h + psi, cp = Math.cos(pit), f = [Math.sin(h) * cp, Math.sin(pit), -Math.cos(h) * cp], r0 = [Math.cos(h), 0, Math.sin(h)], u0 = V3.cruz(r0, f), c = Math.cos(rol), z = Math.sin(rol), r = [r0[0] * c + u0[0] * z, r0[1] * c + u0[1] * z, r0[2] * c + u0[2] * z], u = V3.cruz(r, f); return { r: r, u: u, f: f, x: q.x, y: y, z: q.z, h: h }; }
  function pontoDe(c, x, y, z) { return [c.x + c.r[0] * x + c.u[0] * y - c.f[0] * z, c.y + c.r[1] * x + c.u[1] * y - c.f[1] * z, c.z + c.r[2] * x + c.u[2] * y - c.f[2] * z]; }
  // cada terra tem as suas rodas; trocam-se sozinhas nos primeiros metros da terra nova. de: as velhas, k: quanto já trocou, alto: quanto o carro está levantado
  const RODAS = ['RODAS LISAS', 'RODAS DE CHUVA', 'RODAS GIGANTES', 'ESQUIS', 'RODAS DE LUZ'], ALTO = [0, 0.09, 0.55, 0.26, 0];
  function rodasDe(s) { const n = terraDe(Math.floor(s / DS)), k = n ? clamp((s - (I0 + n * LT) * DS) / 60, 0, 1) : 1, de = Math.max(0, n - 1); return { n: n, de: de, k: k, alto: lerp(ALTO[de], ALTO[n], sm(0.15, 0.85, k)) }; }
  function juntaRodas(ops, m, o, R, longe) {
    for (const v of [[R.de, 1.25 - R.k * 2], [R.n, R.k * 2 - 0.75]]) { const t = Math.min(1, v[1]); if (t <= 0.02) continue; const w0 = M.car.rodas[v[0]], es = [t, 0, 0, 0, 0, t, 0, 0, 0, 0, t, 0, 0, 0, 0, 1];
      for (let e = 0; e < 2; e++) for (const l of [-1, 1]) { let w = V3.vezes(m, V3.anda(l * (C3.meia(C3.EIXO[e]) - 0.055 + w0.fora), w0.R - R.alto - (v[0] ? 0 : 0.36 - C3.RAIO[e]) + (o.mola || 0) * 0.03, C3.EIXO[e])); const f = w; if (!e && o.st) w = V3.vezes(w, V3.rodaY(-o.st * 0.32)); w = V3.vezes(w, es); if (w0.fixo) ops.push({ m: w0.fixo[l < 0 ? 0 : 1], M: w0.m ? V3.vezes(f, es) : w, sombra: longe < 45 }); if (w0.m) ops.push({ m: w0.m, M: V3.vezes(w, V3.rodaX(-(o.rodas * 0.36 / w0.R % TAU))), sombra: longe < 45 }); } }
  }
  function juntaCarro(ops, vid, c, cam, o) {
    const C = M.car, m = V3.base(c.r, c.u, [-c.f[0], -c.f[1], -c.f[2]], [c.x - cam[0], c.y - cam[1], c.z - cam[2]]), longe = Math.hypot(c.x - cam[0], c.z - cam[2]), g = C.gente[Math.min(4, o.quem)]; if (longe > 700) return; ops.push({ m: C.corpo, M: m, tinta: o.tinta, sombra: longe < 45 }, { m: C.num, M: m, cel: C3.num(o.num) });
    const RD = rodasDe(o.s); if (longe < 220) juntaRodas(ops, m, o, RD, longe);
    if (longe < 130) { ops.push({ m: g.tronco, M: m, sombra: longe < 45 }); if (!o.semCara) ops.push({ m: g.cabeca, M: V3.vezes(V3.vezes(m, V3.anda(0, 0.95 + (o.quique || 0), 0.44)), V3.vezes(V3.vezes(V3.rodaZ(o.pende || 0), V3.rodaY(-(o.olha || 0))), V3.rodaX(o.nuca || 0))), cel: C3.cara(o.quem, o.humor || 0), sombra: longe < 45 }); ops.push({ m: C.volante, M: V3.vezes(V3.vezes(V3.vezes(m, V3.anda(0, 0.75, 0)), V3.rodaX(-0.35)), V3.rodaZ(-(o.st || 0) * 1.5)) }); vid.push({ m: C.vidro, M: m, alfa: 0.95 });
      // o teto: levanta-se um bocadinho, encolhe para trás e entra na mala
      if (o.teto > 0.02) { const k = 1 - o.teto, a = sm(0, 0.35, k), e = sm(0.25, 1, k), T3 = V3.anda(0, a * 0.12 * (1 - e) - e * 0.62, e * 0.98); T3[10] = 1 - e * 0.5; const w = V3.vezes(m, T3); ops.push({ m: C.teto, M: w, sombra: true }); if (o.teto > 0.9) vid.push({ m: C.janelas, M: m, alfa: (o.teto - 0.9) * 10 }); } }
    const ch = chaoEm(o.s, 0), al = c.y - RD.alto - ch; if (al < 7 && longe < 260) { const n = corpoEm(o.s, o.x, ch + 0.02, o.psi, Math.atan(inclina(o.s)), 0); vid.unshift({ m: C.mancha, M: V3.base(n.r, n.u, [-n.f[0], -n.f[1], -n.f[2]], [n.x - cam[0], n.y - cam[1], n.z - cam[2]]), alfa: 0.62 / (1 + al * 0.9) }); }
  }
  function camaraDe(v, t, deit, W, H) {
    const sb = rodasDe(p.s).alto, c = corpoEm(p.s, p.x, p.y + sb, p.psi + p.desl * -0.12, p.pit, p.rol), g = fg, lat = g.lat || 0, lon = g.lon || 0, vel = clamp(p.v / 90, 0, 1.1), ab = (g.abana || 0) * 0.011, tr = function (f) { return (Math.sin(t * f) + Math.sin(t * f * 1.7 + 1.3) * 0.6) * ab; }; let o, a, fov = deit ? 0.9 : 1.22, perto = 0.15, cima = [0, 1, 0], cara = false, tomba = 0;
    if (v === 0) {      // de trás: foge para fora da curva, inclina-se, e olha já para onde a estrada vai
      const d = (deit ? 6.1 : 7.0) + lon * 1.15 + p.uso * 0.7 + vel * 0.5, h = hc, f = [Math.sin(h), 0, -Math.cos(h)], r = [Math.cos(h), 0, Math.sin(h)], y = (g.alt == null ? p.y : g.alt) + sb * 0.7, al = (deit ? 1.85 : 2.35) - vel * 0.3 + (p.ar ? 0.25 : 0) + lon * 0.16, fora = -lat * 0.85, m = g.olha || 0, D2 = 10, e = Math.sin(m) * D2;
      o = [c.x - f[0] * d + r[0] * fora, y + al + tr(41), c.z - f[2] * d + r[2] * fora]; a = [c.x + f[0] * D2 + r[0] * (e + lat * 0.25) + tr(33), lerp(y, p.y + sb * 0.7, 0.6) + (deit ? 1.0 : 0.5) + lon * 0.25, c.z + f[2] * D2 + r[2] * (e + lat * 0.25)]; fov += vel * 0.13 + p.uso * 0.12 + lon * 0.03; tomba = lat * 0.1 + p.rol * 0.4;
    } else if (v === 1) { o = pontoDe(c, 0.42 + Math.sin(t * 0.5) * 0.12 - lat * 0.06, 1.3 + tr(37), -1.02 + lon * 0.07); a = pontoDe(c, 0, 0.98, 0.44); fov = deit ? 0.54 : 0.72; cima = c.u; perto = 0.08; tomba = lat * 0.05; }
    else if (v === 2) {      // de dentro: a cabeça vai para o lado de fora, baixa-se a travar e encosta-se ao banco a acelerar
      o = pontoDe(c, -lat * 0.055, 1.085 + tr(47) * 0.55 - Math.abs(lat) * 0.008 - p.mola * 0.03, 0.37 + lon * 0.045); a = pontoDe(c, p.st * 0.5 + (g.olha || 0) * 9 + tr(29), 0.98 + lon * 0.32 + (p.ar ? -0.12 : 0), -6); fov = (deit ? 1.02 : 1.32) + vel * 0.08 + p.uso * 0.1; cima = c.u; perto = 0.05; cara = true; tomba = -lat * 0.055;
    } else if (v === 3) { const l = p.x > 0 ? -1 : 1; p.lado = lerp(p.lado == null ? l : p.lado, l, 0.02); o = pontoDe(c, (p.lado * 5.2 || 0.1) - lat * 0.4, 1.15 + tr(39), -1.6 - (1 - Math.abs(p.lado)) * 5 + lon * 1.1); a = pontoDe(c, 0, 0.65, -0.4 - lon * 0.5); fov = (deit ? 0.8 : 1.15) + p.uso * 0.08; tomba = lat * 0.04; }
    else { const g2 = t * 0.42 + 0.6, d = fase === 'menu' ? (deit ? 5.2 : 11) : (deit ? 6.8 : 10.5) + lon * 0.8; o = [c.x + Math.sin(g2) * d, p.y + (fase === 'menu' ? 1.35 + Math.sin(t * 0.21) * 0.45 : 1.9) + sb * 0.6 + tr(35), c.z + Math.cos(g2) * d]; a = [c.x, p.y + (fase === 'menu' ? (deit ? 0.42 : 0.1) : 0.7) + sb * 0.6, c.z]; fov = deit ? 0.76 : 0.98; }
    if (v !== 2 && v !== 1) { const i = Math.floor(p.s / DS), y = (GAP[i] ? B[i] - 8 : Math.min(B[i], B[Math.max(0, i - 2)])) + 0.5; o[1] = Math.max(o[1], y); }
    const dir = V3.uni([a[0] - o[0], a[1] - o[1], a[2] - o[2]]), r = V3.uni(V3.cruz(dir, cima)); cima = [cima[0] + r[0] * tomba, cima[1] + r[1] * tomba, cima[2] + r[2] * tomba];
    return { o: o, dir: dir, fov: fov, perto: perto, cima: cima, semCara: cara, c: c };
  }
  // onde está o espelho: a água, se há um rio ou o mar por perto; senão a estrada, se estiver molhada
  function espelho(cam, A) {
    const o = cam.o, i = Math.floor(p.s / DS); for (const R of rampas) if (R.g && R.i - i < 34 && R.i + R.g - i > -8) { const d = o[1] - (B[R.i] - 8.5); if (d > 0.2) return { n: [0, 1, 0], d: d, q: 1 }; }
    if (i < I0 + LT * 0.985) return o[1] > 0.3 ? { n: [0, 1, 0], d: o[1], q: 1 } : null; if (A.molha < 0.05) return null;
    const j = Math.min(TOT - 6, i + 4), k = Math.atan((Y[j + 3] - Y[Math.max(1, i - 1)]) / ((j + 4 - i) * DS)), h = TH[i], n = [-Math.sin(h) * Math.sin(k), Math.cos(k), Math.cos(h) * Math.sin(k)], q = [X[i] - o[0], Math.min(B[i], Y[i]) + 0.02 - o[1], Z[i] - o[2]], d = -(n[0] * q[0] + n[1] * q[1] + n[2] * q[2]); return d > 0.1 ? { n: n, d: d, q: 2 } : null;
  }
  function cenario(cam, A, t, quais, meuHumor, nivel) {
    const ops = [], vid = [], pts = [], o = cam.o; for (const k of quais) { const m = M.blocos[k]; if (!m) continue; const T4 = V3.anda(m.ox - o[0], -o[1], m.oz - o[2]), d = k * CH + CH / 2 - p.s / DS, pe = Math.abs(d) < CH * 1.1, so = Math.abs(d) < CH * 1.7, junto = d > -CH * 0.6 - 4 && d < CH * 0.6 + 4; ops.push({ m: m, M: T4, sombra: so, longe: !junto });
      for (const n in m.pl) { if (n === 'erva') { if (!pe || nivel === 0) continue; const i = Math.floor(p.s / DS) - k * CH, a = clamp(i - 3, 0, m.conta.length - 1), z = i + 20, de = m.conta[a] || 0, ate = z >= m.conta.length ? m.pl[n].n : z < 0 ? 0 : m.conta[z]; ops.push({ m: M.pl.erva, M: T4, v: m.pl[n], de: de, quantos: ate - de, tinta: A.relva.map(function (e) { return e * 1.9; }), semR: true }); } else { const ar = n === 'arv' || n === 'pin' || n === 'palma' || n === 'cacto'; ops.push({ m: ar && !pe ? M.pl.longe : M.pl[n], M: T4, v: m.pl[n], sombra: so && n !== 'um', longe: !junto || n === 'cruz', semR: n === 'cruz' && A.molha < 0.1 }); } } }
    juntaCarro(ops, vid, cam.c, o, { quem: D.quem, num: 5, semCara: cam.semCara, st: p.st, rodas: p.rodas, mola: p.mola, humor: meuHumor, teto: tk, olha: p.st * 0.45, nuca: (p.ar ? 0.12 : 0) - (fg.lon || 0) * 0.14, pende: -(fg.lat || 0) * 0.16, quique: Math.sin(t * 31) * 0.002 * Math.min(1, p.v / 40) + p.mola * -0.02, s: p.s, x: p.x, psi: p.psi });
    for (const r of riv) { const d = r.s - p.s; if (d < -60 || d > 650) continue; const w = noSitio(r.s, r.x); if (Math.hypot(w.x - o[0], w.z - o[2]) < 2.7) continue; juntaCarro(ops, vid, corpoEm(r.s, r.x, r.y + rodasDe(r.s).alto, r.psi, GAP[Math.floor(r.s / DS)] ? 0 : Math.atan(inclina(r.s)), 0), o, { quem: r.quem, num: r.num, tinta: r.c, st: r.psi * 3, rodas: r.rodas, s: r.s, x: r.x, psi: r.psi, humor: Math.sin(t * 0.8 + r.num) > 0.97 ? 1 : 0 }); }
    for (const q of obs) { const d = q.s - p.s; if (d < -70) continue; if (d > 600) break; const w = noSitio(q.s, q.x), f = q.foi || 0, y = B[q.i] + (f ? Math.max(0, 5 * f - 6 * f * f) : 0); let m = V3.vezes(V3.anda(w.x - o[0] + Math.sin(w.h) * f * 14, y - o[1], w.z - o[2] - Math.cos(w.h) * f * 14), V3.rodaY(-w.h + (q.a || 0) + f * 2)); if (f) m = V3.vezes(m, V3.rodaX(-f * 6)); if (f < 2.5) ops.push({ m: q.q === 'tronco' ? M.tronco : M.pedra, M: m, sombra: Math.abs(d) < 45 }); }
    for (const f of fumo) { const k = f.a * (1 - f.t / f.d), l = f.r < 0.12 || f.c[2] === 1 && f.c[0] < 0.5 ? 1 : 1 - A.noite * 0.75; pts.push(f.x - o[0], f.y - o[1], f.z - o[2], f.r * 2, f.c[0] * l, f.c[1] * l, f.c[2] * l, k); }
    if (A.neva > 0.05) { const L = 26, a = p.v * 0; for (let i = 0; i < 260 * A.neva; i++) { const w = function (v, e) { const q = (hz(i, e) * L + v) % L; return (q + L) % L - L / 2; }; pts.push(w(-o[0] + t * 1.5 + Math.sin(t + i), 1) + cam.dir[0] * 9, w(-o[1] - t * 2.6, 2), w(-o[2] + a, 3) + cam.dir[2] * 9, 0.09 + hz(i, 4) * 0.08, 1, 1, 1, 0.85); } }
    return { ops: ops, vid: vid, pts: pts };
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H, R = G.real; if (M && M.E.perdido()) { const l = M.let; M = null; void l; } if (!M && tem3D) { arranca3D(); if (M) blocos(p.s / DS, true); }
    if (!M) { c.fillStyle = '#223'; c.fillRect(0, 0, W, H); K.letra(c, 'Este aparelho não consegue fazer 3D 😢', W / 2, H / 2, 24, '#fff', W - 40); K.pinta(c); return; }
    // se as imagens chegam devagar, pinta com menos pontos (e no fim sem sombras); se há folga, volta a subir
    const ag = performance.now(), dif = ag - ult; ult = ag; if (dif > 4 && dif < 200) { medT += dif; medN++; if (medN >= 40) { const m = medT / medN; medT = medN = 0; if (m > 24) { if (++lentoT > 1 || m > 38) { qual = Math.min(QUALI.length - 1, qual + (m > 38 ? 2 : 1)); esc = QUALI[qual][0]; sombras = !!QUALI[qual][2]; lentoT = 0; } } else lentoT = 0; } }
    const quais = blocos(p.s / DS, false), e = Math.min(1, 1500 / c.canvas.width) * esc, w = Math.max(64, Math.round(c.canvas.width * e)), h = Math.max(64, Math.round(c.canvas.height * e)), A = ambiente(Math.floor(p.s / DS)), v = fase === 'menu' || fase === 'fim' ? 4 : vista, humor = p.feliz > 0 ? 2 : Math.sin(t * 1.1) > 0.985 || Math.sin(t * 1.7 + 2) > 0.99 ? 1 : 0;
    const pinta = function (cam, w2, h2, com) {
      const so = v === 1 ? [0, 7] : fase === 'menu' ? [0, 8] : [7, 15], nivel = com ? QUALI[qual][1] : 0, q = cenario(cam, A, t, com ? quais : quais.slice(0, 3), humor, nivel), k = cam.c, pt = function (d) { return [k.x + k.f[0] * d - cam.o[0], k.y - cam.o[1], k.z + k.f[2] * d - cam.o[2]]; }; A.farP = [k.x + k.f[0] * 1.9 - cam.o[0], k.y + 0.7 - cam.o[1], k.z + k.f[2] * 1.9 - cam.o[2]]; A.farD = V3.uni([k.f[0], k.f[1] - 0.035, k.f[2]]);
      return M.E.pinta(w2, h2, cam, A, q.ops, q.vid, q.pts, com && sombras && A.noite < 0.6 ? [{ p: pt(so[0]), r: so[1] }, { p: pt(v === 4 || v === 3 || v === 1 ? 0 : 84), r: 112 }] : null, t, [w, h], nivel ? { nivel: nivel, plano: espelho(cam, A) } : null);
    };
    const cam = camaraDe(v, t, deit, W, H), im = pinta(cam, w, h, true); if (im) c.drawImage(im, 0, 0, w, h, 0, 0, W, H);
    // o motor já fez o brilho e os raios: a câmara do Modo Realista não os põe outra vez
    if (R && R.real && M.E.efeitos && QUALI[qual][1]) R.painel = true; else if (R && R.real && A.noite < 0.4) { const V = M.E.VP, s = A.sol, q = V[3] * s[0] + V[7] * s[1] + V[11] * s[2], x = (V[0] * s[0] + V[4] * s[1] + V[8] * s[2]) / q, y = (V[1] * s[0] + V[5] * s[1] + V[9] * s[2]) / q; if (q > 0 && Math.abs(x) < 1.1 && Math.abs(y) < 1.1) R.sol = { x: (x + 1) / 2 * c.canvas.width, y: (1 - y) / 2 * c.canvas.height }; }
    if (fase === 'corre' && (p.uso > 0.3 || p.v > 82) && v === 0) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 1.7, l = Math.max(W, H) * 0.5; c.moveTo(W / 2 + Math.cos(a) * l * 0.9, H * 0.42 + Math.sin(a) * l * 0.9); c.lineTo(W / 2 + Math.cos(a) * l * 1.2, H * 0.42 + Math.sin(a) * l * 1.2); } c.stroke(); }
    K.pinta(c); if (fase === 'menu') menu(c, W, H, sa, t, deit); else { if (fase !== 'fim') janela(c, W, H, sa, t, deit, pinta, v); painel(c, W, H, sa, t, deit); }
  };
  // a janelinha: quem está a conduzir (ou a estrada, quando a vista grande já é a cara dele)
  function janela(c, W, H, sa, t, deit, pinta, v) {
    const w = deit ? clamp(W * 0.17, 104, 190) : clamp(W * 0.3, 96, 170), h = w * 0.74, x = W - sa.r - w - (deit ? 12 : 10), y = sa.t + (deit ? 66 : 128), e = Math.min(1.5, c.canvas.width / W) * Math.max(0.7, esc), im = pinta(camaraDe(v === 1 ? 0 : 1, t, true, w, h), Math.round(w * e), Math.round(h * e), false); if (!im) return;
    c.save(); K.rr(c, x, y, w, h, 14); c.clip(); c.drawImage(im, 0, 0, Math.round(w * e), Math.round(h * e), x, y, w, h); c.restore(); K.rr(c, x, y, w, h, 14); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); K.letra(c, v === 1 ? 'A ESTRADA' : ['ISAAC', 'PAI', 'CLOTE', 'ZÉ'][D.quem], x + w / 2, y + h - 12, 15, '#fff', w - 10); K.zona('vista', x, y, w, h);
  }
  function menu(c, W, H, sa, t, deit) {
    K.letra(c, 'O CARRO BRANCO', W / 2, sa.t + (deit ? 30 : 92), deit ? 34 : 38, '#fff', W - (deit ? 260 : 30)); K.letra(c, 'CORRIDA ' + D.n + '  ·  25 km  ·  5 terras' + (D.taca ? '  ·  🏆 ' + D.taca : ''), W / 2, sa.t + (deit ? 58 : 124), 16, '#ffd166', W - (deit ? 260 : 30));
    const r = deit ? clamp(H * 0.095, 30, 46) : clamp(W * 0.1, 32, 50), y = deit ? H - sa.b - r - 26 : H - sa.b - 178, x0 = deit ? sa.l + r + 22 : W / 2 - r * 3.45; K.letra(c, 'QUEM CONDUZ?', x0 + r * 3.45, y - r - 16, 18, '#fff', r * 8);
    for (let i = 0; i < 4; i++) { const x = x0 + i * r * 2.3; K.zona('quem' + i, x - r, y - r, r * 2, r * 2 + 14); K.circ(c, x, y, r + 5, i === D.quem ? '#ffd166' : 'rgba(255,255,255,.75)'); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.drawImage(M.let, 24 + (i === D.quem ? 512 : 0), i * 256 + 24, 208, 208, x - r, y - r, r * 2, r * 2); c.restore(); K.letra(c, ['ISAAC', 'PAI', 'CLOTE', 'ZÉ'][i], x, y + r + 8, 15, '#fff'); }
    const rb = deit ? clamp(H * 0.13, 42, 62) : 54, bx = deit ? W - sa.r - rb - 24 : W / 2, by = deit ? H - sa.b - rb - 22 : H - sa.b - 66; K.botao(c, 'parte', bx, by, rb, '🏁', { cor: '#22c55e', brilha: true, nome: D.terra ? 'CONTINUAR' : 'PARTIR' }); if (D.terra) { K.letra(c, 'Estás em: ' + T[D.terra].ic + ' ' + T[D.terra].nome, W / 2, sa.t + (deit ? 82 : 150), 16, '#fff', W - 40); K.botao(c, 'inicio', bx - rb * 2.1, by + rb * 0.3, rb * 0.6, '⏮️', { nome: 'DO INÍCIO' }); } K.botao(c, 'teto', deit ? bx : W - sa.r - 44, deit ? by - rb - 50 : H - sa.b - 300, 28, D.teto ? '☀️' : '🚘', { nome: D.teto ? 'TIRAR TETO' : 'PÔR TETO' }); if (D.km >= 1) K.letra(c, '🛣️ Já conduziste ' + Math.round(D.km) + ' km', deit ? W / 2 + 30 : W / 2, deit ? H - sa.b - 18 : H - sa.b - 14, 15, '#fff', deit ? W * 0.3 : W - 30);
  }
  function painel(c, W, H, sa, t, deit) {
    if (fase === 'fim') {
      const gan = chega === 1; K.letra(c, gan ? '🏆 GANHASTE!' : chega + '.º LUGAR', W / 2, sa.t + (deit ? 40 : 110), 44, gan ? '#ffd166' : '#fff', W - 40); const w = Math.min(W - 40, 380), y = sa.t + (deit ? 74 : 150); K.caixa(c, W / 2 - w / 2, y, w, 86, 16, 'rgba(12,16,28,.7)'); K.letra(c, '⏱️ ' + Math.floor(tempo / 60) + ' min ' + Math.floor(tempo % 60) + ' s   ·   🛣️ ' + Math.round(D.km) + ' km ao todo', W / 2, y + 26, 18, '#fff', w - 20); K.letra(c, '🚀 maior salto: ' + p.maior + ' m   ·   saltos: ' + p.saltos, W / 2, y + 58, 18, '#fff', w - 20); if (ft > 1.6) K.botao(c, 'outra', W / 2, H - sa.b - 74, 50, gan ? '▶️' : '🔁', { cor: '#22c55e', brilha: true, nome: gan ? 'CORRIDA ' + D.n : 'OUTRA VEZ' }); return;
    }
    const w = deit ? Math.min(W * 0.36, 300) : W - 150, x = sa.l + 12, y = sa.t + 12; K.caixa(c, x, y, w, 50, 14, 'rgba(12,16,28,.62)'); K.letra(c, lugar + '.º', x + 34, y + 26, 30, lugar === 1 ? '#ffd166' : '#fff', 60); const a = x + 72, l = w - 92, k = clamp((p.s - I0 * DS) / META, 0, 1); K.caixa(c, a, y + 26, l, 8, 4, 'rgba(255,255,255,.3)'); K.caixa(c, a, y + 26, Math.max(8, l * k), 8, 4, '#4ade80'); for (let i = 0; i < NT; i++) K.emoji(c, T[i].ic, a + l * (i + 0.5) / NT, y + 13, 14); riv.forEach(function (r) { const u = clamp((r.s - I0 * DS) / META, 0, 1); K.circ(c, a + l * u, y + 30, 3.4, 'rgb(' + r.c.map(function (v) { return Math.round(Math.pow(v, 1 / 2.2) * 255); }) + ')'); }); K.circ(c, a + l * k, y + 30, 6.5, '#fff', '#111', 2.5);
    K.letra(c, Math.max(0, (META - (p.s - I0 * DS)) / 1000).toFixed(1) + ' km para a meta', x + 4, y + 66, 15, '#fff', w, 'left');
    const vel = Math.round(p.v * 3.6), vx = deit ? sa.l + clamp(H * 0.155, 46, 74) * 2 + 74 : W - sa.r - 12, vy = deit ? H - sa.b - 34 : H - sa.b - 268; K.letra(c, String(vel), deit ? vx : vx - 34, vy - 10, 42, p.uso > 0.3 ? '#7dd3fc' : '#fff', 120, deit ? 'center' : 'right'); K.letra(c, 'km/h', vx, vy + 18, 15, '#fff', 80, deit ? 'center' : 'right');
    const r = deit ? clamp(H * 0.155, 46, 74) : clamp(W * 0.14, 46, 80), by = H - sa.b - r - 20, rx = W - sa.r - r - 16; K.stick(c, 'volante', sa.l + r + 18, by, r, '#e5e7eb'); K.botao(c, 'salta', rx, by, r * 0.95, '⬆️', { cor: '#7dd3fc', nome: 'SALTAR' }); K.botao(c, 'turbo', rx - r * 1.95, by + r * 0.12, r * 0.78, '🚀', { cor: '#ff9f1c', nome: 'TURBO', brilha: p.tur > 0.95, apagado: p.tur < 0.05 }); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(rx - r * 1.95, by + r * 0.12, r * 0.9, 0, TAU); c.stroke(); c.strokeStyle = '#ffe066'; c.beginPath(); c.arc(rx - r * 1.95, by + r * 0.12, r * 0.9, -Math.PI / 2, -Math.PI / 2 + TAU * p.tur); c.stroke();
    K.botao(c, 'trava', rx - r * 0.1, by - r * 1.72, r * 0.56, '🛑', { cor: '#fff', nome: 'TRAVAR' }); K.botao(c, 'vista', deit ? sa.l + 34 : sa.l + 36, y + (deit ? 104 : 110), 22, '🎥'); K.botao(c, 'teto', deit ? sa.l + 34 : sa.l + 36, y + (deit ? 164 : 176), 22, D.teto ? '☀️' : '🚘', { nome: 'TETO' });
    if (fase === 'grelha' && conta > 0 && conta < 4) K.letra(c, String(conta), W / 2, H * 0.36, 110, '#ffd166'); const i = Math.floor(p.s / DS), curva = Math.max(Math.abs(KU[Math.min(TOT, i + 14)]), Math.abs(KU[Math.min(TOT, i + 22)])), d = KU[Math.min(TOT, i + 18)]; if (fase === 'corre' && curva * p.v * p.v > 36) K.letra(c, d > 0 ? 'TRAVA! ➡️' : '⬅️ TRAVA!', W / 2, H * (deit ? 0.24 : 0.3), 28, '#ff6b6b', W * 0.5);
  }
  S.api = function () { return { fase: fase, p: p, D: D, riv: riv, obs: obs, rampas: rampas, lugar: lugar, tempo: tempo, M: M, KU: KU, GAP: GAP, B: B, Y: Y, I0: I0, LT: LT, DS: DS, FIM: FIM, chega: chega, esc: esc, qual: qual, fg: fg, sombras: sombras, parte: parte, vista: function (v) { vista = v; }, vai: function (t) { D.terra = t; prepara(); }, qualidade: function (n) { qual = n; esc = QUALI[n][0]; sombras = !!QUALI[n][2]; medT = medN = lentoT = 0; } }; };
  G.scenes.carrobranco = S;
})();
