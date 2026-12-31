/* O TRENÓ DO PAI NATAL (o Isaac por voz, 2026-12-30: disse "sim, sim" à ideia de voar no trenó, apanhar presentes no
   céu e entregá-los pelas chaminés antes de o sol nascer; também se pode ser a rena).
   Voa-se sempre para a frente, com o sol a correr atrás de nós. No céu há presentes com paraquedas e estrelas (turbo).
   As casas com 🎁 querem um presente: larga-se mais cedo, porque ele cai para a frente (a linha de pontos mostra onde).
     menino acordado   se o presente chega com a janela acesa, ele vê-nos e não conta: espera-se que ele adormeça
     nuvem de trovoada, gansos, balões e picos: uma pancada deixa cair presentes e faz perder tempo
     bonecos de neve   atiram bolas a quem voa baixinho (é o preço de voar perto das chaminés)
   Nunca se perde: se faltarem presentes, a noite recomeça. O trenó, a rena e o céu vêm d'A Noite de Natal (G.natal). */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-treno-natal', TETO = -600, BAIXO = -275;
  const K = G.kit('trenonatal', { larga: 'fire', turbo: 'jump' }, { larga: 0, turbo: 2 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, esc = K.esc;
  const TERRAS = [
    { nome: 'A VILA DA NEVE', chao: '#eef5ff', sombra: '#b9cbe8', casas: ['#a8503c', '#c58a4a', '#6d7f94'], arv: '🌲', monte: '#4a6399' },
    { nome: 'A CIDADE DAS LUZES', chao: '#dfe7f5', sombra: '#9fb2d1', casas: ['#7d5a8c', '#4d7ea8', '#b5838d'], arv: '🎄', monte: '#36486f' },
    { nome: 'AS MONTANHAS GELADAS', chao: '#f5faff', sombra: '#a9c4e6', casas: ['#7a5232', '#8d6e4a', '#5f4a3a'], arv: '🌲', monte: '#6b84b5' },
    { nome: 'A PRAIA QUENTE', chao: '#ecd9a5', sombra: '#c7a768', casas: ['#f2efe6', '#7fc4c9', '#f0a58f'], arv: '🌴', monte: '#2e5d7d' },
    { nome: 'A FLORESTA ESCURA', chao: '#cfe0d6', sombra: '#8fb09c', casas: ['#6b4a2e', '#7a6a3c', '#5b6e4a'], arv: '🌲', monte: '#2c4a45' },
    { nome: 'O POLO NORTE', chao: '#ffffff', sombra: '#b4d4ef', casas: ['#c1272d', '#2f8f4e', '#c1272d'], arv: '🎄', monte: '#5a78b8' }];
  const CORP = [['#e63946', '#ffd166'], ['#2a9d8f', '#ffffff'], ['#8338ec', '#ffd166'], ['#3a86ff', '#ffffff'], ['#ff7fbf', '#7b2cbf']];
  const lin = function (c, x0, y0, x1, y1, a, b) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  let D, quem = 'treno', fase = 'menu', ft = 0, tempo = 0, n = 1, nd = 1, L, T, tt, h, casas, prendas, estr, perigos, caem, bolas, ent, conta, quota, pedidos, camx, res;

  function terra() { return TERRAS[(n - 1) % 6]; }
  function base() { return (quem === 'rena' ? 285 : 260) + nd * 9; }
  function cap() { return quem === 'rena' ? 5 : 8; }
  /* ---------------- a noite ---------------- */
  function comeca() {
    n = D.n; nd = Math.min(n, 12); L = 16500 + nd * 700; T = L / base() * 1.1; tt = 0; h = { x: 0, y: -430, vx: base(), vy: 0, sac: 3, tonto: 0, inv: 0, tur: 0.5, f: 0, cd: 0 };
    casas = []; prendas = []; estr = []; perigos = []; caem = []; bolas = []; ent = 0; conta = 0; pedidos = 0; camx = null;
    let x = 1000, i = 0, seg = 0; while (x < L - 500) {
      const w = rnd(150, 200), alt = rnd(80, 135), quer = seg > 1 ? false : i < 2 || seg < 0 || Math.random() < 0.66; seg = quer ? Math.max(1, seg + 1) : -1; const s = { x: x, w: w, h: alt, cor: terra().casas[i % 3], quer: quer, i: i, ch: x + w * 0.24, top: -(alt + 88), f: rnd(0, 3), men: quer && n > 1 && i > 3 && Math.random() < 0.18 + nd * 0.02 }; casas.push(s); if (quer) pedidos++;
      if (!quer && i > 2 && Math.random() < 0.3 + nd * 0.04) perigos.push({ t: 'boneco', x: x + w + 95, y: 0, cd: rnd(0.3, 1.2), f: 0 }); x += w + rnd(250, 390); i++;
    }
    quota = Math.ceil(pedidos * Math.min(0.75, 0.5 + nd * 0.025));
    for (x = 600; x < L - 400; x += rnd(420, 640)) { const y = rnd(-560, -330); for (let k = 0; k < 2; k++) prendas.push({ x: x + k * 90, y: y + rnd(-30, 30), f: rnd(0, 6), i: Math.floor(rnd(0, 5)) }); }
    for (x = 850; x < L - 400; x += rnd(700, 1050)) { const y = rnd(-550, -340); for (let k = 0; k < 4; k++) estr.push({ x: x + k * 58, y: y + Math.sin(k * 1.1) * 40 }); }
    const tipos = ['nuvem', 'gansos'].concat(n > 1 ? ['balao'] : [], n > 2 ? ['pico'] : []); let ant = '';
    for (x = 1500; x < L - 400; x += rnd(640, 900) - nd * 22) { let q = esc(tipos); if (q === ant) q = esc(tipos); ant = q; if (q === 'pico' && casas.some(function (s) { return x > s.x - 190 && x < s.x + s.w + 190; })) q = 'gansos'; perigos.push({ t: q, x: x, y: q === 'pico' ? -rnd(370, 440) : q === 'nuvem' ? rnd(-590, -440) : rnd(-560, -350), f: rnd(0, 6) }); }
    fase = 'joga'; ft = 0; K.sfx('whee'); K.banner('🛷 NOITE ' + n, 1300); K.diz(n === 1 ? 'Oh oh oh! Apanha presentes no céu e deixa-os cair nas chaminés, antes de o sol nascer!' : 'Vamos voar! Desta vez é ' + terra().nome.toLowerCase() + '!', true, 0.8);
  }
  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { n: Math.max(1, g.n || 1), total: g.total || 0 }; K.reset(); n = D.n; nd = Math.min(n, 12); fase = 'menu'; ft = 0; tempo = 0; K.diz('O trenó do Pai Natal! Queres ser o Pai Natal ou a rena?', true); };
  S.exit = function () { K.guarda(GUARDA, D); };
  function acaba(sol) {
    res = { ok: ent >= quota, sol: sol }; fase = 'fim'; ft = 0; D.total += ent; if (res.ok) { D.n++; G.addStars(3 + (ent >= pedidos ? 3 : 0)); K.chuva(120); K.sfx('tada'); K.diz(ent >= pedidos ? 'Uau! Entregaste todos os presentes! Feliz Natal!' : 'Conseguiste! Os meninos vão acordar tão contentes!', true, 0.8); }
    else { K.sfx('boing'); K.diz('Ainda faltam presentes. Vamos tentar outra vez, tu consegues!', true, 0.8); } K.guarda(GUARDA, D);
  }
  function acordado(s, d) { return s.men && !s.ok && (tempo + (d || 0) + s.f) % 3.3 < 1.35; }

  /* ---------------- voar ---------------- */
  function pancada(diz) {
    if (h.inv > 0) return; h.tonto = 0.9; h.inv = 2; G.shake = 0.35; K.sfx('boing'); const q = Math.min(2, h.sac); h.sac -= q; for (let i = 0; i < q; i++) K.part(px(h.x), py(h.y), { txt: '🎁', r: 28, vx: rnd(-140, 60), vy: -160, g: 600, d: 1.2 }); K.diz(diz, true, 0.8);
  }
  function larga() {
    if (h.cd > 0) return; if (h.sac < 1) { K.sfx('pop'); K.diz('O saco está vazio! Apanha presentes!'); return; } h.sac--; h.cd = 0.3; K.sfx('whoosh'); caem.push({ x: h.x, y: h.y + 14, vx: h.vx * 0.6, vy: Math.max(0, h.vy * 0.4), i: Math.floor(rnd(0, 5)), a: 0 });
  }
  const GRA = 950;
  function voa(dt) {
    const e = h.tonto > 0 ? { x: 0, y: 0 } : K.eixo('mov'), quer = K.segura('turbo') && h.tur > 0 && h.tonto <= 0; h.tonto = Math.max(0, h.tonto - dt); h.inv = Math.max(0, h.inv - dt); h.cd = Math.max(0, h.cd - dt); h.f += dt;
    h.tur = clamp(h.tur - (quer ? dt * 0.42 : 0), 0, 1); h.liga = quer; const v = (base() + e.x * 105 + (quer ? 270 : 0)) * (h.tonto > 0 ? 0.55 : 1); h.vx = lerp(h.vx, v, Math.min(1, dt * 4)); h.vy = lerp(h.vy, e.y * 400, Math.min(1, dt * 6)); h.x += h.vx * dt; h.y = clamp(h.y + h.vy * dt, TETO, BAIXO); if (quer && Math.random() < dt * 40) K.part(px(h.x - 40), py(h.y + rnd(-10, 20)), { vx: -160, vy: rnd(-20, 20), r: rnd(3, 6), cor: esc(['#ffd60a', '#fff', '#ffb3c1']), d: 0.6 });
    if (K.tocou('larga') && h.tonto <= 0) larga();
    const cx = h.x + (quem === 'rena' ? 5 : 50), rx = quem === 'rena' ? 38 : 78;
    prendas = prendas.filter(function (q) { if (q.x < h.x - 900) return false; if (Math.abs(q.x - cx) < rx + 26 && Math.abs(q.y + Math.sin(tempo * 2 + q.f) * 10 - h.y) < 52) { if (h.sac >= cap()) { if (!q.ch) { q.ch = true; K.diz('O saco está cheio!'); } return true; } h.sac++; K.sfx('ping'); K.part(px(q.x), py(q.y - 30), { txt: '+1', r: 22, vy: -70, d: 0.7 }); return false; } return true; });
    estr = estr.filter(function (q) { if (Math.abs(q.x - cx) < rx + 20 && Math.abs(q.y - h.y) < 46) { h.tur = Math.min(1, h.tur + 0.09); K.sfx('star'); return false; } return q.x > h.x - 900; });
    for (const o of perigos) {
      const dx = o.x - cx; if (dx > 1500 || dx < -500) continue; o.f += dt;
      if (o.t === 'gansos') { o.x -= (70 + nd * 7) * dt; o.y0 = o.y0 == null ? o.y : o.y0; o.y = o.y0 + Math.sin(o.f * 1.7) * 60; if (Math.abs(dx) < rx + 52 && Math.abs(o.y - h.y) < 40) pancada('Quá quá! Cuidado com os gansos!'); }
      else if (o.t === 'balao') { o.y0 = o.y0 == null ? o.y : o.y0; o.y = clamp(o.y0 + Math.sin(o.f * 1.1) * 120, -570, -330); if (Math.abs(dx) < rx + 40 && Math.abs(o.y - h.y) < 78) pancada('Boing! Um balão!'); }
      else if (o.t === 'nuvem') { const raio = o.f % 2.4 > 1.9; if (raio && !o.r) K.sfx('trovao'); o.r = raio; if (Math.abs(dx) < rx + 62 && Math.abs(o.y - h.y) < 48) pancada('Brrr! Uma nuvem de trovoada!'); else if (raio && Math.abs(dx) < rx + 10 && h.y > o.y && h.y < o.y + 270) pancada('Zás! Um raio! Passa quando ele se apaga!'); }
      else if (o.t === 'pico') { const alt = -o.y, sob = clamp((alt + h.y - 6) / alt, 0, 1); if (h.y > o.y + 6 && Math.abs(o.x - h.x - (quem === 'rena' ? 5 : 50)) < 175 * sob + rx * 0.7) { if (h.inv <= 0) { pancada('Ui! A montanha!'); } h.y = Math.max(TETO, h.y - 520 * dt); h.vy = -300; } }
      else if (o.t === 'boneco') { o.cd -= dt; if (o.cd <= 0 && dx > 60 && dx < 620 && h.y > -400) { o.cd = Math.max(1, 2 - nd * 0.07); const Tq = 0.8; bolas.push({ x: o.x, y: -80, vx: (h.x + h.vx * Tq * 0.92 + 30 - o.x) / Tq, vy: (h.y + 80) / Tq - 0.5 * 600 * Tq }); K.sfx('whoosh'); } }
    }
    bolas = bolas.filter(function (q) { q.vy += 600 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (Math.abs(q.x - cx) < rx + 8 && Math.abs(q.y - h.y) < 34) { pancada('Pof! Uma bola de neve! Voa mais alto!'); K.explode(px(q.x), py(q.y), 12, ['#fff', '#cfe3ff'], 180); return false; } return q.y < 0; });
    caem = caem.filter(function (q) {
      q.vy += GRA * dt; const y0 = q.y; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 5;
      for (const s of casas) if (s.quer && !s.ok && Math.abs(q.x - s.ch) < 40 - nd * 0.9 && y0 <= s.top + 4 && q.y >= s.top) {
        if (acordado(s)) { K.sfx('susto'); K.banner('👀 O MENINO VIU! ESPERA QUE ADORMEÇA', 1700); K.diz('Ui! Ele estava acordado!', true, 0.8); return false; }
        s.ok = true; s.t = tempo; ent++; conta++; h.tur = Math.min(1, h.tur + 0.12); G.addStars(1); K.sfx(ent === quota ? 'tada' : 'magia'); K.explode(px(s.ch), py(s.top), 22, ['#ffd60a', '#fff', '#e63946', '#2f9e44'], 260); K.part(px(s.ch), py(s.top - 40), { txt: conta > 2 ? '🎁x' + conta : '🎁', r: 32, vy: -80, d: 1 }); if (ent === quota) { K.banner('⭐ JÁ CHEGA PARA PASSAR! MAIS?', 1800); K.diz('Já entregaste os que precisavas! Consegues todos?', true, 0.8); } else if (conta % 3 === 0) K.diz(esc(['Oh oh oh! Que pontaria!', 'Na chaminé! Boa!', 'Mais um menino feliz!']), false, 0.8); return false;
      }
      if (q.y >= 0) { conta = 0; K.explode(px(q.x), py(0), 9, ['#fff', '#dbe9ff'], 150); K.part(px(q.x), py(-30), { txt: '🧝', r: 26, vy: -50, d: 1 }); return false; } return true;
    });
    for (const s of casas) if (s.quer && !s.ok && !s.passou && s.x + s.w < h.x - 350) { s.passou = true; conta = 0; }
    tt += dt; if (tt > T * 0.8 && !h.avisa) { h.avisa = true; K.banner('🌅 O SOL VAI NASCER! DEPRESSA!', 2000); K.diz('O sol já vem aí! Usa o turbo!', true, 0.8); } if (h.x >= L) acaba(false); else if (tt >= T) acaba(true);
  }

  /* ---------------- câmara ---------------- */
  function kk() { return G.W > G.H ? G.H / 850 : Math.min(G.W / 600, G.H / 1000); }
  function chaoY() { return G.H - (G.W > G.H ? 40 : Math.max(120, G.H * 0.2)) ; }
  function px(x) { return (x - camx) * kk(); }
  function py(y) { return chaoY() + y * kk(); }
  S.update = function (dt) {
    tempo += dt; ft += dt; K.comeca(dt); if (camx == null) camx = -G.W * 0.28 / kk();
    if (fase === 'menu') { if (ft > 0.5) { if (K.tocou('treno') || K.tocou('larga')) { quem = 'treno'; comeca(); } else if (K.tocou('rena')) { quem = 'rena'; comeca(); } } }
    else if (fase === 'joga') { voa(dt); const alvo = h.x - G.W * (G.W > G.H ? 0.27 : 0.17) / kk(); camx = lerp(camx, alvo, Math.min(1, dt * 7)); }
    else { if (h) { h.x += base() * dt; h.y = lerp(h.y, -540, dt); camx += base() * dt * 0.9; } if (ft > 1 && (K.tocou('outra') || K.tocou('larga'))) comeca(); else if (ft > 1 && K.tocou('troca')) { fase = 'menu'; ft = 0; } }
    K.acaba();
  };

  /* ---------------- desenhar ---------------- */
  function embrulho(c, x, y, i, r, a) { const q = CORP[i % 5]; c.save(); c.translate(x, y); c.rotate(a || 0); c.fillStyle = lin(c, -r, -r, r, r, K.tom(q[0], 1.25), K.tom(q[0], 0.75)); K.rr(c, -r, -r, r * 2, r * 2, r * 0.2); c.fill(); c.fillStyle = q[1]; c.fillRect(-r * 0.18, -r, r * 0.36, r * 2); c.fillRect(-r, -r * 0.18, r * 2, r * 0.36); c.strokeStyle = q[1]; c.lineWidth = r * 0.24; c.beginPath(); c.ellipse(-r * 0.38, -r * 1.22, r * 0.36, r * 0.22, 0.5, 0, TAU); c.moveTo(r * 0.7, -r * 1.2); c.ellipse(r * 0.38, -r * 1.22, r * 0.36, r * 0.22, -0.5, 0, TAU); c.stroke(); c.restore(); }
  function casa(c, s, neve) {
    const x = s.x, w = s.w, a = s.h, ac = acordado(s), vai = s.men && !s.ok && !ac && acordado(s, 0.45), luz = s.ok || ac; c.fillStyle = lin(c, x, 0, x + w, 0, K.tom(s.cor, 1.15), K.tom(s.cor, 0.65)); c.fillRect(x, -a, w, a); c.strokeStyle = 'rgba(0,0,0,.09)'; c.lineWidth = 1; for (let y = 12; y < a; y += 12) { c.beginPath(); c.moveTo(x, -y); c.lineTo(x + w, -y); c.stroke(); }
    c.fillStyle = '#8a4b3a'; c.fillRect(s.ch - 21, s.top + 6, 42, 72); c.fillStyle = 'rgba(0,0,0,.15)'; for (let y = 0; y < 60; y += 12) c.fillRect(s.ch - 21, s.top + 18 + y, 42, 2); c.fillStyle = '#6b3527'; c.fillRect(s.ch - 26, s.top, 52, 10); c.fillStyle = '#1b0f0c'; c.fillRect(s.ch - 17, s.top - 1, 34, 4);
    K.poli(c, [[x - 18, -a], [x + w / 2, -a - 78], [x + w + 18, -a]], neve ? K.tom(s.cor, 0.45) : '#8c3b2e'); c.fillStyle = '#8a4b3a'; if (neve) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 20, -a + 4); c.lineTo(x + w / 2, -a - 84); c.lineTo(x + w + 20, -a + 4); c.lineTo(x + w + 4, -a + 2); c.quadraticCurveTo(x + w * 0.76, -a - 20, x + w / 2, -a - 56); c.quadraticCurveTo(x + w * 0.24, -a - 20, x - 4, -a + 2); c.closePath(); c.fill(); c.fillRect(s.ch - 28, s.top - 5, 11, 7); c.fillRect(s.ch + 17, s.top - 5, 11, 7); }
    [0.1, 0.62].forEach(function (u, i) { const jx = x + w * u, jy = -a + 18; c.fillStyle = '#f5efe2'; c.fillRect(jx - 4, jy - 4, 46, 46); c.fillStyle = luz ? '#ffe08a' : vai && Math.floor(tempo * 14) % 2 ? '#c9a950' : '#26365f'; c.fillRect(jx, jy, 38, 38); if (i && ac) { c.save(); c.beginPath(); c.rect(jx, jy, 38, 38); c.clip(); c.translate(jx + 17, jy + 66); c.scale(0.55, 0.55); G.humano(c, { pa: 0, da: 0, pb: 0, db: 0, bA: -1.1, eA: 0.2, bB: 1.4, eB: 0.2, chao: true, t: tempo }, { alt: 90, cab: 1.4, forte: 0.2, pele: ['#f1c9a5', '#c98d62', '#8a5a3c'][s.i % 3], cabelo: ['#3b2618', '#d9a441', '#1b1b1f'][s.i % 3], corte: 'menino', camisola: '#3a86ff', calca: '#2b3a55', sapato: '#222', humor: 'feliz' }); c.restore(); } c.fillStyle = '#f5efe2'; if (!(i && ac)) { c.fillRect(jx + 17, jy, 3, 38); c.fillRect(jx, jy + 17, 38, 3); } });
    c.fillStyle = '#5b3a24'; K.rr(c, x + w * 0.41, -50, 30, 50, 6); c.fill(); K.circ(c, x + w * 0.41 + 15, -34, 8, '#2f9e44'); K.circ(c, x + w * 0.41 + 15, -27, 2.5, '#e63946'); for (let i = 0; i < 9; i++) K.circ(c, x + i * w / 8, -a + 4 + Math.sin(i * 1.6) * 3, 3.4, Math.floor(tempo * 3 + i) % 3 ? CORP[i % 5][0] : '#fff6c9');
    if (s.quer) { const y = s.top - 46 + Math.sin(tempo * 4 + s.i) * 4; if (s.ok) K.emoji(c, '💚', s.ch, y, 34); else { K.circ(c, s.ch, y, 25, ac ? '#ff5a5f' : '#ffffff', '#ffd166', 4); K.emoji(c, ac ? '👀' : s.men ? '💤' : '🎁', s.ch, y + 1, 27); } }
  }
  function perigo(c, o) {
    if (o.t === 'gansos') { [[0, 0], [38, -22], [38, 22]].forEach(function (q, i) { const a = Math.sin(o.f * 11 + i) * 16; c.save(); c.translate(o.x + q[0], o.y + q[1]); c.fillStyle = '#efe9dc'; c.beginPath(); c.ellipse(4, 0, 19, 8, 0, 0, TAU); c.fill(); c.strokeStyle = '#efe9dc'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(-22, -4, -28, -10); c.stroke(); K.circ(c, -29, -11, 5, '#4a4038'); K.poli(c, [[-33, -13], [-42, -9], [-33, -8]], '#f4a024'); K.circ(c, -31, -12, 1.2, '#fff'); c.fillStyle = '#b9ad98'; c.beginPath(); c.moveTo(-6, -2); c.lineTo(8, -a - 12); c.lineTo(15, -1); c.closePath(); c.fill(); c.restore(); }); }
    else if (o.t === 'balao') { c.save(); c.translate(o.x, o.y); ['#e63946', '#fff', '#e63946', '#fff', '#e63946'].forEach(function (q, i) { c.fillStyle = q; c.beginPath(); c.ellipse(0, -18, Math.max(1, 46 - i * 10), 52, 0, 0, TAU); c.fill(); }); c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(10, -14, 36, 48, 0, -1.2, 1.4); c.fill(); c.strokeStyle = '#6b4a2e'; c.lineWidth = 2; c.beginPath(); c.moveTo(-24, 26); c.lineTo(-13, 52); c.moveTo(24, 26); c.lineTo(13, 52); c.stroke(); c.fillStyle = '#a47148'; K.rr(c, -16, 50, 32, 22, 4); c.fill(); K.emoji(c, '🧝', 0, 44, 22); c.restore(); }
    else if (o.t === 'nuvem') { const u = o.f % 2.4, raio = u > 1.9, av = u > 1.45; c.fillStyle = av ? '#5b6076' : '#4a4f66'; [[-44, 6, 26], [-14, -10, 34], [24, -6, 30], [52, 8, 22], [4, 14, 32]].forEach(function (q) { c.beginPath(); c.arc(o.x + q[0], o.y + q[1], q[2], 0, TAU); c.fill(); }); K.circ(c, o.x - 14, o.y, 5, '#fff'); K.circ(c, o.x + 14, o.y, 5, '#fff'); K.circ(c, o.x - 15, o.y + 1, 2.4, '#111'); K.circ(c, o.x + 13, o.y + 1, 2.4, '#111'); c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.moveTo(o.x - 22, o.y - 11); c.lineTo(o.x - 9, o.y - 6); c.moveTo(o.x + 22, o.y - 11); c.lineTo(o.x + 9, o.y - 6); c.stroke(); if (av) { c.strokeStyle = raio ? '#ffe45c' : 'rgba(255,228,92,.35)'; c.lineWidth = raio ? 9 : 3; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(o.x, o.y + 40); for (let i = 1; i < 6; i++) c.lineTo(o.x + (i % 2 ? 20 : -20), o.y + 40 + i * 46); c.stroke(); } }
    else if (o.t === 'pico') { K.poli(c, [[o.x - 185, 0], [o.x, o.y], [o.x + 185, 0]], lin(c, o.x - 185, 0, o.x + 185, 0, '#7d90b8', '#43557f')); const y = o.y; K.poli(c, [[o.x - 58, y * 0.69], [o.x, y], [o.x + 58, y * 0.69], [o.x + 28, y * 0.75], [o.x + 6, y * 0.67], [o.x - 22, y * 0.76]], '#fff'); }
    else { const b = o.cd < 0.35 && o.cd > 0 ? -1 : 0; const cb = (n - 1) % 6 === 3 ? '#e8c98a' : '#f8faff'; K.circ(c, o.x, -20, 26, cb); K.circ(c, o.x, -58, 19, cb); K.circ(c, o.x, -86, 14, cb); c.fillStyle = '#23283a'; c.fillRect(o.x - 15, -100, 30, 5); c.fillRect(o.x - 10, -118, 20, 20); K.circ(c, o.x - 5, -88, 2, '#111'); K.circ(c, o.x + 3, -88, 2, '#111'); K.poli(c, [[o.x - 2, -85], [o.x - 18, -82], [o.x - 2, -81]], '#f4801f'); c.strokeStyle = '#6b4a2e'; c.lineWidth = 4; c.beginPath(); c.moveTo(o.x - 16, -60); c.lineTo(o.x - 40, b ? -96 : -70); c.moveTo(o.x + 16, -60); c.lineTo(o.x + 38, -74); c.stroke(); c.fillStyle = '#c1272d'; c.fillRect(o.x - 15, -76, 30, 6); if (b) K.circ(c, o.x - 42, -100, 9, '#fff'); }
  }
  function heroi(c, x, y, s) {
    c.save(); c.translate(x, y); if (h && h.tonto > 0) c.rotate(Math.sin(tempo * 22) * 0.16); else if (h) c.rotate(clamp(h.vy / 2200, -0.16, 0.16)); if (h && h.inv > 0 && Math.floor(tempo * 12) % 2) c.globalAlpha = 0.55;
    if (quem === 'rena') { c.scale(s * 1.9, s * 1.9); c.translate(0, 42); G.natal.rena(c, tempo * (h && h.liga ? 16 : 9), true); c.fillStyle = '#c1272d'; c.beginPath(); c.ellipse(-4, -62, 13, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd166'; c.fillRect(-9, -75, 10, 4); } else G.natal.treno(c, 0, 0, s, tempo, true); c.restore();
  }
  function fundo(c, W, H) {
    const u = fase === 'joga' ? clamp(tt / T, 0, 1) : fase === 'fim' ? 1 : 0; G.natal.ceu(c, W, H, tempo, 0.16); if (u > 0.55) { const a = (u - 0.55) / 0.45; c.globalAlpha = a * 0.75; c.fillStyle = lin(c, 0, 0, 0, H, '#6a7fc4', '#ffb27a'); c.fillRect(0, 0, W, H); c.globalAlpha = 1; if (u > 0.8) K.circ(c, W * 0.08, chaoY() - (u - 0.8) * 5 * H * 0.24 + 30, H * 0.09, '#ffd98a'); }
    const q = terra(), cy = chaoY(), k = kk(), cx = camx || 0; c.fillStyle = q.monte; c.globalAlpha = 0.6; const l = 260 * k, o = cx * 0.2 * k, a0 = Math.floor(o / l); c.beginPath(); c.moveTo(-10, H); for (let i = a0 - 1; i < a0 + W / l + 3; i++) { const hh = (90 + Math.abs(Math.sin(i * 7.7)) * 170) * k; c.lineTo(i * l - o, cy - 30 * k); c.lineTo((i + 0.5) * l - o, cy - 30 * k - hh); } c.lineTo(W + 10, H); c.fill(); c.globalAlpha = 1;
    c.fillStyle = lin(c, 0, cy, 0, H, q.chao, q.sombra); c.fillRect(0, cy - 3, W, H - cy + 3); for (let x = Math.floor(cx / 330) * 330; x < cx + W / k + 200; x += 330) if (!casas || !casas.some(function (s) { return x > s.x - 40 && x < s.x + s.w + 40; })) K.emoji(c, q.arv, px(x), cy - 26 * k, 66 * k);
  }
  S.draw = function (c) {
    const sa = K.desenha(), W = G.W, H = G.H, de = W > H, k = kk(); if (camx == null) camx = -W * 0.28 / k; fundo(c, W, H); if (fase === 'menu') { menu(c, sa, W, H, de); return; }
    c.save(); c.translate(-camx * k, chaoY()); c.scale(k, k); const x0 = camx - 260, x1 = camx + W / k + 260, neve = (n - 1) % 6 !== 3;
    for (const o of perigos) if (o.t === 'pico' && o.x > x0 && o.x < x1) perigo(c, o); for (const s of casas) if (s.x + s.w > x0 && s.x < x1) casa(c, s, neve); for (const o of perigos) if (o.t !== 'pico' && o.x > x0 && o.x < x1) perigo(c, o);
    if (L < x1) { c.fillStyle = '#c1272d'; for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#fff' : '#c1272d'; c.fillRect(L - 9, -i * 52 - 52, 18, 52); } K.emoji(c, '🏁', L, -760, 60); }
    for (const q of estr) if (q.x > x0 && q.x < x1) G.gfx.star(c, q.x, q.y, 15, '#ffd60a', tempo * 2); for (const q of prendas) if (q.x > x0 && q.x < x1) { const y = q.y + Math.sin(tempo * 2 + q.f) * 10; c.fillStyle = CORP[(q.i + 2) % 5][0]; c.beginPath(); c.arc(q.x, y - 40, 27, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x - 26, y - 40); c.lineTo(q.x, y - 14); c.lineTo(q.x + 26, y - 40); c.stroke(); embrulho(c, q.x, y, q.i, 15, 0); }
    if (fase === 'joga' && h.sac > 0 && h.tonto <= 0) { let x = h.x, y = h.y + 14, vx = h.vx * 0.6, vy = Math.max(0, h.vy * 0.4); for (let i = 0; i < 26 && y < -150; i++) { for (let j = 0; j < 2; j++) { vy += GRA * 0.03; x += vx * 0.03; y += vy * 0.03; } if (i % 2 === 0) K.circ(c, x, y, 4, 'rgba(255,255,255,.75)'); } K.circ(c, x, y, 10, 'rgba(255,214,10,.85)', '#fff', 3); }
    for (const q of caem) embrulho(c, q.x, q.y, q.i, 17, q.a); for (const q of bolas) K.circ(c, q.x, q.y, 11, '#fff', '#cfe3ff', 2); heroi(c, h.x, h.y, 0.5); c.restore(); if (neve) G.natal.neve(c, W, H, tempo); K.pinta(c); painel(c, sa, W, H, de);
  };
  function menu(c, sa, W, H, de) {
    const m = W - 60; K.letra(c, '🛷 O TRENÓ DO PAI NATAL', W / 2, sa.t + (de ? 34 : 100), clamp(W * 0.05, 24, 38), '#fff', de ? W - 300 : m); K.letra(c, 'NOITE ' + n + ': ' + terra().nome + (D.total ? '   🎁 ' + D.total : ''), W / 2, sa.t + (de ? 72 : 138), 19, '#ffe08a', de ? W - 300 : m);
    const w = de ? Math.min(310, W * 0.4) : Math.min(330, W - 40), a = de ? Math.min(210, H * 0.52) : Math.min(170, (H - sa.t - 165 - sa.b - 34) / 2), y0 = de ? H * 0.3 : sa.t + 165, t = quem; [['treno', 'SOU O PAI NATAL', 'Leva 8 presentes', '#a31f2c'], ['rena', 'SOU A RENA', 'Mais rápida, leva 5', '#6b4a2e']].forEach(function (q, i) { const x = de ? W / 2 + (i ? 12 : -w - 12) : W / 2 - w / 2, y = de ? y0 : y0 + i * (a + 14); K.zona(q[0], x, y, w, a); K.caixa(c, x, y, w, a, 20, q[3], '#ffd166', 4); quem = q[0]; const hh = h; h = null; heroi(c, x + w * (i ? 0.48 : 0.3), y + a * (i ? 0.33 : 0.38), a / 340); h = hh; K.letra(c, q[1], x + w / 2, y + a - 46, 21, '#fff', w - 24); K.letra(c, q[2], x + w / 2, y + a - 20, 14, '#ffe08a', w - 24); }); quem = t;
  }
  function painel(c, sa, W, H, de) {
    const r = clamp(Math.min(W, H) * 0.125, 40, 62), tp = sa.t + 10, le = sa.l + 12;
    if (fase === 'fim') { const w = Math.min(W - 30, 520), a = 262, x = W / 2 - w / 2, y = de ? H / 2 - a / 2 + 10 : H * 0.28, m = w - 40; K.caixa(c, x, y, w, a, 22, 'rgba(60,14,24,.9)', '#ffd166', 4); K.letra(c, res.ok ? (ent >= pedidos ? '🌟 TODOS OS PRESENTES! 🌟' : '🎄 FELIZ NATAL!') : res.sol ? '🌅 O SOL JÁ NASCEU!' : '🎁 FALTARAM PRESENTES!', W / 2, y + 38, 29, '#ffe08a', m); K.letra(c, '🎁 ' + ent + ' de ' + pedidos + ' casas' + (res.ok ? '' : '   (precisas de ' + quota + ')'), W / 2, y + 82, 21, '#fff', m); K.letra(c, res.ok ? 'Já entregaste ' + D.total + ' ao todo!' : 'Segue a linha de pontos até à chaminé!', W / 2, y + 116, 17, '#fff', m); const bw = Math.min(260, m); K.zona('outra', W / 2 - bw / 2, y + 144, bw, 54); K.caixa(c, W / 2 - bw / 2, y + 144, bw, 54, 27, '#2f9e44', '#fff', 3); K.letra(c, '▶️ NOITE ' + D.n, W / 2, y + 172, 23, '#fff', bw - 20); K.zona('troca', W / 2 - bw / 2, y + 208, bw, 40); K.letra(c, '🎅 🔁 🦌 TROCAR', W / 2, y + 228, 18, '#ffe08a', bw); return; }
    const bw = Math.min(de ? 330 : W - 150, 330); K.caixa(c, le, tp, bw, 64, 16, 'rgba(15,20,50,.7)'); const s = Math.min(26, (bw - 90) / cap()); for (let i = 0; i < cap(); i++) { c.globalAlpha = i < h.sac ? 1 : 0.22; K.emoji(c, '🎁', le + 18 + i * s, tp + 19, Math.min(20, s)); } c.globalAlpha = 1; K.letra(c, '🏠' + ent + '/' + quota, le + bw - 36, tp + 19, 17, ent >= quota ? '#7ff59a' : '#fff', 66);
    const l = bw - 28, bx = le + 14, by2 = tp + 47; c.fillStyle = 'rgba(255,255,255,.25)'; K.rr(c, bx, by2 - 4, l, 8, 4); c.fill(); const us = clamp(tt / T, 0, 1), uh = clamp(h.x / L, 0, 1); c.fillStyle = '#ffb347'; if (us > 0.03) { K.rr(c, bx, by2 - 4, l * us, 8, 4); c.fill(); } K.emoji(c, '☀️', bx + l * us, by2, 19); K.emoji(c, quem === 'rena' ? '🦌' : '🎅', bx + l * uh, by2 - 1, 21);
    const by = H - sa.b - r - 14, rx = W - sa.r - r - 14; K.stick(c, 'mov', sa.l + r * 1.15 + 12, by - 2, r * 1.12, '#e63946'); K.botao(c, 'larga', rx, by, r, '🎁', { cor: '#2f9e44', nome: 'LARGA', apagado: h.sac < 1 }); K.botao(c, 'turbo', rx - r * 2.05, by + r * 0.2, r * 0.82, '🔴', { cor: '#ffd166', nome: 'TURBO', apagado: h.tur <= 0 }); c.strokeStyle = '#ffd60a'; c.lineWidth = 6; c.beginPath(); c.arc(rx - r * 2.05, by + r * 0.2, r * 0.92, -Math.PI / 2, -Math.PI / 2 + TAU * h.tur); c.stroke();
  }
  S.api = function () { return { fase: fase, h: h, casas: casas, perigos: perigos, prendas: prendas, bolas: bolas, estr: estr, ent: ent, quota: quota, pedidos: pedidos, tt: tt, T: T, L: L, D: D, res: res, GRA: GRA, acordado: acordado, noite: function (q, m) { D.n = q; quem = m || 'treno'; comeca(); } }; };
  G.scenes.trenonatal = S;
})();
