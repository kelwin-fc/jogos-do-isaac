/* O CARNOTAURO (pedido do Isaac por voz, 2026-12-30): "Nós somos Carnotauros", "vamos ter que atacar dinossauros",
   "no final vai ser uma luta verdadeira". O Carnotauro foi um dinossauro de verdade: dois cornos por cima dos olhos,
   braços muito pequeninos e pernas de grande corredor. Por isso a CORNADA vale mais quanto mais depressa se vem a correr.
   Cinco terras: corre-se (rochas para partir, troncos e jatos para saltar) e no fim de cada uma há um dinossauro.
   Cada um luta à sua maneira e avisa sempre com ❗ antes de atacar; quem falha fica 💫 aberto e é aí que se ataca:
     Velocirraptores saltam; Triceratops investe; Anquilossauro dá com a cauda; Espinossauro usa as garras e a boca;
     Tiranossauro, a luta final, faz tudo e tem três partes. Cabeça contra cabeça é carregar depressa (choque).
   A MOCHILA (pedido do Isaac por voz, 2026-12-30: "uma mochila que dispara tudo, porque os caçadores nos põem isso
   para caçar e darmos e comermos nós"): no princípio dois caçadores põem-nos às costas uma mochila que aponta sozinha
   e dispara cocos, tomates, redes e foguetões de festa. De lado leva uma pistola de 14 canos para os foguetões
   (pedido dele: "uma pistola de 14 disparadores"): cada cano à vista é um foguetão carregado. Os lagartos acertados largam a comida e fogem; comer enche a
   mochila e dá-lhe mais tiros de cada vez.
   "Nós": a irmã Carnotaura corre connosco e ajuda. Ninguém se magoa a sério: quem perde fica cansado e foge ou fica
   amigo; se formos nós, descansamos, a irmã segura o outro e voltamos à luta. Cada volta ganha fica mais difícil.
   O ISAAC vai montado no Carnotauro e há uma OFICINA (pedido dele, 2026-12-31: "nós temos o Isaac e quando nós montarmos
   o que nós quisermos, umas coisas que são círculos e são tipo elétricas que nos fazem ficar mais fortes e pormos mais
   coisas"): argolas elétricas que se põem nos cornos, no pescoço, na cauda ou na pata, até três em cada sítio. Cada sítio
   dá a sua força, e todas juntas carregam o RAIO ⚡. Cada luta ganha dá mais uma argola e destranca capacete, foguetes e íman.
   Este motor serve para mais jogos: G.lutaDinos(C) faz uma cena de lutas com outro herói e outros bichos (js/trex.js).
   O Carnotauro é do tamanho do T-Rex (o Isaac fez questão): os dois têm es 1.14.
   Unidades: x para a direita, y é a altura acima do chão. Os desenhos estão em js/dinos.js. */
