/* O ROBÔ MEGATROCA (ditado do Isaac, 2026-12-24): "um robô que se transforma em moto, carro de
   corrida e camião, em tudo, e até em animais". Personagem nossa (turquesa e laranja).
   10 formas, e cada sítio pede a sua: água → barco ou tubarão, buraco → helicóptero, águia ou o
   salto da moto, pedras → camião ou elefante, túnel → os baixinhos, fogo → a tromba do elefante,
   portão que fecha → o carro. ⚡ é o poder de cada forma; os robôs maus ficam amigos. No fim de
   cada terra há o Sucatão, que mostra a forma de que tem medo. Ninguém se magoa. */
(function () {
  G.scenes = G.scenes || {};
  const S = {}, TAU = Math.PI * 2, GUARDA = 'isaac-megatroca';
  const K = G.kit('megatroca', { esq: 'left', dir: 'right', sobe: 'jump', poder: 'fire' }, { sobe: 0, poder: 2, prox: 5, ant: 4 });
  const circ = K.circ, caixa = K.caixa, poli = K.poli, clamp = K.clamp, lerp = K.lerp, rnd = K.rnd;
  const A = '#14b8a6', B = '#fb8500', M = '#cbd5e1', E = '#1e293b', V = '#9be7ff';

  const FORMAS = [
    { id: 'robo', ic: '🤖', nome: 'ROBÔ', v: 300, alt: 100, som: 'monta' },
    { id: 'moto', ic: '🏍️', nome: 'MOTO', v: 520, alt: 58, som: 'vroom', baixa: true, salta: true },
    { id: 'carro', ic: '🏎️', nome: 'CARRO DE CORRIDA', v: 680, alt: 44, som: 'vroom', baixa: true, rapido: true },
    { id: 'camiao', ic: '🚚', nome: 'CAMIÃO', v: 340, alt: 98, som: 'horn', forte: true },
    { id: 'heli', ic: '🚁', nome: 'HELICÓPTERO', v: 400, alt: 70, som: 'tornado', voa: true },
    { id: 'barco', ic: '🚤', nome: 'BARCO', v: 420, alt: 60, som: 'splash', agua: true, seco: 90 },
    { id: 'leao', ic: '🦁', nome: 'LEÃO', v: 460, alt: 62, som: 'roar', baixa: true },
    { id: 'elefante', ic: '🐘', nome: 'ELEFANTE', v: 280, alt: 100, som: 'horn', forte: true, tromba: true },
    { id: 'aguia', ic: '🦅', nome: 'ÁGUIA', v: 480, alt: 50, som: 'guincho', voa: true },
    { id: 'tubarao', ic: '🦈', nome: 'TUBARÃO', v: 470, alt: 46, som: 'splash', agua: true, seco: 70 }
  ];
  const IDX = {}; FORMAS.forEach(function (f, i) { IDX[f.id] = i; });
  // o que cada obstáculo pede
  const PEDE = {
    agua: { f: ['barco', 'tubarao', 'heli', 'aguia'], txt: 'É água! Transforma-te em barco ou em tubarão!' },
    buraco: { f: ['heli', 'aguia', 'moto'], txt: 'Um buraco! Voa de helicóptero ou de águia, ou salta com a moto!' },
    pedras: { f: ['camiao', 'elefante'], txt: 'Pedras! O camião e o elefante empurram tudo!' },
    tunel: { f: ['moto', 'carro', 'leao'], txt: 'O túnel é baixinho! Vai de carro, de moto ou de leão!' },
    fogo: { f: ['elefante'], txt: 'Fogo! O elefante apaga com a tromba. Carrega no raio!' },
    portao: { f: ['carro'], txt: 'O portão fecha depressa! Só o carro de corrida consegue!' }
  };
  const TERRAS = [
    { nome: 'A CIDADE', ceu: ['#4fb3ff', '#d6f1ff'], chao: '#5b6472', topo: '#8a94a6', fundo: '#8fb8d8', tipo: 'casas' },
    { nome: 'O DESERTO', ceu: ['#ff9e5e', '#ffe8b6'], chao: '#d99a4e', topo: '#f3c677', fundo: '#e0a868', tipo: 'dunas' },
    { nome: 'A SELVA', ceu: ['#48c9a9', '#e2ffd9'], chao: '#5f4a2c', topo: '#58b368', fundo: '#3c9a72', tipo: 'arvores' },
    { nome: 'O GELO', ceu: ['#7cc6fe', '#f3fbff'], chao: '#8ab6d6', topo: '#ffffff', fundo: '#bfdcf0', tipo: 'montes' },
    { nome: 'A LUA', ceu: ['#0b1030', '#3a2f7a'], chao: '#7d7f92', topo: '#c5c7d8', fundo: '#4b4a86', tipo: 'crateras' }
  ];
  const ALTO = 190;         // altura a que voam

  let p, segs, maus, itens, fimX, terra = 0, voltas = 0, chefe, fase, ft, camX, zoom, tempo, trocaT, antes, dicaT, dica, energia, pontos, tiros, pod, usadas, zPoder, oficina;

  function tem(o) { return PEDE[o].f.indexOf(FORMAS[p.f].id) >= 0; }
  function faz() {          // monta uma terra nova
    segs = []; maus = []; itens = []; tiros = [];
    let x = 500; const ordem = ['pedras', 'agua', 'tunel', 'buraco', 'portao', 'fogo'], n = 7 + Math.min(5, terra + voltas * 2), lista = [];
    while (lista.length < n) { const o = ordem.slice().sort(function () { return Math.random() - 0.5; }); if (lista.length && o[0] === lista[lista.length - 1]) o.reverse(); lista.push.apply(lista, o); }
    lista.slice(0, n).forEach(function (t, i) {
      const plano = rnd(420, 700);
      for (let k = 0; k < 4; k++) itens.push({ x: x + 60 + k * 70, y: -45 - (i % 2 ? Math.sin(k / 3 * Math.PI) * 90 : 0) });
      if (i > 0) maus.push({ x: x + plano * 0.62, casa: x + plano * 0.62, hp: i > 4 ? 2 : 1, cor: K.esc(['#e63946', '#8338ec', '#6b705c', '#c1121f']), t: rnd(0, 9), tam: i % 3 === 2 ? 1.3 : 1, tiroT: rnd(1, 3) });
      x += plano;
      const w = { agua: rnd(600, 900), buraco: rnd(380, 480), pedras: 120, tunel: rnd(420, 620), fogo: 100, portao: 90 }[t];
      const s = { t: t, x: x, w: w, feito: false, ab: 1, k: 0 };
      if (t === 'agua' || t === 'buraco') for (let k = 0; k < 6; k++) itens.push({ x: x + w * (k + 0.5) / 6, y: t === 'agua' ? -26 : -ALTO - 20 });
      if (t === 'tunel') for (let k = 0; k < 4; k++) itens.push({ x: x + w * (k + 0.5) / 4, y: -26 });
      segs.push(s); x += w;
    });
    fimX = x + 700; chefe = { x: fimX + 420, hp: 6, max: 6, pede: 0, t: 0, atira: 2, amigo: false, leva: 0 };
    novaPedida(); p = { x: 120, y: 0, vx: 0, vy: 0, dir: 1, f: 0, chao: true, roda: 0, inv: 0 };
    camX = 0; energia = 5; pod = 0; dica = null; dicaT = 0; trocaT = 0; oficina = 0; usadas = {}; usadas.robo = true;
  }
  function novaPedida() { const l = [0, 1, 2, 3, 4, 6, 7, 8].filter(function (i) { return i !== chefe.pede; }); chefe.pede = K.esc(l); }
  S.enter = function () {
    K.reset(); const g = K.le(GUARDA, { terra: 0, voltas: 0, pontos: 0 });
    terra = clamp(g.terra || 0, 0, 4); voltas = g.voltas || 0; pontos = g.pontos || 0; tempo = 0; zPoder = 0; fase = 'joga'; ft = 0; faz();
    K.banner('🤖 ' + TERRAS[terra].nome, 2600); K.diz('Sou o Megatroca! Transformo-me em tudo! Carrega num desenho lá em cima.', true);
  };
  S.exit = function () { if (G.audio.engineSet) G.audio.engineSet(0); };
  function guarda() { K.guarda(GUARDA, { terra: terra, voltas: voltas, pontos: pontos }); }

  function troca(i) {
    if (i === p.f || oficina > 0) return;
    antes = p.f; p.f = i; trocaT = 0.45; pod = 0; const f = FORMAS[i];
    K.sfx('monta'); setTimeout(function () { K.sfx(f.som); }, 260); K.diz(f.nome + '!', true, 0.8);
    const q = tela(p.x, p.y - 45); K.explode(q.x, q.y, 16, [A, B, M, '#fff'], 300);
    if (!usadas[f.id]) { usadas[f.id] = true; G.addStars(1); }
    p.chao = false; if (!f.voa && p.y < -10) p.vy = Math.max(p.vy, 0);
  }
  function tela(x, y) { return { x: (x - camX) * zoom, y: base() + y * zoom }; }
  function base() { return G.H * (G.W > G.H ? 0.7 : 0.62); }
  function seg(x) { for (const s of segs) if (x >= s.x && x < s.x + s.w) return s; return null; }
  function mostraDica(o) { dica = o; dicaT = 3; K.diz(PEDE[o].txt); }
  function volta(s) {        // caiu: a mola devolve-o à margem
    p.x = s.x - 90; p.y = -160; p.vy = 0; p.vx = 0; p.inv = 1.5; K.sfx('boing'); mostraDica(s.t);
  }
  function magoa() {
    if (p.inv > 0 || oficina > 0) return;
    energia--; p.inv = 1.6; p.vx = -p.dir * 260; p.vy = -260; p.chao = false; K.sfx('ouch'); G.shake = 0.25;
    if (energia <= 0) { oficina = 3; K.sfx('monta'); K.diz('Vou à oficina apertar os parafusos!', true, 0.8); K.banner('🔧 Oficina rápida!', 2400); }
  }

  /* ---------- update ---------- */
  S.update = function (dt) {
    K.comeca(dt); tempo += dt; ft += dt; dicaT -= dt; trocaT = Math.max(0, trocaT - dt); pod = Math.max(0, pod - dt); zPoder -= dt; p.inv -= dt;
    zoom = clamp(Math.min(G.W / 600, G.H / 560), 0.55, 1.5);
    if (fase === 'festa') {
      if (Math.random() < dt * 9) K.chuva(4);
      if (ft > 2.5 && (K.tocou('segue') || K.taps.length || K.tocou('poder'))) { fase = 'joga'; faz(); K.banner(TERRAS[terra].nome, 2400); K.diz('Nova terra! ' + TERRAS[terra].nome, true); }
      if (G.audio.engineSet) G.audio.engineSet(0); K.acaba(); return;
    }
    for (let i = 0; i < 10; i++) if (K.tocou('f' + i) || K.tecla(String((i + 1) % 10))) troca(i);
    if (K.tocou('prox')) troca((p.f + 1) % 10); if (K.tocou('ant')) troca((p.f + 9) % 10);
    if (oficina > 0) { oficina -= dt; if (oficina <= 0) { energia = 5; p.inv = 2; K.sfx('suit'); } K.acaba(); return; }

    const f = FORMAS[p.f], mx = (K.segura('dir') ? 1 : 0) - (K.segura('esq') ? 1 : 0) || K.padEixo(0);
    const s0 = seg(p.x), naAgua = s0 && s0.t === 'agua';
    let vmax = f.agua && !naAgua ? f.seco : f.v; if (pod > 0 && (f.id === 'carro' || f.id === 'moto' || f.id === 'camiao')) vmax *= 1.5;
    if (mx) p.dir = mx > 0 ? 1 : -1;
    p.vx = lerp(p.vx, mx * vmax, Math.min(1, dt * (p.chao ? 4 : 2.5))); if (pod > 0 && f.id === 'carro') p.vx = p.dir * vmax;
    const x0 = p.x; p.x = clamp(p.x + p.vx * dt, 30, chefe.amigo ? fimX + 900 : fimX + 300); p.roda += p.vx * dt / 18;

    // barreiras de lado
    for (const s of segs) {
      if (s.feito) continue;
      const larg = 46, entra = x0 + larg <= s.x + 1 && p.x + larg > s.x, sai = x0 - larg >= s.x + s.w - 1 && p.x - larg < s.x + s.w;
      const dentro = p.x + larg > s.x + 6 && p.x - larg < s.x + s.w - 6;
      if ((s.t === 'pedras' || s.t === 'fogo') && (f.voa || p.y < -150)) continue;      // quem voa passa por cima
      if (s.t === 'pedras') {
        if (entra || sai) { if (f.forte) { s.k += dt * 1.6; p.vx *= 0.4; p.x = x0 + p.vx * dt; if (Math.random() < dt * 14) K.sfx('kick'); if (s.k > 0.6) parte(s); } else { p.x = x0; p.vx = 0; mostraDica('pedras'); } }
        else if (dentro) { if (f.forte) parte(s); else { p.x = s.x + s.w + 50; K.sfx('boing'); } }
      } else if (s.t === 'fogo') { if (entra || sai) { p.x = x0; p.vx = -p.dir * 120; mostraDica('fogo'); } else if (dentro) { p.x = s.x + s.w + 50; K.sfx('boing'); } }
      else if (s.t === 'tunel') { if ((entra || sai) && !f.baixa) { p.x = x0; p.vx = 0; mostraDica('tunel'); } }
      else if (s.t === 'portao') {
        const perto = Math.abs(p.x - s.x - 45) < 420 && p.x < s.x && p.vx > 120; s.ab = clamp(s.ab + (perto ? -dt : dt * 1.4), 0, 1);
        if (entra) { if (f.rapido && s.ab > 0.02) { s.feito = true; s.ab = 1; K.sfx('tada'); G.addStars(1); K.banner('🏁 Que rápido!', 1200); } else { p.x = x0 - 60; p.vx = -200; K.sfx('prisao'); mostraDica('portao'); } }
      }
    }
    // dentro de um túnel não se pode crescer
    if (s0 && s0.t === 'tunel' && !f.baixa) { troca(IDX.leao); K.banner('🦁 Aqui dentro só os baixinhos!', 1500); }

    // para cima e para baixo
    if (f.voa) {
      const alvo = s0 && s0.t === 'tunel' ? -40 : (K.segura('sobe') ? -ALTO - 110 : -ALTO); p.y = lerp(p.y, alvo, Math.min(1, dt * 3.2)); p.vy = 0; p.chao = false;
    } else {
      const s = seg(p.x), agua = s && s.t === 'agua', buraco = s && s.t === 'buraco';
      if (p.chao && K.tocou('sobe')) { p.vy = f.id === 'tubarao' || f.id === 'barco' ? -520 : (f.forte ? -520 : -680); p.chao = false; K.sfx('hop'); }
      if (p.chao && buraco) { p.chao = false; if (f.salta && Math.abs(p.vx) > 330) { p.vy = -720; K.sfx('whee'); K.diz('Grande salto!'); p.x += p.dir * 6; } }
      if (!p.chao) {
        if (f.salta && buraco && p.vy < 200) p.vx = p.dir * 560;
        p.vy += 1500 * dt; p.y += p.vy * dt;
        if (p.y >= 0 && p.vy >= 0) {
          if (buraco) { if (p.y > 260) volta(s); }
          else if (agua && !f.agua) { K.sfx('splash'); const q = tela(p.x, 0); K.explode(q.x, q.y, 14, ['#8fe3ff', '#fff']); volta(s); }
          else { if (agua && p.vy > 200) K.sfx('splash'); p.y = 0; p.vy = 0; p.chao = true; }
        }
      } else if (agua && !f.agua) { p.chao = false; p.vy = 0; }
      if (p.y > 0 && buraco) { p.x = clamp(p.x, s.x + 30, s.x + s.w - 30); }
    }
    // chegar ao outro lado conta
    for (const s of segs) if (!s.feito && (s.t === 'agua' || s.t === 'buraco' || s.t === 'tunel') && p.x > s.x + s.w + 20) { s.feito = true; G.addStars(1); K.sfx('star'); }

    if (K.tocou('poder') && zPoder <= 0) poder(f);
    if (pod > 0) bate(f);

    for (const q of itens) if (!q.ok && Math.abs(q.x - p.x) < 46 && q.y > p.y - f.alt - 26 && q.y < p.y + 26) { q.ok = true; pontos++; K.sfx('pop'); if (pontos % 20 === 0) { G.addStars(1); energia = Math.min(5, energia + 1); K.sfx('heart'); } }

    // robôs maus
    for (const m of maus) {
      m.t += dt; if (m.amigo) continue;
      m.zonzo = Math.max(0, (m.zonzo || 0) - dt); if (m.zonzo > 0) continue;
      m.x = m.casa + Math.sin(m.t * 0.9) * 60; m.tiroT -= dt;
      const d = p.x - m.x;
      if (Math.abs(d) < 460 && m.tiroT < 0 && Math.abs(d) > 120) { m.tiroT = rnd(2.4, 3.6); const alto = p.y < -90; tiros.push({ x: m.x, y: -60, vx: Math.sign(d) * (alto ? 200 : 240), vy: alto ? -190 : -40, t: 0, ic: '🔩' }); K.sfx('pew'); }
      if (Math.abs(d) < 52 * m.tam && p.y > -80) { if (pod > 0) continue; magoa(); }
    }
    for (const t of tiros) {
      t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt; if (t.g) t.vy += t.g * dt; if (t.y > -14) { t.y = -14; t.vy = -Math.abs(t.vy) * (t.g ? 0.6 : 0); }
      if (!t.fim && Math.abs(t.x - p.x) < 36 && t.y > p.y - f.alt && t.y < p.y + 10) { t.fim = true; if (pod <= 0) magoa(); else K.sfx('escudo'); }
    }
    tiros = tiros.filter(function (t) { return !t.fim && t.t < 5; });

    // o Sucatão
    if (p.x > fimX - 250 && !chefe.amigo) {
      if (!chefe.visto) { chefe.visto = true; K.banner('🤖 O SUCATÃO!', 2200); K.diz('Sou o Sucatão! Só tenho medo do ' + FORMAS[chefe.pede].nome + '!', true, 0.5); }
      chefe.t += dt; chefe.leva = Math.max(0, chefe.leva - dt); chefe.atira -= dt;
      if (chefe.atira < 0) { chefe.atira = Math.max(1.5, 2.8 - voltas * 0.3 - (6 - chefe.hp) * 0.12); tiros.push({ x: chefe.x - 80, y: -150, vx: -rnd(240, 330), vy: -120, g: 800, t: 0, ic: '🛞' }); K.sfx('canhao'); }
    }
    if (chefe.amigo && ft > 2.2 && fase === 'ganhou') {
      fase = 'festa'; ft = 0; terra++; if (terra > 4) { terra = 0; voltas++; } guarda(); K.chuva(120); K.sfx('tada'); G.addStars(5);
    }
    camX = lerp(camX, clamp(p.x - G.W / zoom * (p.dir > 0 ? 0.36 : 0.52), 0, fimX + 700 - G.W / zoom), Math.min(1, dt * 5));
    if (G.audio.engineSet) G.audio.engineSet(p.f >= 1 && p.f <= 5 ? clamp(Math.abs(p.vx) / 700, 0.12, 1) * 0.6 : 0);
    K.acaba();
  };
  function parte(s) { s.feito = true; K.sfx('smash'); G.shake = 0.35; const q = tela(s.x + 60, -60); K.explode(q.x, q.y, 34, ['#94a3b8', '#64748b', '#cbd5e1'], 420); G.addStars(1); K.diz('Pum! Caminho livre!'); }
  function poder(f) {
    pod = f.id === 'carro' || f.id === 'moto' ? 0.7 : 0.5; zPoder = 0.75; zerou = {};
    K.sfx({ robo: 'smash', moto: 'vroom', carro: 'whoosh', camiao: 'horn', heli: 'canhao', barco: 'splash', leao: 'roar', elefante: 'splash', aguia: 'guincho', tubarao: 'nhac' }[f.id]);
    if (f.id === 'elefante' || f.id === 'barco') for (let i = 0; i < 18; i++) { const q = tela(p.x + p.dir * 70, p.y - 60); K.part(q.x, q.y, { vx: p.dir * rnd(200, 520) * zoom, vy: rnd(-160, 20), g: 600, d: 0.7, r: rnd(4, 8), cor: K.esc(['#8fe3ff', '#4cc9f0', '#fff']) }); }
    if (f.id === 'heli') { const q = tela(p.x, p.y); for (let i = 0; i < 12; i++) K.part(q.x, q.y, { vx: rnd(-60, 60), vy: rnd(260, 420), d: 0.7, r: rnd(4, 7), cor: K.esc(K.CONF), q: true }); }
  }
  let zerou = {};
  function bate(f) {        // o que o poder apanha à frente
    const alc = f.id === 'leao' ? 210 : (f.id === 'elefante' || f.id === 'barco' ? 230 : (f.voa ? 130 : 120));
    const perto = function (x) { const d = (x - p.x) * p.dir; return f.voa ? Math.abs(x - p.x) < alc : d > -50 && d < alc; };
    maus.forEach(function (m, i) {
      if (m.amigo || zerou[i] || !perto(m.x)) return;
      zerou[i] = true; m.hp--; m.zonzo = 1.2; const q = tela(m.x, -50); K.explode(q.x, q.y, 18, [m.cor, '#ffd166', '#fff']); K.sfx('desmonta');
      if (m.hp <= 0) { m.amigo = true; G.addStars(1); K.sfx('monta'); K.diz(K.esc(['Desculpa! Agora sou teu amigo!', 'Que robô fixe! Posso ir contigo?', 'Já não sou mau!'])); }
    });
    for (const s of segs) if (!s.feito) {
      if (s.t === 'fogo' && f.tromba && perto(s.x + 50)) { s.feito = true; K.sfx('melt'); K.diz('Fogo apagado!'); G.addStars(1); }
      if (s.t === 'pedras' && f.forte && perto(s.x + 30)) parte(s);
    }
    if (!chefe.amigo && !zerou.c && chefe.visto && perto(chefe.x - 90)) {
      zerou.c = true;
      if (p.f === chefe.pede) {
        chefe.hp--; chefe.leva = 0.8; K.sfx('smash'); G.shake = 0.4; const q = tela(chefe.x, -130); K.explode(q.x, q.y, 30, ['#a16207', '#94a3b8', '#ffd166'], 420);
        if (chefe.hp <= 0) { chefe.amigo = true; fase = 'ganhou'; ft = 0; tiros = []; K.banner('💚 O Sucatão é nosso amigo!', 2400); K.diz('Pronto, pronto! Ganhaste! Quero ser teu amigo!', true, 0.5); }
        else { novaPedida(); K.diz('Ai! E agora tenho medo do ' + FORMAS[chefe.pede].nome + '!', true, 0.5); }
      } else { K.sfx('clong'); K.diz('Ah ah! Desse não tenho medo! Quero ver o ' + FORMAS[chefe.pede].nome + '!', false, 0.5); }
    }
  }

  /* ---------- desenhar as formas (de lado, viradas para a direita, pés em y=0) ---------- */
  function olho(c, x, y, r) { circ(c, x, y, r, '#fff', E, 2); circ(c, x + r * 0.3, y, r * 0.5, '#0ea5e9'); }
  function roda(c, x, y, r, a) { circ(c, x, y, r, E); circ(c, x, y, r * 0.55, M); c.strokeStyle = E; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + Math.cos(a + i * 1.05) * r * 0.5, y + Math.sin(a + i * 1.05) * r * 0.5); c.lineTo(x - Math.cos(a + i * 1.05) * r * 0.5, y - Math.sin(a + i * 1.05) * r * 0.5); c.stroke(); } }
  function perna(c, x, y, a, l, w, cor) { c.save(); c.translate(x, y); c.rotate(a); caixa(c, -w / 2, 0, w, l, 4, cor, E, 2); caixa(c, -w / 2 - 1, l - 8, w + 6, 9, 3, B, E, 2); c.restore(); }
  const PINTA = {
    robo: function (c, t, a, q) {
      const m = Math.sin(a) * 0.5; perna(c, -8, -38, m, 36, 15, '#0f766e'); perna(c, 9, -38, -m, 36, 15, A);
      caixa(c, -24, -80, 48, 44, 9, A, E, 3); caixa(c, -14, -72, 28, 18, 5, B, E, 2); poli(c, [[2, -71], [-6, -61], [0, -61], [-3, -55], [7, -65], [1, -65]], '#fff');
      c.save(); c.translate(0, -72); c.rotate(q ? -1.6 : -m); caixa(c, -7, 0, 14, q ? 46 : 32, 6, M, E, 2); circ(c, 0, q ? 50 : 36, 10, B, E, 2); c.restore();
      caixa(c, -18, -108, 36, 27, 8, M, E, 3); caixa(c, -8, -102, 26, 12, 5, E); circ(c, 2, -96, 4, '#22d3ee'); circ(c, 12, -96, 4, '#22d3ee'); c.fillStyle = B; c.fillRect(-22, -102, 5, 13);
      c.strokeStyle = E; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -108); c.lineTo(-10, -122); c.stroke(); circ(c, -10, -123, 5, '#ffd166', E, 2);
    },
    moto: function (c, t, a, q) {
      if (q) { c.translate(-30, 0); c.rotate(-0.5); c.translate(30, 0); }
      roda(c, -34, -17, 17, a); roda(c, 36, -17, 17, a); c.strokeStyle = M; c.lineWidth = 6; c.beginPath(); c.moveTo(36, -17); c.lineTo(24, -52); c.moveTo(-34, -17); c.lineTo(-4, -26); c.stroke();
      poli(c, [[-46, -46], [-10, -40], [4, -54], [28, -54], [34, -38], [8, -20], [-14, -20]], A, E, 3); poli(c, [[-44, -48], [-8, -42], [-4, -48], [-40, -56]], B, E, 2); caixa(c, 26, -58, 12, 14, 4, E); circ(c, 35, -50, 5, '#22d3ee'); c.strokeStyle = E; c.lineWidth = 4; c.beginPath(); c.moveTo(24, -54); c.lineTo(16, -64); c.stroke();
    },
    carro: function (c, t, a, q) {
      if (q) poli(c, [[-62, -20], [-100 - Math.sin(t * 50) * 14, -14], [-62, -8]], '#ff9f1c');
      poli(c, [[-62, -12], [-62, -24], [-26, -30], [-10, -42], [16, -42], [30, -26], [66, -16], [68, -8], [-60, -8]], A, E, 3); poli(c, [[-6, -39], [13, -39], [23, -27], [-14, -28]], V, E, 2); poli(c, [[-66, -44], [-46, -44], [-50, -24], [-58, -24]], B, E, 2);
      circ(c, 58, -15, 4, '#22d3ee'); caixa(c, -22, -23, 40, 6, 3, B); roda(c, -40, -13, 13, a); roda(c, 38, -13, 13, a);
    },
    camiao: function (c, t, a, q) {
      caixa(c, -74, -92, 88, 74, 6, M, E, 3); caixa(c, -66, -72, 72, 20, 4, B); K.letra(c, 'MEGA', -30, -61, 17); caixa(c, 16, -74, 48, 58, 9, A, E, 3); caixa(c, 34, -66, 27, 24, 5, V, E, 2); circ(c, 58, -28, 6, '#22d3ee', E, 2);
      caixa(c, 60, -22, 16, 14, 3, '#94a3b8', E, 2); caixa(c, 18, -98, 7, 26, 3, '#94a3b8', E, 2); if (q) K.emoji(c, '💨', 88, -40, 26); [-54, -24, 42].forEach(function (x) { roda(c, x, -14, 14, a); });
    },
    heli: function (c, t, a, q) {
      c.save(); c.rotate(0.08); poli(c, [[-86, -58], [-20, -48], [-20, -32], [-84, -50]], A, E, 2); circ(c, -86, -54, 13, 'rgba(203,213,225,.6)'); poli(c, [[-90, -70], [-78, -70], [-80, -48], [-88, -48]], B, E, 2);
      c.beginPath(); c.ellipse(6, -38, 40, 26, 0, 0, TAU); c.fillStyle = A; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(24, -42, 20, 17, 0, 0, TAU); c.fillStyle = V; c.fill(); c.stroke(); olho(c, 26, -42, 7);
      c.lineWidth = 4; c.strokeStyle = M; c.beginPath(); c.moveTo(-20, -4); c.lineTo(36, -4); c.moveTo(-8, -14); c.lineTo(-10, -4); c.moveTo(20, -14); c.lineTo(22, -4); c.stroke(); caixa(c, 0, -76, 7, 14, 2, E); const l = 66 * Math.cos(t * 38); caixa(c, 3 - Math.abs(l), -80, Math.abs(l) * 2 + 6, 6, 3, B); c.restore();
    },
    barco: function (c, t, a, q) {
      c.save(); c.rotate(Math.sin(t * 3) * 0.04 - (q ? 0.12 : 0)); poli(c, [[-62, -24], [70, -30], [46, 6], [-52, 6]], A, E, 3); poli(c, [[-58, -12], [58, -15], [53, -7], [-56, -5]], B); poli(c, [[-26, -26], [-18, -50], [14, -50], [28, -28]], M, E, 3); poli(c, [[-2, -46], [12, -46], [21, -31], [-2, -30]], V, E, 2); olho(c, 48, -20, 6); caixa(c, -66, -36, 14, 28, 4, E); c.strokeStyle = E; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -50); c.lineTo(-14, -66); c.stroke(); poli(c, [[-14, -66], [-36, -60], [-14, -54]], B); c.restore();
    },
    leao: function (c, t, a, q) {
      const m = Math.sin(a) * 0.55; c.strokeStyle = A; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-42, -40); c.quadraticCurveTo(-66, -46, -62, -66 + Math.sin(t * 6) * 5); c.stroke(); circ(c, -62, -67, 8, B, E, 2);
      perna(c, -32, -26, m, 24, 11, '#0f766e'); perna(c, 22, -26, -m, 24, 11, '#0f766e'); caixa(c, -46, -50, 80, 28, 13, A, E, 3); caixa(c, -24, -46, 34, 9, 4, M); perna(c, -22, -26, -m, 24, 11, A); perna(c, 30, -26, m, 24, 11, A);
      for (let i = 0; i < 10; i++) { const w = i / 10 * TAU; poli(c, [[42 + Math.cos(w - 0.3) * 18, -52 + Math.sin(w - 0.3) * 18], [42 + Math.cos(w) * 32, -52 + Math.sin(w) * 32], [42 + Math.cos(w + 0.3) * 18, -52 + Math.sin(w + 0.3) * 18]], B, E, 1.5); }
      circ(c, 44, -52, 19, M, E, 3); olho(c, 48, -57, 5); circ(c, 61, -50, 4, E); if (q) { circ(c, 55, -42, 7, '#7f1d1d'); c.strokeStyle = '#ffd166'; c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(56, -46, 20 + i * 24, -0.5, 0.5); c.stroke(); } }
    },
    elefante: function (c, t, a, q) {
      const m = Math.sin(a) * 0.35; perna(c, -34, -36, m, 34, 19, '#0f766e'); perna(c, 16, -36, -m, 34, 19, '#0f766e'); c.beginPath(); c.ellipse(-8, -58, 48, 32, 0, 0, TAU); c.fillStyle = A; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke(); caixa(c, -38, -78, 46, 12, 5, B, E, 2);
      perna(c, -20, -36, -m, 34, 19, A); perna(c, 28, -36, m, 34, 19, A); c.lineCap = 'round'; const w = q ? -34 : 34; [[17, E], [11, M]].forEach(function (k) { c.strokeStyle = k[1]; c.lineWidth = k[0]; c.beginPath(); c.moveTo(58, -66); c.quadraticCurveTo(80, -60, q ? 92 : 78, -66 + w * 0.9 + Math.sin(t * 3) * 3); c.stroke(); });
      circ(c, 44, -74, 23, A, E, 3); c.beginPath(); c.ellipse(28, -74, 14, 21, 0.2, 0, TAU); c.fillStyle = B; c.fill(); c.strokeStyle = E; c.stroke(); olho(c, 53, -79, 6); poli(c, [[56, -60], [74, -50], [60, -52]], '#fff', E, 2);
    },
    aguia: function (c, t, a, q) {
      const b = Math.sin(t * (q ? 22 : 9)) * 34; poli(c, [[-70, -30], [-36, -38], [-36, -22], [-74, -16]], B, E, 2); poli(c, [[-22, -36], [12, -36], [-14, -40 - b], [-52, -48 - b * 1.3]], '#0f766e', E, 2); c.beginPath(); c.ellipse(-6, -30, 40, 17, 0, 0, TAU); c.fillStyle = A; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke();
      circ(c, 34, -40, 15, '#fff', E, 3); poli(c, [[46, -46], [66, -36], [46, -33]], B, E, 2); olho(c, 38, -43, 5); poli(c, [[-20, -32], [16, -32], [-6, -34 - b * 1.1], [-46, -38 - b * 1.6]], M, E, 2); c.strokeStyle = B; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -14); c.lineTo(q ? 14 : -6, -2); c.moveTo(-14, -14); c.lineTo(q ? 0 : -20, -2); c.stroke();
    },
    tubarao: function (c, t, a, q) {
      const r = Math.sin(t * 8) * 8; poli(c, [[-46, -16], [-76, -40 + r], [-68, -14 + r], [-78, 6 + r]], A, E, 3); poli(c, [[-14, -32], [-10, -62], [14, -34]], B, E, 3); c.beginPath(); c.moveTo(-54, -14); c.quadraticCurveTo(0, -56, 62, -20); c.quadraticCurveTo(20, 14, -54, -14); c.fillStyle = A; c.fill(); c.strokeStyle = E; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(-40, -12); c.quadraticCurveTo(10, 10, 56, -17); c.quadraticCurveTo(10, -8, -40, -12); c.fillStyle = M; c.fill(); olho(c, 36, -25, 5); if (q) poli(c, [[30, -14], [66, -30], [62, -4]], '#7f1d1d', E, 2); for (let i = 0; i < 4; i++) poli(c, [[34 + i * 6, -15], [37 + i * 6, -8], [40 + i * 6, -16]], '#fff');
    }
  };
  function forma(c, i, x, y, k, dir, t, a, q) { c.save(); c.translate(x, y); c.scale(k * dir, k); c.lineJoin = 'round'; PINTA[FORMAS[i].id](c, t, a, q); c.restore(); }
  function mau(c, x, y, k, m, t) {
    c.save(); c.translate(x, y); c.scale(k, k); const cor = m.amigo ? '#22c55e' : m.cor; if (m.zonzo > 0) c.rotate(Math.sin(t * 20) * 0.12);
    caixa(c, -22, -12, 16, 12, 4, E); caixa(c, 6, -12, 16, 12, 4, E); caixa(c, -28, -58, 56, 48, 8, cor, E, 3); caixa(c, -20, -88, 40, 30, 7, '#94a3b8', E, 3); circ(c, -8, -74, 6, m.amigo ? '#fff' : '#ffe066', E, 2); circ(c, 8, -74, 6, m.amigo ? '#fff' : '#ffe066', E, 2); circ(c, -8, -74, 2.5, E); circ(c, 8, -74, 2.5, E);
    c.strokeStyle = E; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); if (!m.amigo) { c.moveTo(-15, -86); c.lineTo(-3, -81); c.moveTo(15, -86); c.lineTo(3, -81); } c.stroke(); c.lineWidth = 3; c.beginPath(); if (m.amigo) c.arc(0, -68, 6, 0.2, Math.PI - 0.2); else c.arc(0, -60, 6, Math.PI + 0.3, -0.3); c.stroke();
    const b = m.amigo ? Math.sin(t * 9) * 0.5 - 2.4 : 0.3; [-1, 1].forEach(function (l) { c.save(); c.translate(l * 28, -50); c.rotate(l * -b); caixa(c, -5, 0, 10, 30, 4, '#94a3b8', E, 2); circ(c, 0, 32, 8, cor, E, 2); c.restore(); });
    if (m.amigo) K.emoji(c, '💚', 0, -108 + Math.sin(t * 4) * 4, 22); c.restore();
  }
  function sucatao(c, t) {
    const q = chefe; c.save(); c.translate(q.x + (q.leva > 0 ? Math.sin(t * 60) * 7 : 0), 0); const am = q.amigo;
    caixa(c, -80, -34, 54, 34, 8, E); caixa(c, 26, -34, 54, 34, 8, E); caixa(c, -95, -170, 190, 142, 16, am ? '#22c55e' : '#a16207', E, 5); [[-70, -150], [70, -150], [-70, -50], [70, -50]].forEach(function (k) { circ(c, k[0], k[1], 7, '#fcd34d', E, 2); });
    caixa(c, -60, -250, 120, 82, 14, '#94a3b8', E, 5); [-28, 28].forEach(function (x) { circ(c, x, -212, 18, am ? '#fff' : '#fde047', E, 4); circ(c, x + clamp((p.x - q.x) / 60, -7, 7), -212, 8, E); });
    c.strokeStyle = E; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); if (!am) { c.moveTo(-50, -242); c.lineTo(-14, -228); c.moveTo(50, -242); c.lineTo(14, -228); } c.stroke(); c.lineWidth = 6; c.beginPath(); if (am) c.arc(0, -192, 20, 0.2, Math.PI - 0.2); else c.arc(0, -168, 20, Math.PI + 0.4, -0.4); c.stroke();
    [-1, 1].forEach(function (l) { c.save(); c.translate(l * 98, -146); c.rotate(l * (am ? -2.5 + Math.sin(t * 8) * 0.3 : -0.4 + Math.sin(t * 2 + l) * 0.25)); caixa(c, -14, 0, 28, 84, 10, '#94a3b8', E, 4); circ(c, 0, 94, 25, am ? '#22c55e' : '#a16207', E, 4); c.restore(); });
    if (!am && q.visto) {      // a forma de que tem medo, num ecrã na barriga e num balão
      circ(c, 0, -100, 42, '#0f172a', '#fde047', 5); K.emoji(c, FORMAS[q.pede].ic, 0, -98, 50); for (let i = 0; i < q.max; i++) K.letra(c, i < q.hp ? '⚙️' : '·', -75 + i * 30, -275, 24);
    } else if (am) K.emoji(c, '💚', 0, -100, 60);
    c.restore();
  }

  /* ---------- desenhar o mundo ---------- */
  function fundo(c, W, H, t, y) {
    if (terra === 0 && G.cidadeReal && G.cidadeReal.rua(c, W, H, y, camX, zoom, G.cidadeReal.dia(0), t)) return;
    const T = TERRAS[terra], g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, T.ceu[0]); g.addColorStop(1, T.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (T.tipo === 'crateras') { for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.5 * Math.abs(Math.sin(t + i))) + ')'; c.fillRect((i * 137) % W, (i * 71) % y, 2.5, 2.5); } circ(c, W * 0.72, y * 0.4, 38, '#4cc9f0'); circ(c, W * 0.72 - 9, y * 0.4 + 5, 15, '#52b788'); }
    else { G.gfx.sun(c, W * 0.14, y * 0.42, 28, t); for (let i = 0; i < 4; i++) G.gfx.cloud(c, ((i * 0.31 - camX * 0.00012 + t * 0.004) % 1.3 + 1.3) % 1.3 * W - W * 0.15, y * (0.2 + 0.13 * i), 28, 0.75); }
    [[0.18, 0.7, 1.25], [0.4, 1, 0.8]].forEach(function (z, n) {
      const pas = 170 * z[1], o = (camX * z[0] * zoom) % pas, k0 = Math.floor(camX * z[0] * zoom / pas);
      for (let i = -1; i < W / pas + 2; i++) {
        const r = Math.abs(Math.sin((i + k0) * 12.9 + n * 5)), x = i * pas - o, h = (90 + r * 110) * zoom * z[2]; c.fillStyle = K.tom(T.fundo, n ? 0.88 : 1.15);
        if (T.tipo === 'casas') { c.fillRect(x, y - h, pas * 0.8, h); c.fillStyle = 'rgba(255,255,220,.6)'; for (let a = 0; a < 3; a++) for (let b = 0; b < h / 34 - 1; b++) if ((a + b + i + k0) % 3) c.fillRect(x + 14 + a * pas * 0.24, y - h + 14 + b * 32, 13, 16); }
        else if (T.tipo === 'arvores') { c.fillRect(x + pas * 0.45, y - h, 16, h); circ(c, x + pas * 0.5, y - h, 60 * zoom, c.fillStyle); circ(c, x + pas * 0.2, y - h * 0.8, 42 * zoom, c.fillStyle); }
        else if (T.tipo === 'montes') { poli(c, [[x - 40, y], [x + pas / 2, y - h * 1.3], [x + pas + 40, y]], c.fillStyle); poli(c, [[x + pas / 2 - 30, y - h], [x + pas / 2, y - h * 1.3], [x + pas / 2 + 30, y - h]], '#fff'); }
        else { c.beginPath(); c.ellipse(x + pas / 2, y, pas * 0.8, h * 0.6, 0, Math.PI, 0); c.fill(); }
      }
    });
  }
  function mundo(c, W, H, t) {
    const y = base(), T = TERRAS[terra]; fundo(c, W, H, t, y);
    c.save(); c.translate(-camX * zoom, y); c.scale(zoom, zoom);
    const x0 = camX - 40, x1 = camX + W / zoom + 40, fun = (H - y) / zoom + 20; let x = x0;
    const chao = function (a, b) { if (b <= a) return; c.fillStyle = T.chao; c.fillRect(a, 0, b - a, fun); c.fillStyle = T.topo; c.fillRect(a, 0, b - a, 16); c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = Math.floor(a / 90) * 90; i < b; i += 90) if (i > a && i < b - 40) c.fillRect(i, 40 + (i / 90 % 3) * 26, 38, 9); };
    for (const s of segs) if (s.t === 'agua' || s.t === 'buraco') { chao(Math.max(x, x0), Math.min(s.x, x1)); x = Math.max(x, s.x + s.w); } chao(Math.max(x, x0), x1);
    for (const s of segs) {
      if (s.x > x1 || s.x + s.w < x0) continue;
      if (s.t === 'buraco') { c.fillStyle = 'rgba(10,12,35,.75)'; c.fillRect(s.x, 4, s.w, fun); poli(c, [[s.x - 92, 1], [s.x + 2, -26], [s.x + 2, 1]], B, E, 3); for (let i = 0; i < 3; i++) K.letra(c, '❯', s.x - 60 + i * 20, -4 - i * 5, 13); }
      if (s.t === 'tunel') {
        c.fillStyle = 'rgba(15,20,40,.5)'; c.fillRect(s.x, -74, s.w, 74); caixa(c, s.x, -250, s.w, 178, 14, T.chao, E, 4); caixa(c, s.x, -258, s.w, 20, 8, T.topo, E, 3); for (let i = 60; i < s.w - 30; i += 110) circ(c, s.x + i, -66, 7, '#fff3bf');
        ['🏍️', '🏎️', '🦁'].forEach(function (q, i) { K.emoji(c, q, s.x + 50 + i * 46, -160, 34); });
      }
      if (s.t === 'pedras' && !s.feito) { const z = s.k ? Math.sin(t * 50) * 3 : 0; [[28, -26, 32], [84, -28, 34], [56, -74, 30], [38, -112, 20]].forEach(function (q, i) { circ(c, s.x + q[0] + z, q[1], q[2], i % 2 ? '#94a3b8' : '#78879b', E, 3); circ(c, s.x + q[0] - 8 + z, q[1] - 9, q[2] * 0.25, 'rgba(255,255,255,.4)'); }); }
      if (s.t === 'fogo') { caixa(c, s.x + 4, -16, 92, 14, 6, '#7a4b2a', E, 2); if (!s.feito) for (let i = 0; i < 3; i++) K.emoji(c, '🔥', s.x + 20 + i * 30, -52 - (i === 1 ? 26 : 0) - Math.sin(t * 9 + i) * 5, i === 1 ? 84 : 64); else K.emoji(c, '💨', s.x + 50, -36, 34); }
      if (s.t === 'portao') { const h = 200, a = s.feito ? 1 : s.ab; caixa(c, s.x, -h - 26, 90, 34, 8, '#475569', E, 3); c.fillStyle = '#334155'; c.fillRect(s.x + 2, -h, 12, h); c.fillRect(s.x + 76, -h, 12, h); for (let i = 0; i < 4; i++) caixa(c, s.x + 16 + i * 15, -h, 10, h * (1 - a * 0.72), 4, i % 2 ? '#fbbf24' : E); circ(c, s.x + 45, -h - 9, 9, a > 0.6 ? '#4ade80' : '#ef4444'); K.emoji(c, '🏎️', s.x + 45, -h - 48, 32); }
    }
    // a bandeira do chefe
    c.fillStyle = E; c.fillRect(fimX - 160, -170, 7, 170); poli(c, [[fimX - 153, -170], [fimX - 80, -148], [fimX - 153, -126]], '#e63946'); K.emoji(c, '⚙️', fimX - 132, -148, 22);
    for (const q of itens) if (!q.ok && q.x > x0 && q.x < x1) { circ(c, q.x, q.y + Math.sin(t * 4 + q.x) * 4, 14, '#22d3ee', '#fff', 3); poli(c, [[q.x + 2, q.y - 9], [q.x - 6, q.y + 2], [q.x, q.y + 2], [q.x - 2, q.y + 9], [q.x + 6, q.y - 2], [q.x, q.y - 2]], '#fff'); }
    for (const m of maus) if (m.x > x0 - 60 && m.x < x1 + 60) mau(c, m.x, 0, m.tam, m, t);
    if (chefe.x < x1 + 200) sucatao(c, t);
    // o Megatroca
    if (oficina > 0) { K.emoji(c, '🔧', p.x + 40, -120 + Math.sin(t * 10) * 14, 40); forma(c, 0, p.x, 0, 1, p.dir, t, 0, false); }
    else if (!(p.inv > 0 && Math.floor(t * 12) % 2)) {
      const k = trocaT / 0.45, a = Math.abs(p.vx) > 20 ? p.roda * (p.f === 0 || p.f === 6 || p.f === 7 ? 0.55 : 1) : 0, inc = FORMAS[p.f].voa ? p.vx * 0.0004 : 0;
      c.save(); c.translate(p.x, p.y + (p.f === 9 && (seg(p.x) || {}).t === 'agua' ? 24 : 0)); c.rotate(inc + (k > 0 ? k * TAU * p.dir : 0));
      if (k > 0) { c.translate(0, -40 * k); circ(c, 0, -40, 78 * k + 12, 'rgba(255,240,150,.55)'); } forma(c, k > 0.5 ? antes : p.f, 0, 0, k > 0 ? 0.6 + Math.abs(k - 0.5) * 0.8 : 1, p.dir, t, a, pod > 0); c.restore();
    }
    for (const q of tiros) { c.save(); c.translate(q.x, q.y); c.rotate(t * 8); K.emoji(c, q.ic, 0, 0, q.ic === '🛞' ? 44 : 26); c.restore(); }
    for (const s of segs) if (s.t === 'agua' && s.x < x1 && s.x + s.w > x0) {   // a água por cima, para se ver quem lá anda dentro
      c.fillStyle = 'rgba(56,163,232,.72)'; c.beginPath(); c.moveTo(s.x, fun); c.lineTo(s.x, 0); for (let i = 0; i <= s.w; i += 20) c.lineTo(s.x + Math.min(i, s.w), -4 + Math.sin(i * 0.05 + t * 3) * 5); c.lineTo(s.x + s.w, fun); c.closePath(); c.fill(); for (let i = 60; i < s.w; i += 150) K.emoji(c, '🐟', s.x + i + Math.sin(t + i) * 26, 70 + (i % 4) * 16, 24);
    }
    c.restore();
  }

  S.draw = function (c, t) {
    if (G.real) G.real.segue(camX * zoom, 0);      // as texturas do chão andam com o mundo
    const W = G.W, H = G.H, sa = K.desenha(), deitado = W > H; if (!zoom) zoom = 1;
    mundo(c, W, H, t); K.pinta(c);
    // energia, raios e o caminho até ao chefe
    caixa(c, sa.l + 10, sa.t + 12, 172, 44, 14, 'rgba(15,23,42,.62)'); for (let i = 0; i < 5; i++) K.emoji(c, i < energia ? '🔋' : '🪫', sa.l + 28 + i * 21, sa.t + 34, 17); K.letra(c, '⚡' + pontos, sa.l + 154, sa.t + 34, 15, '#fff', 44);
    // as formas
    const cols = deitado ? 10 : 5, r = deitado ? clamp((W - sa.l - sa.r) / 25, 20, 32) : clamp((W - 20) / 13, 24, 40), passo = r * 2.24, y0 = sa.t + (deitado ? 84 : 158);
    const quer = dicaT > 0 && dica ? PEDE[dica].f : (chefe.visto && !chefe.amigo ? [FORMAS[chefe.pede].id] : []);
    FORMAS.forEach(function (f, i) { const x = W / 2 + ((i % cols) - (cols - 1) / 2) * passo, y = y0 + r * 0.4 + Math.floor(i / cols) * passo; K.botao(c, 'f' + i, x, y, r, f.ic, { cor: i === p.f ? '#ffd166' : 'rgba(255,255,255,.8)', brilha: quer.indexOf(f.id) >= 0 && i !== p.f, tam: 1.05 }); });
    const fundoF = y0 + r * 1.6 + (deitado ? 0 : passo);
    if (dicaT > 0 && dica) { const w = 46 * PEDE[dica].f.length + 60; caixa(c, W / 2 - w / 2, fundoF + 8, w, 50, 16, 'rgba(255,255,255,.93)', '#ffbe0b', 4); K.emoji(c, '👉', W / 2 - w / 2 + 28, fundoF + 34, 26); PEDE[dica].f.forEach(function (id, i) { K.emoji(c, FORMAS[IDX[id]].ic, W / 2 - w / 2 + 74 + i * 46, fundoF + 34, 32); }); }
    else if (trocaT > 0) K.letra(c, FORMAS[p.f].nome, W / 2, fundoF + 30, 32, '#ffd166', W - 30);
    const b = deitado ? clamp(H * 0.115, 38, 56) : clamp(W * 0.115, 40, 60), by = H - sa.b - b - 14;
    K.botao(c, 'esq', sa.l + b + 12, by, b, '⬅️'); K.botao(c, 'dir', sa.l + b * 3 + 24, by, b, '➡️'); K.botao(c, 'poder', W - sa.r - b - 12, by, b, '⚡', { cor: '#ffd166' }); K.botao(c, 'sobe', W - sa.r - b * (deitado ? 3 : 1.6) - (deitado ? 26 : 0), deitado ? by : by - b * 2.1, b * 0.88, '⬆️');
    if (fase === 'festa') { c.fillStyle = 'rgba(10,15,45,.55)'; c.fillRect(0, 0, W, H); K.pinta(c); const k = Math.min(W, H) / 330; forma(c, Math.floor(t * 1.5) % 10, W / 2, H * 0.48, k, 1, t, t * 6, false); K.letra(c, 'TUDO SE TRANSFORMA!', W / 2, H * 0.6, 32, '#ffd166', W - 30); if (ft > 2.5) K.botao(c, 'segue', W / 2, H * 0.78, 42, '▶️', { brilha: true }); }
  };
  S.api = function () { return { p: p, segs: segs, maus: maus, chefe: chefe, fase: fase, fimX: fimX, terra: terra, energia: energia, FORMAS: FORMAS, IDX: IDX, PEDE: PEDE, troca: troca, oficina: oficina }; };
  G.scenes.megatroca = S;
})();
