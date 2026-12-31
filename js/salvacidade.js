/* O ARANHÃO SALVA A CIDADE (o Isaac por voz, 2026-12-30: "no jogo do caça-ouro do Aranhão Verde podes tirar o ouro e
   trocar por salvar a cidade, mas nós ainda somos assim como estamos, fraquinhos, magrinhos").
   É o mesmo Aranhão Verde magrinho d'A Caça ao Ouro (o desenho vem de lá, em G.aranhao), agora na cidade. Não tem
   força para dar murros: faz tudo com teias, saltos e pressa.
   Primeiro vê-se a história (o Isaac, no mesmo dia: "primeiro podes pôr que picou um menino e transformou-se no Aranhão
   Verde"): uma aranha verde mágica dá uma picadinha a um menino e ele transforma-se.
   Pedidos de SOCORRO, cada um com o seu relógio:
     fogo   uma pessoa num telhado com chamas: agarra-se e leva-se ao colo até ao chão
     gato   um gato lá em cima: a mesma coisa, mas ele foge uma vez
     ladrao os Bandidos do Bigode: 3 teias seguidas e ficam amigos
     piano  pendurado por uma corda que se parte, por cima de um menino: 4 teias seguram-no
     carro  sem travões: 5 teias fazem-no parar; se nos apanha ficamos tontos
   Com os pedidos do dia feitos vem o Robô Esmaga-Tijolos, a caminho da Torre: foge-se das ondas e dos caixotes, e
   quando ele se cansa prendem-se as pernas, três vezes. No fim o Bigode pede desculpa e o robô ajuda a cidade.
   A ARANHA GIGANTE (o Isaac, no mesmo dia: "e nós conseguimos nos transformar em uma aranha gigante"): cada salvamento
   enche a força; cheia, o botão GIGANTE transforma-nos 10 s: mais rápidos, nada nos deixa tontos, cada teia vale duas,
   a teia leva-nos do chão ao telhado, e o carro e o Bigode param só com as patas.
   Nunca acaba mal: um pedido que falha é resolvido pelos bombeiros e apaga um coração; sem corações, o dia recomeça. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-salva-cidade', GR = 2100, GIGA = 10, MW = 4600, TORRE = 2300;
  const K = G.kit('salvacidade', { salta: 'jump', teia: 'fire', sobe: 'horn' }, { salta: 0, teia: 2, sobe: 1, giga: 3 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, esc = K.esc;
  const IC = { fogo: '🔥', gato: '😺', ladrao: '🦹', piano: '🎹', carro: '🚗' }, FAZ = { fogo: 'LEVA-A PARA O CHÃO!', gato: 'APANHA O GATO!', ladrao: '3 TEIAS NO LADRÃO!', piano: '4 TEIAS NO PIANO!', carro: '5 TEIAS NO CARRO!' };
  const PRECISA = { ladrao: 3, piano: 4, carro: 5 };
  const CORES = ['#c8553d', '#e09f3e', '#4d7ea8', '#8a6fb0', '#5b8e7d', '#b5838d', '#6d7f94', '#d08c60'], ROUPA = ['#e63946', '#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0', '#fb5607'];
  const CEUS = [['#5fb8f0', '#e6f7ff'], ['#ff9e6d', '#ffe5b4'], ['#24305e', '#8b6fae'], ['#6ec3c9', '#f3f7d9'], ['#101a3c', '#3f5488']];
  let passoH = 0, D, fase, ft, tempo, n, predios, plats, h, sos, teias, bolas, ondas, amigos, feitos, coracoes, proxT, robo, cam, seguidos, estrelasDia;

  // modo realista (js/realista.js e js/realcidade.js): RR só existe enquanto se desenha nesse modo
  let RR = null, dia = null, aquece = 0; const CR = G.cidadeReal;
  function actor(c, x, y, l, t, fn, o) { if (RR) RR.actor(c, { x: x, y: y, l: l, r: l, t: t, b: 34 }, fn, o); else fn(c); }
  function apoio(x, y) { let a = 0; for (const p of plats) if (x > p.x0 && x < p.x1 && p.y >= y - 3 && p.y < a) a = p.y; return a; }
  function realDia() {      // a luz do dia e as luzes do cenário, antes de desenhar alguém
    RR = G.real && G.real.real && CR ? G.real : null; if (!RR) return; dia = CR.dia(n - 1); RR.luz = dia.luz; if (aquece < predios.length) CR.predio(predios[aquece++], dia);
    for (const s of sos) if (s.t === 'fogo' && s.b && s.st !== 'salvo') { const f = chama(s) ? 1 : 0.35; [-92, 92].forEach(function (k, i) { RR.focos.push({ x: s.b.x + s.b.w / 2 + k, y: -s.b.h - 40, r: 230 * f, cor: '255,128,40', f: 0.5 + 0.12 * Math.sin(tempo * 17 + i * 2) }); }); }
    for (let x = 60; x < MW; x += 640) CR.focoCandeeiro(x, dia);
    if (h && h.chao && h.y > -2 && Math.abs(h.vx) > 180 && !G.paused && Math.random() < 0.2) K.part(px(h.x - h.dir * 14), py(-3), { vx: -h.dir * 20, vy: -14, d: 0.7, r: rnd(3, 6), cor: 'rgba(150,140,125,.4)' });
  }

  /* ---------------- o mundo ---------------- */
  function precisa() { return Math.min(12, 5 + n); }
  function criaDia() {
    predios = []; plats = []; aquece = 0; let x = 160, i = 0;
    while (x < MW - 330) {
      if (x > TORRE - 420 && x < TORRE + 190) { x = TORRE + 200; continue; }
      let w = rnd(230, 340); if (x < TORRE - 200) w = Math.min(w, TORRE - 200 - x); if (w < 190) { x = TORRE + 200; continue; }
      const a = 2 + Math.floor(rnd(0, 3.4)), alt = a * 165 + 40, b = { x: x, w: w, h: alt, cor: CORES[(i * 3 + n) % 8], i: i }; predios.push(b);
      plats.push({ x0: x - 8, x1: x + w + 8, y: -alt, b: b });
      for (let k = 1; k < a; k++) { const esq = (k + i) % 2; plats.push({ x0: esq ? x - 62 : x + w - 74, x1: esq ? x + 74 : x + w + 62, y: -k * 165, var: true }); }
      x += w + rnd(130, 210); i++;
    }
    plats.push({ x0: TORRE - 70, x1: TORRE + 70, y: -560, torre: true }); plats.push({ x0: TORRE - 100, x1: TORRE + 100, y: -230, torre: true });
  }
  function comeca() {
    n = D.n; criaDia(); h = { x: TORRE - 160, y: 0, vx: 0, vy: 0, dir: 1, chao: true, pl: null, f: 0, saltos: 0, tonto: 0, inv: 0, zip: null, tcd: 0, zcd: 0, lanca: 0, leva: null, coy: 0, buf: 0, forca: 1, giga: 0, gk: 0 };
    sos = []; teias = []; bolas = []; ondas = []; amigos = []; feitos = 0; coracoes = 5; proxT = 1.6; robo = null; cam = null; seguidos = []; estrelasDia = 0; fase = 'joga'; ft = 0;
    K.banner('🏙️ DIA ' + n + ': SALVA A CIDADE!', 2400); K.diz('A cidade precisa de ti, Aranhão! Vai atrás dos pedidos de socorro!', true);
  }
  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), salvos: g.salvos || 0, visto: !!g.visto }; K.reset(); tempo = 0; n = D.n; criaDia(); comecaMenu(); };
  function comecaMenu() { fase = 'menu'; ft = 0; cam = null; h = { x: TORRE - 160, y: 0, vx: 0, vy: 0, dir: 1, chao: true, f: 0, tonto: 0, inv: 0, lanca: 0 }; sos = []; teias = []; bolas = []; ondas = []; amigos = []; robo = null; feitos = 0; coracoes = 5; K.diz('O Aranhão salva a cidade!', true); }
  S.exit = function () { K.guarda(GUARDA, D); };

  /* ---------------- os pedidos de socorro ---------------- */
  function historia() { fase = 'origem'; ft = 0; passoH = 0; K.diz('Era uma vez um menino que gostava muito de ajudar.', true); }
  function contaHistoria() {
    const p = ft < 3.6 ? 0 : ft < 5.6 ? 1 : ft < 8.4 ? 2 : ft < 12 ? 3 : 4; if (p === passoH) return; passoH = p;
    if (p === 1) { K.sfx('ping'); K.diz('Pic! Uma aranha mágica picou o menino. Ai, que cócegas!', true); }
    else if (p === 2) { K.sfx('magia'); K.diz('O que é isto? Estou a ficar verde!', true, 1.4); }
    else if (p === 3) { K.sfx('tada'); G.shake = 0.3; K.explode(G.W / 2, G.H * 0.55, 60, ['#36c752', '#7ff59a', '#ffd60a', '#fff'], 420); K.diz('Agora sou o Aranhão Verde! Vou salvar a cidade!', true, 1.3); }
    else { D.visto = true; K.guarda(GUARDA, D); comeca(); }
  }
  function chega() { return Math.max(23, 41 - n * 1.6); }
  function quantos() { return n < 2 ? 2 : n < 5 ? 3 : 4; }
  function novoSos(t) {
    const tipos = ['fogo', 'gato', 'ladrao', 'piano', 'carro'].filter(function (q) { return !sos.some(function (s) { return s.t === q; }) && seguidos[seguidos.length - 1] !== q; }); t = t || esc(tipos.length ? tipos : ['fogo']);
    seguidos.push(t); const s = { t: t, st: 'socorro', teias: 0, tt: 0, max: chega(), f: 0, i: Math.floor(rnd(0, 6)), vx: 0 }; s.T = s.max;
    const livre = predios.filter(function (b) { const m = b.x + b.w / 2; return Math.abs(m - h.x) > 380 && Math.abs(m - h.x) < 1900 && !sos.some(function (q) { return q.b === b; }); }), b = esc(livre.length ? livre : predios);
    if (t === 'fogo' || t === 'gato') { s.b = b; s.x = b.x + b.w / 2; s.y = -b.h; s.fugas = n > 1 ? 1 : 0; }
    else if (t === 'piano') { s.b = b; s.x = clamp(b.x + b.w + 72, 100, MW - 100); s.y = -b.h - 30; s.y0 = s.y; }
    else { s.x = clamp(h.x + esc([-1, 1]) * rnd(700, 1200), 150, MW - 150); if (Math.abs(s.x - h.x) < 500) s.x = h.x < MW / 2 ? h.x + 900 : h.x - 900; s.y = 0; s.dir = esc([-1, 1]); s.cd = 2; s.nome = esc(['BIGODES', 'CHAPELÃO', 'BARBAS', 'SACOLA']); }
    sos.push(s); K.sfx('horn'); K.banner(IC[t] + ' ' + FAZ[t], 1900);
    K.diz({ fogo: 'Socorro! Há fogo no telhado!', gato: 'Miau! Um gato não consegue descer!', ladrao: 'Um ladrão! Apanha o Bigode!', piano: 'Cuidado! O piano vai cair!', carro: 'Socorro! O carro não tem travões!' }[t], true);
  }
  function resolvido(s) {
    s.st = 'salvo'; s.fim = 1.8; feitos++; ganhaForca(); D.salvos++; estrelasDia++; G.addStars(1); K.sfx('tada'); K.explode(px(s.x), py(s.y - 60), 26, ['#ffd60a', '#fff', '#7ff59a'], 300); K.banner('💚 SALVO! ' + Math.min(feitos, precisa()) + ' DE ' + precisa(), 1500);
    K.diz(esc(['Obrigado, Aranhão!', 'És o maior, Aranhão!', 'Salvaste-nos!', 'Que rápido!']), true, 1.3); if (amigos.length < 16) amigos.push({ x: clamp(h.x + rnd(-150, 150), 90, MW - 90), f: rnd(0, 6), i: s.i, bandido: s.t === 'ladrao' ? s.nome : null }); proxT = Math.min(proxT, 1.6);
    if (feitos >= precisa() && !robo) { sos = sos.filter(function (q) { return q.st === 'salvo'; }); h.leva = null; chegaRobo(); }
  }
  function falhou(s) { s.st = 'salvo'; s.fim = 1.4; s.bomb = true; if (h.leva === s) h.leva = null; coracoes--; G.shake = 0.3; K.sfx('boing'); K.banner('🚒 OS BOMBEIROS AJUDARAM!', 1700); K.diz('Foram os bombeiros! Temos de ser mais rápidos!', true); acabaram(); }
  function acabaram() { if (coracoes > 0 || fase !== 'joga') return; fase = 'outra'; ft = 0; K.sfx('whoosh'); K.diz('A cidade está cansada. Vamos tentar outra vez, tu consegues!', true); }
  function ganhaForca() { const a = h.forca; h.forca = Math.min(1, h.forca + 0.34); if (a < 1 && h.forca >= 1) { K.sfx('star'); K.diz('Já podes ser a aranha gigante!'); } }
  function gigante() {
    if (h.forca < 1 || h.giga > 0) { if (h.giga <= 0) { K.sfx('pop'); K.diz('Salva mais pessoas, para encher a força!'); } return; }
    h.giga = GIGA; h.forca = 0; h.zip = null; G.shake = 0.4; K.sfx('magia'); K.explode(px(h.x), py(h.y - 80), 46, ['#36c752', '#7ff59a', '#ffd60a', '#fff'], 420); K.banner('🕷️ ARANHA GIGANTE!', 1300); K.diz('Uau! Sou uma aranha gigante!', true, 0.7);
  }
  function tonto(vx) { if (h.giga > 0 || h.inv > 0 || h.tonto > 0) return false; h.tonto = 0.95; h.inv = 1.9; h.vx = vx; h.vy = -420; h.chao = false; h.pl = null; h.zip = null; G.shake = 0.3; K.sfx('boing'); if (h.leva) { const s = h.leva; h.leva = null; s.st = 'cai'; s.vy = -200; } return true; }

  function alvo() {
    let m = null, md = 640; const ve = function (x, y, o) { const d = Math.hypot(x - h.x, y - (h.y - 90)) + ((x - h.x) * h.dir < -60 ? 220 : 0); if (d < md) { md = d; m = { x: x, y: y, o: o }; } };
    for (const s of sos) if (s.st === 'socorro' && PRECISA[s.t]) ve(s.x, s.t === 'piano' ? s.y : s.y - (s.t === 'carro' ? 34 : 70) + (s.yo || 0), s); if (robo && robo.st === 'cansado') ve(robo.x, -70, robo); return m;
  }
  function atira() {
    if (h.tcd > 0 || (h.leva && !(h.giga > 0))) { if (h.leva && h.tcd <= 0) K.diz('Tenho as mãos ocupadas!'); return; } h.tcd = 0.36; h.lanca = 0.22; const a = alvo(), x = h.x + h.dir * 30, y = h.y - 100; if (a) h.dir = a.x >= h.x ? 1 : -1; K.sfx('teia');
    const an = a ? Math.atan2(a.y - y, a.x - x) : h.dir > 0 ? -0.05 : Math.PI + 0.05; teias.push({ x: x, y: y, vx: Math.cos(an) * 1080, vy: Math.sin(an) * 1080, t: 0, o: a && a.o, v: h.giga > 0 ? 2 : 1 });
  }
  function sobe(e) {      // a teia leva-nos para a varanda ou o telhado mais jeitoso
    if (h.zcd > 0) return; const d = Math.abs(e.x) > 0.25 ? Math.sign(e.x) : h.dir; let m = null, mp = 1e9; const gg = h.giga > 0;
    for (const p of plats) { const dy = h.y - p.y; if (dy < 60 || dy > (gg ? 1000 : 640)) continue; const x = clamp(h.x + d * 60, p.x0 + 26, p.x1 - 26), dx = x - h.x; if (Math.abs(dx) > (gg ? 640 : 460)) continue; const q = Math.hypot(dx, dy * 0.8) + (dx * d < -40 ? 260 : 0) - (gg || e.y < -0.5 ? dy * 1.3 : 0); if (q < mp) { mp = q; m = { x: x, y: p.y, p: p }; } }
    if (!m) { K.sfx('pop'); return; } h.zip = m; h.zcd = 0.4; h.chao = false; h.pl = null; h.dir = m.x >= h.x ? 1 : -1; K.sfx('teia');
  }
  function heroi(dt) {
    h.tcd = Math.max(0, h.tcd - dt); h.zcd = Math.max(0, h.zcd - dt); h.lanca = Math.max(0, h.lanca - dt); h.inv = Math.max(0, h.inv - dt); h.tonto = Math.max(0, h.tonto - dt);
    if (h.giga > 0) { h.giga -= dt; if (h.giga <= 0) { h.giga = 0; h.inv = Math.max(h.inv, 1.4); K.sfx('whoosh'); K.explode(px(h.x), py(h.y - 80), 24, ['#36c752', '#7ff59a', '#fff'], 260); } } h.gk = lerp(h.gk || 0, h.giga > 0 ? 1 : 0, Math.min(1, dt * 9));
    const e = K.eixo('mov'), quer = K.tocou('salta'); if (h.tonto <= 0) { if (K.tocou('teia')) atira(); if (K.tocou('sobe')) sobe(e); if (fase === 'joga' && (K.tocou('giga') || K.tecla('g'))) gigante(); }
    if (h.zip) { const z = h.zip, dx = z.x - h.x, dy = z.y - 14 - h.y, d = Math.hypot(dx, dy), v = (h.giga > 0 ? 1800 : 1250) * dt; if (d <= v) { h.x = z.x; h.y = z.y - 2; h.vx = 0; h.vy = 60; h.zip = null; h.saltos = 1; } else { h.x += dx / d * v; h.y += dy / d * v; } return; }
    const ax = h.tonto > 0 ? 0 : Math.abs(e.x) > 0.18 ? clamp(e.x * 1.3, -1, 1) : 0, vm = h.giga > 0 ? 540 : h.leva ? 330 : 390; h.vx = lerp(h.vx, ax * vm, Math.min(1, dt * (h.tonto > 0 ? 2 : h.chao ? 11 : 6))); if (ax) h.dir = ax > 0 ? 1 : -1; h.f += Math.abs(h.vx) * dt * 0.011;
    h.coy = h.chao ? 0.1 : Math.max(0, h.coy - dt); h.buf = quer ? 0.12 : Math.max(0, h.buf - dt); if (h.chao) h.saltos = 1;
    if (h.buf > 0 && h.tonto <= 0) { if (h.coy > 0) { h.vy = h.giga > 0 ? -1040 : -880; h.coy = h.buf = 0; h.chao = false; h.pl = null; K.sfx('hop'); } else if (h.saltos > 0) { h.saltos--; h.vy = -800; h.buf = 0; K.sfx('hop'); } }
    if (e.y > 0.7 && h.pl && Math.abs(e.x) < 0.7) { h.desce = 0.22; h.chao = false; h.pl = null; } h.desce = Math.max(0, (h.desce || 0) - dt);
    h.x = clamp(h.x + h.vx * dt, 60, MW - 60); const y0 = h.y; h.vy = Math.min(1150, h.vy + GR * dt); h.y += h.vy * dt; const antes = h.chao; h.chao = false;
    if (h.vy >= 0) { if (!(h.desce > 0)) for (const p of plats) if (h.x > p.x0 - 8 && h.x < p.x1 + 8 && y0 <= p.y + 4 && h.y >= p.y) { h.y = p.y; h.vy = 0; h.chao = true; h.pl = p; } if (h.y >= 0) { h.y = 0; h.vy = 0; h.chao = true; h.pl = null; } }
    if (h.chao && !antes) K.sfx('pop');
  }
  function acerta(s, v) {
    s.teias = Math.min(PRECISA[s.t], s.teias + (v || 1)); s.tt = 0; K.sfx('ping'); K.part(px(s.x), py(s.y - 130), { txt: s.teias + '/' + PRECISA[s.t], r: 24, vy: -60, d: 0.8 });
    if (s.teias < PRECISA[s.t]) return; if (s.t === 'ladrao') { s.presa = true; K.diz('Está bem, eu devolvo tudo! Posso ser teu amigo?', true, 0.8); } resolvido(s);
  }
  function pedidos(dt) {
    if (!robo) { proxT -= dt; const ac = sos.filter(function (s) { return s.st !== 'salvo'; }).length; if (ac < quantos() && proxT <= 0 && feitos + ac < precisa()) { novoSos(); proxT = Math.max(4, 10 - n * 0.6); } if (!ac && proxT > 1.5) proxT = 1.5; }
    for (const s of sos) {
      s.f += dt; if (s.st === 'salvo') { s.fim -= dt; if (s.t === 'piano') s.y = Math.min(0, s.y + 260 * dt); continue; }
      s.T -= dt; if (s.T <= 0) { falhou(s); if (fase !== 'joga') return; continue; } s.tt += dt;
      if (s.st === 'colo') { s.x = h.x - h.dir * 6; s.y = h.y - (h.giga > 0 ? (s.t === 'gato' ? 72 : 172) : 60); if (h.chao && !h.pl) { h.leva = null; s.y = 0; resolvido(s); if (robo) return; } continue; }
      if (s.st === 'cai') { s.vy += GR * dt; s.y += s.vy * dt; const b = plats.filter(function (p) { return s.x > p.x0 && s.x < p.x1 && s.y >= p.y && s.y < p.y + 60; })[0]; if (s.vy > 0 && b) { s.y = b.y; s.st = 'socorro'; } else if (s.y >= -8) { s.y = 0; resolvido(s); if (robo) return; } continue; }
      if (s.t === 'fogo' || s.t === 'gato') {
        const perto = Math.abs(h.x - s.x) < 46 && Math.abs(h.y - s.y) < 70;
        if (s.salto) { s.salto.t += dt * 1.6; const u = Math.min(1, s.salto.t); s.x = lerp(s.salto.x0, s.salto.x1, u); s.y = lerp(s.salto.y0, s.salto.y1, u) - Math.sin(u * Math.PI) * 170; if (u >= 1) s.salto = null; continue; }
        if (s.t === 'gato' && s.fugas > 0 && Math.abs(h.x - s.x) < 130 && Math.abs(h.y - s.y) < 120) { const l = predios.filter(function (b) { const d = Math.abs(b.x + b.w / 2 - s.x); return d > 100 && d < 700; }), b = l.length ? esc(l) : null; s.fugas--; if (b) { s.salto = { t: 0, x0: s.x, y0: s.y, x1: b.x + b.w / 2, y1: -b.h }; s.T = Math.min(s.max, s.T + 6); K.sfx('boing'); K.diz('Miau! O gato assustou-se!', true, 1.5); continue; } }
        if (perto && !h.leva && h.tonto <= 0) { h.leva = s; s.st = 'colo'; K.sfx('magia'); K.banner('⬇️ LEVA PARA O CHÃO!', 1300); continue; }
        if (s.t === 'fogo') { const on = chama(s); if (on && h.tonto <= 0 && Math.abs(h.y - s.y) < 60 && (Math.abs(h.x - s.x - 92) < 26 || Math.abs(h.x - s.x + 92) < 26)) { if (tonto(h.x > s.x ? 260 : -260)) K.diz('Ai, que quente!', true); } }
      } else if (s.t === 'piano') { s.y = s.y0 + Math.sin(tempo * 3) * 4 + (1 - s.T / s.max) * 40; }
      else if (s.t === 'carro') {
        const v = (290 + Math.min(n, 12) * 14) * (1 - s.teias * 0.13); s.x += s.dir * v * dt; if (s.x < 130) { s.x = 130; s.dir = 1; } if (s.x > MW - 130) { s.x = MW - 130; s.dir = -1; } if (Math.random() < dt * 12) K.part(px(s.x - s.dir * 80), py(-14), { vx: -s.dir * 60, vy: -30, r: 7, cor: 'rgba(120,120,130,.6)', d: 0.6 });
        if (h.giga > 0 && Math.abs(h.x - s.x) < 150 && h.y > -90) { patas(s, 'Parei o carro com as patas!'); if (robo) return; continue; }
        if (Math.abs(h.x - s.x) < 92 && h.y > -62) { if (tonto(s.dir * 520)) K.diz('Au! Salta por cima do carro!', true); }
      } else {      // o Bigode: foge de nós, salta por cima das teias e atira tomates
        if (s.tt > 4 && s.teias) { s.teias--; s.tt = 0; } const dx = s.x - h.x, v = (Math.abs(dx) < 520 ? 335 + Math.min(n, 12) * 7 : 130) * (1 - s.teias * 0.12); if (Math.abs(dx) < 520 && s.cd2 <= 0) { s.dir = dx > 0 ? 1 : -1; } s.cd2 = Math.max(0, (s.cd2 || 0) - dt); s.x += s.dir * v * dt; s.vx = s.dir * v; if (s.x < 110) { s.x = 110; s.dir = 1; s.cd2 = 1.5; } if (s.x > MW - 110) { s.x = MW - 110; s.dir = -1; s.cd2 = 1.5; }
        if (h.giga > 0 && Math.abs(s.x - h.x) < 105 && h.y > -90) { patas(s, 'Apanhei-te, Bigode!'); if (robo) return; continue; }
        s.vy = (s.vy || 0) + GR * dt; s.yo = Math.min(0, (s.yo || 0) + s.vy * dt); if (s.yo === 0) s.vy = 0;
        s.cd -= dt; if (n > 1 && s.cd <= 0 && Math.abs(dx) < 560) { s.cd = rnd(1.7, 2.8); const T = 0.75; bolas.push({ t: 'tomate', x: s.x, y: -110, vx: (h.x - s.x) / T, vy: (h.y - 70 + 110) / T - 0.5 * 900 * T, g: 900 }); }
      }
    }
    sos = sos.filter(function (s) { return s.st !== 'salvo' || s.fim > 0; });
  }
  function patas(s, frase) { G.shake = 0.3; K.sfx('smash'); s.yo = 0; acerta(s, 9); K.diz(frase, true, 0.7); }
  function chama(s) { return (tempo * 0.55 + s.i * 0.17) % 1 > 0.5; }
  function projeteis(dt) {
    teias = teias.filter(function (q) {
      q.t += dt; const o = q.o; if (o && o.st !== 'salvo') { const ty = o === robo ? -70 : o.t === 'piano' ? o.y : o.y - (o.t === 'carro' ? 34 : 70) + (o.yo || 0), a = Math.atan2(ty - q.y, o.x - q.x), k = Math.min(1, dt * 5); q.vx = lerp(q.vx, Math.cos(a) * 1080, k); q.vy = lerp(q.vy, Math.sin(a) * 1080, k); }
      q.x += q.vx * dt; q.y += q.vy * dt;
      for (const s of sos) if (s.st === 'socorro' && PRECISA[s.t]) {
        const y = s.t === 'piano' ? s.y : s.y - (s.t === 'carro' ? 34 : 70) + (s.yo || 0), rx = s.t === 'carro' ? 84 : 46, dx = q.x - s.x;
        if (s.t === 'ladrao' && !q.visto && Math.abs(dx) < 190 && s.yo === 0) { q.visto = true; if (Math.random() < Math.min(0.5, 0.18 + n * 0.05)) { s.vy = -760; q.o = null; K.part(px(s.x), py(-190), { txt: 'HOP!', r: 22, vy: -40, d: 0.7 }); } }
        if (Math.abs(dx) < rx && Math.abs(q.y - y) < 58) { acerta(s, q.v); return false; }
      }
      if (robo && robo.st === 'cansado' && Math.abs(q.x - robo.x) < 95 && q.y > -260) { robo.teias = Math.min(robo.pede, robo.teias + q.v); K.sfx('ping'); K.part(px(robo.x), py(-290), { txt: robo.teias + '/' + robo.pede, r: 28, vy: -60, d: 0.8 }); if (robo.teias >= robo.pede) roboRonda(); return false; }
      return q.t < 1 && q.y < 4;
    });
    bolas = bolas.filter(function (q) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a = (q.a || 0) + dt * 6; const r = q.t === 'caixote' ? 42 : 30; if (Math.abs(q.x - h.x) < r && q.y > h.y - 140 && q.y < h.y + 14) { if (h.giga > 0) { K.sfx('pop'); K.explode(px(q.x), py(q.y), 12, q.t === 'caixote' ? ['#b98a55', '#7a5230'] : ['#e63946', '#ff8a8a'], 200); return false; } if (tonto(q.vx > 0 ? 240 : -240)) { K.explode(px(q.x), py(q.y), 12, q.t === 'caixote' ? ['#b98a55', '#7a5230'] : ['#e63946', '#ff8a8a'], 200); K.diz(q.t === 'caixote' ? 'Au! Foi um caixote!' : 'Bah! Um tomate!', true); return false; } } if (q.y > 0) { K.explode(px(q.x), py(0), 7, q.t === 'caixote' ? ['#b98a55', '#7a5230'] : ['#e63946', '#ff8a8a'], 150); return false; } return true; });
    ondas = ondas.filter(function (q) { q.x += q.d * 520 * dt; q.t += dt; if (Math.abs(q.x - h.x) < 34 && h.y > -46) { if (tonto(q.d * 420)) K.diz('Salta por cima da onda!', true); } return q.t < 1.5; });
  }

  /* ---------------- o Robô Esmaga-Tijolos ---------------- */
  function chegaRobo() { const lado = h.x < TORRE ? 1 : -1; robo = { x: TORRE + lado * 1750, lado: lado, st: 'anda', t: 0, f: 0, ronda: 0, ataques: 0, teias: 0, pede: Math.min(9, 5 + Math.floor(n / 2)), vivo: true }; K.sfx('roar'); G.shake = 0.6; K.banner('🤖 O ROBÔ ESMAGA-TIJOLOS!', 2600); K.diz('Cuidado! O robô do Bigode quer deitar abaixo a Torre da cidade!', true); }
  function roboRonda() { ganhaForca(); robo.ronda++; robo.teias = 0; robo.ataques = 0; robo.t = 0; G.shake = 0.5; K.sfx('smash'); K.explode(px(robo.x), py(-150), 34, ['#ffd60a', '#fff', '#8d99ae'], 360); if (robo.ronda >= 3) { robo.st = 'amigo'; bolas = []; ondas = []; fase = 'amigo'; ft = 0; K.banner('💚 DESCULPA, ARANHÃO!', 2600); K.diz('Desculpa! O meu robô só quer ajudar. Podemos ser amigos?', true, 0.75); } else { robo.st = 'anda'; robo.x += robo.lado * 260; K.banner('🕸️ BOA! FALTAM ' + (3 - robo.ronda), 1500); } }
  function atualizaRobo(dt) {
    const r = robo; r.t += dt; const perto = Math.abs(h.x - r.x);
    if (r.st === 'anda') { r.x -= r.lado * (64 + Math.min(n, 12) * 4 + r.ronda * 14) * dt; r.f += dt * 4; if (r.t > Math.max(1, 1.9 - n * 0.05 - r.ronda * 0.2)) { r.st = 'aviso'; r.t = 0; r.que = perto < 330 || Math.random() < 0.45 ? 'pisa' : 'atira'; K.sfx('horn'); } }
    else if (r.st === 'aviso') { if (r.t > 0.7) { r.st = r.que; r.t = 0; r.feito = 0; } }
    else if (r.st === 'pisa') { if (r.t > 0.35 && !r.feito) { r.feito = 1; G.shake = 0.5; K.sfx('smash'); ondas.push({ x: r.x - 90, d: -1, t: 0 }, { x: r.x + 90, d: 1, t: 0 }); if (r.ronda > 0 && n > 1) r.outra = true; } if (r.outra && r.t > 0.85) { r.outra = false; ondas.push({ x: r.x - 90, d: -1, t: 0 }, { x: r.x + 90, d: 1, t: 0 }); K.sfx('smash'); } if (r.t > 1.1) acabaAtaque(); }
    else if (r.st === 'atira') { const q = 2 + r.ronda; if (r.feito < q && r.t > 0.25 + r.feito * 0.4) { r.feito++; const T = clamp(perto / 700, 0.7, 1.3); bolas.push({ t: 'caixote', x: r.x, y: -290, vx: clamp((h.x + h.vx * T * 0.5 - r.x) / T, -900, 900), vy: (h.y - 40 + 290) / T - 0.5 * 1100 * T, g: 1100 }); K.sfx('whoosh'); } if (r.t > 0.6 + q * 0.4) acabaAtaque(); }
    else if (r.st === 'cansado') { if (r.t > 6.2 - Math.min(1.6, n * 0.15)) { r.st = 'anda'; r.t = 0; r.ataques = 0; r.teias = Math.floor(r.teias / 2); K.diz('Ele acordou! Foge!', true); } }
    if (r.st !== 'cansado' && perto < 88 && h.y > -270) { if (tonto(h.x > r.x ? 480 : -480)) K.diz('Au! Que robô tão duro!', true); }
    if ((r.x - TORRE) * r.lado < 190) { coracoes--; G.shake = 0.8; K.sfx('smash'); K.banner('🏛️ A TORRE ABANOU!', 1700); r.x = TORRE + r.lado * 1200; r.st = 'anda'; r.t = 0; acabaram(); }
  }
  function acabaAtaque() { robo.ataques++; robo.t = 0; robo.st = robo.ataques >= 3 ? 'cansado' : 'anda'; if (robo.st === 'cansado') { K.banner('🕸️ ESTÁ CANSADO! PRENDE-LHE AS PERNAS!', 1900); K.diz('Está cansado! Atira teias às pernas!', true); } }

  function px(x) { return G.W / 2 + (x - cam.x) * cam.k; }
  function py(y) { return G.H / 2 + (y - cam.y) * cam.k; }
  function camara(dt) {
    const de = G.W > G.H, k = de ? G.H / 640 : Math.min(G.W / 560, G.H / 900), ty = Math.min(h.y - (de ? 95 : 60), de ? -205 : -210), tx = clamp(h.x + (fase === 'menu' ? 0 : h.dir * 110), G.W / 2 / k - 40, MW + 40 - G.W / 2 / k); if (!cam) cam = { x: tx, y: ty, k: k };
    cam.k = k; cam.x = lerp(cam.x, tx, Math.min(1, dt * 4.5)); cam.y = lerp(cam.y, ty, Math.min(1, dt * 5));
  }
  S.update = function (dt) {
    tempo += dt; ft += dt; K.comeca(dt); if (!cam) camara(0); const vai = ft > 0.6 && (K.tocou('joga') || K.tocou('salta') || K.tocou('teia'));
    if (fase === 'menu') { if (ft > 0.6 && K.tocou('hist')) historia(); else if (vai) { if (D.visto) comeca(); else historia(); } }
    else if (fase === 'origem') { if (ft > 0.8 && K.tocou('salto')) ft = 12; contaHistoria(); }
    else if (fase === 'joga') { heroi(dt); projeteis(dt); if (fase === 'joga') pedidos(dt); if (fase === 'joga' && robo) atualizaRobo(dt); }
    else if (fase === 'amigo') { heroi(dt); h.inv = 1; pedidos(dt); if (Math.random() < dt * 8) K.part(px(robo.x + rnd(-120, 120)), py(-260), { txt: esc(['💚', '⭐', '🧱']), r: rnd(18, 30), vy: -80, d: 1.4 }); if (ft > 5) { fase = 'fim'; ft = 0; D.n++; K.guarda(GUARDA, D); K.chuva(120); K.sfx('tada'); G.addStars(4 + coracoes); K.diz('A cidade está salva! Viva o Aranhão!', true); } }
    else if (vai) comeca();
    for (const a of amigos) a.f += dt; camara(dt); K.acaba();
  };

  /* ---------------- desenhar ---------------- */
  const paredes = G.cofre({});
  function parede(b) {      // o prédio pinta-se uma vez e guarda-se
    const q = b.cor + Math.round(b.w) + '-' + b.h; if (paredes[q]) return paredes[q]; if (Object.keys(paredes).length > 60) Object.keys(paredes).forEach(function (k) { delete paredes[k]; });
    const v = document.createElement('canvas'); v.width = Math.ceil(b.w); v.height = b.h; const c = v.getContext('2d'), W = v.width, H = b.h, g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, K.tom(b.cor, 1.14)); g.addColorStop(0.7, b.cor); g.addColorStop(1, K.tom(b.cor, 0.72)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(0,0,0,.07)'; c.lineWidth = 1; for (let y = 0; y < H; y += 11) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 11 % 2) * 13; x < W; x += 26) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 11); c.stroke(); } }
    c.fillStyle = K.tom(b.cor, 1.4); c.fillRect(0, 0, W, 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 10, W, 5); const nx = Math.floor((W - 20) / 62), sx = (W - nx * 62) / 2;
    for (let y = 44; y < H - 120; y += 82.5) for (let i = 0; i < nx; i++) { const x = sx + i * 62 + 11, luz = (i * 7 + Math.round(y) * 3 + b.i) % 5 < 2, w = c.createLinearGradient(x, y, x + 40, y + 52); w.addColorStop(0, luz ? '#ffeaa3' : '#a9d3ea'); w.addColorStop(1, luz ? '#f3b74d' : '#4b7898'); c.fillStyle = '#f6f1e6'; c.fillRect(x - 4, y - 4, 48, 60); c.fillStyle = w; c.fillRect(x, y, 40, 52); c.fillStyle = '#f6f1e6'; c.fillRect(x + 18.5, y, 3, 52); c.fillRect(x, y + 24, 40, 3); c.fillStyle = K.tom(b.cor, 0.62); c.fillRect(x - 7, y + 56, 54, 5); }
    const cl = ['#e63946', '#2a9d8f', '#f4a261', '#3a86ff'][b.i % 4]; c.fillStyle = '#d7e9f2'; c.fillRect(16, H - 88, W - 32, 88); c.fillStyle = 'rgba(40,60,80,.35)'; c.fillRect(24, H - 72, W - 118, 58); c.fillStyle = '#5b4030'; c.fillRect(W - 78, H - 78, 46, 78); c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(W - 42, H - 36, 3, 0, TAU); c.fill();
    for (let x = 8; x < W - 8; x += 24) { c.fillStyle = (x - 8) / 24 % 2 ? '#fff' : cl; c.beginPath(); c.moveTo(x, H - 106); c.lineTo(Math.min(x + 24, W - 8), H - 106); c.lineTo(Math.min(x + 24, W - 8), H - 84); c.arc(Math.min(x + 12, W - 20), H - 84, 12, 0, Math.PI); c.closePath(); c.fill(); }
    c.fillStyle = '#fff'; c.font = 'bold 15px "Trebuchet MS",sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(20,20,40,.75)'; K.rr(c, W / 2 - 62, H - 130, 124, 22, 6); c.fill(); c.fillStyle = '#fff'; c.fillText(['PADARIA', 'FLORES', 'LIVROS', 'GELADOS', 'BRINQUEDOS', 'FRUTARIA'][b.i % 6], W / 2, H - 114); return (paredes[q] = v);
  }
  function fundo(c, W, H) {
    if (RR) { CR.fundo(c, W, H, cam, dia, tempo); return; }
    const q = CEUS[(n - 1) % 5], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, q[0]); g.addColorStop(1, q[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); const noite = (n - 1) % 5 === 2 || (n - 1) % 5 === 4;
    if (noite) { c.fillStyle = '#ffe9a0'; for (let i = 0; i < 46; i++) { const a = Math.abs(Math.sin(i * 91.7) * 4373) % 1, b = Math.abs(Math.sin(i * 47.3) * 9127) % 1; c.fillRect(a * W, b * H * 0.6, 2, 2); } K.circ(c, W * 0.7, H * 0.18, 24, '#fff6d6'); } else { G.gfx.sun(c, W * 0.7, H * 0.2, 24, tempo); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.29 + tempo * 0.005) % 1.2) * W - W * 0.1, H * (0.1 + 0.07 * i), 26, 0.8); }
    [[0.14, 0.62, 0.24, 90], [0.3, 0.78, 0.4, 120]].forEach(function (p, j) { c.fillStyle = noite ? (j ? '#1d2748' : '#2b3865') : j ? '#7f9bb5' : '#a9c1d4'; c.globalAlpha = j ? 0.75 : 0.6; const l = p[3], o = cam.x * p[0] * cam.k, a = Math.floor(o / l), y = H * p[1] + (-205 - cam.y) * p[0] * cam.k; for (let i = a - 1; i < a + W / l + 2; i++) { const hh = (Math.abs(Math.sin(i * 12.9 + j * 5)) * 0.6 + 0.4) * H * p[2]; c.fillRect(i * l - o, y - hh, l - 7, H); } c.globalAlpha = 1; });
  }
  function pessoa(c, x, y, i, o) { o = o || {}; const e = { alt: o.menino ? 92 : 134 + (i % 3) * 6, cab: o.menino ? 1.3 : 1, forte: 0.3, pele: ['#f1c9a5', '#c98d62', '#8a5a3c', '#e8b48c'][i % 4], cabelo: ['#3b2618', '#d9a441', '#1b1b1f', '#a4522d'][i % 4], corte: i % 2 ? 'comprido' : o.menino ? 'menino' : 'curto', camisola: ROUPA[i % 6], manga: 'curta', calca: ['#2b3a55', '#5a4636', '#3d5a40'][i % 3], sapato: '#2a2a30', humor: o.humor || 'feliz' }, w = Math.sin(tempo * 9 + i), chao = o.ar ? y : apoio(x, y); actor(c, x, y, 95, 205, function (c) { c.save(); c.translate(x, y); c.scale(o.dir || 1, 1); if (o.rot) c.rotate(o.rot); G.humano(c, { pa: -0.05, da: 0.05, pb: 0.1, db: 0.05, bA: o.acena ? -1.1 + w * 0.35 : 1.4, eA: o.acena ? -0.4 : 0.2, bB: o.acena ? -2 - w * 0.35 : 1.75, eB: 0.2, chao: !o.rot, t: tempo }, e); c.restore(); }, { chao: chao, deita: chao === 0, sombra: !o.ar, pes: 26 }); }
  function gato(c, x, y, d, ar) { actor(c, x, y, 60, 90, function (c) { c.save(); c.translate(x, y); c.scale(d || 1, 1); const cor = '#e8892f', r = Math.sin(tempo * 4) * 8; c.strokeStyle = cor; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, -10); c.quadraticCurveTo(-42, -14, -34, -44 + r); c.stroke(); c.fillStyle = cor; c.beginPath(); c.ellipse(-4, -20, 19, 20, 0, 0, TAU); c.fill(); c.fillStyle = '#fbe3c4'; c.beginPath(); c.ellipse(4, -16, 9, 13, 0, 0, TAU); c.fill(); K.circ(c, 8, -46, 15, cor); [[-3, -56, 0, -70, 8, -60], [9, -60, 19, -70, 20, -54]].forEach(function (q) { K.poli(c, [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], cor); }); c.fillStyle = '#2d6a3a'; c.beginPath(); c.ellipse(5, -48, 2.8, 4, 0, 0, TAU); c.ellipse(15, -48, 2.8, 4, 0, 0, TAU); c.fill(); c.fillStyle = '#e06a7a'; c.beginPath(); c.arc(11, -42, 2.2, 0, TAU); c.fill(); c.strokeStyle = '#b5601a'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-20 + i * 7, -34); c.lineTo(-17 + i * 7, -24); c.stroke(); } c.fillStyle = cor; c.fillRect(-14, -6, 9, 7); c.fillRect(4, -6, 9, 7); c.restore(); }, { sombra: !ar, deita: y > -2, pes: 24 }); }
  function fogo(c, x, y, f) { if (RR) { CR.fogo(c, x, y, f, tempo, (x * 0.013) % 1); return; } for (let i = 0; i < 5; i++) { const u = (tempo * 1.9 + i * 0.2) % 1, r = (1 - u) * 20 * f; c.fillStyle = ['#ff5a1f', '#ff9f1c', '#ffd60a'][i % 3]; c.globalAlpha = 0.85 * (1 - u * 0.6); c.beginPath(); c.moveTo(x - r, y - u * 80 * f); c.quadraticCurveTo(x - r * 0.4, y - u * 80 * f - r * 2.6, x + Math.sin(i + tempo * 7) * 6, y - u * 80 * f - r * 3); c.quadraticCurveTo(x + r * 0.8, y - u * 80 * f - r * 1.2, x + r, y - u * 80 * f); c.arc(x, y - u * 80 * f, r, 0, Math.PI); c.fill(); } c.globalAlpha = 1; }
  function rede(c, x, y, rx, ry, q) { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; for (let i = 0; i < q; i++) { const a = -0.6 + i * 0.5; c.beginPath(); c.moveTo(x - rx, y + Math.sin(a) * ry); c.quadraticCurveTo(x, y - Math.sin(a * 2 + 1) * ry * 0.6, x + rx, y - Math.cos(a) * ry * 0.7); c.stroke(); } }
  function desSos(c, s) {
    const x = s.x, y = s.y, ok = s.st === 'salvo';
    if (s.t === 'fogo') { if (!ok || s.bomb) { if (s.b && !ok) { const Y = -s.b.h, X = s.b.x + s.b.w / 2, on = chama(s); fogo(c, X - 92, Y + 6, on ? 1.15 : 0.3); fogo(c, X + 92, Y + 6, on ? 1.15 : 0.3); } } if (s.st === 'colo') pessoa(c, x - h.dir * 22, y + 40, s.i, { dir: h.dir, acena: true, ar: true }); else pessoa(c, x, y, s.i, { acena: true, humor: ok ? 'feliz' : 'neutro' }); }
    else if (s.t === 'gato') gato(c, x, s.st === 'colo' ? y - 60 : y, s.st === 'colo' ? h.dir : 1, s.st === 'colo');
    else if (s.t === 'ladrao') { actor(c, x, s.yo || 0, 130, 250, function (c) { G.aranhao.bandido(c, { x: x, y: 0, yOff: s.yo || 0, dir: s.dir, vx: ok ? 0 : s.vx, passo: s.f * 2.2, st: ok ? 'amigo' : 'foge', cor: '#8a5fbf', roubado: ok ? 0 : 5, teias: s.teias, nome: s.nome }, tempo); }, { chao: 0, pes: 34 }); }
    else if (s.t === 'piano') {
      const Y = -s.b.h, u = s.T / s.max; c.strokeStyle = '#e0a020'; c.lineWidth = 12; c.beginPath(); c.moveTo(s.b.x + s.b.w - 40, Y); c.lineTo(s.b.x + s.b.w - 40, Y - 150); c.lineTo(x + 26, Y - 150); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(s.b.x + s.b.w - 90, Y); c.lineTo(s.b.x + s.b.w - 40, Y - 110); c.lineTo(x - 30, Y - 150); c.stroke();
      if (!ok) { c.strokeStyle = u < 0.35 ? '#ff5a5f' : '#c9a36a'; c.lineWidth = 1.5 + 4 * u; c.beginPath(); c.moveTo(x, Y - 150); c.lineTo(x, y - 34); c.stroke(); if (u < 0.5) { c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, Y - 100 + i * 9); c.lineTo(x + (i % 2 ? 9 : -9), Y - 106 + i * 9); c.stroke(); } } } if (s.teias) { c.strokeStyle = '#fff'; c.lineWidth = 2.5; for (let i = 0; i < s.teias; i++) { c.beginPath(); c.moveTo(x - 30 + i * 20, y - 20); c.lineTo(x - 62 + i * 38, Y - 146); c.stroke(); } }
      actor(c, x, y, 90, 80, function (c) { c.save(); c.translate(x, y); c.rotate(ok ? 0 : Math.sin(tempo * 2.4) * 0.07); const yb = ok ? -36 : 0; c.fillStyle = '#23181c'; K.rr(c, -52, yb - 36, 104, 58, 7); c.fill(); c.fillStyle = '#3c2a30'; c.fillRect(-52, yb - 36, 104, 9); c.fillStyle = '#fff'; c.fillRect(-46, yb + 2, 92, 13); c.fillStyle = '#111'; for (let i = 0; i < 12; i++) if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(-40 + i * 7.4, yb + 2, 4, 8); c.fillStyle = '#23181c'; c.fillRect(-48, yb + 22, 8, 14); c.fillRect(40, yb + 22, 8, 14); if (s.teias) rede(c, 0, -8 + yb, 54, 28, s.teias); c.restore(); }, { chao: 0, deita: ok, pes: 56 }); pessoa(c, x + (ok ? 90 : 0), 0, s.i, { menino: true, acena: true, humor: ok ? 'feliz' : 'neutro' });
    } else {
      actor(c, x, 0, 130, 110, function (c) { c.save(); c.translate(x, 0); c.scale(s.dir, 1); const cor = ROUPA[s.i % 6], g = c.createLinearGradient(0, -86, 0, -10); g.addColorStop(0, K.tom(cor, 1.3)); g.addColorStop(1, K.tom(cor, 0.7)); if (!RR) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 2, 92, 8, 0, 0, TAU); c.fill(); } c.fillStyle = g; c.beginPath(); c.moveTo(-88, -20); c.quadraticCurveTo(-90, -50, -62, -52); c.quadraticCurveTo(-46, -88, -14, -88); c.lineTo(10, -88); c.quadraticCurveTo(32, -86, 46, -54); c.quadraticCurveTo(88, -50, 88, -20); c.closePath(); c.fill(); c.fillStyle = '#bfe6f7'; c.beginPath(); c.moveTo(-46, -54); c.quadraticCurveTo(-36, -78, -14, -78); c.lineTo(-10, -78); c.lineTo(-10, -54); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-2, -78); c.lineTo(8, -78); c.quadraticCurveTo(24, -76, 34, -54); c.lineTo(-2, -54); c.closePath(); c.fill(); K.circ(c, 12, -62, 8, '#e8b48c'); c.fillStyle = '#3b2618'; c.fillRect(3, -72, 16, 6);
      c.fillStyle = '#ffeaa3'; c.beginPath(); c.ellipse(82, -34, 6, 8, 0, 0, TAU); c.fill(); [-52, 52].forEach(function (w) { K.circ(c, w, -16, 17, '#1d1f27'); K.circ(c, w, -16, 9, '#c9d1d9'); c.strokeStyle = '#6b7280'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = (ok ? 0 : tempo * 16) + i * 1.05; c.beginPath(); c.moveTo(w - Math.cos(a) * 9, -16 - Math.sin(a) * 9); c.lineTo(w + Math.cos(a) * 9, -16 + Math.sin(a) * 9); c.stroke(); } }); if (s.teias) rede(c, 0, -42, 86, 34, s.teias); c.restore(); }, { pes: 96 });
      if (RR && dia.noite > 0.3 && !ok) RR.clarao(c, x + s.dir * 96, -34, 70, '255,232,170', 0.7);
    }
    if (!ok && s.st !== 'colo') { const Y = s.t === 'piano' ? y - 74 : s.t === 'ladrao' ? -218 + (s.yo || 0) : s.t === 'carro' ? -122 : y - 176, u = s.T / s.max; K.circ(c, x, Y, 21, 'rgba(20,25,45,.8)'); c.strokeStyle = u < 0.35 ? '#ff5a5f' : '#7ff59a'; c.lineWidth = 6; c.beginPath(); c.arc(x, Y, 21, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.stroke(); K.emoji(c, IC[s.t], x, Y + 1, 22); }
  }
  function desRobo(c) { actor(c, robo.x, 0, 300, 390, desRobo2, { pes: 120 }); }
  function desRobo2(c) {
    const r = robo, d = -r.lado, am = r.st === 'amigo', cs = r.st === 'cansado', a = r.st === 'anda' ? Math.sin(r.f) : 0, cor = am ? '#4fb477' : '#7c8798', sobe = r.st === 'aviso' && r.que === 'pisa' ? -26 : 0; c.save(); c.translate(r.x, cs ? 12 : 0); c.scale(d, 1); if (r.st === 'aviso') c.translate(Math.sin(tempo * 60) * 3, 0);
    if (!RR) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 2, 110, 10, 0, 0, TAU); c.fill(); } [-1, 1].forEach(function (s) { const y = (s > 0 ? sobe : 0) - Math.max(0, a * s) * 18, g = c.createLinearGradient(s * 40 - 24, 0, s * 40 + 24, 0); g.addColorStop(0, K.tom(cor, 1.25)); g.addColorStop(1, K.tom(cor, 0.6)); c.fillStyle = g; K.rr(c, s * 42 - 22, -108 + y, 44, 90, 8); c.fill(); c.fillStyle = K.tom(cor, 0.5); K.rr(c, s * 42 - 32, -24 + y, 68, 24, 8); c.fill(); });
    const g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, K.tom(cor, 0.75)); g.addColorStop(0.4, K.tom(cor, 1.2)); g.addColorStop(1, K.tom(cor, 0.6)); c.fillStyle = g; K.rr(c, -86, -258, 172, 156, 20); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke(); [[-68, -240], [68, -240], [-68, -122], [68, -122]].forEach(function (q) { K.circ(c, q[0], q[1], 5, K.tom(cor, 0.5)); });
    c.fillStyle = '#26303f'; K.rr(c, -44, -176, 88, 52, 8); c.fill(); for (let i = 0; i < 3; i++) K.circ(c, -26 + i * 26, -150, 9, i < 3 - r.ronda ? '#ff5a5f' : '#7ff59a'); c.save(); K.rr(c, -34, -326, 68, 74, 30); c.fillStyle = 'rgba(190,230,250,.5)'; c.fill(); c.clip(); c.save(); c.translate(-2, -204); c.scale(0.8, 0.8); G.aranhao.bandido(c, { x: 0, y: 0, dir: 1, vx: 0, passo: tempo, st: am ? 'amigo' : 'x', cor: '#c1272d', roubado: 0, teias: 0, nome: '' }, tempo); c.restore(); c.restore();
    const b = r.st === 'atira' ? -2.2 + Math.sin(tempo * 14) * 0.5 : am ? -2 + Math.sin(tempo * 6) * 0.4 : cs ? 1.5 : 0.7 + a * 0.3; [-1, 1].forEach(function (s) { c.save(); c.translate(s * 88, -226); c.rotate(s > 0 ? b : Math.PI - b); c.fillStyle = K.tom(cor, 0.85); K.rr(c, -14, -15, 96, 30, 12); c.fill(); K.circ(c, 92, 0, 25, K.tom(cor, 0.6)); c.restore(); }); if (r.teias) rede(c, 0, -62, 80, 40, r.teias); if (cs) for (let i = 0; i < 3; i++) G.gfx.star(c, Math.cos(tempo * 4 + i * 2.1) * 74, -340 + Math.sin(tempo * 4 + i * 2.1) * 12, 13, '#ffd60a', tempo * 3); c.restore();
  }
  function pelo(c, x, y, rx, ry, q, s) {      // pelinhos do modo realista, sempre nos mesmos sítios
    for (let m = 0; m < 2; m++) { c.strokeStyle = m ? 'rgba(170,255,185,.42)' : 'rgba(6,50,18,.5)'; c.lineWidth = 1.3; c.beginPath(); for (let i = m; i < q * 2; i += 2) { const a = i * 2.39996 + s, d = Math.sqrt((i + 0.5) / (q * 2)) * 1.02, X = x + Math.cos(a) * rx * d, Y = y + Math.sin(a) * ry * d, l = 5 + (i * 7 % 5); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * l * d - 3, Y + Math.sin(a) * l * d + 2); } c.stroke(); }
  }
  function desGigante(c) {      // a aranha gigante: oito patas, os olhos da máscara e um sorriso
    const k = h.gk * (h.giga > 0 && h.giga < 2 ? 1 + 0.05 * Math.sin(tempo * 26) : 1), f = h.f * 4, anda = h.chao ? clamp(Math.abs(h.vx) / 200, 0, 1) : 0, sal = Math.sin(tempo * 3) * 2; if (h.zip) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(h.x, h.y - 100); c.lineTo(h.zip.x, h.zip.y); c.stroke(); }
    const chao = apoio(h.x, h.y); actor(c, h.x, h.y, 200 * k + 20, 210 * k + 20, function (c) {
    c.save(); c.translate(h.x, h.y); if (h.giga < 2 && Math.floor(tempo * 10) % 2) c.globalAlpha = 0.75; c.scale(h.dir * k, k); c.lineCap = c.lineJoin = 'round'; c.fillStyle = 'rgba(0,0,0,.22)'; if (h.chao && !RR) { c.beginPath(); c.ellipse(0, 2, 130, 10, 0, 0, TAU); c.fill(); }
    const pata = function (i, tras) { const s = i < 2 ? -1 : 1, l = i % 2, fa = f + i * 1.7 + (tras ? Math.PI : 0), px0 = s * (18 + l * 16), jx = s * (62 + l * 34) + Math.cos(fa) * 9 * anda, jy = -148 + l * 30 - (tras ? 10 : 0), pe = s * (82 + l * 52) + (tras ? -s * 16 : 0) + Math.cos(fa) * 24 * anda, py0 = h.chao ? -Math.max(0, Math.sin(fa)) * 24 * anda : 6 + Math.sin(tempo * 9 + i) * 8; c.strokeStyle = tras ? '#14602a' : '#1f8f39'; c.lineWidth = 13; c.beginPath(); c.moveTo(px0, -74); c.lineTo(jx, jy); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(jx, jy); c.lineTo(pe, py0 - 4); c.stroke(); K.circ(c, jx, jy, 8, tras ? '#1f8f39' : '#36c752'); };
    for (let i = 0; i < 4; i++) pata(i, true); let g = c.createRadialGradient(-62, -112 + sal, 6, -46, -86 + sal, 66); g.addColorStop(0, '#7ff59a'); g.addColorStop(0.45, '#36c752'); g.addColorStop(1, '#1a7a31'); c.fillStyle = g; c.beginPath(); c.ellipse(-48, -84 + sal, 62, 50, -0.12, 0, TAU); c.fill();
    if (RR) pelo(c, -48, -84 + sal, 60, 48, 130, 0.12); c.strokeStyle = 'rgba(255,214,10,.95)'; c.lineWidth = 7; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-30, -84 + sal, 28 + i * 15, Math.PI - 0.5, Math.PI + 0.5); c.stroke(); }
    g = c.createRadialGradient(34, -100 + sal, 4, 46, -80 + sal, 46); g.addColorStop(0, '#8dfaa6'); g.addColorStop(0.5, '#36c752'); g.addColorStop(1, '#1f8f39'); c.fillStyle = g; c.beginPath(); c.arc(46, -80 + sal, 42, 0, TAU); c.fill(); if (RR) pelo(c, 46, -80 + sal, 40, 40, 60, 0); for (let i = 0; i < 4; i++) pata(i, false);
    [[34, -92, 13, 17], [64, -92, 11, 16]].forEach(function (o) { c.fillStyle = '#0b3d16'; c.beginPath(); c.ellipse(o[0], o[1] + sal, o[2] + 3, o[3] + 3, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(o[0], o[1] + sal, o[2], o[3], 0, 0, TAU); c.fill(); K.circ(c, o[0] + 4, o[1] + 2 + sal, 5.5, '#111'); K.circ(c, o[0] + 6, o[1] - 1 + sal, 2, '#fff'); }); K.circ(c, 40, -115 + sal, 4.5, '#fff', '#0b3d16', 2); K.circ(c, 58, -115 + sal, 4.5, '#fff', '#0b3d16', 2);
    c.strokeStyle = '#0b3d16'; c.lineWidth = 4; c.beginPath(); c.arc(50, -68 + sal, 14, 0.25, Math.PI - 0.25); c.stroke(); c.restore();
    }, { chao: chao, deita: chao === 0, pes: 130 * k });
  }
  function desHeroi(c) {
    if (h.gk > 0.12 && h.giga > 0) { desGigante(c); return; }
    const p = { pa: -0.08, da: 0, pb: 0.12, db: 0, bA: 1.45, eA: 0.35, bB: 1.8, eB: 0.35, incl: 0, chao: h.chao, t: tempo }, M = G.aranhao.magro; let a = h.zip;
    if (h.zip) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(h.x + h.dir * 14, h.y - 110); c.lineTo(h.zip.x, h.zip.y); c.stroke(); p.bA = Math.atan2(h.zip.y - h.y + 100, Math.abs(h.zip.x - h.x)); p.bB = p.bA - 0.2; p.pa = 0.3; p.pb = -0.3; p.da = 0.6; p.db = 0.8; }
    else if (h.tonto > 0) { p.bA = -2; p.bB = -2.4; p.incl = Math.sin(tempo * 12) * 0.2; } else if (!h.chao) { p.pa = -0.7; p.pb = 0.4; p.da = 1.1; p.db = 0.6; p.bA = -0.7; p.bB = 2.4; p.eB = 0.9; p.incl = 0.1; } else if (Math.abs(h.vx) > 30) Object.assign(p, G.humano.passo(h.f * 5, clamp(Math.abs(h.vx) / 280, 0.3, 1)));
    if (h.lanca > 0) { p.bA = -0.1; p.eA = 0; } if (h.leva) { p.bA = 0.1; p.eA = -0.7; p.bB = 0.3; p.eB = -0.7; } if (fase === 'amigo' || fase === 'fim') { p.bA = -1.2 + Math.sin(tempo * 8) * 0.3; p.bB = -1.8; }
    M.costas = null; M.luva = null; M.bota = false; M.sapato = '#0b3d16'; M.camisola = M.mascara = '#36c752'; M.camisolaB = '#1f8f39'; const chao = apoio(h.x, h.y); if (RR && h.chao && Math.abs(h.vx) < 30) { p.bA += Math.sin(tempo * 2.2) * 0.05; p.bB -= Math.sin(tempo * 2.2) * 0.05; } actor(c, h.x, h.y, 110, 215, function (c) { c.save(); c.translate(h.x, h.y); if (h.inv > 0 && fase === 'joga' && Math.floor(tempo * 12) % 2) c.globalAlpha = 0.55; c.scale(h.dir, 1); c.rotate(p.incl || 0); G.humano(c, p, M); c.restore(); }, { chao: chao, deita: chao === 0, pes: 26 }); if (h.tonto > 0) G.aranhao.tonto(c, h.x, h.y - 150, tempo);
  }
  function aranha(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); K.circ(c, 0, 0, 30, 'rgba(127,245,154,' + (0.28 + 0.12 * Math.sin(tempo * 6)) + ')'); c.strokeStyle = '#1f8f39'; c.lineWidth = 2.6; c.lineCap = 'round'; for (let i = 0; i < 4; i++) [-1, 1].forEach(function (d) { const w = Math.sin(tempo * 9 + i) * 2, a = -9 + i * 6; c.beginPath(); c.moveTo(0, a * 0.4); c.lineTo(d * 13, a - 5 + w); c.lineTo(d * 20, a + 7 + w); c.stroke(); }); K.circ(c, 0, 3, 10, '#36c752'); K.circ(c, 0, -8, 7, '#2ba848'); K.circ(c, -3, -9, 2.6, '#fff'); K.circ(c, 3, -9, 2.6, '#fff'); K.circ(c, -3, -9, 1.2, '#111'); K.circ(c, 3, -9, 1.2, '#111'); c.fillStyle = '#ffd60a'; c.fillRect(-4, 2, 8, 3); c.restore(); }
  function desOrigem(c, sa, W, H) {
    const k = Math.min(H / 430, W / 380), cy = H * 0.8, t = ft; if (RR) CR.relva(c, W, H, cy - 40 * k); else { c.fillStyle = '#6fbf4b'; c.fillRect(0, cy - 26 * k, W, H); c.fillStyle = '#58a53b'; c.fillRect(0, cy + 14 * k, W, H); } c.save(); c.translate(W / 2, cy); c.scale(k * 1.5, k * 1.5);
    if (RR) CR.arvore(c, 78, 0); else { c.fillStyle = '#7a5230'; c.fillRect(66, -150, 24, 150); [[78, -170, 46], [48, -156, 34], [110, -152, 36], [84, -200, 34]].forEach(function (q) { K.circ(c, q[0], q[1], q[2], '#3f8f3a'); }); K.circ(c, 66, -182, 20, '#56ab4c'); }
    const mao = [22, -54], desce = clamp(t / 3.3, 0, 1), ax = lerp(48, mao[0], desce), ay = lerp(-150, mao[1] - 7, desce * desce * (3 - 2 * desce)), sobe = t > 5.2 ? (t - 5.2) * 90 : 0;
    const vira = clamp((t - 5.6) / 2.6, 0, 1); if (t > 5.6 && t < 8.4) { for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(127,245,154,' + (0.7 - i * 0.18) + ')'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -20 - ((t * 70 + i * 42) % 126), 34 + i * 3, 9, 0, 0, TAU); c.stroke(); } if (Math.random() < 0.4) K.part(W / 2 + rnd(-60, 60) * k, cy - rnd(0, 180) * k, { vy: -90, d: 0.8, r: rnd(3, 7), cor: esc(['#36c752', '#7ff59a', '#ffd60a']) }); }
    const heroi = t > 8.4 || (vira > 0.35 && Math.sin(t * t * 3.2) > 0.75 - vira * 1.5);     // pisca entre o menino e o Aranhão, cada vez mais depressa
    c.save(); if (t > 5.6 && t < 8.4) c.translate(Math.sin(t * 50) * 1.6 * vira, 0);
    actor(c, 0, 0, 110, 200, function (c) {
    if (heroi) { const M = G.aranhao.magro, pose = t > 8.4; M.costas = null; M.luva = null; M.bota = false; M.sapato = '#0b3d16'; M.camisola = M.mascara = '#36c752'; M.camisolaB = '#1f8f39'; G.humano(c, { pa: -0.35, da: 0.2, pb: 0.35, db: 0.1, bA: pose ? -1.1 + Math.sin(tempo * 6) * 0.12 : 1.2, eA: 0, bB: pose ? 2.2 : 1.9, eB: pose ? -1.6 : 0.2, chao: true, t: tempo }, M); }
    else G.humano(c, { pa: -0.05, da: 0.05, pb: 0.1, db: 0.05, bA: t < 5.2 ? 0.55 : 1.1 + Math.sin(tempo * 20) * 0.15, eA: t < 5.2 ? -0.35 : -0.8, bB: 1.7, eB: 0.3, chao: true, t: tempo, cabeca: t > 1 && t < 5.2 ? 0.2 : 0 }, { alt: 96, cab: 1.42, forte: 0.15, pele: '#f1c9a5', cabelo: '#4a2f1b', corte: 'menino', camisola: '#3a86ff', manga: 'curta', calca: '#2b3a55', sapato: '#e63946', humor: 'feliz' });
    }, { pes: 24 });
    c.restore(); if (t < 6.6) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ax + 4, -165); c.lineTo(ax, ay - sobe); c.stroke(); aranha(c, ax, ay - sobe, 0.5); } if (t > 3.6 && t < 5.2) K.letra(c, 'PIC!', mao[0] + 16, mao[1] - 34 - (t - 3.6) * 8, 17, '#7ff59a');
    c.restore(); const m = W - sa.l - sa.r - 40, tx = t < 3.6 ? 'Era uma vez um menino...' : t < 5.6 ? '🕷️ Uma aranha mágica picou-o!' : t < 8.4 ? '✨ E ele começou a ficar verde...' : '💚 O ARANHÃO VERDE!'; K.pinta(c); K.letra(c, tx, W / 2, sa.t + (W > H ? 40 : 96), clamp(H * 0.07, 22, 34), '#fff', m); K.botao(c, 'salto', W - sa.r - 44, H - sa.b - 44, 28, '⏭️', { cor: 'rgba(255,255,255,.85)' });
  }
  S.draw = function (c) {
    const sa = K.desenha(), W = G.W, H = G.H, de = W > H; if (!cam) return; realDia(); fundo(c, W, H); if (fase === 'origem') { desOrigem(c, sa, W, H); return; } const x0 = cam.x - W / 2 / cam.k - 20, x1 = cam.x + W / 2 / cam.k + 20, yb = cam.y + H / 2 / cam.k + 10; c.save(); c.translate(W / 2, H / 2); c.scale(cam.k, cam.k); c.translate(-cam.x, -cam.y);
    // a Torre da cidade
    if (TORRE + 160 > x0 && TORRE - 160 < x1) { if (RR) CR.torre(c, TORRE, dia); else { const g = c.createLinearGradient(TORRE - 100, 0, TORRE + 100, 0); g.addColorStop(0, '#f3e3c3'); g.addColorStop(1, '#b39a6d'); c.fillStyle = g; c.fillRect(TORRE - 94, -230, 188, 230); c.fillRect(TORRE - 60, -560, 120, 330); c.fillStyle = '#8c3b2e'; c.fillRect(TORRE - 104, -236, 208, 12); c.fillRect(TORRE - 72, -566, 144, 12); K.circ(c, TORRE, -480, 40, '#fffdf3', '#8c3b2e', 6); } c.strokeStyle = '#2b2b33'; c.lineWidth = 5; c.beginPath(); c.moveTo(TORRE, -480); c.lineTo(TORRE + Math.cos(tempo * 0.4) * 27, -480 + Math.sin(tempo * 0.4) * 27); c.moveTo(TORRE, -480); c.lineTo(TORRE + Math.cos(tempo * 0.05) * 17, -480 + Math.sin(tempo * 0.05) * 17); c.stroke(); if (!RR) { c.fillStyle = '#5b4030'; c.beginPath(); c.moveTo(TORRE - 34, 0); c.lineTo(TORRE - 34, -80); c.arc(TORRE, -80, 34, Math.PI, 0); c.lineTo(TORRE + 34, 0); c.fill(); for (let i = 0; i < 2; i++) { c.fillStyle = '#6b8fa8'; K.rr(c, TORRE - 16, -400 + i * 90, 32, 54, 14); c.fill(); } } for (let i = 0; i < 5; i++) K.emoji(c, i < coracoes ? '💚' : '🤍', TORRE - 72 + i * 36, -204, 26); }
    for (const b of predios) if (b.x + b.w + 80 > x0 && b.x - 80 < x1) { if (RR) { c.drawImage(CR.predio(b, dia), b.x, -b.h, b.w, b.h); CR.telhado(c, b, dia); continue; } c.drawImage(parede(b), b.x, -b.h, b.w, b.h); c.fillStyle = K.tom(b.cor, 0.6); c.fillRect(b.x - 8, -b.h - 4, b.w + 16, 10); c.fillStyle = '#8b949e'; c.fillRect(b.x + 18, -b.h - 40, 30, 36); c.fillStyle = '#5d6670'; c.fillRect(b.x + 14, -b.h - 45, 38, 8); }
    for (const p of plats) if (p.var && p.x1 > x0 && p.x0 < x1) { if (RR) { CR.varanda(c, p, dia); continue; } c.fillStyle = '#4b5563'; c.fillRect(p.x0, p.y, p.x1 - p.x0, 9); c.strokeStyle = '#6b7280'; c.lineWidth = 3; c.beginPath(); for (let x = p.x0 + 3; x <= p.x1; x += 16) { c.moveTo(x, p.y); c.lineTo(x, p.y - 26); } c.moveTo(p.x0, p.y - 26); c.lineTo(p.x1, p.y - 26); c.stroke(); K.emoji(c, '🪴', p.x0 + 20, p.y - 14, 22); }
    if (RR) CR.chao(c, x0, x1, yb, dia); else { c.fillStyle = '#b8b3a8'; c.fillRect(x0, 0, x1 - x0, 26); c.fillStyle = '#d8d3c6'; c.fillRect(x0, 0, x1 - x0, 6); c.fillStyle = '#41464f'; c.fillRect(x0, 26, x1 - x0, yb); c.fillStyle = '#f5e6a8'; for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) c.fillRect(x, 74, 62, 7); }
    for (let x = Math.floor(x0 / 640) * 640 + 60; x < x1; x += 640) if (x > 0 && x < MW) { if (RR) { CR.candeeiro(c, x, dia); continue; } c.strokeStyle = '#3b4252'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -170); c.quadraticCurveTo(x, -190, x + 26, -190); c.stroke(); K.circ(c, x + 32, -184, 10, '#fff3b0'); }
    for (const a of amigos) if (a.x > x0 - 60 && a.x < x1 + 60) { if (a.bandido) actor(c, a.x, 0, 130, 250, function (c) { G.aranhao.bandido(c, { x: a.x, y: 0, dir: 1, vx: 0, passo: a.f, st: 'amigo', cor: '#8a5fbf', roubado: 0, teias: 0, nome: a.bandido }, tempo); }, { pes: 34 }); else pessoa(c, a.x, -Math.abs(Math.sin(a.f * 5)) * 6, a.i, { acena: true }); }
    if (robo) desRobo(c); for (const s of sos) if (s.st !== 'colo' && s.x > x0 - 300 && s.x < x1 + 200) desSos(c, s);
    for (const q of ondas) { c.strokeStyle = 'rgba(255,214,102,' + clamp(1.6 - q.t, 0, 1) + ')'; c.lineWidth = 9; c.beginPath(); c.arc(q.x - q.d * 16, 0, 42, q.d > 0 ? -1.4 : Math.PI, q.d > 0 ? 0 : Math.PI + 1.4); c.stroke(); }
    for (const q of bolas) { if (q.t === 'tomate') { K.circ(c, q.x, q.y, 13, '#e63946'); K.circ(c, q.x - 4, q.y - 4, 4, '#ff9aa2'); c.fillStyle = '#2f9e44'; c.fillRect(q.x - 5, q.y - 16, 10, 5); } else { c.save(); c.translate(q.x, q.y); c.rotate(q.a || 0); if (RR) { CR.caixote(c, 0, 0, 56, 56); c.restore(); continue; } c.fillStyle = '#b98a55'; c.fillRect(-28, -28, 56, 56); c.strokeStyle = '#7a5230'; c.lineWidth = 6; c.strokeRect(-25, -25, 50, 50); c.beginPath(); c.moveTo(-25, -25); c.lineTo(25, 25); c.stroke(); c.restore(); } }
    if (h.leva && !(h.giga > 0)) desSos(c, h.leva); desHeroi(c); if (h.leva && h.giga > 0) desSos(c, h.leva); for (const q of teias) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q.x - q.vx * 0.05, q.y - q.vy * 0.05); c.lineTo(q.x, q.y); c.stroke(); G.aranhao.bola(c, q.x, q.y, 12, q.t * 12); }
    if (RR) { CR.reflexo(c, W, H, cam, dia); CR.raios(c, x0, x1, cam.y - H / 2 / cam.k, yb, dia, tempo); }
    if (fase === 'joga' && (!h.leva || h.giga > 0)) { const a = alvo(); if (a) { c.strokeStyle = '#ffd60a'; c.lineWidth = 4; c.setLineDash([12, 9]); c.lineDashOffset = -tempo * 40; c.beginPath(); c.arc(a.x, a.y, a.o === robo ? 74 : 60, 0, TAU); c.stroke(); c.setLineDash([]); } } c.restore(); K.pinta(c); painel(c, sa, W, H, de);
  };
  function seta(c, x, ic, u, sa, W, H, i) { const X = px(x); if (X > 50 && X < W - 50) return; const d = X > W / 2 ? 1 : -1, qx = d > 0 ? W - sa.r - 38 : sa.l + 38, qy = W > H ? sa.t + (d > 0 ? 88 : 100) + i * 44 : H * 0.34 + i * 54; K.poli(c, [[qx + d * 34, qy], [qx + d * 16, qy - 15], [qx + d * 16, qy + 15]], '#ffd60a'); K.circ(c, qx, qy, 21, 'rgba(20,25,45,.85)'); c.strokeStyle = u < 0.35 ? '#ff5a5f' : '#7ff59a'; c.lineWidth = 5; c.beginPath(); c.arc(qx, qy, 21, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.stroke(); K.emoji(c, ic, qx, qy + 1, 21); }
  function painel(c, sa, W, H, de) {
    const r = clamp(Math.min(W, H) * 0.125, 40, 62), tp = sa.t + 10, le = sa.l + 12;
    if (fase === 'menu' || fase === 'fim' || fase === 'outra') {
      const w = Math.min(W - 30, 560), hh = de ? Math.min(250, H - 90) : 300, x = W / 2 - w / 2, y = de ? H / 2 - hh / 2 + 18 : H * 0.3; K.caixa(c, x, y, w, hh, 22, 'rgba(16,45,30,.88)', '#7ff59a', 4); const m = w - 40;
      K.letra(c, fase === 'menu' ? '🕷️ O ARANHÃO SALVA A CIDADE' : fase === 'fim' ? '🏙️ A CIDADE ESTÁ SALVA!' : '💪 VAMOS OUTRA VEZ!', W / 2, y + 38, 30, '#7ff59a', m); K.letra(c, fase === 'menu' ? 'Magrinho, sem força... mas com muitas teias!' : fase === 'fim' ? '💚 ' + coracoes + ' de 5 corações     🙋 ' + feitos + ' salvos hoje' : 'Vai primeiro ao relógio que está vermelho!', W / 2, y + 80, 19, '#fff', m); K.letra(c, fase === 'menu' && !D.salvos ? '🔥 😺 🦹 🎹 🚗 🤖' : '🙋 Já salvaste ' + D.salvos + ' ao todo', W / 2, y + 116, 20, '#ffe08a', m);
      const bw = Math.min(260, m - 90), by = y + hh - 78; K.zona('joga', W / 2 - bw / 2, by, bw, 58); K.caixa(c, W / 2 - bw / 2, by, bw, 58, 29, '#2f9e44', '#fff', 3); K.letra(c, '▶️ DIA ' + D.n, W / 2, by + 30, 24, '#fff', bw - 20); if (fase === 'menu') K.botao(c, 'hist', x + w - 44, by + 29, 25, '📖', { cor: '#ffe08a' }); return;
    }
    const bw = Math.min(de ? 330 : W - 150, 330); K.caixa(c, le, tp, bw, 62, 16, 'rgba(15,25,45,.68)'); for (let i = 0; i < 5; i++) K.emoji(c, i < coracoes ? '💚' : '🤍', le + 18 + i * Math.min(27, (bw - 78) / 5), tp + 19, Math.min(21, (bw - 78) / 5)); K.letra(c, 'DIA ' + n, le + bw - 34, tp + 19, 17, '#ffe08a', 60);
    if (robo) { for (let i = 0; i < 3; i++) K.circ(c, le + 46 + i * 24, tp + 45, 8, i < 3 - robo.ronda ? '#ff5a5f' : '#7ff59a', '#fff', 2); K.emoji(c, '🤖', le + 20, tp + 45, 20); if (robo.st === 'cansado') K.letra(c, '🕸️ ' + robo.teias + '/' + robo.pede, le + bw - 60, tp + 45, 18, '#fff', 110); } else { const p = precisa(), l = bw - 82; K.emoji(c, '🙋', le + 20, tp + 45, 19); c.fillStyle = 'rgba(255,255,255,.25)'; K.rr(c, le + 38, tp + 39, l, 12, 6); c.fill(); c.fillStyle = '#7ff59a'; if (feitos) { K.rr(c, le + 38, tp + 39, Math.max(12, l * feitos / p), 12, 6); c.fill(); } K.letra(c, feitos + '/' + p, le + bw - 20, tp + 46, 15, '#fff', 38); }
    let i = 0; for (const s of sos) if (s.st !== 'salvo' && s.st !== 'colo') seta(c, s.x, IC[s.t], s.T / s.max, sa, W, H, i++); if (robo && fase === 'joga') seta(c, robo.x, '🤖', clamp((Math.abs(robo.x - TORRE) - 190) / 1500, 0, 1), sa, W, H, i); if (h.leva) { const s = h.leva; K.caixa(c, W / 2 - 92, tp + 70, 184, 34, 17, s.T / s.max < 0.35 ? '#c1272d' : 'rgba(15,25,45,.75)'); K.letra(c, '⬇️ ATÉ AO CHÃO ' + Math.ceil(s.T), W / 2, tp + 88, 17, '#fff', 168); }
    if (fase !== 'joga') return; const by = H - sa.b - r - 16, rx = W - sa.r - r - 14, a = alvo(); K.stick(c, 'mov', sa.l + r * 1.15 + 14, by - 4, r * 1.12, '#36c752'); K.botao(c, 'salta', rx, by, r, '⬆️', { cor: '#2f9e44', nome: 'SALTA' }); K.botao(c, 'teia', rx - r * 2.05, by + r * 0.2, r * 0.84, '🕸️', { cor: '#d64545', nome: 'TEIA', brilha: !!a && (!h.leva || h.giga > 0), apagado: !!h.leva && !(h.giga > 0) }); K.botao(c, 'sobe', rx - r * 0.15, by - r * 2.2, r * 0.8, '🕷️', { cor: '#7c5cff', nome: 'SOBE' });
    const gx = rx - r * 2.15, gy = by - r * 1.85, on = h.giga > 0, u = on ? h.giga / GIGA : h.forca; c.strokeStyle = on ? '#7ff59a' : '#ffd60a'; c.lineWidth = 6; c.beginPath(); c.arc(gx, gy, r * 0.87, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.stroke(); K.botao(c, 'giga', gx, gy, r * 0.8, on ? '🕷️' : '💪', { cor: u >= 1 || on ? '#7ff59a' : '#8a94a6', nome: 'GIGANTE', brilha: !on && u >= 1, apagado: !on && u < 1 });
  }
  S.api = function () { return { fase: fase, h: h, sos: sos, robo: robo, feitos: feitos, coracoes: coracoes, n: n, D: D, precisa: precisa(), plats: plats, predios: predios, bolas: bolas, ondas: ondas, cam: cam, chama: chama, alvo: alvo(), dia: function (q) { D.n = q; comeca(); }, novo: novoSos, robot: function () { sos = []; h.leva = null; feitos = precisa(); chegaRobo(); } }; };
  G.scenes.salvacidade = S;
})();
