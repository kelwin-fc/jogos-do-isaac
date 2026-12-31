/* Cena — OS LEOPARDOS ROBÔ, pedida pelo Isaac (2026-12-01).

   "Um jogo novo de leopardos: transformamo-nos em leopardos robô, e podemos transformar-nos
   num Ferrari e num robô gigante que usa muitas espadas, do tamanho do Hulk do jogo do Venom.
   E o Ferrari pode transformar-se num robô com duas espadas do tamanho de um ninja, e pode
   usar aquele que aparece no fim dos jogos dos ninjas (o Robô Dragão), e pode disparar. As
   duas espadas também podem ficar espadas de fogo."
   E depois: "Também podíamos transformar-nos em motas de água e em motas normais, e tens de
   pôr o mar; caímos no mar e ficámos motas de água."

   Como ficou:
   - Vê-se de lado. Somos uma equipa de LEOPARDOS ROBÔ (desenho nosso: leopardo dourado de
     metal, as manchas pretas são placas pintadas, olhos azuis a brilhar, articulações de
     metal). ◀ ▶ anda, ⬆ salta. O 🔄 (btnDesliza) TRANSFORMA e mostra a próxima forma:
       🐆 Leopardo Robô: rápido, salto de leopardo comprido, ⚔️ é a garra (3 golpes seguidos).
       🏎️ O carro vermelho (o bólide, carro de corrida nosso, sem marcas): muito rápido, a
          correr passa por cima dos robôs pequenos, que ficam a girar tontos; ⚔️ é o turbo.
       🥷 Robô Ninja (o carro transforma-se num robô do tamanho de um ninja): duas espadas,
          ⚔️ ao pé dos maus é um combo de 3 golpes, longe DISPARA tiros de energia; 🔥 liga e
          desliga as ESPADAS DE FOGO (chegam mais longe e são mais fortes); 🐉 chama o ROBÔ
          DRAGÃO (o chefe do fim do Ninja Vermelho, agora nosso amigo), que atravessa o ecrã a
          deitar fogo aos robôs maus. Depois tem de carregar (o anel 🐉 no canto).
       🦾 Robô Gigante: do tamanho do Hulk do Venom (1,75), lento, com SEIS espadas em leque;
          ⚔️ varre tudo à frente, e quando cai de um salto a terra treme.
       🏍️ A mota de corrida: o leopardo vai deitado para a frente; não dispara, segurar ⏩ acelera muito e faz o cavalinho no chão; atropela os robôs pequenos.
   - O MAR: na Praia e o Mar o chão acaba numa falésia e caímos no mar: ao tocar na água
     ficamos uma MOTA DE ÁGUA (🌊, com um leopardinho robô a conduzir), a saltar nas ondas.
     ⚔️ atira jatos de água. Lá dentro não se transforma. Ao chegar à praia do outro lado
     voltamos à forma que tínhamos.
   - REGRA DA PAZ: ninguém morre. Os Robôs Maus (cinzentos e roxos, de viseira vermelha), os
     cães robô, os drones, os tanques, os tubarões robô e os barcos robô abanam e deitam
     faíscas; sem energia ficam TONTOS, a viseira passa de vermelha a AZUL e passam para a
     nossa equipa: três seguem-nos e ajudam, os outros vão para a oficina. Quando nos acertam
     muitas vezes, o leopardo vai RECARREGAR à base e volta: "Já recarreguei! Vamos!".
     Nunca há derrota.
   - Seis zonas: a Savana (a casa dos leopardos), a Cidade, a Praia e o Mar, a Fábrica de
     Robôs, a Estrada do Deserto e a Fortaleza do Robô Mau. Cada uma tem lutas (o caminho
     fecha até os robôs ficarem bons) e um chefe que fica nosso amigo; o último é o MEGA ROBÔ
     MAU (o melhor é ser o Robô Gigante). No fim há FESTA: todos a dançar, "Agora somos todos
     amigos!". Depois começa outra volta, um bocadinho mais difícil. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const CONTORNO = '#1d1b2e';

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    GRAV: 2300, CORACOES: 5, INVUL: 1.2, DESCANSO: 3.5, EMPURRAO: 280, BATERIA_P: 0.3,
    // os golpes (garra do leopardo, espadas do ninja, leque do gigante)
    GARRA_T: [0.22, 0.22, 0.3], GARRA_ALC: [80, 80, 100], GARRA_DANO: [1, 1, 1.6],
    ESPADA_T: [0.22, 0.22, 0.32], ESPADA_ALC: [90, 90, 118], ESPADA_DANO: [1, 1, 2],
    FOGO_DANO: 1.6, FOGO_ALC: 1.4, COMBO_JANELA: 0.5, EMPURRA_GOLPE: 160,
    TIRO_V: 920, TIRO_DANO: 0.8, TIRO_FOGO_DANO: 1.3, TIRO_CD: 0.26, MIRA_R: 900,
    GIGANTE_K: 1.75, LEQUE_T: 0.55, LEQUE_ALC: 380, LEQUE_DANO: 2.5, LEQUE_CD: 0.75, PISAO_R: 290, PISAO_DANO: 1.5,
    // atropelar (carro, mota, mota de água) e o turbo
    MOTA_VMAX: 1080, MOTA_ACEL: 1.5, CAV_MAX: 0.5,                         // a mota de corrida: segurar ⏩ acelera e faz o cavalinho no chão
    ATROPELA_V: 300, ATROPELA: { carro: 2, mota: 1.5, jet: 1.5 }, TURBO_T: 0.7, TURBO_CD: 1.4, TURBO_MULT: 1.7, GIRA_T: 1.3,
    JATO_V: 820, JATO_DANO: 1, JATO_CD: 0.28,
    // o Robô Dragão
    DRAGAO_CARGA_T: 24, DRAGAO_POR_GOLPE: 0.025, DRAGAO_T: 5, DRAGAO_DPS: 4, DRAGAO_DPS_CHEFE: 2.2, DRAGAO_R: 140,
    // os robôs maus
    PREPARA: 0.55, PREPARA_CHEFE: 0.75, RECUPERA: 0.5, TONTO_T: 1.6, AMIGOS_VIS: 3, AMIGO_CD: [2.2, 3.2], AMIGO_DANO: 0.5,
    JUNTOS: [2, 2, 2, 3, 3, 3], PROJ_V: 520,
    // o mundo
    ARENA: 1150, ARENA_CHEFE: 1300, ESPACO: 1300, INICIO: 900, MAR_X0: 700, AGUA: 44,
    RONDA_MAIS: 0.15,
    // o piloto automático (para medir)
    PILOTO_REACAO: 0.2, PILOTO_ESQUIVA: 0.65, PILOTO_CADENCIA: 0.14
  };

  /* ---------- as formas ---------- */
  // 0 leopardo, 1 carro, 2 ninja, 3 gigante, 4 mota (em terra) e 5 mota de água (só no mar)
  const FORMAS = [
    { id: 'leo', ic: '🐆', nome: 'Leopardo Robô', vel: 430, acel: 10, salto: 980, fire: '🐾' },
    { id: 'carro', ic: '🏎️', nome: 'o carro vermelho', vel: 640, acel: 3.2, salto: 640, fire: '💨' },
    { id: 'ninja', ic: '🥷', nome: 'Robô Ninja', vel: 360, acel: 10, salto: 900, fire: '⚔️' },
    { id: 'gigante', ic: '🦾', nome: 'Robô Gigante', vel: 215, acel: 5, salto: 640, fire: '⚔️' },
    { id: 'mota', ic: '🏍️', nome: 'a mota de corrida', vel: 590, acel: 4, salto: 880, fire: '⏩' },
    { id: 'jet', ic: '🌊', nome: 'a mota de água', vel: 520, acel: 4, salto: 820, fire: '💦' }
  ];
  const CICLO = [0, 1, 2, 3, 4];   // leopardo → carro → ninja → gigante → mota → leopardo
  const FALA_FORMA = ['Leopardo Robô!', 'Carro vermelho!', 'Robô Ninja!', 'Robô Gigante!', 'Mota!', 'Mota de água!'];

  /* ---------- os robôs maus ---------- */
  const TIPOS = {
    robo: { nome: 'Robô Mau', vida: 4, vel: 160, dist: [70, 95], ataques: ['soco', 'soco', 'tiro'], cd: [1.1, 2.0], hw: 26, hh: 50 },
    cao: { nome: 'Cão Robô', vida: 3, vel: 270, dist: [150, 230], ataques: ['salta'], cd: [1.2, 2.0], hw: 38, hh: 24 },
    drone: { nome: 'Drone Mau', vida: 2.5, vel: 200, dist: [160, 300], ataques: ['zap'], cd: [1.6, 2.6], voa: true, altura: 170, hw: 32, hh: 16 },
    tanque: { nome: 'Tanque Robô', vida: 8, vel: 90, dist: [320, 450], ataques: ['canhao'], cd: [2.2, 3.2], hw: 62, hh: 36, grande: true },
    tubarao: { nome: 'Tubarão Robô', vida: 3, vel: 260, dist: [150, 240], ataques: ['salta'], cd: [1.3, 2.1], mar: true, hw: 52, hh: 20 },
    barco: { nome: 'Barco Robô', vida: 5, vel: 150, dist: [300, 420], ataques: ['agua'], cd: [1.8, 2.8], mar: true, hw: 58, hh: 28 }
  };
  const CHEFES = {
    rino: { nome: 'o Rinoceronte de Ferro', base: 'cao', k: 2.0, vida: 30, vel: 230, ataques: ['investida', 'investida', 'salto'],
      fala: 'O Rinoceronte de Ferro! Quando ele corre, salta por cima!' },
    grua: { nome: 'o Robô Grua', base: 'robo', k: 2.0, vida: 34, vel: 150, ataques: ['tiro', 'salto', 'tiro'],
      fala: 'O Robô Grua! Salta as bolas e a onda do chão!' },
    tubarao: { nome: 'o Tubarão Robô Gigante', base: 'tubarao', k: 2.1, vida: 32, vel: 240, ataques: ['investida', 'salto'],
      fala: 'O Tubarão Robô Gigante! Salta nas ondas e atira água!' },
    iman: { nome: 'o Robô Íman', base: 'robo', k: 2.1, vida: 38, vel: 160, ataques: ['tiro', 'investida', 'salto'],
      fala: 'O Robô Íman! Usa as espadas de fogo e o Robô Dragão!' },
    camiao: { nome: 'o Camião Robô', base: 'tanque', k: 1.6, vida: 40, vel: 260, ataques: ['investida', 'tiro'],
      fala: 'O Camião Robô! Salta quando ele vem a correr!' },
    mega: { nome: 'o Mega Robô Mau', base: 'robo', k: 3.0, vida: 70, vel: 120, ataques: ['tiro', 'salto', 'tiro'], gigante: true,
      fala: 'O Mega Robô Mau! Transforma-te no Robô Gigante! 🦾' }
  };
  const ZONAS = [
    { id: 'savana', nome: 'A Savana', icone: '🌅', chao: '#c9a227', chao2: '#a7841c', ceu: ['#ff9e5e', '#ffe0a3'],
      ondas: [['robo', 'robo', 'cao'], ['cao', 'robo', 'drone', 'robo']], chefe: 'rino',
      fala: 'Somos os Leopardos Robô! Esta é a nossa casa. Vamos pôr os robôs maus bonzinhos!' },
    { id: 'cidade', nome: 'A Cidade', icone: '🏙️', chao: '#6c757d', chao2: '#495057', ceu: ['#8ecae6', '#e8f6ff'],
      ondas: [['robo', 'drone', 'robo', 'cao'], ['tanque', 'robo', 'drone']], chefe: 'grua',
      fala: 'A cidade! Experimenta o carro vermelho! Carrega no 🔄!' },
    { id: 'mar', nome: 'A Praia e o Mar', icone: '🌊', mar: true, chao: '#e9c46a', chao2: '#c9a54a', ceu: ['#4cc9f0', '#e0fbfc'],
      ondas: [['tubarao', 'tubarao', 'drone'], ['barco', 'tubarao', 'tubarao']], chefe: 'tubarao',
      fala: 'O mar! Vamos saltar da falésia e ficar uma mota de água!' },
    { id: 'fabrica', nome: 'A Fábrica de Robôs', icone: '🏭', chao: '#5c677d', chao2: '#3d4555', ceu: ['#adb5bd', '#ffd6a5'],
      ondas: [['robo', 'robo', 'drone', 'robo'], ['tanque', 'cao', 'cao', 'robo']], chefe: 'iman',
      fala: 'A fábrica dos robôs! O Robô Ninja tem espadas de fogo! Carrega no 🔥!' },
    { id: 'deserto', nome: 'A Estrada do Deserto', icone: '🏜️', chao: '#e0a458', chao2: '#c0843a', ceu: ['#ffd166', '#fff3c4'],
      ondas: [['cao', 'cao', 'robo', 'cao'], ['tanque', 'drone', 'cao', 'tanque']], chefe: 'camiao',
      fala: 'A estrada do deserto! Boa para o carro e para a mota!' },
    { id: 'fortaleza', nome: 'A Fortaleza do Robô Mau', icone: '🏰', chao: '#4a4e69', chao2: '#2b2d42', ceu: ['#14213d', '#5a189a'], noite: true,
      ondas: [['robo', 'tanque', 'drone', 'robo'], ['cao', 'robo', 'tanque', 'drone', 'robo']], chefe: 'mega',
      fala: 'A Fortaleza do Robô Mau! Vamos todos juntos!' }
  ];
  const ZONA_MAR = 2;
  const GRITOS = ['Ai! Faíscas!', 'Bzzt!', 'Ui!', 'Estou a abanar!'];
  const FALA_AMIGO = ['Agora sou bom!', 'Somos amigos!', 'Obrigado, leopardo!', 'Viseira azul!', 'Vou contigo!'];
  const FALA_OFICINA = ['Vou para a oficina!', 'Vou ficar brilhante!', 'Até já!'];
  const FALA_TONTO = ['Estou tonto!', 'Tanta volta!', 'Uiii...'];

  /* ---------- cores ---------- */
  const OURO = '#e9b949', OURO2 = '#b7862b', OURO3 = '#ffe08a', MANCHA = '#3a2a1a';
  const METAL = '#8d99ae', METAL2 = '#5c677d', CIANO = '#4cf2ff';
  const VERM = '#d62828', VERM2 = '#9d0208';
  const CINZA = '#8e9aaf', CINZA2 = '#5c677d', ROXO = '#6a4c93', ROXO2 = '#3c2a5a', VISOR_MAU = '#ff3b3b';

  let vn, ents, amigos, tiros, ondasCh, parts, textos, itens, drag;
  let zona, ronda, fase, faseT, camX, camY, arena, ondaI, fila, ondasX, chefeX, LEN, marX0, marX1;
  let piloto = false, PI, tempo, tZona, tempos, stats, falaT, chefeRef, vamosT, nId, nAmigos, btnTxt;

  /* ---------- pequenas ajudas ---------- */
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
    falaT = 4;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms); }
  function estrelas(n) { if (G.addStars) G.addStars(n); }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function Z() { return ZONAS[zona]; }
  function forte() { return 1 + zona * 0.04 + (ronda - 1) * DIF.RONDA_MAIS; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#ffffff' }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  const CLASSES = ['lp-leo', 'lp-carro', 'lp-ninja', 'lp-gigante', 'lp-mota', 'lp-mar', 'lp-dragao-espera', 'lp-fogo', 'lp-descansa', 'lp-festa', 'lp-trans'];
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
  function F() { return FORMAS[vn.forma]; }
  function fid() { return FORMAS[vn.forma].id; }
  function proximaForma() { const i = CICLO.indexOf(vn.forma); return CICLO[(i + 1) % CICLO.length]; }

  // o mar: entre marX0 e marX1 o chão é a água, com ondas que mexem
  function emMar(x) { return !!Z().mar && x > marX0 && x < marX1; }
  function aguaY(x) { return DIF.AGUA + Math.sin(x * 0.012 + tempo * 2.2) * 12 + Math.sin(x * 0.031 - tempo * 1.3) * 5; }
  function chaoEm(x) { return emMar(x) ? aguaY(x) : 0; }

  // as caixas para os toques
  function alturaVn() {
    const f = fid();
    if (f === 'gigante') return 130 * DIF.GIGANTE_K;
    if (f === 'ninja') return 125;
    if (f === 'leo') return 80;
    if (f === 'mota') return 80;
    return 56;
  }
  function caixaVn() {
    const f = fid();
    if (f === 'leo') return { x: vn.x, y: vn.y - 38, hw: 46, hh: 32 };
    if (f === 'carro') return { x: vn.x, y: vn.y - 26, hw: 72, hh: 24 };
    if (f === 'mota') return { x: vn.x, y: vn.y - 36, hw: 50, hh: 34 };
    if (f === 'jet') return { x: vn.x, y: vn.y - 24, hw: 56, hh: 26 };
    if (f === 'gigante') return { x: vn.x, y: vn.y - 112, hw: 52, hh: 112 };
    return { x: vn.x, y: vn.y - 60, hw: 22, hh: 58 };
  }
  function eK(e) { return e.k || 1; }
  function caixaE(e) {
    const T = TIPOS[e.base], k = eK(e);
    if (e.base === 'drone') return { x: e.x, y: e.y, hw: T.hw * k, hh: T.hh * k };
    if (e.base === 'tubarao') return { x: e.x, y: e.y - 14 * k, hw: T.hw * k, hh: T.hh * k };
    return { x: e.x, y: e.y - T.hh * k, hw: T.hw * k, hh: T.hh * k };
  }
  function toca(a, b) { return Math.abs(a.x - b.x) < a.hw + b.hw && Math.abs(a.y - b.y) < a.hh + b.hh; }
  function mau(e) { return e.vivo && (e.estado === 'anda' || e.estado === 'prepara' || e.estado === 'ataca' || e.estado === 'recupera') && e.entra <= 0; }
  function maus() { return ents.filter(mau); }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    limpaClasses();
    btnTxt = {};
    ronda = 1; tempo = 0; tempos = []; falaT = 0; nId = 1; nAmigos = 0;
    stats = { golpes: 0, tiros: 0, atropelos: 0, transformacoes: 0, dragoes: 0, toques: 0, recargas: 0, amigos: 0, oficina: 0, pisoes: 0, formas: {}, mar: 0 };
    vn = null;
    amigos = [];
    comecaZona(0);
    botao('btnHorn', '🐉'); botao('btnChama', '🔥');
  };
  S.exit = function () {
    limpaClasses();
    if (typeof document !== 'undefined' && document.getElementById) {
      const bd = document.getElementById('btnDesliza'); if (bd) bd.textContent = '🦶';
      const bc = document.getElementById('btnChama'); if (bc) bc.textContent = '🙋';
    }
    btnTxt = {};
    piloto = false;
  };

  function comecaZona(i) {
    zona = i; tZona = 0;
    ents = []; tiros = []; ondasCh = []; parts = []; textos = []; itens = []; drag = null;
    arena = null; ondaI = -1; fila = []; chefeRef = null; vamosT = 0;
    PI = { cad: 0, tcd: 0, vistos: {}, formaOnda: 2, nArena: (PI && PI.nArena) || 0 };
    geraNivel();
    const forma = vn ? (vn.naAgua ? vn.formaTerra : vn.forma) : 0;
    vn = { x: 200, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, forma: forma, formaTerra: forma, naAgua: false, saltos: 0,
      cor: DIF.CORACOES, inv: 1.5, descansa: 0, trans: null, atk: null, combo: 0, comboT: 0, atkCd: 0, turbo: 0, turboCd: 0,
      fogo: vn ? vn.fogo : false, carga: vn ? vn.carga : 0.5, passo: 0, anda: false, t: 0, tiroT: 0, vyCai: 0, pisaT: 0 };
    // os amigos que nos seguem vêm atrás
    amigos.forEach(function (a, k) { a.x = vn.x - 110 - k * 70; a.y = a.voa ? -150 : 0; a.vx = 0; a.vy = 0; });
    camX = 0; camY = 0;
    fase = 'joga'; faseT = 0;
    banner(Z().icone + ' ' + Z().nome, 2400);
    diz(Z().fala, true);
  }

  function geraNivel() {
    const d = Z();
    const inicio = d.mar ? DIF.MAR_X0 + 900 : DIF.INICIO;
    ondasX = d.ondas.map(function (o, k) { return inicio + k * DIF.ESPACO; });
    chefeX = inicio + d.ondas.length * DIF.ESPACO + 150;
    marX0 = d.mar ? DIF.MAR_X0 : -1e9;
    marX1 = d.mar ? chefeX + DIF.ARENA_CHEFE / 2 + 220 : -1e9;
    LEN = d.mar ? marX1 + 700 : chefeX + DIF.ARENA_CHEFE / 2 + 600;
  }

  /* =====================================================================
     O CICLO
     ===================================================================== */
  S.update = function (dt) {
    if (!vn) S.enter();
    dt = Math.min(dt || 0, 0.05);
    tempo += dt; tZona += dt; falaT = Math.max(0, falaT - dt); vn.t += dt;
    for (const tx of textos) tx.age += dt;
    textos = textos.filter(function (tx) { return tx.age < tx.life; });

    if (fase === 'passa' || fase === 'festa') {
      faseT += dt;
      atualizaParts(dt);
      for (const e of ents) { e.t += dt; balaoTempo(e, dt); if (e.estado === 'oficina') atualizaEnt(e, dt); }
      if (fase === 'passa') {
        vn.dir = 1; vn.anda = true; vn.atk = null; vn.trans = null; vn.descansa = 0;
        vn.vx = F().vel * 0.8; vn.x += vn.vx * dt; vn.passo += dt * 10;
        fisicaVn(dt);
        if (vn.naAgua && vn.x > marX1) saiDoMar();
        atualizaAmigos(dt);
        if (faseT > 3.2) comecaZona(zona + 1);
      } else {
        vn.anda = false;
        if (faseT > 12) { ronda++; comecaZona(0); }
      }
      if (drag) atualizaDragao(dt);
      camera(dt);
      classes();
      return;
    }

    const inp = piloto ? autopiloto(dt) : entradas();
    atualizaVn(dt, inp);
    atualizaArena(dt);
    for (const e of ents) atualizaEnt(e, dt);
    ents = ents.filter(function (e) { return e.vivo; });
    atualizaAmigos(dt);
    atualizaTiros(dt);
    atualizaOndasCh(dt);
    atualizaItens(dt);
    if (drag) atualizaDragao(dt);
    atualizaParts(dt);
    vamosT = Math.max(0, vamosT - dt);
    camera(dt);
    classes();
  };

  function entradas() {
    const I = G.input;
    if (!I) return { ax: 0 };
    const ax = I.axis ? I.axis().x : 0;
    return {
      ax: Math.abs(ax) < 0.2 ? 0 : ax,
      salta: I.justPressed('jump'),
      fogo: I.justPressed('fire'),
      acel: I.isHeld ? I.isHeld('fire') : false,
      dragao: I.justPressed('horn'),
      chama: I.justPressed('chama'),
      trans: I.justPressed('desliza') || I.justPressed('door')
    };
  }

  function classes() {
    const f = fid(), festa = fase === 'festa' || fase === 'passa';
    classe('lp-leo', f === 'leo'); classe('lp-carro', f === 'carro'); classe('lp-ninja', f === 'ninja');
    classe('lp-gigante', f === 'gigante'); classe('lp-mota', f === 'mota'); classe('lp-mar', f === 'jet');
    classe('lp-dragao-espera', vn.carga < 1 || !!drag);
    classe('lp-fogo', !!vn.fogo);
    classe('lp-descansa', vn.descansa > 0);
    classe('lp-festa', festa);
    classe('lp-trans', !!vn.trans);
    botao('btnFire', F().fire);
    botao('btnDesliza', FORMAS[proximaForma()].ic);
  }

  function camera(dt) {
    const topo = chaoY() + vn.y - alturaVn() - 20;
    const alvoY = fase === 'festa' ? 0 : Math.max(0, 74 - topo);
    camY += (alvoY - camY) * Math.min(1, dt * 6);
    const W = vw();
    let alvo = vn.x - W * 0.4;
    let a0 = 0, a1 = Math.max(0, LEN - W);
    if (arena) {
      const aw = arena.x1 - arena.x0;
      if (aw + 60 <= W) { a0 = a1 = (arena.x0 + arena.x1) / 2 - W / 2; }
      else { a0 = arena.x0 - 30; a1 = arena.x1 + 30 - W; }
    }
    alvo = clamp(alvo, Math.min(a0, a1), Math.max(a0, a1));
    if (fase === 'passa') alvo = camX;
    camX += (alvo - camX) * Math.min(1, dt * 5);
  }

  function limites() {
    if (arena) return { x0: arena.x0 + 30, x1: arena.x1 - 30 };
    return { x0: vn.naAgua ? marX0 + 40 : 40, x1: LEN - 60 };
  }

  /* =====================================================================
     O LEOPARDO (e as outras formas)
     ===================================================================== */
  function atualizaVn(dt, inp) {
    vn.inv = Math.max(0, vn.inv - dt);
    vn.atkCd = Math.max(0, vn.atkCd - dt);
    vn.turboCd = Math.max(0, vn.turboCd - dt);
    vn.turbo = Math.max(0, vn.turbo - dt);
    vn.comboT = Math.max(0, vn.comboT - dt);
    vn.tiroT = Math.max(0, vn.tiroT - dt);
    vn.pisaT = Math.max(0, vn.pisaT - dt);
    if (!drag) vn.carga = Math.min(1, vn.carga + dt / DIF.DRAGAO_CARGA_T);
    if (vn.descansa > 0) {
      vn.descansa -= dt; vn.vx = 0; vn.anda = false;
      if (vn.descansa <= 0) {
        vn.descansa = 0; vn.cor = DIF.CORACOES; vn.inv = 2;
        sfx('suit');
        banner('🔋 Já recarreguei!', 1600);
        diz('Já recarreguei! Vamos!', true);
      }
      return;
    }
    stats.formas[fid()] = (stats.formas[fid()] || 0) + dt;
    if (vn.trans) {
      vn.trans.t += dt;
      if (vn.trans.t >= vn.trans.dur) vn.trans = null;
      inp = { ax: 0 };
    }
    const Fm = F();
    // transformar, fogo, dragão
    if (inp.trans && !vn.trans && !vn.naAgua) transforma();
    if (inp.chama && fid() === 'ninja') ligaFogo();
    if (inp.dragao) chamaDragao();
    // andar
    const ax = inp.ax || 0;
    let alvoVx = ax * Fm.vel;
    if (vn.turbo > 0) alvoVx = vn.dir * Fm.vel * DIF.TURBO_MULT;
    let ac = vn.noChao || vn.naAgua ? Fm.acel : Fm.acel * 0.6;
    // 🏍️ a mota de corrida não dispara: segurar ⏩ acelera muito, e no chão faz o cavalinho
    if (fid() === 'mota') {
      if (inp.acel) { alvoVx = (ax ? sgn(ax) : vn.dir) * DIF.MOTA_VMAX; ac = DIF.MOTA_ACEL; if (!vn.acelou) { sfx('vroom'); vn.acelou = true; } }
      else vn.acelou = false;
      const sobe = inp.acel && vn.noChao && Math.abs(vn.vx) < DIF.MOTA_VMAX * 0.8;
      vn.cav = (vn.cav || 0) + ((sobe ? DIF.CAV_MAX : 0) - (vn.cav || 0)) * Math.min(1, dt * (sobe ? 4 : 2.5));
    } else vn.cav = 0;
    vn.vx += (alvoVx - vn.vx) * Math.min(1, dt * ac);
    if (ax) vn.dir = sgn(ax);
    vn.anda = Math.abs(vn.vx) > 30;
    vn.passo += dt * Math.abs(vn.vx) / (fid() === 'gigante' ? 30 : 38);
    // saltar
    if (inp.salta) {
      if (vn.noChao) {
        vn.vy = -Fm.salto; vn.noChao = false; vn.saltos = 0;
        if (fid() === 'leo' && Math.abs(vn.vx) > 100) vn.vx += vn.dir * 260;   // o salto de leopardo, comprido
        sfx(fid() === 'gigante' ? 'boing' : 'hop');
        if (vn.naAgua) salpicos(vn.x, vn.y, 8);
      } else if (fid() === 'ninja' && vn.saltos < 1) {
        vn.vy = -Fm.salto * 0.85; vn.saltos++; sfx('ninja');
      }
    }
    // atacar
    if (inp.fogo && !vn.trans) ataca();
    if (vn.atk) {
      vn.atk.t += dt;
      if (!vn.atk.feito && vn.atk.t >= vn.atk.dur * 0.35) { vn.atk.feito = true; aplicaGolpe(vn.atk); }
      if (vn.atk.t >= vn.atk.dur) { vn.atk = null; vn.comboT = DIF.COMBO_JANELA; }
    }
    vn.x += vn.vx * dt;
    fisicaVn(dt);
    // atropelar (carro, mota, mota de água)
    const f = fid();
    if ((f === 'carro' || f === 'mota' || f === 'jet') && Math.abs(vn.vx) > DIF.ATROPELA_V) atropela();
    // o salto do leopardo e do ninja: cair em cima de um robô
    if ((f === 'leo' || f === 'ninja') && !vn.noChao && vn.vy > 250) {
      const cb = caixaVn();
      for (const e of ents) {
        if (!mau(e) || e.ramT > 0) continue;
        const b = caixaE(e);
        if (toca(cb, b) && cb.y < b.y) { bater(e, 1.5, vn.dir * 120); e.ramT = 0.4; vn.vy = -520; texto('Pumba!', e.x, b.y - b.hh - 20, '#ffd166'); }
      }
    }
    // o gigante faz tremer o chão a andar
    if (f === 'gigante' && vn.noChao && vn.anda) {
      const p = Math.floor(vn.passo / Math.PI);
      if (p !== vn.ultPasso) { vn.ultPasso = p; abana(0.1); }
    }
    // o mar
    if (!vn.naAgua && emMar(vn.x) && vn.y >= aguaY(vn.x) - 4) caiNoMar();
    else if (vn.naAgua && !emMar(vn.x) && vn.x >= marX1) saiDoMar();
    if (vn.naAgua && vn.anda && Math.random() < dt * 14) salpicos(vn.x - vn.dir * 50, vn.y, 1);
  }

  function fisicaVn(dt) {
    const gr = fid() === 'gigante' ? DIF.GRAV * 1.1 : DIF.GRAV;
    if (!vn.noChao) vn.vy += gr * dt;
    vn.y += vn.vy * dt;
    const L = limites();
    vn.x = clamp(vn.x, L.x0, L.x1);
    const fy = chaoEm(vn.x);
    if (vn.noChao) {
      // no mar, a água sobe e desce; em terra, se o chão acabar (falésia), cai
      if (emMar(vn.x) && !vn.naAgua) { vn.noChao = false; }
      else vn.y = fy;
    } else if (vn.y >= fy && vn.vy >= 0) {
      const veio = vn.vy;
      vn.y = fy; vn.vy = 0; vn.noChao = true; vn.saltos = 0;
      if (fid() === 'gigante' && veio > 500 && vn.pisaT <= 0) pisao();
      if (vn.naAgua && veio > 300) { salpicos(vn.x, vn.y, 10); sfx('splash'); }
    }
  }

  function transforma(para) {
    const de = vn.forma;
    const nova = para === undefined ? proximaForma() : para;
    if (nova === de) return false;
    vn.forma = nova; if (nova !== 5) vn.formaTerra = nova;
    vn.trans = { t: 0, dur: 0.6, de: de };
    vn.atk = null; vn.turbo = 0;
    if (vn.y > chaoEm(vn.x) - 1 && !vn.naAgua) vn.noChao = true;
    stats.transformacoes++;
    sfx('monta');
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * TAU, v = rnd(160, 420);
      parts.push({ x: vn.x, y: vn.y - 50, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 700, life: rnd(0.5, 0.9), age: 0,
        cor: escolhe([OURO, VERM, CIANO, METAL, MANCHA]), r: rnd(4, 8), tipo: 'peca', rot: Math.random() * TAU });
    }
    texto('Transformar!', vn.x, vn.y - alturaVn() - 40, '#ffd166');
    diz('Transformar! ' + FALA_FORMA[nova]);
    return true;
  }
  function ligaFogo() {
    vn.fogo = !vn.fogo;
    sfx(vn.fogo ? 'roar' : 'pop');
    texto(vn.fogo ? '🔥 Espadas de fogo!' : 'Espadas normais', vn.x, vn.y - 160, '#ff7b00');
    if (vn.fogo) diz('Espadas de fogo!');
  }

  function caiNoMar() {
    vn.naAgua = true; vn.formaTerra = vn.forma === 5 ? vn.formaTerra : vn.forma;
    vn.forma = 5; vn.trans = { t: 0, dur: 0.5, de: vn.formaTerra };
    vn.atk = null; vn.turbo = 0;
    vn.y = aguaY(vn.x); vn.vy = 0; vn.noChao = true;
    salpicos(vn.x, vn.y, 22); sfx('splash');
    stats.mar++;
    texto('Splash!', vn.x, vn.y - 120, '#4cc9f0');
    banner('🌊 Mota de água!', 1800);
    diz('Caímos no mar! Agora somos uma mota de água!', true);
  }
  function saiDoMar() {
    vn.naAgua = false;
    vn.forma = vn.formaTerra === 5 ? 0 : vn.formaTerra;
    vn.trans = { t: 0, dur: 0.5, de: 5 };
    vn.vy = -450; vn.noChao = false;
    salpicos(vn.x, vn.y, 12); sfx('monta');
    texto('A praia!', vn.x, vn.y - 140, '#ffd166');
    diz('Chegámos à praia! ' + FALA_FORMA[vn.forma]);
    amigos.forEach(function (a, k) { a.x = vn.x - 120 - k * 70; a.y = a.voa ? -150 : 0; });
  }

  function alvoMaisPerto(maxD, frente) {
    let best = null, bd = maxD;
    for (const e of ents) {
      if (!mau(e)) continue;
      const b = caixaE(e);
      const dx = b.x - vn.x;
      if (frente && dx * vn.dir < -40) continue;
      const d = Math.hypot(dx, b.y - (vn.y - alturaVn() * 0.5));
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  function caixaGolpe(alc, gig) {
    const cb = caixaVn();
    const frente = cb.hw + alc;
    const x0 = vn.dir > 0 ? vn.x - 20 : vn.x - frente, x1 = vn.dir > 0 ? vn.x + frente : vn.x + 20;
    const topo = gig ? 470 : (vn.noChao ? alturaVn() + 60 : alturaVn() + 110);
    return { x: (x0 + x1) / 2, hw: (x1 - x0) / 2, y: vn.y - topo / 2 + 10, hh: topo / 2 + 10 };
  }
  function haPerto(alc, gig) {
    const bx = caixaGolpe(alc, gig);
    for (const e of ents) if (mau(e) && toca(bx, caixaE(e))) return true;
    return false;
  }

  function ataca() {
    const f = fid();
    if (f === 'mota') return;   // a mota só acelera (segurar ⏩)
    if (f === 'carro') {
      if (vn.turboCd > 0) return;
      vn.turbo = DIF.TURBO_T; vn.turboCd = DIF.TURBO_CD; vn.vx = vn.dir * F().vel * DIF.TURBO_MULT;
      sfx('vroom'); texto('Turbo!', vn.x, vn.y - 90, '#ff7b00');
      return;
    }
    if (f === 'jet') {
      if (vn.tiroT > 0) return;
      vn.tiroT = DIF.JATO_CD;
      dispara('jato', DIF.JATO_V, DIF.JATO_DANO, 12);
      sfx('splash');
      return;
    }
    if (vn.atk || vn.atkCd > 0) return;
    if (f === 'gigante') {
      vn.atk = { tipo: 'leque', t: 0, dur: DIF.LEQUE_T, alc: DIF.LEQUE_ALC, dano: DIF.LEQUE_DANO, feito: false };
      vn.atkCd = DIF.LEQUE_CD;
      sfx('whoosh'); stats.golpes++;
      return;
    }
    const ninja = f === 'ninja';
    const fogoMult = ninja && vn.fogo ? DIF.FOGO_ALC : 1;
    const alc0 = (ninja ? DIF.ESPADA_ALC[0] : DIF.GARRA_ALC[0]) * fogoMult;
    if (ninja && !haPerto(alc0 + 20, false)) {
      // longe dos maus: o Robô Ninja dispara
      if (vn.tiroT > 0) return;
      vn.tiroT = DIF.TIRO_CD;
      dispara(vn.fogo ? 'fogo' : 'energia', DIF.TIRO_V, vn.fogo ? DIF.TIRO_FOGO_DANO : DIF.TIRO_DANO, vn.fogo ? 13 : 9);
      vn.atk = { tipo: 'tiro', t: 0, dur: 0.18, feito: true };
      sfx(vn.fogo ? 'canhao' : 'zap');
      return;
    }
    const g = vn.comboT > 0 ? (vn.combo + 1) % 3 : 0;
    vn.combo = g;
    const T = ninja ? DIF.ESPADA_T : DIF.GARRA_T, A = ninja ? DIF.ESPADA_ALC : DIF.GARRA_ALC, D = ninja ? DIF.ESPADA_DANO : DIF.GARRA_DANO;
    vn.atk = { tipo: ninja ? 'espada' : 'garra', golpe: g, t: 0, dur: T[g], alc: A[g] * fogoMult, dano: D[g] * (ninja && vn.fogo ? DIF.FOGO_DANO : 1), feito: false };
    vn.atkCd = 0.08;
    sfx(ninja ? 'ninja' : 'whoosh'); stats.golpes++;
  }

  function aplicaGolpe(a) {
    if (a.tipo === 'tiro') return;
    const gig = a.tipo === 'leque';
    const bx = caixaGolpe(a.alc, gig);
    let n = 0;
    for (const e of ents) {
      if (!mau(e)) continue;
      if (!toca(bx, caixaE(e))) continue;
      let d = a.dano;
      if (gig && e.def && e.def.gigante) d *= 2;   // o Mega Robô Mau tem medo do Robô Gigante
      bater(e, d, vn.dir * (gig ? 260 : DIF.EMPURRA_GOLPE * (a.golpe === 2 ? 1.8 : 1)));
      n++;
    }
    if (gig) {
      abana(0.35);
      if (n) sfx('smash');
    } else if (n) sfx(a.tipo === 'espada' ? 'quebra' : 'kick');
    if (a.tipo === 'espada' && vn.fogo) {
      for (let i = 0; i < 8; i++) parts.push({ x: vn.x + vn.dir * rnd(30, a.alc + 20), y: vn.y - rnd(40, 120), vx: vn.dir * rnd(40, 160), vy: rnd(-200, -60), g: -100, life: rnd(0.3, 0.6), age: 0, cor: escolhe(['#ff7b00', '#ffd60a', '#e85d04']), r: rnd(5, 10), tipo: 'fogo' });
    }
  }

  function dispara(tipo, v, dano, r) {
    const cb = caixaVn();
    const ox = vn.x + vn.dir * (cb.hw + 10), oy = tipo === 'jato' ? vn.y - 30 : vn.y - 78;
    const alvo = alvoMaisPerto(DIF.MIRA_R, true) || alvoMaisPerto(DIF.MIRA_R, false);
    let vx = vn.dir * v, vy = 0;
    if (alvo) {
      const b = caixaE(alvo);
      const dx = b.x - ox, dy = b.y - oy, d = Math.hypot(dx, dy) || 1;
      vn.dir = sgn(dx);
      vx = dx / d * v; vy = dy / d * v;
    }
    tiros.push({ id: nId++, x: ox, y: oy, vx: vx, vy: vy, g: 0, nossa: true, dano: dano, tipo: tipo, r: r, life: 1.3, age: 0 });
    stats.tiros++;
  }

  function atropela() {
    const cb = caixaVn(), f = fid();
    for (const e of ents) {
      if (!mau(e) || e.ramT > 0) continue;
      if (TIPOS[e.base].voa) continue;
      const b = caixaE(e);
      if (!toca(cb, b)) continue;
      const grande = e.chefe || TIPOS[e.base].grande;
      let d = DIF.ATROPELA[f] * (vn.turbo > 0 ? 1.5 : 1);
      if (grande) d *= 0.5;
      e.ramT = 0.5;
      bater(e, d, sgn(vn.vx) * (grande ? 120 : 420));
      if (!grande && e.vivo && e.estado !== 'tonto') { e.gira = DIF.GIRA_T; e.estado = 'anda'; e.vy = -280; }
      if (grande) { vn.vx = -sgn(vn.vx) * 260; vn.turbo = 0; }
      stats.atropelos++;
      sfx('kick');
      texto(grande ? 'Bum!' : 'Zuuum!', e.x, b.y - b.hh - 20, '#ffd166');
    }
  }

  function pisao() {
    vn.pisaT = 0.3;
    abana(0.6); sfx('smash'); stats.pisoes++;
    ondasCh.push({ x: vn.x, dir: 0, r: 0, R: DIF.PISAO_R, nossa: true, life: 0.45, age: 0 });
    for (const e of ents) {
      if (!mau(e) || TIPOS[e.base].voa) continue;
      if (Math.abs(e.x - vn.x) < DIF.PISAO_R) { bater(e, DIF.PISAO_DANO * (e.def && e.def.gigante ? 2 : 1), sgn(e.x - vn.x) * 200); if (!e.chefe) e.vy = -380; }
    }
    for (let i = 0; i < 14; i++) parts.push({ x: vn.x + rnd(-120, 120), y: vn.y - 4, vx: rnd(-200, 200), vy: rnd(-380, -120), g: 1200, life: rnd(0.4, 0.7), age: 0, cor: Z().chao2, r: rnd(4, 9), tipo: 'pedra' });
  }

  function chamaDragao() {
    if (fid() !== 'ninja' || vn.carga < 1 || drag || vn.trans) return false;
    vn.carga = 0;
    drag = { t: 0, dur: DIF.DRAGAO_T, x: camX - 260, y: -260, fogoT: 0 };
    stats.dragoes++;
    sfx('roar');
    banner('🐉 O Robô Dragão!', 2000);
    diz('Robô Dragão, ajuda-nos!', true);
    return true;
  }
  function atualizaDragao(dt) {
    drag.t += dt;
    const W = vw(), p = drag.t / drag.dur;
    drag.x = camX - 260 + p * (W + 520);
    drag.y = -270 - Math.sin(drag.t * 3) * 22;
    if (drag.t >= drag.dur) { drag = null; return; }
    if (fase !== 'joga') return;
    // o fogo cai à frente e em baixo da boca
    const fx = drag.x + 150;
    drag.fogoT -= dt;
    if (drag.fogoT <= 0) {
      drag.fogoT = 0.05;
      for (let i = 0; i < 3; i++) parts.push({ x: drag.x + 120, y: drag.y + 10, vx: rnd(80, 220), vy: rnd(380, 620), g: 200, life: rnd(0.45, 0.7), age: 0, cor: escolhe(['#ff7b00', '#ffd60a', '#e85d04', '#ffba08']), r: rnd(8, 15), tipo: 'fogo' });
      if (Math.random() < 0.25) sfx('poof');
    }
    for (const e of ents) {
      if (!mau(e)) continue;
      if (Math.abs(e.x - fx) < DIF.DRAGAO_R) {
        const dps = e.chefe ? DIF.DRAGAO_DPS_CHEFE : DIF.DRAGAO_DPS;
        bater(e, dps * dt, 0, true);
      }
    }
  }

  function acertaVn(dano, deX) {
    if (vn.inv > 0 || vn.descansa > 0 || fase !== 'joga') return false;
    if (fid() === 'gigante') dano *= 0.5;
    vn.cor = Math.max(0, vn.cor - dano);
    vn.inv = DIF.INVUL;
    vn.vx = sgn(vn.x - deX) * DIF.EMPURRAO;
    if (!vn.naAgua && fid() !== 'gigante') { vn.vy = -320; vn.noChao = false; }
    vn.atk = null; vn.turbo = 0;
    stats.toques++;
    sfx('ouch');
    faiscas(vn.x, vn.y - alturaVn() * 0.5, 8, CIANO);
    texto(escolhe(['Ui!', 'Ai!', 'Bzzt!']), vn.x, vn.y - alturaVn() - 30, '#4cf2ff');
    if (vn.cor <= 0) {
      vn.descansa = DIF.DESCANSO; vn.vx = 0; vn.trans = null; stats.recargas++;
      for (const p of tiros) if (!p.nossa) p.morto = true;
      banner('🔋 A recarregar na base...', 2000);
      diz('Fiquei sem pilhas! Vou recarregar à base!', true);
    }
    return true;
  }

  /* =====================================================================
     AS LUTAS
     ===================================================================== */
  function atualizaArena(dt) {
    if (fase !== 'joga') return;
    if (!arena) {
      const i = ondaI + 1, nO = Z().ondas.length;
      if (i <= nO) {
        const wx = i < nO ? ondasX[i] : chefeX;
        if (vn.x >= wx - 220) abreArena(i, wx);
      }
      return;
    }
    arena.t += dt;
    if (fila.length) {
      fila[0].t -= dt;
      if (fila[0].t <= 0) nasce(fila.shift());
    }
    if (fila.length) return;
    const membros = ents.filter(function (e) { return e.onda === arena.i && e.vivo; });
    const todosBons = membros.every(function (e) { return e.estado === 'amigo' || e.estado === 'oficina'; });
    if (todosBons) fechaArena();
  }

  function abreArena(i, wx) {
    const nO = Z().ondas.length, chefe = i === nO;
    const w = chefe ? DIF.ARENA_CHEFE : DIF.ARENA;
    ondaI = i;
    arena = { i: i, x0: wx - w / 2, x1: wx + w / 2, t: 0, chefe: chefe };
    fila = [];
    PI.nArena++;
    PI.formaOnda = [2, 0, 3, 1, 2, 4, 3][PI.nArena % 7];
    const lista = chefe ? [Z().chefe] : Z().ondas[i];
    lista.forEach(function (tipo, k) { fila.push({ tipo: tipo, t: k === 0 ? 0.5 : 0.9, lado: k % 2 ? -1 : 1, chefe: chefe && k === 0 }); });
    sfx('beep');
    if (chefe) {
      const C = CHEFES[Z().chefe];
      banner('⭐ ' + cap(C.nome) + '!', 2200);
      diz(C.fala, true);
    } else if (i === 0) diz('Lá vêm os robôs maus! Vamos pô-los bons!');
  }

  function nasce(f) {
    const chefe = !!f.chefe;
    const C = chefe ? CHEFES[f.tipo] : null;
    const base = chefe ? C.base : f.tipo;
    const T = TIPOS[base];
    const k = chefe ? C.k : 1;
    const lado = f.lado;
    const e = { id: nId++, vivo: true, tipo: f.tipo, base: base, chefe: chefe, def: C, k: k, onda: arena.i,
      x: lado < 0 ? arena.x0 + 60 : arena.x1 - 60, y: 0, vx: 0, vy: 0, dir: -lado, noChao: true,
      vida: (chefe ? C.vida : T.vida) * forte(), vidaMax: (chefe ? C.vida : T.vida) * forte(),
      vel: (chefe ? C.vel : T.vel) * (1 + (ronda - 1) * 0.08), ataques: chefe ? C.ataques : T.ataques, atkI: 0,
      dist: rnd(T.dist[0], T.dist[1]) * (chefe ? 1.4 : 1), estado: 'anda', et: 0, atk: null, atkCd: rnd(0.8, 1.4), acertou: false,
      pisca: 0, abana: 0, gira: 0, ramT: 0, entra: 0.6, t: Math.random() * 5, passo: 0, balao: null };
    if (T.voa) { e.y = -T.altura - 260; e.noChao = false; }
    else if (T.mar) { e.y = aguaY(e.x); }
    else { e.y = -420; e.noChao = false; }
    ents.push(e);
    if (chefe) { chefeRef = e; sfx('roar'); abana(0.4); }
    else sfx('whoosh');
  }

  function fechaArena() {
    const eraChefe = arena.chefe;
    for (const p of tiros) if (!p.nossa) p.morto = true;
    ondasCh = ondasCh.filter(function (o) { return o.nossa; });
    arena = null;
    sfx('tada');
    if (!eraChefe) {
      estrelas(3);
      banner('💙 Os robôs ficaram bons!', 1600);
      diz(escolhe(['Os robôs ficaram bons!', 'Viseiras azuis! Boa!', 'Boa, leopardos! Vamos!']));
      vamosT = 3;
      return;
    }
    estrelas(6);
    tempos.push(+tZona.toFixed(1));
    const C = CHEFES[Z().chefe];
    if (zona < ZONAS.length - 1) {
      banner('⭐ ' + cap(C.nome) + ' é nosso amigo!', 2400);
      diz(cap(C.nome) + ' agora é nosso amigo! Vamos para a próxima zona!', true);
      fase = 'passa'; faseT = 0;
    } else {
      banner('🎉 Agora somos todos amigos!', 3200);
      diz('O Mega Robô Mau ficou bom! Agora somos todos amigos! Festa!', true);
      fase = 'festa'; faseT = 0;
      estrelas(10);
      sfx('golo');
    }
  }

  function atacantes() {
    let n = 0;
    for (const e of ents) if (e.vivo && (e.estado === 'prepara' || e.estado === 'ataca')) n++;
    return n;
  }

  function bater(e, d, kx, semFx) {
    if (!mau(e)) return false;
    e.vida -= d;
    if (!semFx) {
      e.pisca = 0.15; e.abana = 0.35;
      const grande = e.chefe || TIPOS[e.base].grande;
      e.vx += kx * (e.chefe ? 0.15 : (grande ? 0.4 : 1));
      const b = caixaE(e);
      faiscas(b.x, b.y, 7, '#ffd60a');
      if (!e.chefe && d >= 1.5 && e.estado === 'prepara') { e.estado = 'recupera'; e.et = 0; }
      if (!e.balao && Math.random() < 0.25) e.balao = { txt: escolhe(GRITOS), t: 1 };
    } else if (Math.random() < 0.08) { const b = caixaE(e); faiscas(b.x, b.y, 2, '#ff7b00'); e.abana = 0.2; }
    if (!drag) vn.carga = Math.min(1, vn.carga + DIF.DRAGAO_POR_GOLPE * Math.min(d, 2));
    if (e.vida <= 0) ficaTonto(e);
    return true;
  }
  function ficaTonto(e) {
    e.vida = 0; e.estado = 'tonto'; e.et = 0; e.atk = null; e.gira = 0;
    e.balao = { txt: escolhe(FALA_TONTO), t: 1.2 };
    sfx('desmonta');
    if (e.chefe) abana(0.5);
  }
  function ficaAmigo(e) {
    e.estado = 'amigo'; e.et = 0;
    nAmigos++; stats.amigos++;
    sfx('monta');
    const b = caixaE(e);
    texto('💙', e.x, b.y - b.hh - 30, '#4cf2ff');
    for (let i = 0; i < 10; i++) parts.push({ x: b.x + rnd(-b.hw, b.hw), y: b.y + rnd(-b.hh, b.hh), vx: rnd(-60, 60), vy: rnd(-160, -40), g: -60, life: rnd(0.5, 0.9), age: 0, cor: CIANO, r: rnd(3, 6), tipo: 'brilho' });
    if (Math.random() < DIF.BATERIA_P && !e.chefe) itens.push({ x: e.x, y: TIPOS[e.base].voa ? -40 : 0, t: 0, mar: emMar(e.x) });
    if (e.chefe) { e.balao = { txt: 'Agora sou vosso amigo!', t: 3 }; return; }
    if (!TIPOS[e.base].mar && amigos.length < DIF.AMIGOS_VIS) {
      e.vivo = false;
      amigos.push({ id: e.id, base: e.base, k: 1, x: e.x, y: e.y, vx: 0, vy: 0, dir: 1, voa: !!TIPOS[e.base].voa, cd: rnd(1, 2), t: e.t, passo: 0,
        balao: { txt: escolhe(FALA_AMIGO), t: 1.8 }, noChao: !TIPOS[e.base].voa });
      return;
    }
    e.estado = 'oficina'; e.et = 0; e.dir = e.x < vn.x ? -1 : 1;
    e.balao = { txt: escolhe(FALA_OFICINA), t: 1.8 };
    stats.oficina++;
  }
  function balaoTempo(e, dt) {
    if (e.balao) { e.balao.t -= dt; if (e.balao.t <= 0) e.balao = null; }
    else if (e.estado === 'amigo' && Math.random() < dt / 5) e.balao = { txt: escolhe(FALA_AMIGO), t: 1.8 };
  }

  function atualizaEnt(e, dt) {
    const T = TIPOS[e.base];
    e.t += dt;
    e.pisca = Math.max(0, e.pisca - dt); e.abana = Math.max(0, e.abana - dt); e.ramT = Math.max(0, e.ramT - dt);
    balaoTempo(e, dt);
    if (e.entra > 0) e.entra -= dt;
    if (e.estado === 'oficina') {
      e.x += e.dir * 280 * dt; e.passo += dt * 8;
      if (T.voa) e.y -= 60 * dt;
      else if (T.mar) e.y = aguaY(e.x);
      if (e.x < camX - 400 || e.x > camX + vw() + 400) e.vivo = false;
      return;
    }
    if (e.estado === 'tonto') {
      e.et += dt; e.vx *= 0.9;
      fisicaE(e, dt);
      if (e.et > DIF.TONTO_T) ficaAmigo(e);
      return;
    }
    if (e.estado === 'amigo') { e.vx *= 0.9; fisicaE(e, dt); return; }
    if (e.gira > 0) {
      e.gira -= dt; e.vx *= 0.92; fisicaE(e, dt);
      return;
    }
    const cb = caixaVn();
    const dx = vn.x - e.x, adx = Math.abs(dx);
    const prep = e.chefe ? DIF.PREPARA_CHEFE : DIF.PREPARA;
    if (e.estado === 'anda') {
      e.dir = sgn(dx);
      let alvoVx = 0;
      if (vn.descansa > 0) alvoVx = -e.dir * e.vel * 0.3;
      else if (adx > e.dist + 30) alvoVx = e.dir * e.vel;
      else if (adx < e.dist - 50 && e.dist > 120) alvoVx = -e.dir * e.vel * 0.6;
      e.vx += (alvoVx - e.vx) * Math.min(1, dt * 5);
      e.passo += dt * Math.abs(e.vx) / 30;
      e.atkCd -= dt;
      const lim = DIF.JUNTOS[zona] + (ronda > 1 ? 1 : 0);
      if (e.atkCd <= 0 && e.entra <= 0 && vn.descansa <= 0 && adx < e.dist + 160 && (e.chefe || atacantes() < lim)) {
        e.atk = e.ataques[e.atkI++ % e.ataques.length]; e.estado = 'prepara'; e.et = 0; e.acertou = false;
        if (e.chefe) sfx('beep');
      }
    } else if (e.estado === 'prepara') {
      e.vx *= 0.85; e.et += dt;
      if (e.et >= prep) executa(e);
    } else if (e.estado === 'ataca') {
      e.et += dt;
      const atk = e.atk;
      if (atk === 'soco') {
        if (!e.acertou && e.et > 0.05) {
          e.acertou = true;
          const b = caixaE(e);
          const fx = { x: e.x + e.dir * (b.hw + 40 * eK(e)), y: b.y, hw: 45 * eK(e), hh: b.hh };
          if (toca(fx, cb)) acertaVn(e.chefe ? 1.5 : 1, e.x);
        }
        if (e.et > 0.25) acaba(e);
      } else if (atk === 'salta' || atk === 'investida') {
        if (!e.acertou && toca(caixaE(e), cb)) { e.acertou = true; acertaVn(e.chefe ? 1.5 : 1, e.x); }
        const lim = atk === 'investida' ? 1.1 : 0.55;
        if (atk === 'investida' && arena && (e.x < arena.x0 + 40 || e.x > arena.x1 - 40)) e.et = lim;
        if (e.et > lim && (e.noChao || T.voa)) acaba(e);
      } else if (atk === 'salto') {
        if (!e.acertou && toca(caixaE(e), cb)) { e.acertou = true; acertaVn(1.5, e.x); }
        if (e.noChao && e.et > 0.2) {
          // aterra e faz uma onda no chão para os dois lados (salta-se por cima)
          abana(0.55); sfx('smash');
          for (const d of [-1, 1]) ondasCh.push({ id: nId++, x: e.x + d * 50 * eK(e), dir: d, v: 440, h: 26 + 6 * eK(e), life: 1.5, age: 0, acertou: false });
          if (emMar(e.x)) salpicos(e.x, e.y, 20);
          acaba(e);
        }
      } else if (e.et > 0.2) acaba(e);
    } else if (e.estado === 'recupera') {
      e.vx *= 0.85; e.et += dt;
      if (e.et > DIF.RECUPERA) { e.estado = 'anda'; e.et = 0; e.atkCd = rnd(T.cd[0], T.cd[1]) * (e.chefe ? 0.75 : 1) / (1 + (ronda - 1) * 0.1); }
    }
    fisicaE(e, dt);
  }
  function acaba(e) { e.estado = 'recupera'; e.et = 0; if (!TIPOS[e.base].voa) e.vx *= 0.3; }

  function executa(e) {
    const T = TIPOS[e.base], k = eK(e), b = caixaE(e);
    e.estado = 'ataca'; e.et = 0; e.acertou = false;
    const cb = caixaVn();
    function bola(tipo, vx, vy, g, r) { tiros.push({ id: nId++, x: e.x + e.dir * b.hw, y: b.y - b.hh * 0.3, vx: vx, vy: vy, g: g, nossa: false, dano: 1, tipo: tipo, r: r, life: 3, age: 0 }); }
    const ox = e.x + e.dir * b.hw, oy = b.y - b.hh * 0.3;
    const dx = cb.x - ox, dy = cb.y - oy, d = Math.hypot(dx, dy) || 1;
    switch (e.atk) {
      case 'soco': sfx('kick'); break;
      case 'tiro':
        if (e.chefe) { for (const a of [-0.22, 0, 0.22]) { const c = Math.cos(a), s = Math.sin(a); const ux = dx / d, uy = dy / d; bola('bola', (ux * c - uy * s) * DIF.PROJ_V * 0.9, (ux * s + uy * c) * DIF.PROJ_V * 0.9, 0, 13); } }
        else bola('bola', dx / d * DIF.PROJ_V, dy / d * DIF.PROJ_V, 0, 10);
        sfx('zap'); break;
      case 'zap': bola('raio', dx / d * DIF.PROJ_V * 1.1, dy / d * DIF.PROJ_V * 1.1, 0, 9); sfx('zap'); break;
      case 'canhao':
      case 'agua': {
        const tt = 1.0, vx = (cb.x - ox) / tt, vy = (cb.y - oy - 0.5 * 900 * tt * tt) / tt;
        bola(e.atk === 'agua' ? 'agua' : 'canhao', vx, vy, 900, 14);
        sfx(e.atk === 'agua' ? 'splash' : 'canhao'); break;
      }
      case 'salta':
        e.vx = e.dir * 700; e.vy = T.mar ? -620 : -380; e.noChao = false; sfx('hop');
        if (T.mar) salpicos(e.x, e.y, 8);
        break;
      case 'investida': e.vx = e.dir * 660; sfx('vroom'); abana(0.2); break;
      case 'salto': {
        e.vy = -1050; e.noChao = false;
        e.vx = clamp((vn.x - e.x) / 0.9, -520, 520);
        sfx('boing');
        if (T.mar) salpicos(e.x, e.y, 16);
        break;
      }
    }
  }

  function fisicaE(e, dt) {
    const T = TIPOS[e.base];
    if (T.voa && e.estado !== 'tonto' && e.estado !== 'amigo') {
      const alvoY = -T.altura + Math.sin(e.t * 2) * 14;
      e.vy += (((alvoY - e.y) * 3) - e.vy) * Math.min(1, dt * 4);
      e.y += e.vy * dt;
    } else if (T.voa) {
      // o drone tonto desce devagarinho, o amigo fica a pairar baixinho
      const alvoY = e.estado === 'amigo' ? -120 : -60;
      e.y += (alvoY - e.y) * Math.min(1, dt * 2);
    } else {
      if (!e.noChao) e.vy += DIF.GRAV * dt;
      e.y += e.vy * dt;
      const fy = T.mar ? aguaY(e.x) : chaoEm(e.x);
      if (e.noChao) e.y = fy;
      else if (e.y >= fy && e.vy >= 0) {
        e.y = fy; e.vy = 0; e.noChao = true;
        if (T.mar && e.estado !== 'anda') salpicos(e.x, e.y, 6);
      }
    }
    e.x += e.vx * dt;
    if (arena && e.onda === arena.i) e.x = clamp(e.x, arena.x0 + 20, arena.x1 - 20);
    if (Z().mar && T.mar) e.x = clamp(e.x, marX0 + 60, marX1 - 60);
    if (!(e.estado === 'ataca' && (e.atk === 'salta' || e.atk === 'investida' || e.atk === 'salto'))) e.vx *= Math.pow(0.2, dt);
  }

  /* ---------- os amigos que nos seguem ---------- */
  function atualizaAmigos(dt) {
    if (vn.naAgua) return;   // ficam na praia à espera
    amigos.forEach(function (a, k) {
      a.t += dt;
      if (a.balao) { a.balao.t -= dt; if (a.balao.t <= 0) a.balao = null; }
      else if (Math.random() < dt / 9) a.balao = { txt: escolhe(FALA_AMIGO), t: 1.6 };
      const alvoX = vn.x - vn.dir * (120 + k * 75);
      const dx = alvoX - a.x;
      if (Math.abs(dx) > 1100) a.x = alvoX - sgn(dx) * 300;
      const vel = TIPOS[a.base].vel * 1.8 + 120;
      a.vx = Math.abs(dx) > 30 ? sgn(dx) * Math.min(vel, Math.abs(dx) * 3) : 0;
      a.x += a.vx * dt; a.passo += dt * Math.abs(a.vx) / 30;
      if (Math.abs(a.vx) > 10) a.dir = sgn(a.vx);
      if (a.voa) a.y += ((-150 + Math.sin(a.t * 2 + k) * 12) - a.y) * Math.min(1, dt * 3);
      else { a.y = chaoEm(a.x); if (emMar(a.x)) a.x = Math.min(a.x, marX0 - 20); }
      if (fase !== 'joga') return;
      a.cd -= dt;
      if (a.cd <= 0) {
        let alvo = null, bd = 560;
        for (const e of ents) { if (!mau(e)) continue; const d = Math.abs(e.x - a.x); if (d < bd) { bd = d; alvo = e; } }
        if (alvo) {
          a.cd = rnd(DIF.AMIGO_CD[0], DIF.AMIGO_CD[1]);
          a.dir = sgn(alvo.x - a.x);
          const b = caixaE(alvo), oy = a.voa ? a.y : a.y - 40;
          const dx2 = b.x - a.x, dy2 = b.y - oy, d = Math.hypot(dx2, dy2) || 1;
          tiros.push({ id: nId++, x: a.x, y: oy, vx: dx2 / d * 700, vy: dy2 / d * 700, g: 0, nossa: true, dano: DIF.AMIGO_DANO, tipo: 'amigo', r: 7, life: 1.2, age: 0 });
          sfx('pew');
        } else a.cd = 0.5;
      }
    });
  }

  /* ---------- tiros, ondas do chão, pilhas ---------- */
  function atualizaTiros(dt) {
    const cb = caixaVn();
    for (const p of tiros) {
      p.age += dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.age > p.life) { p.morto = true; continue; }
      if (p.tipo === 'fogo' && Math.random() < 0.5) parts.push({ x: p.x, y: p.y, vx: rnd(-30, 30), vy: rnd(-60, -10), g: 0, life: 0.3, age: 0, cor: escolhe(['#ff7b00', '#ffd60a']), r: rnd(4, 7), tipo: 'fogo' });
      if (p.nossa) {
        for (const e of ents) {
          if (!mau(e)) continue;
          const b = caixaE(e);
          if (Math.abs(p.x - b.x) < b.hw + p.r && Math.abs(p.y - b.y) < b.hh + p.r) {
            bater(e, p.dano, sgn(p.vx) * 90);
            p.morto = true;
            if (p.tipo === 'jato') salpicos(p.x, p.y, 5);
            break;
          }
        }
      } else if (vn.descansa <= 0 && Math.abs(p.x - cb.x) < cb.hw + p.r && Math.abs(p.y - cb.y) < cb.hh + p.r) {
        p.morto = true;
        acertaVn(p.dano, p.x - p.vx);
        if (p.tipo === 'agua') salpicos(p.x, p.y, 6);
      }
      if (!p.morto && p.y > chaoEm(p.x) + 6) {
        p.morto = true;
        if (p.tipo === 'agua' || p.tipo === 'jato' || emMar(p.x)) salpicos(p.x, chaoEm(p.x), 4);
        else faiscas(p.x, p.y - 6, 3, p.nossa ? CIANO : '#ffd60a');
      }
    }
    tiros = tiros.filter(function (p) { return !p.morto; });
  }
  function atualizaOndasCh(dt) {
    for (const o of ondasCh) {
      o.age += dt;
      if (o.nossa) { o.r = o.R * Math.min(1, o.age / o.life); continue; }
      o.x += o.dir * o.v * dt;
      if (!o.acertou && Math.abs(vn.x - o.x) < 40 && vn.y > chaoEm(vn.x) - o.h) { o.acertou = true; acertaVn(1, o.x - o.dir * 50); }
    }
    ondasCh = ondasCh.filter(function (o) { return o.age < o.life && (!arena || o.nossa || (o.x > arena.x0 && o.x < arena.x1)); });
  }
  function atualizaItens(dt) {
    for (const it of itens) {
      it.t += dt;
      if (it.mar || emMar(it.x)) it.y = aguaY(it.x) - 10;
      else it.y = Math.min(0, it.y + 200 * dt);
      if (!it.apanhado && Math.abs(it.x - vn.x) < 70 && Math.abs(it.y - (vn.y - 30)) < 120 && vn.descansa <= 0) {
        it.apanhado = true;
        vn.cor = Math.min(DIF.CORACOES, vn.cor + 1);
        sfx('heart'); texto('🔋 +1', it.x, it.y - 50, '#4cf2ff');
      }
    }
    itens = itens.filter(function (it) { return !it.apanhado && it.t < 14; });
  }

  function faiscas(x, y, n, cor) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = rnd(120, 340);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, life: rnd(0.2, 0.45), age: 0, cor: cor, r: rnd(2, 4), tipo: 'faisca' });
    }
  }
  function salpicos(x, y, n) {
    for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-30, 30), y: y, vx: rnd(-180, 180), vy: rnd(-420, -140), g: 1100, life: rnd(0.4, 0.8), age: 0, cor: escolhe(['#ffffff', '#90e0ef', '#caf0f8']), r: rnd(3, 7), tipo: 'agua' });
  }
  function atualizaParts(dt) {
    for (const p of parts) { p.age += dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.rot !== undefined) p.rot += dt * 8; }
    parts = parts.filter(function (p) { return p.age < p.life; });
    if (parts.length > 500) parts.splice(0, parts.length - 500);
  }

  /* =====================================================================
     O PILOTO AUTOMÁTICO (para testar)
     ===================================================================== */
  function autopiloto(dt) {
    const inp = { ax: 0, salta: false, fogo: false, acel: false, trans: false, chama: false, dragao: false };
    PI.cad -= dt; PI.tcd -= dt;
    if (vn.descansa > 0 || vn.trans) return inp;
    const lista = maus();
    const temVoa = lista.some(function (e) { return TIPOS[e.base].voa; });
    // 1) que forma quer
    let quer = null;
    if (!vn.naAgua) {
      if (arena && arena.chefe && Z().chefe === 'mega') quer = 3;
      else if (arena && arena.chefe) quer = 2;
      else if (arena) { quer = PI.formaOnda; if (temVoa && (quer === 1 || quer === 4 || quer === 0)) quer = 2; }
    }
    if (quer !== null && quer !== vn.forma && PI.tcd <= 0) { inp.trans = true; PI.tcd = 0.8; }
    if (fid() === 'ninja' && !vn.fogo && Z().id !== 'savana') inp.chama = true;
    // 2) esquivar (às vezes falha)
    function decide(chave) {
      let d = PI.vistos[chave];
      if (!d) d = PI.vistos[chave] = { vai: Math.random() < DIF.PILOTO_ESQUIVA, t: DIF.PILOTO_REACAO * rnd(0.6, 1.4) };
      d.t -= dt;
      return d.vai && d.t <= 0;
    }
    const cb = caixaVn();
    for (const p of tiros) {
      if (p.nossa) continue;
      const dx = cb.x - p.x, dy = cb.y - p.y;
      const vr = (p.vx * dx + p.vy * dy) / (Math.hypot(dx, dy) || 1);
      if (vr <= 0) continue;
      if (Math.hypot(dx, dy) / Math.max(200, vr) < 0.4 && decide('p' + p.id)) inp.salta = true;
    }
    for (const o of ondasCh) if (!o.nossa && sgn(vn.x - o.x) === o.dir && Math.abs(vn.x - o.x) < 160 && decide('o' + o.id)) inp.salta = true;
    for (const e of lista) if (e.estado === 'ataca' && (e.atk === 'investida' || e.atk === 'salta') && Math.abs(e.x - vn.x) < 260 && decide('d' + e.id + '_' + Math.floor(e.t))) inp.salta = true;
    // 3) para onde ir
    let alvo = null, bd = Infinity;
    for (const e of lista) { const d = Math.abs(e.x - vn.x) + (TIPOS[e.base].voa ? 60 : 0); if (d < bd) { bd = d; alvo = e; } }
    let alvoX = null;
    const f = fid();
    if (!arena && !lista.length) alvoX = vn.x + 400;
    if (alvo) {
      const lado = sgn(vn.x - alvo.x) || 1;
      let longe = f === 'gigante' ? 230 : (f === 'ninja' ? 80 : (f === 'leo' ? 70 : (f === 'jet' ? 260 : -160)));
      if (f === 'ninja' && TIPOS[alvo.base].voa) longe = 300;
      alvoX = alvo.x + lado * longe;
      if (arena && (alvoX < arena.x0 + 50 || alvoX > arena.x1 - 50)) alvoX = alvo.x - lado * Math.abs(longe);
    }
    if (alvoX !== null) {
      const dx = alvoX - vn.x;
      inp.ax = Math.abs(dx) > 25 ? clamp(dx / 100, -1, 1) : 0;
      if (f === 'carro' || f === 'mota') inp.ax = Math.abs(dx) > 25 ? sgn(dx) : 0;
    }
    // 4) atacar
    if (alvo && PI.cad <= 0) {
      const d = Math.abs(alvo.x - vn.x);
      let vai = false;
      if (f === 'mota') { if (sgn(alvo.x - vn.x) === vn.dir) inp.acel = true; }
      else if (f === 'carro') vai = d < 380 && vn.turboCd <= 0 && sgn(alvo.x - vn.x) === vn.dir;
      else if (f === 'gigante') vai = haPerto(DIF.LEQUE_ALC, true);
      else if (f === 'leo') { vai = haPerto(DIF.GARRA_ALC[0], false); if (!vai && TIPOS[alvo.base].voa && d < 120 && vn.noChao) inp.salta = true; if (!vn.noChao && TIPOS[alvo.base].voa) vai = true; }
      else vai = d < DIF.MIRA_R * 0.9;
      if (vai) { PI.cad = DIF.PILOTO_CADENCIA + rnd(0, 0.12); inp.fogo = true; }
    }
    // 5) o Robô Dragão
    if (f === 'ninja' && vn.carga >= 1 && !drag && (lista.length >= 2 || (alvo && alvo.chefe))) inp.dragao = true;
    if (Math.random() < dt) { const ks = Object.keys(PI.vistos); if (ks.length > 200) PI.vistos = {}; }
    return inp;
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    if (G.real) G.real.segue(camX * vscale(), 0);      // as texturas do chão andam com o mundo
    if (!vn) return;
    const vs = vscale(), W = vw(), H = vh(), chao = chaoY();
    c.save(); c.scale(vs, vs);
    if (fase === 'festa') { desenhaFesta(c, W, H, chao, t); c.restore(); hud(c, t); return; }
    const chaoC = chao + camY;
    fundo(c, W, H, chaoC, t);
    c.save(); c.translate(-camX, chaoC);
    chaoZona(c, W, H - chaoC, t);
    if (arena) muros(c, t);
    for (const it of itens) pilha(c, it, t);
    for (const o of ondasCh) ondaCh(c, o, t);
    for (const e of ents) desenhaEnt(c, e, t);
    if (!vn.naAgua) for (const a of amigos) desenhaAmigo(c, a, t);
    desenhaVn(c, t);
    if (Z().mar) espuma(c, W, t);
    for (const p of tiros) tiro(c, p, t);
    desenhaParts(c);
    if (drag) roboDragao(c, drag.x, drag.y, t, fase === 'joga', 1.3);
    for (const e of ents) if (e.balao) { const b = caixaE(e); balao(c, e.x, b.y - b.hh - 14, e.balao.txt); }
    if (!vn.naAgua) for (const a of amigos) if (a.balao) balao(c, a.x, a.y - (a.voa ? 40 : 110), a.balao.txt);
    for (const tx of textos) {
      c.globalAlpha = Math.min(1, (tx.life - tx.age) * 2);
      G.gfx.label(c, tx.t, tx.x, tx.y - tx.age * 40, 24, tx.cor === '#ffffff' ? '#141419' : tx.cor, 'center', 'rgba(20,20,30,.85)');
    }
    c.globalAlpha = 1;
    c.restore();
    if (vamosT > 0 && !arena && fase === 'joga') G.gfx.label(c, 'Vamos! ▶', W - 160 + Math.sin(t * 6) * 8, chao - 230, 34, '#b7862b', 'center');
    if (Z().mar && !vn.naAgua && vn.x < marX0 && fase === 'joga') G.gfx.label(c, '🌊 ▶', W - 120 + Math.sin(t * 6) * 8, chao - 200, 40, '#0077b6', 'center');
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
    } else if (d.id === 'savana') {
      // o pôr do sol grande da savana
      c.fillStyle = 'rgba(255,214,102,.9)'; c.beginPath(); c.arc(W * 0.7, chao * 0.62, 90, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,170,80,.5)'; c.beginPath(); c.arc(W * 0.7, chao * 0.62, 120, 0, TAU); c.fill();
    } else {
      G.gfx.sun(c, W * 0.82, chao * 0.18, 36, t);
      for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((h01(i) * 1600 - camX * 0.1) % (W + 300) + W + 300) % (W + 300) - 150, chao * (0.12 + h01(i + 4) * 0.2), 34 + h01(i + 5) * 20, 0.8);
    }
    const px = camX * 0.3;
    if (d.id === 'savana') {
      c.fillStyle = '#c97b3c';
      c.beginPath(); c.moveTo(-10, chao);
      for (let x = -10; x <= W + 10; x += 20) c.lineTo(x, chao - 60 - Math.sin((x + px) * 0.006) * 30);
      c.lineTo(W + 10, chao); c.fill();
      const p2 = camX * 0.5;
      for (let i = -1; i < W / 260 + 2; i++) {
        const n = Math.floor(p2 / 260) + i, x = n * 260 - p2 + h01(n) * 80;
        if (h01(n + 3) < 0.6) acacia(c, x, chao - 20, 0.7 + h01(n + 7) * 0.5);
      }
    } else if (d.id === 'cidade') {
      c.fillStyle = '#a9b8c9';
      for (let i = -1; i < W / 70 + 2; i++) {
        const n = Math.floor(px / 70) + i, x = n * 70 - px, h = 120 + h01(n * 3.1) * 200;
        c.fillRect(x, chao - h - 10, 64, h + 10);
        c.fillStyle = 'rgba(255,255,255,.35)';
        for (let yy = chao - h + 10; yy < chao - 30; yy += 26) for (let xx = 10; xx < 56; xx += 18) if (h01(n * 7 + yy + xx) < 0.5) c.fillRect(x + xx, yy, 8, 12);
        c.fillStyle = '#a9b8c9';
      }
    } else if (d.id === 'mar') {
      c.fillStyle = '#48cae4'; c.fillRect(-2, chao - 90, W + 4, 92);
      c.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 12; i++) { const x = ((h01(i) * 2000 - camX * 0.2 + tempo * 20) % (W + 100) + W + 100) % (W + 100) - 50; c.fillRect(x, chao - 80 + h01(i + 2) * 60, 30, 3); }
      // um barquinho lá longe
      const bx = ((W * 0.3 - camX * 0.15) % (W + 200) + W + 200) % (W + 200) - 100;
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(bx, chao - 96); c.lineTo(bx, chao - 140); c.lineTo(bx + 26, chao - 96); c.fill();
      c.fillStyle = '#e63946'; c.fillRect(bx - 16, chao - 96, 46, 8);
    } else if (d.id === 'fabrica') {
      c.fillStyle = '#6c757d';
      for (let i = -1; i < W / 180 + 2; i++) {
        const n = Math.floor(px / 180) + i, x = n * 180 - px, h = 110 + h01(n) * 90;
        c.fillRect(x, chao - h, 150, h);
        c.fillRect(x + 20 + h01(n + 1) * 80, chao - h - 80, 22, 80);
        c.fillStyle = 'rgba(255,255,255,.35)';
        for (let k = 0; k < 3; k++) { const r = 14 + k * 8; c.beginPath(); c.arc(x + 31 + h01(n + 1) * 80 + Math.sin(t + k + n) * 6, chao - h - 92 - k * 22 - ((t * 20) % 22), r, 0, TAU); c.fill(); }
        c.fillStyle = '#6c757d';
      }
      // rodas dentadas
      for (let i = 0; i < 3; i++) roda(c, ((i * 420 - camX * 0.4) % (W + 200) + W + 200) % (W + 200) - 100, chao - 200 - i * 30, 40 + i * 6, t * (i % 2 ? -0.6 : 0.6), 'rgba(80,90,105,.55)');
    } else if (d.id === 'deserto') {
      c.fillStyle = '#e9b872';
      c.beginPath(); c.moveTo(-10, chao);
      for (let x = -10; x <= W + 10; x += 20) c.lineTo(x, chao - 70 - Math.sin((x + px) * 0.008) * 40);
      c.lineTo(W + 10, chao); c.fill();
      c.fillStyle = '#c97b3c';
      for (let i = -1; i < W / 400 + 2; i++) { const n = Math.floor(px / 400) + i, x = n * 400 - px; if (h01(n) < 0.6) { G.gfx.rr(c, x, chao - 150, 150, 150, 10); c.fill(); } }
      const p2 = camX * 0.6;
      c.fillStyle = '#2d6a4f';
      for (let i = -1; i < W / 300 + 2; i++) {
        const n = Math.floor(p2 / 300) + i, x = n * 300 - p2 + h01(n + 9) * 100;
        if (h01(n + 4) < 0.5) { G.gfx.rr(c, x, chao - 80, 16, 80, 8); c.fill(); G.gfx.rr(c, x - 18, chao - 60, 12, 30, 6); c.fill(); G.gfx.rr(c, x + 22, chao - 70, 12, 26, 6); c.fill(); }
      }
    } else if (d.id === 'fortaleza') {
      c.fillStyle = '#22223b';
      const fx = W * 0.5 - camX * 0.08;
      c.fillRect(fx - 220, chao - 230, 440, 230);
      for (let i = 0; i < 5; i++) { c.fillRect(fx - 240 + i * 110, chao - 300, 50, 300); c.fillStyle = (Math.floor(t * 2 + i) % 2) ? '#e63946' : '#9d0208'; c.beginPath(); c.arc(fx - 215 + i * 110, chao - 270, 7, 0, TAU); c.fill(); c.fillStyle = '#22223b'; }
      for (let x = fx - 240; x < fx + 230; x += 30) c.fillRect(x, chao - 316, 18, 16);
    }
  }
  function acacia(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = '#5a3b1c';
    c.fillRect(-5, -110, 10, 110);
    c.beginPath(); c.moveTo(0, -80); c.lineTo(-40, -120); c.lineTo(-34, -124); c.lineTo(2, -88); c.fill();
    c.fillStyle = '#3d5a1e';
    c.beginPath(); c.ellipse(0, -130, 90, 20, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-40, -122, 50, 14, 0, 0, TAU); c.fill();
    c.restore();
  }
  function roda(c, x, y, r, rot, cor) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = cor;
    for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.fillRect(-6, -r - 8, 12, 14); }
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(0, 0, r * 0.35, 0, TAU); c.fill();
    c.restore();
  }

  function chaoZona(c, W, baixo, t) {
    const d = Z();
    const x0 = camX - 20, x1 = camX + W + 20;
    c.fillStyle = d.chao; c.fillRect(x0, 0, x1 - x0, baixo + 20);
    c.fillStyle = d.chao2; c.fillRect(x0, 0, x1 - x0, 8);
    if (d.id === 'savana') {
      c.fillStyle = '#7a8a2a';
      for (let x = Math.floor(x0 / 40) * 40; x < x1; x += 40) { const h = 8 + h01(x) * 12; c.beginPath(); c.moveTo(x, 2); c.lineTo(x + 4, -h); c.lineTo(x + 8, 2); c.fill(); }
    } else if (d.id === 'cidade' || d.id === 'deserto') {
      c.fillStyle = d.id === 'cidade' ? '#343a40' : '#6c584c'; c.fillRect(x0, 16, x1 - x0, 60);
      c.fillStyle = '#ffd166';
      for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) c.fillRect(x, 44, 60, 6);
    } else if (d.id === 'fabrica') {
      c.fillStyle = '#495057';
      for (let x = Math.floor(x0 / 80) * 80; x < x1; x += 80) { c.fillRect(x, 12, 76, 30); c.fillStyle = '#adb5bd'; c.beginPath(); c.arc(x + 8, 20, 3, 0, TAU); c.arc(x + 68, 20, 3, 0, TAU); c.fill(); c.fillStyle = '#495057'; }
      // a passadeira rolante
      c.fillStyle = '#212529'; c.fillRect(x0, 48, x1 - x0, 14);
      c.fillStyle = '#ffd166'; for (let x = Math.floor(x0 / 30) * 30 - (t * 60) % 30; x < x1; x += 30) c.fillRect(x, 52, 14, 6);
    } else if (d.id === 'fortaleza') {
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2;
      for (let x = Math.floor(x0 / 70) * 70; x < x1; x += 70) { c.strokeRect(x, 10, 70, 34); c.strokeRect(x + 35, 44, 70, 34); }
    }
    if (d.mar) mar(c, W, baixo, t);
  }

  function mar(c, W, baixo, t) {
    const x0 = Math.max(camX - 20, marX0), x1 = Math.min(camX + W + 20, marX1);
    // depois da falésia vê-se o mar lá longe e, mais abaixo, a água com ondas
    if (x1 > x0) {
      c.fillStyle = '#48cae4'; c.fillRect(x0, -2, x1 - x0, DIF.AGUA + 40);
      const fundoG = c.createLinearGradient(0, DIF.AGUA - 20, 0, baixo + 30);
      fundoG.addColorStop(0, '#0096c7'); fundoG.addColorStop(1, '#023e8a');
      c.fillStyle = fundoG;
      c.beginPath(); c.moveTo(x0, baixo + 30);
      for (let x = x0; x <= x1; x += 12) c.lineTo(x, aguaY(x));
      c.lineTo(x1, aguaY(x1)); c.lineTo(x1, baixo + 30); c.closePath(); c.fill();
    }
    if (marX0 > camX - 40 && marX0 < camX + W + 40) {
      c.fillStyle = '#8d6e63';
      c.beginPath(); c.moveTo(marX0 - 60, 0); c.lineTo(marX0, 0); c.lineTo(marX0 + 18, 50); c.lineTo(marX0 + 6, baixo + 30); c.lineTo(marX0 - 60, baixo + 30); c.fill();
      c.fillStyle = '#6d4c41'; for (let y = 20; y < baixo; y += 40) { c.beginPath(); c.arc(marX0 - 10, y, 10, 0, TAU); c.fill(); }
      c.fillStyle = '#e9c46a'; c.fillRect(marX0 - 60, -2, 60, 8);
      // um cais de madeira
      c.fillStyle = '#9c6644'; c.fillRect(marX0 - 120, -12, 150, 10);
      c.fillRect(marX0 + 18, -12, 8, 70);
    }
    if (marX1 > camX - 300 && marX1 < camX + W + 40) {
      c.fillStyle = Z().chao;
      c.beginPath(); c.moveTo(marX1 - 120, baixo + 30); c.lineTo(marX1 - 120, DIF.AGUA + 6); c.quadraticCurveTo(marX1 - 40, 10, marX1, 0); c.lineTo(marX1 + 400, 0); c.lineTo(marX1 + 400, baixo + 30); c.fill();
      c.fillStyle = '#2d6a4f';
      for (let i = 0; i < 3; i++) palmeira(c, marX1 + 100 + i * 170, 0, t + i);
    }
  }
  function espuma(c, W, t) {
    const x0 = Math.max(camX - 20, marX0), x1 = Math.min(camX + W + 20, marX1);
    if (x1 <= x0) return;
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4;
    c.beginPath();
    for (let x = x0; x <= x1; x += 12) { const y = aguaY(x); if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    c.fillStyle = 'rgba(0,150,199,.35)';
    c.beginPath(); c.moveTo(x0, aguaY(x0) + 6);
    for (let x = x0; x <= x1; x += 12) c.lineTo(x, aguaY(x) + 6);
    c.lineTo(x1, aguaY(x1) + 30); c.lineTo(x0, aguaY(x0) + 30); c.fill();
  }
  function palmeira(c, x, y, t) {
    c.save(); c.translate(x, y);
    c.strokeStyle = '#8d6e63'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -80, 6, -150); c.stroke();
    c.fillStyle = '#2d6a4f';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.6 + Math.sin(t * 1.5 + i) * 0.05;
      c.save(); c.translate(6, -150); c.rotate(a);
      c.beginPath(); c.ellipse(40, 0, 44, 10, 0.3, 0, TAU); c.fill();
      c.restore();
    }
    c.restore();
  }

  function muros(c, t) {
    for (const x of [arena.x0, arena.x1]) {
      const fy = chaoEm(x);
      c.fillStyle = 'rgba(76,242,255,' + (0.25 + 0.1 * Math.sin(t * 6)).toFixed(2) + ')';
      c.fillRect(x - 8, fy - 420, 16, 420);
      c.fillStyle = METAL2; G.gfx.rr(c, x - 16, fy - 30, 32, 30, 6); c.fill();
      G.gfx.rr(c, x - 16, fy - 430, 32, 24, 6); c.fill();
      c.fillStyle = CIANO; c.beginPath(); c.arc(x, fy - 418, 6, 0, TAU); c.fill();
    }
  }
  function pilha(c, it, t) {
    c.save(); c.translate(it.x, it.y - 18 + Math.sin(t * 4) * 4);
    c.fillStyle = 'rgba(76,242,255,.3)'; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill();
    c.fillStyle = '#2b2d42'; G.gfx.rr(c, -10, -16, 20, 32, 5); c.fill();
    c.fillStyle = '#adb5bd'; c.fillRect(-4, -20, 8, 5);
    c.fillStyle = '#52b788'; G.gfx.rr(c, -7, -2, 14, 15, 3); c.fill();
    c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(2, -12); c.lineTo(-4, 0); c.lineTo(1, 0); c.lineTo(-2, 10); c.lineTo(5, -3); c.lineTo(0, -3); c.fill();
    c.restore();
  }
  function ondaCh(c, o) {
    if (o.nossa) {
      c.globalAlpha = 1 - o.age / o.life;
      c.strokeStyle = OURO3; c.lineWidth = 8;
      c.beginPath(); c.ellipse(o.x, chaoEm(o.x) - 4, o.r, o.r * 0.18, 0, 0, TAU); c.stroke();
      c.globalAlpha = 1;
      return;
    }
    const y = chaoEm(o.x);
    c.save(); c.translate(o.x, y);
    c.fillStyle = emMar(o.x) ? 'rgba(202,240,248,.9)' : 'rgba(255,209,102,.8)';
    c.beginPath(); c.moveTo(-o.dir * 40, 0); c.quadraticCurveTo(0, -o.h * 1.6, o.dir * 22, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath(); c.moveTo(-o.dir * 20, 0); c.quadraticCurveTo(0, -o.h * 0.9, o.dir * 12, 0); c.closePath(); c.fill();
    c.restore();
  }

  /* ---------- o leopardo e as formas ---------- */
  function desenhaVn(c, t) {
    if (vn.descansa > 0) { base(c, vn.x, chaoEm(vn.x), t); return; }
    if (vn.inv > 0 && Math.floor(t * 18) % 2 === 0) c.globalAlpha = 0.55;
    let s = 1, forma = vn.forma;
    if (vn.trans) {
      const p = vn.trans.t / vn.trans.dur;
      if (p < 0.5) { forma = vn.trans.de; s = 1 - p * 1.2; } else s = 0.4 + (p - 0.5) * 1.2;
    }
    // sombra
    c.fillStyle = 'rgba(0,0,0,.18)';
    const fy = chaoEm(vn.x);
    c.beginPath(); c.ellipse(vn.x, fy + 2, forma === 3 ? 70 : 52, 8, 0, 0, TAU); c.fill();
    c.save(); c.translate(vn.x, vn.y); c.scale(vn.dir * s, s);
    desenhaForma(c, forma, t, true);
    c.restore();
    c.globalAlpha = 1;
    if (vn.trans) {
      const p = vn.trans.t / vn.trans.dur;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + p * 6;
        G.gfx.star(c, vn.x + Math.cos(a) * (40 + p * 60), vn.y - 50 + Math.sin(a) * (40 + p * 40), 9 * (1 - p) + 3, escolhe([OURO3, CIANO]), p * 4);
      }
    }
  }
  // desenha a forma n já virada para a direita, com os pés na origem
  function desenhaForma(c, n, t, jogador) {
    const st = jogador ? { passo: vn.passo, anda: vn.anda, noChao: vn.noChao, atk: vn.atk, fogo: vn.fogo, turbo: vn.turbo, vy: vn.vy, t: t, cav: vn.cav || 0, vel: Math.abs(vn.vx) }
      : { passo: t * 8, anda: true, noChao: true, atk: null, fogo: false, turbo: 0, vy: 0, t: t };
    if (n === 0) leopardo(c, st);
    else if (n === 1) carroVermelho(c, st);
    else if (n === 2) ninjaRobo(c, st);
    else if (n === 3) { c.scale(DIF.GIGANTE_K, DIF.GIGANTE_K); gigante(c, st); }
    else if (n === 4) mota(c, st);
    else jetski(c, st);
  }

  function olhoCiano(c, x, y, r) {
    c.fillStyle = 'rgba(76,242,255,.35)'; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill();
    c.fillStyle = CIANO; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, TAU); c.fill();
  }
  function junta(c, x, y, r) { c.fillStyle = METAL2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = METAL; c.beginPath(); c.arc(x, y, r * 0.55, 0, TAU); c.fill(); }
  function perna(c, x, y, a1, l1, a2, l2, w, cor) {
    const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
    const fx = kx + Math.sin(a1 + a2) * l2, fy = ky + Math.cos(a1 + a2) * l2;
    c.strokeStyle = cor; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    junta(c, kx, ky, w * 0.45);
    return { x: fx, y: fy };
  }
  function cabecaLeo(c, x, y, k, boca, t) {
    c.save(); c.translate(x, y); c.scale(k, k);
    // orelhas
    c.fillStyle = OURO2;
    c.beginPath(); c.moveTo(-2, -14); c.lineTo(2, -28); c.lineTo(10, -14); c.fill();
    c.beginPath(); c.moveTo(10, -14); c.lineTo(16, -27); c.lineTo(22, -13); c.fill();
    c.fillStyle = MANCHA; c.beginPath(); c.moveTo(2, -16); c.lineTo(3, -23); c.lineTo(7, -16); c.fill();
    // cabeça
    c.fillStyle = OURO; G.gfx.rr(c, -6, -18, 36, 30, 10); c.fill();
    c.fillStyle = OURO3; G.gfx.rr(c, 20, -4, 20, 14, 5); c.fill();
    c.fillStyle = MANCHA; G.gfx.rr(c, 35, -3, 6, 5, 2); c.fill();
    // maxilar (abre a atacar)
    c.save(); c.translate(22, 9); c.rotate(boca || 0);
    c.fillStyle = OURO2; G.gfx.rr(c, -4, -2, 18, 7, 3); c.fill();
    c.restore();
    // manchas (placas pintadas)
    c.fillStyle = MANCHA;
    G.gfx.rr(c, -2, -10, 6, 5, 2); c.fill(); G.gfx.rr(c, 6, 2, 5, 4, 2); c.fill(); G.gfx.rr(c, -3, 2, 5, 5, 2); c.fill();
    c.strokeStyle = 'rgba(80,50,10,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(14, -18); c.lineTo(14, 12); c.stroke();
    olhoCiano(c, 20, -6, 3.6);
    c.restore();
  }

  function leopardo(c, st) {
    const t = st.t, an = st.anda && st.noChao, p = st.passo;
    const salto = !st.noChao;
    const corpoY = -46 + (an ? Math.sin(p * 2) * 2 : 0);
    // cauda de peças
    for (let i = 0; i < 6; i++) {
      const x = -46 - i * 9, y = corpoY - 4 - i * 6 + Math.sin(t * 4 + i * 0.6) * (2 + i);
      c.fillStyle = i % 2 ? OURO : MANCHA; c.beginPath(); c.arc(x, y, 6 - i * 0.5, 0, TAU); c.fill();
    }
    // pernas de trás e da frente (a de trás mais escura)
    const pernas = [[-30, 0, OURO2], [26, Math.PI, OURO2], [-22, Math.PI, OURO], [34, 0, OURO]];
    for (const pp of pernas) {
      let a = an ? Math.sin(p + pp[1]) * 0.6 : 0;
      if (salto) a = pp[0] > 0 ? -0.9 : 0.9;
      const pe = perna(c, pp[0], corpoY + 12, a, 18, -a * 0.6 + (pp[0] > 0 ? 0.2 : -0.2), 18, 9, pp[2]);
      c.fillStyle = METAL2; G.gfx.rr(c, pe.x - 6, pe.y - 3, 13, 6, 3); c.fill();
    }
    // corpo
    c.fillStyle = OURO; G.gfx.rr(c, -50, corpoY - 16, 94, 34, 16); c.fill();
    c.fillStyle = OURO3; G.gfx.rr(c, -40, corpoY + 6, 74, 10, 5); c.fill();
    c.fillStyle = MANCHA;
    const man = [[-38, -10, 9, 7], [-22, -4, 8, 6], [-8, -12, 9, 7], [8, -4, 8, 6], [22, -11, 8, 6], [-30, 4, 6, 5], [14, 6, 6, 4]];
    for (const m of man) { G.gfx.rr(c, m[0], corpoY + m[1], m[2], m[3], 2.5); c.fill(); }
    c.strokeStyle = 'rgba(120,80,20,.45)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-14, corpoY - 16); c.lineTo(-14, corpoY + 16); c.moveTo(18, corpoY - 16); c.lineTo(18, corpoY + 16); c.stroke();
    junta(c, -36, corpoY + 4, 5); junta(c, 30, corpoY + 4, 5);
    // cabeça
    const atk = st.atk && st.atk.tipo === 'garra' ? st.atk : null;
    cabecaLeo(c, 40, corpoY - 10, 1, atk ? 0.5 : 0.05, t);
    // a garra (três riscos azuis)
    if (atk) {
      const q = atk.t / atk.dur;
      c.strokeStyle = 'rgba(255,255,255,' + (1 - q).toFixed(2) + ')'; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.arc(60, corpoY - 6 + (atk.golpe === 1 ? 10 : 0), 34 + i * 10 + atk.alc * 0.2, -1.2 + q * 0.6, 0.6 + q * 0.6); c.stroke();
      }
      c.strokeStyle = 'rgba(76,242,255,' + (0.8 * (1 - q)).toFixed(2) + ')'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(60, corpoY - 6, 44 + atk.alc * 0.2, -1.1 + q * 0.6, 0.5 + q * 0.6); c.stroke();
    }
  }

  function roda2(c, x, y, r, rot, aro) {
    c.fillStyle = '#1b1b1f'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = aro; c.beginPath(); c.arc(x, y, r * 0.58, 0, TAU); c.fill();
    c.strokeStyle = OURO2; c.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); c.stroke(); }
    c.fillStyle = METAL2; c.beginPath(); c.arc(x, y, r * 0.18, 0, TAU); c.fill();
  }
  function chamas(c, x, y, comp, t) {
    for (let i = 0; i < 3; i++) {
      const l = comp * (0.7 + 0.3 * Math.sin(t * 40 + i * 2));
      c.fillStyle = ['#ffd60a', '#ff7b00', '#e85d04'][i];
      c.beginPath(); c.moveTo(x, y - 7 + i * 2); c.lineTo(x - l * (1 - i * 0.2), y); c.lineTo(x, y + 7 - i * 2); c.fill();
    }
  }
  // o carro vermelho: carro de corrida NOSSO (sem marcas), com cara de leopardo no vidro
  function carroVermelho(c, st) {
    const t = st.t, rot = vn ? vn.x / 15 : t * 8;
    if (st.turbo > 0) chamas(c, -80, -22, 50, t);
    // asa de trás
    c.fillStyle = VERM2; c.fillRect(-72, -48, 6, 18);
    c.fillStyle = VERM; G.gfx.rr(c, -88, -54, 34, 8, 3); c.fill();
    // corpo
    c.fillStyle = VERM;
    c.beginPath();
    c.moveTo(-78, -12); c.lineTo(-76, -34); c.lineTo(-40, -38); c.quadraticCurveTo(-24, -58, 6, -56);
    c.quadraticCurveTo(30, -54, 40, -36); c.lineTo(78, -26); c.quadraticCurveTo(86, -22, 82, -12); c.closePath(); c.fill();
    c.fillStyle = VERM2; c.fillRect(-76, -16, 156, 6);
    // a risca dourada e as manchas de leopardo (o símbolo da equipa)
    c.fillStyle = OURO; c.fillRect(-60, -30, 120, 4);
    c.fillStyle = OURO; c.beginPath(); c.arc(-30, -22, 8, 0, TAU); c.fill();
    c.fillStyle = MANCHA; for (const m of [[-33, -24], [-27, -20], [-31, -18]]) { c.beginPath(); c.arc(m[0], m[1], 1.8, 0, TAU); c.fill(); }
    // o vidro com a cara do leopardo robô a conduzir
    c.fillStyle = '#1d3557'; c.beginPath(); c.ellipse(4, -46, 24, 11, 0, Math.PI, TAU); c.fill();
    c.fillStyle = OURO2; c.beginPath(); c.moveTo(-8, -55); c.lineTo(-4, -64); c.lineTo(0, -55); c.fill(); c.beginPath(); c.moveTo(6, -56); c.lineTo(10, -64); c.lineTo(14, -55); c.fill();
    olhoCiano(c, 2, -48, 2.6); olhoCiano(c, 14, -48, 2.6);
    // farol
    c.fillStyle = '#fff3b0'; G.gfx.rr(c, 70, -26, 10, 6, 3); c.fill();
    roda2(c, -48, -14, 15, rot, OURO);
    roda2(c, 50, -14, 15, rot, OURO);
  }

  function riderLeo(c, x, y, t) {
    c.save(); c.translate(x, y);
    c.fillStyle = OURO; G.gfx.rr(c, -16, -10, 30, 22, 9); c.fill();
    c.fillStyle = MANCHA; G.gfx.rr(c, -10, -6, 6, 5, 2); c.fill(); G.gfx.rr(c, 2, 0, 6, 5, 2); c.fill();
    c.strokeStyle = OURO2; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(8, -2); c.lineTo(26, 6); c.stroke();
    junta(c, 8, -2, 4);
    cabecaLeo(c, 10, -20, 0.6, 0.05, t);
    c.restore();
  }
  function mota(c, st) {
    // mota de corrida: carenagem vermelha, o leopardo deitado para a frente; empina no chão (cavalinho) e a saltar
    const t = st.t, rot = vn ? vn.x / 15 : t * 8, vel = st.vel || 0;
    c.save();
    const ang = Math.max(st.cav || 0, st.noChao ? 0 : 0.3);
    if (ang > 0.01) { c.translate(-40, -16); c.rotate(-ang); c.translate(40, 16); }
    if (vel > 700) {   // riscos de velocidade
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const yy = -70 + i * 16, ll = 30 + ((t * 600 + i * 37) % 50); c.beginPath(); c.moveTo(-70 - ll, yy); c.lineTo(-70, yy); c.stroke(); }
      chamas(c, -58, -28, 26 + (vel - 700) / 12, t);
    }
    // quadro e escape
    c.strokeStyle = '#343a40'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-40, -16); c.lineTo(-8, -30); c.stroke();
    c.beginPath(); c.moveTo(40, -16); c.lineTo(26, -50); c.stroke();
    c.fillStyle = METAL2; G.gfx.rr(c, -46, -34, 26, 7, 3); c.fill();
    // carenagem
    c.fillStyle = VERM;
    c.beginPath(); c.moveTo(-34, -38); c.lineTo(-6, -44); c.lineTo(26, -52); c.quadraticCurveTo(46, -50, 44, -34); c.lineTo(26, -22); c.lineTo(-10, -22); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-8, -32); c.lineTo(30, -40); c.lineTo(30, -36); c.lineTo(-8, -28); c.fill();
    c.fillStyle = OURO; c.fillRect(-4, -38, 18, 3);
    c.font = 'bold 13px sans-serif'; c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.fillText('1', 6, -25);
    // vidro e farol
    c.fillStyle = 'rgba(76,242,255,.6)'; c.beginPath(); c.moveTo(22, -52); c.lineTo(34, -64); c.lineTo(38, -50); c.fill();
    c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(42, -40, 4, 0, TAU); c.fill();
    // banco e cauda
    c.fillStyle = '#212529'; G.gfx.rr(c, -38, -46, 28, 7, 3); c.fill();
    c.fillStyle = VERM; c.beginPath(); c.moveTo(-42, -46); c.lineTo(-14, -46); c.lineTo(-20, -38); c.lineTo(-44, -40); c.fill();
    // o leopardo deitado para a frente, agarrado ao guiador
    c.save(); c.translate(-14, -54);
    c.fillStyle = OURO; c.save(); c.rotate(-0.25); G.gfx.rr(c, -14, -9, 36, 18, 8); c.fill();
    c.fillStyle = MANCHA; G.gfx.rr(c, -6, -5, 6, 5, 2); c.fill(); G.gfx.rr(c, 8, -3, 6, 5, 2); c.fill(); c.restore();
    c.strokeStyle = OURO2; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(20, -6); c.lineTo(38, 6); c.stroke();   // braço ao guiador
    c.beginPath(); c.moveTo(-8, 4); c.lineTo(4, 22); c.stroke();    // perna dobrada
    junta(c, 20, -6, 4);
    cabecaLeo(c, 30, -16, 0.55, 0.05, t);
    c.restore();
    roda2(c, -40, -16, 16, rot, OURO);
    roda2(c, 40, -16, 16, rot, OURO);
    c.restore();
  }
  function jetski(c, st) {
    const t = st.t;
    c.save(); c.rotate(Math.sin(t * 3) * 0.04 + (st.noChao ? 0 : -0.15));
    if (st.turbo > 0) chamas(c, -64, -10, 40, t);
    c.fillStyle = VERM;
    c.beginPath(); c.moveTo(-62, -18); c.lineTo(52, -22); c.quadraticCurveTo(76, -18, 70, -8); c.lineTo(50, 6); c.lineTo(-56, 6); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-58, -6, 110, 5);
    c.fillStyle = OURO; c.fillRect(-50, -16, 96, 4);
    c.fillStyle = '#212529'; G.gfx.rr(c, -36, -30, 40, 10, 5); c.fill();
    c.strokeStyle = METAL2; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(22, -22); c.lineTo(26, -44); c.lineTo(34, -46); c.stroke();
    riderLeo(c, -8, -44, t);
    c.restore();
  }

  // a espada (com fogo, fica cor de laranja e com chamas)
  function espada(c, x, y, ang, comp, fogo, t) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = OURO2; G.gfx.rr(c, -4, -3, 14, 6, 2); c.fill();
    c.fillStyle = OURO; c.fillRect(8, -8, 5, 16);
    if (fogo) {
      c.fillStyle = 'rgba(255,123,0,.35)'; G.gfx.rr(c, 10, -10, comp + 14, 20, 10); c.fill();
      c.fillStyle = '#ff7b00'; c.beginPath(); c.moveTo(13, -5); c.lineTo(13 + comp, -2); c.lineTo(17 + comp, 0); c.lineTo(13 + comp, 2); c.lineTo(13, 5); c.fill();
      c.fillStyle = '#ffd60a'; c.fillRect(14, -1.5, comp - 4, 3);
      for (let i = 0; i < 4; i++) {
        const fx = 18 + i * comp / 4, h = 8 + 5 * Math.sin(t * 30 + i * 1.7);
        c.fillStyle = i % 2 ? '#ffd60a' : '#e85d04';
        c.beginPath(); c.moveTo(fx - 5, -3); c.quadraticCurveTo(fx, -3 - h * 1.6, fx + 5, -3); c.fill();
      }
    } else {
      c.fillStyle = '#e9ecef'; c.beginPath(); c.moveTo(13, -4); c.lineTo(13 + comp, -2); c.lineTo(17 + comp, 0); c.lineTo(13 + comp, 2); c.lineTo(13, 4); c.fill();
      c.fillStyle = CIANO; c.fillRect(14, -1, comp - 4, 2);
    }
    c.restore();
  }

  function ninjaRobo(c, st) {
    const t = st.t, an = st.anda && st.noChao, p = st.passo;
    const atk = st.atk;
    // pernas
    for (const lado of [-1, 1]) {
      let a = an ? Math.sin(p + (lado > 0 ? 0 : Math.PI)) * 0.55 : 0;
      if (!st.noChao) a = lado > 0 ? -0.5 : 0.4;
      const pe = perna(c, lado * 6, -50, a, 25, Math.max(0, -a) * 0.8 + 0.05, 24, 11, lado > 0 ? OURO : OURO2);
      c.fillStyle = METAL2; G.gfx.rr(c, pe.x - 7, pe.y - 4, 18, 7, 3); c.fill();
    }
    // ângulos dos braços (golpe: de cima para baixo à frente)
    let aT = -0.5, aF = 0.3;
    if (atk && atk.tipo === 'espada') {
      const q = atk.t / atk.dur;
      if (atk.golpe === 0) aF = -2.3 + q * 3.0;
      else if (atk.golpe === 1) aT = -2.2 + q * 3.0;
      else { aF = -2.6 + q * 3.3; aT = -2.4 + q * 3.1; }
    } else if (atk && atk.tipo === 'tiro') { aF = 1.45; }
    else if (an) { aT = -0.5 + Math.sin(p) * 0.2; aF = 0.3 - Math.sin(p) * 0.2; }
    const sc = 46 * (st.fogo ? 1.2 : 1);
    // braço de trás com espada
    braco(c, -4, -92, aT, OURO2, function (hx, hy, ang) { espada(c, hx, hy, ang, sc, st.fogo, t); });
    // tronco
    c.fillStyle = VERM; G.gfx.rr(c, -18, -98, 36, 50, 9); c.fill();
    c.fillStyle = OURO; G.gfx.rr(c, -12, -92, 24, 26, 6); c.fill();
    c.fillStyle = MANCHA; G.gfx.rr(c, -8, -88, 6, 5, 2); c.fill(); G.gfx.rr(c, 3, -80, 6, 5, 2); c.fill(); G.gfx.rr(c, -6, -74, 5, 4, 2); c.fill();
    c.fillStyle = '#212529'; c.fillRect(-18, -56, 36, 7);
    c.fillStyle = CIANO; c.beginPath(); c.arc(0, -52, 3, 0, TAU); c.fill();
    // cabeça: capacete de leopardo com viseira
    c.save(); c.translate(-14, -112);
    c.fillStyle = OURO2; c.beginPath(); c.moveTo(2, -10); c.lineTo(5, -22); c.lineTo(11, -10); c.fill(); c.beginPath(); c.moveTo(16, -10); c.lineTo(21, -22); c.lineTo(25, -9); c.fill();
    c.fillStyle = OURO; G.gfx.rr(c, 0, -12, 30, 28, 9); c.fill();
    c.fillStyle = OURO3; G.gfx.rr(c, 20, 2, 16, 11, 4); c.fill();
    c.fillStyle = '#141419'; G.gfx.rr(c, 6, -4, 26, 9, 4); c.fill();
    olhoCiano(c, 16, 0.5, 2.6); olhoCiano(c, 26, 0.5, 2.6);
    c.fillStyle = VERM; c.fillRect(0, -6, 6, 6);   // a faixa ninja
    c.fillRect(-8, -6 + Math.sin(t * 8) * 2, 10, 4);
    c.restore();
    // braço da frente com espada (ou a disparar)
    braco(c, 4, -92, aF, OURO, function (hx, hy, ang) {
      if (atk && atk.tipo === 'tiro') { c.fillStyle = st.fogo ? '#ff7b00' : CIANO; c.beginPath(); c.arc(hx + 8, hy, 7 + Math.random() * 3, 0, TAU); c.fill(); }
      espada(c, hx, hy, ang, sc, st.fogo, t);
    });
    // o rasto do golpe
    if (atk && atk.tipo === 'espada') {
      const q = atk.t / atk.dur;
      c.strokeStyle = st.fogo ? 'rgba(255,123,0,' + (0.8 * (1 - q)).toFixed(2) + ')' : 'rgba(255,255,255,' + (0.8 * (1 - q)).toFixed(2) + ')';
      c.lineWidth = st.fogo ? 14 : 8;
      c.beginPath(); c.arc(4, -88, 40 + atk.alc * 0.55, -1.8 + q * 0.4, 0.9 * q + 0.2); c.stroke();
    }
  }
  function braco(c, x, y, ang, cor, mao) {
    // ang: 0 = para baixo, positivo = para a frente
    const l1 = 20, l2 = 18;
    const ex = x + Math.sin(ang * 0.6) * l1, ey = y + Math.cos(ang * 0.6) * l1;
    const hx = ex + Math.sin(ang) * l2, hy = ey + Math.cos(ang) * l2;
    c.strokeStyle = cor; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    junta(c, x, y, 5); junta(c, ex, ey, 4);
    if (mao) mao(hx, hy, Math.PI / 2 - ang);
  }

  // o Robô Gigante (desenhado à escala 1; o tamanho do Hulk vem do scale de fora)
  function gigante(c, st) {
    const t = st.t, an = st.anda && st.noChao, p = st.passo;
    const atk = st.atk && st.atk.tipo === 'leque' ? st.atk : null;
    const q = atk ? atk.t / atk.dur : 0;
    const varre = atk ? -1.4 + q * 2.6 : 0;
    const base = [-1.5, -1.0, -0.5, 0.0, 0.5, 1.0];
    function leque(atras) {
      for (let i = 0; i < 6; i++) {
        if ((i % 2 === 0) !== atras) continue;
        const a = base[i] * (atk ? 0.6 : 0.8) + varre + (an ? Math.sin(p + i) * 0.05 : Math.sin(t * 2 + i) * 0.04);
        const ox = atras ? -6 : 8, oy = -96 + (i % 3) * 6;
        const ex = ox + Math.cos(a) * 26, ey = oy + Math.sin(a) * 26;
        c.strokeStyle = atras ? METAL2 : METAL; c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(ex, ey); c.stroke();
        junta(c, ex, ey, 4);
        espada(c, ex, ey, a, 46, false, t);
      }
    }
    // pernas grossas
    for (const lado of [-1, 1]) {
      const a = an ? Math.sin(p + (lado > 0 ? 0 : Math.PI)) * 0.35 : 0;
      const pe = perna(c, lado * 12, -56, a, 28, Math.max(0, -a) * 0.6, 26, 18, lado > 0 ? OURO : OURO2);
      c.fillStyle = METAL2; G.gfx.rr(c, pe.x - 12, pe.y - 6, 30, 10, 4); c.fill();
    }
    leque(true);
    // tronco enorme com a cara de leopardo no peito
    c.fillStyle = OURO2; G.gfx.rr(c, -34, -112, 68, 62, 14); c.fill();
    c.fillStyle = OURO; G.gfx.rr(c, -30, -108, 60, 54, 12); c.fill();
    c.fillStyle = MANCHA;
    for (const m of [[-24, -100], [14, -102], [-22, -66], [18, -68], [-4, -60]]) { G.gfx.rr(c, m[0], m[1], 8, 6, 2); c.fill(); }
    c.fillStyle = '#212529'; c.beginPath(); c.arc(0, -84, 14, 0, TAU); c.fill();
    olhoCiano(c, -5, -86, 3); olhoCiano(c, 5, -86, 3);
    c.fillStyle = OURO2; c.beginPath(); c.moveTo(-12, -94); c.lineTo(-9, -104); c.lineTo(-4, -96); c.fill(); c.beginPath(); c.moveTo(12, -94); c.lineTo(9, -104); c.lineTo(4, -96); c.fill();
    c.fillStyle = METAL2; G.gfx.rr(c, -40, -116, 24, 18, 6); c.fill(); G.gfx.rr(c, 16, -116, 24, 18, 6); c.fill();
    // cabeça
    c.save(); c.translate(-10, -132);
    c.fillStyle = OURO2; c.beginPath(); c.moveTo(0, -8); c.lineTo(4, -20); c.lineTo(10, -8); c.fill(); c.beginPath(); c.moveTo(14, -8); c.lineTo(19, -20); c.lineTo(24, -8); c.fill();
    c.fillStyle = OURO; G.gfx.rr(c, -2, -10, 30, 26, 8); c.fill();
    c.fillStyle = OURO3; G.gfx.rr(c, 18, 2, 16, 10, 4); c.fill();
    c.fillStyle = '#141419'; G.gfx.rr(c, 4, -3, 24, 8, 4); c.fill();
    olhoCiano(c, 14, 1, 2.4); olhoCiano(c, 23, 1, 2.4);
    c.restore();
    leque(false);
    if (atk) {
      c.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - q)).toFixed(2) + ')'; c.lineWidth = 10;
      c.beginPath(); c.arc(0, -90, 90 + q * 40, -1.4 + q * 1.2, 0.9 + q * 0.6); c.stroke();
      c.strokeStyle = 'rgba(76,242,255,' + (0.5 * (1 - q)).toFixed(2) + ')'; c.lineWidth = 5;
      c.beginPath(); c.arc(0, -90, 110 + q * 60, -1.2 + q * 1.2, 0.9 + q * 0.6); c.stroke();
    }
  }

  // a base de recarga (quando fica sem pilhas)
  function base(c, x, y, t) {
    const p = 1 - vn.descansa / DIF.DESCANSO;
    c.save(); c.translate(x, y);
    c.fillStyle = METAL2; G.gfx.rr(c, -50, -12, 100, 14, 6); c.fill();
    c.fillStyle = 'rgba(76,242,255,.25)'; G.gfx.rr(c, -40, -120, 80, 110, 30); c.fill();
    c.strokeStyle = CIANO; c.lineWidth = 3; G.gfx.rr(c, -40, -120, 80, 110, 30); c.stroke();
    c.save(); c.translate(0, -18); c.scale(0.7, 0.7); leopardo(c, { t: t, passo: 0, anda: false, noChao: true, atk: null }); c.restore();
    c.fillStyle = 'rgba(255,255,255,.7)'; G.gfx.rr(c, -36, -142, 72, 12, 5); c.fill();
    c.fillStyle = '#52b788'; G.gfx.rr(c, -34, -140, 68 * p, 8, 4); c.fill();
    c.restore();
    G.gfx.label(c, '🔋', x, y - 165 + Math.sin(t * 5) * 4, 30, '#000', 'center', 'none');
  }

  /* ---------- os robôs maus (e bons) ---------- */
  function visor(e, t) {
    if (e.estado === 'amigo' || e.estado === 'oficina' || e.amigoSeg) return CIANO;
    if (e.estado === 'tonto') return Math.floor(t * 8) % 2 ? CIANO : VISOR_MAU;
    return VISOR_MAU;
  }
  function desenhaEnt(c, e, t) {
    const k = eK(e), b = caixaE(e);
    if (e.estado === 'prepara' && e.chefe && (e.atk === 'salto' || e.atk === 'investida')) {
      c.fillStyle = 'rgba(230,57,70,' + (0.2 + 0.15 * Math.sin(t * 12)).toFixed(2) + ')';
      c.beginPath(); c.ellipse(e.x + e.dir * 120, chaoEm(e.x) - 2, 120, 12, 0, 0, TAU); c.fill();
    }
    if (!TIPOS[e.base].mar) { c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(e.x, chaoEm(e.x) + 2, b.hw, 7, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(e.x, e.y);
    if (e.pisca > 0 && Math.floor(t * 30) % 2 === 0) c.globalAlpha = 0.55;
    let rot = e.abana > 0 ? Math.sin(t * 40) * 0.1 * (e.abana / 0.35) : 0;
    if (e.gira > 0) rot += Math.sin(t * 20) * 0.25;
    if (e.estado === 'prepara') rot += Math.sin(t * 50) * 0.04;
    c.rotate(rot);
    c.scale(e.dir * k, k);
    corpoRobo(c, e, t);
    c.restore();
    c.globalAlpha = 1;
    if (e.estado === 'tonto' || e.gira > 0) {
      for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; G.gfx.star(c, e.x + Math.cos(a) * 26 * k, b.y - b.hh - 10 + Math.sin(a) * 6, 7, '#ffd166', a); }
    }
    if (e.estado === 'prepara') G.gfx.label(c, '!', e.x, b.y - b.hh - 22, 30, '#e63946', 'center');
  }
  function corpoRobo(c, e, t) {
    const st = { t: e.t, passo: e.passo, anda: Math.abs(e.vx) > 20, atk: e.estado === 'ataca' || e.estado === 'prepara' ? e.atk : null, prep: e.estado === 'prepara', visor: visor(e, t), bom: e.estado === 'amigo' || e.estado === 'oficina' || !!e.amigoSeg, chefe: e.chefe ? e.tipo : null };
    if (e.base === 'robo') roboMau(c, st);
    else if (e.base === 'cao') caoRobo(c, st);
    else if (e.base === 'drone') droneMau(c, st);
    else if (e.base === 'tanque') { if (st.chefe === 'camiao') camiao(c, st); else tanque(c, st); }
    else if (e.base === 'tubarao') tubarao(c, st);
    else barco(c, st);
  }
  function boca(c, x, y, w, bom) {
    c.strokeStyle = '#1d1b2e'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath();
    if (bom) { c.arc(x, y - 3, w / 2, 0.2, Math.PI - 0.2); }
    else { c.moveTo(x - w / 2, y); for (let i = 1; i <= 4; i++) c.lineTo(x - w / 2 + i * w / 4, y + (i % 2 ? -3 : 0)); }
    c.stroke();
  }
  function roboMau(c, st) {
    const t = st.t, p = st.passo, an = st.anda;
    // pernas
    for (const lado of [-1, 1]) {
      const a = an ? Math.sin(p + (lado > 0 ? 0 : Math.PI)) * 0.45 : 0;
      const pe = perna(c, lado * 8, -44, a, 20, 0.1, 20, 10, lado > 0 ? CINZA : CINZA2);
      c.fillStyle = ROXO2; G.gfx.rr(c, pe.x - 8, pe.y - 4, 18, 7, 3); c.fill();
    }
    // braço de trás
    const soco = st.atk === 'soco' ? (st.prep ? -0.6 : 1.5) : (st.atk === 'tiro' ? 1.3 : 0.2);
    braco(c, -14, -84, an ? 0.2 + Math.sin(p) * 0.3 : 0.2, CINZA2, null);
    // tronco
    c.fillStyle = ROXO; G.gfx.rr(c, -22, -92, 44, 50, 9); c.fill();
    c.fillStyle = CINZA; G.gfx.rr(c, -16, -86, 32, 22, 5); c.fill();
    c.fillStyle = st.visor; c.beginPath(); c.arc(0, -75, 5, 0, TAU); c.fill();
    c.fillStyle = ROXO2; c.fillRect(-22, -52, 44, 6);
    // acessórios dos chefes
    if (st.chefe === 'grua') {
      c.strokeStyle = '#f4a261'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(-14, -90); c.lineTo(-30, -150); c.lineTo(30, -150); c.stroke();
      c.strokeStyle = '#495057'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, -150); c.lineTo(30, -118 + Math.sin(t * 3) * 6); c.stroke();
      c.fillStyle = '#495057'; c.beginPath(); c.arc(30, -114 + Math.sin(t * 3) * 6, 6, 0, Math.PI); c.fill();
    }
    if (st.chefe === 'mega') {
      c.fillStyle = '#212529';
      c.beginPath(); c.moveTo(-30, -90); c.lineTo(-40, -104); c.lineTo(-18, -92); c.fill();
      c.beginPath(); c.moveTo(30, -90); c.lineTo(40, -104); c.lineTo(18, -92); c.fill();
      c.fillStyle = st.visor; c.beginPath(); c.moveTo(0, -84); c.lineTo(8, -74); c.lineTo(0, -64); c.lineTo(-8, -74); c.fill();
    }
    // cabeça com viseira
    c.fillStyle = CINZA; G.gfx.rr(c, -18, -120, 36, 30, 8); c.fill();
    c.fillStyle = '#212529'; G.gfx.rr(c, -12, -112, 32, 10, 5); c.fill();
    c.fillStyle = st.visor; G.gfx.rr(c, -10, -110, 28, 6, 3); c.fill();
    if (st.bom) { c.fillStyle = 'rgba(76,242,255,.3)'; G.gfx.rr(c, -14, -114, 36, 14, 7); c.fill(); }
    boca(c, 4, -96, 14, st.bom);
    if (st.chefe === 'mega') {
      c.fillStyle = '#9d0208';
      c.beginPath(); c.moveTo(-16, -120); c.lineTo(-24, -142); c.lineTo(-6, -120); c.fill();
      c.beginPath(); c.moveTo(16, -120); c.lineTo(24, -142); c.lineTo(6, -120); c.fill();
    } else {
      c.strokeStyle = CINZA2; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -120); c.lineTo(0, -132); c.stroke();
      c.fillStyle = st.visor; c.beginPath(); c.arc(0, -134, 4, 0, TAU); c.fill();
    }
    // braço da frente (soco, tiro, ou o íman)
    braco(c, 14, -84, an && !st.atk ? 0.2 - Math.sin(p) * 0.3 : soco, CINZA, function (hx, hy) {
      if (st.chefe === 'iman') {
        c.strokeStyle = '#e63946'; c.lineWidth = 9; c.lineCap = 'butt';
        c.beginPath(); c.arc(hx + 10, hy, 12, -Math.PI / 2, Math.PI / 2); c.stroke();
        c.fillStyle = '#e9ecef'; c.fillRect(hx + 6, hy - 16, 8, 8); c.fillRect(hx + 6, hy + 8, 8, 8);
      } else { c.fillStyle = CINZA2; c.beginPath(); c.arc(hx, hy, 7, 0, TAU); c.fill(); }
    });
  }
  function caoRobo(c, st) {
    const p = st.passo, an = st.anda, t = st.t;
    const salta = st.atk === 'salta' && !st.prep;
    for (const pp of [[-26, 0, CINZA2], [20, Math.PI, CINZA2], [-18, Math.PI, CINZA], [26, 0, CINZA]]) {
      let a = an ? Math.sin(p + pp[1]) * 0.6 : 0;
      if (salta) a = pp[0] > 0 ? -0.9 : 0.9;
      perna(c, pp[0], -30, a, 14, 0.1, 14, 7, pp[2]);
    }
    // cauda-antena
    c.strokeStyle = CINZA2; c.lineWidth = 4; c.beginPath(); c.moveTo(-36, -38); c.lineTo(-50, -54 + Math.sin(t * 10) * 4); c.stroke();
    c.fillStyle = st.visor; c.beginPath(); c.arc(-50, -55 + Math.sin(t * 10) * 4, 4, 0, TAU); c.fill();
    c.fillStyle = ROXO; G.gfx.rr(c, -38, -46, 72, 24, 10); c.fill();
    c.fillStyle = CINZA; G.gfx.rr(c, -28, -44, 20, 8, 3); c.fill(); G.gfx.rr(c, 0, -44, 20, 8, 3); c.fill();
    if (st.chefe === 'rino') { c.fillStyle = CINZA2; G.gfx.rr(c, -40, -54, 76, 14, 7); c.fill(); }
    // cabeça
    c.fillStyle = CINZA; G.gfx.rr(c, 26, -60, 30, 24, 7); c.fill();
    c.fillStyle = CINZA2; c.beginPath(); c.moveTo(28, -60); c.lineTo(30, -72); c.lineTo(38, -60); c.fill();
    c.fillStyle = '#212529'; G.gfx.rr(c, 34, -54, 22, 8, 4); c.fill();
    c.fillStyle = st.visor; G.gfx.rr(c, 36, -52, 18, 4, 2); c.fill();
    boca(c, 46, -42, 10, st.bom);
    if (st.chefe === 'rino') {
      c.fillStyle = '#e9ecef'; c.beginPath(); c.moveTo(52, -48); c.lineTo(72, -66); c.lineTo(58, -40); c.fill();
      c.beginPath(); c.moveTo(44, -58); c.lineTo(52, -70); c.lineTo(50, -56); c.fill();
    }
  }
  function droneMau(c, st) {
    const t = st.t;
    c.strokeStyle = CINZA2; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-30, -8); c.lineTo(30, -8); c.stroke();
    for (const x of [-30, 30]) {
      c.fillStyle = 'rgba(200,200,220,.6)'; c.beginPath(); c.ellipse(x, -12, 20 * Math.abs(Math.cos(t * 30 + x)), 3, 0, 0, TAU); c.fill();
      c.fillStyle = CINZA2; c.fillRect(x - 2, -14, 4, 8);
    }
    c.fillStyle = ROXO; c.beginPath(); c.ellipse(0, 0, 24, 14, 0, 0, TAU); c.fill();
    c.fillStyle = CINZA; c.beginPath(); c.ellipse(0, -4, 16, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#212529'; c.beginPath(); c.arc(10, 4, 7, 0, TAU); c.fill();
    c.fillStyle = st.visor; c.beginPath(); c.arc(11, 4, 4, 0, TAU); c.fill();
    if (st.bom) { c.strokeStyle = '#1d1b2e'; c.lineWidth = 2; c.beginPath(); c.arc(0, 6, 5, 0.3, Math.PI - 0.3); c.stroke(); }
  }
  function tanque(c, st) {
    const t = st.t, p = st.passo;
    c.fillStyle = '#212529'; G.gfx.rr(c, -64, -26, 128, 26, 13); c.fill();
    c.fillStyle = CINZA2; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-48 + i * 24, -13, 8, 0, TAU); c.fill(); }
    c.fillStyle = '#495057'; for (let i = 0; i < 10; i++) c.fillRect(-60 + ((i * 13 + p * 6) % 120), -27, 5, 4);
    c.fillStyle = ROXO; G.gfx.rr(c, -56, -50, 112, 26, 8); c.fill();
    c.fillStyle = ROXO2; G.gfx.rr(c, -30, -72, 60, 26, 10); c.fill();
    const rec = st.atk === 'canhao' && !st.prep ? -8 : 0;
    c.fillStyle = CINZA2; G.gfx.rr(c, 24 + rec, -66, 50, 10, 4); c.fill();
    c.fillStyle = '#212529'; G.gfx.rr(c, -18, -66, 36, 9, 4); c.fill();
    c.fillStyle = st.visor; G.gfx.rr(c, -15, -64, 30, 5, 2); c.fill();
    boca(c, 0, -52, 16, st.bom);
  }
  function camiao(c, st) {
    const t = st.t;
    c.fillStyle = ROXO2; G.gfx.rr(c, -70, -66, 90, 50, 6); c.fill();
    c.fillStyle = ROXO; G.gfx.rr(c, 20, -62, 50, 46, 8); c.fill();
    c.fillStyle = '#212529'; G.gfx.rr(c, 40, -56, 26, 16, 4); c.fill();
    c.fillStyle = st.visor; G.gfx.rr(c, 43, -52, 20, 6, 3); c.fill();
    c.fillStyle = CINZA; for (let y = -34; y < -20; y += 5) c.fillRect(62, y, 10, 3);
    boca(c, 52, -30, 12, st.bom);
    c.fillStyle = CINZA2; c.fillRect(24, -76, 8, 14);
    c.fillStyle = 'rgba(80,80,80,.5)'; c.beginPath(); c.arc(28, -82 - (t * 30) % 14, 6, 0, TAU); c.fill();
    for (const x of [-50, -20, 46]) roda2(c, x, -14, 14, t * 6, CINZA);
  }
  function tubarao(c, st) {
    const t = st.t;
    c.fillStyle = CINZA2;
    c.beginPath(); c.moveTo(-50, -14); c.lineTo(-74, -38 + Math.sin(t * 8) * 4); c.lineTo(-66, -12); c.lineTo(-74, 10 + Math.sin(t * 8) * 4); c.closePath(); c.fill();
    c.fillStyle = CINZA; c.beginPath(); c.ellipse(0, -14, 56, 22, 0, 0, TAU); c.fill();
    c.fillStyle = '#e9ecef'; c.beginPath(); c.ellipse(6, -6, 44, 12, 0, 0, Math.PI); c.fill();
    c.fillStyle = CINZA2; c.beginPath(); c.moveTo(-14, -34); c.lineTo(-2, -60); c.lineTo(14, -34); c.fill();
    c.fillStyle = ROXO; for (const x of [-30, -16]) c.fillRect(x, -26, 4, 16);
    c.fillStyle = '#212529'; G.gfx.rr(c, 26, -26, 18, 9, 4); c.fill();
    c.fillStyle = st.visor; G.gfx.rr(c, 28, -24, 14, 5, 2); c.fill();
    if (st.bom) boca(c, 40, -8, 14, true);
    else { c.fillStyle = '#ffffff'; for (let x = 30; x < 52; x += 6) c.fillRect(x, -10, 4, 4); }
  }
  function barco(c, st) {
    const t = st.t;
    c.save(); c.rotate(Math.sin(t * 2) * 0.05);
    c.fillStyle = ROXO; c.beginPath(); c.moveTo(-60, -28); c.lineTo(62, -28); c.lineTo(46, 4); c.lineTo(-50, 4); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-56, -22, 112, 4);
    c.fillStyle = CINZA; G.gfx.rr(c, -26, -62, 40, 34, 6); c.fill();
    c.fillStyle = '#212529'; G.gfx.rr(c, -20, -54, 30, 10, 4); c.fill();
    c.fillStyle = st.visor; G.gfx.rr(c, -18, -52, 26, 6, 3); c.fill();
    boca(c, -4, -38, 12, st.bom);
    c.fillStyle = CINZA2; G.gfx.rr(c, 20, -44, 36, 9, 4); c.fill();
    c.restore();
  }

  function desenhaAmigo(c, a, t) {
    const e = { base: a.base, x: a.x, y: a.y, dir: a.dir, k: 0.85, t: a.t, passo: a.passo, vx: a.vx, estado: 'amigo', amigoSeg: true, chefe: false, tipo: a.base };
    c.save(); c.translate(a.x, a.y); c.scale(a.dir * 0.85, 0.85);
    corpoRobo(c, e, t);
    c.restore();
  }

  function tiro(c, p, t) {
    c.save(); c.translate(p.x, p.y);
    if (p.tipo === 'energia' || p.tipo === 'amigo') {
      c.fillStyle = 'rgba(76,242,255,.35)'; c.beginPath(); c.arc(0, 0, p.r * 2, 0, TAU); c.fill();
      c.fillStyle = CIANO; c.beginPath(); c.arc(0, 0, p.r, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, p.r * 0.45, 0, TAU); c.fill();
    } else if (p.tipo === 'fogo') {
      c.fillStyle = 'rgba(255,123,0,.4)'; c.beginPath(); c.arc(0, 0, p.r * 2, 0, TAU); c.fill();
      c.fillStyle = '#ff7b00'; c.beginPath(); c.arc(0, 0, p.r, 0, TAU); c.fill();
      c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(0, 0, p.r * 0.5, 0, TAU); c.fill();
    } else if (p.tipo === 'jato' || p.tipo === 'agua') {
      c.fillStyle = 'rgba(202,240,248,.6)'; c.beginPath(); c.arc(0, 0, p.r * 1.6, 0, TAU); c.fill();
      c.fillStyle = '#48cae4'; c.beginPath(); c.arc(0, 0, p.r, 0, TAU); c.fill();
    } else if (p.tipo === 'raio') {
      c.strokeStyle = '#ff4d6d'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-10, -6); c.lineTo(0, 4); c.lineTo(2, -4); c.lineTo(12, 6); c.stroke();
    } else if (p.tipo === 'canhao') {
      c.fillStyle = ROXO2; c.beginPath(); c.arc(0, 0, p.r, 0, TAU); c.fill();
      c.fillStyle = '#ff4d6d'; c.beginPath(); c.arc(-3, -3, p.r * 0.35, 0, TAU); c.fill();
    } else {
      c.fillStyle = 'rgba(255,59,59,.35)'; c.beginPath(); c.arc(0, 0, p.r * 1.8, 0, TAU); c.fill();
      c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(0, 0, p.r, 0, TAU); c.fill();
      c.fillStyle = '#ffd6d6'; c.beginPath(); c.arc(0, 0, p.r * 0.4, 0, TAU); c.fill();
    }
    c.restore();
  }
  function desenhaParts(c) {
    for (const p of parts) {
      const f = 1 - p.age / p.life;
      c.globalAlpha = Math.max(0, Math.min(1, f * 1.5));
      c.fillStyle = p.cor;
      if (p.tipo === 'peca') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.restore(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.r * (p.tipo === 'fogo' ? f + 0.3 : 1), 0, TAU); c.fill(); }
    }
    c.globalAlpha = 1;
  }

  // o Robô Dragão (o chefe do fim do Ninja Vermelho, agora nosso amigo): vermelho e dourado, de peças
  function roboDragao(c, x, y, t, fogo, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    const cor = '#c1121f', esc = '#8d0a14', ouro = '#ffd166';
    const bate = Math.sin(t * 9);
    c.fillStyle = esc;
    c.beginPath(); c.moveTo(-30, -24); c.lineTo(-90, -70 - bate * 40); c.lineTo(-50, -30 - bate * 20); c.lineTo(-10, -20); c.closePath(); c.fill();
    c.fillStyle = cor;
    c.beginPath(); c.moveTo(-20, -26); c.lineTo(-60, -96 - bate * 46); c.lineTo(-28, -40 - bate * 20); c.lineTo(10, -24); c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) {
      const xx = -60 - i * 22, yy = Math.sin(t * 4 + i) * 8 + i * 4;
      c.fillStyle = i % 2 ? cor : esc; G.gfx.rr(c, xx - 11, yy - 9 + 10, 22 - i * 2, 18 - i * 2, 3); c.fill();
    }
    c.fillStyle = cor; G.gfx.rr(c, -64, -30, 120, 64, 12); c.fill();
    c.fillStyle = esc; for (let xx = -54; xx < 50; xx += 22) c.fillRect(xx, -30, 4, 64);
    c.fillStyle = esc; for (let xx = -60; xx < 48; xx += 18) { G.gfx.rr(c, xx, -35, 12, 6, 2); c.fill(); }
    c.fillStyle = ouro; G.gfx.rr(c, -44, 6, 84, 14, 4); c.fill();
    c.fillStyle = esc; G.gfx.rr(c, -44, 30, 16, 20, 4); c.fill(); G.gfx.rr(c, 20, 30, 16, 20, 4); c.fill();
    c.fillStyle = cor; G.gfx.rr(c, 40, -46, 30, 34, 6); c.fill();
    c.save(); c.translate(70, -46);
    const abre = fogo ? 0.4 + 0.08 * Math.sin(t * 30) : 0.08;
    c.fillStyle = cor; G.gfx.rr(c, -6, -26, 60, 26, 7); c.fill();
    c.save(); c.rotate(abre);
    c.fillStyle = esc; G.gfx.rr(c, -4, -4, 54, 14, 5); c.fill();
    c.restore();
    if (fogo) {
      for (let i = 0; i < 3; i++) {
        const l = 70 + 20 * Math.sin(t * 25 + i);
        c.fillStyle = ['rgba(255,214,10,.85)', 'rgba(255,123,0,.75)', 'rgba(232,93,4,.6)'][i];
        c.beginPath(); c.moveTo(50, 2); c.lineTo(50 + l * 0.7, 2 + l * (1 + i * 0.2)); c.lineTo(50 + l * (1.2 - i * 0.15), 2 + l * 0.4); c.closePath(); c.fill();
      }
    }
    // olhos amigos (contentes)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(20, -16, 7, 0, TAU); c.fill();
    c.strokeStyle = '#22223b'; c.lineWidth = 2.5; c.beginPath(); c.arc(20, -14, 4, Math.PI + 0.3, -0.3); c.stroke();
    c.fillStyle = ouro; c.beginPath(); c.moveTo(4, -26); c.lineTo(-6, -42); c.lineTo(12, -28); c.fill();
    c.restore();
    c.restore();
  }

  /* ---------- balões, barras, HUD ---------- */
  function balao(c, x, y, txt) {
    c.save();
    c.font = 'bold 16px "Comic Sans MS", sans-serif';
    const w = Math.max(60, c.measureText(txt).width + 22);
    G.gfx.rr(c, x - w / 2, y - 34, w, 28, 12);
    c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(x - 6, y - 7); c.lineTo(x, y + 4); c.lineTo(x + 6, y - 7); c.closePath(); c.fill();
    c.fillStyle = '#141419'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, x, y - 20);
    c.restore();
  }
  function barra(c, x, y, w, f, cor) {
    c.fillStyle = 'rgba(255,255,255,.55)'; G.gfx.rr(c, x - w / 2 - 2, y - 2, w + 4, 11, 4); c.fill();
    c.fillStyle = cor; G.gfx.rr(c, x - w / 2, y, Math.max(4, w * clamp(f, 0, 1)), 7, 3); c.fill();
  }
  function emoji(c, txt, x, y, s, alpha) {
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    c.font = s + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
    c.fillText(txt, x, y);
    c.globalAlpha = 1;
  }
  function hud(c, t) {
    if (fase === 'festa') return;
    const k = Math.min(1, G.H / 520);
    c.save(); c.scale(k, k);
    // os corações (as pilhas do leopardo)
    c.fillStyle = 'rgba(255,255,255,.6)'; G.gfx.rr(c, 10, 10, DIF.CORACOES * 32 + 14, 38, 16); c.fill();
    for (let i = 0; i < DIF.CORACOES; i++) {
      const x = 32 + i * 32, y = 30, v = clamp(vn.cor - i, 0, 1);
      G.gfx.heart(c, x, y, 28, 'rgba(120,120,130,.45)');
      if (v > 0) { c.save(); c.beginPath(); c.rect(x - 16, y - 16, 32 * v, 32); c.clip(); G.gfx.heart(c, x, y, 28, '#e63946'); c.restore(); }
    }
    G.gfx.star(c, 30, 72, 15, '#ffd166', 0);
    G.gfx.label(c, '' + ((G.state && G.state.stars) || 0), 52, 73, 24, '#b56b00', 'left');
    // a forma de agora e os amigos
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(36, 118, 24, 0, TAU); c.fill();
    c.strokeStyle = OURO; c.lineWidth = 4; c.stroke();
    emoji(c, F().ic, 36, 119, 26);
    if (vn.fogo && fid() === 'ninja') emoji(c, '🔥', 58, 98, 18);
    if (nAmigos > 0) {
      c.fillStyle = 'rgba(255,255,255,.6)'; G.gfx.rr(c, 68, 102, 96, 32, 14); c.fill();
      emoji(c, '🤖', 88, 118, 20);
      G.gfx.heart(c, 104, 112, 12, CIANO);
      G.gfx.label(c, '×' + nAmigos, 114, 119, 22, '#1d3557', 'left');
    }
    // o Robô Dragão a carregar
    c.save(); c.translate(36, 172);
    const pronto = vn.carga >= 1 && !drag;
    c.globalAlpha = fid() === 'ninja' ? 1 : 0.5;
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill();
    c.strokeStyle = pronto ? '#c1121f' : '#ffffff'; c.lineWidth = 5;
    c.beginPath(); c.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + TAU * vn.carga); c.stroke();
    emoji(c, '🐉', 0, 1, pronto ? 22 + Math.sin(t * 6) * 2 : 18, fid() === 'ninja' ? 1 : 0.5);
    c.restore();
    // as zonas
    for (let i = 0; i < ZONAS.length; i++) {
      const x = 32 + i * 40, y = 222, atual = i === zona;
      c.fillStyle = atual ? 'rgba(183,134,43,.9)' : 'rgba(255,255,255,.6)';
      c.beginPath(); c.arc(x, y, atual ? 19 : 15, 0, TAU); c.fill();
      emoji(c, ZONAS[i].icone, x, y + 1, atual ? 20 : 16, i <= zona ? 1 : 0.45);
      if (i < zona) G.gfx.star(c, x + 12, y - 12, 6, '#ffd166', 0);
    }
    // as lutas desta zona (a última é o chefe)
    const nO = Z().ondas.length;
    for (let i = 0; i <= nO; i++) {
      const feita = i < ondaI || (i === ondaI && !arena);
      c.fillStyle = feita ? OURO2 : (i === ondaI ? '#e63946' : 'rgba(255,255,255,.6)');
      c.beginPath(); c.arc(26 + i * 20, 256, i === nO ? 9 : 6.5, 0, TAU); c.fill();
    }
    c.restore();
    // a energia do chefe, em cima ao meio
    const ch = chefeRef;
    if (ch && ch.vivo && fase === 'joga' && arena && arena.chefe) {
      const w = Math.min(320, G.W * 0.46), x = G.W / 2;
      G.gfx.label(c, cap(ch.def.nome), x, 22, Math.min(20, G.W / 26), '#141419', 'center');
      barra(c, x, 36, w, ch.vida / ch.vidaMax, ch.vida > 0 ? '#e63946' : CIANO);
    }
  }

  /* ---------- a festa: todos amigos ---------- */
  function desenhaFesta(c, W, H, chao, t) {
    const g = c.createLinearGradient(0, 0, 0, chao);
    g.addColorStop(0, '#ff9e5e'); g.addColorStop(1, '#ffe0a3');
    c.fillStyle = g; c.fillRect(-2, -2, W + 4, H + 4);
    c.fillStyle = 'rgba(255,214,102,.9)'; c.beginPath(); c.arc(W * 0.5, chao * 0.55, 110, 0, TAU); c.fill();
    c.fillStyle = '#c97b3c';
    c.beginPath(); c.moveTo(-10, chao);
    for (let x = -10; x <= W + 10; x += 20) c.lineTo(x, chao - 60 - Math.sin(x * 0.006) * 30);
    c.lineTo(W + 10, chao); c.fill();
    acacia(c, W * 0.12, chao - 10, 0.9); acacia(c, W * 0.88, chao - 10, 1);
    c.fillStyle = '#c9a227'; c.fillRect(-2, chao, W + 4, H - chao + 4);
    // confetes
    for (let i = 0; i < 70; i++) {
      const x = (h01(i) * W + Math.sin(t + i) * 20) % W, y = ((h01(i + 50) * H + t * (60 + h01(i + 9) * 80)) % (chao + 40)) - 20;
      c.fillStyle = ['#e63946', '#ffd166', '#4cf2ff', '#52b788', '#9d4edd'][i % 5];
      c.save(); c.translate(x, y); c.rotate(t * 4 + i); c.fillRect(-4, -2, 8, 4); c.restore();
    }
    // o Robô Dragão a voar em roda
    roboDragao(c, W * 0.5 + Math.cos(t * 0.8) * W * 0.32, chao * 0.3 + Math.sin(t * 1.6) * 30, t, false, 0.9);
    // todos a dançar
    const n = 12, esp = W / (n + 1);
    function pula(i) { return -Math.abs(Math.sin(t * 5 + i * 0.7)) * 26; }
    // os chefes amigos atrás
    const chefesF = [['rino', 'cao', 1.4], ['mega', 'robo', 1.9], ['grua', 'robo', 1.4], ['camiao', 'tanque', 1.1]];
    chefesF.forEach(function (cf, i) {
      const x = W * (0.16 + i * 0.23), y = chao - 20 + pula(i + 20) * 0.5;
      c.save(); c.translate(x, y); c.scale((i % 2 ? -1 : 1) * cf[2] * 0.8, cf[2] * 0.8);
      corpoRobo(c, { base: cf[1], tipo: cf[0], estado: 'amigo', t: t, passo: t * 6, vx: 0, chefe: true }, t);
      c.restore();
    });
    const lista = [0, 'robo', 1, 'cao', 2, 'drone', 4, 'robo', 'tanque', 0, 'cao', 'robo'];
    lista.forEach(function (q, i) {
      const x = esp * (i + 1), y = chao + 30 + pula(i);
      c.save(); c.translate(x, y);
      const vira = Math.sin(t * 2 + i) > 0 ? 1 : -1;
      if (typeof q === 'number') { c.scale(vira, 1); desenhaForma(c, q, t, false); }
      else { if (q === 'drone') c.translate(0, -90); c.scale(vira * 0.9, 0.9); corpoRobo(c, { base: q, tipo: q, estado: 'amigo', t: t + i, passo: t * 8, vx: 50, chefe: false }, t); }
      c.restore();
    });
    // o Robô Gigante a meio, a abanar as espadas
    c.save(); c.translate(W * 0.5, chao + 30 + pula(3) * 0.6); c.scale(0.9, 0.9);
    desenhaForma(c, 3, t, false);
    c.restore();
    G.gfx.label(c, 'Agora somos todos amigos!', W / 2, chao * 0.14 + 30, Math.min(40, W / 16), '#b7862b', 'center');
    G.gfx.label(c, '🐆 💙 🤖', W / 2, chao * 0.14 + 78, 34, '#000', 'center', 'none');
  }

  /* ---------- para testar e medir ---------- */
  S.debug = function () {
    if (!vn) return {};
    return {
      forma: fid(), formaN: vn.forma, formaTerra: vn.formaTerra, zona: Z().id, zonaI: zona, fase: fase, ronda: ronda,
      onda: ondaI, ondas: Z().ondas.length, arena: !!arena, chefeArena: !!(arena && arena.chefe),
      x: Math.round(vn.x), y: Math.round(vn.y), coracoes: +vn.cor.toFixed(1), descansa: vn.descansa > 0,
      amigos: nAmigos, amigosSeguem: amigos.length, maus: maus().length, fila: fila.length, tiros: tiros.length,
      chefe: chefeRef ? { id: chefeRef.tipo, vida: +chefeRef.vida.toFixed(1), vidaMax: +chefeRef.vidaMax.toFixed(1), estado: chefeRef.estado } : null,
      dragao: +vn.carga.toFixed(2), dragaoAtivo: !!drag, fogo: !!vn.fogo, naAgua: !!vn.naAgua, transforma: !!vn.trans,
      tempo: +tempo.toFixed(1), tempoZona: +tZona.toFixed(1), temposZonas: tempos.slice(), piloto: !!piloto,
      stats: JSON.parse(JSON.stringify(stats))
    };
  };
  S.api = {
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; return piloto; },
    // 0 leopardo, 1 carro, 2 ninja, 3 gigante, 4 mota, 5 mota de água (só no mar)
    forma: function (n) {
      if (!vn) S.enter();
      n = clamp(n | 0, 0, 5);
      if (vn.naAgua) return fid();
      if (n === 5) return fid();
      transforma(n);
      return fid();
    },
    transforma: function () { if (!vn) S.enter(); if (vn.naAgua) return fid(); transforma(); return fid(); },
    ataca: function () { if (!vn) S.enter(); vn.atkCd = 0; vn.tiroT = 0; vn.turboCd = 0; ataca(); return !!vn.atk || vn.turbo > 0 || tiros.length > 0; },
    fogo: function () { if (!vn) S.enter(); if (fid() !== 'ninja') return false; ligaFogo(); return vn.fogo; },
    dragao: function () { if (!vn) S.enter(); if (fid() !== 'ninja' && !vn.naAgua) { transforma(2); vn.trans = null; } vn.carga = 1; return chamaDragao(); },
    zona: function (i) { if (!vn) S.enter(); fase = 'joga'; comecaZona(clamp(i | 0, 0, ZONAS.length - 1)); return Z().id; },
    chefe: function () {
      if (!vn) S.enter();
      if (fase !== 'joga') return false;
      ents = []; tiros = []; ondasCh = []; arena = null; fila = [];
      ondaI = Z().ondas.length - 1;
      vn.x = chefeX - 200; vn.y = chaoEm(vn.x); vn.vy = 0; vn.noChao = true;
      return true;
    },
    ganhaChefe: function () {
      if (!chefeRef || !chefeRef.vivo || !mau(chefeRef)) return false;
      bater(chefeRef, chefeRef.vida + 1, 0);
      return true;
    },
    mar: function () {
      if (!vn) S.enter();
      fase = 'joga';
      comecaZona(ZONA_MAR);
      vn.x = marX0 + 160; vn.y = aguaY(vn.x) - 40; vn.vy = 0; vn.noChao = false;
      return true;
    },
    leo: function () { return vn; }, ents: function () { return ents; }, amigos: function () { return amigos; },
    DIF: DIF, ZONAS: ZONAS, FORMAS: FORMAS, TIPOS: TIPOS, CHEFES: CHEFES
  };

  G.scenes.leopardos = S;
})();
