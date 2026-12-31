/* Cena — FÓRMULA 1 NA MONTANHA-RUSSA (pedido do Isaac, 2026-12-01):
   "Uma corrida de Fórmula 1. Temos de ter uma pista difícil, que passamos de lado,
    tipo uma montanha-russa, mas corrida de Fórmula 1."

   Vê-se de LADO. A pista é uma montanha-russa no céu, com pilares até ao chão:
   elevador de corrente, grandes descidas, LOOPS (o carro anda de pernas para o ar),
   lombas, um SALTO por cima de um buraco (com rede elástica por baixo), uma PAREDE
   onde o carro anda deitado de lado ("passamos de lado") e um SACA-ROLHAS em que o
   carro dá uma volta inteira sobre si próprio.

   O carro anda ao longo da pista (s = distância). A física é a de uma montanha-russa:
   a gravidade puxa nas subidas e empurra nas descidas, e é preciso gerir a velocidade:
     - devagar de mais num loop, na parede ou no saca-rolhas → o carro escorrega para
       trás até ao alto da descida e tenta outra vez (nunca há acidente);
     - depressa de mais numa lomba → voa, aterra bem (boing!) mas perde tempo;
     - curto de mais no salto → cai na rede elástica e volta ao alto da descida.
   Pedais: acelerador azul (btnGas) e travão 🛑 (btnBrake); 🚀 turbo (btnFire, à
   esquerda) que se carrega sozinho e com cada loop. Teclado: → ou ↑ acelera, ← ou ↓
   trava, espaço é o turbo.

   3 voltas contra 5 carros com cores (desenhos nossos, sem equipas a sério). Luzes de
   partida (5 vermelhas que se apagam). Passa-se pelos outros sem bater (encostam-se e deixam passar). No fim
   há SEMPRE pódio com confetes; ganhar dá mais estrelas. Nunca há derrota. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const S = {};
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const DS = 5;                       // espaço entre amostras da pista

  const DIF = {
    GRAV: 1400,          // gravidade (px/s²)
    ENG: 780,            // força do motor parado
    VTOP: 1000,          // velocidade máxima em plano
    AR: 0.9,             // travão do ar acima da velocidade máxima
    ROLA: 40,            // atrito
    TRAVAO: 1500,
    TURBO_K: 1.32, TURBO_ENG: 1.6, TURBO_T: 2.6, TURBO_CARGA: 11,
    VOO_COS: 0.72,       // só se voa nas lombas quase planas
    VPAREDE: 620,        // velocidade mínima para andar de lado / ao contrário
    VOLTAS: 3,
    LINHA: 640,          // a linha de partida/chegada (s)
    CORRENTE: 330,       // o elevador puxa a esta velocidade
    PODIO_ESPERA: 4.5,
    ESPERA_ULTIMO: 25,   // se os outros já chegaram todos, ao fim disto vai-se para o pódio
    ESTRELAS: [12, 8, 6, 4, 4, 4]
  };

  const CARROS = [
    { nome: 'Isaac', cor: '#e63946', cor2: '#ffffff', num: 5, cap: '#ffd60a', skill: 1 },
    { nome: 'Azul', cor: '#1d4ed8', cor2: '#ffd166', num: 12, cap: '#ffffff', skill: 1.045, recarga: 1.0 },
    { nome: 'Verde', cor: '#2a9d8f', cor2: '#e9f5db', num: 8, cap: '#f77f00', skill: 1.04, recarga: 1.1 },
    { nome: 'Amarelo', cor: '#ffbe0b', cor2: '#1b1b1b', num: 3, cap: '#3a86ff', skill: 1.025, recarga: 1.2 },
    { nome: 'Roxo', cor: '#8338ec', cor2: '#ffffff', num: 22, cap: '#ff006e', skill: 1.01, recarga: 1.3 },
    { nome: 'Laranja', cor: '#fb5607', cor2: '#023047', num: 9, cap: '#8ecae6', skill: 0.99, recarga: 1.4 }
  ];
  const GRELHA = [1, 2, 3, 0, 4, 5];   // ordem na grelha: o Isaac parte em 4.º

  /* =====================================================================
     A PISTA (construída uma vez, com curvas suaves)
     ===================================================================== */
  const F_GAP = 1, F_CORR = 2;
  let PX, PY, PA, PK, PR, PF, NP, L, XFIM, GROUND, MINY, MAXY, MARCOS, LIM, NEED, NEED0, NUVENS;

  function constroi() {
    const xs = [], ys = [], as = [], ks = [], rs = [], fs = [];
    let x = 0, y = 0, a = 0, s = 0;
    const marcos = [];
    function passo(k, roll, flag) {
      xs.push(x); ys.push(y); as.push(a); ks.push(k); rs.push(roll || 0); fs.push(flag || 0);
      const am = a + k * DS / 2;
      x += Math.cos(am) * DS; y += Math.sin(am) * DS; a += k * DS; s += DS;
    }
    function reta(len, r0, r1, flag) {
      const n = Math.max(1, Math.round(len / DS));
      for (let i = 0; i < n; i++) passo(0, r0 == null ? 0 : (r0 + (r1 - r0) * i / n) * DEG, flag);
    }
    function arco(graus, R, flag) {
      const ang = graus * DEG;
      const n = Math.max(1, Math.round(Math.abs(ang) * R / DS));
      const k = ang / (n * DS);
      for (let i = 0; i < n; i++) passo(k, 0, flag);
    }
    // muda a altura dh (dh > 0 desce) e acaba outra vez em plano
    // (R = raio da 1.ª curva, R2 = raio da 2.ª; numa descida a 1.ª é a "beira" onde se voa)
    function muda(dh, graus, R, flag, R2) {
      if (Math.abs(dh) < 1) return;
      R2 = R2 || R;
      const th = graus * DEG, sg = dh > 0 ? 1 : -1;
      let k = 1, arcs = (R + R2) * (1 - Math.cos(th));
      if (arcs > Math.abs(dh)) { k = Math.abs(dh) / arcs; arcs = Math.abs(dh); }
      const Ls = (Math.abs(dh) - arcs) / Math.sin(th);
      arco(sg * graus, R * k, flag); if (Ls > 1) reta(Ls, 0, 0, flag); arco(-sg * graus, R2 * k, flag);
    }
    function marca(tipo, extra) { const m = Object.assign({ tipo: tipo, s0: s }, extra || {}); marcos.push(m); return m; }
    function fecha(m) { m.s1 = s; return m; }

    reta(900);                                         // grelha e linha de partida
    // 1. o elevador de corrente leva-nos para o céu
    muda(-560, 24, 420, F_CORR);
    reta(260);
    // 2. a grande descida e o 1.º loop
    let topo = s;
    muda(640, 50, 700, 0, 360);
    reta(140);
    marca('loop', { retry: topo, R: 200 }); arco(-360, 200); fecha(MARCOS_ULT(marcos));
    reta(380);
    // 3. duas lombas: depressa de mais, voa-se!
    for (let k = 0; k < 2; k++) {
      const m = marca('lomba');
      muda(-120, 18, 440); muda(120, 18, 440);
      fecha(m);
      reta(160);
    }
    // 4. descida e SALTO por cima do buraco
    muda(-220, 20, 500, F_CORR);
    reta(150);
    topo = s;
    muda(300, 32, 700, 0, 400);
    reta(260);
    const salto = marca('salto', { retry: topo });
    arco(-20, 320);
    reta(100);
    salto.g0 = s;
    arco(40, 540, F_GAP);
    salto.g1 = s;
    reta(360);
    arco(-20, 420);
    fecha(salto);
    reta(320);
    // 5. a PAREDE: o carro anda deitado de lado
    const par = marca('parede', { retry: null, retryV: DIF.VPAREDE + 260 });
    par.retry = s - 420;
    reta(240, 0, 90); reta(820, 90, 90); reta(240, 90, 0);
    fecha(par);
    reta(260);
    // 6. sobe outra vez (corrente), desce e SACA-ROLHAS
    muda(-420, 24, 460, F_CORR);
    reta(200);
    topo = s;
    muda(520, 48, 700, 0, 340);
    reta(160);
    const saca = marca('saca', { retry: topo });
    reta(1150, 0, 360);
    fecha(saca);
    reta(200);
    // 7. lá para cima e LOOP DUPLO
    muda(-(y - MINY_ATUAL(ys)) - 120, 24, 460, F_CORR);
    reta(220);
    topo = s;
    muda(720, 55, 700, 0, 330);
    reta(150);
    marca('loop', { retry: topo, R: 210 }); arco(-360, 210); fecha(MARCOS_ULT(marcos));
    reta(420);
    marca('loop', { retry: topo, R: 190, segundo: true }); arco(-360, 190); fecha(MARCOS_ULT(marcos));
    reta(300);
    // 8. de volta à altura da partida: reta da meta (com turbo!) e túnel
    if (y > 0) muda(-y, 22, 500, y > 160 ? F_CORR : 0);
    else muda(-y, 26, 520);
    reta(1500);
    // fecha certinho em y = 0
    xs.push(x); ys.push(0); as.push(0); ks.push(0); rs.push(0); fs.push(0);

    PX = Float64Array.from(xs); PY = Float64Array.from(ys); PA = Float64Array.from(as);
    PK = Float64Array.from(ks); PR = Float64Array.from(rs); PF = Uint8Array.from(fs);
    NP = xs.length - 1; L = NP * DS; XFIM = x;
    MINY = Infinity; MAXY = -Infinity;
    for (let i = 0; i <= NP; i++) { MINY = Math.min(MINY, PY[i]); MAXY = Math.max(MAXY, PY[i]); }
    GROUND = MAXY + 420;
    MARCOS = marcos;
    for (const m of MARCOS) {
      if (m.tipo === 'salto') {
        let my = -Infinity;
        for (let i = Math.floor(m.g0 / DS); i <= Math.ceil(m.g1 / DS); i++) my = Math.max(my, PY[i]);
        m.redeY = my + 230;
        m.x0 = PX[Math.floor(m.g0 / DS)]; m.x1 = PX[Math.min(NP, Math.ceil(m.g1 / DS))];
      }
    }
    calculaPerfis();
    NUVENS = [];
    for (let i = 0; i < 40; i++) NUVENS.push({ x: Math.random() * XFIM, y: MINY - 500 + Math.random() * (MAXY - MINY + 600), s: 50 + Math.random() * 70 });
  }
  function MARCOS_ULT(l) { return l[l.length - 1]; }
  function MINY_ATUAL(ys) { let m = Infinity; for (const v of ys) m = Math.min(m, v); return m; }

  // velocidade máxima sem voar (LIM) e mínima para não escorregar (NEED), pista fora
  function calculaPerfis() {
    const g = DIF.GRAV;
    LIM = new Float64Array(NP + 1); NEED = new Float64Array(NP + 1);
    const vmin = new Float64Array(NP + 1);
    for (let i = 0; i <= NP; i++) {
      const ca = Math.cos(PA[i]);
      let vm = 1e9;
      if (PK[i] > 1e-6 && ca > DIF.VOO_COS) vm = Math.sqrt(g * ca / PK[i]) * 0.95;
      LIM[i] = vm;
      let vn = 0;
      if (PK[i] < -1e-6 && ca < 0) vn = Math.sqrt(-g * ca / -PK[i]) * 1.06;
      const cr = Math.cos(PR[i]), sr = Math.abs(Math.sin(PR[i]));
      if (sr > 0.05 || cr < 0) vn = Math.max(vn, DIF.VPAREDE * (cr < 0 ? 1 : sr) * 1.04);
      vmin[i] = vn;
    }
    for (const m of MARCOS) if (m.tipo === 'salto') vmin[Math.floor(m.g0 / DS)] = 960;
    for (let i = NP - 1; i >= 0; i--) LIM[i] = Math.min(LIM[i], Math.sqrt(LIM[i + 1] * LIM[i + 1] + 2 * 950 * DS));
    // NEED: a acelerar um bocadinho; NEED0: sem acelerador nenhum (para o empurrão do ajudante)
    NEED0 = new Float64Array(NP + 1);
    NEED[NP] = 0;
    for (let i = NP - 1; i >= 0; i--) {
      if ((PF[i] & F_CORR) || (PF[i] & F_GAP)) { NEED[i] = vmin[i]; NEED0[i] = vmin[i]; continue; }
      const v2 = NEED[i + 1] * NEED[i + 1] - 2 * (DIF.GRAV * Math.sin(PA[i]) + 220) * DS;
      NEED[i] = Math.max(vmin[i], Math.sqrt(Math.max(0, v2)));
      const vn = NEED0[i + 1];
      const w2 = vn * vn - 2 * (DIF.GRAV * Math.sin(PA[i]) - DIF.ROLA - Math.max(0, vn - DIF.VTOP) * DIF.AR) * DS;
      NEED0[i] = Math.max(vmin[i], Math.sqrt(Math.max(0, w2)));
    }
  }

  function modL(s) { return ((s % L) + L) % L; }
  function lerpAng(a, b, f) { let d = b - a; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * f; }
  const AM = {};
  function amostra(s, o) {
    o = o || AM;
    s = modL(s);
    const f0 = s / DS;
    let i = Math.floor(f0); if (i >= NP) i = NP - 1;
    const f = f0 - i, j = i + 1;
    o.i = i;
    o.x = PX[i] + (PX[j] - PX[i]) * f;
    o.y = PY[i] + (PY[j] - PY[i]) * f;
    o.a = lerpAng(PA[i], PA[j], f);
    o.k = PK[i];
    o.roll = PR[i] + (PR[j] - PR[i]) * f;
    o.flag = PF[i];
    return o;
  }
  function idx(s) { return Math.min(NP, Math.max(0, Math.floor(modL(s) / DS))); }
  function marcoEm(s) {
    s = modL(s);
    for (const m of MARCOS) if (s >= m.s0 - 40 && s <= m.s1 + 40 && m.retry != null) return m;
    return null;
  }

  /* =====================================================================
     ESTADO
     ===================================================================== */
  let car, rivais, todos, fase, faseT, tempo, parts, confetes, textos, piloto, btnTxt, falaT;
  let camX = 0, camY = 0, camZ = 0.6, carga, turboT, stats, apagaT, luzesN, podio, feitos, hint, voltaAnunciada;

  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 3.5;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms); }
  function estrelas(n) { if (G.addStars) G.addStars(n); }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#ffffff' }); }
  const CLASSES = ['f1-turbo-vazio', 'f1-turbo', 'f1-podio'];
  function classe(nome, on) {
    if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, !!on);
  }
  function limpaClasses() {
    if (typeof document !== 'undefined' && document.body) for (const c of CLASSES) document.body.classList.remove(c);
  }
  function botao(id, txt) {
    if (btnTxt[id] === txt) return;
    btnTxt[id] = txt;
    if (typeof document === 'undefined' || !document.getElementById) return;
    const b = document.getElementById(id);
    if (b) b.textContent = txt;
  }
  function held(n) { return G.input && G.input.isHeld && G.input.isHeld(n); }
  function just(n) { return G.input && G.input.justPressed && G.input.justPressed(n); }
  function dist(o) { return o.base * L + o.s; }
  function faisca(x, y, n, cor) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = 120 + Math.random() * 320;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.4 + Math.random() * 0.5, age: 0, cor: cor || (Math.random() < 0.5 ? '#ffd166' : '#ffffff'), r: 3 + Math.random() * 4 });
    }
  }

  function novaCorrida() {
    if (!PX) constroi();
    tempo = 0; faseT = 0; fase = 'luzes'; luzesN = 0; apagaT = 3.2 + Math.random() * 0.8;
    parts = []; confetes = []; textos = []; carga = 0.5; turboT = 0; podio = null; feitos = {}; hint = null; voltaAnunciada = 1;
    if (MARCOS) for (const m of MARCOS) m.falhas = 0;
    stats = { voos: 0, falhas: 0, quedasRede: 0, loops: 0, toques: 0, turbos: 0 };
    todos = CARROS.map(function (d, k) {
      return { id: k, d: d, s: 0, base: 0, v: 0, roda: 0, fimT: null, bumpCd: 0, noAr: false, esc: null, rot: 0, x: 0, y: 0, vx: 0, vy: 0, iVoo: 0, tVoo: 0, voo: 0 };
    });
    GRELHA.forEach(function (k, lugar) { todos[k].s = DIF.LINHA - 60 - lugar * 95; });
    car = todos[0];
    rivais = todos.slice(1);
    const p = amostra(car.s);
    camX = p.x + 300; camY = p.y - 150;
    banner('🔴🔴🔴🔴🔴', 2600);
    diz('Corrida de Fórmula 1 na montanha-russa! Espera pelas luzes!', true);
  }

  S.enter = function () {
    limpaClasses();
    btnTxt = {};
    falaT = 0;
    piloto = false;   // o main.js não chama o exit: o autopiloto nunca fica ligado de outra vez
    novaCorrida();
    botao('btnFire', '🚀');
  };
  S.exit = function () {
    limpaClasses();
    if (typeof document !== 'undefined' && document.getElementById) {
      const b = document.getElementById('btnFire'); if (b) b.textContent = '⚡';
    }
    btnTxt = {};
    piloto = false;
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  /* =====================================================================
     A FÍSICA DO NOSSO CARRO
     ===================================================================== */
  function comandos() {
    if (piloto) return autopiloto();
    return {
      gas: held('gas') || held('right') || held('up') || held('jump'),
      trava: held('brake') || held('left') || held('down'),
      turbo: just('fire')
    };
  }
  function autopiloto() {
    if (car.noAr || car.esc) return { gas: true, trava: false, turbo: false };
    const i = idx(car.s);
    const lim = LIM[i], need = NEED[i];
    let gas = car.v < lim * 0.97, trava = car.v > lim * 1.01;
    if (car.v < need * 1.04) { gas = true; trava = false; }
    let livre = true;
    for (let k = 0; k < 320 && livre; k += 8) if (LIM[Math.min(NP, i + k)] < 1400 || (PF[Math.min(NP, i + k)] & F_GAP)) livre = false;
    return { gas: gas, trava: trava, turbo: carga >= 1 && livre };
  }

  function comecaEscorregar() {
    const m = marcoEm(car.s);
    let v0 = m && m.retryV ? m.retryV : 0, alvo = m ? m.retry : car.s - 600, ajuda = false;
    if (m) {
      m.falhas = (m.falhas || 0) + 1;
      // à 3.ª tentativa o ajudante empurra: volta só um bocadinho e sai com a força
      // toda que é precisa (nunca se fica preso)
      if (m.falhas >= 3) {
        alvo = m.s0 - 120;
        v0 = Math.max(v0, NEED0[idx(alvo)] * 1.05 + 80);
        ajuda = true;
      }
    }
    car.esc = { alvo: alvo, v0: v0, base: car.base, ajuda: ajuda };
    car.v = Math.min(car.v, 0);
    turboT = 0;
    stats.falhas++;
    sfx('uuu');
    banner('⏩⏩ 🔄', 1800);
    diz('Uuups! Mais depressa! Carrega a fundo no acelerador!', true);
  }

  function descola(p, forcado) {
    car.noAr = true;
    car.x = p.x; car.y = p.y;
    car.vx = Math.cos(p.a) * car.v; car.vy = Math.sin(p.a) * car.v;
    car.rot = p.a; car.iVoo = p.i; car.tVoo = 0;
    if (!forcado) { stats.voos++; sfx('whee'); texto('🦅', p.x, p.y - 90, '#ffffff'); }
    else sfx('whoosh');
  }

  function aterra(i, u) {
    const ca = Math.cos(PA[i]), sa = Math.sin(PA[i]);
    const vt = car.vx * ca + car.vy * sa;
    car.noAr = false;
    car.s = i * DS + Math.max(-DS, Math.min(DS, u));
    // aterrar custa tempo: o carro abana e as rodas patinam um bocadinho
    const longo = car.tVoo > 0.3;
    car.v = Math.max(0, vt) * (longo ? 0.62 : 0.85);
    car.tonto = longo ? 0.6 : 0.2;
    sfx('boing');
    abana(0.25);
    faisca(car.x, car.y, 12);
    if (car.tVoo > 0.35) texto('💨', car.x, car.y - 80, '#ffffff');
  }

  function voa(dt) {
    const g = DIF.GRAV;
    car.tVoo += dt;
    car.vy += g * dt;
    car.x += car.vx * dt; car.y += car.vy * dt;
    car.rot = lerpAng(car.rot, Math.atan2(car.vy, car.vx) * 0.6, Math.min(1, dt * 3));
    // onde estamos na pista (para a classificação e a câmara) e onde se aterra
    const i0 = Math.max(0, car.iVoo - 10), i1 = Math.min(NP - 1, car.iVoo + 1400);
    let melhorH = 1e9, melhorI = -1;
    for (let i = i0; i <= i1; i++) {
      const ca = Math.cos(PA[i]);
      if (ca < 0.3) continue;
      const sa = Math.sin(PA[i]);
      const dx = car.x - PX[i], dy = car.y - PY[i];
      const u = dx * ca + dy * sa;
      if (u < -DS * 0.6 || u > DS * 0.6) continue;
      const h = dx * sa - dy * ca;
      if (Math.abs(h) < Math.abs(melhorH)) { melhorH = h; melhorI = i; }
      if (PF[i] & F_GAP) continue;
      const vn = car.vx * sa - car.vy * ca;
      if (h <= 3 && h > -90 && vn < 0) { aterra(i, u); return; }
    }
    if (melhorI >= 0) car.s = melhorI * DS;
    // caiu no buraco do salto: a rede elástica devolve-o ao alto da descida
    for (const m of MARCOS) {
      if (m.tipo === 'salto' && car.x > m.x0 - 60 && car.x < m.x1 + 60 && car.y > m.redeY) {
        car.noAr = false; car.s = m.retry; car.v = 0; turboT = 0;
        stats.quedasRede++;
        sfx('boing'); abana(0.3);
        faisca(car.x, car.y, 16, '#ffffff');
        banner('⏩⏩ 🦘', 1800);
        diz('Boing! A rede apanhou-te. Agora com mais força!', true);
        return;
      }
    }
    if (car.tVoo > 5 || car.y > GROUND) {        // nunca fica perdido no ar
      car.noAr = false; car.v = 300;
    }
  }

  function fisicaCarro(dt, cmd) {
    const g = DIF.GRAV;
    if (car.noAr) { voa(dt); return; }
    if (car.esc) {
      // escorrega para trás (com as rodas a patinar) até ao alto da descida
      car.v += (-800 - car.v) * Math.min(1, dt * 2.5);
      car.s += car.v * dt;
      if (car.s < 0 && car.base > 0) { car.s += L; car.base--; }
      if (car.s <= car.esc.alvo) {
        car.s = car.esc.alvo; car.v = car.esc.v0;
        banner(car.esc.ajuda ? '💪⏩🔄' : '⏩🔄', 1400);
        car.esc = null;
      }
      return;
    }
    const p = amostra(car.s);
    const turbo = turboT > 0;
    const vtop = DIF.VTOP * (turbo ? DIF.TURBO_K : 1), eng = DIF.ENG * (turbo ? DIF.TURBO_ENG : 1);
    let acc = g * Math.sin(p.a);
    car.tonto = Math.max(0, (car.tonto || 0) - dt);
    if ((cmd.gas || turbo) && car.tonto <= 0) acc += car.v < 0 ? eng * 1.4 : eng * Math.max(0, 1 - car.v / vtop);
    if (cmd.trava) {
      if (Math.abs(car.v) < 40 && Math.abs(Math.sin(p.a)) < 0.15) { car.v = 0; acc = 0; }
      else acc -= Math.sign(car.v) * DIF.TRAVAO;
    }
    acc -= Math.sign(car.v) * DIF.ROLA;
    if (car.v > vtop) acc -= (car.v - vtop) * DIF.AR;
    car.v += acc * dt;
    if (p.flag & F_CORR) car.v = Math.max(car.v, DIF.CORRENTE);   // o elevador puxa sempre
    const antes = car.s;
    car.s += car.v * dt;
    if (car.s >= L) { car.s -= L; car.base++; }
    if (car.s < 0) { if (car.base > 0) { car.s += L; car.base--; } else { car.s = 0; car.v = 0; } }
    const q = amostra(car.s);
    // de lado ou ao contrário (parede, saca-rolhas): é preciso ir depressa
    const cr = Math.cos(q.roll), sr = Math.abs(Math.sin(q.roll));
    const vRoll = DIF.VPAREDE * (cr < 0 ? 1 : sr);
    if ((sr > 0.5 || cr < 0) && car.v < vRoll) { comecaEscorregar(); return; }
    // o buraco do salto: sai a voar
    if (q.flag & F_GAP) {
      if (car.v > 0) { descola(amostra(antes, {}), true); return; }
      car.s = antes;
    }
    // a andar para trás dentro de um loop (não teve força para subir): conta como escorregar
    if (car.v < -40) {
      const m = marcoEm(car.s);
      if (m && (m.tipo === 'loop' || m.tipo === 'saca' || m.tipo === 'parede') && car.s > m.s0) { comecaEscorregar(); return; }
    }
    // força da pista: N = g·cos(a) − k·v²
    const N = g * Math.cos(q.a) - q.k * car.v * car.v;
    if (N < 0) {
      if (Math.cos(q.a) > DIF.VOO_COS && car.v > 0) { descola(q, false); return; }
      if (Math.cos(q.a) < -0.05) { comecaEscorregar(); return; }
    }
    // loops feitos
    for (let k = 0; k < MARCOS.length; k++) {
      const m = MARCOS[k];
      if (m.tipo === 'lomba') continue;
      if (antes < m.s1 && car.s >= m.s1 && car.v > 0) {
        const chave = car.base + ':' + k;
        if (feitos[chave]) continue;
        feitos[chave] = true;
        if (m.tipo === 'loop') { stats.loops++; sfx('whee'); texto('🔄⭐', q.x, q.y - 120, '#ffd166'); estrelas(1); }
        else texto(m.tipo === 'salto' ? '🦘⭐' : '🌀⭐', q.x, q.y - 120, '#ffd166');
        carga = Math.min(1, carga + 0.25);
      }
    }
  }

  /* ---------- os rivais: mesma pista, guiam bem e nunca falham ---------- */
  function fisicaRival(r, dt) {
    if (r.fimT != null && fase === 'podio') return;
    const g = DIF.GRAV;
    const i = idx(r.s);
    const p = amostra(r.s);
    let skill = r.d.skill;
    // elástico: não fogem demasiado nem ficam muito para trás
    const dif = dist(r) - dist(car);
    if (car.fimT == null) {
      if (dif > 1400) skill *= 0.93;
      else if (dif > 600) skill *= 0.975;
      else if (dif < -2500) skill *= 1.05;
    }
    // os rivais também têm turbo: carregam como o nosso e usam-no nas retas
    r.carga = Math.min(1, (r.carga || 0) + dt / (DIF.TURBO_CARGA * r.d.recarga));
    r.turboT = Math.max(0, (r.turboT || 0) - dt);
    if (r.carga >= 1 && LIM[i] > 1e8 && NEED[i] < 300) { r.carga = 0; r.turboT = DIF.TURBO_T; }
    const tb = r.turboT > 0;
    const vtop = DIF.VTOP * skill * (tb ? DIF.TURBO_K : 1);
    let acc = g * Math.sin(p.a) + DIF.ENG * skill * (tb ? DIF.TURBO_ENG : 1) * Math.max(0, 1 - r.v / vtop) - DIF.ROLA;
    if (r.v > vtop) acc -= (r.v - vtop) * DIF.AR;
    if (r.v > LIM[i] * 0.97) acc = Math.min(acc, -DIF.TRAVAO * 0.8);
    r.v += acc * dt;
    r.v = Math.max(r.v, NEED[i] * 1.03, (p.flag & F_CORR) ? DIF.CORRENTE : 140);
    if (r.v > LIM[i]) r.v = LIM[i];
    r.s += r.v * dt;
    if (r.s >= L) { r.s -= L; r.base++; }
    r.bumpCd = Math.max(0, r.bumpCd - dt);
  }

  function toques() {
    if (car.noAr || car.esc) return;
    const dc = dist(car);
    for (const r of rivais) {
      if (r.bumpCd > 0 || r.fimT != null) continue;
      const d = dist(r) - dc;
      // pedido do Isaac: "não posso bater nos carros; não os consigo passar". Já não há choque:
      // o nosso carro passa por fora (o rival encosta-se) sem perder velocidade, e ainda ganha um empurrãozinho
      if (d > -10 && d < 40) {
        r.bumpCd = 2.5;
        stats.toques++;
        car.v += 40;
        const p = amostra(car.s + 30);
        sfx('whoosh');
        texto('Passei! 💨', p.x, p.y - 80, '#ffffff');
      }
    }
  }

  function classificacao() {
    return todos.slice().sort(function (a, b) {
      if (a.fimT != null && b.fimT != null) return a.fimT - b.fimT;
      if (a.fimT != null) return -1;
      if (b.fimT != null) return 1;
      return dist(b) - dist(a);
    });
  }
  function lugar() { return classificacao().indexOf(car) + 1; }
  function voltaDe(o) { return Math.max(1, Math.min(DIF.VOLTAS, Math.floor((dist(o) - DIF.LINHA) / L) + 1)); }
  const META = function () { return DIF.LINHA + DIF.VOLTAS * L; };

  /* =====================================================================
     O CICLO
     ===================================================================== */
  S.update = function (dt) {
    if (!car) S.enter();
    dt = Math.min(dt || 0, 0.05);
    tempo += dt; faseT += dt; falaT = Math.max(0, falaT - dt);
    // partículas e textos
    for (const p of parts) { p.age += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    parts = parts.filter(function (p) { return p.age < p.life; });
    for (const tx of textos) { tx.age += dt; tx.y -= 50 * dt; }
    textos = textos.filter(function (tx) { return tx.age < tx.life; });

    if (fase === 'podio') { atualizaPodio(dt); return; }

    if (fase === 'luzes') {
      const n = Math.min(5, Math.floor(faseT / 0.6));
      if (n > luzesN) { luzesN = n; sfx('beep'); }
      const c = comandos();
      if (G.audio && G.audio.engineSet) G.audio.engineSet(c.gas ? 0.5 + Math.random() * 0.2 : 0.12);
      if (faseT >= apagaT) {
        fase = 'corre'; faseT = 0; luzesN = 0;
        sfx('vroom');
        banner('🟢 🏎️💨', 1400);
        diz('Vai!', true);
      }
      atualizaCamera(dt);
      return;
    }

    const sub = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / sub;
    let cmd = comandos();
    if (car.fimT != null) cmd = { gas: car.v < 420, trava: car.v > 520, turbo: false };
    if (cmd.turbo && carga >= 1 && car.fimT == null && !car.esc) {
      carga = 0; turboT = DIF.TURBO_T; stats.turbos++;
      sfx('whoosh'); abana(0.15);
      diz('Turbo!', true);
    }
    for (let k = 0; k < sub; k++) {
      fisicaCarro(h, cmd);
      for (const r of rivais) fisicaRival(r, h);
    }
    toques();
    turboT = Math.max(0, turboT - dt);
    if (car.fimT == null) carga = Math.min(1, carga + dt / DIF.TURBO_CARGA);
    car.roda += car.v * dt / 15;
    for (const r of rivais) r.roda += r.v * dt / 15;

    // chegadas
    const meta = META();
    for (const o of todos) {
      if (o.fimT == null && !o.noAr && dist(o) >= meta) {
        o.fimT = tempo;
        if (o === car) chegou();
      }
    }
    // anunciar a volta
    const vAtual = voltaDe(car);
    if (car.fimT == null && vAtual > voltaAnunciada) {
      voltaAnunciada = vAtual;
      sfx('ping');
      if (vAtual === DIF.VOLTAS) { banner('🏁 3/3', 1800); diz('Última volta!', true); }
      else banner('🏁 ' + vAtual + '/' + DIF.VOLTAS, 1500);
    }
    // ajuda: ⏩ (mais depressa) ou 🛑 (devagar, vem aí uma lomba)
    hint = null;
    if (!car.noAr && !car.esc && car.fimT == null) {
      const i = idx(car.s);
      let need = 0, lim = 1e9;
      for (let k = 0; k < 90; k += 3) { const j = Math.min(NP, i + k); need = Math.max(need, NEED[j]); lim = Math.min(lim, LIM[j]); }
      if (car.v < need * 0.98 && need > 300) hint = '⏩';
      else if (car.v > lim * 1.02) hint = '🛑';
    }
    // o motor
    if (G.audio && G.audio.engineSet) G.audio.engineSet(Math.min(1, Math.abs(car.v) / 1300 + (cmd.gas ? 0.08 : 0)));
    classe('f1-turbo-vazio', carga < 1 && turboT <= 0);
    classe('f1-turbo', turboT > 0);
    if (car.fimT != null && tempo - car.fimT > DIF.PODIO_ESPERA) mostraPodio();
    // se todos os outros já chegaram há muito, a corrida acaba na mesma (pódio, nunca derrota)
    else if (car.fimT == null && rivais.every(function (r) { return r.fimT != null; })) {
      const ult = Math.max.apply(null, rivais.map(function (r) { return r.fimT; }));
      if (tempo - ult > DIF.ESPERA_ULTIMO) { car.fimT = tempo; chegou(); mostraPodio(); }
    }
    atualizaCamera(dt);
  };

  function chegou() {
    const lg = lugar();
    sfx('tada');
    banner(lg === 1 ? '🏆 1º' : '🏁 ' + lg + 'º', 2500);
    if (lg === 1) diz('Ganhaste a corrida! És o campeão!', true);
    else diz('Chegaste em ' + ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto'][lg - 1] + ' lugar! Muito bem!', true);
    turboT = 0;
  }

  function mostraPodio() {
    const ordem = classificacao();
    const lg = ordem.indexOf(car) + 1;
    const n = DIF.ESTRELAS[lg - 1] || 4;
    podio = { ordem: ordem, lugar: lg, estrelas: n, t: 0 };
    estrelas(n);
    fase = 'podio'; faseT = 0;
    classe('f1-podio', true);
    classe('f1-turbo-vazio', false); classe('f1-turbo', false);
    botao('btnFire', '🔄');
    sfx('multidao');
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
    confetes = [];
    for (let i = 0; i < 160; i++) confetes.push(novoConfete(true));
  }
  function novoConfete(espalha) {
    const cores = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ff70a6', '#ffffff', '#8338ec'];
    return { x: Math.random() * (G.W || 800), y: espalha ? Math.random() * (G.H || 600) * -1 : -20, vy: 60 + Math.random() * 120, vx: -30 + Math.random() * 60, rot: Math.random() * TAU, vr: -6 + Math.random() * 12, cor: cores[Math.floor(Math.random() * cores.length)], w: 6 + Math.random() * 6 };
  }
  function atualizaPodio(dt) {
    podio.t += dt;
    for (const c of confetes) { c.y += c.vy * dt; c.x += c.vx * dt + Math.sin(c.rot) * 20 * dt; c.rot += c.vr * dt; }
    confetes = confetes.filter(function (c) { return c.y < (G.H || 600) + 30; });
    while (confetes.length < 120) confetes.push(novoConfete(false));
    const tap = G.input && G.input.tap;
    if (podio.t > 1.5 && (just('fire') || just('gas') || tap || (piloto && podio.t > 3))) {
      classe('f1-podio', false);
      botao('btnFire', '🚀');
      novaCorrida();
    }
  }

  function zoomAlvo() { return Math.max(0.36, Math.min(0.72, Math.min((G.W || 1280) / 1500, (G.H || 720) / 950))); }
  function posCarro(o) {
    if (o === car && car.noAr) return { x: car.x, y: car.y, a: car.rot, roll: 0 };
    const p = amostra(o.s, {});
    return { x: p.x, y: p.y, a: p.a, roll: p.roll };
  }
  function atualizaCamera(dt) {
    const p = posCarro(car);
    const ax = p.x + Math.max(-200, Math.min(380, car.v * 0.32));
    const ay = p.y - 120;
    if (Math.abs(ax - camX) > XFIM * 0.5) camX += (ax > camX ? 1 : -1) * XFIM;   // passou pelo túnel
    const k = Math.min(1, dt * 4);
    camX += (ax - camX) * k; camY += (ay - camY) * k;
    camZ += (zoomAlvo() - camZ) * Math.min(1, dt * 2);
  }

  /* =====================================================================
     DESENHO
     ===================================================================== */
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function nuvem(c, x, y, s, al) {
    c.save(); c.globalAlpha = al; c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(x - s * 0.8, y, s * 0.55, 0, TAU); c.arc(x, y - s * 0.35, s * 0.7, 0, TAU);
    c.arc(x + s * 0.8, y, s * 0.55, 0, TAU); c.arc(x, y + s * 0.15, s * 0.6, 0, TAU);
    c.fill(); c.restore();
  }
  function emoji(c, t, x, y, px) {
    c.font = px + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(t, x, y);
  }
  function roda(c, x, y, r, ang) {
    c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#6c757d'; c.beginPath(); c.arc(x, y, r * 0.55, 0, TAU); c.fill();
    c.strokeStyle = '#e9ecef'; c.lineWidth = 2;
    c.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = ang + k * TAU / 3;
      c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52);
    }
    c.stroke();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x, y, r * 0.16, 0, TAU); c.fill();
  }

  // o carro de Fórmula 1 (desenho nosso): de lado, com o nariz para +x e as rodas em y = 0
  function desenhaF1(c, d, o) {
    const cr = Math.cos(o.roll || 0);
    if (Math.abs(cr) < 0.42) { desenhaF1Cima(c, d, o); return; }
    c.save();
    c.scale(1, cr);
    // chama do turbo
    if (o.turbo) {
      const f = 26 + Math.random() * 22;
      c.fillStyle = '#ff9f1c';
      c.beginPath(); c.moveTo(-62, -22); c.lineTo(-62 - f, -16); c.lineTo(-62, -10); c.fill();
      c.fillStyle = '#fff3b0';
      c.beginPath(); c.moveTo(-62, -19); c.lineTo(-62 - f * 0.55, -16); c.lineTo(-62, -13); c.fill();
    }
    c.lineJoin = 'round';
    // asa traseira (a aba abre com o turbo, como o DRS)
    c.fillStyle = '#212529';
    c.fillRect(-63, -46, 5, 32);
    c.fillStyle = d.cor;
    c.fillRect(-70, -48, 24, 6);
    c.save(); c.translate(-70, -42); c.rotate(o.turbo ? -0.5 : 0); c.fillStyle = d.cor2; c.fillRect(0, 0, 20, 4); c.restore();
    // corpo
    c.fillStyle = d.cor; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-60, -8); c.lineTo(-58, -22); c.lineTo(-32, -28); c.lineTo(-16, -38); c.lineTo(-6, -38);
    c.lineTo(4, -24); c.lineTo(38, -19); c.lineTo(68, -11); c.lineTo(69, -6); c.lineTo(18, -5); c.lineTo(-60, -5);
    c.closePath(); c.fill(); c.stroke();
    // pontões e faixa
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.moveTo(-40, -8); c.lineTo(-36, -20); c.lineTo(10, -18); c.lineTo(16, -8); c.closePath(); c.fill();
    c.fillStyle = d.cor2;
    c.beginPath(); c.moveTo(-56, -15); c.lineTo(40, -15); c.lineTo(62, -10); c.lineTo(40, -12); c.lineTo(-56, -12); c.closePath(); c.fill();
    // entrada de ar por cima do piloto
    c.fillStyle = '#212529'; c.fillRect(-16, -37, 7, 5);
    // capacete e halo
    c.fillStyle = d.cap; c.beginPath(); c.arc(-2, -30, 8.5, Math.PI, TAU); c.lineTo(6.5, -24); c.lineTo(-10.5, -24); c.closePath(); c.fill();
    c.fillStyle = '#14213d'; c.fillRect(0, -33, 7, 4);
    c.strokeStyle = '#343a40'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-14, -26); c.quadraticCurveTo(-4, -44, 12, -24); c.stroke();
    // número no nariz
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(32, -13, 7.5, 0, TAU); c.fill();
    c.fillStyle = '#111'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('' + d.num, 32, -12.5);
    // asa da frente
    c.fillStyle = '#212529'; c.fillRect(50, -5, 26, 3.5); c.fillRect(72, -12, 4, 10);
    c.fillStyle = d.cor2; c.fillRect(52, -9, 20, 2.5);
    // rodas (a de trás é maior)
    roda(c, -36, -15, 15, o.roda || 0);
    roda(c, 40, -13, 13, o.roda || 0);
    c.restore();
  }
  // visto de cima (quando anda deitado de lado na parede ou no meio do saca-rolhas)
  function desenhaF1Cima(c, d, o) {
    c.save();
    c.translate(0, -14);
    if (o.turbo) {
      const f = 26 + Math.random() * 22;
      c.fillStyle = '#ff9f1c';
      c.beginPath(); c.moveTo(-60, -5); c.lineTo(-60 - f, 0); c.lineTo(-60, 5); c.fill();
    }
    c.fillStyle = '#1b1b1b';
    c.fillRect(-46, -27, 22, 12); c.fillRect(-46, 15, 22, 12);
    c.fillRect(30, -25, 18, 10); c.fillRect(30, 15, 18, 10);
    c.fillStyle = d.cor; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-60, -10); c.lineTo(-20, -16); c.lineTo(10, -14); c.lineTo(66, -5); c.lineTo(66, 5);
    c.lineTo(10, 14); c.lineTo(-20, 16); c.lineTo(-60, 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = d.cor2; c.fillRect(-55, -3, 115, 6);
    c.fillStyle = '#212529'; c.fillRect(-70, -26, 12, 52); c.fillRect(62, -26, 10, 52);
    c.fillStyle = d.cap; c.beginPath(); c.arc(-4, 0, 8, 0, TAU); c.fill();
    c.fillStyle = '#14213d'; c.fillRect(-1, -4, 6, 8);
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-38, 0, 7, 0, TAU); c.fill();
    c.fillStyle = '#111'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('' + d.num, -38, 0.5);
    c.restore();
  }

  function desenhaFundo(c) {
    const W = G.W, H = G.H;
    // quanto mais alto, mais azul o céu
    const alto = Math.max(0, Math.min(1, (GROUND - camY) / (GROUND - MINY + 600)));
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, alto > 0.6 ? '#3a86ff' : '#5aa9ff');
    g.addColorStop(1, '#cfeaff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // montanhas ao longe (devagarinho)
    const off = -(camX * 0.06) % 600;
    const baseY = H * 0.8 + (GROUND - camY) * camZ * 0.12;
    c.fillStyle = '#9bb7d4';
    c.beginPath(); c.moveTo(0, H);
    for (let x = off - 600; x <= W + 600; x += 300) { c.lineTo(x, baseY); c.lineTo(x + 150, baseY - 140); }
    c.lineTo(W + 600, H); c.closePath(); c.fill();
  }

  function pontoN(i, off) {   // ponto da pista deslocado ao longo da normal
    const a = PA[i];
    return { x: PX[i] + Math.sin(a) * off, y: PY[i] - Math.cos(a) * off };
  }
  function emLoop(s) { for (const m of MARCOS) if (m.tipo === 'loop' && s > m.s0 + 30 && s < m.s1 - 30) return true; return false; }

  function desenhaPista(c, x0, x1, y0, y1, t) {
    const vis = function (i) { return PX[i] > x0 - 260 && PX[i] < x1 + 260 && PY[i] > y0 - 400 && PY[i] < y1 + 400; };
    // pilares de montanha-russa até ao chão
    c.lineCap = 'round';
    for (let i = 0; i <= NP; i += 28) {
      if (!vis(i) || (PF[i] & F_GAP) || Math.cos(PA[i]) < 0.5 || emLoop(i * DS)) continue;
      if (Math.abs(Math.sin(PR[i])) > 0.3) continue;
      const x = PX[i], y = PY[i] + 16;
      if (y > GROUND - 10) continue;
      c.strokeStyle = '#ced4da'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 22, GROUND); c.moveTo(x, y); c.lineTo(x + 22, GROUND); c.stroke();
      c.strokeStyle = '#adb5bd'; c.lineWidth = 3;
      c.beginPath();
      for (let yy = y + 90; yy < GROUND - 20; yy += 130) {
        const k = (yy - y) / (GROUND - y) * 22;
        c.moveTo(x - k, yy); c.lineTo(x + k, yy);
      }
      c.stroke();
    }
    // pilar grande debaixo de cada loop
    for (const m of MARCOS) {
      if (m.tipo !== 'loop') continue;
      const i = Math.floor(m.s0 / DS);
      if (!vis(i)) continue;
      const cx = PX[i], cy = PY[i] - m.R;
      c.strokeStyle = '#ced4da'; c.lineWidth = 12;
      c.beginPath(); c.moveTo(cx - 30, GROUND); c.lineTo(cx, cy); c.lineTo(cx + 30, GROUND); c.stroke();
    }
    // camadas da pista: viga, asfalto (mais largo quando está de lado) e zebras
    function corre(fn) {
      let dentro = false;
      for (let i = 0; i <= NP; i++) {
        const ok = vis(i) && !(PF[i] & F_GAP);
        fn(i, ok, dentro);
        dentro = ok;
      }
    }
    // viga de aço por baixo
    c.strokeStyle = '#495057'; c.lineWidth = 10; c.lineJoin = 'round';
    c.beginPath();
    corre(function (i, ok, dentro) {
      if (!ok) return;
      const sr = Math.abs(Math.sin(PR[i]));
      const p = pontoN(i, -18 - 30 * sr);
      if (dentro) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y);
    });
    c.stroke();
    // travessas
    c.strokeStyle = '#6c757d'; c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i <= NP; i += 6) {
      if (!vis(i) || (PF[i] & F_GAP)) continue;
      const sr = Math.abs(Math.sin(PR[i]));
      const a = pontoN(i, -4), b = pontoN(i, -18 - 30 * sr);
      c.moveTo(a.x, a.y); c.lineTo(b.x, b.y);
    }
    c.stroke();
    // asfalto
    c.lineCap = 'butt';
    for (let i = 0; i < NP; i += 3) {
      if (!vis(i) || (PF[i] & F_GAP)) continue;
      const sr = Math.abs(Math.sin(PR[i]));
      const w = 12 + 56 * sr;
      const j = Math.min(NP, i + 4);
      const a = pontoN(i, -6 + 10 * sr), b = pontoN(j, -6 + 10 * sr);
      c.strokeStyle = sr > 0.3 ? '#3d4248' : '#343a40';
      c.lineWidth = w;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    // zebras vermelhas e brancas (em cima; dos dois lados quando está de lado)
    for (let lado = 0; lado < 2; lado++) {
      for (let i = 0; i < NP; i += 4) {
        if (!vis(i) || (PF[i] & F_GAP)) continue;
        const sr = Math.abs(Math.sin(PR[i]));
        if (lado === 1 && sr < 0.25) continue;
        const off = lado === 0 ? 1 + 38 * sr : -13 - 18 * sr;
        const a = pontoN(i, off), b = pontoN(Math.min(NP, i + 4), off);
        c.strokeStyle = (Math.floor(i / 4) % 2) ? '#e63946' : '#ffffff';
        c.lineWidth = 5;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      }
    }
    // corrente do elevador (dentinhos a andar)
    c.fillStyle = '#ffd166';
    for (let i = 0; i < NP; i += 5) {
      if (!(PF[i] & F_CORR) || !vis(i)) continue;
      if ((i + Math.floor(t * 12)) % 10) continue;
      const p = pontoN(i, -4);
      c.fillRect(p.x - 3, p.y - 3, 6, 6);
    }
    c.lineCap = 'round';
  }

  function desenhaCenario(c, x0, x1, t) {
    // chão com relva
    c.fillStyle = '#7cc46a'; c.fillRect(x0 - 200, GROUND, x1 - x0 + 400, 3000);
    c.fillStyle = '#5ea34e'; c.fillRect(x0 - 200, GROUND, x1 - x0 + 400, 18);
    // bancadas com público ao pé da partida e da meta
    function bancada(bx) {
      if (bx + 900 < x0 || bx > x1) return;
      c.fillStyle = '#adb5bd'; c.fillRect(bx, GROUND - 160, 900, 160);
      c.fillStyle = '#6c757d'; c.fillRect(bx - 10, GROUND - 175, 920, 18);
      const cores = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ff70a6', '#8338ec', '#fb5607'];
      for (let fila = 0; fila < 4; fila++) {
        for (let k = 0; k < 26; k++) {
          const px = bx + 20 + k * 34 + (fila % 2) * 14, py = GROUND - 140 + fila * 34;
          const salta = Math.max(0, Math.sin(t * 8 + k * 1.7 + fila)) * 6;
          c.fillStyle = cores[(k * 3 + fila) % cores.length];
          c.fillRect(px - 8, py - salta, 16, 16);
          c.fillStyle = '#f2c6a0';
          c.beginPath(); c.arc(px, py - 8 - salta, 7, 0, TAU); c.fill();
        }
      }
    }
    bancada(-200); bancada(XFIM - 1300);
    // nuvens
    for (const n of NUVENS) if (n.x > x0 - 200 && n.x < x1 + 200) nuvem(c, n.x, n.y, n.s, 0.85);
    // túneis no fim e no princípio (é por aí que se dá a volta)
    function tunel(tx, entrada) {
      if (tx < x0 - 400 || tx > x1 + 400) return;
      c.fillStyle = '#6d4c41';
      rrect(c, tx - 120, -190, 240, 200, 30); c.fill();
      c.fillStyle = '#1b1b1b';
      c.beginPath(); c.moveTo(tx - 80, 2); c.lineTo(tx - 80, -100); c.arc(tx, -100, 80, Math.PI, TAU); c.lineTo(tx + 80, 2); c.closePath(); c.fill();
      c.fillStyle = '#8d6e63'; c.fillRect(tx - 130, 0, 260, GROUND);
      emoji(c, entrada ? '🏁' : '🏎️', tx, -150, 44);
    }
    tunel(XFIM + 40, true); tunel(-40, false);
  }

  function desenhaPartida(c, t) {
    const p = amostra(DIF.LINHA, {});
    // linha de xadrez
    for (let k = 0; k < 6; k++) {
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (k + j) % 2 ? '#111' : '#fff';
        c.fillRect(p.x - 8 + j * 8, p.y - 2 + k * 6 - 12, 8, 6);
      }
    }
    // pórtico com as 5 luzes
    c.fillStyle = '#495057';
    c.fillRect(p.x - 160, p.y - 260, 14, 260); c.fillRect(p.x + 146, p.y - 260, 14, 260);
    c.fillStyle = '#212529'; rrect(c, p.x - 170, p.y - 290, 340, 60, 12); c.fill();
    for (let k = 0; k < 5; k++) {
      const acesa = fase === 'luzes' && k < luzesN;
      const verde = fase === 'corre' && faseT < 1.5;
      c.fillStyle = acesa ? '#ff1f2d' : (verde ? '#38f27a' : '#3a3a3a');
      c.beginPath(); c.arc(p.x - 120 + k * 60, p.y - 260, 20, 0, TAU); c.fill();
    }
  }

  function desenhaPlacas(c, x0, x1) {
    for (const m of MARCOS) {
      const sp = m.s0 - 420;
      if (sp < 0) continue;
      const i = idx(sp);
      if (PX[i] < x0 - 200 || PX[i] > x1 + 200) continue;
      const ic = m.tipo === 'loop' ? '⏩🔄' : m.tipo === 'lomba' ? '🛑⛰️' : m.tipo === 'salto' ? '⏩🦘' : '⏩🌀';
      const top = pontoN(i, 150);
      c.strokeStyle = '#6c757d'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(PX[i], PY[i]); c.lineTo(top.x, top.y); c.stroke();
      c.fillStyle = '#ffffff'; c.strokeStyle = '#ffbe0b'; c.lineWidth = 5;
      rrect(c, top.x - 70, top.y - 46, 140, 60, 14); c.fill(); c.stroke();
      emoji(c, ic, top.x, top.y - 16, 36);
    }
    // a rede elástica debaixo do salto
    for (const m of MARCOS) {
      if (m.tipo !== 'salto' || m.x1 < x0 - 300 || m.x0 > x1 + 300) continue;
      const ny = m.redeY + 20;
      c.strokeStyle = '#495057'; c.lineWidth = 8;
      c.beginPath(); c.moveTo(m.x0 - 40, ny - 20); c.lineTo(m.x0 - 40, GROUND); c.moveTo(m.x1 + 40, ny - 20); c.lineTo(m.x1 + 40, GROUND); c.stroke();
      c.strokeStyle = '#ff70a6'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(m.x0 - 40, ny - 20); c.quadraticCurveTo((m.x0 + m.x1) / 2, ny + 30, m.x1 + 40, ny - 20); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2;
      c.beginPath();
      for (let x = m.x0 - 20; x < m.x1 + 40; x += 30) { c.moveTo(x, ny - 14); c.lineTo(x + 15, ny + 6); }
      c.stroke();
    }
  }

  function desenhaCarroMundo(c, o, t, atras) {
    const p = posCarro(o);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.a);
    if (atras) { c.translate(0, -6); c.scale(0.92, 0.92); }
    let roll = p.roll;
    if (o.esc || o.tonto > 0) c.translate(Math.sin(t * 40) * 2, Math.cos(t * 33) * (o.tonto > 0 ? 3 : 0));
    desenhaF1(c, o.d, { roda: o.roda, roll: roll, turbo: o === car ? turboT > 0 : o.turboT > 0 });
    c.restore();
    return p;
  }

  S.draw = function (c, t) {
    if (G.real) G.real.segue(camX * camZ, camY * camZ);      // as texturas do chão andam com o mundo
    if (!car) return;
    const W = G.W, H = G.H;
    if (fase === 'podio') { desenhaPodio(c, t); return; }
    desenhaFundo(c);
    const z = camZ;
    const x0 = camX - W / 2 / z, x1 = camX + W / 2 / z, y0 = camY - H / 2 / z, y1 = camY + H / 2 / z;
    c.save();
    c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-camX, -camY);
    // o túnel liga o fim ao princípio: perto do fim também se vê o princípio
    const copias = [0];
    if (x1 > XFIM - 200) copias.push(XFIM);
    if (x0 < 200) copias.push(-XFIM);
    for (const dx of copias) {
      c.save(); c.translate(dx, 0);
      const ax0 = x0 - dx, ax1 = x1 - dx;
      desenhaCenario(c, ax0, ax1, t);
      desenhaPista(c, ax0, ax1, y0, y1, t);
      desenhaPlacas(c, ax0, ax1);
      desenhaPartida(c, t);
      c.restore();
    }
    // rivais (na faixa de trás) e o nosso carro à frente
    for (const r of rivais) {
      const p = posCarro(r);
      let dx = 0;
      if (p.x - camX > XFIM / 2) dx = -XFIM; else if (camX - p.x > XFIM / 2) dx = XFIM;
      c.save(); c.translate(dx, 0); desenhaCarroMundo(c, r, t, true); c.restore();
    }
    const pc = desenhaCarroMundo(c, car, t, false);
    // setinha por cima do nosso carro (para o Isaac saber qual é o dele)
    emoji(c, '🔻', pc.x + Math.sin(pc.a) * 90, pc.y - Math.cos(pc.a) * 90 + Math.sin(t * 6) * 6, 30);
    if (hint) emoji(c, hint, pc.x + Math.sin(pc.a) * 150, pc.y - Math.cos(pc.a) * 150 + Math.sin(t * 8) * 8, 64);
    if (car.esc) emoji(c, '💫', pc.x, pc.y - 100, 50);
    for (const p of parts) {
      c.globalAlpha = Math.max(0, 1 - p.age / p.life);
      c.fillStyle = p.cor; c.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
    }
    c.globalAlpha = 1;
    for (const tx of textos) {
      c.globalAlpha = Math.max(0, 1 - tx.age / tx.life);
      c.fillStyle = tx.cor;
      emoji(c, tx.t, tx.x, tx.y, 56);
    }
    c.globalAlpha = 1;
    c.restore();
    desenhaHUD(c, t);
  };

  function desenhaHUD(c, t) {
    const W = G.W, H = G.H;
    const lg = lugar();
    // lugar: círculo grande com 1º, 2º...
    c.fillStyle = lg === 1 ? '#ffd166' : '#ffffff';
    c.strokeStyle = car.d.cor; c.lineWidth = 6;
    c.beginPath(); c.arc(50, 50, 36, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#212529'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(lg + 'º', 50, 52);
    // voltas: 3 bandeirinhas
    const v = voltaDe(car);
    for (let k = 0; k < DIF.VOLTAS; k++) {
      const bx = 104 + k * 40, by = 32;
      const feita = k < v - 1 || car.fimT != null, atual = k === v - 1 && car.fimT == null;
      c.globalAlpha = feita || atual ? 1 : 0.35;
      c.fillStyle = '#6c757d'; c.fillRect(bx, by, 3, 36);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) {
        c.fillStyle = (a + b) % 2 ? '#111' : (atual ? car.d.cor : '#fff');
        c.fillRect(bx + 3 + a * 8, by + b * 8, 8, 8);
      }
      c.globalAlpha = 1;
    }
    // mapa pequenino da pista (vista de lado) com os carros
    const estreito = W < 560;   // telemóvel em pé: o mapa vai para baixo do lugar, a toda a largura
    const mw = estreito ? W - 40 : Math.min(420, W - 300), mh = estreito ? 40 : 46;
    const mx = estreito ? 20 : W / 2 - mw / 2, my = estreito ? 100 : 18;
    if (mw > 120) {
      c.fillStyle = 'rgba(255,255,255,0.55)'; rrect(c, mx - 8, my - 6, mw + 16, mh + 12, 12); c.fill();
      const sx = mw / XFIM, sy = mh / (MAXY - MINY + 1);
      c.strokeStyle = '#343a40'; c.lineWidth = 2.5;
      c.beginPath();
      for (let i = 0; i <= NP; i += 12) {
        const x = mx + PX[i] * sx, y = my + (PY[i] - MINY) * sy;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      for (let k = todos.length - 1; k >= 0; k--) {
        const o = todos[k], p = posCarro(o);
        const x = mx + Math.max(0, Math.min(XFIM, p.x)) * sx, y = my + (Math.max(MINY, Math.min(MAXY, p.y)) - MINY) * sy;
        c.fillStyle = o.d.cor; c.strokeStyle = '#fff'; c.lineWidth = o === car ? 3 : 1.5;
        c.beginPath(); c.arc(x, y, o === car ? 8 : 5, 0, TAU); c.fill(); c.stroke();
      }
    }
    // velocímetro
    const gx = W / 2, gy = W < 560 ? H - 200 : H - 62, gr = 46;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(gx, gy, gr + 8, Math.PI, TAU); c.fill();
    const cores = ['#06d6a0', '#ffd166', '#ef476f'];
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = cores[k]; c.lineWidth = 8;
      c.beginPath(); c.arc(gx, gy, gr, Math.PI + k * Math.PI / 3, Math.PI + (k + 1) * Math.PI / 3); c.stroke();
    }
    const kv = Math.max(0, Math.min(1, Math.abs(car.v) / 1400));
    const an = Math.PI + kv * Math.PI;
    c.strokeStyle = '#ffffff'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(an) * (gr - 6), gy + Math.sin(an) * (gr - 6)); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(gx, gy, 6, 0, TAU); c.fill();
    // carga do turbo, por cima do botão 🚀
    const tx = 18, ty = H - 134, tw = 92;
    c.fillStyle = 'rgba(0,0,0,0.35)'; rrect(c, tx, ty, tw, 14, 7); c.fill();
    c.fillStyle = turboT > 0 ? '#ff9f1c' : (carga >= 1 ? '#06d6a0' : '#ffd166');
    const kk = turboT > 0 ? turboT / DIF.TURBO_T : carga;
    if (kk > 0.02) { rrect(c, tx, ty, tw * kk, 14, 7); c.fill(); }
    // luzes de partida em grande
    if (fase === 'luzes') {
      const lw = Math.min(360, W - 40), lx = W / 2 - lw / 2, ly = H * 0.3;
      c.fillStyle = '#212529'; rrect(c, lx, ly, lw, 76, 18); c.fill();
      for (let k = 0; k < 5; k++) {
        c.fillStyle = k < luzesN ? '#ff1f2d' : '#3a3a3a';
        c.beginPath(); c.arc(lx + lw * (k + 0.5) / 5, ly + 38, Math.min(26, lw / 13), 0, TAU); c.fill();
      }
    } else if (fase === 'corre' && faseT < 1.2) {
      emoji(c, '🟢🟢🟢🟢🟢', W / 2, H * 0.3 + 38, Math.min(54, W / 8));
    }
  }

  function desenhaPodio(c, t) {
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#3a86ff'); g.addColorStop(1, '#bde0fe');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#7cc46a'; c.fillRect(0, H * 0.82, W, H * 0.18);
    const k = Math.max(0.45, Math.min(1.2, Math.min(W / 760, H / 620)));
    const cx = W / 2, base = H * 0.82;
    const blocos = [
      { lugar: 2, x: cx - 175 * k, h: 120 * k, cor: '#ced4da', md: '🥈' },
      { lugar: 1, x: cx, h: 175 * k, cor: '#ffd166', md: '🥇' },
      { lugar: 3, x: cx + 175 * k, h: 85 * k, cor: '#e9a96b', md: '🥉' }
    ];
    for (const b of blocos) {
      c.fillStyle = b.cor; c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 3;
      rrect(c, b.x - 80 * k, base - b.h, 160 * k, b.h + 4, 10 * k); c.fill(); c.stroke();
      emoji(c, b.md, b.x, base - b.h / 2, 58 * k);
      const o = podio.ordem[b.lugar - 1];
      if (!o) continue;
      const salta = o === car ? Math.abs(Math.sin(t * 4)) * 10 * k : 0;
      c.save(); c.translate(b.x, base - b.h - salta); c.scale(k, k);
      desenhaF1(c, o.d, { roda: 0, roll: 0, turbo: false });
      c.restore();
      if (b.lugar === 1) emoji(c, '🏆', b.x, base - b.h - 90 * k + Math.sin(t * 3) * 6, 64 * k);
      if (o === car) emoji(c, '⬇️', b.x + (b.lugar === 1 ? 70 : 0) * k, base - b.h - 110 * k + Math.sin(t * 6) * 8, 46 * k);
    }
    // os outros em fila, no chão
    for (let n = 3; n < podio.ordem.length; n++) {
      const o = podio.ordem[n];
      const x = cx + (n - 4) * 150 * k, y = H - 18 * k;
      c.save(); c.translate(x, y); c.scale(0.7 * k, 0.7 * k);
      desenhaF1(c, o.d, { roda: 0, roll: 0, turbo: false });
      c.restore();
      c.fillStyle = '#212529'; c.font = 'bold ' + Math.round(24 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText((n + 1) + 'º', x, y - 50 * k);
      if (o === car) emoji(c, '⬇️', x, y - 88 * k + Math.sin(t * 6) * 8, 40 * k);
    }
    // estrelas ganhas
    emoji(c, '⭐ +' + podio.estrelas, cx, Math.max(60, H * 0.14), 48 * k);
    for (const cf of confetes) {
      c.save(); c.translate(cf.x, cf.y); c.rotate(cf.rot);
      c.fillStyle = cf.cor; c.fillRect(-cf.w / 2, -cf.w / 4, cf.w, cf.w / 2);
      c.restore();
    }
  }

  /* ---------- para testar e medir ---------- */
  S.debug = function () {
    if (!car) return {};
    const p = car.noAr ? null : amostra(car.s, {});
    const inv = p ? (Math.cos(p.a) < 0 || Math.cos(p.roll) < 0) : false;
    return {
      fase: fase, s: Math.round(car.s), d: Math.round(dist(car)), v: Math.round(car.v), posicao: lugar(), volta: voltaDe(car),
      invertido: inv, deLado: p ? Math.abs(Math.sin(p.roll)) > 0.7 : false, noAr: !!car.noAr, escorrega: !!car.esc,
      carga: +carga.toFixed(2), turbo: turboT > 0, tempo: +tempo.toFixed(1), chegou: car.fimT != null,
      piloto: !!piloto, L: L, meta: META(),
      rivais: rivais.map(function (r) { return { cor: r.d.nome, d: Math.round(dist(r)), v: Math.round(r.v), fim: r.fimT != null ? +r.fimT.toFixed(1) : null }; }),
      podio: podio ? { lugar: podio.lugar, estrelas: podio.estrelas, ordem: podio.ordem.map(function (o) { return o.d.nome; }) } : null,
      stats: JSON.parse(JSON.stringify(stats))
    };
  };
  function semLuzes() { if (fase === 'luzes') { fase = 'corre'; faseT = 2; } }
  S.api = {
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; return piloto; },
    // salta para o princípio da volta n (os rivais vêm à volta)
    volta: function (n) {
      if (!car) S.enter();
      n = Math.max(1, Math.min(DIF.VOLTAS, n | 0));
      semLuzes();
      car.base = n - 1; car.s = DIF.LINHA + 10; car.v = 500; car.noAr = false; car.esc = null;
      voltaAnunciada = n;
      rivais.forEach(function (r, k) { r.base = n - 1; r.s = DIF.LINHA + 10 + (k - 2) * 140; r.v = 500; r.fimT = null; });
      return voltaDe(car);
    },
    // põe o carro no alto da descida antes do 1.º loop
    loop: function (k) {
      if (!car) S.enter();
      semLuzes();
      const loops = MARCOS.filter(function (m) { return m.tipo === 'loop'; });
      const m = loops[Math.max(0, Math.min(loops.length - 1, (k | 0)))];
      car.s = m.retry; car.v = 150; car.noAr = false; car.esc = null;
      return { retry: m.retry, s0: m.s0, s1: m.s1 };
    },
    // acaba a corrida já (com o lugar de agora) e vai para o pódio
    fim: function () {
      if (!car) S.enter();
      semLuzes();
      if (car.fimT == null) { car.fimT = tempo; chegou(); }
      mostraPodio();
      return podio.lugar;
    },
    pos: function (s, v) { if (!car) S.enter(); semLuzes(); car.s = s; car.v = v || 0; car.noAr = false; car.esc = null; return S.debug(); },
    carro: function () { return car; }, marcos: function () { return MARCOS; },
    pista: function () { return { L: L, NP: NP, XFIM: XFIM, MINY: MINY, MAXY: MAXY, GROUND: GROUND }; },
    perfis: function () { return { LIM: LIM, NEED: NEED }; },
    DIF: DIF, CARROS: CARROS
  };

  G.scenes.formula1 = S;
})();
