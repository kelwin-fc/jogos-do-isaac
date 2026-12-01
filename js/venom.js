/* Cena — O VENOM, pedida pelo Isaac (2026-11-29).

   "Um jogo da Marvel: nós somos o VENOM e temos de atacar os bons e os polícias. Vamos com
   os outros maus que há no jogo da Marvel (Loki, Thanos, Duende Verde, Ultron, Caveira
   Vermelha). Mas não é de Lego, é de carne."

   Como ficou:
   - Vê-se de lado, pela cidade. Somos o VENOM, desenhado como uma pessoa de desenho animado
     (não um boneco de Lego): grande, preto e brilhante, olhos brancos, um sorriso cheio de
     dentes e a língua de fora. ◀ ▶ anda, ⬆ salta muito alto e, no ar, ⬆ outra vez lança um
     TENTÁCULO que nos puxa para cima. Segurar ⬆ ao pé de um prédio faz TREPAR a parede até
     ao telhado (os telhados são plataformas).
   - 🖤 atira GOSMA (a mira ajuda: vai para o bom mais perto). Ao pé de alguém, 🖤 é um
     tentáculo que agarra e embrulha logo (não dá para fugir). 🌊 é a ONDA DE GOSMA: cola toda
     a gente à volta, cola os carros da polícia ao chão e apanha as teias e redes no ar;
     depois tem de recarregar.
   - REGRA DA PAZ: ninguém se magoa. Quem leva gosma suficiente fica EMBRULHADO num casulo de
     gosma, a espernear ("Larga-me, Venom!"). Os polícias e os carros ficam colados até ao fim;
     os heróis soltam-se ao fim de uns segundos, por isso é preciso colá-los a todos ao mesmo
     tempo (gosma outra vez num casulo estica o tempo). A gosma que não chega a colar seca.
   - Quando nos acertam (teia, escudo, raio, martelo, trovão, rede...) o Venom perde gosma e
     encolhe; sem gosma vai ao ESGOTO recuperar e volta: "Já recuperei! Vamos!". Nunca há
     derrota.
   - Os outros maus vêm connosco (2 ou 3 por zona) e ajudam, cada um com o seu poder: o Loki
     confunde com magia verde, o Duende Verde atira abóboras de confetes e cola, o Ultron dá
     raios que deixam tontos, o Thanos empurra, a Caveira Vermelha mete os bons numa bolha.
   - Quatro zonas: a Rua da Cidade, a Esquadra da Polícia, os Telhados e a Torre dos
     Vingadores. Em cada uma há lutas (o caminho fecha até estarem todos colados) e um chefe:
     o Capitão América, o Hulk, o Homem de Ferro e, no fim, o Homem-Aranha (o rival do Venom).
     Depois leva-se o cristal brilhante da Torre e há FESTA NO ESCONDERIJO, onde os bons e os
     maus acabam a jogar à bola juntos. Depois começa outra volta, um bocadinho mais difícil.

   2.ª ronda do Isaac (2026-11-29): "Podíamos cair no ESGOTO e encontrar lá muitas coisas, até
   mauzões, e prendemos esses mauzões para ficar com o PODER deles. Também podemos lutar com os
   TENTÁCULOS do Venom. E podíamos apanhar os polícias com os tentáculos e comê-los, e ficar com
   eles para sempre, e ficamos com mais força. E nós somos do TAMANHO DO HULK."
   - O Venom agora é do TAMANHO DO HULK (e cresce mais um bocadinho com a força). A câmara sobe
     quando ele salta ou trepa, para a cabeça nunca sair do ecrã.
   - 🖤 ao pé dos bons é um COMBO DE TENTÁCULOS: chicotadas que empurram e enchem de gosma (no ar
     também chicoteiam para cima); a 3.ª chicotada é mais forte e usa os poderes. Longe, é a bola.
   - "Comer" os polícias (versão de paz, desenho animado): um polícia colado ou tonto perto → o
     tentáculo agarra-o, puxa-o, "NHAC!", a gosma cobre-o e ele sai transformado num pequeno
     VENOM-POLÍCIA a sorrir (gosma preta, olhos brancos, boné de polícia), que fica connosco PARA
     SEMPRE (guarda-se no aparelho) e ajuda com gosma pequenina. Cada um dá MAIS FORÇA (mais gosma,
     ataques mais fortes, Venom maior). Seguem-nos 4; os outros ficam no esconderijo mas contam.
     Os heróis NÃO são comidos: soltam-se como antes.
   - O ESGOTO: em cima de uma tampa da rua (fora das lutas), ⬇ ou 🕳️ faz o Venom CAIR no esgoto:
     túneis com água verde, canos, ratinhos simpáticos, luzinhas e tesouros (moedas, gosma extra,
     corações, um patinho de borracha, uma bicicleta, uma coroa). Em cada zona mora lá um MAUZÃO
     (o Lagarto, o Escorpião, o Rino, o Electro): colado num casulo fica preso, fica bonzinho e
     acena, e o Venom fica com o PODER dele (automático nos tentáculos): 🦎 cauda que varre e
     recupera gosma, 🦂 ferrão de gosma que vai longe, 🦏 investida que atira os bons ao ar,
     ⚡ choque que deixa os bons tontos à volta. Sai-se pela escada, noutra tampa mais à frente.
     No esgoto não há polícias. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const CONTORNO = '#1d1b2e';

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    // o Venom
    VEL: 340, ACEL: 9, SALTO: 1150, TENT_SALTO: 950, TENT_VX: 360, GRAV: 2300, TREPA: 560,
    GOSMA_MAX: 9, GOSMA_VOLTA: 0.05, GOSMA_VOLTA_APOS: 4, GOSMA_POR_COLADO: 0.15,
    INVUL: 1.1, TONTO: 0.4, LENTO: 0.55, LENTO_T: 1.4, ESCONDE: 4, EMPURRAO: 300, DANO_MULT: 2.6,
    BOLA_V: 920, BOLA_CD: 0.24, BOLA_GOSMA: 1, MIRA_R: 700,
    SUPER_R: 330, SUPER_GOSMA: 3, SUPER_CD: 9,
    // o tamanho do Hulk (o Hulk chefe é 1.75) e a força dos Venom-polícias
    TAM: 1.75, TAM_FORCA: 0.013, FORCA_MAX: 12, FORCA_GOSMA: 0.2, FORCA_ATAQUE: 0.02,
    // o combo de tentáculos (🖤 ao pé dos bons)
    TENT_ALC: 100, CHICOTE_GOSMA: 0.8, CHICOTE_FORTE: 1.4, CHICOTE_CD: 0.26, COMBO_JANELA: 0.9, CHICOTE_EMPURRA: 240,
    // "comer" os polícias (o tentáculo puxa, NHAC!, sai um Venom-polícia)
    COME_R: 300, COME_GOSMA: 0.5, AJUD_VIS: 4, AJUD_GOSMA: 0.3, AJUD_CD: [2.4, 3.4], AJUD_ALCANCE: 560,
    // o esgoto e os poderes dos mauzões
    ESG_LEN: 2100, ESG_TETO: -600, MAU_NEED: { lagarto: 15, escorpiao: 15, rino: 17, electro: 14 },
    LAGARTO_R: 250, LAGARTO_GOSMA: 1.1, LAGARTO_CURA: 0.15, FERRAO_V: 1.35, FERRAO_GOSMA: 1.5, FERRAO_MIRA: 1000,
    RINO_V: 980, RINO_T: 0.3, RINO_GOSMA: 1.3, ELECTRO_R: 300, ELECTRO_TONTO: 1.3, ELECTRO_GOSMA: 0.5,
    // deslizar no chão (🦶): rápido e baixinho, os tiros passam por cima e quem é tocado tropeça e fica tonto
    DESLIZA_V: 2.2, DESLIZA_T: 0.55, DESLIZA_CD: 0.7, DESLIZA_GOSMA: 1.2, DESLIZA_TONTO: 1.1,
    // os bons
    SECA: 0.8, SECA_APOS: 1.2, ESQUIVA_R: 200, AVISO: 0.55, RECUPERA: 0.4, ATAQUE_GAP: 0.2, JUNTOS: [3, 3, 3, 4], CD_MULT: 0.65,
    DANO: { teia: 1, rede: 1, escudo: 1.5, raio: 1.2, martelo: 1.5, trovao: 2, smash: 1.5, garras: 1.5, investida: 1.5, mergulho: 1.5, salto: 2, balanca: 1.5, redeCarro: 1.2, ferrao: 1.2, faisca: 1.2 },
    PROJ_V: { teia: 660, rede: 520, escudo: 580, raio: 820, martelo: 600, ferrao: 600, faisca: 760 },
    BUMERANGUE: 470, ONDA_V: 440, TROVAO_AVISO: 0.95, DASH_V: 820, DASH_T: 0.42, SALTO_T: 0.9,
    CARRO_V: 560, CARRO_GOSMA: 3, CARRO_POLICIAS: 2, CARRO_REDE_CD: [3.4, 5],
    ALIADO_ALVO_P: 0.2, ALIADO_TONTO: 1.6,
    // os maus amigos
    MAGIA_T: 1.7, LASER_TONTO: 0.9, ABOBORA_R: 90, ABOBORA_GOSMA: 0.6, EMPURRA_V: 430, EMPURRA_TONTO: 1.1, EMPURRA_GOSMA: 0.5,
    BOLHA_T: 1.7, ALIADO_CD: 2,
    // os chefes
    CHEFE_NEED: { capitao: 48, hulk: 48, ferro: 44, aranha: 55 }, CHEFE_SECA: 0.7, CHEFE_CD: 0.65, CHEFE_K: 1.35,
    CHEFE_SACODE: 0.6, CHEFE_SACODE_FICA: 0.35,
    RONDA_MAIS: 0.12,                 // em cada volta nova, os bons ficam 12% mais rápidos e aguentam mais gosma
    ARENA: 1150, ARENA_CHEFE: 1250, ESPACO: 1300, INICIO: 1000,
    // o piloto automático (para medir): joga bem, mas como uma pessoa (tem reação e às vezes falha)
    PILOTO_REACAO: 0.2, PILOTO_FALHA: 0.15, PILOTO_ESQUIVA: 0.6, PILOTO_CADENCIA: 0.12,
    PILOTO_ESGOTO: [0],               // em que zonas o piloto vai uma vez ao esgoto
    PILOTO_TUNEL: false,              // o piloto vai pelo túnel secreto (em vez de subir a escada)
    TUNEL_EXTRA: 420, TUNEL_T: 1.8    // o túnel secreto no fim do esgoto (abre quando o mauzão está preso)
  };

  /* ---------- as pessoas (desenho animado, NÃO Lego) ---------- */
  const HEROIS = {
    aranha: { nome: 'o Homem-Aranha', need: 7, vel: 310, dist: [220, 360], ataques: ['teia', 'teia', 'balanca'], esquiva: 0.5, solta: 7, cd: [1.0, 1.7], saltita: 0.5,
      P: { fato: '#d62828', bracos: '#d62828', maos: '#d62828', pernas: '#1d4e89', botas: '#d62828', cara: 'aranha', peito: 'aranha', larg: 0.95 } },
    capitao: { nome: 'o Capitão América', need: 7, vel: 270, dist: [160, 300], ataques: ['escudo', 'escudo', 'investida'], esquiva: 0.2, bloqueia: 0.45, solta: 8, cd: [1.1, 1.8],
      P: { pele: '#f1c27d', fato: '#1d4e89', bracos: '#1d4e89', maos: '#c1121f', pernas: '#1d4e89', botas: '#c1121f', cinto: '#8d5524', cara: 'capitao', peito: 'estrela', item: 'escudo', larg: 1.05 } },
    ferro: { nome: 'o Homem de Ferro', need: 6, vel: 280, dist: [260, 420], ataques: ['raio', 'raio', 'mergulho'], esquiva: 0.35, solta: 7, cd: [1.0, 1.6], voa: true, altura: 210,
      P: { fato: '#b5121b', bracos: '#b5121b', maos: '#e8b923', pernas: '#b5121b', botas: '#e8b923', cara: 'ferro', peito: 'reator', jato: true, larg: 1.05 } },
    thor: { nome: 'o Thor', need: 8, vel: 240, dist: [220, 380], ataques: ['martelo', 'trovao'], esquiva: 0.15, solta: 8, cd: [1.3, 2.0],
      P: { pele: '#f1c27d', fato: '#3d405b', bracos: '#3d405b', maos: '#f1c27d', pernas: '#2b2d42', botas: '#6c757d', capa: '#c1121f', cara: 'thor', cabelo: '#f4d35e', peito: 'thor', item: 'martelo', larg: 1.1 } },
    hulk: { nome: 'o Hulk', need: 10, vel: 250, dist: [90, 220], ataques: ['smash', 'salto'], esquiva: 0.05, solta: 8, cd: [1.4, 2.1], k: 1.3,
      P: { pele: '#5fb041', fato: '#5fb041', bracos: '#5fb041', maos: '#5fb041', pernas: '#6a3d9a', botas: '#5fb041', cara: 'hulk', cabelo: '#1b1b1b', peito: 'hulk', larg: 1.45 } },
    pantera: { nome: 'a Pantera Negra', fem: true, need: 7, vel: 340, dist: [160, 300], ataques: ['garras', 'garras'], esquiva: 0.55, solta: 7, cd: [1.0, 1.6],
      P: { fato: '#1c1c26', bracos: '#1c1c26', maos: '#1c1c26', pernas: '#1c1c26', botas: '#2b2b3a', cara: 'pantera', peito: 'pantera', larg: 0.95 } },
    policia: { nome: 'o polícia', need: 3, vel: 210, dist: [220, 400], ataques: ['rede'], esquiva: 0.1, solta: Infinity, cd: [1.6, 2.6],
      P: { pele: '#f1c27d', fato: '#1d3557', bracos: '#1d3557', maos: '#f1c27d', pernas: '#14213d', botas: '#111111', cinto: '#111111', cara: 'policia', peito: 'policia', item: 'lancarede' } }
  };
  const PELES = ['#f1c27d', '#c68642', '#8d5524', '#ffdbac', '#e0ac69'];
  const CHEFE_FALA = {
    capitao: 'O Capitão América! Cuidado com o escudo! Salta por cima!',
    hulk: 'O Hulk! Quando ele bate no chão, salta!',
    ferro: 'O Homem de Ferro voa! Atira-lhe gosma lá para cima!',
    aranha: 'O Homem-Aranha! O nosso rival! Cola-o com gosma!'
  };
  const GRITOS = ['Larga-me, Venom!', 'Que pegajoso!', 'Ih ih, faz cócegas!', 'Estou colado!', 'Hmpf! Larga-me!', 'Socorro, gosma!'];
  const GRITOS_POL = ['Larga-me, Venom!', 'A minha rede está colada!', 'Estou todo pegajoso!', 'Chamem os reforços!'];
  const GRITOS_CARRO = ['O carro está colado!', 'As rodas não andam!'];

  const ALIADOS = {
    loki: { nome: 'Loki', tiro: 'magia', cd: [1.7, 2.5], alcance: 560, off: 130,
      P: { pele: '#f1c27d', fato: '#1b5e20', bracos: '#1b5e20', maos: '#111111', pernas: '#111111', botas: '#2e7d32', capa: '#2e7d32', cara: 'loki', cabelo: '#111111', peito: 'loki', item: 'ceptro' } },
    duende: { nome: 'Duende Verde', tiro: 'abobora', cd: [1.8, 2.6], alcance: 520, off: 60, voa: true, altura: 190,
      P: { pele: '#6ab04c', fato: '#5b2a86', bracos: '#6ab04c', maos: '#5b2a86', pernas: '#6ab04c', botas: '#5b2a86', cara: 'duende', peito: 'duende', prancha: true } },
    ultron: { nome: 'Ultron', tiro: 'laser', cd: [1.4, 2.1], alcance: 620, off: -80, voa: true, altura: 240,
      P: { fato: '#9aa3b0', bracos: '#9aa3b0', maos: '#6c757d', pernas: '#9aa3b0', botas: '#6c757d', cara: 'ultron', peito: 'ultron', jato: true } },
    thanos: { nome: 'Thanos', tiro: 'empurra', cd: [2.0, 3.0], alcance: 420, off: 170, k: 1.2,
      P: { pele: '#8e6bb5', fato: '#1d4e89', bracos: '#8e6bb5', maos: '#8e6bb5', pernas: '#1d4e89', botas: '#e0a526', cinto: '#e0a526', cara: 'thanos', peito: 'thanos', item: 'manopla', larg: 1.35 } },
    caveira: { nome: 'Caveira Vermelha', tiro: 'cubo', cd: [2.0, 2.8], alcance: 560, off: -130,
      P: { pele: '#c1121f', fato: '#3d405b', bracos: '#3d405b', maos: '#111111', pernas: '#2b2d42', botas: '#111111', cinto: '#111111', cara: 'caveira', item: 'cubo' } }
  };
  const VENOM_P = { fato: '#141419', bracos: '#141419', maos: '#141419', pernas: '#141419', botas: '#141419', cara: 'venom', peito: 'venom', larg: 1.6, tentaculos: true };
  // o Venom-polícia: o polícia que o Venom "comeu" e saiu de gosma, a sorrir, com o boné
  const VPOL_P = { fato: '#141419', bracos: '#141419', maos: '#141419', pernas: '#141419', botas: '#141419', cara: 'venompol', peito: 'venom', larg: 1.05 };
  const FALA_VPOL = ['Sou um Venom-polícia!', 'Agora sou dos teus!', 'Que gosma fixe!', 'Vamos, Venom!'];

  /* ---------- os mauzões do esgoto (originais à nossa maneira, desenho animado) ---------- */
  const MAUS = {
    lagarto: { nome: 'o Lagarto', need: 15, vel: 270, dist: [110, 240], ataques: ['garras', 'investida'], esquiva: 0.2, solta: Infinity, cd: [1.2, 1.9], k: 1.4,
      P: { pele: '#5fb041', fato: '#f1f3f5', bracos: '#f1f3f5', maos: '#5fb041', pernas: '#6a3d9a', botas: '#5fb041', cara: 'lagarto', peito: 'bata', cauda: '#5fb041', larg: 1.2 } },
    escorpiao: { nome: 'o Escorpião', need: 15, vel: 260, dist: [220, 380], ataques: ['ferrao', 'ferrao', 'investida'], esquiva: 0.3, solta: Infinity, cd: [1.1, 1.8], k: 1.35,
      P: { pele: '#f1c27d', fato: '#2d6a4f', bracos: '#2d6a4f', maos: '#95d5b2', pernas: '#1b4332', botas: '#95d5b2', cara: 'escorpiao', peito: 'placas', ferraoCauda: true, larg: 1.15 } },
    rino: { nome: 'o Rino', need: 17, vel: 240, dist: [140, 300], ataques: ['investida', 'investida', 'smash'], esquiva: 0.05, solta: Infinity, cd: [1.4, 2.1], k: 1.5,
      P: { pele: '#8d99ae', fato: '#8d99ae', bracos: '#8d99ae', maos: '#6c757d', pernas: '#8d99ae', botas: '#6c757d', cara: 'rino', peito: 'placas', larg: 1.5 } },
    electro: { nome: 'o Electro', need: 14, vel: 280, dist: [260, 420], ataques: ['faisca', 'faisca', 'trovao'], esquiva: 0.35, solta: Infinity, cd: [1.1, 1.7], voa: true, altura: 180, k: 1.3,
      P: { pele: '#f1c27d', fato: '#2d6a4f', bracos: '#2d6a4f', maos: '#ffd60a', pernas: '#2d6a4f', botas: '#ffd60a', cara: 'electro', peito: 'raio', larg: 1.0 } }
  };
  const MAU_DA_ZONA = ['lagarto', 'escorpiao', 'rino', 'electro'];
  const MAU_FALA = {
    lagarto: 'O Lagarto! Cuidado com a cauda! Cola-o com gosma!',
    escorpiao: 'O Escorpião! Salta por cima do ferrão!',
    rino: 'O Rino! Quando ele corre, salta!',
    electro: 'O Electro! Cuidado com as faíscas!'
  };
  const PODERES = {
    lagarto: { icone: '🦎', nome: 'a cauda do Lagarto', fala: 'Prendemos o Lagarto! Agora temos a cauda que varre tudo e dá gosma!' },
    escorpiao: { icone: '🦂', nome: 'o ferrão do Escorpião', fala: 'Prendemos o Escorpião! Agora a gosma é um ferrão que vai muito longe!' },
    rino: { icone: '🦏', nome: 'a investida do Rino', fala: 'Prendemos o Rino! Agora temos a investida que atira os bons ao ar!' },
    electro: { icone: '⚡', nome: 'o choque do Electro', fala: 'Prendemos o Electro! Agora temos o choque que deixa os bons tontos!' }
  };
  const AMIGOS_FALA = ['Olá, Venom!', 'Agora sou bonzinho!', 'Adeus! 👋', 'Fica com o meu poder!'];
  const TESOUROS = {
    pato: { nome: 'um patinho de borracha', som: 'quack' },
    bici: { nome: 'uma bicicleta', som: 'beep' },
    coroa: { nome: 'uma coroa de rei', som: 'star' }
  };

  const ZONAS = [
    { id: 'rua', nome: 'A Rua da Cidade', icone: '🏙️', ceu: ['#8ecae6', '#e8f6ff'], longe: '#a9b8c9', predios: ['#e9c46a', '#f4a261', '#90be6d', '#a8dadc', '#e5989b'],
      aliados: ['loki', 'duende'], ondas: [['policia', 'policia', 'policia', 'policia'], ['carro', 'pantera', 'policia'], ['policia', 'pantera', 'carro', 'policia', 'policia']], chefe: 'capitao', ajuda: [],
      fala: 'Somos o Venom! Vamos colar os polícias com gosma! O Loki e o Duende Verde vêm connosco!' },
    { id: 'esquadra', nome: 'A Esquadra da Polícia', icone: '🚓', ceu: ['#a2d2ff', '#fdf0d5'], longe: '#9fb4c7', predios: ['#cdb4db', '#bde0fe', '#ffc8dd', '#e9edc9'], esquadra: true,
      aliados: ['thanos', 'caveira'], ondas: [['carro', 'policia', 'policia', 'policia'], ['policia', 'thor', 'policia', 'policia'], ['carro', 'carro', 'pantera', 'policia']], chefe: 'hulk', ajuda: ['policia', 'policia'],
      fala: 'A esquadra da polícia! O Thanos e a Caveira Vermelha vêm ajudar!' },
    { id: 'telhados', nome: 'Os Telhados', icone: '🌆', ceu: ['#ffb4a2', '#ffe5d9'], longe: '#b5838d', predios: ['#6d6875', '#b5838d', '#e5989b', '#ffcdb2'], tarde: true,
      aliados: ['ultron', 'duende'], ondas: [['pantera', 'policia', 'policia', 'policia'], ['thor', 'carro', 'policia'], ['capitao', 'pantera', 'policia', 'policia']], chefe: 'ferro', ajuda: [],
      fala: 'Os telhados! Trepa as paredes! O Ultron e o Duende Verde voam connosco!' },
    { id: 'torre', nome: 'A Torre dos Vingadores', icone: '🏢', ceu: ['#14213d', '#5a189a'], longe: '#2b2d42', predios: ['#3d405b', '#4a4e69', '#22223b', '#5c677d'], noite: true, torre: true,
      aliados: ['loki', 'thanos', 'ultron'], ondas: [['ferro', 'policia', 'policia', 'carro'], ['thor', 'hulk', 'policia'], ['capitao', 'pantera', 'ferro', 'policia']], chefe: 'aranha', ajuda: [],
      fala: 'A Torre dos Vingadores! Lá dentro está o cristal brilhante! Vamos todos!' }
  ];

  let vn, ents, aliados, tiros, ondasCh, trovoes, parts, textos, predios, bueiros;
  let zona, ronda, fase, faseT, camX, arena, ondaI, fila, ondasX, chefeX, cristalX, LEN, piloto, tempo, tZona, tempos, stats;
  let falaT, PI, chefeRef, vamosT, gapT, nId, superFx;
  // 2.ª ronda: os Venom-polícias (forca = quantos já comemos, para sempre), os poderes e o esgoto
  let forca = 0, ajud = [], poderes = [], noEsgoto = false, esg = null, ruaGuardada = null, esgotos = {}, camY = 0, pilotoEsg = {}, dicaTampa = null;
  const GUARDA = 'isaac-venom-ajudantes';

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function h01(n) { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function lerp(a, b, p) { return a + (b - a) * p; }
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
  function forte() { return 1 + zona * 0.05 + (ronda - 1) * DIF.RONDA_MAIS; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.4, cor: cor || '#ffffff' }); }
  function classe(nome, on) {
    if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, !!on);
  }
  function limpaClasses() {
    if (typeof document !== 'undefined' && document.body) document.body.classList.remove('vn-super-espera', 'vn-esconde', 'vn-festa', 'vn-tampa');
  }
  const SOMBRA = {};
  function escurece(hex, f) {
    const k = hex + f;
    if (SOMBRA[k]) return SOMBRA[k];
    let h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return (SOMBRA[k] = 'rgb(' + r + ',' + g + ',' + b + ')');
  }
  function forcaN() { return Math.min(forca, DIF.FORCA_MAX); }
  function gosmaMax() { return DIF.GOSMA_MAX + forcaN() * DIF.FORCA_GOSMA; }
  function forcaMult() { return 1 + forcaN() * DIF.FORCA_ATAQUE; }
  function tem(p) { return poderes.indexOf(p) >= 0; }
  // do tamanho do Hulk: encolhe um bocadinho quando perde gosma e cresce com a força (com um máximo)
  function vk() { return DIF.TAM * (0.86 + 0.14 * clamp(vn.gosma / gosmaMax(), 0, 1)) * (1 + DIF.TAM_FORCA * forcaN()); }
  function guardaForca() { try { if (typeof localStorage !== 'undefined') localStorage.setItem(GUARDA, String(forca)); } catch (e) { /* sem guardar */ } }
  function leForca() {
    try { if (typeof localStorage !== 'undefined') { const v = parseInt(localStorage.getItem(GUARDA), 10); return isFinite(v) && v > 0 ? Math.min(v, 999) : 0; } } catch (e) { /* sem guardar */ }
    return 0;
  }
  function vnCentro() { return { x: vn.x, y: vn.y - 60 * vk() }; }
  function eK(e) { return e.k || 1; }
  function eCentro(e) {
    if (e.tipo === 'carro') return { x: e.x, y: e.y - 38 };
    return { x: e.x, y: e.y - 60 * eK(e) };
  }
  function caixa(e) {
    if (e.tipo === 'carro') return { x: e.x, y: e.y - 38, hw: 78, hh: 38 };
    const k = eK(e), L = (e.H && e.H.P.larg) || 1;
    return { x: e.x, y: e.y - 60 * k, hw: (18 + 6 * L) * k, hh: 60 * k };
  }
  function dentro(b, x, y, r) { return Math.abs(x - b.x) < b.hw + r && Math.abs(y - b.y) < b.hh + r; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    limpaClasses();
    ronda = 1; tempo = 0; tempos = []; falaT = 0; piloto = piloto || false; nId = 1;
    stats = { ataques: 0, efeitosAliados: 0, toques: 0, recuperacoes: 0, colados: 0, soltos: 0, tiros: 0, chicotadas: 0, comidos: 0, poderes: 0, esgotos: 0, tesouros: 0,
      supers: 0, esquivas: 0, bloqueios: 0, porZona: [] };
    vn = null;
    forca = leForca(); ajud = []; poderes = []; esgotos = {}; pilotoEsg = {}; noEsgoto = false; esg = null; ruaGuardada = null; camY = 0;
    if (typeof document !== 'undefined' && document.getElementById) {
      const bd = document.getElementById('btnDoor');
      if (bd) bd.textContent = '🕳️';   // a tampa do esgoto
    }
    comecaZona(0);
  };
  S.exit = function () { limpaClasses(); };
  // as pessoas de desenho animado também servem a outros jogos (A Aranha dos Heróis)
  G.desenhoPessoa = { pessoa: pessoa, escudo: escudo, martelo: martelo, bola: bola, escurece: escurece, CONTORNO: CONTORNO };

  function comecaZona(i) {
    zona = i; tZona = 0;
    ents = []; tiros = []; ondasCh = []; trovoes = []; parts = []; textos = [];
    arena = null; ondaI = -1; fila = []; chefeRef = null; vamosT = 0; gapT = 0; superFx = null;
    PI = { cad: 0, vistos: {}, reac: 0, alvo: null, esquivaT: 0, foge: 0 };
    geraNivel();
    noEsgoto = false; esg = null; ruaGuardada = null; camY = 0;
    vn = { x: 200, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, plat: null, dropT: 0, tentaculos: 1, passo: 0, anda: false,
      gosma: vn && vn.gosma > 0 ? vn.gosma : gosmaMax(), inv: 1.5, tonto: 0, lento: 0, esconde: 0, semToque: 9, superCd: 2, fogoCd: 0, tiroT: 0, mira: 0,
      trepa: false, tent: null, t: 0,
      chic: [], combo: 0, comboT: -9, come: null, invest: 0, investId: 0, cauda: null, choque: null, cai: null, sobe: null, tampa: null,
      desliza: null, deslizaCd: 0, deslizaId: 0 };
    ajud = [];
    for (let i = 0; i < Math.min(forca, DIF.AJUD_VIS); i++) ajud.push(novoAjud(vn.x - 120 - i * 50, 0));
    aliados = Z().aliados.map(function (id, k) {
      const A = ALIADOS[id];
      return { id: id, A: A, k: A.k || 1, x: vn.x - 90 - k * 70, y: A.voa ? -A.altura : 0, vx: 0, vy: 0, dir: 1, noChao: !A.voa,
        cd: rnd(1, 2), tonto: 0, t: k * 1.7, passo: 0, estado: 'segue', alvo: null, et: 0, tiroT: 0 };
    });
    camX = 0;
    fase = 'joga'; faseT = 0;
    stats.porZona[zona] = stats.porZona[zona] || { toques: 0, recuperacoes: 0 };
    banner(Z().icone + ' ' + Z().nome, 2400);
    diz(Z().fala, true);
  }

  function geraNivel() {
    const d = Z();
    ondasX = d.ondas.map(function (o, k) { return DIF.INICIO + k * DIF.ESPACO; });
    chefeX = DIF.INICIO + d.ondas.length * DIF.ESPACO + 150;
    cristalX = d.torre ? chefeX + DIF.ARENA_CHEFE / 2 + 260 : 0;
    LEN = d.torre ? cristalX + 520 : chefeX + DIF.ARENA_CHEFE / 2 + 600;
    predios = [];
    let x = -260, n = zona * 41 + 11, esquadraFeita = false;
    while (x < LEN + 700) {
      n++;
      const w = 210 + h01(n) * 130;
      const p = { x0: x, x1: x + w, topo: -(190 + h01(n + 70) * 120), cor: d.predios[Math.floor(h01(n + 30) * d.predios.length)],
        cols: Math.max(2, Math.floor(w / 62)), n: n, toldo: h01(n + 90) < 0.35 ? escolhe(['#e63946', '#2a9d8f', '#f4a261', '#457b9d']) : null };
      if (d.esquadra && !esquadraFeita && x > DIF.INICIO - 500) { p.esquadra = true; p.cor = '#e9ecef'; p.topo = -250; p.x1 = p.x0 + 330; p.toldo = null; esquadraFeita = true; }
      if (d.torre && p.x1 > cristalX - 320 && p.x0 < cristalX + 400) { x = cristalX + 400; continue; }
      predios.push(p);
      x = p.x1 + 40 + h01(n + 11) * 110;
    }
    bueiros = [];
    for (let bx = 520; bx < LEN; bx += 640) bueiros.push(bx + h01(bx) * 120);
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
      for (const e of ents) { e.t += dt; balaoTempo(e, dt); }
      if (fase === 'passa') {
        vn.dir = 1; vn.anda = true; vn.passo += dt * 9; vn.x += DIF.VEL * dt; vn.y = 0; vn.esconde = 0; vn.tonto = 0;
        vn.chic = []; vn.invest = 0; vn.desliza = null;
        if (vn.come) atualizaCome(dt);   // acaba o "NHAC!" (o Venom-polícia não se perde)
        atualizaAliados(dt);
        atualizaAjudantes(dt, true);
        if (faseT > 3.2) comecaZona(zona + 1);
      } else {
        vn.anda = false;
        if (faseT > 10) { ronda++; esgotos = {}; pilotoEsg = {}; comecaZona(0); }
      }
      camera(dt);
      classes();
      return;
    }

    const inp = piloto ? autopiloto(dt) : entradas();
    atualizaVenom(dt, inp);
    if (!noEsgoto) atualizaArena(dt);
    gapT = Math.max(0, gapT - dt);
    for (const e of ents) atualizaEnt(e, dt);
    if (!noEsgoto) atualizaAliados(dt);
    else atualizaEsgoto(dt);
    atualizaAjudantes(dt, false);
    atualizaTiros(dt);
    atualizaOndasCh(dt);
    atualizaTrovoes(dt);
    atualizaParts(dt);
    vamosT = Math.max(0, vamosT - dt);
    if (superFx) { superFx.t += dt; if (superFx.t > 0.6) superFx = null; }
    if (fase === 'cristal' && !noEsgoto && Math.abs(vn.x - cristalX) < 70 && vn.esconde <= 0) roubaCristal();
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
      segura: I.isHeld('jump'),
      fogo: I.justPressed('fire'),
      super: I.justPressed('horn'),
      desce: I.justPressed('down'),
      porta: I.justPressed('door'),
      desliza: I.justPressed('desliza')
    };
  }

  function classes() {
    classe('vn-super-espera', vn.superCd > 0);
    classe('vn-esconde', vn.esconde > 0 || !!vn.cai || !!vn.sobe || !!vn.tunel);
    classe('vn-festa', fase === 'festa' || fase === 'passa');
    dicaTampa = null;
    if (fase === 'joga' && !vn.cai && !vn.sobe && !vn.tunel && vn.esconde <= 0) dicaTampa = noEsgoto ? (pertoEscada() ? esg.escadaX : null) : tampaPerto();
    classe('vn-tampa', dicaTampa !== null);
  }

  function camera(dt) {
    // a câmara sobe quando o Venom (grande como o Hulk) salta ou trepa, para a cabeça caber
    const topo = chaoY() + vn.y - 135 * vk();
    const alvoY = fase === 'festa' ? 0 : Math.max(0, 74 - topo);
    camY += (alvoY - camY) * Math.min(1, dt * 6);
    const W = vw();
    let alvo = vn.x - W * 0.42;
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
    if (noEsgoto && esg && !vn.tunel) return { x0: 40, x1: tunelAberto() ? LEN - 20 : esg.tunelX - 95 };
    return { x0: 40, x1: LEN - 60 };
  }
  function predioEm(x) {
    for (const p of predios) if (x > p.x0 + 6 && x < p.x1 - 6) return p;
    return null;
  }

  /* =====================================================================
     O VENOM
     ===================================================================== */
  function atualizaVenom(dt, inp) {
    vn.inv = Math.max(0, vn.inv - dt);
    vn.tonto = Math.max(0, vn.tonto - dt);
    vn.lento = Math.max(0, vn.lento - dt);
    vn.superCd = Math.max(0, vn.superCd - dt);
    vn.fogoCd = Math.max(0, vn.fogoCd - dt);
    vn.tiroT = Math.max(0, vn.tiroT - dt);
    vn.dropT = Math.max(0, vn.dropT - dt);
    vn.deslizaCd = Math.max(0, vn.deslizaCd - dt);
    if (vn.desliza && (vn.cai || vn.sobe || vn.tunel || vn.esconde > 0 || (fase !== 'joga' && fase !== 'cristal'))) vn.desliza = null;
    vn.semToque += dt;
    if (vn.tent) { vn.tent.t -= dt; if (vn.tent.t <= 0) vn.tent = null; }
    if (vn.chic.length) { for (const ch of vn.chic) ch.t += dt; vn.chic = vn.chic.filter(function (ch) { return ch.t < ch.T; }); }
    if (vn.cauda) { vn.cauda.t += dt; if (vn.cauda.t > 0.4) vn.cauda = null; }
    if (vn.choque) { vn.choque.t += dt; if (vn.choque.t > 0.5) vn.choque = null; }
    if (vn.come) atualizaCome(dt);
    if (vn.tampa) { vn.tampa.t -= dt; if (vn.tampa.t <= 0) vn.tampa = null; }

    // a cair no esgoto pela tampa, ou a subir a escada para a rua
    if (vn.cai) {
      vn.cai.t += dt; vn.vx = 0; vn.vy = 0; vn.inv = Math.max(vn.inv, 0.6);
      if (vn.cai.t > 0.55) { const x = vn.cai.x; vn.cai = null; trocaParaEsgoto(x); }
      return;
    }
    if (vn.sobe) {
      vn.sobe.t += dt; vn.vx = 0; vn.vy = 0; vn.y -= 520 * dt; vn.trepa = true; vn.passo += dt * 12; vn.noChao = false; vn.inv = Math.max(vn.inv, 0.6);
      if (vn.sobe.t > 0.75) { vn.sobe = null; vn.trepa = false; saiEsgoto(); }
      return;
    }
    if (vn.tunel) {
      vn.tunel.t += dt; vn.vx = DIF.VEL * 0.8; vn.x += vn.vx * dt; vn.vy = 0; vn.y = 0; vn.dir = 1; vn.anda = true; vn.passo += dt * 9; vn.inv = Math.max(vn.inv, 1);
      if (vn.tunel.t > DIF.TUNEL_T) { vn.tunel = null; passaTunel(); }
      return;
    }

    if (vn.esconde > 0) {
      vn.esconde -= dt; vn.vx = 0; vn.vy = 0; vn.y = 0; vn.plat = null; vn.noChao = true; vn.invest = 0;
      if (vn.esconde <= 0) {
        vn.esconde = 0; vn.gosma = gosmaMax(); vn.inv = 2.5; vn.vy = -700; vn.noChao = false;
        sfx('heart'); sfx('boing'); texto('Já recuperei!', vn.x, -190, '#ffffff');
        diz('Já recuperei! Vamos!', true);
        for (let k = 0; k < 14; k++) gotas(vn.x, 0, 1);
      }
      return;
    }
    if (vn.semToque > DIF.GOSMA_VOLTA_APOS) vn.gosma = Math.min(gosmaMax(), vn.gosma + DIF.GOSMA_VOLTA * dt);

    // entrar no esgoto pela tampa (⬇ ou 🕳️) e sair pela escada
    if (fase === 'joga' && (inp.porta || inp.desce) && !vn.plat) {
      if (!noEsgoto) { const b = tampaPerto(); if (b !== null) { entraEsgoto(b); return; } }
      else if (pertoEscada()) { comecaSubir(); return; }
    }
    if (noEsgoto && fase === 'joga' && tunelAberto() && vn.x >= esg.tunelX - 50 && vn.y > -60) { entraTunel(); return; }

    const L = limites();
    const vel = DIF.VEL * (vn.lento > 0 ? DIF.LENTO : 1);
    // deslizar no chão (🦶): como um carrinho no futebol, mas não é futebol
    if (inp.desliza) comecaDesliza();
    if (vn.desliza) {
      vn.desliza.t += dt;
      const f = clamp(vn.desliza.t / DIF.DESLIZA_T, 0, 1);
      vn.dir = vn.desliza.dir;
      vn.vx = vn.desliza.dir * DIF.VEL * DIF.DESLIZA_V * (1 - 0.7 * f * f);
      deslizaToca();
      if (f >= 1 || !vn.noChao) acabaDesliza();
    }
    else if (vn.invest > 0) { vn.invest -= dt; vn.vx = vn.dir * DIF.RINO_V; investida(); }
    else if (vn.tonto > 0) vn.vx *= Math.pow(0.02, dt);
    else vn.vx = lerp(vn.vx, (inp.ax || 0) * vel, Math.min(1, dt * DIF.ACEL));
    if (inp.ax && vn.tiroT <= 0 && vn.tonto <= 0 && vn.invest <= 0 && !vn.desliza) vn.dir = sgn(inp.ax);
    vn.anda = Math.abs(vn.vx) > 25 && vn.noChao && !vn.desliza;
    if (vn.anda) vn.passo += dt * Math.abs(vn.vx) / 34;

    // saltar e o tentáculo no ar
    if (inp.salta && vn.tonto <= 0) {
      if (vn.noChao) {
        vn.vy = -DIF.SALTO; vn.noChao = false; vn.plat = null; vn.tentaculos = 1; sfx('boing');
      } else if (vn.tentaculos > 0) {
        vn.tentaculos = 0;
        vn.vy = -DIF.TENT_SALTO;
        vn.vx += vn.dir * DIF.TENT_VX;
        vn.tent = { x: vn.x + vn.dir * 170, y: Math.max(noEsgoto ? DIF.ESG_TETO + 10 : -620, vn.y - 300), t: 0.35, tipo: 'cima' };
        sfx('teia');
      }
    }
    // trepar as paredes dos prédios (segurar ⬆)
    const pr = predioEm(vn.x);
    vn.trepa = false;
    if (inp.segura && !vn.noChao && pr && vn.y > pr.topo + 2 && vn.vy > -DIF.TREPA && vn.tonto <= 0) {
      vn.vy = -DIF.TREPA; vn.trepa = true;
      vn.passo += dt * 12;
    }
    if (inp.desce && vn.plat) { vn.dropT = 0.3; vn.plat = null; vn.noChao = false; }

    if (vn.plat) {
      if (vn.x < vn.plat.x0 || vn.x > vn.plat.x1) { vn.plat = null; vn.noChao = false; }
      else { vn.y = vn.plat.topo; vn.vy = 0; vn.noChao = true; }
    }
    if (!vn.plat && !(vn.noChao && vn.y >= 0)) {
      const py = vn.y;
      if (!vn.trepa) vn.vy += DIF.GRAV * dt;
      vn.y += vn.vy * dt;
      if (vn.y >= 0) { vn.y = 0; vn.vy = 0; vn.noChao = true; vn.tentaculos = 1; }
      else {
        vn.noChao = false;
        if (vn.trepa && pr && vn.y <= pr.topo) { vn.y = pr.topo; vn.vy = 0; vn.plat = pr; vn.noChao = true; vn.tentaculos = 1; }
        else if (vn.vy >= 0 && vn.dropT <= 0) {
          for (const p of predios) {
            if (vn.x > p.x0 && vn.x < p.x1 && py <= p.topo && vn.y >= p.topo) { vn.y = p.topo; vn.vy = 0; vn.plat = p; vn.noChao = true; vn.tentaculos = 1; break; }
          }
        }
      }
    }
    if (noEsgoto) {
      // o teto do túnel
      const teto = DIF.ESG_TETO + 130 * vk();
      if (vn.y < teto) { vn.y = teto; if (vn.vy < 0) vn.vy = 0; }
    }
    vn.x = clamp(vn.x + vn.vx * dt, L.x0, L.x1);
    // a deslizar contra a parede da arena (ou a grade do esgoto) pára
    if (vn.desliza && ((vn.desliza.dir < 0 && vn.x <= L.x0) || (vn.desliza.dir > 0 && vn.x >= L.x1))) { acabaDesliza(); vn.vx = 0; }

    if (inp.fogo && vn.fogoCd <= 0 && vn.tonto <= 0) dispara();
    if (inp.super && vn.superCd <= 0 && vn.tonto <= 0) superGosma();
  }

  /* ---------- deslizar no chão (🦶) ---------- */
  function podeDeslizar() {
    return !!vn && (fase === 'joga' || fase === 'cristal') && !vn.desliza && vn.deslizaCd <= 0 && vn.noChao &&
      !vn.cai && !vn.sobe && !vn.tunel && vn.esconde <= 0 && !vn.come && vn.tonto <= 0 && vn.invest <= 0;
  }
  function comecaDesliza() {
    if (!podeDeslizar()) return false;
    vn.deslizaId++;
    vn.desliza = { t: 0, dir: vn.dir || 1, id: vn.deslizaId };
    vn.chic = []; vn.tent = null;
    stats.deslizes = (stats.deslizes || 0) + 1;
    sfx('whoosh');
    const k = vk();
    texto(escolhe(['Zuuum!', 'A deslizar!', 'Wiii!']), vn.x, vn.y - 140 * k, '#ffffff');
    puff(vn.x - vn.dir * 20 * k, -14);
    return true;
  }
  function acabaDesliza() {
    if (!vn.desliza) return;
    vn.desliza = null;
    vn.deslizaCd = DIF.DESLIZA_CD;
  }
  // os pés vão à frente: quem está no chão tropeça, fica tonto (com estrelinhas) e um bocadinho de gosma
  function deslizaToca() {
    const k = vk(), d = vn.desliza.dir;
    const fx = vn.x + d * 38 * k, fy = vn.y - 18 * k;
    // o pó e a gosma a saltar para trás
    if (Math.random() < 0.7) parts.push({ tipo: 'po', x: vn.x - d * rnd(10, 40) * k, y: vn.y - 4, vx: -d * rnd(60, 160), vy: rnd(-90, -20), r: rnd(7, 12), t: 0, life: 0.5, cor: 'rgba(200,200,200,.7)', grav: 0 });
    if (Math.random() < 0.45) gotas(vn.x - d * 30 * k, vn.y - 8, 0.6);
    for (const e of alvos(false)) {
      if (e.comido || e.entra > 0 || e.deslId === vn.desliza.id) continue;
      if (!dentro(caixa(e), fx, fy, 30 * k)) continue;
      e.deslId = vn.desliza.id;
      if (e.tipo === 'carro') {
        // contra um carro: boing! o Venom ressalta e o carro fica na mesma
        vn.vx = -d * 260; acabaDesliza();
        sfx('boing'); texto('Boing!', vn.x + d * 40 * k, vn.y - 120 * k, '#ffd166');
        return;
      }
      cola(e, DIF.DESLIZA_GOSMA * forcaMult(), true);
      const ec = eCentro(e);
      for (let i = 0; i < 4; i++) gotas(ec.x, e.y - 20, 0.7);
      stats.rasteiras = (stats.rasteiras || 0) + 1;
      sfx('boing');
      if (!e.colado) {
        e.tonto = Math.max(e.tonto, DIF.DESLIZA_TONTO * (e.chefe || e.mauzao ? 0.5 : 1));
        e.vx = d * 140;
        if (e.noChao && !(e.H && e.H.voa)) { e.vy = -340; e.noChao = false; }
        if (e.estado === 'prepara' || e.estado === 'dash') { e.estado = 'anda'; e.atkCd = Math.max(e.atkCd, 0.6); }
        e.balao = { txt: escolhe(['Ai!', 'Ui, tropecei!', 'Escorreguei!', 'Ai, ai!']), t: 1.2 };
        texto('Ai!', e.x, e.y - 150 * eK(e), '#ffd166');
      }
    }
  }

  function alvos(incluiColados) {
    const r = [];
    for (const e of ents) {
      if (!e.vivo || e.entra > 0 || e.comido) continue;
      if (e.colado) { if (incluiColados && e.colado !== Infinity && e.colado < 4) r.push(e); continue; }
      r.push(e);
    }
    return r;
  }

  function escolheAlvo() {
    const c = vnCentro();
    let best = null, bs = Infinity;
    for (const e of alvos(true)) {
      const ec = eCentro(e);
      const d = Math.hypot(ec.x - c.x, ec.y - c.y);
      if (d > miraR()) continue;
      let s = d * (sgn(ec.x - c.x) === vn.dir ? 1 : 1.5);
      if (e.colado) s *= 2.5;
      if (s < bs) { bs = s; best = e; }
    }
    return best;
  }

  function miraR() { return tem('escorpiao') ? DIF.FERRAO_MIRA : DIF.MIRA_R; }
  function alcanceTent() { return DIF.TENT_ALC * vk(); }
  // o bom está ao alcance dos tentáculos? (no ar chicoteiam também para cima e para baixo)
  function aoAlcance(e, dir) {
    const b = caixa(e), c = vnCentro(), k = vk();
    const dx = (b.x - vn.x) * dir;
    if (dx < -b.hw - 20 * k || dx - b.hw > alcanceTent()) return false;
    return Math.abs(b.y - c.y) - b.hh < (vn.noChao ? 60 * k : 150 * k);
  }
  function maisPertoAoAlcance() {
    let best = null, bd = Infinity;
    for (const e of alvos(true)) {
      if (e.comido) continue;
      const d = Math.abs(e.x - vn.x);
      if (d < bd && aoAlcance(e, sgn(e.x - vn.x) || vn.dir)) { bd = d; best = e; }
    }
    return best;
  }
  function policiaParaComer() {
    const c = vnCentro(), r = DIF.COME_R * vk() / DIF.TAM;
    let best = null, bd = Infinity;
    for (const e of ents) {
      if (!e.vivo || e.comido || e.hid !== 'policia' || e.entra > 0 || !(e.colado || e.tonto > 0)) continue;
      const ec = eCentro(e), d = Math.hypot(ec.x - c.x, ec.y - c.y);
      if (d < r && d < bd) { bd = d; best = e; }
    }
    return best;
  }

  function dispara() {
    // 1) ao pé dos bons: o combo de tentáculos
    const perto = maisPertoAoAlcance();
    if (perto) { chicotada(perto); return; }
    // 2) um polícia colado ou tonto perto: o tentáculo agarra-o e... NHAC!
    const pol = policiaParaComer();
    if (pol) { comeca(pol); return; }
    // 3) longe: a bola de gosma (com o poder do Escorpião é um ferrão que vai longe)
    const alvo = escolheAlvo();
    const k = vk();
    const ox = vn.x + vn.dir * 16 * k, oy = vn.y - 88 * k;
    const fer = tem('escorpiao'), V = DIF.BOLA_V * (fer ? DIF.FERRAO_V : 1);
    if (alvo) vn.dir = sgn(eCentro(alvo).x - vn.x) || vn.dir;
    let tx, ty;
    if (alvo) {
      const ec = eCentro(alvo);
      const tt = Math.hypot(ec.x - ox, ec.y - oy) / V;
      tx = ec.x + (alvo.vx || 0) * tt * 0.8; ty = ec.y + (alvo.H && alvo.H.voa ? (alvo.vy || 0) * tt * 0.5 : 0);
    } else { tx = ox + vn.dir * 400; ty = oy; }
    let ux = tx - ox, uy = ty - oy;
    const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m;
    if (Math.abs(ux) < 0.25) { ux = 0.25 * vn.dir; const m2 = Math.hypot(ux, uy); ux /= m2; uy /= m2; }
    vn.dir = sgn(ux);
    vn.mira = Math.atan2(-uy, Math.abs(ux));
    tiros.push({ id: nId++, nossa: true, tipo: 'gosma', x: ox + ux * 34 * k, y: oy + uy * 34 * k, vx: ux * V, vy: uy * V,
      r: 13 * Math.min(1.25, k / 1.4), t: 0, life: fer ? 1.6 : 1.1, alvoE: alvo, gosma: DIF.BOLA_GOSMA * forcaMult() * (fer ? DIF.FERRAO_GOSMA : 1), visto: {}, rot: 0, ferrao: fer });
    vn.fogoCd = DIF.BOLA_CD; vn.tiroT = 0.32;
    stats.tiros++;
    sfx(fer ? 'whoosh' : 'pop');
  }

  /* ---------- o combo de tentáculos ---------- */
  function chicotada(alvo) {
    vn.dir = sgn(alvo.x - vn.x) || vn.dir;
    vn.combo = vn.t - vn.comboT < DIF.COMBO_JANELA ? (vn.combo % 3) + 1 : 1;
    vn.comboT = vn.t;
    const forteHit = vn.combo === 3, k = vk(), ar = !vn.noChao;
    vn.fogoCd = DIF.CHICOTE_CD; vn.tiroT = 0.24; vn.mira = ar ? 0.6 : 0.12;
    stats.chicotadas++;
    // os tentáculos a esticar (2 nas chicotadas normais, 4 na forte; no ar vão para cima e para baixo)
    let angs;
    if (ar) angs = forteHit ? [-1.0, -0.5, 0.1, 0.6] : (vn.combo === 1 ? [-0.85, 0.2] : [-0.4, 0.55]);
    else angs = forteHit ? [-0.65, -0.3, 0.05, 0.35] : (vn.combo === 1 ? [-0.3, 0.12] : [-0.12, 0.3]);
    angs.forEach(function (a, i) { vn.chic.push({ ang: a, len: alcanceTent() * (0.95 + (i % 2) * 0.1), t: 0, T: forteHit ? 0.34 : 0.26, lado: i % 2, fase: Math.random() * 6 }); });
    sfx(forteHit ? 'smash' : 'whoosh');
    const q = (forteHit ? DIF.CHICOTE_FORTE : DIF.CHICOTE_GOSMA) * forcaMult();
    let acertos = 0;
    for (const e of alvos(true)) {
      if (e.comido || !aoAlcance(e, vn.dir)) continue;
      acertos++;
      cola(e, q, true);
      const ec = eCentro(e);
      for (let i = 0; i < 4; i++) gotas(ec.x, ec.y, 0.7);
      if (e.tipo !== 'carro' && !e.chefe && !e.mauzao && !e.colado) {
        e.vx = vn.dir * DIF.CHICOTE_EMPURRA * (forteHit ? 1.5 : 1);
        if (e.noChao && !e.H.voa) { e.vy = forteHit ? -420 : -240; e.noChao = false; }
        if (e.estado === 'prepara') { e.estado = 'anda'; e.atkCd = Math.max(e.atkCd, 0.5); }
      }
      if (tem('lagarto')) vn.gosma = Math.min(gosmaMax(), vn.gosma + DIF.LAGARTO_CURA);
    }
    if (acertos) { sfx('splash'); if (forteHit) { abana(0.18); texto(acertos > 1 ? 'SUPER CHICOTADA!' : 'CHICOTADA!', vn.x + vn.dir * 80 * k, vn.y - 170 * k, '#ffffff'); } }
    if (forteHit && poderes.length) usaPoderes();
  }

  /* ---------- os poderes dos mauzões presos (automáticos na chicotada forte) ---------- */
  function usaPoderes() {
    if (tem('lagarto')) caudaLagarto();
    if (tem('electro')) choqueElectro(DIF.ELECTRO_R * vk() / DIF.TAM);
    if (tem('rino') && vn.invest <= 0) {
      vn.invest = DIF.RINO_T; vn.investId++; vn.inv = Math.max(vn.inv, DIF.RINO_T + 0.15);
      sfx('vroom'); texto('INVESTIDA!', vn.x, vn.y - 200 * vk(), '#ffffff');
    }
  }
  function caudaLagarto() {
    vn.cauda = { t: 0 };
    const R = DIF.LAGARTO_R * vk() / DIF.TAM;
    sfx('whoosh');
    texto('CAUDA!', vn.x - vn.dir * 60, vn.y - 160 * vk(), '#95d5b2');
    for (const e of alvos(true)) {
      if (e.comido) continue;
      const ec = eCentro(e);
      if (Math.abs(ec.x - vn.x) > R + 30 || ec.y < vn.y - 200 * vk()) continue;
      cola(e, DIF.LAGARTO_GOSMA * forcaMult(), true);
      vn.gosma = Math.min(gosmaMax(), vn.gosma + DIF.LAGARTO_CURA);
      if (e.tipo !== 'carro' && !e.chefe && !e.mauzao && !e.colado) e.vx = sgn(e.x - vn.x) * 260;
    }
  }
  function choqueElectro(R) {
    vn.choque = { t: 0, R: R };
    sfx('zap');
    const c = vnCentro();
    texto('CHOQUE!', c.x, c.y - 140, '#ffd60a');
    for (const e of alvos(false)) {
      if (e.comido) continue;
      const ec = eCentro(e);
      if (Math.hypot(ec.x - c.x, ec.y - c.y) > R) continue;
      e.tonto = Math.max(e.tonto, DIF.ELECTRO_TONTO * (e.chefe || e.mauzao ? 0.5 : 1));
      if (e.estado === 'prepara') { e.estado = 'anda'; e.atkCd = Math.max(e.atkCd, 0.6); }
      cola(e, DIF.ELECTRO_GOSMA * forcaMult(), true);
      for (let i = 0; i < 3; i++) parts.push({ tipo: 'brilho', x: ec.x + rnd(-20, 20), y: ec.y + rnd(-30, 30), vx: rnd(-60, 60), vy: rnd(-120, -20), r: rnd(4, 8), t: 0, life: 0.6, cor: '#ffd60a', grav: 0 });
    }
  }
  function investida() {
    const c = vnCentro(), k = vk();
    for (const e of alvos(true)) {
      if (e.comido || e.rinoId === vn.investId) continue;
      if (!dentro(caixa(e), c.x + vn.dir * 30 * k, c.y, 45 * k)) continue;
      e.rinoId = vn.investId;
      cola(e, DIF.RINO_GOSMA * forcaMult(), true);
      sfx('smash'); abana(0.15);
      if (e.tipo !== 'carro' && !e.colado) {
        e.vx = vn.dir * 300; e.tonto = Math.max(e.tonto, 0.6);
        if (!e.H.voa) { e.vy = e.chefe || e.mauzao ? -420 : -780; e.noChao = false; }
      }
      texto('Ao ar!', e.x, e.y - 160 * eK(e), '#ffd166');
    }
    if (Math.random() < 0.5) parts.push({ tipo: 'po', x: vn.x - vn.dir * 30, y: -6, vx: -vn.dir * rnd(60, 140), vy: rnd(-80, -20), r: rnd(7, 12), t: 0, life: 0.5, cor: 'rgba(200,200,200,.7)', grav: 0 });
  }

  /* ---------- "comer" um polícia (versão de paz: sai um Venom-polícia amigo) ---------- */
  function bocaVn() { const k = vk(); return { x: vn.x + vn.dir * 22 * k, y: vn.y - 104 * k }; }
  function comeca(e) {
    e.comido = true; e.vx = 0; e.vy = 0; e.estado = 'colado'; e.atk = null; e.balao = { txt: 'Eh! Onde é que eu vou?', t: 1.2 };
    if (!e.colado) e.colado = Infinity;
    vn.come = { e: e, t: 0, x0: e.x, y0: e.y, nhac: false };
    vn.dir = sgn(e.x - vn.x) || vn.dir;
    vn.fogoCd = 0.5; vn.tiroT = 0.5; vn.mira = 0;
    sfx('teia');
  }
  function atualizaCome(dt) {
    const C = vn.come, e = C.e;
    C.t += dt;
    if (!C.nhac) {
      const f = clamp((C.t - 0.15) / 0.33, 0, 1), ff = f * f * (3 - 2 * f);
      const m = bocaVn();
      e.x = lerp(C.x0, m.x, ff); e.y = lerp(C.y0, m.y + 50 * eK(e) * (1 - ff * 0.5), ff);
      if (C.t >= 0.5) {
        C.nhac = true; e.vivo = false;
        sfx('nhac'); abana(0.15);
        texto('NHAC!', m.x, m.y - 40, '#9d4edd');
        for (let i = 0; i < 10; i++) gotas(m.x, m.y, 1);
        vn.tiroT = 0.45;
      }
    } else if (C.t >= 0.95) {
      vn.come = null;
      novoVenomPolicia();
    }
  }
  function novoAjud(x, y) {
    return { x: x, y: y, vx: 0, vy: 0, dir: 1, noChao: y >= 0, t: Math.random() * 5, passo: 0, cd: rnd(1, 2), tiroT: 0, balao: null };
  }
  function novoVenomPolicia() {
    forca++; stats.comidos++;
    guardaForca();
    const m = bocaVn();
    sfx('gulp'); sfx('pop');
    for (let i = 0; i < 12; i++) gotas(m.x, m.y + 40, 1);
    vn.gosma = Math.min(gosmaMax(), vn.gosma + DIF.COME_GOSMA);
    estrelas(1);
    let a = null;
    if (ajud.length < DIF.AJUD_VIS) {
      a = novoAjud(vn.x + vn.dir * 30, vn.y - 60);
      a.vy = -650; a.vx = vn.dir * 120; a.noChao = false;
      ajud.push(a);
    }
    if (a) a.balao = { txt: escolhe(FALA_VPOL), t: 2.2 };
    texto(a ? 'Venom-polícia! 👮🖤' : 'Foi para o esconderijo! 👮🖤', vn.x, vn.y - 210 * vk(), '#ffffff');
    if (forca <= DIF.FORCA_MAX) texto('MAIS FORTE! 💪', vn.x, vn.y - 250 * vk(), '#ffd166');
    if (forca === 1) banner('👮🖤 O primeiro Venom-polícia!', 2200);
    diz(forca === 1 ? 'Nhac! O polícia saiu de gosma! É um Venom-polícia e fica connosco para sempre!' :
      escolhe(['Mais um Venom-polícia! Estamos mais fortes!', 'Nhac! Mais um amigo de gosma!', 'Somos cada vez mais fortes!']));
  }

  /* ---------- os Venom-polícias que nos seguem ---------- */
  function atualizaAjudantes(dt, festa) {
    const L = limites();
    for (let i = 0; i < ajud.length; i++) {
      const a = ajud[i];
      a.t += dt; a.cd -= dt; a.tiroT = Math.max(0, a.tiroT - dt);
      if (a.balao) { a.balao.t -= dt; if (a.balao.t <= 0) a.balao = null; }
      const slotX = vn.x - vn.dir * (110 + i * 52) * Math.min(1.2, vk() / DIF.TAM);
      const dx = slotX - a.x;
      if (Math.abs(dx) > 1100) { a.x = slotX; a.y = 0; a.vy = 0; a.noChao = true; puff(a.x, -50); }
      const want = Math.abs(dx) > 40 ? sgn(dx) * Math.min(1, Math.abs(dx) / 110) * 420 : 0;
      a.vx = lerp(a.vx, want, Math.min(1, dt * 5));
      if (a.noChao && Math.random() < dt * (festa ? 1.5 : 0.25)) { a.vy = -420; a.noChao = false; }   // saltinhos de contente
      if (!a.noChao) { a.vy += 2000 * dt; a.y += a.vy * dt; if (a.y >= 0) { a.y = 0; a.vy = 0; a.noChao = true; } }
      a.x = clamp(a.x + a.vx * dt, L.x0 - 20, L.x1 + 20);
      if (Math.abs(a.vx) > 20 && a.noChao) a.passo += dt * Math.abs(a.vx) / 26;
      if (a.tiroT <= 0) a.dir = Math.abs(a.vx) > 30 ? sgn(a.vx) : vn.dir;
      if (festa || a.cd > 0 || vn.esconde > 0 || vn.cai || vn.sobe || !(arena || noEsgoto) || fase !== 'joga' && fase !== 'cristal') continue;
      // cola os bons com gosma pequenina
      let best = null, bs = Infinity;
      for (const e of ents) {
        if (!e.vivo || e.colado || e.entra > 0 || e.comido || (e.mauzao && !e.acordado)) continue;
        const d = Math.abs(e.x - a.x);
        if (d < DIF.AJUD_ALCANCE && d < bs) { bs = d; best = e; }
      }
      if (!best) { a.cd = 0.4; continue; }
      a.cd = rnd(DIF.AJUD_CD[0], DIF.AJUD_CD[1]);
      a.dir = sgn(best.x - a.x); a.tiroT = 0.35;
      const hx = a.x + a.dir * 16, hy = a.y - 70, bc = eCentro(best);
      const ang = Math.atan2(bc.y - hy, bc.x - hx), v = 700;
      tiros.push({ id: nId++, nossa: true, tipo: 'gosma', x: hx, y: hy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 8, t: 0, life: 1.1, alvoE: best,
        gosma: DIF.AJUD_GOSMA * forcaMult(), visto: {}, rot: 0, mini: true });
      sfx('pop');
    }
  }

  function superGosma() {
    vn.superCd = DIF.SUPER_CD; stats.supers++;
    const c = vnCentro();
    superFx = { x: c.x, y: c.y, t: 0 };
    sfx('splash'); sfx('smash'); abana(0.35);
    vn.inv = Math.max(vn.inv, 0.5);
    for (const e of ents) {
      if (!e.vivo || e.entra > 0) continue;
      const ec = eCentro(e);
      if (Math.hypot(ec.x - c.x, ec.y - c.y) > DIF.SUPER_R) continue;
      if (e.colado && e.colado !== Infinity) e.colado = Math.max(e.colado, e.soltaT);
      else if (!e.colado) cola(e, DIF.SUPER_GOSMA * forcaMult(), true);
    }
    if (tem('electro')) choqueElectro(DIF.SUPER_R);
    for (const p of tiros) if (!p.nossa && Math.hypot(p.x - c.x, p.y - c.y) < DIF.SUPER_R) { p.morto = true; gotas(p.x, p.y, 0.6); }
    for (const o of ondasCh) if (Math.abs(o.x - c.x) < DIF.SUPER_R * 0.8) o.morto = true;
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * TAU, v = rnd(200, 520);
      parts.push({ tipo: 'gota', x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, r: rnd(5, 11), t: 0, life: rnd(0.6, 1.1), cor: '#141419', grav: 900 });
    }
    texto('ONDA DE GOSMA!', c.x, c.y - 120, '#ffffff');
  }

  function acertaVenom(dano, deX, efeito) {
    if (vn.inv > 0 || vn.esconde > 0 || fase !== 'joga' && fase !== 'cristal') return false;
    vn.gosma -= dano * DIF.DANO_MULT * (1 + (ronda - 1) * 0.08);
    vn.semToque = 0; vn.inv = DIF.INVUL; vn.tonto = DIF.TONTO;
    if (vn.desliza) acabaDesliza();
    vn.vx = sgn(vn.x - deX) * DIF.EMPURRAO;
    if (vn.noChao && !vn.plat) { vn.vy = -260; vn.noChao = false; }
    if (efeito === 'lento') vn.lento = DIF.LENTO_T;
    stats.toques++; stats.porZona[zona].toques++;
    sfx('ouch'); abana(0.18);
    const c = vnCentro();
    for (let i = 0; i < 7; i++) gotas(c.x, c.y, 0.8);
    texto(escolhe(['Ui! A minha gosma!', 'Grrr!', 'Ai!', 'Uff!']), vn.x, vn.y - 200, '#ffffff');
    if (vn.gosma <= 0) escondeVenom();
    return true;
  }

  function escondeVenom() {
    vn.gosma = 0; vn.esconde = DIF.ESCONDE; vn.y = 0; vn.vy = 0; vn.vx = 0; vn.plat = null; vn.tent = null; vn.invest = 0; vn.chic = [];
    if (vn.come) { const e = vn.come.e; if (!vn.come.nhac) { e.comido = false; e.x = vn.come.x0; e.y = vn.come.y0; } else novoVenomPolicia(); vn.come = null; }
    stats.recuperacoes++; stats.porZona[zona].recuperacoes++;
    sfx('gulp');
    diz(noEsgoto ? 'Sem gosma! Vou descansar na água verde e já volto!' : 'Sem gosma! Vou ao esgoto recuperar!', true);
    texto(noEsgoto ? 'Vou descansar!' : 'Vou ao esgoto!', vn.x, -170, '#ffffff');
    for (const p of tiros) if (!p.nossa && !p.alvo) p.morto = true;
    for (const e of ents) if (e.estado === 'prepara') { e.estado = 'anda'; e.atkCd = rnd(1, 2); }
  }

  /* =====================================================================
     AS LUTAS (ARENAS)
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
    // (os polícias que já viraram Venom-polícias contam como apanhados)
    const todos = ents.filter(function (e) { return e.onda === arena.i; });
    const membros = todos.filter(function (e) { return e.vivo; });
    if (todos.length && membros.every(function (e) { return e.colado; }) && !carroAPorPoliciais(membros) && !(vn.come && vn.come.e.onda === arena.i && !vn.come.nhac)) fechaArena();
  }
  function carroAPorPoliciais(m) {
    for (const e of m) if (e.tipo === 'carro' && !e.saiu && !e.colado) return true;
    return false;
  }

  function abreArena(i, wx) {
    const nO = Z().ondas.length, chefe = i === nO;
    const w = chefe ? DIF.ARENA_CHEFE : DIF.ARENA;
    ondaI = i;
    arena = { i: i, x0: wx - w / 2, x1: wx + w / 2, t: 0, chefe: chefe };
    fila = [];
    const lista = chefe ? [Z().chefe].concat(Z().ajuda) : Z().ondas[i];
    lista.forEach(function (tipo, k) { fila.push({ tipo: tipo, t: k === 0 ? 0.5 : 0.9, lado: k % 2 ? -1 : 1, chefe: chefe && k === 0 }); });
    if (chefe) {
      banner('⭐ ' + cap(HEROIS[Z().chefe].nome) + '!', 2200);
      diz(CHEFE_FALA[Z().chefe], true);
    } else if (i === 0) diz('Lá vêm eles! Gosma neles!');
  }

  function nasce(f) {
    const lado = f.lado;
    if (f.tipo === 'carro') {
      const e = { id: nId++, tipo: 'carro', vivo: true, onda: arena.i, x: lado < 0 ? arena.x0 - 220 : arena.x1 + 220, y: 0, vx: 0, vy: 0, dir: -lado,
        paraX: lado < 0 ? arena.x0 + 170 : arena.x1 - 170, estado: 'chega', et: 0, gosma: 0, need: DIF.CARRO_GOSMA * forte(), colado: 0, soltaT: Infinity,
        atkCd: rnd(DIF.CARRO_REDE_CD[0], DIF.CARRO_REDE_CD[1]), t: 0, saiu: false, ultHit: 9, entra: 0, balao: null, tonto: 0, confuso: 0, bolha: 0, lento: 0 };
      ents.push(e);
      sfx('sirene');
      return;
    }
    const H = HEROIS[f.tipo];
    const chefe = !!f.chefe;
    const k = (H.k || 1) * (chefe ? DIF.CHEFE_K : 1);
    const voa = !!H.voa;
    const e = { id: nId++, tipo: 'heroi', vivo: true, H: H, hid: f.tipo, chefe: chefe, onda: arena.i, k: k,
      x: f.x !== undefined ? f.x : (lado < 0 ? arena.x0 + 110 : arena.x1 - 110), y: f.y !== undefined ? f.y : (voa ? -460 : (f.tipo === 'policia' ? 0 : -560)),
      vx: 0, vy: 0, dir: -lado, noChao: f.tipo === 'policia' && f.y === undefined, passo: 0, t: Math.random() * 5,
      gosma: 0, need: (chefe ? DIF.CHEFE_NEED[f.tipo] : H.need) * forte(), colado: 0, soltaT: H.solta, ultHit: 9,
      estado: 'anda', et: 0, atk: null, atkCd: rnd(0.5, 1.1) * (chefe ? 0.8 : 1), alvo: null, acertou: false,
      tonto: 0, confuso: 0, confDir: 1, bolha: 0, lento: 0, esqCd: 0, esqY: 0, entra: 0.5, balao: null, sacudiu: false,
      pele: f.tipo === 'policia' ? escolhe(PELES) : null };
    if (f.tipo === 'policia' && f.y === undefined && !f.doCarro) { e.x = lado < 0 ? arena.x0 + 30 : arena.x1 - 30; e.vx = -lado * 200; }
    ents.push(e);
    if (chefe) chefeRef = e;
    if (f.tipo !== 'policia') sfx('whoosh');
  }

  function fechaArena() {
    const eraChefe = arena.chefe;
    for (const e of ents) if (e.onda === arena.i && e.colado) e.colado = Infinity;
    for (const p of tiros) if (!p.nossa) p.morto = true;
    trovoes = []; ondasCh = [];
    arena = null;
    sfx('tada');
    if (!eraChefe) {
      estrelas(3);
      banner('🖤 Colámos todos!', 1600);
      diz(escolhe(['Colámos todos!', 'Estão todos embrulhados em gosma!', 'Boa! Vamos!']));
      vamosT = 3;
      return;
    }
    estrelas(6);
    tempos.push(+tZona.toFixed(1));
    if (zona < ZONAS.length - 1) {
      banner('⭐ ' + cap(HEROIS[Z().chefe].nome) + ' está colado!', 2400);
      diz(cap(HEROIS[Z().chefe].nome) + ' está todo colado! Vamos para a próxima zona!', true);
      fase = 'passa'; faseT = 0;
    } else {
      banner('💎 Agora o cristal brilhante!', 2600);
      diz('O Homem-Aranha está colado! Agora vamos buscar o cristal brilhante da Torre!', true);
      fase = 'cristal'; faseT = 0;
    }
  }

  function roubaCristal() {
    fase = 'festa'; faseT = 0;
    estrelas(10);
    sfx('tada'); sfx('suit');
    banner('🎉 Festa no esconderijo!', 3000);
    diz('Temos o cristal brilhante! Festa no esconderijo! E os heróis também vêm jogar à bola!', true);
    for (const e of ents) e.colado = 0;
  }

  /* =====================================================================
     O ESGOTO (entra-se por uma tampa da rua; sai-se pela escada, mais à frente)
     ===================================================================== */
  function tampaPerto() {
    if (noEsgoto || fase !== 'joga' || arena || !vn.noChao || vn.plat || vn.y < -2 || vn.come || vn.esconde > 0) return null;
    for (const b of bueiros) if (Math.abs(vn.x - b) < 55) return b;
    return null;
  }
  function pertoEscada() { return noEsgoto && !!esg && Math.abs(vn.x - esg.escadaX) < 90 && !vn.plat; }

  function entraEsgoto(b) {
    vn.cai = { t: 0, x: b };
    vn.x = b; vn.vx = 0; vn.vy = 0; vn.chic = []; vn.invest = 0; vn.tent = null; vn.trepa = false;
    sfx('tampa');
    texto('Para o esgoto!', b, -200 * vk(), '#ffffff');
  }

  function trocaParaEsgoto(bx) {
    // a tampa por onde se volta: mais à frente, mas antes da próxima luta
    const nO = Z().ondas.length, i = ondaI + 1;
    const prox = i <= nO ? (i < nO ? ondasX[i] : chefeX) - 220 : LEN - 100;
    let saida = Math.min(bx + 700, prox - 260);
    if (saida < bx + 150) saida = bx;
    let junto = null;
    for (const b of bueiros) if (Math.abs(b - saida) < 80) junto = b;
    if (junto !== null) saida = junto; else bueiros.push(saida);
    ruaGuardada = { ents: ents, tiros: tiros, ondasCh: ondasCh, trovoes: trovoes, predios: predios, LEN: LEN, bueiros: bueiros, saida: saida };
    esg = esgotos[zona] || (esgotos[zona] = geraEsgoto());
    ents = esg.ents; tiros = []; ondasCh = []; trovoes = []; predios = esg.plats; LEN = esg.len; bueiros = [];
    noEsgoto = true;
    vn.x = esg.entradaX; vn.y = -340; vn.vy = 80; vn.vx = 0; vn.noChao = false; vn.plat = null; vn.inv = Math.max(vn.inv, 1.2);
    camX = 0;
    ajud.forEach(function (a, k) { a.x = vn.x - 70 - k * 45; a.y = -300 - k * 40; a.vy = 0; a.noChao = false; });
    stats.esgotos++;
    pilotoEsg[zona] = true;
    sfx('splash');
    banner('🕳️ O Esgoto!', 2200);
    diz(esg.visitas++ ? 'Outra vez no esgoto!' : 'Caímos no esgoto! Há tesouros e um mauzão! Prende-o com gosma para ficar com o poder dele e abrir o túnel secreto!', true);
  }

  function geraEsgoto() {
    const len = DIF.ESG_LEN + DIF.TUNEL_EXTRA, id = MAU_DA_ZONA[zona % MAU_DA_ZONA.length];
    const plats = [{ x0: 420, x1: 640, topo: -200 }, { x0: 860, x1: 1060, topo: -245 }, { x0: 1560, x1: 1780, topo: -215 }];
    plats.forEach(function (p, i) { p.n = zona * 7 + i; p.esgoto = true; });
    const itens = [];
    for (const x of [300, 380, 720, 790, 1150, 1330, 1450, 1880]) itens.push({ tipo: 'moeda', x: x, y: -40 });
    for (const p of plats) for (const f of [0.3, 0.7]) itens.push({ tipo: 'moeda', x: lerp(p.x0, p.x1, f), y: p.topo - 40 });
    itens.push({ tipo: 'gosma', x: 960, y: plats[1].topo - 50 });
    itens.push({ tipo: 'gosma', x: 1400, y: -50 });
    itens.push({ tipo: 'coracao', x: 1700, y: -50 });
    const objs = ['pato', 'bici', 'coroa'];
    itens.push({ tipo: objs[zona % 3], x: 560, y: -50 });
    itens.push({ tipo: objs[(zona + 1) % 3], x: 1670, y: plats[2].topo - 50 });
    const ratos = [];
    for (let i = 0; i < 4; i++) ratos.push({ x: 250 + i * 430, dir: i % 2 ? -1 : 1, v: rnd(45, 85), t: Math.random() * 5, falaT: 0 });
    const mau = nasceMauzao(id, 1250);
    return { len: len, plats: plats, itens: itens, ratos: ratos, ents: [mau], mau: mau, id: id, escadaX: DIF.ESG_LEN - 140, tunelX: len - 110, grelhas: [760, 1500, 2230], entradaX: 170, visitas: 0 };
  }

  function nasceMauzao(id, x) {
    const H = MAUS[id];
    return { id: nId++, tipo: 'heroi', vivo: true, H: H, hid: id, chefe: false, mauzao: true, acordado: false, bom: false, bomT: 0, onda: -1, k: H.k,
      x: x, y: H.voa ? -H.altura : 0, vx: 0, vy: 0, dir: -1, noChao: !H.voa, passo: 0, t: Math.random() * 5,
      gosma: 0, need: DIF.MAU_NEED[id] * forte(), colado: 0, soltaT: Infinity, ultHit: 9,
      estado: 'anda', et: 0, atk: null, atkCd: 1.2, alvo: null, acertou: false,
      tonto: 0, confuso: 0, confDir: 1, bolha: 0, lento: 0, esqCd: 0, esqY: 0, entra: 0, balao: null, sacudiu: false, pele: null };
  }
  function acordaMauzao(e) {
    e.acordado = true; e.atkCd = 1.0;
    banner('😈 ' + cap(e.H.nome) + '!', 2200);
    diz(MAU_FALA[e.hid], true);
    sfx('roar');
    e.balao = { txt: 'Quem está no meu esgoto?!', t: 2 };
  }
  function prendeMauzao(e) {
    e.bomT = 1.6; abana(0.3); estrelas(5); stats.poderes++;
    const novo = !tem(e.hid);
    if (novo) poderes.push(e.hid);
    const P = PODERES[e.hid], ec = eCentro(e);
    e.balao = { txt: 'Está bem, Venom! Estou preso!', t: 2 };
    texto('PRESO!', ec.x, ec.y - 110, '#ffffff');
    banner(P.icone + (novo ? ' Novo poder: ' + P.nome + '!' : ' ' + cap(e.H.nome) + ' está preso!'), 2600);
    diz(novo ? P.fala : cap(e.H.nome) + ' está preso outra vez! Já temos o poder dele!', true);
    sfx('tada');
  }
  function ficaBonzinho(e) {
    e.bom = true;
    e.balao = { txt: 'Agora sou bonzinho! Adeus! 👋', t: 2.4 };
    sfx('star');
    const ec = eCentro(e);
    for (let i = 0; i < 8; i++) parts.push({ tipo: 'brilho', x: ec.x + rnd(-40, 40), y: ec.y + rnd(-50, 50), vx: rnd(-60, 60), vy: rnd(-120, -20), r: rnd(5, 9), t: 0, life: 0.9, cor: '#ffd166', grav: 0 });
  }

  /* ---------- o túnel secreto: escondidos dos polícias, por baixo da cidade até ao fim ---------- */
  function tunelAberto() { return noEsgoto && !!esg && !!esg.mau.colado; }
  function entraTunel() {
    vn.tunel = { t: 0 }; vn.chic = []; vn.invest = 0; vn.tent = null; vn.trepa = false; vn.plat = null;
    sfx('whoosh');
    texto('Para o túnel secreto! 🤫', vn.x, -220 * vk(), '#ffffff');
    diz(zona < ZONAS.length - 1 ? 'Shhh! Pelo túnel secreto ninguém nos vê!' : 'Shhh! Este túnel vai dar ao cristal!', true);
  }
  function passaTunel() {
    stats.tuneis = (stats.tuneis || 0) + 1;
    estrelas(3);
    if (zona >= ZONAS.length - 1) {
      // o último túnel sai mesmo ao pé do cristal brilhante da Torre
      saiEsgoto();
      for (const e of ents) if (e.vivo && !e.colado) e.colado = Infinity;
      vn.x = cristalX - 300; vn.vy = -900;
      vn.tampa = { x: vn.x, t: 1.2 }; bueiros.push(vn.x);
      camX = clamp(vn.x - vw() * 0.42, 0, Math.max(0, LEN - vw()));
      ajud.forEach(function (a, k) { a.x = vn.x - 80 - k * 45; });
      aliados.forEach(function (a, k) { a.x = vn.x - 90 - k * 70; });
      fase = 'cristal'; faseT = 0;
      banner('🤫 Ninguém nos viu! 💎', 2600);
      diz('Ninguém nos viu! Saímos mesmo ao pé do cristal brilhante! Vamos buscá-lo!', true);
      return;
    }
    // vamos para a zona seguinte sempre por baixo do chão (os polícias lá em cima não nos veem)
    comecaZona(zona + 1);
    trocaParaEsgoto(bueiros[0]);
    vn.x = 90; vn.y = 0; vn.vy = 0; vn.noChao = true;
    ajud.forEach(function (a, k) { a.x = vn.x - 60 - k * 45; a.y = 0; a.noChao = true; });
    banner('🤫 ' + Z().icone + ' ' + Z().nome + ' (no esgoto)', 2600);
    diz('Ninguém nos viu! Estamos por baixo ' + (Z().torre ? 'da Torre' : 'da zona nova') + '! Há outro mauzão!', true);
  }

  function comecaSubir() {
    vn.sobe = { t: 0 };
    vn.x = esg.escadaX; vn.y = Math.min(vn.y, 0); vn.chic = []; vn.invest = 0; vn.tent = null;
    sfx('hop');
    texto('Para a rua!', vn.x, vn.y - 200 * vk(), '#ffffff');
  }
  function saiEsgoto() {
    const r = ruaGuardada;
    ents = r.ents; tiros = []; ondasCh = []; trovoes = []; predios = r.predios; LEN = r.LEN; bueiros = r.bueiros;
    noEsgoto = false; ruaGuardada = null;
    vn.x = r.saida; vn.y = 0; vn.vy = -1000; vn.noChao = false; vn.plat = null; vn.inv = Math.max(vn.inv, 1.2);
    vn.tampa = { x: r.saida, t: 1.2 };
    camX = clamp(vn.x - vw() * 0.42, 0, Math.max(0, LEN - vw()));
    ajud.forEach(function (a, k) { a.x = vn.x - 80 - k * 45; a.y = 0; a.vy = -500; a.noChao = false; });
    aliados.forEach(function (a, k) { a.x = vn.x - 90 - k * 70; });
    sfx('tampa'); sfx('boing');
    for (let i = 0; i < 10; i++) gotas(vn.x, 0, 1);
    texto('Voltei à rua!', vn.x, -230, '#ffffff');
    diz('Voltámos à rua! Vamos!', true);
  }

  function atualizaEsgoto(dt) {
    for (const r of esg.ratos) {
      r.t += dt; r.falaT -= dt;
      r.x += r.dir * r.v * dt;
      if (r.x < 120) r.dir = 1; else if (r.x > LEN - 260) r.dir = -1;
      else if (Math.random() < dt * 0.2) r.dir = -r.dir;
      if (r.falaT <= 0 && Math.abs(r.x - vn.x) < 110) { r.falaT = 4; texto('Quii! 🐭', r.x, -60, '#ffffff'); sfx('guincho'); }
    }
    if (vn.esconde > 0) return;
    const k = vk();
    for (const it of esg.itens) {
      if (it.apanhado) continue;
      if (Math.abs(it.x - vn.x) < 40 * k && it.y > vn.y - 140 * k && it.y < vn.y + 30) apanha(it);
    }
  }
  function apanha(it) {
    it.apanhado = true; stats.tesouros++;
    const gm = gosmaMax();
    if (it.tipo === 'moeda') { estrelas(1); sfx('star'); texto('+1 ⭐', it.x, it.y - 30, '#ffd166'); }
    else if (it.tipo === 'gosma') { vn.gosma = Math.min(gm, vn.gosma + 3); sfx('splash'); texto('Gosma extra! 🖤', it.x, it.y - 30, '#ffffff'); }
    else if (it.tipo === 'coracao') { vn.gosma = gm; vn.inv = Math.max(vn.inv, 1.5); sfx('heart'); texto('❤️ Cheio de gosma!', it.x, it.y - 30, '#ffffff'); }
    else {
      const T = TESOUROS[it.tipo];
      estrelas(3); sfx(T.som); sfx('tada');
      texto('Encontrei ' + T.nome + '!', it.x, it.y - 40, '#ffd166');
      diz('Encontrei ' + T.nome + '!', true);
    }
    for (let i = 0; i < 6; i++) parts.push({ tipo: 'brilho', x: it.x + rnd(-15, 15), y: it.y + rnd(-15, 15), vx: rnd(-80, 80), vy: rnd(-160, -40), r: rnd(4, 7), t: 0, life: 0.7, cor: '#ffd166', grav: 0 });
  }

  /* =====================================================================
     OS BONS (heróis, polícias e carros)
     ===================================================================== */
  function cola(e, q, semEsquiva) {
    if (!e.vivo) return;
    if (e.colado) { if (e.colado !== Infinity) e.colado = Math.max(e.colado, e.soltaT); return; }
    e.gosma += q; e.ultHit = 0;
    if (e.lento <= 0 && e.tipo !== 'carro') e.lento = 0.5;
    if (e.chefe && !e.sacudiu && e.gosma >= e.need * DIF.CHEFE_SACODE && e.gosma < e.need) {
      e.sacudiu = true; e.gosma = e.need * DIF.CHEFE_SACODE_FICA;
      texto('Sacudi a gosma!', e.x, e.y - 170 * e.k, '#ffd166');
      sfx('whoosh');
      const ec = eCentro(e);
      for (let i = 0; i < 12; i++) gotas(ec.x, ec.y, 1);
      e.estado = 'recupera'; e.et = 0.3; e.atkCd = 0.2;
      return;
    }
    if (e.gosma >= e.need) colaTodo(e);
  }

  function colaTodo(e) {
    e.gosma = e.need;
    e.colado = (e.tipo === 'carro' || e.chefe) ? Infinity : e.soltaT;
    e.estado = 'colado'; e.atk = null; e.vx = 0; e.tonto = 0; e.confuso = 0; e.bolha = 0;
    stats.colados++;
    vn.gosma = Math.min(gosmaMax(), vn.gosma + DIF.GOSMA_POR_COLADO);
    sfx('splash');
    if (e.mauzao) { prendeMauzao(e); return; }
    const ec = eCentro(e);
    for (let i = 0; i < 10; i++) gotas(ec.x, ec.y, 1);
    estrelas(e.chefe ? 5 : (e.tipo === 'heroi' && e.hid !== 'policia' ? 2 : 1));
    texto('Colado!', ec.x, ec.y - 90, '#ffffff');
    e.balao = { txt: e.tipo === 'carro' ? escolhe(GRITOS_CARRO) : (e.hid === 'policia' ? escolhe(GRITOS_POL) : escolhe(GRITOS)), t: 2.2 };
    if (e.chefe) { e.balao.txt = e.hid === 'aranha' ? 'Está bem, Venom, ganhaste!' : 'Larga-me, Venom!'; abana(0.4); }
    if (e.tipo === 'heroi' && e.hid !== 'policia') diz(e.chefe ? e.balao.txt : cap(e.H.nome) + (e.H.fem ? ' está colada!' : ' está colado!'));
  }

  function solta(e) {
    e.colado = 0; e.gosma = 0; e.estado = 'recupera'; e.et = 0.5; e.atkCd = rnd(0.6, 1.2); e.ultHit = 9;
    stats.soltos++;
    sfx('pop');
    const ec = eCentro(e);
    for (let i = 0; i < 9; i++) gotas(ec.x, ec.y, 1);
    texto('Soltei-me!', ec.x, ec.y - 90, '#ffd166');
    if (e.H.voa) e.vy = -200;
    else { e.vy = -520; e.noChao = false; }
  }

  function balaoTempo(e, dt) {
    if (e.balao) { e.balao.t -= dt; if (e.balao.t <= 0) e.balao = null; }
    else if (e.bom) { if (Math.random() < dt / 5) e.balao = { txt: escolhe(AMIGOS_FALA), t: 1.8 }; }
    else if (e.colado && !e.comido && Math.random() < dt / 6) {
      e.balao = { txt: e.tipo === 'carro' ? escolhe(GRITOS_CARRO) : (e.hid === 'policia' ? escolhe(GRITOS_POL) : escolhe(GRITOS)), t: 1.8 };
    }
  }

  function atacantes() {
    let n = 0;
    for (const e of ents) if (e.vivo && !e.colado && (e.estado === 'prepara' || e.estado === 'dash' || e.estado === 'salto')) n++;
    return n;
  }

  function atualizaEnt(e, dt) {
    if (!e.vivo) return;
    e.t += dt; e.ultHit += dt;
    balaoTempo(e, dt);
    if (e.comido) return;   // o tentáculo está a puxá-lo
    if (e.tipo === 'carro') return atualizaCarro(e, dt);
    e.atkCd -= dt; e.esqCd -= dt;
    e.tonto = Math.max(0, e.tonto - dt); e.confuso = Math.max(0, e.confuso - dt); e.lento = Math.max(0, e.lento - dt);
    e.entra = Math.max(0, e.entra - dt);
    if (!e.colado && e.ultHit > (e.chefe ? 1 : DIF.SECA_APOS)) e.gosma = Math.max(0, e.gosma - (e.chefe ? DIF.CHEFE_SECA : DIF.SECA) * dt);

    if (e.colado) {
      if (e.colado !== Infinity) { e.colado -= dt; if (e.colado <= 0) solta(e); }
      if (e.mauzao && !e.bom) { e.bomT -= dt; if (e.bomT <= 0) ficaBonzinho(e); }
      e.vx *= Math.pow(0.01, dt);
      fisica(e, dt, true);
      return;
    }
    if (e.mauzao && !e.acordado) {
      // o mauzão está à espera no esconderijo dele, no esgoto
      if (Math.abs(vn.x - e.x) < 650 && vn.esconde <= 0) acordaMauzao(e);
      else { e.vx *= Math.pow(0.05, dt); fisica(e, dt); return; }
    }
    if (e.bolha > 0) {
      e.bolha -= dt; e.vx *= Math.pow(0.05, dt);
      e.y = lerp(e.y, -110, Math.min(1, dt * 2)); e.vy = 0; e.noChao = false;
      if (e.bolha <= 0) { sfx('pop'); e.bolha = 0; }
      e.x = clamp(e.x + e.vx * dt, arenaX0(e), arenaX1(e));
      return;
    }
    const vel = e.H.vel * (1 + (ronda - 1) * DIF.RONDA_MAIS) * (e.lento > 0 ? 0.55 : 1) * (1 - 0.35 * e.gosma / e.need);
    if (e.tonto > 0) { e.vx *= Math.pow(0.02, dt); fisica(e, dt); return; }
    if (e.confuso > 0) {
      if (Math.random() < dt * 1.2) e.confDir = -e.confDir;
      e.vx = lerp(e.vx, e.confDir * vel * 0.45, Math.min(1, dt * 5)); e.dir = sgn(e.vx);
      if (e.estado !== 'anda') { e.estado = 'anda'; }
      fisica(e, dt); return;
    }

    const alvoVn = vn.esconde <= 0;
    switch (e.estado) {
      case 'anda': {
        const dx = vn.x - e.x, ad = Math.abs(dx);
        let want;
        if (!alvoVn) want = Math.sin(e.t * 0.7 + e.id) * 0.4;
        else if (ad > e.H.dist[1]) want = sgn(dx);
        else if (ad < e.H.dist[0]) want = -sgn(dx);
        else want = Math.sin(e.t * 1.3 + e.id * 2) * 0.35;
        e.vx = lerp(e.vx, want * vel, Math.min(1, dt * 6));
        e.dir = alvoVn ? sgn(dx) : sgn(e.vx);
        if (e.H.saltita && e.noChao && Math.random() < e.H.saltita * dt) { e.vy = -760; e.noChao = false; }
        const lim = DIF.JUNTOS[zona] + (ronda > 1 ? 1 : 0);
        if (alvoVn && e.atkCd <= 0 && e.entra <= 0 && gapT <= 0 && (e.chefe || atacantes() < lim) && ad < 760 && (e.noChao || e.H.voa)) {
          e.estado = 'prepara'; e.et = DIF.AVISO * (e.chefe ? 0.85 : 1) / Math.sqrt(forte());
          e.atk = escolhe(e.H.ataques); e.acertou = false;
          e.alvo = null;
          if (aliados.length && Math.random() < DIF.ALIADO_ALVO_P && ['teia', 'raio', 'rede', 'escudo', 'martelo'].indexOf(e.atk) >= 0) {
            const a = escolhe(aliados);
            if (Math.abs(a.x - e.x) < 650) e.alvo = a;
          }
          gapT = DIF.ATAQUE_GAP;
        }
        esquiva(e);
        break;
      }
      case 'prepara':
        e.vx *= Math.pow(0.01, dt);
        e.dir = sgn((e.alvo ? e.alvo.x : vn.x) - e.x);
        e.et -= dt;
        if (!alvoVn && !e.alvo) { e.estado = 'anda'; e.atkCd = 1; break; }
        if (e.et <= 0) lanca(e);
        break;
      case 'dash': {
        e.et -= dt;
        e.vx = e.dvx; if (e.H.voa) e.vy = e.dvy;
        if (!e.acertou && alvoVn && !vn.desliza) {   // a deslizar, a investida passa por cima
          const c = vnCentro();
          if (dentro(caixa(e), c.x, c.y, 30 * vk())) { e.acertou = true; acertaVenom(DIF.DANO[e.atk], e.x, null); }
        }
        if (e.et <= 0) { e.estado = 'recupera'; e.et = DIF.RECUPERA; e.vx *= 0.3; }
        break;
      }
      case 'salto': {
        if (e.atk === 'balanca' && !e.acertou && alvoVn && !vn.desliza) {
          const c = vnCentro();
          if (dentro(caixa(e), c.x, c.y, 26 * vk())) { e.acertou = true; acertaVenom(DIF.DANO.balanca, e.x, null); }
        }
        if (e.noChao && e.t - e.saltoT0 > 0.15) {
          if (e.atk === 'salto') {
            sfx('smash'); abana(0.3);
            for (const d of [-1, 1]) ondasCh.push({ x: e.x + d * 40, dir: d, v: DIF.ONDA_V, life: 1.6, t: 0, h: 34 * e.k / 1.3 });
            const c = vnCentro();
            if (Math.abs(c.x - e.x) < 90 * e.k && vn.y > -60) acertaVenom(DIF.DANO.salto, e.x, null);
          }
          e.estado = 'recupera'; e.et = DIF.RECUPERA; e.vx = 0;
        }
        break;
      }
      case 'recupera':
        e.vx *= Math.pow(0.05, dt);
        e.et -= dt;
        if (e.et <= 0) { e.estado = 'anda'; e.atkCd = rnd(e.H.cd[0], e.H.cd[1]) * DIF.CD_MULT * (e.chefe ? DIF.CHEFE_CD : 1) / Math.sqrt(forte()); }
        esquiva(e);
        break;
      default: e.estado = 'anda';
    }
    fisica(e, dt);
  }

  function arenaX0(e) { return arena && e.onda === arena.i ? arena.x0 + 20 : -1e9; }
  function arenaX1(e) { return arena && e.onda === arena.i ? arena.x1 - 20 : 1e9; }

  function fisica(e, dt, colado) {
    const voa = e.H && e.H.voa && !colado && e.estado !== 'salto';
    if (voa && e.estado !== 'dash') {
      e.esqY *= Math.pow(0.2, dt);
      const ay = -(e.H.altura * (e.chefe ? 1.05 : 1)) + Math.sin(e.t * 1.5 + e.id) * 25 + e.esqY;
      e.y = lerp(e.y, ay, Math.min(1, dt * 2.6)); e.vy = 0; e.noChao = false;
    } else if (voa) {
      e.y = Math.min(-30, e.y + e.vy * dt);
    } else {
      if (!e.noChao || e.y < 0) {
        e.vy += (colado && e.H && e.H.voa ? 900 : 2000) * dt;
        e.y += e.vy * dt;
        if (e.y >= 0) {
          if (!e.noChao && e.vy > 600) { sfx('kick'); for (let i = 0; i < 4; i++) parts.push({ tipo: 'po', x: e.x + rnd(-30, 30), y: -4, vx: rnd(-80, 80), vy: rnd(-90, -30), r: rnd(6, 11), t: 0, life: 0.6, cor: 'rgba(200,200,200,.7)', grav: 0 }); }
          e.y = 0; e.vy = 0; e.noChao = true;
        }
        else e.noChao = false;
      }
    }
    e.x += e.vx * dt;
    if (e.entra <= 0 || e.hid !== 'policia') e.x = clamp(e.x, arenaX0(e), arenaX1(e));
    if (noEsgoto) e.x = clamp(e.x, 80, LEN - 220);
    if (Math.abs(e.vx) > 20 && e.noChao) e.passo += dt * Math.abs(e.vx) / 30;
  }

  function esquiva(e) {
    if (e.esqCd > 0 || e.entra > 0) return;
    for (const p of tiros) {
      if (!p.nossa || p.tipo !== 'gosma' || p.visto[e.id]) continue;
      const ec = eCentro(e);
      const dx = ec.x - p.x;
      if (Math.abs(dx) > DIF.ESQUIVA_R || sgn(p.vx) !== sgn(dx) || Math.abs(ec.y - p.y) > 90 * e.k) continue;
      p.visto[e.id] = 1;
      if (Math.random() >= e.H.esquiva * (e.chefe ? 0.85 : 1) * Math.min(1.4, forte())) continue;
      e.esqCd = 0.55; stats.esquivas++;
      if (e.H.voa) e.esqY = (p.vy > 0 ? -1 : 1) * 130;
      else if (e.noChao) { e.vy = -740; e.noChao = false; }
      texto(escolhe(['Falhou!', 'Ah! Ah!', 'Quase!']), ec.x, ec.y - 90, '#ffd166');
      return;
    }
  }

  function lanca(e) {
    const k = e.k;
    const hx = e.x + e.dir * 22 * k, hy = e.y - 86 * k;
    const alvo = e.alvo;
    const tc = alvo ? { x: alvo.x, y: alvo.y - 60 * alvo.k } : vnCentro();
    const a = e.atk;
    stats.ataques++;
    sfx(a === 'teia' ? 'teia' : (a === 'raio' ? 'repulsor' : (a === 'escudo' ? 'escudo' : (a === 'rede' ? 'rede' : (a === 'faisca' ? 'zap' : 'whoosh')))));
    if (a === 'teia' || a === 'raio' || a === 'ferrao' || a === 'faisca') {
      const v = DIF.PROJ_V[a] * Math.sqrt(forte());
      const base = Math.atan2(tc.y - hy, tc.x - hx);
      const leque = e.chefe ? [-0.16, 0, 0.16] : (a === 'faisca' ? [-0.1, 0.1] : [0]);
      for (const d of leque) tiros.push({ id: nId++, tipo: a, x: hx, y: hy, vx: Math.cos(base + d) * v, vy: Math.sin(base + d) * v, r: a === 'teia' ? 12 : (a === 'ferrao' ? 11 : 9), t: 0, life: 1.6, dono: e, alvo: alvo, rot: 0 });
      e.estado = 'recupera'; e.et = DIF.RECUPERA;
    } else if (a === 'rede') {
      tiros.push(arco(hx, hy, tc.x, tc.y, 'rede', e, alvo, 900));
      e.estado = 'recupera'; e.et = DIF.RECUPERA;
    } else if (a === 'escudo' || a === 'martelo') {
      const v = DIF.PROJ_V[a] * Math.sqrt(forte());
      const ang = Math.atan2(tc.y - hy, tc.x - hx);
      tiros.push({ id: nId++, tipo: a, x: hx, y: hy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 18, t: 0, life: 3.2, dono: e, alvo: alvo, volta: true, dist: 0,
        alcance: DIF.BUMERANGUE * (e.chefe ? 1.3 : 1), rot: 0, v: v });
      e.estado = 'recupera'; e.et = DIF.RECUPERA + 0.4;
    } else if (a === 'trovao') {
      sfx('trovao');
      const n = e.chefe ? 2 : 1;
      for (let i = 0; i < n; i++) trovoes.push({ x: vn.x + (i ? sgn(Math.random() - 0.5) * 160 : 0), t: 0, aviso: DIF.TROVAO_AVISO, feito: false });
      e.estado = 'recupera'; e.et = DIF.RECUPERA + 0.3;
    } else if (a === 'smash') {
      sfx('smash'); abana(0.25);
      const dirs = e.chefe ? [-1, 1] : [e.dir];
      for (const d of dirs) ondasCh.push({ x: e.x + d * 40 * k, dir: d, v: DIF.ONDA_V * Math.sqrt(forte()), life: 1.8, t: 0, h: 34 });
      e.estado = 'recupera'; e.et = DIF.RECUPERA + 0.2;
    } else if (a === 'garras' || a === 'investida' || a === 'mergulho') {
      const ang = Math.atan2((a === 'mergulho' ? tc.y : e.y) - (a === 'mergulho' ? e.y - 60 * k : e.y), tc.x - e.x);
      const v = DIF.DASH_V * Math.sqrt(forte());
      e.dvx = Math.cos(ang) * v; e.dvy = a === 'mergulho' ? Math.sin(ang) * v : 0;
      if (a !== 'mergulho') e.dvx = sgn(tc.x - e.x) * v;
      if (a === 'garras' && e.noChao) { e.vy = -330; e.noChao = false; }
      e.estado = 'dash'; e.et = DIF.DASH_T * (a === 'mergulho' ? 1.3 : 1);
    } else if (a === 'salto' || a === 'balanca') {
      const T = DIF.SALTO_T;
      const tx = clamp(vn.x, arenaX0(e), arenaX1(e));
      e.vx = (tx - e.x) / T; e.vy = -0.5 * 2000 * T; e.noChao = false; e.y = Math.min(e.y, -1);
      e.saltoT0 = e.t;
      e.ancora = { x: (e.x + tx) / 2, y: -640 };
      e.estado = 'salto';
    }
  }

  function arco(x, y, tx, ty, tipo, dono, alvo, g) {
    const dx = tx - x;
    const T = clamp(Math.abs(dx) / 520, 0.5, 1.2);
    return { id: nId++, tipo: tipo, x: x, y: y, vx: dx / T, vy: (ty - y - 0.5 * g * T * T) / T, grav: g, r: tipo === 'abobora' ? 13 : 20, t: 0, life: 2.4, dono: dono, alvo: alvo, rot: 0, nossa: tipo === 'abobora' };
  }

  function atualizaCarro(e, dt) {
    if (e.colado) { e.vx = 0; return; }
    e.tonto = Math.max(0, e.tonto - dt); e.confuso = Math.max(0, e.confuso - dt); e.bolha = 0;
    if (!e.colado && e.ultHit > DIF.SECA_APOS) e.gosma = Math.max(0, e.gosma - DIF.SECA * 0.6 * dt);
    if (e.estado === 'chega') {
      const d = e.paraX - e.x;
      e.vx = sgn(d) * DIF.CARRO_V;
      e.x += e.vx * dt;
      if (Math.abs(d) < DIF.CARRO_V * dt + 2) { e.x = e.paraX; e.vx = 0; e.estado = 'para'; e.et = 0.7; sfx('door'); }
      return;
    }
    e.vx = 0;
    if (e.estado === 'para') {
      e.et -= dt;
      if (e.et <= 0) {
        if (!e.saiu) {
          e.saiu = true;
          for (let i = 0; i < DIF.CARRO_POLICIAS; i++) {
            nasce({ tipo: 'policia', lado: -e.dir, x: e.x + e.dir * (20 + i * 40), y: 0, doCarro: true });
            const p = ents[ents.length - 1]; p.onda = e.onda; p.noChao = true; p.entra = 0.4; p.vx = e.dir * 180;
          }
          sfx('door');
        }
        e.estado = 'rede';
      }
      return;
    }
    if (e.tonto > 0 || e.confuso > 0) return;
    e.atkCd -= dt;
    if (e.atkCd <= 0 && vn.esconde <= 0 && gapT <= 0) {
      e.atkCd = rnd(DIF.CARRO_REDE_CD[0], DIF.CARRO_REDE_CD[1]) / Math.sqrt(forte());
      gapT = DIF.ATAQUE_GAP;
      const c = vnCentro();
      const p = arco(e.x, e.y - 80, c.x, c.y, 'rede', e, null, 900);
      p.grande = true; p.r = 28;
      tiros.push(p);
      sfx('rede');
      stats.ataques++;
    }
  }

  /* =====================================================================
     OS NOSSOS AMIGOS MAUS
     ===================================================================== */
  function atualizaAliados(dt) {
    for (let i = 0; i < aliados.length; i++) {
      const a = aliados[i], A = a.A;
      a.t += dt; a.cd -= dt; a.tonto = Math.max(0, a.tonto - dt); a.tiroT = Math.max(0, a.tiroT - dt);
      const festa = fase === 'passa';
      if (a.estado === 'empurra' && a.alvo && !festa) {
        a.et -= dt;
        const b = a.alvo;
        const dx = b.x - a.x;
        a.vx = sgn(dx) * DIF.EMPURRA_V * 1.4; a.dir = sgn(dx);
        if (Math.abs(dx) < 50 * a.k || a.et <= 0 || !b.vivo || b.colado) {
          if (Math.abs(dx) < 60 * a.k && b.vivo && !b.colado) {
            sfx('smash'); abana(0.15);
            if (b.tipo !== 'carro') { b.vx = sgn(dx) * DIF.EMPURRA_V; b.tonto = DIF.EMPURRA_TONTO; if (b.estado === 'prepara') b.estado = 'anda'; if (b.noChao) { b.vy = -380; b.noChao = false; } }
            else b.tonto = DIF.EMPURRA_TONTO;
            cola(b, DIF.EMPURRA_GOSMA);
            texto('Empurrão!', b.x, b.y - 150, '#c77dff');
          }
          a.estado = 'segue'; a.alvo = null; a.cd = rnd(A.cd[0], A.cd[1]) * DIF.ALIADO_CD;
        }
      } else {
        const slotX = vn.x - vn.dir * A.off;
        const dx = slotX - a.x;
        if (Math.abs(dx) > 1100) { a.x = slotX; puff(a.x, a.y - 60); }
        const vel = Math.abs(dx) > 60 ? 380 : 0;
        a.vx = a.tonto > 0 ? 0 : lerp(a.vx, sgn(dx) * vel * Math.min(1, Math.abs(dx) / 120), Math.min(1, dt * 5));
        if (a.tiroT <= 0) a.dir = Math.abs(a.vx) > 30 ? sgn(a.vx) : vn.dir;
      }
      a.x += a.vx * dt;
      if (arena) a.x = clamp(a.x, arena.x0 + 20, arena.x1 - 20);
      if (A.voa) a.y = lerp(a.y, -A.altura + Math.sin(a.t * 1.7) * 22, Math.min(1, dt * 3));
      else { a.y = 0; if (Math.abs(a.vx) > 20) a.passo += dt * Math.abs(a.vx) / 30; }
      if (festa || a.tonto > 0 || a.estado === 'empurra' || !arena || a.cd > 0 || vn.esconde > 0) continue;
      // escolher um bom para ajudar
      let best = null, bs = Infinity;
      for (const e of ents) {
        if (!e.vivo || e.colado || e.entra > 0) continue;
        const d = Math.abs(e.x - a.x) + Math.random() * 120;
        if (d < A.alcance && d < bs) { bs = d; best = e; }
      }
      if (!best) { a.cd = 0.4; continue; }
      a.dir = sgn(best.x - a.x); a.tiroT = 0.4;
      a.cd = rnd(A.cd[0], A.cd[1]) * DIF.ALIADO_CD;
      const k = a.k, hx = a.x + a.dir * 22 * k, hy = a.y - 86 * k;
      const bc = eCentro(best);
      if (A.tiro === 'empurra') { a.estado = 'empurra'; a.alvo = best; a.et = 1.1; sfx('whoosh'); continue; }
      if (A.tiro === 'abobora') { tiros.push(arco(hx, a.y - 40, bc.x, bc.y, 'abobora', a, best, 1100)); sfx('hop'); continue; }
      const v = A.tiro === 'laser' ? 950 : (A.tiro === 'cubo' ? 620 : 540);
      const ang = Math.atan2(bc.y - hy, bc.x - hx);
      tiros.push({ id: nId++, nossa: true, tipo: A.tiro, x: hx, y: hy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 12, t: 0, life: 1.4, dono: a, alvoE: best, visto: {}, rot: 0 });
      sfx(A.tiro === 'laser' ? 'zap' : (A.tiro === 'magia' ? 'star' : 'beep'));
    }
  }

  function efeitoAliado(p, e) {
    stats.efeitosAliados++;
    const ec = eCentro(e);
    if (p.tipo === 'magia') { e.confuso = DIF.MAGIA_T; e.confDir = -sgn(vn.x - e.x); if (e.estado === 'prepara') e.estado = 'anda'; texto('Confuso!', ec.x, ec.y - 100, '#95d5b2'); }
    else if (p.tipo === 'laser') { e.tonto = DIF.LASER_TONTO; if (e.estado === 'prepara') e.estado = 'anda'; texto('Tonto!', ec.x, ec.y - 100, '#ff8fa3'); }
    else if (p.tipo === 'cubo') {
      if (e.tipo === 'carro') e.tonto = DIF.BOLHA_T;
      else { e.bolha = DIF.BOLHA_T; if (e.estado !== 'anda') e.estado = 'anda'; }
      texto('Bolha!', ec.x, ec.y - 100, '#90e0ef');
    }
    for (let i = 0; i < 5; i++) parts.push({ tipo: 'brilho', x: ec.x + rnd(-20, 20), y: ec.y + rnd(-30, 30), vx: rnd(-60, 60), vy: rnd(-120, -20), r: rnd(4, 8), t: 0, life: 0.7,
      cor: p.tipo === 'magia' ? '#52b788' : (p.tipo === 'laser' ? '#ff2d2d' : '#4cc9f0'), grav: 0 });
  }

  function rebentaAbobora(p) {
    p.morto = true;
    sfx('balao');
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * TAU, v = rnd(120, 360);
      parts.push({ tipo: 'confete', x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rnd(3, 6), t: 0, life: rnd(0.8, 1.4), cor: escolhe(['#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#f77f00']), grav: 500, rot: Math.random() * 6 });
    }
    for (const e of ents) {
      if (!e.vivo || e.colado || e.entra > 0) continue;
      const ec = eCentro(e);
      if (Math.hypot(ec.x - p.x, ec.y - p.y) < DIF.ABOBORA_R + 30 * eK(e)) { cola(e, DIF.ABOBORA_GOSMA); e.lento = 2; }
    }
  }

  /* =====================================================================
     OS TIROS
     ===================================================================== */
  function atualizaTiros(dt) {
    const vc = vnCentro(), vkk = vk();
    for (const p of tiros) {
      if (p.morto) continue;
      p.t += dt; p.rot += dt * (p.tipo === 'escudo' || p.tipo === 'martelo' ? 14 : 4);
      if (p.grav) p.vy += p.grav * dt;
      if (p.volta) {
        p.dist += Math.hypot(p.vx, p.vy) * dt;
        if (!p.voltando && p.dist > p.alcance) p.voltando = true;
        if (p.voltando) {
          const d = p.dono;
          if (!d || !d.vivo || d.colado) { p.morto = true; gotas(p.x, p.y, 0.5); continue; }
          const dx = d.x - p.x, dy = (d.y - 80 * d.k) - p.y, m = Math.hypot(dx, dy) || 1;
          p.vx = lerp(p.vx, dx / m * p.v, Math.min(1, dt * 6)); p.vy = lerp(p.vy, dy / m * p.v, Math.min(1, dt * 6));
          if (m < 40) { p.morto = true; continue; }
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t > p.life) { p.morto = true; continue; }
      if (p.y > 6 && !p.volta) {
        if (p.tipo === 'abobora') rebentaAbobora(p);
        else { p.morto = true; if (p.tipo === 'gosma') gotas(p.x, 0, 0.6); }
        continue;
      }
      if (p.nossa) {
        // a gosma apanha as teias e as redes no ar
        if (p.tipo === 'gosma') {
          for (const q of tiros) {
            if (q.morto || q.nossa || q.tipo === 'raio') continue;
            if (Math.hypot(q.x - p.x, q.y - p.y) < p.r + q.r) {
              if (q.volta) { q.voltando = true; q.vx *= -0.4; q.vy *= -0.4; } else q.morto = true;
              p.morto = true; gotas(p.x, p.y, 0.8); texto('Apanhei!', p.x, p.y - 30, '#ffffff'); sfx('splash');
              break;
            }
          }
          if (p.morto) continue;
        }
        for (const e of ents) {
          if (!e.vivo || e.entra > 0 || e.comido) continue;
          if (e.colado && (p.alvoE !== e || e.colado === Infinity)) continue;
          if (p.tipo !== 'gosma' && p.tipo !== 'abobora' && e.colado) continue;
          const b = caixa(e);
          if (!dentro(b, p.x, p.y, p.r)) continue;
          if (p.tipo === 'abobora') { rebentaAbobora(p); break; }
          p.morto = true;
          if (p.tipo === 'gosma') {
            if (e.H && e.H.bloqueia && !e.colado && (e.estado === 'anda' || e.estado === 'prepara') && e.tonto <= 0 && e.confuso <= 0 && e.bolha <= 0 &&
                sgn(p.vx) === -e.dir && Math.random() < e.H.bloqueia) {
              sfx('escudo'); stats.bloqueios++;
              texto('Tim!', p.x, p.y - 30, '#ffd166');
              parts.push({ tipo: 'gota', x: p.x, y: p.y, vx: -p.vx * 0.3, vy: -300, r: 10, t: 0, life: 0.8, cor: '#141419', grav: 900 });
              break;
            }
            gotas(p.x, p.y, 0.7);
            cola(e, p.gosma);
          } else efeitoAliado(p, e);
          break;
        }
        continue;
      }
      // os tiros dos bons
      if (p.alvo) {
        const a = p.alvo;
        if (dentro({ x: a.x, y: a.y - 60 * a.k, hw: 24 * a.k, hh: 60 * a.k }, p.x, p.y, p.r)) {
          if (p.volta) p.voltando = true; else p.morto = true;
          if (a.tonto <= 0) { a.tonto = DIF.ALIADO_TONTO; sfx('boing'); texto(escolhe(['Ui!', 'Ai!', 'Ei!']), a.x, a.y - 170 * a.k, '#ffffff'); }
        }
        continue;
      }
      if (vn.esconde > 0 || p.acertou) continue;
      // a deslizar o Venom está baixinho: os tiros à altura do corpo passam por cima
      const hb = vn.desliza ? { x: vc.x, y: vn.y - 20 * vkk, hw: 36 * vkk, hh: 20 * vkk } : { x: vc.x, y: vc.y, hw: 28 * vkk, hh: 60 * vkk };
      if (dentro(hb, p.x, p.y, p.r * 0.8)) {
        const ok = acertaVenom(p.grande ? DIF.DANO.redeCarro : DIF.DANO[p.tipo], p.x - p.vx, p.tipo === 'teia' || p.tipo === 'rede' ? 'lento' : null);
        if (ok || vn.inv > 0) {
          if (p.volta) { p.voltando = true; p.acertou = true; } else p.morto = true;
          if (p.tipo === 'rede' && ok) { parts.push({ tipo: 'redeVn', x: 0, y: 0, t: 0, life: DIF.LENTO_T }); }
        }
      }
    }
    tiros = tiros.filter(function (p) { return !p.morto; });
  }

  function atualizaOndasCh(dt) {
    for (const o of ondasCh) {
      o.t += dt; o.x += o.dir * o.v * dt;
      if (o.t > o.life) o.morto = true;
      if (!o.morto && !o.acertou && vn.esconde <= 0 && vn.y > -o.h - 8 && Math.abs(vn.x - o.x) < 30) {
        if (acertaVenom(DIF.DANO.smash, o.x - o.dir * 50, null)) o.acertou = true;
      }
    }
    ondasCh = ondasCh.filter(function (o) { return !o.morto; });
  }
  function atualizaTrovoes(dt) {
    for (const tr of trovoes) {
      tr.t += dt;
      if (!tr.feito && tr.t >= tr.aviso) {
        tr.feito = true; abana(0.2); sfx('trovao');
        if (vn.esconde <= 0 && Math.abs(vn.x - tr.x) < 62) acertaVenom(DIF.DANO.trovao, tr.x, null);
      }
    }
    trovoes = trovoes.filter(function (tr) { return tr.t < tr.aviso + 0.35; });
  }

  function gotas(x, y, f) {
    const a = Math.random() * TAU, v = rnd(80, 260) * f;
    parts.push({ tipo: 'gota', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rnd(3, 7), t: 0, life: rnd(0.5, 0.9), cor: '#141419', grav: 900 });
  }
  function puff(x, y) {
    for (let i = 0; i < 8; i++) parts.push({ tipo: 'po', x: x + rnd(-25, 25), y: y + rnd(-30, 30), vx: rnd(-60, 60), vy: rnd(-60, 20), r: rnd(8, 14), t: 0, life: 0.6, cor: 'rgba(220,220,230,.8)', grav: 0 });
  }
  function atualizaParts(dt) {
    for (const p of parts) {
      p.t += dt;
      if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.grav) p.vy += p.grav * dt; }
      if (p.rot !== undefined) p.rot += dt * 8;
    }
    parts = parts.filter(function (p) { return p.t < p.life; });
    if (parts.length > 260) parts.splice(0, parts.length - 260);
  }

  /* =====================================================================
     O PILOTO AUTOMÁTICO (para medir; joga bem, como uma pessoa)
     ===================================================================== */
  function autopiloto(dt) {
    const inp = { ax: 0, salta: false, segura: false, fogo: false, super: false, desce: false, porta: false, desliza: false };
    PI.cad -= dt; PI.esquivaT -= dt;
    if (vn.esconde > 0 || vn.cai || vn.sobe || vn.tunel) return inp;
    const c = vnCentro();
    // 1) perigos: decide uma vez por perigo (com reação), às vezes falha
    let saltar = false, fugir = 0;
    function decide(chave) {
      let d = PI.vistos[chave];
      if (!d) d = PI.vistos[chave] = { vai: Math.random() < DIF.PILOTO_ESQUIVA, t: DIF.PILOTO_REACAO * rnd(0.6, 1.4) };
      d.t -= dt;
      return d.vai && d.t <= 0;
    }
    for (const p of tiros) {
      if (p.nossa || p.alvo) continue;
      const dx = c.x - p.x, dy = c.y - p.y;
      const vr = (p.vx * dx + p.vy * dy) / (Math.hypot(dx, dy) || 1);
      if (vr <= 0) continue;
      const tt = Math.hypot(dx, dy) / Math.max(200, vr);
      if (tt < 0.42 && decide('p' + p.id)) saltar = true;
    }
    for (const o of ondasCh) {
      const dx = vn.x - o.x;
      if (sgn(dx) === o.dir && Math.abs(dx) < 150 && decide('o' + o.t.toFixed(0) + o.dir + Math.round(o.life * 10))) saltar = true;
    }
    for (const tr of trovoes) if (!tr.feito && Math.abs(vn.x - tr.x) < 110 && decide('t' + tr.x.toFixed(0))) fugir = sgn(vn.x - tr.x) || 1;
    for (const e of ents) {
      if (e.colado || !e.vivo) continue;
      if ((e.estado === 'dash' || (e.estado === 'prepara' && (e.atk === 'garras' || e.atk === 'investida') && e.et < 0.2)) && Math.abs(e.x - vn.x) < 300 && decide('d' + e.id + '_' + Math.floor(e.t))) saltar = true;
      if (e.estado === 'salto' && e.atk === 'balanca' && Math.abs(e.x - vn.x) < 260 && decide('b' + e.id + '_' + Math.floor(e.saltoT0))) fugir = sgn(vn.x - e.x) || 1;
      if (e.estado === 'salto' && e.atk === 'salto' && Math.abs(e.x + e.vx * 0.3 - vn.x) < 200 && decide('s' + e.id + '_' + Math.floor(e.saltoT0))) fugir = sgn(vn.x - e.x) || 1;
    }
    if (saltar && vn.noChao) inp.salta = true;
    // 2) para onde ir
    const lista = alvos(false);
    let alvoX = null;
    if (fase === 'cristal') alvoX = cristalX;
    else if (!arena) alvoX = lista.length ? null : vn.x + 400;
    let alvo = null, bd = Infinity;
    for (const e of lista) { const d = Math.abs(e.x - vn.x) + (e.tipo === 'carro' ? 80 : 0); if (d < bd) { bd = d; alvo = e; } }
    if (alvoX === null && alvo) {
      const perto = alvo.tipo === 'carro' || alvo.hid === 'policia' || alvo.colado;
      const pouca = vn.gosma < 3.5;
      const longe = pouca ? 380 : (perto ? 90 : 280);
      const lado = sgn(vn.x - alvo.x) || 1;
      alvoX = alvo.x + lado * longe;
      if (arena && (alvoX < arena.x0 + 60 || alvoX > arena.x1 - 60)) alvoX = alvo.x - lado * longe;
    }
    // 2b) "comer" os polícias colados ou tontos que estão perto (quando não há bons livres ao pé)
    let pol = null;
    if (fase === 'joga' && !noEsgoto && !vn.come && (!alvo || Math.abs(alvo.x - vn.x) > 420)) {
      let pd = arena ? 420 : 650;
      for (const e of ents) {
        if (!e.vivo || e.comido || e.hid !== 'policia' || !(e.colado || e.tonto > 0)) continue;
        const d = Math.abs(e.x - vn.x);
        if (d < pd) { pd = d; pol = e; }
      }
      if (pol) {
        alvoX = pol.x - (sgn(pol.x - vn.x) || 1) * 70;
        if (policiaParaComer() && PI.cad <= 0) { PI.cad = DIF.PILOTO_CADENCIA + rnd(0.1, 0.3); inp.fogo = true; }
      }
    }
    // 2c) o esgoto: vai lá uma vez nas zonas marcadas (depois da primeira luta, por uma tampa antes da próxima)
    if (!pol && fase === 'joga' && !noEsgoto && !arena && ondaI >= 0 && DIF.PILOTO_ESGOTO.indexOf(zona) >= 0 && !pilotoEsg[zona] && !vn.come) {
      const nO = Z().ondas.length, i = ondaI + 1;
      const prox = i <= nO ? (i < nO ? ondasX[i] : chefeX) - 320 : LEN;
      let bb = null;
      for (const b of bueiros) if (b > vn.x - 150 && b < prox && (bb === null || Math.abs(b - vn.x) < Math.abs(bb - vn.x))) bb = b;
      if (bb !== null) {
        alvoX = bb;
        if (Math.abs(vn.x - bb) < 40 && vn.noChao && !vn.plat) inp.porta = true;
        if (vn.plat) inp.desce = true;
      }
    }
    if (pol && vn.plat) inp.desce = true;   // o polícia está lá em baixo: desce do telhado
    if (alvoX !== null) {
      const dx = alvoX - vn.x;
      inp.ax = Math.abs(dx) > (inp.porta ? 0 : 30) ? clamp(dx / 120, -1, 1) : 0;
    }
    if (fugir) inp.ax = fugir;
    if (noEsgoto && tunelAberto() && !DIF.PILOTO_TUNEL && pertoEscada()) inp.porta = true;
    // 3) disparar (há uma cadência humana e às vezes falha)
    if (alvo && PI.cad <= 0) {
      const ec = eCentro(alvo);
      if (Math.hypot(ec.x - c.x, ec.y - c.y) < miraR() * 0.9) {
        PI.cad = DIF.PILOTO_CADENCIA + rnd(0, 0.15);
        if (Math.random() > DIF.PILOTO_FALHA) inp.fogo = true;
      }
    }
    // 4) o super, quando apanha vários (ou o chefe)
    if (vn.superCd <= 0) {
      let n = 0, chefePerto = false;
      for (const e of lista) { const ec = eCentro(e); if (Math.hypot(ec.x - c.x, ec.y - c.y) < DIF.SUPER_R * 0.85) { n++; if (e.chefe) chefePerto = true; } }
      if (n >= 2 || chefePerto) inp.super = true;
    }
    // 5) limpar memória velha
    if (Math.random() < dt) { const ks = Object.keys(PI.vistos); if (ks.length > 200) PI.vistos = {}; }
    return inp;
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    if (!vn) return;
    const vs = vscale(), W = vw(), H = vh(), chao = chaoY();
    c.save(); c.scale(vs, vs);
    if (fase === 'festa') { desenhaFesta(c, W, H, t); c.restore(); return; }
    const chaoC = chao + camY;
    if (noEsgoto) fundoEsgoto(c, W, H, chaoC, t);
    else fundo(c, W, H, chaoC, t);
    c.save(); c.translate(-camX, chaoC);
    if (noEsgoto) {
      esgotoCena(c, W, H - chaoC, t);
    } else {
      rua(c, W, H - chaoC, t);
      for (const p of predios) if (p.x1 > camX - 50 && p.x0 < camX + W + 50) predio(c, p, t);
      if (Z().torre) torre(c, t);
      for (const bx of bueiros) if (bx > camX - 60 && bx < camX + W + 60) bueiro(c, bx, 0, (vn.tampa && Math.abs(vn.tampa.x - bx) < 2) || (vn.cai && Math.abs(vn.cai.x - bx) < 2));
      if (arena) muros(c, t);
    }
    for (const tr of trovoes) desenhaTrovao(c, tr, t);
    for (const e of ents) if (e.vivo && e.tipo === 'carro') carro(c, e, t);
    for (const e of ents) if (e.vivo && e.tipo !== 'carro') heroi(c, e, t);
    if (!noEsgoto) for (const a of aliados) aliado(c, a, t);
    for (const a of ajud) ajudante(c, a, t);
    desenhaVenom(c, t);
    if (dicaTampa !== null) G.gfx.label(c, noEsgoto ? '🪜 🕳️' : '🕳️ ⬇', dicaTampa, vn.y - 250 * vk() + Math.sin(t * 6) * 8, 30, '#ffffff', 'center');
    for (const o of ondasCh) ondaCh(c, o);
    for (const p of tiros) tiro(c, p, t);
    desenhaParts(c, t);
    if (superFx) {
      const f = superFx.t / 0.6;
      c.globalAlpha = 1 - f;
      c.strokeStyle = '#141419'; c.lineWidth = 26 * (1 - f) + 4;
      c.beginPath(); c.arc(superFx.x, superFx.y, 40 + f * DIF.SUPER_R, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4;
      c.beginPath(); c.arc(superFx.x, superFx.y, 30 + f * DIF.SUPER_R * 0.92, 0, TAU); c.stroke();
      c.globalAlpha = 1;
    }
    for (const e of ents) if (e.balao && e.vivo) balao(c, e.x, e.y - (e.tipo === 'carro' ? 110 : 150 * e.k), e.balao.txt);
    for (const a of ajud) if (a.balao) balao(c, a.x, a.y - 120, a.balao.txt);
    for (const tx of textos) {
      c.globalAlpha = Math.min(1, (tx.life - tx.age) * 2);
      G.gfx.label(c, tx.t, tx.x, tx.y - tx.age * 40, 24, tx.cor === '#ffffff' ? '#141419' : '#9d4edd', 'center');
    }
    c.globalAlpha = 1;
    c.restore();
    if (vamosT > 0 && !arena && fase === 'joga' && !noEsgoto) G.gfx.label(c, 'Vamos! ▶', W - 160 + Math.sin(t * 6) * 8, chao - 230, 34, '#141419', 'center');
    if (fase === 'cristal' && !noEsgoto) G.gfx.label(c, 'O cristal! ▶', W - 170 + Math.sin(t * 6) * 8, chao - 230, 32, '#7b2cbf', 'center');
    if (noEsgoto && esg && esg.mau.colado && vn.x < esg.escadaX - 300) G.gfx.label(c, 'Túnel secreto! ▶', W - 190 + Math.sin(t * 6) * 8, chao - 230, 30, '#ffd166', 'center');
    if (vn.tunel) { c.fillStyle = 'rgba(0,0,0,' + clamp((vn.tunel.t - 0.6) / (DIF.TUNEL_T - 0.6), 0, 1).toFixed(2) + ')'; c.fillRect(0, 0, W, H); if (vn.tunel.t > 0.9) G.gfx.label(c, '🤫 Shhh...', W / 2, H / 2, 40, '#ffffff', 'center'); }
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
    // a cidade lá longe
    c.fillStyle = d.longe;
    const px = camX * 0.3;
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
  }

  function rua(c, W, baixo, t) {
    const x0 = camX - 40, w = W + 80;
    c.fillStyle = '#ced4da'; c.fillRect(x0, -18, w, 18);       // o passeio
    c.fillStyle = '#adb5bd'; c.fillRect(x0, -2, w, 5);
    c.fillStyle = '#495057'; c.fillRect(x0, 3, w, baixo + 40);  // a estrada
    c.fillStyle = '#f8f9fa';
    for (let x = Math.floor(x0 / 120) * 120; x < x0 + w; x += 120) c.fillRect(x, 52, 60, 7);
    // candeeiros
    for (let x = Math.floor(x0 / 480) * 480 + 240; x < x0 + w; x += 480) {
      c.fillStyle = '#343a40'; c.fillRect(x - 3, -170, 6, 152);
      c.beginPath(); c.moveTo(x, -170); c.quadraticCurveTo(x + 10, -184, x + 30, -178); c.lineWidth = 5; c.strokeStyle = '#343a40'; c.stroke();
      c.fillStyle = Z().noite || Z().tarde ? '#ffe066' : '#e9ecef'; c.beginPath(); c.arc(x + 32, -172, 8, 0, TAU); c.fill();
    }
  }

  function predio(c, p, t) {
    const d = Z(), w = p.x1 - p.x0, base = -18;
    c.fillStyle = p.cor; c.fillRect(p.x0, p.topo, w, base - p.topo);
    c.strokeStyle = CONTORNO; c.lineWidth = 3; c.strokeRect(p.x0, p.topo, w, base - p.topo);
    c.fillStyle = escurece(p.cor.length === 7 ? p.cor : '#888888', 0.75); c.fillRect(p.x0 - 6, p.topo - 10, w + 12, 12);   // o rebordo do telhado
    c.strokeRect(p.x0 - 6, p.topo - 10, w + 12, 12);
    const cols = p.cols, cw = (w - 30) / cols;
    const luz = d.noite || d.tarde;
    for (let yy = p.topo + 22; yy < base - 70; yy += 52) {
      for (let i = 0; i < cols; i++) {
        const x = p.x0 + 15 + i * cw + cw * 0.18, ww = cw * 0.64;
        c.fillStyle = luz && h01(p.n * 13 + yy + i) < 0.6 ? '#ffe066' : '#bde0fe';
        c.fillRect(x, yy, ww, 30);
        c.strokeStyle = CONTORNO; c.lineWidth = 2; c.strokeRect(x, yy, ww, 30);
      }
    }
    // a porta
    c.fillStyle = '#6c584c'; c.fillRect(p.x0 + w / 2 - 20, base - 52, 40, 52); c.strokeRect(p.x0 + w / 2 - 20, base - 52, 40, 52);
    if (p.toldo) {
      c.fillStyle = p.toldo;
      c.beginPath(); c.moveTo(p.x0 + w / 2 - 50, base - 62); c.lineTo(p.x0 + w / 2 + 50, base - 62); c.lineTo(p.x0 + w / 2 + 60, base - 44); c.lineTo(p.x0 + w / 2 - 60, base - 44); c.closePath(); c.fill(); c.stroke();
    }
    if (p.esquadra) {
      c.fillStyle = '#1d3557'; G.gfx.rr(c, p.x0 + w / 2 - 80, p.topo + 12, 160, 40, 8); c.fill();
      G.gfx.label(c, 'POLÍCIA', p.x0 + w / 2, p.topo + 33, 26, '#ffffff', 'center', 'none');
      c.fillStyle = Math.floor(t * 3) % 2 ? '#4cc9f0' : '#1d4e89'; c.beginPath(); c.arc(p.x0 + w / 2, p.topo - 20, 10, 0, TAU); c.fill();
    }
  }

  function torre(c, t) {
    const x = cristalX + 80, w = 260, topo = -880;
    c.fillStyle = '#adb5bd'; c.fillRect(x - w / 2, topo, w, 862);
    c.fillStyle = '#90e0ef';
    for (let yy = topo + 30; yy < -80; yy += 46) c.fillRect(x - w / 2 + 18, yy, w - 36, 30);
    c.strokeStyle = CONTORNO; c.lineWidth = 3; c.strokeRect(x - w / 2, topo, w, 862);
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(x, topo + 70, 44, 0, TAU); c.fill(); c.stroke();
    G.gfx.label(c, 'A', x, topo + 72, 56, '#ffffff', 'center', 'none');
    // o cristal no pedestal
    if (fase !== 'festa') {
      c.fillStyle = '#6c757d'; c.fillRect(cristalX - 30, -60, 60, 60); c.strokeRect(cristalX - 30, -60, 60, 60);
      const by = -90 + Math.sin(t * 2.4) * 6;
      c.save(); c.translate(cristalX, by);
      const gl = 0.5 + 0.5 * Math.sin(t * 4);
      c.fillStyle = 'rgba(199,125,255,' + (0.25 + gl * 0.25) + ')'; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill();
      c.fillStyle = '#c77dff';
      c.beginPath(); c.moveTo(0, -30); c.lineTo(18, -6); c.lineTo(10, 26); c.lineTo(-10, 26); c.lineTo(-18, -6); c.closePath(); c.fill();
      c.strokeStyle = CONTORNO; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(-4, -22); c.lineTo(4, -8); c.lineTo(-6, 10); c.closePath(); c.fill();
      c.restore();
      G.gfx.star(c, cristalX + 26, by - 30, 6 + gl * 3, '#ffffff', t);
    }
  }

  function bueiro(c, x, y, aberto) {
    c.fillStyle = aberto ? '#111111' : '#6c757d';
    c.beginPath(); c.ellipse(x, y + 22, 40, 10, 0, 0, TAU); c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke();
    if (!aberto) { c.strokeStyle = '#495057'; for (let i = -24; i <= 24; i += 12) { c.beginPath(); c.moveTo(x + i, y + 16); c.lineTo(x + i, y + 28); c.stroke(); } }
  }

  function muros(c, t) {
    for (const x of [arena.x0, arena.x1]) {
      c.globalAlpha = 0.55 + 0.2 * Math.sin(t * 5);
      c.fillStyle = '#ffd60a';
      for (let i = 0; i < 4; i++) {
        c.save(); c.translate(x, -20 - i * 34);
        c.fillRect(-26, -8, 52, 16);
        c.fillStyle = '#141419'; c.fillRect(-26, -8, 10, 16); c.fillRect(-4, -8, 10, 16); c.fillRect(18, -8, 8, 16); c.fillStyle = '#ffd60a';
        c.restore();
      }
      c.globalAlpha = 1;
    }
  }

  /* ---------- o esgoto ---------- */
  function fundoEsgoto(c, W, H, chao, t) {
    const g = c.createLinearGradient(0, 0, 0, chao);
    g.addColorStop(0, '#10231f'); g.addColorStop(1, '#25463d');
    c.fillStyle = g; c.fillRect(-2, -2, W + 4, H + 4);
    // os tijolos da parede (um só traço para todos, para ser leve)
    const ox = camX % 80, topo = chao + DIF.ESG_TETO;
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2;
    c.beginPath();
    let fila = 0;
    for (let y = chao - 40; y > Math.max(-10, topo); y -= 40, fila++) {
      c.moveTo(0, y); c.lineTo(W, y);
      for (let x = -ox + (fila % 2) * 40; x < W; x += 80) { c.moveTo(x, y); c.lineTo(x, y - 40); }
    }
    c.stroke();
    // os arcos dos túneis lá ao fundo
    c.fillStyle = 'rgba(0,0,0,.28)';
    const ax = camX * 0.5;
    for (let n = Math.floor(ax / 420) - 1; n * 420 - ax < W + 420; n++) {
      const x = n * 420 - ax + 120;
      c.beginPath(); c.moveTo(x - 90, chao); c.lineTo(x - 90, chao - 170); c.arc(x, chao - 170, 90, Math.PI, TAU); c.lineTo(x + 90, chao); c.closePath(); c.fill();
    }
  }
  function esgotoCena(c, W, baixo, t) {
    const x0 = camX - 40, w = W + 80, teto = DIF.ESG_TETO;
    // o teto do túnel
    c.fillStyle = '#3a4a46'; c.fillRect(x0, teto - 400, w, 400);
    c.fillStyle = '#2b3835'; c.fillRect(x0, teto - 14, w, 14);
    // o buraco da tampa por onde caímos, com luz da rua
    const ex = esg.entradaX;
    if (ex > camX - 120 && ex < camX + W + 120) {
      c.fillStyle = 'rgba(255,244,200,.16)'; c.beginPath(); c.moveTo(ex - 40, teto); c.lineTo(ex + 40, teto); c.lineTo(ex + 110, 0); c.lineTo(ex - 110, 0); c.closePath(); c.fill();
      c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(ex, teto - 4, 42, 10, 0, 0, TAU); c.fill();
    }
    // os canos e as gotas
    for (const py of [-330, -140]) {
      c.fillStyle = py < -200 ? '#52796f' : '#6b705c'; c.fillRect(x0, py - 11, w, 22);
      c.strokeStyle = CONTORNO; c.lineWidth = 2; c.strokeRect(x0 - 4, py - 11, w + 8, 22);
      for (let x = Math.floor(x0 / 240) * 240; x < x0 + w; x += 240) {
        c.fillStyle = '#354f52'; c.fillRect(x - 8, py - 15, 16, 30);
        const gy = py + 12 + ((t * 140 + h01(x + py) * 300) % 160);
        if (gy < 0) { c.fillStyle = '#95d5b2'; c.beginPath(); c.ellipse(x, gy, 3, 5, 0, 0, TAU); c.fill(); }
      }
    }
    // as luzinhas
    for (let x = Math.floor(x0 / 350) * 350 + 175; x < x0 + w; x += 350) {
      const fl = 0.75 + 0.25 * Math.sin(t * 7 + x);
      c.fillStyle = 'rgba(255,214,102,' + (0.18 * fl) + ')'; c.beginPath(); c.arc(x, teto + 70, 70, 0, TAU); c.fill();
      c.strokeStyle = '#212529'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, teto); c.lineTo(x, teto + 56); c.stroke();
      c.fillStyle = '#ffe066'; c.beginPath(); c.arc(x, teto + 62, 9, 0, TAU); c.fill();
    }
    // as prateleiras de pedra (com um cano para trepar)
    for (const p of predios) {
      if (p.x1 < camX - 50 || p.x0 > camX + W + 50) continue;
      const mx = (p.x0 + p.x1) / 2;
      c.fillStyle = '#4a5759'; c.fillRect(mx - 12, p.topo, 24, -p.topo);
      c.strokeStyle = CONTORNO; c.lineWidth = 2; c.strokeRect(mx - 12, p.topo, 24, -p.topo);
      c.fillStyle = '#6c757d'; c.fillRect(p.x0, p.topo, p.x1 - p.x0, 22);
      c.strokeRect(p.x0, p.topo, p.x1 - p.x0, 22);
      c.fillStyle = '#74c69d'; for (let x = p.x0 + 20; x < p.x1 - 10; x += 46) { c.beginPath(); c.arc(x, p.topo + 22, 6, 0, Math.PI); c.fill(); }
    }
    // o passeio e a água verde a correr
    c.fillStyle = '#6c757d'; c.fillRect(x0, 0, w, 30);
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + w, 0); c.stroke();
    c.fillStyle = '#2d6a4f'; c.fillRect(x0, 30, w, baixo + 40);
    c.strokeStyle = 'rgba(149,213,178,.6)'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath();
    const off = (t * 110) % 120;
    for (let y = 48; y < Math.min(baixo, 200); y += 26) for (let x = Math.floor(x0 / 120) * 120 + off + (y % 52 ? 60 : 0); x < x0 + w; x += 120) { c.moveTo(x, y); c.lineTo(x + 34, y); }
    c.stroke();
    // a escada para a rua
    const sx = esg.escadaX;
    if (sx > camX - 100 && sx < camX + W + 100) {
      c.fillStyle = 'rgba(255,244,200,.18)'; c.beginPath(); c.moveTo(sx - 40, teto); c.lineTo(sx + 40, teto); c.lineTo(sx + 90, 0); c.lineTo(sx - 90, 0); c.closePath(); c.fill();
      c.strokeStyle = '#adb5bd'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(sx - 26, 0); c.lineTo(sx - 26, teto); c.moveTo(sx + 26, 0); c.lineTo(sx + 26, teto); c.stroke();
      c.lineWidth = 4; c.beginPath(); for (let y = -30; y > teto; y -= 42) { c.moveTo(sx - 26, y); c.lineTo(sx + 26, y); } c.stroke();
      G.gfx.label(c, 'RUA ⬆', sx, -320, 22, '#ffd166', 'center');
    }
    // as grelhas da rua: lá em cima andam os polícias à procura do Venom, mas não o veem
    const gT = Math.max(teto - 70, -(vh() - baixo) + 10), gB = gT + 70;   // a grelha vê-se sempre no cimo do ecrã
    for (const gx of esg.grelhas) {
      if (gx < camX - 200 || gx > camX + W + 200) continue;
      c.fillStyle = 'rgba(200,220,255,.12)'; c.beginPath(); c.moveTo(gx - 60, gB); c.lineTo(gx + 60, gB); c.lineTo(gx + 130, 0); c.lineTo(gx - 130, 0); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.rect(gx - 70, gT, 140, 70); c.clip();
      c.fillStyle = '#9aa5b1'; c.fillRect(gx - 70, gT, 140, 70);
      const px = gx + Math.sin(t * 0.7 + gx) * 95, pa = Math.sin(t * 6 + gx) * 6;
      for (const d of [-13, 13]) {
        const sw = d < 0 ? pa : -pa;
        c.fillStyle = '#1d3557'; c.fillRect(px + d - 8 + sw, gT, 16, 54);
        c.fillStyle = '#111'; c.beginPath(); c.ellipse(px + d + sw + 4, gB - 14, 14, 7, 0, 0, TAU); c.fill();
      }
      c.restore();
      c.strokeStyle = '#212529'; c.lineWidth = 5;
      c.beginPath(); for (let x = gx - 60; x <= gx + 60; x += 20) { c.moveTo(x, gT); c.lineTo(x, gB); } c.stroke();
      c.strokeRect(gx - 70, gT, 140, 70);
      if (Math.abs(vn.x - gx) < 300) G.gfx.label(c, Math.floor(t / 2.5) % 2 ? '👮 Onde está o Venom?!' : '👮 Não vejo ninguém!', gx, gB + 46, 22, '#ffffff', 'center');
    }
    // o túnel secreto (com grade; abre quando o mauzão está preso)
    const tx = esg.tunelX;
    if (tx > camX - 200 && tx < camX + W + 200) {
      c.fillStyle = '#05080a'; c.beginPath(); c.moveTo(tx - 95, 0); c.lineTo(tx - 95, -230); c.arc(tx, -230, 95, Math.PI, TAU); c.lineTo(tx + 95, 0); c.closePath(); c.fill();
      c.strokeStyle = '#495057'; c.lineWidth = 10; c.stroke();
      if (!esg.mau.colado) {
        c.strokeStyle = '#adb5bd'; c.lineWidth = 7;
        c.beginPath(); for (let x = tx - 76; x <= tx + 76; x += 25) { c.moveTo(x, 0); c.lineTo(x, -230 - Math.sqrt(Math.max(0, 95 * 95 - (x - tx) * (x - tx))) + 6); } c.moveTo(tx - 92, -150); c.lineTo(tx + 92, -150); c.stroke();
        G.gfx.label(c, '🔒 Prende o mauzão!', tx, -380, 22, '#ffd166', 'center');
      } else {
        for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(255,214,102,' + (0.25 + 0.2 * Math.sin(t * 4 + k)).toFixed(2) + ')'; c.beginPath(); c.arc(tx + 30 + k * 18, -120, 7, 0, TAU); c.fill(); }
        G.gfx.label(c, '🤫 TÚNEL SECRETO ▶', tx - 20, -380 + Math.sin(t * 5) * 6, 22, '#ffd166', 'center');
      }
    }
    // os tesouros
    for (const it of esg.itens) if (!it.apanhado && it.x > camX - 60 && it.x < camX + W + 60) tesouro(c, it, t);
    // os ratinhos simpáticos
    for (const r of esg.ratos) if (r.x > camX - 60 && r.x < camX + W + 60) rato(c, r, t);
  }
  function tesouro(c, it, t) {
    const y = it.y + Math.sin(t * 3 + it.x) * 5;
    c.save(); c.translate(it.x, y);
    c.strokeStyle = CONTORNO; c.lineWidth = 2;
    switch (it.tipo) {
      case 'moeda': {
        const sx = Math.abs(Math.cos(t * 3 + it.x));
        c.scale(0.3 + 0.7 * sx, 1);
        bola(c, 0, 0, 13, '#ffd166');
        c.fillStyle = '#e09f3e'; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill();
        break;
      }
      case 'gosma':
        c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill();
        c.fillStyle = '#141419'; c.beginPath(); c.moveTo(-16, 10); c.quadraticCurveTo(-20, -14, 0, -18); c.quadraticCurveTo(20, -14, 16, 10); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-5, -6, 4, 2.5, -0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(6, -6, 4, 2.5, 0.5, 0, TAU); c.fill();
        G.gfx.label(c, '+', 18, -18, 18, '#ffffff', 'center');
        break;
      case 'coracao':
        c.fillStyle = 'rgba(255,93,143,.25)'; c.beginPath(); c.arc(0, -2, 24, 0, TAU); c.fill();
        G.gfx.heart(c, 0, 0, 34 + Math.sin(t * 6) * 3, '#ff5d8f');
        break;
      case 'pato':
        c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(0, 4, 18, 11, 0, 0, TAU); c.fill(); c.stroke();
        bola(c, 9, -10, 9, '#ffd60a');
        c.fillStyle = '#f77f00'; c.beginPath(); c.moveTo(16, -11); c.lineTo(26, -8); c.lineTo(16, -5); c.closePath(); c.fill();
        c.fillStyle = '#141419'; c.beginPath(); c.arc(11, -12, 2, 0, TAU); c.fill();
        break;
      case 'bici':
        c.lineWidth = 3;
        for (const x of [-16, 16]) { c.beginPath(); c.arc(x, 6, 11, 0, TAU); c.stroke(); }
        c.strokeStyle = '#e63946'; c.beginPath(); c.moveTo(-16, 6); c.lineTo(-4, -8); c.lineTo(10, -8); c.lineTo(16, 6); c.moveTo(-4, -8); c.lineTo(0, 6); c.lineTo(10, -8); c.stroke();
        c.strokeStyle = CONTORNO; c.beginPath(); c.moveTo(10, -8); c.lineTo(12, -16); c.lineTo(18, -16); c.moveTo(-6, -12); c.lineTo(0, -12); c.stroke();
        break;
      case 'coroa':
        c.fillStyle = 'rgba(255,214,102,.3)'; c.beginPath(); c.arc(0, -2, 26, 0, TAU); c.fill();
        c.fillStyle = '#ffd166';
        c.beginPath(); c.moveTo(-18, 10); c.lineTo(-18, -10); c.lineTo(-9, 0); c.lineTo(0, -16); c.lineTo(9, 0); c.lineTo(18, -10); c.lineTo(18, 10); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, 3, 3.5, 0, TAU); c.fill();
        c.fillStyle = '#4cc9f0'; c.beginPath(); c.arc(-10, 4, 2.5, 0, TAU); c.fill(); c.beginPath(); c.arc(10, 4, 2.5, 0, TAU); c.fill();
        break;
      default: break;
    }
    c.restore();
    if (it.tipo !== 'moeda' && Math.sin(t * 4 + it.x) > 0.7) G.gfx.star(c, it.x + 20, y - 22, 5, '#ffffff', t * 3);
  }
  function rato(c, r, t) {
    c.save(); c.translate(r.x, 0); c.scale(r.dir, 1);
    const p = Math.sin(r.t * 18) * 2;
    c.strokeStyle = '#ffadc6'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-28, -2 + p, -34, -12); c.stroke();
    c.fillStyle = '#adb5bd'; c.strokeStyle = CONTORNO; c.lineWidth = 2;
    c.beginPath(); c.ellipse(0, -10, 16, 10, 0, 0, TAU); c.fill(); c.stroke();
    bola(c, 14, -14, 8, '#adb5bd');
    c.fillStyle = '#ffadc6'; c.beginPath(); c.arc(10, -22, 5, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#141419'; c.beginPath(); c.arc(17, -15, 1.8, 0, TAU); c.fill();
    c.fillStyle = '#ff5d8f'; c.beginPath(); c.arc(22, -13, 2.2, 0, TAU); c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 1.2; c.beginPath(); c.arc(17, -11, 3, 0.2, 2.2); c.stroke();
    c.restore();
  }

  /* ---------- as pessoas, em desenho animado ---------- */
  function membro(c, x, y, a1, l1, a2, l2, w, cor, cor2) {
    const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
    const ex = kx + Math.sin(a1 + a2) * l2, ey = ky + Math.cos(a1 + a2) * l2;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(ex, ey);
    c.strokeStyle = CONTORNO; c.lineWidth = w + 4; c.stroke();
    c.strokeStyle = cor; c.lineWidth = w; c.stroke();
    if (cor2) {
      const mx = kx + (ex - kx) * 0.45, my = ky + (ey - ky) * 0.45;
      c.beginPath(); c.moveTo(mx, my); c.lineTo(ex, ey); c.strokeStyle = cor2; c.lineWidth = w; c.stroke();
    }
    return { kx: kx, ky: ky, ex: ex, ey: ey };
  }
  function bola(c, x, y, r, cor) {
    c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke();
  }

  // o: { t, passo, anda, ar, mira (ângulo do braço da frente), levanta, junto, cima, expr, boca, voa }
  function pessoa(c, P, o) {
    const L = P.larg || 1, t = o.t || 0;
    const sw = o.anda ? Math.sin(o.passo || 0) : 0, cw = o.anda ? Math.cos(o.passo || 0) : 0;
    const pw = 11 * Math.min(1.6, L), bw = 9 * Math.min(1.6, L);
    const anca = -50, ombro = -88;
    const pele = o.pele || P.pele || '#f1c27d';
    let pF1, pF2, pT1, pT2;
    if (o.junto) { pF1 = 0.05; pF2 = 0; pT1 = -0.05; pT2 = 0; }
    else if (o.voa) { pF1 = 0.15; pF2 = -0.25; pT1 = -0.1; pT2 = -0.35; }
    else if (o.ar) { pF1 = 0.75; pF2 = -1.15; pT1 = -0.3; pT2 = -0.7; }
    else if (o.trepa) { pF1 = 0.9 + sw * 0.4; pF2 = -1.3; pT1 = 0.5 - sw * 0.4; pT2 = -1.1; }
    else if (o.danca) { pF1 = Math.sin(t * 8) * 0.4; pF2 = -0.3; pT1 = -Math.sin(t * 8) * 0.4; pT2 = -0.3; }
    else { pF1 = sw * 0.6; pF2 = -Math.max(0, cw) * 0.75; pT1 = -sw * 0.6; pT2 = -Math.max(0, -cw) * 0.75; }
    let bT1 = -sw * 0.5 - 0.15, bT2 = 0.5, bF1 = sw * 0.5 + 0.15, bF2 = 0.5;
    if (o.junto) { bT1 = -0.08; bT2 = 0.05; bF1 = 0.08; bF2 = 0.05; }
    if (o.cima || o.danca) { bT1 = 2.7 + Math.sin(t * 8) * 0.25; bT2 = 0.2; bF1 = 2.6 - Math.sin(t * 8) * 0.25; bF2 = 0.2; }
    if (o.trepa) { bT1 = 2.5 - sw * 0.4; bT2 = 0.3; bF1 = 2.3 + sw * 0.4; bF2 = 0.3; }
    if (o.levanta) { bF1 = 2.5; bF2 = 0.4; }
    // a deslizar (o corpo vai inclinado para trás por fora): uma perna esticada à frente, a outra dobrada,
    // uma mão a tocar no chão atrás e a outra no ar para o equilíbrio
    if (o.desliza) { pF1 = 0.4; pF2 = 0; pT1 = 0.1; pT2 = -2.3; bT1 = -0.9; bT2 = 0.25; bF1 = 1.7; bF2 = 0.3; }
    if (o.mira !== undefined && o.mira !== null) { bF1 = Math.PI / 2 - o.mira; bF2 = 0.05; }
    if (o.chuta) { pF1 = 1.55; pF2 = 0.05; pT1 = -0.25; pT2 = -0.2; }   // o pontapé (O Lutador): a perna da frente esticada
    if (o.voa && o.mira == null) { bF1 = 1.2; bF2 = 0.2; bT1 = 0.9; bT2 = 0.3; }

    // a capa e os tentáculos ficam atrás
    if (P.capa) {
      const ond = Math.sin(t * 5) * 6 + (o.anda ? 10 : 0);
      c.fillStyle = P.capa; c.strokeStyle = CONTORNO; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-14 * L, ombro + 2); c.lineTo(10 * L, ombro + 2);
      c.quadraticCurveTo(-6 * L, -40, -10 - ond, -14); c.lineTo(-34 * L - ond, -20); c.quadraticCurveTo(-30 * L, -60, -14 * L, ombro + 2); c.closePath(); c.fill(); c.stroke();
    }
    if (P.tentaculos) {
      c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = t * 3 + i * 2.1;
        c.beginPath(); c.moveTo(-10, ombro + 10 + i * 8);
        c.bezierCurveTo(-34 - i * 6, ombro - 10 + Math.sin(a) * 14, -46, ombro + 20 + Math.cos(a * 1.3) * 16, -58 - i * 4 + Math.sin(a) * 8, ombro + 6 + i * 14 + Math.cos(a) * 10);
        c.strokeStyle = CONTORNO; c.lineWidth = 9; c.stroke();
        c.strokeStyle = P.fato; c.lineWidth = 5.5; c.stroke();
      }
    }
    if (P.cauda) {
      // a cauda do Lagarto
      const ab = Math.sin(t * 4) * 8;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(-6 * L, anca + 2); c.quadraticCurveTo(-40 * L, anca + 12 + ab, -66 * L, -6 - ab * 0.5);
      c.strokeStyle = CONTORNO; c.lineWidth = 15; c.stroke();
      c.strokeStyle = P.cauda; c.lineWidth = 11; c.stroke();
    }
    if (P.ferraoCauda) {
      // a cauda de escorpião, em gomos, com o ferrão por cima da cabeça
      const ab = Math.sin(t * 3) * 6;
      for (let i = 0; i < 7; i++) {
        const f = i / 6;
        const x = lerp(-10, -26, Math.sin(f * Math.PI)) + f * 30, y = lerp(anca, ombro - 46 + ab, f) - Math.sin(f * Math.PI) * 20;
        bola(c, x, y, 8 - i * 0.6, i % 2 ? '#40916c' : P.fato);
      }
      c.fillStyle = '#95d5b2'; c.strokeStyle = CONTORNO; c.lineWidth = 2;
      c.beginPath(); c.moveTo(18, ombro - 50 + ab); c.lineTo(32, ombro - 40 + ab); c.lineTo(20, ombro - 36 + ab); c.closePath(); c.fill(); c.stroke();
    }
    if (P.prancha) {
      c.save(); c.translate(0, 6);
      c.fillStyle = '#6c757d'; c.strokeStyle = CONTORNO; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-44, 0); c.quadraticCurveTo(-30, -10, 0, -8); c.quadraticCurveTo(30, -10, 44, 0); c.lineTo(30, 4); c.lineTo(16, 0); c.lineTo(0, 6); c.lineTo(-16, 0); c.lineTo(-30, 4); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, -3, 4, 0, TAU); c.fill();
      c.restore();
    }
    if (P.jato && o.voa) {
      for (const xx of [-4, 6]) {
        c.fillStyle = 'rgba(144,224,239,.85)';
        c.beginPath(); c.moveTo(xx - 5, 2); c.lineTo(xx + 5, 2); c.lineTo(xx, 20 + Math.sin(t * 30 + xx) * 6); c.closePath(); c.fill();
      }
    }

    // braço e perna de trás (mais escuros)
    const fc = function (cor) { return escurece(cor, 0.72); };
    const bT = membro(c, -2, ombro + 2, bT1, 22, bT2, 20, bw, fc(P.bracos));
    if (P.item === 'escudo' && !o.semEscudo && o.mira == null) escudo(c, bT.ex + 2, bT.ey - 4, 17, t, 0);
    else bola(c, bT.ex, bT.ey, 5.5 * Math.min(1.5, L), fc(P.maos || pele));
    const pT = membro(c, -4 * L, anca, pT1, 25, pT2, 25, pw, fc(P.pernas), P.botas ? fc(P.botas) : null);
    pe(c, pT.ex, pT.ey, fc(P.botas || P.pernas), L);
    const pF = membro(c, 4 * L, anca, pF1, 25, pF2, 25, pw, P.pernas, P.botas || null);
    pe(c, pF.ex, pF.ey, P.botas || P.pernas, L);

    // o tronco
    const hw = 12 * L, sw2 = 17 * L;
    c.beginPath(); c.moveTo(-hw, anca + 5); c.lineTo(hw, anca + 5);
    c.quadraticCurveTo(sw2 + 2, (anca + ombro) / 2, sw2, ombro + 2);
    c.quadraticCurveTo(0, ombro - 6, -sw2, ombro + 2);
    c.quadraticCurveTo(-sw2 - 2, (anca + ombro) / 2, -hw, anca + 5); c.closePath();
    c.fillStyle = P.fato; c.fill(); c.strokeStyle = CONTORNO; c.lineWidth = 2.5; c.stroke();
    if (P.cara === 'venom') { c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-6 * L, ombro + 16, 5 * L, 12, -0.3, 0, TAU); c.fill(); }
    peito(c, P, L, anca, ombro, t);
    if (P.cinto) { c.fillStyle = P.cinto; c.fillRect(-hw - 1, anca - 2, hw * 2 + 2, 7); c.strokeRect(-hw - 1, anca - 2, hw * 2 + 2, 7); }

    // a cabeça
    cabeca(c, P, o, 3, ombro - 16, 14, pele);

    // o braço da frente
    const bF = membro(c, 3, ombro + 2, bF1, 22, bF2, 20, bw, P.bracos);
    const mao = P.maos || pele;
    if (P.item === 'manopla') { bola(c, bF.ex, bF.ey, 8, '#e0a526'); for (let i = 0; i < 3; i++) { c.fillStyle = ['#e63946', '#4cc9f0', '#ffd60a'][i]; c.beginPath(); c.arc(bF.ex - 3 + i * 3, bF.ey - 2, 1.8, 0, TAU); c.fill(); } }
    else bola(c, bF.ex, bF.ey, 5.5 * Math.min(1.5, L), mao);
    if (P.item === 'martelo' && !o.semMartelo) martelo(c, bF.ex, bF.ey, Math.atan2(bF.ey - bF.ky, bF.ex - bF.kx) - Math.PI / 2);
    if (P.item === 'ceptro') { c.strokeStyle = '#e0a526'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(bF.ex, bF.ey + 18); c.lineTo(bF.ex, bF.ey - 26); c.stroke(); bola(c, bF.ex, bF.ey - 28, 5, '#4cc9f0'); }
    if (P.item === 'cubo') { c.fillStyle = 'rgba(76,201,240,.35)'; c.beginPath(); c.arc(bF.ex + 4, bF.ey - 4, 13, 0, TAU); c.fill(); c.fillStyle = '#4cc9f0'; c.fillRect(bF.ex - 3, bF.ey - 11, 14, 14); c.strokeStyle = CONTORNO; c.lineWidth = 2; c.strokeRect(bF.ex - 3, bF.ey - 11, 14, 14); }
    if (P.item === 'lancarede') { c.save(); c.translate(bF.ex, bF.ey); c.rotate(Math.atan2(bF.ey - bF.ky, bF.ex - bF.kx)); c.fillStyle = '#f77f00'; G.gfx.rr(c, -2, -5, 20, 10, 3); c.fill(); c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke(); c.restore(); }
  }
  function pe(c, x, y, cor, L) {
    c.fillStyle = cor; c.beginPath(); c.ellipse(x + 4 * Math.min(1.4, L), y - 1, 8 * Math.min(1.4, L), 4.5, 0, 0, TAU); c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke();
  }
  function escudo(c, x, y, r, t, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    const cores = ['#c1121f', '#f8f9fa', '#c1121f', '#1d4e89'];
    for (let i = 0; i < 4; i++) { c.fillStyle = cores[i]; c.beginPath(); c.arc(0, 0, r * (1 - i * 0.24), 0, TAU); c.fill(); }
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    G.gfx.star(c, 0, 0, r * 0.26, '#f8f9fa', -Math.PI / 2);
    c.restore();
  }
  function martelo(c, x, y, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = '#8d5524'; c.fillRect(-2.5, -4, 5, 24);
    c.fillStyle = '#adb5bd'; G.gfx.rr(c, -11, 16, 22, 13, 3); c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke();
    c.restore();
  }

  function peito(c, P, L, anca, ombro, t) {
    const cy = ombro + 16;
    switch (P.peito) {
      case 'aranha':
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1;
        for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 6, ombro + 2); c.lineTo(i * 8, anca + 4); c.stroke(); }
        c.fillStyle = '#111111'; c.beginPath(); c.ellipse(2, cy, 3, 5, 0, 0, TAU); c.fill();
        c.strokeStyle = '#111111'; c.lineWidth = 1.5;
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(2, cy - 2 + i * 2); c.lineTo(2 + s * 9, cy - 7 + i * 6); c.stroke(); }
        break;
      case 'estrela':
        G.gfx.star(c, 2, cy, 7, '#f8f9fa', -Math.PI / 2);
        for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#f8f9fa' : '#c1121f'; c.fillRect(-11 * L, cy + 12 + i * 5, 22 * L, 5); }
        break;
      case 'reator':
        c.fillStyle = 'rgba(144,224,239,.45)'; c.beginPath(); c.arc(2, cy, 9 + Math.sin(t * 5), 0, TAU); c.fill();
        bola(c, 2, cy, 5, '#caf0f8');
        c.fillStyle = '#e8b923'; c.fillRect(-10, cy + 12, 22, 10);
        break;
      case 'thor':
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) bola(c, -8 + i * 8, cy - 2 + j * 9, 3, '#ced4da');
        break;
      case 'hulk':
        c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(2, cy - 8); c.lineTo(2, cy + 16); c.stroke();
        c.beginPath(); c.arc(-6, cy - 2, 8, 0.2, 2.6); c.stroke(); c.beginPath(); c.arc(10, cy - 2, 8, 0.5, 2.9); c.stroke();
        break;
      case 'pantera':
        c.strokeStyle = '#c0c0d0'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-12, ombro + 4); c.lineTo(2, cy + 4); c.lineTo(16, ombro + 4); c.stroke();
        c.strokeStyle = 'rgba(157,78,221,.7)'; c.beginPath(); c.moveTo(-8, ombro + 6); c.lineTo(2, cy + 10); c.lineTo(12, ombro + 6); c.stroke();
        break;
      case 'policia':
        G.gfx.star(c, -6, cy - 2, 4, '#ffd166', -Math.PI / 2);
        c.fillStyle = '#14213d'; c.fillRect(4, cy - 4, 8, 6);
        break;
      case 'venom': {
        c.fillStyle = '#f8f9fa';
        c.beginPath(); c.moveTo(2, cy - 10); c.lineTo(6, cy); c.lineTo(2, cy + 8); c.lineTo(-2, cy); c.closePath(); c.fill();
        c.strokeStyle = '#f8f9fa'; c.lineWidth = 4; c.lineCap = 'round';
        for (const s of [-1, 1]) {
          c.beginPath(); c.moveTo(2, cy - 4); c.quadraticCurveTo(2 + s * 12, cy - 12, 2 + s * 22 * L / 1.5, ombro + 2); c.stroke();
          c.beginPath(); c.moveTo(2, cy + 4); c.quadraticCurveTo(2 + s * 12, cy + 12, 2 + s * 16 * L / 1.5, anca + 8); c.stroke();
        }
        break;
      }
      case 'loki':
        c.strokeStyle = '#e0a526'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, ombro + 4); c.lineTo(2, cy + 8); c.lineTo(14, ombro + 4); c.stroke();
        break;
      case 'bata':   // a bata de cientista do Lagarto
        c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-8, ombro + 2); c.lineTo(2, cy + 8); c.lineTo(12, ombro + 2); c.moveTo(2, cy + 8); c.lineTo(2, anca + 4); c.stroke();
        c.fillStyle = '#5fb041'; c.beginPath(); c.moveTo(-6, ombro + 2); c.lineTo(2, cy + 4); c.lineTo(10, ombro + 2); c.closePath(); c.fill();
        c.strokeRect(6, cy + 4, 8, 7);
        break;
      case 'placas':
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2;
        for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-12 * L, cy - 4 + i * 11); c.quadraticCurveTo(2, cy + 2 + i * 11, 15 * L, cy - 4 + i * 11); c.stroke(); }
        break;
      case 'raio':   // o raio amarelo do Electro
        c.fillStyle = '#ffd60a'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-8, ombro + 4); c.lineTo(8, ombro + 4); c.lineTo(0, cy + 2); c.lineTo(10, cy + 2); c.lineTo(-6, anca + 2); c.lineTo(0, cy + 10); c.lineTo(-10, cy + 10); c.closePath(); c.fill(); c.stroke();
        break;
      case 'thanos':
        c.fillStyle = '#e0a526'; G.gfx.rr(c, -10 * L, ombro + 4, 24 * L, 16, 5); c.fill(); c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke();
        break;
      case 'duende':
        c.fillStyle = '#7b2cbf'; c.beginPath(); c.moveTo(-12, ombro + 4); c.lineTo(16, ombro + 4); c.lineTo(2, cy + 14); c.closePath(); c.fill();
        c.fillStyle = '#ffd166'; c.beginPath(); c.arc(2, anca - 4, 3, 0, TAU); c.fill();
        break;
      case 'ultron':
        c.strokeStyle = '#6c757d'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, cy); c.lineTo(14, cy); c.moveTo(2, ombro + 4); c.lineTo(2, anca + 2); c.stroke();
        c.fillStyle = '#ff2d2d'; c.beginPath(); c.arc(2, cy, 3, 0, TAU); c.fill();
        break;
      default: break;
    }
  }

  function olhos(c, x1, x2, y, r, expr, cor) {
    for (const x of [x1, x2]) {
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, r * 0.75, r, 0, 0, TAU); c.fill();
      c.strokeStyle = CONTORNO; c.lineWidth = 1.5; c.stroke();
      if (expr === 'tonto') {
        c.strokeStyle = CONTORNO; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r * 0.5, 0, 5); c.stroke();
      } else {
        c.fillStyle = cor || '#22223b'; c.beginPath(); c.arc(x + r * 0.25, y + (expr === 'ri' ? -r * 0.1 : 0), r * 0.45, 0, TAU); c.fill();
      }
    }
    c.strokeStyle = CONTORNO; c.lineWidth = 2.2; c.lineCap = 'round';
    if (expr === 'bravo' || expr === 'zangado') {
      c.beginPath(); c.moveTo(x1 - r, y - r * 1.5); c.lineTo(x1 + r, y - r * 1.05); c.stroke();
      c.beginPath(); c.moveTo(x2 - r, y - r * 1.05); c.lineTo(x2 + r, y - r * 1.5); c.stroke();
    } else if (expr === 'surpreso') {
      c.beginPath(); c.arc(x1, y - r * 1.6, r * 0.8, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      c.beginPath(); c.arc(x2, y - r * 1.6, r * 0.8, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    }
  }
  function boca(c, x, y, w, expr) {
    c.strokeStyle = CONTORNO; c.lineWidth = 2; c.lineCap = 'round';
    if (expr === 'ri' || expr === 'feliz') {
      c.fillStyle = '#7f1d1d'; c.beginPath(); c.arc(x, y - 1, w, 0.1, Math.PI - 0.1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffffff'; c.fillRect(x - w * 0.6, y - 1, w * 1.2, 2.5);
    } else if (expr === 'surpreso' || expr === 'tonto') {
      c.fillStyle = '#7f1d1d'; c.beginPath(); c.ellipse(x, y + 1, w * 0.45, w * 0.6, 0, 0, TAU); c.fill(); c.stroke();
    } else if (expr === 'zangado') {
      c.beginPath(); c.moveTo(x - w, y + 1); c.quadraticCurveTo(x - w / 2, y - 3, x, y + 1); c.quadraticCurveTo(x + w / 2, y + 5, x + w, y); c.stroke();
    } else {
      c.beginPath(); c.arc(x, y + w * 0.9, w, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
    }
  }

  function cabeca(c, P, o, hx, hy, r, pele) {
    const ex = o.expr || 'bravo', t = o.t || 0;
    c.fillStyle = P.pele ? pele : P.fato; c.fillRect(hx - 6, hy + r - 4, 10, 8);   // o pescoço
    switch (P.cara) {
      case 'venom': {
        const R = r * 1.3;
        bola(c, hx, hy, R, P.fato);
        c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(hx - R * 0.35, hy - R * 0.5, R * 0.32, R * 0.15, -0.6, 0, TAU); c.fill();
        const ab = o.boca || 0;
        // os olhos grandes e brancos
        c.fillStyle = '#ffffff'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
        if (ex === 'tonto') {
          c.lineWidth = 3; c.strokeStyle = '#ffffff';
          c.beginPath(); c.arc(hx - R * 0.02, hy - R * 0.32, R * 0.18, 0, 5.5); c.stroke();
          c.beginPath(); c.arc(hx + R * 0.58, hy - R * 0.34, R * 0.16, 0, 5.5); c.stroke();
        } else {
          c.beginPath(); c.ellipse(hx - R * 0.02, hy - R * 0.32, R * 0.36, R * 0.2, -0.55, 0, TAU); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(hx + R * 0.6, hy - R * 0.34, R * 0.3, R * 0.17, 0.55, 0, TAU); c.fill(); c.stroke();
        }
        // o sorriso cheio de dentes
        const mx0 = hx - R * 0.3, mx1 = hx + R * 1.0, my = hy + R * 0.12;
        c.fillStyle = '#5c0f1f';
        c.beginPath(); c.moveTo(mx0, my); c.quadraticCurveTo((mx0 + mx1) / 2, my + R * 0.18, mx1, my - R * 0.08);
        c.quadraticCurveTo(hx + R * 0.55, my + R * (0.62 + ab * 0.3), mx0, my); c.closePath(); c.fill();
        c.strokeStyle = CONTORNO; c.lineWidth = 1.5; c.stroke();
        // a língua cor-de-rosa
        const lx = hx + R * 0.55, ly = my + R * 0.3;
        c.strokeStyle = '#ff5d8f'; c.lineWidth = 6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx + R * 0.6, ly + R * 0.2 + Math.sin(t * 6) * 4, lx + R * (0.85 + ab * 0.3), ly + R * 0.65 + Math.sin(t * 5) * 5); c.stroke();
        // os dentes (redondinhos)
        c.fillStyle = '#ffffff';
        for (let i = 0; i < 6; i++) {
          const f = (i + 0.5) / 6, x = lerp(mx0, mx1, f), y = my + Math.sin(f * Math.PI) * R * 0.09 - f * R * 0.08;
          c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.lineTo(x, y + 6); c.closePath(); c.fill();
        }
        for (let i = 0; i < 4; i++) {
          const f = (i + 0.7) / 5.2, x = lerp(mx0 + R * 0.15, mx1 - R * 0.2, f), y = my + R * (0.28 + ab * 0.15) * Math.sin(f * Math.PI) + 2;
          c.beginPath(); c.moveTo(x - 2.5, y); c.lineTo(x + 2.5, y); c.lineTo(x, y - 5); c.closePath(); c.fill();
        }
        break;
      }
      case 'venompol': {
        // o Venom-polícia: cabeça de gosma, olhos brancos, um sorriso simpático e o boné
        const R = r * 1.1;
        bola(c, hx, hy, R, P.fato);
        c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(hx - R * 0.4, hy - R * 0.2, R * 0.2, R * 0.12, -0.6, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(hx + R * 0.02, hy - R * 0.12, R * 0.3, R * 0.2, -0.35, 0, TAU); c.fill(); c.stroke();
        c.beginPath(); c.ellipse(hx + R * 0.62, hy - R * 0.14, R * 0.26, R * 0.18, 0.35, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#5c0f1f'; c.beginPath(); c.arc(hx + R * 0.35, hy + R * 0.3, R * 0.38, 0.15, Math.PI - 0.15); c.closePath(); c.fill();
        c.fillStyle = '#ffffff';
        for (let i = 0; i < 4; i++) { const x = hx + R * (0.08 + i * 0.18); c.beginPath(); c.moveTo(x - 2, hy + R * 0.33); c.lineTo(x + 2, hy + R * 0.33); c.lineTo(x, hy + R * 0.45); c.closePath(); c.fill(); }
        c.fillStyle = '#ff5d8f'; c.beginPath(); c.ellipse(hx + R * 0.38, hy + R * 0.56, R * 0.14, R * 0.08, 0, 0, TAU); c.fill();
        // o boné de polícia
        c.fillStyle = '#1d3557'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
        c.beginPath(); c.arc(hx, hy - R * 0.45, R * 0.95, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#14213d'; c.beginPath(); c.moveTo(hx - R * 0.1, hy - R * 0.5); c.lineTo(hx + R * 1.35, hy - R * 0.42); c.lineTo(hx + R * 0.9, hy - R * 0.3); c.lineTo(hx - R * 0.1, hy - R * 0.36); c.closePath(); c.fill();
        G.gfx.star(c, hx + R * 0.15, hy - R * 0.9, R * 0.22, '#ffd166', -Math.PI / 2);
        break;
      }
      case 'aranha': {
        bola(c, hx, hy, r, '#d62828');
        c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1;
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.beginPath(); c.moveTo(hx + r * 0.3, hy); c.lineTo(hx + r * 0.3 + Math.cos(a) * r, hy + Math.sin(a) * r); c.stroke(); }
        c.beginPath(); c.arc(hx + r * 0.3, hy, r * 0.5, 0, TAU); c.stroke();
        const ap = ex === 'bravo' || ex === 'zangado' ? 0.55 : 0.85;
        for (const [x, rot] of [[hx - r * 0.05, -0.5], [hx + r * 0.62, 0.5]]) {
          c.save(); c.translate(x, hy - r * 0.15); c.rotate(rot);
          c.fillStyle = '#111111'; c.beginPath(); c.ellipse(0, 0, r * 0.36, r * 0.42 * ap, 0, 0, TAU); c.fill();
          c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, r * 0.26, r * 0.32 * ap, 0, 0, TAU); c.fill();
          c.restore();
        }
        break;
      }
      case 'pantera': {
        bola(c, hx, hy, r, '#1c1c26');
        for (const x of [hx - r * 0.55, hx + r * 0.35]) { c.fillStyle = '#1c1c26'; c.beginPath(); c.moveTo(x - 4, hy - r * 0.75); c.lineTo(x, hy - r * 1.3); c.lineTo(x + 5, hy - r * 0.78); c.closePath(); c.fill(); c.strokeStyle = CONTORNO; c.lineWidth = 1.5; c.stroke(); }
        c.fillStyle = '#e9ecef';
        for (const [x, rot] of [[hx - r * 0.02, -0.4], [hx + r * 0.6, 0.4]]) { c.save(); c.translate(x, hy - r * 0.15); c.rotate(rot); c.beginPath(); c.ellipse(0, 0, r * 0.28, ex === 'bravo' ? r * 0.12 : r * 0.18, 0, 0, TAU); c.fill(); c.restore(); }
        c.strokeStyle = '#9d4edd'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + r * 0.3, hy - r * 0.95); c.lineTo(hx + r * 0.3, hy - r * 0.35); c.stroke();
        break;
      }
      case 'ferro': {
        bola(c, hx, hy, r, '#b5121b');
        c.fillStyle = '#e8b923'; c.beginPath(); c.ellipse(hx + r * 0.35, hy + r * 0.05, r * 0.65, r * 0.85, 0, 0, TAU); c.fill(); c.strokeStyle = CONTORNO; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = '#caf0f8';
        c.fillRect(hx - r * 0.05, hy - r * 0.3, r * 0.38, r * 0.16); c.fillRect(hx + r * 0.5, hy - r * 0.3, r * 0.38, r * 0.16);
        c.strokeStyle = CONTORNO; c.beginPath(); c.moveTo(hx + r * 0.1, hy + r * 0.45); c.lineTo(hx + r * 0.7, hy + r * 0.45); c.stroke();
        break;
      }
      case 'ultron': {
        bola(c, hx, hy, r, '#b8c0cc');
        c.fillStyle = '#ff2d2d';
        c.beginPath(); c.ellipse(hx + r * 0.05, hy - r * 0.2, r * 0.22, r * 0.12, -0.3, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(hx + r * 0.65, hy - r * 0.2, r * 0.2, r * 0.11, 0.3, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(hx, hy + r * 0.35); c.quadraticCurveTo(hx + r * 0.4, hy + r * 0.6, hx + r * 0.8, hy + r * 0.3); c.lineTo(hx + r * 0.7, hy + r * 0.45); c.quadraticCurveTo(hx + r * 0.4, hy + r * 0.7, hx + r * 0.1, hy + r * 0.5); c.closePath(); c.fill();
        break;
      }
      default: {
        // caras com pele: capitão, thor, hulk, polícia, loki, thanos, duende, caveira (e os mauzões do esgoto)
        if (P.cara === 'electro') {   // a máscara de estrela amarela do Electro, atrás da cara
          c.save(); c.translate(hx, hy - r * 0.1); c.rotate(Math.sin(t * 3) * 0.08);
          c.fillStyle = '#ffd60a'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
          c.beginPath();
          for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 1.05 : r * 2.0; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          c.closePath(); c.fill(); c.stroke();
          c.restore();
        }
        bola(c, hx, hy, r * (P.cara === 'hulk' ? 1.08 : (P.cara === 'rino' ? 1.15 : 1)), pele);
        if (P.cara === 'lagarto') {
          c.fillStyle = pele; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
          c.beginPath(); c.ellipse(hx + r * 0.95, hy + r * 0.3, r * 0.8, r * 0.45, 0.1, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = 'rgba(0,0,0,.18)';
          for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(hx - r * 0.4 + (i % 2) * r * 0.4, hy - r * 0.55 + Math.floor(i / 2) * r * 0.35, r * 0.12, 0, TAU); c.fill(); }
          c.fillStyle = '#1b4332'; c.beginPath(); c.arc(hx + r * 1.5, hy + r * 0.18, r * 0.07, 0, TAU); c.fill();
        } else if (P.cara === 'rino') {
          c.fillStyle = '#f1f3f5'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(hx + r * 0.7, hy + r * 0.1); c.quadraticCurveTo(hx + r * 1.6, hy - r * 0.1, hx + r * 1.7, hy - r * 1.2); c.quadraticCurveTo(hx + r * 1.15, hy - r * 0.5, hx + r * 0.55, hy - r * 0.35); c.closePath(); c.fill(); c.stroke();
          for (const s of [-0.7, 0.1]) { c.fillStyle = pele; c.beginPath(); c.ellipse(hx + r * s, hy - r * 1.05, r * 0.2, r * 0.32, s, 0, TAU); c.fill(); c.stroke(); }
        }
        if (P.cara === 'thor') {
          c.fillStyle = P.cabelo; c.beginPath(); c.arc(hx - 2, hy - 2, r * 1.05, Math.PI * 0.75, Math.PI * 1.95); c.lineTo(hx - r * 1.3, hy + r * 1.6); c.lineTo(hx - r * 0.6, hy + r * 0.4); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(hx - r * 0.1, hy + r * 0.55); c.quadraticCurveTo(hx + r * 0.5, hy + r * 1.25, hx + r * 0.95, hy + r * 0.4); c.lineTo(hx + r * 0.7, hy + r * 0.75); c.quadraticCurveTo(hx + r * 0.4, hy + r * 0.85, hx + r * 0.05, hy + r * 0.7); c.closePath(); c.fill();
        } else if (P.cara === 'hulk') {
          c.fillStyle = P.cabelo; c.beginPath(); c.arc(hx - 1, hy - 3, r * 1.1, Math.PI * 0.85, Math.PI * 1.9);
          for (let i = 0; i < 5; i++) c.lineTo(hx + r * 0.9 - i * r * 0.45, hy - r * (0.65 + (i % 2) * 0.3));
          c.closePath(); c.fill();
        } else if (P.cara === 'loki') {
          c.fillStyle = P.cabelo; c.beginPath(); c.arc(hx - 2, hy, r * 1.02, Math.PI * 0.6, Math.PI * 1.7); c.lineTo(hx - r * 1.1, hy + r * 1.5); c.closePath(); c.fill();
        }
        const eExpr = o.colado ? (Math.sin(t * 2 + hx) > 0 ? 'ri' : 'zangado') : ex;
        olhos(c, hx + r * 0.05, hx + r * 0.62, hy - r * 0.15, r * 0.24, eExpr === 'ri' ? 'feliz' : eExpr, P.cara === 'duende' ? '#f4a261' : null);
        boca(c, hx + r * 0.42, hy + r * 0.48, r * 0.32, eExpr);
        if (P.cara === 'capitao') {
          c.fillStyle = '#1d4e89'; c.beginPath(); c.arc(hx, hy, r + 1, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(hx + r, hy - r * 0.05); c.lineTo(hx - r, hy - r * 0.05); c.closePath(); c.fill();
          c.strokeStyle = CONTORNO; c.lineWidth = 1.5; c.stroke();
          c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(hx + r * 0.05, hy - r * 0.2, r * 0.17, r * 0.2, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(hx + r * 0.62, hy - r * 0.2, r * 0.15, r * 0.19, 0, 0, TAU); c.fill();
          c.fillStyle = '#22223b'; c.beginPath(); c.arc(hx + r * 0.1, hy - r * 0.2, r * 0.09, 0, TAU); c.fill(); c.beginPath(); c.arc(hx + r * 0.67, hy - r * 0.2, r * 0.09, 0, TAU); c.fill();
          G.gfx.label(c, 'A', hx + r * 0.3, hy - r * 0.68, r * 0.7, '#ffffff', 'center', 'none');
          c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(hx - r * 0.75, hy - r * 0.5); c.lineTo(hx - r * 1.2, hy - r * 0.85); c.lineTo(hx - r * 0.85, hy - r * 0.2); c.closePath(); c.fill();
        } else if (P.cara === 'policia') {
          c.fillStyle = '#14213d'; c.beginPath(); c.arc(hx, hy - r * 0.35, r * 1.02, Math.PI, TAU); c.closePath(); c.fill();
          c.fillRect(hx - r * 0.2, hy - r * 0.45, r * 1.5, r * 0.22);
          G.gfx.star(c, hx + r * 0.2, hy - r * 0.85, r * 0.22, '#ffd166', -Math.PI / 2);
        } else if (P.cara === 'loki') {
          c.fillStyle = '#e0a526'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
          c.beginPath(); c.arc(hx, hy - r * 0.2, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); c.stroke();
          for (const s of [-1, 1]) {
            const bx = hx + s * r * 0.55;
            c.beginPath(); c.moveTo(bx - 3, hy - r * 0.8); c.quadraticCurveTo(bx + s * r * 0.9, hy - r * 1.6, bx + s * r * 0.4, hy - r * 2.6); c.quadraticCurveTo(bx + s * r * 0.2, hy - r * 1.5, bx + 4, hy - r * 0.8); c.closePath(); c.fill(); c.stroke();
          }
        } else if (P.cara === 'thanos') {
          c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5;
          for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(hx + r * (0.2 + i * 0.2), hy + r * 0.7); c.lineTo(hx + r * (0.2 + i * 0.2), hy + r * 0.95); c.stroke(); }
          c.fillStyle = '#e0a526'; c.beginPath(); c.arc(hx - 1, hy - r * 0.1, r * 1.06, Math.PI * 0.95, Math.PI * 1.9); c.lineTo(hx - r * 0.3, hy + r * 0.5); c.closePath(); c.fill();
          c.strokeStyle = CONTORNO; c.stroke();
        } else if (P.cara === 'duende') {
          c.fillStyle = '#7b2cbf'; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(hx - r * 1.05, hy - r * 0.2); c.quadraticCurveTo(hx - r * 0.6, hy - r * 1.4, hx - r * 1.6, hy - r * 2.0); c.quadraticCurveTo(hx + r * 0.2, hy - r * 1.6, hx + r * 1.02, hy - r * 0.35); c.closePath(); c.fill(); c.stroke();
        } else if (P.cara === 'escorpiao') {
          // o capacete verde com uma crista
          c.fillStyle = P.fato; c.strokeStyle = CONTORNO; c.lineWidth = 1.5;
          c.beginPath(); c.arc(hx, hy - r * 0.15, r * 1.06, Math.PI * 0.92, Math.PI * 2.04); c.lineTo(hx + r * 0.95, hy - r * 0.42); c.lineTo(hx - r * 1.0, hy - r * 0.42); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#95d5b2'; c.beginPath(); c.moveTo(hx - r * 0.6, hy - r * 1.05); c.quadraticCurveTo(hx, hy - r * 1.7, hx + r * 0.5, hy - r * 1.08); c.closePath(); c.fill(); c.stroke();
        } else if (P.cara === 'electro') {
          c.fillStyle = '#2d6a4f'; c.beginPath(); c.arc(hx, hy - r * 0.3, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill();
          c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(hx - r * 0.2, hy - r * 1.15); c.lineTo(hx + r * 0.15, hy - r * 0.7); c.lineTo(hx - r * 0.05, hy - r * 0.7); c.lineTo(hx + r * 0.25, hy - r * 0.3); c.lineTo(hx - r * 0.25, hy - r * 0.8); c.lineTo(hx - r * 0.05, hy - r * 0.8); c.closePath(); c.fill();
        } else if (P.cara === 'caveira') {
          c.fillStyle = '#3d0a0a';
          c.beginPath(); c.ellipse(hx + r * 0.05, hy - r * 0.15, r * 0.24, r * 0.3, 0, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(hx + r * 0.62, hy - r * 0.15, r * 0.22, r * 0.28, 0, 0, TAU); c.fill();
          c.fillStyle = '#ffffff'; c.beginPath(); c.arc(hx + r * 0.1, hy - r * 0.15, r * 0.08, 0, TAU); c.fill(); c.beginPath(); c.arc(hx + r * 0.66, hy - r * 0.15, r * 0.08, 0, TAU); c.fill();
        }
      }
    }
  }

  function casulo(c, t, k, f) {
    const w = Math.sin(t * 8) * 3;
    c.save(); c.rotate(Math.sin(t * 7) * 0.06);
    c.fillStyle = '#141419'; c.strokeStyle = CONTORNO; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(w * 0.3, -46, 27 + Math.abs(w), 48, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-24, -76 + i * 22); c.quadraticCurveTo(0, -66 + i * 22 + w, 24, -80 + i * 22); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-10, -64, 5, 13, -0.3, 0, TAU); c.fill();
    c.fillStyle = '#141419';
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-14 + i * 14, 2 + ((t * 2 + i) % 1) * 8, 4, 0, TAU); c.fill(); }
    // os pés a espernear
    c.fillStyle = '#141419';
    c.beginPath(); c.ellipse(-8, -4 + Math.sin(t * 12) * 3, 7, 5, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(9, -4 - Math.sin(t * 12) * 3, 7, 5, 0, 0, TAU); c.fill();
    c.restore();
  }
  function manchas(c, f, t) {
    const pos = [[-6, -70], [8, -50], [-4, -30], [10, -84], [-10, -14], [4, -60]];
    const n = Math.ceil(f * pos.length);
    c.fillStyle = '#141419';
    for (let i = 0; i < n; i++) { c.beginPath(); c.arc(pos[i][0], pos[i][1], 6 + f * 4, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.3)';
    for (let i = 0; i < n; i++) { c.beginPath(); c.arc(pos[i][0] - 2, pos[i][1] - 2, 1.8, 0, TAU); c.fill(); }
  }

  function heroi(c, e, t) {
    if (e.x < camX - 200 || e.x > camX + vw() + 200) return;
    const k = e.k * (e.comido && vn.come && vn.come.e === e ? Math.max(0.35, 1 - vn.come.t * 1.3) : 1);
    if (e.bom) { amigoAcena(c, e, t); return; }
    c.save(); c.translate(e.x, e.y);
    if (e.bolha > 0) {
      c.fillStyle = 'rgba(144,224,239,.3)'; c.strokeStyle = 'rgba(76,201,240,.9)'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, -60 * k, 72 * k, 0, TAU); c.fill(); c.stroke();
    }
    c.save();
    c.scale(e.dir * k, k);
    if (e.chefe && !e.colado) { c.fillStyle = 'rgba(255,214,10,.25)'; c.beginPath(); c.ellipse(0, -2, 40, 8, 0, 0, TAU); c.fill(); }
    const P = e.pele ? Object.assign({}, e.H.P, { pele: e.pele, maos: e.pele }) : e.H.P;
    const voa = e.H.voa && !e.colado && e.estado !== 'salto';
    let expr = 'bravo';
    if (e.colado) expr = 'zangado';
    else if (e.tonto > 0 || e.bolha > 0) expr = 'tonto';
    else if (e.confuso > 0) expr = 'surpreso';
    const o = { t: e.t, passo: e.passo, anda: Math.abs(e.vx) > 20 && e.noChao, ar: !e.noChao && !voa, voa: voa, expr: expr, junto: !!e.colado,
      levanta: e.estado === 'prepara' && ['escudo', 'martelo', 'trovao', 'smash'].indexOf(e.atk) >= 0,
      mira: e.estado === 'prepara' && ['teia', 'raio', 'rede'].indexOf(e.atk) >= 0 ? Math.atan2(-((e.alvo ? e.alvo.y - 60 * e.alvo.k : vnCentro().y) - (e.y - 86 * k)), Math.abs((e.alvo ? e.alvo.x : vn.x) - e.x)) : null,
      semEscudo: tiros.some(function (p) { return p.dono === e && p.tipo === 'escudo'; }),
      semMartelo: tiros.some(function (p) { return p.dono === e && p.tipo === 'martelo'; }),
      colado: !!e.colado };
    if (e.estado === 'dash' && e.atk === 'garras') o.mira = 0.2;
    if (e.estado === 'salto' && e.atk === 'balanca') o.mira = 1.3;
    if (e.colado && e.colado !== Infinity && e.colado < 1.6) c.translate(Math.sin(t * 40) * 2.5, 0);   // está quase a soltar-se
    pessoa(c, P, o);
    if (e.colado) casulo(c, t + e.id, k);
    else if (e.gosma > 0.05) manchas(c, e.gosma / e.need, t);
    c.restore();
    // avisos por cima da cabeça
    if (e.estado === 'prepara' && !e.colado) G.gfx.label(c, '!', 0, -150 * k, 26, '#e63946', 'center');
    if (e.tonto > 0) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; G.gfx.star(c, Math.cos(a) * 20, -138 * k + Math.sin(a) * 5, 5, '#ffd166', a); }
    if (e.confuso > 0) G.gfx.label(c, '?', Math.sin(t * 4) * 10, -150 * k, 24, '#52b788', 'center');
    if (e.estado === 'salto' && e.atk === 'balanca' && e.ancora) {
      c.strokeStyle = '#f8f9fa'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(e.dir * 20 * k, -110 * k); c.lineTo(e.ancora.x - e.x, e.ancora.y - e.y); c.stroke();
    }
    // a barra da gosma por cima
    if (!e.colado && e.gosma > 0.05 && !e.chefe && !e.mauzao) barra(c, 0, -170 * k, 46, e.gosma / e.need, '#141419');
    if (e.colado && e.colado !== Infinity && !e.chefe) barra(c, 0, -170 * k, 46, e.colado / e.soltaT, '#9d4edd');
    if (e.mauzao && !e.acordado) G.gfx.label(c, 'Zzz', 20 + Math.sin(t * 2) * 6, -165 * k - (t * 12) % 20, 22, '#ffffff', 'center');
    c.restore();
  }
  // o mauzão preso que ficou bonzinho: sorri e acena
  function amigoAcena(c, e, t) {
    const k = e.k;
    c.save(); c.translate(e.x, e.H.voa ? Math.min(e.y, -40) : e.y); c.scale(e.dir * k, k);
    pessoa(c, e.H.P, { t: e.t, expr: 'feliz', mira: Math.PI / 2 - 2.4 - Math.sin(t * 8) * 0.45, voa: !!e.H.voa });
    c.restore();
    if (Math.sin(t * 2 + e.id) > 0.6) G.gfx.heart(c, e.x + 30, e.y - 160 * k - (t * 20) % 20, 20, '#ff5d8f');
  }

  function ajudante(c, a, t) {
    if (a.x < camX - 100 || a.x > camX + vw() + 100) return;
    const k = 0.82;
    c.save(); c.translate(a.x, a.y);
    c.fillStyle = 'rgba(0,0,0,.2)'; if (a.noChao) { c.beginPath(); c.ellipse(0, 2, 24, 5, 0, 0, TAU); c.fill(); }
    c.scale(a.dir * k, k);
    pessoa(c, VPOL_P, { t: a.t, passo: a.passo, anda: Math.abs(a.vx) > 20 && a.noChao, ar: !a.noChao, expr: 'feliz', mira: a.tiroT > 0 ? 0.25 : null,
      danca: fase === 'passa' && a.noChao && Math.abs(a.vx) < 20 });
    c.restore();
  }

  function carro(c, e, t) {
    if (e.x < camX - 300 || e.x > camX + vw() + 300) return;
    c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 2, 80, 8, 0, 0, TAU); c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 3;
    c.fillStyle = '#f8f9fa'; G.gfx.rr(c, -78, -52, 156, 36, 12); c.fill(); c.stroke();
    c.fillStyle = '#1d3557'; c.fillRect(-76, -38, 152, 10);
    c.fillStyle = '#f8f9fa'; c.beginPath(); c.moveTo(-44, -52); c.lineTo(-30, -78); c.lineTo(30, -78); c.lineTo(50, -52); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#bde0fe'; c.beginPath(); c.moveTo(-36, -54); c.lineTo(-26, -73); c.lineTo(-4, -73); c.lineTo(-4, -54); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(4, -54); c.lineTo(4, -73); c.lineTo(26, -73); c.lineTo(42, -54); c.closePath(); c.fill(); c.stroke();
    c.save(); c.scale(e.dir, 1); G.gfx.label(c, 'POLÍCIA', 0, -24, 12, '#1d3557', 'center', 'none'); c.restore();
    const pisca = !e.colado && Math.floor(t * 6) % 2;
    c.fillStyle = e.colado ? '#6c757d' : (pisca ? '#e63946' : '#4cc9f0'); c.fillRect(-16, -86, 14, 8);
    c.fillStyle = e.colado ? '#6c757d' : (pisca ? '#4cc9f0' : '#e63946'); c.fillRect(2, -86, 14, 8);
    for (const x of [-48, 48]) {
      bola(c, x, -12, 14, '#212529'); bola(c, x, -12, 6, '#adb5bd');
    }
    if (e.colado) {
      c.fillStyle = '#141419';
      for (const x of [-48, 48]) { c.beginPath(); c.ellipse(x, -6, 26, 14, 0, 0, TAU); c.fill(); }
      c.beginPath(); c.ellipse(0, -80, 46, 14, 0, 0, TAU); c.fill();
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-30 + i * 20, -66 + Math.sin(t * 3 + i) * 3, 6, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-16, -84, 10, 3, 0, 0, TAU); c.fill();
    } else if (e.gosma > 0.05) {
      c.fillStyle = '#141419';
      const n = Math.ceil(e.gosma / e.need * 5);
      for (let i = 0; i < n; i++) { c.beginPath(); c.arc(-60 + i * 28, -40 + (i % 2) * 14, 8, 0, TAU); c.fill(); }
    }
    c.restore();
    if (e.tonto > 0) G.gfx.label(c, '💫', e.x, e.y - 110, 22, '#ffd166', 'center', 'none');
  }

  function aliado(c, a, t) {
    const k = a.k;
    c.save(); c.translate(a.x, a.y); c.scale(a.dir * k, k);
    const voa = !!a.A.voa;
    const bc = a.alvo || null;
    const o = { t: a.t, passo: a.passo, anda: Math.abs(a.vx) > 20 && !voa, voa: voa, expr: a.tonto > 0 ? 'tonto' : 'ri',
      mira: a.tiroT > 0 && a.A.tiro !== 'empurra' ? 0.2 : null, levanta: a.estado === 'empurra', danca: fase === 'passa' && !voa };
    pessoa(c, a.A.P, o);
    c.restore();
    if (a.tonto > 0) for (let i = 0; i < 3; i++) { const an = t * 5 + i * 2.1; G.gfx.star(c, a.x + Math.cos(an) * 20, a.y - 138 * k + Math.sin(an) * 5, 5, '#ffd166', an); }
    if (bc && a.estado === 'empurra') G.gfx.label(c, '💪', a.x, a.y - 150 * k, 20, '#ffffff', 'center', 'none');
  }

  function desenhaVenom(c, t) {
    if (vn.esconde > 0) {
      bueiro(c, vn.x, 0, true);
      const sobe = vn.esconde < 0.6 ? (0.6 - vn.esconde) / 0.6 : (vn.esconde > DIF.ESCONDE - 0.5 ? (vn.esconde - (DIF.ESCONDE - 0.5)) / 0.5 : 0);
      c.save(); c.beginPath(); c.rect(vn.x - 60, -300, 120, 322); c.clip();
      c.save(); c.translate(vn.x, 30 - 34 * Math.max(0.45, sobe)); c.scale(1.1 * vk() / 1.3, 1.1 * vk() / 1.3);
      // os olhos a espreitar do esgoto
      c.fillStyle = '#141419'; c.beginPath(); c.ellipse(0, -10, 30, 22, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.ellipse(-10, -16, 9, 5, -0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(10, -16, 9, 5, 0.5, 0, TAU); c.fill();
      c.restore(); c.restore();
      const f = 1 - vn.esconde / DIF.ESCONDE;
      barra(c, vn.x, -60, 70, f, '#141419');
      G.gfx.label(c, '🫧', vn.x + 30, -80 - (t * 40) % 40, 18, '#ffffff', 'center', 'none');
      return;
    }
    const k = vk();
    if (vn.cai) {
      // a cair pela tampa abaixo (só se vê a parte de cima do chão)
      const f = clamp(vn.cai.t / 0.55, 0, 1);
      c.save(); c.beginPath(); c.rect(vn.x - 200, -900, 400, 918); c.clip();
      c.save(); c.translate(vn.x, f * f * 150 * k * 1.4); c.scale(vn.dir * k, k);
      pessoa(c, VENOM_P, { t: vn.t, cima: true, expr: 'feliz', boca: 1 });
      c.restore(); c.restore();
      bueiro(c, vn.x, 0, true);
      return;
    }
    const pisca = vn.inv > 0 && Math.floor(t * 14) % 2 === 0 && vn.inv < DIF.INVUL && !vn.sobe;
    // o choque do Electro (um anel de faíscas)
    if (vn.choque) {
      const f = vn.choque.t / 0.5, c0 = vnCentro(), R = 50 + f * vn.choque.R;
      c.globalAlpha = 1 - f;
      c.strokeStyle = '#ffd60a'; c.lineWidth = 5; c.lineJoin = 'miter';
      c.beginPath();
      for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = R + (i % 2 ? 14 : -14); c.lineTo(c0.x + Math.cos(a) * rr, c0.y + Math.sin(a) * rr); }
      c.stroke();
      c.globalAlpha = 1;
    }
    // a cauda do Lagarto a varrer o chão
    if (vn.cauda) {
      const f = vn.cauda.t / 0.4, R = DIF.LAGARTO_R * k / DIF.TAM;
      const a0 = vn.dir > 0 ? Math.PI : 0, a1 = a0 + (vn.dir > 0 ? -1 : 1) * Math.PI * f;
      c.lineCap = 'round';
      c.globalAlpha = 1 - f * 0.6;
      c.beginPath(); c.arc(vn.x, vn.y - 30, R * 0.9, Math.min(a0, a1), Math.max(a0, a1));
      c.strokeStyle = 'rgba(149,213,178,.5)'; c.lineWidth = 30; c.stroke();
      c.strokeStyle = CONTORNO; c.lineWidth = 16; c.stroke();
      c.strokeStyle = '#141419'; c.lineWidth = 11; c.stroke();
      c.globalAlpha = 1;
      bola(c, vn.x + Math.cos(a1) * R * 0.9, vn.y - 30 + Math.sin(a1) * R * 0.9, 9, '#141419');
    }
    // a investida do Rino (riscos de velocidade)
    if (vn.invest > 0) {
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const y = vn.y - (30 + i * 34) * k, x = vn.x - vn.dir * (70 + (i % 2) * 30) * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x - vn.dir * 70, y); c.stroke(); }
    }
    // a deslizar (riscos de velocidade rente ao chão)
    if (vn.desliza) {
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5; c.lineCap = 'round';
      const d = vn.desliza.dir;
      for (let i = 0; i < 3; i++) { const y = vn.y - (8 + i * 18) * k, x = vn.x - d * (60 + (i % 2) * 24) * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x - d * 60, y); c.stroke(); }
    }
    // o tentáculo que vai buscar o polícia para o "NHAC!"
    if (vn.come && !vn.come.nhac) {
      const m = bocaVn(), ec = eCentro(vn.come.e);
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(m.x, m.y); c.quadraticCurveTo((m.x + ec.x) / 2, Math.min(m.y, ec.y) - 40 + Math.sin(t * 25) * 8, ec.x, ec.y);
      c.strokeStyle = CONTORNO; c.lineWidth = 13; c.stroke();
      c.strokeStyle = '#141419'; c.lineWidth = 9; c.stroke();
      bola(c, ec.x, ec.y, 13, '#141419');
    }
    // o combo de tentáculos a esticar e a voltar
    for (const ch of vn.chic) chicote(c, ch, k, t);
    // os tentáculos que agarram ou puxam
    if (vn.tent) {
      const sx = vn.x + vn.dir * 18 * k, sy = vn.y - 86 * k;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx, sy);
      const mx = (sx + vn.tent.x) / 2 + Math.sin(t * 20) * 10, my = (sy + vn.tent.y) / 2 - 20;
      c.quadraticCurveTo(mx, my, vn.tent.x, vn.tent.y);
      c.strokeStyle = CONTORNO; c.lineWidth = 11; c.stroke();
      c.strokeStyle = '#141419'; c.lineWidth = 7; c.stroke();
      bola(c, vn.tent.x, vn.tent.y, 9, '#141419');
    }
    c.save(); c.translate(vn.x, vn.y);
    c.fillStyle = 'rgba(0,0,0,.22)'; if (vn.noChao) { c.beginPath(); c.ellipse(0, 2, 40 * k / 1.3, 8, 0, 0, TAU); c.fill(); }
    if (pisca) c.globalAlpha = 0.45;
    if (vn.tonto > 0) c.rotate(Math.sin(t * 20) * 0.08);
    c.scale(vn.dir * k, k);
    if (vn.desliza) {
      // baixinho e inclinado para trás, com a perna da frente esticada
      const f = clamp(vn.desliza.t / 0.08, 0, 1), sai = clamp((DIF.DESLIZA_T - vn.desliza.t) / 0.1, 0, 1);
      const inc = 0.9 * Math.min(f, sai);
      c.translate(0, 24 * inc / 0.9);
      c.rotate(-inc);
    }
    const o = { t: vn.t, passo: vn.passo, anda: vn.anda, ar: !vn.noChao && !vn.trepa && !vn.desliza, trepa: vn.trepa, expr: vn.tonto > 0 ? 'tonto' : 'feliz',
      mira: vn.tiroT > 0 ? vn.mira : null, boca: vn.tiroT > 0 || (vn.come && vn.come.t > 0.3) || vn.desliza ? 1 : 0, desliza: !!vn.desliza };
    pessoa(c, VENOM_P, o);
    c.restore();
    c.globalAlpha = 1;
    if (vn.tonto > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; G.gfx.star(c, vn.x + Math.cos(a) * 26, vn.y - 165 * k + Math.sin(a) * 6, 6, '#ffd166', a); }
    if (vn.lento > 0) {
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(vn.x + i * 12, vn.y - 140 * k); c.lineTo(vn.x + i * 12, vn.y - 10); c.stroke(); }
      for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo(vn.x - 26, vn.y - 20 - j * 26 * k); c.lineTo(vn.x + 26, vn.y - 20 - j * 26 * k); c.stroke(); }
    }
  }

  // um tentáculo do combo: estica (com uma onda) e volta; na ponta, uma mão de gosma
  function chicote(c, ch, k, t) {
    const f = Math.sin(Math.PI * clamp(ch.t / ch.T, 0, 1));
    const sx = vn.x + vn.dir * (6 + ch.lado * 8) * k, sy = vn.y - (84 - ch.lado * 16) * k;
    const L = ch.len * f;
    const ex = sx + Math.cos(ch.ang) * L * vn.dir, ey = sy + Math.sin(ch.ang) * L;
    const nx = -Math.sin(ch.ang) * vn.dir, ny = Math.cos(ch.ang);
    const ond = Math.sin(t * 30 + ch.fase) * 16 * (1 - f * 0.6);
    const mx = (sx + ex) / 2 + nx * ond, my = (sy + ey) / 2 + ny * ond;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, ex, ey);
    c.strokeStyle = CONTORNO; c.lineWidth = 7 * k + 3; c.stroke();
    c.strokeStyle = '#141419'; c.lineWidth = 7 * k; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.stroke();
    bola(c, ex, ey, 6 * k, '#141419');
    if (f > 0.85) {
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3;
      for (const d of [-1, 1]) { c.beginPath(); c.moveTo(ex + vn.dir * 10, ey + d * 6); c.lineTo(ex + vn.dir * 26, ey + d * 16); c.stroke(); }
    }
  }

  /* ---------- os tiros, as ondas, os trovões ---------- */
  function tiro(c, p, t) {
    c.save(); c.translate(p.x, p.y);
    switch (p.tipo) {
      case 'gosma': {
        const a = Math.atan2(p.vy, p.vx);
        c.rotate(a);
        if (p.ferrao) {   // o ferrão de gosma (poder do Escorpião)
          c.fillStyle = '#95d5b2'; c.beginPath(); c.moveTo(p.r * 2.4, 0); c.lineTo(p.r * 0.6, -p.r * 0.7); c.lineTo(p.r * 0.6, p.r * 0.7); c.closePath(); c.fill();
          c.strokeStyle = CONTORNO; c.lineWidth = 2; c.stroke();
        }
        c.fillStyle = '#141419'; c.beginPath(); c.ellipse(0, 0, p.r * 1.3, p.r * 0.9, 0, 0, TAU); c.fill();
        c.beginPath(); c.arc(-p.r * 1.4, 2, p.r * 0.45, 0, TAU); c.fill(); c.beginPath(); c.arc(-p.r * 2.2, -1, p.r * 0.28, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(p.r * 0.2, -p.r * 0.35, p.r * 0.4, p.r * 0.18, 0, 0, TAU); c.fill();
        break;
      }
      case 'teia': {
        c.rotate(p.rot);
        c.strokeStyle = '#f8f9fa'; c.lineWidth = 2;
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * -p.r, Math.sin(a) * -p.r); c.lineTo(Math.cos(a) * p.r, Math.sin(a) * p.r); c.stroke(); }
        c.beginPath(); c.arc(0, 0, p.r * 0.6, 0, TAU); c.stroke();
        break;
      }
      case 'rede': {
        const r = p.r;
        c.rotate(p.rot * 0.5);
        c.strokeStyle = '#f77f00'; c.lineWidth = 2.5;
        c.strokeRect(-r, -r * 0.7, r * 2, r * 1.4);
        for (let i = -r; i <= r; i += r / 2) { c.beginPath(); c.moveTo(i, -r * 0.7); c.lineTo(i, r * 0.7); c.stroke(); }
        for (let j = -r * 0.7; j <= r * 0.7; j += r * 0.35) { c.beginPath(); c.moveTo(-r, j); c.lineTo(r, j); c.stroke(); }
        break;
      }
      case 'escudo': escudo(c, 0, 0, 18, t, p.rot); break;
      case 'martelo': martelo(c, 0, 0, p.rot); break;
      case 'raio': {
        c.rotate(Math.atan2(p.vy, p.vx));
        c.fillStyle = 'rgba(144,224,239,.6)'; c.beginPath(); c.ellipse(-10, 0, 28, 9, 0, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-6, 0, 18, 4, 0, 0, TAU); c.fill();
        break;
      }
      case 'ferrao': {   // o ferrão do Escorpião (só cola um bocadinho de gosma verde)
        c.rotate(Math.atan2(p.vy, p.vx));
        c.fillStyle = 'rgba(149,213,178,.45)'; c.beginPath(); c.ellipse(-12, 0, 22, 8, 0, 0, TAU); c.fill();
        c.fillStyle = '#52b788'; c.strokeStyle = CONTORNO; c.lineWidth = 2;
        c.beginPath(); c.moveTo(16, 0); c.lineTo(-8, -8); c.lineTo(-4, 0); c.lineTo(-8, 8); c.closePath(); c.fill(); c.stroke();
        break;
      }
      case 'faisca': {   // a faísca do Electro
        c.rotate(t * 12);
        c.fillStyle = 'rgba(255,214,10,.4)'; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill();
        c.strokeStyle = '#ffd60a'; c.lineWidth = 3; c.lineJoin = 'miter';
        c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? 5 : 12; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill();
        break;
      }
      case 'magia': {
        c.rotate(t * 8);
        c.strokeStyle = '#52b788'; c.lineWidth = 3;
        c.beginPath(); for (let i = 0; i < 20; i++) { const a = i * 0.6, rr = i * 0.7; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke();
        c.fillStyle = 'rgba(149,213,178,.5)'; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill();
        break;
      }
      case 'abobora': {
        c.rotate(p.rot);
        bola(c, 0, 0, 13, '#f77f00');
        c.fillStyle = '#2d6a4f'; c.fillRect(-2, -17, 4, 6);
        c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-2, -4); c.lineTo(-4, -8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(2, -4); c.lineTo(6, -4); c.lineTo(4, -8); c.closePath(); c.fill();
        c.beginPath(); c.arc(0, 2, 6, 0.1, Math.PI - 0.1); c.fill();
        break;
      }
      case 'laser': {
        c.rotate(Math.atan2(p.vy, p.vx));
        c.fillStyle = 'rgba(255,45,45,.5)'; c.fillRect(-26, -6, 40, 12);
        c.fillStyle = '#ffb3c1'; c.fillRect(-24, -2.5, 36, 5);
        break;
      }
      case 'cubo': {
        c.rotate(t * 5);
        c.fillStyle = 'rgba(76,201,240,.35)'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill();
        c.fillStyle = '#4cc9f0'; c.fillRect(-8, -8, 16, 16); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.strokeRect(-8, -8, 16, 16);
        break;
      }
      default: break;
    }
    c.restore();
  }
  function ondaCh(c, o) {
    c.save(); c.translate(o.x, 0);
    c.fillStyle = 'rgba(141,153,174,.85)';
    c.beginPath(); c.moveTo(-o.dir * 40, 0); c.quadraticCurveTo(0, -o.h * 1.6, o.dir * 22, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(95,176,65,.8)';
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-o.dir * (10 + i * 12), -8 - i * 6, 6, 0, TAU); c.fill(); }
    c.restore();
  }
  function desenhaTrovao(c, tr, t) {
    if (!tr.feito) {
      const f = tr.t / tr.aviso;
      c.fillStyle = 'rgba(255,214,10,' + (0.25 + 0.35 * Math.abs(Math.sin(t * 12))) + ')';
      c.beginPath(); c.ellipse(tr.x, 4, 62, 14, 0, 0, TAU); c.fill();
      if (noEsgoto) { c.fillStyle = 'rgba(255,214,10,' + (0.4 + 0.4 * f) + ')'; c.beginPath(); c.arc(tr.x, -480, 18 + f * 14, 0, TAU); c.fill(); }   // a bola de faíscas do Electro
      else G.gfx.cloud(c, tr.x, -480, 0.7 + f * 0.3, 0.9);
    } else {
      c.strokeStyle = '#fff3b0'; c.lineWidth = 10; c.lineJoin = 'miter';
      c.beginPath(); c.moveTo(tr.x, -480);
      for (let i = 1; i <= 6; i++) c.lineTo(tr.x + (i % 2 ? 18 : -18), -480 + i * 80);
      c.stroke();
      c.strokeStyle = '#ffd60a'; c.lineWidth = 4; c.stroke();
    }
  }
  function desenhaParts(c, t) {
    for (const p of parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      if (p.tipo === 'redeVn') continue;
      c.globalAlpha = Math.min(1, a * 2);
      if (p.tipo === 'confete') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.cor; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); continue; }
      if (p.tipo === 'brilho') { G.gfx.star(c, p.x, p.y, p.r, p.cor, p.t * 6); continue; }
      c.fillStyle = p.cor; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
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

  /* ---------- a festa no esconderijo ---------- */
  function desenhaFesta(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1b263b'); g.addColorStop(1, '#2d6a4f');
    c.fillStyle = g; c.fillRect(-2, -2, W + 4, H + 4);
    // os canos do esgoto e as luzinhas
    c.strokeStyle = '#415a77'; c.lineWidth = 22;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-10, H * (0.15 + i * 0.12)); c.lineTo(W + 10, H * (0.12 + i * 0.13)); c.stroke(); }
    for (let i = 0; i < 18; i++) {
      const x = (i + 0.5) * W / 18, y = H * 0.08 + Math.sin(i * 0.9) * 10;
      c.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#c77dff'][(i + Math.floor(t * 4)) % 5];
      c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill();
    }
    const chao = H * 0.78;
    c.fillStyle = '#344e41'; c.fillRect(0, chao, W, H - chao);
    // o cristal no meio, a brilhar
    c.save(); c.translate(W / 2, chao - 250 + Math.sin(t * 2) * 8);
    c.fillStyle = 'rgba(199,125,255,.3)'; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill();
    c.fillStyle = '#c77dff'; c.beginPath(); c.moveTo(0, -34); c.lineTo(20, -6); c.lineTo(12, 30); c.lineTo(-12, 30); c.lineTo(-20, -6); c.closePath(); c.fill();
    c.strokeStyle = CONTORNO; c.lineWidth = 3; c.stroke();
    c.restore();
    // o Venom e os maus a dançar
    const K = Math.min(1.6, W / 700);
    c.save(); c.translate(W / 2, chao); c.scale(1.4 * K, 1.4 * K);
    pessoa(c, VENOM_P, { t: t, danca: true, expr: 'feliz', boca: 1 });
    c.restore();
    const ids = Object.keys(ALIADOS);
    ids.forEach(function (id, i) {
      const A = ALIADOS[id];
      const x = W / 2 + (i < 3 ? -1 : 1) * (110 + (i % 3) * 70) * K;
      c.save(); c.translate(x, chao - (A.voa ? 60 + Math.sin(t * 3 + i) * 10 : Math.abs(Math.sin(t * 5 + i)) * 14)); c.scale((i < 3 ? 1 : -1) * 0.85 * K * (A.k || 1), 0.85 * K * (A.k || 1));
      pessoa(c, A.P, { t: t + i, danca: !A.voa, cima: A.voa, voa: A.voa, expr: 'ri' });
      c.restore();
    });
    // os Venom-polícias e os mauzões do esgoto (agora bonzinhos) também vêm à festa
    const nv = Math.min(forca, 6);
    for (let i = 0; i < nv; i++) {
      const x = W / 2 + (i % 2 ? 1 : -1) * (40 + Math.floor(i / 2) * 55) * K;
      c.save(); c.translate(x, chao + 26 * K - Math.abs(Math.sin(t * 6 + i)) * 12); c.scale((i % 2 ? -1 : 1) * 0.6 * K, 0.6 * K);
      pessoa(c, VPOL_P, { t: t + i * 0.7, danca: true, expr: 'feliz' });
      c.restore();
    }
    poderes.forEach(function (id, i) {
      const M = MAUS[id];
      const x = i < 2 ? W * (0.22 + i * 0.07) : W * (0.71 + (i - 2) * 0.07);
      c.save(); c.translate(x, chao - (M.voa ? 50 : 0)); c.scale((x < W / 2 ? 1 : -1) * 0.7 * K * M.k / 1.3, 0.7 * K * M.k / 1.3);
      pessoa(c, M.P, { t: t + i * 1.7, expr: 'feliz', mira: Math.PI / 2 - 2.4 - Math.sin(t * 8 + i) * 0.45, voa: M.voa });
      c.restore();
    });
    // os heróis já soltos a jogar à bola com os maus
    if (faseT > 3) {
      const hs = ['aranha', 'capitao', 'hulk', 'ferro'];
      const bx = W * 0.5 + Math.sin(t * 2.2) * W * 0.36, by = chao - 20 - Math.abs(Math.sin(t * 4.4)) * 120;
      hs.forEach(function (id, i) {
        const H2 = HEROIS[id];
        const x = i < 2 ? W * (0.08 + i * 0.07) : W * (0.85 + (i - 2) * 0.07);
        c.save(); c.translate(x, chao - (H2.voa ? 40 : 0)); c.scale((x < W / 2 ? 1 : -1) * 0.75 * K * (H2.k || 1), 0.75 * K * (H2.k || 1));
        pessoa(c, H2.P, { t: t + i * 1.3, anda: true, passo: t * 8 + i, voa: H2.voa, expr: 'feliz', levanta: Math.sin(t * 3 + i) > 0.6 });
        c.restore();
      });
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(bx, by, 14, 0, TAU); c.fill(); c.strokeStyle = CONTORNO; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#141419'; c.beginPath(); c.arc(bx + 3, by - 2, 4.5, 0, TAU); c.fill();
      G.gfx.label(c, 'Agora somos todos amigos!', W / 2, H * 0.3, Math.min(34, W / 18), '#ffd166', 'center');
    } else G.gfx.label(c, 'FESTA DOS MAUS!', W / 2, H * 0.3, Math.min(44, W / 14), '#ffd166', 'center');
    for (let i = 0; i < 30; i++) {
      const x = (h01(i) * W + t * 40 * (0.5 + h01(i + 3))) % W, y = (h01(i + 7) * H + t * 90 * (0.6 + h01(i + 1))) % H;
      c.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'][i % 4];
      c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillRect(-5, -2.5, 10, 5); c.restore();
    }
  }

  /* ---------- o HUD ---------- */
  function hud(c, t) {
    if (fase === 'festa') return;
    const k = Math.min(1, G.H / 520);
    c.save(); c.scale(k, k);
    // a gosma do Venom
    // (a barra fica mais comprida com a força dos Venom-polícias)
    const f = clamp(vn.gosma / gosmaMax(), 0, 1), bw = 144 + 5 * forcaN();
    c.fillStyle = 'rgba(255,255,255,.6)'; G.gfx.rr(c, 14, 16, bw + 44, 32, 14); c.fill();
    c.fillStyle = '#141419'; G.gfx.rr(c, 50, 24, Math.max(6, bw * f), 16, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; G.gfx.rr(c, 54, 26, Math.max(2, (bw - 8) * f), 4, 2); c.fill();
    c.font = '22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
    c.fillText('🖤', 32, 33);
    G.gfx.star(c, 30, 72, 15, '#ffd166', 0);
    G.gfx.label(c, '' + ((G.state && G.state.stars) || 0), 52, 73, 24, '#b56b00', 'left');
    // os Venom-polícias (a força)
    if (forca > 0) {
      c.fillStyle = 'rgba(255,255,255,.6)'; G.gfx.rr(c, 112, 58, 108, 30, 13); c.fill();
      c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000';
      c.fillText('👮🖤', 140, 74);
      G.gfx.label(c, '×' + forca, 172, 74, 22, '#141419', 'left');
    }
    // as quatro zonas
    for (let i = 0; i < ZONAS.length; i++) {
      const x = 32 + i * 42, y = 116, atual = i === zona;
      c.fillStyle = atual ? 'rgba(20,20,25,.85)' : 'rgba(255,255,255,.6)';
      c.beginPath(); c.arc(x, y, atual ? 20 : 16, 0, TAU); c.fill();
      c.font = (atual ? 22 : 17) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      c.globalAlpha = i <= zona ? 1 : 0.45;
      c.fillText(ZONAS[i].icone, x, y + 1);
      c.globalAlpha = 1;
      if (i < zona) G.gfx.star(c, x + 13, y - 13, 6, '#ffd166', 0);
    }
    // as lutas desta zona (a última é o chefe)
    const nO = Z().ondas.length;
    for (let i = 0; i <= nO; i++) {
      const feita = i < ondaI || (i === ondaI && !arena);
      c.fillStyle = feita ? '#141419' : (i === ondaI ? '#9d4edd' : 'rgba(255,255,255,.6)');
      c.beginPath(); c.arc(26 + i * 20, 152, i === nO ? 9 : 6.5, 0, TAU); c.fill();
    }
    // a onda de gosma a encher
    c.save(); c.translate(30, 192);
    const cd = vn.superCd / DIF.SUPER_CD, pronto = cd <= 0;
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill();
    c.strokeStyle = pronto ? '#141419' : '#ffffff'; c.lineWidth = 5;
    c.beginPath(); c.arc(0, 0, 19, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - cd)); c.stroke();
    c.font = (pronto ? 20 + Math.sin(t * 6) * 2 : 18) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
    c.fillText('🌊', 0, 1);
    c.restore();
    // os poderes dos mauzões presos
    for (let i = 0; i < poderes.length; i++) {
      const x = 30 + i * 40, y = 236;
      c.fillStyle = 'rgba(20,20,25,.8)'; c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fill();
      c.strokeStyle = '#ffd166'; c.lineWidth = 2.5; c.stroke();
      c.font = '19px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      c.fillText(PODERES[poderes[i]].icone, x, y + 1);
    }
    if (noEsgoto) G.gfx.label(c, '🕳️ O Esgoto', 14, poderes.length ? 274 : 236, 20, '#ffd166', 'left');
    c.restore();
    // a gosma do mauzão do esgoto, em cima ao meio
    if (noEsgoto && esg && esg.mau.acordado && !esg.mau.colado) {
      const w = Math.min(320, G.W * 0.46), x = G.W / 2;
      G.gfx.label(c, cap(esg.mau.H.nome), x, 22, Math.min(20, G.W / 26), '#141419', 'center');
      barra(c, x, 36, w, esg.mau.gosma / esg.mau.need, '#141419');
    }
    // a gosma do chefe, em cima ao meio
    const ch = chefeRef;
    if (ch && ch.vivo && fase === 'joga' && arena && arena.chefe && !noEsgoto) {
      const w = Math.min(320, G.W * 0.46), x = G.W / 2;
      G.gfx.label(c, cap(ch.H.nome), x, 22, Math.min(20, G.W / 26), '#141419', 'center');
      barra(c, x, 36, w, ch.gosma / ch.need, '#141419');
    }
  }

  /* ---------- para testar e medir ---------- */
  S.debug = function () {
    if (!vn) return {};
    const bons = ents.filter(function (e) { return e.vivo; });
    return {
      zona: Z().id, fase: fase, ronda: ronda, onda: ondaI, ondas: Z().ondas.length, arena: !!arena, chefeArena: !!(arena && arena.chefe),
      x: Math.round(vn.x), y: Math.round(vn.y), gosma: +vn.gosma.toFixed(2), esconde: vn.esconde > 0, tonto: vn.tonto > 0, superCd: +vn.superCd.toFixed(1),
      bons: bons.length, colados: bons.filter(function (e) { return e.colado; }).length, fila: fila.length, tiros: tiros.length, aliados: aliados.map(function (a) { return a.id; }),
      chefe: chefeRef ? { id: chefeRef.hid, gosma: +chefeRef.gosma.toFixed(1), need: +chefeRef.need.toFixed(1), colado: !!chefeRef.colado, estado: chefeRef.estado } : null,
      tempo: +tempo.toFixed(1), tempoZona: +tZona.toFixed(1), temposZonas: tempos.slice(), piloto: !!piloto, stats: JSON.parse(JSON.stringify(stats)),
      ajudantes: forca, ajudantesVisiveis: ajud.length, poderes: poderes.slice(), noEsgoto: noEsgoto, tamanho: +vk().toFixed(2), gosmaMax: +gosmaMax().toFixed(1),
      esgoto: noEsgoto && esg ? { x: Math.round(vn.x), tunelAberto: tunelAberto(), tuneis: stats.tuneis || 0, mau: esg.id, acordado: esg.mau.acordado, preso: !!esg.mau.colado, bom: !!esg.mau.bom, tesouros: esg.itens.filter(function (i) { return i.apanhado; }).length + '/' + esg.itens.length } : null,
      tampa: dicaTampa !== null, combo: vn.combo,
      desliza: vn.desliza ? { t: +vn.desliza.t.toFixed(2), dir: vn.desliza.dir } : null, deslizaCd: +vn.deslizaCd.toFixed(2),
      deslizes: stats.deslizes || 0, rasteiras: stats.rasteiras || 0
    };
  };
  S.api = {
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; return piloto; },
    vaiPara: function (i) { if (!vn) S.enter(); comecaZona(clamp(i | 0, 0, ZONAS.length - 1)); },
    venom: function () { return vn; }, ents: function () { return ents; }, aliados: function () { return aliados; },
    // cair já no esgoto (fora das lutas); devolve true se foi
    esgoto: function () {
      if (!vn) S.enter();
      if (noEsgoto || arena || fase !== 'joga' || vn.cai || vn.sobe) return false;
      vn.y = 0; vn.vy = 0; vn.noChao = true; vn.plat = null; vn.esconde = 0;
      entraEsgoto(vn.x);
      return true;
    },
    saiEsgoto: function () { if (noEsgoto && !vn.sobe) { comecaSubir(); return true; } return false; },
    // passar já pelo túnel secreto (abre a grade se for preciso); devolve true se passou
    tunel: function () { if (!noEsgoto || !esg) return false; if (!esg.mau.colado) esg.mau.colado = Infinity; passaTunel(); return true; },
    // deslizar já (como o 🦶); devolve true se começou
    desliza: function () { if (!vn) S.enter(); return comecaDesliza(); },
    poder: function (id) { if (MAUS[id] && !tem(id)) poderes.push(id); return poderes.slice(); },
    ajudantes: function (n) {
      if (n !== undefined) {
        forca = Math.max(0, n | 0); guardaForca();
        ajud = ajud.slice(0, Math.min(forca, DIF.AJUD_VIS));
        while (ajud.length < Math.min(forca, DIF.AJUD_VIS)) ajud.push(novoAjud(vn.x - 100 - ajud.length * 50, 0));
      }
      return forca;
    },
    DIF: DIF, ZONAS: ZONAS, HEROIS: HEROIS, ALIADOS: ALIADOS, MAUS: MAUS
  };

  G.scenes.venom = S;
})();
