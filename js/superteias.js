/* O SUPER TEIAS (ditado do Isaac, 2026-12-24): "outro jogo que somos o spider e temos que
   apanhar com teias e vencemos aos mauzões". Herói nosso, o Super Teias: fato roxo, óculos
   amarelos e cachecol verde (o outro tem dono).
   Toca-se num mauzão e a teia vai até lá: quando está todo embrulhado, o casulo sobe para a
   TEIA GRANDE. Também se apanham no ar as tartes que eles atiram e devolvem-se. 🕸️ é a rede
   gigante, que se carrega ao apanhar. 5 sítios, cada um com o seu chefe. Ninguém se magoa: os
   mauzões pedem desculpa e vão na carrinha para a prisão simpática lanchar. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-superteias';
  const K = G.kit('superteias', { esq: 'left', dir: 'right', salta: 'jump', teia: 'fire', rede: 'horn' }, { salta: 0, teia: 2, rede: 3 });
  const circ = K.circ, caixa = K.caixa, poli = K.poli, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, E = '#1e1b2e';
  const SITIOS = [
    { nome: 'A RUA DAS LOJAS', ceu: ['#5bb8ff', '#ffe9c9'], casa: ['#e07a5f', '#f2cc8f', '#81b29a', '#e9a6a6'], chao: '#6b7280', noite: false, chefe: 'BARÃO TARTE', cc: '#d97706', ic: '🥧' },
    { nome: 'OS TELHADOS À NOITE', ceu: ['#10123a', '#4a3a8c'], casa: ['#3d405b', '#4a4e79', '#5b3f73', '#34495e'], chao: '#2f2b45', noite: true, chefe: 'DONA VENTOSA', cc: '#db2777', ic: '🐙' },
    { nome: 'O PORTO', ceu: ['#58c4dd', '#fff1c1'], casa: ['#d1495b', '#00798c', '#edae49', '#30638e'], chao: '#8d6e4f', noite: false, chefe: 'CAPITÃO MELECA', cc: '#65a30d', ic: '🟢' },
    { nome: 'O PARQUE', ceu: ['#7dd3fc', '#dcfce7'], casa: ['#2d8659', '#48a86b', '#3a7d44', '#69b578'], chao: '#7c9a5b', noite: false, chefe: 'O RATO TURBO', cc: '#64748b', ic: '🧀' },
    { nome: 'O CASTELO DO REI MAUZÃO', ceu: ['#2b0a3d', '#d4517a'], casa: ['#4b5563', '#6b7280', '#525b6b', '#3f4654'], chao: '#374151', noite: true, chefe: 'O REI MAUZÃO', cc: '#7c3aed', ic: '👑' }
  ];
  const TIPOS = {
    ladrao: { hp: 1, v: 105, cor: '#374151', tam: 1 }, janela: { hp: 1, v: 0, cor: '#b45309', tam: 0.95 }, voador: { hp: 1, v: 120, cor: '#0369a1', tam: 0.95 },
    rapido: { hp: 1, v: 210, cor: '#be123c', tam: 0.9 }, grandao: { hp: 3, v: 55, cor: '#6d28d9', tam: 1.55 }, carro: { hp: 4, v: 130, cor: '#991b1b', tam: 1.2 }
  };
  let fase, ft, tempo, sitio = 0, volta = 0, h, maus, teias, tiros, casulos, chefe, falta, total, nasce, energia, rede, combo, comboT, lanche, u, chaoY, total2, presos, avisou;

  function novoSitio() {
    maus = []; teias = []; tiros = []; casulos = []; chefe = null; energia = 5; rede = 0; combo = 0; comboT = 0; lanche = 0; nasce = 1; avisou = {};
    total = 12 + sitio * 2 + volta * 4; falta = total; total2 = 0; fase = 'joga'; ft = 0; h = { x: G.W / 2, y: 0, vy: 0, dir: 1, t: 0, atira: 0, inv: 0 };
    K.banner('🕸️ ' + SITIOS[sitio].nome, 2600);
  }
  S.enter = function () {
    K.reset(); const g = K.le(GUARDA, {}); sitio = clamp(g.sitio || 0, 0, 4); volta = g.volta || 0; presos = g.presos || 0; tempo = 0; medidas(); novoSitio();
    K.diz('Sou o Super Teias! Toca nos mauzões para os apanhar com a teia!', true);
  };
  function guarda() { K.guarda(GUARDA, { sitio: sitio, volta: volta, presos: presos }); }
  function medidas() { u = clamp(Math.min(G.W / 480, G.H / 560), 0.62, 1.5); chaoY = G.H * (G.W > G.H ? 0.8 : 0.74); }
  function janelas() {      // onde se espreita, conforme o ecrã
    const n = G.W > G.H ? 6 : 4, l = []; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) l.push({ x: G.W * (i + 0.5) / n, y: chaoY - (150 + j * 125) * u }); return l.filter(function (q) { return q.y > 130; });
  }
  function nascer() {
    const lista = ['ladrao', 'janela']; if (total - falta > 2 || sitio > 0) lista.push('voador'); if (total - falta > 5 || sitio > 0) lista.push('grandao'); if (sitio > 0) lista.push('rapido'); if (sitio > 1) lista.push('carro');
    let t = K.esc(lista); const lado = Math.random() < 0.5 ? -1 : 1, T = TIPOS[t], m = { t: t, dir: -lado, hp: T.hp, max: T.hp, x: lado < 0 ? -50 : G.W + 50, y: 0, idade: 0, tiroT: rnd(1.2, 2.6), leva: 0, fase: rnd(0, 6), alt: rnd(170, 290) };
    if (t === 'janela') { const j = K.esc(janelas().filter(function (q) { return !maus.some(function (n) { return n.t === 'janela' && Math.abs(n.x - q.x) < 5 && Math.abs(n.jy - q.y) < 5; }); })); if (!j) return; m.x = j.x; m.jy = j.y; }
    maus.push(m);
  }
  function pos(m) {          // onde está o centro do mauzão no ecrã
    const T = TIPOS[m.t]; if (m.t === 'janela') return { x: m.x, y: m.jy - 6 * u, r: 34 * u };
    if (m.t === 'voador') return { x: m.x, y: Math.max(125, chaoY - m.alt * u + Math.sin(m.idade * 2.2 + m.fase) * 26 * u), r: 38 * u };
    return { x: m.x, y: chaoY - 34 * u * T.tam, r: 36 * u * T.tam };
  }
  function posChefe() { return { x: chefe.x, y: chaoY - 92 * u + Math.min(0, chefe.y), r: 82 * u }; }
  function mao() { return { x: h.x + h.dir * 16 * u, y: chaoY + h.y - 62 * u }; }

  function atira(x, y) {
    if (h.atira > 0 || lanche > 0 || fase !== 'joga') return;
    h.atira = 0.16; h.dir = x < h.x ? -1 : 1; let alvo = null, d = 1e9;
    const ve = function (o, q, folga) { const k = Math.hypot(q.x - x, q.y - y) - q.r - folga; if (k < 0 && k < d) { d = k; alvo = o; } };
    tiros.forEach(function (t) { if (!t.meu) ve({ k: 'tiro', o: t }, { x: t.x, y: t.y, r: 20 * u }, 26 * u); });
    if (!alvo) { maus.forEach(function (m) { if (!m.fora) ve({ k: 'mau', o: m }, pos(m), 34 * u); }); if (chefe && !chefe.fora) ve({ k: 'chefe', o: chefe }, posChefe(), 20 * u); }
    teias.push({ x: x, y: y, t: 0, alvo: alvo, d: 0.13 }); K.sfx('teia');
  }
  function automatico() {    // teclado ou comando: aponta ao mais perto
    let m = null, d = 1e9; const ve = function (q, peso) { const k = Math.hypot(q.x - h.x, q.y - chaoY) * peso; if (k < d) { d = k; m = q; } };
    tiros.forEach(function (t) { if (!t.meu) ve(t, 0.6); }); maus.forEach(function (n) { const q = pos(n); if (!n.fora && q.x > 0 && q.x < G.W) ve(q, 1); }); if (chefe && !chefe.fora) ve(posChefe(), 1.3);
    if (m) atira(m.x, m.y); else atira(h.x + h.dir * 160, chaoY - 200 * u);
  }
  function apanha(m) {
    m.hp--; m.leva = 0.35; const q = pos(m); K.explode(q.x, q.y, 9, ['#fff', '#e9d5ff'], 180);
    if (m.hp > 0) { K.sfx('rede'); return; }
    m.fora = true; combo++; comboT = 2.2; rede = Math.min(1, rede + 0.17); falta = Math.max(0, falta - 1); presos++; K.sfx('nhac'); K.explode(q.x, q.y, 14, ['#fff', '#c4b5fd', TIPOS[m.t].cor]);
    casulos.push({ x: q.x, y: q.y, x0: q.x, y0: q.y, t: 0, cor: TIPOS[m.t].cor, i: casulos.length }); G.addStars(1);
    if (combo > 0 && combo % 5 === 0) { K.banner('⭐ ' + combo + ' seguidos!', 1100); K.sfx('star'); G.addStars(1); }
    if (Math.random() < 0.3) K.diz(K.esc(['Apanhado!', 'Ai, estou todo colado!', 'Desculpa, Super Teias!', 'Está bem, eu devolvo tudo!']));
    if (rede >= 1 && !avisou.rede) { avisou.rede = true; K.diz('A rede gigante está pronta! Carrega nela!', true); }
  }
  function bateChefe(n) {
    if (!chefe || chefe.fora) return; chefe.hp = Math.max(0, chefe.hp - n); chefe.leva = 0.4; const q = posChefe(); K.explode(q.x, q.y, 10 + n * 6, ['#fff', '#e9d5ff', SITIOS[sitio].cc], 300); K.sfx(n > 1 ? 'smash' : 'rede'); rede = Math.min(1, rede + 0.05);
    if (chefe.hp <= 0) { chefe.fora = true; fase = 'ganhou'; ft = 0; tiros = []; presos++; K.sfx('golo'); K.banner('🕸️ Apanhaste ' + SITIOS[sitio].chefe + '!', 2600); K.diz('Apanhado com teias! Pronto, desculpa! Vou portar-me bem!', true, 0.6); K.chuva(80); }
  }
  function lancaRede() {
    if (rede < 1 || lanche > 0) return; rede = 0; avisou.rede = false; h.gig = 0.7; K.sfx('tornado'); G.shake = 0.3; tiros = tiros.filter(function (t) { return t.meu; });
    maus.slice().forEach(function (m) { const q = pos(m); if (!m.fora && q.x > -20 && q.x < G.W + 20) { m.hp = 1; apanha(m); } }); if (chefe) bateChefe(5); rede = 0; K.banner('🕸️ REDE GIGANTE!', 1300);
  }
  function dispara(x, y, ic, forca) { const d = rnd(0.95, 1.35) / (forca || 1), ax = clamp(h.x + rnd(-40, 40) * u, 20, G.W - 20), ay = chaoY - 40 * u, g = 520 * u; tiros.push({ x: x, y: y, vx: (ax - x) / d, vy: (ay - y) / d - g * d / 2, g: g, ic: ic, t: 0 }); }

  /* ---------- update ---------- */
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; medidas();
    if (fase === 'festa') {
      if (Math.random() < dt * 8) K.chuva(4); if (ft > 3 && (K.tocou('segue') || K.taps.length || K.tocou('teia'))) { novoSitio(); K.diz(SITIOS[sitio].nome, true); } K.acaba(); return;
    }
    h.t += dt; h.suja = Math.max(0, (h.suja || 0) - dt); h.atira -= dt; h.inv -= dt; h.gig = Math.max(0, (h.gig || 0) - dt); comboT -= dt; if (comboT < 0) combo = 0;
    if (lanche > 0) { lanche -= dt; if (lanche <= 0) { energia = 5; h.inv = 2; K.sfx('suit'); } }
    const mx = (K.segura('dir') ? 1 : 0) - (K.segura('esq') ? 1 : 0) || K.padEixo(0); h.anda = lanche > 0 ? 0 : mx;
    if (h.anda) { h.x = clamp(h.x + mx * 300 * u * dt, 26 * u, G.W - 26 * u); h.dir = mx > 0 ? 1 : -1; }
    if (K.tocou('salta') && h.y === 0 && lanche <= 0) { h.vy = -640 * u; K.sfx('hop'); }
    if (h.vy || h.y < 0) { h.vy += 1500 * u * dt; h.y += h.vy * dt; if (h.y >= 0) { h.y = 0; h.vy = 0; } }
    for (const q of K.taps) atira(q.x, q.y); if (K.tocou('teia')) automatico(); if (K.tocou('rede')) lancaRede();

    for (const w of teias) {
      w.t += dt; if (w.fez || w.t < w.d) continue; w.fez = true; if (!w.alvo) { K.explode(w.x, w.y, 4, ['#fff'], 90); combo = 0; continue; }
      const o = w.alvo.o; if (w.alvo.k === 'mau') { if (!o.fora) { const q = pos(o); w.x = q.x; w.y = q.y; apanha(o); } } else if (w.alvo.k === 'chefe') { const q = posChefe(); w.x = q.x; w.y = q.y; if (chefe && chefe.guarda > 0) { K.sfx('clong'); K.diz('Ah ah! Agora estou a defender-me!', false, 0.6); } else bateChefe(1); }
      else if (!o.fim && !o.meu) { w.x = o.x; w.y = o.y; devolve(o); }
    }
    teias = teias.filter(function (w) { return w.t < 0.34; });

    if (fase === 'joga' && !chefe) {
      nasce -= dt; const max = Math.min(6, 3 + sitio * 0.5 + volta); if (nasce <= 0 && maus.length < max && maus.length < falta) { nascer(); nasce = Math.max(0.5, 1.25 - sitio * 0.1 - volta * 0.15); }
      if (falta <= 0 && !maus.length) {
        const hp = 14 + sitio * 3 + volta * 6; chefe = { x: G.W + 120 * u, y: 0, hp: hp, max: hp, t: 0, tiroT: 2, dir: -1, leva: 0, guarda: 0, gT: 5 }; K.banner(SITIOS[sitio].ic + ' ' + SITIOS[sitio].chefe + '!', 2400); K.sfx('trovao'); K.diz('Cuidado! Vem aí ' + SITIOS[sitio].chefe + '! Apanha o que ele atira e devolve!', true);
      }
    }
    for (const m of maus) {
      if (m.fora) continue; m.idade += dt; m.leva = Math.max(0, m.leva - dt); const T = TIPOS[m.t], q = pos(m), cola = m.leva > 0 ? 0.1 : 1 - (1 - m.hp / m.max) * 0.5;
      m.x += m.dir * T.v * u * cola * (1 + volta * 0.12) * dt; if (m.t !== 'janela') { if (m.x < -60) { m.dir = 1; m.x = -55; } if (m.x > G.W + 60) { m.dir = -1; m.x = G.W + 55; } }
      m.tiroT -= dt; if (m.tiroT < 0 && q.x > 30 && q.x < G.W - 30 && m.leva <= 0) { m.tiroT = rnd(2.8, 4.6) - sitio * 0.15; dispara(q.x, q.y - 20 * u, K.esc(['🥧', '🍅', '🍌']), 0.9); K.sfx('pop'); }
      if (m.t === 'janela' && m.idade > 6) { m.idade = 0; const l = janelas(), j = K.esc(l); if (j) { m.x = j.x; m.jy = j.y; } }
    }
    maus = maus.filter(function (m) { return !m.fora; });

    if (chefe && !chefe.fora) {
      const c = chefe; c.t += dt; c.leva = Math.max(0, c.leva - dt); c.tiroT -= dt; c.guarda = Math.max(0, c.guarda - dt); c.gT -= dt; const v = (sitio === 3 ? 230 : 95) * u; c.x += c.dir * v * (c.leva > 0 ? 0.2 : 1) * dt; if (c.x < 90 * u) c.dir = 1; if (c.x > G.W - 90 * u) c.dir = -1;
      c.y = sitio === 1 || sitio === 4 ? -Math.abs(Math.sin(c.t * 1.8)) * 70 * u : 0;
      if (c.gT < 0) { c.gT = rnd(5, 7); c.guarda = 1.8; K.sfx('escudo'); }
      if (c.tiroT < 0) { c.tiroT = Math.max(1, rnd(1.7, 2.4) - sitio * 0.12 - volta * 0.15); const n = c.hp < c.max / 2 ? 2 : 1, q = posChefe(); for (let i = 0; i < n; i++) dispara(q.x, q.y - 40 * u, SITIOS[sitio].ic === '👑' ? '🎂' : SITIOS[sitio].ic, 0.85 + i * 0.2); K.sfx('canhao'); }
    }
    for (const t of tiros) {
      t.t += dt; t.vy += t.g * dt; t.x += t.vx * dt; t.y += t.vy * dt; if (t.fim) continue;
      if (t.meu) { const a = t.alvo, q = a === chefe && chefe ? posChefe() : (a ? pos(a) : null); if (q) { const k = Math.min(1, t.t / 0.32); t.x = lerp(t.x0, q.x, k); t.y = lerp(t.y0, q.y, k) - Math.sin(k * Math.PI) * 50 * u; } if (t.t > 0.32) { t.fim = true; if (a === chefe) bateChefe(3); else if (a && !a.fora) { a.hp = 1; apanha(a); } K.explode(t.x, t.y, 12, ['#fff', '#fcd34d']); } continue; }
      if (h.inv <= 0 && lanche <= 0 && Math.abs(t.x - h.x) < 28 * u && t.y > chaoY + h.y - 88 * u && t.y < chaoY + h.y + 5) {
        t.fim = true; energia--; h.inv = 1.4; h.suja = 1.6; K.sfx('atchim'); K.explode(t.x, t.y, 16, ['#fff7ed', '#fca5a5', '#fde68a']); combo = 0;
        if (energia <= 0) { lanche = 3; K.banner('🥪 Pausa para o lanche!', 2600); K.diz('Vou comer uma sandes e já volto!', true); }
      } else if (t.y > chaoY + 8) { t.fim = true; K.explode(t.x, chaoY, 7, ['#fff7ed', '#fca5a5'], 120); }
    }
    tiros = tiros.filter(function (t) { return !t.fim; });
    for (const q of casulos) q.t += dt;
    if (fase === 'ganhou' && ft > 3.4) { fase = 'festa'; ft = 0; total2 = casulos.length + 1; sitio++; if (sitio > 4) { sitio = 0; volta++; } guarda(); K.sfx('tada'); G.addStars(5); K.chuva(120); K.diz('Vencemos os mauzões! Vão para a prisão simpática lanchar.', true); }
    K.acaba();
  };
  function devolve(t) {
    let a = chefe && !chefe.fora ? chefe : null; if (!a) { let d = 1e9; maus.forEach(function (m) { const q = pos(m), k = Math.hypot(q.x - t.x, q.y - t.y); if (!m.fora && k < d) { d = k; a = m; } }); }
    t.meu = true; t.t = 0; t.x0 = t.x; t.y0 = t.y; t.alvo = a; t.vx = 0; t.vy = 0; t.g = 0; K.sfx('ping'); if (!avisou.dev) { avisou.dev = true; K.diz('Boa! Devolveste!'); } G.addStars(1);
  }

  /* ---------- desenhos ---------- */
  function teiaR(c, x, y, r, cor, n, lw) {      // teia redonda
    c.strokeStyle = cor; c.lineWidth = lw || 2; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    for (let k = 1; k <= 4; k++) for (let i = 0; i <= n; i++) { const a = i / n * TAU + 0.2, q = r * k / 4.3, m = a - TAU / n / 2; if (!i) c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.quadraticCurveTo(x + Math.cos(m) * q * 0.86, y + Math.sin(m) * q * 0.86, x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke();
  }
  function heroi(c, x, y, k, t) {
    c.save(); c.translate(x, y); c.scale(k * h.dir, k); c.lineCap = 'round'; c.lineJoin = 'round'; const ar = h.y < 0, m = h.anda ? Math.sin(t * 13) * 12 : 0, ex = Math.sin(t * 9) * 4, br = h.atira > -0.12;
    c.strokeStyle = '#22c55e'; c.lineWidth = 9; c.beginPath(); c.moveTo(-6, -58); c.quadraticCurveTo(-26, -60 + ex, -42, -50 - ex); c.stroke();
    [[-7, m, '#5b21b6'], [8, -m, '#7c3aed']].forEach(function (p) { c.strokeStyle = E; c.lineWidth = 14; c.beginPath(); c.moveTo(p[0], -28); c.lineTo(p[0] + p[1] - (ar ? 6 : 0), ar ? -12 : -5); c.stroke(); c.strokeStyle = p[2]; c.lineWidth = 10; c.stroke(); caixa(c, p[0] + p[1] - 6 - (ar ? 6 : 0), ar ? -14 : -9, 17, 9, 4, '#facc15', E, 2); });
    caixa(c, -16, -60, 32, 36, 10, '#7c3aed', E, 3); caixa(c, -16, -33, 32, 7, 3, '#22c55e'); teiaR(c, 1, -46, 10, '#facc15', 6, 1.5);
    const braco = function (a, l, cor) { c.save(); c.translate(0, -54); c.rotate(a); c.strokeStyle = E; c.lineWidth = 13; c.beginPath(); c.moveTo(4, 0); c.lineTo(l, 0); c.stroke(); c.strokeStyle = cor; c.lineWidth = 9; c.stroke(); circ(c, l + 3, 0, 7, '#facc15', E, 2); c.restore(); };
    braco(br ? -0.55 : 0.9 + m * 0.03, br ? 30 : 22, '#7c3aed'); if (h.gig > 0) braco(-2.3, 30, '#7c3aed');
    circ(c, 2, -78, 20, '#7c3aed', E, 3); poli(c, [[-13, -92], [-10, -108], [0, -96]], '#5b21b6', E, 2); poli(c, [[6, -97], [14, -107], [16, -90]], '#5b21b6', E, 2);
    caixa(c, -12, -88, 33, 17, 8, '#facc15', E, 3); circ(c, 0, -80, 5.5, '#fff', E, 1.5); circ(c, 13, -80, 5.5, '#fff', E, 1.5); circ(c, 1.5, -80, 2.4, E); circ(c, 14.5, -80, 2.4, E); c.strokeStyle = E; c.lineWidth = 2.5; c.beginPath(); c.arc(8, -69, 5, 0.2, Math.PI - 0.3); c.stroke();
    if (h.suja > 0) { [[-4, -92, 9], [14, -88, 8], [6, -70, 9]].forEach(function (q) { circ(c, q[0], q[1], q[2], '#fff7ed'); }); } c.restore();
  }
  function gente(c, x, y, k, cor, dir, t, o) {       // um mauzão: gorro, máscara e cara de maroto
    c.save(); c.translate(x, y); c.scale(k * dir, k); c.lineCap = 'round'; const m = o.anda ? Math.sin(t * o.anda) * 10 : 0;
    if (o.jato) { caixa(c, -25, -58, 13, 30, 5, '#94a3b8', E, 2); poli(c, [[-24, -27], [-18, -8 - Math.sin(t * 40) * 6], [-13, -27]], '#fb923c'); }
    if (!o.meio) [[-7, m], [7, -m]].forEach(function (p) { c.strokeStyle = E; c.lineWidth = 11; c.beginPath(); c.moveTo(p[0], -26); c.lineTo(p[0] + p[1], -4); c.stroke(); if (o.patins) circ(c, p[0] + p[1], -1, 5, '#facc15', E, 2); });
    caixa(c, -17, -58, 34, 35, 10, cor, E, 3); c.fillStyle = 'rgba(255,255,255,.8)'; [-50, -40, -31].forEach(function (q) { c.fillRect(-14, q, 28, 4); });
    if (o.saco) { circ(c, -24, -46, 15, '#a16207', E, 2.5); K.letra(c, '€', -24, -45, 14); } circ(c, 13, -38 + m * 0.3, 7, '#f2c6a0', E, 2);
    circ(c, 1, -73, 17, '#f2c6a0', E, 3); c.fillStyle = cor; c.beginPath(); c.arc(1, -77, 18, Math.PI, 0); c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke(); caixa(c, -14, -80, 31, 11, 5, E); circ(c, 1, -74.5, 3.6, '#fff'); circ(c, 12, -74.5, 3.6, '#fff'); circ(c, 2.5, -74, 1.7, E); circ(c, 13.5, -74, 1.7, E);
    c.lineWidth = 2.5; c.beginPath(); if (o.triste) c.arc(7, -60, 4, Math.PI, 0); else { c.moveTo(3, -63); c.quadraticCurveTo(10, -58, 14, -65); } c.stroke(); circ(c, 1, -96, 4.5, '#fff', E, 1.5); c.restore();
  }
  function fios(c, x, y, r, n) { c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 3.5 * u; for (let i = 0; i < n * 3; i++) { const a = (i / (n * 3) - 0.5) * r * 1.7; c.beginPath(); c.moveTo(x - r * 0.8, y + a - 5); c.quadraticCurveTo(x, y + a + 12, x + r * 0.8, y + a - 3); c.stroke(); } }
  function mauzao(c, m, t) {
    const T = TIPOS[m.t], q = pos(m), k = u * T.tam, sx = m.leva > 0 ? Math.sin(t * 60) * 3 : 0;
    if (m.t === 'janela') { const w = 34 * u; caixa(c, q.x - w - 5, q.y - w - 5, w * 2 + 10, w * 2 + 10, 5, '#fff', E, 2); c.save(); c.beginPath(); c.rect(q.x - w, q.y - w, w * 2, w * 2); c.clip(); c.fillStyle = '#1e293b'; c.fillRect(q.x - w, q.y - w, w * 2, w * 2); gente(c, q.x + sx, q.y + 56 * u + (1 - Math.min(1, m.idade * 3)) * 60 * u, k, T.cor, q.x > h.x ? -1 : 1, t, { meio: true }); c.restore(); }
    else if (m.t === 'carro') { c.save(); c.translate(m.x + sx, chaoY); c.scale(k * m.dir, k); c.restore(); gente(c, m.x, chaoY - 14 * k, k * 0.8, T.cor, m.dir, t, { meio: true }); c.save(); c.translate(m.x + sx, chaoY); c.scale(k * m.dir, k); poli(c, [[-52, -14], [-54, -38], [-20, -40], [-14, -28], [30, -30], [54, -20], [54, -10], [-50, -10]], T.cor, E, 3); circ(c, -32, -10, 13, E); circ(c, 34, -10, 13, E); circ(c, -32, -10, 6, '#cbd5e1'); circ(c, 34, -10, 6, '#cbd5e1'); circ(c, 50, -20, 5, '#fde047'); circ(c, -44, -48, 14, '#a16207', E, 2.5); c.restore(); }
    else gente(c, m.x + sx, m.t === 'voador' ? q.y + 40 * k : chaoY, k, T.cor, m.dir, t + m.fase, { anda: m.t === 'voador' ? 3 : (m.t === 'rapido' ? 16 : 10), saco: m.t === 'ladrao' || m.t === 'grandao', jato: m.t === 'voador', patins: m.t === 'rapido' });
    if (m.hp < m.max) fios(c, q.x, q.y, q.r * 0.9, m.max - m.hp);
  }
  function desenhaChefe(c, t) {
    const b = chefe, T = SITIOS[sitio], y = chaoY + b.y, sx = b.leva > 0 ? Math.sin(t * 60) * 6 : 0; c.save(); c.translate(b.x + sx, y); c.scale(u * 1.05, u * 1.05); c.lineCap = 'round'; c.lineJoin = 'round'; const cor = T.cc, esc = K.tom(cor, 0.7), tr = b.fora;
    if (sitio === 1) for (let i = 0; i < 8; i++) { const l = i < 4 ? -1 : 1, n = i % 4, w = Math.sin(t * 3 + i) * 14; c.strokeStyle = E; c.lineWidth = 19; c.beginPath(); c.moveTo(l * 20, -44); c.quadraticCurveTo(l * (60 + n * 12), -90 + n * 26 + w, l * (72 + n * 16), -50 + n * 16 - w); c.stroke(); c.strokeStyle = n % 2 ? cor : esc; c.lineWidth = 13; c.stroke(); }
    if (sitio === 3) { caixa(c, -84, -36, 168, 24, 10, '#facc15', E, 4); [-56, 56].forEach(function (x) { circ(c, x, -12, 17, E); circ(c, x, -12, 8, '#cbd5e1'); }); c.strokeStyle = '#fda4af'; c.lineWidth = 8; c.beginPath(); c.moveTo(-40, -50); c.quadraticCurveTo(-90, -60, -98, -96 + Math.sin(t * 7) * 9); c.stroke(); }
    else { caixa(c, -36, -22, 30, 22, 7, E); caixa(c, 6, -22, 30, 22, 7, E); }
    if (sitio === 4) poli(c, [[-48, -112], [48, -112], [74, -8], [-74, -8]], '#be123c', E, 4);
    if (sitio === 2) { c.beginPath(); c.moveTo(-62, -8); for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; c.lineTo(Math.cos(a) * (62 + Math.sin(t * 4 + i) * 4), -20 + Math.sin(a) * 104); } c.lineTo(62, -8); c.closePath(); c.fillStyle = cor; c.fill(); c.strokeStyle = E; c.lineWidth = 4; c.stroke(); }
    else { c.beginPath(); c.ellipse(0, -66, 52, 50, 0, 0, TAU); c.fillStyle = cor; c.fill(); c.strokeStyle = E; c.lineWidth = 4; c.stroke(); circ(c, 0, -58, 26, 'rgba(255,255,255,.22)'); }
    [-1, 1].forEach(function (l) { if (sitio === 1) return; c.save(); c.translate(l * 48, -86); c.rotate(l * (b.guarda > 0 ? 1.1 : -0.5 + Math.sin(t * 4 + l) * 0.35)); caixa(c, -9, 0, 18, 46, 8, esc, E, 3); circ(c, 0, 50, 13, sitio === 3 ? '#fda4af' : '#f2c6a0', E, 3); c.restore(); });
    const pele = sitio === 2 ? cor : (sitio === 3 ? '#94a3b8' : (sitio === 1 ? '#f9a8d4' : '#f2c6a0')); if (sitio === 3) [-34, 34].forEach(function (x) { circ(c, x, -164, 20, '#94a3b8', E, 4); circ(c, x, -164, 10, '#fda4af'); }); circ(c, 0, -132, 36, pele, E, 4);
    [-13, 13].forEach(function (x) { circ(c, x, -138, 10, '#fff', E, 3); circ(c, x + clamp((h.x - b.x) / 70, -4, 4), -137, 4.5, E); }); c.strokeStyle = E; c.lineWidth = 5; c.beginPath(); if (!tr) { c.moveTo(-26, -155); c.lineTo(-7, -147); c.moveTo(26, -155); c.lineTo(7, -147); } c.stroke();
    if (sitio === 0) { c.fillStyle = '#451a03'; c.beginPath(); c.ellipse(-13, -118, 15, 6, 0.3, 0, TAU); c.ellipse(13, -118, 15, 6, -0.3, 0, TAU); c.fill(); caixa(c, -30, -190, 60, 28, 6, '#fff', E, 3); circ(c, -20, -194, 15, '#fff', E, 3); circ(c, 0, -200, 17, '#fff', E, 3); circ(c, 20, -194, 15, '#fff', E, 3); }
    if (sitio === 1) { for (let i = 0; i < 5; i++) circ(c, -28 + i * 14, -168, 11, '#9d174d', E, 2); } if (sitio === 2) { poli(c, [[-44, -160], [44, -160], [22, -186], [-22, -186]], E); K.emoji(c, '⚓', 0, -172, 18); } if (sitio === 3) { circ(c, 0, -124, 7, '#fda4af', E, 2); caixa(c, -36, -168, 72, 12, 5, '#dc2626', E, 3); } if (sitio === 4) { poli(c, [[-34, -162], [-38, -200], [-17, -180], [0, -206], [17, -180], [38, -200], [34, -162]], '#fbbf24', E, 4); circ(c, 0, -174, 5, '#dc2626'); }
    c.lineWidth = 4; c.beginPath(); if (tr) c.arc(0, -104, 9, Math.PI + 0.3, -0.3); else c.arc(0, -118, 13, 0.3, Math.PI - 0.3); c.stroke();
    if (b.guarda > 0) { c.globalAlpha = 0.45; circ(c, 0, -90, 112, '#93c5fd', '#fff', 6); c.globalAlpha = 1; K.emoji(c, '🛡️', 0, -230, 34); } c.restore();
    const q = posChefe(), f = 1 - b.hp / b.max; if (f > 0) fios(c, q.x + sx, q.y + 10 * u, 72 * u, Math.ceil(f * 4));
    if (!tr) { const w = Math.min(280, G.W * 0.5), x = G.W / 2 - w / 2, yb = (K.sa ? K.sa.t : 0) + 74; caixa(c, x - 4, yb - 4, w + 8, 24, 12, 'rgba(15,10,35,.7)'); caixa(c, x, yb, Math.max(8, w * b.hp / b.max), 16, 8, cor); K.letra(c, T.chefe, G.W / 2, yb + 34, 16); }
  }
  function fundo(c, W, H, t) {
    const T = SITIOS[sitio], g = c.createLinearGradient(0, 0, 0, chaoY); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]);
    const CR = G.real && G.real.real && sitio < 3 ? G.cidadeReal : null; if (!CR) { c.fillStyle = g; c.fillRect(0, 0, W, H); } const dia = CR && CR.dia([1, 4, 0][sitio]); if (CR) { G.real.luz = dia.luz; CR.fundo(c, W, H, { x: 900, y: (H / 2 - chaoY) / u, k: u }, dia, t); }
    else if (T.noite) { for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.5 * Math.abs(Math.sin(t + i))) + ')'; c.fillRect((i * 97) % W, (i * 53) % (chaoY * 0.6), 2.5, 2.5); } circ(c, W * 0.82, chaoY * 0.3, 28 * u, '#fef3c7'); } else { G.gfx.sun(c, W * 0.85, chaoY * 0.3, 24 * u, t); for (let i = 0; i < 3; i++) G.gfx.cloud(c, ((i * 0.37 + t * 0.008) % 1.2 - 0.1) * W, chaoY * (0.18 + i * 0.1), 26 * u, 0.8); }
    const n = W > H ? 6 : 4, lw = W / n; for (let i = 0; i < n; i++) {
      const alt = (330 + ((i * 53) % 60)) * u, x = i * lw, cor = T.casa[i % 4];
      if (CR) { const b = { x: 0, w: Math.round(lw / u) - 4, h: Math.round(alt / u), cor: cor, i: i + sitio * 7 }; c.save(); c.translate(x + 2 * u, chaoY); c.scale(u, u); c.drawImage(CR.predio(b, dia), 0, -b.h, b.w, b.h); CR.telhado(c, b, dia); c.restore(); continue; }
      c.fillStyle = cor; c.fillRect(x + 1, chaoY - alt, lw - 2, alt); c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(x + lw - 10 * u, chaoY - alt, 9 * u, alt);
      if (sitio === 4) for (let k = 0; k < 4; k++) { c.fillStyle = cor; c.fillRect(x + k * lw / 4 + 3, chaoY - alt - 16 * u, lw / 7, 18 * u); } else if (sitio === 3) circ(c, x + lw / 2, chaoY - alt, lw * 0.55, cor); else caixa(c, x - 3, chaoY - alt - 9 * u, lw + 6, 13 * u, 4, K.tom(cor.length === 7 ? cor : '#666666', 0.7));
      if (sitio === 0 || sitio === 2) { c.fillStyle = 'rgba(30,41,59,.55)'; c.fillRect(x + lw * 0.16, chaoY - 72 * u, lw * 0.68, 72 * u); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#fff' : '#ef4444'; c.fillRect(x + lw * 0.1 + k * lw * 0.8 / 6, chaoY - 92 * u, lw * 0.8 / 6, 22 * u); } }
    }
    janelas().forEach(function (j) { const w = 30 * u; caixa(c, j.x - w - 4, j.y - w - 10 * u, w * 2 + 8, w * 2 + 8, 4, 'rgba(255,255,255,.65)'); caixa(c, j.x - w, j.y - w - 6 * u, w * 2, w * 2, 3, T.noite ? '#fde68a' : '#bae6fd'); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(j.x - 2, j.y - w - 6 * u, 4, w * 2); });
    if (CR) { c.save(); c.translate(0, chaoY); c.scale(u, u); CR.chao(c, -20, W / u + 20, (H - chaoY) / u + 10, dia); c.restore(); return; }
    c.fillStyle = T.chao; c.fillRect(0, chaoY - 2, W, H); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, chaoY - 2, W, 7 * u); c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 10; x < W; x += 90) c.fillRect(x, chaoY + 42 * u, 46, 6);
  }
  function casulo(c, x, y, k, cor, t) { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 17, 25, 0, 0, TAU); c.fillStyle = '#f5f3ff'; c.fill(); c.strokeStyle = '#a78bfa'; c.lineWidth = 2; c.stroke(); for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(-15, i * 8); c.quadraticCurveTo(0, i * 8 + 9, 15, i * 8 - 3); c.stroke(); } caixa(c, -12, -15, 24, 11, 5, cor); circ(c, -5, -10, 3.4, '#fff'); circ(c, 5, -10, 3.4, '#fff'); circ(c, -5, -9, 1.6, E); circ(c, 5, -9, 1.6, E); c.restore(); }

  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), dt = W > H; if (!u) medidas();
    if (fase === 'festa') { festa(c, W, H, t, sa); return; } fundo(c, W, H, t);
    // a teia grande, no canto, onde ficam os casulos
    const tx = sa.l + 62 * u, ty = sa.t + (dt ? 128 : 150) * (dt ? Math.min(1, H / 460) : 1), tr = 62 * u; teiaR(c, tx, ty, tr * 1.15, SITIOS[sitio].noite ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.95)', 9, 2.5);
    const vistos = casulos.slice(-9);
    casulos.forEach(function (q) { const i = vistos.indexOf(q), k = clamp(q.t / 0.7, 0, 1), e = k * k * (3 - 2 * k); if (i < 0) return; const a = q.i * 2.4, dx = tx + Math.cos(a) * tr * 0.62 * (q.i % 9 ? 1 : 0), dy = ty + Math.sin(a) * tr * 0.62 * (q.i % 9 ? 1 : 0), x = lerp(q.x0, dx, e), y = lerp(q.y0, dy, e) - Math.sin(e * Math.PI) * 60 * u; if (k < 1) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke(); } casulo(c, x, y, lerp(1.4, 0.68, e) * u, q.cor, t); });
    for (const m of maus) if (m.t === 'janela') mauzao(c, m, t); for (const m of maus) if (m.t !== 'janela') mauzao(c, m, t); if (chefe) desenhaChefe(c, t);
    if (!(h.inv > 0 && lanche <= 0 && Math.floor(t * 12) % 2)) heroi(c, h.x, chaoY + h.y, u * 1.12, t); if (lanche > 0) K.emoji(c, '🥪', h.x + 30 * u, chaoY - 62 * u + Math.sin(t * 12) * 4, 34 * u);
    for (const q of tiros) { c.save(); c.translate(q.x, q.y); c.rotate(q.t * 5); if (q.meu) teiaR(c, 0, 0, 26 * u, '#fff', 7, 2); K.emoji(c, q.ic, 0, 0, 34 * u); c.restore(); if (!q.meu) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 27 * u, 0, TAU); c.stroke(); } }
    const mm = mao(); for (const w of teias) { const k = Math.min(1, w.t / w.d), x = lerp(mm.x, w.x, k), y = lerp(mm.y, w.y, k); c.globalAlpha = w.t > w.d ? 1 - (w.t - w.d) / 0.22 : 1; c.strokeStyle = '#fff'; c.lineWidth = 5 * u; c.beginPath(); c.moveTo(mm.x, mm.y); c.quadraticCurveTo((mm.x + x) / 2, (mm.y + y) / 2 + 18 * (1 - k), x, y); c.stroke(); c.strokeStyle = '#c4b5fd'; c.lineWidth = 1.5; c.stroke(); teiaR(c, x, y, (k < 1 ? 13 : 30) * u, '#fff', 8, 3); c.globalAlpha = 1; }
    if (h.gig > 0) { c.globalAlpha = h.gig / 0.7; teiaR(c, W / 2, chaoY * 0.55, Math.max(W, H) * 0.75 * (1.1 - h.gig), '#fff', 14, 6); c.globalAlpha = 1; }
    K.pinta(c);
    caixa(c, sa.l + 10, sa.t + 12, 190, 44, 14, 'rgba(20,12,45,.62)'); for (let i = 0; i < 5; i++) G.gfx.heart(c, sa.l + 28 + i * 19, sa.t + 34, 8, i < energia ? '#ff4d6d' : 'rgba(255,255,255,.25)'); K.letra(c, chefe ? '👑' : '🦹 ' + falta, sa.l + 160, sa.t + 34, 18, '#fff', 62);
    if (combo > 2) K.letra(c, 'x' + combo, W - sa.r - 40, sa.t + 110, 28, '#facc15');
    if (total - falta === 0 && !chefe && maus.length) { const q = pos(maus[0]); if (q.x > 20 && q.x < W - 20) K.emoji(c, '👆', q.x, q.y + q.r + 22 * u + Math.sin(t * 7) * 7, 40 * u); }
    const b = dt ? clamp(H * 0.1, 34, 50) : clamp(W * 0.1, 36, 52), by = H - sa.b - b - 10; K.botao(c, 'esq', sa.l + b + 10, by, b, '⬅️'); K.botao(c, 'dir', sa.l + b * 3 + 20, by, b, '➡️'); K.botao(c, 'salta', W - sa.r - b - 10, by, b, '⬆️');
    const rx = W - sa.r - b * 3.2 - 20; K.botao(c, 'rede', rx, by, b, '🕸️', { apagado: rede < 1, brilha: rede >= 1, cor: '#a78bfa' }); c.strokeStyle = '#facc15'; c.lineWidth = 6; c.beginPath(); c.arc(rx, by, b + 3, -Math.PI / 2, -Math.PI / 2 + TAU * rede); c.stroke();
  };
  function festa(c, W, H, t, sa) {      // a carrinha leva-os para lanchar
    const s0 = sitio; sitio = (sitio + 4) % 5; fundo(c, W, H, t); sitio = s0; const x = lerp(-220 * u, W / 2, Math.min(1, ft / 1.6)); c.save(); c.translate(x, chaoY + 14 * u); c.scale(u * 1.25, u * 1.25);
    caixa(c, -120, -112, 170, 96, 12, '#2563eb', E, 4); caixa(c, 50, -78, 62, 62, 12, '#fff', E, 4); caixa(c, 68, -70, 34, 26, 5, '#bae6fd', E, 2); caixa(c, -108, -100, 146, 56, 6, '#0f172a'); for (let i = 0; i < 4; i++) { c.save(); c.beginPath(); c.rect(-108, -100, 146, 56); c.clip(); casulo(c, -88 + i * 36, -66 + Math.sin(t * 5 + i) * 2, 0.95, ['#374151', '#0369a1', '#6d28d9', '#be123c'][i], t); c.restore(); } K.letra(c, 'PRISÃO SIMPÁTICA', -35, -30, 14, '#fff', 150); caixa(c, 70, -90, 26, 12, 5, Math.sin(t * 12) > 0 ? '#ef4444' : '#3b82f6', E, 2); [-78, 72].forEach(function (q) { circ(c, q, -14, 18, E); circ(c, q, -14, 8, '#cbd5e1'); }); c.restore();
    h.anda = 0; heroi(c, W * 0.5, chaoY - 148 * u - Math.abs(Math.sin(t * 4)) * 16 * u, u * 1.3, t); K.pinta(c);
    K.letra(c, 'VENCEMOS OS MAUZÕES!', W / 2, sa.t + H * 0.17, 32, '#facc15', W - 30); K.letra(c, '🕸️ ' + total2 + ' apanhados aqui · ' + presos + ' ao todo', W / 2, sa.t + H * 0.17 + 38, 18, '#fff', W - 30); if (ft > 3) K.botao(c, 'segue', W / 2, H - sa.b - 56, 40, '▶️', { brilha: true });
  }
  S.api = function () { return { fase: fase, sitio: sitio, falta: falta, maus: maus, tiros: tiros, chefe: chefe, energia: energia, rede: rede, h: h, pos: pos, posChefe: posChefe, atira: atira, lancaRede: lancaRede, poeSitio: function (s) { sitio = s; novoSitio(); }, venceMaus: function () { falta = 0; maus = []; } }; };
  G.scenes.superteias = S;
})();
