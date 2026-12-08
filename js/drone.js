/* Cena — O DRONE, pedido do Isaac (2026-11-30).

   "Um jogo novo de um drone. Temos de conduzir o drone e gravar com o drone, e temos
   de ver as fotos. E podemos voar com o drone até ao bosque."

   Como ficou:
   - Vê-se de cima. O drone é um quadricóptero fofinho (com olhinhos), hélices a girar,
     uma luz a piscar e a sombra no chão (quanto mais alto, mais longe e mais pequena).
     Voa-se para todos os lados com as setas ◀ ▶ / WASD ou a arrastar o dedo no ecrã
     (joystick). Tem inércia: acelera e trava devagarinho e inclina-se para onde vai.
   - ⬆ (segurar) sobe: vê-se mais longe. Largar desce: as fotos ficam mais perto.
     (No teclado a seta ↑ é andar para cima; para subir usa-se Shift ou C.)
   - O mundo: a CASA do Isaac (jardim, heliporto H com carregador, o cão), a quinta com
     vacas, a ALDEIA (casas, carros na estrada, pessoas que acenam, jogo de futebol,
     parque infantil), o LAGO (barcos, patinhos) e o BOSQUE gigante: veados, coelhos,
     raposas com raposinhos na toca, javalis na lama, esquilos, a coruja do bosque
     escuro, a CASCATA, a ponte e a casa da árvore.
   - 📸 tira uma foto A SÉRIO do que está dentro do visor (fica no álbum, no telemóvel),
     e diz o que lá está ("Um veado!", "A cascata!"). Missões de 3 fotos dão estrelas.
   - 🎥 grava um vídeo (até 20 s) e 🖼️ abre o álbum para ver as fotos e os vídeos.
   - REGRA DA PAZ: ninguém se magoa e nunca se perde. Se o drone voar muito depressa
     perto dos animais, eles fogem ou escondem-se debaixo das árvores (voar devagar e
     baixinho por cima da árvore deixa espreitar). Os pássaros às vezes dão um encontrão
     ao drone (abana e ri-se), o vento empurra. Se a bateria acabar, o drone volta
     sozinho a casa, carrega e diz "Já carreguei! Vamos!". */
(function () {
  window.G = window.G || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação: está tudo aqui ---------- */
  const DIF = {
    VMAX: 300, VMAX_ALTO: 380, ACEL: 2.6, TRAVA: 1.7,      // voo (px/s e "agilidade")
    GASTO_PARADO: 1 / 420, GASTO_VOO: 1 / 220, GASTO_VENTO: 1.6,   // bateria (fração por segundo) ≈ 2,5-3 min de voo
    CARREGA: 0.34, FRACA: 0.22,                              // carregar (≈3 s) e o aviso
    VENTO_ESPERA: [14, 26], VENTO_DUR: [3.5, 5.2], VENTO_F: [100, 160],
    PASSARO_ESPERA: [11, 20], SUSTO_V: 150,                  // os animais só se assustam se o drone vier depressa
    FOTO_CD: 0.55, REC_DT: 0.5, REC_MAX: 20,
    FOTO_W: 240, FOTO_H: 160, VID_W: 150, VID_H: 100,
    // 3.ª ronda: o carro do gelo e o robô de luta
    VCARRO: 240, VROBO: 170, GASTO_CARRO: 1 / 700,             // no chão anda mais devagar e gasta pouquinho
    GELO_V: 560, GELO_CD: 0.32, GELO_VIDA: 1.0,                // as bolas de gelo ❄️
    CONGELA_T: 6, BAT_CARRO: 0.15, BAT_GELO: 0.02,             // carro congelado ≈6 s; +15% de bateria (+2% se acertar noutra coisa)
    ESPERA_FILA: 3, SOCO_CD: 0.3, ESCUDO_T: 1.6, ESCUDO_CD: 3, // a fila das lutas, o soco 👊 e o escudo 🛡️
    ENERGIA_MIN: 0.12,                                         // com menos do que isto o robô é empurrado para fora (nunca perde)
    // 4.ª ronda: a mota de corrida (segurar ⏩ acelera muito e faz o cavalinho) e a mota de água
    VMOTA: 330, MOTA_VMAX: 640, MOTA_ACEL: 1.5, CAV_MAX: 0.5,
    VJET: 360, JATO_CD: 0.12, JATO_V: 520, JATO_VIDA: 0.6,
    // 5.ª ronda: a horta (segundos de crescimento com água, quanto dura a água, até onde se chega a um canteiro)
    CRESCE_T: 24, AGUA_T: 14, VENTO_CRESCE: 1.6, HORTA_R: 44, HORTA_FORA: 3600, VACA_COME_CD: 8,
    // 6.ª ronda: a pesca (espera até o peixe morder, tempo para puxar, até onde vai a boia, longe demais recolhe a linha)
    PESCA_ESPERA: [1.5, 4], PESCA_JANELA: 2.5, PESCA_LANCA: 0.45, PESCA_DIST: 90, PESCA_LONGE: 240, PESCA_ATRAI: 280
  };
  const KF = 'isaac-drone-fotos', KV = 'isaac-drone-videos';
  // as fotos ficam guardadas no telemóvel (até 30). Os vídeos ficam na memória durante a
  // sessão (até 6) e só os 3 mais recentes se tentam guardar no telemóvel: se não couber
  // (o localStorage é pequeno e é partilhado pelos jogos todos) ficam só até fechar o jogo.
  const MAXF = 30, MAXV_MEM = 6, MAXV_LS = 3;

  /* ---------- o mapa ---------- */
  const WW = 4400, WH = 3200;
  const PAD = { x: 820, y: 1700 };
  const JARDIM = { x: 380, y: 1330, w: 640, h: 560 };
  const CASA = { x: 450, y: 1390, w: 230, h: 170 };
  const ALDEIA = { x: 1440, y: 290, w: 1020, h: 1370 };
  const PASTO = { x: 200, y: 640, w: 560, h: 520 };
  const CELEIRO = { x: 820, y: 760, w: 140, h: 110 };
  const CAMPOS = [
    { x: 180, y: 200, w: 440, h: 360, cor: '#ecc94b', risca: '#d6ae32' },
    { x: 660, y: 200, w: 520, h: 360, cor: '#8cc63f', risca: '#74ab2c' },
    { x: 1000, y: 640, w: 300, h: 420, cor: '#c8955c', risca: '#ad7a45' }
  ];
  const LAGO = { x: 1950, y: 2520, rx: 520, ry: 320 };
  const CAMPO = { x: 1580, y: 1020, w: 360, h: 240 };
  const PARQUE = { x: 2030, y: 1030, w: 310, h: 230 };
  const CASCATA = { x: 3760, y: 540 };
  const POCO = { x: 3760, y: 640, rx: 95, ry: 55 };
  const PONTE = { x: 3420, y: 1700 };
  const TOCA = { x: 3250, y: 1350 };
  const LAMA = { x: 4000, y: 900, rx: 90, ry: 60 };
  const CORUJA_ARV = { x: 4080, y: 2750 };
  const ESCURO = { x: 4080, y: 2750, r: 430 };
  const CASA_ARV = { x: 3500, y: 2350 };
  // 5.ª ronda: a HORTA, ao lado do pasto das vacas (por baixo do celeiro), em terra: 9 canteiros 3 x 3
  const HORTA = { x: 780, y: 895, w: 214, h: 290 };
  const CANTEIROS = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) CANTEIROS.push({ x: 794 + i * 66, y: 962 + j * 66, w: 58, h: 58 });
  const ESPANTALHO = { x: 956, y: 926 }, PLACA = { x: 836, y: 924 };
  const KH = 'isaac-drone-horta';
  // 7.ª ronda: o MERCADO, ao lado da aldeia (entre o campo castanho, a casa e a estrada grande), em terra
  const MERCADO = { x: 1080, y: 1120, w: 350, h: 400 };
  // o que se semeia (por esta ordem, sempre a seguir)
  const CULT = [
    { id: 'cenoura', ic: '🥕', folha: '#5bbf3a', um: 'Uma cenoura', semeia: 'Semeámos cenouras! Agora é regar!', pronta: 'As cenouras estão prontas!' },
    { id: 'milho', ic: '🌽', folha: '#7cb342', um: 'Uma maçaroca de milho', semeia: 'Semeámos milho! Agora é regar!', pronta: 'O milho está pronto!' },
    { id: 'abobora', ic: '🎃', folha: '#43a047', um: 'Uma abóbora', semeia: 'Semeámos abóboras! Agora é regar!', pronta: 'As abóboras estão prontas!' },
    { id: 'morango', ic: '🍓', folha: '#388e3c', um: 'Um morango', semeia: 'Semeámos morangos! Agora é regar!', pronta: 'Os morangos estão prontos!' },
    { id: 'girassol', ic: '🌻', folha: '#689f38', um: 'Um girassol', semeia: 'Semeámos girassóis! Agora é regar!', pronta: 'Os girassóis estão prontos!' },
    { id: 'alface', ic: '🥬', folha: '#9be564', um: 'Uma alface', semeia: 'Semeámos alfaces! Agora é regar!', pronta: 'As alfaces estão prontas!' }
  ];
  const CULT_ID = {};
  CULT.forEach(function (k) { CULT_ID[k.id] = k; });
  // a CIDADE DOS ROBÔS: no bosque, entre o rio e a cascata, em terra. Na praça está o ringue (R = raio).
  // Os lutadores vivem lá, cada um à porta da sua garagem; nós é que vamos lá lutar.
  const ARENA = { x: 3420, y: 740, R: 105 };
  const CIDADE = { x: 3180, y: 590, w: 410, h: 550 };
  const RUA = { x: 3180, y: 930, w: 410, h: 60 };               // a rua principal, de chapas de metal
  const GARAGENS = [{ x: 3200, y: 1005, w: 110, h: 100 }, { x: 3330, y: 1005, w: 110, h: 100 }, { x: 3460, y: 1005, w: 110, h: 100 }];
  const PREDIOS = [
    { x: 3190, y: 600, w: 70, h: 120, tipo: 'fabrica', cor: '#8d99ae' },
    { x: 3188, y: 770, w: 56, h: 60, tipo: 'casa', cor: '#4cc9f0' },
    { x: 3188, y: 845, w: 56, h: 55, tipo: 'casa', cor: '#f15bb5' },
    { x: 3548, y: 880, w: 30, h: 30, tipo: 'torre', cor: '#adb5bd' },
    { x: 3540, y: 1112, w: 30, h: 26, tipo: 'torre', cor: '#adb5bd' }
  ];
  function noPredio(x, y, m) {
    m = m || 0;
    for (const p of PREDIOS) if (noRect(x, y, p, m)) return true;
    for (const g of GARAGENS) if (noRect(x, y, g, m)) return true;
    return false;
  }
  function lugarLutador(i) { const g = GARAGENS[i]; return { x: g.x + g.w / 2, y: g.y - 12 }; }   // à porta da garagem
  const ESPERA_RINGUE = { x: ARENA.x + 50, y: ARENA.y };                                            // onde o próximo espera no ringue
  const LUTADORES = [
    { nome: 'Robô Parafuso', cor: '#f4a261', cor2: '#e76f51', k: 0.9, golpes: 5, v: 70, cd: [1.6, 2.4], forca: 0.10 },
    { nome: 'Robô Mola', cor: '#90be6d', cor2: '#43aa8b', k: 1.05, golpes: 7, v: 85, cd: [1.3, 2.0], forca: 0.12 },
    { nome: 'Robô Trovão', cor: '#9b5de5', cor2: '#f15bb5', k: 1.25, golpes: 9, v: 95, cd: [1.1, 1.7], forca: 0.14 }
  ];
  function noArena(x, y, m) { return noRect(x, y, CIDADE, m || 0); }   // dentro da cidade dos robôs
  const CLAREIRAS = [
    { x: 3150, y: 900, r: 170 }, { x: 3950, y: 1550, r: 170 }, { x: 3500, y: 2350, r: 160 },
    { x: 3250, y: 1350, r: 125 }, { x: 4000, y: 900, r: 160 }, { x: 4080, y: 2750, r: 115 },
    { x: 3050, y: 2650, r: 150 }
  ];
  const RIO = [[3760, 650], [3640, 900], [3700, 1150], [3560, 1420], [3420, 1700], [3250, 1980], [3000, 2250], [2750, 2420], [2440, 2510]];
  const RIO_CIMA = [[3760, -40], [3740, 200], [3760, 470]];
  const TRILHO = [[2860, 1600], [3150, 1640], [3420, 1700], [3700, 1640], [3950, 1550]];
  const CAMINHO = [[1500, 1630], [1500, 1990], [1700, 2140], [1950, 2195]];
  const ESTRADAS = [[1000, 1600, 2880, 1600], [1500, 350, 2400, 350], [2400, 350, 2400, 1600], [1500, 350, 1500, 1600], [1500, 950, 2400, 950]];
  const PASSEIOS = [[1550, 395, 2350, 395], [1560, 640, 2340, 640], [1550, 902, 2350, 902], [1550, 1535, 2350, 1535], [1545, 420, 1545, 1520]];
  const TELHADOS = ['#e76f51', '#f4a261', '#c8553d', '#8e7dbe', '#5e9fd6', '#d1495b', '#90be6d', '#e9c46a'];
  const CAMISOLAS = ['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#9b5de5', '#ffb703', '#06d6a0', '#ff6b9a'];
  const CABELOS = ['#3b2a1a', '#6b4423', '#e0b050', '#1b1b1b', '#a0522d'];
  const PELES = ['#f2c6a0', '#d9a07a', '#8d5a3b', '#f7d7b5'];

  // o que pode aparecer numa foto: ícone, nome (singular/plural), feminino, prioridade
  const SUJ = {
    familia: { ic: '🦊', lugar: 'A família das raposas na toca!', pri: 11 },
    coruja: { ic: '🦉', s: 'coruja', p: 'corujas', f: true, pri: 10 },
    toca: { ic: '🕳️', lugar: 'Dentro da toca das raposas!', pri: 9 },
    peixe: { ic: '🐟', s: 'peixe', p: 'peixes', pri: 6 },
    raposinho: { ic: '🦊', s: 'raposinho', p: 'raposinhos', pri: 9 },
    raposa: { ic: '🦊', s: 'raposa', p: 'raposas', f: true, pri: 8 },
    cascata: { ic: '🌊', lugar: 'A cascata!', pri: 8 },
    arena: { ic: '🤖', lugar: 'A cidade dos robôs!', pri: 8 },
    gelo: { ic: '🧊', s: 'carro congelado', p: 'carros congelados', pri: 7 },
    casaarvore: { ic: '🛖', lugar: 'A casa da árvore!', pri: 8 },
    javali: { ic: '🐗', s: 'javali', p: 'javalis', pri: 7 },
    veado: { ic: '🦌', s: 'veado', p: 'veados', pri: 7 },
    esquilo: { ic: '🐿️', s: 'esquilo', p: 'esquilos', pri: 6 },
    coelho: { ic: '🐰', s: 'coelho', p: 'coelhos', pri: 6 },
    cao: { ic: '🐶', lugar: 'O meu cão!', pri: 6 },
    casa: { ic: '🏠', lugar: 'A minha casa!', pri: 6 },
    futebol: { ic: '⚽', lugar: 'O jogo de futebol!', pri: 6 },
    horta: { ic: '🥕', lugar: 'A horta!', pri: 6 },
    mercado: { ic: '🛒', lugar: 'O mercado da Dona Rosa!', pri: 6 },
    vaca: { ic: '🐄', s: 'vaca', p: 'vacas', f: true, pri: 5 },
    pato: { ic: '🦆', s: 'pato', p: 'patos', pri: 5 },
    passaro: { ic: '🐦', s: 'pássaro', p: 'pássaros', pri: 5 },
    parque: { ic: '🛝', lugar: 'O parque infantil!', pri: 5 },
    barco: { ic: '⛵', s: 'barco', p: 'barcos', pri: 5 },
    ponte: { ic: '🌉', lugar: 'A ponte do bosque!', pri: 5 },
    pessoa: { ic: '👋', s: 'pessoa a dizer olá', p: 'pessoas a dizer olá', f: true, pri: 4 },
    carro: { ic: '🚗', s: 'carro', p: 'carros', pri: 4 },
    lago: { ic: '💧', lugar: 'O lago!', pri: 2 },
    bosque: { ic: '🌲', lugar: 'O bosque!', pri: 1 },
    aldeia: { ic: '🏘️', lugar: 'A aldeia!', pri: 1 },
    quinta: { ic: '🌾', lugar: 'A quinta!', pri: 1 },
    relva: { ic: '🌼', lugar: 'A relva!', pri: 0 }
  };
  const NUM_M = ['', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito'];
  const NUM_F = ['', 'Uma', 'Duas', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito'];
  const TAG = { veado: 'veado', coelho: 'coelho', raposa: 'raposa', raposinho: 'raposinho', javali: 'javali', javalinho: 'javali',
    esquilo: 'esquilo', pato: 'pato', patinho: 'pato', cao: 'cao', vaca: 'vaca' };

  // as missões de fotografia (as raras valem mais)
  const MISS = [
    { id: 'veado', ic: '🦌', nome: 'veado', pts: 1, bosque: true },
    { id: 'coelho', ic: '🐰', nome: 'coelho', pts: 1, bosque: true },
    { id: 'esquilo', ic: '🐿️', nome: 'esquilo', pts: 1, bosque: true },
    { id: 'raposa', ic: '🦊', nome: 'raposa', pts: 2, bosque: true },
    { id: 'raposinho', ic: '🦊', nome: 'raposinhos', pts: 3, bosque: true, raro: true },
    { id: 'javali', ic: '🐗', nome: 'javalis', pts: 2, bosque: true },
    { id: 'coruja', ic: '🦉', nome: 'coruja', pts: 3, bosque: true, raro: true },
    { id: 'cascata', ic: '🌊', nome: 'cascata', pts: 2, bosque: true },
    { id: 'casaarvore', ic: '🛖', nome: 'casa da árvore', pts: 2, bosque: true },
    { id: 'ponte', ic: '🌉', nome: 'ponte', pts: 1, bosque: true },
    { id: 'pato', ic: '🦆', nome: 'patinhos', pts: 1 },
    { id: 'barco', ic: '⛵', nome: 'barco', pts: 1 },
    { id: 'futebol', ic: '⚽', nome: 'futebol', pts: 1 },
    { id: 'parque', ic: '🛝', nome: 'baloiços', pts: 1 },
    { id: 'casa', ic: '🏠', nome: 'a minha casa', pts: 1 },
    { id: 'cao', ic: '🐶', nome: 'o cão', pts: 1 },
    { id: 'vaca', ic: '🐄', nome: 'vaca', pts: 1 },
    { id: 'horta', ic: '🥕', nome: 'horta', pts: 1 },
    { id: 'mercado', ic: '🛒', nome: 'mercado', pts: 1 },
    { id: 'carro', ic: '🚗', nome: 'carro', pts: 1 },
    { id: 'pessoa', ic: '👋', nome: 'pessoas', pts: 1 },
    { id: 'passaro', ic: '🐦', nome: 'pássaro', pts: 2 }
  ];

  // os animais: velocidade a andar / a fugir, raio do susto e tamanho
  const BICHO = {
    veado: { v: 46, c: 230, s: 150 }, coelho: { v: 40, c: 210, s: 115 }, raposa: { v: 52, c: 200, s: 130 },
    raposinho: { v: 52, c: 210, s: 0 }, javali: { v: 38, c: 150, s: 100 }, javalinho: { v: 40, c: 165, s: 0 },
    esquilo: { v: 70, c: 230, s: 105 }, pato: { v: 34, c: 34, s: 0 }, patinho: { v: 36, c: 40, s: 0 },
    cao: { v: 80, c: 150, s: 0 }, vaca: { v: 16, c: 16, s: 0 }
  };
  const PONTOS_PILOTO = [
    { x: 3150, y: 900 }, { x: 3760, y: 610 }, { x: 4000, y: 900 }, { x: 3950, y: 1550 }, { x: 3420, y: 1700 },
    { x: 3250, y: 1350 }, { x: 3500, y: 2350 }, { x: 4080, y: 2750 }, { x: 3050, y: 2650 }
  ];

  /* ---------- estado ---------- */
  let mundoFeito = false, arvores = [], arvGrid = new Map(), casas = [], linhas = {}, mini = null;
  let drone = null, camX = PAD.x, camY = PAD.y, tempo = 0, falaT = -10, uid = 0;
  let animais = [], passaros = [], carros = [], barcos = [], pessoas = [], criancas = [], bola = null, parqueK = [], coruja = null;
  let textos = [], rachas = [], vento = null, ventoT = 0, ventoX = 0, ventoY = 0, bandoT = 0, bumpCd = 0, quackT = 0, muuT = 0, olaT = 0, aoT = 0;
  let missao = null, album = [], carregado = false, rec = null, fotoCd = 0, flash = 0, visor = 0, voaFoto = null, popup = null;
  let piloto = false, pil = null, stats = null;
  let peixes = [], ondinhas = [], ondaT = 0, acaoIc = null;   // 2.ª ronda: a água, a toca e a cascata
  const TW = 900, TH = 560, SAIDA = { x: 450, y: 70 };       // a toca por dentro (coordenadas próprias)
  const al = { on: false, ver: -1, scroll: 0, play: 0 };
  let dPrev = false, dNova = false, dMax = 0, dSX = 0, dSY = 0, dLX = 0, dLY = 0, dScroll0 = 0, joyOK = false, cliquePend = null;
  let canvFoto = null, canvVid = null;
  // 3.ª ronda: o carro do gelo e o robô de luta
  let gelos = [], parts = [], arena = null, gelCd = 0, socoCd = 0, transPend = false, transBtnHeld = false, fireIc = null, transIc = null, transOrig = null;
  let ouveBtn = null, ouveTecla = null;
  let jatos = [], rasto = [], jatoCd = 0, rastoT = 0, cavT = 0, chamaOrig = null;   // 4.ª ronda: a mota e a mota de água
  let horta = null, hortaGuardaT = 0, voaCesto = [];   // 5.ª ronda: a horta e o cesto
  let pesca = null, balde = null, voaBalde = [], pescaDica = false, pescaEsperaT = -10;   // 6.ª ronda: a pesca e o balde
  let VX0 = 0, VY0 = 0, VX1 = 0, VY1 = 0;   // o retângulo do mundo que se está a desenhar

  /* ---------- ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
  function escolhe(l) { return l[Math.floor(Math.random() * l.length)]; }
  function baralha(l) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
  function difAng(a, b) { return ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function fala(t) { if (G.audio && G.audio.fala) G.audio.fala(t); }
  function diz(t, forte) { if (forte || tempo - falaT > 3) { fala(t); falaT = tempo; } }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.6, cor: cor || '#ffffff' }); }
  function hum(k) { if (G.audio && G.audio.engineSet) G.audio.engineSet(k); }
  function hash(a, b, s) {
    let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function gerador(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const k = l2 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - ax - dx * k, py - ay - dy * k);
  }
  function distLinha(px, py, L) {
    let m = 1e9;
    for (let i = 0; i < L.length - 1; i++) m = Math.min(m, distSeg(px, py, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]));
    return m;
  }
  function bordaX(y) { return 2800 + 90 * Math.sin(y / 260) + 45 * Math.sin(y / 97 + 1); }
  function noBosque(x, y) { return x > bordaX(y); }
  function noLago(x, y, m) { m = m || 0; const dx = (x - LAGO.x) / (LAGO.rx + m), dy = (y - LAGO.y) / (LAGO.ry + m); return dx * dx + dy * dy < 1; }
  function noRect(x, y, R, m) { m = m || 0; return x > R.x - m && x < R.x + R.w + m && y > R.y - m && y < R.y + R.h + m; }
  function vis(x, y, m) { return x > VX0 - m && x < VX1 + m && y > VY0 - m && y < VY1 + m; }
  function uHud() { return clamp(Math.min(G.W, G.H) / 620, 0.68, 1.15); }
  function rr(c, x, y, w, h, r) {
    if (G.gfx && G.gfx.rr) { G.gfx.rr(c, x, y, w, h, r); return; }
    c.beginPath(); c.rect(x, y, w, h);
  }
  function label(c, t, x, y, size, cor, align, contorno) {
    if (G.gfx && G.gfx.label) { G.gfx.label(c, t, x, y, size, cor, align, contorno); return; }
    c.font = 'bold ' + size + 'px sans-serif'; c.textAlign = align || 'left'; c.textBaseline = 'middle';
    c.fillStyle = cor || '#000'; c.fillText(t, x, y);
  }
  function emoji(c, t, x, y, size) {
    c.font = size + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
    c.fillText(t, x, y);
  }
  function elipse(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }

  /* ---------- as linhas (estradas para os carros) ---------- */
  function prepLinha(pts) {
    const segs = []; let total = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = dist(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); segs.push(l); total += l; }
    return { pts: pts, segs: segs, total: total };
  }
  function posLinha(L, s) {
    s = clamp(s, 0, L.total);
    for (let i = 0; i < L.segs.length; i++) {
      if (s <= L.segs[i] || i === L.segs.length - 1) {
        const k = L.segs[i] ? s / L.segs[i] : 0, a = L.pts[i], b = L.pts[i + 1];
        return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
      }
      s -= L.segs[i];
    }
    return { x: L.pts[0][0], y: L.pts[0][1], ang: 0 };
  }

  /* ---------- as árvores (numa grelha, para se acharem depressa) ---------- */
  const GR = 200;
  function poeGrid(a) {
    const k = Math.floor(a.x / GR) + ',' + Math.floor(a.y / GR);
    let l = arvGrid.get(k);
    if (!l) { l = []; arvGrid.set(k, l); }
    l.push(a);
  }
  function cadaArvore(x0, y0, x1, y1, fn) {
    const i0 = Math.floor((x0 - 90) / GR), i1 = Math.floor((x1 + 90) / GR);
    const j0 = Math.floor((y0 - 90) / GR), j1 = Math.floor((y1 + 90) / GR);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const l = arvGrid.get(i + ',' + j);
      if (l) for (let n = 0; n < l.length; n++) fn(l[n]);
    }
  }
  function sobCopa(x, y) {
    const i0 = Math.floor((x - 90) / GR), i1 = Math.floor((x + 90) / GR), j0 = Math.floor((y - 90) / GR), j1 = Math.floor((y + 90) / GR);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const l = arvGrid.get(i + ',' + j);
      if (!l) continue;
      for (let n = 0; n < l.length; n++) { const a = l[n]; if (dist(x, y, a.x, a.y) < a.r * 0.78) return a; }
    }
    return null;
  }
  function arvorePerto(x, y, R) {
    let m = null, md = R;
    cadaArvore(x - R, y - R, x + R, y + R, function (a) {
      if (a.especial) return;
      const d = dist(x, y, a.x, a.y);
      if (d < md) { md = d; m = a; }
    });
    return m;
  }

  /* ---------- criar o mundo (uma vez; é sempre igual) ---------- */
  function geraMundo() {
    const r = gerador(20261130);
    arvores = []; arvGrid = new Map(); casas = [];
    function arv(x, y, R, tipo) {
      const esc = dist(x, y, ESCURO.x, ESCURO.y) < ESCURO.r;
      const pinho = tipo === 'pinho' || (tipo !== 'redonda' && r() < 0.28);
      const cores = esc ? ['#2c5e3b', '#25502f', '#305f45'] : (pinho ? ['#2f6e4c', '#2a6444', '#357a52'] : ['#3f8f46', '#4b9e4f', '#2f7d3e', '#58aa55', '#46934a']);
      const a = { x: x, y: y, r: R, pinho: pinho, cor: cores[Math.floor(r() * cores.length)], rot: r() * TAU, b: [], esc: esc, especial: null };
      for (let k = 0; k < 4; k++) { const an = r() * TAU, d = R * (0.35 + r() * 0.3); a.b.push([Math.cos(an) * d, Math.sin(an) * d, R * (0.45 + r() * 0.2)]); }
      arvores.push(a); poeGrid(a);
      return a;
    }
    function livre(x, y, m) {
      if (x < 30 || y < 30 || x > WW - 30 || y > WH - 30) return false;
      for (const cl of CLAREIRAS) if (dist(x, y, cl.x, cl.y) < cl.r + m) return false;
      if (distLinha(x, y, RIO) < 64) return false;
      if (distLinha(x, y, RIO_CIMA) < 50) return false;
      if (distLinha(x, y, TRILHO) < 40) return false;
      if (x > 3480 && x < 4060 && y > 420 && y < 720) return false;
      if (noLago(x, y, 70)) return false;
      return true;
    }
    // o bosque
    for (let y = 30; y < WH; y += 74) for (let x = 2560; x < WW; x += 74) {
      const px = x + (r() - 0.5) * 48, py = y + (r() - 0.5) * 48;
      if (r() < 0.07) continue;
      if (!noBosque(px, py) || !livre(px, py, 12)) continue;
      arv(px, py, 32 + r() * 20);
    }
    arv(CASA_ARV.x, CASA_ARV.y, 80, 'redonda').especial = 'casa';
    arv(CORUJA_ARV.x, CORUJA_ARV.y, 72, 'redonda').especial = 'coruja';
    // na aldeia, em casa e na quinta
    [[1580, 640], [1700, 652], [1830, 628], [2090, 646], [2230, 634], [2350, 652], [1960, 1320], [2380, 1300], [1990, 1150]]
      .forEach(function (p) { arv(p[0], p[1], 28 + r() * 8, 'redonda'); });
    [[410, 1362], [990, 1362], [412, 1860], [992, 1858], [610, 1838], [1080, 760], [1120, 1220], [150, 640]]
      .forEach(function (p) { arv(p[0], p[1], 30 + r() * 10, 'redonda'); });
    // à volta do lago
    for (let k = 0; k < 24; k++) {
      const an = r() * TAU, f = 1.18 + r() * 0.25;
      const x = LAGO.x + Math.cos(an) * LAGO.rx * f, y = LAGO.y + Math.sin(an) * LAGO.ry * f;
      if (distLinha(x, y, CAMINHO) < 60 || distLinha(x, y, RIO) < 70 || noBosque(x, y)) continue;
      arv(x, y, 28 + r() * 14);
    }
    // as bordas do mundo
    for (let x = 40; x < 2700; x += 80) {
      arv(x + (r() - 0.5) * 30, 50 + r() * 60, 30 + r() * 14);
      arv(x + (r() - 0.5) * 30, WH - 50 - r() * 60, 30 + r() * 14);
    }
    for (let y = 140; y < WH - 140; y += 80) { const x = 50 + r() * 60; arv(x, y, 30 + r() * 14); }
    // o prado lá em baixo
    for (let k = 0; k < 34; k++) {
      const x = 200 + r() * 1200, y = 2000 + r() * 1050;
      if (distLinha(x, y, CAMINHO) < 60 || noLago(x, y, 90)) continue;
      arv(x, y, 28 + r() * 16);
    }
    for (let k = 0; k < 12; k++) {
      const x = 2480 + r() * 320, y = 2700 + r() * 400;
      if (noBosque(x, y) || noLago(x, y, 90) || distLinha(x, y, RIO) < 70) continue;
      arv(x, y, 28 + r() * 14);
    }
    // as casas da aldeia
    [480, 800].forEach(function (y) {
      for (let i = 0; i < 5; i++) casas.push({ x: 1600 + i * 150, y: y - 45, w: 110, h: 90, cor: TELHADOS[Math.floor(r() * TELHADOS.length)], vert: r() < 0.5 });
    });
    for (let i = 0; i < 4; i++) casas.push({ x: 1600 + i * 180, y: 1380, w: 120, h: 95, cor: TELHADOS[Math.floor(r() * TELHADOS.length)], vert: r() < 0.5 });
    // as estradas dos carros
    linhas = {
      volta: prepLinha([[1500, 350], [2400, 350], [2400, 1600], [1500, 1600], [1500, 350]]),
      meio: prepLinha([[1500, 950], [2400, 950]]),
      grande: prepLinha([[1030, 1600], [2860, 1600]])
    };
    // as lutas de robôs precisam de espaço: tiram-se as árvores dali (o resto do bosque fica igual)
    arvores = arvores.filter(function (a) { return a.especial || (!noArena(a.x, a.y, a.r + 40) && !noRect(a.x, a.y, HORTA, a.r + 10) && !noRect(a.x, a.y, MERCADO, a.r + 10)); });
    arvGrid = new Map(); arvores.forEach(poeGrid);
    geraMini();
    mundoFeito = true;
  }

  /* ---------- o mapinha (desenhado uma vez) ---------- */
  function geraMini() {
    if (typeof document === 'undefined' || !document.createElement) return;
    try {
      const w = 220, h = 160, s = w / WW;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const c = cv.getContext('2d');
      c.fillStyle = '#a5d982'; c.fillRect(0, 0, w, h);
      for (const f of CAMPOS) { c.fillStyle = f.cor; c.fillRect(f.x * s, f.y * s, f.w * s, f.h * s); }
      c.fillStyle = '#c3e59f'; c.fillRect(PASTO.x * s, PASTO.y * s, PASTO.w * s, PASTO.h * s);
      c.fillStyle = '#8b5a2b'; c.fillRect(HORTA.x * s, HORTA.y * s, HORTA.w * s, HORTA.h * s);
      c.fillStyle = '#3f8f46';
      c.beginPath(); c.moveTo(w, 0);
      for (let y = 0; y <= WH; y += 50) c.lineTo(bordaX(y) * s, y * s);
      c.lineTo(w, h); c.closePath(); c.fill();
      c.fillStyle = '#2c5e3b'; circ(c, ESCURO.x * s, ESCURO.y * s, ESCURO.r * s * 0.8); c.fill();
      c.fillStyle = '#f1dca7'; elipse(c, LAGO.x * s, LAGO.y * s, LAGO.rx * s + 2, LAGO.ry * s + 2); c.fill();
      c.fillStyle = '#4ea8de'; elipse(c, LAGO.x * s, LAGO.y * s, LAGO.rx * s, LAGO.ry * s); c.fill();
      c.strokeStyle = '#4ea8de'; c.lineWidth = 2.4; c.lineJoin = 'round';
      c.beginPath(); RIO.forEach(function (p, i) { if (i) c.lineTo(p[0] * s, p[1] * s); else c.moveTo(p[0] * s, p[1] * s); }); c.stroke();
      c.beginPath(); RIO_CIMA.forEach(function (p, i) { if (i) c.lineTo(p[0] * s, p[1] * s); else c.moveTo(p[0] * s, p[1] * s); }); c.stroke();
      c.fillStyle = '#e8dcc8'; c.fillRect(ALDEIA.x * s, ALDEIA.y * s, ALDEIA.w * s, ALDEIA.h * s);
      c.strokeStyle = '#6c757d'; c.lineWidth = 2.2;
      for (const e of ESTRADAS) { c.beginPath(); c.moveTo(e[0] * s, e[1] * s); c.lineTo(e[2] * s, e[3] * s); c.stroke(); }
      c.strokeStyle = '#c9a66b'; c.lineWidth = 1.6;
      [CAMINHO, TRILHO].forEach(function (L) { c.beginPath(); L.forEach(function (p, i) { if (i) c.lineTo(p[0] * s, p[1] * s); else c.moveTo(p[0] * s, p[1] * s); }); c.stroke(); });
      for (const k of casas) { c.fillStyle = k.cor; c.fillRect(k.x * s, k.y * s, Math.max(2, k.w * s), Math.max(2, k.h * s)); }
      c.fillStyle = '#5cb85c'; c.fillRect(CAMPO.x * s, CAMPO.y * s, CAMPO.w * s, CAMPO.h * s);
      c.fillStyle = '#f4d6a0'; c.fillRect(MERCADO.x * s, MERCADO.y * s, MERCADO.w * s, MERCADO.h * s);
      c.fillStyle = '#c2f0a8'; c.fillRect(JARDIM.x * s, JARDIM.y * s, JARDIM.w * s, JARDIM.h * s);
      c.fillStyle = '#e76f51'; c.fillRect(CASA.x * s, CASA.y * s, CASA.w * s, CASA.h * s);
      c.fillStyle = '#9aa5b1'; c.fillRect(CIDADE.x * s, CIDADE.y * s, CIDADE.w * s, CIDADE.h * s);
      c.fillStyle = '#4361ee'; circ(c, ARENA.x * s, ARENA.y * s, Math.max(1.5, ARENA.R * s)); c.fill();
      mini = cv;
    } catch (e) { mini = null; }
  }

  /* ---------- os bichos, as pessoas e as coisas que mexem ---------- */
  function novoBicho(tipo, x, y, zona, extra) {
    const a = { tipo: tipo, x: x, y: y, vx: 0, vy: 0, ang: rnd(0, TAU), zona: zona, estado: 'para', timer: rnd(0.5, 3), tx: x, ty: y,
      passo: rnd(0, 20), lider: null, idx: 0, escondido: false, naToca: false, arv: null, salto: 0, aviso: 0, tocaT: rnd(14, 22), th: 0 };
    if (extra) for (const k in extra) a[k] = extra[k];
    animais.push(a);
    return a;
  }
  function criaVida() {
    animais = []; passaros = []; carros = []; barcos = []; pessoas = []; criancas = []; parqueK = [];
    const zV = { x: 3150, y: 900, r: 160 }, zV2 = { x: 3050, y: 2650, r: 140 };
    novoBicho('veado', 3120, 880, zV, { macho: true });
    novoBicho('veado', 3190, 930, zV, { pintas: true });
    novoBicho('veado', 3090, 950, zV, { pintas: true, peq: true });
    novoBicho('veado', 3030, 2630, zV2, { macho: true });
    novoBicho('veado', 3080, 2680, zV2, { pintas: true });
    const zC = { x: 3950, y: 1550, r: 160 }, zC2 = { x: 2660, y: 2020, r: 150 };
    for (let i = 0; i < 4; i++) novoBicho('coelho', 3950 + rnd(-80, 80), 1550 + rnd(-80, 80), zC, { cinza: i % 2 === 0 });
    for (let i = 0; i < 2; i++) novoBicho('coelho', 2660 + rnd(-60, 60), 2020 + rnd(-60, 60), zC2, { cinza: i === 1 });
    const zF = { x: TOCA.x, y: TOCA.y, r: 170 };
    const mae = novoBicho('raposa', TOCA.x + 40, TOCA.y + 30, zF);
    for (let i = 1; i <= 2; i++) novoBicho('raposinho', TOCA.x + 40 - i * 18, TOCA.y + 30, zF, { lider: mae, idx: i });
    const zJ = { x: LAMA.x, y: LAMA.y, r: 190 };
    const jm = novoBicho('javali', LAMA.x + 80, LAMA.y + 40, zJ);
    for (let i = 1; i <= 3; i++) novoBicho('javalinho', LAMA.x + 80 - i * 16, LAMA.y + 40, zJ, { lider: jm, idx: i });
    [[3000, 500], [3400, 1050], [3800, 2000], [3300, 2900], [4200, 1250], [2950, 1900]].forEach(function (p) {
      novoBicho('esquilo', p[0], p[1], { x: p[0], y: p[1], r: 220 });
    });
    const pm = novoBicho('pato', LAGO.x + LAGO.rx * 0.6, LAGO.y, null, { th: 0 });
    for (let i = 1; i <= 4; i++) novoBicho('patinho', pm.x - i * 12, pm.y, null, { lider: pm, idx: i });
    novoBicho('cao', 700, 1680, { rect: { x: JARDIM.x + 30, y: JARDIM.y + 30, w: JARDIM.w - 60, h: JARDIM.h - 60 } });
    for (let i = 0; i < 3; i++) novoBicho('vaca', PASTO.x + 120 + i * 140, PASTO.y + 160 + i * 90, { rect: { x: PASTO.x + 40, y: PASTO.y + 40, w: PASTO.w - 80, h: PASTO.h - 80 } });
    coruja = { acordada: true, t: 9, olha: 0 };
    // carros
    const CC = ['#e63946', '#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0'];
    carros.push({ L: linhas.volta, s: 0, v: 120, dir: 1, loop: true, cor: CC[0] });
    carros.push({ L: linhas.volta, s: linhas.volta.total * 0.5, v: 105, dir: 1, loop: true, cor: CC[1] });
    carros.push({ L: linhas.meio, s: 200, v: 90, dir: 1, loop: false, cor: CC[2] });
    carros.push({ L: linhas.grande, s: 600, v: 135, dir: 1, loop: false, cor: CC[3] });
    // barcos no lago
    barcos.push({ th: 0, sp: 0.07, rx: LAGO.rx * 0.55, ry: LAGO.ry * 0.5, tipo: 'vela', cor: '#e63946' });
    barcos.push({ th: 2.6, sp: -0.05, rx: LAGO.rx * 0.38, ry: LAGO.ry * 0.32, tipo: 'vela', cor: '#3a86ff' });
    barcos.push({ th: 4.4, sp: 0.035, rx: LAGO.rx * 0.7, ry: LAGO.ry * 0.62, tipo: 'remos', cor: '#b5835a' });
    // pessoas nos passeios
    for (let i = 0; i < 7; i++) {
      const seg = PASSEIOS[i % PASSEIOS.length];
      pessoas.push({ seg: seg, k: Math.random(), v: rnd(0.018, 0.03), dir: Math.random() < 0.5 ? 1 : -1, x: seg[0], y: seg[1], ang: 0,
        cor: escolhe(CAMISOLAS), cab: escolhe(CABELOS), pele: escolhe(PELES), acena: 0, passo: 0 });
    }
    pessoas.push({ fixa: true, x: 720, y: 1560, ang: Math.PI / 2, cor: '#ff6b9a', cab: '#6b4423', pele: '#f2c6a0', acena: 0, passo: 0 });   // a mãe no jardim
    // o jogo de futebol
    bola = { x: CAMPO.x + CAMPO.w / 2, y: CAMPO.y + CAMPO.h / 2, vx: 0, vy: 0 };
    for (let i = 0; i < 6; i++) {
      const eq = i % 2, hx = CAMPO.x + CAMPO.w * (eq ? 0.62 + (i % 3) * 0.1 : 0.38 - (i % 3) * 0.1), hy = CAMPO.y + CAMPO.h * (0.25 + (i % 3) * 0.25);
      criancas.push({ x: hx, y: hy, hx: hx, hy: hy, eq: eq, ang: 0, cd: 0, passo: 0, pele: escolhe(PELES), cab: escolhe(CABELOS), acena: 0 });
    }
    // o parque infantil
    parqueK.push({ tipo: 'baloico', pele: escolhe(PELES), cab: escolhe(CABELOS), cor: escolhe(CAMISOLAS) });
    parqueK.push({ tipo: 'roda', pele: escolhe(PELES), cab: escolhe(CABELOS), cor: escolhe(CAMISOLAS) });
    parqueK.push({ tipo: 'escorrega', pele: escolhe(PELES), cab: escolhe(CABELOS), cor: escolhe(CAMISOLAS) });
  }

  /* ---------- começar ---------- */
  S.enter = function () {
    if (!mundoFeito) geraMundo();
    if (!carregado) carregaAlbum();
    tempo = 0; falaT = -10;
    drone = { x: PAD.x, y: PAD.y, vx: 0, vy: 0, ang: -Math.PI / 2, alt: 0, hgt: 0, wob: 0, estado: 'carrega', auto: false,
      bat: 1, avisou: false, padT: 0, prop: 0, cheio: true, inicio: true, modo: 'ar', caiT: 0, cascCd: 0, tx: SAIDA.x, ty: SAIDA.y + 120 };
    peixes = []; ondinhas = [];
    camX = drone.x; camY = drone.y;
    criaVida();
    textos = []; rachas = []; vento = null; ventoT = rnd(DIF.VENTO_ESPERA[0], DIF.VENTO_ESPERA[1]); ventoX = 0; ventoY = 0;
    for (let i = 0; i < 28; i++) rachas.push({ x: Math.random(), y: Math.random(), l: rnd(30, 80) });
    bandoT = rnd(6, 10); bumpCd = 0; quackT = 0; muuT = 0; olaT = 0; aoT = 0;
    rec = null; fotoCd = 0; flash = 0; visor = 0; voaFoto = null; popup = null;
    piloto = false; pil = { i: 0, espera: 0 };
    stats = { fotos: 0, videos: 0, sustos: 0, encontroes: 0, voltasCasa: 0, missoes: 0 };
    al.on = false; al.ver = -1; al.scroll = 0;
    dPrev = !!(G.input && G.input.drag && G.input.drag.on); dNova = false; joyOK = false; cliquePend = null;
    missao = null;
    missao = { itens: ['veado', 'cascata', 'casa'].map(function (id) { const m = MISS.filter(function (q) { return q.id === id; })[0]; return { id: m.id, ic: m.ic, nome: m.nome, pts: m.pts, feito: false }; }), feita: false, t: 0, n: 1 };
    if (typeof document !== 'undefined' && document.getElementById) {
      const bF = document.getElementById('btnFire'), bH = document.getElementById('btnHorn'), bD = document.getElementById('btnDoor');
      if (bF) bF.textContent = '📸';
      if (bH) bH.textContent = '🎥';
      if (bD) bD.textContent = '🖼️';
    }
    // 3.ª ronda: o botão 🔄 de transformar é o 🦶 (btnDesliza) com outra cara; a tecla T também serve
    drone.energia = 1; drone.kx = 0; drone.ky = 0; drone.soco = 0; drone.escudo = 0; drone.escudoCd = 0; drone.semGolpe = 9;
    drone.cav = 0; drone.vel = 0; drone.terra = 'carro'; drone.trocaCd = 0; drone.acelou = false;
    jatos = []; rasto = []; jatoCd = 0; rastoT = 0; cavT = 0;
    if (typeof document !== 'undefined' && document.getElementById) { const bc = document.getElementById('btnChama'); if (bc && chamaOrig === null) chamaOrig = bc.textContent; }
    gelos = []; parts = []; gelCd = 0; socoCd = 0; transPend = false; transBtnHeld = false;
    acaoIc = null; fireIc = null; transIc = null;
    criaArena();
    carregaHorta(); hortaGuardaT = 5; voaCesto = []; falaHortaT = -10;   // 5.ª ronda: a horta continua a crescer entre visitas
    carregaPesca(); pesca = null; voaBalde = []; pescaDica = false; pescaEsperaT = -10;   // 6.ª ronda: o balde dos peixes fica guardado
    carregaMercado(); venda = null; voaMercado = []; voaMoedas = []; mercadoVisto = false; rosaFala = null; rosaSalta = 0; balaoP = null; moedaPulso = 0;   // 7.ª ronda: o mercado
    criaClientes(); loja.on = false; doorIc = null;
    ligaTransforma(true);
    tiraClasses();
    if (G.banner) G.banner('🚁 O drone do Isaac', 2600);
    diz('Vamos voar com o drone! Tira fotos aos animais do bosque!', true);
  };

  S.exit = function () {
    if (rec) paraGravar();
    al.on = false; piloto = false;
    guardaHorta();
    guardaPesca(); pesca = null; voaBalde = [];
    if (venda) acabaVenda(true);
    loja.on = false; voaMoedas = []; guardaMoedas();
    if (typeof document !== 'undefined' && document.getElementById && doorIc === '✖') { const bd = document.getElementById('btnDoor'); if (bd) { bd.textContent = '🖼️'; bd.style.visibility = ''; } }
    doorIc = null;
    hum(0);
    ligaTransforma(false);
    if (typeof document !== 'undefined' && document.getElementById) {
      const bF = document.getElementById('btnFire');
      if (bF && fireIc && fireIc !== '📸') bF.textContent = '📸';
      const bc = document.getElementById('btnChama');
      if (bc && chamaOrig !== null) bc.textContent = chamaOrig;
    }
    chamaOrig = null;
    fireIc = null; transIc = null; acaoIc = null;
    tiraClasses();
  };
  // o botão 🔄 (btnDesliza) e a tecla T: ouvidos só enquanto se está no drone
  function ligaTransforma(on) {
    if (typeof document === 'undefined' || !document.getElementById) return;
    const b = document.getElementById('btnDesliza');
    if (on) {
      if (b && !ouveBtn) {
        transOrig = b.textContent;
        ouveBtn = {
          down: function () { transBtnHeld = true; transPend = true; },
          up: function () { transBtnHeld = false; }
        };
        b.addEventListener('pointerdown', ouveBtn.down);
        b.addEventListener('pointerup', ouveBtn.up);
        b.addEventListener('pointercancel', ouveBtn.up);
        b.addEventListener('pointerleave', ouveBtn.up);
      }
      if (!ouveTecla && typeof window !== 'undefined' && window.addEventListener) {
        ouveTecla = function (e) { if ((e.key === 't' || e.key === 'T') && !e.repeat) transPend = true; };
        window.addEventListener('keydown', ouveTecla);
      }
    } else {
      if (b && ouveBtn) {
        b.removeEventListener('pointerdown', ouveBtn.down);
        b.removeEventListener('pointerup', ouveBtn.up);
        b.removeEventListener('pointercancel', ouveBtn.up);
        b.removeEventListener('pointerleave', ouveBtn.up);
        b.textContent = transOrig || '🦶';
      }
      ouveBtn = null;
      if (ouveTecla && typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('keydown', ouveTecla);
      ouveTecla = null; transBtnHeld = false; transPend = false;
    }
  }
  function tiraClasses() {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.remove('dn-album', 'dn-rec', 'dn-carrega', 'dn-volta', 'dn-acao', 'dn-trans', 'dn-carro', 'dn-robo', 'dn-mota', 'dn-jet');
  }
  function classes() {
    if (typeof document === 'undefined' || !document.body) return;
    const b = document.body.classList;
    b.toggle('dn-album', !!al.on || loja.on);   // (a loja do mercado esconde os botões como o álbum; o 🖼️ passa a ✖)
    const di = loja.on ? '✖' : '🖼️';
    if (di !== doorIc) { const bd = document.getElementById('btnDoor'); if (bd) { bd.textContent = di; bd.style.visibility = loja.on ? 'hidden' : ''; } }   // na loja fecha-se no ✖ do canto (o botão tapava as luzes)
    doorIc = di;
    b.toggle('dn-rec', !!rec);
    b.toggle('dn-carrega', !!drone && drone.estado === 'carrega' && drone.bat < 0.995);
    b.toggle('dn-volta', !!drone && drone.estado === 'volta');
    const ic = !al.on && !loja.on ? acaoDisponivel() : null;
    b.toggle('dn-acao', !!ic);
    if (ic && ic !== acaoIc) { const bc = document.getElementById('btnChama'); if (bc) bc.textContent = ic; }
    acaoIc = ic;
    // 3.ª ronda: o carro do gelo e o robô de luta
    b.toggle('dn-carro', !!drone && drone.modo === 'carro');
    b.toggle('dn-robo', !!drone && drone.modo === 'robo');
    b.toggle('dn-mota', !!drone && drone.modo === 'mota');
    b.toggle('dn-jet', !!drone && drone.modo === 'jet');
    const ti = !al.on && !loja.on && podeTransformar() ? proximaForma() : null;
    b.toggle('dn-trans', !!ti);
    if (ti && ti !== transIc) { const bt = document.getElementById('btnDesliza'); if (bt) bt.textContent = ti; }
    transIc = ti;
    const FI = { carro: '❄️', robo: '👊', mota: '⏩', jet: '💦' };
    const fi = (drone && FI[drone.modo]) || '📸';
    if (fi !== fireIc) { const bf = document.getElementById('btnFire'); if (bf) bf.textContent = fi; }
    fireIc = fi;
  }

  /* ---------- o álbum: guardar e ler do telemóvel ---------- */
  function carregaAlbum() {
    carregado = true;
    const lista = [];
    try {
      const f = JSON.parse(localStorage.getItem(KF) || '[]');
      if (Array.isArray(f)) f.forEach(function (it) { if (it && it.img) lista.push({ id: ++uid, tipo: 'foto', t: it.t || 0, label: it.label || 'Uma foto!', ic: it.ic || '📷', tags: it.tags || [], img: it.img }); });
    } catch (e) { /* sem fotos guardadas */ }
    try {
      const v = JSON.parse(localStorage.getItem(KV) || '[]');
      if (Array.isArray(v)) v.forEach(function (it) { if (it && it.frames && it.frames.length) lista.push({ id: ++uid, tipo: 'video', t: it.t || 0, label: it.label || 'Um vídeo!', ic: '🎥', tags: it.tags || [], frames: it.frames, dur: it.dur || it.frames.length * DIF.REC_DT }); });
    } catch (e) { /* sem vídeos guardados */ }
    lista.sort(function (a, b) { return a.t - b.t; });
    album = lista.concat(album);
    limitaAlbum();
  }
  function limitaAlbum() {
    const f = album.filter(function (a) { return a.tipo === 'foto'; });
    while (f.length > MAXF) { const o = f.shift(); album.splice(album.indexOf(o), 1); }
    const v = album.filter(function (a) { return a.tipo === 'video'; });
    while (v.length > MAXV_MEM) { const o = v.shift(); album.splice(album.indexOf(o), 1); }
  }
  function guarda() {
    const fotos = album.filter(function (a) { return a.tipo === 'foto' && a.img; }).slice(-MAXF)
      .map(function (a) { return { t: a.t, label: a.label, ic: a.ic, tags: a.tags, img: a.img }; });
    const vids = album.filter(function (a) { return a.tipo === 'video' && a.frames && a.frames.length; }).slice(-MAXV_LS)
      .map(function (a) { return { t: a.t, label: a.label, tags: a.tags, frames: a.frames, dur: a.dur }; });
    let ok = false;
    for (let n = fotos.length; n >= 0 && !ok; n = n > 10 ? n - 5 : n - 1) {
      try { localStorage.setItem(KF, JSON.stringify(fotos.slice(fotos.length - n))); ok = true; } catch (e) { /* não coube: tenta com menos */ }
    }
    ok = false;
    for (let n = vids.length; n >= 0 && !ok; n--) {
      try { localStorage.setItem(KV, JSON.stringify(vids.slice(vids.length - n))); ok = true; } catch (e) { /* não coube */ }
    }
  }
  function listaAlbum() { return album.slice().reverse(); }   // as mais novas primeiro
  function imgDe(it, i) {
    if (typeof Image === 'undefined') return null;
    if (it.tipo === 'foto') {
      if (!it._im && it.img) { it._im = new Image(); it._im.src = it.img; }
      return it._im || null;
    }
    if (!it._ims) it._ims = [];
    i = i || 0;
    if (!it._ims[i] && it.frames && it.frames[i]) { const im = new Image(); im.src = it.frames[i]; it._ims[i] = im; }
    return it._ims[i] || null;
  }
  function pronta(im) { return !!(im && im.complete && im.naturalWidth > 0); }

  /* ---------- fotografar ---------- */
  function regiaoFoto() {
    if (drone.modo === 'toca') { const tw = 420, th = 280; return { x0: drone.tx - tw / 2, y0: drone.ty - th / 2, x1: drone.tx + tw / 2, y1: drone.ty + th / 2, w: tw, h: th }; }
    const fw = 360 + 200 * drone.alt, fh = fw * 2 / 3;
    return { x0: drone.x - fw / 2, y0: drone.y - fh / 2, x1: drone.x + fw / 2, y1: drone.y + fh / 2, w: fw, h: fh };
  }
  function renderiza(r, w, h, q) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
      let cv;
      if (w === DIF.FOTO_W) { if (!canvFoto) { canvFoto = document.createElement('canvas'); canvFoto.width = w; canvFoto.height = h; } cv = canvFoto; }
      else { if (!canvVid) { canvVid = document.createElement('canvas'); canvVid.width = w; canvVid.height = h; } cv = canvVid; }
      const c = cv.getContext('2d');
      const s = w / (r.x1 - r.x0);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = '#a5d982'; c.fillRect(0, 0, w, h);
      c.setTransform(s, 0, 0, s, -r.x0 * s, -r.y0 * s);
      if (drone && drone.modo === 'toca') desenhaInterior(c, false); else desenhaMundo(c, r.x0, r.y0, r.x1, r.y1);
      c.setTransform(1, 0, 0, 1, 0, 0);
      return cv.toDataURL('image/jpeg', q);
    } catch (e) { return null; }
  }
  function droneBaixo() { return drone && drone.alt < 0.4 && drone.estado !== 'carrega'; }

  // o que se vê dentro de um retângulo do mundo
  function veNaFoto(x0, y0, x1, y1) {
    if (drone && drone.modo === 'toca') return veNaToca(x0, y0, x1, y1);
    const cont = {};
    function add(id, n) { cont[id] = (cont[id] || 0) + (n || 1); }
    function dentro(x, y, m) { m = m || 0; return x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m; }
    for (const a of animais) {
      if (!dentro(a.x, a.y, -4)) continue;
      if (a.estado === 'toca' || a.naToca) continue;
      if (a.escondido && !(droneBaixo() && dist(a.x, a.y, drone.x, drone.y) < 95)) continue;
      add(TAG[a.tipo]);
    }
    if (coruja && coruja.acordada && dentro(CORUJA_ARV.x + 50, CORUJA_ARV.y - 30, 6)) add('coruja');
    for (const p of passaros) if (dentro(p.x, p.y, 0)) add('passaro');
    if (drone && drone.modo === 'agua') for (const f of peixes) if (dentro(f.x, f.y, -2)) add('peixe');
    for (const b of barcos) if (dentro(b.x, b.y, 8)) add('barco');
    for (const k of carros) if (dentro(k.x, k.y, 8)) add(k.gelo > 0 ? 'gelo' : 'carro');
    if (dentro(ARENA.x, ARENA.y, 40) || dentro(CIDADE.x + CIDADE.w / 2, CIDADE.y + CIDADE.h / 2, 0)) add('arena');
    for (const p of pessoas) if (dentro(p.x, p.y, 0)) add('pessoa');
    for (const p of criancas) if (dentro(p.x, p.y, 0)) add('pessoa');
    for (const p of clientes) if (dentro(p.x, p.y, 0)) add('pessoa');
    if (dentro(ROSA.x, ROSA.y, 0)) add('pessoa');
    if (dentro(MERCADO.x + MERCADO.w / 2, MERCADO.y + MERCADO.h / 2, 60)) add('mercado');
    if (horta) for (let i = 0; i < CANTEIROS.length; i++) {   // a horta conta quando há plantas no visor
      const k = CANTEIROS[i];
      if (horta.c[i].p && dentro(k.x + k.w / 2, k.y + k.h / 2, -4)) { add('horta'); break; }
    }
    if (dentro(CASA.x + CASA.w / 2, CASA.y + CASA.h / 2, 50)) add('casa');
    if (dentro(CASCATA.x, CASCATA.y + 40, 40)) add('cascata');
    if (dentro(CASA_ARV.x, CASA_ARV.y, 30)) add('casaarvore');
    if (dentro(CAMPO.x + CAMPO.w / 2, CAMPO.y + CAMPO.h / 2, 60)) add('futebol');
    if (dentro(PARQUE.x + PARQUE.w / 2, PARQUE.y + PARQUE.h / 2, 50)) add('parque');
    if (dentro(PONTE.x, PONTE.y, 30)) add('ponte');
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (noLago(cx, cy, 0) || dentro(LAGO.x, LAGO.y, 0)) add('lago');
    if (noBosque(cx, cy)) add('bosque');
    else if (noRect(cx, cy, ALDEIA, 0)) add('aldeia');
    else if (cx < 1320 && cy < 1200) add('quinta');
    else if (noRect(cx, cy, JARDIM, 0)) add('casa');
    add('relva', 0);
    const ids = Object.keys(cont).filter(function (k) { return cont[k] > 0 || k === 'relva'; });
    ids.sort(function (a, b) { return SUJ[b].pri - SUJ[a].pri; });
    const a = ids[0];
    let lab = nomeDe(a, cont[a]);
    const b = ids[1];
    if (b && SUJ[a].pri >= 4 && SUJ[b].pri >= 4) lab = lab.slice(0, -1) + ' e ' + minusc(nomeDe(b, cont[b]));
    return { tags: ids.filter(function (k) { return k !== 'relva'; }), label: lab, ic: SUJ[a].ic, pri: SUJ[a].pri, cont: cont };
  }
  function nomeDe(id, n) {
    const s = SUJ[id];
    if (s.lugar) return s.lugar;
    if (id === 'pato' && n >= 2) return 'Os patinhos!';
    if (n <= 1) return (s.f ? 'Uma ' : 'Um ') + s.s + '!';
    const w = n <= 8 ? (s.f ? NUM_F : NUM_M)[n] : (s.f ? 'Muitas' : 'Muitos');
    return w + ' ' + s.p + '!';
  }
  function minusc(t) { return t.charAt(0).toLowerCase() + t.slice(1); }

  function tirarFoto(forca) {
    if (!drone || (fotoCd > 0 && !forca)) return null;
    fotoCd = DIF.FOTO_CD;
    const r = regiaoFoto();
    const img = renderiza(r, DIF.FOTO_W, DIF.FOTO_H, 0.72);
    const ve = veNaFoto(r.x0, r.y0, r.x1, r.y1);
    const it = { id: ++uid, tipo: 'foto', t: Date.now(), label: ve.label, ic: ve.ic, tags: ve.tags, img: img };
    album.push(it); limitaAlbum(); guarda();
    flash = 1; visor = 0.7; voaFoto = { it: it, t: 0 };
    popup = { txt: ve.ic + ' ' + ve.label, t: 2.4 };
    sfx('clic');
    diz(ve.label);
    stats.fotos++;
    verMissao(ve.tags);
    return { label: ve.label, tags: ve.tags, img: !!img };
  }

  /* ---------- gravar vídeos ---------- */
  function alternaGravar() {
    if (!drone) return false;
    if (rec) { paraGravar(); return false; }
    rec = { t: 0, prox: 0, frames: [], path: [], pathT: 0, tags: {}, melhor: null };
    sfx('beep');
    texto('🎥 A gravar!', drone.x, drone.y - 50, '#ff4d6d');
    diz('A gravar!');
    return true;
  }
  function amostraVideo() {
    const r = regiaoFoto();
    const fr = renderiza(r, DIF.VID_W, DIF.VID_H, 0.5);
    if (fr) rec.frames.push(fr);
    const ve = veNaFoto(r.x0, r.y0, r.x1, r.y1);
    ve.tags.forEach(function (k) { rec.tags[k] = true; });
    if (!rec.melhor || ve.pri > rec.melhor.pri) rec.melhor = ve;
  }
  function paraGravar() {
    if (!rec) return null;
    const g = rec;
    if (!g.frames.length && drone) amostraVideo();   // gravação curtinha: pelo menos uma imagem
    rec = null;
    const tags = Object.keys(g.tags);
    const lab = g.melhor ? g.melhor.label : 'O meu vídeo!';
    const it = { id: ++uid, tipo: 'video', t: Date.now(), label: lab, ic: '🎥', tags: tags, frames: g.frames, dur: Math.max(g.t, DIF.REC_DT), path: g.path };
    if (it.frames.length) { album.push(it); limitaAlbum(); guarda(); }
    sfx('tada');
    popup = { txt: '🎥 Vídeo guardado! ' + lab, t: 2.6 };
    if (stats) stats.videos++;
    if (drone) diz('Vídeo guardado!');
    verMissao(tags);
    return it;
  }

  /* ---------- missões ---------- */
  function verMissao(tags) {
    if (!missao || missao.feita) return;
    let novo = false;
    for (const m of missao.itens) if (!m.feito && tags.indexOf(m.id) >= 0) {
      m.feito = true; novo = true;
      if (G.addStars) G.addStars(m.pts);
      sfx('star');
      if (drone) texto('⭐ +' + m.pts + ' ' + m.ic, drone.x, drone.y - 70, '#ffd60a');
    }
    if (novo && missao.itens.every(function (m) { return m.feito; })) {
      missao.feita = true; missao.t = 3;
      if (G.addStars) G.addStars(2);
      sfx('tada');
      if (G.banner) G.banner('🎉 Missão cumprida! +2 ⭐', 2600);
      diz('Boa! Missão cumprida!', true);
      if (stats) stats.missoes++;
    }
  }
  function novaMissao() {
    const ant = missao ? missao.itens.map(function (m) { return m.id; }) : [];
    const bos = baralha(MISS.filter(function (m) { return m.bosque && ant.indexOf(m.id) < 0; }));
    const fora = baralha(MISS.filter(function (m) { return !m.bosque && ant.indexOf(m.id) < 0; }));
    const it = []; let raros = 0;
    for (const m of bos) { if (it.length >= 2) break; if (m.raro) { if (raros) continue; raros++; } it.push(m); }
    if (fora.length) it.push(fora[0]);
    missao = { itens: it.map(function (m) { return { id: m.id, ic: m.ic, nome: m.nome, pts: m.pts, feito: false }; }), feita: false, t: 0, n: (missao ? missao.n : 0) + 1 };
    if (G.banner) G.banner('📸 Nova missão!', 2200);
    sfx('suit');
    diz('Nova missão! ' + it.map(function (m) { return m.nome; }).join(', '));
  }

  /* ---------- o dedo / rato: joystick no jogo, toques e deslizar no álbum ---------- */
  function ponteiro() {
    const I = G.input, d = I && I.drag;
    const r = { clique: null, swipe: 0 };
    if (d) {
      const sobre = al.on || loja.on;   // álbum ou loja abertos: toques, não joystick
      if (d.on && !dPrev) { dSX = d.sx; dSY = d.sy; dMax = 0; dNova = sobre; joyOK = !sobre; dScroll0 = al.scroll; }
      if (d.on) { dMax = Math.max(dMax, Math.hypot(d.dx, d.dy)); dLX = d.dx; dLY = d.dy; }
      if (!d.on && dPrev) {
        if (dNova && sobre) {
          if (dMax < 16) r.clique = { x: dSX, y: dSY };
          else if (Math.abs(dLX) > 60 && Math.abs(dLX) > Math.abs(dLY) * 1.3) r.swipe = dLX;
        }
        dNova = false; joyOK = false;
      }
      dPrev = d.on;
    }
    if (cliquePend) { r.clique = cliquePend; cliquePend = null; }
    return r;
  }
  function leInput() {
    const I = G.input;
    let ax = 0, ay = 0;
    if (I) {
      if (I.isHeld('left')) ax -= 1;
      if (I.isHeld('right')) ax += 1;
      if (I.isHeld('up')) ay -= 1;
      if (I.isHeld('down')) ay += 1;
      const d = I.drag;
      if (d && d.on && joyOK) {
        let jx = d.dx / 70, jy = d.dy / 70;
        const m = Math.hypot(jx, jy);
        if (m > 0.2) { if (m > 1) { jx /= m; jy /= m; } ax += jx; ay += jy; }
      }
    }
    const m = Math.hypot(ax, ay);
    if (m > 1) { ax /= m; ay /= m; }
    // (o 🦶 / C / Shift sobe, mas o 🦶 no ecrã agora é o 🔄 de transformar: esse não sobe)
    let subir = !!I && ((I.isHeld('jump') && !I.isHeld('up')) || (I.isHeld('desliza') && !transBtnHeld));
    if (drone && noChao()) subir = false;
    const inp = { ax: ax, ay: ay, subir: subir, foto: !!I && I.justPressed('fire'), grava: !!I && I.justPressed('horn'),
      acel: !!I && !!I.isHeld && I.isHeld('fire') };   // 4.ª ronda: segurar ⏩ na mota, segurar 💦 na mota de água
    if (piloto) autopiloto(inp);
    return inp;
  }

  /* ---------- o piloto automático (para testar): voa pelo bosque a tirar fotos ---------- */
  function autopiloto(inp) {
    inp.subir = false;
    if (noChao()) viraDrone(true);   // o piloto automático só sabe voar
    if (drone.estado !== 'voa' && !(drone.estado === 'carrega' && drone.bat >= 0.99)) { inp.ax = 0; inp.ay = 0; return; }
    const p = PONTOS_PILOTO[pil.i % PONTOS_PILOTO.length];
    const dx = p.x - drone.x, dy = p.y - drone.y, d = Math.hypot(dx, dy) || 1;
    if (d < 40) {
      inp.ax = 0; inp.ay = 0;
      pil.espera += 1 / 60;
      if (pil.espera > 1.0 && fotoCd <= 0) { inp.foto = true; pil.espera = 0; pil.i++; }
      return;
    }
    const f = d > 320 ? 1 : 0.38;   // devagarinho perto dos animais para não os assustar
    inp.ax = dx / d * f; inp.ay = dy / d * f;
  }

  /* ---------- update ---------- */
  S.update = function (dt) {
    if (!drone) return;
    dt = Math.min(dt || 0.016, 1 / 30);
    const I = G.input;
    const pt = ponteiro();
    if (I && (I.justPressed('door') || I.justPressed('campo'))) { if (loja.on) fechaLoja(); else alternaAlbum(); }
    if (loja.on) { transPend = false; atualizaLoja(dt, pt); hum(0); classes(); return; }   // 7.ª ronda: a loja pára o jogo
    if (al.on) { transPend = false; atualizaAlbum(dt, pt); hum(0); classes(); return; }
    tempo += dt;
    const inp = leInput();
    if (transPend) { transPend = false; transforma(); }
    if (I && I.justPressed('chama')) fazAcao();
    if (inp.foto || (inp.acel && drone.modo === 'jet')) {   // o 📸 é ❄️ no carro do gelo, 👊 no robô, ⏩ na mota (segurar) e 💦 na mota de água
      if (drone.modo === 'carro') { if (inp.foto) disparaGelo(); }
      else if (drone.modo === 'robo') { if (inp.foto) soco(); }
      else if (drone.modo === 'jet') jatoAgua(inp.foto);
      else if (drone.modo !== 'mota') { if (inp.foto) tirarFoto(); }
    }
    if (inp.grava) alternaGravar();
    gelCd = Math.max(0, gelCd - dt); socoCd = Math.max(0, socoCd - dt);
    atualizaDrone(dt, inp);
    atualizaGelos(dt);
    atualizaJatos(dt);
    atualizaArena(dt);
    atualizaParts(dt);
    atualizaVento(dt);
    atualizaPassaros(dt);
    atualizaAnimais(dt);
    atualizaHorta(dt);
    atualizaCidade(dt);
    atualizaMercado(dt);
    atualizaBalao(dt);
    // o vídeo: uma imagem a cada meio segundo e o caminho do drone
    if (rec) {
      rec.t += dt;
      if (rec.t >= rec.prox) { amostraVideo(); rec.prox += DIF.REC_DT; }
      rec.pathT -= dt;
      if (rec.pathT <= 0) { rec.pathT = 0.25; rec.path.push([Math.round(drone.x), Math.round(drone.y)]); }
      if (rec.t >= DIF.REC_MAX) paraGravar();
    }
    fotoCd = Math.max(0, fotoCd - dt);
    flash = Math.max(0, flash - dt * 3);
    visor = Math.max(0, visor - dt);
    if (voaFoto) { voaFoto.t += dt; if (voaFoto.t > 1.1) voaFoto = null; }
    if (popup) { popup.t -= dt; if (popup.t <= 0) popup = null; }
    if (missao && missao.feita) { missao.t -= dt; if (missao.t <= 0) novaMissao(); }
    for (const tx of textos) { tx.age += dt; tx.y -= 34 * dt; }
    textos = textos.filter(function (tx) { return tx.age < tx.life; });
    // a câmara segue o drone (e olha um bocadinho para a frente)
    atualizaAgua(dt);
    atualizaPesca(dt);
    const fx = drone.x + drone.vx * 0.22, fy = drone.y + drone.vy * 0.22;
    camX += (fx - camX) * Math.min(1, dt * 4);
    camY += (fy - camY) * Math.min(1, dt * 4);
    const spd = Math.hypot(drone.vx, drone.vy);
    hum(drone.estado === 'carrega' ? 0 : 0.06 + 0.22 * clamp(spd / DIF.VMAX_ALTO, 0, 1) + 0.08 * drone.alt);
    classes();
  };

  function atualizaDrone(dt, inp) {
    const d = drone;
    d.cascCd = Math.max(0, d.cascCd - dt);
    if (d.modo === 'toca') { atualizaToca(dt, inp); return; }
    if (d.modo === 'cai') { atualizaCai(dt); return; }
    d.trocaCd = Math.max(0, (d.trocaCd || 0) - dt);
    if (d.modo === 'carro' || d.modo === 'robo' || d.modo === 'mota') { atualizaChao(dt, inp); return; }
    if (d.modo === 'jet') { atualizaJet(dt, inp); return; }
    if (d.modo === 'agua' && inp.subir) saiAgua();
    d.alt = clamp(d.alt + (inp.subir && d.estado !== 'carrega' ? 1 : -1) * dt * 1.1, 0, 1);
    if (d.modo === 'agua') d.alt = 0;
    const vmax = (DIF.VMAX + (DIF.VMAX_ALTO - DIF.VMAX) * d.alt) * (d.modo === 'agua' ? 0.55 : 1);
    const mag = Math.hypot(inp.ax, inp.ay);
    if (d.estado === 'carrega') {
      d.vx = 0; d.vy = 0;
      d.x += (PAD.x - d.x) * Math.min(1, dt * 4);
      d.y += (PAD.y - d.y) * Math.min(1, dt * 4);
      d.bat = Math.min(1, d.bat + DIF.CARREGA * dt);
      if (d.bat > DIF.FRACA + 0.05) d.avisou = false;
      if (d.auto) {
        if (d.bat >= 1) {
          d.auto = false; d.estado = 'voa'; d.cheio = true;
          if (G.banner) G.banner('🔋 Já carreguei! Vamos!', 2400);
          diz('Já carreguei! Vamos!', true);
          sfx('suit');
        }
      } else {
        if (d.bat >= 1 && !d.cheio) { d.cheio = true; texto('🔋 Bateria cheia!', d.x, d.y - 60, '#b9fbc0'); sfx('heart'); }
        if (mag > 0.3) { d.estado = 'voa'; d.inicio = false; sfx('whoosh'); if (d.bat < 1) texto('Vamos!', d.x, d.y - 50); }
      }
    } else if (d.estado === 'volta') {
      const dx = PAD.x - d.x, dy = PAD.y - d.y, dd = Math.hypot(dx, dy) || 1;
      const v = Math.min(260, dd * 1.4);
      const k = Math.min(1, dt * 2.2);
      d.vx += (dx / dd * v - d.vx) * k; d.vy += (dy / dd * v - d.vy) * k;
      if (dd < 14) {
        d.estado = 'carrega'; d.auto = true; d.cheio = false;
        sfx('pop'); texto('🔌 A carregar...', d.x, d.y - 60, '#b9fbc0');
        diz('A carregar a bateria!');
      }
    } else {
      const k = Math.min(1, dt * (mag > 0.05 ? DIF.ACEL : DIF.TRAVA));
      d.vx += (inp.ax * vmax - d.vx) * k; d.vy += (inp.ay * vmax - d.vy) * k;
      // pousar no H carrega a bateria
      const spd0 = Math.hypot(d.vx, d.vy);
      if (dist(d.x, d.y, PAD.x, PAD.y) < 42 && spd0 < 45 && mag < 0.1 && d.bat < 0.97) {
        d.padT += dt;
        if (d.padT > 0.6) { d.estado = 'carrega'; d.auto = false; d.cheio = false; d.padT = 0; sfx('pop'); texto('🔌 A carregar!', d.x, d.y - 60, '#b9fbc0'); }
      } else d.padT = 0;
    }
    if (d.estado !== 'carrega' && d.modo === 'ar') {
      const kv = d.estado === 'volta' ? 0.35 : 1;
      d.vx += ventoX * dt * kv; d.vy += ventoY * dt * kv;
    }
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.modo === 'agua' && !naAgua(d.x, d.y)) { d.x -= d.vx * dt; d.y -= d.vy * dt; d.vx *= -0.3; d.vy *= -0.3; }
    else if (d.modo === 'ar' && d.estado === 'voa' && d.alt < 0.5 && d.cascCd <= 0 && d.x > 3712 && d.x < 3808 && d.y > 470 && d.y < 598) { comecaCai(); return; }
    if (d.x < 100) { d.x = 100; d.vx = Math.max(0, d.vx); }
    if (d.x > WW - 100) { d.x = WW - 100; d.vx = Math.min(0, d.vx); }
    if (d.y < 100) { d.y = 100; d.vy = Math.max(0, d.vy); }
    if (d.y > WH - 100) { d.y = WH - 100; d.vy = Math.min(0, d.vy); }
    const spd = Math.hypot(d.vx, d.vy);
    if (spd > 25) d.ang += difAng(d.ang, Math.atan2(d.vy, d.vx)) * Math.min(1, dt * 5);
    d.wob = Math.max(0, d.wob - dt * 0.8);
    const alvoH = d.estado === 'carrega' || d.modo === 'agua' ? 0 : 0.35 + 0.65 * d.alt;
    d.hgt += (alvoH - d.hgt) * Math.min(1, dt * 2.5);
    d.prop += dt * (d.estado === 'carrega' ? (d.bat >= 1 && !d.auto ? 4 : 2) : 40);
    // a bateria
    if (d.estado === 'voa') {
      let g = DIF.GASTO_PARADO + DIF.GASTO_VOO * clamp(spd / vmax, 0, 1);
      if (vento) g *= DIF.GASTO_VENTO;
      if (d.modo === 'agua') g = DIF.GASTO_PARADO * 0.5;   // a boiar quase não gasta
      d.bat = Math.max(0, d.bat - g * dt);
      if (d.bat < DIF.FRACA && !d.avisou) {
        d.avisou = true;
        if (G.banner) G.banner('🔋 Bateria fraca! Volta a casa!', 2600);
        diz('Bateria fraca! Volta a casa!', true);
        sfx('beep');
      }
      if (d.bat <= 0) {
        d.modo = 'ar';
        d.estado = 'volta';
        if (stats) stats.voltasCasa++;
        if (G.banner) G.banner('🔋 Acabou a bateria! O drone vai sozinho a casa.', 2800);
        diz('Acabou a bateria! O drone vai a casa carregar.', true);
        sfx('whee');
      }
    }
  }

  /* =====================================================================
     2.ª RONDA (Isaac, 2026-11-30): "podemos entrar na água e ficamos um drone de água, podemos
     entrar na casa das raposas e podemos cair na cascata"
     ===================================================================== */
  function naAgua(x, y) {
    if (noLago(x, y, -18)) return true;
    const dp = (x - POCO.x) / POCO.rx, dq = (y - POCO.y) / POCO.ry;
    if (dp * dp + dq * dq < 1) return true;
    return distLinha(x, y, RIO) < 22 || distLinha(x, y, RIO_CIMA) < 14;
  }
  function pertoToca() { return dist(drone.x, drone.y, TOCA.x, TOCA.y) < 75 && drone.alt < 0.5; }
  // o botão de ação (btnChama): 🌊 entrar/sair da água, 🦊 entrar/sair da toca
  // e, na 3.ª ronda: 🤖 virar robô de luta perto das lutas de robôs, 🛡️ o escudo dentro do ringue
  function acaoDisponivel() {
    const d = drone;
    if (!d || d.estado !== 'voa') return null;
    if (d.modo === 'agua' || d.modo === 'jet') return '🎣';   // 6.ª ronda: na água pesca-se (sai-se a voar com o ⬆️ / 🔄)
    if (d.modo === 'toca') return '⬆️';
    if (d.modo === 'robo') return arena && arena.estado === 'luta' ? '🛡️' : null;
    const ho = acaoHorta();   // 5.ª ronda: 🌱 semear, 💧 regar, 🧺 colher (drone baixinho, carro ou mota em cima do canteiro)
    if (ho) return ho;
    const me = acaoMercado();   // 7.ª ronda: 🛒 vender e 🛍️ comprar no mercado
    if (me) return me;
    if (d.modo === 'carro' || d.modo === 'mota') return pertoArena() ? '🤖' : null;
    if (d.modo !== 'ar') return null;
    if (pertoToca()) return '🦊';
    if (naAgua(d.x, d.y)) return '🌊';
    if (pertoArena()) return '🤖';
    return null;
  }
  function fazAcao() {
    const d = drone;
    if (!d || d.estado !== 'voa') return;
    if (acaoHorta()) { fazHorta(); return; }
    if (acaoMercado()) { fazMercado(); return; }
    if (d.modo === 'agua' || d.modo === 'jet') fazPesca();
    else if (d.modo === 'toca') saiToca();
    else if (d.modo === 'robo') escudo();
    else if (d.modo === 'carro' || d.modo === 'mota') { if (pertoArena()) viraRobo(); }
    else if (d.modo === 'ar') { if (pertoToca()) entraToca(); else if (naAgua(d.x, d.y)) entraAgua(); else if (pertoArena()) viraRobo(); }
  }
  function salpicos(x, y, n) {
    for (let i = 0; i < n; i++) ondinhas.push({ x: x + rnd(-30, 30), y: y + rnd(-20, 20), t: rnd(-0.2, 0), gota: true, vx: rnd(-90, 90), vy: rnd(-90, 90) });
    ondinhas.push({ x: x, y: y, t: 0 });
  }
  function entraAgua(caiu) {
    const d = drone;
    d.modo = 'agua'; d.alt = 0; d.vx *= 0.3; d.vy *= 0.3;
    salpicos(d.x, d.y, 16);
    sfx('splash');
    if (stats) stats.agua = (stats.agua || 0) + 1;
    if (G.banner) G.banner(caiu ? '💦 Caímos na cascata! Drone de água!' : '🌊 Drone de água!', 2600);
    diz(caiu ? 'Splash! Caímos na cascata! Agora somos um drone de água!' : 'Agora somos um drone de água! Vamos pescar peixes!', true);
    if (!pescaDica) { pescaDica = true; popup = { txt: '🎣 pesca   📸 fotos aos peixes   ⬆️ voa', t: 3.2 }; }
  }
  function saiAgua() {
    const d = drone;
    if (d.modo !== 'agua' && d.modo !== 'jet') return;
    d.modo = 'ar'; d.alt = 0.55; d.cascCd = 1.5; d.cav = 0;
    salpicos(d.x, d.y, 8);
    sfx('whoosh');
    texto('A voar outra vez!', d.x, d.y - 50);
  }
  function entraToca() {
    const d = drone;
    d.modo = 'toca'; d.tx = SAIDA.x; d.ty = SAIDA.y + 110; d.vx = 0; d.vy = 0; d.tvx = 0; d.tvy = 0;
    sfx('pop');
    if (stats) stats.toca = (stats.toca || 0) + 1;
    if (G.banner) G.banner('🦊 A toca das raposas!', 2400);
    diz('Entrámos na toca das raposas! Shhh, a mãe raposa está a dormir!', true);
  }
  function saiToca() {
    const d = drone;
    d.modo = 'ar'; d.x = TOCA.x; d.y = TOCA.y - 70; d.alt = 0.6; d.vx = 0; d.vy = -60;
    camX = d.x; camY = d.y;
    sfx('whoosh');
    texto('Saímos da toca!', d.x, d.y - 50);
  }
  function atualizaToca(dt, inp) {
    const d = drone, v = 230;
    const k = Math.min(1, dt * (Math.hypot(inp.ax, inp.ay) > 0.05 ? DIF.ACEL : DIF.TRAVA));
    d.tvx += (inp.ax * v - d.tvx) * k; d.tvy += (inp.ay * v - d.tvy) * k;
    d.tx = clamp(d.tx + d.tvx * dt, 70, TW - 70); d.ty = clamp(d.ty + d.tvy * dt, 70, TH - 60);
    if (Math.hypot(d.tvx, d.tvy) > 25) d.ang += difAng(d.ang, Math.atan2(d.tvy, d.tvx)) * Math.min(1, dt * 5);
    d.prop += dt * 30; d.hgt = 0.25;
    d.bat = Math.max(0.05, d.bat - DIF.GASTO_PARADO * dt);
    if (inp.subir || (dist(d.tx, d.ty, SAIDA.x, SAIDA.y) < 40 && d.tvy < -20)) saiToca();
  }
  function comecaCai() {
    const d = drone;
    d.modo = 'cai'; d.caiT = 0; d.cx0 = d.x; d.cy0 = d.y; d.vx = 0; d.vy = 0;
    sfx('whee');
    texto('Aaaah!', d.x, d.y - 50, '#ffffff');
  }
  function atualizaCai(dt) {
    const d = drone;
    d.caiT += dt;
    const f = Math.min(1, d.caiT / 1.3);
    d.x = d.cx0 + (CASCATA.x - d.cx0) * f;
    d.y = d.cy0 + (POCO.y - d.cy0) * f * f;
    d.ang += dt * 10; d.hgt = 0.45 * (1 - f); d.prop += dt * 12; d.wob = 0.6;
    if (Math.random() < dt * 20) ondinhas.push({ x: d.x + rnd(-25, 25), y: d.y + rnd(-10, 10), t: 0, gota: true, vx: rnd(-40, 40), vy: rnd(40, 160) });
    if (f >= 1) { d.y = POCO.y; d.cascCd = 2.5; entraAgua(true); }
  }
  function atualizaAgua(dt) {
    // os peixes (só se veem quando o drone está na água) e as ondinhas
    if (!peixes.length) {
      for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * 0.75; peixes.push({ x: LAGO.x + Math.cos(a) * LAGO.rx * r, y: LAGO.y + Math.sin(a) * LAGO.ry * r, a: rnd(0, TAU), v: rnd(25, 55), cor: escolhe(['#ff9f1c', '#ffd166', '#ef476f', '#4cc9f0', '#c0c0c0']), k: rnd(0.8, 1.3) }); }
      for (let i = 0; i < 4; i++) peixes.push({ x: POCO.x + rnd(-50, 50), y: POCO.y + rnd(-20, 20), a: rnd(0, TAU), v: rnd(20, 40), cor: '#ffd166', k: 0.8 });
      for (let i = 0; i < 6; i++) { const q = RIO[1 + i]; peixes.push({ x: q[0], y: q[1], a: rnd(0, TAU), v: rnd(20, 40), cor: '#c0c0c0', k: 0.8 }); }
    }
    for (const f of peixes) {
      if (!f.isca) f.a += rnd(-1.5, 1.5) * dt;   // (o peixe que vem à boia nada direitinho para lá)
      const nx = f.x + Math.cos(f.a) * f.v * dt, ny = f.y + Math.sin(f.a) * f.v * dt;
      if (naAgua(nx, ny)) { f.x = nx; f.y = ny; } else f.a += Math.PI * 0.7;
      if (f.salto > 0) { f.salto += dt; if (f.salto > 0.9) { f.salto = 0; salpicos(f.x, f.y, 4); } }
      if (!f.isca && (drone.modo === 'agua' || drone.modo === 'jet') && dist(f.x, f.y, drone.x, drone.y) < 60) f.a = Math.atan2(f.y - drone.y, f.x - drone.x);   // fogem um bocadinho
    }
    if (drone.modo === 'agua') {
      ondaT -= dt;
      if (ondaT <= 0) { ondaT = Math.hypot(drone.vx, drone.vy) > 30 ? 0.12 : 0.6; ondinhas.push({ x: drone.x, y: drone.y, t: 0 }); }
    }
    for (const o of ondinhas) { o.t += dt; if (o.gota && o.t > 0) { o.x += o.vx * dt; o.y += o.vy * dt; } }
    ondinhas = ondinhas.filter(function (o) { return o.t < 1.1; });
  }
  function desenhaPeixes(c) {
    for (const f of peixes) {
      if (!vis(f.x, f.y, 30)) continue;
      const h = f.salto > 0 ? Math.sin(Math.PI * Math.min(1, f.salto / 0.9)) : 0;   // o peixe a saltar fora de água
      if (h > 0) { c.fillStyle = 'rgba(0,40,80,0.25)'; elipse(c, f.x, f.y, 12 * f.k, 5 * f.k); c.fill(); }
      c.save(); c.translate(f.x, f.y - h * 42); c.rotate(f.a + (f.salto > 0 ? f.salto * 7 : 0)); c.scale(f.k * (1 + 0.6 * h), f.k * (1 + 0.6 * h));
      c.globalAlpha = h > 0 ? 1 : 0.85;
      c.fillStyle = f.cor; elipse(c, 0, 0, 13, 6); c.fill();
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(-20, -7); c.lineTo(-20, 7); c.closePath(); c.fill();
      c.fillStyle = '#1d3557'; circ(c, 7, -2, 1.6); c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
  }
  function desenhaOndinhas(c) {
    for (const o of ondinhas) {
      if (o.t < 0) continue;
      const f = o.t / 1.1;
      if (o.gota) { c.fillStyle = 'rgba(255,255,255,' + (1 - f) + ')'; circ(c, o.x, o.y, 4 * (1 - f) + 1.5); c.fill(); }
      else { c.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - f)) + ')'; c.lineWidth = 3; elipse(c, o.x, o.y, 18 + f * 46, 10 + f * 26); c.stroke(); }
    }
  }

  // a toca das raposas por dentro, vista de cima: a mãe a dormir e três raposinhos a brincar
  function raposaCima(c, x, y, ang, k, dorme, t) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k);
    if (dorme) {   // enrolada, com a cauda à volta
      c.fillStyle = '#e07a2f'; circ(c, 0, 0, 34); c.fill();
      c.strokeStyle = '#e07a2f'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 36, 0.3, 2.6); c.stroke();
      c.fillStyle = '#fff'; circ(c, Math.cos(2.6) * 36, Math.sin(2.6) * 36, 9); c.fill();
      c.fillStyle = '#e07a2f'; circ(c, 18, -10, 15); c.fill();
      c.fillStyle = '#c75f1c'; c.beginPath(); c.moveTo(14, -22); c.lineTo(10, -36); c.lineTo(22, -26); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(26, -18); c.lineTo(34, -30); c.lineTo(32, -14); c.closePath(); c.fill();
      c.strokeStyle = '#2b1d12'; c.lineWidth = 2; c.beginPath(); c.arc(16, -10, 3, 0, Math.PI); c.stroke(); c.beginPath(); c.arc(25, -7, 3, 0, Math.PI); c.stroke();
      c.restore();
      return;
    }
    const cauda = Math.sin(t * 8) * 0.5;
    c.save(); c.rotate(cauda); c.fillStyle = '#e07a2f'; elipse(c, -26, 0, 16, 7); c.fill(); c.fillStyle = '#fff'; circ(c, -39, 0, 5); c.fill(); c.restore();
    c.fillStyle = '#e07a2f'; elipse(c, 0, 0, 20, 12); c.fill();
    c.fillStyle = '#f4a261'; circ(c, 19, 0, 11); c.fill();
    c.fillStyle = '#c75f1c'; c.beginPath(); c.moveTo(16, -8); c.lineTo(22, -19); c.lineTo(26, -6); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(16, 8); c.lineTo(22, 19); c.lineTo(26, 6); c.closePath(); c.fill();
    c.fillStyle = '#2b1d12'; circ(c, 30, 0, 2.5); c.fill(); circ(c, 22, -4, 1.8); c.fill(); circ(c, 22, 4, 1.8); c.fill();
    c.restore();
  }
  function cachorrosToca(t) {
    // posições dos raposinhos (a correr à volta, a rebolar com a pinha e a perseguir a cauda)
    const a = t * 1.2;
    return [
      { x: 560 + Math.cos(a) * 120, y: 330 + Math.sin(a) * 70, ang: a + Math.PI / 2 },
      { x: 300 + Math.sin(t * 2) * 40, y: 360, ang: t * 2.2 },
      { x: 690, y: 210 + Math.sin(t * 1.5) * 30, ang: t * 5 }
    ];
  }
  function desenhaInterior(c, comDrone) {
    const t = tempo;
    // a terra com o chão mais claro no meio
    c.fillStyle = '#4a3020'; c.fillRect(-200, -200, TW + 400, TH + 400);
    const g = c.createRadialGradient(TW / 2, TH / 2, 60, TW / 2, TH / 2, TW * 0.55);
    g.addColorStop(0, '#a5784c'); g.addColorStop(1, '#6b4a2f');
    c.fillStyle = g; elipse(c, TW / 2, TH / 2, TW * 0.47, TH * 0.44); c.fill();
    // as raízes que entram pelas paredes
    c.strokeStyle = '#3a2416'; c.lineWidth = 6; c.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const an = k / 9 * TAU, x0 = TW / 2 + Math.cos(an) * TW * 0.47, y0 = TH / 2 + Math.sin(an) * TH * 0.44;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + Math.cos(an + 2) * 30, y0 + Math.sin(an + 2) * 30, x0 - Math.cos(an) * 60, y0 - Math.sin(an) * 50); c.stroke();
    }
    // a saída lá em cima, com luz
    c.fillStyle = 'rgba(255,240,180,.25)'; circ(c, SAIDA.x, SAIDA.y, 70); c.fill();
    c.fillStyle = '#ffe8a3'; elipse(c, SAIDA.x, SAIDA.y, 36, 24); c.fill();
    label(c, '⬆ SAÍDA', SAIDA.x, SAIDA.y + 48, 20, '#ffe8a3', 'center', 'rgba(0,0,0,.5)');
    // a cama de folhas e a mãe a dormir
    c.fillStyle = '#c9a227'; elipse(c, 220, 200, 95, 62); c.fill();
    c.fillStyle = '#e9c46a'; for (let k = 0; k < 14; k++) { elipse(c, 220 + Math.cos(k * 2.1) * 70, 200 + Math.sin(k * 1.7) * 44, 10, 5, k); c.fill(); }
    raposaCima(c, 220, 200, 0.2, 1.1, true, t);
    label(c, 'Zzz', 260 + Math.sin(t * 2) * 4, 130 - (t * 12 % 30), 22, '#ffffff', 'center', 'rgba(0,0,0,.4)');
    // a despensa: bagas e pinhas
    for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#d62828' : '#7b2cbf'; circ(c, 700 + (k % 4) * 14, 430 + Math.floor(k / 4) * 14, 6); c.fill(); }
    c.fillStyle = '#8d5524'; elipse(c, 760, 450, 12, 18); c.fill();
    // os pirilampos
    for (let k = 0; k < 6; k++) { const x = 150 + k * 120 + Math.sin(t * 1.3 + k) * 30, y = 120 + Math.cos(t * 1.1 + k * 2) * 60 + (k % 2) * 260; c.fillStyle = 'rgba(255,240,120,' + (0.4 + 0.4 * Math.sin(t * 5 + k)) + ')'; circ(c, x, y, 5); c.fill(); }
    // a pinha com que os raposinhos brincam
    const cs = cachorrosToca(t);
    c.fillStyle = '#8d5524'; elipse(c, cs[1].x + 30, cs[1].y - 10, 9, 13, t * 3); c.fill();
    for (const q of cs) raposaCima(c, q.x, q.y, q.ang, 0.9, false, t);
    if (comDrone) {
      const d = drone, ox = d.x, oy = d.y;
      d.x = d.tx; d.y = d.ty;
      c.fillStyle = 'rgba(0,0,0,.25)'; elipse(c, d.x + 12, d.y + 16, 32, 26); c.fill();
      desenhaDrone(c, t);
      d.x = ox; d.y = oy;
    }
  }
  function veNaToca(x0, y0, x1, y1) {
    function dentro(x, y) { return x > x0 && x < x1 && y > y0 && y < y1; }
    let n = 0; for (const q of cachorrosToca(tempo)) if (dentro(q.x, q.y)) n++;
    const mae = dentro(220, 200);
    const tags = ['toca'];
    if (n) tags.push('raposinho');
    if (mae) tags.push('raposa');
    let label, ic = '🦊', pri = 9;
    if (mae && n) { label = 'A família das raposas na toca!'; pri = 11; tags.push('familia'); }
    else if (mae) label = 'A mãe raposa a dormir!';
    else if (n) label = (n === 1 ? 'Um raposinho' : NUM_M[n] + ' raposinhos') + ' a brincar na toca!';
    else { label = 'Dentro da toca das raposas!'; ic = '🕳️'; }
    return { tags: tags, label: label, ic: ic, pri: pri, cont: {} };
  }

  /* =====================================================================
     3.ª RONDA (Isaac, 2026-12-01): "podemos congelar os carros, porque transformamo-nos em carros que
     disparam gelo, e se tiverem pouca bateria o gelo ajuda a ter mais bateria. E transforma-nos num
     robô de luta, porque lá longe, ao pé do rio e da cascata, havia lutas e nós esperávamos. Tem de
     haver um botão de robô de luta."
     - 🔄 (o botão btnDesliza com outra cara, ou a tecla T) transforma: drone 🛸 → carro do gelo 🚙 →
       (só ao pé das lutas) robô de luta 🤖 → drone. O botão mostra a PRÓXIMA forma.
     - Ao pé das lutas o botão de ação mostra 🤖: é o botão de robô de luta.
     - CARRO DO GELO: anda no chão (a água não deixa passar, menos na ponte). ❄️ (o 📸) dispara bolas de
       gelo: um carro da aldeia fica congelado uns segundos e depois descongela ("Brrr!") e segue. Quem
       vai lá dentro está bem. Congelar dá bateria (+15%) e com pouca bateria o carro não volta a casa.
     - CIDADE DOS ROBÔS (o Isaac explicou: eles não vêm, estão noutra parte e nós é que vamos lá): uma
       cidade de metal com fábrica, casas, torres de antenas e garagens, robôs que passeiam e acenam e
       um ringue na praça. O Robô Parafuso, o Robô Mola e o Robô Trovão vivem lá; o próximo espera no
       ringue e a luta começa logo que o nosso robô lá entra.
       👊 (o 📸) dá socos, 🛡️ (o botão de ação) é o escudo. Os robôs não se estragam: abanam, saltam
       faíscas, ficam tontos com estrelinhas, dizem "Ganhaste! Somos amigos!" e vão para as bancadas.
       Os socos deles só nos fazem abanar e gastam um bocadinho de energia (que volta a encher); com
       pouca energia somos empurrados para fora e podemos voltar. Nunca se perde.
     ===================================================================== */
  // (a mota e a mota de água também contam: não se sobe, a bateria nunca acaba e não se volta a casa)
  function noChao() { return !!drone && (drone.modo === 'carro' || drone.modo === 'robo' || drone.modo === 'mota' || drone.modo === 'jet'); }
  function aguaJet(x, y) { return naAgua(x, y) || noLago(x, y, 10); }   // onde a mota de água anda (também debaixo da ponte)
  function pertoArena() { return !!drone && noRect(drone.x, drone.y, CIDADE, 200); }   // perto da cidade dos robôs
  function molhado(x, y) { return (naAgua(x, y) || noLago(x, y, 10)) && dist(x, y, PONTE.x, PONTE.y) > 75; }
  function podeTransformar() {
    const d = drone;
    if (!d || ['ar', 'carro', 'mota', 'robo', 'agua', 'jet'].indexOf(d.modo) < 0) return false;
    if (d.modo === 'agua' || d.modo === 'jet') return d.estado === 'voa';
    return d.estado === 'voa' || (d.estado === 'carrega' && !d.auto);
  }
  function proximaForma() {
    const m = drone.modo;
    if (m === 'ar') return '🚙';
    if (m === 'carro') return '🏍️';
    if (m === 'mota') return pertoArena() ? '🤖' : '🛸';
    if (m === 'agua') return '🌊';
    return '🛸';
  }
  function transforma() {
    const d = drone;
    if (!d) return null;
    if (!podeTransformar()) return d.modo;
    if (d.modo === 'ar') viraCarro();
    else if (d.modo === 'carro') viraMota();
    else if (d.modo === 'mota') { if (pertoArena()) viraRobo(); else viraDrone(); }
    else if (d.modo === 'agua') viraJet();
    else if (d.modo === 'jet') { if (naAgua(d.x, d.y)) { prepTrans(); d.cav = 0; entraAgua(); } else viraDrone(); }
    else viraDrone();
    return d.modo;
  }
  function prepTrans() {
    const d = drone;
    if (d.estado === 'carrega') { d.estado = 'voa'; d.inicio = false; d.padT = 0; }
    d.vx *= 0.3; d.vy *= 0.3; d.kx = 0; d.ky = 0; d.wob = 0.5; d.soco = 0; d.escudo = 0;
    poof(d.x, d.y, 'brilho', 18);
    sfx('suit');
  }
  function viraCarro() {
    const d = drone;
    if (molhado(d.x, d.y)) { d.terra = 'carro'; return viraJet(); }   // em cima da água o carro vira logo mota de água
    prepTrans(); pausaArena();
    d.modo = 'carro'; d.alt = 0; d.cav = 0; d.terra = 'carro';
    if (stats) stats.carro = (stats.carro || 0) + 1;
    if (G.banner) G.banner('🚙❄️ Carro do gelo!', 2400);
    diz('Somos um carro que dispara gelo! Carrega no gelo para congelar os carros!', true);
    popup = { txt: '❄️ dispara gelo   🔄 transforma', t: 3 };
    return true;
  }
  // 4.ª ronda (Isaac, 2026-12-01): "o carro do gelo faz uma mota igual à do jogo dos leopardos, que pode
  // fazer o cavalinho. E também transformar numa mota de água, mas na água."
  function viraMota() {
    const d = drone;
    if (molhado(d.x, d.y)) { d.terra = 'mota'; return viraJet(); }
    prepTrans(); pausaArena();
    d.modo = 'mota'; d.alt = 0; d.cav = 0; d.terra = 'mota'; d.acelou = false;
    d.vel = Math.hypot(d.vx, d.vy);
    if (stats) stats.mota = (stats.mota || 0) + 1;
    if (G.banner) G.banner('🏍️ Mota de corrida!', 2400);
    diz('Somos uma mota de corrida! Segura o botão para acelerar e fazer o cavalinho!', true);
    popup = { txt: '⏩ segura: acelera e cavalinho   🔄 transforma', t: 3.2 };
    return true;
  }
  // a mota de água: o carro ou a mota entram na água (splash!) ou o drone de água transforma-se
  function viraJet() {
    const d = drone;
    if (d.modo === 'carro' || d.modo === 'mota') d.terra = d.modo;
    const v = Math.hypot(d.vx, d.vy);
    if (d.estado === 'carrega') { d.estado = 'voa'; d.inicio = false; d.padT = 0; }
    pausaArena();
    d.modo = 'jet'; d.alt = 0; d.hgt = 0; d.cav = 0; d.kx = 0; d.ky = 0; d.soco = 0; d.escudo = 0;
    d.vel = Math.min(DIF.VJET, v * 0.7); d.trocaCd = 0.7; d.wob = 0.5;
    if (v > 1) d.ang = Math.atan2(d.vy, d.vx);
    salpicos(d.x, d.y, 18);
    for (let i = 0; i < 12; i++) parts.push({ x: d.x + rnd(-20, 20), y: d.y + rnd(-14, 14), vx: rnd(-120, 120), vy: rnd(-120, 120), t: 0, life: 0.7, tipo: 'gota', cor: '#caf0f8' });
    sfx('splash');
    const primeira = !(stats && stats.jet);
    if (stats) stats.jet = (stats.jet || 0) + 1;
    if (primeira && G.banner) G.banner('🌊 Mota de água!', 2400);
    texto('Splash! 🌊', d.x, d.y - 50, '#caf0f8');
    diz(primeira ? 'Splash! Somos uma mota de água! O botão da água dá jatos de água!' : escolhe(['Splash!', 'Mota de água!', 'Para a água!']), primeira);
    if (primeira) popup = { txt: '💦 jato de água   🎣 pesca   🔄 transforma', t: 3.2 };
    return true;
  }
  // sair da água para a terra: volta a ser o carro ou a mota que era
  function saiJet() {
    const d = drone, f = d.terra === 'mota' ? 'mota' : 'carro';
    salpicos(d.x, d.y, 10);
    sfx('splash');
    d.modo = f; d.trocaCd = 0.7; d.cav = 0; d.acelou = false;
    if (f === 'carro') { d.vx = Math.cos(d.ang) * d.vel * 0.7; d.vy = Math.sin(d.ang) * d.vel * 0.7; }
    texto(f === 'mota' ? '🏍️ Mota outra vez!' : '🚙 Carro outra vez!', d.x, d.y - 50);
    diz(f === 'mota' ? 'Mota de corrida outra vez!' : 'Carro do gelo outra vez!');
  }
  function atualizaJet(dt, inp) {
    const d = drone, ax = inp.ax, ay = inp.ay, mag = Math.hypot(ax, ay);
    if (mag > 0.2) d.ang += difAng(d.ang, Math.atan2(ay, ax)) * Math.min(1, dt * 4.5);
    const alvo = mag > 0.05 ? DIF.VJET * Math.min(1, mag) : 0;
    d.vel += (alvo - d.vel) * Math.min(1, dt * (mag > 0.05 ? 2.2 : 1.1));
    d.vx = Math.cos(d.ang) * d.vel; d.vy = Math.sin(d.ang) * d.vel;
    const nx = d.x + d.vx * dt, ny = d.y + d.vy * dt;
    if (aguaJet(nx, ny) || !aguaJet(d.x, d.y)) { d.x = nx; d.y = ny; }
    else if (d.trocaCd <= 0 && !noPredio(nx, ny, 16) && d.vel > 30) { d.x = nx; d.y = ny; saiJet(); return; }
    else d.vel *= 0.3;   // (logo a seguir a entrar fica-se um bocadinho na água)
    d.x = clamp(d.x, 100, WW - 100); d.y = clamp(d.y, 100, WH - 100);
    d.alt = 0; d.hgt = 0; d.prop += d.vel * dt;
    d.wob = Math.max(0, d.wob - dt * 1.2);
    // a esteira: espuma branca atrás e ondinhas
    rastoT -= dt;
    if (d.vel > 40 && rastoT <= 0) {
      rastoT = 0.04;
      rasto.push({ x: d.x - Math.cos(d.ang) * 30, y: d.y - Math.sin(d.ang) * 30, t: 0, ang: d.ang });
      if (Math.random() < 0.35) ondinhas.push({ x: d.x - Math.cos(d.ang) * 34, y: d.y - Math.sin(d.ang) * 34, t: 0 });
      if (d.vel > 200 && Math.random() < 0.5) {
        const lado = Math.random() < 0.5 ? 1 : -1, pa = d.ang + lado * Math.PI / 2;
        parts.push({ x: d.x + Math.cos(d.ang) * 20, y: d.y + Math.sin(d.ang) * 20, vx: Math.cos(pa) * rnd(60, 130) - Math.cos(d.ang) * 40, vy: Math.sin(pa) * rnd(60, 130) - Math.sin(d.ang) * 40, t: 0, life: 0.5, tipo: 'gota', cor: '#ffffff' });
      }
    }
    // a bateria gasta pouquinho e nunca acaba (como no carro)
    d.bat = Math.max(0.02, d.bat - DIF.GASTO_CARRO * 0.5 * dt);
    if (d.bat > DIF.FRACA + 0.05) d.avisou = false;
  }
  // 💦 o jato de água: molha os barcos (riem-se) e os peixes saltam. É só a brincar.
  function jatoAgua(som) {
    const d = drone;
    if (jatoCd > 0) return null;
    jatoCd = DIF.JATO_CD;
    const ca = Math.cos(d.ang), sa = Math.sin(d.ang), fv = Math.max(0, d.vel || 0);
    jatos.push({ x: d.x + ca * 36, y: d.y + sa * 36, vx: ca * (DIF.JATO_V + fv) + rnd(-25, 25), vy: sa * (DIF.JATO_V + fv) + rnd(-25, 25), t: 0 });
    if (som) sfx('whoosh');
    if (stats) stats.jatos = (stats.jatos || 0) + 1;
    return jatos.length;
  }
  function atualizaJatos(dt) {
    jatoCd = Math.max(0, jatoCd - dt);
    for (const r of rasto) r.t += dt;
    rasto = rasto.filter(function (r) { return r.t < 1.3; });
    for (const b of barcos) { b.molha = Math.max(0, (b.molha || 0) - dt); b.risoT = Math.max(0, (b.risoT || 0) - dt); }
    for (const j of jatos) {
      j.x += j.vx * dt; j.y += j.vy * dt; j.t += dt;
      let bateu = false;
      for (const b of barcos) {
        if (b.x === undefined || dist(j.x, j.y, b.x, b.y) > 30) continue;
        bateu = true; b.molha = 1.2;
        salpicos(b.x, b.y, 5);
        if (b.risoT <= 0) {
          b.risoT = 1.6;
          texto(escolhe(['Splash! 😄', 'Que fresquinho! 😂', 'Ahah! 💦']), b.x, b.y - 32, '#caf0f8');
          sfx('splash');
          if (stats) stats.molhados = (stats.molhados || 0) + 1;
        }
        break;
      }
      if (!bateu) for (const f of peixes) {
        if (f.salto > 0 || dist(j.x, j.y, f.x, f.y) > 26) continue;
        bateu = true; f.salto = 0.001;
        salpicos(f.x, f.y, 4);
        texto(escolhe(['🐟 Hop!', 'Salta peixinho!', '🐠 Hop!']), f.x, f.y - 30, '#caf0f8');
        sfx('boing');
        if (stats) stats.peixesSaltam = (stats.peixesSaltam || 0) + 1;
        break;
      }
      if (bateu || j.t > DIF.JATO_VIDA) {
        j.morto = true;
        for (let i = 0; i < 3; i++) parts.push({ x: j.x, y: j.y, vx: rnd(-60, 60), vy: rnd(-60, 60), t: 0, life: 0.45, tipo: 'gota', cor: '#90e0ef' });
      }
    }
    jatos = jatos.filter(function (j) { return !j.morto; });
  }
  function viraRobo() {
    const d = drone;
    if (!pertoArena()) { texto('A cidade dos robôs é ao pé da cascata!', d.x, d.y - 50, '#ffd60a'); diz('O robô de luta é na Cidade dos Robôs, ao pé da cascata!'); return false; }
    prepTrans();
    d.modo = 'robo'; d.alt = 0; d.energia = 1; d.semGolpe = 9;
    if (stats) stats.robo = (stats.robo || 0) + 1;
    if (G.banner) G.banner('🤖 Robô de luta!', 2400);
    diz('Somos um robô de luta! Entra no ringue da Cidade dos Robôs!', true);
    popup = { txt: '👊 soco   🛡️ escudo   🔄 transforma', t: 3 };
    return true;
  }
  function viraDrone(calado) {
    const d = drone;
    prepTrans(); pausaArena();
    d.modo = 'ar'; d.alt = 0.45; d.cascCd = 1.5; d.cav = 0;
    if (!calado) { texto('🛸 Drone outra vez!', d.x, d.y - 50); diz('Somos um drone outra vez!'); }
    return true;
  }

  // andar no chão: o carro do gelo e o robô de luta
  function atualizaChao(dt, inp) {
    const d = drone, robo = d.modo === 'robo', A = ARENA;
    const est = arena ? arena.estado : 'livre';
    const noRingue = robo && (est === 'luta' || est === 'festa');
    const ax = inp.ax, ay = inp.ay;
    const mota = d.modo === 'mota';
    const vmax = (robo ? DIF.VROBO : (mota ? (inp.acel ? DIF.MOTA_VMAX : DIF.VMOTA) : DIF.VCARRO)) * (d.bat < 0.05 ? 0.6 : 1);
    const mag = Math.hypot(ax, ay);
    cavT = Math.max(0, cavT - dt);
    if (mota) {
      // 🏍️ a mota de corrida: vira para onde se aponta; segurar ⏩ acelera muito e empina (o cavalinho)
      if (mag > 0.2) d.ang += difAng(d.ang, Math.atan2(ay, ax)) * Math.min(1, dt * 6);
      const alvo = inp.acel ? vmax : vmax * Math.min(1, mag);
      const ra = inp.acel ? DIF.MOTA_ACEL : (mag > 0.05 ? 3 : 2.2);
      d.vel += (alvo - d.vel) * Math.min(1, dt * ra);
      d.vx = Math.cos(d.ang) * d.vel; d.vy = Math.sin(d.ang) * d.vel;
      if (inp.acel) { if (!d.acelou) { sfx('vroom'); d.acelou = true; } } else d.acelou = false;
      const cavAlvo = inp.acel ? (d.vel < DIF.MOTA_VMAX * 0.8 ? DIF.CAV_MAX : DIF.CAV_MAX * 0.6) : 0;
      d.cav += (cavAlvo - d.cav) * Math.min(1, dt * (cavAlvo > d.cav ? 4 : 2.5));
      if (d.cav > 0.3 && cavT <= 0) {
        cavT = 4;
        texto('Cavalinho! 🤸', d.x, d.y - 50, '#ffd60a');
        if (stats) stats.cavalinhos = (stats.cavalinhos || 0) + 1;
      }
      // pó da roda de trás
      if ((d.cav > 0.1 || d.vel > 300) && Math.random() < dt * 30) {
        const rx = d.x - Math.cos(d.ang) * 28, ry = d.y - Math.sin(d.ang) * 28;
        parts.push({ x: rx + rnd(-4, 4), y: ry + rnd(-4, 4), vx: -Math.cos(d.ang) * rnd(30, 80) + rnd(-30, 30), vy: -Math.sin(d.ang) * rnd(30, 80) + rnd(-30, 30), t: 0, life: rnd(0.4, 0.7), tipo: 'po' });
      }
    } else {
      d.cav = 0;
      const k = Math.min(1, dt * (mag > 0.05 ? 3.2 : 2.6));
      d.vx += (ax * vmax - d.vx) * k; d.vy += (ay * vmax - d.vy) * k;
    }
    const e = Math.exp(-6 * dt); d.kx *= e; d.ky *= e;
    const mx = (d.vx + d.kx) * dt, my = (d.vy + d.ky) * dt;
    // 4.ª ronda: o carro e a mota que entram no lago ou no rio viram mota de água (splash!)
    if (!robo && d.trocaCd <= 0 && !molhado(d.x, d.y) && molhado(d.x + mx, d.y + my)) { d.x += mx; d.y += my; viraJet(); return; }
    // a água (logo a seguir a sair dela) e as casas da cidade dos robôs não deixam passar; se já lá estiver deixa sair
    const trava = function (x, y) { return molhado(x, y) || noPredio(x, y, 16); };
    const ja = trava(d.x, d.y);
    let bloq = false;
    if (ja || !trava(d.x + mx, d.y)) d.x += mx; else { d.vx *= -0.2; d.kx = 0; bloq = true; }
    if (ja || !trava(d.x, d.y + my)) d.y += my; else { d.vy *= -0.2; d.ky = 0; bloq = true; }
    if (mota && bloq) d.vel *= 0.3;
    // o ringue: lá dentro fica-se a lutar; o carro (e o robô a descansar) não entra
    const dd = dist(d.x, d.y, A.x, A.y);
    if (noRingue) {
      const rm = A.R - 26;
      if (dd > rm) { d.x = A.x + (d.x - A.x) / dd * rm; d.y = A.y + (d.y - A.y) / dd * rm; }
    } else if ((!robo || (arena && (arena.cool > 0 || !arena.op))) && dd < A.R + 16) {
      const an = Math.atan2(d.y - A.y, d.x - A.x);
      d.x = A.x + Math.cos(an) * (A.R + 16); d.y = A.y + Math.sin(an) * (A.R + 16);
    }
    d.x = clamp(d.x, 100, WW - 100); d.y = clamp(d.y, 100, WH - 100);
    const spd = Math.hypot(d.vx, d.vy);
    const op = arena && arena.op;
    if (robo && est === 'luta' && op) d.ang += difAng(d.ang, Math.atan2(op.y - d.y, op.x - d.x)) * Math.min(1, dt * 8);
    else if (!mota && spd > 20) d.ang += difAng(d.ang, Math.atan2(d.vy, d.vx)) * Math.min(1, dt * 6);
    d.alt = 0; d.hgt += (0 - d.hgt) * Math.min(1, dt * 4);
    d.prop += spd * dt;
    d.wob = Math.max(0, d.wob - dt * 1.2);
    d.soco = Math.max(0, d.soco - dt * 4);
    d.escudo = Math.max(0, d.escudo - dt); d.escudoCd = Math.max(0, d.escudoCd - dt);
    // a energia do robô volta a encher (devagar no ringue, depressa cá fora)
    d.semGolpe += dt;
    if (robo && est === 'luta') { if (d.semGolpe > 1.5) d.energia = Math.min(1, d.energia + 0.08 * dt); }
    else d.energia = Math.min(1, d.energia + 0.35 * dt);
    // a bateria gasta pouquinho e nunca acaba no chão (o gelo carrega)
    const g = DIF.GASTO_CARRO * (0.5 + 0.5 * clamp(spd / vmax, 0, 1));
    d.bat = Math.max(0.02, d.bat - g * dt);
    if (d.bat > DIF.FRACA + 0.05) d.avisou = false;
    if (d.bat < DIF.FRACA && !d.avisou) {
      d.avisou = true;
      if (G.banner) G.banner('🔋 Pouca bateria!', 2400);
      diz(d.modo !== 'carro' ? 'Pouca bateria! Vira carro do gelo e congela os carros!' : 'Pouca bateria! Congela os carros para ganhar bateria!', true);
      sfx('beep');
    }
  }
  function ganhaBat(v, x, y) {
    const d = drone, antes = d.bat;
    d.bat = Math.min(1, d.bat + v);
    if (d.bat > DIF.FRACA + 0.05) d.avisou = false;
    texto(v >= 0.1 ? '+bateria ⚡' : '+⚡', x, y, '#b9fbc0');
    if (antes < DIF.FRACA && d.bat >= DIF.FRACA) diz('Boa! Já temos mais bateria!', true);
  }

  // as bolas de gelo ❄️
  let batGeloT = 0;
  function disparaGelo() {
    const d = drone;
    if (gelCd > 0) return null;
    gelCd = DIF.GELO_CD;
    const ca = Math.cos(d.ang), sa = Math.sin(d.ang);
    const fv = Math.max(0, d.vx * ca + d.vy * sa);
    gelos.push({ x: d.x + ca * 30, y: d.y + sa * 30, vx: ca * (DIF.GELO_V + fv), vy: sa * (DIF.GELO_V + fv), t: 0, rot: 0 });
    d.soco = 1;   // o canhão recua um bocadinho
    sfx('pew');
    if (stats) stats.gelos = (stats.gelos || 0) + 1;
    return gelos.length;
  }
  function atualizaGelos(dt) {
    batGeloT = Math.max(0, batGeloT - dt);
    for (const g of gelos) {
      g.x += g.vx * dt; g.y += g.vy * dt; g.t += dt; g.rot += dt * 8;
      if (Math.random() < dt * 25) parts.push({ x: g.x, y: g.y, vx: rnd(-20, 20), vy: rnd(-20, 20), t: 0, life: 0.4, tipo: 'neve' });
      let bateu = null;
      for (const k of carros) if (k.x !== undefined && dist(g.x, g.y, k.x, k.y) < 28) { bateu = k; break; }
      if (bateu) {
        g.morto = true;
        if (bateu.gelo > 0) { bateu.gelo = Math.max(bateu.gelo, DIF.CONGELA_T * 0.6); poof(g.x, g.y, 'neve', 8); sfx('pop'); if (batGeloT <= 0) { batGeloT = 1.2; ganhaBat(DIF.BAT_GELO, g.x, g.y - 20); } }
        else congelaCarro(bateu);
        continue;
      }
      let coisa = g.t > 0.06 && (!!sobCopa(g.x, g.y) || noRect(g.x, g.y, CASA, 0) || noRect(g.x, g.y, CELEIRO, 0));
      if (!coisa && g.t > 0.06) for (const h of casas) if (noRect(g.x, g.y, h, 0)) { coisa = true; break; }
      if (coisa) {
        g.morto = true; poof(g.x, g.y, 'neve', 9); sfx('pop');
        if (batGeloT <= 0) { batGeloT = 1.2; ganhaBat(DIF.BAT_GELO, g.x, g.y - 20); }
        continue;
      }
      if (g.t > DIF.GELO_VIDA || g.x < 0 || g.y < 0 || g.x > WW || g.y > WH) { g.morto = true; poof(g.x, g.y, 'neve', 6); }
    }
    gelos = gelos.filter(function (g) { return !g.morto; });
  }
  function congelaCarro(k) {
    k.gelo = DIF.CONGELA_T;
    if (stats) stats.congelados = (stats.congelados || 0) + 1;
    texto('Congelado! ❄️', k.x, k.y - 34, '#caf0f8');
    poof(k.x, k.y, 'neve', 18);
    sfx('brrr');
    ganhaBat(DIF.BAT_CARRO, k.x, k.y - 62);
    diz(escolhe(['Congelado!', 'Ficou de gelo!', 'Brrr, que frio!']));
    return k;
  }

  // as faíscas, a neve, os brilhos e os papelinhos
  function poof(x, y, tipo, n) {
    const CF = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff8fab'];
    for (let i = 0; i < n; i++) {
      const an = rnd(0, TAU), v = rnd(50, tipo === 'confete' ? 220 : 160);
      parts.push({ x: x, y: y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0, life: rnd(0.45, 0.9), tipo: tipo, cor: tipo === 'confete' ? escolhe(CF) : null, rot: rnd(0, TAU) });
    }
    if (parts.length > 350) parts.splice(0, parts.length - 350);
  }
  function atualizaParts(dt) {
    const e = Math.exp(-2.5 * dt);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= e; p.vy *= e; p.t += dt; if (p.rot !== undefined) p.rot += dt * 6; }
    parts = parts.filter(function (p) { return p.t < p.life; });
  }

  /* ---------- a cidade dos robôs e as lutas no ringue da praça ----------
     (Isaac: "não são eles que vêm, eles estão noutra parte; nós é que lutamos na cidade, noutra parte")
     Os lutadores vivem na cidade, cada um à porta da sua garagem. O próximo espera dentro do ringue;
     quando o robô entra no ringue a luta começa logo. Quando um fica amigo, vai para a roda do público
     e o seguinte sai da garagem e vem a andar até ao ringue. */
  function criaArena() {
    const A = ARENA, seats = [];
    for (let i = 0; i < 12; i++) { const an = 0.9 + i * (TAU - 1.8) / 11, r = A.R + 36; seats.push({ x: A.x + Math.cos(an) * r, y: A.y + Math.sin(an) * r, an: an }); }
    const CR = [['#adb5bd', '#ef476f'], ['#ced4da', '#118ab2'], ['#ffd166', '#06d6a0'], ['#cdb4db', '#ff8fab'], ['#a8dadc', '#e63946'], ['#e9c46a', '#264653']];
    const pubSeats = [0, 2, 4, 7, 9, 11];
    arena = {
      estado: 'livre', t: 0, adv: 0, op: null, viva: 0, cool: 0, vitorias: 0, campeao: 0, trofeu: 0, seats: seats,
      dentro: false, chegouT: 0,
      publico: pubSeats.map(function (s, i) { return { cor: CR[i][0], cor2: CR[i][1], seat: s }; }),
      fans: [],
      // os robôs que moram na cidade e passeiam na rua (acenam quando passamos)
      gente: [0, 1, 2, 3, 4].map(function (i) {
        return { x: RUA.x + 40 + i * 80, y: RUA.y + (i % 2 ? 44 : 16), v: rnd(28, 45) * (i % 2 ? 1 : -1), cor: CR[(i + 2) % 6][0], cor2: CR[(i + 2) % 6][1], acena: 0, passo: 0 };
      })
    };
    arena.op = novoOp(0, true);
  }
  function seatLivre() {
    const usados = {};
    arena.publico.forEach(function (p) { usados[p.seat] = true; });
    arena.fans.forEach(function (f) { usados[f.seat] = true; });
    for (let i = 0; i < arena.seats.length; i++) if (!usados[i]) return i;
    return Math.floor(Math.random() * arena.seats.length);
  }
  function atualizaArena(dt) {
    if (!arena || !drone) return;
    const A = ARENA, d = drone, robo = d.modo === 'robo';
    arena.viva = Math.max(0, arena.viva - dt); arena.cool = Math.max(0, arena.cool - dt);
    arena.trofeu = Math.max(0, arena.trofeu - dt); arena.chegouT = Math.max(0, arena.chegouT - dt);
    // chegar à cidade
    const dentro = d.modo !== 'toca' && noRect(d.x, d.y, CIDADE, 0);
    if (dentro && !arena.dentro && arena.chegouT <= 0) {
      arena.chegouT = 25;
      if (G.banner) G.banner('🤖 Cidade dos Robôs!', 2400);
      diz(robo ? 'Chegámos à Cidade dos Robôs! Entra no ringue para lutar!' : 'Chegámos à Cidade dos Robôs!', true);
    }
    arena.dentro = dentro;
    // os robôs da cidade passeiam e acenam
    let ola = false;
    for (const g of arena.gente) {
      g.x += g.v * dt; g.passo += Math.abs(g.v) * dt;
      if (g.x < RUA.x + 20) { g.x = RUA.x + 20; g.v = Math.abs(g.v); }
      if (g.x > RUA.x + RUA.w - 20) { g.x = RUA.x + RUA.w - 20; g.v = -Math.abs(g.v); }
      const perto = d.estado !== 'carrega' && dist(g.x, g.y, d.x, d.y) < 170;
      g.acena = perto ? 1 : Math.max(0, g.acena - dt);
      if (perto) ola = true;
    }
    if (ola && olaT <= 0) { olaT = 4; const g = escolhe(arena.gente); texto(escolhe(['Olá!', 'Bip bup!', 'Bem-vindo!']), g.x, g.y - 34, '#caf0f8'); }
    if (!robo && arena.estado === 'luta') pausaArena();
    switch (arena.estado) {
      case 'livre':
        opAnda(dt);
        if (robo && arena.op && arena.cool <= 0 && d.estado === 'voa' && dist(d.x, d.y, A.x, A.y) < A.R + 8) comecaLuta();
        break;
      case 'luta':
        opAI(dt);
        if (arena.estado === 'luta' && d.energia <= DIF.ENERGIA_MIN) expulso();
        break;
      case 'festa':
        arena.t -= dt; arena.viva = 1;
        if (Math.random() < dt * 6) poof(A.x + rnd(-90, 90), A.y + rnd(-90, 90), 'confete', 10);
        if (arena.t <= 0) acabaFesta();
        break;
    }
  }
  function comecaLuta() {
    const d = drone, op = arena.op;
    d.vx *= 0.3; d.vy *= 0.3; d.kx = 0; d.ky = 0;
    arena.estado = 'luta';
    poof(d.x, d.y, 'brilho', 12);
    const nome = op.def.nome;
    if (G.banner) G.banner('🥊 ' + nome + '!', 2200);
    diz(op.chega ? 'Vamos lutar! O ' + nome + ' já vem aí!' : 'Vamos lutar com o ' + nome + '!', true);
    sfx('apito'); sfx('multidao');
  }
  // noRingue: o lutador já está à espera no ringue; senão sai da garagem e vem a andar
  function novoOp(i, noRingue) {
    const def = LUTADORES[i], casa = lugarLutador(i), p = noRingue ? ESPERA_RINGUE : casa;
    return { i: i, def: def, x: p.x, y: p.y, ang: Math.PI, vx: 0, vy: 0, kx: 0, ky: 0, wob: 0, soco: 0,
      cd: rnd(1.0, 1.6), carga: 0, golpes: 0, tonto: 0, passo: 0, chega: !noRingue };
  }
  // fora da luta: vem a andar da garagem, ou volta ao seu lugar no ringue e espera
  function opAnda(dt) {
    const op = arena.op, A = ARENA;
    if (!op) return false;
    op.wob = Math.max(0, op.wob - dt * 1.5); op.soco = Math.max(0, op.soco - dt * 4);
    const e = Math.exp(-6 * dt); op.kx *= e; op.ky *= e;
    op.tonto = 0; op.carga = 0;
    const dx = ESPERA_RINGUE.x - op.x, dy = ESPERA_RINGUE.y - op.y, dd = Math.hypot(dx, dy);
    if (dd > 6) {
      const v = op.chega ? 150 : 60;
      op.vx = dx / dd * v; op.vy = dy / dd * v;
      op.ang += difAng(op.ang, Math.atan2(dy, dx)) * Math.min(1, dt * 6);
    } else {
      op.vx = 0; op.vy = 0;
      if (op.chega) {
        op.chega = false;
        texto(op.def.nome + '!', op.x, op.y - 60, '#ffd60a');
        poof(op.x, op.y, 'brilho', 10);
        if (arena.estado === 'luta') { if (G.banner) G.banner('🥊 ' + op.def.nome + '!', 2000); sfx('apito'); }
      }
      op.ang += difAng(op.ang, Math.PI + Math.sin(tempo * 0.8) * 0.4) * Math.min(1, dt * 3);   // a aquecer, a olhar para a entrada
      op.soco = Math.max(op.soco, Math.max(0, Math.sin(tempo * 5)) * 0.5);
    }
    op.x += (op.vx + op.kx) * dt; op.y += (op.vy + op.ky) * dt;
    op.passo += Math.hypot(op.vx, op.vy) * dt;
    return op.chega;
  }
  function opAI(dt) {
    const op = arena.op, d = drone, A = ARENA;
    if (!op) return;
    if (op.chega) { opAnda(dt); return; }   // ainda vem a caminho do ringue
    const def = op.def;
    op.wob = Math.max(0, op.wob - dt * 1.5); op.soco = Math.max(0, op.soco - dt * 4);
    const e = Math.exp(-6 * dt); op.kx *= e; op.ky *= e;
    let dx = d.x - op.x, dy = d.y - op.y, dd = Math.hypot(dx, dy) || 1;
    const ux = dx / dd, uy = dy / dd;
    if (op.tonto > 0) {
      // tonto com estrelinhas, sentado; depois vai para o público
      op.tonto -= dt; op.vx *= 0.8; op.vy *= 0.8; op.ang += dt * 3;
      if (op.tonto <= 0) { vaiParaBancada(op); return; }
    } else {
      op.ang += difAng(op.ang, Math.atan2(dy, dx)) * Math.min(1, dt * 6);
      const alcance = 50 + 24 * def.k;
      if (op.carga > 0) {   // a preparar o soco (vê-se o "!")
        op.vx *= 0.85; op.vy *= 0.85;
        op.carga -= dt;
        if (op.carga <= 0) {
          op.carga = 0; op.soco = 1; op.cd = rnd(def.cd[0], def.cd[1]);
          if (dd < alcance + 20) {
            if (d.escudo > 0) {
              texto('🛡️ Defendido!', d.x, d.y - 60, '#caf0f8'); sfx('escudo');
              op.kx -= ux * 180; op.ky -= uy * 180; op.wob = 0.6;
              poof(d.x + ux * 30, d.y + uy * 30, 'brilho', 8);
            } else {
              d.wob = 0.9; d.energia = Math.max(0, d.energia - def.forca); d.semGolpe = 0;
              d.kx += ux * 230; d.ky += uy * 230;
              poof((d.x + op.x) / 2, (d.y + op.y) / 2, 'faisca', 10);
              sfx('boing');
              texto(escolhe(['Bum!', 'Uau!', 'Ups!']), d.x, d.y - 50, '#ffe066');
            }
          } else sfx('whoosh');
        }
      } else if (dd > alcance) {
        op.vx += (ux * def.v - op.vx) * Math.min(1, dt * 4); op.vy += (uy * def.v - op.vy) * Math.min(1, dt * 4);
        op.cd -= dt * 0.5;
      } else {
        op.vx *= 0.8; op.vy *= 0.8;
        op.cd -= dt;
        if (op.cd <= 0) op.carga = 0.55;
      }
    }
    op.x += (op.vx + op.kx) * dt; op.y += (op.vy + op.ky) * dt;
    op.passo += Math.hypot(op.vx, op.vy) * dt;
    // não se atravessam um ao outro
    dx = d.x - op.x; dy = d.y - op.y; dd = Math.hypot(dx, dy) || 1;
    const rmin = 30 + 24 * def.k;
    if (dd < rmin) { const f = (rmin - dd) / 2; d.x += dx / dd * f; d.y += dy / dd * f; op.x -= dx / dd * f; op.y -= dy / dd * f; }
    const rm = A.R - 22 * def.k, da = dist(op.x, op.y, A.x, A.y);
    if (da > rm) { op.x = A.x + (op.x - A.x) / da * rm; op.y = A.y + (op.y - A.y) / da * rm; }
  }
  function vaiParaBancada(op) {
    poof(op.x, op.y, 'brilho', 14);
    arena.fans.push({ cor: op.def.cor, cor2: op.def.cor2, seat: seatLivre(), op: true });
    arena.op = null; arena.adv++;
    if (arena.adv >= LUTADORES.length) { festa(); return; }
    // o seguinte sai da garagem e vem a andar até ao ringue
    arena.op = novoOp(arena.adv, false);
    const prox = arena.op.def.nome;
    texto('Vem aí o ' + prox + '!', arena.op.x, arena.op.y - 50, '#ffd60a');
    diz('Agora vem o ' + prox + '!', true);
  }
  function soco() {
    const d = drone;
    if (socoCd > 0) return false;
    socoCd = DIF.SOCO_CD; d.soco = 1; d.lado = !d.lado;   // um soco com cada mão
    const op = arena && arena.op;
    if (arena && arena.estado === 'luta' && op && !op.chega && op.tonto <= 0 && dist(d.x, d.y, op.x, op.y) < 62 + 26 * op.def.k) { golpe(op); return true; }
    sfx('whoosh');
    return false;
  }
  function golpe(op) {
    const d = drone, dd = dist(d.x, d.y, op.x, op.y) || 1;
    const ux = (op.x - d.x) / dd, uy = (op.y - d.y) / dd;
    op.golpes++; op.wob = 1; op.carga = 0; op.cd = Math.max(op.cd, 0.6);
    op.kx += ux * 260; op.ky += uy * 260;
    poof((d.x + op.x) / 2, (d.y + op.y) / 2, 'faisca', 12);
    sfx('kick');
    texto(escolhe(['Pum!', 'Pow!', 'Boing!', 'Plim!']), op.x, op.y - 50, '#ffe066');
    arena.viva = 0.8;
    if (stats) stats.socos = (stats.socos || 0) + 1;
    if (op.golpes >= op.def.golpes) venceAdv(op);
  }
  function venceAdv(op) {
    const d = drone;
    op.tonto = 2.6; op.golpes = op.def.golpes; op.carga = 0; op.chega = false;
    texto('Ganhaste! Somos amigos!', op.x, op.y - 70, '#ffd60a');
    diz('Ganhaste! Somos amigos!', true);
    sfx('tada');
    poof(op.x, op.y, 'brilho', 16);
    arena.vitorias++;
    if (stats) stats.vitorias = (stats.vitorias || 0) + 1;
    ganhaBat(0.1, d.x, d.y - 70);
    if (G.addStars) G.addStars(1);
  }
  function festa() {
    arena.estado = 'festa'; arena.t = 6; arena.trofeu = 6; arena.campeao++;
    if (stats) stats.campeao = (stats.campeao || 0) + 1;
    if (G.addStars) G.addStars(5);
    if (G.banner) G.banner('🏆 Campeão das lutas de robôs!', 3200);
    diz('Campeão das lutas de robôs!', true);
    sfx('tada'); sfx('multidao');
    poof(ARENA.x, ARENA.y, 'confete', 40);
  }
  function acabaFesta() {
    // a cidade fica pronta para outra vez: os três voltam para as garagens e o primeiro espera no ringue
    arena.estado = 'livre'; arena.adv = 0; arena.cool = 5;
    arena.fans = arena.fans.filter(function (f) { return !f.op; });
    arena.op = novoOp(0, true);
    if (drone && drone.modo === 'robo') {
      drone.x = ARENA.x - ARENA.R - 70; drone.y = ARENA.y; drone.vx = 0; drone.vy = 0; drone.kx = 0; drone.ky = 0;
      diz('Queres lutar outra vez? Entra no ringue!', true);
    }
  }
  function expulso() {
    // nunca se perde: com pouca energia o robô é empurrado para fora do ringue e pode voltar
    const A = ARENA, d = drone;
    arena.estado = 'livre'; arena.cool = 4;
    if (arena.op) { arena.op.carga = 0; arena.op.tonto = 0; }
    d.x = A.x - A.R - 60; d.y = A.y; d.vx = 0; d.vy = 0; d.kx = -200; d.ky = 0; d.wob = 1;
    d.energia = Math.max(d.energia, 0.3);
    texto('Uf! Para fora!', d.x, d.y - 60, '#ffffff');
    diz('Uf! Fomos empurrados para fora do ringue. Descansa um bocadinho e volta!', true);
    sfx('boing');
    if (stats) stats.empurroes = (stats.empurroes || 0) + 1;
  }
  function pausaArena() {
    if (!arena || arena.estado !== 'luta') return;
    const op = arena.op;
    if (op && op.tonto > 0) { vaiParaBancada(op); if (arena.estado === 'festa') return; }
    if (arena.op) { arena.op.carga = 0; }
    arena.estado = 'livre'; arena.cool = 1.5;
  }
  function escudo() {
    const d = drone;
    if (!arena || arena.estado !== 'luta') return false;
    if (d.escudoCd > 0) return false;
    d.escudo = DIF.ESCUDO_T; d.escudoCd = DIF.ESCUDO_CD;
    sfx('escudo');
    texto('🛡️ Escudo!', d.x, d.y - 60, '#caf0f8');
    return true;
  }

  /* ---------- o vento ---------- */
  function atualizaVento(dt) {
    if (!vento) {
      ventoT -= dt; ventoX *= 0.9; ventoY *= 0.9;
      if (ventoT <= 0 && drone.estado === 'voa' && drone.modo === 'ar') {
        vento = { an: rnd(0, TAU), f: rnd(DIF.VENTO_F[0], DIF.VENTO_F[1]), dur: rnd(DIF.VENTO_DUR[0], DIF.VENTO_DUR[1]), t: 0, k: 0 };
        texto('🌬️ Vento!', drone.x, drone.y - 60, '#e0fbfc');
        sfx('whoosh');
        diz('Uuuh, vento!');
      }
    } else {
      vento.t += dt;
      vento.k = Math.sin(Math.PI * clamp(vento.t / vento.dur, 0, 1));
      ventoX = Math.cos(vento.an) * vento.f * vento.k;
      ventoY = Math.sin(vento.an) * vento.f * vento.k;
      if (vento.t >= vento.dur) { vento = null; ventoT = rnd(DIF.VENTO_ESPERA[0], DIF.VENTO_ESPERA[1]); }
    }
    if (vento) {
      const sp = 0.9 * vento.k;
      for (const r of rachas) {
        r.x += Math.cos(vento.an) * sp * dt; r.y += Math.sin(vento.an) * sp * dt;
        if (r.x < -0.1) r.x += 1.2; if (r.x > 1.1) r.x -= 1.2;
        if (r.y < -0.1) r.y += 1.2; if (r.y > 1.1) r.y -= 1.2;
      }
    }
  }

  /* ---------- os pássaros (às vezes dão um encontrão ao drone) ---------- */
  function vista() { const vs = escala(); return { w: (G.W || 800) / vs, h: (G.H || 600) / vs }; }
  function novoBando(direto) {
    const v = vista();
    const an = rnd(0, TAU), d = Math.hypot(v.w, v.h) / 2 + 150;
    const sx = drone.x + Math.cos(an) * d, sy = drone.y + Math.sin(an) * d;
    const ax = drone.x + (direto ? 0 : rnd(-170, 170)), ay = drone.y + (direto ? 0 : rnd(-170, 170));
    const dir = Math.atan2(ay - sy, ax - sx);
    const n = 3 + Math.floor(Math.random() * 3);
    const cor = escolhe(['#4361ee', '#577590', '#f3722c', '#6d597a']);
    for (let i = 0; i < n; i++) {
      const k = Math.ceil(i / 2), lado = i % 2 ? 1 : -1;
      passaros.push({ x: sx - Math.cos(dir) * k * 26 + Math.cos(dir + Math.PI / 2) * lado * k * 22,
        y: sy - Math.sin(dir) * k * 26 + Math.sin(dir + Math.PI / 2) * lado * k * 22,
        dir: dir, v: 150, fase: rnd(0, TAU), cor: cor, vida: 24, susto: 0 });
    }
  }
  function atualizaPassaros(dt) {
    bandoT -= dt;
    if (bandoT <= 0) { bandoT = rnd(DIF.PASSARO_ESPERA[0], DIF.PASSARO_ESPERA[1]); if (drone.estado !== 'carrega') novoBando(false); }
    bumpCd = Math.max(0, bumpCd - dt);
    for (const p of passaros) {
      p.x += Math.cos(p.dir) * p.v * dt; p.y += Math.sin(p.dir) * p.v * dt;
      p.vida -= dt; p.fase += dt * (p.susto > 0 ? 26 : 13); p.susto = Math.max(0, p.susto - dt);
      if (bumpCd <= 0 && drone.estado !== 'carrega' && drone.modo === 'ar' && dist(p.x, p.y, drone.x, drone.y) < 30) {
        bumpCd = 3;
        drone.vx += Math.cos(p.dir) * 220; drone.vy += Math.sin(p.dir) * 220;
        drone.wob = 1;
        p.dir += (Math.random() < 0.5 ? 1 : -1) * 0.9; p.susto = 1; p.v = 210;
        sfx('boing');
        texto('Ups! Um pássaro!', drone.x, drone.y - 55, '#ffe066');
        diz('Ups! Um pássaro!');
        if (stats) stats.encontroes++;
      }
    }
    passaros = passaros.filter(function (p) { return p.vida > 0; });
  }

  /* ---------- os animais ---------- */
  function velDrone() { return Math.hypot(drone.vx, drone.vy); }
  function pontoCasa(a) {
    const z = a.zona;
    if (z && z.rect) {
      for (let k = 0; k < 10; k++) {
        const x = z.rect.x + Math.random() * z.rect.w, y = z.rect.y + Math.random() * z.rect.h;
        if (!noRect(x, y, CASA, 20) && dist(x, y, PAD.x, PAD.y) > 50) return { x: x, y: y };
      }
      return { x: z.rect.x + z.rect.w / 2, y: z.rect.y + z.rect.h * 0.8 };
    }
    if (a.tipo === 'esquilo') {
      const an = rnd(0, TAU), rr0 = Math.random() * z.r;
      const t = arvorePerto(z.x + Math.cos(an) * rr0, z.y + Math.sin(an) * rr0, 200);
      if (t) { const b = rnd(0, TAU); a.arv = t; return { x: t.x + Math.cos(b) * (t.r + 6), y: t.y + Math.sin(b) * (t.r + 6) }; }
    }
    for (let k = 0; k < 10; k++) {
      const an = rnd(0, TAU), rr0 = Math.sqrt(Math.random()) * z.r;
      const x = z.x + Math.cos(an) * rr0, y = z.y + Math.sin(an) * rr0;
      if (noLago(x, y, 20) || distLinha(x, y, RIO) < 40) continue;
      if (noArena(x, y, 20)) continue;   // os bichos não vão para as lutas de robôs
      if (sobCopa(x, y)) continue;
      return { x: x, y: y };
    }
    return { x: z.x, y: z.y };
  }
  function moveA(a, tx, ty, v, dt) {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    if (d < 4) { a.vx *= 0.8; a.vy *= 0.8; return true; }
    const s = Math.min(v, d * 4);
    a.vx += (dx / d * s - a.vx) * Math.min(1, dt * 6);
    a.vy += (dy / d * s - a.vy) * Math.min(1, dt * 6);
    return false;
  }
  function assusta(a) {
    a.aviso = 1.2;
    if (stats) stats.sustos++;
    const t = a.tipo !== 'javali' ? arvorePerto(a.x, a.y, 280) : null;
    if (t && Math.random() < 0.7) { a.estado = 'esconde'; a.arv = t; a.tx = t.x + rnd(-8, 8); a.ty = t.y + rnd(-8, 8); a.timer = rnd(4.5, 7.5); a.chegou = false; }
    else { a.estado = 'foge'; a.timer = 1.4; }
    if (a.tipo === 'veado') sfx('hop');
  }
  function atualizaAnimais(dt) {
    const vd = velDrone(), voa = drone.estado !== 'carrega';
    quackT -= dt; muuT -= dt; aoT -= dt;
    let tocaGente = false;
    for (const a of animais) {
      const B = BICHO[a.tipo];
      a.aviso = Math.max(0, a.aviso - dt);
      a.salto = Math.max(0, a.salto - dt);
      const dd = dist(a.x, a.y, drone.x, drone.y);
      if (a.lider) {
        // os bebés seguem a mãe (e entram na toca com ela)
        const L = a.lider;
        if (L.estado === 'toca') {
          moveA(a, TOCA.x, TOCA.y, B.c, dt);
          a.naToca = dist(a.x, a.y, TOCA.x, TOCA.y) < 16;
        } else {
          a.naToca = false;
          const atras = L.ang + Math.PI, esp = a.tipo === 'patinho' ? 13 : 17;
          const tx = L.x + Math.cos(atras) * esp * a.idx + Math.cos(atras + Math.PI / 2) * (a.idx % 2 ? 6 : -6);
          const ty = L.y + Math.sin(atras) * esp * a.idx + Math.sin(atras + Math.PI / 2) * (a.idx % 2 ? 6 : -6);
          const lv = Math.hypot(L.vx, L.vy);
          moveA(a, tx, ty, Math.max(B.v, lv * 1.3), dt);
        }
      } else if (a.tipo === 'pato') {
        a.th += dt * 0.045;
        const tx = LAGO.x + Math.cos(a.th) * LAGO.rx * (0.62 + 0.08 * Math.sin(a.th * 3)), ty = LAGO.y + Math.sin(a.th) * LAGO.ry * (0.55 + 0.08 * Math.cos(a.th * 2));
        moveA(a, tx, ty, B.v, dt);
        if (voa && dd < 140 && quackT <= 0) { quackT = 5; sfx('quack'); texto('Quá quá!', a.x, a.y - 24); }
      } else {
        if (B.s && voa && dd < B.s && vd > DIF.SUSTO_V && a.estado !== 'esconde' && a.estado !== 'foge' && a.estado !== 'toca' && a.estado !== 'vaitoca') assusta(a);
        if (a.tipo === 'raposa') {
          a.tocaT -= dt;
          if (a.tocaT <= 0 && (a.estado === 'para' || a.estado === 'anda')) { a.estado = 'vaitoca'; a.tx = TOCA.x; a.ty = TOCA.y; }
        }
        if (a.tipo === 'cao' && voa && dd < 170 && drone.hgt < 0.7 && a.estado !== 'brinca') { a.estado = 'brinca'; a.timer = 3; }
        if (a.tipo === 'vaca' && voa && dd < 120 && muuT <= 0) { muuT = 7; sfx('camelo'); texto('Muuu!', a.x, a.y - 30); }
        if (a.tipo === 'vaca') vacaComida(a, dt, dd);   // 5.ª ronda: vêm comer cenouras e alfaces do cesto
        switch (a.estado) {
          case 'vem': {
            const R = a.zona.rect;
            moveA(a, clamp(drone.x, R.x, R.x + R.w), clamp(drone.y, R.y, R.y + R.h), B.v * 3.5, dt);
            break;
          }
          case 'para':
            a.vx *= 0.85; a.vy *= 0.85;
            a.timer -= dt;
            if (a.timer <= 0) { const p = pontoCasa(a); a.tx = p.x; a.ty = p.y; a.estado = 'anda'; }
            break;
          case 'anda':
            if (moveA(a, a.tx, a.ty, B.v, dt)) { a.estado = 'para'; a.timer = rnd(1.5, 4.5); }
            break;
          case 'foge': {
            const fx = a.x + (a.x - drone.x) / (dd || 1) * 120, fy = a.y + (a.y - drone.y) / (dd || 1) * 120;
            moveA(a, fx, fy, B.c, dt);
            a.timer -= dt;
            if (a.timer <= 0) { a.estado = 'para'; a.timer = rnd(0.8, 2); }
            break;
          }
          case 'esconde':
            if (moveA(a, a.tx, a.ty, B.c, dt)) a.chegou = true;
            if (a.chegou) { a.timer -= dt; if (a.timer <= 0) { a.estado = 'para'; a.timer = 0.5; } }
            break;
          case 'vaitoca':
            if (moveA(a, a.tx, a.ty, B.v * 1.4, dt) || dist(a.x, a.y, TOCA.x, TOCA.y) < 8) { a.estado = 'toca'; a.timer = rnd(6, 9); }
            break;
          case 'toca':
            a.vx = 0; a.vy = 0; a.x = TOCA.x; a.y = TOCA.y;
            a.timer -= dt;
            if (a.timer <= 0) { a.estado = 'para'; a.timer = rnd(1, 2); a.tocaT = rnd(16, 26); a.ang = rnd(0, TAU); }
            break;
          case 'brinca': {
            // o cão corre para baixo do drone e salta de contente
            const R = a.zona.rect;
            moveA(a, clamp(drone.x, R.x, R.x + R.w), clamp(drone.y, R.y, R.y + R.h), B.c, dt);
            if (a.salto <= 0 && dd < 70) a.salto = 0.45;
            if (aoT <= 0) { aoT = 4; texto('Ão ão!', a.x, a.y - 26); sfx('hop'); }
            a.timer -= dt;
            if (a.timer <= 0 || dd > 260) { a.estado = 'para'; a.timer = 1; }
            break;
          }
        }
      }
      a.x += a.vx * dt; a.y += a.vy * dt;
      const sp = Math.hypot(a.vx, a.vy);
      if (sp > 5) a.ang += difAng(a.ang, Math.atan2(a.vy, a.vx)) * Math.min(1, dt * 8);
      a.passo += sp * dt;
      a.x = clamp(a.x, 40, WW - 40); a.y = clamp(a.y, 40, WH - 40);
      if (a.tipo !== 'pato' && a.tipo !== 'patinho' && noLago(a.x, a.y, -6)) {
        const an = Math.atan2((a.y - LAGO.y) / LAGO.ry, (a.x - LAGO.x) / LAGO.rx);
        a.x = LAGO.x + Math.cos(an) * LAGO.rx * 1.02; a.y = LAGO.y + Math.sin(an) * LAGO.ry * 1.02;
      }
      if (a.zona && a.zona.rect && a.estado !== 'foge') { const R = a.zona.rect; a.x = clamp(a.x, R.x, R.x + R.w); a.y = clamp(a.y, R.y, R.y + R.h); }
      const semCopa = a.tipo === 'pato' || a.tipo === 'patinho' || a.tipo === 'vaca' || a.tipo === 'cao';
      a.escondido = a.estado === 'toca' || a.naToca || (!semCopa && !!sobCopa(a.x, a.y));
      if (a.estado === 'toca' || a.naToca) tocaGente = true;
    }
    S._toca = tocaGente;
    // a coruja: acorda e dorme; se o drone vier a correr esconde-se
    coruja.t -= dt; coruja.olha += dt;
    if (coruja.t <= 0) {
      coruja.acordada = !coruja.acordada; coruja.t = coruja.acordada ? rnd(8, 11) : rnd(5, 7);
      if (coruja.acordada && dist(drone.x, drone.y, CORUJA_ARV.x, CORUJA_ARV.y) < 500) { sfx('uuu'); texto('Uuh uuh!', CORUJA_ARV.x + 50, CORUJA_ARV.y - 60); }
    }
    if (coruja.acordada && voa && vd > DIF.SUSTO_V && dist(drone.x, drone.y, CORUJA_ARV.x + 50, CORUJA_ARV.y - 30) < 130) {
      coruja.acordada = false; coruja.t = 6; texto('Uuh!', CORUJA_ARV.x + 50, CORUJA_ARV.y - 60);
    }
  }

  /* ---------- carros, barcos, pessoas e o futebol ---------- */
  function atualizaCidade(dt) {
    for (const k of carros) {
      if (k.gelo > 0) {   // congelado: fica parado dentro do bloco de gelo (quem vai lá dentro está bem e quentinho)
        k.gelo -= dt;
        if (k.gelo <= 0) {
          k.gelo = 0;
          texto('Brrr! 🥶', k.x, k.y - 30, '#caf0f8');
          sfx('melt');
          for (let i = 0; i < 10; i++) parts.push({ x: k.x + rnd(-20, 20), y: k.y + rnd(-12, 12), vx: rnd(-60, 60), vy: rnd(-60, 60), t: 0, life: 0.7, tipo: 'gota', cor: '#90e0ef' });
        }
        if (k.x !== undefined) continue;
      }
      k.s += k.v * k.dir * dt;
      if (k.loop) { k.s = ((k.s % k.L.total) + k.L.total) % k.L.total; }
      else { if (k.s > k.L.total) { k.s = k.L.total; k.dir = -1; } if (k.s < 0) { k.s = 0; k.dir = 1; } }
      const p = posLinha(k.L, k.s);
      const ang = k.dir > 0 ? p.ang : p.ang + Math.PI;
      k.ang = ang;
      k.x = p.x + Math.cos(ang + Math.PI / 2) * 15; k.y = p.y + Math.sin(ang + Math.PI / 2) * 15;
    }
    for (const b of barcos) {
      b.th += b.sp * dt;
      b.x = LAGO.x + Math.cos(b.th) * b.rx; b.y = LAGO.y + Math.sin(b.th) * b.ry;
      b.ang = Math.atan2(Math.cos(b.th) * b.ry * Math.sign(b.sp), -Math.sin(b.th) * b.rx * Math.sign(b.sp));
    }
    olaT -= dt;
    const voa = drone.estado !== 'carrega';
    for (const p of pessoas) {
      if (!p.fixa) {
        p.k += p.v * p.dir * dt * (p.acena > 0 ? 0.2 : 1);
        if (p.k > 1) { p.k = 1; p.dir = -1; } if (p.k < 0) { p.k = 0; p.dir = 1; }
        const s = p.seg;
        p.x = s[0] + (s[2] - s[0]) * p.k; p.y = s[1] + (s[3] - s[1]) * p.k;
        p.ang = Math.atan2((s[3] - s[1]) * p.dir, (s[2] - s[0]) * p.dir);
        p.passo += dt * (p.acena > 0 ? 1 : 6);
      }
      const perto = voa && dist(p.x, p.y, drone.x, drone.y) < 160;
      p.acena = perto ? 1 : Math.max(0, p.acena - dt);
      if (perto && olaT <= 0) {
        olaT = 4;
        const OLA = { carro: ['Olá carro do gelo!', 'Que fresquinho!', 'Olá!'], robo: ['Olá robô!', 'Que robô grande!', 'Olá!'],
          mota: ['Olá mota!', 'Que rápida!', 'Uau, o cavalinho!', 'Vrum vrum!'], jet: ['Olá mota de água!', 'Splash!', 'Olá!'] };
        const ola = OLA[drone.modo] || ['Olá drone!', 'Olá!', 'Que giro!'];
        texto(escolhe(ola), p.x, p.y - 22);
      }
    }
    // futebol: quem está mais perto corre para a bola e chuta para a baliza do outro lado
    const b = bola;
    b.x += b.vx * dt; b.y += b.vy * dt;
    const atr = Math.exp(-1.3 * dt); b.vx *= atr; b.vy *= atr;
    if (b.y < CAMPO.y + 8) { b.y = CAMPO.y + 8; b.vy = Math.abs(b.vy); }
    if (b.y > CAMPO.y + CAMPO.h - 8) { b.y = CAMPO.y + CAMPO.h - 8; b.vy = -Math.abs(b.vy); }
    const golo = (b.x < CAMPO.x + 4 || b.x > CAMPO.x + CAMPO.w - 4) && Math.abs(b.y - (CAMPO.y + CAMPO.h / 2)) < 30;
    if (golo) { texto('Golo!', b.x, b.y - 20, '#ffe066'); b.x = CAMPO.x + CAMPO.w / 2; b.y = CAMPO.y + CAMPO.h / 2; b.vx = 0; b.vy = 0; }
    if (b.x < CAMPO.x + 6) { b.x = CAMPO.x + 6; b.vx = Math.abs(b.vx); }
    if (b.x > CAMPO.x + CAMPO.w - 6) { b.x = CAMPO.x + CAMPO.w - 6; b.vx = -Math.abs(b.vx); }
    for (let eq = 0; eq < 2; eq++) {
      let mel = null, md = 1e9;
      for (const k of criancas) if (k.eq === eq) { const d = dist(k.x, k.y, b.x, b.y); if (d < md) { md = d; mel = k; } }
      for (const k of criancas) {
        if (k.eq !== eq) continue;
        k.cd = Math.max(0, k.cd - dt);
        let tx, ty, v;
        if (k === mel) { tx = b.x; ty = b.y; v = 75; }
        else { tx = k.hx + (b.x - CAMPO.x - CAMPO.w / 2) * 0.4; ty = k.hy + (b.y - CAMPO.y - CAMPO.h / 2) * 0.3; v = 40; }
        const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy);
        if (d > 3) { k.x += dx / d * Math.min(v * dt, d); k.y += dy / d * Math.min(v * dt, d); k.ang = Math.atan2(dy, dx); k.passo += dt * 8; }
        if (k === mel && md < 12 && k.cd <= 0) {
          const gx = eq ? CAMPO.x : CAMPO.x + CAMPO.w, gy = CAMPO.y + CAMPO.h / 2 + rnd(-50, 50);
          const a = Math.atan2(gy - b.y, gx - b.x), f = rnd(130, 210);
          b.vx = Math.cos(a) * f; b.vy = Math.sin(a) * f; k.cd = 0.8;
        }
        k.acena = voa && dist(k.x, k.y, drone.x, drone.y) < 140 ? 1 : 0;
      }
    }
  }

  /* ---------- o álbum (por cima do jogo; o mundo fica parado) ---------- */
  function alternaAlbum(on) {
    const novo = on === undefined ? !al.on : !!on;
    if (novo === al.on) return al.on;
    al.on = novo; al.ver = -1; al.scroll = 0; al.play = 0; dNova = false;
    sfx(novo ? 'pop' : 'door');
    hum(0);
    if (novo && !album.length) diz('Ainda não há fotos. Carrega na máquina para tirar uma!', true);
    classes();
    return al.on;
  }
  function layoutAlbum() {
    const u = uHud(), pad = 16 * u, top = 88 * u;
    const cols = clamp(Math.floor((G.W - pad * 2) / (210 * u)), 2, 6);
    const gap = 14 * u;
    const tw = (G.W - pad * 2 - gap * (cols - 1)) / cols;
    const ih = (tw - 12 * u) * 2 / 3, th = ih + 50 * u;
    const n = album.length, rows = Math.ceil(n / cols);
    const total = rows * (th + gap);
    return { u: u, pad: pad, top: top, cols: cols, gap: gap, tw: tw, ih: ih, th: th, n: n, max: Math.max(0, total - (G.H - top - 12)) };
  }
  function rectMiniatura(L, i) {
    const col = i % L.cols, row = Math.floor(i / L.cols);
    return { x: L.pad + col * (L.tw + L.gap), y: L.top + row * (L.th + L.gap) - al.scroll, w: L.tw, h: L.th };
  }
  function layoutVer() {
    const u = uHud();
    let w = G.W * 0.74, h = w * 2 / 3;
    const maxH = G.H * 0.62;
    if (h > maxH) { h = maxH; w = h * 1.5; }
    const x = (G.W - w) / 2, y = (G.H - h) / 2 - 22 * u;
    return { u: u, x: x, y: y, w: w, h: h, lx: Math.max(44 * u, x - 54 * u), rx: Math.min(G.W - 44 * u, x + w + 54 * u), ay: y + h / 2, ar: 34 * u };
  }
  function atualizaAlbum(dt, pt) {
    const I = G.input;
    al.play += dt;
    const lista = listaAlbum();
    const fecharU = uHud();
    if (pt.clique && dist(pt.clique.x, pt.clique.y, 44 * fecharU, 44 * fecharU) < 34 * fecharU) {
      if (al.ver >= 0) { al.ver = -1; sfx('pop'); } else alternaAlbum(false);
      return;
    }
    if (al.ver >= 0) {
      if (!lista.length) { al.ver = -1; return; }
      const V = layoutVer();
      let muda = 0;
      if (I && I.justPressed('left')) muda = -1;
      if (I && I.justPressed('right')) muda = 1;
      if (pt.swipe) muda = pt.swipe < 0 ? 1 : -1;
      if (pt.clique) {
        const c = pt.clique;
        if (dist(c.x, c.y, V.lx, V.ay) < V.ar + 10) muda = -1;
        else if (dist(c.x, c.y, V.rx, V.ay) < V.ar + 10) muda = 1;
        else if (c.x > V.x && c.x < V.x + V.w && c.y > V.y && c.y < V.y + V.h) { al.play = 0; }   // tocar no vídeo recomeça-o
        else { al.ver = -1; sfx('pop'); return; }
      }
      if (muda) { al.ver = (al.ver + muda + lista.length) % lista.length; al.play = 0; sfx('pop'); }
    } else {
      const L = layoutAlbum();
      const d = I && I.drag;
      if (d && d.on && dNova) al.scroll = dScroll0 - d.dy;
      if (I && I.isHeld('down')) al.scroll += 600 * dt;
      if (I && I.isHeld('up')) al.scroll -= 600 * dt;
      al.scroll = clamp(al.scroll, 0, L.max);
      if (pt.clique) {
        for (let i = 0; i < lista.length; i++) {
          const R = rectMiniatura(L, i);
          if (pt.clique.x > R.x && pt.clique.x < R.x + R.w && pt.clique.y > R.y && pt.clique.y < R.y + R.h && pt.clique.y > L.top - 6) {
            al.ver = i; al.play = 0; sfx('pop');
            const it = lista[i];
            if (it) diz(it.label);
            break;
          }
        }
      }
    }
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  function escala() {
    const base = clamp(Math.min((G.W || 800) / 760, (G.H || 600) / 560), 0.55, 1.2);
    return base * (1 - 0.3 * (drone ? drone.alt : 0));
  }

  function desenhaTocaEcra(c, W, H, t) {
    const vs = Math.min(W / TW, H / TH) * 1.08;
    c.fillStyle = '#2b1a10'; c.fillRect(0, 0, W, H);
    c.save();
    c.translate(W / 2, H / 2); c.scale(vs, vs); c.translate(-TW / 2, -TH / 2);
    desenhaInterior(c, true);
    for (const tx of textos) { c.globalAlpha = Math.max(0, Math.min(1, (1 - tx.age / tx.life) * 2)); label(c, tx.t, tx.x, tx.y, 22, tx.cor, 'center', 'rgba(0,0,0,.55)'); }
    c.globalAlpha = 1;
    c.restore();
    const u = uHud();
    hud(c, u, t);
    if (popup) {
      c.globalAlpha = Math.min(1, popup.t * 2);
      const fs = 26 * u;
      c.font = 'bold ' + fs + 'px "Comic Sans MS", sans-serif';
      const tw = Math.min(W - 40, c.measureText(popup.txt).width + 40 * u);
      c.fillStyle = 'rgba(255,255,255,0.92)'; rr(c, W / 2 - tw / 2, H - 78 * u, tw, 48 * u, 24 * u); c.fill();
      label(c, popup.txt, W / 2, H - 54 * u, fs, '#1d3557', 'center', 'none');
      c.globalAlpha = 1;
    }
    if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(0.85, flash) + ')'; c.fillRect(0, 0, W, H); }
    if (al.on) desenhaAlbum(c, t);
  }

  S.draw = function (c, t) {
    const W = G.W, H = G.H;
    if (!drone || !mundoFeito) { c.fillStyle = '#a5d982'; c.fillRect(0, 0, W, H); return; }
    if (drone.modo === 'toca') { desenhaTocaEcra(c, W, H, t); return; }
    const vs = escala();
    const vw = W / vs, vh = H / vs;
    const x0 = camX - vw / 2, y0 = camY - vh / 2;
    c.save();
    c.translate(W / 2, H / 2); c.scale(vs, vs); c.translate(-camX, -camY);
    desenhaMundo(c, x0, y0, x0 + vw, y0 + vh);
    // o caminho do vídeo a gravar
    if (rec && rec.path.length > 1) {
      c.strokeStyle = 'rgba(255,77,109,0.55)'; c.lineWidth = 4; c.setLineDash([10, 10]); c.lineCap = 'round';
      c.beginPath(); rec.path.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.lineTo(drone.x, drone.y); c.stroke();
      c.setLineDash([]);
    }
    // o H a piscar quando a bateria está fraca
    if (((drone.bat < DIF.FRACA && drone.estado === 'voa') || drone.estado === 'volta') && !noChao()) {
      c.strokeStyle = 'rgba(255,214,10,' + (0.5 + 0.5 * Math.sin(tempo * 8)) + ')'; c.lineWidth = 8;
      circ(c, PAD.x, PAD.y, 70 + 8 * Math.sin(tempo * 4)); c.stroke();
    }
    desenhaOndinhas(c);
    if (drone.modo !== 'agua' && !noChao()) sombraDrone(c);
    desenhaDrone(c, tempo);
    desenhaBalao(c);
    desenhaPesca(c);
    desenhaParts(c);
    for (const tx of textos) {
      const a = 1 - tx.age / tx.life;
      c.globalAlpha = Math.max(0, Math.min(1, a * 2));
      label(c, tx.t, tx.x, tx.y, 22, tx.cor, 'center', 'rgba(0,0,0,.55)');
    }
    c.globalAlpha = 1;
    c.restore();

    const u = uHud();
    // o drone no ecrã
    const sx = W / 2 + (drone.x - camX) * vs, sy = H / 2 + (drone.y - camY) * vs;
    if (vento) desenhaVento(c, W, H);
    if (!noChao()) desenhaVisor(c, sx, sy, vs, t);
    if (rec) {   // moldura vermelha à volta do ecrã quando está a gravar
      c.strokeStyle = 'rgba(230,57,70,' + (0.55 + 0.25 * Math.sin(t * 5)) + ')'; c.lineWidth = 6;
      rr(c, 5, 5, W - 10, H - 10, 18); c.stroke();
    }
    setaCasa(c, sx, sy, u, t);
    if (drone.estado === 'carrega' && drone.bat < 0.995) {
      label(c, '🔌 A carregar ' + Math.floor(drone.bat * 100) + '%', sx, sy - 70 * Math.max(0.8, vs), 22 * u, '#ffffff', 'center', 'rgba(0,0,0,.6)');
    }
    joystick(c, u);
    hud(c, u, t);
    hudMoedas(c, u, t);
    hudBalde(c, u, vs, hudCesto(c, u, vs));
    desenhaVoaMercado(c, u, vs);
    hudLuta(c, u, t);
    miniMapa(c, u, t);
    if (voaFoto) fotoAVoar(c, u, sx, sy, vs);
    if (popup) {
      const a = Math.min(1, popup.t * 2);
      c.globalAlpha = a;
      const fs = 26 * u;
      c.font = 'bold ' + fs + 'px "Comic Sans MS", sans-serif';
      const tw = Math.min(W - 40, c.measureText(popup.txt).width + 40 * u);
      c.fillStyle = 'rgba(255,255,255,0.92)'; rr(c, W / 2 - tw / 2, H - 78 * u, tw, 48 * u, 24 * u); c.fill();
      label(c, popup.txt, W / 2, H - 54 * u, fs, '#1d3557', 'center', 'none');
      c.globalAlpha = 1;
    }
    if (drone.inicio && drone.estado === 'carrega' && tempo < 12) {
      const a = 0.65 + 0.35 * Math.sin(t * 4);
      c.globalAlpha = a;
      label(c, 'Arrasta no ecrã ou usa ◀ ▶ para voar!', W / 2, H * 0.3, 24 * u, '#ffffff', 'center', 'rgba(0,0,0,.55)');
      label(c, '📸 tira fotos   🎥 grava   🖼️ álbum', W / 2, H * 0.3 + 34 * u, 20 * u, '#ffffff', 'center', 'rgba(0,0,0,.55)');
      c.globalAlpha = 1;
    }
    if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(0.85, flash) + ')'; c.fillRect(0, 0, W, H); }
    if (loja.on) desenhaLoja(c, t);
    if (al.on) desenhaAlbum(c, t);
  };

  /* ---------- o mundo (também serve para as fotos e os vídeos) ---------- */
  function desenhaMundo(c, x0, y0, x1, y1) {
    VX0 = x0; VY0 = y0; VX1 = x1; VY1 = y1;
    chao(c, x0, y0, x1, y1);
    quinta(c);
    if (vis(HORTA.x + HORTA.w / 2, HORTA.y + HORTA.h / 2, 220)) desenhaHorta(c);
    estradas(c);
    if (vis(MERCADO.x + MERCADO.w / 2, MERCADO.y + MERCADO.h / 2, 320)) desenhaMercado(c);
    agua(c);
    if (drone && (drone.modo === 'agua' || drone.modo === 'jet')) desenhaPeixes(c);
    if (rasto.length) desenhaRasto(c);
    if (vis(CASCATA.x, CASCATA.y, 300)) cascata(c);
    if (vis(PONTE.x, PONTE.y, 120)) ponte(c);
    if (vis(CAMPO.x + 180, CAMPO.y + 120, 260)) campoFutebol(c);
    if (vis(PARQUE.x + 150, PARQUE.y + 110, 240)) parque(c);
    if (vis(LAMA.x, LAMA.y, 160)) lama(c);
    if (vis(TOCA.x, TOCA.y, 120)) toca(c);
    const veArena = !!arena && vis(CIDADE.x + CIDADE.w / 2, CIDADE.y + CIDADE.h / 2, 420);
    if (veArena) arenaChao(c);
    if (vis(JARDIM.x + 320, JARDIM.y + 280, 460)) jardim(c);
    for (const k of casas) if (vis(k.x + k.w / 2, k.y + k.h / 2, 120)) telhado(c, k.x, k.y, k.w, k.h, k.cor, k.vert);
    // sombras das árvores
    c.fillStyle = 'rgba(20,50,20,0.22)';
    cadaArvore(x0, y0, x1, y1, function (a) { if (vis(a.x, a.y, a.r + 20)) { elipse(c, a.x + a.r * 0.25, a.y + a.r * 0.32, a.r * 1.02, a.r * 0.92); c.fill(); } });
    // coisas no chão e na água
    for (const b of barcos) if (vis(b.x, b.y, 60)) barco(c, b);
    for (const a of animais) if ((a.tipo === 'pato' || a.tipo === 'patinho') && vis(a.x, a.y, 40)) bicho(c, a);
    for (const k of carros) if (vis(k.x, k.y, 50)) carro(c, k);
    if (veArena) arenaGente(c);
    desenhaGelos(c);
    if (jatos.length) desenhaJatos(c);
    for (const a of animais) if (a.tipo !== 'pato' && a.tipo !== 'patinho' && a.estado !== 'toca' && !a.naToca && vis(a.x, a.y, 50)) bicho(c, a);
    for (const a of animais) if (a.tipo === 'vaca' && a.come > 0 && vis(a.x, a.y, 50)) {   // a vaca a mastigar o que lhe demos
      const k = 0.7 + 0.3 * Math.abs(Math.sin(tempo * 9));
      emoji(c, a.comida || '🥕', a.x + Math.cos(a.ang) * 34, a.y + Math.sin(a.ang) * 34, 16 * k * Math.min(1, a.come));
    }
    for (const p of pessoas) if (vis(p.x, p.y, 40)) pessoa(c, p.x, p.y, p.ang, p.cor, p.cab, p.pele, p.acena, p.passo, 1);
    if (vis(CAMPO.x + 180, CAMPO.y + 120, 260)) {
      for (const k of criancas) pessoa(c, k.x, k.y, k.ang, k.eq ? '#e63946' : '#3a86ff', k.cab, k.pele, k.acena, k.passo, 0.8);
      c.fillStyle = '#fff'; circ(c, bola.x, bola.y, 4); c.fill();
      c.fillStyle = '#222'; circ(c, bola.x, bola.y, 1.6); c.fill();
    }
    if (vis(PARQUE.x + 150, PARQUE.y + 110, 240)) parqueGente(c);
    // as copas das árvores (por cima dos bichos escondidos)
    const baixo = droneBaixo();
    cadaArvore(x0, y0, x1, y1, function (a) {
      if (!vis(a.x, a.y, a.r + 20)) return;
      const espreita = baixo && dist(a.x, a.y, drone.x, drone.y) < a.r + 50;
      copa(c, a, espreita ? 0.42 : 1);
    });
    if (vis(CORUJA_ARV.x, CORUJA_ARV.y, 160)) desenhaCoruja(c);
    for (const p of passaros) if (vis(p.x, p.y, 120)) passaro(c, p);
  }

  function chao(c, x0, y0, x1, y1) {
    c.fillStyle = '#4f8a43'; c.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    const ax = Math.max(0, x0), ay = Math.max(0, y0), bx = Math.min(WW, x1), by = Math.min(WH, y1);
    if (bx <= ax || by <= ay) return;
    c.fillStyle = '#a5d982'; c.fillRect(ax, ay, bx - ax, by - ay);
    // o chão do bosque
    if (x1 > 2600) {
      c.fillStyle = '#6aa85a';
      c.beginPath(); c.moveTo(WW, ay - 60);
      for (let y = Math.floor((ay - 60) / 40) * 40; y <= by + 60; y += 40) c.lineTo(bordaX(y), y);
      c.lineTo(WW, by + 60); c.closePath(); c.fill();
      // o bosque escuro da coruja
      if (vis(ESCURO.x, ESCURO.y, ESCURO.r)) {
        const g = c.createRadialGradient(ESCURO.x, ESCURO.y, 40, ESCURO.x, ESCURO.y, ESCURO.r);
        g.addColorStop(0, 'rgba(20,40,40,0.55)'); g.addColorStop(0.7, 'rgba(20,40,40,0.35)'); g.addColorStop(1, 'rgba(20,40,40,0)');
        c.fillStyle = g; circ(c, ESCURO.x, ESCURO.y, ESCURO.r); c.fill();
      }
      for (const cl of CLAREIRAS) if (vis(cl.x, cl.y, cl.r + 30)) {
        c.fillStyle = 'rgba(176,224,128,0.55)'; circ(c, cl.x, cl.y, cl.r + 18); c.fill();
        c.fillStyle = '#a9dc85'; circ(c, cl.x, cl.y, cl.r - 6); c.fill();
      }
    }
    // tufos de relva, flores e cogumelos (sempre iguais para o mesmo sítio)
    const CEL = 70;
    const i0 = Math.floor(ax / CEL), i1 = Math.floor(bx / CEL), j0 = Math.floor(ay / CEL), j1 = Math.floor(by / CEL);
    const FL = ['#ffffff', '#ffd6e0', '#ffe066', '#cdb4ff', '#ff8fab'];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const h = hash(i, j, 1);
      if (h > 0.5) continue;
      const x = i * CEL + hash(i, j, 2) * CEL, y = j * CEL + hash(i, j, 3) * CEL;
      if (noBosque(x, y)) {
        if (h < 0.06) {   // cogumelo
          c.fillStyle = '#e63946'; circ(c, x, y, 5); c.fill();
          c.fillStyle = '#fff'; circ(c, x - 1.5, y - 1, 1.2); c.fill(); circ(c, x + 2, y + 1, 1); c.fill();
        } else { c.fillStyle = 'rgba(40,90,40,0.35)'; elipse(c, x, y, 7, 3.5, h * 20); c.fill(); }
      } else if (h < 0.14) {
        const cor = FL[Math.floor(hash(i, j, 4) * FL.length)];
        c.fillStyle = cor;
        circ(c, x, y, 3); c.fill(); circ(c, x + 6, y + 3, 2.6); c.fill(); circ(c, x + 2, y + 7, 2.8); c.fill();
        c.fillStyle = '#ffd60a'; circ(c, x, y, 1.1); c.fill();
      } else {
        c.strokeStyle = 'rgba(60,130,50,0.45)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.moveTo(x + 3, y); c.lineTo(x + 5, y - 6); c.stroke();
      }
    }
  }

  function quinta(c) {
    if (!vis(700, 700, 800)) return;
    for (const f of CAMPOS) {
      c.fillStyle = f.cor; c.fillRect(f.x, f.y, f.w, f.h);
      c.strokeStyle = f.risca; c.lineWidth = 6;
      c.beginPath();
      for (let y = f.y + 14; y < f.y + f.h; y += 26) { c.moveTo(f.x + 6, y); c.lineTo(f.x + f.w - 6, y); }
      c.stroke();
    }
    // o pasto das vacas com a cerca
    c.fillStyle = '#b6e08f'; c.fillRect(PASTO.x, PASTO.y, PASTO.w, PASTO.h);
    c.strokeStyle = '#8d6e4f'; c.lineWidth = 4; c.setLineDash([16, 8]);
    c.strokeRect(PASTO.x, PASTO.y, PASTO.w, PASTO.h); c.setLineDash([]);
    // um bebedouro
    c.fillStyle = '#6c757d'; rr(c, PASTO.x + 60, PASTO.y + PASTO.h - 80, 70, 26, 8); c.fill();
    c.fillStyle = '#7cc6f2'; rr(c, PASTO.x + 64, PASTO.y + PASTO.h - 76, 62, 18, 6); c.fill();
    // o celeiro vermelho
    telhado(c, CELEIRO.x, CELEIRO.y, CELEIRO.w, CELEIRO.h, '#c1121f', false);
    // fardos de palha no campo de trigo
    [[300, 300], [420, 420], [520, 280]].forEach(function (p) {
      c.fillStyle = '#e0b84a'; circ(c, p[0], p[1], 16); c.fill();
      c.strokeStyle = '#b8902a'; c.lineWidth = 2; circ(c, p[0], p[1], 10); c.stroke();
    });
  }

  function linha(c, L) { c.beginPath(); L.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); }

  function estradas(c) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    // caminhos de terra
    c.strokeStyle = '#d9b77e'; c.lineWidth = 36; linha(c, CAMINHO); linha(c, TRILHO);
    c.strokeStyle = '#e6c993'; c.lineWidth = 20; linha(c, CAMINHO); linha(c, TRILHO);
    // estradas de alcatrão
    c.strokeStyle = '#c9ccd1'; c.lineWidth = 74;
    for (const e of ESTRADAS) { c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.stroke(); }
    c.strokeStyle = '#7d8597'; c.lineWidth = 62;
    for (const e of ESTRADAS) { c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 4; c.setLineDash([26, 22]); c.lineCap = 'butt';
    for (const e of ESTRADAS) { c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.stroke(); }
    c.setLineDash([]); c.lineCap = 'round';
    // passadeira em frente ao parque
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let k = 0; k < 5; k++) c.fillRect(2150 + k * 14, 922, 8, 56);
  }

  function agua(c) {
    // o riacho que vem de cima da cascata e o rio até ao lago
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#3f8fc4'; c.lineWidth = 56; linha(c, RIO); c.lineWidth = 44; linha(c, RIO_CIMA);
    c.strokeStyle = '#5cb4e6'; c.lineWidth = 44; linha(c, RIO); c.lineWidth = 32; linha(c, RIO_CIMA);
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3; c.setLineDash([14, 30]);
    c.lineDashOffset = -tempo * 50; linha(c, RIO); linha(c, RIO_CIMA);
    c.setLineDash([]); c.lineDashOffset = 0;
    // o lago
    if (vis(LAGO.x, LAGO.y, LAGO.rx + 60)) {
      c.fillStyle = '#f1dca7'; elipse(c, LAGO.x, LAGO.y, LAGO.rx + 28, LAGO.ry + 26); c.fill();
      c.fillStyle = '#3f8fc4'; elipse(c, LAGO.x, LAGO.y, LAGO.rx, LAGO.ry); c.fill();
      c.fillStyle = '#5cb4e6'; elipse(c, LAGO.x, LAGO.y, LAGO.rx * 0.88, LAGO.ry * 0.85); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3;
      for (let k = 0; k < 7; k++) {
        const an = k * 0.9 + tempo * 0.05, x = LAGO.x + Math.cos(an) * LAGO.rx * 0.5, y = LAGO.y + Math.sin(an * 1.3) * LAGO.ry * 0.5;
        const f = (tempo * 0.4 + k * 0.37) % 1;
        c.globalAlpha = 1 - f; elipse(c, x, y, 10 + f * 30, 5 + f * 14); c.stroke();
      }
      c.globalAlpha = 1;
      // nenúfares
      [[1700, 2650], [1740, 2680], [2250, 2380], [2200, 2700]].forEach(function (p) {
        c.fillStyle = '#4caf50'; c.beginPath(); c.moveTo(p[0], p[1]); c.arc(p[0], p[1], 12, 0.4, TAU - 0.1); c.closePath(); c.fill();
        c.fillStyle = '#ff8fab'; circ(c, p[0] + 3, p[1] - 3, 3.5); c.fill();
      });
      // o pontão
      c.fillStyle = '#9c6b3f'; c.fillRect(1935, 2180, 30, 120);
      c.strokeStyle = '#7a5230'; c.lineWidth = 2;
      for (let y = 2186; y < 2300; y += 10) { c.beginPath(); c.moveTo(1935, y); c.lineTo(1965, y); c.stroke(); }
    }
  }

  function cascata(c) {
    // as rochas da falésia
    c.fillStyle = '#8d8f99';
    c.beginPath(); c.moveTo(3540, 520);
    for (let x = 3540; x <= 3990; x += 30) c.lineTo(x, 470 + 18 * Math.sin(x * 0.07));
    for (let x = 3990; x >= 3540; x -= 30) c.lineTo(x, 575 + 14 * Math.sin(x * 0.05 + 1));
    c.closePath(); c.fill();
    c.fillStyle = '#a7a9b3';
    for (let k = 0; k < 12; k++) { const x = 3560 + k * 37, y = 500 + 25 * hash(k, 3, 9); circ(c, x, y, 14 + 8 * hash(k, 4, 9)); c.fill(); }
    // o poço lá em baixo
    c.fillStyle = '#3f8fc4'; elipse(c, POCO.x, POCO.y, POCO.rx, POCO.ry); c.fill();
    c.fillStyle = '#5cb4e6'; elipse(c, POCO.x, POCO.y + 4, POCO.rx * 0.8, POCO.ry * 0.7); c.fill();
    // a água a cair
    const g = c.createLinearGradient(0, 460, 0, 610);
    g.addColorStop(0, '#9ad6f5'); g.addColorStop(1, '#ffffff');
    c.fillStyle = g; c.fillRect(3722, 462, 76, 140);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4;
    for (let k = 0; k < 6; k++) {
      const x = 3728 + k * 13, off = (tempo * 160 + k * 37) % 40;
      c.beginPath();
      for (let y = 462 - 40 + off; y < 600; y += 40) { c.moveTo(x, Math.max(462, y)); c.lineTo(x, Math.min(600, y + 22)); }
      c.stroke();
    }
    // espuma
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let k = 0; k < 10; k++) {
      const f = (tempo * 0.8 + k * 0.1) % 1, an = k * 1.7;
      circ(c, POCO.x + Math.cos(an) * (20 + f * 50), 610 + Math.sin(an) * (8 + f * 18), 9 * (1 - f) + 3); c.fill();
    }
  }

  function ponte(c) {
    c.save(); c.translate(PONTE.x, PONTE.y); c.rotate(0.12);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(-62, -14, 130, 36);
    c.fillStyle = '#b07d4f'; c.fillRect(-66, -18, 132, 36);
    c.strokeStyle = '#8a5d36'; c.lineWidth = 2;
    for (let x = -60; x < 66; x += 11) { c.beginPath(); c.moveTo(x, -18); c.lineTo(x, 18); c.stroke(); }
    c.fillStyle = '#7a5230'; c.fillRect(-66, -22, 132, 5); c.fillRect(-66, 17, 132, 5);
    c.restore();
  }

  function campoFutebol(c) {
    const C = CAMPO;
    c.fillStyle = '#4fae4f'; c.fillRect(C.x - 10, C.y - 10, C.w + 20, C.h + 20);
    for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#5cbf5c' : '#55b655'; c.fillRect(C.x + k * C.w / 8, C.y, C.w / 8, C.h); }
    c.strokeStyle = '#ffffff'; c.lineWidth = 3;
    c.strokeRect(C.x, C.y, C.w, C.h);
    c.beginPath(); c.moveTo(C.x + C.w / 2, C.y); c.lineTo(C.x + C.w / 2, C.y + C.h); c.stroke();
    circ(c, C.x + C.w / 2, C.y + C.h / 2, 34); c.stroke();
    c.strokeRect(C.x, C.y + C.h / 2 - 50, 46, 100); c.strokeRect(C.x + C.w - 46, C.y + C.h / 2 - 50, 46, 100);
    c.lineWidth = 4; c.strokeStyle = '#f8f9fa';
    c.strokeRect(C.x - 10, C.y + C.h / 2 - 28, 10, 56); c.strokeRect(C.x + C.w, C.y + C.h / 2 - 28, 10, 56);
  }

  function parque(c) {
    const P = PARQUE;
    c.fillStyle = '#f2d99b'; rr(c, P.x, P.y, P.w, P.h, 24); c.fill();
    c.strokeStyle = '#d4b46a'; c.lineWidth = 3; rr(c, P.x, P.y, P.w, P.h, 24); c.stroke();
    // baloiços
    c.strokeStyle = '#e63946'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(P.x + 30, P.y + 40); c.lineTo(P.x + 150, P.y + 40); c.stroke();
    c.fillStyle = '#457b9d'; circ(c, P.x + 30, P.y + 40, 6); c.fill(); circ(c, P.x + 150, P.y + 40, 6); c.fill();
    const bal = Math.sin(tempo * 2.4) * 16;
    c.fillStyle = '#6c4f3d'; c.fillRect(P.x + 110 - 9, P.y + 40 + bal - 4, 18, 8);
    // escorrega
    c.fillStyle = '#ffb703'; rr(c, P.x + 200, P.y + 30, 34, 110, 10); c.fill();
    c.fillStyle = '#fb8500'; rr(c, P.x + 206, P.y + 36, 22, 98, 8); c.fill();
    c.strokeStyle = '#6c757d'; c.lineWidth = 3;
    for (let y = P.y + 146; y < P.y + 180; y += 8) { c.beginPath(); c.moveTo(P.x + 202, y); c.lineTo(P.x + 232, y); c.stroke(); }
    // roda (carrossel)
    const rx = P.x + 80, ry = P.y + 160;
    c.fillStyle = '#90be6d'; circ(c, rx, ry, 36); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 4;
    for (let k = 0; k < 4; k++) { const a = tempo * 1.4 + k * Math.PI / 2; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(a) * 34, ry + Math.sin(a) * 34); c.stroke(); }
    // caixa de areia
    c.fillStyle = '#ffe8b0'; rr(c, P.x + 250, P.y + 160, 50, 50, 8); c.fill();
    c.fillStyle = '#e63946'; circ(c, P.x + 268, P.y + 182, 6); c.fill();
  }
  function parqueGente(c) {
    const P = PARQUE;
    for (const k of parqueK) {
      let x, y, ang = Math.PI / 2;
      if (k.tipo === 'baloico') { x = P.x + 110; y = P.y + 40 + Math.sin(tempo * 2.4) * 16; }
      else if (k.tipo === 'roda') { const a = tempo * 1.4; x = P.x + 80 + Math.cos(a) * 24; y = P.y + 160 + Math.sin(a) * 24; ang = a + Math.PI / 2; }
      else { const f = (tempo * 0.3) % 1; x = P.x + 217; y = f < 0.7 ? P.y + 176 - f / 0.7 * 140 : P.y + 36 + (f - 0.7) / 0.3 * 100; ang = f < 0.7 ? -Math.PI / 2 : Math.PI / 2; }
      const perto = drone.estado !== 'carrega' && dist(x, y, drone.x, drone.y) < 150 ? 1 : 0;
      pessoa(c, x, y, ang, k.cor, k.cab, k.pele, perto, tempo * 4, 0.8);
    }
  }

  function lama(c) {
    c.fillStyle = '#7a5a3a'; elipse(c, LAMA.x, LAMA.y, LAMA.rx, LAMA.ry); c.fill();
    c.fillStyle = '#8f6c48'; elipse(c, LAMA.x - 10, LAMA.y - 6, LAMA.rx * 0.7, LAMA.ry * 0.6); c.fill();
    c.fillStyle = 'rgba(60,40,20,0.5)';
    for (let k = 0; k < 6; k++) { circ(c, LAMA.x + Math.cos(k * 1.3) * 40, LAMA.y + Math.sin(k * 1.9) * 25, 6); c.fill(); }
  }
  function toca(c) {
    c.fillStyle = '#9c7a52'; circ(c, TOCA.x, TOCA.y, 34); c.fill();
    c.fillStyle = '#b08d62'; circ(c, TOCA.x - 6, TOCA.y - 6, 24); c.fill();
    c.fillStyle = '#2b1d12'; elipse(c, TOCA.x, TOCA.y + 6, 16, 11); c.fill();
    if (S._toca) {   // olhinhos lá dentro
      const pis = Math.sin(tempo * 3) > -0.9;
      if (pis) { c.fillStyle = '#ffd60a'; circ(c, TOCA.x - 5, TOCA.y + 5, 2.4); c.fill(); circ(c, TOCA.x + 5, TOCA.y + 5, 2.4); c.fill(); }
    }
  }

  function jardim(c) {
    const J = JARDIM;
    c.fillStyle = '#b9e89a'; c.fillRect(J.x, J.y, J.w, J.h);
    c.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = J.x; x < J.x + J.w; x += 40) c.fillRect(x, J.y, 20, J.h);
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.setLineDash([12, 6]);
    c.strokeRect(J.x, J.y, J.w, J.h); c.setLineDash([]);
    // caminho de pedras da casa ao portão
    c.fillStyle = '#d8d2c4';
    for (let k = 0; k < 9; k++) { elipse(c, 690 + k * 38, 1560 + Math.sin(k) * 6, 13, 9); c.fill(); }
    // a casa do Isaac
    telhado(c, CASA.x, CASA.y, CASA.w, CASA.h, '#e76f51', false);
    // painel solar
    c.fillStyle = '#1d3557'; c.fillRect(CASA.x + 30, CASA.y + 18, 60, 40);
    c.strokeStyle = '#a8dadc'; c.lineWidth = 1;
    for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(CASA.x + 30 + k * 15, CASA.y + 18); c.lineTo(CASA.x + 30 + k * 15, CASA.y + 58); c.stroke(); }
    // trampolim
    c.fillStyle = '#3a86ff'; circ(c, 520, 1760, 46); c.fill();
    c.fillStyle = '#1b1b1b'; circ(c, 520, 1760, 38); c.fill();
    // caixa de areia com balde
    c.fillStyle = '#c08a54'; rr(c, 880, 1420, 90, 70, 8); c.fill();
    c.fillStyle = '#ffe8b0'; rr(c, 886, 1426, 78, 58, 6); c.fill();
    c.fillStyle = '#ff006e'; circ(c, 910, 1450, 7); c.fill();
    // o heliporto H e o carregador
    c.fillStyle = '#dfe6e9'; circ(c, PAD.x, PAD.y, 52); c.fill();
    c.strokeStyle = '#ffd60a'; c.lineWidth = 6; circ(c, PAD.x, PAD.y, 44); c.stroke();
    c.fillStyle = '#2b2d42'; c.font = 'bold 54px "Comic Sans MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('H', PAD.x, PAD.y + 2);
    c.fillStyle = '#495057'; rr(c, PAD.x + 62, PAD.y - 18, 28, 36, 6); c.fill();
    c.fillStyle = '#ffd60a';
    c.beginPath(); c.moveTo(PAD.x + 78, PAD.y - 12); c.lineTo(PAD.x + 70, PAD.y + 2); c.lineTo(PAD.x + 77, PAD.y + 2); c.lineTo(PAD.x + 73, PAD.y + 13); c.lineTo(PAD.x + 83, PAD.y - 3); c.lineTo(PAD.x + 76, PAD.y - 3); c.closePath(); c.fill();
    c.strokeStyle = '#212529'; c.lineWidth = 3; c.beginPath(); c.moveTo(PAD.x + 62, PAD.y + 8); c.quadraticCurveTo(PAD.x + 50, PAD.y + 30, PAD.x + 30, PAD.y + 26); c.stroke();
  }

  function telhado(c, x, y, w, h, cor, vert) {
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 8, y + 10, w, h);
    c.fillStyle = cor; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(0,0,0,0.16)';
    if (vert) c.fillRect(x + w / 2, y, w / 2, h); else c.fillRect(x, y + h / 2, w, h / 2);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3;
    c.beginPath();
    if (vert) { c.moveTo(x + w / 2, y + 3); c.lineTo(x + w / 2, y + h - 3); } else { c.moveTo(x + 3, y + h / 2); c.lineTo(x + w - 3, y + h / 2); }
    c.stroke();
    c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1.5;
    if (vert) for (let yy = y + 10; yy < y + h; yy += 10) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
    else for (let xx = x + 10; xx < x + w; xx += 10) { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + h); c.stroke(); }
    c.fillStyle = '#6c584c'; c.fillRect(x + w * 0.72, y + h * 0.14, 12, 12);
  }

  function copa(c, a, alpha) {
    c.globalAlpha = alpha;
    if (a.pinho) {
      c.fillStyle = a.cor;
      c.beginPath();
      for (let k = 0; k < 16; k++) { const an = a.rot + k * TAU / 16, rr0 = k % 2 ? a.r * 0.62 : a.r; c.lineTo(a.x + Math.cos(an) * rr0, a.y + Math.sin(an) * rr0); }
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(160,220,150,0.25)';
      c.beginPath();
      for (let k = 0; k < 16; k++) { const an = a.rot + 0.2 + k * TAU / 16, rr0 = (k % 2 ? 0.35 : 0.6) * a.r; c.lineTo(a.x - a.r * 0.12 + Math.cos(an) * rr0, a.y - a.r * 0.12 + Math.sin(an) * rr0); }
      c.closePath(); c.fill();
    } else {
      c.fillStyle = a.cor;
      circ(c, a.x, a.y, a.r * 0.8); c.fill();
      for (const b of a.b) { circ(c, a.x + b[0], a.y + b[1], b[2]); c.fill(); }
      c.fillStyle = a.esc ? 'rgba(160,220,150,0.16)' : 'rgba(210,255,170,0.3)';
      circ(c, a.x - a.r * 0.28, a.y - a.r * 0.28, a.r * 0.45); c.fill();
    }
    if (a.especial === 'casa') casaDaArvore(c, a);
    if (a.especial === 'coruja') {
      c.fillStyle = '#2b1d12'; elipse(c, a.x + 18, a.y - 8, 13, 16); c.fill();
      if (!coruja || !coruja.acordada) {   // a dormir lá dentro: zzz
        label(c, 'z', a.x + 30, a.y - 30 - (tempo * 10) % 14, 14, '#e0fbfc', 'center', 'none');
      }
    }
    c.globalAlpha = 1;
  }
  function casaDaArvore(c, a) {
    // a escada de corda até ao chão
    c.strokeStyle = '#c9a66b'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(a.x + 24, a.y + 30); c.lineTo(a.x + 34, a.y + 100); c.moveTo(a.x + 38, a.y + 28); c.lineTo(a.x + 48, a.y + 98); c.stroke();
    for (let k = 0; k < 6; k++) { const f = k / 6; c.beginPath(); c.moveTo(a.x + 24 + f * 10, a.y + 30 + f * 70); c.lineTo(a.x + 38 + f * 10, a.y + 28 + f * 70); c.stroke(); }
    // o estrado e o telhadinho
    c.fillStyle = '#b07d4f'; c.fillRect(a.x - 36, a.y - 36, 72, 72);
    c.strokeStyle = '#8a5d36'; c.lineWidth = 2;
    for (let k = -30; k < 36; k += 10) { c.beginPath(); c.moveTo(a.x + k, a.y - 36); c.lineTo(a.x + k, a.y + 36); c.stroke(); }
    telhado(c, a.x - 26, a.y - 30, 52, 44, '#2a9d8f', true);
    // a bandeirinha
    c.strokeStyle = '#343a40'; c.lineWidth = 2; c.beginPath(); c.moveTo(a.x + 30, a.y - 34); c.lineTo(a.x + 30, a.y - 60); c.stroke();
    c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(a.x + 30, a.y - 60); c.lineTo(a.x + 48 + Math.sin(tempo * 6) * 3, a.y - 54); c.lineTo(a.x + 30, a.y - 48); c.closePath(); c.fill();
  }
  function desenhaCoruja(c) {
    if (!coruja || !coruja.acordada) return;
    const x = CORUJA_ARV.x + 50, y = CORUJA_ARV.y - 30;
    // o ramo
    c.strokeStyle = '#5a3d25'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(CORUJA_ARV.x + 20, CORUJA_ARV.y - 10); c.lineTo(x + 30, y + 10); c.stroke();
    // a coruja (vista de frente, que é mais fofo)
    c.fillStyle = '#8b5e3c'; elipse(c, x, y, 13, 15); c.fill();
    c.fillStyle = '#7a4f30'; c.beginPath(); c.moveTo(x - 11, y - 9); c.lineTo(x - 8, y - 20); c.lineTo(x - 3, y - 11); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + 11, y - 9); c.lineTo(x + 8, y - 20); c.lineTo(x + 3, y - 11); c.closePath(); c.fill();
    c.fillStyle = '#e9c9a0'; elipse(c, x, y - 3, 11, 9); c.fill();
    const pis = (coruja.olha % 3.5) < 0.15;
    const ox = clamp((drone.x - x) / 300, -1, 1) * 1.5, oy = clamp((drone.y - y) / 300, -1, 1) * 1.5;
    if (pis) {
      c.strokeStyle = '#3b2a1a'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x - 8, y - 4); c.lineTo(x - 2, y - 4); c.moveTo(x + 2, y - 4); c.lineTo(x + 8, y - 4); c.stroke();
    } else {
      c.fillStyle = '#ffd60a'; circ(c, x - 5, y - 4, 4.6); c.fill(); circ(c, x + 5, y - 4, 4.6); c.fill();
      c.fillStyle = '#1b1b1b'; circ(c, x - 5 + ox, y - 4 + oy, 2.2); c.fill(); circ(c, x + 5 + ox, y - 4 + oy, 2.2); c.fill();
    }
    c.fillStyle = '#f4a261'; c.beginPath(); c.moveTo(x - 2, y + 1); c.lineTo(x + 2, y + 1); c.lineTo(x, y + 5); c.closePath(); c.fill();
    c.fillStyle = '#e9c46a'; circ(c, x - 4, y + 14, 2); c.fill(); circ(c, x + 4, y + 14, 2); c.fill();
  }

  /* ---------- bichos (vistos de cima; a frente é para +x) ---------- */
  function bicho(c, a) {
    const pe = Math.sin(a.passo * 0.18) * 3;
    c.save(); c.translate(a.x, a.y);
    // sombra
    c.fillStyle = 'rgba(0,0,0,0.16)';
    const sz = { veado: 20, coelho: 10, raposa: 15, raposinho: 9, javali: 19, javalinho: 10, esquilo: 8, pato: 11, patinho: 6, cao: 13, vaca: 24 }[a.tipo] || 10;
    elipse(c, 3, 4, sz, sz * 0.6, a.ang); c.fill();
    if (a.salto > 0) c.translate(0, -Math.sin(a.salto / 0.45 * Math.PI) * 10);
    c.rotate(a.ang);
    switch (a.tipo) {
      case 'veado': {
        const k = a.peq ? 0.75 : 1; c.scale(k, k);
        c.fillStyle = '#4a3020';
        [[12, 8], [12, -8], [-12, 8], [-12, -8]].forEach(function (p, i) { circ(c, p[0] + (i % 2 ? pe : -pe), p[1], 3); c.fill(); });
        c.fillStyle = '#b07a4a'; elipse(c, 0, 0, 20, 10); c.fill();
        if (a.pintas) { c.fillStyle = 'rgba(255,255,255,0.7)'; [[-6, -3], [2, 3], [8, -2], [-10, 3], [-2, -5]].forEach(function (p) { circ(c, p[0], p[1], 1.6); c.fill(); }); }
        c.fillStyle = '#fff'; circ(c, -20, 0, 3.5); c.fill();
        c.fillStyle = '#a06a3c'; circ(c, 19, 0, 7); c.fill();
        c.fillStyle = '#5a3a22'; circ(c, 25, 0, 3); c.fill();
        c.fillStyle = '#c08a5a'; elipse(c, 16, -7, 4.5, 2.4, -0.5); c.fill(); elipse(c, 16, 7, 4.5, 2.4, 0.5); c.fill();
        if (a.macho) {
          c.strokeStyle = '#d4b483'; c.lineWidth = 2.4; c.lineCap = 'round';
          c.beginPath(); c.moveTo(18, -4); c.lineTo(11, -17); c.moveTo(14, -11); c.lineTo(19, -16);
          c.moveTo(18, 4); c.lineTo(11, 17); c.moveTo(14, 11); c.lineTo(19, 16); c.stroke();
        }
        break;
      }
      case 'coelho': {
        const hop = Math.abs(Math.sin(a.passo * 0.12));
        const k = 1 + 0.15 * hop; c.scale(k, k);
        const cor = a.cinza ? '#a89f91' : '#e7dfd3';
        c.fillStyle = cor; elipse(c, 0, 0, 10, 7); c.fill();
        c.fillStyle = '#fff'; circ(c, -10, 0, 3.2); c.fill();
        c.fillStyle = cor; circ(c, 9, 0, 5.5); c.fill();
        elipse(c, 1, -3.5, 7, 2.2, 0.15); c.fill(); elipse(c, 1, 3.5, 7, 2.2, -0.15); c.fill();
        c.fillStyle = '#ffb3c1'; elipse(c, 1, -3.5, 5, 1, 0.15); c.fill(); elipse(c, 1, 3.5, 5, 1, -0.15); c.fill();
        c.fillStyle = '#1b1b1b'; circ(c, 11, -2.6, 1); c.fill(); circ(c, 11, 2.6, 1); c.fill();
        break;
      }
      case 'raposa': case 'raposinho': {
        const k = a.tipo === 'raposinho' ? 0.62 : 1; c.scale(k, k);
        const ab = Math.sin(tempo * 4 + a.passo * 0.1) * 0.25;
        c.save(); c.rotate(ab);
        c.fillStyle = '#e8742f'; elipse(c, -20, 0, 11, 5.5); c.fill();
        c.fillStyle = '#fff'; circ(c, -29, 0, 3.6); c.fill();
        c.restore();
        c.fillStyle = '#2b1d12'; [[9, 6], [9, -6], [-8, 6], [-8, -6]].forEach(function (p, i) { circ(c, p[0] + (i % 2 ? pe : -pe), p[1], 2.4); c.fill(); });
        c.fillStyle = '#f08a3c'; elipse(c, 0, 0, 14, 7); c.fill();
        c.fillStyle = '#f08a3c'; circ(c, 13, 0, 6.5); c.fill();
        c.fillStyle = '#fff1e6'; c.beginPath(); c.moveTo(16, -4); c.lineTo(23, 0); c.lineTo(16, 4); c.closePath(); c.fill();
        c.fillStyle = '#2b1d12'; circ(c, 23, 0, 1.6); c.fill();
        c.beginPath(); c.moveTo(10, -4); c.lineTo(8, -11); c.lineTo(14, -6); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(10, 4); c.lineTo(8, 11); c.lineTo(14, 6); c.closePath(); c.fill();
        break;
      }
      case 'javali': case 'javalinho': {
        const bebe = a.tipo === 'javalinho', k = bebe ? 0.55 : 1; c.scale(k, k);
        c.fillStyle = '#2b1d12'; [[11, 9], [11, -9], [-11, 9], [-11, -9]].forEach(function (p, i) { circ(c, p[0] + (i % 2 ? pe : -pe), p[1], 3); c.fill(); });
        c.fillStyle = bebe ? '#a07850' : '#5b4636'; elipse(c, 0, 0, 19, 12); c.fill();
        if (bebe) { c.strokeStyle = '#d9b98c'; c.lineWidth = 2.4; [-6, 0, 6].forEach(function (yy) { c.beginPath(); c.moveTo(-14, yy); c.lineTo(12, yy * 0.8); c.stroke(); }); }
        else { c.strokeStyle = '#3b2c20'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 0); c.lineTo(10, 0); c.stroke(); }
        c.fillStyle = bebe ? '#8f6a45' : '#4d3a2c'; elipse(c, 17, 0, 8, 7); c.fill();
        c.fillStyle = '#c9a28a'; elipse(c, 24, 0, 3, 4); c.fill();
        c.fillStyle = '#5b4636'; circ(c, 25, -1.4, 0.9); c.fill(); circ(c, 25, 1.4, 0.9); c.fill();
        if (!bebe) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(21, -4); c.lineTo(25, -7); c.lineTo(22, -3); c.closePath(); c.fill(); c.beginPath(); c.moveTo(21, 4); c.lineTo(25, 7); c.lineTo(22, 3); c.closePath(); c.fill(); }
        c.fillStyle = bebe ? '#8f6a45' : '#4d3a2c'; c.beginPath(); c.moveTo(13, -5); c.lineTo(10, -10); c.lineTo(16, -6); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(13, 5); c.lineTo(10, 10); c.lineTo(16, 6); c.closePath(); c.fill();
        break;
      }
      case 'esquilo': {
        c.fillStyle = '#d9773a'; elipse(c, -9, 0, 8, 6.5); c.fill();
        c.strokeStyle = '#f2a65a'; c.lineWidth = 1.5; elipse(c, -9, 0, 5, 3.5); c.stroke();
        c.fillStyle = '#c0622b'; elipse(c, 0, 0, 7, 5); c.fill();
        circ(c, 7, 0, 4); c.fill();
        c.beginPath(); c.moveTo(6, -3); c.lineTo(5, -7); c.lineTo(8, -3.5); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(6, 3); c.lineTo(5, 7); c.lineTo(8, 3.5); c.closePath(); c.fill();
        c.fillStyle = '#1b1b1b'; circ(c, 9, -1.8, 0.9); c.fill(); circ(c, 9, 1.8, 0.9); c.fill();
        break;
      }
      case 'pato': case 'patinho': {
        const bebe = a.tipo === 'patinho';
        c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-6, -4); c.lineTo(-18, -9); c.moveTo(-6, 4); c.lineTo(-18, 9); c.stroke();
        if (bebe) {
          c.fillStyle = '#ffd60a'; elipse(c, 0, 0, 6, 4.5); c.fill(); circ(c, 5, 0, 3.4); c.fill();
          c.fillStyle = '#f77f00'; elipse(c, 8.5, 0, 2, 1.3); c.fill();
        } else {
          c.fillStyle = '#e9e4d8'; elipse(c, 0, 0, 11, 7); c.fill();
          c.fillStyle = '#a07850'; elipse(c, -2, 0, 7, 5); c.fill();
          c.fillStyle = '#2d8a4e'; circ(c, 9, 0, 5); c.fill();
          c.fillStyle = '#f4a261'; elipse(c, 14, 0, 3.2, 2); c.fill();
        }
        break;
      }
      case 'cao': {
        const ab = Math.sin(tempo * 14) * 0.6;
        c.strokeStyle = '#c48a3f'; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-12, 0); c.lineTo(-12 - Math.cos(ab) * 9, Math.sin(ab) * 9); c.stroke();
        c.fillStyle = '#5a3d25'; [[8, 6], [8, -6], [-8, 6], [-8, -6]].forEach(function (p, i) { circ(c, p[0] + (i % 2 ? pe : -pe), p[1], 2.4); c.fill(); });
        c.fillStyle = '#d9a55a'; elipse(c, 0, 0, 13, 7); c.fill();
        c.fillStyle = '#e63946'; c.fillRect(7, -5, 3, 10);
        c.fillStyle = '#d9a55a'; circ(c, 13, 0, 6); c.fill();
        c.fillStyle = '#a8742f'; elipse(c, 11, -5.5, 4, 2.4, -0.4); c.fill(); elipse(c, 11, 5.5, 4, 2.4, 0.4); c.fill();
        c.fillStyle = '#2b1d12'; circ(c, 19, 0, 1.8); c.fill();
        break;
      }
      case 'vaca': {
        c.fillStyle = '#495057'; [[14, 10], [14, -10], [-14, 10], [-14, -10]].forEach(function (p) { circ(c, p[0], p[1], 3.2); c.fill(); });
        c.fillStyle = '#f8f9fa'; elipse(c, 0, 0, 24, 13); c.fill();
        c.fillStyle = '#1b1b1b'; circ(c, -8, -4, 6); c.fill(); circ(c, 6, 5, 5); c.fill(); circ(c, 12, -6, 3.5); c.fill();
        c.fillStyle = '#f8f9fa'; elipse(c, 24, 0, 8, 7); c.fill();
        c.fillStyle = '#f4a6b7'; elipse(c, 31, 0, 4, 5); c.fill();
        c.fillStyle = '#d4b483'; circ(c, 22, -7, 2); c.fill(); circ(c, 22, 7, 2); c.fill();
        const ab = Math.sin(tempo * 3) * 0.4;
        c.strokeStyle = '#1b1b1b'; c.lineWidth = 2; c.beginPath(); c.moveTo(-24, 0); c.lineTo(-30, Math.sin(ab) * 6); c.stroke();
        break;
      }
    }
    c.restore();
    if (a.aviso > 0) label(c, '!', a.x, a.y - 22 - (1.2 - a.aviso) * 10, 22, '#ffd60a', 'center', 'rgba(0,0,0,.6)');
  }

  function passaro(c, p) {
    // sombra lá em baixo no chão
    c.fillStyle = 'rgba(0,0,0,0.12)'; elipse(c, p.x + 40, p.y + 55, 8, 4, p.dir); c.fill();
    c.save(); c.translate(p.x, p.y); c.rotate(p.dir);
    const f = Math.sin(p.fase);
    c.fillStyle = p.cor;
    c.beginPath(); c.moveTo(4, 0); c.lineTo(-3, -(10 + 4 * f)); c.lineTo(-7, -1); c.lineTo(-7, 1); c.lineTo(-3, 10 + 4 * f); c.closePath(); c.fill();
    c.fillStyle = '#f1faee'; elipse(c, 0, 0, 6.5, 3); c.fill();
    c.fillStyle = p.cor; circ(c, 5, 0, 2.8); c.fill();
    c.fillStyle = '#ffb703'; c.beginPath(); c.moveTo(7, -1); c.lineTo(10.5, 0); c.lineTo(7, 1); c.closePath(); c.fill();
    c.restore();
  }

  function pessoa(c, x, y, ang, cor, cab, pele, acena, passo, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = 'rgba(0,0,0,0.15)'; elipse(c, 3, 3, 9, 6); c.fill();
    c.rotate(ang);
    const bal = Math.sin(passo) * 3;
    c.fillStyle = pele;
    circ(c, 1 + bal, -8, 2.6); c.fill();
    if (acena > 0) {   // a acenar ao drone
      const w = Math.sin(tempo * 10) * 0.6;
      c.strokeStyle = pele; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 7); c.lineTo(5 + Math.cos(w) * 7, 9 + Math.sin(w) * 7); c.stroke();
      circ(c, 5 + Math.cos(w) * 9, 9 + Math.sin(w) * 9, 2.6); c.fill();
    } else { circ(c, 1 - bal, 8, 2.6); c.fill(); }
    c.fillStyle = cor; elipse(c, 0, 0, 5.5, 8.5); c.fill();
    c.fillStyle = pele; circ(c, 1, 0, 4.6); c.fill();
    c.fillStyle = cab; circ(c, -0.8, 0, 4.4); c.fill();
    c.restore();
  }

  function carro(c, k) {
    c.save(); c.translate(k.x, k.y); c.rotate(k.ang);
    c.fillStyle = 'rgba(0,0,0,0.22)'; rr(c, -18, -9, 42, 24, 6); c.fill();
    c.fillStyle = k.cor; rr(c, -21, -11, 42, 22, 6); c.fill();
    c.fillStyle = '#bde0fe'; rr(c, 4, -8, 7, 16, 2); c.fill(); rr(c, -15, -8, 5, 16, 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)'; rr(c, -9, -8, 12, 16, 3); c.fill();
    c.fillStyle = '#fff3b0'; circ(c, 20, -7, 2); c.fill(); circ(c, 20, 7, 2); c.fill();
    c.fillStyle = '#ff4d6d'; c.fillRect(-21, -9, 2, 4); c.fillRect(-21, 5, 2, 4);
    if (k.gelo > 0) {   // o bloco de gelo (a piscar quando está quase a descongelar)
      c.globalAlpha = k.gelo < 1 ? 0.55 + 0.4 * Math.sin(tempo * 20) : 1;
      c.fillStyle = 'rgba(173,232,244,0.62)'; rr(c, -28, -17, 56, 34, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.5; rr(c, -28, -17, 56, 34, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-22, -11); c.lineTo(-10, -11); c.moveTo(-22, -6); c.lineTo(-16, -6); c.moveTo(12, 10); c.lineTo(22, 10); c.stroke();
      c.globalAlpha = 1;
    }
    c.restore();
    if (k.gelo > 0) {   // brilhinhos à volta
      for (let i = 0; i < 4; i++) {
        const f = Math.sin(tempo * 5 + i * 1.7);
        if (f < 0.2) continue;
        const sx = k.x + Math.cos(i * 1.9) * 26, sy = k.y + Math.sin(i * 2.3) * 20, r = 5 * f;
        c.strokeStyle = '#ffffff'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(sx - r, sy); c.lineTo(sx + r, sy); c.moveTo(sx, sy - r); c.lineTo(sx, sy + r); c.stroke();
      }
    }
  }

  function barco(c, b) {
    if (b.molha > 0) {   // molhado pelo jato da mota de água: gotinhas à volta
      c.fillStyle = 'rgba(202,240,248,' + Math.min(1, b.molha) + ')';
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + tempo * 3; circ(c, b.x + Math.cos(a) * (22 + (i % 3) * 5), b.y + Math.sin(a) * (16 + (i % 2) * 5), 2.6); c.fill(); }
    }
    c.save(); c.translate(b.x, b.y); c.rotate(b.ang);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-16, -6); c.lineTo(-40, -14); c.moveTo(-16, 6); c.lineTo(-40, 14); c.stroke();
    if (b.tipo === 'vela') {
      c.fillStyle = '#f8f9fa'; c.beginPath(); c.moveTo(24, 0); c.lineTo(8, -10); c.lineTo(-18, -9); c.lineTo(-18, 9); c.lineTo(8, 10); c.closePath(); c.fill();
      c.fillStyle = '#c08a54'; c.beginPath(); c.moveTo(19, 0); c.lineTo(7, -7); c.lineTo(-14, -6); c.lineTo(-14, 6); c.lineTo(7, 7); c.closePath(); c.fill();
      c.fillStyle = b.cor; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(-6, 13 + Math.sin(tempo * 2) * 2, -16, 2); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(-4, 8, -10, 1); c.closePath(); c.fill();
      c.fillStyle = '#495057'; circ(c, 4, 0, 2.2); c.fill();
    } else {
      c.fillStyle = b.cor; c.beginPath(); c.moveTo(18, 0); c.lineTo(6, -8); c.lineTo(-14, -7); c.lineTo(-14, 7); c.lineTo(6, 8); c.closePath(); c.fill();
      const re = Math.sin(tempo * 3) * 0.5;
      c.strokeStyle = '#8a5d36'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(0, -6); c.lineTo(-4 + Math.cos(re) * 2, -20); c.moveTo(0, 6); c.lineTo(-4 + Math.cos(re) * 2, 20); c.stroke();
      c.restore();
      pessoa(c, b.x, b.y, b.ang, '#ffb703', '#6b4423', '#f2c6a0', drone && dist(b.x, b.y, drone.x, drone.y) < 150 ? 1 : 0, 0, 0.9);
      return;
    }
    c.restore();
  }

  /* ---------- o drone ---------- */
  function sombraDrone(c) {
    const d = drone, h = d.hgt;
    const so = 6 + 64 * h;
    const k = 1 - 0.45 * h;
    c.save(); c.translate(d.x + so, d.y + so * 1.2); c.rotate(d.ang); c.scale(k, k);
    c.fillStyle = 'rgba(0,0,0,' + (0.3 - 0.13 * h) + ')';
    rr(c, -15, -12, 30, 24, 8); c.fill();
    for (let q = 0; q < 4; q++) { const a = Math.PI / 4 + q * Math.PI / 2; circ(c, Math.cos(a) * 26, Math.sin(a) * 26, 13); c.fill(); }
    c.restore();
  }
  function desenhaDrone(c, t) {
    const d = drone;
    if (d.modo === 'carro') { carroGelo(c, d, t); return; }
    if (d.modo === 'mota') { motaCima(c, d, t); return; }
    if (d.modo === 'jet') { jetCima(c, d, t); return; }
    if (d.modo === 'robo') { roboLuta(c, d.x, d.y, d.ang, 1.15, '#4895ef', '#ffd60a', { soco: d.soco, lado: d.lado, wob: d.wob, escudo: d.escudo > 0, passo: d.prop, estrela: true }); return; }
    const spd = Math.hypot(d.vx, d.vy), tilt = clamp(spd / DIF.VMAX_ALTO, 0, 1);
    const k = 1 + 0.45 * d.hgt;
    c.save();
    c.translate(d.x, d.y + (d.estado === 'carrega' ? 0 : Math.sin(t * 3) * 1.5));
    c.rotate(d.ang + d.wob * Math.sin(t * 22) * 0.3);
    c.scale(k * (1 - 0.13 * tilt), k);
    // drone de água: as boias amarelas
    if (d.modo === 'agua') { c.fillStyle = '#ffd166'; c.strokeStyle = '#e09f3e'; c.lineWidth = 2; rr(c, -34, -30, 68, 12, 6); c.fill(); c.stroke(); rr(c, -34, 18, 68, 12, 6); c.fill(); c.stroke(); }
    // braços
    c.strokeStyle = '#495057'; c.lineWidth = 6; c.lineCap = 'round';
    for (let q = 0; q < 4; q++) { const a = Math.PI / 4 + q * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); c.stroke(); }
    // hélices
    for (let q = 0; q < 4; q++) {
      const a = Math.PI / 4 + q * Math.PI / 2, mx = Math.cos(a) * 26, my = Math.sin(a) * 26;
      const roda = d.prop * (q % 2 ? 1 : -1);
      if (d.estado !== 'carrega' || d.auto) { c.fillStyle = 'rgba(255,255,255,0.38)'; circ(c, mx, my, 15); c.fill(); }
      c.save(); c.translate(mx, my); c.rotate(roda);
      c.fillStyle = 'rgba(52,58,64,0.75)';
      rr(c, -15, -2, 30, 4, 2); c.fill();
      c.restore();
      c.fillStyle = q < 2 ? '#ff8c42' : '#343a40'; circ(c, mx, my, 4.5); c.fill();
    }
    // corpo
    const ci = loja.tem.cor ? loja.cor : 0;   // 7.ª ronda: as cores novas da loja
    c.fillStyle = COR_DRONE[ci]; rr(c, -17, -13, 34, 26, 10); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2; rr(c, -17, -13, 34, 26, 10); c.stroke();
    c.fillStyle = COR_RISCA[ci]; rr(c, -6, -13, 7, 26, 3); c.fill();
    // olhinhos (a câmara) à frente
    c.fillStyle = '#1b1b1b'; circ(c, 10, -6, 3.6); c.fill(); circ(c, 10, 6, 3.6); c.fill();
    c.fillStyle = '#ffffff'; circ(c, 11, -7, 1.2); c.fill(); circ(c, 11, 5, 1.2); c.fill();
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.5; c.beginPath(); c.arc(13, 0, 3, -1.1, 1.1); c.stroke();
    // luz a piscar atrás (vermelha a gravar)
    const pis = (t * (rec ? 4 : 1.6)) % 1 < 0.5;
    c.fillStyle = pis ? (rec ? '#ff0033' : '#ff4d6d') : '#7a1f2e'; circ(c, -14, 0, 3.4); c.fill();
    c.fillStyle = (t * 1.6 + 0.5) % 1 < 0.5 ? '#52b788' : '#1b4332'; circ(c, 15, -11, 1.8); c.fill(); circ(c, 15, 11, 1.8); c.fill();
    enfeitesDrone(c, t);   // 7.ª ronda: o boné e as luzes de festa
    c.restore();
  }

  /* ---------- 3.ª ronda: o carro do gelo, os robôs e as lutas (vistos de cima; a frente é para +x) ---------- */
  // o carro de gelo é um carro de Fórmula 1 (pedido do Isaac: "igual à corrida da Fórmula 1", com uma pessoa lá dentro),
  // visto de cima: rodas grandes de fora, asa à frente e atrás, o piloto de capacete amarelo e o canhão de gelo no nariz
  function carroGelo(c, d, t) {
    c.save(); c.translate(d.x, d.y);
    c.rotate(d.ang + d.wob * Math.sin(t * 22) * 0.2);
    c.fillStyle = 'rgba(0,0,0,0.22)'; rr(c, -34, -16, 76, 36, 12); c.fill();
    // asa de trás
    c.fillStyle = '#1d3557'; rr(c, -38, -17, 9, 34, 3); c.fill();
    c.fillStyle = '#e63946'; rr(c, -36, -15, 5, 30, 2); c.fill();
    // rodas grandes, de fora (como os carros de F1)
    c.fillStyle = '#212529';
    [[-28, -21], [-28, 12], [14, -19], [14, 11]].forEach(function (p, i) { rr(c, p[0], p[1], i < 2 ? 15 : 12, i < 2 ? 9 : 8, 3); c.fill(); });
    c.strokeStyle = '#495057'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-21, -12); c.lineTo(-21, 12); c.moveTo(20, -11); c.lineTo(20, 11); c.stroke();   // braços das rodas
    // o corpo: vermelho com riscas azuis de gelo
    c.fillStyle = '#e63946';
    c.beginPath(); c.moveTo(-30, -10); c.lineTo(-6, -11); c.quadraticCurveTo(8, -7, 34, -3); c.lineTo(36, 0); c.lineTo(34, 3); c.quadraticCurveTo(8, 7, -6, 11); c.lineTo(-30, 10); c.closePath(); c.fill();
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.moveTo(-28, -2); c.lineTo(30, -1); c.lineTo(30, 1); c.lineTo(-28, 2); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; circ(c, -16, 0, 6); c.fill();
    c.fillStyle = '#1b1b1b'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('5', -16, 0.5);
    // asa da frente
    c.fillStyle = '#1d3557'; rr(c, 30, -16, 7, 32, 3); c.fill();
    c.fillStyle = '#4cc9f0'; rr(c, 32, -14, 3, 28, 1.5); c.fill();
    // o canhão de gelo no nariz
    const rc = d.soco * 5;
    c.fillStyle = '#90e0ef'; rr(c, 22 - rc, -3, 20, 6, 3); c.fill();
    c.fillStyle = '#ffffff'; circ(c, 42 - rc, 0, 4); c.fill();
    // o piloto lá dentro: capacete amarelo com viseira, bem à vista
    c.fillStyle = '#1b1b1b'; elipse(c, 2, 0, 11, 8); c.fill();                 // o buraco do cockpit
    c.fillStyle = '#ffd60a'; circ(c, 3, 0, 7.5); c.fill();                     // capacete
    c.strokeStyle = '#e09f3e'; c.lineWidth = 1.2; circ(c, 3, 0, 7.5); c.stroke();
    c.fillStyle = '#1d3557'; c.beginPath(); c.arc(3, 0, 7.5, -0.8, 0.8); c.closePath(); c.fill();   // viseira
    c.fillStyle = 'rgba(255,255,255,0.75)'; circ(c, 7.5, -2.5, 1.4); c.fill();
    c.fillStyle = '#e63946'; rr(c, -4, -1.2, 6, 2.4, 1.2); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2; c.beginPath(); c.arc(3, 0, 11, -1.2, 1.2); c.stroke();   // o arco de proteção
    c.restore();
  }
  /* ---------- 4.ª ronda: a mota de corrida e a mota de água (vistas de cima; a frente é para +x) ---------- */
  // o piloto: pequenino, fato cor de laranja como o drone e capacete branco, deitado para a frente
  function pilotoCima(c, x, k) {
    c.save(); c.translate(x, 0); c.scale(k, k);
    c.strokeStyle = '#ff8c42'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-2, -5); c.lineTo(12, -10); c.moveTo(-2, 5); c.lineTo(12, 10); c.stroke();   // braços ao guiador
    c.fillStyle = '#212529'; circ(c, 12, -10, 2.4); c.fill(); circ(c, 12, 10, 2.4); c.fill();          // luvas
    c.fillStyle = '#ff8c42'; elipse(c, -6, 0, 11, 7.5); c.fill();                                    // costas
    c.fillStyle = '#e76f51'; rr(c, -14, -2, 14, 4, 2); c.fill();                                     // a risca do fato
    c.fillStyle = '#ffffff'; circ(c, 5, 0, 7); c.fill();                                             // capacete
    c.strokeStyle = '#adb5bd'; c.lineWidth = 1.2; circ(c, 5, 0, 7); c.stroke();
    c.fillStyle = '#ff8c42'; rr(c, -1, -1.6, 10, 3.2, 1.6); c.fill();
    c.fillStyle = '#1d3557'; c.beginPath(); c.arc(5, 0, 7, -0.9, 0.9); c.closePath(); c.fill();     // viseira
    c.fillStyle = 'rgba(255,255,255,0.7)'; circ(c, 9.5, -2.5, 1.3); c.fill();
    c.restore();
  }
  function motaCima(c, d, t) {
    const cav = d.cav || 0, sp = Math.hypot(d.vx, d.vy), ang = d.ang + d.wob * Math.sin(t * 22) * 0.2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // as sombras: a de trás fica colada; a da frente afasta-se quando a roda da frente sobe (o cavalinho)
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.save(); c.translate(d.x + 3, d.y + 4); c.rotate(ang); elipse(c, -12, 0, 20, 8); c.fill(); c.restore();
    const so = cav * 30;
    c.save(); c.translate(d.x + 3 + so * 0.6, d.y + 4 + so * 0.8); c.rotate(ang);
    c.fillStyle = 'rgba(0,0,0,' + (0.25 - 0.1 * cav) + ')'; elipse(c, 16, 0, 16 - cav * 4, 7 - cav * 2); c.fill(); c.restore();
    c.save(); c.translate(d.x, d.y); c.rotate(ang);
    // riscos de velocidade
    if (sp > 420) {
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const yy = -12 + i * 8, ll = 18 + ((t * 500 + i * 37) % 30); c.beginPath(); c.moveTo(-36 - ll, yy); c.lineTo(-36, yy); c.stroke(); }
    }
    // a parte de trás (fica no chão): roda de trás, escape e cauda
    c.fillStyle = '#212529'; rr(c, -34, -4.5, 18, 9, 4.5); c.fill();
    c.fillStyle = '#6c757d'; rr(c, -30, -1, 10, 2, 1); c.fill();
    c.fillStyle = '#adb5bd'; rr(c, -30, 6, 16, 4, 2); c.fill();                       // escape
    c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(-28, -6); c.lineTo(-6, -8); c.lineTo(-6, 8); c.lineTo(-28, 6); c.quadraticCurveTo(-32, 0, -28, -6); c.fill();
    c.fillStyle = '#ffffff'; rr(c, -26, -1.5, 14, 3, 1.5); c.fill();
    c.fillStyle = '#ff4d6d'; circ(c, -29, 0, 2); c.fill();                            // farolim
    // a parte da frente: no cavalinho sobe para a câmara (maior e mais clara)
    c.save();
    c.translate(-20, 0); c.scale(1 + 0.45 * cav, 1 + 0.35 * cav); c.translate(20, 0);
    c.fillStyle = '#212529'; rr(c, 14, -4, 18, 8, 4); c.fill();                         // roda da frente
    c.fillStyle = '#6c757d'; rr(c, 18, -1, 10, 2, 1); c.fill();
    c.fillStyle = cav > 0.15 ? '#ff5a66' : '#e63946';                                 // carenagem
    c.beginPath(); c.moveTo(-8, -9); c.lineTo(14, -8); c.quadraticCurveTo(28, -4, 30, 0); c.quadraticCurveTo(28, 4, 14, 8); c.lineTo(-8, 9); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-4, -4); c.lineTo(22, -3); c.lineTo(22, 3); c.lineTo(-4, 4); c.closePath(); c.fill();
    c.fillStyle = '#e63946'; rr(c, 0, -1.5, 18, 3, 1.5); c.fill();
    c.fillStyle = '#ffd60a'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('1', 6, -5.5);
    c.fillStyle = 'rgba(76,201,240,0.7)'; c.beginPath(); c.moveTo(16, -6); c.quadraticCurveTo(24, 0, 16, 6); c.lineTo(13, 0); c.closePath(); c.fill();   // vidro
    c.fillStyle = '#fff3b0'; circ(c, 29, 0, 2.6); c.fill();                           // farol
    c.strokeStyle = '#343a40'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(11, -11); c.lineTo(11, 11); c.stroke();   // guiador
    pilotoCima(c, -4, 1.3);
    if (cav > 0.05) { c.fillStyle = 'rgba(255,255,255,' + (0.25 * cav / DIF.CAV_MAX) + ')'; elipse(c, 8, 0, 22, 11); c.fill(); }
    c.restore();
    c.restore();
    // o pó a sair da roda de trás no cavalinho
    if (cav > 0.25) emoji(c, '💨', d.x - ca * 44, d.y - sa * 44, 18);
  }
  function jetCima(c, d, t) {
    const ang = d.ang + Math.sin(t * 3) * 0.04 + d.wob * Math.sin(t * 22) * 0.15, v = d.vel || 0;
    c.save(); c.translate(d.x, d.y + Math.sin(t * 4) * 1.2); c.rotate(ang);
    c.fillStyle = 'rgba(0,40,80,0.28)'; elipse(c, 2, 4, 36, 15); c.fill();
    // a espuma à frente
    if (v > 60) {
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
      const s = clamp(v / DIF.VJET, 0, 1) * 10;
      c.beginPath(); c.moveTo(34, -2); c.quadraticCurveTo(26, -16 - s, 8, -18 - s); c.moveTo(34, 2); c.quadraticCurveTo(26, 16 + s, 8, 18 + s); c.stroke();
    }
    // o casco vermelho e branco
    c.fillStyle = '#e63946';
    c.beginPath(); c.moveTo(38, 0); c.quadraticCurveTo(28, -15, 6, -15); c.lineTo(-28, -13); c.quadraticCurveTo(-35, 0, -28, 13); c.lineTo(6, 15); c.quadraticCurveTo(28, 15, 38, 0); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(32, 0); c.quadraticCurveTo(24, -10, 6, -10); c.lineTo(-24, -9); c.quadraticCurveTo(-29, 0, -24, 9); c.lineTo(6, 10); c.quadraticCurveTo(24, 10, 32, 0); c.closePath(); c.fill();
    c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(30, 0); c.lineTo(14, -5); c.lineTo(14, 5); c.closePath(); c.fill();
    c.fillStyle = '#1d3557'; rr(c, -22, -12.5, 30, 2.5, 1.2); c.fill(); rr(c, -22, 10, 30, 2.5, 1.2); c.fill();
    c.fillStyle = '#212529'; rr(c, -24, -5.5, 26, 11, 5.5); c.fill();                // banco
    c.fillStyle = '#495057'; rr(c, -34, -4, 6, 8, 2); c.fill();                        // o jato de trás
    c.strokeStyle = '#343a40'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(12, -11); c.lineTo(12, 11); c.stroke();
    pilotoCima(c, -4, 1.3);
    c.restore();
  }
  function desenhaRasto(c) {
    for (const r of rasto) {
      if (!vis(r.x, r.y, 40)) continue;
      const f = r.t / 1.3, w = 8 + f * 26;
      c.fillStyle = 'rgba(255,255,255,' + (0.55 * (1 - f)) + ')';
      const px = -Math.sin(r.ang), py = Math.cos(r.ang);
      circ(c, r.x + px * w * 0.5, r.y + py * w * 0.5, 5 + f * 5); c.fill();
      circ(c, r.x - px * w * 0.5, r.y - py * w * 0.5, 5 + f * 5); c.fill();
      if (f < 0.4) { c.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - f / 0.4)) + ')'; circ(c, r.x, r.y, 6); c.fill(); }
    }
  }
  function desenhaJatos(c) {
    for (const j of jatos) {
      if (!vis(j.x, j.y, 20)) continue;
      const a = 1 - j.t / DIF.JATO_VIDA;
      c.fillStyle = 'rgba(144,224,239,' + (0.5 + 0.5 * a) + ')'; circ(c, j.x, j.y, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.9)'; circ(c, j.x - 1.5, j.y - 1.5, 2.4); c.fill();
      c.fillStyle = 'rgba(144,224,239,0.45)'; circ(c, j.x - j.vx * 0.02, j.y - j.vy * 0.02, 4); c.fill();
    }
  }
  function roboLuta(c, x, y, ang, k, cor, cor2, o) {
    o = o || {};
    const t = tempo;
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,0.2)'; elipse(c, 5 * k, 7 * k, 30 * k, 26 * k); c.fill();
    c.rotate(ang + (o.wob || 0) * Math.sin(t * 25) * 0.3);
    c.scale(k, k);
    const pas = Math.sin((o.passo || 0) * 0.12) * 5;
    // pés
    c.fillStyle = '#495057'; rr(c, -14 + pas, -20, 18, 12, 5); c.fill(); rr(c, -14 - pas, 8, 18, 12, 5); c.fill();
    // braços e punhos (um soco com cada mão)
    const s = o.soco || 0;
    [[-22, o.lado ? s : 0], [22, o.lado ? 0 : s]].forEach(function (b) {
      c.strokeStyle = '#6c757d'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, b[0]); c.lineTo(10 + b[1] * 26, b[0] * 0.8); c.stroke();
      c.fillStyle = cor2; circ(c, 12 + b[1] * 26, b[0] * 0.8, 9); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; circ(c, 12 + b[1] * 26, b[0] * 0.8, 9); c.stroke();
    });
    // corpo
    c.fillStyle = cor; rr(c, -17, -24, 32, 48, 10); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; rr(c, -17, -24, 32, 48, 10); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, -13, -18, 8, 36, 4); c.fill();
    c.fillStyle = cor2; circ(c, -2, -24, 7); c.fill(); circ(c, -2, 24, 7); c.fill();
    if (o.estrela) { c.fillStyle = '#ffd60a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 3 : 7; c.lineTo(-8 + Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
    // cabeça com o visor e os olhos
    c.fillStyle = '#dee2e6'; circ(c, 4, 0, 13); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2; circ(c, 4, 0, 13); c.stroke();
    c.fillStyle = '#1d3557'; rr(c, 9, -10, 8, 20, 4); c.fill();
    if (o.tonto) {
      c.strokeStyle = '#ffd60a'; c.lineWidth = 1.6;
      circ(c, 13, -5, 2.6); c.stroke(); circ(c, 13, 5, 2.6); c.stroke();
    } else if ((t * 0.7 + x * 0.01) % 3 > 0.12) {
      c.fillStyle = o.carga > 0 ? '#ff8fab' : '#4cc9f0'; circ(c, 13, -5, 2.6); c.fill(); circ(c, 13, 5, 2.6); c.fill();
    }
    // a antena
    c.strokeStyle = '#6c757d'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, 0); c.lineTo(-10, -8); c.stroke();
    c.fillStyle = (t * 2) % 1 < 0.5 ? cor2 : '#ffd60a'; circ(c, -10, -8, 3.2); c.fill();
    c.restore();
    if (o.tonto) for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3; emoji(c, '⭐', x + Math.cos(a) * 20 * k, y - 30 * k + Math.sin(a) * 8 * k, 13 * k); }
    if (o.escudo) {
      c.fillStyle = 'rgba(76,201,240,0.18)'; circ(c, x, y, 42 * k); c.fill();
      c.strokeStyle = 'rgba(76,201,240,' + (0.7 + 0.3 * Math.sin(t * 12)) + ')'; c.lineWidth = 4; circ(c, x, y, 42 * k); c.stroke();
    }
    if (o.carga > 0) label(c, '!', x, y - 44 * k, 26, '#ff4d6d', 'center', 'rgba(0,0,0,.6)');
  }
  function desenhaGelos(c) {
    for (const g of gelos) {
      if (!vis(g.x, g.y, 20)) continue;
      c.fillStyle = 'rgba(224,251,252,0.95)'; circ(c, g.x, g.y, 7); c.fill();
      c.strokeStyle = '#48cae4'; c.lineWidth = 2; circ(c, g.x, g.y, 7); c.stroke();
      c.strokeStyle = '#0096c7'; c.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) { const a = g.rot + i * Math.PI / 3; c.beginPath(); c.moveTo(g.x - Math.cos(a) * 5, g.y - Math.sin(a) * 5); c.lineTo(g.x + Math.cos(a) * 5, g.y + Math.sin(a) * 5); c.stroke(); }
    }
  }
  function desenhaParts(c) {
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      c.globalAlpha = Math.max(0, a);
      if (p.tipo === 'neve') { c.fillStyle = '#e0fbfc'; circ(c, p.x, p.y, 3.5); c.fill(); }
      else if (p.tipo === 'po') { c.fillStyle = 'rgba(181,160,128,' + (0.7 * a) + ')'; circ(c, p.x, p.y, 4 + 9 * (1 - a)); c.fill(); }
      else if (p.tipo === 'gota') { c.fillStyle = p.cor || '#90e0ef'; circ(c, p.x, p.y, 3); c.fill(); }
      else if (p.tipo === 'semente') { c.fillStyle = '#e9d8a6'; elipse(c, p.x, p.y, 2.6, 1.7, p.rot || 0); c.fill(); }
      else if (p.tipo === 'confete') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.cor; c.fillRect(-4, -2, 8, 4); c.restore(); }
      else {   // faíscas e brilhos: estrelinhas de 4 pontas
        const r = (p.tipo === 'faisca' ? 6 : 5) * (0.5 + a);
        c.strokeStyle = p.tipo === 'faisca' ? '#ffd166' : '#fff3b0'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(p.x - r, p.y); c.lineTo(p.x + r, p.y); c.moveTo(p.x, p.y - r); c.lineTo(p.x, p.y + r); c.stroke();
      }
    }
    c.globalAlpha = 1;
  }
  // a cidade dos robôs (o chão, as ruas, as casas e o ringue da praça)
  function rebites(c, x, y, w, h, passo) {
    c.fillStyle = 'rgba(255,255,255,0.45)';
    for (let yy = y + 6; yy < y + h; yy += passo) for (let xx = x + 6; xx < x + w; xx += passo) { circ(c, xx, yy, 1.6); c.fill(); }
  }
  function arenaChao(c) {
    const A = ARENA, C = CIDADE, t = tempo;
    // o chão da cidade e a praça redonda de chapas de metal
    c.fillStyle = '#c9cfd6'; rr(c, C.x - 10, C.y - 10, C.w + 20, C.h + 20, 26); c.fill();
    c.fillStyle = '#b8c0c8'; circ(c, A.x, A.y, A.R + 60); c.fill();
    c.strokeStyle = 'rgba(90,100,115,0.35)'; c.lineWidth = 2;
    for (let k = 1; k < 4; k++) { circ(c, A.x, A.y, A.R + 15 * k); c.stroke(); }
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16; c.beginPath(); c.moveTo(A.x + Math.cos(a) * (A.R + 14), A.y + Math.sin(a) * (A.R + 14)); c.lineTo(A.x + Math.cos(a) * (A.R + 60), A.y + Math.sin(a) * (A.R + 60)); c.stroke(); }
    // as ruas de chapas, com rebites
    c.fillStyle = '#8d99ae'; c.fillRect(RUA.x, RUA.y, RUA.w, RUA.h); c.fillRect(A.x - 25, A.y + A.R + 40, 50, RUA.y - (A.y + A.R + 40));
    c.strokeStyle = 'rgba(40,50,65,0.35)'; c.lineWidth = 2;
    for (let x = RUA.x + 40; x < RUA.x + RUA.w; x += 40) { c.beginPath(); c.moveTo(x, RUA.y); c.lineTo(x, RUA.y + RUA.h); c.stroke(); }
    rebites(c, RUA.x, RUA.y, RUA.w, RUA.h, 20);
    c.strokeStyle = 'rgba(255,214,10,0.8)'; c.lineWidth = 3; c.setLineDash([16, 14]);
    c.beginPath(); c.moveTo(RUA.x + 10, RUA.y + RUA.h / 2); c.lineTo(RUA.x + RUA.w - 10, RUA.y + RUA.h / 2); c.stroke(); c.setLineDash([]);
    // as garagens dos lutadores (cada uma da cor do seu robô)
    GARAGENS.forEach(function (g, i) {
      const L = LUTADORES[i];
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(g.x + 7, g.y + 8, g.w, g.h);
      c.fillStyle = L.cor; c.fillRect(g.x, g.y, g.w, g.h);
      c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(g.x, g.y + g.h / 2, g.w, g.h / 2);
      c.fillStyle = '#6c757d'; c.fillRect(g.x + 18, g.y, g.w - 36, 16);   // o portão de enrolar
      c.strokeStyle = '#495057'; c.lineWidth = 1.5;
      for (let yy = g.y + 4; yy < g.y + 16; yy += 4) { c.beginPath(); c.moveTo(g.x + 18, yy); c.lineTo(g.x + g.w - 18, yy); c.stroke(); }
      rebites(c, g.x, g.y + 18, g.w, g.h - 18, 18);
      label(c, L.nome.replace('Robô ', ''), g.x + g.w / 2, g.y + g.h / 2 + 12, 16, '#ffffff', 'center', 'rgba(0,0,0,.5)');
    });
    // a fábrica com chaminés a deitar fumo, as casas com janelas acesas e as torres de antenas
    for (const p of PREDIOS) {
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(p.x + 7, p.y + 8, p.w, p.h);
      if (p.tipo === 'torre') {
        c.strokeStyle = '#6c757d'; c.lineWidth = 3; c.strokeRect(p.x, p.y, p.w, p.h);
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + p.w, p.y + p.h); c.moveTo(p.x + p.w, p.y); c.lineTo(p.x, p.y + p.h); c.stroke();
        const cx = p.x + p.w / 2, cy = p.y + p.h / 2, f = (t * 0.8) % 1;
        c.strokeStyle = 'rgba(76,201,240,' + (1 - f) + ')'; c.lineWidth = 2; circ(c, cx, cy, 8 + f * 26); c.stroke();
        c.fillStyle = (t * 1.5) % 1 < 0.5 ? '#ff4d6d' : '#7a1f2e'; circ(c, cx, cy, 5); c.fill();
        continue;
      }
      c.fillStyle = p.cor; rr(c, p.x, p.y, p.w, p.h, 6); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; rr(c, p.x, p.y, p.w, p.h, 6); c.stroke();
      rebites(c, p.x, p.y, p.w, p.h, 16);
      // janelas acesas (a piscar devagarinho)
      for (let k = 0; k < 4; k++) {
        const on = Math.sin(t * 0.7 + k * 1.9 + p.x) > -0.6;
        c.fillStyle = on ? '#ffe066' : '#495057';
        c.fillRect(p.x + 6 + (k % 2) * (p.w - 20), p.y + 8 + Math.floor(k / 2) * (p.h - 24), 8, 8);
      }
      if (p.tipo === 'fabrica') {
        [[p.x + 22, p.y + 30], [p.x + 48, p.y + 70]].forEach(function (q, j) {
          c.fillStyle = '#495057'; circ(c, q[0], q[1], 10); c.fill();
          c.fillStyle = '#212529'; circ(c, q[0], q[1], 6); c.fill();
          for (let k = 0; k < 4; k++) {   // o fumo
            const f = (t * 0.35 + k * 0.25 + j * 0.13) % 1;
            c.fillStyle = 'rgba(220,225,230,' + (0.6 * (1 - f)) + ')';
            circ(c, q[0] + 10 + f * 50, q[1] - 6 - f * 30, 6 + f * 12); c.fill();
          }
        });
        // a roda dentada
        c.save(); c.translate(p.x + p.w / 2, p.y + p.h - 22); c.rotate(t);
        c.fillStyle = '#ffd60a';
        for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); c.fillRect(-3, -13, 6, 6); }
        circ(c, 0, 0, 9); c.fill(); c.fillStyle = p.cor; circ(c, 0, 0, 4); c.fill();
        c.restore();
      } else {   // a antena parabólica no telhado
        c.fillStyle = '#e9ecef'; circ(c, p.x + p.w / 2, p.y + p.h / 2, 9); c.fill();
        c.strokeStyle = '#6c757d'; c.lineWidth = 2; circ(c, p.x + p.w / 2, p.y + p.h / 2, 9); c.stroke();
        c.fillStyle = '#6c757d'; circ(c, p.x + p.w / 2, p.y + p.h / 2, 2.5); c.fill();
      }
    }
    // o ringue redondo na praça
    c.fillStyle = 'rgba(0,0,0,0.18)'; circ(c, A.x + 6, A.y + 8, A.R + 12); c.fill();
    c.fillStyle = '#577590'; circ(c, A.x, A.y, A.R + 12); c.fill();
    c.fillStyle = '#4361ee'; circ(c, A.x, A.y, A.R); c.fill();
    c.fillStyle = '#4895ef'; circ(c, A.x, A.y, A.R * 0.62); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; circ(c, A.x, A.y, A.R * 0.62); c.stroke();
    c.fillStyle = 'rgba(255,214,10,0.45)'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; c.lineTo(A.x + Math.cos(a) * r, A.y + Math.sin(a) * r); }
    c.closePath(); c.fill();
    // as cordas (vermelha, branca e azul) e os postes
    [['#e63946', A.R + 2], ['#ffffff', A.R + 6], ['#1d3557', A.R + 10]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = 3; circ(c, A.x, A.y, q[1]); c.stroke(); });
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + Math.PI / 8, px = A.x + Math.cos(a) * (A.R + 6), py = A.y + Math.sin(a) * (A.R + 6);
      c.fillStyle = '#ffd60a'; circ(c, px, py, 7); c.fill();
      c.strokeStyle = '#e09f3e'; c.lineWidth = 2; circ(c, px, py, 7); c.stroke();
    }
    // bandeiras à volta da praça
    const CB = ['#e63946', '#ffd60a', '#06d6a0', '#3a86ff', '#ff8fab', '#9b5de5'];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + 0.5 + i * (TAU - 1.0) / 5, px = A.x + Math.cos(a) * (A.R + 58), py = A.y + Math.sin(a) * (A.R + 58);
      c.strokeStyle = '#495057'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 34); c.stroke();
      c.fillStyle = CB[i]; c.beginPath(); c.moveTo(px, py - 34); c.lineTo(px + 20 + Math.sin(t * 6 + i) * 4, py - 28); c.lineTo(px, py - 21); c.closePath(); c.fill();
    }
    // a placa da cidade
    const sx = RUA.x + 105, sy = RUA.y - 12;
    c.fillStyle = '#495057'; c.fillRect(sx - 90, sy + 10, 6, 14); c.fillRect(sx + 84, sy + 10, 6, 14);
    c.fillStyle = '#ffd60a'; rr(c, sx - 110, sy - 17, 220, 34, 9); c.fill();
    c.strokeStyle = '#4361ee'; c.lineWidth = 4; rr(c, sx - 110, sy - 17, 220, 34, 9); c.stroke();
    label(c, 'CIDADE DOS ROBÔS', sx, sy + 1, 18, '#1d3557', 'center', 'none');
  }
  function arenaGente(c) {
    const A = ARENA, t = tempo;
    // os robôs que moram na cidade a passear (acenam)
    for (const g of arena.gente) {
      const anda = Math.atan2(0, g.v);
      roboLuta(c, g.x, g.y, g.acena > 0 ? -Math.PI / 2 : anda, 0.6, g.cor, g.cor2, { passo: g.passo, soco: g.acena > 0 ? Math.abs(Math.sin(t * 8)) : 0 });
    }
    // o público à volta do ringue (salta quando há socos) e os amigos que já lutaram connosco
    const pulo = arena.viva > 0 ? Math.abs(Math.sin(t * 14)) * 5 : Math.abs(Math.sin(t * 2)) * 1.2;
    for (const p of arena.publico) { const s = arena.seats[p.seat]; roboLuta(c, s.x, s.y - pulo * (p.seat % 2 ? 1 : 0.6), s.an + Math.PI, 0.5, p.cor, p.cor2, { soco: arena.viva > 0 ? Math.abs(Math.sin(t * 10 + p.seat)) : 0 }); }
    for (const f of arena.fans) { const s = arena.seats[f.seat]; roboLuta(c, s.x, s.y - pulo, s.an + Math.PI, 0.55, f.cor, f.cor2, { soco: arena.viva > 0 ? Math.abs(Math.sin(t * 10)) : 0 }); }
    // os lutadores que ainda não lutaram, cada um à porta da sua garagem
    for (let i = arena.adv; i < LUTADORES.length; i++) {
      if (arena.op && arena.op.i === i) continue;
      const L = LUTADORES[i], f = lugarLutador(i);
      roboLuta(c, f.x, f.y + Math.sin(t * 3 + i) * 1.5, -Math.PI / 2, L.k * 0.9, L.cor, L.cor2, { soco: Math.max(0, Math.sin(t * 4 + i)) * 0.4 });
    }
    // o lutador no ringue (ou a caminho dele)
    const op = arena.op;
    if (op) {
      roboLuta(c, op.x, op.y, op.ang, op.def.k, op.def.cor, op.def.cor2, { soco: op.soco, wob: op.wob, tonto: op.tonto > 0, carga: op.carga, passo: op.passo });
      if (op.carga <= 0) label(c, op.def.nome, op.x, op.y - 44 * op.def.k, 14, '#ffffff', 'center', 'rgba(0,0,0,.55)');
    }
    // a taça do campeão
    if (arena.trofeu > 0) {
      const b = Math.abs(Math.sin(t * 4)) * 10;
      c.fillStyle = 'rgba(255,214,10,0.35)'; circ(c, A.x, A.y, 40 + 6 * Math.sin(t * 6)); c.fill();
      emoji(c, '🏆', A.x, A.y - 10 - b, 54);
    }
  }
  function hudLuta(c, u, t) {
    if (!arena || !drone || drone.modo !== 'robo') return;
    const W = G.W, y = (rec ? 58 : 14) * u, est = arena.estado;
    if (est === 'festa') {
      const w = Math.min(W - 24, 300 * u), x = W / 2 - w / 2;
      c.fillStyle = 'rgba(255,214,10,0.9)'; rr(c, x, y, w, 46 * u, 23 * u); c.fill();
      label(c, '🏆 Campeão!', W / 2, y + 23 * u, 26 * u, '#1d3557', 'center', 'none');
      return;
    }
    if (est !== 'luta') return;
    const w = Math.min(W - 24, 470 * u), x = W / 2 - w / 2, h = 56 * u;
    c.fillStyle = 'rgba(20,40,70,0.7)'; rr(c, x, y, w, h, 18 * u); c.fill();
    const bw = w * 0.36, bh = 12 * u, by = y + 34 * u;
    // a minha energia (volta a encher)
    label(c, '🤖 Tu', x + 14 * u, y + 17 * u, 17 * u, '#ffffff', 'left', 'none');
    c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, x + 14 * u, by, bw, bh, bh / 2); c.fill();
    c.fillStyle = drone.energia > 0.4 ? '#52d273' : '#ffd60a';
    if (drone.energia > 0.02) { rr(c, x + 14 * u, by, Math.max(bh, bw * drone.energia), bh, bh / 2); c.fill(); }
    label(c, '🥊', W / 2, y + h / 2, 24 * u, '#ffffff', 'center', 'none');
    // o adversário: a barra das estrelinhas (quando enche fica tonto e somos amigos)
    const op = arena.op;
    const nome = op ? (op.chega ? 'Vem aí o ' + op.def.nome : op.def.nome) : '';
    label(c, nome + ' 💫', x + w - 14 * u, y + 17 * u, 17 * u, '#ffffff', 'right', 'none');
    const f = op ? clamp(op.golpes / op.def.golpes, 0, 1) : 0;
    c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, x + w - 14 * u - bw, by, bw, bh, bh / 2); c.fill();
    if (f > 0.02) { c.fillStyle = '#ffd60a'; rr(c, x + w - 14 * u - bw * f, by, Math.max(bh, bw * f), bh, bh / 2); c.fill(); }
  }

  /* ---------- por cima do mundo ---------- */
  function desenhaVento(c, W, H) {
    const k = vento.k;
    c.strokeStyle = 'rgba(255,255,255,' + (0.5 * k) + ')'; c.lineWidth = 3; c.lineCap = 'round';
    const dx = Math.cos(vento.an), dy = Math.sin(vento.an);
    c.beginPath();
    for (const r of rachas) { const x = r.x * W, y = r.y * H; c.moveTo(x, y); c.lineTo(x - dx * r.l * k, y - dy * r.l * k); }
    c.stroke();
  }
  function desenhaVisor(c, sx, sy, vs, t) {
    const fw = (360 + 200 * drone.alt) * vs, fh = fw * 2 / 3;
    const pop = visor > 0 ? 1 + 0.06 * Math.sin(visor / 0.7 * Math.PI) : 1;
    const w = fw * pop, h = fh * pop, x = sx - w / 2, y = sy - h / 2;
    const L = Math.min(w, h) * 0.18;
    c.strokeStyle = visor > 0 ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.55)';
    c.lineWidth = visor > 0 ? 6 : 3; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y + L); c.lineTo(x, y); c.lineTo(x + L, y);
    c.moveTo(x + w - L, y); c.lineTo(x + w, y); c.lineTo(x + w, y + L);
    c.moveTo(x + w, y + h - L); c.lineTo(x + w, y + h); c.lineTo(x + w - L, y + h);
    c.moveTo(x + L, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h - L);
    c.stroke();
    if (visor > 0) { c.globalAlpha = Math.min(1, visor * 2); label(c, '📸', x + w - 18, y + 20, 22, '#fff', 'center', 'none'); c.globalAlpha = 1; }
  }
  function setaCasa(c, sx, sy, u, t) {
    if (noChao()) {   // no chão não se volta a casa: o gelo dá bateria
      if (drone.bat < DIF.FRACA && Math.sin(t * 6) > -0.5) {
        const txt = drone.modo === 'carro' ? '❄️ Congela carros = ⚡ bateria!' : (drone.modo === 'jet' ? '🏖️ Na terra, vira carro do gelo para ter ⚡' : '🔄 Vira carro do gelo para ter ⚡');
        label(c, txt, sx, sy + 66 * u, 22 * u, '#caf0f8', 'center', 'rgba(0,0,0,.65)');
      }
      return;
    }
    const fraca = drone.bat < DIF.FRACA && drone.estado === 'voa';
    if (!fraca && drone.estado !== 'volta') return;
    const an = Math.atan2(PAD.y - drone.y, PAD.x - drone.x);
    if (dist(PAD.x, PAD.y, drone.x, drone.y) > 60) {
      const R = 82 * u;
      const pis = Math.sin(t * 8) > -0.3;
      c.save(); c.translate(sx + Math.cos(an) * R, sy + Math.sin(an) * R); c.rotate(an);
      c.fillStyle = pis ? '#ffd60a' : '#ffffff'; c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(22 * u, 0); c.lineTo(-10 * u, -16 * u); c.lineTo(-4 * u, 0); c.lineTo(-10 * u, 16 * u); c.closePath(); c.fill(); c.stroke();
      c.restore();
      emoji(c, '🏠', sx + Math.cos(an) * (R + 34 * u), sy + Math.sin(an) * (R + 34 * u), 24 * u);
    }
    const txt = drone.estado === 'volta' ? '🔋 A voltar a casa...' : '🔋 Volta a casa!';
    if (Math.sin(t * 6) > -0.5 || drone.estado === 'volta') label(c, txt, sx, sy + 66 * u, 22 * u, '#ffd60a', 'center', 'rgba(0,0,0,.65)');
  }
  function joystick(c, u) {
    const d = G.input && G.input.drag;
    if (!d || !d.on || !joyOK || al.on) return;
    const R = 62 * u;
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3;
    circ(c, d.sx, d.sy, R); c.fill(); c.stroke();
    let jx = d.dx, jy = d.dy; const m = Math.hypot(jx, jy);
    if (m > R) { jx = jx / m * R; jy = jy / m * R; }
    c.fillStyle = 'rgba(255,255,255,0.7)'; circ(c, d.sx + jx, d.sy + jy, 24 * u); c.fill();
  }

  function hud(c, u, t) {
    const x = 10, y = 10, w = 236 * u;
    // bateria, estrelas e fotos
    c.fillStyle = 'rgba(20,40,70,0.55)'; rr(c, x, y, w, 76 * u, 16 * u); c.fill();
    emoji(c, '🔋', x + 22 * u, y + 22 * u, 22 * u);
    const bw = 150 * u, bh = 20 * u, bx = x + 42 * u, by = y + 12 * u;
    c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, bx, by, bw, bh, bh / 2); c.fill();
    const b = drone.bat;
    const pisca = b < DIF.FRACA && Math.sin(t * 8) < 0;
    c.fillStyle = b > 0.5 ? '#52d273' : (b > DIF.FRACA ? '#ffd60a' : (pisca ? '#ffffff' : '#ff4d6d'));
    if (b > 0.01) { rr(c, bx, by, Math.max(bh, bw * b), bh, bh / 2); c.fill(); }
    if (drone.estado === 'carrega' && b < 0.995) label(c, '⚡', bx + bw + 16 * u, by + bh / 2, 20 * u, '#ffd60a', 'center', 'rgba(0,0,0,.5)');
    else if (vento) emoji(c, '🌬️', bx + bw + 18 * u, by + bh / 2, 20 * u);
    const nf = album.length;
    label(c, '⭐ ' + ((G.state && G.state.stars) || 0) + '    📷 ' + nf, x + 14 * u, y + 54 * u, 22 * u, '#ffffff', 'left', 'rgba(0,0,0,.45)');
    // a missão
    if (!missao) return;
    const my = y + 82 * u, rowH = 28 * u, mh = 34 * u + rowH * missao.itens.length;
    c.fillStyle = 'rgba(255,255,255,0.82)'; rr(c, x, my, w, mh, 16 * u); c.fill();
    if (missao.feita) {
      label(c, '🎉 Missão cumprida!', x + w / 2, my + mh / 2, 20 * u, '#2a9d8f', 'center', 'none');
      return;
    }
    label(c, '📸 Tira foto a:', x + 12 * u, my + 17 * u, 18 * u, '#1d3557', 'left', 'none');
    missao.itens.forEach(function (m, i) {
      const ry = my + 34 * u + rowH * i + rowH / 2 - 2 * u;
      emoji(c, m.ic, x + 26 * u, ry, 20 * u);
      label(c, m.nome + (m.pts > 1 ? '  ' + '⭐'.repeat(Math.min(3, m.pts)) : ''), x + 44 * u, ry, 17 * u, m.feito ? '#8d99ae' : '#1d3557', 'left', 'none');
      if (m.feito) label(c, '✔', x + w - 22 * u, ry, 22 * u, '#2a9d8f', 'center', 'none');
      else { c.strokeStyle = '#8d99ae'; c.lineWidth = 2; circ(c, x + w - 22 * u, ry, 8 * u); c.stroke(); }
    });
    // ● REC lá em cima ao meio
    if (rec) {
      const pw = 150 * u, px = G.W / 2 - pw / 2, py = 14 * u;
      c.fillStyle = 'rgba(0,0,0,0.6)'; rr(c, px, py, pw, 36 * u, 18 * u); c.fill();
      if ((t * 2) % 1 < 0.6) { c.fillStyle = '#ff0033'; circ(c, px + 22 * u, py + 18 * u, 8 * u); c.fill(); }
      const s = Math.floor(rec.t);
      label(c, 'REC 0:' + (s < 10 ? '0' : '') + s, px + 40 * u, py + 18 * u, 20 * u, '#ffffff', 'left', 'none');
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(px + 16 * u, py + 31 * u, pw - 32 * u, 3 * u);
      c.fillStyle = '#ff4d6d'; c.fillRect(px + 16 * u, py + 31 * u, (pw - 32 * u) * clamp(rec.t / DIF.REC_MAX, 0, 1), 3 * u);
    }
  }

  function miniMapa(c, u, t) {
    const mw = 170 * u, mh = mw * WH / WW;
    const x = G.W - mw - 12, y = 70;
    c.fillStyle = 'rgba(20,40,70,0.55)'; rr(c, x - 4, y - 4, mw + 8, mh + 8, 10); c.fill();
    if (mini) c.drawImage(mini, x, y, mw, mh);
    else { c.fillStyle = '#a5d982'; c.fillRect(x, y, mw, mh); }
    const s = mw / WW;
    emoji(c, '🌲', x + 3650 * s, y + 1650 * s, 18 * u);
    label(c, 'bosque', x + 3650 * s, y + 1650 * s + 15 * u, 11 * u, '#ffffff', 'center', 'rgba(0,0,0,.6)');
    emoji(c, '🏠', x + 600 * s, y + 1560 * s, 14 * u);
    emoji(c, '🏘️', x + 1950 * s, y + 820 * s, 14 * u);
    emoji(c, '🌊', x + CASCATA.x * s, y + 640 * s, 12 * u);
    emoji(c, '🤖', x + ARENA.x * s, y + ARENA.y * s, 12 * u);
    emoji(c, '🥕', x + (HORTA.x + HORTA.w / 2) * s, y + (HORTA.y + HORTA.h / 2) * s, 12 * u);
    emoji(c, '🛒', x + (MERCADO.x + MERCADO.w / 2) * s, y + (MERCADO.y + MERCADO.h / 2) * s, 12 * u);
    // o que se vê no ecrã e o drone
    const v = vista();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.2;
    c.strokeRect(x + (camX - v.w / 2) * s, y + (camY - v.h / 2) * s, v.w * s, v.h * s);
    const dx = x + drone.x * s, dy = y + drone.y * s;
    c.fillStyle = (t * 2) % 1 < 0.5 ? '#ff4d6d' : '#ffffff';
    circ(c, dx, dy, 4.5 * u); c.fill();
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.2; circ(c, dx, dy, 4.5 * u); c.stroke();
    const MI = { carro: '🚙', mota: '🏍️', jet: '🌊', robo: '🤖' };   // a forma de agora, por cima do ponto
    if (MI[drone.modo]) emoji(c, MI[drone.modo], dx, dy - 11 * u, 12 * u);
  }

  function fotoAVoar(c, u, sx, sy, vs) {
    const it = voaFoto.it, f = clamp(voaFoto.t / 1.0, 0, 1);
    const e = f * f * (3 - 2 * f);
    const w0 = (360 + 200 * drone.alt) * vs, w1 = 46 * u;
    const w = w0 + (w1 - w0) * e, h = w * 2 / 3;
    const tx = 10 + 190 * u, ty = 10 + 54 * u;
    const x = sx + (tx - sx) * e, y = sy + (ty - sy) * e - Math.sin(e * Math.PI) * 60 * u;
    c.save(); c.translate(x, y); c.rotate(-0.15 * Math.sin(e * Math.PI));
    c.globalAlpha = f > 0.9 ? (1 - f) * 10 : 1;
    c.fillStyle = '#fff'; c.fillRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 18);
    const im = imgDe(it);
    if (pronta(im)) c.drawImage(im, -w / 2, -h / 2, w, h);
    else { c.fillStyle = '#a5d982'; c.fillRect(-w / 2, -h / 2, w, h); }
    c.restore();
    c.globalAlpha = 1;
  }

  /* ---------- o álbum ---------- */
  function desenhaAlbum(c, t) {
    const W = G.W, H = G.H, u = uHud();
    c.fillStyle = 'rgba(16,28,58,0.95)'; c.fillRect(0, 0, W, H);
    const lista = listaAlbum();
    // botão ✖ para fechar (ou voltar à grelha)
    c.fillStyle = '#ff6b6b'; circ(c, 44 * u, 44 * u, 28 * u); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3; circ(c, 44 * u, 44 * u, 28 * u); c.stroke();
    label(c, al.ver >= 0 ? '⬅' : '✖', 44 * u, 45 * u, 28 * u, '#ffffff', 'center', 'none');
    if (al.ver < 0) {
      label(c, '🖼️ O meu álbum', W / 2, 44 * u, 30 * u, '#ffffff', 'center', 'rgba(0,0,0,.4)');
      if (!lista.length) {
        label(c, 'Ainda não há fotos.', W / 2, H / 2 - 20 * u, 28 * u, '#ffffff', 'center', 'none');
        label(c, 'Carrega no 📸 para tirar uma!', W / 2, H / 2 + 22 * u, 24 * u, '#ffd60a', 'center', 'none');
        return;
      }
      const L = layoutAlbum();
      c.save();
      c.beginPath(); c.rect(0, L.top - 6, W, H - L.top + 6); c.clip();
      for (let i = 0; i < lista.length; i++) {
        const R = rectMiniatura(L, i);
        if (R.y > H || R.y + R.h < L.top - 10) continue;
        const it = lista[i];
        c.save(); c.translate(R.x + R.w / 2, R.y + R.h / 2); c.rotate(((it.id * 37) % 7 - 3) * 0.006);
        c.fillStyle = '#ffffff'; rr(c, -R.w / 2, -R.h / 2, R.w, R.h, 8 * u); c.fill();
        const iw = R.w - 12 * u, ih = L.ih, ix = -R.w / 2 + 6 * u, iy = -R.h / 2 + 6 * u;
        const im = imgDe(it, 0);
        if (pronta(im)) c.drawImage(im, ix, iy, iw, ih);
        else { c.fillStyle = '#cfe8b8'; c.fillRect(ix, iy, iw, ih); emoji(c, '📷', ix + iw / 2, iy + ih / 2, 28 * u); }
        if (it.tipo === 'video') {
          c.fillStyle = 'rgba(0,0,0,0.45)'; circ(c, ix + iw / 2, iy + ih / 2, 22 * u); c.fill();
          c.fillStyle = '#fff'; c.beginPath(); c.moveTo(ix + iw / 2 - 7 * u, iy + ih / 2 - 11 * u); c.lineTo(ix + iw / 2 + 12 * u, iy + ih / 2); c.lineTo(ix + iw / 2 - 7 * u, iy + ih / 2 + 11 * u); c.closePath(); c.fill();
          label(c, '🎥 0:' + (it.dur < 10 ? '0' : '') + Math.round(it.dur || 0), ix + 8 * u, iy + 14 * u, 13 * u, '#ffffff', 'left', 'rgba(0,0,0,.6)');
        }
        let fs = 17 * u;
        c.font = 'bold ' + fs + 'px "Comic Sans MS", sans-serif';
        const txt = it.ic + ' ' + it.label;
        while (fs > 10 && c.measureText(txt).width > R.w - 12 * u) { fs -= 1; c.font = 'bold ' + fs + 'px "Comic Sans MS", sans-serif'; }
        label(c, txt, 0, iy + ih + 22 * u, fs, '#1d3557', 'center', 'none');
        c.restore();
      }
      c.restore();
      if (L.max > 0) {   // barrinha de deslizar
        const bh = (H - L.top) * (H - L.top) / (H - L.top + L.max);
        const by = L.top + (H - L.top - bh) * (al.scroll / L.max);
        c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, W - 8, by, 5, bh, 3); c.fill();
      }
      return;
    }
    // uma foto em grande
    const it = lista[al.ver];
    if (!it) return;
    const V = layoutVer();
    c.fillStyle = '#ffffff'; rr(c, V.x - 10 * u, V.y - 10 * u, V.w + 20 * u, V.h + 20 * u, 10 * u); c.fill();
    let fr = 0;
    if (it.tipo === 'video' && it.frames && it.frames.length) fr = Math.floor(al.play * 3) % it.frames.length;
    const im = imgDe(it, fr);
    if (pronta(im)) c.drawImage(im, V.x, V.y, V.w, V.h);
    else { c.fillStyle = '#cfe8b8'; c.fillRect(V.x, V.y, V.w, V.h); emoji(c, '📷', V.x + V.w / 2, V.y + V.h / 2, 50 * u); }
    if (it.tipo === 'video' && it.frames && it.frames.length) {
      // pré-carrega a imagem seguinte para o vídeo correr sem saltos
      imgDe(it, (fr + 1) % it.frames.length);
      c.fillStyle = 'rgba(0,0,0,0.5)'; rr(c, V.x + 10 * u, V.y + 10 * u, 74 * u, 30 * u, 15 * u); c.fill();
      label(c, '▶ 🎥', V.x + 47 * u, V.y + 25 * u, 18 * u, '#ffffff', 'center', 'none');
      c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(V.x, V.y + V.h - 6 * u, V.w, 6 * u);
      c.fillStyle = '#ff4d6d'; c.fillRect(V.x, V.y + V.h - 6 * u, V.w * ((fr + 1) / it.frames.length), 6 * u);
    }
    label(c, it.ic + ' ' + it.label, W / 2, V.y + V.h + 40 * u, 30 * u, '#ffffff', 'center', 'rgba(0,0,0,.4)');
    label(c, (al.ver + 1) + ' / ' + lista.length, W / 2, V.y - 30 * u, 18 * u, 'rgba(255,255,255,0.8)', 'center', 'none');
    if (lista.length > 1) {
      [[V.lx, '◀'], [V.rx, '▶']].forEach(function (p) {
        c.fillStyle = 'rgba(255,255,255,0.85)'; circ(c, p[0], V.ay, V.ar); c.fill();
        label(c, p[1], p[0], V.ay + 1, 30 * u, '#1d3557', 'center', 'none');
      });
    }
  }

  /* =====================================================================
     5.ª RONDA (Isaac, 2026-12-01): "Que nós conseguimos cultivar onde é que estão as vacas.
     Cultivar nas coisas."
     A HORTA fica ao lado do pasto das vacas, por baixo do celeiro: 9 canteiros de terra com regos,
     a cerca, o espantalho e a placa HORTA 🥕. Com o drone baixinho por cima de um canteiro (ou com o
     carro ou a mota em cima dele) o botão de ação mostra o passo seguinte:
       🌱 semear (o drone deixa cair as sementes; as plantas vão sempre a seguir: cenoura, milho,
          abóbora, morango, girassol, alface), 💧 regar (só quando a terra está seca) e 🧺 colher.
     A planta cresce sozinha enquanto tem água: broto, plantinha, planta grande e pronta (com brilhos).
     A água dura um bocadinho; se acabar a planta não morre, fica murchinha à espera e endireita-se
     quando se rega. O vento ajuda a crescer mais depressa.
     O que se colhe salta para o cesto (no ecrã); de 3 em 3 colheitas ganha-se uma estrela.
     Quem passar por cima do pasto com cenouras ou alfaces no cesto: as vacas vêm e comem ("Muu! 😋").
     Fica tudo guardado no telemóvel e as plantas continuam a crescer enquanto não se joga
     (em tempo real, até 1 hora; mas só enquanto têm água, como aqui).
     ===================================================================== */
  function hortaVazia() { return { c: CANTEIROS.map(function () { return { p: null, g: 0, agua: 0, murcha: 0, pronta: false, semT: 0, regaT: 0, colheT: 0 }; }), cesto: {}, prox: 0, colhidas: 0, t: Date.now() }; }
  function centroCanteiro(i) { const k = CANTEIROS[i]; return { x: k.x + k.w / 2, y: k.y + k.h / 2 }; }
  function carregaHorta() {
    let h = null;
    try { h = JSON.parse(localStorage.getItem(KH) || 'null'); } catch (e) { h = null; }
    if (h && Array.isArray(h.c)) {
      const nova = hortaVazia();
      nova.c.forEach(function (q, i) {
        const s = h.c[i];
        if (s && CULT_ID[s.p]) { q.p = s.p; q.g = clamp(+s.g || 0, 0, 1); q.agua = clamp(+s.agua || 0, 0, DIF.AGUA_T); }
      });
      CULT.forEach(function (k) { const n = h.cesto ? Math.floor(+h.cesto[k.id] || 0) : 0; if (n > 0) nova.cesto[k.id] = n; });
      nova.prox = Math.abs(h.prox | 0) % CULT.length;
      nova.colhidas = Math.max(0, h.colhidas | 0);
      nova.t = +h.t || Date.now();
      horta = nova;
    } else if (!horta) horta = hortaVazia();
    // o tempo que passou desde a última vez (tempo real, no máximo 1 hora)
    const fora = clamp((Date.now() - (+horta.t || Date.now())) / 1000, 0, DIF.HORTA_FORA);
    if (fora > 0) cresceHorta(fora, false);
    horta.t = Date.now();
    horta.c.forEach(function (q) {
      q.pronta = !!q.p && q.g >= 1;
      q.murcha = q.p && q.agua <= 0 && q.g > 0 && !q.pronta ? 1 : 0;
      q.semT = 0; q.regaT = 0; q.colheT = 0;
    });
    return horta;
  }
  function guardaHorta() {
    if (!horta) return false;
    horta.t = Date.now();
    const dados = {
      c: horta.c.map(function (q) { return { p: q.p, g: +q.g.toFixed(4), agua: +q.agua.toFixed(2) }; }),
      cesto: horta.cesto, prox: horta.prox, colhidas: horta.colhidas, t: horta.t
    };
    try { localStorage.setItem(KH, JSON.stringify(dados)); return true; } catch (e) { return false; }
  }
  let falaHortaT = -10;
  function falaHorta(t) { if (tempo - falaHortaT > 4) { falaHortaT = tempo; diz(t, true); } }   // (uma frase de cada vez, mesmo que fiquem várias prontas juntas)
  function hortaPerto() { return !!drone && dist(drone.x, drone.y, HORTA.x + HORTA.w / 2, HORTA.y + HORTA.h / 2) < 650; }
  // as plantas crescem enquanto têm água (aoVivo: no jogo, com avisos; senão: o tempo em que não se jogou)
  function cresceHorta(dt, aoVivo) {
    if (!horta || !(dt > 0)) return;
    const k = (aoVivo && vento ? DIF.VENTO_CRESCE : 1) * (loja.tem.sementes ? 2 : 1);   // as sementes mágicas da loja: 2× mais depressa
    horta.c.forEach(function (q, i) {
      if (!q.p || q.g >= 1 || q.agua <= 0) return;
      const usa = Math.min(dt, q.agua);
      q.agua = Math.max(0, q.agua - usa);
      q.g = Math.min(1, q.g + usa * k / DIF.CRESCE_T);
      if (!aoVivo) return;
      const p = centroCanteiro(i), C = CULT_ID[q.p];
      if (q.g >= 1 && !q.pronta) {
        q.pronta = true;
        poof(p.x, p.y, 'brilho', 10);
        if (hortaPerto()) { texto(C.ic + ' Pronto!', p.x, p.y - 36, '#ffd60a'); falaHorta(C.pronta + ' Vamos colher!'); sfx('heart'); }
      } else if (q.agua <= 0 && q.g < 1 && hortaPerto()) {
        texto('💧 Tenho sede!', p.x, p.y - 36, '#caf0f8');
        falaHorta('A planta tem sede! Rega com o drone!');
      }
    });
  }
  function atualizaHorta(dt) {
    if (!horta) return;
    cresceHorta(dt, true);
    for (const q of horta.c) {
      const alvo = q.p && q.agua <= 0 && q.g > 0 && q.g < 1 ? 1 : 0;   // murchinha à espera de água (nunca morre)
      q.murcha += (alvo - q.murcha) * Math.min(1, dt * (alvo ? 0.7 : 2.5));
      q.semT = Math.max(0, q.semT - dt); q.regaT = Math.max(0, q.regaT - dt); q.colheT = Math.max(0, q.colheT - dt);
    }
    for (const v of voaCesto) v.t += dt;
    voaCesto = voaCesto.filter(function (v) { return v.t < 1; });
    // a primeira vez que se chega à horta (em cada visita) explica-se o botão
    if (!horta.visto && drone && drone.modo !== 'toca' && noRect(drone.x, drone.y, HORTA, 0)) {
      horta.visto = true;
      popup = { txt: '🌱 semeia   💧 rega   🧺 colhe', t: 3.2 };
      diz('A horta! Desce baixinho e carrega no botão para semear!', true);
    }
    hortaGuardaT -= dt;
    if (hortaGuardaT <= 0) { hortaGuardaT = 5; guardaHorta(); }
  }
  // o canteiro debaixo do drone (baixinho) ou do carro / da mota
  function podeHorta() {
    const d = drone;
    if (!d || !horta || d.estado !== 'voa') return false;
    if (d.modo === 'ar') return d.alt < 0.5;
    return d.modo === 'carro' || d.modo === 'mota';
  }
  function canteiroPerto() {
    if (!podeHorta() || !noRect(drone.x, drone.y, HORTA, 30)) return -1;
    let m = -1, md = DIF.HORTA_R;
    for (let i = 0; i < CANTEIROS.length; i++) { const p = centroCanteiro(i), d = dist(drone.x, drone.y, p.x, p.y); if (d < md) { md = d; m = i; } }
    return m;
  }
  function passoHorta(i) {
    if (!horta || i < 0) return null;
    const q = horta.c[i];
    if (!q.p) return 'semear';
    if (q.g >= 1) return 'colher';
    if (q.agua <= 0) return 'regar';
    return null;   // a crescer com água: não é preciso nada
  }
  const IC_HORTA = { semear: '🌱', regar: '💧', colher: '🧺' };
  function acaoHorta() { const p = passoHorta(canteiroPerto()); return p ? IC_HORTA[p] : null; }
  function fazHorta() {
    const i = canteiroPerto(), p = passoHorta(i);
    if (p === 'semear') return semear(i);
    if (p === 'regar') return regar(i);
    if (p === 'colher') return colher(i);
    return null;
  }
  function semear(i) {
    const q = horta.c[i], k = CULT[horta.prox % CULT.length], p = centroCanteiro(i);
    horta.prox = (horta.prox + 1) % CULT.length;
    q.p = k.id; q.g = 0; q.agua = 0; q.pronta = false; q.murcha = 0; q.semT = 1;
    for (let j = 0; j < 14; j++) {   // as sementes caem do drone para os regos
      const tx = p.x + rnd(-22, 22), ty = p.y + rnd(-22, 22);
      parts.push({ x: drone.x + rnd(-6, 6), y: drone.y + rnd(-6, 6), vx: (tx - drone.x) * 2.6, vy: (ty - drone.y) * 2.6, t: 0, life: rnd(0.5, 0.8), tipo: 'semente', rot: rnd(0, TAU) });
    }
    sfx('pop');
    if (loja.tem.sementes) poof(p.x, p.y, 'brilho', 8);   // sementes mágicas: brilham
    texto((loja.tem.sementes ? '✨ ' : '🌱 ') + k.ic, p.x, p.y - 34, '#ffffff');
    diz(k.semeia, true);
    if (stats) stats.semeou = (stats.semeou || 0) + 1;
    guardaHorta();
    return k.id;
  }
  function regar(i) {
    const q = horta.c[i], p = centroCanteiro(i);
    q.agua = DIF.AGUA_T; q.regaT = 1;
    for (let j = 0; j < 18; j++) {   // o drone deita gotas de água por cima do canteiro
      const tx = p.x + rnd(-26, 26), ty = p.y + rnd(-26, 26);
      parts.push({ x: drone.x + rnd(-8, 8), y: drone.y + rnd(-8, 8), vx: (tx - drone.x) * 2.4, vy: (ty - drone.y) * 2.4, t: 0, life: rnd(0.45, 0.7), tipo: 'gota', cor: escolhe(['#90e0ef', '#48cae4', '#caf0f8']) });
    }
    salpicos(p.x, p.y, 6);
    sfx('splash');
    texto('💧 Splash!', p.x, p.y - 34, '#caf0f8');
    diz(q.g > 0 ? 'Água fresquinha! A planta já está contente!' : 'Água fresquinha! Agora vai crescer!', true);
    if (stats) stats.regou = (stats.regou || 0) + 1;
    guardaHorta();
    return q.agua;
  }
  function colher(i) {
    const q = horta.c[i], k = CULT_ID[q.p], p = centroCanteiro(i);
    horta.cesto[k.id] = (horta.cesto[k.id] || 0) + 1;
    horta.colhidas++;
    q.p = null; q.g = 0; q.agua = 0; q.pronta = false; q.murcha = 0; q.colheT = 1;
    poof(p.x, p.y, 'brilho', 12);
    voaCesto.push({ ic: k.ic, id: k.id, x: p.x, y: p.y, t: 0 });
    sfx('pop');
    texto(k.ic + ' +1', p.x, p.y - 34, '#ffffff');
    const estrela = horta.colhidas % 3 === 0;   // de 3 em 3 colheitas: uma estrela
    if (estrela) {
      if (G.addStars) G.addStars(1);
      sfx('star');
      texto('⭐ +1', p.x, p.y - 62, '#ffd60a');
    }
    diz(k.um + ' para o cesto!' + (estrela ? ' E uma estrela!' : ''), true);
    if (stats) stats.colheu = (stats.colheu || 0) + 1;
    guardaHorta();
    return k.id;
  }
  // as vacas: se o drone passar baixinho por cima do pasto com cenouras ou alfaces no cesto, vêm comer
  function comidaVaca() {
    if (!horta) return null;
    if (horta.cesto.cenoura > 0) return 'cenoura';
    if (horta.cesto.alface > 0) return 'alface';
    return null;
  }
  function vacaComida(a, dt, dd) {
    a.come = Math.max(0, (a.come || 0) - dt);
    a.comeCd = Math.max(0, (a.comeCd || 0) - dt);
    const d = drone;
    const quer = !!comidaVaca() && d.modo === 'ar' && d.estado === 'voa' && d.alt < 0.6 && noRect(d.x, d.y, PASTO, 60) && dd < 320 && a.comeCd <= 0;
    if (quer && a.estado !== 'vem') { a.estado = 'vem'; texto('Muu? 🥕', a.x, a.y - 30); }
    else if (!quer && a.estado === 'vem') { a.estado = 'para'; a.timer = rnd(1, 3); }
    if (quer && dd < 58) {
      const id = comidaVaca(), k = CULT_ID[id];
      horta.cesto[id]--;
      if (horta.cesto[id] <= 0) delete horta.cesto[id];
      a.come = 2.2; a.comida = k.ic; a.comeCd = DIF.VACA_COME_CD; a.estado = 'para'; a.timer = 2.6;
      texto('Muu! 😋', a.x, a.y - 34, '#ffffff');
      sfx('camelo');
      poof(a.x, a.y, 'brilho', 6);
      falaHorta(escolhe(['Nham nham! A vaca gostou!', 'Muu! Que bom!', 'Que vaca contente!']));
      if (stats) stats.vacasComeram = (stats.vacasComeram || 0) + 1;
      guardaHorta();
    }
  }

  /* ---------- a horta: desenho ---------- */
  function misturaCor(a, b, f) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - f) + ((pb >> 16) & 255) * f);
    const g = Math.round(((pa >> 8) & 255) * (1 - f) + ((pb >> 8) & 255) * f);
    const bl = Math.round((pa & 255) * (1 - f) + (pb & 255) * f);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function desenhaHorta(c) {
    const H = HORTA, t = tempo;
    // a relva da horta e a cerca de madeira (duas traves e postes)
    c.fillStyle = '#c4e39a'; c.fillRect(H.x, H.y, H.w, H.h);
    c.strokeStyle = '#a47148'; c.lineWidth = 3;
    c.strokeRect(H.x, H.y, H.w, H.h);
    c.strokeRect(H.x + 5, H.y + 5, H.w - 10, H.h - 10);
    c.fillStyle = '#7f5539';
    for (let i = 0; i <= 6; i++) { const x = H.x + H.w * i / 6; c.fillRect(x - 4, H.y - 2, 8, 9); c.fillRect(x - 4, H.y + H.h - 7, 8, 9); }
    for (let j = 1; j < 8; j++) { const y = H.y + H.h * j / 8; c.fillRect(H.x - 2, y - 4, 9, 8); c.fillRect(H.x + H.w - 7, y - 4, 9, 8); }
    const sel = canteiroPerto(), selPasso = passoHorta(sel);
    CANTEIROS.forEach(function (k, i) { canteiro(c, k, horta ? horta.c[i] : null, t, i === sel && !!selPasso); });
    espantalho(c, ESPANTALHO.x, ESPANTALHO.y, t);
    placa(c, PLACA.x, PLACA.y);
  }
  function canteiro(c, k, q, t, marcado) {
    const molh = !!q && q.agua > 0;
    c.fillStyle = 'rgba(0,0,0,0.13)'; rr(c, k.x + 3, k.y + 4, k.w, k.h, 8); c.fill();
    c.fillStyle = molh ? '#5c3a1e' : '#8b5a2b'; rr(c, k.x, k.y, k.w, k.h, 8); c.fill();
    // os regos
    c.lineCap = 'round';
    c.strokeStyle = molh ? '#43270e' : '#6b4220'; c.lineWidth = 4;
    c.beginPath(); for (let j = 1; j <= 3; j++) { const y = k.y + k.h * j / 4; c.moveTo(k.x + 7, y); c.lineTo(k.x + k.w - 7, y); } c.stroke();
    c.strokeStyle = molh ? 'rgba(144,224,239,0.25)' : 'rgba(255,230,190,0.22)'; c.lineWidth = 2;
    c.beginPath(); for (let j = 1; j <= 3; j++) { const y = k.y + k.h * j / 4 - 4; c.moveTo(k.x + 8, y); c.lineTo(k.x + k.w - 8, y); } c.stroke();
    if (marcado) {   // o canteiro onde o botão vai fazer alguma coisa
      c.strokeStyle = 'rgba(255,214,10,' + (0.55 + 0.45 * Math.sin(t * 6)) + ')'; c.lineWidth = 4;
      rr(c, k.x - 3, k.y - 3, k.w + 6, k.h + 6, 10); c.stroke();
    }
    if (!q || !q.p) {
      if (q && q.colheT > 0) { c.globalAlpha = q.colheT; emoji(c, '✨', k.x + k.w / 2, k.y + k.h / 2 - 10 * (1 - q.colheT), 22); c.globalAlpha = 1; }
      return;
    }
    planta(c, k.x + k.w / 2, k.y + k.h / 2, q, t);
    // sem água: uma bolhinha com uma gota (a planta está à espera)
    if (q.agua <= 0 && q.g < 1) {
      const by = k.y - 4 + Math.sin(t * 3 + k.x) * 3;
      c.fillStyle = 'rgba(255,255,255,0.9)'; circ(c, k.x + k.w - 6, by, 11); c.fill();
      emoji(c, '💧', k.x + k.w - 6, by, 13);
    }
  }
  function folha(c, x, y, ang, comp, larg, cor) {
    c.fillStyle = cor;
    elipse(c, x + Math.cos(ang) * comp / 2, y + Math.sin(ang) * comp / 2, comp / 2, larg / 2, ang); c.fill();
  }
  function planta(c, x, y, q, t) {
    const C = CULT_ID[q.p];
    if (!C) return;
    const g = q.g, m = q.murcha || 0;
    // as sementes nos regos (ainda sem broto)
    if (g < 0.04) {
      c.fillStyle = '#e9d8a6';
      for (let j = 0; j < 6; j++) { circ(c, x - 18 + (j % 3) * 18, y - 8 + Math.floor(j / 3) * 16, 2.4); c.fill(); }
      return;
    }
    const cor = misturaCor(C.folha, '#b9a65a', m * 0.75);
    const bal = Math.sin(t * 2 + x * 0.05) * 0.08 * (1 - m);
    const cai = m * 0.5;   // murchinha: as folhas descaem para baixo e encolhem um bocadinho
    const enc = 1 - m * 0.2;
    let nf, comp, larg;
    if (g < 0.25) { nf = 2; comp = (8 + 10 * g / 0.25) * enc; larg = 6; }   // broto
    else if (g < 0.55) { nf = 4; comp = (14 + 6 * (g - 0.25) / 0.3) * enc; larg = 8; }   // plantinha
    else { nf = 6; comp = (19 + 6 * Math.min(1, (g - 0.55) / 0.45)) * enc; larg = 10; }   // planta grande
    for (let j = 0; j < nf; j++) {
      let an = -Math.PI / 2 + (j - (nf - 1) / 2) * (TAU / Math.max(nf, 3)) * (nf <= 2 ? 0.45 : 1) + bal;
      an += difAng(an, Math.PI / 2) * cai;
      folha(c, x, y, an, comp, larg, cor);
    }
    c.fillStyle = misturaCor(C.folha, '#2d6a4f', 0.4); circ(c, x, y, 3 + nf * 0.5); c.fill();
    if (g >= 0.55 && g < 1) {   // já se vê um bocadinho do que vai ser
      if (C.id === 'girassol') { c.fillStyle = '#9acd32'; circ(c, x, y, 6); c.fill(); }
      else if (C.id === 'morango') { c.fillStyle = '#ffffff'; circ(c, x - 8, y + 4, 3); c.fill(); circ(c, x + 7, y - 5, 3); c.fill(); }
      else if (C.id === 'cenoura') { c.fillStyle = '#f4a261'; circ(c, x, y + 2, 4); c.fill(); }
      else if (C.id === 'abobora') { c.fillStyle = '#90be6d'; circ(c, x + 6, y + 6, 6); c.fill(); }
      else if (C.id === 'milho') { c.fillStyle = '#c5e17a'; elipse(c, x, y, 4, 8, 0.3); c.fill(); }
      else { c.fillStyle = '#c7f9a0'; circ(c, x, y, 7); c.fill(); }
    }
    if (g >= 1) {   // pronta! o legume aparece grande, a saltitar, com brilhos à volta
      const pul = 1 + 0.08 * Math.sin(t * 5 + x);
      emoji(c, C.ic, x, y - 2 - 2 * Math.abs(Math.sin(t * 3 + x)), 28 * pul);
      c.strokeStyle = '#fff3b0'; c.lineWidth = 2.2;
      for (let j = 0; j < 3; j++) {
        const a = t * 1.5 + j * TAU / 3 + x, r = 24, sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r * 0.8;
        const s = 3 + 2.5 * Math.abs(Math.sin(t * 4 + j));
        c.beginPath(); c.moveTo(sx - s, sy); c.lineTo(sx + s, sy); c.moveTo(sx, sy - s); c.lineTo(sx, sy + s); c.stroke();
      }
    }
  }
  function espantalho(c, x, y, t) {
    const sw = Math.sin(t * 1.6) * 0.07;
    c.fillStyle = 'rgba(0,0,0,0.15)'; elipse(c, x + 5, y + 24, 18, 6); c.fill();
    c.save(); c.translate(x, y); c.rotate(sw);
    c.lineCap = 'round';
    c.strokeStyle = '#7f5539'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 26); c.moveTo(-22, 3); c.lineTo(22, 3); c.stroke();   // o pau e os braços
    c.strokeStyle = '#e9c46a'; c.lineWidth = 2;   // palha nas mãos e nos pés
    [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(s * 22, 3); c.lineTo(s * 28, -1); c.moveTo(s * 22, 3); c.lineTo(s * 28, 4); c.moveTo(s * 22, 3); c.lineTo(s * 27, 8); c.stroke(); });
    c.beginPath(); c.moveTo(0, 20); c.lineTo(-4, 27); c.moveTo(0, 20); c.lineTo(4, 27); c.stroke();
    c.fillStyle = '#e76f51'; rr(c, -10, -3, 20, 17, 4); c.fill();   // a camisa aos quadrados
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-10, 4); c.lineTo(10, 4); c.moveTo(-3, -3); c.lineTo(-3, 14); c.moveTo(4, -3); c.lineTo(4, 14); c.stroke();
    c.fillStyle = '#457b9d'; rr(c, -8, 13, 16, 7, 3); c.fill();
    c.fillStyle = '#f1dca7'; circ(c, 0, -12, 8); c.fill();   // a cabeça de saco
    c.fillStyle = '#3b2a1a'; circ(c, -3, -13, 1.4); c.fill(); circ(c, 3, -13, 1.4); c.fill();
    c.strokeStyle = '#3b2a1a'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -11, 3.5, 0.2, Math.PI - 0.2); c.stroke();   // a sorrir
    c.fillStyle = '#d4a017'; elipse(c, 0, -18, 13, 4.5); c.fill();   // o chapéu de palha
    rr(c, -6, -25, 12, 8, 3); c.fill();
    c.fillStyle = '#e63946'; c.fillRect(-6, -19, 12, 2);
    c.restore();
  }
  function placa(c, x, y) {
    c.fillStyle = '#7f5539'; c.fillRect(x - 2, y + 8, 4, 18);
    c.fillStyle = '#deb887'; rr(c, x - 40, y - 13, 80, 26, 6); c.fill();
    c.strokeStyle = '#8d6e4f'; c.lineWidth = 2; rr(c, x - 40, y - 13, 80, 26, 6); c.stroke();
    label(c, 'HORTA', x - 9, y + 1, 14, '#5a3d25', 'center', 'none');
    emoji(c, '🥕', x + 26, y, 15);
  }
  // o cesto no ecrã (por baixo da missão) e os legumes a saltar para lá
  function yHudLado(u) {   // onde começam o cesto e o balde (por baixo da missão)
    let y = 10 + 82 * u;
    if (missao) y += 34 * u + 28 * u * missao.itens.length + 6 * u;
    return y;
  }
  function hudCesto(c, u, vs) {   // devolve onde pode ficar o balde dos peixes, logo a seguir
    if (!horta) return yHudLado(u);
    const ids = CULT.filter(function (k) { return horta.cesto[k.id] > 0; });
    if (!ids.length && !voaCesto.length) return yHudLado(u);
    const x = 10, w = 236 * u, h = 36 * u;
    const y = yHudLado(u);
    c.fillStyle = 'rgba(255,255,255,0.82)'; rr(c, x, y, w, h, 16 * u); c.fill();
    emoji(c, '🧺', x + 20 * u, y + h / 2, 21 * u);
    const pos = {};
    ids.forEach(function (k, i) {
      const cx = x + 46 * u + i * 31 * u;
      pos[k.id] = cx;
      const voa = voaCesto.some(function (v) { return v.id === k.id; });
      emoji(c, k.ic, cx, y + h / 2 - 1 * u, (voa ? 21 : 18) * u);
      label(c, String(horta.cesto[k.id]), cx + 10 * u, y + h / 2 + 9 * u, 13 * u, '#1d3557', 'center', 'rgba(255,255,255,.95)');
    });
    for (const v of voaCesto) {
      const f = clamp(v.t / 0.9, 0, 1), e = f * f * (3 - 2 * f);
      const sx = G.W / 2 + (v.x - camX) * vs, sy = G.H / 2 + (v.y - camY) * vs;
      const tx = pos[v.id] !== undefined ? pos[v.id] : x + 20 * u, ty = y + h / 2;
      const px = sx + (tx - sx) * e, py = sy + (ty - sy) * e - Math.sin(Math.PI * f) * 70 * u;
      c.globalAlpha = f < 0.95 ? 1 : (1 - f) * 20;
      emoji(c, v.ic, px, py, (30 - 10 * e) * u);
      c.globalAlpha = 1;
    }
    return y + h + 6 * u;
  }

  /* =====================================================================
     6.ª RONDA (Isaac): "no jogo dos drones, conseguimos pescar peixes na agua"
     Na água (drone de água ou mota de água) o botão de ação é a cana 🎣: lança a boia para a frente.
     Passado um bocadinho vem um peixe e morde: a boia afunda, salpica e aparece um "!" grande.
     Carrega outra vez no 🎣 para puxar: o peixe salta da água e vai para o balde 🪣 (no ecrã),
     onde fica a viver contente. Se não se puxar a tempo, o peixe vai nadar e pode-se tentar outra vez.
     Ninguém se magoa: não há anzóis a picar ninguém, só uma boia e peixes curiosos.
     O balde fica guardado no telemóvel.
     ===================================================================== */
  const KP = 'isaac-drone-pesca';
  // o que pode vir na linha (p: quantas vezes vem, os raros vêm menos)
  const ESPECIES = [
    { id: 'azul', nome: 'peixe azul', um: 'um peixe azul', p: 30 },
    { id: 'palhaco', nome: 'peixe-palhaço', um: 'um peixe-palhaço', p: 22 },
    { id: 'dourado', nome: 'peixe dourado', um: 'um peixe dourado', p: 16 },
    { id: 'balao', nome: 'peixe-balão', um: 'um peixe-balão', p: 12 },
    { id: 'polvo', nome: 'polvo', um: 'um polvo', p: 9 },
    { id: 'bota', nome: 'bota velha', um: 'uma bota velha', p: 7 },
    { id: 'arcoiris', nome: 'peixe arco-íris', um: 'um peixe arco-íris', p: 4 }
  ];
  const ESP_ID = {};
  ESPECIES.forEach(function (e) { ESP_ID[e.id] = e; });
  const COR_ESP = { azul: '#4cc9f0', palhaco: '#ff8c42', dourado: '#ffd60a', balao: '#f4d35e', polvo: '#ff8fab', bota: '#8d6e63', arcoiris: '#c77dff' };
  function baldeVazio() { return { n: {}, total: 0 }; }
  function carregaPesca() {
    let b = null;
    try { b = JSON.parse(localStorage.getItem(KP) || 'null'); } catch (e) { b = null; }
    const novo = baldeVazio();
    if (b && b.n) {
      ESPECIES.forEach(function (e) { const n = Math.floor(+b.n[e.id] || 0); if (n > 0) novo.n[e.id] = n; });
      novo.total = Math.max(0, b.total | 0);
    }
    balde = novo;
    return balde;
  }
  function guardaPesca() {
    if (!balde) return false;
    try { localStorage.setItem(KP, JSON.stringify({ n: balde.n, total: balde.total })); return true; } catch (e) { return false; }
  }
  function podePescar() { const d = drone; return !!d && d.estado === 'voa' && (d.modo === 'agua' || d.modo === 'jet'); }
  function sorteiaEspecie() {
    let tot = 0;
    const pe = function (e) { return e.p * (loja.tem.isco ? (ISCO_P[e.id] || 1) : 1); };   // o isco dourado da loja: mais peixes raros
    for (const e of ESPECIES) tot += pe(e);
    let r = Math.random() * tot;
    for (const e of ESPECIES) { r -= pe(e); if (r <= 0) return e.id; }
    return 'azul';
  }
  // onde cai a boia: para a frente, na água (se não der, um bocadinho para o lado ou mais perto)
  function sitioBoia() {
    const d = drone, D = DIF.PESCA_DIST;
    const angs = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI];
    for (const k of [1, 0.65, 0.4]) {
      for (const da of angs) {
        const a = d.ang + da, x = d.x + Math.cos(a) * D * k, y = d.y + Math.sin(a) * D * k;
        if (aguaJet(x, y)) return { x: x, y: y };
      }
    }
    return { x: d.x + Math.cos(d.ang) * 30, y: d.y + Math.sin(d.ang) * 30 };
  }
  function lancaLinha() {
    if (!podePescar()) return null;
    if (pesca && pesca.fase !== 'puxa') return pesca.fase;
    const s = sitioBoia();
    pesca = { fase: 'lanca', t: 0, x0: drone.x, y0: drone.y, bx: s.x, by: s.y, espera: rnd(DIF.PESCA_ESPERA[0], DIF.PESCA_ESPERA[1]) * (loja.tem.isco ? 0.45 : 1), peixe: null, tipo: null };
    sfx('whoosh');
    if (stats) stats.lancou = (stats.lancou || 0) + 1;
    return 'lanca';
  }
  function soltaPeixe(foge) {   // o peixe que vinha à boia volta a nadar à vontade
    if (!pesca || !pesca.peixe) return;
    const f = pesca.peixe;
    f.isca = false;
    if (foge) { f.a = Math.atan2(f.y - pesca.by, f.x - pesca.bx); f.v = Math.max(f.v, 45); }
    pesca.peixe = null;
  }
  function recolhe(calado) {   // a linha volta sem nada (longe demais, ou saiu-se da água)
    if (!pesca) return;
    soltaPeixe(false);
    if (!calado && drone && pesca.fase !== 'puxa') texto('🎣 A linha voltou!', drone.x, drone.y - 50, '#caf0f8');
    pesca = null;
  }
  // o peixe morde! a boia afunda, salpica e aparece o "!"
  function morde() {
    if (!pesca) return null;
    if (pesca.fase === 'lanca') { pesca.fase = 'espera'; pesca.t = 0; }
    if (pesca.fase !== 'espera') return pesca.fase;
    pesca.fase = 'morde'; pesca.t = 0;
    pesca.tipo = sorteiaEspecie();
    const f = pesca.peixe;
    if (f) {   // o peixe de verdade que veio a nadar fica mesmo debaixo da boia
      if (dist(f.x, f.y, pesca.bx, pesca.by) > 20) { f.x = pesca.bx - Math.cos(f.a) * 10; f.y = pesca.by - Math.sin(f.a) * 10; }
      f.cor = COR_ESP[pesca.tipo];
    }
    salpicos(pesca.bx, pesca.by, 6);
    sfx('ping'); sfx('splash');
    texto('❗ Está a morder!', pesca.bx, pesca.by - 44, '#ffd60a');
    diz(escolhe(['Está a morder! Puxa!', 'Um peixe! Puxa já!', 'Puxa, puxa!']), true);
    return 'morde';
  }
  // puxar: o que mordeu salta da água e vai para o balde
  function puxa(tipo) {
    if (!pesca || pesca.fase !== 'morde') return null;
    const id = ESP_ID[tipo] ? tipo : (pesca.tipo || sorteiaEspecie()), E = ESP_ID[id];
    const f = pesca.peixe;
    if (f) {   // o peixe que mordeu vai para o balde; outro peixinho aparece noutro sítio do lago
      const i = peixes.indexOf(f);
      if (i >= 0) peixes.splice(i, 1);
      const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * 0.75;
      peixes.push({ x: LAGO.x + Math.cos(a) * LAGO.rx * r, y: LAGO.y + Math.sin(a) * LAGO.ry * r, a: rnd(0, TAU), v: rnd(25, 55), cor: escolhe(['#ff9f1c', '#ffd166', '#ef476f', '#4cc9f0', '#c0c0c0']), k: rnd(0.8, 1.3) });
    }
    if (!balde) balde = baldeVazio();
    balde.n[id] = (balde.n[id] || 0) + 1;
    balde.total++;
    guardaPesca();
    pesca = { fase: 'puxa', t: 0, x0: pesca.bx, y0: pesca.by, bx: pesca.bx, by: pesca.by, tipo: id, peixe: null };
    salpicos(pesca.bx, pesca.by, 14);
    for (let j = 0; j < 10; j++) parts.push({ x: pesca.bx + rnd(-10, 10), y: pesca.by + rnd(-8, 8), vx: rnd(-110, 110), vy: rnd(-150, 20), t: 0, life: 0.6, tipo: 'gota', cor: escolhe(['#caf0f8', '#90e0ef', '#ffffff']) });
    sfx('splash');
    const estrela = id === 'arcoiris' || balde.total % 5 === 0;   // o arco-íris e de 5 em 5: uma estrela
    if (id === 'bota') {
      sfx('giggle');
      texto('👢 Uma bota velha! 😂', drone.x, drone.y - 52, '#ffffff');
      diz('Ahah! Apanhei uma bota velha! Vai para o balde também!', true);
    } else {
      sfx(id === 'arcoiris' ? 'magia' : 'heart');
      texto('Apanhei ' + E.um + '! 🐟', drone.x, drone.y - 52, '#ffffff');
      diz('Apanhei ' + E.um + '!' + (id === 'arcoiris' ? ' Que raro! Brilha todo!' : ' Vai viver no balde, contente!'), true);
    }
    if (estrela) {
      if (G.addStars) G.addStars(1);
      sfx('star');
      texto('⭐ +1', drone.x, drone.y - 80, '#ffd60a');
    }
    if (stats) stats.pescou = (stats.pescou || 0) + 1;
    return id;
  }
  // o botão 🎣
  function fazPesca() {
    if (!podePescar()) return null;
    if (!pesca || pesca.fase === 'puxa') return lancaLinha();
    if (pesca.fase === 'morde') return puxa();
    // ainda não mordeu: espera-se (não estraga nada)
    if (tempo - pescaEsperaT > 1.2) { pescaEsperaT = tempo; texto('Espera pelo peixe... 🤫', pesca.bx, pesca.by - 36, '#ffffff'); diz('Shhh! Espera pelo peixe!'); }
    return pesca.fase;
  }
  function atualizaPesca(dt) {
    for (const v of voaBalde) v.t += dt;
    voaBalde = voaBalde.filter(function (v) { return v.t < 1; });
    if (!pesca) return;
    pesca.t += dt;
    if (pesca.fase === 'puxa') {   // o peixe vai pelo ar até ao drone e depois para o balde
      if (pesca.t >= 0.6) { voaBalde.push({ id: pesca.tipo, x: drone.x, y: drone.y, t: 0 }); pesca = null; }
      return;
    }
    if (!podePescar() || dist(drone.x, drone.y, pesca.bx, pesca.by) > DIF.PESCA_LONGE) { recolhe(!podePescar()); return; }
    if (pesca.fase === 'lanca') {
      if (pesca.t >= DIF.PESCA_LANCA) {
        pesca.fase = 'espera'; pesca.t = 0;
        ondinhas.push({ x: pesca.bx, y: pesca.by, t: 0 });
        sfx('pop');
        // um peixe que ande perto vem ver a boia
        let m = null, md = DIF.PESCA_ATRAI;
        for (const f of peixes) { if (f.salto > 0) continue; const dd = dist(f.x, f.y, pesca.bx, pesca.by); if (dd < md) { md = dd; m = f; } }
        if (m) { m.isca = true; pesca.peixe = m; }
      }
      return;
    }
    if (pesca.fase === 'espera') {
      const f = pesca.peixe;
      if (f) {
        const dd = dist(f.x, f.y, pesca.bx, pesca.by);
        if (dd > 16) f.a = Math.atan2(pesca.by - f.y, pesca.bx - f.x);
        else f.a += dt * 4;   // às voltinhas à boia, curioso
      }
      if (Math.random() < dt * 0.8) ondinhas.push({ x: pesca.bx, y: pesca.by, t: 0.5 });
      if (pesca.t >= pesca.espera) morde();
      return;
    }
    if (pesca.fase === 'morde') {
      if (Math.random() < dt * 5) ondinhas.push({ x: pesca.bx + rnd(-8, 8), y: pesca.by + rnd(-6, 6), t: 0, gota: true, vx: rnd(-50, 50), vy: rnd(-60, 10) });
      if (pesca.peixe) { pesca.peixe.x = pesca.bx + Math.cos(pesca.t * 9) * 5; pesca.peixe.y = pesca.by + Math.sin(pesca.t * 9) * 3; }
      if (pesca.t >= DIF.PESCA_JANELA) {   // não se puxou a tempo: o peixe vai nadar, contente
        soltaPeixe(true);
        texto('Quase! Outra vez 🎣', drone.x, drone.y - 50, '#ffffff');
        diz('Quase! O peixe foi nadar. Outra vez!', true);
        sfx('pop');
        pesca = null;
      }
    }
  }
  // os bichos da pesca desenhados (virados para a direita; k = tamanho)
  function desenhaEspecie(c, id, x, y, k, ang) {
    c.save(); c.translate(x, y); if (ang) c.rotate(ang); c.scale(k, k);
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(0,0,0,0.35)';
    function olho(ox, oy, r) { c.fillStyle = '#ffffff'; circ(c, ox, oy, r); c.fill(); c.fillStyle = '#1d3557'; circ(c, ox + r * 0.25, oy, r * 0.55); c.fill(); }
    function sorriso(ox, oy, r) { c.strokeStyle = '#1d3557'; c.lineWidth = 1.2; c.beginPath(); c.arc(ox, oy, r, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    function cauda(cor) { c.fillStyle = cor; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-19, -8); c.lineTo(-17, 0); c.lineTo(-19, 8); c.closePath(); c.fill(); }
    if (id === 'polvo') {
      c.strokeStyle = '#ff8fab'; c.lineWidth = 3.2; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const px = -7.5 + i * 5; c.beginPath(); c.moveTo(px, 2); c.quadraticCurveTo(px + (i % 2 ? 4 : -4), 9, px, 14); c.stroke(); }
      c.fillStyle = '#ff8fab'; elipse(c, 0, -3, 11, 10); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; circ(c, -4, -8, 2.5); c.fill();
      olho(-4, -3, 2.6); olho(4, -3, 2.6); sorriso(0, 0, 3);
    } else if (id === 'bota') {
      c.fillStyle = '#8d6e63';
      rr(c, -8, -14, 11, 20, 3); c.fill();
      rr(c, -8, 1, 20, 9, 4); c.fill();
      c.fillStyle = '#5d4037'; c.fillRect(-9, -15, 13, 3); c.fillRect(-8, 8, 20, 2.5);
      c.fillStyle = '#90e0ef'; circ(c, 13, -2, 2); c.fill(); circ(c, 15, -7, 1.4); c.fill();   // pinguinhas de água
    } else if (id === 'balao') {
      cauda('#e9c46a');
      c.fillStyle = '#f4d35e'; circ(c, 0, 0, 11); c.fill();
      c.fillStyle = '#fff3c4'; elipse(c, 1, 4, 7, 5); c.fill();
      c.fillStyle = '#e09f3e';
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; circ(c, Math.cos(a) * 11.5, Math.sin(a) * 11.5, 1.3); c.fill(); }
      olho(4, -3, 3); sorriso(5, 2, 2.4);
    } else {
      const cor = COR_ESP[id] || '#4cc9f0';
      cauda(id === 'arcoiris' ? '#ff4d6d' : cor);
      c.fillStyle = cor; elipse(c, 0, 0, 13, 7.5); c.fill();
      if (id === 'arcoiris') {   // riscas de todas as cores
        c.save(); elipse(c, 0, 0, 13, 7.5); c.clip();
        ['#ff4d6d', '#ff9f1c', '#ffd60a', '#52d273', '#4cc9f0', '#7b61ff'].forEach(function (q, i) { c.fillStyle = q; c.fillRect(-13, -7.5 + i * 2.5, 26, 2.6); });
        c.restore();
      } else if (id === 'palhaco') {   // riscas brancas com contorno escuro (desenho nosso)
        c.save(); elipse(c, 0, 0, 13, 7.5); c.clip();
        [-5, 3].forEach(function (bx) { c.fillStyle = '#1d3557'; c.fillRect(bx - 2.6, -8, 5.2, 16); c.fillStyle = '#ffffff'; c.fillRect(bx - 1.8, -8, 3.6, 16); });
        c.restore();
      } else if (id === 'dourado') {
        c.fillStyle = 'rgba(255,255,255,0.6)'; elipse(c, -1, -3, 6, 1.8); c.fill();
      } else {
        c.fillStyle = 'rgba(255,255,255,0.45)'; elipse(c, 0, 3, 9, 2.4); c.fill();
      }
      c.fillStyle = id === 'arcoiris' ? '#ffffff' : cor; c.beginPath(); c.moveTo(-3, -6); c.lineTo(3, -11); c.lineTo(5, -6); c.closePath(); c.fill();   // a barbatana de cima
      olho(7, -2, 2.4); sorriso(8, 1.5, 2);
    }
    c.restore();
  }
  // a cana, a linha e a boia (no mundo)
  function desenhaPesca(c) {
    if (!pesca || !drone) return;
    const P = pesca, d = drone;
    if (P.fase === 'puxa') {   // o que se apanhou voa até ao drone
      const f = clamp(P.t / 0.6, 0, 1);
      const x = P.x0 + (d.x - P.x0) * f, y = P.y0 + (d.y - P.y0) * f - Math.sin(Math.PI * f) * 80;
      desenhaEspecie(c, P.tipo, x, y, 1.6 - 0.5 * f, Math.sin(P.t * 22) * 0.35);
      return;
    }
    let bx = P.bx, by = P.by, alto = 0;
    if (P.fase === 'lanca') {
      const f = clamp(P.t / DIF.PESCA_LANCA, 0, 1);
      bx = P.x0 + (P.bx - P.x0) * f; by = P.y0 + (P.by - P.y0) * f; alto = Math.sin(Math.PI * f) * 46;
    }
    const morde = P.fase === 'morde';
    const afunda = morde ? 3 + 3 * Math.sin(P.t * 18) : Math.sin(tempo * 3) * 1.2;
    // a cana sai do drone na direção da boia
    const a = Math.atan2(by - d.y, bx - d.x), tx = d.x + Math.cos(a) * 30, ty = d.y + Math.sin(a) * 30 - 10;
    c.strokeStyle = '#8b5a2b'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(d.x + Math.cos(a) * 8, d.y + Math.sin(a) * 8); c.lineTo(tx, ty); c.stroke();
    // a linha (um bocadinho caída, esticada quando o peixe morde)
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.5;
    const mx = (tx + bx) / 2, my = (ty + by - alto) / 2 + (morde ? 2 : 12);
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, bx, by - alto + afunda); c.stroke();
    // a sombra do peixe debaixo da boia quando morde (se não veio nenhum peixe de verdade)
    if (morde && !P.peixe) { c.fillStyle = 'rgba(0,40,80,0.3)'; elipse(c, bx - 4, by + 4, 14, 6, P.t * 2); c.fill(); }
    // a boia: vermelha e branca
    const yb = by - alto + afunda;
    if (alto <= 0) { c.fillStyle = 'rgba(0,40,80,0.25)'; elipse(c, bx, by + 3, 9, 4); c.fill(); }
    c.save();
    if (morde) c.globalAlpha = 0.75 + 0.25 * Math.sin(P.t * 18);
    c.fillStyle = '#ffffff'; circ(c, bx, yb, 7); c.fill();
    c.fillStyle = loja.tem.isco ? '#ffd60a' : '#e63946'; c.beginPath(); c.arc(bx, yb, 7, Math.PI, TAU); c.closePath(); c.fill();   // boia dourada com o isco dourado
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 1.2; circ(c, bx, yb, 7); c.stroke();
    c.fillStyle = '#e63946'; c.fillRect(bx - 1, yb - 12, 2, 6);
    c.restore();
    if (morde) {   // o "!" grande a saltitar
      const s = 1 + 0.15 * Math.sin(P.t * 12);
      label(c, '!', bx, by - 34 - Math.abs(Math.sin(P.t * 8)) * 8, 46 * s, '#ffd60a', 'center', 'rgba(0,0,0,.65)');
    }
  }
  // o balde 🪣 no ecrã, por baixo do cesto da horta (só quando tem peixes ou se está a pescar)
  function hudBalde(c, u, vs, y) {
    if (!balde) return;
    const ids = ESPECIES.filter(function (e) { return balde.n[e.id] > 0; });
    if (!ids.length && !pesca && !voaBalde.length) return;
    const x = 10, h = 36 * u, w = Math.max(236 * u, 50 * u + ids.length * 31 * u);
    c.fillStyle = 'rgba(255,255,255,0.82)'; rr(c, x, y, w, h, 16 * u); c.fill();
    emoji(c, '🪣', x + 20 * u, y + h / 2, 21 * u);
    if (!ids.length) label(c, '🎣 A pescar...', x + 42 * u, y + h / 2, 16 * u, '#1d3557', 'left', 'none');
    const pos = {};
    ids.forEach(function (e, i) {
      const cx = x + 48 * u + i * 31 * u;
      pos[e.id] = cx;
      const voa = voaBalde.some(function (v) { return v.id === e.id; });
      desenhaEspecie(c, e.id, cx - 2 * u, y + h / 2 - 3 * u, (voa ? 0.85 : 0.68) * u);
      label(c, String(balde.n[e.id]), cx + 10 * u, y + h / 2 + 9 * u, 13 * u, '#1d3557', 'center', 'rgba(255,255,255,.95)');
    });
    for (const v of voaBalde) {
      const f = clamp(v.t / 0.9, 0, 1), e = f * f * (3 - 2 * f);
      const sx = G.W / 2 + (v.x - camX) * vs, sy = G.H / 2 + (v.y - camY) * vs;
      const tx = pos[v.id] !== undefined ? pos[v.id] : x + 20 * u, ty = y + h / 2;
      const px = sx + (tx - sx) * e, py = sy + (ty - sy) * e - Math.sin(Math.PI * f) * 70 * u;
      c.globalAlpha = f < 0.95 ? 1 : (1 - f) * 20;
      desenhaEspecie(c, v.id, px, py, (1.5 - 0.8 * e) * u);
      c.globalAlpha = 1;
    }
  }

  /* =====================================================================
     7.ª RONDA (Isaac): "Lá nós podemos levar ao mercado."
     O MERCADO fica ao lado da aldeia, entre o campo castanho, a casa e a estrada grande: uma praça
     de pedrinhas com bancas de toldos às riscas (fruta, a banca da Dona Rosa, flores e pão), o
     AQUÁRIO grande da Dona Rosa, bandeirinhas e gente às compras que acena ao drone.
     Com o drone baixinho (ou de carro ou de mota) dentro do mercado e com coisas no cesto 🧺 ou no
     balde 🪣, o botão de ação é o 🛒 "Vender": as coisas voam do ecrã para a banca uma a uma, a
     Dona Rosa agradece e saltam moedas 🪙 para o contador. Os peixes não se comem: vão viver no
     aquário grande do mercado (vêem-se lá a nadar). A bota velha faz rir a Dona Rosa, que faz um
     vaso de flores com ela (fica na banca).
     Sem nada para vender e com moedas, o botão é o 🛍️ "Comprar": abre a loja (o jogo fica parado,
     ✖ grande para fechar) com coisas para o drone: boné, balão, cores novas, sementes mágicas
     (as plantas crescem 2× mais depressa), isco dourado (os peixes mordem mais depressa e vêm mais
     peixes raros) e luzes de festa. O que se veste liga e desliga com outro toque.
     Paz: nunca se perde moedas nem nada é roubado; se faltarem moedas, a Dona Rosa diz quantas.
     As moedas e a loja ficam guardadas no telemóvel.
     ===================================================================== */
  const KM = 'isaac-drone-moedas', KL = 'isaac-drone-loja';
  const ROSA = { x: 1255, y: 1206 };                 // a Dona Rosa, atrás do balcão dela
  const BALCAO = { x: 1255, y: 1234 };               // onde chegam os legumes (e a bota)
  const AQUARIO = { x: 1318, y: 1158, w: 96, h: 78 };
  const AQ_C = { x: AQUARIO.x + AQUARIO.w / 2, y: AQUARIO.y + AQUARIO.h / 2 };
  const BANCAS = [
    { x: 1092, y: 1150, w: 104, cor: '#e63946', coisas: ['🍎', '🍐', '🍊', '🍋'], vend: { cor: '#457b9d', cab: '#3b2a1a', pele: '#d9a07a' } },
    { x: 1203, y: 1150, w: 104, cor: '#2a9d8f', coisas: ['🥕', '🌽', '🎃', '🥬'], rosa: true },
    { x: 1100, y: 1335, w: 120, cor: '#ff8fab', coisas: ['🌷', '🌻', '🌼', '💐'], vend: { cor: '#90be6d', cab: '#e0b050', pele: '#f2c6a0' } },
    { x: 1290, y: 1335, w: 120, cor: '#ffb703', coisas: ['🥖', '🧀', '🥚', '🍯'], vend: { cor: '#e76f51', cab: '#1b1b1b', pele: '#8d5a3b' } }
  ];
  const PONTOS_MERC = [[1144, 1282], [1255, 1290], [1366, 1270], [1160, 1462], [1350, 1462], [1255, 1395], [1180, 1470], [1310, 1300]];
  // quanto a Dona Rosa paga (moedas)
  const PRECO = { cenoura: 1, alface: 1, milho: 2, morango: 2, girassol: 3, abobora: 3,
    azul: 2, palhaco: 3, dourado: 4, balao: 4, polvo: 5, arcoiris: 10, bota: 1 };
  const ELOGIO = { cenoura: 'Que cenouras tão boas!', milho: 'Que milho tão bom!', abobora: 'Que abóboras tão bonitas!',
    morango: 'Que morangos tão docinhos!', girassol: 'Que girassóis tão bonitos!', alface: 'Que alfaces tão fresquinhas!' };
  // a loja (veste: liga e desliga; cores: cada toque muda a cor)
  const LOJA = [
    { id: 'bone', ic: '🧢', nome: 'Boné', preco: 6, veste: true, diz: 'Um boné para o drone! Que estiloso!', on: 'O drone pôs o boné!', off: 'O drone tirou o boné.' },
    { id: 'balao', ic: '🎈', nome: 'Balão', preco: 10, veste: true, diz: 'Um balão vermelho! Vai sempre atrás do drone!', on: 'O balão voltou!', off: 'O balão foi descansar.' },
    { id: 'cor', ic: '🎨', nome: 'Cores novas', preco: 12, cores: true, diz: 'Cores novas! Toca outra vez para mudar a cor do drone!' },
    { id: 'sementes', ic: '🌱', nome: 'Sementes mágicas', preco: 18, diz: 'Sementes mágicas! As plantas da horta crescem duas vezes mais depressa!' },
    { id: 'isco', ic: '✨', nome: 'Isco dourado', preco: 22, diz: 'Isco dourado! Os peixes mordem mais depressa e vêm peixes raros!' },
    { id: 'luzes', ic: '💡', nome: 'Luzes de festa', preco: 30, veste: true, diz: 'Luzes de festa! O drone está todo iluminado!', on: 'Luzes ligadas! Festa!', off: 'Luzes desligadas.' }
  ];
  const LOJA_ID = {};
  LOJA.forEach(function (l) { LOJA_ID[l.id] = l; });
  const COR_DRONE = ['#f8f9fa', '#4cc9f0', '#ff8fab', '#80ed99', '#ffd60a', '#c77dff'];
  const COR_RISCA = ['#ff8c42', '#ffffff', '#ffffff', '#2a9d8f', '#e63946', '#ffd60a'];
  const NOME_COR = ['branco', 'azul', 'cor-de-rosa', 'verde', 'amarelo', 'roxo'];
  const ISCO_P = { dourado: 2, balao: 1.6, polvo: 2, arcoiris: 3, bota: 0.4 };   // com o isco dourado os raros vêm mais
  let moedas = 0, moedasHud = 0, ganhas = 0, vasos = 0, aqua = {}, moedaPulso = 0;
  let venda = null, voaMercado = [], voaMoedas = [], clientes = [], mercadoVisto = false, rosaFala = null, rosaSalta = 0;
  let balaoP = null, doorIc = null, moedaHudPos = { x: 300, y: 30 };
  const loja = { on: false, sel: 0, tem: {}, usa: {}, cor: 0, t: 0, brilho: null, falta: null };

  function carregaMercado() {
    let m = null, l = null;
    try { m = JSON.parse(localStorage.getItem(KM) || 'null'); } catch (e) { m = null; }
    try { l = JSON.parse(localStorage.getItem(KL) || 'null'); } catch (e) { l = null; }
    moedas = m ? Math.max(0, Math.floor(+m.n || 0)) : 0;
    ganhas = m ? Math.max(0, Math.floor(+m.ganhas || 0)) : 0;
    vasos = m ? clamp(Math.floor(+m.vasos || 0), 0, 99) : 0;
    aqua = {};
    if (m && m.aqua) ESPECIES.forEach(function (e) { const n = Math.floor(+m.aqua[e.id] || 0); if (n > 0 && e.id !== 'bota') aqua[e.id] = n; });
    moedasHud = moedas;
    loja.tem = {}; loja.usa = {}; loja.cor = 0;
    if (l && l.tem) LOJA.forEach(function (it) { if (l.tem[it.id]) { loja.tem[it.id] = true; if (it.veste && l.usa && l.usa[it.id]) loja.usa[it.id] = true; } });
    if (l && loja.tem.cor) loja.cor = clamp(l.cor | 0, 0, COR_DRONE.length - 1);
  }
  function guardaMoedas() {
    try { localStorage.setItem(KM, JSON.stringify({ n: moedas, ganhas: ganhas, vasos: vasos, aqua: aqua })); return true; } catch (e) { return false; }
  }
  function guardaLoja() {
    try { localStorage.setItem(KL, JSON.stringify({ tem: loja.tem, usa: loja.usa, cor: loja.cor })); return true; } catch (e) { return false; }
  }
  function usaLoja(id) { return !!loja.tem[id] && !!loja.usa[id]; }
  function rosaDiz(t, dur) { rosaFala = { txt: t, t: dur || 3 }; }

  /* ---------- a gente do mercado ---------- */
  function criaClientes() {
    clientes = [];
    for (let i = 0; i < 4; i++) {
      const p = PONTOS_MERC[(i * 3) % PONTOS_MERC.length];
      clientes.push({ x: p[0], y: p[1], tx: p[0], ty: p[1], espera: rnd(0.3, 3), ang: -Math.PI / 2, passo: rnd(0, 10), acena: 0, ola: rnd(0, 3),
        cor: CAMISOLAS[(i * 3 + 1) % CAMISOLAS.length], cab: CABELOS[i % CABELOS.length], pele: PELES[(i + 1) % PELES.length], saco: ['#e9c46a', '#90be6d', '#f4a261', '#bde0fe'][i] });
    }
  }
  function pertoMercado() { return !!drone && drone.modo !== 'toca' && noRect(drone.x, drone.y, MERCADO, 40); }
  function podeMercado() {
    const d = drone;
    if (!d || d.estado !== 'voa' || !pertoMercado()) return false;
    if (d.modo === 'ar') return d.alt < 0.6;
    return d.modo === 'carro' || d.modo === 'mota';
  }
  function contaParaVender() {
    let n = 0;
    if (horta) for (const k in horta.cesto) n += horta.cesto[k] > 0 ? horta.cesto[k] : 0;
    if (balde) for (const k in balde.n) n += balde.n[k] > 0 ? balde.n[k] : 0;
    return n;
  }
  function acaoMercado() {
    if (venda || loja.on || !podeMercado()) return null;
    if (contaParaVender() > 0) return '🛒';
    if (moedas > 0 || Object.keys(loja.tem).length) return '🛍️';
    return null;
  }
  function fazMercado() {
    const a = acaoMercado();
    if (a === '🛒') return comecaVenda();
    if (a === '🛍️') return abreLoja();
    return null;
  }

  /* ---------- vender à Dona Rosa ---------- */
  function itensParaVender() {
    const l = [];
    if (horta) CULT.forEach(function (k) { for (let i = 0; i < (horta.cesto[k.id] || 0); i++) l.push({ tipo: 'horta', id: k.id, ic: k.ic, preco: PRECO[k.id] || 1 }); });
    if (balde) ESPECIES.forEach(function (e) { for (let i = 0; i < (balde.n[e.id] || 0); i++) l.push({ tipo: 'peixe', id: e.id, preco: PRECO[e.id] || 2 }); });
    return l;
  }
  function comecaVenda() {
    if (venda) return null;
    const l = itensParaVender();
    if (!l.length) return null;
    let total = 0, nh = {};
    l.forEach(function (it) { total += it.preco; if (it.tipo === 'horta') nh[it.id] = (nh[it.id] || 0) + 1; });
    venda = { fila: l, i: 0, t: 0, prox: 0.15, dt: clamp(3.2 / l.length, 0.1, 0.32), ganho: 0, total: total, nh: nh,
      peixes: l.some(function (it) { return it.tipo === 'peixe' && it.id !== 'bota'; }), bota: l.some(function (it) { return it.id === 'bota'; }),
      arco: l.some(function (it) { return it.id === 'arcoiris'; }) };
    sfx('pop');
    rosaDiz('Olá! Deixa ver! 😊', 2);
    return { itens: l.length, moedas: total };
  }
  // tira uma coisa do cesto ou do balde (e diz de onde sai no ecrã, para voar de lá)
  function tiraDoStock(it) {
    const u = uHud();
    let sx = 10 + 20 * u, sy = yHudLado(u) + 18 * u;
    if (it.tipo === 'horta' && horta) {
      const ids = CULT.filter(function (k) { return horta.cesto[k.id] > 0; });
      const i = ids.findIndex(function (k) { return k.id === it.id; });
      if (i >= 0) sx = 10 + 46 * u + i * 31 * u;
      horta.cesto[it.id] = (horta.cesto[it.id] || 0) - 1;
      if (horta.cesto[it.id] <= 0) delete horta.cesto[it.id];
      guardaHorta();
    } else if (balde) {
      const temCesto = !!horta && CULT.some(function (k) { return horta.cesto[k.id] > 0; });
      if (temCesto) sy += 42 * u;
      const ids = ESPECIES.filter(function (e) { return balde.n[e.id] > 0; });
      const i = ids.findIndex(function (e) { return e.id === it.id; });
      if (i >= 0) sx = 10 + 48 * u + i * 31 * u;
      balde.n[it.id] = (balde.n[it.id] || 0) - 1;
      if (balde.n[it.id] <= 0) delete balde.n[it.id];
      guardaPesca();
    }
    return { x: sx, y: sy };
  }
  function alvoDe(it) { return it.tipo === 'peixe' && it.id !== 'bota' ? AQ_C : BALCAO; }
  // a coisa chegou à banca: moedas!
  function chegouBanca(it) {
    const a = alvoDe(it);
    moedas += it.preco; ganhas += it.preco;
    if (venda) venda.ganho += it.preco;
    const n = Math.min(it.preco, 4);
    for (let j = 0; j < n; j++) {
      const v = Math.floor(it.preco / n) + (j < it.preco % n ? 1 : 0);
      voaMoedas.push({ x: a.x + rnd(-14, 14), y: a.y + rnd(-10, 6), t: -j * 0.09, v: v });
    }
    poof(a.x, a.y - 8, 'brilho', 5);
    texto('+' + it.preco + ' 🪙', a.x, a.y - 34, '#ffd60a');
    rosaSalta = 0.45;
    if (it.id === 'bota') {
      vasos = Math.min(99, vasos + 1);
      sfx('giggle');
      texto('Ahah! 👢🌸', ROSA.x, ROSA.y - 52, '#ffffff');
      rosaDiz('Ahah! Vou fazer um vaso de flores! 🌸', 2.6);
    } else if (it.tipo === 'peixe') {
      aqua[it.id] = (aqua[it.id] || 0) + 1;
      for (let j = 0; j < 6; j++) parts.push({ x: AQ_C.x + rnd(-20, 20), y: AQUARIO.y + 8, vx: rnd(-60, 60), vy: rnd(-90, -20), t: 0, life: 0.5, tipo: 'gota', cor: '#caf0f8' });
      if (it.id === 'arcoiris') { sfx('magia'); texto('Uau! 🌈', AQ_C.x, AQ_C.y - 56, '#ffffff'); }
      else sfx('ping');
    } else sfx('ping');
    guardaMoedas();
  }
  function frasesVenda(v) {
    const f = ['Obrigada!'];
    let melhor = null;
    for (const k in v.nh) if (!melhor || v.nh[k] > v.nh[melhor]) melhor = k;
    if (melhor) f.push(ELOGIO[melhor]);
    if (v.arco) f.push('Um peixe arco-íris! Que maravilha!');
    if (v.peixes) f.push('Os peixes vão viver no meu aquário grande!');
    if (v.bota) f.push('E com a bota velha faço um vaso de flores! Ahah!');
    f.push('Ganhaste ' + v.ganho + (v.ganho === 1 ? ' moeda!' : ' moedas!'));
    return f.join(' ');
  }
  function acabaVenda(calado) {
    if (!venda) return null;
    const v = venda;
    while (v.i < v.fila.length) { const it = v.fila[v.i++]; tiraDoStock(it); chegouBanca(it); }
    for (const q of voaMercado) if (!q.chegou) { q.chegou = true; chegouBanca(q.it); }
    voaMercado = [];
    venda = null;
    if (stats) stats.vendas = (stats.vendas || 0) + 1;
    if (!calado) {
      const frase = frasesVenda(v);
      diz(frase, true);
      rosaDiz(v.bota ? 'Obrigada! Ahah, a bota! 😂' : 'Obrigada! 😊', 3.2);
      if (G.addStars) G.addStars(1);
      sfx('tada');
      texto('⭐ +1', ROSA.x, ROSA.y - 80, '#ffd60a');
      poof(ROSA.x, ROSA.y - 20, 'confete', 18);
      const barato = LOJA.filter(function (l) { return !loja.tem[l.id] && l.preco <= moedas; })[0];
      if (barato) popup = { txt: '🛍️ Já podes comprar na loja!', t: 3 };
    } else { moedasHud = moedas; voaMoedas = []; }
    return { ganho: v.ganho, moedas: moedas };
  }
  function atualizaMercado(dt) {
    // a gente às compras
    const voa = drone.estado !== 'carrega';
    for (const k of clientes) {
      if (k.espera > 0) {
        k.espera -= dt;
        if (k.espera <= 0) { const p = escolhe(PONTOS_MERC); k.tx = p[0] + rnd(-10, 10); k.ty = p[1] + rnd(-6, 6); }
      } else {
        const dx = k.tx - k.x, dy = k.ty - k.y, d = Math.hypot(dx, dy);
        if (d < 3) { k.espera = rnd(1.5, 4.5); k.ang = k.ty < 1320 ? -Math.PI / 2 : (k.ty < 1420 ? Math.PI / 2 : -Math.PI / 2); }
        else { const v = 34 * (k.acena > 0 ? 0.3 : 1); k.x += dx / d * Math.min(v * dt, d); k.y += dy / d * Math.min(v * dt, d); k.ang = Math.atan2(dy, dx); k.passo += dt * 6; }
      }
      const perto = voa && dist(k.x, k.y, drone.x, drone.y) < 150;
      k.acena = perto ? 1 : Math.max(0, k.acena - dt);
      k.ola -= dt;
      if (perto && k.ola <= 0) { k.ola = rnd(6, 10); texto(escolhe(['Olá drone!', 'Bom dia!', 'Que giro!', 'Olá!']), k.x, k.y - 22); }
    }
    rosaSalta = Math.max(0, rosaSalta - dt);
    if (rosaFala) { rosaFala.t -= dt; if (rosaFala.t <= 0) rosaFala = null; }
    // a venda: uma coisa de cada vez sai do ecrã para a banca
    if (venda) {
      venda.t += dt;
      while (venda.i < venda.fila.length && venda.t >= venda.prox) {
        const it = venda.fila[venda.i++];
        venda.prox += venda.dt;
        const s = tiraDoStock(it);
        voaMercado.push({ it: it, t: 0, sx: s.x, sy: s.y, chegou: false });
        sfx('pop');
      }
    }
    for (const q of voaMercado) { q.t += dt; if (q.t >= 0.8 && !q.chegou) { q.chegou = true; chegouBanca(q.it); } }
    voaMercado = voaMercado.filter(function (q) { return q.t < 0.85; });
    if (venda && venda.i >= venda.fila.length && !voaMercado.length) acabaVenda(false);
    // as moedas a voar para o contador
    for (const m of voaMoedas) { m.t += dt; if (m.t >= 0.75 && !m.ok) { m.ok = true; moedasHud = Math.min(moedas, moedasHud + m.v); moedaPulso = 1; } }
    voaMoedas = voaMoedas.filter(function (m) { return !m.ok; });
    if (!voaMoedas.length && !venda) moedasHud = moedas;
    moedasHud = Math.min(moedasHud, moedas);
    moedaPulso = Math.max(0, moedaPulso - dt * 3);
    // a primeira vez que se chega ao mercado (em cada visita) explica-se o botão
    const dentro = drone.modo !== 'toca' && noRect(drone.x, drone.y, MERCADO, 0);
    if (!mercadoVisto && dentro) {
      mercadoVisto = true;
      if (contaParaVender() > 0) { popup = { txt: '🛒 vende à Dona Rosa', t: 3.2 }; diz('O mercado! A Dona Rosa compra legumes e peixes! Carrega no carrinho!', true); }
      else if (moedas > 0) { popup = { txt: '🛍️ a loja da Dona Rosa', t: 3.2 }; diz('O mercado! Tens moedas para a loja da Dona Rosa!', true); }
      else { popup = { txt: '🥕 horta  +  🎣 lago  →  🛒 mercado', t: 3.6 }; diz('O mercado da Dona Rosa! Traz legumes da horta e peixes do lago para vender!', true); }
      rosaDiz('Olá! Bem-vindo ao mercado! 😊', 3);
    } else if (mercadoVisto && !noRect(drone.x, drone.y, MERCADO, 700)) mercadoVisto = false;
  }

  /* ---------- a loja (por cima do jogo; o mundo fica parado) ---------- */
  function abreLoja() {
    if (loja.on) return true;
    if (rec) paraGravar();
    loja.on = true; loja.sel = 0; loja.t = 0; loja.brilho = null; loja.falta = null;
    hum(0); sfx('pop');
    diz('Bem-vindo à loja da Dona Rosa! O que queres comprar?', true);
    classes();
    return true;
  }
  function fechaLoja() {
    if (!loja.on) return false;
    loja.on = false;
    sfx('door');
    classes();
    return false;
  }
  function compraLoja(id) {
    const L = LOJA_ID[id];
    if (!L) return { ok: false, motivo: 'não existe' };
    if (loja.tem[id]) {   // já é nosso: liga e desliga, ou muda a cor
      if (L.veste) { loja.usa[id] = !loja.usa[id]; diz(loja.usa[id] ? L.on : L.off, true); sfx(loja.usa[id] ? 'star' : 'pop'); }
      else if (L.cores) { loja.cor = (loja.cor + 1) % COR_DRONE.length; diz('Drone ' + NOME_COR[loja.cor] + '!', true); sfx('magia'); }
      else { diz('Já temos ' + L.nome.toLowerCase() + '! Estão a funcionar!', true); sfx('pop'); }
      loja.brilho = { id: id, t: 0.8 };
      guardaLoja();
      return { ok: true, ja: true, usa: !!loja.usa[id], cor: loja.cor, moedas: moedas };
    }
    if (moedas < L.preco) {   // faltam moedas: não faz mal, diz quantas
      const f = L.preco - moedas;
      loja.falta = { id: id, t: 1.2 };
      sfx('boing');
      diz('Faltam ' + f + (f === 1 ? ' moeda' : ' moedas') + '! Vende mais legumes e peixes à Dona Rosa!', true);
      return { ok: false, falta: f, moedas: moedas };
    }
    moedas -= L.preco; moedasHud = moedas; voaMoedas = [];
    loja.tem[id] = true;
    if (L.veste) loja.usa[id] = true;
    if (L.cores) loja.cor = 1;
    if (id === 'balao') balaoP = null;
    loja.brilho = { id: id, t: 1.2 };
    guardaMoedas(); guardaLoja();
    sfx('tada');
    diz(L.diz, true);
    if (stats) stats.compras = (stats.compras || 0) + 1;
    return { ok: true, moedas: moedas };
  }
  // a zona do iPhone (entalhe, relógio, cantos redondos) em unidades do canvas, para o ✖ não ficar lá por baixo
  let safeEl = null;
  function zonaSegura() {
    const z = { t: 0, l: 0, r: 0, k: 1 };
    if (typeof document === 'undefined' || !document.body || typeof getComputedStyle === 'undefined') return z;
    if (!safeEl) {
      safeEl = document.createElement('div');
      safeEl.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';
      document.body.appendChild(safeEl);
    }
    const cs = getComputedStyle(safeEl), k = G.W / Math.max(1, window.innerWidth || G.W);
    z.k = k;
    z.t = (parseFloat(cs.paddingTop) || 0) * k; z.l = (parseFloat(cs.paddingLeft) || 0) * k; z.r = (parseFloat(cs.paddingRight) || 0) * k;
    return z;
  }
  function layoutLoja() {
    const u = uHud(), W = G.W, H = G.H, Z = zonaSegura();
    const ex = Math.max(Z.l, (W > H ? 48 : 14) * Z.k) + 10 * u, ey = Math.max(Z.t + 8 * Z.k, (H > W ? 62 : 26) * Z.k);   // mesmo sem saber o entalhe, o ✖ fica abaixo da barra do relógio
    const cols = W >= H * 1.1 ? 3 : 2, rows = Math.ceil(LOJA.length / cols);
    const estreito = W < 560, top = 96 * u + ey * 0.6 + (estreito ? 60 * u : 0), gap = 14 * u, pad = 16 * u + Math.max(Z.l, Z.r), bot = 46 * u;
    let cw = Math.min(250 * u, (W - pad * 2 - gap * (cols - 1)) / cols);
    let ch = Math.min(cw * 0.92, (H - top - bot - gap * (rows - 1)) / rows);
    cw = Math.min(cw, ch * 1.45);
    const x0 = (W - (cw * cols + gap * (cols - 1))) / 2;
    const R = LOJA.map(function (l, i) { const col = i % cols, row = Math.floor(i / cols); return { x: x0 + col * (cw + gap), y: top + row * (ch + gap), w: cw, h: ch }; });
    return { u: u, R: R, cols: cols, fx: ex + 34 * u, fy: ey + 34 * u, fr: 34 * u, ty: ey + 34 * u, cr: Z.r, my: estreito ? ey + 34 * u + 30 * u : ey + 14 * u };
  }
  function atualizaLoja(dt, pt) {
    const I = G.input, L = layoutLoja();
    loja.t += dt;
    if (loja.brilho) { loja.brilho.t -= dt; if (loja.brilho.t <= 0) loja.brilho = null; }
    if (loja.falta) { loja.falta.t -= dt; if (loja.falta.t <= 0) loja.falta = null; }
    if (pt.clique && loja.t >= 0.2) {
      const c = pt.clique;
      if (dist(c.x, c.y, L.fx, L.fy) < L.fr + 22) { fechaLoja(); return; }   // alvo grande para dedos pequenos
      for (let i = 0; i < L.R.length; i++) {
        const r = L.R[i];
        if (c.x > r.x && c.x < r.x + r.w && c.y > r.y && c.y < r.y + r.h) { loja.sel = i; compraLoja(LOJA[i].id); return; }
      }
    }
    if (!I || loja.t < 0.35) return;   // o toque que abriu a loja não compra nada
    const n = LOJA.length;
    if (I.justPressed('left')) { loja.sel = (loja.sel + n - 1) % n; sfx('pop'); }
    if (I.justPressed('right')) { loja.sel = (loja.sel + 1) % n; sfx('pop'); }
    if (I.justPressed('up')) { loja.sel = (loja.sel + n - L.cols) % n; sfx('pop'); }
    if (I.justPressed('down')) { loja.sel = (loja.sel + L.cols) % n; sfx('pop'); }
    if (I.justPressed('fire') || I.justPressed('chama') || I.justPressed('jump')) compraLoja(LOJA[loja.sel].id);
  }
  function desenhaLoja(c, t) {
    const W = G.W, H = G.H, L = layoutLoja(), u = L.u;
    c.fillStyle = 'rgba(43,29,20,0.95)'; c.fillRect(0, 0, W, H);
    // o toldo às riscas lá em cima
    const sw = 34 * u;
    for (let i = 0; i * sw < W; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#2a9d8f'; c.fillRect(i * sw, 0, sw, 14 * u); }
    for (let i = 0; i * sw < W; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#2a9d8f'; c.beginPath(); c.arc(i * sw + sw / 2, 14 * u, sw / 2, 0, Math.PI); c.fill(); }
    // ✖ para fechar
    c.fillStyle = '#ff6b6b'; circ(c, L.fx, L.fy, L.fr); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3; circ(c, L.fx, L.fy, L.fr); c.stroke();
    label(c, '✖', L.fx, L.fy + 1, 30 * u, '#ffffff', 'center', 'none');
    label(c, '🛍️ A loja da Dona Rosa', W / 2, L.ty, 28 * u, '#ffffff', 'center', 'rgba(0,0,0,.4)');
    // as moedas
    const pw = 112 * u, px = W - pw - 14 * u - L.cr, py = L.my;
    c.fillStyle = 'rgba(255,255,255,0.92)'; rr(c, px, py, pw, 40 * u, 20 * u); c.fill();
    emoji(c, '🪙', px + 22 * u, py + 20 * u, 22 * u);
    label(c, String(moedas), px + 44 * u, py + 21 * u, 24 * u, '#1d3557', 'left', 'none');
    LOJA.forEach(function (it, i) {
      const r = L.R[i], tem = !!loja.tem[it.id], sel = i === loja.sel;
      const br = loja.brilho && loja.brilho.id === it.id ? loja.brilho.t : 0;
      const fa = loja.falta && loja.falta.id === it.id ? loja.falta.t : 0;
      c.save();
      c.translate(r.x + r.w / 2 + (fa > 0 ? Math.sin(fa * 40) * 5 * u : 0), r.y + r.h / 2);
      const k = 1 + br * 0.08;
      c.scale(k, k);
      c.fillStyle = tem ? '#e9fbe9' : '#ffffff'; rr(c, -r.w / 2, -r.h / 2, r.w, r.h, 18 * u); c.fill();
      if (sel || br > 0) { c.strokeStyle = br > 0 ? '#52d273' : '#ffd60a'; c.lineWidth = 5 * u; rr(c, -r.w / 2, -r.h / 2, r.w, r.h, 18 * u); c.stroke(); }
      const iy = -r.h * 0.17, is = Math.min(r.h * 0.36, 54 * u);
      if (it.cores) {   // as cores à volta do pincel
        COR_DRONE.forEach(function (q, j) { const a = j / COR_DRONE.length * TAU + t * 0.6; c.fillStyle = q; circ(c, Math.cos(a) * is * 0.75, iy + Math.sin(a) * is * 0.55, 7 * u); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1; c.stroke(); });
      }
      emoji(c, it.ic, 0, iy + (sel ? Math.sin(t * 5) * 3 * u : 0), is);
      if (it.id === 'sementes') emoji(c, '✨', is * 0.38, iy - is * 0.3, is * 0.45);
      label(c, it.nome, 0, r.h * 0.17, Math.min(20 * u, r.w / 8), '#1d3557', 'center', 'none');
      let txt, cor;
      if (tem) {
        if (it.veste) { txt = loja.usa[it.id] ? '✔ Ligado' : '○ Desligado'; cor = loja.usa[it.id] ? '#2a9d8f' : '#8d99ae'; }
        else if (it.cores) { txt = '✔ Toca: ' + NOME_COR[loja.cor]; cor = '#2a9d8f'; }
        else { txt = '✔ Já é teu'; cor = '#2a9d8f'; }
      } else { txt = '🪙 ' + it.preco; cor = moedas >= it.preco ? '#e09f3e' : '#8d99ae'; }
      label(c, txt, 0, r.h * 0.36, Math.min(19 * u, r.w / 8.5), cor, 'center', 'none');
      if (!tem && moedas < it.preco && fa > 0) label(c, 'Faltam ' + (it.preco - moedas) + ' 🪙', 0, -r.h * 0.42, 15 * u, '#e63946', 'center', 'none');
      c.restore();
    });
    label(c, 'Toca numa coisa para comprar ou para ligar e desligar', W / 2, H - 22 * u, 16 * u, '#ffe8c2', 'center', 'none');
  }

  /* ---------- o mercado: desenho ---------- */
  function desenhaMercado(c) {
    const M = MERCADO, t = tempo;
    // o caminho até à estrada grande e a praça de pedrinhas
    c.fillStyle = '#e6c993'; c.fillRect(M.x + M.w / 2 - 34, M.y + M.h - 10, 68, 1575 - (M.y + M.h - 10));
    c.fillStyle = 'rgba(0,0,0,0.1)'; rr(c, M.x + 4, M.y + 6, M.w, M.h, 26); c.fill();
    c.fillStyle = '#ead7b0'; rr(c, M.x, M.y, M.w, M.h, 26); c.fill();
    c.save(); rr(c, M.x, M.y, M.w, M.h, 26); c.clip();
    c.strokeStyle = 'rgba(160,120,70,0.22)'; c.lineWidth = 1.5;
    c.beginPath();
    for (let y = M.y + 18; y < M.y + M.h; y += 18) { c.moveTo(M.x, y); c.lineTo(M.x + M.w, y); }
    for (let y = M.y, j = 0; y < M.y + M.h; y += 18, j++) for (let x = M.x + (j % 2 ? 0 : 13); x < M.x + M.w; x += 26) { c.moveTo(x, y); c.lineTo(x, y + 18); }
    c.stroke();
    c.restore();
    c.strokeStyle = '#c9a66b'; c.lineWidth = 4; rr(c, M.x, M.y, M.w, M.h, 26); c.stroke();
    // canteiros de flores nos cantos
    [[M.x + 22, M.y + M.h - 22], [M.x + M.w - 22, M.y + M.h - 22]].forEach(function (p) {
      c.fillStyle = '#6a994e'; circ(c, p[0], p[1], 15); c.fill();
      ['#ff8fab', '#ffd60a', '#ffffff', '#cdb4ff'].forEach(function (q, j) { const a = j * TAU / 4 + 0.4; c.fillStyle = q; circ(c, p[0] + Math.cos(a) * 7, p[1] + Math.sin(a) * 7, 3.5); c.fill(); });
    });
    for (const B of BANCAS) banca(c, B, t);
    aquario(c, t);
    // os vasos de flores feitos com as botas velhas (ao lado do balcão da Dona Rosa)
    for (let i = 0; i < Math.min(vasos, 6); i++) {
      const vx = 1212 + i * 17, vy = 1262;
      c.fillStyle = 'rgba(0,0,0,0.15)'; elipse(c, vx + 2, vy + 9, 8, 3); c.fill();
      c.fillStyle = '#8d6e63'; rr(c, vx - 5, vy - 4, 9, 13, 2); c.fill(); rr(c, vx - 5, vy + 4, 14, 6, 3); c.fill();
      ['#ff4d6d', '#ffd60a', '#c77dff'].forEach(function (q, j) { c.fillStyle = q; circ(c, vx - 4 + j * 4, vy - 7 - (j % 2) * 3, 3); c.fill(); });
      c.fillStyle = '#52b788'; circ(c, vx, vy - 3, 2); c.fill();
    }
    // a gente às compras (com o saco)
    for (const k of clientes) {
      pessoa(c, k.x, k.y, k.ang, k.cor, k.cab, k.pele, k.acena, k.passo, 1);
      const sa = k.ang + Math.PI / 2;
      c.fillStyle = k.saco; rr(c, k.x + Math.cos(sa) * 9 - 4, k.y + Math.sin(sa) * 9 - 4, 8, 8, 2); c.fill();
      c.fillStyle = '#52b788'; circ(c, k.x + Math.cos(sa) * 9, k.y + Math.sin(sa) * 9 - 4, 2.4); c.fill();
    }
    // as bandeirinhas por cima de tudo
    bandeirinhas(c, M.x + 10, M.y + 172, M.x + M.w - 10, M.y + 172, t);
    bandeirinhas(c, M.x + 10, M.y + 326, M.x + M.w - 10, M.y + 326, t + 1);
    // a placa à entrada
    const px = M.x + M.w / 2, py = M.y + M.h - 14;
    c.fillStyle = '#7f5539'; c.fillRect(px - 44, py - 4, 5, 22); c.fillRect(px + 39, py - 4, 5, 22);
    c.fillStyle = '#deb887'; rr(c, px - 58, py - 16, 116, 28, 7); c.fill();
    c.strokeStyle = '#8d6e4f'; c.lineWidth = 2; rr(c, px - 58, py - 16, 116, 28, 7); c.stroke();
    label(c, 'MERCADO', px - 8, py - 1, 15, '#5a3d25', 'center', 'none');
    emoji(c, '🛒', px + 42, py - 2, 15);
    // a Dona Rosa a falar
    if (rosaFala) {
      const a = Math.min(1, rosaFala.t * 2);
      c.globalAlpha = a;
      c.font = 'bold 15px sans-serif';
      const tw = c.measureText(rosaFala.txt).width + 22, bx = ROSA.x, by = ROSA.y - 62;
      c.fillStyle = '#ffffff'; rr(c, bx - tw / 2, by - 15, tw, 28, 12); c.fill();
      c.beginPath(); c.moveTo(bx - 7, by + 12); c.lineTo(bx + 1, by + 24); c.lineTo(bx + 7, by + 12); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 1.5; rr(c, bx - tw / 2, by - 15, tw, 28, 12); c.stroke();
      label(c, rosaFala.txt, bx, by - 1, 15, '#1d3557', 'center', 'none');
      c.globalAlpha = 1;
    }
  }
  function bandeirinhas(c, x0, y0, x1, y1, t) {
    const n = Math.max(2, Math.floor((x1 - x0) / 22));
    const CF = ['#e63946', '#ffd60a', '#3a86ff', '#52b788', '#ff8fab', '#ff8c42'];
    c.strokeStyle = 'rgba(80,60,40,0.7)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + 16, x1, y1); c.stroke();
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f + 32 * f * (1 - f);
      const bal = Math.sin(t * 3 + i) * 2;
      c.fillStyle = CF[i % CF.length];
      c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x + bal, y + 13); c.closePath(); c.fill();
    }
  }
  function banca(c, B, t) {
    const x = B.x, y = B.y, w = B.w;
    c.fillStyle = 'rgba(0,0,0,0.14)'; rr(c, x + 4, y + 6, w, 96, 8); c.fill();
    c.fillStyle = '#7f5539'; c.fillRect(x + 3, y + 6, 5, 90); c.fillRect(x + w - 8, y + 6, 5, 90);
    // quem vende (atrás do balcão)
    const sx = x + w / 2, sy = y + 56;
    if (B.rosa) donaRosa(c, ROSA.x, ROSA.y - rosaSalta * 8 * Math.sin(rosaSalta / 0.45 * Math.PI), t);
    else if (B.vend) pessoa(c, sx, sy, Math.PI / 2, B.vend.cor, B.vend.cab, B.vend.pele, drone && dist(sx, sy, drone.x, drone.y) < 150 ? 1 : 0, 0, 1.15);
    // o balcão com as caixas
    c.fillStyle = '#c08552'; rr(c, x, y + 70, w, 28, 6); c.fill();
    c.fillStyle = '#deb887'; rr(c, x, y + 70, w, 6, 3); c.fill();
    B.coisas.forEach(function (ic, i) {
      const cx = x + w * (i + 0.5) / B.coisas.length;
      c.fillStyle = '#a47148'; rr(c, cx - 11, y + 76, 22, 18, 3); c.fill();
      c.strokeStyle = '#7f5539'; c.lineWidth = 1.2; rr(c, cx - 11, y + 76, 22, 18, 3); c.stroke();
      emoji(c, ic, cx, y + 85, 15);
    });
    // o toldo às riscas
    c.save(); rr(c, x - 4, y, w + 8, 36, 6); c.clip();
    for (let i = 0, xx = x - 4; xx < x + w + 4; i++, xx += 13) { c.fillStyle = i % 2 ? '#ffffff' : B.cor; c.fillRect(xx, y, 13, 36); }
    c.fillStyle = 'rgba(0,0,0,0.07)'; c.fillRect(x - 4, y + 22, w + 8, 14);
    c.restore();
    for (let i = 0, xx = x - 4; xx < x + w + 4; i++, xx += 13) { c.fillStyle = i % 2 ? '#ffffff' : B.cor; c.beginPath(); c.arc(xx + 6.5, y + 36, 6.5, 0, Math.PI); c.fill(); }
    if (B.rosa) { c.fillStyle = 'rgba(255,255,255,0.9)'; rr(c, x + w / 2 - 34, y + 8, 68, 20, 8); c.fill(); label(c, 'Dona Rosa', x + w / 2, y + 18, 12, '#2a9d8f', 'center', 'none'); }
  }
  // a Dona Rosa: senhora simpática de avental branco, lenço vermelho e uma flor no cabelo (vista meio de frente)
  function donaRosa(c, x, y, t) {
    const perto = !!drone && dist(x, y, drone.x, drone.y) < 170 && drone.estado !== 'carrega';
    c.save(); c.translate(x, y); c.scale(1.3, 1.3);
    c.fillStyle = 'rgba(0,0,0,0.15)'; elipse(c, 2, 9, 12, 4); c.fill();
    c.fillStyle = '#ff6b9a'; elipse(c, 0, 3, 11, 8); c.fill();                          // o vestido
    c.fillStyle = '#ffffff'; rr(c, -6, -1, 12, 10, 3); c.fill();                       // o avental
    c.strokeStyle = '#e0e0e0'; c.lineWidth = 1; rr(c, -3, 3, 6, 4, 1.5); c.stroke();  // o bolso
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-5, -1); c.lineTo(-3, -5); c.moveTo(5, -1); c.lineTo(3, -5); c.stroke();
    c.fillStyle = '#f2c6a0';                                                           // os braços (um acena)
    circ(c, -11, 4, 2.8); c.fill();
    if (perto) { const w = Math.sin(t * 9) * 0.5; c.strokeStyle = '#f2c6a0'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(9, 0); c.lineTo(13 + Math.cos(-1.2 + w) * 6, -2 + Math.sin(-1.2 + w) * 6); c.stroke(); circ(c, 13 + Math.cos(-1.2 + w) * 8, -2 + Math.sin(-1.2 + w) * 8, 2.8); c.fill(); }
    else { circ(c, 11, 4, 2.8); c.fill(); }
    c.fillStyle = '#f2c6a0'; circ(c, 0, -7, 7); c.fill();                            // a cara
    c.fillStyle = '#b0b0b0'; c.beginPath(); c.arc(0, -8, 7.3, Math.PI * 1.05, Math.PI * 1.95); c.fill();   // o cabelo grisalho
    circ(c, 0, -15, 3.6); c.fill();                                                    // o carrapito
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, -9, 7.6, Math.PI * 1.15, Math.PI * 1.85); c.lineTo(0, -9); c.closePath(); c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1;   // o lenço
    c.fillStyle = '#ffd60a'; circ(c, 5.5, -12, 2.2); c.fill();                        // a flor no cabelo
    c.fillStyle = '#ff8fab'; for (let j = 0; j < 5; j++) { const a = j * TAU / 5; circ(c, 5.5 + Math.cos(a) * 2.6, -12 + Math.sin(a) * 2.6, 1.5); c.fill(); }
    c.fillStyle = '#1d3557'; circ(c, -2.5, -7, 1); c.fill(); circ(c, 2.5, -7, 1); c.fill();   // os olhos
    c.fillStyle = 'rgba(255,120,120,0.5)'; circ(c, -4.2, -4.6, 1.4); c.fill(); circ(c, 4.2, -4.6, 1.4); c.fill();   // bochechas
    c.strokeStyle = '#1d3557'; c.lineWidth = 1; c.beginPath(); c.arc(0, -5, 2.4, 0.2, Math.PI - 0.2); c.stroke();  // a sorrir
    c.restore();
  }
  function aquario(c, t) {
    const A = AQUARIO;
    c.fillStyle = 'rgba(0,0,0,0.15)'; rr(c, A.x + 4, A.y + 6, A.w, A.h, 10); c.fill();
    c.fillStyle = '#7f5539'; rr(c, A.x - 4, A.y + A.h - 6, A.w + 8, 14, 4); c.fill();   // o móvel
    const g = c.createLinearGradient(0, A.y, 0, A.y + A.h);
    g.addColorStop(0, '#90e0ef'); g.addColorStop(1, '#0096c7');
    c.fillStyle = g; rr(c, A.x, A.y, A.w, A.h, 10); c.fill();
    c.fillStyle = '#f1dca7'; rr(c, A.x + 3, A.y + A.h - 14, A.w - 6, 11, 5); c.fill();   // areia
    c.strokeStyle = '#2d6a4f'; c.lineWidth = 3; c.lineCap = 'round';                       // algas
    [A.x + 14, A.x + 80].forEach(function (sx, j) { c.beginPath(); c.moveTo(sx, A.y + A.h - 8); c.quadraticCurveTo(sx + Math.sin(t * 2 + j) * 6, A.y + A.h - 28, sx + Math.sin(t * 2 + j + 1) * 4, A.y + A.h - 42); c.stroke(); });
    // os peixes que já vieram viver para aqui (até 10 a nadar)
    const lista = [];
    ESPECIES.forEach(function (e) { for (let i = 0; i < (aqua[e.id] || 0) && lista.length < 10; i++) lista.push(e.id); });
    lista.forEach(function (id, i) {
      const sp = 0.35 + (i % 3) * 0.12, f = (t * sp + i * 0.37) % 2, dir = f < 1 ? 1 : -1, k = f < 1 ? f : 2 - f;
      const fx = A.x + 14 + k * (A.w - 28), fy = A.y + 14 + ((i * 13) % (A.h - 34)) + Math.sin(t * 2 + i) * 3;
      c.save(); c.translate(fx, fy); if (dir < 0) c.scale(-1, 1);
      desenhaEspecie(c, id, 0, 0, 0.55, 0);
      c.restore();
    });
    c.fillStyle = 'rgba(255,255,255,0.6)';   // bolhinhas
    for (let i = 0; i < 4; i++) { const f = (t * 0.5 + i * 0.27) % 1; circ(c, A.x + 20 + i * 18, A.y + A.h - 14 - f * (A.h - 20), 2 + f); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, A.x + 6, A.y + 5, 10, A.h - 22, 5); c.fill();   // o brilho do vidro
    c.strokeStyle = '#caf0f8'; c.lineWidth = 3; rr(c, A.x, A.y, A.w, A.h, 10); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.92)'; rr(c, A.x + A.w / 2 - 38, A.y + A.h + 8, 76, 18, 7); c.fill();
    label(c, '🐠 AQUÁRIO', A.x + A.w / 2, A.y + A.h + 17, 11, '#0077b6', 'center', 'none');
  }

  /* ---------- as coisas da loja no drone ---------- */
  function atualizaBalao(dt) {
    if (!usaLoja('balao') || !drone || drone.modo === 'toca') { balaoP = null; return; }
    const d = drone, tx = d.x - Math.cos(d.ang) * 46, ty = d.y - Math.sin(d.ang) * 46 - 18;
    if (!balaoP || dist(balaoP.x, balaoP.y, d.x, d.y) > 260) balaoP = { x: tx, y: ty, vx: 0, vy: 0 };
    const b = balaoP;
    b.vx += ((tx - b.x) * 9 + Math.sin(tempo * 1.7) * 30) * dt; b.vy += ((ty - b.y) * 9 + Math.cos(tempo * 1.3) * 20) * dt;
    const e = Math.exp(-3 * dt); b.vx *= e; b.vy *= e;
    b.x += b.vx * dt; b.y += b.vy * dt;
    const dd = dist(b.x, b.y, d.x, d.y), L = 70;
    if (dd > L) { b.x = d.x + (b.x - d.x) / dd * L; b.y = d.y + (b.y - d.y) / dd * L; }
  }
  function desenhaBalao(c) {
    if (!balaoP || !drone) return;
    const b = balaoP, d = drone, k = 1 + 0.35 * (d.hgt || 0);
    c.fillStyle = 'rgba(0,0,0,0.12)'; elipse(c, b.x + 30, b.y + 40, 11, 8); c.fill();   // a sombra no chão
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(d.x, d.y); c.quadraticCurveTo((d.x + b.x) / 2 + 8, (d.y + b.y) / 2 + 10, b.x, b.y + 15 * k); c.stroke();
    c.fillStyle = '#e63946'; elipse(c, b.x, b.y, 13 * k, 15 * k); c.fill();
    c.beginPath(); c.moveTo(b.x - 3, b.y + 16 * k); c.lineTo(b.x + 3, b.y + 16 * k); c.lineTo(b.x, b.y + 13 * k); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; elipse(c, b.x - 4 * k, b.y - 6 * k, 3.5 * k, 5 * k, -0.4); c.fill();
  }
  // o boné e as luzes de festa (desenhados por cima do drone, já rodados)
  function enfeitesDrone(c, t) {
    if (usaLoja('luzes')) {
      const n = 12, CL = ['#ff4d6d', '#ffd60a', '#52d273', '#4cc9f0', '#c77dff'];
      c.strokeStyle = 'rgba(30,30,30,0.6)'; c.lineWidth = 1; elipse(c, 0, 0, 22, 18); c.stroke();
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, x = Math.cos(a) * 22, y = Math.sin(a) * 18;
        const on = (i + Math.floor(t * 4)) % 2 === 0, cor = CL[i % CL.length];
        if (on) { c.globalAlpha = 0.35; c.fillStyle = cor; circ(c, x, y, 5.5); c.fill(); c.globalAlpha = 1; }
        c.fillStyle = on ? cor : 'rgba(80,80,80,0.8)'; circ(c, x, y, 2.6); c.fill();
      }
    }
    if (usaLoja('bone')) {
      c.fillStyle = '#c1121f'; elipse(c, 4, 0, 3.2, 8.5); c.fill();                    // a pala
      c.fillStyle = '#e63946'; circ(c, -5, 0, 9); c.fill();                           // o boné
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(-14, 0); c.lineTo(4, 0); c.moveTo(-5, -9); c.lineTo(-5, 9); c.stroke();
      c.fillStyle = '#ffffff'; circ(c, -5, 0, 2.2); c.fill();
      c.fillStyle = '#ffd60a'; label(c, '★', -9, -4, 7, '#ffd60a', 'center', 'none');
    }
  }
  // o contador de moedas no ecrã (ao lado da bateria) e as coisas a voar para a banca / as moedas a voar para o contador
  function hudMoedas(c, u, t) {
    const ver = moedas > 0 || moedasHud > 0 || !!venda || voaMoedas.length || pertoMercado();
    const px = 10 + 236 * u + 8 * u, py = 10, pw = 100 * u, ph = 40 * u;
    moedaHudPos = { x: px + 22 * u, y: py + ph / 2 };
    if (!ver) return;
    const k = 1 + 0.18 * moedaPulso;
    c.save(); c.translate(px + pw / 2, py + ph / 2); c.scale(k, k);
    c.fillStyle = 'rgba(255,255,255,0.88)'; rr(c, -pw / 2, -ph / 2, pw, ph, ph / 2); c.fill();
    c.strokeStyle = '#e9c46a'; c.lineWidth = 2.5; rr(c, -pw / 2, -ph / 2, pw, ph, ph / 2); c.stroke();
    emoji(c, '🪙', -pw / 2 + 22 * u, 0, 24 * u);
    label(c, String(moedasHud), -pw / 2 + 44 * u, 1, 24 * u, '#1d3557', 'left', 'none');
    c.restore();
  }
  function desenhaVoaMercado(c, u, vs) {
    const W = G.W, H = G.H;
    for (const q of voaMercado) {
      const f = clamp(q.t / 0.8, 0, 1), e = f * f * (3 - 2 * f), a = alvoDe(q.it);
      const tx = W / 2 + (a.x - camX) * vs, ty = H / 2 + (a.y - camY) * vs;
      const px = q.sx + (tx - q.sx) * e, py = q.sy + (ty - q.sy) * e - Math.sin(Math.PI * f) * 90 * u;
      if (q.it.tipo === 'horta') emoji(c, q.it.ic, px, py, (22 + 8 * Math.sin(Math.PI * f)) * u);
      else desenhaEspecie(c, q.it.id, px, py, (0.9 + 0.4 * Math.sin(Math.PI * f)) * u, Math.sin(q.t * 14) * 0.3);
    }
    for (const m of voaMoedas) {
      if (m.t < 0) continue;
      const f = clamp(m.t / 0.75, 0, 1), e = f * f * (3 - 2 * f);
      const sx = W / 2 + (m.x - camX) * vs, sy = H / 2 + (m.y - camY) * vs;
      const px = sx + (moedaHudPos.x - sx) * e, py = sy + (moedaHudPos.y - sy) * e - Math.sin(Math.PI * f) * 80 * u;
      emoji(c, '🪙', px, py, (26 - 6 * e) * u);
    }
  }

  /* ---------- testes ---------- */
  S.debug = function () {
    if (!drone) return { ativo: false, fotos: album.length };
    return {
      ativo: true, x: Math.round(drone.x), y: Math.round(drone.y), alt: +drone.alt.toFixed(2), bateria: +drone.bat.toFixed(3),
      estado: drone.estado, modo: drone.modo, naAgua: naAgua(drone.x, drone.y), auto: drone.auto, bosque: noBosque(drone.x, drone.y),
      fotos: album.filter(function (a) { return a.tipo === 'foto'; }).length, videos: album.filter(function (a) { return a.tipo === 'video'; }).length,
      gravando: !!rec, recT: rec ? +rec.t.toFixed(1) : 0, album: al.on, ver: al.ver,
      missao: missao ? missao.itens.map(function (m) { return m.id + (m.feito ? '✔' : ''); }).join(' ') : '', missoes: stats ? stats.missoes : 0,
      vento: !!vento, passaros: passaros.length, animais: animais.length,
      escondidos: animais.filter(function (a) { return a.escondido; }).length, coruja: coruja ? coruja.acordada : null,
      piloto: piloto, tempo: +tempo.toFixed(1), stats: stats,
      // 3.ª ronda
      congelados: carros.filter(function (k) { return k.gelo > 0; }).length, gelos: gelos.length,
      arena: arena ? arena.estado : null, adversario: arena ? arena.adv : 0, adversarioNome: arena && arena.op ? arena.op.def.nome : null,
      golpes: arena && arena.op ? arena.op.golpes : 0, energia: +(drone.energia || 0).toFixed(2), escudo: drone.escudo > 0,
      filaT: 0, opChega: !!(arena && arena.op && arena.op.chega), naCidade: !!(arena && arena.dentro), vitorias: arena ? arena.vitorias : 0, campeao: arena ? arena.campeao : 0,
      fans: arena ? arena.fans.length : 0, pertoArena: pertoArena(), botaoAcao: acaoIc, botaoTransforma: transIc, botaoFoto: fireIc,
      // 4.ª ronda
      cav: +(drone.cav || 0).toFixed(2), vel: Math.round(drone.vel || 0), terra: drone.terra, jatos: jatos.length, rasto: rasto.length,
      trocaCd: +(drone.trocaCd || 0).toFixed(2),
      // 5.ª ronda: a horta
      horta: horta ? horta.c.map(function (q, i) { return { p: q.p, g: +q.g.toFixed(3), agua: +q.agua.toFixed(1), passo: passoHorta(i) }; }) : [],
      cesto: horta ? Object.assign({}, horta.cesto) : {}, canteiro: canteiroPerto(), colhidas: horta ? horta.colhidas : 0,
      // 6.ª ronda: a pesca
      pesca: pesca ? { fase: pesca.fase, t: +pesca.t.toFixed(2), espera: pesca.espera ? +pesca.espera.toFixed(2) : 0, tipo: pesca.tipo, peixeReal: !!pesca.peixe, boia: { x: Math.round(pesca.bx), y: Math.round(pesca.by) } } : null,
      balde: balde ? Object.assign({}, balde.n) : {}, pescados: balde ? balde.total : 0,
      // 7.ª ronda: o mercado e a loja
      moedas: moedas, moedasHud: moedasHud, moedasGanhas: ganhas,
      mercado: { perto: pertoMercado(), pode: podeMercado(), acao: acaoMercado(), paraVender: contaParaVender(),
        venda: venda ? { falta: venda.fila.length - venda.i, aVoar: voaMercado.length, ganho: venda.ganho, total: venda.total } : null,
        moedasAVoar: voaMoedas.length, vasos: vasos, aquario: Object.assign({}, aqua), clientes: clientes.length, rosaDiz: rosaFala ? rosaFala.txt : null },
      loja: { aberta: loja.on, sel: loja.sel, tem: Object.assign({}, loja.tem), usa: Object.assign({}, loja.usa), cor: loja.cor, balao: !!balaoP }
    };
  };
  S.api = {
    voa: function (x, y) { if (!drone) return null; drone.x = clamp(x, 100, WW - 100); drone.y = clamp(y, 100, WH - 100); drone.vx = 0; drone.vy = 0; if (drone.estado === 'carrega' && !drone.auto) drone.estado = 'voa'; camX = drone.x; camY = drone.y; return { x: drone.x, y: drone.y }; },
    foto: function () { return tirarFoto(true); },
    grava: function () { return alternaGravar(); },
    album: function (on) { return alternaAlbum(on); },
    fotos: function () { return album.filter(function (a) { return a.tipo === 'foto'; }).length; },
    videos: function () { return album.filter(function (a) { return a.tipo === 'video'; }).length; },
    lista: function () { return listaAlbum().map(function (a) { return { tipo: a.tipo, label: a.label, tags: a.tags, frames: a.frames ? a.frames.length : 0, img: !!a.img }; }); },
    ver: function (i) { if (!al.on) alternaAlbum(true); al.ver = clamp(i | 0, 0, Math.max(0, album.length - 1)); al.play = 0; return al.ver; },
    toque: function (x, y) { cliquePend = { x: x, y: y }; },   // simula um toque no álbum (coordenadas do ecrã)
    bateria: function (v) { if (!drone) return null; if (v !== undefined) { drone.bat = clamp(+v, 0, 1); if (drone.bat > DIF.FRACA) drone.avisou = false; } return drone.bat; },
    missao: function () { return missao ? missao.itens.map(function (m) { return { id: m.id, ic: m.ic, nome: m.nome, pts: m.pts, feito: m.feito }; }) : []; },
    novaMissao: function () { novaMissao(); return S.api.missao(); },
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; if (pil) pil.espera = 0; return piloto; },
    alt: function (v) { if (drone && v !== undefined) drone.alt = clamp(+v, 0, 1); return drone ? drone.alt : null; },
    vento: function () { if (drone) ventoT = 0; },
    passaro: function () { if (drone) novoBando(true); return passaros.length; },
    ve: function () { if (!drone) return null; const r = regiaoFoto(); return veNaFoto(r.x0, r.y0, r.x1, r.y1); },
    animais: function () { return animais.map(function (a) { return { tipo: a.tipo, x: Math.round(a.x), y: Math.round(a.y), estado: a.estado, escondido: a.escondido }; }); },
    lugares: { casa: { x: 565, y: 1475 }, pad: PAD, cascata: { x: 3760, y: 600 }, casaarvore: CASA_ARV, coruja: { x: 4130, y: 2720 }, toca: TOCA, lama: LAMA,
      veados: { x: 3150, y: 900 }, coelhos: { x: 3950, y: 1550 }, ponte: PONTE, lago: LAGO, futebol: { x: 1760, y: 1140 }, parque: { x: 2185, y: 1145 }, pasto: { x: 480, y: 900 },
      arena: ARENA, cidade: CIDADE, horta: { x: HORTA.x + HORTA.w / 2, y: HORTA.y + HORTA.h / 2 }, mercado: { x: ROSA.x, y: ROSA.y + 90 } },
    agua: function () { if (!drone) return null; if (drone.modo === 'agua') saiAgua(); else { drone.estado = 'voa'; drone.modo = 'ar'; S.api.voa(LAGO.x, LAGO.y); entraAgua(); } return drone.modo; },
    toca: function () { if (!drone) return null; if (drone.modo === 'toca') saiToca(); else { drone.estado = 'voa'; drone.modo = 'ar'; drone.alt = 0; S.api.voa(TOCA.x, TOCA.y); entraToca(); } return drone.modo; },
    cascata: function () { if (!drone) return null; drone.estado = 'voa'; drone.modo = 'ar'; drone.alt = 0; drone.cascCd = 0; S.api.voa(CASCATA.x, 500); comecaCai(); return drone.modo; },
    acao: function () { fazAcao(); return drone ? drone.modo : null; },
    // 3.ª ronda: o carro do gelo e o robô de luta
    transforma: function () { return transforma(); },
    carro: function () {   // vira carro do gelo atrás de um carro da aldeia, na estrada grande
      if (!drone) return null;
      if (drone.modo !== 'ar') { if (noChao()) viraDrone(true); else { drone.modo = 'ar'; } }
      drone.estado = 'voa'; drone.auto = false;
      if (carros.length && carros[0].x === undefined) atualizaCidade(0);
      const livres = carros.filter(function (q) { return !(q.gelo > 0); });
      const k = livres.filter(function (q) { return q.L === linhas.grande; })[0] || livres[0] || carros[0];
      const ang = k.ang || 0;
      S.api.voa(k.x - Math.cos(ang) * 140, k.y - Math.sin(ang) * 140);
      drone.ang = ang;
      viraCarro();
      return { modo: drone.modo, x: Math.round(drone.x), y: Math.round(drone.y), alvo: { x: Math.round(k.x), y: Math.round(k.y) } };
    },
    robo: function () {   // vai já para as lutas como robô de luta (a vez chega depressa)
      if (!drone) return null;
      if (drone.modo === 'agua' || drone.modo === 'toca' || drone.modo === 'cai') drone.modo = 'ar';
      drone.estado = 'voa'; drone.auto = false;
      // na cidade, já dentro do ringue; a luta começa logo (o próximo lutador já lá está)
      S.api.voa(ARENA.x - 50, ARENA.y);
      if (drone.modo !== 'robo') viraRobo();
      arena.cool = 0;
      if (arena.estado === 'livre' && arena.op) {
        if (arena.op.chega) { arena.op.x = ESPERA_RINGUE.x; arena.op.y = ESPERA_RINGUE.y; }
        comecaLuta();
      }
      return drone.modo;
    },
    congela: function () {   // congela o carro mais perto
      if (!drone) return 0;
      let m = null, md = 1e9;
      for (const k of carros) if (!(k.gelo > 0) && k.x !== undefined) { const d = dist(k.x, k.y, drone.x, drone.y); if (d < md) { md = d; m = k; } }
      if (m) congelaCarro(m);
      return carros.filter(function (k) { return k.gelo > 0; }).length;
    },
    ganhaLuta: function () {   // acaba já a luta com o adversário de agora
      if (!arena) return null;
      const op = arena.op;
      if (arena.estado === 'luta' && op && op.tonto <= 0) venceAdv(op);
      return arena.adv;
    },
    soco: function () { return soco(); },
    gelo: function () { return disparaGelo(); },
    escudo: function () { return escudo(); },
    energia: function (v) { if (drone && v !== undefined) drone.energia = clamp(+v, 0, 1); return drone ? drone.energia : null; },
    arena: function () { return arena ? { estado: arena.estado, adv: arena.adv, op: arena.op ? { nome: arena.op.def.nome, golpes: arena.op.golpes, precisa: arena.op.def.golpes, tonto: arena.op.tonto > 0, chega: arena.op.chega } : null, vitorias: arena.vitorias, campeao: arena.campeao, fans: arena.fans.length } : null; },
    // 4.ª ronda: a mota de corrida e a mota de água
    mota: function () {   // vira mota de corrida na estrada grande
      if (!drone) return null;
      S.api.carro();
      if (drone.modo === 'carro') viraMota();
      return { modo: drone.modo, x: Math.round(drone.x), y: Math.round(drone.y) };
    },
    jet: function () {   // vira mota de água no meio do lago
      if (!drone) return null;
      if (noChao()) viraDrone(true);
      if (drone.modo !== 'ar') drone.modo = 'ar';
      drone.estado = 'voa'; drone.auto = false; drone.alt = 0;
      S.api.voa(LAGO.x, LAGO.y);
      if (drone.terra !== 'mota') drone.terra = 'carro';
      viraJet();
      return drone.modo;
    },
    jato: function (x, y) { if (!drone) return null; if (x !== undefined) drone.ang = Math.atan2(y - drone.y, x - drone.x); jatoCd = 0; return jatoAgua(true); },   // (x, y): apontar primeiro
    peixes: function () { return peixes.map(function (f) { return { x: Math.round(f.x), y: Math.round(f.y), salto: f.salto || 0 }; }); },
    barcos: function () { return barcos.map(function (b) { return { x: Math.round(b.x || 0), y: Math.round(b.y || 0), molha: b.molha || 0 }; }); },
    limpa: function () { album = []; try { localStorage.removeItem(KF); localStorage.removeItem(KV); } catch (e) { /* nada */ } return 0; },
    // 5.ª ronda: a horta
    horta: function (i) {   // o drone baixinho por cima do canteiro i (o primeiro se não se disser)
      if (!drone) return null;
      if (noChao()) viraDrone(true);
      if (drone.modo !== 'ar') drone.modo = 'ar';
      drone.estado = 'voa'; drone.auto = false; drone.inicio = false;
      const k = CANTEIROS[clamp(i | 0, 0, CANTEIROS.length - 1)];
      S.api.voa(k.x + k.w / 2, k.y + k.h / 2);
      drone.alt = 0;
      return { x: drone.x, y: drone.y, acao: acaoHorta() };
    },
    cresce: function () {   // todas as plantas ficam prontas
      if (!horta) return 0;
      let n = 0;
      horta.c.forEach(function (q) { if (q.p) { q.g = 1; q.pronta = true; q.murcha = 0; n++; } });
      guardaHorta();
      return n;
    },
    rega: function () { if (!horta) return 0; horta.c.forEach(function (q) { if (q.p && q.g < 1) q.agua = DIF.AGUA_T; }); return horta.c.filter(function (q) { return q.agua > 0; }).length; },
    passaTempo: function (s) { if (horta) cresceHorta(+s || 0, true); return horta ? horta.c.map(function (q) { return +q.g.toFixed(3); }) : []; },
    cesto: function () { return horta ? Object.assign({}, horta.cesto) : {}; },
    carregaHorta: function () { carregaHorta(); return horta ? horta.c.map(function (q) { return { p: q.p, g: +q.g.toFixed(3), agua: +q.agua.toFixed(1) }; }) : []; },
    guardaHorta: function () { return guardaHorta(); },
    limpaHorta: function () { horta = hortaVazia(); voaCesto = []; try { localStorage.removeItem(KH); } catch (e) { /* nada */ } return 0; },
    canteiros: CANTEIROS, hortaRect: HORTA,
    // 6.ª ronda: a pesca
    pesca: function () {   // lança a linha (se não estiver na água, vai primeiro para o meio do lago como drone de água)
      if (!drone) return null;
      if (!podePescar()) {
        if (noChao() && drone.modo !== 'jet') viraDrone(true);
        drone.modo = 'ar'; drone.estado = 'voa'; drone.auto = false; drone.inicio = false; drone.alt = 0;
        S.api.voa(LAGO.x, LAGO.y);
        entraAgua();
      }
      pesca = null;
      return lancaLinha();
    },
    morde: function () { if (!drone) return null; if (!pesca || pesca.fase === 'puxa') S.api.pesca(); return morde(); },   // o peixe morde já
    puxa: function (tipo) { if (!drone) return null; if (!pesca || pesca.fase !== 'morde') S.api.morde(); return puxa(tipo); },   // puxa (tipo: 'azul', 'palhaco', 'dourado', 'balao', 'polvo', 'bota', 'arcoiris')
    estadoPesca: function () { return pesca ? { fase: pesca.fase, tipo: pesca.tipo, peixeReal: !!pesca.peixe } : null; },
    balde: function () { return balde ? Object.assign({}, balde.n) : {}; },
    carregaPesca: function () { carregaPesca(); return Object.assign({}, balde.n); },
    limpaPesca: function () { balde = baldeVazio(); pesca = null; voaBalde = []; try { localStorage.removeItem(KP); } catch (e) { /* nada */ } return 0; },
    especies: ESPECIES.map(function (e) { return e.id; }),
    // 7.ª ronda: o mercado e a loja
    mercado: function () {   // o drone baixinho à frente da banca da Dona Rosa
      if (!drone) return null;
      if (noChao()) viraDrone(true);
      if (drone.modo !== 'ar') drone.modo = 'ar';
      drone.estado = 'voa'; drone.auto = false; drone.inicio = false;
      S.api.voa(ROSA.x, ROSA.y + 90);
      drone.alt = 0;
      return { x: drone.x, y: drone.y, acao: acaoDisponivel(), moedas: moedas, paraVender: contaParaVender() };
    },
    vende: function (ja) {   // vende tudo à Dona Rosa (ja = true: acaba logo, sem esperar pela animação)
      if (!drone) return null;
      if (!podeMercado()) S.api.mercado();
      const r = comecaVenda() || { itens: 0, moedas: 0 };
      if (ja && venda) acabaVenda(false);
      r.agora = moedas;
      return r;
    },
    moedas: function (n) { if (n !== undefined) { moedas = Math.max(0, Math.floor(+n) || 0); moedasHud = moedas; voaMoedas = []; guardaMoedas(); } return moedas; },
    compra: function (id) { return compraLoja(id); },   // 'bone', 'balao', 'cor', 'sementes', 'isco', 'luzes' (se já é nosso: liga/desliga ou muda a cor)
    loja: function (on) { const quer = on === undefined ? !loja.on : !!on; if (quer) abreLoja(); else fechaLoja(); return loja.on; },
    lojaBotoes: function () { const L = layoutLoja(); return { fechar: { x: L.fx, y: L.fy }, itens: LOJA.map(function (it, i) { const r = L.R[i]; return { id: it.id, x: Math.round(r.x + r.w / 2), y: Math.round(r.y + r.h / 2) }; }) }; },   // para usar com toque(x, y)
    carregaMercado: function () { carregaMercado(); return { moedas: moedas, tem: Object.assign({}, loja.tem), usa: Object.assign({}, loja.usa), cor: loja.cor }; },
    limpaMercado: function () {
      moedas = 0; moedasHud = 0; ganhas = 0; vasos = 0; aqua = {}; voaMoedas = []; venda = null; voaMercado = [];
      loja.tem = {}; loja.usa = {}; loja.cor = 0; balaoP = null;
      try { localStorage.removeItem(KM); localStorage.removeItem(KL); } catch (e) { /* nada */ }
      return 0;
    },
    precos: PRECO, lojaItens: LOJA.map(function (l) { return { id: l.id, nome: l.nome, preco: l.preco }; }), mercadoRect: MERCADO,
    dif: DIF
  };

  G.scenes = G.scenes || {};
  G.scenes.drone = S;
})();
