/* O RELÂMPAGO VERDE (ditado do Isaac por voz, 2026-12-24): "temos que correr contra eles", "um raio vermelho... e no
   peito um raio verde", "quando ele corre, sai o raio vermelho", "contra os maus dois ninjas, que têm pistolas e nós
   derrotamos a correr muito rápido". O herói é nosso: fato verde, "uma máscara toda e uns óculos verdes"
   (a tapar a cara toda, com risca clara ao meio).
   - A rua dá a volta e nunca acaba: quanto mais se corre, mais depressa se vai. Acima da marca sai o RAIO VERMELHO
     e só assim se derruba um ninja. Devagar, ele empurra-nos.
   - "Tem uma pistola de raio laser": o laser AZUL vem alto (deslizar ou saltar), o LARANJA vem baixo (saltar).
     Antes de disparar, o ninja aponta e vê-se a linha. O laser só cansa, não magoa.
   - "O ninja se separa por ninjas... ele se junta e é o mesmo, mas muitos deles": o ninja roxo e os dois irmãos,
     quando apanham, separam-se em cópias iguais. É preciso apanhá-las todas; se demorar, juntam-se outra vez.
   - O do escudo apanha-se pelas costas, a cair-lhe em cima, ou com o Super Raio.
   - ⚡ SUPER RAIO: o mundo fica devagar, as bolas apanham-se com a mão e as caixas e os escudos já não travam.
   - No fim de cada terra vêm OS DOIS NINJAS: é preciso cansar os dois quase ao mesmo tempo, senão o outro levanta-se.
   - "Conseguimos saltar para o teto e entrar por algumas casas": SALTA duas vezes chega aos telhados (há ⚡ e 💚 lá em
     cima); nas casas com a porta acesa entra-se, quem lá mora dá uma ajuda, e o elevador vai dar ao telhado.
   - "Se atacarmos ninjas, conseguimos transformar-nos em esses ninjas": cada ninja derrotado passa a ser uma forma nossa
     (🔄 TROCAR), com o poder dele no lugar do Super Raio. O nosso leva sempre a faixa e o raio verdes, para se distinguir.
   - "Conseguimos separar-nos quando nós quisermos": 👥 SEPARAR / ⚡ JUNTAR em qualquer altura e com qualquer forma.
   - Ninguém se magoa: os ninjas dão uma cambalhota, tiram o capuz e ficam amigos, deitados na rua a descansar e a acenar. Sem energia, o Zé traz uma
     sandes e a vaga recomeça. Cada terra é mais difícil. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, HP = Math.PI / 2, GUARDA = 'isaac-relampago', L = 4200;
  const K = G.kit('relampago', { salta: 'jump', desliza: 'down', super: 'fire', porta: 'horn', troca: 'chama', separa: 'campo' }, { salta: 0, desliza: 1, super: 2, porta: 3, troca: 4, separa: 5 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const RAIO = 430, VM = 800, VSUPER = 1180, SALTO = 780, GR = 2050;
  const TERRAS = [
    { nome: '🌃 A CIDADE À NOITE', ceu: ['#101a44', '#5b4a8f'], longe: '#262c5e', casas: ['#3d4a7a', '#54406f', '#2f5570', '#5d4b52'], luz: '#ffd97a', chao: ['#4a5068', '#262a3a'], risca: '#ffe08a' },
    { nome: '⚓ O PORTO', ceu: ['#f08a4b', '#ffe3b3'], longe: '#b9796a', casas: ['#a8483d', '#2f6f8f', '#c98a3a', '#4f7a5a'], luz: '#fff1c4', chao: ['#8b7a68', '#4d4238'], risca: '#fff' },
    { nome: '🏮 O MERCADO', ceu: ['#4aa3ea', '#d9f3ff'], longe: '#8fb8cf', casas: ['#d9a066', '#c96f5b', '#7fa67a', '#d8c07a'], luz: '#6d8ea8', chao: ['#a08a72', '#5f5040'], risca: '#fff6d8' },
    { nome: '❄️ A CIDADE DA NEVE', ceu: ['#7fa3c9', '#eef6ff'], longe: '#b7c9de', casas: ['#7a8fb0', '#94799f', '#5f8a94', '#a88a80'], luz: '#ffe9a8', chao: ['#e6eef7', '#93a7bf'], risca: '#9db4cf', neve: true },
    { nome: '🌋 A RUA DO VULCÃO', ceu: ['#3a1220', '#d9532c'], longe: '#5a1f28', casas: ['#4d3440', '#5e3a34', '#3d3a4d', '#6a4638'], luz: '#ffb04a', chao: ['#5a4544', '#2a1d20'], risca: '#ff9a4a' }
  ];
  const FATO = { alt: 138, forte: 0.62, pele: '#e8b48c', camisola: '#1f9d55', manga: 'comprida', calca: '#157a42', sapato: '#f4f7f5', bota: '#f4f7f5', luva: '#f4f7f5', cabelo: '#4a2f1b', corte: null, mascara: '#157a42', peito: peitoRaio, cabeca: oculos };
  const COR = { normal: '#2b2f3f', salta: '#5a2f7a', escudo: '#7a2f34', rapido: '#1f5a66', multi: '#4b2a8a', irmaoA: '#17181f', irmaoB: '#e9ecf2' };
  // as formas de ninja: o poder fica no botão do Super Raio e volta a encher ao fim de cd segundos
  const FORMAS = {
    normal: { nome: 'NINJA PRETO', ic: '🔫', poder: 'LASER', cd: 1.1, cor: '#4a5170', fala: 'Sou o ninja preto! Tenho uma pistola de laser verde!' },
    salta: { nome: 'NINJA SALTADOR', ic: '🦘', poder: 'MEGA SALTO', cd: 1.6, cor: '#8a4fc0', fala: 'Sou o ninja saltador! Salto até aos telhados e caio em cima deles!' },
    escudo: { nome: 'NINJA DO ESCUDO', ic: '🛡️', poder: 'INVESTIDA', cd: 2.6, cor: '#c9962a', fala: 'Sou o ninja do escudo! O meu escudo devolve os lasers!' },
    rapido: { nome: 'NINJA VELOZ', ic: '💨', poder: 'TURBO', cd: 3.4, cor: '#2a8fa3', fala: 'Sou o ninja veloz! Tenho turbo!' },
    multi: { nome: 'NINJA MUITOS', ic: '👥', poder: 'SOMOS 9', cd: 10, cor: '#6a45c9', fala: 'Sou o ninja que se separa! Agora somos muitos!' },
    irmaoA: { nome: 'IRMÃO PRETO', ic: '🔱', poder: '3 LASERS', cd: 1.8, cor: '#e0a100', fala: 'Sou o irmão preto! Disparo três lasers!' },
    irmaoB: { nome: 'IRMÃO BRANCO', ic: '🌀', poder: 'DOIS LADOS', cd: 1.8, cor: '#d1495b', fala: 'Sou o irmão branco! Disparo para os dois lados!' }
  };
  let meus = [];
  let D, fase, ft, tempo, p, nin, bolas, caixas, toldos, casas, vaga, cam, hist, combo, comboT, levou, ze, abana, T, vista, lento, chefe, prendas, sala, vidas, caidos;

  function peitoRaio(c) { c.save(); c.translate(3, -98); c.scale(1.05, 1.05); c.fillStyle = '#b8ff5a'; c.strokeStyle = '#0c5a2d'; c.lineWidth = 1; c.beginPath(); c.moveTo(4, -9); c.lineTo(-4, 2); c.lineTo(1, 2); c.lineTo(-3, 11); c.lineTo(7, -1); c.lineTo(2, -1); c.lineTo(6, -9); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  // a máscara tapa a cabeça toda; por cima, uns óculos verdes grandes de corredor
  function oculos(c) {
    const g = c.createLinearGradient(4, -14, -8, 12); g.addColorStop(0, '#2fb86a'); g.addColorStop(0.5, '#1a8a4b'); g.addColorStop(1, '#0c5a2d'); c.fillStyle = g; c.beginPath(); c.moveTo(-9.8, -1); c.bezierCurveTo(-11, -13.4, 8.4, -15, 9.8, -3.4); c.quadraticCurveTo(11.6, 1, 10, 4); c.bezierCurveTo(9.6, 9, 7.6, 11.8, 4, 12.2); c.bezierCurveTo(-1, 12.4, -5, 9, -6.2, 5); c.bezierCurveTo(-8.4, 4.4, -9.6, 2.4, -9.8, -1); c.fill();
    c.strokeStyle = '#d9ffe6'; c.lineWidth = 2; c.beginPath(); c.moveTo(7, -9.4); c.bezierCurveTo(2, -14.6, -7, -13, -9.4, -4); c.stroke();
    c.strokeStyle = '#0a3f20'; c.lineWidth = 3; c.beginPath(); c.moveTo(-9.6, -1.6); c.lineTo(0, -2); c.stroke(); c.lineWidth = 0.9; c.beginPath(); c.moveTo(5, 7.4); c.quadraticCurveTo(7.4, 8.4, 9, 7); c.stroke();
    c.fillStyle = '#0a3f20'; K.rr(c, -1.6, -6.8, 13.6, 9.6, 4.4); c.fill(); const v = c.createLinearGradient(0, -6, 6, 3); v.addColorStop(0, '#f0ffd0'); v.addColorStop(0.4, '#a4ff4a'); v.addColorStop(1, '#3fc02a'); c.fillStyle = v; K.rr(c, -0.2, -5.4, 10.8, 6.8, 3.2); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(2.6, -3.6, 1.9, 0.9, -0.4, 0, TAU); c.fill();
  }
  function rel(x) { return ((x - p.x + L / 2) % L + L) % L - L / 2; }
  function mete(x) { return ((x % L) + L) % L; }

  /* ---------------- a terra e as vagas ---------------- */
  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), amigos: g.amigos || 0, formas: (Array.isArray(g.formas) ? g.formas : []).filter(function (k) { return FORMAS[k]; }), forma: null }; if (D.formas.indexOf(g.forma) >= 0) D.forma = g.forma; K.reset(); tempo = 0; nova(); K.diz('Relâmpago Verde! Corre muito depressa, para derrotar os ninjas!', true); };
  S.exit = function () { K.guarda(GUARDA, D); };
  function nova() {
    const n = D.n; T = TERRAS[(n - 1) % TERRAS.length]; casas = []; caixas = []; toldos = []; vaga = 0; levou = 0; cam = null; hist = []; nin = []; caidos = []; K.parts = [];
    for (let x = 0; x < L; x += 300) casas.push({ x: x + 150, im: null, cor: K.esc(T.casas), h: rnd(250, 430), s: Math.floor(rnd(0, 1e6)) });
    casas.forEach(function (q, i) { q.w = 300; q.topo = q.h + 24; if (i % 3 === 1) { q.porta = true; q.tipo = (Math.floor(i / 3) + n) % 4; q.deu = false; } }); prendas = casas.filter(function (q, i) { return i % 2 === 0; }).map(function (q, i) { return { x: q.x + rnd(-80, 80), y: -q.topo - 44, t: i % 3 === 2 ? '💚' : '⚡', ok: false }; }); sala = null; vidas = null;
    const nc = Math.min(8, 2 + n); for (let i = 0; i < nc; i++) caixas.push({ x: mete(500 + (i + rnd(0.2, 0.8)) * (L - 700) / nc), t: 0 });
    const nt = Math.min(4, 1 + (n >> 1)); for (let i = 0; i < nt; i++) toldos.push({ x: mete(900 + i * L / nt + rnd(-120, 120)), w: 250, h: 128, cor: K.esc(['#d1495b', '#edae49', '#00798c']) });
    caixas = caixas.filter(function (q) { return !toldos.some(function (o) { return Math.abs(o.x - q.x) < 210; }); });
    p = { x: 0, y: 0, v: 0, vy: 0, dir: 1, f: 0, en: 5, sup: 0.5, st: 0, chao: true, tonto: 0, inv: 0, des: 0, desR: 0, soco: 0, pc: 0, esc: 0, cl: 0, raj: 0, sep: !!(p && p.sep), cs: [0, 0, 0, 0, 0, 0, 0, 0], cy: [0, 0, 0, 0, 0, 0, 0, 0] }; meus = []; vista = { e: 700, d: 700 }; lento = 1; combo = 0; comboT = 0; abana = 0; ze = null; fase = 'joga'; ft = 0; faz();
  }
  // onde nascem: longe do herói e nunca em cima de uma caixa
  function lugar(a, b) { let x = 0; for (let i = 0; i < 30; i++) { x = mete(p.x + rnd(a, b) * (Math.random() < 0.5 ? -1 : 1)); const y = x; if (!caixas.some(function (q) { return Math.abs(q.x - y) < 90; }) && !nin.some(function (q) { return Math.abs(q.x - y) < 150; })) break; } return x; }
  function ninja(t, x, o) { return Object.assign({ t: t, x: x, y: 0, vy: 0, dir: rel(x) > 0 ? -1 : 1, st: 'anda', c: rnd(0.8, 2.2), f: 0, alto: true, alvo: x, gira: 0, vx: 0, inv: 0, volta: 0 }, o || {}); }
  function faz() {
    // "quando os ninjas caem, ficam aí no chão": os derrotados ficam deitados na rua até a terra acabar
    const n = D.n; caidos = caidos.concat(nin.filter(function (e) { return e.st === 'amigo'; })).slice(-60); bolas = []; meus = []; nin = []; chefe = vaga === 3;
    if (chefe) {
      const vd = Math.min(3, 1 + Math.ceil(n / 3)), vs = vidas || [vd, vd]; nin.push(ninja('irmaoA', mete(p.x + 900), { vida: vs[0], vidaM: vd, irmao: true })); nin.push(ninja('irmaoB', mete(p.x - 900), { vida: vs[1], vidaM: vd, irmao: true, c: 2.6 }));
      K.banner('🥷🥷 OS DOIS NINJAS!', 2200); K.diz('Cuidado! Os dois ninjas! Tens de cansar os dois!', true); K.sfx('canhao'); return;
    }
    const q = Math.min(9, 3 + vaga + (n >> 1)); K.banner(vaga === 0 ? T.nome : '🥷 VAGA ' + (vaga + 1) + ' DE 3', 1900);
    for (let i = 0; i < q; i++) {
      let t = 'normal'; const r = Math.random(); if ((n > 1 || vaga === 2) && i % 3 === 1) t = 'salta'; else if (n > 1 && i % 3 === 2) t = r < 0.65 ? 'escudo' : 'normal'; else if (n > 3 && r < 0.4) t = 'rapido';
      if (i === 0 && (vaga > 0 || n > 1)) t = 'multi'; const e = ninja(t, lugar(620, L / 2 - 60)); if ((n > 2 || vaga > 0) && i === 1 && t !== 'escudo' && toldos.length) { const o = K.esc(toldos); if (Math.abs(rel(o.x)) > 420) { e.x = o.x; e.y = -o.h; e.cima = o; } } if (n > 1 && vaga === 2 && i === 2) { const o = K.esc(casas.filter(function (q) { return Math.abs(rel(q.x)) > 420; })); e.t = 'normal'; e.x = o.x; e.cima = { x: o.x, h: o.topo, w: 300 }; e.y = -o.topo; } nin.push(e);
    }
  }
  function vivos() { return nin.filter(function (e) { return e.irmao ? !e.amigo : e.st !== 'voa' && e.st !== 'amigo' && e.st !== 'fora'; }); }

  /* ---------------- o herói ---------------- */
  function rapido() { return Math.abs(p.v) >= RAIO; }
  function heroi(dt) {
    const e = K.eixo('mov'), sup = p.st > 0, vm = sup || p.esc > 0 ? VSUPER : D.forma === 'escudo' ? 660 : VM; poderes(dt); p.inv = Math.max(0, p.inv - dt); p.tonto = Math.max(0, p.tonto - dt); p.soco = Math.max(0, p.soco - dt); p.desR = Math.max(0, p.desR - dt);
    const quer = p.tonto > 0 ? 0 : Math.abs(e.x) > 0.2 ? Math.sign(e.x) : 0;
    if (quer) { p.dir = quer; const contra = p.v * quer < 0; p.v += quer * (contra ? 2700 : sup ? 1500 : 760) * dt; if (contra && Math.abs(p.v) > 260 && p.chao && Math.random() < dt * 40) po(p.x + p.dir * -20, 0); if (Math.abs(p.v) > vm) p.v = lerp(p.v, Math.sign(p.v) * vm, Math.min(1, dt * 5)); }
    else if (p.des <= 0) p.v -= Math.sign(p.v) * Math.min(Math.abs(p.v), (p.chao ? 950 : 200) * dt);
    // deslizar: passa por baixo das bolas azuis
    const baixo = K.segura('desliza') || e.y > 0.65; if (baixo && p.chao && p.des <= 0 && p.desR <= 0 && Math.abs(p.v) > 120 && p.tonto <= 0) { p.des = 0.62; K.sfx('whoosh'); } if (p.des > 0) { p.des -= dt; if (p.des <= 0 || !p.chao) { p.des = 0; p.desR = 0.22; } }
    p.buf = K.tocou('salta') ? 0.13 : Math.max(0, (p.buf || 0) - dt); p.coy = p.chao ? 0.09 : Math.max(0, (p.coy || 0) - dt);
    if (p.buf > 0 && p.coy > 0 && p.tonto <= 0) { p.vy = -SALTO; p.chao = false; p.buf = p.coy = 0; p.des = 0; p.duplo = false; K.sfx('hop'); }
    else if (!p.chao && p.coy <= 0 && !p.duplo && K.tocou('salta') && p.tonto <= 0) { p.duplo = true; p.buf = 0; p.vy = -1260; K.sfx('whoosh'); for (let i = 0; i < 10; i++) mundo(p.x + rnd(-20, 20), p.y, { vx: rnd(-120, 120), vy: rnd(40, 220), g: 200, d: 0.5, r: rnd(3, 6), cor: K.esc(['#ff2e3f', '#ff9a8a', '#b8ff5a']), q: true, va: 9 }); }
    if (!D.forma && K.tocou('super') && p.sup >= 1 && p.st <= 0) { p.sup = 0; p.st = 2.6; K.sfx('tada'); K.banner('⚡ SUPER RAIO!', 900); K.diz('Super raio!', true); abana = 0.4; } p.st = Math.max(0, p.st - dt);
    // as caixas travam quem não salta
    const nx = p.x + p.v * dt; for (const q of caixas) if (q.t <= 0) { const d = rel(q.x); if (Math.abs(d) < 46 && p.y > -44 && Math.sign(d) === Math.sign(p.v) && p.v) { if (sup) { q.t = 9; K.sfx('smash'); lasca(q.x); } else if (Math.abs(p.v) < 200) { p.v = 0; if (p.chao) { p.vy = -SALTO * 0.75; p.chao = false; K.sfx('hop'); } } else { p.v = -p.v * 0.35; p.tonto = 0.35; abana = 0.3; K.sfx('boing'); K.diz('Salta por cima das caixas!'); } } } else q.t -= dt;
    p.x += p.v * dt; if (nx !== p.x && p.tonto > 0.3) p.x += 0; p.f += Math.abs(p.v) * dt * 0.021;
    const y0 = p.y; p.vy += GR * dt; p.y += p.vy * dt; let piso = 0; const ca = p.pisa && p.alvo; if (p.vy >= 0) { for (const q of caixas) if (q.t <= 0 && Math.abs(rel(q.x)) < 42 && y0 <= -44) piso = Math.min(piso, -46); if (!baixo && !(ca && ca.y > -100)) for (const o of toldos) if (Math.abs(rel(o.x)) < o.w / 2 && y0 <= -o.h + 2) piso = Math.min(piso, -o.h); if (!baixo && !(ca && ca.y > -200)) for (const o of casas) if (Math.abs(rel(o.x)) <= 150 && y0 <= -o.topo + 2) piso = Math.min(piso, -o.topo); }
    if (p.vy >= 0 && p.y >= piso) { if (!p.chao && p.vy > 500) po(p.x, piso); p.y = piso; if (p.pisa) pisao(); p.vy = 0; p.chao = true; p.duplo = false; if (piso < -200 && !p.viu) { p.viu = true; K.banner('🏠 NO TELHADO!', 1000); K.diz('Estamos no telhado! Para descer, carrega para baixo!', true); } } else p.chao = false;
    for (const q of prendas) if (!q.ok && Math.abs(rel(mete(q.x))) < 40 && Math.abs(p.y - 50 - q.y) < 70) { q.ok = true; estrelas(q.x, q.y, 10); K.sfx('star'); if (q.t === '⚡') p.sup = Math.min(1, p.sup + 0.5); else p.en = Math.min(5, p.en + 1); }
    p.pt = p.chao && p.y > -4 && !rapido() ? casas.find(function (q) { return q.porta && Math.abs(rel(mete(q.x + 14))) < 62; }) : null; if (p.pt && K.tocou('porta')) entra(p.pt);
    if (rapido()) { const u = hist[hist.length - 1]; if (!u || Math.abs(u.x - p.x) > 22) hist.push({ x: p.x, y: p.y, t: 0, a: rnd(-1, 1), b: rnd(-1, 1), c: rnd(-1, 1) }); if (!p.raio) { p.raio = true; K.sfx('whoosh'); } if (Math.random() < dt * 30) K.parts.length < 200 && mundo(p.x - p.dir * 20, p.y - rnd(5, 90), { vx: -p.v * 0.2, vy: rnd(-90, 40), g: 300, d: 0.35, r: rnd(2, 4), cor: K.esc(['#ff2e3f', '#ff7a6b', '#ffd0c4']), q: true, va: 9 }); } else p.raio = false;
    for (let i = hist.length - 1; i >= 0; i--) { hist[i].t += dt; if (hist[i].t > 0.5) hist.splice(i, 1); }
  }
  /* ---------------- dentro das casas ---------------- */
  const GENTE = [
    { nome: 'A COZINHA DA AVÓ', par: '#f3d9a4', chao: '#b5794a', fala: 'Obrigada, Relâmpago Verde! Toma uma sopinha!', da: '🍲', e: { alt: 112, forte: 0.4, pele: '#e8b48c', camisola: '#a24b7a', manga: 'comprida', saia: '#5a3d6b', calca: '#d9b99a', sapato: '#3a2a2a', cabelo: '#dcdce2', corte: 'comprido', humor: 'feliz' } },
    { nome: 'O QUARTO DA MIA', par: '#bcd8f0', chao: '#a9825b', fala: 'Uau, és tu! Toma a minha pilha mágica!', da: '⚡', e: { alt: 88, cab: 1.35, forte: 0.3, pele: '#c98d62', camisola: '#ff9f43', manga: 'curta', calca: '#3a5a9a', sapato: '#d14b4b', cabelo: '#2b1a12', corte: 'comprido', humor: 'feliz' } },
    { nome: 'A OFICINA DO SENHOR RUI', par: '#cfd6c4', chao: '#8a8377', fala: 'Os teus ténis estão como novos! Força!', da: '👟', e: { alt: 134, forte: 0.9, pele: '#8a5a3c', camisola: '#3b6fb0', manga: 'curta', calca: '#3b4a63', sapato: '#2a2320', cabelo: '#17110e', corte: 'curto', humor: 'feliz' } },
    { nome: 'A SALA DO TOMÁS', par: '#e6c3c0', chao: '#9b6b46', fala: 'Os ninjas tinham-me tirado isto! É para ti!', da: '🎁', e: { alt: 96, cab: 1.3, forte: 0.3, pele: '#e8b48c', camisola: '#2a9d8f', manga: 'curta', calca: '#5b4636', sapato: '#f0f0f0', cabelo: '#c98a3a', corte: 'menino', humor: 'feliz' } }
  ];
  function entra(q) { sala = { q: q, x: 130, y: 0, vy: 0, dir: 1, f: 0, v: 0, t: 0, perto: null }; bolas = []; hist = []; p.v = 0; fase = 'casa'; ft = 0; K.sfx('pop'); K.banner('🚪 ' + GENTE[q.tipo].nome, 1600); K.diz(q.deu ? 'Olá outra vez!' : 'Olá! Entra, entra!', true); }
  function casaDentro(dt) {
    const a = sala, e = K.eixo('mov'); a.t += dt; a.v = lerp(a.v, Math.abs(e.x) > 0.2 ? Math.sign(e.x) * 380 : 0, Math.min(1, dt * 10)); if (Math.abs(e.x) > 0.2) a.dir = Math.sign(e.x); a.x = clamp(a.x + a.v * dt, 60, 940); a.f += Math.abs(a.v) * dt * 0.024;
    if (K.tocou('salta') && a.y === 0) { a.vy = -620; K.sfx('hop'); } a.vy += GR * dt; a.y = Math.min(0, a.y + a.vy * dt); if (a.y === 0) a.vy = 0;
    if (!a.q.deu && Math.abs(a.x - 520) < 60) { const g = GENTE[a.q.tipo]; a.q.deu = true; a.fala = 4; a.g = 0.001; K.sfx('tada'); K.diz(g.fala, true); if (g.da === '🍲') p.en = 5; else if (g.da === '⚡') p.sup = 1; else if (g.da === '👟') { p.en = Math.min(5, p.en + 2); p.sup = Math.min(1, p.sup + 0.5); } else { p.sup = 1; G.addStars(3); } }
    a.fala = Math.max(0, (a.fala || 0) - dt); if (a.g) a.g += dt; a.perto = a.x < 150 ? 'rua' : a.x > 830 ? 'telhado' : null;
    if (a.perto && a.t > 0.5 && K.tocou('porta')) { p.x += rel(mete(a.q.x + 14)); p.y = a.perto === 'rua' ? 0 : -a.q.topo; p.vy = 0; p.v = 0; p.chao = true; p.inv = 1.6; p.viu = true; fase = 'joga'; ft = 0; sala = null; K.sfx(p.y ? 'tada' : 'pop'); if (p.y) K.banner('🏠 NO TELHADO!', 1000); }
  }
  /* ---------------- transformar-nos nos ninjas ---------------- */
  function ganha(t) {
    if (!FORMAS[t]) return; p.ult = t; if (D.formas.indexOf(t) >= 0) return; D.formas.push(t); K.guarda(GUARDA, D); p.novo = 6; K.sfx('tada'); K.banner('🔄 JÁ PODES SER O ' + FORMAS[t].nome + '!', 2000); K.diz('Já te podes transformar nesse ninja! Carrega em trocar!', true);
  }
  function troca() {
    const i = Math.max(0, D.formas.indexOf(p.ult)), l = [null].concat(D.formas.slice(i), D.formas.slice(0, i)); D.forma = l[(l.indexOf(D.forma) + 1) % l.length]; p.pc = Math.max(p.pc, 0.3); p.novo = 0; p.esc = p.cl = p.raj = 0; p.pisa = false; K.sfx('magia');
    for (let k = 0; k < 14; k++) mundo(p.x + rnd(-26, 26), p.y - rnd(5, 125), { vx: rnd(-90, 90), vy: rnd(-120, 10), g: -20, d: 0.6, r: rnd(9, 20), cor: K.esc(['rgba(184,255,90,.6)', 'rgba(170,165,190,.6)']) });
    const q = FORMAS[D.forma]; K.banner(q ? '🥷 ' + q.nome : '⚡ RELÂMPAGO VERDE', 1100); K.diz(q ? q.fala : 'Relâmpago Verde!', true);
  }
  // "conseguimos separar-nos quando nós quisermos": 👥 liga e desliga em qualquer forma. As 4 cópias só derrubam com o raio
  // ligado (a correr); a que derruba desfaz-se em fumo e volta 9 segundos depois;
  // um laser também as desfaz. O Ninja Muitos chama 8 que não se gastam.
  const LADO = [-120, 120, -240, 240, -360, 360, -480, 480];
  function separa() {
    p.sep = !p.sep; if (p.sep) p.cs = p.cs.map(function (v) { return Math.min(v, 9); }); K.sfx(p.sep ? 'whoosh' : 'pop'); for (let i = 0; i < 4; i++) { p.cy[i] = p.y; if (p.cs[i] <= 0) fumo(p.x + LADO[i], p.y); }
    K.banner(p.sep ? '👥 SEPAREI-ME!' : '⚡ JUNTOS OUTRA VEZ!', 900); if (!p.sepD) { p.sepD = true; K.diz('Agora somos muitos! Corre, para as cópias derrubarem os ninjas!', true); }
  }
  function haCopia(i) { return p.cl > 0 || (i < 4 && p.sep && p.cs[i] <= 0); }
  function copias(dt) {
    const forte = p.cl > 0; for (let i = 0; i < 8; i++) {
      p.cs[i] = Math.max(0, p.cs[i] - dt); if (!haCopia(i)) { p.cy[i] = p.y; continue; } const x = mete(p.x + LADO[i]); let y = p.y;
      if (p.chao) { const q = p.y < -200 && casas.find(function (o) { return Math.abs(rel(o.x) - rel(x)) <= 150; }); y = q ? -q.topo : caixas.some(function (o) { return o.t <= 0 && Math.abs(rel(o.x) - rel(x)) < 60; }) ? -56 : 0; }
      p.cy[i] = lerp(p.cy[i], y, Math.min(1, dt * 14));
      if (!forte) { const b = bolas.findIndex(function (q) { return Math.abs(rel(mete(q.x)) - LADO[i]) < 24 && q.y > p.cy[i] - (p.des > 0 ? 54 : 128) && q.y < p.cy[i] + 4; }); if (b >= 0) { mancha(bolas[b]); bolas.splice(b, 1); p.cs[i] = 9; fumo(x, p.cy[i]); K.sfx('pop'); continue; } }
      if (!forte && !rapido()) continue;
      for (const e of nin.slice()) if (apanhavel(e) && Math.abs(e.y - p.cy[i]) < 90 && Math.abs(rel(e.x) - LADO[i]) < 40) { acerta(e, true); if (!forte) { p.cs[i] = 9; fumo(x, p.cy[i]); break; } }
    }
  }
  function apanhavel(e) { return !e.fim && e.inv <= 0 && ['voa', 'amigo', 'ko', 'fora', 'abre', 'fecha'].indexOf(e.st) < 0; }
  // o laser verde aponta sozinho ao ninja mais perto desse lado, mesmo que esteja num telhado
  function dispara(dir, dy) {
    const y = p.y - 86; let m = null, md = 900; for (const e of nin) if (apanhavel(e)) { const d = rel(e.x) * dir; if (d > 0 && d < md) { md = d; m = e; } } const v = 1150 + Math.max(0, p.v * dir);
    meus.push({ x: p.x + dir * 44, y: y, vx: dir * v, vy: (m ? (m.y - 66 - y) * v / Math.max(120, md) : 0) + (dy || 0), t: 0 }); K.sfx('pew');
  }
  function pisao() { p.pisa = false; p.alvo = null; abana = 0.5; K.sfx('smash'); for (let i = 0; i < 6; i++) po(p.x + rnd(-90, 90), p.y); for (const e of nin.slice()) if (apanhavel(e) && Math.abs(rel(e.x)) < 135 && Math.abs(e.y - p.y) < 90) acerta(e, true); }
  function poderes(dt) {
    p.pc = Math.max(0, p.pc - dt); p.novo = Math.max(0, (p.novo || 0) - dt); p.esc = Math.max(0, p.esc - dt); p.cl = Math.max(0, p.cl - dt); if (D.formas.length && K.tocou('troca')) troca();
    if (K.tocou('separa')) separa(); copias(dt);
    const q = FORMAS[D.forma]; if (!q) return;
    if (K.tocou('super') && p.pc <= 0 && p.tonto <= 0) {
      p.pc = q.cd; const k = D.forma;
      if (k === 'normal') dispara(p.dir); else if (k === 'irmaoA') { dispara(p.dir); p.raj = 0.24; } else if (k === 'irmaoB') { dispara(1); dispara(-1); }
      else if (k === 'salta') { p.vy = -1420; p.chao = false; p.coy = 0; p.des = 0; p.duplo = false; p.pisa = true; K.sfx('boing');
        p.alvo = null; let md = 460; for (const e of nin) if (apanhavel(e)) { const a = Math.abs(rel(e.x)); if (a < md) { md = a; p.alvo = e; } } }
      else if (k === 'escudo' || k === 'rapido') { p.v = p.dir * VSUPER; p.esc = k === 'escudo' ? 0.7 : 1.5; K.sfx('whoosh'); }
      else { p.cl = 5; K.sfx('whoosh'); [-1, 1].forEach(function (l) { fumo(p.x + l * 120); }); K.banner('🥷🥷🥷 SOMOS NOVE!', 1000); }
    }
    // o mega salto vai cair em cima do ninja mais perto; sem ninguém por perto, serve para chegar ao telhado
    if (p.pisa && p.alvo) { const e = p.alvo; if (!apanhavel(e)) p.alvo = null; else { const d = rel(e.x); p.v = clamp(d * 5, -760, 760); if (Math.abs(d) > 30) p.dir = Math.sign(d); } }
    if (p.raj > 0) { const a = p.raj; p.raj -= dt; if (a > 0.12 && p.raj <= 0.12 || p.raj <= 0) dispara(p.dir); }
  }
  function lasers(dt) {
    for (let i = meus.length - 1; i >= 0; i--) {
      const b = meus[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; let fora = b.t > 1 || b.y > 0;
      if (!fora) for (const e of nin) if (apanhavel(e) && Math.abs(rel(e.x) - rel(mete(b.x))) < 38 && b.y > e.y - 140 && b.y < e.y + 6) {
        fora = true; if (e.t === 'escudo' && Math.sign(b.vx) !== e.dir) { K.sfx('ping'); estrelas(b.x, b.y, 5); K.diz('O escudo tapa o laser! Apanha-o pelas costas!'); } else acerta(e, true); break;
      }
      if (fora) meus.splice(i, 1);
    }
  }
  function fatoDe() {
    if (!D.forma) return FATO; const k = 'eu' + D.forma; if (estilos[k]) return estilos[k]; const b = estilo({ t: D.forma, alto: true }, false);
    return (estilos[k] = Object.assign({}, b, { alt: 138, peito: peitoRaio, luva: '#b8ff5a', cabeca: capuz(COR[D.forma], '#b8ff5a'), mao: ['normal', 'irmaoA', 'irmaoB'].indexOf(D.forma) >= 0 ? pistola('#7dff5a') : null }));
  }

  // as faíscas vivem no mundo: guarda-se a posição e desenha-se com a câmara
  let fais = [];
  function mundo(x, y, o) { fais.push(Object.assign({ x: x, y: y, t: 0, a: 0 }, o)); if (fais.length > 220) fais.shift(); }
  function po(x, y) { for (let i = 0; i < 3; i++) mundo(x + rnd(-12, 12), y - 4, { vx: rnd(-60, 60), vy: rnd(-70, -10), g: 60, d: 0.5, r: rnd(4, 9), cor: 'rgba(220,215,205,.55)' }); }
  function lasca(x) { for (let i = 0; i < 12; i++) mundo(x, -30, { vx: rnd(-260, 260) + p.v * 0.4, vy: rnd(-420, -80), g: 1100, d: 0.9, r: rnd(4, 9), cor: K.esc(['#b98a55', '#8a6238', '#d9b583']), q: true, va: rnd(-9, 9) }); }
  function estrelas(x, y, n) { for (let i = 0; i < n; i++) mundo(x, y, { vx: rnd(-280, 280), vy: rnd(-380, -40), g: 700, d: 0.8, r: rnd(4, 8), cor: K.esc(['#ffe08a', '#ff5d6c', '#b8ff5a', '#fff']), q: true, va: rnd(-9, 9) }); }

  function apanha(txt) {
    if (p.inv > 0 || p.st > 0) return; p.en--; levou++; p.inv = 1.4; p.v *= 0.25; p.tonto = 0.3; abana = 0.5; K.sfx('boing'); combo = 0; if (txt) K.diz(txt);
    if (p.en <= 0) { if (chefe) vidas = nin.filter(function (e) { return e.irmao; }).map(function (e) { return Math.max(1, e.vida); }); fase = 'descansa'; ft = 0; ze = { x: p.x - 620 }; K.banner('😮‍💨 PRECISAS DE DESCANSAR', 1500); K.diz('Uf, que cansaço! O Zé traz uma sandes!', true); }
  }
  function acerta(e, longe) {
    const s = Math.sign(p.v) || p.dir; combo = comboT > 0 ? combo + 1 : 1; comboT = 2; p.soco = longe ? 0 : 0.22; abana = 0.35; K.sfx('smash'); estrelas(e.x, e.y - 70, 14); p.sup = Math.min(1, p.sup + 0.12 + combo * 0.05); if (combo > 1) { K.banner('⚡ ' + combo + ' SEGUIDOS!', 900); K.sfx('star'); }
    e.vx = (p.v || p.dir * 300) * 0.75; e.vy = -520; e.gira = 0; e.s = s;
    if (e.copia) {      // cada cópia também cai e fica deitada; a última já não se consegue juntar a ninguém
      const g = e.dono; if (grupo(g).length > 1) { e.st = 'voa'; K.sfx('pop'); return; }
      if (g.irmao) { fumo(e.x); e.st = 'voa'; g.st = 'anda'; g.x = e.x; g.y = 0; g.vy = 0; g.c = 1.1; g.inv = 0.9; g.dir = e.dir; K.banner('🥷 AGORA É O VERDADEIRO!', 1200); return; }
      g.fim = true; e.copia = false;
    } else if (e.irmao) { e.vida--; if (e.vida > 0) { divide(e); return; } }
    else if (e.t === 'multi') { divide(e); return; }
    if (e.irmao) { e.st = 'voa'; return; }
    e.st = 'voa'; D.amigos++; G.addStars(1); K.diz(K.esc(['Paf!', 'Apanhado!', 'Uau, que rápido!', 'Zás!'])); ganha(e.t);
  }

  /* ---------------- os ninjas ---------------- */
  // um ninja que passa a muitos: saem todos do mesmo sítio e abrem para os lados
  function divide(e) {
    const k = Math.min(4, 3 + Math.floor((D.n - 1) / 3)); fumo(e.x); K.sfx('whoosh'); K.banner('🥷 ➡️ ' + '🥷'.repeat(k), 1300); K.diz('Separou-se em ' + ['', '', 'dois', 'três', 'quatro', 'cinco'][k] + '! Apanha todos!', true); e.st = 'fora'; e.junta = 13; e.cima = null;
    for (let i = 0; i < k; i++) nin.push(ninja(e.t, e.x, { copia: true, dono: e, st: 'abre', x0: e.x, x1: e.x + (i - (k - 1) / 2) * 330, c: 0, inv: 0.75 }));
  }
  function grupo(e) { return nin.filter(function (q) { return q.copia && q.dono === e && !q.fim && q.st !== 'voa' && q.st !== 'amigo'; }); }
  function ninjas(dt) {
    const n = Math.min(10, D.n), aMirar = nin.filter(function (e) { return e.st === 'mira'; }).length;
    for (const e of nin) {
      const d = rel(e.x), a = Math.abs(d); e.f += dt; e.inv = Math.max(0, e.inv - dt);
      if (e.fim) continue;
      if (e.st === 'fora') {      // as cópias juntam-se se o Relâmpago demorar
        const g = grupo(e); e.junta -= dt; if (!g.length) continue; const m = g[0];
        if (e.junta <= 0 && g.length > 1 && !e.fecha) { e.fecha = true; K.diz('Cuidado, vão juntar-se!', true); for (const q of g) { q.st = 'fecha'; q.x0 = q.x; q.c = 0; q.x1 = q.x + ((m.x - q.x + L / 2) % L + L) % L - L / 2; q.inv = 1; } }
        if (e.fecha && m.c >= 0.8) { for (const q of g) q.fim = true; e.fecha = false; e.x = mete(m.x1); e.y = 0; e.vy = 0; e.st = 'anda'; e.c = 0.8; e.inv = 0.5; fumo(e.x); K.sfx('smash'); K.banner('🥷🥷🥷 ➡️ 🥷 JUNTARAM-SE!', 1300); }
        continue;
      }
      if (e.st === 'abre' || e.st === 'fecha') { e.c += dt; const u = clamp(e.c / (e.st === 'abre' ? 0.7 : 0.8), 0, 1); e.x = mete(lerp(e.x0, e.x1, u * u * (3 - 2 * u))); e.y = -Math.sin(u * Math.PI) * 60; if (e.st === 'abre' && u >= 1) { e.st = 'anda'; e.y = 0; e.c = rnd(0.9, 2.2); } continue; }
      if (e.st === 'voa') {
        e.vy += 1500 * dt; e.y += e.vy * dt; e.x = mete(e.x + e.vx * dt); e.vx *= 1 - dt * 0.9; e.gira += dt * 11 * (e.s || 1);
        if (e.y >= 0 && e.vy > 0) { e.y = 0; e.vy = 0; e.gira = 0; e.cima = null; po(e.x, 0); if (e.irmao) { e.st = 'ko'; e.c = Math.max(8, 16 - n); K.banner('😵 AGORA O OUTRO!', 1300); } else { e.st = 'amigo'; e.c = 0; } }
        continue;
      }
      if (e.st === 'amigo') { e.c += dt; continue; }
      if (e.st === 'ko') { e.c -= dt; if (nin.every(function (q) { return !q.irmao || q.st === 'ko'; })) { for (const q of nin) if (q.irmao) { q.st = 'amigo'; q.amigo = true; q.c = 0; D.amigos++; ganha(q.t); } continue; } if (e.c <= 0) { e.vida = 1; e.st = 'anda'; e.c = 1; e.inv = 0.6; K.banner('🥷 LEVANTOU-SE!', 1200); K.diz('Ele levantou-se! Outra vez!', true); } continue; }
      // virar-se demora: é assim que se apanha o do escudo pelas costas
      const lado = d > 0 ? -1 : 1; if (lado !== e.dir) { e.volta += dt; if (e.volta > (e.t === 'escudo' ? 1.9 : 0.3)) { e.dir = lado; e.volta = 0; if (e.st === 'mira') { e.st = 'anda'; e.c = 0.4; } } } else e.volta = 0;
      // o salto
      if (e.y < (e.cima ? -e.cima.h : 0) || e.vy) { e.vy += 1700 * dt; e.y += e.vy * dt; const ch = e.cima ? -e.cima.h : 0; if (e.y >= ch) { e.y = ch; e.vy = 0; } }
      const vem = p.v * d > 0 && Math.abs(p.v) > 300; if ((e.t === 'salta' || e.irmao) && !e.vy && !e.cima && vem && a < Math.abs(p.v) * 0.42 && a > 60 && !e.pensou) { e.pensou = true; if (Math.random() < (e.irmao ? 0.3 + n * 0.03 : 0.5 + n * 0.03) && p.st <= 0) { e.vy = -760; K.sfx('hop'); } } if (!vem || a > 700) e.pensou = false;
      if (e.st === 'anda') {
        e.c -= dt; if (!e.cima && !e.vy) { const v = (e.t === 'rapido' ? 150 : 55) * (a > 420 ? 1 : -0.4); const nx = mete(e.x + e.dir * v * dt); if (!caixas.some(function (q) { return q.t <= 0 && Math.abs(q.x - nx) < 60; })) { e.x = nx; e.anda = true; } else e.anda = false; } else e.anda = false;
        const ve = d > 0 ? a < vista.d - 30 : a < vista.e - 30; if (e.c <= 0 && ve && a > 170 && lado === e.dir && aMirar < 2 + (n >> 2)) { e.st = 'mira'; e.c = Math.max(0.42, 0.95 - n * 0.055); e.cM = e.c; e.alto = Math.random() < 0.5; e.tiros = e.irmao ? Math.min(3, 1 + (n >> 1)) : e.t === 'rapido' ? 2 : 1; } else if (e.c <= 0) e.c = 0.15;
      } else if (e.st === 'mira') {
        e.c -= dt; if (e.c <= 0) { const y = e.y - (e.cima ? 60 : e.alto ? 92 : 26); bolas.push({ x: e.x + e.dir * 46, y: y, vx: e.dir * (420 + n * 24), vy: e.cima ? 420 * (e.cima.h + 0) / Math.max(260, a) : 0, alto: e.alto, t: 0 }); K.sfx('pop'); e.tiros--; if (e.tiros > 0) { e.alto = !e.alto; e.c = e.cM = Math.max(0.36, 0.6 - n * 0.02); } else { e.st = 'anda'; e.c = rnd(1.3, 2.4) * Math.max(0.55, 1 - n * 0.05); } }
      }
      // o encontro com o herói
      if (a < 48 && e.inv <= 0 && Math.abs(p.y - e.y) < 96) {
        const costas = Math.sign(p.v) === e.dir || p.vy > 60 && p.y < e.y - 34; const vai = rapido() || e.cima && e.cima.h > 200 && (Math.abs(p.v) > 220 || p.vy > 200); if (vai && (e.t !== 'escudo' || costas || p.st > 0 || p.esc > 0)) acerta(e);
        else if (rapido() && p.y < e.y - 34) { /* vai a passar por cima */ }
        else if (rapido()) { p.v = -p.v * 0.55; p.tonto = 0.4; abana = 0.4; e.inv = 0.5; K.sfx('boing'); K.diz('Tem escudo! Salta para cima dele!', true); }
        else if (p.inv <= 0 && p.st <= 0 && !p.pisa) { apanha('Mais depressa! Até sair o raio vermelho!'); p.v = Math.sign(d || 1) * -420; e.inv = 0.8; }
      }
    }
    if (nin.some(function (e) { return e.fim; })) nin = nin.filter(function (e) { return !e.fim; });
  }
  function fumo(x, y) { for (let i = 0; i < 12; i++) mundo(x + rnd(-24, 24), (y || 0) - rnd(10, 120), { vx: rnd(-50, 50), vy: rnd(-60, 0), g: -20, d: 0.7, r: rnd(12, 24), cor: 'rgba(170,165,190,.5)' }); }
  function tinta(dt) {
    for (let i = bolas.length - 1; i >= 0; i--) {
      const b = bolas[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; const d = rel(mete(b.x)); if (b.t > 3.4 || b.y > -4 || Math.abs(d) > 1700) { if (b.y > -4) mancha(b); bolas.splice(i, 1); continue; }
      const topo = p.y - (p.des > 0 ? 54 : 128); if (Math.abs(d) < 24 && b.y > topo && b.y < p.y + 4) { bolas.splice(i, 1); if (D.forma === 'escudo' && p.des <= 0 && b.vx * p.dir < 0) { meus.push({ x: b.x, y: b.y, vx: -b.vx * 1.8, vy: -b.vy * 1.8, t: 0 }); K.sfx('ping'); estrelas(b.x, b.y, 5); continue; } if (p.st > 0) { p.apanhou = (p.apanhou || 0) + 1; estrelas(b.x, b.y, 6); K.sfx('star'); K.diz('Apanhei o laser!'); } else { mancha(b); apanha(b.alto ? 'O laser azul vem alto! Desliza!' : 'O laser laranja vem baixo! Salta!'); } }
    }
  }
  function mancha(b) { for (let i = 0; i < 9; i++) mundo(b.x, b.y, { vx: rnd(-160, 160), vy: rnd(-220, 20), g: 700, d: 0.6, r: rnd(3, 8), cor: b.alto ? '#39a7ff' : '#ff9f43' }); }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; for (const e of caidos) e.c += dt; abana = Math.max(0, abana - dt); comboT = Math.max(0, comboT - dt); for (let i = fais.length - 1; i >= 0; i--) { const q = fais[i]; q.t += dt; if (q.t > q.d) { fais.splice(i, 1); continue; } q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += (q.va || 0) * dt; }
    if (fase === 'joga') {
      heroi(dt); lento = lerp(lento, p.st > 0 ? 0.32 : 1, Math.min(1, dt * 9)); ninjas(dt * lento); tinta(dt * lento); lasers(dt);
      if (fase === 'joga' && !vivos().length && !nin.some(function (e) { return e.st === 'voa'; })) { fase = 'pausa'; ft = 0; K.sfx('tada'); p.en = Math.min(5, p.en + 1); K.diz(chefe ? 'Conseguiste! Os dois ninjas são nossos amigos!' : K.esc(['Boa! Vêm aí mais!', 'Que rápido! Mais ninjas!']), true); }
    } else if (fase === 'casa') casaDentro(dt);
    else if (fase === 'pausa') {
      heroi(dt); meus = []; for (const e of nin) if (e.st === 'amigo') e.c += dt; if (ft > (chefe ? 2.6 : 1.5)) { if (chefe) { fase = 'fim'; ft = 0; D.n++; K.guarda(GUARDA, D); G.addStars(3); K.chuva(50); K.sfx('tada'); } else { vaga++; fase = 'joga'; ft = 0; faz(); } }
    } else if (fase === 'descansa') {
      p.v = 0; p.y = Math.min(0, p.y + 500 * dt); hist = []; bolas = []; ze.x = Math.min(p.x - 74, ze.x + 460 * dt); if (ft > 3.6) { p.en = 5; p.inv = 1.5; p.st = 0; p.tonto = 0; p.y = 0; ze = null; fase = 'joga'; ft = 0; faz(); K.diz('Já está! Vamos outra vez!', true); }
    } else if (ft > 0.8 && (K.tocou('outra') || K.tocou('salta') || K.tocou('super'))) nova();
    K.acaba();
  };

  /* ---------------- desenhar ---------------- */
  // modo realista: RR só existe enquanto se desenha nesse modo (js/realista.js e js/realcidade.js)
  let RR = null, dia = null; const CR = G.cidadeReal, SOMBRA = 'rgba(0,0,0,0)';
  function actor(c, x, y, l, t, fn, o) { if (RR) RR.actor(c, { x: x, y: y, l: l, r: l, t: t, b: 40 }, fn, o); else fn(c); }
  function realDia() {
    RR = G.real && G.real.real && CR ? G.real : null; if (!RR) return; dia = [CR.dia(2), CR.dia(1), CR.dia(0), CR.outro('neve'), CR.outro('vulcao')][TERRAS.indexOf(T)]; RR.luz = dia.luz;
    const q = casas.find(function (o) { return !o.rb; }); if (q) { q.rb = { x: 0, w: 300, h: Math.round(q.topo), cor: q.cor, i: q.s % 97 }; CR.predio(q.rb, dia); }
  }
  // uma luz que brilha no ar, bate em quem está perto e se reflete no chão
  function brilho(c, x, y, r, cor, f) { RR.clarao(c, x, y, r, cor, f); if (y < 0) RR.clarao(c, x, 26 - y * 0.25, r * 0.8, cor, f * 0.35 * Math.max(0, 1 + y / 400)); }
  function acaso(s) { let v = s; return function () { v = (v * 16807 + 11) % 2147483647; return v / 2147483647; }; }
  function casa(q) {
    if (q.im) return q.im; const im = document.createElement('canvas'); im.width = 300; im.height = 460; const c = im.getContext('2d'), r = acaso(q.s + 7), h = q.h, y = 460 - h, g = c.createLinearGradient(0, 0, 300, 0);
    g.addColorStop(0, K.tom(q.cor, 1.16)); g.addColorStop(0.7, q.cor); g.addColorStop(1, K.tom(q.cor, 0.66)); c.fillStyle = g; c.fillRect(6, y, 288, h); c.fillStyle = K.tom(q.cor, 0.55); c.fillRect(0, y - 8, 300, 14); if (T.neve) { c.fillStyle = '#fff'; K.rr(c, 0, y - 18, 300, 14, 7); c.fill(); }
    for (let yy = y + 26; yy < 330; yy += 62) for (let i = 0; i < 4; i++) { const x = 26 + i * 66; c.fillStyle = K.tom(q.cor, 0.5); c.fillRect(x - 3, yy - 3, 50, 44); c.fillStyle = r() < 0.55 ? T.luz : K.tom(q.cor, 0.36); c.fillRect(x, yy, 44, 38); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x, yy + 38); c.lineTo(x + 26, yy); c.lineTo(x + 38, yy); c.lineTo(x + 12, yy + 38); c.fill(); c.fillStyle = K.tom(q.cor, 0.5); c.fillRect(x + 20, yy, 4, 38); }
    c.fillStyle = K.tom(q.cor, 0.42); c.fillRect(18, 356, 264, 104); c.fillStyle = 'rgba(190,225,240,.5)'; c.fillRect(30, 374, 96, 70); c.fillRect(200, 374, 70, 70); c.fillStyle = '#5b3a25'; c.fillRect(142, 372, 44, 88); c.fillStyle = '#e8c66a'; c.beginPath(); c.arc(178, 418, 3, 0, TAU); c.fill();
    const cor = ['#d1495b', '#2a9d8f', '#e9a23b'][Math.floor(r() * 3)]; for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? '#f6efe2' : cor; c.beginPath(); c.moveTo(18 + i * 24, 346); c.lineTo(42 + i * 24, 346); c.lineTo(42 + i * 24, 368); c.arc(30 + i * 24, 368, 12, 0, Math.PI); c.closePath(); c.fill(); }
    return (q.im = im);
  }
  function capuz(cor, faixa) {
    return function (c) { c.fillStyle = cor; c.beginPath(); c.moveTo(10.4, -4.6); c.quadraticCurveTo(0, -6.4, -5, -3.6); c.lineTo(-5, 2.6); c.quadraticCurveTo(2, 1.6, 10.8, 2.6); c.quadraticCurveTo(11.6, 10, 4.4, 13); c.quadraticCurveTo(-6, 14, -8, 8); c.bezierCurveTo(-13, 2, -12, -15, 1, -15.4); c.bezierCurveTo(8, -15.4, 11, -10, 10.4, -4.6); c.fill(); c.fillStyle = faixa; c.beginPath(); c.moveTo(-10.6, -8); c.quadraticCurveTo(0, -11.4, 10.4, -8.4); c.lineTo(10.6, -5.6); c.quadraticCurveTo(0, -8.4, -11, -5); c.fill(); const v = Math.sin(tempo * 9) * 3; c.beginPath(); c.moveTo(-10, -7); c.quadraticCurveTo(-18, -8 + v, -25, -3 + v); c.lineTo(-23, 1 + v); c.quadraticCurveTo(-16, -4, -10, -4); c.fill(); };
  }
  function pistola(cor) { return function (c) { c.fillStyle = '#5d6678'; K.rr(c, 0, 0, 7, 13, 2); c.fill(); const g = c.createLinearGradient(0, -7, 0, 4); g.addColorStop(0, '#f4f7fb'); g.addColorStop(1, '#8a94a8'); c.fillStyle = g; c.beginPath(); c.moveTo(-3, -6); c.lineTo(16, -6); c.lineTo(20, -3.6); c.lineTo(20, 1); c.lineTo(-3, 4); c.closePath(); c.fill(); c.fillStyle = cor; K.rr(c, 1, -3.6, 12, 3, 1.5); c.fill(); for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(22 + i * 3.6, -1.4, 1.5, 5.4 - i, 0, 0, TAU); c.fill(); } K.circ(c, 33, -1.4, 2.6, '#fff'); }; }
  const estilos = {};
  function estilo(e, amigo) {
    const k = e.t + (amigo ? 'a' : e.alto ? 'x' : 'y'); if (estilos[k]) return estilos[k]; const cor = COR[e.t], fx = e.t === 'irmaoB' ? '#d1495b' : e.t === 'irmaoA' ? '#ffb703' : e.t === 'multi' ? '#7dffb0' : '#e63946';
    const s = { alt: 132, forte: 0.7, pele: ['#e8b48c', '#c98d62', '#8a5a3c'][e.t.length % 3], camisola: cor, manga: 'comprida', calca: cor, bota: e.t === 'irmaoB' ? '#9aa3b5' : '#11131a', sapato: '#11131a', luva: '#11131a', cabelo: '#1c1512', corte: 'curto', humor: amigo ? 'feliz' : 'zangado', peito: function (c) { c.strokeStyle = fx; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, -111); c.lineTo(8, -82); c.stroke(); } };
    if (!amigo) { s.cabeca = capuz(cor, fx); s.mao = pistola(e.alto ? '#39a7ff' : '#ff9f43'); } return (estilos[k] = s);
  }
  // os deitados podem ser muitos: cada pose desenha-se uma vez e depois só se copia (k = -1 quieto, 0 a 4 a acenar)
  const DT = G.cofre({}); G.cofre(function () { (casas || []).forEach(function (q) { q.im = null; }); });
  function deitado(tipo, k) {
    const q = tipo + k + (RR ? 'r' : ''); if (DT[q]) return DT[q]; const im = document.createElement('canvas'), z = 2.5; im.width = 200 * z; im.height = 140 * z; const c = im.getContext('2d'); c.scale(z, z); c.translate(162, 100); c.rotate(-HP);
    G.humano(c, poseDeitado(k < 0 ? null : -1.5 + (k - 2) * 0.15, 0, 0), estilo({ t: tipo }, true)); return (DT[q] = im);
  }
  function poseDeitado(ac, cab, t) { return { pa: -0.75, da: 1.25, pb: 0.06, db: 0.1, bA: ac === null ? 0.5 : ac, eA: ac === null ? 0.3 : -0.2, bB: -0.45, eB: 0.2, cabeca: cab, chao: false, t: t }; }
  function desNinja(c, e, x, t) {
    const chao = e.st === 'amigo' ? Math.floor(e.x) % 4 * 9 : 0, deita = e.st === 'amigo' || e.st === 'ko';
    actor(c, x, e.y + chao, deita ? 125 : 100, deita ? 125 : 190, function (c) { corpoNinja(c, e, x, t); }, { chao: chao + (e.cima && e.st !== 'voa' ? -e.cima.h : 0), pes: deita ? 78 : 34, deita: !deita });
    if (e.st === 'ko') { K.emoji(c, '💫', x - e.dir * 58 + Math.cos(t * 5) * 18, e.y - 50, 24); K.letra(c, String(Math.ceil(e.c)), x, e.y - 84, 24, '#ffe08a'); }
    if (e.st === 'amigo') { K.emoji(c, '💫', x - e.dir * 58 + Math.cos(t * 4 + e.x) * 16, e.y + chao - 46, 18); if (e.c < 2.5) K.letra(c, ['Desculpa!', 'És rápido!', 'Amigos?'][Math.floor(e.x) % 3], x, e.y - 80, 19, '#fff'); }
    if (e.irmao && e.st !== 'amigo' && e.st !== 'ko') for (let i = 0; i < e.vidaM; i++) K.circ(c, x + (i - (e.vidaM - 1) / 2) * 15, e.y - 156, 6, i < e.vida ? '#ff5d6c' : 'rgba(255,255,255,.3)', '#fff', 1.5);
  }
  function corpoNinja(c, e, x, t) {
    const chao = e.st === 'amigo' ? Math.floor(e.x) % 4 * 9 : 0;      // uns mais perto, outros mais longe, para não ficarem em cima uns dos outros
    c.save(); c.translate(x, e.y + chao); c.fillStyle = RR ? SOMBRA : 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, -e.y + (e.cima && e.st !== 'voa' ? -e.cima.h : 0) + 3, e.st === 'amigo' || e.st === 'ko' ? 64 : 30, 6, 0, 0, TAU); c.fill();
    if (e.st === 'voa') { c.translate(0, -66); c.rotate(e.gira); c.translate(0, 66); }
    c.scale(e.dir, 1); let ps;
    if (e.st === 'amigo' && e.c > 0.5) { const u = e.c, ace = u > 1 && (u + e.x % 5) % 5 < 1.6; c.drawImage(deitado(e.t, ace ? Math.round(2 + Math.sin(u * 9) * 2) : -1), -100, -115, 200, 140); }
    else if (e.st === 'voa') ps = { pa: -0.9, da: 1.2, pb: 0.5, db: 0.9, bA: -0.7, eA: 0.3, bB: -2.2, eB: 0.3, chao: false, t: t };
    else if (e.st === 'amigo' || e.st === 'ko') {      // deitado de costas, com um ressalto ao cair; o que já é amigo acena de vez em quando
      const u = e.st === 'amigo' ? e.c : 9, res = u < 0.5 ? Math.abs(Math.sin(u / 0.5 * TAU)) * 22 * (1 - u / 0.5) : 0;
      c.translate(62, -15 - res); c.rotate(-HP); ps = poseDeitado(null, 0, t);
    }
    else if (e.vy) ps = { pa: -0.9, da: 1.3, pb: 0.3, db: 1.2, bA: 0, eA: 0, bB: 2, eB: -0.4, chao: false, t: t };
    else { ps = e.anda && e.st === 'anda' ? G.humano.passo(e.f * (e.t === 'rapido' ? 12 : 6), 0.4) : { pa: -0.32, da: 0.4, pb: 0.35, db: 0.25 }; ps.t = t; const baixa = e.st === 'mira' && !e.alto; ps.bA = e.st === 'mira' ? (e.cima ? 0.35 : baixa ? 0.5 : 0) : 0.75; ps.eA = 0; ps.bB = e.st === 'mira' ? 0.3 : 1.4; ps.eB = -0.4; if (baixa) { ps.pa = -0.9; ps.da = 1.3; ps.pb = 0.6; ps.db = 1; } }
    if (e.inv > 0 && Math.sin(tempo * 40) > 0) c.globalAlpha = 0.5; if (ps) G.humano(c, ps, estilo(e, e.st === 'amigo'));
    if (e.t === 'escudo' && e.st !== 'amigo' && e.st !== 'voa') { const g = c.createLinearGradient(28, 0, 44, 0); g.addColorStop(0, '#f2c14e'); g.addColorStop(1, '#a86f16'); c.fillStyle = g; c.strokeStyle = '#5f3d0a'; c.lineWidth = 3; K.rr(c, 30, -112, 13, 98, 6); c.fill(); c.stroke(); } c.restore();
  }
  // o raio vermelho: três fios aos ziguezagues que saem do herói enquanto ele corre
  function raio(c, X, t) {
    if (hist.length < 2) return; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; const q0 = Math.floor(t * 24), larg = p.st > 0 ? 1.5 : 1;
    for (let k = 0; k < 3; k++) {
      const pts = hist.map(function (h, i) { const u = Math.sin((i * 12.9898 + q0 * 78.233 + k * 37.7)) * 43758.5; return [X(h.x), h.y - 34 - k * 36 + ((u - Math.floor(u)) - 0.5) * (34 + 40 * h.t), 1 - h.t / 0.5]; }); pts.push([X(p.x), p.y - 34 - k * 36, 1]);
      [['rgba(255,30,50,.28)', 17], ['#ff2e3f', 6], ['#ffe3de', 2]].forEach(function (e) { c.strokeStyle = e[0]; for (let i = 1; i < pts.length; i++) { c.globalAlpha = Math.max(0, pts[i][2]); c.lineWidth = e[1] * larg * (0.35 + 0.65 * Math.max(0, pts[i][2])); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); } });
    }
    c.restore();
  }
  function desHeroi(c, x, t) {
    if (!RR) { corpoHeroi(c, x, t); return; }
    LADO.forEach(function (o, i) { if (haCopia(i)) actor(c, x + o, p.cy[i], 105, 200, function (c) { corpoHeroi(c, x, t, i); }, { chao: Math.max(p.cy[i], Math.min(0, p.cy[i])), pes: 34 }); });
    const q = p.y < -200 && casas.find(function (o) { return p.y <= -o.topo + 2 && Math.abs(rel(mete(o.x))) <= 150; }); actor(c, x, p.y, 105, 215, function (c) { corpoHeroi(c, x, t, -1); }, { chao: q ? -q.topo : 0, pes: 36 });
  }
  // so: só uma cópia (0 a 7) ou só o herói (-1); sem nada, desenha todos
  function corpoHeroi(c, x, t, so) {
    c.save(); c.translate(x, p.y); c.fillStyle = RR ? SOMBRA : 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, -p.y + 3, 32, 6, 0, 0, TAU); c.fill(); if (p.inv > 0 && fase === 'joga' && Math.sin(tempo * 36) > 0.2) c.globalAlpha = 0.45; c.scale(p.dir, 1); const M0 = c.getTransform(), k = Math.abs(p.v) / VM; let ps;
    if (fase === 'descansa') ps = { pa: -0.5, da: 1, pb: 0.35, db: 1, bA: 1.1, eA: 0.2, bB: 1.5, eB: 0.2, incl: 0.5, cabeca: 0.25, t: t };
    else if (fase === 'fim' || fase === 'pausa' && chefe && Math.abs(p.v) < 40) { const j = Math.abs(Math.sin(t * 5)); c.translate(0, -j * 18); ps = { pa: -0.2, da: 0.3, pb: 0.2, db: 0.3, bA: -1.1, eA: -0.2, bB: -1.8, eB: 0.2, chao: false, t: t }; }
    else if (p.des > 0) { c.translate(-10, 0); c.rotate(-1.02); c.translate(0, 8); ps = { pa: -0.5, da: 0.15, pb: -0.1, db: 0.7, bA: 1.3, eA: 0, bB: 2.4, eB: 0, chao: false, t: t }; }
    else if (!p.chao) ps = { pa: -1.1, da: 1.3, pb: 0.55, db: 1, bA: 0.1, eA: -0.6, bB: 2.5, eB: -0.8, incl: 0.2, chao: false, t: t };
    else if (Math.abs(p.v) > 24) { ps = G.humano.passo(p.f, 0.5 + 0.5 * Math.min(1, k * 1.4)); ps.incl = Math.min(0.5, k * 0.5); ps.t = t; if (p.v * p.dir < 0) { ps.incl = -0.25; } }
    else ps = { pa: -0.16, da: 0.12, pb: 0.16, db: 0.1, bA: 1.2, eA: -0.5, bB: 1.9, eB: -0.5, t: t };
    if (p.soco > 0 && p.des <= 0) { ps.bA = 0; ps.eA = 0; ps.estica = 1.15; } const eu = fatoDe(), arma = !!eu.mao; if (arma && p.des <= 0 && fase === 'joga') { ps.bA = p.pc > 0.7 ? 0 : 0.35; ps.eA = 0; }
    const jeito = M0.inverse().multiply(c.getTransform());   // a pose (deitado a deslizar, aos saltinhos) sem o lugar
    LADO.forEach(function (o, i) { if (!haCopia(i) || so !== undefined && so !== i) return; c.save(); c.setTransform(M0); c.globalAlpha = p.cl > 0 ? Math.min(0.85, p.cl) : 0.85; c.translate(o * p.dir, p.cy[i] - p.y); c.transform(jeito.a, jeito.b, jeito.c, jeito.d, jeito.e, jeito.f); G.humano(c, ps, eu); c.restore(); });
    if (so >= 0) { c.restore(); return; } G.humano(c, ps, eu); if (D.forma === 'escudo' && p.des <= 0) { const g = c.createLinearGradient(28, 0, 46, 0); g.addColorStop(0, '#d8ff8a'); g.addColorStop(1, '#4c9a2a'); c.fillStyle = g; c.strokeStyle = '#1f5a12'; c.lineWidth = 3; K.rr(c, 30, -114, 14, 98, 6); c.fill(); c.stroke(); } c.restore();
  }

  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), dt = W > H, s = dt ? Math.min(H / 560, W / 1120) : Math.max(0.42, W / 900), oy = dt ? H * 0.78 : H * 0.6, meio = W / s; realDia();
    const vai = clamp(p.v * 0.46, -meio * 0.27, meio * 0.27); if (!cam) cam = { o: vai, y: 0 }; if (fase === 'casa') { desSala(c, t, sa, W, H, dt, s); return; } cam.o = lerp(cam.o, vai, 0.07); cam.y = lerp(cam.y, Math.max(0, -p.y - (dt ? 110 : 260)), 0.12); const cx = p.x + cam.o, tx = abana > 0 ? Math.sin(t * 70) * 7 * abana : 0; vista = { e: meio / 2 - cam.o, d: meio / 2 + cam.o };
    if (RR) CR.fundo(c, W, H, { x: cx, y: (H / 2 - oy) / s - cam.y, k: s }, dia, t); else {
    const g = c.createLinearGradient(0, 0, 0, oy); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (T.ceu[0] === '#101a44') { c.fillStyle = '#ffe9a8'; for (let i = 0; i < 40; i++) c.fillRect((i * 197.3) % W, (i * 71.7) % (oy * 0.5), 2, 2); K.circ(c, W * 0.8, oy * 0.2, 24, '#fff6d8'); } else { G.gfx.sun(c, W * 0.8, H * 0.18, Math.min(W, H) * 0.05, t); for (let i = 0; i < 4; i++) G.gfx.cloud(c, (((i * 0.31 - cx * 0.00008 + t * 0.004) % 1.25 + 1.25) % 1.25 - 0.12) * W, H * (0.1 + i * 0.06), 26, 0.7); }
    c.fillStyle = T.longe; for (let i = -1; i < W / 70 + 2; i++) { const b = Math.floor(cx * 0.12 * s / 70), x = i * 70 - ((cx * 0.12 * s) % 70 + 70) % 70, h = 90 + Math.abs(Math.sin((i + b) * 12.9)) * 150; c.fillRect(x, oy - h * (s + 0.35), 71, h * (s + 0.35) + 4); }
    }
    c.save(); c.translate(W / 2 + tx, oy + cam.y * s); c.scale(s, s); const X = function (x) { return rel(mete(x)) + p.x - cx; }, fora = meio / 2 + 190, vis = function (x) { return Math.abs(X(x)) < fora; };
    if (RR) { for (const q of casas) if (vis(q.x) && q.rb) { const b = q.rb; b.x = X(q.x) - 150; c.drawImage(CR.predio(b, dia), b.x, -b.h, b.w, b.h); CR.telhado(c, b, dia); } } else for (const q of casas) if (vis(q.x)) c.drawImage(casa(q), X(q.x) - 150, -460 - 16, 300, 460);
    for (const q of casas) if (q.porta && vis(q.x)) { const x = X(q.x) + 14; const g = c.createRadialGradient(x, -60, 6, x, -60, 110); g.addColorStop(0, 'rgba(255,225,130,.75)'); g.addColorStop(1, 'rgba(255,225,130,0)'); c.fillStyle = g; c.fillRect(x - 110, -170, 220, 170); if (RR) { c.fillStyle = '#2b1c14'; c.fillRect(x - 28, -111, 56, 111); RR.focos.push({ x: x, y: -60, r: 170, cor: '255,214,130', f: 0.5 }); } c.fillStyle = '#ffe9a8'; if (RR) { const q = c.createLinearGradient(0, -104, 0, 0); q.addColorStop(0, '#fff3cf'); q.addColorStop(0.7, '#f0c47c'); q.addColorStop(0.72, '#a8743f'); q.addColorStop(1, '#c08a50'); c.fillStyle = q; } c.fillRect(x - 22, -104, 44, RR ? 104 : 88); c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(x - 22, -104); c.lineTo(x - 40, -98); c.lineTo(x - 40, -10); c.lineTo(x - 22, -16); c.fill(); K.emoji(c, '🚪', x, -136 + Math.sin(t * 5) * 5, 30); }
    for (const q of prendas) if (!q.ok && vis(mete(q.x))) { const x = X(q.x), y = q.y + Math.sin(t * 4 + q.x) * 6; K.circ(c, x, y, 23, 'rgba(255,255,200,.35)'); K.emoji(c, q.t, x, y, 32); }
    if (RR) { const yb = (H - oy) / s - cam.y + 10; c.save(); c.translate(-cx, 0); CR.chao(c, cx - fora, cx + fora, yb, dia); c.restore(); for (let i = -8; i <= 8; i++) { const x = i * 420 - ((cx % 420) + 420) % 420; if (Math.abs(x) < fora) { CR.candeeiro(c, x, dia); CR.focoCandeeiro(x, dia); } } } else {
    const cg = c.createLinearGradient(0, -18, 0, (H - oy) / s + 1); cg.addColorStop(0, T.chao[0]); cg.addColorStop(1, T.chao[1]); c.fillStyle = K.tom(T.chao[0], 1.25); c.fillRect(-fora, -18, fora * 2, 14); c.fillStyle = cg; c.fillRect(-fora, -5, fora * 2, (H - oy) / s + 10); c.fillStyle = T.risca; for (let i = -8; i <= 8; i++) { const x = i * 200 - ((cx % 200) + 200) % 200; if (Math.abs(x) < fora) c.fillRect(x, 44, 90, 8); }
    for (let i = -8; i <= 8; i++) { const x = i * 420 - ((cx % 420) + 420) % 420; if (Math.abs(x) < fora) { c.strokeStyle = '#2b2f3a'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, -8); c.lineTo(x, -230); c.quadraticCurveTo(x, -250, x + 34, -250); c.stroke(); K.circ(c, x + 38, -244, 11, T.luz); } }
    }
    if (RR) {      // o raio vermelho e os lasers também são luz
      if (rapido() || p.st > 0) { const f = 0.45 + 0.2 * Math.sin(t * 47); RR.focos.push({ x: p.x - cx - p.dir * 150, y: p.y - 60, r: 170, cor: '255,60,60', f: f }); }
      for (const b of bolas) if (vis(b.x)) RR.focos.push({ x: X(b.x), y: b.y, r: 130, cor: b.alto ? '57,167,255' : '255,140,40', f: 0.6 });
      for (const b of meus) if (vis(b.x)) RR.focos.push({ x: X(b.x), y: b.y, r: 130, cor: '125,255,90', f: 0.6 });
    }
    for (const o of toldos) if (vis(o.x)) { const x = X(o.x), w = o.w; if (RR) { CR.toldo(c, x, w, o.h, o.cor, dia); continue; } c.strokeStyle = '#6b5a4a'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - w / 2 + 14, 0); c.lineTo(x - w / 2 + 14, -o.h); c.moveTo(x + w / 2 - 14, 0); c.lineTo(x + w / 2 - 14, -o.h); c.stroke(); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#fff6e4' : o.cor; K.rr(c, x - w / 2 + i * w / 10, -o.h, w / 10 + 0.5, 24, 5); c.fill(); } }
    for (const q of caixas) if (q.t <= 0 && vis(q.x)) { const x = X(q.x); if (RR) { c.drawImage(RR.macio('rgb(5,6,18)'), x - 44, -8, 88, 20); CR.caixote(c, x, -23, 58, 46); continue; } c.fillStyle = '#b98a55'; c.fillRect(x - 28, -46, 56, 46); c.strokeStyle = '#6b4a2b'; c.lineWidth = 5; c.strokeRect(x - 26, -44, 52, 42); c.beginPath(); c.moveTo(x - 26, -44); c.lineTo(x + 26, -2); c.stroke(); }
    // a mira: vê-se por onde vem a bola
    for (const e of nin) if (e.st === 'mira' && vis(e.x)) { const x = X(e.x) + e.dir * 46, u = 1 - e.c / e.cM, cor = e.alto ? '57,167,255' : '255,159,67', y = e.y - (e.cima ? 60 : e.alto ? 92 : 26); c.strokeStyle = 'rgba(' + cor + ',' + (0.25 + 0.6 * u) + ')'; c.lineWidth = 3 + 4 * u; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(x, y); if (e.cima) c.lineTo(p.x - cx, p.y - 60); else c.lineTo(x + e.dir * 620, y); c.stroke(); c.setLineDash([]); K.letra(c, '!', X(e.x), e.y - 150, 34, e.alto ? '#8fd0ff' : '#ffc78a'); }
    caidos.sort(function (a, b) { return Math.floor(a.x) % 4 - Math.floor(b.x) % 4; }); for (const e of caidos) if (vis(e.x)) desNinja(c, e, X(e.x), t);
    for (const e of nin) if (e.st !== 'fora' && vis(e.x)) desNinja(c, e, X(e.x), t);
    if (ze) actor(c, ze.x - cx, 0, 90, 160, function (c) { c.save(); c.translate(ze.x - cx, 0); const anda = ze.x < p.x - 75, ps = anda ? G.humano.passo(tempo * 11, 0.9) : { pa: -0.15, da: 0.1, pb: 0.15, db: 0.1, bA: 0.1, eA: 0, bB: 1.6, eB: 0 }; ps.t = t; G.humano(c, ps, { alt: 104, cab: 1.3, forte: 0.3, pele: '#e8b48c', camisola: '#2a9d6f', manga: 'curta', calca: '#2f4b7a', sapato: '#d14b4b', cabelo: '#5a3417', corte: 'menino', humor: 'feliz' }); c.restore(); if (!anda) K.emoji(c, '🥪', p.x - cx - 26, -74, 30); }, { pes: 28 });
    if (RR && hist.length > 1 && rapido()) for (let i = 0; i < hist.length; i += 3) { const h = hist[i]; brilho(c, h.x - cx, h.y - 70, 120, '255,40,50', 0.3 * Math.max(0, 1 - h.t / 0.5)); }
    raio(c, function (x) { return x - cx; }, t); desHeroi(c, p.x - cx, t);
    if (RR) { for (const b of meus) if (vis(b.x)) brilho(c, X(b.x), b.y, 90, '110,255,80', 0.6); for (const b of bolas) if (vis(b.x)) brilho(c, X(b.x), b.y, 90, b.alto ? '57,150,255' : '255,130,40', 0.6); }
    for (const b of meus) if (vis(b.x)) { const x = X(b.x), v = Math.hypot(b.vx, b.vy), ux = b.vx / v, uy = b.vy / v; c.lineCap = 'round'; [['rgba(125,255,90,.3)', 24], ['#5fe03a', 11], ['#fff', 4]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(x - ux * 62, b.y - uy * 62); c.lineTo(x + ux * 10, b.y + uy * 10); c.stroke(); }); c.lineCap = 'butt'; }
    for (const b of bolas) if (vis(b.x)) { const x = X(b.x), v = Math.hypot(b.vx, b.vy), ux = b.vx / v, uy = b.vy / v, co = b.alto ? '57,167,255' : '255,140,40'; c.lineCap = 'round'; [['rgba(' + co + ',.28)', 22], ['rgb(' + co + ')', 10], ['#fff', 4]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(x - ux * 58, b.y - uy * 58); c.lineTo(x + ux * 10, b.y + uy * 10); c.stroke(); }); c.lineCap = 'butt'; }
    for (const q of fais) { const x = X(q.x); if (Math.abs(x) > fora) continue; c.save(); c.globalAlpha = Math.min(1, (1 - q.t / q.d) * 1.6); c.translate(x, q.y); if (q.q) { c.rotate(q.a); c.fillStyle = q.cor; c.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); } else if (RR) c.drawImage(RR.macio(q.cor), -q.r * 2, -q.r * 2, q.r * 4, q.r * 4); else K.circ(c, 0, 0, q.r, q.cor); c.restore(); }
    if (RR) { const yb = (H - oy) / s - cam.y; c.translate(-cx, 0); CR.reflexo(c, W, H, { x: cx, y: (H / 2 - oy) / s - cam.y, k: s }, dia); CR.raios(c, cx - fora, cx + fora, -oy / s - cam.y, yb, dia, t); }
    c.restore();
    if (RR && dia.vulcao) for (let i = 0; i < 26; i++) { const u = (t * (0.09 + i % 5 * 0.03) + i * 0.137) % 1, x = (((i * 137 - cx * 0.4 + Math.sin(t * 1.3 + i) * 30) % W) + W) % W; RR.clarao(c, x, H * (1 - u), 4 + i % 4 * 2, '255,120,40', 0.9 * (1 - u)); }
    if (Math.abs(p.v) > 560 && fase === 'joga') { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = (i * 53.7) % oy, x = (((i * 211 - p.x * (0.9 + i % 3 * 0.3)) % (W + 200)) + W + 200) % (W + 200) - 100; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70 * Math.abs(p.v) / VM, y); c.stroke(); } }
    if (p.st > 0) { c.fillStyle = 'rgba(255,40,60,.10)'; c.fillRect(0, 0, W, H); }
    if (T.neve) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 40; i++) { const x = (((i * 97 - cx * 0.3 + Math.sin(t + i) * 20) % W) + W) % W; K.circ(c, x, (i * 61 + t * (40 + i % 5 * 14)) % H, 1.5 + i % 3, 'rgba(255,255,255,.85)'); } }
    painel(c, t, sa, W, H, dt); K.pinta(c);
  };
  function desSala(c, t, sa, W, H, dt, s0) {
    const g = GENTE[sala.q.tipo], s = Math.min(s0 * 1.25, H / 420), oy = dt ? H * 0.76 : H * 0.6, meio = W / s, cx = meio >= 1000 ? 500 : clamp(sala.x, meio / 2, 1000 - meio / 2);
    c.fillStyle = K.tom(g.par, 0.5); c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, oy); c.scale(s, s); c.translate(-cx, 0); const w = c.createLinearGradient(0, -420, 0, 0); w.addColorStop(0, K.tom(g.par, 0.82)); w.addColorStop(1, g.par); c.fillStyle = w; c.fillRect(0, -900, 1000, 900); c.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 25; i++) c.fillRect(i * 40, -900, 16, 900); c.fillStyle = K.tom(g.chao, 0.7); c.fillRect(0, -16, 1000, 16); const f = c.createLinearGradient(0, 0, 0, 260); f.addColorStop(0, g.chao); f.addColorStop(1, K.tom(g.chao, 0.5)); c.fillStyle = f; c.fillRect(0, 0, 1000, 900);
    c.fillStyle = '#7a4c2e'; c.beginPath(); c.ellipse(500, 50, 260, 22, 0, 0, TAU); c.fillStyle = 'rgba(190,60,70,.75)'; c.fill();
    c.fillStyle = '#fff'; c.fillRect(236, -262, 128, 108); const ce = c.createLinearGradient(0, -256, 0, -160); ce.addColorStop(0, T.ceu[0]); ce.addColorStop(1, T.ceu[1]); c.fillStyle = ce; c.fillRect(243, -255, 114, 94); c.fillStyle = '#fff'; c.fillRect(297, -258, 6, 100);
    c.fillStyle = '#5b3a25'; c.fillRect(640, -250, 78, 62); c.fillStyle = '#fdf6e3'; c.fillRect(646, -244, 66, 50); K.emoji(c, '⚡', 679, -218, 32);
    if (RR) {      // papel de parede, soalho de madeira e o sol a entrar pela janela
      const NR = G.cenaReal; RR.luz = { x: 1, cor: '255,232,196', forca: 0.7, noite: 0.08, sombra: 0.42 }; NR.sala(c, 0, 1000, -900, (H - oy) / s + 4, { parede: g.par, chao: '#a8733f' }); NR.tapete(c, 500, 52, 260, 24, '#b8404c'); NR.janela(c, 243, -255, 114, 94, dia.ceu, dia.luz.cor); c.fillStyle = '#4a2e1c'; c.fillRect(638, -252, 82, 66); c.fillStyle = '#fdf6e3'; c.fillRect(646, -244, 66, 50); K.emoji(c, '⚡', 679, -218, 32);
    }
    // a porta da rua e o elevador
    c.fillStyle = '#5b3a25'; c.fillRect(56, -140, 84, 140); c.fillStyle = '#8a5a36'; c.fillRect(63, -133, 70, 133); K.circ(c, 122, -64, 5, '#e8c66a'); K.letra(c, 'RUA', 98, -158, 18, '#fff'); c.fillStyle = '#6c7688'; c.fillRect(850, -150, 96, 150); c.fillStyle = '#c9d2de'; c.fillRect(857, -143, 40, 143); c.fillRect(899, -143, 40, 143); K.letra(c, '⬆️ TELHADO', 898, -168, 18, '#fff');
    // os móveis
    const cx1 = function (x, y, a, b, cor) { const q = c.createLinearGradient(x, y, x, y + b); q.addColorStop(0, K.tom(cor, 1.15)); q.addColorStop(1, K.tom(cor, 0.72)); c.fillStyle = q; K.rr(c, x, y, a, b, 7); c.fill(); };
    if (sala.q.tipo === 0) { cx1(180, -88, 210, 88, '#e9e2d3'); cx1(180, -96, 210, 12, '#7b5a48'); K.emoji(c, '🍲', 240, -116, 40); K.emoji(c, '🍞', 330, -112, 34); cx1(720, -190, 92, 190, '#dfe8ee'); c.fillStyle = '#8fa0ae'; c.fillRect(730, -130, 6, 40); }
    else if (sala.q.tipo === 1) { cx1(180, -60, 230, 60, '#8a5a36'); cx1(186, -84, 218, 34, '#ff8fab'); cx1(192, -100, 60, 30, '#ffffff'); K.emoji(c, '🧸', 370, -104, 42); cx1(710, -150, 110, 150, '#6fa8dc'); K.emoji(c, '📚', 764, -96, 40); }
    else if (sala.q.tipo === 2) { cx1(180, -80, 230, 16, '#8a5a36'); cx1(196, -66, 16, 66, '#6b4226'); cx1(378, -66, 16, 66, '#6b4226'); K.emoji(c, '👟', 240, -102, 40); K.emoji(c, '🔧', 330, -102, 38); K.emoji(c, '🚲', 766, -44, 88); }
    else { cx1(180, -96, 230, 60, '#3f7cac'); cx1(170, -62, 250, 48, '#4b8fc4'); cx1(170, -80, 34, 66, '#356a94'); cx1(388, -80, 34, 66, '#356a94'); cx1(710, -130, 112, 74, '#20242e'); c.fillStyle = '#7fd1ff'; c.fillRect(717, -123, 98, 60); cx1(724, -56, 84, 56, '#7b5a48'); }
    actor(c, 620, 0, 90, 200, function (c) { c.save(); c.translate(620, 0); c.scale(sala.x < 620 ? -1 : 1, 1); const j = sala.fala > 0 ? Math.abs(Math.sin(t * 6)) * 8 : 0; c.translate(0, -j); G.humano(c, { pa: -0.12, da: 0.1, pb: 0.12, db: 0.1, bA: sala.fala > 0 ? 0 : 1.3, eA: sala.fala > 0 ? -0.2 : 0.3, bB: 1.7, eB: 0.1, t: t }, g.e); c.restore(); }, { pes: 32 });
    if (sala.g) { const u = Math.min(1, sala.g / 1.1); c.globalAlpha = sala.g > 2.6 ? Math.max(0, 1 - (sala.g - 2.6) * 2) : 1; K.emoji(c, g.da, lerp(590, sala.x, u), lerp(-90, -170 + sala.y, u) - Math.sin(u * Math.PI) * 40, 44); c.globalAlpha = 1; }
    if (sala.fala > 0) K.letra(c, g.fala, 600, -g.e.alt - 60, 19, '#fff', Math.min(meio - 30, 460));
    actor(c, sala.x, sala.y, 100, 200, function (c) { c.save(); c.translate(sala.x, sala.y); c.scale(sala.dir, 1); let ps; if (sala.y < 0) ps = { pa: -1, da: 1.3, pb: 0.4, db: 1, bA: 0.2, eA: -0.6, bB: 2.4, eB: -0.8, chao: false }; else if (Math.abs(sala.v) > 30) ps = G.humano.passo(sala.f, 0.75); else ps = { pa: -0.16, da: 0.12, pb: 0.16, db: 0.1, bA: 1.2, eA: -0.5, bB: 1.9, eB: -0.5 }; ps.t = t; G.humano(c, ps, fatoDe()); c.restore(); }, { chao: 0, pes: 34 }); c.restore();
    const r = clamp(Math.min(W, H) * 0.12, 40, 62), by = H - sa.b - r - 14, rx = W - sa.r - r - 14; K.stick(c, 'mov', sa.l + r * 1.15 + 14, by - 4, r * 1.12, '#2f9e44'); K.botao(c, 'salta', rx, by, r, '⬆️', { cor: '#2f9e44', nome: 'SALTA' }); if (sala.perto) K.botao(c, 'porta', rx - r * 2.3, by, r, sala.perto === 'rua' ? '🚪' : '🛗', { cor: '#ffb703', brilha: true, nome: sala.perto === 'rua' ? 'SAIR' : 'TELHADO' });
    K.caixa(c, sa.l + 12, sa.t + 10, 150, 38, 19, 'rgba(10,30,25,.66)'); for (let i = 0; i < 5; i++) { c.globalAlpha = i < p.en ? 1 : 0.22; K.emoji(c, '💚', sa.l + 34 + i * 25, sa.t + 30, 20); } c.globalAlpha = 1; K.pinta(c);
  }
  function painel(c, t, sa, W, H, dt) {
    const tp = sa.t + 10, le = sa.l + 12, r = clamp(Math.min(W, H) * 0.12, 40, 62), viv = vivos();
    if (fase === 'fim') {
      const m = Math.min(W - 40, 480), h = 236, x = W / 2 - m / 2, y = H / 2 - h / 2, est = levou <= 2 ? 3 : levou <= 7 ? 2 : 1; K.caixa(c, x, y, m, h, 22, 'rgba(12,50,30,.92)', '#b8ff5a', 4); K.letra(c, '⚡ OS DOIS NINJAS SÃO AMIGOS!', W / 2, y + 38, 25, '#ffe08a', m - 40); for (let i = 0; i < 3; i++) G.gfx.star(c, W / 2 + (i - 1) * 62, y + 86, 25, i < est ? '#ffd60a' : 'rgba(255,255,255,.2)', 0);
      K.letra(c, '🥷 ' + D.amigos + ' ninjas amigos    💥 ' + levou, W / 2, y + 134, 19, '#fff', m - 30); K.caixa(c, W / 2 - 140, y + 162, 280, 52, 26, '#2f9e44', '#fff', 3); K.zona('outra', W / 2 - 140, y + 162, 280, 52); K.letra(c, '▶️ ' + TERRAS[(D.n - 1) % 5].nome, W / 2, y + 189, 19, '#fff', 256); return;
    }
    K.caixa(c, le, tp, dt ? 236 : 210, 38, 19, 'rgba(10,30,25,.66)'); for (let i = 0; i < 5; i++) { c.globalAlpha = i < p.en ? 1 : 0.22; K.emoji(c, '💚', le + 22 + i * 25, tp + 20, 20); } c.globalAlpha = 1; K.letra(c, chefe ? '🥷🥷' : '🥷 ' + viv.length, le + (dt ? 190 : 172), tp + 20, 20, '#fff', 80);
    // a velocidade: acima do risco sai o raio
    const bw = dt ? 236 : 210, y = tp + 48, u = clamp(Math.abs(p.v) / VM, 0, 1), m = RAIO / VM, ok = rapido(); K.caixa(c, le, y, bw, 20, 10, 'rgba(10,30,25,.66)'); c.fillStyle = ok ? '#ff2e3f' : '#8fdc6a'; K.rr(c, le + 4, y + 4, Math.max(12, (bw - 8) * u), 12, 6); c.fill(); c.fillStyle = '#fff'; c.fillRect(le + 4 + (bw - 8) * m, y - 3, 3, 26); K.letra(c, ok ? '⚡ RAIO! ' + Math.round(Math.abs(p.v) * 0.9) + ' km/h' : Math.round(Math.abs(p.v) * 0.9) + ' km/h', le + 6, y + 34, 15, ok ? '#ff9a9a' : '#fff', bw, 'left');
    // setas para os ninjas que não se veem
    let e0 = 9e9, d0 = 9e9, ie = '🥷', id = '🥷'; for (const e of viv) { if (e.st === 'ko' || e.st === 'fora') continue; const d = rel(e.x); const ic = e.cima && e.cima.h > 200 ? '🏠🥷' : '🥷'; if (d > vista.d) { if (d < d0) { d0 = d; id = ic; } } else if (-d > vista.e) { if (-d < e0) { e0 = -d; ie = ic; } } else if (ic !== '🥷' && p.y > -200) K.letra(c, '⬆️ 🏠🥷 SALTA 2 VEZES', W / 2, tp + (dt ? 20 : 104), 19, '#ffe08a', 250); } if (viv.length && (e0 < 9e9 || d0 < 9e9) && fase === 'joga') { const yy = dt ? H * 0.44 : H * 0.36; if (e0 < 9e9) K.letra(c, '◀ ' + ie + ' ' + Math.round(e0 / 20), sa.l + 52, yy, 19, '#ffe08a', 96); if (d0 < 9e9) K.letra(c, Math.round(d0 / 20) + ' ' + id + ' ▶', W - sa.r - 52, yy, 19, '#ffe08a', 96); }
    if (fase === 'joga' && p.y < -200 && viv.length && !viv.some(function (e) { return e.cima && e.cima.h > 200; })) K.letra(c, '⬇️ OS NINJAS ESTÃO NA RUA!', W / 2, tp + (dt ? 20 : 104), 19, '#ffe08a', 280);
    if (fase === 'descansa') return; const by = H - sa.b - r - 14, rx = W - sa.r - r - 14; K.stick(c, 'mov', sa.l + r * 1.15 + 14, by - 4, r * 1.12, '#2f9e44'); K.botao(c, 'salta', rx, by, r, '⬆️', { cor: '#2f9e44', nome: 'SALTA' }); K.botao(c, 'desliza', rx - r * 2.05, by + r * 0.24, r * 0.76, '⬇️', { cor: '#39a7ff', nome: 'DESLIZA' });
    if (p.pt) K.botao(c, 'porta', rx - r * 3.9, by - r * 1.55, r * 0.9, '🚪', { cor: '#ffb703', brilha: true, nome: 'ENTRAR' });
    K.botao(c, 'separa', rx - r * 2.15, by - r * 1.5, r * 0.76, p.sep ? '⚡' : '👥', { cor: p.sep ? '#ffe08a' : '#8a6bff', nome: p.sep ? 'JUNTAR' : 'SEPARAR' });
    const fo = FORMAS[D.forma]; if (fo) { const u = 1 - p.pc / fo.cd; K.botao(c, 'super', rx - r * 0.35, by - r * 2.05, r * 0.8, fo.ic, { cor: fo.cor, apagado: p.pc > 0, brilha: p.pc <= 0, nome: fo.poder }); c.strokeStyle = '#b8ff5a'; c.lineWidth = 5; c.beginPath(); c.arc(rx - r * 0.35, by - r * 2.05, r * 0.86, -HP, -HP + TAU * u); c.stroke(); }
    else { K.botao(c, 'super', rx - r * 0.35, by - r * 2.05, r * 0.8, '⚡', { cor: '#e63946', apagado: p.sup < 1 && p.st <= 0, brilha: p.sup >= 1, nome: 'SUPER' }); c.strokeStyle = '#ffe08a'; c.lineWidth = 5; c.beginPath(); c.arc(rx - r * 0.35, by - r * 2.05, r * 0.86, -HP, -HP + TAU * (p.st > 0 ? p.st / 2.6 : p.sup)); c.stroke(); }
    if (D.formas.length) { const x = dt ? rx - r * 3.85 : sa.l + r + 10, y = dt ? by + r * 0.24 : by - r * 2.35; K.botao(c, 'troca', x, y, r * 0.76, D.forma ? '🥷' : '🔄', { cor: '#b8ff5a', brilha: p.novo > 0, nome: 'TROCAR' }); if (p.novo > 0) K.emoji(c, '👇', x, y - r * 1.35 + Math.sin(tempo * 8) * 6, 34); }
  }
  S.api = function () { return { entra: entra, D: D, p: p, nin: nin, caidos: caidos, bolas: bolas, caixas: caixas, toldos: toldos, casas: casas, prendas: prendas, sala: sala, meus: meus, troca: troca, ganha: ganha, fase: fase, vaga: vaga, chefe: chefe, levou: levou, rel: rel, vivos: vivos, vista: vista, salta: function (n, v) { D.n = n; nova(); if (v) { vaga = v; faz(); } } }; };
  G.scenes.relampago = S;
})();
