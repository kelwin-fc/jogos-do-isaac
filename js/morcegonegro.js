/* Cena — O MORCEGO NEGRO, pedida pelo Isaac (2026-12-08).

   "Um jogo novo do Batman de Lego que é igual à Marvel, mas com alusões da Marvel, tipo Joker,
   isso e essas coisas. E o Batman é de Lego e leva o seu carro, mas não é carro assim, é tipo
   um carro verdadeiro. Nós temos que conduzir, mas tem que ser difícil. Mas é na cidade."

   Personagens nossos (não são da DC): o herói é O MORCEGO NEGRO, um boneco de Lego com capa preta
   e orelhas pontiagudas, e o emblema dele é uma LUA prateada num círculo roxo. O carro chama-se
   TROVÃO NEGRO. Os vilões são inventados: o Gargalhada (palhaço de cabelo verde que atira tartes
   de creme), o Barão Fumaça, a Senhora Bolhas, o Magnetão e o Rochedo.

   Como ficou:
   - Cidade grande à noite, vista de cima: 8 × 8 quarteirões com ruas, becos estreitos, parques,
     trânsito que pára para nós (ninguém se magoa) e pessoas nos passeios que dão um salto "Uau!"
     quando o carro passa.
   - O TROVÃO NEGRO é pesado e escorrega: ◀ ▶ viram o volante (como num carro a sério, a contar
     com o lado para onde o carro está virado), o pedal azul acelera e o vermelho trava e faz
     marcha-atrás. Travar a virar faz derrapar. Bater numa parede faz "BUM" e abranda, mais nada.
   - 🦇 lança MORCEGOS DE LATA (morcegos-robô a fingir, ideia do Isaac: "nós apanhamos com morcegos
     que não são verdadeiros") pelos dois canhões da frente. Voam sozinhos até ao vilão. Cada morcego
     ou cada encontrão no carro de um vilão gasta-lhe um tijolo; ao último o carro DESMONTA-SE em
     peças de Lego e o vilão foge a pé. Um morcego (do carro ou a pé) embrulha-o com as asas:
     fica ALGEMADO, com dois morceguinhos a voar à volta dele. Encostar-lhe também conta.
   - Como no jogo da Marvel: o vilão algemado vai no banco de trás quando passamos ao pé dele
     (ou segue o herói a pé), e leva-se à PRISÃO (seta amarela) — ou, se demorarmos, vem a POLÍCIA
     buscá-lo. Todos presos → o sinal da lua no céu e festa, e na ronda seguinte há mais vilões.
   - 🚪 sai do carro e volta a entrar. A pé, o dedo (ou um toque no sítio) leva o herói, ⚡ atira
     morcegos. Uma tarte no herói a pé só o desmonta em peças, que voltam a montar.
   - Nunca há derrota: não há vidas nem relógio. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    VMAX: 760, ACC: 540, TRAVA: 1150, RE: 260, ATRITO: 0.45,
    VOLANTE: 2.5,        // rad/s a fundo
    ADERENCIA: 3.0,      // quanto mais baixo, mais escorrega
    DERRAPA: 1.1,        // aderência a travar e a virar ao mesmo tempo
    SABAO: 0.55,         // aderência em cima do sabão da Senhora Bolhas
    RELVA: 1.6,          // atrito a mais na relva
    RICOCHETE: 0.35,
    REDE_V: 900, REDE_CD: 0.33, REDE_T: 1.25, REDE_AJUDA: 0.9, REDE_VIRA: 7,
    PE_V: 270, CORDA: 520, PE_VILAO: 125,
    VILAO_V: 1, POLICIA: 13, BANCO: 150, PORTAO_R: 230,
    TRANSITO: 14, PESSOAS: 34
  };

  /* ---------- a cidade ---------- */
  const N = 8, CEL = 600, MEIA = 85, PASSEIO = 24, FAIXA = 36;
  const MUNDO = N * CEL;
  const GRUTA = { i: 1, j: 0 }, PRISAO = { i: 5, j: 4 };
  const PORTAO = { x: PRISAO.i * CEL, y: (PRISAO.j + 0.5) * CEL };
  const RAMPA = { x0: 2620, x1: 2780 };   // na margem sul: por aqui o carro entra no mar
  const PARQUES = { '3,3': 1, '2,6': 1, '6,1': 1 };

  const VILOES = {
    gargalhada: { nome: 'o Gargalhada', carro: '#ff9f1c', faixa: '#52b788', fato: '#ff9f1c', cabelo: '#52b788', ataque: 'tarte', vel: 335, hp: 3,
      falas: ['Ah ah ah!', 'Não me apanhas!', 'Uma tarte para ti!'] },
    fumaca: { nome: 'o Barão Fumaça', carro: '#1b1b24', faixa: '#9d4edd', fato: '#5c5c6e', cabelo: '#111', ataque: 'fumo', vel: 305, hp: 3,
      falas: ['Fumo, fumo!', 'Já não me vês!', 'Eh eh eh!'] },
    bolhas: { nome: 'a Senhora Bolhas', carro: '#90e0ef', faixa: '#ff8fab', fato: '#ff8fab', cabelo: '#ff4d8d', ataque: 'sabao', vel: 320, hp: 3,
      falas: ['Bolhinhas!', 'Escorrega, escorrega!', 'Plim plim!'] },
    magnetao: { nome: 'o Magnetão', carro: '#d62828', faixa: '#adb5bd', fato: '#d62828', cabelo: '#adb5bd', ataque: 'iman', vel: 295, hp: 4,
      falas: ['Vem cá, carrinho!', 'Íman gigante!', 'Zzzum!'] },
    rochedo: { nome: 'o Rochedo', carro: '#6c757d', faixa: '#a98467', fato: '#8d8d8d', cabelo: '#6c757d', ataque: 'empurra', vel: 265, hp: 6, grande: true,
      falas: ['Sai da frente!', 'Sou de pedra!', 'Uuuh!'] },
    flutuador: { nome: 'o Flutuador', carro: '#4361ee', faixa: '#80ffdb', fato: '#3f37c9', cabelo: '#80ffdb', ataque: 'flutua', vel: 300, hp: 3, escudo: true,
      falas: ['Tudo a flutuar!', 'Uuuh, a girar!', 'O meu escudo é mais forte!'] }
  };
  const ORDEM = ['gargalhada', 'fumaca', 'bolhas', 'magnetao', 'rochedo', 'flutuador'];
  const RONDAS = [['gargalhada', 'flutuador'], ['bolhas', 'magnetao', 'fumaca'], ['gargalhada', 'fumaca', 'bolhas', 'magnetao', 'rochedo', 'flutuador']];
  const CORES_CARRO = ['#e63946', '#f1faee', '#457b9d', '#ffb703', '#8ac926', '#b5838d', '#e76f51', '#4361ee'];
  const CORES_ROUPA = ['#e63946', '#1982c4', '#8ac926', '#ffca3a', '#6a4c93', '#ff924c', '#f15bb5', '#00bbf9'];

  let quart, paredes, redondos;
  let car, moto, heroi, agentes, viloes, pessoas, redes, tartes, nuvens, pocas, parts, textos, falas;
  let cam, ronda, fase, faseT, tempo, falaT, stats, piloto, sa, nId;

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function angDif(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
  function lerpAng(a, b, k) { return a + angDif(a, b) * k; }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 2.6;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.2, cor: cor || '#ffd60a' }); }
  function fala(alvo, txt) { falas = falas.filter(function (f) { return f.alvo !== alvo; }); falas.push({ alvo: alvo, txt: txt, t: 0 }); }
  function classe(nome, on) { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, !!on); }
  function limpaClasses() { if (typeof document !== 'undefined' && document.body) document.body.classList.remove('mn-pe', 'mn-festa', 'mn-mar', 'mn-boca', 'mn-moto', 'mn-poder'); }
  function btn(id) { return typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null; }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function semente(i, j, k) { const s = Math.sin(i * 127.1 + j * 311.7 + (k || 0) * 74.7) * 43758.5453; return s - Math.floor(s); }
  function noPos(i, j) { return { x: i * CEL, y: j * CEL }; }
  function noPerto(x, y) { return [clamp(Math.round(x / CEL), 0, N), clamp(Math.round(y / CEL), 0, N)]; }
  function vivo(v) { return v.estado !== 'preso' && v.estado !== 'policia'; }

  // a zona segura do ecrã (o entalhe do iPhone): os desenhos do HUD no canvas ficam por dentro
  let sonda = null;
  function seguro() {
    if (typeof document === 'undefined' || !document.body || typeof getComputedStyle === 'undefined') return { t: 0, r: 0, b: 0, l: 0 };
    if (!sonda) {
      sonda = document.createElement('div');
      sonda.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(sonda);
    }
    const cs = getComputedStyle(sonda);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  }

  /* =====================================================================
     CONSTRUIR A CIDADE
     ===================================================================== */
  function constroiCidade() {
    quart = []; paredes = []; redondos = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x0 = i * CEL + MEIA, y0 = j * CEL + MEIA, x1 = (i + 1) * CEL - MEIA, y1 = (j + 1) * CEL - MEIA;
      const q = { i: i, j: j, x0: x0, y0: y0, x1: x1, y1: y1, tipo: 'predios', predios: [] };
      const bx0 = x0 + PASSEIO, by0 = y0 + PASSEIO, bx1 = x1 - PASSEIO, by1 = y1 - PASSEIO;
      if (i === GRUTA.i && j === GRUTA.j) {
        q.tipo = 'gruta';
        paredes.push({ x0: bx0, y0: by0, x1: bx1, y1: by1 });
      } else if (i === PRISAO.i && j === PRISAO.j) {
        q.tipo = 'prisao';
        paredes.push({ x0: bx0, y0: by0, x1: bx1, y1: by1 });
      } else if (PARQUES[i + ',' + j]) {
        q.tipo = 'parque';
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        q.fonte = { x: cx, y: cy, r: 52 };
        redondos.push(q.fonte);
        q.arvores = [];
        for (let k = 0; k < 9; k++) {
          const a = k / 9 * TAU + semente(i, j, k), d = 110 + semente(i, j, k + 20) * 60;
          const ar = { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: 22 + semente(i, j, k + 40) * 8 };
          q.arvores.push(ar); redondos.push(ar);
        }
      } else {
        // becos estreitos: o carro cabe, mas à justa
        const k = (i * 3 + j * 5) % 5;
        let rects;
        if (k === 0) { const m = (bx0 + bx1) / 2; rects = [[bx0, by0, m - 46, by1], [m + 46, by0, bx1, by1]]; q.beco = 'v'; }
        else if (k === 2) { const m = (by0 + by1) / 2; rects = [[bx0, by0, bx1, m - 46], [bx0, m + 46, bx1, by1]]; q.beco = 'h'; }
        else rects = [[bx0, by0, bx1, by1]];
        rects.forEach(function (r, n) {
          const p = { x0: r[0], y0: r[1], x1: r[2], y1: r[3] };
          paredes.push(p);
          q.predios.push({ x0: r[0], y0: r[1], x1: r[2], y1: r[3], cor: ['#3d405b', '#463f5e', '#2f3e46', '#4a3b4f', '#3b4252', '#40394a'][Math.floor(semente(i, j, n) * 6)],
            s: semente(i, j, n + 7) });
        });
      }
      quart.push(q);
    }
    // à volta da cidade: o rio, por onde não se passa
    const L = MEIA - 6;
    paredes.push({ x0: -3000, y0: -3000, x1: -L, y1: MUNDO + 3000 });
    paredes.push({ x0: MUNDO + L, y0: -3000, x1: MUNDO + 3000, y1: MUNDO + 3000 });
    paredes.push({ x0: -3000, y0: -3000, x1: MUNDO + 3000, y1: -L });
    paredes.push({ x0: -3000, y0: MUNDO + L, x1: RAMPA.x0, y1: MUNDO + 3000 });
    paredes.push({ x0: RAMPA.x1, y0: MUNDO + L, x1: MUNDO + 3000, y1: MUNDO + 3000 });
    paredes.push({ x0: RAMPA.x0, y0: MUNDO + L + 320, x1: RAMPA.x1, y1: MUNDO + 3000 });
  }

  function naRelva(x, y) {
    const i = Math.floor(x / CEL), j = Math.floor(y / CEL);
    if (!PARQUES[i + ',' + j]) return false;
    const x0 = i * CEL + MEIA + PASSEIO, y0 = j * CEL + MEIA + PASSEIO;
    return x > x0 && x < (i + 1) * CEL - MEIA - PASSEIO && y > y0 && y < (j + 1) * CEL - MEIA - PASSEIO;
  }

  // empurra um círculo para fora das paredes e das árvores; devolve a normal (ou null)
  function empurra(o, r) {
    let nx = 0, ny = 0, bateu = false;
    for (let k = 0; k < paredes.length; k++) {
      const p = paredes[k];
      if (o.x + r < p.x0 || o.x - r > p.x1 || o.y + r < p.y0 || o.y - r > p.y1) continue;
      const cx = clamp(o.x, p.x0, p.x1), cy = clamp(o.y, p.y0, p.y1);
      const dx = o.x - cx, dy = o.y - cy, d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      bateu = true;
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2), f = r - d;
        o.x += dx / d * f; o.y += dy / d * f; nx += dx / d; ny += dy / d;
      } else {
        const l = o.x - p.x0, ri = p.x1 - o.x, t = o.y - p.y0, b = p.y1 - o.y, m = Math.min(l, ri, t, b);
        if (m === l) { o.x = p.x0 - r; nx -= 1; } else if (m === ri) { o.x = p.x1 + r; nx += 1; }
        else if (m === t) { o.y = p.y0 - r; ny -= 1; } else { o.y = p.y1 + r; ny += 1; }
      }
    }
    for (let k = 0; k < redondos.length; k++) {
      const q = redondos[k];
      const dx = o.x - q.x, dy = o.y - q.y, rr2 = r + q.r;
      if (Math.abs(dx) > rr2 || Math.abs(dy) > rr2) continue;
      const d = Math.hypot(dx, dy);
      if (d >= rr2 || d < 1e-6) continue;
      o.x += dx / d * (rr2 - d); o.y += dy / d * (rr2 - d);
      nx += dx / d; ny += dy / d; bateu = true;
    }
    if (!bateu) return null;
    const n = Math.hypot(nx, ny) || 1;
    return { x: nx / n, y: ny / n };
  }

  function livre(x, y, r) { const o = { x: x, y: y }; return !empurra(o, r); }

  /* =====================================================================
     AGENTES NA ESTRADA (trânsito, carros dos vilões, polícia)
     Andam de cruzamento em cruzamento, na faixa da direita.
     ===================================================================== */
  function dirsValidas(i, j) {
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (d) {
      const a = i + d[0], b = j + d[1];
      return a >= 0 && a <= N && b >= 0 && b <= N;
    });
  }
  function pontoAgente(ag) {
    return {
      x: ag.A[0] * CEL + ag.d[0] * ag.s - ag.d[1] * FAIXA * ag.lane,
      y: ag.A[1] * CEL + ag.d[1] * ag.s + ag.d[0] * FAIXA * ag.lane
    };
  }
  function novoAgente(i, j, d, tipo, vmax, cor) {
    const ag = { id: nId++, A: [i, j], d: d, s: rnd(60, CEL - 140), lane: 1, laneAlvo: 1, v: vmax * 0.6, vmax: vmax, tipo: tipo,
      cor: cor || CORES_CARRO[Math.floor(Math.random() * CORES_CARRO.length)], bloqT: 0, ignoraT: 0, ultrapassa: 0, buzina: 0, lento: 0, x: 0, y: 0, a: 0 };
    const p = pontoAgente(ag);
    ag.x = p.x; ag.y = p.y; ag.a = Math.atan2(d[1], d[0]);
    return ag;
  }
  function escolheAoCalhas(ag) {
    const ops = dirsValidas(ag.A[0], ag.A[1]).filter(function (d) { return !(d[0] === -ag.d[0] && d[1] === -ag.d[1]); });
    return ops[Math.floor(Math.random() * ops.length)] || [-ag.d[0], -ag.d[1]];
  }
  function escolheFoge(ag) {
    const ops = dirsValidas(ag.A[0], ag.A[1]).filter(function (d) { return !(d[0] === -ag.d[0] && d[1] === -ag.d[1]); });
    if (!ops.length) return [-ag.d[0], -ag.d[1]];
    const px = quemPersegue().x, py = quemPersegue().y;
    const n0 = noPos(ag.A[0], ag.A[1]);
    if (dist(n0.x, n0.y, px, py) > 1300) return ops[Math.floor(Math.random() * ops.length)];
    let melhor = ops[0], mv = -1e9;
    ops.forEach(function (d) {
      const n = noPos(ag.A[0] + d[0], ag.A[1] + d[1]);
      const v = dist(n.x, n.y, px, py) + rnd(0, 420);
      if (v > mv) { mv = v; melhor = d; }
    });
    return melhor;
  }
  function escolhePara(alvoI, alvoJ) {
    return function (ag) {
      const di = alvoI - ag.A[0], dj = alvoJ - ag.A[1];
      if (!di && !dj) return ag.chegou ? ag.chegou(ag) : escolheAoCalhas(ag);
      const ops = [];
      if (di) ops.push([Math.sign(di), 0]);
      if (dj) ops.push([0, Math.sign(dj)]);
      return ops[Math.floor(Math.random() * ops.length)];
    };
  }
  function quemPersegue() { return heroi.noCarro ? car : heroi; }

  function bloqueado(ag) {
    const dx0 = ag.d[0], dy0 = ag.d[1], rx = -dy0, ry = dx0;
    const olha = 70 + ag.v * 0.25;
    function frente(x, y) {
      const dx = x - ag.x, dy = y - ag.y;
      const al = dx * dx0 + dy * dy0, la = Math.abs(dx * rx + dy * ry);
      return al > 25 && al < olha && la < 46;
    }
    if (heroi.noCarro && frente(car.x, car.y)) return 'heroi';
    if (!heroi.noCarro && frente(heroi.x, heroi.y)) return 'heroi';
    if (ag.ignoraT > 0) return null;
    for (let k = 0; k < agentes.length; k++) {
      const o = agentes[k];
      if (o === ag || o.fora) continue;
      if (frente(o.x, o.y)) return o;
    }
    return null;
  }

  function moveAgente(ag, dt, escolhe) {
    ag.ignoraT = Math.max(0, ag.ignoraT - dt);
    ag.ultrapassa = Math.max(0, ag.ultrapassa - dt);
    ag.lento = Math.max(0, ag.lento - dt);
    ag.buzina = Math.max(0, ag.buzina - dt);
    let b = bloqueado(ag);
    if (ag.tipo === 'vilao') {
      if (b && b !== 'heroi' && !ag.ultrapassa) { ag.ultrapassa = 1.8; }
      if (ag.ultrapassa && b !== 'heroi') b = null;
      ag.laneAlvo = ag.ultrapassa ? -1 : 1;
    }
    if (b) ag.bloqT += dt; else ag.bloqT = 0;
    if (ag.tipo === 'transito' && b === 'heroi' && ag.bloqT > 0.6 && !ag.buzina) {
      ag.buzina = 3; sfx('beep'); fala(ag, 'Pi-pi!');
    }
    if (ag.tipo !== 'vilao' && b && b !== 'heroi' && ag.bloqT > 2.5) { ag.ignoraT = 1.4; ag.bloqT = 0; }
    if (ag.tipo === 'vilao' && b === 'heroi' && ag.bloqT > 0.8) {
      // dá meia-volta e foge para o outro lado
      ag.A = [ag.A[0] + ag.d[0], ag.A[1] + ag.d[1]]; ag.d = [-ag.d[0], -ag.d[1]]; ag.s = CEL - ag.s; ag.bloqT = 0; ag.v = 60;
    }
    const alvoV = b ? 0 : ag.vmax * (ag.lento > 0 ? 0.4 : 1);
    ag.v += clamp(alvoV - ag.v, -1000 * dt, 420 * dt);
    ag.s += ag.v * dt;
    let voltas = 0;
    while (ag.s >= CEL && voltas++ < 3) {
      ag.A = [ag.A[0] + ag.d[0], ag.A[1] + ag.d[1]]; ag.s -= CEL;
      const nd = escolhe(ag);
      if (ag.fora) return;
      ag.d = nd;
    }
    ag.lane += (ag.laneAlvo - ag.lane) * Math.min(1, dt * 3);
    const p = pontoAgente(ag), k = Math.min(1, dt * 8);
    const ox = ag.x, oy = ag.y;
    ag.x += (p.x - ag.x) * k; ag.y += (p.y - ag.y) * k;
    const mx = ag.x - ox, my = ag.y - oy;
    if (mx * mx + my * my > 0.04) ag.a = lerpAng(ag.a, Math.atan2(my, mx), Math.min(1, dt * 10));
  }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    limpaClasses();
    nId = 1; piloto = null; mar = null;
    stats = { poder: 0, moto: 0, mar: 0, bocas: 0, espirros: 0, caudas: 0, peixesLivres: 0, comidos: 0, tempo: 0, batidas: 0, redes: 0, acertos: 0, carrosPartidos: 0, algemados: 0, presos: 0, policia: 0, tartes: 0, desmontes: 0, estrelas: 0, rondas: 0 };
    constroiCidade();
    tempo = 0; falaT = 0;
    const p0 = noPos(GRUTA.i, GRUTA.j + 1);
    car = { x: p0.x + 300, y: p0.y + FAIXA, a: 0, vx: 0, vy: 0, cd: 0, creme: 0, sabao: 0, bumpT: 0, banco: [], volante: 0, gas: false, trava: false, rede: 0, lado: 1 };
    // a moto de corrida fica estacionada atrás do carro, ao pé da gruta
    moto = { x: p0.x + 100, y: p0.y + FAIXA, a: Math.PI, vx: 0, vy: 0, volante: 0, incl: 0, turbo: 0, roda: 0, bumpT: 0, falaT: 0 };
    heroi = { naMoto: false, noCarro: true, x: car.x, y: car.y + 60, a: 0, desmonta: 0, inv: 0, corda: null, cd: 0, anda: 0, alvo: null, seguidores: [] };
    cam = { x: car.x, y: car.y, z: 1 };
    flutuantes = []; ondas = []; poderFlutua = false; poderCd = 0;
    const bj = btn('btnJump'); if (bj) bj.textContent = '⬆';
    redes = []; tartes = []; nuvens = []; pocas = []; parts = []; textos = []; falas = [];
    agentes = []; pessoas = [];
    for (let k = 0; k < DIF.TRANSITO; k++) poeTransito();
    for (let k = 0; k < DIF.PESSOAS; k++) poePessoa();
    ronda = 0;
    comecaRonda(0);
    const bf = btn('btnFire'); if (bf) bf.textContent = '🦇';
    const bd = btn('btnDoor'); if (bd) bd.textContent = '🚪';
    diz('O Morcego Negro! Vamos apanhar os vilões!', true);
    banner('🦇 O MORCEGO NEGRO 🦇', 2600);
  };
  S.exit = function () {
    limpaClasses();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function poeTransito() {
    for (let tent = 0; tent < 30; tent++) {
      const i = Math.floor(Math.random() * (N + 1)), j = Math.floor(Math.random() * (N + 1));
      const ds = dirsValidas(i, j), d = ds[Math.floor(Math.random() * ds.length)];
      const ag = novoAgente(i, j, d, 'transito', rnd(150, 230));
      if (dist(ag.x, ag.y, car.x, car.y) < 500) continue;
      if (agentes.some(function (o) { return dist(o.x, o.y, ag.x, ag.y) < 160; })) continue;
      agentes.push(ag); return;
    }
  }

  function poePessoa() {
    const q = quart[Math.floor(Math.random() * quart.length)];
    const ins = PASSEIO / 2;
    const w = q.x1 - q.x0 - 2 * ins, h = q.y1 - q.y0 - 2 * ins;
    pessoas.push({ q: q, u: Math.random() * 2 * (w + h), w: w, h: h, ins: ins, v: rnd(26, 46) * (Math.random() < 0.5 ? -1 : 1),
      roupa: CORES_ROUPA[Math.floor(Math.random() * CORES_ROUPA.length)], cabelo: ['#3d2b1f', '#e9c46a', '#111', '#a0522d', '#f4a261'][Math.floor(Math.random() * 5)],
      salto: 0, x: 0, y: 0, a: 0, fase: Math.random() * TAU });
  }
  function posPessoa(p) {
    let u = ((p.u % (2 * (p.w + p.h))) + 2 * (p.w + p.h)) % (2 * (p.w + p.h));
    const x0 = p.q.x0 + p.ins, y0 = p.q.y0 + p.ins;
    if (u < p.w) return { x: x0 + u, y: y0, a: 0 };
    u -= p.w; if (u < p.h) return { x: x0 + p.w, y: y0 + u, a: Math.PI / 2 };
    u -= p.h; if (u < p.w) return { x: x0 + p.w - u, y: y0 + p.h, a: Math.PI };
    u -= p.w; return { x: x0, y: y0 + p.h - u, a: -Math.PI / 2 };
  }

  function comecaRonda(r) {
    ronda = r;
    fase = 'jogo'; faseT = 0;
    classe('mn-festa', false);
    const lista = RONDAS[Math.min(r, RONDAS.length - 1)];
    const extra = Math.max(0, r - RONDAS.length + 1);
    viloes = [];
    agentes = agentes.filter(function (a) { return a.tipo === 'transito'; });
    lista.forEach(function (id) { poeVilao(id, extra); });
    stats.rondas = r + 1;
    if (r > 0) { diz('Oh não! Os vilões fugiram pelo túnel! Vamos apanhá-los!', true); banner('RONDA ' + (r + 1), 2200); }
  }

  function poeVilao(id, extra) {
    const def = VILOES[id];
    for (let tent = 0; tent < 60; tent++) {
      const i = Math.floor(Math.random() * (N + 1)), j = Math.floor(Math.random() * (N + 1));
      const n = noPos(i, j);
      if (dist(n.x, n.y, car.x, car.y) < 1400 && tent < 50) continue;
      const ds = dirsValidas(i, j), d = ds[Math.floor(Math.random() * ds.length)];
      const ag = novoAgente(i, j, d, 'vilao', def.vel * DIF.VILAO_V, def.carro);
      ag.v = ag.vmax;
      const v = { id: id, def: def, estado: 'carro', ag: ag, x: ag.x, y: ag.y, a: ag.a, hp: def.hp + (extra || 0), hpMax: def.hp + (extra || 0),
        atk: rnd(2, 4), batT: 0, t: 0, tonto: 0, escudo: !!def.escudo, flutuaT: 0, algT: 0, policia: null, preso: null, falaT: rnd(3, 8) };
      ag.vilao = v;
      agentes.push(ag); viloes.push(v);
      return v;
    }
  }

  /* =====================================================================
     ATUALIZAR
     ===================================================================== */
  function ctl() {
    const I = G.input;
    const o = { volante: 0, gas: false, trava: false, fire: false, porta: false, ax: 0, ay: 0, sobe: false, desce: false };
    if (piloto && !mar) return conduzPiloto(o);
    o.sobe = !!(I.held.jump || I.held.up);
    o.desce = !!(I.held.desliza || I.held.down);
    if (I.held.left) o.volante -= 1;
    if (I.held.right) o.volante += 1;
    o.gas = !!(I.held.gas || I.held.up);
    o.trava = !!(I.held.brake || I.held.down);
    o.fire = !!(I.just.fire);
    o.turbo = !!(I.held.fire);
    o.poder = !!(I.just.jump);
    o.porta = !!(I.just.door || I.just.horn);
    const ax = I.axis();
    o.ax = ax.x; o.ay = ax.y;
    return o;
  }

  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt; stats.tempo += dt; faseT += dt;
    falaT = Math.max(0, falaT - dt);
    const I = G.input;
    const k = ctl();
    if (mar) { atualizaMar(dt, k); return; }

    if (fase === 'jogo') {
      if (heroi.noCarro) atualizaCarro(dt, k);
      else atualizaPe(dt, k);
      if (k.poder) usaPoder();
    } else {
      // na festa o carro vai parando sozinho
      car.vx *= Math.exp(-3 * dt); car.vy *= Math.exp(-3 * dt);
      car.x += car.vx * dt; car.y += car.vy * dt;
      if (faseT > 5.5) comecaRonda(ronda + 1);
    }
    if (G.audio && G.audio.engineSet) G.audio.engineSet(fase !== 'jogo' ? 0 : heroi.noCarro ? clamp(Math.hypot(car.vx, car.vy) / DIF.VMAX, 0.08, 1) : heroi.naMoto ? clamp(Math.hypot(moto.vx, moto.vy) / MOTO.VMAX, 0.1, 1) : 0);

    for (let n = 0; n < agentes.length; n++) {
      const ag = agentes[n];
      // a flutuar e a girar no ar: fica parado lá em cima
      if (ag.flutua > 0) { ag.flutua -= dt; ag.giro = (ag.giro || 0) + dt * 5; if (ag.vilao) { ag.vilao.x = ag.x; ag.vilao.y = ag.y; } continue; }
      if (ag.tipo === 'transito') moveAgente(ag, dt, escolheAoCalhas);
      else if (ag.tipo === 'vilao') moveAgente(ag, dt, escolheFoge);
      else if (ag.tipo === 'policia') atualizaPolicia(ag, dt);
    }
    agentes = agentes.filter(function (a) { return !a.fora; });
    // o Rochedo empurra o trânsito para o lado
    agentes.forEach(function (a) {
      if (a.tipo !== 'vilao' || !a.vilao.def.grande) return;
      agentes.forEach(function (o) {
        if (o === a || o.tipo !== 'transito') return;
        if (dist(a.x, a.y, o.x, o.y) < 110) { o.ignoraT = 0; o.v = 0; o.lento = 1; }
      });
    });

    viloes.forEach(function (v) { atualizaVilao(v, dt); });
    atualizaFlutuantes(dt);
    atualizaPessoas(dt);
    atualizaRedes(dt);
    atualizaTartes(dt);
    nuvens.forEach(function (n) { n.t += dt; n.r += dt * 8; });
    nuvens = nuvens.filter(function (n) { return n.t < n.life; });
    pocas.forEach(function (p) { p.t += dt; });
    pocas = pocas.filter(function (p) { return p.t < p.life; });
    parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-2.2 * dt); p.vy *= Math.exp(-2.2 * dt); p.rot += p.vr * dt; });
    parts = parts.filter(function (p) { return p.t < p.life; });
    textos.forEach(function (tx) { tx.age += dt; tx.y -= 40 * dt; });
    textos = textos.filter(function (tx) { return tx.age < tx.life; });
    falas.forEach(function (f) { f.t += dt; });
    falas = falas.filter(function (f) { return f.t < 1.8; });

    // entregar na prisão
    if (fase === 'jogo') entregas();
    if (fase === 'jogo' && viloes.length && viloes.every(function (v) { return v.estado === 'preso'; })) comecaFesta();

    // câmara: segue o carro (ou o herói) e olha para a frente
    const veic = heroi.noCarro ? car : heroi.naMoto ? moto : null;
    const foco = veic || heroi;
    const vel = veic ? Math.hypot(veic.vx, veic.vy) : 0;
    const base = clamp(Math.min(G.W, G.H) / 640, 0.5, 1.05);
    const zAlvo = base * (heroi.noCarro ? 1 - 0.22 * Math.min(1, vel / DIF.VMAX) : heroi.naMoto ? 1.15 - 0.25 * Math.min(1, vel / MOTO.TURBO) : 1.4);
    cam.z += (zAlvo - cam.z) * Math.min(1, dt * 2);
    const lx = foco.x + (veic ? veic.vx * 0.38 : 0), ly = foco.y + (veic ? veic.vy * 0.38 : 0);
    cam.x += (lx - cam.x) * Math.min(1, dt * 4);
    cam.y += (ly - cam.y) * Math.min(1, dt * 4);
    classe('mn-pe', !heroi.noCarro && !heroi.naMoto);
    classe('mn-moto', !!heroi.naMoto);
    if (I.justPressed('debug9')) desmontaHeroi();
  };

  /* ---------- o TROVÃO NEGRO ---------- */
  function atualizaCarro(dt, k) {
    car.cd = Math.max(0, car.cd - dt);
    car.creme = Math.max(0, car.creme - dt);
    car.sabao = Math.max(0, car.sabao - dt);
    car.bumpT = Math.max(0, car.bumpT - dt);
    car.volante += (k.volante - car.volante) * Math.min(1, dt * 9);
    car.gas = k.gas; car.trava = k.trava;
    const fx = Math.cos(car.a), fy = Math.sin(car.a), rx = -fy, ry = fx;
    let vF = car.vx * fx + car.vy * fy, vL = car.vx * rx + car.vy * ry;
    const relva = naRelva(car.x, car.y);
    const emSabao = pocas.some(function (p) { return dist(p.x, p.y, car.x, car.y) < p.r; });
    if (emSabao && car.sabao <= 0) { fala(car, 'Escorrega!'); sfx('whee'); }
    if (emSabao) car.sabao = 0.8;

    if (k.gas) vF += DIF.ACC * Math.max(0.12, 1 - vF / DIF.VMAX) * dt;
    if (k.trava) {
      if (vF > 30) vF -= DIF.TRAVA * dt;
      else { vF -= DIF.ACC * 0.6 * dt; if (vF < -DIF.RE) vF = -DIF.RE; if (vF < -20 && Math.random() < dt * 2) sfx('re'); }
    }
    if (!k.gas && !k.trava) vF *= Math.exp(-DIF.ATRITO * dt);
    if (relva) vF *= Math.exp(-DIF.RELVA * dt);
    // virar: só vira a andar, e a alta velocidade o volante custa mais
    const vel = Math.abs(vF);
    const vira = DIF.VOLANTE * clamp(vF / 220, -1, 1) * (1 - 0.32 * Math.min(1, vel / DIF.VMAX));
    car.a += car.volante * vira * dt;
    // aderência: o resto da velocidade de lado vai-se perdendo (é isto que faz derrapar)
    let ader = DIF.ADERENCIA;
    if (k.trava && Math.abs(car.volante) > 0.5 && vF > 250) { ader = DIF.DERRAPA; if (Math.random() < dt * 8) fumoPneu(); }
    if (car.sabao > 0) ader = DIF.SABAO;
    vL *= Math.exp(-ader * dt);
    car.vx = fx * vF + rx * vL; car.vy = fy * vF + ry * vL;

    // o íman do Magnetão puxa
    viloes.forEach(function (v) {
      if (v.estado !== 'carro' || v.def.ataque !== 'iman') return;
      const d = dist(car.x, car.y, v.x, v.y);
      if (d < 430 && d > 60) { const f = 320 * (1 - d / 430); car.vx += (v.x - car.x) / d * f * dt; car.vy += (v.y - car.y) / d * f * dt; }
    });

    car.x += car.vx * dt; car.y += car.vy * dt;
    colisoesCarro();
    colisoesFlutuantes();
    // o carro empurra a moto estacionada (não a deita abaixo)
    const dmc = dist(car.x, car.y, moto.x, moto.y);
    if (dmc < 72 && dmc > 1e-3) { moto.x += (moto.x - car.x) / dmc * (72 - dmc); moto.y += (moto.y - car.y) / dmc * (72 - dmc); empurra(moto, MOTO.R); }
    if (car.y > MUNDO + MEIA + 60 && naRampa(car.x)) { entraMar(); return; }

    if (k.fire && car.cd <= 0) disparaRede();
    if (k.porta) saiDoCarro();

    // pegar nos vilões algemados que estão ao pé
    viloes.forEach(function (v) {
      if (v.estado === 'algemado' && dist(v.x, v.y, car.x, car.y) < DIF.BANCO) {
        v.estado = 'banco'; car.banco.push(v); sfx('door');
        fala(car, 'Para o banco de trás!');
        diz('Agora para a prisão! Segue a seta amarela!');
        estrelas(1);
      }
    });
    // as pessoas saltam quando o carro passa
    const vv = Math.hypot(car.vx, car.vy);
    if (vv > 60) pessoas.forEach(function (p) {
      if (p.salto <= 0 && dist(p.x, p.y, car.x, car.y) < 78) {
        p.salto = 0.65; sfx('hop');
        if (Math.random() < 0.35) fala(p, ['Uau!', 'Olá, Morcego!', 'Iupi!'][Math.floor(Math.random() * 3)]);
      }
    });
  }

  function circulosCarro() {
    const fx = Math.cos(car.a), fy = Math.sin(car.a);
    return [{ x: car.x + fx * 33, y: car.y + fy * 33 }, { x: car.x - fx * 33, y: car.y - fy * 33 }];
  }
  function circulosAgente(ag) {
    const L = ag.vilao && ag.vilao.def.grande ? 42 : 30;
    const fx = Math.cos(ag.a), fy = Math.sin(ag.a);
    return [{ x: ag.x + fx * L, y: ag.y + fy * L }, { x: ag.x - fx * L, y: ag.y - fy * L }];
  }

  function colisoesCarro() {
    const R = 31;
    let nx = 0, ny = 0, bateu = false;
    for (let n = 0; n < 2; n++) {
      const fx = Math.cos(car.a), fy = Math.sin(car.a), lado = n === 0 ? 33 : -33;
      const p = { x: car.x + fx * lado, y: car.y + fy * lado };
      const ox = p.x, oy = p.y;
      const nn = empurra(p, R);
      if (nn) { car.x += p.x - ox; car.y += p.y - oy; nx += nn.x; ny += nn.y; bateu = true; }
    }
    if (bateu) resposta(nx, ny, null);
    // contra os outros carros (que não se mexem com o encontrão: é o nosso que ressalta)
    for (let k = 0; k < agentes.length; k++) {
      const ag = agentes[k];
      if (Math.abs(ag.x - car.x) > 160 || Math.abs(ag.y - car.y) > 160) continue;
      const ca = circulosAgente(ag), raio = ag.vilao && ag.vilao.def.grande ? 36 : 27;
      let tx = 0, ty = 0, toca = false;
      const cc = circulosCarro();
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        const dx = cc[a].x - ca[b].x, dy = cc[a].y - ca[b].y, d = Math.hypot(dx, dy), m = R + raio;
        if (d < m && d > 1e-4) { car.x += dx / d * (m - d) * 0.5; car.y += dy / d * (m - d) * 0.5; tx += dx / d; ty += dy / d; toca = true; }
      }
      if (toca) resposta(tx, ty, ag);
    }
  }

  function resposta(nx, ny, ag) {
    const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
    const vn = car.vx * nx + car.vy * ny;
    if (vn >= 0) return;
    car.vx -= (1 + DIF.RICOCHETE) * vn * nx; car.vy -= (1 + DIF.RICOCHETE) * vn * ny;
    car.vx *= 0.82; car.vy *= 0.82;
    // um bocadinho de rodopio, como um carro a sério
    const fx = Math.cos(car.a), fy = Math.sin(car.a);
    car.a += (fx * ny - fy * nx) * Math.min(0.25, -vn / 2000);
    if (-vn > 170 && car.bumpT <= 0) {
      car.bumpT = 0.35; stats.batidas++;
      abana(Math.min(0.6, -vn / 900)); sfx(ag ? 'kick' : 'boing');
      if (-vn > 330) { texto('BUM!', car.x - nx * 40, car.y - ny * 40, '#ffffff'); faiscas(car.x - nx * 36, car.y - ny * 36, 8, '#ffd60a'); }
      if (ag && ag.tipo === 'vilao' && ag.vilao.batT <= 0) {
        ag.vilao.batT = 0.7; ag.lento = 0.9; acertaCarroVilao(ag.vilao, 'encontrão');
      } else if (ag && ag.tipo === 'transito' && !ag.buzina) { ag.buzina = 3; ag.v = 0; sfx('beep'); fala(ag, 'Ei! Cuidado!'); }
    }
  }

  function fumoPneu() {
    const fx = Math.cos(car.a), fy = Math.sin(car.a);
    [-1, 1].forEach(function (l) {
      parts.push({ tipo: 'fumo', x: car.x - fx * 44 - fy * 26 * l, y: car.y - fy * 44 + fx * 26 * l, vx: rnd(-20, 20), vy: rnd(-20, 20), t: 0, life: 0.8, r: 10, rot: 0, vr: 0, cor: 'rgba(220,220,230,' });
    });
  }
  function faiscas(x, y, n, cor) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, s = rnd(80, 300);
      parts.push({ tipo: 'brilho', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(0.3, 0.7), r: rnd(2, 5), rot: 0, vr: 0, cor: cor });
    }
  }
  function tijolos(x, y, n, cores, forca) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, s = rnd(80, forca || 380);
      parts.push({ tipo: 'tijolo', x: x + rnd(-20, 20), y: y + rnd(-14, 14), vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(1.2, 2.0),
        w: rnd(12, 22), h: rnd(8, 12), rot: Math.random() * TAU, vr: rnd(-8, 8), cor: cores[i % cores.length] });
    }
  }

  /* ---------- os morcegos de lata (morcegos-robô a fingir) ---------- */
  function alvosRede() {
    return viloes.filter(function (v) { return v.estado === 'carro' || v.estado === 'pe' || v.estado === 'tonto'; });
  }
  function disparaRede() {
    car.cd = DIF.REDE_CD; stats.redes++;
    car.lado = -car.lado;
    const fx = Math.cos(car.a), fy = Math.sin(car.a);
    const x = car.x + fx * 66 - fy * 18 * car.lado, y = car.y + fy * 66 + fx * 18 * car.lado;
    // ajudinha: procura um vilão à frente
    let alvo = null, melhor = 1e9;
    alvosRede().forEach(function (v) {
      const d = dist(x, y, v.x, v.y);
      const da = Math.abs(angDif(car.a, Math.atan2(v.y - y, v.x - x)));
      if (d < 950 && da < DIF.REDE_AJUDA && d + da * 400 < melhor) { melhor = d + da * 400; alvo = v; }
    });
    const vF = Math.max(0, car.vx * fx + car.vy * fy);
    redes.push({ x: x, y: y, a: car.a, v: DIF.REDE_V + vF, t: 0, alvo: alvo, dono: 'carro' });
    sfx('guincho'); car.rede = 0.12;
  }
  function atualizaRedes(dt) {
    redes.forEach(function (r) {
      r.t += dt;
      const valido = function (v) { return v && (v.estado === 'carro' || v.estado === 'pe' || v.estado === 'tonto'); };
      if (!valido(r.alvo)) {
        // o morcego procura sozinho um vilão à frente dele
        r.alvo = null;
        let md = 520;
        alvosRede().forEach(function (v) {
          const d = dist(r.x, r.y, v.x, v.y);
          if (d < md && Math.abs(angDif(r.a, Math.atan2(v.y - r.y, v.x - r.x))) < 1.2) { md = d; r.alvo = v; }
        });
      }
      if (r.alvo) {
        const quer = Math.atan2(r.alvo.y - r.y, r.alvo.x - r.x);
        r.a += clamp(angDif(r.a, quer), -DIF.REDE_VIRA * dt, DIF.REDE_VIRA * dt);
      }
      r.x += Math.cos(r.a) * r.v * dt; r.y += Math.sin(r.a) * r.v * dt;
      if (!livre(r.x, r.y, 6)) {
        // bate na parede: faz "plim" e volta a voar para o outro lado (só morre se já voou muito)
        if (r.t > 0.5) { r.morta = true; faiscas(r.x, r.y, 5, '#c77dff'); return; }
        r.x -= Math.cos(r.a) * r.v * dt * 2; r.y -= Math.sin(r.a) * r.v * dt * 2; r.a += Math.PI * 0.6;
      }
      for (let k = 0; k < flutuantes.length; k++) {
        const f = flutuantes[k];
        if ((f.estado === 'voa' || f.estado === 'sobe') && f.h > 15 && dist(r.x, r.y, f.x, f.y) < 32) { r.morta = true; faiscas(r.x, r.y, 5, '#80ffdb'); f.vr *= -1.3; return; }
      }
      for (let k = 0; k < viloes.length; k++) {
        const v = viloes[k];
        if (v.estado === 'carro') {
          const raio = v.def.grande ? 66 : 54;
          if (dist(r.x, r.y, v.x, v.y) < raio) { r.morta = true; acertaCarroVilao(v, 'rede'); return; }
        } else if (v.estado === 'pe' || v.estado === 'tonto') {
          if (dist(r.x, r.y, v.x, v.y) < 40) { r.morta = true; algema(v, 'rede'); return; }
        }
      }
      if (r.t > DIF.REDE_T) { r.morta = true; faiscas(r.x, r.y, 3, '#c77dff'); }
    });
    redes = redes.filter(function (r) { return !r.morta; });
  }

  function acertaCarroVilao(v, como) {
    if (v.estado !== 'carro') return;
    if (escudoTrava(v, como)) return;
    v.hp--; stats.acertos++;
    sfx(como === 'rede' ? 'rede' : 'kick');
    v.ag.lento = Math.max(v.ag.lento, como === 'rede' ? 0.8 : 1);
    tijolos(v.x, v.y, 3, [v.def.carro, v.def.faixa], 220);
    texto(v.hp > 0 ? '−1 🧱' : 'CRAC!', v.x, v.y - 50, '#ffd60a');
    estrelas(1);
    if (v.hp <= 0) partirCarro(v);
    else if (Math.random() < 0.5) fala(v, v.def.falas[Math.floor(Math.random() * v.def.falas.length)]);
  }

  function partirCarro(v) {
    stats.carrosPartidos++;
    const ag = v.ag;
    ag.fora = true;
    tijolos(ag.x, ag.y, 26, [v.def.carro, v.def.faixa, '#222', '#ffd60a'], 420);
    sfx('desmonta'); abana(0.5); estrelas(2);
    v.estado = 'tonto'; v.tonto = 1.4; v.x = ag.x; v.y = ag.y; v.a = ag.a; v.ag = null;
    fala(v, 'O meu carro! Desmontou-se!');
    diz('O carro desmontou-se! Atira um morcego a ' + v.def.nome + '!', true);
  }

  function algema(v, como) {
    if (v.estado !== 'pe' && v.estado !== 'tonto') return;
    v.estado = 'algemado'; v.algT = 0; stats.algemados++;
    v.flutuaT = 0;
    if (v.id === 'flutuador') { ganhaPoder(); diz('Apanhaste o Flutuador! Olha, tudo a cair devagarinho!', true); }
    sfx('algemas'); estrelas(2);
    texto('APANHADO!', v.x, v.y - 40, '#80ed99');
    fala(v, 'Ai, os morcegos de lata!');
    diz(heroi.noCarro ? 'Apanhado! Passa ao pé dele com o carro!' : 'Apanhado! Agora leva-o para a prisão!', true);
    if (!heroi.noCarro && dist(heroi.x, heroi.y, v.x, v.y) < 90) segue(v);
    void como;
  }
  function segue(v) {
    v.estado = 'segue'; heroi.seguidores.push(v); sfx('pop');
  }

  /* ---------- os vilões ---------- */
  function atualizaVilao(v, dt) {
    v.t += dt;
    v.batT = Math.max(0, v.batT - dt);
    if (v.estado === 'carro') {
      v.x = v.ag.x; v.y = v.ag.y; v.a = v.ag.a;
      v.falaT -= dt;
      const ameaca = quemPersegue();
      const d = dist(v.x, v.y, ameaca.x, ameaca.y);
      if (v.falaT <= 0 && d < 900) { v.falaT = rnd(5, 9); fala(v, v.def.falas[Math.floor(Math.random() * v.def.falas.length)]); if (v.id === 'gargalhada') sfx('giggle'); }
      v.atk -= dt;
      if (v.atk <= 0 && d < 650 && fase === 'jogo') ataca(v, ameaca);
      return;
    }
    if (v.estado === 'tonto') {
      v.tonto -= dt;
      v.flutuaT = Math.max(0, v.flutuaT - dt);
      if (v.tonto <= 0) v.estado = 'pe';
      return;
    }
    if (v.estado === 'pe') {
      // foge do herói (a pé é mais lento do que o herói)
      const am = quemPersegue();
      let dx = v.x - am.x, dy = v.y - am.y; const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      // um bocadinho de ziguezague
      const z = Math.sin(v.t * 2.3) * 0.5;
      const ax = dx - dy * z, ay = dy + dx * z, an = Math.hypot(ax, ay) || 1;
      const vel = d < 700 ? DIF.PE_VILAO : 60;
      v.x += ax / an * vel * dt; v.y += ay / an * vel * dt;
      v.a = Math.atan2(ay, ax);
      empurra(v, 14);
      v.anda = (v.anda || 0) + dt * vel / 30;
      // encostar-lhe a pé também conta
      if (!heroi.noCarro && heroi.desmonta <= 0 && dist(v.x, v.y, heroi.x, heroi.y) < 38) algema(v, 'encosta');
      v.atk -= dt;
      if (v.id === 'gargalhada' && v.atk <= 0 && d < 420) { ataca(v, am); v.atk = rnd(5, 7); }
      if (v.id === 'flutuador' && v.atk <= 0 && d < 650) ataca(v, am);
      return;
    }
    if (v.estado === 'algemado') {
      v.algT += dt;
      if (!heroi.noCarro && dist(v.x, v.y, heroi.x, heroi.y) < 70) segue(v);
      else if (v.algT > DIF.POLICIA && !v.policia) chamaPolicia(v);
      return;
    }
    if (v.estado === 'segue') {
      const idx = heroi.seguidores.indexOf(v);
      const a = heroi.a + Math.PI;
      const tx = heroi.x + Math.cos(a) * (42 + idx * 34), ty = heroi.y + Math.sin(a) * (42 + idx * 34);
      v.x += (tx - v.x) * Math.min(1, dt * 5); v.y += (ty - v.y) * Math.min(1, dt * 5);
      v.a = heroi.a; v.anda = heroi.anda;
      return;
    }
    if (v.estado === 'banco') { v.x = car.x; v.y = car.y; return; }
    if (v.estado === 'preso') {
      // passeia no pátio da prisão
      const px = PRISAO.i * CEL + CEL / 2, py = PRISAO.j * CEL + CEL / 2;
      const k = ORDEM.indexOf(v.id);
      v.x = px + Math.cos(v.t * 0.4 + k * 1.3) * 70; v.y = py + Math.sin(v.t * 0.4 + k * 1.3) * 60;
      v.a = v.t * 0.4 + k * 1.3 + Math.PI / 2; v.anda = v.t * 3;
    }
  }

  function ataca(v, am) {
    if (v.def.ataque === 'tarte') {
      v.atk = rnd(2.6, 4);
      const tx = am.x + (heroi.noCarro ? car.vx * 0.4 : 0), ty = am.y + (heroi.noCarro ? car.vy * 0.4 : 0);
      const a = Math.atan2(ty - v.y, tx - v.x);
      tartes.push({ x: v.x, y: v.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, t: 0, rot: 0 });
      sfx('whoosh'); stats.tartes++;
      if (Math.random() < 0.5) fala(v, 'Uma tarte para ti!');
    } else if (v.def.ataque === 'fumo') {
      v.atk = 0.9;
      nuvens.push({ x: v.x + rnd(-20, 20), y: v.y + rnd(-20, 20), r: 70, t: 0, life: 6 });
      if (Math.random() < 0.15) sfx('poof');
    } else if (v.def.ataque === 'sabao') {
      v.atk = 1.5;
      pocas.push({ x: v.x - Math.cos(v.a) * 60, y: v.y - Math.sin(v.a) * 60, r: 64, t: 0, life: 9, b: Math.random() * TAU });
      sfx('pop');
    } else if (v.def.ataque === 'flutua') {
      v.atk = 1.1;
      if (!v.avisou) { v.avisou = true; diz('Cuidado! O Flutuador põe tudo a flutuar e tem um escudo! Só a moto de corrida lho parte!', true); }
      poeAFlutuar(v);
    } else if (v.def.ataque === 'iman') {
      v.atk = 4; sfx('zap');
    } else {
      v.atk = 3; sfx('roar');
    }
  }

  function atualizaTartes(dt) {
    tartes.forEach(function (p) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 8;
      if (!livre(p.x, p.y, 8)) { p.morta = true; splat(p.x, p.y); return; }
      if (heroi.noCarro) {
        if (dist(p.x, p.y, car.x, car.y) < 58) {
          p.morta = true; splat(p.x, p.y);
          car.creme = 2.4; sfx('splash'); fala(car, 'Creme no vidro!');
          diz('Ai! Creme no vidro!');
        }
      } else if (heroi.desmonta <= 0 && heroi.inv <= 0 && dist(p.x, p.y, heroi.x, heroi.y) < 30) {
        p.morta = true; splat(p.x, p.y); desmontaHeroi();
      }
      if (p.t > 1.5) { p.morta = true; splat(p.x, p.y); }
    });
    tartes = tartes.filter(function (p) { return !p.morta; });
  }
  function splat(x, y) {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * TAU, s = rnd(40, 160);
      parts.push({ tipo: 'brilho', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.5, r: rnd(4, 8), rot: 0, vr: 0, cor: '#fff3e0' });
    }
  }

  /* ---------- o FLUTUADOR (pedido do Isaac, 2026-12-12) ----------
     "O Manzão faz todo flutuar em todos ... e também defende com o escudo ... tudo a flutuar, a
     girar ... nós podemos passar em moto ... quando apanhamos."
     Vilão inventado: põe TUDO À VOLTA a flutuar e a girar (caixotes, caixotes do lixo, candeeiros,
     pneus, cones e até os carros do trânsito). Tem um ESCUDO: os morcegos e o Trovão Negro batem
     nele e fazem "plim". Só o encontrão da MOTO de corrida parte o escudo; a moto é baixinha e passa
     por baixo das coisas a flutuar, o carro bate nelas e faz BOING. Quando é algemado tudo cai
     devagarinho e fica no chão, sem estragos. Depois disso o herói fica com o poder dele: o 🌀 põe
     os vilões a flutuar e a girar, tontos, e assim ficam fáceis de apanhar. */
  const TIPOS_FLUT = ['caixote', 'lixo', 'candeeiro', 'pneu', 'cone', 'caixote', 'lixo'];
  let flutuantes = [], poderFlutua = false, poderCd = 0, ondas = [];

  function poeAFlutuar(v) {
    const meus = flutuantes.filter(function (f) { return f.dono === v && (f.estado === 'sobe' || f.estado === 'voa'); });
    if (meus.length < 9) {
      const a = Math.random() * TAU, r = rnd(60, 170);
      const f = { tipo: TIPOS_FLUT[Math.floor(Math.random() * TIPOS_FLUT.length)], dono: v, x: v.x + Math.cos(a) * r, y: v.y + Math.sin(a) * r,
        ang: Math.random() * TAU, rad: rnd(120, 210), h: 0, alvoH: rnd(45, 95), rot: 0, vr: rnd(2, 5) * (Math.random() < 0.5 ? -1 : 1), estado: 'sobe', t: 0 };
      if (!livre(f.x, f.y, 4)) { f.x = v.x; f.y = v.y; }
      flutuantes.push(f);
    }
    // os carros do trânsito ao pé dele também sobem e rodam
    agentes.forEach(function (ag) { if (ag.tipo === 'transito' && dist(ag.x, ag.y, v.x, v.y) < 240) ag.flutua = Math.max(ag.flutua || 0, 2.5); });
    if (Math.random() < 0.25) sfx('tornado');
  }

  function atualizaFlutuantes(dt) {
    poderCd = Math.max(0, poderCd - dt);
    flutuantes.forEach(function (f) {
      f.t += dt;
      const v = f.dono;
      const ativo = v && (v.estado === 'carro' || v.estado === 'pe' || v.estado === 'tonto');
      if ((f.estado === 'sobe' || f.estado === 'voa') && !ativo) { f.estado = 'cai'; f.t = 0; }
      if (f.estado === 'sobe' || f.estado === 'voa') {
        f.ang += dt * 0.9;
        const tx = v.x + Math.cos(f.ang) * f.rad, ty = v.y + Math.sin(f.ang) * f.rad;
        f.x += (tx - f.x) * Math.min(1, dt * 2.5); f.y += (ty - f.y) * Math.min(1, dt * 2.5);
        f.h = Math.min(f.alvoH, f.h + dt * 70) + 0;
        if (f.h >= f.alvoH) f.estado = 'voa';
        f.rot += f.vr * dt;
      } else if (f.estado === 'cai') {
        // cai devagarinho e pousa no chão
        f.h -= dt * 38; f.rot += f.vr * dt * 0.4;
        if (f.h <= 0) { f.h = 0; f.estado = 'chao'; f.t = 0; f.rot = Math.round(f.rot / (Math.PI / 2)) * Math.PI / 2; if (Math.random() < 0.3) sfx('hop'); }
      } else if (f.estado === 'chao' && f.t > 25) f.fora = true;
    });
    flutuantes = flutuantes.filter(function (f) { return !f.fora; });
    ondas.forEach(function (o) { o.t += dt; });
    ondas = ondas.filter(function (o) { return o.t < 0.8; });
  }

  // o carro bate nas coisas que flutuam baixinho (a moto passa por baixo)
  function colisoesFlutuantes() {
    for (let k = 0; k < flutuantes.length; k++) {
      const f = flutuantes[k];
      if (f.estado === 'chao' || f.h < 15) continue;
      if (Math.abs(f.x - car.x) > 110 || Math.abs(f.y - car.y) > 110) continue;
      let tx = 0, ty = 0, toca = false;
      circulosCarro().forEach(function (p) {
        const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), m = 31 + 30;
        if (d < m && d > 1e-4) { car.x += dx / d * (m - d) * 0.5; car.y += dy / d * (m - d) * 0.5; tx += dx / d; ty += dy / d; toca = true; }
      });
      if (toca) { resposta(tx, ty, null); f.vr *= -1; }
    }
  }

  function escudoTrava(v, como) {
    // devolve true se o escudo segurou o golpe
    if (!v.escudo) return false;
    if (como === 'moto') {
      v.escudo = false;
      sfx('desmonta'); abana(0.45); estrelas(2);
      faiscas(v.x, v.y, 16, '#80ffdb');
      texto('ESCUDO PARTIDO!', v.x, v.y - 70, '#80ffdb');
      fala(v, 'O meu escudo!');
      diz('Boa! A moto partiu o escudo do Flutuador! Agora já se pode apanhar!', true);
      return false;
    }
    sfx('escudo'); faiscas(v.x, v.y, 6, '#80ffdb');
    texto('PLIM!', v.x, v.y - 60, '#80ffdb');
    if (!v.avisouEscudo || v.t - v.avisouEscudo > 8) {
      v.avisouEscudo = v.t || 0.01;
      fala(v, 'Tenho um escudo!');
      diz('O escudo do Flutuador não deixa! Só a moto de corrida o parte. A moto está ao pé da gruta!', true);
    }
    return true;
  }

  function ganhaPoder() {
    if (poderFlutua) return;
    poderFlutua = true;
    classe('mn-poder', true);
    const bj = btn('btnJump'); if (bj && !mar) bj.textContent = '🌀';
    banner('🌀 PODER DE FLUTUAR 🌀', 2400);
    setTimeout(function () { diz('Agora tens o poder do Flutuador! Carrega no 🌀 e os vilões ficam a flutuar e a girar!', true); }, 1800);
  }

  function usaPoder() {
    if (!poderFlutua || poderCd > 0 || fase !== 'jogo') return;
    poderCd = 3.5; stats.poder++;
    const c0 = heroi.noCarro ? car : heroi;
    ondas.push({ x: c0.x, y: c0.y, t: 0 });
    sfx('magia'); abana(0.2);
    let algum = false;
    viloes.forEach(function (v) {
      if (dist(v.x, v.y, c0.x, c0.y) > 560) return;
      if (v.estado === 'carro') {
        if (v.escudo) { escudoTrava(v, 'poder'); return; }
        v.ag.flutua = 2.4; v.ag.lento = Math.max(v.ag.lento, 2.4); algum = true;
        acertaCarroVilao(v, 'poder');
      } else if (v.estado === 'pe' || v.estado === 'tonto') {
        v.estado = 'tonto'; v.tonto = 3.5; v.flutuaT = 2.2; algum = true;
        fala(v, 'Uiii, estou a girar!');
      }
    });
    agentes.forEach(function (ag) { if (ag.tipo === 'transito' && dist(ag.x, ag.y, c0.x, c0.y) < 420) ag.flutua = Math.max(ag.flutua || 0, 2); });
    if (algum) diz('Tudo a flutuar e a girar! Agora apanha-os!');
  }

  function desenhaFlutuante(c, f, t) {
    const h = f.h;
    // sombra no chão (mais pequena quanto mais alto)
    c.fillStyle = 'rgba(0,0,0,' + (0.35 - Math.min(0.2, h / 400)) + ')';
    c.beginPath(); c.ellipse(f.x, f.y, 18 - Math.min(8, h / 12), 10 - Math.min(5, h / 20), 0, 0, TAU); c.fill();
    c.save(); c.translate(f.x, f.y - h);
    if (f.estado !== 'chao') {
      c.strokeStyle = 'rgba(128,255,219,' + (0.35 + Math.sin(t * 6 + f.ang) * 0.2) + ')'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke();
    }
    c.rotate(f.rot); c.scale(1.5, 1.5);
    if (f.tipo === 'caixote') {
      c.fillStyle = '#b5835a'; c.fillRect(-16, -16, 32, 32);
      c.strokeStyle = '#7f5539'; c.lineWidth = 3; c.strokeRect(-16, -16, 32, 32);
      c.beginPath(); c.moveTo(-16, -16); c.lineTo(16, 16); c.moveTo(16, -16); c.lineTo(-16, 16); c.stroke();
    } else if (f.tipo === 'lixo') {
      circ(c, 0, 0, 16, '#2d6a4f'); circ(c, 0, 0, 12, '#40916c'); c.fillStyle = '#1b4332'; c.fillRect(-10, -2, 20, 4);
    } else if (f.tipo === 'candeeiro') {
      c.fillStyle = '#6c757d'; rr(c, -30, -3, 50, 6, 3); c.fill();
      circ(c, 24, 0, 8, '#ffd60a'); circ(c, 24, 0, 4, '#fff3b0');
    } else if (f.tipo === 'pneu') {
      circ(c, 0, 0, 15, '#1b1b1b'); circ(c, 0, 0, 7, '#495057');
    } else {
      c.fillStyle = '#ff7b00'; c.beginPath(); c.moveTo(0, -16); c.lineTo(12, 14); c.lineTo(-12, 14); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(-7, 0, 14, 4);
    }
    c.restore();
  }

  function desenhaEscudo(c, x, y, r, t) {
    c.save();
    c.globalAlpha = 0.25 + Math.sin(t * 5) * 0.08;
    circ(c, x, y, r, '#80ffdb');
    c.globalAlpha = 0.85;
    c.strokeStyle = '#80ffdb'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r - 7, t * 2, t * 2 + 1.4); c.stroke();
    c.restore();
  }

  function desenhaOndas(c) {
    ondas.forEach(function (o) {
      const k = o.t / 0.8;
      c.strokeStyle = 'rgba(128,255,219,' + (1 - k) + ')'; c.lineWidth = 8 * (1 - k) + 2;
      c.beginPath(); c.arc(o.x, o.y, 40 + k * 520, 0, TAU); c.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + k * 6;
        c.beginPath(); c.arc(o.x, o.y, 30 + k * 380, a, a + 0.5); c.stroke();
      }
    });
  }

  /* ---------- a polícia vem buscar quem ficou algemado ---------- */
  function chamaPolicia(v) {
    // aparece num cruzamento a uns 2 quarteirões, longe da vista
    const n = noPerto(v.x, v.y);
    let melhor = null;
    for (let tent = 0; tent < 30; tent++) {
      const i = clamp(n[0] + Math.round(rnd(-3, 3)), 0, N), j = clamp(n[1] + Math.round(rnd(-3, 3)), 0, N);
      const p = noPos(i, j);
      const dd = dist(p.x, p.y, v.x, v.y);
      if (dd < 700) continue;
      if (!melhor || dd < melhor.d) melhor = { i: i, j: j, d: dd };
    }
    if (!melhor) melhor = { i: n[0], j: n[1] };
    const ds = dirsValidas(melhor.i, melhor.j);
    const ag = novoAgente(melhor.i, melhor.j, ds[0], 'policia', 420, '#f8f9fa');
    ag.s = 0; const p0 = pontoAgente(ag); ag.x = p0.x; ag.y = p0.y;
    ag.busca = v; v.policia = ag;
    agentes.push(ag);
    sfx('sirene');
    diz('Vem aí a polícia buscar ' + v.def.nome + '!');
  }
  function atualizaPolicia(ag, dt) {
    const v = ag.busca;
    if (ag.leva) {
      moveAgente(ag, dt, function (a) {
        if (a.A[0] === PRISAO.i && a.A[1] === PRISAO.j) { a.entrega = true; return [0, 1]; }
        return escolhePara(PRISAO.i, PRISAO.j)(a);
      });
      if (ag.entrega && ag.s > CEL / 2 - 20) {
        ag.fora = true;
        ag.leva.estado = 'preso'; ag.leva.t = 0; stats.presos++; stats.policia++;
        estrelas(2); sfx('prisao');
        if (viloes.some(vivo)) diz('A polícia levou ' + ag.leva.def.nome + ' para a prisão!');
      }
      return;
    }
    if (!v || v.estado !== 'algemado') {
      // já não é preciso: vai-se embora
      moveAgente(ag, dt, escolheAoCalhas);
      ag.semNada = (ag.semNada || 0) + dt;
      if (ag.semNada > 8 && dist(ag.x, ag.y, cam.x, cam.y) > 900) ag.fora = true;
      if (v && v.policia === ag) v.policia = null;
      return;
    }
    const n = noPerto(v.x, v.y);
    moveAgente(ag, dt, escolhePara(n[0], n[1]));
    if (dist(ag.x, ag.y, v.x, v.y) < 170) {
      v.estado = 'policia'; ag.leva = v; v.policia = null;
      sfx('algemas'); fala(ag, 'Para a esquadra!');
    } else if (ag.A[0] === n[0] && ag.A[1] === n[1] && ag.s > CEL * 0.7) {
      // passou ao lado: o polícia sai e vai buscá-lo a pé (num instante)
      v.estado = 'policia'; ag.leva = v; v.policia = null; sfx('algemas');
    }
  }

  function entregas() {
    const perto = heroi.noCarro ? dist(car.x, car.y, PORTAO.x, PORTAO.y) < DIF.PORTAO_R
      : dist(heroi.x, heroi.y, PORTAO.x, PORTAO.y) < DIF.PORTAO_R * 0.7;
    if (!perto) return;
    const lista = heroi.noCarro ? car.banco : heroi.seguidores;
    if (!lista.length) return;
    lista.forEach(function (v) {
      v.estado = 'preso'; v.t = 0; stats.presos++;
      estrelas(5);
      tijolos(PORTAO.x + 60, PORTAO.y, 6, ['#ffd60a', '#80ed99'], 200);
    });
    sfx('prisao'); setTimeout(function () { sfx('tada'); }, 300);
    texto('PRISÃO! +' + (5 * lista.length) + '⭐', PORTAO.x, PORTAO.y - 60, '#80ed99');
    diz(lista.length > 1 ? 'Boa! Ficaram todos na prisão!' : 'Boa! ' + lista[0].def.nome + ' ficou na prisão!', true);
    if (heroi.noCarro) car.banco = []; else heroi.seguidores = [];
  }

  function comecaFesta() {
    fase = 'festa'; faseT = 0;
    classe('mn-festa', true);
    sfx('tada'); setTimeout(function () { sfx('golo'); }, 500);
    estrelas(10);
    diz('A cidade está segura! Boa, Morcego Negro!', true);
  }

  /* ---------- a pé ---------- */
  function saiDoCarro() {
    if (Math.hypot(car.vx, car.vy) > 120) { fala(car, 'Pára primeiro!'); return; }
    const fx = Math.cos(car.a), fy = Math.sin(car.a);
    heroi.noCarro = false;
    // sai pela porta do lado; se houver parede, pelo outro lado
    let ok = false;
    [-1, 1].some(function (l) {
      const x = car.x - fy * 58 * l, y = car.y + fx * 58 * l;
      if (livre(x, y, 16)) { heroi.x = x; heroi.y = y; ok = true; return true; }
      return false;
    });
    if (!ok) { heroi.x = car.x - fx * 80; heroi.y = car.y - fy * 80; empurra(heroi, 16); }
    heroi.a = car.a; heroi.alvo = null;
    car.vx *= 0.3; car.vy *= 0.3;
    // os do banco de trás saem e seguem o herói
    car.banco.forEach(function (v) { v.estado = 'segue'; v.x = heroi.x; v.y = heroi.y; heroi.seguidores.push(v); });
    car.banco = [];
    sfx('door');
  }
  function entraNoCarro() {
    heroi.noCarro = true;
    heroi.seguidores.forEach(function (v) { v.estado = 'banco'; car.banco.push(v); });
    heroi.seguidores = [];
    sfx('door'); sfx('vroom');
  }

  function atualizaPe(dt, k) {
    // o carro parado vai perdendo o balanço
    car.vx *= Math.exp(-4 * dt); car.vy *= Math.exp(-4 * dt);
    car.x += car.vx * dt; car.y += car.vy * dt; colisoesCarro();
    if (heroi.naMoto) { atualizaMoto(dt, k); return; }
    heroi.cd = Math.max(0, heroi.cd - dt);
    heroi.inv = Math.max(0, heroi.inv - dt);
    if (heroi.corda) { heroi.corda.t += dt; if (heroi.corda.t > 0.35) heroi.corda = null; }
    if (heroi.desmonta > 0) {
      heroi.desmonta -= dt;
      if (heroi.desmonta <= 0) { sfx('monta'); fala(heroi, 'Montado outra vez!'); heroi.inv = 2; }
      return;
    }
    const I = G.input;
    // tocar no carro = entrar; tocar noutro sítio = ir para lá
    if (I.tap && !piloto) {
      const w = ecraParaMundo(I.tap.x, I.tap.y);
      if (dist(w.x, w.y, moto.x, moto.y) < 60 && heroi.desmonta <= 0) {
        if (dist(heroi.x, heroi.y, moto.x, moto.y) < 140) { entraNaMoto(); return; }
        heroi.alvo = { x: moto.x, y: moto.y, moto: true };
      } else if (dist(w.x, w.y, car.x, car.y) < 80) {
        if (dist(heroi.x, heroi.y, car.x, car.y) < 140) { entraNoCarro(); return; }
        heroi.alvo = { x: car.x, y: car.y, carro: true };
      } else heroi.alvo = w;
    }
    let ax = k.ax, ay = k.ay;
    if (ax || ay) heroi.alvo = null;
    else if (heroi.alvo) {
      const dx = heroi.alvo.x - heroi.x, dy = heroi.alvo.y - heroi.y, d = Math.hypot(dx, dy);
      if (heroi.alvo.carro && d < 110) { heroi.alvo = null; entraNoCarro(); return; }
      if (heroi.alvo.moto && d < 90) { heroi.alvo = null; entraNaMoto(); return; }
      if (d < 12) heroi.alvo = null; else { ax = dx / d; ay = dy / d; }
    }
    const m = Math.hypot(ax, ay);
    if (m > 0.1) {
      const s = Math.min(1, m);
      heroi.x += ax / m * s * DIF.PE_V * dt; heroi.y += ay / m * s * DIF.PE_V * dt;
      heroi.a = lerpAng(heroi.a, Math.atan2(ay, ax), Math.min(1, dt * 12));
      heroi.anda += dt * 9 * s;
      const ox = heroi.x, oy = heroi.y;
      empurra(heroi, 15);
      if (heroi.y > MUNDO + MEIA - 20 && naRampa(heroi.x)) { heroi.y = MUNDO + MEIA - 20; heroi.alvo = null; fala(heroi, 'Para o mar preciso do carro!'); }
      if (heroi.alvo && Math.hypot(heroi.x - ox, heroi.y - oy) > 1.5 * DIF.PE_V * dt * 0.9) { /* a deslizar na parede */ }
    }
    if (k.fire && heroi.cd <= 0) atiraCorda();
    if (!heroi.viuMoto && dist(heroi.x, heroi.y, moto.x, moto.y) < 260) { heroi.viuMoto = true; diz('Olha a moto de corrida! Vai ao pé dela e carrega na 🚪.', true); }
    if (k.porta) {
      const dm = dist(heroi.x, heroi.y, moto.x, moto.y);
      if (dm < 120 && dm < dist(heroi.x, heroi.y, car.x, car.y)) entraNaMoto();
      else if (dist(heroi.x, heroi.y, car.x, car.y) < 150) entraNoCarro();
      else { heroi.alvo = { x: car.x, y: car.y, carro: true }; fala(heroi, 'Vou ao carro!'); }
    }
  }

  function atiraCorda() {
    heroi.cd = 0.45;
    let alvo = null, md = DIF.CORDA;
    viloes.forEach(function (v) {
      if (v.estado !== 'pe' && v.estado !== 'tonto') return;
      const d = dist(heroi.x, heroi.y, v.x, v.y);
      if (d < md) { md = d; alvo = v; }
    });
    const a = alvo ? Math.atan2(alvo.y - heroi.y, alvo.x - heroi.x) : heroi.a;
    heroi.a = a;
    stats.redes++;
    redes.push({ x: heroi.x + Math.cos(a) * 22, y: heroi.y + Math.sin(a) * 22, a: a, v: DIF.REDE_V * 0.8, t: 0, alvo: alvo, dono: 'pe' });
    sfx('guincho');
  }

  function desmontaHeroi() {
    if (heroi.noCarro || heroi.naMoto || heroi.desmonta > 0) return;
    heroi.desmonta = 1.4; stats.desmontes++;
    tijolos(heroi.x, heroi.y, 12, ['#22223b', '#5a189a', '#ffd60a', '#adb5bd'], 220);
    sfx('desmonta'); abana(0.3);
    fala(heroi, 'Ups! Desmontei-me!');
  }

  function atualizaPessoas(dt) {
    pessoas.forEach(function (p) {
      p.salto = Math.max(0, p.salto - dt);
      p.u += p.v * dt * (p.salto > 0 ? 0 : 1);
      p.fase += dt * 6;
      const q = posPessoa(p);
      p.x = q.x; p.y = q.y; p.a = q.a + (p.v < 0 ? Math.PI : 0);
      if (!heroi.noCarro && p.salto <= 0 && dist(p.x, p.y, heroi.x, heroi.y) < 40 && Math.random() < dt * 0.6) fala(p, 'Olá, Morcego Negro!');
    });
  }

  function ecraParaMundo(sx, sy) {
    return { x: cam.x + (sx - G.W / 2) / cam.z, y: cam.y + (sy - G.H / 2) / cam.z };
  }

  /* ---------- a MOTO DE CORRIDA (pedido do Isaac, 2026-12-09) ----------
     "Tem que ser uma moto tipo de corrida, que nós temos que ficar inclinados à moto e ir com muita
     velocidade. E a moto não dispara, só acelera."
     Fica estacionada ao pé da gruta. O herói vai deitado sobre o depósito e a moto inclina-se nas
     curvas. É mais rápida do que o Trovão Negro e o botão 💨 é o TURBO (no lugar dos morcegos: a
     moto não dispara). Apanha vilões aos encontrões: o carro do vilão perde tijolos e quem vai a pé
     fica algemado ao tocar-lhe. Bater numa parede faz BOING e ricochete, nunca há acidente.
     Enquanto vai de moto o herói conta como "a pé" (heroi.noCarro é falso), com heroi.naMoto, e
     a posição dele segue a moto: assim os algemados seguem-no e entram na prisão como a pé. */
  /* "Nós conseguimos andar na moto muito fácil" → "Mais difícil" (Isaac, 2026-12-31): mais rápida, derrapa, o turbo
     aquece, deitar-se demais nas curvas a fundo faz tremer e cair, e bater com força desmonta-a (monta-se sozinha). */
  const MOTO = { VMAX: 1150, TURBO: 1650, ACC: 900, TURBO_ACC: 1700, TRAVA: 1350, RE: 140, ATRITO: 0.5, VIRA: 3.2, ADER: 3.3, ADER_TURBO: 1.9, R: 22, RICOCHETE: 0.5,
    AQUECE: 2.4, ARREFECE: 3.2, DEITA_V: 950, DEITA_T: 0.8, CAI: 600, QUEDA: 1.5, FORCA: 260 };

  function caiDaMoto(porque) {
    const m = moto; if (m.queda > 0 || m.inv > 0) return;
    m.queda = MOTO.QUEDA; m.vx = m.vy = 0; m.incl = 0; m.turbo = 0; m.treme = 0; stats.quedas = (stats.quedas || 0) + 1;
    tijolos(m.x, m.y, 20, ['#7b2cbf', '#22223b', '#111118', '#e0aaff', '#ffd60a'], 360); sfx('desmonta'); abana(0.5); texto('CATRAPUM!', m.x, m.y - 50, '#ffd60a');
    if (!m.disse || Math.random() < 0.3) { m.disse = true; diz(porque === 'curva' ? 'Deitaste-te demais! Trava antes da curva!' : 'Bateste com força! Trava antes das paredes!', true); }
  }

  function entraNaMoto() {
    heroi.naMoto = true; heroi.alvo = null; heroi.corda = null;
    moto.vx = moto.vy = 0; moto.incl = 0; moto.queda = 0; moto.treme = 0; moto.calor = 0; moto.quente = false; moto.inv = 0;
    heroi.x = moto.x; heroi.y = moto.y; heroi.a = moto.a;
    stats.moto++;
    sfx('vroom');
    const bf = btn('btnFire'); if (bf) bf.textContent = '💨';
    fala(heroi, 'Vrrrum!');
    diz('A moto de corrida! É muito rápida e derrapa! Trava antes das curvas!', true);
  }
  function saiDaMoto() {
    if (Math.hypot(moto.vx, moto.vy) > 120) { fala(heroi, 'Pára primeiro!'); return; }
    heroi.naMoto = false;
    const fx = Math.cos(moto.a), fy = Math.sin(moto.a);
    let ok = false;
    [-1, 1].some(function (l) {
      const x = moto.x - fy * 44 * l, y = moto.y + fx * 44 * l;
      if (livre(x, y, 16)) { heroi.x = x; heroi.y = y; ok = true; return true; }
      return false;
    });
    if (!ok) { heroi.x = moto.x - fx * 70; heroi.y = moto.y - fy * 70; empurra(heroi, 16); }
    moto.vx = moto.vy = 0; moto.incl = 0; moto.turbo = 0;
    const bf = btn('btnFire'); if (bf) bf.textContent = '🦇';
    sfx('door');
  }

  function atualizaMoto(dt, k) {
    const m = moto;
    m.bumpT = Math.max(0, m.bumpT - dt);
    m.falaT = Math.max(0, m.falaT - dt);
    m.inv = Math.max(0, (m.inv || 0) - dt);
    if (m.queda > 0) {      // em peças: monta-se sozinha no mesmo sítio
      m.queda -= dt; m.calor = 0; m.quente = false; heroi.x = m.x; heroi.y = m.y;
      if (m.queda <= 0) { m.inv = 1.4; sfx('monta'); fala(heroi, 'Montada outra vez!'); }
      return;
    }
    m.volante += (k.volante - m.volante) * Math.min(1, dt * 10);
    const fx = Math.cos(m.a), fy = Math.sin(m.a), rx = -fy, ry = fx;
    let vF = m.vx * fx + m.vy * fy, vL = m.vx * rx + m.vy * ry;
    m.calor = clamp((m.calor || 0) + (k.turbo && !m.quente ? dt / MOTO.AQUECE : -dt / MOTO.ARREFECE), 0, 1);
    if (m.calor >= 1 && !m.quente) { m.quente = true; sfx('poof'); fala(heroi, 'O turbo aqueceu!'); }
    if (m.quente && m.calor < 0.35) m.quente = false;
    const turbo = !!k.turbo && !m.quente;
    const vmax = turbo ? MOTO.TURBO : MOTO.VMAX;
    if (k.gas || k.turbo) vF += (turbo ? MOTO.TURBO_ACC : MOTO.ACC) * Math.max(0.1, 1 - vF / vmax) * dt;
    if (vF > vmax) vF -= (vF - vmax) * Math.min(1, dt * 1.5);
    if (k.trava) {
      if (vF > 30) vF -= MOTO.TRAVA * dt;
      else { vF -= 320 * dt; if (vF < -MOTO.RE) vF = -MOTO.RE; }
    }
    if (!k.gas && !k.turbo && !k.trava) vF *= Math.exp(-MOTO.ATRITO * dt);
    if (naRelva(m.x, m.y)) vF *= Math.exp(-1.2 * dt);
    const vel = Math.abs(vF);
    // a moto vira bem (é leve), mas a fundo o guiador custa mais
    const vira = MOTO.VIRA * clamp(vF / 200, -1, 1) * (1 - 0.4 * Math.min(1, vel / MOTO.TURBO));
    m.a += m.volante * vira * dt;
    vL *= Math.exp(-(turbo ? MOTO.ADER_TURBO : MOTO.ADER) * dt);
    if (Math.abs(vL) > 260 && Math.random() < dt * 24) parts.push({ tipo: 'brilho', x: m.x - fx * 30, y: m.y - fy * 30, vx: rnd(-40, 40), vy: rnd(-40, 40), t: 0, life: 0.4, r: rnd(3, 6), rot: 0, vr: 0, cor: '#cfd3e6' });
    // deitar-se a fundo numa curva comprida: primeiro treme, depois cai
    m.treme = Math.max(0, (m.treme || 0) + (vel > MOTO.DEITA_V && Math.abs(m.volante) > 0.75 ? dt : -dt * 2.5));
    if (m.treme > MOTO.DEITA_T) { caiDaMoto('curva'); return; }
    m.vx = fx * vF + rx * vL; m.vy = fy * vF + ry * vL;
    // inclina-se para dentro da curva, mais quanto mais depressa
    const inclAlvo = m.volante * clamp(vel / 650, 0, 1) * 0.8;
    m.incl += (inclAlvo - m.incl) * Math.min(1, dt * 6);
    m.roda += vF * dt * 0.05;
    m.turbo = turbo && vF > 150 ? Math.min(1, m.turbo + dt * 4) : Math.max(0, m.turbo - dt * 3);
    if (m.turbo > 0.3 && Math.random() < dt * 30) {
      parts.push({ tipo: 'brilho', x: m.x - fx * 52 + rnd(-4, 4), y: m.y - fy * 52 + rnd(-4, 4), vx: -fx * rnd(120, 260) + rnd(-30, 30), vy: -fy * rnd(120, 260) + rnd(-30, 30),
        t: 0, life: rnd(0.2, 0.45), r: rnd(3, 6), rot: 0, vr: 0, cor: Math.random() < 0.5 ? '#ff9f1c' : '#ffd60a' });
    }

    m.x += m.vx * dt; m.y += m.vy * dt;
    colisoesMoto();
    // o mar é só para o carro (que vira submarino)
    if (m.y > MUNDO + MEIA - 30 && naRampa(m.x)) {
      m.y = MUNDO + MEIA - 30; m.vy = -Math.abs(m.vy) * 0.3;
      if (m.falaT <= 0) { m.falaT = 3; fala(heroi, 'Para o mar preciso do carro!'); }
    }
    heroi.x = m.x; heroi.y = m.y; heroi.a = m.a;

    const vv = Math.hypot(m.vx, m.vy);
    if (vv > 60) pessoas.forEach(function (p) {
      if (p.salto <= 0 && dist(p.x, p.y, m.x, m.y) < 64) {
        p.salto = 0.65; sfx('hop');
        if (Math.random() < 0.4) fala(p, ['Que rápido!', 'Uau, a moto!', 'Vrum vrum!'][Math.floor(Math.random() * 3)]);
      }
    });
    if (k.porta) saiDaMoto();
  }

  function colisoesMoto() {
    const m = moto, R = MOTO.R;
    const nn = empurra(m, R);
    if (nn) respostaMoto(nn.x, nn.y, null);
    const toca = function (ox, oy, raio, ag) {
      const dx = m.x - ox, dy = m.y - oy, d = Math.hypot(dx, dy), mm = R + raio;
      if (d < mm && d > 1e-4) { m.x += dx / d * (mm - d); m.y += dy / d * (mm - d); respostaMoto(dx / d, dy / d, ag); return true; }
      return false;
    };
    for (let n = 0; n < agentes.length; n++) {
      const ag = agentes[n];
      if (Math.abs(ag.x - m.x) > 150 || Math.abs(ag.y - m.y) > 150) continue;
      const raio = ag.vilao && ag.vilao.def.grande ? 36 : 27;
      circulosAgente(ag).some(function (p) { return toca(p.x, p.y, raio, ag); });
    }
    circulosCarro().some(function (p) { return toca(p.x, p.y, 31, 'carro'); });
  }

  function respostaMoto(nx, ny, ag) {
    const m = moto;
    const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
    const vn = m.vx * nx + m.vy * ny;
    if (vn >= 0) return;
    m.vx -= (1 + MOTO.RICOCHETE) * vn * nx; m.vy -= (1 + MOTO.RICOCHETE) * vn * ny;
    m.vx *= 0.8; m.vy *= 0.8;
    const fx = Math.cos(m.a), fy = Math.sin(m.a);
    m.a += (fx * ny - fy * nx) * Math.min(0.3, -vn / 1800);
    const vilao = ag && ag !== 'carro' && ag.tipo === 'vilao';
    if (!vilao && -vn > MOTO.CAI && !(m.inv > 0)) { stats.batidas++; caiDaMoto('parede'); return; }
    if (-vn > 170 && m.bumpT <= 0) {
      m.bumpT = 0.35; stats.batidas++;
      abana(Math.min(0.5, -vn / 1000)); sfx(ag && ag !== 'carro' ? 'kick' : 'boing');
      if (-vn > 330) { texto('BOING!', m.x - nx * 30, m.y - ny * 30, '#ffffff'); faiscas(m.x - nx * 26, m.y - ny * 26, 6, '#ffd60a'); }
      if (vilao && ag.vilao.batT <= 0 && -vn > MOTO.FORCA) {
        ag.vilao.batT = 0.7; ag.lento = 0.9; acertaCarroVilao(ag.vilao, 'moto');
      } else if (ag && ag !== 'carro' && ag.tipo === 'transito' && !ag.buzina) { ag.buzina = 3; ag.v = 0; sfx('beep'); fala(ag, 'Ei! Cuidado!'); }
    }
  }

  // a moto vista de cima: o herói vai deitado sobre o depósito, com a cabeça lá à frente
  function desenhaMoto(c, m, t, comHeroi) {
    if (m.queda > 0.3) return;      // está em peças
    if (m.inv > 0 && Math.sin(t * 30) > 0.5) return;
    const S2 = 1.4, inc = (m.incl || 0) + (m.treme > 0.15 ? Math.sin(t * 55) * m.treme * 0.5 : 0);
    c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.scale(S2, S2);
    // farol: um cone de luz à frente
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(50, 0, 6, 50, 0, 260);
    gl.addColorStop(0, 'rgba(255,250,210,0.35)'); gl.addColorStop(1, 'rgba(255,250,210,0)');
    c.fillStyle = gl; c.beginPath(); c.moveTo(46, -5); c.lineTo(280, -80); c.lineTo(280, 80); c.lineTo(46, 5); c.closePath(); c.fill();
    c.restore();
    // anel por baixo para se ver bem onde está a moto
    c.strokeStyle = 'rgba(199,125,255,' + (comHeroi ? 0.7 : 0.45) + ')'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(4, 0, 54, 30, 0, 0, TAU); c.stroke();
    // sombra (vai para o lado de fora da curva)
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(2, -inc * 10 + 4, 46, 14, 0, 0, TAU); c.fill();
    // chama do turbo
    if (m.turbo > 0) {
      const L = 18 + m.turbo * 30 + Math.sin(t * 50) * 6;
      c.fillStyle = 'rgba(255,159,28,' + (0.5 + m.turbo * 0.5) + ')';
      c.beginPath(); c.moveTo(-40, -5); c.lineTo(-40 - L, 0); c.lineTo(-40, 5); c.closePath(); c.fill();
      c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(-40, -3); c.lineTo(-40 - L * 0.55, 0); c.lineTo(-40, 3); c.closePath(); c.fill();
    }
    // inclinação: tudo encosta para dentro da curva e fica mais estreito
    c.translate(0, inc * 7); c.scale(1, 1 - Math.abs(inc) * 0.3);
    // rodas (com riscas a rodar)
    [[-30, 0], [31, 0]].forEach(function (p) {
      c.fillStyle = '#111'; rr(c, p[0] - 12, -5, 24, 10, 4); c.fill();
      c.fillStyle = '#555'; for (let k = 0; k < 2; k++) { const x = p[0] - 10 + ((m.roda * 20 + k * 10) % 20); c.fillRect(x, -5, 2, 10); }
    });
    // escape e guarda-lamas
    c.fillStyle = '#adb5bd'; rr(c, -40, 6, 18, 5, 2); c.fill();
    // carenagem de corrida: comprida, preta e roxa, com o bico à frente
    c.fillStyle = '#5a189a';
    c.beginPath(); c.moveTo(-30, -9); c.lineTo(20, -11); c.quadraticCurveTo(44, -8, 48, 0); c.quadraticCurveTo(44, 8, 20, 11); c.lineTo(-30, 9); c.closePath(); c.fill();
    c.strokeStyle = '#e0aaff'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#c77dff'; c.beginPath(); c.moveTo(-26, -3); c.lineTo(40, -2); c.lineTo(40, 2); c.lineTo(-26, 3); c.closePath(); c.fill();
    // asas de morcego na carenagem
    c.fillStyle = '#3c096c';
    c.beginPath(); c.moveTo(-6, -10); c.lineTo(-22, -20); c.lineTo(-16, -9); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-6, 10); c.lineTo(-22, 20); c.lineTo(-16, 9); c.closePath(); c.fill();
    // vidro e farol
    c.fillStyle = 'rgba(76,201,240,0.7)'; c.beginPath(); c.ellipse(30, 0, 7, 9, 0, 0, TAU); c.fill();
    circ(c, 46, 0, 3.5, '#fff3b0');
    // guiador
    c.strokeStyle = '#adb5bd'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, -14); c.lineTo(22, 14); c.stroke();
    if (comHeroi) {
      const vel = Math.hypot(m.vx, m.vy);
      // a capa esvoaça para trás, mais comprida quanto mais depressa
      const capa = 20 + Math.min(1, vel / 900) * 26, ond = Math.sin(t * 18) * (3 + vel / 200);
      c.fillStyle = '#111118';
      c.beginPath(); c.moveTo(-2, -9); c.quadraticCurveTo(-capa * 0.6, -14 + ond, -capa, -8 + ond); c.lineTo(-capa - 4, 8 - ond); c.quadraticCurveTo(-capa * 0.6, 14 - ond, -2, 9); c.closePath(); c.fill();
      c.strokeStyle = '#7b2cbf'; c.lineWidth = 2; c.stroke();
      // pernas dobradas para trás e o corpo deitado sobre o depósito
      c.fillStyle = '#22223b';
      rr(c, -24, -11, 16, 6, 3); c.fill(); rr(c, -24, 5, 16, 6, 3); c.fill();
      c.beginPath(); c.ellipse(2, 0, 17, 9, 0, 0, TAU); c.fill();
      // braços esticados até ao guiador
      c.strokeStyle = '#22223b'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(8, -7); c.lineTo(21, -12); c.moveTo(8, 7); c.lineTo(21, 12); c.stroke();
      circ(c, 22, -12, 3, '#1b1b2f'); circ(c, 22, 12, 3, '#1b1b2f');
      // cabeça baixinha, lá à frente, com as orelhas do capuz
      c.save(); c.translate(17, 0);
      circ(c, 0, 0, 8.5, '#22223b');
      c.fillStyle = '#22223b';
      c.beginPath(); c.moveTo(-3, -5); c.lineTo(-12, -11); c.lineTo(2, -8); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-3, 5); c.lineTo(-12, 11); c.lineTo(2, 8); c.closePath(); c.fill();
      circ(c, 4, 0, 3, '#ffd60a');
      c.restore();
      emblema(c, -4, 0, 5);
    }
    c.restore();
  }

  // o mostrador da moto: a moto vista de trás a inclinar-se e a velocidade
  function mostradorMoto(c, t) {
    // ecrã baixo (telemóvel deitado): o mostrador vai para cima ao meio, senão fica debaixo do 🌀
    const baixo = G.H < 520, w = 140, h = 78;
    const m = moto, x0 = baixo ? G.W / 2 - w / 2 : sa.l + 14, y0 = baixo ? sa.t + 8 : sa.t + 120;
    const vel = Math.hypot(m.vx, m.vy);
    c.save();
    c.fillStyle = 'rgba(72,84,150,0.85)'; rr(c, x0, y0, w, h, 12); c.fill();
    c.strokeStyle = m.turbo > 0.3 ? '#ff9f1c' : 'rgba(157,78,221,0.9)'; c.lineWidth = 3; c.stroke();
    // a moto de trás, inclinada
    if (m.treme > 0.15) { c.strokeStyle = '#ff3b30'; c.lineWidth = 5; rr(c, x0, y0, w, h, 12); c.stroke(); }
    c.save(); c.translate(x0 + 34, y0 + 64); c.rotate((m.incl || 0) + (m.treme > 0.15 ? Math.sin(t * 55) * m.treme * 0.4 : 0));
    c.fillStyle = '#111'; rr(c, -5, -14, 10, 18, 4); c.fill();          // roda
    c.fillStyle = '#7b2cbf'; rr(c, -11, -30, 22, 18, 6); c.fill();      // carenagem
    c.strokeStyle = '#e0aaff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#111118'; c.beginPath(); c.ellipse(0, -38, 13, 8, 0, 0, TAU); c.fill();   // costas deitadas
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#22223b';
    circ(c, 0, -47, 7, '#22223b');                                     // cabeça baixa
    c.beginPath(); c.moveTo(-5, -51); c.lineTo(-7, -60); c.lineTo(-1, -53); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(5, -51); c.lineTo(7, -60); c.lineTo(1, -53); c.closePath(); c.fill();
    circ(c, 0, -22, 3, '#ff4d6d');                                     // farolim
    c.restore();
    // barra da velocidade
    const bx = x0 + 64, by = y0 + 14, bh = h - 28, kk = clamp(vel / MOTO.TURBO, 0, 1);
    c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, bx, by, 18, bh, 6); c.fill();
    c.fillStyle = kk > 0.72 ? '#ff9f1c' : '#9d4edd'; rr(c, bx, by + bh * (1 - kk), 18, bh * kk, 6); c.fill();
    G.gfx.label(c, '' + Math.round(vel / 6), x0 + 115, y0 + 36, 20, '#ffffff', 'center', '#1b1b2f');
    // o calor do turbo
    c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, bx + 21, by, 6, bh, 3); c.fill(); c.fillStyle = m.quente ? '#ff3b30' : '#ffb703'; const cl = bh * (m.calor || 0); if (cl > 1) { rr(c, bx + 21, by + bh - cl, 6, cl, 3); c.fill(); }
    G.gfx.label(c, m.quente ? '🔥' : m.turbo > 0.3 ? '💨' : 'km/h', x0 + 115, y0 + 58, m.turbo > 0.3 ? 20 : 12, '#ffffff', 'center', '#1b1b2f');
    c.restore();
  }

  /* ---------- piloto automático (para testar) ---------- */
  function alvoPiloto() {
    const lista = heroi.noCarro ? car.banco : heroi.seguidores;
    if (lista.length) return { x: PORTAO.x, y: PORTAO.y, tipo: 'prisao' };
    let melhor = null, md = 1e9;
    viloes.forEach(function (v) {
      if (!vivo(v) || v.estado === 'banco' || v.estado === 'segue') return;
      const d = dist(car.x, car.y, v.x, v.y);
      if (d < md) { md = d; melhor = v; }
    });
    return melhor ? { x: melhor.x, y: melhor.y, tipo: 'vilao', v: melhor } : null;
  }
  function conduzPiloto(o) {
    if (!heroi.noCarro) { o.porta = true; return o; }
    const alvo = alvoPiloto();
    if (!alvo) return o;
    piloto.preso = piloto.preso || 0;
    piloto.re = Math.max(0, (piloto.re || 0) - 1 / 60);
    const vel = Math.hypot(car.vx, car.vy);
    if (vel < 40) piloto.preso += 1 / 60; else piloto.preso = 0;
    if (piloto.preso > 1.2) { piloto.re = 0.9; piloto.preso = 0; piloto.reLado = Math.random() < 0.5 ? -1 : 1; }
    if (piloto.re > 0) { o.trava = true; o.volante = piloto.reLado; return o; }
    // caminho pelas ruas: de cruzamento em cruzamento
    const dAlvo = dist(car.x, car.y, alvo.x, alvo.y);
    let wx, wy;
    const nc = noPerto(car.x, car.y), na = noPerto(alvo.x, alvo.y);
    const mesmaRua = (Math.abs(car.x - alvo.x) < 70 || Math.abs(car.y - alvo.y) < 70);
    if (dAlvo < 260 || (mesmaRua && dAlvo < 700 && livreLinha(car.x, car.y, alvo.x, alvo.y))) { wx = alvo.x; wy = alvo.y; }
    else {
      if (!piloto.no || dist(car.x, car.y, piloto.no[0] * CEL, piloto.no[1] * CEL) < 95) {
        const base = piloto.no && dist(car.x, car.y, piloto.no[0] * CEL, piloto.no[1] * CEL) < 95 ? piloto.no : nc;
        const di = na[0] - base[0], dj = na[1] - base[1];
        if (!di && !dj) piloto.no = base;
        else if (Math.abs(di) >= Math.abs(dj)) piloto.no = [base[0] + Math.sign(di), base[1]];
        else piloto.no = [base[0], base[1] + Math.sign(dj)];
        if (!piloto.no.ok && dist(car.x, car.y, base[0] * CEL, base[1] * CEL) > 140) piloto.no = base;
      }
      wx = piloto.no[0] * CEL; wy = piloto.no[1] * CEL;
    }
    const quer = Math.atan2(wy - car.y, wx - car.x);
    const da = angDif(car.a, quer);
    o.volante = clamp(da * 2.2, -1, 1);
    const dw = dist(car.x, car.y, wx, wy);
    let vAlvo = Math.abs(da) > 0.7 ? 170 : (dw < 260 ? 320 : 620);
    if (alvo.tipo === 'vilao' && alvo.v.estado === 'algemado' && dAlvo < 300) vAlvo = 200;
    if (vel < vAlvo) o.gas = true; else if (vel > vAlvo + 90) o.trava = true;
    if (alvo.tipo === 'vilao' && (alvo.v.estado === 'carro' || alvo.v.estado === 'pe' || alvo.v.estado === 'tonto') && dAlvo < 800 &&
      Math.abs(angDif(car.a, Math.atan2(alvo.y - car.y, alvo.x - car.x))) < 0.45) o.fire = car.cd <= 0;
    return o;
  }
  function livreLinha(x0, y0, x1, y1) {
    const n = Math.ceil(dist(x0, y0, x1, y1) / 40);
    for (let i = 1; i < n; i++) if (!livre(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 20)) return false;
    return true;
  }

  /* =====================================================================
     DESENHAR
     ===================================================================== */
  S.draw = function (c, t) {
    const W = G.W, H = G.H;
    sa = seguro();
    if (mar) { desenhaMar(c, t); return; }
    c.fillStyle = '#0b1d33'; c.fillRect(0, 0, W, H);
    const z = cam.z;
    c.save();
    c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cam.x, -cam.y);
    const vx0 = cam.x - W / 2 / z - 60, vx1 = cam.x + W / 2 / z + 60, vy0 = cam.y - H / 2 / z - 60, vy1 = cam.y + H / 2 / z + 60;
    const ve = function (x0, y0, x1, y1) { return x1 > vx0 && x0 < vx1 && y1 > vy0 && y0 < vy1; };

    desenhaChao(c, t, ve, vx0, vy0, vx1, vy1);
    pocas.forEach(function (p) { if (ve(p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r)) desenhaPoca(c, p, t); });
    flutuantes.forEach(function (f) { if (f.estado === 'chao' && ve(f.x - 40, f.y - 40, f.x + 40, f.y + 40)) desenhaFlutuante(c, f, t); });
    pessoas.forEach(function (p) { if (p.salto <= 0 && ve(p.x - 20, p.y - 20, p.x + 20, p.y + 20)) boneco(c, p.x, p.y, p.a, { roupa: p.roupa, cabelo: p.cabelo }, Math.sin(p.fase), 1); });
    viloes.forEach(function (v) {
      if ((v.estado === 'preso') && ve(v.x - 30, v.y - 30, v.x + 30, v.y + 30)) boneco(c, v.x, v.y, v.a, lookVilao(v), Math.sin(v.anda || 0), 1);
    });
    desenhaPrisaoTopo(c, t, ve);
    agentes.forEach(function (ag) { if (ve(ag.x - 90, ag.y - 90, ag.x + 90, ag.y + 90)) desenhaAgente(c, ag, t); });
    viloes.forEach(function (v) {
      if (!ve(v.x - 40, v.y - 40, v.x + 40, v.y + 40)) return;
      if (v.estado === 'pe' || v.estado === 'tonto' || v.estado === 'algemado' || v.estado === 'segue') {
        const lv = v.flutuaT > 0 ? 34 * Math.min(1, v.flutuaT * 2) : 0;
        if (lv) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(v.x, v.y, 14, 8, 0, 0, TAU); c.fill(); }
        boneco(c, v.x, v.y - lv, v.a + (lv ? t * 8 : 0), lookVilao(v), v.estado === 'pe' || v.estado === 'segue' ? Math.sin(v.anda || 0) : 0, v.def.grande ? 1.35 : 1.1);
        if (v.estado === 'tonto') for (let i = 0; i < 3; i++) G.gfx.star(c, v.x + Math.cos(t * 5 + i * 2.1) * 22, v.y + Math.sin(t * 5 + i * 2.1) * 22, 6, '#ffd60a', t);
        if (v.estado === 'algemado' || v.estado === 'segue') {
          algemas(c, v.x, v.y - 26, t);
          for (let k = 0; k < 2; k++) {
            const a = t * 3 + k * Math.PI;
            morcegoLata(c, v.x + Math.cos(a) * 34, v.y + Math.sin(a) * 26, a + Math.PI / 2, t * 25 + k, 1.2);
          }
        }
        if (v.estado === 'algemado' && heroi.noCarro) {
          c.strokeStyle = 'rgba(128,237,153,' + (0.5 + Math.sin(t * 6) * 0.3) + ')'; c.lineWidth = 4;
          c.beginPath(); c.arc(v.x, v.y, 46 + Math.sin(t * 6) * 5, 0, TAU); c.stroke();
        }
      }
    });
    desenhaCarro(c, car.x, car.y, car.a, t, { gas: car.gas && heroi.noCarro, trava: car.trava && heroi.noCarro, vazio: !heroi.noCarro, banco: car.banco, rede: car.rede, volante: car.volante });
    desenhaMoto(c, moto, t, !!heroi.naMoto);
    if (!heroi.noCarro && !heroi.naMoto) desenhaHeroiPe(c, t);
    viloes.forEach(function (v) { if (v.escudo && v.estado === 'carro' && ve(v.x - 90, v.y - 90, v.x + 90, v.y + 90)) desenhaEscudo(c, v.x, v.y - (v.ag && v.ag.flutua > 0 ? 30 : 0), 76, t); });
    flutuantes.forEach(function (f) { if (f.estado !== 'chao' && ve(f.x - 40, f.y - 140, f.x + 40, f.y + 40)) desenhaFlutuante(c, f, t); });
    desenhaOndas(c);
    car.rede = Math.max(0, car.rede - 1 / 60);
    // luzes: faróis e candeeiros por cima de tudo (modo "lighter")
    desenhaLuzes(c, t, ve, vx0, vy0, vx1, vy1);
    pessoas.forEach(function (p) {
      if (p.salto > 0 && ve(p.x - 30, p.y - 30, p.x + 30, p.y + 30)) {
        const h = Math.sin((1 - p.salto / 0.65) * Math.PI);
        c.save(); c.globalAlpha = 0.35; circ(c, p.x, p.y, 12, '#000'); c.restore();
        boneco(c, p.x + h * 6, p.y - h * 26, p.a, { roupa: p.roupa, cabelo: p.cabelo, bracosCima: true }, 0, 1 + h * 0.35);
      }
    });
    redes.forEach(function (r) { desenhaRede(c, r, t); });
    tartes.forEach(function (p) { desenhaTarte(c, p); });
    if (heroi.corda) {
      c.strokeStyle = '#e9c46a'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(heroi.x, heroi.y);
      const k = Math.min(1, heroi.corda.t / 0.15);
      c.lineTo(heroi.x + (heroi.corda.x - heroi.x) * k, heroi.y + (heroi.corda.y - heroi.y) * k); c.stroke();
    }
    nuvens.forEach(function (n) { if (ve(n.x - n.r, n.y - n.r, n.x + n.r, n.y + n.r)) desenhaNuvem(c, n, t); });
    desenhaParts(c);
    textos.forEach(function (tx) {
      c.save(); c.globalAlpha = 1 - tx.age / tx.life;
      G.gfx.label(c, tx.t, tx.x, tx.y, 30, tx.cor, 'center', '#1b1b2f');
      c.restore();
    });
    falas.forEach(function (f) {
      const a = f.alvo;
      if (!a || a.fora) return;
      const x = a.x, y = a.y - 60;
      if (!ve(x - 100, y - 40, x + 100, y + 40)) return;
      c.save(); c.globalAlpha = f.t > 1.5 ? (1.8 - f.t) / 0.3 : 1;
      balao(c, x, y, f.txt);
      c.restore();
    });
    c.restore();

    // a noite: escurece os cantos do ecrã
    const foco = heroi.noCarro ? car : heroi;
    const fx = W / 2 + (foco.x - cam.x) * z, fy = H / 2 + (foco.y - cam.y) * z;
    const g = c.createRadialGradient(fx, fy, Math.min(W, H) * 0.3, fx, fy, Math.max(W, H) * 0.8);
    g.addColorStop(0, 'rgba(5,8,30,0)'); g.addColorStop(1, 'rgba(5,8,30,0.55)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    if (car.creme > 0 && heroi.noCarro) desenhaCreme(c, W, H, car.creme);
    if (fase === 'jogo') setaGuia(c, t, fx, fy);
    hud(c, t);
    if (fase === 'festa') desenhaFesta(c, t, W, H);
  };

  /* ---------- o chão da cidade ---------- */
  function desenhaChao(c, t, ve, vx0, vy0, vx1, vy1) {
    // o rio à volta
    c.fillStyle = '#123a5e'; c.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    c.fillStyle = 'rgba(120,180,255,0.12)';
    for (let y = Math.floor(vy0 / 60) * 60; y < vy1; y += 60) for (let x = Math.floor(vx0 / 140) * 140; x < vx1; x += 140) {
      const o = Math.sin(t * 1.5 + x * 0.01 + y * 0.03) * 14;
      c.fillRect(x + o, y, 50, 3);
    }
    // asfalto
    c.fillStyle = '#2b2e38';
    c.fillRect(-MEIA, -MEIA, MUNDO + 2 * MEIA, MUNDO + 2 * MEIA);
    // cais à beira-rio
    c.strokeStyle = '#8d99ae'; c.lineWidth = 8;
    c.strokeRect(-MEIA + 4, -MEIA + 4, MUNDO + 2 * MEIA - 8, MUNDO + 2 * MEIA - 8);
    desenhaRampa(c, t);
    // traços das faixas
    c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.setLineDash([34, 30]);
    for (let i = 0; i <= N; i++) {
      const x = i * CEL;
      if (x > vx0 - 10 && x < vx1 + 10) { c.beginPath(); c.moveTo(x, Math.max(vy0, -MEIA)); c.lineTo(x, Math.min(vy1, MUNDO + MEIA)); c.stroke(); }
      const y = i * CEL;
      if (y > vy0 - 10 && y < vy1 + 10) { c.beginPath(); c.moveTo(Math.max(vx0, -MEIA), y); c.lineTo(Math.min(vx1, MUNDO + MEIA), y); c.stroke(); }
    }
    c.setLineDash([]);
    // quarteirões
    quart.forEach(function (q) {
      if (!ve(q.x0 - 40, q.y0 - 40, q.x1 + 40, q.y1 + 40)) return;
      passadeiras(c, q);
      // passeio
      c.fillStyle = '#5c6070'; rr(c, q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0, 10); c.fill();
      c.strokeStyle = '#7d8295'; c.lineWidth = 3; c.stroke();
      if (q.tipo === 'parque') desenhaParque(c, q, t);
      else if (q.tipo === 'gruta') desenhaGruta(c, q, t);
      else if (q.tipo === 'prisao') desenhaPrisao(c, q, t);
      else {
        if (q.beco) {
          c.fillStyle = '#25272f';
          if (q.beco === 'v') c.fillRect((q.x0 + q.x1) / 2 - 46, q.y0 + PASSEIO, 92, q.y1 - q.y0 - 2 * PASSEIO);
          else c.fillRect(q.x0 + PASSEIO, (q.y0 + q.y1) / 2 - 46, q.x1 - q.x0 - 2 * PASSEIO, 92);
        }
        q.predios.forEach(function (p) { desenhaPredio(c, p, t); });
      }
    });
  }
  function passadeiras(c, q) {
    c.fillStyle = 'rgba(240,240,240,0.5)';
    // uma passadeira em cada canto, a atravessar a rua de cima e a da esquerda
    for (let k = 0; k < 5; k++) {
      c.fillRect(q.x0 + 8 + k * 14, q.y0 - MEIA * 2 + 22, 8, MEIA * 2 - 44);
      c.fillRect(q.x0 - MEIA * 2 + 22, q.y0 + 8 + k * 14, MEIA * 2 - 44, 8);
    }
  }
  function desenhaPredio(c, p, t) {
    const w = p.x1 - p.x0, h = p.y1 - p.y0;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(p.x0 + 10, p.y0 + 10, w, h);
    c.fillStyle = p.cor; c.fillRect(p.x0, p.y0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 6; c.strokeRect(p.x0 + 3, p.y0 + 3, w - 6, h - 6);
    // pinos de Lego no telhado
    c.fillStyle = 'rgba(255,255,255,0.07)';
    for (let x = p.x0 + 30; x < p.x1 - 20; x += 52) for (let y = p.y0 + 30; y < p.y1 - 20; y += 52) {
      c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill();
    }
    // claraboias acesas (a cidade à noite)
    const n = 3 + Math.floor(p.s * 4);
    for (let k = 0; k < n; k++) {
      const sx = p.x0 + 26 + semente(p.x0, p.y0, k) * (w - 70), sy = p.y0 + 26 + semente(p.y0, p.x0, k) * (h - 60);
      const acesa = semente(k, p.x0, 3) > 0.35;
      c.fillStyle = acesa ? (Math.sin(t * 0.7 + k) > -0.8 ? '#ffd166' : '#b08a2a') : '#1d2433';
      c.fillRect(sx, sy, 26, 18);
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.strokeRect(sx, sy, 26, 18);
    }
    // depósito de água e ar condicionado
    circ(c, p.x0 + w * (0.25 + p.s * 0.5), p.y0 + h * 0.7, 22, '#6b705c');
    circ(c, p.x0 + w * (0.25 + p.s * 0.5), p.y0 + h * 0.7, 14, '#a5a58d');
    c.fillStyle = '#8d99ae'; c.fillRect(p.x1 - 60, p.y0 + 20, 38, 30);
    c.fillStyle = '#5c677d'; c.beginPath(); c.arc(p.x1 - 41, p.y0 + 35, 10, 0, TAU); c.fill();
  }
  function desenhaParque(c, q, t) {
    c.fillStyle = '#2d6a4f'; c.fillRect(q.x0 + PASSEIO, q.y0 + PASSEIO, q.x1 - q.x0 - 2 * PASSEIO, q.y1 - q.y0 - 2 * PASSEIO);
    c.fillStyle = '#40916c';
    for (let k = 0; k < 20; k++) circ(c, q.x0 + 40 + semente(q.i, q.j, k) * (q.x1 - q.x0 - 80), q.y0 + 40 + semente(q.j, q.i, k) * (q.y1 - q.y0 - 80), 10, '#40916c');
    // caminho de terra
    c.strokeStyle = '#b08968'; c.lineWidth = 16;
    c.beginPath(); c.arc(q.fonte.x, q.fonte.y, 100, 0, TAU); c.stroke();
    // a fonte
    circ(c, q.fonte.x, q.fonte.y, q.fonte.r, '#adb5bd');
    circ(c, q.fonte.x, q.fonte.y, q.fonte.r - 9, '#48cae4');
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU + t, r = 12 + (t * 30 + k * 7) % 26;
      circ(c, q.fonte.x + Math.cos(a) * r, q.fonte.y + Math.sin(a) * r, 4, 'rgba(255,255,255,0.8)');
    }
    q.arvores.forEach(function (a) {
      circ(c, a.x + 6, a.y + 6, a.r, 'rgba(0,0,0,0.3)');
      circ(c, a.x, a.y, a.r, '#1b4332');
      circ(c, a.x - a.r * 0.25, a.y - a.r * 0.25, a.r * 0.6, '#52b788');
      circ(c, a.x - a.r * 0.35, a.y - a.r * 0.35, a.r * 0.22, '#95d5b2');
    });
  }
  function desenhaGruta(c, q, t) {
    const x0 = q.x0 + PASSEIO, y0 = q.y0 + PASSEIO, w = q.x1 - q.x0 - 2 * PASSEIO, h = q.y1 - q.y0 - 2 * PASSEIO;
    // um monte de rocha escura com a garagem do Trovão Negro
    c.fillStyle = '#1a1a24'; rr(c, x0, y0, w, h, 60); c.fill();
    c.fillStyle = '#2a2a38';
    for (let k = 0; k < 10; k++) circ(c, x0 + 40 + semente(k, 1, 2) * (w - 80), y0 + 40 + semente(k, 2, 1) * (h - 80), 30 + semente(k, 3, 3) * 30, '#262633');
    // porta da garagem (virada para a rua de baixo)
    c.fillStyle = '#3c096c'; c.fillRect(x0 + w / 2 - 80, y0 + h - 34, 160, 34);
    c.strokeStyle = '#9d4edd'; c.lineWidth = 3;
    for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x0 + w / 2 - 80, y0 + h - 34 + k * 7); c.lineTo(x0 + w / 2 + 80, y0 + h - 34 + k * 7); c.stroke(); }
    emblema(c, x0 + w / 2, y0 + h / 2 - 10, 70 + Math.sin(t * 2) * 3);
    G.gfx.label(c, 'GRUTA', x0 + w / 2, y0 + h / 2 + 90, 34, '#e0aaff', 'center', '#10002b');
  }
  function desenhaPrisao(c, q, t) {
    const x0 = q.x0 + PASSEIO, y0 = q.y0 + PASSEIO, w = q.x1 - q.x0 - 2 * PASSEIO, h = q.y1 - q.y0 - 2 * PASSEIO;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x0 + 10, y0 + 10, w, h);
    c.fillStyle = '#495057'; c.fillRect(x0, y0, w, h);
    // pátio
    c.fillStyle = '#8d99ae'; c.fillRect(x0 + 60, y0 + 60, w - 120, h - 120);
    c.strokeStyle = '#343a40'; c.lineWidth = 3;
    for (let x = x0 + 60; x <= x0 + w - 60; x += 32) { c.beginPath(); c.moveTo(x, y0 + 60); c.lineTo(x, y0 + h - 60); c.stroke(); }
    // torres nos cantos com luz a rodar
    [[x0 + 25, y0 + 25], [x0 + w - 25, y0 + 25], [x0 + 25, y0 + h - 25], [x0 + w - 25, y0 + h - 25]].forEach(function (p) {
      circ(c, p[0], p[1], 24, '#343a40'); circ(c, p[0], p[1], 10, '#ffd60a');
    });
    // portão do lado da rua (a oeste)
    c.fillStyle = '#1d3557'; c.fillRect(x0 - 6, y0 + h / 2 - 70, 26, 140);
    c.strokeStyle = '#a8dadc'; c.lineWidth = 3;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x0 - 6, y0 + h / 2 - 60 + k * 24); c.lineTo(x0 + 20, y0 + h / 2 - 60 + k * 24); c.stroke(); }
    G.gfx.label(c, 'PRISÃO', x0 + w / 2, y0 + 34, 34, '#ffffff', 'center', '#1d3557');
  }
  function desenhaPrisaoTopo(c, t) {
    // a zona de entrega: um círculo amarelo a piscar à frente do portão
    const tem = (heroi.noCarro ? car.banco : heroi.seguidores).length > 0;
    c.save();
    c.globalAlpha = tem ? 0.55 + Math.sin(t * 6) * 0.25 : 0.22;
    c.strokeStyle = '#ffd60a'; c.lineWidth = 8; c.setLineDash([22, 16]);
    c.beginPath(); c.arc(PORTAO.x, PORTAO.y, DIF.PORTAO_R * 0.75, 0, TAU); c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  function desenhaLuzes(c, t, ve) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    // candeeiros nos cruzamentos
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const x = i * CEL + MEIA - 10, y = j * CEL + MEIA - 10;
      if (!ve(x - 120, y - 120, x + 120, y + 120)) continue;
      const g = c.createRadialGradient(x, y, 4, x, y, 120);
      g.addColorStop(0, 'rgba(255,210,120,0.35)'); g.addColorStop(1, 'rgba(255,210,120,0)');
      c.fillStyle = g; c.fillRect(x - 120, y - 120, 240, 240);
    }
    // faróis do Trovão Negro
    const fx = Math.cos(car.a), fy = Math.sin(car.a);
    if (heroi.noCarro) {
      const x = car.x + fx * 60, y = car.y + fy * 60;
      const g = c.createRadialGradient(x, y, 10, x, y, 380);
      g.addColorStop(0, 'rgba(255,250,210,0.45)'); g.addColorStop(1, 'rgba(255,250,210,0)');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(x - fy * 22, y + fx * 22);
      c.lineTo(x + Math.cos(car.a + 0.38) * 380, y + Math.sin(car.a + 0.38) * 380);
      c.lineTo(x + Math.cos(car.a - 0.38) * 380, y + Math.sin(car.a - 0.38) * 380);
      c.lineTo(x + fy * 22, y - fx * 22); c.closePath(); c.fill();
    }
    // sirenes da polícia
    agentes.forEach(function (ag) {
      if (ag.tipo !== 'policia' || !ve(ag.x - 150, ag.y - 150, ag.x + 150, ag.y + 150)) return;
      const azul = Math.sin(t * 14) > 0;
      const g = c.createRadialGradient(ag.x, ag.y, 4, ag.x, ag.y, 140);
      g.addColorStop(0, azul ? 'rgba(60,120,255,0.5)' : 'rgba(255,50,60,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(ag.x - 140, ag.y - 140, 280, 280);
    });
    c.restore();
  }

  /* ---------- bonecos de Lego vistos de cima ---------- */
  function boneco(c, x, y, a, o, passo, esc) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(esc || 1, esc || 1);
    // pernas (aparecem a andar)
    if (passo) {
      c.fillStyle = o.calcas || '#1d3557';
      c.fillRect(-4 + passo * 7, -8, 10, 7); c.fillRect(-4 - passo * 7, 1, 10, 7);
    }
    if (o.capa) {
      c.fillStyle = o.capa;
      c.beginPath(); c.moveTo(-2, -15); c.lineTo(-24 - Math.abs(passo || 0) * 4, -19); c.lineTo(-26, 0); c.lineTo(-24 - Math.abs(passo || 0) * 4, 19); c.lineTo(-2, 15); c.closePath(); c.fill();
      c.strokeStyle = o.capaBorda || 'rgba(255,255,255,0.15)'; c.lineWidth = 2; c.stroke();
    }
    // tronco e braços
    c.fillStyle = o.roupa || '#e63946';
    rr(c, -8, -15, 16, 30, 5); c.fill();
    const br = o.bracosCima ? 10 : (passo || 0) * 5;
    circ(c, 2 + br, -17, 5.5, o.roupa || '#e63946'); circ(c, 2 - br, 17, 5.5, o.roupa || '#e63946');
    circ(c, 7 + br, -17, 3.6, o.maos || '#ffd60a'); circ(c, 7 - br, 17, 3.6, o.maos || '#ffd60a');
    // cabeça com o pino de Lego
    circ(c, 0, 0, 9.5, o.cara || '#ffd60a');
    if (o.cabelo) { c.fillStyle = o.cabelo; c.beginPath(); c.arc(-1, 0, 9.8, Math.PI * 0.5, Math.PI * 1.5); c.fill(); }
    if (o.extra) o.extra(c);
    else circ(c, 0, 0, 4.2, 'rgba(255,255,255,0.35)');
    c.restore();
  }
  function lookHeroi() {
    return { roupa: '#22223b', capa: '#111118', capaBorda: '#7b2cbf', calcas: '#22223b', maos: '#1b1b2f', cara: '#22223b',
      extra: function (c) {
        // orelhas pontiagudas do capuz
        c.fillStyle = '#22223b';
        c.beginPath(); c.moveTo(-3, -6); c.lineTo(-13, -12); c.lineTo(2, -9); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-3, 6); c.lineTo(-13, 12); c.lineTo(2, 9); c.closePath(); c.fill();
        circ(c, 5, 0, 3.5, '#ffd60a');   // a cara de Lego espreita à frente
        circ(c, 0, 0, 3.6, 'rgba(255,255,255,0.18)');
      } };
  }
  function lookVilao(v) {
    const d = v.def;
    const o = { roupa: d.fato, calcas: '#333', cabelo: null };
    if (v.id === 'gargalhada') o.extra = function (c) {
      c.fillStyle = d.cabelo;
      [-7, 0, 7].forEach(function (k) { circ(c, -4, k, 6, d.cabelo); });
      circ(c, 8, 0, 3.2, '#e63946');   // nariz de palhaço
    };
    else if (v.id === 'fumaca') o.extra = function (c) { circ(c, 0, 0, 12, '#111'); circ(c, 0, 0, 8, '#222'); c.fillStyle = '#9d4edd'; c.fillRect(-2, -8, 3, 16); };
    else if (v.id === 'bolhas') o.extra = function (c) {
      c.fillStyle = d.cabelo; c.beginPath(); c.arc(-1, 0, 9.8, Math.PI * 0.5, Math.PI * 1.5); c.fill();
      c.strokeStyle = 'rgba(200,240,255,0.9)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.stroke();
    };
    else if (v.id === 'magnetao') o.extra = function (c) {
      c.strokeStyle = '#d62828'; c.lineWidth = 6; c.beginPath(); c.arc(-2, 0, 9, Math.PI * 0.6, Math.PI * 1.4, true); c.stroke();
      c.fillStyle = '#e9ecef'; c.fillRect(4, -11, 5, 5); c.fillRect(4, 6, 5, 5);
    };
    else if (v.id === 'flutuador') o.extra = function (c) {
      // cabelo em remoinho e óculos de mergulhador do ar
      c.strokeStyle = d.cabelo; c.lineWidth = 3; c.beginPath(); c.arc(-2, 0, 7, 0, Math.PI * 1.6); c.stroke();
      c.fillStyle = '#ffffff'; c.fillRect(4, -6, 4, 5); c.fillRect(4, 1, 4, 5);
    };
    else if (v.id === 'rochedo') { o.cara = '#8d8d8d'; o.maos = '#6c757d'; o.extra = function (c) { circ(c, -3, -3, 3, '#6c757d'); circ(c, 3, 4, 2.5, '#6c757d'); }; }
    return o;
  }
  function desenhaHeroiPe(c, t) {
    if (heroi.desmonta > 0) {
      // as peças voltam a juntar-se
      const k = 1 - heroi.desmonta / 1.4;
      c.save(); c.globalAlpha = 0.3 + k * 0.5;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + t * 2, r = (1 - k) * 40;
        c.fillStyle = ['#22223b', '#5a189a', '#ffd60a'][i % 3];
        c.fillRect(heroi.x + Math.cos(a) * r - 6, heroi.y + Math.sin(a) * r - 4, 12, 8);
      }
      c.restore();
      return;
    }
    boneco(c, heroi.x, heroi.y, heroi.a, lookHeroi(), Math.sin(heroi.anda), 1.5);
    // anel por baixo para se ver bem quem é o herói
    c.strokeStyle = 'rgba(199,125,255,0.6)'; c.lineWidth = 3;
    c.beginPath(); c.arc(heroi.x, heroi.y, 36, 0, TAU); c.stroke();
  }
  function algemas(c, x, y, t) {
    c.strokeStyle = '#ced4da'; c.lineWidth = 3;
    c.beginPath(); c.arc(x - 6, y + Math.sin(t * 4) * 2, 5, 0, TAU); c.stroke();
    c.beginPath(); c.arc(x + 6, y + Math.sin(t * 4) * 2, 5, 0, TAU); c.stroke();
  }

  /* ---------- carros ---------- */
  function rodas(c, L, Wd, cor) {
    c.fillStyle = cor || '#111';
    [[L * 0.3, 1], [L * 0.3, -1], [-L * 0.3, 1], [-L * 0.3, -1]].forEach(function (p) { rr(c, p[0] - 13, p[1] * (Wd / 2 - 4) - 6, 26, 12, 4); c.fill(); });
  }
  function pinos(c, x0, y0, nx, ny, esp, cor) {
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      circ(c, x0 + i * esp, y0 + j * esp, esp * 0.32, cor);
      circ(c, x0 + i * esp - 1.5, y0 + j * esp - 1.5, esp * 0.12, 'rgba(255,255,255,0.35)');
    }
  }
  function desenhaCarro(c, x, y, a, t, o) {
    const L = 124, Wd = 64;
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, -L / 2 + 6, -Wd / 2 + 6, L, Wd, 14); c.fill();
    rodas(c, L, Wd + 14, '#0d0d12');
    // barbatanas de morcego atrás
    c.fillStyle = '#3c096c';
    c.beginPath(); c.moveTo(-L / 2 + 30, -Wd / 2); c.lineTo(-L / 2 - 12, -Wd / 2 - 12); c.lineTo(-L / 2 + 4, -Wd / 2 + 10); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-L / 2 + 30, Wd / 2); c.lineTo(-L / 2 - 12, Wd / 2 + 12); c.lineTo(-L / 2 + 4, Wd / 2 - 10); c.closePath(); c.fill();
    // corpo
    c.fillStyle = '#23232e'; rr(c, -L / 2, -Wd / 2, L, Wd, 14); c.fill();
    c.strokeStyle = '#9d4edd'; c.lineWidth = 3; c.stroke();
    // riscas roxas
    c.fillStyle = '#5a189a'; c.fillRect(-L / 2 + 8, -5, L - 16, 10);
    // capot com o emblema da lua
    emblema(c, L / 2 - 26, 0, 13);
    // canhões das redes
    [-18, 18].forEach(function (s) {
      c.fillStyle = '#495057'; c.fillRect(L / 2 - 18, s - 4, 26, 8);
      if (o.rede > 0) circ(c, L / 2 + 10, s, 6, '#e0aaff');
    });
    // vidro e cockpit
    c.fillStyle = '#4cc9f0'; c.globalAlpha = 0.55; rr(c, -4, -Wd / 2 + 9, 30, Wd - 18, 8); c.fill(); c.globalAlpha = 1;
    if (!o.vazio) {
      c.save(); c.translate(6, 0); c.scale(0.95, 0.95);
      boneco(c, 0, 0, 0, lookHeroi(), 0, 0.85);
      c.restore();
    }
    // passageiros algemados no banco de trás
    (o.banco || []).forEach(function (v, i) {
      c.save(); c.translate(-24 - (i % 2) * 14, (i % 2 ? 1 : -1) * 12); c.scale(0.7, 0.7);
      boneco(c, 0, 0, 0, lookVilao(v), 0, 1); c.restore();
    });
    // pinos de Lego na traseira
    pinos(c, -L / 2 + 14, -Wd / 2 + 14, 2, 3, 18, '#2f2f3d');
    // escape: chama quando acelera
    if (o.gas) {
      const f = 16 + Math.sin(t * 40) * 6;
      c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(-L / 2, -8); c.lineTo(-L / 2 - f, 0); c.lineTo(-L / 2, 8); c.closePath(); c.fill();
      c.fillStyle = '#ffd60a'; c.beginPath(); c.moveTo(-L / 2, -4); c.lineTo(-L / 2 - f * 0.6, 0); c.lineTo(-L / 2, 4); c.closePath(); c.fill();
    }
    // luzes de travão
    c.fillStyle = o.trava ? '#ff4d4d' : '#7a1d1d';
    c.fillRect(-L / 2 - 2, -Wd / 2 + 6, 5, 10); c.fillRect(-L / 2 - 2, Wd / 2 - 16, 5, 10);
    // faróis
    circ(c, L / 2 - 3, -Wd / 2 + 10, 5, '#fff3b0'); circ(c, L / 2 - 3, Wd / 2 - 10, 5, '#fff3b0');
    c.restore();
  }

  function desenhaAgente(c, ag, t) {
    const v = ag.vilao;
    const grande = v && v.def.grande;
    const L = grande ? 140 : 100, Wd = grande ? 70 : 52;
    const lift = ag.flutua > 0 ? 30 * Math.min(1, ag.flutua * 2) : 0;
    if (lift) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(ag.x, ag.y, L * 0.45, Wd * 0.45, ag.a, 0, TAU); c.fill(); }
    c.save(); c.translate(ag.x, ag.y - lift); c.rotate(ag.a + (lift ? (ag.giro || 0) : 0));
    if (lift) { c.strokeStyle = 'rgba(128,255,219,0.6)'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, L * 0.62, Wd * 0.75, 0, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, -L / 2 + 5, -Wd / 2 + 5, L, Wd, 10); c.fill();
    rodas(c, L, Wd + 10);
    const cor = ag.tipo === 'policia' ? '#f8f9fa' : ag.cor;
    c.fillStyle = cor; rr(c, -L / 2, -Wd / 2, L, Wd, 10); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.stroke();
    if (ag.tipo === 'policia') {
      c.fillStyle = '#1d3557'; c.fillRect(-L / 2 + 6, -Wd / 2, L - 12, 8); c.fillRect(-L / 2 + 6, Wd / 2 - 8, L - 12, 8);
      const azul = Math.sin(t * 14) > 0;
      c.fillStyle = azul ? '#3a86ff' : '#7a1d1d'; c.fillRect(-6, -14, 10, 12);
      c.fillStyle = azul ? '#1d1d6a' : '#ff3b3b'; c.fillRect(-6, 2, 10, 12);
      if (ag.leva) { c.save(); c.translate(-26, 0); c.scale(0.7, 0.7); boneco(c, 0, 0, 0, lookVilao(ag.leva), 0, 1); c.restore(); algemas(c, -26, -14, t); }
    } else if (v) {
      c.fillStyle = v.def.faixa;
      if (v.id === 'gargalhada') {
        for (let k = 0; k < 6; k++) circ(c, -L / 2 + 14 + (k % 3) * 30, (k < 3 ? -1 : 1) * 14, 7, v.def.faixa);
        // flor a esguichar na frente
        circ(c, L / 2 - 8, 0, 8, '#ffd60a'); for (let k = 0; k < 5; k++) circ(c, L / 2 - 8 + Math.cos(k * 1.26) * 8, Math.sin(k * 1.26) * 8, 4, '#ff4d8d');
      } else if (v.id === 'fumaca') {
        c.fillRect(-L / 2 + 6, -3, L - 12, 6);
        circ(c, -L / 2 + 14, -Wd / 2 + 8, 7, '#555');
      } else if (v.id === 'bolhas') {
        c.globalAlpha = 0.6; circ(c, 0, 0, Wd / 2 - 4, '#caf0f8'); c.globalAlpha = 1;
        for (let k = 0; k < 4; k++) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.arc(-L / 2 + 12 + k * 22, Math.sin(t * 3 + k) * 10, 6, 0, TAU); c.stroke(); }
      } else if (v.id === 'magnetao') {
        c.strokeStyle = '#d62828'; c.lineWidth = 12; c.beginPath(); c.arc(-6, 0, 18, -Math.PI / 2, Math.PI / 2, true); c.stroke();
        c.fillStyle = '#e9ecef'; c.fillRect(-2, -24, 12, 12); c.fillRect(-2, 12, 12, 12);
        // ondas do íman
        c.strokeStyle = 'rgba(255,80,80,' + (0.3 + Math.sin(t * 8) * 0.2) + ')'; c.lineWidth = 3;
        for (let k = 1; k <= 3; k++) { c.beginPath(); c.arc(0, 0, 40 + k * 22 + (t * 40) % 22, 0, TAU); c.stroke(); }
      } else if (v.id === 'flutuador') {
        // espiral a rodar no tejadilho
        c.strokeStyle = v.def.faixa; c.lineWidth = 4; c.beginPath();
        for (let k = 0; k < 30; k++) { const a = k * 0.45 + t * 4, r = 2 + k * 0.7; if (k === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r); else c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        c.stroke();
      } else if (v.id === 'rochedo') {
        c.fillStyle = '#495057'; c.fillRect(-L / 2 + 6, -Wd / 2 + 6, L * 0.55, Wd - 12);
        for (let k = 0; k < 5; k++) circ(c, -L / 2 + 20 + k * 14, Math.sin(k * 2.1) * 14, 9, '#a98467');
      }
      // o vilão ao volante
      c.save(); c.translate(L * 0.12, 0); boneco(c, 0, 0, 0, lookVilao(v), 0, grande ? 1.2 : 0.9); c.restore();
      // tijolos que ainda tem (a "energia")
      for (let k = 0; k < v.hpMax; k++) {
        c.fillStyle = k < v.hp ? '#ffd60a' : 'rgba(255,255,255,0.2)';
        c.fillRect(-L / 2 + 6 + k * 13, -Wd / 2 - 16, 11, 8);
      }
      if (ag.lento > 0) { c.strokeStyle = 'rgba(224,170,255,0.8)'; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(-L / 2, k * 10); c.lineTo(L / 2, -k * 10); c.stroke(); } }
    } else {
      c.fillStyle = 'rgba(30,40,60,0.6)'; rr(c, 6, -Wd / 2 + 7, 22, Wd - 14, 5); c.fill();
      pinos(c, -L / 2 + 14, -Wd / 2 + 13, 2, 2, 22, 'rgba(0,0,0,0.18)');
    }
    circ(c, L / 2 - 3, -Wd / 2 + 8, 4, '#fff3b0'); circ(c, L / 2 - 3, Wd / 2 - 8, 4, '#fff3b0');
    c.restore();
  }

  function desenhaRede(c, r) {
    // rasto de faíscas roxas
    c.save(); c.globalAlpha = 0.5;
    for (let k = 1; k <= 3; k++) circ(c, r.x - Math.cos(r.a) * k * 16, r.y - Math.sin(r.a) * k * 16, 7 - k * 1.5, '#c77dff');
    c.restore();
    morcegoLata(c, r.x, r.y, r.a, r.t * 30, 1.9);
  }
  // um morcego a fingir: de lata, com parafusos, olhos a brilhar e asas que batem
  function morcegoLata(c, x, y, a, bate, esc) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(esc || 1, esc || 1);
    const w = 0.55 + Math.sin(bate) * 0.45;   // asas: de abertas a fechadas
    c.fillStyle = '#ced4da'; c.strokeStyle = '#7b2cbf'; c.lineWidth = 1.8;
    [-1, 1].forEach(function (s) {
      c.beginPath();
      c.moveTo(2, s * 4);
      c.lineTo(-2, s * (6 + 14 * w));
      c.lineTo(-6, s * (4 + 10 * w));
      c.lineTo(-10, s * (6 + 12 * w));
      c.lineTo(-12, s * 4);
      c.closePath(); c.fill(); c.stroke();
    });
    // corpo de lata
    c.fillStyle = '#e9ecef'; rr(c, -9, -5, 18, 10, 4); c.fill(); c.stroke();
    circ(c, -4, 0, 1.4, '#495057');
    // cabeça com orelhinhas e olhos roxos
    c.fillStyle = '#adb5bd';
    c.beginPath(); c.moveTo(8, -4); c.lineTo(13, -7); c.lineTo(12, -1); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(8, 4); c.lineTo(13, 7); c.lineTo(12, 1); c.closePath(); c.fill();
    circ(c, 10, 0, 4.5, '#ced4da');
    circ(c, 12, -1.8, 1.4, '#e0aaff'); circ(c, 12, 1.8, 1.4, '#e0aaff');
    c.restore();
  }
  function desenhaTarte(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    circ(c, 0, 0, 13, '#d4a373'); circ(c, 0, 0, 10, '#fff3e0'); circ(c, 2, -2, 3.5, '#e63946');
    c.restore();
  }
  function desenhaNuvem(c, n, t) {
    const a = 0.55 * Math.min(1, n.t * 2) * Math.min(1, (n.life - n.t) / 1.5);
    c.save(); c.globalAlpha = a;
    for (let k = 0; k < 5; k++) circ(c, n.x + Math.cos(k * 1.3 + t * 0.6) * n.r * 0.45, n.y + Math.sin(k * 1.3 + t * 0.6) * n.r * 0.45, n.r * 0.6, '#7b2cbf');
    c.restore();
  }
  function desenhaPoca(c, p, t) {
    const a = Math.min(1, (p.life - p.t) / 1.5);
    c.save(); c.globalAlpha = 0.55 * a;
    c.fillStyle = '#caf0f8'; c.beginPath(); c.ellipse(p.x, p.y, p.r, p.r * 0.75, p.b, 0, TAU); c.fill();
    c.globalAlpha = 0.9 * a; c.strokeStyle = '#ffffff'; c.lineWidth = 2;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(p.x + Math.cos(k * 1.7 + p.b) * p.r * 0.5, p.y + Math.sin(k * 1.7 + p.b) * p.r * 0.4 - (t * 10 % 6), 6 + k * 2, 0, TAU); c.stroke(); }
    c.restore();
  }
  function desenhaParts(c) {
    parts.forEach(function (p) {
      const a = 1 - p.t / p.life;
      c.save(); c.globalAlpha = Math.max(0, a);
      if (p.tipo === 'tijolo') {
        c.translate(p.x, p.y); c.rotate(p.rot);
        c.fillStyle = p.cor; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        circ(c, -p.w / 4, 0, 2.6, 'rgba(255,255,255,0.4)'); circ(c, p.w / 4, 0, 2.6, 'rgba(255,255,255,0.4)');
      } else if (p.tipo === 'fumo') {
        circ(c, p.x, p.y, p.r + p.t * 30, p.cor + (0.35 * a) + ')');
      } else circ(c, p.x, p.y, p.r, p.cor);
      c.restore();
    });
  }
  function balao(c, x, y, txt) {
    c.font = 'bold 20px "Comic Sans MS", sans-serif';
    const w = Math.min(320, c.measureText(txt).width + 24), h = 34;
    c.fillStyle = 'rgba(255,255,255,0.95)'; rr(c, x - w / 2, y - h / 2, w, h, 14); c.fill();
    c.beginPath(); c.moveTo(x - 8, y + h / 2 - 1); c.lineTo(x, y + h / 2 + 12); c.lineTo(x + 8, y + h / 2 - 1); c.fill();
    c.fillStyle = '#1b1b2f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1, w - 14);
  }

  /* ---------- o emblema do Morcego Negro: uma lua prateada num círculo roxo ---------- */
  function emblema(c, x, y, r) {
    c.save();
    circ(c, x, y, r, '#5a189a');
    c.strokeStyle = '#e0e1dd'; c.lineWidth = Math.max(2, r * 0.12); c.beginPath(); c.arc(x, y, r * 0.92, 0, TAU); c.stroke();
    circ(c, x - r * 0.08, y, r * 0.62, '#e0e1dd');
    circ(c, x + r * 0.18, y - r * 0.1, r * 0.55, '#5a189a');
    // duas asinhas pequeninas
    c.fillStyle = '#e0e1dd';
    c.beginPath(); c.moveTo(x + r * 0.2, y + r * 0.35); c.lineTo(x + r * 0.62, y + r * 0.12); c.lineTo(x + r * 0.5, y + r * 0.42); c.closePath(); c.fill();
    c.restore();
  }

  /* ---------- HUD (desenhos, porque o Isaac ainda não lê) ---------- */
  function cabecaHud(c, x, y, r, v) {
    circ(c, x, y, r, '#ffd60a');
    if (v.id === 'gargalhada') { [-1, 1].forEach(function (s) { circ(c, x + s * r * 0.85, y - r * 0.3, r * 0.5, v.def.cabelo); }); circ(c, x, y - r * 0.85, r * 0.5, v.def.cabelo); circ(c, x, y + r * 0.15, r * 0.22, '#e63946'); }
    else if (v.id === 'fumaca') { c.fillStyle = '#111'; c.fillRect(x - r * 0.7, y - r * 1.6, r * 1.4, r * 0.9); c.fillRect(x - r, y - r * 0.75, r * 2, r * 0.2); }
    else if (v.id === 'bolhas') { c.strokeStyle = '#caf0f8'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 1.2, 0, TAU); c.stroke(); circ(c, x, y - r * 0.8, r * 0.5, v.def.cabelo); }
    else if (v.id === 'magnetao') { c.strokeStyle = '#d62828'; c.lineWidth = r * 0.4; c.beginPath(); c.arc(x, y - r * 0.2, r * 0.9, Math.PI, 0); c.stroke(); }
    else if (v.id === 'flutuador') { c.strokeStyle = v.def.cabelo; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 20; k++) { const a = k * 0.6, rr2 = r * 0.2 + k * r * 0.05; const px2 = x + Math.cos(a) * rr2, py2 = y - r * 0.9 + Math.sin(a) * rr2 * 0.5; if (k === 0) c.moveTo(px2, py2); else c.lineTo(px2, py2); } c.stroke(); }
    else if (v.id === 'rochedo') { circ(c, x, y, r, '#8d8d8d'); circ(c, x - r * 0.3, y - r * 0.3, r * 0.2, '#6c757d'); }
    // olhos e sorriso maroto
    circ(c, x - r * 0.33, y - r * 0.05, r * 0.12, '#1b1b2f'); circ(c, x + r * 0.33, y - r * 0.05, r * 0.12, '#1b1b2f');
    c.strokeStyle = '#1b1b2f'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + r * 0.2, r * 0.38, 0.2, Math.PI - 0.2); c.stroke();
  }
  function hud(c, t) {
    const W = G.W;
    const x0 = sa.l + 14, y0 = sa.t + 14;
    // estrelas
    G.gfx.star(c, x0 + 14, y0 + 16, 14, '#ffd60a', 0);
    G.gfx.label(c, '' + (G.state ? G.state.stars : 0), x0 + 34, y0 + 17, 22, '#ffffff', 'left', '#1b263b');
    // as caras dos vilões desta ronda
    const r = W < 500 ? 16 : 19, passo = r * 2.5;
    viloes.forEach(function (v, i) {
      const x = x0 + r + i * passo, y = y0 + 48 + r;
      c.save();
      if (v.estado === 'preso' || v.estado === 'policia') c.globalAlpha = 0.85;
      cabecaHud(c, x, y, r, v);
      if (v.estado === 'preso' || v.estado === 'policia') {
        c.strokeStyle = '#adb5bd'; c.lineWidth = 3;
        for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * r * 0.55, y - r); c.lineTo(x + k * r * 0.55, y + r); c.stroke(); }
      } else if (v.estado === 'carro') {
        c.strokeStyle = 'rgba(255,77,77,' + (0.6 + Math.sin(t * 5) * 0.3) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.stroke();
      } else {
        algemas(c, x, y + r + 6, t);
      }
      c.restore();
    });
    mapa(c, t);
    if (heroi.naMoto && fase === 'jogo') mostradorMoto(c, t);
  }
  function mapa(c, t) {
    const W = G.W, H = G.H;
    const m = Math.round(clamp(Math.min(W, H) * 0.26, 96, 160));
    // ecrã baixo (telemóvel deitado): o mapa vai para o lado do 🏠, senão fica por cima do ⚡
    const baixo = H < 520;
    const x0 = W - sa.r - (baixo ? 132 : 12) - m, y0 = sa.t + (baixo ? 12 : 70);
    const k = m / (MUNDO + 2 * MEIA);
    const px = function (x) { return x0 + (x + MEIA) * k; }, py = function (y) { return y0 + (y + MEIA) * k; };
    c.save();
    c.fillStyle = 'rgba(10,14,30,0.75)'; rr(c, x0 - 4, y0 - 4, m + 8, m + 8, 10); c.fill();
    c.fillStyle = '#1f2533'; c.fillRect(x0, y0, m, m);
    c.fillStyle = '#4a5068';
    for (let i = 0; i <= N; i++) { c.fillRect(px(i * CEL) - 1.5, y0, 3, m); c.fillRect(x0, py(i * CEL) - 1.5, m, 3); }
    quart.forEach(function (q) {
      if (q.tipo === 'parque') { c.fillStyle = '#2d6a4f'; c.fillRect(px(q.x0) + 1, py(q.y0) + 1, (q.x1 - q.x0) * k - 2, (q.y1 - q.y0) * k - 2); }
      if (q.tipo === 'gruta') { c.fillStyle = '#5a189a'; c.fillRect(px(q.x0) + 1, py(q.y0) + 1, (q.x1 - q.x0) * k - 2, (q.y1 - q.y0) * k - 2); }
      if (q.tipo === 'prisao') { c.fillStyle = '#457b9d'; c.fillRect(px(q.x0) + 1, py(q.y0) + 1, (q.x1 - q.x0) * k - 2, (q.y1 - q.y0) * k - 2); }
    });
    // a rampa do mar
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.moveTo(px((RAMPA.x0 + RAMPA.x1) / 2), py(MUNDO + MEIA) + 4); c.lineTo(px(RAMPA.x0) - 2, py(MUNDO) + 2); c.lineTo(px(RAMPA.x1) + 2, py(MUNDO) + 2); c.closePath(); c.fill();
    viloes.forEach(function (v) {
      if (!vivo(v) || v.estado === 'banco' || v.estado === 'segue') return;
      circ(c, px(v.x), py(v.y), 4 + (v.estado === 'carro' ? Math.sin(t * 6) * 1.2 : 0), v.estado === 'carro' ? '#ff4d4d' : '#80ed99');
    });
    agentes.forEach(function (ag) { if (ag.tipo === 'policia') circ(c, px(ag.x), py(ag.y), 3, Math.sin(t * 14) > 0 ? '#3a86ff' : '#ff3b3b'); });
    if (!heroi.naMoto) circ(c, px(moto.x), py(moto.y), 3.5, '#c77dff');
    const f = heroi.noCarro ? car : heroi;
    c.translate(px(f.x), py(f.y)); c.rotate(heroi.noCarro ? car.a : heroi.a);
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(7, 0); c.lineTo(-5, -5); c.lineTo(-3, 0); c.lineTo(-5, 5); c.closePath(); c.fill();
    c.restore();
  }
  function setaGuia(c, t, fx, fy) {
    const lista = heroi.noCarro ? car.banco : heroi.seguidores;
    let alvo = null, cor = '#ffd60a';
    if (lista.length) alvo = PORTAO;
    else {
      let md = 1e9;
      const f = heroi.noCarro ? car : heroi;
      viloes.forEach(function (v) {
        if (!vivo(v) || v.estado === 'banco' || v.estado === 'segue') return;
        const d = dist(f.x, f.y, v.x, v.y);
        if (d < md) { md = d; alvo = v; }
      });
      if (alvo) cor = alvo.estado === 'algemado' ? '#80ed99' : '#ff4d4d';
    }
    if (!alvo) return;
    const f = heroi.noCarro ? car : heroi;
    const d = dist(f.x, f.y, alvo.x, alvo.y);
    if (d < 260) return;
    const a = Math.atan2(alvo.y - f.y, alvo.x - f.x);
    const R = 92 + Math.sin(t * 6) * 6;
    c.save(); c.translate(fx + Math.cos(a) * R, fy + Math.sin(a) * R); c.rotate(a);
    c.fillStyle = cor; c.strokeStyle = '#1b1b2f'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(20, 0); c.lineTo(-10, -15); c.lineTo(-4, 0); c.lineTo(-10, 15); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  function desenhaCreme(c, W, H, k) {
    const a = Math.min(1, k / 0.8);
    c.save(); c.globalAlpha = 0.85 * a;
    // creme nos cantos do vidro: tapa um bocadinho mas deixa ver o meio
    [[0.08, 0.2, 0.2], [0.92, 0.25, 0.18], [0.12, 0.85, 0.16], [0.88, 0.82, 0.2], [0.5, 0.05, 0.14]].forEach(function (p, i) {
      const x = p[0] * W, y = p[1] * H, r = p[2] * Math.min(W, H) * 1.4;
      circ(c, x, y, r, '#fff8ec');
      circ(c, x + r * 0.5, y + r * 0.4, r * 0.5, '#fff8ec');
      circ(c, x - r * 0.2, y - r * 0.3, r * 0.25, i % 2 ? '#e63946' : '#ffe8d6');
    });
    c.restore();
  }
  function desenhaFesta(c, t, W, H) {
    // o sinal da lua no céu
    c.save();
    c.fillStyle = 'rgba(5,8,30,0.55)'; c.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.32, R = Math.min(W, H) * 0.2;
    const g = c.createLinearGradient(cx, H, cx, cy);
    g.addColorStop(0, 'rgba(255,240,180,0.0)'); g.addColorStop(1, 'rgba(255,240,180,0.45)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(cx - 30, H); c.lineTo(cx - R * 1.3, cy); c.lineTo(cx + R * 1.3, cy); c.lineTo(cx + 30, H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,240,180,0.85)'; c.beginPath(); c.ellipse(cx, cy, R * 1.45, R * 1.1, 0, 0, TAU); c.fill();
    emblema(c, cx, cy, R * (0.9 + Math.sin(t * 3) * 0.04));
    // fogo de artifício
    for (let k = 0; k < 5; k++) {
      const fx = W * (0.15 + 0.7 * semente(k, 9, Math.floor(t * 0.8 + k))), fy = H * (0.1 + 0.4 * semente(k, 3, Math.floor(t * 0.8 + k)));
      const r = ((t * 0.8 + k * 0.37) % 1) * 90;
      for (let n = 0; n < 12; n++) circ(c, fx + Math.cos(n / 12 * TAU) * r, fy + Math.sin(n / 12 * TAU) * r, 4, ['#ffd60a', '#ff4d6d', '#80ed99', '#4cc9f0', '#e0aaff'][k]);
    }
    G.gfx.label(c, 'A CIDADE ESTÁ SEGURA!', cx, Math.min(H * 0.7, cy + R * 1.6), Math.min(48, W / 14), '#ffffff', 'center', '#5a189a');
    c.restore();
  }

  function desenhaRampa(c, t) {
    const x0 = RAMPA.x0, x1 = RAMPA.x1, y0 = MUNDO + MEIA - 8;
    // a rampa de cimento a descer para a água
    const g = c.createLinearGradient(0, y0, 0, y0 + 300);
    g.addColorStop(0, '#6c757d'); g.addColorStop(1, 'rgba(72,202,228,0.2)');
    c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, 300);
    c.fillStyle = '#ffd60a';
    for (let k = 0; k < 3; k++) {
      const y = y0 + 40 + k * 70 + (t * 40) % 70;
      c.beginPath(); c.moveTo((x0 + x1) / 2 - 30, y); c.lineTo((x0 + x1) / 2 + 30, y); c.lineTo((x0 + x1) / 2, y + 30); c.closePath(); c.fill();
    }
    // a barbatana de um tubarão amigo a passear no rio
    const fx = (x0 + x1) / 2 + Math.sin(t * 0.6) * 260, fy = y0 + 200;
    c.fillStyle = '#6c8ea4'; c.beginPath(); c.moveTo(fx - 26, fy); c.lineTo(fx + 4, fy - 46); c.lineTo(fx + 22, fy); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx - 40, fy + 4); c.lineTo(fx + 36, fy + 4); c.stroke();
    // placa
    c.fillStyle = '#023e8a'; rr(c, x1 + 10, y0 - 96, 150, 58, 10); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke();
    G.gfx.label(c, 'MAR 🦈', x1 + 85, y0 - 66, 28, '#ffffff', 'center', 'none');
  }

  /* =====================================================================
     O MAR (pedido do Isaac, 2026-12-08): "podemos ir para o fundo da água e ver os peixes,
     tubarões, e até podemos entrar na boca dos tubarões e deitar os morcegos e depois saímos".
     Na RAMPA da margem sul o Trovão Negro entra na água e vira SUBMARINO. Lá em baixo, visto de
     lado: peixes, corais, algas e quatro tubarões AMIGOS que abrem a boca. Entrar na boca abre a
     vista de dentro; os morcegos de lata fazem cócegas na campainha e na língua, e às seis
     cócegas o tubarão dá um ATCHIM e cospe-nos cá para fora. A 🚪 sai da boca ou volta à cidade.
     Ninguém é comido a sério e ninguém se magoa.
     ===================================================================== */
  const MAR_W = 4200, MAR_H = 1500;
  let mar = null;
  function fundoMar(x) { return MAR_H - 120 + Math.sin(x * 0.004) * 40 + Math.sin(x * 0.011 + 1) * 18; }
  function naRampa(x) { return x > RAMPA.x0 + 20 && x < RAMPA.x1 - 20; }

  function entraMar() {
    mar = { t: 0, sub: { x: 260, y: 140, vx: 160, vy: 90, dir: 1, cd: 0, helice: 0 }, peixes: [], tubaroes: [], bolhas: [], morcegos: [],
      parts: [], textos: [], falas: [], boca: null, cam: { x: 260, y: 300 }, algas: [], corais: [], pedras: [], falaT: 0 };
    stats.mar++;
    const CP = [['#ffbe0b', '#fb5607'], ['#ff006e', '#ffd6e0'], ['#3a86ff', '#ffbe0b'], ['#06d6a0', '#118ab2'], ['#f15bb5', '#fee440'], ['#ff9f1c', '#ffffff'], ['#8338ec', '#ffbe0b']];
    for (let i = 0; i < 48; i++) {
      const c2 = CP[i % CP.length], x = rnd(200, MAR_W - 200);
      mar.peixes.push({ x: x, y: rnd(180, fundoMar(x) - 80), vx: rnd(55, 130) * (Math.random() < 0.5 ? -1 : 1), cor: c2[0], cor2: c2[1],
        tam: rnd(0.7, 1.4), fase: Math.random() * TAU, riscas: Math.random() < 0.4, roda: 0, y0: 0 });
    }
    mar.peixes.forEach(function (p) { p.y0 = p.y; });
    const CT = ['#6c8ea4', '#5b7c99', '#7d8fa0', '#4f6d7a'];
    for (let i = 0; i < 4; i++) {
      mar.tubaroes.push({ x: 900 + i * 850, y: 420 + (i % 2) * 380, y0: 420 + (i % 2) * 380, dir: i % 2 ? -1 : 1, v: rnd(60, 85), boca: 0, bocaT: rnd(0, 5),
        amigo: false, coracao: 0, tam: i === 2 ? 1.25 : 1, cor: CT[i], fase: Math.random() * TAU, ri: 0 });
    }
    for (let i = 0; i < 70; i++) mar.algas.push({ x: rnd(0, MAR_W), h: rnd(70, 190), cor: Math.random() < 0.5 ? '#2d6a4f' : '#40916c', f: Math.random() * TAU });
    for (let i = 0; i < 30; i++) mar.corais.push({ x: rnd(0, MAR_W), r: rnd(18, 40), cor: ['#ff6b6b', '#ff9f1c', '#f15bb5', '#c77dff', '#ffd166'][i % 5], ramos: 3 + Math.floor(Math.random() * 3) });
    for (let i = 0; i < 16; i++) mar.pedras.push({ x: rnd(0, MAR_W), r: rnd(30, 70) });
    sfx('splash');
    classe('mn-mar', true); classe('mn-boca', false);
    const bd = btn('btnDesliza'); if (bd) bd.textContent = '⬇';
    const bj = btn('btnJump'); if (bj) bj.textContent = '⬆';
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
    diz('Splash! O Trovão Negro virou submarino! Vamos ver os peixes e os tubarões!', true);
  }
  function saiMar() {
    mar = null;
    classe('mn-mar', false); classe('mn-boca', false);
    const bd = btn('btnDesliza'); if (bd) bd.textContent = '🦶';
    const bj = btn('btnJump'); if (bj) bj.textContent = poderFlutua ? '🌀' : '⬆';
    if (!heroi.noCarro) { heroi.noCarro = true; }
    car.x = (RAMPA.x0 + RAMPA.x1) / 2; car.y = MUNDO + MEIA - 70; car.a = -Math.PI / 2; car.vx = 0; car.vy = -140;
    cam.x = car.x; cam.y = car.y;
    sfx('splash');
    diz('De volta à cidade!', true);
  }

  function atualizaMar(dt, k) {
    mar.t += dt;
    mar.falaT = Math.max(0, mar.falaT - dt);
    mar.textos.forEach(function (tx) { tx.age += dt; tx.y -= 40 * dt; });
    mar.textos = mar.textos.filter(function (tx) { return tx.age < tx.life; });
    mar.falas.forEach(function (f) { f.t += dt; });
    mar.falas = mar.falas.filter(function (f) { return f.t < 2; });
    mar.parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-2 * dt); p.vy *= Math.exp(-2 * dt); });
    mar.parts = mar.parts.filter(function (p) { return p.t < p.life; });
    mar.bolhas.forEach(function (b) { b.t += dt; b.y -= b.v * dt; b.x += Math.sin(b.t * 4 + b.f) * 12 * dt; });
    mar.bolhas = mar.bolhas.filter(function (b) { return b.y > 0 && b.t < 6; });
    if (Math.random() < dt * 3) { const x = rnd(0, MAR_W); mar.bolhas.push({ x: x, y: fundoMar(x) - 10, r: rnd(3, 8), v: rnd(40, 90), t: 0, f: Math.random() * TAU }); }
    mar.tubaroes.forEach(function (sh) { atualizaTubarao(sh, dt); });
    if (mar.boca) { atualizaBoca(dt, k); return; }

    const s = mar.sub;
    s.cd = Math.max(0, s.cd - dt);
    let ax = k.volante, ay = (k.desce ? 1 : 0) - (k.sobe ? 1 : 0);
    if (!ax && !ay) { ax = k.ax; ay = k.ay; }
    s.vx += ax * 720 * dt; s.vy += ay * 720 * dt;
    s.vx *= Math.exp(-1.5 * dt); s.vy *= Math.exp(-1.5 * dt);
    const v = Math.hypot(s.vx, s.vy);
    if (v > 430) { s.vx *= 430 / v; s.vy *= 430 / v; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < 70) { s.x = 70; s.vx = Math.abs(s.vx) * 0.3; }
    if (s.x > MAR_W - 70) { s.x = MAR_W - 70; s.vx = -Math.abs(s.vx) * 0.3; }
    if (s.y < 60) { s.y = 60; s.vy = Math.abs(s.vy) * 0.3; }
    const chao = fundoMar(s.x) - 46;
    if (s.y > chao) { s.y = chao; s.vy = -Math.abs(s.vy) * 0.4; if (Math.random() < 0.3) bolhasEm(s.x, s.y + 30, 3); }
    if (Math.abs(s.vx) > 30) s.dir = s.vx > 0 ? 1 : -1;
    s.helice += dt * (6 + v / 20);
    if (Math.random() < dt * (4 + v / 60)) mar.bolhas.push({ x: s.x - s.dir * 74, y: s.y + rnd(-8, 8), r: rnd(2, 6), v: rnd(50, 110), t: 0, f: Math.random() * TAU });

    if (k.fire && s.cd <= 0) {
      s.cd = 0.35; sfx('guincho');
      mar.morcegos.push({ x: s.x + s.dir * 80, y: s.y, vx: s.dir * 560 + s.vx * 0.5, vy: s.vy * 0.3, t: 0 });
    }
    mar.morcegos.forEach(function (m) {
      m.t += dt;
      // vai ter com o peixe mais perto à frente (para lhe dar um olá)
      let alvo = null, md = 380;
      mar.peixes.forEach(function (p) { if (p.roda > 0) return; const d = dist(m.x, m.y, p.x, p.y); if (d < md && (p.x - m.x) * Math.sign(m.vx || 1) > -40) { md = d; alvo = p; } });
      if (alvo) { m.vx += (alvo.x - m.x) * 3 * dt; m.vy += (alvo.y - m.y) * 3 * dt; }
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (Math.random() < dt * 10) mar.bolhas.push({ x: m.x, y: m.y, r: 2.5, v: 60, t: 0, f: 0 });
      mar.peixes.forEach(function (p) {
        if (m.morto || p.roda > 0) return;
        if (dist(m.x, m.y, p.x, p.y) < 30 * p.tam + 10) {
          m.morto = true; p.roda = 1.2; sfx('pop'); estrelas(1);
          mar.textos.push({ t: '♥', x: p.x, y: p.y - 20, age: 0, life: 1, cor: '#ff4d6d' });
        }
      });
      if (m.t > 1.6 || m.y < 20 || m.y > fundoMar(m.x)) m.morto = true;
    });
    mar.morcegos = mar.morcegos.filter(function (m) { return !m.morto; });

    mar.peixes.forEach(function (p) {
      p.fase += dt * 8;
      p.roda = Math.max(0, p.roda - dt);
      const d = dist(p.x, p.y, s.x, s.y);
      let fx = p.vx;
      if (d < 150 && p.roda <= 0) { p.vx = Math.abs(p.vx) * Math.sign(p.x - s.x || 1); fx = p.vx * 2.2; p.y0 += Math.sign(p.y - s.y || 1) * 90 * dt; }
      p.x += fx * dt;
      p.y0 = clamp(p.y0, 120, fundoMar(p.x) - 60);
      p.y = p.y0 + Math.sin(p.fase * 0.3) * 12;
      if (p.x < 40 || p.x > MAR_W - 40) { p.vx = -p.vx; p.x = clamp(p.x, 40, MAR_W - 40); }
    });

    // entrar na boca de um tubarão
    mar.tubaroes.forEach(function (sh) {
      if (mar.boca) return;
      const b = bocaPos(sh);
      if (sh.boca > 0.55 && dist(s.x + s.dir * 40, s.y, b.x, b.y) < 95 * sh.tam) { if (sh.caca) stats.comidos++; entraBoca(sh, sh.caca); }
    });

    // câmara
    const z = camZMar();
    const hw = G.W / 2 / z, hh = G.H / 2 / z;
    const lx = s.x + s.vx * 0.35, ly = s.y + s.vy * 0.25;
    mar.cam.x += (lx - mar.cam.x) * Math.min(1, dt * 4); mar.cam.y += (ly - mar.cam.y) * Math.min(1, dt * 4);
    mar.cam.x = clamp(mar.cam.x, Math.min(hw, MAR_W / 2), Math.max(MAR_W - hw, MAR_W / 2));
    mar.cam.y = clamp(mar.cam.y, -hh * 0.25, Math.max(MAR_H - hh + 60, -hh * 0.25));

    if (k.porta) saiMar();
  }
  function camZMar() { return clamp(Math.min(G.W, G.H) / 640, 0.5, 1.05); }
  function bolhasEm(x, y, n) { for (let i = 0; i < n; i++) mar.bolhas.push({ x: x + rnd(-10, 10), y: y, r: rnd(2, 6), v: rnd(60, 120), t: 0, f: Math.random() * TAU }); }
  function bocaPos(sh) { return { x: sh.x + sh.dir * 178 * sh.tam, y: sh.y + 22 * sh.tam }; }
  function falaMar(alvo, txt) { mar.falas = mar.falas.filter(function (f) { return f.alvo !== alvo; }); mar.falas.push({ alvo: alvo, txt: txt, t: 0 }); }

  function atualizaTubarao(sh, dt) {
    sh.fase += dt;
    sh.coracao = Math.max(0, sh.coracao - dt);
    sh.ri = Math.max(0, sh.ri - dt);
    sh.calmo = Math.max(0, (sh.calmo || 0) - dt);
    if (mar.boca && mar.boca.sh === sh) { sh.boca += (1 - sh.boca) * Math.min(1, dt * 6); return; }
    // se o submarino está mesmo à frente, o tubarão vem comer-nos (a brincar: NHAC!)
    const s0 = mar.sub, b0 = bocaPos(sh);
    sh.caca = !mar.boca && sh.calmo <= 0 && (s0.x - sh.x) * sh.dir > 0 && dist(s0.x, s0.y, b0.x, b0.y) < 330;
    if (sh.caca) {
      sh.x += (s0.x - b0.x) * Math.min(1, dt * 1.6);
      sh.y0 = clamp(sh.y0 + (s0.y - b0.y) * Math.min(1, dt * 1.6), 150, MAR_H - 260);
    } else sh.x += sh.dir * sh.v * dt;
    if (sh.x < 260 && sh.dir < 0) sh.dir = 1;
    if (sh.x > MAR_W - 260 && sh.dir > 0) sh.dir = -1;
    sh.y = sh.y0 + Math.sin(sh.fase * 0.5) * 40;
    sh.bocaT += dt;
    // abre a boca de vez em quando, e muito quando o submarino está à frente dele
    const s = mar.sub, b = bocaPos(sh);
    const frente = (s.x - sh.x) * sh.dir > 0 && dist(s.x, s.y, b.x, b.y) < 420;
    const quer = frente || (sh.bocaT % 7) > 4.6 ? 1 : 0;
    sh.boca += (quer - sh.boca) * Math.min(1, dt * 4);
    if (frente && mar.falaT <= 0 && !mar.boca) {
      mar.falaT = 4;
      falaMar(sh, sh.amigo ? 'Olá outra vez! Nham nham!' : 'Nham nham! Vou-te comer!');
      diz(sh.amigo ? 'O tubarão amigo vem comer-nos outra vez!' : 'O tubarão abriu a boca! Vem aí comer-nos!');
    }
  }

  /* ---------- dentro do tubarão: da boca até à cauda ----------
     Pedido do Isaac (2026-12-08): "os tubarões podem-nos comer, lançamos morcegos e eles fogem e
     nós saímos da boca, mas podemos ir até à cauda também; e podemos ver os peixes lá dentro".
     Visto de lado, como um túnel cor-de-rosa: BOCA (dentes, língua, campainha) → garganta →
     BARRIGA (peixes que o tubarão engoliu) → CAUDA. Os morcegos de lata fazem cócegas aos peixes e
     eles FOGEM pela boca para o mar. Cócegas na campainha ou na língua: ao fim de seis, ATCHIM.
     Na cauda, um morcego faz o tubarão abanar a cauda. Sai-se nadando para trás até aos dentes,
     com o ATCHIM ou com a 🚪. Ninguém se magoa: é tudo a brincar. */
  const DENTRO_W = 3400, DENTRO_H = 600, DCY = 300, UVULA_X = 760;
  const CORES_BARRIGA = [['#ffbe0b', '#fb5607'], ['#ff006e', '#ffd6e0'], ['#3a86ff', '#ffbe0b'], ['#06d6a0', '#118ab2'], ['#f15bb5', '#fee440'], ['#8338ec', '#ffbe0b']];
  function meiaAltura(x) {
    if (x < 900) return 230;
    if (x < 1200) return 230 - (x - 900) / 300 * 130;
    if (x < 2500) return 100 + 160 * Math.sin(Math.PI * (x - 1200) / 1300);
    if (x < 3150) return 100 - (x - 2500) / 650 * 15;
    return 85 + (x - 3150) * 0.85;
  }
  // ao alto o túnel não ocupa a altura toda (ficava perto demais): vê-se pelo menos 760 de largura
  function zoomDentro(W, H) { return Math.min(H / DENTRO_H, W / 760); }
  function centroDentro(x, b) { return DCY + (x > 2500 ? Math.sin(b.t * 3) * (12 + b.abana * 40) * (x - 2500) / 900 : 0); }

  function entraBoca(sh, comeu) {
    if (!sh.barriga) {
      sh.barriga = [];
      for (let i = 0; i < 6; i++) {
        const c2 = CORES_BARRIGA[i], y = DCY + rnd(-90, 90);
        sh.barriga.push({ x: rnd(1350, 2350), y: y, y0: y, vx: rnd(50, 100) * (Math.random() < 0.5 ? -1 : 1), cor: c2[0], cor2: c2[1],
          tam: rnd(1.3, 1.65), fase: Math.random() * TAU, riscas: Math.random() < 0.4, roda: 0, foge: false });
      }
    }
    mar.boca = { sh: sh, t: 0, morcegos: [], cocegas: 0, uvula: 0, espirro: 0, ri: 0, abana: 0, cd: 0, camX: -60,
      sub: { x: 190, y: DCY + 30, vx: 0, vy: 0, dir: 1, helice: 0 }, peixes: sh.barriga, viuBarriga: false };
    mar.sub.vx = 0; mar.sub.vy = 0;
    stats.bocas++;
    sfx('gulp'); abana(0.35);
    classe('mn-boca', true);
    if (comeu) mar.textos.push({ t: 'NHAC!', x: 420, y: 220, age: 0, life: 1.3, cor: '#ffd60a', dentro: true });
    diz(comeu ? 'NHAC! O tubarão comeu-nos! Vamos ver como é lá dentro!' : 'Estamos dentro do tubarão! Vai até à barriga e até à cauda!', true);
  }

  function atualizaBoca(dt, k) {
    const b = mar.boca, s = b.sub, sh = b.sh;
    b.t += dt;
    b.ri = Math.max(0, b.ri - dt);
    b.abana = Math.max(0, b.abana - dt * 0.7);
    b.uvula += dt * (2 + b.ri * 8);
    b.cd = Math.max(0, b.cd - dt);
    // câmara: o túnel ocupa a altura toda do ecrã e anda para os lados
    const kz = zoomDentro(G.W, G.H), VW = G.W / kz;
    const alvoX = VW >= DENTRO_W + 200 ? (DENTRO_W - VW) / 2 : clamp(s.x - VW * 0.4, -200, DENTRO_W - VW * 0.55);
    b.camX += (alvoX - b.camX) * Math.min(1, dt * 5);
    if (b.espirro > 0) {
      b.espirro -= dt;
      s.vx = -900; s.x += s.vx * dt; s.dir = -1;
      if (b.espirro <= 0) saiBoca(true);
      return;
    }
    // o submarino anda lá dentro como no mar
    let ax = k.volante, ay = (k.desce ? 1 : 0) - (k.sobe ? 1 : 0);
    if (!ax && !ay) { ax = k.ax; ay = k.ay; }
    s.vx += ax * 650 * dt; s.vy += ay * 650 * dt;
    s.vx *= Math.exp(-2 * dt); s.vy *= Math.exp(-2 * dt);
    const v = Math.hypot(s.vx, s.vy);
    if (v > 380) { s.vx *= 380 / v; s.vy *= 380 / v; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x > DENTRO_W - 90) { s.x = DENTRO_W - 90; s.vx = -Math.abs(s.vx) * 0.3; }
    const h = Math.max(20, meiaAltura(s.x) - 52), cy = centroDentro(s.x, b);
    if (s.y < cy - h) { s.y = cy - h; s.vy = Math.abs(s.vy) * 0.3; }
    if (s.y > cy + h) { s.y = cy + h; s.vy = -Math.abs(s.vy) * 0.3; }
    if (Math.abs(s.vx) > 30) s.dir = s.vx > 0 ? 1 : -1;
    s.helice += dt * (6 + v / 20);
    if (s.x < -30) { saiBoca(false); return; }   // nadou para fora, por entre os dentes

    if (s.x > 1250 && !b.viuBarriga) {
      b.viuBarriga = true;
      if (b.peixes.length) diz('Olha os peixes na barriga do tubarão! Atira os morcegos e eles fogem!', true);
    }
    if (s.x > 2950 && !sh.cauda) {
      sh.cauda = true; stats.caudas++; estrelas(2); sfx('whee');
      mar.textos.push({ t: 'A CAUDA!', x: s.x, y: s.y - 70, age: 0, life: 1.4, cor: '#ffd60a', dentro: true });
      diz('Chegámos à cauda do tubarão! Atira um morcego para ele abanar a cauda!', true);
    }

    if (k.fire && b.cd <= 0) {
      b.cd = 0.3; sfx('guincho');
      b.morcegos.push({ x: s.x + s.dir * 80, y: s.y, vx: s.dir * 520 + s.vx * 0.4, vy: rnd(-120, 120), t: 0, cd: 0 });
    }
    b.morcegos.forEach(function (m) {
      m.t += dt; m.cd = Math.max(0, m.cd - dt);
      // vai ter com o peixe mais perto que ainda não fugiu
      let alvo = null, md = 420;
      b.peixes.forEach(function (p) { if (p.foge) return; const d = dist(m.x, m.y, p.x, p.y); if (d < md) { md = d; alvo = p; } });
      if (alvo) { m.vx += (alvo.x - m.x) * 3 * dt; m.vy += (alvo.y - m.y) * 3 * dt; }
      const sp = Math.hypot(m.vx, m.vy); if (sp > 620) { m.vx *= 620 / sp; m.vy *= 620 / sp; }
      m.x += m.vx * dt; m.y += m.vy * dt;
      const mh = meiaAltura(m.x) - 14, mc = centroDentro(m.x, b);
      if (m.y < mc - mh) { m.y = mc - mh; m.vy = Math.abs(m.vy); }
      if (m.y > mc + mh) { m.y = mc + mh; m.vy = -Math.abs(m.vy); }
      if (m.x > DENTRO_W - 30) { m.x = DENTRO_W - 30; m.vx = -Math.abs(m.vx); }
      if (m.x < -80) m.morto = true;
      b.peixes.forEach(function (p) {
        if (m.morto || p.foge) return;
        if (dist(m.x, m.y, p.x, p.y) < 30 * p.tam + 14) {
          m.morto = true; p.foge = true; p.roda = 1.2; sfx('pop'); estrelas(1);
          mar.textos.push({ t: 'Obrigado!', x: p.x, y: p.y - 34, age: 0, life: 1.2, cor: '#ffffff', dentro: true });
        }
      });
      if (m.morto || m.cd > 0) return;
      // cócegas na campainha (pendurada no céu da boca) ou na língua
      const ux = UVULA_X + Math.sin(b.uvula) * 22, uy = 200;
      const naUvula = dist(m.x, m.y, ux, uy) < 56;
      const naLingua = m.x > 160 && m.x < 880 && m.y > DCY + 160;
      if (naUvula || naLingua) {
        m.cd = 0.8; b.cocegas++; b.ri = 1; sh.ri = 1;
        sfx('giggle');
        mar.textos.push({ t: naUvula ? 'Ih ih ih!' : 'Ah ah!', x: m.x, y: m.y - 30, age: 0, life: 1, cor: '#ffffff', dentro: true });
        if (b.cocegas >= 6) {
          b.espirro = 1.0; sfx('atchim'); abana(0.5);
          mar.textos.push({ t: 'ATCHIM!', x: s.x, y: DCY - 40, age: 0, life: 1.2, cor: '#ffd60a', dentro: true });
        }
      } else if (m.x > 3180) {
        // na cauda: o tubarão abana a cauda
        m.cd = 0.8; m.vx = -Math.abs(m.vx); b.abana = 1; sh.ri = 1;
        sfx('whee'); abana(0.25); estrelas(1);
        mar.textos.push({ t: 'Uiii!', x: m.x - 40, y: m.y - 30, age: 0, life: 1, cor: '#ffffff', dentro: true });
      }
    });
    b.morcegos = b.morcegos.filter(function (m) { return !m.morto && m.t < 3; });

    // os peixes da barriga: nadam devagar; os que levam um morcego fogem pela boca
    b.peixes.forEach(function (p) {
      p.fase += dt * 8; p.roda = Math.max(0, p.roda - dt);
      if (p.foge) {
        p.vx = -340; p.x += p.vx * dt;
        p.y += (centroDentro(p.x, b) - p.y) * Math.min(1, dt * 1.5);
        if (p.x < -40) p.fora = true;
        return;
      }
      if (dist(p.x, p.y, s.x, s.y) < 130) p.y0 += Math.sign(p.y - s.y || 1) * 70 * dt;
      p.x += p.vx * dt;
      if (p.x < 1300 || p.x > 2400) { p.vx = -p.vx; p.x = clamp(p.x, 1300, 2400); }
      const h2 = meiaAltura(p.x) - 30;
      p.y0 = clamp(p.y0, DCY - h2, DCY + h2);
      p.y = p.y0 + Math.sin(p.fase * 0.3) * 14;
    });
    const fora = b.peixes.filter(function (p) { return p.fora; });
    if (fora.length) {
      const bp = bocaPos(sh);
      fora.forEach(function (p) {
        const y = clamp(bp.y + rnd(-30, 30), 120, fundoMar(bp.x) - 60);
        mar.peixes.push({ x: clamp(bp.x + sh.dir * 50, 40, MAR_W - 40), y: y, y0: y, vx: sh.dir * rnd(90, 150), cor: p.cor, cor2: p.cor2,
          tam: p.tam, fase: p.fase, riscas: p.riscas, roda: 0.8 });
        stats.peixesLivres++;
      });
      b.peixes = sh.barriga = b.peixes.filter(function (p) { return !p.fora; });
      if (!b.peixes.length) { estrelas(3); sfx('whee'); diz('Todos os peixes fugiram da barriga do tubarão! Boa!', true); }
    }

    if (k.porta) saiBoca(false);
  }
  function saiBoca(espirro) {
    const b = mar.boca, sh = b.sh;
    mar.boca = null;
    classe('mn-boca', false);
    const p = bocaPos(sh);
    const s = mar.sub;
    s.x = clamp(p.x + sh.dir * 90, 70, MAR_W - 70); s.y = clamp(p.y, 70, fundoMar(p.x) - 50);
    s.vx = sh.dir * (espirro ? 650 : 260); s.vy = 0; s.dir = sh.dir;
    sh.bocaT = 0; sh.boca = 0.4; sh.coracao = 4; sh.calmo = 8;
    bolhasEm(s.x, s.y, espirro ? 26 : 10);
    if (!sh.amigo) { sh.amigo = true; estrelas(espirro ? 5 : 2); }
    else estrelas(1);
    if (espirro) stats.espirros++;
    sfx(espirro ? 'whee' : 'pop');
    falaMar(sh, espirro ? 'Que cócegas! Somos amigos!' : 'Adeus! Volta sempre!');
    diz(espirro ? 'Atchim! O tubarão espirrou-nos cá para fora! Agora é nosso amigo!' : 'Saímos da boca do tubarão!', true);
  }

  /* ---------- desenhar o mar ---------- */
  function desenhaMar(c, t) {
    const W = G.W, H = G.H;
    if (mar.boca) { desenhaBoca(c, t, W, H); hudMar(c, t); return; }
    const z = camZMar(), cx = mar.cam.x, cy = mar.cam.y;
    const vx0 = cx - W / 2 / z - 40, vx1 = cx + W / 2 / z + 40, vy0 = cy - H / 2 / z - 40, vy1 = cy + H / 2 / z + 40;
    c.save();
    c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cx, -cy);
    // céu à noite por cima da água
    if (vy0 < 0) {
      c.fillStyle = '#0b1d33'; c.fillRect(vx0, vy0, vx1 - vx0, -vy0);
      circ(c, 3200, -260, 60, '#f1faee'); circ(c, 3222, -272, 52, '#0b1d33');
      c.fillStyle = '#1b263b'; c.fillRect(-200, -140, 360, 140);   // o cais da cidade
      c.fillStyle = '#8d99ae'; c.fillRect(-200, -12, 360, 12);
    }
    const g = c.createLinearGradient(0, 0, 0, MAR_H);
    g.addColorStop(0, '#48cae4'); g.addColorStop(0.35, '#0096c7'); g.addColorStop(0.7, '#023e8a'); g.addColorStop(1, '#03045e');
    c.fillStyle = g; c.fillRect(vx0, Math.max(0, vy0), vx1 - vx0, vy1 - Math.max(0, vy0));
    // raios de luz
    c.save(); c.globalAlpha = 0.08; c.fillStyle = '#ffffff';
    for (let i = Math.floor(vx0 / 400); i <= vx1 / 400; i++) {
      const x = i * 400 + Math.sin(t * 0.4 + i) * 40;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 80, 0); c.lineTo(x + 260, 900); c.lineTo(x + 120, 900); c.closePath(); c.fill();
    }
    c.restore();
    // superfície com ondas
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 5; c.beginPath();
    for (let x = vx0; x <= vx1; x += 30) { const y = Math.sin(x * 0.02 + t * 2) * 5; if (x === vx0) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    // fundo de areia
    c.fillStyle = '#d4b483'; c.beginPath(); c.moveTo(vx0, MAR_H + 400);
    for (let x = vx0; x <= vx1 + 30; x += 30) c.lineTo(x, fundoMar(x));
    c.lineTo(vx1 + 30, MAR_H + 400); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = Math.floor(vx0 / 90) * 90; x < vx1; x += 90) circ(c, x + 20, fundoMar(x) + 40, 6, 'rgba(120,90,50,0.35)');
    mar.pedras.forEach(function (p) { if (p.x > vx0 - 80 && p.x < vx1 + 80) { circ(c, p.x, fundoMar(p.x) + 10, p.r, '#6c757d'); circ(c, p.x - p.r * 0.3, fundoMar(p.x) - p.r * 0.3, p.r * 0.35, '#8d99ae'); } });
    mar.algas.forEach(function (a) {
      if (a.x < vx0 - 40 || a.x > vx1 + 40) return;
      const y0 = fundoMar(a.x);
      c.strokeStyle = a.cor; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, y0);
      for (let k = 1; k <= 6; k++) c.lineTo(a.x + Math.sin(t * 1.5 + a.f + k * 0.6) * k * 4, y0 - a.h * k / 6);
      c.stroke();
    });
    mar.corais.forEach(function (co) {
      if (co.x < vx0 - 60 || co.x > vx1 + 60) return;
      const y0 = fundoMar(co.x);
      c.strokeStyle = co.cor; c.lineWidth = 9; c.lineCap = 'round';
      for (let k = 0; k < co.ramos; k++) {
        const a = -Math.PI / 2 + (k - (co.ramos - 1) / 2) * 0.45;
        c.beginPath(); c.moveTo(co.x, y0); c.lineTo(co.x + Math.cos(a) * co.r * 1.4, y0 + Math.sin(a) * co.r * 1.4); c.stroke();
        circ(c, co.x + Math.cos(a) * co.r * 1.4, y0 + Math.sin(a) * co.r * 1.4, 7, co.cor);
      }
    });
    mar.peixes.forEach(function (p) { if (p.x > vx0 - 60 && p.x < vx1 + 60 && p.y > vy0 - 60 && p.y < vy1 + 60) peixe(c, p, t); });
    mar.tubaroes.forEach(function (sh) { if (sh.x > vx0 - 300 && sh.x < vx1 + 300) tubarao(c, sh, t); });
    mar.morcegos.forEach(function (m) { morcegoLata(c, m.x, m.y, Math.atan2(m.vy, m.vx), m.t * 30, 1.9); });
    submarino(c, mar.sub, t);
    mar.bolhas.forEach(function (b) {
      if (b.x < vx0 || b.x > vx1 || b.y < vy0 || b.y > vy1) return;
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke();
    });
    mar.textos.forEach(function (tx) { if (tx.dentro) return; c.save(); c.globalAlpha = 1 - tx.age / tx.life; G.gfx.label(c, tx.t, tx.x, tx.y, 34, tx.cor, 'center', '#1b1b2f'); c.restore(); });
    mar.falas.forEach(function (f) {
      const a = f.alvo; const x = a.x + (a.dir || 1) * 60, y = a.y - 110 * (a.tam || 1);
      c.save(); c.globalAlpha = f.t > 1.7 ? (2 - f.t) / 0.3 : 1; balao(c, x, y, f.txt); c.restore();
    });
    c.restore();
    // quanto mais fundo, mais escuro à volta (a luz do submarino ajuda)
    const fundura = clamp(mar.sub.y / MAR_H, 0, 1);
    const sx = W / 2 + (mar.sub.x - cx) * z, sy = H / 2 + (mar.sub.y - cy) * z;
    const gg = c.createRadialGradient(sx, sy, Math.min(W, H) * 0.25, sx, sy, Math.max(W, H) * 0.75);
    gg.addColorStop(0, 'rgba(0,10,40,0)'); gg.addColorStop(1, 'rgba(0,10,40,' + (0.15 + fundura * 0.5) + ')');
    c.fillStyle = gg; c.fillRect(0, 0, W, H);
    hudMar(c, t);
  }

  function peixe(c, p, t) {
    c.save(); c.translate(p.x, p.y);
    const dir = p.vx >= 0 ? 1 : -1;
    c.scale(dir * p.tam, p.tam);
    if (p.roda > 0) c.rotate((1.2 - p.roda) * TAU);
    const ab = Math.sin(p.fase) * 6;
    c.fillStyle = p.cor2;
    c.beginPath(); c.moveTo(-16, 0); c.lineTo(-32, -12 + ab); c.lineTo(-32, 12 + ab); c.closePath(); c.fill();
    c.fillStyle = p.cor; c.beginPath(); c.ellipse(0, 0, 22, 13, 0, 0, TAU); c.fill();
    if (p.riscas) { c.fillStyle = p.cor2; c.fillRect(-8, -12, 5, 24); c.fillRect(4, -11, 5, 22); }
    c.fillStyle = p.cor2; c.beginPath(); c.moveTo(-4, -11); c.lineTo(6, -20); c.lineTo(10, -10); c.closePath(); c.fill();
    circ(c, 11, -3, 4.5, '#ffffff'); circ(c, 12, -3, 2.3, '#1b1b2f');
    c.strokeStyle = '#1b1b2f'; c.lineWidth = 1.5; c.beginPath(); c.arc(15, 4, 3, 0.2, Math.PI * 0.8); c.stroke();
    c.restore();
  }

  function tubarao(c, sh, t) {
    const T = sh.tam, d = sh.dir, b = sh.boca;
    c.save(); c.translate(sh.x, sh.y); c.scale(d * T, T);
    const cauda = Math.sin(t * 3 + sh.fase) * 0.25;
    // cauda
    c.fillStyle = sh.cor;
    c.save(); c.translate(-180, 0); c.rotate(cauda);
    c.beginPath(); c.moveTo(10, 0); c.lineTo(-70, -70); c.lineTo(-45, 0); c.lineTo(-70, 60); c.closePath(); c.fill();
    c.restore();
    // barbatana de cima
    c.beginPath(); c.moveTo(-40, -52); c.lineTo(10, -125); c.lineTo(50, -48); c.closePath(); c.fill();
    // corpo
    c.beginPath();
    c.moveTo(-190, 0);
    c.quadraticCurveTo(-120, -62, 40, -60);
    c.quadraticCurveTo(170, -55, 200, 0);
    c.quadraticCurveTo(170, 58, 40, 60);
    c.quadraticCurveTo(-120, 58, -190, 0);
    c.closePath(); c.fill();
    // barriga clara
    c.fillStyle = '#e9ecef';
    c.beginPath(); c.moveTo(-150, 18); c.quadraticCurveTo(0, 62, 170, 26); c.quadraticCurveTo(40, 40, -150, 18); c.fill();
    // barbatana do lado
    c.fillStyle = sh.cor; c.beginPath(); c.moveTo(20, 30); c.lineTo(-30, 95 + Math.sin(t * 3) * 6); c.lineTo(60, 40); c.closePath(); c.fill();
    // guelras
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3;
    for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(70 + k * 12, -20); c.quadraticCurveTo(64 + k * 12, 0, 70 + k * 12, 20); c.stroke(); }
    // a boca (abre para baixo): rosa por dentro, dentes redondinhos
    if (b > 0.05) {
      const hx = 108, hy = 20, ang = b * 0.75;
      c.fillStyle = '#ff8fab';
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(205, 6); c.lineTo(hx + Math.cos(ang) * 95, hy + Math.sin(ang) * 95); c.closePath(); c.fill();
      circ(c, hx + 22, hy + 12 * b, 16 * b, '#c9184a');
      c.fillStyle = '#ffffff';
      for (let k = 0; k < 4; k++) { const x = 130 + k * 17; c.beginPath(); c.moveTo(x, 8 - k * 0.5); c.lineTo(x + 8, 8); c.lineTo(x + 4, 18); c.closePath(); c.fill(); }
      for (let k = 0; k < 3; k++) {
        const r = 40 + k * 18, x = hx + Math.cos(ang) * r, y = hy + Math.sin(ang) * r;
        c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.lineTo(x + Math.sin(ang) * 9, y - 9); c.closePath(); c.fill();
      }
    } else {
      // sorriso
      c.strokeStyle = '#1b1b2f'; c.lineWidth = 3; c.beginPath(); c.moveTo(120, 22); c.quadraticCurveTo(160, 36, 190, 14); c.stroke();
    }
    // olho amigo
    circ(c, 140, -18, 13, '#ffffff'); circ(c, 144, -18, 7, '#1b1b2f'); circ(c, 147, -21, 2.5, '#ffffff');
    if (sh.ri > 0) { c.strokeStyle = '#1b1b2f'; c.lineWidth = 3; c.beginPath(); c.arc(140, -16, 11, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    c.restore();
    if (sh.amigo) G.gfx.heart(c, sh.x - d * 20 * T, sh.y - 150 * T + Math.sin(t * 3) * 6, 30, '#ff4d6d');
    if (sh.coracao > 0) for (let k = 0; k < 3; k++) G.gfx.heart(c, sh.x + (k - 1) * 40, sh.y - 190 * T - ((t * 60 + k * 25) % 70), 18, '#ff8fab');
  }

  function submarino(c, s, t) {
    c.save(); c.translate(s.x, s.y); c.scale(s.dir, 1);
    // luz da frente
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(70, 0, 8, 70, 0, 340);
    g.addColorStop(0, 'rgba(255,250,210,0.35)'); g.addColorStop(1, 'rgba(255,250,210,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(66, -8); c.lineTo(400, -110); c.lineTo(400, 110); c.lineTo(66, 8); c.closePath(); c.fill();
    c.restore();
    // hélice
    const h = Math.abs(Math.sin(s.helice)) * 22 + 4;
    c.fillStyle = '#adb5bd'; c.fillRect(-80, -3, 14, 6);
    c.beginPath(); c.ellipse(-84, 0, 5, h, 0, 0, TAU); c.fill();
    // barbatanas de morcego
    c.fillStyle = '#3c096c';
    c.beginPath(); c.moveTo(-40, -24); c.lineTo(-78, -50); c.lineTo(-66, -20); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-40, 22); c.lineTo(-78, 46); c.lineTo(-66, 18); c.closePath(); c.fill();
    // cúpula de vidro com o herói
    c.fillStyle = 'rgba(76,201,240,0.45)'; c.beginPath(); c.ellipse(8, -26, 30, 24, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#22223b'; circ(c, 10, -32, 11, '#22223b');
    c.beginPath(); c.moveTo(2, -40); c.lineTo(-1, -54); c.lineTo(8, -42); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(14, -42); c.lineTo(20, -54); c.lineTo(20, -40); c.closePath(); c.fill();
    circ(c, 16, -30, 4, '#ffd60a');
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(8, -26, 30, 24, 0, Math.PI, 0); c.stroke();
    // corpo
    c.fillStyle = '#23232e'; rr(c, -70, -26, 140, 52, 24); c.fill();
    c.strokeStyle = '#9d4edd'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#5a189a'; c.fillRect(-60, -4, 120, 8);
    emblema(c, -18, 8, 13);
    // janelinhas e farol
    circ(c, 30, 8, 7, '#4cc9f0'); circ(c, 48, 8, 7, '#4cc9f0');
    circ(c, 68, 0, 6, '#fff3b0');
    // pinos de Lego por cima
    for (let k = 0; k < 3; k++) circ(c, -50 + k * 16, -27, 5, '#2f2f3d');
    c.restore();
  }

  function desenhaBoca(c, t, W, H) {
    const b = mar.boca, s = b.sub, sh = b.sh;
    const kz = zoomDentro(W, H), VW = W / kz, x0 = b.camX, oy = (H - DENTRO_H * kz) / 2;
    c.fillStyle = '#7a0c2e'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(0, oy); c.scale(kz, kz); c.translate(-x0, 0);
    if (b.espirro > 0) c.translate(Math.sin(t * 60) * 10, Math.cos(t * 50) * 8);
    else if (b.abana > 0) c.translate(0, Math.sin(t * 40) * b.abana * 6);
    const xa = x0 - 30, xb = Math.min(x0 + VW + 30, DENTRO_W);
    // lá fora, pela boca aberta, vê-se o mar
    if (xa < 0) {
      const g0 = c.createLinearGradient(0, 0, 0, DENTRO_H);
      g0.addColorStop(0, '#48cae4'); g0.addColorStop(1, '#023e8a');
      c.fillStyle = g0; c.fillRect(xa, 0, -xa, DENTRO_H);
      c.fillStyle = sh.cor; c.fillRect(xa, 0, -xa + 10, 58); c.fillRect(xa, DENTRO_H - 58, -xa + 10, 58);
      c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const by = (DENTRO_H - ((t * 70 + i * 97) % DENTRO_H)); c.beginPath(); c.arc(-60 - (i % 3) * 45, by, 5 + (i % 3) * 2, 0, TAU); c.stroke(); }
    }
    // o túnel cor-de-rosa
    const xs = Math.max(xa, 0);
    const g = c.createLinearGradient(0, 0, 0, DENTRO_H);
    g.addColorStop(0, '#ff4d6d'); g.addColorStop(0.5, '#ffc2d1'); g.addColorStop(1, '#ff4d6d');
    c.fillStyle = g; c.beginPath();
    for (let x = xs; x <= xb; x += 20) { const y = centroDentro(x, b) - meiaAltura(x); if (x === xs) c.moveTo(x, y); else c.lineTo(x, y); }
    for (let x = Math.floor(xb / 20) * 20; x >= xs; x -= 20) c.lineTo(x, centroDentro(x, b) + meiaAltura(x));
    c.closePath(); c.fill();
    c.strokeStyle = '#c9184a'; c.lineWidth = 8; c.stroke();
    // costelas macias na barriga
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 10; c.lineCap = 'round';
    for (let x = 1260; x < 2480; x += 110) {
      if (x < xa - 40 || x > xb + 40) continue;
      const m = meiaAltura(x) - 12, cy = centroDentro(x, b);
      c.beginPath(); c.moveTo(x, cy - m); c.quadraticCurveTo(x + 34, cy, x, cy + m); c.stroke();
    }
    // a cauda: as varetas da barbatana
    if (xb > 3100) {
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 6;
      for (let k = -3; k <= 3; k++) {
        const cy = centroDentro(3150, b), ce = centroDentro(DENTRO_W, b);
        c.beginPath(); c.moveTo(3150, cy + k * 20); c.lineTo(DENTRO_W - 6, ce + k * 88); c.stroke();
      }
    }
    // a língua e a campainha (na boca)
    if (xa < 920) {
      c.fillStyle = '#ff758f'; c.beginPath(); c.ellipse(520, DCY + 236, 360, 80, 0, Math.PI, 0); c.fill();
      c.strokeStyle = '#e05780'; c.lineWidth = 6; c.beginPath(); c.moveTo(220, DCY + 200); c.quadraticCurveTo(520, DCY + 185, 820, DCY + 200); c.stroke();
      const ux = UVULA_X + Math.sin(b.uvula) * 22;
      c.strokeStyle = '#ff4d6d'; c.lineWidth = 22; c.lineCap = 'round';
      c.beginPath(); c.moveTo(UVULA_X, DCY - 232); c.quadraticCurveTo(UVULA_X, DCY - 160, ux, DCY - 120); c.stroke();
      circ(c, ux, 200, 28, '#ff4d6d'); circ(c, ux - 8, 192, 8, 'rgba(255,255,255,0.35)');
      // dentes redondinhos (não picam!)
      c.fillStyle = '#ffffff';
      for (let k = 0; k < 3; k++) {
        const x = -10 + k * 52;
        c.beginPath(); c.moveTo(x, DCY - 234); c.lineTo(x + 46, DCY - 234); c.quadraticCurveTo(x + 26, DCY - 140, x + 23, DCY - 152); c.quadraticCurveTo(x + 20, DCY - 140, x, DCY - 234); c.fill();
        c.beginPath(); c.moveTo(x + 20, DCY + 234); c.lineTo(x + 66, DCY + 234); c.quadraticCurveTo(x + 46, DCY + 140, x + 43, DCY + 152); c.quadraticCurveTo(x + 40, DCY + 140, x + 20, DCY + 234); c.fill();
      }
    }
    // placas
    function placa(x, y, txt) { if (x > xa - 120 && x < xb + 120) G.gfx.label(c, txt, x, y, 30, '#ffffff', 'center', '#a4133c'); }
    placa(110, DCY - 120, '⬅ MAR');
    placa(1000, DCY - 140, 'BARRIGA ➡');
    placa(2560, DCY - 130, 'CAUDA ➡');
    b.peixes.forEach(function (p) { if (p.x > xa - 60 && p.x < xb + 60) peixe(c, p, t); });
    submarino(c, s, t);
    b.morcegos.forEach(function (m) { morcegoLata(c, m.x, m.y, Math.atan2(m.vy, m.vx), m.t * 30, 2.1); });
    mar.textos.forEach(function (tx) { if (!tx.dentro) return; c.save(); c.globalAlpha = 1 - tx.age / tx.life; G.gfx.label(c, tx.t, tx.x, tx.y, tx.t === 'ATCHIM!' || tx.t === 'NHAC!' ? 90 : 40, tx.cor, 'center', '#590d22'); c.restore(); });
    c.restore();
    // as cócegas que faltam para o ATCHIM e o caminho até à cauda
    const yh = W < 600 ? sa.t + 150 : sa.t + 30;
    for (let i = 0; i < 6; i++) {
      c.beginPath(); c.arc(W / 2 + (i - 2.5) * 34, yh, 11, 0, TAU);
      c.fillStyle = i < b.cocegas ? '#ffd60a' : 'rgba(255,255,255,0.3)'; c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
    }
    const lx0 = W / 2 - 110, lx1 = W / 2 + 110, ly = yh + 34;
    c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, lx0, ly - 6, lx1 - lx0, 12, 6); c.fill();
    G.gfx.label(c, '🦈', lx1 + 18, ly + 1, 20, '#ffffff', 'center');
    circ(c, lx0 + clamp(s.x / DENTRO_W, 0, 1) * (lx1 - lx0), ly, 9, '#ffd60a');
  }

  function hudMar(c, t) {
    const x0 = sa.l + 14, y0 = sa.t + 14;
    G.gfx.star(c, x0 + 14, y0 + 16, 14, '#ffd60a', 0);
    G.gfx.label(c, '' + (G.state ? G.state.stars : 0), x0 + 34, y0 + 17, 22, '#ffffff', 'left', '#1b263b');
    // os tubarões amigos
    mar.tubaroes.forEach(function (sh, i) {
      const x = x0 + 22 + i * 54, y = y0 + 58;
      circ(c, x - 2, y, 25, sh.amigo ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.35)');
      c.save(); c.globalAlpha = sh.amigo ? 1 : 0.55;
      c.fillStyle = sh.cor; c.beginPath(); c.ellipse(x, y, 20, 10, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(x - 4, y - 8); c.lineTo(x + 2, y - 20); c.lineTo(x + 8, y - 8); c.fill();
      c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x - 28, y - 9); c.lineTo(x - 28, y + 9); c.fill();
      circ(c, x + 11, y - 2, 2.5, '#fff');
      c.restore();
      if (sh.amigo) G.gfx.heart(c, x, y - 26, 12, '#ff4d6d');
    });
  }

  /* =====================================================================
     PARA TESTAR
     ===================================================================== */
  S.debug = function () {
    if (!car) return {};
    return {
      fase: fase, ronda: ronda + 1, noCarro: heroi.noCarro, naMoto: !!heroi.naMoto, poder: poderFlutua,
      flutuantes: { voam: flutuantes.filter(function (f) { return f.estado === 'voa' || f.estado === 'sobe'; }).length, caem: flutuantes.filter(function (f) { return f.estado === 'cai'; }).length, chao: flutuantes.filter(function (f) { return f.estado === 'chao'; }).length },
      moto: moto ? { x: Math.round(moto.x), y: Math.round(moto.y), a: +moto.a.toFixed(2), vel: Math.round(Math.hypot(moto.vx, moto.vy)), incl: +moto.incl.toFixed(2), turbo: +moto.turbo.toFixed(2) } : null,
      mar: mar ? { sub: { x: Math.round(mar.sub.x), y: Math.round(mar.sub.y) }, boca: mar.boca ? { cocegas: mar.boca.cocegas, morcegos: mar.boca.morcegos.length, x: Math.round(mar.boca.sub.x), y: Math.round(mar.boca.sub.y), peixes: mar.boca.peixes.length, fogem: mar.boca.peixes.filter(function (p) { return p.foge; }).length, cauda: !!mar.boca.sh.cauda } : null,
        amigos: mar.tubaroes.filter(function (s) { return s.amigo; }).length, peixes: mar.peixes.length, morcegos: mar.morcegos.length } : null,
      carro: { x: Math.round(car.x), y: Math.round(car.y), a: +car.a.toFixed(2), vel: Math.round(Math.hypot(car.vx, car.vy)), banco: car.banco.length, creme: +car.creme.toFixed(1) },
      heroi: { x: Math.round(heroi.x), y: Math.round(heroi.y), desmonta: +heroi.desmonta.toFixed(1), seguidores: heroi.seguidores.length },
      viloes: viloes.map(function (v) { return { id: v.id, estado: v.estado, hp: v.hp, escudo: v.escudo, x: Math.round(v.x), y: Math.round(v.y) }; }),
      agentes: agentes.length, pessoas: pessoas.length, redes: redes.length, tartes: tartes.length, nuvens: nuvens.length, pocas: pocas.length, parts: parts.length,
      stats: stats
    };
  };
  S.api = {
    autopiloto: function (on) { piloto = (on === undefined ? !piloto : !!on) ? {} : null; return !!piloto; },
    carro: function (x, y, a) { if (!car) S.enter(); if (!heroi.noCarro) entraNoCarro(); car.x = x; car.y = y; car.a = a || 0; car.vx = car.vy = 0; cam.x = x; cam.y = y; return S.debug().carro; },
    vilao: function (id) {
      if (!car) S.enter();
      const v = poeVilao(id || 'gargalhada', 0);
      if (v) { v.ag.A = noPerto(car.x + 700, car.y); v.ag.s = 0; v.ag.d = [1, 0]; const p = pontoAgente(v.ag); v.ag.x = p.x; v.ag.y = p.y; }
      return v ? v.id : null;
    },
    partir: function (i) { const v = viloes[i || 0]; if (v && v.estado === 'carro') { v.hp = 1; acertaCarroVilao(v, 'rede'); } return v && v.estado; },
    algemar: function (i) { const v = viloes[i || 0]; if (!v) return null; if (v.estado === 'carro') S.api.partir(i); v.estado = 'pe'; algema(v, 'api'); return v.estado; },
    prendeTodos: function () { viloes.forEach(function (v) { v.estado = 'preso'; if (v.ag) v.ag.fora = true; v.ag = null; }); return true; },
    sair: function () { if (heroi.noCarro) { car.vx = car.vy = 0; saiDoCarro(); } return heroi.noCarro; },
    moto: function (x, y, a) { if (!car) S.enter(); if (heroi.noCarro) { car.vx = car.vy = 0; saiDoCarro(); } if (x !== undefined) { moto.x = x; moto.y = y; moto.a = a || 0; } if (!heroi.naMoto) entraNaMoto(); cam.x = moto.x; cam.y = moto.y; return S.debug().moto; },
    motoDif: MOTO,
    saiMoto: function () { if (heroi.naMoto) { moto.vx = moto.vy = 0; saiDaMoto(); } return !heroi.naMoto; },
    poder: function () { ganhaPoder(); usaPoder(); return poderFlutua; },
    entrar: function () { if (!heroi.noCarro) entraNoCarro(); return heroi.noCarro; },
    tarte: function () { car.creme = 2.4; return true; },
    desmonta: function () { desmontaHeroi(); return heroi.desmonta; },
    policia: function (i) { const v = viloes[i || 0]; if (v && v.estado === 'algemado') chamaPolicia(v); return !!(v && v.policia); },
    ronda: function (r) { comecaRonda(clamp((r || 1) - 1, 0, 9)); return ronda + 1; },
    seguro: function () { return seguro(); },
    mar: function () { if (!mar) S.api.carro((RAMPA.x0 + RAMPA.x1) / 2, MUNDO + MEIA + 80, Math.PI / 2); if (!mar) { car.vy = 200; S.update(1 / 60); } return !!mar; },
    saiMar: function () { if (mar) saiMar(); return !mar; },
    sub: function (x, y) { if (!mar) return null; mar.sub.x = x; mar.sub.y = y; mar.sub.vx = mar.sub.vy = 0; mar.cam.x = x; mar.cam.y = y; return true; },
    boca: function (i) { if (!mar) S.api.mar(); entraBoca(mar.tubaroes[i || 0], false); return !!mar.boca; },
    dentro: function (x, y) { if (!mar || !mar.boca) return null; const s = mar.boca.sub; s.x = x; s.y = y === undefined ? DCY : y; s.vx = s.vy = 0; return true; },
    tubaroes: function () { return mar ? mar.tubaroes.map(function (s) { const b = bocaPos(s); return { x: Math.round(s.x), y: Math.round(s.y), dir: s.dir, boca: +s.boca.toFixed(2), amigo: s.amigo, bx: Math.round(b.x), by: Math.round(b.y) }; }) : null; },
    dif: DIF
  };

  G.scenes.morcegonegro = S;
})();
