/* Cena — MARVEL em Lego, ditado pelo Isaac (2026-09-19):
     "fazer todos os mauzões de Lego ficarem na prisão; as polícias levam-nos para a
      prisão, ou eles mesmos. Também está o Homem de Ferro, estão todos."

   Cidade de Lego com a PRISÃO no meio. Seis vilões andam à solta (Loki, Thanos, Venom,
   Duende Verde, Ultron e Caveira Vermelha). Os heróis (Homem de Ferro, Homem-Aranha,
   Capitão América, Thor e Hulk — troca-se no 🦸 ou a tocar nas caras lá em cima) dão-lhes
   com os poderes; quando a energia de um vilão acaba ele fica ALGEMADO, e então:
     - vem um CARRO DA POLÍCIA buscá-lo e leva-o para a prisão, OU
     - o herói pega nele (basta encostar) e leva-o ele mesmo até à porta da prisão.
   Com os seis presos há festa e começa outra ronda (fugiram pelo túnel!).

   Regras de paz do projeto: ninguém morre. Quando um tiro dos vilões nos acerta, o
   boneco DESMONTA-SE em peças de Lego e volta a montar-se sozinho (e larga uns pinos,
   que se podem apanhar outra vez). O Isaac é sempre o bom. */
(function () {
  window.G = window.G || {};
  const TAU = Math.PI * 2;
  const S = {};

  const MUNDO = 7700, PRISAO_X = 3200;
  // 7.ª ronda (2026-11-11): "duas prisões" e "nós também temos casa normal, como as outras pessoas,
  // e cristais que nunca saem" (os ladrões nunca os levam)
  const PRISAO2_X = 7250, PRISOES = [PRISAO_X, PRISAO2_X];
  function prisaoPerto(x) { return Math.abs(x - PRISAO_X) <= Math.abs(x - PRISAO2_X) ? PRISAO_X : PRISAO2_X; }
  let ultimaPx = PRISAO_X;   // a festa é à porta da prisão onde entrou o último vilão
  // pedidos do Isaac (2026-09-20): a Torre dos Vingadores dá para SUBIR, há um
  // RESTAURANTE onde se come, BALÕES para rebentar e CARROS na estrada
  const TORRE_X = 1150, TORRE_W = 300, TORRE_H = 900;
  const REST_X = 4500, REST_W = 430, REST_H = 200;
  // 9.ª ronda (2026-11-19): "onde nós comemos tem lá uma porta e nós entramos pela porta; lá dentro
  // está o que cozinha e mesas e mesas" — a porta fica à esquerda do balcão de fora
  const PORTA_REST_X = REST_X - REST_W / 2 + 58;
  const MAX_VIDAS = 5;                 // 5 corações; cada tiro tira MEIO coração
  const TETO = -(TORRE_H + 340);       // até onde o Homem de Ferro pode voar
  const GRAV = 1900;
  const FIG = 1.25;          // escala dos bonecos no mundo (boneco ≈ 90 px de altura)

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sfx(n) { if (G.audio) G.audio.sfx(n); }
  function fala(txt, fila) { if (G.audio && G.audio.fala) G.audio.fala(txt, fila, 1.05); }
  function sombra(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (k > 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
    else { r *= 1 + k; g *= 1 + k; b *= 1 + k; }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }
  const rr = function (c, x, y, w, h, r) { G.gfx.rr(c, x, y, w, h, r); };
  const AMARELO_LEGO = '#ffd23f';

  /* =====================================================================
     BONECOS LEGO — desenhados na origem, com os pés em (0,0), virados para +x.
     Unidades do boneco: ~72 de altura. Cada peça pode ser deslocada (desmontar).
     ===================================================================== */

  function rosto(c, tipo, t) {
    c.fillStyle = '#22223b'; c.strokeStyle = '#22223b'; c.lineCap = 'round';
    if (tipo === 'tonto') {
      c.lineWidth = 0.9;
      for (const ex of [-2.2, 4.2]) {
        c.beginPath();
        for (let a = 0; a < 9; a += 0.4) c.lineTo(ex + Math.cos(a + t * 8) * a * 0.24, -61 + Math.sin(a + t * 8) * a * 0.24);
        c.stroke();
      }
      c.beginPath(); c.arc(1, -55.5, 1.6, 0, TAU); c.stroke();
      return;
    }
    c.beginPath(); c.ellipse(-2.2, -61, 1.25, 1.8, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(4.2, -61, 1.25, 1.8, 0, 0, TAU); c.fill();
    c.lineWidth = 1.1;
    if (tipo === 'mau') {
      c.beginPath(); c.moveTo(-4.3, -64.6); c.lineTo(-0.6, -63.3); c.stroke();
      c.beginPath(); c.moveTo(6.3, -64.6); c.lineTo(2.6, -63.3); c.stroke();
      c.beginPath(); c.moveTo(-2.5, -56); c.quadraticCurveTo(1, -58.4, 4.8, -55.4); c.stroke();
    } else if (tipo === 'bravo') {
      c.beginPath(); c.moveTo(-4.3, -64.8); c.lineTo(-0.4, -63); c.stroke();
      c.beginPath(); c.moveTo(6.3, -64.8); c.lineTo(2.4, -63); c.stroke();
      c.fillStyle = '#fff';
      rr(c, -2.8, -57.6, 7.6, 3, 1.2); c.fill(); c.stroke();
    } else {
      c.beginPath(); c.arc(1, -57.6, 3.2, 0.15, Math.PI - 0.15); c.stroke();
    }
  }

  // detalhes de cada personagem (cabeça, peito, coisas na mão)
  const DETALHE = {
    ferro: {
      cabeca: function (c) {
        c.fillStyle = '#b5121b'; rr(c, -8, -68, 16, 17, 5); c.fill();
        c.fillStyle = '#e8b923'; rr(c, -6, -65, 12, 12.5, 3); c.fill();
        c.fillStyle = '#8ff7ff';
        c.fillRect(-4.6, -61.4, 3.8, 1.7); c.fillRect(1.6, -61.4, 3.8, 1.7);
        c.strokeStyle = '#9c7a12'; c.lineWidth = 0.7;
        c.beginPath(); c.moveTo(-2.5, -55.3); c.lineTo(3.5, -55.3); c.stroke();
      },
      peito: function (c, o) {
        c.fillStyle = '#e8b923';
        c.beginPath(); c.moveTo(-6, -48); c.lineTo(6, -48); c.lineTo(3, -34); c.lineTo(-3, -34); c.closePath(); c.fill();
        c.fillStyle = 'rgba(143,247,255,' + (0.35 + 0.25 * Math.sin(o.t * 6)) + ')';
        c.beginPath(); c.arc(0, -42, 5.5, 0, TAU); c.fill();
        c.fillStyle = '#e8fdff'; c.beginPath(); c.arc(0, -42, 2.8, 0, TAU); c.fill();
      }
    },
    aranha: {
      cabeca: function (c) {
        c.fillStyle = '#d62828'; rr(c, -8, -68, 16, 17, 5); c.fill();
        c.strokeStyle = 'rgba(40,0,0,.55)'; c.lineWidth = 0.45;
        c.beginPath(); c.moveTo(1, -68); c.lineTo(1, -51); c.stroke();
        for (const yy of [-65, -61, -57]) {
          c.beginPath(); c.moveTo(-8, yy + 1); c.quadraticCurveTo(1, yy - 1.5, 8, yy + 1); c.stroke();
        }
        for (const ex of [-2.6, 4.4]) {
          c.save(); c.translate(ex, -61); c.rotate(ex < 0 ? 0.45 : -0.45);
          c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 0.9;
          c.beginPath(); c.ellipse(0, 0, 3, 2.1, 0, 0, TAU); c.fill(); c.stroke();
          c.restore();
        }
      },
      peito: function (c) {
        c.fillStyle = '#1d4e89';
        c.fillRect(-12, -30, 24, 3);
        c.strokeStyle = '#111'; c.lineWidth = 0.8; c.fillStyle = '#111';
        c.beginPath(); c.ellipse(0, -42, 1.6, 2.6, 0, 0, TAU); c.fill();
        for (const k of [-1, 1]) for (let i = 0; i < 4; i++) {
          c.beginPath(); c.moveTo(0, -42.5 + i * 1.2);
          c.lineTo(k * 4.4, -45.5 + i * 2.4); c.stroke();
        }
      }
    },
    // a Menina Laser (pedido do Isaac, 2026-11-18): rabo-de-cavalo cor-de-rosa, fita azul com
    // um raio na testa, e SEMPRE um pau elétrico em cada mão, a faiscar
    laser: {
      ambas: true,
      cabeca: function (c, o) {
        const bal = Math.sin((o.t || 0) * 6 + (o.fase || 0)) * 2 + (o.anda ? 3 : 0);
        c.fillStyle = '#ff4fa3';
        rr(c, -8.8, -70.5, 17.6, 7, 3); c.fill();                       // o cabelo por cima
        c.beginPath(); c.moveTo(-8.6, -66); c.quadraticCurveTo(-17 - bal, -64, -15 - bal, -50);   // o rabo-de-cavalo
        c.quadraticCurveTo(-12 - bal * 0.5, -56, -8, -60); c.closePath(); c.fill();
        c.fillRect(-9, -66, 2.6, 9);                                    // franja do lado
        c.fillStyle = '#00b4d8'; c.fillRect(-8.6, -65.5, 17.2, 2.2);    // a fita
        c.fillStyle = '#ffd60a';
        c.beginPath(); c.moveTo(1.5, -67.5); c.lineTo(-0.8, -64.3); c.lineTo(0.8, -64.3); c.lineTo(-0.6, -61.6);
        c.lineTo(2.6, -65); c.lineTo(1, -65); c.closePath(); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#00b4d8';
        c.beginPath(); c.moveTo(2, -47); c.lineTo(-4, -38); c.lineTo(0, -38); c.lineTo(-3, -30);
        c.lineTo(5, -41); c.lineTo(1, -41); c.lineTo(4, -47); c.closePath(); c.fill();
      },
      mao: function (c, o) {
        // o pau elétrico, sempre na mão, com faíscas azuis
        c.fillStyle = '#2b2d42'; rr(c, -1.8, 14, 3.6, 18, 1.5); c.fill();
        c.fillStyle = '#90e0ef'; rr(c, -2.2, 29, 4.4, 5, 2); c.fill();
        c.strokeStyle = 'rgba(144,224,239,.9)'; c.lineWidth = 0.9;
        const tt = (o.t || 0) * 30;
        c.beginPath(); c.moveTo(0, 31);
        for (let i = 1; i <= 3; i++) c.lineTo(Math.sin(tt + i * 2.1) * 3.5, 31 + i * 2.6);
        c.stroke();
      }
    },
    // a Pantera Negra (pedido do Isaac, 2026-11-07): capacete preto com orelhas de gato,
    // olhos prateados, o colar de garras e as garras na mão
    pantera: {
      cabeca: function (c) {
        c.fillStyle = '#16161d';
        for (const k of [-1, 1]) {                      // orelhinhas de gato
          c.beginPath(); c.moveTo(k * 7.6, -66); c.lineTo(k * 6.2, -73.5); c.lineTo(k * 2.4, -67.5); c.closePath(); c.fill();
        }
        c.strokeStyle = '#8d8da6'; c.lineWidth = 0.6;   // os riscos de vibranium
        c.beginPath(); c.moveTo(1, -68); c.lineTo(1, -63.5); c.stroke();
        c.beginPath(); c.moveTo(-6.5, -55); c.quadraticCurveTo(1, -51.5, 8.5, -55); c.stroke();
        for (const ex of [-2.6, 4.4]) {
          c.save(); c.translate(ex, -61); c.rotate(ex < 0 ? 0.35 : -0.35);
          c.fillStyle = '#e9ecef';
          c.beginPath(); c.ellipse(0, 0, 2.8, 1.3, 0, 0, TAU); c.fill();
          c.restore();
        }
      },
      peito: function (c) {
        c.fillStyle = '#c0c0d4';                        // o colar de garras
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (0.18 + i * 0.107), px = Math.cos(a) * 8, py = -50 + Math.sin(a) * 5;
          c.beginPath(); c.moveTo(px - 1.1, py); c.lineTo(px + 1.1, py); c.lineTo(px, py + 3.2); c.closePath(); c.fill();
        }
        c.strokeStyle = 'rgba(157,78,221,.75)'; c.lineWidth = 0.7;
        c.beginPath(); c.moveTo(-6, -42); c.lineTo(0, -35); c.lineTo(6, -42); c.stroke();
        c.beginPath(); c.moveTo(-4, -32); c.lineTo(0, -29); c.lineTo(4, -32); c.stroke();
      },
      mao: function (c) {
        c.strokeStyle = '#e9ecef'; c.lineWidth = 1.2; c.lineCap = 'round';
        for (const k of [-2.6, 0, 2.6]) {
          c.beginPath(); c.moveTo(k, 21.5); c.lineTo(k * 1.3, 26.5); c.stroke();
        }
      }
    },
    // o Gavião Arqueiro (pedido do Isaac, 2026-11-29): igual ao da Casa assombrada, roxo e
    // preto, máscara roxa, cabelo curto castanho, a aljava com setas roxas às costas e o
    // arco na mão. Só desenha isto o Gavião da Marvel (o da Casa assombrada não tem
    // `poder` e desenha o arco e a máscara à parte, para não ficarem a dobrar).
    // o.arco = { pega: 0..1 (a tirar a seta), puxa: 0..1 (a corda), seta: true se está na corda }
    gaviao: {
      cabeca: function (c, o, d) {
        if (!d || !d.poder) return;
        c.fillStyle = '#6b4a2b'; rr(c, -8.6, -71.5, 17.2, 6.5, 3); c.fill(); c.fillRect(-8.6, -68, 3, 5);
        c.fillStyle = '#5a189a'; rr(c, -6.5, -63.4, 14, 4.6, 2); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-2.2, -61, 1.6, 1.3, 0, 0, TAU); c.ellipse(4.2, -61, 1.6, 1.3, 0, 0, TAU); c.fill();
        c.fillStyle = '#22223b'; c.beginPath(); c.arc(-1.9, -61, 0.8, 0, TAU); c.arc(4.5, -61, 0.8, 0, TAU); c.fill();
      },
      costas: function (c, o, d) {      // a aljava, por trás do corpo, com as penas das setas de fora
        if (!d || !d.poder) return;
        c.fillStyle = '#3c096c'; rr(c, -15, -53, 7, 22, 2); c.fill();
        c.fillStyle = '#c77dff'; c.fillRect(-15, -58, 2, 6); c.fillRect(-11, -59, 2, 7);
        c.fillStyle = '#7b2cbf'; c.fillRect(-13, -57, 2, 5);
      },
      peito: function (c, o, d) {
        if (!d || !d.poder) return;
        c.strokeStyle = '#2b2b2b'; c.lineWidth = 2.2;          // a correia da aljava
        c.beginPath(); c.moveTo(7.5, -50); c.lineTo(-10.5, -30); c.stroke();
        c.fillStyle = '#c77dff';                               // o alvo roxo no peito
        c.beginPath(); c.arc(3.5, -42, 3.2, 0, TAU); c.fill();
        c.fillStyle = '#4a1a6b'; c.beginPath(); c.arc(3.5, -42, 1.4, 0, TAU); c.fill();
        c.fillStyle = '#1b1b1b'; c.fillRect(-11.6, -30.5, 23.2, 2.4);
      },
      mao: function (c, o, d) {         // o arco: em pé fica direito; a apontar fica de lado, com a corda
        if (!d || !d.poder) return;
        arcoGaviao(c, o);
      },
      maoT: function (c, o, d) {        // a mão de trás com a seta acabada de tirar da aljava
        if (!d || !d.poder || !o.arco || !(o.arco.pega > 0)) return;
        c.strokeStyle = '#c77dff'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(0, 8); c.lineTo(0, 30); c.stroke();
        c.fillStyle = '#e9ecef'; c.beginPath(); c.moveTo(0, 34); c.lineTo(-2.6, 29); c.lineTo(2.6, 29); c.closePath(); c.fill();
        c.fillStyle = '#7b2cbf'; c.beginPath(); c.moveTo(0, 10); c.lineTo(-3, 5); c.lineTo(0, 7); c.lineTo(3, 5); c.closePath(); c.fill();
      }
    },
    // o Doutor Estranho (pedido do Isaac, 2026-12-01): cabelo escuro com as pontas grisalhas,
    // bigode e pera, a gola alta da capa vermelha, o amuleto dourado ao peito e um círculo de
    // magia cor de laranja em cada mão
    estranho: {
      ambas: true,
      atras: function (c) {             // a gola alta da capa, por trás da cabeça
        c.fillStyle = '#a4161a';
        c.beginPath(); c.moveTo(-10.5, -50); c.lineTo(-13, -67); c.lineTo(-7.5, -59); c.lineTo(9.5, -59);
        c.lineTo(15, -67); c.lineTo(12.5, -50); c.closePath(); c.fill();
      },
      cabeca: function (c) {
        c.fillStyle = '#2b2118'; rr(c, -8.6, -71.5, 17.2, 6.5, 3); c.fill();
        c.fillRect(-8.6, -68, 2.6, 6); c.fillRect(6, -68, 2.6, 6);
        c.fillStyle = '#c9ced6'; c.fillRect(-8.6, -64.5, 2.6, 3); c.fillRect(6, -64.5, 2.6, 3);
        c.fillStyle = '#2b2118';
        c.beginPath(); c.moveTo(-2.8, -55.4); c.quadraticCurveTo(1, -57.6, 4.8, -55.4); c.lineTo(4.2, -54.3);
        c.quadraticCurveTo(1, -56, -2.2, -54.3); c.closePath(); c.fill();
        rr(c, -0.4, -53.8, 2.8, 2.8, 1); c.fill();
      },
      peito: function (c, o) {
        c.strokeStyle = '#6b4423'; c.lineWidth = 2.4;             // as faixas cruzadas da túnica
        c.beginPath(); c.moveTo(-8, -50); c.lineTo(5, -31); c.moveTo(8, -50); c.lineTo(-5, -31); c.stroke();
        c.fillStyle = '#8b5a2b'; c.fillRect(-11.6, -31, 23.2, 3);  // o cinto
        const b = 0.5 + 0.5 * Math.sin((o.t || 0) * 4);
        c.fillStyle = '#e0a526'; c.beginPath(); c.arc(0, -43, 3.8, 0, TAU); c.fill();   // o amuleto
        c.fillStyle = 'rgba(138,201,38,' + (0.5 + 0.4 * b) + ')';
        c.beginPath(); c.ellipse(0, -43, 2, 1.3, 0, 0, TAU); c.fill();
      },
      mao: function (c, o) { circuloMagia(c, 0, 22, 7.5, o.t || 0, 0.9); }
    },
    capitao: {
      cabeca: function (c) {
        c.fillStyle = '#1d4e89';
        c.beginPath();
        c.moveTo(-8.4, -62.6); c.lineTo(-8.4, -64); c.quadraticCurveTo(-8.4, -69, 0, -69.2);
        c.quadraticCurveTo(8.4, -69, 8.4, -64); c.lineTo(8.4, -62.6); c.closePath(); c.fill();
        c.fillRect(-8.4, -63, 3.2, 10);              // abas do capacete
        c.fillRect(5.2, -63, 3.2, 10);
        c.fillStyle = '#fff';
        c.font = 'bold 6px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('A', 1, -65.4);
        c.beginPath(); c.moveTo(-8.4, -64); c.lineTo(-11.4, -67); c.lineTo(-8.4, -62.5); c.fill();
        c.beginPath(); c.moveTo(8.4, -64); c.lineTo(11.4, -67); c.lineTo(8.4, -62.5); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#fff'; G.gfx.star(c, 0, -41, 5, '#ffffff', 0);
        c.fillStyle = '#c1121f'; c.fillRect(-11.6, -32, 23.2, 1.7); c.fillRect(-11.8, -28.6, 23.6, 1.6);
        c.fillStyle = '#fff'; c.fillRect(-11.7, -30.3, 23.4, 1.7);
      },
      mao: function (c, o) {
        if (o.semEscudo) return;
        escudo(c, 0, 20, 10.5, 0);
      }
    },
    thor: {
      atras: function (c) {
        c.fillStyle = '#c98a1b'; rr(c, -10, -69, 20, 22, 6); c.fill();
      },
      cabeca: function (c) {
        c.fillStyle = '#c98a1b';
        c.beginPath(); c.moveTo(-9, -60); c.quadraticCurveTo(-9, -70.5, 0.5, -70.5);
        c.quadraticCurveTo(10, -70.5, 9.4, -62); c.quadraticCurveTo(4, -66, -2, -65); c.quadraticCurveTo(-6, -64, -9, -60); c.fill();
        c.strokeStyle = '#a86d0f'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(-2.5, -53.4); c.quadraticCurveTo(1, -51.8, 4.6, -53.4); c.stroke();
      },
      peito: function (c) {
        c.fillStyle = '#c9ced6';
        for (const [x, y] of [[-4.5, -45], [4.5, -45], [-4.5, -38], [4.5, -38]]) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); }
        c.fillStyle = '#6b4423'; c.fillRect(-11.6, -30, 23.2, 2.5);
      },
      mao: function (c) {
        c.fillStyle = '#7a5230'; c.fillRect(-1.3, 16, 2.6, 14);
        c.fillStyle = '#9aa3b0'; rr(c, -7, 27, 14, 9, 2); c.fill();
        c.fillStyle = '#c9ced6'; c.fillRect(-6, 28, 12, 2.2);
      }
    },
    hulk: {
      cabeca: function (c) {
        c.fillStyle = '#1b1b1b';
        c.beginPath();
        c.moveTo(-8.6, -63); c.lineTo(-8.8, -69); c.lineTo(-5, -71.5); c.lineTo(-2, -69.5); c.lineTo(1, -72);
        c.lineTo(4, -69.5); c.lineTo(7, -71.5); c.lineTo(8.8, -68); c.lineTo(8.6, -63); c.lineTo(4, -66); c.lineTo(-4, -66); c.closePath(); c.fill();
      },
      peito: function (c) {
        c.strokeStyle = 'rgba(20,60,10,.45)'; c.lineWidth = 0.9;
        c.beginPath(); c.moveTo(0, -48); c.lineTo(0, -32); c.stroke();
        c.beginPath(); c.arc(-4.2, -44, 4, 0.2, Math.PI - 0.2); c.stroke();
        c.beginPath(); c.arc(4.2, -44, 4, 0.2, Math.PI - 0.2); c.stroke();
        for (const y of [-37, -33.5]) { c.beginPath(); c.moveTo(-4, y); c.lineTo(4, y); c.stroke(); }
      }
    },
    loki: {
      atras: function (c) { c.fillStyle = '#111'; rr(c, -9.5, -66, 19, 16, 4); c.fill(); },
      cabeca: function (c) {
        c.strokeStyle = '#e0a526'; c.lineWidth = 2.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-4.5, -67); c.quadraticCurveTo(-8, -76, -14, -86); c.stroke();
        c.beginPath(); c.moveTo(6.5, -67); c.quadraticCurveTo(10, -76, 16, -86); c.stroke();
        c.fillStyle = '#e0a526';
        c.beginPath(); c.moveTo(-8.6, -63.6); c.quadraticCurveTo(1, -73, 10.6, -63.6); c.lineTo(8.6, -62.4); c.lineTo(-6.6, -62.4); c.closePath(); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#e0a526'; c.fillRect(-1.4, -50, 2.8, 20);
        c.fillStyle = '#111'; c.fillRect(-11.6, -30, 23.2, 2.4);
      }
    },
    thanos: {
      cabeca: function (c) {
        c.strokeStyle = 'rgba(40,10,60,.5)'; c.lineWidth = 0.7;
        for (const x of [-1.5, 1, 3.5]) { c.beginPath(); c.moveTo(x, -54.4); c.lineTo(x, -51.6); c.stroke(); }
        c.fillStyle = '#e0a526';
        c.beginPath(); c.moveTo(-8.6, -62.5); c.lineTo(-8.6, -66); c.quadraticCurveTo(1, -73, 10.6, -66); c.lineTo(10.6, -62.5);
        c.lineTo(7, -65); c.lineTo(-5, -65); c.closePath(); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#e0a526';
        c.beginPath(); c.moveTo(-9, -50); c.lineTo(9, -50); c.lineTo(5, -42); c.lineTo(-5, -42); c.closePath(); c.fill();
        c.fillRect(-11.6, -30, 23.2, 2.4);
      },
      mao: function (c, o) {          // a manopla dourada com as pedras
        c.fillStyle = '#e0a526'; c.beginPath(); c.arc(0, 19, 6, 0, TAU); c.fill();
        const gemas = ['#e63946', '#4361ee', '#ffd166', '#2a9d8f', '#9d4edd', '#f77f00'];
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i / 6) * TAU;
          c.fillStyle = gemas[i];
          c.beginPath(); c.arc(Math.cos(a) * 3.4, 19 + Math.sin(a) * 3.4, 1.2, 0, TAU); c.fill();
        }
        if (o.brilho) {
          c.fillStyle = 'rgba(255,230,150,.35)'; c.beginPath(); c.arc(0, 19, 11, 0, TAU); c.fill();
        }
      }
    },
    venom: {
      cabeca: function (c, o) {
        c.fillStyle = '#111'; rr(c, -8, -68, 16, 17, 5); c.fill();
        c.fillStyle = '#fff';
        for (const k of [-1, 1]) {
          c.beginPath();
          const ex = 1 + k * 3.8;
          c.moveTo(ex - k * 1, -59.5); c.quadraticCurveTo(ex + k * 5.5, -63, ex + k * 3.4, -66.5);
          c.quadraticCurveTo(ex - k * 2.2, -64, ex - k * 1, -59.5); c.fill();
        }
        if (o.tonto) return;
        c.fillStyle = '#fff';
        c.beginPath(); c.moveTo(-6, -57); c.quadraticCurveTo(1, -50.2, 8, -57); c.quadraticCurveTo(1, -54.6, -6, -57); c.fill();
        c.strokeStyle = '#111'; c.lineWidth = 0.5;
        for (let x = -4; x <= 6; x += 2) { c.beginPath(); c.moveTo(x, -56.8); c.lineTo(x + 1, -53.6); c.stroke(); }
        c.fillStyle = '#e5383b'; c.beginPath(); c.ellipse(2, -52.8, 1.4, 2.4, 0.2, 0, TAU); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#fff';
        c.beginPath(); c.ellipse(0, -43, 2.4, 4, 0, 0, TAU); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.lineCap = 'round';
        for (const k of [-1, 1]) {
          c.beginPath(); c.moveTo(0, -45); c.quadraticCurveTo(k * 5, -49, k * 9, -48); c.stroke();
          c.beginPath(); c.moveTo(0, -41); c.quadraticCurveTo(k * 5, -38, k * 9, -33); c.stroke();
        }
      }
    },
    duende: {
      cabeca: function (c) {
        c.fillStyle = '#5b2a86';
        c.beginPath(); c.moveTo(-9, -63.5); c.quadraticCurveTo(-3, -71, 2, -70); c.quadraticCurveTo(10, -72, 15, -80);
        c.quadraticCurveTo(12, -69, 10, -63.5); c.closePath(); c.fill();
        c.fillStyle = '#6ab04c';
        c.beginPath(); c.moveTo(-8, -60); c.lineTo(-11.5, -63); c.lineTo(-8, -56); c.fill();
        c.fillStyle = '#ffd60a';
        c.beginPath(); c.ellipse(-2.2, -61, 1.7, 1.2, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(4.2, -61, 1.7, 1.2, 0, 0, TAU); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#5b2a86';
        c.beginPath(); c.moveTo(-9, -50); c.lineTo(-3, -50); c.lineTo(-5, -28); c.lineTo(-12, -28); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(9, -50); c.lineTo(3, -50); c.lineTo(5, -28); c.lineTo(12, -28); c.closePath(); c.fill();
      }
    },
    ultron: {
      cabeca: function (c, o) {
        c.fillStyle = '#b8c0cc'; rr(c, -8, -68, 16, 17, 5); c.fill();
        c.fillStyle = '#8d96a3'; c.fillRect(-8, -60, 3, 7); c.fillRect(5, -60, 3, 7);
        c.fillStyle = o.tonto ? '#ffb3b3' : '#ff2d2d';
        c.beginPath(); c.moveTo(-4.8, -62.5); c.lineTo(-0.6, -61.2); c.lineTo(-4.4, -60); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(6.8, -62.5); c.lineTo(2.6, -61.2); c.lineTo(6.4, -60); c.closePath(); c.fill();
        c.fillRect(-2.5, -55.6, 7, 1.4);
      },
      peito: function (c, o) {
        c.fillStyle = '#6c757d'; c.fillRect(-1, -50, 2, 22);
        c.fillStyle = 'rgba(255,45,45,' + (0.6 + 0.3 * Math.sin(o.t * 7)) + ')';
        c.beginPath(); c.arc(0, -42, 3.2, 0, TAU); c.fill();
      }
    },
    caveira: {
      cabeca: function (c, o) {
        c.fillStyle = '#c1121f'; rr(c, -8, -68, 16, 17, 5); c.fill();
        c.fillStyle = '#3a0306';
        if (!o.tonto) {
          c.beginPath(); c.ellipse(-2.4, -61.4, 2.6, 2.2, 0.2, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(4.4, -61.4, 2.6, 2.2, -0.2, 0, TAU); c.fill();
        }
        c.beginPath(); c.moveTo(1, -59.4); c.lineTo(-0.3, -56.8); c.lineTo(2.3, -56.8); c.closePath(); c.fill();
        c.fillRect(-3, -54.8, 8, 1.2);
        for (let x = -2; x <= 4; x += 2) c.fillRect(x, -55.8, 0.6, 3);
      },
      peito: function (c) {
        c.fillStyle = '#111'; c.fillRect(-11.6, -31, 23.2, 3);
        c.fillStyle = '#c1121f'; c.beginPath(); c.arc(-5, -45, 2, 0, TAU); c.fill();
      }
    },
    ladrao: {
      cabeca: function (c) {
        c.fillStyle = '#212529';                       // gorro
        c.beginPath(); c.moveTo(-8.4, -64); c.lineTo(-8.4, -66);
        c.quadraticCurveTo(-8.4, -70.5, 0.5, -70.5); c.quadraticCurveTo(9.4, -70.5, 9.4, -66);
        c.lineTo(9.4, -64); c.closePath(); c.fill();
        c.fillRect(-8.4, -65.5, 17.8, 2.6);
        c.fillStyle = '#212529'; c.fillRect(-8.4, -63, 17.8, 4.4);   // máscara nos olhos
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(-2.2, -61, 1.1, 0, TAU); c.arc(4.2, -61, 1.1, 0, TAU); c.fill();
      },
      peito: function (c) {                            // camisola às riscas
        c.fillStyle = '#f1f3f5';
        for (let i = 0; i < 4; i++) c.fillRect(-11.5 + i * 0.4, -47 + i * 5, 23 - i * 0.8, 2.6);
      }
    },
    cozinheiro: {
      cabeca: function (c) {
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(-4.5, -71, 5.5, 0, TAU); c.arc(1.5, -73.5, 6.5, 0, TAU); c.arc(7, -70.5, 5, 0, TAU); c.fill();
        rr(c, -8.4, -70, 17.5, 6, 2); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#dee2e6'; rr(c, -6, -47, 12, 15, 2); c.fill();
        c.fillStyle = '#e63946'; c.fillRect(-11.6, -31, 23.2, 3);
      }
    },
    policia: {
      cabeca: function (c) {
        c.fillStyle = '#1d3557';
        rr(c, -8.6, -71, 17.2, 6.5, 2.5); c.fill();
        c.fillStyle = '#111'; c.fillRect(-8.6, -65.2, 19.5, 1.8);
        c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0.5, -68, 1.7, 0, TAU); c.fill();
      },
      peito: function (c) {
        c.fillStyle = '#ffd166'; G.gfx.star(c, -4.5, -44, 2.6, '#ffd166', 0);
        c.fillStyle = '#111'; c.fillRect(-0.9, -50, 1.8, 11);
        c.fillRect(-11.6, -30.5, 23.2, 2.4);
      }
    }
  };

  // o arco do Gavião Arqueiro, desenhado na mão da frente (o braço do boneco aponta para +y).
  // Em pé o arco fica direito; com o braço esticado (o.braco = 1) fica de lado, com a corda
  // puxada para trás e a seta pronta. Quando a corda está toda puxada, a seta brilha.
  function arcoGaviao(c, o) {
    const A = o.arco || null, mira = Math.max(0, Math.min(1, o.braco || 0));
    const puxa = A && A.seta ? 2 + 9 * A.puxa : 0, forte = !!(A && A.seta && A.puxa >= 1);
    c.save(); c.translate(0, 18.5); c.rotate(-Math.PI / 2 * (1 - mira));
    const cy = -13, R = 15, tx = R * Math.sin(1.2), ty = cy + R * Math.cos(1.2), my = ty - puxa;
    c.lineCap = 'round';
    c.strokeStyle = '#5a189a'; c.lineWidth = 2.8;
    c.beginPath(); c.arc(0, cy, R, Math.PI / 2 - 1.2, Math.PI / 2 + 1.2); c.stroke();
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(0, cy, R, Math.PI / 2 - 0.25, Math.PI / 2 + 0.25); c.stroke();
    c.strokeStyle = '#f1f3f5'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-tx, ty); c.lineTo(0, my); c.lineTo(tx, ty); c.stroke();
    if (A && A.seta) {
      const ponta = my + 27;
      if (forte) {
        c.fillStyle = 'rgba(255,209,102,' + (0.35 + 0.25 * Math.sin((o.t || 0) * 18)) + ')';
        c.beginPath(); c.arc(0, ponta - 3, 7, 0, TAU); c.fill();
      }
      c.strokeStyle = forte ? '#ffd166' : '#c77dff'; c.lineWidth = forte ? 2.6 : 1.8;
      c.beginPath(); c.moveTo(0, my); c.lineTo(0, ponta - 4); c.stroke();
      c.fillStyle = forte ? '#fff3b0' : '#e9ecef';
      c.beginPath(); c.moveTo(0, ponta); c.lineTo(-2.8, ponta - 5.5); c.lineTo(2.8, ponta - 5.5); c.closePath(); c.fill();
      c.fillStyle = '#7b2cbf';
      c.beginPath(); c.moveTo(0, my + 5); c.lineTo(-3.2, my); c.lineTo(0, my + 2); c.lineTo(3.2, my); c.closePath(); c.fill();
    }
    c.restore();
  }

  // um círculo de magia cor de laranja do Doutor Estranho: dois anéis, um quadrado a rodar
  // lá dentro e faíscas à volta (nas mãos dele e nos tiros)
  function circuloMagia(c, x, y, r, t, al) {
    c.save(); c.translate(x, y);
    c.globalAlpha *= al === undefined ? 1 : al;
    c.strokeStyle = '#ff9f1c'; c.lineWidth = Math.max(1, r * 0.16);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.lineWidth = Math.max(0.6, r * 0.08);
    c.beginPath(); c.arc(0, 0, r * 0.62, 0, TAU); c.stroke();
    c.rotate(t * 3);
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      c.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      c.lineTo(Math.cos(a + Math.PI / 2) * r * 0.62, Math.sin(a + Math.PI / 2) * r * 0.62);
    }
    c.stroke();
    c.fillStyle = '#ffd166';
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.12 + 0.4, 0, TAU); c.fill();
    }
    c.restore();
  }

  function escudo(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    const an = ['#c1121f', '#f1f1f1', '#c1121f', '#1d4e89'];
    for (let i = 0; i < 4; i++) {
      c.fillStyle = an[i]; c.beginPath(); c.arc(0, 0, r * (1 - i * 0.22), 0, TAU); c.fill();
    }
    G.gfx.star(c, 0, 0, r * 0.34, '#ffffff', 0);
    c.restore();
  }

  /* o boneco inteiro. o = {t, dir, fase, anda, braco, tonto, algemas, cima, partes, ...} */
  function boneco(c, d, o) {
    const det = DETALHE[d.id] || {};
    const k = d.grande || 1;
    const pt = o.partes;
    c.save();
    c.scale((o.dir || 1) * k, k);

    function peca(nome, px, py, fn) {
      const p = pt && pt[nome];
      c.save();
      if (p) { c.translate(px + p.dx, py + p.dy); c.rotate(p.r); c.translate(-px, -py); }
      fn();
      c.restore();
    }

    const sw = o.anda ? Math.sin(o.fase) * 0.55 : 0;
    const noAr = o.noAr;
    let aF = -0.2 - sw * 0.8, aT = 0.2 + sw * 0.8;   // ângulos dos braços (frente / trás)
    if (o.aceno > 0) aF = 0.25 - 3.05 * o.aceno;     // o braço à frente, de baixo para cima
    if (o.braco > 0) aF = -0.2 + (-1.35) * o.braco;
    if (o.algemas) { aF = 0.42; aT = -0.52; }
    if (o.cima) { aF = -2.75; aT = 2.75; }
    if (noAr && !o.cima && !o.algemas && o.braco <= 0) { aF = -0.9; aT = 0.9; }
    if (o.bracoT !== undefined && o.bracoT !== null && !o.algemas && !o.cima) aT = o.bracoT;   // o Gavião: a mão de trás vai à aljava e puxa a corda

    // capa, por trás de tudo
    if (d.capa) {
      peca('tronco', 0, -38, function () {
        const ond = Math.sin(o.t * 7 + (o.fase || 0)) * 2.5 + (o.anda ? 4 : 0);
        c.fillStyle = d.capa;
        c.beginPath(); c.moveTo(-8, -49); c.lineTo(8, -49);
        c.lineTo(-4 - ond * 0.4, -12); c.quadraticCurveTo(-12 - ond, -11, -17 - ond, -14); c.closePath(); c.fill();
      });
    }
    // voo: prancha do Duende Verde ou os jatos
    if (o.prancha) {
      c.fillStyle = '#3d405b';
      c.beginPath(); c.moveTo(-20, 3); c.quadraticCurveTo(-10, -2, -4, 2); c.lineTo(0, -1); c.lineTo(4, 2);
      c.quadraticCurveTo(10, -2, 22, 3); c.quadraticCurveTo(10, 8, 0, 6); c.quadraticCurveTo(-10, 8, -20, 3); c.fill();
      c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(-6, 3, 1.3, 0, TAU); c.arc(6, 3, 1.3, 0, TAU); c.fill();
    }
    if (o.jato) {
      for (const lx of [-5, 5]) {
        const fl = 8 + Math.random() * 8 * o.jato;
        c.fillStyle = d.id === 'ultron' ? '#ff5d5d' : '#ffb703';
        c.beginPath(); c.moveTo(lx - 3.5, 0); c.lineTo(lx, fl + 6); c.lineTo(lx + 3.5, 0); c.fill();
        c.fillStyle = '#fff3b0';
        c.beginPath(); c.moveTo(lx - 1.8, 0); c.lineTo(lx, fl * 0.6 + 3); c.lineTo(lx + 1.8, 0); c.fill();
      }
    }

    // pernas e ancas
    peca('pernas', 0, -14, function () {
      const aP = noAr ? 0.35 : sw;
      for (const [lx, a] of [[-5, -aP], [5, aP]]) {
        c.save(); c.translate(lx, -22); c.rotate(a);
        c.fillStyle = d.pernas; rr(c, -4.6, 0, 9.2, 22, 2); c.fill();
        c.fillStyle = d.pes || sombra(d.pernas, -0.25); c.fillRect(-4.6, 17, 9.2, 5);
        c.restore();
      }
      c.fillStyle = d.ancas || d.pernas; rr(c, -11.2, -27.5, 22.4, 6.5, 2); c.fill();
    });

    function braco(lado, ang) {
      c.save(); c.translate(lado * 9.2, -47); c.rotate(ang);
      c.fillStyle = d.bracos; rr(c, -3.6, -2.5, 7.2, 19, 3.5); c.fill();
      c.fillStyle = d.maos || AMARELO_LEGO;
      c.beginPath(); c.arc(0, 18.5, 4.3, 0, TAU); c.fill();
      c.fillStyle = sombra(d.maos || AMARELO_LEGO, -0.3);
      c.beginPath(); c.arc(0, 19.8, 1.6, 0, TAU); c.fill();
      if ((lado > 0 || det.ambas) && det.mao && !o.algemas) det.mao(c, o, d);
      if (lado < 0 && det.maoT && !o.algemas) det.maoT(c, o, d);
      if (o.algemas) {
        c.strokeStyle = '#adb5bd'; c.lineWidth = 1.5;
        c.beginPath(); c.arc(0, 18, 3.6, 0, TAU); c.stroke();
      }
      c.restore();
    }

    if (det.costas) peca('tronco', 0, -38, function () { det.costas(c, o, d); });   // às costas, por trás do corpo
    peca('bracoT', -9, -40, function () { braco(-1, aT); });
    peca('tronco', 0, -38, function () {
      c.fillStyle = d.tronco;
      c.beginPath(); c.moveTo(-12, -27); c.lineTo(12, -27); c.lineTo(9, -50.5); c.lineTo(-9, -50.5); c.closePath(); c.fill();
      c.strokeStyle = sombra(d.tronco, -0.3); c.lineWidth = 0.8; c.stroke();
      if (det.peito) det.peito(c, o, d);
    });
    if (o.algemas) {                  // correntinha entre as mãos
      c.strokeStyle = '#adb5bd'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(-1.5, -30); c.lineTo(3, -30.5); c.stroke();
    }
    peca('cabeca', 0, -60, function () {
      if (det.atras) det.atras(c, o, d);
      c.fillStyle = d.pele || AMARELO_LEGO;
      rr(c, -3.2, -52.5, 6.4, 3, 1); c.fill();
      rr(c, -8, -68, 16, 17, 5); c.fill();
      c.fillStyle = sombra(d.pele || AMARELO_LEGO, -0.08);
      rr(c, -4.6, -71.6, 9.2, 4.4, 1.6); c.fill();
      if (!d.semRosto) rosto(c, o.tonto ? 'tonto' : (d.expr || 'feliz'), o.t);
      if (det.cabeca) det.cabeca(c, o, d);
      if (o.tonto && d.semRosto) rosto(c, 'tonto', o.t);
    });
    peca('bracoF', 9, -40, function () { braco(1, aF); });
    c.restore();

    if (o.tonto) {                    // estrelinhas à volta da cabeça
      for (let i = 0; i < 3; i++) {
        const a = o.t * 4 + (i / 3) * TAU;
        G.gfx.star(c, Math.cos(a) * 14 * k, -80 * k + Math.sin(a) * 4, 3.2, '#ffd166', a);
      }
    }
  }

  // só a cabeça (para o HUD e as setas)
  function cabecinha(c, d, x, y, esc, t, o) {
    c.save(); c.translate(x, y); c.scale(esc, esc); c.translate(0, 60);
    const det = DETALHE[d.id] || {};
    o = o || {};
    o.t = t;
    if (det.atras) det.atras(c, o, d);
    c.fillStyle = d.pele || AMARELO_LEGO;
    rr(c, -8, -68, 16, 17, 5); c.fill();
    c.fillStyle = sombra(d.pele || AMARELO_LEGO, -0.08);
    rr(c, -4.6, -71.6, 9.2, 4.4, 1.6); c.fill();
    if (!d.semRosto) rosto(c, d.expr || 'feliz', t);
    if (det.cabeca) det.cabeca(c, o, d);
    c.restore();
  }

  /* ---------- as personagens ---------- */
  const HEROIS = [
    { id: 'ferro', nome: 'Homem de Ferro', poder: 'raio', vel: 340, salto: 760, cd: 0.3, voa: true, semRosto: true,
      tronco: '#b5121b', bracos: '#b5121b', maos: '#e8b923', pernas: '#b5121b', ancas: '#e8b923', pes: '#e8b923' },
    { id: 'aranha', nome: 'Homem-Aranha', poder: 'teia', vel: 365, salto: 900, cd: 0.38, semRosto: true,
      tronco: '#d62828', bracos: '#d62828', maos: '#d62828', pernas: '#1d4e89', ancas: '#1d4e89', pes: '#d62828' },
    { id: 'capitao', nome: 'Capitão América', poder: 'escudo', vel: 345, salto: 800, cd: 0.25,
      tronco: '#1d4e89', bracos: '#1d4e89', maos: '#c1121f', pernas: '#1d4e89', ancas: '#1d4e89', pes: '#c1121f' },
    { id: 'thor', nome: 'Thor', poder: 'trovao', vel: 330, salto: 800, cd: 0.6, capa: '#c1121f',
      tronco: '#3d405b', bracos: '#3d405b', pernas: '#2b2d42', ancas: '#2b2d42' },
    { id: 'hulk', nome: 'Hulk', poder: 'smash', vel: 320, salto: 960, cd: 0.8, grande: 1.35, expr: 'bravo',
      pele: '#5fb041', tronco: '#5fb041', bracos: '#5fb041', maos: '#5fb041', pernas: '#6a3d9a', ancas: '#6a3d9a', pes: '#5fb041' },
    // a Pantera Negra dá um salto rápido em frente com as garras (energia roxa)
    { id: 'pantera', nome: 'Pantera Negra', poder: 'garras', vel: 385, salto: 920, cd: 0.5, semRosto: true,
      pele: '#16161d', tronco: '#1c1c26', bracos: '#1c1c26', maos: '#1c1c26', pernas: '#1c1c26', ancas: '#2b2b3a', pes: '#2b2b3a' },
    // a Menina Laser: de longe dispara raios laser; ao pé dá com os paus elétricos
    { id: 'laser', nome: 'Menina Laser', poder: 'laser', vel: 370, salto: 880, cd: 0.32,
      tronco: '#7b2cbf', bracos: '#7b2cbf', pernas: '#3c096c', ancas: '#00b4d8', pes: '#00b4d8' },
    // o Gavião Arqueiro (como na Casa assombrada): carregar no ⚡ tira a seta da aljava e
    // puxa a corda; largar o ⚡ solta a seta. Com a corda toda puxada a seta vale por duas
    { id: 'gaviao', nome: 'Gavião Arqueiro', poder: 'arco', vel: 355, salto: 880, cd: 0.22,
      pele: '#f2c6a0', tronco: '#4a1a6b', bracos: '#2b2b2b', maos: '#2b2b2b', pernas: '#2b2b2b', ancas: '#4a1a6b', pes: '#1b1b1b' },
    // o Doutor Estranho (pedido do Isaac, 2026-12-01): o ⚡ atira círculos de magia; o 🌀 (no
    // lugar do 🛡️) abre um PORTAL que leva a outro sítio da cidade. Ninguém o apanha: os tiros
    // dos maus fazem ricochete no escudo de magia dele (intocavel)
    { id: 'estranho', nome: 'Doutor Estranho', poder: 'magia', vel: 350, salto: 860, cd: 0.3, capa: '#c1121f', intocavel: true,
      pele: '#f2c6a0', tronco: '#1e3a8a', bracos: '#1e3a8a', maos: '#f2c6a0', pernas: '#1e3a8a', ancas: '#8b5a2b', pes: '#2b2118' }
  ];
  const MAGIA_V = 820;                 // a velocidade dos círculos de magia
  const PORTAL_DUR = 7;                // o portal fica aberto 7 s à espera que se entre
  const ARCO_PEGA = 0.12, ARCO_PUXA = 0.3, SETA_V = 1100;   // tirar a seta, puxar a corda (s) e a velocidade da seta
  // DESLIZAR no chão, como um carrinho no futebol (pedido do Isaac, 2026-11-29: "em todos os jogos da
  // Marvel dá para deslizar"). Vai rente ao chão: os tiros passam por cima e quem leva com ele cai
  const DESLIZA_V = 2.3;               // velocidade do deslize, em vezes a velocidade a andar do herói
  const DESLIZA_T = 0.55;              // quanto dura (s); vai travando até ao fim
  const DESLIZA_CD = 0.7;              // tempo até se poder deslizar outra vez (s)
  const DESLIZA_FILA = 0.35;           // carregar no ar: desliza mal toque no chão, se aterrar até lá (s)
  const DESLIZA_TOMBO = 1.4;           // quanto tempo o mau fica caído, tonto, a ver estrelas (s)
  const DESLIZA_ALTO = 0.32;           // a deslizar, o herói só tem esta parte da altura (os tiros passam por cima)
  const DESLIZA_INCL = 1.15, DESLIZA_PERNA = -0.4;   // deitado para trás (rad) e a perna esticada em frente
  const SURF_V = 1.35, SURF_T = 1.25;  // o deslize nas coisas a flutuar: mais rápido e mais comprido (s)
  const SURF_GRAV = 0.55;              // a fazer surf no ar, cai-se mais devagar (para chegar à coisa seguinte)
  const VILOES = [
    { id: 'loki', nome: 'Loki', tiro: 'magia', cor: '#52b788', expr: 'mau', capa: '#2e7d32',
      tronco: '#1b5e20', bracos: '#1b5e20', maos: '#111', pernas: '#111', ancas: '#111' },
    { id: 'thanos', nome: 'Thanos', tiro: 'roxo', cor: '#9d4edd', expr: 'mau', grande: 1.4, extra: 1,
      pele: '#8e6bb5', tronco: '#1d4e89', bracos: '#1d4e89', maos: '#8e6bb5', pernas: '#1d4e89', ancas: '#e0a526' },
    { id: 'venom', nome: 'Venom', tiro: 'gosma', cor: '#2b2d42', semRosto: true,
      pele: '#111111', tronco: '#111111', bracos: '#111111', maos: '#111111', pernas: '#111111', ancas: '#111111' },
    { id: 'duende', nome: 'Duende Verde', tiro: 'abobora', cor: '#f77f00', voa: true, semRosto: true, prancha: true,
      pele: '#6ab04c', tronco: '#6ab04c', bracos: '#6ab04c', maos: '#5b2a86', pernas: '#6ab04c', ancas: '#5b2a86', pes: '#5b2a86' },
    { id: 'ultron', nome: 'Ultron', tiro: 'laser', cor: '#ff2d2d', voa: true, semRosto: true, jato: true,
      pele: '#b8c0cc', tronco: '#9aa3b0', bracos: '#9aa3b0', maos: '#6c757d', pernas: '#9aa3b0', ancas: '#6c757d' },
    { id: 'caveira', nome: 'Caveira Vermelha', tiro: 'cubo', cor: '#4cc9f0', semRosto: true,
      pele: '#c1121f', tronco: '#2b2d42', bracos: '#2b2d42', maos: '#111', pernas: '#2b2d42', ancas: '#111' }
  ];
  const POLICIA = { id: 'policia', tronco: '#1d3557', bracos: '#1d3557', pernas: '#111', ancas: '#111' };
  const COZINHEIRO = { id: 'cozinheiro', tronco: '#eceff4', bracos: '#eceff4', pernas: '#495057', ancas: '#e63946' };
  // ladrões normais (não são da Marvel): partem o vidro, levam coisas brilhantes e,
  // quando são apanhados, põem o vidro outra vez e ficam boa gente
  const LADRAO = { id: 'ladrao', nome: 'ladrão', tronco: '#343a40', bracos: '#343a40',
    pernas: '#212529', ancas: '#212529', cor: '#868e96', expr: 'mau' };
  // gente normal da cidade (e crianças, mais pequeninas)
  const CIVIS = [
    { id: 'civil1', tronco: '#4361ee', bracos: '#4361ee', pernas: '#2b2d42', ancas: '#2b2d42' },
    { id: 'civil2', tronco: '#ff6fb1', bracos: '#ff6fb1', pernas: '#8e4585', ancas: '#8e4585' },
    { id: 'civil3', tronco: '#2a9d8f', bracos: '#2a9d8f', pernas: '#495057', ancas: '#495057' },
    { id: 'civil4', tronco: '#ffb703', bracos: '#ffb703', pernas: '#6a4c93', ancas: '#6a4c93' },
    { id: 'civil5', tronco: '#e76f51', bracos: '#e76f51', pernas: '#264653', ancas: '#264653' }
  ];
  const CRIANCA = { id: 'crianca', tronco: '#8ac926', bracos: '#8ac926', pernas: '#1982c4', ancas: '#1982c4', grande: 0.72 };

  /* ---------- as casas da cidade (abertas à frente, como um cenário de Lego) ---------- */
  const CASA_W = 320, CASA_ANDAR = 150;
  const CASAS = [
    { x: 520, cor: '#f4a3a8', telhado: '#c1121f' },
    { x: 2010, cor: '#ffe08a', telhado: '#e07a1f' },
    { x: 2700, cor: '#a8dadc', telhado: '#1d7874' },
    { x: 5140, cor: '#c9b6e4', telhado: '#6a4c93' },
    { x: 5980, cor: '#b5e6b5', telhado: '#2d6a4f' },
    { x: 6620, cor: '#cfe2ff', telhado: '#1d3557', herois: true }   // a casa dos heróis da Marvel
  ];
  // "na nossa casa, quando queremos dormir, dormimos na nossa cama; e tem um botão de dormir"
  const CASA_HEROIS = CASAS.find(function (h) { return h.herois; });
  const CAMA_X = CASA_HEROIS.x - CASA_W / 2 + 220, CAMA_Y = -CASA_ANDAR;   // lá em cima, no 1.º andar
  const FONTES = [1760, 3830];
  const SPAWN = [700, 1500, 2350, 4050, 4900, 5750];

  // 4.ª ronda de pedidos do Isaac (2026-10-03): "para chegar à polícia temos de ir de
  // CARRO DE CORRIDA, super rápido, com disparadores no carro; e os mauzões ficam sem
  // veículo quando lhes damos — e eles também dão com pistoladas".
  const CORRIDA_V = 1350, CORRIDA_W = 150;         // a MOTA dos Vingadores (era um carro; pedido do Isaac, 2026-11-29: mota e mais rápida)
  const PARQUE_X = CASA_HEROIS.x - 330;            // onde o carro fica quando se vai dormir
  // os vilões que andam a pé vêm de carro (o Venom de mota); os que voam já têm a prancha/jatos
  const VEICULOS = {
    loki: { tipo: 'carro', cor: '#2d6a4f', enfeite: '#e0a526' },
    thanos: { tipo: 'carro', cor: '#5a189a', enfeite: '#e0a526', grande: 1.22 },
    venom: { tipo: 'mota', cor: '#22223b', enfeite: '#f8f9fa' },
    caveira: { tipo: 'carro', cor: '#9d0208', enfeite: '#2b2d42' }
  };

  /* ---------- plataformas (sempre iguais: gerador com semente) ---------- */
  const PLAT = [];
  (function () {
    let seed = 20260919;
    function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    let x = 420;
    const CORES_T = ['#e3242b', '#1e6fd9', '#ffcf1a', '#1fae4b', '#ff8a1c'];
    while (x < MUNDO - 500) {
      const longeDasCasas = CASAS.every(function (h) { return Math.abs(x + 120 - h.x) > 420; });
      if (longeDasCasas && PRISOES.every(function (px) { return Math.abs(x + 120 - px) > 420; }) && Math.abs(x + 120 - TORRE_X) > 430 &&
          Math.abs(x + 120 - REST_X) > 450 && FONTES.every(function (f) { return Math.abs(x + 120 - f) > 260; })) {
        const nivel = r() < 0.45 ? 1 : (r() < 0.65 ? 2 : 3);
        const w = 200 + Math.floor(r() * 4) * 40;
        const cor = CORES_T[Math.floor(r() * CORES_T.length)];
        // `dono`: a coisa a que a plataforma pertence (quando o Loki põe tudo a flutuar, sobe com ela)
        PLAT.push({ x: x, y: [0, -150, -275, -390][nivel], w: w, cor: cor, dono: 'solta' + PLAT.length });
        if (nivel >= 2) PLAT.push({ x: x + (r() < 0.5 ? -170 : w - 20), y: -140, w: 190, cor: CORES_T[Math.floor(r() * 5)], dono: 'solta' + PLAT.length });
        if (nivel === 3) PLAT.push({ x: x + w * 0.5 - 90, y: -265, w: 180, cor: CORES_T[Math.floor(r() * 5)], dono: 'solta' + PLAT.length });
      }
      x += 420 + r() * 280;
    }
    // varandas da Torre dos Vingadores: uma escadinha em ziguezague até ao telhado
    for (let i = 0; i < 8; i++) {
      PLAT.push({ x: TORRE_X + (i % 2 === 0 ? -150 : 30), y: -110 - i * 110, w: 120, cor: '#7fa8cc', torre: true, dono: 'torre' });
    }
    PLAT.push({ x: TORRE_X - 165, y: -TORRE_H, w: 330, cor: '#5b8bb5', torre: true, dono: 'torre', telhadoTorre: true });   // telhado
    PLAT.push({ x: REST_X - REST_W / 2, y: -REST_H, w: REST_W, cor: '#e76f51', rest: true, dono: 'rest' });
    // dentro das casas: o chão de cima é plataforma, e o telhado também
    CASAS.forEach(function (h, k) {
      PLAT.push({ x: h.x - CASA_W / 2 + 12, y: -CASA_ANDAR, w: CASA_W - 24, cor: h.cor, casa: true, dono: 'casa' + k });
      PLAT.push({ x: h.x - CASA_W / 2 - 18, y: -CASA_ANDAR * 2, w: CASA_W + 36, cor: h.telhado, casa: true, dono: 'casa' + k });
    });
    // só quando tudo flutua (`soFlutua`): o chão das casas, da Torre, da prisão e do restaurante
    // passa a ser uma plataforma no ar (`semDesenho`: já vem desenhado com a coisa), o telhado
    // da prisão também, a água das fontes, e uma escadinha de magia verde ao lado de cada prisão
    CASAS.forEach(function (h, k) {
      PLAT.push({ x: h.x - CASA_W / 2 + 6, y: 0, w: CASA_W - 12, cor: h.cor, dono: 'casa' + k, soFlutua: true, semDesenho: true, chaoCasa: k });
    });
    PLAT.push({ x: TORRE_X - TORRE_W / 2, y: 0, w: TORRE_W, cor: '#3f5c8a', dono: 'torre', soFlutua: true, semDesenho: true });
    PLAT.push({ x: REST_X - REST_W / 2, y: 0, w: REST_W, cor: '#fff3e0', dono: 'rest', soFlutua: true, semDesenho: true, alpendre: true });
    PRISOES.forEach(function (px, i) {
      PLAT.push({ x: px - 230, y: 0, w: 460, cor: '#8d99ae', dono: 'prisao' + i, soFlutua: true, semDesenho: true });
      PLAT.push({ x: px - 230, y: -320, w: 460, cor: '#5c677d', dono: 'prisao' + i, soFlutua: true, semDesenho: true });
      for (let k = 0; k < 3; k++) {
        PLAT.push({ x: px - 345, y: -20 - k * 110, w: 100, cor: '#52b788', dono: 'prisao' + i, soFlutua: true, magia: true });
      }
    });
    FONTES.forEach(function (f, i) {
      PLAT.push({ x: f - 102, y: -40, w: 204, cor: '#66c1e7', dono: 'fonte' + i, soFlutua: true, semDesenho: true });
    });
  })();
  const TELHADO_TORRE = PLAT.find(function (p) { return p.telhadoTorre; });
  const ALPENDRE_REST = PLAT.find(function (p) { return p.alpendre; });
  const CASA_HEROIS_K = CASAS.indexOf(CASAS.find(function (h) { return h.herois; }));
  const CHAO_CASA_HEROIS = PLAT.find(function (p) { return p.chaoCasa === CASA_HEROIS_K; });

  /* ---------- estado ---------- */
  let heroi, hi, viloes, tiros, tirosMaus, carros, pinos, fx, raios, ondas, cam, ronda, presos, contaPinos;
  let vitoria, tempo, banners;
  let vidas, medalhas, capturas, ganhouTudo, descanso;
  let transito, baloes, comidas, coracoes;
  let casas, ladroes, civis, avisoLadrao;
  let corrida, portaVisivel, iconePorta;
  let dentro;                          // dentro do restaurante (o mundo lá fora fica parado)
  let equipa, chamada, campo, campoCd, campoEspera;
  let arranhoes;                       // as marcas roxas das garras da Pantera Negra
  let poeira;                          // as nuvenzinhas de pó que o deslize levanta
  // 12.ª ronda (2026-12-01): o feitiço do Loki põe TUDO a flutuar até ao fim do jogo, e o
  // Doutor Estranho abre portais
  let flutua = null;                   // null até o Loki fazer o feitiço; depois { t, x, y, repete }
  let flutuaEspera = 40;               // segundos até o Loki fazer o feitiço (ou antes, se chegarmos ao pé dele)
  let FLUT = {};                       // cada coisa que flutua: { x, alt, fase, bob, off, dOff }
  let ondasVerdes = [];                // a onda de magia verde do Loki
  let portal = null, portalN = 0;      // o portal do Doutor Estranho e o próximo destino
  let botaoEstranho = false;           // o 🛡️ está a fazer de 🌀 (é o Doutor Estranho que joga)

  /* as medalhas ficam guardadas: ganhar com os cinco heróis é para sempre */
  function carregaMedalhas() {
    try {
      const j = JSON.parse(localStorage.getItem('isaacMarvel') || '{}');
      medalhas = j.m || {}; ganhouTudo = !!j.tudo;
    } catch (e) { medalhas = {}; ganhouTudo = false; }
  }
  function guardaMedalhas() {
    try { localStorage.setItem('isaacMarvel', JSON.stringify({ m: medalhas, tudo: ganhouTudo })); } catch (e) { /* nada */ }
  }

  function defHeroi() { return HEROIS[hi]; }
  function altura(d) { return 72 * FIG * (d.grande || 1); }

  function novoVilao(def, x) {
    const e = 3 + Math.floor((ronda - 1) / 2) + (def.extra || 0);
    return {
      def: def, x: x, y: def.voa ? -230 : 0, vx: 0, vy: 0, dir: Math.random() < 0.5 ? -1 : 1,
      energia: Math.min(7, e), max: Math.min(7, e), estado: 'livre', fase: 0, tiroCd: rnd(2, 4),
      mudaT: rnd(1.5, 3.5), saltoT: rnd(2, 5), hitT: 0, voaBase: rnd(-280, -190), teia: 0,
      noChao: !def.voa, arco: null, veiculo: novoVeiculo(def)
    };
  }

  function novoVeiculo(def) {
    const vd = VEICULOS[def.id];
    if (!vd) return null;
    const hp = Math.min(5, 3 + Math.floor((ronda - 1) / 2));
    return { def: vd, hp: hp, max: hp, hitT: 0 };
  }

  function criaPinos() {
    pinos = [];
    for (let x = 250; x < MUNDO - 200; x += 170) {
      if (PRISOES.some(function (px) { return Math.abs(x - px) < 240; })) continue;
      pinos.push({ x: x, y: -22, v: (x % 1190 < 170) ? 5 : 1, fixo: true });
    }
    for (const p of PLAT) {
      if (p.soFlutua) continue;
      // `plat`: o pino está em cima desta plataforma e flutua com ela
      for (let i = 0; i < 3; i++) pinos.push({ x: p.x + p.w * (0.25 + i * 0.25), y: p.y - 24, v: p.y < -350 ? 5 : 1, fixo: true, plat: p });
    }
  }
  function pinoY(p) { return p.y + (p.plat ? p.plat.off || 0 : 0); }

  function novaRonda() {
    viloes = [];
    const ordem = VILOES.slice().sort(function () { return Math.random() - 0.5; });
    ordem.forEach(function (d, i) { viloes.push(novoVilao(d, SPAWN[i])); });
    presos = [];
    capturas = {};
    criaPinos();
    criaBaloes();
    criaComidas();
    criaCasas();
    ladroes = []; civis = [];
    coracoes = [                        // dois corações à espera no telhado da Torre (que pode estar a flutuar)
      { x: TORRE_X - 60, y: platY(TELHADO_TORRE) - 34, vy: 0, t: 0 },
      { x: TORRE_X + 60, y: platY(TELHADO_TORRE) - 34, vy: 0, t: 0 }
    ];
  }

  S.enter = function () {
    hi = 0; ronda = 1; contaPinos = 0; tempo = 0;
    heroi = {
      x: PRISAO_X - 380, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, saltos: 0, cd: 0, fase: 0, braco: 0,
      carrega: null, desmonta: null, invul: 1, jato: 0, trocaT: 0, conduz: false,
      desliza: null, deslizaCd: 0, deslizaFila: 0, apoioP: null, escudoT: 0, portalT: 0
    };
    criaFlutua();
    portal = null; portalN = 0;
    botaoEstranho = true; sincEstranho();   // força o 🛡️ de volta (e tira a classe marvel-estranho)
    // o carro de corrida está estacionado logo ali, ao pé de onde se começa
    corrida = { x: heroi.x - 240, y: 0, vx: 0, vy: 0, dir: 1, noChao: true, roda: 0, fogo: 0, bate: 0 };
    portaVisivel = false; iconePorta = '🚪'; dentro = null;
    document.body.classList.remove('marvel-dentro');
    const bp = document.getElementById('btnDoor'); if (bp) bp.textContent = '🚪';
    equipa = null; chamada = null; campo = null; campoCd = 0; campoEspera = false;
    document.body.classList.remove('marvel-campo-espera');
    tiros = []; tirosMaus = []; carros = []; fx = []; raios = []; ondas = []; banners = []; arranhoes = []; poeira = [];
    transito = []; baloes = []; comidas = []; coracoes = [];
    ladroes = []; civis = []; avisoLadrao = 0;
    vidas = MAX_VIDAS; descanso = null;
    carregaMedalhas();
    cam = { x: heroi.x - 400, y: 0 };
    vitoria = null;
    novaRonda();
    fala('Vingadores, reunir! Vamos pôr os vilões na prisão! O carro de corrida está aqui ao lado.');
    G.banner('🦸 Apanha os vilões! 🔒', 2600);
  };

  /* ---------- 12.ª ronda: TUDO A FLUTUAR com o feitiço do Loki ----------
     "As coisas podem flutuar no jogo da Marvel, porque o Loki faz o poder que põe tudo a
      flutuar, como no Halloween do Star Wars, até ao final do jogo. Podemos deslizar nas
      coisas que flutuam, também na nossa casa e na prisão, tudo, até na Torre da Marvel."
     Cada coisa sobe um bocadinho (FLUT[chave].alt) e fica a balançar devagar. O desvio de
     cada uma (off, negativo = para cima) é calculado uma vez por frame em updateFlutua; as
     plataformas guardam off e dOff (quanto mexeram neste frame) para quem está em cima ir
     com elas. Ninguém se magoa, nada parte e nada cai. */
  function criaFlutua() {
    flutua = null; flutuaEspera = 40; ondasVerdes = [];
    FLUT = {};
    function nova(chave, x, a, b, bob) { FLUT[chave] = { x: x, alt: rnd(a, b), fase: rnd(0, TAU), bob: bob, off: 0, dOff: 0 }; }
    nova('torre', TORRE_X, 90, 130, 7);
    nova('rest', REST_X, 70, 100, 7);
    CASAS.forEach(function (h, k) { nova('casa' + k, h.x, 70, 110, 7); });
    PRISOES.forEach(function (px, i) { nova('prisao' + i, px, 80, 110, 6); });
    FONTES.forEach(function (f, i) { nova('fonte' + i, f, 60, 90, 8); });
    for (const p of PLAT) {
      p.off = 0; p.dOff = 0;
      if (!FLUT[p.dono]) nova(p.dono, p.x + p.w / 2, 25, 50, 6);   // as plataformas soltas sobem pouco
    }
  }
  function suave(k) { return k * k * (3 - 2 * k); }
  // quanto já subiu o que está em x: a onda do Loki chega primeiro ao que está perto dele
  function kFlutua(x) {
    if (!flutua) return 0;
    const atraso = Math.abs(x - flutua.x) / 2400;
    return suave(clamp((flutua.t - atraso) / 2.2, 0, 1));
  }
  function offDe(f) {
    const k = kFlutua(f.x);
    return k ? -(f.alt * k + Math.sin(tempo * 1.3 + f.fase) * f.bob * k) : 0;
  }
  function offK(chave) { const f = FLUT[chave]; return f ? f.off : 0; }
  function offCasa(ca) { return ca ? offK('casa' + ca.k) : 0; }
  function offPrisao(px) { return offK(px === PRISAO_X ? 'prisao0' : 'prisao1'); }
  function platY(p) { return p.y + (p.off || 0); }
  function camaY() { return CAMA_Y + offK('casa' + CASA_HEROIS_K); }
  // as coisas soltas sem plataforma (candeeiros e semáforos): um desvio só a partir do x
  function offLivre(x) {
    if (!flutua) return 0;
    const hsh = Math.abs(Math.sin(x * 12.9898) * 43758.5453) % 1;
    const k = kFlutua(x);
    return -(k * (60 + hsh * 100) + Math.sin(tempo * 1.5 + hsh * TAU) * 9 * k);
  }

  function loki() { return viloes.find(function (v) { return v.def.id === 'loki'; }) || null; }
  function lokiOrigem(lk) {
    if (!lk) return { x: heroi.x, y: -260 };
    if (lk.estado === 'preso') return { x: lk.prisao || PRISAO_X, y: -220 + offPrisao(lk.prisao || PRISAO_X) };
    if (lk.estado === 'levado' || lk.estado === 'carro') return { x: heroi.x, y: heroi.y - 140 };
    return { x: lk.x, y: lk.y - altura(lk.def) * 0.7 };
  }
  // a onda verde de magia que sai do Loki (a primeira põe tudo a flutuar; as outras são só um brilho)
  function ondaLoki(lk, forte) {
    const o = lokiOrigem(lk);
    ondasVerdes.push({ x: o.x, y: o.y, t: 0, forte: forte });
    if (lk && lk.estado === 'livre') lk.feitico = 1.4;
    faisca(o.x, o.y, '#52b788', forte ? 26 : 12, 420);
    sfx('magia');
    if (forte) G.shake = Math.max(G.shake, 0.25);
  }
  function lokiMagia() {
    if (flutua) return;
    const lk = loki(), o = lokiOrigem(lk);
    flutua = { t: 0, x: o.x, y: o.y, repete: rnd(25, 40) };
    ondaLoki(lk, true);
    for (const ca of casas) ca.festa = 3;     // quem está lá dentro levanta os braços e acena
    G.banner('✨ O Loki pôs tudo a flutuar! ✨', 3200);
    fala('O Loki fez magia! Está tudo a flutuar! Podemos deslizar lá em cima!');
  }

  function updateFlutua(dt) {
    const h = heroi, lk = loki();
    if (!flutua) {
      flutuaEspera -= dt;
      const perto = lk && lk.estado === 'livre' && tempo > 10 && Math.abs(lk.x - h.x) < 480;
      if ((flutuaEspera <= 0 || perto) && !vitoria && !descanso) lokiMagia();
    } else {
      flutua.t += dt;
      flutua.repete -= dt;
      // de vez em quando o Loki faz outra onda verde (já está tudo a flutuar; é só para se ver)
      if (flutua.repete <= 0) {
        flutua.repete = rnd(25, 40);
        if (lk && lk.estado === 'livre' && Math.abs(lk.x - (cam.x + vistaW() / 2)) < vistaW() / 2) ondaLoki(lk, false);
      }
    }
    for (const k in FLUT) {
      const f = FLUT[k], o = offDe(f);
      f.dOff = o - f.off; f.off = o;
    }
    for (const p of PLAT) {
      const o = offK(p.dono);
      p.dOff = o - (p.off || 0); p.off = o;
    }
    for (let i = ondasVerdes.length - 1; i >= 0; i--) { ondasVerdes[i].t += dt; if (ondasVerdes[i].t > 1.4) ondasVerdes.splice(i, 1); }
  }

  /* ---------- geometria do ecrã ---------- */
  // em ecrãs estreitos (telemóvel ao alto) afasta-se a câmara, senão via-se um palmo
  // de rua e um ecrã cheio de céu
  function escala() { return Math.min(1, G.H / 620, G.W / 520); }
  function chaoPx() { return Math.min(G.H * 0.84, G.H - 122); }
  function vistaW() { return G.W / escala(); }

  /* ---------- efeitos ---------- */
  function faisca(x, y, cor, n, vel) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), v = rnd(80, vel || 320);
      fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, vida: rnd(0.4, 0.8), cor: cor, tam: rnd(3, 7), tijolo: Math.random() < 0.5 });
    }
  }
  function soltaPinos(x, y, n) {
    for (let i = 0; i < n; i++) {
      pinos.push({ x: x, y: y, vx: rnd(-260, 260), vy: rnd(-620, -300), v: 1, fixo: false, vida: 8 });
    }
  }

  /* ---------- herói ---------- */
  function trocaHeroi(novo) {
    if (novo === hi || heroi.desmonta) return;
    if (equipa) {                      // quem estava a jogar passa para a equipa, no mesmo sítio
      for (const a of equipa) if (a.k === novo) { a.k = hi; a.x = heroi.x; a.y = heroi.y; a.cd = rnd(1, 2); }
    }
    hi = novo;
    heroi.balanco = null; heroi.impulso = 0; heroi.puxar = null;
    if (portal && portal.fase === 'aberto' && defHeroi().poder !== 'magia') { portal.fase = 'fecha'; portal.t = 0; }
    sincEstranho();
    heroi.trocaT = 0.45;
    faisca(heroi.x, heroi.y - 50, '#ffd166', 16, 260);
    sfx('monta');
    fala(defHeroi().nome + '!');
  }

  // pode levar com um poder: vilões à solta e ladrões que ainda não foram apanhados
  function atacavel(o) {
    return o.ladrao ? (o.estado !== 'bom' && o.estado !== 'apanhado') : o.estado === 'livre';
  }
  function inimigos() { return viloes.concat(ladroes); }
  // onde se acerta: num vilão de carro conta o carro todo (é grande e é fácil)
  function centroY(v) { return v.veiculo ? v.y - 46 : v.y - altura(v.def) * 0.5; }
  function tocaAlvo(v, x, y, r) {
    if (v.veiculo) {
      const k = v.veiculo.def.grande || 1;
      return Math.abs(x - v.x) < 84 * k && Math.abs(y - centroY(v)) < 58 * k;
    }
    return Math.hypot(v.x - x, centroY(v) - y) < r * (v.def.grande || 1);
  }

  function alvoMaisPerto(x, y, dir, alcance, qualquerLado) {
    let melhor = null, md = 1e9;
    for (const v of inimigos()) {
      if (!atacavel(v)) continue;
      const vy = centroY(v);
      const dx = v.x - x, dy = vy - y;
      if (!qualquerLado && dx * dir < -30) continue;
      const d = Math.hypot(dx, dy * 0.8);
      if (d < alcance && d < md) { md = d; melhor = v; }
    }
    return melhor;
  }

  function ataca() {
    const h = heroi, d = defHeroi();
    if (h.cd > 0 || h.desmonta) return;
    if (h.conduz) { disparaCarro(); return; }
    if (h.balanco) return;
    // a deslizar vai deitado: os poderes saem mais de baixo
    const mx = h.x + h.dir * 26 * (d.grande || 1), my = h.y - altura(d) * (h.desliza ? 0.3 : 0.58);
    h.braco = 1;
    if (d.poder === 'magia') {
      // o Doutor Estranho: um círculo de magia cor de laranja, com mira assistida como o raio
      const alvo = alvoMaisPerto(mx, my, h.dir, 820);
      let vx = h.dir, vy = 0;
      if (alvo) {
        const ax = alvo.x - mx, ay = centroY(alvo) - my, n = Math.hypot(ax, ay) || 1;
        vx = ax / n; vy = ay / n;
        if (vx * h.dir < 0.2) { vx = h.dir; vy = 0; }
      }
      tiros.push({ tipo: 'magia', x: mx, y: my, vx: vx * MAGIA_V, vy: vy * MAGIA_V, vida: 1.1, alvo: alvo, t: 0 });
      faisca(mx, my, '#ff9f1c', 4, 140);
      sfx('zap');
      h.cd = d.cd;
    } else if (d.poder === 'raio' || d.poder === 'teia') {
      const alvo = alvoMaisPerto(mx, my, h.dir, 820);
      // o Homem-Aranha sem vilões à frente: se houver uma casa perto, a teia vai
      // ao telhado e ele pendura-se, puxa o fio e salta lá para cima
      if (d.poder === 'teia' && !alvo) {
        const ca = casaParaTeia();
        if (ca) { comecaBalanco(ca); return; }
      }
      let vx = h.dir, vy = 0;
      if (alvo) {                      // mira assistida: aponta ao vilão mais perto
        const ax = alvo.x - mx, ay = centroY(alvo) - my, n = Math.hypot(ax, ay) || 1;
        vx = ax / n; vy = ay / n;
        if (vx * h.dir < 0.2) { vx = h.dir; vy = 0; }
      }
      const v = d.poder === 'raio' ? 980 : 780;
      tiros.push({ tipo: d.poder, x: mx, y: my, vx: vx * v, vy: vy * v, vida: 1.0, alvo: alvo });
      sfx(d.poder === 'raio' ? 'repulsor' : 'teia');
      h.cd = d.cd;
    } else if (d.poder === 'escudo') {
      if (tiros.some(function (t) { return t.tipo === 'escudo'; })) return;
      const alvo = alvoMaisPerto(mx, my, h.dir, 640);
      let vx = h.dir, vy = 0;
      if (alvo) {
        const ax = alvo.x - mx, ay = centroY(alvo) - my, n = Math.hypot(ax, ay) || 1;
        vx = ax / n; vy = ay / n;
      }
      tiros.push({ tipo: 'escudo', x: mx, y: my, vx: vx * 820, vy: vy * 820, vida: 3, ida: 0.62, t: 0, acertou: [] });
      sfx('escudo');
      h.cd = d.cd;
    } else if (d.poder === 'trovao') {
      const alvo = alvoMaisPerto(h.x, my, h.dir, 620, true);
      const tx = alvo ? alvo.x : h.x + h.dir * 300;
      const ty = alvo ? centroY(alvo) : 0;
      raios.push({ x1: mx, y1: my - 30, x2: tx, y2: ty, t: 0, seg: raioZig(mx, my - 30, tx, ty) });
      if (alvo) acerta(alvo, h.dir);
      else faisca(tx, -4, '#bde0fe', 10);
      sfx('trovao'); G.shake = Math.max(G.shake, 0.15);
      h.cd = d.cd;
    } else if (d.poder === 'smash') {
      if (!h.noChao) { h.vy = 1500; h.pisao = true; h.cd = 0.2; return; }
      smash();
      h.cd = d.cd;
    } else if (d.poder === 'laser') {
      const perto = alvoMaisPerto(h.x, my, h.dir, 200);
      if (perto) {
        // paus elétricos: zás em todos os que estão mesmo à frente
        for (const v of inimigos()) {
          if (!atacavel(v)) continue;
          const dx = (v.x - h.x) * h.dir;
          if (dx > -40 && dx < 210 && Math.abs(centroY(v) - my) < 130 * (v.def.grande || 1)) {
            acerta(v, h.dir);
            raios.push({ x1: mx, y1: my, x2: v.x, y2: centroY(v), t: 0, seg: raioZig(mx, my, v.x, centroY(v)), cor: 'eletrico' });
            faisca(v.x, centroY(v), '#90e0ef', 10);
          }
        }
        sfx('zap'); G.shake = Math.max(G.shake, 0.08);
        h.cd = d.cd + 0.1;
      } else {
        // raio laser, direitinho e muito rápido, ao mau mais perto à frente
        const alvo = alvoMaisPerto(mx, my, h.dir, 900);
        const tx = alvo ? alvo.x : mx + h.dir * 650, ty = alvo ? centroY(alvo) : my;
        raios.push({ x1: mx, y1: my, x2: tx, y2: ty, t: 0, seg: [[mx, my], [tx, ty]], cor: 'laser' });
        if (alvo) { acerta(alvo, h.dir); faisca(tx, ty, '#ff4fa3', 8); }
        sfx('repulsor');
        h.cd = d.cd;
      }
    } else if (d.poder === 'arco') {
      disparaSeta(false);
      h.cd = d.cd;
    } else if (d.poder === 'garras') {
      // um pulo rápido em frente: as garras apanham quem estiver no caminho
      h.vx = h.dir * 1100; h.impulso = 0.2; h.garraT = 0.3;
      sfx('whoosh');
      arranhoes.push({ x: h.x + h.dir * 70, y: my, dir: h.dir, t: 0 });
      for (const v of inimigos()) {
        if (!atacavel(v)) continue;
        const dx = (v.x - h.x) * h.dir, larg = v.veiculo ? 300 : 250;
        if (dx > -30 && dx < larg && Math.abs(centroY(v) - my) < 120 * (v.def.grande || 1)) {
          acerta(v, h.dir);
          arranhoes.push({ x: v.x, y: centroY(v), dir: h.dir, t: 0 });
        }
      }
      h.cd = d.cd;
    }
  }

  /* ---------- o arco do Gavião Arqueiro: carregar puxa, largar atira ---------- */
  // a seta vai ao vilão (ou ladrão) mais perto à frente, como o raio do Homem de Ferro
  function disparaSeta(forte) {
    const h = heroi, d = defHeroi();
    const mx = h.x + h.dir * 30, my = h.y - altura(d) * (h.desliza ? 0.3 : 0.62);
    const alvo = alvoMaisPerto(mx, my, h.dir, 900);
    let vx = h.dir, vy = 0;
    if (alvo) {
      const ax = alvo.x - mx, ay = centroY(alvo) - my, n = Math.hypot(ax, ay) || 1;
      vx = ax / n; vy = ay / n;
      if (vx * h.dir < 0.2) { vx = h.dir; vy = 0; }
    }
    tiros.push({ tipo: 'seta', x: mx, y: my, vx: vx * SETA_V, vy: vy * SETA_V, vida: 1.0, alvo: alvo, forte: !!forte, t: 0 });
    h.braco = 1;
    sfx('arco');
    if (forte) { sfx('star'); faisca(mx, my, '#ffd166', 6, 160); }
  }
  // o ⚡ do Gavião em dois tempos (sem botão novo): ao carregar tira a seta da aljava e
  // começa a puxar a corda (~0,3 s até ao fim, e aí brilha); ao largar, a seta voa.
  // Um toque rápido também atira: espera só que a seta esteja na corda.
  function arcoInput(dt) {
    const h = heroi, d = defHeroi(), I = G.input;
    if (!h.puxar) {
      if (I.justPressed('fire') && h.cd <= 0) { h.puxar = { pega: ARCO_PEGA, puxa: 0, solta: false }; sfx('whoosh'); }
      return;
    }
    const A = h.puxar;
    if (A.pega > 0) A.pega -= dt;
    else {
      const antes = A.puxa;
      A.puxa = Math.min(1, A.puxa + dt / ARCO_PUXA);
      if (antes < 1 && A.puxa >= 1) faisca(h.x + h.dir * 34, h.y - altura(d) * 0.62, '#ffd166', 5, 120);
      h.braco = 1;
    }
    if (!I.isHeld('fire')) A.solta = true;
    if (A.solta && A.pega <= 0) {
      disparaSeta(A.puxa >= 1);
      h.puxar = null; h.cd = d.cd;
    }
  }
  // o que o boneco precisa para desenhar o arco, a corda e a seta na mão
  function arcoDesenho(h) {
    const A = h.puxar;
    if (!A) return { o: null, bracoT: undefined };
    if (A.pega > 0) {                  // a mão de trás vai à aljava buscar a seta
      const u = 1 - A.pega / ARCO_PEGA;
      return { o: { pega: Math.max(0.01, u), puxa: 0, seta: false }, bracoT: 2.9 - u * 4.35 };
    }
    return { o: { pega: 0, puxa: A.puxa, seta: true }, bracoT: -1.45 };
  }

  /* ---------- a teia-fio do Homem-Aranha até ao telhado das casas ---------- */
  const TELHADO_Y = -CASA_ANDAR * 2;
  function casaParaTeia() {
    const h = heroi;
    if (h.conduz) return null;
    let melhor = null, md = 1e9;
    for (const ca of casas) {
      if (h.y < TELHADO_Y + offCasa(ca) + 20) continue;    // já está lá em cima (o telhado pode estar a flutuar)
      const dx = ca.x - h.x;
      if (Math.abs(dx) > 700 || dx * h.dir < -60) continue;  // só as que estão à frente
      if (Math.abs(dx) < md) { md = Math.abs(dx); melhor = ca; }
    }
    return melhor;
  }
  function comecaBalanco(ca) {
    const h = heroi;
    const lado = Math.abs(ca.x - h.x) < 140 ? 0 : (ca.x > h.x ? -1 : 1);
    const ty = TELHADO_Y + offCasa(ca);
    h.balanco = { casa: ca, ax: ca.x + lado * 150, ay: ty + 6, ty: ty, fase: 'lanca', t: 0 };
    h.impulso = 0; h.carroApoio = null;
    h.cd = 0.5;
    sfx('teia');
  }
  function balanca(dt) {
    const h = heroi, b = h.balanco;
    b.t += dt;
    if (b.fase === 'lanca') {                    // o fio vai a voar até ao telhado
      h.vx *= Math.max(0, 1 - dt * 10);
      if (!h.noChao) { h.vy += GRAV * dt; h.y = Math.min(0, h.y + h.vy * dt); if (h.y >= 0) { h.vy = 0; h.noChao = true; } }
      h.x += h.vx * dt;
      if (b.t >= 0.16) {
        b.fase = 'pendura'; b.t = 0;
        b.L0 = Math.hypot(h.x - b.ax, h.y - b.ay);
        b.th0 = Math.atan2(h.x - b.ax, h.y - b.ay);
        b.thF = b.ax === b.casa.x ? b.th0 * 0.3 : Math.sign(b.casa.x - b.ax) * 0.4;
        faisca(b.ax, b.ay, '#fff', 6, 120);
        sfx('hop');
      }
      return;
    }
    if (b.fase === 'pendura') {                  // pendurado, a puxar o fio e a balançar
      const k = Math.min(1, b.t / 0.9);
      const kL = 1 - (1 - k) * (1 - k);
      const kT = k * k * (3 - 2 * k);
      const L = b.L0 + (150 - b.L0) * kL;
      const th = b.th0 + (b.thF - b.th0) * kT;
      const nx = b.ax + Math.sin(th) * L, ny = Math.min(-4, b.ay + Math.cos(th) * L);
      if (Math.abs(nx - h.x) > 1) h.dir = nx > h.x ? 1 : -1;
      h.x = nx; h.y = ny; h.vx = 0; h.vy = 0; h.noChao = false;
      if (k >= 1) {                              // larga o fio e salta para o telhado
        const tx = b.casa.x, apice = b.ty - 110;
        const vy0 = -Math.sqrt(2 * GRAV * Math.max(40, h.y - apice));
        const tempoVoo = -vy0 / GRAV + Math.sqrt(2 * (b.ty - apice) / GRAV);
        h.vy = vy0; h.vx = (tx - h.x) / tempoVoo;
        h.dir = h.vx >= 0 ? 1 : -1;
        h.impulso = tempoVoo; h.saltos = 1;
        h.balanco = null;
        sfx('whee');
        faisca(h.x, h.y - 40, '#fff', 8, 200);
      }
    }
  }

  function smash() {
    const h = heroi;
    ondas.push({ x: h.x, y: h.y, t: 0 });
    sfx('smash'); G.shake = Math.max(G.shake, 0.4);
    faisca(h.x, h.y - 4, '#c9ada7', 18, 380);
    for (const v of inimigos()) {
      if (!atacavel(v)) continue;
      const dx = v.x - h.x, dy = (v.y - h.y);
      if (Math.abs(dx) < 300 && Math.abs(dy) < 200) {
        acerta(v, dx >= 0 ? 1 : -1);
        if (!v.def.voa) { v.vy = -520; v.noChao = false; }
      }
    }
  }

  function raioZig(x1, y1, x2, y2) {
    const pts = [], n = 7;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      pts.push([x1 + (x2 - x1) * k + (i && i < n ? rnd(-22, 22) : 0), y1 + (y2 - y1) * k + (i && i < n ? rnd(-14, 14) : 0)]);
    }
    return pts;
  }

  function acerta(v, dir) {
    if (v.ladrao) { acertaLadrao(v, dir); return; }
    if (v.estado !== 'livre') return;
    if (v.veiculo) {                   // primeiro parte-se o carro dele, peça a peça
      const ve = v.veiculo;
      ve.hp--; ve.hitT = 0.3; v.hitT = 0.2;
      v.x += dir * 10;
      faisca(v.x + rnd(-50, 50), v.y - 40, ve.def.cor, 6, 260);
      if (ve.hp <= 0) semVeiculo(v);
      else sfx('quebra');
      return;
    }
    v.energia--;
    v.hitT = 0.35;
    v.x += dir * 18;
    faisca(v.x, v.y - altura(v.def) * 0.5, '#ffd166', 8);
    soltaPinos(v.x, v.y - 30, 2);
    if (v.energia <= 0) algema(v);
    else sfx('pop');
  }

  // o carro do vilão desfaz-se todo em peças de Lego e ele salta cá para fora, a pé
  function semVeiculo(v) {
    const ve = v.veiculo;
    v.veiculo = null;
    for (let i = 0; i < 26; i++) {
      const a = rnd(Math.PI * 1.05, Math.PI * 1.95), vel = rnd(160, 520);
      fx.push({ x: v.x + rnd(-60, 60), y: v.y - rnd(10, 50), vx: Math.cos(a) * vel, vy: Math.sin(a) * vel,
        t: 0, vida: rnd(0.7, 1.2), cor: i % 4 ? ve.def.cor : ve.def.enfeite, tam: rnd(5, 10), tijolo: true });
    }
    soltaPinos(v.x, v.y - 30, 3);
    v.vy = -680; v.noChao = false; v.saltoT = rnd(1.5, 3);
    sfx('desmonta'); sfx('poof');
    G.shake = Math.max(G.shake, 0.25);
    G.addStars(1);
    const qual = ve.def.tipo === 'mota' ? 'mota' : 'carro';
    fala('O ' + v.def.nome + ' ficou sem ' + qual + '!');
    G.banner('🧱 ' + v.def.nome + ' ficou sem ' + qual + '!', 1800);
  }

  function algema(v) {
    v.estado = 'algemado'; v.t = 0; v.carro = null;
    v.vx = 0;
    if (v.def.voa) { v.vy = 0; v.noChao = false; }
    sfx('algemas');
    capturas[defHeroi().id] = (capturas[defHeroi().id] || 0) + 1;   // conta para a medalha deste herói
    G.addStars(1);
    fala('Apanhei o ' + v.def.nome + '!');
    // a polícia vem buscá-lo daqui a nada (se o herói não o levar antes)
    setTimeoutJogo(1.2, function () { if (v.estado === 'algemado' && !v.carro) chamaPolicia(v); });
  }

  let agenda = [];
  function setTimeoutJogo(seg, fn) { agenda.push({ t: tempo + seg, fn: fn }); }

  function chamaPolicia(v) {
    const px = prisaoPerto(v.x);
    const car = { x: px + (v.x > px ? 160 : -160), dir: v.x > px ? 1 : -1, estado: 'vai', alvo: v, t: 0, preso: null, px: px };
    v.carro = car;
    carros.push(car);
    sfx('sirene');
  }

  function prende(v, peloHeroi, px) {
    v.estado = 'preso';
    v.prisao = px || prisaoPerto(v.x); ultimaPx = v.prisao;
    presos.push(v);
    sfx('prisao');
    G.addStars(peloHeroi ? 3 : 2);
    contaPinos += peloHeroi ? 20 : 10;
    fala('O ' + v.def.nome + ' está na prisão!', true);
    G.banner('🔒 ' + v.def.nome + (peloHeroi ? ' — foste tu! ⭐⭐⭐' : ''), 2200);
    if (presos.length >= viloes.length) {
      const antes = ganhouTudo;
      const m = daMedalha();           // a medalha é de quem apanhou mais vilões nesta ronda
      const final = ganhouTudo && !antes;
      vitoria = { t: 0, medalha: m, final: final };
      sfx('tada');
      G.addStars(5);
      if (m) {
        fala('Todos na prisão! Medalha do ' + m.nome + '!', true);
        G.banner('🏅 Medalha do ' + m.nome + '!', 3400);
      } else {
        fala('Todos os vilões estão na prisão! Vingadores, boa!', true);
        G.banner('🎉 TODOS NA PRISÃO! 🎉', 3500);
      }
      if (final) {
        setTimeoutJogo(3.6, function () {
          G.banner('🏆 GANHASTE COM TODOS OS VINGADORES! 🏆', 5000);
          fala('Ganhaste o jogo com todos os Vingadores! És o maior!');
          G.addStars(20);
          for (let k = 0; k < 6; k++) {
            setTimeoutJogo(k * 0.35, function () {
              faisca(ultimaPx + rnd(-400, 400), rnd(-520, -160), ['#e63946', '#ffd166', '#4cc9f0', '#8ac926', '#ff6fb1'][k % 5], 26, 520);
            });
          }
        });
      }
    }
  }

  /* ---------- corações, comida, balões e trânsito ---------- */
  function ganhaVida(k) {
    if (vidas >= MAX_VIDAS) { G.addStars(1); sfx('star'); return; }
    vidas = Math.min(MAX_VIDAS, vidas + k);
    sfx('heart');
  }

  function largaVilao() {
    const h = heroi;
    if (!h.carrega) return;
    const v = h.carrega; h.carrega = null;
    v.estado = 'algemado'; v.x = h.x + h.dir * 30; v.y = h.y; v.vy = -200; v.noChao = false; v.carro = null;
    setTimeoutJogo(0.8, function () { if (v.estado === 'algemado' && !v.carro) chamaPolicia(v); });
  }

  // 9.ª ronda: sem corações vai-se dormir para a NOSSA CAMA, na Casa dos Heróis (nunca há
  // fim de jogo); e o botão 😴 ao pé da cama faz o mesmo quando ele quiser
  function deitaNaCama(semCoracoes) {
    if (descanso) return;
    const h = heroi;
    if (dentro) saiRestaurante(true);
    if (h.conduz) {                    // o carro de corrida vai estacionar ao pé de casa
      saiDoCarro(true);
      corrida.x = PARQUE_X; corrida.vx = 0; corrida.y = 0; corrida.vy = 0; corrida.noChao = true;
    }
    largaVilao();
    descanso = { t: 0, cama: true };
    h.desmonta = null; h.vx = 0; h.vy = 0; h.x = CAMA_X; h.y = camaY(); h.noChao = true; h.dir = 1;
    if (portal && portal.fase === 'aberto') { portal.fase = 'fecha'; portal.t = 0; }
    h.carroApoio = null; h.invul = 3.8; h.balanco = null; h.impulso = 0; h.jato = 0; h.puxar = null;
    if (equipa) equipa.forEach(function (a, j) { a.x = CASA_HEROIS.x - 220 - j * 60; a.y = 0; });
    if (semCoracoes) {
      sfx('poof');
      faisca(h.x, h.y - 40, '#bde0fe', 20, 280);
      fala('Sem corações! Vou dormir um bocadinho na nossa cama!');
    } else {
      sfx('whee');
      fala('Vou dormir um bocadinho!');
    }
    G.banner('😴 Vou dormir um bocadinho!', 2400);
  }
  function descansar() { deitaNaCama(true); }

  /* ---------- a porta do restaurante e a cama de casa ---------- */
  function pertoDaPortaRest() {        // mesmo à frente da porta (a pé)
    const h = heroi;
    const oy = offK('rest');           // com tudo a flutuar, a porta está lá no ar (e lá em baixo não se entra)
    return !dentro && !h.conduz && !h.desmonta && !descanso && !h.carrega && !h.balanco && !chamada &&
      h.y > oy - 60 && h.y < oy + 30 && Math.abs(h.x - PORTA_REST_X) < 46;
  }
  function pertoDaCama() {             // no 1.º andar da Casa dos Heróis, ao pé da cama
    const h = heroi;
    return !dentro && !h.conduz && !h.desmonta && !descanso && !h.carrega && !h.balanco && !chamada &&
      h.noChao && Math.abs(h.y - camaY()) < 8 && Math.abs(h.x - CAMA_X) < 100;
  }
  // o 🚪 (#btnDoor) serve para o carro, o restaurante e, com 😴, para a cama
  function mostraPorta(ver, icone) {
    if (ver !== portaVisivel) { portaVisivel = ver; document.body.classList.toggle('marvel-porta', ver); }
    if (icone !== iconePorta) {
      iconePorta = icone;
      const b = document.getElementById('btnDoor');
      if (b) b.textContent = icone;
    }
  }

  // a comida que o cozinheiro traz à mesa, uma de cada vez
  const PRATOS = ['hamburguer', 'pizza', 'cachorro', 'sopa', 'gelado', 'batatas', 'bolo'];
  const NOME_PRATO = {
    hamburguer: 'Um hambúrguer!', pizza: 'Pizza!', cachorro: 'Um cachorro-quente!', sopa: 'Uma sopinha quentinha!',
    gelado: 'Um gelado!', batatas: 'Batatas fritas!', bolo: 'Uma fatia de bolo!'
  };

  function entraRestaurante() {
    const h = heroi;
    largaVilao();
    h.vx = 0; h.vy = 0; h.balanco = null; h.impulso = 0; h.jato = 0; h.carroApoio = null; h.puxar = null;
    // quem está a comer nas outras mesas: gente da cidade e alguns Vingadores
    const outros = HEROIS.filter(function (d, k) { return k !== hi; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3);
    const mesas = [];
    for (let i = 0; i < 8; i++) {
      const lug = [null, null], com = [null, null];
      for (let j = 0; j < 2; j++) {
        if (Math.random() < 0.3) continue;
        const def = (outros.length && Math.random() < 0.35) ? outros.pop()
          : (Math.random() < 0.2 ? CRIANCA : CIVIS[Math.floor(Math.random() * CIVIS.length)]);
        lug[j] = { def: def, fase: rnd(0, TAU) };
        com[j] = PRATOS[Math.floor(Math.random() * PRATOS.length)];
      }
      mesas.push({ lug: lug, com: com });
    }
    // à nossa mesa senta-se um vilão, mas é nosso amigo (pedido do Isaac): de preferência um
    // dos que já apanhámos, a sorrir, e também lhe trazem comida
    const lista = presos.length ? presos.map(function (v) { return v.def; }) : VILOES;
    const vd = lista[Math.floor(Math.random() * lista.length)];
    const amigo = { def: Object.assign({}, vd, { expr: 'feliz' }), com: PRATOS[Math.floor(Math.random() * PRATOS.length)], fase: rnd(0, TAU) };
    dentro = {
      t: 0, fase: 'entra', mesas: mesas, amigo: amigo, chef: { fase: 'fogao', t: 0 },
      prato: null, come: null, espera: 0.5, n: 0, prox: Math.floor(Math.random() * PRATOS.length)
    };
    document.body.classList.add('marvel-dentro');
    mostraPorta(true, '🚪');
    sfx('door');
    fala('Vamos comer!');
    fala('Olá! Senta-te à mesa, que eu já te trago comida!', true);   // a seguir, sem cortar
  }

  function saiRestaurante(calado) {
    if (!dentro) return;
    dentro = null;
    document.body.classList.remove('marvel-dentro');
    const h = heroi;
    h.x = PORTA_REST_X; h.y = flutua ? platY(ALPENDRE_REST) : 0; h.vx = 0; h.vy = 0; h.noChao = true; h.dir = 1;
    h.carroApoio = null; h.apoioP = flutua ? ALPENDRE_REST : null; h.invul = Math.max(h.invul, 1.5);
    if (!calado) { sfx('door'); fala('Obrigado, cozinheiro! Até logo!'); }
  }

  // o sítio de tudo na sala (em pixéis do ecrã): cabe ao alto e deitado
  function sala() {
    const W = G.W, H = G.H, deitado = W > H;
    const topo = 60;                                  // por baixo dos corações e do 🏠/🔊
    const kh = clamp(H * 0.27, 100, 200);             // a parede do fundo, com a cozinha
    const chaoY = topo + kh;
    const cols = deitado ? 4 : 2, rows = deitado ? 2 : 4;
    const fx0 = 16, fx1 = W - 16, fy0 = chaoY + 6, fy1 = H - 12;
    const cw = (fx1 - fx0) / cols, chh = (fy1 - fy0) / rows;
    const k = Math.min(cw / 165, chh / 92, 1.6);
    const mesas = [];
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) mesas.push({ x: fx0 + (q + 0.5) * cw, y: fy0 + (r + 1) * chh - 4 });
    }
    const ks = clamp(kh / 125, 0.75, 1.6);
    const pw = 54 * ks, ph = Math.min(kh - 14, 100 * ks);
    const kx0 = deitado ? W * 0.48 : W * 0.36, kx1 = W - 10;
    return {
      W: W, H: H, kh: kh, chaoY: chaoY, mesas: mesas, k: k, ks: ks, kx0: kx0, kx1: kx1,
      heroiMesa: cols + (deitado ? 1 : 0),            // 2.ª fila, longe dos botões da direita
      porta: { x: 22 + pw / 2, w: pw, h: ph },
      fogao: { x: kx0 + (kx1 - kx0) * 0.5 }
    };
  }
  function pratoHeroiXY(L) {
    const m = L.mesas[L.heroiMesa];
    return { x: m.x - 34 * L.k, y: m.y - 40 * L.k, r: 44 * L.k + 10 };
  }

  function updateDentro(dt) {
    const I = G.input, D = dentro, L = sala();
    D.t += dt;
    mostraPorta(true, '🚪');
    let sai = I.justPressed('door') || I.justPressed('down');
    let come = I.justPressed('fire');
    if (I.tap) {                       // os toques aqui dentro são só para a porta e para o prato
      const p = I.tap, P = L.porta, pr = pratoHeroiXY(L);
      I.tap = null;
      if (Math.abs(p.x - P.x) < P.w / 2 + 14 && p.y > L.chaoY - P.h - 14 && p.y < L.chaoY + 14) sai = true;
      else if (D.prato && Math.hypot(p.x - pr.x, p.y - pr.y) < pr.r) come = true;
    }
    if (sai) { saiRestaurante(); return; }
    if (D.fase === 'entra' && D.t > 1.1) { D.fase = 'sentado'; sfx('hop'); }
    // o cozinheiro sai do fogão, traz o prato à mesa e volta
    const ch = D.chef;
    if (ch.fase === 'fogao') {
      if (D.fase === 'sentado' && !D.prato) {
        D.espera -= dt;
        if (D.espera <= 0) { ch.fase = 'vai'; ch.t = 0; ch.tipo = PRATOS[D.prox % PRATOS.length]; D.prox++; }
      }
    } else if (ch.fase === 'vai') {
      ch.t += dt / 1.4;
      if (ch.t >= 1) {
        ch.fase = 'pousa'; ch.t = 0;
        D.prato = { tipo: ch.tipo, t: 0 };
        sfx('pop');
        fala(NOME_PRATO[ch.tipo] + ' Bom apetite!');
      }
    } else if (ch.fase === 'pousa') {
      ch.t += dt;
      if (ch.t > 0.6) { ch.fase = 'volta'; ch.t = 0; }
    } else if (ch.fase === 'volta') {
      ch.t += dt / 1.2;
      if (ch.t >= 1) { ch.fase = 'fogao'; ch.t = 0; }
    }
    if (D.prato) D.prato.t += dt;
    // comer: tocar no prato ou o ⚡
    if (come && D.prato && !D.come && D.fase === 'sentado') { D.come = { t: 0 }; sfx('nham'); }
    if (D.come) {
      D.come.t += dt;
      if (D.come.t >= 1) {
        const cheio = vidas >= MAX_VIDAS;
        ganhaVida(1);
        if (Math.random() < 0.35) { G.addStars(1); sfx('star'); }
        G.banner(cheio ? '⭐ Nham nham!' : '❤️ Nham nham!', 1400);
        D.prato = null; D.come = null; D.n++; D.espera = 0.7;
      }
    }
  }

  /* ---------- o carro de corrida dos Vingadores ---------- */
  function pertoDoCarro() {
    const h = heroi;
    return !h.conduz && !h.desmonta && !descanso && h.y > -60 && Math.abs(h.x - corrida.x) < 110;
  }

  function entraNoCarro() {
    const h = heroi;
    h.conduz = true; h.carroApoio = null; h.jato = 0; h.pisao = false;
    h.vx = 0; h.vy = 0;
    corrida.dir = h.dir;
    sfx('door'); sfx('vroom');
    faisca(corrida.x, -50, '#ffd166', 12, 220);
    fala(h.carrega ? 'Ao carro! Vamos levá-lo à prisão, super rápido!' : 'Ao carro de corrida!');
  }

  function saiDoCarro(calado) {
    const h = heroi;
    if (!h.conduz) return;
    h.conduz = false;
    h.x = clamp(corrida.x - corrida.dir * 40, 40, MUNDO - 40); h.y = corrida.y;
    h.vx = 0; h.vy = 0; h.noChao = corrida.y >= 0; h.dir = corrida.dir;
    corrida.vx *= 0.3;
    if (!calado) { sfx('door'); h.invul = Math.max(h.invul, 0.5); }
  }

  // os disparadores: dois canhões nas ilhargas do carro, com mira assistida
  function disparaCarro() {
    const h = heroi, car = corrida;
    const mx = car.x + car.dir * 70, my = car.y - 40;
    const alvo = alvoMaisPerto(mx, my, car.dir, 900);
    let vx = car.dir, vy = 0;
    if (alvo) {
      const ax = alvo.x - mx, ay = centroY(alvo) - my, n = Math.hypot(ax, ay) || 1;
      vx = ax / n; vy = ay / n;
      if (vx * car.dir < 0.25) { vx = car.dir; vy = 0; }
    }
    const sp = 1300 + Math.abs(car.vx);
    // um tiro de cada vez, ora do disparador de cima ora do de baixo
    car.lado = car.lado ? 0 : 1;
    tiros.push({ tipo: 'blaster', x: mx + (car.lado ? 6 : 0), y: my + (car.lado ? 6 : -14), vx: vx * sp, vy: vy * sp, vida: 0.9, alvo: alvo });
    car.fogo = 0.12;
    sfx('pew');
    h.cd = 0.3;
  }

  // um tiro dos vilões no carro: abana, faz boing e tira meio coração (não se desmonta)
  function bateNoCarro(t) {
    const h = heroi;
    if (defHeroi().intocavel) { escudoPing(t.x, t.y, t.cor); return; }   // o Doutor Estranho na mota também não
    faisca(t.x, t.y, t.cor, 10);
    faisca(corrida.x, corrida.y - 40, '#ced4da', 6, 200);
    corrida.bate = 0.4;
    h.invul = 1.3;
    sfx('boing');
    G.shake = Math.max(G.shake, 0.2);
    // na mota não se perdem corações (pedido do Isaac): só abana e faz boing
  }

  function conduz(dt) {
    const h = heroi, car = corrida, I = G.input;
    let mv = 0;
    if (I.isHeld('left')) mv -= 1;
    if (I.isHeld('right')) mv += 1;
    if (mv) car.dir = mv;
    // arranca depressa e chega MUITO depressa (é uma mota de corrida!)
    const ac = mv ? (mv * car.vx < 0 ? 5 : 1.8) : 1.4;
    car.vx += (mv * CORRIDA_V - car.vx) * Math.min(1, dt * ac);
    if ((I.justPressed('up') || I.justPressed('jump')) && car.noChao) {
      car.vy = -760; car.noChao = false; sfx('hop');
    }
    if (I.justPressed('fire') || (I.isHeld('fire') && h.cd <= 0)) ataca();
    car.vy += GRAV * dt;
    car.x += car.vx * dt; car.y += car.vy * dt;
    if (car.x < 100 || car.x > MUNDO - 100) { car.x = clamp(car.x, 100, MUNDO - 100); car.vx = 0; }
    if (car.y >= 0) {
      if (!car.noChao && car.vy > 500) faisca(car.x, 0, '#adb5bd', 6, 160);
      car.y = 0; car.vy = 0; car.noChao = true;
    }
    car.roda += car.vx * dt / 17;
    car.fogo = Math.max(0, car.fogo - dt);
    car.bate = Math.max(0, car.bate - dt);
    if (Math.abs(car.vx) > 700 && Math.random() < dt * 30) {        // fumo da velocidade
      fx.push({ x: car.x - car.dir * 92, y: car.y - 22 + rnd(-6, 6), vx: -car.dir * rnd(40, 120), vy: rnd(-60, -10),
        t: 0, vida: rnd(0.25, 0.45), cor: Math.random() < 0.5 ? '#ffd166' : '#f77f00', tam: rnd(3, 6) });
    }
    // o herói vai lá dentro: tudo o que é dele (apanhar pinos, comida, prisão) segue o carro
    h.x = car.x; h.y = car.y; h.vx = car.vx; h.vy = car.vy; h.dir = car.dir; h.noChao = car.noChao;
    h.fase += Math.abs(car.vx) * dt * 0.02;
  }

  /* ---------- 5.ª ronda de pedidos do Isaac (2026-10-16) ----------
     "o super-herói põe o braço à frente, de baixo para cima, e faz um sinal para os
     outros: se ficar SIM os Vingadores vão com ele, se ficar NÃO não vão". E "um botão
     que faz um campo de força: os maus não nos conseguem disparar, mas o meu escudo
     (ou o que eu disparar) passa o risco e chega a eles". */
  const CHAMA_BRACO = 0.55;            // quanto tempo o braço leva a subir
  const CAMPO_DUR = 6, CAMPO_CD = 9;   // o campo dura 6 s e depois recarrega 9 s

  function chamaVingadores() {
    if (chamada || descanso || heroi.desmonta || vitoria) return;
    chamada = { t: heroi.conduz ? CHAMA_BRACO : 0 };   // no carro não se vê o braço
    sfx('horn');
    fala('Vingadores! Vêm comigo?');
  }

  // o sinal por cima do herói, no ecrã: SIM (verde) e NÃO (vermelho), para tocar
  function placa() {
    const sc = escala(), h = heroi;
    const sx = (h.x - cam.x) * sc;
    const topo = h.conduz ? 80 : altura(defHeroi()) + 40;
    const sy = chaoPx() + (h.y - topo - cam.y) * sc;
    const w = 250, hh = 132;
    const x = clamp(sx, w / 2 + 12, G.W - w / 2 - 12);
    const y = clamp(sy - hh / 2 - 16, caraRect().baixo + hh / 2 + 10, G.H - hh / 2 - 130);
    return { x: x, y: y, w: w, h: hh, r: 34, sim: { x: x - 58, y: y + 22 }, nao: { x: x + 58, y: y + 22 }, px: sx, py: sy };
  }

  function respondeChamada(sim) {
    const h = heroi;
    chamada = null;
    if (sim) {
      if (equipa && equipa.every(function (a) { return !a.vai; })) {
        fala('Já estamos todos juntos!');
        return;
      }
      // os outros quatro vêm a voar lá de cima e põem-se atrás do herói
      equipa = [];
      for (let k = 0; k < HEROIS.length; k++) {
        if (k === hi) continue;
        const j = equipa.length;
        equipa.push({ k: k, x: h.x - h.dir * (90 + j * 62), y: h.y - 620 - j * 70, vx: 0, dir: h.dir,
          fase: 0, braco: 0, cd: rnd(1.2, 2.4), vai: false });
      }
      sfx('suit');
      faisca(h.x, h.y - 120, '#ffd166', 18, 300);
      fala('Sim! Os Vingadores vêm connosco!');
      G.banner('🦸 SIM! Os Vingadores vêm contigo!', 2400);
    } else {
      if (equipa) {
        equipa.forEach(function (a) { a.vai = true; });
        fala('Está bem. Até logo, Vingadores!');
        G.banner('👋 NÃO — os Vingadores ficam', 2200);
      } else {
        fala('Está bem, vou sozinho!');
        G.banner('👋 NÃO — vais sozinho', 2000);
      }
      sfx('whoosh');
    }
  }

  // um Vingador da equipa ataca com o poder dele, mas devagarinho (quem joga é o herói)
  function equipaAtaca(a) {
    const d = HEROIS[a.k];
    const my = a.y - altura(d) * 0.58;
    const alvo = alvoMaisPerto(a.x, my, a.dir, d.poder === 'smash' || d.poder === 'garras' ? 300 : 560, true);
    if (!alvo) return false;
    if (Math.abs(alvo.x - (cam.x + vistaW() / 2)) > vistaW() / 2) return false;   // só no ecrã
    a.dir = alvo.x >= a.x ? 1 : -1;
    a.braco = 1;
    const mx = a.x + a.dir * 26 * (d.grande || 1);
    const ax = alvo.x - mx, ay = centroY(alvo) - my, n = Math.hypot(ax, ay) || 1;
    if (d.poder === 'arco') {          // o Gavião da equipa atira uma seta normal
      tiros.push({ tipo: 'seta', x: mx, y: my, vx: ax / n * SETA_V, vy: ay / n * SETA_V, vida: 1.0, alvo: alvo, t: 0 });
      sfx('arco');
    } else if (d.poder === 'raio' || d.poder === 'teia' || d.poder === 'escudo' || d.poder === 'magia') {
      const v = d.poder === 'raio' ? 980 : (d.poder === 'magia' ? MAGIA_V : 780);
      tiros.push({ tipo: d.poder === 'escudo' ? 'escudinho' : d.poder, x: mx, y: my, vx: ax / n * v, vy: ay / n * v, vida: 1.0, alvo: alvo, t: 0 });
      sfx(d.poder === 'raio' ? 'repulsor' : (d.poder === 'teia' ? 'teia' : (d.poder === 'magia' ? 'zap' : 'escudo')));
    } else if (d.poder === 'trovao') {
      raios.push({ x1: mx, y1: my - 30, x2: alvo.x, y2: centroY(alvo), t: 0, seg: raioZig(mx, my - 30, alvo.x, centroY(alvo)) });
      acerta(alvo, a.dir);
      sfx('trovao');
    } else if (d.poder === 'laser') {
      raios.push({ x1: mx, y1: my, x2: alvo.x, y2: centroY(alvo), t: 0, seg: [[mx, my], [alvo.x, centroY(alvo)]], cor: 'laser' });
      acerta(alvo, a.dir);
      sfx('repulsor');
    } else if (d.poder === 'garras') {
      sfx('whoosh');
      acerta(alvo, a.dir);
      arranhoes.push({ x: alvo.x, y: centroY(alvo), dir: a.dir, t: 0 });
    } else {                           // o Hulk dá um pisão no chão
      ondas.push({ x: a.x, y: a.y, t: 0 });
      sfx('smash'); G.shake = Math.max(G.shake, 0.2);
      for (const v of inimigos()) {
        if (atacavel(v) && Math.abs(v.x - a.x) < 240 && Math.abs(v.y - a.y) < 180) acerta(v, v.x >= a.x ? 1 : -1);
      }
    }
    return true;
  }

  function updateEquipa(dt) {
    if (chamada) {
      chamada.t += dt;
      if (chamada.t > CHAMA_BRACO + 8) chamada = null;   // ninguém respondeu: fica tudo igual
    }
    if (!equipa) return;
    const h = heroi;
    for (let i = equipa.length - 1; i >= 0; i--) {
      const a = equipa[i];
      a.braco = Math.max(0, a.braco - dt * 4);
      if (a.vai) {                     // disseram NÃO: acenam e vão-se embora a voar
        a.y -= 700 * dt; a.dir = h.dir;
        if (a.y < h.y - 900) equipa.splice(i, 1);
      }
    }
    if (!equipa.length) { equipa = null; return; }
    let j = 0;
    for (const a of equipa) {
      if (a.vai) continue;
      const d = HEROIS[a.k];
      const slot = (h.conduz ? 150 : 80) + j * 62; j++;
      const alvoX = clamp(h.x - h.dir * slot, 40, MUNDO - 40);
      const vmax = Math.max(d.vel, Math.abs(h.vx) * 1.15) + 60;
      a.vx = clamp((alvoX - a.x) * 4, -vmax, vmax);
      a.x += a.vx * dt;
      a.y += (h.y - a.y) * Math.min(1, dt * 3.5);
      if (a.braco <= 0) a.dir = Math.abs(a.vx) > 25 ? (a.vx > 0 ? 1 : -1) : h.dir;
      a.fase += Math.abs(a.vx) * dt * 0.045;
      a.cd -= dt;
      if (a.cd <= 0) {
        if (!vitoria && !descanso && Math.abs(a.y - h.y) < 60 && equipaAtaca(a)) a.cd = rnd(2.6, 3.8);
        else a.cd = 0.4;
      }
    }
  }

  // o campo de força: um risco de energia à frente do herói, do chão até bem lá em cima
  function ligaCampo() {
    if (campo || campoCd > 0 || descanso || vitoria) return;
    const h = heroi;
    const x = h.x + h.dir * campoDist();
    campo = { t: 0, lado: h.dir, x: x, x0: x, bates: [] };
    sfx('suit'); sfx('escudo');
    fala('Campo de força!');
    G.banner('🛡️ Campo de força!', 1600);
  }
  function campoDist() { return heroi.conduz ? CORRIDA_W / 2 + 50 : 95; }
  function campoTopo() { return heroi.y - 340; }
  // um tiro passou o risco entre o frame anterior (xAntes) e este?
  function passaRisco(xAntes, x) {
    return (xAntes - campo.x0) * (x - campo.x) <= 0 || Math.abs(x - campo.x) < 14;
  }

  function updateCampo(dt) {
    campoCd = Math.max(0, campoCd - dt);
    if (campo) {
      const h = heroi;
      campo.t += dt;
      campo.lado += (h.dir - campo.lado) * Math.min(1, dt * 10);  // fica sempre à frente
      campo.x0 = campo.x;
      campo.x = h.x + campo.lado * campoDist();
      for (let i = campo.bates.length - 1; i >= 0; i--) { campo.bates[i].t += dt; if (campo.bates[i].t > 0.4) campo.bates.splice(i, 1); }
      if (campo.t >= CAMPO_DUR || descanso) { campo = null; campoCd = CAMPO_CD; sfx('poof'); }
    }
    const espera = !!campo || campoCd > 0;
    if (espera !== campoEspera) { campoEspera = espera; document.body.classList.toggle('marvel-campo-espera', espera); }
  }

  /* ---------- o PORTAL do Doutor Estranho ----------
     "Ele faz uma bola, entra lá dentro e a bola leva-o para outro sítio." O 🌀 abre um anel de
     faíscas cor de laranja à frente dele; entrar no anel (ou carregar outra vez no 🌀) leva-o
     a outro sítio da cidade, onde se abre o portal de saída. Os sítios vão rodando. */
  const DESTINOS = [
    { id: 'torre', nome: 'Torre dos Vingadores', fala: 'Portal para a Torre!' },
    { id: 'casa', nome: 'A nossa casa', fala: 'Portal para a nossa casa!' },
    { id: 'prisao', nome: 'A prisão', fala: 'Portal para a prisão!' },
    { id: 'rest', nome: 'O restaurante', fala: 'Portal para o restaurante!' },
    { id: 'prisao2', nome: 'A prisão 2', fala: 'Portal para a outra prisão!' },
    { id: 'pontaE', nome: 'A ponta da cidade', fala: 'Portal para a ponta da cidade!' },
    { id: 'pontaD', nome: 'O outro lado da cidade', fala: 'Portal para o outro lado!' }
  ];
  // onde fica cada destino AGORA (as coisas podem estar a flutuar e a mexer)
  function ondeFica(id) {
    if (id === 'torre') return { x: TORRE_X, y: platY(TELHADO_TORRE), p: TELHADO_TORRE };
    if (id === 'casa') return flutua ? { x: CASA_HEROIS.x - 40, y: platY(CHAO_CASA_HEROIS), p: CHAO_CASA_HEROIS } : { x: CASA_HEROIS.x - 40, y: 0 };
    if (id === 'prisao') return { x: PRISAO_X - 90, y: 0 };
    if (id === 'prisao2') return { x: PRISAO2_X - 90, y: 0 };
    if (id === 'rest') return flutua ? { x: PORTA_REST_X, y: platY(ALPENDRE_REST), p: ALPENDRE_REST } : { x: PORTA_REST_X, y: 0 };
    if (id === 'pontaE') return { x: 160, y: 0 };
    return { x: MUNDO - 160, y: 0 };
  }
  function escolheDestino() {
    const h = heroi;
    if (h.carrega) {                   // a levar um vilão: o portal vai dar à prisão (a que não está aqui ao lado)
      const pE = Math.abs(h.x - PRISAO_X) > 400, pD = Math.abs(h.x - PRISAO2_X) > 400;
      const ir = pE && pD ? (Math.abs(h.x - PRISAO_X) < Math.abs(h.x - PRISAO2_X) ? 'prisao' : 'prisao2') : (pE ? 'prisao' : 'prisao2');
      return DESTINOS.find(function (d) { return d.id === ir; });
    }
    for (let k = 0; k < DESTINOS.length; k++) {
      const d = DESTINOS[(portalN + k) % DESTINOS.length];
      const o = ondeFica(d.id);
      if (Math.abs(o.x - h.x) > 500 || Math.abs(o.y - h.y) > 300) { portalN = (portalN + k + 1) % DESTINOS.length; return d; }
    }
    return DESTINOS[0];
  }
  function podePortal() {
    const h = heroi;
    return defHeroi().poder === 'magia' && !dentro && !descanso && !h.desmonta && !h.conduz && !h.balanco && !vitoria;
  }
  function portalBotao() {
    const h = heroi;
    if (!podePortal()) return false;
    if (portal && portal.fase === 'aberto') { atravessa(); return true; }
    if (portal) return false;          // ainda a fechar o anterior
    const dest = escolheDestino();
    portal = { fase: 'aberto', t: 0, x: clamp(h.x + h.dir * 120, 60, MUNDO - 60), y: h.y, dest: dest };
    h.braco = 1;
    sfx('suit');
    faisca(portal.x, portal.y - 76, '#ff9f1c', 14, 260);
    fala(dest.fala);
    G.banner('🌀 ' + dest.nome, 1800);
    return true;
  }
  function atravessa() {
    const h = heroi, P = portal, o = ondeFica(P.dest.id);
    faisca(h.x, h.y - 50, '#ff9f1c', 16, 280);
    h.x = o.x; h.y = o.y; h.vx = 0; h.vy = 0; h.noChao = true; h.saltos = 0;
    h.carroApoio = null; h.apoioP = o.p || null; h.desliza = null; h.deslizaFila = 0;
    h.impulso = 0; h.puxar = null; h.jato = 0; h.pisao = false;
    h.portalT = 0.6; h.invul = Math.max(h.invul, 0.6);
    portal = { fase: 'saida', t: 0, x: o.x + h.dir * 50, y: o.y, ex: P.x, ey: P.y, dest: P.dest };
    // a câmara vai logo para lá (senão via-se a cidade toda a passar)
    const vw = vistaW();
    cam.x = clamp(h.x - vw / 2, 0, MUNDO - vw);
    cam.y = Math.min(0, h.y + (chaoPx() - G.H * 0.42) / escala());
    if (equipa) equipa.forEach(function (a, j) { if (!a.vai) { a.x = clamp(h.x - h.dir * (80 + j * 62), 40, MUNDO - 40); a.y = h.y; } });
    sfx('whee');
    faisca(h.x, h.y - 70, '#ff9f1c', 22, 320);
    G.banner('🌀 ' + P.dest.nome + '!', 1600);
  }
  function updatePortal(dt) {
    if (!portal) return;
    const h = heroi;
    portal.t += dt;
    if (portal.fase === 'aberto') {
      if (!podePortal()) { portal.fase = 'fecha'; portal.t = 0; return; }
      // entrar no anel a andar (ou a deslizar, ou a cair lá para dentro)
      if (portal.t > 0.3 && Math.abs(h.x - portal.x) < 42 && h.y > portal.y - 110 && h.y < portal.y + 40) atravessa();
      else if (portal.t > PORTAL_DUR) { portal.fase = 'fecha'; portal.t = 0; sfx('poof'); }
    } else if (portal.t > 0.9) portal = null;
  }

  // o 🛡️ passa a 🌀 quando é o Doutor Estranho que joga (classe marvel-estranho no body)
  function sincEstranho() {
    const e = !!(defHeroi() && defHeroi().poder === 'magia');
    if (e === botaoEstranho) return;
    botaoEstranho = e;
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('marvel-estranho', e);
    const b = document.getElementById('btnCampo');
    if (b) b.textContent = e ? '🌀' : '🛡️';
  }

  function criaComidas() {
    comidas = [
      { x: REST_X - 62, tipo: 'hamburguer', pronto: true, t: 0 },
      { x: REST_X + 30, tipo: 'cachorro', pronto: true, t: 0 },
      { x: REST_X + 118, tipo: 'gelado', pronto: true, t: 0 }
    ];
  }
  function updateComidas(dt) {
    for (const cm of comidas) {
      if (cm.pronto) continue;
      cm.t += dt;
      if (cm.t > 15) { cm.pronto = true; cm.t = 0; }      // o cozinheiro faz outro
    }
  }

  const CORES_BALAO = { coracao: '#ff5d8f', estrela: '#ffd166', pinos: '#4cc9f0' };
  function novoBalao(x) {
    const r = Math.random();
    return {
      x: clamp(x, 220, MUNDO - 220), y: rnd(-320, -130),
      premio: r < 0.32 ? 'coracao' : (r < 0.66 ? 'estrela' : 'pinos'),
      ph: rnd(0, TAU), vx: rnd(-20, 20)
    };
  }
  function criaBaloes() {
    baloes = [];
    // metade à volta do restaurante (é lá a festa) e metade espalhados pela cidade
    for (let i = 0; i < 14; i++) baloes.push(novoBalao(i < 5 ? REST_X + rnd(-340, 340) : rnd(300, MUNDO - 300)));
  }
  function rebentaBalao(i) {
    const b = baloes[i];
    baloes.splice(i, 1);
    sfx('balao');
    faisca(b.x, b.y, CORES_BALAO[b.premio], 14, 260);
    if (b.premio === 'coracao') coracoes.push({ x: b.x, y: b.y, vy: -70, t: 0 });
    else if (b.premio === 'estrela') { G.addStars(2); faisca(b.x, b.y, '#ffd166', 8, 150); }
    else soltaPinos(b.x, b.y, 5);
    setTimeoutJogo(rnd(7, 14), function () {           // vão aparecendo outros
      if (baloes.length < 16) baloes.push(novoBalao(rnd(300, MUNDO - 300)));
    });
  }
  function updateBaloes(dt) {
    for (const b of baloes) {
      b.ph += dt * 1.3;
      b.x += b.vx * dt;
      if (b.x < 220 || b.x > MUNDO - 220) b.vx *= -1;
    }
    for (let i = baloes.length - 1; i >= 0; i--) {      // os tiros do herói também rebentam
      const b = baloes[i], by = b.y + Math.sin(b.ph) * 12;
      let bateu = false;
      for (const tr of tiros) if (Math.hypot(tr.x - b.x, tr.y - by) < 36) { bateu = true; break; }
      if (bateu) rebentaBalao(i);
    }
  }
  function updateCoracoes(dt) {
    for (const cr of coracoes) {
      cr.t += dt; cr.vy += 220 * dt; cr.y += cr.vy * dt;
      const p = plataformaSob(cr.x, cr.y - 6, cr.y + 40);
      if (p && cr.vy > 0) { cr.y = platY(p) - 34; cr.vy = 0; }
      if (cr.y > -34) { cr.y = -34; cr.vy = 0; }
    }
  }

  /* ---------- casas: vidros, coisas brilhantes e quem lá mora ---------- */
  function criaCasas() {
    casas = CASAS.map(function (h, k) {
      const x0 = h.x - CASA_W / 2;
      return {
        def: h, x: h.x, x0: x0, k: k,          // k: a chave dela em FLUT ('casa' + k)
        janelas: [
          { x: x0 + 62, y: -104, w: 64, h: 62, partido: 0, brilho: 0, andar: 0 },
          { x: x0 + CASA_W - 126, y: -254, w: 64, h: 62, partido: 0, brilho: 0, andar: 1 }
        ],
        brilhantes: h.herois ? [] : [
          { x: x0 + CASA_W - 78, y: -40, cor: '#4cc9f0', levado: null, volta: 0 },
          { x: x0 + 92, y: -190, cor: '#ff6fb1', levado: null, volta: 0 }
        ],
        cristais: h.herois ? [
          { x: x0 + CASA_W - 78, y: -40, cor: '#b388ff' },
          { x: x0 + 56, y: -190, cor: '#4cc9f0' },
          { x: x0 + 118, y: -178, cor: '#ff5d8f' }      // na mesinha de cabeceira, ao pé da cama
        ] : [],
        moradores: h.herois ? [] : [
          { def: CIVIS[(h.x | 0) % CIVIS.length], x: x0 + 206, y: 0, fase: 0 },
          { def: CRIANCA, x: x0 + 62, y: -CASA_ANDAR, fase: 1.5 }
        ],
        festa: 0
      };
    });
  }

  function novoLadrao(x) {
    return {
      def: LADRAO, ladrao: true, x: x, y: 0, vx: 0, vy: 0, dir: 1, dirV: 1, noChao: true,
      energia: 2, max: 2, hitT: 0, estado: 'anda', t: 0, fase: 0, casa: null, janela: null,
      levados: [], mudaT: rnd(1, 3), teia: 0
    };
  }

  function casaParaRoubar(x) {
    let melhor = null, md = 1e9;
    for (const ca of casas) {
      if (!ca.brilhantes.some(function (b) { return !b.levado; })) continue;
      const d = Math.abs(ca.x - x);
      if (d < md) { md = d; melhor = ca; }
    }
    return melhor;
  }

  function acertaLadrao(l, dir) {
    if (l.estado === 'apanhado' || l.estado === 'bom') return;
    l.energia--;
    l.hitT = 0.3;
    l.x += dir * 14;
    faisca(l.x, l.y - 50, '#ffd166', 8);
    if (l.energia > 0) { sfx('pop'); l.estado = 'foge'; l.t = 0; return; }
    // apanhado: mãos no ar, devolve tudo e arranja o vidro que partiu
    l.estado = 'apanhado'; l.t = 0; l.vx = 0;
    sfx('algemas');
    G.addStars(2);
  }

  function devolveTudo(l) {
    const oy = offCasa(l.casa);                     // a casa pode estar a flutuar
    for (const b of l.levados) {
      b.levado = null;
      b.volta = 1;                                  // brilha ao voltar para o sítio
      G.addStars(2);
      faisca(b.x, b.y + oy, b.cor, 10, 160);
    }
    l.levados = [];
    if (l.janela && l.janela.partido) {             // põe o vidro outra vez (regra do Isaac)
      l.janela.partido = 0; l.janela.brilho = 1;
      sfx('monta');
      faisca(l.janela.x + l.janela.w / 2, l.janela.y + l.janela.h / 2 + oy, '#bde0fe', 12, 150);
    }
    if (l.casa) l.casa.festa = 2.4;                 // quem lá mora festeja
    contaPinos += 10;
    if (l.aviso !== false) {
      G.banner('🔧 Pôs o vidro outra vez! ⭐', 2200);
      fala('Boa! Devolveu tudo e arranjou o vidro.');
    }
  }

  function updateLadroes(dt) {
    const h = heroi, vw = vistaW();
    // vão aparecendo ladrões novos perto de nós (o Isaac quer MUITOS maus)
    if (ladroes.filter(function (l) { return l.estado !== 'bom'; }).length < 5 && Math.random() < dt * 0.5) {
      const lado = Math.random() < 0.5 ? -1 : 1;
      const x = clamp(h.x + lado * (vw / 2 + rnd(200, 700)), 120, MUNDO - 120);
      ladroes.push(novoLadrao(x));
    }
    for (let i = ladroes.length - 1; i >= 0; i--) {
      const l = ladroes[i];
      l.hitT = Math.max(0, l.hitT - dt);
      l.t += dt;
      l.fase += Math.abs(l.vx) * dt * 0.05;
      const longe = Math.abs(l.x - h.x) > vw + 1700;
      if (longe && (l.estado === 'bom' || l.estado === 'anda')) { ladroes.splice(i, 1); continue; }
      if (l.tombo > 0 && l.estado !== 'apanhado' && l.estado !== 'bom') {   // caiu com o deslize
        l.tombo -= dt;
        l.vx *= Math.max(0, 1 - dt * 5);
        l.x = clamp(l.x + l.vx * dt, 40, MUNDO - 40);
        continue;
      }

      if (l.estado === 'apanhado') {
        l.vx = 0;
        if (l.t > 0.7 && !l.devolveu) { l.devolveu = true; devolveTudo(l); }
        if (l.t > 2.2) { l.estado = 'bom'; l.t = 0; l.def = CIVIS[Math.floor(Math.random() * CIVIS.length)]; }
      } else if (l.estado === 'bom') {
        // já é boa pessoa: acena e vai à vida dele
        l.vx = l.t < 1.6 ? 0 : (l.dirV || 1) * 80;
        l.x += l.vx * dt;
      } else if (l.estado === 'anda') {
        if (!l.casa || !l.casa.brilhantes.some(function (b) { return !b.levado; })) {
          l.casa = casaParaRoubar(l.x);
          l.janela = l.casa ? l.casa.janelas[0] : null;
        }
        if (!l.casa) { l.estado = 'foge'; l.t = 0; }
        else {
          const alvoX = l.janela.x + l.janela.w / 2;
          const dx = alvoX - l.x;
          l.vx = Math.abs(dx) > 20 ? (dx > 0 ? 1 : -1) * 190 : 0;
          l.x += l.vx * dt;
          if (Math.abs(dx) <= 20) {
            // a casa está a flutuar: primeiro salta lá para cima, para o chão da casa
            const fy = offCasa(l.casa);
            if (l.y > fy + 8) { if (l.noChao) { l.vy = -Math.sqrt(2 * GRAV * (l.y - fy + 70)); l.noChao = false; } }
            else { l.estado = 'parte'; l.t = 0; }
          }
        }
      } else if (l.estado === 'parte') {
        l.vx = 0;
        if (l.janela.partido) { l.estado = 'rouba'; l.t = 0; }
        else if (l.t > 0.9) {
          l.janela.partido = 1;
          sfx('quebra'); G.shake = Math.max(G.shake, 0.12);
          for (let k = 0; k < 14; k++) {
            fx.push({ x: l.janela.x + rnd(0, l.janela.w), y: l.janela.y + rnd(0, l.janela.h),
              vx: rnd(-160, 160), vy: rnd(-260, -60), t: 0, vida: rnd(0.5, 0.9), cor: '#bde0fe', tam: rnd(3, 6), tijolo: true });
          }
          if (avisoLadrao <= 0 && Math.abs(l.x - h.x) < 1400) {
            avisoLadrao = 9;
            G.banner('🪟 Um ladrão partiu um vidro!', 2200);
            fala('Um ladrão! Apanha-o!');
          }
          l.estado = 'rouba'; l.t = 0;
        }
      } else if (l.estado === 'rouba') {
        const alvo = l.casa && l.casa.brilhantes.filter(function (b) { return !b.levado; })[0];
        if (!alvo) { l.estado = 'foge'; l.t = 0; }
        else {
          const dx = alvo.x - l.x, ay = alvo.y + offCasa(l.casa);   // onde está mesmo (a casa pode flutuar)
          l.vx = Math.abs(dx) > 16 ? (dx > 0 ? 1 : -1) * 180 : 0;
          l.x += l.vx * dt;
          if (ay + 36 < l.y - 60 && l.noChao && Math.abs(dx) < 140) {          // salta para o andar de cima
            l.vy = -Math.max(820, Math.sqrt(2 * GRAV * (l.y - ay + 30))); l.noChao = false;
          }
          if (Math.abs(dx) <= 16 && Math.abs(l.y - (ay + 36)) < 90) {
            alvo.levado = l; l.levados.push(alvo);
            sfx('star');
            l.estado = l.levados.length >= 2 ? 'foge' : 'rouba';
            l.t = 0;
          }
        }
      } else {                       // 'foge'
        // se leva coisas e desaparece do ecrã, é a POLÍCIA que o apanha lá longe:
        // assim as casas nunca ficam para sempre sem os seus brilhantes
        if (l.levados.length && Math.abs(l.x - h.x) > vw / 2 + 700) {
          l.longeT = (l.longeT || 0) + dt;
          if (l.longeT > 9) {
            l.aviso = false;
            devolveTudo(l);
            G.banner('👮 A polícia apanhou um ladrão lá longe!', 2200);
            ladroes.splice(i, 1);
            continue;
          }
        } else l.longeT = 0;
        const fugir = Math.abs(l.x - h.x) < 520;
        l.mudaT -= dt;
        if (l.mudaT <= 0) { l.dir = Math.random() < 0.5 ? -1 : 1; l.mudaT = rnd(1.5, 3); }
        const alvoVx = fugir ? (l.x > h.x ? 1 : -1) * 240 : l.dir * 140;
        l.vx += (alvoVx - l.vx) * Math.min(1, dt * 4);
        l.x += l.vx * dt;
        if (l.t > 9 && !fugir) { l.estado = 'anda'; l.t = 0; }   // vai roubar outra vez
      }

      l.x = clamp(l.x, 90, MUNDO - 90);
      if (Math.abs(l.vx) > 12) l.dirV = l.vx > 0 ? 1 : -1;
      // gravidade (podem estar no andar de cima das casas)
      const y0 = l.y;
      if (!l.noChao) {
        l.vy += GRAV * dt; l.y += l.vy * dt;
        if (l.y >= 0) { l.y = 0; l.vy = 0; l.noChao = true; }
        else if (l.vy >= 0) { const pl = plataformaSob(l.x, y0, l.y); if (pl) { l.y = platY(pl); l.vy = 0; l.noChao = true; } }
      } else segueChao(l);
      // encostar num ladrão já apanhado dá-lhe um empurrãozinho simpático (nada acontece)
      if (l.estado !== 'bom' && l.estado !== 'apanhado' && !h.desmonta &&
          Math.abs(l.x - h.x) < 34 && Math.abs(l.y - h.y) < 60) {
        acertaLadrao(l, l.x > h.x ? 1 : -1);
      }
    }
    avisoLadrao = Math.max(0, avisoLadrao - dt);
  }

  /* ---------- pessoas normais: passeiam, fogem dos ladrões e entram nos carros ---------- */
  function novoCivil(x) {
    const crianca = Math.random() < 0.25;
    return {
      def: crianca ? CRIANCA : CIVIS[Math.floor(Math.random() * CIVIS.length)],
      x: x, vx: 0, dir: Math.random() < 0.5 ? -1 : 1, dirV: 1, fase: 0,
      estado: 'anda', t: 0, mudaT: rnd(1.5, 4), acena: 0, carro: null, vel: rnd(52, 96)
    };
  }
  function updateCivis(dt) {
    const h = heroi, vw = vistaW();
    if (civis.length < 6 && Math.random() < dt * 0.9) {
      const lado = Math.random() < 0.5 ? -1 : 1;
      const x = clamp(h.x + lado * (vw / 2 + rnd(120, 900)), 120, MUNDO - 120);
      // não nascem uns em cima dos outros, senão andam todos em molho
      if (civis.every(function (o) { return Math.abs(o.x - x) > 130; })) civis.push(novoCivil(x));
    }
    for (let i = civis.length - 1; i >= 0; i--) {
      const p = civis[i];
      p.t += dt; p.mudaT -= dt; p.acena = Math.max(0, p.acena - dt);
      p.fase += Math.abs(p.vx) * dt * 0.06;
      if (p.estado === 'entra') {
        const car = p.carro;
        if (!car || transito.indexOf(car) < 0) { p.estado = 'anda'; p.carro = null; continue; }
        const dx = car.x - p.x;
        p.vx = Math.abs(dx) > 14 ? (dx > 0 ? 1 : -1) * 150 : 0;
        p.x += p.vx * dt;
        if (Math.abs(dx) <= 16) {                 // entrou no carro e lá vai ele
          car.passageiros = (car.passageiros || 0) + 1;
          car.passageiro = p.def;
          sfx('door');
          if (car.off) faisca(car.x, car.off - car.def.h / 2, '#52b788', 8, 160);   // sobe ao carro a flutuar, com magia
          civis.splice(i, 1);
          continue;
        }
      } else {
        // fugir de um ladrão que esteja mesmo ao lado (a rir, sem drama)
        let fuga = 0;
        for (const l of ladroes) {
          if (l.estado === 'bom' || l.estado === 'apanhado') continue;
          if (Math.abs(l.x - p.x) < 170) { fuga = p.x > l.x ? 1 : -1; break; }
        }
        if (fuga) { p.vx += (fuga * 200 - p.vx) * Math.min(1, dt * 5); p.acena = 0.4; }
        else {
          if (p.mudaT <= 0) {
            p.mudaT = rnd(1.5, 4);
            p.dir = Math.random() < 0.3 ? 0 : (Math.random() < 0.5 ? -1 : 1);
            if (Math.random() < 0.3) p.acena = 1.4;
          }
          p.vx += (p.dir * p.vel - p.vx) * Math.min(1, dt * 3);
          // afastam-se de quem estiver mesmo ao lado (cada um no seu bocadinho de passeio)
          for (const o of civis) {
            if (o === p) continue;
            const d = o.x - p.x;
            if (Math.abs(d) < 60) { p.vx -= (d > 0 ? 1 : -1) * 40 * dt * 6; break; }
          }
          // se houver um carro parado ao pé, vai a correr entrar nele
          if (!p.carro && Math.random() < dt * 0.7) {
            for (const car of transito) {
              if (Math.abs(car.vx) < 30 && Math.abs(car.x - p.x) < 260) { p.carro = car; p.estado = 'entra'; break; }
            }
          }
        }
        p.x += p.vx * dt;
      }
      if (Math.abs(p.vx) > 8) p.dirV = p.vx > 0 ? 1 : -1;
      p.x = clamp(p.x, 80, MUNDO - 80);
      if (Math.abs(p.x - h.x) > vw + 1500) civis.splice(i, 1);
    }
  }

  function updateCasas(dt) {
    for (const ca of casas) {
      ca.festa = Math.max(0, ca.festa - dt);
      for (const j of ca.janelas) j.brilho = Math.max(0, j.brilho - dt);
      for (const b of ca.brilhantes) b.volta = Math.max(0, b.volta - dt);
      for (const m of ca.moradores) m.fase += dt;
    }
    // chapinhar nas fontes
    const h = heroi;
    FONTES.forEach(function (f, i) {
      // a flutuar, chapinha-se lá em cima, de pé na água da fonte
      const fy = flutua ? offK('fonte' + i) - 40 : 0;
      if (Math.abs(h.x - f) < 110 && h.y > fy - 30 && h.y < fy + 30) {
        if (!h.naFonte) { h.naFonte = true; sfx('splash'); G.addStars(1); }
        if (Math.random() < dt * 14) faisca(h.x + rnd(-20, 20), fy - 10, '#8ecae6', 2, 130);
      } else if (Math.abs(h.x - f) > 130 && h.naFonte) h.naFonte = false;
    });
  }

  const TIPOS_CARRO = [
    { w: 130, h: 50, cor: '#e63946', tipo: 'carro' },
    { w: 152, h: 62, cor: '#4361ee', tipo: 'carrinha' },
    { w: 130, h: 50, cor: '#ffd166', tipo: 'taxi' },
    { w: 196, h: 78, cor: '#2a9d8f', tipo: 'autocarro' }
  ];
  function updateTransito(dt) {
    const h = heroi, vw = vistaW();
    // poucos carros de cada vez: mais do que isto e a rua fica um tapume
    if (transito.length < 4 && Math.random() < dt * 1.2) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      const x = dir > 0 ? cam.x - 280 : cam.x + vw + 280;
      if (x > 80 && x < MUNDO - 80) {
        transito.push({ x: x, dir: dir, def: TIPOS_CARRO[Math.floor(Math.random() * TIPOS_CARRO.length)],
          v: rnd(150, 250), vx: 0, buzina: 0 });
      }
    }
    for (let i = transito.length - 1; i >= 0; i--) {
      const car = transito[i];
      // regra de paz (a mesma dos CARROS): nunca atropela — pára quando o herói está
      // à frente, na estrada. Quem vai EM CIMA do carro segue viagem.
      const dx = h.x - car.x;
      const naEstrada = h.y > -40 && !h.desmonta && h.carroApoio !== car;
      const parar = naEstrada && dx * car.dir > 0 && Math.abs(dx) < 180;
      car.vx += ((parar ? 0 : car.v) * car.dir - car.vx) * Math.min(1, dt * 3);
      car.x += car.vx * dt;
      // com o feitiço do Loki os carros andam a flutuar por cima da estrada (off < 0)
      if (flutua) {
        if (!car.fl) car.fl = { x: car.x, alt: rnd(90, 150), fase: rnd(0, TAU), bob: 10 };
        car.fl.x = car.x;
        const o = offDe(car.fl);
        car.dOff = o - (car.off || 0); car.off = o;
      }
      car.buzina -= dt;
      if (parar && car.buzina <= 0 && Math.abs(dx) < 150) { sfx('beep'); car.buzina = 2.6; }
      if ((car.x < -500 || car.x > MUNDO + 500 || Math.abs(car.x - h.x) > vw + 1600) && h.carroApoio !== car) {
        transito.splice(i, 1);
      }
    }
  }

  /* ---------- medalhas (uma por herói; as cinco ganham o jogo de vez) ---------- */
  function daMedalha() {
    const lista = HEROIS.map(function (d) { return { d: d, n: capturas[d.id] || 0 }; })
      .sort(function (a, b) { return b.n - a.n; });
    let esc = lista.find(function (o) { return o.n > 0 && !medalhas[o.d.id]; });
    if (!esc) esc = lista.find(function (o) { return !medalhas[o.d.id]; });
    if (!esc) return null;                       // já todos têm medalha
    medalhas[esc.d.id] = true;
    if (HEROIS.every(function (d) { return medalhas[d.id]; })) ganhouTudo = true;
    guardaMedalhas();
    return esc.d;
  }

  // o escudo de magia do Doutor Estranho acende-se e faz PING (não se perde nada)
  function escudoPing(x, y, cor) {
    heroi.escudoT = 0.45;
    faisca(x, y, '#ff9f1c', 8, 220);
    if (cor) faisca(x, y, cor, 3, 140);
    sfx('ping');
  }

  function desmonta() {
    const h = heroi;
    if (defHeroi().intocavel) { escudoPing(h.x, h.y - altura(defHeroi()) * 0.5); return; }   // ninguém apanha o Doutor Estranho
    if (h.desmonta || h.invul > 0 || vitoria || h.conduz) return;
    const partes = {};
    for (const n of ['cabeca', 'tronco', 'pernas', 'bracoF', 'bracoT']) {
      partes[n] = { dx: 0, dy: 0, r: 0, vx: rnd(-90, 90), vy: rnd(-160, -60) - (n === 'cabeca' ? 60 : 0), vr: rnd(-7, 7) };
    }
    h.desmonta = { t: 0, partes: partes };
    h.vx = 0; h.carroApoio = null; h.balanco = null; h.impulso = 0; h.puxar = null;
    sfx('desmonta');
    const perde = Math.min(contaPinos, 6);
    contaPinos -= perde;
    soltaPinos(h.x, h.y - 40, Math.max(2, perde));
    largaVilao();                     // larga o vilão, e a polícia vem buscá-lo
    vidas = Math.max(0, vidas - 0.5); // cada tiro tira MEIO coração (pedido do Isaac)
    if (vidas <= 0) setTimeoutJogo(1.5, descansar);
  }

  // apoio por baixo dos pés: plataformas e também o tejadilho dos carros da rua
  // (o tejadilho pode estar a flutuar: car.off; `cola` como em plataformaSob)
  function apoioSob(x, yAntes, yDepois, cola) {
    const p = plataformaSob(x, yAntes, yDepois, cola);
    if (p) return { y: platY(p), car: null, p: p };
    for (const car of transito) {
      const topo = -car.def.h + (car.off || 0), topo0 = topo - (car.dOff || 0);
      if (x >= car.x - car.def.w / 2 - 6 && x <= car.x + car.def.w / 2 + 6 && yAntes <= topo0 + 2 && yDepois + (cola || 0) >= topo) {
        return { y: topo, car: car, p: null };
      }
    }
    return null;
  }

  // a plataforma que se cruzou ao cair de yAntes para yDepois. As plataformas podem estar a
  // flutuar e a mexer: compara-se yAntes com onde ela estava (py0) e yDepois com onde está (py).
  // `cola`: quem já estava em cima não se descola quando ela desce um bocadinho
  function plataformaSob(x, yAntes, yDepois, cola) {
    for (const p of PLAT) {
      if (p.soFlutua && !flutua) continue;
      const py = platY(p), py0 = py - (p.dOff || 0);
      if (x >= p.x - 6 && x <= p.x + p.w + 6 && yAntes <= py0 + 2 && yDepois + (cola || 0) >= py) return p;
    }
    return null;
  }
  // a plataforma onde estão os pés de quem está em (x, y), mesmo que ela tenha mexido um pouco
  function platAqui(x, y) {
    for (const p of PLAT) {
      if (p.soFlutua && !flutua) continue;
      if (x >= p.x - 6 && x <= p.x + p.w + 6 && Math.abs(platY(p) - y) < 4 + Math.abs(p.dOff || 0)) return p;
    }
    return null;
  }
  // vilões e ladrões de pé numa plataforma vão com ela; se saírem da ponta, caem
  function segueChao(o) {
    if (!o.noChao || o.y >= 0) return;
    const p = platAqui(o.x, o.y);
    if (p) o.y = platY(p); else o.noChao = false;
  }

  /* ---------- deslizar no chão (o carrinho do futebol, mas não é futebol) ---------- */
  function podeDeslizar() {
    const h = heroi;
    return !dentro && !descanso && !h.conduz && !h.balanco && !h.desmonta && !h.carrega && !h.desliza && h.deslizaCd <= 0 && h.noChao;
  }
  // em cima de uma coisa a flutuar (telhados, a prisão, a Torre, o restaurante, os carros)?
  function emCimaDeFlutuante() {
    const h = heroi;
    if (!flutua || !h.noChao || h.y >= 0) return false;
    return !!((h.apoioP && h.apoioP.off) || (h.carroApoio && h.carroApoio.off));
  }
  function comecaDesliza() {
    const h = heroi, d = defHeroi();
    if (!podeDeslizar()) return false;
    // nas coisas a flutuar é como fazer SURF: mais longe, mais depressa, com um rasto de magia
    // verde, e salta-se de uma coisa para a outra sem parar
    const surf = emCimaDeFlutuante();
    h.desliza = { t: 0, dir: h.dir, v: d.vel * DESLIZA_V * (surf ? SURF_V : 1), acertou: [], po: 0,
      surf: surf, dur: surf ? SURF_T : DESLIZA_T, trava: surf ? 0.35 : 0.7 };
    h.deslizaFila = 0; h.impulso = 0; h.puxar = null; h.jato = 0;
    h.vx = h.dir * h.desliza.v;
    sfx('whoosh');
    if (surf) { sfx('magia'); faisca(h.x, h.y - 10, '#52b788', 8, 200); }
    for (let k = 0; k < 4; k++) poeira.push({ x: h.x - h.dir * rnd(0, 30), y: h.y - rnd(2, 10), vx: -h.dir * rnd(30, 110), t: 0, vida: rnd(0.4, 0.7), r: rnd(8, 14), cor: surf ? 'magia' : null });
    return true;
  }
  function acabaDesliza() {
    const h = heroi;
    if (!h.desliza) return;
    h.desliza = null;
    h.deslizaCd = DESLIZA_CD;
  }
  // quem está com os pés no chão à frente dos pés do herói tropeça e cai: fica tonto um bocadinho
  // (e leva um toque, como um tiro). Os que voam passam por cima; o carro de um mau só leva o toque
  function deslizaAcerta() {
    const h = heroi, sl = h.desliza;
    const pe = h.x + sl.dir * 20 * (defHeroi().grande || 1);
    for (const v of inimigos()) {
      if (!atacavel(v) || sl.acertou.indexOf(v) >= 0) continue;
      const k = v.veiculo ? (v.veiculo.def.grande || 1) : (v.def.grande || 1);
      const larg = v.veiculo ? 84 * k : 22 * k + 18;
      if (Math.abs(v.x - pe) > larg || Math.abs(v.y - h.y) > 36) continue;
      sl.acertou.push(v);
      if (v.veiculo) { acerta(v, sl.dir); continue; }
      acerta(v, sl.dir);
      if (atacavel(v)) {               // ainda não foi apanhado: cai de pernas para o ar
        v.tombo = DESLIZA_TOMBO; v.tomboDir = sl.dir; v.vx = sl.dir * 240;
        sfx('boing');
        faisca(v.x, v.y - 20, '#ffd166', 5, 160);
      }
    }
  }
  function updateDesliza(dt) {
    const h = heroi, sl = h.desliza;
    sl.t += dt;
    const k = Math.min(1, sl.t / sl.dur);
    h.vx = sl.dir * sl.v * (1 - sl.trava * k);       // vai travando
    h.dir = sl.dir;
    sl.po -= dt;
    if (sl.po <= 0) {                                 // pó a sair por trás (no surf, magia verde)
      sl.po = sl.surf ? 0.03 : 0.045;
      poeira.push({ x: h.x - sl.dir * rnd(4, 22), y: h.y - rnd(2, 8), vx: -sl.dir * rnd(20, 90), t: 0, vida: rnd(0.35, 0.6), r: rnd(6, 11), cor: sl.surf ? 'magia' : null });
      if (sl.surf && Math.random() < 0.5) {
        fx.push({ x: h.x - sl.dir * rnd(10, 40), y: h.y - rnd(4, 30), vx: -sl.dir * rnd(40, 120), vy: rnd(-160, -60),
          t: 0, vida: rnd(0.3, 0.55), cor: Math.random() < 0.5 ? '#52b788' : '#b7efc5', tam: rnd(3, 5) });
      }
    }
    if (k >= 1) acabaDesliza();
  }

  function andaAPe(dt) {
    const h = heroi, d = defHeroi(), I = G.input;
    let mv = 0;
    if (I.isHeld('left')) mv -= 1;
    if (I.isHeld('right')) mv += 1;
    const vel = d.vel * (h.carrega ? 0.88 : 1);
    // 🦶 deslizar: no chão começa já; no ar fica à espera de aterrar (um mergulho para o chão)
    if (I.justPressed('desliza') && !h.desliza) { if (h.noChao) comecaDesliza(); else h.deslizaFila = DESLIZA_FILA; }
    if (h.deslizaFila > 0) { h.deslizaFila -= dt; if (h.noChao) comecaDesliza(); }
    // a deslizar não se vira nem se trava: vai até ao fim
    if (h.desliza) updateDesliza(dt);
    // a meio de um salto da teia ou das garras não se trava: vai até ao fim
    else if (h.impulso > 0) h.impulso -= dt;
    else {
      h.vx += (mv * vel - h.vx) * Math.min(1, dt * (h.noChao ? 14 : 7));
      if (mv) h.dir = mv;
    }
    if (I.justPressed('up') || I.justPressed('jump')) {
      if (h.noChao) { acabaDesliza(); h.vy = -d.salto; h.noChao = false; h.saltos = 1; h.carroApoio = null; sfx('hop'); }
      else if (h.saltos < 2) { h.vy = -d.salto * 0.85; h.saltos = 2; sfx('hop'); faisca(h.x, h.y, '#fff', 5, 140); }
    }
    // o Homem de Ferro VOA: segurar o ⬆ no ar liga os jatos
    h.jato = 0;
    if (d.voa && !h.noChao && (I.isHeld('up') || I.isHeld('jump')) && h.vy > -380) {
      h.vy -= 2700 * dt; h.jato = 1;
      if (h.vy < -380) h.vy = -380;
    }
    // os poderes também funcionam a deslizar (e a fazer surf nas coisas a flutuar)
    if (d.poder === 'arco') arcoInput(dt);
    else if (I.justPressed('fire') || (I.isHeld('fire') && h.cd <= 0 && (d.poder === 'raio' || d.poder === 'teia' || d.poder === 'magia'))) ataca();

    // à boleia em cima de um carro da rua: anda com ele
    if (h.carroApoio) {
      if (transito.indexOf(h.carroApoio) < 0 || !h.noChao) h.carroApoio = null;
      else h.x += h.carroApoio.vx * dt;
    }

    const y0 = h.y, estava = h.noChao;
    const surfAr = h.desliza && h.desliza.surf && !h.noChao;
    h.vy += GRAV * dt * (h.jato ? 0.35 : (surfAr ? SURF_GRAV : 1));
    if (h.vy > 1500) h.vy = 1500;
    h.x += h.vx * dt; h.y += h.vy * dt;
    h.x = clamp(h.x, 40, MUNDO - 40);
    if (h.y < TETO) { h.y = TETO; h.vy = Math.max(0, h.vy); }
    h.noChao = false;
    if (h.y >= 0) { h.y = 0; h.vy = 0; h.noChao = true; h.carroApoio = null; h.apoioP = null; }
    else if (h.vy >= 0) {
      // quem já estava em cima de uma coisa a flutuar não se descola quando ela desce um bocadinho
      const a = apoioSob(h.x, y0, h.y, estava ? 8 : 0);
      if (a) { h.y = a.y; h.vy = 0; h.noChao = true; h.carroApoio = a.car; h.apoioP = a.p; }
    }
    if (!h.noChao) h.apoioP = null;
    if (h.noChao) {
      h.saltos = 0;
      if (h.pisao) { h.pisao = false; smash(); }
    }
    if (h.desliza) {
      const sl = h.desliza;
      if (!h.noChao) { if (!sl.surf) acabaDesliza(); }    // saiu da ponta: no surf continua pelo ar
      else {
        // o surf aterrou noutra coisa a flutuar: ganha mais um bocadinho de surf (no máximo duas
        // vezes, senão ia de telhado em telhado pela cidade fora sem se poder parar)
        if (sl.surf && !estava && emCimaDeFlutuante() && (sl.reforcos || 0) < 2) {
          sl.t = Math.min(sl.t, sl.dur * 0.35); sl.reforcos = (sl.reforcos || 0) + 1;
        }
        deslizaAcerta();
      }
    }
    h.fase += Math.abs(h.vx) * dt * 0.045;
  }

  function updateHeroi(dt) {
    const h = heroi, d = defHeroi(), I = G.input;
    if (descanso) {                    // a dormir na nossa cama até os corações voltarem
      h.desliza = null; h.deslizaFila = 0;
      descanso.t += dt;
      if (descanso.t > 2.5 && !descanso.cheio) {
        descanso.cheio = true; vidas = MAX_VIDAS; sfx('tada');
        G.banner('🐓 Já descansei! Vamos! ❤️', 2200);
        fala('Já descansei! Vamos!');
      }
      if (descanso.t > 3.4) {
        descanso = null;
        // acorda e levanta-se ao lado da cama
        h.x = CAMA_X - 90; h.y = camaY(); h.vx = 0; h.vy = 0; h.noChao = true; h.dir = -1;
        h.invul = Math.max(h.invul, 1);
      }
      return;
    }
    h.cd = Math.max(0, h.cd - dt);
    h.invul = Math.max(0, h.invul - dt);
    h.braco = Math.max(0, h.braco - dt * 4);
    h.trocaT = Math.max(0, h.trocaT - dt);
    h.garraT = Math.max(0, (h.garraT || 0) - dt);
    h.deslizaCd = Math.max(0, h.deslizaCd - dt);
    h.escudoT = Math.max(0, (h.escudoT || 0) - dt);
    h.portalT = Math.max(0, (h.portalT || 0) - dt);
    if (h.desliza && (h.desmonta || h.conduz || h.balanco)) acabaDesliza();
    if (h.desmonta) {
      const dm = h.desmonta;
      dm.t += dt;
      for (const n in dm.partes) {
        const p = dm.partes[n];
        if (dm.t < 0.9) {
          p.vy += 520 * dt; p.dx += p.vx * dt; p.dy += p.vy * dt; p.r += p.vr * dt;
          if (p.dy > 18) { p.dy = 18; p.vy *= -0.4; p.vx *= 0.7; }
        } else {                                   // volta tudo ao sítio
          const k = Math.min(1, (dm.t - 0.9) / 0.45);
          p.dx *= 1 - k; p.dy *= 1 - k; p.r *= 1 - k;
        }
      }
      if (dm.t > 0.9 && !dm.som) { dm.som = true; sfx('monta'); }
      if (dm.t >= 1.4) { h.desmonta = null; h.invul = 1.8; }
      return;
    }
    // o 🚪 (ou a seta para baixo, ou tocar na coisa): o carro de corrida, a porta do
    // restaurante e a nossa cama; a porta do restaurante só ganha mesmo à frente dela
    const porta = I.justPressed('door') || I.justPressed('down');
    let toque = null;
    if (!porta && I.tap) {
      const sc = escala(), cp = chaoPx();
      const tocou = function (wx, wy, rx, ry) {
        return Math.abs(I.tap.x - (wx - cam.x) * sc) < rx * sc && Math.abs(I.tap.y - (cp + (wy - cam.y) * sc)) < ry * sc;
      };
      if (pertoDaPortaRest() && tocou(PORTA_REST_X, -64 + offK('rest'), 50, 70)) toque = 'rest';
      else if (pertoDaCama() && tocou(CAMA_X, camaY() - 30, 90, 50)) toque = 'cama';
      else if ((h.conduz || pertoDoCarro()) && tocou(corrida.x, corrida.y - 40, 100, 60)) toque = 'carro';
    }
    if (porta || toque) {
      if (h.conduz) { if (corrida.noChao) saiDoCarro(); }
      else if (toque ? toque === 'rest' : pertoDaPortaRest()) { I.tap = null; entraRestaurante(); return; }
      else if (toque ? toque === 'cama' : pertoDaCama()) { I.tap = null; deitaNaCama(false); return; }
      else if (pertoDoCarro()) entraNoCarro();
    }
    if (h.conduz) { h.puxar = null; conduz(dt); }
    else if (h.balanco) balanca(dt);
    else andaAPe(dt);

    // encostar num vilão algemado = pegar nele e levá-lo ao colo
    if (!h.carrega) {
      for (const v of viloes) {
        if (v.estado !== 'algemado' || v.arco) continue;
        // de carro apanha-se de mais longe: ele salta lá para dentro, para o banco de trás
        if (Math.abs(v.x - h.x) < (h.conduz ? 110 : 46) && Math.abs(v.y - h.y) < (h.conduz ? 120 : 70)) {
          h.carrega = v; v.estado = 'levado';
          if (v.carro) { v.carro.alvo = null; v.carro.estado = 'volta'; v.carro = null; }
          sfx('hop');
          G.banner(h.conduz ? '🏎️ Depressa, à prisão!' : '🔒 Leva-o à prisão!', 1800);
          break;
        }
      }
    }
    // à porta da prisão: com a prisão a flutuar também conta cá de baixo (a escadinha de
    // magia leva-o lá para cima) e no chão dela, lá no ar
    const pxh = prisaoPerto(h.x), opx = offPrisao(pxh);
    if (h.carrega && Math.abs(h.x - pxh) < 120 && h.y > opx - 60) {
      const v = h.carrega; h.carrega = null;
      prende(v, true, pxh);
      faisca(pxh, -60 + opx, '#ffd166', 20);
      if (opx) faisca(pxh, -60 + opx, '#52b788', 12, 220);
    }

    // apanhar pinos
    for (let i = pinos.length - 1; i >= 0; i--) {
      const p = pinos[i], py = pinoY(p);
      if (Math.abs(p.x - h.x) < 40 && py > h.y - altura(d) - 10 && py < h.y + 16) {
        contaPinos += p.v;
        pinos.splice(i, 1);
        sfx(p.v > 1 ? 'star' : 'pop');
      }
    }
    // apanhar corações
    for (let i = coracoes.length - 1; i >= 0; i--) {
      const cr = coracoes[i];
      if (Math.abs(cr.x - h.x) < 48 && cr.y > h.y - altura(d) - 20 && cr.y < h.y + 24) {
        ganhaVida(1);
        faisca(cr.x, cr.y, '#ff5d8f', 10, 180);
        coracoes.splice(i, 1);
      }
    }
    // rebentar balões só por lhes tocar
    for (let i = baloes.length - 1; i >= 0; i--) {
      const b = baloes[i];
      if (Math.hypot(b.x - h.x, (b.y + Math.sin(b.ph) * 12) - (h.y - altura(d) * 0.6)) < 46) rebentaBalao(i);
    }
    // comer no restaurante: cada coisa dá um coração
    const oRest = offK('rest');        // o balcão pode estar a flutuar: come-se lá em cima
    for (const cm of comidas) {
      if (!cm.pronto || Math.abs(cm.x - h.x) > 54 || h.y < oRest - 150 || h.y > oRest + 30) continue;
      cm.pronto = false; cm.t = 0;
      ganhaVida(1);
      sfx('nham');
      fala('Que bom! Nham nham!');
      faisca(cm.x, -108 + oRest, '#ffd166', 12, 180);
      G.banner('🍔 Nham nham! ❤️', 1600);
    }
  }

  /* ---------- vilões ---------- */
  function updateViloes(dt) {
    const h = heroi;
    const vel = 150 + 18 * Math.min(6, ronda - 1);
    for (const v of viloes) {
      v.hitT = Math.max(0, v.hitT - dt);
      v.feitico = Math.max(0, (v.feitico || 0) - dt);
      if (v.estado === 'preso' || v.estado === 'carro' || v.estado === 'levado') continue;
      if (v.estado === 'algemado') {
        v.t += dt;
        if (v.arco) {                  // a saltar para dentro do carro da polícia (que pode ir a flutuar)
          v.arco.t += dt;
          const k = Math.min(1, v.arco.t / 0.5);
          v.x = v.arco.x0 + (v.arco.car.x - v.arco.x0) * k;
          v.y = v.arco.y0 * (1 - k) + (-60 + (v.arco.car.voa || 0)) * k - Math.sin(k * Math.PI) * 90;
          if (k >= 1) { v.estado = 'carro'; v.arco = null; v.arcoCar.preso = v; v.arcoCar.estado = 'volta'; v.arcoCar.t = 0; }
          continue;
        }
        if (!v.noChao) {
          const y0 = v.y;
          v.vy += GRAV * dt; v.y += v.vy * dt;
          if (v.y >= 0) { v.y = 0; v.vy = 0; v.noChao = true; }
          else if (v.vy >= 0) { const p = plataformaSob(v.x, y0, v.y); if (p) { v.y = platY(p); v.vy = 0; v.noChao = true; } }
        } else segueChao(v);
        continue;
      }
      // livre
      const dx = h.x - v.x, perto = Math.abs(dx) < 380 && !h.desmonta;
      const ve = v.veiculo;
      if (ve) ve.hitT = Math.max(0, ve.hitT - dt);
      if (v.tombo > 0) {               // caiu com o deslize: fica deitado, tonto, e depois levanta-se
        v.tombo -= dt;
        v.vx *= Math.max(0, 1 - dt * 5);
        v.x = clamp(v.x + v.vx * dt, 40, MUNDO - 40);
        v.tiroCd = Math.max(v.tiroCd, 0.8);           // a ver estrelas ninguém atira
        v.atira = 0;
        continue;
      }
      const vv = ve ? vel * 1.7 : vel;                              // de carro vão mais depressa
      v.mudaT -= dt;
      if (v.mudaT <= 0) { v.dir = Math.random() < 0.5 ? -1 : 1; v.mudaT = rnd(1.5, 3.5); }
      let alvoVx = v.dir * vv * 0.7;
      if (perto) alvoVx = (dx > 0 ? -1 : 1) * vv * 1.2;             // foge do herói
      if (v.teia > 0) { v.teia -= dt; alvoVx *= 0.35; }
      if (v.x < 150) alvoVx = Math.abs(alvoVx);
      if (v.x > MUNDO - 150) alvoVx = -Math.abs(alvoVx);
      // ninguém se esconde dentro da prisão
      const pxv = prisaoPerto(v.x);
      if (Math.abs(v.x - pxv) < 260 && !v.def.voa) alvoVx = (v.x < pxv ? -1 : 1) * vv;
      v.vx += (alvoVx - v.vx) * Math.min(1, dt * (ve ? 2.5 : 4));
      v.x += v.vx * dt;
      if (Math.abs(v.vx) > 10) v.dirV = v.vx > 0 ? 1 : -1;
      v.fase += Math.abs(v.vx) * dt * 0.05;
      if (v.def.voa) {
        v.y = v.voaBase + Math.sin(tempo * 1.7 + v.x * 0.003) * 50;
      } else {
        const y0 = v.y;
        v.saltoT -= dt;
        if (ve) v.saltoT = Math.max(v.saltoT, 0.5);                // de carro não se salta para as plataformas
        if (v.noChao && v.saltoT <= 0) { v.vy = -rnd(620, 820); v.noChao = false; v.saltoT = rnd(2, 4.5); }
        if (!v.noChao) {
          v.vy += GRAV * dt; v.y += v.vy * dt;
          if (v.y >= 0) { v.y = 0; v.vy = 0; v.noChao = true; }
          else if (v.vy >= 0 && !ve) { const p = plataformaSob(v.x, y0, v.y); if (p) { v.y = platY(p); v.vy = 0; v.noChao = true; } }
        } else segueChao(v);         // vai com a plataforma (a flutuar) ou cai da ponta dela
      }
      // atirar ao herói (só quando se vê no ecrã, e devagar)
      v.tiroCd -= dt;
      const noEcra = Math.abs(v.x - (cam.x + vistaW() / 2)) < vistaW() / 2 + 20;
      if (v.tiroCd <= 0 && noEcra && Math.abs(dx) < 640 && !h.desmonta && !vitoria && ve) {
        // de carro dá PISTOLADAS: balinhas rápidas e direitinhas, de duas em duas
        const ox = v.x + (dx > 0 ? 1 : -1) * 30, oy = v.y - 70 * (ve.def.grande || 1);
        const tx = h.x, ty = h.y - (h.conduz ? 40 : altura(defHeroi()) * 0.5);
        const n = Math.hypot(tx - ox, ty - oy) || 1;
        const sp = 380 + 15 * Math.min(6, ronda - 1);
        for (let k = 0; k < 2; k++) {
          setTimeoutJogo(k * 0.22, function () {
            if (v.estado !== 'livre' || !v.veiculo) return;
            tirosMaus.push({ tipo: 'bala', cor: '#ffd166', x: v.x + (dx > 0 ? 1 : -1) * 30, y: oy, vx: (tx - ox) / n * sp, vy: (ty - oy) / n * sp, vida: 2.4, rot: 0 });
            sfx('pew');
          });
        }
        v.dirV = dx > 0 ? 1 : -1; v.atira = 0.6;
        v.tiroCd = rnd(3.0, 4.6) / (1 + 0.08 * Math.min(6, ronda - 1));
      } else if (v.tiroCd <= 0 && noEcra && Math.abs(dx) < 640 && !h.desmonta && !vitoria) {
        const ox = v.x, oy = v.y - altura(v.def) * 0.6;
        const tx = h.x, ty = h.y - altura(defHeroi()) * 0.5;
        const n = Math.hypot(tx - ox, ty - oy) || 1;
        const sp = (v.def.tiro === 'laser' ? 330 : 230) + 15 * Math.min(6, ronda - 1);
        tirosMaus.push({ tipo: v.def.tiro, cor: v.def.cor, x: ox, y: oy, vx: (tx - ox) / n * sp, vy: (ty - oy) / n * sp, vida: 3.2, rot: 0 });
        v.dirV = dx > 0 ? 1 : -1; v.atira = 0.4;
        v.tiroCd = rnd(2.6, 4.2) / (1 + 0.08 * Math.min(6, ronda - 1));
        sfx(v.def.tiro === 'laser' ? 'zap' : 'poof');
      }
      v.atira = Math.max(0, (v.atira || 0) - dt);
    }
  }

  /* ---------- tiros ---------- */
  function updateTiros(dt) {
    const h = heroi;
    for (let i = tiros.length - 1; i >= 0; i--) {
      const t = tiros[i];
      t.vida -= dt;
      if (t.tipo === 'escudo') {
        t.t += dt;
        if (t.t > t.ida) {             // volta para a mão do Capitão
          const ax = h.x - t.x, ay = (h.y - 50) - t.y, n = Math.hypot(ax, ay) || 1;
          t.vx = ax / n * 900; t.vy = ay / n * 900;
          if (n < 40 || t.vida <= 0 || defHeroi().poder !== 'escudo') { tiros.splice(i, 1); continue; }
        }
        const ex0 = t.x;
        t.x += t.vx * dt; t.y += t.vy * dt;
        if (campo && !t.passou && t.y > campoTopo() && passaRisco(ex0, t.x)) { t.passou = true; faisca(campo.x, t.y, '#bde0fe', 5, 140); }
        for (const v of inimigos()) {
          if (!atacavel(v) || t.acertou.indexOf(v) >= 0) continue;
          if (tocaAlvo(v, t.x, t.y, 44)) {
            t.acertou.push(v); acerta(v, t.vx > 0 ? 1 : -1); sfx('escudo');
          }
        }
        continue;
      }
      // mira assistida: curva um bocadinho para o alvo
      if (t.alvo && t.alvo.estado === 'livre') {
        const ax = t.alvo.x - t.x, ay = centroY(t.alvo) - t.y, n = Math.hypot(ax, ay) || 1;
        const sp = Math.hypot(t.vx, t.vy);
        t.vx += (ax / n * sp - t.vx) * Math.min(1, dt * 6);
        t.vy += (ay / n * sp - t.vy) * Math.min(1, dt * 6);
      }
      const bx0 = t.x;
      t.x += t.vx * dt; t.y += t.vy * dt;
      if (t.tipo === 'escudinho' || t.tipo === 'seta' || t.tipo === 'magia') t.t += dt;
      // os tiros dos heróis atravessam o campo de força (só fazem um brilhozinho)
      if (campo && !t.passou && t.y > campoTopo() && passaRisco(bx0, t.x)) { t.passou = true; faisca(campo.x, t.y, '#bde0fe', 5, 140); }
      let bateu = false;
      for (const v of inimigos()) {
        if (!atacavel(v)) continue;
        if (tocaAlvo(v, t.x, t.y, 40)) {
          acerta(v, t.vx > 0 ? 1 : -1);
          if (t.tipo === 'teia') v.teia = 2.2;
          if (t.tipo === 'magia') faisca(t.x, t.y, '#ff9f1c', 10, 220);
          if (t.tipo === 'seta') {         // a seta do Gavião: bem puxada, vale por duas
            if (t.forte && atacavel(v)) acerta(v, t.vx > 0 ? 1 : -1);
            faisca(t.x, t.y, t.forte ? '#ffd166' : '#c77dff', t.forte ? 12 : 6, 200);
          }
          bateu = true; break;
        }
      }
      if (bateu || t.vida <= 0 || t.y > 10) tiros.splice(i, 1);
    }
    for (let i = tirosMaus.length - 1; i >= 0; i--) {
      const t = tirosMaus[i];
      t.vida -= dt; t.rot += dt * 6;
      if (t.tipo === 'abobora') t.vy += 260 * dt;
      const mx0 = t.x;
      t.x += t.vx * dt; t.y += t.vy * dt;
      // já fez ricochete no escudo do Doutor Estranho: vai-se embora e não acerta em ninguém
      if (t.ricochete) {
        t.vy += 500 * dt;
        if (t.vida <= 0 || t.y > 20) tirosMaus.splice(i, 1);
        continue;
      }
      // ninguém apanha o Doutor Estranho: os tiros fazem PING no escudo de magia e voltam para trás
      if (defHeroi().intocavel && !h.desmonta) {
        const ex = h.conduz ? corrida.x : h.x;
        const ey = h.conduz ? corrida.y - 40 : h.y - altura(defHeroi()) * (h.desliza ? 0.2 : 0.5);
        const dx = t.x - ex, dy = t.y - ey, dist = Math.hypot(dx, dy * 0.8);
        if (dist < 62) {
          const sp = Math.max(260, Math.hypot(t.vx, t.vy)) * 0.9, n = dist || 1;
          t.vx = dx / n * sp; t.vy = dy / n * sp - 220;
          t.ricochete = true; t.vida = Math.min(t.vida, 0.8);
          escudoPing(t.x, t.y, t.cor);
          continue;
        }
      }
      // o campo de força: os tiros dos maus não passam o risco
      if (campo && t.y > campoTopo() && t.y < 14 && passaRisco(mx0, t.x)) {
        faisca(campo.x, t.y, '#8fd8ff', 9, 220);
        faisca(campo.x, t.y, t.cor, 4, 160);
        campo.bates.push({ y: t.y, t: 0 });
        sfx('escudo');
        tirosMaus.splice(i, 1);
        continue;
      }
      const hy = h.y - altura(defHeroi()) * 0.5;
      // a deslizar vai rente ao chão: só conta a parte de baixo, e os tiros passam-lhe por cima
      const meiaA = altura(defHeroi()) * (h.desliza ? DESLIZA_ALTO / 2 : 0.5);
      const centroA = h.desliza ? h.y - meiaA : hy;
      if (h.conduz) {                  // de carro, o alvo é o carro todo
        if (h.invul <= 0 && !vitoria && Math.abs(t.x - corrida.x) < CORRIDA_W / 2 && t.y > corrida.y - 78 && t.y < corrida.y + 4) {
          tirosMaus.splice(i, 1);
          bateNoCarro(t);
          continue;
        }
      } else if (!h.desmonta && h.invul <= 0 && Math.abs(t.x - h.x) < 22 * (defHeroi().grande || 1) + 10 &&
          Math.abs(t.y - centroA) < meiaA) {
        faisca(t.x, t.y, t.cor, 10);
        tirosMaus.splice(i, 1);
        desmonta();
        continue;
      }
      // só o ESCUDO do Capitão América defende: o que vai a voar e o que está no braço
      // (este último só pela frente). Os outros poderes não desfazem os tiros, senão
      // quem carrega sempre no ⚡ nunca era apanhado.
      let desfeito = false;
      for (const s of tiros) {
        if (s.tipo === 'escudo' && Math.hypot(s.x - t.x, s.y - t.y) < 34) { desfeito = true; break; }
      }
      if (!desfeito && defHeroi().poder === 'escudo' && !h.desmonta && !h.conduz && !tiros.some(function (s) { return s.tipo === 'escudo'; }) &&
          (t.x - h.x) * h.dir > 8 && Math.abs(t.x - h.x) < 46 && Math.abs(t.y - hy) < 40) {
        desfeito = true; sfx('escudo');
      }
      if (desfeito) { faisca(t.x, t.y, t.cor, 6); tirosMaus.splice(i, 1); continue; }
      if (t.vida <= 0 || t.y > 20) {
        if (t.y > 20) faisca(t.x, 0, t.cor, 5);
        tirosMaus.splice(i, 1);
      }
    }
  }

  /* ---------- polícia ---------- */
  function updateCarros(dt) {
    for (let i = carros.length - 1; i >= 0; i--) {
      const car = carros[i];
      car.t += dt;
      if (car.estado === 'vai') {
        const v = car.alvo;
        if (!v || v.estado !== 'algemado') { car.estado = 'volta'; car.alvo = null; continue; }
        const dx = v.x - car.x;
        car.dir = dx > 0 ? 1 : -1;
        car.x += car.dir * Math.min(Math.abs(dx), 560 * dt);
        // chegou ao pé dele (se estiver numa plataforma, ele salta cá para baixo)
        if (Math.abs(dx) < 70 && v.noChao) {
          car.estado = 'espera'; car.t = 0;
          v.arco = { t: 0, x0: v.x, y0: v.y, car: car }; v.arcoCar = car;
          sfx('hop');
        }
      } else if (car.estado === 'espera') {
        if (car.t > 2.5 && !car.preso) { car.estado = 'volta'; }
      } else if (car.estado === 'volta') {
        const dx = car.px - car.x;
        car.dir = dx > 0 ? 1 : -1;
        car.x += car.dir * Math.min(Math.abs(dx), 520 * dt);
        if (Math.abs(dx) < 4) {
          if (car.preso) {
            const op = offPrisao(car.px);
            prende(car.preso, false, car.px); car.preso = null; faisca(car.px, -60 + op, '#ffd166', 16);
            if (op) faisca(car.px, -60 + op, '#52b788', 12, 220);
          }
          carros.splice(i, 1);
          continue;
        }
      }
      // com a prisão a flutuar, o carro da polícia sobe com a magia verde até à porta dela
      const op = offPrisao(car.px);
      car.voa = op ? op * clamp(1 - Math.abs(car.x - car.px) / 300, 0, 1) : 0;
    }
  }

  /* ---------- update ---------- */
  S.update = function (dt) {
    // dentro do restaurante o mundo lá fora fica parado (ninguém ataca, nada de tiros)
    if (dentro) { heroi.desliza = null; heroi.deslizaFila = 0; updateDentro(dt); return; }
    tempo += dt;
    for (let i = agenda.length - 1; i >= 0; i--) {
      if (agenda[i].t <= tempo) { const f = agenda[i].fn; agenda.splice(i, 1); f(); }
    }
    updateFlutua(dt);                  // antes de tudo: quem está em cima das coisas vai com elas
    const I = G.input;
    if (I.justPressed('horn')) trocaHeroi((hi + 1) % HEROIS.length);
    if (I.justPressed('chama')) chamaVingadores();
    // o 🛡️ é o campo de força; com o Doutor Estranho é o 🌀 do portal (a ele ninguém o apanha)
    if (I.justPressed('campo')) { if (defHeroi().poder === 'magia') portalBotao(); else ligaCampo(); }
    // o sinal do SIM / NÃO: tocar num dos dois (o toque não serve para mais nada)
    if (I.tap && chamada && chamada.t >= CHAMA_BRACO) {
      const pl = placa();
      if (Math.hypot(I.tap.x - pl.sim.x, I.tap.y - pl.sim.y) < pl.r + 10) { respondeChamada(true); I.tap = null; }
      else if (Math.hypot(I.tap.x - pl.nao.x, I.tap.y - pl.nao.y) < pl.r + 10) { respondeChamada(false); I.tap = null; }
    }
    if (I.tap) {
      const q = caraRect();
      for (let k = 0; k < HEROIS.length; k++) {
        if (Math.hypot(I.tap.x - q.x(k), I.tap.y - q.yk(k)) < q.r + 6) { trocaHeroi(k); break; }
      }
    }
    if (I.justPressed('debug9')) desmonta();

    updateHeroi(dt);
    if (dentro) return;                // acabou de entrar no restaurante
    updatePortal(dt);
    sincEstranho();
    updateEquipa(dt);
    updateCampo(dt);
    if (!heroi.conduz && (Math.abs(corrida.vx) > 1 || !corrida.noChao)) {   // deixado a andar: trava sozinho
      corrida.vx *= Math.max(0, 1 - dt * 3);
      corrida.vy += GRAV * dt; corrida.y = Math.min(0, corrida.y + corrida.vy * dt);
      if (corrida.y >= 0) { corrida.vy = 0; corrida.noChao = true; }
      corrida.x = clamp(corrida.x + corrida.vx * dt, 100, MUNDO - 100);
      corrida.roda += corrida.vx * dt / 17;
    }
    if (!heroi.conduz) { corrida.fogo = 0; corrida.bate = Math.max(0, corrida.bate - dt); }
    if (!vitoria) updateViloes(dt);
    updateTiros(dt);
    updateCarros(dt);
    updateTransito(dt);
    updateBaloes(dt);
    updateComidas(dt);
    updateCoracoes(dt);
    updateLadroes(dt);
    updateCivis(dt);
    updateCasas(dt);

    // pinos soltos a saltar
    for (let i = pinos.length - 1; i >= 0; i--) {
      const p = pinos[i];
      if (p.fixo) continue;
      p.vida -= dt;
      const y0 = p.y;
      p.vy += GRAV * 0.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.99;
      if (p.y >= -10) { p.y = -10; p.vy *= -0.45; p.vx *= 0.8; }
      else if (p.vy > 0) { const pl = plataformaSob(p.x, y0 + 10, p.y + 10); if (pl) { p.y = platY(pl) - 10; p.vy *= -0.45; } }
      if (p.vida <= 0) pinos.splice(i, 1);
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.t > f.vida) fx.splice(i, 1);
    }
    for (let i = raios.length - 1; i >= 0; i--) { raios[i].t += dt; if (raios[i].t > 0.28) raios.splice(i, 1); }
    for (let i = ondas.length - 1; i >= 0; i--) { ondas[i].t += dt; if (ondas[i].t > 0.5) ondas.splice(i, 1); }
    for (let i = arranhoes.length - 1; i >= 0; i--) { arranhoes[i].t += dt; if (arranhoes[i].t > 0.4) arranhoes.splice(i, 1); }
    for (let i = poeira.length - 1; i >= 0; i--) {
      const p = poeira[i];
      p.t += dt; p.x += p.vx * dt; p.vx *= Math.max(0, 1 - dt * 4); p.y -= 18 * dt;
      if (p.t > p.vida) poeira.splice(i, 1);
    }

    if (vitoria) {
      vitoria.t += dt;
      if (vitoria.t > 1 && Math.random() < dt * 8) faisca(ultimaPx + rnd(-300, 300), rnd(-420, -200), ['#e63946', '#ffd166', '#4cc9f0', '#8ac926'][Math.floor(rnd(0, 4))], 12, 360);
      if (vitoria.t > 6.5) {
        vitoria = null;
        ronda++;
        novaRonda();
        fala('Os vilões fugiram pelo túnel! Apanha-os outra vez!');
        G.banner('😱 Fugiram pelo túnel! Ronda ' + ronda, 2600);
      }
    }

    // câmara
    const sc = escala(), vw = vistaW();
    // de carro de corrida a câmara olha mais para a frente e segue mais depressa
    const frente = heroi.conduz ? 0.22 * clamp(Math.abs(corrida.vx) / 500, 0.5, 1) : 0.12;
    const alvoX = clamp(heroi.x - vw / 2 + heroi.dir * vw * frente, 0, MUNDO - vw);
    cam.x += (alvoX - cam.x) * Math.min(1, dt * (heroi.conduz ? 6 : 4));
    // o 🚪 só aparece quando dá para entrar ou sair do carro, ou à porta do restaurante;
    // ao pé da nossa cama passa a ser o 😴
    const cama = pertoDaCama();
    mostraPorta(heroi.conduz || pertoDoCarro() || pertoDaPortaRest() || cama, cama ? '😴' : '🚪');
    // em cima, a câmara sobe para o herói ficar sempre à vista (nunca desce abaixo do chão)
    const querY = Math.min(0, heroi.y + (chaoPx() - G.H * 0.42) / sc);
    cam.y += (querY - cam.y) * Math.min(1, dt * 3);
  };

  /* =====================================================================
     DESENHO
     ===================================================================== */
  function fundo(c, t) {
    const W = G.W, H = G.H, sc = escala(), cp = chaoPx();
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#79c4ff'); g.addColorStop(0.75, '#d8f0ff'); g.addColorStop(1, '#f1f9ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const chaoEcra = cp - cam.y * sc;
    // nuvens
    for (let i = 0; i < 6; i++) {
      const x = ((i * 530 - cam.x * 0.1 + t * 8) % (W + 400) + W + 400) % (W + 400) - 200;
      G.gfx.cloud(c, x, 70 + (i % 3) * 50, 30 + (i % 2) * 14, 0.85);
    }
    // cidade ao longe (paralaxe 0.25), com a Torre dos Vingadores
    c.save();
    const px = cam.x * 0.25;
    for (let i = -1; i < 30; i++) {
      const bx = i * 150 - (px % 150);
      const idx = i + Math.floor(px / 150);
      const hh = (110 + ((idx * 73) % 7) * 34) * sc;
      c.fillStyle = '#a9cbe6';
      c.fillRect(bx, chaoEcra - hh, 132, hh);
      c.fillStyle = 'rgba(255,255,255,.35)';
      for (let wy = chaoEcra - hh + 14; wy < chaoEcra - 20; wy += 26) for (let wx = bx + 14; wx < bx + 120; wx += 30) c.fillRect(wx, wy, 12, 12);
      if (idx % 13 === 4) {           // Torre dos Vingadores
        const tx = bx + 40, th = 330 * sc;
        c.fillStyle = '#8fb3d1';
        c.beginPath(); c.moveTo(tx, chaoEcra); c.lineTo(tx + 14, chaoEcra - th); c.lineTo(tx + 70, chaoEcra - th - 30);
        c.lineTo(tx + 76, chaoEcra); c.closePath(); c.fill();
        c.fillStyle = '#fff';
        c.font = 'bold ' + Math.round(26 * sc + 8) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('A', tx + 44, chaoEcra - th + 16);
      }
    }
    c.restore();
    // prédios de Lego mais perto (paralaxe 0.55)
    const p2 = cam.x * 0.55;
    const CORES_P = ['#f4a3a8', '#ffe08a', '#a3c9f4', '#b5e6b5', '#ffc38a'];
    for (let i = -1; i < 20; i++) {
      const idx = i + Math.floor(p2 / 260);
      const bx = i * 260 - (p2 % 260);
      const hh = (90 + ((idx * 37) % 5) * 30) * sc, bw = 200;
      const cor = CORES_P[((idx % 5) + 5) % 5];
      c.fillStyle = cor; c.fillRect(bx, chaoEcra - hh, bw, hh);
      c.fillStyle = sombra(cor, -0.1);
      const pin = 20;
      for (let k = 0; k < bw / pin; k++) rr(c, bx + k * pin + 4, chaoEcra - hh - 6, pin - 8, 7, 2), c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let wy = chaoEcra - hh + 16; wy < chaoEcra - 30; wy += 34) for (let wx = bx + 18; wx < bx + bw - 30; wx += 42) rr(c, wx, wy, 22, 20, 4), c.fill();
    }
    // chão: passeio e estrada de Lego
    c.fillStyle = '#b0b7c3'; c.fillRect(0, chaoEcra, W, 14 * sc + 4);
    c.fillStyle = '#6c757d'; c.fillRect(0, chaoEcra + 14 * sc + 4, W, H);
    c.fillStyle = '#c4cbd6';
    const pp = 24 * sc;
    for (let x = -((cam.x * sc) % pp); x < W; x += pp) rr(c, x + pp * 0.2, chaoEcra - 4, pp * 0.6, 5, 2), c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)';
    const dash = 120 * sc;
    for (let x = -((cam.x * sc) % dash); x < W; x += dash) c.fillRect(x, chaoEcra + 40 * sc + 10, dash * 0.5, 5);
  }

  function plataforma(c, p, t) {
    if (p.semDesenho || (p.soFlutua && !flutua)) return;
    const pin = 20, h = 26, y = platY(p);
    if (p.magia) {                     // a escadinha de magia verde da prisão: aparece com o feitiço
      const k = kFlutua(p.x);
      if (k <= 0) return;
      c.save(); c.globalAlpha = k;
      c.fillStyle = 'rgba(82,183,136,.3)'; rr(c, p.x - 8, y - 12, p.w + 16, h + 20, 10); c.fill();
      c.fillStyle = 'rgba(82,183,136,.85)'; rr(c, p.x, y, p.w, h * 0.7, 6); c.fill();
      c.fillStyle = 'rgba(183,239,197,.9)';
      for (let i = 0; i < Math.floor(p.w / pin); i++) { rr(c, p.x + i * pin + 4, y - 6, pin - 8, 8, 2); c.fill(); }
      G.gfx.star(c, p.x + p.w * (0.5 + Math.sin(t * 2 + p.y) * 0.4), y + 8, 4, '#fff', t * 3);
      c.restore();
      return;
    }
    c.fillStyle = sombra(p.cor, -0.08);
    for (let k = 0; k < Math.floor(p.w / pin); k++) { rr(c, p.x + k * pin + 4, y - 6, pin - 8, 8, 2); c.fill(); }
    c.fillStyle = p.cor; rr(c, p.x, y, p.w, h, 5); c.fill();
    c.fillStyle = sombra(p.cor, -0.22); c.fillRect(p.x + 3, y + h * 0.72, p.w - 6, h * 0.28);
    c.fillStyle = sombra(p.cor, 0.3); c.fillRect(p.x + 6, y + 5, 5, h * 0.4);
    // as plataformas soltas também flutuam: um brilhozinho verde por baixo
    if (p.off && !p.casa && !p.torre && !p.rest) {
      c.fillStyle = 'rgba(82,183,136,' + (0.25 + Math.sin(t * 3 + p.x) * 0.1) + ')';
      c.beginPath(); c.ellipse(p.x + p.w / 2, y + h + 6, p.w * 0.45, 6, 0, 0, TAU); c.fill();
    }
  }

  /* ---------- o que flutua: um contorno verde a brilhar, a base de Lego por baixo, faíscas
     a cair e uma sombra verde no chão (onde a coisa estava) ---------- */
  function flutuante(c, chave, x0, w, topo, t, fn) {
    const o = offK(chave);
    if (!o) { fn(); return; }
    const k = Math.min(1, -o / 40);
    // a sombra de magia no chão
    c.fillStyle = 'rgba(82,183,136,' + (0.28 * k) + ')';
    c.beginPath(); c.ellipse(x0 + w / 2, -2, w * 0.5, 12, 0, 0, TAU); c.fill();
    c.save(); c.translate(0, o);
    // o brilho por trás
    const pulsa = 0.5 + 0.5 * Math.sin(t * 2.5 + x0 * 0.01);
    c.strokeStyle = 'rgba(82,183,136,' + (0.18 + 0.12 * pulsa) * k + ')'; c.lineWidth = 16;
    rr(c, x0 - 8, topo - 8, w + 16, -topo + 22, 14); c.stroke();
    fn();
    // a base de Lego por baixo, o contorno verde e as faíscas a cair
    c.fillStyle = '#495057'; rr(c, x0 + 4, 0, w - 8, 12, 4); c.fill();
    c.fillStyle = 'rgba(82,183,136,' + (0.45 + 0.25 * pulsa) * k + ')';
    c.beginPath(); c.ellipse(x0 + w / 2, 16, w * 0.42, 7, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(149,213,178,' + (0.55 + 0.3 * pulsa) * k + ')'; c.lineWidth = 3;
    rr(c, x0 - 4, topo - 4, w + 8, -topo + 16, 12); c.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (t * 0.7 + i * 0.37 + x0 * 0.001) % 1;
      c.globalAlpha = k * (1 - a);
      G.gfx.star(c, x0 + w * ((i + 0.5) / 5) + Math.sin(t * 2 + i) * 10, 18 + a * 50, 5, '#b7efc5', t * 2 + i);
    }
    c.globalAlpha = 1;
    c.restore();
  }

  // a onda de magia verde do Loki
  function desenhaOndasVerdes(c) {
    for (const o of ondasVerdes) {
      const k = o.t / 1.4, r = 40 + o.t * (o.forte ? 1700 : 700);
      c.strokeStyle = 'rgba(82,183,136,' + (1 - k) * 0.8 + ')'; c.lineWidth = o.forte ? 22 : 12;
      c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(216,243,220,' + (1 - k) + ')'; c.lineWidth = 4; c.stroke();
    }
  }

  // o anel de faíscas do portal (x, y: os pés de quem entra)
  function anelPortal(c, x, y, k, t) {
    if (k <= 0) return;
    const rx = 46 * k, ry = 74 * k, cy = y - 76;
    c.save();
    c.fillStyle = 'rgba(60,20,90,.55)'; c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,190,90,.4)'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(x, cy, rx * (0.3 + i * 0.22), ry * (0.3 + i * 0.22), t * 2 + i, 0, Math.PI * 1.3); c.stroke();
    }
    c.strokeStyle = '#ff9f1c'; c.lineWidth = 7; c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, TAU); c.stroke();
    c.strokeStyle = '#ffe8a3'; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 16; i++) {
      const a = t * 5 + i * TAU / 16, sx = x + Math.cos(a) * (rx + 7), sy = cy + Math.sin(a) * (ry + 7);
      c.fillStyle = i % 2 ? '#ffd166' : '#ff6d00';
      c.beginPath(); c.arc(sx, sy, 2.8, 0, TAU); c.fill();
    }
    c.restore();
  }
  function desenhaPortal(c, t) {
    const P = portal;
    if (P.fase === 'aberto') anelPortal(c, P.x, P.y, Math.min(1, P.t / 0.35), t);
    else if (P.fase === 'fecha') anelPortal(c, P.x, P.y, 1 - P.t / 0.9, t);
    else {                             // a entrada a fechar e a saída de onde ele salta
      anelPortal(c, P.ex, P.ey, 1 - P.t / 0.9, t);
      anelPortal(c, P.x, P.y, P.t < 0.2 ? 1 : 1 - (P.t - 0.2) / 0.7, t);
    }
  }

  /* ---------- a cidade: estrada, Torre dos Vingadores e restaurante ---------- */
  function rua(c, t) {
    const de = cam.x - 300, ate = cam.x + vistaW() + 300;
    // passadeiras
    for (let x = Math.floor(de / 940) * 940; x < ate; x += 940) {
      c.fillStyle = 'rgba(255,255,255,.8)';
      for (let k = 0; k < 5; k++) c.fillRect(x + k * 28, 10, 17, 36);
    }
    // candeeiros e semáforos ao longo do passeio
    for (let x = Math.floor(de / 470) * 470; x < ate; x += 470) {
      const semaforo = Math.abs(x % 940) < 1;
      // com o feitiço do Loki os candeeiros e os semáforos também flutuam
      const oy = offLivre(x);
      if (oy) {
        c.fillStyle = 'rgba(82,183,136,.25)'; c.beginPath(); c.ellipse(x, -2, 22, 6, 0, 0, TAU); c.fill();
        c.save(); c.translate(0, oy);
        c.fillStyle = 'rgba(82,183,136,.6)'; c.beginPath(); c.ellipse(x, 2, 12, 4, 0, 0, TAU); c.fill();
      }
      lampiao(c, x, semaforo, t);
      if (oy) c.restore();
    }
  }
  function lampiao(c, x, semaforo, t) {     // um candeeiro ou um semáforo do passeio
    {
      c.fillStyle = '#6c757d';
      c.fillRect(x - 4, semaforo ? -150 : -190, 8, semaforo ? 150 : 190);
      if (semaforo) {
        c.fillStyle = '#343a40'; rr(c, x - 15, -204, 30, 60, 7); c.fill();
        const fase = Math.floor(t * 0.5 + x * 0.001) % 3;
        const cores = ['#e63946', '#ffd166', '#8ac926'];
        for (let k = 0; k < 3; k++) {
          c.fillStyle = fase === k ? cores[k] : 'rgba(255,255,255,.18)';
          c.beginPath(); c.arc(x, -192 - k * 17, 6.5, 0, TAU); c.fill();
        }
      } else {
        c.fillStyle = '#adb5bd';
        c.beginPath(); c.moveTo(x - 4, -190); c.quadraticCurveTo(x - 4, -206, x + 22, -206); c.lineTo(x + 22, -200);
        c.quadraticCurveTo(x + 2, -200, x + 2, -190); c.closePath(); c.fill();
        c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(x + 22, -196, 9, 6, 0, 0, TAU); c.fill();
      }
    }
  }

  function torre(c, t) {
    const x0 = TORRE_X - TORRE_W / 2, y0 = -TORRE_H;
    c.fillStyle = '#3f5c8a'; rr(c, x0, y0, TORRE_W, TORRE_H, 10); c.fill();
    c.fillStyle = '#54749f'; c.fillRect(x0 + 18, y0 + 12, 28, TORRE_H - 12);
    c.fillStyle = '#c9d6e8'; c.fillRect(x0 + TORRE_W - 26, y0 + 10, 14, TORRE_H - 10);
    c.fillStyle = 'rgba(190,230,255,.75)';
    for (let yy = y0 + 50; yy < -130; yy += 58) {
      for (let xx = x0 + 58; xx < x0 + TORRE_W - 44; xx += 52) { rr(c, xx, yy, 36, 34, 5); c.fill(); }
    }
    c.fillStyle = '#2f486e';
    for (let k = 0; k < TORRE_W / 26; k++) { rr(c, x0 + k * 26 + 5, y0 - 9, 18, 11, 3); c.fill(); }
    // porta da Torre
    c.fillStyle = '#4a6fa5'; rr(c, TORRE_X - 44, -116, 88, 116, 8); c.fill();
    c.fillStyle = '#bde0fe'; rr(c, TORRE_X - 34, -102, 28, 66, 4); c.fill(); rr(c, TORRE_X + 6, -102, 28, 66, 4); c.fill();
    // o "A" dos Vingadores
    const sy = y0 + 150;
    c.fillStyle = '#ffd166'; c.strokeStyle = '#b56b00'; c.lineWidth = 5;
    c.beginPath(); c.arc(TORRE_X, sy, 48, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#22223b';
    c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('A', TORRE_X, sy + 4);
  }

  // o que fica ACIMA do telhado (desenhado depois das plataformas)
  function torreTopo(c, t) {
    const y0 = -TORRE_H;
    c.fillStyle = '#8d99ae'; c.fillRect(TORRE_X + 96, y0 - 96, 9, 96);
    c.fillStyle = '#c1121f';                       // bandeira dos Vingadores
    const on = Math.sin(t * 3) * 6;
    c.beginPath(); c.moveTo(TORRE_X + 105, y0 - 96);
    c.quadraticCurveTo(TORRE_X + 140, y0 - 88 + on, TORRE_X + 172, y0 - 80);
    c.lineTo(TORRE_X + 172, y0 - 52); c.quadraticCurveTo(TORRE_X + 140, y0 - 60 + on, TORRE_X + 105, y0 - 52);
    c.closePath(); c.fill();
    c.fillStyle = '#ffd166';
    c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('A', TORRE_X + 138, y0 - 70);
    // antena com luz a piscar
    c.fillStyle = '#8d99ae'; c.fillRect(TORRE_X - 104, y0 - 74, 8, 74);
    c.fillStyle = Math.floor(t * 2) % 2 ? '#ff5d5d' : '#ffd6d6';
    c.beginPath(); c.arc(TORRE_X - 100, y0 - 80, 9, 0, TAU); c.fill();
  }

  function desenhaComida(c, tipo, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath(); c.ellipse(0, 20, 30, 8, 0, 0, TAU); c.fill();
    if (tipo === 'hamburguer') {
      c.fillStyle = '#e0a526'; c.beginPath(); c.arc(0, -4, 25, Math.PI, 0); c.fill();
      c.fillStyle = '#fff3b0';
      for (const sx of [-11, 0, 11]) { c.beginPath(); c.arc(sx, -15, 2.4, 0, TAU); c.fill(); }
      c.fillStyle = '#6ab04c'; rr(c, -26, -5, 52, 7, 3); c.fill();
      c.fillStyle = '#8b5a2b'; rr(c, -24, 1, 48, 10, 3); c.fill();
      c.fillStyle = '#e0a526'; rr(c, -25, 11, 50, 9, 4); c.fill();
    } else if (tipo === 'cachorro') {
      c.fillStyle = '#e8b56b'; rr(c, -27, -4, 54, 20, 9); c.fill();
      c.fillStyle = '#d1495b'; rr(c, -30, -12, 60, 13, 6); c.fill();
      c.strokeStyle = '#ffd166'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 4; i++) c.lineTo(-22 + i * 11, i % 2 ? -10 : -2);
      c.stroke();
    } else if (tipo === 'pizza') {
      c.fillStyle = '#d98e32'; c.beginPath(); c.ellipse(0, 12, 29, 10, 0, 0, TAU); c.fill();
      c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(0, 11, 24, 7.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffd166';
      for (const q of [[-12, 10], [4, 7], [14, 12], [-3, 14]]) { c.beginPath(); c.ellipse(q[0], q[1], 6, 2.6, 0, 0, TAU); c.fill(); }
      c.fillStyle = '#9d0208';
      for (const q of [[-5, 9], [10, 9], [-15, 13], [3, 15]]) { c.beginPath(); c.ellipse(q[0], q[1], 3.6, 1.8, 0, 0, TAU); c.fill(); }
    } else if (tipo === 'sopa') {
      c.fillStyle = '#4cc9f0';
      c.beginPath(); c.moveTo(-26, 2); c.quadraticCurveTo(-24, 22, 0, 22); c.quadraticCurveTo(24, 22, 26, 2); c.closePath(); c.fill();
      c.fillStyle = '#f4a261'; c.beginPath(); c.ellipse(0, 2, 26, 6, 0, 0, TAU); c.fill();
      c.fillStyle = '#8ac926'; c.beginPath(); c.arc(-8, 2, 2.6, 0, TAU); c.arc(7, 1, 2.2, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.6; c.lineCap = 'round';
      for (const sx of [-9, 0, 9]) {       // o vapor
        c.beginPath(); c.moveTo(sx, -4); c.quadraticCurveTo(sx - 5, -12, sx, -18); c.quadraticCurveTo(sx + 5, -24, sx, -30); c.stroke();
      }
    } else if (tipo === 'bolo') {
      c.fillStyle = '#fff1e6'; rr(c, -20, -12, 40, 30, 4); c.fill();
      c.fillStyle = '#ffafcc'; c.fillRect(-20, 1, 40, 5);
      c.fillStyle = '#ff6fb1'; rr(c, -22, -20, 44, 11, 5); c.fill();
      c.fillStyle = '#d00000'; c.beginPath(); c.arc(0, -24, 5.5, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-2, -26, 1.6, 0, TAU); c.fill();
    } else if (tipo === 'batatas') {
      c.fillStyle = '#ffd166';
      for (let i = 0; i < 6; i++) { c.save(); c.translate(-12 + i * 4.8, -2); c.rotate((i - 2.5) * 0.1); c.fillRect(-2.2, -20, 4.4, 22); c.restore(); }
      c.fillStyle = '#e63946';
      c.beginPath(); c.moveTo(-19, -4); c.lineTo(19, -4); c.lineTo(15, 18); c.lineTo(-15, 18); c.closePath(); c.fill();
      G.gfx.star(c, 0, 7, 6, '#ffd166', 0);
    } else {
      c.fillStyle = '#e8b56b';
      c.beginPath(); c.moveTo(-12, 2); c.lineTo(12, 2); c.lineTo(0, 26); c.closePath(); c.fill();
      c.fillStyle = '#ff9ec7'; c.beginPath(); c.arc(-6, -6, 12, 0, TAU); c.fill();
      c.fillStyle = '#fff6e5'; c.beginPath(); c.arc(7, -9, 11, 0, TAU); c.fill();
      c.fillStyle = '#ff4d6d'; c.beginPath(); c.arc(2, -22, 4.5, 0, TAU); c.fill();
    }
    c.restore();
  }

  function restaurante(c, t) {
    const x0 = REST_X - REST_W / 2, y0 = -REST_H;
    c.fillStyle = '#fff3e0'; rr(c, x0, y0, REST_W, REST_H, 8); c.fill();
    c.fillStyle = '#bde0fe';
    rr(c, x0 + 122, y0 + 74, 96, 80, 6); c.fill();
    rr(c, x0 + REST_W - 152, y0 + 74, 124, 80, 6); c.fill();
    for (let k = 0; k * 34 < REST_W; k++) {        // toldo às riscas
      c.fillStyle = k % 2 ? '#e63946' : '#f8f9fa';
      const a = x0 + k * 34, b = Math.min(x0 + (k + 1) * 34, x0 + REST_W);
      c.beginPath(); c.moveTo(a, y0 + 32); c.lineTo(b, y0 + 32); c.lineTo(b + 12, y0 + 66); c.lineTo(a + 12, y0 + 66); c.closePath(); c.fill();
    }
    // letreiro: um hambúrguer, porque ele ainda não lê
    c.fillStyle = '#22223b'; rr(c, REST_X - 86, y0 - 72, 172, 60, 14); c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 4; rr(c, REST_X - 86, y0 - 72, 172, 60, 14); c.stroke();
    desenhaComida(c, 'hamburguer', REST_X - 36, y0 - 46, 0.8);
    G.gfx.star(c, REST_X + 44, y0 - 42, 15, '#ffd166', t);
    // parede da cozinha, para o cozinheiro (de branco) não desaparecer na parede clara
    c.fillStyle = '#f0c793'; c.fillRect(x0 + REST_W - 210, -178, 176, 106);
    c.fillStyle = '#e0aa6e'; c.fillRect(x0 + REST_W - 210, -178, 176, 8);
    // o cozinheiro, a acenar (atrás do balcão)
    c.save(); c.translate(REST_X + 158, -46); c.scale(FIG * 0.95, FIG * 0.95);   // em cima de um degrau, para se ver por cima do balcão
    boneco(c, COZINHEIRO, { t: t, dir: -1, fase: 0, anda: false, braco: 0.5 + Math.sin(t * 5) * 0.4 });
    c.restore();
    // a PORTA para entrar (à esquerda do balcão), com uma luzinha quando se está à frente
    const px = PORTA_REST_X, aqui = pertoDaPortaRest();
    if (aqui) {
      c.fillStyle = 'rgba(255,209,102,' + (0.35 + Math.sin(t * 6) * 0.15) + ')';
      rr(c, px - 46, -138, 92, 138, 10); c.fill();
    }
    c.fillStyle = '#7f5539'; rr(c, px - 38, -130, 76, 130, 6); c.fill();
    c.fillStyle = '#a0522d'; rr(c, px - 31, -123, 62, 123, 4); c.fill();
    c.fillStyle = '#8d4520'; rr(c, px - 24, -54, 48, 44, 3); c.fill();
    c.fillStyle = '#ffe8a3'; c.beginPath(); c.arc(px, -90, 16, 0, TAU); c.fill();      // janelinha redonda com luz
    c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(px + 21, -62, 5, 0, TAU); c.fill();   // puxador
    c.fillStyle = '#6a994e'; rr(c, px - 40, -6, 80, 8, 3); c.fill();                    // tapete
    // balcão e a comida em cima
    c.fillStyle = '#e76f51'; rr(c, x0 + 110, -72, REST_W - 144, 72, 6); c.fill();
    c.fillStyle = '#c85a3c'; c.fillRect(x0 + 116, -30, REST_W - 156, 9);
    for (const cm of comidas) {
      if (cm.pronto) desenhaComida(c, cm.tipo, cm.x, -98, 1);
      else {
        c.globalAlpha = 0.4; c.fillStyle = '#fff';
        c.beginPath(); c.ellipse(cm.x, -78, 30, 8, 0, 0, TAU); c.fill();
        c.globalAlpha = 1;
      }
    }
  }

  /* ---------- as casas (abertas à frente, como um cenário de Lego) ---------- */
  function brilhante(c, b, t) {
    if (b.levado) return;
    const k = 1 + b.volta * 0.4;
    c.save();
    c.translate(b.x, b.y - 14 + Math.sin(t * 2 + b.x * 0.01) * 2);
    c.scale(k, k);
    c.fillStyle = b.cor;
    c.beginPath(); c.moveTo(0, -15); c.lineTo(13, -3); c.lineTo(0, 17); c.lineTo(-13, -3); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath(); c.moveTo(0, -15); c.lineTo(5, -3); c.lineTo(0, 3); c.lineTo(-5, -3); c.closePath(); c.fill();
    c.restore();
    G.gfx.star(c, b.x + 15, b.y - 28, 5 + Math.sin(t * 5 + b.x) * 1.6, '#fff8e1', t * 2);
  }

  // um cristal grande que brilha (os da casa dos heróis nunca saem do sítio)
  function cristal(c, q, t) {
    const b = 0.5 + Math.sin(t * 3 + q.x) * 0.5;
    c.save(); c.translate(q.x, q.y);
    c.fillStyle = 'rgba(255,255,255,' + (0.15 + b * 0.25) + ')';
    c.beginPath(); c.arc(0, -22, 30, 0, TAU); c.fill();
    const pedras = [[-12, 0.8, -0.3], [0, 1.15, 0], [12, 0.75, 0.3]];
    for (const p of pedras) {
      c.save(); c.translate(p[0], 0); c.rotate(p[2]); c.scale(p[1], p[1]);
      c.fillStyle = q.cor;
      c.beginPath(); c.moveTo(0, -40); c.lineTo(9, -26); c.lineTo(7, 0); c.lineTo(-7, 0); c.lineTo(-9, -26); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.beginPath(); c.moveTo(0, -40); c.lineTo(3, -26); c.lineTo(2, -4); c.lineTo(-3, -26); c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
    G.gfx.star(c, q.x + 14, q.y - 42, 4 + b * 3, '#fff', t * 2);
  }

  // a nossa cama, na Casa dos Heróis: cabeceira, almofada e o cobertor azul com estrela
  function cobertor(c, y) {
    c.fillStyle = '#1d3557'; rr(c, CAMA_X - 24, y, 90, 26, 7); c.fill();
    c.fillStyle = '#e63946'; c.fillRect(CAMA_X - 24, y + 4, 90, 5);
    G.gfx.star(c, CAMA_X + 28, y + 16, 8, '#ffd166', 0);
  }
  function nossaCama(c, t) {
    const x = CAMA_X, y = CAMA_Y;
    // mesinha de cabeceira (o cristal cor-de-rosa fica em cima dela)
    c.fillStyle = '#9c6644'; rr(c, x - 120, y - 28, 36, 28, 3); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x - 102, y - 14, 3, 0, TAU); c.fill();
    // cabeceira (alta) e os pés da cama
    c.fillStyle = '#e63946'; rr(c, x - 76, y - 76, 16, 76, 5); c.fill();
    c.fillStyle = '#c1121f'; rr(c, x - 80, y - 82, 24, 12, 5); c.fill();
    G.gfx.star(c, x - 68, y - 56, 7, '#ffd166', 0);
    c.fillStyle = '#e63946'; rr(c, x + 60, y - 46, 14, 46, 5); c.fill();
    c.fillStyle = '#c1121f'; rr(c, x + 57, y - 52, 20, 10, 5); c.fill();
    // estrado, colchão e almofada
    c.fillStyle = '#9c6644'; rr(c, x - 62, y - 16, 124, 10, 3); c.fill();
    c.fillRect(x - 58, y - 8, 7, 8); c.fillRect(x + 51, y - 8, 7, 8);
    c.fillStyle = '#f8f9fa'; rr(c, x - 62, y - 30, 124, 16, 5); c.fill();
    c.fillStyle = '#fff'; rr(c, x - 58, y - 42, 36, 16, 7); c.fill();
    c.strokeStyle = '#dee2e6'; c.lineWidth = 2; c.stroke();
    if (!(descanso && descanso.cama)) cobertor(c, y - 34);
    if (pertoDaCama()) {               // a cama "chama": dá para dormir aqui
      for (let k = 0; k < 2; k++) {
        const a = (t * 1.2 + k) % 2;
        c.globalAlpha = Math.max(0, 1 - a / 2);
        G.gfx.label(c, 'z', x - 30 + a * 16, y - 52 - a * 26, 16 + k * 5, '#4361ee', 'center');
      }
      c.globalAlpha = 1;
    }
  }

  function casa(c, ca, t) {
    const d = ca.def, x0 = ca.x0, W = CASA_W, H = CASA_ANDAR * 2;
    // parede de trás e o interior
    c.fillStyle = sombra(d.cor, -0.3); rr(c, x0 - 6, -H - 6, W + 12, H + 6, 8); c.fill();
    c.fillStyle = sombra(d.cor, 0.18); c.fillRect(x0 + 6, -H, W - 12, H);
    c.fillStyle = 'rgba(255,255,255,.3)';
    for (let k = 0; k * 34 < W - 30; k++) c.fillRect(x0 + 16 + k * 34, -H + 8, 13, CASA_ANDAR - 22);
    // chão de baixo, tapete e escada para cima
    c.fillStyle = '#b5835a'; c.fillRect(x0 + 6, -10, W - 12, 10);
    c.fillStyle = '#e07a5f'; rr(c, x0 + 46, -16, 130, 8, 3); c.fill();
    c.fillStyle = '#9c6644';
    for (let k = 0; k < 5; k++) c.fillRect(x0 + W - 82, -26 - k * 26, 62 - k * 8, 11);
    // sofá e candeeiro em baixo
    c.fillStyle = '#4361ee'; rr(c, x0 + 34, -66, 104, 52, 8); c.fill();
    c.fillStyle = '#5a78f0'; rr(c, x0 + 42, -74, 88, 22, 7); c.fill();
    c.fillStyle = '#ced4da'; c.fillRect(x0 + 152, -70, 5, 70);
    c.fillStyle = '#ffd166';
    c.beginPath(); c.moveTo(x0 + 136, -70); c.lineTo(x0 + 174, -70); c.lineTo(x0 + 166, -98); c.lineTo(x0 + 144, -98); c.closePath(); c.fill();
    // cama lá em cima (na casa dos heróis é a NOSSA cama, com cabeceira e cobertor)
    if (d.herois) nossaCama(c, t);
    else {
      c.fillStyle = '#f8f9fa'; rr(c, x0 + 150, -CASA_ANDAR - 44, 120, 44, 6); c.fill();
      c.fillStyle = '#ff6fb1'; rr(c, x0 + 150, -CASA_ANDAR - 30, 120, 30, 6); c.fill();
      c.fillStyle = '#f8f9fa'; rr(c, x0 + 156, -CASA_ANDAR - 40, 34, 20, 5); c.fill();
    }
    // prateleiras das coisas brilhantes
    for (const b of ca.brilhantes) {
      c.fillStyle = '#9c6644';
      c.fillRect(b.x - 26, b.y, 52, 7);
      brilhante(c, b, t);
    }
    // na casa dos heróis: cristais que nunca saem, e dois heróis em casa a descansar
    for (const q of ca.cristais) { c.fillStyle = '#9c6644'; c.fillRect(q.x - 30, q.y, 60, 7); cristal(c, q, t); }
    if (d.herois && !equipa) {
      const n = HEROIS.length, emCasa = [HEROIS[(hi + 1) % n], HEROIS[(hi + 2) % n]];
      emCasa.forEach(function (hd, k) {
        const mx = k === 0 ? x0 + 206 : x0 + 86, my = 0;   // lá em cima está a nossa cama
        c.save(); c.translate(mx, my); c.scale(FIG * 0.92, FIG * 0.92);
        boneco(c, hd, { t: t, dir: -1, fase: 0, anda: false, braco: 0.5 + Math.sin(t * 4 + k * 1.5) * 0.4 });
        c.restore();
      });
    }
    // quem lá mora
    for (const m of ca.moradores) {
      c.save(); c.translate(m.x, m.y); c.scale(FIG * 0.92, FIG * 0.92);
      const festa = ca.festa > 0;
      boneco(c, m.def, { t: t, dir: -1, fase: 0, anda: false,
        braco: festa ? 0 : 0.5 + Math.sin(t * 4 + m.fase) * 0.4, cima: festa });
      c.restore();
      if (festa) G.gfx.star(c, m.x + 18, m.y - 96, 7, '#ffd166', t * 3);
    }
    // porta
    c.fillStyle = '#9c6644'; rr(c, ca.x - 34, -118, 68, 118, 6); c.fill();
    c.fillStyle = '#7f5539'; rr(c, ca.x - 26, -108, 52, 98, 4); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(ca.x + 18, -58, 5, 0, TAU); c.fill();
    // janelas: vidro inteiro, partido, ou a brilhar quando o ladrão o põe outra vez
    for (const j of ca.janelas) {
      c.fillStyle = '#f8f9fa'; rr(c, j.x - 7, j.y - 7, j.w + 14, j.h + 14, 6); c.fill();
      if (!j.partido) {
        c.fillStyle = 'rgba(189,224,254,.8)'; rr(c, j.x, j.y, j.w, j.h, 3); c.fill();
        c.fillStyle = 'rgba(255,255,255,.6)';
        c.beginPath();
        c.moveTo(j.x + 8, j.y + j.h - 8); c.lineTo(j.x + j.w * 0.5, j.y + 8);
        c.lineTo(j.x + j.w * 0.72, j.y + 8); c.lineTo(j.x + 20, j.y + j.h - 8); c.fill();
      } else {
        c.fillStyle = 'rgba(189,224,254,.75)';
        c.beginPath(); c.moveTo(j.x, j.y); c.lineTo(j.x + 28, j.y); c.lineTo(j.x, j.y + 32); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(j.x + j.w, j.y + j.h); c.lineTo(j.x + j.w - 24, j.y + j.h); c.lineTo(j.x + j.w, j.y + j.h - 28); c.closePath(); c.fill();
      }
      c.strokeStyle = '#dee2e6'; c.lineWidth = 5; rr(c, j.x, j.y, j.w, j.h, 3); c.stroke();
      if (j.brilho > 0) {
        for (let k = 0; k < 4; k++) {
          const a = t * 4 + k * 1.6;
          G.gfx.star(c, j.x + j.w / 2 + Math.cos(a) * 36, j.y + j.h / 2 + Math.sin(a) * 28, 6 * j.brilho, '#fff', a);
        }
      }
    }
    if (d.herois) {   // a placa por cima da porta
      c.fillStyle = '#1d3557'; rr(c, ca.x - 150, -348, 210, 30, 8); c.fill();
      G.gfx.label(c, 'CASA DOS HERÓIS', ca.x - 45, -332, 17, '#ffd166', 'center', 'none');
    }
    // chaminé (o telhado é a plataforma, desenhada a seguir)
    c.fillStyle = sombra(d.telhado, -0.15);
    rr(c, x0 + W - 92, -H - 52, 46, 54, 4); c.fill();
    c.fillStyle = sombra(d.telhado, -0.35); rr(c, x0 + W - 98, -H - 60, 58, 14, 4); c.fill();
  }

  function fonte(c, x, t) {
    c.fillStyle = '#8d99ae'; rr(c, x - 116, -58, 232, 58, 12); c.fill();
    c.fillStyle = 'rgba(102,193,231,.9)'; rr(c, x - 102, -46, 204, 38, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)';
    for (let k = 0; k < 4; k++) {
      const ox = Math.sin(t * 1.6 + k) * 10;
      c.fillRect(x - 84 + k * 50 + ox, -40, 26, 4);
    }
    c.fillStyle = '#ced4da'; rr(c, x - 15, -116, 30, 64, 7); c.fill();
    c.fillStyle = '#adb5bd'; c.beginPath(); c.ellipse(x, -116, 38, 11, 0, 0, TAU); c.fill();
    // repuxos de água
    for (let k = 0; k < 14; k++) {
      const f = ((t * 1.4 + k * 0.17) % 1);
      const lado = k % 2 ? 1 : -1;
      const px = x + lado * f * 74, py = -128 - Math.sin(f * Math.PI) * 54 + f * 16;
      c.fillStyle = 'rgba(160,220,255,' + (0.85 - f * 0.7) + ')';
      c.beginPath(); c.arc(px, py, 5 - f * 2, 0, TAU); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath(); c.ellipse(x, -128, 12, 6, 0, 0, TAU); c.fill();
  }

  function saco(c, l) {
    const dx = -(l.dirV || 1) * 17;
    c.fillStyle = '#a9743c';
    c.beginPath(); c.ellipse(l.x + dx, l.y - 54, 17, 20, 0, 0, TAU); c.fill();
    c.fillStyle = '#8b5a2b'; rr(c, l.x + dx - 7, l.y - 76, 14, 10, 4); c.fill();
    for (let k = 0; k < l.levados.length; k++) {
      G.gfx.star(c, l.x + dx + (k ? 12 : -12), l.y - 72 - k * 8, 6, '#ffd166', k * 2);
    }
  }

  function desenhaLadrao(c, l, t) {
    const parte = l.estado === 'parte', apanhado = l.estado === 'apanhado';
    const bom = l.estado === 'bom';
    c.save(); c.translate(l.x, l.y); c.scale(FIG, FIG);
    if (l.hitT > 0 && Math.floor(t * 30) % 2) c.globalAlpha = 0.6;
    const tomb = l.tombo > 0 && !apanhado && !bom;
    if (tomb) caido(c, l.tombo, l.tomboDir);
    boneco(c, l.def, {
      t: t, dir: l.dirV || 1, fase: l.fase, anda: !tomb && Math.abs(l.vx) > 25,
      braco: parte ? (0.55 + Math.sin(t * 26) * 0.45) : (bom && l.t < 1.6 ? 0 : 0),
      cima: apanhado || (bom && l.t < 1.6), tonto: apanhado || tomb, noAr: !l.noChao && !tomb
    });
    c.restore();
    if (tomb) ai(c, l.x, l.y - 70, l.tombo);
    if (l.levados.length && !apanhado && !bom) saco(c, l);
    if (!apanhado && !bom) {                     // bolinhas: quantos toques faltam
      const y = l.y - 100 * FIG;
      for (let i = 0; i < l.max; i++) {
        c.fillStyle = i < l.energia ? '#868e96' : 'rgba(255,255,255,.6)';
        c.strokeStyle = 'rgba(30,30,50,.6)'; c.lineWidth = 2;
        c.beginPath(); c.arc(l.x + (i - (l.max - 1) / 2) * 15, y, 5.5, 0, TAU); c.fill(); c.stroke();
      }
    }
    if (bom && l.t < 1.6) G.gfx.star(c, l.x + 20, l.y - 108, 8, '#ffd166', t * 3);
  }

  function desenhaCivil(c, p, t) {
    c.save(); c.translate(p.x, 0); c.scale(FIG * 0.95, FIG * 0.95);
    boneco(c, p.def, {
      t: t, dir: p.dirV || 1, fase: p.fase, anda: Math.abs(p.vx) > 15,
      braco: p.acena > 0 ? 0.55 + Math.sin(t * 9) * 0.45 : 0
    });
    c.restore();
    if (p.acena > 0.8) {
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath(); c.arc(p.x + 26, -104, 13, 0, TAU); c.fill();
      G.gfx.label(c, '!', p.x + 26, -103, 18, '#4361ee', 'center', 'none');
    }
  }

  function balao(c, b, t) {
    const y = b.y + Math.sin(b.ph) * 12, cor = CORES_BALAO[b.premio];
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(b.x, y + 30);
    c.quadraticCurveTo(b.x + Math.sin(b.ph * 1.4) * 12, y + 58, b.x, y + 84); c.stroke();
    c.fillStyle = cor;
    c.beginPath(); c.ellipse(b.x, y, 23, 28, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(b.x - 6, y + 26); c.lineTo(b.x + 6, y + 26); c.lineTo(b.x, y + 34); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.beginPath(); c.ellipse(b.x - 8, y - 10, 6, 9, -0.4, 0, TAU); c.fill();
    if (b.premio === 'coracao') G.gfx.heart(c, b.x, y + 1, 15, 'rgba(255,255,255,.9)');
    else if (b.premio === 'estrela') G.gfx.star(c, b.x, y, 10, 'rgba(255,255,255,.92)', 0);
    else {
      c.fillStyle = 'rgba(255,255,255,.9)';
      rr(c, b.x - 9, y - 4, 18, 11, 3); c.fill();
      c.beginPath(); c.ellipse(b.x, y - 4, 9, 4, 0, 0, TAU); c.fill();
    }
  }

  function coracao(c, cr, t) {
    const bob = Math.sin(t * 3 + cr.x * 0.02) * 4;
    G.gfx.heart(c, cr.x, cr.y + bob, 22, '#ff4d6d');
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath(); c.ellipse(cr.x - 5, cr.y + bob - 7, 3, 4.5, -0.4, 0, TAU); c.fill();
  }

  function carroRua(c, car, t) {
    const d = car.def, w = d.w, h = d.h, cor = d.cor;
    if (car.off) {                     // a flutuar: sombra de magia na estrada e brilho por baixo
      c.fillStyle = 'rgba(82,183,136,.28)'; c.beginPath(); c.ellipse(car.x, -2, w * 0.45, 9, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(82,183,136,.55)'; c.beginPath(); c.ellipse(car.x, car.off + 2, w * 0.42, 7, 0, 0, TAU); c.fill();
    }
    c.save(); c.translate(car.x, car.off || 0); c.scale(car.dir, 1);
    c.fillStyle = 'rgba(0,0,0,.12)';
    c.beginPath(); c.ellipse(0, -4, w * 0.48, 7, 0, 0, TAU); c.fill();
    c.fillStyle = cor; rr(c, -w / 2, -h, w, h - 14, 8); c.fill();
    c.fillStyle = sombra(cor, -0.16);
    for (let k = -w / 2 + 12; k < w / 2 - 20; k += 27) { rr(c, k, -h - 8, 19, 9, 3); c.fill(); }
    c.fillStyle = '#bde0fe';
    if (d.tipo === 'autocarro') {
      for (let k = -w / 2 + 18; k < w / 2 - 36; k += 48) { rr(c, k, -h + 14, 36, 32, 5); c.fill(); }
    } else {
      rr(c, -w / 2 + 16, -h + 11, w * 0.32, h * 0.42, 5); c.fill();
      rr(c, 8, -h + 11, w * 0.28, h * 0.42, 5); c.fill();
    }
    if (car.passageiro) {                     // alguém que entrou no carro, à janela
      c.save();
      c.beginPath(); rr(c, -w / 2 + 16, -h + 11, w * 0.32, h * 0.42, 5); c.clip();
      cabecinha(c, car.passageiro, -w / 2 + 16 + w * 0.16, -h + 11 + h * 0.3, 0.8, t, {});
      c.restore();
    }
    if (d.tipo === 'taxi') {
      c.fillStyle = '#22223b'; rr(c, -16, -h - 20, 32, 13, 3); c.fill();
      c.fillStyle = '#ffd166'; rr(c, -13, -h - 17, 26, 7, 2); c.fill();
    }
    c.fillStyle = '#fff3b0'; rr(c, w / 2 - 11, -h * 0.45, 9, 9, 2); c.fill();
    c.fillStyle = '#e63946'; rr(c, -w / 2 + 3, -h * 0.45, 8, 9, 2); c.fill();
    for (const wx of [-w * 0.3, w * 0.3]) {           // rodas
      const ang = car.x * 0.05;
      c.fillStyle = '#22223b'; c.beginPath(); c.arc(wx, -15, 15, 0, TAU); c.fill();
      c.fillStyle = '#ced4da'; c.beginPath(); c.arc(wx, -15, 7, 0, TAU); c.fill();
      c.strokeStyle = '#8d93ab'; c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(wx + Math.cos(ang) * 6, -15 + Math.sin(ang) * 6);
      c.lineTo(wx - Math.cos(ang) * 6, -15 - Math.sin(ang) * 6);
      c.stroke();
    }
    c.restore();
  }

  function prisao(c, t, px) {
    const x = px, w = 460, h = 320, x0 = x - w / 2, y0 = -h;
    // paredes de tijolo cinzento
    c.fillStyle = '#8d99ae'; rr(c, x0, y0, w, h, 6); c.fill();
    c.strokeStyle = 'rgba(40,50,70,.18)'; c.lineWidth = 2;
    for (let r = 0; r < h / 28; r++) {
      const yy = y0 + r * 28;
      c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + w, yy); c.stroke();
      for (let k = (r % 2) * 30; k < w; k += 60) { c.beginPath(); c.moveTo(x0 + k, yy); c.lineTo(x0 + k, yy + 28); c.stroke(); }
    }
    c.fillStyle = '#5c677d';
    for (let k = 0; k < w / 24; k++) { rr(c, x0 + k * 24 + 4, y0 - 7, 16, 9, 2); c.fill(); }
    // placa com o cadeado
    c.fillStyle = '#22223b'; rr(c, x - 110, y0 - 64, 220, 50, 12); c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 3; rr(c, x - 110, y0 - 64, 220, 50, 12); c.stroke();
    cadeado(c, x - 78, y0 - 39, 15, '#ffd166');
    G.gfx.label(c, px === PRISAO_X ? 'PRISÃO' : 'PRISÃO 2', x + 14, y0 - 38, 28, '#ffd166', 'center', 'none');
    const aqui = presos.filter(function (v) { return (v.prisao || PRISAO_X) === px; });
    // seis celas com grades (quatro em cima, duas ao lado da porta); os presos aparecem lá dentro
    const cw = 90, ch = 78, gap = (w - 4 * cw) / 5;
    const celas = [];
    for (let i = 0; i < 4; i++) celas.push([x0 + gap + i * (cw + gap), y0 + 22]);
    celas.push([x0 + gap, y0 + 22 + ch + 26]);
    celas.push([x0 + w - gap - cw, y0 + 22 + ch + 26]);
    celas.forEach(function (q, idx) {
      const cx = q[0], cy = q[1];
      c.fillStyle = '#2b2d42'; rr(c, cx, cy, cw, ch, 6); c.fill();
      const v = aqui[idx];
      if (v) {
        c.save(); rr(c, cx, cy, cw, ch, 6); c.clip();
        const e = 1.15 / (v.def.grande || 1);
        c.translate(cx + cw / 2, cy + 86 * (v.def.grande || 1) * e);
        c.scale(e, e);
        boneco(c, v.def, { t: t, dir: 1, fase: 0, anda: false, braco: 0, tonto: false, algemas: false, cima: Math.sin(t * 2 + idx) > 0.6 });
        c.restore();
      }
      c.strokeStyle = '#ced4da'; c.lineWidth = 4;
      for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(cx + k * cw / 5, cy); c.lineTo(cx + k * cw / 5, cy + ch); c.stroke(); }
    });
    // porta
    const dw = 96, dh = 128;
    c.fillStyle = '#3d405b'; rr(c, x - dw / 2, -dh, dw, dh, 10); c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 4;
    for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - dw / 2 + k * dw / 4, -dh + 8); c.lineTo(x - dw / 2 + k * dw / 4, 0); c.stroke(); }
    // o polícia de guarda à porta, a acenar
    c.save(); c.translate(x + dw / 2 + 36, 0); c.scale(FIG, FIG);
    boneco(c, POLICIA, { t: t, dir: -1, fase: 0, anda: false, braco: 0.6 + Math.sin(t * 6) * 0.4 });
    c.restore();
  }

  function cadeado(c, x, y, s, cor) {
    c.strokeStyle = cor; c.lineWidth = s * 0.28;
    c.beginPath(); c.arc(x, y - s * 0.3, s * 0.5, Math.PI, 0); c.stroke();
    c.fillStyle = cor; rr(c, x - s * 0.8, y - s * 0.3, s * 1.6, s * 1.2, s * 0.25); c.fill();
    c.fillStyle = '#22223b'; c.beginPath(); c.arc(x, y + s * 0.2, s * 0.18, 0, TAU); c.fill();
  }

  function carroPolicia(c, car, t) {
    if (car.voa) {                     // a subir até à prisão a flutuar, por uma rampa de magia verde
      c.fillStyle = 'rgba(82,183,136,.5)'; c.beginPath(); c.ellipse(car.x, car.voa + 2, 70, 8, 0, 0, TAU); c.fill();
      G.gfx.star(c, car.x + Math.sin(t * 6) * 40, car.voa + 10, 5, '#b7efc5', t * 3);
    }
    c.save(); c.translate(car.x, car.voa || 0); c.scale(car.dir, 1);
    c.fillStyle = '#f8f9fa'; rr(c, -70, -52, 140, 36, 8); c.fill();
    c.fillStyle = '#1d3557'; c.fillRect(-70, -34, 140, 10);
    c.fillStyle = '#f8f9fa'; rr(c, -34, -84, 70, 34, 8); c.fill();
    c.fillStyle = '#bde0fe'; rr(c, -26, -78, 26, 22, 4); c.fill(); rr(c, 4, -78, 26, 22, 4); c.fill();
    if (car.preso) {                   // o vilão lá dentro, atrás do vidro
      c.save(); c.beginPath(); rr(c, -26, -78, 26, 22, 4); c.clip();
      cabecinha(c, car.preso.def, -13, -68, 0.9, t, {});
      c.restore();
    }
    // polícia ao volante
    c.save(); c.beginPath(); rr(c, 4, -78, 26, 22, 4); c.clip();
    cabecinha(c, POLICIA, 17, -68, 0.85, t, {});
    c.restore();
    const pisca = Math.floor(t * 6) % 2;
    c.fillStyle = pisca ? '#e63946' : '#4361ee'; rr(c, -18, -93, 16, 9, 3); c.fill();
    c.fillStyle = pisca ? '#4361ee' : '#e63946'; rr(c, 4, -93, 16, 9, 3); c.fill();
    c.fillStyle = '#ffd166'; c.fillRect(62, -46, 8, 8);
    const ang = car.x * 0.05;
    for (const wx of [-42, 42]) {
      c.fillStyle = '#22223b'; c.beginPath(); c.arc(wx, -14, 15, 0, TAU); c.fill();
      c.fillStyle = '#ced4da'; c.beginPath(); c.arc(wx, -14, 7, 0, TAU); c.fill();
      c.strokeStyle = '#6c757d'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(wx + Math.cos(ang) * 6, -14 + Math.sin(ang) * 6); c.lineTo(wx - Math.cos(ang) * 6, -14 - Math.sin(ang) * 6); c.stroke();
    }
    c.restore();
  }

  function pino(c, p, t) {
    if (!p.fixo && p.vida < 2 && Math.floor(t * 10) % 2) return;
    const cor = p.v >= 20 ? '#4cc9f0' : (p.v >= 5 ? '#ffd166' : '#dee2e6');
    const bob = p.fixo ? Math.sin(t * 3 + p.x * 0.02) * 3 : 0;
    const esp = Math.abs(Math.cos(t * 3 + p.x * 0.01));
    c.save(); c.translate(p.x, pinoY(p) + bob); c.scale(0.35 + esp * 0.65, 1);
    c.fillStyle = sombra(cor, -0.25); rr(c, -9, -4, 18, 11, 3); c.fill();
    c.fillStyle = cor; c.beginPath(); c.ellipse(0, -4, 9, 4, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-5, -2, 3, 6);
    c.restore();
  }

  function tiroMau(c, t) {
    c.save(); c.translate(t.x, t.y);
    if (t.tipo === 'abobora') {
      c.rotate(t.rot);
      c.fillStyle = '#f77f00'; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill();
      c.fillStyle = '#3d2b1f'; c.fillRect(-2, -17, 4, 6);
      c.fillStyle = '#ffd60a';
      c.beginPath(); c.moveTo(-6, -3); c.lineTo(-2, -3); c.lineTo(-4, -7); c.fill();
      c.beginPath(); c.moveTo(6, -3); c.lineTo(2, -3); c.lineTo(4, -7); c.fill();
      c.fillRect(-6, 3, 12, 3);
    } else if (t.tipo === 'laser') {
      c.rotate(Math.atan2(t.vy, t.vx));
      c.fillStyle = 'rgba(255,45,45,.35)'; rr(c, -24, -7, 48, 14, 7); c.fill();
      c.fillStyle = '#ff5d5d'; rr(c, -20, -3.5, 40, 7, 3.5); c.fill();
    } else if (t.tipo === 'cubo') {
      c.rotate(t.rot);
      c.fillStyle = 'rgba(76,201,240,.35)'; c.fillRect(-15, -15, 30, 30);
      c.fillStyle = '#4cc9f0'; c.fillRect(-9, -9, 18, 18);
      c.fillStyle = '#caf0f8'; c.fillRect(-4, -4, 8, 8);
    } else if (t.tipo === 'bala') {        // as pistoladas dos vilões de carro
      c.rotate(Math.atan2(t.vy, t.vx));
      c.fillStyle = 'rgba(255,209,102,.35)'; rr(c, -22, -4, 22, 8, 4); c.fill();
      c.fillStyle = '#adb5bd'; rr(c, -7, -4, 12, 8, 4); c.fill();
      c.fillStyle = '#e8b923'; c.beginPath(); c.arc(5, 0, 4, 0, TAU); c.fill();
    } else if (t.tipo === 'gosma') {
      c.fillStyle = '#111';
      c.beginPath(); c.ellipse(0, 0, 14 + Math.sin(t.rot) * 2, 12 - Math.sin(t.rot) * 2, t.rot * 0.2, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-4, -4, 3, 0, TAU); c.fill();
    } else {
      const g = c.createRadialGradient(0, 0, 2, 0, 0, 18);
      g.addColorStop(0, '#fff'); g.addColorStop(0.4, t.cor); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill();
    }
    c.restore();
  }

  function tiroBom(c, t) {
    c.save(); c.translate(t.x, t.y);
    if (t.tipo === 'raio') {
      c.rotate(Math.atan2(t.vy, t.vx));
      c.fillStyle = 'rgba(143,247,255,.4)'; rr(c, -30, -9, 60, 18, 9); c.fill();
      c.fillStyle = '#e8fdff'; rr(c, -24, -4, 48, 8, 4); c.fill();
    } else if (t.tipo === 'blaster') {     // os disparadores do carro de corrida
      c.rotate(Math.atan2(t.vy, t.vx));
      c.fillStyle = 'rgba(255,120,60,.45)'; rr(c, -34, -8, 58, 16, 8); c.fill();
      c.fillStyle = '#ffd166'; rr(c, -26, -4, 46, 8, 4); c.fill();
      c.fillStyle = '#fff'; rr(c, 4, -2, 16, 4, 2); c.fill();
    } else if (t.tipo === 'teia') {
      c.strokeStyle = '#fff'; c.lineWidth = 2.2;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI;
        c.beginPath(); c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(-Math.cos(a) * 13, -Math.sin(a) * 13); c.stroke();
      }
      c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.stroke();
    } else if (t.tipo === 'escudo') {
      escudo(c, 0, 0, 17, t.t * 14);
    } else if (t.tipo === 'escudinho') {   // o escudo do Capitão quando ele vem na equipa
      escudo(c, 0, 0, 14, t.t * 14);
    } else if (t.tipo === 'seta') {        // a seta do Gavião Arqueiro, com penas roxas
      setaGaviao(c, Math.atan2(t.vy, t.vx), t.forte, t.t || 0);
    } else if (t.tipo === 'magia') {       // o círculo de magia do Doutor Estranho, a rodar
      tiroMagia(c, t.t || 0);
    }
    c.restore();
  }
  function tiroMagia(c, tt) {
    c.fillStyle = 'rgba(255,159,28,.28)'; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill();
    circuloMagia(c, 0, 0, 16, tt * 2, 1);
    c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(0, 0, 3.5, 0, TAU); c.fill();
  }

  // a seta a voar (desenhada à volta de 0,0); a que vale por duas brilha a dourado
  function setaGaviao(c, ang, forte, tt) {
    c.save(); c.rotate(ang);
    if (forte) {
      c.fillStyle = 'rgba(255,209,102,' + (0.35 + 0.2 * Math.sin(tt * 30)) + ')';
      rr(c, -36, -9, 62, 18, 9); c.fill();
    }
    c.strokeStyle = forte ? '#ffd166' : '#d9d9d9'; c.lineWidth = forte ? 3.4 : 2.6;
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(10, 0); c.stroke();
    c.fillStyle = forte ? '#fff3b0' : '#c77dff';
    c.beginPath(); c.moveTo(18, 0); c.lineTo(8, -6); c.lineTo(8, 6); c.closePath(); c.fill();
    c.fillStyle = '#7b2cbf';
    c.beginPath(); c.moveTo(-18, 0); c.lineTo(-30, -7); c.lineTo(-24, 0); c.lineTo(-30, 7); c.closePath(); c.fill();
    c.fillStyle = '#c77dff';
    c.beginPath(); c.moveTo(-22, 0); c.lineTo(-33, -5); c.lineTo(-29, 0); c.lineTo(-33, 5); c.closePath(); c.fill();
    c.restore();
  }

  function rodaCarro(c, x, y, r, ang) {
    c.fillStyle = '#22223b'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#ced4da'; c.beginPath(); c.arc(x, y, r * 0.45, 0, TAU); c.fill();
    c.strokeStyle = '#6c757d'; c.lineWidth = 2.2;
    for (const a of [ang, ang + Math.PI / 2]) {
      c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4);
      c.lineTo(x - Math.cos(a) * r * 0.4, y - Math.sin(a) * r * 0.4); c.stroke();
    }
  }

  /* o carro de corrida dos Vingadores: baixinho, vermelho e dourado, com dois disparadores */
  function carroCorrida(c, t) {
    const car = corrida, h = heroi;
    const treme = car.bate > 0 ? Math.sin(t * 90) * 3 : 0;
    c.save(); c.translate(car.x + treme, car.y); c.scale(car.dir, 1);
    c.fillStyle = 'rgba(0,0,0,.14)';
    c.beginPath(); c.ellipse(0, -car.y - 3, 92, 8, 0, 0, TAU); c.fill();
    // A MOTA: rodas grandes, quadro vermelho, depósito com o "A", banco, guiador e o disparador à frente
    rodaCarro(c, -50, -20, 21, car.roda);
    rodaCarro(c, 52, -20, 21, car.roda * 1.1);
    c.strokeStyle = '#3d405b'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-50, -20); c.lineTo(-18, -44); c.moveTo(52, -20); c.lineTo(34, -62); c.stroke();
    c.fillStyle = '#c1121f';
    c.beginPath(); c.moveTo(-40, -36); c.lineTo(-10, -52); c.lineTo(36, -54); c.lineTo(44, -40); c.lineTo(10, -30); c.closePath(); c.fill();
    c.fillStyle = '#e8b923'; c.fillRect(-36, -38, 74, 4);
    c.fillStyle = sombra('#c1121f', 0.15); c.beginPath(); c.ellipse(16, -52, 20, 9, 0, 0, TAU); c.fill();   // o depósito
    c.fillStyle = '#f8f9fa'; c.beginPath(); c.arc(16, -50, 7, 0, TAU); c.fill();
    c.strokeStyle = '#1d3557'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(12, -46); c.lineTo(16, -54); c.lineTo(20, -46); c.moveTo(14, -49); c.lineTo(18, -49); c.stroke();
    c.fillStyle = '#22223b'; rr(c, -40, -58, 40, 8, 4); c.fill();   // o banco
    c.fillStyle = '#6c757d'; rr(c, 30, -46, 42, 7, 3); c.fill();    // o disparador
    c.fillStyle = '#495057'; rr(c, 68, -47, 9, 9, 3); c.fill();
    c.strokeStyle = '#22223b'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(34, -62); c.lineTo(26, -74); c.stroke();   // o guiador
    c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(46, -58, 5, 0, TAU); c.fill();   // o farol
    c.fillStyle = '#495057'; rr(c, -62, -32, 26, 6, 3); c.fill();    // o escape
    if (Math.abs(car.vx) > 200) { c.fillStyle = 'rgba(200,200,200,.5)'; c.beginPath(); c.arc(-70 - (t * 80 % 20), -30, 6, 0, TAU); c.fill(); }
    // quem vai na mota: o herói montado e o vilão algemado atrás
    if (h.conduz) {
      if (h.carrega) cabecinha(c, h.carrega.def, -44, -74 + Math.sin(t * 9) * 1.5, 1.2, t, {});
      c.save(); c.translate(-14, -50); c.scale(FIG * 0.95, FIG * 0.95);
      boneco(c, defHeroi(), { t: t, dir: 1, fase: 0, anda: false, braco: 0.6 });
      c.restore();
    }
    // fogo do disparador
    if (car.fogo > 0) {
      const k = car.fogo / 0.12;
      c.fillStyle = 'rgba(255,209,102,' + k + ')';
      c.beginPath(); c.arc(80, -42, 10 * k + 4, 0, TAU); c.fill();
    }
    c.restore();
    // parado e o herói ao pé: seta a saltar a dizer "entra!"
    if (pertoDoCarro()) {
      const y = car.y - 110 + Math.sin(t * 6) * 6;
      c.fillStyle = '#ffd166'; c.strokeStyle = '#22223b'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(car.x - 14, y); c.lineTo(car.x + 14, y); c.lineTo(car.x, y + 18); c.closePath(); c.fill(); c.stroke();
    }
  }

  /* o carro (ou a mota do Venom) de um vilão, com ele lá sentado de pistola na mão */
  function veiculoMau(c, v, t) {
    const ve = v.veiculo, vd = ve.def, k = vd.grande || 1, dir = v.dirV || v.dir;
    const treme = ve.hitT > 0 ? Math.sin(t * 80) * 3 : 0;
    const mota = vd.tipo === 'mota';
    c.save(); c.translate(v.x + treme, v.y);
    c.fillStyle = 'rgba(0,0,0,.14)';
    c.beginPath(); c.ellipse(0, -v.y - 3, 82 * k, 7, 0, 0, TAU); c.fill();
    // o vilão sentado (as pernas ficam escondidas pela carroçaria)
    c.save(); c.translate(-dir * (mota ? 4 : 14) * k, (mota ? -34 : -26) * k); c.scale(FIG, FIG);
    boneco(c, v.def, { t: t, dir: dir, fase: 0, anda: false, braco: v.atira ? 1 : 0.5, brilho: v.def.id === 'thanos' && v.atira > 0 });
    c.restore();
    c.scale(dir * k, k);
    // a pistola, sempre virada para a frente
    c.fillStyle = '#495057'; rr(c, 22, -82, 26, 7, 2); c.fill(); rr(c, 24, -78, 7, 12, 2); c.fill();
    if (v.atira > 0.35) { c.fillStyle = '#ffd166'; c.beginPath(); c.arc(52, -79, 7, 0, TAU); c.fill(); }
    const ang = v.x * 0.06;
    if (mota) {
      c.fillStyle = vd.cor; rr(c, -44, -48, 88, 20, 9); c.fill();
      c.fillStyle = vd.enfeite; rr(c, -30, -42, 34, 5, 2); c.fill();
      c.strokeStyle = '#6c757d'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(30, -44); c.lineTo(40, -70); c.lineTo(30, -74); c.stroke();
      c.lineCap = 'butt';
      c.fillStyle = '#fff3b0'; rr(c, 40, -46, 8, 8, 2); c.fill();
      rodaCarro(c, -40, -17, 17, ang);
      rodaCarro(c, 42, -17, 17, ang);
    } else {
      c.fillStyle = vd.cor;
      c.beginPath();
      c.moveTo(-80, -18); c.lineTo(-80, -56); c.lineTo(-30, -56); c.lineTo(10, -50); c.lineTo(80, -42); c.lineTo(80, -18);
      c.closePath(); c.fill();
      c.fillStyle = sombra(vd.cor, -0.22); c.fillRect(-80, -26, 160, 8);
      // picos no capô (são vilões, os carros deles são maus... mas de Lego)
      c.fillStyle = vd.enfeite;
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.moveTo(24 + i * 18, -48 + i * 1.5); c.lineTo(31 + i * 18, -60 + i * 1.5); c.lineTo(38 + i * 18, -46 + i * 1.5); c.closePath(); c.fill();
      }
      c.fillStyle = sombra(vd.cor, -0.1);
      for (let i = 0; i < 3; i++) { rr(c, -74 + i * 17, -61, 11, 6, 2); c.fill(); }
      c.fillStyle = 'rgba(189,224,254,.5)';
      c.beginPath(); c.moveTo(8, -52); c.lineTo(18, -51); c.lineTo(10, -74); c.lineTo(2, -74); c.closePath(); c.fill();
      c.fillStyle = '#fff3b0'; rr(c, 72, -40, 8, 8, 2); c.fill();
      rodaCarro(c, -50, -17, 17, ang);
      rodaCarro(c, 52, -17, 17, ang);
    }
    c.restore();
    // quadradinhos por cima: quantas peças faltam para o carro se desfazer
    const y = v.y - 30 * k - altura(v.def) - 18;
    for (let i = 0; i < ve.max; i++) {
      const x = v.x + (i - (ve.max - 1) / 2) * 17;
      c.fillStyle = i < ve.hp ? vd.cor : 'rgba(255,255,255,.6)';
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2;
      rr(c, x - 6.5, y - 6.5, 13, 13, 3); c.fill(); c.stroke();
    }
  }

  // caído com o deslize: deitado de costas no chão (roda pelos pés) e com o "Ai!" por cima
  function caido(c, tombo, dir) {
    const k = Math.min(1, (DESLIZA_TOMBO - tombo) / 0.15, tombo / 0.3);
    c.translate(0, -6 * k);
    c.rotate(-(dir || 1) * Math.PI / 2 * k);
  }
  function ai(c, x, y, tombo) {
    const a = DESLIZA_TOMBO - tombo;
    if (a > 0.8) return;
    c.globalAlpha = Math.max(0, 1 - a / 0.8);
    G.gfx.label(c, 'Ai!', x, y - a * 30, 24, '#ff006e', 'center');
    c.globalAlpha = 1;
  }
  function desenhaPoeira(c) {
    for (const p of poeira) {
      const k = p.t / p.vida;
      // no surf das coisas a flutuar o rasto é de magia verde
      c.fillStyle = p.cor === 'magia' ? 'rgba(82,183,136,' + (0.7 * (1 - k)) + ')' : 'rgba(214,204,194,' + (0.75 * (1 - k)) + ')';
      c.beginPath(); c.arc(p.x, p.y, p.r * (0.6 + k * 0.8), 0, TAU); c.fill();
    }
  }

  // o Loki a fazer o feitiço: magia verde à volta dele
  function brilhoFeitico(c, v, t) {
    const k = Math.min(1, v.feitico / 0.4), cy = v.y - (v.veiculo ? 70 : altura(v.def) * 0.6);
    c.fillStyle = 'rgba(82,183,136,' + 0.3 * k + ')';
    c.beginPath(); c.arc(v.x, cy, 70, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) {
      const a = t * 5 + i * TAU / 6;
      G.gfx.star(c, v.x + Math.cos(a) * 58, cy + Math.sin(a) * 48, 6 * k, '#b7efc5', a);
    }
  }

  function desenhaVilao(c, v, t) {
    if (v.feitico > 0 && v.estado === 'livre') brilhoFeitico(c, v, t);
    if (v.veiculo && v.estado === 'livre') { veiculoMau(c, v, t); return; }
    if (v.estado === 'preso' || v.estado === 'carro' || v.estado === 'levado') return;
    const d = v.def;
    c.save(); c.translate(v.x, v.y); c.scale(FIG, FIG);
    if (v.hitT > 0 && Math.floor(t * 30) % 2) c.globalAlpha = 0.55;
    const livre = v.estado === 'livre';
    const tomb = livre && v.tombo > 0;
    if (tomb) caido(c, v.tombo, v.tomboDir);
    boneco(c, d, {
      t: t, dir: v.dirV || v.dir, fase: v.fase, anda: livre && !tomb && Math.abs(v.vx) > 20 && !d.voa, braco: v.atira ? 1 : 0,
      tonto: !livre || tomb, algemas: !livre, noAr: livre && !v.noChao && !d.voa, cima: livre && v.feitico > 0,
      prancha: d.prancha && livre, jato: d.jato && livre ? 0.8 : 0, brilho: d.id === 'thanos' && v.atira > 0
    });
    if (v.teia > 0 && livre) {              // teia do Homem-Aranha agarrada
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1;
      for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-14, -20 - k * 9); c.lineTo(14, -24 - k * 8); c.stroke(); }
      c.beginPath(); c.moveTo(-12, -60); c.lineTo(10, -10); c.stroke();
      c.beginPath(); c.moveTo(12, -60); c.lineTo(-10, -12); c.stroke();
    }
    c.restore();
    if (tomb) ai(c, v.x, v.y - 70, v.tombo);
    // bolinhas de energia por cima (quantos toques faltam)
    if (livre) {
      const k = d.grande || 1, y = v.y - 98 * FIG * k;
      for (let i = 0; i < v.max; i++) {
        const x = v.x + (i - (v.max - 1) / 2) * 15;
        c.fillStyle = i < v.energia ? d.cor : 'rgba(255,255,255,.6)';
        c.strokeStyle = 'rgba(30,30,50,.6)'; c.lineWidth = 2;
        c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fill(); c.stroke();
      }
    } else if (v.estado === 'algemado' && !v.arco) {
      // seta a saltar: "pega nele!"
      const y = v.y - 118 * FIG * (d.grande || 1) + Math.sin(t * 6) * 6;
      c.fillStyle = '#ffd166'; c.strokeStyle = '#22223b'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(v.x - 12, y); c.lineTo(v.x + 12, y); c.lineTo(v.x, y + 16); c.closePath(); c.fill(); c.stroke();
    }
  }

  // o fio de teia, da mão do Homem-Aranha até ao telhado
  function desenhaFio(c) {
    const h = heroi, b = h.balanco;
    const mx = h.x + h.dir * 8, my = h.y - altura(defHeroi()) * (b.fase === 'pendura' ? 1.02 : 0.62);
    const k = b.fase === 'lanca' ? Math.min(1, b.t / 0.16) : 1;
    const ex = mx + (b.ax - mx) * k, ey = my + (b.ay - my) * k;
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(34,34,59,.45)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(mx, my); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
    if (k >= 1) {                      // a teia colada no telhado
      c.strokeStyle = '#fff'; c.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        c.beginPath(); c.moveTo(ex + Math.cos(a) * 11, ey + Math.sin(a) * 11); c.lineTo(ex - Math.cos(a) * 11, ey - Math.sin(a) * 11); c.stroke();
      }
      c.beginPath(); c.arc(ex, ey, 6, 0, TAU); c.stroke();
    }
  }

  // a perna esticada em frente: roda as pernas pela anca (0, -22), não pelo meio (0, -14)
  function partesDesliza() {
    const r = DESLIZA_PERNA;
    return { pernas: { dx: -8 * Math.sin(r), dy: -8 + 8 * Math.cos(r), r: r } };
  }
  function desenhaHeroi(c, t) {
    const h = heroi, d = defHeroi();
    if (h.conduz) return;              // vai dentro do carro de corrida (desenhado lá)
    if (descanso && descanso.cama) {   // deitado na nossa cama, tapadinho, com Zzz (a casa pode flutuar)
      const cy = camaY();
      c.save(); c.translate(CAMA_X + 30, cy - 43); c.rotate(-Math.PI / 2); c.scale(FIG * 0.85, FIG * 0.85);
      boneco(c, d, { t: t, dir: 1, fase: 0, anda: false, braco: 0 });
      c.restore();
      cobertor(c, cy - 57);
      if (!descanso.cheio) {
        for (let k = 0; k < 3; k++) {
          const a = (t * 1.4 + k * 0.6) % 2;
          c.globalAlpha = Math.max(0, 1 - a / 2);
          G.gfx.label(c, 'z', CAMA_X - 34 + a * 20, cy - 72 - a * 34, 20 + k * 6, '#4361ee', 'center');
        }
        c.globalAlpha = 1;
      } else {
        for (let k = 0; k < 4; k++) {
          const a = t * 4 + k * 1.6;
          G.gfx.star(c, CAMA_X - 34 + Math.cos(a) * 30, cy - 70 + Math.sin(a) * 18, 6, '#ffd166', a);
        }
      }
      return;
    }
    if (h.balanco) desenhaFio(c);
    if (poeira.length) desenhaPoeira(c);
    if (d.intocavel && !h.desmonta) {  // o escudo de magia do Doutor Estranho: fraquinho, acende quando faz PING
      const ey = h.y - altura(d) * (h.desliza ? 0.2 : 0.5), k = (h.escudoT || 0) / 0.45;
      c.fillStyle = 'rgba(255,159,28,' + (0.06 + 0.22 * k) + ')';
      c.beginPath(); c.arc(h.x, ey, 62, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,159,28,' + (0.25 + 0.6 * k) + ')'; c.lineWidth = 2 + 3 * k;
      c.setLineDash([10, 7]); c.lineDashOffset = -t * 30;
      c.beginPath(); c.arc(h.x, ey, 62, 0, TAU); c.stroke();
      c.setLineDash([]);
    }
    c.save(); c.translate(h.x, h.y); c.scale(FIG, FIG);
    const sl = h.desliza && !h.desmonta ? h.desliza : null;
    if (sl && sl.surf) {               // o surf nas coisas a flutuar: uma prancha de magia verde
      const kg = d.grande || 1;
      c.fillStyle = 'rgba(82,183,136,.35)'; c.beginPath(); c.ellipse(0, -2, 40 * kg, 9, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(149,213,178,.9)'; c.beginPath(); c.ellipse(0, -2, 30 * kg, 4, 0, 0, TAU); c.fill();
    }
    if (sl) {                          // a deslizar: deitado para trás, pela anca, rente ao chão
      const kg = d.grande || 1;
      const ent = Math.min(1, sl.t / 0.08);        // deita-se num instante
      c.fillStyle = sl.surf ? 'rgba(183,239,197,.75)' : 'rgba(255,255,255,.55)';   // riscos de velocidade por trás
      for (let k = 0; k < 3; k++) { rr(c, -h.dir * (34 + k * 16) * kg - 9, (-12 - k * 9) * kg, 18, 3, 1.5); c.fill(); }
      c.translate(0, -8 * kg * ent);
      c.rotate(-h.dir * DESLIZA_INCL * ent);
      c.translate(0, 22 * kg * ent);
    }
    if (h.invul > 0 && !h.desmonta && Math.floor(t * 14) % 2) c.globalAlpha = 0.45;
    if (h.trocaT > 0) {
      const k = h.trocaT / 0.45;
      c.fillStyle = 'rgba(255,209,102,' + (k * 0.6) + ')';
      c.beginPath(); c.arc(0, -40, 50 * (1.4 - k), 0, TAU); c.fill();
    }
    if (h.portalT > 0) {               // acabou de sair do portal: um clarão cor de laranja
      const k = h.portalT / 0.6;
      c.fillStyle = 'rgba(255,159,28,' + (k * 0.55) + ')';
      c.beginPath(); c.arc(0, -40, 60 * (1.5 - k), 0, TAU); c.fill();
    }
    if (h.garraT > 0) {                // o rasto roxo de energia da Pantera Negra
      c.fillStyle = 'rgba(157,78,221,' + (h.garraT / 0.3 * 0.45) + ')';
      for (let k = 1; k <= 3; k++) {
        c.beginPath(); c.ellipse(-h.dir * k * 16, -36, 13, 30, 0, 0, TAU); c.fill();
      }
    }
    const escudoFora = tiros.some(function (x) { return x.tipo === 'escudo'; });
    const arco = d.poder === 'arco' && !h.desmonta ? arcoDesenho(h) : { o: null, bracoT: undefined };
    boneco(c, d, {
      t: t, dir: h.dir, fase: h.fase, anda: h.noChao && !sl && Math.abs(h.vx) > 30, braco: h.braco,
      arco: arco.o, bracoT: sl ? 2.3 : arco.bracoT,
      noAr: !h.noChao, cima: !!h.carrega || (h.balanco && h.balanco.fase === 'pendura'),
      partes: h.desmonta ? h.desmonta.partes : (sl ? partesDesliza() : null),
      jato: h.jato, semEscudo: escudoFora,
      aceno: chamada ? Math.min(1, chamada.t / CHAMA_BRACO) : 0
    });
    c.restore();
    if (descanso) {                    // a dormir: Zzz por cima da cabeça
      for (let k = 0; k < 3; k++) {
        const a = (t * 1.4 + k * 0.6) % 2;
        c.globalAlpha = Math.max(0, 1 - a / 2);
        G.gfx.label(c, 'z', h.x + 26 + a * 20, h.y - altura(d) - 10 - a * 34, 20 + k * 6, '#4361ee', 'center');
      }
      c.globalAlpha = 1;
    }
    if (h.carrega) {                   // o vilão algemado ao colo, por cima da cabeça
      const v = h.carrega;
      c.save();
      c.translate(h.x, h.y - altura(d) - 6 + Math.sin(t * 8) * 2);
      c.rotate(Math.PI / 2 * -h.dir * 0.9);
      c.scale(FIG * 0.85, FIG * 0.85);
      c.translate(0, 36);
      boneco(c, v.def, { t: t, dir: 1, fase: 0, anda: false, braco: 0, tonto: true, algemas: true });
      c.restore();
    }
  }

  // um Vingador da equipa (a voar quando não está à altura do herói)
  function desenhaAmigo(c, a, t) {
    const d = HEROIS[a.k], h = heroi;
    const noAr = a.vai || h.conduz || Math.abs(a.y - h.y) > 10 || !h.noChao;
    c.save(); c.translate(a.x, a.y); c.scale(FIG, FIG);
    boneco(c, d, {
      t: t, dir: a.dir, fase: a.fase, anda: !noAr && Math.abs(a.vx) > 30, braco: a.braco,
      noAr: noAr, jato: noAr && d.voa ? 1 : 0, aceno: a.vai ? 0.75 + Math.sin(t * 12) * 0.2 : 0
    });
    c.restore();
  }

  // o risco de energia azul, do chão até lá em cima, que pisca quando está a acabar
  function desenhaCampo(c, t) {
    const x = campo.x, y0 = campoTopo(), y1 = 6;
    let al = Math.min(1, campo.t / 0.25);
    if (CAMPO_DUR - campo.t < 1.5 && Math.floor(t * 8) % 2) al *= 0.35;
    c.save();
    c.globalAlpha = al;
    const g = c.createLinearGradient(x - 38, 0, x + 38, 0);
    g.addColorStop(0, 'rgba(67,97,238,0)');
    g.addColorStop(0.35, 'rgba(76,201,240,.55)');
    g.addColorStop(0.5, 'rgba(120,230,255,.8)');
    g.addColorStop(0.65, 'rgba(76,201,240,.55)');
    g.addColorStop(1, 'rgba(67,97,238,0)');
    c.fillStyle = g; c.fillRect(x - 38, y0, 76, y1 - y0);
    c.strokeStyle = 'rgba(29,78,216,.7)'; c.lineWidth = 2;
    c.strokeRect(x - 14, y0, 28, y1 - y0);
    c.fillStyle = 'rgba(232,253,255,.9)';           // faíscas que sobem pelo risco
    for (let k = 0; k < 9; k++) {
      const yy = y1 - ((t * 160 + k * 41) % (y1 - y0));
      c.fillRect(x - 10 + Math.sin(k * 2.3 + t * 3) * 6, yy, 20, 3);
    }
    c.strokeStyle = 'rgba(232,253,255,.95)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
    c.fillStyle = '#8fd8ff';
    c.beginPath(); c.arc(x, y0, 8, 0, TAU); c.fill();
    for (const b of campo.bates) {                  // onde bateu um tiro dos maus: uma ondinha
      c.strokeStyle = 'rgba(143,216,255,' + (1 - b.t / 0.4) + ')'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(x, b.y, 10 + b.t * 50, 18 + b.t * 70, 0, 0, TAU); c.stroke();
    }
    c.restore();
  }

  // o sinal do SIM / NÃO por cima do herói (em coordenadas do ecrã)
  function certo(c, x, y, s) {
    c.beginPath(); c.moveTo(x - s * 0.5, y); c.lineTo(x - s * 0.12, y + s * 0.4); c.lineTo(x + s * 0.55, y - s * 0.42); c.stroke();
  }
  function errado(c, x, y, s) {
    c.beginPath(); c.moveTo(x - s * 0.4, y - s * 0.4); c.lineTo(x + s * 0.4, y + s * 0.4);
    c.moveTo(x + s * 0.4, y - s * 0.4); c.lineTo(x - s * 0.4, y + s * 0.4); c.stroke();
  }
  function desenhaPlaca(c, t) {
    const pl = placa();
    const k = Math.min(1, (chamada.t - CHAMA_BRACO) / 0.2);
    c.save();
    c.translate(pl.x, pl.y); c.scale(k, k); c.translate(-pl.x, -pl.y);
    // o bico a apontar para o herói
    const bx = clamp(pl.px, pl.x - pl.w / 2 + 30, pl.x + pl.w / 2 - 30);
    c.fillStyle = '#fff8e1'; c.strokeStyle = '#22223b'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(bx - 16, pl.y + pl.h / 2 - 2); c.lineTo(bx + 16, pl.y + pl.h / 2 - 2);
    c.lineTo(bx, pl.y + pl.h / 2 + 20); c.closePath(); c.fill(); c.stroke();
    rr(c, pl.x - pl.w / 2, pl.y - pl.h / 2, pl.w, pl.h, 18); c.fill(); c.stroke();
    let j = 0;                                     // as caras dos Vingadores que vinham (cabem todas na placa)
    const nOutros = HEROIS.length - 1, esp = Math.min(44, (pl.w - 30) / nOutros), ke = esp / 44;
    HEROIS.forEach(function (d, kk) {
      if (kk === hi) return;
      cabecinha(c, d, pl.x + (j - (nOutros - 1) / 2) * esp, pl.y - pl.h / 2 + 32, 1.25 * ke / (d.grande || 1) * (d.id === 'hulk' ? 1.2 : 1), t, {});
      j++;
    });
    const pulsa = 1 + Math.sin(t * 6) * 0.05;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [b, cor, sim] of [[pl.sim, '#2b9348', true], [pl.nao, '#d62828', false]]) {
      c.fillStyle = cor; c.strokeStyle = '#22223b'; c.lineWidth = 3;
      c.beginPath(); c.arc(b.x, b.y, pl.r * pulsa, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 8;
      if (sim) certo(c, b.x, b.y, 34); else errado(c, b.x, b.y, 30);
    }
    c.restore();
  }

  /* as três linhas do HUD: vilões, corações e as caras dos heróis (tocáveis) */
  function hudLayout() {
    const W = G.W, pequeno = Math.min(W, G.H) < 480;
    const lado = pequeno ? 34 : 42, gap = 6, n = 6;
    const tot = n * lado + (n - 1) * gap;
    const cs = pequeno ? 13 : 16, corW = cs * 11;
    const r = pequeno ? 19 : 24, y0 = 12;
    // em ecrãs baixos (telemóvel deitado) os corações vão para o LADO dos vilões: com
    // três linhas o HUD comia um terço do ecrã e não sobrava jogo
    const lado_a_lado = G.H < 520 && W > tot + corW + 300;
    const total = lado_a_lado ? tot + 18 + corW : tot;
    const x0 = Math.max(10, Math.min(W / 2 - total / 2, W - 132 - total));
    const cy = lado_a_lado ? y0 + lado / 2 : y0 + lado + cs + (pequeno ? 6 : 8);
    const cx = lado_a_lado ? x0 + tot + 18 + corW / 2 : x0 + tot / 2;
    return {
      lado: lado, gap: gap, tot: tot, x0: x0, y0: y0, cs: cs, cy: cy, cx: cx, r: r,
      caraY: (lado_a_lado ? y0 + lado + 12 : cy + cs + (pequeno ? 12 : 16)) + r
    };
  }
  // caras dos heróis lá em cima (para trocar com um toque)
  // com oito heróis as caras encolhem para caberem antes dos pinos (à direita); se ficarem
  // pequenas demais para um dedo, passam a duas filas
  function caraRect() {
    const L = hudLayout(), n = HEROIS.length + (ganhouTudo ? 1 : 0), gap = 10;
    const livre = G.W - 16 - 104;
    const cabe = function (m) { return (livre - gap * (m - 1)) / (2 * m); };
    let r = L.r, por = HEROIS.length;
    if (cabe(n) >= Math.min(L.r, 17)) r = Math.min(L.r, cabe(n));
    else { por = Math.ceil(HEROIS.length / 2); r = Math.max(13, Math.min(L.r, cabe(por + (ganhouTudo ? 1 : 0)))); }
    const y0 = L.caraY - L.r + r, passo = r * 2 + 8, filas = Math.ceil(HEROIS.length / por);
    return {
      r: r, y: y0, por: por, baixo: y0 + (filas - 1) * passo + r,
      x: function (k) { return 16 + r + (k % por) * (r * 2 + gap); },
      yk: function (k) { return y0 + Math.floor(k / por) * passo; },
      trofeuX: 16 + r + por * (r * 2 + gap) + 6
    };
  }

  function medalha(c, x, y, r) {
    c.fillStyle = '#ffd166'; c.strokeStyle = '#b56b00'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    G.gfx.star(c, x, y, r * 0.62, '#fff8e1', 0);
  }
  function trofeu(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = '#ffd166'; c.strokeStyle = '#b56b00'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-10, -12); c.lineTo(10, -12); c.quadraticCurveTo(9, 4, 0, 6);
    c.quadraticCurveTo(-9, 4, -10, -12); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(-11, -8, 4.5, 0.6, 4.2); c.stroke();
    c.beginPath(); c.arc(11, -8, 4.5, -1.1, 2.5); c.stroke();
    c.fillRect(-2.5, 5, 5, 6); rr(c, -7, 10, 14, 4, 1.5); c.fill(); c.stroke();
    c.restore();
  }

  // corações: cinco, e cada tiro tira meio
  function desenhaCoracoes(c, cx, cy, cs) {
    for (let i = 0; i < MAX_VIDAS; i++) {
      const hx = cx + (i - (MAX_VIDAS - 1) / 2) * (cs * 2.2), sobra = vidas - i;
      G.gfx.heart(c, hx, cy, cs, 'rgba(255,255,255,.55)');
      if (sobra >= 1) G.gfx.heart(c, hx, cy, cs, '#ff4d6d');
      else if (sobra >= 0.5) {
        c.save();
        c.beginPath(); c.rect(hx - cs - 2, cy - cs * 1.4, cs + 2, cs * 2.6); c.clip();
        G.gfx.heart(c, hx, cy, cs, '#ff4d6d');
        c.restore();
      }
    }
  }

  function hud(c, t) {
    const W = G.W, L = hudLayout();
    // os seis vilões: cara normal enquanto andam à solta, atrás das grades quando presos
    const lado = L.lado, gap = L.gap, tot = L.tot, x0 = L.x0, y0 = L.y0;
    c.fillStyle = 'rgba(34,34,59,.55)'; rr(c, x0 - 8, y0 - 6, tot + 16, lado + 12, 12); c.fill();
    viloes.forEach(function (v, i) {
      const x = x0 + i * (lado + gap);
      const preso = v.estado === 'preso';
      c.fillStyle = preso ? '#495057' : '#f1f3f5'; rr(c, x, y0, lado, lado, 8); c.fill();
      cabecinha(c, v.def, x + lado / 2, y0 + lado * 0.54, lado / 26 / (v.def.id === 'loki' ? 1.35 : 1), t, {});
      if (preso) {
        c.strokeStyle = '#ced4da'; c.lineWidth = 3;
        for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + k * lado / 4, y0 + 2); c.lineTo(x + k * lado / 4, y0 + lado - 2); c.stroke(); }
      } else if (v.estado !== 'livre') {
        cadeado(c, x + lado - 8, y0 + lado - 8, 7, '#ffd166');
      }
    });
    desenhaCoracoes(c, L.cx, L.cy, L.cs);
    // heróis (com a medalha de quem já ganhou uma ronda)
    const q = caraRect();
    HEROIS.forEach(function (d, k) {
      const x = q.x(k), y = q.yk(k), sel = k === hi;
      c.fillStyle = sel ? '#ffd166' : 'rgba(255,255,255,.6)';
      c.beginPath(); c.arc(x, y, q.r + (sel ? 4 : 0), 0, TAU); c.fill();
      c.strokeStyle = sel ? '#b56b00' : 'rgba(34,34,59,.35)'; c.lineWidth = 2.5; c.stroke();
      cabecinha(c, d, x, y + 3, q.r / 15 / (d.grande || 1) * (d.id === 'hulk' ? 1.2 : 1), t, {});
      if (medalhas[d.id]) medalha(c, x + q.r * 0.72, y + q.r * 0.74, q.r * 0.42);
    });
    if (ganhouTudo) trofeu(c, q.trofeuX, q.y, q.r / 15);
    // pinos e estrelas, à direita, na mesma linha das caras
    const px = W - 18;
    G.gfx.label(c, '' + contaPinos, px, q.y - 6, 24, '#495057', 'right');
    c.save(); c.translate(px - 18 - String(contaPinos).length * 14, q.y - 6);
    c.fillStyle = '#adb5bd'; rr(c, -9, -3, 18, 10, 3); c.fill();
    c.fillStyle = '#dee2e6'; c.beginPath(); c.ellipse(0, -3, 9, 4, 0, 0, TAU); c.fill();
    c.restore();
    G.gfx.star(c, px - 60, q.y + 22, 10, '#ffd166', 0);
    G.gfx.label(c, '' + G.state.stars, px - 44, q.y + 23, 18, '#b56b00');
  }

  // setas nas bordas para os vilões que não se veem (e para a prisão, quando se leva alguém)
  function setas(c, t) {
    const W = G.W, sc = escala(), cp = chaoPx();
    const alvos = [];
    for (const v of viloes) if (v.estado === 'livre' || v.estado === 'algemado') alvos.push({ x: v.x, y: v.y - 50, v: v });
    if (heroi.carrega) alvos.unshift({ x: prisaoPerto(heroi.x), y: -100, prisao: true });
    const usados = { e: [], d: [] };        // setas do mesmo lado não se tapam umas às outras
    for (const a of alvos) {
      const sx = (a.x - cam.x) * sc;
      if (sx > -10 && sx < W + 10) continue;
      const esq = sx < 0;
      // nunca por cima dos botões (◀ ▶ 🦸 em baixo à esquerda, ⬆ ⚡ à direita): em ecrãs
      // baixinhos (telemóvel deitado) não há altura livre nas bordas, e a seta passa
      // para dentro da coluna dos botões
      const baixo = G.H < 520;
      const x = esq ? (baixo ? 252 : 34) : W - (baixo ? 252 : 34);
      const y0 = baixo ? clamp(cp + (a.y - cam.y) * sc, 150, cp - 34)
        : clamp(cp + (a.y - cam.y) * sc, 176, Math.max(176, Math.min(cp - 40, G.H - (G.W <= 560 ? 340 : 244))));
      let y = y0;
      const lista = usados[esq ? 'e' : 'd'];
      for (let tent = 0; tent < 6 && lista.some(function (u) { return Math.abs(u - y) < 48; }); tent++) y -= 48;
      lista.push(y);
      const bob = Math.sin(t * 5) * 4 * (esq ? -1 : 1);
      c.fillStyle = a.prisao ? '#22223b' : 'rgba(255,255,255,.85)';
      c.beginPath(); c.arc(x + bob, y, 22, 0, TAU); c.fill();
      c.strokeStyle = a.prisao ? '#ffd166' : '#e63946'; c.lineWidth = 3; c.stroke();
      c.fillStyle = a.prisao ? '#ffd166' : '#e63946';
      c.beginPath();
      const ax = x + bob + (esq ? -26 : 26);
      c.moveTo(ax + (esq ? -10 : 10), y); c.lineTo(ax, y - 9); c.lineTo(ax, y + 9); c.closePath(); c.fill();
      if (a.prisao) cadeado(c, x + bob, y + 2, 11, '#ffd166');
      else cabecinha(c, a.v.def, x + bob, y + 2, 1.05 / (a.v.def.id === 'loki' ? 1.3 : 1), t, {});
    }
  }

  /* ---------- dentro do restaurante (ecrã inteiro, em pixéis do ecrã) ---------- */
  // onde está o cozinheiro: no fogão, a caminho da nossa mesa, a pousar o prato, ou a voltar
  function chefXY(L) {
    const ch = dentro.chef, m = L.mesas[L.heroiMesa];
    const a = { x: L.fogao.x + 40 * L.ks, y: L.chaoY, s: L.ks * 0.95 };
    const b = { x: m.x + 96 * L.k, y: m.y, s: L.k * 0.95 };
    let k = 0;
    if (ch.fase === 'vai') k = ch.t; else if (ch.fase === 'pousa') k = 1; else if (ch.fase === 'volta') k = 1 - ch.t;
    const ida = b.x >= a.x ? 1 : -1;
    return {
      x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s: a.s + (b.s - a.s) * k,
      dir: ch.fase === 'volta' ? -ida : (ch.fase === 'pousa' ? -1 : ida)
    };
  }

  // uma mesa com toalha aos quadrados, duas cadeiras, quem lá come e os pratos
  function mesaSala(c, L, i, t) {
    const D = dentro, m = L.mesas[i], minha = i === L.heroiMesa, info = D.mesas[i];
    c.save(); c.translate(m.x, m.y); c.scale(L.k, L.k);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(0, 0, 74, 7, 0, 0, TAU); c.fill();
    for (let j = 0; j < 2; j++) {
      const sx = j ? 34 : -34;
      c.fillStyle = '#8d5524'; rr(c, sx - 16, -64, 32, 44, 6); c.fill();    // encosto da cadeira
      c.fillStyle = '#a0673a'; rr(c, sx - 12, -60, 24, 7, 3); c.fill();
      let quem = null, braco = 0;
      if (minha) {
        if (j === 0 && D.fase !== 'entra') { quem = defHeroi(); braco = D.come ? 0.65 + Math.sin(t * 18) * 0.35 : 0; }
        if (j === 1 && D.amigo) { quem = D.amigo.def; braco = Math.max(0, Math.sin(t * 2.6 + D.amigo.fase)) * 0.7; }
      } else if (info.lug[j]) {
        quem = info.lug[j].def; braco = Math.max(0, Math.sin(t * 2.2 + info.lug[j].fase)) * 0.7;
      }
      if (quem) {
        c.save(); c.translate(sx, -2);
        boneco(c, quem, { t: t, dir: j ? -1 : 1, fase: 0, anda: false, braco: braco });
        c.restore();
      }
    }
    c.fillStyle = '#fff'; rr(c, -66, -30, 132, 28, 4); c.fill();
    c.fillStyle = '#e63946';
    for (let q = 0; q < 8; q++) for (let r = 0; r < 3; r++) if ((q + r) % 2 === 0) c.fillRect(-66 + q * 16.5, -30 + r * 9, 16.5, 9);
    c.fillStyle = '#f8f9fa'; c.beginPath(); c.ellipse(0, -30, 70, 7, 0, 0, TAU); c.fill();
    for (let j = 0; j < 2; j++) {
      const sx = j ? 34 : -34;
      let tipo = null, kk = 0.55;
      if (minha) {
        if (j === 0 && D.prato) { tipo = D.prato.tipo; if (D.come) kk *= 1 - D.come.t * 0.8; }
        if (j === 1 && D.amigo) tipo = D.amigo.com;
      } else if (info.lug[j]) tipo = info.com[j];
      if (tipo) desenhaComida(c, tipo, sx, -30 - 20 * kk, kk);
    }
    if (minha && D.amigo) {                    // um coraçãozinho por cima do vilão amigo
      const hy = -96 * (D.amigo.def.grande || 1) + Math.sin(t * 3) * 3;
      G.gfx.heart ? G.gfx.heart(c, 34, hy, 9, '#ff4d6d') : (c.fillStyle = '#ff4d6d', c.font = '16px sans-serif', c.textAlign = 'center', c.fillText('❤', 34, hy));
    }
    if (minha && D.prato && !D.come) {          // o prato "chama": toca aqui para comer
      const p = 0.5 + Math.sin(t * 6) * 0.4;
      c.strokeStyle = 'rgba(255,209,102,' + p + ')'; c.lineWidth = 4;
      c.beginPath(); c.arc(-34, -40, 30 + Math.sin(t * 6) * 3, 0, TAU); c.stroke();
    }
    if (minha && D.come) {                     // migalhas a saltar
      for (let k = 0; k < 4; k++) {
        const a = (D.come.t * 3 + k * 0.25) % 1;
        c.fillStyle = ['#ffd166', '#e0a526', '#ff9ec7', '#fff'][k];
        c.beginPath(); c.arc(-34 + (k - 1.5) * 9 + a * (k % 2 ? 8 : -8), -48 - Math.sin(a * Math.PI) * 18, 2.6, 0, TAU); c.fill();
      }
    }
    c.restore();
  }

  function desenhaSala(c, t) {
    const L = sala(), D = dentro, W = L.W, H = L.H, ks = L.ks, cy = L.chaoY, P = L.porta;
    // parede às riscas e chão de madeira
    c.fillStyle = '#ffe8cc'; c.fillRect(0, 0, W, cy);
    c.fillStyle = '#ffd8a8';
    for (let x = 0; x < W; x += 36) c.fillRect(x, 0, 16, cy);
    c.fillStyle = '#d4a373'; c.fillRect(0, cy, W, H - cy);
    c.strokeStyle = 'rgba(120,72,36,.22)'; c.lineWidth = 2;
    for (let y = cy + 24, i = 0; y < H + 26; y += 26, i++) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
      for (let x = (i % 2) * 60; x < W; x += 120) { c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x, y); c.stroke(); }
    }
    c.fillStyle = '#b5835a'; c.fillRect(0, cy - 8, W, 10);       // rodapé

    // a porta (por onde se sai), com uma estrelinha por cima
    c.fillStyle = '#7f5539'; rr(c, P.x - P.w / 2 - 5, cy - P.h - 5, P.w + 10, P.h + 5, 6); c.fill();
    c.fillStyle = '#a0522d'; rr(c, P.x - P.w / 2, cy - P.h, P.w, P.h, 4); c.fill();
    c.fillStyle = '#ffe8a3'; c.beginPath(); c.arc(P.x, cy - P.h * 0.72, P.w * 0.22, 0, TAU); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(P.x + P.w * 0.3, cy - P.h * 0.42, Math.max(3, P.w * 0.07), 0, TAU); c.fill();
    G.gfx.star(c, P.x, cy - P.h - 16, 8 + Math.sin(t * 4) * 2, '#ffd166', t);

    // janelas com cortinas, entre a porta e a cozinha
    const kx0 = L.kx0, kx1 = L.kx1;
    const jw = 70 * ks, jh = Math.min(L.kh * 0.5, 60 * ks), jy = cy - L.kh * 0.82;
    for (let x = P.x + P.w / 2 + 26; x + jw < kx0 - 16; x += jw + 28) {
      c.fillStyle = '#fff'; rr(c, x - 5, jy - 5, jw + 10, jh + 10, 6); c.fill();
      c.fillStyle = '#90e0ef'; rr(c, x, jy, jw, jh, 4); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(x + jw * 0.35, jy + jh * 0.42, jh * 0.12, 0, TAU); c.arc(x + jw * 0.5, jy + jh * 0.36, jh * 0.16, 0, TAU);
      c.arc(x + jw * 0.65, jy + jh * 0.42, jh * 0.12, 0, TAU); c.fill();
      c.fillRect(x + jw / 2 - 2, jy, 4, jh); c.fillRect(x, jy + jh / 2 - 2, jw, 4);
      c.fillStyle = '#e63946';
      rr(c, x - 10, jy - 8, 14, jh + 16, 5); c.fill();
      rr(c, x + jw - 4, jy - 8, 14, jh + 16, 5); c.fill();
    }

    // a cozinha ao fundo: azulejos, tachos na prateleira, balcão, fogão com panela e o cozinheiro
    const kTop = cy - L.kh * 0.92;
    c.fillStyle = '#e9f5f9'; c.fillRect(kx0, kTop, kx1 - kx0, cy - kTop);
    c.strokeStyle = 'rgba(72,149,239,.25)'; c.lineWidth = 1.5;
    const az = 18 * ks;
    c.beginPath();
    for (let x = kx0 + az; x < kx1; x += az) { c.moveTo(x, kTop); c.lineTo(x, cy); }
    for (let y = kTop + az; y < cy; y += az) { c.moveTo(kx0, y); c.lineTo(kx1, y); }
    c.stroke();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 3; c.strokeRect(kx0, kTop, kx1 - kx0, cy - kTop);
    const shY = cy - L.kh * 0.7;
    c.fillStyle = '#9c6644'; c.fillRect(kx0 + 8, shY, kx1 - kx0 - 16, 6 * ks);
    const CT = ['#e63946', '#4361ee', '#ffb703', '#2a9d8f'];
    for (let i = 0, x = kx0 + 28 * ks; x < kx1 - 24 * ks; i++, x += 46 * ks) {
      c.fillStyle = CT[i % 4]; rr(c, x - 14 * ks, shY - 20 * ks, 28 * ks, 20 * ks, 5 * ks); c.fill();
      c.fillStyle = '#495057'; c.fillRect(x - 3 * ks, shY - 25 * ks, 6 * ks, 5 * ks);
    }
    const bw = (kx1 - kx0) * 0.26, bh = 34 * ks;
    c.fillStyle = '#e76f51'; rr(c, kx0 + 8, cy - bh, bw, bh, 4 * ks); c.fill();
    c.fillStyle = '#c85a3c'; c.fillRect(kx0 + 12, cy - bh * 0.45, bw - 8, 5 * ks);
    if (bw > 80 * ks) {
      desenhaComida(c, 'pizza', kx0 + 8 + bw * 0.28, cy - bh - 12 * ks, 0.5 * ks);
      desenhaComida(c, 'bolo', kx0 + 8 + bw * 0.72, cy - bh - 12 * ks, 0.5 * ks);
    } else desenhaComida(c, 'pizza', kx0 + 8 + bw * 0.5, cy - bh - 12 * ks, 0.5 * ks);

    const fx = L.fogao.x, fw = 64 * ks, fh = 30 * ks, rebordo = cy - fh - 20 * ks;
    const naCozinha = D.chef.fase === 'fogao';
    const mexe = 1.1 + Math.sin(t * 5) * 0.12;
    if (naCozinha) {                   // o cozinheiro ao lado do fogão, a mexer a panela
      c.save(); c.translate(fx + 40 * ks, cy); c.scale(ks * 0.95, ks * 0.95);
      boneco(c, COZINHEIRO, { t: t, dir: -1, fase: 0, anda: false, braco: mexe });
      c.restore();
    }
    c.fillStyle = '#6c757d'; rr(c, fx - fw / 2, cy - fh, fw, fh, 4 * ks); c.fill();
    c.fillStyle = '#343a40'; rr(c, fx - fw * 0.36, cy - fh * 0.75, fw * 0.72, fh * 0.6, 3 * ks); c.fill();
    c.fillStyle = 'rgba(255,138,28,' + (0.5 + Math.sin(t * 7) * 0.2) + ')';
    rr(c, fx - fw * 0.28, cy - fh * 0.4, fw * 0.56, fh * 0.18, 2 * ks); c.fill();     // o lume lá dentro
    c.fillStyle = '#adb5bd'; rr(c, fx - 22 * ks, rebordo, 44 * ks, 20 * ks, 5 * ks); c.fill();
    c.fillStyle = '#868e96';
    c.fillRect(fx - 29 * ks, rebordo + 5 * ks, 7 * ks, 5 * ks); c.fillRect(fx + 22 * ks, rebordo + 5 * ks, 7 * ks, 5 * ks);
    c.fillStyle = '#f4a261'; c.beginPath(); c.ellipse(fx, rebordo, 20 * ks, 4.5 * ks, 0, 0, TAU); c.fill();
    for (let i = 0; i < 3; i++) {      // o vapor da panela
      const f = (t * 0.6 + i / 3) % 1;
      c.fillStyle = 'rgba(255,255,255,' + (0.75 * (1 - f)) + ')';
      c.beginPath();
      c.arc(fx + (i - 1) * 12 * ks + Math.sin(t * 2 + i * 2) * 5 * ks, rebordo - 8 * ks - f * 55 * ks, (6 + f * 10) * ks, 0, TAU);
      c.fill();
    }
    if (naCozinha) {                   // a colher de pau, da panela até à mão dele
      const a = t * 5;
      c.strokeStyle = '#9c6644'; c.lineWidth = 4 * ks; c.lineCap = 'round';
      c.beginPath(); c.moveTo(fx + Math.cos(a) * 8 * ks, rebordo + 3 * ks); c.lineTo(fx + 14 * ks + Math.cos(a) * 3 * ks, cy - 60 * ks); c.stroke();
    }

    // as mesas (de trás para a frente)
    for (let i = 0; i < L.mesas.length; i++) mesaSala(c, L, i, t);

    // o herói a entrar, da porta até à cadeira
    if (D.fase === 'entra') {
      const m = L.mesas[L.heroiMesa], a = Math.min(1, D.t / 1.1);
      const x0 = P.x, y0 = cy + 10, x1 = m.x - 34 * L.k, y1 = m.y - 2 * L.k;
      const s = L.ks + (L.k - L.ks) * a;
      c.save(); c.translate(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); c.scale(s, s);
      boneco(c, defHeroi(), { t: t, dir: x1 >= x0 ? 1 : -1, fase: t * 12, anda: true });
      c.restore();
    }
    // o cozinheiro a trazer o prato (ou a voltar para o fogão)
    if (!naCozinha) {
      const p = chefXY(L), leva = D.chef.fase === 'vai';
      c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
      boneco(c, COZINHEIRO, { t: t, dir: p.dir, fase: t * 12, anda: D.chef.fase !== 'pousa',
        braco: leva ? 1 : (D.chef.fase === 'pousa' ? 0.6 : 0) });
      if (leva) desenhaComida(c, D.chef.tipo, 28 * p.dir, -59, 0.5);
      c.restore();
    }

    // os corações e as estrelas, lá em cima à esquerda
    const cs = 12, hw = MAX_VIDAS * cs * 2.2;
    c.fillStyle = 'rgba(34,34,59,.55)'; rr(c, 8, 8, hw + 84, 40, 12); c.fill();
    desenhaCoracoes(c, 14 + hw / 2, 29, cs);
    G.gfx.star(c, 28 + hw, 28, 10, '#ffd166', 0);
    G.gfx.label(c, '' + G.state.stars, 42 + hw, 29, 18, '#fff', 'left', 'none');
  }

  S.draw = function (c, t) {
    if (dentro) { desenhaSala(c, t); return; }
    const sc = escala(), cp = chaoPx();
    fundo(c, t);
    c.save();
    c.translate(-cam.x * sc, cp - cam.y * sc);
    c.scale(sc, sc);
    const x0 = cam.x - 200, x1 = cam.x + vistaW() + 200;
    rua(c, t);
    // com o feitiço do Loki tudo isto flutua (flutuante: sobe, balança e brilha a verde)
    if (TORRE_X + 420 > x0 && TORRE_X - 420 < x1) flutuante(c, 'torre', TORRE_X - TORRE_W / 2, TORRE_W, -TORRE_H, t, function () { torre(c, t); });
    if (REST_X + 420 > x0 && REST_X - 420 < x1) flutuante(c, 'rest', REST_X - REST_W / 2, REST_W, -REST_H - 72, t, function () { restaurante(c, t); });
    FONTES.forEach(function (f, i) { if (f + 220 > x0 && f - 220 < x1) flutuante(c, 'fonte' + i, f - 116, 232, -130, t, function () { fonte(c, f, t); }); });
    for (const ca of casas) {
      if (ca.x + 260 > x0 && ca.x - 260 < x1) flutuante(c, 'casa' + ca.k, ca.x0 - 18, CASA_W + 36, -CASA_ANDAR * 2 - 60, t, function () { casa(c, ca, t); });
    }
    for (const p of PLAT) if (p.x + p.w > x0 && p.x < x1) plataforma(c, p, t);
    if (TORRE_X + 420 > x0 && TORRE_X - 420 < x1) { c.save(); c.translate(0, offK('torre')); torreTopo(c, t); c.restore(); }
    PRISOES.forEach(function (px, i) {
      if (px + 300 > x0 && px - 300 < x1) flutuante(c, 'prisao' + i, px - 230, 460, -320 - 64, t, function () { prisao(c, t, px); });
    });
    for (const p of pinos) if (p.x > x0 && p.x < x1) pino(c, p, t);
    for (const cr of coracoes) if (cr.x > x0 && cr.x < x1) coracao(c, cr, t);
    for (const b of baloes) if (b.x > x0 && b.x < x1) balao(c, b, t);
    for (const car of transito) if (car.x > x0 - 300 && car.x < x1 + 300) carroRua(c, car, t);
    for (const car of carros) carroPolicia(c, car, t);
    if (corrida.x > x0 - 200 && corrida.x < x1 + 200) carroCorrida(c, t);
    for (const p of civis) if (p.x > x0 - 100 && p.x < x1 + 100) desenhaCivil(c, p, t);
    for (const l of ladroes) if (l.x > x0 - 100 && l.x < x1 + 100) desenhaLadrao(c, l, t);
    for (const v of viloes) if (v.x > x0 - 100 && v.x < x1 + 100) desenhaVilao(c, v, t);
    if (equipa && !vitoria) for (const a of equipa) desenhaAmigo(c, a, t);
    if (portal) desenhaPortal(c, t);
    desenhaHeroi(c, t);
    if (campo) desenhaCampo(c, t);
    if (ondasVerdes.length) desenhaOndasVerdes(c);
    if (vitoria) {                     // os outros heróis vêm festejar à porta da prisão
      HEROIS.forEach(function (d, k) {
        if (k === hi) return;
        const j = k < hi ? k : k - 1;
        const x = ultimaPx - 330 + j * 90 + (j >= 2 ? 480 : 0);
        c.save(); c.translate(x, -Math.abs(Math.sin(t * 5 + k)) * 40); c.scale(FIG, FIG);
        boneco(c, d, { t: t, dir: x < ultimaPx ? 1 : -1, fase: 0, cima: true, noAr: true });
        c.restore();
      });
    }
    for (const tr of tiros) tiroBom(c, tr);
    for (const tr of tirosMaus) tiroMau(c, tr);
    for (const r of raios) {
      const al = 1 - r.t / 0.28;
      c.strokeStyle = r.cor === 'laser' ? 'rgba(255,79,163,' + al + ')' : (r.cor === 'eletrico' ? 'rgba(0,180,216,' + al + ')' : 'rgba(189,224,254,' + al + ')');
      c.lineWidth = r.cor === 'laser' ? 11 : 9; c.lineJoin = 'round';
      c.beginPath(); r.seg.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    }
    for (const a of arranhoes) {          // três riscos roxos das garras da Pantera
      const k = a.t / 0.4;
      c.save(); c.translate(a.x, a.y); c.scale(a.dir, 1);
      c.globalAlpha = 1 - k; c.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        c.strokeStyle = '#9d4edd'; c.lineWidth = 9;
        c.beginPath(); c.moveTo(-34 + i * 6, -30 + i * 16); c.quadraticCurveTo(0, -8 + i * 16, 34 + i * 6, 14 + i * 16); c.stroke();
        c.strokeStyle = '#f3e8ff'; c.lineWidth = 3; c.stroke();
      }
      c.restore();
    }
    c.globalAlpha = 1;
    for (const o of ondas) {
      c.strokeStyle = 'rgba(201,173,167,' + (1 - o.t / 0.5) + ')'; c.lineWidth = 10;
      c.beginPath(); c.ellipse(o.x, o.y, 40 + o.t * 560, 16 + o.t * 40, 0, Math.PI, TAU); c.stroke();
    }
    for (const f of fx) {
      c.globalAlpha = Math.max(0, 1 - f.t / f.vida);
      c.fillStyle = f.cor;
      if (f.tijolo) { rr(c, f.x - f.tam, f.y - f.tam * 0.6, f.tam * 2, f.tam * 1.2, 2); c.fill(); }
      else { c.beginPath(); c.arc(f.x, f.y, f.tam * 0.6, 0, TAU); c.fill(); }
    }
    c.globalAlpha = 1;
    c.restore();
    setas(c, t);
    hud(c, t);
    if (chamada && chamada.t >= CHAMA_BRACO) desenhaPlaca(c, t);
  };

  S.debug = function () {
    return {
      heroi: defHeroi().id, x: Math.round(heroi.x), y: Math.round(heroi.y), chao: heroi.noChao,
      balanco: heroi.balanco ? heroi.balanco.fase : null,
      desmonta: !!heroi.desmonta, carrega: heroi.carrega ? heroi.carrega.def.id : null,
      viloes: viloes.map(function (v) { return v.def.id + ':' + v.estado + ':' + v.energia + '@' + Math.round(v.x) + ',' + Math.round(v.y); }),
      presos: presos.length, carros: carros.map(function (k) { return k.estado + '@' + Math.round(k.x) + (k.preso ? '+' + k.preso.def.id : ''); }), tiros: tiros.length, tirosMaus: tirosMaus.length,
      pinos: contaPinos, ronda: ronda, vitoria: !!vitoria, vidas: vidas,
      medalhas: Object.keys(medalhas).filter(function (k) { return medalhas[k]; }), ganhouTudo: ganhouTudo,
      descanso: !!descanso, baloes: baloes.length, transito: transito.length,
      ladroes: ladroes.map(function (l) { return l.estado + (l.levados.length ? '+' + l.levados.length : ''); }),
      civis: civis.length,
      vidros: casas.reduce(function (n, ca) { return n + ca.janelas.filter(function (j) { return j.partido; }).length; }, 0),
      roubados: casas.reduce(function (n, ca) { return n + ca.brilhantes.filter(function (b) { return b.levado; }).length; }, 0),
      coracoes: coracoes.length, emCima: !!heroi.carroApoio,
      conduz: heroi.conduz, corrida: Math.round(corrida.x) + ':' + Math.round(corrida.vx),
      veiculos: viloes.filter(function (v) { return v.veiculo; }).map(function (v) { return v.def.id + ':' + v.veiculo.hp; }),
      comida: comidas.filter(function (k) { return k.pronto; }).length,
      equipa: equipa ? equipa.map(function (a) { return HEROIS[a.k].id + (a.vai ? ':vai' : ''); }) : null,
      chamada: !!chamada, campo: campo ? +campo.t.toFixed(1) : null, campoCd: +campoCd.toFixed(1), camX: Math.round(cam.x), camY: Math.round(cam.y),
      dentro: dentro ? dentro.fase + ':' + dentro.chef.fase + (dentro.prato ? '+' + dentro.prato.tipo : '') + ':comeu' + dentro.n : null,
      aDormir: !!(descanso && descanso.cama), porta: portaVisivel ? iconePorta : null,
      desliza: heroi.desliza ? +heroi.desliza.t.toFixed(2) : null, deslizaCd: +heroi.deslizaCd.toFixed(2),
      caidos: inimigos().filter(function (v) { return v.tombo > 0 && atacavel(v); }).length,
      // 12.ª ronda: tudo a flutuar e o Doutor Estranho
      flutua: flutua ? +flutua.t.toFixed(1) : null, flutuaEspera: +Math.max(0, flutuaEspera).toFixed(1),
      surf: !!(heroi.desliza && heroi.desliza.surf),
      sobe: { torre: Math.round(offK('torre')), rest: Math.round(offK('rest')), prisao: Math.round(offK('prisao0')), casa: Math.round(offK('casa0')) },
      portal: portal ? portal.fase + ':' + portal.dest.id : null
    };
  };
  // para testes: pôr o herói num sítio e mexer nos vilões
  S.api = {
    heroi: function () { return heroi; }, viloes: function () { return viloes; },
    corrida: function () { return corrida; },
    placa: placa, equipa: function () { return equipa; }, campo: function () { return campo; },
    troca: trocaHeroi, prisaoX: PRISAO_X,
    boneco: boneco, herois: HEROIS, viloesDef: VILOES, policia: POLICIA, setaGaviao: setaGaviao,
    arco: function () { return heroi.puxar; }, disparaSeta: function (forte) { disparaSeta(!!forte); },
    mundo: function () { return { transito: transito, baloes: baloes, comidas: comidas, coracoes: coracoes,
      casas: casas, ladroes: ladroes, civis: civis }; },
    vidas: function (v) { if (v !== undefined) vidas = v; return vidas; },
    medalhas: function () { return medalhas; },
    // 9.ª ronda: o restaurante por dentro e a nossa cama
    entraRestaurante: function () {
      const h = heroi;
      if (dentro) return;
      if (descanso) descanso = null;
      if (h.conduz) saiDoCarro(true);
      h.desmonta = null; h.x = PORTA_REST_X; h.y = 0; h.noChao = true;
      entraRestaurante();
    },
    saiRestaurante: function () { saiRestaurante(); },
    vaiDormir: function () { deitaNaCama(false); },
    comePrato: function () { if (dentro && dentro.prato && !dentro.come && dentro.fase === 'sentado') { dentro.come = { t: 0 }; sfx('nham'); } },
    portaRestX: PORTA_REST_X, camaX: CAMA_X, camaY: CAMA_Y,
    // deslizar no chão: começa já (se puder: no chão, a pé, sem estar a dormir nem lá dentro)
    desliza: function () { return comecaDesliza(); },
    // 12.ª ronda: o feitiço do Loki já (true = já tudo lá em cima, sem esperar a subida),
    // trocar para o Doutor Estranho, e o 🌀 (abre o portal; com ele aberto, atravessa)
    flutua: function (ja) {
      if (!flutua) lokiMagia();
      if (ja) { flutua.t = 99; updateFlutua(0); }
      return flutua.t;
    },
    estranho: function () {
      const k = HEROIS.findIndex(function (d) { return d.id === 'estranho'; });
      if (heroi.desmonta) { heroi.desmonta = null; heroi.invul = Math.max(heroi.invul, 1); }   // (a meio de desmontar não se troca)
      trocaHeroi(k);
      return hi === k;
    },
    portal: function () { portalBotao(); return portal ? portal.fase + ':' + portal.dest.id : null; },
    plat: PLAT, platY: platY, offK: offK, circuloMagia: circuloMagia, tiroMagia: tiroMagia,
    tirosMaus: function () { return tirosMaus; }
  };

  G.scenes = G.scenes || {};
  G.scenes.marvel = S;
  // os bonecos de Lego também servem ao jogo dos MAUZÕES (js/mauzoes.js)
  G.legoBoneco = boneco;
  G.legoCabecinha = cabecinha;
})();
