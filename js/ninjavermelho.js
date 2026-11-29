/* Cena — O NINJA VERMELHO, ditada pelo Isaac (2026-11-29).

   "Um jogo novo: somos do Lego, um ninja de Lego vermelho, daqueles que têm máscaras e
   espadas. Eles a lutarem, e podemos entrar em veículos tipo carrinhas (camionetas).
   Tem de ser difícil."

   Como ficou:
   - Vê-se de lado. Somos o NINJA VERMELHO, um ninja de Lego nosso (o boneco do jogo da
     Marvel em Lego, com capuz e máscara vermelhos, só os olhos à mostra, faixa preta e
     DUAS ESPADAS). ◀ ▶ corre, ⬆ salta (no ar dá para saltar outra vez).
   - ⚔️ dá golpes de espada: carregando várias vezes faz um COMBO de 3 golpes (o terceiro é
     com as duas espadas e empurra). No ar é um golpe em roda, que chega lá acima.
     🌪️ é o GIRO DAS ESPADAS: acerta em todos à volta e parte as defesas; depois tem de
     esperar a recarga.
   - Os maus são ninjas negros, ninjas das estrelas (atiram estrelas ninja, que se podem
     cortar com a espada), esqueletos de Lego simpáticos e robôs de escudo. DEFENDEM-SE de
     frente (tim!): é preciso saltar por cima e atacar por trás, ou usar o giro. Vêm em
     grupo e dos dois lados, e saltam por cima de nós para nos cercar.
   - VEÍCULOS: no caminho há carrinhas e motas paradas. Ao pé delas aparece o 🚪 (⬇ no
     teclado) e entra-se: ◀ ▶ conduz, ⬆ salta, as lombas fazem saltar sozinho, ⚔️ lança
     estrelas ninja do tejadilho, 🌪️ é a buzina que atira os maus ao ar, e passar por cima
     deles depressa empurra-os. O veículo tem energia: quando acaba DESMONTA-SE em peças e
     o ninja salta cá para fora. 🚪 outra vez sai. Os maus também têm carrinhas, que atiram
     barris e investem; quando ficam sem energia desmontam-se, o robô que conduzia faz uma
     vénia e a carrinha volta a montar-se... VERMELHA, e passa a ser nossa!
   - REGRA DA PAZ: ninguém morre nem sangra. Quando os maus ficam sem energia as espadas
     voam, ficam tontos, fazem uma vénia e vão-se embora a acenar. Quando nos acertam, o
     ninja desmonta-se em peças e volta a montar (meio coração). Sem corações vai
     descansar ao dojo e volta: "Já descansei! Vamos!". Nunca há derrota.
   - Cinco terras: a Aldeia dos Telhados, o Bambuzal, a Montanha, a Ponte Comprida e a
     Fortaleza, com plataformas e telhados. Cada uma tem lutas (o caminho fecha-se até os
     maus se renderem) e um chefe no fim: o Mestre das Duas Espadas, o Esqueleto Gigante, o
     Samurai Gigante, o Camião Gigante e o Robô Dragão de Lego. Depois da Fortaleza há
     festa e começa outra volta, um bocadinho mais difícil. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const AMARELO = '#ffd23f';

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    // o ninja
    VEL: 330, SALTO: 880, SALTO2: 790, GRAV: 2300, ESC: 1.35,
    GOLPE_T: [0.24, 0.24, 0.34], GOLPE_AR_T: 0.34, ALCANCE: [84, 84, 104], ALCANCE_AR: 96,
    DANO: [1, 1, 2], DANO_AR: 1, EMPURRA_GOLPE: [80, 80, 330], COMBO_JANELA: 0.32, COMBO_PAUSA: 0.32,
    GIRO_T: 0.72, GIRO_R: 150, GIRO_DANO: 2, GIRO_CD: 7, GIRO_BATIDA: 0.24,
    MEIOS: 6, INVUL: 1.1, DESMONTA: 1.0, DESCANSO: 4, EMPURRAO: 260, CORACAO_P: 0.05, CORACAO_MEIOS: 1,
    // os maus
    VIDA: { ninja: 6, esqueleto: 4, robo: 6, lancador: 4, carrinhaMa: 9 },
    VEL_MAU: { ninja: 235, esqueleto: 265, robo: 165, lancador: 215, carrinhaMa: 300 },
    PREPARA: { ninja: 0.48, esqueleto: 0.42, robo: 0.62, lancador: 0.42 }, ATAQUE_T: 0.16, RECUPERA: 0.5,
    ATAQUE_CD: [0.65, 1.4], ALCANCE_MAU: 80, JUNTOS: [2, 3, 3, 3, 4],
    BLOQUEIA: { ninja: 0.35, esqueleto: 0, robo: 1, lancador: 0.15 }, BLOQ_APOS: 0.4, DEFENDE_T: [0.8, 1.4],
    VIRA: { ninja: 0.4, esqueleto: 0.3, robo: 0.75, lancador: 0.35 },
    ATORDOA: 0.32, CERCA_P: 0.35, CERCA_T: [2.5, 5],
    AGUENTA: 3, AGUENTA_T: 1.3, CONTRA: 0.3,     // ao 3.º golpe seguido já não ficam tontos: contra-atacam depressa
    ESTRELA_V: 520, ESTRELA_CD: [1.3, 2.2], LANCA_DIST: 380,
    BARRIL_T: 1.0, BARRIL_G: 1200, CARRINHA_MA_CD: [1.8, 2.8], INVESTIDA_V: 640, INVESTIDA_AVISO: 0.75, INVESTE_P: 0.4,
    MAX_VIVOS: [3, 4, 4, 4, 5], MAIS_POR_ONDA: [1, 1, 2, 2, 2],   // maus a mais em cada luta, além dos da lista
    // os veículos (os nossos)
    CARRINHA: { vel: 520, energia: 6, cd: 0.55, salto: 720, meia: 78, alt: 92, leque: [-0.08, 0.08] },
    MOTA: { vel: 690, energia: 4, cd: 0.32, salto: 820, meia: 50, alt: 66, leque: [0] },
    ACEL: 950, DANO_VEIC: 2, GANHA_ENERGIA: 0.5, BUZINA_R: 230, BUZINA_CD: 3.5, ATROPELA_V: 220, ATROPELA_DANO: 2, LOMBA_V: 250, ESTRELA_NOSSA_V: 900,
    // os chefes
    CHEFE_VIDA: [38, 44, 50, 48, 58], CHEFE_AVISO: 0.65, CHEFE_CANSADO: 1.4, ONDA_V: 470, DRAGAO_CHAO: 2.0,
    RONDA_MAIS: 0.12,              // em cada volta nova, os maus ficam 12% mais rápidos e com mais energia
    ARENA: 1100, ESPACO: 1250, INICIO: 1050,
    // o piloto automático (para medir): joga bem, mas como uma pessoa (tem reação e às vezes falha)
    PILOTO_REACAO: 0.2, PILOTO_FALHA: 0.2, PILOTO_ESQUIVA: 0.72, PILOTO_CADENCIA: 0.12
  };

  const TERRAS = [
    { id: 'aldeia', nome: 'A Aldeia dos Telhados', icone: '🏘️', ceu: ['#8ecae6', '#fdf0d5'], longe: '#a3b18a', chao: '#7f9a5b', caminho: '#d4a373',
      ondas: [['ninja', 'ninja'], ['ninja', 'ninja', 'lancador'], ['ninja', 'ninja', 'ninja', 'lancador']],
      veics: [['carrinha', 1]], chefe: 'duasEspadas',
      fala: 'A aldeia dos telhados! Cuidado com os ninjas negros!' },
    { id: 'bambu', nome: 'O Bambuzal', icone: '🎋', ceu: ['#b7e4c7', '#f1faee'], longe: '#74c69d', chao: '#588157', caminho: '#c9a36b',
      ondas: [['esqueleto', 'esqueleto', 'esqueleto'], ['ninja', 'esqueleto', 'esqueleto', 'lancador'], ['ninja', 'ninja', 'esqueleto', 'esqueleto', 'lancador']],
      veics: [['mota', 0], ['carrinha', 2]], chefe: 'esqueleto',
      fala: 'O bambuzal! Os esqueletos de Lego querem lutar!' },
    { id: 'montanha', nome: 'A Montanha', icone: '⛰️', ceu: ['#bde0fe', '#f8f9fa'], longe: '#adb5bd', chao: '#6c757d', caminho: '#a68a64',
      ondas: [['ninja', 'robo', 'ninja'], ['robo', 'ninja', 'lancador', 'esqueleto'], ['carrinhaMa', 'ninja', 'ninja'], ['robo', 'robo', 'ninja', 'lancador']],
      veics: [['carrinha', 1], ['mota', 3]], chefe: 'samurai',
      fala: 'A montanha! Os robôs têm escudos. Ataca-os por trás!' },
    { id: 'ponte', nome: 'A Ponte Comprida', icone: '🌉', ceu: ['#ffcad4', '#fff1e6'], longe: '#b5838d', chao: '#8d6e63', caminho: '#a47148', ponte: true,
      ondas: [['carrinhaMa', 'ninja'], ['robo', 'ninja', 'lancador', 'carrinhaMa'], ['carrinhaMa', 'carrinhaMa', 'ninja', 'esqueleto']],
      veics: [['carrinha', 0], ['mota', 1], ['carrinha', 2], ['carrinha', 3]], chefe: 'camiao',
      fala: 'A ponte comprida! Vêm aí as carrinhas dos maus!' },
    { id: 'fortaleza', nome: 'A Fortaleza', icone: '🏯', ceu: ['#5a189a', '#e0aaff'], longe: '#3c096c', chao: '#495057', caminho: '#6c757d', noite: true,
      ondas: [['ninja', 'ninja', 'robo', 'lancador'], ['robo', 'robo', 'esqueleto', 'esqueleto', 'lancador'], ['carrinhaMa', 'ninja', 'ninja', 'robo', 'lancador'], ['ninja', 'ninja', 'ninja', 'robo', 'lancador', 'lancador']],
      veics: [['carrinha', 1], ['mota', 2], ['carrinha', 4]], chefe: 'dragao',
      fala: 'A fortaleza! Lá dentro está o Robô Dragão!' }
  ];

  const CHEFES = {
    duasEspadas: { nome: 'o Mestre das Duas Espadas', k: 1.9, ataques: ['golpe', 'estrelas', 'golpe', 'investida'], bloq: 0.5, vel: 220, alcance: 120, golpes: 2 },
    esqueleto: { nome: 'o Esqueleto Gigante', k: 2.05, ataques: ['golpe', 'osso', 'onda', 'osso'], bloq: 0, vel: 200, alcance: 125, golpes: 1, desmonta: true },
    samurai: { nome: 'o Samurai Gigante', k: 2.15, ataques: ['golpe', 'investida', 'onda', 'golpe'], bloq: 0.7, vel: 190, alcance: 140, golpes: 1 },
    camiao: { nome: 'o Camião Gigante', veiculo: true, ataques: ['barris', 'carga', 'barris', 'carga'], bloq: 0, vel: 260 },
    dragao: { nome: 'o Robô Dragão', voa: true, ataques: ['tijolos', 'mergulho', 'tijolos', 'mergulho'], bloq: 0, vel: 250 }
  };

  /* ---------- os bonecos (cores nossas, inventadas) ---------- */
  const DEF = {
    nv: { id: 'nv-ninja', tronco: '#c1121f', bracos: '#c1121f', maos: '#1b1b1b', pernas: '#c1121f', ancas: '#3a0b0b', pes: '#1b1b1b', pele: AMARELO, expr: 'feliz',
      capuz: '#c1121f', mascara: '#9b0f19', faixa: '#1b1b1b', emblema: '#ffd166' },
    ninja: { id: 'nv-negro', tronco: '#2b2d42', bracos: '#2b2d42', maos: '#14141f', pernas: '#2b2d42', ancas: '#14141f', pes: '#14141f', pele: AMARELO, expr: 'mau',
      capuz: '#22223b', mascara: '#14141f', faixa: '#8d99ae', mau: true },
    lancador: { id: 'nv-estrelas', tronco: '#3d405b', bracos: '#3d405b', maos: '#14141f', pernas: '#3d405b', ancas: '#14141f', pes: '#14141f', pele: AMARELO, expr: 'mau',
      capuz: '#3d405b', mascara: '#22223b', faixa: '#4cc9f0', mau: true, bolsa: true },
    esqueleto: { id: 'nv-esq', tronco: '#f1efe2', bracos: '#f1efe2', maos: '#e4e1d1', pernas: '#f1efe2', ancas: '#d6d3c4', pes: '#d6d3c4', pele: '#f8f6ea', semRosto: true,
      osso: true, bandana: '#3a86ff' },
    robo: { id: 'nv-robo', tronco: '#8d99ae', bracos: '#8d99ae', maos: '#495057', pernas: '#6c757d', ancas: '#495057', pes: '#343a40', pele: '#adb5bd', semRosto: true, robo: true },
    duasEspadas: { id: 'nv-mestre', tronco: '#14141f', bracos: '#14141f', maos: '#000000', pernas: '#14141f', ancas: '#e9c46a', pes: '#000000', pele: AMARELO, expr: 'mau',
      capuz: '#14141f', mascara: '#000000', faixa: '#e9c46a', mau: true, duas: true },
    esqG: { id: 'nv-esqg', tronco: '#f1efe2', bracos: '#f1efe2', maos: '#e4e1d1', pernas: '#f1efe2', ancas: '#d6d3c4', pes: '#d6d3c4', pele: '#f8f6ea', semRosto: true,
      osso: true, coroa: true },
    samurai: { id: 'nv-samurai', tronco: '#1d3557', bracos: '#1d3557', maos: '#14213d', pernas: '#14213d', ancas: '#e63946', pes: '#14213d', pele: AMARELO, expr: 'bravo', samurai: true }
  };

  let nj, ents, veics, tiros, ondasCh, parts, montagens, coracoes, textos, plats, lombas;
  let terra, ronda, fase, faseT, camX, arena, ondaI, fila, ondasX, chefeX, LEN, atkSeq, piloto, tempo, tTerra, tempos, stats;
  let falaT, dicas, PI, chefeRef, vamosT;

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function h01(n) { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function ease(p) { return 1 - (1 - p) * (1 - p); }
  function escolhe(l) { return l[Math.floor(Math.random() * l.length)]; }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 0.5; }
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
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms); }
  function estrelas(n) { if (G.addStars) G.addStars(n); }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function T() { return TERRAS[terra]; }
  function forte() { return 1 + terra * 0.06 + (ronda - 1) * DIF.RONDA_MAIS; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#fff' }); }
  function classe(nome, on) {
    if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, !!on);
  }
  function limpaClasses() {
    if (typeof document !== 'undefined' && document.body) document.body.classList.remove('nv-porta', 'nv-giro-espera', 'nv-carro', 'nv-descansa');
  }
  function bonecoMarvel() { const m = G.scenes && G.scenes.marvel; return m && m.api && m.api.boneco; }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    limpaClasses();
    ronda = 1; tempo = 0; tempos = []; falaT = 0; dicas = {}; piloto = piloto || false;
    stats = { toques: 0, descansos: 0, rendidos: 0, bloqueios: 0, golpes: 0, entradas: 0, veicPerdidos: 0, carrinhasGanhas: 0, porTerra: [] };
    comecaTerra(0);
  };
  S.exit = function () { limpaClasses(); };

  function comecaTerra(i) {
    terra = i; tTerra = 0;
    ents = []; veics = []; tiros = []; ondasCh = []; parts = []; montagens = []; coracoes = []; textos = [];
    arena = null; ondaI = -1; fila = []; atkSeq = 1; chefeRef = null; vamosT = 0;
    PI = { golpeT: 0, decide: {} };
    geraNivel();
    nj = { x: 180, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, plat: null, dropT: 0, saltos: 0, passo: 0, anda: false,
      meios: (nj && nj.meios > 0) ? nj.meios : DIF.MEIOS, inv: 1.5, desmonta: 0, partes: null, empurra: 0, descansa: 0,
      atk: null, comboN: 0, comboT: 0, atkCd: 0, giro: 0, giroCd: 2, giroBat: 0, veic: null, ultEntra: 0 };
    camX = 0;
    fase = 'joga'; faseT = 0;
    stats.porTerra[terra] = stats.porTerra[terra] || { toques: 0, descansos: 0 };
    banner(T().icone + ' ' + T().nome, 2400);
    diz(T().fala, true);
  }

  function geraNivel() {
    const d = T();
    ondasX = d.ondas.map(function (o, k) { return DIF.INICIO + k * DIF.ESPACO; });
    chefeX = DIF.INICIO + d.ondas.length * DIF.ESPACO + 250;
    LEN = chefeX + 900;
    plats = [];
    let x = 420;
    let n = terra * 31 + 7;
    while (x < LEN - 400) {
      n++;
      const w = 150 + h01(n) * 120, y = -(118 + h01(n + 50) * 92);
      plats.push({ x0: x, x1: x + w, y: Math.round(y) });
      x += w + 230 + h01(n + 90) * 260;
    }
    lombas = [];
    for (let lx = 650; lx < LEN - 300; lx += 520 + h01(lx) * 360) lombas.push({ x: Math.round(lx), t: 0 });
    d.veics.forEach(function (vv) {
      const k = vv[1];
      const base = k < d.ondas.length ? ondasX[k] : chefeX;
      veics.push(veicNovo(vv[0], base - 380));
    });
  }

  function veicNovo(tipo, x, nosso) {
    const P = tipo === 'mota' ? DIF.MOTA : DIF.CARRINHA;
    return { tipo: tipo, x: x, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, energia: P.energia, max: P.energia, estado: 'parado',
      cd: 0, buzinaCd: 0, pisca: 0, roda: 0, brilho: nosso ? 1.5 : 0, inv: 0 };
  }
  function PV(v) { return v.tipo === 'mota' ? DIF.MOTA : DIF.CARRINHA; }

  /* =====================================================================
     OS MAUS
     ===================================================================== */
  let nid = 1;
  function mauNovo(tipo, x, y) {
    const f = forte();
    const hp = Math.round(DIF.VIDA[tipo] * (1 + (ronda - 1) * 0.25) + (tipo === 'carrinhaMa' ? terra : 0));
    return { id: nid++, tipo: tipo, x: x, y: y || 0, vx: 0, vy: 0, dir: x > nj.x ? -1 : 1, noChao: !y, plat: null, dropT: 0,
      hp: hp, max: hp, estado: 'entra', t: 0, cd: rnd(0.6, 1.4) / f, passo: rnd(0, 6), pisca: 0, k: 1, slot: 0,
      viraT: 0, cercaT: rnd(DIF.CERCA_T[0], DIF.CERCA_T[1]), ultGolpe: 0, atropT: 0, acertou: false, modo: 'corta', defT: 1, salta: 0 };
  }
  function chefeNovo(sub, x) {
    const C = CHEFES[sub];
    const hp = Math.round(DIF.CHEFE_VIDA[terra] * (1 + (ronda - 1) * 0.25));
    const e = mauNovo('ninja', x, 0);
    e.tipo = 'chefe'; e.chefe = true; e.sub = sub; e.C = C; e.k = C.k || 1; e.hp = hp; e.max = hp;
    e.ai = 0; e.cd = 1.2; e.lado = 1; e.limiares = C.desmonta ? [2 / 3, 1 / 3] : [];
    if (C.voa) { e.y = -270; e.noChao = false; }
    return e;
  }
  function ativo(e) { return e && ['rende', 'venia', 'vai', 'desmonta', 'amigo', 'fora'].indexOf(e.estado) < 0; }
  function maus() { return ents.filter(ativo); }
  function humano(e) { return !e.chefe && e.tipo !== 'carrinhaMa'; }

  function caixa(e) {
    if (e.tipo === 'carrinhaMa') return { x0: e.x - 75, x1: e.x + 75, y0: e.y - 88, y1: e.y };
    if (e.chefe && e.C.veiculo) return { x0: e.x - 135, x1: e.x + 135, y0: e.y - 150, y1: e.y };
    if (e.chefe && e.C.voa) return { x0: e.x - 100, x1: e.x + 100, y0: e.y - 55, y1: e.y + 45 };
    const k = e.k || 1, hw = 13 * DIF.ESC * k;
    let h = 74 * DIF.ESC * k;
    if (e.estado === 'investe' && e.chefe) h *= 0.45;
    return { x0: e.x - hw, x1: e.x + hw, y0: e.y - h, y1: e.y };
  }
  function caixaNj() {
    if (nj.veic) { const P = PV(nj.veic); return { x0: nj.veic.x - P.meia, x1: nj.veic.x + P.meia, y0: nj.veic.y - P.alt, y1: nj.veic.y }; }
    return { x0: nj.x - 16, x1: nj.x + 16, y0: nj.y - 96, y1: nj.y };
  }
  function sobre(a, b) { return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0; }
  function ponto(b, x, y, r) { return x + r > b.x0 && x - r < b.x1 && y + r > b.y0 && y - r < b.y1; }

  /* ---------- física com plataformas (só se aterra vindo de cima) ---------- */
  function fisica(b, dt, semPlats) {
    const y0 = b.y;
    b.vy += DIF.GRAV * dt; b.y += b.vy * dt;
    b.noChao = false;
    if (b.y >= 0) { b.y = 0; b.vy = 0; b.noChao = true; b.plat = null; return; }
    if (!semPlats && b.vy >= 0 && !(b.dropT > 0)) {
      for (const p of plats) {
        if (b.x > p.x0 && b.x < p.x1 && y0 <= p.y + 0.5 && b.y >= p.y) { b.y = p.y; b.vy = 0; b.noChao = true; b.plat = p; return; }
      }
    }
    b.plat = null;
  }
  function limites() {
    if (arena) return { x0: arena.x0 + 20, x1: arena.x1 - 20 };
    return { x0: 40, x1: LEN - 40 };
  }

  /* =====================================================================
     O CICLO DO JOGO
     ===================================================================== */
  S.update = function (dt) {
    if (!nj) S.enter();
    dt = Math.min(dt || 0, 0.05);
    tempo += dt; tTerra += dt; falaT = Math.max(0, falaT - dt);
    for (const tx of textos) tx.age += dt;
    textos = textos.filter(function (tx) { return tx.age < tx.life; });

    if (fase === 'passa' || fase === 'festa') {
      faseT += dt;
      atualizaParts(dt); atualizaMontagens(dt);
      for (const e of ents) if (e.chefe) e.t += dt;
      if (fase === 'passa') {
        if (nj.veic) saiVeic(true);
        nj.dir = 1; nj.anda = true; nj.passo += dt * 10; nj.x += DIF.VEL * dt; nj.y = 0;
        if (faseT > 3.2) comecaTerra(terra + 1);
      } else {
        nj.anda = false;
        if (faseT > 7) { ronda++; comecaTerra(0); }
      }
      camera(dt);
      classes();
      return;
    }

    const inp = piloto ? autopiloto(dt) : entradas();
    atualizaNj(dt, inp);
    atualizaArena(dt);
    atualizaMaus(dt);
    atualizaVeics(dt, inp);
    atualizaTiros(dt);
    atualizaOndasCh(dt);
    atualizaParts(dt);
    atualizaMontagens(dt);
    atualizaCoracoes(dt);
    camera(dt);
    classes();
  };

  function entradas() {
    const I = G.input;
    if (!I) return { ax: 0 };
    const ax = I.axis ? I.axis().x : 0;
    const fogo = I.justPressed('fire');
    return {
      ax: Math.abs(ax) < 0.2 ? 0 : ax,
      salta: I.justPressed('jump'),
      golpe: fogo, segura: I.isHeld('fire'),
      giro: I.justPressed('horn'),
      porta: I.justPressed('door') || I.justPressed('down'),
      desce: I.justPressed('down')
    };
  }

  function classes() {
    const perto = !nj.veic && fase === 'joga' && nj.descansa <= 0 && nj.desmonta <= 0 && !!veicPerto();
    classe('nv-porta', perto || (!!nj.veic && fase === 'joga'));
    classe('nv-carro', !!nj.veic);
    classe('nv-giro-espera', nj.veic ? nj.veic.buzinaCd > 0 : nj.giroCd > 0);
    classe('nv-descansa', nj.descansa > 0);
  }

  function camera(dt) {
    const W = vw();
    let alvo = nj.x - W * 0.42;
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

  /* =====================================================================
     O NINJA VERMELHO
     ===================================================================== */
  function atualizaNj(dt, inp) {
    nj.inv = Math.max(0, nj.inv - dt);
    nj.giroCd = Math.max(0, nj.giroCd - dt);
    nj.atkCd = Math.max(0, nj.atkCd - dt);
    nj.comboT = Math.max(0, nj.comboT - dt);
    nj.dropT = Math.max(0, nj.dropT - dt);
    nj.ultEntra = Math.max(0, nj.ultEntra - dt);
    const L = limites();

    if (nj.descansa > 0) {
      nj.descansa -= dt; nj.vx = 0; nj.atk = null; nj.giro = 0;
      if (nj.descansa <= 0) {
        nj.descansa = 0; nj.meios = DIF.MEIOS; nj.inv = 3;
        sfx('heart'); texto('Já descansei!', nj.x, -150, '#ffe066');
        diz('Já descansei! Vamos!', true);
      }
      return;
    }
    if (nj.desmonta > 0) {
      nj.desmonta -= dt; nj.atk = null; nj.giro = 0;
      nj.x += nj.empurra * dt; nj.empurra *= Math.pow(0.05, dt);
      nj.x = clamp(nj.x, L.x0, L.x1);
      fisica(nj, dt);
      if (nj.desmonta <= 0) {
        nj.desmonta = 0; nj.partes = null;
        if (nj.meios <= 0) vaiDescansar(); else sfx('monta');
      }
      return;
    }
    if (nj.veic) return;      // a conduzir: trata-se em atualizaVeics

    // entrar num veículo
    const v = veicPerto();
    if (inp.porta && v && nj.ultEntra <= 0) { entraVeic(v); return; }
    if (inp.desce && !v && nj.plat) { nj.dropT = 0.25; nj.plat = null; nj.noChao = false; nj.y += 2; }

    // andar
    const ax = clamp(inp.ax || 0, -1, 1);
    const noChaoAtk = nj.atk && nj.atk.n !== 'ar';
    const fator = noChaoAtk ? 0.3 : (nj.giro > 0 ? 0.65 : 1);
    const alvoV = ax * DIF.VEL * fator;
    nj.vx += (alvoV - nj.vx) * Math.min(1, dt * (nj.noChao ? 14 : 7));
    if (Math.abs(ax) > 0.2 && !nj.atk) nj.dir = ax > 0 ? 1 : -1;
    nj.x += nj.vx * dt;
    nj.x = clamp(nj.x, L.x0, L.x1);
    nj.anda = Math.abs(nj.vx) > 30 && nj.noChao;
    nj.passo += Math.abs(nj.vx) * dt / 22;

    // saltar (no ar dá para saltar outra vez)
    if (inp.salta) {
      if (nj.noChao) { nj.vy = -DIF.SALTO; nj.saltos = 1; nj.noChao = false; sfx('hop'); }
      else if (nj.saltos < 2) { nj.vy = -DIF.SALTO2; nj.saltos = 2; sfx('whoosh'); }
    }
    fisica(nj, dt);
    if (nj.noChao) nj.saltos = 0;

    // o giro das espadas
    if (inp.giro && nj.giroCd <= 0 && nj.giro <= 0) {
      nj.giro = DIF.GIRO_T; nj.giroCd = DIF.GIRO_CD; nj.giroBat = 0; nj.atk = null;
      sfx('tornado'); stats.golpes++;
      if (!nj.noChao && nj.vy > 0) nj.vy = -260;
    }
    if (nj.giro > 0) {
      nj.giro -= dt; nj.giroBat -= dt;
      if (nj.giroBat <= 0) {
        nj.giroBat = DIF.GIRO_BATIDA;
        const id = atkSeq++;
        for (const e of ents) {
          if (!ativo(e)) continue;
          const b = caixa(e);
          const cx = clamp(nj.x, b.x0, b.x1), cy = clamp(nj.y - 50, b.y0, b.y1);
          if (Math.hypot(cx - nj.x, cy - (nj.y - 50)) < DIF.GIRO_R) golpeia(e, DIF.GIRO_DANO, e.x >= nj.x ? 1 : -1, 300, 380, true, id, nj.x);
        }
        cortaTiros(function (s) { return Math.hypot(s.x - nj.x, s.y - (nj.y - 50)) < DIF.GIRO_R; });
      }
      return;
    }

    // os golpes de espada (combo de 3; no ar, em roda)
    const carrega = inp.golpe || (inp.segura && !nj.atk && nj.atkCd <= 0 && nj.comboT <= 0);
    if (carrega) {
      if (nj.atk) { if (nj.atk.n !== 'ar' && nj.atk.t > nj.atk.dur * 0.3) nj.atk.buffer = true; }
      else if (nj.atkCd <= 0) comecaGolpe(!nj.noChao ? 'ar' : (nj.comboT > 0 && nj.comboN < 3 ? nj.comboN + 1 : 1));
    }
    if (nj.atk) {
      const a = nj.atk;
      a.t += dt;
      const p = a.t / a.dur;
      if (p > 0.22 && p < 0.8) acertaGolpe(a);
      if (a.n === 'ar' && nj.noChao && p > 0.5) a.t = a.dur;
      if (a.t >= a.dur) {
        nj.atk = null;
        if (a.n === 'ar') { nj.comboN = 0; nj.comboT = 0; nj.atkCd = 0.12; }
        else if (a.n === 3) { nj.comboN = 0; nj.comboT = 0; nj.atkCd = DIF.COMBO_PAUSA; }
        else {
          nj.comboN = a.n; nj.comboT = DIF.COMBO_JANELA;
          if (a.buffer) comecaGolpe(a.n + 1);
        }
      }
    }
  }

  function comecaGolpe(n) {
    nj.atk = { n: n, t: 0, dur: n === 'ar' ? DIF.GOLPE_AR_T : DIF.GOLPE_T[n - 1], id: atkSeq++, buffer: false };
    if (n === 3 && nj.noChao) nj.vx += nj.dir * 220;
    sfx(n === 3 ? 'whoosh' : 'ninja');
    stats.golpes++;
  }
  function caixaGolpe(a) {
    if (a.n === 'ar') {
      const fr = DIF.ALCANCE_AR;
      return { x0: nj.dir > 0 ? nj.x - 26 : nj.x - fr, x1: nj.dir > 0 ? nj.x + fr : nj.x + 26, y0: nj.y - 175, y1: nj.y + 14 };
    }
    const alc = DIF.ALCANCE[a.n - 1];
    return { x0: nj.dir > 0 ? nj.x - 6 : nj.x - alc, x1: nj.dir > 0 ? nj.x + alc : nj.x + 6, y0: nj.y - 112, y1: nj.y + 6 };
  }
  function acertaGolpe(a) {
    const b = caixaGolpe(a);
    const dano = a.n === 'ar' ? DIF.DANO_AR : DIF.DANO[a.n - 1];
    const kb = a.n === 'ar' ? 120 : DIF.EMPURRA_GOLPE[a.n - 1];
    for (const e of ents) {
      if (!ativo(e) || e.ultGolpe === a.id) continue;
      if (sobre(b, caixa(e))) golpeia(e, dano, nj.dir, kb, a.n === 3 ? 180 : (a.n === 'ar' ? 160 : 0), false, a.id, nj.x);
    }
    cortaTiros(function (s) { return ponto(b, s.x, s.y, s.r); });
  }
  // a espada corta as estrelas, os ossos, os tijolos e os barris que vêm contra nós
  function cortaTiros(teste) {
    for (const s of tiros) {
      if (s.nossa || s.fim || !teste(s)) continue;
      s.fim = true;
      faiscas(s.x, s.y, 8, '#fff3b0');
      sfx('clic');
      if (s.tipo === 'barril') pecasDe(s.x, s.y, ['#8d5524', '#b07d4f', '#6f4518'], 6);
    }
  }

  /* ---------- acertar num mau ---------- */
  function golpeia(e, dano, dirKB, kbX, kbY, forteG, id, origemX) {
    if (e.ultGolpe === id) return 'ja';
    e.ultGolpe = id;
    if (!ativo(e)) return 'nada';
    if (e.chefe) return golpeiaChefe(e, dano, dirKB, kbX, forteG, origemX);
    const frente = sgn(origemX - e.x) === e.dir;
    if (e.tipo !== 'carrinhaMa' && !forteG && frente) {
      const escudo = e.tipo === 'robo' && ['anda', 'recupera', 'defende', 'espera', 'tonto'].indexOf(e.estado) >= 0;
      let bloq = e.estado === 'defende' || escudo;
      if (!bloq && e.estado === 'anda' && Math.random() < DIF.BLOQUEIA[e.tipo] * Math.min(1.5, forte())) {
        bloq = true; muda(e, 'defende'); e.defT = rnd(DIF.DEFENDE_T[0], DIF.DEFENDE_T[1]);
      }
      if (bloq) { bloqueado(e); return 'bloq'; }
    }
    e.hp -= dano; e.pisca = 0.16;
    faiscas((e.x + nj.x) / 2, caixa(e).y0 + 40, 7, '#ffffff');
    sfx('kick');
    if (e.tipo === 'carrinhaMa') {
      if (e.hp <= 0) desmontaCarrinhaMa(e);
      return 'ok';
    }
    e.vx = dirKB * kbX;
    if (kbY) { e.vy = -kbY; e.noChao = false; }
    if (e.hp <= 0) { rende(e, dirKB); return 'ok'; }
    if (e.tipo === 'robo' && (e.estado === 'prepara' || e.estado === 'ataca')) return 'ok';   // os robôs não param o golpe
    // golpes seguidos: ao terceiro já não fica tonto e contra-ataca logo
    if (tempo - (e.levouT || -9) > DIF.AGUENTA_T) e.levou = 0;
    e.levou = (e.levou || 0) + 1; e.levouT = tempo;
    if (e.levou >= DIF.AGUENTA && e.tipo !== 'lancador') {
      e.levou = 0; e.dir = sgn(origemX - e.x);
      muda(e, 'prepara'); e.modo = 'corta'; e.contra = true;
      texto('Ah!', e.x, caixa(e).y0 - 16, '#ffd166');
      return 'ok';
    }
    e.depoisDefende = Math.random() < DIF.BLOQ_APOS;
    muda(e, 'tonto');
    return 'ok';
  }
  function bloqueado(e) {
    stats.bloqueios++;
    faiscas(e.x + e.dir * 18, caixa(e).y0 + 40, 10, '#ffd166');
    sfx('escudo');
    texto('Tim!', e.x, caixa(e).y0 - 14, '#ffd166');
    if (!nj.veic) nj.vx = -sgn(e.x - nj.x) * 240;
    if (!dicas.bloq) { dicas.bloq = true; diz('Ele defende-se! Salta por cima e ataca por trás!', true); }
    else if (stats.bloqueios === 6 && !dicas.giro) { dicas.giro = true; diz('Usa o giro das espadas para partir a defesa!'); }
  }
  function rende(e, dirKB) {
    muda(e, 'rende');
    e.vx = dirKB * 200; e.vy = -420; e.noChao = false;
    stats.rendidos++;
    estrelas(1);
    sfx('star');
    espadaVoa(e.x, caixa(e).y0 + 40, dirKB);
    texto(escolhe(['Desculpa!', 'Tu ganhaste!', 'Rendo-me!', 'Somos amigos?']), e.x, caixa(e).y0 - 20, '#ffe066');
    if (Math.random() < DIF.CORACAO_P && nj.meios < DIF.MEIOS) coracoes.push({ x: e.x, y: -60, vy: -300, t: 0 });
  }
  function espadaVoa(x, y, dir) {
    parts.push({ tipo: 'espada', x: x, y: y, vx: dir * rnd(160, 280), vy: rnd(-760, -560), g: 1500, t: 0, life: 1.4, r: 0, vr: rnd(10, 16) * dir });
  }
  function faiscas(x, y, n, cor) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), v = rnd(120, 320);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, t: 0, life: 0.35, cor: cor, r: rnd(2, 4) });
    }
  }
  function pecasDe(x, y, cores, n) {
    for (let i = 0; i < n; i++) {
      parts.push({ tipo: 'peca', x: x + rnd(-20, 20), y: y + rnd(-20, 10), vx: rnd(-260, 260), vy: rnd(-600, -250), g: 1400, t: 0, life: 1.2,
        cor: escolhe(cores), w: rnd(10, 18), h: rnd(7, 11), r: rnd(0, 3), vr: rnd(-9, 9) });
    }
  }
  function muda(e, est) { e.estado = est; e.t = 0; e.acertou = false; }

  /* ---------- ai, acertaram-nos ---------- */
  function magoa(origemX, quem) {
    if (fase !== 'joga' || nj.inv > 0 || nj.desmonta > 0 || nj.descansa > 0) return false;
    if (nj.veic) {
      const v = nj.veic;
      v.energia -= DIF.DANO_VEIC; v.pisca = 0.3; nj.inv = 0.35;
      sfx('quebra'); abana(0.2);
      faiscas(v.x, v.y - 50, 6, '#ffd166');
      if (v.energia <= 0) desmontaVeic(v);
      return true;
    }
    nj.meios = Math.max(0, nj.meios - 1);
    nj.desmonta = DIF.DESMONTA; nj.inv = DIF.DESMONTA + DIF.INVUL;
    nj.atk = null; nj.giro = 0; nj.comboT = 0;
    nj.empurra = (nj.x >= origemX ? 1 : -1) * DIF.EMPURRAO;
    nj.partes = {};
    for (const n of ['cabeca', 'tronco', 'bracoF', 'bracoT', 'pernas']) {
      const baixo = { cabeca: 52, tronco: 30, bracoF: 34, bracoT: 34, pernas: 2 }[n];
      nj.partes[n] = { tx: rnd(-46, 46), ty: baixo + rnd(-4, 4), tr: rnd(-2.2, 2.2) };
    }
    stats.toques++; stats.porTerra[terra].toques++;
    stats.quem = stats.quem || {};
    stats.quem[quem || '?'] = (stats.quem[quem || '?'] || 0) + 1;
    sfx('desmonta'); abana(0.3);
    texto('Ups!', nj.x, -130, '#ffd166');
    if (nj.meios > 0 && Math.random() < 0.25) diz(escolhe(['Ups! Desmontei-me!', 'Monta, monta, monta!', 'Ai, as minhas peças!']));
    return true;
  }
  function vaiDescansar() {
    nj.descansa = DIF.DESCANSO; nj.y = 0; nj.vy = 0; nj.vx = 0; nj.noChao = true; nj.plat = null;
    stats.descansos++; stats.porTerra[terra].descansos++;
    tiros = tiros.filter(function (s) { return s.nossa; }); ondasCh = [];
    for (const e of ents) if (ativo(e) && e.estado !== 'entra') muda(e, 'espera');
    sfx('poof');
    diz('Estou cansado. Vou descansar ao dojo!', true);
  }

  /* =====================================================================
     AS LUTAS: o caminho fecha-se até os maus se renderem
     ===================================================================== */
  function arenaEm(cx) {
    const aw = clamp(vw() - 60, 640, DIF.ARENA);
    return { x0: Math.max(40, cx - aw / 2), x1: Math.min(LEN - 40, cx + aw / 2), cx: cx };
  }
  function atualizaArena(dt) {
    vamosT = Math.max(0, vamosT - dt);
    const nOndas = T().ondas.length;
    if (!arena) {
      const prox = ondaI + 1;
      const alvo = prox < nOndas ? ondasX[prox] : (prox === nOndas ? chefeX : null);
      if (alvo !== null && nj.x > alvo - 260) comecaOnda(prox);
      return;
    }
    // vai chamando os que estão na fila, sem passar o máximo ao mesmo tempo
    const vivos = maus().length;
    const max = DIF.MAX_VIVOS[terra] + (ronda > 1 ? 1 : 0);
    if (fila.length && vivos < max && nj.descansa <= 0) {
      arena.chamaT = (arena.chamaT || 0) - dt;
      if (arena.chamaT <= 0) { chama(fila.shift()); arena.chamaT = 0.7; }
    }
    if (!fila.length && !maus().length && !arena.chefe) {
      arena = null;
      vamosT = 3;
      estrelas(1); sfx('star');
      if (ondaI < nOndas - 1) { banner('⭐ Conseguimos! Vamos ▶', 1600); if (Math.random() < 0.5) diz('Conseguimos! Vamos!'); }
      else { banner('⚠️ Vem aí ' + CHEFES[T().chefe].nome + '!', 1800); }
    }
  }
  function comecaOnda(k) {
    ondaI = k;
    const nOndas = T().ondas.length;
    if (k < nOndas) {
      arena = arenaEm(ondasX[k]);
      fila = T().ondas[k].slice();
      const extra = DIF.MAIS_POR_ONDA[terra] + (ronda - 1);
      for (let r = 0; r < extra; r++) fila.push(['ninja', 'esqueleto', 'ninja', 'lancador'][(r + k) % 4]);
      arena.chamaT = 0;
      const n0 = Math.min(fila.length, DIF.MAX_VIVOS[terra] - 1);
      for (let i = 0; i < n0; i++) chama(fila.shift(), i);
      sfx('ninja');
      if (k === 0 && terra === 0 && ronda === 1) diz('Carrega na espada várias vezes para fazer um combo!', true);
    } else {
      arena = arenaEm(chefeX);
      fila = [];
      const sub = T().chefe;
      const ch = chefeNovo(sub, arena.x1 + (CHEFES[sub].voa ? -200 : 120));
      if (CHEFES[sub].voa) { ch.x = arena.x1 - 160; ch.y = -520; }
      ents.push(ch);
      chefeRef = ch;
      arena.chefe = ch;
      banner('😠 ' + cap(CHEFES[sub].nome) + '!', 2400);
      diz('Olha! ' + cap(CHEFES[sub].nome) + '! Vamos lutar!', true);
      sfx('roar'); abana(0.4);
    }
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function chama(tipo, i) {
    if (!tipo) return;
    let lado = (i === undefined ? (Math.random() < 0.5 ? -1 : 1) : (i % 2 ? -1 : 1));
    if (tipo === 'carrinhaMa') lado = 1;
    if (tipo === 'ninja' && Math.random() < 0.35) {        // salta de um telhado lá de cima
      let x = clamp(nj.x + (Math.random() < 0.5 ? -1 : 1) * rnd(220, 380), arena.x0 + 60, arena.x1 - 60);
      const e = mauNovo(tipo, x, -560);
      e.estado = 'cai';
      ents.push(e);
      return;
    }
    const x = lado > 0 ? arena.x1 + 60 + Math.random() * 60 : arena.x0 - 60 - Math.random() * 60;
    ents.push(mauNovo(tipo, x));
  }

  /* =====================================================================
     O QUE OS MAUS FAZEM
     ===================================================================== */
  function atualizaMaus(dt) {
    const lados = { '-1': [], '1': [] };
    for (const e of ents) if (ativo(e) && humano(e) && e.tipo !== 'lancador' && e.estado !== 'entra' && e.estado !== 'cai') lados[e.x < nj.x ? -1 : 1].push(e);
    for (const k of ['-1', '1']) {
      lados[k].sort(function (a, b) { return Math.abs(a.x - nj.x) - Math.abs(b.x - nj.x); });
      lados[k].forEach(function (e, i) { e.slot = i; });
    }
    let atacantes = 0;
    for (const e of ents) if (ativo(e) && (e.estado === 'prepara' || e.estado === 'ataca')) atacantes++;
    const ctx = { lados: lados, atacantes: atacantes, juntos: DIF.JUNTOS[terra] + (ronda > 1 ? 1 : 0) };
    for (const e of ents) {
      e.pisca = Math.max(0, e.pisca - dt); e.atropT = Math.max(0, e.atropT - dt); e.dropT = Math.max(0, e.dropT - dt);
      if (e.chefe) atualizaChefe(e, dt);
      else if (e.tipo === 'carrinhaMa') atualizaCarrinhaMa(e, dt);
      else atualizaGuerreiro(e, dt, ctx);
    }
    ents = ents.filter(function (e) { return e.estado !== 'fora'; });
  }

  function viraPara(e, dt, dir) {
    if (dir === e.dir) { e.viraT = 0; return; }
    e.viraT += dt;
    if (e.viraT >= DIF.VIRA[e.tipo] / Math.min(1.4, forte())) { e.dir = dir; e.viraT = 0; }
  }

  function atualizaGuerreiro(e, dt, ctx) {
    e.t += dt;
    const f = forte();
    const dx = nj.x - e.x, adx = Math.abs(dx), dy = nj.y - e.y;
    const lado = e.x < nj.x ? -1 : 1;
    const vel = DIF.VEL_MAU[e.tipo] * Math.min(1.35, f);
    let q = null;              // a velocidade que quer
    switch (e.estado) {
      case 'cai':
        if (e.noChao) { muda(e, 'anda'); abana(0.1); sfx('door'); }
        q = 0;
        break;
      case 'entra': {
        if (!arena || (e.x > arena.x0 + 50 && e.x < arena.x1 - 50)) { muda(e, 'anda'); break; }
        e.dir = e.x < arena.cx ? 1 : -1;
        q = e.dir * vel;
        break;
      }
      case 'espera': {
        if (nj.descansa <= 0) { muda(e, 'anda'); e.cd = rnd(0.6, 1.2); break; }
        const alvoX = clamp(nj.x + lado * 400, limites().x0, limites().x1);
        q = clamp((alvoX - e.x) * 3, -vel, vel);
        viraPara(e, dt, sgn(dx));
        break;
      }
      case 'anda': {
        viraPara(e, dt, sgn(dx));
        e.cd -= dt;
        const lanca = e.tipo === 'lancador';
        let alvoX;
        if (lanca) alvoX = nj.x + lado * DIF.LANCA_DIST;
        else alvoX = nj.x + lado * (DIF.ALCANCE_MAU * 0.82 + e.slot * 72);
        const L = limites();
        alvoX = clamp(alvoX, L.x0, L.x1);
        const d = alvoX - e.x;
        q = Math.abs(d) > 8 ? clamp(d * 4, -vel, vel) : 0;
        if (lanca && adx < 150) q = -sgn(dx) * vel;          // os das estrelas fogem de perto
        // cercar: saltam por cima de nós para o outro lado
        e.cercaT -= dt;
        if (e.cercaT <= 0 && !lanca && e.noChao) {
          e.cercaT = rnd(DIF.CERCA_T[0], DIF.CERCA_T[1]);
          const meus = ctx.lados[lado].length, outros = ctx.lados[-lado].length;
          if (adx < 230 && (meus > outros + 1 || Math.random() < DIF.CERCA_P) && nj.descansa <= 0) {
            e.vy = -880; e.noChao = false; e.salta = 0.9; e.vx = -lado * 380; muda(e, 'anda');
          }
        }
        if (e.salta > 0) { e.salta -= dt; q = null; }
        // saltar para a plataforma onde estamos / descer dela
        if (e.noChao && dy < -70 && adx < 170 && e.salta <= 0) { e.vy = -Math.min(1050, Math.sqrt(2 * DIF.GRAV * (-dy + 40))); e.noChao = false; }
        if (e.plat && dy > 40 && adx < 90) { e.dropT = 0.3; e.plat = null; e.y += 2; }
        // atacar
        const visivel = Math.abs(e.x - (camX + vw() / 2)) < vw() * 0.55;
        if (e.cd <= 0 && nj.descansa <= 0 && visivel && e.noChao && fase === 'joga') {
          if (lanca && adx > 150 && adx < 760) { muda(e, 'prepara'); e.modo = 'lanca'; e.dir = sgn(dx); }
          else if (adx < DIF.ALCANCE_MAU + 12 && Math.abs(dy) < 60 && e.dir === sgn(dx) && ctx.atacantes < ctx.juntos) {
            muda(e, 'prepara'); e.modo = 'corta'; ctx.atacantes++;
          }
        }
        break;
      }
      case 'prepara':
        q = 0;
        if (e.t >= (e.contra ? DIF.CONTRA : DIF.PREPARA[e.tipo]) / Math.min(1.3, Math.sqrt(f))) {
          e.contra = false;
          if (e.modo === 'lanca') { atiraEstrela(e); muda(e, 'recupera'); sfx('arco'); }
          else { muda(e, 'ataca'); sfx('ninja'); }
        }
        break;
      case 'ataca': {
        q = 0;
        const alc = DIF.ALCANCE_MAU + 14;
        const b = { x0: e.dir > 0 ? e.x : e.x - alc, x1: e.dir > 0 ? e.x + alc : e.x, y0: e.y - 112, y1: e.y + 6 };
        if (!e.acertou && sobre(b, caixaNj())) { e.acertou = true; magoa(e.x, e.tipo); }
        if (e.t >= DIF.ATAQUE_T) muda(e, 'recupera');
        break;
      }
      case 'recupera':
        q = 0;
        if (e.t >= DIF.RECUPERA) { muda(e, 'anda'); e.cd = rnd(DIF.ATAQUE_CD[0], DIF.ATAQUE_CD[1]) / f * (e.modo === 'lanca' ? 1.6 : 1); }
        break;
      case 'defende':
        q = 0;
        if (e.t >= e.defT) { muda(e, 'anda'); e.cd = Math.min(e.cd, 0.12); }
        break;
      case 'tonto':
        if (e.t >= DIF.ATORDOA) {
          if (e.depoisDefende) { muda(e, 'defende'); e.defT = rnd(DIF.DEFENDE_T[0], DIF.DEFENDE_T[1]); e.dir = sgn(dx); }
          else muda(e, 'anda');
        }
        break;
      case 'rende':
        if (e.t > 1.3 && e.noChao) muda(e, 'venia');
        break;
      case 'venia':
        q = 0;
        if (e.t > 1.0) { muda(e, 'vai'); e.dir = e.x < camX + vw() / 2 ? -1 : 1; }
        break;
      case 'vai':
        q = e.dir * 210;
        e.passo += dt * 8;
        if (Math.abs(e.x - (camX + vw() / 2)) > vw() / 2 + 140) e.estado = 'fora';
        break;
    }
    if (q !== null) e.vx += (q - e.vx) * Math.min(1, dt * (e.noChao ? 8 : 2));
    else if (e.noChao && e.salta <= 0) e.vx *= Math.pow(0.02, dt);
    if (e.estado === 'tonto' || e.estado === 'rende') e.vx *= Math.pow(0.1, dt);
    e.x += e.vx * dt;
    e.passo += Math.abs(e.vx) * dt / 22;
    fisica(e, dt);
    if (e.noChao && e.salta > 0 && e.salta < 0.7) e.salta = 0;
    if (arena && ativo(e) && e.estado !== 'entra') { const L = limites(); e.x = clamp(e.x, L.x0, L.x1); }
    // não ficam em cima do ninja
    if (ativo(e) && !nj.veic && Math.abs(nj.x - e.x) < 26 && Math.abs(nj.y - e.y) < 40 && e.salta <= 0 && e.estado !== 'cai') e.x -= sgn(nj.x - e.x) * 120 * dt;
  }

  function atiraEstrela(e) {
    const f = Math.sqrt(forte());
    const v = DIF.ESTRELA_V * f;
    const x0 = e.x + e.dir * 22, y0 = e.y - 66;
    const tt = Math.abs(nj.x - x0) / v;
    const tx = nj.x + nj.vx * tt * 0.5, ty = (nj.veic ? nj.veic.y - 50 : nj.y - 52);
    const a = Math.atan2(ty - y0, tx - x0);
    tiros.push({ tipo: 'estrela', x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, r: 10, t: 0, life: 2.2, quem: e.tipo });
  }

  /* ---------- as carrinhas dos maus ---------- */
  function atualizaCarrinhaMa(e, dt) {
    e.t += dt;
    const f = forte();
    const dx = nj.x - e.x, adx = Math.abs(dx);
    const lado = e.x < nj.x ? -1 : 1;
    const vel = DIF.VEL_MAU.carrinhaMa * Math.min(1.3, f);
    let q = 0;
    e.roda = (e.roda || 0) + e.vx * dt / 16;
    switch (e.estado) {
      case 'entra':
        e.dir = -1; q = -vel;
        if (!arena || e.x < arena.x1 - 90) muda(e, 'anda');
        break;
      case 'espera':
        if (nj.descansa <= 0) { muda(e, 'anda'); e.cd = 1.2; break; }
        q = clamp((nj.x + lado * 480 - e.x) * 2, -vel, vel);
        break;
      case 'anda': {
        e.dir = sgn(dx);
        e.cd -= dt;
        const L = limites();
        const alvoX = clamp(nj.x + lado * 430, L.x0 + 60, L.x1 - 60);
        q = clamp((alvoX - e.x) * 2.5, -vel, vel);
        if (e.cd <= 0 && nj.descansa <= 0) muda(e, Math.random() < DIF.INVESTE_P ? 'aviso' : 'atira');
        break;
      }
      case 'atira':
        if (!e.acertou && e.t > 0.25) { e.acertou = true; atiraBarril(e.x, e.y - 96, nj.x + nj.vx * 0.5, e.tipo); sfx('canhao'); }
        if (e.t > 0.6) { muda(e, 'anda'); e.cd = rnd(DIF.CARRINHA_MA_CD[0], DIF.CARRINHA_MA_CD[1]) / f; }
        break;
      case 'aviso':
        e.dir = sgn(dx);
        if (e.t < 0.05 || (e.t > 0.35 && e.t - dt <= 0.35)) sfx('beep');
        if (e.t >= DIF.INVESTIDA_AVISO) { muda(e, 'investe'); e.partida = e.x; e.alvoD = adx + 300; sfx('vroom'); }
        break;
      case 'investe': {
        q = e.dir * DIF.INVESTIDA_V * Math.sqrt(f);
        e.vx = q;
        const b = { x0: e.x - 75, x1: e.x + 75, y0: e.y - 70, y1: e.y };
        if (!e.acertou && sobre(b, caixaNj())) { e.acertou = true; magoa(e.x, 'carrinhaMa'); }
        const L = limites();
        if (Math.abs(e.x - e.partida) > Math.max(500, e.alvoD) || e.x < L.x0 + 80 || e.x > L.x1 - 80) {
          muda(e, 'anda'); e.cd = rnd(1.4, 2.2) / f;
        }
        break;
      }
    }
    if (e.estado !== 'investe') e.vx += (q - e.vx) * Math.min(1, dt * 4);
    e.x += e.vx * dt;
    fisica(e, dt, true);
    if (arena && e.estado !== 'entra') { const L = limites(); e.x = clamp(e.x, L.x0 + 60, L.x1 - 60); }
  }
  function atiraBarril(x0, y0, tx, quem) {
    const Tt = DIF.BARRIL_T, g = DIF.BARRIL_G;
    const vx = (tx - x0) / Tt, vy = (0 - 14 - y0 - 0.5 * g * Tt * Tt) / Tt;
    tiros.push({ tipo: 'barril', x: x0, y: y0, vx: vx, vy: vy, g: g, r: 16, t: 0, life: 3, rot: 0, quem: quem || 'barril' });
  }
  function desmontaCarrinhaMa(e) {
    e.estado = 'fora';
    stats.rendidos++; stats.carrinhasGanhas++;
    estrelas(2); sfx('quebra'); abana(0.3);
    // o robô que conduzia salta cá para fora, faz uma vénia e vai-se embora
    const r = mauNovo('robo', e.x, -60);
    r.vy = -700; r.noChao = false; r.dir = sgn(nj.x - e.x);
    muda(r, 'rende'); r.hp = 0;
    ents.push(r);
    texto('A carrinha vai ser nossa!', e.x, -170, '#ffe066');
    montagem(e.x, '#5a189a', '#d62828', function (x) {
      const v = veicNovo('carrinha', x, true);
      v.dir = 1; v.energia = Math.ceil(v.max * DIF.GANHA_ENERGIA);
      veics.push(v);
      sfx('monta'); texto('É nossa! 🚪', x, -140, '#ffe066');
      if (!dicas.ganhou) { dicas.ganhou = true; diz('A carrinha dos maus ficou nossa! Entra nela!'); }
    });
  }
  // peças de Lego que saltam e voltam a montar-se (de outra cor)
  function montagem(x, cor0, cor1, fim, dur) {
    const pecas = [];
    for (let i = 0; i < 14; i++) {
      pecas.push({ ox: -66 + (i % 7) * 22, oy: -30 - Math.floor(i / 7) * 28, tx: rnd(-200, 200), ty: rnd(-260, -80), r: rnd(-3, 3), w: 22, h: 14 });
    }
    montagens.push({ x: x, pecas: pecas, t: 0, dur: dur || 1.8, cor0: cor0, cor1: cor1, fim: fim });
  }
  function atualizaMontagens(dt) {
    for (const m of montagens) {
      m.t += dt;
      if (m.t >= m.dur && !m.feito) { m.feito = true; if (m.fim) m.fim(m.x); }
    }
    montagens = montagens.filter(function (m) { return !m.feito; });
  }

  /* =====================================================================
     OS CHEFES
     ===================================================================== */
  function atualizaChefe(e, dt) {
    e.t += dt;
    const C = e.C, f = forte();
    const dx = nj.x - e.x, adx = Math.abs(dx);
    const L = limites();
    if (nj.descansa > 0 && ativo(e) && e.estado !== 'espera' && e.estado !== 'entra' && e.estado !== 'desmontado') muda(e, 'espera');
    if (C.voa) return atualizaDragao(e, dt, dx, adx, L, f);
    if (C.veiculo) return atualizaCamiao(e, dt, dx, adx, L, f);
    const vel = C.vel * Math.min(1.3, f);
    let q = 0;
    switch (e.estado) {
      case 'entra':
        e.dir = -1; q = -vel;
        if (!arena || e.x < arena.x1 - 120) muda(e, 'anda');
        break;
      case 'espera': {
        if (nj.descansa <= 0) { muda(e, 'anda'); e.cd = 1; break; }
        const lado = e.x < nj.x ? -1 : 1;
        q = clamp((nj.x + lado * 420 - e.x) * 2, -vel, vel);
        break;
      }
      case 'anda': {
        e.dir = sgn(dx);
        e.cd -= dt;
        const prox = C.ataques[e.ai % C.ataques.length];
        const quer = prox === 'golpe' && e.cd < 0.6 ? C.alcance * 0.75 : 260;
        const lado = e.x < nj.x ? -1 : 1;
        const alvoX = clamp(nj.x + lado * quer, L.x0 + 40, L.x1 - 40);
        q = Math.abs(alvoX - e.x) > 10 ? clamp((alvoX - e.x) * 3, -vel, vel) : 0;
        if (e.cd <= 0 && nj.descansa <= 0) {
          if (prox === 'golpe' && adx > C.alcance + 30 && e.t < 3) break;
          e.ai++; e.atq = prox; muda(e, 'aviso');
          e.avisoT = { golpe: DIF.CHEFE_AVISO, investida: 0.8, onda: 0.5, estrelas: 0.45, osso: 0.45 }[prox] / Math.min(1.3, Math.sqrt(f));
          if (prox === 'investida' || prox === 'onda') sfx('roar');
        }
        break;
      }
      case 'defende':
        if (e.t >= 0.7) { muda(e, 'anda'); e.cd = Math.min(e.cd, 0.3); }
        break;
      case 'aviso':
        if (e.t < e.avisoT - 0.15) e.dir = sgn(dx);
        if (e.t >= e.avisoT) {
          if (e.atq === 'golpe') { muda(e, 'golpe'); sfx('ninja'); }
          else if (e.atq === 'investida') { muda(e, 'investe'); e.partida = e.x; e.vx = e.dir * DIF.INVESTIDA_V * 1.15 * Math.sqrt(f); sfx('whoosh'); }
          else if (e.atq === 'onda') { muda(e, 'salta'); e.vy = -760; e.noChao = false; }
          else if (e.atq === 'estrelas') {
            for (let k = -1; k <= 1; k++) { atiraEstrela(e); const s = tiros[tiros.length - 1]; s.y -= 40 * e.k; rodaVel(s, k * 0.16); s.quem = 'chefe'; }
            sfx('arco'); muda(e, 'recupera');
          } else if (e.atq === 'osso') {
            const v = 540 * Math.sqrt(f);
            tiros.push({ tipo: 'osso', x: e.x + e.dir * 40, y: -72, vx: e.dir * v, vy: 0, g: 0, r: 16, t: 0, life: 2.6, volta: 0.95, dono: e, quem: 'chefe', rot: 0 });
            sfx('whoosh'); muda(e, 'recupera');
          }
        }
        break;
      case 'golpe': {
        const n = C.golpes;
        const janelas = n === 2 ? [[0, 0.2], [0.42, 0.62]] : [[0, 0.22]];
        const alc = C.alcance + 20;
        janelas.forEach(function (j, i) {
          if (e.t >= j[0] && e.t <= j[1] && !(e.acertouJ && e.acertouJ[i])) {
            const b = { x0: e.dir > 0 ? e.x : e.x - alc, x1: e.dir > 0 ? e.x + alc : e.x, y0: e.y - 74 * DIF.ESC * e.k, y1: e.y + 6 };
            if (sobre(b, caixaNj())) { e.acertouJ = e.acertouJ || []; e.acertouJ[i] = true; magoa(e.x, 'chefe'); }
          }
          if (i === 1 && e.t >= j[0] && e.t - dt < j[0]) sfx('ninja');
        });
        if (e.t >= janelas[janelas.length - 1][1] + 0.05) { e.acertouJ = null; muda(e, 'recupera'); }
        break;
      }
      case 'investe': {
        const b = caixa(e);
        if (!e.acertou && sobre(b, caixaNj())) { e.acertou = true; magoa(e.x, 'chefe'); }
        if (Math.abs(e.x - e.partida) > 760 || e.x < L.x0 + 40 || e.x > L.x1 - 40) { e.vx = 0; muda(e, 'cansado'); sfx('boing'); }
        break;
      }
      case 'salta':
        if (e.noChao && e.t > 0.15) {
          for (const d of [-1, 1]) ondasCh.push({ x: e.x + d * 40, dir: d, v: DIF.ONDA_V * Math.sqrt(f), h: 46, t: 0, acertou: false });
          sfx('smash'); abana(0.5);
          muda(e, 'recupera');
        }
        break;
      case 'recupera':
        if (e.t >= 0.75) { muda(e, 'anda'); e.cd = rnd(0.5, 1.1) / f; }
        break;
      case 'cansado':
        if (e.t >= DIF.CHEFE_CANSADO) { muda(e, 'anda'); e.cd = 0.5; }
        break;
      case 'desmontado':
        if (e.t >= 1.6) { muda(e, 'anda'); e.cd = 0.3; sfx('monta'); texto('Montei-me outra vez!', e.x, caixa(e).y0 - 20, '#fff'); }
        break;
      case 'rende':
        if (e.t > 2) muda(e, 'amigo');
        break;
      case 'amigo':
        e.dir = sgn(dx);
        break;
    }
    if (e.estado !== 'investe') e.vx += (q - e.vx) * Math.min(1, dt * 5);
    e.x += e.vx * dt;
    fisica(e, dt, true);
    if (ativo(e) && e.estado !== 'entra') e.x = clamp(e.x, L.x0, L.x1);
  }
  function rodaVel(s, a) {
    const c = Math.cos(a), sn = Math.sin(a);
    const vx = s.vx * c - s.vy * sn, vy = s.vx * sn + s.vy * c;
    s.vx = vx; s.vy = vy;
  }

  function atualizaCamiao(e, dt, dx, adx, L, f) {
    const vel = e.C.vel * Math.min(1.3, f);
    let q = 0;
    e.roda = (e.roda || 0) + e.vx * dt / 22;
    switch (e.estado) {
      case 'entra': e.dir = -1; q = -vel; if (!arena || e.x < arena.x1 - 180) muda(e, 'anda'); break;
      case 'espera': {
        if (nj.descansa <= 0) { muda(e, 'anda'); e.cd = 1; break; }
        const lado = e.x < nj.x ? -1 : 1;
        q = clamp((nj.x + lado * 480 - e.x) * 2, -vel, vel);
        break;
      }
      case 'anda': {
        e.dir = sgn(dx); e.cd -= dt;
        const lado = e.x < nj.x ? -1 : 1;
        const alvoX = clamp(nj.x + lado * 460, L.x0 + 140, L.x1 - 140);
        q = clamp((alvoX - e.x) * 2.5, -vel, vel);
        if (e.cd <= 0 && nj.descansa <= 0) {
          e.atq = e.C.ataques[e.ai % e.C.ataques.length]; e.ai++;
          muda(e, 'aviso'); e.avisoT = e.atq === 'carga' ? 0.9 : 0.4;
        }
        break;
      }
      case 'aviso':
        e.dir = sgn(dx);
        if (e.atq === 'carga' && (e.t < 0.05 || (e.t > 0.45 && e.t - dt <= 0.45))) sfx('beep');
        if (e.t >= e.avisoT) {
          if (e.atq === 'carga') { muda(e, 'investe'); e.partida = e.x; sfx('vroom'); }
          else { muda(e, 'barris'); e.n = 0; }
        }
        break;
      case 'barris':
        if (e.t >= e.n * 0.22 && e.n < 3) {
          const off = [0, -150, 150][e.n];
          atiraBarril(e.x + e.dir * 40, -160, nj.x + off + nj.vx * 0.4, 'chefe');
          e.n++; sfx('canhao');
        }
        if (e.t > 0.9) { muda(e, 'anda'); e.cd = rnd(0.9, 1.5) / f; }
        break;
      case 'investe': {
        e.vx = e.dir * DIF.INVESTIDA_V * 1.1 * Math.sqrt(f);
        const b = { x0: e.x - 135, x1: e.x + 135, y0: e.y - 118, y1: e.y };
        if (!e.acertou && sobre(b, caixaNj())) { e.acertou = true; magoa(e.x, 'chefe'); }
        if ((e.dir > 0 && e.x > L.x1 - 150) || (e.dir < 0 && e.x < L.x0 + 150)) { e.vx = 0; muda(e, 'cansado'); sfx('boing'); abana(0.3); }
        break;
      }
      case 'cansado': if (e.t >= 1.5) { muda(e, 'anda'); e.cd = 0.6; } break;
      case 'rende': if (e.t > 2) muda(e, 'amigo'); break;
    }
    if (e.estado !== 'investe') e.vx += (q - e.vx) * Math.min(1, dt * 4);
    e.x += e.vx * dt;
    fisica(e, dt, true);
    if (ativo(e) && e.estado !== 'entra') e.x = clamp(e.x, L.x0 + 130, L.x1 - 130);
  }

  function atualizaDragao(e, dt, dx, adx, L, f) {
    const vel = e.C.vel * Math.min(1.3, f);
    const alto = -270 + Math.sin(e.t * 2) * 14;
    let qx = 0, qy = (alto - e.y) * 3;
    switch (e.estado) {
      case 'entra': if (Math.abs(e.y - alto) < 30) muda(e, 'anda'); break;
      case 'espera': {
        if (nj.descansa <= 0) { muda(e, 'anda'); e.cd = 1; break; }
        const lado = e.x < nj.x ? -1 : 1;
        qx = clamp((nj.x + lado * 420 - e.x) * 2, -vel, vel);
        break;
      }
      case 'anda': {
        e.dir = sgn(dx); e.cd -= dt;
        const alvoX = clamp(nj.x + e.lado * 230, L.x0 + 100, L.x1 - 100);
        qx = clamp((alvoX - e.x) * 2, -vel, vel);
        if (e.cd <= 0 && nj.descansa <= 0) {
          e.atq = e.C.ataques[e.ai % e.C.ataques.length]; e.ai++;
          muda(e, 'aviso'); e.avisoT = e.atq === 'mergulho' ? 0.9 : 0.55; e.alvoX = nj.x;
          if (e.atq === 'mergulho') sfx('roar');
        }
        break;
      }
      case 'aviso':
        e.dir = sgn(dx);
        if (e.atq === 'mergulho') {
          if (e.t < e.avisoT - 0.3) e.alvoX = nj.x;
          qx = clamp((e.alvoX - e.dir * 160 - e.x) * 3, -vel * 1.4, vel * 1.4);
        }
        if (e.t >= e.avisoT) {
          if (e.atq === 'tijolos') {
            const v = 470 * Math.sqrt(f);
            const tx = nj.x, ty = nj.veic ? -50 : nj.y - 50;
            const a0 = Math.atan2(ty - (e.y + 10), tx - (e.x + e.dir * 90));
            for (let k = -2; k <= 2; k++) {
              const a = a0 + k * 0.17;
              tiros.push({ tipo: 'tijolo', x: e.x + e.dir * 90, y: e.y + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, r: 10, t: 0, life: 2.4, cor: escolhe(['#e63946', '#ffd166', '#4cc9f0', '#8ac926']), rot: 0, quem: 'chefe' });
            }
            sfx('zap'); muda(e, 'recupera');
          } else { muda(e, 'mergulha'); e.de = { x: e.x, y: e.y }; sfx('whoosh'); }
        }
        break;
      case 'mergulha': {
        const p = Math.min(1, e.t / 0.42);
        e.x = lerp(e.de.x, e.alvoX, p); e.y = lerp(e.de.y, -55, p * p);
        qx = 0; qy = 0; e.vx = 0;
        const b = caixa(e);
        if (!e.acertou && sobre(b, caixaNj())) { e.acertou = true; magoa(e.x, 'chefe'); }
        if (p >= 1) {
          for (const d of [-1, 1]) ondasCh.push({ x: e.x + d * 70, dir: d, v: DIF.ONDA_V * 0.85, h: 38, t: 0, acertou: false });
          sfx('smash'); abana(0.5); muda(e, 'cansado');
        }
        break;
      }
      case 'cansado':
        qx = 0; qy = 0; e.y = -55;
        if (e.t >= DIF.DRAGAO_CHAO) { muda(e, 'sobe'); e.lado = -e.lado; }
        break;
      case 'sobe':
        if (Math.abs(e.y - alto) < 20 || e.t > 1.2) { muda(e, 'anda'); e.cd = rnd(0.6, 1.1) / f; }
        qy = (alto - e.y) * 4;
        break;
      case 'recupera':
        if (e.t >= 0.6) { muda(e, 'anda'); e.cd = rnd(0.8, 1.3) / f; e.lado = Math.random() < 0.5 ? -1 : 1; }
        break;
      case 'rende':
        qy = (-55 - e.y) * 3;
        if (e.t > 2) muda(e, 'amigo');
        break;
      case 'amigo':
        qy = (-55 - e.y) * 3; e.dir = sgn(dx);
        break;
    }
    if (e.estado !== 'mergulha' && e.estado !== 'cansado') {
      e.vx += (qx - e.vx) * Math.min(1, dt * 4);
      e.x += e.vx * dt; e.y += qy * dt;
    }
    e.x = clamp(e.x, L.x0 + 60, L.x1 - 60);
  }

  function golpeiaChefe(e, dano, dirKB, kbX, forteG, origemX) {
    if (['desmontado', 'entra'].indexOf(e.estado) >= 0) { faiscas(e.x, caixa(e).y0 + 40, 4, '#ffffff'); return 'nada'; }
    const frente = sgn(origemX - e.x) === e.dir;
    if (!forteG && frente && e.C.bloq > 0) {
      let bloq = e.estado === 'defende';
      if (!bloq && e.estado === 'anda' && Math.random() < e.C.bloq) { bloq = true; muda(e, 'defende'); }
      if (bloq) { bloqueado(e); return 'bloq'; }
    }
    e.hp -= dano; e.pisca = 0.16;
    faiscas((e.x + nj.x) / 2, (caixa(e).y0 + caixa(e).y1) / 2, 8, '#ffffff');
    sfx('kick');
    if (e.hp <= 0) { rendeChefe(e, dirKB); return 'ok'; }
    if (e.limiares.length && e.hp / e.max <= e.limiares[0]) {
      e.limiares.shift();
      muda(e, 'desmontado');
      e.partesD = {};
      for (const n of ['cabeca', 'tronco', 'bracoF', 'bracoT', 'pernas']) e.partesD[n] = { tx: rnd(-40, 40), ty: rnd(0, 40), tr: rnd(-2, 2) };
      sfx('desmonta'); texto('Ups! Desmontei-me!', e.x, -260, '#fff');
    }
    return 'ok';
  }
  function rendeChefe(e, dirKB) {
    muda(e, 'rende');
    e.vx = 0;
    stats.rendidos++;
    estrelas(5); sfx('tada'); abana(0.4);
    if (!e.C.voa && !e.C.veiculo) { espadaVoa(e.x, -150, dirKB); if (e.sub !== 'esqueleto') espadaVoa(e.x, -150, -dirKB); }
    if (e.C.veiculo) {
      const r = mauNovo('robo', e.x, -120);
      r.vy = -800; r.noChao = false; muda(r, 'rende'); r.hp = 0; ents.push(r);
    }
    tiros = tiros.filter(function (s) { return s.nossa; }); ondasCh = [];
    banner('⭐ ' + cap(e.C.nome) + ' ficou nosso amigo!', 3000);
    diz(escolhe(['Conseguimos! ', 'Boa! ']) + cap(e.C.nome) + ' agora é nosso amigo!', true);
    // os que ainda estavam a lutar rendem-se também
    for (const o of ents) if (o !== e && ativo(o)) { if (o.tipo === 'carrinhaMa') desmontaCarrinhaMa(o); else rende(o, sgn(o.x - nj.x)); }
    fila = [];
    setTimeoutJogo(2.6, terraConquistada);
  }
  let agendado = null;
  function setTimeoutJogo(s, fn) { agendado = { t: s, fn: fn }; }

  function terraConquistada() {
    tempos[terra] = +tTerra.toFixed(1);
    estrelas(3);
    arena = null;
    if (nj.veic) saiVeic(true);
    if (terra === TERRAS.length - 1) {
      fase = 'festa'; faseT = 0;
      banner('🏆 GANHASTE! O Ninja Vermelho conseguiu! 🥷', 6000);
      diz('Ganhámos! Os maus agora são todos nossos amigos! És o Ninja Vermelho!', true);
      estrelas(20); sfx('tada');
      return;
    }
    fase = 'passa'; faseT = 0;
    banner('⭐ ' + T().nome + ': conseguimos! ▶', 2400);
    sfx('whoosh');
  }

  /* =====================================================================
     OS VEÍCULOS
     ===================================================================== */
  function veicPerto() {
    if (nj.veic || nj.y < -40) return null;
    let melhor = null, md = 1e9;
    for (const v of veics) {
      if (v.estado !== 'parado' || v.y < -10) continue;
      const d = Math.abs(v.x - nj.x);
      if (d < PV(v).meia + 34 && d < md) { md = d; melhor = v; }
    }
    return melhor;
  }
  function entraVeic(v) {
    nj.veic = v; v.estado = 'conduz'; v.dir = nj.dir;
    nj.atk = null; nj.giro = 0; nj.ultEntra = 0.3;
    stats.entradas++;
    sfx('door'); sfx('vroom');
    if (!dicas['v' + v.tipo]) {
      dicas['v' + v.tipo] = true;
      diz(v.tipo === 'mota' ? 'Uma mota ninja! Vai muito depressa!' : 'Entrámos na carrinha! A espada lança estrelas e o giro é a buzina!', true);
    }
  }
  function saiVeic(calado) {
    const v = nj.veic;
    if (!v) return;
    nj.veic = null; v.estado = 'parado'; v.vx = 0;
    nj.x = v.x; nj.y = Math.min(0, v.y - 10); nj.vy = -520; nj.noChao = false; nj.inv = Math.max(nj.inv, 0.5); nj.ultEntra = 0.4;
    if (!calado) sfx('door');
  }
  function desmontaVeic(v) {
    v.estado = 'fora';
    stats.veicPerdidos++;
    pecasDe(v.x, v.y - 50, v.tipo === 'mota' ? ['#d62828', '#212529', '#adb5bd'] : ['#d62828', '#ffffff', '#212529', '#8ecae6'], 14);
    sfx('quebra'); sfx('desmonta'); abana(0.4);
    nj.veic = null;
    nj.x = v.x; nj.y = Math.min(0, v.y - 20); nj.vy = -780; nj.noChao = false; nj.inv = 1.6; nj.ultEntra = 0.6;
    texto('A ' + (v.tipo === 'mota' ? 'mota' : 'carrinha') + ' desmontou-se!', v.x, -170, '#ffd166');
    dicas.desm = (dicas.desm || 0) + 1;
    if (dicas.desm <= 2 || Math.random() < 0.15) diz('Ups! Desmontou-se! Salta cá para fora!');
    veics = veics.filter(function (o) { return o !== v; });
  }

  function atualizaVeics(dt, inp) {
    if (agendado) { agendado.t -= dt; if (agendado.t <= 0) { const fn = agendado.fn; agendado = null; fn(); return; } }
    const L = limites();
    for (const v of veics) {
      v.pisca = Math.max(0, v.pisca - dt); v.brilho = Math.max(0, v.brilho - dt);
      v.cd = Math.max(0, v.cd - dt); v.buzinaCd = Math.max(0, v.buzinaCd - dt);
      if (v.estado === 'conduz' && nj.veic === v) conduz(v, dt, inp, L);
      else {
        v.vx *= Math.pow(0.05, dt);
        v.x += v.vx * dt;
        fisica(v, dt, true);
      }
      v.roda += v.vx * dt / 16;
    }
  }
  function conduz(v, dt, inp, L) {
    const P = PV(v);
    if (inp.porta && nj.ultEntra <= 0) { saiVeic(); return; }
    const ax = clamp(inp.ax || 0, -1, 1);
    if (Math.abs(ax) > 0.2) { v.vx += ax * DIF.ACEL * dt * (sgn(ax) !== sgn(v.vx) ? 2 : 1); v.dir = ax > 0 ? 1 : -1; }
    else v.vx *= Math.pow(0.12, dt);
    v.vx = clamp(v.vx, -P.vel, P.vel);
    const x0 = v.x;
    v.x += v.vx * dt;
    if (v.x < L.x0 + P.meia * 0.5) { v.x = L.x0 + P.meia * 0.5; v.vx = 0; }
    if (v.x > L.x1 - P.meia * 0.5) { v.x = L.x1 - P.meia * 0.5; v.vx = 0; }
    // as lombas fazem saltar sozinho
    if (v.noChao && Math.abs(v.vx) > DIF.LOMBA_V) {
      for (const l of lombas) if ((x0 - l.x) * (v.x - l.x) <= 0) { v.vy = -Math.abs(v.vx) * 0.85; v.noChao = false; l.t = 0.4; sfx('boing'); break; }
    }
    if (inp.salta && v.noChao) { v.vy = -P.salto; v.noChao = false; sfx('hop'); }
    fisica(v, dt, true);
    nj.x = v.x; nj.y = v.y; nj.dir = v.dir; nj.vx = v.vx; nj.noChao = v.noChao;
    // estrelas ninja do tejadilho
    if ((inp.golpe || inp.segura) && v.cd <= 0) {
      v.cd = P.cd;
      const alvo = alvoAFrente(v);
      const x0s = v.x + v.dir * (v.tipo === 'mota' ? 30 : 20), y0s = v.y - P.alt - 6;
      let a = v.dir > 0 ? 0 : Math.PI;
      if (alvo) { const b = caixa(alvo); a = Math.atan2((b.y0 + b.y1) / 2 - y0s, (b.x0 + b.x1) / 2 - x0s); }
      const leque = P.leque;
      for (const k of leque) {
        const aa = a + k;
        tiros.push({ tipo: 'estrelaN', nossa: true, x: x0s, y: y0s, vx: Math.cos(aa) * DIF.ESTRELA_NOSSA_V, vy: Math.sin(aa) * DIF.ESTRELA_NOSSA_V, g: 0, r: 10, t: 0, life: 1.1, id: atkSeq++ });
      }
      sfx('pew'); stats.golpes++;
    }
    // a buzina: atira ao ar os maus que estão à frente
    if (inp.giro && v.buzinaCd <= 0) {
      v.buzinaCd = DIF.BUZINA_CD;
      sfx('horn'); abana(0.15);
      const id = atkSeq++;
      for (const e of ents) {
        if (!ativo(e)) continue;
        const rel = (e.x - v.x) * v.dir;
        if (rel > -60 && rel < DIF.BUZINA_R + P.meia && Math.abs(caixa(e).y1 - v.y) < 200) golpeia(e, 1, v.dir, 320, 650, true, id, v.x);
      }
      parts.push({ tipo: 'onda', x: v.x + v.dir * P.meia, y: v.y - P.alt * 0.6, t: 0, life: 0.5, dir: v.dir });
    }
    // passar por cima deles depressa empurra-os
    if (Math.abs(v.vx) > DIF.ATROPELA_V) {
      const bv = { x0: v.x - P.meia, x1: v.x + P.meia, y0: v.y - P.alt, y1: v.y };
      for (const e of ents) {
        if (!ativo(e) || e.atropT > 0 || (e.chefe && e.C.voa && e.estado !== 'cansado')) continue;
        if (sobre(bv, caixa(e)) && sgn(e.x - v.x) === sgn(v.vx)) {
          e.atropT = 0.7;
          golpeia(e, DIF.ATROPELA_DANO, sgn(v.vx), 380, 520, true, atkSeq++, v.x);
          if (e.chefe || e.tipo === 'carrinhaMa') { v.vx = -v.vx * 0.4; v.energia -= 1; v.pisca = 0.3; if (v.energia <= 0) { desmontaVeic(v); return; } }
        }
      }
    }
  }
  function alvoAFrente(v) {
    let melhor = null, md = 1e9;
    for (const e of ents) {
      if (!ativo(e)) continue;
      const rel = (e.x - v.x) * v.dir;
      if (rel < 20 || rel > 900) continue;
      const b = caixa(e), dy = (b.y0 + b.y1) / 2 - (v.y - 80);
      if (Math.abs(dy) > rel * 0.8 + 60) continue;
      if (rel < md) { md = rel; melhor = e; }
    }
    return melhor;
  }

  /* =====================================================================
     TIROS, ONDAS NO CHÃO, PEÇAS, CORAÇÕES
     ===================================================================== */
  function atualizaTiros(dt) {
    const L = limites();
    for (const s of tiros) {
      if (s.fim) continue;
      s.t += dt;
      s.vy += (s.g || 0) * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.rot = (s.rot || 0) + dt * (s.tipo === 'barril' ? 6 : 16) * sgn(s.vx);
      if (s.tipo === 'osso' && !s.voltou && s.t > s.volta) { s.voltou = true; s.vx = -s.vx; s.acertou = false; }
      if (s.nossa) {
        for (const e of ents) {
          if (!ativo(e) || e.ultGolpe === s.id) continue;
          if (ponto(caixa(e), s.x, s.y, s.r * 0.7)) {
            const r = golpeia(e, 1, sgn(s.vx), 90, 0, false, s.id, s.x - sgn(s.vx) * 60);
            s.fim = true;
            if (r === 'bloq') faiscas(s.x, s.y, 5, '#ffd166');
            break;
          }
        }
      } else if (!s.acertou && ponto(caixaNj(), s.x, s.y, s.r * 0.75)) {
        s.acertou = true;
        if (magoa(s.x, s.quem)) s.fim = s.tipo !== 'osso';
      }
      if (s.g && s.y >= -2) {
        s.fim = true;
        if (s.tipo === 'barril') { pecasDe(s.x, -10, ['#8d5524', '#b07d4f', '#6f4518'], 6); sfx('quebra'); }
        else faiscas(s.x, -4, 4, s.cor || '#ffffff');
      }
      if (s.t > s.life || s.x < L.x0 - 300 || s.x > L.x1 + 300 || s.y < -1200) s.fim = true;
      if (s.tipo === 'osso' && s.voltou && s.dono && Math.abs(s.x - s.dono.x) < 40) s.fim = true;
    }
    tiros = tiros.filter(function (s) { return !s.fim; });
  }
  function atualizaOndasCh(dt) {
    const L = limites();
    for (const o of ondasCh) {
      o.t += dt; o.x += o.dir * o.v * dt;
      const b = caixaNj();
      if (!o.acertou && Math.abs((b.x0 + b.x1) / 2 - o.x) < (b.x1 - b.x0) / 2 + 14 && b.y1 > -o.h) { o.acertou = true; magoa(o.x - o.dir * 40, 'onda'); }
      if (o.x < L.x0 - 40 || o.x > L.x1 + 40 || o.t > 3) o.fim = true;
    }
    ondasCh = ondasCh.filter(function (o) { return !o.fim; });
  }
  function atualizaParts(dt) {
    for (const p of parts) {
      p.t += dt;
      if (p.vx !== undefined) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      if (p.vr) p.r += p.vr * dt;
      if ((p.tipo === 'peca' || p.tipo === 'espada') && p.y > -4) { p.y = -4; p.vy *= -0.3; p.vx *= 0.6; p.vr *= 0.5; }
    }
    parts = parts.filter(function (p) { return p.t < p.life; });
    if (parts.length > 400) parts.splice(0, parts.length - 400);
  }
  function atualizaCoracoes(dt) {
    for (const h of coracoes) {
      h.t += dt; h.vy += 1200 * dt; h.y += h.vy * dt;
      if (h.y > -22) { h.y = -22; h.vy = 0; }
      const b = caixaNj();
      if (!h.fim && nj.descansa <= 0 && h.x > b.x0 - 30 && h.x < b.x1 + 30 && h.y > b.y0 - 30 && h.y < b.y1 + 10) {
        h.fim = true; nj.meios = Math.min(DIF.MEIOS, nj.meios + DIF.CORACAO_MEIOS); sfx('heart'); texto('❤️', h.x, h.y - 30);
      }
      if (h.t > 12) h.fim = true;
    }
    coracoes = coracoes.filter(function (h) { return !h.fim; });
  }

  /* =====================================================================
     O PILOTO AUTOMÁTICO: joga bem, como uma pessoa (para medir a dificuldade)
     ===================================================================== */
  function decide(chave, p) {
    const D = PI.decide;
    if (D[chave] === undefined) D[chave] = { ok: Math.random() >= DIF.PILOTO_FALHA && Math.random() < p, erro: gauss() * 0.05 };
    return D[chave];
  }
  function autopiloto(dt) {
    const inp = { ax: 0, salta: false, golpe: false, segura: false, giro: false, porta: false, desce: false };
    PI.golpeT = Math.max(0, PI.golpeT - dt);
    if (nj.descansa > 0 || nj.desmonta > 0) { PI.decide = {}; return inp; }
    for (const k in PI.decide) if (Math.random() < dt * 0.05) delete PI.decide[k];
    const b = caixaNj();
    let foge = 0, salta = false, perigo = false;
    const tSalto = 0.16;

    // 1) ondas no chão
    for (const o of ondasCh) {
      const dist = (nj.x - o.x) * o.dir - 20;
      if (dist < -10) continue;
      const D = decide('o' + o.x.toFixed(0).slice(0, 2) + o.dir + o.t.toFixed(0), 1);
      if (o.t < DIF.PILOTO_REACAO * 0.6) continue;
      if (D.ok && dist / o.v < tSalto + D.erro + 0.04) salta = true;
      perigo = true;
    }
    // 2) tiros que vêm contra nós
    for (const s of tiros) {
      if (s.nossa) continue;
      const id = s.id || (s.id = atkSeq++);
      const D = decide('t' + id, s.tipo === 'barril' ? 0.95 : 0.9);
      if (s.t < DIF.PILOTO_REACAO) continue;
      if (s.tipo === 'barril') {
        // onde vai cair?
        const a = 0.5 * s.g, bb = s.vy, cc = s.y;
        const disc = bb * bb - 4 * a * cc;
        if (disc < 0) continue;
        const tt = (-bb + Math.sqrt(disc)) / (2 * a);
        const lx = s.x + s.vx * tt;
        if (Math.abs(lx - nj.x) < 95 && D.ok) { foge = lx >= nj.x ? -1 : 1; perigo = true; }
        continue;
      }
      const rel = nj.x - s.x;
      if (rel * s.vx <= 0) continue;
      const tt = Math.abs(rel) / Math.max(1, Math.abs(s.vx));
      const yy = s.y + s.vy * tt + 0.5 * (s.g || 0) * tt * tt;
      if (tt < 0.5 && yy > b.y0 - 10 && yy < b.y1 + 10) {
        perigo = true;
        if (!D.ok) continue;
        if (!nj.veic && nj.dir === sgn(-rel) && !nj.atk && tt < 0.2 && tt > 0.06 && Math.random() < 0.5) { inp.golpe = true; PI.golpeT = DIF.PILOTO_CADENCIA; }
        else if (tt < 0.24 + D.erro) salta = true;
      }
    }
    // 3) espadas a preparar golpe contra nós
    for (const e of ents) {
      if (!ativo(e)) continue;
      const rel = nj.x - e.x, ar = Math.abs(rel);
      if (humano(e) && e.estado === 'prepara' && e.modo === 'corta' && ar < DIF.ALCANCE_MAU + 60 && e.dir === sgn(rel)) {
        const D = decide('p' + e.id + '_' + Math.floor(tempo / 3), DIF.PILOTO_ESQUIVA);
        perigo = true;
        if (D.ok && e.t > DIF.PILOTO_REACAO * 0.5) {
          // há alguém do outro lado? então salta; senão recua
          const outro = ents.some(function (o) { return o !== e && ativo(o) && humano(o) && sgn(o.x - nj.x) === sgn(rel) && Math.abs(o.x - nj.x) < 140; });
          if (outro || nj.veic) salta = true; else foge = sgn(rel);
        }
      }
      if (e.tipo === 'carrinhaMa' && (e.estado === 'investe' || e.estado === 'aviso') && e.dir === sgn(rel)) {
        const D = decide('c' + e.id + '_' + Math.floor(tempo / 2), 0.92);
        perigo = true;
        if (e.estado === 'investe' && D.ok) {
          const tt = (ar - 75) / Math.max(1, Math.abs(e.vx));
          if (tt < tSalto + 0.06 + D.erro) salta = true;
        }
      }
      if (e.chefe) {
        const C = e.C;
        if (e.estado === 'aviso' && e.atq === 'golpe' && ar < C.alcance + 90) {
          const D = decide('cg' + e.ai, DIF.PILOTO_ESQUIVA);
          perigo = true;
          if (D.ok && e.t > DIF.PILOTO_REACAO) foge = sgn(rel);
        }
        if (e.estado === 'golpe' && ar < C.alcance + 70) { perigo = true; foge = sgn(rel); }
        if ((e.estado === 'investe') && e.dir === sgn(rel)) {
          const D = decide('ci' + e.ai, 0.9);
          perigo = true;
          const meia = C.veiculo ? 135 : 30;
          const tt = (ar - meia) / Math.max(1, Math.abs(e.vx));
          if (D.ok && tt < tSalto + 0.06 + D.erro && tt > -0.1) salta = true;
        }
        if (e.estado === 'aviso' && (e.atq === 'investida' || e.atq === 'carga')) perigo = true;
        if (C.voa && (e.estado === 'aviso' && e.atq === 'mergulho' || e.estado === 'mergulha')) {
          const D = decide('cm' + e.ai, 0.9);
          perigo = true;
          if (D.ok && Math.abs(nj.x - e.alvoX) < 190) foge = nj.x >= e.alvoX ? 1 : -1;
        }
      }
    }
    if (salta) inp.salta = true;

    // 4) a conduzir
    if (nj.veic) {
      const v = nj.veic;
      const alvo = alvoMaisPerto();
      if (!alvo) { inp.ax = arena ? 0 : 1; return inp; }
      const rel = alvo.x - v.x, ar = Math.abs(rel), lado = sgn(rel);
      let ax = 0;
      const blind = alvo.tipo === 'robo' || alvo.estado === 'defende';
      if (blind && !alvo.chefe) ax = lado;                               // atropela os que se defendem
      else if (ar > 420) ax = lado;
      else if (ar < 200) ax = -lado;
      else ax = lado * 0.1;
      if (foge) ax = foge;
      inp.ax = ax;
      if (Math.abs(ax) < 0.3 && v.dir !== lado) inp.ax = lado * 0.3;
      if (v.dir === lado) inp.segura = true;
      const pertos = ents.filter(function (e) { return ativo(e) && (e.x - v.x) * v.dir > -40 && (e.x - v.x) * v.dir < DIF.BUZINA_R + 60 && Math.abs(caixa(e).y1 - v.y) < 200; });
      if (pertos.length && v.buzinaCd <= 0) inp.giro = true;
      return inp;
    }

    // 5) a pé: veículo parado aqui perto?
    let vAlvo = null;
    for (const v of veics) {
      if (v.estado !== 'parado') continue;
      const d = Math.abs(v.x - nj.x);
      if (d < (arena ? 320 : 600) && (!arena || (v.x > arena.x0 && v.x < arena.x1))) { if (!vAlvo || d < Math.abs(vAlvo.x - nj.x)) vAlvo = v; }
    }
    if (vAlvo && !perigo) {
      const d = vAlvo.x - nj.x;
      if (Math.abs(d) < PV(vAlvo).meia + 20 && nj.noChao) {
        if (nj.y < -40) inp.desce = true; else inp.porta = true;
        return inp;
      }
      inp.ax = sgn(d);
      return inp;
    }
    // corações aqui perto
    for (const h of coracoes) if (nj.meios < DIF.MEIOS - 1 && Math.abs(h.x - nj.x) < 280 && !perigo) { inp.ax = sgn(h.x - nj.x); return inp; }

    // 6) atacar
    const alvo = alvoMaisPerto();
    if (!alvo) {
      inp.ax = foge || (arena ? 0 : 1);
      return inp;
    }
    const ab = caixa(alvo);
    const ax0 = (ab.x0 + ab.x1) / 2;
    const rel = ax0 - nj.x, ar = Math.abs(rel), lado = sgn(rel);
    const meia = (ab.x1 - ab.x0) / 2;
    const perto = ents.filter(function (e) {
      if (!ativo(e)) return false;
      const bb = caixa(e);
      const cx = clamp(nj.x, bb.x0, bb.x1), cy = clamp(nj.y - 50, bb.y0, bb.y1);
      return Math.hypot(cx - nj.x, cy - (nj.y - 50)) < DIF.GIRO_R - 10;
    });
    const defende = (alvo.estado === 'defende' || (alvo.tipo === 'robo' && alvo.estado !== 'prepara' && alvo.estado !== 'ataca')) && alvo.dir === -lado;
    if (nj.giroCd <= 0 && perto.length && (perto.length >= 2 || defende || (alvo.chefe && alvo.estado !== 'desmontado'))) inp.giro = true;
    let ax = 0;
    const alcance = DIF.ALCANCE[0] * 0.8 + meia;
    const voa = alvo.chefe && alvo.C.voa && alvo.estado !== 'cansado' && alvo.estado !== 'mergulha';
    if (voa) {
      // o dragão lá em cima: salta duas vezes e dá o golpe em roda
      if (ar > 70) ax = lado;
      if (ar < 120 && !perigo) {
        if (nj.noChao) inp.salta = true;
        else if (nj.saltos === 1 && nj.vy > -200) inp.salta = true;
        else if (nj.saltos === 2 && !nj.atk && nj.vy > -300) inp.golpe = true;
      }
    } else if (defende && !alvo.chefe) {
      // salta por cima e ataca por trás
      if (nj.noChao) {
        if (ar > 125) ax = lado;
        else { ax = lado; inp.salta = true; PI.passa = alvo.id; }
      } else ax = PI.passa === alvo.id ? lado : 0;
    } else if (defende && alvo.chefe) {
      if (ar > 140) ax = lado;
      else if (nj.noChao) { ax = lado; inp.salta = true; }
      else { ax = lado; if (nj.saltos === 1 && nj.vy > -100) inp.salta = true; }
    } else {
      if (ar > alcance) ax = lado;
      else if (ar < meia + 14) ax = -lado * 0.6;
      if (nj.dir !== lado && !nj.atk) ax = lado;
      const naAltura = ab.y1 > nj.y - 120 && ab.y0 < nj.y + 10;
      if (ar < alcance + 18 && naAltura && PI.golpeT <= 0 && nj.dir === lado) { inp.golpe = true; PI.golpeT = DIF.PILOTO_CADENCIA; }
      if (!naAltura && ab.y1 < nj.y - 60 && nj.noChao && ar < 200) inp.salta = true;
      if (!naAltura && ab.y0 > nj.y + 30 && nj.plat) inp.desce = true;
    }
    if (foge) ax = foge;
    inp.ax = ax;
    return inp;
  }
  function alvoMaisPerto() {
    let melhor = null, md = 1e9;
    for (const e of ents) {
      if (!ativo(e) || e.estado === 'entra' || e.estado === 'cai' || e.estado === 'desmontado') continue;
      let d = Math.abs(e.x - nj.x) + Math.abs(caixa(e).y1 - nj.y) * 0.6;
      if (e.tipo === 'lancador') d -= 60;
      if (d < md) { md = d; melhor = e; }
    }
    return melhor;
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    if (!nj) return;
    const vs = vscale(), W = vw(), H = vh(), chao = chaoY();
    c.save(); c.scale(vs, vs);
    fundo(c, W, H, chao, t);
    c.save(); c.translate(-camX, chao);
    for (const p of plats) if (p.x1 > camX - 60 && p.x0 < camX + W + 60) desenhaPlat(c, p, t);
    for (const l of lombas) if (l.x > camX - 60 && l.x < camX + W + 60) desenhaLomba(c, l);
    if (arena) desenhaPortoes(c, t);
    if (nj.descansa > 0) dojo(c, nj.x, t);
    for (const h of coracoes) if (h.t < 9 || Math.floor(t * 8) % 2) G.gfx.heart(c, h.x, h.y + Math.sin(t * 5) * 3, 30, '#ff3b6b');
    for (const v of veics) if (v !== nj.veic) desenhaVeic(c, v, t, false);
    for (const m of montagens) desenhaMontagem(c, m);
    for (const e of ents) if (!ativo(e)) desenhaEnt(c, e, t);
    for (const e of ents) if (ativo(e)) desenhaEnt(c, e, t);
    for (const o of ondasCh) desenhaOndaCh(c, o, t);
    if (nj.veic) desenhaVeic(c, nj.veic, t, true);
    else desenhaNj(c, t);
    for (const s of tiros) desenhaTiro(c, s, t);
    desenhaParts(c);
    for (const tx of textos) {
      const a = Math.max(0, 1 - tx.age / tx.life);
      c.globalAlpha = a;
      G.gfx.label(c, tx.t, tx.x, tx.y - tx.age * 40, 24, tx.cor === '#fff' ? '#22223b' : '#c1121f', 'center');
    }
    c.globalAlpha = 1;
    c.restore();
    // setinhas nos lados quando há maus fora do ecrã
    for (const e of maus()) {
      const sx = e.x - camX;
      if (sx < -10 || sx > W + 10) {
        const esq = sx < 0, x = esq ? 30 : W - 30, y = chao - 70 + Math.sin(t * 6) * 4;
        c.fillStyle = '#c1121f'; c.beginPath();
        if (esq) { c.moveTo(x - 14, y); c.lineTo(x + 8, y - 14); c.lineTo(x + 8, y + 14); }
        else { c.moveTo(x + 14, y); c.lineTo(x - 8, y - 14); c.lineTo(x - 8, y + 14); }
        c.closePath(); c.fill();
      }
    }
    if (vamosT > 0 && !arena && fase === 'joga') G.gfx.label(c, 'Vamos! ▶', W - 150 + Math.sin(t * 6) * 8, chao - 200, 34, '#c1121f', 'center');
    if (fase === 'festa') desenhaFesta(c, W, H, t);
    c.restore();
    hud(c, t);
  };

  function rep(W, par, passo, fn) {
    const off = camX * par, i0 = Math.floor((off - 400) / passo), i1 = Math.ceil((off + W + 400) / passo);
    for (let i = i0; i <= i1; i++) fn(i * passo - off + h01(i * 7) * passo * 0.4, i);
  }
  function fundo(c, W, H, chao, t) {
    const d = T();
    const g = c.createLinearGradient(0, 0, 0, chao);
    g.addColorStop(0, d.ceu[0]); g.addColorStop(1, d.ceu[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (d.noite) {
      c.fillStyle = '#fff8e7'; c.beginPath(); c.arc(W * 0.72, H * 0.16, 36, 0, TAU); c.fill();
      for (let i = 0; i < 34; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(t * 2 + i)) + ')'; c.fillRect(h01(i) * W, h01(i + 40) * chao * 0.6, 2, 2); }
    } else {
      c.fillStyle = 'rgba(255,214,10,.9)'; c.beginPath(); c.arc(W * 0.74, H * 0.15, 34, 0, TAU); c.fill();
      for (let i = 0; i < 4; i++) {
        const x = ((i * 420 - camX * 0.08 + t * 10) % (W + 420) + W + 420) % (W + 420) - 210;
        G.gfx.cloud(c, x, H * (0.1 + h01(i) * 0.14), 0.8 + h01(i + 5) * 0.5, 0.85);
      }
    }
    // montanhas ao longe
    rep(W, 0.12, 460, function (x, i) {
      const alt = 150 + h01(i) * 140;
      c.fillStyle = d.longe;
      c.beginPath(); c.moveTo(x - 280, chao); c.lineTo(x, chao - alt); c.lineTo(x + 280, chao); c.fill();
      if (d.id === 'montanha') { c.fillStyle = '#f8f9fa'; c.beginPath(); c.moveTo(x - 60, chao - alt + 50); c.lineTo(x, chao - alt); c.lineTo(x + 60, chao - alt + 50); c.lineTo(x, chao - alt + 36); c.fill(); }
    });
    // a camada do meio
    rep(W, 0.35, d.id === 'bambu' ? 120 : 360, function (x, i) {
      const k = h01(i + 3);
      if (d.id === 'aldeia') pagode(c, x, chao - 18, 0.55 + k * 0.3, '#9d0208', 0.45);
      else if (d.id === 'bambu') bambu(c, x, chao - 16, 200 + k * 200, t + i, 0.55);
      else if (d.id === 'montanha') pinheiro(c, x, chao - 14, 0.8 + k * 0.5);
      else if (d.id === 'ponte') { c.fillStyle = 'rgba(109,89,122,.5)'; c.fillRect(x - 30, chao - 260 - k * 80, 60, 260 + k * 80); }
      else { c.fillStyle = 'rgba(36,0,70,.8)'; c.fillRect(x - 140, chao - 200 - k * 60, 280, 200 + k * 60); for (let m = 0; m < 6; m++) c.fillRect(x - 140 + m * 50, chao - 222 - k * 60, 28, 24); c.fillStyle = '#ffd60a'; c.fillRect(x - 20, chao - 150 - k * 40, 14, 20); }
    });
    // o chão
    if (d.ponte) {
      const ag = c.createLinearGradient(0, chao, 0, H);
      ag.addColorStop(0, '#4cc9f0'); ag.addColorStop(1, '#1d3557');
      c.fillStyle = ag; c.fillRect(0, chao + 10, W, H - chao);
      c.fillStyle = 'rgba(255,255,255,.35)';
      for (let i = 0; i < 14; i++) { const x = ((h01(i) * W - camX * 0.6 + t * 20) % W + W) % W; c.fillRect(x, chao + 40 + h01(i + 3) * (H - chao - 50), 30, 3); }
      c.fillStyle = d.caminho; c.fillRect(0, chao - 6, W, 22);
      c.fillStyle = 'rgba(0,0,0,.25)';
      for (let x = -(camX % 34); x < W; x += 34) c.fillRect(x, chao - 6, 3, 22);
      // os postes e as cordas
      c.strokeStyle = '#6f4518'; c.lineWidth = 4;
      for (let x = -(camX % 160); x < W + 160; x += 160) { c.fillStyle = '#6f4518'; c.fillRect(x - 5, chao - 70, 10, 70); }
      c.beginPath();
      for (let x = -(camX % 160) - 160; x < W + 160; x += 160) { c.moveTo(x, chao - 66); c.quadraticCurveTo(x + 80, chao - 40, x + 160, chao - 66); }
      c.stroke();
      c.fillStyle = '#6f4518';
      for (let x = -(camX % 160) + 80; x < W + 160; x += 160) { c.fillRect(x - 7, chao + 16, 14, H - chao); }
    } else {
      c.fillStyle = d.chao; c.fillRect(0, chao - 18, W, H - chao + 18);
      c.fillStyle = d.caminho; c.fillRect(0, chao - 6, W, 28);
      c.fillStyle = 'rgba(0,0,0,.08)';
      for (let x = -(camX % 60); x < W; x += 60) c.fillRect(x, chao + 8, 22, 5);
    }
  }
  function pagode(c, x, y, k, telhado, alfa) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.globalAlpha = alfa;
    for (let n = 0; n < 3; n++) {
      const w = 110 - n * 26, yy = -n * 62;
      c.fillStyle = '#ffe8d6'; c.fillRect(-w / 2 + 10, yy - 50, w - 20, 50);
      c.fillStyle = telhado; c.beginPath(); c.moveTo(-w / 2 - 18, yy - 44); c.quadraticCurveTo(0, yy - 76, w / 2 + 18, yy - 44); c.lineTo(w / 2 - 6, yy - 56); c.lineTo(-w / 2 + 6, yy - 56); c.closePath(); c.fill();
    }
    c.restore();
  }
  function bambu(c, x, y, alt, t, alfa) {
    c.globalAlpha = alfa;
    const o = Math.sin(t * 1.2) * 6;
    c.strokeStyle = '#52b788'; c.lineWidth = 12; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - alt / 2, x + o, y - alt); c.stroke();
    c.strokeStyle = '#2d6a4f'; c.lineWidth = 3;
    for (let k = 1; k < alt / 44; k++) { const yy = y - k * 44; c.beginPath(); c.moveTo(x - 7, yy); c.lineTo(x + 7, yy); c.stroke(); }
    c.fillStyle = '#40916c';
    c.beginPath(); c.ellipse(x + o + 16, y - alt + 8, 18, 5, -0.5, 0, TAU); c.ellipse(x + o - 14, y - alt + 20, 16, 5, 0.6, 0, TAU); c.fill();
    c.globalAlpha = 1;
  }
  function pinheiro(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = '#7f5539'; c.fillRect(-6, -26, 12, 26);
    c.fillStyle = '#2d6a4f';
    for (let n = 0; n < 3; n++) { c.beginPath(); c.moveTo(-46 + n * 9, -22 - n * 34); c.lineTo(0, -82 - n * 34); c.lineTo(46 - n * 9, -22 - n * 34); c.fill(); }
    c.fillStyle = '#f8f9fa'; c.beginPath(); c.moveTo(-14, -136); c.lineTo(0, -160); c.lineTo(14, -136); c.fill();
    c.restore();
  }

  // as plataformas: telhados, andaimes de bambu, rochas, caixotes, torres
  function desenhaPlat(c, p, t) {
    const id = T().id, w = p.x1 - p.x0;
    if (id === 'aldeia') {
      const hx0 = p.x0 + 18, hw = w - 36;
      c.fillStyle = '#fff1d6'; c.fillRect(hx0, p.y + 24, hw, -p.y - 24);
      c.fillStyle = '#6b4226';
      c.fillRect(hx0, p.y + 24, 6, -p.y - 24); c.fillRect(hx0 + hw - 6, p.y + 24, 6, -p.y - 24); c.fillRect(hx0, p.y + 24, hw, 6);
      c.fillStyle = '#7f5539'; G.gfx.rr(c, hx0 + hw / 2 - 16, -52, 32, 52, 3); c.fill();
      c.fillStyle = '#ffd166'; c.fillRect(hx0 + 18, p.y + 46, 24, 20); c.fillRect(hx0 + hw - 42, p.y + 46, 24, 20);
      c.fillStyle = '#9d0208';
      c.beginPath(); c.moveTo(p.x0 - 14, p.y + 30); c.quadraticCurveTo(p.x0 + 4, p.y + 14, p.x0 + 12, p.y); c.lineTo(p.x1 - 12, p.y); c.quadraticCurveTo(p.x1 - 4, p.y + 14, p.x1 + 14, p.y + 30); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2;
      for (let x = p.x0 + 20; x < p.x1 - 10; x += 16) { c.beginPath(); c.moveTo(x, p.y + 2); c.lineTo(x - 6, p.y + 26); c.stroke(); }
      c.fillStyle = '#6a040f'; c.fillRect(p.x0 + 8, p.y - 5, w - 16, 7);
    } else if (id === 'bambu') {
      c.fillStyle = '#52b788'; c.fillRect(p.x0 + 8, p.y, 9, -p.y); c.fillRect(p.x1 - 17, p.y, 9, -p.y);
      c.strokeStyle = '#2d6a4f'; c.lineWidth = 2;
      for (let yy = p.y + 30; yy < 0; yy += 40) { c.beginPath(); c.moveTo(p.x0 + 8, yy); c.lineTo(p.x0 + 17, yy); c.moveTo(p.x1 - 17, yy); c.lineTo(p.x1 - 8, yy); c.stroke(); }
      c.strokeStyle = 'rgba(111,69,24,.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(p.x0 + 12, p.y + 10); c.lineTo(p.x1 - 12, p.y + 60); c.moveTo(p.x1 - 12, p.y + 10); c.lineTo(p.x0 + 12, p.y + 60); c.stroke();
      c.fillStyle = '#c9a36b'; G.gfx.rr(c, p.x0, p.y - 4, w, 12, 4); c.fill();
      c.fillStyle = 'rgba(0,0,0,.15)'; for (let x = p.x0 + 14; x < p.x1; x += 14) c.fillRect(x, p.y - 4, 2, 12);
    } else if (id === 'montanha') {
      c.fillStyle = '#6c757d';
      c.beginPath(); c.moveTo(p.x0, p.y); c.lineTo(p.x1, p.y); c.lineTo(p.x1 - 24, p.y + 34); c.lineTo(p.x0 + w * 0.6, p.y + 46); c.lineTo(p.x0 + w * 0.55, 0); c.lineTo(p.x0 + w * 0.35, 0); c.lineTo(p.x0 + w * 0.3, p.y + 50); c.lineTo(p.x0 + 18, p.y + 36); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(p.x0 + w * 0.4, p.y + 18, w * 0.25, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#f8f9fa'; G.gfx.rr(c, p.x0 - 2, p.y - 5, w + 4, 9, 4); c.fill();
    } else if (id === 'ponte') {
      const n = Math.ceil(-p.y / 52);
      for (let k = 0; k < n; k++) {
        const yy = -52 * (k + 1), x0 = p.x0 + 14 + (k % 2) * 10, ww = w - 28 - (k % 2) * 20;
        c.fillStyle = '#b5835a'; c.fillRect(x0, Math.max(yy, p.y), ww, Math.min(52, yy + 52 - p.y));
        c.strokeStyle = '#7f5539'; c.lineWidth = 3; c.strokeRect(x0, Math.max(yy, p.y), ww, Math.min(52, yy + 52 - p.y));
      }
      c.fillStyle = '#7f5539'; c.fillRect(p.x0, p.y - 4, w, 10);
    } else {
      c.fillStyle = '#adb5bd'; c.fillRect(p.x0 + 10, p.y, w - 20, -p.y);
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2;
      for (let yy = p.y + 22; yy < 0; yy += 22) { c.beginPath(); c.moveTo(p.x0 + 10, yy); c.lineTo(p.x1 - 10, yy); c.stroke(); }
      c.fillStyle = '#6c757d'; c.fillRect(p.x0, p.y - 4, w, 10);
      c.fillStyle = '#ffd60a'; c.fillRect(p.x0 + w / 2 - 8, p.y + 30, 16, 22);
      c.fillStyle = '#c1121f'; c.fillRect(p.x0 + 16, p.y + 14, 4, 40); c.beginPath(); c.moveTo(p.x0 + 20, p.y + 14); c.lineTo(p.x0 + 42, p.y + 22); c.lineTo(p.x0 + 20, p.y + 30); c.fill();
    }
  }
  function desenhaLomba(c, l) {
    c.fillStyle = '#e9c46a'; c.beginPath(); c.ellipse(l.x, 0, 42, 13, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#212529';
    for (let k = -2; k <= 2; k++) c.fillRect(l.x + k * 16 - 4, -9 + Math.abs(k) * 3, 8, 5);
  }
  function desenhaPortoes(c, t) {
    for (const px of [arena.x0, arena.x1]) {
      c.globalAlpha = 0.85;
      c.fillStyle = '#9d0208'; c.fillRect(px - 36, -170, 10, 170); c.fillRect(px + 26, -170, 10, 170);
      c.fillRect(px - 52, -182, 104, 13); c.fillRect(px - 42, -150, 84, 8);
      c.fillStyle = 'rgba(255,214,10,' + (0.25 + 0.15 * Math.sin(t * 5)) + ')'; c.fillRect(px - 26, -142, 52, 142);
      c.globalAlpha = 1;
    }
  }
  function dojo(c, x, t) {
    c.save(); c.translate(x, 0);
    c.fillStyle = '#7f5539'; c.fillRect(-64, -120, 10, 120); c.fillRect(54, -120, 10, 120);
    c.fillStyle = '#fff1d6'; c.fillRect(-54, -112, 108, 112);
    c.fillStyle = '#c1121f';
    c.beginPath(); c.moveTo(-92, -112); c.quadraticCurveTo(0, -170, 92, -112); c.lineTo(70, -126); c.lineTo(-70, -126); c.closePath(); c.fill();
    c.fillStyle = '#22223b'; G.gfx.label(c, 'DOJO', 0, -84, 20, '#22223b', 'center', 'none');
    c.restore();
  }

  /* ---------- os bonecos ---------- */
  function aplica(c, partes, nome, px, py) {
    const p = partes && partes[nome];
    if (p) { c.translate(px + p.dx, py + p.dy); c.rotate(p.r); c.translate(-px, -py); }
  }
  function bonecoSimples(c, d, o) {
    const pt = o.partes;
    c.save(); aplica(c, pt, 'pernas', 0, -14);
    c.fillStyle = d.pernas; G.gfx.rr(c, -10, -26, 9, 26, 2); c.fill(); G.gfx.rr(c, 1, -26, 9, 26, 2); c.fill();
    c.restore();
    c.save(); aplica(c, pt, 'tronco', 0, -38);
    c.fillStyle = d.tronco; c.beginPath(); c.moveTo(-12, -27); c.lineTo(12, -27); c.lineTo(9, -50.5); c.lineTo(-9, -50.5); c.closePath(); c.fill();
    c.restore();
    c.save(); aplica(c, pt, 'cabeca', 0, -60);
    c.fillStyle = d.pele || AMARELO; G.gfx.rr(c, -8, -68, 16, 17, 5); c.fill();
    c.restore();
    c.save(); aplica(c, pt, 'bracoF', 9, -40);
    c.fillStyle = d.bracos; c.translate(9.2, -47); c.rotate(o.braco > 0 ? -0.2 - 1.35 * o.braco : -0.2);
    G.gfx.rr(c, -3.6, -2.5, 7.2, 19, 3.5); c.fill();
    c.restore();
  }
  function boneco(c, d, o) {
    const b = bonecoMarvel();
    if (b) b(c, d, { t: o.t, dir: 1, fase: o.passo || 0, anda: !!o.anda, braco: o.braco || 0, noAr: !!o.noAr, tonto: !!o.tonto, cima: !!o.cima, aceno: o.aceno || 0, partes: o.partes || null });
    else bonecoSimples(c, d, o);
  }
  function katana(c, x, y, ang, len, lamina) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = '#22223b'; G.gfx.rr(c, -10, -1.7, 11, 3.4, 1.2); c.fill();
    c.fillStyle = '#e9c46a'; for (let k = -8; k < 0; k += 3) c.fillRect(k, -1.7, 1.2, 3.4);
    c.fillStyle = '#e9c46a'; c.fillRect(0.6, -3.2, 2.2, 6.4);
    c.fillStyle = lamina || '#e9ecef';
    c.beginPath(); c.moveTo(2.8, -1.5); c.lineTo(len - 4, -1.9); c.quadraticCurveTo(len, -1.2, len + 0.5, 1.1); c.lineTo(2.8, 1.5); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(4, -1.4, len - 9, 0.8);
    c.restore();
  }
  function maoF(braco) {
    const a = braco > 0 ? -0.2 - 1.35 * braco : -0.2;
    return { x: 9.2 - Math.sin(a) * 18.5, y: -47 + Math.cos(a) * 18.5, a: a };
  }
  function maoT(braco) {
    const a = braco > 0 ? 0.2 - 1.35 * braco : 0.2;
    return { x: -9.2 - Math.sin(a) * 18.5, y: -47 + Math.cos(a) * 18.5, a: a };
  }
  // por trás do boneco: nó da máscara e as espadas às costas
  function atrasGuerreiro(c, d, o) {
    const pt = o.partes;
    if (d.capuz) {
      c.save(); aplica(c, pt, 'cabeca', 0, -60);
      const ond = Math.sin(o.t * 9 + (o.passo || 0)) * 3 + (o.anda ? 3 : 0);
      c.fillStyle = d.mascara;
      c.beginPath(); c.moveTo(-7, -63); c.quadraticCurveTo(-14, -65 + ond * 0.4, -21 - ond, -59 + ond); c.lineTo(-19 - ond, -55 + ond); c.quadraticCurveTo(-13, -59, -7, -59); c.fill();
      c.beginPath(); c.moveTo(-7, -61); c.quadraticCurveTo(-13, -57, -18 - ond * 0.6, -49 + ond * 0.5); c.lineTo(-15 - ond * 0.6, -47 + ond * 0.5); c.quadraticCurveTo(-11, -55, -7, -58); c.fill();
      c.restore();
    }
    if (d.bandana) {
      c.save(); aplica(c, pt, 'cabeca', 0, -60);
      c.fillStyle = d.bandana;
      c.beginPath(); c.moveTo(-7, -66); c.lineTo(-17, -70); c.lineTo(-15, -63); c.closePath(); c.fill();
      c.restore();
    }
    if (o.costas) {
      c.save(); aplica(c, pt, 'tronco', 0, -38);
      for (const [x0, a] of [[-4, -2.1], [1, -2.35]]) katana(c, x0 + 6, -32, a, 30, '#ced4da');
      c.restore();
    }
  }
  // por cima do boneco: capuz, máscara, faixa, emblema, caveira, viseira, capacete
  function frenteGuerreiro(c, d, o) {
    const pt = o.partes;
    c.save(); aplica(c, pt, 'tronco', 0, -38);
    if (d.faixa) {
      c.fillStyle = d.faixa; c.fillRect(-11.6, -31.5, 23.2, 3.6);
      c.fillRect(2, -30, 3, 7); c.fillRect(5.5, -30, 3, 5.5);
    }
    if (d.emblema) {
      c.fillStyle = d.emblema;
      c.beginPath(); c.moveTo(0, -46.5); c.lineTo(4, -42); c.lineTo(0, -37.5); c.lineTo(-4, -42); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, -42, 1.3, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(-6, -50); c.lineTo(0, -36); c.lineTo(6, -50); c.stroke();
    }
    if (d.bolsa) { c.fillStyle = '#6c757d'; G.gfx.rr(c, -12, -33, 6, 7, 1.5); c.fill(); G.gfx.star(c, -9, -29.5, 2.2, '#dee2e6', o.t * 3); }
    if (d.osso) {
      c.strokeStyle = '#8d8a7a'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(0, -49); c.lineTo(0, -29); c.stroke();
      for (const yy of [-45, -40.5, -36]) { c.beginPath(); c.moveTo(-7, yy + 1.5); c.quadraticCurveTo(0, yy - 1.5, 7, yy + 1.5); c.stroke(); }
    }
    if (d.robo) {
      c.fillStyle = '#343a40'; G.gfx.rr(c, -5.5, -47, 11, 9, 1.5); c.fill();
      ['#ff595e', '#ffca3a', '#8ac926'].forEach(function (cor, i) { c.fillStyle = Math.sin(o.t * 5 + i * 2) > -0.3 ? cor : '#495057'; c.beginPath(); c.arc(-3 + i * 3, -42.5, 1.1, 0, TAU); c.fill(); });
    }
    if (d.samurai) {
      c.fillStyle = '#e9c46a';
      for (const yy of [-46, -41, -36, -31]) c.fillRect(-10 + (yy + 46) * 0.12, yy, 20 - (yy + 46) * 0.24, 1.2);
      c.fillStyle = '#14213d'; G.gfx.rr(c, -15, -51, 8, 11, 2); c.fill(); G.gfx.rr(c, 7, -51, 8, 11, 2); c.fill();
      c.fillStyle = '#e9c46a'; c.fillRect(-14.5, -46, 7, 1); c.fillRect(7.5, -46, 7, 1);
    }
    c.restore();

    c.save(); aplica(c, pt, 'cabeca', 0, -60);
    if (d.capuz) {
      c.fillStyle = d.capuz; G.gfx.rr(c, -8.8, -73, 17.6, 22.5, 6); c.fill();
      c.beginPath(); c.moveTo(-8.6, -66); c.quadraticCurveTo(-11, -73, -5, -75); c.lineTo(-3, -72); c.fill();
      c.fillStyle = d.mascara; G.gfx.rr(c, -8.8, -57.6, 17.6, 7.5, 3); c.fill();
      c.fillStyle = d.pele || AMARELO; G.gfx.rr(c, -6.9, -65, 13.8, 6.6, 2.6); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 0.9; G.gfx.rr(c, -6.9, -65, 13.8, 6.6, 2.6); c.stroke();
      olhos(c, o, d.mau ? '#22223b' : '#22223b', -61.6);
      if (d.mau && !o.tonto) {
        c.strokeStyle = '#22223b'; c.lineWidth = 1.1; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-4.6, -64.2); c.lineTo(-0.7, -62.8); c.stroke();
        c.beginPath(); c.moveTo(6.6, -64.2); c.lineTo(2.7, -62.8); c.stroke();
      }
      if (d.faixa && d.mau && d.duas) { c.fillStyle = d.faixa; c.fillRect(-9, -68.5, 18, 2.6); }
    }
    if (d.osso) {
      c.fillStyle = '#22223b';
      if (o.tonto) olhos(c, o, '#22223b', -61);
      else {
        c.beginPath(); c.ellipse(-2.6, -61, 2.5, 2.9, 0, 0, TAU); c.ellipse(4.6, -61, 2.5, 2.9, 0, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-2, -61.6, 0.9, 0, TAU); c.arc(5.2, -61.6, 0.9, 0, TAU); c.fill();
      }
      c.fillStyle = '#22223b'; c.beginPath(); c.moveTo(1, -58.6); c.lineTo(0, -57); c.lineTo(2, -57); c.fill();
      c.strokeStyle = '#22223b'; c.lineWidth = 0.9;
      c.beginPath(); c.arc(1, -56.4, 3.4, 0.25, Math.PI - 0.25); c.stroke();
      for (const xx of [-1, 1, 3]) { c.beginPath(); c.moveTo(xx, -54.2); c.lineTo(xx, -52.6); c.stroke(); }
      if (d.bandana) { c.fillStyle = d.bandana; G.gfx.rr(c, -8.6, -69.5, 17.2, 4, 1.6); c.fill(); }
      if (d.coroa) {
        c.fillStyle = '#ffd166';
        c.beginPath(); c.moveTo(-7, -70); c.lineTo(-7, -77); c.lineTo(-3.5, -73); c.lineTo(0, -79); c.lineTo(3.5, -73); c.lineTo(7, -77); c.lineTo(7, -70); c.closePath(); c.fill();
        c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, -72.5, 1.3, 0, TAU); c.fill();
      }
    }
    if (d.robo) {
      c.fillStyle = '#1b263b'; G.gfx.rr(c, -7, -65, 14, 7, 2); c.fill();
      if (o.tonto) olhos(c, o, '#4cc9f0', -61.5);
      else { c.fillStyle = '#4cc9f0'; c.fillRect(-4.5, -62.6, 3, 2.4); c.fillRect(2.5, -62.6, 3, 2.4); }
      c.strokeStyle = '#495057'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -71.6); c.lineTo(0, -78); c.stroke();
      c.fillStyle = Math.sin(o.t * 6) > 0 ? '#ff595e' : '#ffca3a'; c.beginPath(); c.arc(0, -79, 1.8, 0, TAU); c.fill();
      c.fillStyle = '#6c757d'; c.fillRect(-4, -56, 8, 1.4);
    }
    if (d.samurai) {
      c.fillStyle = '#1d3557';
      c.beginPath(); c.arc(0, -64, 10.5, Math.PI, 0); c.fill();
      c.fillStyle = '#14213d';
      c.beginPath(); c.moveTo(-10.5, -64); c.lineTo(-13, -55); c.lineTo(-7.5, -57); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(10.5, -64); c.lineTo(13, -55); c.lineTo(7.5, -57); c.closePath(); c.fill();
      c.fillStyle = '#e9c46a';
      c.beginPath(); c.moveTo(0, -73); c.quadraticCurveTo(-9, -78, -13, -86); c.quadraticCurveTo(-6, -79, 0, -77); c.quadraticCurveTo(6, -79, 13, -86); c.quadraticCurveTo(9, -78, 0, -73); c.fill();
      c.beginPath(); c.arc(0, -73.5, 2.2, 0, TAU); c.fill();
    }
    c.restore();
  }
  function olhos(c, o, cor, y) {
    c.fillStyle = cor; c.strokeStyle = cor;
    if (o.tonto) {
      c.lineWidth = 0.9;
      for (const ex of [-2.2, 4.2]) {
        c.beginPath();
        for (let a = 0; a < 9; a += 0.4) c.lineTo(ex + Math.cos(a + o.t * 8) * a * 0.24, y + Math.sin(a + o.t * 8) * a * 0.24);
        c.stroke();
      }
      return;
    }
    c.beginPath(); c.ellipse(-2.2, y, 1.25, 1.8, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(4.2, y, 1.25, 1.8, 0, 0, TAU); c.fill();
  }
  function rastro(c, a0, a1, raio, cor) {
    c.strokeStyle = cor || 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(9.2, -47, raio, Math.min(a0, a1), Math.max(a0, a1)); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.95)';
    c.beginPath(); c.arc(9.2, -47, raio - 3, Math.min(a0, a1), Math.max(a0, a1)); c.stroke();
  }
  /* o guerreiro inteiro, nas unidades do boneco (pés em 0,0, virado para +x).
     o = {t, passo, anda, noAr, braco, off, duas, partes, tonto, rastro:[a0,a1], escudo, semEspada} */
  function guerreiro(c, d, o) {
    atrasGuerreiro(c, d, o);
    if (o.escudo === 'atras') escudoRobo(c, o, -1);
    boneco(c, d, o);
    frenteGuerreiro(c, d, o);
    if (!o.semEspada && !o.partes) {
      const m = maoF(o.braco);
      const len = o.len || 30;
      katana(c, m.x, m.y, m.a + Math.PI / 2 + (o.off || 0), len, o.lamina);
      if (o.duas) { const m2 = maoT(o.braco2 !== undefined ? o.braco2 : o.braco); katana(c, m2.x, m2.y, m2.a + Math.PI / 2 + (o.off2 !== undefined ? o.off2 : (o.off || 0)), len, o.lamina); }
      if (o.rastro) rastro(c, o.rastro[0], o.rastro[1], 18.5 + len * 0.8);
    }
    if (o.escudo === 'frente') escudoRobo(c, o, 1);
  }
  function escudoRobo(c, o, lado) {
    c.save();
    if (lado > 0) { c.translate(13, -40); c.fillStyle = '#495057'; G.gfx.rr(c, -3, -15, 9, 30, 3); c.fill(); c.strokeStyle = '#ced4da'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#4cc9f0'; c.beginPath(); c.arc(1.5, 0, 2.2, 0, TAU); c.fill(); }
    else { c.translate(-12, -40); c.fillStyle = '#343a40'; G.gfx.rr(c, -6, -14, 8, 28, 3); c.fill(); }
    c.restore();
  }

  // pose da espada durante um golpe nosso
  function poseGolpe(a) {
    const p = clamp(a.t / a.dur, 0, 1), e = ease(p);
    if (a.n === 1) { const br = lerp(2.5, 0.25, e); return { braco: br, off: -0.4, rastro: p > 0.2 && p < 0.85 ? [ang(2.5, -0.4), ang(br, -0.4)] : null }; }
    if (a.n === 2) { const br = lerp(0.15, 2.4, e); return { braco: br, off: -0.6, rastro: p > 0.2 && p < 0.85 ? [ang(0.15, -0.6), ang(br, -0.6)] : null }; }
    if (a.n === 3) { const br = lerp(2.9, 0.08, e); return { braco: br, off: -0.1, duas: true, braco2: br, rastro: p > 0.2 && p < 0.85 ? [ang(2.9, -0.1), ang(br, -0.1)] : null }; }
    return { braco: 1, off: 0, roda: p * TAU, rastro: null };
  }
  function ang(braco, off) { return -0.2 - 1.35 * braco + Math.PI / 2 + off; }

  function partesAgora(alvo, prog) {
    if (!alvo) return null;
    let e, lift;
    if (prog < 0.35) { const q = prog / 0.35; e = 1 - (1 - q) * (1 - q); lift = Math.sin(q * Math.PI) * 34; }
    else if (prog < 0.65) { e = 1; lift = 0; }
    else { const q = (prog - 0.65) / 0.35; e = 1 - q * q; lift = Math.sin(q * Math.PI) * 20; }
    const pt = {};
    for (const n in alvo) { const o = alvo[n]; pt[n] = { dx: o.tx * e, dy: o.ty * e - lift, r: o.tr * e }; }
    return pt;
  }
  const VENIA = { tronco: { dx: 0, dy: 1, r: 0.35 }, cabeca: { dx: 10, dy: 4, r: 0.45 }, bracoF: { dx: 3, dy: 3, r: 0.6 }, bracoT: { dx: 3, dy: 3, r: 0.6 } };

  function desenhaNj(c, t) {
    const K = DIF.ESC;
    c.save(); c.translate(nj.x, nj.y);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, (nj.plat ? 0 : -nj.y) + 1, 22, 5, 0, 0, TAU); c.fill();
    if (nj.inv > 0 && nj.desmonta <= 0 && nj.descansa <= 0 && Math.floor(t * 14) % 2 === 0) c.globalAlpha = 0.45;
    let dir = nj.dir;
    if (nj.giro > 0) dir = Math.floor(t * 18) % 2 ? 1 : -1;
    c.scale(dir * K, K);
    const d = DEF.nv;
    if (nj.descansa > 0) {
      guerreiro(c, d, { t: t, partes: { pernas: { dx: 2, dy: -2, r: -1.25 } }, semEspada: true, costas: true });
      c.scale(dir, 1);
      c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000';
      c.fillText('💤', 12, -86 - (t * 16) % 16);
    } else if (nj.desmonta > 0) {
      const pt = partesAgora(nj.partes, 1 - nj.desmonta / DIF.DESMONTA);
      guerreiro(c, d, { t: t, partes: pt, costas: true });
      if (pt) katana(c, 20 + pt.bracoF.dx, -36 + pt.bracoF.dy, pt.bracoF.r * 2 - 0.4, 30);
    } else {
      let o = { t: t, passo: nj.passo, anda: nj.anda, noAr: !nj.noChao, braco: 0.45, off: -1.25, costas: true };
      if (nj.atk) {
        const g = poseGolpe(nj.atk);
        Object.assign(o, g);
        if (g.duas) o.costas = false;
        if (g.roda !== undefined) { c.translate(0, -40); c.rotate(g.roda); c.translate(0, 40); }
      } else if (!nj.noChao && nj.saltos === 2) { c.translate(0, -40); c.rotate((nj.vy + DIF.SALTO2) / DIF.SALTO2 * 3); c.translate(0, 40); }
      if (nj.giro > 0) {
        o = { t: t, passo: nj.passo, anda: false, noAr: !nj.noChao, braco: 1, off: 0, duas: true, braco2: 1, off2: Math.PI, costas: false };
      }
      guerreiro(c, d, o);
    }
    c.restore();
    if (nj.giro > 0) {
      const p = nj.giro / DIF.GIRO_T;
      c.save(); c.translate(nj.x, nj.y - 52);
      c.globalAlpha = 0.5 * p + 0.2;
      c.strokeStyle = '#ffffff'; c.lineWidth = 8;
      c.beginPath(); c.ellipse(0, 0, DIF.GIRO_R * 0.85, 30, 0, t * 20, t * 20 + 4.4); c.stroke();
      c.strokeStyle = '#ffd166'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(0, -30, DIF.GIRO_R * 0.6, 20, 0, -t * 20, -t * 20 + 4); c.stroke();
      c.restore(); c.globalAlpha = 1;
    }
    // a setinha amarela por cima do nosso ninja
    if (nj.descansa <= 0) {
      const y = nj.y - 146 + Math.sin(t * 6) * 4;
      c.fillStyle = '#ffd60a'; c.strokeStyle = '#7a5a00'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(nj.x - 10, y - 10); c.lineTo(nj.x + 10, y - 10); c.lineTo(nj.x, y + 2); c.closePath(); c.fill(); c.stroke();
    }
  }

  function desenhaEnt(c, e, t) {
    if (e.chefe) return desenhaChefe(c, e, t);
    if (e.tipo === 'carrinhaMa') return desenhaCarrinhaMa(c, e, t);
    const K = DIF.ESC * (e.k || 1);
    c.save(); c.translate(e.x, e.y);
    c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(0, (e.plat ? 0 : -e.y) + 1, 18, 5, 0, 0, TAU); c.fill();
    if (e.pisca > 0 && Math.floor(t * 24) % 2 === 0) c.globalAlpha = 0.5;
    c.scale(e.dir * K, K);
    const d = DEF[e.tipo];
    const o = { t: t, passo: e.passo, anda: Math.abs(e.vx) > 30 && e.noChao, noAr: !e.noChao, braco: 0.45, off: -1.25, len: e.tipo === 'robo' ? 26 : 28,
      lamina: e.tipo === 'robo' ? '#adb5bd' : '#ced4da' };
    if (e.tipo === 'robo') o.escudo = 'frente';
    if (e.tipo === 'esqueleto') o.lamina = '#f1efe2';
    switch (e.estado) {
      case 'prepara':
        if (e.modo === 'lanca') { o.braco = 1.9; o.off = -1.4; o.semEspada = true; }
        else { o.braco = lerp(0.45, 2.4, ease(Math.min(1, e.t / 0.2))); o.off = -0.4; }
        if (e.tipo === 'robo') o.escudo = 'atras';
        break;
      case 'ataca': o.braco = lerp(2.4, 0.2, ease(Math.min(1, e.t / DIF.ATAQUE_T))); o.off = -0.4; o.rastro = [ang(2.4, -0.4), ang(o.braco, -0.4)]; if (e.tipo === 'robo') o.escudo = 'atras'; break;
      case 'recupera': o.braco = 0.2; o.off = -0.4; if (e.modo === 'lanca') o.braco = 0.6; break;
      case 'defende': o.braco = 1.15; o.off = -1.7; break;
      case 'tonto': o.tonto = true; break;
      case 'rende': o.tonto = true; o.semEspada = true; o.escudo = null; break;
      case 'venia': o.partes = VENIA; o.semEspada = true; o.escudo = null; break;
      case 'vai': o.semEspada = true; o.escudo = null; o.aceno = 0.75 + Math.sin(t * 12) * 0.2; o.braco = 0; o.anda = true; break;
    }
    guerreiro(c, d, o);
    if (e.estado === 'prepara') {
      c.scale(e.dir, 1);
      G.gfx.label(c, '!', 0, -92, 22, '#e63946', 'center');
    }
    c.restore();
    if (ativo(e) && e.hp < e.max && e.estado !== 'entra') barra(c, e.x, caixa(e).y0 - 18, 40, e.hp / e.max, '#e63946');
    if (e.estado === 'defende' || (e.tipo === 'robo' && ['anda', 'recupera', 'defende', 'espera', 'tonto'].indexOf(e.estado) >= 0)) {
      const sx = e.x + e.dir * 28, sy = e.y - 60;
      c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 8);
      c.strokeStyle = '#4cc9f0'; c.lineWidth = 4;
      c.beginPath(); c.arc(sx - e.dir * 10, sy, 34, e.dir > 0 ? -1 : Math.PI - 1, e.dir > 0 ? 1 : Math.PI + 1); c.stroke();
      c.globalAlpha = 1;
    }
  }
  function barra(c, x, y, w, f, cor) {
    c.fillStyle = 'rgba(0,0,0,.3)'; G.gfx.rr(c, x - w / 2, y, w, 7, 3); c.fill();
    c.fillStyle = cor; G.gfx.rr(c, x - w / 2, y, Math.max(4, w * clamp(f, 0, 1)), 7, 3); c.fill();
  }

  function desenhaChefe(c, e, t) {
    const C = e.C;
    if (C.veiculo) return desenhaCamiao(c, e, t);
    if (C.voa) return desenhaDragao(c, e, t);
    const K = DIF.ESC * e.k;
    c.save(); c.translate(e.x, e.y);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, -e.y + 1, 22 * e.k, 6, 0, 0, TAU); c.fill();
    if (e.pisca > 0 && Math.floor(t * 24) % 2 === 0) c.globalAlpha = 0.6;
    if (e.estado === 'investe') { c.rotate(e.dir * 0.5); }
    c.scale(e.dir * K, K);
    const d = e.sub === 'duasEspadas' ? DEF.duasEspadas : (e.sub === 'esqueleto' ? DEF.esqG : DEF.samurai);
    const o = { t: t, passo: e.passo, anda: Math.abs(e.vx) > 30, braco: 0.45, off: -1.25, duas: e.sub === 'duasEspadas', len: e.sub === 'samurai' ? 36 : 30,
      lamina: e.sub === 'esqueleto' ? '#f1efe2' : '#e9ecef' };
    e.passo += Math.abs(e.vx) * 0.0006;
    switch (e.estado) {
      case 'aviso':
        if (e.atq === 'golpe') { o.braco = lerp(0.45, 2.6, ease(Math.min(1, e.t / 0.25))); o.off = -0.4; o.braco2 = o.braco; }
        else if (e.atq === 'investida') { o.braco = 1; o.off = 0; c.translate(0, 4); }
        else if (e.atq === 'onda') { o.cima = true; o.semEspada = e.sub !== 'samurai'; }
        else { o.braco = 1.9; o.off = -1.2; }
        break;
      case 'golpe': {
        const fase2 = e.t > 0.3 ? (e.t - 0.42) / 0.2 : e.t / 0.2;
        o.braco = lerp(2.6, 0.15, ease(clamp(fase2, 0, 1))); o.off = -0.4; o.braco2 = e.t > 0.3 ? o.braco : 0.4;
        o.rastro = [ang(2.6, -0.4), ang(o.braco, -0.4)];
        break;
      }
      case 'investe': o.braco = 1; o.off = 0; o.anda = true; o.passo = t * 20; break;
      case 'salta': o.cima = true; o.noAr = true; o.semEspada = true; break;
      case 'defende': o.braco = 1.15; o.off = -1.7; o.braco2 = 1.15; break;
      case 'cansado': o.tonto = true; o.braco = 0.1; break;
      case 'desmontado': o.partes = partesAgora(e.partesD, Math.min(1, e.t / 1.6)); o.semEspada = true; break;
      case 'rende': o.tonto = true; o.semEspada = true; break;
      case 'amigo': o.partes = Math.floor(t * 0.8) % 2 ? VENIA : null; o.semEspada = true; o.aceno = o.partes ? 0 : 0.8 + Math.sin(t * 10) * 0.2; break;
    }
    if (e.estado === 'amigo' && !o.partes) c.translate(0, -Math.abs(Math.sin(t * 6)) * 6);
    guerreiro(c, d, o);
    if (e.estado === 'aviso' || e.estado === 'cansado') {
      c.scale(e.dir, 1);
      G.gfx.label(c, e.estado === 'cansado' ? '💫' : '!!', 0, -96, 18, '#e63946', 'center');
    }
    c.restore();
  }

  /* ---------- os veículos ---------- */
  function rodas(c, xs, r, ang) {
    for (const x of xs) {
      c.fillStyle = '#212529'; c.beginPath(); c.arc(x, -r, r, 0, TAU); c.fill();
      c.fillStyle = '#adb5bd'; c.beginPath(); c.arc(x, -r, r * 0.5, 0, TAU); c.fill();
      c.strokeStyle = '#495057'; c.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const a = ang + k * TAU / 3; c.beginPath(); c.moveTo(x, -r); c.lineTo(x + Math.cos(a) * r * 0.5, -r + Math.sin(a) * r * 0.5); c.stroke(); }
    }
  }
  function pinos(c, x0, x1, y, cor) {
    c.fillStyle = cor;
    for (let x = x0; x < x1 - 8; x += 18) { G.gfx.rr(c, x, y - 5, 12, 6, 2); c.fill(); }
  }
  function cabecaPequena(c, x, y, k, tipo, t) {
    c.save(); c.translate(x, y); c.scale(k, k); c.translate(0, 60);
    const d = tipo === 'robo' ? DEF.robo : DEF.nv;
    c.fillStyle = d.pele || AMARELO; G.gfx.rr(c, -8, -68, 16, 17, 5); c.fill();
    frenteGuerreiro(c, d, { t: t });
    c.restore();
  }
  function carrinha(c, cor, escura, tipoCond, t, v, inimiga) {
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, -(v.y || 0) + 2, 80, 7, 0, 0, TAU); c.fill();
    // corpo
    c.fillStyle = cor; G.gfx.rr(c, -78, -86, 156, 66, 10); c.fill();
    c.fillStyle = escura; c.fillRect(-78, -40, 156, 14);
    // vidro da frente com o condutor
    c.fillStyle = '#bde0fe'; G.gfx.rr(c, 30, -80, 40, 30, 6); c.fill();
    cabecaPequena(c, 46, -78, 1.2, tipoCond, t);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(56, -78, 6, 26);
    // janela de trás
    c.fillStyle = '#bde0fe'; G.gfx.rr(c, -64, -80, 70, 26, 5); c.fill();
    // o símbolo
    if (!inimiga) {
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-28, -50); c.lineTo(-20, -42); c.lineTo(-28, -34); c.lineTo(-36, -42); c.closePath(); c.fill();
      c.fillStyle = cor; c.beginPath(); c.arc(-28, -42, 2.5, 0, TAU); c.fill();
    } else {
      c.fillStyle = '#e0aaff'; c.beginPath(); c.arc(-28, -44, 7, 0, TAU); c.fill();
      c.fillStyle = escura; c.fillRect(-31, -47, 2, 4); c.fillRect(-27, -47, 2, 4);
    }
    // farol e para-choques
    c.fillStyle = '#ffd60a'; G.gfx.rr(c, 70, -46, 9, 10, 3); c.fill();
    c.fillStyle = '#495057'; G.gfx.rr(c, -82, -30, 164, 8, 3); c.fill();
    // tejadilho de Lego com o lança-estrelas (ou a escotilha dos barris)
    pinos(c, -70, 70, -86, escura);
    if (!inimiga) { c.fillStyle = '#495057'; G.gfx.rr(c, -16, -100, 30, 12, 3); c.fill(); G.gfx.star(c, 14, -94, 6, '#dee2e6', t * 4); }
    else { c.fillStyle = '#6f4518'; G.gfx.rr(c, -20, -102, 26, 16, 4); c.fill(); }
    rodas(c, [-48, 48], 17, v.roda || 0);
  }
  function desenhaVeic(c, v, t, comNj) {
    c.save(); c.translate(v.x, v.y);
    if (v.pisca > 0 && Math.floor(t * 24) % 2 === 0) c.globalAlpha = 0.55;
    c.scale(v.dir, 1);
    if (v.tipo === 'mota') {
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, -v.y + 2, 52, 6, 0, 0, TAU); c.fill();
      rodas(c, [-34, 34], 15, v.roda);
      c.fillStyle = '#d62828';
      c.beginPath(); c.moveTo(-40, -30); c.lineTo(-10, -44); c.lineTo(26, -44); c.lineTo(44, -30); c.lineTo(18, -24); c.lineTo(-30, -24); c.closePath(); c.fill();
      c.fillStyle = '#212529'; G.gfx.rr(c, -24, -52, 30, 9, 3); c.fill();
      c.strokeStyle = '#adb5bd'; c.lineWidth = 4; c.beginPath(); c.moveTo(30, -42); c.lineTo(36, -60); c.lineTo(28, -64); c.stroke();
      c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(44, -38, 4, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -40); c.lineTo(6, -34); c.lineTo(0, -28); c.lineTo(-6, -34); c.closePath(); c.fill();
      if (comNj) {
        c.save(); c.translate(-6, -44); c.scale(DIF.ESC * 0.95, DIF.ESC * 0.95); c.translate(0, 22);
        guerreiro(c, DEF.nv, { t: t, braco: 0.75, off: -1.2, partes: { pernas: { dx: 5, dy: -4, r: -1.3 } }, semEspada: true, costas: true });
        c.restore();
      }
    } else {
      carrinha(c, '#d62828', '#9d0208', comNj ? 'nv' : 'vazio', t, v, false);
      if (!comNj) { c.fillStyle = '#bde0fe'; G.gfx.rr(c, 30, -80, 40, 30, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(56, -78, 6, 26); }
    }
    c.restore();
    if (v.brilho > 0) {
      c.globalAlpha = Math.min(1, v.brilho);
      for (let i = 0; i < 6; i++) { const a = t * 3 + i; G.gfx.star(c, v.x + Math.cos(a) * 80, v.y - 50 + Math.sin(a) * 40, 7, '#ffd166', a); }
      c.globalAlpha = 1;
    }
    if (comNj || v.energia < v.max) barra(c, v.x, v.y - PV(v).alt - 30, 64, v.energia / v.max, '#4cc9f0');
    if (!comNj && v.estado === 'parado' && !nj.veic && Math.abs(v.x - nj.x) < PV(v).meia + 34 && nj.y > -40) {
      c.font = '26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      c.fillText('🚪', v.x, v.y - PV(v).alt - 54 + Math.sin(t * 6) * 4);
    }
  }
  function desenhaCarrinhaMa(c, e, t) {
    c.save(); c.translate(e.x, e.y);
    if (e.pisca > 0 && Math.floor(t * 24) % 2 === 0) c.globalAlpha = 0.55;
    if (e.estado === 'aviso') c.translate(Math.sin(t * 60) * 2, 0);
    c.scale(e.dir, 1);
    carrinha(c, '#5a189a', '#3c096c', 'robo', t, e, true);
    if (e.estado === 'aviso' && Math.floor(t * 8) % 2) { c.fillStyle = 'rgba(255,214,10,.6)'; c.beginPath(); c.moveTo(78, -42); c.lineTo(170, -70); c.lineTo(170, -10); c.closePath(); c.fill(); }
    if (e.estado === 'atira') { c.fillStyle = '#8d5524'; G.gfx.rr(c, -14, -120 + Math.min(1, e.t / 0.25) * -6, 18, 22, 5); c.fill(); }
    c.restore();
    if (e.hp < e.max) barra(c, e.x, e.y - 118, 60, e.hp / e.max, '#e63946');
    if (e.estado === 'aviso') G.gfx.label(c, '!!', e.x, e.y - 130, 22, '#e63946', 'center');
  }
  function desenhaCamiao(c, e, t) {
    c.save(); c.translate(e.x, e.y);
    if (e.pisca > 0 && Math.floor(t * 24) % 2 === 0) c.globalAlpha = 0.6;
    if (e.estado === 'aviso' && e.atq === 'carga') c.translate(Math.sin(t * 60) * 3, 0);
    c.scale(e.dir, 1);
    const amigo = e.estado === 'amigo' || e.estado === 'rende';
    const cor = amigo ? '#d62828' : '#3d405b', esc = amigo ? '#9d0208' : '#22223b';
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 2, 140, 9, 0, 0, TAU); c.fill();
    // o contentor
    c.fillStyle = cor; G.gfx.rr(c, -136, -150, 180, 116, 10); c.fill();
    c.fillStyle = esc; for (let x = -124; x < 40; x += 26) c.fillRect(x, -140, 6, 98);
    pinos(c, -130, 40, -150, esc);
    // a cabine
    c.fillStyle = cor; G.gfx.rr(c, 48, -120, 88, 86, 12); c.fill();
    c.fillStyle = '#bde0fe'; G.gfx.rr(c, 76, -112, 50, 34, 6); c.fill();
    if (e.estado !== 'rende' && e.estado !== 'amigo') cabecaPequena(c, 98, -108, 1.4, 'robo', t);
    c.fillStyle = '#ffd60a'; G.gfx.rr(c, 128, -66, 10, 14, 3); c.fill();
    c.fillStyle = '#adb5bd'; G.gfx.rr(c, 120, -44, 22, 14, 3); c.fill();
    c.fillStyle = '#495057'; G.gfx.rr(c, -140, -40, 284, 10, 3); c.fill();
    rodas(c, [-100, -40, 96], 22, e.roda || 0);
    if (e.estado === 'aviso' && e.atq === 'carga' && Math.floor(t * 8) % 2) { c.fillStyle = 'rgba(255,214,10,.6)'; c.beginPath(); c.moveTo(138, -60); c.lineTo(250, -100); c.lineTo(250, -20); c.closePath(); c.fill(); }
    if (e.estado === 'cansado') { c.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(100 + k * 10, -130 - ((t * 60 + k * 20) % 40), 8 + k * 3, 0, TAU); c.fill(); } }
    c.restore();
    if (e.estado === 'aviso') G.gfx.label(c, '!!', e.x, e.y - 180, 26, '#e63946', 'center');
    if (amigo) G.gfx.label(c, '❤️', e.x, e.y - 180 - Math.abs(Math.sin(t * 4)) * 10, 26, '#e63946', 'center');
  }
  function desenhaDragao(c, e, t) {
    const amigo = e.estado === 'amigo' || e.estado === 'rende';
    if (e.estado === 'aviso' && e.atq === 'mergulho') {
      c.fillStyle = 'rgba(193,18,31,' + (0.25 + 0.15 * Math.sin(t * 12)) + ')';
      c.beginPath(); c.ellipse(e.alvoX, -2, 90, 12, 0, 0, TAU); c.fill();
    }
    c.save(); c.translate(e.x, e.y);
    c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(0, -e.y, 80, 8, 0, 0, TAU); c.fill();
    if (e.pisca > 0 && Math.floor(t * 24) % 2 === 0) c.globalAlpha = 0.6;
    c.scale(e.dir, 1);
    if (e.estado === 'mergulha') c.rotate(0.45);
    const cor = amigo ? '#2a9d8f' : '#577590', esc = amigo ? '#1d6f65' : '#344e64';
    const bate = Math.sin(t * (e.estado === 'cansado' ? 2 : 9));
    // asas
    c.fillStyle = esc;
    c.beginPath(); c.moveTo(-30, -24); c.lineTo(-90, -70 - bate * 40); c.lineTo(-50, -30 - bate * 20); c.lineTo(-10, -20); c.closePath(); c.fill();
    c.fillStyle = cor;
    c.beginPath(); c.moveTo(-20, -26); c.lineTo(-60, -96 - bate * 46); c.lineTo(-28, -40 - bate * 20); c.lineTo(10, -24); c.closePath(); c.fill();
    // cauda de peças
    for (let i = 0; i < 5; i++) {
      const x = -60 - i * 22, y = Math.sin(t * 4 + i) * 8 + i * 4;
      c.fillStyle = i % 2 ? cor : esc; G.gfx.rr(c, x - 11, y - 9 + 10, 22 - i * 2, 18 - i * 2, 3); c.fill();
    }
    // corpo de tijolos
    c.fillStyle = cor; G.gfx.rr(c, -64, -30, 120, 64, 12); c.fill();
    c.fillStyle = esc; for (let x = -54; x < 50; x += 22) c.fillRect(x, -30, 4, 64);
    pinos(c, -60, 56, -30, esc);
    c.fillStyle = '#ffd166'; G.gfx.rr(c, -44, 6, 84, 14, 4); c.fill();
    // patas
    c.fillStyle = esc; G.gfx.rr(c, -44, 30, 16, 20, 4); c.fill(); G.gfx.rr(c, 20, 30, 16, 20, 4); c.fill();
    // pescoço e cabeça
    c.fillStyle = cor; G.gfx.rr(c, 40, -46, 30, 34, 6); c.fill();
    c.save(); c.translate(70, -46);
    const boca = e.estado === 'aviso' && e.atq === 'tijolos' ? 0.35 + 0.1 * Math.sin(t * 30) : 0.08;
    c.fillStyle = cor; G.gfx.rr(c, -6, -26, 60, 26, 7); c.fill();
    c.save(); c.translate(0, 0); c.rotate(boca);
    c.fillStyle = esc; G.gfx.rr(c, -4, -4, 54, 14, 5); c.fill();
    c.fillStyle = '#ffffff'; for (let x = 8; x < 48; x += 10) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x + 4, 2); c.lineTo(x + 8, -4); c.fill(); }
    c.restore();
    if (boca > 0.2) { c.fillStyle = 'rgba(255,214,10,.7)'; c.beginPath(); c.arc(52, 2, 12, 0, TAU); c.fill(); }
    // os olhos (zangados ou contentes)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(20, -16, 7, 0, TAU); c.fill();
    c.fillStyle = amigo ? '#22223b' : (e.estado === 'aviso' ? '#e63946' : '#22223b');
    if (e.estado === 'cansado' || e.estado === 'rende') { c.strokeStyle = '#22223b'; c.lineWidth = 2; c.beginPath(); for (let a = 0; a < 9; a += 0.5) c.lineTo(20 + Math.cos(a + t * 8) * a * 0.7, -16 + Math.sin(a + t * 8) * a * 0.7); c.stroke(); }
    else if (amigo) { c.strokeStyle = '#22223b'; c.lineWidth = 2.5; c.beginPath(); c.arc(20, -14, 4, Math.PI + 0.3, -0.3); c.stroke(); }
    else { c.beginPath(); c.arc(22, -16, 3.2, 0, TAU); c.fill(); c.strokeStyle = '#22223b'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, -26); c.lineTo(28, -22); c.stroke(); }
    // cornos de peça
    c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(4, -26); c.lineTo(-6, -42); c.lineTo(12, -28); c.fill();
    c.restore();
    c.restore();
    if (e.estado === 'aviso') G.gfx.label(c, '!!', e.x, e.y - 110, 26, '#e63946', 'center');
    if (e.estado === 'cansado') G.gfx.label(c, '💫', e.x, e.y - 90, 26, '#e63946', 'center');
  }
  function desenhaMontagem(c, m) {
    const p = clamp(m.t / m.dur, 0, 1);
    let e;
    if (p < 0.35) e = ease(p / 0.35);
    else if (p < 0.55) e = 1;
    else { const q = (p - 0.55) / 0.45; e = 1 - q * q; }
    const cor = p < 0.5 ? m.cor0 : m.cor1;
    for (const pc of m.pecas) {
      const x = m.x + pc.ox + pc.tx * e, y = pc.oy + pc.ty * e;
      c.save(); c.translate(x, y); c.rotate(pc.r * e);
      c.fillStyle = cor; c.fillRect(-pc.w / 2, -pc.h / 2, pc.w, pc.h);
      c.fillRect(-pc.w / 2 + 3, -pc.h / 2 - 4, 6, 4); c.fillRect(pc.w / 2 - 9, -pc.h / 2 - 4, 6, 4);
      c.restore();
    }
  }

  function desenhaTiro(c, s, t) {
    c.save(); c.translate(s.x, s.y);
    if (s.tipo === 'estrela' || s.tipo === 'estrelaN') {
      c.rotate(s.rot || t * 16);
      c.fillStyle = s.nossa ? '#ffd166' : '#adb5bd';
      c.beginPath();
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4; c.lineTo(Math.cos(a) * s.r * 1.3, Math.sin(a) * s.r * 1.3); c.lineTo(Math.cos(a + TAU / 8) * s.r * 0.4, Math.sin(a + TAU / 8) * s.r * 0.4); }
      c.closePath(); c.fill();
      c.fillStyle = '#212529'; c.beginPath(); c.arc(0, 0, 2.4, 0, TAU); c.fill();
    } else if (s.tipo === 'barril') {
      c.rotate(s.rot);
      c.fillStyle = '#8d5524'; G.gfx.rr(c, -14, -17, 28, 34, 7); c.fill();
      c.fillStyle = '#495057'; c.fillRect(-14, -9, 28, 4); c.fillRect(-14, 6, 28, 4);
    } else if (s.tipo === 'osso') {
      c.rotate(s.rot);
      c.fillStyle = '#f1efe2';
      c.fillRect(-18, -4, 36, 8);
      for (const x of [-18, 18]) for (const y of [-5, 5]) { c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); }
    } else if (s.tipo === 'tijolo') {
      c.rotate(s.rot);
      c.fillStyle = s.cor; c.fillRect(-11, -7, 22, 14); c.fillRect(-8, -11, 6, 4); c.fillRect(2, -11, 6, 4);
    }
    c.restore();
  }
  function desenhaOndaCh(c, o, t) {
    c.save(); c.translate(o.x, 0);
    c.fillStyle = 'rgba(255,214,10,.75)';
    c.beginPath(); c.moveTo(-o.dir * 40, 0); c.quadraticCurveTo(0, -o.h * 1.6, o.dir * 22, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath(); c.moveTo(-o.dir * 20, 0); c.quadraticCurveTo(0, -o.h * 0.9, o.dir * 12, 0); c.closePath(); c.fill();
    c.restore();
  }
  function desenhaParts(c) {
    for (const p of parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      c.globalAlpha = p.tipo === 'peca' || p.tipo === 'espada' ? Math.min(1, a * 3) : a;
      if (p.tipo === 'espada') { katana(c, p.x, p.y, p.r, 40); continue; }
      if (p.tipo === 'peca') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.r);
        c.fillStyle = p.cor; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        c.fillRect(-p.w / 2 + 2, -p.h / 2 - 3, 4, 3);
        c.restore(); continue;
      }
      if (p.tipo === 'onda') {
        c.strokeStyle = '#ffd166'; c.lineWidth = 6;
        c.beginPath(); c.arc(p.x, p.y, 30 + p.t * 400, p.dir > 0 ? -0.8 : Math.PI - 0.8, p.dir > 0 ? 0.8 : Math.PI + 0.8); c.stroke();
        continue;
      }
      c.fillStyle = p.cor; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }

  function desenhaFesta(c, W, H, t) {
    c.save(); c.translate(W / 2, H * 0.3 + Math.sin(t * 3) * 8); c.scale(2.6, 2.6); c.translate(0, 40);
    guerreiro(c, DEF.nv, { t: t, cima: true, braco: 0, semEspada: true, costas: true });
    katana(c, -16, -72, -2.0, 30); katana(c, 16, -72, -1.1, 30);
    c.restore();
    G.gfx.label(c, 'GANHASTE!', W / 2, H * 0.3 + 80, 44, '#c1121f', 'center');
  }

  /* ---------- o HUD ---------- */
  function hud(c, t) {
    const k = Math.min(1, G.H / 520);
    c.save(); c.scale(k, k);
    const nCor = DIF.MEIOS / 2;
    for (let i = 0; i < nCor; i++) {
      const x = 28 + i * 34, y = 32, f = clamp(nj.meios / 2 - i, 0, 1);
      G.gfx.heart(c, x, y, 28, 'rgba(0,0,0,.18)');
      if (f > 0) {
        c.save();
        if (f < 1) { c.beginPath(); c.rect(x - 20, y - 20, 20, 40); c.clip(); }
        G.gfx.heart(c, x, y, 28, '#ff3b6b');
        c.restore();
      }
    }
    G.gfx.star(c, 30, 72, 15, '#ffd166', 0);
    G.gfx.label(c, '' + ((G.state && G.state.stars) || 0), 52, 73, 24, '#b56b00');
    // as cinco terras
    for (let i = 0; i < TERRAS.length; i++) {
      const x = 32 + i * 42, y = 116, atual = i === terra;
      c.fillStyle = atual ? 'rgba(255,214,10,.9)' : 'rgba(255,255,255,.6)';
      c.beginPath(); c.arc(x, y, atual ? 20 : 16, 0, TAU); c.fill();
      c.font = (atual ? 22 : 17) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      c.globalAlpha = i <= terra || fase === 'festa' ? 1 : 0.45;
      c.fillText(TERRAS[i].icone, x, y + 1);
      c.globalAlpha = 1;
      if (i < terra || fase === 'festa') G.gfx.star(c, x + 13, y - 13, 6, '#ffd166', 0);
    }
    // as lutas desta terra (a última é o chefe)
    const nO = T().ondas.length;
    for (let i = 0; i <= nO; i++) {
      const feita = i < ondaI || (i === ondaI && !arena);
      c.fillStyle = feita ? '#ffd166' : (i === ondaI ? '#e63946' : 'rgba(255,255,255,.55)');
      c.beginPath(); c.arc(26 + i * 20, 152, i === nO ? 9 : 6.5, 0, TAU); c.fill();
    }
    // o giro (ou a buzina) a encher
    c.save(); c.translate(30, 192);
    const cd = nj.veic ? nj.veic.buzinaCd / DIF.BUZINA_CD : nj.giroCd / DIF.GIRO_CD;
    const pronto = cd <= 0;
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill();
    c.strokeStyle = pronto ? '#c1121f' : '#ffffff'; c.lineWidth = 5;
    c.beginPath(); c.arc(0, 0, 19, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - cd)); c.stroke();
    c.font = (pronto ? 20 + Math.sin(t * 6) * 2 : 18) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
    c.fillText(nj.veic ? '📯' : '🌪️', 0, 1);
    c.restore();
    c.restore();
    // a energia do chefe, em cima ao meio
    const ch = chefeRef;
    if (ch && ativo(ch) && fase === 'joga') {
      const w = Math.min(320, G.W * 0.46), x = G.W / 2;
      c.save();
      G.gfx.label(c, cap(ch.C.nome), x, 22, Math.min(20, G.W / 26), '#22223b', 'center');
      barra(c, x, 36, w, ch.hp / ch.max, '#e63946');
      c.restore();
    }
  }

  /* ---------- para testar e medir ---------- */
  S.debug = function () {
    if (!nj) return {};
    return {
      terra: T().id, fase: fase, ronda: ronda, onda: ondaI, ondas: T().ondas.length, arena: !!arena,
      x: Math.round(nj.x), meios: nj.meios, descansa: nj.descansa > 0, desmonta: nj.desmonta > 0,
      veic: nj.veic ? nj.veic.tipo : null, energiaVeic: nj.veic ? nj.veic.energia : null, veiculos: veics.length,
      maus: maus().length, fila: fila.length, tiros: tiros.length,
      chefe: chefeRef ? { sub: chefeRef.sub, hp: chefeRef.hp, estado: chefeRef.estado } : null,
      giroCd: +nj.giroCd.toFixed(1), tempo: +tempo.toFixed(1), tempoTerra: +tTerra.toFixed(1), temposTerras: tempos.slice(),
      piloto: !!piloto, stats: JSON.parse(JSON.stringify(stats))
    };
  };
  S.api = {
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; return piloto; },
    vaiPara: function (i) { comecaTerra(clamp(i | 0, 0, TERRAS.length - 1)); },
    nj: function () { return nj; }, ents: function () { return ents; }, veics: function () { return veics; },
    DIF: DIF, TERRAS: TERRAS
  };

  G.scenes.ninjavermelho = S;
})();
