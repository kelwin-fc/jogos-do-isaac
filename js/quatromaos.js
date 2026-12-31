/* O ROBÔ DE 4 MÃOS (pedido do Isaac, 2026-12-24): "nós temos um robô que temos disparatórios e temos
   4 mãos, uma que dispara lasers e outra que tem pistolas compridas, e é isso. E há mãos gigantes
   do nosso tamanho."
   Vê-se de lado. Há 4 botões, um por mão do robô: 🔴 laser (aquece), 🔫 pistolas compridas,
   👊 murro (solta-nos das garras) e 🛡️ escudo (devolve as bolas). Cada mão gigante tem um ponto
   fraco, mostrado por cima dela, e o botão certo brilha. O chefe de cada terra muda de forma e de
   ponto fraco. Depois de cada terra uma das nossas mãos fica mais forte.
   Ninguém se magoa: a mão vencida fica amiga e dá mais cinco. Sem pilhas, o robô recarrega e a
   vaga recomeça. Nunca há fim de jogo. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-quatromaos', E = '#1b1b33', AW = 1500;
  const K = G.kit('quatromaos', { laser: 'fire', pistola: 'campo', murro: 'horn', escudo: 'down' }, { laser: 2, pistola: 3, murro: 1, escudo: 5, salta: 0 });
  const circ = K.circ, caixa = K.caixa, poli = K.poli, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const TERRAS = [
    { nome: 'A CIDADE', ceu: ['#5bb8f5', '#e3f6ff'], chao: '#6b7280', topo: '#9ca3af', longe: '#8fb4d6', chefe: 'A MÃO PRESIDENTE', chapeu: '🎩' },
    { nome: 'O DESERTO', ceu: ['#ffb703', '#fff1c1'], chao: '#d99a4e', topo: '#f4c77b', longe: '#e0a45c', chefe: 'A MÃO COWBOY', chapeu: '🤠' },
    { nome: 'O PORTO', ceu: ['#2a9d8f', '#d8fff5'], chao: '#8d6e4f', topo: '#c19a6b', longe: '#4aa8b8', chefe: 'A MÃO CAPITÃ', chapeu: '⚓' },
    { nome: 'A NEVE', ceu: ['#6d8bd6', '#f1f6ff'], chao: '#b9d4ea', topo: '#ffffff', longe: '#a9c1e6', chefe: 'A MÃO DE GELO', chapeu: '❄️' },
    { nome: 'O CASTELO DAS LUVAS', ceu: ['#2b1055', '#c8588a'], chao: '#4a3b63', topo: '#7a659c', longe: '#4d2d72', chefe: 'O REI DAS LUVAS', chapeu: '👑' }
  ];
  // o ponto fraco e a cor de cada mão gigante
  const TIPOS = {
    punho: { cor: '#ef4444', fraco: 'pistola' }, palma: { cor: '#3b82f6', fraco: 'laser' }, garra: { cor: '#f59e0b', fraco: 'murro' },
    dedo: { cor: '#a855f7', fraco: 'escudo' }, palmas: { cor: '#ec4899', fraco: 'pistola' }
  };
  const ARMAS = { laser: '🔴', pistola: '🔫', murro: '👊', escudo: '🛡️' }, CORES = { laser: '#ff6b6b', pistola: '#ffd166', murro: '#fb923c', escudo: '#7dd3fc' }, LISTA = ['laser', 'pistola', 'murro', 'escudo'];
  let terra = 0, volta = 0, nivel, parte, ft, tempo, p, maos, tiros, vaga, fila, espera, chefe, cam, z, deitado, recargas, dicas, laserAte, festaMao;

  function guarda() { K.guarda(GUARDA, { terra: terra, volta: volta, nivel: nivel }); }
  function dif() { return terra + volta * 2; }
  S.enter = function () {
    K.reset(); const q = K.le(GUARDA, {}); terra = clamp(q.terra || 0, 0, 4); volta = q.volta || 0; nivel = Object.assign({ laser: 0, pistola: 0, murro: 0, escudo: 0 }, q.nivel || {});
    tempo = 0; dicas = {}; medidas(); novaTerra();
    K.diz('Tens quatro mãos! Laser, pistolas compridas, murro e escudo!', true);
  };
  function medidas() { deitado = G.W > G.H; z = clamp(Math.min(G.W / 560, G.H / 520), 0.45, 1.5); }
  function chaoY() { return G.H * (deitado ? 0.74 : 0.6); }
  function novaTerra() {
    parte = 'luta'; ft = 0; recargas = 0; vaga = -1; espera = 1.6; maos = []; tiros = []; fila = []; chefe = null; laserAte = null;
    p = { x: AW / 2, y: 0, vx: 0, vy: 0, dir: 1, max: 5, hp: 5, inv: 1, calor: 0, quente: false, laser: false, pistT: 0, pistQ: 0, murroT: 9, esc: 1, escOn: false, escT: 0, preso: null, dorme: 0, anda: 0, mira: 0 };
    cam = p.x; K.banner('🤖 ' + TERRAS[terra].nome, 2200);
  }
  const VAGAS = 5;
  function lancaVaga() {
    const d = dif(), l = ['punho', 'palma']; if (vaga > 0 || d > 0) l.push('garra'); if (vaga > 1 || d > 0) l.push('dedo'); if (d > 1) l.push('palmas');
    const q = Math.max(1, Math.min(7, 1 + vaga + Math.floor(d * 0.7)) - Math.floor(recargas / 2));      // quem recarrega muitas vezes apanha menos mãos
    fila = []; let ant = ''; for (let i = 0; i < q; i++) { let t = d === 0 && vaga < 2 && i === 0 ? l[vaga] : K.esc(l); while (t === ant) t = K.esc(l); ant = t; fila.push(t); }
  }
  function novaMao(tipo, boss) {
    const lado = Math.random() < 0.5 ? -1 : 1, d = dif(), hp = boss ? 230 + d * 48 : 20 + d * 5;
    const m = { tipo: tipo, x: p.x + lado * 620, y: -220, lado: lado, st: 'entra', t: 0, hp: hp, max: hp, cd: rnd(0.8, 1.8), k: boss ? 1.4 : 1, boss: !!boss, sep: 240, leva: 0, id: Math.random() * 9, muda: 7, n: 0 }; maos.push(m); return m;
  }
  // sítio onde se acerta na mão (as palmas são duas mãos)
  function mx(m) { return m.tipo === 'palmas' ? m.x + (p.x > m.x ? 1 : -1) * m.sep : m.x; }
  function alvo() { let a = null, dd = 1e9; maos.forEach(function (m) { if (m.st === 'amiga' || m.st === 'entra') return; const k = Math.abs(mx(m) - p.x) + Math.abs(m.y + 80) * 0.4 - (p.preso === m ? 999 : 0); if (k < dd) { dd = k; a = m; } }); return a; }
  function ecra(x, y) { return { x: G.W / 2 + (x - cam) * z, y: chaoY() + y * z }; }
  function faisca(x, y, n, cores, f) { const q = ecra(x, y); K.explode(q.x, q.y, n, cores, f); }
  function dano(m, arma, q) {
    if (m.st === 'amiga' || m.st === 'entra') return; const fraco = TIPOS[m.tipo].fraco === arma; let v = q * (fraco ? 2.4 : 1);
    if (m.tipo === 'palma' && arma === 'pistola' && m.st === 'paira') { v = q * 0.2; K.sfx('clong'); if (!dicas.palma) { dicas.palma = 1; K.diz('A mão aberta agarra as balas! Usa o laser!', true); } }
    if (m.st === 'cansa' || m.st === 'tonta') v *= 1.4; m.hp -= v; m.leva = 0.12; if (fraco && arma !== 'laser') faisca(mx(m), m.y, 10, ['#fff', CORES[arma]]); if (m.hp <= 0) amiga(m);
  }
  function amiga(m) {
    m.st = 'amiga'; m.t = 0; if (p.preso === m) p.preso = null; m.x = mx(m); m.tipo = m.tipo === 'palmas' ? 'palma' : m.tipo; K.sfx('palma'); G.addStars(m.boss ? 6 : 1); faisca(m.x, m.y, m.boss ? 50 : 20);
    if (m.boss) { chefe = null; festaMao = true; maos.forEach(function (o) { if (o !== m && o.st !== 'amiga') amiga(o); }); tiros = []; fila = []; K.sfx('golo'); K.banner('🙌 DÁ CÁ MAIS CINCO!', 2400); K.diz('Pronto, ganhaste! Dá cá mais cinco!', true, 0.7); } else if (Math.random() < 0.4) K.diz(K.esc(['Dá cá mais cinco!', 'Desculpa, robô! Somos amigos!', 'Que robô tão forte!']), false, 0.9);
  }
  // devolve true se o escudo aparou
  function levou(m, q) {
    if (p.inv > 0 || p.dorme > 0) return false;
    if (p.escOn) { p.esc -= 0.22; K.sfx('escudo'); faisca(p.x + p.dir * 50, p.y - 80, 8, ['#7dd3fc', '#fff']); p.inv = 0.35; if (m && p.escT < 0.35) { m.st = 'tonta'; m.t = 0; K.banner('🛡️ Defesa perfeita!', 900); K.sfx('ping'); } return true; }
    p.hp -= q || 1; p.inv = 1.3; G.shake = 0.3; K.sfx('ouch'); faisca(p.x, p.y - 80, 14, ['#fde047', '#fff', '#94a3b8']);
    if (p.hp <= 0) { p.dorme = 2.8; p.preso = null; recargas++; maos = maos.filter(function (o) { return o.boss; }); maos.forEach(function (o) { o.st = 'paira'; o.t = 0; o.cd = 2; o.x = p.x + 420; o.hp = Math.min(o.max, o.hp + o.max * 0.08); }); tiros = []; fila = []; K.sfx('monta'); K.banner('🔋 A recarregar…', 2300); K.diz(K.esc(['O robô vai recarregar as pilhas!', 'Já voltamos, com pilhas novas!']), true); }
    return false;
  }

  /* ---------- as mãos gigantes ---------- */
  function upMao(m, dt, d) {
    m.t += dt; m.leva = Math.max(0, m.leva - dt); const k = m.k, aviso = Math.max(0.5, 0.95 - d * 0.045);
    if (m.st === 'amiga') { if (m.t > 1.1) { m.y -= 420 * dt; m.x += m.lado * 160 * dt; } else { m.x = lerp(m.x, p.x + p.dir * 95, dt * 6); m.y = lerp(m.y, -105, dt * 6); } return; }
    const lado = m.x < p.x ? -1 : 1, q = Math.sin(tempo * 1.7 + m.id) * 18, fora = (m.id - 4.5) * 9;
    const sitio = { punho: [p.x + fora, -330 - 20 * k + q], palma: [p.x + lado * (215 + 30 * k), -82 * k], garra: [p.x + lado * (290 + fora), -84 * k], dedo: [p.x + lado * (300 + fora * 2), -170 + q * 2], palmas: [p.x, -84 * k] }[m.tipo];
    if (m.st === 'entra' || m.st === 'paira') {
      const v = (m.st === 'entra' ? 520 : 190 + d * 12) * dt, dx = sitio[0] - m.x, dy = sitio[1] - m.y; m.x += clamp(dx, -v, v); m.y += clamp(dy, -v, v); m.sep = lerp(m.sep, 240, dt * 4);
      if (m.st === 'entra') { if (Math.abs(dx) < 150 || m.t > 2) { m.st = 'paira'; m.t = 0; if (!dicas[m.tipo + 'x']) { dicas[m.tipo + 'x'] = 1; K.diz({ punho: 'O punho vai cair! Foge, e usa as pistolas compridas!', palma: 'Mão aberta! Usa o laser!', garra: 'Uma garra! Dá-lhe um murro!', dedo: 'O dedo atira bolas! Devolve com o escudo!', palmas: 'Vão bater palmas! Salta ou usa o escudo!' }[m.tipo], true); } } return; }
      if (m.boss) { m.muda -= dt; if (m.muda <= 0) { m.muda = Math.max(4.5, 7 - d * 0.25); const l = ['punho', 'palma', 'garra', 'dedo']; if (d > 0) l.push('palmas'); m.tipo = l[(l.indexOf(m.tipo) + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length]; m.cd = 0.9; K.sfx('magia'); faisca(m.x, m.y, 14, [TIPOS[m.tipo].cor, '#fff']); } }
      m.cd -= dt; const quantas = maos.filter(function (o) { return o.st === 'avisa' || o.st === 'ataca'; }).length; if (m.cd <= 0 && quantas < 1 + (d > 2 ? 1 : 0) && Math.abs(dx) < 90 && p.dorme <= 0) { m.st = 'avisa'; m.t = 0; m.n = 0; m.vai = -lado; }
    } else if (m.st === 'avisa') { if (m.tipo === 'punho' && m.t < aviso * 0.65) m.x += clamp(p.x - m.x, -230 * dt, 230 * dt); if (m.tipo === 'palmas') m.sep = lerp(m.sep, 270, dt * 5); if (m.t > aviso) { m.st = 'ataca'; m.t = 0; m.toca = false; if (m.tipo !== 'dedo') K.sfx('whoosh'); } }
    else if (m.st === 'ataca') {
      const perto = Math.abs(m.x - p.x) < 62 + 26 * k; let fim = false;
      if (m.tipo === 'punho') { m.y += 1350 * dt; if (m.y >= -78 * k) { m.y = -78 * k; fim = true; K.sfx('smash'); G.shake = 0.3; faisca(m.x, 0, 12, [TERRAS[terra].topo, '#fff']); if (Math.abs(m.x - p.x) < 70 + 30 * k && p.y > -70) levou(m); } }
      if (m.tipo === 'palma') { m.x += m.vai * 860 * dt; if (!m.toca && perto && p.y > -105) { m.toca = true; if (!levou(m)) p.vx = m.vai * 620; } if (m.t > 0.55) fim = true; }
      if (m.tipo === 'garra') { m.x += m.vai * (560 + d * 14) * dt; if (!m.toca && perto && p.y > -95 && p.inv <= 0) { m.toca = true; if (p.escOn) levou(m); else if (p.dorme <= 0) { p.preso = m; p.solta = 0; m.st = 'agarra'; m.t = 0; K.sfx('nhac'); K.diz('Agarrou-te! Dá murros para te soltares!', true); return; } } if (m.t > 0.75) fim = true; }
      if (m.tipo === 'dedo') { if (m.t > m.n * 0.42 + 0.05) { m.n++; const a = Math.atan2(p.y - 80 - m.y, p.x - m.x), v = 310 + d * 18; tiros.push({ x: m.x - lado * 80 * k, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, mau: true, m: m, t: 0 }); K.sfx('pew'); if (m.n >= 3 + (d > 2 ? 1 : 0)) fim = true; } }
      if (m.tipo === 'palmas') { m.sep -= 760 * dt; if (m.sep < 58) { m.sep = 58; fim = true; K.sfx('palma'); G.shake = 0.25; if (Math.abs(m.x - p.x) < 120 && p.y > -120) levou(m); } }
      if (fim && m.st === 'ataca') { m.st = 'cansa'; m.t = 0; }
    } else if (m.st === 'agarra') { m.x = p.x + Math.sin(tempo * 22) * 5 - m.vai * 34; m.y = -88; if (m.t > 1.15) { m.t = 0; levou(null); if (p.preso === m && m.n++ > 1) { p.preso = null; m.st = 'cansa'; } } if (p.preso !== m && m.st === 'agarra') { m.st = 'cansa'; m.t = 0; } }
    else if (m.t > (m.st === 'tonta' ? 2 : 1.15)) { m.st = 'paira'; m.t = 0; m.cd = Math.max(0.5, rnd(1.1, 2.1) - d * 0.08); if (m.boss) m.cd *= 0.6; }
    m.x = clamp(m.x, -120, AW + 120);
  }

  function upLuta(dt) {
    const d = dif(), a = alvo(); p.inv -= dt; p.pistT -= dt; p.murroT += dt; laserAte = null;
    if (p.dorme > 0) { p.dorme -= dt; p.escOn = false; p.y = Math.min(0, p.y + 500 * dt); if (p.dorme <= 0) { p.max = 5 + Math.min(3, Math.floor(recargas / 2)); p.hp = p.max; p.inv = 2; p.calor = 0; p.quente = false; p.esc = 1; K.sfx('suit'); if (!chefe) { vaga = Math.max(-1, vaga - 1); espera = 0.8; } } }
    else {
      const e = K.eixo('anda'); if (p.preso) { p.vx = 0; } else { p.vx = lerp(p.vx, e.x * (p.escOn ? 170 : 350), Math.min(1, dt * 9)); if ((e.y < -0.55 || K.segura('salta')) && p.y >= 0) { p.vy = -960; p.y = -1; K.sfx('hop'); } }
      p.x = clamp(p.x + p.vx * dt, 60, AW - 60); p.anda += Math.abs(p.vx) * dt; if (p.y < 0) { p.vy += 2250 * dt; p.y += p.vy * dt; if (p.y >= 0) { p.y = 0; K.sfx('kick'); } }
      if (a) p.dir = mx(a) >= p.x ? 1 : -1; else if (Math.abs(e.x) > 0.3) p.dir = Math.sign(e.x); const ax = a ? mx(a) : p.x + p.dir * 400, ay = a ? a.y : p.y - 100; p.mira = lerp(p.mira, clamp(Math.atan2(ay - (p.y - 112), Math.max(30, Math.abs(ax - p.x))), -1.45, 0.6), Math.min(1, dt * 14));

      const quer = K.segura('escudo') && p.esc > 0.02 && !p.preso; if (quer && !p.escOn) { p.escT = 0; K.sfx('escudo'); } p.escOn = quer; p.escT += dt; p.esc = clamp(p.esc + (p.escOn ? -0.3 / (1 + nivel.escudo * 0.25) : 0.24 + nivel.escudo * 0.05) * dt, 0, 1);
      p.laser = K.segura('laser') && !p.quente && !p.escOn && !p.preso; p.calor = clamp(p.calor + (p.laser ? 0.4 / (1 + nivel.laser * 0.18) : -0.5) * dt, 0, 1); if (p.calor >= 1) { p.quente = true; K.sfx('brrr'); K.diz('O laser está quente! Usa outra mão!'); } if (p.quente && p.calor < 0.3) p.quente = false;
      if (p.laser) { if (Math.floor(tempo * 7) !== Math.floor((tempo - dt) * 7)) K.sfx('zap'); laserAte = { x: ax, y: ay, a: !!a }; if (a) { dano(a, 'laser', (7.5 + nivel.laser * 1.8) * dt); if (Math.random() < dt * 22) faisca(ax + rnd(-20, 20), ay + rnd(-20, 20), 2, ['#ff6b6b', '#fff', '#ffd166'], 150); } }
      if (K.segura('pistola') && p.pistT <= 0 && !p.escOn && !p.preso) { p.pistT = 0.36; p.pistQ = 0.12; const n = 1 + Math.floor((nivel.pistola + 1) / 2); for (let i = 0; i < n; i++) { const an = p.mira + (i - (n - 1) / 2) * 0.12; tiros.push({ x: p.x + p.dir * Math.cos(an) * 118, y: p.y - 108 + Math.sin(an) * 118, vx: p.dir * Math.cos(an) * 820, vy: Math.sin(an) * 820, d: (2.6 + nivel.pistola * 0.35) / Math.sqrt(n), t: 0 }); } K.sfx('canhao'); }
      p.pistQ -= dt;
      if (K.tocou('murro') && p.murroT > 0.42) { p.murroT = 0; p.escOn = false; K.sfx('whoosh'); if (p.preso) { p.solta++; const m = p.preso; K.sfx('smash'); dano(m, 'murro', 3 + nivel.murro); if (p.preso && p.solta >= 3) { p.preso = null; m.st = 'tonta'; m.t = 0; p.inv = 1; K.banner('💪 Soltaste-te!', 900); } } else maos.forEach(function (m) { const dx = (mx(m) - p.x) * p.dir; if (m.st !== 'amiga' && dx > -30 && dx < 185 + nivel.murro * 14 + 30 * m.k && Math.abs(m.y + 80 - p.y) < 130) { dano(m, 'murro', 4.5 + nivel.murro * 1.2); K.sfx('smash'); if (m.st === 'paira') m.x += p.dir * 60; if (m.st === 'avisa' && m.tipo === 'garra') { m.st = 'tonta'; m.t = 0; } } }); }
    }
    for (const t of tiros) {
      t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt;
      if (t.mau) { if (Math.abs(t.x - p.x) < (p.escOn ? 74 : 40) && t.y > p.y - 160 && t.y < p.y + 5 && p.dorme <= 0) { if (p.escOn) { t.mau = false; t.volta = true; p.esc = Math.max(0, p.esc - 0.05); K.sfx('ping'); const m = t.m, v = 760, a2 = Math.atan2(m.y - t.y, mx(m) - t.x); t.vx = Math.cos(a2) * v; t.vy = Math.sin(a2) * v; t.d = 4 + nivel.escudo; } else if (p.inv <= 0) { t.fim = true; levou(null); if (p.dorme > 0) break; } } }
      else for (const m of maos) if (m.st !== 'amiga' && m.st !== 'entra' && Math.abs(mx(m) - t.x) < 58 * m.k && Math.abs(m.y - t.y) < 78 * m.k) { t.fim = true; dano(m, t.volta ? 'escudo' : 'pistola', t.d); faisca(t.x, t.y, 5, ['#ffd166', '#fff'], 160); break; }
      if (t.y > 0) t.fim = true;
    }
    tiros = tiros.filter(function (t) { return !t.fim && t.t < 2.6; });
    maos.slice().forEach(function (m) { if (maos.indexOf(m) >= 0) upMao(m, dt, d); }); maos = maos.filter(function (m) { return m.st !== 'amiga' || m.t < (m.boss ? 3.2 : 2.4); });
    if (p.dorme <= 0) {
      const vivas = maos.filter(function (m) { return m.st !== 'amiga'; }).length; if (fila.length && vivas < Math.min(4, 2 + Math.floor(d / 2))) { espera -= dt; if (espera <= 0) { novaMao(fila.shift()); espera = 1.4; } }
      else if (!fila.length && !vivas && !chefe) { if (festaMao) { if (!maos.length) { festaMao = false; parte = 'festa'; ft = 0; K.sfx('tada'); K.chuva(110); K.diz('Qual das tuas mãos fica mais forte?', true); } } else { espera -= dt; if (espera <= 0) { espera = 1; vaga++; if (vaga >= VAGAS) { chefe = novaMao('punho', true); K.banner(TERRAS[terra].chapeu + ' ' + TERRAS[terra].chefe + '!', 2300); K.sfx('trovao'); K.diz('Vem aí ' + TERRAS[terra].chefe + '! Olha que muda de forma!', true); } else { lancaVaga(); if (vaga) { p.hp = Math.min(p.max, p.hp + 1); K.sfx('heart'); } } } } }
    }
    cam = lerp(cam, p.x + p.dir * (deitado ? 60 : 45), Math.min(1, dt * 3.5));
  }
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; medidas();
    if (parte === 'luta') upLuta(dt); else { if (Math.random() < dt * 7) K.chuva(4); if (ft > 1) for (const a of LISTA) if (K.tocou('mais-' + a)) { nivel[a] = Math.min(6, nivel[a] + 1); terra++; if (terra > 4) { terra = 0; volta++; } guarda(); K.sfx('suit'); novaTerra(); break; } }
    K.acaba();
  };

  /* ---------- desenhos ---------- */
  function membro(c, l, w, cor) { c.lineCap = 'round'; c.lineJoin = 'round'; [[w + 7, E], [w, cor]].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); l.forEach(function (a, i) { if (i) c.lineTo(a[0], a[1]); else c.moveTo(a[0], a[1]); }); c.stroke(); }); }
  function robo(c, x, y, t, o) {
    const C = '#14b8a6', D = '#0f766e', L = '#f8fafc', dorme = o.dorme; c.save(); c.translate(x, y); if (dorme) c.translate(0, 12); c.scale(o.dir, 1);
    const an = o.mira, passo = o.ar ? 0.5 : Math.sin(o.anda * 0.045), rec = o.pistQ > 0 ? -12 : 0;
    // escudo guardado nas costas (mão 4)
    if (!o.escOn) { membro(c, [[-22, -78], [-52, -66], [-60, -48]], 13, D); c.save(); c.translate(-64, -48); caixa(c, -9, -30, 18, 60, 9, '#38bdf8', E, 4); circ(c, 0, 0, 6, '#fff'); c.restore(); }
    // pistolas compridas (mão 2), atrás
    c.save(); c.translate(-4, -108); c.rotate(dorme ? 0.7 : an); membro(c, [[0, 0], [34 + rec, 0]], 15, D); [-11, 9].forEach(function (k) { caixa(c, 34 + rec, k - 7, 88, 13, 5, '#64748b', E, 3); caixa(c, 114 + rec, k - 9, 12, 17, 4, '#ffd166', E, 3); }); caixa(c, 30 + rec, -17, 22, 34, 6, '#334155', E, 3); if (o.pistQ > 0.05) { circ(c, 134, 0, 17, '#fff3b0'); circ(c, 134, 0, 9, '#fff'); } c.restore();
    // pernas
    [-1, 1].forEach(function (l) { const s = passo * 17 * l; membro(c, [[l * 13, -48], [l * 15 + s * 0.6, -26], [l * 14 + s, -9]], 17, D); caixa(c, l * 14 + s - 15, -13, 36, 15, 6, '#fb923c', E, 3.5); });
    // corpo e cabeça
    caixa(c, -34, -124, 68, 80, 17, C, E, 5); caixa(c, -21, -108, 42, 30, 9, L, E, 3); for (let i = 0; i < 4; i++) circ(c, -13.5 + i * 9, -93, 3.6, [CORES.laser, CORES.pistola, CORES.murro, CORES.escudo][i], E, 1.2); caixa(c, -25, -66, 50, 11, 5, '#fb923c', E, 3);
    c.strokeStyle = E; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -160); c.lineTo(0, -176); c.stroke(); circ(c, 0, -179, 7, dorme ? '#64748b' : (Math.floor(t * 3) % 2 ? '#fde047' : '#fb923c'), E, 3);
    caixa(c, -27, -163, 56, 40, 14, L, E, 5); caixa(c, -14, -153, 42, 19, 9, '#1e293b', E, 2); if (dorme) K.letra(c, '– –', 7, -144, 16, '#67e8f9'); else { circ(c, 0, -144, 5.5, '#67e8f9'); circ(c, 17, -144, 5.5, '#67e8f9'); } c.strokeStyle = E; c.lineWidth = 3; c.beginPath(); c.arc(9, -131, 5, 0.1, Math.PI - 0.1); c.stroke();
    // laser (mão 1)
    c.save(); c.translate(8, -114); c.rotate(dorme ? 0.9 : an); membro(c, [[0, 0], [26, 0]], 16, C); caixa(c, 24, -14, 38, 28, 9, o.quente ? '#f97316' : '#dc2626', E, 4); caixa(c, 58, -9, 12, 18, 4, '#fecaca', E, 3); c.restore();
    // murro (mão 3)
    const k = o.murroT < 0.3 ? Math.sin(o.murroT / 0.3 * Math.PI) : 0; membro(c, [[16, -74], [36 + k * 40, -62 - k * 14], [46 + k * 112, -56 - k * 24]], 14, C); c.save(); c.translate(52 + k * 116, -56 - k * 24); caixa(c, -14, -19, 34, 36, 11, '#fb923c', E, 4); for (let i = 0; i < 3; i++) { c.fillStyle = E; c.fillRect(6, -11 + i * 9, 13, 2.5); } c.restore();
    // escudo levantado
    if (o.escOn) { membro(c, [[0, -76], [40, -80], [58, -80]], 13, D); c.globalAlpha = 0.85; c.beginPath(); c.ellipse(68, -78, 17, 78, 0, 0, TAU); c.fillStyle = '#7dd3fc'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); c.globalAlpha = 1; circ(c, 68, -78, 9, '#fff', '#0284c7', 3); }
    c.restore();
  }
  // mão gigante com cara; centro na palma, dedos para cima. pose: aberta, punho, dedo, garra, fixe
  function mao(c, x, y, k, rot, pose, cor, o) {
    c.save(); c.translate(x, y); c.scale(k, k); c.save(); c.rotate(rot); const D = K.tom(cor, 0.72);
    caixa(c, -31, 34, 62, 32, 8, '#f8fafc', E, 5); caixa(c, -31, 46, 62, 9, 2, D); 
    const comp = { aberta: [54, 64, 60, 46], punho: [20, 22, 21, 18], dedo: [80, 18, 18, 16], garra: [48, 56, 54, 44], fixe: [18, 18, 18, 16] }[pose], abre = { aberta: 0.12, garra: 0.24 }[pose] || 0.02;
    for (let i = 0; i < 4; i++) { c.save(); c.translate(-34 + i * 23, -30); c.rotate((i - 1.5) * abre); const h = comp[i]; if (pose === 'garra') { const s = i < 2 ? 1 : -1; c.lineCap = 'round'; c.lineJoin = 'round'; [[27, E], [19, cor]].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(0, 8); c.lineTo(-s * 7, -h * 0.55); c.lineTo(s * 9, -h); c.stroke(); }); } else caixa(c, -11, -h, 22, h + 22, 11, cor, E, 5); c.restore(); }
    c.save(); c.translate(-42, 12); c.rotate(pose === 'fixe' ? 0.1 : pose === 'punho' ? 0.9 : -0.85); caixa(c, -11, pose === 'punho' ? -26 : -52, 22, pose === 'punho' ? 40 : 66, 11, cor, E, 5); c.restore(); caixa(c, -46, -38, 92, 80, 25, cor, E, 5); c.restore();
    // cara sempre direita
    const zanga = o.zanga; [-16, 16].forEach(function (a) { circ(c, a, -4, 11.5, '#fff', E, 3); if (o.tonta) K.letra(c, '×', a, -4, 19, E); else circ(c, a + (o.olha || 0) * 4, -2, 5.5, E); }); c.strokeStyle = E; c.lineWidth = 5; c.lineCap = 'round'; if (zanga) { c.beginPath(); c.moveTo(-29, -21); c.lineTo(-8, -13); c.moveTo(29, -21); c.lineTo(8, -13); c.stroke(); } c.beginPath(); if (zanga) c.arc(0, 29, 11, Math.PI + 0.35, -0.35); else c.arc(0, 13, 13, 0.2, Math.PI - 0.2); c.stroke(); if (o.chapeu) K.emoji(c, o.chapeu, 0, pose === 'punho' && Math.abs(rot) > 2 ? -88 : -52, 50); c.restore();
  }
  function desMao(c, m, t) {
    const am = m.st === 'amiga', T = TIPOS[m.tipo], pisca = m.leva > 0 && Math.floor(t * 18) % 2, cor = am ? '#22c55e' : pisca ? '#fecaca' : T.cor, dp = p.x > m.x ? 1 : -1, treme = m.st === 'avisa' ? Math.sin(t * 50) * 4 : 0, o = { zanga: !am && m.st !== 'tonta', tonta: m.st === 'tonta', olha: dp, chapeu: m.boss ? TERRAS[terra].chapeu : null }, x = m.x + treme, tomba = m.st === 'cansa' || m.st === 'tonta' ? Math.sin(t * 5) * 0.12 : 0;
    if (am) { mao(c, m.x, m.y, m.k, Math.sin(t * 9) * 0.12, m.t < 1.1 ? 'aberta' : 'fixe', cor, o); K.emoji(c, '💚', m.x, m.y - 115 * m.k, 34); return; }
    if (m.tipo === 'punho') { if (m.st === 'avisa' || m.st === 'ataca') { c.globalAlpha = 0.45; c.beginPath(); c.ellipse(m.x, 5, 78 * m.k, 13, 0, 0, TAU); c.fillStyle = '#dc2626'; c.fill(); c.globalAlpha = 1; } mao(c, x, m.y, m.k, Math.PI + tomba, 'punho', cor, o); }
    if (m.tipo === 'palma') mao(c, x, m.y, m.k, (m.st === 'avisa' ? -dp * 0.35 : m.st === 'ataca' ? m.vai * 0.3 : 0) + tomba, 'aberta', cor, o);
    if (m.tipo === 'garra') mao(c, x, m.y, m.k, (m.st === 'ataca' || m.st === 'agarra' ? m.vai : dp) * 1.35 + tomba, m.st === 'agarra' ? 'punho' : 'garra', cor, o);
    if (m.tipo === 'dedo') mao(c, x, m.y, m.k, dp * 1.5 + tomba, 'dedo', cor, o);
    if (m.tipo === 'palmas') [-1, 1].forEach(function (l) { mao(c, m.x + l * m.sep + treme, m.y, m.k, -l * 0.12 + tomba, 'aberta', cor, Object.assign({}, o, { olha: -l })); });
    const bx = mx(m), by = m.y - 118 * m.k; if (m.st === 'avisa') K.letra(c, '!', bx + 44, by + 6, 46, '#fde047'); circ(c, bx, by, 23, 'rgba(255,255,255,.92)', CORES[T.fraco], 5); K.emoji(c, ARMAS[T.fraco], bx, by + 1, 26); if (!m.boss) { caixa(c, bx - 34, by + 27, 68, 10, 5, 'rgba(15,15,35,.7)'); caixa(c, bx - 32, by + 29, Math.max(4, 64 * clamp(m.hp / m.max, 0, 1)), 6, 3, '#4ade80'); }
  }
  function fundo(c, W, H, t) {
    if ((terra === 0 || terra === 3) && G.cidadeReal && G.cidadeReal.rua(c, W, H, chaoY(), cam, z, terra ? G.cidadeReal.outro('neve') : G.cidadeReal.dia(0), t)) return;
    const T = TERRAS[terra], y = chaoY(), q = c.createLinearGradient(0, 0, 0, y); q.addColorStop(0, T.ceu[0]); q.addColorStop(1, T.ceu[1]); c.fillStyle = q; c.fillRect(0, 0, W, H); circ(c, W * 0.78, H * 0.17, 30, terra === 4 ? '#fde7ff' : '#fff6bf');
    const passo = 118 * z, o = cam * 0.35 * z; for (let i = Math.floor((o - passo) / passo); i * passo - o < W + passo; i++) {
      const x = i * passo - o, h = (90 + (Math.abs(i * 53) % 110)) * z, w = passo * 0.8; c.fillStyle = T.longe;
      if (terra === 0) { c.fillRect(x, y - h, w, h); c.fillStyle = 'rgba(255,255,255,.55)'; for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / (26 * z)) - 1; b++) c.fillRect(x + w * (0.16 + a * 0.26), y - h + (12 + b * 26) * z, w * 0.14, 12 * z); }
      else if (terra === 1) { if (i % 3) { caixa(c, x + w * 0.4, y - h * 0.55, 15 * z, h * 0.55, 7 * z, '#4d9355'); caixa(c, x + w * 0.4 - 22 * z, y - h * 0.4, 28 * z, 11 * z, 5 * z, '#4d9355'); caixa(c, x + w * 0.4 - 22 * z, y - h * 0.5, 11 * z, h * 0.14, 5 * z, '#4d9355'); } else poli(c, [[x - w * 0.4, y], [x + w * 0.6, y - h], [x + w * 1.6, y]], T.longe); }
      else if (terra === 2) { c.fillRect(x, y - 42 * z, passo + 1, 42 * z); if (i % 2) { caixa(c, x, y - 66 * z, w, 34 * z, 4, ['#e76f51', '#f4a261', '#457b9d'][Math.abs(i) % 3], E, 2); caixa(c, x + 10 * z, y - 98 * z, w * 0.7, 32 * z, 4, ['#2a9d8f', '#e9c46a', '#e63946'][Math.abs(i) % 3], E, 2); } }
      else if (terra === 3) { poli(c, [[x - w * 0.3, y], [x + w * 0.5, y - h * 1.2], [x + w * 1.3, y]], T.longe); poli(c, [[x + w * 0.28, y - h * 0.87], [x + w * 0.5, y - h * 1.2], [x + w * 0.72, y - h * 0.87]], '#fff'); }
      else { c.fillRect(x, y - h, w, h); for (let a = 0; a < 3; a++) c.fillRect(x + w * a * 0.38, y - h - 12 * z, w * 0.22, 13 * z); caixa(c, x + w * 0.36, y - h * 0.7, w * 0.24, 28 * z, 9 * z, '#fde047'); }
    }
    c.fillStyle = T.chao; c.fillRect(0, y, W, H - y); c.fillStyle = T.topo; c.fillRect(0, y, W, 11 * z); c.fillStyle = 'rgba(255,255,255,.22)'; for (let x = -((cam * z) % (90 * z)) - 90 * z; x < W; x += 90 * z) c.fillRect(x, y + 34 * z, 44 * z, 7 * z);
  }
  function botaoArma(c, a, x, y, r, brilha) {
    const v = a === 'laser' ? p.calor : a === 'escudo' ? p.esc : 0; K.botao(c, a, x, y, r, ARMAS[a], { cor: CORES[a], brilha: brilha, apagado: (a === 'laser' && p.quente) || (a === 'escudo' && p.esc < 0.05), tam: 0.95 });
    if (a === 'laser' || a === 'escudo') { c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = 'rgba(15,15,35,.5)'; c.beginPath(); c.arc(x, y, r * 0.86, -Math.PI / 2, Math.PI * 1.5); c.stroke(); if (v > 0.01) { c.strokeStyle = a === 'laser' ? (p.quente ? '#fde047' : '#b91c1c') : '#0369a1'; c.beginPath(); c.arc(x, y, r * 0.86, -Math.PI / 2, -Math.PI / 2 + TAU * v); c.stroke(); } }
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(); medidas(); fundo(c, W, H, t);
    if (parte === 'festa') {
      const y0 = deitado ? H * 0.5 : H * 0.4, k = Math.min(W / 420, H / 520); c.save(); c.translate(W / 2, y0); c.scale(k, k); robo(c, -70, 0, t, { dir: 1, mira: -0.8 + Math.sin(t * 4) * 0.2, anda: 0, murroT: 9 }); mao(c, 95, -92 + Math.sin(t * 5) * 7, 1, Math.sin(t * 8) * 0.13, 'aberta', '#22c55e', { chapeu: TERRAS[terra].chapeu }); c.restore(); K.pinta(c);
      K.letra(c, 'GANHASTE! 🏆', W / 2, y0 + 34, 30, '#ffd166', W - 30); K.letra(c, 'Que mão fica mais forte?', W / 2, y0 + 68, 19, '#fff', W - 30);
      const r = clamp(Math.min(W / 10.5, H / 9), 32, 52); LISTA.forEach(function (a, i) { const x = W / 2 + (i - 1.5) * r * 2.35, y = Math.min(H - sa.b - r * 1.7, y0 + 90 + r * 1.3); K.botao(c, 'mais-' + a, x, y, r, ARMAS[a], { cor: CORES[a], brilha: ft > 1 }); K.letra(c, '⭐' + (nivel[a] + 1), x, y + r + 14, 16); }); return;
    }
    c.save(); c.translate(W / 2 - cam * z, chaoY()); c.scale(z, z);
    [[0, 1], [AW, -1]].forEach(function (q) { for (let i = 0; i < 3; i++) caixa(c, q[0] - q[1] * (i * 44) - 22, -44, 44, 44, 6, i % 2 ? '#fff' : '#ef4444', E, 3); });
    c.globalAlpha = 0.25; c.beginPath(); c.ellipse(p.x, 5, 52, 9, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.globalAlpha = 1;
    maos.filter(function (m) { return p.preso !== m; }).forEach(function (m) { desMao(c, m, t); });
    if (laserAte) { const x0 = p.x + p.dir * (8 + Math.cos(p.mira) * 72), y0 = p.y - 114 + Math.sin(p.mira) * 72, g = 5 + nivel.laser * 1.3 + Math.sin(t * 60) * 2; c.lineCap = 'round'; [[g * 3.2, 'rgba(255,60,60,.35)'], [g * 1.7, '#ff4d4d'], [g * 0.7, '#fff']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(x0, y0); c.lineTo(laserAte.x, laserAte.y); c.stroke(); }); circ(c, laserAte.x, laserAte.y, g * 2.2, 'rgba(255,255,255,.8)'); }
    if (!(p.inv > 0 && p.inv < 1.25 && p.dorme <= 0 && Math.floor(t * 14) % 2)) robo(c, p.x, p.y, t, { dir: p.dir, mira: p.mira, anda: p.anda, ar: p.y < 0, pistQ: p.pistQ, murroT: p.murroT, escOn: p.escOn, quente: p.quente, dorme: p.dorme > 0 });
    if (p.preso) { desMao(c, p.preso, t); K.letra(c, '👊 👊 👊', p.x, -238, 40 + Math.sin(t * 14) * 5); } if (p.dorme > 0) K.emoji(c, '🔋', p.x + 46, p.y - 190 + Math.sin(t * 6) * 6, 46);
    for (const q of tiros) { if (G.real && G.real.brilha) G.real.brilha(c, q.x, q.y, 24, q.mau ? '#a855f7' : q.volta ? '#38bdf8' : '#ffd166', 1.6); circ(c, q.x, q.y, q.mau ? 19 : 14, q.mau ? 'rgba(168,85,247,.4)' : 'rgba(255,209,102,.45)'); circ(c, q.x, q.y, q.mau ? 13 : 9, q.mau ? '#a855f7' : q.volta ? '#38bdf8' : '#ffd166', '#fff', 3); }
    c.restore(); K.pinta(c);
    caixa(c, sa.l + 10, sa.t + 12, 40 + p.max * 21, 44, 14, 'rgba(15,15,40,.65)'); for (let i = 0; i < p.max; i++) { c.globalAlpha = i < p.hp ? 1 : 0.22; K.emoji(c, '🔋', sa.l + 26 + i * 21, sa.t + 34, 20); } c.globalAlpha = 1; K.letra(c, chefe ? '👑' : clamp(vaga + 1, 1, VAGAS) + '/' + VAGAS, sa.l + 32 + p.max * 21, sa.t + 34, 16, '#fff', 30);
    if (chefe) { const w = Math.min(320, W * 0.6), x = W / 2 - w / 2, y = sa.t + (deitado ? 26 : 74); caixa(c, x - 4, y - 4, w + 8, 24, 12, 'rgba(15,15,40,.75)'); caixa(c, x, y, Math.max(10, w * clamp(chefe.hp / chefe.max, 0, 1)), 16, 8, TIPOS[chefe.tipo].cor); K.letra(c, TERRAS[terra].chefe, W / 2, y + 32, 15); }
    const a = alvo(), fr = p.preso ? 'murro' : a ? TIPOS[a.tipo].fraco : '', r = deitado ? clamp(H * 0.17, 54, 78) : clamp(W * 0.17, 54, 84), b = deitado ? clamp(H * 0.115, 38, 54) : clamp(W * 0.118, 38, 58), dx = b * 2.3, x1 = W - sa.r - b - 14, y1 = H - sa.b - b - 16;
    K.stick(c, 'anda', sa.l + r + 14, H - sa.b - r - 18, r, '#14b8a6'); botaoArma(c, 'laser', x1 - dx, y1 - dx, b, fr === 'laser'); botaoArma(c, 'pistola', x1, y1 - dx, b, fr === 'pistola'); botaoArma(c, 'escudo', x1 - dx, y1, b, fr === 'escudo'); botaoArma(c, 'murro', x1, y1, b, fr === 'murro');
  };
  S.api = function () { return { p: p, maos: maos, tiros: tiros, parte: parte, terra: terra, vaga: vaga, chefe: chefe, nivel: nivel, recargas: recargas, alvo: alvo, mx: mx, poe: function (i) { terra = i; festaMao = false; novaTerra(); }, chefeJa: function () { vaga = VAGAS - 1; fila = []; maos = []; espera = 0; }, junta: novaMao }; };
  G.scenes.quatromaos = S;
})();
