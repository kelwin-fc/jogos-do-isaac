/* Cena — OS CAÇADORES DE LEGO, ditada pelo Isaac (2026-11-21).

   "Um jogo novo: nós somos CAÇADORES e temos de disparar com uma PISTOLA COMPRIDA
   (espingarda). Tem de ser tipo os da Marvel, que parecem verdadeiros mas NÃO SÃO DE
   CARNE — são de Lego. Temos de caçar os animais. Tem de ser DIFÍCIL."

   Como ficou:
   - Vê-se de lado. Somos um caçador de Lego (o mesmo boneco do jogo Marvel em Lego) de
     chapéu verde com pena, colete laranja e uma espingarda comprida que dispara ROLHAS
     DE LEGO (pecinhas redondas). ◀ ▶ anda, ⬆ salta.
   - DISPARAR É DIFÍCIL: segurar 🎯 faz aparecer a mira, que sobe e desce sozinha; larga-se
     quando ela aponta para o animal. Também se pode tocar no ecrã onde se quer disparar
     (com um bocadinho de desvio). A rolha demora a chegar e cai um pouco, por isso a quem
     está a correr é preciso apontar À FRENTE. Só há 3 rolhas: depois recarrega sozinha,
     uma de cada vez. Com a mira na mão o caçador anda devagar.
   - 📣 é o APITO: os coelhos e as raposas que se esconderam nos arbustos saem a correr, e
     vêm patos a voar. Depois tem de esperar um bocadinho.
   - REGRA DA PAZ: ninguém morre nem sangra. Os animais também são de Lego: quando a rolha
     lhes acerta, DESMONTAM-SE em peças que saltam; o caçador vai lá apanhá-las (ou elas
     vêm sozinhas ao fim de um bocadinho) e o animal volta a montar-se na nossa RESERVA, a
     abanar o rabo. Os grandes (javali, leão, urso, alce) precisam de várias rolhas: cada
     uma tira-lhes um pino.
   - A MIRA TELESCÓPICA 🔭 (pedido do Isaac, 2026-11-29: "um botão para vermos pela espingarda,
     com o olho, e disparamos a ver pelo olhar da espingarda"): o botão 🔭 (btnDoor; no teclado
     ⬇, M ou Esc) põe o ecrã preto com uma lente redonda que mostra o mundo AMPLIADO, com uma
     cruz fina no meio que treme um bocadinho (a mão). Mexe-se a mira com ◀ ▶ ⬆ (e ⬇ no
     teclado), a arrastar o dedo ou a tocar onde se quer olhar; pode ir mais longe do que o
     ecrã normal. 🎯 dispara uma rolha rápida e a direito para o meio da cruz. O caçador fica
     parado e agachado. Sai-se com 🔭 outra vez (ou M/Esc, ou ⬇ com a mira já no chão).
   - Os JAVALIS já não carregam (pedido do Isaac, 2026-11-29): fogem como os veados.
   - Os ursos, lobos, alces e leões CARREGAM contra nós (primeiro bufam!). Se nos
     apanham, o caçador desmonta-se em peças e volta a montar (perde meio coração). Salta-se
     por cima deles com ⬆. Sem corações o caçador vai descansar à cabana e volta: "Já
     descansei! Vamos!". Nunca há derrota. Os corações passam de uma zona para a outra.
   - Quatro zonas: a Floresta, o Rio, a Montanha de Neve e a Savana. Cada uma tem uma lista
     do que é preciso caçar (em cima, com os desenhos e a contagem). Com a lista feita vem o
     animal GRANDE da zona (o Alce Gigante, o Urso Enorme, o Urso Polar, o Elefante), que
     atira coisas e faz ondas no chão e precisa de muitas rolhas. Depois: festa, TROFÉU DE
     LEGO e a reserva com os animais todos montados a abanar o rabo. A seguir à Savana há a
     festa grande e começa outra volta, um bocadinho mais difícil. */
