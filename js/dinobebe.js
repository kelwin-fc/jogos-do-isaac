/* O DINOSSAURO BEBÉ (escolhido pelo Isaac por voz, 2026-12-24: "O do dinossauro bebé"): um dinossauro bebé à procura
   da mãe na floresta. É um Maiassauro, que existiu mesmo e quer dizer "lagarto boa mãe".
   Anda-se para a direita, sempre atrás das pegadas da mãe (cada pegada é um sítio seguro). O 📣 chama pela mãe, que
   responde de longe, e chama os amigos: o Braquiossauro desce a cabeça e serve de elevador, o Triceratops empurra a
   rocha para tapar o buraco. Na gruta dorme um Rex: passa-se em pontinhas 🤫, senão acorda e quer brincar.
   🔄 troca para qualquer dinossauro (pedido do Isaac: "podemos trocar para qualquer dinossauro, que tem as coisas
   que ele tem"); os poderes de cada um estão em DINOS. Para o abraço volta-se sempre a ser o bebé.
   Quem cai é apanhado pela Ptera, que o leva à última pegada. Há 3 irmãos em ovos escondidos. Ninguém se magoa.
   MODO FÁCIL (G0.facil), para a Nicole, irmã do Isaac, 2 anos e meio (pedido dele, 2026-12-24: "esse jogo dos
   dinossauros vai ser um jogo para a Nicole, por isso tem que ser fácil"): basta tocar no ecrã para andar, há pontes
   em todos os lagos, o Rex nunca acorda e nada corre mal. O modo difícil ficou para o Isaac.
   Depois do abraço (pedido do Isaac, 2026-12-26: "quando chegarmos à mamã, podermos caçar, ficarmos grandes e comer"):
   o vale da mamã (p.mama). Caçam-se libelinhas, peixes que saltam e lagartinhos que fogem com uma fruta (largam-na a
   rir e vão-se embora). Com a barriga cheia cresce-se três vezes, até ao tamanho da mãe, e há um banquete a dois.
   Cada aventura é um bocadinho mais difícil. Os desenhos dos dinossauros estão em js/dinos.js. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-dino-bebe', GR = 1550, SALTO = 640, VEL = 255, PONTAS = 92;
  const K = G.kit('dinobebe', { salta: 'jump', chama: 'fire', pontas: 'down', troca: 'desliza' }, { salta: 0, chama: 2, pontas: 1, troca: 3 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, D = G.dino;
  const CORES = [['#5f9e58', 'verde'], ['#e08a4a', 'laranja'], ['#4a9fd0', 'azul'], ['#b07ad0', 'roxo'], ['#d8b13c', 'amarelo']];
  // vel, salto: ao pé do bebé; peso: o barulho ao pé do Rex que dorme; iman: de quão longe apanha bagas; es: tamanho; alt: altura
  // forte: empurra rochas; duro: as pedrinhas não o tontam; patas: não se prende na lama; agua: atravessa a água a pé; asas: batidelas
  const DINOS = [
    { ic: '🐣', nome: 'BEBÉ', diz: 'o bebé! Sou pequenino e silencioso', vel: 1, salto: 1, peso: 1, iman: 34, es: 0.62, alt: 66, som: 'bicho' },
    { ic: '🦖', nome: 'REX', diz: 'o Rex! Sou grande e forte', vel: 1.22, salto: 1.04, peso: 2.2, iman: 46, es: 0.92, alt: 140, rex: true, forte: true, duro: true, som: 'roar' },
    { ic: '🦕', nome: 'PESCOÇO LONGO', diz: 'o Braquiossauro! Ando dentro de água e chego às bagas altas', vel: 0.8, salto: 0.92, peso: 2.6, iman: 120, es: 0.5, alt: 190, agua: true, patas: true, duro: true, som: 'uuu' },
    { ic: '🦏', nome: 'TRÊS CHIFRES', diz: 'o Triceratops! Empurro rochas com os chifres', vel: 1, salto: 0.86, peso: 1.9, iman: 42, es: 0.86, alt: 110, forte: true, duro: true, patas: true, som: 'roar' },
    { ic: '🪽', nome: 'VOADOR', diz: 'o Pteranodonte! Bato as asas e voo', vel: 1.06, salto: 0.86, peso: 1.1, iman: 38, es: 1, alt: 56, asas: 3, bate: 430, som: 'guincho' },
    { ic: '🐥', nome: 'VOADOR BEBÉ', diz: 'o Pteranodonte bebé! Sou pequenino e já sei voar', vel: 0.96, salto: 0.92, peso: 0.9, iman: 34, es: 0.62, alt: 42, asas: 4, bate: 345, som: 'bicho' }
  ];
  const Q = function () { return DINOS[p.d || 0]; };
  const ZONAS = [
    { nome: '🌿 A FLORESTA', ceu: ['#5fb7ea', '#e8f8dc'], longe: '#8fbf9d', relva: '#5b9a3c', terra: ['#7d5a38', '#3f2a1a'], dec: ['conifera', 'feto', 'cica'] },
    { nome: '🐸 O PÂNTANO', ceu: ['#7fb7a8', '#f0efc4'], longe: '#7fa68a', relva: '#6f8f3a', terra: ['#5e5232', '#2c281a'], dec: ['feto', 'cana', 'cica'] },
    { nome: '🌋 O VALE DO VULCÃO', ceu: ['#c86a5a', '#ffdf9e'], longe: '#93606a', relva: '#8a7a4a', terra: ['#6b4a40', '#2b1c1c'], dec: ['cica', 'seca', 'rocha'] },
    { nome: '🦇 A GRUTA', ceu: ['#161a33', '#3b3a66'], longe: '#2a2d52', relva: '#5b5f86', terra: ['#44436a', '#1b1a33'], dec: ['cristal', 'cogumelo', 'rocha'] },
    { nome: '🏔️ A MONTANHA DA MÃE', ceu: ['#4f93e0', '#ffe9d0'], longe: '#a9bfd8', relva: '#74a857', terra: ['#7b7166', '#37322f'], dec: ['conifera', 'rocha', 'feto'] }
  ];
  let G0, fase, ft, tempo, p, segs, plats, bagas, pegadas, ovos, geis, lamas, rexes, amigos, blocos, dec, quedas, mae, cam, v, irmaos, rasto, zonaAt, zT, seguro, resg, resposta, chamaT, corI, pedras, pedraT, medalhas, agua, tent, presas = [], lagoa;
  const CRESCE = [1, 1.45, 2, 2.82], ZOOM = [1, 0.95, 0.86, 0.76], TAMANHOS = ['BEBÉ', 'PEQUENO', 'GRANDE', 'DO TAMANHO DA MAMÃ'];
  function gr() { return p && p.tam ? 1 + (p.tam - 1) * (p.d === 2 ? 0.33 : p.d ? 0.5 : 1) : 1; }      // quanto cresceu

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; G0 = { n: Math.max(1, g.n || 1), cor: clamp(g.cor || 0, 0, 4), facil: g.facil !== false }; corI = G0.cor; K.reset(); tempo = 0; nova(); fase = 'cor'; ft = 0; K.diz('Escolhe a cor do teu dinossauro bebé!', true); };
  function nasce(facil) { G0.cor = corI; if (G0.facil !== facil || !p) { G0.facil = facil; nova(); } K.guarda(GUARDA, G0); fase = 'nasce'; ft = 0; K.sfx('quebra'); K.diz('Olá, mundo! Onde está a mamã?', true, 1.7); }
  S.exit = function () { K.guarda(GUARDA, G0); };

  /* ---------------- o mundo ---------------- */
  function nova() {
    const d = Math.min(1, (G0.n - 1) / 7), H = G0.n; let x = 0, y = 0, z = 0; segs = []; plats = []; bagas = []; pegadas = []; ovos = []; geis = []; lamas = []; rexes = []; amigos = []; blocos = []; dec = []; pedras = []; agua = []; irmaos = []; rasto = [];
    const T = function (l, dy) { y += dy || 0; const s = { x0: x, x1: x + l, y: y, z: z, i: segs.length }; segs.push(s); for (let q = x + rnd(30, 90); q < x + l - 30; q += rnd(90, 210)) dec.push({ x: q, t: K.esc(ZONAS[z].dec), s: rnd(0.7, 1.25), tr: Math.random() < 0.72, h: Math.random() }); x += l; return s; };
    const fila = function (x0, n, yy, arco) { for (let i = 0; i < n; i++) bagas.push({ x: x0 + i * 38, y: yy - (arco ? Math.sin((i + 0.5) / n * Math.PI) * arco : 0), ok: false }); };
    const B = function (l, tapa) { agua.push({ x0: x, x1: x + l, y: y, z: z }); if (!tapa) fila(x + l / 2 - 76, 5, y - 60, 75); x += l; };
    const P = function (tipo, px, py, w, o) { const q = Object.assign({ t: tipo, x: px, y: py, w: w, dx: 0, dy: 0, a: 0 }, o || {}); plats.push(q); return q; };
    const passo = function (px) { pegadas.push({ x: px, y: y, ok: false }); };
    const ovo = function (px, py) { ovos.push({ x: px, y: py, ok: false }); };
    const larga = function (a) { return a + 32 * d; };
    const cabeca = function (alto) { const am = { t: 'brachio', x: x - 330, y: y, hx: x - 78, st: 'come', baixo: y - 26, alto: y - alto - 18 }; am.pl = P('cabeca', am.hx, am.alto - 60, 92, { am: am }); amigos.push(am); };
    if (G0.facil) {      // o caminho da Nicole: quase plano, com pontes, sem saltos obrigatórios
      const ponte = function (l) { P('ponte', x + l / 2, y + 4, l + 8); B(l, true); fila(x - l + 14, 3, y - 30); };
      for (z = 0; z < 5; z++) { T(620); passo(x - 330); fila(x - 520, 5, y - 34); ponte(150); T(560, z % 2 ? 14 : -14); if (z === 1 || z === 2 || z === 4) ovo(x - 250, y); else fila(x - 330, 5, y - 34); if (z === 3) rexes.push({ x0: x - 330, x1: x - 40, y: y, b: 0, st: 'dorme', t: 0, ac: 0, ini: x - 400 }); }
      z = 4; T(700); mae = { x: x - 260, y: y }; T(3300);
    } else {
    // 1. a floresta
    T(760); passo(420); fila(520, 4, y - 40); B(larga(115)); T(430); T(320, -84); fila(x - 250, 4, y - 44); B(larga(130)); T(360, 50); passo(x - 180);
    { const x0 = x; B(560, true); P('folha', x0 + 120, y - 34, 104); P('folha', x0 + 285, y - 104, 100); P('folha', x0 + 450, y - 40, 104); fila(x0 + 80, 3, y - 78); P('folha', x0 + 400, y - 212, 90); ovo(x0 + 400, y - 212); }
    T(740); passo(x - 560); cabeca(330); T(560, -330); fila(x - 420, 6, y - 40);
    // 2. o pântano
    z = 1; B(larga(120)); T(380, 40); passo(x - 220);
    { const n = 5, x0 = x, l = n * 158 + 60; B(l, true); for (let i = 0; i < n; i++) { P('tronco', x0 + 110 + i * 158, y + 6, 104 - 14 * d, { af: 0 }); if (i % 2) fila(x0 + 92 + i * 158, 2, y - 58); } }
    T(300); passo(x - 170); { const s = T(620); lamas.push({ x0: s.x0 + 130, x1: s.x1 - 130, y: y }); fila(s.x0 + 190, 6, y - 34); P('folha', s.x0 + 330, y - 118, 100); P('folha', s.x0 + 470, y - 226, 90); ovo(s.x0 + 470, y - 226); }
    { const x0 = x; B(620, true); P('jangada', x0 + 310, y - 6, 130, { x0: x0 + 90, x1: x0 + 530, vel: 95 + 45 * d }); fila(x0 + 210, 5, y - 70, 40); } T(380); passo(x - 220);
    // 3. o vulcão
    z = 2; B(larga(125)); T(900, -30); passo(x - 780); fila(x - 560, 5, y - 40);
    geis.push({ x: x - 74, y: y, f: 1010, per: 3.4 - 0.5 * d, t0: 0 }); T(620, -270); passo(x - 440); B(larga(140)); T(330, 40);
    { T(680); passo(x - 560); amigos.push({ t: 'trice', x: x - 420, x0: x - 420, y: y, st: 'come', f: 0 }); blocos.push({ x: x - 128, w: 104, h: 168, y: y, a: 0, dx: 0 }); amigos[amigos.length - 1].bl = blocos[blocos.length - 1]; const x0 = x; B(300, true); blocos[blocos.length - 1].cova = { x: x0 + 150, y: y + 4, w: 300 }; }
    T(560); geis.push({ x: x - 70, y: y, f: 960, per: 3.1 - 0.5 * d, t0: 1 }); T(480, -230); ovo(x - 240, y - 150); P('galho', x - 240, y - 150, 80); P('galho', x - 400, y - 78, 90); passo(x - 90);
    // 4. a gruta
    z = 3; B(larga(120)); T(420, 60); passo(x - 260); const R = function (l) { const s = T(l + 520); rexes.push({ x0: s.x0 + 190, x1: s.x0 + 190 + l, y: y, b: 0, st: 'dorme', t: 0, ac: 0, ini: s.x0 + 110 }); passo(s.x0 + 110); fila(s.x0 + 330, 5, y - 34); };
    R(620); B(96 + 22 * d); T(300, -46);      // o salto a seguir ao Rex: o Isaac não o conseguia passar
    { const x0 = x; B(640, true); P('cristal', x0 + 130, y - 20, 92); P('elev', x0 + 320, y - 80, 100, { y0: y + 10, y1: y - 170, vel: 80 + 40 * d }); P('cristal', x0 + 510, y - 60, 92); fila(x0 + 282, 3, y - 200); } T(360, -40); passo(x - 220); if (H >= 3) { R(520); }
    // 5. a montanha
    z = 4; B(larga(120)); T(420, 20); passo(x - 280); for (let i = 0; i < 3; i++) { T(230, -100); if (i === 1) B(larga(105)); }
    passo(x - 120); { const x0 = x; B(780, true); P('ptera', x0 + 200, y - 30, 104, { x0: x0 + 110, x1: x0 + 350, vel: 100 + 50 * d }); P('ptera', x0 + 580, y - 60, 104, { x0: x0 + 450, x1: x0 + 680, vel: 110 + 50 * d, a: 1 }); fila(x0 + 330, 3, y - 130); P('galho', x0 + 390, y - 215, 88); ovo(x0 + 390, y - 215); }
    T(520, -60); passo(x - 380); cabeca(300); T(1000, -300); mae = { x: x - 420, y: y }; T(3300);
    }
    mae.x0 = mae.x; mae.dir = -1; mae.f = 0; lagoa = { x0: mae.x + 720, x1: mae.x + 1300 }; dec = dec.filter(function (q) { return q.x < lagoa.x0 - 60 || q.x > lagoa.x1 + 60; }); presas = []; v = { fim: x - 1200 }; quedas = 0; medalhas = 0; tent = 0; p = { x: 150, y: 0, vx: 0, vy: 0, dir: 1, f: 0, chao: true, tonto: 0, coy: 0, buf: 0, pl: null, boca: 0, comi: 0 }; seguro = { x: 150, y: 0 }; resg = null; resposta = null; chamaT = 0; cam = null; zonaAt = -1; zT = 0; pedraT = 2;
  }
  let ult = 0;
  function seg(x) { if (!segs[ult] || x < segs[ult].x0 || x >= segs[ult].x1) { ult = 0; let a = 0, b = segs.length - 1; while (a <= b) { const m = (a + b) >> 1; if (x < segs[m].x0) b = m - 1; else if (x >= segs[m].x1) a = m + 1; else { ult = m; return segs[m]; } } return null; } return segs[ult]; }
  function alturaS(s, x) { const e = Math.min(1, Math.min(x - s.x0, s.x1 - x) / 110); return s.y + Math.sin(x * 0.013 + s.i) * 7 * Math.max(0, e); }
  function chao(x) { const s = seg(x); return s ? alturaS(s, x) : G0.facil ? ponteY(x) : null; }
  // modo fácil: a ponte é chão a sério, de uma margem à outra, para nunca haver buracos
  function ponteY(x) { for (const b of agua) if (x >= b.x0 && x < b.x1) { const a = seg(b.x0 - 1), d = seg(b.x1 + 1); return lerp(a ? a.y : b.y, d ? d.y : b.y, (x - b.x0) / (b.x1 - b.x0)); } return null; }
  function zona(x) { const s = seg(x); if (s) return s.z; for (let i = 0; i < segs.length; i++) if (segs[i].x0 > x) return segs[i].z; return 4; }

  /* ---------------- jogar ---------------- */
  function rexPerto() { for (const r of rexes) if (p.x > r.x0 - 90 && p.x < r.x1 + 40 && Math.abs(p.y - r.y) < 260) return r; return null; }
  function vento() { if (G0.facil || p.mama || p.x < mae.x - 4000 || zona(p.x) !== 4 || p.x > mae.x - 700) return 0; const q = tempo % 5.2; return q < 1 ? 0.15 : q < 2.7 ? 1 : 0; }
  function resgata(txt) {
    if (resg) return; quedas++; p.mesmo = Math.abs((p.caiu || -9e9) - p.x) < 260 ? p.mesmo + 1 : 1; p.caiu = p.x;     // 3 vezes no mesmo sítio: uma dica
    if (p.mesmo % 3 === 0) { txt = Q().asas ? 'Bate as asas outra vez no ar!' : 'Experimenta trocar de dinossauro! Os voadores batem as asas.'; p.dica = 6; } const perdi = Math.min(3, p.comi); p.comi -= perdi; resg = { t: 0, x: p.x, y: p.y }; p.vx = p.vy = 0; p.pl = null; K.sfx('whoosh'); K.diz(txt || K.esc(['A Ptera apanhou-te!', 'Eu levo-te, bebé!', 'Upa! Outra vez!']), true); K.banner('🪽 A PTERA APANHOU-TE!', 1300);
  }
  function encontrao(txt) { if (p.tonto > 0) return; p.tonto = 0.9; p.vx = -p.dir * 160; p.vy = -260; p.chao = false; p.pl = null; p.comi = Math.max(0, p.comi - 2); K.sfx('boing'); G.shake = 0.25; if (txt) K.diz(txt); }
  function chamar() {
    if (chamaT > 0) return; chamaT = 1.6; p.boca = 0.7; K.sfx('bicho'); K.diz('Mamã!', true, 1.7); resposta = { t: -0.9, d: Math.round((mae.x - p.x) / 10) };
    for (const a of amigos) if (Math.abs(a.x + (a.t === 'brachio' ? 200 : 0) - p.x) < 620 && Math.abs(a.y - p.y) < 420) {
      if (a.t === 'brachio' && (a.st === 'come')) { a.st = 'desce'; a.t0 = 0; K.sfx('uuu'); K.banner('🦕 SOBE PARA A MINHA CABEÇA!', 1800); }
      if (a.t === 'trice' && a.st === 'come') { a.st = 'vai'; a.t0 = 0; K.sfx('roar'); K.banner('🦏 EU EMPURRO A ROCHA!', 1800); }
    }
    const r = rexPerto(); if (r && r.st === 'dorme') r.b = Math.min(1, r.b + 0.7);
  }
  function rola(b, d) {     // empurra a rocha; devolve true quando ela tapa o buraco
    b.dx += d; b.a += d / (b.h / 2); if (Math.random() < 0.4) K.part(px(b.x + b.dx - 50), py(b.y), { vx: -60, vy: -50, r: 5, cor: '#c9b28a', d: 0.5 });
    if (b.x + b.dx <= b.cova.x - 128) return false; b.cai = 0.001; G.shake = 0.6; plats.push({ t: 'ponte', x: b.cova.x, y: b.cova.y, w: b.cova.w, dx: 0, dy: 0 }); K.sfx('smash'); K.sfx('tada'); K.diz('Já está! Podes passar!', true); return true;
  }
  function troca(qual) {
    p.d = qual == null ? ((p.d || 0) + 1) % DINOS.length : qual; p.asa = Q().asas || 0; p.mudou = 0.5; K.sfx('magia'); K.explode(px(p.x), py(p.y - 50), 22, ['#fff', '#ffe08a', '#a8f0c0'], 230); setTimeout(function () { if (fase === 'joga') K.sfx(Q().som); }, 180); K.banner(Q().ic + ' ' + Q().nome, 1300); K.diz('Agora sou ' + Q().diz + '!', true, p.d ? 0.8 : 1.6);
  }
  function plataformas(dt) {
    for (const q of plats) {
      const ax = q.x, ay = q.y;
      if (q.t === 'jangada' || q.t === 'ptera') { q.s = q.s || (q.a ? -1 : 1); q.x += q.s * q.vel * dt; if (q.x > q.x1) { q.x = q.x1; q.s = -1; } if (q.x < q.x0) { q.x = q.x0; q.s = 1; } }
      else if (q.t === 'elev') { q.s = q.s || 1; q.y -= q.s * q.vel * dt; if (q.y < q.y1) { q.y = q.y1; q.s = -1; } if (q.y > q.y0) { q.y = q.y0; q.s = 1; } }
      else if (q.t === 'tronco') { if (q.yb == null) q.yb = q.y; const em = p.pl === q; q.af = clamp(q.af + (em ? dt / 1.15 : -dt * 0.8), 0, 1.3); q.y = q.yb + (q.af > 0.45 ? (q.af - 0.45) * 130 : 0) + Math.sin(tempo * 2 + q.x) * 2; }
      else if (q.t === 'cabeca') {
        const a = q.am; a.t0 = (a.t0 || 0) + dt;
        if (a.st === 'desce') { q.y += 260 * dt; if (q.y >= a.baixo) { q.y = a.baixo; a.st = 'espera'; a.t0 = 0; } }
        else if (a.st === 'espera') { if (p.pl === q) { a.st = 'sobe'; K.sfx('whee'); } else if (a.t0 > 9) a.st = 'volta'; }
        else if (a.st === 'sobe') { q.y -= 125 * dt; if (q.y <= a.alto) { q.y = a.alto; a.st = 'cima'; a.t0 = 0; } }
        else if (a.st === 'cima') { if (p.pl !== q && a.t0 > 1.2) a.st = 'volta'; }
        else if (a.st === 'volta') { q.y = Math.max(a.alto - 60, q.y - 90 * dt); if (q.y <= a.alto - 60 + 0.1) a.st = 'come'; }
      }
      q.dx = q.x - ax; q.dy = q.y - ay;
    }
    for (const a of amigos) if (a.t === 'trice') {
      if (a.st === 'vai') { a.f += dt * 9; a.x += 190 * dt; const b = a.bl; if (a.x + 128 > b.x - b.w / 2 + b.dx) { if (b.cai || rola(b, 190 * dt)) a.st = 'fim'; } }
      if (a.bl.cai) a.bl.cai = Math.min(1, a.bl.cai + dt * 2.4);
    }
  }
  // modo fácil: um toque em qualquer sítio e o dinossauro anda para lá; tocar nele fá-lo saltar
  function tocaFacil(dt, e) {
    p.anda = Math.max(0, (p.anda || 0) - dt); p.quieto = p.anda > 0 || Math.abs(e.x) > 0.2 ? 0 : (p.quieto || 0) + dt;
    for (const q of K.taps) { const dx = q.x - px(p.x), alt = py(p.y) - q.y; if (Math.abs(dx) < 48 && alt > -20 && alt < 120) { p.pula = true; K.sfx('boing'); } else { p.lado = dx > 0 ? 1 : -1; p.anda = dx > 0 ? 1.9 : 0.7; if (Q().asas) p.pula = true; K.sfx('pop'); } }
    if (p.anda > 0 && Math.abs(e.x) < 0.2) { e.x = p.lado; e.y = 0; }
    if (p.quieto > 5) { p.quieto = -4; K.diz(K.esc(['Toca aqui, para andar!', 'A mamã está para ali! Toca!', 'Vamos procurar a mamã!']), true); p.mao = 3; } p.mao = Math.max(0, (p.mao || 0) - dt);
  }
  const NUM = ['Uma', 'Duas', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'];
  function joga(dt) {
    chamaT = Math.max(0, chamaT - dt); p.boca = Math.max(0, p.boca - dt); p.tonto = Math.max(0, p.tonto - dt); if (resposta) { const a = resposta.t; resposta.t += dt; if (a < 0 && resposta.t >= 0) { K.sfx('roar'); } if (resposta.t > 2.6) resposta = null; }
    plataformas(dt);
    if (resg) {
      resg.t += dt / 1.7; const u = clamp(resg.t, 0, 1), e = u * u * (3 - 2 * u); p.x = lerp(resg.x, seguro.x, e); p.y = lerp(resg.y, seguro.y, e) - Math.sin(u * Math.PI) * 240; p.f += dt * 6; if (u >= 1) { resg = null; p.y = seguro.y; p.chao = true; p.vy = 0; p.pl = null; for (const r of rexes) r.b = 0; } return;
    }
    if (K.tocou('troca')) troca(); for (let i = 0; i < DINOS.length; i++) if (K.tocou('dino' + i) && i !== (p.d || 0)) troca(i);
    if (K.tocou('chama')) { if (p.mama) bote(); else chamar(); } if (p.mama) caca(dt); if (fase !== 'joga') return; const d = Q(), quer = K.tocou('salta') || p.pula; p.pula = false; p.mudou = Math.max(0, (p.mudou || 0) - dt);
    const e = K.eixo('mov'); if (G0.facil) tocaFacil(dt, e); const rx = rexPerto(), v5 = vento(), pontas = K.segura('pontas') || (e.y > 0.75 && Math.abs(e.x) < 0.65); let ax = Math.abs(e.x) > 0.18 ? clamp(e.x * 1.3, -1, 1) : 0; if (p.tonto > 0) ax = 0;
    let vm = pontas ? PONTAS : VEL * d.vel; p.lama = false; for (const l of lamas) if (p.chao && !p.pl && p.x > l.x0 && p.x < l.x1) if (!d.patas) { vm *= 0.5; p.lama = true; }
    p.pontas = pontas; const alvo = ax * vm - (v5 === 1 && !(pontas && p.chao) ? (d.asas ? 230 : 150) : 0); if (p.bote > 0) p.vx = p.dir * 560; else p.vx = lerp(p.vx, alvo, Math.min(1, dt * (p.chao ? 10 : 5))); if (Math.abs(ax) > 0.1) p.dir = ax > 0 ? 1 : -1;
    p.buf = quer ? 0.13 : Math.max(0, p.buf - dt); p.coy = p.chao ? 0.1 : Math.max(0, p.coy - dt);
    if (p.chao) p.asa = d.asas || 0;
    if (p.buf > 0 && p.coy > 0 && p.tonto <= 0) { p.vy = -SALTO * d.salto * (p.lama ? 0.8 : 1); p.chao = false; p.pl = null; p.buf = p.coy = 0; K.sfx('hop'); }
    else if (d.asas && quer && !p.chao && p.asa > 0 && p.tonto <= 0) { p.asa--; p.vy = -d.bate; p.buf = 0; K.sfx('whoosh'); }
    if (p.pl) { p.x += p.pl.dx; p.y += p.pl.dy; }
    // para os lados: paredes e rochas
    let nx = p.x + p.vx * dt; const s = p.vx >= 0 ? 1 : -1, deg = d.agua && p.chao ? (chao(p.x) === null && !p.pl ? 222 : 96) : 26, h = chao(nx + s * 17); if (h !== null && h < p.y - deg) { nx = p.x; p.vx = 0; p.parede = 0.2; }
    for (const b of blocos) if (!b.cai) { const bx = b.x + b.dx; if (Math.abs(nx - bx) < b.w / 2 + 16 && p.y > b.y - b.h + 14) { if (d.forte && nx < bx && p.vx > 30 && p.chao) { rola(b, 120 * dt); nx = Math.min(nx, b.x + b.dx - b.w / 2 - 16); p.vx = 120; continue; } nx = nx < bx ? bx - b.w / 2 - 16 : bx + b.w / 2 + 16; p.vx = 0; } }
    p.x = clamp(nx, p.mama ? mae.x0 - 330 : 60, v.fim - 60); p.f += Math.abs(p.vx) * dt * 0.052;
    // para baixo: chão e plataformas
    const y0 = p.y; if (!p.chao || !p.pl) { p.vy = Math.min(d.asas && K.segura('salta') ? 130 : 900, p.vy + GR * dt); p.y += p.vy * dt; } const antes = p.chao, vq = p.vy; let ch = null;
    if (p.vy >= 0) {
      const g = chao(p.x), g1 = chao(p.x - 12), g2 = chao(p.x + 12); let a = g; if (a === null) a = g1 !== null && g1 > p.y - 26 ? g1 : g2 !== null && g2 > p.y - 26 ? g2 : null;
      if (a === null && d.agua) for (const b of agua) if (b.z !== 2 && p.x > b.x0 - 1 && p.x < b.x1 + 1) a = b.y + 116;
      if (a !== null && y0 <= a + deg && p.y >= a - (antes ? 14 : 0)) { p.y = a; p.pl = null; ch = 'terra'; }
      for (const q of plats) if (!(G0.facil && q.t === 'ponte') && Math.abs(p.x - q.x) < q.w / 2 + 10 && y0 <= q.y - Math.min(0, q.dy) + 8 && p.y >= q.y - (antes && p.pl === q ? 10 : 0) - 1 && (ch === null || q.y < p.y)) { p.y = q.y; p.pl = q; ch = 'plat'; }
    }
    if (p.pl && Math.abs(p.x - p.pl.x) > p.pl.w / 2 + 12) p.pl = null;
    if (ch) { if (!antes && vq > 320) { p.amassa = 0.16; K.sfx('pop'); if (rx && rx.st === 'dorme') rx.b += 0.26 * (d.rex ? 1 : d.peso) / (1 + 0.45 * (rx.vezes || 0)); } p.chao = true; p.vy = 0; } else { p.chao = false; if (p.vy > 0) p.pl = null; }
    p.amassa = Math.max(0, (p.amassa || 0) - dt);
    // cair no buraco
    for (const b of agua) if (p.x > b.x0 - 5 && p.x < b.x1 + 5 && p.y > b.y + 120) { K.sfx('splash'); K.explode(px(p.x), py(b.y + 84), 14, ['#bfe9f5', '#fff', '#7cc4d8'], 220); resgata(); return; }
    { const g = chao(p.x); if (g !== null && p.y > g + 150) { resgata(); return; } }     // rede de segurança: nunca fica dentro da terra
    // géiseres
    for (const g of geis) { const q = (tempo + g.t0) % g.per; g.on = q > g.per - 1.0; g.av = q > g.per - 1.7; if (g.on && Math.abs(p.x - g.x) < 40 && p.y > g.y - 70 && p.y < g.y + 10 && p.vy > -200) { p.vy = -g.f; p.chao = false; p.pl = null; K.sfx('whoosh'); K.diz('Uiiiii! Que quentinho!'); } }
    // pedrinhas do vulcão: a sombra avisa
    if (zona(p.x) === 2 && !G0.facil) { pedraT -= dt; if (pedraT <= 0) { pedraT = rnd(1.1, 2) - Math.min(0.6, G0.n * 0.08); const x = p.x + p.vx * 0.9 + rnd(-120, 170), y = chao(x); if (y !== null) pedras.push({ x: x, y: y, t: 1.35, a: rnd(0, 6) }); } }
    pedras = pedras.filter(function (q) { q.t -= dt; q.a += dt * 5; if (q.t > 0) return true; K.explode(px(q.x), py(q.y), 8, ['#d9a066', '#8a5a44', '#ffd8a0'], 160); K.sfx('clong'); if (Math.abs(p.x - q.x) < 36 && p.y > q.y - 70) { if (d.duro) K.diz('Nem senti!'); else encontrao('Au! Foi só uma pedrinha.'); } return false; });
    // o Rex que dorme
    for (const r of rexes) {
      if (G0.facil) { if (r === rx && !r.av) { r.av = true; K.diz('Chiu! O Rex está a fazer ó-ó.', true); K.banner('😴 O REX FAZ Ó-Ó', 2400); } r.b = 0; continue; }
      r.t += dt; r.ac = lerp(r.ac, r.st === 'acorda' ? 1 : 0, Math.min(1, dt * 4));
      if (r.st === 'dorme') { if (r === rx) { if (!r.av) { r.av = true; K.diz('Chiu! O Rex está a dormir. Vai em pontinhas dos pés.', true); K.banner('🤫 PONTINHAS! O REX DORME', 2400); } r.b += (Math.abs(p.vx) > 125 ? (0.6 + 0.05 * Math.min(6, G0.n)) * (Q().rex ? 1 : Q().peso) / (1 + 0.45 * (r.vezes || 0)) : -0.22) * dt; } else r.b -= dt * 0.3; r.b = clamp(r.b, 0, 1); if (r.b >= 1) { r.st = 'acorda'; r.t = 0; K.sfx('roar'); G.shake = 0.5; K.banner('🦖 QUEM ESTÁ AÍ? VAMOS BRINCAR!', 1900); K.diz('Olá, bebé! Vamos brincar!', true, 0.6); } }
      else if (r.t > 1.5 && r.t < 9) { r.t = 10; r.vezes = (r.vezes || 0) + 1; if (rx === r) { seguro = { x: r.ini, y: chao(r.ini) }; resgata('O Rex fez-te cócegas! Tenta em pontinhas.'); } } else if (r.t > 12.2) { r.st = 'dorme'; r.b = 0; r.t = 0; }
    }
    // apanhar coisas
    for (const b of bagas) if (!b.ok && Math.abs(b.x - p.x) < d.iman && b.y > p.y - Math.max(76, d.alt * 1.1) && b.y < p.y + 14) { b.ok = true; p.comi++; if (G0.facil) K.diz(NUM[(p.comi - 1) % 10] + (p.comi % 10 === 1 ? ' baga!' : '!'), true, 1.3); K.sfx('nham'); p.boca = Math.max(p.boca, 0.18); K.explode(px(b.x), py(b.y), 5, ['#e0456b', '#ffd0dc'], 110); if (p.comi % 25 === 0) { G.addStars(1); K.banner('🍓 ' + p.comi + ' BAGAS!', 1000); } }
    for (const o of ovos) if (!o.ok && Math.abs(o.x - p.x) < 40 && Math.abs(o.y - p.y) < 50) { o.ok = true; medalhas++; irmaos.push({ cor: CORES[(corI + medalhas) % 5][0], n: medalhas }); K.sfx('quebra'); setTimeout(function () { K.sfx('tada'); }, 250); K.explode(px(o.x), py(o.y - 20), 26, ['#fff6dc', '#e8d8a8', '#ffd166'], 240); G.addStars(2); K.banner('🥚 UM IRMÃO! ' + medalhas + ' DE 3', 1800); K.diz(K.esc(['Nasceu um irmãozinho! Ele vem connosco.', 'Olá, mano! Anda procurar a mamã!']), true); }
    for (const q of pegadas) if (!q.ok && p.x > q.x - 20 && Math.abs(p.y - q.y) < 130) { q.ok = true; seguro = { x: q.x, y: chao(q.x) }; K.sfx('magia'); K.explode(px(q.x), py(q.y - 10), 10, ['#ffe08a', '#fff'], 130); if (Math.random() < 0.4) K.diz(K.esc(['Uma pegada da mamã!', 'A mamã passou por aqui!', 'Cheira a mamã!'])); }
    // ajuda: se ficou parado contra a parede ao pé de um amigo
    for (const a of amigos) if (a.st === 'come' && !a.dica && Math.abs(a.x + (a.t === 'brachio' ? 230 : 260) - p.x) < 130 && Math.abs(a.y - p.y) < 160) { a.dica = true; K.banner('📣 CHAMA O AMIGO!', 2200); K.diz(a.t === 'brachio' ? 'Que parede tão alta! Chama o Braquiossauro!' : 'Que rocha tão grande! Chama o Triceratops!', true); }
    const z = zona(p.x); if (z !== zonaAt) { zonaAt = z; zT = 3; K.banner(ZONAS[z].nome, 2200); K.diz(ZONAS[z].nome.replace(/^\S+ /, '').toLowerCase()); }
    rasto.unshift([p.x, p.y, p.dir, p.f, p.chao]); if (rasto.length > 90) rasto.pop();
    if (!p.mama && p.x > mae.x - 150 && p.chao) { fase = 'abraco'; ft = 0; p.d = 0; p.vx = 0; p.dir = 1; K.sfx('tada'); K.diz('Mamã! Mamã! Encontrei-te!', true, 1.7); K.banner('💚 A MAMÃ!', 2600); setTimeout(function () { if (fase === 'abraco') K.diz('Meu bebé! Que saudades! Foste tão corajoso!', true, 0.9); }, 2400); G.addStars(5); }
  }
  /* ---------------- o vale da mamã: caçar, comer e crescer ---------------- */
  function preciso() { return (G0.facil ? [5, 7, 9] : [8, 12, 16])[p.nivel] + (G0.facil ? 0 : Math.min(6, G0.n - 1)); }
  function vale() {
    fase = 'joga'; ft = 0; p.mama = true; p.nivel = 0; p.tam = 1; p.papa = 0; p.total = 0; p.bote = 0; p.boteT = 0; mae.x += 60; seguro = { x: mae.x0 - 60, y: chao(mae.x0 - 60) };
    presas = []; (G0.facil ? ['lib', 'lib', 'lib', 'lib', 'peixe', 'peixe', 'lag'] : ['lib', 'lib', 'lib', 'peixe', 'peixe', 'lag', 'lag']).forEach(function (q, i) { presas.push(presa(q, i)); });
    K.sfx('tada'); K.banner('🍽️ VAMOS CAÇAR COM A MAMÃ!', 2600); K.diz('Tens fome, meu bebé? Vamos caçar! Se comeres muito, ficas grande como eu!', true, 0.9);
  }
  function presa(q, i) {
    let x = 0; for (let k = 0; k < 20; k++) { x = q === 'peixe' ? rnd(lagoa.x0 + 70, lagoa.x1 - 70) : rnd(mae.x0 - 150, v.fim - 150); if (q === 'peixe' || (Math.abs(x - p.x) > 330 && (q === 'lib' || x < lagoa.x0 - 60 || x > lagoa.x1 + 60))) break; }
    return { q: q, x: x, y: 0, h: G0.facil ? rnd(34, 58) : rnd(80, 190), t: rnd(0, 6), s: Math.random() < 0.5 ? -1 : 1, st: 'calma', c: 0, f: 0, espera: rnd(0.4, 2) + (i || 0) * 0.2, vy: 0, cor: K.esc(['#3fa7d6', '#e0663f', '#7bc74d', '#c65bd0']) };
  }
  function bote() { if (p.boteT > 0 || p.tonto > 0) return; p.bote = 0.36; p.boteT = 0.85; p.vy = -300; p.chao = false; p.pl = null; p.boca = 0.5; K.sfx('whoosh'); }
  function comeu(q) {
    const n = q.q === 'lag' ? 2 : 1, X = px(q.x), Y = py(q.y); p.papa += n; p.total += n; p.boca = 0.5; K.sfx('nham'); K.explode(X, Y, 9, ['#ffe08a', '#8fdc6a', '#fff'], 150); K.part(X, Y - 10, { txt: '+' + n, r: 26, vy: -70, vx: 0, d: 0.9 });
    if (q.q === 'lag') { K.sfx('boing'); q.st = 'livre'; q.t = 0; q.s = q.x > p.x ? 1 : -1; if (Math.random() < 0.6) K.diz(K.esc(['Apanhaste-me! Toma a fruta!', 'Ganhaste! Podes comer!']), false, 1.8); } else { q.fora = true; if (G0.facil) K.diz(NUM[(p.papa - 1) % 10] + '!', true, 1.3); else if (Math.random() < 0.25) K.diz(K.esc(['Boa caçada, meu bebé!', 'Nham, nham!', 'Que rápido que tu és!']), false, 0.9); }
    if (p.papa >= preciso()) cresceu();
  }
  function cresceu() {
    p.papa = 0; p.nivel++; p.mudou = 0.5; G.shake = 0.3; K.sfx('magia'); K.explode(px(p.x), py(p.y - 60), 34, ['#ffe08a', '#8fdc6a', '#fff', '#a8f0c0'], 320); G.addStars(2);
    if (p.nivel < 3) { K.banner('📏 CRESCESTE! JÁ ÉS ' + TAMANHOS[p.nivel] + '!', 2200); K.diz(p.nivel === 1 ? 'Olha para ti! Já cresceste! Come mais!' : 'Que grande que tu estás! Só falta um bocadinho!', true, 0.9); return; }
    fase = 'banquete'; ft = 0; p.d = 0; p.bote = 0; p.vx = p.vy = 0; p.y = chao(p.x); p.chao = true; p.pl = null; p.fome = 1; p.dir = 1; mae.alvo = clamp(p.x + 470, mae.x0 + 170, v.fim - 60); p.alvo = mae.alvo - 470; K.sfx('roar'); K.banner('🦕 JÁ ÉS GRANDE!', 2800); K.diz('Já és tão grande como eu! Agora vamos comer os dois!', true, 0.9);
  }
  function banquete(dt) {
    p.tam = lerp(p.tam, CRESCE[3], Math.min(1, dt * 3)); p.mudou = Math.max(0, (p.mudou || 0) - dt); p.boca = 0; const a = mae.alvo - mae.x; mae.x += clamp(a, -420 * dt, 420 * dt); mae.anda = Math.abs(a) > 4; mae.f += mae.anda ? dt * 9 : 0; mae.dir = mae.anda && a > 0 ? 1 : -1;
    const b = p.alvo - p.x; p.x += clamp(b, -300 * dt, 300 * dt); p.y = chao(p.x); p.vx = Math.abs(b) > 4 ? 200 : 0; if (p.vx) p.f += dt * 9;
    if (mae.anda || p.vx) { ft = Math.min(ft, 1); return; }
    const u = p.fome; p.fome = Math.max(0, p.fome - dt / 4.6); p.boca = Math.sin(tempo * 13) > 0 ? 0.2 : 0; if (Math.floor(u * 9) !== Math.floor(p.fome * 9)) { K.sfx('nham'); K.explode(px(p.x + 235), py(p.y - 30), 6, ['#ffd166', '#e0456b', '#8fdc6a'], 130); }
    if (p.fome <= 0) { fase = 'fim'; ft = 0; K.chuva(110); K.sfx('tada'); G.addStars(5); K.diz('Que barriga cheia! Gosto muito de ti, meu grandalhão!', true, 0.9); }
  }
  function caca(dt) {
    p.tam = lerp(p.tam, CRESCE[p.nivel], Math.min(1, dt * 3)); p.bote = Math.max(0, p.bote - dt); p.boteT = Math.max(0, p.boteT - dt);
    // a mamã vem atrás de nós
    const lado = p.x - mae.x, longe = 170 + 45 * gr(); if (Math.abs(lado) > longe + (mae.anda ? 0 : 90)) { mae.anda = true; mae.dir = lado > 0 ? 1 : -1; mae.x += mae.dir * Math.min(430, Math.abs(lado) * 1.5) * dt; mae.f += dt * 8; } else mae.anda = false;
    const g = gr(), alt = Q().alt * g * 1.12, raio = 34 * g + (p.bote > 0 ? 26 : 8) + (G0.facil ? 16 : 0), dif = G0.facil ? 0 : Math.min(1, 0.35 + G0.n * 0.09);
    for (const q of presas) {
      const ch = chao(q.x) || 0, dx = q.x - p.x, perto = Math.abs(dx); q.t += dt; let da = false;
      if (q.q === 'lib') {
        const medo = G0.facil ? 0 : (p.pontas ? 60 : 190) + 30 * g; if (perto < medo && q.c <= 0) { q.c = 1.1; q.s = dx > 0 ? 1 : -1; } q.c -= dt; q.x += q.s * (q.c > 0 ? 130 + 150 * dif : 40) * dt; if (G0.facil && perto > 260) { q.s = dx > 0 ? -1 : 1; q.x += q.s * 110 * dt; } else if (Math.random() < dt * 0.4 && q.c <= 0) q.s = -q.s; if (q.x < mae.x0 - 300) q.s = 1; if (q.x > v.fim - 90) q.s = -1; q.y = ch - q.h - Math.sin(q.t * 2.3) * 16; da = true;
      } else if (q.q === 'peixe') {
        if (q.espera > 0) { q.espera -= dt; q.y = ch + 30; if (q.espera <= 0) { q.vy = -(G0.facil ? 470 : 560); q.y = ch + 6; q.s = Math.random() < 0.5 ? -1 : 1; if (q.x < lagoa.x0 + 130) q.s = 1; if (q.x > lagoa.x1 - 130) q.s = -1; K.sfx('splash'); K.explode(px(q.x), py(ch), 7, ['#bfe9f5', '#fff'], 150); } }
        else { q.vy += 900 * dt; q.y += q.vy * dt; q.x += q.s * 75 * dt; da = true; if (q.y > ch + 12) { q.espera = rnd(0.8, 2.1) * (G0.facil ? 0.8 : 1); q.x = clamp(rnd(q.x - 200, q.x + 200), lagoa.x0 + 70, lagoa.x1 - 70); K.explode(px(q.x), py(ch), 5, ['#bfe9f5', '#fff'], 110); } }
      } else {      // o lagartinho: foge, cansa-se, e quando é apanhado larga a fruta e vai-se embora a rir
        q.y = ch - 12; if (q.st === 'livre') { q.x += q.s * 330 * dt; q.f += dt * 26; if (q.t > 1.5) q.fora = true; }
        else { const medo = G0.facil ? 90 : p.pontas ? 105 : 290; if (q.st === 'calma' && perto < medo) { q.st = 'foge'; q.c = G0.facil ? 0.7 : 1.5; q.s = dx > 0 ? 1 : -1; K.sfx('pop'); } if (q.st === 'foge') { q.c -= dt; q.x += q.s * (G0.facil ? 120 : 275 + 90 * dif + 15 * p.nivel) * dt; q.f += dt * 22; if (q.c <= 0) { q.st = 'cansado'; q.c = G0.facil ? 2 : 1; } } else if (q.st === 'cansado') { q.c -= dt; if (q.c <= 0) q.st = 'calma'; } if (q.x < mae.x0 - 300) { q.x = mae.x0 - 300; q.s = 1; } if (q.x > v.fim - 80) { q.x = v.fim - 80; q.s = -1; } da = true; }
      }
      if (da && perto < raio && q.y > p.y - alt - 12 && q.y < p.y + 20) { comeu(q); if (fase !== 'joga') return; }
    }
    for (let i = 0; i < presas.length; i++) if (presas[i].fora) presas[i] = presa(presas[i].q);
    if (p.chao && Math.abs(p.vx) > 90 && p.x > lagoa.x0 && p.x < lagoa.x1 && Math.random() < dt * 14) K.part(px(p.x + rnd(-20, 20)), py(p.y), { vx: rnd(-60, 60), vy: -120, r: 5, cor: '#dff6ff', d: 0.45 });
  }
  function desPresa(c, q, t) {
    c.save(); c.translate(q.x, q.y); c.scale(q.s * 1.15, 1.15);
    if (q.q === 'lib') { const a = Math.sin(t * 46 + q.t) * 0.35; c.fillStyle = 'rgba(225,245,255,.75)'; c.strokeStyle = 'rgba(90,130,160,.6)'; c.lineWidth = 0.8; [[-0.5, 22], [0.25, 24]].forEach(function (k) { [-1, 1].forEach(function (s) { c.save(); c.translate(6, -3); c.rotate(k[0] + s * a); c.beginPath(); c.ellipse(0, -k[1] / 2, 4, k[1] / 2, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }); }); D.tubo(c, 8, 0, -24, 3, 3.4, 1.4, q.cor); D.tubo(c, 4, 0, 10, 0, 5, 4.4, D.tom(q.cor, 0.75)); c.fillStyle = '#7a2f2f'; c.beginPath(); c.arc(16, -1, 4, 0, TAU); c.fill(); }
    else if (q.q === 'peixe') { if (q.espera <= 0) { c.rotate(clamp(q.vy * 0.0022, -1.1, 1.1)); const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#5f86a8'); g.addColorStop(1, '#eef6fa'); c.fillStyle = g; c.beginPath(); c.moveTo(20, 0); c.quadraticCurveTo(4, -13, -14, -2); c.lineTo(-27, -11); c.quadraticCurveTo(-21, 0, -27, 11); c.lineTo(-14, 2); c.quadraticCurveTo(4, 13, 20, 0); c.fill(); c.fillStyle = '#48698a'; c.beginPath(); c.moveTo(4, -7); c.lineTo(-6, -14); c.lineTo(-8, -5); c.fill(); c.fillStyle = '#14202a'; c.beginPath(); c.arc(12, -2, 1.9, 0, TAU); c.fill(); } }
    else { const k = q.st === 'foge' || q.st === 'livre' ? 1 : 0, cor = '#7f9b3a'; [[-9, 0], [7, 2]].forEach(function (l) { [0, Math.PI].forEach(function (a) { const s = Math.sin(q.f + l[1] + a) * 7 * k; D.tubo(c, l[0], 2, l[0] + s + 2, 11, 2.6, 1.7, D.tom(cor, a ? 0.7 : 1)); }); }); D.tubo(c, -12, 1, -38, 6 + Math.sin(t * 9) * 3, 5, 1, cor); D.tubo(c, -12, 0, 12, -1, 6, 5.4, cor); D.tubo(c, 14, -4, 25, -4, 5, 3, cor); c.fillStyle = '#1b1710'; c.beginPath(); c.arc(19, -7, 1.6, 0, TAU); c.fill();
      if (q.st !== 'livre') { c.fillStyle = '#e8963a'; c.beginPath(); c.arc(-1, -15, 9.5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-4, -18, 2.6, 0, TAU); c.fill(); c.fillStyle = '#4f9a3c'; c.beginPath(); c.ellipse(3, -25, 6, 2.6, -0.4, 0, TAU); c.fill(); } if (q.st === 'cansado') { c.fillStyle = '#8fd4ff'; c.beginPath(); c.arc(27, -15 + (t * 20 % 8), 2.6, 0, TAU); c.fill(); } }
    c.restore();
  }
  function desLagoa(c, x0, x1, t) {
    if (lagoa.x1 < x0 || lagoa.x0 > x1) return; const m = (lagoa.x0 + lagoa.x1) / 2, w = (lagoa.x1 - lagoa.x0) / 2, y = chao(m), g = c.createLinearGradient(0, y - 10, 0, y + 46); g.addColorStop(0, '#8fd8ea'); g.addColorStop(1, '#2f7fa3'); c.fillStyle = '#c9b483'; c.beginPath(); c.ellipse(m, y + 18, w + 16, 33, 0, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(m, y + 18, w, 26, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const X = m + (i - 2.5) * w * 0.29 + Math.sin(t + i) * 9; c.beginPath(); c.ellipse(X, y + 10 + (i % 3) * 9, 24, 3, 0, 0, Math.PI); c.stroke(); } for (const q of presas) if (q.q === 'peixe' && q.espera > 0 && q.espera < 0.7) { c.beginPath(); c.ellipse(q.x, y + 8, 34 * (1 - q.espera), 6, 0, 0, TAU); c.stroke(); }
  }
  function desComida(c, x, y, u) {      // o monte do banquete vai ficando mais pequeno
    const n = Math.ceil(20 * u); for (let i = 0; i < n; i++) { const l = i < 8 ? 0 : i < 14 ? 1 : i < 18 ? 2 : 3, k = i - [0, 8, 14, 18][l], m = [8, 6, 4, 2][l], X = x + (k - (m - 1) / 2) * 19, Y = y - 9 - l * 16; c.fillStyle = ['#e8963a', '#d6405f', '#8bbf3f', '#f2cf4a'][(i * 7) % 4]; c.beginPath(); c.arc(X, Y, 10.5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(X - 3, Y - 4, 2.8, 0, TAU); c.fill(); }
  }
  function px(x) { return G.W * 0.5 + (x - cam.x) * cam.k; }
  function py(y) { return G.H * 0.5 + (y - cam.y) * cam.k; }

  S.update = function (dt) {
    tempo += dt; ft += dt; K.comeca(dt);
    const toque = K.taps.length > 0;
    if (fase === 'cor') {
      for (let i = 0; i < 5; i++) if (K.tocou('cor' + i)) { corI = i; K.sfx('pop'); K.diz(CORES[i][1] + '!'); }
      if (G.input.justPressed('left')) corI = (corI + 4) % 5; if (G.input.justPressed('right')) corI = (corI + 1) % 5;
      if ((ft > 0.5 && (K.tocou('salta') || K.tocou('chama')))) nasce(G0.facil); else if (K.tocou('facil')) nasce(true); else if (K.tocou('dificil')) nasce(false);
    } else if (fase === 'nasce') { if (ft > 1.7) { fase = 'joga'; ft = 0; K.banner(G0.facil ? '👆 TOCA PARA ANDAR!' : '👣 SEGUE AS PEGADAS DA MAMÃ', 2600); if (G0.facil) K.diz('Toca no ecrã, para o dinossauro andar!', true); } }
    else if (fase === 'joga') joga(dt);
    else if (fase === 'abraco') { plataformas(dt); if (ft < 0.9) { p.x = lerp(p.x, mae.x - 62, dt * 3); p.f += dt * 9; } if (Math.random() < dt * 9) K.part(px(mae.x - 40 + rnd(-90, 90)), py(mae.y - 90), { txt: K.esc(['💚', '💛', '❤️']), r: rnd(16, 30), vy: -80, vx: rnd(-20, 20), d: 1.6 }); if (ft > 5) { if (!G0.facil) G0.n++; K.guarda(GUARDA, G0); vale(); } }
    else if (fase === 'banquete') banquete(dt);
    else if (fase === 'fim' && ft > 1 && (K.tocou('outra') || K.tocou('salta') || toque)) { nova(); fase = 'nasce'; ft = 0; K.sfx('quebra'); }
    zT = Math.max(0, zT - dt);
    // a câmara: mostra mais do que vem à frente
    const deitado = G.W > G.H, k = (deitado ? G.H / 560 : Math.min(G.W / 470, G.H / 760)) * (cam && cam.z ? cam.z : 1), tx = p.x + (fase === 'joga' ? p.dir * 40 + (p.mama ? 0 : 70) : p.mama ? 235 : 40) / 1, ty = p.y - (deitado ? 95 : 10);
    if (!cam) cam = { x: tx, y: ty, k: k, z: 1 }; cam.z = lerp(cam.z, (Q().alt > 100 && fase === 'joga' ? 0.84 : 1) * (p.mama ? ZOOM[p.nivel] : 1), Math.min(1, dt * 3)); cam.k = k; cam.x = lerp(cam.x, tx, Math.min(1, dt * 4)); cam.y = lerp(cam.y, ty, Math.min(1, dt * (Math.abs(ty - cam.y) > 200 ? 7 : 3.5))); cam.x = Math.max(cam.x, G.W / 2 / k + 10);
    K.acaba();
  };

  /* ---------------- desenhar: plantas e fundos feitos uma vez e guardados ---------------- */
  const folhas = G.cofre({});
  function planta(t) {
    if (folhas[t]) return folhas[t]; const q = document.createElement('canvas'); q.width = 300; q.height = 460; const c = q.getContext('2d'); c.translate(150, 452); c.lineCap = 'round';
    const tr = function (w, h, a, b) { const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, a); g.addColorStop(0.35, b); g.addColorStop(1, a); c.fillStyle = g; c.beginPath(); c.moveTo(-w, 6); c.quadraticCurveTo(-w * 0.5, -h * 0.4, -w * 0.4, -h); c.lineTo(w * 0.4, -h); c.quadraticCurveTo(w * 0.5, -h * 0.4, w, 6); c.closePath(); c.fill(); };
    const fronde = function (x, y, a, l, cor) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = cor; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.22, l, l * 0.16); c.stroke(); for (let i = 1; i < 15; i++) { const u = i / 15, xx = u * l, yy = -0.44 * l * u * (1 - u) + l * 0.16 * u * u, m = Math.sin(u * 2.7 + 0.35) * l * 0.2; c.lineWidth = 4.6 * (1 - u * 0.5); c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + m * 0.4, yy + m * 0.3, xx + m * 0.45, yy + m); c.moveTo(xx, yy); c.quadraticCurveTo(xx + m * 0.5, yy - m * 0.2, xx + m * 0.75, yy - m * 0.62); c.stroke(); } c.restore(); };
    if (t === 'conifera') { tr(15, 440, '#4b3422', '#8a6444'); for (let i = 0; i < 13; i++) { const y = -130 - i * 24, l = 118 - i * 8; [-1, 1].forEach(function (s) { const g = c.createLinearGradient(0, y - 20, 0, y + 30); g.addColorStop(0, '#4f8f4c'); g.addColorStop(1, '#1f4d33'); c.fillStyle = g; c.beginPath(); c.moveTo(0, y - 22); c.quadraticCurveTo(s * l * 0.6, y - 14, s * l, y + 22 + (i % 2) * 8); c.quadraticCurveTo(s * l * 0.7, y + 12, s * l * 0.62, y + 26); c.quadraticCurveTo(s * l * 0.4, y + 8, s * l * 0.3, y + 24); c.quadraticCurveTo(s * 10, y + 10, 0, y + 12); c.fill(); }); } }
    else if (t === 'feto') { tr(13, 250, '#3d2b1c', '#7d5b3b'); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(-9, -14 - i * 15); c.lineTo(9, -20 - i * 15); c.stroke(); } for (let i = 0; i < 11; i++) fronde(0, -250, -Math.PI + 0.1 + i * 0.295, 120 + (i % 3) * 12, i % 2 ? '#3f8f45' : '#2c6d3c'); }
    else if (t === 'cica') { tr(20, 60, '#4a3524', '#7e5f42'); for (let i = 0; i < 11; i++) fronde(0, -58, -Math.PI + 0.05 + i * 0.304, 92, i % 2 ? '#6fa53f' : '#4a8238'); c.fillStyle = '#c98a3b'; c.beginPath(); c.ellipse(0, -76, 9, 17, 0, 0, TAU); c.fill(); }
    else if (t === 'cana') { for (let i = 0; i < 9; i++) { const x = -44 + i * 11, h = 130 + (i * 37 % 60); c.strokeStyle = i % 2 ? '#6d8f3c' : '#4f7434'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x + 4, -h * 0.5, x + (i - 4) * 3, -h); c.stroke(); if (i % 2) { c.fillStyle = '#6b4327'; c.beginPath(); c.ellipse(x + (i - 4) * 3, -h - 14, 6, 19, 0.05, 0, TAU); c.fill(); } } }
    else if (t === 'seca') { c.strokeStyle = '#4a3530'; const r = function (x, y, a, l, w) { if (w < 1.6) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); r(X, Y, a - 0.42, l * 0.74, w * 0.64); r(X, Y, a + 0.36, l * 0.7, w * 0.6); }; r(0, 4, -1.62, 86, 17); }
    else if (t === 'rocha') { [[-30, 58, '#8d8a86'], [34, 40, '#79767a']].forEach(function (k) { const g = c.createLinearGradient(k[0] - 40, -k[1] * 1.5, k[0] + 40, 10); g.addColorStop(0, D.tom(k[2], 1.35)); g.addColorStop(1, D.tom(k[2], 0.5)); c.fillStyle = g; c.beginPath(); c.moveTo(k[0] - k[1], 6); c.lineTo(k[0] - k[1] * 0.8, -k[1] * 0.7); c.lineTo(k[0] - k[1] * 0.2, -k[1] * 1.25); c.lineTo(k[0] + k[1] * 0.5, -k[1] * 1.02); c.lineTo(k[0] + k[1], 6); c.closePath(); c.fill(); }); }
    else if (t === 'cristal') { [[-34, 90, -0.3, '#58c4e8'], [0, 150, 0.04, '#9a7bff'], [32, 100, 0.34, '#4fe0c0']].forEach(function (k) { c.save(); c.translate(k[0], 4); c.rotate(k[2]); c.shadowColor = k[3]; c.shadowBlur = 26; const g = c.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, D.tom(k[3], 1.6)); g.addColorStop(0.5, k[3]); g.addColorStop(1, D.tom(k[3], 0.55)); c.fillStyle = g; c.beginPath(); c.moveTo(-15, 0); c.lineTo(-17, -k[1] * 0.75); c.lineTo(0, -k[1]); c.lineTo(17, -k[1] * 0.75); c.lineTo(15, 0); c.closePath(); c.fill(); c.restore(); }); }
    else { [[-28, 60, 30], [12, 104, 44], [48, 46, 24]].forEach(function (k) { tubinho(c, k[0], k[1]); c.shadowColor = '#7ef0d0'; c.shadowBlur = 30; const g = c.createLinearGradient(0, -k[1] - k[2], 0, -k[1] + 8); g.addColorStop(0, '#b9fff0'); g.addColorStop(1, '#2f9f9a'); c.fillStyle = g; c.beginPath(); c.moveTo(k[0] - k[2], -k[1] + 6); c.bezierCurveTo(k[0] - k[2], -k[1] - k[2] * 1.2, k[0] + k[2], -k[1] - k[2] * 1.2, k[0] + k[2], -k[1] + 6); c.quadraticCurveTo(k[0], -k[1] + 14, k[0] - k[2], -k[1] + 6); c.fill(); c.shadowBlur = 0; }); }
    return (folhas[t] = q);
  }
  function tubinho(c, x, h) { c.fillStyle = '#cfe8e0'; c.beginPath(); c.moveTo(x - 7, 4); c.quadraticCurveTo(x - 2, -h * 0.5, x - 5, -h); c.lineTo(x + 5, -h); c.quadraticCurveTo(x + 3, -h * 0.5, x + 8, 4); c.closePath(); c.fill(); }
  const fundos = G.cofre({});
  function fundo(z) {
    if (fundos[z]) return fundos[z]; const q = document.createElement('canvas'); q.width = 1400; q.height = 420; const c = q.getContext('2d'), cor = ZONAS[z].longe;
    [[0.9, 120, 1.22], [0.62, 220, 1]].forEach(function (k, n) {
      const g = c.createLinearGradient(0, 60, 0, 420); g.addColorStop(0, D.tom(cor, k[2])); g.addColorStop(1, D.tom(cor, z === 3 ? 0.7 : 1.45)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 420);
      for (let x = 0; x <= 1400; x += 10) { const u = x / 1400 * TAU, pico = z === 4 || z === 2 ? Math.abs(Math.sin(u * (3 + n))) * 130 : Math.sin(u * (3 + n)) * 34 + Math.sin(u * 7) * 14; c.lineTo(x, 60 + k[1] - pico * (z === 4 ? 1.1 : 0.9)); } c.lineTo(1400, 420); c.closePath(); c.fill();
      if (z !== 3) for (let i = 0; i < 26; i++) { const x = (i * 137 + n * 60) % 1320 + 20, s = 0.16 + n * 0.12 + (i % 4) * 0.02; c.globalAlpha = 0.35 + n * 0.2; c.drawImage(planta(['conifera', 'feto', 'seca', 'cristal', 'conifera'][z]), x, 60 + k[1] + 62 + (i % 5) * 9 - 460 * s, 300 * s, 460 * s); c.globalAlpha = 1; }
    });
    if (z === 2) { const g = c.createLinearGradient(0, 20, 0, 330); g.addColorStop(0, '#7a4650'); g.addColorStop(1, '#c98f88'); c.fillStyle = g; c.beginPath(); c.moveTo(430, 330); c.quadraticCurveTo(600, 230, 660, 40); c.lineTo(760, 40); c.quadraticCurveTo(820, 230, 990, 330); c.fill(); c.fillStyle = '#ff9a4a'; c.beginPath(); c.ellipse(710, 40, 50, 9, 0, 0, TAU); c.fill(); c.strokeStyle = '#ff8a3a'; c.lineWidth = 9; c.beginPath(); c.moveTo(700, 44); c.quadraticCurveTo(690, 120, 712, 180); c.stroke(); }
    if (z === 3) { c.fillStyle = '#23264a'; for (let i = 0; i < 30; i++) { const x = i * 47 + 10, h = 40 + (i * 53 % 90); c.beginPath(); c.moveTo(x - 16, 0); c.lineTo(x + 16, 0); c.lineTo(x, h); c.fill(); } }
    return (fundos[z] = q);
  }
  function mist(a, b, k) { const f = function (s, i) { return parseInt(s.slice(i, i + 2), 16); }; return 'rgb(' + [1, 3, 5].map(function (i) { return Math.round(lerp(f(a, i), f(b, i), k)); }).join(',') + ')'; }
  const estZ = { a: 0, b: 0, k: 1 };
  function ceu(c, t) {
    const W = G.W, H = G.H, z = zona(p.x); if (z !== estZ.b) { estZ.a = estZ.b; estZ.b = z; estZ.k = 0; } estZ.k = Math.min(1, estZ.k + 0.02); const A = ZONAS[estZ.a], B = ZONAS[estZ.b], k = estZ.k;
    const g = c.createLinearGradient(0, 0, 0, H * 0.85); g.addColorStop(0, mist(A.ceu[0], B.ceu[0], k)); g.addColorStop(1, mist(A.ceu[1], B.ceu[1], k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (z !== 3) { G.gfx.sun(c, W * 0.78, H * 0.2, 24, t); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.29 + t * 0.004 - cam.x * 0.00003) % 1.2 + 1.2) % 1.2 * W - W * 0.1, H * (0.1 + 0.07 * i), 26 + i * 5, 0.8); }
    const l = Math.max(W, H * 1.1) * 1.05, a = l * 0.3, y = H * 0.66 - a * 0.62 - clamp(cam.y * 0.02, -20, 40) + 30; [[estZ.a, 1 - k], [estZ.b, k]].forEach(function (q) { if (q[1] < 0.02) return; c.globalAlpha = q[1]; const im = fundo(q[0]), o = ((-cam.x * 0.12 * cam.k) % l + l) % l; for (let x = o - l; x < W; x += l) c.drawImage(im, x, y, l + 1, a * 1.0); c.fillStyle = D.tom(ZONAS[q[0]].longe, q[0] === 3 ? 0.7 : 1.45); c.fillRect(0, y + a - 1, W, H); c.globalAlpha = 1; });
  }
  function terreno(c, x0, x1, yb, t) {
    for (const b of agua) if (b.x1 > x0 && b.x0 < x1) { const la = b.z === 2, yy = b.y + 84, g = c.createLinearGradient(0, yy, 0, yy + 260); g.addColorStop(0, la ? '#e0934a' : b.z === 1 ? '#7f9a5a' : b.z === 3 ? '#3f6fb0' : '#4fb0cf'); g.addColorStop(1, la ? '#5a2a26' : '#17364a'); c.fillStyle = ZONAS[b.z].terra[1]; c.fillRect(b.x0 - 2, b.y + 30, b.x1 - b.x0 + 4, yb - b.y); c.fillStyle = g; c.beginPath(); c.moveTo(b.x0 - 2, yb); for (let x = b.x0 - 2; x <= b.x1 + 2; x += 14) c.lineTo(x, yy + Math.sin(x * 0.05 + t * 2) * 3); c.lineTo(b.x1 + 2, yb); c.closePath(); c.fill(); if (!la && G.real && G.real.espelho) G.real.espelho(c, yy + 2, b.x0, b.x1, yy + 150, 0.5); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); for (let x = b.x0; x <= b.x1; x += 14) c.lineTo(x, yy + Math.sin(x * 0.05 + t * 2) * 3); c.stroke(); }
    for (const s of segs) {
      if (s.x1 < x0 || s.x0 > x1) continue; const Z = ZONAS[s.z], a = Math.max(s.x0, x0 - 20), b = Math.min(s.x1, x1 + 20), g = c.createLinearGradient(0, s.y, 0, s.y + 420); g.addColorStop(0, Z.terra[0]); g.addColorStop(1, Z.terra[1]);
      const topo = function () { for (let x = a; x < b; x += 16) c.lineTo(x, alturaS(s, x)); c.lineTo(b, alturaS(s, Math.min(b, s.x1 - 0.01))); };
      c.fillStyle = g; c.beginPath(); c.moveTo(a, yb); topo(); c.lineTo(b, yb); c.closePath(); c.fill();
      // pedras e camadas de terra
      c.fillStyle = 'rgba(255,240,215,.12)'; for (let i = Math.floor(a / 74); i * 74 < b; i++) { const h = Math.abs(Math.sin(i * 12.9 + s.i) * 4375) % 1, xx = i * 74 + h * 40; if (xx < s.x0 + 22 || xx > s.x1 - 22) continue; c.beginPath(); c.ellipse(xx, s.y + 46 + h * 150, 11 + h * 13, 6 + h * 7, h, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 5; for (let j = 1; j < 4; j++) { c.beginPath(); for (let x = a; x <= b; x += 40) c.lineTo(x, s.y + j * 66 + Math.sin(x * 0.02 + j * 2) * 9); c.stroke(); }
      // a relva: uma faixa e tufos
      c.lineJoin = 'round'; c.strokeStyle = D.tom(Z.relva, 0.62); c.lineWidth = 17; c.beginPath(); c.moveTo(a, alturaS(s, a) + 7); for (let x = a; x < b; x += 16) c.lineTo(x, alturaS(s, x) + 7); c.lineTo(b, s.y + 7); c.stroke(); c.strokeStyle = Z.relva; c.lineWidth = 9; c.beginPath(); c.moveTo(a, alturaS(s, a) + 3); for (let x = a; x < b; x += 16) c.lineTo(x, alturaS(s, x) + 3); c.lineTo(b, s.y + 3); c.stroke();
      c.lineWidth = 2; c.strokeStyle = D.tom(Z.relva, 1.18); c.beginPath(); for (let i = Math.ceil(a / 13); i * 13 < b; i++) { const h = Math.abs(Math.sin(i * 7.7) * 913) % 1, x = i * 13, y = alturaS(s, x); c.moveTo(x, y + 2); c.quadraticCurveTo(x + 1, y - 5 - h * 5, x + 4 * (h - 0.5) + Math.sin(t * 1.6 + x * 0.02) * 2, y - 8 - h * 8); } c.stroke();
    }
    for (const l of lamas) if (l.x1 > x0 && l.x0 < x1) { c.fillStyle = '#5a4526'; c.beginPath(); c.ellipse((l.x0 + l.x1) / 2, l.y + 9, (l.x1 - l.x0) / 2, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#7b6238'; c.beginPath(); c.ellipse((l.x0 + l.x1) / 2, l.y + 6, (l.x1 - l.x0) / 2 - 12, 10, 0, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i * 0.37) % 1; c.fillStyle = 'rgba(200,170,110,' + (0.7 * (1 - u)) + ')'; c.beginPath(); c.arc(lerp(l.x0, l.x1, (i + 0.7) / 5.4), l.y + 5, 3 + u * 9, 0, TAU); c.fill(); } }
  }
  function desPlat(c, q, t) {
    const w = q.w, x = q.x, y = q.y;
    if (q.t === 'ponte' && G0.facil) {
      const a = x - w / 2, n = 9, l = w / n; c.strokeStyle = '#6b4a2b'; c.lineWidth = 7; for (const e of [0.02, 0.5, 0.98]) { const X = a + w * e, Y = chao(clamp(X, a + 5, a + w - 5)) || y; c.beginPath(); c.moveTo(X, Y + 10); c.lineTo(X, Y - 46); c.stroke(); }
      c.strokeStyle = '#d9b583'; c.lineWidth = 5; for (let i = 0; i < 2; i++) { const X = a + w * (0.02 + 0.48 * i), Y = chao(clamp(X, a + 5, a + w - 5)) || y; c.beginPath(); c.moveTo(X, Y - 42); c.quadraticCurveTo(X + w * 0.24, Y - 22, X + w * 0.48, (chao(clamp(X + w * 0.48, a + 5, a + w - 5)) || y) - 42); c.stroke(); }
      for (let i = 0; i < n; i++) { const Y = chao(a + (i + 0.5) * l) || y; c.fillStyle = i % 2 ? '#b98a55' : '#a67644'; K.rr(c, a + i * l + 1, Y - 2, l - 2, 16, 4); c.fill(); }
      return;
    }
    if (q.t === 'folha') { c.strokeStyle = '#4d7a35'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y + 8); c.quadraticCurveTo(x + 14, y + 90, x - 4, y + 330); c.stroke(); const g = c.createLinearGradient(0, y - 6, 0, y + 24); g.addColorStop(0, '#8fcf58'); g.addColorStop(1, '#2f6d34'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2 - 14, y - 7); c.quadraticCurveTo(x, y + 6, x + w / 2 + 14, y - 7); c.quadraticCurveTo(x + w * 0.3, y + 26, x, y + 22); c.quadraticCurveTo(x - w * 0.3, y + 26, x - w / 2 - 14, y - 7); c.fill(); c.strokeStyle = '#d3f0a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2 - 8, y - 4); c.quadraticCurveTo(x, y + 9, x + w / 2 + 8, y - 4); c.stroke(); }
    else if (q.t === 'tronco' || q.t === 'jangada') { const n = q.t === 'jangada' ? 3 : 1; for (let i = 0; i < n; i++) { const g = c.createLinearGradient(0, y - 2 + i * 7, 0, y + 24 + i * 7); g.addColorStop(0, '#a67c4e'); g.addColorStop(1, '#4d351f'); c.fillStyle = g; K.rr(c, x - w / 2 + i * 5, y - 2 + i * 7, w - i * 10, 22, 11); c.fill(); } c.fillStyle = '#d9b583'; c.beginPath(); c.ellipse(x + w / 2 - 6, y + 9, 6, 10, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a6238'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x + w / 2 - 6, y + 9, 3, 5.4, 0, 0, TAU); c.stroke(); if (q.af > 0.3) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x, y + 18, w / 2 + 10 * q.af, 6, 0, 0, TAU); c.stroke(); } }
    else if (q.t === 'ptera') { c.save(); c.translate(x, y + 14); c.scale((q.s || 1) * 1.15, 1.15); D.ptera(c, { t: t + x * 0.001 }); c.restore(); }
    else if (q.t === 'galho' || q.t === 'cristal' || q.t === 'elev') { const cr = q.t !== 'galho', g = c.createLinearGradient(0, y - 4, 0, y + 34); g.addColorStop(0, cr ? '#b6a8ff' : '#a39a90'); g.addColorStop(1, cr ? '#3b2f86' : '#4a443f'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2 - 6, y - 2); c.lineTo(x + w / 2 + 6, y - 2); c.lineTo(x + w * 0.3, y + 24); c.lineTo(x + 4, y + 36); c.lineTo(x - w * 0.32, y + 22); c.closePath(); c.fill(); c.fillStyle = cr ? 'rgba(255,255,255,.6)' : '#7fae5c'; c.fillRect(x - w / 2 - 6, y - 3, w + 12, 4); if (q.t === 'elev') { c.fillStyle = 'rgba(160,140,255,.25)'; c.beginPath(); c.moveTo(x - 26, y + 30); c.lineTo(x + 26, y + 30); c.lineTo(x + 8, y + 110); c.lineTo(x - 8, y + 110); c.fill(); } }
  }
  function desBebe(c, x, y, dir, f, k, cor, esc, o) { c.save(); c.translate(x, y); c.scale(dir * esc, esc); D.maia(c, Object.assign({ f: f, k: k, cor: cor, bebe: true, t: tempo }, o || {})); c.restore(); }
  function desOvo(c, x, y, e, cor) { c.save(); c.translate(x, y); c.rotate(Math.sin(tempo * 5) * 0.06); const g = c.createRadialGradient(-6 * e, -30 * e, 2, 0, -20 * e, 30 * e); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#cdb98a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -21 * e, 16 * e, 22 * e, 0, 0, TAU); c.fill(); c.fillStyle = cor; [[-6, -28, 4], [5, -18, 5], [-4, -10, 3], [6, -33, 3]].forEach(function (q) { c.globalAlpha = 0.6; c.beginPath(); c.arc(q[0] * e, q[1] * e, q[2] * e, 0, TAU); c.fill(); c.globalAlpha = 1; }); c.restore(); }
  function ninho(c, x, y, s) { c.strokeStyle = '#7a5a34'; c.lineWidth = 5; for (let i = 0; i < 26; i++) { const a = i * 0.7; c.strokeStyle = i % 3 ? '#8a673c' : '#b08d56'; c.beginPath(); c.moveTo(x - s + (i / 26) * s * 2, y + 2 - Math.sin(i / 26 * Math.PI) * -4); c.lineTo(x - s + (i / 26) * s * 2 + Math.cos(a) * 34, y - 9 - Math.abs(Math.sin(a)) * 13); c.stroke(); } }
  const CEL = 0.62;

  S.draw = function (c, t) {
    if (G.real) G.real.segue((cam ? cam.x * cam.k : 0), 0);      // as texturas do chão andam com o mundo
    const sa = K.desenha(), W = G.W, H = G.H, cor = CORES[corI][0]; if (!cam) return; ceu(c, t);
    const x0 = cam.x - W / 2 / cam.k, x1 = cam.x + W / 2 / cam.k, yb = cam.y + H / 2 / cam.k + 20;
    c.save(); c.translate(W / 2, H / 2); c.scale(cam.k, cam.k); c.translate(-cam.x, -cam.y);
    const plantas = function (tras) { for (const d of dec) if (d.tr === tras && d.x > x0 - 190 && d.x < x1 + 190) { const y = chao(d.x); if (y === null) continue; const s = d.s * (d.t === 'rocha' ? 0.55 : d.t === 'cana' || d.t === 'cica' ? 0.62 : 0.78) * (tras ? 1 : 0.42), im = planta(d.t); c.save(); c.translate(d.x, y + 6); c.transform(1, 0, Math.sin(t * 0.9 + d.x) * (d.t === 'rocha' || d.t === 'cristal' ? 0 : 0.014), 1, 0, 0); c.drawImage(im, -150 * s, -452 * s, 300 * s, 460 * s); c.restore(); } };
    plantas(true);
    for (const a of amigos) if (a.t === 'brachio' && a.x + 500 > x0 && a.x - 400 < x1) { c.save(); c.translate(a.x, a.y + 3); D.brachio(c, { t: t, hx: a.pl.x - a.x, hy: a.pl.y - a.y + 13, folha: a.st === 'come' }); c.restore(); }
    for (const r of rexes) if (r.x1 + 200 > x0 && r.x0 - 200 < x1) { c.save(); c.translate((r.x0 + r.x1) / 2 + 10, r.y + 3); D.rex(c, { t: t, acorda: r.ac }); c.restore(); }
    terreno(c, x0, x1, yb, t);
    // o ninho e a casca de onde o bebé saiu
    if (x0 < 330) { ninho(c, 150, 2, 78); }
    for (const q of pegadas) if (q.x > x0 - 60 && q.x < x1 + 60) { const y = chao(q.x); c.save(); c.translate(q.x, y + 5); c.scale(1, 0.42); c.fillStyle = q.ok ? 'rgba(255,214,102,.95)' : 'rgba(40,24,12,.6)'; if (q.ok) { c.shadowColor = '#ffd166'; c.shadowBlur = 14; } [-0.5, 0, 0.5].forEach(function (a) { c.save(); c.rotate(a); c.beginPath(); c.ellipse(20, 0, 19, 7, 0, 0, TAU); c.fill(); c.restore(); }); c.beginPath(); c.ellipse(-4, 0, 15, 12, 0, 0, TAU); c.fill(); c.restore(); }
    for (const g of geis) if (g.x > x0 - 100 && g.x < x1 + 100) { c.fillStyle = '#5a4038'; c.beginPath(); c.ellipse(g.x, g.y + 4, 44, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#ffc27a'; c.beginPath(); c.ellipse(g.x, g.y + 2, 27, 6, 0, 0, TAU); c.fill(); const n = g.on ? 16 : g.av ? 5 : 2; for (let i = 0; i < n; i++) { const u = (t * (g.on ? 2.2 : 0.8) + i / n) % 1, h = g.on ? 330 : 50; c.fillStyle = 'rgba(255,255,255,' + (0.62 * (1 - u)) + ')'; c.beginPath(); c.arc(g.x + Math.sin(i * 9 + t * 3) * 14 * (0.4 + u), g.y - u * h, 10 + u * 30, 0, TAU); c.fill(); } }
    for (const q of plats) if (q.x > x0 - 150 && q.x < x1 + 150) desPlat(c, q, t);
    for (const b of blocos) if (b.x + 400 > x0 && b.x - 200 < x1) { const u = b.cai || 0; c.save(); c.translate(lerp(b.x + b.dx, b.cova.x, u), lerp(b.y - b.h / 2, b.cova.y + b.h * 0.5 + 2, u * u)); c.rotate(b.a); c.scale(lerp(1, 1.66, u), 1); const g = c.createRadialGradient(-26, -34, 8, 0, 0, b.h * 0.62); g.addColorStop(0, '#cbbfae'); g.addColorStop(1, '#5e534b'); c.fillStyle = g; c.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = b.h / 2 * (0.93 + 0.09 * Math.sin(i * 2.6)); c.lineTo(Math.cos(a) * r * (u ? 1 : 0.86), Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, -40); c.lineTo(-6, -8); c.lineTo(-20, 26); c.moveTo(20, -20); c.lineTo(34, 16); c.stroke(); c.restore(); if (u >= 1) { c.fillStyle = ZONAS[2].relva; c.fillRect(b.cova.x - b.cova.w / 2, b.cova.y - 2, b.cova.w, 9); } }
    for (const a of amigos) if (a.t === 'trice' && a.x + 200 > x0 && a.x - 200 < x1) { c.save(); c.translate(a.x, a.y + 3); D.trice(c, { t: t, f: a.f, k: a.st === 'vai' ? 1 : 0, baixa: a.st === 'come' ? 0.7 : a.st === 'vai' ? 0.5 : 0 }); c.restore(); }
    for (const b of bagas) if (!b.ok && b.x > x0 - 20 && b.x < x1 + 20) { const y = b.y + Math.sin(t * 3 + b.x) * 3; c.fillStyle = '#c9274f'; [[-4, 2], [4, 3], [0, -3], [0, 7]].forEach(function (q, i) { c.fillStyle = i % 2 ? '#e0456b' : '#b81f47'; c.beginPath(); c.arc(b.x + q[0], y + q[1], 5.4, 0, TAU); c.fill(); }); c.fillStyle = '#4f9a3c'; c.beginPath(); c.ellipse(b.x + 3, y - 9, 6, 3, -0.5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(b.x - 2, y - 4, 1.6, 0, TAU); c.fill(); }
    for (const o of ovos) if (!o.ok && o.x > x0 - 40 && o.x < x1 + 40) { c.fillStyle = 'rgba(255,240,160,.3)'; c.beginPath(); c.arc(o.x, o.y - 20, 36 + Math.sin(t * 4) * 4, 0, TAU); c.fill(); ninho(c, o.x, o.y, 22); desOvo(c, o.x, o.y, 1, '#8a6fd0'); }
    for (const q of pedras) { c.fillStyle = 'rgba(30,10,5,' + (0.5 - q.t * 0.25) + ')'; c.beginPath(); c.ellipse(q.x, q.y + 3, 34 - q.t * 12, 7, 0, 0, TAU); c.fill(); c.save(); c.translate(q.x + q.t * 60, q.y - 14 - q.t * 430); c.rotate(q.a); c.fillStyle = '#7a5248'; c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(Math.cos(i / 7 * TAU) * (15 + (i % 3) * 3), Math.sin(i / 7 * TAU) * (15 + (i % 2) * 3)); c.closePath(); c.fill(); c.restore(); }
    if (mae.x0 + 260 > x0 && mae.x0 - 200 < x1) ninho(c, mae.x0 + 40, chao(mae.x0 + 40) + 3, 150);
    if (p.mama) { desLagoa(c, x0, x1, t); for (const q of presas) if (q.x > x0 - 60 && q.x < x1 + 60) desPresa(c, q, t); }
    // a mãe, à espera no ninho
    if (mae.x + 200 > x0 && mae.x - 300 < x1) { const ab = fase === 'abraco' || fase === 'fim', y = chao(mae.x); c.save(); c.translate(mae.x + (p.mama ? 0 : 60), y + 2); c.scale(1.75 * mae.dir, 1.75); D.maia(c, { f: mae.f, k: mae.anda ? 0.9 : 0, t: t, cor: D.tom(cor, 0.92), baixa: fase === 'banquete' && !mae.anda ? 1.3 + Math.sin(t * 7) * 0.12 : fase === 'fim' ? 0.2 : ab ? clamp(ft, 0, 1) * 0.72 : 0.1 + Math.sin(t) * 0.05, boca: ab && ft < 1.6 ? 0.6 : 0 }); c.restore(); }
    // os irmãos, em fila atrás
    irmaos.forEach(function (q, i) { const r = rasto[Math.min(rasto.length - 1, (i + 1) * 13)]; if (!r || fase === 'nasce') return; desBebe(c, fase === 'abraco' ? mae.x - 110 - i * 46 : p.mama && fase !== 'joga' ? p.x - 190 - i * 56 : r[0], fase === 'abraco' ? chao(mae.x - 110 - i * 46) - Math.abs(Math.sin(ft * 6 + i)) * 12 : p.mama && fase !== 'joga' ? chao(p.x - 190 - i * 56) - Math.abs(Math.sin(ft * 6 + i)) * 12 : r[1], r[2], r[3] + i, r[4] && Math.abs(p.vx) < 20 ? 0 : 1, q.cor, CEL * 0.66); });
    // o bebé
    if (fase === 'cor') desOvo(c, 150, 0, 1.7, cor);
    else {
      const no = !p.chao && !resg, k = clamp(Math.abs(p.vx) / VEL, 0, 1), am = p.amassa > 0 ? 1 - p.amassa * 1.4 : 1; let ang = no ? clamp(p.vy * 0.0005, -0.3, 0.3) * p.dir : 0; if (p.tonto > 0) ang += Math.sin(t * 18) * 0.12; if (resg) ang = Math.sin(t * 6) * 0.15;
      if (resg) { c.save(); c.translate(p.x + 6, p.y - 78); c.scale(1.5, 1.5); D.ptera(c, { t: t * 1.6 }); c.restore(); }
      const sob = chao(p.x); if (sob !== null && no) { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(p.x, sob + 3, 30, 6, 0, 0, TAU); c.fill(); }
      const d = Q(), kk = no || resg ? 0.9 : k * (p.pontas ? 0.5 : 1), op = { f: no ? 1.1 : p.f * (d.es < 0.6 ? 0.7 : 0.8), k: kk, t: t, boca: p.boca > 0 ? 1 : 0, baixa: p.pontas && p.chao ? 0.5 : 0 }, cr = 1 - (p.mudou || 0) * 0.9;
      if (p.d && !resg) { c.save(); c.translate(p.x, p.y + 2); c.rotate(ang); const eg = d.es * cr * gr(); c.scale(p.dir * eg * (2 - am), eg * am); if (p.d === 1) D.rexpe(c, op); else if (p.d === 2) { op.hx = 214; op.hy = -372 + (op.baixa ? 170 : 0) + Math.sin(t * 1.3) * 8 - op.boca * 14; op.folha = p.boca > 0 && chamaT <= 0; D.brachio(c, op); } else if (p.d === 3) { op.baixa = p.pontas ? 0.7 : 0; D.trice(c, op); } else { c.translate(-10, p.chao ? -24 - Math.abs(Math.sin(p.f)) * 5 : -30); D.ptera(c, { bebe: p.d === 5 && !(p.nivel > 1), cor: p.d === 5 ? CORES[corI][0] : null, t: p.chao && k < 0.1 ? 0.45 + Math.sin(t) * 0.02 : t * (p.vy < 0 ? 2 : 1.1) }); } c.restore(); }
      else { c.save(); c.translate(p.x, p.y + 2); c.rotate(ang); const nas = fase === 'nasce' ? clamp(ft * 1.4, 0.2, 1) : 1; const eg = gr(); c.scale(p.dir * CEL * eg * (2 - am) * nas, CEL * eg * am * nas); D.maia(c, { f: no ? 1.1 : p.f, k: no || resg ? 0.9 : fase === 'abraco' && ft > 0.9 ? 0 : k * (p.pontas ? 0.5 : 1), t: t, cor: cor, bebe: !(p.nivel > 1), boca: p.boca > 0 ? 1 : 0, baixa: fase === 'banquete' && !p.vx ? 1.3 + Math.sin(t * 7 + 2) * 0.12 : fase === 'joga' && p.pontas && p.chao ? 0.35 : 0 }); c.restore(); }
      if (p.d === 2 && !resg) for (const b of agua) if (b.z !== 2 && p.x > b.x0 - 120 && p.x < b.x1 + 120 && p.y > b.y + 60) { c.fillStyle = b.z === 1 ? 'rgba(110,140,78,.72)' : 'rgba(62,130,170,.72)'; c.fillRect(b.x0, b.y + 85, b.x1 - b.x0, 60); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x + 14, b.y + 86, 62 + Math.sin(t * 4) * 5, 7, 0, 0, TAU); c.stroke(); }
      if (fase === 'nasce') { [-1, 1].forEach(function (s) { c.save(); c.translate(150 + s * (20 + ft * 40), -10 + ft * ft * 6); c.rotate(s * ft * 1.2); c.fillStyle = '#e9dcb8'; c.beginPath(); c.arc(0, -14, 26, s > 0 ? -1.5 : 1.6, s > 0 ? 1.5 : 4.7); c.closePath(); c.fill(); c.restore(); }); }
      if (fase === 'banquete') desComida(c, p.x + 235, chao(p.x + 235) + 4, p.fome);
      if (p.tonto > 0) for (let i = 0; i < 3; i++) G.gfx.star(c, p.x + Math.cos(t * 6 + i * 2.1) * 26, p.y - 92 + Math.sin(t * 6 + i * 2.1) * 7, 7, '#ffd60a', t * 3);
      if (p.boca > 0.2 && chamaT > 0.8) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(p.x + p.dir * 66, p.y - 66, 12 + i * 13 + (1.6 - chamaT) * 30, p.dir > 0 ? -0.6 : Math.PI - 0.6, p.dir > 0 ? 0.6 : Math.PI + 0.6); c.stroke(); } }
    }
    for (const r of rexes) if (r.st === 'dorme' && r.x1 > x0 && r.x0 < x1) { const X = (r.x0 + r.x1) / 2 + 190; K.letra(c, 'Z z z', X, r.y - 96 - Math.sin(t * 2) * 8, 24, '#fff'); if (r.b > 0.02) { K.caixa(c, X - 72, r.y - 150, 144, 18, 9, 'rgba(10,10,30,.65)', '#fff', 2); c.fillStyle = r.b > 0.65 ? '#ff5d5d' : '#ffd166'; K.rr(c, X - 69, r.y - 147, 138 * r.b, 12, 6); c.fill(); } }
    plantas(false);
    const ve = fase === 'joga' ? vento() : 0; if (ve) { c.strokeStyle = 'rgba(255,255,255,' + (ve * 0.6) + ')'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const y = cam.y - H / 2 / cam.k + (i + 0.5) / 12 * H / cam.k, x = x1 - ((t * 900 + i * 331) % (x1 - x0 + 300)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 60, y - 10, x + 130, y); c.stroke(); } }
    c.restore();
    // a gruta às escuras: só se vê à volta do bebé (e mais quando ele chama)
    const es = estZ.b === 3 ? estZ.k : estZ.a === 3 ? 1 - estZ.k : 0; if (es > 0.02 && fase === 'joga') { const X = px(p.x), Y = py(p.y - 40), r = (300 + (chamaT > 0 ? chamaT * 160 : 0)) * cam.k, g = c.createRadialGradient(X, Y, r * 0.35, X, Y, r * 1.5); g.addColorStop(0, 'rgba(6,6,28,0)'); g.addColorStop(1, 'rgba(6,6,28,' + 0.86 * es + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    K.pinta(c); painel(c, t, sa, W, H, cor);
  };
  // o retrato de cada dinossauro, para os botões (feito uma vez por cor)
  const retratos = G.cofre({});
  function retrato(i, cor) {
    const n = i + (i % 5 ? '' : cor); if (retratos[n]) return retratos[n]; const q = document.createElement('canvas'); q.width = q.height = 160; const c = q.getContext('2d'), E = [[72, 148, 1], [66, 150, 0.8], [62, 154, 0.36], [80, 138, 0.68], [66, 96, 0.8], [76, 104, 0.8]][i]; c.translate(E[0], E[1]); c.scale(E[2], E[2]);
    const o = { f: 0.6, k: 0.4, t: 1 }; if (!i) D.maia(c, { f: 0, k: 0, t: 1, cor: cor, bebe: true }); else if (i === 1) D.rexpe(c, o); else if (i === 2) D.brachio(c, { f: 0.6, k: 0.3, t: 1, hx: 214, hy: -372 }); else if (i === 3) D.trice(c, o); else if (i === 4) D.ptera(c, { t: 1 }); else D.ptera(c, { t: 1, bebe: true, cor: cor }); return (retratos[n] = q);
  }
  function painel(c, t, sa, W, H, cor) {
    const dt = W > H, tp = sa.t + 10, le = sa.l + 12, r = clamp(Math.min(W, H) * 0.125, 42, 64);
    if (fase === 'cor') {
      const m = Math.min(W, 620), cy = dt ? H * 0.3 : H * 0.26; K.letra(c, 'O DINOSSAURO BEBÉ', W / 2, tp + (dt ? 26 : 74), Math.min(44, W * 0.075), '#ffe08a', W - 150); K.letra(c, 'De que cor é o teu dinossauro?', W / 2, tp + (dt ? 60 : 112), 20, '#fff', W - 40);
      c.save(); c.translate(W / 2 - 8, cy + (dt ? H * 0.31 : 170)); const s = dt ? H / 330 : 1.25; c.scale(s, s); D.maia(c, { f: 0, k: 0, t: t, cor: cor, bebe: true, boca: Math.sin(t * 2) > 0.8 ? 1 : 0 }); c.restore();
      const q = Math.min(34, m / 13), by = dt ? H * 0.76 : H * 0.62; CORES.forEach(function (k, i) { const x = W / 2 + (i - 2) * q * 2.4 - (dt ? q * 3.4 : 0); K.zona('cor' + i, x - q, by - q, q * 2, q * 2); K.circ(c, x, by, q * (i === corI ? 1 : 0.8), k[0], i === corI ? '#fff' : 'rgba(255,255,255,.6)', i === corI ? 5 : 2); });
      const b2 = dt ? by : by + q * 3.6, x2 = dt ? W / 2 + q * 5.6 : W / 2 - q * 2.1; K.botao(c, 'facil', x2, b2, q * 1.45, '👧', { cor: '#2f9e44', brilha: G0.facil, nome: 'FÁCIL' }); K.botao(c, 'dificil', x2 + q * (dt ? 3.7 : 4.2), b2, q * 1.45, '👦', { cor: '#d64545', brilha: !G0.facil, nome: G0.n > 1 ? 'DIFÍCIL ' + G0.n : 'DIFÍCIL' }); return;
    }
    if (fase === 'fim') {
      const m = Math.min(W - 40, 470), h = 236, x = W / 2 - m / 2, y = H / 2 - h / 2; K.caixa(c, x, y, m, h, 22, 'rgba(25,45,35,.9)', '#ffe08a', 4); K.letra(c, '🦕 JÁ ÉS GRANDE COMO A MAMÃ!', W / 2, y + 36, 28, '#ffe08a', m - 40); const est = 1 + (medalhas >= 2 ? 1 : 0) + (quedas <= 4 ? 1 : 0) + (G0.facil ? 2 : 0); for (let i = 0; i < 3; i++) G.gfx.star(c, W / 2 + (i - 1) * 62, y + 84, 25, i < est ? '#ffd60a' : 'rgba(255,255,255,.2)', 0);
      K.letra(c, '🍓 ' + p.comi + '    🍽️ ' + p.total + '    🥚 ' + medalhas + ' de 3 irmãos' + (G0.facil ? '' : '    🪽 ' + quedas), W / 2, y + 132, 19, '#fff', m - 30); K.caixa(c, W / 2 - 130, y + 162, 260, 52, 26, '#2f9e44', '#fff', 3); K.zona('outra', W / 2 - 130, y + 162, 260, 52); K.letra(c, G0.facil ? '▶️ OUTRA VEZ' : '▶️ AVENTURA ' + G0.n, W / 2, y + 189, 21, '#fff', 230); return;
    }
    // o caminho até à mãe
    const bw = Math.min(dt ? W * 0.42 : W - 170, 420); K.caixa(c, le, tp, bw, 38, 19, 'rgba(20,35,30,.62)'); c.fillStyle = 'rgba(255,255,255,.3)'; K.rr(c, le + 20, tp + 15, bw - 62, 8, 4); c.fill(); const u = p.mama ? p.fome ? 1 : clamp(p.papa / preciso(), 0, 1) : clamp(p.x / mae.x, 0, 1); c.fillStyle = '#8fdc6a'; K.rr(c, le + 20, tp + 15, Math.max(8, (bw - 62) * u), 8, 4); c.fill(); K.circ(c, le + 20 + (bw - 62) * u, tp + 19, 9, cor, '#fff', 2); K.emoji(c, '🦕', le + bw - 22, tp + 19, 25);
    K.letra(c, p.mama ? '🍽️ ' + (p.fome ? '😋' : p.papa + '/' + preciso()) : '🍓 ' + p.comi, le + 6, tp + 58, 20, '#fff', 90, 'left'); K.letra(c, '🥚 ' + medalhas + '/3', le + 86, tp + 58, 20, '#fff', 90, 'left');
    if (resposta && resposta.t > 0) { const a = Math.min(1, (2.6 - resposta.t) * 2), y = H * 0.36; c.globalAlpha = a; K.letra(c, 'GRRÚÚÚ! ➡️', W - sa.r - 92, y, 26 + Math.sin(t * 20) * 2, '#ffe08a', 170); K.letra(c, 'a mamã está a ' + resposta.d + ' m', W - sa.r - 92, y + 28, 15, '#fff', 175); c.globalAlpha = 1; }
    if (fase !== 'joga') return;
    const by = H - sa.b - r - 14, rx = W - sa.r - r - 14; if (!G0.facil) K.stick(c, 'mov', sa.l + r * 1.15 + 14, by - 4, r * 1.12, '#6fbf5a'); else if (p.mao > 0) K.emoji(c, '👆', px(p.x) + W * 0.2 + Math.sin(t * 6) * 8, py(p.y) - 40, 56); K.botao(c, 'salta', rx, by, r, '⬆️', { cor: '#2f9e44', nome: 'SALTA' });
    p.dica = Math.max(0, (p.dica || 0) - 1 / 60); if (!G0.facil) { const nx = DINOS[((p.d || 0) + 1) % DINOS.length]; K.botao(c, 'troca', rx - r * 2.05, by - r * 1.55, r * 0.7, '', { cor: '#1fa3a3', brilha: p.dica > 0, nome: '🔄 TROCA' }); { const u = r * 1.24; c.drawImage(retrato(DINOS.indexOf(nx), cor), rx - r * 2.05 - u / 2, by - r * 1.6 - u / 2, u, u); } }
    // a fila dos cinco: toca-se no que se quer
    { const s = Math.min(G0.facil ? 26 : dt ? 21 : 23, (W - le - 14) / 13.4), x0 = dt ? le + 200 : le + 24, y0 = dt ? tp + 66 : tp + 98; DINOS.forEach(function (d, i) { const x = x0 + i * s * 2.25, eu = i === (p.d || 0); K.zona('dino' + i, x - s * 1.1, y0 - s * 1.1, s * 2.2, s * 2.2); K.circ(c, x, y0, s, eu ? '#ffe08a' : 'rgba(255,255,255,.72)', eu ? '#ff9f43' : '#fff', eu ? 4 : 2); c.drawImage(retrato(i, cor), x - s * 0.9, y0 - s * 0.9, s * 1.8, s * 1.8); }); } if (Q().asas) for (let i = 0; i < Q().asas; i++) K.circ(c, rx + (i - (Q().asas - 1) / 2) * r * 0.36, by - r * 1.16, r * 0.12, i < p.asa ? '#ffe08a' : 'rgba(255,255,255,.25)', '#fff', 1.5);
    const am = amigos.some(function (a) { return a.st === 'come' && Math.abs(a.x + 220 - p.x) < 260 && Math.abs(a.y - p.y) < 200; }); K.botao(c, 'chama', rx - r * 2.05, by + r * 0.24, r * 0.76, p.mama ? '🐾' : '📣', { cor: p.mama ? '#d64545' : '#ff9f43', brilha: am, apagado: p.mama ? p.boteT > 0 : chamaT > 0, nome: p.mama ? 'CAÇAR' : 'MAMÃ!' });
    const ry = rexPerto(), z4 = zona(p.x) === 4 && !p.mama && p.x < mae.x - 700; if (!G0.facil && (ry || z4 || p.mama)) K.botao(c, 'pontas', rx - r * 0.1, by - r * 2.2, r * 0.72, ry || p.mama ? '🤫' : '🐾', { cor: '#7c5cff', brilha: ry ? ry.b > 0.3 : vento() > 0, nome: ry || p.mama ? 'PONTINHAS' : 'AGARRA' });
  }
  S.api = function () { return { fase: fase, p: p, segs: segs, plats: plats, agua: agua, geis: geis, amigos: amigos, blocos: blocos, rexes: rexes, ovos: ovos, pegadas: pegadas, mae: mae, quedas: quedas, presas: presas, lagoa: lagoa, cam: cam, abraco: function () { S.api().vai(mae.x - 200); p.x = mae.x - 140; }, bagas: bagas, G0: G0, tempo: tempo, vento: vento(), zona: zona(p.x), chao: chao, lamas: lamas, troca: troca, vai: function (x, y) { p.x = x; p.y = y == null ? chao(x) : y; p.vx = p.vy = 0; p.chao = true; p.pl = null; if (cam) { cam.x = x + 110; cam.y = p.y - 95; } } }; };
  G.scenes.dinobebe = S;
})();
