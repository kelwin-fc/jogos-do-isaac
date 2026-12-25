/* AVIÕES COM COMANDO (ditado do Isaac, 2026-12-24): "um jogo novo que é dos aviões que nós
   conduzimos com um comando". Somos o menino no campo com o comando na mão: a alavanca da
   esquerda é o MOTOR e o joystick da direita leva o avião. Mundo em 3D a sério (contas nossas,
   sem bibliotecas). Também funciona com um comando de consola ligado ao telemóvel ou computador.
   Missões: levantar voo, argolas, balões, largar encomendas e aterrar. Ninguém se magoa: o avião
   é de brincar e, se foge para longe, o comando trá-lo de volta.
   Pedido de 2026-12-24: "quando o avião parte-se, ele fica estragado e tem que arranjar". À primeira
   pancada fica amolgado e deita fumo; à segunda parte-se às peças. Arranja-se ali mesmo (🔧, juntar
   as peças e apertar) ou vai-se à loja (🏪), onde o mestre o arranja e se escolhe a cor.
   Pedido de 2026-12-24 (por voz): "no jogo dos aviões podes pôr fogo depois que nós disparamos". O 🔥
   atira bolas de fogo com chamas atrás e explosão no fim; servem para os balões e para os drones,
   que voam sozinhos e vazios e viram fogo de artifício.
   E ainda: "se nos estragamos na água, o avião pode ficar dentro da água". Quem cai no lago sem ser
   o hidroavião afunda-se logo, e vê-se o avião no fundo, com peixes, até se arranjar.
   E: "se nós arranjarmos a parte de trás e a parte da frente, conseguimos voar assim". Com a cauda e o
   nariz postos já se pode descolar sem uma asa ou sem as duas: puxa para o lado da que falta e desce.
   "Se nós arranjarmos asas, conseguimos andar também com as asas": só com as duas asas também dá; sem
   nariz (o motor) vai mais devagar e sem cauda abana para os lados.
   "Vá mais alto": o teto passou de 75 para 500 metros; passa-se pelas nuvens e lá em cima há estrelas. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-aviao-comando';
  const K = G.kit('aviaocomando', { pirueta: 'fire', fumo: 'horn', vista: 'chama', larga: 'campo' },
    { fogo: 5, pirueta: 0, larga: 1, fumo: 2, vista: 3, mais: 7, menos: 6 });
  const clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;

  /* "Também podíamos voar sem a parte de trás": basta a frente posta.
     "Com a parte de trás tapada, mas não com a asa de trás": sem cauda, o corpo leva uma tampa redonda. */
  const TETO = 500, MARCAS = [[100, '☁️ NO MEIO DAS NUVENS!', 'Uau! Estamos no meio das nuvens!'], [170, '⭐ JÁ SE VEEM ESTRELAS!', 'Tão alto! Já se veem estrelas!'], [495, '🚀 O MAIS ALTO DE TODOS!', 'Chegámos ao sítio mais alto de todos!']];
  /* "Mais um avião com dois foguetões atrás: quando disparar esses foguetões para trás vai muito rápido até
     às estrelas, e assim pode ver a Lua". É o COMETA: o 🚀 acende os foguetões, sobe até 1500 metros e o
     menino do comando não aparece ("sem a pessoa"). */
  const MARCAS_COMETA = [MARCAS[0], MARCAS[1], [750, '🌍 OLHA A TERRA REDONDA!', 'Uau! Lá de cima a Terra é redonda!'], [1480, '🌕 CHEGÁMOS PERTO DA LUA!', 'Chegámos! Olha a Lua, tão grande!']];
  function cometa() { return AVIOES[qual].tipo === 'foguete'; }
  function teto() { return cometa() ? 1500 : TETO; }
  /* "Uma câmara que podemos estar de qualquer lado": arrastar o dedo no céu roda a câmara à volta do avião
     (vista 3) e ela fica onde se deixa. O 🎥 volta às outras vistas. */
  let orbita = { w: 0, e: 0.25 }, puxa = null;
  function rodaCamara(dt) {
    const d = K.dedo('ceu');
    if (!d) puxa = null;
    else if (!puxa || puxa.d !== d) puxa = { d: d, x: d.x, y: d.y, n: 0 };
    else {
      const dx = d.x - puxa.x, dy = d.y - puxa.y; puxa.x = d.x; puxa.y = d.y; puxa.n += Math.abs(dx) + Math.abs(dy);
      if (vista !== 3 && puxa.n > 24) { vista = 3; orbita = { w: 0, e: 0.25 }; K.sfx('pop'); K.banner('🖐️ Câmara de qualquer lado!', 1200); }
      if (vista === 3) { orbita.w += dx * 0.011; orbita.e = clamp(orbita.e + dy * 0.008, -0.5, 1.35); }
    }
    if (vista === 3) orbita.w += K.padEixo(2) * dt * 2.2;
  }
  let turboCd = 0;
  function foguetoes(dt) {
    turboCd -= dt; p.turbo = Math.max(0, (p.turbo || 0) - dt);
    if (!cometa()) return;
    if (turboCd <= 0 && (K.tocou('foguetoes') || K.tecla('r'))) {
      p.turbo = 3.2; turboCd = 3.6; K.sfx('whoosh'); K.sfx('canhao'); G.shake = 0.25; K.banner('🚀 FOGUETÕES!', 900); K.diz('Foguetões! Para as estrelas!', true);
      if (noChao) { noChao = false; p.vy = 5; p.pitch = 0.3; p.v = Math.max(p.v, 22); }
    }
    if (p.turbo > 0) [-0.95, 0.95].forEach(function (x) { const q = roda([x, -0.05, -3.6], p); chama(q[0], q[1], q[2], 1, 2.5, 0.45); });
  }
  /* "Podes fazer um avião novo?" (por voz, 2026-12-24): o FALCÃO, um avião-pássaro que bate as asas. O 🦅 faz o voo
     picado do falcão peregrino a sério: encolhe as asas, mergulha a 389 km/h e abre-as sozinho antes do chão.
     No picado, os balões, os drones e as estrelas rebentam só de lhes tocar. */
  function falcao() { return AVIOES[qual].tipo === 'falcao'; }
  function picado(dt) {
    p.sai = Math.max(0, (p.sai || 0) - dt); p.pic = Math.max(0, (p.pic || 0) - dt); if (!falcao()) { p.pic = p.dob = 0; return; }
    p.bat = (p.bat || 0) + dt * (noChao ? 2 + pot * 5 : 4 + pot * 5 + Math.max(0, p.pitch) * 12); p.dob = lerp(p.dob || 0, p.pic > 0 ? 1 : 0, Math.min(1, dt * 8));
    p.picCd = Math.max(0, (p.picCd || 0) - dt);
    if (K.tocou('picado') || K.tecla('r')) {
      if (noChao) { if (avisoT <= 0) { avisoT = 2; K.banner('🦅 Só a voar!', 1000); } }
      else if (p.picCd <= 0 && asasQueFaltam() === 0) { p.pic = 3; p.picCd = 4.2; p.rec = false; pir = null; K.sfx('whee'); K.sfx('whoosh'); K.banner(p.y > 70 ? '🦅 VOO PICADO!' : '🦅 ASAS ENCOLHIDAS!', 1000); K.diz(p.y > 70 ? 'Voo picado! Asas encolhidas!' : 'Asas encolhidas! Se subires mais, mergulhas!', true); }
    }
    if (p.pic <= 0) return;
    if (p.v > 107.5 && !p.rec) { p.rec = true; K.banner('💨 389 KM/H!', 1300); K.sfx('star'); K.diz('Trezentos e oitenta e nove quilómetros por hora! Como o falcão peregrino!', true); }
    if (p.vy < -5 && p.y + p.vy * 0.27 < 20) { p.pic = 0; p.sai = 1.2; K.sfx('whoosh'); K.banner('🪽 ASAS ABERTAS!', 900); }      // abre sempre a tempo
    const id = MISSOES[mis].id; if (id === 'baloes' || id === 'drones') for (const a of alvos) if (!a.ok && Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) < 9) { K.sfx(id === 'drones' ? 'smash' : 'balao'); K.explode(cam.cx, cam.cy, 24, id === 'drones' ? ['#ff7b00', '#ffd166', '#fff'] : [a.cor, '#fff']); acerta(a, '🦅 APANHEI!'); break; }
    for (const e of estrelas.slice()) if (!e.ok && Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z) < 14) parteEstrela(e);
  }
  let marca = 0;
  /* "Quando vamos voar estamos sem rodas, quando estamos com rodas é quando vamos descer": as rodas
     recolhem para dentro do corpo a subir e saem a descer perto do chão. p.rodas: 1 fora, 0 dentro. */
  let disseRodas = {};
  function moveRodas(dt) {
    if (AVIOES[qual].tipo === 'hidro') return;      // o hidroavião tem flutuadores
    const antes = p.fora !== false;
    if (noChao || (p.y < 24 && p.vy < -0.8)) p.fora = true; else if (p.y > 30 || (p.y > 5 && p.vy > 0.8)) p.fora = false;
    if (p.fora !== undefined && p.fora !== antes) {
      K.sfx('pop'); if (!disseRodas[p.fora]) { disseRodas[p.fora] = true; K.banner(p.fora ? '🛞 RODAS PARA FORA!' : '🛞 RODAS PARA DENTRO!', 1500); K.diz(p.fora ? 'Rodas para fora! Já podemos aterrar!' : 'Rodas para dentro!'); }
    }
    const k = p.rodas === undefined ? 1 : p.rodas; p.rodas = clamp(k + (p.fora === false ? -dt : dt) * 1.8, 0, 1);
  }
  function mistura(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }

  /* "E também podemos partir as estrelas a disparar": acima dos 260 metros há estrelas grandes a flutuar
     à frente do avião. Uma bola de fogo parte-as em estrelinhas; nascem sempre mais. */
  // "as estrelas não podem ser coloridas, têm que ser amarelinhas" (Isaac, 2026-12-24)
  let estrelas = [], cacos = [], partidas = 0;
  function atualizaEstrelas(dt) {
    if (p.y > 160) while (estrelas.length < 12) {
      const w = p.yaw + rnd(-0.75, 0.75), d = rnd(90, 230);
      estrelas.push({ x: p.x + Math.sin(w) * d, y: clamp(p.y + rnd(-26, 34), 170, teto() + 12), z: p.z + Math.cos(w) * d, r: rnd(3, 4.6), f: rnd(0, 6), cor: K.esc(['#ffd60a', '#ffdd33', '#ffe566']), t: 0 });
    } else if (p.y < 120) estrelas = [];
    estrelas = estrelas.filter(function (e) {
      e.t += dt; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz);
      if (Math.hypot(d, e.y - p.y) < e.r + 1.5) { parteEstrela(e); return false; }
      return !e.ok && d < 260 && !(d > 25 && dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw) < -10);
    });
    for (const q of cacos) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 9 * dt; } cacos = cacos.filter(function (q) { return q.t < 1.4; });
  }
  function parteEstrela(e) {
    e.ok = true; partidas++; K.sfx('smash'); K.sfx('star'); G.addStars(1);
    for (let i = 0; i < 9; i++) { const w = i / 9 * TAU; cacos.push({ x: e.x, y: e.y, z: e.z, vx: Math.cos(w) * 13 * Math.cos(p.yaw) + rnd(-3, 3), vy: Math.sin(w) * 13, vz: -Math.cos(w) * 13 * Math.sin(p.yaw) + rnd(-3, 3), t: 0, cor: e.cor, r: e.r * 0.36 }); }
    if (partidas === 1) K.diz('Partiste uma estrela!', true); if (partidas % 10 === 0) { K.banner('🌟 ' + partidas + ' ESTRELAS!', 1500); K.chuva(40); }
  }
  // a bola andou de a até q: tocou no alvo?
  function tocou3(ax, ay, az, q, a, r) {
    const bx = q.x - ax, by = q.y - ay, bz = q.z - az, k = clamp(((a.x - ax) * bx + (a.y - ay) * by + (a.z - az) * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1);
    return Math.hypot(ax + bx * k - a.x, ay + by * k - a.y, az + bz * k - a.z) < r;
  }

  const AVIOES = [
    { nome: 'FAÍSCA', cor: '#e63946', cor2: '#ffd166', vmax: 32, vira: 1.35, tipo: 'duplo' },
    { nome: 'RELÂMPAGO', cor: '#3a86ff', cor2: '#ffffff', vmax: 46, vira: 1.2, tipo: 'jato' },
    { nome: 'PATO', cor: '#ffb703', cor2: '#fb5607', vmax: 33, vira: 1.2, tipo: 'hidro' },
    { nome: 'GIGANTE', cor: '#f1f5f9', cor2: '#2a9d8f', vmax: 38, vira: 1.0, tipo: 'grande' },
    { nome: 'COMETA', cor: '#8338ec', cor2: '#ffbe0b', vmax: 40, vira: 1.2, tipo: 'foguete' },
    { nome: 'FALCÃO', cor: '#4f6d8f', cor2: '#f6e6c4', vmax: 42, vira: 1.55, tipo: 'falcao' }
  ];
  const MISSOES = [
    { id: 'descola', ic: '🛫', txt: 'Empurra a alavanca do motor!' },
    { id: 'argolas', ic: '⭕', txt: 'Passa dentro das argolas!' },
    { id: 'baloes', ic: '🎈', txt: 'Rebenta os balões! Também podes disparar!' },
    { id: 'drones', ic: '🔥', txt: 'Dispara fogo aos drones vazios!' },
    { id: 'cartas', ic: '📦', txt: 'Larga as encomendas nas casas!' },
    { id: 'aterra', ic: '🛬', txt: 'Volta à pista e aterra!' }
  ];
  const ALCANCE = 400, CHAO = 1.1, LAGO = { x: 170, z: -120, r: 72 }, MENINO = { x: -15, z: -22 };

  /* ---------- o mundo ---------- */
  let sem = 7;
  function rs() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
  const CASAS = [[-120, 60], [-150, -110], [60, 190], [-60, 230], [240, 60], [90, -230]].map(function (p, i) {
    return { x: p[0], z: p[1], cor: ['#ffadad', '#ffd6a5', '#caffbf', '#9bf6ff', '#bdb2ff', '#ffc6ff'][i], teto: ['#c1121f', '#bc6c25', '#2d6a4f', '#1d3557', '#5a189a', '#9d0208'][i] };
  });
  const ARVORES = [];
  while (ARVORES.length < 130) {
    const a = rs() * TAU, d = 30 + rs() * 400, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (Math.abs(x) < 26 && Math.abs(z) < 130) continue;
    if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.r + 8) continue;
    if (Math.hypot(x - 30, z + 34) < 16 || CASAS.some(function (h) { return Math.hypot(x - h.x, z - h.z) < 30; })) continue;
    ARVORES.push({ x: x, z: z, h: 6 + rs() * 6, pin: rs() < 0.4, k: rs() });
  }
  /* "Esse mesmo jogo, mas tirar a cidade e pôr isso num bosque": sem casas, estradas nem campos lavrados;
     muitas árvores, bichos, pista de terra e uma cabana. No ecrã de escolher ainda se pode voltar à cidade. */
  let bosque = true;
  const PINHAL = [], BICHOS = [], EMO = ['🦌', '🐇', '🦊', '🐻', '🦔', '🐿️', '🦉', '🐗', '🐺'];
  function livre(x, z, r) { return !(Math.abs(x) < 24 + r && Math.abs(z) < 128 + r) && Math.hypot(x - LAGO.x, z - LAGO.z) > LAGO.r + 7 + r && Math.hypot(x - 34, z + 34) > 16 + r; }
  /* "Uma árvore alta, tão alta, já se viam estrelas": a Árvore das Estrelas, ao lado da pista. Vê-se de todo o
     lado (é ela que mostra o caminho), e quem chega lá acima ganha estrelas. No tronco só se dá um encontrão. */
  const GIGA = { x: -62, z: 125, h: 300 }; let gigaJa = false;
  while (PINHAL.length < 950) {
    const a = rs() * TAU, d = 26 + Math.sqrt(rs()) * 420, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (!livre(x, z, 0) || CASAS.slice(0, 4).some(function (h) { return Math.hypot(x - h.x - 16, z - h.z) < 20; })) continue;
    if (Math.hypot(x - GIGA.x, z - GIGA.z) < 14) continue;
    if (Math.abs(Math.hypot(x + 130, z - 60) - 130) < 11) continue;      // o caminho das argolas fica livre
    PINHAL.push({ x: x, z: z, h: 7 + rs() * 7, pin: rs() < 0.6, k: rs() });
  }
  while (BICHOS.length < 45) { const x = (rs() - 0.5) * 620, z = (rs() - 0.5) * 620; if (livre(x, z, 3)) BICHOS.push({ x: x, z: z, e: EMO[BICHOS.length % 9], f: rs() * 6 }); }
  // os bichos são desenhados uma vez numa folhinha à parte: escrever emojis de muitos tamanhos é lento
  const selos = {};
  function selo(c, e, x, y, tam) {
    let k = selos[e]; if (!k) { k = selos[e] = document.createElement('canvas'); k.width = k.height = 160; K.emoji(k.getContext('2d'), e, 80, 84, 120); }
    const l = tam * 160 / 120; c.drawImage(k, x - l / 2, y - l / 2, l, l);
  }
  /* "Também nos podemos transformar em pessoas a conduzir o avião, dentro do avião; e animais lá em baixo: se
     disparamos a esses animais, transformamo-nos nesse animal". O 🔥 atira uma estrela mágica ao bicho que
     está na mira: ele não se magoa, dá um salto, e quem conduz passa a ser esse animal. */
  const GENTE = ['👦', '👧', '👨', '👩', '🦊', '🐺', '🐻', '🦉'];      // o botão da cara dá logo pessoas e caçadores: "pode ser fácil para mim ter um animal"
  const NOMES = { '🦌': 'UM VEADO', '🐇': 'UM COELHO', '🦊': 'UMA RAPOSA', '🐻': 'UM URSO', '🦔': 'UM OURIÇO', '🐿️': 'UM ESQUILO', '🦉': 'UMA CORUJA', '🐗': 'UM JAVALI', '🐺': 'UM LOBO', '👦': 'UM MENINO', '👧': 'UMA MENINA', '👨': 'UM PAI', '👩': 'UMA MÃE' };
  const PELO = { '🦌': '#a9713f', '🐇': '#d9d4cf', '🦊': '#e8792b', '🐻': '#8a5a34', '🦔': '#9a7b5f', '🐿️': '#b8643a', '🦉': '#8d6e53', '🐗': '#6f5648', '🐺': '#7d8597' };
  let piloto = '👦';
  function bichos() { return MISSOES[mis].id === 'cartas' ? BICHOS.concat(alvos.filter(function (a) { return a.bicho; })) : BICHOS; }
  function ondeBicho(b) { return b.laco ? { x: b.x, y: 1.5, z: b.z } : b.bicho ? { x: b.x, y: 2, z: b.z } : { x: b.x + Math.sin(tempo * 0.3 + b.f) * 5, y: 1.5, z: b.z + Math.cos(tempo * 0.25 + b.f) * 5 }; }
  function naMira() {      // o bicho para onde o avião está quase virado
    if (noChao || p.y > 130) return null;
    const cp = Math.cos(p.pitch), d = [Math.sin(p.yaw) * cp, Math.sin(p.pitch), Math.cos(p.yaw) * cp]; let m = 0.72, r = null;
    for (const b of bichos()) { const o = ondeBicho(b), q = [o.x - p.x, o.y - p.y, o.z - p.z], l = Math.hypot(q[0], q[1], q[2]); if (l > 240 || l < 6) continue; const k = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l; if (k > m) { m = k; r = { b: b, o: o }; } }
    return r;
  }
  function transforma(e, frase) {
    piloto = e; K.sfx('star'); K.sfx('tada'); K.chuva(26); K.banner(e + ' AGORA ÉS ' + NOMES[e] + '!', 1700); K.diz((frase || '') + 'Agora és ' + NOMES[e].toLowerCase() + '!' + (CACA[e] ? ' És um caçador! Carrega na pata!' : ''), true); grava();
  }
  /* "Se nós fomos um animal caçador, podíamos caçar": quem é raposa, lobo, urso ou coruja salta do avião de
     paraquedas e caça no bosque. É a nossa caça amiga: o apanhado ganha um laço e vem na fila connosco. */
  const CACA = { '🦊': 15, '🐺': 16, '🐻': 13.5, '🦉': 16.5 }, PRESA = { '🦌': 14.5, '🐇': 14, '🐿️': 12, '🦔': 6, '🐗': 12.5 }, META = 8, TAM = { '🦌': 3.2, '🐇': 1.6, '🐿️': 1.5, '🦔': 1.3, '🐗': 2.3 };
  let cc = null;
  function giro(a) { return ((a % TAU) + TAU + Math.PI) % TAU - Math.PI; }
  function soltaBichos() { for (const b of BICHOS) { b.laco = false; b.foge = 0; b.cansa = 0; } cc = null; }
  function podeCacar() { return !!CACA[piloto] && !noChao && !dano && p.y < 120; }
  function comecaCaca() {
    soltaBichos(); fase = 'caca'; cc = { x: p.x, z: p.z, y: Math.min(45, p.y), w: p.yaw, v: 0, pulo: 0, cd: 0, fila: [], n: 0, passo: 0 }; camW = p.yaw;
    K.sfx('whoosh'); K.banner('🐾 VAMOS CAÇAR!', 1800); K.diz('Vamos caçar! Vai devagarinho, e salta quando estiveres perto!', true); if (G.audio.engineSet) G.audio.engineSet(0);
  }
  function fimCaca() {
    const o = cc; soltaBichos(); fase = 'voa'; Object.assign(p, { x: o.x, y: 34, z: o.z, yaw: o.w, pitch: 0.2, roll: 0, v: 24, vy: 0, turbo: 0 }); noChao = false; pot = Math.max(pot, 0.6); camW = o.w; saltoCd = 1; tiroCd = 0.6;
    K.sfx('whoosh'); K.diz('De volta ao avião! Adeus, amigos!', true);
  }
  function semArvore(o, r) { if (bosque) { const x = o.x - GIGA.x, z = o.z - GIGA.z, d = Math.hypot(x, z); if (d < 7 && d > 0.01) { o.x = GIGA.x + x / d * 7; o.z = GIGA.z + z / d * 7; } } for (const a of arvores()) { const x = o.x - a.x, z = o.z - a.z; if (Math.abs(x) < r && Math.abs(z) < r) { const d = Math.hypot(x, z); if (d < r && d > 0.01) { o.x = a.x + x / d * r; o.z = a.z + z / d * r; } } } }
  function dentro(o) {
    const d = Math.hypot(o.x, o.z); if (d > 330) { o.x *= 330 / d; o.z *= 330 / d; }
    const x = o.x - LAGO.x, z = o.z - LAGO.z, l = Math.hypot(x, z), m = LAGO.r + 7; if (l < m) { const k = m / Math.max(0.1, l); o.x = LAGO.x + x * k; o.z = LAGO.z + z * k; }
  }
  function atualizaCaca(dt) {
    if (K.tocou('voltar') || K.tecla('v')) { fimCaca(); return; }
    if (K.tocou('praCasa')) { if (Math.hypot(cc.x - CASA.x, cc.z - CASA.z) < 15) { entraCasa(); return; } cc.praCasa = !cc.praCasa; if (cc.praCasa) K.diz('Segue a seta até à casa!', true); }
    const e = K.eixo('volante'), m = Math.min(1, Math.hypot(e.x, e.y)), ar = cc.y > 0, vm = CACA[piloto]; cc.cd -= dt;
    if (m > 0.12) { const alvo = camW + Math.atan2(e.x, -e.y); cc.w += giro(alvo - cc.w) * Math.min(1, dt * (cc.pulo > 0 ? 2 : 7)); }
    cc.v += ((m > 0.12 ? vm * m : 0) - cc.v) * Math.min(1, dt * 5);
    camW += giro(cc.w - camW) * Math.min(1, dt * (Math.abs(giro(cc.w - camW)) > 2.6 ? 0.5 : 1.5));
    if (ar) { cc.y = Math.max(0, cc.y - dt * 13); if (!cc.y) K.sfx('kick'); }
    if ((K.tocou('salta') || K.tocou('fogo') || K.tocou('pirueta') || K.tecla('x')) && cc.cd <= 0 && !ar) { cc.pulo = 0.5; cc.cd = 1.15; K.sfx('boing'); }
    cc.pulo = Math.max(0, cc.pulo - dt);
    const v = cc.pulo > 0 ? vm + 13 : cc.v; cc.x += Math.sin(cc.w) * v * dt; cc.z += Math.cos(cc.w) * v * dt; cc.passo += v * dt; if (!ar && piloto !== '🦉') semArvore(cc, 1.5); dentro(cc);
    // as presas: ouvem quem corre ao longe, mas só ao pé ouvem quem vai devagarinho
    for (const b of BICHOS) {
      if (b.salto) b.salto = Math.max(0, b.salto - dt * 1.4); const vp = PRESA[b.e]; if (!vp || b.laco) continue;
      const o = ondeBicho(b), dx = o.x - cc.x, dz = o.z - cc.z, d = Math.hypot(dx, dz);
      if (!ar && d < (v > 8 ? 25 : 9)) { if (!(b.foge > 0) && d < 40) { b.f0 = Math.random() * 6; K.sfx('pop'); } b.foge = 1.6; }
      if (b.foge > 0) {
        b.foge -= dt; b.cansa = (b.cansa || 0) + dt; if (b.cansa > 7) b.cansa = -3;      // cansa-se e abranda um bocadinho
        const w = Math.atan2(dx, dz) + Math.sin(tempo * (b.e === '🐇' ? 5 : 2.2) + b.f0) * (b.e === '🐇' ? 0.9 : 0.5), q = vp * (b.cansa < 0 ? 0.5 : 1) * dt; b.x += Math.sin(w) * q; b.z += Math.cos(w) * q; semArvore(b, 1.2); dentro(b);
      } else b.cansa = 0;
      if (!ar && d < (cc.pulo > 0 ? 3.4 : 1.8)) apanha(b, o);
    }
    // os amigos correm dos dois lados, para não taparem o caçador
    cc.fila.forEach(function (b, i) {
      const l = (i % 2 ? 1 : -1) * (4.6 + (i >> 1) * 0.5), f = 4 - ((i >> 1) % 5) * 2.1, x = cc.x + Math.cos(camW) * l + Math.sin(camW) * f - b.x, z = cc.z - Math.sin(camW) * l + Math.cos(camW) * f - b.z, d = Math.hypot(x, z);
      if (d > 0.3) { const k = Math.min(1, dt * 3.5, dt * 30 / d); b.x += x * k; b.z += z * k; }
    });
  }
  function apanha(b, o) {
    b.x = o.x; b.z = o.z; b.laco = true; b.salto = 1; cc.fila.push(b); cc.n++; G.addStars(1); K.sfx('star'); const q = ponto(o.x, 1.5, o.z); if (q) K.explode(q.x, q.y, 22, ['#ff8fab', '#fff', '#ffd166'], 200);
    if (cc.n === META) { K.sfx('tada'); K.chuva(70); G.addStars(3); K.banner('🏆 GRANDE CAÇADOR!', 2600); K.diz('Grande caçador! Apanhaste oito! Agora são todos teus amigos!', true); }
    else { K.banner('🎀 Apanhado! ' + cc.n + (cc.n < META ? ' de ' + META : ''), 1200); K.diz(['Apanhado! Ganhou um laço!', 'Boa! Mais um amigo!', 'Que caçador!'][cc.n % 3]); }
  }
  // o caçador visto de trás, a correr
  function cacador(c, q, t) {
    const u = q.k * 0.024 * (piloto === '🐻' ? 1.35 : 1), cor = PELO[piloto], esc = K.tom(cor, 0.72), corre = Math.sin(cc.passo * 1.5), alto = cc.pulo > 0 ? Math.sin(cc.pulo / 0.5 * Math.PI) * 42 : Math.abs(corre) * 5;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(q.x, q.y, 34 * u, 9 * u, 0, 0, TAU); c.fill();
    c.save(); c.translate(q.x, q.y - alto * u - cc.y * q.k); c.scale(u, u); c.rotate(clamp(giro(cc.w - camW), -1, 1) * 0.22);
    if (cc.y > 0) { c.strokeStyle = '#fff'; c.lineWidth = 2; [-60, -20, 20, 60].forEach(function (x) { c.beginPath(); c.moveTo(0, -50); c.lineTo(x, -150); c.stroke(); }); c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, -148, 66, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -148, 22, 66, 0, Math.PI, 0); c.fill(); }
    if (piloto === '🦉') {
      const b = Math.sin(t * 13) * 22; [-1, 1].forEach(function (l) { K.poli(c, [[l * 12, -58], [l * 66, -62 - b], [l * 56, -40 - b * 0.7], [l * 14, -30]], esc); });
      c.fillStyle = cor; c.beginPath(); c.ellipse(0, -46, 21, 30, 0, 0, TAU); c.fill(); K.circ(c, 0, -76, 19, cor); K.poli(c, [[-17, -84], [-15, -102], [-4, -92]], cor); K.poli(c, [[17, -84], [15, -102], [4, -92]], cor); K.poli(c, [[-9, -20], [9, -20], [0, -2]], esc);
    } else {
      [-1, 1].forEach(function (l) { K.caixa(c, l * 14 - 6, -24 + corre * l * 6, 12, 26, 6, esc); });
      K.circ(c, 0, -62, 19, cor); [-1, 1].forEach(function (l) { if (piloto === '🐻') K.circ(c, l * 15, -78, 8, esc); else K.poli(c, [[l * 17, -68], [l * 15, -94], [l * 2, -78]], esc); });
      c.fillStyle = cor; c.beginPath(); c.ellipse(0, -36, 25, 24, 0, 0, TAU); c.fill();
      if (piloto === '🐻') K.circ(c, 0, -32, 6, esc); else { c.save(); c.translate(0, -36); c.rotate(Math.sin(t * 7) * 0.4); c.fillStyle = esc; c.beginPath(); c.ellipse(0, -20, 9, 25, 0, 0, TAU); c.fill(); K.circ(c, 0, -40, 7, piloto === '🦊' ? '#fff' : '#adb5bd'); c.restore(); }
    }
    c.restore();
  }
  /* "Também podemos entrar à casa": a cabana ao pé da pista, por dentro. Toca-se nas coisas e o nosso boneco vai lá. */
  const CASA = { x: 30, z: -34 }, MOVEIS = [['cama', '🛏️'], ['lume', '🔥'], ['mesa', '🍽️'], ['radio', '📻'], ['banho', '🛁']];
  const LANCHE = { '🦊': '🍓', '🐺': '🥣', '🐻': '🍯', '🦉': '🍪', '🦌': '🥬', '🐇': '🥕', '🦔': '🍎', '🐿️': '🌰', '🐗': '🍄' };
  let ca = null;
  function aoPeDaCasa() { return noChao && p.v < 6 && Math.hypot(p.x - CASA.x, p.z - CASA.z) < 75; }
  function entraCasa() {
    ca = { x: 0.5, alvo: 0.5, vai: null, faz: null, ft: 0, lume: true, som: 0, volta: fase, fila: fase === 'caca' ? cc.fila.slice(0, 5) : [] }; fase = 'casa'; K.sfx('monta'); if (G.audio.engineSet) G.audio.engineSet(0);
    K.banner('🏠 A CASA DO BOSQUE', 1600); K.diz('Entrámos na casa! Toca nas coisas!', true);
  }
  function saiCasa() { fase = ca.volta; if (fase === 'caca') { cc.x = CASA.x; cc.z = CASA.z + 13; cc.w = camW = 0; cc.praCasa = false; cc.fila.forEach(function (b, i) { b.x = cc.x; b.z = cc.z - 2 - i; }); } ca = null; K.sfx('monta'); K.diz('Adeus, casa!'); }
  function atualizaCasa(dt) {
    if (K.tocou('sairCasa') || K.tecla('v')) { saiCasa(); return; }
    MOVEIS.forEach(function (q, i) { if (K.tocou('m_' + q[0])) { ca.vai = q[0]; ca.alvo = 0.1 + i * 0.2; ca.faz = null; K.sfx('pop'); } });
    const ex = K.eixo('nada').x; if (ex) { ca.vai = null; ca.faz = null; ca.alvo = clamp(ca.x + ex * 0.1, 0.06, 0.94); }
    const d = ca.alvo - ca.x; ca.x += clamp(d, -dt * 0.55, dt * 0.55); ca.anda = Math.abs(d) > 0.01; ca.ft += dt; ca.som = Math.max(0, ca.som - dt);
    if (ca.vai && !ca.anda) {
      ca.faz = ca.vai; ca.vai = null; ca.ft = 0;
      if (ca.faz === 'cama') { K.diz('Boa noite! Vamos dormir um bocadinho.', true); K.sfx('melt'); }
      else if (ca.faz === 'lume') { ca.lume = !ca.lume; K.sfx(ca.lume ? 'canhao' : 'melt'); K.diz(ca.lume ? 'Que quentinho!' : 'Apagámos o lume.', true); }
      else if (ca.faz === 'mesa') { K.sfx('pop'); K.diz('Nham, nham! Que bom lanche!', true); }
      else if (ca.faz === 'radio') { ca.som = 7; K.sfx('tada'); K.diz('Vamos dançar!', true); }
      else { K.sfx('splash'); K.diz('Banho com muita espuma!', true); }
    }
    if (ca.faz === 'cama' && ca.ft > 5) { ca.faz = null; K.sfx('star'); K.banner('☀️ Bom dia!', 1400); K.diz('Bom dia!', true); }
    else if (ca.faz && ca.faz !== 'cama' && ca.ft > 6) ca.faz = null;
  }
  function boneco(c, x, y, h, t, e, danca, dorme) {
    const cor = PELO[e], u = h / 100; c.save(); c.translate(x, y - (danca ? Math.abs(Math.sin(t * 7)) * 14 * u : 0)); c.rotate(dorme ? -Math.PI / 2 : danca ? Math.sin(t * 7) * 0.16 : 0); c.scale(u, u);
    const a = ca.anda && !dorme ? Math.sin(t * 12) * 7 : 0, roupa = cor || { '👦': '#3a86ff', '👧': '#ff70a6', '👨': '#2a9d8f', '👩': '#8338ec' }[e];
    K.caixa(c, -15, -28 + a / 2, 12, 28, 5, cor ? K.tom(cor, 0.7) : '#1d3557'); K.caixa(c, 3, -28 - a / 2, 12, 28, 5, cor ? K.tom(cor, 0.7) : '#1d3557'); K.caixa(c, -20, -62, 40, 40, 14, roupa);
    [-1, 1].forEach(function (l) { K.circ(c, l * 24, -44 + (danca ? Math.sin(t * 7 + l) * 14 : a * l), 7, cor || '#f2c6a0'); }); selo(c, e, 0, -80, 46); c.restore();
  }
  function casaDentro(c, W, H, t, sa) {
    const deit = W > H, chao = H * (deit ? 0.62 : 0.6), s = Math.min(W * 0.19, H * 0.3);
    c.fillStyle = '#c08a57'; c.fillRect(0, 0, W, chao); c.fillStyle = 'rgba(90,50,20,.25)'; for (let y = 0; y < chao; y += 34) c.fillRect(0, y, W, 4);
    c.fillStyle = '#8a5a34'; c.fillRect(0, chao, W, H - chao); c.fillStyle = 'rgba(60,30,10,.2)'; for (let x = 0; x < W; x += 70) c.fillRect(x, chao, 3, H - chao);
    const jy = chao * (deit ? 0.3 : 0.42), jr = Math.min(60, H * 0.12); [0.3, 0.7].forEach(function (k) { K.caixa(c, W * k - jr, jy - jr * 0.8, jr * 2, jr * 1.6, 8, ca.faz === 'cama' ? '#14213d' : '#bfe8ff', '#6b4226', 7); selo(c, '🌲', W * k, jy + jr * 0.1, jr * 1.1); });
    c.fillStyle = '#e07a5f'; c.beginPath(); c.ellipse(W / 2, chao + (H - chao) * 0.42, W * 0.36, (H - chao) * 0.26, 0, 0, TAU); c.fill(); c.strokeStyle = '#f4f1de'; c.lineWidth = 5; c.stroke();
    MOVEIS.forEach(function (q, i) {
      const x = W * (0.1 + i * 0.2), y = chao - s * 0.36;
      if (q[0] === 'lume') { K.caixa(c, x - s * 0.48, chao - s * 1.05, s * 0.96, s * 1.05, 8, '#9a8c98', '#6d6875', 4); K.caixa(c, x - s * 0.33, chao - s * 0.72, s * 0.66, s * 0.72, 16, '#22181c'); if (ca.lume) selo(c, '🔥', x, chao - s * 0.32, s * (0.52 + Math.sin(t * 9) * 0.04)); selo(c, '🪵', x, chao - s * 0.08, s * 0.34); }
      else if (q[0] === 'mesa') { K.caixa(c, x - s * 0.46, chao - s * 0.5, s * 0.92, s * 0.12, 5, '#6b4226'); c.fillStyle = '#6b4226'; c.fillRect(x - s * 0.38, chao - s * 0.4, s * 0.08, s * 0.4); c.fillRect(x + s * 0.3, chao - s * 0.4, s * 0.08, s * 0.4); selo(c, LANCHE[piloto] || '🍲', x, chao - s * 0.7, s * 0.4); }
      else selo(c, q[1], x, y, s * 0.92);
      K.zona('m_' + q[0], W * i * 0.2, chao - s * 1.4, W * 0.2, s * 1.4 + (H - chao) * 0.3);
      if (!ca.faz && !ca.vai) selo(c, '👆', x, chao - s * 1.3 + Math.sin(t * 4 + i) * 5, 24);
    });
    const danca = ca.som > 0; ca.fila.forEach(function (b, i) { const x = W * (0.2 + i * 0.15), y = chao + (H - chao) * 0.5, z = danca ? Math.abs(Math.sin(t * 7 + i)) * 14 : 0; selo(c, b.e, x, y - z, s * 0.42); selo(c, '🎀', x, y - z - s * 0.26, s * 0.18); });
    const h = Math.min(s * 1.15, 130), bx = W * ca.x, by = chao + (H - chao) * 0.2, dorme = ca.faz === 'cama', molha = ca.faz === 'banho';
    if (dorme) { boneco(c, bx + h * 0.35, chao - s * 0.3, h * 0.8, t, piloto, false, true); K.letra(c, 'z Z z', bx + s * 0.3, chao - s * 0.9 - (t % 1) * 14, 24); }
    else boneco(c, bx, molha ? chao - s * 0.12 : by, h, t, piloto, danca, false);
    if (molha) { selo(c, '🛁', bx, chao - s * 0.2, s * 0.98); for (let i = 0; i < 9; i++) K.circ(c, bx + Math.sin(i * 2.4) * s * 0.42, chao - s * (0.42 + (t * 0.3 + i * 0.13) % 0.8), 5 + i % 4 * 2, 'rgba(255,255,255,.8)', '#a2d2ff', 1.5); }
    if (ca.faz === 'mesa') selo(c, '😋', bx + h * 0.42, by - h * 0.95, 30); if (danca) ['🎵', '🎶', '🎵'].forEach(function (e, i) { selo(c, e, W * 0.7 + Math.sin(t * 2 + i * 2) * 40, chao - s * (0.8 + (t * 0.4 + i * 0.33) % 1), 28); });
    if (dorme) { c.fillStyle = 'rgba(10,15,50,' + (0.6 * clamp(ca.ft, 0, 1) * clamp(5 - ca.ft, 0, 1)) + ')'; c.fillRect(0, 0, W, H); }
    K.pinta(c); K.botao(c, 'sairCasa', W / 2, H - sa.b - 46, 34, '🚪', { cor: '#6b4226', nome: 'SAIR' });
  }
  function vigiaGiga() {
    if (!bosque || noChao) return; const x = p.x - GIGA.x, z = p.z - GIGA.z, d = Math.hypot(x, z) || 0.01;
    if (d < 7 && p.y < GIGA.h - 4) { p.x = GIGA.x + x / d * 7.5; p.z = GIGA.z + z / d * 7.5; const fora = Math.atan2(x, z), dif = giro(fora - p.yaw); p.yaw += dif * 0.75; p.v *= 0.7; if (saltoCd <= 0) { saltoCd = 0.6; K.sfx('boing'); K.diz('Boing! O tronco é muito grosso!'); } }
    if (p.y < 60) gigaJa = false;
    else if (!gigaJa && d < 34 && p.y > GIGA.h - 30 && p.y < GIGA.h + 45) { gigaJa = true; G.addStars(3); K.sfx('tada'); K.chuva(60); K.banner('🌳⭐ A ÁRVORE DAS ESTRELAS!', 2400); K.diz('Chegaste ao cimo da árvore mais alta! Ela toca nas estrelas!', true); }
  }
  // tronco em troços e copas em andares; cada troço projeta-se sozinho, por isso serve ao pé, ao longe e lá de cima
  function giga(c, t) {
    let a = null; const passo = 10;
    for (let y = 0; y <= GIGA.h; y += passo) {
      const q = ponto(GIGA.x, y, GIGA.z), r = q && q.k * (5.2 * (1 - y / GIGA.h * 0.8) + (y ? 0 : 2.5)), b = q && { x: q.x, y: q.y, r: r };
      if (a && b) { c.fillStyle = '#7a5230'; c.beginPath(); c.moveTo(a.x - a.r, a.y); c.lineTo(b.x - b.r, b.y); c.lineTo(b.x + b.r, b.y); c.lineTo(a.x + a.r, a.y); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,220,160,.16)'; c.beginPath(); c.moveTo(a.x - a.r * 0.6, a.y); c.lineTo(b.x - b.r * 0.6, b.y); c.lineTo(b.x - b.r * 0.1, b.y); c.lineTo(a.x - a.r * 0.1, a.y); c.closePath(); c.fill(); }
      a = b;
    }
    for (let i = 0; i < 9; i++) {
      const y = 70 + i * 28, r = 19 - i * 1.5, cor = ['#2d7d46', '#38985a', '#2a8c55'][i % 3]; const q = ponto(GIGA.x, y, GIGA.z); if (!q) continue; const u = q.k * r;
      if (u > G.H * 1.6) c.globalAlpha = 0.35;      // mesmo ao pé, a copa fica transparente para não tapar tudo
      [[-0.95, 0.2, 0.62], [0.95, 0.2, 0.62], [-0.45, -0.18, 0.7], [0.45, -0.18, 0.7], [0, 0.12, 0.75]].forEach(function (b) { K.circ(c, q.x + b[0] * u, q.y + b[1] * u, b[2] * u, cor); }); K.circ(c, q.x - u * 0.35, q.y - u * 0.36, u * 0.3, 'rgba(255,255,255,.1)'); c.globalAlpha = 1;
      for (let j = 0; j < 5; j++) { const w = j * 1.26 + i, l = Math.min(22, q.k * 0.9) * (0.75 + 0.35 * Math.sin(t * 4 + i * 2 + j)); if (l > 1.2) G.gfx.star(c, q.x + Math.cos(w) * u * 1.05, q.y + Math.sin(w) * u * 0.5, l, j % 2 ? '#ffd166' : '#fff3b0', t + j); }
    }
    const q = ponto(GIGA.x, GIGA.h + 12, GIGA.z); if (q) { const l = clamp(q.k * 9, 9, 120); K.circ(c, q.x, q.y, l * 1.5, 'rgba(255,240,170,.25)'); G.gfx.star(c, q.x, q.y, l, '#ffd166', Math.sin(t) * 0.2); }
  }
  function presaPerto() { let r = null, m = 1e9; for (const b of BICHOS) if (PRESA[b.e] && !b.laco) { const o = ondeBicho(b), d = Math.hypot(o.x - cc.x, o.z - cc.z); if (d < m) { m = d; r = { b: b, o: o, d: d }; } } return r; }
  function painelCaca(c, W, H, t, sa) {
    const deit = W > H, r = deit ? clamp(H * 0.16, 46, 76) : clamp(W * 0.145, 46, 84), y = H - sa.b - r - 18, a = presaPerto();
    K.caixa(c, sa.l + 10, sa.t + 12, 170, 44, 14, 'rgba(15,23,42,.62)'); selo(c, piloto, sa.l + 34, sa.t + 34, 30); K.letra(c, '🎀 ' + cc.n + ' / ' + META, sa.l + 58, sa.t + 35, 20, '#fff', 116, 'left');
    K.stick(c, 'volante', W - sa.r - r - 20, y, r, '#2d6a4f');
    K.botao(c, 'salta', sa.l + r + 20, y, r, '🐾', { cor: '#ff7b00', apagado: cc.cd > 0, brilha: cc.cd <= 0 && a && a.d < 11, nome: 'SALTAR' });
    K.botao(c, 'voltar', W / 2 - (deit ? 35 : 30), H - sa.b - 46, deit ? 30 : 27, '✈️', { brilha: cc.n >= META });
    const dc = Math.hypot(cc.x - CASA.x, cc.z - CASA.z); K.botao(c, 'praCasa', W / 2 + (deit ? 35 : 30), H - sa.b - 46, deit ? 30 : 27, dc < 15 ? '🚪' : '🏠', { brilha: dc < 15, cor: cc.praCasa ? '#ffd166' : null });
    const al = cc.praCasa ? { b: { e: '🏠' }, o: CASA, d: dc } : a;
    if (al) { const a = al, w = Math.atan2(a.o.x - cc.x, a.o.z - cc.z) - cam.w, ay = sa.t + (deit ? 40 : 118); c.save(); c.translate(W / 2, ay); c.rotate(w); K.poli(c, [[0, -26], [19, 14], [0, 5], [-19, 14]], a.b.foge > 0 ? '#ff7b00' : '#ffbe0b', '#fff', 3); c.restore(); selo(c, a.b.e, W / 2 - 26, ay + 34, 24); K.letra(c, Math.round(a.d) + ' m', W / 2 + 14, ay + 34, 17); }
  }
  // só as mãos (ou patas) no volante: o Isaac não quer ver a cabeça
  function cabine(c, W, H, y) {
    const cor = PELO[piloto] || '#f2c6a0', deit = W > H, vx = W / 2 + (p.roll || 0) * 26, vy = y + (deit ? -4 : 6), s = deit ? 40 : 46;
    c.save(); c.translate(vx, vy); c.rotate((p.roll || 0) * 0.8); c.lineCap = 'round'; c.strokeStyle = '#1f2937'; c.lineWidth = 11; c.beginPath(); c.moveTo(-s, -s * 0.5); c.lineTo(-s, s * 0.25); c.lineTo(s, s * 0.25); c.lineTo(s, -s * 0.5); c.moveTo(0, s * 0.25); c.lineTo(0, s); c.stroke();
    [-1, 1].forEach(function (l) { K.circ(c, l * s, -s * 0.12, 14, cor, 'rgba(0,0,0,.25)', 2); for (let i = 0; i < 3; i++) K.circ(c, l * (s - 9), -s * 0.12 - 9 + i * 9, 5, cor, 'rgba(0,0,0,.2)', 1); }); c.restore();
  }
  function arvores() { return bosque ? PINHAL : ARVORES; }
  function casas() { return bosque ? [] : CASAS; }
  function texto() { return bosque && MISSOES[mis].id === 'cartas' ? 'Larga os lanches para os bichos!' : MISSOES[mis].txt; }
  const NUVENS = []; for (let i = 0; i < 16; i++) NUVENS.push({ x: (rs() - 0.5) * 800, y: 48 + rs() * 40, z: (rs() - 0.5) * 800, s: 9 + rs() * 9 });
  const RELVA = []; for (let i = 0; i < 90; i++) RELVA.push([rs() * 60, rs() * 60, rs()]);

  /* ---------- modelos 3D dos aviões: listas de faces (x direita, y cima, z frente) ---------- */
  function tubo(f, cx, cy, est, cores, n) {
    for (let s = 0; s < est.length - 1; s++) for (let i = 0; i < n; i++) {
      const p = function (e, j) { const a = j / n * TAU + TAU / n / 2; return [cx + Math.cos(a) * e[1], cy + (e[2] || 0) + Math.sin(a) * e[1], e[0]]; };
      f.push({ p: [p(est[s], i), p(est[s], i + 1), p(est[s + 1], i + 1), p(est[s + 1], i)], cor: cores[s] });
    }
  }
  function asa(f, y, z, env, corda, flecha, cor, ponta, sobe) {
    [-1, 1].forEach(function (l) {
      const m = 0.72, q = function (k, zz) { return [l * env * k, y + (sobe || 0) * k, z - flecha * k + zz]; };
      f.push({ p: [q(0, corda / 2), q(m, corda * 0.44), q(m, -corda * 0.44), q(0, -corda / 2)], cor: cor, d: true });
      f.push({ p: [q(m, corda * 0.44), q(1, corda * 0.32), q(1, -corda * 0.36), q(m, -corda * 0.44)], cor: ponta, d: true });
    });
  }
  function modelo(av) {
    const f = [], a = av.cor, b = av.cor2, vidro = '#9be7ff';
    if (av.tipo === 'falcao') {
      const am = '#ffb703', pt2 = '#' + [1, 3, 5].map(function (i) { return ('0' + Math.round(parseInt(a.substr(i, 2), 16) * 0.6).toString(16)).slice(-2); }).join('');      // o tom escuro das penas
      tubo(f, 0, 0, [[-2.4, 0.16, 0.12], [-1.2, 0.46], [0.4, 0.62], [1.35, 0.5, 0.05], [1.9, 0.46, 0.14], [2.45, 0.3, 0.16], [2.6, 0.16, 0.12]], [a, a, a, a, a, am], 10);
      f.forEach(function (q) { const y = q.p.reduce(function (n, o) { return n + o[1]; }, 0) / 4, z = q.p[0][2]; if (y < -0.12 && z > -1.5 && z < 1.4) q.cor = b; if (y < 0.1 && z > 1.3 && z < 2.4) q.cor = b; });   // o peito claro
      tubo(f, 0, 0, [[2.55, 0.18, 0.1], [2.9, 0.12, 0.02], [3.12, 0.02, -0.2]], [am, am], 6);
      [-0.34, 0.34].forEach(function (x) { tubo(f, x, 0.28, [[1.9, 0.02], [2.05, 0.13], [2.2, 0.02]], ['#ffd60a', '#111827'], 6); });
      tubo(f, 0, 0.5, [[-0.3, 0.03], [0.3, 0.3], [0.95, 0.03]], [vidro, vidro], 6);
      [-1, 1].forEach(function (l) {      // asas compridas e bicudas, com penas atrás; dobram-se e batem em desenhaAviao
        const x = function (k) { return l * (0.35 + k * 3.5); }, pa = function (k0, k1, z) { f.push({ p: [[x(k0), 0.18, z[0]], [x(k1), 0.18, z[1]], [x(k1), 0.18, z[2]], [x(k0), 0.18, z[3]]], cor: z[4], d: true, pena: true, ld: l }); };
        pa(0.16, 0.45, [0.95, 1.2, -0.2, -0.45, a]); pa(0.45, 0.74, [1.2, 0.75, -0.3, -0.2, a]); pa(0.74, 1, [0.75, -0.55, -0.75, -0.3, pt2]); pa(0, 0.16, [0.8, 0.95, -0.45, -0.5, a]);
        for (let i = 0; i < 6; i++) { const k = 0.14 + i * 0.13; pa(k, k + 0.115, [-0.35, -0.3, -1.05 + i * 0.03, -1.15 + i * 0.03, i % 2 ? pt2 : b]); }
      });
      for (let i = -2; i <= 2; i++) f.push({ p: [[i * 0.07 - 0.1, 0.14, -2], [i * 0.07 + 0.1, 0.14, -2], [i * 0.3 + 0.17, 0.2, -3.45 + Math.abs(i) * 0.12], [i * 0.3 - 0.17, 0.2, -3.45 + Math.abs(i) * 0.12]], cor: i % 2 ? b : pt2, d: true });
    } else if (av.tipo === 'jato') {
      tubo(f, 0, 0, [[-2.6, 0.42], [-1.2, 0.55], [0.8, 0.5], [2.2, 0.28], [3.3, 0.02]], [a, a, a, b], 8);
      asa(f, -0.1, -0.4, 2.9, 2.2, 1.6, a, b); asa(f, 0, -2.1, 1.3, 0.9, 0.7, a, b);
      [-0.35, 0.35].forEach(function (x) { f.push({ p: [[x, 0.3, -1.4], [x * 1.8, 1.7, -2.5], [x * 1.8, 1.7, -3], [x, 0.3, -2.6]], cor: b, d: true }); });
      tubo(f, 0, 0.42, [[0, 0.02], [0.6, 0.3], [1.5, 0.02]], [vidro, vidro], 6);
    } else if (av.tipo === 'foguete') {
      tubo(f, 0, 0, [[-2.5, 0.46], [-1, 0.6], [1, 0.55], [2.2, 0.3], [3.2, 0.02]], [a, a, b, b], 8);
      asa(f, -0.05, -0.3, 2.8, 2, 1.5, a, b); asa(f, 0.15, -2.35, 1.2, 0.8, 0.6, a, b);
      f.push({ p: [[0, 0.4, -1.5], [0, 1.8, -2.5], [0, 1.8, -3.1], [0, 0.35, -2.5]], cor: b, d: true });
      tubo(f, 0, 0.45, [[0, 0.02], [0.6, 0.32], [1.4, 0.02]], [vidro, vidro], 6);
      const n1 = f.length; [-0.95, 0.95].forEach(function (x) { tubo(f, x, -0.05, [[-3.2, 0.4], [-2.8, 0.26], [-2.5, 0.38], [-0.7, 0.38], [0.2, 0.03]], ['#475569', '#cbd5e1', '#f1f5f9', '#e63946'], 7); });
      for (let i = n1; i < f.length; i++) f[i].fg = 'corpo';      // os foguetões ficam sempre no corpo
    } else if (av.tipo === 'grande') {
      tubo(f, 0, 0, [[-3.4, 0.12, 0.35], [-1.8, 0.62], [2, 0.7], [2.9, 0.45, -0.05], [3.3, 0.05, -0.1]], [a, a, a, vidro], 8);
      asa(f, -0.15, 0.2, 4.4, 1.5, 0.9, a, b, 0.4); asa(f, 0.35, -2.9, 1.7, 0.9, 0.4, a, b);
      f.push({ p: [[0, 0.5, -2], [0, 2.1, -3], [0, 2.1, -3.6], [0, 0.4, -3.3]], cor: b, d: true });
      [-2.4, -1.3, 1.3, 2.4].forEach(function (x) { tubo(f, x, -0.4, [[-0.5, 0.18], [0.2, 0.3], [0.8, 0.24]], [b, '#64748b'], 6); });
    } else {
      tubo(f, 0, 0, [[-2.5, 0.1, 0.15], [-0.8, 0.48], [0.9, 0.58], [1.7, 0.45], [2.05, 0.12]], [a, a, a, b], 8);
      asa(f, av.tipo === 'duplo' ? -0.25 : 0.62, 0.55, 3, 1.2, 0, a, b);
      if (av.tipo === 'duplo') {
        asa(f, 1.05, 0.65, 3, 1.2, 0, a, b);
        [-1.9, 1.9].forEach(function (x) { f.push({ p: [[x, -0.25, 0.75], [x, 1.05, 0.85], [x, 1.05, 0.7], [x, -0.25, 0.6]], cor: '#6b4f3a', d: true }); });
      } else [-0.95, 0.95].forEach(function (x) {
        tubo(f, x, -1.15, [[-1.5, 0.08], [-0.5, 0.26], [1.2, 0.26], [1.9, 0.04, 0.12]], [b, b, b], 6);
        f.push({ p: [[x, -0.95, 0.4], [x * 0.4, -0.3, 0.4], [x * 0.4, -0.3, 0.1], [x, -0.95, 0.1]], cor: '#64748b', d: true });
      });
      asa(f, 0.15, -2.1, 1.15, 0.8, 0.15, a, b);
      f.push({ p: [[0, 0.2, -1.6], [0, 1.25, -2.2], [0, 1.2, -2.7], [0, 0.1, -2.5]], cor: b, d: true });
      tubo(f, 0, 0.45, [[-0.5, 0.05], [0, 0.32], [0.45, 0.05]], [vidro, vidro], 6);
      f.helice = 2.15;
    }
    if (av.tipo !== 'hidro') [[-0.7, -0.75, 0.6], [0.7, -0.75, 0.6]].forEach(function (r) {
      f.push({ p: [[r[0], r[1] - 0.28, r[2] - 0.28], [r[0], r[1] - 0.28, r[2] + 0.28], [r[0], r[1] + 0.28, r[2] + 0.28], [r[0], r[1] + 0.28, r[2] - 0.28]], cor: '#1f2937', d: true, roda: r });
    });
    // a que peça pertence cada face: asa esquerda, asa direita, cauda, nariz ou corpo
    f.cen = {};
    f.forEach(function (q) {
      const m = [0, 1, 2].map(function (k) { return q.p.reduce(function (s, o) { return s + o[k]; }, 0) / q.p.length; });
      q.g = q.fg ? q.fg : q.pena ? (q.ld < 0 ? 'asaE' : 'asaD') : m[1] < -0.8 ? 'corpo' : m[2] < -1.95 ? 'cauda' : m[2] > 1.5 ? 'nariz' : Math.abs(m[0]) > 0.9 ? (m[0] < 0 ? 'asaE' : 'asaD') : 'corpo';
      const z = f.cen[q.g] || (f.cen[q.g] = [0, 0, 0, 0]); for (let k = 0; k < 3; k++) z[k] += m[k]; z[3]++;
    });
    for (const g in f.cen) f.cen[g] = f.cen[g].slice(0, 3).map(function (v) { return v / f.cen[g][3]; });
    // a tampa redonda que fecha o corpo quando falta a cauda
    const tp = av.tipo === 'foguete' ? [-2.5, 0.47, 0] : av.tipo === 'jato' ? [-2.6, 0.45, 0] : av.tipo === 'grande' ? [-1.8, 0.66, 0] : [-2.25, 0.24, 0.12], n0 = f.length;
    tubo(f, 0, tp[2], [[tp[0] - tp[1], 0.02], [tp[0] - tp[1] * 0.75, tp[1] * 0.66], [tp[0] - tp[1] * 0.3, tp[1] * 0.95], [tp[0] + 0.12, tp[1]]], [b, b, b], 8);
    for (let i = n0; i < f.length; i++) f[i].g = 'tampa';
    return f;
  }
  const PECAS = ['asaE', 'asaD', 'cauda', 'nariz'], CORES = ['#e63946', '#3a86ff', '#ffb703', '#2a9d8f', '#8338ec', '#ff70a6'];
  const MODELOS = AVIOES.map(modelo);

  /* ---------- a câmara ---------- */
  let cam = { x: 0, y: 5, z: 0, w: 0, a: 0, f: 400, cx: 0, cy: 0 };
  function olha(p) {
    const dx = p[0] - cam.x, dy = p[1] - cam.y, dz = p[2] - cam.z, cw = Math.cos(cam.w), sw = Math.sin(cam.w);
    const x = dx * cw - dz * sw, z = dx * sw + dz * cw, ca = Math.cos(cam.a), sa = Math.sin(cam.a);
    return [x, dy * ca - z * sa, dy * sa + z * ca];
  }
  function ecra(v) { return [cam.cx + v[0] / v[2] * cam.f, cam.cy - v[1] / v[2] * cam.f]; }
  function ponto(x, y, z) { const v = olha([x, y, z]); if (v[2] < 1) return null; const e = ecra(v); return { x: e[0], y: e[1], z: v[2], k: cam.f / v[2] }; }
  // polígono no mundo, cortado pelo plano da frente da câmara
  function plano(c, pts, cor) {
    const v = pts.map(olha), o = [];
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length];
      if (a[2] >= 1) o.push(a);
      if ((a[2] >= 1) !== (b[2] >= 1)) { const k = (1 - a[2]) / (b[2] - a[2]); o.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), 1]); }
    }
    if (o.length > 2) { G.real.raso = true; K.poli(c, o.map(ecra), cor); G.real.raso = false; }
  }
  function chaoRet(c, x0, z0, x1, z1, cor) { plano(c, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], cor); }
  function roda(q, o) {      // do avião para o mundo
    const cr = Math.cos(o.roll), sr = Math.sin(o.roll), cp = Math.cos(o.pitch), sp = Math.sin(o.pitch), cw = Math.cos(o.yaw), sw = Math.sin(o.yaw);
    const x1 = q[0] * cr + q[1] * sr, y1 = -q[0] * sr + q[1] * cr, y2 = y1 * cp + q[2] * sp, z2 = -y1 * sp + q[2] * cp;
    return [o.x + x1 * cw + z2 * sw, o.y + y2, o.z - x1 * sw + z2 * cw];
  }
  // so: só estas peças; solta: a peça roda à volta do seu próprio meio
  function desenhaAviao(c, i, o, t, motor, so, solta) {
    const m = MODELOS[i], fs = [], z0 = solta ? m.cen[solta] : [0, 0, 0];
    for (const f of m) {
      if (f.g === 'tampa' ? !so || so.indexOf('corpo') < 0 || so.indexOf('cauda') >= 0 : so && so.indexOf(f.g) < 0) continue;
      let fp = f.p;
      if (f.pena) {      // bater as asas (bat) e encolhê-las para o corpo (dob)
        const d = o.dob === undefined ? clamp(Math.sin(t * 0.9) * 3 - 1.6, 0, 1) : o.dob, b0 = Math.sin(o.bat === undefined ? t * 5 : o.bat) * 0.3 * (1 - d) * (noChao && o === p ? 0.4 : 1);
        fp = fp.map(function (q) { const u = Math.max(0, Math.abs(q[0]) - 0.35), l = q[0] < 0 ? -1 : 1; return [l * (Math.min(Math.abs(q[0]), 0.35) + u * (1 - 0.8 * d)), q[1] + u * (b0 + 0.06) + u * u * b0 * 0.12, q[2] - u * 0.78 * d]; });
      }
      if (f.roda && o.rodas < 1) {      // a roda sobe e encolhe-se para dentro do corpo
        if (o.rodas < 0.04) continue;
        const e = 1 - o.rodas, r = f.roda; fp = fp.map(function (q) { return [r[0] * (1 - e * 0.75), r[1] + e * 0.7 + (q[1] - r[1]) * (1 - e * 0.4), r[2] + (q[2] - r[2]) * (1 - e * 0.4)]; });
      }
      const w = fp.map(function (q) { return roda([q[0] - z0[0], q[1] - z0[1], q[2] - z0[2]], o); }), v = w.map(olha);
      if (v.some(function (q) { return q[2] < 0.6; })) continue;
      const a = [w[1][0] - w[0][0], w[1][1] - w[0][1], w[1][2] - w[0][2]], b = [w[2][0] - w[0][0], w[2][1] - w[0][1], w[2][2] - w[0][2]];
      const nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0], n = Math.hypot(nx, ny, nz) || 1;
      fs.push({ z: v.reduce(function (s, q) { return s + q[2]; }, 0) / v.length, e: v.map(ecra), cor: K.tom(f.cor, clamp(0.68 + 0.42 * (f.d ? Math.abs(ny / n) : (ny / n + 1) / 2), 0, 1.1)) });
    }
    fs.sort(function (a, b) { return b.z - a.z; });
    c.lineJoin = 'round';
    for (const f of fs) K.poli(c, f.e, f.cor, f.cor, 1);
    if (m.helice && motor > 0.02 && (!so || so.indexOf('nariz') >= 0)) {
      const pts = []; for (let k = 0; k < 14; k++) pts.push(roda([Math.cos(k / 14 * TAU) * 1.1, Math.sin(k / 14 * TAU) * 1.1, m.helice], o));
      plano(c, pts, 'rgba(255,255,255,.17)');
    }
    if (AVIOES[i].tipo === 'foguete' && (motor > 0.1 || o.turbo > 0)) [-0.95, 0.95].forEach(function (x) {
      const k = o.turbo > 0 ? 1.5 : motor * 0.45; for (let j = 3; j >= 0; j--) { const q = ponto.apply(null, roda([x, -0.05, -3.3 - j * k * 0.75], o)); if (q) K.circ(c, q.x, q.y, q.k * (0.42 - j * 0.07) * (0.6 + k * 0.5) * (0.9 + 0.1 * Math.sin(t * 40 + j)), ['#fff3bf', '#ffd166', '#ff9f1c', 'rgba(255,84,0,.8)'][j]); }
    });
    if (AVIOES[i].tipo === 'jato' && motor > 0.1 && (!so || so.indexOf('nariz') >= 0)) {
      const q = ponto.apply(null, roda([0, 0, -2.9 - motor * 0.8], o));
      if (q) { K.circ(c, q.x, q.y, q.k * (0.35 + motor * 0.35) * (0.9 + 0.1 * Math.sin(t * 40)), 'rgba(255,150,40,.85)'); K.circ(c, q.x, q.y, q.k * 0.22, '#fff3bf'); }
    }
  }

  /* ---------- estado ---------- */
  let fase = 'escolha', qual = 0, p = null, pot = 0, vista = 0, mis = 0, alvos = [], feitos = 0, rasto = [], fumo = false, fumoT = 0;
  let pir = null, caixas = [], tempo = 0, festaT = 0, tacas = 0, avisoT = 0, sinal = 5, noChao = true, camW = 0, saltoCd = 0;
  let dano = 0, pecas = [], pt = 0, postas = [], aperta = 0, voaP = null, cores = [], fumT = 0;
  let tiros = [], chamas = [], tiroCd = 0, ladoT = 1, agua = false, aguaT = 0, faltam = [];

  function naPartida() { p = { x: 0, y: CHAO, z: -95, yaw: 0, pitch: 0, roll: 0, v: 0, vy: 0 }; pot = 0; noChao = true; pir = null; camW = 0; dano = 0; pecas = []; faltam = []; }
  function grava() { K.guarda(GUARDA, { t: tacas, q: qual, c: cores, b: bosque, g: piloto }); }
  function pinta(i, cor) { if (!cor) return; cores[i] = cor; AVIOES[i].cor = cor; MODELOS[i] = modelo(AVIOES[i]); }
  function novo() {
    dano = 0; pecas = []; faltam = [];
    p = { x: 0, y: CHAO, z: -95, yaw: 0, pitch: 0, roll: 0, v: 0, vy: 0 };
    pot = 0; noChao = true; rasto = []; caixas = []; tiros = []; chamas = []; estrelas = []; cacos = []; partidas = 0; disseRodas = {}; pir = null; camW = 0; mis = 0; preparaMissao();
  }
  function preparaMissao() {
    const id = MISSOES[mis].id; alvos = []; feitos = 0;
    const alto = Math.min(3, tacas) * 3;
    if (id === 'argolas') for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; alvos.push({ x: -130 + 130 * Math.cos(a), z: 60 + 130 * Math.sin(a), y: 18 + alto + 7 * Math.sin(i * 1.7), w: -a, r: 8 - Math.min(2, tacas * 0.5) }); }
    if (id === 'baloes') for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.4; alvos.push({ x: Math.sin(a) * (110 + (i % 3) * 45), z: Math.cos(a) * (110 + (i % 2) * 60), y: 15 + alto + (i % 4) * 5, cor: K.CONF[i % 6] }); }
    if (id === 'drones') for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, r = 90 + (i % 3) * 45; alvos.push({ ox: Math.sin(a) * r, oz: Math.cos(a) * r, oy: 22 + alto + (i % 4) * 6, x: 0, y: 30, z: 0, f: i * 1.3, vel: 0.35 + Math.min(4, tacas) * 0.12 }); moveDrones(); }
    if (id === 'cartas') CASAS.slice(0, 4).forEach(function (h, i) { alvos.push({ x: h.x + 16, z: h.z, y: 0, r: 13, bicho: bosque ? EMO[[3, 0, 2, 1][i]] : null }); });
    if (id === 'aterra') alvos.push({ x: 0, z: 0, y: 0 });
    if (fase === 'voa') { K.banner(MISSOES[mis].ic + ' ' + texto(), 3200); K.diz(texto(), true); }
  }
  function moveDrones() { for (const a of alvos) if (a.ox !== undefined) { const w = tempo * a.vel + a.f; a.x = a.ox + Math.sin(w) * 26; a.z = a.oz + Math.cos(w * 0.8) * 26; a.y = a.oy + Math.sin(w * 1.7) * 5; } }
  /* ---------- o fogo ---------- */
  function dispara() {
    tiroCd = 0.2; ladoT = -ladoT; const o = roda([ladoT * 1.5, -0.1, 1.8], p), v = p.v + 105; let d = [Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), Math.cos(p.yaw) * Math.cos(p.pitch)];
    // uma ajudinha: se há um alvo quase em frente, a bola vai para onde ele está
    let m = 0.95; const id = MISSOES[mis].id; for (const a of (id === 'baloes' || id === 'drones' ? alvos : []).concat(estrelas)) if (!a.ok) { const q = [a.x - o[0], a.y - o[1], a.z - o[2]], l = Math.hypot(q[0], q[1], q[2]); if (l > 190 || l < 1) continue; const k = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l; if (k > m) { m = k; a.mira = [q[0] / l, q[1] / l, q[2] / l]; d = a.mira; } }
    const bi = m === 0.95 ? naMira() : null; if (bi) { const q = [bi.o.x - o[0], bi.o.y - o[1], bi.o.z - o[2]], l = Math.hypot(q[0], q[1], q[2]); d = [q[0] / l, q[1] / l, q[2] / l]; }
    tiros.push({ x: o[0], y: o[1], z: o[2], vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, t: 0, magia: bi ? bi.b : null }); if (bi) K.sfx('whee'); else { chama(o[0], o[1], o[2], 5, 3, 0.25); K.sfx('canhao'); }
  }
  function chama(x, y, z, n, f, vida) { for (let i = 0; i < n; i++) chamas.push({ x: x, y: y, z: z, vx: rnd(-f, f), vy: rnd(-f, f) + 1.5, vz: rnd(-f, f), t: 0, vida: vida * rnd(0.6, 1.2), r: rnd(0.5, 1.1) }); if (chamas.length > 220) chamas.splice(0, chamas.length - 220); }
  function atualizaFogo(dt) {
    tiroCd -= dt; const id = MISSOES[mis].id, serve = id === 'baloes' || id === 'drones';
    tiros = tiros.filter(function (q) {
      const ax = q.x, ay = q.y, az = q.z; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (!q.magia) chama(q.x, q.y, q.z, 2, 1.2, 0.35);
      if (q.magia) {
        const o = ondeBicho(q.magia), vv = Math.hypot(q.vx, q.vy, q.vz), dd = [o.x - q.x, o.y - q.y, o.z - q.z], dl = Math.hypot(dd[0], dd[1], dd[2]) || 1; q.vx = dd[0] / dl * vv; q.vy = dd[1] / dl * vv; q.vz = dd[2] / dl * vv;      // a estrela segue o bicho
        if (tocou3(ax, ay, az, q, o, 4)) { q.magia.salto = 1; const e = ponto(o.x, o.y, o.z); if (e) K.explode(e.x, e.y, 24, ['#ffd166', '#fff', '#cdb4db', '#95d5b2'], 220); transforma(q.magia.bicho || q.magia.e, 'Magia! '); return false; }
        if (q.y < 0.4) return false;
      }
      if (q.y < 0.4) { const agua = noLago(q.x, q.z); chama(q.x, 0.5, q.z, agua ? 3 : 12, 6, 0.5); K.sfx(agua ? 'splash' : 'kick'); return false; }
      for (const e of estrelas) if (!e.ok && tocou3(ax, ay, az, q, e, e.r + 1.5)) { chama(e.x, e.y, e.z, 20, 12, 0.6); parteEstrela(e); return false; }
      if (serve && MISSOES[mis].id === id) for (const a of alvos) {
        if (a.ok || !tocou3(ax, ay, az, q, a, 4.2)) continue;
        chama(a.x, a.y, a.z, 46, 15, 0.9); K.sfx(id === 'baloes' ? 'balao' : 'smash'); const e = ponto(a.x, a.y, a.z); if (e) K.explode(e.x, e.y, 26, ['#ffbe0b', '#ff7b00', '#ff3b30', '#fff'], 280);
        acerta(a, id === 'baloes' ? '🎈 ' + (feitos + 1) + ' de 10!' : '🎆 ' + (feitos + 1) + ' de 8!'); return false;
      }
      return q.t < 1.7;
    });
    for (const q of chamas) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; } chamas = chamas.filter(function (q) { return q.t < q.vida; });
  }
  function missaoFeita() {
    G.addStars(3); K.sfx('tada'); K.chuva(40);
    if (mis === MISSOES.length - 1) {
      tacas++; grava(); fase = 'festa'; festaT = 0; K.chuva(120);
      K.diz('Campeão dos aviões! Ganhaste a taça número ' + tacas + '!', true); return;
    }
    mis++; preparaMissao();
  }
  S.enter = function () {
    const g = K.le(GUARDA, { t: 0, q: 0 }); tacas = g.t || 0; bosque = g.b !== false; piloto = NOMES[g.g] ? g.g : '👦'; qual = clamp(g.q || 0, 0, AVIOES.length - 1); (g.c || []).forEach(function (cor, i) { if (CORES.indexOf(cor) >= 0 && AVIOES[i]) pinta(i, cor); });
    soltaBichos(); K.reset(); fase = 'escolha'; tempo = 0; vista = 0; fumo = false; novo();
    K.banner('✈️ AVIÕES COM COMANDO', 2400); K.diz('Escolhe o teu avião!', true);
  };
  S.exit = function () { if (G.audio.engineSet) G.audio.engineSet(0); };
  function escolhe(i) { qual = i; fase = 'voa'; novo(); K.sfx('monta'); grava(); }
  function noLago(x, z) { return Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.r; }
  function naPista(x, z) { return Math.abs(x) < 12 && Math.abs(z) < 125; }
  function alvo() {        // o próximo alvo
    if (MISSOES[mis].id === 'argolas') return alvos.find(function (a) { return !a.ok; });
    let m = null, d = 1e9; for (const a of alvos) if (!a.ok) { const q = Math.hypot(a.x - p.x, a.z - p.z); if (q < d) { d = q; m = a; } } return m;
  }
  function acerta(a, txt) { a.ok = true; feitos++; G.addStars(1); if (txt) K.banner(txt, 1000); if (feitos >= alvos.length) missaoFeita(); }

  /* ---------- o avião estragado ---------- */
  function pancada(frase) {      // devolve true se o avião se partiu
    dano++; G.shake = 0.25;
    if (dano < 2) { K.sfx('smash'); K.banner('💨 O avião está amolgado!', 1800); K.diz(frase + ' O avião está amolgado! Cuidado, que à próxima parte-se.', true); return false; }
    fase = 'partido'; pt = 0; vista = 0; pir = null; pot = 0; K.sfx('smash'); setTimeout(function () { K.sfx('desmonta'); }, 200);
    const m = MODELOS[qual];
    pecas = PECAS.filter(function (g) { return faltam.indexOf(g) < 0; }).map(function (g) { const w = roda(m.cen[g], p); return { g: g, x: w[0], y: w[1], z: w[2], yaw: p.yaw, pitch: p.pitch, roll: p.roll, vx: rnd(-7, 7), vy: rnd(6, 11), vz: rnd(-7, 7), g1: rnd(-5, 5), g2: rnd(-5, 5) }; });
    p.v = 0; p.vy = 5; p.rx = -Math.sin(p.yaw) * 7; p.rz = -Math.cos(p.yaw) * 7; agua = false; aguaT = 0; if (noLago(p.x, p.z)) { p.rx = p.rz = 0; p.vy = 3; }
    K.explode(cam.cx, cam.cy, 30, ['#94a3b8', '#ffbe0b', AVIOES[qual].cor], 300); K.banner('💥 O AVIÃO PARTIU-SE!', 2400); K.diz('Oh não! O avião partiu-se às peças! Temos de o arranjar!', true); return true;
  }
  function atualizaEstragado(dt) {
    if (G.audio.engineSet) G.audio.engineSet(0);
    pt += dt;
    if (fase === 'partido') {
      if (agua) { aguaT += dt; p.y = lerp(p.y, -3, Math.min(1, dt * 1.4)); p.roll = lerp(p.roll, 0.35, dt * 2); p.pitch = lerp(p.pitch, -0.3, dt * 2); }
      else if (p.y <= 0.8 && noLago(p.x, p.z)) { agua = true; K.sfx('splash'); K.explode(cam.cx, cam.cy, 40, ['#90e0ef', '#caf0f8', '#fff'], 340); K.diz('Chap! O avião foi ao fundo do lago! Olha os peixinhos!', true); }
      else { p.vy -= 20 * dt; p.y += p.vy * dt; } if (agua) { /* está a afundar-se */ } else if (p.y > 0.8) { p.x += p.rx * dt; p.z += p.rz * dt; p.roll += dt * 2; } else { if (p.vy < -6) K.sfx('kick'); p.y = 0.8; p.vy = 0; p.pitch = lerp(p.pitch, 0.12, dt * 6); p.roll = lerp(p.roll, 0.3, dt * 6); }
      pecas.forEach(function (q) { if (q.y <= 0.3 && q.vy <= 0) { q.y = 0.3; return; } q.vy -= 20 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.roll += q.g1 * dt; q.pitch += q.g2 * dt; if (q.y < 0.3) { q.y = 0.3; if (q.vy < -5) { q.vy *= -0.4; q.g1 *= 0.5; q.g2 *= 0.5; } else { q.vy = 0; q.pitch = 0; q.roll = 0; } } });
      if (agua ? aguaT > 2.6 : pt > 1.8) { if (K.tocou('arranjar') || K.tocou('pirueta')) vaiArranjar(); else if (K.tocou('loja')) vaiLoja(); }
    } else if (fase === 'arranja') {
      if (podeAssim() && (K.tocou('assim') || K.tecla('v'))) { levanta(PECAS.filter(function (g) { return postas.indexOf(g) < 0; })); return; }
      if (voaP) { voaP.t += dt * 2.2; if (voaP.t >= 1) { postas.push(voaP.g); voaP = null; K.sfx('monta'); if (postas.length === 4) K.diz('Já tem as peças todas! Agora aperta os parafusos!', true); } }
      else if (postas.length < 4) { let g = PECAS.find(function (q) { return postas.indexOf(q) < 0 && K.tocou('p_' + q); }); if (!g && K.tocou('pirueta')) g = PECAS.find(function (q) { return postas.indexOf(q) < 0; }); if (g) { voaP = { g: g, t: 0 }; K.sfx('whoosh'); } }
      else if (aperta < 5) { if (K.tocou('aperta') || K.tocou('pirueta')) { aperta++; pt = 0; K.sfx('clic'); K.explode(cam.cx, cam.cy, 12, ['#ffbe0b', '#fff'], 200); if (aperta === 5) { K.sfx('tada'); K.chuva(40); G.addStars(2); K.diz('Está arranjado! Vamos voar!', true); } } }
      else if (pt > 1.5) {      // o menino lança-o ao ar, do sítio onde caiu
levanta([]);
      }
    } else {
      if (pt < 2.6) { if (Math.random() < dt * 9) { K.explode(cam.cx + rnd(-70, 70), cam.cy + rnd(-30, 30), 5, ['#ffbe0b', '#fff'], 180); K.sfx('clic'); } }
      else if (!aperta) { aperta = 1; K.sfx('tada'); K.diz('Está como novo! Escolhe a cor e carrega para voar!', true); }
      else {
        CORES.forEach(function (cor, i) { if (K.tocou('cor' + i)) { pinta(qual, cor); grava(); K.sfx('atchim'); K.explode(cam.cx, cam.cy, 26, [cor, '#fff'], 260); } });
        if (K.tocou('sair') || K.tocou('pirueta')) { fase = 'voa'; naPartida(); K.sfx('vroom'); K.banner(MISSOES[mis].ic + ' ' + MISSOES[mis].txt, 2600); K.diz('Obrigado! Empurra a alavanca do motor.', true); }
      }
    }
  }
  function podeAssim() { return !voaP && postas.length < 4 && (tem('nariz') || (tem('asaE') && tem('asaD'))); }
  function tem(g) { return postas.indexOf(g) >= 0; }
  function falta(g) { return faltam.indexOf(g) >= 0 ? 1 : 0; }
  function asasQueFaltam() { return falta('asaE') + falta('asaD'); }
  function levanta(sem) {      // o avião volta ao ar, inteiro ou sem as asas que faltam
    const y = p.yaw; faltam = sem; dano = sem.length ? 1 : 0; pecas = []; fase = 'voa'; Object.assign(p, { y: sem.length ? 34 : 26, v: 24, vy: 0, pitch: 0.15, roll: 0, yaw: y }); pot = sem.length ? 0.9 : 0.7; noChao = false; saltoCd = 2; camW = y; K.sfx('whoosh');
    const a = asasQueFaltam(), so = !a && sem.length === 2;
    if (sem.length) { K.banner('😮 ' + (sem.length === 3 ? 'SEM ASAS E SEM CAUDA!' : a === 2 ? 'A VOAR SEM ASAS!' : a && falta('cauda') ? 'UMA ASA E SEM CAUDA!' : a ? 'SÓ COM UMA ASA!' : so ? 'SÓ COM AS ASAS!' : falta('nariz') ? 'SEM A FRENTE!' : 'SEM A CAUDA!'), 2000); K.diz(a === 2 ? 'Uau! Estamos a voar sem asas! Puxa para cima, que ele desce!' : a && falta('cauda') ? 'Uau! Só com uma asa e sem a parte de trás! Segura bem!' : a ? 'Uau! Só com uma asa! Ele puxa para um lado, segura bem!' : so ? 'Uau! Só com as asas! Vai devagar e a abanar!' : falta('nariz') ? 'Uau! Sem a frente! Vai mais devagar!' : 'Uau! Sem a cauda! Ele abana muito!', true); } else K.banner('🛩️ ARRANJADO!', 1600);
  }
  function vaiArranjar() { fase = 'arranja'; pt = 0; postas = []; aperta = 0; voaP = null; K.sfx('pop'); K.diz('Toca nas peças para as pôr no sítio!', true); }
  function vaiLoja() { fase = 'loja'; pt = 0; aperta = 0; K.sfx('door'); K.diz('Olá! Sou o mestre Parafuso. Deixa comigo, que eu arranjo o teu avião!', true); }

  /* ---------- update ---------- */
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; avisoT -= dt; saltoCd -= dt;
    if (fase === 'escolha') {
      for (let i = 0; i < AVIOES.length; i++) if (K.tocou('av' + i) || K.tecla(String(i + 1))) { escolhe(i); K.acaba(); return; }
      if (G.input.justPressed('left')) { qual = (qual + AVIOES.length - 1) % AVIOES.length; K.sfx('pop'); }
      if (G.input.justPressed('right')) { qual = (qual + 1) % AVIOES.length; K.sfx('pop'); }
      if (K.tocou('s_bosque') || K.tocou('s_cidade')) { bosque = K.tocou('s_bosque'); K.sfx('pop'); K.diz(bosque ? 'Vamos voar no bosque!' : 'Vamos voar na cidade!', true); grava(); }
      if (K.tocou('pirueta')) escolhe(qual);
      K.acaba(); return;
    }
    if (fase === 'festa') {
      festaT += dt; if (Math.random() < dt * 8) K.chuva(4);
      if (festaT > 2 && (K.tocou('outra') || K.taps.length || K.tocou('pirueta'))) { fase = 'voa'; novo(); }
      if (G.audio.engineSet) G.audio.engineSet(0);
      K.acaba(); return;
    }
    if (fase === 'partido' || fase === 'arranja' || fase === 'loja') { atualizaEstragado(dt); K.acaba(); return; }
    if (fase === 'caca') { atualizaCaca(dt); K.acaba(); return; }
    if (fase === 'casa') { atualizaCasa(dt); K.acaba(); return; }
    if (K.tocou('entrar') && aoPeDaCasa()) { entraCasa(); K.acaba(); return; }
    if (K.tocou('cacar') && podeCacar()) { comecaCaca(); K.acaba(); return; }
    if (dano && noChao && p.v < 6 && K.tocou('conserta')) { vaiLoja(); K.acaba(); return; }
    if (K.tocou('trocar')) { fase = 'escolha'; if (G.audio.engineSet) G.audio.engineSet(0); K.acaba(); return; }
    rodaCamara(dt);
    if (K.tocou('vista')) { vista = (vista + 1) % 4; if (vista === 1 && cometa()) vista = 2; if (vista === 3) orbita = { w: 0.8, e: 0.3 }; K.sfx('pop'); K.banner(['🎥 Atrás do avião', '🧒 Visto pelo menino', '👨‍✈️ Dentro do avião', '🖐️ Arrasta o dedo no céu!'][vista], 1200); }
    if (K.tocou('gente')) transforma(GENTE[(GENTE.indexOf(piloto) + 1) % GENTE.length]);
    for (const b of bichos()) if (b.salto) b.salto = Math.max(0, b.salto - dt * 1.4);
    if (K.tocou('fumo')) { fumo = !fumo; K.sfx('melt'); }
    if (K.tocou('pirueta') && !noChao && !pir) { pir = { t: 0, loop: Math.random() < 0.5 }; K.sfx('whee'); K.diz('Pirueta!'); }
    if (K.tocou('larga')) {
      if (noChao) K.banner('📦 Só a voar!', 1000);
      else { caixas.push({ x: p.x, y: p.y - 1, z: p.z, vx: Math.sin(p.yaw) * p.v * 0.45, vz: Math.cos(p.yaw) * p.v * 0.45, t: 0 }); K.sfx('pop'); if (caixas.length > 12) caixas.shift(); }
    }

    // o comando: alavanca do motor e joystick
    const av = AVIOES[qual], e = K.eixo('volante'), d = K.dedo('motor');
    if (d) { const alv = clamp((d.b.y + d.b.r * 0.7 - d.y) / (d.b.r * 1.4), 0, 1); if (Math.floor(alv * 8) !== Math.floor(pot * 8)) G.audio.tick && G.audio.tick(alv); pot = alv; }
    if (K.segura('mais') || G.input.isHeld('gas')) pot = clamp(pot + dt * 0.7, 0, 1);
    if (K.segura('menos') || G.input.isHeld('desliza')) pot = clamp(pot - dt * 0.7, 0, 1);
    pot = clamp(pot - K.padEixo(3) * dt * 0.8, 0, 1);
    if (noChao && !K.dedo('volante') && G.input.isHeld('up')) pot = clamp(pot + dt * 0.6, 0, 1);
    if (G.audio.engineSet) G.audio.engineSet(pot * 0.8);

    let gira = e.x, sobe = -e.y; foguetoes(dt); picado(dt); if (p.turbo > 0 && Math.abs(e.y) < 0.2) sobe = 1;
    if (dano && !noChao) { gira = clamp(gira + Math.sin(tempo * 5) * 0.28, -1, 1); if ((fumT -= dt) < 0) { fumT = 0.12; const q = roda([0, 0.4, 0.6], p); rasto.push({ x: q[0], y: q[1], z: q[2], t: 3, cor: '#4b5563' }); } }
    if (faltam.length && !noChao) gira = clamp(gira * 0.8 + (falta('asaD') - falta('asaE')) * 0.35 + falta('cauda') * Math.sin(tempo * 2.3) * 0.4, -1, 1);
    const longe = Math.hypot(p.x, p.z); sinal = clamp(Math.ceil((ALCANCE + 60 - longe) / 80), 0, 5);
    if (longe > ALCANCE) {   // o sinal está fraco: o avião volta sozinho
      const w = Math.atan2(-p.x, -p.z), dif = ((w - p.yaw + Math.PI * 5) % TAU) - Math.PI; gira = clamp(dif * 2, -1, 1);
      if (avisoT <= 0) { avisoT = 6; K.banner('📡 Muito longe! O avião volta', 1800); K.diz('Está muito longe! O avião volta para nós.'); }
    }
    if (p.pic > 0) p.v += (108.1 - p.v) * Math.min(1, dt * 3.6); else if (p.turbo > 0) p.v += (125 - p.v) * dt * 1.6; else p.v += (av.vmax * (falta('nariz') ? 0.72 : 1) * pot - p.v) * dt * (noChao ? 0.55 : 0.8);
    p.yaw += gira * av.vira * dt * (noChao ? clamp(p.v / 12, 0, 0.7) : 1);
    p.roll = lerp(p.roll, noChao ? 0 : gira * 0.85, Math.min(1, dt * 4)); moveRodas(dt); atualizaEstrelas(dt);
    if (noChao) {
      p.pitch = lerp(p.pitch, 0, Math.min(1, dt * 5)); p.y = CHAO;
      if (p.v > 15 && sobe > 0.25) { noChao = false; p.vy = 4; p.pitch = 0.2; K.sfx('whoosh'); K.diz('Está a voar!'); }
      else if (p.v > av.vmax * 0.6 && mis === 0 && avisoT <= 0) { avisoT = 4; K.banner('⬆️ Agora joystick para cima!', 1800); K.diz('Agora empurra o joystick para cima!', true); }
    } else {
      p.pitch = p.sai > 0 ? lerp(p.pitch, 0.22, Math.min(1, dt * 9)) : p.pic > 0 ? lerp(p.pitch, Math.abs(e.y) > 0.25 ? sobe * 0.95 : p.y > 70 || p.pitch < -0.4 ? -0.95 : 0, Math.min(1, dt * 4)) : lerp(p.pitch, sobe * (p.turbo > 0 ? 1.05 : falcao() ? 0.72 : 0.55), Math.min(1, dt * 3));
      p.vy = Math.sin(p.pitch) * Math.max(p.v, 6) - (p.v < 13 ? (13 - p.v) * 0.45 : 0) - asasQueFaltam() * 1.3;
      p.vy *= 1 + clamp((p.y - 60) / 160, 0, p.vy < 0 ? 1.4 + Math.max(0, p.y - 500) / 350 : 1.4);      // lá no alto sobe e desce mais depressa
      p.y += p.vy * dt; if (p.pic > 0 || p.sai > 0) { saltoCd = Math.max(saltoCd, 0.2); if (p.y < 9) { p.y = 9; p.vy = Math.max(1, p.vy); p.pitch = Math.max(0, p.pitch); } }
      if (p.y > teto()) { p.y = teto(); p.pitch = Math.min(0, p.pitch); }
      const ms = cometa() ? MARCAS_COMETA : MARCAS;
      if (marca < ms.length && p.y > ms[marca][0]) { K.banner(ms[marca][1], 1800); K.diz(ms[marca][2], true); K.sfx('star'); marca++; } else if (p.y < 40) marca = 0;
      if (p.y <= CHAO) {
        p.y = CHAO;
        const molha = noLago(p.x, p.z);
        if (molha && av.tipo !== 'hidro') { dano = 1; pancada('Chap! Só o hidroavião sabe pousar na água.'); K.acaba(); return; }
        else if (p.vy < -9 && saltoCd <= 0) { p.y = CHAO + 0.3; p.pitch = 0.4; saltoCd = 0.7; K.sfx('boing'); if (pancada('Boing! Aterraste com muita força.')) { K.acaba(); return; } }
        else { noChao = true; K.sfx(molha ? 'splash' : 'kick'); }
      }
    }
    p.x += Math.sin(p.yaw) * Math.cos(p.pitch) * p.v * dt; p.z += Math.cos(p.yaw) * Math.cos(p.pitch) * p.v * dt;
    camW += (((p.yaw - camW + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, dt * 3.2);

    // árvores e casas: o avião leva uma pancada e salta por cima
    if (saltoCd <= 0) {
      const toca = arvores().find(function (a) { return p.y < a.h && Math.hypot(a.x - p.x, a.z - p.z) < 2.6; }) || casas().find(function (h) { return p.y < 11 && Math.abs(h.x - p.x) < 7 && Math.abs(h.z - p.z) < 7; });
      if (toca) { saltoCd = 1; noChao = false; p.y = Math.max(p.y, toca.h || 11) + 0.6; p.pitch = 0.4; p.v = Math.max(16, p.v * 0.8); pot = Math.max(pot, 0.5); K.sfx('boing'); K.explode(cam.cx, cam.cy, 14, ['#52b788', '#95d5b2', '#2d6a4f'], 220); if (pancada(toca.teto ? 'Bateste numa casa!' : 'Bateste numa árvore!')) { K.acaba(); return; } }
    }
    vigiaGiga();
    if (pir) { pir.t += dt / (pir.loop ? 1.3 : 0.9); if (pir.t >= 1) { pir = null; G.addStars(1); } }
    if (fumo && !noChao && (fumoT -= dt) < 0) { fumoT = 0.07; const q = roda([0, 0, -3], p); rasto.push({ x: q[0], y: q[1], z: q[2], t: 0, cor: K.CONF[Math.floor(tempo * 2) % 6] }); }
    if (MISSOES[mis].id === 'drones') moveDrones();
    if ((K.segura('fogo') || K.tocou('fogo') || K.tecla('x')) && tiroCd <= 0) { if (noChao) { if (avisoT <= 0) { avisoT = 2; K.banner('🔥 Só a voar!', 1000); } } else dispara(); }
    atualizaFogo(dt);
    for (const r of rasto) r.t += dt; rasto = rasto.filter(function (r) { return r.t < 7; });

    // encomendas a cair de paraquedas
    for (const b of caixas) {
      if (b.chao) continue;
      b.t += dt; b.y -= (b.t < 0.4 ? 9 : 7) * dt; b.vx *= 1 - dt * 0.7; b.vz *= 1 - dt * 0.7; b.x += b.vx * dt; b.z += b.vz * dt;
      if (b.y <= 0.8) {
        b.y = 0.8; b.chao = true; const a = MISSOES[mis].id === 'cartas' && alvos.find(function (q) { return !q.ok && Math.hypot(q.x - b.x, q.z - b.z) < q.r + 4; });
        if (a) { K.sfx('star'); K.diz('Obrigado pela encomenda!'); acerta(a, '📦 Entregue!'); } else K.sfx('kick');
      }
    }

    const id = MISSOES[mis].id;
    if (id === 'descola') { if (p.y > 12) missaoFeita(); }
    else if (id === 'argolas') { const a = alvo(); if (a && Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) < a.r) { K.sfx('star'); K.explode(cam.cx, cam.cy, 18); acerta(a, '⭕ ' + (feitos + 1) + ' de 8!'); } }
    else if (id === 'baloes') { for (const a of alvos) if (!a.ok && Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) < 5.5) { K.sfx('balao'); K.explode(cam.cx, cam.cy, 22, [a.cor, '#fff']); acerta(a, '🎈 ' + (feitos + 1) + ' de 10!'); break; } }
    else if (id === 'aterra' && noChao && naPista(p.x, p.z)) { pot = Math.max(0, pot - dt * 0.35); p.v = Math.max(0, p.v - dt * 7); if (p.v < 2.5) missaoFeita(); }
    K.acaba();
  };

  /* ---------- desenhar o mundo ---------- */
  function poeCamara(W, H, t) {
    const q = Math.min(W * 1.25, H * 0.95); cam.cx = W / 2; cam.cy = H * 0.5; cam.f = q;
    if (fase === 'caca') { cam.x = cc.x - Math.sin(camW) * 9; cam.z = cc.z - Math.cos(camW) * 9; cam.y = 4.4 + cc.y; cam.w = camW; cam.a = -0.2; }
    else if (vista === 1) {
      cam.x = MENINO.x - 3; cam.y = 3; cam.z = MENINO.z - 4; const dx = p.x - cam.x, dy = p.y - cam.y, dz = p.z - cam.z, d = Math.hypot(dx, dz);
      cam.w = Math.atan2(dx, dz); cam.a = clamp(Math.atan2(dy, d), -0.1, 1.2); cam.f = q * clamp(d / 45, 1, 14);
    } else if (vista === 3) {
      const w = camW + orbita.w, h = Math.cos(orbita.e) * 12.5; cam.x = p.x - Math.sin(w) * h; cam.z = p.z - Math.cos(w) * h; cam.y = Math.max(0.7, p.y + Math.sin(orbita.e) * 12.5);
      cam.w = w; cam.a = Math.atan2(p.y - cam.y, h); cam.cy = H * 0.43;
    } else if (vista === 2) { cam.x = p.x + Math.sin(p.yaw) * 2; cam.y = p.y + 0.8; cam.z = p.z + Math.cos(p.yaw) * 2; cam.w = p.yaw; cam.a = p.pitch; cam.cy = H * 0.42; }
    else { cam.x = p.x - Math.sin(camW) * 11; cam.z = p.z - Math.cos(camW) * 11; cam.y = p.y + 3.2 - p.pitch * 2.5; cam.w = camW; cam.a = -0.13 + p.pitch * 0.35 - 0.24 * clamp((p.y - 60) / 140, 0, 1) * clamp((470 - p.y) / 200, 0, 1); }
  }
  function mundo(c, W, H, t) {
    const hor = cam.cy + Math.tan(cam.a) * cam.f, m = Math.max(W, H);
    const g = c.createLinearGradient(0, hor - H, 0, hor);
    const ceu = clamp((cam.y - 90) / 380, 0, 1), esp = clamp((cam.y - 500) / 600, 0, 1);
    g.addColorStop(0, mistura([47, 143, 232], [10, 14, 60], ceu)); g.addColorStop(1, esp ? mistura([96, 165, 230], [16, 20, 70], esp) : mistura([205, 239, 255], [96, 165, 230], ceu)); c.fillStyle = g; c.fillRect(-m, -m, W + 2 * m, H + 2 * m);
    // sol e montanhas no horizonte, conforme para onde se olha
    const ang = function (a) { return ((a - cam.w + Math.PI * 7) % TAU) - Math.PI; };
    if (ceu > 0.08) {      // "tão alto já se viam estrelas": aparecem cedo, piscam, e às vezes passa uma cadente
      const forca = clamp((ceu - 0.08) * 2.6, 0, 1);
      for (let i = 0; i < 320; i++) {
        const a = ang(i * 2.399); if (Math.abs(a) > 1.2) continue; const x = cam.cx + Math.tan(a) * cam.f, y = hor - cam.f * (0.12 + (i * 0.37 % 1) * 0.95), pisca = 0.55 + 0.45 * Math.sin(t * (2 + i % 3) + i);
        c.globalAlpha = forca * pisca; if (i % 5 === 0) G.gfx.star(c, x, y, 5 + (i % 4) * 1.6, i % 2 ? '#ffe566' : '#ffd60a', i); else K.circ(c, x, y, 1.6 + (i % 3) * 0.8, '#ffeb85');
      }
      const n = Math.floor(t / 3.5), u = (t / 3.5 - n) * 3.5; if (u < 0.9) { const x = W * (0.15 + (n * 0.37 % 1) * 0.6) + u * W * 0.3, y = H * (0.06 + (n * 0.61 % 1) * 0.16) + u * H * 0.12, g2 = c.createLinearGradient(x, y, x - W * 0.16, y - H * 0.064); g2.addColorStop(0, '#fff'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = forca * Math.sin(u / 0.9 * Math.PI); c.strokeStyle = g2; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - W * 0.16, y - H * 0.064); c.stroke(); G.gfx.star(c, x, y, 9, '#fff3b0', t * 4); }
      c.globalAlpha = 1;
    }
    if (ceu > 0.3) {      // a Lua anda sempre por ali e cresce à medida que se sobe
      const r = cam.f * (0.05 + 0.15 * clamp((cam.y - 300) / 1200, 0, 1)), x = cam.cx - Math.sin(ang(2.2)) * cam.f * 0.2, y = hor - cam.f * 0.36; c.globalAlpha = clamp((ceu - 0.3) * 2, 0, 1);
      K.circ(c, x, y, r * 1.35, 'rgba(255,250,220,.13)'); K.circ(c, x, y, r, '#f3efdc'); [[-0.35, -0.3, 0.22], [0.3, 0.1, 0.27], [-0.2, 0.42, 0.16], [0.35, -0.5, 0.12], [-0.62, 0.12, 0.12]].forEach(function (q) { K.circ(c, x + q[0] * r, y + q[1] * r, q[2] * r, '#d8d2b8'); }); c.globalAlpha = 1;
    }
    c.globalAlpha = clamp(1 - esp * 2.5, 0, 1);
    const s = ang(0.9); if (Math.abs(s) < 1.2) G.gfx.sun(c, cam.cx + Math.tan(s) * cam.f, hor - cam.f * 0.34, cam.f * 0.045, t);
    for (let i = 0; i < 26; i++) {
      const a = ang(i / 26 * TAU); if (Math.abs(a) > 1.25) continue;
      const x = cam.cx + Math.tan(a) * cam.f, h = cam.f * (0.045 + 0.06 * Math.abs(Math.sin(i * 2.3))), w = cam.f * 0.24;
      K.poli(c, [[x - w, hor + 2], [x - w * 0.2, hor - h], [x + w * 0.15, hor - h * 0.86], [x + w, hor + 2]], i % 2 ? '#7fa8c9' : '#93bdd6');
    }
    c.globalAlpha = 1;
    if (bosque) for (let i = 0; i < 110; i++) {      // a orla do bosque, ao longe
      const a = ang(i / 110 * TAU); if (Math.abs(a) > 1.25) continue; const x = cam.cx + Math.tan(a) * cam.f, h = cam.f * (0.022 + 0.018 * Math.abs(Math.sin(i * 5.1))), w = cam.f * 0.045;
      K.poli(c, [[x - w, hor + 2], [x, hor - h], [x + w, hor + 2]], i % 2 ? '#3f7f58' : '#4b8e63');
    }
    c.globalAlpha = 1;
    if (!esp) { c.fillStyle = bosque ? '#559f5b' : '#6cc070'; c.fillRect(-m, hor, W + 2 * m, H + 2 * m); }
    else {      // do espaço, a Terra é redonda e azul
      const R = m * (0.95 + 7 * Math.pow(1 - esp, 3)), y = hor + R; c.save(); K.circ(c, cam.cx, y, R + m * 0.018, 'rgba(150,215,255,.45)'); c.beginPath(); c.arc(cam.cx, y, R, 0, TAU); c.clip();
      c.fillStyle = mistura(bosque ? [85, 159, 91] : [108, 192, 112], [47, 124, 200], esp); c.fillRect(-m, hor - 4, W + 2 * m, H + 3 * m); c.globalAlpha = esp;
      for (let i = 0; i < 15; i++) { const a = ang(i * 1.7), x = cam.cx + Math.sin(a) * m * 0.7, yy = hor + m * (0.07 + (i * 0.29 % 1) * 0.5); if (Math.cos(a) < 0) continue; c.fillStyle = i % 3 ? '#5fb56b' : 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x, yy, m * (i % 3 ? 0.13 : 0.1), m * (i % 3 ? 0.045 : 0.014), 0.2 * Math.sin(i), 0, TAU); c.fill(); }
      c.restore();
    }
    const nitido = clamp(1 - esp * 2.2, 0, 1); if (!nitido) return; c.globalAlpha = nitido;
    if (cam.y > 60) {      // visto de cima, o chão é uma manta de campos
      c.globalAlpha = clamp((cam.y - 60) / 80, 0, 1) * nitido; const L = 150, n = 9;
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const a = Math.floor(cam.x / L) + i, b = Math.floor(cam.z / L) + j, h = Math.abs(Math.sin(a * 27.1 + b * 61.7) * 9143) % 1; if (h > 0.72) continue;
        if (a >= -2 && a <= 1 && b >= -2 && b <= 1) continue;      // aqui já está a terra a sério
        chaoRet(c, a * L + 8, b * L + 8, a * L + L - 8 - h * 40, b * L + L - 8, (bosque ? ['#4a8f52', '#3f8049', '#5fae62', '#377a45', '#4f9a55', '#6bb567'] : ['#8bcf62', '#58ab63', '#d9c95a', '#b7d968', '#4f9f5a', '#e0b95c'])[Math.floor(h * 8.3) % 6]);
      }
      c.globalAlpha = nitido;
    }
    // campos às cores, estrada, lago e pista
    if (!bosque) [[-260, 60, -190, 140, '#d9c95a'], [70, 40, 150, 120, '#8bcf62'], [-240, -220, -170, -140, '#b7d968'], [20, 250, 130, 330, '#d9c95a'], [-90, -300, 30, -250, '#58ab63']].forEach(function (q) { chaoRet(c, q[0], q[1], q[2], q[3], q[4]); });
    if (!bosque) { chaoRet(c, -380, 26, -20, 33, '#a3a9b5'); chaoRet(c, 20, 26, 380, 33, '#a3a9b5'); }
    const lg = [], lb = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; lg.push([LAGO.x + Math.sin(a) * LAGO.r, 0, LAGO.z + Math.cos(a) * LAGO.r]); lb.push([LAGO.x + Math.sin(a) * (LAGO.r + 6), 0, LAGO.z + Math.cos(a) * (LAGO.r + 6)]); }
    plano(c, lb, '#f0dfa0'); plano(c, lg, '#4aa8e0');
    if (bosque) chaoRet(c, -15, -128, 15, 128, '#7fbf6a'); chaoRet(c, -12, -125, 12, 125, bosque ? '#a98457' : '#5b6472'); chaoRet(c, -11.4, -125, -10.8, 125, '#fff'); chaoRet(c, 10.8, -125, 11.4, 125, '#fff');
    for (let z = -110; z < 115; z += 16) chaoRet(c, -0.6, z, 0.6, z + 8, '#fff');
    for (let i = -4; i <= 4; i++) { chaoRet(c, i * 2.3 - 0.7, -123, i * 2.3 + 0.7, -115, '#fff'); chaoRet(c, i * 2.3 - 0.7, 115, i * 2.3 + 0.7, 123, '#fff'); }
    if (fase !== 'escolha' && MISSOES[mis].id === 'cartas') for (const a of alvos) if (!a.ok) [[1, '#fff'], [0.72, '#e63946'], [0.42, '#fff'], [0.18, '#e63946']].forEach(function (q) {
      const o = []; for (let i = 0; i < 18; i++) { const w = i / 18 * TAU; o.push([a.x + Math.sin(w) * a.r * q[0], 0, a.z + Math.cos(w) * a.r * q[0]]); } plano(c, o, q[1]);
    });
    // tufos de relva: é o que dá a sensação de velocidade
    const gx = Math.floor(cam.x / 60), gz = Math.floor(cam.z / 60);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const r of RELVA) {
      const x = (gx + i) * 60 + r[0], z = (gz + j) * 60 + r[1]; if (naPista(x, z) || noLago(x, z)) continue;
      const q = ponto(x, 0, z); if (!q || q.z > 130) continue;
      c.fillStyle = bosque && r[2] < 0.05 ? '#e63946' : r[2] < 0.08 ? '#fff3b0' : (r[2] < 0.5 ? '#54a85b' : '#8bd58a'); const l = Math.min(7, q.k * 0.3); c.fillRect(q.x - l / 2, q.y - l, l, l);
    }
    c.globalAlpha = 1;
  }
  function coisas(c, t) {
    const l = [];
    const mete = function (x, y, z, f, max) { const q = ponto(x, y, z); if (q && q.z < (max || 420)) l.push({ z: q.z, f: function () { f(q); } }); };
    for (const a of arvores()) mete(a.x, 0, a.z, function (q) {
      const h = a.h * q.k; if (q.x < -h || q.x > G.W + h || q.y - h > G.H || q.y < 0) return;
      if (h < 26) {      // ao longe basta o feitio
        if (a.pin) { c.fillStyle = a.k < 0.5 ? '#26784a' : '#2f8f57'; c.beginPath(); c.moveTo(q.x - h * 0.3, q.y - h * 0.1); c.lineTo(q.x, q.y - h); c.lineTo(q.x + h * 0.3, q.y - h * 0.1); c.fill(); }
        else { c.fillStyle = '#7a5230'; c.fillRect(q.x - h * 0.05, q.y - h * 0.4, h * 0.1, h * 0.4); K.circ(c, q.x, q.y - h * 0.62, h * 0.33, a.k < 0.5 ? '#3a9d4e' : '#4caf5e'); }
        return;
      }
      c.fillStyle = '#7a5230'; c.fillRect(q.x - h * 0.05, q.y - h * 0.4, h * 0.1, h * 0.4);
      if (a.pin) { for (let i = 0; i < 3; i++) K.poli(c, [[q.x - h * (0.32 - i * 0.07), q.y - h * (0.22 + i * 0.22)], [q.x, q.y - h * (0.62 + i * 0.19)], [q.x + h * (0.32 - i * 0.07), q.y - h * (0.22 + i * 0.22)]], i % 2 ? '#2f8f57' : '#26784a'); }
      else { K.circ(c, q.x, q.y - h * 0.62, h * 0.33, '#3a9d4e'); K.circ(c, q.x - h * 0.1, q.y - h * 0.72, h * 0.2, '#57b963'); if (a.k < 0.3) for (let i = 0; i < 4; i++) K.circ(c, q.x + Math.cos(i * 2) * h * 0.18, q.y - h * 0.6 + Math.sin(i * 2) * h * 0.18, h * 0.035, '#e63946'); }
    }, 330);
    for (const h of casas()) mete(h.x, 0, h.z, function (q) {
      const s = q.k * 10; K.caixa(c, q.x - s * 0.6, q.y - s * 0.62, s * 1.2, s * 0.62, 2, h.cor, 'rgba(0,0,0,.2)', 1);
      K.poli(c, [[q.x - s * 0.72, q.y - s * 0.6], [q.x, q.y - s * 1.1], [q.x + s * 0.72, q.y - s * 0.6]], h.teto);
      c.fillStyle = '#7a4b2a'; c.fillRect(q.x - s * 0.1, q.y - s * 0.34, s * 0.2, s * 0.34); c.fillStyle = '#bfe9ff'; c.fillRect(q.x - s * 0.45, q.y - s * 0.44, s * 0.22, s * 0.2); c.fillRect(q.x + s * 0.23, q.y - s * 0.44, s * 0.22, s * 0.2);
    });
    mete(34, 0, -34, function (q) {   // o hangar
      const s = q.k * 9;
      if (bosque) { K.caixa(c, q.x - s, q.y - s, s * 2, s, 2, '#8a5a34'); c.strokeStyle = '#6b4226'; c.lineWidth = Math.max(1, s * 0.05); for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(q.x - s, q.y - s * i / 5); c.lineTo(q.x + s, q.y - s * i / 5); c.stroke(); } K.poli(c, [[q.x - s * 1.25, q.y - s * 0.95], [q.x, q.y - s * 1.75], [q.x + s * 1.25, q.y - s * 0.95]], '#4f7942'); K.caixa(c, q.x - s * 0.6, q.y - s * 0.75, s * 1.2, s * 0.75, 2, '#3b2616'); return; }
      c.fillStyle = '#c8d3de'; c.beginPath(); c.arc(q.x, q.y - s * 0.4, s * 1.1, Math.PI, 0); c.lineTo(q.x + s * 1.1, q.y); c.lineTo(q.x - s * 1.1, q.y); c.closePath(); c.fill();
      K.caixa(c, q.x - s * 0.75, q.y - s * 0.85, s * 1.5, s * 0.85, 3, '#475569'); if (s > 14) K.letra(c, 'HANGAR', q.x, q.y - s * 1.05, s * 0.26);
    });
    if (vista !== 1 && !cometa()) mete(MENINO.x, 0, MENINO.z, function (q) { menino(c, q.x, q.y, q.k * 3.4, t); });
    {
      const mira = fase === 'voa' ? naMira() : null;
      if (mira) mete(mira.o.x, 0, mira.o.z, function (q) { const s = Math.max(16, q.k * 4); c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.setLineDash([8, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(q.x, q.y - s * 0.4, s * 0.85, 0, TAU); c.stroke(); c.setLineDash([]); });
      for (const b of BICHOS) { const o = ondeBicho(b); mete(o.x, 0, o.z, function (q) { const s = fase === 'caca' ? Math.max(q.k * (TAM[b.e] || 2.4), Math.min(9, q.k * 5)) : Math.max(q.k * 3.6, Math.min(12, q.k * 9)); selo(c, b.e, q.x, q.y - s * 0.45 - Math.abs(Math.sin(t * 4 + b.f)) * s * 0.12 - Math.sin((b.salto || 0) * Math.PI) * s * 1.6, Math.min(150, s)); if (b.laco) selo(c, '🎀', q.x, q.y - s * 1.02, Math.min(60, s * 0.42)); else if (b.foge > 0 && s > 10) K.letra(c, '!', q.x, q.y - s * 1.15, Math.min(34, s * 0.6), '#ffbe0b'); }, 260); }
      if (fase !== 'escolha' && MISSOES[mis].id === 'cartas') for (const a of alvos) if (a.bicho) mete(a.x, 0, a.z, function (q) { const s = Math.min(170, q.k * 6); if (s > 5) selo(c, a.bicho, q.x, q.y - s * 0.45 - Math.abs(Math.sin(t * (a.ok ? 7 : 3))) * s * 0.2, s); if (a.ok && s > 12) selo(c, '💚', q.x, q.y - s * 1.3, s * 0.4); });
    }
    if (bosque) { const v = olha([GIGA.x, cam.y, GIGA.z]); l.push({ z: v[2], f: function () { giga(c, t); } }); }
    for (const n of NUVENS) mete(n.x, n.y, n.z, function (q) { G.gfx.cloud(c, q.x, q.y, Math.min(260, n.s * q.k), clamp((q.z - 12) / 40, 0, 0.85)); }, 520);
    if (cam.y > 45) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {      // as nuvens altas andam sempre à volta do avião
      const a = Math.floor(cam.x / 130) + i, b = Math.floor(cam.z / 130) + j, h = Math.abs(Math.sin(a * 12.9 + b * 78.2) * 43758) % 1;
      mete(a * 130 + h * 110, 95 + h * 190, b * 130 + (h * 7 % 1) * 110, function (q) { G.gfx.cloud(c, q.x, q.y, Math.min(260, (16 + h * 14) * q.k), clamp((q.z - 14) / 40, 0, 0.85)); }, 300);
    }
    for (const r of rasto) mete(r.x, r.y, r.z, function (q) { c.globalAlpha = 0.5 * (1 - r.t / 7); K.circ(c, q.x, q.y, Math.min(90, q.k * (0.5 + r.t * 0.35)), r.cor); c.globalAlpha = 1; });
    for (const q of chamas) mete(q.x, q.y, q.z, function (e) { const k = q.t / q.vida; c.globalAlpha = (1 - k) * 0.85; K.circ(c, e.x, e.y, Math.min(70, Math.max(1.5, e.k * q.r * (0.5 + k))), k < 0.25 ? '#fff3b0' : k < 0.55 ? '#ffb703' : k < 0.8 ? '#ff5400' : '#6b7280'); c.globalAlpha = 1; });
    for (const e of estrelas) if (!e.ok) mete(e.x, e.y + Math.sin(t * 2 + e.f) * 0.7, e.z, function (q) { const r = Math.max(5, q.k * e.r); c.globalAlpha = 0.25 * clamp(e.t * 2, 0, 1); K.circ(c, q.x, q.y, r * (1.5 + 0.15 * Math.sin(t * 5 + e.f)), '#fff3b0'); c.globalAlpha = clamp(e.t * 2, 0, 1); G.gfx.star(c, q.x, q.y, r, e.cor, Math.sin(t + e.f) * 0.4); c.globalAlpha = 1; });
    for (const e of cacos) mete(e.x, e.y, e.z, function (q) { c.globalAlpha = 1 - e.t / 1.4; G.gfx.star(c, q.x, q.y, Math.max(3, q.k * e.r), e.cor, e.t * 9); c.globalAlpha = 1; });
    for (const q of tiros) mete(q.x, q.y, q.z, function (e) { if (q.magia) { G.gfx.star(c, e.x, e.y, clamp(e.k * 1.1, 7, 34), '#ffd166', t * 12); return; } const r = clamp(e.k * 0.9, 3, 34); c.globalAlpha = 0.45; K.circ(c, e.x, e.y, r * 1.7, '#ff5400'); c.globalAlpha = 1; K.circ(c, e.x, e.y, r, '#ff9f1c'); K.circ(c, e.x, e.y, r * 0.55, '#fff3b0'); });
    for (const b of caixas) mete(b.x, b.y, b.z, function (q) {
      const s = q.k * 1.3; if (!b.chao && b.t > 0.4) { c.fillStyle = '#ff70a6'; c.beginPath(); c.arc(q.x, q.y - s * 2, s * 1.3, Math.PI, 0); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x - s * 1.3, q.y - s * 2); c.lineTo(q.x, q.y - s * 0.5); c.lineTo(q.x + s * 1.3, q.y - s * 2); c.stroke(); }
      K.caixa(c, q.x - s / 2, q.y - s / 2, s, s, 2, '#c68642', '#8d5524', 1);
    });
    const id = MISSOES[mis].id;
    if (fase !== 'escolha') {
      const seg = alvo();
      if (id === 'argolas') for (const a of alvos) if (!a.ok) mete(a.x, a.y, a.z, function (q) {
        const o = []; for (let i = 0; i <= 26; i++) { const w = i / 26 * TAU, e = ponto(a.x + Math.cos(a.w) * Math.cos(w) * a.r, a.y + Math.sin(w) * a.r, a.z - Math.sin(a.w) * Math.cos(w) * a.r); if (!e) return; o.push(e); }
        const forte = a === seg; c.lineCap = 'round';
        [[1.5, '#fff'], [1.0, forte ? '#ffbe0b' : '#8ecae6']].forEach(function (z) { c.strokeStyle = z[1]; c.lineWidth = Math.max(2, q.k * z[0] * (forte ? 1 + 0.15 * Math.sin(t * 7) : 0.7)); c.beginPath(); o.forEach(function (e, i) { if (i) c.lineTo(e.x, e.y); else c.moveTo(e.x, e.y); }); c.stroke(); });
      });
      if (id === 'drones') for (const a of alvos) if (!a.ok) mete(a.x, a.y, a.z, function (q) {
        const r = Math.max(6, q.k * 2.4); c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(t * 2 + a.f) * 0.15); c.strokeStyle = '#334155'; c.lineWidth = Math.max(2, r * 0.16); c.beginPath(); c.moveTo(-r * 1.3, -r * 0.45); c.lineTo(r * 1.3, -r * 0.45); c.stroke();
        [-1.3, 1.3].forEach(function (x) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x * r, -r * 0.62, r * (0.35 + 0.3 * Math.abs(Math.sin(t * 30))), r * 0.12, 0, 0, TAU); c.fill(); });
        K.caixa(c, -r * 0.75, -r * 0.6, r * 1.5, r * 1.15, r * 0.35, '#7c3aed', '#fff', 1.5); K.circ(c, 0, 0, r * 0.36, '#fff'); K.circ(c, 0, 0, r * 0.18, Math.sin(t * 9 + a.f) > 0 ? '#ff3b30' : '#7f1d1d'); c.restore();
        if (a === seg) { c.strokeStyle = '#ffbe0b'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, r * 1.9 + Math.sin(t * 7) * 3, 0, TAU); c.stroke(); }
      });
      if (id === 'baloes') for (const a of alvos) if (!a.ok) mete(a.x, a.y + Math.sin(t * 1.5 + a.x) * 0.8, a.z, function (q) {
        const r = Math.max(4, q.k * 2.6); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x, q.y + r); c.quadraticCurveTo(q.x + r * 0.4, q.y + r * 1.7, q.x, q.y + r * 2.3); c.stroke();
        c.fillStyle = a.cor; c.beginPath(); c.ellipse(q.x, q.y, r * 0.88, r, 0, 0, TAU); c.fill(); K.circ(c, q.x - r * 0.3, q.y - r * 0.35, r * 0.2, 'rgba(255,255,255,.6)');
      });
    }
    if (fase === 'partido') {
      l.push({ z: olha([p.x, p.y, p.z])[2], f: function () { c.globalAlpha = agua ? clamp(1 - aguaT * 0.7, 0, 1) : 1; desenhaAviao(c, qual, p, t, 0, ['corpo']); c.globalAlpha = 1; } });
      pecas.forEach(function (q) { l.push({ z: olha([q.x, q.y, q.z])[2], f: function () { desenhaAviao(c, qual, q, t, 0, [q.g], q.g); } }); });
      if (!agua) for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i / 5) % 1; mete(p.x, p.y + k * 6, p.z, function (q) { c.globalAlpha = (1 - k) * 0.5; K.circ(c, q.x + Math.sin(i * 3 + t) * q.k * 0.4, q.y, q.k * (0.5 + k), '#4b5563'); c.globalAlpha = 1; }); }
    } else if (fase === 'caca') { const q = ponto(cc.x, 0, cc.z); if (q) l.push({ z: q.z, f: function () { cacador(c, q, t); } });
    } else if (vista !== 2) {
      const o = Object.assign({}, p);
      if (pir) { if (pir.loop) { o.pitch += pir.t * TAU; o.y += (1 - Math.cos(pir.t * TAU)) * 2.4; } else o.roll += pir.t * TAU; }
      const chao = ponto(p.x, 0.02, p.z);
      if (chao) l.push({ z: chao.z + 3, f: function () { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(chao.x, chao.y, Math.min(200, chao.k * 2.6), Math.min(60, chao.k * 0.7), 0, 0, TAU); c.fill(); } });
      const v = olha([p.x, p.y, p.z]); l.push({ z: v[2], f: function () { desenhaAviao(c, qual, o, t, pot, faltam.length ? ['corpo'].concat(PECAS.filter(function (g) { return faltam.indexOf(g) < 0; })) : null); } });
    }
    l.sort(function (a, b) { return b.z - a.z; }); for (const q of l) q.f();
  }
  // o Isaac no campo, de costas para nada: com o comando na mão
  function menino(c, x, y, h, t) {
    c.save(); c.translate(x, y); c.scale(h / 100, h / 100);
    c.fillStyle = '#1d3557'; c.fillRect(-15, -34, 12, 30); c.fillRect(3, -34, 12, 30); c.fillStyle = '#e63946'; c.fillRect(-18, -7, 16, 8); c.fillRect(2, -7, 16, 8);
    K.caixa(c, -19, -66, 38, 36, 9, '#ffbe0b'); K.circ(c, 0, -80, 17, '#f2c6a0');
    c.fillStyle = '#4a2c17'; c.beginPath(); c.arc(0, -84, 17, Math.PI, 0); c.fill(); K.circ(c, -6, -79, 2.4, '#222'); K.circ(c, 6, -79, 2.4, '#222');
    c.strokeStyle = '#7a2e1d'; c.lineWidth = 2; c.beginPath(); c.arc(0, -75, 6, 0.2, Math.PI - 0.2); c.stroke();
    K.caixa(c, -16, -56, 32, 17, 4, '#334155', '#fff', 1.5); K.circ(c, -8, -48, 4, '#e63946'); K.circ(c, 8, -48, 4, '#3a86ff');
    c.strokeStyle = '#cbd5e1'; c.beginPath(); c.moveTo(10, -56); c.lineTo(18, -86 + Math.sin(t * 6) * 2); c.stroke();
    c.restore();
  }

  /* ---------- o comando no ecrã ---------- */
  function comando(c, W, H, t, sa) {
    const deitado = W > H, r = deitado ? clamp(H * 0.16, 46, 76) : clamp(W * 0.145, 46, 84);
    const h = r * 2 + 34 + sa.b, y = H - h, cy = y + r + 18, lx = sa.l + r + 20, rx = W - sa.r - r - 20;
    if (fase === 'voa') { K.zona('ceu', 0, 0, W, y); if (deitado) K.zona('ceu', W * 0.3, 0, W * 0.4, H); }      // por baixo dos botões: arrastar roda a câmara
    if (!deitado) { K.caixa(c, 4, y, W - 8, h + 30, 30, '#334155', '#94a3b8', 4); K.caixa(c, 14, y + 8, W - 28, 10, 5, 'rgba(255,255,255,.1)'); }
    else [lx, rx].forEach(function (x) { K.caixa(c, x - r - 14, cy - r - 14, r * 2 + 28, h + 40, 28, 'rgba(51,65,85,.85)', '#94a3b8', 3); });
    // alavanca do motor
    K.botao(c, 'motor', lx, cy, r, '', { cor: '#1e293b', borda: '#cbd5e1' });
    const topo = cy - r * 0.7, baixo = cy + r * 0.7, py = lerp(baixo, topo, pot);
    K.caixa(c, lx - 9, topo - 6, 18, r * 1.4 + 12, 9, '#0f172a'); K.caixa(c, lx - 6, py, 12, baixo - py + 4, 6, pot > 0.7 ? '#ef4444' : '#22c55e');
    K.caixa(c, lx - r * 0.5, py - 12, r, 24, 10, '#ffbe0b', '#fff', 3);
    K.letra(c, '🔥', lx + r * 0.72, topo, 16); K.letra(c, 'MOTOR', lx, cy + r + 8, 13);
    if (mis === 0 && pot < 0.3) K.emoji(c, '👆', lx, topo - 26 + Math.sin(t * 6) * 6, 34);
    K.stick(c, 'volante', rx, cy, r, AVIOES[qual].cor === '#f1f5f9' ? '#2a9d8f' : AVIOES[qual].cor);
    // botões do meio
    const bs = [['pirueta', '🔄'], ['larga', '📦'], ['fumo', '💨'], ['vista', '🎥'], ['trocar', '✈️'], ['gente', GENTE[(GENTE.indexOf(piloto) + 1) % GENTE.length]]];
    if (deitado) {
      const br = 23; bs.forEach(function (q, i) { K.botao(c, q[0], W / 2 + (i - 2.5) * 52, H - sa.b - 32, br, q[1], { brilha: q[0] === 'larga' && MISSOES[mis].id === 'cartas', cor: q[0] === 'fumo' && fumo ? '#ffd166' : null }); });
    } else {
      const esp = rx - lx - 2 * r, br = Math.min(24, esp / 4.6);
      bs.forEach(function (q, i) { const l = i < 2 ? 0 : (i < 4 ? 1 : 2); K.botao(c, q[0], W / 2 + (i % 2 ? 1 : -1) * br * 1.15, cy - 6 + (l - 1) * br * 2.2, br, q[1], { brilha: q[0] === 'larga' && MISSOES[mis].id === 'cartas', cor: q[0] === 'fumo' && fumo ? '#ffd166' : null }); });
    }
    const rf = r * 0.62; K.botao(c, 'fogo', rx, (deitado ? cy - r - 22 : y - 12) - rf, rf, '🔥', { cor: '#ff7b00', apagado: noChao, brilha: !noChao && (MISSOES[mis].id === 'drones' || estrelas.length > 0 || !!naMira()) });
    if (aoPeDaCasa()) K.botao(c, 'entrar', lx + (cometa() || falcao() ? rf * 2.35 : 0), (deitado ? cy - r - 22 : y - 12) - rf, rf, '🏠', { cor: '#8a5a34', brilha: true });
    if (podeCacar()) K.botao(c, 'cacar', lx + (cometa() || falcao() ? rf * 2.35 : 0), (deitado ? cy - r - 22 : y - 12) - rf, rf, '🐾', { cor: '#2d6a4f', brilha: true });
    if (cometa()) K.botao(c, 'foguetoes', lx, (deitado ? cy - r - 22 : y - 12) - rf, rf, '🚀', { cor: '#8338ec', apagado: turboCd > 0, brilha: turboCd <= 0 });
    if (falcao()) K.botao(c, 'picado', lx, (deitado ? cy - r - 22 : y - 12) - rf, rf, '🦅', { cor: '#4f6d8f', apagado: noChao || p.picCd > 0, brilha: !noChao && p.picCd <= 0 && p.y > 70, nome: 'PICADO' });
    return deitado ? H : y;
  }
  function painel(c, W, H, t, sa) {
    const y = sa.t + 12, m = MISSOES[mis], tot = { argolas: 8, baloes: 10, drones: 8, cartas: 4 }[m.id];
    K.caixa(c, sa.l + 10, y, Math.min(W - 140, 210), 44, 14, 'rgba(15,23,42,.62)');
    K.emoji(c, m.ic, sa.l + 34, y + 23, 26); K.letra(c, tot ? feitos + ' / ' + tot : (m.id === 'aterra' ? 'ATERRAR' : 'DESCOLAR'), sa.l + 54, y + 23, 19, '#fff', 90, 'left');
    for (let i = 0; i < 5; i++) { c.fillStyle = i < sinal ? '#4ade80' : 'rgba(255,255,255,.25)'; c.fillRect(sa.l + 158 + i * 8, y + 32 - i * 5, 6, 5 + i * 5); }
    if (!noChao && fase === 'voa') K.letra(c, '⬆️ ' + Math.round(p.y) + ' m' + (p.pic > 0 ? '   💨 ' + Math.round(p.v * 3.6) + ' km/h' : partidas ? '   ⭐ ' + partidas : ''), sa.l + 14, y + 110, 16, '#fff', 170, 'left');
    if (tacas) K.letra(c, '🏆 ' + tacas, sa.l + 40, y + 62, 18);
    // seta para o próximo alvo
    const a = m.id === 'descola' ? null : alvo();
    if (a) {
      const w = Math.atan2(a.x - p.x, a.z - p.z) - cam.w, d = Math.round(Math.hypot(a.x - p.x, a.z - p.z)), ay = y + (W > H ? 40 : 118);
      c.save(); c.translate(W / 2, ay); c.rotate(w); K.poli(c, [[0, -26], [19, 14], [0, 5], [-19, 14]], '#ffbe0b', '#fff', 3); c.restore();
      const dy = a.y - p.y; K.letra(c, d + ' m' + (a.y && dy > 5 ? '  ⬆️' : a.y && dy < -5 ? '  ⬇️' : ''), W / 2, ay + 32, 16);
    }
  }

  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha();
    if (fase === 'escolha') return escolha(c, W, H, t, sa);
    if (fase === 'casa') return casaDentro(c, W, H, t, sa);
    if (fase === 'arranja' || fase === 'loja') return oficina(c, W, H, t, sa);
    if (fase === 'partido' && agua && aguaT > 1.4) { fundo(c, W, H, t); estragado(c, W, H, sa); return; }
    poeCamara(W, W > H ? H : H * 0.8, t);
    c.save(); if (fase !== 'caca' && vista !== 1 && vista !== 3) { c.translate(cam.cx, cam.cy); c.rotate(-p.roll * (vista === 2 ? 0.45 : 0.28)); c.translate(-cam.cx, -cam.cy); }
    mundo(c, W, H, t); coisas(c, t); c.restore();
    if (fase === 'caca') { K.pinta(c); painelCaca(c, W, H, t, sa); return; }
    if (vista === 2) {   // a cabine
      const av = AVIOES[qual], y = H * (W > H ? 0.74 : 0.62); c.strokeStyle = av.cor; c.lineWidth = 16; c.beginPath(); c.moveTo(-10, y); c.quadraticCurveTo(W * 0.08, 0, W * 0.3, -20); c.moveTo(W + 10, y); c.quadraticCurveTo(W * 0.92, 0, W * 0.7, -20); c.stroke();
      K.poli(c, [[-5, y + 20], [W * 0.25, y], [W * 0.75, y], [W + 5, y + 20], [W + 5, H + 5], [-5, H + 5]], K.tom(av.cor, 0.75));
      [['🧭', 0.36], ['⛽', 0.5], ['🌡️', 0.64]].forEach(function (q) { K.circ(c, W * q[1], y + 30, 20, '#0f172a', '#cbd5e1', 3); K.emoji(c, q[0], W * q[1], y + 31, 20); });
      if (fase === 'voa') cabine(c, W, H, y);
    }
    if (fase === 'partido') { estragado(c, W, H, sa); return; }
    K.pinta(c); comando(c, W, H, t, sa); painel(c, W, H, t, sa);
    if (dano && fase === 'voa') { const y = sa.t + (tacas ? 96 : 78); K.letra(c, asasQueFaltam() === 2 ? '😮 SEM ASAS' : asasQueFaltam() ? '😮 UMA ASA' : faltam.length === 2 ? '😮 SÓ ASAS' : falta('nariz') ? '😮 SEM FRENTE' : falta('cauda') ? '😮 SEM CAUDA' : '💨 AMOLGADO', sa.l + 14, y + 10, 15, '#ffb4a2', 130, 'left'); if (noChao && p.v < 6) K.botao(c, 'conserta', sa.l + 44, y + 54, 28, '🔧', { brilha: true }); }
    if (fase === 'festa') {
      c.fillStyle = 'rgba(10,20,50,.5)'; c.fillRect(0, 0, W, H); K.pinta(c);
      K.emoji(c, '🏆', W / 2, H * 0.34 + Math.sin(t * 4) * 8, Math.min(W, H) * 0.32); K.letra(c, 'CAMPEÃO DOS AVIÕES!', W / 2, H * 0.58, 34, '#ffd166', W - 30);
      if (festaT > 2) K.botao(c, 'outra', W / 2, H * 0.75, 42, '🛫', { brilha: true });
    }
  };
  function estragado(c, W, H, sa) {
    K.pinta(c); if (agua ? aguaT < 2.6 : pt < 1.8) return;
    const r = clamp(Math.min(W, H) * 0.15, 46, 78), y = H - sa.b - r - 46, deit = W > H, dx = deit ? W * 0.36 : Math.min(W * 0.24, r * 2);
    K.letra(c, agua ? 'ESTÁ NO FUNDO DO LAGO!' : 'O AVIÃO PARTIU-SE!', W / 2, deit ? H - sa.b - 26 : y - r - 40, 28, '#ffd166', deit ? W * 0.5 : W - 30);
    K.botao(c, 'arranjar', W / 2 - dx, y, r, '🔧', { brilha: true, nome: 'ARRANJAR', cor: '#ffd166' }); K.botao(c, 'loja', W / 2 + dx, y, r, '🏪', { brilha: true, nome: 'IR À LOJA', cor: '#90e0ef' });
  }
  // o fundo do lago: o avião pousa na areia, com as peças à volta, e os peixes vêm ver
  function fundo(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#48cae4'); g.addColorStop(0.5, '#0077b6'); g.addColorStop(1, '#023e6e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { const x = W * (0.1 + i * 0.22) + Math.sin(t * 0.5 + i) * 20; K.poli(c, [[x, 0], [x + W * 0.09, 0], [x - W * 0.05, H * 0.72], [x - W * 0.22, H * 0.72]], 'rgba(255,255,255,.08)'); }
    const chao = H * (W > H ? 0.6 : 0.58); c.fillStyle = '#d9c48f'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, chao + 8); for (let i = 0; i <= 12; i++) c.lineTo(W * i / 12, chao + Math.sin(i * 1.4) * 9); c.lineTo(W, H); c.closePath(); c.fill();
    c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = W * (i + 0.5) / 9, h = 50 + (i * 37) % 60, o = Math.sin(t * 1.4 + i) * 14; c.strokeStyle = i % 2 ? '#2d9a5f' : '#48b86f'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, chao + 14); c.quadraticCurveTo(x - o, chao - h * 0.5, x + o, chao - h); c.stroke(); }
    const tam = Math.min(W * 0.95, H * 0.62), cai = clamp((aguaT - 1.4) / 1.4, 0, 1), y = lerp(H * 0.12, chao - tam * 0.05, 1 - (1 - cai) * (1 - cai));
    const poe = function (so, solta, x, yy, f, o) { cam = { x: 0, y: 3.2, z: -11, w: 0, a: -0.28, f: tam * f, cx: x, cy: yy }; desenhaAviao(c, qual, Object.assign({ x: 0, y: 0, z: 0 }, o), t, 0, so, solta); };
    PECAS.forEach(function (q, i) { poe([q], q, W / 2 + (i - 1.5) * tam * 0.3, y + tam * (0.13 + (i % 2) * 0.05), 1, { yaw: i * 1.7, pitch: 0.2, roll: Math.sin(t + i) * 0.1 + i }); });
    poe(['corpo'], null, W / 2, y, 1.25, { yaw: 0.9, pitch: -0.2, roll: 0.35 + Math.sin(t * 1.2) * 0.05 });
    for (let i = 0; i < 14; i++) { const k = (t * 0.22 + i / 14) % 1; K.circ(c, W / 2 + Math.sin(i * 5) * tam * 0.3 + Math.sin(t * 2 + i) * 8, y - k * (y + 20), 3 + (i % 4) * 2.5, 'rgba(255,255,255,.35)', 'rgba(255,255,255,.7)', 1.5); }
    ['🐟', '🐠', '🐟', '🐡', '🐠', '🐢'].forEach(function (e, i) { const d = i % 2 ? 1 : -1, x = ((t * (0.05 + i * 0.012) + i * 0.19) % 1.3 - 0.15) * W; c.save(); c.translate(d > 0 ? x : W - x, H * (0.17 + i * 0.07) + Math.sin(t * 2 + i) * 9); c.scale(-d, 1); K.emoji(c, e, 0, 0, 34); c.restore(); });
  }
  // a oficina: ali no campo (juntar as peças) ou a loja do mestre Parafuso (arranjo e pintura)
  function oficina(c, W, H, t, sa) {
    const loja = fase === 'loja', deitado = W > H, chao = H * (deitado ? 0.66 : 0.6);
    c.fillStyle = loja ? '#ffe8c2' : '#8fd3ff'; c.fillRect(0, 0, W, chao); c.fillStyle = loja ? '#b08968' : '#7bc96f'; c.fillRect(0, chao, W, H - chao);
    if (loja) {
      c.fillStyle = 'rgba(120,70,30,.12)'; for (let x = 0; x < W; x += 60) c.fillRect(x, 0, 4, chao);
      const y = sa.t + 76; K.caixa(c, W * 0.5 - Math.min(170, W * 0.4), y, Math.min(340, W * 0.8), 40, 12, '#e63946', '#fff', 3); K.letra(c, 'LOJA DOS AVIÕES', W / 2, y + 21, 22, '#fff', W * 0.7);
      ['🔧', '🔨', '🪛', '⚙️', '🛞', '🔩'].forEach(function (e, i) { K.emoji(c, e, W * (0.1 + i * 0.16), y + 66, 26); });
    } else { for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.3 + t * 0.01) % 1.2 - 0.1) * W, H * (0.14 + 0.08 * i), 30, 0.8); K.letra(c, postas.length < 4 ? 'TOCA NAS PEÇAS!' : aperta < 5 ? 'APERTA OS PARAFUSOS!' : 'ARRANJADO!', W / 2, sa.t + 90, 26, '#fff', W - 30); }
    const cy = H * (deitado ? 0.5 : 0.42), tam = Math.min(W * 0.95, H * 0.62), vira = loja && pt < 2.6 ? 0.5 : t * 0.5;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(W / 2, chao + 8, tam * 0.42, tam * 0.07, 0, 0, TAU); c.fill();
    cam = { x: 0, y: 3.2, z: -11, w: 0, a: -0.28, f: tam * 1.15, cx: W / 2, cy: cy };
    const o = { x: 0, y: 0, z: 0, yaw: vira + 0.6, pitch: 0.05, roll: loja && pt < 2.6 ? Math.sin(t * 22) * 0.04 : 0 };
    const tem = loja ? PECAS.slice(0, Math.floor(pt / 0.6)) : postas.slice(); tem.push('corpo');
    if (loja ? pt > 2.4 : postas.length === 4) desenhaAviao(c, qual, o, t, aperta >= 5 ? 1 : 0); else desenhaAviao(c, qual, o, t, 0, tem);
    if (loja) {
      const mx = sa.l + W * (deitado ? 0.12 : 0.15), my = chao + 30, s = Math.min(W, H) / 420; c.save(); c.translate(mx, my); c.scale(s, s);      // o mestre Parafuso
      K.caixa(c, -24, -62, 48, 62, 12, '#2a6fbb'); K.caixa(c, -14, -56, 28, 26, 5, '#1d4f8a'); K.circ(c, 0, -84, 24, '#f2c6a0'); K.caixa(c, -25, -112, 50, 17, 8, '#e63946'); K.circ(c, -8, -86, 3, '#222'); K.circ(c, 8, -86, 3, '#222'); K.caixa(c, -13, -77, 26, 7, 4, '#6b4f3a'); K.emoji(c, '🔧', 34, -40 + Math.sin(t * 12) * (pt < 2.6 ? 10 : 2), 34); c.restore();
      if (pt >= 2.6) { const r = clamp(Math.min((W - 40) / 15, H * 0.06), 20, 34), y = H - sa.b - r - (deitado ? 14 : 130), x0 = W / 2 - r * 2.4 * (deitado ? 3.4 : 2.5); CORES.forEach(function (cor, i) { K.botao(c, 'cor' + i, x0 + i * r * 2.4, y, r, AVIOES[qual].cor === cor ? '✔️' : '', { cor: cor }); }); if (deitado) K.botao(c, 'sair', x0 + 6.6 * r * 2.4, y - 8, r * 1.35, '🛫', { brilha: true, cor: '#95d5b2' }); else K.botao(c, 'sair', W / 2, H - sa.b - 62, 44, '🛫', { brilha: true, cor: '#95d5b2' }); }
    } else {
      const s = Math.min(W / 4.4, H * 0.2, 120), y = H - sa.b - s * 0.5 - 22, x0 = W / 2 - s * 1.62;
      if (postas.length < 4) PECAS.forEach(function (g, i) {
        if (postas.indexOf(g) >= 0) return; const v = voaP && voaP.g === g ? voaP.t : 0, x = lerp(x0 + i * s * 1.08, W / 2, v), yy = lerp(y, cy, v);
        if (!v) { K.caixa(c, x - s / 2, yy - s / 2, s, s, 18, 'rgba(255,255,255,.85)', Math.sin(t * 6 + i) > 0 ? '#ffbe0b' : '#fff', 5); K.zona('p_' + g, x - s / 2, yy - s / 2, s, s); }
        const k = cam; cam = { x: 0, y: 3.2, z: -11, w: 0, a: -0.28, f: s * (g[0] === 'a' ? 2.6 : 3.4), cx: x, cy: yy }; desenhaAviao(c, qual, { x: 0, y: 0, z: 0, yaw: t + i, pitch: 0.2, roll: 0 }, t, 0, [g], g); cam = k;
      }); if (podeAssim()) { const r = clamp(Math.min(W, H) * 0.1, 34, 52); K.botao(c, 'assim', W - sa.r - r - 16, deitado ? H * 0.42 : chao - r - 10, r, '🛫', { brilha: true, cor: '#95d5b2', nome: 'VOAR ASSIM' }); } if (postas.length === 4 && aperta < 5) { K.botao(c, 'aperta', W / 2, H - sa.b - 82, 54, '🔧', { brilha: true, cor: '#ffd166' }); for (let i = 0; i < 5; i++) K.emoji(c, i < aperta ? '✅' : '🔩', W / 2 + (i - 2) * 40, chao + 34, 28); }
    }
    K.pinta(c);
  }
  function escolha(c, W, H, t, sa) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f8fe8'); g.addColorStop(1, '#d9f3ff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) G.gfx.cloud(c, ((i * 0.27 + t * 0.012) % 1.2 - 0.1) * W, H * (0.2 + 0.16 * i), 34, 0.7);
    const topo = sa.t + 66; K.letra(c, 'ESCOLHE O TEU AVIÃO', W / 2, topo + 8, 26, '#fff', W - 40);
    const cols = W > H ? 6 : 2, ln = Math.ceil(AVIOES.length / cols), y0 = topo + 36, m = 12, cw = (W - sa.l - sa.r - m * (cols + 1)) / cols, ch = Math.min((H - y0 - sa.b - 62 - m * ln) / ln, cw * 1.25);
    [['bosque', '🌲 BOSQUE'], ['cidade', '🏘️ CIDADE']].forEach(function (q, i) {
      const sim = bosque === (i === 0), w = Math.min(170, W / 2 - 18), x = W / 2 + (i ? 6 : -w - 6), y = H - sa.b - 58; K.caixa(c, x, y, w, 48, 24, sim ? '#2d6a4f' : 'rgba(255,255,255,.6)', sim ? '#ffbe0b' : '#fff', sim ? 5 : 3); K.letra(c, q[1], x + w / 2, y + 25, 19, '#fff', w - 20); K.zona('s_' + q[0], x, y, w, 48);
    });
    AVIOES.forEach(function (av, i) {
      const x = sa.l + m + (i % cols) * (cw + m) + (cols === 2 && AVIOES.length % 2 && i === AVIOES.length - 1 ? (cw + m) / 2 : 0), y = y0 + Math.floor(i / cols) * (ch + m);
      K.caixa(c, x, y, cw, ch, 20, i === qual ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.6)', i === qual ? '#ffbe0b' : '#fff', i === qual ? 6 : 3); K.zona('av' + i, x, y, cw, ch);
      cam = { x: 0, y: 3.2, z: -11, w: 0, a: -0.28, f: Math.min(cw, ch) * 1.25, cx: x + cw / 2, cy: y + ch * 0.44 };
      desenhaAviao(c, i, { x: 0, y: 0, z: 0, yaw: t * 0.8 + i, pitch: 0.1, roll: Math.sin(t + i) * 0.2 }, t, 0.6);
      K.letra(c, av.nome, x + cw / 2, y + ch - 20, 20, av.tipo === 'grande' ? '#fff' : av.cor2 === '#ffffff' ? '#bfe0ff' : '#fff', cw - 14);
    });
  }
  S.api = function () { return { fase: fase, mis: mis, piloto: piloto, cc: cc, camW: camW, presa: cc && presaPerto(), vira: function (e) { piloto = e; }, caca: comecaCaca, ca: ca, entra: entraCasa, mira: p && naMira(), bichos: BICHOS.map(function (b) { return { e: b.e, o: ondeBicho(b) }; }), p: p, pot: pot, feitos: feitos, dano: dano, agua: agua, aguaT: aguaT, faltam: faltam, estrelas: estrelas, partidas: partidas, tiros: tiros, chamas: chamas, alvos: alvos, postas: postas, aperta: aperta, pancada: pancada, cor: AVIOES[qual].cor, alvo: p && alvo(), noChao: noChao,
    escolhe: escolhe, poe: function (o) { Object.assign(p, o); if (o.y > CHAO) noChao = false; }, motor: function (v) { pot = v; }, vista: function (v) { vista = v; }, missao: function (i) { mis = i; preparaMissao(); }, larga: function () { caixas.push({ x: p.x, y: p.y, z: p.z, vx: 0, vz: 0, t: 0 }); } }; };
  G.scenes.aviaocomando = S;
})();
