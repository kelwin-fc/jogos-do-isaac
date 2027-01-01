/* BOLAS DISPARADORAS (o Isaac e o pai, 2026-12-31): o primeiro dos quatro jogos de "misturar duas ideias".
   Isto é DISPAROS + PISTA DE BOLAS: uma bola com duas pistolas de tinta desce uma pista de berlindes gigante, com caracóis,
   e dispara para abrir portões, partir caixas, acertar em alvos (dão turbo) e sujar as outras bolas (ficam tontas).
   Em 3D a sério, com js/gl3d.js. A pista é uma linha: tudo vive em (s ao longo, x para o lado, h para cima).
   Difícil mas justo: ninguém se magoa; quem cai volta à pista. Sem música. Guarda em 'isaac-bolas'. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-bolas', V3 = G.cria3D.V, cor = G.cria3D.cor;
  const K = G.kit('bolas', { fogo: 'fire', salta: 'jump', turbo: 'horn', vista: 'campo' }, { fogo: 2, salta: 0, turbo: 1, vista: 3 });
  const clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, HW = 5.6, R0 = 0.9, DS = 1.5, FIM = 46;
  const QUALI = [[1, 3, 1], [0.86, 3, 1], [0.8, 1, 1], [0.76, 1, 1], [0.7, 0, 1], [0.58, 0, 1], [0.5, 0, 0]];
  function sm(a, b, v) { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function hz(i, j) { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); }

  // cada bola: nome, desenho no menu e a cor de cada ponto (volta 0..1, altura 0..1)
  const BOLAS = [
    { nome: 'VULCÃO', ic: '🌋', cor: '#ff5a1f', f: function (u, v) { return Math.sin(u * TAU * 5 + Math.sin(v * 14) * 1.6) > 0.35 ? '#ffd21f' : '#d42a12'; } },
    { nome: 'MELANCIA', ic: '🍉', cor: '#2f9e44', f: function (u, v) { return Math.sin(u * TAU * 7 + Math.sin(v * 22) * 0.7) > 0.1 ? '#1f6b2e' : '#8fd460'; } },
    { nome: 'GELO', ic: '🧊', cor: '#38bdf8', f: function (u, v) { return Math.abs(v - 0.5) < 0.09 ? '#ffffff' : (Math.floor(u * 8) + (v > 0.5 ? 1 : 0)) % 2 ? '#1683d8' : '#9be0ff'; } },
    { nome: 'TIGRE', ic: '🐯', cor: '#ff9f1c', f: function (u, v) { return Math.sin(v * 34 + Math.sin(u * TAU * 3) * 1.8) > 0.45 ? '#1c1410' : '#ff9416'; } },
    { nome: 'PLANETA', ic: '🪐', cor: '#a855f7', f: function (u, v) { return ['#5b21b6', '#8b5cf6', '#c4a5ff', '#6d28d9', '#f0abfc', '#7c3aed'][Math.floor(clamp(v + Math.sin(u * TAU * 2) * 0.03, 0, 0.99) * 6)]; } },
    { nome: 'BASQUETE', ic: '🏀', cor: '#e2711d', f: function (u, v) { const a = (u * 4) % 1; return Math.abs(v - 0.5) < 0.035 || Math.min(a, 1 - a) < 0.07 ? '#1c1410' : '#e2711d'; } },
    { nome: 'ARCO-ÍRIS', ic: '🌈', cor: '#ec4899', f: function (u) { return ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'][Math.floor(clamp(u, 0, 0.999) * 6)]; } },
    { nome: 'ESPIÃO', ic: '🕶️', cor: '#475569', f: function (u, v) { return Math.abs(v - 0.5) < 0.05 ? '#22ff9a' : (Math.floor(u * 10) + Math.floor(v * 8)) % 2 ? '#1a1d26' : '#343a48'; } }
  ];
  // bocados da pista: comprimento, curva em graus (+ direita), descida, 1 = sem paredes
  const PISTAS = [
    { nome: 'O PARQUE', ic: '🌳', cor: '#22c55e', dif: 0, meio: -1, vr: 36, tema: 'parque', pista: ['#2f6fe0', '#ffffff'],
      seg: [[110, 0, 0.06], [100, 75, 0.1], [90, 0, 0.12], [130, -120, 0.1], [60, 0, 0.1], [260, 360, 0.115], [110, 0, 0.12], [90, -70, 0.1], [130, 0, 0.13], [110, 100, 0.1], [90, 0, 0.1], [270, -360, 0.115], [120, 0, 0.12], [90, 60, 0.1], [170, 0, 0.08]] },
    { nome: 'A NEVE', ic: '❄️', cor: '#7dd3fc', dif: 1, meio: -1, vr: 38.6, tema: 'neve', pista: ['#e8412f', '#ffffff'],
      seg: [[110, 0, 0.08], [80, -60, 0.12], [70, 60, 0.12], [80, -60, 0.12], [70, 60, 0.12], [120, 0, 0.14, 1], [300, 450, 0.115], [110, 0, 0.13], [100, -100, 0.11], [90, 0, 0.12, 1], [100, 100, 0.11], [80, 0, 0.12], [280, -380, 0.12], [130, 0, 0.13], [90, 70, 0.1], [90, -70, 0.1], [160, 0, 0.08]] },
    { nome: 'O VULCÃO', ic: '🌋', cor: '#ff6b35', dif: 2, meio: -1, vr: 41.3, tema: 'vulcao', pista: ['#3a3d4a', '#ffb703'],
      seg: [[100, 0, 0.1], [90, 100, 0.12], [80, 0, 0.13, 1], [100, -110, 0.12], [240, -360, 0.125], [120, 0, 0.14], [70, 60, 0.12, 1], [70, -60, 0.12, 1], [70, 60, 0.12], [110, 0, 0.13], [250, 370, 0.125], [100, 0, 0.13, 1], [90, -90, 0.12], [110, 0, 0.13], [90, 90, 0.12], [80, -80, 0.12], [170, 0, 0.09]] },
    { nome: 'A CIDADE', ic: '🌃', cor: '#6366f1', dif: 3, meio: -1, vr: 43.9, tema: 'noite', pista: ['#20243a', '#4f46e5'],
      seg: [[100, 0, 0.1], [70, 80, 0.12], [70, -80, 0.12], [70, 80, 0.12], [70, -80, 0.12], [130, 0, 0.15, 1], [230, 360, 0.13], [90, 0, 0.13], [80, -90, 0.12, 1], [90, 0, 0.13], [80, 90, 0.12], [240, -370, 0.13], [120, 0, 0.14, 1], [80, 80, 0.12], [90, 0, 0.12], [80, -80, 0.12, 1], [110, 0, 0.13], [170, 0, 0.09]] },
    { nome: 'O ESPAÇO', ic: '🚀', cor: '#0f172a', dif: 4, meio: -1, vr: 45.6, tema: 'espaco', pista: ['#e5e9f5', '#7c3aed'],
      seg: [[90, 0, 0.12], [80, 90, 0.13, 1], [70, -70, 0.13], [120, 0, 0.15, 1], [240, -400, 0.135], [100, 0, 0.14, 1], [70, 70, 0.13], [70, -70, 0.13, 1], [70, 70, 0.13], [110, 0, 0.14, 1], [240, 380, 0.135], [110, 0, 0.14], [80, -90, 0.13, 1], [90, 0, 0.13], [80, 90, 0.13, 1], [100, 0, 0.13], [70, -60, 0.12], [170, 0, 0.1]] }
  ];
  // a segunda metade: a mesma descida ao espelho, sem a partida, para a corrida ser comprida
  PISTAS.forEach(function (q) { const n = q.seg.length; q.seg = q.seg.slice(0, n - 1).concat([[80, 0, 0.11]], q.seg.slice(1).map(function (g) { return [g[0], q.meio * g[1], g[2], g[3]]; })); });
  const DIF = ['FÁCIL', 'MÉDIA', 'DIFÍCIL', 'MUITO DIFÍCIL', 'IMPOSSÍVEL!'];
  const TEMA = {
    parque: { sol: [-0.6, 0.62, 0.42], solC: [2.7, 2.5, 2.1], zen: '#3f86d8', hor: '#cfe4f2', chao: '#4f6a35', noite: 0, nuv: 0.36, mon: 0.4, monC: '#5d7a5a', a: '#5f8a3a', b: '#6f9a45' },
    neve: { sol: [-0.5, 0.45, 0.6], solC: [2.3, 2.3, 2.4], zen: '#5a93cf', hor: '#e6f0f8', chao: '#b8cbdc', noite: 0, nuv: 0.5, mon: 0.7, neve: 1, monC: '#8ba2b8', a: '#e6eff7', b: '#d3e2f0', neva: 0.6 },
    vulcao: { sol: [-0.8, 0.3, 0.45], solC: [3.2, 1.6, 0.8], zen: '#5b4a78', hor: '#f0905a', chao: '#4a2a22', noite: 0, nuv: 0.4, mon: 0.8, monC: '#4a2f2c', a: '#3b2b2a', b: '#4a322c' },
    noite: { sol: [-0.6, 0.62, 0.4], solC: [0.45, 0.55, 0.95], zen: '#10183c', hor: '#2f2f66', chao: '#15182a', noite: 0.85, nuv: 0.1, mon: 0, monC: '#1a1d30', a: '#171b2c', b: '#1d2236' },
    espaco: { sol: [-0.5, 0.7, 0.3], solC: [1.3, 1.25, 1.4], zen: '#05060f', hor: '#120f2a', chao: '#070812', noite: 0.9, nuv: 0, mon: 0, monC: '#0a0b16', a: '#0a0b18', b: '#0d0f1f' }
  };

  let M = null, tem3D = true, D, fase, ft, tempo, p, riv, obs, tiros, fumo, T = null, lugar, chega, conta, vista, vivo;
  let esc = 1, qual = 0, sombras = true, lentoT = 0, medT = 0, medN = 0, ult = 0;

  /* ---------------- a linha da pista ---------------- */
  function perfil(x, ab) { const a = Math.max(0, Math.abs(x) - 2.6) / 3; return a * a * (ab ? 0.2 : 2); }
  function traca(PI) {
    let L = 0; for (const q of PI.seg) L += q[0]; const N = Math.round(L / DS), kk = new Float32Array(N), sl = new Float32Array(N), ab = new Uint8Array(N); let s0 = 0, j = 0;
    for (let i = 0; i < N; i++) { const s = i * DS; while (j < PI.seg.length - 1 && s >= s0 + PI.seg[j][0]) s0 += PI.seg[j++][0]; const q = PI.seg[j]; kk[i] = q[1] * Math.PI / 180 / q[0]; sl[i] = q[2]; ab[i] = q[3] ? 1 : 0; }
    const liso = function (A, w) { const o = new Float32Array(N); let s = 0, n = 0; for (let i = -w; i < N; i++) { if (i + w < N) { s += A[i + w]; n++; } if (i - w - 1 >= 0) { s -= A[i - w - 1]; n--; } if (i >= 0) o[i] = s / n; } return o; }, K1 = liso(liso(kk, 7), 5), S1 = liso(liso(sl, 9), 6), P = [], F = [], R = [], U = []; let x = 0, y = 0, z = 0, a = 0;
    for (let i = 0; i < N; i++) { const f = V3.uni([Math.sin(a), -S1[i], -Math.cos(a)]), hr = V3.uni(V3.cruz(f, [0, 1, 0])), bk = clamp(K1[i] * 17, -0.62, 0.62), r = V3.uni(V3.cruz(f, [hr[0] * bk, 1, hr[2] * bk])); P.push([x, y, z]); F.push(f); R.push(r); U.push(V3.cruz(r, f)); x += Math.sin(a) * DS; z -= Math.cos(a) * DS; y -= S1[i] * DS; a += K1[i] * DS; }
    const base = y - 9; for (const q of P) q[1] -= base; return { PI: PI, N: N, L: N * DS, P: P, F: F, R: R, U: U, K: K1, S: S1, ab: ab };
  }
  function idx(s) { return clamp(Math.floor(s / DS), 0, T.N - 1); }
  function sitio(s, x, h) { const q = clamp(s / DS, 0, T.N - 1.001), i = Math.floor(q), u = q - i, m = function (A) { const a = A[i], b = A[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }, P = m(T.P), f = V3.uni(m(T.F)), r = V3.uni(m(T.R)), up = V3.cruz(r, f), e = s / DS - q; return { x: P[0] + r[0] * x + up[0] * h + f[0] * e * DS, y: P[1] + r[1] * x + up[1] * h + f[1] * e * DS, z: P[2] + r[2] * x + up[2] * h + f[2] * e * DS, r: r, u: up, f: f }; }
  function chaoEm(s, x) { return perfil(x, T.ab[idx(s)]); }

  /* ---------------- o que há na pista ---------------- */
  function monta(n) {
    T = traca(PISTAS[n]); T.n = n; const d = T.PI.dif; obs = []; let k = 0;
    for (let s = 95; s < T.L - 110; s += lerp(60, 42, d / 4)) {
      k++; const u = hz(k, n + 3), w = hz(k, n + 17), ab = T.ab[idx(s)], x = (w - 0.5) * 7, f = w * TAU, r = hz(k, 71 + n);
      if (u < 0.2) obs.push({ q: 'alvo', s: s, x: x * 0.6, f: f, v: 0.8 + d * 0.22 + r * 0.5 });
      else if (u < 0.45) { const livre = Math.floor(w * 5), l2 = d < 2 ? (livre + 2) % 5 : -1; for (let i = 0; i < 5; i++) if (i !== livre && i !== l2) obs.push({ q: 'caixa', s: s, x: (i - 2) * 2.1, linha: k, livre: (livre - 2) * 2.1 }); }
      else if (u < 0.63) obs.push({ q: 'portao', s: s, x: 0, f: f, v: 0.7 + d * 0.28, ab: 0 });
      else if (u < 0.78 && !ab) obs.push({ q: 'martelo', s: s, x: 0, f: f, v: 1.5 + d * 0.22 });
      else if (u < 0.9) { obs.push({ q: 'pad', s: s, x: clamp(x * 0.8, -2.4, 2.4) }); for (let i = 1; i < 5; i++) obs.push({ q: 'estrela', s: s + i * 5, x: clamp(x * 0.8, -2.4, 2.4) }); }
      else obs.push({ q: 'arma', s: s, x: clamp(x, -2.6, 2.6), a: 1 + Math.floor(r * 2.99) });
    }
    if (M) { const E = M.E; if (M.pista) M.pista.forEach(function (m) { E.deita(m.m); }); M.pista = malhaPista(E); }
    prepara();
  }
  function bola(s, x) { return { s: s, x: x, vx: 0, h: 0, vh: 0, v: 0, roda: rnd(0, 6), tonto: 0, tinta: 0 }; }
  function prepara() {
    const d = T.PI.dif, B = [0, 1, 2, 3, 4, 5, 6, 7].filter(function (i) { return i !== D.bola; }); p = Object.assign(bola(8, 0), { tir: 8, tirT: 0, turbo: 0.3, uso: 0, safe: 0, pad: 0, arma: 0, esp: 0, cai: null, est: 0, certo: 0, perto: 0, recuo: 0, cam: null, fv: 0 });
    riv = B.map(function (b, i) { return Object.assign(bola(14 + Math.floor(i / 2) * 5, i % 2 ? 2 : -2), { b: b, bom: T.PI.vr * (1.03 - i * 0.028), tx: 0, tt: 0, tiro: rnd(4, 8), avisa: 0, f: rnd(0, 9) }); });
    for (const q of obs) { q.foi = 0; if (q.q === 'portao') q.ab = 0; } tiros = []; fumo = []; tempo = 0; lugar = 8; chega = 0; conta = 3.6;
  }
  S.enter = function () { D = Object.assign({ bola: 0, pista: 0, est: 0, tacas: {}, rec: {} }, K.le(GUARDA, {})); K.reset(); fase = 'menu'; ft = 0; vista = 0; vivo = 0; monta(D.pista); K.diz('Bolas Disparadoras! Escolhe a tua bola e a pista!', true); };
  S.exit = function () { K.guarda(GUARDA, D); if (G.audio.cala) G.audio.cala(); };
  function vai(f) { fase = f; ft = 0; }

  /* ---------------- jogar ---------------- */
  function nuvem(g, n, c, v, r) { if (fumo.length > 220) fumo.splice(0, n); for (let i = 0; i < n; i++) fumo.push({ x: g.x, y: g.y, z: g.z, vx: rnd(-1, 1) * v, vy: rnd(-0.3, 1) * v, vz: rnd(-1, 1) * v, r: r * rnd(0.5, 1.2), t: 0, d: rnd(0.35, 0.8), c: cor(c) }); }
  function dispara(o, eu) {
    const a = eu ? p.esp > 0 ? p.arma : 0 : 0, l = eu ? a === 1 ? [-1.5, 0, 1.5] : [p.lado = -(p.lado || 1)].map(function (e) { return e * 0.55; }) : [0], c = eu ? BOLAS[D.bola].cor : BOLAS[o.b].cor;
    for (const e of l) tiros.push({ s: o.s + 1.4, x: o.x + e * (a === 1 ? 0.5 : 1), vx: a === 1 ? e * 5 : 0, h: 1.1 + o.h, v: o.v + (a === 3 ? 58 : 74), t: 0, eu: eu, c: a === 2 ? '#7dd3fc' : a === 3 ? '#ff5a5f' : c, a: a, b: o.b }); if (eu) { p.recuo = 1; if (a) { if (--p.esp <= 0) p.arma = 0; } }
    if (eu || Math.abs(o.s - p.s) < 60) K.sfx(a === 3 ? 'canhao' : 'pew');
  }
  // mira: a coisa mais perto da frente da bola
  function mira() {
    let m = null, mb = 1e9; const t = K.agora; const ve = function (o, x, s, h, f) { const d = s - p.s; if (d < 4 || d > 78) return; const e = Math.abs(x - p.x); if (e > f + d * 0.03) return; const b = d + e * 14; if (b < mb) { mb = b; m = { o: o, x: x, s: s, h: h }; } };
    for (const q of obs) { if (q.foi) continue; if (q.q === 'alvo' || q.q === 'portao') { if (q.q === 'portao' && q.ab > 0.5) continue; ve(q, xDe(q, t), q.s, q.q === 'alvo' ? 1.5 : 1.7, 1.9); } else if (q.q === 'caixa') ve(q, q.x, q.s, 1, 1); } for (const r of riv) if (!r.tonto && !r.fim) ve(r, r.x, r.s, 0.9 + r.h, 1.8); return m;
  }
  function xDe(q, t) { return q.q === 'alvo' ? q.x + Math.sin(t * q.v + q.f) * 2.2 : q.q === 'portao' ? Math.sin(t * q.v + q.f) * 3.3 : q.q === 'martelo' ? Math.sin(t * q.v + q.f) * 5 : q.x; }
  function acerta(q, eu) {
    q.foi = 0.001; const g = sitio(q.s, xDe(q, K.agora), 1.5); nuvem(g, 14, q.q === 'caixa' ? '#d9a066' : '#ffd21f', 9, 0.7);
    if (!eu) return; p.certo++;
    if (q.q === 'alvo') { p.turbo = Math.min(1, p.turbo + 0.28); p.est += 3; K.sfx('ping'); G.addStars(1); } else if (q.q === 'portao') { p.turbo = Math.min(1, p.turbo + 0.12); K.sfx('beep'); K.sfx('door'); } else if (q.q === 'caixa') { p.est++; K.sfx('smash'); p.turbo = Math.min(1, p.turbo + 0.025); } else { K.sfx('clong'); p.turbo = Math.min(1, p.turbo + 0.2); }
  }
  function suja(o, tt, eu) { if (o === p) { if (p.safe > 0 || p.cai) return false; p.tonto = tt; p.safe = tt + 1.6; p.v *= 0.62; K.sfx('splash'); G.shake = Math.max(G.shake || 0, 9); } else { o.tonto = tt; o.v *= 0.55; if (eu) { p.turbo = Math.min(1, p.turbo + 0.12); p.est += 2; K.sfx('boing'); p.certo++; } } return true; }
  function passoTiros(dt) {
    for (const z of tiros) {
      const s0 = z.s; z.t += dt; z.s += z.v * dt; z.x += z.vx * dt; if (z.t > 1.25) z.fim = true; const larga = z.a === 3 ? 2.4 : 0;
      if (z.eu) { const m = z.m && !z.m.o.foi ? z.m : z.m = mira(); if (m) { const x = m.o.b != null ? m.o.x : xDe(m.o, K.agora); z.x += clamp(x - z.x, -dt * (z.a === 2 ? 30 : 9), dt * (z.a === 2 ? 30 : 9)); } }
      if (Math.abs(z.x) > HW + 1) z.fim = true;
      for (const q of obs) { if (z.fim) break; if (q.foi || q.s < s0 - 0.6 || q.s > z.s + 0.4 || q.q === 'pad' || q.q === 'estrela' || q.q === 'arma') continue; const d = Math.abs(z.x - xDe(q, K.agora)), bate = q.q === 'alvo' ? d < 1.35 + larga : q.q === 'portao' ? q.ab < 0.5 : q.q === 'caixa' ? d < 1.15 + larga : d < 1.6 + larga; if (!bate) continue; z.fim = true; if (q.q === 'portao' && d > 1.3 + larga) { nuvem(sitio(q.s - 0.5, z.x, 1.5), 5, z.c, 5, 0.5); if (z.eu) K.sfx('clong'); } else if (z.eu) { acerta(q, true); if (larga) for (const w of obs) if (!w.foi && w.q === 'caixa' && Math.abs(w.s - q.s) < 5) acerta(w, true); } }
      if (z.fim) continue; const alvo = function (o) { return z.b !== o.b && o.s > s0 - 0.9 && o.s < z.s + 0.9 && Math.abs(o.x - z.x) < 1.35 + larga && Math.abs(o.h + 0.9 - z.h) < 1.5; };
      if (z.eu) { for (const r of riv) if (!r.fim && alvo(r)) { z.fim = true; suja(r, z.a === 2 ? 2.6 : z.a === 3 ? 2 : 1.35, true); nuvem(sitio(r.s, r.x, 1 + r.h), 16, z.c, 8, 0.8); break; } } else if (fase === 'corre' && alvo(p)) { z.fim = true; if (suja(p, 0.9)) { p.tinta = 1; p.corT = z.c; nuvem(sitio(p.s, p.x, 1), 12, z.c, 7, 0.7); K.diz(K.esc(['Tinta!', 'Splash! Salta para fugir!', 'Acertaram-te!'])); } }
    }
    tiros = tiros.filter(function (z) { return !z.fim; });
  }
  function rola(o, dt) {      // o que é igual para todas as bolas
    const i = idx(o.s), h0 = chaoEm(o.s, o.x); o.vh -= 26 * dt; o.h += o.vh * dt; if (o.h <= h0) { o.h = h0; o.vh = Math.max(0, o.vh); o.ar = false; } else if (o.h > h0 + 0.25) o.ar = true;
    if (!o.ar) o.h = Math.max(o.h, h0); o.s += o.v * dt; o.x += o.vx * dt; o.roda += o.v * dt / R0; o.tonto = Math.max(0, o.tonto - dt); return i;
  }
  function anda(dt, livre) {
    const i = idx(p.s), e = livre ? { x: clamp(-p.x * 0.4, -1, 1) } : K.eixo('volante'), ab = T.ab[i]; p.safe = Math.max(0, p.safe - dt); p.uso = Math.max(0, p.uso - dt); p.pad = Math.max(0, p.pad - dt); p.tirT -= dt; p.recuo = Math.max(0, p.recuo - dt * 7); p.tinta = Math.max(0, p.tinta - dt * 0.45);
    p.tir = Math.min(8, p.tir + dt * 1.7);
    if (p.cai) { const c = p.cai; c.t += dt; c.vy -= 24 * dt; c.y += c.vy * dt; p.x += c.vx * dt; p.roda += dt * 8; p.s += p.v * 0.4 * dt; if (c.t > 1.35) { p.cai = null; p.x = 0; p.vx = 0; p.h = 4; p.vh = 0; p.v = 17; p.safe = 2.5; K.sfx('pop'); } return; }
    const alvo = (34 + T.PI.dif * 1.5 + (T.S[i] - 0.11) * 55 + (p.uso > 0 ? 17 : 0) + (p.pad > 0 ? 12 : 0)) * (p.tonto > 0 ? 0.62 : 1); p.v += clamp(alvo - p.v, -dt * 15, dt * (p.uso > 0 || p.pad > 0 ? 34 : 11));
    const a = Math.abs(p.x), pend = p.ar ? 0 : (a > 2.6 ? Math.sign(p.x) * (a - 2.6) * (ab ? 1.2 : 11) : 0), fora = T.K[i] * p.v * p.v * (p.ar ? 0.12 : 0.5);
    p.vx += (e.x * (p.ar ? 18 : 46) - fora - pend) * dt; p.vx *= Math.exp(-dt * (p.ar ? 0.8 : 2.6)); p.st = e.x;
    if (!livre) {
      if (K.tocou('salta') && !p.ar) { p.vh = 10.5; p.h += 0.3; p.ar = true; K.sfx('hop'); }
      if (K.tocou('turbo') && p.turbo > 0.3 && p.uso <= 0) { p.uso = 0.4 + p.turbo * 1.7; p.turbo = 0; K.sfx('vroom'); K.sfx('whoosh'); }
      if (K.segura('fogo') && p.tirT <= 0) { if (p.tir >= 1) { p.tir -= 1; p.tirT = 0.17; dispara(p, true); } else if (K.tocou('fogo')) K.sfx('clic'); }
    }
    rola(p, dt);
    if (Math.abs(p.x) > HW) { if (T.ab[idx(p.s)] && !p.ar || Math.abs(p.x) > HW + 1.4) { p.cai = { t: 0, y: 0, vy: 2, vx: p.vx * 0.8 + Math.sign(p.x) * 4 }; p.quedas = (p.quedas || 0) + 1; K.sfx('whee'); K.diz('Caiu! Já voltas à pista!'); } else { p.x = Math.sign(p.x) * HW; p.vx *= -0.35; if (Math.abs(p.vx) > 2) K.sfx('clong'); } }
    if (p.uso > 0) nuvem(sitio(p.s - 2.4, p.x + rnd(-0.6, 0.6), 0.5 + p.h), 1, '#ffb020', 1.5, 0.32);
    // bater nas coisas
    for (const q of obs) {
      const d = q.s - p.s; if (q.foi || Math.abs(d) > 2.4 && q.q !== 'portao') continue; const x = xDe(q, K.agora), dx = Math.abs(x - p.x), alto = p.h - chaoEm(p.s, p.x);
      if (q.q === 'estrela') { if (Math.abs(d) < 1.6 && dx < 1.5 && alto < 2) { q.foi = 1; p.est++; K.sfx('coin'); p.turbo = Math.min(1, p.turbo + 0.02); } }
      else if (q.q === 'pad') { if (Math.abs(d) < 2 && dx < 1.7 && alto < 0.5 && p.pad <= 0) { p.pad = 0.9; K.sfx('whoosh'); } }
      else if (q.q === 'arma') { if (Math.abs(d) < 1.7 && dx < 1.7 && alto < 2.4) { q.foi = 1; p.arma = q.a; p.esp = q.a === 3 ? 4 : 9; p.tir = 8; K.sfx('suit'); K.banner(['', '🔫🔫🔫 TINTA TRIPLA!', '🫧 BOLHAS QUE PERSEGUEM!', '🧨 CANHÃO GIGANTE!'][q.a]); } }
      else if (p.safe > 0) continue;
      else if (q.q === 'caixa') { if (Math.abs(d) < 1.6 && dx < 1.6 && alto < 1.6) { acerta(q, false); K.sfx('smash'); if (p.uso <= 0) { p.v *= 0.66; p.safe = 0.35; G.shake = Math.max(G.shake || 0, 7); } } }
      else if (q.q === 'portao') { if (d < 1.3 && d > -1.5 && q.ab < 0.5) { q.foi = 0.001; p.v *= 0.34; p.safe = 0.8; p.tonto = 0.5; K.sfx('clong'); G.shake = 12; nuvem(sitio(q.s, p.x, 1.5), 14, '#ffffff', 8, 0.8); K.diz('Bum! Acerta no alvo do portão!'); } }
      else if (q.q === 'martelo') { if (Math.abs(d) < 1.8 && dx < 1.9 && alto < 2.3) { p.vx = Math.cos(K.agora * q.v + q.f) > 0 ? 17 : -17; p.v *= 0.6; p.vh = 5; p.ar = true; p.safe = 1.3; p.tonto = 0.5; K.sfx('clong'); G.shake = 12; } }
    }
    for (const r of riv) if (!r.fim && p.safe <= 0 && Math.abs(r.s - p.s) < 1.8 && Math.abs(r.x - p.x) < 1.8 && Math.abs(r.h - p.h) < 1.6) { const l = Math.sign(p.x - r.x) || 1; p.vx += l * 7; r.vx -= l * 7; if (r.s > p.s) { const v = p.v; p.v = Math.min(p.v, r.v * 0.94); r.v = Math.max(r.v, v * 0.96); r.s += 0.4; } p.safe = 0.3; K.sfx('clic'); }
  }
  function rivais(dt) {
    for (const r of riv) {
      const i = idx(r.s), at = p.s - r.s; r.tt -= dt; r.f += dt; if (r.tt <= 0) { r.tt = rnd(0.9, 2.2); r.tx = rnd(-2.4, 2.4); } let x = r.tx;
      for (const q of obs) if (q.q === 'caixa' && !q.foi && q.s > r.s && q.s - r.s < 32) { x = q.livre; break; }
      const el = at > 70 ? 3.4 : at < -95 ? -4 : at < -45 ? -1.4 : 0; let alvo = (r.bom + el + (T.S[i] - 0.11) * 45 + Math.sin(r.f * 0.7) * 1.6) * (r.tonto > 0 ? 0.42 : 1); if (r.s > T.L - 22) alvo = 0;
      r.v += clamp(alvo - r.v, -dt * 20, dt * 10); r.vx = lerp(r.vx, clamp((x - r.x) * 2.2, -7, 7) - T.K[i] * r.v * 6 + (r.tonto > 0 ? Math.sin(r.f * 22) * 4 : 0), Math.min(1, dt * 5)); rola(r, dt); r.x = clamp(r.x, -4.8, 4.8);
      for (const o of riv) if (o !== r && Math.abs(o.s - r.s) < 2 && Math.abs(o.x - r.x) < 1.9) { r.x += Math.sign(r.x - o.x || 1) * dt * 5; if (o.s > r.s) r.v = Math.min(r.v, o.v); }
      if (r.s >= T.L - FIM && !r.fim) { r.fim = true; if (fase === 'corre') r.lug = 1 + riv.filter(function (o) { return o.fim && o !== r; }).length; }
      // disparam a quem vai à frente, com aviso
      if (fase !== 'corre' || r.tonto > 0 || r.fim) { r.avisa = 0; continue; }
      if (r.avisa > 0) { r.avisa -= dt; if (r.avisa <= 0) { r.tiro = rnd(4.5, 8) - T.PI.dif * 0.7; if (at > 3 && at < 60) { r.x = lerp(r.x, p.x, 0.4); tiros.push({ s: r.s + 1.4, x: r.x, vx: clamp((p.x - r.x) / Math.max(0.3, at / 55), -9, 9), h: 1.1 + r.h, v: r.v + 52, t: 0, eu: false, c: BOLAS[r.b].cor, a: 0, b: r.b }); K.sfx('pew'); } } }
      else if (at > 6 && at < 42 && (r.tiro -= dt) <= 0 && !riv.some(function (o) { return o.avisa > 0; })) { r.avisa = 0.75; K.sfx('beep'); }
    }
  }
  S.update = function (dt) {
    K.comeca(dt); ft += dt; vivo += dt; if (K.tocou('vista')) { vista = (vista + 1) % 3; K.sfx('clic'); }
    for (const q of obs) { if (q.foi && q.foi < 4) q.foi += dt; if (q.q === 'portao') { const a = q.foi || riv.some(function (r) { return Math.abs(r.s - q.s) < 9; }); q.ab = clamp(q.ab + (a ? dt * 6 : -dt * 3), 0, 1); } }
    for (const f of fumo) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vy -= 9 * dt; } fumo = fumo.filter(function (f) { return f.t < f.d; });
    if (fase === 'menu') {
      for (let i = 0; i < 8; i++) if (K.tocou('b' + i)) { D.bola = i; prepara(); K.sfx('pop'); K.diz(BOLAS[i].nome.toLowerCase(), true); }
      for (let i = 0; i < PISTAS.length; i++) if (K.tocou('p' + i) && i !== D.pista) { D.pista = i; monta(i); K.sfx('pop'); K.diz(PISTAS[i].nome.toLowerCase(), true); }
      p.roda += dt * 2.2; if (K.tocou('corre') || K.tecla('enter')) { K.guarda(GUARDA, D); prepara(); vai('grelha'); K.diz('Dispara aos alvos para ganhar turbo!', true); }
    } else if (fase === 'grelha') { const a = Math.ceil(conta); conta -= dt; if (Math.ceil(conta) !== a) K.sfx(conta <= 0 ? 'horn' : 'beep'); if (conta <= 0) { vai('corre'); K.diz('Rola!', true); } }
    else {
      if (fase === 'corre') { tempo += dt; if (K.tocou('sair')) { vai('menu'); prepara(); K.acaba(); return; } }
      anda(dt, fase === 'fim'); rivais(dt); passoTiros(dt); if (fase === 'corre') lugar = 1 + riv.filter(function (r) { return r.s > p.s; }).length;
      if (fase === 'corre' && p.s >= T.L - FIM) {
        chega = lugar; vai('fim'); D.est += p.est; const n = D.pista; if (chega === 1) { D.tacas[n] = 1; K.chuva(90); K.sfx('tada'); } else K.sfx('sparkle'); if (!D.rec[n] || tempo < D.rec[n]) { p.rec = true; D.rec[n] = tempo; } G.addStars(chega <= 3 ? 5 - chega : 1); K.guarda(GUARDA, D);
        K.diz(chega === 1 ? 'Ganhaste! És o campeão das bolas!' : chega + 'º lugar! ' + (chega < 4 ? 'Foi quase!' : 'Acerta em mais alvos, para teres turbo!'), true);
      }
      if (fase === 'fim') { p.v = Math.max(0, p.v - dt * 42); p.s = Math.min(p.s, T.L - 6); if (ft > 1.4) { if (K.tocou('outra') || K.tecla('enter')) { prepara(); vai('grelha'); } else if (K.tocou('casa')) { vai('menu'); prepara(); } } }
    }
    K.acaba();
  };

  /* ---------------- as malhas ---------------- */
  function malhaPista(E) {
    const l = [], N = T.N, P = function (i, x, h) { const o = T.P[i], r = T.R[i], u = T.U[i]; return [o[0] + r[0] * x + u[0] * h, o[1] + r[1] * x + u[1] * h, o[2] + r[2] * x + u[2] * h]; }, A = cor(T.PI.pista[0]), B = cor(T.PI.pista[1]), noite = TEMA[T.PI.tema].noite > 0, xs = [-HW, -5, -4.3, -3.4, -2.6, -1.3, 0, 1.3, 2.6, 3.4, 4.3, 5, HW], CH = 420, junta = function (b, o) { l.push(Object.assign({ m: E.malha(b) }, o)); };
    for (let i0 = 0; i0 < N - 1; i0 += CH) {
      const i1 = Math.min(N - 1, i0 + CH), b = E.obra(), Q = [], cx = [[], []];
      for (let i = i0; i <= i1; i++) { const faz = function (c) { const ab = T.ab[i], lin = [P(i, -HW - 0.45, perfil(HW, ab) - 0.7).concat([A, 0.7]), P(i, -HW - 0.45, perfil(HW, ab) + 0.12).concat([A, 0.7])]; xs.forEach(function (x, j) { lin.push(P(i, x, perfil(x, ab)).concat([ab && (j < 2 || j > 10) ? cor(i % 8 < 4 ? '#ffd21f' : '#16181f') : c, 0.75])); }); lin.push(P(i, HW + 0.45, perfil(HW, ab) + 0.12).concat([A, 0.7]), P(i, HW + 0.45, perfil(HW, ab) - 0.7).concat([A, 0.7])); for (const x of [4, 0, -4]) lin.push(P(i, x, x ? -0.65 : -1).concat([A, 0.4])); lin.push(P(i, -HW - 0.45, perfil(HW, ab) - 0.7).concat([A, 0.4])); Q.push(lin); }, ab = T.ab[i], w12 = Math.floor(i / 12) % 2; if (i > i0 && i % 12 === 0) faz(w12 ? B : A); faz(w12 ? A : B); [-1, 1].forEach(function (e, w) { cx[w].push([P(i, e * (HW + 0.1), perfil(HW, ab) + 0.2).concat([cor(noite ? w ? '#ff2bd6' : '#22e6ff' : '#ffffff'), 0.7]), P(i, e * (HW + 0.45), perfil(HW, ab) + 0.2).concat([cor(noite ? w ? '#ff2bd6' : '#22e6ff' : '#ffffff'), 0.7])]); }); }
      b.grelha(Q, 0, 0.7); for (const q of cx) b.grelha(q, noite ? 7 : 0, 0.7); junta(b, { sombra: true });
    }
    const v = E.obra(), espaco = T.PI.tema === 'espaco';
    if (!espaco) for (let i = 8; i < N; i += 15) { const q = T.P[i]; let livre = true; for (let j = 0; j < N && livre; j += 3) { const w = T.P[j]; if (Math.abs(j - i) > 12 && w[1] < q[1] && Math.hypot(w[0] - q[0], w[2] - q[2]) < HW + 2.6) livre = false; } if (livre) { v.tubo([[q[0], -1, q[2]], [q[0], q[1] - 0.9, q[2]]], 0.6, T.PI.pista[1] === '#ffffff' ? '#f4f6fa' : T.PI.pista[1], 0.5, 0, 9); v.tubo([[q[0], 0, q[2]], [q[0], 0.7, q[2]], [q[0], 2, q[2]]], [2.6, 2.3, 0.6], T.PI.pista[0], 0.5, 0, 12); } }
    // arco da partida e da chegada, e setas do turbo
    for (const s of [16, T.L - FIM + 2]) { const g = sitio(s, 0, 0), pt = function (x, y) { return [g.x + g.r[0] * x, g.y + y, g.z + g.r[2] * x]; }; for (const e of [-1, 1]) v.tubo([pt(e * 7, -1.5), pt(e * 7, 8)], 0.35, '#ffffff', 0.6, 0, 10); for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) { const a = -7 + i, y = 6.4 + j; v.placa([pt(a, y), pt(a + 1, y), pt(a + 1, y + 1), pt(a, y + 1)], (i + j) % 2 ? '#111318' : '#ffffff', 0.4, 0); } }
    for (const q of obs) if (q.q === 'pad') for (let k = 0; k < 3; k++) for (const e of [-1, 1]) { const a = q.s - 2 + k * 1.5, Q = [], pt = function (ds, dx) { const x = q.x + dx, g = sitio(a + ds, x, 0.07 + chaoEm(a, x)); return [g.x, g.y, g.z, cor('#ffe14a'), 0.8]; }; for (let i = 0; i <= 3; i++) Q.push([pt(1 - i * 0.4, e * i * 0.5), pt(1.8 - i * 0.4, e * i * 0.5)]); v.grelha(Q, TEMA[T.PI.tema].noite ? 7 : 0, 0.3); }
    junta(v, { sombra: true }); mundo(E, junta); return l;
  }
  function longe(x, z, d) { for (let j = 0; j < T.N; j += 4) if (Math.hypot(T.P[j][0] - x, T.P[j][2] - z) < d) return false; return true; }
  function mundo(E, junta) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of T.P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); } const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, tm = T.PI.tema, t = TEMA[tm], b = E.obra(), W = (x1 - x0) / 2 + 170, H = (z1 - z0) / 2 + 170, n = T.n;
    if (tm !== 'espaco') { const g = E.obra(), Q = [], L = 1700, m = 56; for (let i = 0; i <= m; i++) { const l = []; for (let j = 0; j <= m; j++) { const a = i / m * 2 - 1, e = j / m * 2 - 1, x = mx + Math.sign(a) * Math.pow(Math.abs(a), 1.7) * L, z = mz + Math.sign(e) * Math.pow(Math.abs(e), 1.7) * L; l.push([x, 0, z, cor(hz(i, j) > 0.5 ? t.a : t.b), 0.1, x, z]); } Q.push(l); } g.grelha(Q, 2, 0.1); junta(g, {}); }
    let f = 0; const max = { parque: 90, neve: 90, vulcao: 60, noite: 46, espaco: 34 }[tm];
    for (let i = 0; i < 700 && f < max; i++) {
      const x = mx + (hz(i, n + 1) - 0.5) * 2 * W, z = mz + (hz(i, n + 2) - 0.5) * 2 * H, r = hz(i, n + 5); if (!longe(x, z, tm === 'noite' ? 34 : 20)) continue; f++;
      if (tm === 'parque') { const h = 10 + r * 12; if (f % 6 === 0) { const c = ['#ef4444', '#facc15', '#3b82f6', '#ec4899'][f % 4]; b.caixa(x, 9, z, 18, 18, 18, c, 0.6, 0, null); b.bola(x, 25, z, 7, 7, 7, '#ffffff', 0.6, 0, null, 14, 10); } else { b.tubo([[x, 0, z], [x, h * 0.6, z]], [1.4, 0.9], '#7a4f2c', 0.1, 0, 7); b.bola(x, h, z, 6.5, 6, 6.5, r > 0.5 ? '#3f8a35' : '#57a23f', 0.1, 0, null, 10, 8); b.bola(x + 3, h + 4, z + 1, 4.5, 4, 4.5, '#4f9a3f', 0.1, 0, null, 9, 7); } }
      else if (tm === 'neve') { const h = 14 + r * 16; if (f % 9 === 0) { b.bola(x, 5, z, 6, 6, 6, '#ffffff', 0.3, 0, null, 14, 10); b.bola(x, 13, z, 4.2, 4.2, 4.2, '#ffffff', 0.3, 0, null, 12, 9); b.bola(x, 19, z, 3, 3, 3, '#ffffff', 0.3, 0, null, 12, 9); b.tubo([[x, 19, z + 2.6], [x, 18.8, z + 6]], [0.7, 0.05], '#ff8c1a', 0.3, 0, 7); } else for (let k = 0; k < 3; k++) { const y = 3 + k * h * 0.26, q = 7.5 - k * 2; b.tubo([[x, y, z], [x, y + h * 0.42, z]], [q, 0.05], k === 2 ? '#ffffff' : '#2f6b4f', 0.1, 0, 9); b.tubo([[x, y + h * 0.14, z], [x, y + h * 0.43, z]], [q * 0.7, 0.05], '#eef5fb', 0.1, 0, 9); } }
      else if (tm === 'vulcao') { const h = 12 + r * 42; if (f % 3 === 0) { b.tubo([[x, -1, z], [x, 0.4, z]], [9 + r * 10, 9 + r * 10], '#ff5a12', 0.9, 7, 14); b.placa([[x - 7, 0.45, z + 7], [x + 7, 0.45, z + 7], [x + 7, 0.45, z - 7], [x - 7, 0.45, z - 7]], '#ffa51f', 0.9, 7); } else { b.tubo([[x, 0, z], [x, h * 0.5, z], [x, h, z]], [h * 0.7, h * 0.36, h * 0.13], '#4b3430', 0.05, 0, 11); b.tubo([[x, h - 0.2, z], [x, h + 0.3, z]], [h * 0.12, 0.1], '#ff6a1a', 0.9, 7, 11); } }
      else if (tm === 'noite') { const h = 26 + r * 90, w = 16 + hz(i, 9) * 14; b.caixa(x, h / 2, z, w, h, w, ['#2b3050', '#232842', '#383058'][f % 3], 0.5, 8); const c = ['#ff2bd6', '#22e6ff', '#ffe14a', '#4dff9a'][f % 4]; b.caixa(x, h + 0.6, z, w + 0.8, 1.2, w + 0.8, c, 0.8, 7); for (const e of [-1, 1]) b.caixa(x + e * w * 0.51, h * 0.6, z, 0.5, h * 0.6, 1.4, c, 0.8, 7); }
      else { const y = 10 + hz(i, 8) * 240, q = 6 + r * 20; b.bola(x, y, z, q, q, q, ['#d97757', '#6fb7e8', '#e8c46a', '#9b7be0', '#7ed9a5'][f % 5], 0.2, 0, null, 18, 13); if (f % 3 === 0) { const Q = []; for (let k = 0; k <= 30; k++) { const a = k / 30 * TAU; Q.push([[x + Math.cos(a) * q * 1.4, y + Math.sin(a) * q * 0.4, z + Math.sin(a) * q * 1.4, cor('#e8dcc0'), 0.3], [x + Math.cos(a) * q * 2, y + Math.sin(a) * q * 0.57, z + Math.sin(a) * q * 2, cor('#a89878'), 0.3]]); } b.grelha(Q, 0, 0.3); } }
    }
    if (tm === 'espaco') for (let i = 0; i < 420; i++) { const a = hz(i, 41) * TAU, e = Math.asin(hz(i, 42) * 2 - 1), r = 1500, q = 1.6 + hz(i, 43) * 2.6; b.bola(mx + Math.cos(a) * Math.cos(e) * r, 120 + Math.sin(e) * r, mz + Math.sin(a) * Math.cos(e) * r, q, q, q, '#ffe58a', 1, 7, null, 5, 4); }
    junta(b, { sombra: tm !== 'espaco' });
  }
  function arranca3D() {
    const E = G.cria3D(G.carro3D.figuras(), G.carrinhos3D.letras()); if (!E) { tem3D = false; return; } const m = { E: E, bolas: [] }; let b;
    BOLAS.forEach(function (q, k) { b = E.obra(); const Q = [], nu = 36, nv = 22; for (let i = 0; i <= nu; i++) { const l = []; for (let j = 0; j <= nv; j++) { const f = j / nv * Math.PI, a = i / nu * TAU, u = (i % nu) / nu; l.push([Math.cos(f) * R0, Math.sin(f) * Math.cos(a) * R0, Math.sin(f) * Math.sin(a) * R0, cor(q.f(u, j / nv)), 0.86]); } Q.push(l); } b.grelha(Q, 0, 0.86); if (k === 4) { const R = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; R.push([[Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0, cor('#ffe9a8'), 0.7], [Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0, cor('#f0abfc'), 0.7]]); } } m.bolas.push(E.malha(b)); });
    const mk = function (f) { const o = E.obra(); f(o); return E.malha(o); }, disco = function (o, z, r, c, mt) { const Q = [[], []]; for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU; Q[0].push([0, 0, z, cor(c), 0.6]); Q[1].push([Math.sin(a) * r, Math.cos(a) * r, z, cor(c), 0.6]); } o.grelha(Q, mt || 0, 0.6); };
    m.pistola = mk(function (o) { o.tubo([[0, 0, 0.5], [0, 0, -0.35]], 0.17, '#e8ebf2', 0.8, 0, 12); o.tubo([[0, 0, -0.35], [0, 0, -1.05]], [0.12, 0.1], '#ffffff', 1, 5, 12); o.tubo([[0, 0, -1.02], [0, 0, -1.16]], 0.14, '#ffd21f', 0.9, 7, 12); o.caixa(0, 0.2, 0, 0.09, 0.09, 0.7, '#23262f', 0.4, 0); o.caixa(0, -0.24, 0.3, 0.13, 0.36, 0.17, '#23262f', 0.4, 0); });
    m.alvo = mk(function (o) { [[1.3, '#ffffff'], [1.05, '#e01b24'], [0.78, '#ffffff'], [0.52, '#e01b24'], [0.26, '#ffe14a']].forEach(function (q, i) { disco(o, 0.03 * i + 0.1, q[0], q[1], i === 4 ? 7 : 0); }); o.tubo([[0, 0, 0.1], [0, 0, -0.2]], 1.32, '#b91c1c', 0.6, 0, 22); });
    m.asa = mk(function (o) { for (const e of [-1, 1]) o.grelha([[[e * 1.2, 0.3, 0, cor('#ffffff'), 0.4], [e * 1.2, -0.2, 0, cor('#ffffff'), 0.4]], [[e * 2.1, 0.8, 0, cor('#dbeafe'), 0.4], [e * 2, 0, 0, cor('#dbeafe'), 0.4]], [[e * 2.8, 0.6, 0, cor('#93c5fd'), 0.4], [e * 2.4, 0.2, 0, cor('#93c5fd'), 0.4]]], 0, 0.4); });
    m.caixa = mk(function (o) { o.caixa(0, 1, 0, 1.9, 1.9, 1.9, '#d99a52', 0.25, 0); for (const y of [0.18, 1.82]) for (const e of [-1, 1]) { o.caixa(0, y, e * 0.95, 2.06, 0.3, 0.14, '#8a5a2b', 0.25, 0); o.caixa(e * 0.95, y, 0, 0.14, 0.3, 2.06, '#8a5a2b', 0.25, 0); } for (const a of [-1, 1]) for (const e of [-1, 1]) o.caixa(a * 0.93, 1, e * 0.96, 0.26, 1.9, 0.14, '#8a5a2b', 0.25, 0); });
    m.porta = [-1, 1].map(function (l) { return mk(function (o) { for (let i = 0; i < 5; i++) o.caixa(l * (0.58 + i * 1.16), 1.95, 0, 1.12, 3.9, 0.3, i % 2 ? '#ffd21f' : '#23262f', 0.5, 0); o.caixa(l * 2.9, 0.4, 0.2, 5.8, 0.3, 0.2, '#e01b24', 0.5, 0); o.caixa(l * 2.9, 3.6, 0.2, 5.8, 0.3, 0.2, '#e01b24', 0.5, 0); }); });
    m.arco = mk(function (o) { for (const e of [-1, 1]) { o.tubo([[e * 6.4, -1, 0], [e * 6.4, 5, 0]], 0.42, '#f4f6fa', 0.6, 0, 12); o.bola(e * 6.4, 5.3, 0, 0.6, 0.6, 0.6, '#ff3b30', 0.8, 7, null, 12, 9); } o.caixa(0, 4.6, 0, 12.8, 0.5, 0.5, '#f4f6fa', 0.6, 0); });
    m.pend = mk(function (o) { o.tubo([[0, 0, 0], [0, -7.2, 0]], 0.13, '#cbd5e1', 0.8, 0, 8); o.bola(0, -8, 0, 1.35, 1.35, 1.35, '#e01b24', 0.7, 0, null, 20, 14); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; o.tubo([[Math.cos(a) * 1.2, -8 + Math.sin(a) * 1.2, 0], [Math.cos(a) * 1.75, -8 + Math.sin(a) * 1.75, 0]], [0.34, 0.12], '#ffffff', 0.6, 0, 8); } });
    m.trave = mk(function (o) { for (const e of [-1, 1]) o.tubo([[e * 6.6, -1, 0], [e * 6.6, 9.4, 0]], 0.32, '#94a3b8', 0.6, 0, 10); o.tubo([[-6.6, 9.4, 0], [6.6, 9.4, 0]], 0.32, '#94a3b8', 0.6, 0, 10); });
    m.estrela = mk(function (o) { const Q = [[], [], []]; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU, r = (i % 2 ? 0.45 : 1) * 0.7; Q[0].push([0, 0, 0.2, cor('#ffd21f'), 0.8]); Q[1].push([Math.sin(a) * r, Math.cos(a) * r, 0, cor('#ffb300'), 0.8]); Q[2].push([0, 0, -0.2, cor('#ffd21f'), 0.8]); } o.grelha(Q, 0, 0.8); });
    m.prenda = mk(function (o) { o.caixa(0, 0, 0, 1.3, 1.3, 1.3, '#7c3aed', 0.7, 0); o.caixa(0, 0, 0, 1.36, 1.36, 0.34, '#ffe14a', 0.7, 7); o.caixa(0, 0, 0, 0.34, 1.36, 1.36, '#ffe14a', 0.7, 7); });
    m.tiro = mk(function (o) { o.bola(0, 0, 0, 0.3, 0.3, 0.75, '#ffffff', 1, 7, null, 10, 8); }); m.tiroG = mk(function (o) { o.bola(0, 0, 0, 0.8, 0.8, 0.9, '#ffffff', 1, 7, null, 14, 10); });
    m.bolha = mk(function (o) { o.bola(0, 0, 0, 1.35, 1.35, 1.35, '#bfe9ff', 0.98, 6, null, 22, 16); }); m.pista = null; M = m; M.pista = malhaPista(E);
  }

  /* ---------------- pintar ---------------- */
  function escala(m, k) { const o = new Float32Array(m); for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) o[i] *= k; return o; }
  function eu() { const g = sitio(p.s, p.x, p.h + R0); if (p.cai) g.y += p.cai.y; return g; }
  function camara(t, deit, dt) {
    const g = eu(); if (fase === 'menu') { const a = 0.55 + Math.sin(t * 0.4) * 0.35, d = deit ? 5.4 : 7.2, f = g.f, r = g.r, o = [0, 1, 2].map(function (e) { return [g.x, g.y, g.z][e] - f[e] * Math.cos(a) * d + r[e] * Math.sin(a) * d + (e === 1 ? 1.7 : 0); }), l = deit ? 2.0 : 0, q = V3.uni(V3.cruz(V3.uni([g.x - o[0], 0, g.z - o[2]]), [0, 1, 0])), al = [g.x - q[0] * l, g.y + (deit ? 0 : -1.3), g.z - q[2] * l]; return { o: o, dir: V3.uni([al[0] - o[0], al[1] - o[1], al[2] - o[2]]), fov: deit ? 0.9 : 1.15, perto: 0.1, cima: [0, 1, 0], c: g }; }
    const cd = p.cai || fase === 'fim'; let d = [8.6, 5.4, -0.2][vista], al = [3.5, 2.1, 0.55][vista]; if (!deit) { d *= 1.25; al *= 1.3; } if (cd) { d = 9.5; al = 5; }
    const c = sitio(p.s - d, p.x * 0.72, p.h * 0.5 + al), a = sitio(p.s + 13, p.x * 0.55, p.h * 0.4 + 0.9), k = p.cam && !cd ? 1 : 1; const o = [c.x, c.y * k, c.z], u = c.u, tr = (G.shake || 0) * 0.012; if (vista === 2 && !cd) { const q = sitio(p.s + 0.4, p.x, p.h + 1.75); o[0] = q.x; o[1] = q.y; o[2] = q.z; }
    if (p.cai) a.y += p.cai.y * 0.6; const v = clamp(p.v / 55, 0, 1.2), lat = clamp(-T.K[idx(p.s)] * p.v * p.v * 0.004, -0.14, 0.14); p.fv = lerp(p.fv || 0, (p.uso > 0 ? 0.24 : p.pad > 0 ? 0.16 : 0) + v * 0.1, 0.08);
    return { o: [o[0] + rnd(-tr, tr), o[1] + rnd(-tr, tr), o[2]], dir: V3.uni([a.x - o[0], a.y - o[1], a.z - o[2]]), fov: (deit ? 0.98 : 1.28) + p.fv, perto: 0.15, cima: [u[0] * 0.75 + g.r[0] * lat, u[1] * 0.75 + 0.25, u[2] * 0.75 + g.r[2] * lat], c: g };
  }
  function cenario(cam, t) {
    const ops = [], vid = [], pts = [], o = cam.o, O = V3.anda(-o[0], -o[1], -o[2]), base = function (q) { return V3.base(q.r, q.u, [-q.f[0], -q.f[1], -q.f[2]], [q.x - o[0], q.y - o[1], q.z - o[2]]); }, dist = function (q) { return Math.hypot(q.x - o[0], q.y - o[1], q.z - o[2]); };
    for (const q of M.pista) ops.push({ m: q.m, M: O, sombra: q.sombra });
    const umaBola = function (q, g, b, arma) { const m = base(g), d = dist(g); if (d > 420) return; const tz = q.tonto > 0 ? Math.sin(t * 20) * 0.5 : 0; ops.push({ m: M.bolas[b], M: V3.vezes(m, V3.vezes(V3.rodaZ(clamp(-q.vx * 0.05, -0.5, 0.5) + tz), V3.rodaX(-q.roda))), sombra: d < 130 }); if (arma) for (const e of [-1, 1]) ops.push({ m: M.pistola, M: V3.vezes(m, V3.anda(e * 1.22, 0.42 + Math.sin(t * 3 + e) * 0.04, 0.1 + (q === p && q.lado === e ? q.recuo * 0.35 : 0))), tinta: cor(BOLAS[b].cor), sombra: d < 60 }); if (q.tonto > 0.1 && q !== p) vid.push({ m: M.bolha, M: m, alfa: 0.45 }); };
    if (!(vista === 2 && fase === 'corre' && !p.cai) ) { if (!(p.safe > 0 && p.safe < 1.6 && fase === 'corre' && Math.floor(t * 12) % 2)) umaBola(p, cam.c, D.bola, true); } else for (const e of [-1, 1]) ops.push({ m: M.pistola, M: V3.vezes(base(sitio(p.s, p.x, p.h + 1.2)), V3.anda(e * 0.75, -0.05, -1.1 + (p.lado === e ? p.recuo * 0.3 : 0))), tinta: cor(BOLAS[D.bola].cor) });
    if (fase !== 'menu') for (const r of riv) { const g = sitio(r.s, r.x, r.h + R0); if (dist(g) > 1.8) umaBola(r, g, r.b, true); }
    for (const q of obs) {
      if (q.q === 'pad') continue; const f = q.foi || 0; if (f > 1.6 || f && (q.q === 'estrela' || q.q === 'arma')) continue; const x = xDe(q, K.agora || 0), g = sitio(q.s, q.q === 'portao' || q.q === 'martelo' ? 0 : x, 0), d = dist(g); if (d > (q.q === 'estrela' ? 130 : 330)) continue; const m = base(g), s = d < 110, h = chaoEm(q.s, x);
      if (q.q === 'estrela') ops.push({ m: M.estrela, M: V3.vezes(V3.vezes(m, V3.anda(0, h + 1.1, 0)), V3.rodaY(t * 2.6 + q.s)), sombra: s });
      else if (q.q === 'arma') ops.push({ m: M.prenda, M: V3.vezes(V3.vezes(m, V3.anda(0, h + 1.3 + Math.sin(t * 3) * 0.15, 0)), V3.rodaY(t * 1.8)), sombra: s });
      else if (q.q === 'caixa') ops.push({ m: M.caixa, M: f ? V3.vezes(V3.vezes(m, V3.anda(Math.sign(q.x || 1) * f * 6, h + 12 * f - 16 * f * f, -f * 22)), V3.vezes(V3.rodaX(f * 7), V3.rodaZ(f * 5))) : V3.vezes(m, V3.anda(0, h, 0)), sombra: s });
      else if (q.q === 'alvo') { const N = V3.vezes(m, V3.vezes(V3.anda(0, h + 1.5 + Math.sin(t * 2 + q.f) * 0.15 + f * 12, -f * 14), V3.rodaX(f * 14))); ops.push({ m: M.alvo, M: N, sombra: s }, { m: M.asa, M: V3.vezes(N, V3.rodaX(Math.sin(t * 14) * 0.5)) }); }
      else if (q.q === 'portao') { const a = q.ab * q.ab * (3 - 2 * q.ab) * 5.4; ops.push({ m: M.arco, M: m, sombra: s }); if (q.ab < 0.97) { ops.push({ m: M.porta[0], M: V3.vezes(m, V3.anda(-a, 0, 0)), sombra: s }, { m: M.porta[1], M: V3.vezes(m, V3.anda(a, 0, 0)), sombra: s }); if (q.ab < 0.3) ops.push({ m: M.alvo, M: V3.vezes(m, V3.anda(x, 1.85, 0.35)) }); } }
      else { ops.push({ m: M.trave, M: m, sombra: s }); ops.push({ m: M.pend, M: V3.vezes(V3.vezes(m, V3.anda(0, 9.4 + f * 8, 0)), V3.rodaZ(Math.asin(clamp(x / 8, -1, 1)) * (1 + f * 2))), sombra: s }); }
    }
    for (const z of tiros) { const g = sitio(z.s, z.x, z.h); ops.push({ m: z.a === 3 || z.a === 2 ? M.tiroG : M.tiro, M: z.a === 2 ? escala(base(g), 0.7) : base(g), tinta: cor(z.c).map(function (q) { return q * 1.6 + 0.08; }) }); }
    for (const f of fumo) { const k = 1 - f.t / f.d; pts.push(f.x - o[0], f.y - o[1], f.z - o[2], f.r * 2, f.c[0], f.c[1], f.c[2], k); } return { ops: ops, vid: vid, pts: pts };
  }
  function ambiente() { const q = TEMA[T.PI.tema]; return { sol: V3.uni(q.sol), solC: q.solC, zen: cor(q.zen), hor: cor(q.hor), chao: cor(q.chao), noite: q.noite, nevoa: T.PI.tema === 'espaco' ? 0 : 0.0007, nuvens: q.nuv, molha: 0, vol: 0.03, montes: q.mon, neve: q.neve || 0, monteC: cor(q.monC), disco: 0.9994, neva: q.neva || 0 }; }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H, R = G.real; if (M && M.E.perdido()) M = null; if (!M && tem3D) arranca3D();
    if (!M) { c.fillStyle = '#223'; c.fillRect(0, 0, W, H); K.letra(c, 'Este aparelho não consegue fazer 3D 😢', W / 2, H / 2, 24, '#fff', W - 40); K.pinta(c); return; }
    const ag = performance.now(), dif = ag - ult; ult = ag; if (dif > 4 && dif < 200) { medT += dif; medN++; if (medN >= 40) { const m = medT / medN; medT = medN = 0; if (m > 24) { if (++lentoT > 1 || m > 38) { qual = Math.min(QUALI.length - 1, qual + (m > 38 ? 2 : 1)); esc = QUALI[qual][0]; sombras = !!QUALI[qual][2]; lentoT = 0; } } else lentoT = 0; } }
    const e = Math.min(1, 1500 / c.canvas.width) * esc, w = Math.max(64, Math.round(c.canvas.width * e)), h = Math.max(64, Math.round(c.canvas.height * e)), cam = camara(t, deit), A = ambiente(), q = cenario(cam, t), k = cam.c, nivel = QUALI[qual][1], em = function (d) { return [k.x + k.f[0] * d - cam.o[0], k.y + k.f[1] * d - cam.o[1], k.z + k.f[2] * d - cam.o[2]]; }; A.farP = em(0); A.farD = [0, -1, 0];
    const im = M.E.pinta(w, h, cam, A, q.ops, q.vid, q.pts, sombras ? [{ p: em(9), r: 20 }, { p: em(80), r: 125 }] : null, t, [w, h], nivel ? { nivel: nivel, plano: null } : null); if (im) c.drawImage(im, 0, 0, w, h, 0, 0, W, H); if (R && R.real && M.E.efeitos && nivel) R.painel = true;
    if (p.tinta > 0 && fase === 'corre') { c.save(); c.globalAlpha = Math.min(0.85, p.tinta); for (let i = 0; i < 7; i++) { const x = W * (0.12 + 0.76 * hz(i, 5)), y = H * (0.1 + 0.6 * hz(i, 6)) + (1 - p.tinta) * 50, r = Math.min(W, H) * (0.05 + 0.07 * hz(i, 7)); K.circ(c, x, y, r, p.corT); for (let j = 0; j < 5; j++) K.circ(c, x + Math.cos(j * 1.3 + i) * r * 1.2, y + Math.sin(j * 1.3 + i) * r * 1.2, r * 0.3, p.corT); c.fillStyle = p.corT; c.fillRect(x - r * 0.18, y, r * 0.36, r * (1 + (1 - p.tinta) * 3)); } c.restore(); }
    if (p.uso > 0 && fase === 'corre') { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * 1.7, l = Math.max(W, H) * 0.5; c.moveTo(W / 2 + Math.cos(a) * l * 0.85, H * 0.45 + Math.sin(a) * l * 0.85); c.lineTo(W / 2 + Math.cos(a) * l * 1.2, H * 0.45 + Math.sin(a) * l * 1.2); } c.stroke(); }
    if (fase === 'corre' && !p.cai) { const m = mira(); if (m) { const x = m.o.b != null ? m.o.x : xDe(m.o, K.agora), g = sitio(m.s, x, m.h + (m.o.b != null ? 0 : m.o.q === 'portao' ? 0 : chaoEm(m.s, x))), z = noEcra(cam, g); if (z) { const r = clamp(560 / z[2], 15, 46) * (1 + Math.sin(t * 10) * 0.08); c.strokeStyle = '#ffe14a'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * 1.5; c.moveTo(z[0] + Math.cos(a) * r, z[1] + Math.sin(a) * r); c.arc(z[0], z[1], r, a, a + 0.9); } c.stroke(); } } }
    K.pinta(c); if (fase === 'menu') menu(c, W, H, sa, deit); else painel(c, W, H, sa, t, deit);
  };
  function noEcra(cam, g) { const P = M.E.VP, x = g.x - cam.o[0], y = g.y - cam.o[1], z = g.z - cam.o[2], w = P[3] * x + P[7] * y + P[11] * z + P[15]; if (w < 0.5) return null; return [G.W * (0.5 + 0.5 * (P[0] * x + P[4] * y + P[8] * z + P[12]) / w), G.H * (0.5 - 0.5 * (P[1] * x + P[5] * y + P[9] * z + P[13]) / w), w]; }
  function menu(c, W, H, sa, deit) {
    const cx = deit ? sa.l + W * 0.29 : W / 2, lw = deit ? W * 0.52 : W - 20; K.letra(c, 'BOLAS DISPARADORAS', cx, sa.t + (deit ? 28 : 92), deit ? 26 : 31, '#ffd166', lw);
    const linha = function (l, id, y, r, on, marca) { const d = lw / l.length; l.forEach(function (q, i) { const x = cx + (i - (l.length - 1) / 2) * d; K.zona(id + i, x - d / 2, y - r - 6, d, r * 2 + 30); K.circ(c, x, y, r + (i === on ? 6 : 3), i === on ? '#ffd166' : 'rgba(255,255,255,.85)'); K.circ(c, x, y, r, q.cor); K.emoji(c, q.ic, x, y, r * 1.15); if (marca && marca[i]) K.emoji(c, '🏆', x + r * 0.85, y - r * 0.75, r * 0.65); K.letra(c, q.nome, x, y + r + 13, 12, '#fff', d - 4); }); };
    if (deit) { const r = Math.min(lw / 5 * 0.36, H * 0.095); linha(BOLAS.slice(0, 4), 'b', H * 0.27, r, D.bola < 4 ? D.bola : -1); c.save(); linha8(c, linha, H * 0.27 + r * 2 + 34, r); c.restore(); linha(PISTAS, 'p', H - sa.b - r - 34, r, D.pista, D.tacas); }
    else { const r = Math.min(lw / 5 * 0.36, 34); linha(BOLAS.slice(0, 4), 'b', H - sa.b - 390, r, D.bola < 4 ? D.bola : -1); linha8(c, linha, H - sa.b - 298, r); linha(PISTAS, 'p', H - sa.b - 196, r, D.pista, D.tacas); }
    const rb = deit ? clamp(H * 0.14, 46, 64) : 48, bx = deit ? W - sa.r - rb - 26 : W / 2, by = H - sa.b - rb - 26; K.botao(c, 'corre', bx, by, rb, '🏁', { cor: '#22c55e', brilha: true, nome: 'CORRER' }); const d = PISTAS[D.pista].dif, tx = deit ? W * 0.76 : W / 2, ty = sa.t + (deit ? 28 : 128); K.letra(c, DIF[d] + ' ' + '🌶️'.repeat(d + 1), tx, ty, 19, '#fff', W * 0.4); K.letra(c, (D.rec[D.pista] ? '⏱️ ' + D.rec[D.pista].toFixed(1) + ' s   ' : '') + '⭐ ' + D.est, tx, ty + 26, 17, '#ffd166', W * 0.4);
  }
  function linha8(c, linha, y, r) { const z = K.zona; K.zona = function (id, a, b, e, f) { z('b' + (+id.slice(1) + 4), a, b, e, f); }; linha(BOLAS.slice(4), 'b', y, r, D.bola - 4); K.zona = z; }
  function painel(c, W, H, sa, t, deit) {
    if (fase === 'fim') { const g = chega === 1; K.letra(c, g ? '🏆 GANHASTE!' : chega + '.º LUGAR', W / 2, sa.t + (deit ? 42 : 112), 44, g ? '#ffd166' : '#fff', W - 40); const w = Math.min(W - 40, 420), y = sa.t + (deit ? 74 : 150); K.caixa(c, W / 2 - w / 2, y, w, 50, 16, 'rgba(12,16,28,.7)'); K.letra(c, '⏱️ ' + tempo.toFixed(1) + ' s' + (p.rec ? ' (RECORDE!)' : '') + '  ·  🎯 ' + p.certo + '  ·  ⭐ ' + p.est, W / 2, y + 26, 19, '#fff', w - 20); if (ft > 1.4) { K.botao(c, 'outra', W / 2 + 66, H - sa.b - 74, 48, '🔁', { cor: '#22c55e', brilha: true, nome: 'OUTRA VEZ' }); K.botao(c, 'casa', W / 2 - 66, H - sa.b - 74, 48, '🎱', { cor: '#ffd166', nome: 'ESCOLHER' }); } return; }
    const w = deit ? Math.min(W * 0.34, 290) : W - 150, x = sa.l + 12, y = sa.t + 12, l = w - 92; K.caixa(c, x, y, w, 50, 14, 'rgba(12,16,28,.62)'); K.letra(c, lugar + '.º', x + 34, y + 26, 30, lugar === 1 ? '#ffd166' : '#fff', 60); K.letra(c, '⏱️ ' + tempo.toFixed(1), x + 72, y + 16, 16, '#fff', 100, 'left'); K.letra(c, '⭐ ' + p.est, x + w - 14, y + 16, 16, '#ffd166', 70, 'right'); K.caixa(c, x + 72, y + 32, l, 8, 4, 'rgba(255,255,255,.3)'); const pos = function (s) { return x + 72 + l * clamp(s / T.L, 0, 1); }; riv.forEach(function (r) { K.circ(c, pos(r.s), y + 36, 4, BOLAS[r.b].cor, '#fff', 1); }); K.circ(c, pos(p.s), y + 36, 7, BOLAS[D.bola].cor, '#ffd166', 3);
    const r = deit ? clamp(H * 0.155, 46, 74) : clamp(W * 0.14, 46, 78), by = H - sa.b - r - 20, rx = W - sa.r - r - 16; K.stick(c, 'volante', sa.l + r + 18, by, r, BOLAS[D.bola].cor);
    K.botao(c, 'fogo', rx, by, r, ['🔫', '🔫', '🫧', '🧨'][p.arma], { cor: '#ff5a5f', nome: 'DISPARAR', apagado: p.tir < 1 }); for (let i = 0; i < 8; i++) { const a = Math.PI * (1.0 + i / 7 * 0.72); K.circ(c, rx + Math.cos(a) * r * 1.22, by + Math.sin(a) * r * 1.22, 5, i < Math.floor(p.tir) ? '#ffe14a' : 'rgba(255,255,255,.3)', '#1b1e28', 1.5); }
    K.botao(c, 'turbo', rx - r * 2.15, by + r * 0.16, r * 0.76, '🚀', { cor: '#ff9f1c', nome: 'TURBO', brilha: p.turbo > 0.95, apagado: p.turbo < 0.3 }); c.lineWidth = 6; for (const q of [['rgba(255,255,255,.3)', 1], ['#ffe066', p.turbo]]) { c.strokeStyle = q[0]; c.beginPath(); c.arc(rx - r * 2.15, by + r * 0.16, r * 0.88, -Math.PI / 2, -Math.PI / 2 + TAU * q[1]); c.stroke(); }
    K.botao(c, 'salta', rx - r * 0.1, by - r * 2.0, r * 0.66, '⬆️', { cor: '#7dd3fc', nome: 'SALTAR' }); K.botao(c, 'vista', sa.l + 36, y + (deit ? 90 : 92), 22, '🎥'); if (fase === 'corre') K.botao(c, 'sair', sa.l + 36, y + (deit ? 142 : 146), 20, '↩️');
    if (p.arma) K.letra(c, ['', 'TRIPLA', 'BOLHAS', 'CANHÃO'][p.arma] + ' × ' + p.esp, rx, by - r * 1.4, 14, '#ffd166', r * 2.4);
    if (fase === 'grelha') K.letra(c, conta > 3 ? '🎯 = 🚀' : String(Math.max(1, Math.ceil(conta))), W / 2, H * 0.34, conta > 3 ? 44 : 110, '#ffd166');
    if (fase === 'corre') { const a = riv.find(function (r) { return r.avisa > 0; }); if (a) K.letra(c, '⚠️ VÃO DISPARAR! SALTA!', W / 2, H * (deit ? 0.2 : 0.27), 22, '#ff6b6b', W * 0.5); else if (T.ab[idx(p.s + 45)]) K.letra(c, '⚠️ SEM PAREDES', W / 2, H * (deit ? 0.2 : 0.27), 20, '#ffd166', W * 0.5); }
  }
  S.api = function () { return { T: T, p: p, D: D, riv: riv, obs: obs, M: M, fase: fase, lugar: lugar, chega: chega, tempo: tempo, PISTAS: PISTAS, xDe: xDe, idx: idx, mira: mira, vai: vai, monta: monta, prepara: prepara, traca: traca, qual: qual, vista: function (v) { vista = v; }, qualidade: function (n) { qual = n; esc = QUALI[n][0]; sombras = !!QUALI[n][2]; medT = medN = lentoT = 0; } }; };
  G.scenes.bolas = S;
})();
