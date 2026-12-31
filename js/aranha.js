/* Cena — A ARANHA DOS HERÓIS, pedida pelo Isaac (2026-12-01).

   "Somos pessoas e uma aranha pica-nos. E transformávamo-nos em super-heróis, em todos os
   super-heróis da Marvel."

   Como ficou:
   - Começa-se como um MENINO normal, no parque (desenho animado de pessoas, como no Venom,
     não Lego). Há uma ARANHA MÁGICA pequenina e brilhante pendurada na árvore, a sorrir.
     Quando se chega ao pé dela, desce pelo fio e dá uma picadinha: não dói, só faz brilhos
     ("Pica!"). O menino brilha, roda e fica SUPER-HERÓI. A aranha fica no ombro, sempre.
   - 🔄 (btnDesliza) troca de super-herói; o botão mostra a CARA do próximo. São sete:
     o Homem-Aranha (🕸️ teias que abrandam, salto duplo), o Capitão América (🛡️ escudo que vai
     e volta; com o escudo na mão os tiros de frente batem nele), o Thor (🔨 martelo que vai e
     volta; à 3.ª vez cai um trovão), o Homem de Ferro (✋ raio das mãos; segurar ⬆ é voar),
     o Hulk (👊 grande, bate no chão e faz uma onda; no ar cai com um pisão), a Pantera Negra
     (🐾 salto com as garras, até aos robôs no ar) e o Gavião Arqueiro (🏹 setas; a 4.ª é dourada).
   - REGRAS DA PAZ: ninguém morre e não há sangue. Os maus (capangas de máscara e robôs) ficam
     TONTOS com estrelinhas e depois ficam AMIGOS: tiram a máscara, acenam e ficam com um coração.
     Se nos acertam perdemos um coração; sem corações o herói senta-se no banco a descansar um
     bocadinho ("Zzz") e volta com tudo cheio. Nunca há derrota.
   - Quatro zonas, cada uma com 3 lutas (o caminho fecha até estarem todos amigos) e um chefe
     que fica amigo: o Parque (o Lagarto), a Cidade (o Rino), os Telhados (o Duende Verde, que
     voa) e a Ponte à noite (o Thanos). No fim há FESTA com todos os heróis e todos os amigos,
     e depois outra volta, um bocadinho mais difícil.
   - O Isaac ainda não lê: o HUD é só desenhos (corações, estrela, cara do herói, as zonas e a
     cara do chefe com a barra da tontura) e as coisas importantes são ditas em voz alta. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    VEL: 330, ACEL: 12, GRAV: 2300, SALTO: 1000, HP: 5, INVUL: 1.4, EMPURRA: 280, DESCANSA: 2.6,
    VOO: 2600, VOO_MAX: 460, TETO: -430,
    TEIA_V: 950, TEIA_DANO: 1, TEIA_CD: 0.3, TEIA_LENTO: 1.4,
    ESCUDO_V: 820, ESCUDO_ALC: 440, ESCUDO_DANO: 1.6,
    MARTELO_V: 760, MARTELO_ALC: 480, MARTELO_DANO: 1.6, TROVAO_DANO: 3, TROVAO_CADA: 3,
    REPULSOR_DANO: 1.1, REPULSOR_CD: 0.34, REPULSOR_ALC: 680,
    SMASH_R: 250, SMASH_DANO: 2.1, SMASH_CD: 0.75, SMASH_ALTO: 330,
    GARRAS_V: 1150, GARRAS_T: 0.22, GARRAS_DANO: 1.7, GARRAS_CD: 0.45,
    SETA_V: 1250, SETA_DANO: 1.3, SETA_CD: 0.34, DOURADA_CADA: 4,
    MIRA_R: 760,
    // os maus
    TONTO_T: 1.3, AVISO: 0.6, ATAQUE_MAX: 2, BOLA_V: 500, LASER_V: 560, ALCANCE_SOCO: 110,
    RONDA_MAIS: 0.15, AMIGO_CORACAO: 0.3,
    CHEFE_NEED: { lagarto: 24, rino: 28, duende: 24, thanos: 34 },
    ESPACO: 1400, INICIO: 1350, ARVORE_X: 640,
    // o piloto automático (para medir): joga bem, mas como uma pessoa (às vezes não se desvia)
    PILOTO_FALHA: 0.2, PILOTO_TROCA: [9, 15]
  };

  /* ---------- os super-heróis ---------- */
  const HEROIS = [
    { id: 'aranha', nome: 'o Homem-Aranha', poder: 'teia', icone: '🕸️', cor: '#d62828', salto: 1120,
      P: { fato: '#d62828', bracos: '#d62828', maos: '#d62828', pernas: '#1d4e89', botas: '#d62828', cara: 'aranha', peito: 'aranha', larg: 0.95 } },
    { id: 'capitao', nome: 'o Capitão América', poder: 'escudo', icone: '🛡️', cor: '#1d4e89',
      P: { pele: '#f1c27d', fato: '#1d4e89', bracos: '#1d4e89', maos: '#c1121f', pernas: '#1d4e89', botas: '#c1121f', cinto: '#8d5524', cara: 'capitao', peito: 'estrela', item: 'escudo', larg: 1.05 } },
    { id: 'thor', nome: 'o Thor', poder: 'martelo', icone: '🔨', cor: '#3d405b',
      P: { pele: '#f1c27d', fato: '#3d405b', bracos: '#3d405b', maos: '#f1c27d', pernas: '#2b2d42', botas: '#6c757d', capa: '#c1121f', cara: 'thor', cabelo: '#f4d35e', peito: 'thor', item: 'martelo', larg: 1.1 } },
    { id: 'ferro', nome: 'o Homem de Ferro', poder: 'repulsor', icone: '✋', cor: '#b5121b', voa: true,
      P: { fato: '#b5121b', bracos: '#b5121b', maos: '#e8b923', pernas: '#b5121b', botas: '#e8b923', cara: 'ferro', peito: 'reator', jato: true, larg: 1.05 } },
    { id: 'hulk', nome: 'o Hulk', poder: 'smash', icone: '👊', cor: '#5fb041', k: 1.4, vel: 300, salto: 1080,
      P: { pele: '#5fb041', fato: '#5fb041', bracos: '#5fb041', maos: '#5fb041', pernas: '#6a3d9a', botas: '#5fb041', cara: 'hulk', cabelo: '#1b1b1b', peito: 'hulk', larg: 1.45 } },
    { id: 'pantera', nome: 'a Pantera Negra', poder: 'garras', icone: '🐾', cor: '#1c1c26', vel: 380,
      P: { fato: '#1c1c26', bracos: '#1c1c26', maos: '#1c1c26', pernas: '#1c1c26', botas: '#2b2b3a', cara: 'pantera', peito: 'pantera', larg: 0.95 } },
    { id: 'gaviao', nome: 'o Gavião Arqueiro', poder: 'arco', icone: '🏹', cor: '#5a189a',
      P: { pele: '#f1c27d', fato: '#4a1a6b', bracos: '#4a1a6b', maos: '#2b2b3a', pernas: '#2b2b3a', botas: '#4a1a6b', cinto: '#2b2b3a', cara: 'gaviao', larg: 1.0 } }
  ];
  const MENINO = { id: 'menino', nome: 'o menino', P: { pele: '#f1c27d', fato: '#ff9f1c', bracos: '#ff9f1c', maos: '#f1c27d', pernas: '#1d4e89', botas: '#f8f9fa', cara: 'menino', larg: 0.9 } };

  /* ---------- os maus (que ficam amigos) ---------- */
  const PELES = ['#f1c27d', '#c68642', '#8d5524', '#ffdbac', '#e0ac69'];
  const MAUS = {
    capanga: { nome: 'o capanga', need: 4, vel: 200, dist: [80, 250], ataques: ['soco', 'bola'], cd: [1.7, 2.7],
      P: { fato: '#495057', bracos: '#495057', maos: '#212529', pernas: '#212529', botas: '#111111', cara: 'capanga', larg: 1.0 } },
    robo: { nome: 'o robô', need: 3.5, vel: 210, voa: true, altura: [150, 230], dist: [240, 420], ataques: ['laser'], cd: [1.8, 2.6],
      P: { fato: '#9aa3b0', bracos: '#9aa3b0', maos: '#6c757d', pernas: '#9aa3b0', botas: '#6c757d', cara: 'ultron', peito: 'ultron', jato: true, larg: 0.95 } },
    lagarto: { nome: 'o Lagarto', chefe: true, vel: 240, k: 1.45, dist: [100, 260], ataques: ['cauda', 'investida', 'cauda'], cd: [1.3, 2.0],
      P: { pele: '#5fb041', fato: '#f1f3f5', bracos: '#f1f3f5', maos: '#5fb041', pernas: '#6a3d9a', botas: '#5fb041', cara: 'lagarto', peito: 'bata', cauda: '#5fb041', larg: 1.2 } },
    rino: { nome: 'o Rino', chefe: true, vel: 220, k: 1.55, dist: [160, 340], ataques: ['investida', 'pisao'], cd: [1.4, 2.1],
      P: { pele: '#8d99ae', fato: '#8d99ae', bracos: '#8d99ae', maos: '#6c757d', pernas: '#8d99ae', botas: '#6c757d', cara: 'rino', peito: 'placas', larg: 1.5 } },
    duende: { nome: 'o Duende Verde', chefe: true, vel: 260, k: 1.3, voa: true, altura: [210, 270], dist: [180, 360], ataques: ['abobora'], cd: [1.2, 1.8],
      P: { pele: '#6ab04c', fato: '#5b2a86', bracos: '#6ab04c', maos: '#5b2a86', pernas: '#6ab04c', botas: '#5b2a86', cara: 'duende', peito: 'duende', prancha: true } },
    thanos: { nome: 'o Thanos', chefe: true, vel: 200, k: 1.7, dist: [200, 380], ataques: ['onda', 'raio'], cd: [1.3, 2.0],
      P: { pele: '#8e6bb5', fato: '#1d4e89', bracos: '#8e6bb5', maos: '#8e6bb5', pernas: '#1d4e89', botas: '#e0a526', cinto: '#e0a526', cara: 'thanos', peito: 'thanos', item: 'manopla', larg: 1.35 } }
  };

  const ZONAS = [
    { id: 'parque', nome: 'O Parque', icone: '🌳', ceu: ['#8ecae6', '#e8f6ff'], longe: '#b7d3a8', chao: '#7cc36b', chao2: '#5fa84f',
      ondas: [['capanga', 'capanga'], ['capanga', 'capanga', 'capanga'], ['capanga', 'robo', 'capanga']], chefe: 'lagarto', ajuda: [],
      fala: 'O Lagarto! Cuidado com a cauda! Salta por cima!' },
    { id: 'cidade', nome: 'A Cidade', icone: '🏙️', ceu: ['#a2d2ff', '#fdf0d5'], longe: '#a9b8c9', chao: '#6c757d', chao2: '#495057',
      ondas: [['capanga', 'capanga', 'capanga'], ['robo', 'capanga', 'robo'], ['capanga', 'capanga', 'robo', 'capanga']], chefe: 'rino', ajuda: ['capanga'],
      fala: 'O Rino! Quando ele corre, salta!' },
    { id: 'telhados', nome: 'Os Telhados', icone: '🌆', ceu: ['#ffb4a2', '#ffe5d9'], longe: '#b5838d', chao: '#9c6644', chao2: '#7f5539', tarde: true,
      ondas: [['robo', 'robo', 'capanga'], ['capanga', 'robo', 'capanga', 'robo'], ['robo', 'robo', 'robo', 'capanga']], chefe: 'duende', ajuda: ['robo'],
      fala: 'O Duende Verde voa! Atira lá para cima!' },
    { id: 'ponte', nome: 'A Ponte', icone: '🌉', ceu: ['#14213d', '#5a189a'], longe: '#2b2d42', chao: '#5c677d', chao2: '#3d405b', noite: true,
      ondas: [['capanga', 'capanga', 'robo', 'robo'], ['robo', 'capanga', 'robo', 'capanga', 'capanga'], ['robo', 'robo', 'capanga', 'capanga']], chefe: 'thanos', ajuda: ['capanga', 'robo'],
      fala: 'O Thanos! Salta por cima da onda roxa!' }
  ];
  const FALA_AMIGO = ['Obrigado! Agora sou teu amigo!', 'Já não sou mau!', 'Amigos!', 'Que tontura! Ih ih!', 'Olá, herói!'];
  const FALA_CHEFE = { lagarto: 'Agora sou um lagarto bonzinho!', rino: 'Desculpa! Somos amigos?', duende: 'Vou à festa contigo!', thanos: 'Afinal, ser amigo é melhor!' };

  let p, ents, tiros, balas, parts, textos, raios, fxs, amigosTodos;
  let zona, ronda, fase, faseT, camX, arena, ondaI, fila, ondasX, chefeX, LEN, piloto = false, PI, tempo, tZona, tempos, stats;
  let falaT, chefeRef, vamosT, nId, aranhinha, botaoCara;
  const caraCache = {};

  /* ---------- pequenas ajudas ---------- */
  function D() { return G.desenhoPessoa; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function h01(n) { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function escolhe(l) { return l[Math.floor(Math.random() * l.length)]; }
  function vscale() { return Math.min(1, G.H / 620, G.W / 700); }
  function vw() { return G.W / vscale(); }
  function vh() { return G.H / vscale(); }
  function chaoY() {
    const reserva = G.W < 560 && G.H > G.W ? 236 : 122;
    return Math.min(vh() * 0.86, Math.max(vh() * 0.55, (G.H - reserva) / vscale()));
  }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 3.5;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function estrelas(n) { if (G.addStars) G.addStars(n); }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function Z() { return ZONAS[zona]; }
  function heroi() { return p.h < 0 ? MENINO : HEROIS[p.h]; }
  function pk() { return heroi().k || 1; }
  function forte() { return 1 + (ronda - 1) * DIF.RONDA_MAIS; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.2, cor: cor || '#e63946' }); }
  function classe(nome, on) { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, !!on); }
  function limpaClasses() { if (typeof document !== 'undefined' && document.body) document.body.classList.remove('ar-pessoa', 'ar-descansa', 'ar-festa'); }
  function pCentro() { return { x: p.x, y: p.y - 60 * pk() }; }
  function eCentro(e) { return { x: e.x, y: e.y - 60 * e.k }; }
  function btn(id) { return typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null; }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    limpaClasses();
    ronda = 1; tempo = 0; tempos = []; falaT = 0; nId = 1; amigosTodos = [];
    stats = { toques: 0, descansos: 0, amigos: 0, trocas: 0, ataques: 0, porZona: [] };
    p = null;
    comecaZona(0, true);
    const bf = btn('btnFire'); if (bf) bf.textContent = '⚡';
  };
  S.exit = function () {
    limpaClasses();
    const bd = btn('btnDesliza');
    if (bd) { bd.style.backgroundImage = ''; bd.textContent = '🦶'; }
    botaoCara = null;
    const bf = btn('btnFire'); if (bf) bf.textContent = '⚡';
  };

  function comecaZona(i, intro) {
    zona = i; tZona = 0;
    ents = []; tiros = []; balas = []; parts = []; textos = []; raios = []; fxs = [];
    arena = null; ondaI = -1; fila = []; chefeRef = null; vamosT = 0;
    PI = { cad: 0, troca: rnd(DIF.PILOTO_TROCA[0], DIF.PILOTO_TROCA[1]), salto: 0 };
    const d = Z();
    ondasX = d.ondas.map(function (o, k) { return DIF.INICIO + k * DIF.ESPACO; });
    chefeX = DIF.INICIO + d.ondas.length * DIF.ESPACO;
    LEN = chefeX + 1500;
    const h = p ? p.h : -1;
    p = { x: 160, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, h: intro ? -1 : h, hp: p ? p.hp : DIF.HP, inv: 1, cd: 0, atkT: 0, atk: null, mira: null,
      passo: 0, saltos: 0, voa: false, dash: null, pisao: false, trans: 0, transCd: 0, descansa: 0, t: 0, nTrovao: 0, nSeta: 0, ombro: !intro };
    camX = 0;
    fase = intro ? 'intro' : 'joga'; faseT = 0;
    aranhinha = intro ? { x: DIF.ARVORE_X, y: -300, fio: 0, estado: 'pendura', t: 0 } : null;
    if (intro) diz('Olha, uma aranha pequenina e brilhante! Vai ter com ela!', true);
    else diz(d.nome + '! Vamos!', true);
    atualizaBotoes();
  }

  /* =====================================================================
     O CICLO
     ===================================================================== */
  S.update = function (dt) {
    if (!p) return;
    dt = Math.min(dt, 0.05);
    tempo += dt; tZona += dt; faseT += dt;
    falaT = Math.max(0, falaT - dt); vamosT = Math.max(0, vamosT - dt);
    for (const tx of textos) tx.age += dt;
    textos = textos.filter(function (tx) { return tx.age < tx.life; });
    for (const r of raios) r.t += dt;
    raios = raios.filter(function (r) { return r.t < 0.18; });
    for (const f of fxs) f.t += dt;
    fxs = fxs.filter(function (f) { return f.t < f.T; });
    atualizaParts(dt);

    if (fase === 'festa') {
      if (faseT > 10 || (faseT > 4 && G.input && G.input.tap)) { ronda++; comecaZona(0, false); diz('Outra volta! Agora é mais difícil!', true); }
      classes(); return;
    }
    if (fase === 'passa') {
      if (faseT > 2.2) {
        if (zona + 1 < ZONAS.length) comecaZona(zona + 1, false);
        else { fase = 'festa'; faseT = 0; sfx('tada'); diz('Festa! Todos os heróis e todos os amigos!', true); }
      }
      classes(); return;
    }
    const inp = piloto ? autopiloto(dt) : entradas();
    atualizaHeroi(dt, inp);
    if (fase === 'intro') atualizaAranhinha(dt);
    else atualizaArena(dt);
    for (const e of ents) atualizaEnt(e, dt);
    atualizaTiros(dt);
    atualizaBalas(dt);
    camera(dt);
    classes();
  };

  function entradas() {
    const I = G.input;
    if (!I) return { ax: 0 };
    const ax = I.axis ? I.axis().x : 0;
    return { ax: Math.abs(ax) < 0.2 ? 0 : ax, salta: I.justPressed('jump'), saltaH: I.isHeld('jump'), fogo: I.justPressed('fire'), trans: I.justPressed('desliza') };
  }

  function classes() {
    classe('ar-pessoa', fase === 'intro' && p.h < 0);
    classe('ar-descansa', p.descansa > 0 || p.trans > 0 && p.h < 0);
    classe('ar-festa', fase === 'festa' || fase === 'passa');
  }

  function camera(dt) {
    let alvo = p.x - vw() * 0.38;
    if (arena) alvo = arena.x0;
    alvo = clamp(alvo, 0, Math.max(0, LEN - vw()));
    camX += (alvo - camX) * Math.min(1, dt * (arena ? 6 : 8));
  }

  /* ---------- o herói ---------- */
  function atualizaHeroi(dt, inp) {
    const H = heroi(), k = pk();
    p.t += dt;
    p.inv = Math.max(0, p.inv - dt); p.cd -= dt; p.atkT = Math.max(0, p.atkT - dt); p.transCd -= dt;
    if (p.trans > 0) { p.trans -= dt; if (p.trans <= 0 && p.h < 0) viraHeroi(); }
    if (p.descansa > 0) {
      p.descansa -= dt; p.vx = 0;
      if (p.descansa <= 0) { p.hp = DIF.HP; p.inv = 2; diz('Já descansei! Vamos!', true); sfx('suit'); }
      return;
    }
    if (p.trans > 0 && p.h < 0) { p.vx = 0; return; }   // a transformar-se pela primeira vez
    if (inp.trans && p.h >= 0 && p.transCd <= 0) troca();
    // andar
    const vel = H.vel || DIF.VEL;
    if (p.dash) {
      p.dash.t -= dt;
      p.x += p.dash.vx * dt; p.y = Math.min(0, p.y + p.dash.vy * dt);
      garrasToca();
      if (p.dash.t <= 0) { p.vx = p.dash.vx * 0.3; p.vy = p.dash.vy * 0.3; p.dash = null; if (p.y < 0) p.noChao = false; }
    } else {
      p.vx += (inp.ax * vel - p.vx) * Math.min(1, dt * DIF.ACEL);
      if (inp.ax) p.dir = sgn(inp.ax);
    }
    p.anda = Math.abs(p.vx) > 30 && p.noChao;
    if (p.anda) p.passo += dt * Math.abs(p.vx) / 32;
    // saltar e voar
    if (inp.salta) {
      if (p.noChao) { p.vy = -(H.salto || DIF.SALTO); p.noChao = false; p.saltos = 1; sfx('hop'); }
      else if (H.id === 'aranha' && p.saltos < 2) { p.vy = -(H.salto || DIF.SALTO) * 0.85; p.saltos = 2; sfx('teia'); fxs.push({ tipo: 'fio', x: p.x, y: p.y - 100, t: 0, T: 0.35 }); }
    }
    p.voa = !!H.voa && !p.noChao && inp.saltaH;
    if (!p.dash) {
      if (p.voa) { p.vy -= DIF.VOO * dt; if (p.vy < -DIF.VOO_MAX) p.vy = -DIF.VOO_MAX; }
      else if (H.voa && !p.noChao && p.vy > 160) p.vy = 160 + (p.vy - 160) * 0.9;   // o Homem de Ferro desce devagar
      p.vy += DIF.GRAV * dt * (p.pisao ? 1.6 : 1);
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    if (p.y < DIF.TETO) { p.y = DIF.TETO; if (p.vy < 0) p.vy = 0; }
    if (p.y >= 0) {
      if (!p.noChao && p.pisao) { p.pisao = false; smash(1.35); }
      p.y = 0; p.vy = 0; p.noChao = true; p.saltos = 0;
    }
    // limites
    let x0 = 40, x1 = LEN - 40;
    if (arena) { x0 = arena.x0 + 30; x1 = arena.x1 - 30; }
    p.x = clamp(p.x, x0, x1);
    if (inp.fogo && p.h >= 0) ataca();
    // apanhar coisas
    for (const it of parts) if (it.apanha && !it.apanhado && Math.abs(it.x - p.x) < 50 && Math.abs(it.y - (p.y - 50)) < 80) apanha(it);
  }

  function viraHeroi() {
    p.h = 0; p.ombro = true; p.inv = 1.5;
    fase = 'joga'; faseT = 0;
    if (aranhinha) aranhinha.estado = 'sobe';
    sfx('suit'); abana(0.3);
    for (let i = 0; i < 40; i++) parts.push({ tipo: 'brilho', x: p.x + rnd(-60, 60), y: p.y - rnd(0, 140), vx: rnd(-200, 200), vy: rnd(-300, 50), t: 0, life: rnd(0.6, 1.2), cor: escolhe(['#ffd60a', '#f72585', '#4cc9f0', '#ffffff']) });
    diz('Agora és um super-herói! És o Homem-Aranha! Carrega no botão da cara para trocar de herói!', true);
    if (G.banner) G.banner('🦸 SUPER-HERÓI! 🔄', 2600);
    atualizaBotoes();
  }

  function troca(n) {
    for (const tp of tiros) if (tp.volta) { tp.morto = true; brilhos(tp.x, tp.y, 6); }
    p.h = n === undefined ? (p.h + 1) % HEROIS.length : n;
    p.trans = 0.5; p.transCd = 0.5; p.dash = null; p.pisao = false; p.atkT = 0;
    stats.trocas++;
    sfx('suit');
    brilhos(p.x, p.y - 70, 18);
    diz(HEROIS[p.h].nome.replace(/^(o|a) /, '') + '!', true);
    atualizaBotoes();
  }

  // o ⚡ mostra o poder do herói e o 🔄 mostra a CARA do próximo herói
  function atualizaBotoes() {
    const bf = btn('btnFire'), bd = btn('btnDesliza');
    if (bf) bf.textContent = p.h >= 0 ? HEROIS[p.h].icone : '⚡';
    if (bd) {
      const prox = p.h < 0 ? 0 : (p.h + 1) % HEROIS.length;
      if (botaoCara !== prox) {
        const url = caraURL(prox);
        if (url) { bd.style.backgroundImage = 'url(' + url + ')'; bd.textContent = ''; }
        else bd.textContent = '🔄';
        botaoCara = prox;
      }
    }
  }
  function caraURL(i) {
    if (caraCache[i]) return caraCache[i];
    if (typeof document === 'undefined' || !D()) return null;
    const cv = document.createElement('canvas'); cv.width = cv.height = 120;
    const c = cv.getContext('2d');
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(60, 60, 60, 0, TAU); c.fill();
    cara(c, HEROIS[i], 60, 64, 46, 0);
    c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('🔄', 98, 100);
    try { caraCache[i] = cv.toDataURL(); } catch (e) { return null; }
    return caraCache[i];
  }

  /* ---------- os poderes ---------- */
  function alvos() { return ents.filter(function (e) { return e.vivo && e.estado !== 'amigo' && e.estado !== 'tonto' && !e.entrando; }); }
  function alvoMira(R) {
    let best = null, bd = 1e9;
    const pc = pCentro();
    for (const e of alvos()) {
      const c = eCentro(e), dx = c.x - pc.x, dy = c.y - pc.y;
      const d = Math.hypot(dx, dy) + (sgn(dx) !== p.dir ? 220 : 0);
      if (Math.hypot(dx, dy) < R && d < bd) { bd = d; best = e; }
    }
    return best;
  }
  function miraPara(e) {
    const pc = { x: p.x, y: p.y - 86 * pk() };
    if (!e) return 0;
    const c = eCentro(e);
    return Math.atan2(-(c.y - pc.y), Math.abs(c.x - pc.x));
  }
  function ataca() {
    if (p.cd > 0 || p.dash) return;
    const H = heroi(), k = pk();
    const alvo = alvoMira(DIF.MIRA_R);
    if (alvo && Math.abs(alvo.x - p.x) > 10) p.dir = sgn(alvo.x - p.x);
    const mao = { x: p.x + p.dir * 30 * k, y: p.y - 86 * k };
    stats.ataques++;
    switch (H.poder) {
      case 'teia': {
        disparaPara(mao, alvo, DIF.TEIA_V, 'teia', DIF.TEIA_DANO);
        p.cd = DIF.TEIA_CD; p.atk = 'mira'; p.atkT = 0.25; p.mira = miraPara(alvo);
        sfx('teia'); break;
      }
      case 'escudo': {
        if (tiros.some(function (tp) { return tp.tipo === 'escudo'; })) return;
        const tp = disparaPara(mao, alvo, DIF.ESCUDO_V, 'escudo', DIF.ESCUDO_DANO);
        tp.volta = true; tp.alc = DIF.ESCUDO_ALC; tp.ida = 0;
        p.cd = 0.25; p.atk = 'mira'; p.atkT = 0.25; p.mira = miraPara(alvo);
        sfx('escudo'); break;
      }
      case 'martelo': {
        if (tiros.some(function (tp) { return tp.tipo === 'martelo'; })) return;
        p.nTrovao++;
        if (p.nTrovao % DIF.TROVAO_CADA === 0 && alvo) {
          trovao(alvo); p.cd = 0.5; p.atk = 'levanta'; p.atkT = 0.45;
        } else {
          const tp = disparaPara(mao, alvo, DIF.MARTELO_V, 'martelo', DIF.MARTELO_DANO);
          tp.volta = true; tp.alc = DIF.MARTELO_ALC; tp.ida = 0;
          p.cd = 0.25; p.atk = 'mira'; p.atkT = 0.25; p.mira = miraPara(alvo);
          sfx('whoosh');
        }
        break;
      }
      case 'repulsor': {
        const fim = alvo && Math.hypot(alvo.x - p.x, alvo.y - p.y) < DIF.REPULSOR_ALC ? eCentro(alvo) : { x: mao.x + p.dir * DIF.REPULSOR_ALC * 0.7, y: mao.y };
        raios.push({ x1: mao.x, y1: mao.y, x2: fim.x, y2: fim.y, t: 0, cor: '#90e0ef', w: 10 });
        if (alvo && Math.hypot(alvo.x - p.x, alvo.y - p.y) < DIF.REPULSOR_ALC) bate(alvo, DIF.REPULSOR_DANO, p.x, 'ZAP!');
        p.cd = DIF.REPULSOR_CD; p.atk = 'mira'; p.atkT = 0.22; p.mira = miraPara(alvo);
        sfx('repulsor'); break;
      }
      case 'smash': {
        if (!p.noChao && p.y < -60) { p.pisao = true; p.vy = Math.max(p.vy, 900); p.atk = 'levanta'; p.atkT = 0.6; p.cd = DIF.SMASH_CD; sfx('whoosh'); }
        else { smash(1); p.cd = DIF.SMASH_CD; p.atk = 'levanta'; p.atkT = 0.3; }
        break;
      }
      case 'garras': {
        let vx = p.dir * DIF.GARRAS_V, vy = 0;
        if (alvo && Math.hypot(alvo.x - p.x, alvo.y - p.y) < 520) {
          const c = eCentro(alvo), dx = c.x - p.x, dy = c.y - (p.y - 50);
          const d = Math.hypot(dx, dy) || 1;
          vx = dx / d * DIF.GARRAS_V; vy = Math.min(0, dy / d * DIF.GARRAS_V);
          if (Math.abs(dx) < 40) vx = p.dir * 300;
        }
        p.dash = { t: DIF.GARRAS_T, vx: vx, vy: vy, hit: {} };
        p.cd = DIF.GARRAS_CD; p.atk = 'garras'; p.atkT = DIF.GARRAS_T + 0.1;
        sfx('ninja'); break;
      }
      case 'arco': {
        p.nSeta++;
        const dourada = p.nSeta % DIF.DOURADA_CADA === 0;
        const tp = disparaPara(mao, alvo, DIF.SETA_V, 'seta', DIF.SETA_DANO * (dourada ? 2 : 1));
        tp.dourada = dourada;
        p.cd = DIF.SETA_CD; p.atk = 'mira'; p.atkT = 0.25; p.mira = miraPara(alvo);
        sfx('arco'); break;
      }
    }
  }
  function disparaPara(de, alvo, v, tipo, dano) {
    let vx = p.dir * v, vy = 0;
    if (alvo) {
      const c = eCentro(alvo), dx = c.x - de.x, dy = c.y - de.y, d = Math.hypot(dx, dy) || 1;
      vx = dx / d * v; vy = dy / d * v;
    }
    const tp = { tipo: tipo, x: de.x, y: de.y, vx: vx, vy: vy, dano: dano, alvo: alvo, t: 0, vida: 1.4, hits: {}, rot: 0 };
    tiros.push(tp);
    return tp;
  }
  function smash(f) {
    const R = DIF.SMASH_R * f;
    fxs.push({ tipo: 'smash', x: p.x, y: 0, t: 0, T: 0.5, R: R });
    sfx('smash'); abana(0.35 * f);
    for (const e of alvos()) if (Math.abs(e.x - p.x) < R && (p.y - e.y) < DIF.SMASH_ALTO * f + 60) bate(e, DIF.SMASH_DANO * f, p.x, 'SMASH!');
  }
  function trovao(alvo) {
    const c = eCentro(alvo);
    fxs.push({ tipo: 'trovao', x: c.x, y: c.y, t: 0, T: 0.4 });
    sfx('trovao'); abana(0.3);
    for (const e of alvos()) if (Math.hypot(e.x - c.x, (e.y - alvo.y)) < 120) bate(e, DIF.TROVAO_DANO, p.x, 'BUM!');
  }
  function garrasToca() {
    for (const e of alvos()) {
      if (p.dash.hit[e.id]) continue;
      const c = eCentro(e);
      if (Math.abs(c.x - p.x) < 70 * e.k + 30 && Math.abs(c.y - (p.y - 60)) < 90 * e.k) { p.dash.hit[e.id] = 1; bate(e, DIF.GARRAS_DANO, p.x, 'ZÁS!'); }
    }
  }

  function atualizaTiros(dt) {
    for (const tp of tiros) {
      tp.t += dt; tp.rot += dt * 14;
      if (tp.volta) {
        // o escudo e o martelo vão e voltam para a mão
        if (!tp.regressa) {
          tp.ida += Math.hypot(tp.vx, tp.vy) * dt;
          if (tp.ida > tp.alc) { tp.regressa = true; tp.hits = {}; }
        } else {
          const m = { x: p.x, y: p.y - 80 * pk() }, dx = m.x - tp.x, dy = m.y - tp.y, d = Math.hypot(dx, dy) || 1;
          const v = Math.hypot(tp.vx, tp.vy);
          tp.vx = dx / d * v; tp.vy = dy / d * v;
          if (d < 40) { tp.morto = true; sfx('pop'); continue; }
        }
      } else if (tp.alvo && tp.alvo.vivo && tp.alvo.estado !== 'amigo' && tp.t < 0.8) {
        // a mira ajuda um bocadinho
        const c = eCentro(tp.alvo), dx = c.x - tp.x, dy = c.y - tp.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(tp.vx, tp.vy);
        tp.vx += (dx / d * v - tp.vx) * Math.min(1, dt * 5); tp.vy += (dy / d * v - tp.vy) * Math.min(1, dt * 5);
      }
      tp.x += tp.vx * dt; tp.y += tp.vy * dt;
      if (!tp.volta && (tp.t > tp.vida || tp.y > 10)) { tp.morto = true; continue; }
      if (tp.volta && tp.t > 3) { tp.morto = true; continue; }
      for (const e of alvos()) {
        if (tp.hits[e.id]) continue;
        const c = eCentro(e);
        if (Math.abs(c.x - tp.x) < 32 * e.k + 10 && Math.abs(c.y - tp.y) < 62 * e.k) {
          tp.hits[e.id] = 1;
          const txt = { teia: 'TCHAC!', escudo: 'TUM!', martelo: 'PUM!', seta: tp.dourada ? 'UAU!' : 'TOC!' }[tp.tipo];
          bate(e, tp.dano, tp.x - tp.vx * 0.05, txt);
          if (tp.tipo === 'teia') { e.lento = DIF.TEIA_LENTO; e.teia = 1.2; }
          if (!tp.volta) { tp.morto = true; break; }
        }
      }
    }
    tiros = tiros.filter(function (tp) { return !tp.morto; });
  }

  /* ---------- acertar nos maus: ficam tontos e depois amigos ---------- */
  function bate(e, dano, deX, txt) {
    if (e.estado === 'amigo' || e.estado === 'tonto') return;
    e.tont += dano; e.flash = 0.15;
    if (!e.M.chefe) { e.vx += sgn(e.x - deX) * 170; if (e.estado === 'prepara' && Math.random() < 0.35) { e.estado = 'anda'; e.atkCd = rnd(0.8, 1.4); } }
    if (txt) texto(txt, e.x + rnd(-20, 20), e.y - 130 * e.k);
    sfx(e.M.chefe ? 'kick' : 'pop');
    if (e.tont >= e.need) ficaTonto(e);
  }
  function ficaTonto(e) {
    e.estado = 'tonto'; e.tontoT = DIF.TONTO_T * (e.M.chefe ? 1.6 : 1); e.vx = 0;
    sfx('giggle');
    if (e.M.chefe) {
      diz(e.M.nome.replace(/^o /, 'O ') + ' está tonto!', true);
      // os ajudantes do chefe também ficam amigos
      for (const o of ents) if (o !== e && o.vivo && o.estado !== 'amigo' && o.estado !== 'tonto') { o.estado = 'tonto'; o.tontoT = DIF.TONTO_T + rnd(0, 0.6); }
    }
  }
  function ficaAmigo(e) {
    e.estado = 'amigo'; e.amigoT = 0; e.vx = 0;
    stats.amigos++;
    amigosTodos.push(e.tipo);
    estrelas(e.M.chefe ? 5 : 1);
    sfx('heart');
    e.balao = { txt: e.M.chefe ? FALA_CHEFE[e.tipo] : escolhe(FALA_AMIGO), t: 2.2 };
    for (let i = 0; i < 10; i++) parts.push({ tipo: 'coracao', x: e.x + rnd(-30, 30), y: e.y - 80 * e.k - rnd(0, 40), vx: rnd(-60, 60), vy: rnd(-180, -60), t: 0, life: rnd(0.8, 1.3), cor: '#ff5d8f' });
    // às vezes deixa um coração para apanhar
    if (p.hp < DIF.HP && (Math.random() < DIF.AMIGO_CORACAO || e.M.chefe)) parts.push({ tipo: 'item', apanha: 'coracao', x: e.x, y: -30, vx: 0, vy: 0, t: 0, life: 12 });
    if (e.M.chefe) {
      diz(FALA_CHEFE[e.tipo] + ' Vamos!', true);
      for (let i = 0; i < 50; i++) parts.push({ tipo: 'confete', x: e.x + rnd(-200, 200), y: -rnd(250, 450), vx: rnd(-80, 80), vy: rnd(-50, 120), t: 0, life: rnd(1.5, 2.5), cor: escolhe(['#f72585', '#ffd60a', '#4cc9f0', '#80ed99', '#ff9f1c']) });
    }
  }
  function apanha(it) {
    it.apanhado = true; it.t = it.life;
    if (it.apanha === 'coracao') { p.hp = Math.min(DIF.HP, p.hp + 1); sfx('heart'); texto('❤️', p.x, p.y - 150, '#ff5d8f'); }
  }

  /* ---------- quando acertam no herói ---------- */
  function acertaHeroi(deX, forca) {
    if (p.inv > 0 || p.descansa > 0 || p.trans > 0 || fase !== 'joga') return false;
    p.hp -= 1; p.inv = DIF.INVUL; stats.toques++;
    p.vx = sgn(p.x - deX) * DIF.EMPURRA * (forca || 1); p.dash = null;
    if (p.noChao) { p.vy = -380; p.noChao = false; }
    sfx('boing'); abana(0.2);
    texto('Ui!', p.x, p.y - 150 * pk(), '#4361ee');
    if (p.hp <= 0) descansa();
    return true;
  }
  function descansa() {
    p.hp = 0; p.descansa = DIF.DESCANSA; p.vx = 0; p.vy = 0; p.y = 0; p.noChao = true; p.pisao = false;
    stats.descansos++;
    balas = [];
    for (const e of ents) if (e.estado === 'prepara' || e.estado === 'ataca') { e.estado = 'anda'; e.atkCd = rnd(2.5, 3.5); }
    for (const e of ents) e.atkCd = Math.max(e.atkCd, DIF.DESCANSA + rnd(0.6, 1.4));
    diz('Estou cansado. Vou descansar um bocadinho.', true);
    sfx('uuu');
  }
  // o escudo do Capitão na mão para os tiros que vêm da frente
  function bloqueia(b) {
    if (heroi().poder !== 'escudo' || tiros.some(function (tp) { return tp.tipo === 'escudo'; }) || p.descansa > 0) return false;
    return sgn(b.x - p.x) === p.dir;
  }

  /* =====================================================================
     A ARANHA MÁGICA (o princípio)
     ===================================================================== */
  function atualizaAranhinha(dt) {
    const a = aranhinha;
    a.t += dt;
    if (a.estado === 'pendura') {
      a.y = -300 + Math.sin(a.t * 2) * 8;
      if (Math.abs(p.x - a.x) < 130 || a.t > 9) { a.estado = 'desce'; a.t = 0; a.x0 = a.x; a.y0 = a.y; diz('Pica!', true); }
      else if (a.t > 4 && Math.floor(a.t) % 4 === 0 && falaT <= 0) diz('Vai ter com a aranha! Anda para a frente!');
    } else if (a.estado === 'desce') {
      const f = clamp(a.t / 0.7, 0, 1), alvoX = p.x - p.dir * 4, alvoY = p.y - 92;
      a.x = a.x0 + (alvoX - a.x0) * f; a.y = a.y0 + (alvoY - a.y0) * f - Math.sin(f * Math.PI) * 60;
      p.vx *= 0.8;
      if (f >= 1) {
        a.estado = 'pica'; a.t = 0;
        sfx('pop'); sfx('star');
        texto('Pica!', p.x, p.y - 160, '#9d4edd');
        for (let i = 0; i < 26; i++) parts.push({ tipo: 'brilho', x: p.x, y: p.y - 90, vx: rnd(-220, 220), vy: rnd(-260, 120), t: 0, life: rnd(0.5, 1), cor: escolhe(['#ffd60a', '#f72585', '#4cc9f0']) });
        p.trans = 1.4;   // brilha, roda e vira super-herói
      }
    } else if (a.estado === 'pica') {
      a.x = p.x - p.dir * 4; a.y = p.y - 92;
    } else if (a.estado === 'sobe') {
      a.x = p.x - p.dir * 10; a.y = p.y - 96 * pk();   // fica no ombro
    }
  }

  /* =====================================================================
     AS LUTAS
     ===================================================================== */
  function atualizaArena(dt) {
    if (!arena) {
      const prox = ondaI + 1;
      if (prox < ondasX.length && p.x > ondasX[prox]) abreArena(prox, false);
      else if (prox === ondasX.length && p.x > chefeX) abreArena(prox, true);
      return;
    }
    // os maus vão entrando
    if (fila.length) {
      fila[0].t -= dt;
      if (fila[0].t <= 0) nasce(fila.shift());
    }
    if (!fila.length && arena.membros.length && arena.membros.every(function (e) { return e.estado === 'amigo'; })) fechaArena();
  }
  function abreArena(i, chefe) {
    ondaI = i;
    const W = Math.min(vw(), 1150);
    const x0 = clamp(p.x - W * 0.4, 0, LEN - W);
    arena = { i: i, x0: x0, x1: x0 + W, chefe: chefe, membros: [] };
    const lista = chefe ? [Z().chefe].concat(Z().ajuda) : Z().ondas[i];
    fila = lista.map(function (tipo, k) { return { tipo: tipo, t: k === 0 ? 0.4 : 0.9, lado: k % 2 ? -1 : 1 }; });
    if (chefe) { diz(Z().fala, true); sfx('roar'); }
    else sfx('whistle');
  }
  function nasce(f) {
    const M = MAUS[f.tipo];
    const lado = f.lado;
    const x = lado > 0 ? arena.x1 + 60 : arena.x0 - 60;
    const need = (M.chefe ? DIF.CHEFE_NEED[f.tipo] : M.need) * forte();
    const e = { id: nId++, tipo: f.tipo, M: M, x: x, y: M.voa ? -rnd(M.altura[0], M.altura[1]) : 0, vx: 0, vy: 0, dir: -lado, k: M.k || 1,
      need: need, tont: 0, estado: 'anda', atkCd: rnd(1.2, 2.2), t: rnd(0, 5), passo: 0, lento: 0, teia: 0, flash: 0, entrando: true,
      alt: M.voa ? rnd(M.altura[0], M.altura[1]) : 0, pele: escolhe(PELES), vivo: true, balao: null };
    if (M.chefe) { chefeRef = e; e.atkCd = 1.6; }
    ents.push(e); arena.membros.push(e);
  }
  function fechaArena() {
    const foiChefe = arena.chefe;
    arena = null;
    if (foiChefe) {
      fase = 'passa'; faseT = 0;
      tempos.push(Math.round(tZona));
      stats.porZona.push({ zona: Z().id, t: Math.round(tZona) });
      sfx('tada');
      if (G.banner) G.banner(zona + 1 < ZONAS.length ? '⭐ ' + ZONAS[zona + 1].icone + ' ▶' : '🎉 FESTA! 🎉', 2000);
    } else {
      vamosT = 3; sfx('star'); diz('Todos amigos! Vamos!');
    }
  }
  function atacantes() {
    let n = 0;
    for (const e of ents) if (e.vivo && (e.estado === 'prepara' || e.estado === 'ataca')) n++;
    return n;
  }

  function atualizaEnt(e, dt) {
    if (!e.vivo) return;
    const M = e.M;
    e.t += dt; e.flash = Math.max(0, e.flash - dt); e.lento = Math.max(0, e.lento - dt); e.teia = Math.max(0, e.teia - dt);
    if (e.balao) { e.balao.t -= dt; if (e.balao.t <= 0) e.balao = null; }
    if (e.estado === 'amigo') {
      e.amigoT += dt;
      e.vx *= 0.9; e.x += e.vx * dt;
      if (M.voa) e.y += (-60 - e.y) * Math.min(1, dt * 2);   // os amigos que voam descem para perto do chão
      if (Math.abs(p.x - e.x) > 20) e.dir = sgn(p.x - e.x);
      if (!e.balao && Math.random() < dt / 7) e.balao = { txt: escolhe(['❤️', 'Olá!', 'Amigos!', '👋']), t: 1.4 };
      return;
    }
    if (e.estado === 'tonto') {
      e.tontoT -= dt; e.vx *= 0.85; e.x += e.vx * dt;
      if (M.voa) e.y += (-40 - e.y) * Math.min(1, dt * 2.5);
      if (e.tontoT <= 0) ficaAmigo(e);
      return;
    }
    const lento = e.lento > 0 ? 0.45 : 1;
    const vel = M.vel * lento * (1 + (ronda - 1) * 0.08);
    const dx = p.x - e.x, adx = Math.abs(dx);
    // a entrar na arena
    if (e.entrando) {
      e.dir = sgn(dx);
      e.x += e.dir * vel * dt;
      if (e.x > arena.x0 + 40 && e.x < arena.x1 - 40) e.entrando = false;
      if (M.voa) e.y += (-e.alt - e.y) * Math.min(1, dt * 2);
      e.passo += dt * 8;
      return;
    }
    if (e.estado === 'anda') {
      if (adx > 10) e.dir = sgn(dx);
      let want = 0;
      if (adx > M.dist[1]) want = sgn(dx);
      else if (adx < M.dist[0]) want = -sgn(dx);
      if (p.descansa > 0) want = adx < 260 ? -sgn(dx) : 0;
      e.vx += (want * vel - e.vx) * Math.min(1, dt * 5);
      if (M.voa) e.y += (-e.alt + Math.sin(e.t * 2) * 20 - e.y) * Math.min(1, dt * 2);
      e.atkCd -= dt * lento;
      if (e.atkCd <= 0 && p.descansa <= 0 && atacantes() < DIF.ATAQUE_MAX && e.x > camX && e.x < camX + vw()) comecaAtaque(e);
    } else if (e.estado === 'prepara') {
      e.vx *= 0.8; e.prep -= dt * lento;
      if (e.atk !== 'investida') e.dir = sgn(dx) || e.dir;
      if (e.prep <= 0) fazAtaque(e);
    } else if (e.estado === 'ataca') {
      e.atT -= dt;
      if (e.atk === 'investida' || e.atk === 'soco') {
        if (!e.acertou && Math.abs(p.x - e.x) < (e.atk === 'soco' ? DIF.ALCANCE_SOCO : 80) * e.k && p.y > -90 * (e.atk === 'soco' ? 1.3 : 1)) { e.acertou = true; acertaHeroi(e.x, e.atk === 'investida' ? 1.5 : 1); }
      }
      if (e.atk === 'cauda' && !e.acertou && e.atT < 0.25 && Math.abs(p.x - e.x) < 200 && p.y > -70 && sgn(p.x - e.x) === e.dir) { e.acertou = true; acertaHeroi(e.x, 1.3); }
      if (e.atT <= 0) { e.estado = 'anda'; e.vx *= 0.3; e.atkCd = rnd(M.cd[0], M.cd[1]) / forte(); }
    }
    e.x += e.vx * dt;
    if (arena && !e.entrando) e.x = clamp(e.x, arena.x0 + 40 + 30 * e.k, arena.x1 - 70 - 30 * e.k);   // longe das bordas (e dos botões)
    if (!M.voa) e.y = 0;
    if (Math.abs(e.vx) > 20) e.passo += dt * Math.abs(e.vx) / 30;
  }
  function comecaAtaque(e) {
    const M = e.M, adx = Math.abs(p.x - e.x);
    let atk = escolhe(M.ataques);
    if (atk === 'soco' && adx > 200) atk = 'bola';
    if (atk === 'bola' && adx < 90) atk = 'soco';
    e.atk = atk; e.estado = 'prepara'; e.prep = DIF.AVISO * (M.chefe ? 1.1 : 1); e.acertou = false;
  }
  function fazAtaque(e) {
    const M = e.M, k = e.k;
    const mao = { x: e.x + e.dir * 28 * k, y: e.y - 86 * k };
    e.estado = 'ataca'; e.atT = 0.35;
    switch (e.atk) {
      case 'soco': e.vx = e.dir * 320; e.atT = 0.25; sfx('kick'); break;
      case 'bola': {
        const tx = p.x, ty = p.y - 50, T = clamp(Math.abs(tx - mao.x) / DIF.BOLA_V, 0.45, 1.3), g = 900;
        balas.push({ tipo: 'bola', x: mao.x, y: mao.y, vx: (tx - mao.x) / T, vy: (ty - mao.y) / T - 0.5 * g * T, g: g, r: 14, t: 0, cor: escolhe(['#f72585', '#ffd60a', '#4cc9f0']) });
        sfx('pop'); break;
      }
      case 'laser': case 'raio': {
        const c = pCentro(), dx = c.x - mao.x, dy = c.y - mao.y, d = Math.hypot(dx, dy) || 1, v = e.atk === 'raio' ? DIF.LASER_V * 1.15 : DIF.LASER_V;
        balas.push({ tipo: e.atk, x: mao.x, y: mao.y, vx: dx / d * v, vy: dy / d * v, g: 0, r: e.atk === 'raio' ? 18 : 10, t: 0 });
        sfx('zap'); break;
      }
      case 'cauda': e.atT = 0.45; sfx('whoosh'); fxs.push({ tipo: 'cauda', x: e.x, y: 0, dir: e.dir, t: 0, T: 0.45, k: k }); break;
      case 'investida': e.vx = e.dir * 700 * (1 + (ronda - 1) * 0.05); e.atT = 0.65; sfx('roar'); break;
      case 'pisao': case 'onda': {
        abana(0.25); sfx(e.atk === 'onda' ? 'trovao' : 'smash');
        const lados = e.atk === 'pisao' ? [-1, 1] : [sgn(p.x - e.x)];
        for (const s of lados) balas.push({ tipo: 'onda', x: e.x + s * 50 * k, y: -6, vx: s * 430, vy: 0, g: 0, r: 26, t: 0, vida: 2.4, roxa: e.atk === 'onda' });
        e.atT = 0.4; break;
      }
      case 'abobora': {
        const tx = p.x + p.vx * 0.4, T = 1.0, g = 700;
        balas.push({ tipo: 'abobora', x: mao.x, y: mao.y, vx: (tx - mao.x) / T, vy: (-10 - mao.y) / T - 0.5 * g * T, g: g, r: 16, t: 0 });
        sfx('pop'); break;
      }
    }
  }

  function atualizaBalas(dt) {
    const pc = pCentro(), k = pk();
    for (const b of balas) {
      b.t += dt;
      b.vy += (b.g || 0) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.tipo === 'onda') {
        if (b.t > b.vida) { b.morto = true; continue; }
        if (Math.abs(b.x - p.x) < 34 && p.y > -48) { if (acertaHeroi(b.x)) b.morto = true; }
        continue;
      }
      if (b.tipo === 'abobora' && b.y >= -8) {
        b.morto = true; sfx('balao');
        for (let i = 0; i < 22; i++) parts.push({ tipo: 'confete', x: b.x, y: -10, vx: rnd(-220, 220), vy: rnd(-380, -120), t: 0, life: rnd(0.6, 1.1), cor: escolhe(['#f72585', '#ffd60a', '#80ed99', '#ff9f1c']) });
        if (Math.abs(b.x - p.x) < 95 && p.y > -110) acertaHeroi(b.x);
        continue;
      }
      if (b.y > 5 || b.t > 4 || b.x < camX - 300 || b.x > camX + vw() + 300) { b.morto = true; continue; }
      if (Math.abs(b.x - pc.x) < b.r + 22 * k && Math.abs(b.y - pc.y) < b.r + 58 * k) {
        b.morto = true;
        if (bloqueia(b)) { sfx('escudo'); texto('TUM!', b.x, b.y - 20, '#1d4e89'); brilhos(b.x, b.y, 6); }
        else acertaHeroi(b.x);
      }
    }
    balas = balas.filter(function (b) { return !b.morto; });
  }

  function brilhos(x, y, n) { for (let i = 0; i < n; i++) parts.push({ tipo: 'brilho', x: x, y: y, vx: rnd(-180, 180), vy: rnd(-200, 80), t: 0, life: rnd(0.4, 0.8), cor: escolhe(['#ffd60a', '#ffffff', '#4cc9f0']) }); }
  function atualizaParts(dt) {
    for (const q of parts) {
      q.t += dt;
      if (q.tipo === 'item') { q.y = -30 + Math.sin(q.t * 4) * 6; continue; }
      q.vy += (q.tipo === 'confete' ? 240 : (q.tipo === 'coracao' ? -40 : 300)) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.tipo === 'confete' && q.y > 0) { q.y = 0; q.vy = 0; q.vx *= 0.8; }
    }
    parts = parts.filter(function (q) { return q.t < q.life; });
  }

  /* =====================================================================
     O PILOTO AUTOMÁTICO (para medir a dificuldade)
     ===================================================================== */
  function autopiloto(dt) {
    const inp = { ax: 0, salta: false, saltaH: false, fogo: false, trans: false };
    if (p.descansa > 0) return inp;
    PI.cad -= dt; PI.troca -= dt; PI.salto -= dt;
    if (fase === 'intro') { inp.ax = 1; return inp; }
    const H = heroi();
    const alvo = alvoMira(4000);
    // desviar: tiros a chegar, ondas no chão, investidas, caudas e socos
    let perigo = false;
    for (const b of balas) {
      const vem = sgn(p.x - b.x) === sgn(b.vx) || Math.abs(b.vx) < 1;
      if (vem && Math.abs(b.x - p.x) < (b.tipo === 'onda' ? 150 : 170) && (b.tipo !== 'onda' || p.noChao)) perigo = true;
    }
    for (const e of ents) if ((e.estado === 'prepara' && e.prep < 0.25 || e.estado === 'ataca') && ['soco', 'investida', 'cauda'].indexOf(e.atk) >= 0 && Math.abs(e.x - p.x) < 260) perigo = true;
    if (perigo && p.noChao && PI.salto <= 0) {
      PI.salto = 0.5;
      if (Math.random() > DIF.PILOTO_FALHA) inp.salta = true;
    }
    if (alvo) {
      const dx = alvo.x - p.x, perto = H.poder === 'smash' || H.poder === 'garras';
      const want = perto ? (alvo.M.voa && H.poder === 'smash' ? 60 : 140) : 330;
      if (Math.abs(dx) > want + 50) inp.ax = sgn(dx);
      else if (!perto && Math.abs(dx) < want - 120) inp.ax = -sgn(dx);
      if (H.voa && alvo.M.voa) { inp.saltaH = true; if (p.noChao) inp.salta = true; }
      if (H.poder === 'smash' && alvo.M.voa && Math.abs(dx) < 120 && p.noChao) inp.salta = true;
      if (PI.cad <= 0 && Math.abs(dx) < (perto ? 360 : DIF.MIRA_R)) { inp.fogo = true; PI.cad = 0.18 + Math.random() * 0.25; }
    } else if (!arena || fila.length === 0) inp.ax = 1;
    if (PI.troca <= 0 && p.h >= 0) { inp.trans = true; PI.troca = rnd(DIF.PILOTO_TROCA[0], DIF.PILOTO_TROCA[1]); }
    return inp;
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    if (G.real) G.real.segue(camX * vscale(), 0);      // as texturas do chão andam com o mundo
    if (!p || !D()) return;
    const vs = vscale(), W = vw(), H = vh(), chao = chaoY();
    c.save(); c.scale(vs, vs);
    if (fase === 'festa') { desenhaFesta(c, W, H, t); c.restore(); return; }
    fundo(c, W, H, chao, t);
    c.save(); c.translate(-camX, chao);
    chaoZona(c, W, H - chao, t);
    if (arena) muros(c, t);
    if (aranhinha && fase === 'intro') {
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5;
      if (aranhinha.estado === 'pendura') { c.beginPath(); c.moveTo(aranhinha.x, -330); c.lineTo(aranhinha.x, aranhinha.y - 12); c.stroke(); }
      if (aranhinha.estado !== 'pica') desenhaAranha(c, aranhinha.x, aranhinha.y, 1, t, aranhinha.estado === 'pendura' ? 'Olá!' : null);
    }
    for (const e of ents) if (e.vivo && e.estado === 'amigo') desenhaMau(c, e, t);
    for (const e of ents) if (e.vivo && e.estado !== 'amigo') desenhaMau(c, e, t);
    for (const f of fxs) desenhaFx(c, f, t);
    desenhaHeroi(c, t);
    if (aranhinha && fase === 'intro' && aranhinha.estado === 'pica') desenhaAranha(c, aranhinha.x, aranhinha.y, 0.55, t, null);
    for (const tp of tiros) desenhaTiro(c, tp, t);
    for (const b of balas) desenhaBala(c, b, t);
    for (const r of raios) {
      c.globalAlpha = 1 - r.t / 0.18;
      c.strokeStyle = r.cor; c.lineWidth = r.w; c.lineCap = 'round';
      c.beginPath(); c.moveTo(r.x1, r.y1); c.lineTo(r.x2, r.y2); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = r.w * 0.35; c.stroke();
      c.globalAlpha = 1;
    }
    desenhaParts(c, t);
    for (const e of ents) if (e.balao && e.vivo) balao(c, e.x, e.y - 150 * e.k - 10, e.balao.txt);
    for (const tx of textos) {
      c.globalAlpha = Math.min(1, (tx.life - tx.age) * 2.5);
      G.gfx.label(c, tx.t, tx.x, tx.y - tx.age * 50, 26, tx.cor, 'center');
    }
    c.globalAlpha = 1;
    c.restore();
    if (vamosT > 0 && !arena && fase === 'joga') G.gfx.label(c, '▶ ▶', W - 110 + Math.sin(t * 6) * 10, chao - 220, 44, '#e63946', 'center');
    if (fase === 'intro' && aranhinha && aranhinha.estado === 'pendura' && aranhinha.x - camX > W - 40) G.gfx.label(c, '🕷️ ▶', W - 90 + Math.sin(t * 6) * 8, chao - 220, 40, '#9d4edd', 'center');
    if (fase === 'passa') { c.fillStyle = 'rgba(255,255,255,' + clamp((faseT - 1.2) / 1, 0, 1).toFixed(2) + ')'; c.fillRect(0, 0, W, H); }
    c.restore();
    hud(c, t);
  };

  /* ---------- o cenário ---------- */
  function fundo(c, W, H, chao, t) {
    const d = Z();
    const g = c.createLinearGradient(0, 0, 0, chao);
    g.addColorStop(0, d.ceu[0]); g.addColorStop(1, d.ceu[1]);
    c.fillStyle = g; c.fillRect(-2, -2, W + 4, H + 4);
    if (d.noite) {
      for (let i = 0; i < 40; i++) {
        c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(h01(i) * W, h01(i + 9) * chao * 0.6, 1.5 + h01(i + 3) * 1.5, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#fefae0'; c.beginPath(); c.arc(W * 0.8, chao * 0.18, 34, 0, TAU); c.fill();
      c.fillStyle = d.ceu[0]; c.beginPath(); c.arc(W * 0.8 + 14, chao * 0.18 - 8, 30, 0, TAU); c.fill();
    } else {
      G.gfx.sun(c, W * 0.82, chao * 0.18, d.tarde ? 44 : 36, t);
      for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((h01(i) * 1600 - camX * 0.1) % (W + 300) + W + 300) % (W + 300) - 150, chao * (0.12 + h01(i + 4) * 0.2), 0.8 + h01(i + 5) * 0.5, 0.8);
    }
    const px = camX * 0.3;
    if (d.id === 'parque') {
      // colinas e árvores lá longe
      c.fillStyle = d.longe;
      c.beginPath(); c.moveTo(-10, chao);
      for (let x = -10; x <= W + 20; x += 20) c.lineTo(x, chao - 70 - Math.sin((x + px) / 160) * 30 - Math.sin((x + px) / 70) * 10);
      c.lineTo(W + 20, chao); c.closePath(); c.fill();
      return;
    }
    // a cidade lá longe
    c.fillStyle = d.longe;
    for (let i = -1; i < W / 70 + 2; i++) {
      const n = Math.floor(px / 70) + i;
      const x = n * 70 - px, h = 120 + h01(n * 3.1) * 200;
      c.fillRect(x, chao - h - 10, 64, h + 10);
      if (d.noite || d.tarde) {
        c.fillStyle = d.noite ? 'rgba(255,224,102,.55)' : 'rgba(255,255,255,.25)';
        for (let yy = chao - h + 10; yy < chao - 30; yy += 26) for (let xx = 10; xx < 56; xx += 18) if (h01(n * 7 + yy + xx) < 0.5) c.fillRect(x + xx, yy, 8, 12);
        c.fillStyle = d.longe;
      }
    }
    if (d.id === 'ponte') {
      // o rio por baixo da ponte, lá longe
      c.fillStyle = '#1b3a6b'; c.fillRect(-2, chao - 40, W + 4, 40);
    }
  }

  function chaoZona(c, W, baixo, t) {
    const d = Z(), x0 = camX - 60, w = W + 120;
    c.fillStyle = d.chao; c.fillRect(x0, 0, w, baixo + 10);
    c.fillStyle = d.chao2; c.fillRect(x0, 0, w, 10);
    if (d.id === 'parque') {
      // árvores, bancos e flores
      for (let i = Math.floor(camX / 380) - 1; i < (camX + W) / 380 + 1; i++) {
        const x = i * 380 + 120;
        if (i < 0) continue;
        arvore(c, x + 60 + h01(i) * 60, 0.9 + h01(i + 2) * 0.3);
        if (i % 2) banco(c, x + 240);
        for (let f = 0; f < 4; f++) { c.fillStyle = escolhe2(['#f72585', '#ffd60a', '#ffffff', '#ff9f1c'], i * 4 + f); c.beginPath(); c.arc(x + f * 40 + 30, 22 + (f % 2) * 10, 4, 0, TAU); c.fill(); }
      }
      if (fase === 'intro' || camX < DIF.ARVORE_X + 400) arvore(c, DIF.ARVORE_X - 60, 1.35, true);
    } else if (d.id === 'cidade') {
      c.fillStyle = '#ced4da'; c.fillRect(x0, -18, w, 18);
      for (let i = Math.floor(camX / 520) - 1; i < (camX + W) / 520 + 1; i++) {
        const x = i * 520; if (i < 0) continue;
        predio(c, x + 20, 380 + h01(i) * 140, 300, escolhe2(['#e9c46a', '#f4a261', '#90be6d', '#a8dadc', '#e5989b'], i));
        candeeiro(c, x + 400, t);
      }
      c.fillStyle = '#ffffff'; for (let x = Math.floor(x0 / 120) * 120; x < x0 + w; x += 120) c.fillRect(x, 50, 60, 8);
    } else if (d.id === 'telhados') {
      for (let i = Math.floor(camX / 460) - 1; i < (camX + W) / 460 + 1; i++) {
        const x = i * 460; if (i < 0) continue;
        c.fillStyle = '#7f5539'; c.fillRect(x + 60, -90, 44, 90); c.fillStyle = '#582f0e'; c.fillRect(x + 54, -98, 56, 12);   // a chaminé
        // o depósito da água
        c.fillStyle = '#b08968'; c.fillRect(x + 260, -150, 90, 90); c.strokeStyle = '#582f0e'; c.lineWidth = 3; c.strokeRect(x + 260, -150, 90, 90);
        c.beginPath(); c.moveTo(x + 250, -150); c.lineTo(x + 305, -190); c.lineTo(x + 360, -150); c.closePath(); c.fillStyle = '#7f5539'; c.fill();
        c.strokeStyle = '#582f0e'; c.beginPath(); c.moveTo(x + 270, -60); c.lineTo(x + 270, 0); c.moveTo(x + 340, -60); c.lineTo(x + 340, 0); c.stroke();
      }
      c.fillStyle = '#b08968'; c.fillRect(x0, 0, w, 6);
    } else if (d.id === 'ponte') {
      // os cabos e as torres da ponte
      for (let i = Math.floor(camX / 900) - 1; i < (camX + W) / 900 + 1; i++) {
        const x = i * 900 + 300; if (i < 0) continue;
        c.fillStyle = '#c1121f'; c.fillRect(x - 20, -460, 40, 460); c.fillRect(x - 40, -440, 80, 20); c.fillRect(x - 40, -300, 80, 16);
        c.strokeStyle = '#e63946'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(x, -430); c.quadraticCurveTo(x + 450, -40, x + 900, -430); c.stroke();
        c.lineWidth = 2;
        for (let k = 1; k < 12; k++) { const fk = k / 12, yc = -430 + 1560 * fk * (1 - fk) * 0.98; c.beginPath(); c.moveTo(x + k * 75, yc); c.lineTo(x + k * 75, -14); c.stroke(); }
      }
      c.fillStyle = '#adb5bd'; c.fillRect(x0, -14, w, 14);
      c.fillStyle = 'rgba(255,214,10,.8)'; for (let x = Math.floor(x0 / 140) * 140; x < x0 + w; x += 140) c.fillRect(x, 50, 70, 7);
    }
  }
  function escolhe2(l, n) { return l[Math.floor(h01(n) * l.length)]; }
  function arvore(c, x, s, grande) {
    c.save(); c.translate(x, 0); c.scale(s, s);
    c.fillStyle = '#8d5524'; c.fillRect(-12, -150, 24, 150);
    if (grande) { c.fillRect(0, -250, 14, 110); c.save(); c.translate(10, -240); c.rotate(-0.25); c.fillRect(0, -6, 110, 12); c.restore(); }
    c.fillStyle = '#2d6a4f';
    for (const [dx, dy, r] of [[-40, -170, 50], [40, -175, 52], [0, -220, 60], [-10, -150, 40]]) { c.beginPath(); c.arc(dx, dy - (grande ? 40 : 0), r, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(-14, -250 - (grande ? 40 : 0), 24, 0, TAU); c.fill();
    c.restore();
  }
  function banco(c, x) {
    c.fillStyle = '#8d5524'; c.fillRect(x - 50, -38, 100, 9); c.fillRect(x - 50, -62, 100, 8);
    c.fillStyle = '#495057'; c.fillRect(x - 44, -38, 6, 38); c.fillRect(x + 38, -38, 6, 38);
  }
  function predio(c, x, h, w, cor) {
    c.fillStyle = cor; c.fillRect(x, -h - 18, w, h);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.strokeRect(x, -h - 18, w, h);
    c.fillStyle = 'rgba(255,255,255,.65)';
    for (let yy = -h + 10; yy < -90; yy += 70) for (let xx = 30; xx < w - 40; xx += 70) c.fillRect(x + xx, yy, 36, 44);
    c.fillStyle = '#6c4f3d'; c.fillRect(x + w / 2 - 26, -96, 52, 78);
  }
  function candeeiro(c, x, t) {
    c.fillStyle = '#343a40'; c.fillRect(x - 4, -200, 8, 182);
    c.fillStyle = Z().noite ? '#ffd166' : '#e9ecef'; c.beginPath(); c.arc(x, -206, 12, 0, TAU); c.fill();
  }
  function muros(c, t) {
    for (const x of [arena.x0 + 6, arena.x1 - 6]) {
      c.globalAlpha = 0.55 + Math.sin(t * 5) * 0.15;
      c.fillStyle = '#ffd60a';
      for (let i = 0; i < 6; i++) { c.save(); c.translate(x, -30 - i * 60); c.rotate(t * 2 + i); G.gfx.star(c, 0, 0, 12, '#ffd60a', 0); c.restore(); }
      c.globalAlpha = 1;
    }
  }

  /* ---------- a aranha mágica (original: redondinha, roxa e brilhante) ---------- */
  function desenhaAranha(c, x, y, s, t, fala) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const brilho = 0.35 + Math.sin(t * 4) * 0.15;
    c.fillStyle = 'rgba(255,214,10,' + brilho.toFixed(2) + ')'; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill();
    // as oito patinhas
    c.strokeStyle = '#3c096c'; c.lineWidth = 3.5; c.lineCap = 'round';
    for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) {
      const a = -0.6 + i * 0.4, ab = Math.sin(t * 8 + i) * 0.15;
      c.beginPath(); c.moveTo(s2 * 8, 2);
      c.quadraticCurveTo(s2 * (22 + i * 2), -12 + i * 6 + ab * 20, s2 * (30 + i * 2), 6 + i * 6 + a * 4);
      c.stroke();
    }
    c.fillStyle = '#7b2cbf'; c.strokeStyle = '#3c096c'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 8, 16, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#9d4edd'; c.beginPath(); c.arc(0, -8, 13, 0, TAU); c.fill(); c.stroke();
    G.gfx.star(c, 0, 10, 6, '#ffd60a', t);
    // olhos grandes, simpáticos
    for (const ex of [-5, 5]) {
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex, -10, 5, 0, TAU); c.fill();
      c.fillStyle = '#22223b'; c.beginPath(); c.arc(ex + 1, -9, 2.6, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex + 2, -10.5, 1, 0, TAU); c.fill();
    }
    c.fillStyle = '#ff8fab'; c.beginPath(); c.arc(-9, -3, 2.5, 0, TAU); c.arc(9, -3, 2.5, 0, TAU); c.fill();
    c.strokeStyle = '#22223b'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -5, 4, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
    if (fala) balao(c, x, y - 40 * s, fala);
  }

  /* ---------- os bonecos ---------- */
  // os acessórios que o desenho das pessoas não tem: o cabelo do menino, a máscara do Gavião,
  // as máscaras e os gorros dos capangas e os olhos azuis dos robôs amigos
  const HX = 3, HY = -104, HR = 14;
  function extrasAtras(c, id, o) {
    if (id === 'gaviao') {
      c.save(); c.translate(-12, -84); c.rotate(-0.35);
      c.fillStyle = '#5a189a'; c.strokeStyle = D().CONTORNO; c.lineWidth = 2;
      c.fillRect(-5, -6, 11, 34); c.strokeRect(-5, -6, 11, 34);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(-3 + i * 4, -6); c.lineTo(-1 + i * 4, -14); c.lineTo(1 + i * 4, -6); c.fill(); }
      c.restore();
    }
  }
  function extrasFrente(c, id, o, t) {
    const K = D().CONTORNO;
    if (id === 'menino') {
      c.fillStyle = '#5a3825';
      c.beginPath(); c.arc(HX, HY - 2, HR * 1.06, Math.PI * 0.92, Math.PI * 2.08); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(HX - 4, HY - HR * 0.9); c.quadraticCurveTo(HX + 6, HY - HR * 0.2, HX + 14, HY - HR * 0.75); c.lineTo(HX + 10, HY - HR); c.closePath(); c.fill();
    } else if (id === 'gaviao') {
      c.fillStyle = '#8d6e3f'; c.beginPath(); c.arc(HX, HY - 3, HR * 1.04, Math.PI * 0.95, Math.PI * 2.02); c.closePath(); c.fill();
      c.fillStyle = '#5a189a'; c.strokeStyle = K; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(HX - HR, HY - HR * 0.45); c.lineTo(HX + HR * 1.02, HY - HR * 0.5); c.lineTo(HX + HR * 0.95, HY + HR * 0.02); c.lineTo(HX - HR * 0.95, HY + HR * 0.05); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffffff';
      for (const ex of [HX + HR * 0.05, HX + HR * 0.62]) { c.beginPath(); c.ellipse(ex, HY - HR * 0.2, HR * 0.18, HR * 0.1, 0, 0, TAU); c.fill(); }
      // o arco na mão da frente
      if (o.mira != null) {
        const a1 = Math.PI / 2 - o.mira, mx = 3 + Math.sin(a1) * 22 + Math.sin(a1 + 0.05) * 20, my = -86 + Math.cos(a1) * 22 + Math.cos(a1 + 0.05) * 20;
        c.save(); c.translate(mx, my); c.rotate(-o.mira);
        c.strokeStyle = '#3c096c'; c.lineWidth = 4; c.beginPath(); c.arc(-6, 0, 26, -1.2, 1.2); c.stroke();
        c.strokeStyle = '#e9ecef'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6 + Math.cos(-1.2) * 26, Math.sin(-1.2) * 26); c.lineTo(-6 + Math.cos(1.2) * 26, Math.sin(1.2) * 26); c.stroke();
        c.restore();
      } else {
        c.strokeStyle = '#3c096c'; c.lineWidth = 4; c.beginPath(); c.arc(-4, -70, 26, -2.2, -0.9); c.stroke();
      }
    } else if (id === 'capanga') {
      c.fillStyle = '#343a40'; c.beginPath(); c.arc(HX, HY - 3, HR * 1.04, Math.PI * 0.95, Math.PI * 2.05); c.closePath(); c.fill();
      c.fillStyle = '#212529'; c.beginPath(); c.arc(HX - 2, HY - HR * 1.05, 4, 0, TAU); c.fill();
      if (!o.amigo) {
        c.fillStyle = 'rgba(20,20,30,.95)';
        c.beginPath(); c.moveTo(HX - HR, HY - HR * 0.42); c.lineTo(HX + HR * 1.02, HY - HR * 0.45); c.lineTo(HX + HR * 0.98, HY + HR * 0.02); c.lineTo(HX - HR * 0.98, HY + HR * 0.05); c.closePath(); c.fill();
        for (const ex of [HX + HR * 0.05, HX + HR * 0.62]) {
          c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex, HY - HR * 0.18, HR * 0.16, 0, TAU); c.fill();
          if (o.expr === 'tonto') { c.strokeStyle = K; c.lineWidth = 1; c.beginPath(); c.arc(ex, HY - HR * 0.18, HR * 0.1, 0, 5); c.stroke(); }
          else { c.fillStyle = K; c.beginPath(); c.arc(ex + 1, HY - HR * 0.18, HR * 0.08, 0, TAU); c.fill(); }
        }
      }
    } else if (id === 'robo' && o.amigo) {
      c.fillStyle = '#4cc9f0';
      c.beginPath(); c.ellipse(HX + HR * 0.05, HY - HR * 0.2, HR * 0.24, HR * 0.14, -0.3, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(HX + HR * 0.65, HY - HR * 0.2, HR * 0.22, HR * 0.13, 0.3, 0, TAU); c.fill();
    }
  }
  // a cara de um boneco dentro de um círculo (para o HUD e para o botão 🔄)
  function cara(c, H, x, y, r, t) {
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    c.translate(x, y); c.scale(r / 21, r / 21); c.translate(-HX - 2, -HY + 2);
    extrasAtras(c, H.id, {});
    D().pessoa(c, H.P, { t: t, expr: 'feliz' });
    extrasFrente(c, H.id, { expr: 'feliz' }, t);
    c.restore();
  }

  function desenhaHeroi(c, t) {
    const H = heroi(), k = pk();
    c.save(); c.translate(p.x, p.y);
    // a sombra no chão
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, -p.y, 30 * k * clamp(1 + p.y / 600, 0.4, 1), 7, 0, 0, TAU); c.fill();
    if (p.descansa > 0) banco(c, 0);
    if (p.inv > 0 && p.descansa <= 0 && Math.floor(t * 12) % 2) c.globalAlpha = 0.55;
    if (p.trans > 0) {
      const f = p.trans;
      c.fillStyle = 'rgba(255,214,10,' + (0.25 + 0.2 * Math.sin(t * 30)).toFixed(2) + ')';
      c.beginPath(); c.arc(0, -70 * k, 80 + Math.sin(t * 20) * 10, 0, TAU); c.fill();
      if (p.h < 0) c.scale(Math.cos(f * 12), 1);   // a rodar
    }
    c.save();
    if (p.descansa > 0) c.translate(0, -16);
    c.scale(p.dir * k, k);
    const o = { t: p.t, passo: p.passo, anda: p.anda, ar: !p.noChao && !p.voa && !p.dash, voa: p.voa || (H.voa && !p.noChao), expr: p.inv > DIF.INVUL - 0.4 ? 'surpreso' : (p.atkT > 0 ? 'bravo' : 'feliz'),
      semEscudo: tiros.some(function (tp) { return tp.tipo === 'escudo'; }), semMartelo: tiros.some(function (tp) { return tp.tipo === 'martelo'; }) };
    if (p.descansa > 0) { o.junto = true; o.expr = 'tonto'; o.anda = false; o.ar = false; o.voa = false; }
    else if (p.atkT > 0) {
      if (p.atk === 'mira') o.mira = p.mira || 0;
      else if (p.atk === 'levanta') o.cima = true;
      else if (p.atk === 'garras') o.mira = 0.2;
    }
    if (fase === 'intro' && p.h < 0 && aranhinha && aranhinha.estado === 'pica') o.expr = 'surpreso';
    extrasAtras(c, H.id, o);
    D().pessoa(c, H.P, o);
    extrasFrente(c, H.id, o, t);
    if (p.dash) {
      c.strokeStyle = 'rgba(157,78,221,.8)'; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(30, -100 + i * 14); c.lineTo(52, -86 + i * 14); c.stroke(); }
    }
    c.restore();
    // a aranha mágica fica no ombro
    if (p.ombro && p.descansa <= 0) desenhaAranha(c, -p.dir * 12 * k, -98 * k, 0.32, t, null);
    if (p.descansa > 0) for (let i = 0; i < 3; i++) G.gfx.label(c, 'Z', 30 + i * 14, -140 - i * 22 - ((t * 30) % 20), 18 + i * 6, '#4361ee', 'center');
    c.restore();
  }

  function desenhaMau(c, e, t) {
    if (e.x < camX - 200 || e.x > camX + vw() + 200) return;
    const k = e.k, amigo = e.estado === 'amigo';
    c.save(); c.translate(e.x, e.y);
    c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0, -e.y, 26 * k, 6, 0, 0, TAU); c.fill();
    if (e.estado === 'prepara') c.translate(Math.sin(t * 50) * 2, 0);
    c.save(); c.scale(e.dir * k, k);
    if (e.M.chefe && !amigo) { c.fillStyle = 'rgba(255,214,10,.25)'; c.beginPath(); c.ellipse(0, -2 - e.y / k, 40, 8, 0, 0, TAU); c.fill(); }
    let expr = 'bravo';
    if (amigo) expr = 'feliz'; else if (e.estado === 'tonto') expr = 'tonto'; else if (e.flash > 0) expr = 'surpreso';
    const P = e.tipo === 'capanga' ? Object.assign({}, e.M.P, { pele: e.pele }) : e.M.P;
    const voa = e.M.voa && !amigo && e.estado !== 'tonto';
    const o = { t: e.t, passo: e.passo, anda: Math.abs(e.vx) > 20 && !voa, voa: voa, expr: expr, amigo: amigo,
      cima: amigo && Math.sin(e.t * 3 + e.id) > -0.2, danca: amigo && e.amigoT > 2.5 && Math.sin(e.t * 0.7 + e.id) > 0.3,
      levanta: e.estado === 'prepara' && ['pisao', 'abobora', 'onda', 'cauda'].indexOf(e.atk) >= 0,
      mira: e.estado === 'prepara' && ['laser', 'raio', 'bola', 'soco'].indexOf(e.atk) >= 0 ? Math.atan2(-((p.y - 60) - (e.y - 86 * k)), Math.abs(p.x - e.x) + 1) : null };
    if (e.estado === 'ataca' && e.atk === 'soco') o.mira = 0;
    if (e.estado === 'tonto') c.rotate(Math.sin(t * 6) * 0.08);
    extrasAtras(c, e.tipo, o);
    D().pessoa(c, P, o);
    extrasFrente(c, e.tipo, o, t);
    if (e.flash > 0) { c.globalAlpha = e.flash / 0.15 * 0.5; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -60, 34 * (P.larg || 1), 64, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (e.teia > 0) {
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-24, -90 + i * 20); c.lineTo(24, -76 + i * 18); c.stroke(); c.beginPath(); c.moveTo(24, -96 + i * 20); c.lineTo(-24, -80 + i * 18); c.stroke(); }
    }
    c.restore();
    if (e.estado === 'prepara') G.gfx.label(c, '!', 0, -150 * k, 30, '#e63946', 'center');
    if (e.estado === 'tonto') for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; G.gfx.star(c, Math.cos(a) * 24, -140 * k + Math.sin(a) * 6, 6, '#ffd166', a); }
    if (amigo) G.gfx.heart(c, 0, -140 * k + Math.sin(t * 4) * 4, e.amigoT < 2 ? 34 : 22, '#ff5d8f');
    if (!amigo && e.estado !== 'tonto' && e.tont > 0.05 && !e.M.chefe) barra(c, 0, -165 * k, 46, e.tont / e.need, '#ffd60a');
    c.restore();
  }

  function desenhaTiro(c, tp, t) {
    c.save(); c.translate(tp.x, tp.y);
    switch (tp.tipo) {
      case 'teia':
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(-tp.vx * 0.05, -tp.vy * 0.05); c.stroke();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
        c.strokeStyle = '#adb5bd'; c.lineWidth = 1;
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); c.lineTo(-Math.cos(a) * 11, -Math.sin(a) * 11); c.stroke(); }
        break;
      case 'escudo': D().escudo(c, 0, 0, 18, t, tp.rot); break;
      case 'martelo': D().martelo(c, 0, 0, tp.rot); break;
      case 'seta': {
        c.rotate(Math.atan2(tp.vy, tp.vx));
        c.strokeStyle = '#6c4f3d'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 0); c.lineTo(8, 0); c.stroke();
        c.fillStyle = tp.dourada ? '#ffd60a' : '#9d4edd'; c.beginPath(); c.moveTo(16, 0); c.lineTo(6, -6); c.lineTo(6, 6); c.closePath(); c.fill();
        c.fillStyle = '#e9ecef'; c.fillRect(-28, -5, 8, 3); c.fillRect(-28, 2, 8, 3);
        if (tp.dourada) { c.fillStyle = 'rgba(255,214,10,.4)'; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill(); }
        break;
      }
    }
    c.restore();
  }
  function desenhaBala(c, b, t) {
    c.save(); c.translate(b.x, b.y);
    switch (b.tipo) {
      case 'bola':
        D().bola(c, 0, 0, b.r, b.cor);
        c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-4, -4, 4, 0, TAU); c.fill();
        break;
      case 'laser': case 'raio': {
        c.rotate(Math.atan2(b.vy, b.vx));
        const cor = b.tipo === 'raio' ? '#9d4edd' : '#ff2d2d';
        c.fillStyle = cor; G.gfx.rr(c, -b.r * 1.8, -b.r * 0.45, b.r * 3.6, b.r * 0.9, b.r * 0.45); c.fill();
        c.fillStyle = 'rgba(255,255,255,.75)'; G.gfx.rr(c, -b.r * 1.4, -b.r * 0.18, b.r * 2.8, b.r * 0.36, 3); c.fill();
        break;
      }
      case 'onda': {
        const cor = b.roxa ? 'rgba(157,78,221,.8)' : 'rgba(176,137,104,.85)';
        c.fillStyle = cor;
        c.beginPath(); c.moveTo(-30, 6); c.quadraticCurveTo(-10, -50 - Math.sin(t * 20) * 6, 0, -46); c.quadraticCurveTo(10, -50, 30, 6); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.stroke();
        break;
      }
      case 'abobora':
        c.rotate(b.t * 6);
        D().bola(c, 0, 0, b.r, '#ff9f1c');
        c.strokeStyle = '#d97706'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -b.r); c.lineTo(0, b.r); c.stroke();
        c.fillStyle = '#2d6a4f'; c.fillRect(-2, -b.r - 6, 4, 7);
        G.gfx.star(c, 0, 0, 5, '#ffd60a', 0);
        break;
    }
    c.restore();
  }
  function desenhaFx(c, f, t) {
    const q = f.t / f.T;
    if (f.tipo === 'smash') {
      c.globalAlpha = 1 - q;
      c.strokeStyle = '#80ed99'; c.lineWidth = 14 * (1 - q) + 3;
      c.beginPath(); c.ellipse(f.x, -4, 30 + q * f.R, 12 + q * 30, 0, 0, TAU); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.fillStyle = '#b08968'; c.beginPath(); c.arc(f.x + Math.cos(a) * q * f.R * 0.8, -10 - Math.abs(Math.sin(a)) * 60 * Math.sin(q * Math.PI), 6, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    } else if (f.tipo === 'trovao') {
      c.globalAlpha = 1 - q;
      c.strokeStyle = '#caf0f8'; c.lineWidth = 7; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(f.x + 20, f.y - 500);
      for (let i = 1; i <= 6; i++) c.lineTo(f.x + (i % 2 ? -18 : 18), f.y - 500 + i * 85);
      c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke();
      c.globalAlpha = 1;
    } else if (f.tipo === 'cauda') {
      c.globalAlpha = 1 - q;
      c.strokeStyle = 'rgba(95,176,65,.7)'; c.lineWidth = 16;
      const a0 = f.dir > 0 ? 0 : Math.PI; c.beginPath(); c.arc(f.x, -30, 135 * f.k, a0 - 0.6, a0 + 0.6); c.stroke();
      c.globalAlpha = 1;
    } else if (f.tipo === 'fio') {
      c.globalAlpha = 1 - q; c.strokeStyle = '#ffffff'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + 60, f.y - 300); c.stroke(); c.globalAlpha = 1;
    }
  }
  function desenhaParts(c, t) {
    for (const q of parts) {
      const a = 1 - q.t / q.life;
      if (q.tipo === 'item') {
        G.gfx.heart(c, q.x, q.y, 40, '#ff5d8f');
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 26, 0, TAU); c.stroke();
        continue;
      }
      c.globalAlpha = Math.min(1, a * 2);
      if (q.tipo === 'coracao') G.gfx.heart(c, q.x, q.y, 18, q.cor);
      else if (q.tipo === 'confete') { c.fillStyle = q.cor; c.save(); c.translate(q.x, q.y); c.rotate(q.t * 8 + q.vx); c.fillRect(-4, -2, 8, 4); c.restore(); }
      else G.gfx.star(c, q.x, q.y, 6, q.cor, q.t * 6);
    }
    c.globalAlpha = 1;
  }
  function balao(c, x, y, txt) {
    c.save();
    c.font = 'bold 16px "Comic Sans MS", sans-serif';
    const w = Math.max(44, c.measureText(txt).width + 22);
    G.gfx.rr(c, x - w / 2, y - 34, w, 28, 12);
    c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
    c.strokeStyle = D().CONTORNO; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(x - 6, y - 7); c.lineTo(x, y + 4); c.lineTo(x + 6, y - 7); c.closePath(); c.fill();
    c.fillStyle = '#141419'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, x, y - 20);
    c.restore();
  }
  function barra(c, x, y, w, f, cor) {
    c.fillStyle = 'rgba(255,255,255,.6)'; G.gfx.rr(c, x - w / 2 - 2, y - 2, w + 4, 11, 4); c.fill();
    c.fillStyle = cor; G.gfx.rr(c, x - w / 2, y, Math.max(4, w * clamp(f, 0, 1)), 7, 3); c.fill();
  }

  /* ---------- a festa ---------- */
  function desenhaFesta(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#3a0ca3'); g.addColorStop(1, '#f72585');
    c.fillStyle = g; c.fillRect(-2, -2, W + 4, H + 4);
    // luzinhas e balões
    for (let i = 0; i < 20; i++) {
      const x = (i + 0.5) / 20 * W, y = 40 + Math.sin(i * 0.9) * 14;
      c.fillStyle = ['#ffd60a', '#4cc9f0', '#80ed99', '#ff9f1c'][i % 4];
      c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4 + i); c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const bx = W * (0.08 + i * 0.17), by = H * 0.28 + Math.sin(t * 1.5 + i) * 10;
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by + 28); c.quadraticCurveTo(bx + 8, by + 50, bx, by + 70); c.stroke();
      c.fillStyle = ['#ffd60a', '#4cc9f0', '#80ed99', '#ff9f1c', '#ff5d8f', '#ffffff'][i];
      c.beginPath(); c.ellipse(bx, by, 22, 27, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(bx - 7, by - 9, 5, 8, 0.4, 0, TAU); c.fill();
    }
    const chao = H * 0.86;
    c.fillStyle = '#2b2d42'; c.fillRect(-2, chao, W + 4, H - chao + 4);
    // os amigos (os chefes à frente) e os heróis
    const amigos = [];
    ['lagarto', 'rino', 'duende', 'thanos'].forEach(function (id) { if (amigosTodos.indexOf(id) >= 0) amigos.push(id); });
    let nc = 0, nr = 0;
    for (const id of amigosTodos) { if (id === 'capanga' && nc < 4) { amigos.push(id); nc++; } else if (id === 'robo' && nr < 3) { amigos.push(id); nr++; } }
    const fila1 = amigos.length, sc1 = Math.min(0.9, W / (fila1 * 95 + 80));
    amigos.forEach(function (id, i) {
      const M = MAUS[id], x = (i + 0.5) / fila1 * W, k = (M.k || 1) * sc1 * 0.85;
      c.save(); c.translate(x, chao - 140 + Math.abs(Math.sin(t * 5 + i)) * -14); c.scale((i % 2 ? -1 : 1) * k, k);
      const P = id === 'capanga' ? Object.assign({}, M.P, { pele: PELES[i % PELES.length] }) : M.P;
      const o = { t: t + i, expr: 'feliz', amigo: true, danca: true };
      D().pessoa(c, P, o); extrasFrente(c, id, o, t);
      c.restore();
    });
    const sc2 = Math.min(1, W / (HEROIS.length * 110 + 60));
    HEROIS.forEach(function (Hh, i) {
      const x = (i + 0.5) / HEROIS.length * W, k = (Hh.k || 1) * sc2;
      c.save(); c.translate(x, chao + Math.abs(Math.sin(t * 6 + i * 0.7)) * -18); c.scale(k, k);
      const o = { t: t + i * 0.3, expr: 'feliz', danca: true };
      extrasAtras(c, Hh.id, o); D().pessoa(c, Hh.P, o); extrasFrente(c, Hh.id, o, t);
      c.restore();
    });
    desenhaAranha(c, W / 2, H * 0.42 + Math.sin(t * 3) * 12, 1.4, t, null);
    G.gfx.label(c, '🎉 FESTA! 🎉', W / 2, H * 0.13, 54, '#ffd60a', 'center', '#3a0ca3');
    for (let i = 0; i < 40; i++) {
      const x = (h01(i) * W + t * 40 * (h01(i + 1) - 0.5)) % W, y = ((h01(i + 2) * H + t * (60 + h01(i + 3) * 80)) % H);
      c.fillStyle = ['#ffd60a', '#4cc9f0', '#80ed99', '#ff9f1c', '#ffffff'][i % 5];
      c.save(); c.translate(x, y); c.rotate(t * 4 + i); c.fillRect(-5, -2.5, 10, 5); c.restore();
    }
    if (faseT > 4) G.gfx.label(c, '👆 ▶', W - 70, H - 50 + Math.sin(t * 5) * 6, 34, '#ffffff', 'center', '#3a0ca3');
  }

  /* ---------- o HUD (só desenhos: o Isaac ainda não lê) ---------- */
  function hud(c, t) {
    if (fase === 'festa') return;
    const k = Math.min(1, G.H / 520, G.W / 420);
    c.save(); c.scale(k, k);
    // os corações
    c.fillStyle = 'rgba(255,255,255,.6)'; G.gfx.rr(c, 12, 12, DIF.HP * 34 + 16, 40, 16); c.fill();
    for (let i = 0; i < DIF.HP; i++) G.gfx.heart(c, 36 + i * 34, 34, 34, i < p.hp ? '#ff2d55' : 'rgba(0,0,0,.18)');
    // a estrela
    G.gfx.star(c, 32, 78, 16, '#ffd166', 0);
    G.gfx.label(c, '' + ((G.state && G.state.stars) || 0), 54, 79, 24, '#b56b00', 'left');
    // os amigos
    G.gfx.heart(c, 128, 80, 30, '#ff5d8f');
    G.gfx.label(c, '' + stats.amigos, 146, 79, 24, '#c9184a', 'left');
    // a cara do herói
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(DIF.HP * 34 + 66, 32, 26, 0, TAU); c.fill();
    cara(c, heroi(), DIF.HP * 34 + 66, 32, 23, t);
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(DIF.HP * 34 + 66, 32, 24, 0, TAU); c.stroke();
    // as quatro zonas e a festa
    for (let i = 0; i <= ZONAS.length; i++) {
      const x = 30 + i * 42, y = 122, atual = i === zona;
      c.fillStyle = atual ? 'rgba(255,214,10,.95)' : (i < zona ? 'rgba(128,237,153,.9)' : 'rgba(255,255,255,.6)');
      c.beginPath(); c.arc(x, y, atual ? 20 : 16, 0, TAU); c.fill();
      c.font = (atual ? 22 : 17) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      c.fillText(i < ZONAS.length ? ZONAS[i].icone : '🎉', x, y + 1);
    }
    c.restore();
    // o chefe: a cara e a barra da tontura
    if (chefeRef && chefeRef.vivo && chefeRef.estado !== 'amigo' && arena && arena.chefe) {
      const ks = Math.min(1, G.W / 520);
      c.save(); c.translate(G.W / 2, 30 * ks + 6); c.scale(ks, ks);
      const w = 220;
      c.fillStyle = 'rgba(255,255,255,.7)'; G.gfx.rr(c, -w / 2 - 40, -22, w + 60, 44, 20); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-w / 2 - 14, 0, 22, 0, TAU); c.fill();
      cara(c, { id: chefeRef.tipo, P: chefeRef.M.P }, -w / 2 - 14, 0, 20, t);
      const f = clamp(chefeRef.tont / chefeRef.need, 0, 1);
      c.fillStyle = 'rgba(0,0,0,.15)'; G.gfx.rr(c, -w / 2 + 14, -9, w, 18, 9); c.fill();
      c.fillStyle = '#ffd60a'; G.gfx.rr(c, -w / 2 + 14, -9, Math.max(8, w * f), 18, 9); c.fill();
      G.gfx.heart(c, w / 2 + 8, 0, 26, f > 0.98 ? '#ff2d55' : 'rgba(255,45,85,.45)');
      c.restore();
    }
  }

  /* =====================================================================
     PARA TESTAR
     ===================================================================== */
  S.debug = function () {
    if (!p) return {};
    return {
      fase: fase, zona: Z().id, zonaI: zona, ronda: ronda, heroi: heroi().id, x: Math.round(p.x), y: Math.round(p.y), hp: p.hp, descansa: p.descansa > 0,
      onda: ondaI, arena: !!arena, chefeArena: !!(arena && arena.chefe), maus: alvos().length, amigos: stats.amigos, fila: fila.length,
      chefe: chefeRef ? { id: chefeRef.tipo, tont: +chefeRef.tont.toFixed(1), need: +chefeRef.need.toFixed(1), estado: chefeRef.estado } : null,
      tempos: tempos.slice(), stats: stats, tiros: tiros.length, balas: balas.length
    };
  };
  S.api = {
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; return piloto; },
    pica: function () { if (!p) S.enter(); if (fase === 'intro') { p.trans = 0.01; viraHeroi(); } return heroi().id; },
    heroi: function (n) { if (!p) S.enter(); if (p.h < 0) S.api.pica(); troca(clamp(n | 0, 0, HEROIS.length - 1)); p.trans = 0; return heroi().id; },
    troca: function () { if (!p) S.enter(); if (p.h < 0) return S.api.pica(); troca(); return heroi().id; },
    ataca: function () { if (!p || p.h < 0) return false; p.cd = 0; ataca(); return true; },
    zona: function (i) { if (!p) S.enter(); if (p.h < 0) S.api.pica(); comecaZona(clamp(i | 0, 0, ZONAS.length - 1), false); return Z().id; },
    chefe: function () {
      if (!p) S.enter(); if (p.h < 0) S.api.pica();
      ents = []; balas = []; arena = null; fila = []; fase = 'joga';
      ondaI = ZONAS[zona].ondas.length - 1; p.x = chefeX + 10; p.y = 0;
      return true;
    },
    ganhaChefe: function () { if (!chefeRef || chefeRef.estado === 'amigo') return false; bate(chefeRef, chefeRef.need + 1, p.x); return true; },
    festa: function () { if (!p) S.enter(); fase = 'festa'; faseT = 0; return true; },
    descansa: function () { if (!p) S.enter(); descansa(); return true; },
    nomes: function () { return HEROIS.map(function (h) { return h.nome; }); }
  };

  G.scenes.aranha = S;
})();