(function () {
  G.scenes = G.scenes || {};
  /* C: cena, guarda, tipo e cor do herói, vmax, es (tamanho), morde (força da dentada),
     trepa (trepa paredes de pedra e cada uma dá-lhe força), pisa (pisão em vez de cornada), mochila, mana { tipo, es, cor }, bichos, terras, amigos (na festa) e as falas em t */
  G.lutaDinos = function (C) {
  const S = {}, TAU = Math.PI * 2, GUARDA = C.guarda, VMAX = C.vmax, GR = 1560, F = C.t; let ES = 0.76, FRENTE = 98, MEIO = 60;
  const K = G.kit(C.cena, { salta: 'jump', morde: 'fire', corno: 'desliza', ruge: 'chama', mochila: 'campo', raio: 'horn' }, { salta: 0, morde: 2, corno: 1, ruge: 3, mochila: 5, raio: 4 });
  const clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, D = G.dino;

  const BICHOS = C.bichos, TERRAS = C.terras;
  // aviso: quanto tempo mostra o ❗; dura: o ataque; aberto: quanto tempo fica 💫 se falhar; salta: foge-se dele a saltar
  const ATAQUES = {
    dentada: { aviso: 0.66, dura: 0.24, aberto: 0.95, lanca: 120 },
    garras: { aviso: 0.55, dura: 0.22, aberto: 1, lanca: 80, vezes: 2 },
    salto: { aviso: 0.55, dura: 0.56, aberto: 0.8 },
    carga: { aviso: 0.85, dura: 1.25, aberto: 1.35, salta: true },
    cauda: { aviso: 0.72, dura: 0.34, aberto: 1.15, salta: true },
    pisao: { aviso: 0.8, dura: 0.35, aberto: 0.9, salta: true }
  };
  // o que a mochila dispara, por esta ordem: dano, velocidade; prende: a rede segura um bocadinho
  const TIROS = { coco: { e: '🥥', dano: 2.8, v: 820 }, tomate: { e: '🍅', dano: 2.4, v: 780 }, rede: { e: '🕸️', dano: 1.4, v: 700, prende: true }, foguetao: { e: '🚀', dano: 3, v: 760, festa: true } };
  const FILA = ['foguetao', 'foguetao', 'foguetao', 'coco', 'foguetao', 'foguetao', 'foguetao', 'rede', 'foguetao', 'foguetao', 'foguetao', 'tomate'], CHEIA = 14;
  const DICAS = { dentada: 'Quando ele abrir a boca, foge para trás!', garras: 'São duas patadas! Foge para trás!', salto: 'Quando ele se baixar, sai do sítio!', carga: 'Quando ele correr, salta por cima!', cauda: 'Quando ele rodar a cauda, salta!', pisao: 'Quando ele bater com a pata, salta as ondas!', pedra: 'Olha para a sombra no chão e foge!', jato: 'Espera que o jato pare!' };

  // a oficina: em cada sítio, o que as argolas fazem; e as outras coisas, com quantas lutas ganhas aparecem
  const SITIOS = { cornos: ['CORNADA', 'Nos cornos! A cornada fica mais forte!'], pescoco: ['DENTADA', 'No pescoço! A dentada fica mais forte!'], cauda: ['ESCUDO', 'Na cauda! Quem nos atacar leva um choque!'], pata: ['VELOCIDADE', 'Na pata! Corremos mais depressa!'] };
  const EXTRAS = { capacete: { e: '🪖', nome: 'CAPACETE', g: 1, voz: 'Um capacete! Os golpes doem menos!' }, foguetes: { e: '🚀', nome: 'SALTO DUPLO', g: 2, voz: 'Foguetes! Salta duas vezes no ar!' }, iman: { e: '🧲', nome: 'ÍMAN', g: 3, voz: 'Um íman! A comida vem ter connosco!' } };
  function arg(q) { return C.oficina ? G0.eq[q] || 0 : 0; }
  function postas() { return arg('cornos') + arg('pescoco') + arg('cauda') + arg('pata'); }
  function tem(q) { return !!(C.oficina && G0.ex[q]); }
  let G0, fase, ft, tempo, T, p, mana, es, coisas, ondas, pedras, cam, z, ch, AX, viu, quedas, gelo, amigos, comida, comT, decor, escuro, tAjuda, bichinhos, pedraT, ultimo, tiros, nTiro = 0, paredes = [];

  function chao(x) { const k = clamp((AX - 620 - x) / 200, 0, 1); return (Math.sin(x * 0.0043) * 16 + Math.sin(x * 0.011) * 7) * k + alt(x); }
  // as paredes de pedra que o T-Rex trepa: a luta é lá em cima, à altura 0, e o caminho começa em baixo
  function alt(x) { let h = 0; for (const q of paredes) if (q.x > x) h -= q.h; return h; }
  function guarda() { K.guarda(GUARDA, G0); }
  function nv() { return Math.min(6, G0.n - 1); }                         // 0 na primeira volta
  function ritmo() { return (1 + nv() * 0.09) * (1 - 0.07 * Math.min(3, quedas)); }      // cada vez que se cai, o outro abranda um bocadinho
  // quem trepa ganha força (T-Rex): 1 a 6, conforme as paredes já trepadas
  const PASSOS = [0, 1, 3, 5, 7, 9];
  function grau() { if (!C.trepa) return 1; let n = 1; while (n < 6 && G0.trepa >= PASSOS[n]) n++; return n; }
  function forca() { return 1 + (grau() - 1) * 0.17; }
  function medida() { ES = C.es; FRENTE = (C.frente || 129) * ES; MEIO = (C.meio || 79) * ES; }
  function nivel() { return 1 + Math.min(2, Math.floor(G0.carne / 8)); }      // quantos tiros saem de cada vez
  function brilha(q) { return nv() < 2 && q; }

  S.enter = function () {
    const g = K.le(GUARDA, {}) || {}; G0 = { n: Math.max(1, g.n || 1), terra: clamp(g.terra || 0, 0, 4), vit: g.vit || 0, carne: g.carne || 0, trepa: g.trepa || 0 };
    if (C.oficina) { G0.ganhou = g.ganhou === undefined ? G0.terra + G0.vit * 5 : g.ganhou; G0.eq = Object.assign({ cornos: 0, pescoco: 0, cauda: 0, pata: 0 }, g.eq); G0.ex = g.ex || {}; } K.reset(); tempo = 0; viu = {}; quedas = 0; medida();
    monta(G0.terra); fase = 'capa'; ft = 0; K.diz(F.ola, true);
  };
  S.exit = function () { guarda(); };

  function monta(i) {
    G0.terra = i; paredes = []; T = TERRAS[i]; AX = T.L + 620; es = []; coisas = []; ondas = []; pedras = []; tiros = []; comida = []; ch = null; gelo = 0; escuro = 1; comT = 9; tAjuda = 0; bichinhos = []; pedraT = 3; ultimo = null;
    p = { x: 90, y: 0, vx: 0, vy: 0, f: 1, fase: 0, hp: 100, raiva: 0, st: 'livre', tt: 0, pot: 0, inv: 0, bateu: false, buf: null, bufT: 0, boca: 0, inc: 0, est: 0, cauda: 0, deita: 0, flash: 0, mochila: !!C.mochila, mun: CHEIA, tiroT: 0, mira: 0, coice: 0 };
    mana = { x: -60, f: 1, fase: 2, vx: 0, st: 'segue', cd: 6, tt: 0, boca: 0, inc: 0 };
    let x = 760; for (let k = 0; x < T.L - 150; k++) { coisas.push({ t: T.cria[k % T.cria.length], x: x, hp: 1, t0: rnd(0, 2), m: 0, h: 290 + 30 * (k % 3) }); if (k % 2) comida.push({ x: x + 190, y: 0, vy: 0 }); x += rnd(330, 430); }
    paredes = coisas.filter(function (q) { return q.t === 'parede'; }); p.ax = p.x;
    for (let k = 0; k < 9; k++) bichinhos.push({ x: 560 + k * (T.L - 500) / 9 + rnd(-50, 50), vx: 0, fase: k, f: -1, v: rnd(270, 350) });
    amigos = i === 4 ? C.amigos : [];
    decor = []; for (let q = -500; q < AX + 1500; q += rnd(120, 230)) decor.push({ x: q, t: K.esc(T.dec), s: rnd(0.75, 1.3), r: Math.random(), tr: true });
    for (let q = -300; q < AX + 1300; q += rnd(70, 150)) decor.push({ x: q, t: T.dec.indexOf('feto') >= 0 ? 'feto' : 'rocha', s: rnd(0.3, 0.55), r: Math.random(), tr: false });
    cam = { x: 240, h: alt(90) }; z = zBase(); K.parts = [];
  }
  function comeca(i) {
    monta(i); fase = 'corre'; ft = 0; guarda(); medida(); if (C.mochila && i === 0 && !viu.mochila) { viu.mochila = true; fase = 'equipa'; p.mochila = false; K.banner('🎒 OS CAÇADORES!', 1800); K.diz('Os caçadores trouxeram uma mochila que dispara tudo! É para nós caçarmos!', true); return; }
    partida(i);
  }
  // os dois caçadores põem-nos a mochila
  function argolas() { return Math.min(12, 3 + G0.ganhou); }
  function oficina(i) {
    monta(i); fase = 'oficina'; ft = 0; guarda(); medida(); p.mochila = i > 0 || !!viu.mochila; K.sfx('clic'); const l = argolas() - postas();
    K.diz(!viu.oficina ? 'Põe as argolas elétricas onde quiseres! Toca num círculo!' : l ? 'Ganhaste mais uma argola elétrica! Onde a pomos?' : 'Podes mudar as argolas de sítio!', true); viu.oficina = true;
  }
  function naOficina() {
    if (ft < 0.35) return; p.vx = 0;
    for (const q in SITIOS) if (K.tocou('s_' + q)) {
      const n = arg(q), o = lugar(q); if (n < 3 && argolas() > postas()) { G0.eq[q] = n + 1; K.sfx('zap'); K.sfx('clic'); G.shake = 0.12; p.flash = 0.12; p.boca = 1; K.explode(o.x, o.y, 14, [D.COR_ARGOLA[q], '#ffffff'], 260); K.diz(SITIOS[q][1], true); }
      else if (n) { G0.eq[q] = 0; K.sfx('pop'); } else { K.sfx('boing'); K.diz('Já não há argolas! Toca num sítio que tenha para as tirar.', true); } guarda(); return;
    }
    for (const q in EXTRAS) if (K.tocou('x_' + q)) { if (G0.ganhou < EXTRAS[q].g) { K.sfx('boing'); K.diz('Ganha mais lutas para abrir isto!', true); } else { G0.ex[q] = !G0.ex[q]; K.sfx(G0.ex[q] ? 'tada' : 'pop'); if (G0.ex[q]) K.diz(EXTRAS[q].voz, true); guarda(); } return; }
    if (K.tocou('luta') || K.tocou('morde') || K.tocou('salta')) { K.sfx('roar'); comeca(G0.terra); }
  }
  function lugar(q) { const s = D.sitios(C.tipo, estadoPose(p, tempo))[q], o = tela(p.x, chao(p.x) + p.y), e = ES * z; return { x: o.x + s[0] * e * p.f, y: o.y + 4 * z + s[1] * e }; }
  // o RAIO das argolas: apanha todos os que estão perto e deixa-os tontos
  function raio() {
    p.carga = 0; const n = postas(); K.sfx('zap'); K.sfx('trovao'); G.shake = 0.5; gelo = 0.08; p.raioT = 0.45; p.raioA = []; K.banner('⚡ RAIO ELÉTRICO!', 1100);
    for (const e of vivos()) if (Math.abs(e.x - p.x) < 680) { p.raioA.push(e); const o = tela(e.x, e.m.alt * 0.6); K.explode(o.x, o.y, 18, ['#19c8ff', '#ffffff', '#ffe14a'], 380); if (e.st === 'ruge' || e.st === 'entra' || e.st === 'olha') continue; e.hp -= 4 + n * 1.5; e.flash = 0.2; e.st = 'tonto'; e.tt = 0.9 + n * 0.06; e.y = 0; e.at = null; fimHp(e); if (fase !== 'luta') break; }
  }
  function equipa(dt) {
    p.vx = 0; if (ft > 2 && !p.mochila) { p.mochila = true; K.sfx('clic'); K.sfx('tada'); G.shake = 0.12; K.banner('🚀 PISTOLA DE 14 CANOS!', 2000); K.diz('A mochila tem de lado uma pistola de catorze canos! Dispara foguetões!', true); const o = tela(p.x, 100 * ES); K.explode(o.x, o.y, 18, null, 260); }
    if (ft > 4 || ft > 0.6 && (K.tocou('mochila') || K.tocou('morde') || K.tocou('corno') || K.tocou('salta'))) { p.mochila = true; fase = 'corre'; ft = 0; partida(0); }
  }
  function partida(i) { K.banner((T.fogo ? '🌋 ' : '🌿 ') + T.nome, 2300); K.diz(i === 0 && !viu.corre ? F.arranque : T.nome.toLowerCase() + F.vamos, true); viu.corre = true; }
  function novoBicho(t, x) {
    const m = BICHOS[t], hp = m.hp * (1 + nv() * 0.14); return { q: t, m: m, x: x, y: 0, vx: 0, vy: 0, f: -1, fase: rnd(0, 6), hp: hp, max: hp, mostra: hp, st: 'entra', tt: 0, cd: rnd(0.6, 1.4), at: null, bateu: false, passou: false, vez: 0, boca: 0, inc: 0, est: 0, cauda: 0, deita: 0, garra: 0, flash: 0, parte: 1, t0: rnd(0, 9) };
  }
  function vivos() { return es.filter(function (e) { return e.st !== 'vencido' && e.st !== 'foge' && e.st !== 'amigo'; }); }
  function alvo() { let b = null, m = 1e9; for (const e of vivos()) { const d = Math.abs(e.x - p.x) + (e.st === 'entra' ? 900 : 0); if (d < m) { m = d; b = e; } } return b; }

  /* ---------------- update ---------------- */
  S.update = function (dt) {
    K.comeca(dt); if (gelo > 0) { gelo -= dt; dt *= 0.12; }      // um bocadinho parado em cada golpe forte, para se sentir
    tempo += dt; ft += dt; p.inv = Math.max(0, p.inv - dt); p.flash = Math.max(0, p.flash - dt); p.raioT = Math.max(0, (p.raioT || 0) - dt); es.forEach(function (e) { e.flash = Math.max(0, e.flash - dt); e.rede = Math.max(0, (e.rede || 0) - dt); }); escuro = Math.max(0, escuro - dt * 2);
    if (fase === 'capa') capa(); else if (fase === 'oficina') naOficina(); else if (fase === 'equipa') equipa(dt); else if (fase === 'corre') { corre(dt); if (p.x > AX - 420) entraLuta(); } else if (fase === 'entra') entra(dt); else if (fase === 'luta') luta(dt); else if (fase === 'venceu') venceu(dt); else if (fase === 'fim') fim(dt);
    moveMana(dt); moveBichinhos(dt); moveCam(dt); pose(dt); K.acaba();
  };
  function capa() {
    if (ft < 0.4) return;
    if (K.tocou('joga') || K.tocou('morde') || K.tocou('corno') || K.tocou('salta')) { K.sfx('roar'); if (C.oficina && !postas()) oficina(G0.terra); else comeca(G0.terra); }
    else if (K.tocou('oficina')) oficina(G0.terra); else if (K.tocou('inicio')) { K.sfx('pop'); G0.trepa = 0; comeca(0); } else if (K.tocou('final')) { K.sfx('roar'); G0.trepa = Math.max(G0.trepa, PASSOS[5]); comeca(4); }
  }
  function corre(dt) { jogador(dt); if (C.mochila) { mochila(dt); moveTiros(dt); } else moveOndas(dt); moveCoisas(dt); moveComida(dt); }
  function entraLuta() {
    fase = 'entra'; ft = 0; p.st = 'livre'; T.quem.forEach(function (t, i) { es.push(novoBicho(t, AX + 720 + i * 130)); }); K.sfx(BICHOS[T.quem[0]].som);
    K.banner(T.final ? '🔥 A LUTA FINAL! 🔥' : '⚔️ ' + nomeDe(), 2300); K.diz(T.voz, true);
  }
  function nomeDe() { return es.length > 1 && es[0].m.plural || es[0].m.nome; }
  function entra(dt) {
    p.vx = lerp(p.vx, p.x < AX - 230 ? 260 : 0, Math.min(1, dt * 6)); p.x += p.vx * dt; p.y = Math.max(0, p.y - 500 * dt); p.vy = 0; p.f = 1; anda(p, dt, p.vx);
    es.forEach(function (e, i) { const a = AX + 190 + i * 95, v = clamp((a - e.x) * 3, -420, 0); e.x += v * dt; e.f = -1; anda(e, dt, v); if (ft > 1.5) { e.boca = 1; e.inc = lerp(e.inc, -0.35, dt * 8); } });
    if (ft > 1.5 && !p.rugiu) { p.rugiu = true; G.shake = T.final ? 0.5 : 0.25; K.sfx('roar'); if (T.final) K.sfx('trovao'); }
    if (ft > (T.final ? 3 : 2.4)) { fase = 'luta'; ft = 0; es.forEach(function (e, i) { e.st = 'ronda'; e.cd = 0.8 + i * 0.7; }); K.banner('ATACA! 🦖', 1000); }
  }
  function luta(dt) {
    if (ch) choque(dt); else { jogador(dt); if (C.mochila) { mochila(dt); moveTiros(dt); } es.forEach(function (e) { bicho(e, dt); }); separa(); }
    if (fase !== 'luta') return;
    moveOndas(dt); movePedras(dt); moveComida(dt); es.forEach(function (e) { e.mostra = lerp(e.mostra, Math.max(0, e.hp), Math.min(1, dt * 5)); });
    if ((comT -= dt) < 0 && p.hp < 55 && !comida.length) { comT = 12; comida.push({ x: AX + rnd(-330, 330), y: 420, vy: 0 }); K.sfx('pop'); if (!viu.come) { viu.come = true; K.diz('Comida! Vai buscá-la para teres mais força!', true); } }
  }
  function anda(b, dt, v) { b.vel = Math.abs(v); b.fase += dt * v * b.f * 0.024 / (b.m ? Math.max(0.7, b.m.es) : 1); }

  /* ---- nós ---- */
  function jogador(dt) {
    const mx0 = K.eixo('volante').x, mx = Math.abs(mx0) < 0.18 ? 0 : clamp(mx0 * 1.25, -1, 1); p.tt += dt;
    if (K.tocou('morde') || K.taps.length) { p.buf = 'morde'; p.bufT = 0.22; } if (K.tocou('corno')) { p.buf = 'corno'; p.bufT = 0.22; } if (K.tocou('ruge') && p.raiva >= 100) { p.buf = 'ruge'; p.bufT = 0.3; }
    if ((p.bufT -= dt) < 0) p.buf = null;
    if (C.oficina) { const n = postas(); p.carga = Math.min(100, (p.carga || 0) + (n && fase === 'luta' ? dt * (1.4 + n * 0.5) : 0)); if (K.tocou('raio') && p.carga >= 100 && fase === 'luta' && p.st !== 'cansa') { raio(); if (fase !== 'luta') return; } if (p.y <= 0) p.duplo = false; }
    if (p.st !== 'trepa') p.rot = lerp(p.rot || 0, 0, Math.min(1, dt * 9));
    if (p.st === 'trepa') { trepa(dt, mx); return; }
    if (p.st === 'livre') {
      if (mx && !p.buf) p.f = mx > 0 ? 1 : -1;
      const vira = mx * p.vx < -10; p.vx += clamp(mx * VMAX * (1 + arg('pata') * 0.06) - p.vx, -dt * (mx ? 1700 : 1500), dt * (vira ? 1700 : mx ? 980 : 1500));
      if (p.y <= 0 && K.tocou('salta')) { p.vy = 590; p.y = 1; K.sfx('hop'); po(p.x, 4); } else if (tem('foguetes') && p.y > 20 && !p.duplo && K.tocou('salta')) { p.duplo = true; p.vy = 520; K.sfx('whoosh'); const o = tela(p.x, chao(p.x) + p.y); K.explode(o.x, o.y, 12, ['#ff9f1c', '#ffd166', '#ff5a1f'], 220); }
      if (p.buf) ataca(p.buf);
    } else if (p.st === 'morde') {
      p.vx *= Math.pow(0.02, dt); p.x += p.f * 210 * dt * (p.tt < 0.14 ? 1 : 0);
      if (p.tt > 0.11 && !p.bateu) { p.bateu = true; p.serie = tempo - (p.ultMorde || -9) < 0.75 ? (p.serie || 0) + 1 : 1; p.ultMorde = tempo; const gig = C.pisa && p.serie % 3 === 0; if (!golpe(FRENTE + 30, C.morde * forca() * (gig ? 1.7 : 1), 'morde')) K.sfx('nhac'); else if (gig && fase === 'luta') { G.shake = 0.25; K.banner('🦷 DENTADA GIGANTE!', 800); } } if (p.tt > 0.33) p.st = 'livre';
    } else if (p.st === 'corno' && C.pisa) {      // o pisão: o chão treme para os dois lados
      p.vx *= Math.pow(0.02, dt); if (p.tt > 0.3 && !p.bateu) {
        p.bateu = true; G.shake = 0.4; K.sfx('smash'); po(p.x + p.f * 40, 12); ondas.push({ x: p.x + p.f * 40, f: 1, t: 0, nossa: [] }, { x: p.x + p.f * 40, f: -1, t: 0, nossa: [] });
        coisas.forEach(function (q) { if (q.t === 'rocha' && q.hp > 0 && Math.abs(q.x - p.x) < 190) parteRocha(q, 0.55); });
      } if (p.tt > 0.62) { p.st = 'livre'; p.pisaT = tempo + 0.5; }
    } else if (p.st === 'corno') {
      if (p.tt < 0.34) p.vx = p.f * (330 + 210 * p.pot); else p.vx *= Math.pow(0.01, dt);
      if (!p.bateu && p.tt < 0.38) { if (golpe(FRENTE + 14, 5 + 17 * p.pot, 'corno')) { p.bateu = true; p.vx = -p.f * 90; p.tt = Math.max(p.tt, 0.34); } }
      if (p.tt > 0.56) p.st = 'livre';
    } else if (p.st === 'ruge') { p.vx *= Math.pow(0.01, dt); if (p.tt > 0.85) p.st = 'livre'; }
    else if (p.st === 'dor') { p.vx *= Math.pow(0.05, dt); if (p.tt > 0.4) p.st = 'livre'; }
    else if (p.st === 'cansa') {
      p.vx *= Math.pow(0.01, dt); p.hp = Math.min(75, p.hp + dt * 27); if (p.tt > 2.8) { p.st = 'livre'; p.inv = 1.6; p.raiva = Math.min(100, p.raiva + 35); K.sfx('roar'); K.banner('💪 DE PÉ OUTRA VEZ!', 1500); }
    }
    if (p.y > 0 || p.vy > 0) { p.vy -= GR * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; po(p.x, 5); K.sfx('kick'); } }
    p.x += p.vx * dt; const a = fase === 'luta' ? AX - 540 : 30, b = fase === 'luta' ? AX + 540 : 1e9; if (p.x < a) { p.x = a; p.vx = Math.max(0, p.vx); } if (p.x > b) { p.x = b; p.vx = Math.min(0, p.vx); }
    anda(p, dt, p.y > 0 ? 0 : p.vx); if (p.y <= 0 && Math.abs(p.vx) > 330 && Math.random() < dt * 16) po(p.x - p.f * 30, 1);
  }
  // trepar: segura-se o volante para a frente ou para cima, e cada toque em ⬆️ é um puxão
  function trepa(dt, mx) {
    const q = p.par, v = K.eixo('volante'), sobe = mx > 0 || v.y < -0.35, desce = mx < 0 || v.y > 0.5; p.puxa = Math.max(0, (p.puxa || 0) - dt); p.buf = null;
    if (K.tocou('salta') || K.tocou('morde') || K.taps.length) { p.puxa = 0.17; K.sfx('hop'); const o = tela(p.x + 40, chao(p.x) + p.y + 60); K.explode(o.x, o.y, 5, ['#a99a86', '#cfc2ab'], 150); }
    const w = p.puxa > 0 ? 400 : sobe ? 105 : desce ? -170 : 0; p.y += w * dt; p.fase += Math.abs(w) * dt * 0.05; p.vel = Math.min(210, Math.abs(w) * 2); p.vx = 0;
    if (p.y < 0) { p.y = 0; p.st = 'livre'; p.x = q.x - FRENTE * 0.72 - 40; p.ax = p.x; p.rot = 0; return; }
    p.rot = Math.asin(clamp(p.y / 125, 0, 0.97)); p.x = q.x - 5 - (FRENTE * 0.72 + 9) * (Math.cos(p.rot) - 0.243) / 0.757;
    if (p.y >= q.h) {
      p.x = q.x + 26; p.ax = p.x; p.y = 0; p.st = 'livre'; p.vx = 160; po(p.x, 10); K.sfx('kick'); p.hp = Math.min(100, p.hp + 15);
      if (!q.feita) { q.feita = true; const g0 = grau(); G0.trepa++; G.addStars(2); K.sfx('tada'); if (grau() > g0) { K.sfx('roar'); G.shake = 0.3; p.flash = 0.25; K.chuva(20); p.raiva = Math.min(100, p.raiva + 25); K.banner('💪 MAIS FORÇA! FORÇA ' + grau(), 2000); K.diz('Trepaste! Estás mais forte!', true); } else K.banner('🧗 TREPASTE!', 1200); }
    }
  }
  function ataca(q) {
    p.buf = null; if (q === 'corno' && C.pisa && (p.pisaT || 0) > tempo) return; const e = fase === 'luta' ? alvo() : null; if (e && Math.abs(e.x - p.x) < 460 && e.x !== p.x) p.f = e.x > p.x ? 1 : -1;
    p.st = q; p.tt = 0; p.bateu = false;
    if (q === 'corno') { p.pot = clamp((p.vx * p.f - 90) / 300, 0, 1); K.sfx('whoosh'); }
    if (q === 'ruge') {
      p.raiva = 0; K.sfx('roar'); K.sfx('trovao'); G.shake = 0.4; K.banner('📣 SUPER RUGIDO!', 1200); p.hp = Math.min(100, p.hp + 12);
      for (const v of vivos()) if (Math.abs(v.x - p.x) < 620 && v.st !== 'ruge') { v.st = 'tonto'; v.tt = 2.4; v.y = 0; v.vx = Math.sign(v.x - p.x) * 200 / v.m.peso; }
    }
  }
  function parteRocha(r, n) {
    r.hp -= n; const o = tela(r.x, chao(r.x) + 50); K.explode(o.x, o.y, r.hp > 0 ? 8 : 26, ['#a99a86', '#7e6f5e', '#cfc2ab'], 330); K.sfx(r.hp > 0 ? 'kick' : 'smash'); G.shake = r.hp > 0 ? 0.12 : 0.3; gelo = 0.05;
    if (r.hp <= 0) { p.raiva = Math.min(100, p.raiva + 10); G.addStars(1); comida.push({ x: r.x + 60, y: 40, vy: 260 }); if (!viu.rocha) { viu.rocha = true; K.diz('Pum! Que força!', true); } }
  }
  // um lagarto apanhado larga a comida e foge
  function apanha(b, o) { b.foi = true; b.f = 1; b.vx = 560; K.explode(o.x, o.y, 10, null, 220); K.sfx('pop'); comida.push({ x: b.x, y: 10, vy: 300 }); G.addStars(1); if (!viu.caca) { viu.caca = true; K.diz('Boa caçada! Ele largou a comida! Vai comer!', true); } }
  /* ---- a mochila que dispara tudo ---- */
  function boca() { const h = 122 * ES * (1 - 0.55 * p.deita) + p.y; return { x: p.x - p.f * 22 * ES, y: h }; }
  function caca() {      // a que é que ela aponta: o dinossauro da luta, um lagarto que foge ou uma rocha
    const b = boca(); let q = null, m = 1e9; const ve = function (x, y, cx) { const d = Math.abs(x - p.x) + ((x - p.x) * p.f < -30 ? 260 : 0); if (d < m && d < 760 && Math.abs(x - cam.x) < G.W / z / 2) { m = d; q = { x: x, y: y, vx: cx || 0 }; } };
    if (fase === 'luta') vivos().forEach(function (e) { ve(e.x, e.y + e.m.alt * 0.55, 0); }); else { bichinhos.forEach(function (o) { if (!o.foi) ve(o.x, 16, o.vx); }); if (!q) coisas.forEach(function (o) { if (o.t === 'rocha' && o.hp > 0 && o.x > p.x) ve(o.x, 50, 0); }); }
    if (!q) return { a: Math.atan2(-10, 400) }; const t = Math.abs(q.x - b.x) / 800; return { a: Math.atan2(q.y - b.y, (q.x + q.vx * t - b.x) * p.f), q: q };
  }
  function mochila(dt) {
    p.tiroT -= dt; p.coice = Math.max(0, p.coice - dt * 6); p.mun = Math.min(CHEIA, p.mun + dt * 0.8); const alvo = caca(); p.mira = lerp(p.mira, alvo.a, Math.min(1, dt * 16));
    if (!(K.segura('mochila') || K.tocou('mochila')) || p.st === 'cansa' || p.tiroT > 0) return;
    if (p.mun < 1) { if (K.tocou('mochila')) { K.sfx('clic'); if (!viu.vazia) { viu.vazia = true; K.diz('A mochila está vazia! Come para a encher!', true); } } return; }
    p.mun--; p.tiroT = 0.21; p.coice = 1; const t = FILA[nTiro++ % FILA.length], n = nivel(), b = boca();
    for (let i = 0; i < n; i++) { const a = alvo.a + (i - (n - 1) / 2) * 0.09, v = TIROS[t].v; tiros.push({ t: t, x: b.x + Math.cos(a) * p.f * 76 * ES, y: b.y + Math.sin(a) * 76 * ES, vx: Math.cos(a) * v * p.f, vy: Math.sin(a) * v, d: 1.15, a: rnd(0, 6), k: [1, 0.62, 0.48][n - 1] }); }
    K.sfx(TIROS[t].festa ? 'whoosh' : TIROS[t].prende ? 'teia' : 'canhao');
  }
  function moveTiros(dt) {
    for (const q of tiros) {
      q.d -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 11; const T2 = TIROS[q.t], o = tela(q.x, q.y + chao(q.x)); if (T2.festa && Math.random() < dt * 40) K.part(o.x, o.y, { vx: rnd(-40, 40), vy: rnd(-40, 40), d: 0.4, r: 5, cor: K.esc(K.CONF) });
      if (q.y < 4) { q.d = 0; po(q.x, 2); continue; }
      if (fase === 'luta') { const e = vivos().find(function (e) { return Math.abs(q.x - e.x) < e.m.meio + 24 && q.y < e.y + e.m.alt + 24 && q.y > e.y; }); if (e) { q.d = 0; acertaTiro(e, T2, q, o); } continue; }
      const b = bichinhos.find(function (b) { return !b.foi && Math.abs(b.x - q.x) < 40 && q.y < 52; }); if (b) { q.d = 0; apanha(b, o); continue; }
      const r = coisas.find(function (r) { return r.t === 'rocha' && r.hp > 0 && Math.abs(r.x - q.x) < 56 && q.y < 100; }); if (r) { q.d = 0; r.hp -= (T2.festa ? 0.2 : 0.12) * q.k; K.explode(o.x, o.y, r.hp > 0 ? 6 : 26, ['#a99a86', '#7e6f5e', '#cfc2ab'], 260); K.sfx(r.hp > 0 ? 'kick' : 'smash'); if (r.hp <= 0) comida.push({ x: r.x + 60, y: 40, vy: 260 }); }
    } tiros = tiros.filter(function (q) { return q.d > 0; });
  }
  function acertaTiro(e, T2, q, o) {
    if (e.st === 'ruge' || e.st === 'entra' || e.st === 'olha') { K.sfx('clong'); return; } const frente = e.f * (q.vx > 0 ? -1 : 1) > 0;
    if (frente && (e.st === 'ronda' || e.st === 'guarda') && Math.random() < e.m.bl * 0.75) { K.sfx('clong'); K.part(o.x, o.y, { txt: '🛡️', vy: -80, d: 0.5, r: 26 }); return; }
    const d = T2.dano * q.k * 0.62 * (e.st === 'recupera' || e.st === 'tonto' ? 1.5 : 1); e.hp -= d; e.flash = 0.04; p.raiva = Math.min(100, p.raiva + d * 0.35); K.sfx('pop'); K.explode(o.x, o.y, T2.festa ? 9 : 5, T2.festa ? null : ['#ffffff', '#ffd166', '#ff6b6b'], T2.festa ? 320 : 180); if (T2.festa) G.shake = Math.max(G.shake, 0.06);
    if (T2.prende && e.st === 'ronda' && !(e.redeT > tempo)) { e.redeT = tempo + 13; e.st = 'preso'; e.tt = 0.9; e.rede = 0.9; K.banner('🕸️ PRESO NA REDE!', 900); } fimHp(e);
  }
  // um golpe nosso: devolve true se acertou em alguma coisa
  function golpe(alcance, dano, tipo) {
    if (fase === 'corre') {
      if (!C.mochila) { const b = bichinhos.find(function (b) { return !b.foi && alt(b.x) === alt(p.x) && (b.x - p.x) * p.f > -40 && Math.abs(b.x - p.x) < alcance + 45; }); if (b) { apanha(b, tela(b.x, chao(b.x) + 20)); return true; } }
      const r = coisas.find(function (q) { return q.t === 'rocha' && q.hp > 0 && (q.x - p.x) * p.f > -10 && Math.abs(q.x - p.x) < alcance + 34; }); if (!r) return false;
parteRocha(r, tipo === 'corno' ? 0.4 + p.pot : C.pisa ? 0.4 : 0.22); return true;
    }
    let algum = false;
    for (const e of vivos()) {
      const dx = (e.x - p.x) * p.f, frente = e.f * (p.x - e.x) > 0, borda = frente ? e.m.frente * 0.72 : e.m.meio * 1.35; if (dx < -20 || dx > alcance + borda || p.y > e.m.alt + 10 || e.y > 70 && tipo === 'morde') continue;
      acerta(e, dano, tipo, frente); algum = true; if (!e.m.leve) break;
    }
    return algum;
  }
  function acerta(e, dano, tipo, frente) {
    const o = tela(e.x - p.f * e.m.meio * 0.7, e.y + e.m.alt * 0.6), aberto = e.st === 'recupera' || e.st === 'tonto'; if (e.st === 'ruge' || e.st === 'entra') return;
    if (e.st === 'ataca' && e.at === 'carga' && frente && (C.pisa ? tipo === 'morde' : tipo === 'corno' && p.pot > 0.25)) { comecaChoque(e); return; }
    if (frente && (e.st === 'ronda' || e.st === 'guarda') && Math.random() < e.m.bl * (tipo === 'corno' ? 1 - p.pot * 0.95 : 1)) {      // defendeu-se
      e.hp -= dano * 0.12; e.st = 'guarda'; e.tt = 0.4; e.cd = Math.min(e.cd, 0.2); p.vx = -p.f * 260; K.sfx('clong'); K.part(o.x, o.y, { txt: '🛡️', vy: -90, d: 0.8, r: 40 }); if (!viu.guarda) { viu.guarda = true; K.diz(F.guarda, true); } fimHp(e); return;
    }
    dano *= 1 + 0.13 * arg(tipo === 'morde' ? 'pescoco' : 'cornos'); if (postas()) { p.carga = Math.min(100, (p.carga || 0) + dano * 0.55); K.explode(o.x, o.y, 3, ['#19c8ff', '#ffffff'], 300); }
    dano *= aberto ? 2.1 : 0.72; const trava = e.st === 'aviso' && tipo === 'corno' && p.pot > 0.55; if (trava) dano *= 1.3;
    e.hp -= dano; e.flash = 0.16; e.vx = p.f * (70 + (tipo === 'corno' ? 330 * p.pot : 30)) / e.m.peso; p.raiva = Math.min(100, p.raiva + dano * 0.75); const forte = dano > 13;
    K.explode(o.x, o.y, forte ? 16 : 7, ['#fff3b0', '#ffd166', '#ffffff'], forte ? 380 : 240); if (forte) K.part(o.x, o.y - 10, { txt: '💥', vy: -50, d: 0.45, r: 62 }); K.sfx(tipo === 'morde' ? 'nhac' : 'smash'); if (forte) { gelo = 0.08; G.shake = 0.25; } else gelo = 0.03;
    if (trava) { e.st = 'tonto'; e.tt = 1.3; K.banner('✋ TRAVASTE-O!', 1100); K.sfx('tada'); } else if (e.m.leve && e.st !== 'ataca' && dano > 7) { e.st = 'tonto'; e.tt = 0.5; }
    fimHp(e);
  }
  function fimHp(e) {
    if (e.m.chefe && e.parte < 3 && e.hp <= e.max * (e.parte === 1 ? 0.67 : 0.34)) {      // o Rex zanga-se e a luta sobe
      e.hp = Math.max(e.hp, e.max * (e.parte === 1 ? 0.64 : 0.31)); e.parte++; e.st = 'ruge'; e.tt = 1.5; e.y = 0; p.vx = Math.sign(p.x - e.x) * 620; G.shake = 0.6; K.sfx('roar'); K.sfx('trovao'); ondas = [];
      K.banner(e.parte === 2 ? F.zangaB : '🔥 ÚLTIMA PARTE!', 1900); K.diz(F.zanga[e.parte - 2], true); if (e.parte === 2 && C.reforco) { const a = novoBicho(C.reforco, clamp(e.x - Math.sign(p.x - e.x) * 260, AX - 530, AX + 530)); a.st = 'ronda'; a.cd = 2.5; es.push(a); } return;
    }
    if (e.hp > 0) return; e.hp = 0; if (e.m.chefe) vivos().forEach(function (q) { if (q !== e) { q.hp = 0; q.st = 'vencido'; q.tt = 0; q.y = 0; q.at = null; } }); e.st = 'vencido'; e.tt = 0; e.y = 0; e.at = null; G.addStars(2); K.sfx('tada'); const o = tela(e.x, e.m.alt); K.part(o.x, o.y, { txt: '🏳️', vy: -60, d: 1.4, r: 44 });
    if (!vivos().length) { fase = 'venceu'; ft = 0; ondas = []; pedras = []; quedas = 0; gelo = 0.2; K.chuva(T.final ? 140 : 50); G.addStars(T.final ? 15 : 5); K.banner(T.final ? '🏆 GANHÁMOS A LUTA FINAL!' : '💪 ' + nomeDe() + (es.length > 1 ? ' CANSADOS!' : ' CANSADO!'), 2600); K.diz(T.final ? F.vitoria : e.m.leve ? 'Eles fugiram! Boa!' : 'Ele cansou-se! Agora é nosso amigo!', true); }
    else if (e.m.leve) { K.banner('🏃 FUGIU! FALTAM ' + vivos().length, 1300); } else if (!e.m.chefe && !es[0].m.chefe) K.banner('💤 JÁ ESTÁ UM! FALTA O OUTRO!', 1500);
  }
  function magoa(dano, de, tipo, forca) {
    if (p.inv > 0 || p.st === 'cansa' || ch) return false; if (C.oficina) {
      dano *= (1 - 0.06 * arg('cauda')) * (tem('capacete') ? 0.85 : 1); if (arg('cauda') && fase === 'luta' && tipo !== 'pedra' && tipo !== 'pisao') { const v = vivos().find(function (e) { return e.st === 'ataca' && Math.abs(e.x - p.x) < 420; }); if (v) { v.hp = Math.max(1, v.hp - 2 * arg('cauda')); v.flash = 0.2; K.sfx('zap'); const o = tela(v.x, v.m.alt * 0.6); K.explode(o.x, o.y, 12, ['#b15cff', '#ffffff'], 300); } }
    } const l = Math.sign(p.x - de) || -p.f; p.hp -= dano * (1 + nv() * 0.08) / (1 + (grau() - 1) * 0.04); p.st = 'dor'; p.tt = 0; p.vx = l * (forca || 380); p.vy = 200; p.y = Math.max(1, p.y); p.inv = 1; p.flash = 0.2; ultimo = tipo; G.shake = 0.3; gelo = 0.06; K.sfx('kick'); K.sfx('ouch');
    const o = tela(p.x, p.y + 70); K.part(o.x, o.y, { txt: '💥', vy: -40, d: 0.5, r: 54 }); K.explode(o.x, o.y, 8, ['#ffffff', '#ffd166'], 260);
    if (!viu['d' + tipo]) { viu['d' + tipo] = true; K.diz(DICAS[tipo], true); }
    if (p.hp <= 0) {
      p.hp = 0; p.st = 'cansa'; p.tt = 0; quedas++; K.sfx('uuu'); if (fase !== 'luta') { K.banner('😮‍💨 A descansar...', 1500); return true; } K.banner(F.ajudaB, 2400); K.diz(F.ajuda + (DICAS[ultimo] || ''), true); mana.st = 'segura'; mana.tt = 2.8;
      for (const e of vivos()) { e.hp = Math.min(e.max * (e.m.chefe ? [1, 0.67, 0.34][e.parte - 1] : 1), e.hp + (quedas > 2 ? 0 : e.max * 0.12)); e.st = 'olha'; e.tt = 3.4; e.y = 0; }
    }
    return true;
  }

  /* ---- os outros dinossauros ---- */
  function escolhe(e, d) {
    let l = e.m.at.slice(); if (e.m.chefe && e.parte > 1) l = l.concat(e.m.mais);
    l = l.filter(function (a) { return d < a[1] && (a[0] !== 'carga' || d > 230) && (a[0] !== 'pisao' || d > 150); }); return l.length ? K.esc(l)[0] : null;
  }
  function bicho(e, dt) {
    const dx = p.x - e.x, d = Math.abs(dx), l = Math.sign(dx) || 1, r = ritmo() * (e.m.chefe ? 1 + (e.parte - 1) * 0.09 : 1), A = e.at && ATAQUES[e.at]; let v = 0; e.tt -= dt;
    e.vx *= Math.pow(0.02, dt); e.x += e.vx * dt;
    if (e.st === 'ronda') {
      e.f = l; const id = e.m.ideal * (e.m.leve ? 1 + es.indexOf(e) * 0.28 : 1); v = d > id + 40 ? l * e.m.vel : d < id - 70 ? -l * e.m.vel * 0.6 : 0; if (p.st === 'cansa') v = -l * 60;
      if ((e.cd -= dt * r) < 0 && p.st !== 'cansa' && !es.some(function (q) { return q !== e && (q.st === 'aviso' || q.st === 'ataca'); })) { const a = escolhe(e, d); if (a) avisa(e, a, l, r); else { v = l * e.m.vel * 1.25; } }
    } else if (e.st === 'aviso') {
      if (e.at !== 'cauda') { if (e.tt > 0.22) e.f = l; } else e.f = -l; if (e.at === 'carga') { v = -e.f * 40; if (Math.random() < dt * 14) po(e.x - e.f * 40, 1); }
      if (e.tt <= 0) { e.st = 'ataca'; e.tt = A.dura; e.bateu = false; e.passou = false; e.dx = clamp(p.x - e.x, -430, 430); K.sfx(e.at === 'cauda' ? 'rabo' : e.at === 'carga' ? 'roar' : 'whoosh'); if (e.at === 'pisao') { G.shake = 0.4; K.sfx('smash'); po(e.x + e.f * 60, 12); ondas.push({ x: e.x + e.f * 70, f: 1, t: 0 }, { x: e.x - e.f * 10, f: -1, t: 0 }); } }
    } else if (e.st === 'ataca') {
      const n = 1 - Math.max(0, e.tt) / A.dura;
      if (e.at === 'dentada' || e.at === 'garras') { v = e.f * A.lanca / A.dura; if (n > 0.3 && !e.bateu) { const perto = dx * e.f > -30 && d < e.m.frente + 58; if (perto && p.y < 120) { if (magoa(e.m.dano, e.x, e.at)) e.bateu = true; } } }
      else if (e.choca) { e.f = l; v = l * 560; if (d < FRENTE + e.m.frente * 0.86 + 12) { e.choca = false; p.f = -l; p.pot = 1; comecaChoque(e); return; } if (e.tt <= 0) e.choca = false; }
      else if (e.at === 'carga') { v = e.f * 640 * r; if (d < e.m.meio + 56) { if (p.y < 48) { if (!e.bateu && magoa(e.m.dano * 1.05, e.x - e.f * 20, 'carga', 560)) e.bateu = true; } else e.passou = true; } if (Math.random() < dt * 30) po(e.x - e.f * 60, 2); if ((e.x - AX) * e.f > 500 && e.tt > 0) { e.tt = 0; if (!e.bateu) { e.parede = true; } } }
      else if (e.at === 'cauda') { if (d < e.m.tras + 46 && dx * e.f < 40 && n > 0.25) { if (p.y < 40) { if (!e.bateu && magoa(e.m.dano, e.x, 'cauda', 520)) e.bateu = true; } else e.passou = true; } }
      else if (e.at === 'salto') { v = e.dx / A.dura * 1.05; e.y = Math.sin(n * Math.PI) * 95; if (n > 0.35 && !e.bateu && d < 62 && Math.abs(e.y - p.y) < 74 && magoa(e.m.dano, e.x, 'salto')) e.bateu = true; }
      if (e.tt <= 0) {
        e.y = 0; const rep = (A.vezes || (e.at === 'dentada' && (e.parte > 2 || nv() > 2) ? 2 : 1)) - 1; if (e.vez < rep && !e.bateu) { e.vez++; e.st = 'aviso'; e.tt = 0.36 / r; e.max0 = e.tt; return; }
        e.st = 'recupera'; e.tt = A.aberto / Math.sqrt(r) * (e.bateu ? 0.45 : 1); e.max0 = e.tt;
        if (e.parede) { e.parede = false; e.st = 'tonto'; e.tt = 1.9; G.shake = 0.4; K.sfx('smash'); po(e.x + e.f * 80, 14); K.banner('💫 BATEU NA ROCHA!', 1200); }
        if (e.passou && !e.bateu) { K.part(tela(p.x, 0).x, tela(p.x, p.y + 120).y, { txt: '👍', vy: -70, d: 0.8, r: 36 }); p.raiva = Math.min(100, p.raiva + 14); K.sfx('star'); if (!viu.salto) { viu.salto = true; K.diz('Boa! Agora ataca, ataca!', true); } }
      }
    } else if (e.st === 'recupera' || e.st === 'tonto' || e.st === 'guarda' || e.st === 'preso' || e.st === 'olha' || e.st === 'ruge') {
      if (e.st === 'olha') { e.f = Math.sign(mana.x - e.x) || 1; v = -e.f * 40; }
      if (e.tt <= 0) { if (e.st === 'ruge') { pedraT = 1; if (e.parte > 2 && p.st !== 'cansa') { e.st = 'ataca'; e.at = 'carga'; e.f = l; e.tt = 2; e.bateu = false; e.passou = false; e.choca = true; K.sfx('roar'); return; } } e.cd = e.st === 'guarda' || e.st === 'preso' ? 0.1 : rnd(e.m.cd[0], e.m.cd[1]); e.st = 'ronda'; }
    } else if (e.st === 'vencido') { if (e.m.leve && e.tt < -0.8) { e.st = 'foge'; e.f = e.x > AX ? 1 : -1; K.sfx('guincho'); } }
    else if (e.st === 'foge') { v = e.f * 480; }
    e.x += v * dt; if (e.st !== 'foge' && e.st !== 'entra') e.x = clamp(e.x, AX - 545, AX + 545); if (Math.abs(v) > 5) anda(e, dt, v); else e.vel = 0;
  }
  function avisa(e, a, l, r) {
    e.st = 'aviso'; e.at = a; e.tt = ATAQUES[a].aviso / r; e.max0 = e.tt; e.vez = 0; K.sfx(a === 'carga' || a === 'pisao' ? 'bicho' : 'bip'); if (!viu['a' + a]) { viu['a' + a] = true; K.diz(DICAS[a], true); }
  }
  function separa() {      // ninguém entra dentro de ninguém, a não ser quem salta ou quem vem em carga
    for (const e of vivos()) { if (e.st === 'ataca' && (e.at === 'carga' || e.at === 'salto') || p.y > 46 && e.m.alt < 140) continue; const dx = p.x - e.x, frente = e.f * dx > 0, m = MEIO + (frente ? e.m.frente * 0.62 : e.m.meio * 0.8), d = Math.abs(dx); if (d < m) { const l = Math.sign(dx) || -1, q = (m - d); p.x += l * q * 0.45; if (e.m.peso < 1) e.x -= l * q * 0.4; } }
  }
  function moveOndas(dt) { for (const o of ondas) { o.t += dt; o.x += o.f * 440 * dt; if (o.nossa) { if (o.t > 0.8) o.t = 9; for (const e of vivos()) if (Math.abs(e.x - o.x) < e.m.meio && e.y < 30 && o.nossa.indexOf(e) < 0 && e.st !== 'ruge' && e.st !== 'olha') { o.nossa.push(e); e.hp -= 5.5 * forca(); e.flash = 0.12; p.raiva = Math.min(100, p.raiva + 5); K.sfx('kick'); if (e.st === 'aviso' && Math.abs(e.x - p.x) < 330 && !(e.pisT > tempo)) { e.pisT = tempo + 7; e.st = 'tonto'; e.tt = 0.8; K.banner('🦶 PERDEU O EQUILÍBRIO!', 900); } fimHp(e); } continue; } if (Math.abs(o.x - p.x) < 34) { if (p.y < 26) { if (magoa(13, o.x - o.f * 30, 'pisao')) o.t = 9; } else if (!o.ok) { o.ok = true; p.raiva = Math.min(100, p.raiva + 8); K.sfx('star'); } } } ondas = ondas.filter(function (o) { return o.t < 1.7; }); }
  function movePedras(dt) {      // o vulcão atira pedras: a sombra mostra onde vão cair
    const rex = es.find(function (e) { return e.m.chefe && e.parte > 2 && e.st !== 'vencido'; }); if (rex && rex.st !== 'ruge' && p.st !== 'cansa' && (pedraT -= dt) < 0) { pedraT = rnd(2.4, 3.6) / ritmo(); pedras.push({ x: clamp(p.x + p.vx * 0.5 + rnd(-70, 70), AX - 520, AX + 520), t: 0, a: rnd(0, 6) }); }
    for (const q of pedras) { q.t += dt; if (q.t > 1.15 && !q.caiu) { q.caiu = true; K.sfx('kick'); G.shake = 0.15; const o = tela(q.x, 10); K.explode(o.x, o.y, 14, T.neve ? ['#ffffff', '#cfe8f5'] : ['#ff7a1a', '#5a4038', '#ffd166'], 280); if (Math.abs(q.x - p.x) < 58 && p.y < 90) magoa(11, q.x, 'pedra', 260); } } pedras = pedras.filter(function (q) { return !q.caiu; });
  }
  // cabeça contra cabeça: ganha quem empurrar mais, a carregar depressa
  function comecaChoque(e) { ch = { e: e, v: 0.1, t: 0, n: 0 }; e.y = 0; p.y = 0; p.vy = 0; p.st = 'livre'; e.f = -p.f; const m = (p.x + e.x) / 2, g = (FRENTE + e.m.frente * 0.86) / 2; p.x = clamp(m - p.f * g, AX - 520, AX + 520); e.x = p.x + p.f * g * 2; K.sfx('clong'); K.sfx('smash'); G.shake = 0.5; gelo = 0.12; K.banner((C.pisa ? '💪' : '🐂') + ' CABEÇA CONTRA CABEÇA!', 1500); K.diz('Empurra! Carrega depressa!', true); }
  function choque(dt) {
    const e = ch.e; ch.t += dt; if (K.tocou('corno') || K.tocou('morde') || K.tocou('empurra') || K.taps.length) { ch.v += 0.13; ch.n++; K.sfx('kick'); const o = tela(p.x + p.f * FRENTE, 118 * ES); K.explode(o.x, o.y, 5, ['#fff3b0', '#ffd166'], 200); }
    ch.v -= dt * (0.36 + nv() * 0.05 + (e.m.chefe ? 0.06 : 0)); const s = p.f * ch.v * 70 * dt; p.x += s; e.x += s; p.fase += dt * 5 * Math.sign(ch.v); e.fase -= dt * 5 * Math.sign(ch.v); if (Math.random() < dt * 14) po(ch.v > 0 ? e.x : p.x, 1); G.shake = Math.max(G.shake || 0, 0.05);
    if (ch.v >= 1 || ch.t > 6 && ch.v > 0) { ch = null; e.st = 'tonto'; e.tt = 2.3; e.at = null; e.hp -= 13; e.flash = 0.2; e.vx = p.f * 420 / e.m.peso; p.raiva = Math.min(100, p.raiva + 25); K.sfx('smash'); K.sfx('tada'); G.shake = 0.5; gelo = 0.1; K.banner('💪 GANHASTE O EMPURRÃO!', 1400); K.diz('Mais forte! Agora ataca!', true); fimHp(e); }
    else if (ch.v <= -1 || ch.t > 6) { ch = null; e.st = 'recupera'; e.tt = 0.8; e.at = null; p.inv = 0; magoa(9, e.x, 'carga', 560); }
  }

  /* ---- o caminho ---- */
  function moveCoisas(dt) {
    if (p.st !== 'trepa') for (const q of paredes) {
      const longe = FRENTE * 0.72 + 14; if (p.ax < q.x && p.x > q.x - longe) { if (p.y < q.h - 6) { if (p.st === 'livre') { p.st = 'trepa'; p.par = q; p.f = 1; p.vx = p.vy = 0; p.puxa = 0; K.sfx('clic'); if (!viu.parede) { viu.parede = true; K.diz('Uma parede de pedra! Trepa! Carrega na seta para ires mais depressa!', true); } } p.x = q.x - longe; } else if (p.x >= q.x) { p.y = Math.max(0, p.y - q.h); } }
      else if (p.ax >= q.x && p.x < q.x) p.y += q.h;
    } p.ax = p.x;
    for (const q of coisas) {
      q.t0 += dt; q.m = Math.max(0, q.m - dt); const dx = q.x - p.x, d = Math.abs(dx);
      if (q.t === 'rocha' && q.hp > 0 && d < Math.max(98, FRENTE * 0.85) && p.y < 96) { p.x = q.x - Math.sign(dx) * Math.max(98, FRENTE * 0.85); if (p.vx * dx > 0) p.vx = 0; if (!viu.pedra) { viu.pedra = true; K.diz(F.rocha, true); } }
      if (q.t === 'tronco' && d < 40 && p.y < 26 && q.m <= 0 && p.st !== 'cansa') { q.m = 1.2; p.vx = -p.vx * 0.35; p.vy = 220; p.y = 1; p.hp = Math.max(12, p.hp - 5); K.sfx('boing'); G.shake = 0.12; if (!viu.tronco) { viu.tronco = true; K.diz('Um tronco! Salta por cima!', true); } }
      if (q.t === 'jato') { const c = q.t0 % 2.7; q.on = c > 1.7; q.quase = c > 1.15 && c <= 1.7; if (q.on && d < 44 && p.y < 170 && p.inv <= 0) magoa(14, q.x + (p.vx >= 0 ? 20 : -20), 'jato', 330); }
    }
  }
  function moveComida(dt) { for (const q of comida) { if (tem('iman') && Math.abs(q.x - p.x) < 430) q.x += clamp((p.x - q.x) * 4, -330, 330) * dt; if (q.y > 0 || q.vy > 0) { q.vy -= 900 * dt; q.y += q.vy * dt; if (q.y < 0) { q.y = 0; q.vy = 0; } } if (Math.abs(q.x - p.x - p.f * 30) < 70 && q.y < 120 && alt(q.x) === alt(p.x) && p.st !== 'cansa' && p.st !== 'trepa') { q.ok = true; p.hp = Math.min(100, p.hp + 22); p.nham = 0.5; p.mun = Math.min(CHEIA, p.mun + 6); const n0 = nivel(); G0.carne++; if (C.mochila && nivel() > n0) { K.sfx('tada'); K.banner('🎒 A MOCHILA DISPARA ' + nivel() + ' DE CADA VEZ!', 2000); K.diz('Comemos tanto que a mochila ficou mais forte!', true); } K.sfx('nham'); G.addStars(1); const o = tela(q.x, 70); K.part(o.x, o.y, { txt: '😋', vy: -80, d: 0.9, r: 34 }); } } comida = comida.filter(function (q) { return !q.ok; }); }
  function sobe(b, dt) { if (!paredes.length) { b.dy = 0; return; } const a = alt(b.x); b.dy = lerp((b.dy || 0) + (b.ant === undefined ? 0 : b.ant - a), 0, Math.min(1, dt * 5)); b.ant = a; b.rot = lerp(b.rot || 0, b.dy < -40 ? 1.2 : 0, Math.min(1, dt * 9)); }
  function moveBichinhos(dt) { bichinhos.forEach(function (b) { sobe(b, dt); }); sobe(mana, dt); for (const b of bichinhos) { if (b.foi) { b.x += b.vx * dt; b.fase += 50 * dt; continue; } const d = b.x - p.x; if (d > -80 && d < 430) { b.f = 1; b.vx = b.v; } else b.vx *= Math.pow(0.1, dt); b.x += b.vx * dt; b.fase += Math.abs(b.vx) * dt * 0.09; } }
  function moveMana(dt) {      // a irmã: vem atrás, ajuda na luta e segura o outro quando descansamos
    const e = fase === 'luta' ? alvo() : null; let a = p.x - p.f * 165, v; mana.cd -= dt; mana.tt -= dt;
    if (fase === 'luta' && e) {
      const l = Math.sign(p.x - e.x) || -1; a = p.x + l * 190;
      if (mana.st === 'segura') { a = e.x + l * (e.m.frente + 70); mana.boca = 1; if (mana.tt <= 0) mana.st = 'segue'; }
      else if (mana.st === 'ajuda') { a = e.x + l * (e.m.frente * 0.7 + 50); if (Math.abs(a - mana.x) < 46 || mana.tt <= 0) { if (mana.tt > 0) { mana.boca = 1; e.hp = Math.max(e.hp - 3, 1); e.flash = 0.14; K.sfx('nhac'); const o = tela(e.x + l * e.m.meio, 90); K.explode(o.x, o.y, 6, ['#fff3b0', '#ffffff'], 200); } mana.st = 'segue'; mana.cd = 8; } }
      else if (mana.cd <= 0 && !ch && (e.st === 'ronda' || e.st === 'recupera') && Math.abs(p.x - e.x) < 520) { mana.st = 'ajuda'; mana.tt = 1.6; }
      a = clamp(a, AX - 640, AX + 640);
    } else mana.st = 'segue';
    v = clamp((a - mana.x) * 3.4, -500, 500); if (Math.abs(a - mana.x) < 14) v = 0; mana.vx = lerp(mana.vx, v, Math.min(1, dt * 7)); mana.x += mana.vx * dt; if (Math.abs(mana.vx) > 30) mana.f = mana.vx > 0 ? 1 : -1; else if (e) mana.f = e.x > mana.x ? 1 : -1; else mana.f = p.f; anda(mana, dt, mana.vx); mana.boca = Math.max(0, mana.boca - dt * 1.8); mana.inc = lerp(mana.inc, Math.abs(mana.vx) / 900, Math.min(1, dt * 8));
  }
  function venceu(dt) {
    p.vx *= Math.pow(0.02, dt); p.x += p.vx * dt; p.y = Math.max(0, p.y - 400 * dt); p.vy = 0; p.st = 'livre'; p.hp = Math.min(100, p.hp + dt * 40); anda(p, dt, p.vx); es.forEach(function (e) { bicho(e, dt); e.mostra = lerp(e.mostra, 0, dt * 5); });
    if (T.final) { if (ft > 3.4) { const e = es[0]; es.forEach(function (q) { q.st = 'amigo'; }); G0.trepa = 0; e.f = p.x > e.x ? 1 : -1; fase = 'fim'; ft = 0; G0.vit++; G0.n++; G0.terra = 0; if (C.oficina) G0.ganhou++; guarda(); K.sfx('roar'); G.shake = 0.3; K.banner(F.amigoB, 2600); K.diz(F.amigo, true); } }
    else if (ft > 3) { const e = es[0]; if (e.st === 'vencido') { e.st = 'amigo'; } escuro = 0; if (ft > 4.3) { p.vx = 0; if (C.oficina) { G0.ganhou++; viu.mochila = true; oficina(G0.terra + 1); } else comeca(G0.terra + 1); } }
  }
  function fim(dt) {
    const r = es[0], l = Math.sign(p.x - r.x) || -1, longe = Math.abs(p.x - r.x) > 330; p.vx = longe ? 0 : l * 150; p.x += p.vx * dt; anda(p, dt, p.vx); p.f = longe ? -l : l; r.f = l; if (Math.random() < dt * 5) K.chuva(3); if (Math.floor(ft / 3) !== Math.floor((ft - dt) / 3)) { K.sfx('roar'); G.shake = 0.2; }
    if (ft > 2.4) { if (K.tocou('mais') || K.tocou('morde')) { K.sfx('whoosh'); if (C.oficina) oficina(0); else comeca(0); } else if (K.tocou('final')) { K.sfx('roar'); G0.n = Math.max(1, G0.n); G0.trepa = PASSOS[5]; comeca(4); } }
  }

  /* ---- a pose de cada um, sempre a caminho da pose pedida ---- */
  function vai(b, q, v, dt, r) { b[q] = lerp(b[q] || 0, v, Math.min(1, dt * (r || 14))); }
  function pose(dt) {
    const c = p.st === 'corno', m = p.st === 'morde', ru = p.st === 'ruge' || fase === 'fim' && ft % 3 < 1, corr = clamp(Math.abs(p.vx) / VMAX, 0, 1); p.nham = Math.max(0, (p.nham || 0) - dt);
    vai(p, 'deita', p.st === 'cansa' && p.tt < 2.3 ? 1 : fase === 'equipa' && ft < 2.3 ? 0.55 : 0, dt, 7); vai(p, 'inc', ch ? 0.95 : c ? (C.pisa ? (p.tt < 0.3 ? -0.6 : 0.5) : 1) : ru ? -0.55 : p.st === 'dor' ? -0.6 : m ? 0.15 : corr * 0.38, dt, c ? 24 : 14); vai(p, 'est', m && p.tt < 0.2 ? 1 : c || ch ? 0.5 : 0, dt, 26); vai(p, 'boca', ru ? 1 : m ? (p.tt < 0.12 ? 1 : 0) : p.nham > 0 ? (Math.sin(tempo * 26) > 0 ? 0.7 : 0) : p.st === 'dor' ? 0.7 : 0, dt, 30); vai(p, 'cauda', p.y > 0 ? 0.5 : 0, dt, 9);
    for (const e of es) {
      const av = e.st === 'aviso', at = e.st === 'ataca', k = av ? 1 - Math.max(0, e.tt) / (e.max0 || 1) : 0, cab = e.at === 'dentada' || e.at === 'garras' || e.at === 'salto';
      vai(e, 'deita', e.st === 'vencido' ? 1 : e.st === 'recupera' || e.st === 'tonto' ? 0.14 : av && e.at === 'salto' ? 0.4 : 0, dt, e.st === 'vencido' ? 4 : 10);
      vai(e, 'inc', ch && ch.e === e ? 0.95 : av ? (e.at === 'carga' ? 0.9 : e.at === 'pisao' ? -0.7 : cab ? -0.32 * k - 0.1 : 0) : at ? (e.at === 'carga' ? 0.95 : e.at === 'pisao' ? 0.7 : cab ? 0.42 : 0.2) : e.st === 'ruge' || e.st === 'entra' && ft > 1.5 ? -0.5 : e.st === 'guarda' ? 0.75 : e.st === 'tonto' || e.st === 'recupera' ? 0.5 : e.st === 'amigo' && ft % 3 < 1 ? -0.4 : 0.05, dt, at ? 26 : 12);
      vai(e, 'est', at && cab ? 1 : 0, dt, 26); vai(e, 'boca', av && cab ? 0.5 + 0.5 * k : at && cab ? (e.tt > ATAQUES[e.at].dura * 0.4 ? 1 : 0) : e.st === 'ruge' || e.st === 'entra' && ft > 1.5 || e.st === 'amigo' && fase === 'fim' && ft % 3 < 1 ? 1 : e.st === 'recupera' ? 0.35 : 0, dt, 26);
      vai(e, 'cauda', av && e.at === 'cauda' ? -1 : at && e.at === 'cauda' ? 1 : 0, dt, at ? 30 : 10); vai(e, 'garra', av && e.at === 'garras' ? 1.5 : at && e.at === 'garras' ? -0.9 : 0, dt, 22);
    }
  }
  function po(x, n) { for (let i = 0; i < n; i++) { const o = tela(x + rnd(-24, 24), chao(x) + 4); K.part(o.x, o.y, { vx: rnd(-60, 60), vy: rnd(-90, -20), g: 90, d: rnd(0.4, 0.8), r: rnd(4, 10) * z, cor: T.fogo ? 'rgba(120,95,95,.55)' : 'rgba(214,190,150,.6)' }); } }

  /* ---------------- a câmara ---------------- */
  function zBase() { return G.W > G.H ? clamp(G.H / 490, 0.56, 1.6) : clamp(G.W / 640, 0.46, 1.4); }
  function solo() { return G.H * (G.W > G.H ? 0.7 : 0.56); }
  function moveCam(dt) {
    let ax = p.x + p.f * (G.W > G.H ? 150 : 90), az = zBase(); if (fase === 'equipa') ax = p.x + 40; if (fase === 'oficina') { ax = p.x + 4; az = Math.min(G.W / 440, (solo() - 62) / 262, 1.7); } const e = ch ? ch.e : fase === 'luta' || fase === 'entra' ? alvo() : fase === 'venceu' || fase === 'fim' ? es[es[0].m.chefe ? 0 : es.length - 1] : null;
    if (e && !(e.st === 'foge')) { ax = lerp(p.x, clamp(e.x, AX - 560, AX + 560), 0.5); az = clamp(G.W / (Math.abs(e.x - p.x) + e.m.frente + 232 + FRENTE), zBase() * 0.62, zBase() * (fase === 'fim' ? 0.9 : 1)); }
    if (fase === 'capa') { ax = p.x + 110; } const k = Math.min(1, dt * 4.5); cam.x = lerp(cam.x, ax, k); cam.h = paredes.length ? lerp(cam.h, alt(p.x) + (p.st === 'trepa' ? p.y : Math.max(0, p.y - 60) * 0.4), k) : 0; z = lerp(z, az, Math.min(1, dt * 3));
  }
  function tela(x, y) { return { x: G.W * 0.5 + (x - cam.x) * z, y: solo() - (y - cam.h) * z }; }

  /* ---------------- desenhar ---------------- */
  function planta(c, d, x, y, s) {
    const esc = !!T.fogo, v = Math.sin(tempo * 0.9 + d.r * 9) * 0.03; c.save(); c.translate(x, y); c.scale(s, s);
    if (d.t === 'conifera') {
      const h = 300 + d.r * 130; K.poli(c, [[-11, 4], [-6, -h], [6, -h], [12, 4]], '#5f452e'); c.fillStyle = '#4a3422'; for (let i = 1; i < 8; i++) c.fillRect(-9 + i * 0.4, -i * h / 9, 13, 3); c.rotate(v * 0.4);
      for (let i = 0; i < 6; i++) { const q = i / 5, w = 34 + q * 68, yy = -h + i * 27 - 10; c.fillStyle = ['#47834b', '#3c7443', '#33663b'][i % 3]; c.beginPath(); c.moveTo(0, yy - 26); c.quadraticCurveTo(w * 0.5, yy - 4, w, yy + 16); c.quadraticCurveTo(w * 0.4, yy + 12, 0, yy + 20); c.quadraticCurveTo(-w * 0.4, yy + 12, -w, yy + 16); c.quadraticCurveTo(-w * 0.5, yy - 4, 0, yy - 26); c.fill(); }
    } else if (d.t === 'feto' || d.t === 'cica') {
      const ci = d.t === 'cica', h = ci ? 62 + d.r * 34 : 0, n = 9; if (ci) { K.poli(c, [[-15, 4], [-11, -h], [11, -h], [15, 4]], '#6d5233'); c.fillStyle = '#4f3a23'; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-12 + j * 8, -i * h / 5 - 2); c.lineTo(-8 + j * 8, -i * h / 5 - 10); c.lineTo(-4 + j * 8, -i * h / 5 - 2); c.fill(); } }
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.33 + v * 2, l = (ci ? 84 : 92) * (1 - Math.abs(i - 4) * 0.05), ex = Math.cos(a) * l, ey = Math.sin(a) * l + Math.abs(i - 4) * 9; c.fillStyle = i % 2 ? '#4f9a45' : '#3f8240'; c.beginPath(); c.moveTo(-3, -h); c.quadraticCurveTo(ex * 0.55 - 8, -h + ey * 0.95 - 8, ex, -h + ey); c.quadraticCurveTo(ex * 0.55 + 6, -h + ey * 0.62 + 6, 3, -h); c.fill(); }
    } else if (d.t === 'cana') { for (let i = 0; i < 7; i++) { const x1 = (i - 3) * 9, h = 100 + ((i * 37) % 50); c.strokeStyle = i % 2 ? '#6f8f3f' : '#567a36'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, 4); c.quadraticCurveTo(x1, -h * 0.6, x1 + (i - 3) * 6 + v * 300, -h); c.stroke(); if (i % 2) { c.strokeStyle = '#6b4526'; c.lineWidth = 10; c.beginPath(); c.moveTo(x1 + (i - 3) * 5 + v * 260, -h + 22); c.lineTo(x1 + (i - 3) * 6 + v * 300, -h); c.stroke(); } } }
    else if (d.t === 'seca') { c.strokeStyle = esc ? '#2a1a1e' : '#6b4a35'; c.lineCap = 'round'; const h = 170 + d.r * 90; c.lineWidth = 15; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(12, -h * 0.5, -4, -h); c.stroke(); c.lineWidth = 7; [[-0.45, -60, -46], [-0.62, 64, -56], [-0.82, -46, -44], [-0.92, 34, -40]].forEach(function (q) { c.beginPath(); c.moveTo(4, h * q[0]); c.quadraticCurveTo(q[1] * 0.5, h * q[0] - 8, q[1], h * q[0] + q[2]); c.stroke(); }); }
    else pedregulho(c, 1, d.r, esc ? '#4d3b3c' : T.monte[1]); c.restore();
  }
  function pedregulho(c, s, r, cor) { c.save(); c.scale(s, s); K.poli(c, [[-58, 6], [-50, -34 - r * 14], [-22, -62], [16, -70 - r * 12], [46, -40], [60, 6]], D.tom(cor, 0.86)); K.poli(c, [[-50, -34 - r * 14], [-22, -62], [16, -70 - r * 12], [2, -38], [-30, -26]], D.tom(cor, 1.25)); K.poli(c, [[16, -70 - r * 12], [46, -40], [60, 6], [18, 6], [2, -38]], D.tom(cor, 0.66)); c.restore(); }
  function fundo(c, W, H, t) {
    const y0 = solo(), g = c.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); const s = zBase();
    if (T.fogo) for (let i = 0; i < 40; i++) { c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); K.circ(c, (i * 97.3) % W, (i * 53.7) % (y0 * 0.45), 1 + (i % 3) * 0.5, '#ffe08a'); } c.globalAlpha = 1;
    if (!T.fogo) { G.gfx.sun(c, W * 0.74, H * 0.15, 26 * s, t); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 331 + t * 7 - cam.x * 0.04) % (W + 260) + W + 260) % (W + 260) - 130, H * (0.1 + (i % 3) * 0.075), (24 + i * 6) * s, 0.75); }
    else {      // o vulcão ao longe, aceso; com o Rex zangado deita mais fogo
      const vx = W * 0.62 - (cam.x - AX) * 0.05 * s, vh = 300 * s, rex = es[0], f = rex && rex.parte > 2 ? 1 : 0.45; for (let i = 0; i < 5; i++) K.circ(c, vx + Math.sin(t * 0.5 + i) * 14 * s + i * 13 * s, y0 - vh - (22 + i * 32) * s, (24 + i * 9) * s, 'rgba(60,38,48,.5)');
      if (f > 0.9) for (let i = 0; i < 16; i++) { const q = (t * 0.7 + i * 0.137) % 1, a = -Math.PI / 2 + (i - 8) * 0.09; K.circ(c, vx + Math.cos(a) * q * 210 * s, y0 - vh + (Math.sin(a) * q * 210 + q * q * 170) * s, 5 * s * (1 - q * 0.6), i % 2 ? '#ffb02e' : '#ff5a1f'); }
      K.poli(c, [[vx - 330 * s, y0 + 20], [vx - 52 * s, y0 - vh], [vx + 50 * s, y0 - vh], [vx + 340 * s, y0 + 20]], '#3a1c2c'); K.poli(c, [[vx - 50 * s, y0 - vh], [vx + 48 * s, y0 - vh], [vx + 18 * s, y0 - vh * 0.72], [vx + 34 * s, y0 - vh * 0.4], [vx + 6 * s, y0 - vh * 0.1], [vx + 2 * s, y0 - vh * 0.5], [vx - 26 * s, y0 - vh * 0.75]], Math.sin(t * 3) > 0 ? '#ff6a24' : '#ff7d2e');
    }
    [[0.1, 150, 260], [0.22, 92, 190]].forEach(function (q, k) { c.fillStyle = T.monte[k]; c.beginPath(); c.moveTo(-10, H); for (let x = -10; x <= W + 20; x += 20) { const u = (x / s + cam.x * q[0]) / q[2], h = T.nome === 'O DESFILADEIRO' ? (Math.sin(u) > 0.1 ? 1 : 0.35) + Math.sin(u * 3.1) * 0.05 : 0.55 + Math.sin(u) * 0.3 + Math.sin(u * 2.3) * 0.15; c.lineTo(x, y0 - h * q[1] * s); } c.lineTo(W + 20, H); c.fill(); });
    if (!T.fogo) { const bx = ((W * 1.1 - cam.x * 0.2 * s) % (W + 900 * s) + W + 900 * s) % (W + 900 * s) - 340 * s; c.save(); c.globalAlpha = 0.6; c.translate(bx, y0 - 8 * s); c.scale(0.36 * s, 0.36 * s); D.brachio(c, { t: t, hx: 300, hy: -430 + Math.sin(t * 0.5) * 26 }); c.restore(); c.save(); c.globalAlpha = 0.85; c.translate((t * 34) % (W + 240) - 120, H * 0.24 + Math.sin(t) * 12); c.scale(0.4 * s, 0.4 * s); D.ptera(c, { t: t * 0.5 }); c.restore(); }
    for (let i = 0; i < 2; i++) { const par = 0.45, esp = 250 * z, off = -(cam.x * par * z + i * 120 * z); c.globalAlpha = 0.62; for (let j = Math.floor(-off / esp) - 1; j < (-off + W) / esp + 1; j++) { const r = Math.abs(Math.sin(j * 12.7 + i * 5) * 437.5) % 1; planta(c, { t: T.dec[(j % 3 + 3) % 3], r: r, s: 1 }, off + j * esp + r * 60 * z, y0 + 2, z * (0.5 + i * 0.12)); } c.globalAlpha = 1; }
  }
  function neve(c, W, H, t) { for (let i = 0; i < 70; i++) K.circ(c, ((i * 97.3 + Math.sin(t + i) * 26 - cam.x * 0.3) % W + W) % W, (i * 61.7 + t * (50 + i % 5 * 14)) % H, 1.6 + i % 3, 'rgba(255,255,255,.85)'); }
  function terreno(c, W, H, t) {
    const passo = 16, camada = function (dy, cor) { c.fillStyle = cor; c.beginPath(); c.moveTo(-10, H + 10); for (let x = -10; x <= W + passo; x += passo) c.lineTo(x, tela(0, chao(cam.x + (x - W / 2) / z)).y + dy * z); c.lineTo(W + 20, H + 10); c.closePath(); c.fill(); };
    const y0 = solo(), g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, T.chao[1]); g.addColorStop(1, T.chao[2]); camada(-14, T.chao[0]); camada(12, g);
    const i0 = Math.floor((cam.x - W / 2 / z) / 74); for (let i = i0; i < i0 + W / z / 74 + 2; i++) { const r = Math.abs(Math.sin(i * 7.13) * 91.7) % 1, o = tela(i * 74 + r * 40, chao(i * 74) - 30 - r * 130); c.fillStyle = r > 0.5 ? D.tom(T.chao[1], 1.2) : D.tom(T.chao[1], 0.72); c.beginPath(); c.ellipse(o.x, o.y, (7 + r * 13) * z, (3 + r * 5) * z, 0.2, 0, TAU); c.fill(); }
    if (T.agua) for (let i = i0; i < i0 + W / z / 74 + 2; i++) if (i % 4 === 0) { const o = tela(i * 74, chao(i * 74) - 22); c.fillStyle = 'rgba(120,190,190,.6)'; c.beginPath(); c.ellipse(o.x, o.y, 92 * z, 9 * z, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(o.x + Math.sin(t + i) * 12, o.y, 40 * z, 3 * z, 0, 0, TAU); c.stroke(); }
    if (T.fogo) for (let i = i0; i < i0 + W / z / 74 + 2; i++) if (i % 3 === 0) { const o = tela(i * 74, chao(i * 74) - 60), k = 0.6 + 0.4 * Math.sin(t * 2 + i); c.strokeStyle = 'rgba(255,' + Math.round(90 + 60 * k) + ',30,' + (0.5 + 0.4 * k) + ')'; c.lineWidth = 4 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x - 50 * z, o.y + 10 * z); c.lineTo(o.x - 12 * z, o.y - 4 * z); c.lineTo(o.x + 10 * z, o.y + 12 * z); c.lineTo(o.x + 54 * z, o.y - 2 * z); c.stroke(); }
  }
  function visivel(x, m) { return Math.abs(x - cam.x) < G.W / z / 2 + (m || 160); }
  function sombra(c, x, y, l) { const o = tela(x, chao(x)), k = clamp(1 - y / 260, 0.4, 1); c.fillStyle = 'rgba(0,0,0,' + 0.26 * k + ')'; c.beginPath(); c.ellipse(o.x, o.y + 5 * z, l * k * z, 11 * k * z, 0, 0, TAU); c.fill(); }
  function poeBicho(c, b, tipo, x, y, f, s, o) {      // desenha com a pose; ao levar um golpe pisca a branco
    const q = tela(x, chao(x) + y); c.save(); c.translate(q.x, q.y + 4 * z); c.scale(f * s * z, s * z); if (b.rot) c.rotate(-b.rot); if (b.flash > 0) c.filter = 'brightness(1.7)'; if (b.treme) c.translate(Math.sin(tempo * 60) * 2, 0);
    if (tipo === 'trice') { c.translate(0, (b.deita || 0) * 20); D.trice(c, { f: o.f, k: o.k, t: o.t, baixa: clamp((o.inc || 0) + (b.deita || 0), -0.5, 1.2), dorme: o.dorme }); } else if (tipo === 'anquilo') D.anquilo(c, o); else if (tipo === 'estego') D.estego(c, o); else D.cacador(c, tipo, o); c.restore();
  }
  function estadoPose(b, t) { return { f: b.fase, k: clamp((b.vel || 0) / 210, 0, 1), t: t + (b.t0 || 0), boca: b.boca, inc: b.inc, est: b.est, cauda: b.cauda, deita: b.deita, garra: b.garra, dorme: (b.deita || 0) > 0.6 }; }

  S.draw = function (c, t) {
    if (G.real) G.real.segue(cam.x * z, -cam.h * z);      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H; fundo(c, W, H, t); terreno(c, W, H, t);
    for (const d of decor) if (visivel(d.x, 220) && d.tr) { const o = tela(d.x, chao(d.x) + 8); planta(c, d, o.x, o.y, d.s * z * 0.86); }
    if (fase !== 'corre' && fase !== 'capa') [-1, 1].forEach(function (l) { const o = tela(AX + l * 655, 0); c.save(); c.translate(o.x, o.y + 6 * z); pedregulho(c, 2.3 * z, 0.4, T.fogo ? '#5a4445' : '#8d7f6d'); c.restore(); });
    if (T.final && (fase === 'venceu' || fase === 'fim')) amigos.forEach(function (a, i) { poeBicho(c, a, a.t, AX + a.x * 1.1, 30, a.x < 0 ? 1 : -1, a.s, { t: t + i, f: 0, k: 0, boca: ft % 3 < 1 ? 1 : 0, inc: 0 }); });
    for (const b of bichinhos) if (visivel(b.x) && fase === 'corre') poeBicho(c, b, 'raptor', b.x, Math.abs(Math.sin(b.fase)) * 5 + (b.dy || 0), b.f, 0.2, { t: t + b.fase, f: b.fase, k: Math.min(1, Math.abs(b.vx) / 200), cor: '#7d9a4a' });
    if (fase === 'corre' || fase === 'capa' || fase === 'entra') for (const q of coisas) if (visivel(q.x)) coisa(c, q, t);
    for (const q of comida) if (visivel(q.x)) { const o = tela(q.x, chao(q.x) + q.y + 26 + Math.sin(t * 4 + q.x) * 5); K.circ(c, o.x, o.y, 27 * z, 'rgba(255,240,150,.45)'); K.emoji(c, '🍖', o.x, o.y, 40 * z); }
    if (fase !== 'oficina') sombra(c, mana.x, 0, C.trepa ? 44 : 74); if (fase !== 'oficina') poeBicho(c, mana, C.mana.tipo, mana.x, 13 + (mana.dy || 0), mana.f, ES * C.mana.es, Object.assign(estadoPose(mana, t + 3), { cor: C.mana.cor, riscas: C.mana.riscas, inc: mana.inc }));
    for (const q of pedras) { const o = tela(q.x, 0), k = q.t / 1.15; c.fillStyle = 'rgba(0,0,0,' + (0.2 + k * 0.4) + ')'; c.beginPath(); c.ellipse(o.x, o.y + 4 * z, 58 * k * z + 10, 11 * k * z + 3, 0, 0, TAU); c.fill(); const a = tela(q.x + (1 - k) * 120, (1 - k) * 620 + 26); K.circ(c, a.x, a.y, 30 * z, T.neve ? 'rgba(255,255,255,.4)' : 'rgba(255,120,30,.4)'); K.circ(c, a.x, a.y, 20 * z, T.neve ? '#ffffff' : '#4b3230', T.neve ? '#9cc7de' : '#ff7a1a', 4); }
    es.forEach(function (e) { if (!visivel(e.x, 330)) return; sombra(c, e.x, e.y, e.m.meio * 1.25); e.treme = e.st === 'aviso'; poeBicho(c, e, e.m.tipo || e.q, e.x, e.y, e.f, e.m.es, Object.assign(estadoPose(e, t), { zanga: e.m.chefe && e.st !== 'amigo' && e.st !== 'vencido', cor: e.m.cores ? e.m.cores[es.indexOf(e) % 3] : e.m.cor, crista: e.m.crista })); });
    if (p.st !== 'trepa') sombra(c, p.x, p.y, 103 * ES); if (p.st === 'corno' && p.pot > 0.3 && p.tt < 0.36) for (let i = 1; i < 4; i++) { const o = tela(p.x - p.f * (80 + i * 42) * ES, p.y + (40 + i * 24) * ES); c.strokeStyle = 'rgba(255,255,255,' + (0.6 - i * 0.13) + ')'; c.lineWidth = 6 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x - p.f * 80 * z, o.y); c.stroke(); }
    c.globalAlpha = p.inv > 0 && p.st !== 'cansa' && Math.sin(t * 34) > 0.3 ? 0.55 : 1; c.save(); if (p.st === 'trepa') { c.beginPath(); c.rect(0, 0, W, tela(0, chao(p.par.x - 60) - 4).y); c.clip(); }      // a cauda fica atrás da erva
    poeBicho(c, p, C.tipo, p.x, p.y, p.f, ES, Object.assign(estadoPose(p, t), { cor: C.cor, riscas: C.riscas, barriga: C.barriga, costas: C.oficina ? levaIsaac : p.mochila ? desenhaMochila : null, argolas: C.oficina ? G0.eq : null })); c.restore(); c.globalAlpha = 1;
    if (C.mochila && G0.terra === 0 && (fase === 'equipa' || fase === 'corre' && p.x < 900)) cacadores(c, t);
    if (p.raioT > 0) {      // os raios que saem das argolas
      const a = tela(p.x + p.f * 40, 150 * ES); for (const e of p.raioA) { const b = tela(e.x, e.y + e.m.alt * 0.6); for (let v = 0; v < 3; v++) { c.beginPath(); c.moveTo(a.x, a.y); for (let i = 1; i < 9; i++) c.lineTo(lerp(a.x, b.x, i / 9) + rnd(-14, 14) * z, lerp(a.y, b.y, i / 9) + rnd(-34, 34) * z); c.lineTo(b.x, b.y); c.lineJoin = 'round'; c.strokeStyle = '#19c8ff'; c.globalAlpha = 0.55; c.lineWidth = 9 * z; c.stroke(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 3 * z; c.stroke(); } }
    }
    for (const q of tiros) { const o = tela(q.x, q.y + chao(q.x)); c.save(); c.translate(o.x, o.y); if (q.t === 'foguetao') { c.scale(Math.sign(q.vx) || 1, 1); c.rotate(Math.PI / 4 + Math.atan2(-q.vy, Math.abs(q.vx))); } else c.rotate(q.a); K.emoji(c, TIROS[q.t].e, 0, 0, (q.t === 'foguetao' ? 44 : 32) * z); c.restore(); }
    for (const o of ondas) { const q = tela(o.x, chao(o.x)); c.globalAlpha = clamp(((o.nossa ? 0.8 : 1.7) - o.t) * 3, 0, 1); K.poli(c, [[q.x - 32 * z, q.y + 6 * z], [q.x - 16 * z, q.y - 24 * z], [q.x - 4 * z, q.y - 10 * z], [q.x + 8 * z, q.y - 36 * z], [q.x + 18 * z, q.y - 14 * z], [q.x + 34 * z, q.y + 6 * z]], o.nossa ? '#cfe3a0' : '#8b6a52', o.nossa ? '#ffffff' : '#ffb02e', 3); c.globalAlpha = 1; }
    es.forEach(function (e) {      // os sinais por cima da cabeça
      const o = tela(e.x + e.f * e.m.frente * 0.4, e.y + e.m.alt + 44), A = e.at && ATAQUES[e.at]; if (e.st === 'aviso') { const s = (44 + Math.sin(t * 24) * 6) * Math.max(0.7, z); K.circ(c, o.x, o.y, s * 0.72, A.salta ? '#3a86ff' : '#ff3b30', '#fff', 3); K.letra(c, A.salta ? '⬆' : '!', o.x, o.y + 1, s * 0.85, '#fff'); }
      else if (e.st === 'recupera' || e.st === 'tonto') for (let i = 0; i < 3; i++) K.emoji(c, '⭐', o.x + Math.cos(t * 6 + i * 2.1) * 34 * z, o.y + 14 * z + Math.sin(t * 6 + i * 2.1) * 9 * z, 20 * z); if (e.rede > 0) { const m = tela(e.x, e.m.alt * 0.55); K.emoji(c, '🕸️', m.x, m.y, e.m.alt * z); } if (e.st === 'vencido') K.emoji(c, '💤', o.x, o.y - 10 * z + Math.sin(t * 2) * 5, 34 * z); else if (e.st === 'amigo') K.emoji(c, '💛', o.x, o.y + Math.sin(t * 4) * 6, 40 * z);
    }); if (p.st === 'cansa') { const o = tela(p.x, 150 * ES); K.emoji(c, '😮‍💨', o.x, o.y + Math.sin(t * 3) * 6, 44 * z); }
    for (const d of decor) if (!d.tr && visivel(d.x, 100)) { const o = tela(d.x, chao(d.x) - 34); planta(c, d, o.x, o.y, d.s * z * 0.8); }
    if (T.neve) neve(c, W, H, t); K.pinta(c); if (escuro > 0) { c.fillStyle = 'rgba(0,0,0,' + escuro + ')'; c.fillRect(0, 0, W, H); } if (fase === 'venceu' && !T.final && ft > 3.7) { c.fillStyle = 'rgba(0,0,0,' + clamp((ft - 3.7) * 1.8, 0, 1) + ')'; c.fillRect(0, 0, W, H); } painel(c, W, H, t, sa, deit);
  };
  // o Isaac, montado: em cima da mochila, ou no lombo enquanto ela não chega
  const ISAAC = { alt: 96, cab: 1.42, forte: 0.15, pele: '#f1c9a5', cabelo: '#4a2f1b', corte: 'menino', camisola: '#e63946', manga: 'curta', calca: '#2b3a55', sapato: '#f1faee', humor: 'feliz' };
  function levaIsaac(c) {
    if (p.mochila) desenhaMochila(c); const m = p.mochila, festa = fase === 'venceu' || fase === 'fim' || p.st === 'ruge' || p.raioT > 0, w = Math.sin(tempo * 9), b = Math.min(1, Math.abs(p.vx) / 300) * Math.abs(Math.sin(p.fase)) * 3;
    if (tem('foguetes')) [-30, -20].forEach(function (x, i) { const y = m ? -20 - i * 13 : 2 + i * 8; c.save(); c.translate(x - 12, y); if (p.y > 0 && p.duplo || fase === 'oficina') K.poli(c, [[-10, -4], [-26 - 7 * w, 0], [-10, 4]], '#ff9f1c'); K.rr(c, -12, -5, 26, 10, 5); c.fillStyle = '#e9eef2'; c.fill(); c.fillStyle = '#e63946'; c.fillRect(6, -5, 5, 10); c.restore(); });
    ISAAC.cabeca = tem('capacete') ? function (c) { c.fillStyle = '#4a7a3f'; c.beginPath(); c.arc(0, -4, 15.5, Math.PI, TAU); c.closePath(); c.fill(); c.fillStyle = '#355c2d'; c.fillRect(-16.5, -6, 35, 4); K.circ(c, 0, -13, 3.4, '#ffe14a'); } : null;
    c.save(); c.translate(-12, (m ? -30 : 13) - b); c.rotate(-0.12 - (p.inc || 0) * 0.35); c.scale(0.74, 0.74); G.humano(c, { pa: -1.25, da: 1.15, pb: -1.1, db: 1.2, chao: false, bA: festa ? -1.2 + w * 0.3 : 0.25, eA: festa ? 0 : -0.3, bB: festa ? -1.5 - w * 0.3 : 0.35, eB: festa ? 0 : -0.2, t: tempo }, ISAAC); c.restore();
    if (tem('iman')) K.emoji(c, '🧲', m ? -34 : -30, m ? -48 : -12, 22);
  }
  // a mochila de couro com o canhão que roda; (0,0) é o lombo, virado para a direita
  function desenhaMochila(c) {
    c.strokeStyle = '#5a3a20'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, -6); c.quadraticCurveTo(-26, 24, -16, 46); c.moveTo(22, -6); c.quadraticCurveTo(28, 24, 20, 46); c.stroke();
    K.emoji(c, '🥥', -15, -42, 20); K.emoji(c, '🍅', 4, -43, 19);
    const g = c.createLinearGradient(0, -40, 0, 6); g.addColorStop(0, '#b9783f'); g.addColorStop(1, '#70431f'); K.rr(c, -32, -38, 64, 44, 11); c.fillStyle = g; c.fill(); c.strokeStyle = '#4b2c13'; c.lineWidth = 2.5; c.stroke();
    K.rr(c, -32, -38, 64, 17, 9); c.fillStyle = '#c98a4d'; c.fill(); K.rr(c, -21, -16, 24, 18, 5); c.fillStyle = '#8f5a2c'; c.fill(); K.caixa(c, -5, -27, 10, 12, 3, '#ffd166', '#8a6414', 1.5);
    // de lado, a pistola de 14 canos: em cada boca vê-se o foguetão que ainda lá está
    c.save(); c.translate(6, -14); c.rotate(-(p.mira || 0)); c.translate(-(p.coice || 0) * 7, 0); const q = c.createLinearGradient(0, -24, 0, 24); q.addColorStop(0, '#c3d0d9'); q.addColorStop(0.5, '#7f909c'); q.addColorStop(1, '#46545f');
    K.rr(c, -34, -15, 26, 30, 7); c.fillStyle = '#3d4a55'; c.fill(); K.rr(c, -14, -24, 62, 48, 8); c.fillStyle = q; c.fill(); c.strokeStyle = '#2c3740'; c.lineWidth = 2; c.stroke(); c.lineWidth = 1.6; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-6, -24 + i * 9.6); c.lineTo(44, -24 + i * 9.6); c.stroke(); } c.fillStyle = '#e63946'; c.fillRect(2, -24, 8, 48); c.fillRect(32, -24, 5, 48);
    c.fillStyle = '#25303a'; c.strokeStyle = '#ffd166'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(51, 0, 21, 29, 0, 0, TAU); c.fill(); c.stroke();
    let n = 0; [3, 4, 4, 3].forEach(function (m, l) { for (let k = 0; k < m; k++) { const x = 51 + (k - (m - 1) / 2) * 9.2, y = (l - 1.5) * 12.4, cheio = n++ < Math.floor(p.mun); K.circ(c, x, y, 4.3, '#0b1116', '#aebcc7', 1.3); if (cheio) { K.circ(c, x, y, 2.9, '#ff4d4d'); K.circ(c, x + 0.7, y - 0.9, 1, '#ffffff'); } } });
    if (p.coice > 0.5) { K.circ(c, 78, 0, 15 * p.coice, 'rgba(255,209,102,.8)'); K.circ(c, 76, 0, 8 * p.coice, '#fff3b0'); } c.restore();
  }
  // os caçadores: gente de chapéu, simpática, que nos ajuda e depois fica a dizer adeus
  function cacadores(c, t) {
    const H = [{ x: -96, f: 1, s: { alt: 104, forte: 0.5, pele: '#d9a47c', cabelo: '#3d2a1c', corte: 'curto', camisola: '#8a7a48', manga: 'curta', calca: '#5d5136', bota: '#4a3220', sapato: '#4a3220', humor: 'feliz' } }, { x: 74, f: -1, s: { alt: 98, forte: 0.2, pele: '#8d5a3a', cabelo: '#1f1713', corte: 'comprido', camisola: '#b5643c', manga: 'curta', calca: '#4d5a3a', bota: '#3f2c1c', sapato: '#3f2c1c', humor: 'feliz' } }];
    H.forEach(function (h, i) {
      const x = 90 + h.x, o = tela(x, chao(x) - 16), poe = !p.mochila; c.save(); c.translate(o.x, o.y); c.scale(h.f * z, z);
      h.s.cabeca = function (c) { c.fillStyle = '#7a5a32'; c.beginPath(); c.ellipse(0, -7, 17, 3.6, -0.06, 0, TAU); c.fill(); K.rr(c, -9, -19, 18, 13, 5); c.fill(); c.fillStyle = '#3f2c1c'; c.fillRect(-9, -11, 18, 3); };
      const ad = Math.sin(t * 8 + i) * 0.35; G.humano(c, { pa: -0.05, da: 0.06, pb: 0.1, db: 0.05, bA: poe ? -0.75 : -1.05 + ad, eA: poe ? -0.2 : -0.4, bB: poe ? -0.6 : 1.7, eB: poe ? -0.2 : 0.2, t: t }, h.s); c.restore();
    });
    if (!p.mochila) { const k = clamp((ft - 0.7) / 1.3, 0, 1), o = tela(p.x - 18 * ES, (206 - 114 * k * k) * ES); c.save(); c.translate(o.x, o.y); c.scale(ES * z, ES * z); desenhaMochila(c); c.restore(); }
  }
  function coisa(c, q, t) {
    if (q.t === 'parede') {      // a parede de pedra do degrau
      const o = tela(q.x, chao(q.x)), s = z, h = q.h * s, cor = T.chao[1]; K.poli(c, [[o.x - 26 * s, o.y + h + 14 * s], [o.x - 12 * s, o.y + h * 0.72], [o.x - 20 * s, o.y + h * 0.45], [o.x - 9 * s, o.y + h * 0.2], [o.x - 12 * s, o.y - 3 * s], [o.x + 90 * s, o.y - 3 * s], [o.x + 120 * s, o.y + h + 14 * s]], D.tom(cor, 0.8));
      K.poli(c, [[o.x - 12 * s, o.y - 3 * s], [o.x + 90 * s, o.y - 3 * s], [o.x + 76 * s, o.y + 15 * s], [o.x - 14 * s, o.y + 17 * s]], D.tom(T.chao[0], 1.12)); K.poli(c, [[o.x + 40 * s, o.y + 16 * s], [o.x + 78 * s, o.y + 16 * s], [o.x + 118 * s, o.y + h + 14 * s], [o.x + 58 * s, o.y + h + 14 * s]], D.tom(cor, 0.64));
      for (let i = 0; i < 5; i++) { const y = o.y + h * (0.2 + i * 0.165), x = o.x + ((i * 37) % 30 - 8) * s; K.poli(c, [[x - 12 * s, y], [x + 16 * s, y - 5 * s], [x + 24 * s, y + 5 * s], [x - 4 * s, y + 11 * s]], D.tom(cor, 1.25)); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(x - 6 * s, y + 13 * s); c.lineTo(x + 26 * s, y + 8 * s); c.stroke(); }
      if (q.x > p.x && q.x - p.x < 560 && p.st !== 'trepa') K.emoji(c, '🧗', o.x + 30 * s, o.y + h * 0.35 - Math.sin(t * 4) * h * 0.12, 46 * s); return;
    }
    const o = tela(q.x, chao(q.x)), s = z; c.save(); c.translate(o.x, o.y + 6 * s);
    if (q.t === 'rocha') { if (q.hp > 0) { pedregulho(c, 1.32 * s, 0.6, T.fogo ? '#6b5354' : '#978876'); if (q.hp < 1) { c.strokeStyle = '#2e251e'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(-34 * s, -70 * s); c.lineTo(-8 * s, -48 * s); c.lineTo(-20 * s, -24 * s); c.lineTo(8 * s, 0); c.stroke(); } if (visivel(q.x, -60) && Math.abs(q.x - p.x) < 520) K.emoji(c, C.pisa ? '🦶' : '🐂', 0, (-124 + Math.sin(t * 6) * 6) * s, 36 * s); } else for (let i = 0; i < 5; i++) { c.save(); c.translate((i - 2) * 28 * s, 0); pedregulho(c, 0.17 * s, 0.3, T.fogo ? '#6b5354' : '#978876'); c.restore(); } }
    else if (q.t === 'tronco') { const g = c.createLinearGradient(0, -34 * s, 0, 4 * s); g.addColorStop(0, '#a37248'); g.addColorStop(1, '#54361f'); K.rr(c, -56 * s, -36 * s, 112 * s, 40 * s, 18 * s); c.fillStyle = g; c.fill(); K.circ(c, 40 * s, -16 * s, 19 * s, '#d8ab74', '#6b4526', 3); K.circ(c, 40 * s, -16 * s, 9 * s, '#b98048'); c.fillStyle = '#5da04a'; c.beginPath(); c.ellipse(-22 * s, -36 * s, 25 * s, 6 * s, 0, 0, TAU); c.fill(); }
    else { const fo = T.fogo; K.poli(c, [[-46 * s, 4 * s], [-20 * s, -18 * s], [20 * s, -18 * s], [46 * s, 4 * s]], fo ? '#43292b' : '#8b7a63'); c.fillStyle = fo ? '#ff7a1a' : '#bfe9f2'; c.beginPath(); c.ellipse(0, -18 * s, 19 * s, 5 * s, 0, 0, TAU); c.fill(); const n = q.on ? 13 : q.quase ? 4 : 1; for (let i = 0; i < n; i++) { const k = (t * (q.on ? 2.2 : 0.9) + i / n) % 1, h = q.on ? 190 : 34; c.globalAlpha = 1 - k * 0.8; K.circ(c, Math.sin(i * 9 + t * 5) * (6 + k * 22) * s, (-20 - k * h) * s, (8 + k * 15) * s, fo ? (i % 2 ? '#ffb02e' : '#ff5a1f') : (i % 2 ? '#ffffff' : '#d5f1f7')); } c.globalAlpha = 1; }
    c.restore();
  }
  function barra(c, x, y, w, h, k, cor, k2) { K.caixa(c, x, y, w, h, h / 2, '#1e293b', '#fff', 2); if (k2 > 0.02) K.caixa(c, x + 2, y + 2, Math.max(h - 4, (w - 4) * k2), h - 4, h / 2 - 2, '#ffffff'); if (k > 0.02) K.caixa(c, x + 2, y + 2, Math.max(h - 4, (w - 4) * k), h - 4, h / 2 - 2, cor); }
  function painel(c, W, H, t, sa, deit) {
    if (fase === 'capa') {
      const cy = deit ? H * 0.24 : H * 0.17; K.letra(c, F.titulo, W / 2, cy, deit ? 50 : 42, '#ffd166', W * (deit ? 0.6 : 0.9)); K.letra(c, 'Terra ' + (G0.terra + 1) + ' de 5 · ' + T.nome + (G0.n > 1 ? ' · Volta ' + G0.n : ''), W / 2, cy + 40, 18, '#fff', W * 0.86);
      const by = H * (deit ? 0.82 : 0.76), l = [['joga', '▶️', 'JOGAR', '#95d5b2']]; if (C.oficina) l.push(['oficina', '⚡', 'ARGOLAS', '#ffe14a']); if (G0.terra > 0) l.push(['inicio', '⏮️', 'DO PRINCÍPIO', '#a8dadc']); if (G0.vit > 0) l.push(['final', C.icone || '🌋', 'LUTA FINAL', '#ffb4a2']); l.forEach(function (q, i) { K.botao(c, q[0], W / 2 + (i - (l.length - 1) / 2) * Math.min(118, W * 0.94 / l.length), by, Math.min(i ? 38 : 46, W * 0.42 / l.length), q[1], { cor: q[3], nome: q[2], brilha: !i }); }); return;
    }
    if (fase === 'oficina') {
      const l = argolas() - postas(); K.letra(c, l ? '⚡ ' + l + (l > 1 ? ' argolas para pôr' : ' argola para pôr') : 'Tudo posto! Toca para tirar', W / 2, sa.t + 26, deit ? 24 : 21, '#ffd166', W * 0.62);
      for (const q in SITIOS) { const o = lugar(q), n = arg(q), rr = Math.max(27, 25 * z), pu = l && n < 3 ? Math.sin(t * 6) * 3 : 0; K.zona('s_' + q, o.x - rr - 4, o.y - rr - 4, rr * 2 + 8, rr * 2 + 8); c.lineWidth = 4; c.strokeStyle = D.COR_ARGOLA[q]; c.globalAlpha = 0.9; c.setLineDash([9, 7]); c.lineDashOffset = -t * 20; c.beginPath(); c.arc(o.x, o.y, rr + pu, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        const lx = q === 'cauda' ? o.x : o.x + (rr + (q === 'pescoco' ? 34 : 10)), al = q === 'cauda' ? 'center' : 'left', ly = q === 'cauda' ? o.y - rr - 24 : o.y - 7; K.letra(c, SITIOS[q][0], lx, ly, 14, '#fff', al === 'left' ? W - lx - 8 : 120, al); for (let i = 0; i < 3; i++) K.circ(c, (al === 'left' ? lx + 7 : lx - 16) + i * 16, ly + 16, 5.5, i < n ? D.COR_ARGOLA[q] : 'rgba(20,25,40,.55)', '#fff', 1.6); }
      const rb = deit ? 29 : 30, by = H - sa.b - rb - 24; let i = 0; for (const q in EXTRAS) { const a = G0.ganhou >= EXTRAS[q].g; K.botao(c, 'x_' + q, sa.l + rb + 16 + i++ * (rb * 2.75), by, rb, a ? EXTRAS[q].e : '🔒', { cor: tem(q) ? '#95d5b2' : 'rgba(255,255,255,.8)', nome: a ? EXTRAS[q].nome : 'GANHA ' + EXTRAS[q].g, apagado: !a }); }
      K.botao(c, 'luta', W - sa.r - 58, H - sa.b - 62, 42, '▶️', { cor: '#95d5b2', brilha: !l, nome: 'VAMOS!' }); return;
    }
    if (fase === 'fim') { if (ft > 3.2) K.letra(c, F.campeoes, W / 2, H * (deit ? 0.2 : 0.2), 38, '#ffd166', W * 0.62); if (ft > 2.4) { K.botao(c, 'mais', W / 2 - 66, H * (deit ? 0.83 : 0.76), 46, '▶️', { cor: '#95d5b2', brilha: true, nome: 'MAIS DIFÍCIL' }); K.botao(c, 'final', W / 2 + 66, H * (deit ? 0.83 : 0.76), 42, C.icone || '🌋', { cor: '#ffb4a2', nome: 'OUTRA FINAL' }); } return; }
    const y = sa.t + 12, l = Math.min(200, W - 170), x = sa.l + 10; K.caixa(c, x, y, l, 62, 16, 'rgba(15,23,42,.6)'); K.emoji(c, '🦖', x + 20, y + 20, 24); barra(c, x + 40, y + 11, l - 52, 18, clamp(p.hp / 100, 0, 1), p.hp < 30 ? (Math.sin(t * 12) > 0 ? '#ff3b30' : '#ff9f1c') : '#4ade80'); K.emoji(c, '📣', x + 20, y + 45, 18); barra(c, x + 40, y + 38, l - 52, 13, p.raiva / 100, p.raiva >= 100 ? (Math.sin(t * 10) > 0 ? '#ffd60a' : '#ff9f1c') : '#ff9f1c');
    if (C.trepa) { const q = grau(), by = fase === 'corre' ? y + 88 : y + 68; K.caixa(c, x, by, l, 26, 13, 'rgba(15,23,42,.6)'); K.emoji(c, '💪', x + 16, by + 13, 17); K.letra(c, 'FORÇA', x + 29, by + 14, 13, '#ffd166', 52, 'left'); for (let i = 0; i < 6; i++) K.caixa(c, x + 84 + i * (l - 94) / 6, by + 7, (l - 94) / 6 - 3, 12, 4, i < q ? '#ffd166' : 'rgba(255,255,255,.22)'); } else { K.caixa(c, x + l + 8, y, 62, 30, 15, 'rgba(15,23,42,.6)'); K.emoji(c, '🍖', x + l + 24, y + 16, 19); K.letra(c, String(G0.carne), x + l + 50, y + 16, 17, '#fff', 30); }
    if (fase === 'corre') { const by = y + 72; K.caixa(c, x, by, l, 9, 4, 'rgba(15,23,42,.55)'); K.caixa(c, x, by, Math.max(9, l * clamp(p.x / (AX - 420), 0, 1)), 9, 4, '#ffd166'); K.emoji(c, '⚔️', x + l, by + 4, 20); }
    else if (es.length && !ch) {      // o fôlego do outro
      const w = deit ? Math.min(330, W * 0.34) : W - 40, bx = W / 2 - w / 2 - (deit ? 20 : 0), by = deit ? H - sa.b - 50 : sa.t + 158; let h = 0, m = 0, mo = 0; es.forEach(function (e) { if (es[0].m.chefe && e !== es[0]) return; h += Math.max(0, e.hp); m += e.max; mo += e.mostra; }); K.letra(c, nomeDe(), W / 2 - (deit ? 20 : 0), by - 2, 16, '#fff', w); barra(c, bx, by + 10, w, 19, h / m, '#ff5d5d', mo / m); if (T.final) [0.335, 0.665].forEach(function (k) { c.fillStyle = '#fff'; c.fillRect(bx + w * k, by + 11, 3, 17); });
    }
    const r = deit ? clamp(H * 0.16, 46, 76) : clamp(W * 0.155, 50, 82), cy = H - sa.b - r - 18; K.stick(c, 'volante', sa.l + r + 18, cy, r, '#c8553d');
    const e = fase === 'luta' ? alvo() : null, A = e && e.st === 'aviso' && ATAQUES[e.at], aberto = e && (e.st === 'recupera' || e.st === 'tonto'), rb = r * 0.7, bx = W - sa.r - rb - 14, by = H - sa.b - rb - 22, jt = coisas.find(function (q) { return q.t === 'tronco' && (q.x - p.x) * p.f > 0 && Math.abs(q.x - p.x) < 210; }), ro = coisas.find(function (q) { return q.t === 'rocha' && q.hp > 0 && (q.x - p.x) * p.f > 0 && Math.abs(q.x - p.x) < 260; });
    if (ch) { const w = Math.min(340, W * 0.8), yy = deit ? H - sa.b - 46 : H * 0.3, k = clamp((ch.v + 1) / 2, 0, 1); K.caixa(c, W / 2 - w / 2, yy, w, 26, 13, '#ff5d5d', '#fff', 3); K.caixa(c, W / 2 - w / 2 + 2, yy + 2, Math.max(20, (w - 4) * k), 22, 11, '#4ade80'); K.letra(c, 'CARREGA DEPRESSA!', W / 2, yy - 18, 24, '#ffd166', w); K.botao(c, 'empurra', bx - rb * 0.7, by - rb * 0.4, rb * 1.55, C.pisa ? '💪' : '🐂', { cor: '#ffd166', brilha: true, nome: 'EMPURRA!' }); return; }
    K.botao(c, 'corno', bx, by, rb, C.pisa ? '🦶' : '🐂', { cor: '#ffd166', nome: C.pisa ? 'PISÃO' : 'CORNADA', brilha: brilha(aberto || fase === 'corre' && ro) }); K.botao(c, 'morde', bx - rb * 2.2, by + rb * 0.12, rb * 0.94, '🦷', { cor: '#ffb4a2', nome: 'MORDER', brilha: brilha(aberto || !C.mochila && fase === 'corre' && bichinhos.some(function (b) { return !b.foi && (b.x - p.x) * p.f > 0 && Math.abs(b.x - p.x) < 170; })) }); K.botao(c, 'salta', bx - rb * 0.05, by - rb * 2.2, rb * 0.94, '⬆️', { cor: '#90e0ef', nome: p.st === 'trepa' ? 'TREPAR' : 'SALTAR', brilha: brilha(p.st === 'trepa' || A && A.salta || fase === 'corre' && jt) });
    if (C.mochila) { const mx = deit ? bx - rb * 4.4 : bx - rb * 0.05, my = deit ? by + rb * 0.12 : by - rb * 4.4; K.botao(c, 'mochila', mx, my, rb * 0.98, '🎒', { cor: '#c8a26b', nome: 'DISPARAR', apagado: p.mun < 1, brilha: brilha(fase === 'corre' && ft < 6 && p.x < 900) }); K.circ(c, mx + rb * 0.72, my - rb * 0.72, rb * 0.34, '#e63946', '#fff', 2); K.letra(c, String(Math.floor(p.mun)), mx + rb * 0.72, my - rb * 0.7, rb * 0.42, '#fff'); }
    if (C.oficina && fase === 'luta' && postas()) { const ch2 = (p.carga || 0) >= 100, rx = bx - rb * (deit ? 4.3 : 2.15), ry = by - rb * (deit ? 2 : 4.2); K.botao(c, 'raio', rx, ry, rb * 0.94, '⚡', { cor: '#8be9ff', nome: 'RAIO', brilha: ch2, apagado: !ch2 }); if (!ch2) { c.strokeStyle = '#19c8ff'; c.lineWidth = 6; c.beginPath(); c.arc(rx, ry, rb * 0.94, -Math.PI / 2, -Math.PI / 2 + TAU * (p.carga || 0) / 100); c.stroke(); } }
    if (p.raiva >= 100) K.botao(c, 'ruge', bx - rb * 2.15, by - rb * 2.0, rb * 0.94, '📣', { cor: '#ffdd57', nome: 'RUGIR', brilha: true });
  }
  S.api = function () { return { fase: fase, ft: ft, p: p, es: es, G0: G0, ch: ch, coisas: coisas, comida: comida, ondas: ondas, pedras: pedras, AX: AX, quedas: quedas, mana: mana, tiros: tiros, bichinhos: bichinhos, ataques: ATAQUES, vai: comeca, oficina: oficina, alvo: alvo }; };
  G.scenes[C.cena] = S; return S;
  };

  /* ================ O CARNOTAURO ================ */
  // hp: fôlego; bl: quanto se defende (0..1); ideal: a distância a que gosta de estar; frente/meio/tras: tamanho; peso: quanto recua
  const BICHOS = {
    raptor: { nome: 'VELOCIRRAPTOR', tipo: 'raptor', leve: true, cores: ['#8c6a3f', '#6f7d4a', '#9a5a3c'], plural: 'VELOCIRRAPTORES', es: 0.66, hp: 50, bl: 0.1, vel: 330, ideal: 210, frente: 66, meio: 34, tras: 90, alt: 74, peso: 0.6, som: 'guincho', cd: [0.7, 1.5], at: [['salto', 340], ['dentada', 170]], dano: 9 },
    trice: { nome: 'TRICERATOPS', es: 1.04, hp: 185, bl: 0.5, vel: 140, ideal: 330, frente: 132, meio: 84, tras: 120, alt: 130, peso: 1.7, som: 'roar', cd: [0.8, 1.6], at: [['carga', 900], ['carga', 900], ['dentada', 230]], dano: 17 },
    anquilo: { nome: 'ANQUILOSSAURO', es: 1, hp: 190, bl: 0.72, vel: 105, ideal: 170, frente: 118, meio: 84, tras: 200, alt: 100, peso: 2.2, som: 'bicho', cd: [0.7, 1.4], at: [['cauda', 270], ['cauda', 270], ['dentada', 200]], dano: 18 },
    espino: { nome: 'ESPINOSSAURO', tipo: 'espino', es: 1.2, hp: 265, bl: 0.3, vel: 190, ideal: 280, frente: 232, meio: 108, tras: 242, alt: 208, peso: 1.8, som: 'roar', cd: [0.6, 1.3], at: [['garras', 330], ['dentada', 340], ['cauda', 270]], dano: 14 },
    trex: { nome: 'TIRANOSSAURO REX', tipo: 'trex', chefe: true, mais: [['pisao', 700], ['cauda', 290]], es: 1.14, hp: 560, bl: 0.34, vel: 205, ideal: 270, frente: 194, meio: 100, tras: 215, alt: 190, peso: 2.1, som: 'roar', cd: [0.55, 1.25], at: [['dentada', 360], ['carga', 900], ['dentada', 360]], dano: 18 }
  };
  const TERRAS = [
    { nome: 'A FLORESTA DOS FETOS', quem: ['raptor', 'raptor', 'raptor'], voz: 'Os Velocirraptores! São três e saltam muito!', ceu: ['#5fb4e2', '#eef8d8'], monte: ['#a9cfb4', '#7fb08c'], chao: ['#6b9a3f', '#7d5a38', '#46301e'], dec: ['conifera', 'feto', 'cica'], longe: '#8a6a45', L: 1900, cria: ['tronco', 'rocha'] },
    { nome: 'A PLANÍCIE', quem: ['trice'], voz: 'O Triceratops! Quando ele correr, salta por cima!', ceu: ['#4aa3e8', '#fff3cf'], monte: ['#d8c79a', '#b9a46f'], chao: ['#b3a24a', '#94703f', '#573d22'], dec: ['cica', 'feto', 'rocha'], longe: '#a58d5c', L: 2300, cria: ['rocha', 'tronco', 'tronco'] },
    { nome: 'O DESFILADEIRO', quem: ['anquilo'], voz: 'O Anquilossauro! Cuidado com a cauda! Salta e ataca a seguir!', ceu: ['#e58a56', '#ffe6b8'], monte: ['#c9835a', '#a45f40'], chao: ['#c98d58', '#a4613a', '#5f3320'], dec: ['rocha', 'seca', 'cica'], longe: '#8f4f34', L: 2500, cria: ['rocha', 'rocha', 'jato'] },
    { nome: 'O PÂNTANO', quem: ['espino'], voz: 'O Espinossauro! É maior do que o Rex! Foge das garras!', ceu: ['#5b8f9a', '#e6efc0'], monte: ['#7ba39a', '#547d74'], chao: ['#5f7f3c', '#5a4d30', '#2e281b'], dec: ['cana', 'conifera', 'feto'], longe: '#4d6a50', L: 2600, cria: ['tronco', 'jato', 'rocha'], agua: true },
    { nome: 'O VULCÃO', quem: ['trex'], voz: 'O Tiranossauro Rex! É a grande luta final!', ceu: ['#3a1a35', '#ff8a4a'], monte: ['#6b3242', '#4a2233'], chao: ['#5a4640', '#3d2c2c', '#1d1416'], dec: ['seca', 'rocha', 'seca'], longe: '#2b1622', L: 2800, cria: ['jato', 'rocha', 'jato', 'tronco'], fogo: true, final: true }
  ];
  G.lutaDinos({
    cena: 'carnotauro', guarda: 'isaac-carnotauro', tipo: 'carno', vmax: 430, es: 1.14, morde: 5.5, mochila: true, oficina: true, mana: { tipo: 'carno', es: 0.88, cor: '#b9803a' }, bichos: BICHOS, terras: TERRAS,
    amigos: [{ t: 'trice', x: -430, s: 0.5 }, { t: 'anquilo', x: -250, s: 0.5 }, { t: 'espino', x: 300, s: 0.5 }, { t: 'raptor', x: 440, s: 0.5 }],
    t: { titulo: 'O CARNOTAURO', ola: 'Olá! Nós somos os Carnotauros! Temos dois cornos e corremos muito depressa!', arranque: 'Carrega na mochila para disparar! Apanha comida! E com a cornada partes as rochas!', vamos: '! Vamos, Carnotauros!',
      zangaB: '🦖 O REX ZANGOU-SE!', zanga: ['O Rex zangou-se! Agora bate com as patas no chão! Salta!', 'É agora! O vulcão está a acordar! Força, Carnotauro!'], guarda: 'Ele defendeu-se! Espera que ele ataque e falhe, ou vem a correr com os cornos!', rocha: 'Uma rocha! Vem a correr e dá uma cornada!', ajudaB: '😮‍💨 A DESCANSAR... A MANA AJUDA!', ajuda: 'Estamos cansados! A mana segura-o! ',
      vitoria: 'Ganhámos! O Tiranossauro está muito cansado! Somos os campeões!', amigoB: '💛 O REX É NOSSO AMIGO!', amigo: 'O Rex levantou-se e quer ser nosso amigo! Vamos rugir todos juntos!', campeoes: 'CAMPEÕES DOS CORNOS!' }
  });
})();
