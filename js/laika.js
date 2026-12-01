/* Cena — A LAIKA VOLTA A CASA, pedida pelo Isaac (2026-12-01).

   "Eu quero fazer um jogo novo que nós somos a Leca, que conduzimos uma nave e disparávamos
   a coisas e encontrávamos objetos até chegar a casa, mas se não, ficávamos lá."

   A "Leca" é a Laika, a cadela da história A Laika no Espaço (js/historias/laika.js). Na vida
   real ela não voltou; aqui é ela que conduz a nave e, se encontrar as cinco peças, VOLTA A
   CASA: aterra no jardim, a família abraça-a, tem a taça com o osso e há festa.

   Como ficou:
   - A nave anda sozinha para a frente. ⬆ e ⬇ (ou o dedo no ecrã) sobem e descem, o botão
     dos ossinhos de luz 🦴 dispara (com mira ajudada) e o 🐶 é o SUPER LATIDO, que enche ao
     fazer amigos e põe toda a gente à volta amiga.
   - Cinco sítios: a Cintura de Asteroides, a Lua, o Planeta dos Anéis, a Cauda do Cometa e a
     Terra. Em cada um há uma peça que falta à nave (📡 antena, 🔋 bateria, 🧭 bússola,
     🗺️ mapa e 🦴 o osso preferido), que está com o Robô Rabugento desse sítio. Com ossinhos
     suficientes ele fica bem-disposto e atira-nos a peça; é preciso ir apanhá-la.
   - "SE NÃO, FICÁVAMOS LÁ": se a peça fugir (ou o robô se for embora a bocejar), a Laika
     fica na ESTAÇÃO AMIGA a comer um biscoito e depois procura outra vez no mesmo sítio.
     Sem bolhas de escudo, também descansa na estação e continua. Nunca há derrota.
   - Pedras partem-se em brilhos, meteoros viram estrelas cadentes, o lixo espacial vira
     estrelas e os robôs rabugentos sorriem, acenam e vão-se embora amigos. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};

  /* ---------- afinação: os números da dificuldade estão todos aqui ---------- */
  const DIF = {
    VEL: 230,            // a nave anda sozinha (px/s do mundo)
    SOBE: 420,           // ⬆ ⬇
    ESCUDOS: 3, INVUL: 1.6,
    TIRO_CD: 0.2, TIRO_V: 780, TIRO_AJUDA: 300,
    LEN: 6200,           // comprimento de cada sítio antes do robô chefe
    CHEFE_HP: 14, CHEFE_MAIS: 2, CHEFE_T: 24, CHEFE_BOLHA: 1.7,
    BOLHA_V: 210, LATIDO: 5, ESTACAO: 4.5,
    PECA_IMAN: 190
  };

  const NAVE = 1.35;   // tamanho da nave (a Laika tem de se ver bem)
  const PECAS = [
    { id: 'antena', ic: '📡', nome: 'a antena' },
    { id: 'bateria', ic: '🔋', nome: 'a bateria' },
    { id: 'bussola', ic: '🧭', nome: 'a bússola' },
    { id: 'mapa', ic: '🗺️', nome: 'o mapa' },
    { id: 'osso', ic: '🦴', nome: 'o osso preferido' }
  ];

  // rocha/robo/meteoro/gelo/lixo = segundos entre cada um (0 = não há)
  const ZONAS = [
    { id: 'asteroides', nome: 'A Cintura de Asteroides', ceu: ['#0b1026', '#1d1846'], rocha: 0.95, robo: 4.2, meteoro: 0, gelo: 0, lixo: 0,
      chefe: '#8d99ae', fala: 'Vamos procurar a antena!' },
    { id: 'lua', nome: 'A Lua', ceu: ['#090c1f', '#22284a'], rocha: 1.5, robo: 2.6, meteoro: 0, gelo: 0, lixo: 0, chao: true,
      chefe: '#c0c4cc', fala: 'A Lua! Vamos procurar a bateria!' },
    { id: 'aneis', nome: 'O Planeta dos Anéis', ceu: ['#1a0b2e', '#3c1f5c'], rocha: 3.0, robo: 3.0, meteoro: 0, gelo: 0.9, lixo: 0,
      chefe: '#b388eb', fala: 'O planeta dos anéis! Onde está a bússola?' },
    { id: 'cometa', nome: 'A Cauda do Cometa', ceu: ['#06142e', '#123a66'], rocha: 2.0, robo: 3.2, meteoro: 2.0, gelo: 0, lixo: 0,
      chefe: '#4cc9f0', fala: 'O cometa! Cuidado com os meteoros!' },
    { id: 'terra', nome: 'A Terra', ceu: ['#04102a', '#0e2a5a'], rocha: 0, robo: 2.6, meteoro: 4.5, gelo: 0, lixo: 1.1,
      chefe: '#ff8fab', fala: 'Já se vê a Terra! Falta o osso!' }
  ];
  const AMIGO_FALA = ['Olá!', 'Obrigado!', 'Somos amigos!', 'Adeus!', 'Boa viagem!'];

  let p, ents, tiros, parts, textos, latidos, fundoE;
  let zona, dist, fase, faseT, tempo, pecas, spawnT, chefe, peca, carga, falaT, piloto = false, motivo, nId, stats, ronda;

  /* ---------- pequenas ajudas ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function vscale() { return Math.min(1, G.H / 600, G.W / 560); }
  function vw() { return G.W / vscale(); }
  function vh() { return G.H / vscale(); }
  function estreito() { return G.W < 600; }
  function topoY() { return (estreito() ? 150 : 100) / vscale(); }
  function fundoY() {
    const reserva = G.W < 560 && G.H > G.W ? 40 : 24;
    return vh() - reserva / vscale() - (Z() && Z().chao ? 46 : 0);
  }
  function naveX() { return Math.max(230, vw() * 0.2); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function diz(txt, ja) {
    if (!ja && falaT > 0) return;
    falaT = 3;
    if (G.audio && G.audio.fala) G.audio.fala(txt);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2200); }
  function estrelas(n) { if (G.addStars) G.addStars(n); stats.estrelas += n; }
  function abana(v) { G.shake = Math.max(G.shake || 0, v); }
  function Z() { return ZONAS[zona]; }
  function texto(t, x, y, cor) { textos.push({ t: t, x: x, y: y, age: 0, life: 1.1, cor: cor || '#ffd60a' }); }
  function classe(nome, on) { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle(nome, !!on); }
  function limpaClasses() { if (typeof document !== 'undefined' && document.body) document.body.classList.remove('lk-latido-espera', 'lk-estacao', 'lk-casa'); }
  function btn(id) { return typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null; }
  function brilhos(x, y, n, cor, v) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, s = rnd(60, v || 260);
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(0.4, 0.9), cor: cor || '#ffd60a', r: rnd(2, 5), estrela: Math.random() < 0.3 });
    }
  }

  /* =====================================================================
     COMEÇAR
     ===================================================================== */
  S.enter = function () {
    limpaClasses();
    ronda = 1;
    stats = { tiros: 0, amigos: 0, pedras: 0, toques: 0, estacoes: 0, estrelas: 0, latidos: 0, repeticoes: 0, tempos: [] };
    comecaJogo();
    const bf = btn('btnFire'); if (bf) bf.textContent = '🦴';
    const bh = btn('btnHorn'); if (bh) bh.textContent = '🐶';
    const bd = btn('btnDesliza'); if (bd) bd.textContent = '⬇';
  };
  S.exit = function () {
    limpaClasses();
    const bf = btn('btnFire'); if (bf) bf.textContent = '⚡';
    const bh = btn('btnHorn'); if (bh) bh.textContent = '📯';
    const bd = btn('btnDesliza'); if (bd) bd.textContent = '🦶';
  };

  function comecaJogo() {
    pecas = PECAS.map(function () { return false; });
    carga = 0; tempo = 0; falaT = 0; nId = 1;
    p = null;
    fundoE = [];
    for (let i = 0; i < 140; i++) fundoE.push({ x: Math.random(), y: Math.random(), z: rnd(0.15, 1), b: Math.random() * TAU });
    comecaZona(0);
  }

  function comecaZona(i) {
    zona = i; dist = 0;
    ents = []; tiros = []; parts = []; textos = []; latidos = [];
    chefe = null; peca = null;
    spawnT = { rocha: 1.2, robo: 2.5, meteoro: 3.5, gelo: 1.0, lixo: 1.0, estrela: 0.6 };
    const y0 = p ? p.y : vh() * 0.5;
    p = { x: naveX(), y: clamp(y0, topoY() + 40, fundoY() - 40), vy: 0, escudos: DIF.ESCUDOS, inv: 1.5, cd: 0, t: 0, inclina: 0 };
    fase = 'voa'; faseT = 0;
    diz(Z().fala, true);
    stats.tempos[zona] = stats.tempos[zona] || 0;
  }

  /* =====================================================================
     O CICLO
     ===================================================================== */
  S.update = function (dt) {
    if (!p) return;
    dt = Math.min(dt, 0.05);
    tempo += dt; faseT += dt; falaT = Math.max(0, falaT - dt);
    for (const s of fundoE) { s.x -= dt * DIF.VEL * s.z * 0.4 / Math.max(400, vw()); if (s.x < 0) { s.x += 1; s.y = Math.random(); } }
    for (const tx of textos) { tx.age += dt; tx.y -= 30 * dt; }
    textos = textos.filter(function (tx) { return tx.age < tx.life; });
    for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.97; q.vy *= 0.97; }
    parts = parts.filter(function (q) { return q.t < q.life; });

    if (fase === 'estacao') { atualizaEstacao(dt); return; }
    if (fase === 'casa') { atualizaCasa(dt); return; }

    stats.tempos[zona] += dt;
    mexeNave(dt);
    dispara(dt);
    if (fase === 'voa' || fase === 'chefe') geraCoisas(dt);
    mexeTiros(dt);
    mexeCoisas(dt);
    if (chefe) mexeChefe(dt);
    if (peca) mexePeca(dt);
    mexeLatidos(dt);
    toques();

    if (fase === 'voa') {
      dist += DIF.VEL * dt;
      if (dist >= DIF.LEN) chegaChefe();
    } else if (fase === 'apanhou') {
      if (faseT > 2.6) {
        if (pecas.every(Boolean)) { comecaCasa(); }
        else { fase = 'viagem'; faseT = 0; sfx('whoosh'); }
      }
    } else if (fase === 'viagem') {
      if (faseT > 1.8) comecaZona(proximaZona());
    }
    classe('lk-latido-espera', carga < DIF.LATIDO);
  };

  function proximaZona() {
    for (let k = 1; k <= ZONAS.length; k++) { const j = (zona + k) % ZONAS.length; if (!pecas[j]) return j; }
    return zona;
  }

  /* ---------- a nave ---------- */
  function mexeNave(dt) {
    const I = G.input || { held: {}, drag: {} };
    let alvo = 0;
    if (piloto) alvo = pilotoAutomatico();
    else {
      if (I.held.up || I.held.jump) alvo -= 1;
      if (I.held.down || I.held.desliza) alvo += 1;
      if (alvo === 0 && I.drag && I.drag.on) {
        const fy = (I.drag.sy + I.drag.dy) / vscale();
        alvo = clamp((fy - p.y) / 60, -1, 1);
      }
    }
    p.vy += (alvo * DIF.SOBE - p.vy) * Math.min(1, dt * 9);
    p.y += p.vy * dt;
    const y0 = topoY() + 30, y1 = fundoY() - 30;
    if (p.y < y0) { p.y = y0; p.vy = 0; }
    if (p.y > y1) {
      p.y = y1;
      if (Z().chao && p.vy > 120) { sfx('boing'); p.vy = -260; }
      else p.vy = 0;
    }
    if (I.held && !piloto) {
      let ax = 0; if (I.held.left) ax -= 1; if (I.held.right) ax += 1;
      p.x = clamp(p.x + ax * 260 * dt, naveX() - 60, Math.min(vw() * 0.55, naveX() + 260));
    }
    p.inclina += (clamp(p.vy / 900, -0.35, 0.35) - p.inclina) * Math.min(1, dt * 8);
    p.inv = Math.max(0, p.inv - dt);
    p.cd = Math.max(0, p.cd - dt);
    p.t += dt;
  }

  function dispara(dt) {
    if (fase !== 'voa' && fase !== 'chefe') return;
    const I = G.input || { held: {}, just: {} };
    const quer = piloto || (I.held && I.held.fire);
    if (quer && p.cd <= 0) {
      p.cd = DIF.TIRO_CD;
      tiros.push({ x: p.x + 78, y: p.y + 4, vx: DIF.TIRO_V, vy: 0, t: 0 });
      stats.tiros++;
      sfx('pew');
    }
    const latir = piloto ? carga >= DIF.LATIDO : (I.just && I.just.horn);
    if (latir) {
      if (carga >= DIF.LATIDO) {
        carga = 0; stats.latidos++;
        latidos.push({ x: p.x, y: p.y, r: 20, t: 0 });
        sfx('uivo'); abana(0.4);
        diz('Au-au! Super latido!', true);
      } else sfx('pop');
    }
  }

  function hostis() { return ents.filter(function (e) { return e.mau; }); }

  function mexeTiros(dt) {
    for (const s of tiros) {
      s.t += dt;
      // mira ajudada: o ossinho curva para quem está à frente
      let melhor = null, md = 1e9;
      const lista = chefe && chefe.estado === 'mau' ? hostis().concat([chefe]) : hostis();
      for (const e of lista) {
        if (e.x < s.x + 10 || e.x > s.x + 520) continue;
        const dy = Math.abs(e.y - s.y);
        if (dy > 170) continue;
        const d = (e.x - s.x) * 0.4 + dy;
        if (d < md) { md = d; melhor = e; }
      }
      const vyAlvo = melhor ? clamp((melhor.y - s.y) * 3, -DIF.TIRO_AJUDA, DIF.TIRO_AJUDA) : 0;
      s.vy += (vyAlvo - s.vy) * Math.min(1, dt * 8);
      s.x += s.vx * dt; s.y += s.vy * dt;
      for (const e of lista) {
        if (s.morto) break;
        const r = (e.r || 26) + 8;
        if ((e.x - s.x) * (e.x - s.x) + (e.y - s.y) * (e.y - s.y) < r * r) { s.morto = true; acerta(e, 1); }
      }
    }
    tiros = tiros.filter(function (s) { return !s.morto && s.x < vw() + 60; });
  }

  /* ---------- o que aparece no espaço ---------- */
  function geraCoisas(dt) {
    const d = Z();
    const mais = 1 + (ronda - 1) * 0.2 + zona * 0.05;
    const y0 = topoY() + 30, y1 = fundoY() - 30;
    const X = vw() + 80;
    for (const tipo of ['rocha', 'robo', 'meteoro', 'gelo', 'lixo']) {
      if (!d[tipo]) continue;
      if (fase === 'chefe' && tipo !== 'rocha' && tipo !== 'lixo') continue;   // durante o chefe só há poucas pedras
      spawnT[tipo] -= dt * mais * (fase === 'chefe' ? 0.35 : 1);
      if (spawnT[tipo] > 0) continue;
      spawnT[tipo] = d[tipo] * rnd(0.7, 1.3);
      const y = rnd(y0, y1);
      if (tipo === 'rocha') {
        const grande = Math.random() < 0.35;
        ents.push({ id: nId++, tipo: 'rocha', mau: true, x: X, y: y, vx: -rnd(40, 120), vy: rnd(-30, 30), r: grande ? 40 : 24, hp: grande ? 3 : 1, rot: Math.random() * TAU, vr: rnd(-1.5, 1.5), forma: Math.random(), grande: grande });
      } else if (tipo === 'robo') {
        ents.push({ id: nId++, tipo: 'robo', mau: true, x: X, y: y, y0: y, vx: -rnd(60, 110), r: 26, hp: 3, fase: Math.random() * TAU, cd: rnd(1.5, 3), cor: ['#e76f51', '#2a9d8f', '#e9c46a', '#8338ec'][nId % 4] });
      } else if (tipo === 'meteoro') {
        const yy = rnd(y0, y1);
        ents.push({ id: nId++, tipo: 'meteoro', mau: true, x: X + 160, y: yy, vx: -rnd(380, 470), vy: rnd(-40, 40), r: 22, hp: 2, aviso: 0.9 });
      } else if (tipo === 'gelo') {
        ents.push({ id: nId++, tipo: 'gelo', mau: true, x: X, y: y, vx: -rnd(70, 130), vy: 0, r: 22, hp: 1, rot: Math.random() * TAU, vr: rnd(-2, 2) });
      } else if (tipo === 'lixo') {
        ents.push({ id: nId++, tipo: 'lixo', mau: true, x: X, y: y, vx: -rnd(60, 130), vy: rnd(-20, 20), r: 24, hp: 2, rot: Math.random() * TAU, vr: rnd(-1.2, 1.2), qual: nId % 4 });
      }
    }
    spawnT.estrela -= dt;
    if (spawnT.estrela <= 0) {
      spawnT.estrela = rnd(1.8, 2.8);
      const y = rnd(y0, y1);
      for (let k = 0; k < 3; k++) ents.push({ id: nId++, tipo: 'estrela', x: X + k * 46, y: y + Math.sin(k) * 20, vx: -DIF.VEL * 0.5, vy: 0, r: 16 });
    }
  }

  function mexeCoisas(dt) {
    for (const e of ents) {
      e.t = (e.t || 0) + dt;
      if (e.tipo === 'meteoro' && e.aviso > 0) { e.aviso -= dt; continue; }
      if (e.tipo === 'robo') {
        if (e.estado === 'amigo') { e.x += -60 * dt; e.y -= 90 * dt; }
        else {
          e.x += e.vx * dt;
          e.y = e.y0 + Math.sin(e.t * 1.8 + e.fase) * 60;
          e.cd -= dt;
          if (e.cd <= 0 && e.x < vw() - 40 && e.x > p.x + 160) {
            e.cd = rnd(2.4, 3.6);
            const a = Math.atan2(p.y - e.y, p.x - e.x);
            ents.push({ id: nId++, tipo: 'bolha', mau: true, x: e.x - 20, y: e.y, vx: Math.cos(a) * DIF.BOLHA_V, vy: Math.sin(a) * DIF.BOLHA_V, r: 13, hp: 1 });
          }
        }
      } else {
        e.x += (e.vx || 0) * dt; e.y += (e.vy || 0) * dt;
        if (e.rot !== undefined) e.rot += (e.vr || 0) * dt;
        if (e.tipo === 'estrela' || e.tipo === 'cadente') {
          const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
          if (d < 130) { e.x += dx / d * 300 * dt; e.y += dy / d * 300 * dt; }   // as estrelas vêm ter connosco
        }
        // as pedras não saem pelo céu nem pelo chão: fazem ricochete
        if (e.tipo === 'rocha' || e.tipo === 'lixo') {
          if (e.y < topoY() + e.r && e.vy < 0) e.vy = -e.vy;
          if (e.y > fundoY() - e.r && e.vy > 0) e.vy = -e.vy;
        }
      }
    }
    ents = ents.filter(function (e) { return !e.morto && e.x > -120 && e.y > -160 && e.y < vh() + 160 && (e.t < 0.1 || e.x < vw() + 400); });
  }

  function acerta(e, dano) {
    if (e === chefe) { acertaChefe(dano); return; }
    if (!e.mau) return;
    e.hp -= dano;
    e.pisca = 0.15;
    sfx('pop');
    brilhos(e.x, e.y, 4, '#fff3b0', 160);
    if (e.hp > 0) { if (e.tipo === 'rocha') e.vx -= 10; return; }
    e.mau = false;
    if (e.tipo === 'rocha') {
      stats.pedras++;
      e.morto = true;
      brilhos(e.x, e.y, e.grande ? 18 : 10, '#ffd6a5', 300);
      brilhos(e.x, e.y, 6, '#ffffff', 220);
      sfx('melt');
      carga = Math.min(DIF.LATIDO, carga + 0.34);
      if (e.grande) {
        for (const s of [-1, 1]) ents.push({ id: nId++, tipo: 'rocha', mau: true, x: e.x, y: e.y + s * 20, vx: e.vx - 30, vy: s * 90, r: 20, hp: 1, rot: 0, vr: rnd(-2, 2), forma: Math.random() });
      }
      if (Math.random() < 0.4 || e.grande) ents.push({ id: nId++, tipo: 'estrela', x: e.x, y: e.y, vx: -DIF.VEL * 0.4, vy: 0, r: 16 });
    } else if (e.tipo === 'robo') {
      e.estado = 'amigo'; stats.amigos++;
      e.fala = AMIGO_FALA[e.id % AMIGO_FALA.length];
      sfx('giggle'); brilhos(e.x, e.y, 12, '#ff8fab', 220);
      estrelas(1); texto('+1 ⭐', e.x, e.y - 40);
      carga = Math.min(DIF.LATIDO, carga + 1);
      diz(e.fala);
    } else if (e.tipo === 'meteoro') {
      // o meteoro fica uma estrela cadente que se apanha
      e.tipo = 'cadente'; e.vx = -DIF.VEL * 0.5; e.vy = 0; e.r = 22;
      sfx('magia'); brilhos(e.x, e.y, 14, '#ffd60a', 260);
      carga = Math.min(DIF.LATIDO, carga + 1);
    } else if (e.tipo === 'lixo') {
      e.morto = true; sfx('poof');
      brilhos(e.x, e.y, 14, '#9ef01a', 240);
      for (let k = 0; k < 2; k++) ents.push({ id: nId++, tipo: 'estrela', x: e.x + k * 30, y: e.y - 10 + k * 20, vx: -DIF.VEL * 0.4, vy: 0, r: 16 });
      carga = Math.min(DIF.LATIDO, carga + 1);
    } else if (e.tipo === 'gelo') {
      e.morto = true; sfx('melt');
      brilhos(e.x, e.y, 14, '#bde0fe', 240);
      if (Math.random() < 0.45) ents.push({ id: nId++, tipo: 'estrela', x: e.x, y: e.y, vx: -DIF.VEL * 0.4, vy: 0, r: 16 });
      carga = Math.min(DIF.LATIDO, carga + 0.34);
    } else if (e.tipo === 'bolha') {
      e.morto = true; sfx('pop'); brilhos(e.x, e.y, 6, '#c77dff', 140);
    }
  }

  /* ---------- o robô chefe de cada sítio, que tem a peça ---------- */
  function chegaChefe() {
    fase = 'chefe'; faseT = 0;
    const hp = DIF.CHEFE_HP + zona * DIF.CHEFE_MAIS + (ronda - 1) * 3;
    chefe = { x: vw() + 140, y: (topoY() + fundoY()) / 2, alvoX: vw() - 150, r: 52, hp: hp, hpMax: hp, estado: 'mau', cd: 2, t: 0, pisca: 0, cor: Z().chefe };
    diz('O Robô Rabugento tem ' + PECAS[zona].nome + '! Atira-lhe ossinhos!', true);
    sfx('bicho');
  }

  function mexeChefe(dt) {
    const c = chefe;
    c.t += dt; c.pisca = Math.max(0, c.pisca - dt);
    if (c.estado === 'mau') {
      c.x += (c.alvoX - c.x) * Math.min(1, dt * 1.5);
      const ya = clamp(p.y + Math.sin(c.t * 0.9) * 120, topoY() + 70, fundoY() - 70);
      c.y += (ya - c.y) * Math.min(1, dt * 0.9);
      c.cd -= dt;
      if (c.cd <= 0 && c.x < vw() - 60) {
        c.cd = DIF.CHEFE_BOLHA * rnd(0.85, 1.2);
        for (const da of zona >= 2 ? [-0.22, 0.22] : [0]) {
          const a = Math.atan2(p.y - c.y, p.x - c.x) + da;
          ents.push({ id: nId++, tipo: 'bolha', mau: true, x: c.x - 40, y: c.y, vx: Math.cos(a) * DIF.BOLHA_V, vy: Math.sin(a) * DIF.BOLHA_V, r: 14, hp: 1 });
        }
        sfx('canhao');
      }
      if (faseT > DIF.CHEFE_T) {
        // ficou com sono e foi-se embora com a peça: a Laika fica na estação e procura outra vez
        c.estado = 'boceja'; c.t = 0;
        diz('Ele ficou com sono e foi-se embora com ' + PECAS[zona].nome + '!', true);
      }
    } else if (c.estado === 'boceja') {
      c.x += 160 * dt; c.y -= 30 * dt;
      if (c.x > vw() + 200) { chefe = null; vaiEstacao('peca'); }
    } else if (c.estado === 'amigo') {
      c.x += 70 * dt; c.y -= 40 * dt;
      if (c.x > vw() + 200) chefe = null;
    }
  }

  function acertaChefe(dano) {
    const c = chefe;
    if (c.estado !== 'mau') return;
    c.hp -= dano; c.pisca = 0.12;
    sfx('pop'); brilhos(c.x - 30, c.y, 4, '#fff3b0', 160);
    if (c.hp > 0) return;
    c.estado = 'amigo'; c.t = 0;
    stats.amigos++;
    sfx('tada'); brilhos(c.x, c.y, 30, '#ff8fab', 320); brilhos(c.x, c.y, 16, '#ffd60a', 260);
    estrelas(3); texto('+3 ⭐', c.x, c.y - 70);
    diz('Obrigado, Laika! Toma ' + PECAS[zona].nome + '!', true);
    // a peça vem pelo ar devagarinho: é preciso ir buscá-la
    peca = { x: c.x - 40, y: c.y, vx: -150, vy: rnd(-60, 60), t: 0, i: zona };
    for (const e of ents) if (e.tipo === 'bolha') { e.morto = true; brilhos(e.x, e.y, 5, '#c77dff', 120); }
  }

  function mexePeca(dt) {
    const k = peca;
    k.t += dt;
    const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy);
    if (d < DIF.PECA_IMAN) { k.x += dx / d * 340 * dt; k.y += dy / d * 340 * dt; }
    else {
      k.x += k.vx * dt; k.y += k.vy * dt + Math.sin(k.t * 3) * 20 * dt;
      if (k.y < topoY() + 30 || k.y > fundoY() - 30) k.vy = -k.vy;
    }
    if (d < 46) {
      pecas[k.i] = true; peca = null;
      fase = 'apanhou'; faseT = 0;
      sfx('suit'); brilhos(p.x, p.y, 30, '#ffd60a', 320);
      estrelas(5); texto('+5 ⭐', p.x, p.y - 60);
      const falta = pecas.filter(function (v) { return !v; }).length;
      diz(falta ? 'Encontrámos ' + PECAS[k.i].nome + '! Faltam ' + falta + '!' : 'Temos tudo! Vamos para casa!', true);
      for (const e of ents) if (e.mau) { e.mau = false; e.morto = true; brilhos(e.x, e.y, 6, '#ffffff', 140); }
      return;
    }
    if (k.x < -60) { peca = null; vaiEstacao('peca'); }
  }

  /* ---------- o super latido ---------- */
  function mexeLatidos(dt) {
    for (const l of latidos) {
      l.t += dt; l.r += 900 * dt;
      for (const e of ents) {
        if (!e.mau) continue;
        if (Math.hypot(e.x - l.x, e.y - l.y) < l.r) acerta(e, 99);
      }
      if (chefe && chefe.estado === 'mau' && !l.chefe && Math.hypot(chefe.x - l.x, chefe.y - l.y) < l.r) { l.chefe = true; acertaChefe(6); }
    }
    latidos = latidos.filter(function (l) { return l.t < 1.1; });
  }

  /* ---------- toques na nave ---------- */
  function toques() {
    for (const e of ents) {
      if (e.morto) continue;
      if (e.tipo === 'meteoro' && e.aviso > 0) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (e.tipo === 'estrela' || e.tipo === 'cadente') {
        if (d < e.r + 44) {
          e.morto = true; sfx('star');
          const n = e.tipo === 'cadente' ? 2 : 1;
          estrelas(n); brilhos(e.x, e.y, 6, '#ffd60a', 140);
          if (n > 1) texto('+2 ⭐', e.x, e.y - 30);
        }
        continue;
      }
      if (!e.mau || p.inv > 0) continue;
      if (d < e.r + 36) bateu(e);
    }
    if (chefe && chefe.estado === 'mau' && p.inv <= 0 && Math.hypot(chefe.x - p.x, chefe.y - p.y) < chefe.r + 36) bateu(null);
  }

  function bateu(e) {
    p.escudos--; p.inv = DIF.INVUL; stats.toques++;
    abana(0.5); sfx('boing');
    brilhos(p.x, p.y, 12, '#90e0ef', 220);
    if (e) {
      if (e.tipo === 'bolha') { e.morto = true; }
      else { e.vx = Math.abs(e.vx || 100) + 120; e.vy = (e.y < p.y ? -1 : 1) * 160; }
    }
    p.vy = (e && e.y > p.y ? -1 : 1) * 260;
    if (p.escudos <= 0) vaiEstacao('escudos');
    else diz(p.escudos === 1 ? 'Cuidado, Laika! Só falta uma bolha!' : 'Ui! Lá se foi uma bolha!');
  }

  /* ---------- a ESTAÇÃO AMIGA: "se não, ficávamos lá" ---------- */
  function vaiEstacao(porque) {
    motivo = porque; fase = 'estacao'; faseT = 0; stats.estacoes++;
    if (porque === 'peca') stats.repeticoes++;
    classe('lk-estacao', true);
    sfx('door');
    if (porque === 'peca') diz('Ainda falta ' + PECAS[zona].nome + '. Ficamos na estação a comer um biscoito e depois procuramos outra vez!', true);
    else diz('A Laika vai descansar um bocadinho na estação. As bolhas voltam!', true);
  }
  function atualizaEstacao(dt) {
    const I = G.input || {};
    if (faseT > DIF.ESTACAO || (faseT > 2.2 && I.tap) || (piloto && faseT > 1.5)) {
      classe('lk-estacao', false);
      if (motivo === 'peca') comecaZona(zona);
      else {
        // continua no mesmo sítio, com as bolhas cheias e o caminho livre à frente
        fase = (chefe || peca) ? 'chefe' : 'voa'; faseT = 0;   // com o chefe, o relógio do sono recomeça
        p.escudos = DIF.ESCUDOS; p.inv = 2.2;
        for (const e of ents) if (e.mau && e.x < p.x + 420) { e.morto = true; brilhos(e.x, e.y, 5, '#ffffff', 120); }
        sfx('heart');
      }
    }
  }

  /* ---------- A CASA ---------- */
  function comecaCasa() {
    fase = 'casa'; faseT = 0;
    ents = []; tiros = []; latidos = []; chefe = null;
    classe('lk-casa', true); classe('lk-latido-espera', false);
    diz('A nave está arranjada! A Laika vai para casa!', true);
    sfx('whee');
  }
  let casaDito = 0;
  function atualizaCasa(dt) {
    if (faseT > 6 && casaDito < 1) { casaDito = 1; sfx('tada'); diz('Bem-vinda a casa, Laika! Que saudades!', true); estrelas(20); }
    if (faseT > 9 && casaDito < 2) { casaDito = 2; diz('Ela tem a taça com um osso, e há festa!', true); }
    if (Math.random() < 0.5 && faseT > 6) parts.push({ x: rnd(0, vw()), y: -10, vx: rnd(-30, 30), vy: rnd(120, 220), t: 0, life: 4, cor: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][Math.floor(Math.random() * 5)], r: rnd(4, 7), conf: true, rot: Math.random() * TAU });
    const I = G.input || {};
    if (faseT > 12 && (I.tap || (I.just && I.just.fire) || (piloto && faseT > 14))) {
      casaDito = 0; ronda++;
      classe('lk-casa', false);
      comecaJogo();
      diz('Outra viagem! Agora é um bocadinho mais difícil!', true);
    }
  }

  /* ---------- o piloto automático (para testar) ---------- */
  function pilotoAutomatico() {
    let alvoY = p.y;
    if (peca) alvoY = peca.y;
    else if (chefe && chefe.estado === 'mau') alvoY = chefe.y;
    else {
      let melhor = null, md = 1e9;
      for (const e of ents) {
        if (e.x < p.x + 40 || e.x > p.x + 600) continue;
        const d = e.x - p.x + Math.abs(e.y - p.y) * 0.5;
        if ((e.mau || e.tipo === 'estrela' || e.tipo === 'cadente') && d < md) { md = d; melhor = e; }
      }
      if (melhor) alvoY = melhor.y;
    }
    // desviar do que está mesmo a chegar
    for (const e of ents) {
      if (!e.mau || (e.tipo === 'meteoro' && e.aviso > 0.3)) continue;
      const dx = e.x - p.x;
      const vx = (e.vx || -100) - 0;
      if (dx < -20 || dx > 200 + Math.max(0, -vx * 0.4)) continue;
      if (Math.abs(e.y - p.y) < e.r + 40) { alvoY = p.y + (e.y > p.y ? -140 : 140); break; }
    }
    return clamp((alvoY - p.y) / 50, -1, 1);
  }

  /* =====================================================================
     DESENHO
     ===================================================================== */
  // cabeça da Laika (olha para a direita); hx,hy = centro da cabeça
  function cabeca(c, hx, hy, s, t, o) {
    o = o || {};
    const cor = '#fbf3e4', mancha = '#8a5a34';
    c.save(); c.translate(hx, hy); c.scale(s, s);
    el(c, 0, 0, 17, 15, cor);
    el(c, 16, 5, 11, 8, cor);
    el(c, -2, -2, 10, 11, mancha);
    poli(c, [-12, -8, -4, -30, 2, -10], mancha);
    poli(c, [2, -10, 10, -28, 12, -8], mancha);
    circ(c, 1, -3, 3, '#1b1b1b'); circ(c, 2, -4, 1, '#ffffff');
    circ(c, 26, 2, 3.5, '#1b1b1b');
    c.strokeStyle = '#5a3a22'; c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath(); c.arc(18, 8, 5, 0.2, Math.PI - 0.6); c.stroke();
    if (o.lingua) el(c, 18, 14, 3, 4 + Math.sin(t * 10) * 1, '#ff7a8a');
    c.restore();
  }
  function el(c, x, y, rx, ry, cor) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = cor; c.fill(); }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function poli(c, pts, cor) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = cor; c.fill(); }

  // a cadela inteira (para a estação e para a casa)
  function cadela(c, x, y, s, t, o) {
    o = o || {};
    const cor = '#fbf3e4', mancha = '#8a5a34';
    c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
    const ab = Math.sin(t * (o.feliz ? 14 : 6)) * (o.feliz ? 0.6 : 0.3);
    c.save(); c.translate(-36, o.sentada ? -18 : -38); c.rotate(-0.9 + ab);
    c.strokeStyle = cor; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -22, 8, -26); c.stroke();
    c.restore();
    c.fillStyle = cor;
    if (o.sentada) {
      el(c, -18, -16, 22, 18, cor);
      c.fillRect(8, -30, 8, 30); c.fillRect(20, -30, 8, 30);
    } else {
      const pp = o.anda ? Math.sin(t * 12) * 5 : 0;
      c.fillRect(-30 + pp, -26, 8, 26); c.fillRect(-18 - pp, -26, 8, 26);
      c.fillRect(14 - pp, -26, 8, 26); c.fillRect(26 + pp, -26, 8, 26);
    }
    el(c, o.sentada ? -4 : 0, o.sentada ? -34 : -38, o.sentada ? 26 : 40, 18, cor);
    if (o.arnes) {
      c.save(); c.beginPath(); c.ellipse(o.sentada ? -4 : 0, o.sentada ? -34 : -38, o.sentada ? 26 : 40, 18, 0, 0, TAU); c.clip();
      c.fillStyle = o.arnes; c.fillRect(-14, -60, 30, 44);
      c.restore();
    }
    el(c, -12, o.sentada ? -42 : -46, 12, 8, mancha);
    c.restore();
    const hx = o.sentada ? 22 : 36, hy = o.sentada ? -62 : -58;
    if ((o.dir || 1) > 0) cabeca(c, x + hx * s, y + hy * s, s, t, o);
    else { c.save(); c.translate(x, 0); c.scale(-1, 1); cabeca(c, hx * s, y + hy * s, s, t, o); c.restore(); }
    if (o.capacete) {
      const cx = x + (hx + 4) * s * (o.dir || 1), cy = y + (hy - 2) * s;
      c.beginPath(); c.arc(cx, cy, 32 * s, 0, TAU);
      c.fillStyle = 'rgba(190,230,255,.25)'; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3 * s; c.stroke();
    }
  }

  // a nave da Laika (vista de lado, para a direita)
  function nave(c, x, y, s, t, o) {
    o = o || {};
    c.save(); c.translate(x, y); c.rotate(o.inclina || 0); c.scale(s, s);
    // chama
    if (!o.semFogo) {
      const f = 1 + Math.sin(t * 40) * 0.15;
      c.beginPath(); c.moveTo(-50, -12); c.quadraticCurveTo(-50 - 46 * f, 0, -50, 12); c.closePath();
      c.fillStyle = '#ff9f1c'; c.fill();
      c.beginPath(); c.moveTo(-50, -7); c.quadraticCurveTo(-50 - 26 * f, 0, -50, 7); c.closePath();
      c.fillStyle = '#ffe66d'; c.fill();
    }
    // asas
    poli(c, [-30, -18, -52, -42, -12, -20], '#e63946');
    poli(c, [-30, 18, -52, 42, -12, 20], '#e63946');
    // corpo
    c.beginPath(); c.moveTo(-50, -22); c.lineTo(20, -24); c.quadraticCurveTo(70, -14, 74, 0); c.quadraticCurveTo(70, 14, 20, 24); c.lineTo(-50, 22); c.closePath();
    c.fillStyle = '#f8f9fa'; c.fill();
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#e63946'; c.fillRect(-50, -6, 70, 5);
    // as peças que já voltaram para a nave
    const P = o.pecas || [];
    if (P[0]) { c.strokeStyle = '#6c757d'; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -24); c.lineTo(-26, -44); c.stroke(); circ(c, -26, -46, 5, '#ffd60a'); }
    if (P[1]) { c.fillStyle = '#80ed99'; c.fillRect(-44, 4, 16, 10); }
    if (P[2]) circ(c, -10, 12, 6, '#4cc9f0');
    // janela com a Laika
    c.beginPath(); c.arc(30, -2, 22, 0, TAU); c.fillStyle = '#bde0fe'; c.fill();
    c.save(); c.beginPath(); c.arc(30, -2, 21, 0, TAU); c.clip();
    if (!o.vazia) cabeca(c, 24, 6, 0.75, t, { lingua: o.feliz });
    c.restore();
    c.beginPath(); c.arc(30, -2, 22, 0, TAU); c.strokeStyle = '#457b9d'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(24, -9, 10, Math.PI * 1.1, Math.PI * 1.5); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.stroke();
    c.restore();
    // as bolhas de escudo à volta
    if (o.escudo) {
      c.save(); c.globalAlpha = 0.18 + 0.08 * Math.sin(t * 4);
      c.beginPath(); c.arc(x + 8 * s, y, 70 * s, 0, TAU); c.fillStyle = '#90e0ef'; c.fill();
      c.globalAlpha = 0.5; c.strokeStyle = '#caf0f8'; c.lineWidth = 2; c.stroke();
      c.restore();
    }
  }

  function rocha(c, e) {
    c.save(); c.translate(e.x, e.y); c.rotate(e.rot);
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU, rr = e.r * (0.82 + 0.22 * Math.sin(i * 2.3 + e.forma * 9));
      if (i) c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath();
    c.fillStyle = e.pisca > 0 ? '#ffffff' : (Z().id === 'lua' ? '#adb5bd' : '#9c6644'); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke();
    circ(c, -e.r * 0.3, -e.r * 0.2, e.r * 0.18, 'rgba(0,0,0,.18)');
    circ(c, e.r * 0.25, e.r * 0.3, e.r * 0.12, 'rgba(0,0,0,.18)');
    c.restore();
  }

  function robo(c, x, y, r, cor, amigo, t, pisca) {
    c.save(); c.translate(x, y);
    const k = r / 26;
    c.scale(k, k);
    // hélice / antena
    c.strokeStyle = '#495057'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -36); c.stroke();
    circ(c, 0, -38, 5, amigo ? '#ff8fab' : '#ffd60a');
    // corpo
    c.beginPath(); c.roundRect ? c.roundRect(-24, -24, 48, 44, 12) : c.rect(-24, -24, 48, 44);
    c.fillStyle = pisca ? '#ffffff' : cor; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.stroke();
    // cara (ecrã)
    c.fillStyle = '#1b263b'; c.fillRect(-17, -16, 34, 22);
    circ(c, -8, -6, 4, '#90e0ef'); circ(c, 8, -6, 4, '#90e0ef');
    c.strokeStyle = '#90e0ef'; c.lineWidth = 2.5; c.lineCap = 'round';
    if (amigo) { c.beginPath(); c.arc(0, -1, 6, 0.2, Math.PI - 0.2); c.stroke(); }
    else {
      // sobrancelhas rabugentas e boca torta
      c.beginPath(); c.moveTo(-13, -14); c.lineTo(-4, -11); c.moveTo(13, -14); c.lineTo(4, -11); c.stroke();
      c.beginPath(); c.moveTo(-6, 3); c.lineTo(6, 1); c.stroke();
    }
    // jato e bracinhos
    poli(c, [-10, 20, 10, 20, 0, 30 + Math.sin(t * 30) * 4], '#ff9f1c');
    c.strokeStyle = '#495057'; c.lineWidth = 4;
    const ac = amigo ? Math.sin(t * 10) * 0.6 : 0;
    c.beginPath(); c.moveTo(-24, 0); c.lineTo(-34, amigo ? -14 + ac * 10 : 8); c.stroke();
    c.beginPath(); c.moveTo(24, 0); c.lineTo(34, 8); c.stroke();
    c.restore();
  }

  function lixo(c, e) {
    c.save(); c.translate(e.x, e.y); c.rotate(e.rot);
    const pc = e.pisca > 0;
    if (e.qual === 0) {         // satélite velho
      c.fillStyle = pc ? '#fff' : '#adb5bd'; c.fillRect(-10, -10, 20, 20);
      c.fillStyle = pc ? '#fff' : '#3a86ff'; c.fillRect(-30, -6, 18, 12); c.fillRect(12, -6, 18, 12);
    } else if (e.qual === 1) {  // uma meia perdida
      c.fillStyle = pc ? '#fff' : '#ff006e';
      c.beginPath(); c.moveTo(-8, -22); c.lineTo(8, -22); c.lineTo(8, 6); c.lineTo(18, 14); c.lineTo(10, 22); c.lineTo(-8, 12); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-8, -22, 16, 6);
    } else if (e.qual === 2) {  // chave inglesa
      c.strokeStyle = pc ? '#fff' : '#8d99ae'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-18, 14); c.lineTo(14, -14); c.stroke();
      c.beginPath(); c.arc(16, -16, 8, 0.6, TAU - 0.6); c.stroke();
    } else {                    // lata
      c.fillStyle = pc ? '#fff' : '#e9c46a'; c.fillRect(-12, -16, 24, 32);
      c.fillStyle = '#e76f51'; c.fillRect(-12, -6, 24, 10);
    }
    c.restore();
  }

  function fundo(c, t) {
    const W = vw(), H = vh(), d = Z();
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, d.ceu[0]); g.addColorStop(1, d.ceu[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const s of fundoE) {
      c.globalAlpha = 0.35 + 0.65 * s.z * (0.7 + 0.3 * Math.sin(t * 2 + s.b));
      circ(c, s.x * W, s.y * H, 0.6 + s.z * 1.6, '#ffffff');
    }
    c.globalAlpha = 1;
    const prog = (dist || 0) / DIF.LEN;
    if (d.id === 'asteroides') {
      circ(c, W * 0.85 - prog * 120, H * 0.25, 44, '#f4a261'); circ(c, W * 0.85 - prog * 120 - 12, H * 0.25 - 10, 10, 'rgba(0,0,0,.15)');
    } else if (d.id === 'lua') {
      c.fillStyle = '#ced4da'; c.fillRect(0, fundoY(), W, H - fundoY());
      const off = (tempo * DIF.VEL) % 260;
      for (let x = -off; x < W + 260; x += 260) { el(c, x + 80, fundoY() + 24, 50, 10, '#adb5bd'); el(c, x + 200, fundoY() + 44, 30, 7, '#adb5bd'); }
      c.save(); c.globalAlpha = 0.9;
      circ(c, W * 0.8, H * 0.22, 40, '#3a86ff'); el(c, W * 0.8 - 8, H * 0.22 - 6, 16, 10, '#38b000');
      c.restore();
    } else if (d.id === 'aneis') {
      const px = W * 0.72 - prog * 200, py = H * 0.32;
      c.save(); c.strokeStyle = 'rgba(255,214,165,.6)'; c.lineWidth = 12;
      c.beginPath(); c.ellipse(px, py, 190, 46, -0.25, Math.PI, TAU); c.stroke();
      circ(c, px, py, 110, '#c77dff');
      el(c, px - 20, py - 30, 70, 14, 'rgba(255,255,255,.15)');
      c.beginPath(); c.ellipse(px, py, 190, 46, -0.25, 0, Math.PI); c.stroke();
      c.restore();
    } else if (d.id === 'cometa') {
      const cx = W * 0.85 - prog * 260, cy = H * 0.2;
      const gg = c.createLinearGradient(cx, cy, cx + 420, cy - 90);
      gg.addColorStop(0, 'rgba(173,232,244,.7)'); gg.addColorStop(1, 'rgba(173,232,244,0)');
      c.fillStyle = gg; c.beginPath(); c.moveTo(cx, cy - 14); c.lineTo(cx + 420, cy - 140); c.lineTo(cx + 420, cy - 20); c.lineTo(cx, cy + 14); c.fill();
      circ(c, cx, cy, 16, '#e0fbfc');
    } else if (d.id === 'terra') {
      const r = 160 + prog * 120, ex = W * 0.85 + r * 0.3, ey = H * 0.6;
      circ(c, ex, ey, r + 10, 'rgba(144,224,239,.25)');
      circ(c, ex, ey, r, '#1982c4');
      el(c, ex - r * 0.3, ey - r * 0.2, r * 0.35, r * 0.25, '#38b000');
      el(c, ex + r * 0.2, ey + r * 0.35, r * 0.25, r * 0.15, '#38b000');
      el(c, ex - r * 0.1, ey - r * 0.6, r * 0.4, r * 0.08, 'rgba(255,255,255,.7)');
    }
  }

  S.draw = function (c, t) {
    if (!p) return;
    const k = vscale();
    c.save(); c.scale(k, k);
    if (fase === 'casa') { desenhaCasa(c, t); c.restore(); hud(c, t); return; }
    fundo(c, t);

    if (fase === 'viagem') {
      // salto entre sítios: as estrelas esticam-se
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2;
      for (const s of fundoE) { const L = 40 + faseT * 300 * s.z; c.beginPath(); c.moveTo(s.x * vw(), s.y * vh()); c.lineTo(s.x * vw() - L, s.y * vh()); c.stroke(); }
    }

    for (const e of ents) {
      if (e.tipo === 'rocha') rocha(c, e);
      else if (e.tipo === 'robo') {
        robo(c, e.x, e.y, e.r, e.cor, e.estado === 'amigo', e.t || 0, e.pisca > 0);
        if (e.estado === 'amigo' && e.x < vw() - 40) G.gfx.label(c, e.fala, e.x, e.y - 50, 18, '#ffffff', 'center', '#1b263b');
      } else if (e.tipo === 'meteoro') {
        if (e.aviso > 0) {
          if (Math.sin(e.aviso * 30) > 0) G.gfx.label(c, '!', vw() - 30, e.y, 44, '#ff595e', 'center', '#ffffff');
        } else {
          const gg = c.createLinearGradient(e.x, e.y, e.x + 90, e.y);
          gg.addColorStop(0, 'rgba(255,159,28,.9)'); gg.addColorStop(1, 'rgba(255,159,28,0)');
          c.fillStyle = gg; c.beginPath(); c.moveTo(e.x, e.y - 16); c.lineTo(e.x + 90, e.y); c.lineTo(e.x, e.y + 16); c.fill();
          circ(c, e.x, e.y, e.r, e.pisca > 0 ? '#ffffff' : '#e85d04');
          circ(c, e.x - 5, e.y - 5, e.r * 0.45, '#ffba08');
        }
      } else if (e.tipo === 'gelo') {
        c.save(); c.translate(e.x, e.y); c.rotate(e.rot);
        poli(c, [0, -e.r, e.r * 0.8, 0, 0, e.r, -e.r * 0.8, 0], e.pisca > 0 ? '#ffffff' : '#a2d2ff');
        poli(c, [0, -e.r, e.r * 0.3, 0, 0, e.r * 0.4], 'rgba(255,255,255,.6)');
        c.restore();
      } else if (e.tipo === 'lixo') lixo(c, e);
      else if (e.tipo === 'bolha') {
        circ(c, e.x, e.y, e.r, 'rgba(199,125,255,.75)');
        circ(c, e.x - 4, e.y - 4, e.r * 0.35, 'rgba(255,255,255,.8)');
      } else if (e.tipo === 'estrela') {
        G.gfx.star(c, e.x, e.y + Math.sin(t * 4 + e.id) * 4, e.r, '#ffd60a', t * 1.5 + e.id);
      } else if (e.tipo === 'cadente') {
        c.strokeStyle = 'rgba(255,214,10,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + 60, e.y - 10); c.stroke();
        G.gfx.star(c, e.x, e.y, e.r, '#ffe066', t * 3);
      }
      if (e.pisca > 0) e.pisca -= 1 / 60;
    }

    if (chefe) {
      const ch = chefe;
      robo(c, ch.x, ch.y, ch.r, ch.cor, ch.estado === 'amigo', ch.t, ch.pisca > 0);
      if (ch.estado === 'boceja') G.gfx.label(c, 'Zzz', ch.x + 30, ch.y - 80, 30, '#ffffff', 'center', '#1b263b');
      // o saco com a peça
      if (ch.estado !== 'amigo') {
        el(c, ch.x + 40, ch.y + 36, 24, 20, '#d4a373');
        c.font = '26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(PECAS[zona].ic, ch.x + 40, ch.y + 38);
      }
      if (ch.estado === 'mau') {
        // barra de "boa disposição": enche com os ossinhos (sem números)
        const w = 120, f = 1 - ch.hp / ch.hpMax;
        c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(ch.x - w / 2, ch.y - ch.r - 46, w, 14);
        c.fillStyle = '#ff8fab'; c.fillRect(ch.x - w / 2, ch.y - ch.r - 46, w * f, 14);
        G.gfx.heart(c, ch.x + w / 2 + 14, ch.y - ch.r - 39, 22, '#ff4d6d');
        // relógio do sono: a lua vai-se enchendo
        const s = clamp(faseT / DIF.CHEFE_T, 0, 1);
        if (s > 0.6) G.gfx.label(c, 'z', ch.x - w / 2 - 16, ch.y - ch.r - 40 - Math.sin(t * 3) * 4, 20 + s * 10, '#caf0f8', 'center', '#1b263b');
      }
    }

    if (peca) {
      const bx = peca.x, by = peca.y;
      c.save(); c.globalAlpha = 0.4 + 0.2 * Math.sin(t * 6);
      circ(c, bx, by, 38, '#ffd60a'); c.restore();
      c.font = '44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(PECAS[peca.i].ic, bx, by + 2);
      // seta a mostrar onde está
      G.gfx.label(c, '⬇', bx, by - 58 + Math.sin(t * 6) * 5, 30, '#ffd60a', 'center', '#1b263b');
    }

    for (const s of tiros) desenhaOsso(c, s.x, s.y, 0.9, '#fff3b0');

    const pisca = p.inv > 0 && Math.sin(tempo * 30) > 0 && fase !== 'apanhou';
    let nx = p.x, ny = p.y + Math.sin(tempo * 3) * 3;
    if (fase === 'viagem') nx = p.x + faseT * faseT * 300;
    if (!pisca) nave(c, nx, ny, NAVE, t, { inclina: p.inclina, pecas: pecas, escudo: p.escudos > 0 && fase !== 'viagem', feliz: fase === 'apanhou' });

    for (const l of latidos) {
      c.save(); c.globalAlpha = Math.max(0, 1 - l.t);
      c.strokeStyle = '#ffd60a'; c.lineWidth = 10;
      c.beginPath(); c.arc(l.x, l.y, l.r, 0, TAU); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 4;
      c.beginPath(); c.arc(l.x, l.y, l.r * 0.85, 0, TAU); c.stroke();
      c.restore();
      if (l.t < 0.6) G.gfx.label(c, 'AU-AU!', l.x + 40, l.y - 60, 34, '#ffd60a', 'center', '#1b263b');
    }

    desenhaParts(c);
    for (const tx of textos) {
      c.save(); c.globalAlpha = Math.max(0, 1 - tx.age / tx.life);
      G.gfx.label(c, tx.t, tx.x, tx.y, 24, tx.cor, 'center', '#1b263b');
      c.restore();
    }

    if (fase === 'estacao') desenhaEstacao(c, t);
    c.restore();
    hud(c, t);
  };

  function desenhaOsso(c, x, y, s, cor) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.shadowColor = '#ffd60a'; c.shadowBlur = 10;
    c.fillStyle = cor; c.fillRect(-12, -3, 24, 6);
    circ(c, -12, -4, 5, cor); circ(c, -12, 4, 5, cor); circ(c, 12, -4, 5, cor); circ(c, 12, 4, 5, cor);
    c.restore();
  }

  function desenhaParts(c) {
    for (const q of parts) {
      const a = Math.max(0, 1 - q.t / q.life);
      c.globalAlpha = a;
      if (q.conf) { c.save(); c.translate(q.x, q.y); c.rotate(q.rot + q.t * 6); c.fillStyle = q.cor; c.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); c.restore(); }
      else if (q.estrela) G.gfx.star(c, q.x, q.y, q.r * 1.6, q.cor, q.t * 5);
      else circ(c, q.x, q.y, q.r, q.cor);
    }
    c.globalAlpha = 1;
  }

  /* ---------- a estação amiga ---------- */
  function desenhaEstacao(c, t) {
    const W = vw(), H = vh();
    const a = clamp(faseT * 2, 0, 1);
    c.save(); c.globalAlpha = a * 0.95; c.fillStyle = '#0b1026'; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalAlpha = a;
    const cx = W / 2, cy = H * 0.5;
    // painéis solares
    for (const s of [-1, 1]) {
      c.fillStyle = '#3a86ff'; c.fillRect(cx + s * 150 - 70, cy - 30, 140, 60);
      c.strokeStyle = '#caf0f8'; c.lineWidth = 2;
      for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(cx + s * 150 - 70 + i * 35, cy - 30); c.lineTo(cx + s * 150 - 70 + i * 35, cy + 30); c.stroke(); }
      c.fillStyle = '#adb5bd'; c.fillRect(cx + (s > 0 ? 60 : -80), cy - 5, 20, 10);
    }
    // a estação (redonda, com janela grande)
    circ(c, cx, cy, 100, '#e9ecef');
    c.strokeStyle = '#adb5bd'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 100, 0, TAU); c.stroke();
    circ(c, cx, cy + 6, 74, '#ffe8d6');
    // dentro: almofada e a Laika a comer um biscoito
    el(c, cx, cy + 50, 56, 16, '#e5989b');
    cadela(c, cx - 4, cy + 52, 0.82, t, { sentada: true, feliz: true, lingua: Math.sin(t * 3) > 0 });
    const bis = Math.sin(t * 4) > 0;
    circ(c, cx + 46, cy + 6 + (bis ? 0 : 4), 9, '#d4a373');
    // o amigo da estação: um robô bom a acenar
    robo(c, cx + 140, cy + 120, 24, '#80ed99', true, t, false);
    // bolhas a voltar (escudos)
    if (motivo === 'escudos') {
      for (let i = 0; i < DIF.ESCUDOS; i++) {
        const cheia = faseT > 1 + i * 0.8;
        bolhaHud(c, cx - 50 + i * 50, cy - 140, 18, cheia);
      }
    } else {
      // "ainda falta": a peça que falta, desenhada com um ponto de interrogação a piscar
      c.save(); c.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 4));
      c.beginPath(); c.arc(cx, cy - 150, 36, 0, TAU); c.fillStyle = '#1b263b'; c.fill(); c.setLineDash([6, 6]); c.strokeStyle = '#ffd60a'; c.lineWidth = 4; c.stroke(); c.setLineDash([]);
      c.font = '46px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(PECAS[zona].ic, cx, cy - 148);
      c.restore();
      G.gfx.label(c, '?', cx + 48, cy - 176, 38, '#ffd60a', 'center', '#1b263b');
    }
    // a seta a dizer "outra vez" quando já se pode tocar
    if (faseT > 2.2) G.gfx.label(c, '▶', cx, cy + 170 + Math.sin(t * 5) * 4, 44, '#80ed99', 'center', '#1b263b');
    c.restore();
  }

  /* ---------- a casa: aterrar no jardim, a família, a taça e a festa ---------- */
  function pessoa(c, x, y, s, t, o) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const abraco = o.abraco ? Math.sin(t * 6) * 0.2 : 0;
    // pernas
    c.fillStyle = o.calcas; c.fillRect(-14, -50, 12, 50); c.fillRect(2, -50, 12, 50);
    // corpo
    c.fillStyle = o.camisola; c.beginPath(); c.roundRect ? c.roundRect(-20, -112, 40, 66, 12) : c.rect(-20, -112, 40, 66); c.fill();
    // braços abertos
    c.strokeStyle = o.camisola; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-16, -100); c.lineTo(-40, -76 - abraco * 40); c.stroke();
    c.beginPath(); c.moveTo(16, -100); c.lineTo(40, -76 - abraco * 40); c.stroke();
    circ(c, -40, -76 - abraco * 40, 6, o.pele); circ(c, 40, -76 - abraco * 40, 6, o.pele);
    // cabeça
    circ(c, 0, -134, 22, o.pele);
    c.fillStyle = o.cabelo; c.beginPath(); c.arc(0, -140, 23, Math.PI, TAU); c.fill();
    if (o.trancas) { circ(c, -24, -128, 8, o.cabelo); circ(c, 24, -128, 8, o.cabelo); }
    circ(c, -8, -134, 3, '#1b1b1b'); circ(c, 8, -134, 3, '#1b1b1b');
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, -126, 8, 0.2, Math.PI - 0.2); c.stroke();
    circ(c, -14, -126, 4, 'rgba(255,120,120,.35)'); circ(c, 14, -126, 4, 'rgba(255,120,120,.35)');
    c.restore();
  }

  function desenhaCasa(c, t) {
    const W = vw(), H = vh(), T = faseT;
    if (T < 2.6) {
      // 1. a nave voa para a Terra, que fica cada vez maior
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#04102a'); g.addColorStop(1, '#0e2a5a');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (const s of fundoE) { c.globalAlpha = 0.6 * s.z; circ(c, s.x * W, s.y * H, 1 + s.z, '#fff'); }
      c.globalAlpha = 1;
      const r = 120 + T * T * 90, ex = W * 0.7, ey = H * 0.55;
      circ(c, ex, ey, r + 10, 'rgba(144,224,239,.25)');
      circ(c, ex, ey, r, '#1982c4');
      el(c, ex - r * 0.3, ey - r * 0.2, r * 0.35, r * 0.25, '#38b000');
      el(c, ex + r * 0.2, ey + r * 0.35, r * 0.25, r * 0.15, '#38b000');
      nave(c, W * 0.2 + T * W * 0.18, H * 0.5 + T * 20, 1 - T * 0.15, t, { pecas: pecas, feliz: true });
      desenhaParts(c);
      return;
    }
    // céu azul e o jardim
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5bb8ff'); g.addColorStop(1, '#d9f3ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.gfx.sun(c, W * 0.85, H * 0.15, 46, t);
    for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.3 + t * 0.01) % 1.2) * W, H * (0.12 + i * 0.07), 30 + i * 6, 0.9);
    const chao = H * 0.78;
    c.fillStyle = '#7cc36b'; c.fillRect(0, chao, W, H - chao);
    c.fillStyle = '#5fa84f'; for (let x = 0; x < W; x += 40) el(c, x + 20, chao + 4, 22, 6, '#5fa84f');
    // a casa
    const hx = W * 0.72;
    c.fillStyle = '#ffe8d6'; c.fillRect(hx - 110, chao - 170, 220, 170);
    poli(c, [hx - 130, chao - 170, hx, chao - 260, hx + 130, chao - 170], '#e63946');
    c.fillStyle = '#9c6644'; c.fillRect(hx - 24, chao - 90, 48, 90);
    c.fillStyle = '#a2d2ff'; c.fillRect(hx - 90, chao - 140, 44, 40); c.fillRect(hx + 46, chao - 140, 44, 40);
    circ(c, hx + 14, chao - 46, 4, '#ffd60a');
    // casota da Laika
    const kx = W * 0.12;
    c.fillStyle = '#d4a373'; c.fillRect(kx - 40, chao - 60, 80, 60);
    poli(c, [kx - 50, chao - 60, kx, chao - 100, kx + 50, chao - 60], '#9c6644');
    c.fillStyle = '#5c4033'; c.beginPath(); c.arc(kx, chao - 20, 20, Math.PI, TAU); c.fillRect(kx - 20, chao - 20, 40, 20); c.fill();
    // balões
    if (T > 6) for (let i = 0; i < 5; i++) {
      const bx = W * 0.4 + i * 40, by = chao - 230 - Math.sin(t * 2 + i) * 10 - i % 2 * 20;
      c.strokeStyle = '#555'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx, by + 24); c.lineTo(W * 0.48, chao - 120); c.stroke();
      el(c, bx, by, 18, 24, ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][i]);
    }

    const tChao = 5.6;
    if (T < tChao) {
      // 2. desce de paraquedas
      const f = (T - 2.6) / (tChao - 2.6);
      const nx = W * 0.42, ny = -60 + f * (chao - 40 + 60);
      c.strokeStyle = '#555'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(nx - 50, ny - 90); c.lineTo(nx, ny - 20); c.lineTo(nx + 50, ny - 90); c.stroke();
      c.beginPath(); c.arc(nx, ny - 90, 60, Math.PI, TAU); c.fillStyle = '#ff8fab'; c.fill();
      c.beginPath(); c.arc(nx, ny - 90, 60, Math.PI, Math.PI * 1.33); c.lineTo(nx, ny - 90); c.fillStyle = '#ffffff'; c.fill();
      c.save(); c.translate(nx, ny); c.rotate(-Math.PI / 2); nave(c, 0, 0, 0.8, t, { semFogo: true, pecas: pecas, feliz: true }); c.restore();
      desenhaParts(c);
      return;
    }
    // 3. aterrou: a nave fica no jardim, a Laika corre para a família
    c.save(); c.translate(W * 0.32, chao - 34); c.rotate(-Math.PI / 2); nave(c, 0, 0, 0.8, t, { semFogo: true, pecas: pecas, vazia: true }); c.restore();
    const f = clamp((T - tChao) / 1.6, 0, 1);
    const famX = W * 0.56;
    const lx = W * 0.36 + f * (famX - 40 - W * 0.36);
    // a família: o pai, o menino e a menina (abraçam quando a Laika chega)
    const abraca = f >= 1;
    pessoa(c, famX + 40, chao, 1, t, { pele: '#f1c27d', camisola: '#457b9d', calcas: '#1d3557', cabelo: '#5c4033', abraco: abraca });
    pessoa(c, famX - 10, chao, 0.72, t, { pele: '#f1c27d', camisola: '#e63946', calcas: '#264653', cabelo: '#3d2b1f', abraco: abraca });
    pessoa(c, famX + 90, chao, 0.66, t, { pele: '#e0ac69', camisola: '#ff8fab', calcas: '#6a4c93', cabelo: '#2b2d42', trancas: true, abraco: abraca });
    // a taça com o osso
    const bx = W * 0.24;
    c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(bx - 30, chao - 22); c.lineTo(bx + 30, chao - 22); c.lineTo(bx + 22, chao); c.lineTo(bx - 22, chao); c.closePath(); c.fill();
    el(c, bx, chao - 22, 30, 6, '#c1121f');
    desenhaOsso(c, bx, chao - 30, 1.1, '#fff3e0');
    cadela(c, lx, chao, 1.25, t, { anda: f < 1, feliz: true, lingua: true, sentada: abraca && Math.sin(t * 1.5) > 0.6 });
    if (abraca) {
      for (let i = 0; i < 4; i++) G.gfx.heart(c, famX - 40 + i * 40, chao - 200 - ((t * 40 + i * 30) % 80), 26, '#ff4d6d');
      G.gfx.label(c, 'LAIKA', W * 0.5, H * 0.14, 54, '#ffffff', 'center', '#e63946');
    }
    desenhaParts(c);
    if (T > 12) G.gfx.label(c, '↻', W * 0.5, H * 0.92, 50 + Math.sin(t * 5) * 4, '#ffffff', 'center', '#1982c4');
  }

  /* ---------- o HUD (só desenhos: o Isaac ainda não lê) ---------- */
  function bolhaHud(c, x, y, r, cheia) {
    c.beginPath(); c.arc(x, y, r, 0, TAU);
    c.fillStyle = cheia ? 'rgba(144,224,239,.85)' : 'rgba(255,255,255,.12)'; c.fill();
    c.strokeStyle = cheia ? '#caf0f8' : 'rgba(255,255,255,.5)'; c.lineWidth = 2.5; c.stroke();
    if (cheia) circ(c, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,.85)');
  }

  function hud(c, t) {
    const W = G.W;
    if (fase === 'casa') return;
    // bolhas de escudo e estrelas (em cima à esquerda; o 🏠 🔊 estão à direita)
    for (let i = 0; i < DIF.ESCUDOS; i++) bolhaHud(c, 30 + i * 36, 30, 14, i < p.escudos);
    G.gfx.star(c, 150, 30, 14, '#ffd60a', 0);
    G.gfx.label(c, '' + (G.state ? G.state.stars : 0), 170, 31, 22, '#ffffff', 'left', '#1b263b');
    // o super latido: 5 bolinhas que se enchem
    for (let i = 0; i < DIF.LATIDO; i++) {
      const cheia = carga >= i + 1 - 1e-6;
      circ(c, 20 + i * 18, 62, 6, cheia ? '#ffd60a' : 'rgba(255,255,255,.25)');
    }
    // as cinco peças que faltam à nave
    const n = PECAS.length, tam = estreito() ? 40 : 48, gap = estreito() ? 6 : 10;
    const tot = n * tam + (n - 1) * gap, x0 = W / 2 - tot / 2, y = estreito() ? 96 : 34;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (tam + gap) + tam / 2;
      const atual = i === zona && !pecas[i];
      c.beginPath(); c.arc(x, y, tam / 2, 0, TAU);
      c.fillStyle = pecas[i] ? 'rgba(128,237,153,.85)' : (atual ? 'rgba(255,214,10,.35)' : 'rgba(255,255,255,.12)'); c.fill();
      c.lineWidth = atual ? 4 : 2; c.strokeStyle = atual ? '#ffd60a' : 'rgba(255,255,255,.6)';
      if (atual) c.lineWidth = 3 + Math.sin(t * 6) * 1.5;
      c.stroke();
      c.save(); c.globalAlpha = pecas[i] ? 1 : 0.3;
      c.font = Math.round(tam * 0.58) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(PECAS[i].ic, x, y + 2);
      c.restore();
    }
    // o caminho até casa: cinco pontos e a Terra no fim, com a navezinha
    const py = y + tam / 2 + 14, px0 = x0, px1 = x0 + tot;
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(px0, py); c.lineTo(px1 + 14, py); c.stroke();
    circ(c, px1 + 22, py, 9, '#1982c4'); circ(c, px1 + 19, py - 2, 3.5, '#38b000');
    const f = (zona + (fase === 'voa' ? clamp(dist / DIF.LEN, 0, 1) * 0.9 : 0.95)) / n;
    const nx = px0 + f * (px1 - px0);
    c.save(); c.translate(nx, py); c.scale(0.22, 0.22); nave(c, 0, 0, 1, t, { pecas: pecas }); c.restore();
  }

  /* =====================================================================
     PARA TESTAR
     ===================================================================== */
  S.debug = function () {
    if (!p) return {};
    return {
      fase: fase, zona: Z().id, zonaI: zona, ronda: ronda, dist: Math.round(dist), y: Math.round(p.y), escudos: p.escudos,
      pecas: pecas.slice(), carga: +carga.toFixed(2), ents: ents.length, maus: hostis().length, tiros: tiros.length,
      chefe: chefe ? { hp: chefe.hp, estado: chefe.estado, t: +faseT.toFixed(1) } : null, peca: !!peca, motivo: motivo,
      stats: stats
    };
  };
  S.api = {
    autopiloto: function (on) { piloto = on === undefined ? !piloto : !!on; return piloto; },
    zona: function (i) { if (!p) S.enter(); classe('lk-estacao', false); classe('lk-casa', false); comecaZona(clamp(i | 0, 0, ZONAS.length - 1)); return Z().id; },
    chefe: function () { if (!p) S.enter(); dist = DIF.LEN; ents = []; chegaChefe(); return true; },
    ganhaChefe: function () { if (!chefe || chefe.estado !== 'mau') return false; acertaChefe(chefe.hp + 1); return true; },
    pecas: function (lista) { if (!p) S.enter(); if (lista) pecas = PECAS.map(function (_, i) { return !!lista[i]; }); return pecas.slice(); },
    estacao: function (porque) { if (!p) S.enter(); vaiEstacao(porque || 'peca'); return true; },
    casa: function () { if (!p) S.enter(); pecas = PECAS.map(function () { return true; }); comecaCasa(); return true; },
    latido: function () { carga = DIF.LATIDO; return true; },
    dif: DIF
  };

  G.scenes.laika = S;
})();
