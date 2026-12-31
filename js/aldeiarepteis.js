/* A ALDEIA DOS RÉPTEIS (pedido do Isaac, 2026-12-31): "nós estamos na aldeia, num bosque, e podemos ter qualquer tipo de
   répteis… temos que atacar a muitos animais. E quando nós atacarmos todos esses animais, nós levamos a potência dele…
   uma pistola que se nós quisermos podemos, se não quisermos tocamos outra vez o botão da pistola e a pistola sai…
   a pistola é muito comprida".
   O Isaac toca na pedra dos répteis da aldeia e vira o réptil que quiser (🦎 troca a qualquer hora). Cada réptil ataca à
   sua maneira. Cada animal avisa (❗) antes de atacar e depois fica cansado: é aí que leva a dobrar. O primeiro de cada
   espécie dá-nos o PODER dele e os seguintes tornam-no mais forte. A 🔫 aparece e desaparece com o mesmo botão; aquece.
   Ninguém morre: os animais ficam amigos e vão viver para a aldeia; nós, sem corações, acordamos na aldeia com a Clote.
   Desenhos em js/repteis.js e js/animais.js. y para cima, 0 é o chão. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-repteis', GR = 1900, FIM = 640, PORTA = 780, ES = 0.86;
  const K = G.kit('repteis', { salta: 'jump', ataca: 'fire', poder: 'horn', arma: 'chama', muda: 'campo' }, { salta: 0, ataca: 2, poder: 1, arma: 3, muda: 5, troca: 4 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  // v velocidade, s salto, cor corações, d força do ataque, al alcance, cd descanso; jeito = o que tem de especial
  const REP = {
    crocodilo: { v: 265, s: 690, cor: 7, d: 3.4, al: 78, cd: 0.62, jeito: 'DENTADA GIGANTE' },
    cobra: { v: 330, s: 700, cor: 5, d: 2.3, al: 120, cd: 0.46, jeito: 'BOTE COMPRIDO' },
    komodo: { v: 300, s: 700, cor: 6, d: 2.3, al: 74, cd: 0.5, jeito: 'BABA QUE COLA' },
    tartaruga: { v: 205, s: 620, cor: 6, d: 2.7, al: 64, cd: 0.52, jeito: 'CASCA DURA' },
    camaleao: { v: 270, s: 740, cor: 5, d: 1.8, al: 190, cd: 0.5, jeito: 'LÍNGUA E ESCONDER' },
    lagartixa: { v: 400, s: 800, cor: 4, d: 1.7, al: 62, cd: 0.32, jeito: 'SALTO DUPLO' },
    iguana: { v: 310, s: 740, cor: 5, d: 2.4, al: 128, cd: 0.55, jeito: 'CAUDA CHICOTE' },
    gola: { v: 350, s: 760, cor: 5, d: 2, al: 66, cd: 0.46, jeito: 'SUSTO DA GOLA' }
  };
  const IDS = Object.keys(REP);
  // hp, v, l meio corpo, a altura, atq: inv investe / salta dá um pulo / bate faz ondas no chão, inv velocidade
  const ANI = {
    raposa: { nome: 'Raposa', hp: 5, v: 210, atq: 'salta', ic: '🦊', poder: 'CORRIDA', diz: 'super corrida' },
    veado: { nome: 'Veado', hp: 7, v: 190, atq: 'inv', inv: 560, ic: '🦌', poder: 'SALTO', diz: 'super salto' },
    lobo: { nome: 'Lobo', hp: 7, v: 220, atq: 'salta', ic: '🐺', poder: 'UIVO', diz: 'uivo que chama os lobos amigos' },
    urso: { nome: 'Urso', hp: 14, v: 140, atq: 'bate', ic: '🐻', poder: 'PATADA', diz: 'patada que treme o chão' },
    tigre: { nome: 'Tigre', hp: 12, v: 210, atq: 'salta', ic: '🐯', poder: 'GARRAS', diz: 'garras de tigre' },
    rino: { nome: 'Rinoceronte', hp: 18, v: 130, atq: 'inv', inv: 700, ic: '🦏', poder: 'INVESTIDA', diz: 'investida do rinoceronte' },
    leao: { nome: 'Leão', hp: 16, v: 200, atq: 'salta', ic: '🦁', poder: 'RUGIDO', diz: 'rugido do leão' },
    elefante: { nome: 'Elefante', hp: 26, v: 110, atq: 'bate', ic: '🐘', poder: 'TROMBA', diz: 'tromba de água' }
  };
  const BIS = Object.keys(ANI);
  const TERRAS = [
    { nome: 'O BOSQUE DA ALDEIA', ceu: ['#69bdf0', '#eafaf0'], mata: ['#b5dcae', '#7fbd84', '#4b9358'], chao: ['#74b84f', '#4c8a38', '#6a4a2e'], copa: ['#4f9e45', '#3a8238', '#68b552'], l: 'raposa veado raposa lobo veado raposa lobo raposa veado lobo', chefe: 'urso' },
    { nome: 'O BOSQUE DOS PINHEIROS', ceu: ['#7cc4dc', '#f1fbff'], mata: ['#a9cdbf', '#6a9f8b', '#386d5a'], chao: ['#5f9f57', '#3f7440', '#56412d'], copa: ['#2f7250', '#235a40', '#3f8a60'], pinho: true, l: 'lobo veado urso lobo raposa lobo urso veado lobo raposa urso lobo', chefe: 'tigre' },
    { nome: 'O BOSQUE DOURADO', ceu: ['#f5b56a', '#fff3cf'], mata: ['#ecc58a', '#d99a52', '#a8622f'], chao: ['#c9a04a', '#97702f', '#5f3f26'], copa: ['#e08a2c', '#c25a22', '#f0b53a'], l: 'tigre veado lobo tigre urso lobo raposa tigre urso lobo veado tigre urso', chefe: 'rino' },
    { nome: 'O BOSQUE DA NOITE', ceu: ['#0d1740', '#3a5688'], mata: ['#2d4a78', '#1f3660', '#142647'], chao: ['#2f6350', '#1f4639', '#1d2a2b'], copa: ['#1f5a4a', '#17463c', '#2b6e58'], noite: true, l: 'lobo rino lobo tigre raposa rino lobo tigre urso tigre rino lobo tigre rino', chefe: 'leao' },
    { nome: 'O BOSQUE DOS GIGANTES', ceu: ['#4fa9e8', '#fdf6d8'], mata: ['#a5d3b0', '#5fa574', '#2f7048'], chao: ['#63ab48', '#3f7d33', '#5d432b'], copa: ['#3f9148', '#2c7239', '#57aa4d'], l: 'leao rino tigre elefante leao urso rino lobo leao tigre elefante rino leao tigre leao', chefe: 'elefante' }
  ];
  const CLOTE = { alt: 138, forte: 0.25, pele: '#f2c6a0', cabelo: '#8f4a26', corte: 'comprido', iris: '#6b4a2a', humor: 'feliz', camisola: '#3f9d8f', camisolaB: '#2c766b', saia: '#3f9d8f', sapato: '#6b4a2a' };
  const ISAAC = { alt: 100, cab: 1.4, forte: 0.15, pele: '#f1c9a5', cabelo: '#4a2f1b', corte: 'menino', camisola: '#e63946', manga: 'curta', calca: '#2b3a55', sapato: '#f1faee', humor: 'feliz' };
  let D, T, fase, ft, tempo, p, es, ondas, balas, frutas, plats, amigos, ajuda, orbes, cam, z, abana, vistas, chefe, fimX, volta, dorCartaz;

  function info(q) { const i = G.bicho.info(q); return i; }
  function nPod() { return BIS.filter(function (q) { return D.pod[q]; }).length; }
  function nivel(q) { const n = D.pod[q] || 0; return n >= 8 ? 3 : n >= 4 ? 2 : n ? 1 : 0; }
  function maxCor() { return REP[D.rep].cor + Math.floor(nPod() / 3); }
  function ganha() { return 1 + nPod() * 0.07; }

  S.enter = function () {
    const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), rep: REP[g.rep] ? g.rep : 'crocodilo', pod: g.pod || {}, usa: g.usa || null }; K.reset(); tempo = 0; vistas = {}; nova(); fase = 'escolhe'; ft = 0;
    K.diz('Esta é a aldeia dos répteis! O Isaac toca na pedra mágica. Que réptil queres ser?', true);
  };
  function guarda() { K.guarda(GUARDA, D); }
  S.exit = guarda;
  function nova() {
    T = TERRAS[(D.n - 1) % TERRAS.length]; volta = Math.min(3, Math.floor((D.n - 1) / TERRAS.length)); es = []; ondas = []; balas = []; frutas = []; plats = []; amigos = []; ajuda = []; orbes = []; abana = 0; chefe = null;
    p = { x: 60, y: 0, vx: 0, vy: 0, f: 1, fase: 0, chao: true, cor: 0, salvo: 0, at: 0, cd: 0, bateu: null, energia: 60, arma: false, calor: 0, quente: false, tiro: 0, mira: 0, espera: 0, some: 0, saltos: 0, usa: null, ut: 0, uhit: null, dorme: 0, aura: 0 }; p.cor = maxCor();
    let x = 1150; T.l.split(' ').forEach(function (q, i) { es.push(bichoNovo(q, x)); x += i % 3 === 1 ? 330 : 560; }); fimX = x + 300;
    for (let a = 950, i = 0; a < fimX; a += rnd(430, 640), i++) { const h = i % 3 === 2 ? 215 : 118; if (i % 3 === 2) plats.push({ x: a - 175, y: 110, l: 75 }); plats.push({ x: a, y: h, l: rnd(85, 115) }); if (i % 2) frutas.push({ x: a, y: h + 34, r: rnd(0, 6) }); }
    cam = { x: 160, y: 110 }; K.banner('🌳 ' + T.nome, 2300);
  }
  function bichoNovo(q, x, ch) { const b = ANI[q], i = info(q), s = (ch ? 1.5 : 1) * ES, h = Math.round(b.hp * 1.4 * (1 + volta * 0.3) * (ch ? 2.8 : 1)); return { q: q, x: x, casa: x, y: 0, vx: 0, vy: 0, f: -1, fase: rnd(0, 6), k: 0, hp: h, max: h, m: 'pasta', t: 0, prox: rnd(0.3, 1), pisca: 0, atur: 0, cola: 0, s: s, l: i.C * s + 14, a: i.alt * s * 0.86, chefe: !!ch, seg: 0, rumo: rnd(0, 6) }; }

  /* ---------- nós ---------- */
  function alvo(max, atras) { let m = null, d = max; es.forEach(function (e) { if (e.hp <= 0) return; const dx = e.x - p.x; if (!atras && dx * p.f < -30) return; const v = Math.abs(dx) - e.l; if (v < d) { d = v; m = e; } }); return m; }
  function eu(dt) {
    const R = REP[D.rep], q = p, e = K.eixo('volante'); let dir = Math.abs(e.x) > 0.25 ? e.x : 0;
    ['salvo', 'at0', 'cd', 'tiro', 'aura'].forEach(function (k) { q[k] = Math.max(0, (q[k] || 0) - dt * (k === 'tiro' ? 7 : 1)); });
    if (q.dorme > 0) { q.dorme -= dt; q.vx = 0; q.cor = Math.min(maxCor(), q.cor + dt * maxCor() / 2.4); if (q.dorme <= 0) { q.cor = maxCor(); q.salvo = 2; K.sfx('heart'); K.diz('Já estás bom! Vamos outra vez!', true); } return; }
    if (q.usa) { q.ut -= dt; if (q.ut <= 0) q.usa = null; }
    const raio = q.usa === 'raposa', inv = q.usa === 'rino' || q.usa === 'tigre'; let v = R.v * (raio ? 2.05 : 1) * (q.y > 0 ? 1.05 : 1);
    if (inv) { q.vx = q.f * (q.usa === 'rino' ? 760 : 900); } else { q.vx = lerp(q.vx, dir * v, Math.min(1, dt * (q.chao ? 12 : 7))); if (dir && q.at <= 0) q.f = dir > 0 ? 1 : -1; }
    q.x = clamp(q.x + q.vx * dt, -820, fimX + 700); q.fase += Math.abs(q.vx) * dt * 0.062;
    if (K.tocou('salta')) { if (q.chao) salta(R.s, 1); else if (D.rep === 'lagartixa' && q.saltos < 2) salta(R.s * 0.88, 2); }
    if (!K.segura('salta') && q.vy > 320 && !q.alto) q.vy = lerp(q.vy, 320, Math.min(1, dt * 14));
    // chão e troncos
    const ya = q.y; q.vy -= GR * dt; q.y += q.vy * dt; let solo = 0; if (e.y < 0.7) plats.forEach(function (t) { if (Math.abs(q.x - t.x) < t.l + 22 && ya >= t.y - 2 && t.y > solo) solo = t.y; });
    if (q.y <= solo && q.vy <= 0) { if (q.alto) { q.alto = false; choque(q.x, 230, 4.5, 1); } else if (!q.chao && q.vy < -500) { K.sfx('kick'); poeira(q.x, q.y, 6); } q.y = solo; q.vy = 0; q.chao = true; q.saltos = 0; } else q.chao = false;
    // esconder do camaleão
    if (D.rep === 'camaleao' && !dir && q.chao && q.at <= 0 && !q.arma && !q.usa) q.espera += dt; else q.espera = 0; q.some = lerp(q.some, q.espera > 0.8 ? 1 : 0, Math.min(1, dt * 5)); if (q.some > 0.7 && !vistas.some && es.some(function (b) { return Math.abs(b.x - q.x) < 500; })) { vistas.some = true; K.diz('Estás escondido! Ninguém te vê!', true); }
    // pistola: aparece e desaparece no mesmo botão
    if (K.tocou('arma')) { q.arma = !q.arma; K.sfx(q.arma ? 'monta' : 'desmonta'); K.diz(q.arma ? 'Pistola comprida!' : 'Pistola guardada!', true); if (q.arma && q.f) K.explode(tela(q.x, q.y + 80).x, tela(q.x, q.y + 80).y, 12, ['#59ffa8', '#ffd23f', '#fff'], 200); }
    q.calor = Math.max(0, q.calor - dt * (q.quente ? 34 : 21)); if (q.quente && q.calor < 25) { q.quente = false; K.sfx('beep'); }
    const al = q.arma ? alvo(760) : null; let mi = 0; if (al) mi = clamp(Math.atan2(al.y + al.a * 0.5 - (q.y + cano()), Math.abs(al.x - q.x)), -0.5, 0.6); q.mira = lerp(q.mira, mi, Math.min(1, dt * 9));
    // atacar
    if (q.at > 0) { q.at += dt / Math.min(0.34, R.cd); if (q.at >= 1) q.at = 0; else if (q.at > 0.25 && q.at < 0.8) morde(R); }
    if (q.arma) { if (K.segura('ataca') && q.cd <= 0) dispara(); } else if (K.tocou('ataca') && q.cd <= 0) { q.at = 0.01; q.cd = R.cd; q.bateu = []; q.emb = q.some > 0.7 ? 3 : 1; K.sfx(D.rep === 'iguana' ? 'whoosh' : D.rep === 'camaleao' ? 'boing' : 'nhac'); if (!q.chao) q.vy = Math.max(q.vy, 60); }
    // poderes
    if (K.tocou('muda') && nPod() > 1) { const l = BIS.filter(function (b) { return D.pod[b]; }); D.usa = l[(l.indexOf(D.usa) + 1) % l.length]; K.sfx('clic'); K.diz(ANI[D.usa].diz + '!', true); }
    q.energia = Math.min(100, q.energia + dt * 6.5); if (K.tocou('poder') && D.usa) { if (q.energia >= 40 && !q.usa) poder(D.usa); else if (!q.usa) K.sfx('brrr'); }
    if (inv || raio) { es.forEach(function (b) { if (b.hp > 0 && inv && q.uhit.indexOf(b) < 0 && Math.abs(b.x - q.x) < b.l + 70 && q.y < b.a) { q.uhit.push(b); dano(b, (q.usa === 'rino' ? 8 : 6.5) * forca(), q.f * 380); b.atur = Math.max(b.atur, 0.7); } }); if (Math.random() < dt * 40) poeira(q.x - q.f * 60, q.y, 1); }
    if (q.usa === 'elefante') { const r = 400; for (let i = 0; i < 2; i++) { const o = tela(q.x + q.f * 90, q.y + 46); K.part(o.x, o.y, { vx: q.f * rnd(520, 760) * z, vy: rnd(-190, -40) * z, g: 620 * z, d: 0.62, r: rnd(5, 11) * z, cor: K.esc(['#8fdcff', '#4fb8f0', '#e6f8ff']) }); } es.forEach(function (b) { const dx = (b.x - q.x) * q.f; if (b.hp > 0 && dx > -20 && dx < r + b.l) { b.x += q.f * 170 * dt; b.atur = Math.max(b.atur, 0.25); b.gota = (b.gota || 0) + dt; if (b.gota > 0.25) { b.gota = 0; dano(b, 2.1 * forca(), 0); } } }); }
    if (q.x < FIM && q.x > -400) { q.cor = Math.min(maxCor(), q.cor + dt * 0.8); }
    frutas = frutas.filter(function (f) { if (Math.hypot(f.x - q.x, f.y - q.y - 30) < 70) { q.cor = Math.min(maxCor(), q.cor + 2); q.energia = Math.min(100, q.energia + 15); const o = tela(f.x, f.y); K.explode(o.x, o.y, 9, ['#ff5a5f', '#ffd23f', '#95f28a'], 180); K.sfx('nham'); return false; } return true; });
  }
  function salta(v, n) { p.vy = v; p.chao = false; p.saltos = n; K.sfx('hop'); }
  function forca() { return ganha() * (1 + (nivel(D.usa) - 1) * 0.28); }
  function cano() { return G.reptil.info(D.rep).alt + 14; }
  function dispara() {
    if (p.quente) { K.sfx('clic'); p.cd = 0.3; if (!vistas.quente) { vistas.quente = true; K.diz('A pistola está quente! Espera um bocadinho!', true); } return; }
    const a = p.mira, l = 40;      // sai de ao pé do corpo, para acertar também em quem está encostado ao cano
    p.cd = 0.24; p.tiro = 1; p.calor += 11.5; if (p.calor >= 100) { p.quente = true; K.sfx('poof'); } K.sfx('pew'); balas.push({ x: p.x + p.f * (Math.cos(a) * l - 8), y: p.y + cano() + Math.sin(a) * l, vx: p.f * Math.cos(a) * 1050, vy: Math.sin(a) * 1050, t: 0 }); p.vx -= p.f * 40;
  }
  function morde(R) { const b0 = G.reptil.info(D.rep).boca * 0.8; es.forEach(function (b) { if (b.hp <= 0 || p.bateu.indexOf(b) >= 0) return; const dx = (b.x - p.x) * p.f, dois = D.rep === 'iguana'; if ((dx > -b.l * 0.6 - (dois ? 90 : 0) && dx < b0 + R.al * 0.62 + b.l) && Math.abs(b.y - p.y) < 90 + b.a * 0.3 && p.y < b.y + b.a + 20) { p.bateu.push(b); dano(b, R.d * ganha() * p.emb, p.f * 190); if (D.rep === 'gola') b.atur = Math.max(b.atur, 0.65); if (D.rep === 'komodo') b.cola = 3; if (D.rep === 'camaleao' && !b.chefe) b.x -= p.f * 34; } }); }

  function poder(q) {
    p.energia -= 40; p.usa = q; p.aura = 1; p.uhit = []; p.ut = { raposa: 3, veado: 0.9, lobo: 0.8, urso: 0.6, tigre: 0.42, rino: 0.95, leao: 1, elefante: 1.7 }[q]; K.banner(ANI[q].ic + ' ' + ANI[q].poder + '!', 900);
    if (q === 'raposa') { K.sfx('vroom'); p.salvo = 3; }
    if (q === 'veado') { p.vy = 1130; p.chao = false; p.alto = true; K.sfx('boing'); }
    if (q === 'lobo') { K.sfx('guincho'); [-1, 1].forEach(function (s) { ajuda.push({ x: p.x + s * 130, f: p.f, t: 6 + nivel(q) * 1.5, fase: 0, cd: 0, k: 0 }); }); }
    if (q === 'urso') choque(p.x, 290, 6, 1.6);
    if (q === 'tigre') { K.sfx('whoosh'); p.salvo = Math.max(p.salvo, 0.6); }
    if (q === 'rino') { K.sfx('smash'); p.salvo = Math.max(p.salvo, 1.1); }
    if (q === 'leao') { K.sfx('roar'); abana = 0.7; es.forEach(function (b) { if (b.hp > 0 && Math.abs(b.x - p.x) < 560) { b.atur = b.chefe ? 1.5 : 2.6; b.m = 'cansa'; b.t = 0; dano(b, 2.4 * forca(), 0); } }); }
    if (q === 'elefante') K.sfx('splash');
  }
  function choque(x, r, d, st) { abana = 0.5; K.sfx('smash'); poeira(x, p.y, 16); es.forEach(function (b) { if (b.hp > 0 && Math.abs(b.x - x) < r + b.l) { b.atur = Math.max(b.atur, st); dano(b, d * forca(), 0); } }); }
  function poeira(x, y, n) { for (let i = 0; i < n; i++) { const o = tela(x + rnd(-45, 45), y + 4); K.part(o.x, o.y, { vx: rnd(-150, 150), vy: rnd(-90, -15), g: 140, d: 0.5, r: rnd(4, 9) * z, cor: 'rgba(214,192,152,.7)' }); } }
  function dano(b, d, emp) {
    if (b.m === 'cansa') d *= D.rep === 'crocodilo' ? 2.4 : 1.9; b.hp -= d; b.pisca = 0.16; if (!b.chefe) b.x += emp * 0.1; if (b.m === 'pasta') { b.m = 'segue'; b.prox = 0.5; } b.viu = 6; const o = tela(b.x, b.y + b.a * 0.6); K.explode(o.x, o.y, d > 4 ? 12 : 6, ['#ffd23f', '#fff', '#ff9f1c'], 190); K.sfx('nhac'); if (b.hp <= 0) vence(b);
  }
  function vence(b) {
    b.hp = 0; b.m = 'tonto'; b.t = 0; const q = b.q, novo = !D.pod[q]; orbes.push({ q: q, x: b.x, y: b.y + b.a * 0.7, t: 0, novo: novo }); K.sfx('star'); if (G.addStars) G.addStars(b.chefe ? 5 : 1);
    if (!b.chefe && !es.some(function (e) { return e.hp > 0; }) && !chefe) { chefe = 'vem'; ft = 0; }
    if (b.chefe) { fase = 'festa'; ft = 0; K.sfx('tada'); K.chuva(120); K.diz('Conseguiste! O ' + ANI[q].nome.toLowerCase() + ' gigante também é nosso amigo!', true); guarda(); }
  }
  function apanha(o) {
    const q = o.q, n0 = nivel(q); D.pod[q] = (D.pod[q] || 0) + 1; p.energia = Math.min(100, p.energia + 22); p.aura = 0.8; if (o.novo) { D.usa = q; K.banner(ANI[q].ic + ' PODER NOVO: ' + ANI[q].poder + '!', 2600); K.sfx('tada'); K.diz('Ganhaste a potência! ' + ANI[q].diz + '!', true); } else if (nivel(q) > n0) { K.banner(ANI[q].ic + ' ' + ANI[q].poder + ' MAIS FORTE! ' + '⭐'.repeat(nivel(q)), 2000); K.sfx('magia'); } else K.sfx('heart'); guarda();
  }
  function magoa(d, dir) {
    if (p.salvo > 0 || p.dorme > 0 || fase !== 'luta') return; if (D.rep === 'tartaruga') d *= 0.5; p.cor -= d; p.salvo = 1.15; p.vx = dir * 420; p.vy = 260; p.chao = false; p.espera = 0; abana = 0.25; K.sfx('ouch');
    if (p.cor <= 0) { p.cor = 0; p.x = 210; p.y = 0; p.vx = p.vy = 0; p.f = 1; p.dorme = 2.6; p.usa = null; p.alto = false; ajuda = []; ondas = []; es.forEach(function (e) { if (e.hp > 0) { e.hp = Math.min(e.max, e.hp + e.max * 0.3); e.m = 'pasta'; e.t = 0; e.x = e.casa; e.y = 0; e.vy = 0; } }); cam.x = 300; K.sfx('poof'); K.diz('Ficaste sem força! A Clote trata de ti na aldeia!', true); }
  }

  /* ---------- os animais ---------- */
  function vive(dt) {
    const oculto = p.some > 0.7 || p.dorme > 0; let atac = es.filter(function (e) { return e.m === 'avisa' || e.m === 'ataca'; }).length;
    es.forEach(function (e) {
      const b = ANI[e.q], dx = p.x - e.x, ad = Math.abs(dx); e.t += dt; e.pisca = Math.max(0, e.pisca - dt); e.fase += Math.abs(e.vx) * dt * 0.05; e.k = lerp(e.k, clamp(Math.abs(e.vx) / 330, 0, 1), Math.min(1, dt * 8));
      if (e.m === 'tonto') { e.vx = 0; e.y = Math.max(0, e.y - 500 * dt); if (e.t > 1.5) { e.m = 'amigo'; } return; }
      if (e.m === 'amigo') { e.f = -1; e.vx = -330; e.x += e.vx * dt; if (e.x < p.x - 1100 || e.x < 300) { e.m = 'foi'; if (amigos.length < 7) amigos.push({ q: e.q, x: -720 + amigos.length * 175 + rnd(-25, 25), r: rnd(0, 6), f: Math.random() < 0.5 ? 1 : -1, s: ES * (e.chefe ? 1.2 : 0.82) }); } return; }
      if (e.m === 'foi') return;
      e.vy -= GR * dt; e.y += e.vy * dt; if (e.y <= 0) { e.y = 0; e.vy = 0; } if (e.cola > 0) { e.cola -= dt; e.gota = (e.gota || 0) + dt; if (e.gota > 1) { e.gota = 0; dano(e, 0.8 * ganha(), 0); if (e.hp <= 0) return; } }
      if (e.atur > 0) { e.atur -= dt; e.vx = 0; return; }
      const lento = e.cola > 0 ? 0.45 : 1, viu = !oculto && p.x > PORTA - 90; e.viu = Math.max(0, (e.viu || 0) - dt); const rapido = 1 + Math.min(0.35, (D.n - 1) * 0.05);
      if (e.m === 'pasta') { e.vx = Math.sin(tempo * 0.5 + e.rumo) * 46; if (Math.abs(e.x - e.casa) > 130) e.vx = Math.sign(e.casa - e.x) * 90; if (viu && (ad < (e.chefe ? 900 : 470) || e.viu > 0)) { e.m = 'segue'; e.t = 0; e.prox = rnd(0.35, 0.9); } }
      else if (e.m === 'segue') {
        if (!viu || ad > 1250) { e.m = 'pasta'; e.viu = 0; return; } const d0 = b.atq === 'inv' ? 330 : b.atq === 'salta' ? 260 : 150, lon = ad - e.l; e.vx = lon > d0 + 40 ? Math.sign(dx) * b.v * rapido * lento : lon < d0 - 90 ? -Math.sign(dx) * b.v * 0.6 * lento : 0; e.f = dx > 0 ? 1 : -1; e.prox -= dt;
        if (e.prox <= 0 && lon < d0 + 130 && (atac < 2 || e.chefe)) { e.m = 'avisa'; e.t = 0; e.vx = 0; atac++; K.sfx(e.q === 'leao' || e.q === 'tigre' || e.q === 'urso' ? 'roar' : 'bicho'); }
      } else if (e.m === 'avisa') { e.vx = 0; e.f = dx > 0 ? 1 : -1; if (e.t > (e.chefe ? 0.44 : 0.55) / rapido) { e.m = 'ataca'; e.t = 0; e.bateu = false; if (b.atq === 'salta') { e.vy = 640; e.vx = clamp(dx / 0.67, -760, 760); K.sfx('whoosh'); } else if (b.atq === 'bate') { e.vy = 430; } else { e.vx = e.f * b.inv * rapido; K.sfx('vroom'); } } }
      else if (e.m === 'ataca') {
        let fim = false; if (b.atq === 'inv') { e.vx = e.f * b.inv * rapido * lento; fim = e.t > 0.85; if (Math.random() < dt * 26) poeira(e.x - e.f * e.l, 0, 1); } else fim = e.t > 0.15 && e.y <= 0;
        if (fim) { if (b.atq === 'bate') { abana = 0.3; K.sfx('smash'); poeira(e.x, 0, 10); [-1, 1].forEach(function (s) { ondas.push({ x: e.x + s * e.l * 0.6, f: s, t: 0, d: e.chefe ? 1.35 : 1 }); }); } e.seg++; e.vx = 0; if (e.chefe && e.seg % 3) { e.m = 'segue'; e.prox = 0.25; } else { e.m = 'cansa'; } e.t = 0; }
      } else if (e.m === 'cansa') { e.vx = 0; if (e.t > (e.chefe ? 1.3 : 0.95)) { e.m = 'segue'; e.t = 0; e.prox = rnd(0.35, 1.1) / rapido; } }
      e.x = Math.max(PORTA + e.l * 0.4, e.x + e.vx * dt);
      if (e.m === 'ataca' && !e.bateu && b.atq !== 'bate' && Math.abs(p.x - e.x) < e.l + 42 && p.y < e.y + e.a * 0.8 && p.y + 50 > e.y) { e.bateu = true; magoa(e.chefe ? 2.5 : e.q === 'raposa' ? 1 : D.n > 2 ? 2 : 1.5, Math.sign(p.x - e.x) || 1); }
    });
    ondas = ondas.filter(function (o) { o.t += dt; o.x += o.f * 400 * dt; if (Math.abs(o.x - p.x) < 44 && p.y < 34 * o.d) { magoa(1.5, o.f); } return o.t < 1.05 && o.x > PORTA - 60; });
    balas = balas.filter(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; for (const e of es) if (e.hp > 0 && Math.abs(e.x - q.x) < e.l && q.y > e.y - 6 && q.y < e.y + e.a * 1.15) { dano(e, 0.85 * ganha(), Math.sign(q.vx) * 40); return false; } return q.t < 0.85 && q.y > 0; });
    ajuda = ajuda.filter(function (a) { a.t -= dt; a.cd -= dt; let m = null, d = 900; es.forEach(function (e) { const v = Math.abs(e.x - a.x); if (e.hp > 0 && v < d) { d = v; m = e; } }); const ax = m ? m.x : p.x - p.f * 120, dx = ax - a.x, perto = m ? m.l + 30 : 40; a.vx = Math.abs(dx) > perto ? Math.sign(dx) * 460 : 0; if (dx) a.f = Math.sign(dx); a.x += a.vx * dt; a.fase += Math.abs(a.vx) * dt * 0.05; a.k = lerp(a.k, a.vx ? 1 : 0, Math.min(1, dt * 8)); if (m && !a.vx && a.cd <= 0) { a.cd = 0.62; dano(m, 1.25 * ganha() * (1 + (nivel('lobo') - 1) * 0.28), a.f * 30); } return a.t > 0; });
    orbes = orbes.filter(function (o) { o.t += dt; if (o.t > 0.7) { const k = Math.min(1, dt * (3 + o.t * 4)); o.x = lerp(o.x, p.x, k); o.y = lerp(o.y, p.y + 40, k); if (Math.hypot(o.x - p.x, o.y - p.y - 40) < 34) { apanha(o); return false; } } else o.y += 60 * dt; return true; });
    if (chefe === 'vem' && ft > 1.6) { const x = Math.max(PORTA + 700, p.x + 780); chefe = bichoNovo(T.chefe, x, true); es.push(chefe); abana = 0.6; K.sfx('roar'); K.banner('⚠️ ' + ANI[T.chefe].nome.toUpperCase() + ' GIGANTE!', 2400); K.diz('Cuidado! Vem aí o ' + ANI[T.chefe].nome.toLowerCase() + ' gigante!', true); }
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; abana = Math.max(0, abana - dt);
    if (fase === 'escolhe') {
      IDS.forEach(function (id) { if (K.tocou('r-' + id)) escolhe(id); }); if (ft > 0.4) { const i = IDS.indexOf(D.rep); if (K.tecla('arrowright')) { D.rep = IDS[(i + 1) % IDS.length]; K.sfx('clic'); } if (K.tecla('arrowleft')) { D.rep = IDS[(i + IDS.length - 1) % IDS.length]; K.sfx('clic'); } if (K.tecla(' ') || K.tecla('enter') || K.temPad && K.tocou('salta')) escolhe(D.rep); } K.acaba(); return;
    }
    if (fase === 'festa' && ft > 2.6 && (K.tocou('segue') || K.tocou('salta'))) { D.n++; guarda(); nova(); fase = 'luta'; ft = 0; K.sfx('whoosh'); K.diz(T.nome.toLowerCase() + '!', true); K.acaba(); return; }
    if (fase === 'luta' && p.dorme <= 0 && (K.tocou('troca') || K.tecla('r'))) { fase = 'escolhe'; p.antes = p.cor / maxCor(); if (chefe === 'vem') ft = 0; K.sfx('clic'); K.acaba(); return; }
    eu(dt); vive(dt); if (fase === 'festa' && Math.random() < dt * 4) K.chuva(3);
    cam.x = lerp(cam.x, Math.max(-420, p.x + p.f * (G.W > G.H ? 130 : 70) + p.vx * 0.12), Math.min(1, dt * 4.5)); cam.y = lerp(cam.y, Math.max(110, p.y - 30), Math.min(1, dt * 4)); K.acaba();
  };
  function escolhe(id) {
    const muda = id !== D.rep || !vistas.jogou; D.rep = id; fase = 'luta'; if (chefe === 'vem') ft = 0; p.cor = vistas.jogou ? Math.max(1, maxCor() * (p.antes === undefined ? 1 : p.antes)) : maxCor(); p.at = 0; p.espera = 0; p.some = 0; guarda(); K.sfx('magia'); p.aura = 1; const o = tela(p.x, p.y + 40); K.explode(o.x, o.y, 26, ['#59ffa8', '#ffd23f', '#8338ec', '#fff'], 330);
    if (muda) K.diz(vistas.jogou ? G.reptil.info(id).nome + '!' : 'És ' + (id === 'cobra' || id === 'tartaruga' || id === 'lagartixa' || id === 'iguana' ? 'uma ' : 'um ') + G.reptil.info(id).nome + '! Vai ao bosque e ganha a potência dos animais!', true); vistas.jogou = true;
  }

  /* ---------- desenhar ---------- */
  function tela(x, y) { const k = z || 1; return { x: G.W * 0.42 + (x - cam.x) * k, y: G.H * (G.W > G.H ? 0.7 : 0.6) - (y - (cam.y - 110)) * k }; }
  function vis(x, m) { const q = tela(x, 0).x; return q > -m * z && q < G.W + m * z; }
  function acaso(i) { return Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5) % 1; }
  function arvore(c, x, y, s, i, longe) {
    const cp = T.copa, v = Math.sin(tempo * 0.9 + i) * 2.4; c.save(); c.translate(x, y); c.scale(s, s);
    if (T.pinho) { c.fillStyle = '#5e4027'; c.fillRect(-8, -70, 16, 74); for (let j = 0; j < 4; j++) { const w = 78 - j * 16, yy = -46 - j * 48; c.fillStyle = j % 2 ? cp[0] : cp[1]; c.beginPath(); c.moveTo(-w, yy); c.quadraticCurveTo(0, yy + 14, w, yy); c.lineTo(v * (j + 1) * 0.5, yy - 84); c.fill(); } }
    else { c.fillStyle = '#6b4a2e'; c.beginPath(); c.moveTo(-17, 4); c.quadraticCurveTo(-8, -60, -11, -150); c.lineTo(11, -150); c.quadraticCurveTo(9, -60, 19, 4); c.fill(); c.strokeStyle = '#6b4a2e'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -105); c.lineTo(38, -152); c.moveTo(0, -122); c.lineTo(-36, -160); c.stroke(); [[-44, -176, 44, 1], [44, -172, 46, 1], [0, -160, 46, 1], [-24, -214, 48, 0], [28, -216, 46, 0], [2, -240, 38, 2]].forEach(function (q) { K.circ(c, q[0] + v, q[1], q[2], cp[q[3]]); }); }
    c.restore(); void longe;
  }
  function mata(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H * 0.75), y0 = tela(0, 0).y; g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (T.noite) { for (let i = 0; i < 46; i++) { const a = 0.45 + 0.4 * Math.sin(t * 1.5 + i); c.globalAlpha = a; K.circ(c, acaso(i) * W, acaso(i + 90) * H * 0.42, 1 + acaso(i + 40) * 1.3, '#ffe27a'); } c.globalAlpha = 1; c.fillStyle = '#fdf3c8'; c.beginPath(); c.arc(W * 0.74, H * 0.17, 27, 0.532, 4.649); c.arc(W * 0.74 + 13, H * 0.17 - 8, 24, 4.05, 1.127, true); c.fill(); } else K.circ(c, W * 0.76, H * 0.17, 28, '#fff2b0');
    const RR = G.real, liso = T.noite && RR && RR.real && !RR.painel; if (liso) RR.painel = true;
    [[0.1, 150, 0], [0.24, 108, 1], [0.42, 70, 2]].forEach(function (q, n) { const dx = cam.x * z * q[0]; c.fillStyle = T.mata[q[2]]; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 22; x += 22) { const u = (x + dx) / (150 + n * 20); c.lineTo(x, y0 - (q[1] + Math.sin(u) * 22 + Math.sin(u * 2.7 + n) * 12 + Math.abs(Math.sin(u * 5.3 + n * 2)) * 16) * z); } c.lineTo(W, H); c.fill(); }); if (liso) RR.painel = false;
    const dx = cam.x * 0.6, i0 = Math.floor((dx - W * 0.5 / z) / 175) - 1, n = Math.ceil(W / z / 175) + 3; c.globalAlpha = 0.72; for (let i = i0; i < i0 + n; i++) { const x = i * 175 + acaso(i) * 70; arvore(c, W * 0.42 + (x - dx) * z, y0 - 14 * z, z * (0.72 + acaso(i + 5) * 0.3), i, true); } c.globalAlpha = 1;
  }
  function solo(c, W, H, t) {
    const y = tela(0, 0).y, g = c.createLinearGradient(0, y - 20 * z, 0, H); g.addColorStop(0, T.chao[0]); g.addColorStop(0.25, T.chao[1]); g.addColorStop(1, T.chao[2]); c.fillStyle = g; c.fillRect(0, y - 16 * z, W, H - y + 16 * z);
    const x0 = cam.x - G.W * 0.45 / z, x1 = cam.x + G.W * 0.62 / z; for (let i = Math.floor(x0 / 62); i < x1 / 62; i++) { const a = acaso(i), o = tela(i * 62 + a * 40, -8 - a * 46); if (i * 62 > -500 && i * 62 < 620 && a > 0.3) continue; c.strokeStyle = a > 0.5 ? T.chao[0] : T.chao[1]; c.lineWidth = 3 * z; c.lineCap = 'round'; c.beginPath(); for (let j = -1; j < 2; j++) { c.moveTo(o.x + j * 4 * z, o.y); c.lineTo(o.x + (j * 9 + Math.sin(t + i) * 2) * z, o.y - (13 + a * 9) * z); } c.stroke(); if (a > 0.82) K.circ(c, o.x + 12 * z, o.y - 12 * z, 4 * z, K.CONF[i & 3]); }
    // o caminho de terra da aldeia
    const a = tela(-900, 0).x, b = tela(FIM + 60, 0).x; if (b > 0) { c.fillStyle = 'rgba(196,158,104,.75)'; c.beginPath(); c.ellipse((a + b) / 2, y + 10 * z, (b - a) / 2, 20 * z, 0, 0, TAU); c.fill(); }
  }
  function cabana(c, x, s, i, t) {
    const o = tela(x, 0); c.save(); c.translate(o.x, o.y - 6 * z); c.scale(z * s, z * s); const g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#e2bd86'); g.addColorStop(0.5, '#d1a468'); g.addColorStop(1, '#9a7040'); c.fillStyle = g; c.fillRect(-88, -96, 176, 98); c.strokeStyle = 'rgba(94,60,28,.5)'; c.lineWidth = 3; for (let j = -80; j < 90; j += 16) { c.beginPath(); c.moveTo(j, -96); c.lineTo(j, 2); c.stroke(); }
    c.fillStyle = '#4a2f1a'; K.rr(c, -24, -72, 48, 76, 22); c.fill(); c.fillStyle = K.CONF[i % 5]; c.fillRect(-24, -40, 48, 5); c.fillStyle = T.noite ? '#ffd76a' : '#5e3d22'; K.rr(c, 42, -70, 28, 26, 6); c.fill(); c.strokeStyle = '#7a5230'; c.lineWidth = 4; c.stroke();
    const h = c.createLinearGradient(-110, 0, 120, 0); h.addColorStop(0, '#e9c35c'); h.addColorStop(0.5, '#cf9f3c'); h.addColorStop(1, '#8f6622'); c.fillStyle = h; c.beginPath(); c.moveTo(-124, -84); c.quadraticCurveTo(-50, -150, -6, -206); c.lineTo(6, -206); c.quadraticCurveTo(50, -150, 124, -84); c.quadraticCurveTo(0, -66, -124, -84); c.fill(); c.strokeStyle = 'rgba(90,60,20,.45)'; c.lineWidth = 2; for (let j = -5; j < 6; j++) { c.beginPath(); c.moveTo(j * 1.2, -200); c.quadraticCurveTo(j * 9, -140, j * 21, -80 + Math.abs(j) * -1.2); c.stroke(); } c.fillStyle = '#7a5230'; c.fillRect(-9, -212, 18, 9); c.restore(); void t;
  }
  function aldeia(c, t) {
    if (!vis(-100, 1000)) return; [[-640, 0.95], [-330, 1.12], [250, 1.02], [500, 0.86]].forEach(function (q, i) { if (vis(q[0], 180)) cabana(c, q[0], q[1], i, t); });
    // a pedra dos répteis
    let o = tela(-60, 0); c.save(); c.translate(o.x, o.y); c.scale(z, z); K.poli(c, [[-52, 6], [-44, -78], [-20, -128], [14, -134], [42, -92], [54, 6]], '#8d9a94', '#5d6863', 3); K.poli(c, [[-36, -72], [-16, -118], [10, -124], [-8, -60]], '#b4c0ba'); c.shadowColor = '#59ffa8'; c.shadowBlur = 10 + 6 * Math.sin(t * 3); c.strokeStyle = '#59ffa8'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, -28); c.bezierCurveTo(28, -34, -34, -62, 6, -70); c.bezierCurveTo(28, -74, 18, -96, 2, -92); c.stroke(); c.restore();
    // fogueira
    o = tela(110, 0); c.save(); c.translate(o.x, o.y); c.scale(z, z); c.strokeStyle = '#6b4526'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-24, 2); c.lineTo(20, -9); c.moveTo(24, 2); c.lineTo(-20, -9); c.stroke(); [['#ff7a1a', 17, 48], ['#ffb52e', 11, 33], ['#fff0a0', 6, 19]].forEach(function (q, i) { const w = Math.sin(t * 11 + i) * 4; c.fillStyle = q[0]; c.beginPath(); c.moveTo(-q[1], -6); c.quadraticCurveTo(-q[1], -q[2] * 0.6, w, -q[2] - 6); c.quadraticCurveTo(q[1], -q[2] * 0.6, q[1], -6); c.fill(); }); c.restore();
    amigos.forEach(function (a) { if (!vis(a.x, 200)) return; const q = tela(a.x, 14), u = Math.max(0, Math.sin(t * 5 + a.r)) * (fase === 'festa' ? 16 : 0); c.save(); c.translate(q.x, q.y - u * z); c.scale(z * a.s * a.f, z * a.s); G.bicho(c, a.q, { t: t + a.r, f: 0, k: 0, feliz: true, come: Math.max(0, Math.sin(t * 0.4 + a.r)) * 0.7 }); c.restore(); });
    const w = Math.sin(t * 5); o = tela(p.dorme > 0 ? 140 : 180, 0); if (vis(180, 100)) { c.save(); c.translate(o.x, o.y + 6 * z); c.scale(z, z); G.humano(c, p.dorme > 0 ? { incl: 0.35, bA: 0.6 + w * 0.12, eA: 0.2, bB: 0.8, eB: 0.2, pa: -0.2, da: 0.4, pb: 0.1, db: 0.4, t: t } : { bA: -0.9 + w * 0.3, eA: 0.2, bB: 1.5, eB: 0.2, pa: 0, da: 0, pb: 0, db: 0, t: t }, CLOTE); c.restore(); }
    if (fase === 'escolhe' && !vistas.jogou) { o = tela(-128, 0); c.save(); c.translate(o.x, o.y + 6 * z); c.scale(z, z); G.humano(c, { bA: -0.1, eA: 0, bB: 1.4, eB: 0.2, pa: 0, da: 0, pb: 0, db: 0, t: t }, ISAAC); c.restore(); }
  }
  function animal(c, e, t) {
    if (e.m === 'foi' || !vis(e.x, 300)) return; const o = tela(e.x, e.y), av = e.m === 'avisa'; c.save(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(o.x, tela(0, 0).y + 2 * z, e.l * z * 0.95, 8 * z, 0, 0, TAU); c.fill(); c.translate(o.x + (av ? Math.sin(t * 50) * 2.5 * z : 0), o.y); c.scale(z * e.s * e.f, z * e.s); if (e.m === 'ataca' && e.y > 0) c.rotate(-0.14 * Math.sign(e.vy)); if (e.pisca > 0) c.globalAlpha = 0.55;
    G.bicho(c, e.q, { t: t + e.rumo, f: e.fase, k: e.k, tonto: e.m === 'tonto' || e.m === 'cansa' || e.atur > 0 ? 1 : 0, alerta: av ? 1 : 0, come: e.m === 'pasta' ? clamp(Math.sin(t * 0.5 + e.rumo) * 1.4, 0, 1) : 0, feliz: e.m === 'amigo' }); c.restore();
    const ty = o.y - e.a * 1.24 * z - 12; if (av) K.letra(c, '!', o.x, ty - 24 * z, 46 * z * (1 + 0.15 * Math.sin(t * 20)), '#ff3b30'); else if (e.m === 'cansa' || e.atur > 0 || e.m === 'tonto') for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; K.emoji(c, '⭐', o.x + e.f * e.l * 0.7 * z + Math.cos(a) * 24 * z, ty + Math.sin(a) * 7 * z, 15 * z); } else if (e.m === 'amigo') K.emoji(c, '❤️', o.x, ty - 6 * z, 24 * z);
    if (e.hp > 0 && !e.chefe && (e.hp < e.max || e.m !== 'pasta')) { const w = 74 * z; K.caixa(c, o.x - w / 2, ty + 5, w, 8 * z + 3, 5, 'rgba(20,24,40,.8)'); K.caixa(c, o.x - w / 2 + 2, ty + 7, Math.max(3, (w - 4) * e.hp / e.max), 8 * z - 1, 3, e.m === 'cansa' ? '#ffd23f' : '#ff5a5f'); }
  }
  function nos(c, t) {
    const o = tela(p.x, p.y), i = G.reptil.info(D.rep), correr = clamp(Math.abs(p.vx) / 330, 0, 1); if (p.salvo > 0 && !p.usa && p.dorme <= 0 && Math.sin(t * 34) > 0.35) return;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(o.x, tela(0, 0).y + 2 * z, i.C * 1.5 * z, 7 * z, 0, 0, TAU); c.fill(); if (p.aura > 0 || p.usa) { const g = c.createRadialGradient(o.x, o.y - 36 * z, 6, o.x, o.y - 36 * z, 120 * z); g.addColorStop(0, 'rgba(120,255,190,' + 0.55 * Math.min(1, p.usa ? 1 : p.aura) + ')'); g.addColorStop(1, 'rgba(120,255,190,0)'); c.fillStyle = g; c.fillRect(o.x - 130 * z, o.y - 160 * z, 260 * z, 250 * z); }
    if (p.usa === 'raposa' || p.usa === 'tigre') for (let j = 1; j < 4; j++) { c.save(); c.globalAlpha = 0.2; c.translate(o.x - p.f * j * 34 * z, o.y); c.scale(z * p.f, z); G.reptil(c, D.rep, { t: t, f: p.fase, k: correr }); c.restore(); }
    c.save(); c.translate(o.x, o.y); c.scale(z * p.f, z); if (!p.chao) c.rotate(clamp(-p.vy / 2600, -0.3, 0.3)); G.reptil(c, D.rep, { t: t, f: p.fase, k: p.chao ? correr : 0, at: p.at, ar: !p.chao, some: p.some, dorme: p.dorme > 0, poder: p.usa, gola: p.usa === 'leao' ? 1 : 0, boca: p.usa === 'leao' || p.usa === 'elefante' || p.usa === 'lobo' ? 1 : 0, arma: p.arma && p.dorme <= 0 ? p.mira : undefined, tiro: p.tiro, alto: p.y }); c.restore();
    if (p.usa === 'tigre') { c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let j = -1; j < 2; j++) { c.lineWidth = 6 * z; c.globalAlpha = 0.85; c.beginPath(); c.arc(o.x + p.f * 60 * z, o.y - (44 + j * 18) * z, 62 * z, p.f > 0 ? -0.8 : Math.PI - 0.8, p.f > 0 ? 0.8 : Math.PI + 0.8); c.stroke(); } c.globalAlpha = 1; } if (p.dorme > 0) K.letra(c, '💤', o.x, o.y - (90 + Math.sin(t * 3) * 6) * z, 34 * z);
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), deit = W > H; z = deit ? clamp(H / 470, 0.62, 1.8) : clamp(W / 590, 0.56, 1.6); if (G.real) G.real.segue(cam.x * z, cam.y * z);
    mata(c, W, H, t); c.save(); if (abana > 0) c.translate(rnd(-7, 7) * abana * 2, rnd(-7, 7) * abana * 2); solo(c, W, H, t);
    for (let i = Math.floor((cam.x - W * 0.6 / z) / 265); i < (cam.x + W * 0.8 / z) / 265; i++) { const x = i * 265 + acaso(i + 9) * 110; if (x > -860 && x < FIM + 90) continue; const o = tela(x, 6); arvore(c, o.x, o.y, z * (0.95 + acaso(i) * 0.3), i); }
    aldeia(c, t); plats.forEach(function (q) { if (!vis(q.x, 160)) return; const o = tela(q.x, q.y); c.save(); c.translate(o.x, o.y); c.scale(z, z); c.fillStyle = '#5a3c22'; c.fillRect(-q.l * 0.72, 10, 11, q.y + 4); c.fillRect(q.l * 0.72 - 11, 10, 11, q.y + 4); K.caixa(c, -q.l, 0, q.l * 2, 24, 12, '#8a5d36', '#54371f', 2.5); c.fillStyle = 'rgba(60,36,16,.4)'; c.fillRect(-q.l + 12, 9, q.l * 1.5, 2.5); c.fillRect(-q.l + 34, 15, q.l * 1.2, 2.5); K.circ(c, q.l - 8, 12, 11, '#d9ae74', '#54371f', 2); K.circ(c, q.l - 8, 12, 5, '#b58850'); c.fillStyle = T.chao[0]; K.rr(c, -q.l + 5, -5, q.l * 1.55, 9, 5); c.fill(); c.restore(); });
    frutas.forEach(function (f) { if (vis(f.x, 60)) { const o = tela(f.x, f.y + Math.sin(t * 3 + f.r) * 5); K.emoji(c, '🍎', o.x, o.y, 32 * z); } });
    es.forEach(function (e) { animal(c, e, t); }); ajuda.forEach(function (a) { const o = tela(a.x, 0); c.save(); c.globalAlpha = Math.min(0.92, a.t); c.translate(o.x, o.y); c.scale(z * ES * a.f, z * ES); G.bicho(c, 'lobo', { t: t, f: a.fase, k: a.k, feliz: true }); c.restore(); K.emoji(c, '💚', o.x, o.y - 92 * z, 17 * z); });
    ondas.forEach(function (q) { const o = tela(q.x, 0), h = 46 * q.d * (1 - q.t * 0.5) * z; c.fillStyle = 'rgba(232,206,150,.92)'; c.beginPath(); c.moveTo(o.x - 40 * z, o.y + 4); c.quadraticCurveTo(o.x - 8 * z, o.y - h * 0.4, o.x + q.f * 8 * z, o.y - h); c.quadraticCurveTo(o.x + 14 * z, o.y - h * 0.3, o.x + 40 * z, o.y + 4); c.fill(); });
    nos(c, t); balas.forEach(function (q) { if (q.t < 0.19) return; const o = tela(q.x, q.y), a = Math.atan2(-q.vy, q.vx); if (G.real && G.real.brilha) G.real.brilha(c, o.x, o.y, 26 * z, '#59ffa8', 1.6); c.save(); c.translate(o.x, o.y); c.rotate(a); c.fillStyle = 'rgba(89,255,168,.4)'; c.beginPath(); c.ellipse(-12 * z, 0, 28 * z, 8 * z, 0, 0, TAU); c.fill(); K.circ(c, 0, 0, 7.5 * z, '#d9ffe9', '#36e28f', 2.5); c.restore(); });
    orbes.forEach(function (q) { const o = tela(q.x, q.y); K.circ(c, o.x, o.y, (30 + Math.sin(t * 9) * 4) * z, 'rgba(140,255,200,.42)'); K.circ(c, o.x, o.y, 22 * z, 'rgba(255,255,255,.8)', '#36e28f', 3); K.emoji(c, ANI[q.q].ic, o.x, o.y + 1, 27 * z); }); c.restore(); K.pinta(c);
    if (fase === 'escolhe') menu(c, W, H, t, sa, deit); else painel(c, W, H, t, sa, deit);
  };
  function menu(c, W, H, t, sa, deit) {
    c.fillStyle = 'rgba(12,22,20,' + (vistas.jogou ? 0.62 : 0.42) + ')'; c.fillRect(0, 0, W, H); const l = W - sa.l - sa.r, col = deit ? 4 : 2, lin = 8 / col, topo = sa.t + (deit ? clamp(H * 0.17, 54, 100) : 118), cw = Math.min(deit ? 250 : 230, (l - 24 - (deit ? 0 : 0)) / col), ch = Math.min(deit ? 200 : 170, (H - topo - sa.b - 12) / lin), x0 = sa.l + l / 2 - cw * col / 2;
    K.letra(c, 'QUE RÉPTIL QUERES SER?', sa.l + l / 2, deit ? topo * 0.55 + sa.t * 0.45 : topo - 34, deit ? 27 : 25, '#b9ffd9', l - (deit ? 290 : 20));
    IDS.forEach(function (id, i) {
      const x = x0 + (i % col) * cw + 5, y = topo + Math.floor(i / col) * ch + 5, w = cw - 10, h = ch - 10, q = id === D.rep, f = G.reptil.info(id), s = Math.min((w - 26) / f.larg, (h - 56) / (f.alt + 26)), R = REP[id]; K.zona('r-' + id, x, y, w, h); K.caixa(c, x, y, w, h, 16, q ? 'rgba(74,190,130,.92)' : 'rgba(240,250,240,.88)', q ? '#ffe566' : '#fff', q ? 4 : 2);
      c.save(); c.translate(x + w / 2 - f.meio * s, y + h - 41); c.scale(s, s); G.reptil(c, id, { t: t + i, f: t * 4, k: q ? 0.6 : 0, at: q ? clamp((t * 0.6) % 1.6 - 0.6, 0, 1) * (id === 'camaleao' || id === 'iguana' ? 0 : 1) : 0 }); c.restore(); K.letra(c, f.nome, x + w / 2, y + h - 27, 17, '#fff', w - 12); K.letra(c, R.jeito, x + w / 2, y + h - 10, 11, '#ffe9a8', w - 12);
    });
  }
  function painel(c, W, H, t, sa, deit) {
    const x = sa.l + 10, y = sa.t + 12, m = maxCor(), l = Math.min(238, W - 128), pc = Math.min(25, (l - 22) / m); K.caixa(c, x, y, l, p.arma ? 88 : 66, 16, 'rgba(15,23,42,.62)'); for (let i = 0; i < m; i++) { K.emoji(c, '🖤', x + 20 + i * pc, y + 20, 18); const v = clamp(p.cor - i, 0, 1); if (v > 0.05) { c.save(); c.beginPath(); c.rect(x + 8 + i * pc, y, 24 * v, 40); c.clip(); K.emoji(c, '❤️', x + 20 + i * pc, y + 20, 18); c.restore(); } }
    const barra = function (ic, yy, v, cor) { K.emoji(c, ic, x + 21, yy + 8, 17); K.caixa(c, x + 38, yy, l - 52, 16, 8, '#1e293b', '#fff', 2); if (v > 3) K.caixa(c, x + 40, yy + 2, Math.max(10, (l - 56) * v / 100), 12, 6, cor); }; barra('💪', y + 39, p.energia, p.energia >= 40 ? '#59ffa8' : '#4c8f78'); if (p.arma) barra('🔥', y + 62, p.calor, p.quente ? (Math.sin(t * 16) > 0 ? '#ff3b30' : '#ffb52e') : '#ff9f1c');
    // quantos animais faltam
    const vivos = es.filter(function (e) { return e.hp > 0 && !e.chefe; }), yf = y + (p.arma ? 96 : 74); if (vivos.length) { K.caixa(c, x, yf, 84, 32, 14, 'rgba(15,23,42,.62)'); K.emoji(c, '🐾', x + 21, yf + 17, 19); K.letra(c, '' + vivos.length, x + 54, yf + 17, 20, '#fff', 40); }
    if (chefe && chefe.hp > 0) { const w = Math.min(W - 40, deit ? 330 : 300), bx = W / 2 - w / 2, by = deit ? sa.t + 34 : yf + 98; K.letra(c, ANI[chefe.q].nome.toUpperCase() + ' GIGANTE', W / 2, by - 14, 15, '#fff', w); K.caixa(c, bx, by, w, 18, 9, '#1e293b', '#fff', 2); K.caixa(c, bx + 2, by + 2, Math.max(8, (w - 4) * chefe.hp / chefe.max), 14, 7, chefe.m === 'cansa' ? '#ffd23f' : '#ff5a5f'); }
    // seta para o animal mais perto
    let perto = null, d = 1e9; es.forEach(function (e) { const v = Math.abs(e.x - p.x); if (e.hp > 0 && v < d) { d = v; perto = e; } }); if (perto && !vis(perto.x, -20) && fase === 'luta') { const dir = perto.x > p.x, ax = dir ? W - sa.r - 34 : sa.l + 34, ay = H * 0.42 + Math.sin(t * 6) * 4; K.caixa(c, ax - 27, ay - 18, 54, 36, 14, 'rgba(190,40,40,.75)', '#fff', 2); K.emoji(c, ANI[perto.q].ic, ax + (dir ? -10 : 10), ay + 1, 22); K.letra(c, dir ? '▶' : '◀', ax + (dir ? 14 : -14), ay, 15); }
    if (fase === 'festa') { const w = Math.min(440, W - 40), yy = H * 0.26; K.caixa(c, W / 2 - w / 2, yy, w, 106, 18, 'rgba(15,23,42,.74)', '#59ffa8', 3); K.letra(c, 'Tens ' + nPod() + ' de ' + BIS.length + ' poderes!', W / 2, yy + 26, 22, '#b9ffd9', w - 24); BIS.forEach(function (q, i) { const xx = W / 2 + (i - 3.5) * w / 8.6; K.emoji(c, D.pod[q] ? ANI[q].ic : '❔', xx, yy + 64, 30); if (D.pod[q]) K.letra(c, '★'.repeat(nivel(q)), xx, yy + 91, 13, '#ffd23f'); }); if (ft > 2.6) K.botao(c, 'segue', W / 2, H * 0.74, 48, '▶️', { brilha: true, cor: '#95d5b2', nome: 'OUTRO BOSQUE' }); return; }
    if (p.dorme > 0) return; const r = deit ? clamp(H * 0.17, 46, 78) : clamp(W * 0.15, 48, 80), cy = H - sa.b - r - 20, rb = r * 0.74, bx = W - sa.r - rb - 14; K.stick(c, 'volante', sa.l + r + 18, cy, r, '#3f9d6f'); const al = alvo(REP[D.rep].al * 0.62 + 70);
    K.botao(c, 'ataca', bx, cy + rb * 0.2, rb, p.arma ? '💥' : D.rep === 'iguana' ? '🌀' : D.rep === 'camaleao' ? '👅' : '🦷', { cor: p.arma ? '#ffb27a' : '#ff8fa6', brilha: !!al && !p.quente, apagado: p.arma && p.quente, nome: p.arma ? 'DISPARAR' : 'ATACAR' }); K.botao(c, 'salta', bx - rb * 2.2, cy + rb * 0.28, rb * 0.92, '⬆️', { cor: '#90e0ef', nome: 'SALTAR' });
    K.botao(c, 'arma', bx, cy - rb * 1.95, rb * 0.8, '🔫', { cor: p.arma ? '#ffe566' : 'rgba(255,255,255,.82)', borda: p.arma ? '#ff7a1a' : '#fff', nome: p.arma ? 'GUARDAR' : 'PISTOLA' });
    if (D.usa) { K.botao(c, 'poder', bx - rb * 1.98, cy - rb * 1.72, rb * 0.86, ANI[D.usa].ic, { cor: '#8df5bd', brilha: p.energia >= 40 && !p.usa, apagado: p.energia < 40, nome: ANI[D.usa].poder }); if (nPod() > 1) K.botao(c, 'muda', bx - rb * 3.55, cy - rb * 1.6, rb * 0.5, '🔁', { nome: 'MUDAR' }); }
    K.botao(c, 'troca', sa.l + 38, deit ? yf + (vivos.length ? 66 : 32) : yf + (vivos.length ? 68 : 34), 26, '🦎', { cor: '#b9ffd9', nome: 'TROCAR' });
  }
  S.api = function () { return { fase: fase, D: D, p: p, es: es, T: T, chefe: chefe, REP: REP, ANI: ANI, amigos: amigos, ondas: ondas, escolhe: escolhe, terra: function (n) { D.n = n; nova(); }, max: maxCor() }; };
  G.scenes.repteis = S;
})();
