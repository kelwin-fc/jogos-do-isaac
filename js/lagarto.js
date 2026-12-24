/* O LAGARTO MARINHO (pedido do Isaac, 2026-12-25): um jogo só da iguana do mar, à parte do robô.
   Aquece-se ao sol nas rochas, foge-se das cobras das cócegas na praia, mergulha-se para comer
   algas e trepa-se à falésia onde está a família. 🤧 espirra sal (as iguanas do mar fazem isso
   a sério) e quem leva com o sal fica amigo. Com frio, uma onda leva-o até ao sol. 5 ilhas. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-lagarto', AGUA = 40, FUNDO = 640, MAR = 3500, I1 = 1180, I2 = 2350;   // I1 e I2: os ilhéus de sol no meio do mar
  const K = G.kit('lagarto', { salta: 'jump', sal: 'fire' }, { salta: 0, sal: 2 });
  const circ = K.circ, caixa = K.caixa, poli = K.poli, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd, E = '#1f2937';
  const ILHAS = [
    { nome: 'A ILHA DAS ROCHAS', ceu: ['#4fc3f7', '#fff3d1'], areia: '#6b6470', topo: '#8b8391', monte: '#7c9ab0' },
    { nome: 'A ILHA DOS PINGUINS', ceu: ['#6ec6ea', '#e9fbff'], areia: '#7a7f8c', topo: '#a9b4c2', monte: '#9db9cc' },
    { nome: 'A ILHA VERDE', ceu: ['#45c4b0', '#fbffd6'], areia: '#5f5a4a', topo: '#6fb35f', monte: '#4d9a78' },
    { nome: 'A ILHA DO PÔR DO SOL', ceu: ['#ff7e67', '#ffe29a'], areia: '#5e4a56', topo: '#a06a6a', monte: '#a45a6e' },
    { nome: 'A ILHA DO VULCÃO', ceu: ['#3b2a63', '#ff9a62'], areia: '#3f3a46', topo: '#6b5560', monte: '#4a3357' }
  ];
  let p, B, M, algas, cobras, medusas, focas, cria, rasto, ilha = 0, volta = 0, comidas, meta, calor, fase, ft, tempo, cam, z, visto, onda, rochas, amigos;

  function chao(x) {        // a altura do chão em cada sítio (para baixo é positivo)
    if (x < B) { let h = 0; for (const r of rochas) { const d = Math.abs(x - r.x); if (d < r.w) h = Math.max(h, Math.cos(d / r.w * Math.PI / 2) * r.h); } return -h; }
    if (x > M) return x < M + 420 ? lerp(AGUA, -330, (x - M) / 420) : -330;
    let f = FUNDO - 50 + Math.sin(x * 0.008) * 40; f = Math.min(f, lerp(0, FUNDO, (x - B) / 380), lerp(AGUA, FUNDO, (M - x) / 300));
    for (const c of [B + I1, B + I2]) { const d = Math.abs(x - c); if (d < 270) f = Math.min(f, d < 75 ? -8 : lerp(-8, FUNDO, (d - 75) / 195)); } return f;
  }
  function naAgua() { return chao(p.x) > AGUA + 4 && p.y > AGUA - 6; }
  function novaIlha() {
    B = 1500 + ilha * 160; M = B + MAR; rochas = []; for (let x = 520; x < B - 260; x += rnd(330, 430)) rochas.push({ x: x, w: rnd(90, 140), h: rnd(50, 105) });
    algas = []; const n = 20 + ilha * 2; for (let i = 0; i < n; i++) { const x = B + 230 + (MAR - 420) * i / (n - 1), y = chao(x); if (y > 150) algas.push({ x: x, y: y, h: rnd(60, 110), a: rnd(0, 6) }); }
    meta = Math.min(algas.length - 1, 9 + ilha * 2); cobras = []; for (let i = 0; i < Math.min(9, 3 + ilha + volta); i++) cobras.push({ casa: 620 + (B - 800) * i / Math.max(1, 2 + ilha + volta), fora: 0, zz: 0, d: -1 }); cobras.push({ casa: M + 300, fora: 0, zz: 0, d: -1 }); cobras.forEach(function (c) { c.x = c.casa; });
    medusas = []; for (let i = 0; i < 3 + ilha; i++) medusas.push({ x: B + 420 + i * (MAR - 700) / (3 + ilha), y: 260, t: rnd(0, 6), cor: K.esc(['#f472b6', '#a78bfa', '#38bdf8']) }); focas = ilha > 0 ? [{ x: B + 1750, y: 250, t: 0, d: 1, zz: 0 }] : [];
    cria = { x: B * 0.62, vem: false }; p = { x: 160, y: 0, vx: 0, vy: 0, dir: 1, ar: false, a: 0, coc: 0, sal: 0, inv: 0 }; rasto = []; comidas = 0; calor = 1; onda = null; visto = {}; amigos = 0; fase = 'joga'; ft = 0; cam = { x: 160, y: -60 };
    K.banner('🦎 ' + ILHAS[ilha].nome, 2600); K.diz('Sou o lagarto marinho! Vou à praia, ao mar comer algas e depois trepo até à minha família!', true);
  }
  S.enter = function () { K.reset(); const g = K.le(GUARDA, {}); ilha = clamp(g.ilha || 0, 0, 4); volta = g.volta || 0; tempo = 0; novaIlha(); };
  function guarda() { K.guarda(GUARDA, { ilha: ilha, volta: volta }); }
  function tela(x, y) { return { x: G.W / 2 + (x - cam.x) * z, y: G.H * 0.5 + (y - cam.y) * z }; }
  function puf(x, y, n, cores, f) { const q = tela(x, y); K.explode(q.x, q.y, n, cores, f); }
  function amigo(o, x, y, txt) { o.amigo = true; amigos++; G.addStars(1); K.sfx('star'); puf(x, y, 18, ['#fff', '#86efac', '#ffd166']); K.diz(txt, true, 1.4); }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; z = clamp(Math.min(G.W / 640, G.H / 620), 0.55, 1.5);
    if (fase === 'festa') { if (Math.random() < dt * 8) K.chuva(4); if (ft > 2.5 && (K.tocou('segue') || K.tocou('salta') || K.taps.length)) novaIlha(); K.acaba(); return; }
    p.coc = Math.max(0, p.coc - dt); p.sal = Math.max(0, p.sal - dt); p.inv -= dt; const e = K.eixo('anda'), agua = naAgua() && !p.ar;
    if (onda) {              // com frio: a onda leva-o para a rocha mais perto
      const d = onda.x - p.x; p.x += Math.sign(d) * Math.min(Math.abs(d), 620 * dt); p.y = lerp(p.y, AGUA - 14, Math.min(1, dt * 5)); p.dir = Math.sign(d) || 1; if (Math.abs(d) < 4) { p.y = chao(p.x); p.ar = false; p.vx = p.vy = 0; onda = null; K.sfx('splash'); }
    } else {
      if (Math.abs(e.x) > 0.15) p.dir = e.x > 0 ? 1 : -1; const k = p.coc > 0 ? 0.3 : 1;
      if (p.ar) {
        p.vx = lerp(p.vx, e.x * 380, Math.min(1, dt * 3)); p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const g = chao(p.x);
        if (p.vy > 0) { if (g > AGUA + 4) { if (p.y >= AGUA) { p.ar = false; p.vy *= 0.35; K.sfx('splash'); puf(p.x, AGUA, 14, ['#8fe3ff', '#fff']); } } else if (p.y >= g) { p.y = g; p.ar = false; p.vy = 0; } }
      } else if (agua) {
        p.vx = lerp(p.vx, e.x * 370 * k, Math.min(1, dt * 3)); p.vy = lerp(p.vy, e.y * 330 * k - (Math.abs(e.y) < 0.15 ? 14 : 0), Math.min(1, dt * 3)); p.x += p.vx * dt; p.y = clamp(p.y + p.vy * dt, AGUA, Math.max(AGUA, chao(p.x) - 6)); if (p.y === AGUA && p.vy < 0) p.vy = 0;
        if (K.tocou('salta')) { if (p.y < AGUA + 40) { p.ar = true; p.vy = -560; p.y = AGUA - 8; K.sfx('splash'); } else { p.vy = -520; K.sfx('splash'); } } if (Math.random() < dt * 3) { const q = tela(p.x + p.dir * 40, p.y - 20); K.part(q.x, q.y, { vy: -90, vx: rnd(-10, 10), d: 0.9, r: rnd(2, 5), cor: 'rgba(255,255,255,.8)' }); }
      } else {
        p.vx = lerp(p.vx, e.x * 350 * k, Math.min(1, dt * 6)); p.x += p.vx * dt; p.y = chao(p.x); if (p.y > AGUA) p.y = Math.max(AGUA, Math.min(p.y, AGUA + 8)); if (K.tocou('salta')) { p.ar = true; p.vy = -620; p.y -= 2; K.sfx('hop'); }
      }
    }
    p.x = clamp(p.x, 40, M + 760); p.a += Math.hypot(p.vx, agua ? p.vy : 0) * dt / 26; if (Math.abs(p.vx) + Math.abs(p.vy) > 30) { rasto.unshift({ x: p.x, y: p.y, d: p.dir, m: agua }); if (rasto.length > 60) rasto.pop(); }

    // calor: o sol aquece, o mar arrefece
    calor = clamp(calor + (agua && !onda ? -dt / (34 - ilha * 2) : dt / 3.5), 0, 1); if (calor < 0.3 && !visto.frio && agua) { visto.frio = true; K.diz('Brrr! Estou a ficar com frio! Procura uma rocha ao sol!', true); } if (calor > 0.7) visto.frio = false;
    if (calor <= 0 && !onda) { let m = B - 60; [B - 60, B + I1, B + I2, M + 60].forEach(function (x) { if (Math.abs(x - p.x) < Math.abs(m - p.x)) m = x; }); onda = { x: m }; p.vy = 0; K.sfx('splash'); K.banner('🌊 A onda leva-te ao sol!', 1800); }

    if (K.tocou('sal') && p.sal <= 0.1 && !onda) {
      p.sal = 0.65; K.sfx('atchim'); const q = tela(p.x + p.dir * 62, p.y - 30); for (let i = 0; i < 26; i++) K.part(q.x, q.y, { vx: p.dir * rnd(160, 520) * z, vy: rnd(-190, 120), g: agua ? 40 : 380, d: 0.65, r: rnd(2, 6), cor: K.esc(['#fff', '#dbeafe', '#bae6fd']) });
      const perto = function (x, y) { const d = (x - p.x) * p.dir; return d > -60 && d < 280 && Math.abs(y - p.y) < 150; };
      cobras.forEach(function (c) { if (!c.amigo && c.fora > 0.5 && perto(c.x, chao(c.x))) amigo(c, c.x, chao(c.x) - 40, K.esc(['Atchim! Que salgado! Já não faço cócegas!', 'Desculpa! Queres ser meu amigo?', 'Tens sal no nariz! Que engraçado!'])); });
      medusas.forEach(function (m) { if (!m.amigo && perto(m.x, m.y)) amigo(m, m.x, m.y, 'Desculpa! Já não dou choques!'); }); focas.forEach(function (f) { if (!f.amigo && perto(f.x, f.y)) amigo(f, f.x, f.y, 'Aú aú! Vamos brincar!'); });
    }
    for (const a of algas) if (!a.ok && Math.abs(a.x - p.x) < 58 && p.y > a.y - a.h - 40) { a.ok = true; comidas++; K.sfx('nhac'); puf(a.x, a.y - 40, 12, ['#4ade80', '#16a34a', '#fff'], 160); G.addStars(1); if (comidas === meta) { K.banner('🌿 Barriga cheia! Trepa à falésia!', 2400); K.diz('Que boas algas! Agora vou ter com a minha família! Trepa à falésia!', true); K.sfx('tada'); } }
    if (!cria.vem && Math.abs(cria.x - p.x) < 80) { cria.vem = true; G.addStars(3); K.sfx('heart'); K.diz('Uma cria perdida! Vem comigo, bebé!', true); }

    for (const c of cobras) {
      if (c.amigo) continue; c.zz = Math.max(0, c.zz - dt); const lim = c.casa > M ? [M + 60, M + 400] : [380, B - 60], d = p.x - c.x, ve = Math.abs(p.x - c.casa) < 460 && !agua && p.x > lim[0] - 150 && p.x < lim[1] + 100;
      c.fora = clamp(c.fora + (ve || c.zz > 0 ? dt * 2.5 : -dt * 0.8), 0, 1); if (ve && !visto.cobra) { visto.cobra = true; K.diz('Cobras das cócegas! Foge, salta ou espirra sal!', true); }
      if (c.fora >= 1 && c.zz <= 0 && ve) { c.d = d > 0 ? 1 : -1; c.x = clamp(c.x + c.d * (215 + ilha * 14 + volta * 12) * dt, lim[0], lim[1]); if (Math.abs(d) < 46 && p.y > chao(p.x) - 42 && p.inv <= 0) { c.zz = 2.6; p.coc = 1.1; p.inv = 2; calor = Math.max(0.1, calor - 0.15); K.sfx('boing'); K.banner('🪶 Cócegas!', 900); K.diz('Ah ah ah! Cócegas não!', true); } } else if (!ve) c.x = lerp(c.x, c.casa, Math.min(1, dt));
    }
    for (const m of medusas) { m.t += dt; m.y = 250 + Math.sin(m.t * 0.8) * 160; m.x += Math.cos(m.t * 0.5) * 22 * dt; m.y = Math.min(m.y, chao(m.x) - 50); if (!m.amigo && agua && p.inv <= 0 && Math.hypot(m.x - p.x, m.y - p.y + 20) < 62) { p.inv = 2; p.coc = 0.6; calor = Math.max(0.05, calor - 0.15); K.sfx('trovao'); G.shake = 0.2; K.diz('Bzzz! Que choque!', true); p.vx = -p.dir * 260; } }
    for (const f of focas) { f.t += dt; f.zz = Math.max(0, f.zz - dt); const d = Math.hypot(f.x - p.x, f.y - p.y); if (agua && (f.amigo ? d > 130 : d < 520) && f.zz <= 0) { f.x += (p.x - f.x) / d * (f.amigo ? 300 : 200) * dt; f.y += (p.y - f.y) / d * 200 * dt; f.d = p.x > f.x ? 1 : -1; } else { f.x += f.d * 90 * dt; if (f.x > M - 420) f.d = -1; if (f.x < B + 420) f.d = 1; } f.y = clamp(f.y + Math.sin(f.t * 2) * 30 * dt, AGUA + 30, Math.max(AGUA + 30, chao(f.x) - 40)); if (!f.amigo && agua && d < 72 && p.inv <= 0) { p.inv = 1.6; f.zz = 2; p.vx = (p.x > f.x ? 1 : -1) * 620; p.vy = -260; K.sfx('boing'); K.diz('O leão-marinho quer brincar e empurrou-te!', true); } }

    if (p.x > M + 520 && !p.ar) { if (comidas >= meta) acaba(); else if (!visto.falta) { visto.falta = true; K.banner('🌿 Faltam ' + (meta - comidas) + ' algas!', 2000); K.diz('Ainda tenho fome! Vou voltar ao mar para comer mais algas!', true); } } else if (p.x < M) visto.falta = false;
    cam.x = lerp(cam.x, clamp(p.x + p.dir * 80, G.W / 2 / z - 30, M + 790 - G.W / 2 / z), Math.min(1, dt * 5)); cam.y = lerp(cam.y, p.y - (agua ? 0 : 60) + (G.H > G.W ? 60 : 20), Math.min(1, dt * 5)); K.acaba();
  };
  function acaba() { fase = 'festa'; ft = 0; ilha++; if (ilha > 4) { ilha = 0; volta++; } guarda(); K.sfx('tada'); K.chuva(110); G.addStars(5); K.diz(cria.vem ? 'Chegámos! E trouxeste a cria para casa! A família está toda junta!' : 'Chegámos! A família está toda ao sol!', true); }

  /* ---------- desenhos ---------- */
  function iguana(c, x, y, k, dir, t, a, o) {
    o = o || {}; c.save(); c.translate(x, y); c.scale(k * dir, k); c.lineJoin = 'round'; c.rotate(o.inc || 0); const m = Math.sin(a) * 0.6, r = Math.sin(t * (o.nada ? 9 : 4)) * (o.nada ? 16 : 6), C = o.cor || '#4b5563', C2 = K.tom(C, 0.72), V = o.v || '#e76f51';
    const perna = function (px, w, cor) { c.save(); c.translate(px, -18); c.rotate(o.nada ? 1.2 + w * 0.4 : w); caixa(c, -6, 0, 12, 18, 5, cor, E, 2); caixa(c, -6, 13, 18, 6, 3, C2, E, 1.5); c.restore(); }; perna(-26, m, C2); perna(24, -m, C2);
    poli(c, [[-30, -36], [-66, -30 + r * 0.4], [-116, -18 + r], [-122, -12 + r], [-66, -13 + r * 0.4], [-30, -12]], C, E, 3); for (let i = 0; i < 4; i++) poli(c, [[-52 - i * 14, -29 + r * 0.4 + i * 3], [-47 - i * 14, -42 + r * 0.4 + i * 4], [-40 - i * 14, -31 + r * 0.3 + i * 3]], '#fbbf24', E, 1.5);
    for (let i = 0; i < 7; i++) poli(c, [[-34 + i * 11, -33], [-33 + i * 11, -51 - (i > 3 ? 6 : 0)], [-22 + i * 11, -33]], '#fbbf24', E, 1.5); caixa(c, -44, -39, 86, 28, 14, C, E, 3); [[-26, -25, 11], [-2, -28, 9], [20, -24, 10]].forEach(function (q) { circ(c, q[0], q[1], q[2], V); }); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-30, -36, 58, 5);
    perna(-14, -m, C); perna(34, m, C); caixa(c, 30, -55, 42, 31, 13, C, E, 3); [36, 45, 54].forEach(function (q, i) { circ(c, q, -56 - (i === 1 ? 3 : 0), 5.5, '#f8fafc', '#94a3b8', 1.5); }); circ(c, 54, -44, 8, '#fff', E, 2); circ(c, 56.5, -44, 4, E); circ(c, 58, -45.5, 1.4, '#fff'); circ(c, 68, -44, 2, E);
    c.strokeStyle = E; c.lineWidth = 2.5; if (o.sal) circ(c, 67, -33, 7, '#9f1239', E, 2); else { c.beginPath(); c.moveTo(70, -35); c.quadraticCurveTo(58, -26, 47, -33); c.stroke(); circ(c, 47, -37, 4, 'rgba(251,113,133,.6)'); } c.restore();
  }
  function cobra(c, k, t) {
    if (k.fora <= 0 && !k.amigo) { return; } const y = chao(k.x), f = k.amigo ? 1 : k.fora, cor = k.amigo ? '#4ade80' : '#d97706'; c.save(); c.translate(k.x, y + (1 - f) * 40); c.scale(k.d * -1, 1); c.lineCap = 'round'; [[22, E], [16, cor]].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); for (let i = 0; i <= 12; i++) { const x = 70 - i * 7, yy = -10 + Math.sin(i * 0.9 - t * 12) * 5; if (i) c.lineTo(x, yy); else c.moveTo(x, yy); } c.quadraticCurveTo(-34, -14, -28, -46 * f); c.stroke(); });
    for (let i = 1; i < 6; i++) circ(c, 66 - i * 14, -10 + Math.sin(i * 1.8 - t * 12) * 5, 4, '#fde68a'); circ(c, -32, -50 * f, 15, cor, E, 3); circ(c, -38, -55 * f, 5, '#fff', E, 1.5); circ(c, -39.5, -55 * f, 2.5, E); c.strokeStyle = '#ef4444'; c.lineWidth = 3; c.beginPath(); c.moveTo(-46, -46 * f); c.lineTo(-58, -46 * f + Math.sin(t * 20) * 3); c.stroke(); c.restore(); K.emoji(c, k.amigo ? '💚' : '🪶', k.x + k.d * 44, y - 86 * f + Math.sin(t * 9) * 5, 24);
  }
  function mundo(c, W, H, t) {
    const I = ILHAS[fase === 'festa' ? (ilha + 4) % 5 : ilha], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, I.ceu[0]); g.addColorStop(1, I.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); G.gfx.sun(c, W * 0.78, H * 0.24 - cam.y * z * 0.12, 34, t); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 230 - cam.x * 0.15 * z) % (W + 240) + W + 240) % (W + 240) - 120, H * (0.12 + i * 0.07) - cam.y * z * 0.12, 26, 0.75);
    const yb = tela(0, 30).y; c.fillStyle = I.monte; for (let i = -1; i < W / 260 + 2; i++) { const o = (cam.x * 0.3 * z) % 260, h = 120 + Math.abs(Math.sin((i + Math.floor(cam.x * 0.3 * z / 260)) * 5.3)) * 130; c.beginPath(); c.moveTo(i * 260 - o - 90, yb); c.quadraticCurveTo(i * 260 - o + 130, yb - h * 1.8, i * 260 - o + 350, yb); c.fill(); } c.fillStyle = K.tom(I.monte, 0.75); c.fillRect(0, yb, W, H);
    c.save(); c.translate(W / 2 - cam.x * z, H * 0.5 - cam.y * z); c.scale(z, z); const x0 = cam.x - W / 2 / z - 40, x1 = cam.x + W / 2 / z + 40, bx = cam.y + H / 2 / z + 60;
    if (x1 > B && x0 < M) { const a = Math.max(B - 5, x0), b = Math.min(M + 10, x1), w = c.createLinearGradient(0, AGUA, 0, FUNDO); w.addColorStop(0, '#38bdf8'); w.addColorStop(1, '#0c4a8a'); c.fillStyle = w; c.beginPath(); c.moveTo(a, bx + 700); for (let x = a; x <= b; x += 16) c.lineTo(x, AGUA - 22 + Math.sin(x * 0.03 + t * 2.4) * 5); c.lineTo(b, bx + 700); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 13; i++) { const x = B + 150 + i * 260; poli(c, [[x, AGUA], [x + 60, AGUA], [x - 60, FUNDO], [x - 190, FUNDO]], 'rgba(255,255,255,.07)'); } for (let i = 0; i < 24; i++) K.emoji(c, ['🐠', '🐟', '🐡'][i % 3], B + 260 + (i * 211 + t * 30 * (1 + i % 3)) % (MAR - 520), 130 + (i * 97) % 380, 28); }
    for (const m of medusas) { c.save(); c.translate(m.x, m.y); c.strokeStyle = m.cor; c.lineWidth = 4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 9, 0); c.quadraticCurveTo(i * 9 + Math.sin(t * 4 + i) * 9, 24, i * 11, 46); c.stroke(); } c.beginPath(); c.arc(0, 0, 30, Math.PI, 0); c.closePath(); c.fillStyle = m.cor; c.fill(); circ(c, -9, -10, 5, '#fff'); circ(c, 9, -10, 5, '#fff'); circ(c, -8, -9, 2.5, E); circ(c, 10, -9, 2.5, E); K.emoji(c, m.amigo ? '💚' : '⚡', 0, -46, 20); c.restore(); }
    for (const f of focas) { c.save(); c.translate(f.x, f.y); c.scale(f.d, 1); poli(c, [[-60, 0], [-86, -16], [-78, 2], [-88, 18]], '#78553a', E, 3); c.beginPath(); c.ellipse(-8, 0, 58, 24, 0, 0, TAU); c.fillStyle = '#8f6846'; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke(); poli(c, [[0, 14], [-22, 44], [16, 20]], '#78553a', E, 2); circ(c, 48, -14, 20, '#8f6846', E, 3); circ(c, 53, -19, 5, E); circ(c, 54.5, -20.5, 1.6, '#fff'); circ(c, 67, -12, 5, E); c.restore(); K.emoji(c, f.amigo ? '💚' : '🏐', f.x + f.d * 74, f.y - 40, 26); }
    for (const a of algas) if (!a.ok && a.x > x0 && a.x < x1) for (let i = -1; i <= 1; i++) { c.lineCap = 'round'; c.strokeStyle = ['#22c55e', '#15803d', '#4ade80'][i + 1]; c.lineWidth = 11; c.beginPath(); c.moveTo(a.x + i * 13, a.y + 6); c.bezierCurveTo(a.x + i * 13 - 16, a.y - a.h * 0.35, a.x + i * 13 + 18 + Math.sin(t * 2 + a.a) * 12, a.y - a.h * 0.7, a.x + i * 16 + Math.sin(t * 2 + a.a + i) * 14, a.y - a.h * (1 - Math.abs(i) * 0.2)); c.stroke(); }
    // o chão
    const linha = function () { c.beginPath(); c.moveTo(x0, chao(x0)); for (let x = x0; x <= x1; x += 12) c.lineTo(x, chao(x)); }; linha(); c.lineTo(x1, bx + 900); c.lineTo(x0, bx + 900); c.closePath(); c.fillStyle = I.areia; c.fill(); linha(); c.strokeStyle = I.topo; c.lineWidth = 15; c.stroke();
    [B - 60, B + I1, B + I2].forEach(function (x) { K.emoji(c, '☀️', x, chao(x) - 128 + Math.sin(t * 2) * 6, 34); }); for (const k of cobras) { if (k.casa > x0 - 80 && k.casa < x1 + 80) { c.beginPath(); c.ellipse(k.casa, chao(k.casa) + 3, 34, 9, 0, 0, TAU); c.fillStyle = 'rgba(15,10,20,.75)'; c.fill(); } cobra(c, k, t); }
    // a família no alto da falésia
    [[600, 1.25, '#4b5563', '#e76f51'], [690, 1.05, '#57534e', '#2dd4bf'], [560, 0.55, '#6b7280', '#facc15']].forEach(function (f, i) { iguana(c, M + f[0], -330 - Math.abs(Math.sin(t * 3 + i)) * (comidas >= meta ? 14 : 3), f[1], -1, t + i, 0, { cor: f[2], v: f[3] }); }); K.emoji(c, '❤️', M + 640, -450 + Math.sin(t * 3) * 8, 38);
    if (cria.vem) { const r = rasto[Math.min(rasto.length - 1, 22)] || p; iguana(c, r.x - r.d * 34, r.y, 0.55, r.d, t, p.a * 1.5, { cor: '#6b7280', v: '#86efac', nada: r.m }); } else { iguana(c, cria.x, chao(cria.x), 0.55, -1, t, 0, { cor: '#6b7280', v: '#86efac' }); K.emoji(c, '❗', cria.x, chao(cria.x) - 66 + Math.sin(t * 6) * 5, 26); }
    const ag = naAgua() && !p.ar, dc = 8, inc = ag ? clamp(p.vy * 0.0016, -0.6, 0.6) : (p.ar ? clamp(p.vy * 0.0006, -0.35, 0.35) : clamp(Math.atan2(chao(p.x + dc * p.dir) - chao(p.x - dc * p.dir), dc * 2), -0.9, 0.9)); if (onda) { c.fillStyle = 'rgba(186,230,253,.85)'; c.beginPath(); c.ellipse(p.x, p.y + 14, 120, 34, 0, 0, TAU); c.fill(); }
    if (!(p.inv > 0 && Math.floor(t * 12) % 2)) iguana(c, p.x + (p.coc > 0 ? Math.sin(t * 50) * 5 : 0), p.y + (ag ? 18 : 0), 1.1, p.dir, t, p.a, { inc: inc, nada: ag, sal: p.sal > 0.35, cor: calor < 0.3 ? '#5b7fa6' : null }); if (calor < 0.3) K.emoji(c, '🥶', p.x, p.y - 92, 30); c.restore();
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), dt = W > H; if (!z) z = 0.8; mundo(c, W, H, t); K.pinta(c);
    if (fase === 'festa') { c.fillStyle = 'rgba(10,30,60,.5)'; c.fillRect(0, 0, W, H); K.pinta(c); const k = Math.min(W, H) / 330; iguana(c, W * 0.5, H * 0.42, k * 1.1, 1, t, t * 5); iguana(c, W * 0.3, H * 0.55, k * 0.8, 1, t + 1, t * 6, { cor: '#57534e', v: '#2dd4bf' }); iguana(c, W * 0.68, H * 0.55, k * 0.6, -1, t + 2, t * 7, { cor: '#6b7280', v: '#86efac' }); K.letra(c, 'A FAMÍLIA ESTÁ JUNTA!', W / 2, H * 0.66, 32, '#ffd166', W - 30); if (ft > 2.5) K.botao(c, 'segue', W / 2, H * 0.8, 40, '▶️', { brilha: true }); return; }
    caixa(c, sa.l + 10, sa.t + 12, 196, 74, 14, 'rgba(15,23,42,.62)'); K.emoji(c, '🌿', sa.l + 32, sa.t + 32, 22); caixa(c, sa.l + 52, sa.t + 23, 98, 18, 9, 'rgba(255,255,255,.25)'); if (comidas) caixa(c, sa.l + 52, sa.t + 23, 98 * Math.min(1, comidas / meta), 18, 9, '#4ade80'); K.letra(c, comidas + '/' + meta, sa.l + 178, sa.t + 32, 15, '#fff', 48);
    K.emoji(c, calor < 0.3 ? '🥶' : '☀️', sa.l + 32, sa.t + 65, 22); caixa(c, sa.l + 52, sa.t + 56, 140, 18, 9, 'rgba(255,255,255,.25)'); if (calor > 0.04) caixa(c, sa.l + 52, sa.t + 56, 140 * calor, 18, 9, calor < 0.3 ? '#60a5fa' : (calor < 0.6 ? '#facc15' : '#fb923c'));
    const cheio = comidas >= meta, alvo = cheio ? M + 600 : (p.x < B + 200 ? B + 300 : null); let ic = cheio ? '❤️' : '🌊', x = alvo; if (x === null) { let d = 1e9; algas.forEach(function (a) { if (!a.ok && Math.abs(a.x - p.x) < d) { d = Math.abs(a.x - p.x); x = a.x; } }); ic = '🌿'; } if (x !== null) { const q = tela(x, 0).x; if (q < 20 || q > W - 20) { const l = q < 20 ? -1 : 1, px = l < 0 ? 50 : W - 50, py = H * 0.4; circ(c, px, py, 28, 'rgba(255,255,255,.92)', '#fb923c', 4); K.emoji(c, ic, px, py, 30); poli(c, [[px + l * 31, py - 12], [px + l * 47, py], [px + l * 31, py + 12]], '#fb923c', '#fff', 2); } }
    const r = dt ? clamp(H * 0.17, 54, 80) : clamp(W * 0.18, 60, 88), by = H - sa.b - r - 16, b = r * 0.66; K.stick(c, 'anda', sa.l + r + 14, by, r, '#22c55e'); K.botao(c, 'sal', W - sa.r - b - 14, by + r - b, b, '🤧', { cor: '#bae6fd', nome: 'SAL' }); K.botao(c, 'salta', W - sa.r - b * (dt ? 3.3 : 1.9) - 14, dt ? by + r - b : by - b * 1.25, b, '⬆️');
  };
  S.api = function () { return { p: p, B: B, M: M, chao: chao, naAgua: naAgua, algas: algas, comidas: comidas, meta: meta, cobras: cobras, calor: calor, onda: onda, cria: cria, fase: fase, ilha: ilha, amigos: amigos, poeIlha: function (i) { ilha = i; novaIlha(); } }; };
  G.scenes.lagarto = S;
})();
