/* A NAVE E OS CAMIÕES DRAGÃO (o Isaac, 2027-01-01): "2 jogos que se juntam... quer dizer, 3. Somos uma nave e temos carros a disparar e eles vão
   para a pista. E somos 2 camiões dragão, um vermelho e um azul que é o maior, levamos carros, tocamos nos carros bons e o camião transforma-se
   em pista. Tem que ser muito, muito difícil." Carros e camiões são nossos (nada de marcas).
   Cada terra tem três partes seguidas:
     1 A NAVE     dispara carrinhos para as bocas da pista que passam; os carros roxos voadores atingidos ficam amigos
     2 OS CAMIÕES estrada vista de cima: toca-se nos carros bons, o fogo de estrelas do dragão faz bons os marotos;
                  o vermelho é rápido, salta buracos e leva o azul às costas; o azul é grande, derruba muros e voa.
                  Três vistas (🎥): de cima, de trás e de dentro Nas terras 3 e 5 há o Camião Sucata
     3 A PISTA    o camião abre-se e vira pista: os bons chegam à meta, os marotos caem no alçapão da cor da luz deles (banho de espuma)
   Ninguém se magoa: sem corações, um amigo ajuda e, nas partes 2 e 3, perdem-se só dois carros. */
(function () {
  const U = G.aventura.U, TAU = Math.PI * 2;
  const TERRAS = [
    { nome: 'A GARAGEM', ic: '🏠', cor: '#f59e0b', ceu: ['#5fb4ea', '#dff3fb'], monte: '#8ac28a', relva: '#77b85a', est: '#59606e' },
    { nome: 'O DESERTO', ic: '🏜️', cor: '#fb923c', ceu: ['#4fa6d8', '#ffdca0'], monte: '#cf9258', relva: '#e0b265', est: '#6d6257' },
    { nome: 'O VULCÃO', ic: '🌋', cor: '#ef4444', ceu: ['#3a1e3c', '#f0825a'], monte: '#5c3340', relva: '#5a3b3b', est: '#3d3a45' },
    { nome: 'O GELO', ic: '❄️', cor: '#7dd3fc', ceu: ['#5f86c4', '#eef7ff'], monte: '#b4cdea', relva: '#e6f1fb', est: '#7288a6' },
    { nome: 'O ESPAÇO', ic: '🌌', cor: '#a78bfa', ceu: ['#060820', '#2f2360'], monte: '#39306a', relva: '#1b1842', est: '#4a4672', noite: true }];
  const CORES = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#fb923c', '#06b6d4', '#f472b6'];
  const TAMPA = [['#facc15', '#a16207'], ['#22c55e', '#14713a'], ['#f472b6', '#a3246b']];
  const CAM = [{ n: 'VERMELHO', cor: '#dc2f35', esc: '#7d1219', wx: 32, hy: 58, vel: 470, z: 0.8, fx: 42, fy: 290 }, { n: 'AZUL', cor: '#2a6ae0', esc: '#123a86', wx: 47, hy: 84, vel: 330, z: 1.14, fx: 88, fy: 230 }];
  let vista = 0, p, v, conta, meta, intro, L, tipo;       // parte (1 a 3), o que há nela, carros conseguidos, quantos faltam, entrada, limites do ecrã, camião

  const A = G.aventura({ cena: 'dragaopistas', titulo: 'OS CAMIÕES DRAGÃO', convite: 'Somos dois camiões dragão! Vamos encher a pista de carros!', terras: TERRAS, vidas: 4, deCima: true,
    monta: function (A) { tipo = 0; vista = (A.D.vista || 0) % 3; parte(A, A.D.nave ? 1 : 2); }, menu: comNave, passoMenu: function (A) { if (K.tocou('nave')) { A.D.nave = !A.D.nave; A.guarda(); parte(A, A.D.nave ? 1 : 2); K.sfx('pop'); } }, passo: passo, pinta: pinta, sobre: sobre, botoes: botoes, levanta: function () { if (p > 1) conta = Math.max(0, conta - 2); if (p === 1) { v.maus = []; v.tiros = []; v.ferros = []; } else if (p === 2) v.cs = v.cs.filter(function (q) { return q.k === 'bom'; }); else v.cs = []; } });
  const K = A.K, S = A.S, clamp = K.clamp, rnd = K.rnd;

  // o Isaac: "podes tirar o jogo da nave e pôr o do dragão": começa logo nos dragões, e a nave só entra se a ligarmos
  function comNave(A, c, W, H, sa, d) { const r = d ? 30 : 34; K.botao(c, 'nave', d ? W - sa.r - r - 30 : W - sa.r - r - 20, H - sa.b - r - 26, r, '🛸', { cor: A.D.nave ? '#4ade80' : '#cbd5e1', nome: A.D.nave ? 'COM NAVE' : 'SEM NAVE' }); }
  function limites(A) {
    if (p === 2) A.vista(660, 560); else A.vista(560, p === 1 ? 860 : 700); A.cam.x = 0; A.cam.y = 0;
    const d = A.deit(), a = A.noMundo(0, 0), b = A.noMundo(G.W, G.H), f = A.noMundo(0, d ? G.H * 0.9 : G.H * 0.7), c = A.noMundo(0, d ? 60 : 160);
    L = { x0: a[0], y0: a[1], x1: b[0], y1: b[1], fundo: f[1], cimo: c[1], d: d }; if (p === 1 && !d) { L.cimo += 130; L.fundo -= 70; }
  }
  function parte(A, n) {
    p = n; conta = 0; limites(A); A.chefe = null; A.cfg.stick = n !== 3;
    if (n === 1) { meta = 9 + A.n * 2; intro = 1.6; v = { n: { x: L.x0 + 150, y: 0, rola: 0, cd: 0, inc: 0 }, carga: 6, rec: 0, cs: [], bocas: [], maus: [], tiros: [], ferros: [], pb: 0.4, pm: 2, pf: 7, feitos: [], conv: 0 }; }
    else if (n === 2) { meta = 11 + Math.round(A.n * 1.5); intro = 2.2; v = { x: 0, cs: [], tiros: [], fogo: 1, arde: 0, salta: 0, bate: 0, cd: 0, troca: 0, d: 0, prox: 320, barr: 1500, inc: 0, ch: null, conv: 0 }; }
    else { meta = 12 + A.n * 2; intro = 3.6; v = { cs: [], al: [0, 0, 0], prox: 0.3, ult: 0, seg: 0 }; }
    if (A.fase === 'joga') { K.sfx(n === 3 ? 'monta' : 'star'); K.diz(['', 'Dispara os carros para a pista!', 'Agora somos os camiões dragão!', 'O camião vira pista!'][n], true); }
  }
  function mais(A, x, y, n) { conta += n || 1; A.estrela(1); if (conta >= meta) conta = meta; if (p === 3) { v.num = 1.5; K.diz(String(conta), true); } else A.letra(x, y, '+' + (n || 1)); }
  function perde(A, txt, n) { if (!A.dano(txt)) return false; conta = Math.max(0, conta - (n || 0)); return true; }

  function passo(A, dt) {
    limites(A); A.obj = ['', '🛸 ', '🚚 ', '🏁 '][p] + conta + ' / ' + meta;
    if (intro > 0) { intro -= dt; if (p === 2) v.d += 300 * dt; if (p === 3 && intro < 2.4 && !v.som) { v.som = 1; K.sfx('ninja'); } return; }
    if (p === 1) nave(A, dt); else if (p === 2) camiao(A, dt); else pistaPasso(A, dt);
  }

  /* ---------------- 1: a nave ---------------- */
  function nave(A, dt) {
    const n = v.n, e = K.eixo('anda'), lento = L.d ? 1 : 0.76, vel = (165 + A.n * 22) * lento, larg = L.x1 - L.x0; A.aviso('n1', 'Dispara os carros para dentro das bocas da pista!');
    n.cd -= dt; n.rola = Math.max(0, n.rola - dt); n.inc += (e.y * 0.3 - n.inc) * Math.min(1, dt * 9);
    n.x = clamp(n.x + e.x * 350 * dt, L.x0 + 60, L.x0 + larg * 0.62); n.y = clamp(n.y + e.y * 380 * dt, L.cimo + 20, L.fundo - 96);
    if (K.tocou('b') && n.cd <= 0) { n.rola = 0.55; n.cd = 1.9; K.sfx('whoosh'); A.aviso('n2', 'Na pirueta nada te acerta!'); }
    v.rec += dt; if (v.rec > 0.42 && v.carga < 6) { v.carga++; v.rec = 0; } v.pausa = (v.pausa || 0) - dt;
    if (K.segura('a') && v.pausa <= 0) { if (v.carga > 0) { v.carga--; v.rec = 0; v.pausa = 0.24; v.cs.push({ x: n.x + 60, y: n.y + 12, vx: 800, cor: K.esc(CORES) }); K.sfx('pew'); A.bum(n.x + 58, n.y + 12, 4, ['#fff3b0', '#ffb020'], 110); } else if (K.tocou('a')) K.sfx('clic'); }
    // bocas da pista
    v.pb -= dt; if (v.pb < 0) { v.pb = rnd(2.1, 3) - A.n * 0.1; const m = (L.cimo + L.fundo - 90) / 2, h = (L.fundo - 130 - L.cimo) / 2; v.bocas.push({ x: L.x1 + 70, y0: m + rnd(-h, h) * 0.75, a: rnd(0, 6), amp: A.n ? rnd(20, 40 + A.n * 14) : 18, r: 42 - A.n * 2.4, tampa: A.n > 1 && Math.random() < 0.3 + A.n * 0.1, t: rnd(0, 2), cor: K.esc(CORES) }); }
    for (const b of v.bocas) { b.x -= vel * dt; b.t += dt; b.y = clamp(b.y0 + Math.sin(b.a + b.t * 1.7) * b.amp, L.cimo + 34, L.fundo - 110); b.ab = b.tampa ? clamp(Math.sin(b.t * 2.6) * 3 + 0.9, 0, 1) : 1; b.luz = Math.max(0, (b.luz || 0) - dt); }
    v.bocas = v.bocas.filter(function (b) { return b.x > L.x0 - 90; });
    // carros roxos voadores
    v.pm -= dt; if (v.pm < 0 && v.maus.filter(function (q) { return q.st !== 'amigo'; }).length < 2 + Math.ceil(A.n / 2) - (L.d || !A.n ? 0 : 1)) { v.pm = rnd(1.9, 3) - A.n * 0.26; const forte = A.n > 0 && Math.random() < 0.22 + A.n * 0.06; v.maus.push({ x: L.x1 + 50, y: rnd(L.cimo + 30, L.fundo - 120), h: forte ? 2 : 1, forte: forte, xa: L.x0 + larg * rnd(0.6, 0.9), t: rnd(0, 6), ci: Math.floor(rnd(0, 7)), tiro: rnd(0.9, 1.8), st: 'anda' }); }
    for (const q of v.maus) {
      q.t += dt; q.toca = Math.max(0, (q.toca || 0) - dt); if (q.st === 'amigo') { q.y -= 190 * dt; q.x += 60 * dt; if (q.y < L.y0 - 60) q.fora = 1; continue; }
      q.x += (q.xa - q.x) * Math.min(1, dt * 1.6); q.y = clamp(q.y + (Math.sin(q.t * 1.9) * 95 + (n.y - q.y) * 0.25) * dt, L.cimo + 20, L.fundo - 110); q.tiro -= dt;
      if (q.tiro < 0) { q.tiro = rnd(1.9, 2.9) - A.n * 0.12; const a = Math.atan2(n.y - q.y, n.x - q.x), m = q.forte ? 1 : 0; for (let i = -m; i <= m; i++) v.tiros.push({ x: q.x - 24, y: q.y, vx: Math.cos(a + i * 0.24) * (270 + A.n * 26) * lento, vy: Math.sin(a + i * 0.24) * (270 + A.n * 26) * lento }); K.sfx('zap'); }
      if (Math.hypot(q.x - n.x, q.y - n.y) < 52 && n.rola <= 0) perde(A, 'Cuidado com os carros roxos!');
    }
    // ferros com um buraco para passar
    if (A.n > 0) { v.pf -= dt; if (v.pf < 0) { v.pf = rnd(6.5, 9) - A.n * 0.5; const g = 186 - A.n * 7; v.ferros.push({ x: L.x1 + 60, g: g, y: rnd(L.cimo + g / 2 + 10, L.fundo - 80 - g / 2), a: A.n > 2 ? 34 : 0, t: 0 }); } }
    for (const f of v.ferros) { f.x -= vel * 1.1 * dt; f.t += dt; f.yy = f.y + Math.sin(f.t * 1.5) * f.a; if (Math.abs(f.x - n.x) < 46 && Math.abs(n.y - f.yy) > f.g / 2 - 20 && n.rola <= 0) perde(A, 'Passa pelo buraco!'); }
    v.ferros = v.ferros.filter(function (f) { return f.x > L.x0 - 60; });
    for (const t of v.tiros) { t.x += t.vx * dt; t.y += t.vy * dt; if (Math.hypot(t.x - n.x, t.y - n.y) < 28) { if (n.rola > 0) { t.fora = 1; A.bum(t.x, t.y, 4, ['#c084fc', '#fff'], 120); } else { t.fora = 1; perde(A, 'Ai! Foge dos raios roxos!'); } } if (t.x < L.x0 - 30 || t.y < L.y0 - 30 || t.y > L.y1 + 30 || t.x > L.x1 + 40) t.fora = 1; }
    v.tiros = v.tiros.filter(function (t) { return !t.fora; });
    for (const c of v.cs) {
      c.x += c.vx * dt; if (c.x > L.x1 + 50) c.fora = 1;
      for (const b of v.bocas) if (!c.fora && Math.abs(c.x - b.x) < 24 && Math.abs(c.y - b.y) < b.r + 28) { c.fora = 1; if (Math.abs(c.y - b.y) < b.r - 2 && b.ab > 0.5) { b.luz = 0.5; mais(A, b.x, b.y - 50); K.sfx('coin'); A.bum(b.x, b.y, 14, [c.cor, '#fff', '#ffe066']); v.feitos.push({ x: b.x, cor: c.cor, v: rnd(260, 380) }); } else { K.sfx('clong'); A.bum(c.x, c.y, 7, ['#9aa3b2', '#fff']); } }
      for (const f of v.ferros) if (!c.fora && Math.abs(c.x - f.x) < 24 && Math.abs(c.y - f.yy) > f.g / 2) { c.fora = 1; K.sfx('clong'); A.bum(c.x, c.y, 6, ['#9aa3b2']); }
      for (const q of v.maus) if (!c.fora && q.st !== 'amigo' && Math.hypot(c.x - q.x, c.y - q.y) < 42) { c.fora = 1; q.h--; q.toca = 0.2; if (q.h <= 0) { q.st = 'amigo'; K.sfx('suit'); A.estrela(1); A.bum(q.x, q.y, 18, ['#4ade80', '#fff', '#ffe066']); if (++v.conv % 7 === 0 && A.cura()) A.letra(q.x, q.y - 40, '+❤️'); } else K.sfx('clong'); }
    }
    v.cs = v.cs.filter(function (c) { return !c.fora; }); v.maus = v.maus.filter(function (q) { return !q.fora; });
    for (const f of v.feitos) f.x += f.v * dt; v.feitos = v.feitos.filter(function (f) { return f.x < L.x1 + 60; });
    if (conta >= meta) { K.sfx('tada'); K.chuva(40); parte(A, 2); }
  }

  /* ---------------- 2: os camiões dragão ---------------- */
  const EST = 236;                                 // meia largura da estrada
  function yc() { return L.d ? L.y1 - 150 : L.fundo - 110; }
  function camiao(A, dt) {
    const e = K.eixo('anda'), T = CAM[tipo], vel = 300 + A.n * 25, y = yc(); A.aviso('c1', 'Toca nos carros bons! Foge dos roxos ou deita-lhes fogo de estrelas!');
    v.x = clamp(v.x + e.x * T.vel * dt, -EST + T.wx + 4, EST - T.wx - 4); v.inc += (e.x * 0.14 - v.inc) * Math.min(1, dt * 10); v.d += vel * dt;
    v.salta = Math.max(0, v.salta - dt); v.bate = Math.max(0, v.bate - dt); v.cd -= dt; v.troca -= dt;
    if (K.tocou('c') && v.troca <= 0 && v.salta <= 0) { tipo = 1 - tipo; v.troca = 0.35; v.bate = 0; K.sfx('tornado'); A.bum(v.x, y, 22, [CAM[tipo].cor, '#fff', '#ffe066']); }
    if (K.tocou('b') && v.cd <= 0) { v.dur = tipo ? 1.9 : 0.74; v.salta = v.dur; v.cd = tipo ? 4.4 : 1; K.sfx(tipo ? 'roar' : 'boing'); if (tipo) A.aviso('voa', 'O dragão azul voa por cima de tudo!'); }
    if (K.tocou('v') || K.tecla('v')) { vista = (vista + 1) % 3; A.D.vista = vista; K.sfx('clic'); A.diga(['🎥 De cima', '🎥 De trás', '🎥 De dentro'][vista], 1.5); }
    const arde = K.segura('a') && v.fogo > 0 && !v.seco; if (arde) { v.fogo -= dt / 1.5; if (v.fogo <= 0) { v.fogo = 0; v.seco = 1; } if (v.arde <= 0) K.sfx('guincho'); v.arde = 0.12; v.lab = Math.min(1, (v.lab || 0) + dt * 7); }
    else { v.lab = Math.max(0, (v.lab || 0) - dt * 5); v.fogo = Math.min(1, v.fogo + dt * 0.42); if (v.fogo > 0.35) v.seco = 0; v.arde -= dt; }
    // o que vem na estrada
    v.prox -= vel * dt; v.barr -= vel * dt;
    if (!v.ch && v.prox < 0) {
      if (v.barr < 0 && conta < meta) { v.barr = rnd(1500, 2200) - A.n * 120; v.prox = 400; v.cs.push({ k: Math.random() < 0.5 ? 'muro' : 'buraco', y: L.y0 - 330 }); K.sfx('beep'); }
      else { v.prox = rnd(130, 220) - A.n * 5; const bom = Math.random() < 0.5; v.cs.push({ k: bom ? 'bom' : 'mau', x: rnd(-EST + 40, EST - 40), y: L.y0 - 70, cor: K.esc(CORES), vy: rnd(-90, 30) - A.n * 8, a: rnd(0, 6), on: A.n > 0 ? rnd(20, 60 + A.n * 28) : 20, q: 0, t: 0 }); }
    }
    for (const q of v.cs) {
      if (q.k === 'muro' || q.k === 'buraco') {
        q.y += vel * dt; if (!q.dito && q.y > L.y0 - 300) { q.dito = 1; A.aviso(q.k, q.k === 'muro' ? 'Um muro! Só o camião azul o derruba!' : 'Um buraco! O vermelho salta e o azul voa!', 4); }
        if (q.foi) continue; const d = Math.abs(q.y - y);
        if (q.k === 'muro' && d < T.hy + 16) { q.foi = 1; if (tipo === 1 && v.salta > 0) { K.sfx('whoosh'); A.letra(v.x, y - 110, 'POR CIMA!'); } else if (tipo === 1) { v.bate = 0.3; K.sfx('smash'); A.treme = 16; A.estrela(2); A.letra(v.x, y - 110, 'PUM!'); for (let i = -3; i < 4; i++) A.bum(i * 62, q.y, 7, ['#c9683f', '#e8a078', '#fff'], 300); } else { q.foi = 2; if (perde(A, 'O azul é que derruba muros!', 2)) K.sfx('smash'); A.treme = 14; } }
        else if (q.k === 'buraco' && d < 40 + T.hy * 0.4 && v.salta <= 0) { q.foi = 2; perde(A, tipo ? 'Voa por cima do buraco!' : 'Salta antes do buraco!', 2); } else if (q.k === 'buraco' && q.y > y + 110) { q.foi = 1; A.estrela(1); }
        continue;
      }
      q.t += dt; q.y += (vel + q.vy) * dt; q.x = clamp(q.x + Math.cos(q.a + q.t * 2) * q.on * 2 * dt + (q.k === 'mau' && A.n > 1 && q.y < y - 90 ? clamp(v.x - q.x, -1, 1) * 42 : 0) * dt, -EST + 26, EST - 26);
      const perto = Math.abs(q.x - v.x) < T.wx + 17 && Math.abs(q.y - y) < T.hy + 27 && v.salta <= 0.08;
      if (q.k === 'mau') { const dy = y - T.hy - q.y; if (arde && dy > -10 && dy < T.fy && Math.abs(q.x - v.x) < T.fx * (0.45 + 0.55 * dy / T.fy) + 16) { q.q += dt; if (q.q > 0.2 + A.n * 0.03) { q.k = 'bom'; q.novo = 1; K.sfx('suit'); A.bum(q.x, q.y, 14, ['#4ade80', '#fff', '#ffe066']); A.estrela(1); if (++v.conv % 8 === 0 && A.cura()) A.letra(q.x, q.y - 30, '+❤️'); } } if (perto) { q.fora = 1; if (v.bate > 0) { K.sfx('clong'); A.bum(q.x, q.y, 12, ['#a78bfa', '#fff']); } else if (perde(A, 'Ai! Os roxos picam!', 1)) A.bum(q.x, q.y, 12, ['#a78bfa', '#fff']); } }
      else if (perto) { q.fora = 1; if (conta < meta) mais(A, q.x, q.y - 30); K.sfx('pop'); A.bum(q.x, q.y, 10, [q.cor, '#fff']); }
      if (q.y > L.y1 + 120) q.fora = 1;
    }
    v.cs = v.cs.filter(function (q) { return !q.fora && q.y < L.y1 + 260; });
    if (v.ch) chefe(A, dt, y, T, arde);
    else if (conta >= meta) { if (A.n === 2 || A.n === 4) { v.cs = v.cs.filter(function (q) { return q.k === 'bom'; }); v.ch = { x: 0, y: L.y0 - 160, h: 1, t: 0, st: 'longe', s: 2, tiro: 1.6 }; K.sfx('sirene'); K.diz('O Camião Sucata! Quando ele travar, deita-lhe fogo!', true); A.diga('🚛 CAMIÃO SUCATA! Quando travar, fogo!', 5); } else { K.sfx('tada'); K.chuva(40); parte(A, 3); } }
  }
  function chefe(A, dt, y, T, arde) {
    const c = v.ch; c.t += dt; c.s -= dt; c.toca = Math.max(0, (c.toca || 0) - dt); const longe = L.y0 + (L.d ? 105 : 250), perto = y - T.hy - 175;
    if (c.st === 'amigo') { c.y -= 130 * dt; if (c.s < 0) { K.sfx('tada'); K.chuva(40); parte(A, 3); } return; }
    c.y += ((c.st === 'trava' ? Math.max(longe + 30, perto) : longe) - c.y) * Math.min(1, dt * 3.2); c.x = clamp(c.x + clamp((c.st === 'trava' ? Math.sin(c.t * 1.9) * 150 : v.x) - c.x, -1, 1) * (c.st === 'trava' ? 190 : 120) * dt, -EST + 74, EST - 74);
    if (c.s < 0) { c.st = c.st === 'longe' ? 'trava' : 'longe'; c.s = c.st === 'trava' ? 3 : 3.2; if (c.st === 'trava') K.sfx('horn'); }
    if (c.st === 'longe') { c.tiro -= dt; if (c.tiro < 0) { c.tiro = 1.05 - A.n * 0.07; const a = clamp((v.x - c.x) / 420, -0.6, 0.6); [-0.38, 0, 0.38].forEach(function (i, j) { if (j !== 1 && A.n < 4 && Math.random() < 0.5) return; v.tiros.push({ x: c.x, y: c.y + 70, vx: (a + i) * 330, vy: 330 + A.n * 14, a: 0 }); }); K.sfx('canhao'); } }
    const dy = y - T.hy - (c.y + 60); if (arde && dy > -40 && dy < T.fy && Math.abs(c.x - v.x) < T.fx * 0.6 + 52) { c.h -= dt / (4.2 + A.n * 0.5); c.toca = 0.1; }
    A.chefe = { nome: 'CAMIÃO SUCATA', v: c.h, cor: '#a78bfa' }; if (c.h <= 0) { c.st = 'amigo'; c.s = 2; v.tiros = []; A.chefe = null; A.estrela(5); K.sfx('suit'); A.bum(c.x, c.y, 50); K.diz('O Camião Sucata ficou nosso amigo!', true); return; }
    for (const t of v.tiros) { t.x += t.vx * dt; t.y += t.vy * dt; t.a += dt * 9; if (Math.abs(t.x) > EST - 18) { t.vx *= -1; t.x = clamp(t.x, -EST + 18, EST - 18); } if (Math.abs(t.x - v.x) < T.wx + 13 && Math.abs(t.y - y) < T.hy + 12 && v.salta <= 0.08) { t.fora = 1; K.sfx('boing'); if (v.bate <= 0 && A.dano('Foge dos pneus!')) A.bum(t.x, t.y, 10, ['#444', '#fff']); } if (t.y > L.y1 + 40) t.fora = 1; }
    v.tiros = v.tiros.filter(function (t) { return !t.fora; });
  }

  /* ---------------- 3: o camião vira pista ---------------- */
  function nal() { return tipo ? 3 : 2; }
  function sal(i) { return tipo ? 0.28 + i * 0.235 : 0.36 + i * 0.32; }
  function px(s) { const m = L.d ? 90 : 34; return L.x0 + m + (L.x1 - L.x0 - m * 2) * s; }
  function topo() { return L.d ? -62 : (L.cimo + L.fundo) / 2 - 60; }
  // desce em ondas, e é plana em cima de cada alçapão
  function py(s) { return topo() - 84 * Math.pow(1 - clamp(s / (sal(0) - 0.07), 0, 1), 2) ; }
  // o looping fica depois do último alçapão, e a pista acaba dentro da boca do dragão
  const LA = 0.815, LB = 0.895;
  function pos(s) { const y = py(s); if (s <= LA || s >= LB) return [px(s), y, Math.atan2(py(s + 0.01) - y, px(s + 0.01) - px(s))]; const u = (s - LA) / (LB - LA), R = L.d ? 52 : 34; return [px(s) + Math.sin(u * TAU) * R, y - (1 - Math.cos(u * TAU)) * R, -u * TAU]; }
  function come() { if (v.come > 0) return; const q = v.cs.filter(function (q) { return q.mau && q.st === 'pista' && q.s > 0.8; })[0]; if (q) { q.comer = 1; v.come = 4.5; } else { v.come = 1.1; v.nham = 0.3; K.sfx('clong'); } }
  function pistaPasso(A, dt) {
    A.aviso('p1', 'Carro roxo? Abre o alçapão da cor da luz dele!'); A.aviso('p2', 'Escapou-te um roxo? O dragão come-o! Carrega em COMER!'); v.come = Math.max(0, (v.come || 0) - dt); v.nham = Math.max(0, (v.nham || 0) - dt); v.num = Math.max(0, (v.num || 0) - dt); if (K.tocou('d') || K.tecla('v')) come(); const ids = ['a', 'b', 'c'], N = nal(), meio = (tipo ? 0.021 : 0.026) * (L.d ? 1 : 1.5);
    for (let i = 0; i < 3; i++) { const q = i < N && K.segura(ids[i]); if (q && v.al[i] < 0.1) K.sfx('door'); v.al[i] = clamp(v.al[i] + (q ? 1 : -1) * dt * 9, 0, 1); }
    v.prox -= dt; v.seg += dt; v.cospe = Math.max(0, (v.cospe || 0) - dt); const aperta = Math.min(0.25, v.seg / 160);
    if (v.prox < 0 && conta < meta) { const mau = v.ult < 3 && Math.random() < 0.46; v.ult = mau ? v.ult + 1 : 0; v.prox = (rnd(1.7, 2.4) - A.n * 0.16) * (1 - aperta); v.cs.push({ s: -0.05, mau: mau, i: Math.floor(Math.random() * N), cor: K.esc(CORES), v: (rnd(0.1, 0.13) + A.n * 0.014) * (tipo ? 1 : 1.18), st: 'pista', r: 0 }); K.sfx('vroom'); }
    for (const q of v.cs) {
      if (q.st === 'pista') {
        const s0 = q.s; q.s += q.v * (1 + aperta * 0.5) * dt; for (let i = 0; i < N; i++) { const c = sal(i), den = Math.abs(q.s - c) < meio; if (den && v.al[i] > 0.55) { q.st = 'cai'; q.al = i; q.x = px(q.s); q.y = py(q.s) - 14; q.vy = 30; q.certo = q.mau && q.i === i; if (!q.certo && q.mau) { q.st = 'pula'; q.y0 = 0; q.t = 0; K.sfx('boing'); } else if (!q.mau) K.sfx('whee'); } else if (q.mau && q.i === i && s0 < c && q.s >= c) q.passou = 1; }
        if (q.s > 1 && q.st === 'pista') { q.fora = 1; v.nham = 0.3; if (q.comer) { mais(A, px(1) - 60, py(1) - 120); A.letra(px(1) - 60, py(1) - 150, '😋 NHAM!'); K.sfx('nham'); v.cospe = 0.9; A.bum(px(1) - 30, py(1) - 20, 20, ['#a78bfa', '#fff', '#ffe066']); } else if (q.mau) { perde(A, 'Ai, os picos! Carrega em COMER antes de ele entrar!', 2); A.bum(px(1), py(1) - 20, 14, ['#a78bfa', '#555']); } else { mais(A, px(1) - 40, py(1) - 70); K.sfx('coin'); v.cospe = 0.5; A.bum(px(1), py(1) - 20, 12, [q.cor, '#fff', '#ffe066']); } }
      } else if (q.st === 'pula') { q.t += dt; q.s += q.v * dt; if (q.t > 0.5) q.st = 'pista'; }
      else { q.vy += 900 * dt; q.y += q.vy * dt; q.r += dt * 6; if (q.y > topo() + 104) { q.fora = 1; K.sfx('splash'); A.bum(q.x, topo() + 96, 18, ['#fff', '#dff6ff', TAMPA[q.al][0]], 190); if (q.certo) { mais(A, q.x, topo() + 60); A.letra(q.x, topo() + 30, '✨ LIMPINHO!'); K.sfx('suit'); } else perde(A, 'Ó! Esse era bom!', 2); } }
    }
    v.cs = v.cs.filter(function (q) { return !q.fora; });
    if (conta >= meta) { v.cs = []; v.cospe = 9; A.ganha(A.n === 4 ? '🐲 CAMPEÃO DRAGÃO!' : '🏁 PISTA CHEIA!', 'Boa! A pista do dragão está cheia de carros bons!'); }
  }

  function botoes(A) {
    if (intro > 0) return [];
    if (p === 1) return [{ id: 'a', ic: '🚗', cor: '#fca5a5', nome: 'DISPARA', carga: v.carga / 6, apagado: !v.carga }, { id: 'b', ic: '🌀', cor: '#7dd3fc', nome: 'PIRUETA', apagado: v.n.cd > 0 }];
    if (p === 2) return [{ id: 'a', ic: '🔥', cor: tipo ? '#bfdbfe' : '#fecaca', nome: 'FOGO', carga: v.fogo, apagado: !!v.seco }, { id: 'b', ic: tipo ? '🪽' : '⤴️', cor: '#fde68a', nome: tipo ? 'VOA' : 'SALTA', apagado: v.cd > 0 }, { id: 'c', ic: '🔁', cor: CAM[1 - tipo].cor, nome: CAM[1 - tipo].n }, { id: 'v', ic: '🎥', cor: '#e9d5ff', nome: 'VISTA' }];
    const l = []; for (let i = 0; i < nal(); i++) { const e = A.noEcra(px(sal(i)), 0); l.push({ id: ['a', 'b', 'c'][i], ic: '⬇️', cor: TAMPA[i][0], r: A.deit() ? 0.72 : 0.68, p: [e[0], A.deit() ? G.H - K.sa.b - 50 : G.H * 0.78], nome: ['AMARELO', 'VERDE', 'ROSA'][i] }); } const e = A.noEcra(px(1) + (L.d ? 10 : -4), 0); l.push({ id: 'd', ic: '🐲', cor: '#fb923c', r: A.deit() ? 0.72 : 0.68, p: [e[0], A.deit() ? G.H - K.sa.b - 50 : G.H * 0.78], nome: 'COMER', apagado: v.come > 0, carga: 1 - (v.come || 0) / 4.5 }); return l;
  }

  /* ---------------- desenhos ---------------- */
  function picos(c, x0, x1, y, h, cor) { const n = 6, d = (x1 - x0) / n; for (let i = 0; i < n; i++) K.poli(c, [[x0 + i * d, y], [x0 + (i + 0.5) * d, y - h], [x0 + (i + 1) * d, y]], cor); }
  // carrinho de lado, virado para a direita, rodas em y = 0
  function carro(c, x, y, a, cor, z, mau, luz) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); const g = c.createLinearGradient(0, -30, 0, -2), b = mau ? '#6d4bb8' : cor; g.addColorStop(0, K.tom(b, 1.35)); g.addColorStop(0.5, b); g.addColorStop(1, K.tom(b, 0.55)); if (mau) picos(c, -22, 14, -26, 9, '#d8cff0');
    c.fillStyle = g; c.beginPath(); c.moveTo(-33, -6); c.lineTo(-34, -17); c.quadraticCurveTo(-22, -18, -14, -28); c.quadraticCurveTo(2, -32, 12, -18); c.quadraticCurveTo(32, -16, 35, -6); c.closePath(); c.fill(); c.strokeStyle = K.tom(b, 0.4); c.lineWidth = 1.6; c.stroke();
    K.poli(c, [[-11, -18], [-7, -26], [1, -27], [8, -18]], '#cdeefb'); if (mau) { K.poli(c, [[16, -17], [27, -13], [18, -10]], '#ff3b3b'); if (luz) { K.circ(c, -4, -42, 13, 'rgba(255,255,255,.35)'); K.circ(c, -4, -42, 10, luz, '#fff', 2.5); } } else { c.fillStyle = '#fff'; c.fillRect(-30, -12, 60, 2.6); K.poli(c, [[-36, -24], [-24, -24], [-26, -17], [-33, -17]], K.tom(b, 0.6)); }
    [-20, 21].forEach(function (w) { K.circ(c, w, -5, 7.5, '#1d2026'); K.circ(c, w, -5, 4, mau ? '#8b7fb0' : '#ffd23f'); }); c.restore();
  }
  // carrinho visto de cima, virado para cima
  function carroCima(c, x, y, a, cor, mau, t, z) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(z || 1, z || 1); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(4, 6, 23, 33, 0, 0, TAU); c.fill(); const b = mau ? '#6d4bb8' : cor;
    if (mau) for (let i = 0; i < 4; i++) { K.poli(c, [[-16, -22 + i * 13], [-28, -17 + i * 13], [-16, -12 + i * 13]], '#d8cff0'); K.poli(c, [[16, -22 + i * 13], [28, -17 + i * 13], [16, -12 + i * 13]], '#d8cff0'); }
    [[-17, -18], [17, -18], [-17, 17], [17, 17]].forEach(function (w) { K.caixa(c, w[0] - 4, w[1] - 7, 8, 14, 3, '#1d2026'); }); const g = c.createLinearGradient(-17, 0, 17, 0); g.addColorStop(0, K.tom(b, 0.65)); g.addColorStop(0.5, K.tom(b, 1.2)); g.addColorStop(1, K.tom(b, 0.65)); c.fillStyle = g; K.rr(c, -16, -30, 32, 60, 11); c.fill();
    if (mau) { K.poli(c, [[-13, -25], [-3, -20], [-12, -17]], '#ff3b3b'); K.poli(c, [[13, -25], [3, -20], [12, -17]], '#ff3b3b'); } else { c.fillStyle = '#fff'; c.fillRect(-5, -29, 3.4, 58); c.fillRect(2, -29, 3.4, 58); } K.caixa(c, -11, -10, 22, 25, 7, '#243044'); K.caixa(c, -9, -11, 18, 8, 3, '#bfe8fb'); void t; c.restore();
  }
  function asa(c, l, ab, cor, esc) { c.save(); c.scale(l, 1); K.poli(c, [[26, -18], [26 + 62 * ab, -42], [26 + 84 * ab, -8], [26 + 58 * ab, -6], [26 + 60 * ab, 20], [26 + 34 * ab, 8], [26, 32]], cor, esc, 3); c.restore(); }
  // camião dragão visto de cima (virado para cima); ab = asas abertas 0..1
  function camiaoCima(c, x, y, a, tp, ab, n, t) {
    const T = CAM[tp]; c.save(); c.translate(x, y); c.rotate(a); c.scale(T.z, T.z); asa(c, 1, 0.3 + ab * 0.9, K.tom(T.cor, 1.25), T.esc); asa(c, -1, 0.3 + ab * 0.9, K.tom(T.cor, 1.25), T.esc);
    [-34, 34].forEach(function (w) { [-30, 24, 50].forEach(function (q) { K.caixa(c, w - 7, q - 11, 14, 22, 4, '#17191f'); }); }); K.caixa(c, -32, -22, 64, 92, 8, '#3a3f4b', T.esc, 4); c.fillStyle = '#525a69'; c.fillRect(-25, -16, 9, 80); c.fillRect(16, -16, 9, 80);
    if (tp === 0) { c.save(); c.translate(0, 32); c.scale(0.5, 0.5); camiaoCima(c, 0, 0, 0, 1, ab * 0.5, n, t); c.restore(); } else for (let i = 0; i < Math.min(4, n); i++) carroCima(c, i % 2 ? 13 : -13, 4 + (i >> 1) * 36, 0, CORES[i * 2 % 7], false, t, 0.52);
    // cabeça de dragão
    const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, K.tom(T.cor, 0.6)); g.addColorStop(0.5, K.tom(T.cor, 1.3)); g.addColorStop(1, K.tom(T.cor, 0.6)); K.poli(c, [[-20, -38], [-38, -14], [-12, -26]], '#fff0c8', '#a8824a', 2); K.poli(c, [[20, -38], [38, -14], [12, -26]], '#fff0c8', '#a8824a', 2);
    c.fillStyle = g; c.beginPath(); c.moveTo(-28, -18); c.quadraticCurveTo(-34, -46, -18, -58); c.quadraticCurveTo(-16, -82, 0, -84); c.quadraticCurveTo(16, -82, 18, -58); c.quadraticCurveTo(34, -46, 28, -18); c.closePath(); c.fill(); c.strokeStyle = T.esc; c.lineWidth = 3; c.stroke();
    K.caixa(c, -17, -36, 34, 14, 5, '#bfe8fb', T.esc, 2); for (let i = 0; i < 3; i++) K.poli(c, [[-5, -40 - i * 10], [0, -51 - i * 10], [5, -40 - i * 10]], '#ffe066'); [-1, 1].forEach(function (s) { K.circ(c, s * 17, -54, 7, '#fff7c2', T.esc, 2); K.circ(c, s * 17, -56, 3.2, '#111'); K.circ(c, s * 6, -77, 2.4, T.esc); }); c.restore();
  }
  // cabeça de dragão de lado, virada para a direita
  function cabeca(c, x, y, z, tp, boca, parte) {
    const T = CAM[tp]; c.save(); c.translate(x, y); c.scale(parte ? -z : z, z); if (parte === 1) { const q = boca * 0.3, e = [52 * Math.cos(q) - 12 * Math.sin(q), 52 * Math.sin(q) + 12 * Math.cos(q)]; K.poli(c, [[-30, -6], [50, 2], e, [-26, 26]], '#4a0d16'); K.poli(c, [[-20, 16], [e[0] * 0.5, e[1] * 0.62 + 4], [e[0] * 0.82, e[1] * 0.86], [-20, 26]], '#ff6f7d'); }
    if (parte !== 1) { K.poli(c, [[-16, -34], [-48, -62], [-34, -28]], '#fff0c8', '#a8824a', 2); K.poli(c, [[0, -38], [-22, -72], [-14, -34]], '#fff0c8', '#a8824a', 2); const g = c.createLinearGradient(0, -42, 0, 34); g.addColorStop(0, K.tom(T.cor, 1.3)); g.addColorStop(1, K.tom(T.cor, 0.6)); c.fillStyle = g; }
    if (parte === 1) c.fillStyle = K.tom(T.cor, 0.8); if (parte !== 2) { c.save(); c.rotate(boca * 0.3); c.beginPath(); c.moveTo(-30, 8); c.lineTo(52, 12); c.quadraticCurveTo(54, 24, 36, 26); c.lineTo(-26, 30); c.closePath(); c.fill(); c.strokeStyle = T.esc; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 4; i++) K.poli(c, [[8 + i * 12, 11], [13 + i * 12, 2], [18 + i * 12, 12]], '#fff'); c.restore(); }
    if (parte === 1) { c.restore(); return; } c.strokeStyle = T.esc; c.lineWidth = 3; c.beginPath(); c.moveTo(-44, 24); c.quadraticCurveTo(-52, -36, -8, -40); c.quadraticCurveTo(16, -38, 26, -20); c.quadraticCurveTo(60, -20, 64, 0); c.quadraticCurveTo(62, 10, 50, 10); c.lineTo(-14, 10); c.closePath(); c.fill(); c.stroke();
    for (let i = 0; i < 4; i++) K.poli(c, [[6 + i * 12, 10], [11 + i * 12, 19], [16 + i * 12, 10]], '#fff'); K.circ(c, 2, -18, 10, '#fff7c2', T.esc, 2); K.circ(c, 5, -17, 4.6, '#111'); K.circ(c, 54, -9, 3, T.esc); c.restore();
  }
  function naveD(c, n, t) {
    c.save(); c.translate(n.x, n.y); c.rotate(n.inc); if (n.rola > 0) { c.scale(1, Math.cos((0.55 - n.rola) / 0.55 * TAU) || 0.05); K.circ(c, 0, 0, 58, 'rgba(125,211,252,.25)', '#7dd3fc', 3); }
    K.poli(c, [[-46, -9], [-74 - Math.sin(t * 40) * 9, 0], [-46, 9]], '#ffb020'); K.poli(c, [[-46, -5], [-60, 0], [-46, 5]], '#fff3b0'); K.poli(c, [[-44, -8], [-58, -36], [-24, -14]], '#ef4444', '#7f1d1d', 2); const g = c.createLinearGradient(0, -24, 0, 22); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#cfd8e6'); g.addColorStop(1, '#6f7c92'); c.fillStyle = g; c.beginPath(); c.moveTo(-48, -12); c.quadraticCurveTo(0, -28, 62, 0); c.quadraticCurveTo(10, 24, -48, 13); c.closePath(); c.fill(); c.strokeStyle = '#3f4a5e'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#8fdcff'; c.beginPath(); c.ellipse(6, -14, 21, 15, 0, Math.PI, 0); c.fill(); K.circ(c, 6, -18, 7.5, '#e8b48c'); c.fillStyle = '#4a2f1d'; c.beginPath(); c.arc(6, -20, 7.5, Math.PI, 0); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.ellipse(6, -14, 21, 15, 0, Math.PI, 0); c.stroke(); K.caixa(c, -18, 8, 74, 15, 6, '#39435a', '#1d2433', 2); if (v.carga) carro(c, 30, 21, 0, CORES[v.carga % 7], 0.5); K.poli(c, [[-30, 2], [-52, 30], [-4, 10]], '#ef4444', '#7f1d1d', 2); c.restore();
  }
  // os marotos da parte 1 são carros roxos voadores (o Isaac: "isso não parece um carro roxo, parece um drone")
  function voador(c, q, t) {
    const am = q.st === 'amigo', z = q.forte ? 1.3 : 1.05; c.save(); c.translate(q.x + (q.toca ? rnd(-3, 3) : 0), q.y); c.scale(am ? z : -z, z); c.rotate(Math.sin(t * 5 + q.t) * 0.06);
    K.poli(c, [[-38, 2], [-60 - Math.sin(t * 38) * 8, 6], [-38, 11]], am ? '#7dd3fc' : '#c084fc'); K.poli(c, [[-8, 4], [-34, 26], [-16, 26], [14, 6]], am ? '#bbf7d0' : '#4a2f8f', '#241a3d', 2);
    carro(c, 0, 16, 0, CORES[q.ci], 1.05, !am);
    K.poli(c, [[-8, 4], [-30, -6], [-18, -8], [6, 3]], am ? '#dcfce7' : '#8f6fe0', '#241a3d', 2); c.restore(); if (am) K.emoji(c, '💚', q.x, q.y - 48, 24);
  }
  function calha(c, x0, y0, x1, y1, cor) { c.lineCap = 'butt'; c.strokeStyle = K.tom(cor, 0.5); c.lineWidth = 15; c.beginPath(); c.moveTo(x0, y0 + 6); c.lineTo(x1, y1 + 6); c.stroke(); c.strokeStyle = cor; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, y0 + 2); c.lineTo(x1, y1 + 2); c.stroke(); }

  function pintaNave(c, t) {
    const yb = L.fundo - 26, w = L.x1 - L.x0; calha(c, L.x0 - 20, yb, L.x1 + 20, yb, '#ff8a2a'); c.fillStyle = '#ffd9a8'; const o = (A.tt * 190) % 60; for (let x = L.x0 - o; x < L.x1; x += 60) c.fillRect(x, yb - 2, 26, 3); void w;
    for (const b of v.bocas) { c.strokeStyle = 'rgba(255,138,42,.85)'; c.lineWidth = b.r * 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(b.x + 16, b.y); c.quadraticCurveTo(b.x + 78, b.y, b.x + 78, yb); c.stroke(); c.strokeStyle = 'rgba(255,214,160,.8)'; c.lineWidth = 5; c.stroke(); c.lineCap = 'butt'; c.save(); c.translate(b.x, b.y); c.fillStyle = b.cor; c.beginPath(); c.ellipse(0, 0, 18, b.r + 9, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#131722'; c.beginPath(); c.ellipse(-2, 0, 12, b.r, 0, 0, TAU); c.fill(); if (b.ab < 1) { c.fillStyle = '#9aa3b2'; c.save(); c.beginPath(); c.ellipse(-2, 0, 13, b.r, 0, 0, TAU); c.clip(); const h = b.r * (1 - b.ab); c.fillRect(-20, -b.r, 40, h); c.fillRect(-20, b.r - h, 40, h); c.restore(); } if (b.luz) K.circ(c, 0, 0, b.r * 1.5, 'rgba(255,240,140,' + b.luz + ')'); c.restore(); }
    for (const f of v.feitos) carro(c, f.x, yb, 0, f.cor, 0.85);
    for (const f of v.ferros) { const y = f.yy || f.y; [[L.y0 - 20, y - f.g / 2], [y + f.g / 2, yb - 8]].forEach(function (q) { if (q[1] < q[0]) return; K.caixa(c, f.x - 20, q[0], 40, q[1] - q[0], 5, '#7c5a48', '#33231b', 3); c.strokeStyle = '#b88a6c'; c.lineWidth = 3; for (let u = q[0] + 14; u < q[1] - 8; u += 34) { c.beginPath(); c.moveTo(f.x - 15, u); c.lineTo(f.x + 15, u + 18); c.stroke(); } }); [y - f.g / 2, y + f.g / 2].forEach(function (u) { K.caixa(c, f.x - 27, u - 8, 54, 16, 4, '#facc15', '#33231b', 3); }); }
    for (const q of v.cs) carro(c, q.x, q.y + 10, 0, q.cor, 0.85); for (const q of v.maus) voador(c, q, t); for (const q of v.tiros) { K.circ(c, q.x, q.y, 13, 'rgba(192,132,252,.4)'); K.circ(c, q.x, q.y, 8, '#e9d5ff', '#9333ea', 3); }
    if (!(A.inv > 0 && A.fase === 'joga' && Math.sin(t * 30) > 0.3)) naveD(c, v.n, t);
  }
  function alto() { return v.salta > 0 ? (tipo ? Math.min(1, v.salta * 3.5, (v.dur - v.salta) * 3.5) : Math.sin((0.74 - v.salta) / 0.74 * Math.PI)) : 0; }
  // labareda do dragão: bolas de fogo que crescem da boca até ao fim do alcance; pr(x, distância) diz onde e de que tamanho
  const FOGO = ['#ff3b1a', '#ff7a1a', '#ffb020', '#fff3b0'];
  function labareda(c, pr, x, d0, alc, larg, u, t) { for (let k = 0; k < 4; k++) for (let i = 1; i <= 15; i++) { const f = ((i / 15 + t * 2.3) % 1) * u, a = Math.sin(i * 7.3 + t * 21 + k) * (1 - k * 0.22), q = pr(x + a * larg * (0.1 + 0.42 * f), d0 + alc * f); if (!q) continue; c.globalAlpha = (1 - f * 0.55) * 0.85; K.circ(c, q[0], q[1], (7 + larg * 0.36 * f) * (1.1 - k * 0.24) * q[2], FOGO[k]); } c.globalAlpha = 1; }
  function fogoLado(c, x, y, z, t) { labareda(c, function (a, d) { return [x + d * z, y + a * z, z]; }, 0, 0, 120, 46, 1, t); }
  // a estrada em perspetiva: vista 1 é de trás do camião, vista 2 é de dentro
  function pinta3D(c, t, W, H) {
    const T = A.T, dn = vista === 2, d = A.deit(), hz = H * (d ? 0.3 : 0.27), yt = dn ? H * 1.02 : A.noEcra(0, yc())[1] + (d ? 14 : 30), s0 = (d ? H / 420 : W / 560) * (dn ? 1.9 : 1), D0 = dn ? 150 : 300, al = alto(), ch = (yt - hz) / s0 * (1 + al * 0.35), cx = v.x * (dn ? 1 : 0.8), y0 = yc();
    const pr = function (x, q, h) { const z = q + D0; if (z < 30) return null; const k = s0 * D0 / z; return [W / 2 + (x - cx) * k, hz + (ch - (h || 0)) * k, k]; }, fita = function (xa, xb, da, db, cor) { da = Math.max(da, 32 - D0); if (db <= da) return; const a = pr(xa, da), b = pr(xb, da), e = pr(xb, db), f = pr(xa, db); K.poli(c, [[a[0], a[1]], [b[0], b[1]], [e[0], e[1]], [f[0], f[1]]], cor); };
    U.ceu(c, W, hz + 4, T.ceu, T.noite, t); U.montes(c, W, hz + 3, hz + 3, H * 0.16, cx * 0.3, T.monte, A.n); c.fillStyle = T.relva; c.fillRect(0, hz, W, H - hz); const LONGE = 2600; fita(-EST - 16, EST + 16, 32 - D0, LONGE, '#f4f4f4'); fita(-EST, EST, 32 - D0, LONGE, T.est);
    for (let q = Math.floor((-D0 + v.d) / 80); q * 80 - v.d < 1500; q++) { const a = q * 80 - v.d; if (q & 1) { fita(-EST - 16, -EST, a, a + 80, '#ef4444'); fita(EST, EST + 16, a, a + 80, '#ef4444'); } fita(-80, -74, a, a + 42, '#dfe3ea'); fita(74, 80, a, a + 42, '#dfe3ea'); }
    const l = []; for (let i = Math.floor((-D0 + v.d) / 150); i * 150 - v.d < 1900; i++) for (let k = -1; k < 2; k += 2) l.push({ k: 'arv', x: k * (EST + 90 + U.hz(i, k + 3) * 240), d: i * 150 - v.d, i: i });
    v.cs.forEach(function (q) { l.push({ k: q.k, q: q, x: q.x || 0, d: y0 - q.y }); }); v.tiros.forEach(function (q) { l.push({ k: 'pneu', q: q, x: q.x, d: y0 - q.y }); }); if (v.ch) l.push({ k: 'chefe', q: v.ch, x: v.ch.x, d: y0 - v.ch.y }); if (!dn) l.push({ k: 'nos', x: v.x, d: 0 }); l.sort(function (a, b) { return b.d - a.d; });
    for (const o of l) {
      if (dn && o.d < CAM[tipo].hy * 0.4 && o.k !== 'buraco') continue; const q = pr(o.x, o.d); if (!q || o.d > 2300) continue; c.save(); c.translate(q[0], q[1]); c.scale(q[2], q[2]);
      if (o.k === 'arv') { if (T.noite) K.circ(c, 0, -60, 7, '#ffe9a0'); else if (A.n === 1) K.emoji(c, '🌵', 0, -45, 100); else if (A.n === 2) { K.poli(c, [[-60, 0], [-18, -80], [18, -80], [60, 0]], '#3a2529'); K.circ(c, 0, -80, 18, '#ff7a2f'); } else U.arvore(c, 0, 0, 150 + U.hz(o.i, 4) * 60, A.n === 3 ? '#dbeaf7' : '#4d9440', A.n === 3 ? 'pinho' : ''); }
      else if (o.k === 'bom' || o.k === 'mau') { if (o.k === 'bom') { c.fillStyle = 'rgba(120,255,160,.38)'; c.beginPath(); c.ellipse(0, 0, 46, 17, 0, 0, TAU); c.fill(); K.emoji(c, '⭐', 0, -52, 22); } carroTras(c, o.q.cor, o.k === 'mau'); }
      else if (o.k === 'pneu') { K.circ(c, 0, -19, 19, '#22252d', '#666', 3); K.circ(c, 0, -19, 9, '#c8ccd6'); }
      else if (o.k === 'chefe') { const am = o.q.st === 'amigo'; if (o.q.toca) c.translate(rnd(-4, 4), 0); K.caixa(c, -66, -26, 30, 30, 6, '#17191f'); K.caixa(c, 36, -26, 30, 30, 6, '#17191f'); K.caixa(c, -62, -150, 124, 134, 12, am ? '#4ade80' : '#6b5a8e', '#2a2140', 5); K.caixa(c, -48, -60, 96, 32, 8, '#2a2140'); for (let i = 0; i < 7; i++) K.poli(c, [[-42 + i * 12, -60], [-36 + i * 12, -46], [-30 + i * 12, -60]], '#fff'); [-28, 28].forEach(function (x) { K.circ(c, x, -100, 17, am ? '#fff' : '#ff4040', '#2a2140', 3); K.circ(c, x, -98, 7, '#111'); }); if (o.q.st === 'trava') K.letra(c, '🔥 AGORA!', 0, -176, 34, '#ffe066'); if (am) K.emoji(c, '💚', 0, -180, 46); }
      else if (o.k === 'nos') { c.restore(); c.save(); const g = pr(v.x, 0); c.translate(g[0], g[1]); c.scale(g[2], g[2]); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, 50 * CAM[tipo].z, 12, 0, 0, TAU); c.fill(); if (!(A.inv > 0 && A.fase === 'joga' && Math.sin(t * 30) > 0.3)) { c.translate(0, -al * 78); c.rotate(v.inc); if (v.lab > 0) { c.restore(); labareda(c, function (x, z) { return pr(x, z, 46 + al * 78); }, v.x, 30, CAM[tipo].fy + 30, CAM[tipo].fx * 2, v.lab, t); c.save(); c.translate(g[0], g[1]); c.scale(g[2], g[2]); c.translate(0, -al * 78); c.rotate(v.inc); } camiaoTras(c, tipo, al); } }
      c.restore();
      if (o.k === 'buraco') { fita(-EST, EST, o.d - 40, o.d + 40, '#0c0d14'); fita(-EST, EST, o.d - 50, o.d - 40, '#facc15'); fita(-EST, EST, o.d + 40, o.d + 50, '#facc15'); } else if (o.k === 'muro' && o.q.foi !== 1) { const a = pr(-EST, o.d), b = pr(EST, o.d), h = 66 * a[2]; K.caixa(c, a[0], a[1] - h, b[0] - a[0], h, 3, '#c9683f', '#6e2f17', 2); c.strokeStyle = '#efc3a8'; c.lineWidth = Math.max(1, 2 * a[2]); for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(a[0], a[1] - h * i / 3); c.lineTo(b[0], a[1] - h * i / 3); c.stroke(); } K.letra(c, '🔵 SÓ O AZUL!', (a[0] + b[0]) / 2, a[1] - h / 2, Math.max(9, 34 * a[2]), '#9cc8ff'); }
    }
    if (dn) {
      const z = Math.min(W / 700, H / 420), B = CAM[tipo], j = v.inc * 90; if (v.lab > 0) labareda(c, function (x, q) { return pr(x, q, 30); }, v.x, 40, B.fy + 40, B.fx * 2, v.lab, t);
      c.save(); c.translate(W / 2 + j, H * (d ? 0.86 : 0.7)); c.scale(z, z); [-1, 1].forEach(function (k) { K.poli(c, [[k * 96, 10], [k * 150, -96], [k * 128, 16]], '#fff0c8', '#a8824a', 3); K.circ(c, k * 62, -8, 20, B.cor, B.esc, 4); }); c.fillStyle = B.cor; c.beginPath(); c.moveTo(-130, 80); c.quadraticCurveTo(-110, -6, -44, -22); c.quadraticCurveTo(0, -60, 44, -22); c.quadraticCurveTo(110, -6, 130, 80); c.fill(); c.strokeStyle = B.esc; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 3; i++) K.poli(c, [[-9, 20 - i * 20], [0, -6 - i * 20], [9, 20 - i * 20]], '#ffe066'); c.restore();
      const yb = H * (d ? 0.97 : 0.8); c.fillStyle = '#1b1f2a'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, yb - 6 * z); c.quadraticCurveTo(W / 2, yb - 34 * z, W, yb - 6 * z); c.lineTo(W, H); c.fill(); c.strokeStyle = B.cor; c.lineWidth = 5 * z; c.beginPath(); c.moveTo(0, yb - 6 * z); c.quadraticCurveTo(W / 2, yb - 34 * z, W, yb - 6 * z); c.stroke();
      c.save(); c.translate(W / 2, yb + 22 * z); c.scale(z, z); c.rotate(v.inc * 4); c.strokeStyle = '#0d0f16'; c.lineWidth = 15; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke(); c.strokeStyle = '#3a4254'; c.lineWidth = 6; c.stroke(); c.lineWidth = 11; c.beginPath(); c.moveTo(-60, 0); c.lineTo(60, 0); c.stroke(); K.circ(c, 0, 0, 17, B.cor, '#fff', 3); [-1, 1].forEach(function (k) { K.circ(c, k * 55, -28, 14, '#e8b48c', '#b9835c', 2); }); c.restore();
    }
    for (const q of A.po) { const e = pr(q.x, y0 - q.y, 30); if (!e || e[2] > s0 * 2.5) continue; c.globalAlpha = Math.min(1, (1 - q.t / q.d) * 2); if (q.let) K.letra(c, q.let, e[0], e[1], Math.max(14, q.r * e[2]), q.cor); else K.circ(c, e[0], e[1], q.r * e[2], q.cor); } c.globalAlpha = 1;
  }
  function carroTras(c, cor, mau) { const b = mau ? '#6d4bb8' : cor; if (mau) picos(c, -20, 20, -32, 12, '#d8cff0'); K.caixa(c, -23, -13, 11, 14, 3, '#17191f'); K.caixa(c, 12, -13, 11, 14, 3, '#17191f'); K.poli(c, [[-13, -36], [13, -36], [19, -22], [-19, -22]], '#bfe8fb', K.tom(b, 0.5), 2); K.caixa(c, -22, -24, 44, 17, 6, b, K.tom(b, 0.45), 2); if (mau) { K.poli(c, [[-18, -21], [-5, -16], [-16, -12]], '#ff3b3b'); K.poli(c, [[18, -21], [5, -16], [16, -12]], '#ff3b3b'); } else { K.caixa(c, -19, -20, 8, 6, 2, '#ff4d4d'); K.caixa(c, 11, -20, 8, 6, 2, '#ff4d4d'); } }
  // camião dragão visto de trás; o vermelho leva o azul às costas
  function camiaoTras(c, tp, ab, mini) {
    const T = CAM[tp], n = Math.min(4, conta); c.save(); if (!mini) c.scale(T.z, T.z); [-1, 1].forEach(function (k) { c.save(); c.scale(k, 1); K.poli(c, [[30, -62], [74 + ab * 46, -92 - ab * 26], [92 + ab * 52, -52 - ab * 10], [66 + ab * 30, -50], [30, -34]], K.tom(T.cor, 1.25), T.esc, 3); c.restore(); K.poli(c, [[k * 14, -112], [k * 34, -142], [k * 26, -104]], '#fff0c8', '#a8824a', 2); K.caixa(c, k * 33 - 9, -24, 18, 27, 5, '#17191f'); });
    K.caixa(c, -28, -116, 56, 60, 20, T.cor, T.esc, 3); for (let i = 0; i < 3; i++) K.poli(c, [[-6, -92 - i * 12], [0, -108 - i * 12], [6, -92 - i * 12]], '#ffe066'); K.caixa(c, -36, -66, 72, 50, 7, K.tom(T.cor, 0.85), T.esc, 4); K.caixa(c, -29, -60, 58, 16, 4, '#2c313c'); K.caixa(c, -31, -32, 12, 9, 3, '#ff5555'); K.caixa(c, 19, -32, 12, 9, 3, '#ff5555');
    if (tp === 0 && !mini) { c.translate(0, -62); c.scale(0.62, 0.62); camiaoTras(c, 1, ab, true); } else for (let i = 0; i < n; i++) { c.save(); c.translate(i % 2 ? 15 : -15, -60 - (i >> 1) * 20); c.scale(0.58, 0.58); carroTras(c, CORES[i * 2 % 7], false); c.restore(); } c.restore();
  }
  function pintaEstrada(c, t) {
    const T = A.T, y = yc(), h = L.y1 - L.y0; c.fillStyle = T.relva; c.fillRect(L.x0 - 20, L.y0 - 20, L.x1 - L.x0 + 40, h + 40);
    for (let i = Math.floor((L.y0 - 60 - v.d) / 120); i * 120 + v.d < L.y1 + 90; i++) for (let l = -1; l < 2; l += 2) { const yy = i * 120 + v.d, x = l * (EST + 70 + U.hz(i, l + 3) * 230); if (T.noite) K.circ(c, x, yy, 2 + U.hz(i, 5) * 2, '#ffe9a0'); else if (A.n === 1) K.emoji(c, '🌵', x, yy, 54); else if (A.n === 2) { K.circ(c, x, yy, 24 + U.hz(i, 4) * 18, '#3a2529'); K.circ(c, x, yy, 11, '#ff7a2f'); } else { const r = 30 + U.hz(i, 4) * 16; K.circ(c, x + 6, yy + 8, r, 'rgba(0,0,0,.18)'); K.circ(c, x, yy, r, A.n === 3 ? '#c8ddf0' : '#4d9440'); K.circ(c, x - 7, yy - 7, r * 0.6, A.n === 3 ? '#fff' : '#6bb558'); } }
    c.fillStyle = K.tom(T.est, 0.7); c.fillRect(-EST - 14, L.y0 - 20, EST * 2 + 28, h + 40); c.fillStyle = T.est; c.fillRect(-EST, L.y0 - 20, EST * 2, h + 40); for (let yy = L.y0 - 80 + v.d % 80; yy < L.y1 + 40; yy += 80) { c.fillStyle = (Math.round((yy - v.d) / 80) & 1) ? '#ef4444' : '#fff'; c.fillRect(-EST - 14, yy, 12, 80); c.fillRect(EST + 2, yy, 12, 80); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-80, yy, 6, 42); c.fillRect(74, yy, 6, 42); }
    for (const q of v.cs) if (q.k === 'buraco') { c.fillStyle = '#0c0d14'; c.fillRect(-EST, q.y - 40, EST * 2, 80); c.fillStyle = '#facc15'; for (let x = -EST; x < EST; x += 40) { c.fillRect(x, q.y - 50, 22, 10); c.fillRect(x, q.y + 40, 22, 10); } K.letra(c, 'SALTA OU VOA!', 0, q.y, 34, '#ff9a9a'); } else if (q.k === 'muro' && q.foi !== 1) { K.caixa(c, -EST, q.y - 24, EST * 2, 48, 4, '#c9683f', '#6e2f17', 3); c.strokeStyle = '#efc3a8'; c.lineWidth = 2.5; for (let i = -6; i < 6; i++) c.strokeRect(i * 39 + 2, q.y - 22 + (i & 1) * 0, 39, 22), c.strokeRect(i * 39 + 20, q.y, 39, 22); K.letra(c, '🔵 SÓ O AZUL!', 0, q.y, 34, '#9cc8ff'); }
    for (const q of v.cs) if (q.k === 'bom' || q.k === 'mau') { const a = Math.cos(q.a + q.t * 2) * 0.1; if (q.k === 'bom') K.circ(c, q.x, q.y, 39 + Math.sin(t * 6) * 3, 'rgba(120,255,160,.3)', '#86efac', 3); carroCima(c, q.x, q.y, a, q.cor, q.k === 'mau', t); if (q.q > 0 && q.k === 'mau') K.circ(c, q.x, q.y, 30, 'rgba(255,220,120,.5)'); }
    if (v.ch) { const q = v.ch; c.save(); c.translate(q.x + (q.toca ? rnd(-4, 4) : 0), q.y); const am = q.st === 'amigo'; [-64, 64].forEach(function (w) { [-46, 0, 44].forEach(function (u) { K.caixa(c, w - 12, u - 17, 24, 34, 6, '#17191f'); }); }); K.caixa(c, -58, -72, 116, 138, 12, am ? '#4ade80' : '#6b5a8e', '#2a2140', 5); for (let i = 0; i < 5; i++) K.caixa(c, -48 + (i * 37) % 70, -62 + i * 19, 32, 15, 3, ['#9a7b5a', '#8893a6', '#a8603c'][i % 3], '#2a2140', 2); K.caixa(c, -46, 30, 92, 32, 8, '#2a2140'); [-24, 24].forEach(function (x) { K.circ(c, x, 46, 11, am ? '#fff' : '#ff4040'); K.circ(c, x, 47, 5, '#111'); }); if (q.st === 'trava') { K.circ(c, -44, 70, 9, '#ff2020'); K.circ(c, 44, 70, 9, '#ff2020'); K.letra(c, '🔥 AGORA!', 0, -92, 28, '#ffe066'); } if (am) K.emoji(c, '💚', 0, -96, 38); c.restore(); }
    for (const q of v.tiros) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); K.circ(c, 0, 0, 17, '#22252d', '#555', 3); K.circ(c, 0, 0, 8, '#c8ccd6'); c.restore(); }
    const al = alto(), bt = v.bate > 0 ? Math.sin((0.3 - v.bate) / 0.3 * Math.PI) : 0; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(v.x + 6 + al * 22, y + 10 + al * 46, CAM[tipo].wx + 14, CAM[tipo].hy + 8, 0, 0, TAU); c.fill(); if (bt) K.circ(c, v.x, y - CAM[tipo].hy, 50 * bt + 10, 'rgba(255,240,150,.5)', '#fff', 3);
    if (!(A.inv > 0 && A.fase === 'joga' && Math.sin(t * 30) > 0.3)) { c.save(); c.translate(v.x, y - bt * 22); c.scale(1 + al * 0.25, 1 + al * 0.25); if (v.lab > 0) labareda(c, function (x, d) { return [x, -d, 1]; }, 0, CAM[tipo].hy - 4, CAM[tipo].fy, CAM[tipo].fx * 2, v.lab, t); camiaoCima(c, 0, 0, v.inc, tipo, al, conta, t); c.restore(); }
  }
  function bancada(c, x, y, w, h, n, t) { K.caixa(c, x, y, w, h, 4, '#59606e', '#2f3440', 2); for (let l = 0; l < n; l++) { const yy = y + 12 + l * (h - 12) / n; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, yy + 7, w, 3); for (let k = 0; k < w / 13 - 1; k++) { const q = U.hz(k, l + n); K.circ(c, x + 9 + k * 13, yy + (Math.sin(t * 6 + q * 20) > 0.6 ? -3 : 0), 4.4, ['#f2c9a5', '#d99a6c', '#8a5a3a'][Math.floor(q * 3)]); c.fillStyle = CORES[Math.floor(q * 97) % CORES.length]; c.fillRect(x + 5 + k * 13, yy + 3, 8, 6); } } c.fillStyle = '#d3121f'; c.fillRect(x - 6, y - 12, w + 12, 9); c.fillStyle = '#fff'; for (let k = 0; k < w / 24; k++) c.fillRect(x - 6 + k * 24, y - 12, 12, 9); }
  // uma pista de corridas a sério: alcatrão, lancis às riscas, rede, torres de ferro, bancadas e luzes; acaba na boca do dragão
  function pintaPista(c, t) {
    const T = CAM[tipo], N = nal(), u = clamp((3 - intro) / 2.2, 0, 1), ab = u * u * (3 - 2 * u), yt = topo(), meio = (tipo ? 0.021 : 0.026) * (L.d ? 1 : 1.5), chao = yt + 150, e = L.d ? 1 : 0.72;
    if (ab > 0.5) { const a = (ab - 0.5) * 2, h = 96 * a, lx = L.x0 + 30, lw = (L.x1 - L.x0 - 60) / 3; for (let i = 0; i < 3; i++) bancada(c, lx + i * lw + 14, chao - h - 4, lw - 28, h, 4, t); [0, 1, 2, 3].forEach(function (i) { const x = lx + i * lw, y = chao - 226 * a; c.strokeStyle = '#7b8392'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, chao); c.lineTo(x, y); c.stroke(); K.caixa(c, x - 22, y - 12, 44, 15, 3, '#39404d'); for (let k = 0; k < 4; k++) K.circ(c, x - 15 + k * 10, y - 5, 4, '#fff7c8'); if (A.T.noite) { c.globalAlpha = 0.14; K.poli(c, [[x - 20, y], [x + 20, y], [x + 90, chao], [x - 90, chao]], '#fff7c8'); c.globalAlpha = 1; } }); }
    c.fillStyle = A.T.relva; c.fillRect(L.x0 - 20, chao, L.x1 - L.x0 + 40, L.y1 - chao + 30); c.fillStyle = A.T.est; c.fillRect(L.x0 - 20, chao + 4, L.x1 - L.x0 + 40, 30); for (let i = 0; i * 26 < L.x1 - L.x0 + 40; i++) { c.fillStyle = i % 2 ? '#e5383b' : '#fff'; c.fillRect(L.x0 - 20 + i * 26, chao, 26, 6); } for (let x = L.x0; x < L.x1; x += 60) { c.fillStyle = '#dfe3ea'; c.fillRect(x, chao + 18, 30, 3); }
    // de camião fechado (ab = 0) a pista aberta (ab = 1): cada ponto viaja do atrelado para o sítio dele
    const pt = function (s) { const q = pos(s), a = -130 + 220 * s, b = yt + 62 - Math.sin(s * Math.PI) * 24; return [a + (q[0] - a) * ab, b + (q[1] - b) * ab]; }, FX = -7 * e, FY = 9 * e, BX = 10 * e, BY = -15 * e;
    for (let i = 0; i <= 7; i++) { if (ab < 0.3) break; const q = pt(0.03 + i * 0.11), k = clamp((ab - 0.3) / 0.7, 0, 1), y0 = q[1] + FY + 8, y1 = y0 + (chao - y0) * k; c.strokeStyle = '#98a1b0'; c.lineWidth = 3.5; [-9, 9].forEach(function (d) { c.beginPath(); c.moveTo(q[0] + d, y0); c.lineTo(q[0] + d, y1); c.stroke(); }); c.lineWidth = 2; c.beginPath(); for (let y = y0, z = 0; y < y1 - 4; y += 16, z++) { c.moveTo(q[0] + (z % 2 ? 9 : -9), y); c.lineTo(q[0] + (z % 2 ? -9 : 9), Math.min(y1, y + 16)); } c.stroke(); K.caixa(c, q[0] - 16, y1 - 5, 32, 8, 2, '#5b6270'); }
    if (ab > 0.9) for (let i = 0; i < N; i++) { const x = px(sal(i)); K.caixa(c, x - 50, yt + 92, 100, 54, 14, TAMPA[i][0], TAMPA[i][1], 4); for (let k = 0; k < 6; k++) K.circ(c, x - 40 + k * 16, yt + 92 + Math.sin(t * 3 + k) * 3, 12, '#fff'); }
    // a cabeça: a boca é a garagem. Fecha-se quando come
    const f = pt(1), hz2 = (tipo ? 1.75 : 1.5) * (L.d ? 1 : 0.62), boca = v.nham > 0 ? 0.25 : 1.75 + Math.sin(t * 2.2) * 0.12, hx = f[0] + (L.d ? 34 : 6), hy = f[1] - 26 * e - 12 * hz2; cabeca(c, hx, hy, hz2, tipo, boca, 1);
    const fecha = []; for (let i = 0; i < N; i++) fecha.push([sal(i) - meio, sal(i) + meio]); const M = 150; let P = null, D = 0;
    for (let k = 0; k <= M; k++) { const s = k / M, q = pt(s); if (P) { const m = s - 0.5 / M, cova = fecha.findIndex(function (w) { return m > w[0] && m < w[1]; }); if (cova < 0 || v.al[cova] < 0.3) { const cor = cova < 0 ? '#41454f' : TAMPA[cova][0], quad = function (x0, y0, x1, y1, cr) { K.poli(c, [[P[0] + x0, P[1] + y0], [q[0] + x0, q[1] + y0], [q[0] + x1, q[1] + y1], [P[0] + x1, P[1] + y1]], cr); }; quad(BX, BY, BX, BY - 9 * e, 'rgba(210,220,235,.55)'); quad(FX, FY, FX, FY + 11 * e, cova < 0 ? T.cor : TAMPA[cova][1]); quad(FX, FY, BX, BY, cor); const ris = Math.floor(D / 11) % 2; quad(FX, FY, FX * 0.55, FY * 0.55, ris ? '#e5383b' : '#fff'); quad(BX * 0.7, BY * 0.7, BX, BY, ris ? '#fff' : '#e5383b'); if (cova < 0 && Math.floor(D / 15) % 2) quad(0.4, -2.6 * e, 1, -4.4 * e, '#f3f4f6'); } D += Math.hypot(q[0] - P[0], q[1] - P[1]); } P = q; }
    for (let i = 0; i < N; i++) if (v.al[i] >= 0.3) { const a = pt(sal(i) - meio), b = pt(sal(i) + meio), w = (b[0] - a[0]) / 2, r = v.al[i] * 1.35; [[a, 1], [b, -1]].forEach(function (q) { c.save(); c.translate(q[0][0], q[0][1]); c.rotate(r * q[1]); c.translate(q[1] > 0 ? 0 : -w, 0); K.poli(c, [[FX, FY], [w + FX, FY], [w + BX, BY], [BX, BY]], TAMPA[i][0], TAMPA[i][1], 2); c.restore(); }); }
    if (ab < 1) { c.globalAlpha = 1 - ab; [-96, -44, 60].forEach(function (x) { K.circ(c, x, chao - 20, 22, '#17191f'); K.circ(c, x, chao - 20, 9, '#d1d5db'); }); for (let i = 0; i < 3; i++) carro(c, -96 + i * 62, yt + 44, 0, CORES[i * 2], 0.8); c.globalAlpha = 1; }
    for (const q of v.cs) { if (q.s < 0 && q.st === 'pista') continue; if (q.st === 'cai') carro(c, q.x, q.y + 14, q.r, q.cor, 0.95, q.mau, q.mau && TAMPA[q.i][0]); else { const w = pos(clamp(q.s, 0, 1)); carro(c, w[0], w[1] - (q.st === 'pula' ? Math.sin(q.t / 0.5 * Math.PI) * 46 : 0), w[2], q.cor, 0.95 * (L.d ? 1 : 0.85), q.mau, q.mau && TAMPA[q.i][0]); } }
    cabeca(c, hx, hy, hz2, tipo, boca, 2); if (v.cospe > 0) { c.save(); c.translate(hx - 62 * hz2, hy + 2); c.rotate(-2.3); fogoLado(c, 0, 0, 0.9, t); c.restore(); } if (v.num > 0) { const k = v.num / 1.5, z = k > 0.85 ? 1 + (k - 0.85) * 3 : 1; c.globalAlpha = Math.min(1, k * 3); K.letra(c, String(conta), L.d ? 0 : 0, yt - (L.d ? 62 : 170), 92 * z, '#ffe066'); c.globalAlpha = 1; } if (ab > 0.95) { const q = pt(0.93); K.emoji(c, '🏁', q[0], q[1] - (L.d ? 150 : 104), 34); }
  }
  function pinta(A, c, t, W, H) {
    limites(A); const T = A.T; if (A.fase === 'menu') { U.ceu(c, W, H, T.ceu, T.noite, t); fundo(c, W, H, t); A.mundo(c, function (c) { const z = L.d ? 1 : 0.72, y = L.d ? 70 : 250; c.save(); c.scale(z, z); [0, 1].forEach(function (i) { c.save(); c.translate(i ? 210 : -240, y); const s = CAM[i].z; c.scale(s, s); [-70, -20, 62].forEach(function (x) { K.circ(c, x, 40, 20, '#17191f'); K.circ(c, x, 40, 8, '#d1d5db'); }); K.caixa(c, -100, 2, 140, 30, 8, CAM[i].cor, CAM[i].esc, 4); [0, 1].forEach(function (k) { carro(c, -62 + k * 60, 2, 0, CORES[k * 2 + i], 0.85); }); fogoLado(c, 128, 18, 0.62, t + i); cabeca(c, 76, 6, 0.85, i, 0.7); c.restore(); }); c.restore(); }); return; }
    if (p === 2 && vista) { pinta3D(c, t, W, H); return; } if (p !== 2) { U.ceu(c, W, H, T.ceu, T.noite, t); fundo(c, W, H, t); } A.mundo(c, function (c) { if (p === 1) pintaNave(c, t); else if (p === 2) pintaEstrada(c, t); else pintaPista(c, t); });
  }
  function fundo(c, W, H, t) { const dx = p === 1 ? A.tt * 60 : 0; if (!A.T.noite) U.nuvens(c, W, H * 0.12, dx * 0.5, t); U.montes(c, W, H, H * 0.74, H * 0.34, dx * 0.5, A.T.monte, A.n); U.montes(c, W, H, H * 0.86, H * 0.22, dx, K.tom(A.T.monte, 0.8), A.n + 4); }
  function sobre(A, c, W, H, sa, d) {
    if (intro > 0) { const s = Math.min(1, (['', 1.6, 2.2, 3.6][p] - intro) * 4) * Math.min(1, intro * 4); c.globalAlpha = clamp(s, 0, 1); K.letra(c, ['', '🛸 A NAVE', '🐲 OS CAMIÕES DRAGÃO', '🏁 O CAMIÃO VIRA PISTA!'][p], W / 2, H * (d ? 0.34 : 0.3), 40, '#ffe066', W - 40); c.globalAlpha = 1; return; }
    if (p === 2) { const b = v.cs.find(function (q) { return (q.k === 'muro' || q.k === 'buraco') && !q.foi && q.y < L.y0 + 30; }); if (b && Math.sin(A.tt * 16) > -0.4) K.letra(c, b.k === 'muro' ? '⚠️ 🔵 MURO' : '⚠️ BURACO', W / 2, d ? sa.t + 116 : sa.t + 216, 28, b.k === 'muro' ? '#9cc8ff' : '#ffaaaa', W - 30); }
    void sa;
  }
  S.ver = function () { return { p: p, v: v, conta: conta, meta: meta, intro: intro, L: L, tipo: tipo, CAM: CAM, yc: yc, sal: sal, nal: nal, parte: parte, poe: function (k, x) { if (k === 'tipo') tipo = x; else if (k === 'intro') intro = x; else if (k === 'vista') vista = x; else if (k === 'come') come(); else conta = x; } }; };
})();
