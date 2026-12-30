/* O T-REX (pedido do Isaac por voz, 2026-12-30): "um jogo ao contrário. Nós estamos um T-Rex, mas não vai ser o meu,
   vai ser outro" e "Escala para ter mais força". Ao contrário d'O Carnotauro: aqui o Tiranossauro somos nós, um Rex
   azul que não é o Rex daquele jogo, e na luta final está o Carnotauro Rei com a irmã.
   "Escala" é trepar (ele esclareceu: "Não, que ele trepa"): há paredes de pedra para trepar até à neve, e cada parede
   dá mais força (seis níveis). O tamanho é sempre o mesmo. O motor é o de js/carnotauro.js (G.lutaDinos), com pisão em vez de cornada:
   as ondas do pisão tiram o equilíbrio a quem ia atacar, e a terceira dentada seguida é a gigante.
   Ninguém se magoa a sério: os outros cansam-se, fogem ou ficam amigos; se formos nós, descansamos e voltamos. */
(function () {
  const BICHOS = {
    paqui: { nome: 'PAQUICEFALOSSAURO', tipo: 'paqui', leve: true, plural: 'CABEÇAS DURAS', cores: ['#7f8f52', '#a07a45', '#5f8a7a'], es: 0.82, hp: 46, bl: 0.15, vel: 270, ideal: 270, frente: 80, meio: 42, tras: 110, alt: 88, peso: 0.7, som: 'guincho', cd: [0.6, 1.3], at: [['carga', 760], ['salto', 330]], dano: 13 },
    estego: { nome: 'ESTEGOSSAURO', tipo: 'estego', es: 1.06, hp: 205, bl: 0.5, vel: 110, ideal: 180, frente: 132, meio: 90, tras: 222, alt: 130, peso: 2, som: 'bicho', cd: [0.7, 1.4], at: [['cauda', 300], ['cauda', 300], ['carga', 900]], dano: 22 },
    alo: { nome: 'ALOSSAURO', tipo: 'alo', plural: 'ALOSSAUROS', cores: ['#9a7a3c', '#6b7f86', '#9a7a3c'], es: 0.86, hp: 145, bl: 0.24, vel: 230, ideal: 250, frente: 142, meio: 72, tras: 165, alt: 140, peso: 1.3, som: 'roar', cd: [0.7, 1.4], at: [['dentada', 320], ['garras', 300], ['cauda', 250]], dano: 18 },
    giga: { nome: 'GIGANOTOSSAURO', tipo: 'giga', es: 1.14, hp: 330, bl: 0.32, vel: 185, ideal: 270, frente: 200, meio: 100, tras: 220, alt: 188, peso: 2, som: 'roar', cd: [0.6, 1.3], at: [['dentada', 370], ['carga', 900], ['pisao', 700], ['cauda', 290]], dano: 24 },
    rei: { nome: 'CARNOTAURO REI', tipo: 'carno', cor: '#a3202c', chefe: true, mais: [['pisao', 700], ['cauda', 270]], es: 1.14, hp: 600, bl: 0.32, vel: 250, ideal: 300, frente: 150, meio: 92, tras: 205, alt: 185, peso: 1.9, som: 'roar', cd: [0.55, 1.2], at: [['carga', 900], ['carga', 900], ['dentada', 330]], dano: 26 },
    irma: { nome: 'IRMÃ CARNOTAURA', tipo: 'carno', cor: '#b9803a', es: 0.8, hp: 90, bl: 0.2, vel: 250, ideal: 330, frente: 104, meio: 62, tras: 135, alt: 125, peso: 1.1, som: 'guincho', cd: [1.6, 2.8], at: [['carga', 800], ['dentada', 260]], dano: 14 }
  };
  const TERRAS = [
    { nome: 'O VALE DOS FETOS', quem: ['paqui', 'paqui', 'paqui'], voz: 'Os cabeças duras! São três e dão marradas! Salta!', ceu: ['#58b0dd', '#f3f7d2'], monte: ['#b9d3c2', '#83b38a'], chao: ['#6f9f45', '#7a5a3a', '#432f1e'], dec: ['conifera', 'feto', 'cica'], longe: '#8a6a45', L: 1900, cria: ['tronco', 'parede', 'rocha'] },
    { nome: 'O PÉ DA SERRA', quem: ['estego'], voz: 'O Estegossauro! Tem espinhos na cauda! Quando ele a rodar, salta!', ceu: ['#4c9fd6', '#fdf0cf'], monte: ['#a8b8a0', '#7d9a78'], chao: ['#8aa04a', '#86653f', '#4b3522'], dec: ['conifera', 'cica', 'rocha'], longe: '#7a6a4c', L: 2400, cria: ['parede', 'rocha', 'tronco', 'parede'] },
    { nome: 'AS ROCHAS ALTAS', quem: ['alo', 'alo'], voz: 'Dois Alossauros! Um de cada vez! Usa o pisão!', ceu: ['#d9825a', '#ffe9bf'], monte: ['#c08a68', '#96604a'], chao: ['#c0895a', '#99603f', '#553122'], dec: ['rocha', 'seca', 'rocha'], longe: '#8f4f34', L: 2600, cria: ['parede', 'rocha', 'parede', 'jato'] },
    { nome: 'O CAMINHO DO GELO', quem: ['giga'], voz: 'O Giganotossauro! É do nosso tamanho! Foge da boca dele!', ceu: ['#6f9fc4', '#eaf4f7'], monte: ['#b7c9d6', '#8da6b8'], chao: ['#d8e6ea', '#7d8791', '#3f474f'], dec: ['conifera', 'rocha', 'seca'], longe: '#6b7c88', L: 2700, cria: ['parede', 'jato', 'parede', 'rocha'], neve: true },
    { nome: 'O CIMO DA SERRA', quem: ['rei'], voz: 'O Carnotauro Rei! É a grande luta final!', ceu: ['#2c3566', '#f2a07a'], monte: ['#8d93b8', '#626a94'], chao: ['#eef5fa', '#7c86a0', '#363d55'], dec: ['rocha', 'seca', 'rocha'], longe: '#4a5278', L: 2800, cria: ['parede', 'parede', 'rocha', 'parede', 'jato'], neve: true, final: true }
  ];
  G.lutaDinos({
    cena: 'trex', guarda: 'isaac-trex', tipo: 'trex', cor: '#466a8f', riscas: '#223c5c', barriga: '#dfe9e6', vmax: 350, trepa: true, es: 1.14, frente: 166, meio: 86, morde: 5.3, pisa: true, icone: '🏔️',
    mana: { tipo: 'trex', es: 0.32, cor: '#7fa8c4', riscas: '#466a8f' }, bichos: BICHOS, terras: TERRAS, reforco: 'irma',
    amigos: [{ t: 'estego', x: -430, s: 0.5 }, { t: 'paqui', x: -250, s: 0.6 }, { t: 'alo', x: 300, s: 0.5 }, { t: 'giga', x: 440, s: 0.5 }],
    t: { titulo: 'O T-REX', ola: 'Olá! Nós somos um T-Rex azul! Trepamos a serra, e quanto mais trepamos, mais fortes ficamos!', arranque: 'Trepa as paredes de pedra para ficares mais forte! E morde os lagartos para comer!', vamos: '! Vamos, T-Rex!',
      guarda: 'Ele defendeu-se! Espera que ele ataque e falhe, e morde a seguir!', rocha: 'Uma rocha! Dá um pisão com força!',
      zangaB: '🐂 A IRMÃ VEIO AJUDÁ-LO!', zanga: ['O Rei chamou a irmã! São dois! Usa o pisão!', 'É agora! Força, T-Rex! Empurra!'], ajudaB: '😮‍💨 A DESCANSAR... O BEBÉ AJUDA!', ajuda: 'Estamos cansados! O bebé distrai-o! ',
      vitoria: 'Ganhámos! O Carnotauro Rei está muito cansado! Somos o Rei da serra!', amigoB: '💛 O REI É NOSSO AMIGO!', amigo: 'O Carnotauro levantou-se e quer ser nosso amigo! Vamos rugir todos juntos!', campeoes: 'REIS DA SERRA!' }
  });
})();
