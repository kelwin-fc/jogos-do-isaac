/* GINÁSTICA NO ESPAÇO (pedido do Isaac, 2026-12-25): "um jogo novo que temos que fazer a ginástica
   e entrar em naves que disparamos aos maus, mas tem que ser muito difícil".
   1) Percurso de ginástica a correr: saltar, salto mortal (salto duplo), deslizar, trampolim,
      argolas e bolas. As estrelas dão força à nave. No fim salta-se para dentro da nave.
   2) Nave: disparar aos Mãozudos (mauzões de mãos grandes) e ao chefe do planeta. 🤸 é a pirueta
      que escapa a tudo. São 5 planetas e 5 naves, cada uma com o seu tiro.
   É difícil, mas nunca acaba: sem corações volta-se ao último tapete, sem escudos à mesma vaga.
   Ninguém se magoa: quem leva com os tiros de estrelas fica amigo. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-ginastica', LAT = 480;
  const K = G.kit('ginastica', { salta: 'jump', desliza: 'down', fogo: 'fire', pirueta: 'jump' }, { salta: 0, desliza: 1, fogo: 2, pirueta: 0 });
  const circ = K.circ, caixa = K.caixa, poli = K.poli, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, E = '#1b1633';
  const PLANETAS = [
    { nome: 'A LUA', ceu: ['#141a45', '#5a6bb5'], chao: '#9aa3c0', topo: '#d5dbef', nave: 'COMETA', cor: '#fb8500', chefe: 'O MÃOZÃO', cc: '#ef4444', tiro: 'recto' },
    { nome: 'MARTE', ceu: ['#4a1530', '#f08a5d'], chao: '#b5523b', topo: '#f0a27a', nave: 'LEQUE', cor: '#06b6d4', chefe: 'A DONA PALMADA', cc: '#ec4899', tiro: 'leque' },
    { nome: 'O PLANETA GELADO', ceu: ['#0f3057', '#8fd8f5'], chao: '#6fb1d6', topo: '#ffffff', nave: 'ÍMAN', cor: '#22c55e', chefe: 'O CAPITÃO LUVAS', cc: '#0ea5e9', tiro: 'iman' },
    { nome: 'O PLANETA DOCE', ceu: ['#5b1a6b', '#ffa6d9'], chao: '#d9659f', topo: '#ffe3f3', nave: 'TROVÃO', cor: '#eab308', chefe: 'O DOUTOR DEDOS', cc: '#a855f7', tiro: 'fura' },
    { nome: 'A BASE DOS MAUZÕES', ceu: ['#0b0716', '#6b1f3a'], chao: '#3f3a55', topo: '#8b7fb0', nave: 'SUPERNOVA', cor: '#e11d48', chefe: 'O REI MÃOZUDO', cc: '#f59e0b', tiro: 'tudo' }
  ];
  let nivel = 0, volta = 0, parte, ft, tempo, g, n, z, deitado, forca, L, esc, tentativas;

  function guarda() { K.guarda(GUARDA, { nivel: nivel, volta: volta }); }
  S.enter = function () { K.reset(); const q = K.le(GUARDA, {}); nivel = clamp(q.nivel || 0, 0, 4); volta = q.volta || 0; tempo = 0; tentativas = 0; medidas(); novoGinasio(); };
  function medidas() { deitado = G.W > G.H; z = clamp(Math.min(G.W / 620, G.H / 560), 0.5, 1.5); esc = Math.min(G.W, G.H) / LAT; L = Math.max(G.W, G.H) / esc; }

  /* ========== 1: GINÁSTICA ========== */
  const DIFIC = function () { return nivel + volta * 1.5; };
  function novoGinasio() {
    parte = 'ginasio'; ft = 0; const d = DIFIC(), v = 345 + d * 17, obs = [], est = [], tapetes = [0]; let x = 900, antes = '';
    const tipos = ['barreira', 'barra', 'buraco', 'bola', 'trampolim']; if (d >= 1) tipos.push('muro', 'dupla'); if (d >= 0) tipos.push('argolas'); const total = Math.round(18 + d * 4), folga = Math.max(0.62, 0.98 - d * 0.055);
    for (let i = 0; i < total; i++) {
      let t = i < 2 ? ['barreira', 'barra'][i] : K.esc(tipos); while (t === antes) t = K.esc(tipos); antes = t; if (t === 'bola') x += v * 0.35; const o = { t: t, x: x, w: 30 };
      if (t === 'barreira') o.h = 58 + rnd(0, 18); if (t === 'muro') { o.h = 176; o.w = 44; } if (t === 'barra') { o.w = 60 + rnd(0, 90); } if (t === 'buraco') o.w = v * rnd(0.42, 0.52); if (t === 'dupla') o.w = v * 0.92; if (t === 'bola') { o.bx = 0; o.h = 58; o.w = 58; } if (t === 'trampolim') { o.w = v * 0.44 + 60; o.muro = v * 0.38; o.h = 255; } if (t === 'argolas') { o.w = v * 1.3; o.ax = x + v * 0.4; }
      obs.push(o); const alto = { barreira: -150, muro: -245, barra: -26, buraco: -165, dupla: -215, bola: -150, trampolim: -330, argolas: -215 }[t]; for (let k = 0; k < 3; k++) est.push({ x: x + o.w / 2 + (k - 1) * 52, y: alto + (t === 'barra' ? 0 : Math.abs(k - 1) * 20) });
      x += o.w + v * (folga + (t === 'trampolim' ? 0.45 : t === 'bola' || t === 'muro' ? 0.3 : 0.12) + rnd(0, 0.22)); if ((i + 1) % 6 === 0 && i < total - 2) { tapetes.push(x); x += v * 0.75; }
    }
    g = { v: v, obs: obs, est: est, tapetes: tapetes, fim: x + 260, x: 0, y: 0, vy: 0, chao: true, duplo: true, desl: 0, vidas: 4, inv: 0, tomba: 0, vira: 0, estrelas: 0, pausa: 1.6, arg: null, anda: 0, volta: 0 };
    K.banner('🤸 ' + PLANETAS[nivel].nome, 2300); K.diz(tentativas++ ? 'Vamos à ginástica!' : 'Hora da ginástica! Salta, desliza e corre até à nave!', true);
  }
  function noTapete() { let t = 0; for (const x of g.tapetes) if (x <= g.x + 5) t = x; return t; }
  function repoe(x) { g.x = x; g.y = 0; g.vy = 0; g.chao = true; g.duplo = true; g.desl = 0; g.arg = null; g.inv = 1.1; g.pausa = 0.9; g.tomba = 0; g.vira = 0; g.obs.forEach(function (o) { if (o.x + o.w > x) { o.bx = 0; o.feito = false; } }); }
  function tropeca(cai, o) {
    if (g.inv > 0 && !cai) return; g.vidas--; K.sfx(cai ? 'splash' : 'ouch'); G.shake = 0.25; const q = telaG(g.x, g.y - 40); K.explode(q.x, q.y, 14, ['#fff', '#ffd166', '#fb8500']);
    if (g.vidas <= 0) { g.vidas = 4; g.volta++; repoe(noTapete()); g.pausa = 2; K.banner('💪 Respira fundo! Outra vez!', 1900); K.diz('Respira fundo! Tu consegues!', true); } else if (cai) { repoe(Math.max(noTapete(), o.x - g.v * 0.8)); } else { g.inv = 1.3; g.tomba = 0.5; }
  }
  function telaG(x, y) { return { x: G.W * 0.24 + (x - g.x) * z, y: baseG() + y * z }; }
  function baseG() { return G.H * (deitado ? 0.72 : 0.6); }
  function upGin(dt) {
    g.pausa -= dt; g.inv -= dt; g.tomba = Math.max(0, g.tomba - dt); g.vira = Math.max(0, g.vira - dt); if (g.pausa > 0) return;
    const salta = K.tocou('salta') || G.input.justPressed('up') || K.taps.length > 0, baixo = K.segura('desliza');
    g.x += g.v * (g.tomba > 0 ? 0.6 : 1) * dt; g.anda += dt;
    if (g.arg) {              // nas argolas: balança e sai disparado
      g.arg.t += dt; const k = g.arg.t / 0.62, a = -0.9 + k * 1.8; g.x = g.arg.o.ax + Math.sin(a) * 120; g.y = -330 + Math.cos(a) * 120 + 70; if (k >= 1) { g.x = g.arg.o.ax + 94; g.arg = null; g.vy = -640; g.duplo = true; g.vira = 0.55; K.sfx('whee'); }
    } else {
      if (salta) { if (g.chao) { g.vy = -770; g.chao = false; g.desl = 0; K.sfx('hop'); } else if (g.duplo) { g.vy = -690; g.duplo = false; g.vira = 0.55; K.sfx('whoosh'); } }
      if (baixo && !g.chao && g.vy > -500) g.vy = Math.max(g.vy, 900);     // descer depressa
      if (g.chao) g.desl = baixo ? 0.42 : Math.max(0, g.desl - dt); else g.desl = 0;
      let buraco = null; for (const o of g.obs) if ((o.t === 'buraco' || o.t === 'dupla' || o.t === 'argolas') && g.x > o.x + 8 && g.x < o.x + o.w - 8) buraco = o;
      if (g.chao && buraco) { g.chao = false; g.vy = 0; }
      if (!g.chao) { g.vy += 2000 * dt; g.y += g.vy * dt; if (g.y >= 0 && g.vy > 0) { if (buraco) { if (g.y > 150) { tropeca(true, buraco); return; } } else if (g.y < 60) { g.y = 0; g.vy = 0; g.chao = true; g.duplo = true; } else { const o = g.obs.filter(function (q) { return q.x < g.x; }).pop(); tropeca(true, o); return; } } }
    }
    const alt = g.desl > 0 ? 40 : 84;
    for (const o of g.obs) {
      if (o.x - g.x > 1100 || o.x + o.w < g.x - 80) { continue; } let bate = false; const perto = function (a, b) { return g.x + 15 > a && g.x - 15 < b; };
      if (o.t === 'barreira' || o.t === 'muro') bate = perto(o.x, o.x + o.w) && g.y > -o.h; else if (o.t === 'barra') bate = perto(o.x, o.x + o.w) && g.y - alt < -50 && g.y > -250;
      else if (o.t === 'bola') { if (o.x - g.x < 620) o.bx = Math.min(o.bx + 150 * dt, 220); const bx = o.x + 110 - o.bx; bate = perto(bx - 20, bx + 20) && g.y > -46; }
      else if (o.t === 'trampolim') { if (!o.feito && g.chao && g.x > o.x && g.x < o.x + 62) { o.feito = true; g.vy = -1130; g.chao = false; g.duplo = true; g.vira = 0.6; K.sfx('boing'); } bate = perto(o.x + o.muro, o.x + o.muro + 44) && g.y > -o.h; }
      else if (o.t === 'argolas' && !o.feito && !g.arg && !g.chao && Math.abs(g.x - o.ax) < 48 && g.y < -70 && g.y > -260) { o.feito = true; g.arg = { o: o, t: 0 }; K.sfx('pop'); }
      if (bate) tropeca(false, o);
    }
    for (const s of g.est) if (!s.ok && Math.abs(s.x - g.x) < 40 && s.y > g.y - 118 && s.y < g.y + 20) { s.ok = true; g.estrelas++; K.sfx('pop'); }
    if (g.x > g.fim && g.chao) { forca = g.estrelas > g.est.length * 0.66 ? 3 : (g.estrelas > g.est.length * 0.33 ? 2 : 1); parte = 'entra'; ft = 0; K.sfx('tada'); G.addStars(3); K.diz('Boa ginástica! Salta para a nave!', true); }
  }

  /* ========== 2: NAVE ========== */
  const DN = function () { return DIFIC() + 1; };      // a nave é um degrau mais difícil do que a ginástica
  function novaNave() {
    parte = 'nave'; ft = 0; n = { a: 270, b: LAT / 2, esc: 3, inv: 2, tiroT: 0, pir: 0, pirT: 0, maus: [], tiros: [], bolas: [], bonus: [], vaga: -1, vagas: 6 + nivel, espera: 1.4, fila: [], chefe: null, avisos: [], oficina: 0, amigos: 0 };
    K.banner('🚀 NAVE ' + PLANETAS[nivel].nave + '!', 2300); K.diz('Dispara aos Mãozudos! A pirueta escapa a tudo!', true);
  }
  function P(a, b) { return deitado ? { x: a * esc, y: b * esc } : { x: b * esc, y: G.H - a * esc }; }
  const HP = { recto: 2, zigue: 2, mergulho: 2, escudo: 9, caracol: 4, bomba: 3 };
  function lancaVaga() {
    const d = DN(), k = n.vaga, l = ['recto', 'zigue']; if (k > 0 || d > 0) l.push('mergulho'); if (k > 1 || d > 1) l.push('caracol', 'escudo'); if (k > 2 || d > 1) l.push('bomba'); const q = Math.round(6 + k * 0.9 + d * 1.1); n.fila = [];
    const t0 = K.esc(l); for (let i = 0; i < q; i++) { const t = Math.random() < 0.45 ? t0 : K.esc(l); n.fila.push({ em: i * Math.max(0.38, 0.8 - d * 0.05), t: t, b: 55 + ((i * 137 + k * 90) % (LAT - 110)) }); } n.vt = 0;
  }
  function bola(a, b, ang, v, cor, r) { n.bolas.push({ a: a, b: b, va: Math.cos(ang) * v, vb: Math.sin(ang) * v, cor: cor || '#ff5d8f', r: r || 11, t: 0 }); }
  function mira(a, b) { return Math.atan2(n.b - b, n.a - a); }
  function levou() {
    if (n.inv > 0 || n.pir > 0 || n.oficina > 0) return; n.esc--; n.inv = 1.7; G.shake = 0.35; K.sfx('ouch'); const q = P(n.a, n.b); K.explode(q.x, q.y, 24, ['#fff', PLANETAS[nivel].cor, '#94a3b8'], 340);
    if (n.esc <= 0) { n.oficina = 2.4; n.idas = (n.idas || 0) + 1; n.maus = []; n.bolas = []; n.avisos = []; n.fila = []; K.sfx('monta'); K.banner('🔧 Oficina rápida!', 2100); K.diz(K.esc(['A nave vai à oficina e volta já!', 'Quase! Outra vez, tu consegues!']), true); if (n.chefe) n.chefe.hp = Math.min(n.chefe.max, n.chefe.hp + n.chefe.max * 0.1); }
  }
  function dispara() {
    const t = PLANETAS[nivel].tiro, f = forca, s = function (db, vb, o) { n.tiros.push(Object.assign({ a: n.a + 34, b: n.b + db, va: 860, vb: vb || 0, t: 0, d: 1 }, o || {})); };
    if (t === 'leque') { for (let i = -f; i <= f; i++) s(i * 5, i * 95); } else if (t === 'iman') { s(-12, 0, { iman: true }); s(12, 0, { iman: true }); if (f > 1) s(0, 0); if (f > 2) s(0, 0, { iman: true }); } else if (t === 'fura') { s(0, 0, { fura: true, d: 1 + f * 0.35, g: true }); if (f > 1) { s(-20, 0); s(20, 0); } }
    else if (t === 'tudo') { s(0, 0, { fura: true, g: true }); s(-16, -90, { iman: true }); s(16, 90, { iman: true }); if (f > 1) { s(-10, 0); s(10, 0); } } else { s(-11, 0); s(11, 0); if (f > 1) s(0, 0); if (f > 2) { s(-24, -40); s(24, 40); } } K.sfx('pew');
  }
  function amigo(m) { m.amigo = true; m.at = 0; n.amigos++; G.addStars(1); K.sfx('star'); const q = P(m.a, m.b); K.explode(q.x, q.y, 16, ['#86efac', '#ffd166', '#fff']); if (m.t === 'bomba') for (let i = 0; i < 8; i++) bola(m.a, m.b, i / 8 * TAU + 0.2, 190, '#fb923c'); if (Math.random() < 0.09) n.bonus.push({ a: m.a, b: m.b, t: 0 }); if (Math.random() < 0.18) K.diz(K.esc(['Desculpa! Dá cá mais cinco!', 'Já sou teu amigo!', 'Que pontaria!']), false, 0.8); }
  function upNave(dt) {
    const d = DN(), P0 = PLANETAS[nivel]; n.inv -= dt; n.tiroT -= dt; n.pir = Math.max(0, n.pir - dt); n.pirT = Math.max(0, n.pirT - dt); n.inv = Math.max(-1, n.inv);
    if (n.oficina > 0) { n.oficina -= dt; if (n.oficina <= 0) { n.esc = 3 + Math.min(2, Math.floor(n.idas / 3));      // quem cai muitas vezes ganha mais escudos
        n.inv = 2.5; n.a = 270; n.b = LAT / 2; K.sfx('suit'); if (!n.chefe) { n.vaga--; n.espera = 1; } } return; }
    const e = K.eixo('voo'), ea = deitado ? e.x : -e.y, eb = deitado ? e.y : e.x, v = (n.pir > 0 ? 620 : 370); n.a = clamp(n.a + ea * v * dt, aMin(), L - 170); n.b = clamp(n.b + eb * v * dt, 28, LAT - 28); n.eb = eb;
    if ((K.tocou('pirueta') || G.input.justPressed('horn')) && n.pirT <= 0) { n.pir = 0.55; n.pirT = 2.1; K.sfx('whoosh'); K.diz('Pirueta!'); }
    if (K.segura('fogo') && n.tiroT <= 0) { n.tiroT = 0.17; dispara(); }
    for (const t of n.tiros) {
      t.t += dt; if (t.iman) { let al = null, dd = 330; n.maus.forEach(function (m) { const k = Math.hypot(m.a - t.a, m.b - t.b); if (!m.amigo && m.a > t.a && k < dd) { dd = k; al = m; } }); if (al) t.vb = lerp(t.vb, clamp((al.b - t.b) * 6, -620, 620), Math.min(1, dt * 9)); } t.a += t.va * dt; t.b += t.vb * dt;
      for (const m of n.maus) if (!m.amigo && Math.abs(m.a - t.a) < 30 && Math.abs(m.b - t.b) < 32 && m.a < L && !(t.ja && t.ja === m)) { m.hp -= t.d; m.leva = 0.1; if (t.fura) t.ja = m; else t.fim = true; if (m.hp <= 0) amigo(m); break; }
      const c = n.chefe; if (c && !c.amigo && !t.fim && c.entrou && Math.abs(c.a - t.a) < 70 && Math.abs(c.b - t.b) < 88) { t.fim = true; c.hp -= t.d; c.leva = 0.08; if (c.hp <= 0) venceChefe(); }
    }
    n.tiros = n.tiros.filter(function (t) { return !t.fim && t.a < L + 20 && t.b > -20 && t.b < LAT + 20; });

    // vagas
    if (!n.chefe) {
      if (n.fila.length) { n.vt += dt; while (n.fila.length && n.fila[0].em <= n.vt) { const q = n.fila.shift(); n.maus.push({ t: q.t, a: L + 50, b: q.b, b0: q.b, hp: HP[q.t] + (d > 2 ? 1 : 0), t0: rnd(0, 6), idade: 0, tiroT: rnd(0.9, 2), cor: K.esc(['#ef4444', '#8b5cf6', '#f97316', '#db2777']) }); } }
      else if (!n.maus.some(function (m) { return !m.amigo; })) { n.espera -= dt; if (n.espera <= 0) { n.espera = 1.1; n.vaga++; if (n.vaga >= n.vagas) { n.chefe = { a: L + 160, b: LAT / 2, hp: 150 + d * 48, max: 150 + d * 48, t: 0, dir: 1, tt: 1.5, pad: 0, padT: 0, leva: 0, maos: [{ e: 0 }, { e: 0 }] }; n.bolas = []; K.banner('🖐️ ' + P0.chefe + '!', 2300); K.sfx('trovao'); K.diz('Vem aí ' + P0.chefe + '! Cuidado com as mãos gigantes!', true); } else { lancaVaga(); if (n.vaga && n.vaga % 3 === 0) n.bonus.push({ a: L, b: rnd(80, LAT - 80), t: 0 }); } } }
    }
    const vb = 215 + d * 17;
    for (const m of n.maus) {
      m.idade += dt; m.leva = Math.max(0, (m.leva || 0) - dt); if (m.amigo) { m.at += dt; m.a += 60 * dt; m.b += (m.b < LAT / 2 ? -1 : 1) * m.at * 260 * dt; continue; } m.tiroT -= dt; const vivo = m.a < L - 20 && m.a > n.a + 70;
      if (m.t === 'recto') { m.a -= (165 + d * 9) * dt; if (m.tiroT < 0 && vivo) { m.tiroT = rnd(1.7, 2.7); bola(m.a, m.b, mira(m.a, m.b), vb); } }
      if (m.t === 'zigue') { m.a -= (150 + d * 9) * dt; m.b = clamp(m.b0 + Math.sin(m.idade * 2.7 + m.t0) * 120, 28, LAT - 28); if (m.tiroT < 0 && vivo) { m.tiroT = rnd(1.8, 2.8); bola(m.a, m.b, Math.PI, vb * 1.1, '#facc15'); } }
      if (m.t === 'mergulho') { if (!m.vai) { m.a = Math.max(L - 130, m.a - 260 * dt); m.b = lerp(m.b, n.b, Math.min(1, dt * 1.6)); if (m.idade > 1.5) { m.vai = true; m.ang = mira(m.a, m.b); K.sfx('guincho'); } } else { m.a += Math.cos(m.ang) * (500 + d * 22) * dt; m.b += Math.sin(m.ang) * (500 + d * 22) * dt; } }
      if (m.t === 'escudo') { m.a = Math.max(L - 230, m.a - 90 * dt); m.b = m.b0 + Math.sin(m.idade * 0.9) * 60; if (m.idade > 11) m.a -= 210 * dt * (m.idade - 11) * 3; if (m.tiroT < 0 && vivo) { m.tiroT = 2.3 - Math.min(0.7, d * 0.08); for (let i = -1; i <= 1; i++) bola(m.a, m.b, mira(m.a, m.b) + i * 0.3, vb * 0.95, '#a78bfa', 13); } }
      if (m.t === 'caracol') { m.a -= 78 * dt; m.b = m.b0 + Math.cos(m.idade * 2) * 50; if (m.tiroT < 0 && vivo) { m.tiroT = 2.6; for (let i = 0; i < 7; i++) bola(m.a, m.b, i / 7 * TAU + m.idade, vb * 0.72, '#38bdf8'); } }
      if (m.t === 'bomba') { m.a -= 112 * dt; m.b += Math.sign(n.b - m.b) * 34 * dt; }
      if (m.a < -60 || m.b < -90 || m.b > LAT + 90) { m.a = L + 60; m.b = m.b0 = rnd(60, LAT - 60); m.idade = 0; m.vai = false; } if (Math.hypot(m.a - n.a, m.b - n.b) < 44) { if (n.pir > 0) amigo(m); else levou(); if (n.oficina > 0) break; }
    }
    n.maus = n.maus.filter(function (m) { return !m.amigo || m.at < 1.8; });
    if (n.chefe) upChefe(dt, d, vb);
    for (const b of n.bolas) { b.t += dt; b.a += b.va * dt; b.b += b.vb * dt; if (Math.hypot(b.a - n.a, b.b - n.b) < b.r + 13) { if (n.pir > 0) { b.fim = true; const q = P(b.a, b.b); K.explode(q.x, q.y, 4, ['#fff', b.cor], 120); } else if (n.inv <= 0) { b.fim = true; levou(); if (n.oficina > 0) break; } } }
    n.bolas = n.bolas.filter(function (b) { return !b.fim && b.a > -20 && b.a < L + 30 && b.b > -20 && b.b < LAT + 20; });
    for (const q of n.bonus) { q.t += dt; q.a -= 95 * dt; if (Math.hypot(q.a - n.a, q.b - n.b) < 46) { q.ok = true; K.sfx('heart'); if (n.esc < 4) { n.esc++; K.banner('🛡️ Mais um escudo!', 1000); } else G.addStars(2); } } n.bonus = n.bonus.filter(function (q) { return !q.ok && q.a > -30; });
  }
  function aMin() { return deitado ? 70 : (G.H * 0.02 + raio() * 2 + 40) / esc; }
  function raio() { return deitado ? clamp(G.H * 0.17, 54, 80) : clamp(G.W * 0.17, 56, 86); }
  function venceChefe() { const c = n.chefe; c.amigo = true; c.at = 0; n.bolas = []; n.avisos = []; n.maus.forEach(function (m) { if (!m.amigo) amigo(m); }); K.sfx('golo'); K.chuva(90); K.banner('🙌 DÁ CÁ MAIS CINCO!', 2600); K.diz('Pronto, ganhaste! Dá cá mais cinco! Agora sou teu amigo!', true, 0.6); }
  function upChefe(dt, d, vb) {
    const c = n.chefe; c.t += dt; c.leva = Math.max(0, c.leva - dt); if (c.amigo) { c.at += dt; if (c.at > 3.2) { parte = 'festa'; ft = 0; nivel++; if (nivel > 4) { nivel = 0; volta++; } guarda(); K.sfx('tada'); K.chuva(120); G.addStars(8); } return; }
    const alvo = L - (deitado ? 150 : 210); if (c.a > alvo) { c.a -= 150 * dt; if (c.a <= alvo) { c.a = alvo; c.entrou = true; } return; }
    const brava = c.hp < c.max / 2 ? 1.35 : 1; c.b += c.dir * (62 + d * 7) * brava * dt; if (c.b < 120) c.dir = 1; if (c.b > LAT - 120) c.dir = -1; c.padT -= dt; if (c.padT <= 0) { c.padT = 4.6; const l = [0, 1, 4]; if (nivel > 0 || volta) l.push(2); if (nivel > 1 || volta) l.push(3); let p = K.esc(l); if (p === c.pad) p = l[(l.indexOf(p) + 1) % l.length]; c.pad = p; c.tt = 0.7; c.k = 0; }
    c.tt -= dt; if (c.tt <= 0 && c.padT > 0.5) {
      c.k++; const m = mira(c.a - 40, c.b);
      if (c.pad === 0) { c.tt = 1.15 / brava; const q = 2 + (d > 1 ? 1 : 0); for (let i = -q; i <= q; i++) bola(c.a - 50, c.b, m + i * 0.23, vb * 1.05); K.sfx('pew'); }
      if (c.pad === 1) { c.tt = 0.13 / brava; bola(c.a - 40, c.b, Math.PI + Math.sin(c.k * 0.37) * 1.05, vb * 0.95, '#facc15'); }
      if (c.pad === 2) { c.tt = 1.7 / brava; const furo = clamp(n.b + rnd(-120, 120), 80, LAT - 80); for (let b = 14; b < LAT; b += 32) if (Math.abs(b - furo) > 62) bola(c.a - 40, b, Math.PI, vb * 0.8, '#38bdf8', 12); K.sfx('canhao'); }
      if (c.pad === 3) { c.tt = 1.5 / brava; if (n.maus.length < 4) n.maus.push({ t: 'mergulho', a: L - 130, b: rnd(60, LAT - 60), b0: 100, hp: 2, t0: 0, idade: 0.4, tiroT: 9, cor: '#f97316' }); }
      if (c.pad === 4) { c.tt = 1.35 / brava; n.avisos.push({ b: n.b, t: 0, lado: c.k % 2 }); K.sfx('monta'); }
    }
    for (const w of n.avisos) { w.t += dt; if (w.t > 0.85 && !w.pum) { w.pum = true; K.sfx('smash'); G.shake = 0.3; } if (w.t > 0.85 && w.t < 1.15 && Math.abs(n.b - w.b) < 58) levou(); if (n.oficina > 0) break; } n.avisos = n.avisos.filter(function (w) { return w.t < 1.5; });
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; medidas();
    if (parte === 'ginasio') upGin(dt); else if (parte === 'entra') { if (ft > 2.7) novaNave(); } else if (parte === 'nave') upNave(dt); else { if (Math.random() < dt * 8) K.chuva(4); if (ft > 2.5 && (K.tocou('segue') || K.tocou('fogo') || K.taps.length)) novoGinasio(); }
    K.acaba();
  };

  /* ========== DESENHOS ========== */
  function heroi(c, x, y, k, t, o) {        // o ginasta: fato laranja e azul, fita na testa
    c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round'; if (o.vira > 0) { c.translate(0, -44); c.rotate((1 - o.vira / 0.55) * TAU); c.translate(0, 44); }
    const membro = function (x0, y0, x1, y1, x2, y2, w, cor) { [[w + 5, E], [w, cor]].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }); };
    if (o.desl) { c.translate(0, 4); membro(-14, -14, 12, -14, 38, -8, 11, '#1d4ed8'); caixa(c, -36, -28, 30, 22, 9, '#fb8500', E, 3); membro(-28, -20, -40, -8, -50, -6, 7, '#f2c6a0'); c.translate(-8, 40); } else {
      const m = o.ar ? 0.9 : Math.sin(t * 15) * 0.9, s = Math.sin(m) * 17; if (o.pend) { membro(-4, -30, -10, -14, -16, 2, 10, '#1d4ed8'); membro(4, -30, 0, -14, -8, 3, 10, '#2563eb'); } else { membro(-3, -30, -3 - s * 0.6, -16, -5 - s * 1.2, o.ar ? -12 : -5, 10, '#1d4ed8'); membro(4, -30, 6 + s * 0.6, -17, 4 + s * 1.2, o.ar ? -16 : -5, 10, '#2563eb'); }
      caixa(c, -14, -58, 28, 31, 9, '#fb8500', E, 3); c.fillStyle = '#fff'; c.fillRect(-13, -45, 26, 5); if (o.pend) { membro(-10, -52, -25, -72, -10, -108, 7, '#f2c6a0'); membro(12, -52, 29, -72, 12, -108, 7, '#f2c6a0'); } else { membro(-8, -52, -16 + s * 0.5, -42, -12 + s, -34, 7, '#f2c6a0'); membro(9, -52, 17 - s * 0.5, o.ar ? -64 : -42, 20 - s, o.ar ? -76 : -36, 7, '#f2c6a0'); } }
    circ(c, 2, -75, 17, '#f2c6a0', E, 3); c.beginPath(); c.arc(2, -78, 17.5, Math.PI * 0.95, Math.PI * 2.02); c.fillStyle = '#5b3a1e'; c.fill(); caixa(c, -16, -82, 36, 7, 3, '#e11d48', E, 1.5); poli(c, [[-15, -80], [-32, -86 + Math.sin(t * 12) * 4], [-30, -76]], '#e11d48'); circ(c, 7, -71, 2.6, E); circ(c, 14, -71, 2.6, E); c.strokeStyle = E; c.lineWidth = 2; c.beginPath(); c.arc(10, -66, 4, 0.1, Math.PI - 0.1); c.stroke(); c.restore();
  }
  function nave(c, k, i, t, piloto) {      // de cima, a apontar para cima
    const C = PLANETAS[i].cor, D = K.tom(C, 0.7); c.save(); c.scale(k, k); c.lineJoin = 'round'; poli(c, [[-9, 26], [0, 44 + Math.sin(t * 45) * 9], [9, 26]], '#fde047'); poli(c, [[-5, 26], [0, 36 + Math.sin(t * 45) * 5], [5, 26]], '#fff');
    const asas = [[[-10, -2], [-42, 20], [-38, 28], [-10, 20]], [[-8, -14], [-46, -6], [-44, 24], [-9, 18]], [[-10, 4], [-34, -10], [-42, 26], [-10, 20]], [[-9, -8], [-50, 14], [-30, 18], [-34, 30], [-9, 20]], [[-10, -10], [-36, -22], [-50, 22], [-24, 18], [-10, 26]]][i]; poli(c, asas, D, E, 3); poli(c, asas.map(function (q) { return [-q[0], q[1]]; }), D, E, 3);
    poli(c, [[0, -44], [13, -16], [15, 20], [8, 28], [-8, 28], [-15, 20], [-13, -16]], C, E, 3); caixa(c, -4, 8, 8, 16, 3, '#fff'); circ(c, 0, -10, 11, '#bae6fd', E, 2.5); if (piloto) { circ(c, 0, -9, 7, '#f2c6a0'); c.fillStyle = '#e11d48'; c.fillRect(-7, -14, 14, 3.5); } c.restore();
  }
  function maoG(c, x, y, k, l, cor, aberta) { c.save(); c.translate(x, y); c.scale(k * l, k); for (let i = 0; i < 4; i++) { c.save(); c.translate(-14 + i * 10, -8); c.rotate((i - 1.5) * (aberta ? 0.22 : 0.05)); caixa(c, -5, -26, 10, 28, 5, cor, E, 2.5); c.restore(); } c.save(); c.translate(-18, 4); c.rotate(-0.9); caixa(c, -5, -20, 10, 24, 5, cor, E, 2.5); c.restore(); caixa(c, -20, -12, 40, 32, 12, cor, E, 3); c.restore(); }
  function cara(c, r, zanga, t) { [-0.38, 0.38].forEach(function (x) { circ(c, x * r, -r * 0.12, r * 0.24, '#fff', E, 2); circ(c, x * r, -r * 0.06, r * 0.11, E); }); c.strokeStyle = E; c.lineWidth = Math.max(2.5, r * 0.09); c.lineCap = 'round'; c.beginPath(); if (zanga) { c.moveTo(-r * 0.66, -r * 0.5); c.lineTo(-r * 0.16, -r * 0.3); c.moveTo(r * 0.66, -r * 0.5); c.lineTo(r * 0.16, -r * 0.3); } c.stroke(); c.beginPath(); if (zanga) c.arc(0, r * 0.62, r * 0.26, Math.PI + 0.3, -0.3); else c.arc(0, r * 0.28, r * 0.34, 0.2, Math.PI - 0.2); c.stroke(); }
  function mau(c, m, t) {
    const q = P(m.a, m.b), am = m.amigo, C = am ? '#22c55e' : (m.leva > 0 ? '#ffffff' : m.cor); c.save(); c.translate(q.x, q.y); c.scale(esc, esc); const b = Math.sin(t * 7 + m.t0) * 0.3;
    if (m.t === 'bomba') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; poli(c, [[Math.cos(a - 0.2) * 20, Math.sin(a - 0.2) * 20], [Math.cos(a) * 34, Math.sin(a) * 34], [Math.cos(a + 0.2) * 20, Math.sin(a + 0.2) * 20]], '#64748b', E, 2); } circ(c, 0, 0, 23, C, E, 3); cara(c, 21, !am, t); c.restore(); return; }
    [-1, 1].forEach(function (l) { c.save(); c.translate(l * 34, 0); c.rotate(l * (am ? 0.4 + b : -0.2 + b * 0.5)); maoG(c, 0, 0, 0.62, l, C, am || m.t === 'mergulho'); c.restore(); });
    if (m.t === 'mergulho') poli(c, [[-18, -22], [18, -22], [0, 34]], K.tom(m.cor, 0.7), E, 3); c.beginPath(); c.ellipse(0, 10, 32, 14, 0, 0, TAU); c.fillStyle = '#94a3b8'; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke(); for (let i = -2; i <= 2; i++) circ(c, i * 12, 13, 3, (Math.floor(t * 6) + i) % 2 ? '#fde047' : '#f97316'); circ(c, 0, -6, 20, C, E, 3); c.save(); c.translate(0, -5); cara(c, 19, !am, t); c.restore();
    if (m.t === 'caracol') { c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.55 + t * 4; c.lineTo(Math.cos(a) * i * 0.7, -30 + Math.sin(a) * i * 0.5); } c.stroke(); } if (m.t === 'escudo' && !am) { c.globalAlpha = 0.35 + 0.05 * m.hp; circ(c, 0, 0, 44, '#c4b5fd', '#fff', 4); c.globalAlpha = 1; } if (am) K.emoji(c, '💚', 0, -44, 22); c.restore();
  }
  function chefe(c, t) {
    const b = n.chefe, i = nivel, q = P(b.a, b.b), am = b.amigo, C = am ? '#22c55e' : (b.leva > 0 && Math.floor(t * 16) % 2 ? K.tom(PLANETAS[i].cc, 1.35) : PLANETAS[i].cc), k = esc * (deitado ? 0.92 : 1); c.save(); c.translate(q.x, q.y); c.scale(k, k); [-1, 1].forEach(function (l, j) { const bate = n.avisos.some(function (w) { return w.lado === j && w.t < 1.3; }); if (bate) return; c.save(); c.translate(l * 104, am ? -20 + Math.sin(t * 9 + l) * 22 : 10 + Math.sin(t * 3 + l) * 12); maoG(c, 0, 0, 1.75, l, C, true); c.restore(); });
    c.beginPath(); c.ellipse(0, 34, 84, 32, 0, 0, TAU); c.fillStyle = '#64748b'; c.fill(); c.strokeStyle = E; c.lineWidth = 5; c.stroke(); for (let j = -3; j <= 3; j++) circ(c, j * 21, 42, 6, (Math.floor(t * 5) + j) % 2 ? '#fde047' : '#ef4444', E, 1.5); circ(c, 0, -6, 58, C, E, 5); cara(c, 54, !am, t);
    if (i === 0) { poli(c, [[-30, -54], [-44, -92], [-14, -62]], '#fff', E, 3); poli(c, [[30, -54], [44, -92], [14, -62]], '#fff', E, 3); } if (i === 1) [-34, -12, 12, 34].forEach(function (x, j) { circ(c, x, -58 - (j % 3 ? 10 : 0), 15, '#7e22ce', E, 3); }); if (i === 2) { caixa(c, -50, -66, 100, 16, 6, '#1e3a8a', E, 3); caixa(c, -36, -92, 72, 30, 10, '#fff', E, 3); K.emoji(c, '⚓', 0, -77, 22); } if (i === 3) { c.strokeStyle = '#fff'; c.lineWidth = 9; for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(j * 15, -56); c.lineTo(j * 24, -86 - Math.sin(t * 5 + j) * 6); c.stroke(); } [-21, 21].forEach(function (x) { c.strokeStyle = E; c.lineWidth = 4; c.beginPath(); c.arc(x, -12, 18, 0, TAU); c.stroke(); }); } if (i === 4) poli(c, [[-46, -46], [-54, -100], [-25, -74], [0, -110], [25, -74], [54, -100], [46, -46]], '#fbbf24', E, 4);
    if (am) K.emoji(c, '💚', 0, -130, 44); c.restore();
  }
  function ceu(c, W, H, t, v) { const D = PLANETAS[parte === 'festa' ? (nivel + 4) % 5 : nivel], q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, D.ceu[0]); q.addColorStop(1, D.ceu[1]); c.fillStyle = q; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { const f = 0.3 + (i % 4) * 0.35, o = t * v * f; const x = deitado ? (((i * 137 - o) % W) + W) % W : (i * 137) % W, y = deitado || !v ? (i * 89) % H : (i * 89 + o) % H; c.fillStyle = 'rgba(255,255,255,' + (0.35 + (i % 4) * 0.17) + ')'; c.fillRect(x, y, 1.5 + (i % 4) * 0.7, 1.5 + (i % 4) * 0.7); } return D; }
  function desGin(c, W, H, t) {
    const D = ceu(c, W, H, t, 0), y = baseG(), tr = function (x) { return W * 0.24 + (x - g.x) * z; }; circ(c, W * 0.8, H * 0.2, 40, D.topo); circ(c, W * 0.8 - 12, H * 0.2 - 8, 9, D.chao); for (let i = -1; i < W / 200 + 2; i++) { const o = (g.x * 0.25 * z) % 200; c.beginPath(); c.ellipse(i * 200 - o + 100, y, 150, 60 + Math.abs(Math.sin(i + Math.floor(g.x * 0.25 * z / 200))) * 60, 0, Math.PI, 0); c.fillStyle = K.tom(D.chao, 0.6); c.fill(); }
    c.save(); c.translate(W * 0.24 - g.x * z, y); c.scale(z, z); const x0 = g.x - W * 0.24 / z - 60, x1 = g.x + W * 0.76 / z + 60, fun = (H - y) / z + 20; let x = x0; const chao = function (a, b) { if (b <= a) return; c.fillStyle = D.chao; c.fillRect(a, 0, b - a, fun); c.fillStyle = D.topo; c.fillRect(a, 0, b - a, 12); };
    for (const o of g.obs) if (o.t === 'buraco' || o.t === 'dupla' || o.t === 'argolas') { if (o.x > x1) break; if (o.x + o.w < x0) continue; chao(x, o.x); x = Math.max(x, o.x + o.w); c.fillStyle = 'rgba(8,6,25,.8)'; c.fillRect(o.x, 8, o.w, fun); for (let k = 12; k < o.w - 8; k += 30) circ(c, o.x + k, 96 + (k * 7) % 16, 20, ['#ff5d8f', '#3a86ff', '#ffbe0b', '#06d6a0'][Math.floor(k / 30) % 4]); } chao(x, x1);
    for (const m of g.tapetes) if (m > x0 - 200 && m < x1) { caixa(c, m - 90, -6, 200, 14, 6, '#2563eb', '#fff', 3); K.emoji(c, '🚩', m - 76, -34, 44); }
    for (const o of g.obs) {
      if (o.x > x1 || o.x + o.w < x0 - 100) continue;
      if (o.t === 'barreira') { c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(o.x + 4, 0); c.lineTo(o.x + 4, -o.h); c.moveTo(o.x + 26, 0); c.lineTo(o.x + 26, -o.h); c.stroke(); caixa(c, o.x - 6, -o.h, 42, 16, 4, '#ef4444', '#fff', 3); }
      if (o.t === 'muro') { caixa(c, o.x, -o.h, o.w, o.h, 6, '#a16207', E, 4); for (let k = 0; k < 4; k++) { c.fillStyle = '#facc15'; c.fillRect(o.x + 4, -o.h + 14 + k * 42, o.w - 8, 10); } K.emoji(c, '⬆️', o.x - 80, -190, 30); K.emoji(c, '⬆️', o.x - 46, -230, 30); }
      if (o.t === 'barra') { caixa(c, o.x, -250, o.w, 200, 10, '#7c3aed', '#fff', 4); K.emoji(c, '⬇️', o.x + o.w / 2, -86, 36); for (let k = 8; k < o.w - 8; k += 20) poli(c, [[o.x + k, -50], [o.x + k + 16, -50], [o.x + k + 8, -40]], '#fde047'); }
      if (o.t === 'bola') { const bx = o.x + 110 - o.bx; c.save(); c.translate(bx, -29); c.rotate(-o.bx / 29); circ(c, 0, 0, 29, '#fb923c', E, 4); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(0, 14, 28, 0); c.stroke(); c.restore(); }
      if (o.t === 'trampolim') { caixa(c, o.x, -14, 62, 10, 5, '#22d3ee', '#fff', 3); c.strokeStyle = '#94a3b8'; c.lineWidth = 5; c.beginPath(); c.moveTo(o.x + 8, -4); c.lineTo(o.x + 18, 4); c.moveTo(o.x + 54, -4); c.lineTo(o.x + 44, 4); c.stroke(); caixa(c, o.x + o.muro, -o.h, 44, o.h, 6, '#0f766e', '#fff', 3); for (let k = 0; k < 5; k++) K.letra(c, '▲', o.x + o.muro + 22, -30 - k * 46, 20, '#5eead4'); }
      if (o.t === 'argolas') { const a = g.arg && g.arg.o === o ? -0.9 + g.arg.t / 0.62 * 1.8 : -0.5 + Math.sin(t * 2) * 0.1, ax = o.ax + Math.sin(a) * 120, ay = -470 + Math.cos(a) * 200; c.strokeStyle = '#e2e8f0'; c.lineWidth = 5; [-8, 8].forEach(function (k) { c.beginPath(); c.moveTo(o.ax + k, -470); c.lineTo(ax + k, ay - 12); c.stroke(); c.beginPath(); c.arc(ax + k, ay, 13, 0, TAU); c.strokeStyle = '#facc15'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 5; }); caixa(c, o.ax - 60, -482, 120, 14, 6, '#94a3b8', E, 3); }
    }
    for (const s of g.est) if (!s.ok && s.x > x0 && s.x < x1) K.emoji(c, '⭐', s.x, s.y + Math.sin(t * 5 + s.x) * 4, 27);
    c.save(); c.translate(g.fim + 210, -86 + (parte === 'entra' && ft > 1.3 ? -Math.pow((ft - 1.3) * 26, 2) : Math.sin(t * 2) * 4)); nave(c, 2.1, nivel, t, parte === 'entra' && ft > 1); c.restore(); K.letra(c, PLANETAS[nivel].nave, g.fim + 210, 34, 22, '#fff');
    if (parte === 'entra') { const k = clamp(ft / 1, 0, 1); if (k < 1) heroi(c, lerp(g.x, g.fim + 210, k), -Math.sin(k * Math.PI) * 190 - k * 80, 1.1, t, { ar: true, vira: 0.55 * (1 - k) }); }
    else if (!(g.inv > 0 && Math.floor(t * 14) % 2)) heroi(c, g.x, g.y + (g.arg ? 12 : 0), 1.1, g.pausa > 0 ? 0 : t, { ar: !g.chao, desl: g.desl > 0, vira: g.vira, pend: !!g.arg }); c.restore();
  }
  function desNave(c, W, H, t) {
    const D = ceu(c, W, H, t, 170); const pl = P(L * 0.62, LAT * 0.88); circ(c, pl.x, pl.y, 60 * esc, K.tom(D.chao, 0.8)); circ(c, pl.x - 16 * esc, pl.y - 12 * esc, 13 * esc, K.tom(D.chao, 0.65));
    for (const w of n.avisos) { const a = P(0, w.b - 58), b = P(L, w.b + 58), x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), ww = Math.abs(a.x - b.x), hh = Math.abs(a.y - b.y); if (w.t < 0.85) { c.fillStyle = 'rgba(255,60,60,' + (0.16 + 0.14 * Math.sin(t * 26)) + ')'; c.fillRect(x, y, ww, hh); } const k = w.t < 0.85 ? L - 130 : lerp(L - 130, 40, clamp((w.t - 0.85) / 0.22, 0, 1)), q = P(k, w.b); c.save(); c.translate(q.x, q.y); c.scale(esc, esc); if (!deitado) c.rotate(Math.PI); else c.rotate(-Math.PI / 2); maoG(c, 0, 0, 2.5, 1, PLANETAS[nivel].cc, true); c.restore(); }
    for (const q of n.bonus) { const s = P(q.a, q.b); circ(c, s.x, s.y, 23 * esc, 'rgba(255,255,255,.35)', '#fff', 3); K.emoji(c, '🛡️', s.x, s.y, 28 * esc); }
    if (n.chefe) chefe(c, t); for (const m of n.maus) mau(c, m, t);
    for (const q of n.tiros) { const s = P(q.a, q.b), r = (q.g ? 11 : 6.5) * esc; circ(c, s.x, s.y, r * 1.6, 'rgba(255,255,255,.28)'); circ(c, s.x, s.y, r, q.iman ? '#4ade80' : (q.g ? '#fde047' : '#fff')); }
    for (const b of n.bolas) { const s = P(b.a, b.b); circ(c, s.x, s.y, (b.r + 3) * esc, 'rgba(255,255,255,.9)'); circ(c, s.x, s.y, b.r * esc, b.cor); circ(c, s.x - 3 * esc, s.y - 3 * esc, b.r * 0.3 * esc, '#fff'); }
    const s = P(n.a, n.b); if (n.oficina > 0) { c.save(); c.translate(s.x, s.y); nave(c, esc, nivel, 0, true); c.restore(); K.emoji(c, '🔧', s.x + 30, s.y - 30 + Math.sin(t * 12) * 10, 36); } else if (!(n.inv > 0 && Math.floor(t * 14) % 2)) { c.save(); c.translate(s.x, s.y); c.rotate((deitado ? Math.PI / 2 : 0) + (n.eb || 0) * 0.18 + (n.pir > 0 ? (1 - n.pir / 0.55) * TAU : 0)); if (n.pir > 0) circ(c, 0, 0, 48 * esc, 'rgba(255,240,150,.45)', '#fff', 3); nave(c, esc * (n.pir > 0 ? 0.85 : 1), nivel, t, true); c.restore(); }
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(); medidas(); const r = raio();
    if (parte === 'festa') {
      ceu(c, W, H, t, 90); K.pinta(c); const k = Math.min(W, H) / 300, i = (nivel + 4) % 5; heroi(c, W * 0.36, H * 0.52 - Math.abs(Math.sin(t * 4)) * 26, k, t, { ar: true, vira: Math.max(0, 0.55 - (t % 1.6)) }); c.save(); c.translate(W * 0.66, H * 0.42 + Math.sin(t * 3) * 8); nave(c, k * 1.1, i, t, false); c.restore();
      K.letra(c, i === 4 ? 'CAMPEÃO DO ESPAÇO! 🏆' : PLANETAS[i].nome + (i ? ' ESTÁ SALVO!' : ' ESTÁ SALVA!'), W / 2, H * (deitado ? 0.54 : 0.62), 30, '#ffd166', W - 30); K.letra(c, 'A seguir: ' + PLANETAS[nivel].nome, W / 2, H * (deitado ? 0.54 : 0.62) + 38, 18, '#fff', W - 30); if (ft > 2.5) K.botao(c, 'segue', W / 2, H * (deitado ? 0.85 : 0.82), 38, '▶️', { brilha: true }); return;
    }
    if (parte === 'nave') {
      desNave(c, W, H, t); K.pinta(c); caixa(c, sa.l + 10, sa.t + 12, 186, 44, 14, 'rgba(15,10,35,.65)'); for (let i = 0; i < Math.max(3, n.esc); i++) { c.globalAlpha = i < n.esc ? 1 : 0.25; K.emoji(c, '🛡️', sa.l + 30 + i * 24, sa.t + 34, 21); } c.globalAlpha = 1; K.letra(c, n.chefe ? '👑' : (Math.max(0, n.vaga) + 1 > n.vagas ? n.vagas : Math.max(0, n.vaga) + 1) + '/' + n.vagas, sa.l + 164, sa.t + 34, 17, '#fff', 54);
      if (n.chefe && !n.chefe.amigo) { const w = Math.min(300, W * 0.55), x = W / 2 - w / 2, y = sa.t + (deitado ? 24 : 72); caixa(c, x - 4, y - 4, w + 8, 22, 11, 'rgba(15,10,35,.75)'); caixa(c, x, y, Math.max(8, w * clamp(n.chefe.hp / n.chefe.max, 0, 1)), 14, 7, PLANETAS[nivel].cc); K.letra(c, PLANETAS[nivel].chefe, W / 2, y + 30, 15); }
      const by = H - sa.b - r - 14, b = r * 0.68; K.stick(c, 'voo', sa.l + r + 12, by, r, PLANETAS[nivel].cor); K.botao(c, 'fogo', W - sa.r - b - 12, by + r - b, b, '⭐', { cor: '#ffd166' }); K.botao(c, 'pirueta', W - sa.r - b * (deitado ? 3.3 : 3.05) - 12, by + r - b * 0.92, b * 0.92, '🤸', { cor: '#a7f3d0', apagado: n.pirT > 0, brilha: n.pirT <= 0 && n.bolas.length > 9 }); return;
    }
    desGin(c, W, H, t); K.pinta(c); if (parte === 'entra') return;
    caixa(c, sa.l + 10, sa.t + 12, 196, 44, 14, 'rgba(15,10,35,.65)'); for (let i = 0; i < 4; i++) G.gfx.heart(c, sa.l + 30 + i * 21, sa.t + 34, 8, i < g.vidas ? '#ff4d6d' : 'rgba(255,255,255,.25)'); K.letra(c, '⭐ ' + g.estrelas, sa.l + 156, sa.t + 34, 17, '#fff', 78); const w = W - sa.l - sa.r - 40, py = sa.t + 74; caixa(c, sa.l + 20, py, w, 10, 5, 'rgba(255,255,255,.3)'); g.tapetes.forEach(function (x) { circ(c, sa.l + 20 + w * x / g.fim, py + 5, 5, '#60a5fa'); }); circ(c, sa.l + 20 + w * clamp(g.x / g.fim, 0, 1), py + 5, 9, '#fb8500', '#fff', 3); K.emoji(c, '🚀', sa.l + 20 + w, py + 4, 22);
    if (g.pausa > 0) K.letra(c, g.pausa > 0.8 ? 'PREPARA…' : 'JÁ!', W / 2, H * 0.3, 44, '#ffd166', W - 40);
    const b = deitado ? clamp(H * 0.14, 46, 64) : clamp(W * 0.15, 52, 76), by = H - sa.b - b - 18; K.botao(c, 'desliza', sa.l + b + 16, by, b, '⬇️', { nome: 'DESLIZA' }); K.botao(c, 'salta', W - sa.r - b - 16, by, b, '⬆️', { cor: '#ffd166', nome: 'SALTA' });
  };
  S.api = function () { return { parte: parte, nivel: nivel, g: g, n: n, L: L, forca: forca, poe: function (i, f) { nivel = i; forca = f || 2; if (f) novaNave(); else novoGinasio(); }, chefeJa: function () { n.vaga = n.vagas - 1; n.fila = []; n.maus = []; n.espera = 0; } }; };
  G.scenes.ginastica = S;
})();
