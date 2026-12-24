/* O MUNDO DO ISAAC (pedido do Isaac, 2026-12-24): "nós temos tudo o que tu tens dos meus jogos,
   vamos juntar e fazer um jogo gigante".
   Um mundo visto de cima onde CADA jogo é uma casa. As casas e as terras fazem-se sozinhas a partir
   das categorias do menu (G.CATEGORIAS): um jogo novo aparece aqui sem se mexer neste ficheiro.
   - Entra-se numa casa, joga-se o jogo a sério, e o 🏠 traz de volta ao mundo (ver G.goMenu no main.js).
   - Quem joga um bocadinho ganha o cristal desse jogo, e um amigo que vem atrás de nós.
   - 3 cristais pintam a terra e dão o poder dela. Mais cristais dão o carro, o dragão e a nave.
   - Com as terras todas pintadas acorda o Rei Cinzento: cada joia dele pede o poder de uma terra.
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
  let terras, casas, deco, D, p, cinz, tiros, amigos, rasto, tempo, z, deitado, cam, perto, chefe, bolas, mapa, festa, falou, dica, raioMundo, zoom = 1;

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
    for (let i = 0; i < 70; i++) { const w = r01() * TAU, q = 330 + r01() * (raioMundo - 330), x = Math.cos(w) * q, y = Math.sin(w) * q; if (!terras.some(function (T) { return Math.hypot(T.x - x, T.y - y) < T.r + 40; })) deco.push({ x: x, y: y, e: ['🌳', '🌲', '🌼', '🌷'][i % 4], k: i % 4 < 2 ? 70 : 34 }); }
  }
  function tem(T) { return T.ids.filter(function (id) { return D.cristais[id]; }).length; }
  function pintada(T) { return tem(T) >= T.meta; }
  function total() { return casas.filter(function (q) { return D.cristais[q.id]; }).length; }
  function todas() { return terras.every(pintada); }
  function poderes() { return [{ e: '⭐', id: 'estrela' }].concat(terras.filter(function (T) { return T.b.poder && pintada(T); }).map(function (T) { return { e: T.b.poder, id: T.id }; })); }
  function veiculos() { const n = total(); return VEIC.filter(function (v) { return n >= v.c; }); }
  function guarda() { D.x = Math.round(p.x); D.y = Math.round(p.y); K.guarda(GUARDA, D); }

  S.enter = function () {
    K.reset(); monta(); D = K.le(GUARDA, {}); D.cristais = D.cristais || {}; D.vit = D.vit || 0; tempo = 0; medidas(); const novo = !total();
    p = { x: D.x || 0, y: D.y === undefined ? 260 : D.y, dir: 1, vx: 0, vy: 0, anda: 0, tiroT: 0, inv: 1, cor: 5, pod: 0, vei: Math.min(D.vei || 0, veiculos().length - 1), carrega: 0 };
    cam = { x: p.x, y: p.y }; cinz = []; tiros = []; bolas = []; rasto = []; chefe = null; mapa = false; festa = 0; falou = null; perto = null; dica = 0; refazAmigos();
    const v = G.mundoVolta; G.mundoVolta = null;
    if (v) voltou(v); else { K.banner('🌍 O MUNDO DO ISAAC', 2400); K.diz(novo ? 'Bem-vindo ao mundo dos teus jogos! O Rei Cinzento roubou as cores. Entra nas casas e ganha cristais!' : 'Olá outra vez! Vamos ganhar mais cristais!', true); }
    if (total() === casas.length) D.festa = 0; if (todas() && !D.festa) acordaChefe();      // depois da festa, o Rei volta quando se ganha outro cristal
  };
  function refazAmigos() { amigos = casas.filter(function (q) { return D.cristais[q.id]; }).slice(-6).map(function (q) { return q.ic; }); if (D.ultimo) { const q = casas.find(function (k) { return k.id === D.ultimo; }); if (q) { amigos = amigos.filter(function (e) { return e !== q.ic; }).slice(-5); amigos.unshift(q.ic); } } }
  // chega-se de um jogo: v = {id, seg, estrelas}
  function voltou(v) {
    const q = casas.find(function (k) { return k.id === v.id; }); if (!q) return; p.x = q.x; p.y = q.y + 95; cam.x = p.x; cam.y = p.y; falou = q; perto = null;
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
    const c = chefe, j = c.joias[c.i]; if (!c.acordado || c.feliz) return; const certo = j.id === id; j.hp -= q * (certo ? 1 : 0.25); c.leva = 0.1; if (!certo && !(dica > tempo)) { dica = tempo + 7; K.diz('Troca de poder! Carrega no botão que brilha!', true); }
    if (j.hp <= 0) { c.i++; K.sfx('quebra'); G.shake = 0.3; const s = ecra(c.x, c.y); K.explode(s.x, s.y, 40); if (c.i >= c.joias.length) { c.feliz = 0.01; c.i--; bolas = []; cinz.forEach(function (o) { if (!o.feliz) o.feliz = 0.01; }); D.vit++; D.festa = 1; guarda(); G.addStars(30); K.chuva(160); K.sfx('golo'); K.banner('🏆 SALVASTE O MUNDO!', 3600); K.diz('Salvaste o mundo dos teus jogos! O Rei agora tem cores e é teu amigo!', true); } else K.banner('💎 Faltam ' + (c.joias.length - c.i) + ' joias!', 1300); }
  }
  /* ---------- Cinzentos ---------- */
  function novoCinz(x, y) { cinz.push({ x: x, y: y, hp: 2, a: rnd(0, 6), t: rnd(0, 5), feliz: 0, cor: K.esc(['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b86bff']), preso: 0 }); }
  function acertaCinz(o, q) { if (o.feliz) return; o.hp -= q; o.leva = 0.12; if (o.hp <= 0) { o.feliz = 0.01; G.addStars(1); K.sfx('star'); const s = ecra(o.x, o.y); K.explode(s.x, s.y, 14, [o.cor, '#fff', '#ffd166']); } }
  function bateu(x, y) {
    if (p.inv > 0) return; p.inv = 1.4; p.cor--; K.sfx('ouch'); G.shake = 0.2; const a = Math.atan2(p.y - y, p.x - x); p.vx = Math.cos(a) * 620; p.vy = Math.sin(a) * 620;
    if (p.cor <= 0) { p.cor = 5; p.inv = 3; bolas = []; cinz = cinz.filter(function (o) { return o.feliz; }); if (chefe && chefe.acordado && !chefe.feliz) { p.x = 0; p.y = 640; cam.x = p.x; cam.y = p.y; const j = chefe.joias[chefe.i]; j.hp = Math.min(j.max, j.hp + j.max * 0.3); chefe.at = 3; } K.banner('🤗 Os amigos pintaram-te!', 1800); K.diz('Os teus amigos pintaram-te outra vez! Vamos!', true); }
  }
  function dispara() {
    const o = poderes()[p.pod] || poderes()[0], id = o.id; let al = null, dd = 620; cinz.forEach(function (q) { const k = Math.hypot(q.x - p.x, q.y - p.y); if (!q.feliz && k < dd) { dd = k; al = q; } }); if (chefe && chefe.acordado && !chefe.feliz) { const k = Math.hypot(chefe.x - p.x, chefe.y - p.y) - 130; if (k < dd && k < 560) al = chefe; }
    const a = al ? Math.atan2(al.y - p.y, al.x - p.x) : Math.atan2(p.my || 0, p.mx || p.dir), T = function (da, v, x) { tiros.push(Object.assign({ id: id, e: o.e, x: p.x, y: p.y - 20, vx: Math.cos(a + da) * v, vy: Math.sin(a + da) * v, t: 0, vida: 0.9, q: 1, r: 30 }, x || {})); }; p.tiroT = 0.3;
    if (id === 'robos') { T(0, 1300, { fura: true, laser: true, vida: 0.5 }); K.sfx('zap'); } else if (id === 'herois') { T(0, 760, { teia: true, r: 46 }); K.sfx('teia'); } else if (id === 'aventuras') { T(0, 640, { bum: true, q: 1.5, gira: true }); p.tiroT = 0.45; K.sfx('canhao'); }
    else if (id === 'animais') { tiros.push({ id: id, onda: true, x: p.x, y: p.y, vx: 0, vy: 0, t: 0, vida: 0.5, q: 1.6, r: 20, ja: [] }); p.tiroT = 0.6; K.sfx('roar'); } else if (id === 'desporto') { T(0, 820, { salta: 3, vida: 1.5 }); K.sfx('kick'); } else if (id === 'historias') { ['A', 'B', 'C'].forEach(function (l, i) { T((i - 1) * 0.24, 700, { letra: l, q: 0.6 }); }); K.sfx('magia'); }
    else if (id === 'brincar') { T(rnd(-0.12, 0.12), 430, { r: 56, vida: 1.5, q: 0.8 }); p.tiroT = 0.2; K.sfx('pop'); } else { T(0, 800); K.sfx('pew'); }
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; medidas(); festa = Math.max(0, festa - dt);
    if (mapa) { if (K.tocou('mapa') || K.tocou('fecha')) { mapa = false; K.sfx('pop'); } else for (const T of terras.concat([{ id: 'praca', x: 0, y: 420, r: 0 }])) if (K.tocou('vai-' + T.id)) { mapa = false; p.x = T.x; p.y = T.y + (T.r ? 60 : 0); cam.x = p.x; cam.y = p.y; cinz = []; p.inv = 2; rasto = []; K.sfx('whoosh'); if (T.nome) { K.banner(T.ic + ' ' + T.nome, 1700); K.diz(T.nome.toLowerCase()); } } K.acaba(); return; }
    p.inv -= dt; p.tiroT -= dt; const V = veiculos(), v = V[p.vei] || V[0], e = K.eixo('anda'), n = Math.hypot(e.x, e.y); if (n > 0.15) { p.mx = e.x / n; p.my = e.y / n; if (Math.abs(e.x) > 0.2) p.dir = Math.sign(e.x); }
    p.vx = lerp(p.vx, e.x * v.v, Math.min(1, dt * 7)); p.vy = lerp(p.vy, e.y * v.v, Math.min(1, dt * 7)); p.x += p.vx * dt; p.y += p.vy * dt; p.anda += Math.hypot(p.vx, p.vy) * dt; const rr = Math.hypot(p.x, p.y); if (rr > raioMundo) { p.x *= raioMundo / rr; p.y *= raioMundo / rr; }
    if (chefe) { const k = Math.hypot(p.x - chefe.x, p.y - chefe.y); if (k < 175) { if (chefe.acordado && !chefe.feliz) bateu(chefe.x, chefe.y); const u = 175 / Math.max(1, k); p.x = chefe.x + (p.x - chefe.x) * u; p.y = chefe.y + (p.y - chefe.y) * u; } }
    if (!rasto.length || Math.hypot(rasto[0].x - p.x, rasto[0].y - p.y) > 14) { rasto.unshift({ x: p.x, y: p.y }); if (rasto.length > 60) rasto.pop(); }
    if (K.tocou('mapa')) { mapa = true; K.sfx('pop'); K.diz('Toca na terra para onde queres ir!', true); }
    if (K.tocou('veiculo') && V.length > 1) { p.vei = (p.vei + 1) % V.length; D.vei = p.vei; K.sfx('vroom'); }
    if (K.tocou('troca')) { const l = poderes(); if (l.length > 1) { const j = chefe && chefe.acordado && !chefe.feliz ? l.findIndex(function (o) { return o.id === chefe.joias[chefe.i].id; }) : -1; p.pod = j >= 0 && j !== p.pod ? j : (p.pod + 1) % l.length; K.sfx('suit'); } }
    if (K.segura('fogo') && p.tiroT <= 0) dispara();
    // a casa mais perto
    let q = null, dd = 135; casas.forEach(function (k) { const d = Math.hypot(k.x - p.x, k.y + 45 - p.y); if (d < dd) { dd = d; q = k; } }); perto = q; if (q && q !== falou) { falou = q; K.diz(q.nome.toLowerCase(), true); }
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
    const lu = chefe && chefe.acordado && !chefe.feliz, mx = lu ? lerp(p.x, chefe.x, 0.5) : p.x + p.vx * 0.16, my = lu ? lerp(p.y, chefe.y, 0.5) : p.y + p.vy * 0.16; zoom = lerp(zoom, lu ? (deitado ? 0.62 : 0.72) : 1, Math.min(1, dt * 3)); cam.x = lerp(cam.x, mx, Math.min(1, dt * 5)); cam.y = lerp(cam.y, my, Math.min(1, dt * 5)); K.acaba();
  };

  /* ---------- desenhos ---------- */
  function cinza(cor, k) { const v = parseInt(cor.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255, m = (r + g + b) / 3 * 0.86 + 14, f = function (x) { return Math.round(x + (m - x) * k); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function menino(c, x, y, t, anda, cor, cabelo, letra, montado) {
    c.save(); c.translate(x, y); c.lineCap = 'round'; const s = Math.sin(anda * 0.05) * 9; c.strokeStyle = E; if (!montado) [-1, 1].forEach(function (l) { [[13, E], [8, '#33508f']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(l * 6, -14); c.lineTo(l * 6 + s * l * 0.5, 0); c.stroke(); }); });
    [-1, 1].forEach(function (l) { [[11, E], [6, '#f2c6a0']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(l * 13, -33); c.lineTo(l * 19, -20 - s * l * 0.5); c.stroke(); }); }); caixa(c, -15, -41, 30, 29, 9, cor, E, 3); K.letra(c, letra, 0, -27, 14); circ(c, 0, -56, 17, '#f2c6a0', E, 3); c.beginPath(); c.arc(0, -60, 17.5, Math.PI * 0.95, Math.PI * 2.05); c.fillStyle = cabelo; c.fill(); circ(c, -6, -54, 2.5, E); circ(c, 6, -54, 2.5, E); c.strokeStyle = E; c.lineWidth = 2; c.beginPath(); c.arc(0, -50, 5, 0.2, Math.PI - 0.2); c.stroke(); c.restore();
  }
  function heroi(c, t) {
    const v = (veiculos()[p.vei] || VEIC[0]).e, voa = v === '🐉' || v === '🚀', y = p.y - (voa ? 34 + Math.sin(t * 4) * 5 : 0); c.globalAlpha = 0.25; c.beginPath(); c.ellipse(p.x, p.y + 3, voa ? 44 : 26, 9, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1; if (p.inv > 0 && p.inv < 1.3 && Math.floor(t * 14) % 2) return;
    if (v === '🏃') { menino(c, p.x, p.y, t, p.anda, '#ef476f', '#5b3a1e', 'I'); return; } if (v !== '🚗') menino(c, p.x, y - 22, t, 0, '#ef476f', '#5b3a1e', 'I', true); else menino(c, p.x + p.dir * -4, y - 24, t, 0, '#ef476f', '#5b3a1e', 'I', true);
    c.save(); c.translate(p.x, y - 6); if (v === '🚀') { c.scale(p.dir, 1); c.rotate(Math.PI / 4); } else c.scale(-p.dir, 1); K.emoji(c, v, 0, 0, v === '🐉' ? 84 : 70); c.restore();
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
    circ(c, 0, 0, raioMundo + 90, '#f6e3b0'); circ(c, 0, 0, raioMundo + 40, '#8bd48a'); c.lineCap = 'round'; terras.forEach(function (T) { [[104, '#d9bd84'], [84, '#f0d9a4']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(0, 0); c.lineTo(T.x, T.y); c.stroke(); }); });
    terras.forEach(function (T) { if (vis(T, T.r)) { const g = pintada(T) ? 0 : 0.72; circ(c, T.x, T.y, T.r, cinza(T.b.chao, g), cinza(T.b.casa, g), 12); circ(c, T.x, T.y, T.r * 0.62, 'rgba(255,255,255,.13)'); } }); circ(c, 0, 0, 330, '#f0d9a4', '#d9bd84', 12); circ(c, 0, 0, 230, '#fff1c9');
    const l = []; deco.forEach(function (q) { if (vis(q, 60)) l.push([q.y, function () { c.globalAlpha = q.T && !pintada(q.T) ? 0.55 : 1; K.emoji(c, q.e, q.x, q.y - q.k * 0.4, q.k); c.globalAlpha = 1; }]); }); casas.forEach(function (q) { if (vis(q, 90)) l.push([q.y, function () { casa(c, q, t); }]); }); cinz.forEach(function (q) { l.push([q.y, function () { bicho(c, q, t); }]); }); if (chefe) l.push([chefe.y + 120, function () { rei(c, t); }]); else if (vis({ x: 0, y: 0 }, 200)) l.push([0, function () { placa(c, t); }]);
    const zq = rasto[5] || p; l.push([zq.y - 1, function () { menino(c, zq.x - 26, zq.y, t, p.anda, '#2a9d8f', '#2b2118', 'Z'); }]); amigos.forEach(function (e, i) { const q = rasto[11 + i * 6]; if (q) l.push([q.y - 2, function () { const y = q.y - 18 - Math.abs(Math.sin(t * 6 + i)) * 12; circ(c, q.x, y, 21, 'rgba(255,255,255,.85)', E, 3); K.emoji(c, e, q.x, y + 1, 27); }]); }); l.sort(function (a, b) { return a[0] - b[0]; }); l.forEach(function (q) { q[1](); }); heroi(c, t);      // o herói nunca fica tapado
    for (const q of tiros) { if (q.onda) { c.globalAlpha = 1 - q.t / q.vida; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.strokeStyle = '#ffd166'; c.lineWidth = 16; c.stroke(); c.globalAlpha = 1; } else if (q.laser) { c.strokeStyle = 'rgba(255,60,60,.5)'; c.lineWidth = 18; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.09, q.y - q.vy * 0.09); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); } else if (q.letra) K.letra(c, q.letra, q.x, q.y, 40, '#ffd166'); else { c.save(); c.translate(q.x, q.y); c.rotate(q.gira ? Math.atan2(q.vy, q.vx) + Math.PI / 4 : t * 8); K.emoji(c, q.e, 0, 0, q.r > 50 ? 54 : 38); c.restore(); } }
    for (const b of bolas) { circ(c, b.x, b.y, 21, '#5d6272', '#fff', 4); circ(c, b.x - 6, b.y - 6, 5, '#aeb3c2'); } seta(c, t); c.restore(); K.pinta(c); if (mapa) { desMapa(c, W, H, sa); return; }
    caixa(c, sa.l + 10, sa.t + 12, 206, 44, 14, 'rgba(15,20,50,.65)'); K.letra(c, '💎 ' + total() + '/' + casas.length, sa.l + 60, sa.t + 34, 18, '#fff', 92); for (let i = 0; i < 5; i++) circ(c, sa.l + 122 + i * 19, sa.t + 34, 7, i < p.cor ? ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b86bff'][i] : 'rgba(255,255,255,.2)', '#fff', 1.5);
    if (chefe && chefe.acordado && !chefe.feliz) { const j = chefe.joias[chefe.i], w = Math.min(280, W * 0.55), x = W / 2 - w / 2, y = sa.t + (deitado ? 24 : 78); caixa(c, x - 4, y - 4, w + 8, 24, 12, 'rgba(15,20,50,.75)'); caixa(c, x, y, Math.max(8, w * clamp(j.hp / j.max, 0, 1)), 16, 8, '#ffd166'); K.emoji(c, j.e, x - 20, y + 9, 26); }
    const r = deitado ? clamp(H * 0.17, 54, 80) : clamp(W * 0.17, 54, 86), b = r * 0.66, P = poderes(), V = veiculos(), xr = W - sa.r - b - 14, yb = H - sa.b - b - 18, luta = chefe && chefe.acordado && !chefe.feliz, errado = luta && (P[p.pod] || P[0]).id !== chefe.joias[chefe.i].id; K.stick(c, 'anda', sa.l + r + 14, H - sa.b - r - 18, r, '#ef476f');
    K.botao(c, 'fogo', xr, yb, b, (P[p.pod] || P[0]).e, { cor: '#ffd166' }); if (P.length > 1) K.botao(c, 'troca', xr - b * 2.05, yb + b * 0.25, b * 0.72, '🔄', { brilha: errado }); if (V.length > 1) K.botao(c, 'veiculo', xr + b * 0.2, yb - b * 2, b * 0.72, V[(p.vei + 1) % V.length].e, { cor: '#bfe7ff' });
    K.botao(c, 'mapa', sa.l + 38, sa.t + 92, 27, '🗺️', {}); if (!luta) K.botao(c, 'surpresa', sa.l + 38, sa.t + 156, 27, '🎲', { cor: '#ffc2e0' });
    if (perto && !luta) { const w = Math.min(290, W - 40), x = W / 2 - w / 2, y = deitado ? H - sa.b - 74 : H - sa.b - r * 2 - 100, u = 1 + Math.sin(t * 7) * 0.02; K.zona('entra', x, y, w, 58); caixa(c, W / 2 - w * u / 2, y, w * u, 58, 29, '#22c55e', '#fff', 4); K.letra(c, perto.ic + '  ENTRAR', W / 2, y + 30, 26, '#fff', w - 30); }
  };
  function placa(c, t) { caixa(c, -78, -118, 156, 96, 14, '#8b5e34', E, 5); [-50, 50].forEach(function (x) { c.fillStyle = '#6b4423'; c.fillRect(x - 6, -24, 12, 34); }); const q = terras.filter(function (T) { return T.b.poder; }); q.forEach(function (T, i) { const x = -51 + (i % 4) * 34 + (i > 3 ? 17 : 0), y = -92 + Math.floor(i / 4) * 42; circ(c, x, y, 15, pintada(T) ? '#ffd166' : '#a3a8b5', E, 3); K.emoji(c, pintada(T) ? T.b.poder : '❔', x, y + 1, 17); }); }
  S.api = function () { return { p: p, D: D, casas: casas, terras: terras, cinz: cinz, chefe: chefe, mapa: mapa, perto: perto, total: total, poderes: poderes, pintada: pintada, entra: entra, bolas: bolas, raio: raioMundo }; };
  G.scenes.mundo = S;
})();
