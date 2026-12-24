/* QUATRO EM FILA (ditado do Isaac, 2026-12-24): "um jogo em 4 em fila, que também vamos ter que
   pôr em fila". Tabuleiro de 7 × 6: toca-se numa coluna e a peça cai; quem fizer quatro seguidas
   (deitadas, em pé ou na diagonal) ganha. A dois (Isaac e pai) ou contra o Zé, em 3 níveis.
   As peças são bichos à escolha. Quem perde também leva palmas. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-quatroemfila', C = 7, L = 6;
  const K = G.kit('quatroemfila', { ok: 'fire' }, { ok: 0 });
  const PECAS = [['🦁', '#ffb703'], ['🐸', '#52b788'], ['🐙', '#f15bb5'], ['🐧', '#4cc9f0'], ['🦖', '#8ac926'], ['🐯', '#fb8500'], ['🦄', '#c77dff'], ['🐞', '#e63946']];
  let fase, modo, nivel = 1, tab, vez, peca, cai, linha, ft, tempo, vitorias = [0, 0], cursor = 3, pensa, comeca = 0, geo = null, jogadas, ultima, aponta;

  function nome(j) { return j === 0 ? 'ISAAC' : (modo === 2 ? 'PAI' : 'ZÉ'); }
  function vozZe(t) { if (G.audio && G.audio.fala) G.audio.fala(t, true, 1.55); }
  function novo() {
    tab = []; for (let i = 0; i < C; i++) tab.push([]); vez = comeca; cai = null; linha = null; jogadas = 0; ultima = null; fase = 'joga'; ft = 0; pensa = 0.9; aponta = null;
    K.banner(PECAS[peca[vez]][0] + ' Começa: ' + nome(vez), 1600); K.diz(vez === 0 ? 'Começas tu, Isaac! Põe quatro em fila!' : 'Começa ' + (modo === 2 ? 'o pai!' : 'o Zé!'), true);
  }
  S.enter = function () {
    K.reset(); const g = K.le(GUARDA, {}); peca = g.peca && g.peca.length === 2 && PECAS[g.peca[0]] && PECAS[g.peca[1]] ? g.peca : [0, 1]; vitorias = [0, 0]; nivel = g.nivel || 1; modo = 1; comeca = 0; tempo = 0; tab = null; fase = 'escolha';
    K.banner('🔴 QUATRO EM FILA', 2200); K.diz('Quatro em fila! Escolhe o teu bicho e joga com o Zé ou com o pai!', true);
  };
  function guarda() { K.guarda(GUARDA, { peca: peca, nivel: nivel }); }

  // 4 seguidas a partir da peça (x, y) do jogador j
  function quatro(t, x, y, j) {
    for (const d of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const l = [[x, y]];
      for (const s of [1, -1]) for (let k = 1; k < 4; k++) { const a = x + d[0] * k * s, b = y + d[1] * k * s; if (t[a] && t[a][b] === j) l.push([a, b]); else break; }
      if (l.length >= 4) return l;
    }
    return null;
  }
  function ganhaEm(t, j) { for (const x of ORDEM) if (t[x].length < L) { t[x].push(j); const g = quatro(t, x, t[x].length - 1, j); t[x].pop(); if (g) return x; } return -1; }
  const ORDEM = [3, 2, 4, 1, 5, 0, 6];
  // quanto vale o tabuleiro para o Zé: janelas de quatro
  function valor(t) {
    let v = 0;
    for (let x = 0; x < C; x++) for (let y = 0; y < L; y++) for (const d of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const ex = x + d[0] * 3, ey = y + d[1] * 3; if (ex >= C || ey >= L || ey < 0) continue;
      let a = 0, b = 0; for (let k = 0; k < 4; k++) { const q = t[x + d[0] * k][y + d[1] * k]; if (q === 1) a++; else if (q === 0) b++; }
      if (a && b) continue; v += [0, 1, 6, 30, 0][a] - [0, 1, 6, 34, 0][b];
    }
    return v + t[3].filter(function (q) { return q === 1; }).length * 4;
  }
  function busca(t, fundo, j, alfa, beta) {
    let melhor = j === 1 ? -1e6 : 1e6, houve = false;
    for (const x of ORDEM) {
      if (t[x].length >= L) continue; houve = true; t[x].push(j);
      const v = quatro(t, x, t[x].length - 1, j) ? (j === 1 ? 9000 + fundo : -9000 - fundo) : (fundo <= 1 ? valor(t) : busca(t, fundo - 1, 1 - j, alfa, beta)); t[x].pop();
      if (j === 1) { melhor = Math.max(melhor, v); alfa = Math.max(alfa, v); } else { melhor = Math.min(melhor, v); beta = Math.min(beta, v); }
      if (beta <= alfa) break;
    }
    return houve ? melhor : 0;
  }
  function zeJoga() {
    const livres = ORDEM.filter(function (x) { return tab[x].length < L; }), g = ganhaEm(tab, 1), d = ganhaEm(tab, 0);
    if (nivel === 1) { if (g >= 0 && Math.random() < 0.5) return g; if (d >= 0 && Math.random() < 0.45) return d; return K.esc(livres); }
    if (g >= 0) return g; if (d >= 0) return nivel === 2 && Math.random() < 0.3 ? K.esc(livres) : d;
    let m = -1e9, bom = livres[0];
    for (const x of livres) { tab[x].push(1); let v = busca(tab, nivel === 2 ? 1 : 5, 0, -1e6, 1e6); tab[x].pop(); if (nivel === 2) v += K.rnd(0, 45); if (v > m) { m = v; bom = x; } }
    return bom;
  }
  function larga(x) {
    if (cai || fase !== 'joga') return;
    if (tab[x].length >= L) { K.sfx('boing'); K.banner('Esta coluna está cheia!', 1000); return; }
    cai = { x: x, y: -1.2, v: 0, alvo: L - 1 - tab[x].length, j: vez, b: 0 }; cursor = x; aponta = null; K.sfx('pop');
  }
  function assenta() {
    const x = cai.x, j = cai.j; tab[x].push(j); ultima = [x, tab[x].length - 1]; cai = null; jogadas++; const l = quatro(tab, x, tab[x].length - 1, j);
    if (l) {
      linha = l; fase = 'fim'; ft = 0; vitorias[j]++; comeca = 1 - j; K.sfx('golo'); K.chuva(100); G.addStars(j === 0 || modo === 2 ? 5 : 2);
      if (j === 0) K.diz('Quatro em fila! Ganhou o Isaac! Boa!', true); else if (modo === 2) K.diz('Quatro em fila! Ganhou o pai! Boa jogada!', true); else { K.diz('Quatro em fila para o Zé! Quase, Isaac! Outra vez?', true); vozZe('Que boa! Jogaste muito bem!'); }
      return;
    }
    if (jogadas === C * L) { fase = 'fim'; ft = 0; comeca = 1 - comeca; K.sfx('tada'); K.chuva(60); G.addStars(3); K.diz('Empate! Jogaram os dois muito bem!', true); return; }
    vez = 1 - vez; pensa = K.rnd(0.7, 1.2);
    if (vez === 0 && modo === 1 && nivel < 3 && ganhaEm(tab, 1) >= 0) { aponta = ganhaEm(tab, 1); K.diz('Cuidado! O Zé já tem três! Tapa ali!'); }
    else if ((vez === 0 || modo === 2) && ganhaEm(tab, vez) >= 0) K.diz('Uau, já há três! Procura o lugar da vitória!');
  }

  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt;
    if (fase === 'escolha') {
      for (let i = 0; i < PECAS.length; i++) if (K.tocou('p' + i)) { if (peca[1] === i) peca[1] = peca[0]; peca[0] = i; K.sfx('pop'); }
      if (K.tocou('ze')) { if (modo !== 1) vitorias = [0, 0]; modo = 1; guarda(); novo(); } if (K.tocou('pai')) { if (modo !== 2) vitorias = [0, 0]; modo = 2; guarda(); novo(); }
      for (let i = 1; i <= 3; i++) if (K.tocou('n' + i)) { nivel = i; K.sfx('clic'); K.diz(['Fácil!', 'Médio!', 'Difícil! O Zé pensa muito!'][i - 1], true); }
      if (K.tocou('ok')) { guarda(); novo(); }
      K.acaba(); return;
    }
    if (K.tocou('volta')) { fase = 'escolha'; K.sfx('pop'); K.acaba(); return; }
    if (fase === 'fim') { if (ft < 3 && Math.random() < dt * 10) K.chuva(3); if (ft > 1.2 && (K.tocou('outra') || K.tocou('ok'))) novo(); K.acaba(); return; }
    if (cai) {
      cai.v += 46 * dt; cai.y += cai.v * dt;
      if (cai.y >= cai.alvo) { cai.y = cai.alvo; if (cai.b < 2 && cai.v > 3) { cai.v = -cai.v * 0.28; cai.b++; K.sfx('clic'); } else assenta(); }
    } else if (modo === 1 && vez === 1) { pensa -= dt; if (pensa <= 0) larga(zeJoga()); }
    else {
      if (G.input.justPressed('left')) cursor = (cursor + C - 1) % C; if (G.input.justPressed('right')) cursor = (cursor + 1) % C;
      for (let i = 0; i < C; i++) if (K.tocou('c' + i) || K.tecla(String(i + 1))) { larga(i); K.acaba(); return; }
      if (K.tocou('ok')) larga(cursor);
    }
    K.acaba();
  };

  function ficha(c, x, y, r, j, t, brilha) {
    const p = PECAS[peca[j]]; if (brilha) K.circ(c, x, y, r * (1.12 + 0.08 * Math.sin(t * 10)), '#fff');
    K.circ(c, x, y, r, K.tom(p[1], 0.72)); K.circ(c, x, y - r * 0.05, r * 0.9, p[1]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1.5, r * 0.07); c.beginPath(); c.arc(x, y - r * 0.05, r * 0.76, 0, TAU); c.stroke(); K.emoji(c, p[0], x, y, r * 1.08);
  }
  function fundo(c, W, H, t) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe5b4'); g.addColorStop(1, '#ffb3a7'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(((i * 0.377 + t * 0.006) % 1) * W, ((i * 0.613) % 1) * H, 10 + (i % 5) * 7, 0, TAU); c.fill(); }
  }
  S.draw = function (c, t) {
    const W = G.W, H = G.H, sa = K.desenha(), dt = W > H; fundo(c, W, H, t);
    if (fase === 'escolha') { escolha(c, W, H, t, sa, dt); K.pinta(c); return; }
    const lado = dt ? 150 : 0, topo = sa.t + (dt ? 12 : 212), livreH = H - topo - sa.b - (dt ? 12 : 90), cel = Math.min((W - sa.l - sa.r - lado * 2 - 28) / C, livreH / (L + (dt ? 1.15 : 1))), bw = cel * C, bh = cel * L, x0 = W / 2 - bw / 2, y0 = topo + cel * (dt ? 1.1 : 0.9) + Math.max(0, (livreH - bh - cel) / 2) * (dt ? 1 : 0.4);
    geo = { x0: x0, y0: y0, cel: cel };
    // jogadores
    [0, 1].forEach(function (j) {
      const x = dt ? (j ? W - sa.r - lado / 2 - 4 : sa.l + lado / 2 + 4) : (j ? W * 0.75 : W * 0.25), y = dt ? H * 0.45 : sa.t + 158, w = dt ? lado - 20 : W * 0.44, h = dt ? 150 : 76, a = vez === j && fase === 'joga';
      K.caixa(c, x - w / 2, y - h / 2, w, h, 20, a ? '#fff' : 'rgba(255,255,255,.5)', a ? '#7b2cbf' : 'rgba(255,255,255,.8)', a ? 5 : 2); const px = dt ? x : x - w / 2 + 40, py = dt ? y - 34 + (a ? Math.sin(t * 6) * 4 : 0) : y + (a ? Math.sin(t * 6) * 3 : 0);
      ficha(c, px, py, dt ? 32 : 27, j, t); const tx = dt ? x : x + 28; K.letra(c, nome(j), tx, dt ? y + 20 : y - 14, 18, '#fff', w - (dt ? 14 : 82)); K.letra(c, '🏆 ' + vitorias[j], tx, dt ? y + 50 : y + 16, 18);
    });
    // a peça que vai cair, por cima da coluna
    const meu = fase === 'joga' && !cai && !(modo === 1 && vez === 1);
    if (fase === 'joga' && !cai) { const k = meu ? cursor : 3 + Math.sin(t * 3) * 2.4; ficha(c, x0 + cel * (k + 0.5), y0 - cel * 0.55 + Math.sin(t * 5) * 3, cel * 0.4, vez, t); }
    if (meu && aponta !== null) K.emoji(c, '👇', x0 + cel * (aponta + 0.5), y0 - cel * 0.5 + Math.sin(t * 8) * 6, cel * 0.7);
    // peças atrás, tabuleiro com buracos à frente
    K.caixa(c, x0 - 6, y0 - 6, bw + 12, bh + 12, 18, '#3c096c');
    if (tab) for (let x = 0; x < C; x++) for (let y = 0; y < tab[x].length; y++) ficha(c, x0 + cel * (x + 0.5), y0 + cel * (L - 1 - y + 0.5), cel * 0.42, tab[x][y], t);
    if (cai) { c.save(); c.beginPath(); c.rect(x0 - 10, y0 - cel * 1.6, bw + 20, bh + cel * 1.6); c.clip(); ficha(c, x0 + cel * (cai.x + 0.5), y0 + cel * (cai.y + 0.5), cel * 0.42, cai.j, t); c.restore(); }
    c.beginPath(); c.roundRect ? c.roundRect(x0 - 10, y0 - 8, bw + 20, bh + 20, 20) : c.rect(x0 - 10, y0 - 8, bw + 20, bh + 20);
    for (let x = 0; x < C; x++) for (let y = 0; y < L; y++) { const a = x0 + cel * (x + 0.5), b = y0 + cel * (y + 0.5); c.moveTo(a + cel * 0.4, b); c.arc(a, b, cel * 0.4, 0, TAU, true); }
    const g = c.createLinearGradient(0, y0, 0, y0 + bh); g.addColorStop(0, '#9d4edd'); g.addColorStop(1, '#5a189a'); c.fillStyle = g; c.fill('evenodd'); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke();
    K.caixa(c, x0 - 22, y0 + bh + 8, bw + 44, 14, 7, '#3c096c');
    if (meu) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x0 + cel * cursor, y0 - 6, cel, bh + 12); }
    for (let x = 0; x < C; x++) if (meu) K.zona('c' + x, x0 + cel * x, y0 - cel * 1.1, cel, bh + cel * 1.1 + 12);
    if (linha) { linha.forEach(function (q) { ficha(c, x0 + cel * (q[0] + 0.5), y0 + cel * (L - 1 - q[1] + 0.5), cel * (0.42 + 0.05 * Math.sin(t * 9)), tab[q[0]][q[1]], t, true); }); }
    else if (ultima && !cai) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x0 + cel * (ultima[0] + 0.5), y0 + cel * (L - 1 - ultima[1] + 0.5), cel * 0.42, 0, TAU); c.stroke(); }
    K.pinta(c); const by = H - sa.b - 42; K.botao(c, 'volta', dt ? sa.l + 40 : 44, by, 28, '🐾');
    if (fase === 'fim') {
      const txt = linha ? 'QUATRO EM FILA! ' + PECAS[peca[tab[linha[0][0]][linha[0][1]]]][0] + ' ' + nome(tab[linha[0][0]][linha[0][1]]) : 'EMPATE! 🤝'; K.letra(c, txt, W / 2, dt ? sa.t + 28 : y0 - cel * 0.55, dt ? 26 : 28, '#ffd166', dt ? bw * 0.8 : W - 24);
      if (ft > 1.2) K.botao(c, 'outra', dt ? W - sa.r - 48 : W / 2, by - (dt ? 6 : 0), 36, '🔁', { brilha: true });
    } else if (!dt) K.letra(c, modo === 1 && vez === 1 ? 'O Zé está a pensar…' : 'Toca numa coluna, ' + nome(vez) + '!', W / 2 + 24, by, 18, '#fff', W - 130);
  };
  function escolha(c, W, H, t, sa, dt) {
    const y0 = sa.t + (dt ? 40 : 170); K.letra(c, 'QUAL É O TEU BICHO?', W / 2, y0, dt ? 22 : 26, '#fff', W - (dt ? 300 : 40));
    const cols = dt ? 8 : 4, r = dt ? Math.min(34, H * 0.085) : Math.min(42, W * 0.1), ps = r * 2.3;
    PECAS.forEach(function (p, i) { const x = W / 2 + ((i % cols) - (cols - 1) / 2) * ps, y = y0 + 24 + r + Math.floor(i / cols) * ps; K.zona('p' + i, x - r, y - r, r * 2, r * 2); const s = peca; peca = [i, i]; ficha(c, x, y, r * (s[0] === i ? 1 : 0.84), 0, t, s[0] === i); peca = s; });
    const y1 = y0 + 24 + ps * (8 / cols) + (dt ? 18 : 36), bw = dt ? Math.min(270, W * 0.36) : W - 60, bh = dt ? Math.min(92, H * 0.24) : 92;
    [['ze', '🧒 JOGAR COM O ZÉ', '#2a9d8f'], ['pai', '👨 JOGAR COM O PAI', '#7b2cbf']].forEach(function (q, i) { const x = dt ? W / 2 + (i ? 12 : -bw - 12) : 30, y = y1 + (dt ? 0 : i * (bh + 16)); K.caixa(c, x, y + 5, bw, bh, 24, 'rgba(0,0,0,.2)'); K.caixa(c, x, y, bw, bh, 24, q[2], '#fff', 4); K.zona(q[0], x, y, bw, bh); K.letra(c, q[1], x + bw / 2, y + bh / 2, 24, '#fff', bw - 24); });
    const y2 = y1 + (dt ? bh + 36 : bh * 2 + 70), nw = Math.min(110, (W - 50) / 3);
    ['🐣 FÁCIL', '🦊 MÉDIO', '🦉 DIFÍCIL'].forEach(function (n, i) { const x = W / 2 + (i - 1.5) * (nw + 6) + 3; K.caixa(c, x, y2 - 22, nw, 44, 16, nivel === i + 1 ? '#ffd166' : 'rgba(255,255,255,.6)', '#fff', 3); K.zona('n' + (i + 1), x, y2 - 22, nw, 44); K.letra(c, n, x + nw / 2, y2, 15, '#fff', nw - 10); });
  }
  S.api = function () { return { fase: fase, tab: tab, vez: vez, larga: larga, zeJoga: zeJoga, cai: cai, linha: linha, vitorias: vitorias, modo: modo, novo: function (m, n) { modo = m; nivel = n; novo(); }, quatro: quatro }; };
  G.scenes.quatroemfila = S;
})();