(function () {
  window.G = window.G || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    VEL: 290, VEL_MIRA: 0.45, SALTO: 880, GRAV: 2300, ESC: 1.3,          // o caçador
    LAGO: 1700, LAGO_L: 180, AGUA_VEL: 0.5, AGUA_FUNDO: 38,              // os lagos com ponte (🌊 entra na água)
    TIRO_V: 900, TIRO_G: 480, BALAS: 3, RECARGA: 1.15, CD: 0.3,          // a espingarda
    DESVIO: 0.05,                                                         // desvio (rad) ao disparar com um toque
    MIRA_MIN: -0.2, MIRA_MAX: 1.15, MIRA_VEL: 2.6,                        // a mira que sobe e desce sozinha
    APITO_CD: 7, APITO_R: 1000,
    MEIOS: 6, INVUL: 1.0, DESMONTA: 1.1, DESCANSO: 4.5, EMPURRAO: 150,     // corações (em meios) e desmontar
    PECAS_T: 5, IMA: 110,                                                 // peças: apanham-se ao passar perto, ou vêm sozinhas
    VIVOS: 6, LONGE: 1700, PERIGO_MAX: 4, PERIGO_PESO: 3,                                 // quantos animais ao mesmo tempo
    ALERTA: { coelho: 270, veado: 380, raposa: 320, zebra: 360, javali: 340 }, // a esta distância fogem (parado: 65%)
    ESCONDE_P: { coelho: 0.6, raposa: 0.7 }, ESCONDE: [6, 11],            // esconder-se nos arbustos
    V: { coelho: 330, pato: 250, veado: 410, raposa: 390, zebra: 430,
      javali: 430, urso: 470, lobo: 520, alce: 540, leao: 580, elefante: 430 },
    VIDA: { coelho: 1, pato: 1, veado: 1, raposa: 1, zebra: 1, lobo: 1, javali: 2, leao: 2, urso: 3, alce: 3 },
    NOTA: 560, AVISO: 0.65, CARGA_T: 2.2, CANSADO: 1.1, PAUSA: 1.2,       // os que carregam
    LOBO_SALTO: 170, LOBO_VY: 600, PAR: { lobo: 0.6, javali: 0.4, leao: 0.35 }, PAR_DIST: [180, 300],
    BOSS_VIDA: [14, 16, 18, 20], TROFEU_MEIOS: 0, BOSS_ATAQUE: [1.9, 1.8, 1.7, 1.6], BOSS_BOLAS: [2, 3, 4, 4], BOSS_COMBO: [0.4, 0.6, 0.7, 0.8],
    ONDA_V: 440, BOLA_T: 1.15, BOLA_G: 900,
    RONDA_MAIS: 0.1,                                                      // em cada volta nova, os animais ficam 10% mais rápidos
    // a mira telescópica 🔭: zoom, a velocidade a mexer a mira, até onde vai, o tremer da mão e a rolha rápida
    LENTE_ZOOM: 2.5, LENTE_VEL: 520, LENTE_ARRASTO: 1.5, LENTE_PERTO: 90, LENTE_LONGE: 1500, LENTE_TOPO: 620,
    LENTE_TREME: 6, LENTE_TIRO_V: 5200, LENTE_COICE: 16,
    // o piloto automático (para medir): 'bom' = um jogador bom mas humano; 'perfeito' = sem erros
    PILOTO_TOL: 0.02, PILOTO_REACAO: 0.3, PILOTO_SALTO_ERRO: 0.06, PILOTO_MIRA_ERRO: 0.025
  };

  const ZONAS = [
    { id: 'floresta', nome: 'A Floresta', icone: '🌲', lista: [['coelho', 5], ['pato', 4], ['veado', 4]], perigo: ['javali'],
      boss: 'alce', bossK: 2.1, bossNome: 'o Alce Gigante', ataques: ['onda', 'bola', 'carga', 'bola'], bola: 'pinha',
      ceu: ['#8ecae6', '#e3f6ff'], longe: '#a7c957', monte: '#6a994e', chao: '#4c9a2a', arvore: 'pinheiro', folha: '#2d6a4f',
      fala: 'A floresta! Temos de caçar coelhos, patos e veados.' },
    { id: 'rio', nome: 'O Rio', icone: '🏞️', lista: [['pato', 5], ['raposa', 4], ['javali', 4]], perigo: ['urso'],
      boss: 'urso', bossK: 2.3, bossNome: 'o Urso Enorme', ataques: ['tronco', 'bola', 'tronco'], bola: 'peixe', rio: true,
      ceu: ['#90e0ef', '#e9f5db'], longe: '#95d5b2', monte: '#52b788', chao: '#5a9e3a', arvore: 'redonda', folha: '#40916c',
      fala: 'O rio! Cuidado com os ursos. Vamos caçar patos, raposas e javalis.' },
    { id: 'neve', nome: 'A Montanha de Neve', icone: '🏔️', lista: [['coelho', 5], ['lobo', 5], ['alce', 3]], perigo: ['lobo'],
      boss: 'urso', bossK: 2.4, branco: true, bossNome: 'o Urso Polar', ataques: ['bola', 'onda', 'bola'], bola: 'neve', neve: true,
      ceu: ['#bde0fe', '#f1faee'], longe: '#dee2e6', monte: '#adb5bd', chao: '#e9f1f7', arvore: 'pinheiro', folha: '#1b4332',
      fala: 'A montanha de neve! Os lobos andam por aqui.' },
    { id: 'savana', nome: 'A Savana', icone: '🌍', lista: [['zebra', 6], ['leao', 3], ['javali', 4]], perigo: ['leao'],
      boss: 'elefante', bossK: 1.9, bossNome: 'o Elefante Gigante', ataques: ['bola', 'onda', 'carga'], bola: 'agua', sol: true,
      ceu: ['#ffd8a8', '#fff3d6'], longe: '#e9c46a', monte: '#d4a373', chao: '#c9a227', arvore: 'acacia', folha: '#6a994e',
      fala: 'A savana! Zebras, leões e javalis. Que calor!' }
  ];
  const NOMES = { coelho: 'coelho', pato: 'pato', veado: 'veado', raposa: 'raposa', zebra: 'zebra', javali: 'javali',
    urso: 'urso', lobo: 'lobo', alce: 'alce', leao: 'leão', elefante: 'elefante' };
  // os javalis já não carregam (pedido do Isaac, 2026-11-29): fogem como os veados
  const PRESAS = { coelho: 1, veado: 1, raposa: 1, zebra: 1, javali: 1 };
  const PERIGOSOS = { urso: 1, lobo: 1, alce: 1, leao: 1 };
  const PELE = '#f2c6a0';
  const CACADOR = { id: 'cc-cacador', tronco: '#f77f00', bracos: '#4f772d', maos: PELE, pele: PELE,
    pernas: '#6b4f2a', ancas: '#3a5a40', pes: '#2b1d12' };

  let cac, animais, balas, pecas, grupos, parts, textos, ondas, bolas, camX, tempo, zona, ronda, fase, faseT;
  let nid, gid, piloto, spawnT, falaT, popT, apanhou, reserva, stats, tZona, tempos, classes, fogoAntes;
  // no teclado: M ou Esc entram/saem da mira telescópica (o ⬇ entra; lá dentro o ⬇ baixa a mira)
  let teclaLente = false;
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('keydown', function (e) {
      if (e.repeat) return;
      if (e.key === 'm' || e.key === 'M' || e.key === 'Escape') teclaLente = true;
    });
  }

  /* ---------- ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 2; }
  function escolhe(l) { return l[Math.floor(Math.random() * l.length)]; }
  function h01(n) { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); }
  function vscale() { return Math.min(1, G.H / 620, G.W / 700); }
  function vw() { return G.W / vscale(); }
  function vh() { return G.H / vscale(); }
  // a linha do chão fica acima dos botões (ao alto há duas filas deles)
  function chaoY() {
    const reserva = G.W < 560 && G.H > G.W ? 236 : 122;
    return Math.min(vh() * 0.86, Math.max(vh() * 0.55, (G.H - reserva) / vscale()));
  }
  function sx(x) { return x - camX + vw() / 2; }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function fala(t) { if (G.audio && G.audio.fala) G.audio.fala(t); }
  function diz(t, forte) { if (forte || tempo - falaT > 4) { fala(t); falaT = tempo; } }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#ffffff' }); }
  function Z() { return ZONAS[zona]; }
  function vel(tipo) { return DIF.V[tipo] * (1 + (ronda - 1) * DIF.RONDA_MAIS); }
  function classe(nome, on) {
    if (classes[nome] === on) return;
    classes[nome] = on;
    if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, on);
  }
  function limpaClasses() {
    classes = {};
    if (typeof document !== 'undefined' && document.body) document.body.classList.remove('cc-recarga', 'cc-apito-espera', 'cc-descansa', 'cc-mira', 'cc-agua');
  }

  /* ---------- os animais de Lego: cada um é uma lista de tijolos (virado para a direita, pés em y=0) ----------
     [x, y, largura, altura, cor, papel]  papel: '' corpo, pA/pB pernas, cab cabeça, cauda, asa, tromba */
  function modeloBase(tipo, branco) {
    switch (tipo) {
      case 'coelho': {
        const C = branco ? '#f1f3f5' : '#a1887f', D = branco ? '#dee2e6' : '#8d6e63';
        return { cp: [-12, -14], p: [
          [-11, -7, 8, 7, D, 'pA'], [4, -6, 5, 6, D, 'pB'], [-12, -17, 22, 11, C, ''], [-17, -17, 6, 6, '#ffffff', 'cauda'],
          [6, -27, 12, 11, C, 'cab'], [7, -39, 3.5, 12, C, 'cab'], [12, -38, 3.5, 11, C, 'cab'], [8, -36, 1.6, 8, '#ffadc6', 'cab'],
          [14, -24, 2.6, 2.6, '#222', 'cab'], [17, -21, 2, 2, '#ff8fab', 'cab']] };
      }
      case 'pato':
        return { cp: [-14, -8], ap: [0, -13], p: [
          [-14, -10, 26, 10, '#a1887f', ''], [-19, -11, 6, 5, '#5d4037', 'cauda'], [9, -10, 10, 2, '#ffffff', ''],
          [9, -19, 10, 10, '#2d6a4f', 'cab'], [18, -15, 7, 3.5, '#f4a261', 'cab'], [14, -17, 2.2, 2.2, '#111', 'cab'],
          [-6, -16, 14, 6, '#6d4c41', 'asa'], [0, -12, 8, 2, '#4361ee', 'asa']] };
      case 'veado': {
        const C = '#b5651d', D = '#8b4513', A = '#e9d8a6';
        return { cp: [-22, -40], p: [
          [-19, -27, 5, 27, D, 'pA'], [-12, -27, 5, 27, D, 'pB'], [9, -27, 5, 27, D, 'pB'], [15, -27, 5, 27, D, 'pA'],
          [-22, -43, 44, 17, C, ''], [-26, -43, 5, 7, '#ffffff', 'cauda'],
          [13, -58, 9, 17, C, 'cab'], [14, -66, 17, 10, C, 'cab'], [29, -62, 4, 4, '#222', 'cab'], [22, -63, 2.4, 2.4, '#111', 'cab'],
          [14, -70, 4, 4, '#f5deb3', 'cab'], [17, -84, 3, 16, A, 'cab'], [12, -80, 6, 3, A, 'cab'], [20, -79, 7, 3, A, 'cab'], [23, -86, 3, 8, A, 'cab']] };
      }
      case 'raposa': {
        const O = '#e76f2e', W = '#ffffff', P = '#3d2b1f';
        return { cp: [-16, -20], p: [
          [-14, -12, 4, 12, P, 'pA'], [-8, -12, 4, 12, P, 'pB'], [8, -12, 4, 12, P, 'pB'], [13, -12, 4, 12, P, 'pA'],
          [-16, -22, 32, 11, O, ''], [8, -17, 8, 6, W, ''], [-34, -24, 19, 8, O, 'cauda'], [-39, -24, 6, 8, W, 'cauda'],
          [13, -31, 14, 10, O, 'cab'], [14, -37, 4, 6, O, 'cab'], [21, -37, 4, 6, O, 'cab'], [25, -26, 6, 4, W, 'cab'],
          [29, -27, 3, 3, '#111', 'cab'], [20, -28, 2.2, 2.2, '#111', 'cab']] };
      }
      case 'javali': {
        const C = '#5d4037', D = '#3e2723';
        return { cp: [-22, -28], p: [
          [-18, -12, 7, 12, D, 'pA'], [-10, -12, 7, 12, D, 'pB'], [8, -12, 7, 12, D, 'pB'], [15, -12, 7, 12, D, 'pA'],
          [-22, -32, 42, 22, C, ''], [-16, -36, 28, 4, D, ''], [-26, -30, 5, 6, D, 'cauda'],
          [16, -30, 17, 17, C, 'cab'], [31, -24, 6, 9, '#bc8f8f', 'cab'], [29, -17, 6, 3, '#ffffff', 'cab'],
          [18, -35, 6, 6, D, 'cab'], [25, -27, 2.6, 2.6, '#111', 'cab']] };
      }
      case 'urso': {
        const C = branco ? '#f8f9fa' : '#6d4c41', D = branco ? '#dee2e6' : '#4e342e', F = branco ? '#ced4da' : '#a1887f';
        return { cp: [-30, -46], p: [
          [-26, -20, 11, 20, D, 'pA'], [-14, -20, 11, 20, D, 'pB'], [10, -20, 11, 20, D, 'pB'], [21, -20, 11, 20, D, 'pA'],
          [-30, -52, 60, 34, C, ''], [-35, -48, 6, 6, C, 'cauda'],
          [22, -58, 25, 22, C, 'cab'], [23, -64, 7, 7, C, 'cab'], [38, -64, 7, 7, C, 'cab'], [42, -48, 9, 10, F, 'cab'],
          [48, -48, 4, 4, '#111', 'cab'], [36, -53, 3, 3, '#111', 'cab']] };
      }
      case 'lobo': {
        const C = '#8d99ae', D = '#6c757d', W = '#e9ecef';
        return { cp: [-19, -32], p: [
          [-16, -20, 5, 20, D, 'pA'], [-9, -20, 5, 20, D, 'pB'], [8, -20, 5, 20, D, 'pB'], [14, -20, 5, 20, D, 'pA'],
          [-19, -35, 38, 16, C, ''], [-6, -22, 22, 4, W, ''], [-35, -35, 17, 6, C, 'cauda'], [-38, -35, 5, 6, W, 'cauda'],
          [15, -43, 16, 13, C, 'cab'], [16, -50, 4, 7, C, 'cab'], [23, -50, 4, 7, C, 'cab'], [29, -38, 8, 6, W, 'cab'],
          [35, -38, 3, 3, '#111', 'cab'], [24, -40, 2.4, 2.4, '#ffd60a', 'cab']] };
      }
      case 'alce': {
        const C = '#5d4037', D = '#3e2723', A = '#e9d8a6';
        return { cp: [-30, -60], p: [
          [-27, -36, 7, 36, D, 'pA'], [-18, -36, 7, 36, D, 'pB'], [12, -36, 7, 36, D, 'pB'], [21, -36, 7, 36, D, 'pA'],
          [-30, -64, 60, 30, C, ''], [-6, -70, 22, 6, C, ''], [-35, -62, 5, 6, D, 'cauda'],
          [22, -78, 13, 22, C, 'cab'], [26, -82, 20, 13, C, 'cab'], [44, -80, 9, 13, D, 'cab'], [33, -79, 3, 3, '#111', 'cab'],
          [30, -70, 5, 9, D, 'cab'], [14, -98, 18, 8, A, 'cab'], [32, -100, 18, 8, A, 'cab'], [22, -90, 4, 8, A, 'cab'], [36, -92, 4, 10, A, 'cab']] };
      }
      case 'zebra': {
        const W = '#f8f9fa', K = '#111111';
        return { cp: [-22, -44], p: [
          [-19, -30, 5, 30, W, 'pA'], [-12, -30, 5, 30, W, 'pB'], [9, -30, 5, 30, W, 'pB'], [15, -30, 5, 30, W, 'pA'],
          [-22, -46, 44, 17, W, ''], [-14, -46, 3, 17, K, ''], [-5, -46, 3, 17, K, ''], [4, -46, 3, 17, K, ''], [12, -46, 3, 15, K, ''],
          [-26, -46, 5, 10, K, 'cauda'],
          [14, -62, 9, 18, W, 'cab'], [13, -66, 4, 18, K, 'cab'], [16, -70, 16, 10, W, 'cab'], [30, -66, 4, 6, K, 'cab'],
          [23, -67, 2.4, 2.4, '#111', 'cab'], [17, -74, 4, 5, W, 'cab']] };
      }
      case 'leao': {
        const Y = '#e9b949', M = '#9c5a1f';
        return { cp: [-24, -38], p: [
          [-20, -20, 7, 20, Y, 'pA'], [-12, -20, 7, 20, Y, 'pB'], [8, -20, 7, 20, Y, 'pB'], [16, -20, 7, 20, Y, 'pA'],
          [-24, -42, 48, 23, Y, ''], [-40, -40, 17, 4, Y, 'cauda'], [-45, -42, 6, 8, M, 'cauda'],
          [12, -60, 28, 30, M, 'cab'], [19, -54, 20, 18, Y, 'cab'], [36, -46, 5, 5, '#5d4037', 'cab'], [30, -50, 2.6, 2.6, '#111', 'cab']] };
      }
      case 'elefante': {
        const C = '#9aa0a6', D = '#868e96';
        return { cp: [-40, -74], tp: [58, -62], p: [
          [-34, -34, 15, 34, D, 'pA'], [-18, -34, 15, 34, D, 'pB'], [12, -34, 15, 34, D, 'pB'], [28, -34, 15, 34, D, 'pA'],
          [-40, -84, 80, 54, C, ''], [-45, -76, 6, 14, D, 'cauda'],
          [32, -92, 30, 32, C, 'cab'], [26, -90, 16, 30, D, 'cab'], [50, -80, 3, 3, '#111', 'cab'],
          [54, -62, 10, 14, C, 'tromba'], [56, -50, 9, 14, C, 'tromba'], [58, -38, 8, 12, C, 'tromba'], [48, -64, 12, 4, '#ffffff', 'cab']] };
      }
    }
    return modeloBase('coelho');
  }
  const MODELOS = {};
  function modelo(tipo, branco) {
    const k = tipo + (branco ? 'B' : '');
    if (!MODELOS[k]) {
      const m = modeloBase(tipo, branco);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9;
      m.pecas = m.p.map(function (a) {
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0] + a[2]); y0 = Math.min(y0, a[1]);
        return { x: a[0], y: a[1], w: a[2], h: a[3], c: a[4], r: a[5], pinos: a[2] >= 9 && a[3] >= 6 && a[5] !== 'pA' && a[5] !== 'pB' };
      });
      // a caixa para as rolhas acertarem (um bocadinho mais pequena do que o desenho)
      m.cx0 = x0 + 3; m.cx1 = x1 - 3; m.alt = -y0;
      MODELOS[k] = m;
    }
    return MODELOS[k];
  }
  // caixa do animal no mundo: {x0, x1, y0, y1} (y para baixo, chão em 0)
  function caixa(an) {
    const m = modelo(an.tipo, an.branco), k = an.k;
    const a = an.dir > 0 ? m.cx0 : -m.cx1, b = an.dir > 0 ? m.cx1 : -m.cx0;
    return { x0: an.x + a * k, x1: an.x + b * k, y0: an.y - m.alt * k * 0.95, y1: an.y - 2 };
  }

  /* ---------- tijolos de Lego ---------- */
  function tijolo(c, x, y, w, h, cor, pinos) {
    c.fillStyle = cor; c.fillRect(x, y, w, h);
    const s = Math.min(3, h * 0.25);
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x, y + h - s, w, s);
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, y, w, Math.min(2, h * 0.2));
    if (pinos) {
      const n = Math.max(1, Math.round(w / 9)), pw = Math.min(5, (w / n) * 0.6);
      for (let i = 0; i < n; i++) {
        const px = x + (i + 0.5) * w / n - pw / 2;
        c.fillStyle = cor; c.fillRect(px, y - 2.6, pw, 2.6);
        c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(px, y - 2.6, pw * 0.35, 2.6);
      }
    }
  }
  function desenhaModelo(c, m, an, t) {
    for (const p of m.pecas) {
      c.save();
      if (p.r === 'pA' || p.r === 'pB') {
        const a = Math.sin(an.passo + (p.r === 'pB' ? Math.PI : 0)) * 0.5 * an.amp;
        c.translate(p.x + p.w / 2, p.y); c.rotate(a); c.translate(-(p.x + p.w / 2), -p.y);
      } else if (p.r === 'cab') c.translate(0, an.cab || 0);
      else if (p.r === 'cauda') { c.translate(m.cp[0], m.cp[1]); c.rotate(Math.sin(an.cauda) * 0.4); c.translate(-m.cp[0], -m.cp[1]); }
      else if (p.r === 'asa' && m.ap) { c.translate(m.ap[0], m.ap[1]); c.rotate(Math.sin(an.asa) * 0.9); c.translate(-m.ap[0], -m.ap[1]); }
      else if (p.r === 'tromba' && m.tp) { c.translate(m.tp[0], m.tp[1] + (an.cab || 0)); c.rotate(Math.sin(t * 2 + an.id) * 0.18); c.translate(-m.tp[0], -m.tp[1]); }
      tijolo(c, p.x, p.y, p.w, p.h, p.c, p.pinos);
      c.restore();
    }
  }
  function icone(c, tipo, branco, x, y, alt, t) {
    const m = modelo(tipo, branco), k = alt / Math.max(30, m.alt);
    c.save(); c.translate(x, y); c.scale(k, k);
    desenhaModelo(c, m, { passo: 0, amp: 0, cab: 0, cauda: t * 6, asa: t * 8, id: 0 }, t);
    c.restore();
  }

  /* ---------- começar ---------- */
  S.enter = function () {
    limpaClasses();
    ronda = 1; tempo = 0; nid = 0; gid = 0; falaT = -10; popT = 0; fogoAntes = false; teclaLente = false;
    // o botão da mira telescópica (o main.js põe 🚪 no btnDoor antes de entrarmos)
    const bd = typeof document !== 'undefined' && document.getElementById && document.getElementById('btnDoor');
    if (bd) bd.textContent = '🔭';
    const bc = typeof document !== 'undefined' && document.getElementById && document.getElementById('btnChama');
    if (bc) bc.textContent = '🌊';   // entrar e sair da água (nos lagos com ponte)
    stats = { tiros: 0, acertos: 0, toques: 0, descansos: 0, apitos: 0, apanhados: 0, bossAcertos: 0, porZona: [], quem: {} };
    tempos = [];
    comecaZona(0);
    G.banner('🎯 Os Caçadores de Lego', 2600);
    diz('Somos caçadores de Lego! Vamos caçar os animais com a espingarda comprida!', true);
  };

  function comecaZona(z, meios) {
    zona = z; fase = 'jogo'; faseT = 0; tZona = 0;
    animais = []; balas = []; pecas = []; grupos = {}; parts = []; textos = []; ondas = []; bolas = [];
    apanhou = {}; reserva = [];
    for (const it of Z().lista) apanhou[it[0]] = 0;
    stats.porZona[z] = { toques: 0, descansos: 0, tiros: 0, acertos: 0 };
    cac = { x: 0, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, passo: 0, anda: false, meios: meios || DIF.MEIOS, invul: 1.5,
      desmonta: 0, partes: null, empurra: 0, mira: 0.05, aMira: false, miraFase: 0, rolhas: DIF.BALAS, recarga: 0, cd: 0,
      apitoCd: 0, descansa: 0, cabanaX: 0, coice: 0, semRolhasT: 0,
      lente: false, mx: 0, my: 0, lenteT: 0, lenteCoice: 0, alvoM: null, arrasto: null, agacha: 0, agua: null };
    camX = cac.x + vw() * 0.15;
    spawnT = 0.5;
    for (let i = 0; i < 3; i++) nasce(true);
  }

  /* ---------- quem é preciso caçar ---------- */
  function falta(tipo) {
    const it = Z().lista.find(function (l) { return l[0] === tipo; });
    return it ? Math.max(0, it[1] - (apanhou[tipo] || 0)) : 0;
  }
  function listaFeita() { return Z().lista.every(function (l) { return falta(l[0]) <= 0; }); }
  function brancoDe(tipo) { return !!(Z().branco && (tipo === 'coelho' || tipo === 'urso')); }

  /* ---------- os arbustos (sempre nos mesmos sítios em cada zona) ---------- */
  const ARB = 460;
  function arbusto(i) {
    if (h01(i * 7.31 + zona * 101.7) > 0.55) return null;
    const x = i * ARB + 60 + h01(i * 3.17 + zona * 13.3) * 340;
    if (lagoEm(x - 60) || lagoEm(x + 60)) return null;
    return { i: i, x: x, r: 38 + h01(i * 1.7 + zona) * 18 };
  }
  /* ---------- os lagos com ponte de Lego: com 🌊 o caçador salta para a água (pedido do Isaac, 2026-11-30) ---------- */
  function lago(i) {
    if (i === 0) return null;
    const cx = i * DIF.LAGO + 500 + h01(i * 4.7 + zona * 31.1) * 500;
    return { i: i, x0: cx - DIF.LAGO_L, x1: cx + DIF.LAGO_L, cx: cx };
  }
  function lagoEm(x) {
    const i = Math.round((x - 750) / DIF.LAGO);
    for (let k = i - 1; k <= i + 1; k++) { const l = lago(k); if (l && x > l.x0 + 20 && x < l.x1 - 20) return l; }
    return null;
  }
  function entraAgua() {
    const h = cac, l = lagoEm(h.x);
    if (!l || h.agua || !h.noChao || h.lente || h.desmonta > 0 || h.descansa > 0) return;
    h.agua = l; h.aMira = false; h.vy = 0;
    sfx('splash');
    for (let i = 0; i < 14; i++) parts.push({ x: h.x + rnd(-30, 30), y: 0, vx: rnd(-160, 160), vy: rnd(-420, -150), g: 1200, r: rnd(5, 9), t: 0, life: 0.8, cor: Z().neve ? '#caf0f8' : '#4cc9f0' });
    texto(Z().neve ? 'Brrr! Que fria! 🥶' : 'Splash! Que fresquinha! 💦', h.x, -130, '#ffffff');
    diz(Z().neve ? 'Brrr! A água está gelada! Mas aqui ninguém nos apanha!' : 'Splash! Estamos na água! Aqui os animais não nos conseguem atacar.', true);
  }
  function saiAgua() {
    const h = cac;
    if (!h.agua) return;
    h.agua = null; h.vy = -DIF.SALTO * 0.85; h.noChao = false;
    sfx('hop'); sfx('splash');
    for (let i = 0; i < 8; i++) parts.push({ x: h.x + rnd(-20, 20), y: 0, vx: rnd(-120, 120), vy: rnd(-360, -120), g: 1200, r: rnd(4, 8), t: 0, life: 0.7, cor: '#4cc9f0' });
  }
  function desenhaLago(c, l, t, frente) {
    const x0 = sx(l.x0), x1 = sx(l.x1), F = DIF.AGUA_FUNDO + 30, gelo = Z().neve;
    if (!frente) {
      // o buraco na placa de Lego, cheio de água
      c.fillStyle = '#6b4f2a'; c.fillRect(x0 - 8, 0, x1 - x0 + 16, F + 10);
      c.fillStyle = gelo ? '#90e0ef' : '#2a9df4'; c.fillRect(x0, 2, x1 - x0, F);
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 6; i++) { const x = x0 + ((i * 61 + t * 26) % (x1 - x0 - 30)); c.fillRect(x, 10 + (i % 3) * 12, 22, 3); }
      // a ponte de tijolos castanhos, com postes
      tijolo(c, x0 - 14, -10, x1 - x0 + 28, 12, '#a0522d', true);
      for (let x = x0 + 30; x < x1 - 10; x += 90) tijolo(c, x - 5, 2, 10, F - 4, '#7f5539', false);
    } else {
      // a água da frente, por cima das pernas de quem está lá dentro
      c.fillStyle = gelo ? 'rgba(144,224,239,.78)' : 'rgba(42,157,244,.72)'; c.fillRect(x0, 12, x1 - x0, F - 10);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath();
      for (let x = x0; x < x1; x += 24) { const y = 12 + Math.sin(t * 4 + x * 0.1) * 2.5; c.moveTo(x, y); c.lineTo(x + 14, y); }
      c.stroke();
    }
  }

  function arbustoPara(x, dir, maxd) {
    const i0 = Math.floor(x / ARB);
    let melhor = null, md = 1e9;
    for (let i = i0 - 2; i <= i0 + 2; i++) {
      const a = arbusto(i);
      if (!a) continue;
      const d = (a.x - x) * dir;
      if (d > 20 && d < maxd && d < md) { md = d; melhor = a; }
    }
    return melhor;
  }

  /* ---------- nascer animais ---------- */
  function novoAnimal(tipo, x, y, dir) {
    const an = { id: ++nid, tipo: tipo, branco: brancoDe(tipo), k: 1, x: x, y: y || 0, vx: 0, vy: 0, dir: dir || 1,
      estado: 'pasta', t: rnd(1, 3), vida: DIF.VIDA[tipo] || 1, vidaMax: DIF.VIDA[tipo] || 1, passo: rnd(0, TAU), amp: 0,
      cab: 0, cauda: rnd(0, TAU), asa: 0, flash: 0, perigo: !!PERIGOSOS[tipo], boss: false, pausa: rnd(0.5, 1.5),
      baseY: 0, fase: rnd(0, TAU), arb: null, aviso: 0 };
    if (tipo === 'pato') { an.estado = 'voa'; an.baseY = y; an.vx = dir * vel('pato') * rnd(0.85, 1.15); }
    else if (an.perigo) an.estado = 'passeia';
    animais.push(an);
    return an;
  }
  function nasce(inicio) {
    const z = Z();
    let vivos = 0, perigo = 0;
    const porTipo = {};
    for (const an of animais) { if (an.boss) continue; vivos++; if (an.perigo || z.perigo.indexOf(an.tipo) >= 0) perigo++; porTipo[an.tipo] = (porTipo[an.tipo] || 0) + 1; }
    if (vivos >= DIF.VIVOS) return;
    const opc = [];
    for (const it of z.lista) {
      const f = falta(it[0]) - (porTipo[it[0]] || 0);
      if (f > 0) opc.push([it[0], 3]);
    }
    if (!inicio) for (const p of z.perigo) if (perigo < DIF.PERIGO_MAX) opc.push([p, DIF.PERIGO_PESO]);
    if (!opc.length) for (const it of z.lista) opc.push([it[0], 1]);
    let tot = 0; for (const o of opc) tot += o[1];
    let r = Math.random() * tot, tipo = opc[0][0];
    for (const o of opc) { r -= o[1]; if (r <= 0) { tipo = o[0]; break; } }
    const W = vw();
    if (tipo === 'pato') {
      const lado = Math.random() < 0.5 ? -1 : 1;
      novoAnimal('pato', cac.x + lado * (W / 2 + rnd(60, 200)), -rnd(170, 320), -lado);
      return;
    }
    const lado = Math.random() < 0.8 ? cac.dir : -cac.dir;
    const x = cac.x + lado * (W / 2 + rnd(inicio ? -60 : 80, inicio ? 250 : 420));
    const an = novoAnimal(tipo, x, 0, Math.random() < 0.5 ? -1 : 1);
    if (Math.random() < (DIF.PAR[tipo] || 0) && vivos + 1 < DIF.VIVOS) {    // os lobos (e às vezes javalis e leões) andam aos pares
      const b = novoAnimal(tipo, x + lado * rnd(DIF.PAR_DIST[0], DIF.PAR_DIST[1]), 0, an.dir);
      b.pausa = an.pausa + rnd(0.4, 0.9);
    }
  }

  /* ---------- comandos ---------- */
  function paraMundo(px, py) {
    const vs = vscale();
    return { x: camX + px / vs - vw() / 2, y: py / vs - chaoY() };
  }
  function leInput() {
    const tecla = teclaLente; teclaLente = false;
    if (piloto) return autopiloto();
    const I = G.input;
    // ⬇ entra na mira; lá dentro o ⬇ baixa a mira (e com a mira já no chão, sai)
    const baixo = I.justPressed('down');
    const sai = baixo && cac.lente && cac.my >= limitesLente().y1 - 1;
    const inp = { ax: I.axis().x, salta: I.justPressed('jump'), fogo: I.isHeld('fire'),
      apito: I.justPressed('horn'), agua: I.justPressed('chama'), tap: I.tap ? paraMundo(I.tap.x, I.tap.y) : null, olha: 0,
      mira: I.justPressed('door') || tecla || (baixo && !cac.lente) || sai };
    if (cac.lente) {
      // na mira: as setas mexem a mira (sem o arrasto do joystick, que vai à parte), o toque aponta
      const ex = (I.isHeld('right') ? 1 : 0) - (I.isHeld('left') ? 1 : 0);
      const ey = (I.isHeld('down') ? 1 : 0) - (I.isHeld('up') || I.isHeld('jump') ? 1 : 0);
      inp.lx = ex; inp.ly = ey; inp.salta = false;
      inp.toque = I.tap ? { x: I.tap.x, y: I.tap.y } : null; inp.tap = null;
      inp.drag = I.drag && I.drag.on ? { id: I.drag.id, dx: I.drag.dx, dy: I.drag.dy } : null;
    }
    return inp;
  }

  /* ---------- update ---------- */
  S.update = function (dt) {
    dt = Math.min(dt, 1 / 30);
    tempo += dt; faseT += dt;
    if (fase === 'festa' || fase === 'fim') {
      atualizaFesta(dt);
    } else {
      tZona += dt;
      const inp = leInput();
      atualizaCacador(dt, inp);
      if (fase === 'jogo') {
        spawnT -= dt;
        if (spawnT <= 0) { spawnT = 0.7; nasce(false); }
      }
      atualizaAnimais(dt);
      atualizaBalas(dt);
      atualizaAtaques(dt);
    }
    atualizaPecas(dt);
    for (const p of parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt;
      if (p.chao && p.y > 0) { p.y = 0; p.vy *= -0.3; p.vx *= 0.7; }
    }
    parts = parts.filter(function (p) { return p.t < p.life; });
    for (const tx of textos) { tx.age += dt; tx.y -= 40 * dt; }
    textos = textos.filter(function (tx) { return tx.age < tx.life; });
    // a câmara segue o caçador e olha um bocadinho para a frente
    // (na mira telescópica a câmara fica onde a mira está, para a lente ver o mundo ali)
    if (cac.lente) camX = cac.mx;
    else {
      const alvo = cac.x + cac.dir * vw() * 0.15;
      camX += (alvo - camX) * Math.min(1, dt * 3.2);
    }
    classe('cc-recarga', cac.rolhas <= 0);
    classe('cc-apito-espera', cac.apitoCd > 0);
    classe('cc-descansa', cac.descansa > 0 || fase === 'festa' || fase === 'fim');
    classe('cc-agua', !cac.lente && (!!cac.agua || (cac.noChao && cac.desmonta <= 0 && !!lagoEm(cac.x))));
  };

  /* ---------- o caçador ---------- */
  function atualizaCacador(dt, inp) {
    const h = cac;
    h.invul = Math.max(0, h.invul - dt);
    h.cd = Math.max(0, h.cd - dt);
    h.apitoCd = Math.max(0, h.apitoCd - dt);
    h.coice = Math.max(0, h.coice - dt);
    h.semRolhasT = Math.max(0, h.semRolhasT - dt);
    // recarregar: uma rolha de cada vez, sozinho
    if (h.rolhas < DIF.BALAS) {
      h.recarga += dt;
      if (h.recarga >= DIF.RECARGA) { h.recarga = 0; h.rolhas++; sfx('clic'); }
    } else h.recarga = 0;

    h.lenteCoice = Math.max(0, h.lenteCoice - dt * 5);
    h.agacha += ((h.lente ? 1 : 0) - h.agacha) * Math.min(1, dt * (h.lente ? 10 : 4));
    if (h.lente) h.lenteT = Math.min(1, h.lenteT + dt * 5);
    if (h.descansa > 0) {
      h.descansa -= dt;
      h.vx = 0; h.aMira = false; saiLente(); h.agua = null;
      if (h.descansa <= 0) {
        h.descansa = 0; h.meios = DIF.MEIOS; h.invul = 3; h.rolhas = DIF.BALAS;
        sfx('heart'); texto('Já descansei!', h.x, -130, '#ffe066');
        diz('Já descansei! Vamos!', true);
      }
      return;
    }
    if (h.desmonta > 0) {
      h.desmonta -= dt;
      h.aMira = false; saiLente();
      h.x += h.empurra * dt; h.empurra *= Math.pow(0.08, dt);
      gravidade(h, dt);
      if (h.desmonta <= 0) {
        h.desmonta = 0; h.partes = null;
        if (h.meios <= 0) vaiDescansar();
        else sfx('monta');
      }
      return;
    }

    // a mira telescópica 🔭: entra / sai
    if (inp.mira) { if (h.lente) saiLente(); else entraLente(); }
    if (h.lente) { atualizaLente(dt, inp); fogoAntes = !!inp.fogo; return; }

    // 🌊 a água: entra (num lago, em cima da ponte) e sai (🌊 outra vez, ou ⬆)
    if (inp.agua) { if (h.agua) saiAgua(); else entraAgua(); }
    else if (h.agua && inp.salta) { saiAgua(); inp.salta = false; }
    // andar (com a mira na mão anda-se devagar; na água ainda mais devagar)
    const ax = clamp(inp.ax || 0, -1, 1);
    const v = DIF.VEL * (h.aMira ? DIF.VEL_MIRA : 1) * (h.agua ? DIF.AGUA_VEL : 1);
    h.vx = ax * v;
    if (Math.abs(ax) > 0.15) h.dir = ax > 0 ? 1 : -1;
    else if (inp.olha) h.dir = inp.olha;
    h.x += h.vx * dt;
    if (h.agua) {
      h.x = clamp(h.x, h.agua.x0 + 28, h.agua.x1 - 28);
      if (Math.random() < dt * (Math.abs(h.vx) > 20 ? 9 : 2)) parts.push({ x: h.x + rnd(-24, 24), y: 10, vx: rnd(-30, 30), vy: rnd(-90, -40), r: rnd(3, 6), t: 0, life: 0.6, cor: 'rgba(255,255,255,.8)' });
    }
    h.anda = Math.abs(h.vx) > 20 && h.noChao;
    if (h.anda) h.passo += dt * Math.abs(h.vx) / 26;
    if (inp.salta && h.noChao) { h.vy = -DIF.SALTO; h.noChao = false; sfx('hop'); }
    gravidade(h, dt);

    // a espingarda: segurar 🎯 = mira que sobe e desce; largar = dispara
    if (h.aMira && !inp.fogo) {
      h.aMira = false;
      dispara(h.mira, 0);
    }
    if (inp.fogo && !fogoAntes && !h.aMira) {
      if (h.rolhas > 0) { h.aMira = true; h.miraFase = 0; }
      else semRolhas();
    }
    fogoAntes = !!inp.fogo;
    if (h.aMira) {
      h.miraFase += dt * DIF.MIRA_VEL;
      h.mira = DIF.MIRA_MIN + (DIF.MIRA_MAX - DIF.MIRA_MIN) * (0.5 - 0.5 * Math.cos(h.miraFase));
    } else h.mira += (0.05 - h.mira) * Math.min(1, dt * 6);
    // tocar no ecrã: dispara para lá (com um bocadinho de desvio)
    if (inp.tap && !h.aMira) {
      if (h.rolhas <= 0) semRolhas();
      else if (h.cd <= 0) {
        const dx = inp.tap.x - h.x;
        if (Math.abs(dx) > 10) h.dir = dx > 0 ? 1 : -1;
        const a = anguloPara(inp.tap.x, inp.tap.y, true);
        dispara(clamp(a, -0.4, 1.45), rnd(-DIF.DESVIO, DIF.DESVIO));
      }
    }
    // o apito: os escondidos saem dos arbustos e vêm patos
    if (inp.apito) {
      if (h.apitoCd <= 0) apita();
      else sfx('beep');
    }
  }
  /* ---------- a mira telescópica: vê-se pela espingarda, ampliado ---------- */
  // até onde a mira pode ir (no mundo): à frente do caçador, do chão até ao céu
  function limitesLente() {
    return { r0: DIF.LENTE_PERTO, r1: DIF.LENTE_LONGE, y0: -Math.min(DIF.LENTE_TOPO, chaoY() - 50), y1: 12 };
  }
  function prendeLente() {
    const h = cac, L = limitesLente();
    const r = clamp((h.mx - h.x) * h.dir, L.r0, L.r1);
    h.mx = h.x + h.dir * r;
    h.my = clamp(h.my, L.y0, L.y1);
  }
  function entraLente() {
    const h = cac;
    if (h.lente || h.desmonta > 0 || h.descansa > 0 || (fase !== 'jogo' && fase !== 'boss')) return;
    h.lente = true; h.lenteT = 0; h.aMira = false; h.vx = 0; h.alvoM = null; h.arrasto = null;
    h.mx = h.x + h.dir * 430; h.my = -60;
    prendeLente();
    camX = h.mx;
    classe('cc-mira', true);
    sfx('clic');
  }
  function saiLente() {
    const h = cac;
    if (!h || !h.lente) return;
    h.lente = false; h.alvoM = null; h.arrasto = null;
    classe('cc-mira', false);
  }
  // o tremer da mão (no mundo): duas ondas misturadas, para não ser fácil; o coice sobe a mira
  function tremeLente() {
    const a = DIF.LENTE_TREME, t = tempo;
    return { x: (Math.sin(t * 1.3) * 0.6 + Math.sin(t * 3.1 + 1.7) * 0.4) * a,
      y: (Math.cos(t * 1.1 + 0.4) * 0.6 + Math.sin(t * 2.7 + 0.9) * 0.4) * a - cac.lenteCoice * DIF.LENTE_COICE };
  }
  // a lente no ecrã (em píxeis): ao alto fica por cima das duas filas de botões
  function geoLente() {
    const W = G.W, H = G.H;
    if (H > W) {
      const livre = H - 236;
      const r = Math.max(60, Math.min(W * 0.46, livre * 0.46));
      return { x: W / 2, y: Math.max(r + 8, livre / 2 + 20), r: r };
    }
    return { x: W / 2, y: H / 2, r: Math.max(60, Math.min(H * 0.45, W * 0.3)) };
  }
  function escalaLente() { return vscale() * DIF.LENTE_ZOOM; }
  function atualizaLente(dt, inp) {
    const h = cac;
    h.vx = 0; h.anda = false;
    gravidade(h, dt);
    // mexer a mira: setas / ⬆
    const ex = inp.lx || 0, ey = inp.ly || 0;
    if (ex || ey) { h.mx += ex * DIF.LENTE_VEL * dt; h.my += ey * DIF.LENTE_VEL * dt; h.alvoM = null; }
    // arrastar o dedo: a mira vai para onde o dedo vai
    if (inp.drag) {
      const k = DIF.LENTE_ARRASTO / escalaLente();
      if (h.arrasto && h.arrasto.id === inp.drag.id) {
        const ddx = inp.drag.dx - h.arrasto.dx, ddy = inp.drag.dy - h.arrasto.dy;
        if (ddx || ddy) { h.mx += ddx * k; h.my += ddy * k; h.alvoM = null; }
      }
      h.arrasto = { id: inp.drag.id, dx: inp.drag.dx, dy: inp.drag.dy };
    } else h.arrasto = null;
    // tocar no ecrã: a mira desliza para lá
    if (inp.toque) {
      const g = geoLente(), k = escalaLente(), tr = tremeLente();
      h.alvoM = { x: h.mx + tr.x + (inp.toque.x - g.x) / k, y: h.my + tr.y + (inp.toque.y - g.y) / k };
    }
    if (h.alvoM) {
      const f = Math.min(1, dt * 9);
      h.mx += (h.alvoM.x - h.mx) * f; h.my += (h.alvoM.y - h.my) * f;
      if (Math.abs(h.alvoM.x - h.mx) < 1 && Math.abs(h.alvoM.y - h.my) < 1) h.alvoM = null;
    }
    prendeLente();
    // a espingarda aponta para a mira
    const p0 = ponta(h.mira);
    h.mira = clamp(Math.atan2(p0.y - h.my, Math.max(1, (h.mx - p0.x) * h.dir)), -0.4, 1.45);
    // 🎯 dispara logo para o meio da cruz
    if (inp.fogo && !fogoAntes) {
      if (h.rolhas <= 0) semRolhas();
      else if (h.cd <= 0) {
        const tr = tremeLente();
        disparaLente(h.mx + tr.x, h.my + tr.y);
      }
    }
    if (inp.apito) {
      if (h.apitoCd <= 0) apita();
      else sfx('beep');
    }
  }
  function disparaLente(tx, ty) {
    const h = cac;
    const p = ponta(h.mira);
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
    balas.push({ x: p.x, y: p.y, vx: dx / d * DIF.LENTE_TIRO_V, vy: dy / d * DIF.LENTE_TIRO_V, t: 0, reta: true, resta: d,
      cor: escolhe(['#e3242b', '#1e6fd9', '#ffcf1a', '#1fae4b']) });
    h.rolhas--; h.cd = DIF.CD; h.coice = 0.15; h.lenteCoice = 1; h.recarga = Math.min(h.recarga, 0);
    stats.tiros++; stats.porZona[zona].tiros++; stats.lente = (stats.lente || 0) + 1;
    sfx('canhao');
    for (let i = 0; i < 5; i++) parts.push({ x: p.x, y: p.y, vx: h.dir * rnd(40, 160), vy: rnd(-60, 20), t: 0, life: 0.4, cor: '#f1f3f5', r: rnd(3, 6), tipo: 'fumo' });
  }

  function gravidade(h, dt) {
    if (!h.noChao || h.y < 0) {
      h.vy += DIF.GRAV * dt; h.y += h.vy * dt;
      if (h.y >= 0) { h.y = 0; h.vy = 0; h.noChao = true; }
      else h.noChao = false;
    }
  }
  function semRolhas() {
    sfx('clic');
    if (cac.semRolhasT <= 0) { texto('A recarregar...', cac.x, -150, '#ffd166'); cac.semRolhasT = 1.2; }
  }

  // a ponta da espingarda (no mundo) para um ângulo de mira
  function ponta(a) {
    const h = cac, K = DIF.ESC;
    const hx = 9.2 + Math.cos(a) * 18.5, hy = -47 - Math.sin(a) * 18.5;
    return { x: h.x + h.dir * K * (hx + Math.cos(a) * 44), y: h.y + K * agachaK() * (hy - Math.sin(a) * 44) };
  }
  function agachaK() { return 1 - 0.18 * (cac.agacha || 0); }
  // o ângulo para a rolha chegar a (tx, ty); com 'cai' conta com a rolha a cair
  function anguloPara(tx, ty, cai) {
    let a = 0.1;
    for (let i = 0; i < 3; i++) {
      const p = ponta(a);
      const dx = Math.max(1, (tx - p.x) * cac.dir), up = p.y - ty;
      if (!cai) { a = Math.atan2(up, dx); continue; }
      const v = DIF.TIRO_V, g = DIF.TIRO_G;
      const disc = v * v * v * v - g * (g * dx * dx + 2 * up * v * v);
      a = disc < 0 ? Math.atan2(up, dx) + 0.2 : Math.atan((v * v - Math.sqrt(disc)) / (g * dx));
    }
    return a;
  }
  function dispara(a, desvio) {
    const h = cac;
    if (h.rolhas <= 0 || h.cd > 0) { if (h.rolhas <= 0) semRolhas(); return; }
    const p = ponta(a), ang = a + (desvio || 0);
    balas.push({ x: p.x, y: p.y, vx: h.dir * Math.cos(ang) * DIF.TIRO_V, vy: -Math.sin(ang) * DIF.TIRO_V, t: 0, cor: escolhe(['#e3242b', '#1e6fd9', '#ffcf1a', '#1fae4b']) });
    h.rolhas--; h.cd = DIF.CD; h.coice = 0.15; h.recarga = Math.min(h.recarga, 0);
    stats.tiros++; stats.porZona[zona].tiros++;
    sfx('canhao');
    for (let i = 0; i < 5; i++) parts.push({ x: p.x, y: p.y, vx: h.dir * rnd(40, 160), vy: rnd(-60, 20), t: 0, life: 0.4, cor: '#f1f3f5', r: rnd(3, 6), tipo: 'fumo' });
  }
  function apita() {
    const h = cac;
    h.apitoCd = DIF.APITO_CD; stats.apitos++;
    sfx('apito');
    texto('Piiii!', h.x, -150, '#ffffff');
    let saiu = 0;
    for (const an of animais) {
      if (an.estado === 'esconde' && Math.abs(an.x - h.x) < DIF.APITO_R) { sai(an); saiu++; }
    }
    if (saiu) diz('Piii! Saiam dos arbustos!');
    if (fase === 'jogo') {
      const lado = Math.random() < 0.5 ? -1 : 1;
      novoAnimal('pato', h.x + lado * (vw() / 2 + 80), -rnd(190, 300), -lado);
      if (falta('pato') > 1) novoAnimal('pato', h.x + lado * (vw() / 2 + 220), -rnd(170, 260), -lado);
    }
  }

  /* ---------- ai, apanharam o caçador: desmonta-se e volta a montar ---------- */
  function atingido(origemX, quem) {
    const h = cac;
    // na água nenhum animal consegue atacar: nem os ursos, nem as bolas e as ondas do grande (pedido do Isaac, 2026-11-30)
    if (h.agua) return false;
    if (h.invul > 0 || h.desmonta > 0 || h.descansa > 0 || fase !== 'jogo' && fase !== 'boss') return false;
    h.meios = Math.max(0, h.meios - 1);
    h.desmonta = DIF.DESMONTA; h.invul = DIF.DESMONTA + DIF.INVUL; h.aMira = false; saiLente();
    h.empurra = (h.x >= origemX ? 1 : -1) * DIF.EMPURRAO * 2.2;
    h.partes = {};
    for (const n of ['cabeca', 'tronco', 'bracoF', 'bracoT', 'pernas']) {
      const baixo = { cabeca: 52, tronco: 30, bracoF: 34, bracoT: 34, pernas: 2 }[n];
      h.partes[n] = { tx: rnd(-46, 46), ty: baixo + rnd(-4, 4), tr: rnd(-2.2, 2.2), dx: 0, dy: 0, r: 0 };
    }
    stats.toques++; stats.porZona[zona].toques++;
    stats.quem[quem || '?'] = (stats.quem[quem || '?'] || 0) + 1;
    sfx('desmonta'); G.shake = Math.max(G.shake || 0, 0.3);
    texto('Ups!', h.x, -120, '#ffd166');
    if (h.meios > 0 && Math.random() < 0.35) diz(escolhe(['Ups! Desmontei-me!', 'Monta, monta, monta!', 'Ai, as minhas peças!']));
    return true;
  }
  function vaiDescansar() {
    const h = cac;
    h.descansa = DIF.DESCANSO; h.cabanaX = h.x; h.y = 0; h.vy = 0; h.noChao = true; saiLente();
    stats.descansos++; stats.porZona[zona].descansos++;
    ondas = []; bolas = [];
    // os animais que carregam acalmam-se e vão-se embora
    for (const an of animais) {
      if (an.boss) { an.ataqueT = DIF.DESCANSO + 2; an.estado = 'luta'; continue; }
      if (an.perigo) { an.estado = 'passeia'; an.pausa = DIF.DESCANSO + 3; an.dir = an.x >= h.x ? 1 : -1; }
    }
    sfx('poof');
    diz('Estou cansado. Vou descansar à cabana!', true);
  }

  /* ---------- as rolhas a voar ---------- */
  function atualizaBalas(dt) {
    for (const b of balas) {
      // a rolha da mira telescópica vai a direito e muito depressa: passos pequenos para não saltar por cima de ninguém
      const n = b.reta ? Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 12)) : 3;
      for (let s = 0; s < n && !b.fim; s++) {
        const d = dt / n;
        if (b.reta) {
          const v = Math.hypot(b.vx, b.vy) || 1, passo = Math.min(b.resta, v * d);
          b.x += b.vx / v * passo; b.y += b.vy / v * passo; b.resta -= passo;
        } else { b.vy += DIF.TIRO_G * d; b.x += b.vx * d; b.y += b.vy * d; }
        for (const an of animais) {
          if (an.estado === 'esconde' || an.morto) continue;
          const cx = caixa(an);
          if (b.x > cx.x0 - 4 && b.x < cx.x1 + 4 && b.y > cx.y0 - 4 && b.y < cx.y1 + 4) { acerta(an, b); b.fim = true; break; }
        }
        if (!b.fim && b.reta && b.resta <= 0.5 && b.y < -4) {
          // chegou ao meio da cruz sem acertar em ninguém: um "puf" no ar e assusta quem está perto
          b.fim = true;
          assustaPerto(b.x, 140);
          for (let i = 0; i < 5; i++) parts.push({ x: b.x, y: b.y, vx: rnd(-90, 90), vy: rnd(-90, 30), t: 0, life: 0.45, cor: '#f1f3f5', r: rnd(3, 5), tipo: 'fumo' });
        }
        if (!b.fim && (b.y >= 0 || (b.reta && b.resta <= 0.5))) {
          b.fim = true;
          assustaPerto(b.x, 170);
          for (let i = 0; i < 4; i++) parts.push({ x: b.x, y: -2, vx: rnd(-80, 80), vy: rnd(-160, -60), g: 600, t: 0, life: 0.5, cor: '#8d6e63', r: 3, tipo: 'quadrado' });
        }
      }
      b.t += dt;
      if (b.t > 2.5 || Math.abs(b.x - cac.x) > 1800) b.fim = true;
    }
    balas = balas.filter(function (b) { return !b.fim; });
  }
  function assustaPerto(x, r) {
    for (const an of animais) {
      if (an.morto || an.boss) continue;
      if (Math.abs(an.x - x) > r) continue;
      if (PRESAS[an.tipo] && an.estado === 'pasta') foge(an, an.x >= cac.x ? 1 : -1);
      else if (an.tipo === 'pato') { an.baseY -= 70; an.vx *= 1.3; sfx('quack'); }
    }
  }
  function acerta(an, b) {
    stats.acertos++; stats.porZona[zona].acertos++;
    an.vida--;
    if (an.boss) stats.bossAcertos++;
    if (an.vida <= 0) { desmonta(an); return; }
    an.flash = 0.4;
    sfx('quebra');
    // cada rolha tira-lhe um pino
    parts.push({ x: b.x, y: b.y, vx: rnd(-120, 120), vy: rnd(-340, -200), g: 1200, t: 0, life: 1.1, cor: modelo(an.tipo, an.branco).pecas.find(function (p) { return p.r === ''; }).c, r: 5, tipo: 'pino', chao: true });
    if (an.boss) {
      if (an.vida === Math.ceil(an.vidaMax / 2)) diz('Boa! Já está a meio!');
    } else if (an.perigo && an.estado !== 'carga' && an.estado !== 'salta') { an.estado = 'tonto'; an.t = 0.6; an.vx = 0; }   // a carregar não param!
    else if (PRESAS[an.tipo] && an.estado === 'pasta') foge(an, an.x >= cac.x ? 1 : -1);    // o javali leva uma e foge
  }

  /* ---------- desmontar um animal: as peças saltam ---------- */
  function desmonta(an) {
    an.morto = true;
    const m = modelo(an.tipo, an.branco), k = an.k;
    const g = ++gid;
    grupos[g] = { tipo: an.tipo, branco: an.branco, restam: 0, boss: an.boss };
    for (const p of m.pecas) {
      if (p.w * p.h < 8) continue;               // os olhos e narizes pequeninos não contam
      const cx = an.x + an.dir * k * (p.x + p.w / 2), cy = an.y + k * (p.y + p.h / 2);
      pecas.push({ x: cx, y: cy, vx: rnd(-220, 220) * (an.boss ? 1.6 : 1) + an.vx * 0.3, vy: rnd(-520, -240), r: rnd(0, TAU), vr: rnd(-9, 9),
        w: p.w * k, h: p.h * k, c: p.c, g: g, t: 0, estado: 'voa' });
      grupos[g].restam++;
    }
    animais = animais.filter(function (a) { return a !== an; });
    sfx('desmonta');
    if (an.boss) { G.shake = Math.max(G.shake || 0, 0.6); sfx('smash'); }
    stats.apanhados++;
    if (!an.boss && apanhou[an.tipo] !== undefined && falta(an.tipo) > 0) {
      apanhou[an.tipo]++;
      texto(falta(an.tipo) > 0 ? 'Apanhado!' : 'Já está!', an.x, an.y - 70 * k, '#ffffff');
    } else if (!an.boss) texto('Apanhado!', an.x, an.y - 70 * k, '#ffffff');
    if (an.boss) bossDesmontado(an);
    else if (fase === 'jogo' && listaFeita()) chamaBoss();
  }

  /* ---------- as peças no chão: o caçador apanha-as ---------- */
  function atualizaPecas(dt) {
    const h = cac;
    const pode = h.desmonta <= 0 && h.descansa <= 0;
    for (const p of pecas) {
      p.t += dt;
      if (p.estado === 'voa' || p.estado === 'chao') {
        p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.y > -p.h / 2) {
          p.y = -p.h / 2;
          if (Math.abs(p.vy) > 120) { p.vy *= -0.35; p.vx *= 0.6; p.vr *= 0.5; }
          else { p.vy = 0; p.vx *= Math.pow(0.02, dt); p.vr = 0; p.estado = 'chao'; }
        }
        const perto = pode && Math.abs(p.x - h.x) < DIF.IMA && p.t > 0.35;
        if (perto || p.t > DIF.PECAS_T || fase === 'festa' || fase === 'fim') p.estado = 'ima';
      } else if (p.estado === 'ima') {
        const tx = h.x, ty = h.y - 50;
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
        const v = 500 + p.t * 260;
        p.x += dx / d * Math.min(d, v * dt); p.y += dy / d * Math.min(d, v * dt); p.r += 10 * dt;
        if (d < 22) { p.fim = true; apanhaPeca(p); }
      }
    }
    pecas = pecas.filter(function (p) { return !p.fim; });
  }
  function apanhaPeca(p) {
    if (tempo - popT > 0.05) { sfx('pop'); popT = tempo; }
    const g = grupos[p.g];
    if (!g) return;
    g.restam--;
    if (g.restam <= 0) {
      delete grupos[p.g];
      // o animal volta a montar-se na nossa reserva
      reserva.push({ tipo: g.tipo, branco: g.branco, boss: g.boss });
      G.addStars(g.boss ? 5 : 1);
      sfx('monta');
      texto(g.boss ? '+⭐⭐⭐⭐⭐' : '+⭐', cac.x, cac.y - 120, '#ffe066');
    }
  }

  /* ---------- os animais ---------- */
  function foge(an, dir) {
    an.estado = 'foge'; an.dir = dir; an.t = rnd(1.6, 3);
    const p = DIF.ESCONDE_P[an.tipo] || 0;
    an.arb = Math.random() < p ? arbustoPara(an.x, dir, 420) : null;
  }
  function sai(an) {
    an.estado = 'foge'; an.dir = an.x >= cac.x ? 1 : -1; an.t = rnd(1.5, 2.5); an.arb = null;
    texto('!', an.x, -60, '#ffd60a');
  }
  function atualizaAnimais(dt) {
    const h = cac;
    for (const an of animais) {
      an.flash = Math.max(0, an.flash - dt);
      an.cauda += dt * (an.estado === 'pasta' || an.estado === 'passeia' ? 5 : 12);
      if (an.boss) atualizaBoss(an, dt);
      else if (an.tipo === 'pato') atualizaPato(an, dt);
      else if (an.perigo) atualizaPerigoso(an, dt);
      else atualizaPresa(an, dt);
      const v = Math.abs(an.vx);
      an.amp += ((v > 15 ? 1 : 0) - an.amp) * Math.min(1, dt * 8);
      an.passo += dt * (v / (14 * an.k) + 1);
      // tocar no caçador: só os que carregam (e o grande) desmontam o caçador
      if (an.estado === 'carga' || an.estado === 'salta' || an.boss) {
        const cx = caixa(an);
        if (!h.agua && h.x + 13 > cx.x0 && h.x - 13 < cx.x1 && h.y - 88 < cx.y1 && h.y > cx.y0 + 6) atingido(an.x, an.boss ? 'grande' : an.tipo);
      }
    }
    // os que ficaram muito longe vão-se embora (nascem outros)
    animais = animais.filter(function (an) { return an.boss || Math.abs(an.x - h.x) < DIF.LONGE; });
  }
  function atualizaPresa(an, dt) {
    const h = cac, d = Math.abs(an.x - h.x);
    const ALE = DIF.ALERTA[an.tipo] || 300;
    if (an.estado === 'pasta') {
      an.t -= dt;
      if (an.t <= 0) {
        // ora come, ora dá uns passos
        if (Math.abs(an.vx) > 1 || Math.random() < 0.4) { an.vx = 0; an.t = rnd(1.2, 3); }
        else { an.dir = Math.random() < 0.5 ? -1 : 1; an.vx = an.dir * vel(an.tipo) * 0.15; an.t = rnd(0.8, 1.8); }
      }
      an.cab += ((an.vx === 0 ? 7 : 0) - an.cab) * Math.min(1, dt * 4);
      an.x += an.vx * dt;
      an.y = an.tipo === 'coelho' && an.vx !== 0 ? -Math.abs(Math.sin(an.passo)) * 6 : 0;
      const parado = Math.abs(h.vx) < 20 && h.noChao;
      if (h.descansa <= 0 && d < ALE * (parado ? 0.65 : 1)) foge(an, an.x >= h.x ? 1 : -1);
    } else if (an.estado === 'foge') {
      an.cab += (0 - an.cab) * Math.min(1, dt * 8);
      if (an.arb) an.dir = an.arb.x >= an.x ? 1 : -1;
      an.vx = an.dir * vel(an.tipo);
      an.x += an.vx * dt;
      an.y = an.tipo === 'coelho' ? -Math.abs(Math.sin(an.passo * 0.9)) * 26 : (an.tipo === 'veado' ? -Math.abs(Math.sin(an.passo * 0.7)) * 14 : 0);
      if (an.arb && Math.abs(an.x - an.arb.x) < 14) {
        an.estado = 'esconde'; an.x = an.arb.x; an.vx = 0; an.y = 0; an.t = rnd(DIF.ESCONDE[0], DIF.ESCONDE[1]);
      } else {
        an.t -= dt;
        if (an.t <= 0) {
          if (d > ALE + 160) { an.estado = 'pasta'; an.vx = 0; an.t = rnd(1, 2); an.y = 0; }
          else an.t = 0.6;
        }
      }
    } else if (an.estado === 'esconde') {
      an.vx = 0;
      an.t -= dt;
      if (an.t <= 0) sai(an);
    }
  }
  function atualizaPato(an, dt) {
    an.asa += dt * 16;
    an.fase += dt * 3;
    an.x += an.vx * dt;
    an.dir = an.vx >= 0 ? 1 : -1;
    an.y = an.baseY + Math.sin(an.fase) * 16;
    if (an.baseY < -560) an.baseY = -560;
    // passou pelo caçador e foi-se embora: dá a volta lá longe (para não acabarem os patos)
    if ((an.x - cac.x) * an.dir > vw() * 0.5 + 500 && falta('pato') > 0 && Math.random() < dt * 0.5) {
      an.vx = -an.vx; an.baseY = -rnd(170, 320);
    }
  }
  function atualizaPerigoso(an, dt) {
    const h = cac, d = Math.abs(an.x - h.x);
    const V = vel(an.tipo);
    an.aviso = Math.max(0, an.aviso - dt);
    if (an.estado === 'passeia') {
      an.pausa -= dt; an.t -= dt;
      if (an.t <= 0) {
        if (Math.random() < 0.35) { an.vx = 0; an.t = rnd(0.8, 2); }
        else { an.dir = Math.random() < 0.5 ? -1 : 1; an.vx = an.dir * V * 0.18; an.t = rnd(1, 2.4); }
      }
      an.x += an.vx * dt;
      an.cab += ((an.vx === 0 ? 5 : 0) - an.cab) * Math.min(1, dt * 4);
      const pode = an.pausa <= 0 && h.descansa <= 0 && h.desmonta <= 0 && (fase === 'jogo' || fase === 'boss');
      if (pode && d < DIF.NOTA) {
        an.estado = 'aviso'; an.t = DIF.AVISO; an.vx = 0; an.dir = h.x >= an.x ? 1 : -1; an.aviso = DIF.AVISO;
        sfx(an.tipo === 'urso' || an.tipo === 'leao' ? 'roar' : (an.tipo === 'lobo' ? 'uivo' : 'bicho'));
        texto('!!', an.x, -modelo(an.tipo, an.branco).alt - 20, '#ff6b6b');
      }
    } else if (an.estado === 'aviso') {
      an.t -= dt; an.vx = 0; an.cab = Math.sin(tempo * 30) * 2;
      if (Math.random() < dt * 12) parts.push({ x: an.x - an.dir * 20, y: -4, vx: -an.dir * rnd(30, 90), vy: rnd(-60, -20), t: 0, life: 0.5, cor: '#d6ccc2', r: rnd(4, 7), tipo: 'fumo' });
      if (an.t <= 0) { an.estado = 'carga'; an.t = DIF.CARGA_T; an.saltou = false; an.vx = an.dir * V; }
    } else if (an.estado === 'carga' || an.estado === 'salta') {
      an.vx = an.dir * V;
      an.x += an.vx * dt;
      an.cab = 0;
      if (an.tipo === 'lobo' && !an.saltou && (h.x - an.x) * an.dir > 0 && (h.x - an.x) * an.dir < DIF.LOBO_SALTO) {
        an.saltou = true; an.vy = -DIF.LOBO_VY; an.estado = 'salta';
      }
      if (an.estado === 'salta') {
        an.vy += DIF.GRAV * dt; an.y += an.vy * dt;
        if (an.y >= 0) { an.y = 0; an.vy = 0; an.estado = 'carga'; }
      }
      an.t -= dt;
      if (an.estado === 'carga' && ((an.x - h.x) * an.dir > 260 || an.t <= 0)) { an.estado = 'cansado'; an.t = DIF.CANSADO; }
    } else if (an.estado === 'cansado') {
      an.vx *= Math.pow(0.02, dt); an.x += an.vx * dt; an.t -= dt; an.cab = 4;
      if (an.t <= 0) { an.estado = 'passeia'; an.pausa = DIF.PAUSA; an.t = 0; an.vx = 0; }
    } else if (an.estado === 'tonto') {
      an.vx = 0; an.t -= dt; an.y = 0;
      if (an.t <= 0) { an.estado = 'passeia'; an.pausa = 0.5; an.t = 0; }
    }
  }

  /* ---------- o animal GRANDE de cada zona ---------- */
  function chamaBoss() {
    fase = 'boss';
    const z = Z();
    const lado = cac.dir;
    const an = novoAnimal(z.boss, cac.x + lado * (vw() / 2 + 200), 0, -lado);
    an.boss = true; an.perigo = true; an.k = z.bossK; an.branco = !!z.branco && z.boss === 'urso';
    an.vida = an.vidaMax = DIF.BOSS_VIDA[zona] + (ronda - 1) * 2;
    an.estado = 'chega'; an.ataqueT = 2; an.ataque = null; an.nAtaque = 0;
    // os outros que carregam vão-se embora
    for (const o of animais) if (!o.boss && o.perigo) { o.estado = 'passeia'; o.pausa = 99; }
    G.banner('⚠️ Vem aí ' + z.bossNome + '!', 2600);
    diz('Cuidado! Vem aí ' + z.bossNome + '!', true);
    sfx('roar');
  }
  function atualizaBoss(an, dt) {
    const h = cac, z = Z();
    const rel = h.x - an.x, d = Math.abs(rel);
    const quer = 520;
    if (an.estado === 'chega' || an.estado === 'luta') {
      an.dir = rel >= 0 ? 1 : -1;
      let alvo = 0;
      if (d > quer + 90) alvo = an.dir * 160; else if (d < quer - 120) alvo = -an.dir * 140;
      an.vx += (alvo - an.vx) * Math.min(1, dt * 3);
      an.x += an.vx * dt;
      if (an.estado === 'chega' && d < quer + 100) an.estado = 'luta';
      if (an.estado === 'luta' && h.descansa <= 0 && h.desmonta <= 0) {
        an.ataqueT -= dt;
        if (an.ataqueT <= 0) {
          an.ataque = z.ataques[an.nAtaque++ % z.ataques.length];
          an.estado = 'prepara'; an.t = 0.75;
          sfx(an.ataque === 'carga' ? 'roar' : 'bicho');
        }
      }
      an.cab += (0 - an.cab) * Math.min(1, dt * 5);
    } else if (an.estado === 'prepara') {
      an.t -= dt; an.vx = 0;
      an.cab = -6 - Math.sin(tempo * 25) * 3;
      if (an.t <= 0) fazAtaque(an);
    } else if (an.estado === 'carga') {
      an.vx = an.dir * vel(an.tipo) * 0.95;
      an.x += an.vx * dt;
      an.t -= dt;
      const frente = (h.x - an.x) * an.dir;
      if (frente < 120 * an.k * 0.6 + 60 || an.t <= 0) {
        an.estado = 'luta'; an.ataqueT = DIF.BOSS_ATAQUE[zona] * rnd(0.8, 1.2); an.vx = -an.dir * 60;
        sfx('roar'); texto('ROAR!', an.x, -modelo(an.tipo).alt * an.k - 20, '#ffffff');
      }
    }
  }
  function fazAtaque(an) {
    const h = cac, z = Z();
    const frente = an.x + an.dir * modelo(an.tipo).cx1 * an.k * 0.8;
    if (an.ataque === 'onda' || an.ataque === 'tronco') {
      ondas.push({ tipo: an.ataque, x: frente, dir: an.dir, v: DIF.ONDA_V * (an.ataque === 'tronco' ? 0.9 : 1) * (1 + (ronda - 1) * DIF.RONDA_MAIS), h: an.ataque === 'tronco' ? 30 : 34, t: 0, r: 0 });
      sfx(an.ataque === 'onda' ? 'smash' : 'kick');
      if (an.ataque === 'onda') G.shake = Math.max(G.shake || 0, 0.3);
      an.estado = 'luta'; an.ataqueT = DIF.BOSS_ATAQUE[zona] * rnd(0.8, 1.2);
      if (Math.random() < DIF.BOSS_COMBO[zona]) atira(an, frente, 1);   // e às vezes atira também uma coisa
    } else if (an.ataque === 'bola') {
      atira(an, frente, DIF.BOSS_BOLAS[zona]);
      an.estado = 'luta'; an.ataqueT = DIF.BOSS_ATAQUE[zona] * rnd(0.8, 1.2);
    } else {
      an.estado = 'carga'; an.t = 1.6; an.dir = h.x >= an.x ? 1 : -1;
    }
  }
  function atira(an, frente, n) {
    const h = cac, z = Z();
    const y0 = -modelo(an.tipo).alt * an.k * 0.75;
    for (let i = 0; i < n; i++) {
      const T = DIF.BOLA_T + i * 0.22;
      // aponta para onde o caçador vai estar (e para os lados, se forem várias)
      const tx = h.x + h.vx * T * 0.6 + (i === 0 ? 0 : (i % 2 ? 1 : -1) * rnd(90, 150));
      bolas.push({ tipo: z.bola, x: frente, y: y0, vx: (tx - frente) / T, vy: (-6 - y0) / T - 0.5 * DIF.BOLA_G * T, t: 0, r: 0 });
    }
    sfx(z.bola === 'agua' ? 'splash' : 'whoosh');
  }
  function atualizaAtaques(dt) {
    const h = cac;
    for (const o of ondas) {
      o.x += o.dir * o.v * dt; o.t += dt; o.r += o.dir * o.v * dt / 15;
      if (Math.abs(o.x - h.x) < 18 && h.y > -o.h + 4) { if (atingido(o.x - o.dir * 30, o.tipo)) o.fim = true; }
      if ((o.x - h.x) * o.dir > 900 || o.t > 6) o.fim = true;
    }
    ondas = ondas.filter(function (o) { return !o.fim; });
    for (const b of bolas) {
      b.vy += DIF.BOLA_G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt; b.r += dt * 8;
      if (Math.abs(b.x - h.x) < 24 && b.y > h.y - 95 && b.y < h.y + 4) { if (atingido(b.x - b.vx * 0.1, 'bola')) b.fim = true; }
      if (b.y >= -4) {
        b.fim = true;
        const cor = b.tipo === 'agua' ? '#4cc9f0' : (b.tipo === 'neve' ? '#ffffff' : (b.tipo === 'peixe' ? '#adb5bd' : '#8d6e63'));
        for (let i = 0; i < 6; i++) parts.push({ x: b.x, y: -4, vx: rnd(-140, 140), vy: rnd(-260, -80), g: 900, t: 0, life: 0.6, cor: cor, r: rnd(3, 6), tipo: 'quadrado' });
        if (b.tipo === 'agua') sfx('splash');
      }
    }
    bolas = bolas.filter(function (b) { return !b.fim; });
  }
  function bossDesmontado(an) {
    ondas = []; bolas = [];
    G.banner('🏆 Apanhámos ' + Z().bossNome + '!', 2600);
    diz('Boa! Apanhámos ' + Z().bossNome + '! Ganhámos o troféu!', true);
    sfx('tada');
    fase = 'festa'; faseT = 0;
    tempos[zona] = +tZona.toFixed(1);
    G.addStars(5);
    for (let i = 0; i < 40; i++) parts.push({ x: an.x + rnd(-80, 80), y: rnd(-200, -40), vx: rnd(-200, 200), vy: rnd(-400, -100), g: 500, t: 0, life: 2, cor: escolhe(['#e3242b', '#1e6fd9', '#ffcf1a', '#1fae4b', '#ff8a1c']), r: rnd(4, 7), tipo: 'quadrado' });
  }

  /* ---------- a festa: troféu e a reserva com os animais montados ---------- */
  function atualizaFesta(dt) {
    cac.vx = 0; cac.aMira = false; saiLente();
    cac.agacha += (0 - cac.agacha) * Math.min(1, dt * 4);
    for (const an of animais) { an.cauda += dt * 8; }
    const dur = fase === 'fim' ? 9 : 7;
    if (faseT > dur) {
      if (zona < ZONAS.length - 1) {
        // os corações passam para a zona seguinte (como estão; DIF.TROFEU_MEIOS dá mais algum)
        comecaZona(zona + 1, Math.min(DIF.MEIOS, cac.meios + DIF.TROFEU_MEIOS));
        G.banner(Z().icone + ' ' + Z().nome, 2400);
        diz(Z().fala, true);
      } else if (fase === 'festa') {
        fase = 'fim'; faseT = 0;
        G.banner('🏆 Somos os maiores caçadores!', 3200);
        diz('Ganhámos os troféus todos! Somos os maiores caçadores de Lego!', true);
        G.addStars(10); sfx('golo');
      } else {
        ronda++;
        comecaZona(0);
        G.banner('🎯 Outra volta! Agora mais difícil!', 2600);
        diz('Outra volta! Agora os animais são mais rápidos!', true);
      }
    }
    if (fase === 'fim' && Math.random() < dt * 4) {
      const x = cac.x + rnd(-300, 300), y = -rnd(250, 420), cor = escolhe(['#e3242b', '#1e6fd9', '#ffcf1a', '#1fae4b', '#ff8a1c', '#c77dff']);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; parts.push({ x: x, y: y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, g: 150, t: 0, life: 1.2, cor: cor, r: 4, tipo: 'quadrado' }); }
      sfx('pop');
    }
  }

  /* ---------- o piloto automático: joga "bem" para se medir a dificuldade ---------- */
  function autopiloto() {
    const h = cac;
    const inp = { ax: 0, salta: false, fogo: false, apito: false, tap: null, olha: 0, mira: false };
    // o piloto não usa a mira telescópica: se alguém a ligou (S.api.mira), sai dela para não encravar
    if (h.lente) { inp.mira = true; return inp; }
    if (h.descansa > 0 || h.desmonta > 0) return inp;
    const bom = piloto !== 'perfeito';
    const reacao = bom ? DIF.PILOTO_REACAO : 0;
    // cada perigo tem o seu errinho de tempo (um jogador a sério nunca salta sempre no momento certo)
    const erro = function (o) {
      if (o.pErro === undefined) o.pErro = bom ? clamp(gauss() * DIF.PILOTO_SALTO_ERRO, -0.15, 0.15) : 0;
      return o.pErro;
    };
    // 1) fugir das bolas que vão cair em cima de nós
    let foge = 0;
    for (const b of bolas) {
      if (b.t < reacao) continue;
      const a = 0.5 * DIF.BOLA_G, bb = b.vy, cc = b.y + 50;     // quando chega à altura do peito
      const disc = bb * bb - 4 * a * cc;
      if (disc < 0) continue;
      const tt = (-bb + Math.sqrt(disc)) / (2 * a);
      const lx = b.x + b.vx * tt;
      if (Math.abs(lx - h.x) < 70) foge = lx >= h.x ? -1 : 1;
    }
    // 2) saltar por cima de quem carrega e das ondas
    const tSobe = function (alt) {
      const v2 = DIF.SALTO * DIF.SALTO - 2 * DIF.GRAV * (alt + 6);
      return v2 < 0 ? 99 : (DIF.SALTO - Math.sqrt(v2)) / DIF.GRAV;
    };
    for (const an of animais) {
      if (an.estado !== 'carga' && an.estado !== 'salta') continue;
      const cx = caixa(an);
      const fr = an.dir > 0 ? cx.x1 : cx.x0;
      const dist = (h.x - fr) * an.dir - 13;
      if (dist < -20) continue;
      const tt = dist / Math.max(1, Math.abs(an.vx));
      if (an.boss) { foge = an.dir; continue; }
      if (tt < tSobe(an.y < 0 ? 0 : an.k * modelo(an.tipo, an.branco).alt * 0.95) + 0.03 + erro(an) && h.noChao) inp.salta = true;
    }
    for (const o of ondas) {
      const dist = (h.x - o.x) * o.dir - 14;
      if (dist < -10) continue;
      if (o.t < reacao * 0.5) continue;
      if (dist / o.v < tSobe(o.h) + 0.03 + erro(o) && h.noChao) inp.salta = true;
    }
    // 3) escolher o animal
    let alvo = null, best = 1e9;
    for (const an of animais) {
      if (an.estado === 'esconde') continue;
      const d = Math.abs(an.x - h.x);
      if (d > 950) continue;
      let s = d;
      if (an.boss) s -= 2000;
      else if (an.perigo && (an.estado === 'aviso' || an.estado === 'carga')) s -= 600;
      else if (falta(an.tipo) <= 0) s += 700;
      if (s < best) { best = s; alvo = an; }
    }
    if (!alvo) {
      const esc = animais.some(function (an) { return an.estado === 'esconde' && Math.abs(an.x - h.x) < DIF.APITO_R && falta(an.tipo) > 0; });
      if (esc && h.apitoCd <= 0) inp.apito = true;
      inp.ax = foge || h.dir;
      if (h.aMira) inp.fogo = true;
      return inp;
    }
    const rel = alvo.x - h.x, d = Math.abs(rel), lado = rel >= 0 ? 1 : -1;
    // 4) pôr-se à distância certa
    let ax = 0;
    if (PRESAS[alvo.tipo]) {
      const ALE = DIF.ALERTA[alvo.tipo];
      if (alvo.estado === 'foge') ax = d > 260 ? lado : 0;
      else if (d > ALE + 200) ax = lado;
      else if (d < ALE * 0.7) ax = -lado * 0.01;
    } else if (alvo.tipo === 'pato') {
      if (d > 520) ax = lado;          // por cima de nós: fica quieto e deixa-o passar à frente
    } else if (!alvo.boss) {
      if (d > 600) ax = lado;
      else if (d < 230 && alvo.estado !== 'carga') ax = -lado;
    }
    if (foge) ax = foge;
    inp.ax = ax;
    inp.olha = lado;
    // 5) apontar com a mira que sobe e desce, e largar na altura certa
    if (Math.abs(ax) <= 0.05 || h.aMira || foge) {
      if ((h.dir === lado) && h.rolhas > 0 && h.cd <= 0 && h.noChao) {
        const cx = caixa(alvo);
        let tx = (cx.x0 + cx.x1) / 2, ty = (cx.y0 + cx.y1) / 2;
        if (alvo.tipo === 'coelho' || alvo.tipo === 'veado') ty = alvo.estado === 'foge' ? -14 * alvo.k - (alvo.tipo === 'veado' ? 40 : 6) : ty - alvo.y;
        let need = 0;
        for (let i = 0; i < 3; i++) {
          need = anguloPara(tx, ty, true);
          const p = ponta(need);
          const tt = Math.abs(tx - p.x) / (DIF.TIRO_V * Math.cos(need));
          tx = (cx.x0 + cx.x1) / 2 + alvo.vx * tt;
          if (alvo.tipo === 'pato') ty = alvo.baseY + Math.sin(alvo.fase + 3 * tt) * 16 - 6;
        }
        if (h.pMiraErro === undefined) h.pMiraErro = bom ? gauss() * DIF.PILOTO_MIRA_ERRO : 0;
        need += h.pMiraErro;
        if (need >= DIF.MIRA_MIN && need <= DIF.MIRA_MAX) {
          if (!h.aMira) inp.fogo = true;
          else inp.fogo = Math.abs(h.mira - need) > DIF.PILOTO_TOL;
        } else if (h.aMira) inp.fogo = true;
      } else if (h.aMira) inp.fogo = true;
    }
    if (h.aMira && h.miraFase > 6) inp.fogo = false;
    if (h.aMira && !inp.fogo) h.pMiraErro = undefined;      // cada tiro tem o seu errinho
    return inp;
  }

  /* ---------- desenhar ---------- */
  S.draw = function (c, t) {
    const vs = vscale(), W = vw(), H = vh(), cy = chaoY(), z = Z();
    if (cac.lente) { desenhaLente(c, t, W, H, cy, z); hud(c, t); return; }
    c.save();
    c.scale(vs, vs);
    desenhaMundo(c, t, W, H, cy, z);
    if (z.neve) neve(c, t, W, H);
    c.restore();
    if (fase === 'festa' || fase === 'fim') festa(c, t);
    hud(c, t);
  };

  /* ---------- a vista pela mira telescópica: tudo preto à volta de uma lente redonda ---------- */
  function desenhaLente(c, t, W, H, cy, z) {
    const g = geoLente(), vs = vscale(), k = escalaLente();
    const ab = 1 - Math.pow(1 - cac.lenteT, 3);              // a lente abre-se depressa
    const R = g.r * (0.35 + 0.65 * ab);
    const tr = tremeLente();
    const ax = cac.mx + tr.x, ay = cac.my + tr.y;              // o ponto do mundo no meio da cruz
    c.fillStyle = '#000'; c.fillRect(0, 0, G.W, G.H);
    c.save();
    c.beginPath(); c.arc(g.x, g.y, R, 0, TAU); c.clip();
    // o mundo ampliado: o ponto da mira fica no meio da lente
    c.save();
    c.translate(g.x, g.y); c.scale(k, k); c.translate(-sx(ax), -(cy + ay));
    c.fillStyle = z.ceu[0]; c.fillRect(-2000, -3000, W + 4000, 3000 + cy);   // céu e chão para lá do ecrã normal
    c.fillStyle = z.chao; c.fillRect(-2000, cy, W + 4000, 3000);
    desenhaMundo(c, t, W, H, cy, z);
    c.restore();
    // a vinheta na borda da lente
    const vg = c.createRadialGradient(g.x, g.y, R * 0.62, g.x, g.y, R);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.75, 'rgba(0,0,0,.35)'); vg.addColorStop(1, 'rgba(0,0,0,.92)');
    c.fillStyle = vg; c.fillRect(g.x - R, g.y - R, R * 2, R * 2);
    // um reflexo no vidro
    c.fillStyle = 'rgba(255,255,255,.07)';
    c.beginPath(); c.ellipse(g.x - R * 0.35, g.y - R * 0.42, R * 0.32, R * 0.14, -0.6, 0, TAU); c.fill();
    // a retícula: cruz fina com um buraquinho no meio, risquinhos e um ponto vermelho
    const L = R * 0.95, buraco = Math.max(8, R * 0.05);
    c.strokeStyle = 'rgba(10,10,10,.9)'; c.lineWidth = Math.max(1.5, R / 160);
    c.beginPath();
    c.moveTo(g.x - L, g.y); c.lineTo(g.x - buraco, g.y); c.moveTo(g.x + buraco, g.y); c.lineTo(g.x + L, g.y);
    c.moveTo(g.x, g.y - L); c.lineTo(g.x, g.y - buraco); c.moveTo(g.x, g.y + buraco); c.lineTo(g.x, g.y + L);
    for (let i = 1; i <= 4; i++) {
      const d = buraco + i * R * 0.1, m = i % 2 ? R * 0.025 : R * 0.04;
      c.moveTo(g.x - d, g.y - m); c.lineTo(g.x - d, g.y + m); c.moveTo(g.x + d, g.y - m); c.lineTo(g.x + d, g.y + m);
      c.moveTo(g.x - m, g.y + d); c.lineTo(g.x + m, g.y + d);
    }
    c.stroke();
    // as barras grossas de fora (como nas miras a sério)
    c.lineWidth = Math.max(3, R / 45);
    c.beginPath();
    c.moveTo(g.x - R, g.y); c.lineTo(g.x - R * 0.6, g.y); c.moveTo(g.x + R * 0.6, g.y); c.lineTo(g.x + R, g.y);
    c.moveTo(g.x, g.y + R); c.lineTo(g.x, g.y + R * 0.6);
    c.stroke();
    c.fillStyle = cac.rolhas > 0 ? '#ff2d2d' : 'rgba(255,45,45,.35)';
    c.beginPath(); c.arc(g.x, g.y, Math.max(2.2, R / 90), 0, TAU); c.fill();
    c.restore();
    // o aro da lente
    c.strokeStyle = '#1b1b1b'; c.lineWidth = Math.max(8, R * 0.06);
    c.beginPath(); c.arc(g.x, g.y, R, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
    c.beginPath(); c.arc(g.x, g.y, R + Math.max(4, R * 0.03), 0, TAU); c.stroke();
    // cuidado! um animal vem a correr contra o caçador: o aro pisca a vermelho desse lado
    let perigo = 0;
    for (const an of animais) {
      if (!(an.perigo || an.boss)) continue;
      if (an.estado !== 'aviso' && an.estado !== 'carga' && an.estado !== 'salta' && an.estado !== 'prepara') continue;
      if (Math.abs(an.x - cac.x) > 900) continue;
      perigo = an.x >= cac.x ? 1 : -1; break;
    }
    if (perigo && Math.sin(t * 14) > -0.2) {
      const a0 = perigo > 0 ? -0.7 : Math.PI - 0.7;
      c.strokeStyle = '#ff3b3b'; c.lineWidth = Math.max(8, R * 0.06);
      c.beginPath(); c.arc(g.x, g.y, R, a0, a0 + 1.4); c.stroke();
      G.gfx.label(c, 'Cuidado!', g.x + perigo * R * 0.55, g.y - R * 0.8, Math.round(clamp(R / 7, 18, 30)), '#ff6b6b', 'center', 'rgba(0,0,0,.7)');
    }
    // como se sai
    G.gfx.label(c, '🔭 para sair', g.x, Math.min(G.H - 14, g.y + R + Math.max(18, R * 0.12)), Math.round(clamp(R / 9, 14, 22)), 'rgba(255,255,255,.75)', 'center');
  }

  function desenhaMundo(c, t, W, H, cy, z) {
    fundo(c, t, W, H, cy, z);
    c.save(); c.translate(0, cy);
    // arbustos
    const i0 = Math.floor((camX - W / 2 - 100) / ARB), i1 = Math.floor((camX + W / 2 + 100) / ARB);
    const l0 = Math.round((camX - W / 2 - 750) / DIF.LAGO) - 1, l1 = Math.round((camX + W / 2 - 750) / DIF.LAGO) + 1, lagos = [];
    for (let i = l0; i <= l1; i++) { const l = lago(i); if (l && sx(l.x1) > -40 && sx(l.x0) < W + 40) { lagos.push(l); desenhaLago(c, l, t, false); } }
    for (let i = i0; i <= i1; i++) { const a = arbusto(i); if (a) desenhaArbusto(c, a, t); }
    if (cac.descansa > 0) cabana(c, sx(cac.cabanaX), t);
    for (const o of ondas) desenhaOnda(c, o, t);
    for (const an of animais) desenhaAnimal(c, an, t);
    if (cac.descansa <= 0 && fase !== 'fim') {
      if (cac.agua) { c.save(); c.translate(0, DIF.AGUA_FUNDO); desenhaCacador(c, t); c.restore(); }
      else desenhaCacador(c, t);
    }
    for (const l of lagos) desenhaLago(c, l, t, true);
    for (const p of pecas) {
      c.save(); c.translate(sx(p.x), p.y); c.rotate(p.r);
      tijolo(c, -p.w / 2, -p.h / 2, p.w, p.h, p.c, p.w >= 9 && p.h >= 6);
      c.restore();
    }
    for (const b of balas) desenhaRolha(c, b);
    for (const b of bolas) desenhaBola(c, b);
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      c.globalAlpha = clamp(a * 1.4, 0, 1);
      c.fillStyle = p.cor;
      if (p.tipo === 'fumo') { c.beginPath(); c.arc(sx(p.x), p.y, p.r * (1 + p.t * 2), 0, TAU); c.fill(); }
      else if (p.tipo === 'pino') { tijolo(c, sx(p.x) - 4, p.y - 2, 8, 4, p.cor, true); }
      else c.fillRect(sx(p.x) - p.r / 2, p.y - p.r / 2, p.r, p.r);
    }
    c.globalAlpha = 1;
    for (const tx of textos) {
      c.globalAlpha = clamp((1 - tx.age / tx.life) * 1.3, 0, 1);
      G.gfx.label(c, tx.t, sx(tx.x), tx.y, 24, tx.cor, 'center', 'rgba(0,0,0,.55)');
    }
    c.globalAlpha = 1;
    c.restore();
  }

  function fundo(c, t, W, H, cy, z) {
    const g = c.createLinearGradient(0, 0, 0, cy);
    g.addColorStop(0, z.ceu[0]); g.addColorStop(1, z.ceu[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, cy + 2);
    if (z.sol) {
      c.fillStyle = '#ffd166'; c.beginPath(); c.arc(W * 0.78, cy * 0.25, 46, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,209,102,.3)'; c.beginPath(); c.arc(W * 0.78, cy * 0.25, 66, 0, TAU); c.fill();
    }
    // nuvens de Lego
    for (let i = 0; i < 4; i++) {
      const x = ((i * 377 - camX * 0.08 + t * 8) % (W + 300) + W + 300) % (W + 300) - 150, y = cy * 0.12 + i * 34;
      c.fillStyle = 'rgba(255,255,255,.85)';
      tijolo(c, x, y, 90, 18, 'rgba(255,255,255,.85)', true);
      tijolo(c, x + 18, y - 14, 50, 14, 'rgba(255,255,255,.85)', true);
    }
    // montes ao longe, aos degraus como Lego
    montes(c, W, cy, 0.18, 150, z.longe, 130, 11);
    montes(c, W, cy, 0.35, 110, z.monte, 90, 23);
    // árvores do meio
    const par = 0.6, T = 230;
    const off = camX * par;
    const j0 = Math.floor((off - W / 2 - 200) / T), j1 = Math.floor((off + W / 2 + 200) / T);
    for (let j = j0; j <= j1; j++) {
      if (h01(j * 5.1 + zona * 17) > 0.6) continue;
      const x = j * T + h01(j * 2.3) * 120 - off + W / 2;
      arvore(c, x, cy - (z.rio ? 34 : 0), 0.75 + h01(j * 9.7) * 0.5, z);
    }
    if (z.rio) {
      c.fillStyle = '#4cc9f0'; c.fillRect(0, cy - 34, W, 34);
      c.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 14; i++) {
        const x = ((i * 97 - camX * 0.8 + t * 30) % (W + 100) + W + 100) % (W + 100) - 50;
        c.fillRect(x, cy - 24 + (i % 3) * 7, 26, 3);
      }
    }
    // o chão: uma placa de Lego com pinos
    c.fillStyle = z.chao; c.fillRect(0, cy, W, H - cy + 4);
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, cy + 14, W, H - cy);
    const pin = 16, ox = ((-(camX - W / 2)) % pin + pin) % pin;
    c.fillStyle = z.neve ? '#ffffff' : 'rgba(255,255,255,.22)';
    for (let x = ox - pin; x < W + pin; x += pin) c.fillRect(x + 3, cy - 3, 9, 3);
  }
  function montes(c, W, cy, par, larg, cor, altMax, semente) {
    const off = camX * par;
    const j0 = Math.floor((off - W / 2) / larg) - 1, j1 = Math.floor((off + W / 2) / larg) + 1;
    for (let j = j0; j <= j1; j++) {
      const hgt = 30 + h01(j * 1.37 + semente + zona * 7) * altMax;
      const x = j * larg - off + W / 2;
      tijolo(c, x, cy - hgt, larg + 1, hgt, cor, true);
      if (Z().neve || (Z().id === 'floresta' && altMax > 120)) {
        c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x, cy - hgt, larg + 1, Math.min(12, hgt * 0.2));
      }
    }
  }
  function arvore(c, x, chao, k, z) {
    c.save(); c.translate(x, chao); c.scale(k, k);
    if (z.arvore === 'acacia') {
      tijolo(c, -5, -70, 10, 70, '#7f5539', false);
      tijolo(c, -50, -92, 100, 16, z.folha, true);
      tijolo(c, -30, -104, 60, 12, z.folha, true);
    } else if (z.arvore === 'redonda') {
      tijolo(c, -6, -50, 12, 50, '#7f5539', false);
      tijolo(c, -34, -82, 68, 32, z.folha, true);
      tijolo(c, -22, -100, 44, 18, z.folha, true);
    } else {
      tijolo(c, -6, -30, 12, 30, '#6f4518', false);
      tijolo(c, -38, -54, 76, 24, z.folha, true);
      tijolo(c, -28, -76, 56, 22, z.folha, true);
      tijolo(c, -18, -96, 36, 20, z.folha, true);
      tijolo(c, -8, -110, 16, 14, z.folha, true);
      if (z.neve) { c.fillStyle = '#ffffff'; c.fillRect(-38, -54, 76, 5); c.fillRect(-28, -76, 56, 5); c.fillRect(-18, -96, 36, 5); }
    }
    c.restore();
  }
  function desenhaArbusto(c, a, t) {
    const x = sx(a.x), r = a.r;
    let treme = 0;
    let escondido = null;
    for (const an of animais) if (an.estado === 'esconde' && Math.abs(an.x - a.x) < 5) { escondido = an; break; }
    if (escondido) treme = Math.sin(t * 22 + escondido.id) * (Math.sin(t * 1.7 + escondido.id) > 0.5 ? 2.5 : 0.6);
    c.save(); c.translate(x + treme, 0);
    // as orelhas ou o rabo espreitam de vez em quando
    if (escondido && Math.sin(t * 1.3 + escondido.id * 2) > 0.2) {
      const m = modelo(escondido.tipo, escondido.branco);
      c.save(); c.translate(0, -r * 0.9); c.scale(0.8, 0.8);
      for (const p of m.pecas) if (p.r === 'cab' && p.y < -30) tijolo(c, p.x - 18, p.y + 26, p.w, p.h, p.c, false);
      c.restore();
    }
    const cor = Z().neve ? '#2d6a4f' : (Z().id === 'savana' ? '#7c9a3a' : '#38a3a5');
    const cor2 = Z().neve ? '#40916c' : (Z().id === 'savana' ? '#90a955' : '#52b788');
    tijolo(c, -r, -r * 0.8, r * 2, r * 0.8, cor, true);
    tijolo(c, -r * 0.65, -r * 1.25, r * 1.3, r * 0.45, cor2, true);
    if (Z().neve) { c.fillStyle = '#ffffff'; c.fillRect(-r * 0.65, -r * 1.25, r * 1.3, 4); }
    c.restore();
  }
  function desenhaAnimal(c, an, t) {
    if (an.estado === 'esconde') return;
    const m = modelo(an.tipo, an.branco);
    c.save(); c.translate(sx(an.x), an.y);
    if (an.estado === 'aviso' || an.estado === 'prepara') c.translate(Math.sin(t * 50) * 2, 0);
    // sombra
    c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(0, -an.y + 1, 26 * an.k, 5 * an.k, 0, 0, TAU); c.fill();
    c.scale(an.dir * an.k, an.k);
    if (an.flash > 0 && Math.sin(t * 50) > 0) c.globalAlpha = 0.45;
    desenhaModelo(c, m, an, t);
    c.globalAlpha = 1;
    if (an.estado === 'cansado' || an.estado === 'tonto') {
      for (let i = 0; i < 3; i++) {
        const a = t * 4 + i / 3 * TAU;
        G.gfx.star(c, 10 + Math.cos(a) * 14, -m.alt - 6 + Math.sin(a) * 4, 3, '#ffd166', a);
      }
    }
    c.restore();
    // o grande tem uma barrinha de vida por cima
    if (an.boss) {
      const w = 120, x = sx(an.x) - w / 2, y = -m.alt * an.k - 26;
      c.fillStyle = 'rgba(0,0,0,.35)'; G.gfx.rr(c, x - 2, y - 2, w + 4, 14, 7); c.fill();
      c.fillStyle = '#ffd60a'; G.gfx.rr(c, x, y, Math.max(8, w * an.vida / an.vidaMax), 10, 5); c.fill();
    }
  }
  function desenhaOnda(c, o, t) {
    const x = sx(o.x);
    if (o.tipo === 'tronco') {
      c.save(); c.translate(x, -o.h / 2); c.rotate(o.r);
      c.fillStyle = '#7f5539'; c.beginPath(); c.arc(0, 0, o.h / 2, 0, TAU); c.fill();
      c.strokeStyle = '#b08968'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, o.h / 4, 0, TAU); c.stroke();
      c.fillStyle = '#5c3d2e'; c.fillRect(-2, -o.h / 2, 4, o.h);
      c.restore();
    } else {
      // uma onda de tijolos que saltam do chão
      for (let i = -2; i <= 2; i++) {
        const hh = o.h * (1 - Math.abs(i) * 0.28) * (0.9 + Math.sin(t * 30 + i) * 0.1);
        tijolo(c, x + i * 11 - 5, -hh, 10, hh, Z().neve ? '#e9f1f7' : '#bc8a5f', true);
      }
    }
  }
  function desenhaRolha(c, b) {
    const x = sx(b.x);
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.fillRect(x - b.vx * 0.02, b.y - b.vy * 0.02 - 1, b.vx * 0.02, 2);
    c.save(); c.translate(x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
    tijolo(c, -5, -4, 10, 8, b.cor, false);
    c.fillStyle = b.cor; c.fillRect(5, -2.5, 3, 5);
    c.restore();
  }
  function desenhaBola(c, b) {
    const x = sx(b.x);
    c.save(); c.translate(x, b.y); c.rotate(b.r);
    if (b.tipo === 'agua') {
      c.fillStyle = 'rgba(76,201,240,.85)'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-4, -4, 4, 0, TAU); c.fill();
    } else if (b.tipo === 'neve') {
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill();
      c.strokeStyle = '#ced4da'; c.lineWidth = 2; c.stroke();
    } else if (b.tipo === 'peixe') {
      tijolo(c, -14, -6, 20, 12, '#adb5bd', true);
      c.fillStyle = '#868e96'; c.beginPath(); c.moveTo(6, 0); c.lineTo(16, -8); c.lineTo(16, 8); c.closePath(); c.fill();
      c.fillStyle = '#111'; c.fillRect(-10, -3, 2.5, 2.5);
    } else {
      tijolo(c, -9, -11, 18, 22, '#8d6e63', true);
      c.fillStyle = '#6d4c41'; c.fillRect(-9, -4, 18, 3); c.fillRect(-9, 4, 18, 3);
    }
    c.restore();
    // a sombra no chão mostra onde vai cair
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, 0, 16, 4, 0, 0, TAU); c.fill();
  }
  function cabana(c, x, t) {
    c.save(); c.translate(x, 0);
    tijolo(c, -70, -90, 140, 90, '#9c6644', true);
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(-70, -90 + i * 18, 140, 2); }
    c.fillStyle = '#7f4f24';
    c.beginPath(); c.moveTo(-84, -88); c.lineTo(0, -150); c.lineTo(84, -88); c.closePath(); c.fill();
    tijolo(c, -16, -56, 32, 56, '#5c3d2e', false);
    tijolo(c, 30, -70, 26, 22, '#ffe8a3', false);
    c.fillStyle = '#5c3d2e'; c.fillRect(42, -70, 2, 22); c.fillRect(30, -60, 26, 2);
    tijolo(c, 36, -178, 16, 40, '#6c757d', true);
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.6 + i / 3) % 1;
      c.globalAlpha = 1 - f;
      G.gfx.label(c, 'Z', 44 + f * 30 + Math.sin(f * 6) * 6, -76 - f * 70, 16 + f * 14, '#ffffff', 'center', 'rgba(0,0,0,.4)');
    }
    c.globalAlpha = 1;
    c.restore();
  }
  function neve(c, t, W, H) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 50; i++) {
      const x = ((h01(i) * W + Math.sin(t + i) * 20 - camX * 0.3) % W + W) % W;
      const y = ((h01(i * 3.3) * H + t * (40 + h01(i * 7) * 40)) % H);
      c.fillRect(x, y, 3, 3);
    }
  }

  /* ---------- o caçador de Lego ---------- */
  function desenhaCacador(c, t) {
    const h = cac;
    if (h.invul > 0 && h.desmonta <= 0 && Math.sin(t * 30) > 0.3) return;
    // as partes que saltam quando se desmonta
    let partes = null;
    if (h.desmonta > 0 && h.partes) {
      const p = 1 - h.desmonta / DIF.DESMONTA;
      let e, lift;
      if (p < 0.35) { const q = p / 0.35; e = 1 - (1 - q) * (1 - q); lift = Math.sin(q * Math.PI) * 34; }
      else if (p < 0.65) { e = 1; lift = 0; }
      else { const q = (p - 0.65) / 0.35; e = 1 - q * q; lift = Math.sin(q * Math.PI) * 20; }
      partes = {};
      for (const n in h.partes) { const o = h.partes[n]; partes[n] = { dx: o.tx * e, dy: o.ty * e - lift, r: o.tr * e }; }
    }
    const x = sx(h.x), K = DIF.ESC;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, 1, 20, 5, 0, 0, TAU); c.fill();
    // agachado na mira telescópica (e um bocadinho depois de sair, a levantar-se)
    c.save(); c.translate(x, h.y); c.scale(K, K * agachaK());
    const a = h.mira;
    const braco = (Math.PI / 2 + a - 0.2) / 1.35;
    const B = G.scenes && G.scenes.marvel && G.scenes.marvel.api && G.scenes.marvel.api.boneco;
    if (B) B(c, CACADOR, { t: t, dir: h.dir, fase: h.passo, anda: h.anda, braco: braco, noAr: !h.noChao, partes: partes });
    else bonecoSimples(c, h, partes);
    c.scale(h.dir, 1);
    // o chapéu de caçador, com pena
    c.save();
    const pc = partes && partes.cabeca;
    if (pc) { c.translate(pc.dx, -60 + pc.dy); c.rotate(pc.r); c.translate(0, 60); }
    c.fillStyle = '#3a5a40'; G.gfx.rr(c, -13, -71, 26, 4, 2); c.fill();
    c.fillStyle = '#588157'; G.gfx.rr(c, -8.5, -80, 17, 10, 3); c.fill();
    c.fillStyle = '#6b4226'; c.fillRect(-8.5, -73.5, 17, 2.5);
    c.fillStyle = '#e63946';
    c.save(); c.translate(-8, -76); c.rotate(-0.7); c.beginPath(); c.ellipse(0, -6, 2.2, 7, 0, 0, TAU); c.fill(); c.restore();
    c.restore();
    // a espingarda comprida na mão da frente
    c.save();
    const pb = partes && partes.bracoF;
    if (pb) { c.translate(9 + pb.dx, -40 + pb.dy); c.rotate(pb.r); c.translate(-9, 40); }
    const hx = 9.2 + Math.cos(a) * 18.5, hy = -47 - Math.sin(a) * 18.5;
    c.translate(hx, hy); c.rotate(-a); c.translate(-h.coice * 40, 0);
    c.fillStyle = '#8d5524'; G.gfx.rr(c, -18, -2.5, 18, 6.5, 2.5); c.fill();        // coronha de madeira
    c.fillStyle = '#495057'; c.fillRect(-2, -3, 16, 5);                            // o corpo
    c.fillStyle = '#343a40'; c.fillRect(14, -2, 32, 2.8);                          // o cano comprido
    c.fillStyle = '#212529'; c.fillRect(2, -7, 12, 3.4);                           // a mira de cima
    c.fillStyle = '#adb5bd'; c.fillRect(2.5, -6.4, 2.4, 2.2);
    if (h.rolhas > 0) { c.fillStyle = '#e3242b'; c.fillRect(46, -2.6, 3.5, 4); }      // a rolha pronta na ponta
    c.restore();
    c.restore();
    // a mira: linha às pintinhas que mostra para onde aponta (só o começo do caminho)
    if (h.aMira) {
      const p = ponta(a);
      let px = p.x, py = p.y, vx = h.dir * Math.cos(a) * DIF.TIRO_V, vy = -Math.sin(a) * DIF.TIRO_V;
      c.fillStyle = 'rgba(255,255,255,.95)';
      for (let i = 0; i < 9; i++) {
        const d = 0.022;
        px += vx * d; py += vy * d; vy += DIF.TIRO_G * d;
        c.beginPath(); c.arc(sx(px), py, 3.2 - i * 0.18, 0, TAU); c.fill();
      }
      c.strokeStyle = '#e63946'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(sx(px), py, 10, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(sx(px) - 15, py); c.lineTo(sx(px) + 15, py); c.moveTo(sx(px), py - 15); c.lineTo(sx(px), py + 15); c.stroke();
    }
  }
  // se o jogo da Marvel não estiver carregado: um boneco de Lego simples
  function bonecoSimples(c, h, partes) {
    c.save(); c.scale(h.dir, 1);
    function parte(n, px, py, fn) {
      const p = partes && partes[n];
      c.save(); if (p) { c.translate(px + p.dx, py + p.dy); c.rotate(p.r); c.translate(-px, -py); }
      fn(); c.restore();
    }
    const sw = h.anda ? Math.sin(h.passo) * 5 : 0;
    parte('pernas', 0, -14, function () {
      c.fillStyle = CACADOR.pernas; c.fillRect(-10 + sw, -24, 9, 24); c.fillRect(1 - sw, -24, 9, 24);
      c.fillStyle = CACADOR.ancas; c.fillRect(-11, -28, 22, 6);
    });
    parte('tronco', 0, -38, function () { c.fillStyle = CACADOR.tronco; c.fillRect(-11, -50, 22, 23); });
    parte('cabeca', 0, -60, function () {
      c.fillStyle = PELE; G.gfx.rr(c, -8, -68, 16, 17, 5); c.fill();
      c.fillStyle = '#222'; c.fillRect(-4, -62, 2, 2.5); c.fillRect(3, -62, 2, 2.5);
    });
    parte('bracoT', -9, -40, function () { c.fillStyle = CACADOR.bracos; c.fillRect(-14, -49, 6, 18); });
    c.restore();
  }

  /* ---------- a festa ---------- */
  function trofeu(c, x, y, k, t) {
    c.save(); c.translate(x, y); c.scale(k, k);
    const o = '#ffcf1a', d = '#e0a526';
    tijolo(c, -30, -16, 60, 16, '#6c757d', true);
    tijolo(c, -8, -44, 16, 28, d, false);
    tijolo(c, -34, -90, 68, 46, o, true);
    c.strokeStyle = o; c.lineWidth = 7;
    c.beginPath(); c.arc(-36, -70, 13, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    c.beginPath(); c.arc(36, -70, 13, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
    G.gfx.star(c, 0, -67, 12 + Math.sin(t * 5) * 1.5, '#ffffff', t);
    c.restore();
  }
  function festa(c, t) {
    const W = G.W, H = G.H, k = clamp(Math.min(W, H) / 560, 0.6, 1.3);
    const a = clamp(faseT * 2, 0, 1);
    c.save();
    c.globalAlpha = a * 0.45; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.globalAlpha = a;
    const pw = Math.min(W - 32, 620 * k), ph = Math.min(H - 150, 330 * k), px = (W - pw) / 2, py = Math.max(70, (H - ph) / 2 - 20);
    c.fillStyle = 'rgba(255,255,255,.93)'; G.gfx.rr(c, px, py, pw, ph, 22); c.fill();
    const tit = fase === 'fim' ? 'Os maiores caçadores!' : 'Troféu: ' + Z().nome + '!';
    G.gfx.label(c, tit, W / 2, py + 30 * k, Math.round(26 * k), '#b56b00', 'center');
    const tk = (fase === 'fim' ? 1.25 : 0.95) * k * (1 + Math.max(0, 0.4 - faseT) * 1.5);
    trofeu(c, W / 2, py + 150 * k, tk, t);
    // a reserva: os animais montados outra vez, a abanar o rabo, atrás de uma cerca
    const ry = py + ph - 26 * k;
    c.fillStyle = '#95d5b2'; c.fillRect(px + 16, ry - 70 * k, pw - 32, 70 * k);
    const lista = fase === 'fim' ? [] : reserva.slice(-14);
    if (fase === 'fim') for (let i = 0; i < ZONAS.length; i++) lista.push({ tipo: ZONAS[i].boss, branco: !!ZONAS[i].branco, boss: true });
    const n = Math.max(1, lista.length), passo = (pw - 60) / n;
    for (let i = 0; i < lista.length; i++) {
      const r = lista[i], m = modelo(r.tipo, r.branco);
      const alt = Math.min(56 * k, passo * 0.9);
      const kk = alt / Math.max(30, m.alt);
      const x = px + 30 + passo * (i + 0.5), salto = Math.abs(Math.sin(t * 4 + i)) * 4 * k;
      c.save(); c.translate(x, ry - 6 * k - salto); c.scale((i % 2 ? -1 : 1) * kk, kk);
      desenhaModelo(c, m, { passo: 0, amp: 0, cab: 0, cauda: t * 14 + i, asa: t * 10 + i, id: i }, t);
      c.restore();
    }
    c.fillStyle = '#8d5524';
    for (let x = px + 24; x < px + pw - 20; x += 26 * k) c.fillRect(x, ry - 34 * k, 6 * k, 34 * k);
    c.fillRect(px + 20, ry - 28 * k, pw - 40, 5 * k); c.fillRect(px + 20, ry - 14 * k, pw - 40, 5 * k);
    c.restore();
  }

  /* ---------- o painel ---------- */
  function hud(c, t) {
    const k = clamp(Math.min(G.W, G.H) / 560, 0.62, 1.15);
    const h = cac, z = Z();
    c.save(); c.scale(k, k);
    const lista = z.lista, larg = Math.max(250, 20 + lista.length * 80);
    c.fillStyle = 'rgba(255,255,255,.75)'; G.gfx.rr(c, 8, 8, larg, 122, 16); c.fill();
    G.gfx.star(c, 28, 30, 13, '#ffd166', 0);
    G.gfx.label(c, '' + (G.state ? G.state.stars : 0), 46, 31, 21, '#b56b00');
    // os corações (em meios)
    for (let i = 0; i < DIF.MEIOS / 2; i++) {
      const x = 118 + i * 30, y = 31;
      G.gfx.heart(c, x, y, 22, 'rgba(0,0,0,.15)');
      const m = h.meios - i * 2;
      if (m >= 2) G.gfx.heart(c, x, y, 22, '#ff4d6d');
      else if (m === 1) { c.save(); c.beginPath(); c.rect(x - 15, y - 15, 15, 30); c.clip(); G.gfx.heart(c, x, y, 22, '#ff4d6d'); c.restore(); }
    }
    // as rolhas da espingarda
    for (let i = 0; i < DIF.BALAS; i++) {
      const x = 22 + i * 22, y = 62;
      const tem = i < h.rolhas;
      tijolo(c, x - 7, y - 6, 14, 12, tem ? '#e3242b' : 'rgba(0,0,0,.18)', true);
      if (!tem && i === h.rolhas) {
        const f = h.recarga / DIF.RECARGA;
        c.fillStyle = '#e3242b'; c.fillRect(x - 7, y + 6 - 12 * f, 14, 12 * f);
      }
    }
    G.gfx.label(c, z.icone + ' ' + z.nome + (ronda > 1 ? ' (volta ' + ronda + ')' : ''), 92, 62, 15, '#2b2d42');
    // a lista do que é preciso caçar (ou a vida do grande)
    const boss = animais.find(function (an) { return an.boss; });
    if (fase === 'boss' && boss) {
      icone(c, boss.tipo, boss.branco, 34, 116, 30, t);
      const w = larg - 80;
      c.fillStyle = 'rgba(0,0,0,.18)'; G.gfx.rr(c, 64, 96, w, 18, 9); c.fill();
      c.fillStyle = '#ffd60a'; G.gfx.rr(c, 64, 96, Math.max(10, w * boss.vida / boss.vidaMax), 18, 9); c.fill();
    } else {
      for (let i = 0; i < lista.length; i++) {
        const tipo = lista[i][0], n = lista[i][1], x = 20 + i * 80, a = apanhou[tipo] || 0;
        icone(c, tipo, brancoDe(tipo), x + 16, 118, 30, t);
        const feito = a >= n;
        G.gfx.label(c, feito ? '✓' : a + '/' + n, x + 40, 104, 19, feito ? '#2b9348' : '#2b2d42');
      }
    }
    c.restore();
  }

  /* ---------- para testar e medir ---------- */
  S.debug = function () {
    const boss = animais.find(function (an) { return an.boss; });
    const lista = {};
    for (const it of Z().lista) lista[it[0]] = (apanhou[it[0]] || 0) + '/' + it[1];
    return { zona: zona, nomeZona: Z().nome, ronda: ronda, fase: fase, lista: lista,
      boss: boss ? { tipo: boss.tipo, vida: boss.vida, vidaMax: boss.vidaMax, estado: boss.estado } : null,
      meios: cac.meios, naAgua: !!cac.agua, lago: !!lagoEm(cac.x), desmontado: cac.desmonta > 0, aDescansar: cac.descansa > 0, rolhas: cac.rolhas, aMira: cac.aMira,
      anguloMira: +cac.mira.toFixed(2),
      mira: { on: !!cac.lente, x: Math.round(cac.mx), y: Math.round(cac.my), dist: Math.round((cac.mx - cac.x) * cac.dir),
        zoom: DIF.LENTE_ZOOM, agachado: +cac.agacha.toFixed(2), tiros: stats.lente || 0 }, apitoCd: +cac.apitoCd.toFixed(1), x: Math.round(cac.x), y: Math.round(cac.y),
      animais: animais.length, escondidos: animais.filter(function (a) { return a.estado === 'esconde'; }).length,
      pecas: pecas.length, reserva: reserva.length, ondas: ondas.length, bolas: bolas.length,
      tempo: +tempo.toFixed(1), tempoZona: +tZona.toFixed(1), temposZonas: tempos.slice(), piloto: piloto === 'perfeito' ? 'perfeito' : !!piloto,
      stats: { tiros: stats.tiros, acertos: stats.acertos, pontaria: stats.tiros ? +(stats.acertos / stats.tiros).toFixed(2) : 0,
        toques: stats.toques, quem: Object.assign({}, stats.quem), descansos: stats.descansos, apitos: stats.apitos, apanhados: stats.apanhados,
        porZona: stats.porZona.map(function (p) { return Object.assign({}, p); }) } };
  };
  S.api = {
    // true (ou 'bom') = joga bem mas como uma pessoa; 'perfeito' = nunca erra o tempo do salto nem a pontaria
    autopiloto: function (on) { piloto = on === undefined ? !piloto : (on === 'perfeito' ? 'perfeito' : !!on); return piloto; },
    cacador: function () { return cac; },
    animais: function () { return animais; },
    zona: function (n) { comecaZona(clamp(n | 0, 0, ZONAS.length - 1), cac.meios); return Z().id; },
    completa: function () { for (const it of Z().lista) apanhou[it[0]] = it[1]; if (fase === 'jogo') chamaBoss(); },
    boss: function () { if (fase === 'jogo') { for (const it of Z().lista) apanhou[it[0]] = it[1]; chamaBoss(); } return animais.find(function (a) { return a.boss; }); },
    poe: function (tipo, dist) { return novoAnimal(tipo, cac.x + cac.dir * (dist || 400), tipo === 'pato' ? -220 : 0, -cac.dir); },
    agua: function () { if (cac.agua) saiAgua(); else { const l = lagoEm(cac.x) || lago(1); if (!lagoEm(cac.x)) cac.x = l.cx; cac.y = 0; cac.noChao = true; entraAgua(); } return !!cac.agua; },
    coracoes: function (m) { if (m !== undefined) cac.meios = m; return cac.meios; },
    // a mira telescópica: mira(true) entra, mira(false) sai, mira() troca; mira(true, x, y) aponta para (x, y) no mundo
    mira: function (on, x, y) {
      if (on === undefined) on = !cac.lente;
      if (on) entraLente(); else saiLente();
      if (cac.lente && x !== undefined) { cac.mx = x; cac.my = y === undefined ? cac.my : y; cac.alvoM = null; prendeLente(); camX = cac.mx; }
      return { on: !!cac.lente, x: Math.round(cac.mx), y: Math.round(cac.my) };
    },
    // dispara já pela mira (para testar); devolve false se não deu (sem rolhas ou a arrefecer)
    disparaMira: function () {
      if (!cac.lente || cac.rolhas <= 0 || cac.cd > 0) return false;
      const tr = tremeLente(); disparaLente(cac.mx + tr.x, cac.my + tr.y); return true;
    },
    zonas: ZONAS,
    dif: DIF
  };

  G.scenes = G.scenes || {};
  G.scenes.cacadores = S;
})();
