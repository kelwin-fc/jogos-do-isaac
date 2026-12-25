/* OS CÃEZINHOS DA NICOLE (o Isaac por voz, 2026-12-24, para a irmã de 2 anos e meio: "ela também gosta de cãozinhos,
   por isso podes fazer um jogo de cãozinhos"; e "salvar um cão" com uma heroína inventada por nós).
   Regras da Nicole: só toques, tudo grande, a voz conta e explica, nada corre mal e não há relógio.
   Seis brincadeiras seguidas, sempre a rodar: papa, banho, bola, cucu, a Super Coelhinha salva, e ó-ó.
   Tocar em qualquer sítio serve: escolhe-se sempre o cãozinho mais perto que ainda falta. Parada 5 s, aparece a mão.
   A Coelhinha e o Ursinho são nossos. Em cima há seis botões com desenhos para saltar para outra brincadeira. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, HP = Math.PI / 2, GUARDA = 'isaac-caezinhos';
  const K = G.kit('caezinhos', {}, {}), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, tom = K.tom;
  const CAES = [
    { nome: 'Mel', cor: '#e0a458', orelha: '#9c5f2c', focinho: '#fbe6c8', coleira: '#e63946', diz: 'cor de mel' },
    { nome: 'Nuvem', cor: '#f4f1ea', orelha: '#cfc6b8', focinho: '#ffffff', coleira: '#3a86ff', diz: 'branquinha' },
    { nome: 'Choco', cor: '#7b4a2d', orelha: '#4f2c18', focinho: '#d9b08c', coleira: '#ffd60a', diz: 'castanho' },
    { nome: 'Pintas', cor: '#f7f4ee', orelha: '#2e2a2a', focinho: '#ffffff', coleira: '#2a9d8f', pintas: '#2e2a2a', diz: 'das pintinhas' },
    { nome: 'Canela', cor: '#c96f3b', orelha: '#8a4420', focinho: '#fff0df', coleira: '#c77dff', diz: 'cor de laranja' }
  ];
  const NUM = ['', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco'];
  const JOGOS = [
    { id: 'papa', ic: '🥣', cor: '#ffb703', fala: 'Os cãezinhos têm fome! Toca num cãozinho para lhe dares papa!', ajuda: 'Toca no cãozinho!' },
    { id: 'banho', ic: '🛁', cor: '#4cc9f0', fala: 'Que sujinhos! Vamos dar banho! Toca nos cãezinhos!', ajuda: 'Esfrega aqui! Toca!' },
    { id: 'bola', ic: '🎾', cor: '#90e05a', fala: 'Vamos atirar a bola! Toca na relva!', ajuda: 'Toca na relva, para atirar a bola!' },
    { id: 'cucu', ic: '🙈', cor: '#ff8fab', fala: 'Onde estão os cãezinhos? Procura!', ajuda: 'Olha uma cauda a abanar! Toca!' },
    { id: 'salva', ic: '🐰', cor: '#c77dff', fala: 'Socorro! Os cãezinhos ficaram lá em cima! Toca, e a Super Coelhinha salva!', ajuda: 'Toca no cãozinho lá em cima!' },
    { id: 'oo', ic: '🌙', cor: '#5a6fd6', fala: 'Os cãezinhos têm soninho. Toca, para os tapar!', ajuda: 'Toca, para fazer ó-ó!' }
  ];
  let D, jogo, alvos, fase, ft, tempo, parado, mao, feitos, bola, cao, heroi, fila, noite, ordem;

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: clamp(g.n || 3, 3, 5), v: g.v || 0 }; K.reset(); tempo = 0; noite = 0; comeca(0); };
  S.exit = function () { K.guarda(GUARDA, D); if (G.audio.cala) G.audio.cala(); };
  function deit() { return G.W > G.H; }
  function chao() { return G.H * (deit() ? 0.765 : 0.72); }
  function tam() { return deit() ? Math.min(G.H * 0.36, G.W / (D.n + 1) * 0.95) : Math.min(G.W * 0.3, G.H * 0.2); }

  function comeca(i) {
    jogo = i; fase = 'joga'; ft = 0; parado = 0; mao = 0; feitos = 0; fila = []; heroi = null; ordem = CAES.slice(); for (let k = ordem.length - 1; k > 0; k--) { const j = Math.floor(rnd(0, k + 1)), q = ordem[k]; ordem[k] = ordem[j]; ordem[j] = q; }
    const n = D.n, id = JOGOS[i].id; alvos = [];
    for (let k = 0; k < (id === 'bola' ? 0 : id === 'salva' ? 3 : n); k++) alvos.push({ k: k, c: ordem[k], ok: false, t: -1, n: 0, x: 0, y: 0, dir: k % 2 ? -1 : 1, s: rnd(0, 9) });
    cao = { c: ordem[0], x: 0.3, y: 0, dir: 1, st: 'espera', f: 0 }; bola = null; K.diz(JOGOS[i].fala, true);
  }
  // onde fica cada um (em fração do ecrã, para aguentar virar o telemóvel)
  function sitio(a) {
    const W = G.W, id = JOGOS[jogo].id, n = alvos.length, d = deit(), g = chao();
    const teto = 135 + tam() * 0.85;
    if (id === 'salva') return d ? [[W * 0.2, g - G.H * 0.31], [W * 0.5, g - G.H * 0.33], [W * 0.8, g - G.H * 0.2]][a.k] : [[W * 0.22, Math.max(teto, g - G.H * 0.36)], [W * 0.52, Math.max(teto + 26, g - G.H * 0.2)], [W * 0.8, Math.max(teto + 8, g - G.H * 0.38)]][a.k];
    if (d) return [W * (0.5 + (a.k - (n - 1) / 2) * (0.86 / n)), g + (a.k % 2 ? G.H * 0.03 : 0)];
    const cima = Math.ceil(n / 2), l = a.k < cima ? 0 : 1, m = l ? n - cima : cima, i = l ? a.k - cima : a.k; return [W * (0.5 + (i - (m - 1) / 2) * (0.88 / Math.max(2, m))), g - G.H * (l ? -0.08 : 0.17)];
  }
  function perto(x, y) { let m = null, md = 9e9; for (const a of alvos) if (!a.ok && !a.espera) { const s = sitio(a), d = Math.hypot(s[0] - x, s[1] - tam() * 0.4 - y); if (d < md) { md = d; m = a; } } return m; }
  function ladra() { K.sfx('latido'); }
  function brilho(x, y, e) { for (let i = 0; i < 8; i++) K.part(x + rnd(-20, 20), y + rnd(-20, 20), { vx: rnd(-90, 90), vy: rnd(-200, -60), g: 160, d: rnd(0.8, 1.4), r: rnd(16, 26), txt: K.esc(e) }); }

  function toque(q) {
    parado = 0; mao = 0; const id = JOGOS[jogo].id;
    if (id === 'bola') { if (cao.st === 'espera') { const g = chao(); bola = { x0: G.W * 0.5, y0: G.H * 0.95, x1: clamp(q.x, 50, G.W - 50), y1: clamp(q.y, g, G.H * (deit() ? 0.9 : 0.86)), t: 0 }; cao.st = 've'; K.sfx('whoosh'); } else { ladra(); } return; }
    const a = perto(q.x, q.y); if (!a) return; const s = sitio(a), h = tam();
    if (id === 'banho') { a.n++; a.t = 0; if (a.n === 1) { K.sfx('splash'); K.diz('Esfrega, esfrega!', true); return; } if (a.n === 2) { K.sfx('splash'); } }
    if (id === 'salva') { a.espera = true; fila.push(a); K.sfx('pop'); if (fila.length === 1 && !heroi) K.diz('A Super Coelhinha vai já!', true); return; }
    feito(a, s, h);
  }
  function feito(a, s, h) {
    const id = JOGOS[jogo].id; a.ok = true; a.t = 0; feitos++; ladra(); const nm = NUM[feitos];
    if (id === 'papa') { K.sfx('nhac'); K.diz(nm + '! Nham, nham!', true); }
    else if (id === 'banho') { K.diz(nm + '! Limpinho!', true); brilho(s[0], s[1] - h * 0.5, ['✨', '🫧', '💧']); }
    else if (id === 'cucu') { K.sfx('boing'); K.diz(nm + '! Cucu, ' + a.c.nome + '!', true); brilho(s[0], s[1] - h * 0.6, ['💛', '🌸']); }
    else if (id === 'salva') { K.diz(nm + '! Salvo!', true); brilho(s[0], s[1], ['💜', '⭐']); }
    else { K.diz(nm + '! Ó-ó, ' + a.c.nome + '.', true, 0.95); }
    if (feitos >= alvos.length) acabou();
  }
  function acabou() { fase = 'festa'; ft = 0; G.addStars(1); }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; parado += dt; noite = lerp(noite, JOGOS[jogo].id === 'oo' ? (0.25 + 0.75 * feitos / Math.max(1, alvos.length)) : 0, Math.min(1, dt * 1.2)); for (const a of alvos) if (a.t >= 0) a.t += dt;
    for (let i = 0; i < 6; i++) if (K.tocou('j' + i)) { K.sfx('pop'); comeca(i); K.acaba(); return; }
    if (fase === 'joga') {
      for (const q of K.taps) toque(q);
      if (parado > 5) { parado = -4; mao = 3.5; K.diz(JOGOS[jogo].ajuda, true); } mao = Math.max(0, mao - dt); if (JOGOS[jogo].id === 'bola') jogaBola(dt); if (JOGOS[jogo].id === 'salva') salva(dt);
    } else {
      for (const q of K.taps) { K.sfx('pop'); K.explode(q.x, q.y, 8); }
      if (ft > 1.3 && ft - dt <= 1.3) { K.sfx('tada'); K.chuva(40); K.diz(K.esc(['Muito bem, Nicole!', 'Boa, Nicole! Que linda!', 'Conseguiste, Nicole!']), true); }
      if (ft > 4.4) { const v = jogo === 5; if (v) { D.v++; D.n = Math.min(5, 3 + D.v); K.guarda(GUARDA, D); } comeca((jogo + 1) % 6); }
    }
    K.acaba();
  };
  function jogaBola(dt) {
    const W = G.W, g = chao(), casa = [W * 0.5, g + G.H * 0.02]; if (!cao.px) { cao.px = casa[0]; cao.py = casa[1]; }
    if (bola && bola.t < 1) { bola.t = Math.min(1, bola.t + dt / 0.75); if (bola.t >= 1) K.sfx('boing'); }
    const vai = function (x, y, v) { const dx = x - cao.px, dy = y - cao.py, d = Math.hypot(dx, dy); if (Math.abs(dx) > 4) cao.dir = dx > 0 ? 1 : -1; cao.f += dt * 14; if (d < v * dt + 2) { cao.px = x; cao.py = y; return true; } cao.px += dx / d * v * dt; cao.py += dy / d * v * dt; return false; };
    const v = Math.max(W, G.H) * 0.62;
    if (cao.st === 've' && bola.t > 0.45) cao.st = 'corre';
    if (cao.st === 'corre' && vai(bola.x1, bola.y1, v) && bola.t >= 1) { cao.st = 'traz'; K.sfx('nhac'); }
    if (cao.st === 'traz' && vai(casa[0], casa[1], v * 0.9)) { cao.st = 'espera'; bola = null; feitos++; ladra(); K.diz(NUM[feitos] + '! ' + K.esc(['Boa!', 'Outra vez!', 'Que rápido!']), true); brilho(casa[0], casa[1] - tam() * 0.6, ['💚', '🎾', '⭐']); if (feitos >= Math.min(5, D.n + 1)) acabou(); }
  }
  function salva(dt) {
    const h = tam(), base = [G.W * (deit() ? 0.07 : 0.12), chao() - h * 0.2];
    if (!heroi) heroi = { x: base[0], y: base[1], st: 'espera', dir: 1, a: null, u: 0 };
    const o = heroi, v = Math.max(G.W, G.H) * 0.75, vai = function (x, y) { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 4) o.dir = dx > 0 ? 1 : -1; if (d < v * dt + 2) { o.x = x; o.y = y; return true; } o.x += dx / d * v * dt; o.y += dy / d * v * dt; return false; };
    if (o.st === 'espera') { if (fila.length) { o.a = fila.shift(); o.st = 'vai'; K.sfx('whoosh'); } else vai(base[0], base[1]); }
    else if (o.st === 'vai') { const s = sitio(o.a); if (vai(s[0], s[1] - h * 0.35)) { o.st = 'desce'; o.a.colo = true; } }
    else if (o.st === 'desce') { const x = G.W * (0.32 + o.a.k * 0.18), y = chao() + G.H * 0.05; if (vai(x, y - h * 0.35)) { o.a.colo = false; o.a.fx = x; o.a.fy = y; o.st = 'espera'; feito(o.a, [x, y - h * 0.4], h); } }
  }

  /* ---------------- os bichos ---------------- */
  function bola3(c, x, y, rx, ry, cor, rot) { const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.45, rx * 0.1, x, y, Math.max(rx, ry) * 1.15); g.addColorStop(0, tom(cor, 1.28)); g.addColorStop(0.55, cor); g.addColorStop(1, tom(cor, 0.72)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill(); }
  // altura 100, sentado de frente ou a correr de lado; patas em (0,0)
  function cachorro(c, q, x, y, h, t, o) {
    o = o || {}; const u = h / 100, pe = Math.sin(t * 5 + (o.s || 0)), feliz = o.feliz; c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 0, 34 * u, 6 * u, 0, 0, TAU); if (!o.ar) c.fill(); c.translate(0, -(o.salta || 0) * u); c.scale(u * (o.dir || 1), u); if (o.roda) { c.translate(0, -45); c.rotate(o.roda); c.translate(0, 45); }
    if (o.corre) {
      const f = o.f || t * 14, p = Math.sin(f) * 0.75; [[-22, -p, 0.8], [17, p, 0.8], [-15, p, 1], [23, -p, 1]].forEach(function (l) { c.save(); c.translate(l[0], -26); c.rotate(l[1]); bola3(c, 0, 13, 6, 15, l[2] < 1 ? tom2(q.cor, 0.8) : q.cor); c.restore(); });
      c.save(); c.translate(-30, -42); c.rotate(-0.7 + Math.sin(t * 22) * 0.3); bola3(c, -12, 0, 15, 5.5, q.cor); c.restore(); bola3(c, 0, -36, 34, 18, q.cor); if (q.pintas) { bola3(c, -14, -42, 8, 6, q.pintas); bola3(c, 6, -32, 6, 4, q.pintas); }
      c.translate(30, -58 + Math.abs(Math.sin(f)) * 3); cara(c, q, t, o, 0.86);
    } else if (o.dorme) {
      bola3(c, -6, -17, 40, 19, q.cor); if (q.pintas) bola3(c, -20, -24, 9, 6, q.pintas); c.save(); c.translate(-44, -12); c.rotate(0.5); bola3(c, 0, 0, 14, 5, q.cor); c.restore(); c.translate(26, -20); c.rotate(0.16); cara(c, q, t, o, 0.86);
    } else {
      c.save(); c.translate(-20, -12); c.rotate(-0.5 + Math.sin(t * (feliz ? 24 : 10)) * 0.42); bola3(c, -13, -4, 15, 5.5, q.cor); c.restore();
      bola3(c, -15, -12, 15, 13, tom2(q.cor, 0.94)); bola3(c, 15, -12, 15, 13, tom2(q.cor, 0.94)); bola3(c, 0, -27, 21, 27, q.cor); bola3(c, 0, -24, 12, 18, q.focinho); if (q.pintas) bola3(c, -14, -34, 6, 8, q.pintas);
      bola3(c, -8, -8, 6.5, 12, q.cor); bola3(c, 8, -8, 6.5, 12, q.cor); bola3(c, -9, -2, 8, 5, q.focinho); bola3(c, 9, -2, 8, 5, q.focinho); c.translate(0, -66 + pe * 0.8 + (o.come ? 22 + Math.sin(t * 16) * 4 : 0)); c.rotate(o.come ? 0.1 : pe * 0.05); cara(c, q, t, o, 1);
    }
    c.restore();
  }
  function tom2(cor, k) { const n = parseInt(cor.slice(1), 16), f = function (v) { return Math.round(clamp(v * k, 0, 255)).toString(16).padStart(2, '0'); }; return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }
  function cara(c, q, t, o, k) {
    c.save(); c.scale(k, k); const ab = Math.sin(t * 6 + (o.s || 0)) * 0.06, pisca = o.dorme || (t + (o.s || 0)) % 3.4 < 0.13;
    c.fillStyle = q.coleira; K.rr(c, -15, 19, 30, 7, 3.5); c.fill(); K.circ(c, 0, 28, 4.6, '#ffd60a', '#b8860b', 1);
    bola3(c, 0, 0, 27, 24, q.cor); if (q.pintas) bola3(c, 11, -5, 11, 12, q.pintas); [-1, 1].forEach(function (l) { c.save(); c.translate(l * 21, -13); c.rotate(l * (-0.32 + ab)); bola3(c, l * 4, 14, 9.5, 19, q.orelha); c.restore(); });
    bola3(c, 0, 9, 14, 10.5, q.focinho); [-1, 1].forEach(function (l) { if (pisca) { c.strokeStyle = '#2a1c14'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(l * 10, -5, 5, 0.3, Math.PI - 0.3); c.stroke(); } else { K.circ(c, l * 10, -4, 6.2, '#fff'); K.circ(c, l * 10 + 0.6, -3.6, 5, '#3b2314'); K.circ(c, l * 10 + 0.8, -3.4, 2.9, '#0d0806'); K.circ(c, l * 10 - 1, -5.8, 1.8, '#fff'); } });
    c.fillStyle = '#1d1411'; c.beginPath(); c.moveTo(-5.5, 3); c.quadraticCurveTo(0, 0.4, 5.5, 3); c.quadraticCurveTo(4, 8.4, 0, 8.8); c.quadraticCurveTo(-4, 8.4, -5.5, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-1.8, 3.4, 1.6, 0.8, -0.2, 0, TAU); c.fill();
    if (o.feliz || o.corre) { c.fillStyle = '#7a2030'; c.beginPath(); c.moveTo(-6.5, 11); c.quadraticCurveTo(0, 13.4, 6.5, 11); c.quadraticCurveTo(5, 19, 0, 19); c.quadraticCurveTo(-5, 19, -6.5, 11); c.fill(); c.fillStyle = '#ff7f93'; c.beginPath(); c.ellipse(0, 17.5, 3.6, 5.4, 0, 0, TAU); c.fill(); }
    else { c.strokeStyle = '#4a2c1c'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 8.8); c.lineTo(0, 11.4); c.moveTo(-6, 11.6); c.quadraticCurveTo(-3, 14.6, 0, 11.4); c.quadraticCurveTo(3, 14.6, 6, 11.6); c.stroke(); }
    if (o.bola) { K.circ(c, 3, 15, 8, '#d7f24a', '#8fb31f', 1.6); } c.restore();
  }
  // a Super Coelhinha: cor-de-rosa claro, capa roxa e uma estrela
  function coelha(c, x, y, h, t, o) {
    const u = h / 100, voa = o.voa; c.save(); c.translate(x, y); c.scale(u * (o.dir || 1), u); if (voa) c.rotate(0.35); else c.translate(0, -Math.abs(Math.sin(t * 3)) * 4);
    c.fillStyle = '#8338ec'; c.beginPath(); c.moveTo(-8, -46); c.quadraticCurveTo(-40, -38 + Math.sin(t * 9) * 5, voa ? -62 : -36, -8 + Math.sin(t * 8) * 6); c.quadraticCurveTo(-22, -6, 4, -20); c.closePath(); c.fill(); [-8, 8].forEach(function (l) { c.save(); c.translate(l, -72); c.rotate(l * 0.022 + Math.sin(t * 4 + l) * 0.07); bola3(c, 0, -20, 7, 23, '#f7d3dc'); bola3(c, 0, -19, 3.4, 16, '#ff9db4'); c.restore(); });
    bola3(c, -9, -4, 9, 6, '#f7d3dc'); bola3(c, 9, -4, 9, 6, '#f7d3dc'); bola3(c, 0, -26, 17, 23, '#f7d3dc'); K.emoji(c, '⭐', 0, -27, 17); c.save(); c.translate(14, -36); c.rotate(voa ? -0.9 : 0.5 + Math.sin(t * 5) * 0.2); bola3(c, 8, 0, 12, 5.5, '#f7d3dc'); c.restore(); bola3(c, 0, -60, 20, 18, '#f7d3dc');
    [-7, 8].forEach(function (l) { K.circ(c, l, -62, 4.4, '#3b2314'); K.circ(c, l - 1, -63.6, 1.6, '#fff'); }); bola3(c, -13, -54, 4, 2.6, '#ff9db4'); bola3(c, 14, -54, 4, 2.6, '#ff9db4'); c.fillStyle = '#e85d80'; c.beginPath(); c.ellipse(0.5, -56, 2.6, 2, 0, 0, TAU); c.fill(); c.strokeStyle = '#9a4460'; c.lineWidth = 1.5; c.beginPath(); c.arc(0.5, -53.5, 4, 0.3, Math.PI - 0.3); c.stroke(); c.restore();
  }
  function urso(c, x, y, h, t) {
    const u = h / 100, cor = '#b98a5e'; c.save(); c.translate(x, y); c.scale(u, u); bola3(c, -14, -8, 12, 9, cor); bola3(c, 14, -8, 12, 9, cor); bola3(c, 0, -28, 24, 27, cor); bola3(c, 0, -25, 14, 17, '#ecd2b0'); [-1, 1].forEach(function (l) { bola3(c, l * 17, -82, 8, 8, cor); bola3(c, l * 17, -82, 4.4, 4.4, '#ecd2b0'); }); bola3(c, 0, -66, 24, 21, cor); bola3(c, 0, -59, 11, 8, '#ecd2b0'); [-1, 1].forEach(function (l) { K.circ(c, l * 9, -68, 3.6, '#23150d'); K.circ(c, l * 9 - 1, -69.4, 1.3, '#fff'); }); bola3(c, 0, -62, 4, 3, '#3b2314'); c.strokeStyle = '#6b4226'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -58.6, 4, 0.3, Math.PI - 0.3); c.stroke(); c.save(); c.translate(20, -38); c.rotate(-0.8 + Math.sin(t * 6) * 0.35); bola3(c, 10, 0, 14, 6.5, cor); c.restore(); c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(0, -46); c.lineTo(-11, -52); c.lineTo(-11, -40); c.closePath(); c.moveTo(0, -46); c.lineTo(11, -52); c.lineTo(11, -40); c.closePath(); c.fill(); c.restore();
  }

  /* ---------------- o jardim ---------------- */
  function mistura(a, b, k) { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = function (s) { return Math.round(lerp((p >> s) & 255, (q >> s) & 255, k)); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; }
  function jardim(c, t) {
    const W = G.W, H = G.H, hz = chao() - H * 0.12, k = noite, g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, mistura('#5cb8f2', '#141d4f', k)); g.addColorStop(1, mistura('#dff5ff', '#5b5a9e', k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (k > 0.2) { c.globalAlpha = k; c.fillStyle = '#ffe9a0'; for (let i = 0; i < 36; i++) { const s = 1.5 + Math.sin(t * 2 + i) * 0.8; c.fillRect((i * 173.3) % W, (i * 67.9) % (hz * 0.8), 1.4 + s, 1.4 + s); } K.circ(c, W * 0.86, H * 0.24, Math.min(W, H) * 0.07, '#fff4c2'); c.globalAlpha = 1; } c.globalAlpha = 1 - k; if (k < 0.98) { G.gfx.sun(c, W * 0.86, H * 0.24, Math.min(W, H) * 0.055, t); for (let i = 0; i < 3; i++) G.gfx.cloud(c, ((i * 0.37 + t * 0.006) % 1.2 - 0.1) * W, H * (0.2 + i * 0.07), 30, 0.85); } c.globalAlpha = 1;
    [[0.06, '#a9d98c', 0.9], [0, '#8bcb6b', 2]].forEach(function (q) { c.fillStyle = mistura(q[1], '#2f4a5a', k * 0.75); c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 20; i++) c.lineTo(W * i / 20, hz - H * q[0] - Math.sin(i * 0.5 * q[2] + q[2]) * H * 0.028); c.lineTo(W, H); c.fill(); });
    // a casinha e a vedação
    const h = Math.min(W, H) * 0.3, xc = W * (deit() ? 0.12 : 0.18); if (JOGOS[jogo].id !== 'salva') { c.fillStyle = mistura('#fff1d6', '#7b7391', k); c.fillRect(xc - h * 0.5, hz - h * 0.62, h, h * 0.62); K.poli(c, [[xc - h * 0.62, hz - h * 0.58], [xc, hz - h * 1.08], [xc + h * 0.62, hz - h * 0.58]], mistura('#e76f51', '#6b3a55', k)); c.fillStyle = mistura('#7a4a2a', '#3b2540', k); K.rr(c, xc - h * 0.11, hz - h * 0.38, h * 0.22, h * 0.38, 6); c.fill(); c.fillStyle = k > 0.3 ? '#ffe08a' : '#bfe6fa'; c.fillRect(xc + h * 0.2, hz - h * 0.42, h * 0.2, h * 0.17); c.fillRect(xc - h * 0.4, hz - h * 0.42, h * 0.2, h * 0.17); }
    c.fillStyle = mistura('#ffffff', '#8a88b5', k); for (let x = -10; x < W + 20; x += 34) { K.rr(c, x, hz - 40, 14, 46, 6); c.fill(); } c.fillRect(0, hz - 28, W, 7); c.fillRect(0, hz - 10, W, 7);
    const r = c.createLinearGradient(0, hz, 0, H); r.addColorStop(0, mistura('#7cc957', '#2c5a55', k)); r.addColorStop(1, mistura('#4d9a3a', '#17353d', k)); c.fillStyle = r; c.fillRect(0, hz + 4, W, H); for (let i = 0; i < 26; i++) { const x = (i * 131.7) % W, y = hz + 18 + (i * 47.3) % (H - hz - 20); c.strokeStyle = mistura('#a6e07a', '#3f7468', k); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 6, y - 8); c.moveTo(x, y); c.lineTo(x, y - 10); c.moveTo(x + 4, y); c.lineTo(x + 6, y - 8); c.stroke(); if (i % 3 === 0) { for (let j = 0; j < 5; j++) K.circ(c, x + 22 + Math.cos(j * TAU / 5) * 4, y - 6 + Math.sin(j * TAU / 5) * 4, 3, ['#ff8fab', '#fff', '#ffd166'][i % 9 / 3]); K.circ(c, x + 22, y - 6, 2.6, '#ffb703'); } }
  }
  const ESC = ['arbusto', 'caixa', 'flores', 'balde', 'arbusto'];
  function esconde(c, tipo, x, y, h, t, abre) {
    c.save(); c.translate(x, y); const u = h / 100; c.scale(u, u); c.rotate(abre ? 0 : Math.sin(t * 7) * 0.025);
    if (tipo === 'arbusto') { [[-28, -24, 27], [26, -26, 28], [0, -46, 32], [0, -18, 30]].forEach(function (q) { bola3(c, q[0], q[1], q[2], q[2] * 0.92, '#3f9b48'); }); for (let i = 0; i < 7; i++) K.circ(c, -34 + i * 11.5, -22 - (i * 29) % 38, 4, '#ff5d6c'); }
    else if (tipo === 'caixa') { c.fillStyle = '#d3a066'; c.fillRect(-42, -66, 84, 66); c.fillStyle = '#b98348'; c.fillRect(-42, -66, 84, 8); c.fillRect(-6, -66, 12, 66); K.emoji(c, '❤️', 24, -28, 22); }
    else if (tipo === 'balde') { K.poli(c, [[-40, -70], [40, -70], [30, 0], [-30, 0]], '#3a86ff'); c.fillStyle = '#1f5fc4'; c.beginPath(); c.ellipse(0, -70, 40, 8, 0, 0, TAU); c.fill(); K.emoji(c, '⭐', 0, -34, 30); }
    else { c.fillStyle = '#c1663b'; c.fillRect(-46, -30, 92, 30); for (let i = 0; i < 7; i++) { const a = -39 + i * 13, b = -46 - (i % 3) * 14; c.strokeStyle = '#3f8f3f'; c.lineWidth = 4; c.beginPath(); c.moveTo(a, -28); c.lineTo(a, b); c.stroke(); for (let j = 0; j < 6; j++) K.circ(c, a + Math.cos(j * TAU / 6) * 7, b + Math.sin(j * TAU / 6) * 7, 5.4, ['#ff70a6', '#ffd670', '#9b5de5'][i % 3]); K.circ(c, a, b, 4.6, '#fff3b0'); } }
    c.restore();
  }

  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), h = tam(), id = JOGOS[jogo].id, g = chao(), festa = fase === 'festa' && ft > 0.9; jardim(c, t);
    const pulo = function (a) { return festa && id !== 'oo' ? Math.abs(Math.sin(t * 6 + a.k)) * 22 : 0; }, ult = alvos.slice().sort(function (p, q) { return sitio(p)[1] - sitio(q)[1]; });
    if (id === 'papa' || id === 'bola') {
      // o piquenique da Coelhinha e do Ursinho, sempre no intervalo entre dois cãezinhos
      const d = deit(), n = id === 'bola' ? 0 : alvos.length, l = h * (d ? 0.62 : 0.6), y = g - H * (d ? 0.1 : 0.33), x1 = !d ? W * 0.62 : n ? (sitio(alvos[0])[0] + sitio(alvos[1])[0]) / 2 : W * 0.78, x2 = !d ? W * 0.84 : n ? (sitio(alvos[n - 2])[0] + sitio(alvos[n - 1])[0]) / 2 : W * 0.9;
      [x1, x2].forEach(function (x) { c.fillStyle = 'rgba(230,60,80,.85)'; c.beginPath(); c.ellipse(x, y + 3, l * 0.55, l * 0.13, 0, 0, TAU); c.fill(); }); coelha(c, x1, y, l, t, {}); urso(c, x2, y, l, t);
    }
    if (id === 'salva') alto(c, t, h);
    for (const a of ult) {
      const s = sitio(a), x = s[0], y = s[1], o = { s: a.s, feliz: a.ok, dir: a.dir, salta: pulo(a) };
      if (id === 'papa') { const come = a.ok && a.t < 1.9 && a.t > 0.35; o.come = come; o.feliz = a.ok && !come; cachorro(c, a.c, x, y, h, t, o); tigela(c, x, y + h * 0.1, h, a, t); if (!a.ok) { const q = 1 + Math.sin(t * 4 + a.s) * 0.06; K.circ(c, x + h * 0.42, y - h * 0.98, h * 0.17 * q, '#fff'); K.circ(c, x + h * 0.27, y - h * 0.8, h * 0.045, '#fff'); K.emoji(c, '🦴', x + h * 0.42, y - h * 0.98, h * 0.19); } }
      else if (id === 'banho') { if (a.ok && a.t < 1) o.dir = Math.sin(a.t * 40) > 0 ? 1 : -1; cachorro(c, a.c, x, y, h, t, o); banho(c, x, y, h, a, t); }
      else if (id === 'cucu') { const tp = ESC[a.k % 5]; if (!a.ok) { c.save(); c.translate(x + h * 0.4, y - h * 0.3); c.rotate(-0.7 + Math.sin(t * 14 + a.s) * 0.45); bola3(c, h * 0.13, 0, h * 0.18, h * 0.06, a.c.cor); c.restore(); const e = Math.max(0, Math.sin(t * 1.4 + a.s * 2)); c.save(); c.translate(x, y - h * (0.55 + 0.25 * e)); c.scale(h / 100, h / 100); cara(c, a.c, t, { s: a.s }, 0.9); c.restore(); esconde(c, tp, x, y + 4, h, t); } else { esconde(c, tp, x, y + 4, h, t, true); const u = clamp(a.t / 0.45, 0, 1); o.salta += Math.sin(u * Math.PI) * 55; cachorro(c, a.c, x, y + h * 0.16 * u, h, t, o); } }
      else if (id === 'salva') { if (a.colo) continue; if (a.ok) cachorro(c, a.c, G.W * (0.32 + a.k * 0.18), chao() + G.H * 0.05, h, t, o); else cachorro(c, a.c, x, y, h * 0.8, t, { s: a.s, ar: true, dir: a.dir }); if (!a.ok) K.emoji(c, a.espera ? '💜' : '❗', x + h * 0.4, y - h * 0.8, h * 0.24); }
      else if (id === 'oo') { cachorro(c, a.c, x, y, h, t, a.ok ? { s: a.s, dorme: true, dir: a.dir } : { s: a.s, dir: a.dir }); if (a.ok) manta(c, x, y, h, a, t); else K.emoji(c, '🥱', x + h * 0.42, y - h * 0.92, h * 0.24); }
    }
    if (id === 'bola') {
      ordem.slice(1, D.n).forEach(function (q, i, l) { const x = W * (deit() ? 0.24 + i * 0.13 : 0.14 + i * 0.2); cachorro(c, q, x, g - H * 0.07, h * 0.62, t, { s: i * 2, feliz: true, salta: festa ? Math.abs(Math.sin(t * 6 + i)) * 20 : 0 }); });
      const px = cao.px || W * 0.5, py = cao.py || g + H * 0.02, corre = cao.st === 'corre' || cao.st === 'traz'; cachorro(c, cao.c, px, py, h * 1.05, t, { corre: corre, f: cao.f, dir: cao.dir, feliz: true, bola: cao.st === 'traz', salta: festa ? Math.abs(Math.sin(t * 6)) * 24 : 0 });
      if (bola && cao.st !== 'traz') { const u = bola.t, x = lerp(bola.x0, bola.x1, u), y = lerp(bola.y0, bola.y1, u) - Math.sin(u * Math.PI) * H * 0.3, r = h * 0.1 * (1.5 - 0.5 * u); K.circ(c, x, y, r, '#d7f24a', '#8fb31f', 3); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(x - r, y, r, -0.9, 0.9); c.stroke(); } else if (cao.st === 'espera' && fase === 'joga') K.emoji(c, '🎾', px + h * 0.55, py - h * 0.1 - Math.abs(Math.sin(t * 5)) * h * 0.2, h * 0.24);
    }
    if (id === 'salva' && heroi) { const o = heroi, voa = o.st !== 'espera'; if (o.a && o.a.colo) cachorro(c, o.a.c, o.x + o.dir * h * 0.3, o.y + h * 0.5, h * 0.75, t, { s: 1, ar: true, feliz: true, dir: o.dir }); coelha(c, o.x, o.y + h * 0.35, h * 1.02, t, { voa: voa, dir: o.dir }); if (voa) K.emoji(c, '✨', o.x - o.dir * h * 0.6, o.y + Math.sin(t * 9) * 10, h * 0.2); }
    if (id === 'oo' && noite > 0.3) { c.fillStyle = 'rgba(15,20,60,' + 0.24 * noite + ')'; c.fillRect(0, 0, W, H); for (const a of alvos) if (a.ok) { const s = sitio(a); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3 + a.s) % 1; c.globalAlpha = 1 - u; K.letra(c, 'z', s[0] + h * (0.4 + u * 0.3), s[1] - h * (0.4 + u * 0.6), h * (0.12 + u * 0.12), '#fff'); c.globalAlpha = 1; } } }
    if (mao > 0 && fase === 'joga') { let x = W * 0.3, y = g + H * 0.04; if (id !== 'bola') { const a = alvos.find(function (q) { return !q.ok && !q.espera; }); if (a) { const s = sitio(a); x = s[0]; y = s[1] - h * 0.25; } } K.emoji(c, '👆', x + 10, y + h * 0.25 + Math.sin(t * 7) * 10, h * 0.5); }
    // os seis desenhos em cima e o que já está feito
    const n = JOGOS.length, r = clamp(Math.min(W, H) * 0.062, 21, 32), passo = Math.min(r * 2.5, (W - sa.l - sa.r - (deit() ? 170 : 20)) / n), y0 = sa.t + (deit() ? r + 12 : r + 74); JOGOS.forEach(function (q, i) { K.botao(c, 'j' + i, sa.l + 12 + r + i * passo, y0, i === jogo ? r * 1.12 : r * 0.92, q.ic, { cor: i === jogo ? q.cor : 'rgba(255,255,255,.75)', brilha: i === jogo }); });
    const tot = id === 'bola' ? Math.min(5, D.n + 1) : alvos.length, d = clamp(h * 0.16, 15, 24), yc = H - sa.b - d - 10; for (let i = 0; i < tot; i++) { const x = W / 2 + (i - (tot - 1) / 2) * d * 2.5; K.circ(c, x, yc, d, i < feitos ? '#ffd166' : 'rgba(255,255,255,.35)', '#fff', 3); if (i < feitos) K.emoji(c, '🐾', x, yc + 1, d * 1.2); }
    K.pinta(c);
  };
  function tigela(c, x, y, h, a, t) {
    const cheio = a.ok ? clamp(1.25 - a.t / 1.7, 0, 1) : 0, w = h * 0.34; if (a.ok && a.t < 0.35) K.emoji(c, '🦴', x, y - h * 0.8 * (1 - a.t / 0.35) - h * 0.08, h * 0.22); c.fillStyle = tom(a.c.coleira, 0.62); c.beginPath(); c.ellipse(x, y - h * 0.1, w, h * 0.07, 0, 0, TAU); c.fill(); if (cheio > 0 && a.t > 0.3) { for (let i = 0; i < 9; i++) K.circ(c, x + (i - 4) * w * 0.19, y - h * 0.1 - Math.sin((i + 0.5) / 9 * Math.PI) * h * 0.08 * cheio, h * 0.034, i % 2 ? '#a8632f' : '#8a4d22'); }
    const g = c.createLinearGradient(0, y - h * 0.1, 0, y + h * 0.05); g.addColorStop(0, tom(a.c.coleira, 1.15)); g.addColorStop(1, tom(a.c.coleira, 0.7)); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y - h * 0.1); c.quadraticCurveTo(x, y - h * 0.0, x + w, y - h * 0.1); c.lineTo(x + w * 0.76, y + h * 0.05); c.lineTo(x - w * 0.76, y + h * 0.05); c.closePath(); c.fill(); K.emoji(c, '🐾', x, y + h * 0.0, h * 0.09);
  }
  function banho(c, x, y, h, a, t) {
    if (!a.ok) { const k = a.n ? 0.45 : 1; c.globalAlpha = k; [[-0.16, -0.72, 0.09], [0.13, -0.5, 0.1], [-0.1, -0.3, 0.11], [0.2, -0.82, 0.06], [-0.22, -0.12, 0.08], [0.14, -0.14, 0.09]].forEach(function (q, i) { c.fillStyle = '#6b4423'; c.beginPath(); for (let j = 0; j < 9; j++) { const an = j / 9 * TAU, r = h * q[2] * (0.8 + ((j * 7 + i * 3) % 5) * 0.09); c.lineTo(x + h * q[0] + Math.cos(an) * r, y + h * q[1] + Math.sin(an) * r * 0.85); } c.fill(); }); c.globalAlpha = 1; }
    if (a.n >= 1 && (!a.ok || a.t < 0.7)) for (let i = 0; i < 13; i++) { const r = h * (0.07 + (i % 4) * 0.022), q = c.createRadialGradient(x, y, 0, x, y, 1); void q; K.circ(c, x + Math.cos(i * 2.4) * h * 0.27, y - h * 0.45 + Math.sin(i * 2.4) * h * 0.4 + Math.sin(t * 3 + i) * 3, r, 'rgba(235,248,255,.88)', 'rgba(150,205,240,.9)', 1.5); }
    if (!a.ok) K.emoji(c, a.n ? '🚿' : '🧽', x + h * 0.44, y - h * 0.95 + Math.sin(t * 4 + a.s) * 5, h * 0.26);
  }
  function manta(c, x, y, h, a, t) {
    const u = clamp(a.t / 0.5, 0, 1), w = h * 0.5, y0 = y - h * 0.34 * u - (1 - u) * h * 0.8, cor = a.c.coleira, res = Math.sin(t * 1.6 + a.s) * h * 0.012; c.save(); c.translate(-a.dir * h * 0.14, 0); const g = c.createLinearGradient(0, y0, 0, y); g.addColorStop(0, tom(cor, 1.2)); g.addColorStop(1, tom(cor, 0.72)); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.8, y + 2); c.quadraticCurveTo(x - w * 0.86, y0 - res, x, y0 - res); c.quadraticCurveTo(x + w * 0.7, y0 - res, x + w * 0.62, y + 2); c.closePath(); c.fill(); for (let i = 0; i < 4; i++) K.emoji(c, '⭐', x - w * 0.5 + i * w * 0.3, y - h * (0.09 + (i % 2) * 0.09), h * 0.08); c.restore();
  }
  // a árvore, a casota e a nuvem-balão onde os cãezinhos ficaram presos
  function alto(c, t, h) {
    const g = chao(), a = sitio(alvos[0]), b = sitio(alvos[1]), d = sitio(alvos[2]);
    c.fillStyle = '#8a5a34'; c.beginPath(); c.moveTo(a[0] - h * 0.42, g); c.quadraticCurveTo(a[0] - h * 0.3, a[1] + h * 0.3, a[0] - h * 0.42, a[1] - h * 0.5); c.lineTo(a[0] - h * 0.16, a[1] - h * 0.5); c.quadraticCurveTo(a[0] - h * 0.08, a[1] + h * 0.3, a[0], g); c.fill(); [[-0.55, -0.72, 0.42], [0.0, -1.0, 0.44], [-0.28, -1.12, 0.4], [-0.72, -0.4, 0.3]].forEach(function (q) { bola3(c, a[0] + h * q[0], a[1] + h * q[1], h * q[2], h * q[2] * 0.85, '#4ea64a'); }); c.fillStyle = '#7a4d2b'; K.rr(c, a[0] - h * 0.32, a[1] - 3, h * 0.78, h * 0.12, h * 0.06); c.fill();
    const w = h * 0.62; c.fillStyle = '#e9c46a'; c.fillRect(b[0] - w * 0.8, b[1] + h * 0.18, w * 1.6, Math.max(20, g - b[1] - h * 0.18)); c.fillStyle = '#5b3a25'; c.beginPath(); c.arc(b[0], g - h * 0.24, h * 0.22, Math.PI, 0); c.lineTo(b[0] + h * 0.22, g); c.lineTo(b[0] - h * 0.22, g); c.fill(); K.poli(c, [[b[0] - w * 1.05, b[1] + h * 0.24], [b[0] - w * 0.6, b[1] - 2], [b[0] + w * 0.6, b[1] - 2], [b[0] + w * 1.05, b[1] + h * 0.24]], '#d1495b');
    if (!alvos[2].ok && !alvos[2].colo) { const y = d[1]; [['#ff70a6', -0.3, -1.12], ['#ffd166', 0.3, -1.14], ['#4cc9f0', 0, -1.3]].forEach(function (q) { const x = d[0] + h * q[1] + Math.sin(t * 1.5 + q[1] * 9) * 5, yy = y + h * q[2]; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy + h * 0.2); c.lineTo(d[0], y - h * 0.1); c.stroke(); bola3(c, x, yy, h * 0.18, h * 0.22, q[0]); }); }
    [[-0.34, 0.06, 0.22], [0, 0.0, 0.28], [0.34, 0.06, 0.22]].forEach(function (q) { K.circ(c, d[0] + h * q[0], d[1] + h * (q[1] + 0.16), h * q[2], '#ffffff'); });
  }
  S.api = function () { return { D: D, jogo: jogo, id: JOGOS[jogo].id, fase: fase, alvos: alvos, feitos: feitos, cao: cao, heroi: heroi, sitio: sitio, comeca: comeca, tam: tam }; };
  G.scenes.caezinhos = S;
})();
