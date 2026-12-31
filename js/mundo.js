/* O MUNDO DO ISAAC (pedido do Isaac, 2026-12-24): "nós temos tudo o que tu tens dos meus jogos,
   vamos juntar e fazer um jogo gigante".
   Um mundo visto de cima onde CADA jogo é uma casa. As casas e as terras fazem-se sozinhas a partir
   das categorias do menu (G.CATEGORIAS): um jogo novo aparece aqui sem se mexer neste ficheiro.
   - Entra-se numa casa, joga-se o jogo a sério, e o 🏠 traz de volta ao mundo (ver G.goMenu no main.js).
   - Quem joga um bocadinho ganha o cristal desse jogo, e um amigo que vem atrás de nós.
   - 3 cristais pintam a terra e dão o poder dela. Mais cristais dão o carro, o dragão e a nave.
   - Com as terras todas pintadas acorda o Rei Cinzento: cada joia dele pede o poder de uma terra.
   - O ROBÔ GIGANTE (pedido de 2026-12-24: "não vai ser um jogo, é um robô gigante com tudo o que eu
     tenho dos jogos") está de pé ao lado da praça. Não é um jogo, é um brinquedo: entra-se, anda-se,
     rola-se, voa-se, dança-se e usam-se todos os poderes. Cada parte do corpo é uma terra e leva lá
     dentro os jogos dela; por 🔍 abre-se o robô e escolhe-se um jogo.
   Ninguém se magoa: os Cinzentos ganham cor e ficam contentes. Nunca há fim de jogo. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-mundo', E = '#1f2040', SEG = 25;
  const K = G.kit('mundo', { fogo: 'fire', entra: 'horn', troca: 'campo', veiculo: 'chama' }, { fogo: 2, entra: 0, troca: 3, veiculo: 1, mapa: 8 });
  const circ = K.circ, caixa = K.caixa, poli = K.poli, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const BIOMA = {
    robos: { chao: '#b9c6da', casa: '#64748b', deco: '⚙️🔩📡', poder: '🔴', diz: 'o laser' }, herois: { chao: '#ffb9a8', casa: '#e63946', deco: '🌆⭐🏢', poder: '🕸️', diz: 'as teias' },
    aventuras: { chao: '#c2b3f7', casa: '#5b5fd6', deco: '🪐⛰️🌵', poder: '🚀', diz: 'os foguetões' }, animais: { chao: '#93d97e', casa: '#2f9e44', deco: '🌳🌴🍄', poder: '🦁', diz: 'o rugido' },
    desporto: { chao: '#8fd0f0', casa: '#1d6fd6', deco: '🥅🚩🛞', poder: '⚽', diz: 'a bola que salta' }, historias: { chao: '#f5dca0', casa: '#b07d2b', deco: '📚🌋🏺', poder: '📖', diz: 'as letras mágicas' },
    brincar: { chao: '#ffc2e0', casa: '#d6448a', deco: '🎈🧸🎠', poder: '🫧', diz: 'as bolas de sabão' }, mais: { chao: '#ffe08a', casa: '#ff9f1c', deco: '🌳🌼🌳', poder: null, diz: '' }
  };
  const ICONE = { btnPlayDrone: '🚁', btnPlayPokemon: '🎴' }, VEIC = [{ e: '🏃', v: 380, c: 0 }, { e: '🚗', v: 620, c: 1 }, { e: '🐉', v: 740, c: 4 }, { e: '🚀', v: 900, c: 8 }];
  let terras, casas, deco, D, p, cinz, tiros, amigos, rasto, tempo, z, deitado, cam, perto, chefe, bolas, mapa, festa, falou, dica, raioMundo, zoom = 1, rb, dentro, parteAberta, peixes = [];
  const MAR = 1500;      // até onde o robô gigante pode ir pelo mar fora
  // as partes do robô gigante: [x, y, largura, altura, colunas], pés em y = 0
  const PARTES = {
    historias: { q: [-78, -508, 156, 34, 5], nome: 'A CABEÇA' }, aventuras: { q: [-150, -462, 300, 176, 7], nome: 'O PEITO' }, brincar: { q: [-108, -272, 216, 56, 5], nome: 'A BARRIGA' },
    herois: { q: [-62, 6, 124, 212, 4], nome: 'O BRAÇO DOS HERÓIS', braco: -1 }, robos: { q: [-62, 6, 124, 212, 2], nome: 'O BRAÇO DOS ROBÔS', braco: 1 },
    animais: { q: [-122, -196, 104, 158, 3], nome: 'A PERNA DOS ANIMAIS' }, desporto: { q: [18, -196, 104, 158, 3], nome: 'A PERNA DOS CARROS' }
  };
  // em que o robô se transforma (pedido de 2026-12-24: "um carro de corrida grande, tudo, mas grande")
  const FORMAS = [
    { id: 'anda', e: '🤖', v: 360, nome: 'ROBÔ', som: 'monta', pisa: true }, { id: 'carro', e: '🏎️', v: 900, nome: 'CARRO DE CORRIDA', som: 'vroom' }, { id: 'mota', e: '🏍️', v: 860, nome: 'MOTA', som: 'vroom' },
    { id: 'camiao', e: '🚚', v: 620, nome: 'CAMIÃO', som: 'horn' }, { id: 'comboio', e: '🚂', v: 700, nome: 'COMBOIO', som: 'piui' }, { id: 'aviao', e: '✈️', v: 880, nome: 'AVIÃO', som: 'whoosh', voa: true },
    { id: 'heli', e: '🚁', v: 680, nome: 'HELICÓPTERO', som: 'tornado', voa: true }, { id: 'foguetao', e: '🚀', v: 980, nome: 'FOGUETÃO', som: 'canhao', voa: true }, { id: 'leao', e: '🦁', v: 700, nome: 'LEÃO', som: 'roar', pisa: true },
    { id: 'dino', e: '🦖', v: 560, nome: 'DINOSSAURO', som: 'roar', pisa: true }, { id: 'barco', e: '🚢', v: 760, nome: 'BARCO', som: 'horn', fundo: 62 }, { id: 'tubarao', e: '🦈', v: 840, nome: 'TUBARÃO', som: 'splash', fundo: 150 },
    { id: 'asas', e: '🐉', v: 680, nome: 'ROBÔ VOADOR', som: 'roar', voa: true }, { id: 'rodas', e: '🛞', v: 780, nome: 'ROBÔ DE RODAS', som: 'vroom' }
  ];

  /* ---------- montar o mundo ---------- */
  function monta() {
    if (terras) return; terras = []; casas = []; deco = []; let soma = 0; let s = 7; const r01 = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    (G.CATEGORIAS || []).forEach(function (cat) { const ids = cat.jogos.filter(function (id) { return document.getElementById(id); }); if (!ids.length) return; const r = 170 + 138 * Math.sqrt(ids.length); terras.push({ id: cat.id, nome: cat.nome, ic: cat.ic, ids: ids, r: r, b: BIOMA[cat.id] || BIOMA.mais, meta: Math.min(3, ids.length) }); soma += r + 70; });
    const R = soma / Math.PI * 1.09; let a = -Math.PI / 2 - (terras[0].r + 70) / soma * Math.PI; raioMundo = 0;
    terras.forEach(function (T) {
      const m = (T.r + 70) / soma * Math.PI; a += m; T.x = Math.cos(a) * R; T.y = Math.sin(a) * R; a += m; raioMundo = Math.max(raioMundo, R + T.r + 150);
      T.ids.forEach(function (id, i) { const b = document.getElementById(id), q = 138 * Math.sqrt(i + 0.35), w = i * 2.39996 + 1, ic = b.querySelector('.ic'), nm = b.querySelector('.nm'); casas.push({ id: id, T: T, x: T.x + Math.cos(w) * q, y: T.y + Math.sin(w) * q, ic: ICONE[id] || (ic && ic.textContent.trim()) || T.ic, nome: ((nm || b).textContent || '').trim(), f: i % 3 }); });
      const l = Array.from(new Intl.Segmenter ? new Intl.Segmenter().segment(T.b.deco) : [], function (g) { return g.segment; }); const lista = l.length ? l : ['🌳']; for (let i = 0; i < 9; i++) { const w = r01() * TAU; deco.push({ T: T, x: T.x + Math.cos(w) * T.r * 0.93, y: T.y + Math.sin(w) * T.r * 0.93, e: lista[i % lista.length], k: 50 + r01() * 28 }); }
    });
    for (let i = 0; i < 44; i++) { const w = r01() * TAU, q = raioMundo + 330 + r01() * (MAR - 400); peixes.push({ x: Math.cos(w) * q, y: Math.sin(w) * q, e: ['🐬', '🐳', '🐠', '🐢', '🐙'][i % 5], t: r01() * 6, salta: 0, amigo: false }); }
    for (let i = 0; i < 70; i++) { const w = r01() * TAU, q = 330 + r01() * (raioMundo - 330), x = Math.cos(w) * q, y = Math.sin(w) * q; if (!terras.some(function (T) { return Math.hypot(T.x - x, T.y - y) < T.r + 40; })) deco.push({ x: x, y: y, e: ['🌳', '🌲', '🌼', '🌷'][i % 4], k: i % 4 < 2 ? 70 : 34 }); }
  }
  function tem(T) { return T.ids.filter(function (id) { return D.cristais[id]; }).length; }
  function pintada(T) { return tem(T) >= T.meta; }
  function total() { return casas.filter(function (q) { return D.cristais[q.id]; }).length; }
  function todas() { return terras.every(pintada); }
  function poderes() { return [{ e: '⭐', id: 'estrela' }].concat(terras.filter(function (T) { return T.b.poder && pintada(T); }).map(function (T) { return { e: T.b.poder, id: T.id }; })); }
  function veiculos() { const n = total(); return VEIC.filter(function (v) { return n >= v.c; }); }
  function todosPoderes() { return [{ e: '⭐', id: 'estrela' }].concat(terras.filter(function (T) { return T.b.poder; }).map(function (T) { return { e: T.b.poder, id: T.id }; })); }
  function meusPoderes() { return dentro ? todosPoderes() : poderes(); }
  function guarda() { D.rx = Math.round(rb.x); D.ry = Math.round(rb.y); D.noRobo = dentro ? 1 : 0; D.forma = dentro ? rb.forma : 0; D.x = Math.round(p.x); D.y = Math.round(p.y); K.guarda(GUARDA, D); }

  S.enter = function () {
    K.reset(); monta(); D = K.le(GUARDA, {}); D.cristais = D.cristais || {}; D.vit = D.vit || 0; tempo = 0; medidas(); const novo = !total();
    p = { x: D.x || 0, y: D.y === undefined ? 260 : D.y, dir: 1, vx: 0, vy: 0, anda: 0, tiroT: 0, inv: 1, cor: 5, pod: 0, vei: Math.min(D.vei || 0, veiculos().length - 1), carrega: 0 };
    rb = { x: D.rx === undefined ? 330 : D.rx, y: D.ry === undefined ? 520 : D.ry, forma: 0, danca: 0, tiro: 0, alt: 0, vira: 0, anda: 0, lado: 1, passo: 0, muda: 0, velha: 0, agua: 0, molhado: false }; dentro = !!D.noRobo; if (dentro && FORMAS[D.forma]) rb.forma = D.forma; parteAberta = null; if (dentro) { p.x = rb.x; p.y = rb.y; }
    cam = { x: p.x, y: p.y }; cinz = []; tiros = []; bolas = []; rasto = []; chefe = null; mapa = false; festa = 0; falou = null; perto = null; dica = 0; refazAmigos();
    const v = G.mundoVolta; G.mundoVolta = null;
    if (v) voltou(v); else { K.banner('🌍 O MUNDO DO ISAAC', 2400); K.diz(novo ? 'Bem-vindo ao mundo dos teus jogos! O Rei Cinzento roubou as cores. Entra nas casas e ganha cristais!' : 'Olá outra vez! Vamos ganhar mais cristais!', true); }
    if (total() === casas.length) D.festa = 0; if (todas() && !D.festa) acordaChefe();      // depois da festa, o Rei volta quando se ganha outro cristal
  };
  function refazAmigos() { amigos = casas.filter(function (q) { return D.cristais[q.id]; }).slice(-6).map(function (q) { return q.ic; }); if (D.ultimo) { const q = casas.find(function (k) { return k.id === D.ultimo; }); if (q) { amigos = amigos.filter(function (e) { return e !== q.ic; }).slice(-5); amigos.unshift(q.ic); } } }
  // chega-se de um jogo: v = {id, seg, estrelas}
  function voltou(v) {
    const q = casas.find(function (k) { return k.id === v.id; }); if (!q) return; if (!dentro) { p.x = q.x; p.y = q.y + 95; } cam.x = p.x; cam.y = p.y; falou = q; perto = null;
    if (D.cristais[q.id]) { K.banner('🌍 De volta ao mundo!', 1600); guarda(); return; }
    if (v.seg < SEG && v.estrelas < 3) { K.banner('⏳ Joga mais um bocadinho!', 2000); K.diz('Joga mais um bocadinho para ganhares o cristal!', true); guarda(); return; }
    const antes = pintada(q.T), va = veiculos().length; D.cristais[q.id] = 1; D.festa = 0; D.ultimo = q.id; refazAmigos(); K.sfx('tada'); K.chuva(70); G.addStars(5); let txt = 'Ganhaste um cristal!', ban = '💎 Cristal ganho!';
    if (!antes && pintada(q.T)) { ban = '🎨 ' + q.T.nome + ' com cores!'; txt = 'A terra tem cores outra vez! Ganhaste ' + q.T.b.diz + '!'; p.pod = Math.max(0, poderes().findIndex(function (o) { return o.id === q.T.id; })); festa = 5; }
    if (veiculos().length > va) { p.vei = veiculos().length - 1; const nv = veiculos()[p.vei].e; ban = nv + ' é teu!'; txt += { '🚗': ' E agora tens um carro!', '🐉': ' E agora tens um dragão para voar!', '🚀': ' E agora tens uma nave!' }[nv] || ''; }
    K.banner(ban, 2800); K.diz(txt, true); guarda();
  }
  function medidas() { deitado = G.W > G.H; z = clamp(Math.min(G.W / 520, G.H / 520), 0.5, 1.4) * zoom; }
  function ecra(x, y) { return { x: G.W / 2 + (x - cam.x) * z, y: G.H * (deitado ? 0.5 : 0.45) + (y - cam.y) * z }; }
  function entra(q) {
    guarda(); K.sfx('door'); G.mundoJogo = { id: q.id, t0: performance.now(), s0: G.state.stars }; document.getElementById(q.id).click();
  }

  /* ---------- Rei Cinzento ---------- */
  function acordaChefe() { const l = terras.filter(function (T) { return T.b.poder; }); chefe = { x: 0, y: -40, joias: l.map(function (T) { return { id: T.id, e: T.b.poder, hp: 14 + D.vit * 4, max: 14 + D.vit * 4 }; }), i: 0, t: 0, at: 2.5, leva: 0, acordado: false, feliz: 0 }; }
  function upChefe(dt) {
    const c = chefe, d = Math.hypot(p.x - c.x, p.y - c.y); c.t += dt; c.leva = Math.max(0, c.leva - dt);
    if (c.feliz > 0) { c.feliz += dt; if (Math.random() < dt * 10) K.chuva(4); if (c.feliz > 9) { chefe = null; D.festa = 1; } return; }
    if (!c.acordado) { if (d < 620 && !D.festa) { c.acordado = true; K.sfx('trovao'); K.banner('🌩️ O REI CINZENTO!', 2600); K.diz('O Rei Cinzento! Usa os poderes de todas as terras! Vê a joia que brilha e troca de poder!', true); } return; }
    if (d > 1100) { c.acordado = false; bolas = []; return; }
    c.at -= dt; if (c.at <= 0) {
      const f = c.i % 3, q = 9 + Math.min(6, c.i + D.vit), m = Math.atan2(p.y - c.y, p.x - c.x); c.at = Math.max(1.3, 2.5 - c.i * 0.12);
      if (f === 0) for (let i = 0; i < q; i++) bola(c.x, c.y, i / q * TAU + c.t, 210); if (f === 1) for (let i = -2; i <= 2; i++) bola(c.x, c.y, m + i * 0.2, 290); if (f === 2) for (let i = 0; i < 3; i++) if (cinz.length < 9) novoCinz(c.x + rnd(-260, 260), c.y + rnd(180, 300)); K.sfx('canhao');
    }
  }
  function bola(x, y, a, v) { bolas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }); }
  function feriChefe(id, q) {
    const c = chefe, j = c.joias[c.i]; if (!c.acordado || c.feliz) return; const certo = j.id === id; j.hp -= q * (certo ? 1 : 0.25) * (dentro ? 2 : 1); c.leva = 0.1; if (!certo && !(dica > tempo)) { dica = tempo + 7; K.diz('Troca de poder! Carrega no botão que brilha!', true); }
    if (j.hp <= 0) { c.i++; K.sfx('quebra'); G.shake = 0.3; const s = ecra(c.x, c.y); K.explode(s.x, s.y, 40); if (c.i >= c.joias.length) { c.feliz = 0.01; c.i--; bolas = []; cinz.forEach(function (o) { if (!o.feliz) o.feliz = 0.01; }); D.vit++; D.festa = 1; guarda(); G.addStars(30); K.chuva(160); K.sfx('golo'); K.banner('🏆 SALVASTE O MUNDO!', 3600); K.diz('Salvaste o mundo dos teus jogos! O Rei agora tem cores e é teu amigo!', true); } else K.banner('💎 Faltam ' + (c.joias.length - c.i) + ' joias!', 1300); }
  }
  /* ---------- Cinzentos ---------- */
  function novoCinz(x, y) { cinz.push({ x: x, y: y, hp: 2, a: rnd(0, 6), t: rnd(0, 5), feliz: 0, cor: K.esc(['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b86bff']), preso: 0 }); }
  function acertaCinz(o, q) { if (o.feliz) return; o.hp -= q; o.leva = 0.12; if (o.hp <= 0) { o.feliz = 0.01; G.addStars(1); K.sfx('star'); const s = ecra(o.x, o.y); K.explode(s.x, s.y, 14, [o.cor, '#fff', '#ffd166']); } }
  function bateu(x, y) {
    if (p.inv > 0 || dentro) return;      // dentro do robô gigante nada nos toca p.inv = 1.4; p.cor--; K.sfx('ouch'); G.shake = 0.2; const a = Math.atan2(p.y - y, p.x - x); p.vx = Math.cos(a) * 620; p.vy = Math.sin(a) * 620;
    if (p.cor <= 0) { p.cor = 5; p.inv = 3; bolas = []; cinz = cinz.filter(function (o) { return o.feliz; }); if (chefe && chefe.acordado && !chefe.feliz) { p.x = 0; p.y = 640; cam.x = p.x; cam.y = p.y; const j = chefe.joias[chefe.i]; j.hp = Math.min(j.max, j.hp + j.max * 0.3); chefe.at = 3; } K.banner('🤗 Os amigos pintaram-te!', 1800); K.diz('Os teus amigos pintaram-te outra vez! Vamos!', true); }
  }
  /* ---------- o robô gigante ---------- */
  function noMar() { return Math.hypot(p.x, p.y) > raioMundo + 100; }
  function pertoRobo() { return Math.hypot(p.x - rb.x, p.y - rb.y) < 185; }
  function upRobo(dt) {
    rb.danca = Math.max(0, rb.danca - dt); rb.tiro = Math.max(0, rb.tiro - dt); rb.alt = lerp(rb.alt, dentro && FORMAS[rb.forma].voa ? 150 : 0, Math.min(1, dt * 4));
    rb.vira = lerp(rb.vira, dentro && FORMAS[rb.forma].id === 'asas' ? Math.PI : 0, Math.min(1, dt * 4));      // pedido do Isaac: a voar fica ao contrário, de cabeça para baixo
    rb.muda = Math.max(0, rb.muda - dt);
    peixes.forEach(function (q) { q.t += dt; q.salta = Math.max(0, q.salta - dt); if (q.salta <= 0 && Math.hypot(q.x - p.x, q.y - p.y) < 330) { q.salta = 1.1; K.sfx('splash'); if (!q.amigo) { q.amigo = true; G.addStars(1); } } });
    // os veículos do Isaac também entram na água (pedido de 2026-12-24); a pé fica-se na areia
    const mp = !dentro && noMar(); if (mp !== p.mar) { p.mar = mp; if (!dentro) { K.sfx('splash'); const s = ecra(p.x, p.y); K.explode(s.x, s.y, 20, ['#fff', '#bfe7ff', '#38bdf8']); if (mp) K.diz('Splash! Fomos para a água!', true); } }
    // "e pode entrar na água": passada a areia, o robô nada (e a voar passa por cima)
    const mar = dentro && Math.hypot(p.x, p.y) > raioMundo + 130 && !FORMAS[rb.forma].voa; if (mar !== rb.molhado) { rb.molhado = mar; K.sfx('splash'); const s = ecra(p.x, p.y); K.explode(s.x, s.y, 34, ['#fff', '#bfe7ff', '#38bdf8']); if (mar) K.diz('Splash! O robô gigante entrou na água!', true, 0.6); } rb.agua = lerp(rb.agua, mar ? 1 : 0, Math.min(1, dt * 5));
    if (!dentro) return;
    rb.x = p.x; rb.y = p.y; const v = Math.hypot(p.vx, p.vy); rb.anda += v * dt; if (FORMAS[rb.forma].pisa && v > 90 && Math.floor(rb.anda / 130) !== rb.passo) { rb.passo = Math.floor(rb.anda / 130); K.sfx(rb.molhado ? 'splash' : 'smash'); G.shake = Math.max(G.shake, 0.1); }
    // os Cinzentos que o robô toca ficam logo às cores
    cinz.forEach(function (o) { if (!o.feliz && (Math.hypot(o.x - p.x, o.y - p.y) < 130 || (rb.danca > 0 && Math.hypot(o.x - p.x, o.y - p.y) < 700))) acertaCinz(o, 9); });
    if (K.tocou('forma')) { parteAberta = 'formas'; K.sfx('pop'); K.diz('Em que me transformo?', true, 0.6); }
    if (K.tocou('danca')) { rb.danca = 5; K.sfx('tada'); K.chuva(60); K.diz('Vamos dançar!', true, 0.6); }
    if (K.tocou('abre')) { parteAberta = 'tudo'; K.sfx('door'); K.diz('Olha tudo o que eu tenho cá dentro! Toca numa parte!', true, 0.6); }
    if (K.tocou('sai')) { const q = Math.hypot(rb.x, rb.y); if (q > raioMundo - 120) { rb.x *= (raioMundo - 120) / q; rb.y *= (raioMundo - 120) / q; } dentro = false; p.y = rb.y + 60; p.x = rb.x; p.pod = 0; if (rb.forma) { rb.velha = rb.forma; rb.muda = 0.7; } rb.forma = 0; K.sfx('hop'); guarda(); }
  }
  function transforma(i) {
    const F = FORMAS[i]; parteAberta = null; if (i !== rb.forma) { rb.velha = rb.forma; rb.muda = 0.7; } rb.forma = i; rb.danca = 0; K.sfx(F.som); G.shake = 0.35; const s = ecra(rb.x, rb.y - 180); K.explode(s.x, s.y, 40); K.banner(F.e + ' ' + F.nome + (i && F.id !== 'asas' && F.id !== 'rodas' ? ' GIGANTE!' : '!'), 1700); K.diz('Transformar! ' + F.nome.toLowerCase() + (F.id === 'asas' ? ', de cabeça para baixo!' : ' gigante!'), true, 0.6); guarda();
  }
  function dispara() {
    const o = meusPoderes()[p.pod] || meusPoderes()[0], id = o.id, G2 = dentro ? 2.2 : 1; rb.tiro = dentro ? 0.35 : 0; let al = null, dd = 620; cinz.forEach(function (q) { const k = Math.hypot(q.x - p.x, q.y - p.y); if (!q.feliz && k < dd) { dd = k; al = q; } }); if (chefe && chefe.acordado && !chefe.feliz) { const k = Math.hypot(chefe.x - p.x, chefe.y - p.y) - 130; if (k < dd && k < 560) al = chefe; }
    const a = al ? Math.atan2(al.y - p.y, al.x - p.x) : Math.atan2(p.my || 0, p.mx || p.dir), T = function (da, v, x) { tiros.push(Object.assign({ id: id, e: o.e, x: p.x, y: p.y - 20, vx: Math.cos(a + da) * v, vy: Math.sin(a + da) * v, t: 0, vida: 0.9, q: 1, r: 30, k: G2 }, x || {})); if (dentro) { const u = tiros[tiros.length - 1]; u.r *= 1.8; u.vida *= 1.3; u.alt = 250 + rb.alt; } }; p.tiroT = 0.3;
    if (id === 'robos') { T(0, 1300, { fura: true, laser: true, vida: 0.5 }); K.sfx('zap'); } else if (id === 'herois') { T(0, 760, { teia: true, r: 46 }); K.sfx('teia'); } else if (id === 'aventuras') { T(0, 640, { bum: true, q: 1.5, gira: true }); p.tiroT = 0.45; K.sfx('canhao'); }
    else if (id === 'animais') { tiros.push({ id: id, onda: true, x: p.x, y: p.y, vx: 0, vy: 0, t: 0, vida: 0.5 * (dentro ? 1.6 : 1), q: 1.6, r: 20, ja: [], k: G2 }); p.tiroT = 0.6; K.sfx('roar'); } else if (id === 'desporto') { T(0, 820, { salta: 3, vida: 1.5 }); K.sfx('kick'); } else if (id === 'historias') { ['A', 'B', 'C'].forEach(function (l, i) { T((i - 1) * 0.24, 700, { letra: l, q: 0.6 }); }); K.sfx('magia'); }
    else if (id === 'brincar') { T(rnd(-0.12, 0.12), 430, { r: 56, vida: 1.5, q: 0.8 }); p.tiroT = 0.2; K.sfx('pop'); } else { T(0, 800); K.sfx('pew'); }
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; medidas(); festa = Math.max(0, festa - dt);
    if (parteAberta) {      // o robô aberto: primeiro as partes, depois os jogos dessa parte
      if (K.tocou('volta')) { K.sfx('pop'); parteAberta = parteAberta === 'tudo' || parteAberta === 'formas' ? null : 'tudo'; }
      else if (parteAberta === 'formas') { for (let i = 0; i < FORMAS.length; i++) if (K.tocou('vira-' + i)) { transforma(i); break; } }
      else if (parteAberta === 'tudo') { for (const T of terras) if (K.tocou('parte-' + T.id)) { parteAberta = T; K.sfx('door'); K.diz(((PARTES[T.id] || {}).nome || T.nome).toLowerCase(), true); break; } }
      else for (const q of casas) if (q.T === parteAberta && K.tocou('jogo-' + q.id)) { K.acaba(); parteAberta = null; entra(q); return; }
      K.acaba(); return;
    }
    if (mapa) { if (K.tocou('mapa') || K.tocou('fecha')) { mapa = false; K.sfx('pop'); } else for (const T of terras.concat([{ id: 'praca', x: 0, y: 420, r: 0 }])) if (K.tocou('vai-' + T.id)) { mapa = false; p.x = T.x; p.y = T.y + (T.r ? 60 : 0); if (dentro) { rb.x = p.x; rb.y = p.y; } cam.x = p.x; cam.y = p.y; cinz = []; p.inv = 2; rasto = []; K.sfx('whoosh'); if (T.nome) { K.banner(T.ic + ' ' + T.nome, 1700); K.diz(T.nome.toLowerCase()); } } K.acaba(); return; }
    p.inv -= dt; p.tiroT -= dt; const V = veiculos(), v = dentro ? FORMAS[rb.forma] : V[p.vei] || V[0], e = K.eixo('anda'), n = Math.hypot(e.x, e.y); if (n > 0.15) { p.mx = e.x / n; p.my = e.y / n; if (Math.abs(e.x) > 0.2) p.dir = Math.sign(e.x); }
    p.vx = lerp(p.vx, e.x * v.v, Math.min(1, dt * 7)); p.vy = lerp(p.vy, e.y * v.v, Math.min(1, dt * 7)); p.x += p.vx * dt; p.y += p.vy * dt; p.anda += Math.hypot(p.vx, p.vy) * dt; const rr = Math.hypot(p.x, p.y); const lim = raioMundo + (dentro || p.vei > 0 ? MAR : 0); if (rr > lim) { p.x *= lim / rr; p.y *= lim / rr; }
    upRobo(dt);
    if (chefe) { const k = Math.hypot(p.x - chefe.x, p.y - chefe.y); if (k < 175) { if (chefe.acordado && !chefe.feliz) bateu(chefe.x, chefe.y); const u = 175 / Math.max(1, k); p.x = chefe.x + (p.x - chefe.x) * u; p.y = chefe.y + (p.y - chefe.y) * u; } }
    if (!rasto.length || Math.hypot(rasto[0].x - p.x, rasto[0].y - p.y) > 14) { rasto.unshift({ x: p.x, y: p.y }); if (rasto.length > 60) rasto.pop(); }
    if (K.tocou('mapa')) { mapa = true; K.sfx('pop'); K.diz('Toca na terra para onde queres ir!', true); }
    if (!dentro && K.tocou('veiculo') && V.length > 1) { p.vei = (p.vei + 1) % V.length; if (!p.vei && Math.hypot(p.x, p.y) > raioMundo) p.vei = 1; D.vei = p.vei; K.sfx('vroom'); }
    if (K.tocou('troca')) { const l = meusPoderes(); if (l.length > 1) { const j = chefe && chefe.acordado && !chefe.feliz ? l.findIndex(function (o) { return o.id === chefe.joias[chefe.i].id; }) : -1; p.pod = j >= 0 && j !== p.pod ? j : (p.pod + 1) % l.length; K.sfx('suit'); } }
    if (K.segura('fogo') && p.tiroT <= 0) dispara();
    // a casa mais perto
    let q = null, dd = 135; if (!dentro) casas.forEach(function (k) { const d = Math.hypot(k.x - p.x, k.y + 45 - p.y); if (d < dd) { dd = d; q = k; } }); perto = q; if (q && q !== falou) { falou = q; K.diz(q.nome.toLowerCase(), true); }
    if (!dentro && pertoRobo()) { perto = null; if (!rb.ola) { rb.ola = true; K.diz('Olá, Isaac! Sou o teu robô gigante! Tenho tudo dos teus jogos! Entra!', true, 0.6); } if (K.tocou('robo') || K.tocou('entra')) { dentro = true; p.x = rb.x; p.y = rb.y; p.vx = p.vy = 0; p.pod = 0; K.sfx('suit'); G.shake = 0.3; K.banner('🤖 ROBÔ GIGANTE!', 2000); K.diz('Robô gigante, ligado! Anda, voa, dança e dispara!', true, 0.6); guarda(); K.acaba(); return; } }
    if (perto && K.tocou('entra')) { K.acaba(); entra(perto); return; } if (K.tocou('surpresa')) { const l = casas.filter(function (k) { return !D.cristais[k.id]; }), k = K.esc(l.length ? l : casas); K.acaba(); p.x = k.x; p.y = k.y + 95; entra(k); return; }
    // Cinzentos à volta de nós, só nas terras sem cor
    const T = terras.find(function (o) { return Math.hypot(o.x - p.x, o.y - p.y) < o.r + 200; }); if (T && !pintada(T) && cinz.filter(function (o) { return !o.feliz; }).length < 6 && Math.random() < dt * 0.9) { const a = rnd(0, TAU); novoCinz(p.x + Math.cos(a) * 560, p.y + Math.sin(a) * 560); }
    for (const o of cinz) { o.t += dt; o.leva = Math.max(0, (o.leva || 0) - dt); if (o.feliz) { o.feliz += dt; continue; } if (o.preso > 0) { o.preso -= dt; continue; } const d = Math.hypot(p.x - o.x, p.y - o.y), a = d < 430 && p.inv < 0.5 ? Math.atan2(p.y - o.y, p.x - o.x) : (o.a += rnd(-1, 1) * dt * 3), w = d < 430 ? 135 : 60; o.x += Math.cos(a) * w * dt; o.y += Math.sin(a) * w * dt; if (d < 52) bateu(o.x, o.y); }
    cinz = cinz.filter(function (o) { return o.feliz < 4 && Math.hypot(o.x - p.x, o.y - p.y) < 1300; });
    for (const t of tiros) {
      t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt; if (t.onda) t.r = 20 + t.t * 620;
      for (const o of cinz) if (!o.feliz && Math.hypot(o.x - t.x, o.y - t.y) < t.r + 26 && !(t.ja && t.ja.indexOf(o) >= 0)) { acertaCinz(o, t.q); if (t.teia) o.preso = 2.5; if (t.onda) { t.ja.push(o); continue; } if (t.fura) continue; if (t.bum) cinz.forEach(function (k) { if (k !== o && Math.hypot(k.x - o.x, k.y - o.y) < 170) acertaCinz(k, 2); }); if (t.salta > 0) { t.salta--; const a = rnd(0, TAU); t.vx = Math.cos(a) * 820; t.vy = Math.sin(a) * 820; } else t.fim = true; break; }
      if (chefe && chefe.acordado && !chefe.feliz && !t.fim && !t.jaC && Math.hypot(chefe.x - t.x, chefe.y - t.y) < 135 + t.r) { t.jaC = true; feriChefe(t.id, t.q); if (!t.onda && !t.fura) t.fim = true; const s = ecra(t.x, t.y); K.explode(s.x, s.y, 6, ['#fff', '#ffd166'], 160); }
    }
    tiros = tiros.filter(function (t) { return !t.fim && t.t < t.vida; });
    if (chefe) upChefe(dt); for (const b of bolas) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - p.x, b.y - p.y) < 38) { b.fim = p.inv <= 0; bateu(b.x, b.y); } } bolas = bolas.filter(function (b) { return !b.fim && b.t < 4.5; });
    // na luta a câmara afasta-se e mostra-nos a nós e ao Rei
    const lu = chefe && chefe.acordado && !chefe.feliz, mx = lu ? lerp(p.x, chefe.x, 0.5) : p.x + p.vx * 0.16, my = (lu ? lerp(p.y, chefe.y, 0.5) : p.y + p.vy * 0.16) - (dentro ? (lu ? 130 : 250) + rb.alt * 0.6 : !lu && pertoRobo() ? 230 : 0); zoom = lerp(zoom, dentro || (!lu && pertoRobo()) ? (deitado ? 0.44 : rb.forma ? 0.46 : 0.52) : lu ? (deitado ? 0.62 : 0.72) : 1, Math.min(1, dt * 3)); cam.x = lerp(cam.x, mx, Math.min(1, dt * 5)); cam.y = lerp(cam.y, my, Math.min(1, dt * 5)); K.acaba();
  };

  /* ---------- desenhos ---------- */
  function cinza(cor, k) { const v = parseInt(cor.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255, m = (r + g + b) / 3 * 0.86 + 14, f = function (x) { return Math.round(x + (m - x) * k); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function menino(c, x, y, t, anda, cor, cabelo, letra, montado) {
    c.save(); c.translate(x, y); c.lineCap = 'round'; const s = Math.sin(anda * 0.05) * 9; c.strokeStyle = E; if (!montado) [-1, 1].forEach(function (l) { [[13, E], [8, '#33508f']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(l * 6, -14); c.lineTo(l * 6 + s * l * 0.5, 0); c.stroke(); }); });
    [-1, 1].forEach(function (l) { [[11, E], [6, '#f2c6a0']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(l * 13, -33); c.lineTo(l * 19, -20 - s * l * 0.5); c.stroke(); }); }); caixa(c, -15, -41, 30, 29, 9, cor, E, 3); K.letra(c, letra, 0, -27, 14); circ(c, 0, -56, 17, '#f2c6a0', E, 3); c.beginPath(); c.arc(0, -60, 17.5, Math.PI * 0.95, Math.PI * 2.05); c.fillStyle = cabelo; c.fill(); circ(c, -6, -54, 2.5, E); circ(c, 6, -54, 2.5, E); c.strokeStyle = E; c.lineWidth = 2; c.beginPath(); c.arc(0, -50, 5, 0.2, Math.PI - 0.2); c.stroke(); c.restore();
  }
  function espuma(c, x, y, k, t) { for (let i = -2; i <= 2; i++) { c.fillStyle = i % 2 ? '#e0f4ff' : '#fff'; c.beginPath(); c.ellipse(x + i * 17 * k + Math.sin(t * 2 + i) * 4, y + Math.sin(t * 3 + i * 1.7) * 3, 15 * k, 7 * k, 0, 0, TAU); c.fill(); } }
  function heroi(c, t) {
    const v = (veiculos()[p.vei] || VEIC[0]).e, mar = noMar(), voa = (v === '🐉' || v === '🚀') && !mar, y = p.y - (voa ? 34 + Math.sin(t * 4) * 5 : 0); c.globalAlpha = 0.25; c.beginPath(); c.ellipse(p.x, p.y + 3, voa ? 44 : 26, 9, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1; if (p.inv > 0 && p.inv < 1.3 && Math.floor(t * 14) % 2) return;
    if (v === '🏃') { menino(c, p.x, p.y, t, p.anda, '#ef476f', '#5b3a1e', 'I'); return; } if (v !== '🚗') menino(c, p.x, y - 22, t, 0, '#ef476f', '#5b3a1e', 'I', true); else menino(c, p.x + p.dir * -4, y - 24, t, 0, '#ef476f', '#5b3a1e', 'I', true);
    c.save(); c.translate(p.x, y - 6); if (v === '🚀') { c.scale(p.dir, 1); c.rotate(Math.PI / 4); } else c.scale(-p.dir, 1); K.emoji(c, v, 0, 0, v === '🐉' ? 84 : 70); c.restore(); if (mar) espuma(c, p.x, p.y + 16, 1, t);
  }
  function casa(c, q, t) {
    const T = q.T, ok = D.cristais[q.id], g = pintada(T) ? 0 : ok ? 0 : 0.5, C = cinza(T.b.casa, g), C2 = cinza('#fff4dc', g * 0.7), x = q.x, y = q.y, est = perto === q, k = est ? 1.1 + Math.sin(t * 7) * 0.03 : 1;
    c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = 0.2; c.beginPath(); c.ellipse(0, 6, 66, 15, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1; if (est) { c.lineWidth = 7; c.strokeStyle = '#fff3a0'; K.rr(c, -61, -128, 122, 134, 18); c.stroke(); }
    caixa(c, -50, -66, 100, 70, 8, C2, E, 4); if (q.f === 0) poli(c, [[-62, -60], [0, -112], [62, -60]], C, E, 4); else if (q.f === 1) { caixa(c, -58, -84, 116, 26, 9, C, E, 4); for (let i = 0; i < 5; i++) caixa(c, -57 + i * 24, -100, 16, 20, 4, C, E, 3); } else { c.beginPath(); c.arc(0, -62, 54, Math.PI, 0); c.closePath(); c.fillStyle = C; c.fill(); c.strokeStyle = E; c.lineWidth = 4; c.stroke(); }
    caixa(c, -13, -24, 26, 28, 7, C, E, 3); circ(c, 0, -60, 29, '#fff', E, 4); K.emoji(c, q.ic, 0, -58, 35); if (ok) { const by = -128 + Math.sin(t * 3 + x) * 5; poli(c, [[0, by - 19], [14, by - 5], [0, by + 17], [-14, by - 5]], '#4cc9f0', '#fff', 3); poli(c, [[0, by - 19], [5, by - 5], [0, by + 17], [-5, by - 5]], '#c8f4ff'); }
    c.restore(); if (est) K.letra(c, q.nome, x, y + 24, 21, '#fff', 330);
  }
  function rei(c, t) {
    const b = chefe, fel = b.feliz > 0, cores = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b86bff'], C = fel ? cores[Math.floor(t * 4) % 5] : b.leva > 0 ? '#c3c7d4' : b.acordado ? '#777d8f' : '#9aa0b0'; c.save(); c.translate(b.x, b.y + (fel ? -Math.abs(Math.sin(t * 6)) * 40 : Math.sin(t * 2) * 6)); c.globalAlpha = 0.25; c.beginPath(); c.ellipse(0, 130, 160, 32, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1;
    const nuv = [[-95, 30, 68], [95, 30, 68], [-55, -45, 76], [55, -45, 76], [0, 60, 88], [0, -10, 100]]; nuv.forEach(function (q) { circ(c, q[0], q[1], q[2] + 5, E); }); nuv.forEach(function (q) { circ(c, q[0], q[1], q[2], C); }); poli(c, [[-62, -105], [-76, -178], [-34, -145], [0, -192], [34, -145], [76, -178], [62, -105]], fel ? '#ffd166' : '#b6bac6', E, 6);
    if (!b.acordado && !fel) { c.strokeStyle = E; c.lineWidth = 7; c.lineCap = 'round'; [-36, 36].forEach(function (x) { c.beginPath(); c.arc(x, -26, 14, 0.2, Math.PI - 0.2); c.stroke(); }); K.letra(c, 'Z z z', 96, -130 + Math.sin(t * 2) * 8, 34); } else { [-36, 36].forEach(function (x) { circ(c, x, -26, 24, '#fff', E, 4); circ(c, x + clamp((p.x - b.x) / 60, -9, 9), -26 + clamp((p.y - b.y) / 60, -9, 9), 11, E); }); c.strokeStyle = E; c.lineWidth = 9; c.lineCap = 'round'; if (!fel) { c.beginPath(); c.moveTo(-64, -62); c.lineTo(-18, -46); c.moveTo(64, -62); c.lineTo(18, -46); c.stroke(); } c.beginPath(); if (fel) c.arc(0, 8, 26, 0.15, Math.PI - 0.15); else c.arc(0, 40, 22, Math.PI + 0.3, -0.3); c.stroke(); }
    b.joias.forEach(function (j, i) { const a = Math.PI * (0.86 - i / (b.joias.length - 1) * 0.72), x = Math.cos(a) * 122, y = 14 + Math.sin(a) * 96, feito = fel || i < b.i, agora = i === b.i && b.acordado && !fel; if (agora) circ(c, x, y, 31 + Math.sin(t * 9) * 4, 'rgba(255,240,130,.8)'); circ(c, x, y, 22, feito ? '#86efac' : '#fff', E, 4); K.emoji(c, feito ? '✅' : j.e, x, y + 1, 25); }); c.restore();
  }
  function bicho(c, o, t) { const f = o.feliz > 0, C = f ? o.cor : o.leva > 0 ? '#eef0f5' : '#8b90a0', y = o.y - (f ? Math.abs(Math.sin(o.feliz * 7)) * 34 : Math.abs(Math.sin(o.t * 5)) * 7); c.globalAlpha = o.feliz > 3 ? 4 - o.feliz : 1; circ(c, o.x, y - 22, 25, C, E, 4); [-15, 0, 15].forEach(function (x) { circ(c, o.x + x, y - 1, 9, C, E, 3); }); circ(c, o.x, y - 15, 18, C); [-9, 9].forEach(function (x) { circ(c, o.x + x, y - 26, 7, '#fff', E, 2); circ(c, o.x + x, y - 25, 3, E); }); c.strokeStyle = E; c.lineWidth = 3; c.beginPath(); if (f) c.arc(o.x, y - 14, 7, 0.1, Math.PI - 0.1); else c.arc(o.x, y - 7, 6, Math.PI + 0.3, -0.3); c.stroke(); if (o.preso > 0) K.emoji(c, '🕸️', o.x, y - 20, 58); c.globalAlpha = 1; }
  function seta(c, t) {
    let al = null, dd = 1e9; if (chefe && !chefe.feliz && !D.festa) al = { x: chefe.x, y: chefe.y, ic: '🌩️' }; else casas.forEach(function (q) { if (D.cristais[q.id]) return; const k = Math.hypot(q.x - p.x, q.y - p.y) + (pintada(q.T) ? 4000 : 0); if (k < dd) { dd = k; al = q; } }); if (!al || Math.hypot(al.x - p.x, al.y - p.y) < (al.ic === '🌩️' ? 620 : 230)) return;
    const a = Math.atan2(al.y - p.y, al.x - p.x), r = 118 + Math.sin(t * 6) * 6, x = p.x + Math.cos(a) * r, y = p.y - 24 + Math.sin(a) * r; c.save(); c.translate(x, y); c.rotate(a); poli(c, [[36, 0], [10, -19], [10, 19]], '#ffd166', E, 4); c.restore(); circ(c, x, y, 21, '#fff', E, 3); K.emoji(c, al.ic, x, y + 1, 24);
  }
  function desMapa(c, W, H, sa) {
    c.fillStyle = 'rgba(12,16,42,.86)'; c.fillRect(0, 0, W, H); const k = Math.min((W - 24) / (raioMundo * 2), (H - sa.t - sa.b - 150) / (raioMundo * 2)), cx = W / 2, cy = H / 2 + 14; circ(c, cx, cy, raioMundo * k, '#7ccf7a', '#fff', 4); K.letra(c, '🗺️ Para onde vamos?', W / 2, sa.t + (deitado ? 24 : 88), 24, '#fff', W - 150);
    terras.forEach(function (T) { const x = cx + T.x * k, y = cy + T.y * k, r = Math.max(26, T.r * k), ok = pintada(T), n = tem(T); K.botao(c, 'vai-' + T.id, x, y, r, T.ic, { cor: cinza(T.b.chao, ok ? 0 : 0.85), tam: 0.8, borda: ok ? '#ffd166' : '#fff' }); K.letra(c, '💎' + n + '/' + (ok ? T.ids.length : T.meta), x, y + r * 0.72, clamp(r * 0.34, 11, 17), '#fff'); });
    K.botao(c, 'vai-praca', cx, cy, Math.max(22, 300 * k), todas() ? '👑' : '🏰', { cor: '#fff1c1' }); const px = cx + p.x * k, py = cy + p.y * k; circ(c, px, py, 7, '#ef476f', '#fff', 3); K.botao(c, 'fecha', W - sa.r - 36, H - sa.b - 40, 26, '✖️', {});
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(); medidas(); c.fillStyle = '#58b9e8'; c.fillRect(0, 0, W, H); const o = ecra(0, 0); c.save(); c.translate(o.x, o.y); c.scale(z, z); const x0 = cam.x - W / z * 0.5 - 120, x1 = cam.x + W / z * 0.5 + 120, y0 = cam.y - H / z * 0.55 - 120, y1 = cam.y + H / z * 0.6 + 190, vis = function (q, r) { r = r || 0; return q.x + r > x0 && q.x - r < x1 && q.y + r > y0 && q.y - r < y1; };
    for (const q of peixes) if (Math.hypot(q.x - cam.x, q.y - cam.y) < 1300) { const u = q.salta > 0 ? Math.sin(q.salta / 1.1 * Math.PI) : 0; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(q.x, q.y + 34, 58, 12, 0, 0, TAU); c.fill(); K.emoji(c, q.e, q.x, q.y - u * 210 + Math.sin(q.t * 2) * 5, 84); if (q.amigo) K.emoji(c, '💙', q.x + 44, q.y - 52 - u * 210, 34); }
    circ(c, 0, 0, raioMundo + 90, '#f6e3b0'); circ(c, 0, 0, raioMundo + 40, '#8bd48a'); c.lineCap = 'round'; terras.forEach(function (T) { [[104, '#d9bd84'], [84, '#f0d9a4']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(0, 0); c.lineTo(T.x, T.y); c.stroke(); }); });
    terras.forEach(function (T) { if (vis(T, T.r)) { const g = pintada(T) ? 0 : 0.72; circ(c, T.x, T.y, T.r, cinza(T.b.chao, g), cinza(T.b.casa, g), 12); circ(c, T.x, T.y, T.r * 0.62, 'rgba(255,255,255,.13)'); } }); circ(c, 0, 0, 330, '#f0d9a4', '#d9bd84', 12); circ(c, 0, 0, 230, '#fff1c9');
    const l = []; deco.forEach(function (q) { if (vis(q, 60)) l.push([q.y, function () { c.globalAlpha = q.T && !pintada(q.T) ? 0.55 : 1; K.emoji(c, q.e, q.x, q.y - q.k * 0.4, q.k); c.globalAlpha = 1; }]); }); casas.forEach(function (q) { if (vis(q, 90)) l.push([q.y, function () { casa(c, q, t); }]); }); cinz.forEach(function (q) { l.push([q.y, function () { bicho(c, q, t); }]); }); if (chefe) l.push([chefe.y + 120, function () { rei(c, t); }]); else if (vis({ x: 0, y: 0 }, 200)) l.push([0, function () { placa(c, t); }]);
    if (!dentro) l.push([rb.y, function () { gigante(c, rb.x, rb.y, t, { parado: true }); }]);
    const zq = rasto[5] || p; if (!dentro) l.push([zq.y - 1, function () { menino(c, zq.x - 26, zq.y, t, p.anda, '#2a9d8f', '#2b2118', 'Z'); if (Math.hypot(zq.x, zq.y) > raioMundo + 100) { K.emoji(c, '🛟', zq.x - 26, zq.y - 12, 44); espuma(c, zq.x - 26, zq.y + 2, 0.7, t); } }]); if (!dentro) amigos.forEach(function (e, i) { const q = rasto[11 + i * 6]; if (q) l.push([q.y - 2, function () { const y = q.y - 18 - Math.abs(Math.sin(t * 6 + i)) * 12; circ(c, q.x, y, 21, 'rgba(255,255,255,.85)', E, 3); K.emoji(c, e, q.x, y + 1, 27); }]); }); l.sort(function (a, b) { return a[0] - b[0]; }); l.forEach(function (q) { q[1](); }); if (dentro) gigante(c, rb.x, rb.y, t, { gente: true, danca: rb.danca > 0, tiro: rb.tiro, anda: Math.hypot(p.vx, p.vy) > 60 }); else heroi(c, t);      // o herói nunca fica tapado
    for (const q of tiros) { c.save(); if (q.alt) c.translate(0, -q.alt * Math.max(0, 1 - q.t / 0.4)); if (q.onda) { c.globalAlpha = 1 - q.t / q.vida; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.strokeStyle = '#ffd166'; c.lineWidth = 16; c.stroke(); c.globalAlpha = 1; } else if (q.laser) { c.strokeStyle = 'rgba(255,60,60,.5)'; c.lineWidth = 18; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.09, q.y - q.vy * 0.09); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); } else if (q.letra) K.letra(c, q.letra, q.x, q.y, 40 * (q.k || 1), '#ffd166'); else { c.save(); c.translate(q.x, q.y); c.rotate(q.gira ? Math.atan2(q.vy, q.vx) + Math.PI / 4 : t * 8); K.emoji(c, q.e, 0, 0, (q.id === 'brincar' ? 54 : 38) * (q.k || 1)); c.restore(); } c.restore(); }
    for (const b of bolas) { circ(c, b.x, b.y, 21, '#5d6272', '#fff', 4); circ(c, b.x - 6, b.y - 6, 5, '#aeb3c2'); } if (!dentro) seta(c, t); c.restore(); K.pinta(c); if (parteAberta) { K.desenha(); desAberto(c, W, H, sa, t); return; } if (mapa) { desMapa(c, W, H, sa); return; }
    caixa(c, sa.l + 10, sa.t + 12, 206, 44, 14, 'rgba(15,20,50,.65)'); K.letra(c, '💎 ' + total() + '/' + casas.length, sa.l + 60, sa.t + 34, 18, '#fff', 92); for (let i = 0; i < 5; i++) circ(c, sa.l + 122 + i * 19, sa.t + 34, 7, i < p.cor ? ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b86bff'][i] : 'rgba(255,255,255,.2)', '#fff', 1.5);
    if (chefe && chefe.acordado && !chefe.feliz) { const j = chefe.joias[chefe.i], w = Math.min(280, W * 0.55), x = W / 2 - w / 2, y = sa.t + (deitado ? 24 : 78); caixa(c, x - 4, y - 4, w + 8, 24, 12, 'rgba(15,20,50,.75)'); caixa(c, x, y, Math.max(8, w * clamp(j.hp / j.max, 0, 1)), 16, 8, '#ffd166'); K.emoji(c, j.e, x - 20, y + 9, 26); }
    const r = deitado ? clamp(H * 0.17, 54, 80) : clamp(W * 0.17, 54, 86), b = r * 0.66, P = meusPoderes(), V = veiculos(), xr = W - sa.r - b - 14, yb = H - sa.b - b - 18, luta = chefe && chefe.acordado && !chefe.feliz, errado = luta && (P[p.pod] || P[0]).id !== chefe.joias[chefe.i].id; K.stick(c, 'anda', sa.l + r + 14, H - sa.b - r - 18, r, '#ef476f');
    K.botao(c, 'fogo', xr, yb, b, (P[p.pod] || P[0]).e, { cor: '#ffd166' }); if (P.length > 1) K.botao(c, 'troca', xr - b * 2.05, yb + b * 0.25, b * 0.72, '🔄', { brilha: errado }); if (dentro) { K.botao(c, 'forma', xr + b * 0.2, yb - b * 2, b * 0.72, rb.forma === 1 ? '🚚' : '🏎️', { cor: '#bfe7ff', brilha: true }); K.botao(c, 'danca', xr - b * 1.7, yb - b * 1.55, b * 0.72, '🎵', { cor: '#f5d0fe' }); K.botao(c, 'abre', sa.l + 38, sa.t + 156, 27, '🔍', { cor: '#ffd166', brilha: true }); K.botao(c, 'sai', sa.l + (deitado ? 102 : 38), sa.t + (deitado ? 156 : 220), 27, '🚪', {}); } else if (V.length > 1) K.botao(c, 'veiculo', xr + b * 0.2, yb - b * 2, b * 0.72, V[(p.vei + 1) % V.length].e, { cor: '#bfe7ff' });
    K.botao(c, 'mapa', sa.l + 38, sa.t + 92, 27, '🗺️', {}); if (!luta && !dentro) K.botao(c, 'surpresa', sa.l + 38, sa.t + 156, 27, '🎲', { cor: '#ffc2e0' });
    const jr = !dentro && pertoRobo(); if (jr || (perto && !luta)) { const w = Math.min(290, W - 40), x = W / 2 - w / 2, y = deitado ? H - sa.b - 74 : H - sa.b - r * 2 - 100, u = 1 + Math.sin(t * 7) * 0.02; K.zona(jr ? 'robo' : 'entra', x, y, w, 58); caixa(c, W / 2 - w * u / 2, y, w * u, 58, 29, '#22c55e', '#fff', 4); K.letra(c, (jr ? '🤖' : perto.ic) + '  ENTRAR', W / 2, y + 30, 26, '#fff', w - 30); }
  };
  let paineis = {}; G.cofre(function () { paineis = {}; });
  // os jogos de uma terra desenhados numa chapa do robô (fica guardada para não pesar)
  function painel(T, w, h, cols) {
    if (paineis[T.id]) return paineis[T.id]; const cv = document.createElement('canvas'), u = 2; cv.width = w * u; cv.height = h * u; const c = cv.getContext('2d'); c.scale(u, u); const l = casas.filter(function (q) { return q.T === T; }), lin = Math.ceil(l.length / cols), cw = w / cols, ch = h / lin, m = Math.min(cw, ch);
    l.forEach(function (q, i) { const x = (i % cols + 0.5) * cw, y = (Math.floor(i / cols) + 0.5) * ch; circ(c, x, y, m * 0.46, 'rgba(255,255,255,.9)', E, 1.5); K.emoji(c, q.ic, x, y + 1, m * 0.62); }); paineis[T.id] = cv; return cv;
  }
  function chapa(c, id) { const T = terras.find(function (o) { return o.id === id; }), q = PARTES[id].q, C = BIOMA[id].casa; caixa(c, q[0] - 9, q[1] - 9, q[2] + 18, q[3] + 18, 18, C, E, 7); caixa(c, q[0] - 2, q[1] - 2, q[2] + 4, q[3] + 4, 11, 'rgba(255,255,255,.22)'); if (T) c.drawImage(painel(T, q[2], q[3], q[4]), q[0], q[1], q[2], q[3]); }
  // uma chapa com jogos, posta em qualquer sítio das transformações
  function pan(c, id, x, y, k) { const q = PARTES[id].q; c.save(); c.translate(x - q[0] * k, y - q[1] * k); c.scale(k, k); chapa(c, id); c.restore(); }
  // a janela com o Isaac e o Zé: x é o meio e y a parte de baixo
  function janela(c, x, y, k, t, o) { c.save(); c.translate(x, y); c.scale(k, k); K.rr(c, -76, -96, 152, 96, 20); c.fillStyle = '#0f172a'; c.fill(); c.lineWidth = 7; c.strokeStyle = E; c.stroke(); c.clip(); c.fillStyle = 'rgba(56,189,248,.4)'; c.fillRect(-76, -96, 152, 96); if (o.gente) { menino(c, -28, 12, t, 0, '#2a9d8f', '#2b2118', 'Z', true); menino(c, 28, 12, t, 0, '#ef476f', '#5b3a1e', 'I', true); } c.restore(); }
  function rodona(c, x, r2, cor) { circ(c, x, -r2, r2, '#1f2937', E, 7); circ(c, x, -r2, r2 * 0.56, cor || '#e5e7eb', E, 5); c.strokeStyle = E; c.lineWidth = 7; for (let i = 0; i < 3; i++) { const a = rb.anda / r2 + i * TAU / 6; c.beginPath(); c.moveTo(x - Math.cos(a) * r2 * 0.5, -r2 - Math.sin(a) * r2 * 0.5); c.lineTo(x + Math.cos(a) * r2 * 0.5, -r2 + Math.sin(a) * r2 * 0.5); c.stroke(); } }
  function chama(c, x, y, k, t) { const f = (90 + Math.sin(t * 40 + y) * 26) * k; poli(c, [[x, y - 34 * k], [x - f, y], [x, y + 34 * k]], '#fb8500'); poli(c, [[x, y - 18 * k], [x - f * 0.6, y], [x, y + 18 * k]], '#fde047'); }
  function perna(c, x, y, h, cor, a) { c.save(); c.translate(x, y); c.rotate(a); caixa(c, -34, -20, 68, h, 22, cor, E, 7); caixa(c, -42, h - 46, 96, 40, 16, '#334155', E, 6); c.restore(); }
  // todas viradas para a direita, com o chão em y = 0
  const DES = {
    barco: function (c, t, o) {
      rodona(c, -210, 34); rodona(c, 200, 34); caixa(c, -150, -490, 66, 130, 10, '#ffd166', E, 7); caixa(c, -158, -500, 82, 32, 8, '#1f2937', E, 6); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; circ(c, -118 - u * 130, -520 - u * 130, 20 + u * 36, 'rgba(255,255,255,' + (0.8 - u * 0.75) + ')'); } caixa(c, -210, -375, 400, 180, 22, '#f8fafc', E, 8); pan(c, 'brincar', -190, -350, 0.8); pan(c, 'historias', -165, -272, 0.8); janela(c, 88, -245, 1.1, t, o); c.strokeStyle = E; c.lineWidth = 10; c.beginPath(); c.moveTo(260, -210); c.lineTo(260, -400); c.stroke(); poli(c, [[262, -400], [350, -370], [262, -340]], '#e11d2e', E, 6);
      poli(c, [[-385, -215], [400, -215], [290, -30], [-310, -30]], '#1d4ed8', E, 8); pan(c, 'desporto', -300, -196, 0.62); pan(c, 'aventuras', -218, -196, 0.6); pan(c, 'robos', -18, -196, 0.48); pan(c, 'animais', 62, -196, 0.62); pan(c, 'herois', 146, -196, 0.48);
    },
    tubarao: function (c, t, o) {
      const a = o.anda ? Math.sin(rb.anda * 0.03) * 0.4 : 0, b = Math.sin(t * 6) * 22; perna(c, -90, -150, 150, '#475569', a); perna(c, 120, -150, 150, '#475569', -a); poli(c, [[-250, -270], [-400, -430 + b], [-360, -270], [-395, -130 + b]], '#64748b', E, 8); poli(c, [[-60, -390], [-110, -540], [70, -400]], '#64748b', E, 8); c.beginPath(); c.moveTo(-290, -270); c.quadraticCurveTo(-60, -480, 220, -400); c.quadraticCurveTo(370, -350, 400, -290); c.quadraticCurveTo(330, -170, 180, -140); c.quadraticCurveTo(-80, -100, -290, -270); c.fillStyle = '#64748b'; c.fill(); c.lineWidth = 9; c.strokeStyle = E; c.stroke();
      pan(c, 'aventuras', -150, -352, 0.66); pan(c, 'animais', 62, -352, 0.7); janela(c, -10, -385, 0.95, t, o); poli(c, [[392, -285], [235, -255], [300, -190]], '#7f1d1d', E, 6); [265, 300, 335, 368].forEach(function (x) { poli(c, [[x - 13, -262 - (x - 265) * 0.2], [x, -236 - (x - 265) * 0.2], [x + 13, -266 - (x - 265) * 0.2]], '#fff', E, 4); }); circ(c, 250, -325, 24, '#67e8f9', E, 6); circ(c, 258, -325, 10, E); poli(c, [[0, -190], [-70, -80], [70, -180]], '#475569', E, 7);
    },
    carro: function (c, t, o) {
      chama(c, -330, -200, o.anda ? 1.3 : 0.6, t); caixa(c, -330, -420, 34, 150, 8, '#1f2937', E, 6); caixa(c, -385, -450, 170, 44, 12, '#ffd166', E, 7); caixa(c, -340, -300, 500, 175, 40, '#e11d2e', E, 8); poli(c, [[148, -298], [385, -185], [385, -128], [148, -128]], '#e11d2e', E, 8); caixa(c, 300, -122, 118, 34, 10, '#ffd166', E, 7);
      pan(c, 'desporto', -315, -284, 0.72); pan(c, 'aventuras', -225, -284, 0.65); pan(c, 'robos', -12, -284, 0.54); pan(c, 'animais', 74, -284, 0.66); janela(c, -50, -304, 1.1, t, o); K.letra(c, '1', 235, -190, 74, '#fff'); rodona(c, -215, 78, '#ffd166'); rodona(c, 225, 78, '#ffd166');
    },
    mota: function (c, t, o) {
      chama(c, -345, -165, o.anda ? 1.1 : 0.5, t); rodona(c, -225, 112); rodona(c, 235, 112); c.strokeStyle = '#94a3b8'; c.lineWidth = 30; c.beginPath(); c.moveTo(235, -112); c.lineTo(165, -400); c.stroke(); caixa(c, -340, -185, 230, 40, 18, '#cbd5e1', E, 6); poli(c, [[-150, -150], [-300, -370], [-110, -345], [20, -400], [185, -420], [235, -330], [120, -150]], '#16a34a', E, 8); pan(c, 'aventuras', -125, -322, 0.72); pan(c, 'historias', -78, -182, 0.8); janela(c, -30, -372, 1.1, t, o); caixa(c, 105, -462, 100, 26, 12, '#1f2937', E, 6); circ(c, 222, -372, 30, '#fef9c3', E, 6);
    },
    camiao: function (c, t, o) {
      caixa(c, -400, -120, 720, 50, 10, '#334155', E, 7); caixa(c, -405, -430, 520, 325, 20, '#f8fafc', E, 8); pan(c, 'aventuras', -388, -412, 0.95); pan(c, 'brincar', -350, -200, 1); pan(c, 'herois', -84, -412, 0.76); pan(c, 'desporto', 22, -412, 0.76); pan(c, 'animais', 22, -272, 0.76); pan(c, 'robos', -84, -232, 0.52); caixa(c, 122, -360, 220, 270, 34, '#f59e0b', E, 8); janela(c, 232, -215, 1.15, t, o); circ(c, 318, -140, 20, '#fef9c3', E, 5); caixa(c, 140, -450, 26, 90, 8, '#94a3b8', E, 5); [-320, -185, 30, 225].forEach(function (x) { rodona(c, x, 60); });
    },
    comboio: function (c, t, o) {
      for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4) % 1; circ(c, 255 - u * 170, -420 - u * 190, 24 + u * 46, 'rgba(255,255,255,' + (0.85 - u * 0.8) + ')'); }
      caixa(c, -60, -130, 100, 24, 6, '#334155', E, 5); caixa(c, -405, -330, 350, 240, 20, '#9333ea', E, 8); pan(c, 'aventuras', -380, -312, 1); pan(c, 'historias', -308, -122, 0.7); caixa(c, 120, -260, 240, 175, 46, '#2563eb', E, 8); caixa(c, 225, -375, 60, 120, 10, '#1f2937', E, 6); caixa(c, 210, -395, 90, 30, 8, '#ffd166', E, 6); caixa(c, 10, -400, 170, 315, 16, '#dc2626', E, 8); caixa(c, -8, -424, 206, 34, 12, '#ffd166', E, 7); janela(c, 95, -275, 0.95, t, o); pan(c, 'brincar', 24, -250, 0.65); pan(c, 'desporto', 205, -240, 0.62); pan(c, 'animais', 280, -240, 0.62); poli(c, [[345, -85], [410, -6], [320, -6]], '#ffd166', E, 7); [-340, -230, -120, 60, 170, 280].forEach(function (x) { rodona(c, x, 46, '#ffd166'); });
    },
    aviao: function (c, t, o) {
      chama(c, -372, -165, 1.2, t); poli(c, [[-340, -220], [-400, -400], [-290, -400], [-190, -235]], '#e11d2e', E, 8); poli(c, [[40, -235], [-90, -350], [-150, -350], [-70, -235]], '#93c5fd', E, 7); caixa(c, -375, -250, 750, 178, 88, '#f8fafc', E, 8); pan(c, 'herois', -320, -232, 0.62); pan(c, 'aventuras', -225, -232, 0.74); pan(c, 'robos', 16, -232, 0.62); janela(c, 210, -110, 1.1, t, o); poli(c, [[-150, -90], [110, -90], [-60, 60], [-190, 60]], '#3b82f6', E, 8); caixa(c, -130, -50, 130, 50, 24, '#ffd166', E, 6);
    },
    heli: function (c, t, o) {
      const g = Math.cos(t * 22); caixa(c, -400, -285, 300, 50, 20, '#0ea5e9', E, 7); c.save(); c.translate(-385, -262); c.rotate(t * 16); caixa(c, -70, -10, 140, 20, 9, '#1f2937', E, 4); c.restore(); caixa(c, -24, -470, 36, 90, 8, '#64748b', E, 6); caixa(c, -360 * Math.abs(g) - 20, -486, 720 * Math.abs(g) + 40, 24, 12, '#1f2937', E, 5); caixa(c, -190, -390, 500, 280, 120, '#0ea5e9', E, 8); pan(c, 'aventuras', -120, -350, 0.78); pan(c, 'brincar', -100, -190, 0.9); janela(c, 218, -205, 1, t, o); c.strokeStyle = '#334155'; c.lineWidth = 16; [[-90, -110, -90, -40], [170, -110, 170, -40], [-190, -36, 270, -36]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
    },
    foguetao: function (c, t, o) {
      chama(c, -290, -230, 1.8, t); chama(c, -290, -130, 1.8, t + 1); poli(c, [[-280, -270], [-370, -400], [-120, -270]], '#ffd166', E, 8); poli(c, [[-280, -85], [-370, 45], [-120, -85]], '#ffd166', E, 8); poli(c, [[170, -282], [395, -178], [170, -74]], '#e11d2e', E, 8); caixa(c, -295, -285, 480, 214, 34, '#f1f5f9', E, 8); pan(c, 'aventuras', -272, -254, 0.86); pan(c, 'robos', 6, -254, 0.68); janela(c, 192, -132, 1, t, o);
    },
    leao: function (c, t, o) {
      const a = o.anda ? Math.sin(rb.anda * 0.022) * 0.4 : 0; c.strokeStyle = E; c.lineWidth = 34; c.beginPath(); c.moveTo(-250, -300); c.quadraticCurveTo(-370, -330, -365, -470 + Math.sin(t * 4) * 20); c.stroke(); c.strokeStyle = '#f59e0b'; c.lineWidth = 20; c.stroke(); circ(c, -365, -480 + Math.sin(t * 4) * 20, 38, '#92400e', E, 6); perna(c, -150, -175, 175, '#d97706', -a); perna(c, 150, -175, 175, '#d97706', a); caixa(c, -275, -375, 480, 225, 80, '#f59e0b', E, 8); pan(c, 'animais', -225, -350, 1); pan(c, 'aventuras', -100, -340, 0.62); janela(c, -110, -378, 1, t, o); perna(c, -215, -175, 175, '#f59e0b', a); perna(c, 85, -175, 175, '#f59e0b', -a);
      for (let i = 0; i < 12; i++) circ(c, 225 + Math.cos(i * TAU / 12) * 118, -400 + Math.sin(i * TAU / 12) * 118, 50, '#92400e', E, 6); circ(c, 225, -400, 122, '#92400e'); [160, 290].forEach(function (x) { circ(c, x, -500, 30, '#fbbf24', E, 6); }); circ(c, 225, -400, 104, '#fbbf24', E, 7); [190, 265].forEach(function (x) { circ(c, x, -425, 20, '#67e8f9', E, 6); circ(c, x + 5, -425, 8, E); }); poli(c, [[205, -385], [255, -385], [230, -358]], '#7c2d12', E, 5); c.strokeStyle = E; c.lineWidth = 8; c.beginPath(); c.arc(230, -352, 34, 0.2, Math.PI - 0.2); c.stroke();
    },
    dino: function (c, t, o) {
      const a = o.anda ? Math.sin(rb.anda * 0.02) * 0.4 : 0, b = Math.max(0, Math.sin(t * 2.4)) * 26; poli(c, [[-120, -430], [-395, -190 + Math.sin(t * 3) * 16], [-110, -190]], '#16a34a', E, 8); perna(c, 40, -200, 200, '#15803d', -a); [[-150, -440], [-95, -470], [40, -560], [75, -625]].forEach(function (q) { poli(c, [[q[0] - 32, q[1] + 26], [q[0] - 22, q[1] - 40], [q[0] + 34, q[1] + 6]], '#ffd166', E, 6); }); poli(c, [[0, -440], [85, -640], [215, -580], [160, -260]], '#22c55e', E, 8); caixa(c, -185, -455, 350, 300, 120, '#22c55e', E, 8); pan(c, 'aventuras', -140, -345, 0.9); pan(c, 'historias', -85, -178, 0.75); janela(c, -45, -365, 0.95, t, o); perna(c, -80, -200, 200, '#22c55e', a); caixa(c, 150, -330, 90, 34, 16, '#22c55e', E, 6);
      caixa(c, 95, -590 + b, 250, 62, 24, '#16a34a', E, 7); caixa(c, 75, -700, 290, 120, 44, '#22c55e', E, 8); [215, 255, 295, 335].forEach(function (x) { poli(c, [[x - 15, -582], [x, -554], [x + 15, -582]], '#fff', E, 4); }); circ(c, 185, -655, 25, '#67e8f9', E, 6); circ(c, 193, -655, 10, E); circ(c, 338, -668, 8, E);
    }
  };
  // dentro de água só se vê a parte de cima, com ondas à volta
  function gigante(c, x, y, t, o) {
    const a = rb.agua; if (a < 0.02) { muta(c, x, y, t, o); return; } c.save(); c.beginPath(); c.rect(x - 900, y - 1500, 1800, 1500 + 14 + (1 - a) * 60); c.clip(); c.translate(0, (FORMAS[rb.forma].fundo || 130) * a + Math.sin(t * 2.4) * 9 * a); muta(c, x, y, t, o); c.restore();
    c.save(); c.globalAlpha = a; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const X = x + (i - 4) * 92 + Math.sin(t * 2 + i) * 14; c.fillStyle = i % 2 ? '#e0f4ff' : '#fff'; c.beginPath(); c.ellipse(X, y + 14 + Math.sin(t * 3 + i * 1.7) * 7, 62, 15, 0, 0, TAU); c.fill(); } c.restore();
  }
  function muta(c, x, y, t, o) {
    // a meio da transformação o robô encolhe com a forma antiga e cresce com a nova
    const m = o.parado || o.gente ? rb.muda / 0.7 : 0, agora = rb.forma; if (m > 0) { const k = Math.max(0.04, Math.abs(m * 2 - 1)); if (m > 0.5) rb.forma = rb.velha; c.save(); c.translate(x, y - 160); c.rotate((1 - k) * 0.7); c.scale(k, 0.3 + 0.7 * k); c.translate(-x, -y + 160); }
    const F = DES[FORMAS[rb.forma].id]; if (F) forma(c, x, y, t, o, F); else robo(c, x, y, t, o); if (m > 0) c.restore(); rb.forma = agora;
  }
  function forma(c, x, y, t, o, F) {
    const voa = FORMAS[rb.forma].voa, dan = o.danca ? Math.sin(t * 9) : 0; c.save(); c.translate(x, y); c.globalAlpha = 0.28; c.beginPath(); c.ellipse(0, 6, voa ? 260 : 370, 38, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1; c.translate(0, -(voa ? rb.alt + Math.sin(t * 3) * 10 : 0) - (o.danca ? Math.abs(dan) * 60 : o.anda && !voa ? Math.abs(Math.sin(t * 22)) * 5 : 0)); c.rotate(dan * 0.1); c.scale(p.dir < 0 ? -1 : 1, 1); if (voa && o.anda) { c.translate(0, -160); c.rotate(clamp(p.vy / 1400, -0.4, 0.4)); c.translate(0, 160); } c.lineJoin = 'round'; c.lineCap = 'round'; F(c, t, o); c.restore(); if (o.danca) ['🎵', '🎶', '⭐'].forEach(function (e, i) { K.emoji(c, e, x + (i - 1) * 290, y - 560 - ((t * 90 + i * 60) % 170), 60); });
  }
  function robo(c, x, y, t, o) {
    const forma = FORMAS[rb.forma].id, dan = o.danca ? Math.sin(t * 9) : 0, anda = o.anda && forma === 'anda' ? Math.sin(rb.anda * 0.024) : 0, sobe = o.danca ? Math.abs(Math.sin(t * 9)) * 26 : Math.abs(anda) * 9; c.save(); c.translate(x, y); c.globalAlpha = 0.28; c.beginPath(); c.ellipse(0, 4, 190 - rb.alt * 0.3, 34, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1; c.translate(0, -rb.alt * (o.parado ? 0 : 1) - sobe - (forma === 'rodas' ? 34 : 0)); c.rotate(dan * 0.07); if (rb.vira > 0.01) { c.translate(0, -330); c.rotate(rb.vira); c.translate(0, 330); } c.lineJoin = 'round'; c.lineCap = 'round';
    // asas de dragão e fogo nos pés
    if (forma === 'asas') { const b = Math.sin(t * 7) * 0.24; [-1, 1].forEach(function (l) { c.save(); c.translate(l * 110, -430); c.scale(l, 1); c.rotate(b - 0.2); poli(c, [[0, 0], [150, -190], [390, -170], [330, -70], [350, 40], [240, 0], [200, 95], [110, 40], [20, 90]], '#22a06b', E, 8); c.strokeStyle = '#c9f7dc'; c.lineWidth = 6; [[390, -170], [350, 40], [200, 95]].forEach(function (q) { c.beginPath(); c.moveTo(18, 6); c.lineTo(q[0] * 0.92, q[1] * 0.92); c.stroke(); }); c.restore(); }); [-70, 70].forEach(function (k) { const f = 80 + Math.sin(t * 40 + k) * 18; poli(c, [[k - 32, -4], [k, f], [k + 32, -4]], '#fb8500'); poli(c, [[k - 16, -4], [k, f * 0.6], [k + 16, -4]], '#fde047'); }); }
    // as outras duas mãos: laser e pistolas compridas
    [-1, 1].forEach(function (l) { c.save(); c.translate(l * 140, -330); c.scale(l, 1); c.rotate(-0.25 + (o.danca ? dan * l * 0.5 : Math.sin(t * 2 + l) * 0.05)); caixa(c, 0, -20, 120, 40, 18, '#94a3b8', E, 6); if (l > 0) { caixa(c, 104, -34, 84, 68, 16, '#dc2626', E, 6); circ(c, 194, 0, 18, '#fecaca', E, 5); } else [-17, 17].forEach(function (k) { caixa(c, 104, k - 12, 128, 24, 8, '#475569', E, 5); caixa(c, 220, k - 16, 20, 32, 6, '#ffd166', E, 4); }); c.restore(); });
    // pernas, com um pé de cada vez
    [['animais', -1], ['desporto', 1]].forEach(function (q) { const l = q[1]; c.save(); c.translate(0, -Math.max(0, anda * l) * 34); chapa(c, q[0]); if (forma !== 'rodas') caixa(c, l * 70 - 72, -30, 144, 34, 14, '#334155', E, 7); c.restore(); }); if (forma === 'rodas') [-105, -35, 35, 105].forEach(function (k) { circ(c, k, 2, 36, '#1f2937', E, 6); circ(c, k, 2, 17, '#e5e7eb', E, 4); c.strokeStyle = E; c.lineWidth = 5; const a = rb.anda * 0.03; c.beginPath(); c.moveTo(k - Math.cos(a) * 15, 2 - Math.sin(a) * 15); c.lineTo(k + Math.cos(a) * 15, 2 + Math.sin(a) * 15); c.stroke(); });
    chapa(c, 'brincar'); chapa(c, 'aventuras');
    // braços grandes: heróis e robôs
    [['herois', -1], ['robos', 1]].forEach(function (q) { const l = q[1], tiro = o.tiro > 0 && l === p.dir; c.save(); c.translate(l * 226, -462); c.rotate(o.danca ? l * (-1.6 + dan * 0.7) : tiro ? -l * 1.5 : -l * (0.06 + anda * l * 0.12)); chapa(c, q[0]); circ(c, 0, -2, 40, '#cbd5e1', E, 7); caixa(c, -46, 236, 92, 72, 24, '#fb923c', E, 7); [-24, 0, 24].forEach(function (k) { caixa(c, k - 10, 290, 20, 36, 9, '#fb923c', E, 5); }); c.restore(); });
    // cabeça: a janela é onde vamos nós
    caixa(c, -28, -486, 56, 26, 6, '#94a3b8', E, 6); caixa(c, -96, -642, 192, 176, 36, '#e2e8f0', E, 8); chapa(c, 'historias'); c.save(); K.rr(c, -76, -624, 152, 96, 20); c.fillStyle = '#0f172a'; c.fill(); c.lineWidth = 6; c.strokeStyle = E; c.stroke(); c.clip(); c.fillStyle = '#38bdf8'; c.globalAlpha = 0.35; c.fillRect(-76, -624, 152, 96); c.globalAlpha = 1; if (o.gente) { menino(c, -28, -516, t, 0, '#2a9d8f', '#2b2118', 'Z', true); menino(c, 28, -516, t, 0, '#ef476f', '#5b3a1e', 'I', true); } else [-34, 34].forEach(function (k) { const pis = Math.sin(t * 1.3) > 0.97; if (pis) { c.fillStyle = '#67e8f9'; c.fillRect(k - 20, -578, 40, 7); } else { circ(c, k, -576, 23, '#67e8f9'); circ(c, k + 5, -580, 9, '#fff'); } }); c.restore();
    [-1, 1].forEach(function (l) { caixa(c, l * 108 - 15, -590, 30, 62, 10, '#fb923c', E, 6); }); c.strokeStyle = E; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -642); c.lineTo(0, -684); c.stroke(); K.emoji(c, '🌍', 0, -706 + Math.sin(t * 3) * 3, 56); if (o.danca) ['🎵', '🎶', '⭐'].forEach(function (e, i) { K.emoji(c, e, (i - 1) * 290, -600 - ((t * 90 + i * 60) % 170), 60); }); c.restore();
  }
  // o robô aberto, com os jogos todos lá dentro
  function desAberto(c, W, H, sa, t) {
    const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#1e1b4b'); q.addColorStop(1, '#0e7490'); c.fillStyle = q; c.fillRect(0, 0, W, H); const topo = sa.t + (deitado ? 14 : 76), larg = W - sa.l - sa.r;
    if (parteAberta === 'formas') {
      const n = FORMAS.length, y0 = topo + 40, h = H - y0 - sa.b - 12, w = larg - 16; let cols = 1, m = 0; for (let i = 1; i <= n; i++) { const v = Math.min(w / i, h / Math.ceil(n / i)); if (v > m) { m = v; cols = i; } } m = Math.min(m, 170); const lin = Math.ceil(n / cols); K.letra(c, 'Em que se transforma?', W / 2, topo + 12, 24, '#ffd166', W - (deitado ? 330 : 30));
      FORMAS.forEach(function (F, i) { const li = Math.floor(i / cols), nl = li === lin - 1 ? n - li * cols : cols, x = W / 2 + (i % cols - (nl - 1) / 2) * m, y = y0 + m * 0.42 + li * m + Math.max(0, (h - lin * m) / 2); K.botao(c, 'vira-' + i, x, y, m * 0.37, F.e, { tam: 1.15, cor: i === rb.forma ? '#ffd166' : '#fff' }); K.letra(c, F.nome, x, y + m * 0.44, clamp(m * 0.12, 9, 15), '#fff', m * 0.95); });
    } else if (parteAberta === 'tudo') {
      const k = Math.min(larg / 640, (H - topo - sa.b - 30) / 770), x = W / 2, y = H - sa.b - 16 - Math.max(0, H - topo - sa.b - 46 - 770 * k) / 2, f = rb.forma, a = rb.alt, vi = rb.vira, mu = rb.muda, ag = rb.agua; rb.agua = 0; rb.muda = 0; rb.forma = 0; rb.alt = 0; rb.vira = 0; c.save(); c.translate(x, y); c.scale(k, k); gigante(c, 0, 0, t, { gente: true }); c.restore(); rb.forma = f; rb.alt = a; rb.vira = vi; rb.muda = mu; rb.agua = ag;
      terras.forEach(function (T) { const P = PARTES[T.id]; if (!P) return; const b = P.braco ? [P.braco * 226 - 74 + P.braco * 12, -470, 148, 330] : [P.q[0] - 12, P.q[1] - 12, P.q[2] + 24, P.q[3] + 24]; if (T.id === 'historias') { b[1] = -642; b[3] = 172; } K.zona('parte-' + T.id, x + b[0] * k, y + b[1] * k, b[2] * k, b[3] * k); c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4); K.rr(c, x + b[0] * k, y + b[1] * k, b[2] * k, b[3] * k, 10); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; }); if (!deitado) K.letra(c, 'Toca numa parte do robô!', W / 2, topo + 12, 22, '#fff', W - 30);
    } else {
      const T = parteAberta, l = casas.filter(function (o) { return o.T === T; }), n = l.length, y0 = topo + 44, h = H - y0 - sa.b - 16, w = larg - 20; let cols = 1, m = 0; for (let i = 1; i <= n; i++) { const v = Math.min(w / i, h / Math.ceil(n / i)); if (v > m) { m = v; cols = i; } } m = Math.min(m, 150); const lin = Math.ceil(n / cols); K.letra(c, T.ic + ' ' + ((PARTES[T.id] || {}).nome || T.nome), W / 2, topo + 14, 24, '#ffd166', W - (deitado ? 330 : 30));
      l.forEach(function (o, i) { const li = Math.floor(i / cols), nl = li === lin - 1 ? n - li * cols : cols, x = W / 2 + (i % cols - (nl - 1) / 2) * m, y = y0 + m * 0.44 + li * m + Math.max(0, (h - lin * m) / 2); K.botao(c, 'jogo-' + o.id, x, y, m * 0.37, o.ic, { tam: 1.05 }); K.letra(c, o.nome, x, y + m * 0.43, clamp(m * 0.12, 9, 14), '#fff', m * 0.95); if (D.cristais[o.id]) K.emoji(c, '💎', x + m * 0.3, y - m * 0.28, m * 0.2); });
    }
    K.botao(c, 'volta', sa.l + 38, sa.t + 38, 27, '⬅️', {});
  }
  function placa(c, t) { caixa(c, -78, -118, 156, 96, 14, '#8b5e34', E, 5); [-50, 50].forEach(function (x) { c.fillStyle = '#6b4423'; c.fillRect(x - 6, -24, 12, 34); }); const q = terras.filter(function (T) { return T.b.poder; }); q.forEach(function (T, i) { const x = -51 + (i % 4) * 34 + (i > 3 ? 17 : 0), y = -92 + Math.floor(i / 4) * 42; circ(c, x, y, 15, pintada(T) ? '#ffd166' : '#a3a8b5', E, 3); K.emoji(c, pintada(T) ? T.b.poder : '❔', x, y + 1, 17); }); }
  S.api = function () { return { p: p, D: D, casas: casas, terras: terras, cinz: cinz, chefe: chefe, mapa: mapa, perto: perto, total: total, poderes: poderes, pintada: pintada, entra: entra, bolas: bolas, raio: raioMundo, peixes: peixes, rb: rb, dentro: dentro, parte: parteAberta }; };
  G.scenes.mundo = S;
})();
