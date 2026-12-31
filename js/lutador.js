/* Cena — O LUTADOR (socos, pontapés e a loja do senhor), pedida pelo Isaac (2026-12-01).

   "Nós somos uma pessoa e temos de dar pontapés ou dar com a mão, com o punho, às pessoas que
   nos querem atacar, até ganhar dinheiro. Quando atacamos ficamos com dinheiro, e depois há o
   outro senhor: gastamos o dinheiro nesse senhor."

   Como ficou:
   - Somos uma pessoa normal (desenho animado, como no Venom e na Aranha dos Heróis), com uma
     fita vermelha na testa. 👊 dá socos (três seguidos: o terceiro é um gancho para cima) e
     🦶 dá pontapés (mais longe e mais fortes; no ar é um PONTAPÉ VOADOR em diagonal).
   - Os traquinas, os ladrões e os grandalhões vêm atacar-nos. Cada pancada abana-os e faz
     estrelinhas; quando a energia acaba ficam TONTOS, deixam cair MOEDAS 🪙, pedem desculpa
     e vão-se embora a acenar. As moedas voam sozinhas para a carteira.
   - O SENHOR DA LOJA está no princípio de cada zona e mesmo antes do chefe. Chega-se ao pé da
     banca e abre-se a loja: cartões grandes com desenhos e o preço em moedas (o Isaac ainda não
     lê). Luvas (soco mais forte), botas (pontapé mais forte), corações, o pontapé-remoinho 🌀,
     um amigo que ajuda, o skate (anda mais depressa), a cartola e a capa. O que se compra fica
     para sempre (guardado no localStorage, tal como as moedas).
   - Quatro zonas (o Parque, a Rua, o Mercado e os Telhados), cada uma com 3 lutas e um chefe
     que fica amigo. No fim há FESTA, com o senhor da loja a dançar, e depois outra volta.
   - REGRAS DA PAZ: ninguém morre e não há sangue; sem corações sentamo-nos a descansar um
     bocadinho e continuamos com tudo cheio. Nunca há derrota. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const GUARDA = 'isaac-lutador';

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    VEL: 300, VEL_SKATE: 430, ACEL: 12, GRAV: 2300, SALTO: 980, HP: 4, INVUL: 1.3, EMPURRA: 260, DESCANSA: 2.5,
    SOCO_ALC: 100, SOCO_CD: 0.2, SOCO_DANO: 1, COMBO_T: 0.6, GANCHO: 1.8,
    PONTAPE_ALC: 135, PONTAPE_CD: 0.4, PONTAPE_DANO: 1.5,
    VOADOR_VX: 720, VOADOR_VY: 620, VOADOR_DANO: 2,
    LUVAS: [1, 1.6, 2.3], BOTAS: [1, 1.6, 2.3],
    GIRO_R: 230, GIRO_DANO: 3, GIRO_CD: 3, GIRO_T: 0.6,
    AMIGO_CD: 1.2, AMIGO_DANO: 0.8,
    // os maus
    TONTO_T: 1.1, AVISO: 0.6, ATAQUE_MAX: 2, SOCO_MAU: 95, RONDA_MAIS: 0.2,
    TARTE_V: 360, ONDA_V: 430,
    ESPACO: 1300, INICIO: 1250, LOJA_X: 430, LOJA_PERTO: 75,
    // o piloto automático (para medir)
    PILOTO_FALHA: 0.25
  };

  /* ---------- a loja do senhor ---------- */
  const LOJA = [
    { id: 'luvas', icone: '🥊', precos: [8, 18], fala: ['Luvas vermelhas! Os socos ficam mais fortes!', 'Luvas de ouro! Os socos ficam super fortes!'] },
    { id: 'botas', icone: '👟', precos: [8, 18], fala: ['Botas azuis! Os pontapés ficam mais fortes!', 'Botas de ouro! Os pontapés ficam super fortes!'] },
    { id: 'coracao', icone: '❤️', precos: [6, 9, 12], fala: ['Mais um coração!', 'Mais um coração!', 'Mais um coração!'] },
    { id: 'giro', icone: '🌀', precos: [15], fala: ['O pontapé-remoinho! Carrega no botão do remoinho!'] },
    { id: 'amigo', icone: '🧒', precos: [16], fala: ['Um amigo! Ele vem contigo e ajuda a lutar!'] },
    { id: 'skate', icone: '🛹', precos: [12], fala: ['Um skate! Agora andas muito depressa!'] },
    { id: 'chapeu', icone: '🎩', precos: [4], fala: ['Uma cartola! Que elegante!'] },
    { id: 'capa', icone: '🧣', precos: [5], fala: ['Uma capa! Parece um super-herói!'] }
  ];

  /* ---------- os maus (que pedem desculpa e se vão embora a acenar) ---------- */
  const PELES = ['#f1c27d', '#c68642', '#8d5524', '#ffdbac', '#e0ac69'];
  const MAUS = {
    traquinas: { nome: 'o traquinas', need: 3, vel: 190, moedas: 2, k: 0.9, dist: [60, 200], ataques: ['soco'], cd: [1.6, 2.6],
      P: { fato: '#f77f00', bracos: '#f77f00', pernas: '#3a86ff', botas: '#222222', cara: 'traquinas', larg: 0.9 } },
    ladrao: { nome: 'o ladrão', need: 4, vel: 215, moedas: 3, dist: [70, 220], ataques: ['soco', 'soco', 'tarte'], cd: [1.6, 2.5],
      P: { fato: '#2b2d42', bracos: '#2b2d42', maos: '#111111', pernas: '#22223b', botas: '#111111', cara: 'ladrao', larg: 1.0 } },
    grandalhao: { nome: 'o grandalhão', need: 6.5, vel: 150, moedas: 5, k: 1.3, dist: [60, 180], ataques: ['soco', 'investida'], cd: [1.9, 2.8],
      P: { fato: '#6a4c93', bracos: '#6a4c93', pernas: '#3d405b', botas: '#2b2b3a', cara: 'grandalhao', larg: 1.4 } },
    rei: { nome: 'o Rei dos Traquinas', chefe: true, need: 18, vel: 230, moedas: 10, k: 1.35, dist: [80, 260], ataques: ['soco', 'investida', 'soco'], cd: [1.3, 2.0],
      P: { pele: '#ffdbac', fato: '#e63946', bracos: '#e63946', pernas: '#1d3557', botas: '#222222', capa: '#9d4edd', cara: 'rei', larg: 1.1 } },
    chefeLadrao: { nome: 'o Chefe dos Ladrões', chefe: true, need: 22, vel: 220, moedas: 12, k: 1.5, dist: [100, 300], ataques: ['investida', 'tarte', 'soco'], cd: [1.3, 2.0],
      P: { pele: '#e0ac69', fato: '#2b2d42', bracos: '#2b2d42', maos: '#111111', pernas: '#22223b', botas: '#111111', cara: 'chefeLadrao', larg: 1.3 } },
    cozinheiro: { nome: 'o Cozinheiro Rabugento', chefe: true, need: 24, vel: 200, moedas: 14, k: 1.5, dist: [160, 340], ataques: ['tarte', 'tarte', 'pisao'], cd: [1.2, 1.8],
      P: { pele: '#f1c27d', fato: '#f8f9fa', bracos: '#f8f9fa', pernas: '#495057', botas: '#212529', cara: 'cozinheiro', larg: 1.45 } },
    bigodes: { nome: 'o Mestre Bigodes', chefe: true, need: 28, vel: 250, moedas: 16, k: 1.45, dist: [100, 300], ataques: ['pisao', 'investida', 'soco'], cd: [1.1, 1.7],
      P: { pele: '#c68642', fato: '#2d6a4f', bracos: '#2d6a4f', pernas: '#1b4332', botas: '#111111', cinto: '#ffd60a', cara: 'bigodes', larg: 1.25 } }
  };

  const ZONAS = [
    { id: 'parque', nome: 'O Parque', icone: '🌳', ceu: ['#8ecae6', '#e8f6ff'], longe: '#b7d3a8', chao: '#7cc36b', chao2: '#5fa84f',
      ondas: [['traquinas', 'traquinas'], ['traquinas', 'traquinas', 'traquinas'], ['traquinas', 'ladrao', 'traquinas']], chefe: 'rei', ajuda: [],
      fala: 'O Rei dos Traquinas! Quando ele corre, salta!' },
    { id: 'rua', nome: 'A Rua', icone: '🏙️', ceu: ['#a2d2ff', '#fdf0d5'], longe: '#a9b8c9', chao: '#8d99ae', chao2: '#6c757d',
      ondas: [['ladrao', 'traquinas', 'ladrao'], ['ladrao', 'grandalhao'], ['traquinas', 'ladrao', 'ladrao', 'traquinas']], chefe: 'chefeLadrao', ajuda: ['ladrao'],
      fala: 'O Chefe dos Ladrões! Salta por cima das tartes!' },
    { id: 'mercado', nome: 'O Mercado', icone: '🍉', ceu: ['#ffd6a5', '#fff1e6'], longe: '#e9c46a', chao: '#d4a373', chao2: '#bc8a5f',
      ondas: [['grandalhao', 'traquinas', 'traquinas'], ['ladrao', 'grandalhao', 'ladrao'], ['grandalhao', 'grandalhao', 'traquinas']], chefe: 'cozinheiro', ajuda: ['traquinas'],
      fala: 'O Cozinheiro Rabugento! Salta as tartes e a onda!' },
    { id: 'telhados', nome: 'Os Telhados', icone: '🌆', ceu: ['#ffb4a2', '#ffe5d9'], longe: '#b5838d', chao: '#9c6644', chao2: '#7f5539', tarde: true,
      ondas: [['ladrao', 'ladrao', 'grandalhao'], ['grandalhao', 'traquinas', 'ladrao', 'traquinas'], ['grandalhao', 'ladrao', 'grandalhao', 'ladrao']], chefe: 'bigodes', ajuda: ['ladrao', 'traquinas'],
      fala: 'O Mestre Bigodes! Quando ele salta, salta também!' }
  ];
  const DESCULPA = ['Desculpa!', 'Desculpa, não volto a fazer!', 'Ai, que tontura! Desculpa!', 'Somos amigos?', 'Adeus! Desculpa!'];
  const FALA_CHEFE = { rei: 'Desculpa! Já não sou rabugento!', chefeLadrao: 'Desculpa! Vou ser bonzinho!', cozinheiro: 'Desculpa! Queres uma tarte?', bigodes: 'Lutas muito bem! Somos amigos!' };
  const SENHOR_P = { pele: '#e0ac69', fato: '#2a9d8f', bracos: '#2a9d8f', pernas: '#264653', botas: '#5c4033', cara: 'senhor', larg: 1.2 };
  const AMIGO_P = { pele: '#c68642', fato: '#80b918', bracos: '#80b918', pernas: '#1d4e89', botas: '#f8f9fa', cara: 'amigo', larg: 0.9 };

  let p, ents, balas, parts, textos, fxs, lojas, amigoH;
  let zona, ronda, fase, faseT, camX, arena, ondaI, fila, ondasX, chefeX, LEN, piloto = false, PI, tempo, tZona, tempos, stats;
  let falaT, chefeRef, vamosT, nId, chefesAmigos, lojaAberta, lojaMsg, guardado;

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
    falaT = 3.2;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function estrelas(n) { if (G.addStars) G.addStars(n); }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function Z() { return ZONAS[zona]; }
  function forte() { return 1 + (ronda - 1) * DIF.RONDA_MAIS; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.0, cor: cor || '#ffd60a' }); }
  function classe(nome, on) { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, !!on); }
  function limpaClasses() { if (typeof document !== 'undefined' && document.body) document.body.classList.remove('lt-loja', 'lt-descansa', 'lt-festa', 'lt-giro', 'lt-giro-espera'); }
  function btn(id) { return typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null; }
  function tem(id) { return (guardado.compras[id] || 0) > 0; }
  function nivel(id) { return guardado.compras[id] || 0; }
  function hpMax() { return DIF.HP + nivel('coracao'); }

  /* ---------- guardar as moedas e as compras ---------- */
  function le() {
    const g = { moedas: 0, compras: {} };
    try {
      if (typeof localStorage !== 'undefined') {
        const v = JSON.parse(localStorage.getItem(GUARDA) || 'null');
        if (v && typeof v === 'object') {
          g.moedas = clamp(parseInt(v.moedas, 10) || 0, 0, 9999);
          if (v.compras && typeof v.compras === 'object') for (const it of LOJA) g.compras[it.id] = clamp(parseInt(v.compras[it.id], 10) || 0, 0, it.precos.length);
        }
      }
    } catch (e) { /* sem guardar */ }
    return g;
  }
  function guarda() {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(GUARDA, JSON.stringify(guardado)); } catch (e) { /* sem guardar */ }
  }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    limpaClasses();
    guardado = le();
    ronda = 1; tempo = 0; tempos = []; falaT = 0; nId = 1; chefesAmigos = [];
    stats = { toques: 0, descansos: 0, amigos: 0, socos: 0, pontapes: 0, voadores: 0, giros: 0, moedas: 0, compras: [], porZona: [] };
    p = null; lojaAberta = false;
    comecaZona(0);
    const bf = btn('btnFire'); if (bf) bf.textContent = '👊';
    const bd = btn('btnDesliza'); if (bd) { bd.textContent = '🦶'; bd.style.backgroundImage = ''; }
    const bh = btn('btnHorn'); if (bh) bh.textContent = '🌀';
  };
  S.exit = function () {
    limpaClasses();
    const bf = btn('btnFire'); if (bf) bf.textContent = '⚡';
    const bh = btn('btnHorn'); if (bh) bh.textContent = '📯';
    const bd = btn('btnDesliza'); if (bd) bd.textContent = '🦶';
  };

  function comecaZona(i) {
    zona = i; tZona = 0;
    ents = []; balas = []; parts = []; textos = []; fxs = [];
    arena = null; ondaI = -1; fila = []; chefeRef = null; vamosT = 0;
    PI = { cd: 0, sai: 0 };
    const d = Z();
    ondasX = d.ondas.map(function (o, k) { return DIF.INICIO + k * DIF.ESPACO; });
    chefeX = DIF.INICIO + d.ondas.length * DIF.ESPACO;
    LEN = chefeX + 1500;
    lojas = [{ x: DIF.LOJA_X, pronta: true }, { x: chefeX - 420, pronta: true }];
    p = { x: 160, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, hp: p ? p.hp : hpMax(), inv: 1, cd: 0, atkT: 0, atk: null, combo: 0, comboT: 0,
      passo: 0, voador: null, giro: 0, giroCd: 0, descansa: 0, t: 0 };
    amigoH = tem('amigo') ? { x: 60, y: 0, dir: 1, passo: 0, cd: 0, atkT: 0, t: 0 } : null;
    camX = 0;
    fase = 'joga'; faseT = 0;
    diz(d.nome + '! Vamos lutar!', true);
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
    for (const f of fxs) f.t += dt;
    fxs = fxs.filter(function (f) { return f.t < f.T; });
    atualizaParts(dt);

    if (fase === 'festa') {
      if (faseT > 10 || (faseT > 4 && G.input && G.input.tap)) { ronda++; comecaZona(0); diz('Outra volta! Agora é mais difícil!', true); }
      classes(); return;
    }
    if (fase === 'passa') {
      if (faseT > 2.2) {
        if (zona + 1 < ZONAS.length) comecaZona(zona + 1);
        else { fase = 'festa'; faseT = 0; sfx('tada'); diz('Festa! Toda a gente é amiga!', true); }
      }
      classes(); return;
    }
    if (lojaAberta) { atualizaLoja(dt); classes(); return; }
    const inp = piloto ? autopiloto(dt) : entradas();
    atualizaHeroi(dt, inp);
    atualizaAmigo(dt);
    atualizaArena(dt);
    for (const e of ents) atualizaEnt(e, dt);
    ents = ents.filter(function (e) { return e.vivo; });
    atualizaBalas(dt);
    verLojas();
    camera(dt);
    classes();
  };

  function entradas() {
    const I = G.input;
    if (!I) return { ax: 0 };
    const ax = I.axis ? I.axis().x : 0;
    return { ax: Math.abs(ax) < 0.2 ? 0 : ax, salta: I.justPressed('jump'), soco: I.justPressed('fire'), pontape: I.justPressed('desliza'), giro: I.justPressed('horn') };
  }

  function classes() {
    classe('lt-loja', lojaAberta);
    classe('lt-descansa', p.descansa > 0);
    classe('lt-festa', fase === 'festa' || fase === 'passa');
    classe('lt-giro', tem('giro'));
    classe('lt-giro-espera', p.giroCd > 0);
  }

  function camera(dt) {
    let alvo = p.x - vw() * 0.38;
    if (arena) alvo = arena.x0;
    alvo = clamp(alvo, 0, Math.max(0, LEN - vw()));
    camX += (alvo - camX) * Math.min(1, dt * (arena ? 6 : 8));
  }

  /* ---------- o lutador ---------- */
  function atualizaHeroi(dt, inp) {
    p.t += dt;
    p.inv = Math.max(0, p.inv - dt); p.cd -= dt; p.atkT = Math.max(0, p.atkT - dt); p.giroCd = Math.max(0, p.giroCd - dt);
    p.comboT -= dt; if (p.comboT <= 0) p.combo = 0;
    if (p.descansa > 0) {
      p.descansa -= dt; p.vx = 0;
      if (p.descansa <= 0) { p.hp = hpMax(); p.inv = 2; diz('Já descansei! Vamos!', true); sfx('suit'); }
      return;
    }
    const vel = tem('skate') ? DIF.VEL_SKATE : DIF.VEL;
    if (p.giro > 0) {
      p.giro -= dt;
      p.vx += (inp.ax * vel * 0.6 - p.vx) * Math.min(1, dt * DIF.ACEL);
    } else if (!p.voador) {
      const trava = p.atkT > 0 && p.noChao ? 0.35 : 1;   // a bater anda-se mais devagar
      p.vx += (inp.ax * vel * trava - p.vx) * Math.min(1, dt * DIF.ACEL);
      if (inp.ax && p.atkT <= 0) p.dir = sgn(inp.ax);
    }
    p.anda = Math.abs(p.vx) > 30 && p.noChao;
    if (p.anda) p.passo += dt * Math.abs(p.vx) / (tem('skate') ? 60 : 32);
    if (inp.salta && p.noChao && !p.voador) { p.vy = -DIF.SALTO; p.noChao = false; sfx('hop'); }
    if (p.voador) {
      p.voador.t += dt;
      p.vx = p.dir * DIF.VOADOR_VX; p.vy = DIF.VOADOR_VY;
      voadorToca();
    } else {
      p.vy += DIF.GRAV * dt;
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.y >= 0) {
      if (p.voador) { p.voador = null; p.vx *= 0.25; fxs.push({ tipo: 'poeira', x: p.x, y: 0, t: 0, T: 0.4 }); sfx('kick'); }
      p.y = 0; p.vy = 0; p.noChao = true;
    }
    let x0 = 40, x1 = LEN - 40;
    if (arena) { x0 = arena.x0 + 30; x1 = arena.x1 - 30; }
    p.x = clamp(p.x, x0, x1);
    if (inp.giro && tem('giro') && p.giroCd <= 0 && p.giro <= 0) giro();
    else if (inp.pontape && p.cd <= 0) pontape();
    else if (inp.soco && p.cd <= 0) soco();
  }

  function alvos() { return ents.filter(function (e) { return e.vivo && e.estado !== 'amigo' && e.estado !== 'tonto' && !e.entrando; }); }
  function viraPara(alc) {
    // se não há ninguém à frente mas há alguém atrás, vira-se (para a criança não falhar por estar de costas)
    let frente = false, atras = null;
    for (const e of alvos()) {
      const dx = e.x - p.x;
      if (Math.abs(dx) > alc + 40 * e.k) continue;
      if (sgn(dx) === p.dir) frente = true; else atras = e;
    }
    if (!frente && atras) p.dir = -p.dir;
  }
  function acerta(alc, dano, txt, empurra, max) {
    let n = 0;
    const lista = alvos().sort(function (a, b) { return Math.abs(a.x - p.x) - Math.abs(b.x - p.x); });
    for (const e of lista) {
      const dx = (e.x - p.x) * p.dir;
      if (dx < -20 || dx > alc + 26 * e.k) continue;
      if (Math.abs(e.y - p.y) > 110 * e.k) continue;
      bate(e, dano, p.x, txt, empurra);
      n++;
      if (max && n >= max) break;
    }
    return n;
  }
  function soco() {
    viraPara(DIF.SOCO_ALC);
    p.combo = p.combo >= 3 ? 1 : p.combo + 1; p.comboT = DIF.COMBO_T;
    const gancho = p.combo === 3;
    const dano = DIF.SOCO_DANO * DIF.LUVAS[nivel('luvas')] * (gancho ? DIF.GANCHO : 1);
    p.atk = gancho ? 'gancho' : 'soco'; p.atkT = gancho ? 0.28 : 0.18; p.cd = gancho ? 0.32 : DIF.SOCO_CD;
    stats.socos++;
    const n = acerta(DIF.SOCO_ALC, dano, gancho ? 'POW!' : escolhe(['PAF!', 'PIM!', 'TUM!']), gancho ? 2.2 : 1, gancho ? 3 : 2);
    sfx(n ? 'kick' : 'whoosh');
    if (n && gancho) abana(0.15);
  }
  function pontape() {
    if (!p.noChao && p.y < -50) {
      // o pontapé voador
      p.voador = { t: 0, hit: {} }; p.atk = 'voador'; p.atkT = 1; p.cd = DIF.PONTAPE_CD;
      stats.voadores++; sfx('whoosh');
      return;
    }
    viraPara(DIF.PONTAPE_ALC);
    const dano = DIF.PONTAPE_DANO * DIF.BOTAS[nivel('botas')];
    p.atk = 'pontape'; p.atkT = 0.3; p.cd = DIF.PONTAPE_CD; p.combo = 0;
    stats.pontapes++;
    const n = acerta(DIF.PONTAPE_ALC, dano, escolhe(['BUM!', 'ZÁS!', 'PUM!']), 1.6, 3);
    sfx(n ? 'kick' : 'whoosh');
  }
  function voadorToca() {
    for (const e of alvos()) {
      if (p.voador.hit[e.id]) continue;
      if (Math.abs(e.x - (p.x + p.dir * 30)) < 50 + 26 * e.k && Math.abs((e.y - 60 * e.k) - (p.y - 50)) < 90 * e.k) {
        p.voador.hit[e.id] = 1;
        bate(e, DIF.VOADOR_DANO * DIF.BOTAS[nivel('botas')], p.x, 'ZÁS!', 2.4);
        abana(0.15);
      }
    }
  }
  function giro() {
    p.giro = DIF.GIRO_T; p.giroCd = DIF.GIRO_CD; p.atk = 'giro'; p.atkT = DIF.GIRO_T; p.cd = 0.3;
    stats.giros++;
    sfx('tornado'); abana(0.2);
    fxs.push({ tipo: 'giro', x: p.x, y: p.y, t: 0, T: 0.5, R: DIF.GIRO_R });
    for (const e of alvos()) if (Math.abs(e.x - p.x) < DIF.GIRO_R + 20 * e.k && Math.abs(e.y - p.y) < 160) bate(e, DIF.GIRO_DANO * DIF.BOTAS[nivel('botas')], p.x, 'UAU!', 2.6);
    // e as tartes que vêm no ar voltam para trás
    for (const b of balas) if (Math.abs(b.x - p.x) < DIF.GIRO_R) b.morto = true;
  }

  /* ---------- o amigo comprado na loja ---------- */
  function atualizaAmigo(dt) {
    if (!amigoH) return;
    const a = amigoH;
    a.t += dt; a.cd -= dt; a.atkT = Math.max(0, a.atkT - dt);
    // vai atrás de quem estiver mais perto; se não há ninguém, segue-nos
    let alvo = null, bd = 1e9;
    for (const e of alvos()) { const d = Math.abs(e.x - a.x); if (d < bd && d < 600) { bd = d; alvo = e; } }
    let tx = p.x - p.dir * 90;
    if (alvo) tx = alvo.x - sgn(alvo.x - a.x) * 70;
    const dx = tx - a.x;
    const v = Math.abs(dx) > 20 ? sgn(dx) * Math.min(DIF.VEL * 0.95, Math.abs(dx) * 3) : 0;
    a.x += v * dt;
    a.anda = Math.abs(v) > 30;
    if (a.anda) a.passo += dt * Math.abs(v) / 32;
    if (alvo) a.dir = sgn(alvo.x - a.x); else if (Math.abs(p.x - a.x) > 20) a.dir = sgn(p.x - a.x);
    if (arena) a.x = clamp(a.x, arena.x0 + 20, arena.x1 - 20);
    if (alvo && bd < 95 + 20 * alvo.k && a.cd <= 0 && p.descansa <= 0) {
      a.cd = DIF.AMIGO_CD; a.atkT = 0.2;
      bate(alvo, DIF.AMIGO_DANO, a.x, 'PAF!', 0.8);
      sfx('pop');
    }
  }

  /* ---------- acertar nos maus: abanam, ficam tontos, dão moedas e pedem desculpa ---------- */
  function bate(e, dano, deX, txt, empurra) {
    if (e.estado === 'amigo' || e.estado === 'tonto') return;
    e.tont += dano; e.flash = 0.15; e.abana = 0.35;
    const k = e.M.chefe ? 0.25 : 1;
    e.vx += sgn(e.x - deX) * 200 * (empurra || 1) * k;
    if (!e.M.chefe && e.estado === 'prepara' && Math.random() < 0.4) { e.estado = 'anda'; e.atkCd = rnd(0.8, 1.4); }
    if (txt) texto(txt, e.x + rnd(-20, 20), e.y - 140 * e.k);
    for (let i = 0; i < 5; i++) parts.push({ tipo: 'brilho', x: e.x + rnd(-20, 20), y: e.y - 90 * e.k, vx: rnd(-200, 200), vy: rnd(-260, 40), t: 0, life: rnd(0.3, 0.6), cor: escolhe(['#ffd60a', '#ffffff', '#ffb703']) });
    if (e.tont >= e.need) ficaTonto(e);
  }
  function ficaTonto(e) {
    e.estado = 'tonto'; e.tontoT = DIF.TONTO_T * (e.M.chefe ? 1.6 : 1); e.vx *= 0.5;
    sfx('giggle');
    // as moedas!
    const n = e.M.moedas + (ronda - 1);
    for (let i = 0; i < n; i++) parts.push({ tipo: 'moeda', x: e.x, y: e.y - 70 * e.k, vx: rnd(-220, 220), vy: rnd(-700, -380), t: 0, life: 9, apanha: true });
    sfx('ping');
    if (e.M.chefe) {
      diz(e.M.nome.replace(/^o /, 'O ') + ' está tonto!', true);
      for (const o of ents) if (o !== e && o.vivo && o.estado !== 'amigo' && o.estado !== 'tonto') ficaTonto(o);
    }
  }
  function ficaAmigo(e) {
    e.estado = 'amigo'; e.amigoT = 0; e.vx = 0;
    stats.amigos++;
    estrelas(e.M.chefe ? 5 : 1);
    sfx('heart');
    e.balao = { txt: e.M.chefe ? FALA_CHEFE[e.tipo] : escolhe(DESCULPA), t: 2.4 };
    for (let i = 0; i < 8; i++) parts.push({ tipo: 'coracao', x: e.x + rnd(-30, 30), y: e.y - 80 * e.k - rnd(0, 40), vx: rnd(-60, 60), vy: rnd(-180, -60), t: 0, life: rnd(0.8, 1.3), cor: '#ff5d8f' });
    if (p.hp < hpMax() && (Math.random() < 0.25 || e.M.chefe)) parts.push({ tipo: 'item', apanha: true, x: e.x, y: -30, vx: 0, vy: 0, t: 0, life: 12 });
    if (e.M.chefe) {
      chefesAmigos.push(e.tipo);
      diz(FALA_CHEFE[e.tipo], true);
      for (let i = 0; i < 50; i++) parts.push({ tipo: 'confete', x: e.x + rnd(-200, 200), y: -rnd(250, 450), vx: rnd(-80, 80), vy: rnd(-50, 120), t: 0, life: rnd(1.5, 2.5), cor: escolhe(['#f72585', '#ffd60a', '#4cc9f0', '#80ed99', '#ff9f1c']) });
    } else if (falaT <= 0) diz(e.balao.txt);
  }

  /* ---------- quando nos acertam ---------- */
  function acertaHeroi(deX, forca) {
    if (p.inv > 0 || p.descansa > 0 || p.giro > 0 || fase !== 'joga') return false;
    p.hp -= 1; p.inv = DIF.INVUL; stats.toques++;
    p.vx = sgn(p.x - deX) * DIF.EMPURRA * (forca || 1); p.voador = null;
    if (p.noChao) { p.vy = -360; p.noChao = false; }
    sfx('boing'); abana(0.2);
    texto('Ui!', p.x, p.y - 150, '#4361ee');
    if (p.hp <= 0) descansa();
    return true;
  }
  function descansa() {
    p.hp = 0; p.descansa = DIF.DESCANSA; p.vx = 0; p.vy = 0; p.y = 0; p.noChao = true; p.voador = null; p.giro = 0;
    stats.descansos++;
    balas = [];
    for (const e of ents) { if (e.estado === 'prepara' || e.estado === 'ataca') e.estado = 'anda'; e.atkCd = Math.max(e.atkCd, DIF.DESCANSA + rnd(0.6, 1.4)); }
    diz('Estou cansado. Vou descansar um bocadinho.', true);
    sfx('uuu');
  }

  /* =====================================================================
     A LOJA DO SENHOR
     ===================================================================== */
  function verLojas() {
    if (arena || fase !== 'joga' || p.descansa > 0) return;
    for (const l of lojas) {
      const d = Math.abs(p.x - l.x);
      if (!l.pronta && d > 200) l.pronta = true;
      if (l.pronta && d < DIF.LOJA_PERTO && p.noChao) { l.pronta = false; abreLoja(); return; }
    }
  }
  function abreLoja() {
    lojaAberta = true; lojaMsg = { t: 0, ok: true };
    p.vx = 0;
    sfx('door');
    diz(guardado.moedas > 0 ? 'Olá! Bem-vindo à minha loja! Toca no que quiseres comprar!' : 'Olá! Ainda não tens moedas. Vai lutar e volta cá!', true);
  }
  function fechaLoja() {
    lojaAberta = false; sfx('door');
    diz('Adeus! Volta sempre!', true);
  }
  function precoDe(it) { const n = nivel(it.id); return n < it.precos.length ? it.precos[n] : null; }
  function comprar(id) {
    const it = LOJA.find(function (x) { return x.id === id; });
    if (!it) return 'nao-existe';
    const preco = precoDe(it);
    if (preco === null) { diz('Já tens isso!', true); sfx('boing'); return 'ja-tem'; }
    if (guardado.moedas < preco) {
      diz('Faltam moedas! Vai lutar e volta!', true); sfx('boing');
      lojaMsg = { t: 1, ok: false, id: id };
      return 'faltam';
    }
    const n = nivel(it.id);
    guardado.moedas -= preco;
    guardado.compras[it.id] = n + 1;
    guarda();
    stats.compras.push(it.id);
    sfx('tada');
    diz('Obrigado! ' + it.fala[n], true);
    lojaMsg = { t: 1.2, ok: true, id: id };
    if (it.id === 'coracao') p.hp = Math.min(hpMax(), p.hp + 1);
    if (it.id === 'amigo' && !amigoH) amigoH = { x: p.x - 90, y: 0, dir: 1, passo: 0, cd: 0, atkT: 0, t: 0 };
    return 'comprado';
  }
  // os cartões da loja, em píxeis do ecrã
  function lojaLayout() {
    const W = G.W, H = G.H;
    const deitado = W > H * 1.1;
    const topo = Math.min(120, H * 0.2);
    const cols = deitado ? 4 : 2, linhas = Math.ceil(LOJA.length / cols);
    const mx = 14, gap = 12, baixo = 96;   // em baixo fica o ✖ para sair (em cima estão o 🏠 e o 🔊)
    const areaW = Math.min(W - mx * 2, deitado ? 980 : 520), areaH = H - topo - baixo;
    const cw = (areaW - gap * (cols - 1)) / cols, ch = Math.min(cw * 1.05, (areaH - gap * (linhas - 1)) / linhas);
    const x0 = (W - areaW) / 2, y0 = topo + 6;
    const cartoes = LOJA.map(function (it, i) {
      const cx = i % cols, cy = Math.floor(i / cols);
      return { it: it, x: x0 + cx * (cw + gap), y: y0 + cy * (ch + gap), w: cw, h: ch };
    });
    const fecha = { x: W / 2, y: H - baixo / 2 - 4, r: 36 };
    return { cartoes: cartoes, fecha: fecha, topo: topo };
  }
  function atualizaLoja(dt) {
    if (lojaMsg) lojaMsg.t = Math.max(0, lojaMsg.t - dt);
    const I = G.input;
    if (piloto) {
      PI.cd -= dt;
      if (PI.cd > 0) return;
      PI.cd = 0.8;
      const pode = LOJA.filter(function (it) { const pr = precoDe(it); return pr !== null && pr <= guardado.moedas && it.id !== 'chapeu' && it.id !== 'capa'; })
        .sort(function (a, b) { return precoDe(a) - precoDe(b); });
      if (pode.length) comprar(pode[0].id); else fechaLoja();
      return;
    }
    if (!I) return;
    if (I.justPressed('left')) { fechaLoja(); return; }   // no teclado, a seta ◀ também sai
    if (I.tap) {
      const L = lojaLayout(), tx = I.tap.x, ty = I.tap.y;
      if (Math.hypot(tx - L.fecha.x, ty - L.fecha.y) < L.fecha.r + 10) { fechaLoja(); return; }
      for (const c of L.cartoes) if (tx >= c.x && tx <= c.x + c.w && ty >= c.y && ty <= c.y + c.h) { comprar(c.it.id); return; }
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
    fila = lista.map(function (tipo, k) { return { tipo: tipo, t: k === 0 ? 0.4 : 1.0, lado: k % 2 ? -1 : 1 }; });
    if (chefe) { diz(Z().fala, true); sfx('roar'); }
    else { sfx('whistle'); if (i === 0 && zona === 0 && ronda === 1) diz('Cuidado! Dá-lhes socos e pontapés!', true); }
  }
  function nasce(f) {
    const M = MAUS[f.tipo];
    const lado = f.lado;
    const x = lado > 0 ? arena.x1 + 60 : arena.x0 - 60;
    const e = { id: nId++, tipo: f.tipo, M: M, x: x, y: 0, vx: 0, vy: 0, dir: -lado, k: M.k || 1,
      need: M.need * forte(), tont: 0, estado: 'anda', atkCd: rnd(1.2, 2.2), t: rnd(0, 5), passo: 0, flash: 0, abana: 0, entrando: true,
      pele: M.P.pele || escolhe(PELES), vivo: true, balao: null };
    if (M.chefe) { chefeRef = e; e.atkCd = 1.6; }
    ents.push(e); arena.membros.push(e);
  }
  function fechaArena() {
    const foiChefe = arena.chefe;
    arena = null;
    if (foiChefe) {
      fase = 'passa'; faseT = 0;
      tempos.push(Math.round(tZona));
      stats.porZona.push({ zona: Z().id, t: Math.round(tZona), toques: stats.toques, moedas: guardado.moedas });
      sfx('tada');
      if (G.banner) G.banner(zona + 1 < ZONAS.length ? '⭐ ' + ZONAS[zona + 1].icone + ' ▶' : '🎉 FESTA! 🎉', 2000);
    } else {
      vamosT = 3; sfx('star'); diz('Muito bem! Vamos!');
    }
  }
  function atacantes() {
    let n = 0;
    for (const e of ents) if (e.vivo && (e.estado === 'prepara' || e.estado === 'ataca')) n++;
    return n;
  }

  function atualizaEnt(e, dt) {
    const M = e.M;
    e.t += dt; e.flash = Math.max(0, e.flash - dt); e.abana = Math.max(0, e.abana - dt);
    if (e.balao) { e.balao.t -= dt; if (e.balao.t <= 0) e.balao = null; }
    // a gravidade (os maus também saltam no pisão e voam um bocadinho com o gancho)
    if (e.y < 0 || e.vy < 0) { e.vy += DIF.GRAV * dt; e.y += e.vy * dt; if (e.y >= 0) { e.y = 0; e.vy = 0; if (e.estado === 'ataca' && e.atk === 'pisao') aterraPisao(e); } }
    if (e.estado === 'amigo') {
      e.amigoT += dt;
      if (M.chefe) {
        e.vx *= 0.9; e.x += e.vx * dt;
        if (Math.abs(p.x - e.x) > 20) e.dir = sgn(p.x - e.x);
      } else if (e.amigoT > 1.6) {
        // vai-se embora a acenar
        e.dir = -1; e.x -= 170 * dt; e.passo += dt * 6;
        if (e.x < camX - 150) e.vivo = false;
      }
      return;
    }
    if (e.estado === 'tonto') {
      e.tontoT -= dt; e.vx *= 0.88; e.x += e.vx * dt;
      if (e.tontoT <= 0) ficaAmigo(e);
      return;
    }
    const vel = M.vel * (1 + (ronda - 1) * 0.08);
    const dx = p.x - e.x, adx = Math.abs(dx);
    e.x += e.vx * dt * 0.6; e.vx *= Math.pow(0.02, dt);   // o empurrão das pancadas
    if (e.entrando) {
      e.dir = sgn(dx);
      e.x += e.dir * vel * dt;
      if (e.x > arena.x0 + 40 && e.x < arena.x1 - 40) e.entrando = false;
      e.passo += dt * 8;
      return;
    }
    e.x = clamp(e.x, arena ? arena.x0 + 20 : -1e9, arena ? arena.x1 - 20 : 1e9);
    if (e.estado === 'anda') {
      if (adx > 10) e.dir = sgn(dx);
      let want = 0;
      if (adx > M.dist[1]) want = sgn(dx);
      else if (adx < M.dist[0]) want = -sgn(dx);
      if (p.descansa > 0) want = adx < 260 ? -sgn(dx) : 0;
      // não se põem todos em cima uns dos outros
      for (const o of ents) if (o !== e && o.vivo && o.estado !== 'amigo' && Math.abs(o.x - e.x) < 50) want += sgn(e.x - o.x) * 0.5;
      const v = clamp(want, -1, 1) * vel;
      e.x += v * dt;
      e.anda = Math.abs(v) > 20;
      if (e.anda) e.passo += dt * vel / 32;
      e.atkCd -= dt;
      if (e.atkCd <= 0 && p.descansa <= 0 && atacantes() < DIF.ATAQUE_MAX && e.x > camX && e.x < camX + vw()) comecaAtaque(e);
    } else if (e.estado === 'prepara') {
      e.anda = false;
      e.prep -= dt;
      if (e.atk !== 'investida') e.dir = sgn(dx) || e.dir;
      if (e.prep <= 0) fazAtaque(e);
    } else if (e.estado === 'ataca') {
      e.atT -= dt;
      if (e.atk === 'soco') {
        e.x += e.dir * 380 * dt;
        if (!e.bateu && Math.abs(p.x - e.x) < DIF.SOCO_MAU * e.k && sgn(p.x - e.x) === e.dir && p.y > -100) { e.bateu = true; acertaHeroi(e.x, 1); }
      } else if (e.atk === 'investida') {
        e.x += e.dir * 600 * dt; e.passo += dt * 18;
        if (!e.bateu && Math.abs(p.x - e.x) < 50 * e.k && p.y > -70) { e.bateu = true; acertaHeroi(e.x, 1.6); }
        if (arena && (e.x <= arena.x0 + 22 || e.x >= arena.x1 - 22)) e.atT = 0;
      }
      if (e.atT <= 0 && !(e.atk === 'pisao' && e.y < 0)) { e.estado = 'anda'; e.atkCd = rnd(M.cd[0], M.cd[1]) / Math.sqrt(forte()); }
    }
  }
  function comecaAtaque(e) {
    e.atk = escolhe(e.M.ataques);
    const adx = Math.abs(p.x - e.x);
    if (e.atk === 'soco' && adx > 260) e.atk = e.M.ataques.indexOf('tarte') >= 0 ? 'tarte' : (e.M.ataques.indexOf('investida') >= 0 ? 'investida' : 'soco');
    if (e.atk === 'soco' && adx > 260) { e.atkCd = 0.5; return; }   // longe demais: chega-se primeiro
    e.estado = 'prepara'; e.prep = DIF.AVISO * (e.M.chefe ? 1.15 : 1) * (e.atk === 'investida' ? 1.3 : 1);
    e.dir = sgn(p.x - e.x) || e.dir;
    if (e.M.chefe && e.atk === 'investida') diz('Salta!');
  }
  function fazAtaque(e) {
    e.estado = 'ataca'; e.bateu = false;
    if (e.atk === 'soco') { e.atT = 0.22; sfx('whoosh'); }
    else if (e.atk === 'investida') { e.atT = 1.3; sfx('roar'); }
    else if (e.atk === 'tarte') {
      e.atT = 0.3; sfx('whoosh');
      balas.push({ tipo: 'tarte', x: e.x + e.dir * 30 * e.k, y: -70 * e.k, vx: e.dir * DIF.TARTE_V, vy: -120, t: 0 });
    } else if (e.atk === 'pisao') {
      e.atT = 0.2; e.vy = -820; e.y = -1; sfx('hop');
    }
  }
  function aterraPisao(e) {
    sfx('smash'); abana(0.3);
    fxs.push({ tipo: 'poeira', x: e.x, y: 0, t: 0, T: 0.5 });
    for (const s of [-1, 1]) balas.push({ tipo: 'onda', x: e.x + s * 40, y: 0, vx: s * DIF.ONDA_V, vy: 0, t: 0 });
  }
  function atualizaBalas(dt) {
    for (const b of balas) {
      b.t += dt;
      if (b.tipo === 'tarte') { b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > -20) { b.morto = true; fxs.push({ tipo: 'plaf', x: b.x, y: 0, t: 0, T: 0.6 }); } }
      else { b.x += b.vx * dt; if (b.t > 2.4) b.morto = true; }
      if (arena && (b.x < arena.x0 - 40 || b.x > arena.x1 + 40)) b.morto = true;
      if (b.morto) continue;
      // um soco ou um pontapé na tarte desfá-la
      if (b.tipo === 'tarte' && p.atkT > 0 && (p.atk === 'soco' || p.atk === 'gancho' || p.atk === 'pontape') && Math.abs(b.x - (p.x + p.dir * 60)) < 60 && Math.abs(b.y - (p.y - 80)) < 60) {
        b.morto = true; texto('PLAF!', b.x, b.y - 30, '#ffffff'); sfx('splash'); continue;
      }
      const alto = b.tipo === 'onda' ? 34 : 40;
      if (Math.abs(b.x - p.x) < 34 && (p.y - (b.tipo === 'onda' ? 0 : -60)) > -alto - 50 && Math.abs((p.y - 60) - (b.y - (b.tipo === 'onda' ? 20 : 0))) < (b.tipo === 'onda' ? 70 : 70)) {
        if (acertaHeroi(b.x - b.vx * 0.1, 1)) { b.morto = true; if (b.tipo === 'tarte') texto('PLAF!', p.x, p.y - 120, '#ffffff'); }
      }
    }
    balas = balas.filter(function (b) { return !b.morto; });
  }

  /* ---------- partículas e moedas ---------- */
  function atualizaParts(dt) {
    for (const q of parts) {
      q.t += dt;
      if (q.tipo === 'moeda') {
        if (q.t < 0.7) {
          q.vy += DIF.GRAV * dt; q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.y > 0) { q.y = 0; q.vy *= -0.45; q.vx *= 0.6; }
        } else {
          // voa sozinha para a carteira
          const tx = p.x, ty = p.y - 70, dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy) || 1;
          const v = 500 + (q.t - 0.7) * 1400;
          q.x += dx / d * Math.min(d, v * dt); q.y += dy / d * Math.min(d, v * dt);
          if (d < 30) apanhaMoeda(q);
        }
        continue;
      }
      if (q.tipo === 'item') {
        if (Math.abs(q.x - p.x) < 50 && Math.abs(q.y - (p.y - 30)) < 80) { q.t = q.life; p.hp = Math.min(hpMax(), p.hp + 1); sfx('heart'); texto('❤️', p.x, p.y - 150, '#ff5d8f'); }
        continue;
      }
      q.vy += (q.tipo === 'confete' ? 140 : 520) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
    }
    parts = parts.filter(function (q) { return q.t < q.life; });
  }
  function apanhaMoeda(q) {
    q.t = q.life;
    guardado.moedas = Math.min(9999, guardado.moedas + 1);
    stats.moedas++;
    sfx('ping');
    guarda();
  }

  /* =====================================================================
     O PILOTO AUTOMÁTICO (para medir o jogo)
     ===================================================================== */
  function autopiloto(dt) {
    const inp = { ax: 0 };
    PI.cd -= dt;
    if (p.descansa > 0) return inp;
    const lista = alvos();
    let alvo = null, bd = 1e9;
    for (const e of lista) { const d = Math.abs(e.x - p.x); if (d < bd) { bd = d; alvo = e; } }
    // perigos: investidas, ondas e tartes
    let perigo = false;
    for (const e of lista) if (e.estado === 'ataca' && e.atk === 'investida' && Math.abs(e.x - p.x) < 260 && sgn(p.x - e.x) === e.dir) perigo = true;
    for (const b of balas) if (Math.abs(b.x - p.x) < 140 && sgn(p.x - b.x) === sgn(b.vx)) perigo = true;
    if (perigo && p.noChao && Math.random() > DIF.PILOTO_FALHA * dt * 10) inp.salta = true;
    if (!p.noChao && p.vy > 0 && p.y < -80 && alvo && bd < 260 && Math.random() < 0.05) inp.pontape = true;
    if (alvo) {
      const dx = alvo.x - p.x;
      if (Math.abs(dx) > 85) inp.ax = sgn(dx);
      else if (Math.abs(dx) < 30) inp.ax = -sgn(dx) * 0.5;
      if (Math.abs(dx) < 120 && PI.cd <= 0) {
        PI.cd = 0.24;
        if (tem('giro') && p.giroCd <= 0 && lista.length >= 2) inp.giro = true;
        else if (Math.random() < 0.35) inp.pontape = true; else inp.soco = true;
      }
    } else if (!arena) {
      inp.ax = 1;
    } else inp.ax = 0;
    return inp;
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    if (G.real) G.real.segue(camX * vscale(), 0);      // as texturas do chão andam com o mundo
    if (!p) return;
    const vs = vscale(), W = vw(), H = vh(), chao = chaoY();
    if (fase === 'festa') { festa(c, t); return; }
    c.save(); c.scale(vs, vs);
    fundo(c, W, H, chao, t);
    c.save(); c.translate(-camX, chao);
    for (const l of lojas) banca(c, l.x, t);
    if (arena) muros(c, t);
    for (const f of fxs) desenhaFx(c, f);
    // de trás para a frente: os amigos que se vão embora, os maus, o amigo, o lutador
    const ordem = ents.slice().sort(function (a, b) { return (a.estado === 'amigo' ? 0 : 1) - (b.estado === 'amigo' ? 0 : 1); });
    for (const e of ordem) desenhaMau(c, e, t);
    if (amigoH) desenhaAmigoH(c, t);
    desenhaHeroi(c, t);
    for (const b of balas) desenhaBala(c, b, t);
    for (const q of parts) desenhaPart(c, q, t);
    for (const tx of textos) {
      const a = 1 - tx.age / tx.life;
      c.globalAlpha = Math.max(0, a);
      G.gfx.label(c, tx.t, tx.x, tx.y - tx.age * 60, 30 + (1 - a) * 8, tx.cor, 'center', '#3a0ca3');
      c.globalAlpha = 1;
    }
    // balões de fala (no máximo dois)
    let nb = 0;
    for (const e of ents) if (e.balao && nb < 2 && e.x > camX && e.x < camX + W) { nb++; balao(c, e.x, e.y - 175 * e.k, e.balao.txt); }
    // a seta "vamos" depois de cada luta
    if (!arena && vamosT > 0) G.gfx.label(c, '▶ ▶', p.x + 160, -260 + Math.sin(t * 6) * 8, 46, '#ffd60a', 'center', '#3a0ca3');
    c.restore();
    c.restore();
    if (fase === 'passa') {
      c.fillStyle = 'rgba(255,255,255,' + Math.min(0.6, faseT * 0.4).toFixed(2) + ')'; c.fillRect(0, 0, G.W, G.H);
    }
    hud(c, t);
    if (lojaAberta) desenhaLoja(c, t);
  };

  function fundo(c, W, H, chao, t) {
    const d = Z();
    const g = c.createLinearGradient(0, 0, 0, chao);
    g.addColorStop(0, d.ceu[0]); g.addColorStop(1, d.ceu[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (d.tarde) { c.fillStyle = '#ffd166'; c.beginPath(); c.arc(W * 0.78, chao * 0.45, 46, 0, TAU); c.fill(); }
    else G.gfx.sun(c, W * 0.85, 80, 36, t);
    for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 380 - camX * 0.08 + t * 8) % (W + 300) + W + 300) % (W + 300) - 150, 70 + i * 34, 0.8 + (i % 2) * 0.3, 0.8);
    // ao longe (paralaxe)
    const off = camX * 0.3;
    for (let i = -1; i < W / 160 + 2; i++) {
      const k = Math.floor(off / 160) + i, x = k * 160 - off, hh = 90 + h01(k + zona * 31) * 110;
      c.fillStyle = d.longe;
      if (d.id === 'parque') { c.beginPath(); c.arc(x + 80, chao - hh * 0.6, 70, 0, TAU); c.fill(); c.fillRect(x + 72, chao - hh * 0.6, 16, hh * 0.6); }
      else if (d.id === 'mercado') {
        c.fillRect(x + 10, chao - hh, 140, hh);
        c.fillStyle = 'rgba(255,255,255,.35)'; for (let j = 0; j < 3; j++) c.fillRect(x + 25 + j * 42, chao - hh + 20, 24, 30);
      } else {
        c.fillRect(x + 10, chao - hh - 40, 140, hh + 40);
        c.fillStyle = 'rgba(255,255,255,.3)';
        for (let j = 0; j < 3; j++) for (let r = 0; r < 3; r++) c.fillRect(x + 28 + j * 40, chao - hh - 20 + r * 40, 20, 24);
      }
    }
    // perto: coisas de cada zona
    const off2 = camX;
    for (let i = -1; i < W / 420 + 2; i++) {
      const k = Math.floor(off2 / 420) + i, x = k * 420 - off2 + 120;
      if (d.id === 'parque') arvore(c, x, chao, k);
      else if (d.id === 'rua') candeeiro(c, x, chao);
      else if (d.id === 'mercado') bancaFruta(c, x, chao, k);
      else chamine(c, x, chao, k);
    }
    // o chão
    c.fillStyle = d.chao; c.fillRect(0, chao, W, H - chao);
    c.fillStyle = d.chao2; c.fillRect(0, chao, W, 10);
    if (d.id === 'rua') { c.fillStyle = 'rgba(255,255,255,.6)'; for (let x = -((camX) % 120); x < W; x += 120) c.fillRect(x, chao + 40, 60, 8); }
    if (d.id === 'telhados') { c.fillStyle = 'rgba(0,0,0,.12)'; for (let x = -((camX) % 50); x < W; x += 50) { c.beginPath(); c.arc(x + 25, chao + 26, 22, Math.PI, TAU); c.fill(); } }
  }
  function arvore(c, x, chao, k) {
    c.fillStyle = '#8d5524'; c.fillRect(x - 10, chao - 120, 20, 120);
    c.fillStyle = h01(k) > 0.5 ? '#52b788' : '#40916c';
    c.beginPath(); c.arc(x, chao - 150, 60, 0, TAU); c.arc(x - 40, chao - 120, 40, 0, TAU); c.arc(x + 40, chao - 120, 40, 0, TAU); c.fill();
  }
  function candeeiro(c, x, chao) {
    c.fillStyle = '#495057'; c.fillRect(x - 4, chao - 190, 8, 190);
    c.fillRect(x - 4, chao - 190, 40, 8);
    c.fillStyle = '#ffe066'; c.beginPath(); c.arc(x + 34, chao - 176, 10, 0, TAU); c.fill();
  }
  function bancaFruta(c, x, chao, k) {
    const cores = ['#e63946', '#ffd60a', '#80b918', '#f77f00'];
    c.fillStyle = '#8d5524'; c.fillRect(x - 70, chao - 60, 140, 60);
    for (let i = 0; i < 6; i++) { c.fillStyle = cores[(i + k) % 4]; c.beginPath(); c.arc(x - 55 + i * 22, chao - 66, 11, 0, TAU); c.fill(); }
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#ffffff' : cores[k & 3]; c.fillRect(x - 80 + i * 23, chao - 150, 23, 26); }
    c.fillStyle = '#6c757d'; c.fillRect(x - 76, chao - 124, 6, 64); c.fillRect(x + 70, chao - 124, 6, 64);
  }
  function chamine(c, x, chao, k) {
    c.fillStyle = '#9d0208'; c.fillRect(x - 20, chao - 110, 40, 110);
    c.fillStyle = '#6a040f'; c.fillRect(x - 26, chao - 118, 52, 12);
    c.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < 3; i++) { const yy = chao - 140 - i * 26; c.beginPath(); c.arc(x + Math.sin(i + k) * 10, yy, 12 + i * 4, 0, TAU); c.fill(); }
  }
  function muros(c, t) {
    // as fitas que fecham a luta (para a criança perceber que tem de ficar ali)
    for (const x of [arena.x0 + 8, arena.x1 - 8]) {
      c.fillStyle = '#f77f00'; c.fillRect(x - 6, -90, 12, 90);
      for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#f77f00'; c.fillRect(x - 6, -90 + i * 30, 12, 30); }
      c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(x, -96, 9, 0, TAU); c.fill();
    }
  }

  /* ---------- a banca do senhor da loja ---------- */
  function banca(c, x, t) {
    if (x < camX - 300 || x > camX + vw() + 300) return;
    c.save(); c.translate(x, 0);
    // o toldo às riscas
    c.fillStyle = '#8d5524'; c.fillRect(-110, -200, 10, 200); c.fillRect(100, -200, 10, 200);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = i % 2 ? '#ffffff' : '#e63946';
      c.beginPath(); c.moveTo(-120 + i * 26.6, -210); c.lineTo(-120 + (i + 1) * 26.6, -210); c.lineTo(-120 + (i + 1) * 26.6, -178); c.arc(-120 + (i + 0.5) * 26.6, -178, 13.3, 0, Math.PI); c.closePath(); c.fill();
    }
    // a placa com a moeda
    c.fillStyle = '#ffd166'; G.gfx.rr(c, -44, -262, 88, 46, 12); c.fill(); c.strokeStyle = '#8d5524'; c.lineWidth = 3; c.stroke();
    moeda(c, -16, -239, 14, t);
    G.gfx.label(c, '🛒', 18, -238, 26, '#000', 'center', 'none');
    // o senhor atrás do balcão
    c.save(); c.translate(0, -44); c.scale(1.05, 1.05);
    const o = { t: t, expr: 'feliz', cima: Math.sin(t * 2) > 0.6 };
    D().pessoa(c, SENHOR_P, o);
    extras(c, 'senhor', o, t);
    c.restore();
    // o balcão com as coisas à venda
    c.fillStyle = '#bc6c25'; c.fillRect(-100, -70, 200, 70); c.strokeStyle = '#7f4f24'; c.lineWidth = 3; c.strokeRect(-100, -70, 200, 70);
    c.font = '26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    ['🥊', '👟', '❤️', '🛹'].forEach(function (ic, i) { c.fillText(ic, [-80, -50, 50, 80][i], -86 + Math.sin(t * 3 + i) * 2); });
    c.restore();
    // a seta a convidar
    const perto = Math.abs(p.x - x) < 260 && !arena;
    if (perto && !lojaAberta) G.gfx.label(c, '⬇', x, -300 + Math.sin(t * 5) * 8, 40, '#ffd60a', 'center', '#3a0ca3');
  }

  function moeda(c, x, y, r, t) {
    const w = Math.abs(Math.cos((t || 0) * 3)) * 0.6 + 0.4;
    c.save(); c.translate(x, y); c.scale(w, 1);
    c.fillStyle = '#e09f3e'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.fill();
    c.strokeStyle = '#b5651d'; c.lineWidth = Math.max(1, r * 0.12); c.beginPath(); c.arc(0, 0, r * 0.5, 0, TAU); c.stroke();
    c.restore();
  }

  /* ---------- os bonecos ---------- */
  // o que a pessoa partilhada não desenha: cabelos, chapéus, máscaras, bigodes, aventais
  function extras(c, id, o, t) {
    const HX = 3, HY = -104, R = 14;
    c.strokeStyle = D().CONTORNO; c.lineWidth = 1.5;
    if (id === 'lutador') {
      if (!o.chapeu) {
        c.fillStyle = '#5c3d2e'; c.beginPath(); c.arc(HX - 1, HY - 2, R * 1.05, Math.PI * 0.95, Math.PI * 1.95); c.closePath(); c.fill();
      }
      // a fita vermelha na testa, com as pontas a voar
      c.fillStyle = '#e63946'; c.fillRect(HX - R, HY - R * 0.55, R * 2, 5);
      const ab = Math.sin(t * 10) * 4;
      c.beginPath(); c.moveTo(HX - R, HY - R * 0.5); c.lineTo(HX - R - 14, HY - R * 0.2 + ab); c.lineTo(HX - R - 12, HY - R * 0.6 + ab); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(HX - R, HY - R * 0.4); c.lineTo(HX - R - 16, HY + R * 0.2 - ab); c.lineTo(HX - R - 10, HY - R * 0.1 - ab); c.closePath(); c.fill();
      if (o.chapeu) {
        c.fillStyle = '#222222'; c.fillRect(HX - R * 1.1, HY - R * 0.95, R * 2.2, 5); c.fillRect(HX - R * 0.7, HY - R * 2.3, R * 1.4, R * 1.4);
        c.fillStyle = '#e63946'; c.fillRect(HX - R * 0.7, HY - R * 1.2, R * 1.4, 4);
      }
    } else if (id === 'amigo') {
      c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(HX, HY - R * 0.3, R * 1.02, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
      c.fillRect(HX, HY - R * 0.45, R * 1.5, 5);
    } else if (id === 'senhor') {
      // careca com cabelo dos lados, bigode, avental branco e um chapeuzinho
      c.fillStyle = '#adb5bd'; c.beginPath(); c.arc(HX - R * 0.7, HY - R * 0.1, R * 0.45, 0, TAU); c.fill();
      c.fillStyle = '#5c4033'; c.beginPath(); c.ellipse(HX + R * 0.45, HY + R * 0.3, R * 0.55, R * 0.18, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; G.gfx.rr(c, -12, -84, 26, 36, 4); c.fill(); c.strokeStyle = '#ced4da'; c.stroke();
      c.fillStyle = '#ffd166'; c.fillRect(-4, -66, 10, 8);
      c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(HX, HY - R * 0.85, R * 0.9, R * 0.35, 0, Math.PI, TAU); c.fill();
    } else if (id === 'traquinas') {
      // boné ao contrário
      c.fillStyle = o.amigo ? '#80ed99' : '#3a86ff'; c.beginPath(); c.arc(HX, HY - R * 0.3, R * 1.02, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
      c.fillRect(HX - R * 1.7, HY - R * 0.45, R * 0.9, 5);
    } else if (id === 'ladrao' || id === 'chefeLadrao') {
      // gorro, a máscara nos olhos (cai quando fica amigo) e a camisola às riscas
      c.fillStyle = '#2b2d42'; c.beginPath(); c.arc(HX, HY - R * 0.25, R * 1.04, Math.PI, TAU); c.closePath(); c.fill();
      if (!o.amigo) { c.fillStyle = 'rgba(20,20,20,.85)'; c.fillRect(HX - R * 0.4, HY - R * 0.4, R * 1.4, R * 0.5); }
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 3; i++) c.fillRect(-15, -82 + i * 10, 30, 4);
      if (id === 'chefeLadrao') { c.fillStyle = '#222'; c.beginPath(); c.ellipse(HX + R * 0.45, HY + R * 0.3, R * 0.6, R * 0.2, 0, 0, TAU); c.fill(); }
    } else if (id === 'grandalhao') {
      c.fillStyle = '#3d2b1f'; c.beginPath(); c.ellipse(HX, HY - R * 0.95, R * 0.35, R * 0.18, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-20, -78, 40, 5);
    } else if (id === 'rei') {
      // a coroa de papel
      c.fillStyle = '#ffd60a'; c.beginPath();
      c.moveTo(HX - R, HY - R * 0.6); c.lineTo(HX - R, HY - R * 1.6); c.lineTo(HX - R * 0.5, HY - R * 1.1); c.lineTo(HX, HY - R * 1.8); c.lineTo(HX + R * 0.5, HY - R * 1.1); c.lineTo(HX + R, HY - R * 1.6); c.lineTo(HX + R, HY - R * 0.6); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e63946'; c.beginPath(); c.arc(HX, HY - R * 1.0, 3, 0, TAU); c.fill();
    } else if (id === 'cozinheiro') {
      c.fillStyle = '#ffffff'; c.fillRect(HX - R * 0.8, HY - R * 1.3, R * 1.6, R * 0.6);
      c.beginPath(); c.arc(HX - R * 0.4, HY - R * 1.6, R * 0.55, 0, TAU); c.arc(HX + R * 0.4, HY - R * 1.6, R * 0.55, 0, TAU); c.arc(HX, HY - R * 1.9, R * 0.6, 0, TAU); c.fill();
      c.fillStyle = '#5c4033'; c.beginPath(); c.ellipse(HX + R * 0.45, HY + R * 0.3, R * 0.6, R * 0.18, 0, 0, TAU); c.fill();
      c.fillStyle = '#e63946'; c.fillRect(-8, -86, 16, 6);
    } else if (id === 'bigodes') {
      c.fillStyle = '#e63946'; c.fillRect(HX - R, HY - R * 0.55, R * 2, 5);
      c.strokeStyle = '#111111'; c.lineWidth = 3; c.lineCap = 'round';
      const ab = Math.sin(t * 4) * 3;
      c.beginPath(); c.moveTo(HX + R * 0.3, HY + R * 0.3); c.quadraticCurveTo(HX - R * 0.3, HY + R * 0.6, HX - R * 0.4, HY + R * 1.6 + ab); c.stroke();
      c.beginPath(); c.moveTo(HX + R * 0.6, HY + R * 0.3); c.quadraticCurveTo(HX + R * 1.3, HY + R * 0.6, HX + R * 1.2, HY + R * 1.6 - ab); c.stroke();
    }
  }

  function desenhaHeroi(c, t) {
    c.save(); c.translate(p.x, p.y);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, -p.y, 30 * clamp(1 + p.y / 600, 0.4, 1), 7, 0, 0, TAU); c.fill();
    if (p.descansa > 0) banco(c);
    if (p.inv > 0 && p.descansa <= 0 && Math.floor(t * 12) % 2) c.globalAlpha = 0.55;
    const skate = tem('skate') && p.descansa <= 0;
    if (skate) { c.save(); c.scale(p.dir, 1); prancha(c, t); c.restore(); c.translate(0, -12); }
    c.save();
    if (p.descansa > 0) c.translate(0, -16);
    if (p.giro > 0) c.scale(Math.cos(p.giro * 30), 1);
    c.scale(p.dir, 1);
    const P = Object.assign({}, { pele: '#f1c27d', fato: '#1d70c2', bracos: '#1d70c2', pernas: '#264653', cara: 'lutador', larg: 1.0 });
    P.maos = ['#f1c27d', '#e63946', '#ffd60a'][nivel('luvas')];
    P.botas = ['#f8f9fa', '#3a86ff', '#ffd60a'][nivel('botas')];
    if (tem('capa')) P.capa = '#e63946';
    const o = { t: p.t, passo: p.passo, anda: p.anda && !skate, ar: !p.noChao, expr: p.inv > DIF.INVUL - 0.4 ? 'surpreso' : (p.atkT > 0 ? 'bravo' : 'feliz'), chapeu: tem('chapeu') };
    if (p.descansa > 0) { o.junto = true; o.expr = 'tonto'; o.anda = false; o.ar = false; }
    else if (p.atkT > 0) {
      if (p.atk === 'soco') o.mira = 0;
      else if (p.atk === 'gancho') o.mira = 0.95;
      else if (p.atk === 'pontape' || p.atk === 'voador') { o.chuta = true; o.ar = false; }
      else if (p.atk === 'giro') { o.chuta = true; o.mira = 0; }
    }
    if (skate && !o.ar) o.junto = true;
    D().pessoa(c, P, o);
    extras(c, 'lutador', o, t);
    // as luvas e as botas, grandes, quando se bate (para se ver bem o que se comprou)
    if (p.atkT > 0 && p.descansa <= 0) {
      if (p.atk === 'soco') luva(c, 48, -86, t);
      else if (p.atk === 'gancho') luva(c, 36, -116, t);
      else if (p.atk === 'pontape' || p.atk === 'voador' || p.atk === 'giro') bota(c, 56, -52, t);
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-6 - i * 4, -100 + i * 18); c.lineTo(-30 - i * 6, -100 + i * 18); c.stroke(); }
    }
    c.restore();
    if (p.descansa > 0) for (let i = 0; i < 3; i++) G.gfx.label(c, 'Z', 30 + i * 14, -140 - i * 22 - ((t * 30) % 20), 18 + i * 6, '#4361ee', 'center');
    c.restore();
  }
  function luva(c, x, y, t) {
    const n = nivel('luvas'), cor = ['#f1c27d', '#e63946', '#ffd60a'][n];
    c.fillStyle = cor; c.strokeStyle = D().CONTORNO; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y, 8 + n * 3, 7 + n * 2.5, 0, 0, TAU); c.fill(); c.stroke();
    if (n === 2) for (let i = 0; i < 3; i++) G.gfx.star(c, x + Math.cos(t * 8 + i * 2) * 18, y + Math.sin(t * 8 + i * 2) * 18, 4, '#ffffff', t);
  }
  function bota(c, x, y, t) {
    const n = nivel('botas'), cor = ['#f8f9fa', '#3a86ff', '#ffd60a'][n];
    c.fillStyle = cor; c.strokeStyle = D().CONTORNO; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y, 10 + n * 2.5, 6 + n * 1.5, 0, 0, TAU); c.fill(); c.stroke();
    if (n === 2) for (let i = 0; i < 3; i++) G.gfx.star(c, x + Math.cos(t * 8 + i * 2) * 18, y + Math.sin(t * 8 + i * 2) * 14, 4, '#ffffff', t);
  }
  function prancha(c, t) {
    c.fillStyle = '#ff006e'; c.strokeStyle = D().CONTORNO; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-34, -12); c.lineTo(30, -12); c.quadraticCurveTo(42, -12, 42, -20); c.lineTo(40, -6); c.lineTo(-34, -6); c.quadraticCurveTo(-42, -6, -42, -16); c.closePath(); c.fill(); c.stroke();
    for (const x of [-24, 22]) { c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(x, -3, 4.5, 0, TAU); c.fill(); c.stroke(); }
  }
  function banco(c) {
    c.fillStyle = '#8d5524'; c.fillRect(-46, -40, 92, 10); c.fillRect(-40, -30, 8, 30); c.fillRect(32, -30, 8, 30);
    c.fillRect(-46, -70, 92, 8);
  }
  function desenhaAmigoH(c, t) {
    const a = amigoH;
    if (a.x < camX - 100 || a.x > camX + vw() + 100) return;
    c.save(); c.translate(a.x, 0);
    c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0, 0, 24, 6, 0, 0, TAU); c.fill();
    c.scale(a.dir * 0.9, 0.9);
    const o = { t: a.t, passo: a.passo, anda: a.anda, expr: a.atkT > 0 ? 'bravo' : 'feliz', amigo: true };
    if (a.atkT > 0) o.mira = 0;
    D().pessoa(c, AMIGO_P, o);
    extras(c, 'amigo', o, t);
    c.restore();
  }
  function desenhaMau(c, e, t) {
    if (e.x < camX - 200 || e.x > camX + vw() + 200) return;
    const k = e.k, amigo = e.estado === 'amigo';
    c.save(); c.translate(e.x, e.y);
    c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0, -e.y, 26 * k, 6, 0, 0, TAU); c.fill();
    if (e.estado === 'prepara') { c.translate(Math.sin(t * 50) * 2, 0); G.gfx.label(c, '!', 0, -150 * k, 34, '#e63946', 'center', '#ffffff'); }
    c.save(); c.scale(e.dir * k, k);
    if (e.abana > 0) c.rotate(Math.sin(e.abana * 40) * 0.12 * e.abana / 0.35);
    if (e.estado === 'tonto') c.rotate(Math.sin(t * 6) * 0.1);
    let expr = 'bravo';
    if (amigo) expr = 'feliz'; else if (e.estado === 'tonto') expr = 'tonto'; else if (e.flash > 0) expr = 'surpreso';
    const P = Object.assign({}, e.M.P, { pele: e.pele });
    if (amigo) P.fato = e.tipo === 'ladrao' ? '#4895ef' : P.fato;
    const o = { t: e.t, passo: e.passo, anda: e.anda || (amigo && e.amigoT > 1.6) || (e.estado === 'ataca' && e.atk === 'investida'), ar: e.y < -5, expr: expr, amigo: amigo,
      levanta: e.estado === 'prepara' && (e.atk === 'tarte' || e.atk === 'pisao'),
      mira: (e.estado === 'prepara' || e.estado === 'ataca') && e.atk === 'soco' ? 0 : null };
    if (amigo) { o.cima = e.M.chefe ? Math.sin(e.t * 3 + e.id) > -0.2 : false; if (!e.M.chefe) o.mira = 1.2 + Math.sin(t * 10) * 0.3; }   // a acenar
    if (e.estado === 'prepara' && e.atk === 'tarte') o.mira = 0.9;
    D().pessoa(c, P, o);
    extras(c, e.tipo, o, t);
    if (e.estado === 'prepara' && e.atk === 'tarte') tarte(c, 34, -120);
    if (e.flash > 0) { c.globalAlpha = e.flash / 0.15 * 0.5; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -60, 34 * (P.larg || 1), 64, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    c.restore();
    // estrelinhas à volta da cabeça
    if (e.estado === 'tonto' || e.abana > 0) {
      const n = e.estado === 'tonto' ? 4 : 2;
      for (let i = 0; i < n; i++) { const a = t * 6 + i * TAU / n; G.gfx.star(c, Math.cos(a) * 26 * k, -128 * k + Math.sin(a) * 8, 7, '#ffd60a', a); }
    }
    // a barrinha da energia (só dos maus que não são o chefe)
    if (!e.M.chefe && !amigo && e.estado !== 'tonto' && e.tont > 0) {
      const f = 1 - clamp(e.tont / e.need, 0, 1);
      c.fillStyle = 'rgba(0,0,0,.25)'; G.gfx.rr(c, -26, -150 * k - 4, 52, 9, 4); c.fill();
      c.fillStyle = '#ffb703'; G.gfx.rr(c, -26, -150 * k - 4, Math.max(5, 52 * f), 9, 4); c.fill();
    }
    if (amigo && !e.M.chefe) G.gfx.heart(c, 0, -150 * k, 20, '#ff5d8f');
    c.restore();
  }
  function tarte(c, x, y) {
    c.fillStyle = '#d4a373'; c.beginPath(); c.ellipse(x, y + 4, 16, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y - 2, 14, 8, 0, Math.PI, TAU); c.fill();
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(x, y - 9, 3.5, 0, TAU); c.fill();
  }
  function desenhaBala(c, b, t) {
    if (b.tipo === 'tarte') { c.save(); c.translate(b.x, b.y); c.rotate(b.t * 6 * sgn(b.vx)); tarte(c, 0, 0); c.restore(); }
    else {
      const f = 1 - b.t / 2.4;
      c.fillStyle = 'rgba(255,183,3,' + (0.5 + 0.4 * f).toFixed(2) + ')';
      c.beginPath(); c.moveTo(b.x - 30, 0); c.quadraticCurveTo(b.x, -60, b.x + 30, 0); c.closePath(); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke();
    }
  }
  function desenhaFx(c, f) {
    const k = f.t / f.T;
    if (f.tipo === 'poeira') {
      c.fillStyle = 'rgba(200,180,150,' + (0.6 * (1 - k)).toFixed(2) + ')';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(f.x + (i - 2) * 26 * (1 + k), -10 - k * 20, 14 + k * 14, 0, TAU); c.fill(); }
    } else if (f.tipo === 'plaf') {
      c.fillStyle = 'rgba(255,255,255,' + (0.9 * (1 - k)).toFixed(2) + ')';
      for (let i = 0; i < 6; i++) { const a = Math.PI + i * Math.PI / 5; c.beginPath(); c.arc(f.x + Math.cos(a) * 30 * (0.5 + k), Math.sin(a) * 20 * (0.5 + k), 7, 0, TAU); c.fill(); }
    } else if (f.tipo === 'giro') {
      c.strokeStyle = 'rgba(76,201,240,' + (0.8 * (1 - k)).toFixed(2) + ')'; c.lineWidth = 8;
      c.beginPath(); c.ellipse(f.x, -60, f.R * (0.4 + k * 0.6), 40 + k * 20, 0, 0, TAU); c.stroke();
    }
  }
  function desenhaPart(c, q, t) {
    const a = Math.max(0, 1 - q.t / q.life);
    if (q.tipo === 'moeda') { moeda(c, q.x, q.y - 10, 11, t + q.x); return; }
    if (q.tipo === 'item') { G.gfx.heart(c, q.x, q.y - 20 + Math.sin(t * 4) * 5, 30, '#ff2d55'); return; }
    c.globalAlpha = a;
    if (q.tipo === 'coracao') G.gfx.heart(c, q.x, q.y, 16, q.cor);
    else if (q.tipo === 'brilho') G.gfx.star(c, q.x, q.y, 5, q.cor, q.t * 8);
    else { c.fillStyle = q.cor; c.save(); c.translate(q.x, q.y); c.rotate(q.t * 5); c.fillRect(-5, -2.5, 10, 5); c.restore(); }
    c.globalAlpha = 1;
  }
  function balao(c, x, y, txt) {
    c.font = 'bold 20px sans-serif';
    const w = Math.min(260, c.measureText(txt).width + 26);
    x = clamp(x, camX + w / 2 + 10, camX + vw() - w / 2 - 10);
    c.fillStyle = '#ffffff'; G.gfx.rr(c, x - w / 2, y - 22, w, 40, 16); c.fill();
    c.beginPath(); c.moveTo(x - 8, y + 17); c.lineTo(x, y + 30); c.lineTo(x + 8, y + 17); c.fill();
    c.fillStyle = '#1d3557'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y - 2, w - 16);
  }

  /* ---------- o ecrã da loja (só desenhos e moedas: o Isaac ainda não lê) ---------- */
  function desenhaLoja(c, t) {
    const W = G.W, H = G.H, L = lojaLayout();
    c.fillStyle = 'rgba(255,236,200,.96)'; c.fillRect(0, 0, W, H);
    // o toldo às riscas lá em cima
    for (let x = 0; x < W; x += 40) { c.fillStyle = (x / 40) % 2 ? '#ffffff' : '#e63946'; c.fillRect(x, 0, 40, 16); c.beginPath(); c.arc(x + 20, 16, 20, 0, Math.PI); c.fill(); }
    // o senhor (a cara) e a carteira
    const sk = Math.min(1, L.topo / 120);
    c.save(); c.translate(70 * sk, L.topo - 6); c.scale(sk * 0.85, sk * 0.85);
    const o = { t: t, expr: 'feliz', cima: lojaMsg && lojaMsg.t > 0 && lojaMsg.ok };
    D().pessoa(c, SENHOR_P, o); extras(c, 'senhor', o, t);
    c.restore();
    const cx = Math.max(130 * sk, Math.min(W / 2 - 60, W - 300));
    c.fillStyle = 'rgba(255,255,255,.85)'; G.gfx.rr(c, cx - 10, L.topo * 0.32, 150, 54, 26); c.fill();
    moeda(c, cx + 20, L.topo * 0.32 + 27, 20, t);
    G.gfx.label(c, '' + guardado.moedas, cx + 50, L.topo * 0.32 + 29, 34, '#b56b00', 'left');
    // o ✖ para sair
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(L.fecha.x, L.fecha.y, L.fecha.r, 0, TAU); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
    G.gfx.label(c, '✖', L.fecha.x, L.fecha.y + 2, 34, '#ffffff', 'center', '#7a0c16');
    // os cartões
    for (const cd of L.cartoes) {
      const it = cd.it, preco = precoDe(it), n = nivel(it.id), max = it.precos.length;
      const pode = preco !== null && preco <= guardado.moedas;
      const brilha = lojaMsg && lojaMsg.t > 0 && lojaMsg.id === it.id;
      c.save();
      c.globalAlpha = preco === null ? 0.9 : (pode ? 1 : 0.5);
      c.fillStyle = preco === null ? '#d8f3dc' : '#ffffff';
      G.gfx.rr(c, cd.x, cd.y, cd.w, cd.h, 18); c.fill();
      c.strokeStyle = brilha ? (lojaMsg.ok ? '#2a9d8f' : '#e63946') : (pode ? '#ffb703' : '#adb5bd'); c.lineWidth = brilha ? 7 : 4; c.stroke();
      const s = Math.min(cd.w, cd.h);
      c.font = Math.round(s * 0.42) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      const bob = pode && preco !== null ? Math.sin(t * 4 + cd.x) * 3 : 0;
      c.fillText(it.icone, cd.x + cd.w / 2, cd.y + cd.h * 0.38 + bob);
      if (it.id === 'luvas' || it.id === 'botas') {
        // a cor do próximo nível
        const cor = ['#e63946', '#ffd60a'][Math.min(n, 1)];
        c.fillStyle = cor; c.beginPath(); c.arc(cd.x + cd.w * 0.8, cd.y + cd.h * 0.16, s * 0.07, 0, TAU); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 2; c.stroke();
      }
      // as bolinhas do nível (quantos já temos)
      if (max > 1) for (let i = 0; i < max; i++) {
        c.fillStyle = i < n ? '#2a9d8f' : 'rgba(0,0,0,.15)';
        c.beginPath(); c.arc(cd.x + cd.w / 2 + (i - (max - 1) / 2) * 16, cd.y + cd.h * 0.66, 5.5, 0, TAU); c.fill();
      }
      // o preço: moeda + número, ou ✔ se já é nosso
      if (preco === null) G.gfx.label(c, '✔', cd.x + cd.w / 2, cd.y + cd.h * 0.84, s * 0.2, '#2a9d8f', 'center', '#ffffff');
      else {
        const ms = s * 0.085;
        moeda(c, cd.x + cd.w / 2 - ms * 1.6, cd.y + cd.h * 0.84, ms, 0);
        G.gfx.label(c, '' + preco, cd.x + cd.w / 2 - ms * 0.2, cd.y + cd.h * 0.85, s * 0.17, pode ? '#b56b00' : '#6c757d', 'left');
      }
      c.restore();
    }
  }

  function festa(c, t) {
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffafcc'); g.addColorStop(1, '#ffd6a5');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const k = Math.min(1, H / 520, W / 760), chao = H * 0.82;
    const quem = [{ id: 'senhor', P: SENHOR_P }].concat(chefesAmigos.slice(-4).map(function (id) { return { id: id, P: MAUS[id].P, k: 0.85 }; }));
    if (amigoH) quem.push({ id: 'amigo', P: AMIGO_P });
    const n = quem.length + 1;
    quem.splice(Math.floor(quem.length / 2), 0, { id: 'lutador', P: { pele: '#f1c27d', fato: '#1d70c2', bracos: '#1d70c2', pernas: '#264653', cara: 'lutador', maos: ['#f1c27d', '#e63946', '#ffd60a'][nivel('luvas')], botas: ['#f8f9fa', '#3a86ff', '#ffd60a'][nivel('botas')], capa: tem('capa') ? '#e63946' : undefined } });
    quem.forEach(function (q, i) {
      const x = W * (i + 1) / (n + 1);
      c.save(); c.translate(x, chao + Math.abs(Math.sin(t * 6 + i * 0.7)) * -18); c.scale(k * 1.3 * (q.k || 1), k * 1.3 * (q.k || 1));
      const o = { t: t + i * 0.3, expr: 'feliz', danca: true, amigo: true, chapeu: q.id === 'lutador' && tem('chapeu') };
      D().pessoa(c, Object.assign({}, q.P, { pele: q.P.pele || '#f1c27d' }), o); extras(c, q.id, o, t);
      c.restore();
    });
    G.gfx.label(c, '🎉 FESTA! 🎉', W / 2, H * 0.13, 54, '#ffd60a', 'center', '#3a0ca3');
    moeda(c, W / 2 - 50, H * 0.27, 22, t);
    G.gfx.label(c, '' + guardado.moedas, W / 2 - 20, H * 0.27 + 2, 36, '#b56b00', 'left');
    for (let i = 0; i < 40; i++) {
      const x = (h01(i) * W + t * 40 * (h01(i + 1) - 0.5)) % W, y = ((h01(i + 2) * H + t * (60 + h01(i + 3) * 80)) % H);
      c.fillStyle = ['#ffd60a', '#4cc9f0', '#80ed99', '#ff9f1c', '#ffffff'][i % 5];
      c.save(); c.translate(x, y); c.rotate(t * 4 + i); c.fillRect(-5, -2.5, 10, 5); c.restore();
    }
    if (faseT > 4) G.gfx.label(c, '👆 ▶', W - 70, H - 50 + Math.sin(t * 5) * 6, 34, '#ffffff', 'center', '#3a0ca3');
  }

  /* ---------- o HUD (só desenhos: o Isaac ainda não lê) ---------- */
  function hud(c, t) {
    const k = Math.min(1, G.H / 520, G.W / 420);
    c.save(); c.scale(k, k);
    const hm = hpMax();
    c.fillStyle = 'rgba(255,255,255,.6)'; G.gfx.rr(c, 12, 12, hm * 32 + 16, 40, 16); c.fill();
    for (let i = 0; i < hm; i++) G.gfx.heart(c, 34 + i * 32, 34, 32, i < p.hp ? '#ff2d55' : 'rgba(0,0,0,.18)');
    // a carteira: moeda + número, grande
    c.fillStyle = 'rgba(255,255,255,.7)'; G.gfx.rr(c, 12, 60, 118, 44, 20); c.fill();
    moeda(c, 36, 82, 16, t);
    G.gfx.label(c, '' + guardado.moedas, 58, 83, 28, '#b56b00', 'left');
    // o que já comprámos
    let x = 146;
    for (const it of LOJA) {
      const n = nivel(it.id);
      if (!n || it.id === 'coracao') continue;
      c.font = '22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      c.fillText(it.icone, x, 82);
      if (n > 1) { c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(x + 10, 72, 5, 0, TAU); c.fill(); }
      x += 30;
    }
    // as quatro zonas e a festa
    for (let i = 0; i <= ZONAS.length; i++) {
      const xx = 30 + i * 42, y = 128, atual = i === zona;
      c.fillStyle = atual ? 'rgba(255,214,10,.95)' : (i < zona ? 'rgba(128,237,153,.9)' : 'rgba(255,255,255,.6)');
      c.beginPath(); c.arc(xx, y, atual ? 20 : 16, 0, TAU); c.fill();
      c.font = (atual ? 22 : 17) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      c.fillText(i < ZONAS.length ? ZONAS[i].icone : '🎉', xx, y + 1);
    }
    c.restore();
    // o chefe: a barra da tontura
    if (chefeRef && chefeRef.vivo && chefeRef.estado !== 'amigo' && arena && arena.chefe && !lojaAberta) {
      const ks = Math.min(1, G.W / 520);
      c.save(); c.translate(G.W / 2, G.W < 560 ? 158 * Math.min(1, G.H / 520, G.W / 420) + 30 : 30 * ks + 6); c.scale(ks, ks);   // ao alto, por baixo das zonas
      const w = 220;
      c.fillStyle = 'rgba(255,255,255,.7)'; G.gfx.rr(c, -w / 2 - 40, -22, w + 60, 44, 20); c.fill();
      G.gfx.label(c, '😠', -w / 2 - 14, 1, 28, '#000', 'center', 'none');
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
      fase: fase, zona: Z().id, zonaI: zona, ronda: ronda, x: Math.round(p.x), y: Math.round(p.y), hp: p.hp, hpMax: hpMax(), descansa: p.descansa > 0,
      onda: ondaI, arena: !!arena, chefeArena: !!(arena && arena.chefe), maus: alvos().length, fila: fila.length, loja: lojaAberta,
      moedas: guardado.moedas, compras: Object.assign({}, guardado.compras), amigo: !!amigoH,
      chefe: chefeRef ? { id: chefeRef.tipo, tont: +chefeRef.tont.toFixed(1), need: +chefeRef.need.toFixed(1), estado: chefeRef.estado } : null,
      tempos: tempos.slice(), stats: stats, balas: balas.length
    };
  };
  S.api = {
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; return piloto; },
    moedas: function (n) { if (!p) S.enter(); if (n !== undefined) { guardado.moedas = clamp(n | 0, 0, 9999); guarda(); } return guardado.moedas; },
    loja: function () { if (!p) S.enter(); if (!lojaAberta) abreLoja(); return true; },
    fechaLoja: function () { if (lojaAberta) fechaLoja(); return true; },
    compra: function (id) { if (!p) S.enter(); return comprar(id); },
    soco: function () { if (!p) S.enter(); p.cd = 0; soco(); return p.combo; },
    pontape: function () { if (!p) S.enter(); p.cd = 0; pontape(); return true; },
    zona: function (i) { if (!p) S.enter(); lojaAberta = false; comecaZona(clamp(i | 0, 0, ZONAS.length - 1)); return Z().id; },
    chefe: function () {
      if (!p) S.enter();
      ents = []; balas = []; arena = null; fila = []; fase = 'joga'; lojaAberta = false;
      ondaI = ZONAS[zona].ondas.length - 1; p.x = chefeX + 10; p.y = 0;
      for (const l of lojas) l.pronta = false;
      return true;
    },
    ganhaChefe: function () { if (!chefeRef || chefeRef.estado === 'amigo') return false; bate(chefeRef, chefeRef.need + 1, p.x); return true; },
    festa: function () { if (!p) S.enter(); fase = 'festa'; faseT = 0; return true; },
    descansa: function () { if (!p) S.enter(); descansa(); return true; },
    apaga: function () { guardado = { moedas: 0, compras: {} }; guarda(); if (p) { p.hp = Math.min(p.hp, hpMax()); amigoH = null; } return true; }
  };

  G.scenes.lutador = S;
})();
