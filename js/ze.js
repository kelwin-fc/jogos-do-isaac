/* O Zé: o amigo do Isaac que estava lá em casa (pedido do Isaac, 2026-11-12:
   "nos jogos meus todos põe também o meu amigo Zé, e ele diz no jogo 'vou já', 'que boa'").
   Aparece em todos os jogos (menos nos Legos da Nicole, que são da irmã): está a espreitar
   na borda esquerda do ecrã e, quando se ganha estrelas, entra a acenar e diz uma coisa com
   balão e com voz. Não mexe em nada do jogo: só desenha por cima e fala de vez em quando. */
(function () {
  window.G = window.G || {};

  const FORA = { mauzoesdoar: true, policia3d: true, aviao3d: true, dragaopistas: true, turmaredes: true, navefininha: true, mestretornado: true, parquevivo: true, cobrasbebes: true, piranhas: true, pizzadinheiro: true, corridabolas: true, pistolafoguetoes: true, disparacarro: true, espadagigante: true, fantasminhas: true, bolas: true, pizzadino: true, dinopizza: true, ninjapistolas: true, carrinhos: true, carrobranco: true, pocoes: true, natalnicole: true, salvadores: true, caezinhos: true, legos: true, marvel: true, historias: true, comando: true, robogigante: true, robobola: true, viagem: true, quatroemfila: true, mundo: true, painatal: true, relampago: true };   // jogos onde o Zé não aparece (Marvel: pedido do Isaac, 2026-11-18; na viagem com a mãe vão "só os dois"; no Quatro em Fila ele é o adversário; na Noite de Natal ninguém pode ser visto; no Relâmpago Verde é ele que traz a sandes)
  const OLA = ['Olá! Sou o Zé, vou contigo!', 'Vou já, Isaac! Espera por mim!', 'O Zé também quer jogar!'];
  const BOAS = ['Boa, Isaac e Zé!', 'Que boa!', 'Vou já!', 'Que boa, Zé!', 'Boa, Isaac!', 'Uau! Que boa!', 'Vou já, vou já!', 'Isso! Boa!', 'Somos os maiores!'];
  const ESPERA = 14;                        // segundos, no mínimo, entre duas falas do Zé

  const Z = { cena: null, x: 0, fala: '', falaT: 0, ultima: -99, tempo: 0, i: 0, estrelas: 0 };

  function diz(txt) {
    Z.fala = txt; Z.falaT = 3.2; Z.ultima = Z.tempo;
    // voz de menino (mais aguda) e em fila, para não cortar o que o jogo está a dizer
    if (G.audio && G.audio.fala) G.audio.fala(txt, true, 1.55);
  }

  // quando se ganha estrelas, o Zé festeja (sem falar demasiadas vezes)
  Z.estrelas = function (n) {
    if (!Z.cena || FORA[Z.cena] || n <= 0) return;
    if (Z.tempo - Z.ultima < ESPERA) return;
    diz(BOAS[Z.i++ % BOAS.length]);
  };

  // um jogo pode pedir ao Zé que diga uma coisa (ex.: golo no futebol Pokémon)
  Z.diz = function (txt) {
    if (!Z.cena || FORA[Z.cena]) return;
    if (Z.tempo - Z.ultima < 4) return;
    diz(txt);
  };

  Z.entra = function (nome) {
    Z.cena = nome; Z.x = 0; Z.fala = ''; Z.falaT = 0;
    if (!nome || FORA[nome]) return;
    Z.ultima = Z.tempo;
    setTimeout(function () { if (Z.cena === nome) diz(OLA[Math.floor(Math.random() * OLA.length)]); }, 1800);
  };

  const MENINO = { alt: 94, cab: 1.45, forte: 0.05, pele: '#f2c6a0', cabelo: '#5a3417', corte: 'menino', iris: '#5a3a1e', camisola: '#2a9d8f', camisolaB: '#1f776c', manga: 'curta', calca: '#3a5a9c', calcao: true, sapato: '#e63946',
    peito: function (c) { c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', 2, -95); } };
  Z.desenha = function (c, dt, t) {
    Z.tempo += dt;
    if (!Z.cena || FORA[Z.cena]) return;
    Z.falaT = Math.max(0, Z.falaT - dt);
    const fora = Z.falaT > 0 ? 1 : 0.5;          // a falar entra todo; senão só espreita a cabeça
    Z.x += (fora - Z.x) * Math.min(1, dt * 6);
    const k = Math.max(0.95, Math.min(1.5, Math.min(G.W, G.H) / 420));
    const bx = -38 * k + Z.x * 64 * k, by = G.H * 0.44;
    c.save();
    c.translate(bx, by); c.scale(k, k);
    const acena = Z.falaT > 0 ? Math.sin(t * 9) * 0.5 : 0;
    // um menino a sério (js/humano.js): t-shirt verde com o Z, calções azuis e sapatilhas vermelhas
    c.translate(0, 56);
    MENINO.humor = Z.falaT > 0 && Math.sin(t * 16) > 0 ? 'feliz' : Z.falaT > 0 ? 'neutro' : 'feliz';
    G.humano(c, { pa: -0.06, da: 0.06, pb: 0.1, db: 0.05, bA: Z.falaT > 0 ? -1.0 + acena * 0.4 : 1.4, eA: Z.falaT > 0 ? 0.6 + acena : 0.4, bB: 1.75, eB: 0.3, cabeca: Math.sin(t * 1.7) * 0.05, t: t }, MENINO);
    c.restore();
    // o nome por baixo e o balão quando fala
    if (Z.x > 0.6) {
      c.save();
      c.font = 'bold ' + Math.round(14 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#fff';
      c.strokeText('Zé', bx, by + 68 * k); c.fillText('Zé', bx, by + 68 * k);
      if (Z.fala && Z.falaT > 0) {
        c.font = 'bold ' + Math.round(17 * k) + 'px sans-serif';
        const w = c.measureText(Z.fala).width + 22 * k, h = 34 * k;
        const x = bx + 34 * k, y = by - 64 * k;
        c.globalAlpha = Math.min(1, Z.falaT * 3);
        c.fillStyle = '#fff'; c.strokeStyle = '#2a9d8f'; c.lineWidth = 3;
        c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, 12 * k) : c.rect(x, y, w, h); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(x + 10 * k, y + h - 1); c.lineTo(x - 2 * k, y + h + 14 * k); c.lineTo(x + 24 * k, y + h - 1); c.closePath(); c.fill();
        c.fillStyle = '#1d3557'; c.textAlign = 'left';
        c.fillText(Z.fala, x + 11 * k, y + h / 2 + 1);
      }
      c.restore();
    }
  };

  G.ze = Z;
})();
