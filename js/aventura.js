/* BASE DAS AVENTURAS (2027-01-01): o que os nove jogos pedidos pelo Isaac nesse dia têm em comum, para cada um só
   trazer o que é dele. Trata do menu das terras, dos corações, da ajuda de um amigo quando acabam (nunca se perde),
   da festa, dos botões, das partículas do mundo, da câmara e de guardar o jogo.

     const A = G.aventura({ cena, titulo, convite, terras: [{ nome, ic, cor }], vidas, botoes(A), monta(A), passo(A, dt), pinta(A, c, t) })

   pinta desenha o mundo em pontos do ecrã; A.mundo(c, fn) põe a câmara (A.cam = { x, y, k }) e desenha as partículas.
   G.aventura.U tem desenhos que servem a todos: céu, nuvens, montes, árvores e pessoas. */
(function () {
  const TAU = Math.PI * 2;
  G.scenes = G.scenes || {};
  G.aventura = function (cfg) {
    const S = {}, GUARDA = 'isaac-' + cfg.cena, K = G.kit(cfg.cena, cfg.deCima ? { a: 'fire', b: 'campo', c: 'horn' } : { a: 'fire', b: 'jump', c: 'horn', d: 'campo' }, { a: 2, b: 0, c: 1, d: 3 });
    const clamp = K.clamp, rnd = K.rnd, TT = cfg.terras, ULT = TT.length - 1;
    const A = { K: K, S: S, cfg: cfg, cam: { x: 0, y: 0, k: 1 }, po: [], tt: 0, fase: 'menu', ft: 0, n: 0 };
    let ditos = {};
    A.activa = function () { return document.body.classList.contains('scene-' + cfg.cena); };
    A.deit = function () { return G.W > G.H; };

    function entra(n) {
      A.n = n; A.T = TT[n]; A.D.terra = n; A.t = 0; A.max = cfg.vidas || 5; A.vida = A.max; A.inv = 1; A.treme = 0; A.po = []; A.dica = null; A.obj = ''; A.barra = null; A.chefe = null; A.mira = null; A.est = 0;
      cfg.monta(A);
    }
    A.recomeca = function (n) { entra(n == null ? A.n : n); A.fase = 'joga'; A.ft = 0; };
    S.enter = function () {
      A.D = Object.assign({ aberto: 0, terra: 0, est: 0 }, K.le(GUARDA, {}) || {}); K.reset(); ditos = {}; A.tt = 0; entra(clamp(A.D.terra, 0, ULT)); A.fase = 'menu'; A.ft = 0; K.diz(cfg.convite, true);
    };
    S.exit = function () { A.guarda(); A.mira = null; if (G.audio.cala) G.audio.cala(); };
    A.guarda = function () { if (A.D) K.guarda(GUARDA, A.D); };

    /* ---- o que os jogos chamam ---- */
    // tira um coração; devolve false se ainda estamos protegidos
    A.dano = function (txt) {
      if (A.inv > 0 || A.fase !== 'joga') return false;
      A.vida--; A.inv = 1.7; A.treme = 12; K.sfx('ouch'); if (txt) A.diga(txt);
      if (A.vida <= 0) { A.fase = 'sesta'; A.ft = 0; K.sfx('melt'); K.diz('Estás cansado! Um amigo dá-te a mão!', true); }
      return true;
    };
    A.cura = function () { if (A.vida < A.max) { A.vida++; K.sfx('heart'); return true; } return false; };
    A.estrela = function (n) { A.est += n || 1; A.D.est += n || 1; };
    A.ganha = function (txt, fala) {
      if (A.fase !== 'joga') return; A.fase = 'festa'; A.ft = 0; A.fim = txt || '🎉 CONSEGUISTE!'; A.D.aberto = Math.max(A.D.aberto, Math.min(ULT, A.n + 1)); if (A.n === ULT) A.D.taca = true;
      A.estrela(5); if (G.addStars) G.addStars(3); K.sfx('tada'); K.chuva(90); K.diz(fala || 'Boa! Conseguiste!', true); A.guarda();
    };
    A.diga = function (txt, seg) { A.dica = { txt: txt, t: seg || 3.2 }; };
    A.aviso = function (id, txt, seg) { if (ditos[id]) return; ditos[id] = 1; A.dica = { txt: txt, t: seg || 6 }; K.diz(txt, true); };
    A.solta = function (x, y, o) { A.po.push({ x: x, y: y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, t: 0, d: o.d || 0.7, r: o.r || 5, cor: o.cor || '#fff', txt: o.txt, let: o.let, cr: o.cr || 0 }); if (A.po.length > 260) A.po.shift(); };
    A.bum = function (x, y, n, cores, f) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(0.3, 1) * (f || 220); A.solta(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, g: 380, d: rnd(0.4, 0.9), r: rnd(3, 7), cor: K.esc(cores || K.CONF) }); } };
    A.letra = function (x, y, txt, cor) { A.solta(x, y, { vy: -55, d: 1.3, r: 24, let: txt, cor: cor || '#ffe066' }); };
    A.vista = function (altDeit, largPe) { A.cam.k = A.deit() ? G.H / altDeit : G.W / largPe; return A.cam.k; };
    A.meio = function () { return [G.W / 2, A.deit() ? G.H * 0.5 : G.H * 0.44]; };
    A.segue = function (x, y, dt, f) { const u = dt == null ? 1 : Math.min(1, dt * (f || 6)); A.cam.x += (x - A.cam.x) * u; A.cam.y += (y - A.cam.y) * u; };
    A.noEcra = function (x, y) { const m = A.meio(), q = A.cam; return [(x - q.x) * q.k + m[0], (y - q.y) * q.k + m[1]]; };
    A.noMundo = function (x, y) { const m = A.meio(), q = A.cam; return [(x - m[0]) / q.k + q.x, (y - m[1]) / q.k + q.y]; };
    A.mundo = function (c, fn) {
      const m = A.meio(), q = A.cam, j = A.treme; c.save(); c.translate(m[0] + (j ? rnd(-j, j) * 0.4 : 0), m[1] + (j ? rnd(-j, j) * 0.4 : 0)); c.scale(q.k, q.k); c.translate(-q.x, -q.y); fn(c);
      for (const p of A.po) {
        c.globalAlpha = Math.min(1, (1 - p.t / p.d) * 2); const r = p.r * (1 + p.cr * p.t);
        if (p.let) K.letra(c, p.let, p.x, p.y, r, p.cor); else if (p.txt) K.emoji(c, p.txt, p.x, p.y, r); else K.circ(c, p.x, p.y, r, p.cor);
      }
      c.globalAlpha = 1; c.restore();
    };
    // uma seta na borda do ecrã para uma coisa que está longe (pontos do mundo)
    A.seta = function (c, x, y, ic) {
      const s = A.noEcra(x, y), W = G.W, H = G.H, d = A.deit(), x0 = 46, x1 = W - 46, y0 = d ? 118 : 200, y1 = d ? H * 0.62 : H * 0.7; if (s[0] > x0 - 20 && s[0] < x1 + 20 && s[1] > y0 - 60 && s[1] < y1 + 60) return;
      const px = clamp(s[0], x0, x1), py = clamp(s[1], y0, y1), a = Math.atan2(s[1] - py, s[0] - px) || 0, z = 1 + 0.08 * Math.sin(A.tt * 7);
      c.save(); c.translate(px, py); c.scale(z, z); K.circ(c, 0, 0, 20, 'rgba(10,14,30,.62)', '#fff', 2); K.emoji(c, ic, 0, 1, 21); c.rotate(a); K.poli(c, [[24, -9], [38, 0], [24, 9]], '#ffe066', '#5b4300', 1.5); c.restore();
    };

    const cv = document.getElementById('game');   // o dedo que aponta no mundo (fora dos botões)
    cv.addEventListener('pointerdown', function (e) { if (!A.activa() || A.fase !== 'joga') return; const q = K.taps[K.taps.length - 1]; if (q && q.x === e.clientX && q.y === e.clientY) A.mira = { id: e.pointerId, x: q.x, y: q.y }; });
    window.addEventListener('pointermove', function (e) { if (A.mira && A.mira.id === e.pointerId) { A.mira.x = e.clientX; A.mira.y = e.clientY; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function (e) { if (A.mira && A.mira.id === e.pointerId) A.mira = null; }); });

    S.update = function (dt) {
      dt = Math.min(dt, 0.05); K.comeca(dt); A.tt += dt; A.ft += dt; A.treme = A.treme > 0.3 ? A.treme * Math.pow(0.02, dt) : 0; if (A.dica && (A.dica.t -= dt) <= 0) A.dica = null;
      for (let i = A.po.length - 1; i >= 0; i--) { const p = A.po[i]; p.t += dt; if (p.t >= p.d) { A.po.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      const vai = K.tecla('enter');
      if (A.fase === 'menu') {
        for (let i = 0; i <= Math.min(A.D.aberto, ULT); i++) if (K.tocou('t' + i) && i !== A.n) { entra(i); K.sfx('pop'); K.diz(TT[i].nome.toLowerCase(), true); }
        if (cfg.passoMenu) cfg.passoMenu(A, dt);
        if (K.tocou('joga') || vai) { K.sfx('star'); A.recomeca(A.n); }
      } else if (A.fase === 'joga') {
        A.t += dt; A.inv = Math.max(0, A.inv - dt);
        if (K.tocou('menu')) { entra(A.n); A.fase = 'menu'; A.ft = 0; A.guarda(); } else cfg.passo(A, dt);
      } else if (A.fase === 'sesta') {
        if (A.ft > 2.6) { A.vida = A.max; A.inv = 3; A.fase = 'joga'; A.ft = 0; K.sfx('heart'); if (cfg.levanta) cfg.levanta(A); }
      } else if (A.fase === 'festa') {
        if (cfg.festa) cfg.festa(A, dt); if (Math.random() < dt * 5) K.chuva(3);
        if (A.ft > 1.8 && (K.tocou('segue') || vai)) { if (A.n < ULT) A.recomeca(A.n + 1); else { entra(0); A.fase = 'menu'; A.ft = 0; } }
        else if (A.ft > 1.8 && K.tocou('outra')) A.recomeca(A.n);
      }
      K.acaba();
    };

    function menu(c, W, H, sa, d) {
      c.fillStyle = 'rgba(8,10,26,.45)'; c.fillRect(0, 0, W, H); K.letra(c, cfg.titulo, W / 2, sa.t + (d ? 44 : 122), d ? 34 : 31, '#ffd166', W - (d ? 210 : 30));
      const r = d ? Math.min(W * 0.058, H * 0.115) : Math.min(W * 0.095, H * 0.048), y0 = d ? H * 0.37 : H * 0.31;
      TT.forEach(function (q, i) {
        const x = d ? W * (0.5 + (i - 2) * 0.17) : W * (i < 3 ? 0.2 + i * 0.3 : 0.35 + (i - 3) * 0.3), y = d ? y0 : y0 + (i < 3 ? 0 : r * 3.1), ab = i <= A.D.aberto; if (ab) K.zona('t' + i, x - r * 1.3, y - r * 1.2, r * 2.6, r * 2.9);
        K.circ(c, x, y, r + (i === A.n ? 7 : 3), i === A.n ? '#ffd166' : 'rgba(255,255,255,.8)'); K.circ(c, x, y, r, ab ? q.cor : '#4b5563'); K.emoji(c, ab ? q.ic : '🔒', x, y, r * 1.1); K.letra(c, q.nome, x, y + r + 16, 13, '#fff', W * (d ? 0.16 : 0.29));
      });
      if (cfg.menu) cfg.menu(A, c, W, H, sa, d);
      const rb = d ? 40 : 48, by = H - sa.b - rb - 22; K.botao(c, 'joga', W / 2, by, rb, '▶️', { cor: '#22c55e', brilha: true, nome: 'JOGAR' }); K.letra(c, (A.D.taca ? '🏆 ' : '') + '⭐ ' + A.D.est, d ? W * 0.12 : W * 0.16, H - sa.b - 34, 20, '#ffd166', W * 0.26);
    }
    function painel(c, W, H, sa, d) {
      const x = sa.l + 12, y = sa.t + 12, lw = 24 + A.max * 24 + 52; K.caixa(c, x, y, lw, 34, 12, 'rgba(10,12,28,.6)');
      for (let i = 0; i < A.max; i++) { c.globalAlpha = i < A.vida ? 1 : 0.25; K.emoji(c, '❤️', x + 20 + i * 24, y + 18, 20); } c.globalAlpha = 1; K.letra(c, '⭐' + A.est, x + lw - 27, y + 18, 14, '#ffd166', 46);
      K.botao(c, 'menu', sa.l + 30, y + 58, 18, '↩️');
      if (A.obj) { const ow = d ? Math.min(W * 0.3, 250) : W * 0.56, ox = d ? W / 2 - ow / 2 : sa.l + 58, oy = d ? sa.t + 12 : y + 42; K.caixa(c, ox, oy, ow, 34, 12, 'rgba(10,12,28,.6)'); K.letra(c, A.obj, ox + ow / 2, oy + 18, 19, '#fff', ow - 16); }
      const yb = d ? sa.t + 58 : y + 98, w = d ? W * 0.34 : W * 0.72;
      if (A.chefe) { K.letra(c, A.chefe.nome, W / 2, yb, 15, '#fff', w); K.caixa(c, W / 2 - w / 2, yb + 10, w, 13, 6, 'rgba(0,0,0,.55)', '#fff', 2); K.caixa(c, W / 2 - w / 2 + 2, yb + 12, Math.max(8, (w - 4) * clamp(A.chefe.v, 0, 1)), 9, 4, A.chefe.cor || '#ff4d6d'); }
      if (A.dica) { const dy = yb + (A.chefe ? 42 : 16), dw = Math.min(W - 24, 560); c.globalAlpha = Math.min(1, A.dica.t * 2); K.caixa(c, W / 2 - dw / 2, dy - 16, dw, 32, 12, 'rgba(10,12,28,.72)'); K.letra(c, A.dica.txt, W / 2, dy + 1, 17, '#fff', dw - 20); c.globalAlpha = 1; }
      if (A.fase === 'sesta') { c.fillStyle = 'rgba(8,10,26,.5)'; c.fillRect(0, 0, W, H); K.emoji(c, '🤝', W / 2, H * 0.4 + Math.sin(A.tt * 5) * 8, 84); K.letra(c, 'UM AMIGO DÁ-TE A MÃO!', W / 2, H * 0.4 + 82, 28, '#fff', W - 30); return; }
      if (A.fase === 'festa') {
        K.letra(c, A.fim, W / 2, H * 0.3, 42, '#ffd166', W - 40); if (A.ft > 1.8) { const u = A.n === ULT; K.botao(c, 'segue', W / 2 + 62, H * 0.56, 46, u ? '🏆' : '➡️', { cor: '#22c55e', brilha: true, nome: u ? 'MENU' : 'SEGUINTE' }); K.botao(c, 'outra', W / 2 - 62, H * 0.56, 46, '🔁', { cor: '#ffd166', nome: 'OUTRA VEZ' }); } return;
      }
      const r = d ? clamp(H * 0.145, 44, 70) : clamp(W * 0.135, 44, 74), by = H - sa.b - r - 20, rx = W - sa.r - r - 14, L = [[rx, by, 0.98], [rx - r * 1.95, by + r * 0.18, 0.76], [rx + r * 0.1, by - r * 1.8, 0.64], [rx - r * 1.5, by - r * 1.62, 0.58]];
      if (cfg.stick !== false) K.stick(c, 'anda', sa.l + r + 16, by, r, A.T.cor); A.raio = r;
      if (cfg.botoes) cfg.botoes(A).forEach(function (b, i) { if (!b) return; const q = b.p || L[i]; K.botao(c, b.id, q[0], q[1], r * (b.r || q[2]), b.ic, b); if (b.carga != null) { c.lineWidth = 5; c.strokeStyle = '#ffe066'; c.beginPath(); c.arc(q[0], q[1], r * (b.r || q[2]) + 4, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(b.carga, 0, 1)); c.stroke(); } });
    }
    S.draw = function (c, t) {
      const W = G.W, H = G.H, sa = K.desenha(), d = A.deit(); c.save(); cfg.pinta(A, c, A.tt, W, H, d); c.restore();
      if (A.fase === 'joga' && cfg.sobre) cfg.sobre(A, c, W, H, sa, d); K.pinta(c); if (A.fase === 'menu') menu(c, W, H, sa, d); else painel(c, W, H, sa, d); void t;
    };
    S.api = function () { return A; };
    G.scenes[cfg.cena] = S; return A;
  };

  /* ---------------- desenhos para todos ---------------- */
  const U = G.aventura.U = {};
  U.hz = function (i, j) { const n = Math.sin(i * 127.1 + (j || 0) * 311.7) * 43758.5453; return n - Math.floor(n); };
  U.ceu = function (c, W, H, cores, estrelas, t) {
    const g = c.createLinearGradient(0, 0, 0, H); cores.forEach(function (q, i) { g.addColorStop(i / (cores.length - 1), q); }); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (estrelas) for (let i = 0; i < 46; i++) { c.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin((t || 0) * 1.3 + i * 2)); c.fillStyle = '#ffe9a0'; const r = 1 + U.hz(i, 3) * 1.4; c.beginPath(); c.arc(U.hz(i, 1) * W, U.hz(i, 2) * H * 0.6, r, 0, TAU); c.fill(); } c.globalAlpha = 1;
  };
  U.nuvens = function (c, W, y, dx, t, cor) { c.fillStyle = cor || 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { const l = W + 320, x = ((U.hz(i, 7) * l + t * (6 + i * 2) - dx) % l + l) % l - 160, yy = y + U.hz(i, 8) * 70, z = 0.7 + U.hz(i, 9) * 0.6; c.beginPath(); c.ellipse(x, yy, 60 * z, 18 * z, 0, 0, TAU); c.ellipse(x - 22 * z, yy - 12 * z, 26 * z, 20 * z, 0, 0, TAU); c.ellipse(x + 16 * z, yy - 17 * z, 32 * z, 25 * z, 0, 0, TAU); c.fill(); } };
  // montes ao longe: base y no ecrã, altura a, deslocamento dx
  U.montes = function (c, W, H, y, a, dx, cor, sem) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) { const u = (x + dx) / 210 + sem; c.lineTo(x, y - a * (0.5 + 0.3 * Math.sin(u) + 0.2 * Math.sin(u * 2.3 + 1.7))); } c.lineTo(W, H); c.fill(); };
  U.arvore = function (c, x, y, h, cor, tipo) {
    const K = U.K, w = h * 0.09; c.save(); c.translate(x, y); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#8a5a34'); g.addColorStop(1, '#4f3019'); c.fillStyle = g; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * 0.5, -h * 0.4, -w * 0.45, -h * 0.75); c.lineTo(w * 0.45, -h * 0.75); c.quadraticCurveTo(w * 0.5, -h * 0.4, w, 0); c.fill();
    if (tipo === 'pinho') { for (let i = 0; i < 4; i++) { const q = h * (0.34 - i * 0.065), yy = -h * (0.26 + i * 0.17); K.poli(c, [[-q, yy], [0, yy - h * 0.32], [q, yy]], K.tom(cor, 0.8 + i * 0.12)); } }
    else if (tipo === 'palma') { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + i * 0.15), e = h * 0.42; c.strokeStyle = K.tom(cor, 0.75 + (i % 3) * 0.16); c.lineWidth = h * 0.055; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -h * 0.76); c.quadraticCurveTo(Math.cos(a) * e * 0.6, -h * 0.8 + Math.sin(a) * e * 0.8, Math.cos(a) * e, -h * 0.68 + Math.sin(a) * e * 0.35); c.stroke(); } }
    else [[-0.2, -0.68, 0.22, 0.72], [0.2, -0.66, 0.22, 0.8], [0, -0.86, 0.26, 1], [-0.08, -0.76, 0.2, 1.14]].forEach(function (q) { K.circ(c, q[0] * h, q[1] * h, q[2] * h, K.tom(cor, q[3])); }); c.restore();
  };
  U.sombra = function (c, x, y, r) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0, TAU); c.fill(); };
  // pessoa com os pés em (x, y), altura h, virada para d (1 ou -1); mov = fase do passo (0 parada)
  U.pessoa = function (c, x, y, h, d, mov, forca, estilo, pose, t) {
    c.save(); c.translate(x, y); c.scale(h / 150 * d, h / 150); const q = mov ? G.humano.passo(mov, forca || 0.6) : { pa: -0.1, da: 0.1, pb: 0.16, db: 0.1, bA: 1.35, eA: 0.2, bB: 1.75, eB: 0.2, chao: true }; q.t = t || 0; if (pose) Object.assign(q, pose); G.humano(c, q, estilo); c.restore();
  };
  U.ISAAC = { pele: '#e8b48c', cabelo: '#4a2f1d', corte: 'menino', camisola: '#e23b3b', manga: 'curta', calca: '#2f5fa8', sapato: '#f4f4f4', humor: 'feliz', alt: 120, forte: 0.1 };
  U.CLOTE = { pele: '#f0c3a0', cabelo: '#5a3a26', corte: 'comprido', camisola: '#b98adf', calca: '#3b4a6b', sapato: '#7a4a35', humor: 'feliz', alt: 138, forte: 0 };
  U.ZE = { pele: '#c98d62', cabelo: '#1f1713', corte: 'curto', camisola: '#2f9e5b', manga: 'curta', calca: '#6b4e33', sapato: '#dfe6ee', humor: 'feliz', alt: 120, forte: 0.1 };
  U.K = G.kit('nenhuma-cena', {}, {});
})();
