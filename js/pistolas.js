/* AS PISTOLAS MALUCAS (ditado do Isaac por voz, 2026-12-24): "podes pôr aí um jogo de pistolas".
   São pistolas de brincar: água, bolhas, tinta e almofadas. Os Tarteiros espreitam das janelas e dos
   caixotes e atiram tartes; toca-se para onde se quer disparar. Cada um só fica tonto com a pistola
   certa (a cor do anel diz qual é), as tartes rebentam-se no ar ou param no escudo, e aos gatos não
   se dispara. Quem leva cinco tartes na cara vai lavá-la e a vaga recomeça. Os Tarteiros ficam
   sempre amigos: ninguém se magoa. Muito difícil, como o Isaac e o pai gostam. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-pistolas';
  const K = G.kit('pistolas', { escudo: 'down', recarrega: 'horn' }, { escudo: 4, recarrega: 2 }), clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const ARMAS = [
    { id: 'agua', nome: 'ÁGUA', ic: '💧', cor: '#38bdf8', cd: 0.2, max: 14, som: 'splash' }, { id: 'bolhas', nome: 'BOLHAS', ic: '🫧', cor: '#c084fc', cd: 0.3, max: 10, som: 'pop' },
    { id: 'tinta', nome: 'TINTA', ic: '🎨', cor: '#4ade80', cd: 0.35, max: 8, som: 'melt' }, { id: 'almofada', nome: 'ALMOFADAS', ic: '🛏️', cor: '#fb923c', cd: 0.5, max: 6, som: 'boing' }
  ];
  const CEN = [{ nome: 'A RUA', ceu: ['#69c3ff', '#e2f6ff'], par: '#d98f5c', chao: '#8d99ae' }, { nome: 'O CASTELO', ceu: ['#8f7be0', '#ffd2b8'], par: '#a3a8b8', chao: '#7d8c6a' }, { nome: 'A FÁBRICA DE TARTES', ceu: ['#3b2f63', '#b86b8f'], par: '#c06c84', chao: '#5b5470' }];
  // onde aparecem: x e y em parte do ecrã, e tamanho
  const SITIOS = [[0.17, 0.30, 0.62], [0.5, 0.27, 0.62], [0.83, 0.30, 0.62], [0.14, 0.50, 0.85], [0.39, 0.47, 0.8], [0.64, 0.47, 0.8], [0.87, 0.50, 0.85], [0.27, 0.66, 1.1], [0.73, 0.66, 1.1]];
  let fase, D, vaga, arma, balas, tartes, maus, tiros, caras, faltam, prox, cd, rec, combo, mira, tempo, ft, chefe, amigos, u, limpos, escudo;

  S.enter = function () { const g = K.le(GUARDA, {}) || {}; D = { vaga: g.vaga || 0, taca: g.taca || 0, amigos: g.amigos || 0, combo: g.combo || 0 }; K.reset(); tempo = 0; amigos = []; arma = 0; balas = ARMAS.map(function (a) { return a.max; }); comeca(D.vaga); K.banner('🔫 AS PISTOLAS MALUCAS', 2400); K.diz('Pistolas de brincar! Escolhe a pistola da cor do anel e toca nos Tarteiros!', true); };
  S.exit = function () { };
  function guarda() { K.guarda(GUARDA, D); }
  function nivel() { return vaga + D.taca * 3; }
  function comeca(v) { vaga = v; fase = 'joga'; tartes = []; maus = []; tiros = []; caras = []; limpos = 0; cd = 0; rec = 0; combo = 0; prox = 1.2; chefe = null; escudo = 1; mira = mira || { x: G.W / 2, y: G.H * 0.5 }; faltam = 8 + v * 2; D.vaga = v; guarda(); if (v % 3 === 2) { faltam = 0; const n = 10 + nivel(); chefe = { x: 0.5, y: 0.34, t: 0, vida: n, max: n, pede: 0, muda: 0, tonto: 0 }; } }
  function cenario() { return CEN[Math.floor(vaga / 3) % 3]; }
  function largaMau() {
    const livres = SITIOS.filter(function (q) { return !maus.some(function (m) { return m.s === q; }); }); if (!livres.length) return; const s = K.esc(livres), n = nivel(), gato = Math.random() < 0.16;
    const tipos = Math.min(4, 2 + Math.floor(n / 1.5)); maus.push({ s: s, t: 0, gato: gato, tipo: Math.floor(Math.random() * tipos), sobe: 0, espera: gato ? 1.7 : Math.max(0.85, 2 - n * 0.1) + rnd(0, 0.5), atira: false, fora: Math.max(1.5, 3 - n * 0.12), tonto: 0 }); if (!gato) faltam--; else K.sfx('piui');
  }
  function atiraTarte(x, y, s) { tartes.push({ x: x, y: y, x0: x, y0: y, s: s, t: 0, d: Math.max(0.95, 1.75 - nivel() * 0.07), fx: rnd(0.3, 0.7) * G.W, fy: rnd(0.45, 0.65) * G.H }); K.sfx('whoosh'); }
  // deitado, as janelas juntam-se ao meio para não ficarem por baixo do quadro nem dos botões de cima
  function sx(q) { const i = SITIOS.indexOf(q); return (G.W > G.H && i < 3 ? [0.42, 0.57, 0.72][i] : q[0]) * G.W; }
  function pos(m) { return { x: sx(m.s), y: m.s[1] * G.H, k: m.s[2] * u }; }
  function dispara(x, y) {
    if (cd > 0 || rec > 0) return; mira.x = x; mira.y = y; if (K.segura('escudo') && escudo > 0) return; const a = ARMAS[arma]; if (balas[arma] <= 0) { recarrega(); return; }
    balas[arma]--; cd = a.cd; K.sfx(a.som); tiros.push({ a: arma, x0: G.W * 0.5 + (x - G.W / 2) * 0.25, y0: G.H * 0.84, x: x, y: y, t: 0 }); if (balas[arma] === 0) K.diz('Recarrega!');
  }
  function recarrega() { if (rec > 0 || balas[arma] === ARMAS[arma].max) return; rec = 1; K.sfx('clic'); }
  function chega(t) {
    const a = t.a, r = a === 2 ? 1.5 : 1; let certo = false; K.explode(t.x, t.y, 9, [ARMAS[a].cor, '#fff'], 170);
    tartes = tartes.filter(function (q) { if (Math.hypot(q.x - t.x, q.y - t.y) < (34 + 34 * q.t / q.d) * u * r) { certo = true; K.sfx('quebra'); K.explode(q.x, q.y, 16, ['#fff8e1', '#ffb4a2', '#e9c46a'], 240); G.addStars(1); return false; } return true; });
    for (const m of maus) {
      if (m.amigo || m.sobe < 0.4) continue; const p = pos(m); if (Math.hypot(p.x - t.x, p.y - 40 * p.k - t.y) > 52 * p.k * r + 8) continue; certo = true;
      if (m.gato) { combo = 0; certo = false; m.amigo = 1; K.sfx('ouch'); K.diz('Miau! Ao gato não!', true); escudo = Math.max(0, escudo - 0.3); }
      else if (m.tipo === a) { m.amigo = 1; combo++; limpos++; D.amigos++; amigos.push(m.tipo); if (amigos.length > 9) amigos.shift(); K.sfx('tada'); G.addStars(1); K.explode(p.x, p.y - 40 * p.k, 18, [ARMAS[a].cor, '#ffd60a', '#fff'], 260); if (combo % 5 === 0) K.banner('🔥 ' + combo + ' SEGUIDOS!', 700); D.combo = Math.max(D.combo, combo); }
      else { m.erro = 0.5; K.sfx('gulp'); combo = 0; K.diz('Troca de pistola! Olha para a cor do anel!'); }
      break;
    }
    if (chefe && !chefe.amigo) { const x = chefe.x * G.W, y = chefe.y * G.H; if (Math.hypot(x - t.x, y - t.y) < 95 * u) { certo = true; if (a === chefe.pede) { chefe.vida--; chefe.leva = 0.2; combo++; K.sfx('pop'); if (chefe.vida <= 0) { chefe.amigo = 1; chefe.t = 0; tartes = []; maus = []; K.sfx('tada'); K.chuva(80); K.diz('O Rei das Tartes está cheio de cócegas! Agora é nosso amigo!', true); } } else { K.sfx('gulp'); chefe.erro = 0.5; combo = 0; } } }
    if (!certo) combo = 0;
  }
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; u = Math.min(G.W, G.H * 0.8) / 400;
    if (fase === 'lava') { ft += dt; if (ft > 3) { const v = chefe ? chefe.vida : 0; comeca(vaga); if (chefe) chefe.vida = v; } K.acaba(); return; }
    if (fase === 'boa') { ft += dt; if (ft > 2.4) { if (vaga === 8) { fase = 'festa'; ft = 0; D.taca++; D.vaga = 0; guarda(); G.addStars(10); K.sfx('tada'); K.chuva(120); K.diz('Ganhaste! Os Tarteiros fizeram-te uma tarte de campeão!', true); } else { comeca(vaga + 1); K.banner((chefe ? '👑 O REI DAS TARTES!' : '🌊 VAGA ' + (vaga + 1) + ' · ' + cenario().nome), 2000); K.sfx('apito'); if (chefe) K.diz('Cuidado! O Rei das Tartes! O anel dele muda de cor!', true); } } K.acaba(); return; }
    if (fase === 'festa') { ft += dt; if (Math.random() < dt * 9) K.chuva(4); if (ft > 3 && (K.taps.length || K.tocou('outra'))) comeca(0); K.acaba(); return; }
    cd -= dt; for (let i = 0; i < 4; i++) if ((K.tocou('arma' + i) || K.tecla(String(i + 1))) && arma !== i) { arma = i; rec = 0; K.sfx('clic'); K.diz(ARMAS[i].nome.toLowerCase()); }
    if (K.tocou('recarrega')) recarrega(); if (rec > 0) { rec -= dt / 0.9; if (rec <= 0) { rec = 0; balas[arma] = ARMAS[arma].max; K.sfx('ping'); } }
    const prot = K.segura('escudo') && escudo > 0; escudo = clamp(escudo + (prot ? -dt / 2.6 : dt / 6), 0, 1);
    K.taps.forEach(function (q) { dispara(q.x, q.y); }); const I = G.input; mira.x = clamp(mira.x + ((I.isHeld('right') ? 1 : 0) - (I.isHeld('left') ? 1 : 0)) * 620 * u * dt, 0, G.W); mira.y = clamp(mira.y - (I.isHeld('up') ? 420 * u * dt : 0) + (I.isHeld('desliza') ? 420 * u * dt : 0), 0, G.H * 0.8); if (I.justPressed('fire')) dispara(mira.x, mira.y);
    tiros = tiros.filter(function (t) { t.t += dt / 0.13; if (t.t >= 1) { chega(t); return false; } return true; });
    prox -= dt; const n = nivel(), max = Math.min(5, 2 + Math.floor(n / 2)); if (prox <= 0 && maus.filter(function (m) { return !m.amigo; }).length < (chefe ? Math.min(2, 1 + Math.floor(n / 4)) : max) && (faltam > 0 || (chefe && !chefe.amigo))) { largaMau(); prox = Math.max(0.35, 1.05 - n * 0.06); }
    maus = maus.filter(function (m) {
      m.t += dt; m.erro = Math.max(0, (m.erro || 0) - dt); if (m.amigo) { m.amigo += dt; m.sobe = m.amigo > 1.5 ? m.sobe - dt * 4 : 1; return m.sobe > 0; }
      const sai = m.t > m.espera + m.fora; m.sobe = clamp(m.sobe + (sai ? -4 : 5) * dt, 0, 1); if (!m.gato && !m.atira && m.t > m.espera) { m.atira = true; const p = pos(m); atiraTarte(p.x, p.y - 50 * p.k, m.s[2]); } if (sai && m.sobe <= 0) { if (!m.gato && !chefe) faltam++; return false; } return true;
    });
    if (chefe) {
      const c = chefe; c.t += dt; c.leva = Math.max(0, (c.leva || 0) - dt); c.erro = Math.max(0, (c.erro || 0) - dt); if (!c.amigo) { const deit = G.W > G.H; c.x = (deit ? 0.56 : 0.5) + (deit ? 0.16 : 0.27) * Math.sin(c.t * (0.8 + n * 0.03)); c.y = (deit ? 0.4 : 0.33) + 0.05 * Math.sin(c.t * 2.1); c.muda -= dt; if (c.muda <= 0) { c.muda = Math.max(2, 3.6 - n * 0.12); c.pede = (c.pede + 1 + Math.floor(Math.random() * 3)) % 4; K.sfx('bip'); c.prox = 0.7; } c.prox -= dt; if (c.prox <= 0) { c.prox = Math.max(0.75, 1.5 - n * 0.06); atiraTarte(c.x * G.W, c.y * G.H, 1); } } else if (c.t > 1.8) venceu();
    }
    tartes = tartes.filter(function (q) {
      q.t += dt; const k = q.t / q.d; q.x = lerp(q.x0, q.fx, k); q.y = lerp(q.y0, q.fy, k) - Math.sin(k * Math.PI) * 90 * u; if (k < 1) return true;
      if (prot) { K.sfx('escudo'); K.explode(q.x, q.y, 18, ['#fff8e1', '#ffb4a2'], 260); escudo = Math.max(0, escudo - 0.12); return false; }
      caras.push({ x: q.x / G.W, y: q.y / G.H, r: rnd(60, 95), t: 0, g: rnd(0, 6) }); combo = 0; G.shake = 0.25; K.sfx('melt'); if (caras.length >= 5) { fase = 'lava'; ft = 0; K.sfx('splash'); K.diz('Tanta tarte na cara! Vamos lavá-la e tentar outra vez!', true); } else K.diz('Splat! Uma tarte na cara!'); return false;
    });
    caras.forEach(function (q) { q.t += dt; }); if (fase === 'joga' && !chefe && faltam <= 0 && !maus.length && !tiros.length) venceu();
    K.acaba();
  };
  function venceu() { if (fase !== 'joga') return; fase = 'boa'; ft = 0; K.sfx('tada'); K.chuva(50); G.addStars(3); K.banner('⭐ VAGA LIMPA!', 1800); }

  /* ---------- desenhos ---------- */
  function tarteiro(c, tipo, t, zanga, amigo) {      // de pé em (0, 0), com uns 95 de altura
    const a = ARMAS[tipo]; K.caixa(c, -27, -46, 54, 50, 14, '#5b4b8a', '#2d2350', 2.5); K.caixa(c, -18, -38, 36, 36, 8, '#fff'); K.circ(c, 0, -20, 14, a.cor, '#fff', 2); K.emoji(c, a.ic, 0, -20, 17); K.circ(c, 0, -68, 25, '#f7c59f', '#8a5a36', 2);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-14, -100, 12, 0, TAU); c.arc(2, -106, 14, 0, TAU); c.arc(17, -99, 12, 0, TAU); c.fill(); K.caixa(c, -22, -98, 44, 14, 4, '#fff', '#cbd5e1', 1.5);
    if (amigo) { c.strokeStyle = '#222'; c.lineWidth = 3; [-9, 9].forEach(function (x) { c.beginPath(); c.arc(x, -68, 5, Math.PI, 0); c.stroke(); }); c.beginPath(); c.arc(0, -61, 9, 0.1, Math.PI - 0.1); c.stroke(); K.emoji(c, '❤️', 30, -104 - Math.sin(t * 5) * 5, 26); }
    else { [-9, 9].forEach(function (x) { K.circ(c, x, -70, 5.5, '#fff'); K.circ(c, x, -69, 2.8, '#111'); K.poli(c, [[x - 8, -80 + (x < 0 ? 0 : 4)], [x + 8, -76 - (x < 0 ? 0 : 4)], [x + 8, -73 - (x < 0 ? 0 : 4)], [x - 8, -77 + (x < 0 ? 0 : 4)]], '#4a2c17'); }); c.strokeStyle = '#4a2c17'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -58); c.quadraticCurveTo(-7, -64, 0, -59); c.quadraticCurveTo(7, -64, 14, -58); c.stroke(); if (zanga) { K.emoji(c, '🥧', 34, -92, 34); } }
  }
  function anel(c, tipo, r, t) { c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.strokeStyle = ARMAS[tipo].cor; c.lineWidth = 6; c.setLineDash([18, 8]); c.lineDashOffset = -t * 40; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.setLineDash([]); }
  function pistola(c, i, x, y, ang, s, t) {
    const a = ARMAS[i]; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.translate(0, cd > 0 ? cd * 40 : 0); K.caixa(c, -13, -130, 26, 80, 9, K.tom(a.cor, 0.8), '#1f2937', 3); K.caixa(c, -17, -140, 34, 18, 7, '#ff595e', '#1f2937', 3); K.caixa(c, -26, -72, 52, 70, 14, a.cor, '#1f2937', 3); K.caixa(c, 24, -84, 28, 60, 12, 'rgba(255,255,255,.7)', '#1f2937', 3); const m = 54 * balas[i] / a.max; K.caixa(c, 27, -27 - m, 22, m, 9, a.cor); K.emoji(c, a.ic, 0, -38, 32); K.circ(c, -24, 4, 19, '#f2c6a0', '#8a5a36', 2); K.circ(c, 22, 8, 19, '#f2c6a0', '#8a5a36', 2); c.restore();
  }
  function tarte(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); K.circ(c, 0, 0, r, '#d99a5b', '#8a5a2b', Math.max(1.5, r * 0.08)); K.circ(c, 0, 0, r * 0.8, '#fff6e0'); for (let i = 0; i < 6; i++) K.circ(c, Math.cos(i) * r * 0.45, Math.sin(i) * r * 0.45, r * 0.22, '#fff'); K.circ(c, 0, -r * 0.08, r * 0.2, '#e63946'); c.restore(); }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), P = cenario(); u = Math.min(W, H * 0.8) / 400;
    const g = c.createLinearGradient(0, 0, 0, H * 0.4); g.addColorStop(0, P.ceu[0]); g.addColorStop(1, P.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.3 + t * 0.01) % 1.2 - 0.1) * W, H * 0.09 + (i % 2) * 22, 22, 0.8);
    // a parede com janelas, o muro com ameias e os caixotes
    c.fillStyle = K.tom(P.par, 0.92); c.fillRect(0, H * 0.17, W, H * 0.4); c.fillStyle = 'rgba(0,0,0,.09)'; for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) c.fillRect(x * W / 11 - (y % 2) * 10, H * 0.17 + y * H * 0.029, W / 11 - 4, H * 0.026); c.fillStyle = '#8b2f3f'; c.fillRect(0, H * 0.155, W, H * 0.02); c.fillStyle = P.chao; c.fillRect(0, H * 0.55, W, H);
    const camada = function (i0, i1) {
      for (let i = i0; i < i1; i++) { const s = SITIOS[i], x = sx(s), y = s[1] * H, k = s[2] * u; if (i < 3) K.caixa(c, x - 48 * k, y - 118 * k, 96 * k, 122 * k, 10 * k, '#2b2440', '#fff', 5 * k); }
      maus.forEach(function (m) { const i = SITIOS.indexOf(m.s); if (i < i0 || i >= i1) return; const p = pos(m), h = 120 * p.k; c.save(); c.beginPath(); c.rect(p.x - 90 * p.k, p.y - 190 * p.k, 180 * p.k, 194 * p.k); c.clip(); c.translate(p.x + (m.erro ? Math.sin(t * 50) * 5 : 0), p.y + (1 - m.sobe) * h - (m.amigo ? Math.abs(Math.sin(t * 9)) * 12 * p.k : 0)); c.scale(p.k, p.k);
        if (m.gato) { K.emoji(c, '🐱', 0, -46, 78); } else { tarteiro(c, m.tipo, t, !m.atira, m.amigo); if (!m.amigo) { c.translate(0, -62); anel(c, m.tipo, 52, t); if (!m.atira && m.espera - m.t < 0.55 && m.sobe >= 1) K.emoji(c, '❗', -44, -44, 34); } } c.restore(); });
      for (let i = i0; i < i1; i++) { const s = SITIOS[i], x = sx(s), y = s[1] * H, k = s[2] * u; if (i < 3) { K.caixa(c, x - 58 * k, y - 2, 116 * k, 15 * k, 4, '#8b2f3f', 'rgba(0,0,0,.3)', 2); for (let j = 0; j < 4; j++) K.emoji(c, '🌷', x + (j - 1.5) * 26 * k, y - 6 * k, 20 * k); } else { const l = 62 * k, h = (i < 7 ? 58 : 66) * k; K.caixa(c, x - l, y - 4 * k, l * 2, h, 6, i % 2 ? '#c68642' : '#a9714b', '#5f3b1c', 3); c.strokeStyle = 'rgba(80,45,15,.55)'; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(x - l + 6, y); c.lineTo(x + l - 6, y + h - 8 * k); c.moveTo(x + l - 6, y); c.lineTo(x - l + 6, y + h - 8 * k); c.stroke(); } }
    };
    camada(0, 3);
    if (chefe) { const q = chefe, x = q.x * W, y = q.y * H; c.save(); c.translate(x + (q.leva || q.erro ? Math.sin(t * 60) * 5 : 0), y); c.scale(u, u); K.caixa(c, -70, 54, 140, 22, 11, '#64748b', '#1f2937', 3); [-46, 46].forEach(function (w) { K.poli(c, [[w - 12, 76], [w + 12, 76], [w, 104 + Math.random() * 14]], '#ff9f1c'); }); c.save(); c.translate(0, 60); c.scale(1.35, 1.35); tarteiro(c, q.pede, t, true, q.amigo); K.emoji(c, '👑', 0, -120, 40); c.restore(); if (!q.amigo) { c.translate(0, -14); anel(c, q.pede, 100, t); } c.restore(); }
    camada(3, 7); camada(7, 9);
    tartes.slice().sort(function (a, b) { return a.t / a.d - b.t / b.d; }).forEach(function (q) { const k = q.t / q.d; tarte(c, q.x, q.y, (13 * q.s + 62 * k * k) * u, q.t * 5); });
    tiros.forEach(function (q) { const x = lerp(q.x0, q.x, q.t), y = lerp(q.y0, q.y, q.t), r = lerp(20, 9, q.t) * u, a = ARMAS[q.a]; if (G.real && G.real.brilha) G.real.brilha(c, x, y, r * 1.6, a.cor, 1.5); if (q.a === 0) { c.strokeStyle = a.cor; c.lineWidth = r; c.lineCap = 'round'; c.beginPath(); c.moveTo(lerp(q.x0, q.x, Math.max(0, q.t - 0.5)), lerp(q.y0, q.y, Math.max(0, q.t - 0.5))); c.lineTo(x, y); c.stroke(); } else if (q.a === 3) K.caixa(c, x - r * 1.5, y - r, r * 3, r * 2, r * 0.8, '#fff', a.cor, 3); else K.circ(c, x, y, r * 1.2, q.a === 1 ? 'rgba(220,190,255,.7)' : a.cor, '#fff', 2); });
    K.pinta(c);
    amigos.forEach(function (q, i) { K.circ(c, sa.l + 24 + i * 25, sa.t + 104, 10, ARMAS[q].cor, '#fff', 2); });
    // a nossa pistola aponta para a mira
    if (fase === 'joga' || fase === 'boa') { const px = W / 2 + (mira.x - W / 2) * 0.22, py = H * (W > H ? 1.04 : 0.93) - sa.b * 0.5, an = Math.atan2(mira.x - px, py - mira.y); pistola(c, arma, px, py, clamp(an, -0.8, 0.8), clamp(u * 1.05, 0.55, 1.3), t); c.strokeStyle = ARMAS[arma].cor; c.lineWidth = 3; c.beginPath(); c.arc(mira.x, mira.y, 17, 0, TAU); c.moveTo(mira.x - 24, mira.y); c.lineTo(mira.x + 24, mira.y); c.moveTo(mira.x, mira.y - 24); c.lineTo(mira.x, mira.y + 24); c.stroke(); }
    if (fase === 'joga' && K.segura('escudo') && escudo > 0) { c.fillStyle = 'rgba(120,220,255,.28)'; c.fillRect(0, 0, W, H); K.circ(c, W / 2, H * 0.56, Math.min(W, H) * 0.43, 'rgba(140,225,255,.35)', '#e0f7ff', 8); K.emoji(c, '🛡️', W / 2, H * 0.56, 80 * u); }
    caras.forEach(function (q) { const x = q.x * W, y = q.y * H + Math.min(30, q.t * 6), r = q.r * u; c.globalAlpha = clamp(0.92 - q.t * 0.05, 0.45, 0.92); for (let i = 0; i < 7; i++) K.circ(c, x + Math.cos(q.g + i * 0.9) * r * 0.62, y + Math.sin(q.g + i * 0.9) * r * 0.55, r * (0.34 + (i % 3) * 0.08), '#fff6e0'); K.circ(c, x, y, r * 0.6, '#fffaf0'); K.circ(c, x + r * 0.2, y, r * 0.13, '#e63946'); c.globalAlpha = 1; });
    const w = Math.min(W - 150, 270); K.caixa(c, sa.l + 10, sa.t + 12, w, 74, 14, 'rgba(15,23,42,.66)'); K.letra(c, chefe ? '👑 REI DAS TARTES' : 'VAGA ' + (vaga + 1) + ' / 9', sa.l + 22, sa.t + 31, 18, '#fff', w - 24, 'left'); const tot = chefe ? chefe.max : 8 + vaga * 2, val = chefe ? chefe.max - chefe.vida : Math.min(tot, limpos); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(sa.l + 22, sa.t + 44, w - 24, 9); c.fillStyle = '#ffd60a'; c.fillRect(sa.l + 22, sa.t + 44, (w - 24) * val / tot, 9); for (let i = 0; i < 5; i++) { c.globalAlpha = i < 5 - caras.length ? 1 : 0.25; K.emoji(c, '😀', sa.l + 32 + i * 25, sa.t + 71, 20); } c.globalAlpha = 1; if (combo > 1) K.letra(c, '🔥' + combo, sa.l + w - 24, sa.t + 71, 18, '#ffd60a');
    if (fase === 'joga') {
      const R = clamp(Math.min(W, H) * 0.085, 30, 44), by = H - sa.b - R - 14; ARMAS.forEach(function (a, i) { const x = W > H ? (i < 2 ? sa.l + R + 14 : W - sa.r - R - 14) : (i < 2 ? sa.l + R + 10 : W - sa.r - R - 10), y = by - (1 - i % 2) * R * 2.35; K.botao(c, 'arma' + i, x, y, R, a.ic, { cor: i === arma ? '#fff' : a.cor, borda: i === arma ? a.cor : '#fff', brilha: i === arma }); K.letra(c, balas[i] + '', x + R * 0.75, y - R * 0.7, 15, balas[i] ? '#fff' : '#ff8a8a'); });
      const ex = W > H ? sa.l + R * 3.5 + 14 : sa.l + R + 10, ey = W > H ? by : by - R * 4.75, rx = W > H ? W - sa.r - R * 3.5 - 14 : W - sa.r - R - 10; K.botao(c, 'escudo', ex, ey, R, '🛡️', { cor: '#bde8ff', apagado: escudo < 0.08 }); c.strokeStyle = '#0ea5e9'; c.lineWidth = 5; c.beginPath(); c.arc(ex, ey, R + 4, -Math.PI / 2, -Math.PI / 2 + escudo * TAU); c.stroke(); K.botao(c, 'recarrega', rx, ey, R, '🔄', { brilha: balas[arma] === 0, cor: '#ffd166' }); if (rec > 0) { c.strokeStyle = '#ff7b00'; c.lineWidth = 6; c.beginPath(); c.arc(rx, ey, R + 4, -Math.PI / 2, -Math.PI / 2 + (1 - rec) * TAU); c.stroke(); }
    }
    if (fase === 'lava') { c.fillStyle = 'rgba(120,210,255,.8)'; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) K.circ(c, (i * 83 + Math.sin(t + i) * 20) % W, H - ((t * 160 + i * 71) % (H + 60)), 12 + (i % 4) * 7, 'rgba(255,255,255,.65)', '#fff', 2); K.emoji(c, '🧼', W / 2 + Math.sin(t * 9) * 60, H * 0.4, 90 * u); K.emoji(c, '😄', W / 2, H * 0.52, 120 * u); K.letra(c, 'A LAVAR A CARA!', W / 2, H * 0.7, 32, '#fff', W - 30); }
    if (fase === 'festa') { c.fillStyle = 'rgba(30,20,60,.55)'; c.fillRect(0, 0, W, H); K.pinta(c); tarte(c, W / 2, H * 0.32 + Math.sin(t * 3) * 6, 80 * u, 0); K.emoji(c, '🏆', W / 2, H * 0.32, 80 * u); [0, 1, 2, 3].forEach(function (i) { c.save(); c.translate(W / 2 + (i - 1.5) * 92 * u, H * 0.58 - Math.abs(Math.sin(t * 6 + i)) * 16); c.scale(u * 0.9, u * 0.9); tarteiro(c, i, t, false, true); c.restore(); }); K.letra(c, 'CAMPEÃO DAS PISTOLAS!', W / 2, H * 0.66, 32, '#ffd60a', W - 30); K.letra(c, '🏆 ' + D.taca + '   ❤️ ' + D.amigos + '   🔥 ' + D.combo, W / 2, H * 0.73, 20); if (ft > 3) K.botao(c, 'outra', W / 2, H * 0.86, 40, '🔫', { brilha: true }); }
  };
  S.api = function () { return { fase: fase, vaga: vaga, maus: maus, tartes: tartes, chefe: chefe, balas: balas, arma: arma, rec: rec, escudo: escudo, caras: caras, faltam: faltam, D: D, SITIOS: SITIOS, u: u, pos: pos, comeca: comeca, dispara: dispara, troca: function (i) { arma = i; rec = 0; }, recarrega: recarrega }; };
  G.scenes.pistolas = S;
})();
