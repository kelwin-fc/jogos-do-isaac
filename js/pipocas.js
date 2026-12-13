/* O Inventor e os Pipocas.
   Ditado do Isaac (2026-12-13): "Quero fazer um jogo dos Minions, que nós somos o Gru e temos
   pistolas, estamos contra os Minions e temos que lhes disparar, mas tem que ser difícil
   disparar, para eles ficarem outra vez Minions, mas são os Minions roxos. E estão lá todos
   os personagens. E no final nunca acaba."
   Os Minions e o Gru "têm dono", por isso tudo aqui é nosso:
   - os PIPOCAS: bolinhas de pelo amarelas, com duas antenas de pompom e uma língua inventada;
   - uma poção roxa deixou muitos ROXOS MALUCOS: despenteados, aos saltos, a fazer asneiras;
   - nós somos O INVENTOR: bata branca, caracóis cor de laranja, laço verde e o Raio Amarelo,
     uma pistola que CURA. Cada roxo precisa de vários acertos, salta e foge: é difícil.
   - também lá estão as três meninas (Rita, Tina e Lili), o cão-monstro Fofão e o velhinho
     Professor Bolota.
   Ninguém se magoa: os roxos só ficam tontos e voltam a ser amarelos. As zonas (fábrica,
   cidade, laboratório, lua) repetem-se cada vez mais difíceis e o jogo NUNCA acaba. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const S = {};
  const TAU = Math.PI * 2;

  /* ---------- ajudas ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
  function semente(i, k) { const s = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return s - Math.floor(s); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pega(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2400); }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill(); }
  function elipse(c, x, y, rx, ry, cor) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = cor; c.fill(); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function emo(c, ch, x, y, size) {
    c.font = Math.round(size) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(ch, x, y);
  }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, t) {
    const A = hex(a), B = hex(b);
    const r = Math.round(A[0] + (B[0] - A[0]) * t), g = Math.round(A[1] + (B[1] - A[1]) * t), bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function ativo() { return typeof document !== 'undefined' && document.body.classList.contains('scene-pipocas'); }

  // a zona segura do ecrã (o entalhe do iPhone)
  let sonda = null;
  function seguro() {
    if (typeof document === 'undefined' || !document.body || typeof getComputedStyle === 'undefined') return { t: 0, r: 0, b: 0, l: 0 };
    if (!sonda) {
      sonda = document.createElement('div');
      sonda.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(sonda);
    }
    const cs = getComputedStyle(sonda);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  }

  /* ---------- vozes ---------- */
  const PIPOCA_DIZ = ['Pipo-pa!', 'Bubi bu!', 'Tchiki tchiki!', 'Lalá popó!', 'Obrigadiii!', 'Bapi bapi!', 'Pipocaaa!', 'Tutu lalá!'];
  const ROXO_DIZ = ['Brrrlah!', 'Nhé nhé nhé!', 'Ruuuxo!', 'Blublublu!', 'Uga buga!', 'Hihihi!'];
  const MENINAS_DIZ = ['Força, Inventor!', 'Mais um amarelo!', 'Boa pontaria!', 'Vamos salvar todos!', 'Que fofinho!'];
  let falaT = 0;
  function fala(txt, tom, fila) {
    if (!G.audio || !G.audio.fala) return;
    if (!fila && falaT > 0) return;
    falaT = 1.3;
    G.audio.fala(txt, !!fila, tom || 1.2);
  }

  /* ---------- as zonas (repetem-se para sempre) ---------- */
  const ZONAS = [
    { id: 'fabrica', nome: 'A FÁBRICA', emo: '🏭', g: 1500 },
    { id: 'cidade', nome: 'A CIDADE', emo: '🏙️', g: 1500 },
    { id: 'lab', nome: 'O LABORATÓRIO', emo: '🧪', g: 1500 },
    { id: 'lua', nome: 'A LUA', emo: '🌙', g: 820 }
  ];
  const ZW = 3600;          // largura de cada zona (unidades do mundo)
  const CHAVE = 'isaacPipocasSalvos';

  /* ---------- o estado ---------- */
  let k = 1, VW = 800, VH = 400, GY = 300;   // escala, vista em unidades do mundo, chão
  let sa = { t: 0, r: 0, b: 0, l: 0 };
  let tempo, zona, volta, nivel, camx;
  let p;                    // o Inventor
  let roxos, raios, gelatinas, bolhas, parts, falas, seguidores, npcs;
  let curados, precisa, chefeVeio, festa, fade, salvos, recorde;
  let held = {}, just = {}, toques = {}, botoes = [];

  function guardado() { try { return parseInt(localStorage.getItem(CHAVE), 10) || 0; } catch (e) { return 0; } }
  function guarda() { try { localStorage.setItem(CHAVE, String(salvos)); } catch (e) { /* sem guardar */ } }

  function dif() { return Math.min(2.4, 1 + nivel * 0.12); }   // cada zona fica mais difícil

  S.enter = function () {
    tempo = 0; zona = 0; volta = 1; nivel = 0; festa = 0; fade = null;
    held = {}; just = {}; toques = {}; botoes = [];
    salvos = guardado(); recorde = salvos;
    seguidores = [];
    p = { x: 160, y: 0, vx: 0, vy: 0, dir: 1, arma: 1, judo: 0,   // começa com DUAS pistolas (pedido do Isaac)
      chao: true, mira: 0, cool: 0, disparo: 0, pegajoso: 0, triplo: 0, superSalto: 0, anda: 0 };
    medidas();
    novaZona();
    ligaToques();
    banner('🧪 O INVENTOR E OS PIPOCAS 🟡', 2800);
    setTimeout(function () {
      if (ativo()) fala('Os Pipocas beberam a poção roxa! Vamos curá-los com o Raio Amarelo!', 1.0, true);
    }, 700);
  };
  S.exit = function () {
    desligaToques();
    if (G.audio && G.audio.engineSet) G.audio.engineSet(0);
  };

  function medidas() {
    const W = G.W || 800, H = G.H || 400;
    k = clamp(Math.min(W / 640, H / 400), 0.7, 1.5);
    VW = W / k; VH = H / k;
    GY = VH - Math.max(118, VH * 0.2);
    sa = seguro();
  }

  function novaZona() {
    const z = ZONAS[zona];
    roxos = []; raios = []; gelatinas = []; bolhas = []; parts = []; falas = [];
    curados = 0; chefeVeio = false; festa = 0;
    precisa = 5 + Math.min(10, nivel * 2);
    p.x = 160; p.y = GY; p.vx = 0; p.vy = 0; p.chao = true; p.pegajoso = 0;
    seguidores.forEach(function (s, i) { s.x = p.x - 40 - i * 26; s.y = GY; s.vy = 0; });
    npcs = [
      { tipo: 'prof', x: 520, dado: false, salta: 0 },
      { tipo: 'meninas', x: ZW * 0.42, dado: false, salta: 0, viva: 0 },
      { tipo: 'cao', x: ZW * 0.7, dado: false, salta: 0 }
    ];
    camx = 0;
    if (G.audio) G.audio.tema = 'pipocas ' + z.id;
    banner(z.emo + ' ' + z.nome + (volta > 1 ? ' · VOLTA ' + volta : ''), 2400);
  }

  /* ---------- os roxos ---------- */
  const TIPOS = {
    saltitao: { hp: 3, r: 22, vel: 90, nome: 'saltitão' },
    corredor: { hp: 3, r: 20, vel: 190, nome: 'corredor' },
    voador: { hp: 4, r: 21, vel: 110, nome: 'voador' },
    palhaco: { hp: 4, r: 24, vel: 80, nome: 'palhaço' },
    chefe: { hp: 14, r: 58, vel: 120, nome: 'Roxão' }
  };
  function novoRoxo(tipo) {
    const T = TIPOS[tipo], d = dif();
    let x;
    for (let i = 0; i < 8; i++) {
      x = p.x + (Math.random() < 0.6 ? 1 : -1) * (VW * 0.55 + rnd(60, 360));
      if (x > 80 && x < ZW - 80) break;
    }
    x = clamp(x, 80, ZW - 80);
    const hp = tipo === 'chefe' ? T.hp + nivel * 3 : T.hp + Math.floor(nivel / 2);
    const r = {
      tipo: tipo, x: x, y: tipo === 'voador' ? GY - 150 : GY, vx: 0, vy: 0, chao: tipo !== 'voador',
      r: T.r, hp: hp, hpMax: hp, vel: T.vel * (0.85 + 0.3 * Math.random()) * Math.min(1.8, d),
      dir: -1, saltaT: rnd(0.4, 1.6), asneiraT: rnd(2, 5), tonto: 0, cura: 0, viu: {}, fase: Math.random() * TAU,
      alvoX: x, pensaT: 0, falaT: rnd(3, 8), hit: 0, seed: Math.floor(Math.random() * 1000)
    };
    poeForma(r, tipo === 'chefe');
    roxos.push(r);
    return r;
  }
  // cada um tem a sua forma: uns altos, outros largos, outros redondos; um olho ou dois
  function poeForma(o, chefe) {
    const f = chefe ? 1 : Math.floor(semente(o.seed, 8) * 3);
    o.forma = f;
    o.rx = o.r * (f === 0 ? 0.78 : f === 1 ? 1.22 : 1);
    o.ry = o.r * (f === 0 ? 1.38 : f === 1 ? 0.95 : 1.05);
    o.olhos = chefe ? 2 : (semente(o.seed, 9) < 0.45 ? 1 : 2);
  }
  function escolheTipo() {
    const v = Math.random();
    if (nivel === 0) return v < 0.5 ? 'saltitao' : v < 0.8 ? 'corredor' : 'voador';
    return v < 0.32 ? 'saltitao' : v < 0.55 ? 'corredor' : v < 0.78 ? 'voador' : 'palhaco';
  }
  function maxAtivos() { return Math.min(6, 3 + Math.floor(nivel / 2)); }

  function poeRoxos(dt) {
    if (festa > 0 || fade) return;
    const vivos = roxos.filter(function (r) { return r.cura === 0; }).length;
    if (curados >= precisa) {
      if (!chefeVeio && vivos === 0) {
        chefeVeio = true;
        novoRoxo('chefe');
        G.shake = 0.5; sfx('roar');
        banner('👑 CHEGOU O ROXÃO! Muitos raios!', 2600);
        fala('Cuidado! É o Roxão, o chefe dos roxos!', 1.0, true);
      }
      return;
    }
    const faltam = precisa - curados - vivos;
    if (faltam > 0 && vivos < maxAtivos() && Math.random() < dt * 1.4) novoRoxo(escolheTipo());
  }

  function atualizaRoxo(r, dt) {
    const d = dif(), g = ZONAS[zona].g;
    r.fase += dt;
    if (r.hit > 0) r.hit -= dt;
    if (r.cura > 0) {                 // a ficar amarelo outra vez
      r.cura += dt;
      r.vy += g * 0.3 * dt; r.y = Math.min(GY, r.y + r.vy * dt);
      if (Math.random() < dt * 30) brilho(r.x + rnd(-r.r, r.r), r.y - r.ry + rnd(-r.r, r.r), Math.random() < 0.5 ? '#ffe14d' : '#ffffff');
      if (r.cura > 1.0) { r.morto = true; viraPipoca(r); }
      return;
    }
    if (r.tonto > 0) {
      r.tonto -= dt;
      r.x += r.vx * dt; r.vx *= Math.pow(0.02, dt);
    } else {
      // pensar: aproximar-se um bocadinho do Inventor mas não demasiado, e fugir de lado
      r.pensaT -= dt;
      if (r.pensaT <= 0) {
        r.pensaT = rnd(0.6, 1.6) / Math.min(1.6, d);
        const lado = Math.random() < 0.5 ? -1 : 1;
        const longe = r.tipo === 'chefe' ? rnd(200, 360) : rnd(120, 380);
        r.alvoX = clamp(p.x + lado * longe, 60, ZW - 60);
      }
      const dx = r.alvoX - r.x;
      const v = r.vel * (r.tipo === 'corredor' ? 1 : 1);
      r.vx = Math.abs(dx) > 10 ? Math.sign(dx) * v : 0;
      r.x += r.vx * dt;
      if (r.vx) r.dir = Math.sign(r.vx);
    }
    r.x = clamp(r.x, 40, ZW - 40);
    if (r.tipo === 'voador') {
      const alvoY = GY - 120 - 60 * Math.sin(r.fase * 1.7 * Math.min(1.6, d));
      r.y += (alvoY - r.y) * Math.min(1, dt * 3);
    } else {
      r.vy += g * dt;
      r.y += r.vy * dt;
      if (r.y >= GY) {
        if (!r.chao && r.tipo === 'chefe' && r.vy > 300) { G.shake = 0.35; sfx('smash'); poeira(r.x, GY, 10); }
        if (r.judo) { r.judo = false; poeira(r.x, GY, 8); sfx('smash'); }
        r.y = GY; r.vy = 0; r.chao = true;
      }
      // saltar sem avisar (é por isso que é difícil acertar)
      r.saltaT -= dt;
      if (r.chao && r.saltaT <= 0 && r.tonto <= 0) {
        r.saltaT = (r.tipo === 'saltitao' ? rnd(0.5, 1.3) : rnd(1.2, 2.8)) / Math.min(1.7, d);
        salta(r, r.tipo === 'saltitao' ? rnd(520, 700) : r.tipo === 'chefe' ? rnd(560, 720) : rnd(380, 560));
      }
    }
    // fugir dos raios: quando vê um raio a chegar, às vezes salta ou foge
    const fuga = Math.min(0.62, 0.22 + nivel * 0.05) * (r.tipo === 'chefe' ? 1.2 : 1);
    raios.forEach(function (b) {
      if (r.viu[b.id]) return;
      const vem = (b.vx > 0 && b.x < r.x) || (b.vx < 0 && b.x > r.x);
      if (vem && Math.abs(b.x - r.x) < 190 && Math.abs(b.y - (r.y - r.ry)) < 160) {
        r.viu[b.id] = true;
        if (r.tonto <= 0 && Math.random() < fuga) {
          if (r.tipo === 'voador') r.y -= rnd(-70, 70);
          else if (r.chao) salta(r, rnd(450, 620));
          else r.x += Math.sign(b.vx) * 30;
        }
      }
    });
    // asneiras
    r.asneiraT -= dt;
    if (r.asneiraT <= 0) {
      r.asneiraT = rnd(2.5, 5.5) / Math.min(1.5, d);
      if ((r.tipo === 'palhaco' || r.tipo === 'chefe') && Math.abs(p.x - r.x) < VW * 0.8) atiraGelatina(r);
      else papelada(r);
    }
    r.falaT -= dt;
    if (r.falaT <= 0) { r.falaT = rnd(5, 10); poeFala(r, pega(ROXO_DIZ), 1.6); }
    // encostar no Inventor: faz cócegas (empurra-o um bocadinho, nada mais)
    if (r.tonto <= 0 && Math.abs(r.x - p.x) < r.r + 14 && Math.abs((r.y - r.ry) - (p.y - 40)) < r.r + 36) {
      p.vx = Math.sign(p.x - r.x || 1) * 340; p.empurra = 0.25;
      r.vx = -p.vx * 0.5; r.tonto = 0.25;
      if (!p.cocegasT || p.cocegasT <= 0) { poeFala(p, 'Hihi! Cócegas não!', 1.4); sfx('giggle'); p.cocegasT = 1.5; }
    }
  }
  function salta(o, v) { o.vy = -v; o.chao = false; }

  function atiraGelatina(r) {
    const alvo = p.x + p.vx * 0.4;
    const t = 1.0;
    gelatinas.push({ x: r.x, y: r.y - r.ry * 1.6, vx: (alvo - r.x) / t, vy: -ZONAS[zona].g * 0.5 * t * 0.9, vida: 3, gira: 0 });
    poeFala(r, 'Gelatina!', 1.2);
    sfx('boing');
  }
  function papelada(r) {
    for (let i = 0; i < 8; i++) parts.push({ x: r.x, y: r.y - r.ry * 2, vx: rnd(-160, 160), vy: rnd(-380, -160), vida: 1.4, cor: pega(['#ffffff', '#f6e58d', '#b8e994', '#fab1a0']), tipo: 'papel', rot: Math.random() * TAU });
    sfx('pop');
  }

  /* ---------- curar ---------- */
  function acerta(r, b) {
    r.hp -= b.forca || 1;
    r.hit = 0.15; r.tonto = r.tipo === 'chefe' ? 0.25 : 0.45;
    r.vx = Math.sign(b.vx || 1) * 160;
    for (let i = 0; i < 6; i++) brilho(b.x, b.y, '#fff27a');
    sfx('zap');
    if (r.hp <= 0) {
      r.cura = 0.001; r.vy = -260; r.tonto = 0;
      sfx('magia');
    }
  }
  function viraPipoca(r) {
    curados++; salvos++; guarda();
    if (G.addStars) G.addStars(r.tipo === 'chefe' ? 5 : 1);
    sfx('tada');
    const s = { x: r.x, y: GY, vy: -380, r: r.tipo === 'chefe' ? 40 : r.r, chefe: r.tipo === 'chefe', fase: Math.random() * TAU, falaT: rnd(4, 9), salta: 0, seed: r.seed };
    poeForma(s, s.chefe);
    seguidores.unshift(s);
    while (seguidores.length > 14) {   // os mais antigos vão descansar para casa (o contador continua)
      const v = seguidores.pop();
      parts.push({ x: v.x, y: v.y - 20, vx: 0, vy: -60, vida: 1.2, tipo: 'txt', txt: '👋', cor: '#fff' });
    }
    poeFala(s, pega(PIPOCA_DIZ), 1.8);
    fala(pega(PIPOCA_DIZ), 1.9);
    for (let i = 0; i < 18; i++) brilho(r.x + rnd(-30, 30), r.y - 30 + rnd(-30, 30), pega(['#ffe14d', '#ffffff', '#ffb703']));
    const men = npcs[1];
    if (Math.abs(men.x - p.x) < VW) { men.viva = 1.2; if (Math.random() < 0.4) poeFala(men, pega(MENINAS_DIZ), 1.8); }
    if (r.tipo === 'chefe') {
      festa = 3.4;
      banner('🎉 O ROXÃO VOLTOU A SER AMARELO! 🎉', 3000);
      fala('Conseguimos! Toda a zona está amarela outra vez!', 1.0, true);
      for (let i = 0; i < 60; i++) parts.push({ x: p.x + rnd(-VW / 2, VW / 2), y: GY - VH * 0.8, vx: rnd(-60, 60), vy: rnd(0, 120), vida: 3, cor: pega(['#ffe14d', '#ff6b6b', '#4ecdc4', '#ffffff', '#a29bfe']), tipo: 'papel', rot: Math.random() * TAU });
    }
  }

  /* ---------- o Inventor ---------- */
  const MIRAS = [0, 0.42, 0.85];    // a direito, inclinado, bem para cima
  // as armas do Inventor: 0 = uma pistola comprida, 1 = duas pistolas, 2 = judo
  const ARMAS = ['🔫', '🔫🔫', '🥋'];
  const ARMA_NOME = ['UMA PISTOLA', 'DUAS PISTOLAS', 'JUDO!'];
  function dispara() {
    if (p.cool > 0) return;
    if (p.arma === 2) { judo(); return; }
    p.cool = p.arma === 1 ? 0.42 : 0.32; p.disparo = 0.12;
    const a = MIRAS[p.mira];
    const canos = p.arma === 1 ? [-6, 8] : [0];    // com duas pistolas saem dois raios
    canos.forEach(function (dy) {
      const ox = p.x + p.dir * 66 * Math.cos(a), oy = p.y - 50 + dy - 66 * Math.sin(a);
      const angs = p.triplo > 0 ? [a - 0.16, a, a + 0.16] : [a];
      angs.forEach(function (aa) {
        raios.push({ id: ++raioId, x: ox, y: oy, vx: p.dir * 820 * Math.cos(aa), vy: -820 * Math.sin(aa), vida: 0.85, forca: 1 });
      });
    });
    sfx('pew');
  }
  // judo: agarrar o roxo que está mesmo ao pé e atirá-lo por cima do ombro (fica tonto, não se magoa)
  function judo() {
    p.cool = 0.55; p.judo = 0.45;
    let alvo = null, md = 1e9;
    roxos.forEach(function (r) {
      if (r.cura > 0) return;
      const dx = r.x - p.x, dy = (r.y - r.ry) - (p.y - 45);
      const frente = dx * p.dir > -20;
      const alcance = r.tipo === 'chefe' ? 110 : 80;
      if (frente && Math.abs(dx) < alcance && Math.abs(dy) < 70 + r.ry) { const d = Math.abs(dx); if (d < md) { md = d; alvo = r; } }
    });
    if (!alvo) { sfx('whoosh'); poeFala(p, 'Hai-ya!', 0.8); return; }
    acerta(alvo, { x: alvo.x, y: alvo.y - alvo.ry, vx: -p.dir, forca: 2 });
    if (alvo.cura === 0) {
      alvo.vx = -p.dir * (alvo.tipo === 'chefe' ? 160 : 300);
      alvo.vy = alvo.tipo === 'chefe' ? -380 : -560; alvo.chao = false;
      alvo.tonto = alvo.tipo === 'chefe' ? 0.6 : 1.3; alvo.judo = true;
    }
    poeFala(p, pega(['Ippon!', 'Hai-ya!', 'Judo!']), 1.0);
    sfx('kick'); G.shake = 0.15;
  }
  let raioId = 0;

  function atualizaInventor(dt) {
    const z = ZONAS[zona];
    const esq = held.esq || (G.input && G.input.isHeld('left'));
    const dir = held.dir || (G.input && G.input.isHeld('right'));
    const salto = just.salto || (G.input && G.input.justPressed('jump'));
    const fogo = held.fogo || (G.input && G.input.isHeld('fire'));
    const mira = just.mira || (G.input && (G.input.justPressed('horn') || G.input.justPressed('chama')));
    const lento = p.pegajoso > 0 ? 0.45 : 1;
    let quer = 0;
    if (esq) quer -= 1;
    if (dir) quer += 1;
    if (p.empurra > 0) p.empurra -= dt;
    else p.vx = quer * 270 * lento;
    if (quer) p.dir = quer;
    p.x = clamp(p.x + p.vx * dt, 30, ZW - 30);
    if (quer) p.anda += dt * 10;
    if (salto && p.chao) { salta(p, (z.id === 'lua' ? 560 : 640) * (p.superSalto > 0 ? 1.3 : 1) * (p.pegajoso > 0 ? 0.75 : 1)); sfx('hop'); }
    p.vy += z.g * dt; p.y += p.vy * dt;
    if (p.y >= GY) { p.y = GY; p.vy = 0; p.chao = true; }
    if (mira) { p.mira = (p.mira + 1) % MIRAS.length; sfx('clic'); }
    if (just.arma || (G.input && G.input.justPressed('campo'))) {
      p.arma = (p.arma + 1) % ARMAS.length; p.cool = 0.15;
      banner(ARMAS[p.arma] + ' ' + ARMA_NOME[p.arma], 1200); sfx('clic');
    }
    if (p.judo > 0) p.judo -= dt;
    if (p.cool > 0) p.cool -= dt;
    if (p.disparo > 0) p.disparo -= dt;
    if (fogo) dispara();
    ['pegajoso', 'triplo', 'superSalto', 'cocegasT'].forEach(function (n) { if (p[n] > 0) p[n] -= dt; });
  }

  /* ---------- os amigos (Pipocas curados) ---------- */
  function atualizaSeguidores(dt) {
    const g = ZONAS[zona].g;
    seguidores.forEach(function (s, i) {
      const alvo = p.x - p.dir * (52 + i * 36);
      const dx = alvo - s.x;
      if (Math.abs(dx) > 6) s.x += Math.sign(dx) * Math.min(Math.abs(dx), (Math.abs(dx) > 200 ? 420 : 240) * dt);
      s.vy = (s.vy || 0) + g * dt; s.y += s.vy * dt;
      if (s.y >= GY) {
        s.y = GY; s.vy = 0;
        if (Math.abs(dx) > 14 || festa > 0 || Math.random() < dt * 0.4) s.vy = -rnd(150, festa > 0 ? 520 : 260);
      }
      s.fase += dt;
      s.falaT -= dt;
      if (s.falaT <= 0) { s.falaT = rnd(6, 14); poeFala(s, pega(PIPOCA_DIZ), 1.6); }
    });
    // ajudam: de vez em quando um amigo atira uma bolha de cócegas amarela
    ajudaT -= dt;
    if (ajudaT <= 0 && seguidores.length) {
      ajudaT = Math.max(2.6, 5 - seguidores.length * 0.12);
      let alvo = null, md = 520;
      roxos.forEach(function (r) { if (r.cura === 0) { const d = Math.abs(r.x - p.x); if (d < md) { md = d; alvo = r; } } });
      if (alvo) {
        const s = pega(seguidores);
        bolhas.push({ x: s.x, y: s.y - s.r * 1.5, alvo: alvo, vida: 3, vx: 0, vy: -120 });
        poeFala(s, 'Bubi bu!', 1.0);
        sfx('pop');
      }
    }
  }
  let ajudaT = 4;

  /* ---------- os outros personagens ---------- */
  function atualizaNpcs(dt) {
    npcs.forEach(function (n) {
      if (n.salta > 0) n.salta -= dt;
      if (n.viva > 0) n.viva -= dt;
      const perto = Math.abs(n.x - p.x) < 80;
      if (n.tipo === 'prof' && perto && !n.dado) {
        n.dado = true; n.salta = 1; p.triplo = 14;
        banner('⚡ RAIO TRIPLO do Professor Bolota!', 2400);
        poeFala(n, 'Experimenta o raio triplo!', 2.4);
        fala('Experimenta o meu raio triplo, Inventor!', 0.8, true);
        sfx('magia');
      }
      if (n.tipo === 'cao' && perto && !n.dado) {
        n.dado = true; n.salta = 1.5; p.superSalto = 14;
        banner('🐾 O Fofão deu-te SUPER SALTO!', 2400);
        poeFala(n, 'Au au! Slurp!', 2);
        fala('Au au! Slurp!', 0.7, true);
        sfx('uivo');
      }
      if (n.tipo === 'meninas' && perto && !n.dado) {
        n.dado = true; n.viva = 2;
        poeFala(n, 'Olá, Inventor! Força!', 2.2);
        fala('Olá, Inventor! Nós ajudamos a contar!', 1.6, true);
      }
    });
  }

  /* ---------- falas em balões ---------- */
  function poeFala(o, txt, dur) { falas = falas.filter(function (f) { return f.o !== o; }); falas.push({ o: o, txt: txt, t: dur || 1.8 }); }

  /* ---------- partículas ---------- */
  function brilho(x, y, cor) { parts.push({ x: x, y: y, vx: rnd(-140, 140), vy: rnd(-200, 40), vida: rnd(0.4, 0.8), cor: cor, tipo: 'brilho' }); }
  function poeira(x, y, n) { for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-40, 40), y: y, vx: rnd(-120, 120), vy: rnd(-120, -20), vida: 0.6, cor: 'rgba(200,200,200,0.8)', tipo: 'brilho' }); }

  /* ---------- update ---------- */
  S.update = function (dt, t) {
    if (!p) return;
    dt = Math.min(dt, 1 / 20);
    tempo += dt;
    if ((G.W / k) !== VW || (G.H / k) !== VH) { const gy0 = GY; medidas(); if (gy0 !== GY) ajustaChao(gy0); }
    if (falaT > 0) falaT -= dt;

    if (fade) {
      fade.t += dt;
      if (!fade.feito && fade.t >= 0.6) {
        fade.feito = true;
        nivel++; zona = (zona + 1) % ZONAS.length;
        if (zona === 0) volta++;
        novaZona();
      }
      if (fade.t >= 1.2) fade = null;
    }

    atualizaInventor(dt);
    poeRoxos(dt);
    roxos.forEach(function (r) { atualizaRoxo(r, dt); });
    roxos = roxos.filter(function (r) { return !r.morto; });
    atualizaSeguidores(dt);
    atualizaNpcs(dt);

    // raios
    raios.forEach(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt;
      if (b.y > GY) b.vida = 0;
      for (let i = 0; i < roxos.length; i++) {
        const r = roxos[i];
        if (r.cura > 0) continue;
        if (Math.pow((b.x - r.x) / (r.rx + 4), 2) + Math.pow((b.y - (r.y - r.ry - 6)) / (r.ry + 4), 2) < 1) { acerta(r, b); b.vida = 0; break; }
      }
    });
    raios = raios.filter(function (b) { return b.vida > 0; });
    // bolhas de cócegas dos amigos (vão devagar atrás do roxo)
    bolhas.forEach(function (b) {
      b.vida -= dt;
      const r = b.alvo;
      if (!r || r.cura > 0 || r.morto) { b.vida = 0; return; }
      const dx = r.x - b.x, dy = (r.y - r.ry) - b.y, d = Math.hypot(dx, dy) || 1;
      b.vx += dx / d * 520 * dt; b.vy += dy / d * 520 * dt;
      const v = Math.hypot(b.vx, b.vy), vmax = 240;
      if (v > vmax) { b.vx *= vmax / v; b.vy *= vmax / v; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (d < r.r + 6) { acerta(r, { x: b.x, y: b.y, vx: b.vx, forca: 1 }); b.vida = 0; sfx('pop'); }
    });
    bolhas = bolhas.filter(function (b) { return b.vida > 0; });
    // gelatina dos roxos: só deixa o Inventor pegajoso e lento um bocadinho
    gelatinas.forEach(function (gl) {
      gl.vy += ZONAS[zona].g * 0.5 * dt;
      gl.x += gl.vx * dt; gl.y += gl.vy * dt; gl.vida -= dt; gl.gira += dt * 8;
      if (dist(gl.x, gl.y, p.x, p.y - 40) < 34) {
        gl.vida = 0; p.pegajoso = 1.8;
        poeFala(p, 'Blé! Gelatina!', 1.4); sfx('splash');
        for (let i = 0; i < 8; i++) parts.push({ x: gl.x, y: gl.y, vx: rnd(-150, 150), vy: rnd(-200, 0), vida: 0.6, cor: '#9b59b6', tipo: 'brilho' });
      } else if (gl.y > GY) {
        gl.vida = 0;
        for (let i = 0; i < 5; i++) parts.push({ x: gl.x, y: GY, vx: rnd(-90, 90), vy: rnd(-120, -20), vida: 0.5, cor: '#9b59b6', tipo: 'brilho' });
      }
    });
    gelatinas = gelatinas.filter(function (gl) { return gl.vida > 0; });

    parts.forEach(function (q) {
      q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.tipo === 'papel') { q.vy += 300 * dt; q.vx *= Math.pow(0.4, dt); q.rot += dt * 5; if (q.y > GY) { q.y = GY; q.vy = 0; q.vx = 0; } }
      else if (q.tipo === 'brilho') q.vy += 400 * dt;
    });
    parts = parts.filter(function (q) { return q.vida > 0; });
    falas.forEach(function (f) { f.t -= dt; });
    falas = falas.filter(function (f) { return f.t > 0; });

    if (festa > 0) {
      festa -= dt;
      if (Math.random() < dt * 10) brilho(p.x + rnd(-VW / 2, VW / 2), GY - rnd(50, VH * 0.6), pega(['#ffe14d', '#ffffff']));
      if (festa <= 0 && !fade) fade = { t: 0, feito: false };
    }

    camx = clamp(p.x - VW * 0.4, 0, ZW - VW);
    if (ZW - VW < 0) camx = 0;
    just = {};
  };
  function ajustaChao(gy0) {
    const d = GY - gy0;
    [p].concat(roxos, seguidores).forEach(function (o) { if (o) o.y += d; });
  }

  /* ---------- toques (botões desenhados no canvas) ---------- */
  let cvEl = null;
  function onDown(e) { if (!ativo()) return; if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, { x: e.clientX, y: e.clientY }); }
  function onUp(e) { if (!ativo()) return; toqueUp(e.pointerId == null ? 1 : e.pointerId); }
  function ligaToques() {
    if (typeof document === 'undefined' || cvEl) return;
    cvEl = document.getElementById('game');
    if (!cvEl) return;
    cvEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function desligaToques() {
    if (!cvEl) return;
    cvEl.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    cvEl = null;
  }
  function toqueDown(id, pt) {
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (dist(pt.x, pt.y, b.x, b.y) <= b.r * 1.15) {
        toques[id] = b.nome; held[b.nome] = true; just[b.nome] = true;
        return;
      }
    }
    // tocar num amigo: ele fala na língua dele
    const wx = pt.x / k + camx, wy = pt.y / k;
    for (let i = 0; i < seguidores.length; i++) {
      const s = seguidores[i];
      if (dist(wx, wy, s.x, s.y - s.r) < s.r + 16) { poeFala(s, pega(PIPOCA_DIZ), 1.6); fala(pega(PIPOCA_DIZ), 1.9, true); s.vy = -300; return; }
    }
    npcs.forEach(function (n) {
      if (Math.abs(wx - n.x) < 60 && wy > GY - 120 && wy < GY + 20) {
        n.salta = 1;
        if (n.tipo === 'cao') { poeFala(n, 'Au au!', 1.4); fala('Au au!', 0.7, true); }
        else if (n.tipo === 'prof') { poeFala(n, 'Bom trabalho, rapaz!', 1.8); fala('Bom trabalho, rapaz!', 0.8, true); }
        else { n.viva = 1.5; const tx = pega(MENINAS_DIZ); poeFala(n, tx, 1.8); fala(tx, 1.6, true); }
      }
    });
  }
  function toqueUp(id) {
    const n = toques[id];
    if (n) held[n] = false;
    delete toques[id];
  }

  /* =====================================================================
     DESENHO
     ===================================================================== */
  function fofo(c, x, y, r, cor, n, maluco, t, seed) {
    circ(c, x, y, r, cor);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (seed || 0);
      const off = maluco ? r * (0.86 + 0.2 * Math.sin(t * 7 + i * 1.7)) : r * 0.86;
      circ(c, x + Math.cos(a) * off, y + Math.sin(a) * off, r * (maluco ? 0.22 + 0.14 * semente(seed + i, 2) : 0.24), cor);
    }
    if (maluco) {   // pelo todo despenteado
      c.fillStyle = cor;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.95 + i / 6 * Math.PI * 0.9 + 0.2 * Math.sin(t * 5 + i);
        const l = r * (1.25 + 0.35 * semente(seed + i, 3));
        c.beginPath();
        c.moveTo(x + Math.cos(a - 0.18) * r * 0.9, y + Math.sin(a - 0.18) * r * 0.9);
        c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        c.lineTo(x + Math.cos(a + 0.18) * r * 0.9, y + Math.sin(a + 0.18) * r * 0.9);
        c.fill();
      }
    }
  }

  // o corpo dos Pipocas: oval (alto, largo ou redondo) com um pelinho à volta
  function corpo(c, x, y, rx, ry, r, cor, maluco, t, seed) {
    elipse(c, x, y, rx, ry, cor);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (seed || 0);
      const w = maluco ? 0.95 + 0.1 * Math.sin(t * 7 + i * 1.7) : 0.95;
      circ(c, x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w, r * (maluco ? 0.14 + 0.1 * semente(seed + i, 2) : 0.15), cor);
    }
    if (maluco) {   // pelo todo despenteado em cima
      c.fillStyle = cor;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.92 + i / 6 * Math.PI * 0.84 + 0.2 * Math.sin(t * 5 + i);
        const l = 1.2 + 0.3 * semente(seed + i, 3);
        c.beginPath();
        c.moveTo(x + Math.cos(a - 0.16) * rx * 0.9, y + Math.sin(a - 0.16) * ry * 0.9);
        c.lineTo(x + Math.cos(a) * rx * l, y + Math.sin(a) * ry * l);
        c.lineTo(x + Math.cos(a + 0.16) * rx * 0.9, y + Math.sin(a + 0.16) * ry * 0.9);
        c.fill();
      }
    }
  }

  // um Pipoca (amarelo) ou um Roxo Maluco; q = 0 roxo, 1 amarelo (pelo meio quando está a curar)
  // uns são altos, outros largos, outros redondos; uns têm um olho grande, outros dois;
  // todos têm calças de trabalho com alças (laranja nos Pipocas, cinzentas e rotas nos roxos)
  function desenhaBicho(c, o, t, q, dir, opc) {
    const r = o.r, x = o.x, base = o.y, rx = o.rx || r, ry = o.ry || r;
    const roxo = q < 0.5;
    const cor = mix('#8e44ad', '#ffd23f', q), escuro = mix('#5b2c6f', '#e0a800', q);
    const bate = Math.sin((o.fase || 0) * 10) * (o.chao === false || o.vy ? 0 : 1);
    const cy = base - ry - 6 + (opc && opc.voa ? 0 : Math.abs(bate) * -2);
    const seed = o.seed || 0;
    c.save();
    c.globalAlpha = 0.18; elipse(c, x, GY + 2, rx * 0.9, r * 0.2, '#000'); c.globalAlpha = 1;
    // sapatos
    const sap = roxo ? '#3d1450' : '#4a2b0f';
    c.fillStyle = escuro; c.fillRect(x - rx * 0.42, cy + ry * 0.8, r * 0.16, base - 4 - (cy + ry * 0.8)); c.fillRect(x + rx * 0.3, cy + ry * 0.8, r * 0.16, base - 4 - (cy + ry * 0.8));
    elipse(c, x - rx * 0.38, base - 4, r * 0.28, r * 0.15, sap);
    elipse(c, x + rx * 0.38, base - 4, r * 0.28, r * 0.15, sap);
    if (opc && opc.voa) {   // os voadores têm uma hélice de brincar
      c.strokeStyle = '#555'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, cy - ry); c.lineTo(x, cy - ry - r * 0.55); c.stroke();
      elipse(c, x, cy - ry - r * 0.55, Math.abs(r * 1.1 * Math.cos(t * 30)), 4, '#e74c3c');
    }
    // braços
    c.strokeStyle = escuro; c.lineWidth = Math.max(3, r * 0.13); c.lineCap = 'round';
    const ab = roxo ? Math.sin(t * 9 + seed) * 0.8 : (opc && opc.festa ? Math.sin(t * 12) * 0.6 : 0.3);
    c.beginPath(); c.moveTo(x - rx * 0.9, cy + ry * 0.1); c.lineTo(x - rx * 0.9 - r * 0.5, cy - ab * r * 0.5); c.stroke();
    c.beginPath(); c.moveTo(x + rx * 0.9, cy + ry * 0.1); c.lineTo(x + rx * 0.9 + r * 0.5, cy + ab * r * 0.5); c.stroke();
    // antenas de pompom (a marca dos Pipocas)
    c.lineWidth = Math.max(2, r * 0.08);
    const ba = Math.sin(t * 6 + seed) * r * 0.15, ty = cy - ry * 0.85, topo = cy - ry - r * 0.6;
    c.beginPath(); c.moveTo(x - rx * 0.25, ty); c.quadraticCurveTo(x - rx * 0.4, topo + r * 0.2, x - rx * 0.5 + ba, topo); c.stroke();
    c.beginPath(); c.moveTo(x + rx * 0.25, ty); c.quadraticCurveTo(x + rx * 0.4, topo + r * 0.2, x + rx * 0.5 - ba, topo); c.stroke();
    const pom = roxo ? '#7CFC00' : '#ff8c42';
    circ(c, x - rx * 0.5 + ba, topo, r * 0.16, pom);
    circ(c, x + rx * 0.5 - ba, topo, r * 0.16, pom);
    // corpo
    corpo(c, x, cy, rx, ry, r, cor, roxo, t, seed);
    // calças de trabalho com alças
    const calca = roxo ? '#57606f' : '#ff8c42', calca2 = roxo ? '#3d434d' : '#e8702a';
    const cint = cy + ry * 0.22;
    c.save();
    c.beginPath(); c.ellipse(x, cy, rx * 1.02, ry * 1.02, 0, 0, TAU); c.clip();
    c.fillStyle = calca; c.fillRect(x - rx * 1.1, cint, rx * 2.2, ry * 1.2);
    c.fillRect(x - rx * 0.4, cint - ry * 0.28, rx * 0.8, ry * 0.3);          // peitilho
    c.fillStyle = calca2; c.fillRect(x - rx * 1.1, cint - 1, rx * 2.2, 3);
    if (roxo) { c.fillStyle = cor; circ(c, x + rx * 0.4, cint + ry * 0.4, r * 0.1, cor); circ(c, x - rx * 0.5, cint + ry * 0.55, r * 0.08, cor); }   // remendos rotos
    c.restore();
    c.strokeStyle = calca; c.lineWidth = Math.max(2.5, r * 0.11);
    c.beginPath(); c.moveTo(x - rx * 0.32, cint - ry * 0.26); c.lineTo(x - rx * 0.62, cy - ry * 0.55); c.stroke();
    c.beginPath(); c.moveTo(x + rx * 0.32, cint - ry * 0.26); c.lineTo(x + rx * 0.62, cy - ry * 0.55); c.stroke();
    if (!roxo) {   // bolso com o P dos Pipocas
      c.fillStyle = calca2; rr(c, x - r * 0.2, cint - ry * 0.22, r * 0.4, r * 0.3, 3); c.fill();
      c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(r * 0.26) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('P', x, cint - ry * 0.22 + r * 0.16);
    }
    if (o.hit > 0) { c.globalAlpha = 0.6; elipse(c, x, cy, rx * 1.1, ry * 1.1, '#ffffff'); c.globalAlpha = 1; }
    // olhos: um olho grande ou dois
    const ey = cy - ry * 0.32, ol = dir * r * 0.08;
    const olhos = o.olhos || 2;
    const lista = olhos === 1 ? [[0, r * 0.34]] : [[-rx * 0.33, r * 0.23], [rx * 0.33, r * 0.23]];
    lista.forEach(function (e, i) {
      circ(c, x + e[0], ey, e[1], '#fff');
      c.strokeStyle = escuro; c.lineWidth = 1.5; c.beginPath(); c.arc(x + e[0], ey, e[1], 0, TAU); c.stroke();
      if (roxo) {
        const w1 = Math.sin(t * 8 + seed + i * 2) * e[1] * 0.3, w2 = Math.cos(t * 7 + i) * e[1] * 0.3;
        circ(c, x + e[0] + w1, ey + w2, e[1] * (i ? 0.35 : 0.55), '#111');
        c.strokeStyle = '#3d1450'; c.lineWidth = 2.5;   // sobrancelha maluca
        c.beginPath(); c.moveTo(x + e[0] - e[1], ey - e[1] * 1.3 + (i ? 4 : -2)); c.lineTo(x + e[0] + e[1], ey - e[1] * 1.3 + (i ? -3 : 4)); c.stroke();
      } else {
        circ(c, x + e[0] + ol, ey + 1, e[1] * 0.5, '#6d4c41');
        circ(c, x + e[0] + ol, ey + 1, e[1] * 0.28, '#111');
        circ(c, x + e[0] + ol + e[1] * 0.2, ey - e[1] * 0.2, e[1] * 0.15, '#fff');
      }
    });
    // boca
    const my = cy + ry * 0.02;
    c.strokeStyle = '#4a2b0f'; c.lineWidth = Math.max(2, r * 0.08);
    if (roxo) {
      c.beginPath(); c.moveTo(x - r * 0.3, my);
      for (let i = 1; i <= 6; i++) c.lineTo(x - r * 0.3 + i * r * 0.1, my + (i % 2 ? r * 0.09 : -r * 0.02));
      c.stroke();
      c.fillStyle = '#fff'; c.fillRect(x + r * 0.02, my - r * 0.01, r * 0.1, r * 0.1);
    } else {
      c.fillStyle = '#7a2e12';
      c.beginPath(); c.arc(x, my - r * 0.04, r * 0.2, 0.1 * Math.PI, 0.9 * Math.PI); c.fill();
    }
    if (opc && opc.panela) {   // o Roxão traz uma panela na cabeça como coroa
      const py = cy - ry - r * 0.05;
      c.fillStyle = '#95a5a6'; rr(c, x - r * 0.5, py - r * 0.3, r, r * 0.38, 6); c.fill();
      c.fillStyle = '#7f8c8d'; c.fillRect(x + r * 0.45, py - r * 0.18, r * 0.45, r * 0.1);
      c.fillStyle = '#bdc3c7'; c.fillRect(x - r * 0.58, py - r * 0.33, r * 1.16, r * 0.08);
    }
    if (opc && opc.tonto) {
      for (let i = 0; i < 3; i++) {
        const a = t * 6 + i * TAU / 3;
        emo(c, '⭐', x + Math.cos(a) * rx * 0.9, cy - ry - r * 0.45 + Math.sin(a) * r * 0.25, r * 0.45);
      }
    }
    c.restore();
  }

  // a pistola comprida do Raio Amarelo (desenhada a partir da mão)
  function pistola(c, escura) {
    c.fillStyle = escura ? '#3d4a57' : '#576574'; rr(c, 12, -7, 30, 12, 4); c.fill();          // corpo
    c.fillStyle = escura ? '#2d3640' : '#3d4a57'; c.fillRect(16, 3, 7, 9);                      // cabo
    c.fillStyle = escura ? '#7f8c8d' : '#a4b0be'; c.fillRect(40, -4, 22, 6);                    // cano comprido
    c.fillStyle = '#ffd23f'; c.fillRect(24, -5, 12, 3);                                         // luz amarela
    c.beginPath(); c.moveTo(60, -6); c.lineTo(68, -10); c.lineTo(68, 6); c.lineTo(60, 2); c.closePath(); c.fill();
  }

  // o Inventor: careca, sem bigode nem barba, casaco comprido preto e o ⚡ amarelo ao peito
  function desenhaInventor(c, t) {
    const x = p.x, y = p.y, d = p.dir;
    c.save();
    c.globalAlpha = 0.2; elipse(c, x, GY + 2, 26, 6, '#000'); c.globalAlpha = 1;
    c.translate(x, y); c.scale(d, 1);
    const passo = p.chao && Math.abs(p.vx) > 1 ? Math.sin(p.anda) * 6 : 0;
    const judo = p.arma === 2, golpe = p.judo > 0 ? p.judo / 0.45 : 0;
    if (golpe) c.rotate(-0.25 * Math.sin(golpe * Math.PI));
    const a = MIRAS[p.mira];
    // braço de trás (com a segunda pistola quando tem duas)
    if (p.arma === 1) {
      c.save(); c.translate(-2, -50); c.rotate(-a);
      c.fillStyle = '#1e272e'; rr(c, 0, -4, 16, 8, 4); c.fill();
      circ(c, 16, 0, 4, '#e0b58c');
      pistola(c, true);
      c.restore();
    }
    // pernas e botas pretas
    c.fillStyle = '#2f3640';
    c.fillRect(-10, -26, 8, 24 + passo * 0.3); c.fillRect(3, -26, 8, 24 - passo * 0.3);
    c.fillStyle = '#111'; rr(c, -12 + passo, -7, 15, 7, 3); c.fill(); rr(c, 1 - passo, -7, 15, 7, 3); c.fill();
    // casaco comprido preto
    c.fillStyle = '#1e272e'; c.strokeStyle = '#485460'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-15, -68); c.lineTo(16, -68); c.lineTo(22, -16); c.lineTo(-21, -16); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(1, -66); c.lineTo(1, -18); c.stroke();
    c.fillStyle = '#ffd23f';   // o ⚡ do Inventor
    c.beginPath(); c.moveTo(8, -60); c.lineTo(3, -51); c.lineTo(7, -51); c.lineTo(4, -43); c.lineTo(11, -54); c.lineTo(7, -54); c.closePath(); c.fill();
    if (judo) { c.fillStyle = '#f5f6fa'; c.fillRect(-19, -36, 40, 5); }   // cinto de judo
    // cabeça careca
    c.fillStyle = '#e0b58c'; c.fillRect(-4, -72, 9, 6);
    circ(c, 0, -82, 15, '#f2c79b');
    circ(c, -14, -81, 4, '#e8b088');   // orelha
    c.globalAlpha = 0.6; elipse(c, -4, -92, 6, 3, '#fff3e0'); c.globalAlpha = 1;   // careca a brilhar
    c.strokeStyle = '#3d2b1f'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -88); c.lineTo(9, -87); c.stroke();   // sobrancelha
    circ(c, 6, -83, 2.4, '#1b1b1b');
    circ(c, 14, -79, 3.2, '#e8b088');   // nariz redondo
    c.strokeStyle = '#7a3b1d'; c.lineWidth = 2;
    c.beginPath(); c.arc(8, -70, 3, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    // braço da frente
    c.save();
    c.translate(4, -54);
    if (judo) {
      c.rotate(golpe ? -1.6 * Math.sin(golpe * Math.PI) : 0.1);
      c.fillStyle = '#1e272e'; rr(c, 0, -4, 22, 9, 4); c.fill();
      circ(c, 24, 0, 5.5, '#f2c79b');   // mão aberta a agarrar
    } else {
      c.rotate(-a);
      c.fillStyle = '#1e272e'; rr(c, 0, -4, 18, 8, 4); c.fill();
      circ(c, 18, 0, 4, '#f2c79b');
      pistola(c, false);
      if (p.disparo > 0) { c.globalAlpha = 0.8; circ(c, 70, -2, 9, '#fff59d'); c.globalAlpha = 1; }
    }
    c.restore();
    if (p.pegajoso > 0) {
      c.globalAlpha = Math.min(0.75, p.pegajoso);
      circ(c, 0, -86, 14, '#9b59b6'); circ(c, -6, -76, 5, '#9b59b6'); circ(c, 7, -74, 4, '#9b59b6');
      c.globalAlpha = 1;
    }
    c.restore();
    if (p.triplo > 0 && !judo) emo(c, '⚡', x, y - 116, 16);
    if (p.superSalto > 0) emo(c, '🐾', x + (p.triplo > 0 ? 18 : 0), y - 116, 14);
  }

  function desenhaMeninas(c, n, t) {
    const viva = n.viva > 0;
    const M = [
      { dx: -30, h: 52, vest: '#e84393', pele: '#f5cba7', cab: '#6d4c41', estilo: 'tranças' },
      { dx: 0, h: 46, vest: '#0984e3', pele: '#e0ac69', cab: '#1b1b1b', estilo: 'rabo' },
      { dx: 26, h: 36, vest: '#fdcb6e', pele: '#ffe0bd', cab: '#f6d365', estilo: 'carrapito' }
    ];
    M.forEach(function (m, i) {
      const pulo = viva ? Math.abs(Math.sin(t * 9 + i)) * 12 : (n.salta > 0 ? Math.abs(Math.sin(t * 9 + i)) * 8 : 0);
      const x = n.x + m.dx, y = GY - pulo, h = m.h;
      c.globalAlpha = 0.18; elipse(c, x, GY + 2, 11, 3, '#000'); c.globalAlpha = 1;
      c.fillStyle = '#5d4037'; c.fillRect(x - 5, y - h * 0.25, 3, h * 0.25); c.fillRect(x + 2, y - h * 0.25, 3, h * 0.25);
      c.fillStyle = m.vest;
      c.beginPath(); c.moveTo(x - 4, y - h * 0.72); c.lineTo(x + 4, y - h * 0.72); c.lineTo(x + 11, y - h * 0.22); c.lineTo(x - 11, y - h * 0.22); c.closePath(); c.fill();
      c.strokeStyle = m.pele; c.lineWidth = 3; c.lineCap = 'round';
      const br = viva ? -h * 0.25 : 0;
      c.beginPath(); c.moveTo(x - 4, y - h * 0.65); c.lineTo(x - 11, y - h * 0.45 + br * 1.4); c.stroke();
      c.beginPath(); c.moveTo(x + 4, y - h * 0.65); c.lineTo(x + 11, y - h * 0.45 + br * 1.4); c.stroke();
      const hy = y - h * 0.86, hr = h * 0.17;
      circ(c, x, hy, hr, m.pele);
      c.fillStyle = m.cab;
      c.beginPath(); c.arc(x, hy - 1, hr + 1, Math.PI, TAU); c.fill();
      if (m.estilo === 'tranças') { circ(c, x - hr - 2, hy + 3, 3.5, m.cab); circ(c, x - hr - 3, hy + 9, 3, m.cab); circ(c, x + hr + 2, hy + 3, 3.5, m.cab); circ(c, x + hr + 3, hy + 9, 3, m.cab); }
      else if (m.estilo === 'rabo') { elipse(c, x - hr - 3, hy - 1, 4, 9, m.cab); }
      else { circ(c, x, hy - hr - 3, 5, m.cab); }
      circ(c, x - hr * 0.35, hy, 1.6, '#222'); circ(c, x + hr * 0.35, hy, 1.6, '#222');
      c.strokeStyle = '#a0522d'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, hy + 2, hr * 0.4, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    });
    // contador das meninas: um cartaz com os amarelos salvos nesta zona
    c.fillStyle = '#fff'; c.strokeStyle = '#e17055'; c.lineWidth = 2;
    rr(c, n.x - 26, GY - 100, 52, 22, 5); c.fill(); c.stroke();
    c.fillStyle = '#d35400'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('🟡 ' + curados + '/' + precisa, n.x, GY - 89);
  }

  function desenhaCao(c, n, t) {
    const x = n.x, pulo = n.salta > 0 ? Math.abs(Math.sin(t * 8)) * 18 : Math.abs(Math.sin(t * 2)) * 2;
    const y = GY - pulo;
    c.globalAlpha = 0.18; elipse(c, x, GY + 2, 38, 7, '#000'); c.globalAlpha = 1;
    // cauda a abanar
    c.strokeStyle = '#48b1bf'; c.lineWidth = 8; c.lineCap = 'round';
    const ab = Math.sin(t * 12) * 10;
    c.beginPath(); c.moveTo(x - 30, y - 30); c.quadraticCurveTo(x - 46, y - 44, x - 44 + ab, y - 60); c.stroke();
    // patas
    elipse(c, x - 18, y - 5, 9, 6, '#3a9aa6'); elipse(c, x + 18, y - 5, 9, 6, '#3a9aa6');
    fofo(c, x, y - 30, 30, '#5ec8c8', 14, false, t, 3);
    circ(c, x - 10, y - 26, 6, '#8ee3e3'); circ(c, x + 12, y - 34, 5, '#8ee3e3');
    // cabeça
    const hx = x + 26, hy = y - 56;
    fofo(c, hx, hy, 20, '#5ec8c8', 10, false, t, 5);
    elipse(c, hx - 16, hy + 4, 7, 14, '#3a9aa6'); elipse(c, hx + 16, hy + 4, 7, 14, '#3a9aa6');
    circ(c, hx - 7, hy - 4, 6, '#fff'); circ(c, hx + 7, hy - 4, 6, '#fff');
    circ(c, hx - 6, hy - 3, 3, '#111'); circ(c, hx + 8, hy - 3, 3, '#111');
    elipse(c, hx, hy + 6, 6, 4, '#2d3436');
    c.fillStyle = '#ff7675'; rr(c, hx - 4, hy + 10, 8, 10 + Math.abs(Math.sin(t * 6)) * 3, 4); c.fill();
    // dois dentinhos de monstro fofo
    c.fillStyle = '#fff'; c.fillRect(hx - 7, hy + 8, 3, 4); c.fillRect(hx + 4, hy + 8, 3, 4);
    if (!n.dado) emo(c, '🐾', hx, hy - 34 - Math.abs(Math.sin(t * 4)) * 4, 16);
  }

  function desenhaProf(c, n, t) {
    const x = n.x, pulo = n.salta > 0 ? Math.abs(Math.sin(t * 7)) * 8 : 0, y = GY - pulo;
    c.globalAlpha = 0.18; elipse(c, x, GY + 2, 18, 4, '#000'); c.globalAlpha = 1;
    // bengala
    c.strokeStyle = '#8d6e63'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x + 16, y - 34); c.arc(x + 11, y - 34, 5, 0, Math.PI, true); c.stroke();
    c.fillStyle = '#4e342e'; c.fillRect(x - 8, y - 18, 6, 18); c.fillRect(x + 2, y - 18, 6, 18);
    // bata verde
    c.fillStyle = '#55a37a';
    c.beginPath(); c.moveTo(x - 10, y - 52); c.lineTo(x + 12, y - 50); c.lineTo(x + 15, y - 16); c.lineTo(x - 14, y - 16); c.closePath(); c.fill();
    c.strokeStyle = '#f1d3b3'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 8, y - 44); c.lineTo(x + 14, y - 34); c.stroke();
    // cabeça com cabelo branco dos lados e barba
    circ(c, x, y - 62, 12, '#f1d3b3');
    circ(c, x - 12, y - 66, 6, '#ecf0f1'); circ(c, x + 12, y - 66, 6, '#ecf0f1'); circ(c, x - 10, y - 72, 5, '#ecf0f1'); circ(c, x + 10, y - 72, 5, '#ecf0f1');
    c.fillStyle = '#ecf0f1'; c.beginPath(); c.moveTo(x - 9, y - 58); c.quadraticCurveTo(x, y - 38, x + 9, y - 58); c.fill();
    c.strokeStyle = '#2c3e50'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(x - 4, y - 64, 3.5, 0, TAU); c.stroke(); c.beginPath(); c.arc(x + 5, y - 64, 3.5, 0, TAU); c.stroke();
    circ(c, x - 4, y - 64, 1.3, '#111'); circ(c, x + 5, y - 64, 1.3, '#111');
    // bancada com o raio triplo
    if (!n.dado) {
      c.fillStyle = '#8d6e63'; c.fillRect(x - 54, y - 30, 34, 30);
      c.fillStyle = '#6d4c41'; c.fillRect(x - 58, y - 34, 42, 6);
      emo(c, '⚡', x - 37, y - 48 - Math.abs(Math.sin(t * 4)) * 4, 16);
    }
  }

  /* ---------- fundos ---------- */
  function fundo(c, t) {
    const z = ZONAS[zona].id;
    const g = c.createLinearGradient(0, 0, 0, GY);
    if (z === 'fabrica') { g.addColorStop(0, '#5f6f80'); g.addColorStop(1, '#b8c4cf'); }
    else if (z === 'cidade') { g.addColorStop(0, '#4aa3ff'); g.addColorStop(1, '#c9ecff'); }
    else if (z === 'lab') { g.addColorStop(0, '#12333b'); g.addColorStop(1, '#2b5d66'); }
    else { g.addColorStop(0, '#05051a'); g.addColorStop(1, '#1b1b3a'); }
    c.fillStyle = g; c.fillRect(0, 0, VW, GY);

    if (z === 'lua') {
      for (let i = 0; i < 90; i++) {
        const sx = ((semente(i, 1) * VW * 2 - camx * 0.05) % VW + VW) % VW;
        c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + i));
        circ(c, sx, semente(i, 2) * GY * 0.9, 1 + semente(i, 3) * 1.4, '#fff');
      }
      c.globalAlpha = 1;
      const ex = VW * 0.78 - camx * 0.02, ey = GY * 0.25;
      circ(c, ex, ey, 34, '#2e86de'); circ(c, ex - 10, ey - 8, 12, '#27ae60'); circ(c, ex + 12, ey + 10, 9, '#27ae60');
    }
    // camada do fundo (parallax)
    const par = 0.35, esp = 220;
    const i0 = Math.floor((camx * par) / esp) - 1, i1 = i0 + Math.ceil(VW / esp) + 3;
    for (let i = i0; i <= i1; i++) {
      const sx = i * esp - camx * par, s = semente(i + zona * 100, 1);
      if (z === 'fabrica') {
        const h = 140 + s * 120;
        c.fillStyle = '#6c7a89'; c.fillRect(sx, GY - h, 150, h);
        c.fillStyle = '#596775'; c.fillRect(sx + 100, GY - h - 70, 26, 70);
        c.globalAlpha = 0.5; circ(c, sx + 113 + Math.sin(t + i) * 6, GY - h - 90 - ((t * 20 + i * 30) % 60), 14, '#dfe6e9'); c.globalAlpha = 1;
        c.fillStyle = '#f9ca24'; for (let j = 0; j < 3; j++) c.fillRect(sx + 18 + j * 34, GY - h + 24, 20, 14);
      } else if (z === 'cidade') {
        const h = 120 + s * 190, cores = ['#e17055', '#00b894', '#6c5ce7', '#fdcb6e', '#74b9ff'];
        c.fillStyle = cores[Math.floor(s * 5)]; c.fillRect(sx, GY - h, 160, h);
        c.fillStyle = 'rgba(255,255,255,0.7)';
        for (let yy = GY - h + 16; yy < GY - 30; yy += 30) for (let xx = sx + 14; xx < sx + 150; xx += 34) c.fillRect(xx, yy, 18, 16);
      } else if (z === 'lab') {
        c.fillStyle = '#1e4a53'; c.fillRect(sx + 20, GY - 200, 110, 130);
        c.fillStyle = '#0be881'; c.globalAlpha = 0.6; c.fillRect(sx + 30, GY - 190, 90, 60); c.globalAlpha = 1;
        c.strokeStyle = '#0be881'; c.lineWidth = 2; c.beginPath();
        for (let xx = 0; xx <= 90; xx += 6) c.lineTo(sx + 30 + xx, GY - 160 + Math.sin(t * 4 + xx * 0.2 + i) * 14);
        c.stroke();
        // tubos com poções a borbulhar (amarela e roxa)
        const cor = i % 2 ? '#ffd23f' : '#9b59b6';
        c.fillStyle = 'rgba(255,255,255,0.25)'; rr(c, sx + 160, GY - 170, 34, 170, 14); c.fill();
        c.fillStyle = cor; c.globalAlpha = 0.8; rr(c, sx + 164, GY - 120, 26, 116, 10); c.fill(); c.globalAlpha = 1;
        circ(c, sx + 177 + Math.sin(t * 3 + i) * 5, GY - 20 - ((t * 40 + i * 37) % 100), 4, '#ffffff');
      } else {
        c.fillStyle = '#2d2d4a';
        c.beginPath(); c.moveTo(sx, GY); c.lineTo(sx + 90, GY - 70 - s * 60); c.lineTo(sx + 200, GY); c.fill();
      }
    }
    // chão
    let cg = '#4b5563', faixa = '#374151';
    if (z === 'cidade') { cg = '#7f8c8d'; faixa = '#95a5a6'; }
    else if (z === 'lab') { cg = '#dfe6e9'; faixa = '#b2bec3'; }
    else if (z === 'lua') { cg = '#a4a4b5'; faixa = '#8a8aa0'; }
    c.fillStyle = cg; c.fillRect(0, GY, VW, VH - GY);
    c.fillStyle = faixa; c.fillRect(0, GY, VW, 8);
    const e2 = 80, j0 = Math.floor(camx / e2) - 1, j1 = j0 + Math.ceil(VW / e2) + 2;
    for (let j = j0; j <= j1; j++) {
      const sx = j * e2 - camx;
      if (z === 'fabrica') { c.fillStyle = j % 2 ? '#f9ca24' : '#2d3436'; c.fillRect(sx, GY + 8, e2, 10); }
      else if (z === 'cidade') { c.fillStyle = '#ecf0f1'; c.fillRect(sx + 20, GY + 40, 40, 6); }
      else if (z === 'lab') { if (j % 2) { c.fillStyle = '#b2bec3'; c.fillRect(sx, GY + 8, e2, 30); } }
      else if (semente(j, 4) < 0.4) { elipse(c, sx + 40, GY + 30, 26, 7, '#8a8aa0'); }
    }
    // o fim da zona: um muro de caixas (para lá não se passa)
    const fx = ZW - camx;
    if (fx < VW + 40) { c.fillStyle = '#a1887f'; for (let q = 0; q < 4; q++) { rr(c, fx - 10, GY - 40 - q * 40, 40, 38, 4); c.fill(); } }
    if (-camx > -40) { c.fillStyle = '#a1887f'; for (let q = 0; q < 4; q++) { rr(c, -camx - 30, GY - 40 - q * 40, 40, 38, 4); c.fill(); } }
  }

  /* ---------- botões e letreiros ---------- */
  function poeBotoes() {
    const W = G.W, H = G.H;
    const R = clamp(Math.min(W, H) * 0.085, 30, 46);
    const yb = H - sa.b - 16 - R;
    botoes = [
      { nome: 'esq', x: sa.l + 16 + R, y: yb, r: R, txt: '◀' },
      { nome: 'dir', x: sa.l + 16 + R * 3.3, y: yb, r: R, txt: '▶' },
      { nome: 'fogo', x: W - sa.r - 16 - R * 1.2, y: H - sa.b - 16 - R * 1.2, r: R * 1.2, txt: '🔫' },
      { nome: 'salto', x: W - sa.r - 16 - R * 3.6, y: yb, r: R, txt: '⬆' },
      { nome: 'mira', x: W - sa.r - 16 - R * 1.2, y: H - sa.b - 16 - R * 3.5, r: R * 0.85, txt: ['➡', '↗', '⬆'][p.mira] },
      { nome: 'arma', x: W - sa.r - 16 - R * 3.6, y: H - sa.b - 16 - R * 3.5, r: R * 0.85, txt: '🔄' }
    ];
  }
  function desenhaBotoes(c) {
    botoes.forEach(function (b) {
      const on = held[b.nome];
      c.globalAlpha = on ? 0.85 : 0.6;
      circ(c, b.x, b.y, b.r, b.nome === 'fogo' ? (p.arma === 2 ? '#ff9f43' : '#ffd23f') : b.nome === 'mira' ? '#a29bfe' : b.nome === 'arma' ? '#7bed9f' : '#ffffff');
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke();
      c.fillStyle = '#2d3436';
      if (b.nome === 'fogo') {
        if (p.arma === 1) { emo(c, '🔫', b.x - b.r * 0.22, b.y - b.r * 0.2, b.r * 0.7); emo(c, '🔫', b.x + b.r * 0.15, b.y + b.r * 0.25, b.r * 0.7); }
        else emo(c, ARMAS[p.arma], b.x, b.y, b.r * 0.95);
      } else if (b.nome === 'arma') {
        emo(c, ARMAS[(p.arma + 1) % ARMAS.length].slice(0, 2), b.x, b.y, b.r * 0.8);
      }
      else { c.font = 'bold ' + Math.round(b.r * 0.9) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.txt, b.x, b.y + 2); }
      if (b.nome === 'mira') { c.font = 'bold ' + Math.round(b.r * 0.34) + 'px sans-serif'; c.fillStyle = '#2d3436'; c.fillText('mira', b.x, b.y - b.r - 8); }
      if (b.nome === 'arma') { c.font = 'bold ' + Math.round(b.r * 0.34) + 'px sans-serif'; c.fillStyle = '#2d3436'; c.textAlign = 'center'; c.fillText('trocar', b.x, b.y - b.r - 8); }
    });
  }
  function desenhaHud(c) {
    const x = sa.l + 12, y = sa.t + 12;
    const z = ZONAS[zona];
    const W = G.W;
    const larg = Math.min(250, W - x - 140);
    c.fillStyle = 'rgba(0,0,0,0.42)'; rr(c, x, y, larg, 64, 12); c.fill();
    c.fillStyle = '#ffe14d'; c.font = 'bold 18px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText('🟡 Salvos: ' + salvos, x + 10, y + 8);
    c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif';
    const falta = chefeVeio ? '👑 Roxão!' : '🟣 ' + curados + '/' + precisa;
    c.fillText(z.emo + ' ' + z.nome.replace(/^(A|O) /, '') + ' · volta ' + volta + '  ' + falta, x + 10, y + 36);
    // barra do Roxão
    const chefe = roxos.filter(function (r) { return r.tipo === 'chefe' && r.cura === 0; })[0];
    if (chefe) {
      const bw = Math.min(260, W * 0.5), bx = (W - bw) / 2, by = y + 74;
      c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, bx - 4, by - 4, bw + 8, 22, 8); c.fill();
      c.fillStyle = '#8e44ad'; rr(c, bx, by, bw * (chefe.hp / chefe.hpMax), 14, 6); c.fill();
      c.fillStyle = '#ffd23f'; rr(c, bx + bw * (chefe.hp / chefe.hpMax), by, bw * (1 - chefe.hp / chefe.hpMax), 14, 6); c.fill();
      c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('ROXÃO → AMARELO', W / 2, by + 7);
    }
  }
  function desenhaFalas(c) {
    falas.forEach(function (f) {
      const o = f.o;
      const altura = o === p ? 120 : o.tipo === 'meninas' ? 112 : o.tipo === 'cao' ? 100 : o.tipo === 'prof' ? 94 : (o.r || 20) * 2.6 + 18;
      const x = o.x - camx, y = (o.y != null ? o.y : GY) - altura;
      c.font = 'bold 14px sans-serif';
      const w = c.measureText(f.txt).width + 18;
      c.globalAlpha = Math.min(1, f.t * 3);
      c.fillStyle = '#fff'; rr(c, x - w / 2, y - 26, w, 26, 10); c.fill();
      c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x, y + 8); c.fill();
      c.fillStyle = '#2d3436'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.txt, x, y - 13);
      c.globalAlpha = 1;
    });
  }

  S.draw = function (c, t) {
    if (!p) return;
    t = tempo;
    poeBotoes();
    c.save();
    c.scale(k, k);
    fundo(c, t);
    c.save();
    c.translate(-camx, 0);
    npcs.forEach(function (n) {
      if (n.x < camx - 120 || n.x > camx + VW + 120) return;
      if (n.tipo === 'prof') desenhaProf(c, n, t);
      else if (n.tipo === 'meninas') desenhaMeninas(c, n, t);
      else desenhaCao(c, n, t);
    });
    for (let i = seguidores.length - 1; i >= 0; i--) {
      const s = seguidores[i];
      desenhaBicho(c, { x: s.x, y: s.y, r: s.r, rx: s.rx, ry: s.ry, olhos: s.olhos, forma: s.forma, fase: s.fase, seed: s.seed, chao: s.y >= GY, vy: s.vy }, t, 1, p.dir, { festa: festa > 0, panela: s.chefe });
    }
    roxos.forEach(function (r) {
      const q = r.cura > 0 ? Math.min(1, r.cura / 0.8) : 0;
      if (r.cura > 0) { c.save(); c.translate(r.x, r.y - r.ry); c.rotate(r.cura * 10); c.translate(-r.x, -(r.y - r.ry)); }
      desenhaBicho(c, r, t, q, r.dir, { voa: r.tipo === 'voador', panela: r.tipo === 'chefe', tonto: r.tonto > 0 && r.cura === 0 });
      if (r.cura > 0) c.restore();
      // corações de vida (quantos raios ainda faltam)
      if (r.cura === 0 && r.tipo !== 'chefe') {
        for (let i = 0; i < r.hp; i++) circ(c, r.x - (r.hp - 1) * 4 + i * 8, r.y - r.ry * 2 - 30, 3, '#d980fa');
      }
    });
    desenhaInventor(c, t);
    raios.forEach(function (b) {
      c.strokeStyle = '#fff59d'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025); c.stroke();
      circ(c, b.x, b.y, 5, '#ffd23f');
    });
    bolhas.forEach(function (b) { c.globalAlpha = 0.8; circ(c, b.x, b.y, 8, '#ffe14d'); c.globalAlpha = 1; circ(c, b.x - 3, b.y - 3, 2.5, '#fff'); });
    gelatinas.forEach(function (gl) {
      const s = 1 + 0.15 * Math.sin(gl.gira);
      elipse(c, gl.x, gl.y, 11 * s, 9 / s, '#9b59b6'); circ(c, gl.x - 3, gl.y - 3, 3, '#d7bde2');
    });
    parts.forEach(function (q) {
      c.globalAlpha = clamp(q.vida * 2, 0, 1);
      if (q.tipo === 'papel') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = q.cor; c.fillRect(-5, -3, 10, 6); c.restore(); }
      else if (q.tipo === 'txt') emo(c, q.txt, q.x, q.y, 22);
      else circ(c, q.x, q.y, 3, q.cor);
    });
    c.globalAlpha = 1;
    c.restore();
    c.restore();
    // falas e letreiros em coordenadas do ecrã (escala k para a posição)
    c.save(); c.scale(k, k); desenhaFalas(c); c.restore();
    desenhaHud(c);
    desenhaBotoes(c);
    if (fade) {
      c.globalAlpha = fade.t < 0.6 ? fade.t / 0.6 : Math.max(0, 1 - (fade.t - 0.6) / 0.6);
      c.fillStyle = '#ffe14d'; c.fillRect(0, 0, G.W, G.H);
      c.globalAlpha = 1;
    }
  };

  /* ---------- para os testes ---------- */
  S.api = {
    estado: function () {
      return { zona: ZONAS[zona].id, volta: volta, nivel: nivel, curados: curados, precisa: precisa, salvos: salvos, roxos: roxos.length, seguidores: seguidores.length, chefe: chefeVeio, p: { x: p.x, y: p.y, mira: p.mira, triplo: p.triplo, superSalto: p.superSalto }, k: k, GY: GY, VW: VW, VH: VH, sa: sa, botoes: botoes.map(function (b) { return { n: b.nome, x: Math.round(b.x), y: Math.round(b.y), r: Math.round(b.r) }; }) };
    },
    poeRoxo: function (tipo, dx) { const r = novoRoxo(tipo || 'saltitao'); r.x = p.x + (dx || 200); r.saltaT = 99; r.pensaT = 99; r.alvoX = r.x; return r.hp; },
    acertaTodos: function () { roxos.forEach(function (r) { if (r.cura === 0) { r.hp = 1; acerta(r, { x: r.x, y: r.y, vx: 1 }); } }); },
    curaZona: function () { curados = precisa; },
    vai: function (x) { p.x = x; },
    carrega: function (n) { if (n === 'fogo') dispara(); else { just[n] = true; held[n] = true; } },
    larga: function (n) { held[n] = false; },
    raios: function () { return raios.length; }
  };

  G.scenes.pipocas = S;
})();
