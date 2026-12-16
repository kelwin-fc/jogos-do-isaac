/* Jogo nº 3 dos ROBÔS — FUTEBOL DE ROBÔS (ditado do Isaac, 2026-12-16):
   "Podemos fazer um jogo novo nos comandos, que só tem 2. Os robôs a jogar à bola, igual ao
   futebol, mas nos comandos, e há poste, há penáltis, há golos, há faltas."

   - As equipas são de robôs. O nosso é o robô do Comando (nº 1 a 100, 'isaac-comando-robo'),
     desenhado com o aspeto partilhado (G.roboAspeto). Andam em rodas ou lagartas, chutam com
     uma PERNA-MOLA e fazem bip.
   - Joga-se com um COMANDO no ecrã: setas ⬆ ⬇ ◀ ▶ e os botões ⚽ chutar, 🤝 passar e 🦾 defender.
     Sozinho contra o computador ou A DOIS: o Isaac à esquerda, o pai à direita, cada um com a
     sua equipa (ao alto os comandos ficam em baixo, deitado ficam dos lados).
   - Futebol a sério: a bola bate no POSTE e faz CLONG; golos com festa; FALTAS com o
     árbitro-robô, o apito, o livre e o CARTÃO AMARELO; PENÁLTIS nas faltas dentro da área;
     guarda-redes, CANTOS, LANÇAMENTOS e pontapés de baliza. 90' em ~3 minutos com intervalo;
     se acabar empatado há DESEMPATE POR PENÁLTIS. No fim há a taça e o marcador.
   - Ninguém se magoa: numa falta o robô fica tonto a fazer bip-bup e levanta-se logo. Os
     cartões são só amarelos — aqui ninguém vai para a rua. */
(function () {
  window.G = window.G || {};
  G.scenes = G.scenes || {};
  const TAU = Math.PI * 2;
  const S = {};
  const GUARDA = 'isaac-comando-robo';        // o robô do Isaac é o mesmo do Comando
  const GUARDA2 = 'isaac-robobola-2';         // o robô da equipa do pai (ou do computador)

  /* ---------- utilidades ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function angLerp(a, b, k) { const d = ((b - a + Math.PI * 3) % TAU) - Math.PI; return a + d * k; }
  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function circ(c, x, y, r, cor) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fillStyle = cor; c.fill(); }
  function semente(n, k) { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
  function sfx(n) { if (G.audio && G.audio.sfx) G.audio.sfx(n); }
  let falaCd = 0;
  function diz(txt, forca) {
    if (!forca && falaCd > 0) return;
    falaCd = 2.4;
    if (G.audio && G.audio.fala) G.audio.fala(txt, false, 0.8);
  }
  function banner(txt, ms) { if (G.banner) G.banner(txt, ms || 2000); }
  function vibra(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibrar */ } }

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

  // o aspeto de cada número vem do Comando (G.roboAspeto); se faltar, faz um igual
  const CORES = ['#9aa5b1', '#e63946', '#2a9d8f', '#ffb703', '#457b9d', '#8338ec', '#fb8500', '#06d6a0', '#ff70a6', '#3a86ff'];
  function aspeto(n) {
    if (G.roboAspeto) return G.roboAspeto(n);
    if (n === 1) return { cor: '#9aa5b1', plast: '#e63946', cabeca: 0, antena: 0, rodas: 0, olhos: '#7CFC00' };
    return {
      cor: CORES[Math.floor(semente(n, 1) * CORES.length)], plast: CORES[Math.floor(semente(n, 2) * CORES.length)],
      cabeca: Math.floor(semente(n, 3) * 3), antena: Math.floor(semente(n, 4) * 3), rodas: semente(n, 5) < 0.5 ? 0 : 1,
      olhos: ['#7CFC00', '#00e5ff', '#ffd60a', '#ff4d6d'][Math.floor(semente(n, 6) * 4)]
    };
  }

  /* ---------- o campo (em unidades; deitado, balizas à esquerda e à direita) ---------- */
  const FW = 100, FH = 62, CY = FH / 2;
  const GW = 20;                      // boca da baliza (generosa: é para marcar golos)
  const POSTE = 0.9;                  // raio do poste
  const AREA_W = 40, AREA_H = 16, MARCA = 11;
  const R = 2.8, RB = 1.3;            // raio do robô e da bola
  const V = 24;                       // velocidade dos robôs
  const DIR = [1, -1];                // a equipa 0 (Isaac) ataca para a direita
  const COR_EQ = ['#3a86ff', '#fb8500'];
  const CONF = ['#ff006e', '#ffbe0b', '#3a86ff', '#06d6a0', '#8338ec', '#fb5607', '#ffffff'];
  const POSTES = [{ x: 0, y: CY - GW / 2 }, { x: 0, y: CY + GW / 2 }, { x: FW, y: CY - GW / 2 }, { x: FW, y: CY + GW / 2 }];

  // guarda-redes + 4 robôs de campo. fa = avanço (0 na própria baliza), fl = largura
  const FORMACAO = [
    { fl: 0.5, fa: 0.035, gk: true },
    { fl: 0.27, fa: 0.25 }, { fl: 0.73, fa: 0.25 },
    { fl: 0.33, fa: 0.58 }, { fl: 0.67, fa: 0.58 }
  ];

  function posForm(eq, fl, fa) { return { x: DIR[eq] > 0 ? FW * fa : FW * (1 - fa), y: FH * fl }; }
  function avanco(eq, x) { return DIR[eq] > 0 ? x / FW : (FW - x) / FW; }
  function linhaAtaca(eq) { return DIR[eq] > 0 ? FW : 0; }
  function linhaDefende(eq) { return DIR[eq] > 0 ? 0 : FW; }
  function naArea(eq, p, k) {         // dentro da área que a equipa eq defende
    k = k || 1;
    if (Math.abs(p.y - CY) > AREA_W * k / 2) return false;
    return DIR[eq] > 0 ? p.x < AREA_H * k : p.x > FW - AREA_H * k;
  }

  /* ---------- estado ---------- */
  let fase = 'escolha', ft = 0, tempo = 0, modo = 1, humano = [true, false];
  let nums = [1, 2], robos = [], bola = null, arbitro = null, parts = [], golos = [0, 0], relogio = 0, segunda = false;
  let meu = [null, null], trocaT = [0, 0], pen = null, sd = null, bp = null, cartao = null, ultimoGolo = 1;
  let pausa = null, fimInfo = null, postFlash = [0, 0, 0, 0], posteCd = 0, dica = false, avisoT = 0;
  let botoes = [], held = {}, toques = {}, carregou = {}, sa = { t: 0, r: 0, b: 0, l: 0 };
  let F = { x: 0, y: 0, w: 100, h: 62 }, K = 4, deitado = false, paineis = [], repeteT = 0;

  function nomeEq(eq) { return eq === 0 ? 'ISAAC' : (humano[1] ? 'PAI' : 'ROBÔS'); }
  function guarda() {
    try { localStorage.setItem(GUARDA, String(nums[0])); localStorage.setItem(GUARDA2, String(nums[1])); } catch (e) { /* sem guardar */ }
  }

  /* ---------- começar ---------- */
  S.enter = function () {
    tempo = 0; fase = 'escolha'; ft = 0; held = {}; toques = {}; carregou = {}; botoes = []; parts = [];
    robos = []; bola = null; pen = null; sd = null; bp = null; cartao = null; pausa = null; fimInfo = null;
    try {
      nums[0] = clamp(parseInt(localStorage.getItem(GUARDA), 10) || 1, 1, 100);
      nums[1] = clamp(parseInt(localStorage.getItem(GUARDA2), 10) || (nums[0] % 100) + 1, 1, 100);
    } catch (e) { nums = [1, 2]; }
    ligaToques();
    banner('⚽ FUTEBOL DE ROBÔS', 2400);
    diz('Futebol de robôs! Escolhe o teu robô e vamos jogar à bola!', true);
  };
  S.exit = function () { desligaToques(); };

  function novoRobo(eq, f, i) {
    const p = posForm(eq, f.fl, f.fa);
    return { eq: eq, gk: !!f.gk, i: i, fl: f.fl, fa: f.fa, x: p.x, y: p.y, vx: 0, vy: 0,
      olha: eq === 0 ? 0 : Math.PI, passo: rnd(0, TAU), tonto: 0, braco: 0, mola: 0, festeja: 0,
      mergulho: 0, mDir: 0, pressao: 0, faltas: 0, cd: 0, segura: 0, turbo: 0, tx: p.x, ty: p.y };
  }

  function comeca(m) {
    modo = m; humano = [true, m === 2];
    guarda();
    golos = [0, 0]; relogio = 0; segunda = false; pen = null; sd = null; bp = null; cartao = null;
    pausa = null; fimInfo = null; parts = []; dica = false; ultimoGolo = 1;
    robos = [];
    [0, 1].forEach(function (eq) { FORMACAO.forEach(function (f, i) { robos.push(novoRobo(eq, f, i)); }); });
    bola = { x: FW / 2, y: CY, vx: 0, vy: 0, dono: null, livre: 0, voo: 0, vooT: 0, rot: 0, ultimo: null, sem: 0 };
    arbitro = { x: FW / 2, y: CY + FH * 0.22, passo: 0 };
    meu = [null, null]; held = {};
    fase = 'jogo';
    layout();
    pontapeSaida(0);
    sfx('tada'); sfx('multidao');
    diz(modo === 2 ? 'O Isaac contra o pai! Os robôs vão jogar à bola!' : 'Os robôs vão jogar à bola! Marca golos!', true);
  }

  function voltaEscolha() {
    fase = 'escolha'; ft = 0; held = {}; botoes = []; parts = []; fimInfo = null; sd = null; pen = null;
    banner('⚽ FUTEBOL DE ROBÔS', 1800);
  }

  function formar() {
    robos.forEach(function (p) {
      const q = posForm(p.eq, p.fl, p.fa);
      p.x = q.x; p.y = q.y; p.vx = 0; p.vy = 0;
      p.tonto = 0; p.festeja = 0; p.mergulho = 0; p.pressao = 0; p.braco = 0; p.mola = 0; p.turbo = 0;
    });
  }

  function pontapeSaida(eq) {
    formar();
    bola.x = FW / 2; bola.y = CY; bola.vx = 0; bola.vy = 0; bola.dono = null; bola.livre = 0; bola.voo = 0;
    const p = robos.filter(function (r) { return r.eq === eq && r.i === 3; })[0];
    p.x = FW / 2 - DIR[eq] * R * 1.5; p.y = CY + R * 0.6;
    daBola(p);
    fase = 'saida'; ft = 0; pen = null; bp = null;
    sfx('whistle');
  }

  /* ---------- a bola ---------- */
  function daBola(p) {
    bola.dono = p; bola.ultimo = p; bola.vx = 0; bola.vy = 0; bola.voo = 0;
    p.pressao = 0;
    if (p.gk) p.segura = 0.9;
  }
  function chuta(p, forca, ang, voo) {
    bola.dono = null; bola.livre = 0.25; bola.voo = voo || 0; bola.vooT = voo || 0; bola.ultimo = p;
    bola.vx = Math.cos(ang) * forca; bola.vy = Math.sin(ang) * forca;
    p.mola = 0.28; p.olha = ang;
    sfx('kick');
  }
  function passaPara(p, q, voo) {
    const a = Math.atan2(q.y - bola.y, q.x - bola.x);
    const d = dist(bola, q);
    bola.dono = null; bola.livre = 0.22; bola.voo = voo || 0; bola.vooT = voo || 0; bola.ultimo = p;
    const v = d * 0.95 + 14;
    bola.vx = Math.cos(a) * v; bola.vy = Math.sin(a) * v;
    p.mola = 0.22; p.olha = a;
    sfx('pop'); sfx('bip');
  }
  // passe para o companheiro mais bem colocado à frente
  function melhorColega(p) {
    let melhor = null, nota0 = -1e9;
    robos.forEach(function (q) {
      if (q.eq !== p.eq || q === p || q.gk || q.tonto > 0) return;
      const d = dist(p, q);
      if (d < R * 2) return;
      let nota = (avanco(p.eq, q.x) - avanco(p.eq, p.x)) * 3 - d / FW;
      robos.forEach(function (r) { if (r.eq !== p.eq && dist(r, q) < R * 2.6) nota -= 1.2; });
      if (nota > nota0) { nota0 = nota; melhor = q; }
    });
    return melhor;
  }
  function passa(p, voo) {
    const q = melhorColega(p);
    if (!q) { chuta(p, 60, Math.atan2(CY - bola.y, linhaAtaca(p.eq) - bola.x)); return; }
    passaPara(p, q, voo);
  }

  /* ---------- faltas ---------- */
  function tentaRoubar(p, dono, prob) {
    if (Math.random() < prob) { daBola(p); sfx('pop'); if (humano[p.eq] && p === meu[p.eq]) banner('Roubaste a bola! 👏', 1200); }
    else falta(p, dono);
  }
  function falta(faltoso, vitima) {
    vitima.tonto = 1.6; vitima.vx *= 0.2; vitima.vy *= 0.2;
    bola.dono = null; bola.vx = 0; bola.vy = 0; bola.livre = 0.4; bola.voo = 0;
    bola.x = clamp(vitima.x, RB, FW - RB); bola.y = clamp(vitima.y, RB, FH - RB);
    faltoso.faltas++;
    sfx('apito'); sfx('bip');
    arbitro.x = lerp(arbitro.x, vitima.x, 0.6); arbitro.y = lerp(arbitro.y, vitima.y, 0.6);
    const amarelo = faltoso.faltas >= 2 || Math.random() < 0.3;
    if (amarelo) { cartao = { t: 0, robo: faltoso }; faltoso.amarelo = true; }
    const quem = faltoso.eq === 0 ? 'do Isaac' : (humano[1] ? 'do pai' : 'dos robôs');
    if (naArea(faltoso.eq, vitima, 1.12)) {
      marcaPenalti(vitima.eq, false);
      if (amarelo) { banner('🟨 Cartão amarelo e PENÁLTI!', 2600); diz('Penálti! E cartão amarelo!', true); }
      return;
    }
    fase = 'falta'; ft = 0; pen = null;
    bp = { tipo: 'livre', eq: vitima.eq, x: bola.x, y: bola.y };
    if (amarelo) { banner('🟨 Falta ' + quem + '! Cartão amarelo!', 2400); diz('Falta! Cartão amarelo!', true); }
    else { banner('Falta ' + quem + '! Livre 🎯', 2000); diz('Falta!'); }
  }

  /* ---------- cantos, lançamentos e pontapés de baliza ---------- */
  function bolaParada(tipo, eq, x, y) {
    bola.dono = null; bola.vx = 0; bola.vy = 0; bola.voo = 0; bola.livre = 0;
    bola.x = x; bola.y = y;
    let bate = null, md = 1e9;
    robos.forEach(function (p) {
      if (p.eq !== eq || p.gk) return;
      const d = dist(p, bola);
      if (d < md) { md = d; bate = p; }
    });
    bp = { tipo: tipo, eq: eq, x: x, y: y, bate: bate, feito: false };
    const fora = (y < CY ? -1 : 1) * R * 1.1;
    bate.x = x - (tipo === 'canto' ? (x < FW / 2 ? R * 0.9 : -R * 0.9) : 0); bate.y = y + (tipo === 'canto' ? fora * 0.5 : fora);
    bate.vx = 0; bate.vy = 0;
    bate.olha = Math.atan2(CY - y, (tipo === 'canto' ? FW / 2 : x) - x + (tipo === 'canto' ? 0 : DIR[eq]));
    fase = tipo; ft = 0;
    if (humano[eq]) meu[eq] = bate;
    sfx('whistle');
    if (tipo === 'canto') {
      banner(humano[eq] ? 'CANTO! Toca ⚽ para cruzar 🚩' : 'Canto para os ' + nomeEq(eq) + ' 🚩', 2400);
      diz('Canto!');
      // posições na área: quem ataca espalha-se, quem defende fica a marcar
      let ka = 0, kd = 0;
      const AT = [[8, -6], [12, 4], [7, 3], [15, -1]], DF = [[5, -5], [6, 5], [10, -1], [13, 7]];
      robos.forEach(function (p) {
        if (p === bate || p.gk) return;
        if (p.eq === eq) { const a = AT[ka++ % 4]; p.tx = linhaAtaca(eq) - DIR[eq] * a[0]; p.ty = CY + a[1]; }
        else { const a = DF[kd++ % 4]; p.tx = linhaDefende(p.eq) + DIR[p.eq] * a[0]; p.ty = CY + a[1]; }
      });
    } else {
      banner(humano[eq] ? 'LANÇAMENTO! Toca 🤝 ou ⚽ 🙌' : 'Lançamento para os ' + nomeEq(eq) + ' 🙌', 2000);
      robos.forEach(function (p) {
        if (p === bate || p.gk) return;
        const q = posForm(p.eq, clamp(p.fl + (y - CY) / FH * 0.35, 0.1, 0.9), p.fa);
        p.tx = lerp(q.x, x, 0.3); p.ty = q.y;
      });
    }
  }
  function executaBolaParada() {
    if (!bp || bp.feito) return;
    bp.feito = true;
    const p = bp.bate;
    if (bp.tipo === 'canto') {
      // cruza para um colega na área (ou para a marca de penálti)
      let alvo = null, md = 1e9;
      const marca = { x: linhaAtaca(bp.eq) - DIR[bp.eq] * MARCA, y: CY };
      robos.forEach(function (q) {
        if (q.eq !== bp.eq || q === p || q.gk) return;
        const d = dist(q, marca) + rnd(0, 6);
        if (d < md) { md = d; alvo = q; }
      });
      passaPara(p, alvo || marca, 0.75);
      bola.livre = 0.4;
    } else {
      const q = melhorColega(p);
      if (q) passaPara(p, q, 0.5); else chuta(p, 40, Math.atan2(CY - bola.y, linhaAtaca(p.eq) - bola.x), 0.4);
      p.braco = 0.4;
    }
    fase = 'jogo'; ft = 0; bp = null;
  }
  function pontapeBaliza(eq) {
    const gr = robos.filter(function (p) { return p.eq === eq && p.gk; })[0];
    gr.x = linhaDefende(eq) + DIR[eq] * R * 1.4; gr.y = CY;
    daBola(gr); gr.segura = 1.3;
    fase = 'jogo'; ft = 0;
    sfx('whistle');
    banner('Pontapé de baliza 🧤', 1400);
  }

  /* ---------- penáltis ---------- */
  function marcaPenalti(eq, desempate) {
    const lx = linhaAtaca(eq);
    bola.x = lx - DIR[eq] * MARCA; bola.y = CY;
    bola.dono = null; bola.vx = 0; bola.vy = 0; bola.livre = 0; bola.voo = 0;
    const gr = robos.filter(function (p) { return p.eq !== eq && p.gk; })[0];
    let bate;
    if (desempate) {
      const campo = robos.filter(function (p) { return p.eq === eq && !p.gk; });
      bate = campo[sd.tent[eq] % campo.length];
    } else {
      bate = robos.filter(function (p) { return p.eq === eq && !p.gk; })
        .sort(function (a, b) { return avanco(eq, b.x) - avanco(eq, a.x); })[0];
    }
    pen = { eq: eq, t: 0, mira: 0, batido: false, pos: 0, res: null, resT: 0, desempate: !!desempate,
      iaMira: rnd(-0.95, 0.95), bate: bate, gr: gr, decidiu: false };
    fase = 'penalti'; ft = 0; bp = null;
    // toda a gente fora da área (no desempate ficam todos no meio-campo)
    let k = 0;
    robos.forEach(function (p) {
      p.tonto = 0; p.mergulho = 0; p.braco = 0;
      if (p === bate || p === gr) return;
      if (desempate) { p.tx = FW / 2 + (k % 4 - 1.5) * R * 2.4; p.ty = CY + (p.eq === 0 ? -1 : 1) * (FH * 0.18 + Math.floor(k / 4) * R * 2.4); k++; }
      else { const q = posForm(p.eq, p.fl, clamp(p.fa, 0.3, 0.6)); p.tx = q.x; p.ty = q.y; }
      if (desempate) { p.x = p.tx; p.y = p.ty; p.vx = 0; p.vy = 0; }
    });
    bate.x = bola.x - DIR[eq] * R * 2.4; bate.y = CY; bate.vx = 0; bate.vy = 0; bate.olha = DIR[eq] > 0 ? 0 : Math.PI;
    gr.x = linhaDefende(gr.eq) + DIR[gr.eq] * R * 0.7; gr.y = CY; gr.vx = 0; gr.vy = 0; gr.erro = undefined;
    meu[eq] = bate; meu[1 - eq] = gr;
    sfx('apito'); sfx('multidao');
    if (!desempate) {
      banner(humano[eq] ? 'PENÁLTI! ⬆⬇ aponta e ⚽ chuta' : (humano[1 - eq] ? 'Penálti deles! ⬆⬇ e 🦾 defende 🧤' : 'PENÁLTI!'), 3000);
      diz('Penálti!', true);
    } else {
      banner((eq === 0 ? '🧒 ' : '🤖 ') + nomeEq(eq) + ' bate o penálti ' + (sd.tent[eq] + 1), 2000);
    }
  }

  function penResultado(r) {
    if (!pen || pen.res) return;
    pen.res = r; pen.resT = 0;
    if (r === 'golo') {
      sfx('golo'); sfx('multidao'); G.shake = 0.6;
      for (let i = 0; i < 3; i++) confettis(rnd(10, 90), rnd(5, 40), 24);
      robos.forEach(function (p) { if (p.eq === pen.eq) p.festeja = 2.2; });
      if (!pen.desempate) golos[pen.eq]++;
      banner('GOLO DE PENÁLTI! ⚽ ' + nomeEq(pen.eq), 2200);
      diz(pen.eq === 0 ? 'Golo do Isaac!' : (humano[1] ? 'Golo do pai!' : 'Golo dos robôs!'), true);
      if (pen.eq === 0 && G.addStars) G.addStars(3);
    } else if (r === 'defesa') {
      sfx('boing');
      banner('DEFENDEU! 🧤 ' + nomeEq(1 - pen.eq), 2000);
      diz('Defendeu!', true);
      pen.gr.festeja = 1.5;
    } else {
      sfx('uuu');
      banner('Foi ao lado! 😮', 1800);
    }
    if (pen.desempate) {
      sd.tent[pen.eq]++;
      if (r === 'golo') sd.golos[pen.eq]++;
      sd.hist[pen.eq].push(r === 'golo');
    }
  }

  function depoisPenalti() {
    const p = pen;
    pen = null;
    if (p.desempate) {
      if (sdAcabou()) { acaba(); return; }
      sd.vez = 1 - sd.vez;
      marcaPenalti(sd.vez, true);
      return;
    }
    if (p.res === 'golo') { fase = 'golo'; ft = 1.4; ultimoGolo = p.eq; return; }
    if (p.res === 'defesa' && bola.dono === p.gr) { p.gr.segura = 0.8; fase = 'jogo'; ft = 0; return; }
    pontapeBaliza(1 - p.eq);
  }

  // desempate: 3 penáltis para cada lado e depois morte súbita
  function sdAcabou() {
    const a = sd.golos[0], b = sd.golos[1], ta = sd.tent[0], tb = sd.tent[1];
    if (ta <= 3 && tb <= 3) {
      if (a + (3 - ta) < b || b + (3 - tb) < a) return true;
      if (ta === 3 && tb === 3) return a !== b;
      return false;
    }
    if (ta === tb) return a !== b || ta >= 9;
    return false;
  }

  /* ---------- golos, intervalo e fim ---------- */
  function golo(eq) {
    golos[eq]++;
    fase = 'golo'; ft = 0; ultimoGolo = eq; bp = null;
    bola.dono = null; bola.vx *= 0.2; bola.vy *= 0.2;
    sfx('golo'); sfx('multidao'); G.shake = 0.9;
    for (let i = 0; i < 5; i++) confettis(rnd(5, 95), rnd(5, 45), 22);
    robos.forEach(function (p) { if (p.eq === eq) p.festeja = 3; });
    vibra(80);
    if (eq === 0) { if (G.addStars) G.addStars(3); banner('GOLO DO ISAAC! ⚽🤖', 2800); diz('Golo! Golo do Isaac!', true); }
    else if (humano[1]) { banner('GOLO DO PAI! ⚽🤖', 2800); diz('Golo do pai!', true); }
    else { banner('Golo dos robôs laranja 🟠', 2400); diz('Golo dos robôs!', true); }
  }
  function intervalo() {
    fase = 'intervalo'; ft = 0; segunda = true; bp = null;
    bola.dono = null; bola.vx = 0; bola.vy = 0;
    sfx('apito'); sfx('multidao');
    banner('Intervalo! ' + golos[0] + ' - ' + golos[1] + ' 🔋', 3000);
    diz('Intervalo! Os robôs vão carregar as baterias.', true);
  }
  function acabaTempo() {
    sfx('apito'); sfx('multidao');
    if (golos[0] !== golos[1]) { acaba(); return; }
    sd = { golos: [0, 0], tent: [0, 0], hist: [[], []], vez: 0 };
    bp = null;
    bola.dono = null; bola.vx = 0; bola.vy = 0;
    fase = 'pausa'; ft = 0;
    pausa = { t: 2.8, fn: function () { marcaPenalti(0, true); } };
    banner('Empate! DESEMPATE POR PENÁLTIS 🥅', 2800);
    diz('Empate! Agora há desempate por penáltis!', true);
  }
  function acaba() {
    fase = 'fim'; ft = 0; pen = null; bp = null;
    let venc = golos[0] > golos[1] ? 0 : (golos[1] > golos[0] ? 1 : -1);
    if (venc < 0 && sd) venc = sd.golos[0] > sd.golos[1] ? 0 : (sd.golos[1] > sd.golos[0] ? 1 : -1);
    fimInfo = { venc: venc };
    bola.dono = null; bola.vx = 0; bola.vy = 0;
    sfx('tada'); sfx('multidao');
    for (let i = 0; i < 8; i++) confettis(rnd(5, 95), rnd(5, 50), 26);
    robos.forEach(function (p) { p.festeja = 99; });
    if (venc === 0) { diz('Fim do jogo! A taça é do Isaac!', true); if (G.addStars) G.addStars(5); }
    else if (venc === 1) diz(humano[1] ? 'Fim do jogo! A taça é do pai! Muito bem, Isaac!' : 'Fim do jogo! Ganharam os robôs laranja. Joga outra vez!', true);
    else diz('Fim do jogo! Empate! A taça é para os dois!', true);
    held = {};
  }

  /* ---------- partículas ---------- */
  function confettis(x, y, n) {
    for (let i = 0; i < n && parts.length < 500; i++) {
      const a = rnd(0, TAU), v = rnd(10, 45);
      parts.push({ tipo: 'conf', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 15, t: 0, vida: rnd(0.8, 1.6), rot: rnd(0, TAU), vr: rnd(-9, 9), cor: CONF[(Math.random() * CONF.length) | 0] });
    }
  }
  function textoVoa(x, y, txt, cor) { parts.push({ tipo: 'txt', x: x, y: y, vx: 0, vy: -8, t: 0, vida: 1, txt: txt, cor: cor || '#ffd166' }); }

  /* ---------- toques (multi-toque, um comando para cada jogador) ---------- */
  let cvEl = null;
  function onDown(e) { if (e.preventDefault) e.preventDefault(); toqueDown(e.pointerId == null ? 1 : e.pointerId, { x: e.clientX, y: e.clientY }); }
  function onUp(e) { toqueUp(e.pointerId == null ? 1 : e.pointerId); }
  function ligaToques() {
    if (typeof document === 'undefined') return;
    desligaToques();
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
  function botaoEm(p) {
    for (let i = 0; i < botoes.length; i++) {
      const b = botoes[i];
      if (b.w ? (p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) : Math.hypot(p.x - b.x, p.y - b.y) <= b.r * 1.2) return b;
    }
    return null;
  }
  function toqueDown(id, p) {
    const b = botaoEm(p);
    if (!b) return;
    const k = b.nome + b.j;
    toques[id] = k; held[k] = true;
    carrega(b.nome, b.j);
  }
  function toqueUp(id) {
    const k = toques[id];
    if (k) held[k] = false;
    delete toques[id];
  }
  function muda(j, d) { nums[j] = ((nums[j] - 1 + d + 100) % 100) + 1; sfx('pop'); guarda(); }
  function carrega(nome, j) {
    vibra(12);
    if (fase === 'escolha') {
      if (nome === 'menos') { muda(j, -1); repeteT = 0.45; }
      else if (nome === 'mais') { muda(j, 1); repeteT = 0.45; }
      else if (nome === 'sozinho') comeca(1);
      else if (nome === 'dois') comeca(2);
      return;
    }
    if (nome === 'outra') { voltaEscolha(); sfx('pop'); return; }
    if (nome === 'entrar') { humano[1] = true; modo = 2; sfx('suit'); diz('O pai entrou! Agora é o Isaac contra o pai!', true); banner('🙋 O PAI ENTROU!', 1800); return; }
    carregou[nome + j] = true;
  }
  function seg(nome, j) {
    if (held[nome + j]) return true;
    const I = G.input;
    if (j !== 0 || !I || !I.isHeld) return false;
    const map = { esq: 'left', dir: 'right', cima: 'up', baixo: 'down' };
    return !!(map[nome] && I.isHeld(map[nome]));
  }
  function premiu(nome, j) {
    if (carregou[nome + j]) return true;
    const I = G.input;
    if (j !== 0 || !I || !I.justPressed) return false;
    const map = { chuta: 'fire', passa: 'horn', defende: 'chama' };
    return !!(map[nome] && I.justPressed(map[nome]));
  }
  function dirDe(j) {
    let x = 0, y = 0;
    if (seg('esq', j)) x -= 1; if (seg('dir', j)) x += 1;
    if (seg('cima', j)) y -= 1; if (seg('baixo', j)) y += 1;
    return { x: x, y: y };
  }

  /* ---------- arrumar o ecrã ---------- */
  const IC = { chuta: ['⚽', '#e63946'], passa: ['🤝', '#2a9d8f'], defende: ['🦾', '#8338ec'],
    cima: ['⬆', '#457b9d'], baixo: ['⬇', '#457b9d'], esq: ['◀', '#457b9d'], dir: ['▶', '#457b9d'] };
  function layout() {
    sa = seguro();
    const W = G.W, H = G.H;
    deitado = W > H * 1.15;
    const L = sa.l + 10, Rr = W - sa.r - 10, T = sa.t + 8, B = H - sa.b - 10;
    const out = [];
    paineis = [];
    if (fase === 'escolha') {
      const topo = deitado ? T + 54 : T + 112;
      const bh = clamp(Math.min(H * 0.12, 86), 54, 86);
      const by = B - bh;
      const cw = (Rr - L - 14) / 2, ch = by - 14 - topo;
      [0, 1].forEach(function (j) {
        const cx = L + j * (cw + 14);
        paineis.push({ x: cx, y: topo, w: cw, h: ch, j: j });
        const r = clamp(Math.min(cw * 0.13, ch * 0.11), 20, 34);
        const ny = topo + ch - r - 10;
        out.push({ nome: 'menos', j: j, x: cx + r + 10, y: ny, r: r, ic: '◀', cor: '#ffd166' });
        out.push({ nome: 'mais', j: j, x: cx + cw - r - 10, y: ny, r: r, ic: '▶', cor: '#ffd166' });
      });
      const bw = (Rr - L - 14) / 2;
      out.push({ nome: 'sozinho', j: 0, x: L, y: by, w: bw, h: bh, txt: '🤖 SOZINHO', sub: 'contra o computador', cor: '#3a86ff' });
      out.push({ nome: 'dois', j: 0, x: L + bw + 14, y: by, w: bw, h: bh, txt: '👨‍👦 A DOIS', sub: 'o Isaac contra o pai', cor: '#fb8500' });
      botoes = out;
      const k = Math.min(W / (FW + 8), H / FH);
      K = k; F = { x: (W - FW * k) / 2, y: (H - FH * k) / 2, w: FW * k, h: FH * k };
      return;
    }
    let area, pain;
    if (deitado) {
      const r = clamp(Math.min((B - T - 70) / 8.8, W * 0.034), 20, 38);
      const pw = r * 6.4;
      pain = [{ x: L, y: T + 40, w: pw, h: B - T - 40, j: 0, r: r }, { x: Rr - pw, y: T + 64, w: pw, h: B - T - 64, j: 1, r: r }];
      area = { x: L + pw + 8, y: T + 44, w: Rr - pw * 2 - L - 16, h: B - T - 44 };
    } else {
      // ao alto: o campo logo por baixo do marcador e os comandos a ocupar o resto
      const k0 = Math.min((Rr - L) / (FW + 8), (H * 0.5) / (FH + 2));
      const top = Math.min(T + 48 + (FH + 3) * k0 + 10, B - 220);
      const ph = B - top;
      area = { x: L, y: T + 48, w: Rr - L, h: top - 10 - (T + 48) };
      if (fase === 'fim') {                  // a taça: o campo vai para o meio do ecrã
        area = { x: L, y: T + 48, w: Rr - L, h: B - T - 48 };
        pain = [];
      } else if (!humano[1]) {
        // sozinho: um comando largo, como o de uma consola, e por baixo o botão do pai
        const fh = 54, gh = ph - fh - 10;
        const r = clamp(Math.min((Rr - L) / 4 * 0.45, (gh - 30) / 3 * 0.45), 20, 46);
        pain = [{ x: L, y: top, w: Rr - L, h: gh, j: 0, r: r, largo: true }, { x: L, y: top + gh + 10, w: Rr - L, h: fh, j: 1, r: r, fino: true }];
      } else {
        const pw = (Rr - L - 10) / 2;
        const r = clamp(Math.min(pw / 6.6, (ph - 36) / 8.8), 20, 38);
        pain = [{ x: L, y: top, w: pw, h: ph, j: 0, r: r }, { x: L + pw + 10, y: top, w: pw, h: ph, j: 1, r: r }];
      }
    }
    // o maior campo que couber (com as balizas para fora das linhas)
    K = Math.max(1, Math.min(area.w / (FW + 8), area.h / (FH + 3)));
    F = { x: area.x + (area.w - FW * K) / 2, y: area.y + (area.h - FH * K) / 2, w: FW * K, h: FH * K };
    if (fase === 'fim') {
      const bw = Math.min(F.w * 0.7, 320), bh = clamp(F.h * 0.16, 48, 72);
      out.push({ nome: 'outra', j: 0, x: F.x + (F.w - bw) / 2, y: F.y + F.h - bh - 8, w: bw, h: bh, txt: '⚽ OUTRO JOGO', cor: '#06d6a0' });
    }
    // os comandos: ⚽ 🤝 🦾 em cima e a cruz das setas por baixo
    const GRELHA = [['chuta', 'passa', 'defende'], [null, 'cima', null], ['esq', null, 'dir'], [null, 'baixo', null]];
    pain.forEach(function (pn) {
      paineis.push(pn);
      if (fase === 'fim') return;
      if (!humano[pn.j]) {
        if (pn.fino) out.push({ nome: 'entrar', j: pn.j, x: pn.x, y: pn.y, w: pn.w, h: pn.h, txt: '🙋 PAI ENTRA (joga contra o Isaac)', cor: COR_EQ[1] });
        else out.push({ nome: 'entrar', j: pn.j, x: pn.x + 10, y: pn.y + pn.h * 0.4, w: pn.w - 20, h: clamp(pn.h * 0.24, 50, 80), txt: '🙋 PAI ENTRA', cor: COR_EQ[1] });
        return;
      }
      const lab = 30;
      if (pn.largo) {
        // comando de consola: a cruz das setas à esquerda e ⚽ 🤝 🦾 à direita
        const cw = pn.w / 4, chh = (pn.h - lab) / 3;
        const r = Math.min(pn.r, cw * 0.42, chh * 0.45);
        const pos = { cima: [1, 0], esq: [0, 1], dir: [2, 1], baixo: [1, 2], chuta: [3, 0], passa: [3, 1], defende: [3, 2] };
        Object.keys(pos).forEach(function (nome) {
          const q = pos[nome];
          const x = q[0] === 3 ? pn.x + pn.w - r - 10 : pn.x + 6 + (cw * 0.95) * (q[0] + 0.5);
          out.push({ nome: nome, j: pn.j, x: x, y: pn.y + lab + chh * (q[1] + 0.5), r: r, ic: IC[nome][0], cor: IC[nome][1] });
        });
        return;
      }
      const cw = pn.w / 3, chh = (pn.h - lab) / 4;
      const r = Math.min(pn.r, cw * 0.44, chh * 0.44);
      GRELHA.forEach(function (lin, li) {
        lin.forEach(function (nome, col) {
          if (!nome) return;
          const big = li === 0 ? 1.06 : 1;
          out.push({ nome: nome, j: pn.j, x: pn.x + cw * (col + 0.5), y: pn.y + lab + chh * (li + 0.5) + (li === 0 ? -chh * 0.08 : 0), r: r * big, ic: IC[nome][0], cor: IC[nome][1] });
        });
      });
    });
    botoes = out;
  }
  function X(x) { return F.x + x * K; }
  function Y(y) { return F.y + y * K; }

  /* ---------- mexer ---------- */
  S.update = function (dt) {
    dt = Math.min(dt, 0.05);
    tempo += dt;
    falaCd = Math.max(0, falaCd - dt);
    avisoT = Math.max(0, avisoT - dt);
    if (fase === 'escolha') {
      repeteT -= dt;
      [0, 1].forEach(function (j) {
        if (repeteT <= 0 && (held['menos' + j] || held['mais' + j])) { muda(j, held['mais' + j] ? 1 : -1); repeteT = 0.1; }
      });
      if (G.input && G.input.justPressed && G.input.justPressed('fire')) comeca(1);
      carregou = {};
      return;
    }
    ft += dt;
    posteCd = Math.max(0, posteCd - dt);
    for (let i = 0; i < 4; i++) postFlash[i] = Math.max(0, postFlash[i] - dt);
    if (cartao) { cartao.t += dt; if (cartao.t > 2.4) cartao = null; }

    if (fase === 'fim') {
      if (premiu('chuta', 0) && ft > 1.5) voltaEscolha();
      robos.forEach(function (p) { festa(p, dt); });
      atualizaParts(dt);
      carregou = {};
      return;
    }

    // o relógio: 90' em ~3 minutos de bola a rolar
    if (!sd && (fase === 'jogo' || fase === 'saida' || fase === 'falta' || fase === 'canto' || fase === 'lancamento')) relogio += dt * 0.5;
    if (!dica && relogio > 2) { dica = true; banner('⚽ chuta · 🤝 passa · 🦾 defende', 2800); }
    if (!segunda && relogio >= 45 && (fase === 'jogo' || fase === 'saida')) intervalo();
    if (!sd && relogio >= 90 && (fase === 'jogo' || fase === 'saida' || fase === 'falta' || fase === 'canto' || fase === 'lancamento')) { relogio = 90; acabaTempo(); }

    escolheMeu(0); escolheMeu(1);

    /* ---- comandos e fases ---- */
    if (fase === 'jogo' || fase === 'saida') {
      if (fase === 'saida' && ft > 1) { fase = 'jogo'; ft = 0; }
      [0, 1].forEach(function (j) { if (humano[j]) comandoJogo(j, dt); });
    } else if (fase === 'falta') {
      if (ft > 1.6) {
        let melhor = null, md = 1e9;
        robos.forEach(function (p) { if (p.eq === bp.eq && !p.gk && p.tonto <= 0.3) { const d = dist(p, bola); if (d < md) { md = d; melhor = p; } } });
        if (!melhor) melhor = robos.filter(function (p) { return p.eq === bp.eq && !p.gk; })[0];
        melhor.x = bola.x - DIR[melhor.eq] * R * 1.2; melhor.y = bola.y; melhor.tonto = 0;
        daBola(melhor);
        robos.forEach(function (p) {            // os adversários afastam-se da bola
          if (p.eq === bp.eq || p.gk) return;
          const d = dist(p, bola) || 1;
          if (d < R * 4) { p.x = bola.x + (p.x - bola.x) / d * R * 4; p.y = bola.y + (p.y - bola.y) / d * R * 4; }
        });
        fase = 'jogo'; ft = 0; bp = null;
        sfx('whistle');
      }
    } else if (fase === 'canto' || fase === 'lancamento') {
      const h = humano[bp.eq];
      const quer = h && ft > 0.5 && (premiu('chuta', bp.eq) || premiu('passa', bp.eq));
      if (quer || (!h && ft > 1.4) || (h && ft > 6)) executaBolaParada();
    } else if (fase === 'penalti') {
      atualizaPenalti(dt);
    } else if (fase === 'golo') {
      if (ft > 3.2) pontapeSaida(1 - ultimoGolo);
    } else if (fase === 'intervalo') {
      if (ft > 3.4) { pontapeSaida(1); banner('2.ª parte! ⚽', 1800); }
    } else if (fase === 'pausa') {
      if (pausa && ft > pausa.t) { const fn = pausa.fn; pausa = null; fn(); }
    }

    /* ---- os robôs ---- */
    robos.forEach(function (p) {
      p.mola = Math.max(0, p.mola - dt);
      p.braco = Math.max(0, p.braco - dt);
      p.festeja = Math.max(0, p.festeja - dt);
      p.mergulho = Math.max(0, p.mergulho - dt);
      p.cd = Math.max(0, p.cd - dt);
      p.turbo = Math.max(0, p.turbo - dt);
      if (p.tonto > 0) {
        p.tonto -= dt; p.vx *= 0.85; p.vy *= 0.85;
        p.x += p.vx * dt; p.y += p.vy * dt;
        return;
      }
      const manual = humano[p.eq] && p === meu[p.eq] && (fase === 'jogo' || fase === 'saida');
      const naPen = pen && (p === pen.bate || p === pen.gr);
      if (!manual && !naPen) cerebro(p, dt);
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (Math.hypot(p.vx, p.vy) > 2) p.passo += dt * 10;
      p.x = clamp(p.x, R * 0.3, FW - R * 0.3);
      p.y = clamp(p.y, R * 0.4, FH - R * 0.4);
      robos.forEach(function (q) {              // não se atropelam
        if (q === p) return;
        const d = dist(p, q);
        if (d < R * 1.9 && d > 0.01) {
          const k = (R * 1.9 - d) / d * 0.25;
          p.x += (p.x - q.x) * k; p.y += (p.y - q.y) * k;
        }
      });
    });

    atualizaBola(dt);
    if (bola.dono && fase === 'jogo') pressao(dt);

    /* ---- o árbitro-robô anda sempre perto da jogada ---- */
    const aa = Math.atan2(bola.y - arbitro.y, bola.x - arbitro.x);
    if (dist(arbitro, bola) > FH * 0.3) {
      arbitro.x += Math.cos(aa) * V * 0.55 * dt; arbitro.y += Math.sin(aa) * V * 0.55 * dt;
      arbitro.passo += dt * 9;
    }
    arbitro.x = clamp(arbitro.x, 2, FW - 2); arbitro.y = clamp(arbitro.y, 2, FH - 2);

    atualizaParts(dt);
    carregou = {};
  };

  function atualizaParts(dt) {
    parts.forEach(function (q) {
      q.t += dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.tipo === 'conf') { q.vy += 40 * dt; q.vx *= 0.99; q.rot += q.vr * dt; }
    });
    parts = parts.filter(function (q) { return q.t < q.vida; });
  }

  // quem é o robô que cada jogador comanda: o que tem a bola ou o mais perto dela
  function escolheMeu(j) {
    if (!humano[j]) { meu[j] = null; return; }
    if (fase !== 'jogo' && fase !== 'saida') return;
    if (meu[j] && meu[j].gk) meu[j] = null;
    if (bola.dono && bola.dono.eq === j && !bola.dono.gk) { meu[j] = bola.dono; return; }
    trocaT[j] -= 1 / 60;
    if (trocaT[j] > 0 && meu[j]) return;
    trocaT[j] = 0.3;
    let melhor = meu[j], md = meu[j] ? dist(meu[j], bola) - 3 : 1e9;
    robos.forEach(function (p) {
      if (p.eq !== j || p.gk || p.tonto > 0) return;
      const d = dist(p, bola);
      if (d < md) { md = d; melhor = p; }
    });
    meu[j] = melhor;
  }

  function comandoJogo(j, dt) {
    const p = meu[j];
    if (!p || p.tonto > 0) return;
    const d = dirDe(j), m = Math.hypot(d.x, d.y);
    if (m > 0) {
      const vel = V * (bola.dono === p ? 0.84 : 1) * (p.turbo > 0 ? 1.35 : 1);
      p.vx = lerp(p.vx, d.x / m * vel, 0.25); p.vy = lerp(p.vy, d.y / m * vel, 0.25);
      p.olha = Math.atan2(p.vy, p.vx);
    } else { p.vx *= 0.8; p.vy *= 0.8; }
    if (premiu('chuta', j)) {
      if (bola.dono === p) {
        // remate: para onde o robô está virado, mas puxado para a baliza
        const aB = Math.atan2(CY - bola.y, linhaAtaca(j) - bola.x);
        const a = m > 0 ? angLerp(Math.atan2(d.y, d.x), aB, 0.55) : aB;
        chuta(p, 70, a + rnd(-0.1, 0.1));
      } else if (!bola.dono && dist(p, bola) < R * 2.4) { daBola(p); sfx('pop'); }
      else if (p.cd <= 0) { p.turbo = 0.6; p.cd = 1.2; sfx('hop'); textoVoa(p.x, p.y - R * 1.5, 'zum!', '#00e5ff'); }
    }
    if (premiu('passa', j)) {
      if (bola.dono === p) passa(p);
      else if (bola.dono && bola.dono.eq === j && bola.dono !== p) { passaPara(bola.dono, p, bola.dono.gk ? 0.5 : 0); }
      else if (avisoT <= 0) { avisoT = 2; sfx('bip'); textoVoa(p.x, p.y - R * 1.5, 'bip!', '#ffd166'); }
    }
    if (premiu('defende', j) && p.cd <= 0) {
      p.braco = 0.5; p.cd = 0.6;
      sfx('clic');
      const dono = bola.dono;
      if (dono && dono.eq !== j && !dono.gk && dist(p, dono) < R * 3) tentaRoubar(p, dono, 0.65);
      else if (!dono && dist(p, bola) < R * 3.2 && !(bola.voo > 0 && bola.ultimo && bola.ultimo.eq !== j && bola.ultimo.gk)) { daBola(p); sfx('pop'); }
    }
  }

  function atualizaPenalti(dt) {
    const p = pen;
    p.t += dt;
    const gr = p.gr, bate = p.bate;
    const bateH = humano[p.eq], defH = humano[1 - p.eq];
    if (!p.batido) {
      if (bateH) { const d = dirDe(p.eq); p.mira = clamp(p.mira + d.y * dt * 1.6, -1, 1); }
      else p.mira = lerp(p.mira, p.iaMira, dt * 2);
      const vai = bateH ? (p.t > 0.6 && premiu('chuta', p.eq)) || p.t > 8 : p.t > (defH ? 2.6 : 2);
      if (vai) {
        p.batido = true; p.pos = 0;
        const destino = { x: linhaAtaca(p.eq), y: CY + p.mira * GW * 0.47 };
        chuta(bate, 70, Math.atan2(destino.y - bola.y, destino.x - bola.x));
        bola.livre = 5;   // quem bate não volta a apanhar a bola
      }
    }
    // o guarda-redes
    const lim = GW * 0.55;
    if (defH) {
      const d = dirDe(1 - p.eq);
      if (gr.mergulho <= 0) gr.y = clamp(gr.y + d.y * V * 0.85 * dt, CY - lim, CY + lim);
      if ((premiu('defende', 1 - p.eq) || premiu('chuta', 1 - p.eq)) && gr.mergulho <= 0 && gr.cd <= 0) {
        gr.mergulho = 0.55; gr.cd = 0.9;
        gr.mDir = d.y !== 0 ? Math.sign(d.y) : (gr.y < CY - 1 ? -1 : (gr.y > CY + 1 ? 1 : 0));
        sfx('whoosh');
      }
    } else if (p.batido && !p.decidiu) {
      // o computador adivinha o lado (e às vezes engana-se)
      p.decidiu = true;
      const tempoChega = Math.abs((linhaDefende(gr.eq) - bola.x) / (bola.vx || 1));
      const cruza = bola.y + bola.vy * tempoChega;
      const errado = Math.random() < (modo === 1 && gr.eq === 1 ? 0.5 : 0.4);
      const alvo = errado ? CY - (cruza - CY) - Math.sign(cruza - CY || 1) * 2 : cruza;
      gr.mDir = Math.sign(alvo - gr.y) || (Math.random() < 0.5 ? -1 : 1);
      gr.mergulho = 0.55; gr.cd = 0.9;
    }
    if (gr.mergulho > 0) gr.y = clamp(gr.y + gr.mDir * V * 2.6 * dt, CY - lim - 1, CY + lim + 1);
    gr.x = linhaDefende(gr.eq) + DIR[gr.eq] * R * 0.7;
    gr.vx = 0; gr.vy = 0;
    gr.olha = Math.atan2(bola.y - gr.y, bola.x - gr.x);
    bate.vx *= 0.8; bate.vy *= 0.8;
    if (p.batido) {
      p.pos += dt;
      if (!p.res && p.pos > 2.6) penResultado(bola.dono === gr ? 'defesa' : 'fora');
    }
    if (p.res) {
      p.resT += dt;
      if (p.resT > 2.2) depoisPenalti();
    }
  }

  /* ---------- a bola ---------- */
  function atualizaBola(dt) {
    bola.livre = Math.max(0, bola.livre - dt);
    bola.voo = Math.max(0, bola.voo - dt);
    if (bola.dono) {
      const p = bola.dono;
      const a = Math.hypot(p.vx, p.vy) > 3 ? Math.atan2(p.vy, p.vx) : p.olha;
      p.olha = a;
      bola.x = clamp(lerp(bola.x, p.x + Math.cos(a) * R * 1.2, 0.45), RB, FW - RB);
      bola.y = clamp(lerp(bola.y, p.y + Math.sin(a) * R * 1.2, 0.45), RB, FH - RB);
      bola.rot += Math.hypot(p.vx, p.vy) * dt * 0.3;
      return;
    }
    if (fase === 'canto' || fase === 'lancamento' || fase === 'falta' && bp) { bola.vx *= 0.8; bola.vy *= 0.8; }
    bola.x += bola.vx * dt; bola.y += bola.vy * dt;
    bola.rot += Math.hypot(bola.vx, bola.vy) * dt * 0.2;
    const atrito = Math.pow(fase === 'penalti' ? 0.6 : 0.45, dt);
    bola.vx *= atrito; bola.vy *= atrito;

    // PRIMEIRO vê-se quem apanha a bola (senão um remate encostado atravessava o guarda-redes)
    bola.sem = Math.max(0, (bola.sem || 0) - dt);
    if ((fase === 'jogo' || fase === 'saida') && bola.sem <= 0) {
      let dono = null, md = 1e9;
      robos.forEach(function (p) {
        if (p.tonto > 0) return;
        if (p === bola.ultimo && bola.livre > 0) return;
        if (bola.voo > 0 && bola.ultimo && p.eq !== bola.ultimo.eq && !(p.gk && naArea(p.eq, p))) return;   // bola no ar
        const alcance = p.gk ? R * (p.mergulho > 0 ? 2.1 : 1.6) : R * (p.braco > 0 ? 2.2 : 1.35);
        const d = dist(p, bola);
        if (d < alcance && d < md) { md = d; dono = p; }
      });
      if (dono) {
        // um remate forte do adversário às vezes ressalta (no guarda-redes é palmada para canto)
        const vel = Math.hypot(bola.vx, bola.vy);
        const contra = bola.ultimo && bola.ultimo.eq !== dono.eq;
        if (contra && vel > 38 && Math.random() < (dono.gk ? 0.3 : 0.28)) desvia(dono, vel);
        else { daBola(dono); if (dono.gk) sfx('boing'); }
      }
    } else if (fase === 'penalti' && pen && pen.batido && !pen.res) {
      const gr = pen.gr;
      // só se apanha quando a bola chega à linha do guarda-redes
      const alcance = R * (gr.mergulho > 0 ? 1.5 : 1.15);
      if (Math.abs(bola.x - gr.x) < R * 0.9 && Math.abs(bola.y - gr.y) < alcance) { daBola(gr); penResultado('defesa'); }
    }
    if (bola.dono) return;

    // os postes: CLONG!
    POSTES.forEach(function (q, i) {
      const d = Math.hypot(bola.x - q.x, bola.y - q.y);
      if (d < RB + POSTE && d > 0.001) {
        const nx = (bola.x - q.x) / d, ny = (bola.y - q.y) / d;
        const vn = bola.vx * nx + bola.vy * ny;
        bola.x = q.x + nx * (RB + POSTE + 0.05); bola.y = q.y + ny * (RB + POSTE + 0.05);
        if (vn < 0) {
          bola.vx = (bola.vx - 2 * vn * nx) * 0.75; bola.vy = (bola.vy - 2 * vn * ny) * 0.75;
          postFlash[i] = 0.6;
          if (posteCd <= 0) {
            posteCd = 0.5;
            sfx('clong'); G.shake = Math.max(G.shake || 0, 0.35); vibra(60);
            textoVoa(q.x, q.y - 3, 'CLONG!', '#ffd166');
            banner('CLONG! Bateu no POSTE! 🥅', 1600);
            diz('Clong! No poste!');
          }
        }
      }
    });

    if (fase !== 'jogo' && fase !== 'saida' && fase !== 'penalti') {
      // bola parada ou festa: só não deixa a bola fugir do campo
      bola.x = clamp(bola.x, -2, FW + 2); bola.y = clamp(bola.y, RB, FH - RB);
      return;
    }
    // linhas laterais: lançamento
    if (bola.y < -RB * 0.3 || bola.y > FH + RB * 0.3) {
      if (fase === 'penalti') { penResultado('fora'); bola.vx = 0; bola.vy = 0; bola.y = clamp(bola.y, RB, FH - RB); return; }
      const eq = bola.ultimo ? 1 - bola.ultimo.eq : 0;
      bolaParada('lancamento', eq, clamp(bola.x, 4, FW - 4), bola.y < CY ? 0.2 : FH - 0.2);
      return;
    }
    // linhas de baliza: golo, canto ou pontapé de baliza
    [0, FW].forEach(function (lx) {
      const passou = lx === 0 ? bola.x < -RB * 0.2 : bola.x > FW + RB * 0.2;
      if (!passou || (fase !== 'jogo' && fase !== 'saida' && fase !== 'penalti')) return;
      const defende = lx === 0 ? 0 : 1;     // a equipa 0 defende a baliza da esquerda
      if (Math.abs(bola.y - CY) < GW / 2 - RB * 0.2) {
        bola.x = lx === 0 ? -2 : FW + 2; bola.vx *= 0.15; bola.vy *= 0.15;
        if (fase === 'penalti') penResultado('golo'); else golo(1 - defende);
        return;
      }
      if (fase === 'penalti') { penResultado('fora'); bola.vx = 0; bola.vy = 0; bola.x = clamp(bola.x, -2, FW + 2); return; }
      if (bola.ultimo && bola.ultimo.eq === defende) bolaParada('canto', 1 - defende, lx === 0 ? 0.4 : FW - 0.4, bola.y < CY ? 0.4 : FH - 0.4);
      else pontapeBaliza(defende);
    });
  }

  function desvia(p, vel) {
    bola.ultimo = p; bola.livre = 0.3;
    if (p.gk) {
      // palmada: a bola salta por cima para fora, ao lado do poste — é canto!
      const lado = bola.y < CY ? -1 : 1;
      const alvo = { x: linhaDefende(p.eq) - DIR[p.eq] * 3, y: CY + lado * (GW / 2 + rnd(5, 10)) };
      const a = Math.atan2(alvo.y - bola.y, alvo.x - bola.x), d = Math.hypot(alvo.x - bola.x, alvo.y - bola.y);
      bola.vx = Math.cos(a) * (d * 0.95 + 14); bola.vy = Math.sin(a) * (d * 0.95 + 14);
      bola.voo = 0.6; bola.vooT = 0.6; bola.sem = 1.2;
      p.mergulho = 0.4; p.braco = 0.4;
      sfx('boing'); textoVoa(p.x, p.y - 3, 'palmada!', '#ffd166');
    } else {
      // ressalto no robô: plim!
      const a = Math.atan2(-bola.vy, -bola.vx) + (Math.random() < 0.5 ? -1 : 1) * rnd(0.6, 1.5);
      bola.vx = Math.cos(a) * vel * 0.5; bola.vy = Math.sin(a) * vel * 0.5;
      bola.sem = 0.25; p.braco = 0.3;
      sfx('ping');
    }
  }

  /* ---------- pressão sobre quem tem a bola (roubos e faltas) ---------- */
  function pressao(dt) {
    const d0 = bola.dono;
    if (d0.gk) { d0.pressao = 0; return; }
    let perto = null, md = 1e9;
    robos.forEach(function (p) {
      if (p.eq === d0.eq || p.tonto > 0 || p.gk) return;
      if (humano[p.eq] && p === meu[p.eq]) return;   // o nosso rouba com o 🦾
      const d = dist(p, d0);
      if (d < md) { md = d; perto = p; }
    });
    if (perto && md < R * 2.1) {
      d0.pressao += dt;
      const h = humano[d0.eq] && d0 === meu[d0.eq];
      if (d0.pressao > (h ? 1.0 : 0.7)) {
        d0.pressao = 0;
        if (Math.random() < (h ? 0.7 : 0.88)) { daBola(perto); sfx('pop'); }
        else falta(perto, d0);
      }
    } else d0.pressao = Math.max(0, d0.pressao - dt);
  }

  /* ---------- o cérebro dos robôs que jogam sozinhos ---------- */
  function vaiPara(p, tx, ty, vel) {
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
    if (d < R * 0.4) { p.vx *= 0.8; p.vy *= 0.8; return; }
    const v = Math.min(vel, d * 3);
    p.vx = lerp(p.vx, dx / d * v, 0.12); p.vy = lerp(p.vy, dy / d * v, 0.12);
    if (Math.hypot(p.vx, p.vy) > 2) p.olha = Math.atan2(p.vy, p.vx);
  }
  function festa(p, dt) {
    if (p.festeja > 0) {
      p.passo += dt * 6;
      p.vx = lerp(p.vx, Math.cos(p.passo * 0.8 + p.i) * V * 0.35, 0.1);
      p.vy = lerp(p.vy, Math.sin(p.passo * 0.6 + p.i) * V * 0.3, 0.1);
      p.olha += dt * 6;
    } else { p.vx *= 0.85; p.vy *= 0.85; }
    p.x = clamp(p.x + p.vx * dt, R, FW - R); p.y = clamp(p.y + p.vy * dt, R, FH - R);
    p.festeja = Math.max(0, p.festeja - dt);
  }
  function cerebro(p, dt) {
    if (p.gk && bola.dono === p && (fase === 'jogo' || fase === 'saida' || fase === 'falta')) { cerebroGR(p, dt); return; }
    if (fase === 'intervalo') { const q = posForm(p.eq, p.fl, p.fa); vaiPara(p, q.x, q.y, V * 0.4); return; }
    if (fase === 'golo' || fase === 'pausa') {
      if (p.festeja > 0) { p.passo += dt * 6; p.vx = lerp(p.vx, Math.cos(p.passo) * V * 0.4, 0.1); p.vy = lerp(p.vy, Math.sin(p.passo * 0.7) * V * 0.3, 0.1); }
      else { p.vx *= 0.85; p.vy *= 0.85; }
      return;
    }
    if (fase === 'falta') {
      if (p.eq !== bp.eq && !p.gk) {
        const d = dist(p, bola) || 1;
        if (d < R * 4) { vaiPara(p, bola.x + (p.x - bola.x) / d * R * 5, bola.y + (p.y - bola.y) / d * R * 5, V * 0.6); return; }
      }
      p.vx *= 0.85; p.vy *= 0.85;
      return;
    }
    if (fase === 'canto' || fase === 'lancamento') {
      if (bp && p === bp.bate) { p.vx = 0; p.vy = 0; return; }
      if (p.gk) { const lx = linhaDefende(p.eq) + DIR[p.eq] * R * 0.8; vaiPara(p, lx, clamp(lerp(CY, bola.y, 0.3), CY - GW * 0.5, CY + GW * 0.5), V * 0.6); return; }
      vaiPara(p, p.tx, p.ty, V * 0.7);
      return;
    }
    if (fase === 'penalti') { vaiPara(p, p.tx, p.ty, V * 0.7); return; }
    if (p.gk) { cerebroGR(p, dt); return; }

    const fraco = modo === 1 && p.eq === 1;      // o computador é um bocadinho mais fraco
    const k60 = dt * 60;
    if (bola.dono === p) {
      // conduzir para a baliza, a fugir do adversário mais perto
      const alx = linhaAtaca(p.eq);
      let ang = Math.atan2(CY - p.y, alx - p.x);
      let adv = null, md = 1e9;
      robos.forEach(function (q) { if (q.eq !== p.eq) { const d = dist(q, p); if (d < md) { md = d; adv = q; } } });
      if (adv && md < R * 5) ang += (p.y < adv.y ? -0.7 : 0.7) * (1 - md / (R * 5));
      vaiPara(p, p.x + Math.cos(ang) * 30, p.y + Math.sin(ang) * 30, V * 0.8);
      if (avanco(p.eq, p.x) < 0.3 && adv && md < R * 3 && Math.random() < 0.03 * k60) {
        // aperto lá atrás: chuta para a frente e para o lado (muitas vezes sai — lançamento)
        const lado = p.y < CY ? -1 : 1;
        chuta(p, 58, Math.atan2(lado * 0.9, DIR[p.eq] * 0.6));
        return;
      }
      const dB = Math.abs(p.x - alx);
      if (dB < FW * 0.32 && p.mola <= 0 && Math.random() < (fraco ? 0.03 : 0.04) * k60) {
        const abre = GW * (fraco ? 0.45 : 0.36);
        chuta(p, 66, Math.atan2((CY + rnd(-1, 1) * abre) - bola.y, alx - bola.x));
      } else if (Math.random() < 0.012 * k60) {
        // na equipa de um humano, passa de preferência para o robô dele
        const q = humano[p.eq] && meu[p.eq] && meu[p.eq] !== p ? meu[p.eq] : melhorColega(p);
        if (q) passaPara(p, q);
      }
      return;
    }
    const temos = bola.dono && bola.dono.eq === p.eq;
    if (temos) {                                  // temos a bola: subir e abrir
      const q = posForm(p.eq, clamp(p.fl + (bola.y - CY) / FH * 0.3, 0.08, 0.92), clamp(p.fa + 0.18, 0, 0.9));
      vaiPara(p, q.x, q.y, V * 0.66);
      return;
    }
    if (bola.dono && bola.dono.gk) {
      // o guarda-redes adversário tem a bola: ninguém lha tira, afastam-se e esperam
      const gr = bola.dono, dG = dist(p, gr) || 1;
      if (dG < R * 5.5) vaiPara(p, p.x + (p.x - gr.x) / dG * R * 6, p.y + (p.y - gr.y) / dG * R * 6, V * 0.7);
      else { const q = posForm(p.eq, p.fl, p.fa); vaiPara(p, q.x, q.y, V * 0.55); }
      return;
    }
    // não temos a bola: o mais perto vai buscá-la, os outros guardam a posição
    let maisPerto = null, md = 1e9;
    robos.forEach(function (q) {
      if (q.eq !== p.eq || q.gk || q.tonto > 0) return;
      if (humano[q.eq] && q === meu[q.eq]) return;     // o robô do humano vai sozinho, se quiser
      const d = dist(q, bola);
      if (d < md) { md = d; maisPerto = q; }
    });
    if (maisPerto === p) vaiPara(p, bola.x, bola.y, V * 0.8);
    else {
      const q = posForm(p.eq, clamp(p.fl + (bola.y - CY) / FH * 0.28, 0.08, 0.92), clamp(p.fa - 0.1, 0.08, 0.9));
      vaiPara(p, q.x, q.y, V * 0.6);
    }
  }

  function cerebroGR(p, dt) {
    const linha = linhaDefende(p.eq), dentro = DIR[p.eq];
    p.olha = Math.atan2(bola.y - p.y, bola.x - p.x);
    if (bola.dono === p) {                        // agarrou: devolve a bola ao jogo
      p.segura -= dt;
      if (p.segura <= 0 && (fase === 'jogo' || fase === 'saida')) {
        let melhor = null, nota0 = -1e9;
        robos.forEach(function (q) {
          if (q.eq !== p.eq || q.gk || q.tonto > 0) return;
          let nota = dist(q, p) / FW;
          robos.forEach(function (r) { if (r.eq !== p.eq && dist(r, q) < R * 3) nota -= 1.5; });
          if (humano[p.eq] && q === meu[p.eq]) nota += 0.3;    // de preferência para o robô do humano
          if (nota > nota0) { nota0 = nota; melhor = q; }
        });
        if (melhor && nota0 > -1) passaPara(p, melhor, 0.5);
        else chuta(p, 55, Math.atan2(CY - p.y, linhaAtaca(p.eq) - p.x), 0.5);
      }
      p.vx *= 0.8; p.vy *= 0.8;
      return;
    }
    // fica na linha a seguir a bola e, se vier um remate, atira-se (às vezes para o lado errado)
    const lim = GW * 0.55;
    let ty = clamp(CY + (bola.y - CY) * 0.75, CY - lim, CY + lim), rapido = 1;
    const vindo = !bola.dono && (dentro > 0 ? bola.vx < 0 : bola.vx > 0);
    if (!vindo) p.erro = undefined;
    if (vindo && Math.abs(bola.vx) > 16) {
      const tc = Math.abs((linha - bola.x) / bola.vx);
      const cruza = bola.y + bola.vy * tc;
      if (Math.abs(cruza - CY) < GW) {
        if (p.erro === undefined) {
          const fraco = modo === 1 && p.eq === 1;
          p.errado = Math.random() < (fraco ? 0.27 : 0.28);
          p.erro = rnd(-1, 1) * GW * 0.3;
        }
        const destino = p.errado ? CY - (cruza - CY) * 0.9 : cruza + p.erro;
        ty = clamp(destino, CY - lim, CY + lim); rapido = 1.9; p.mergulho = 0.35;
      }
    }
    const perto = Math.abs(bola.x - linha) < FW * 0.2;
    let tx = linha + dentro * (perto ? R * 0.6 : R * 1.2);
    const ameaca = (!bola.dono || bola.dono.eq !== p.eq) && naArea(p.eq, bola);
    if (ameaca && !vindo) { tx = lerp(linha, bola.x, 0.4); ty = lerp(CY, bola.y, 0.4); rapido = 1.3; }
    p.vx = lerp(p.vx, (tx - p.x) * 3.2, 0.2);
    p.vy = lerp(p.vy, (ty - p.y) * 4, 0.3);
    const vmax = V * 0.6 * rapido, v = Math.hypot(p.vx, p.vy);
    if (v > vmax) { p.vx = p.vx / v * vmax; p.vy = p.vy / v * vmax; }
  }

  /* ================= desenho ================= */
  S.draw = function (c, t) {
    layout();
    fundo(c, t);
    if (fase === 'escolha') { desenhaEscolha(c, t); return; }
    relva(c, t);
    ajudaPenalti(c, t);
    // o árbitro e os robôs, de cima para baixo
    const lista = robos.slice();
    lista.push({ arb: true, y: arbitro.y });
    lista.sort(function (a, b) { return a.y - b.y; });
    lista.forEach(function (p) { if (p.arb) desenhaArbitro(c, t); else desenhaJogador(c, p, t); });
    desenhaBola(c);
    desenhaParts(c);
    desenhaDicaBolaParada(c, t);
    marcador(c);
    paineis.forEach(function (pn) { desenhaPainel(c, pn); });
    botoes.forEach(function (b) { desenhaBotao(c, b); });
    if (fase === 'fim') desenhaTaca(c, t);
  };

  // a bancada é de robôs: cabecinhas com olhos que piscam
  function fundo(c, t) {
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1b2440'); g.addColorStop(1, '#0d1220');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const passo = clamp(Math.min(W, H) * 0.045, 13, 26), r = passo * 0.3;
    const gx = F.x - 5 * K, gy = F.y - 1.5 * K, gw = F.w + 10 * K, gh = F.h + 3 * K;
    let n = 0;
    for (let y = passo * 0.6; y < H; y += passo) {
      for (let x = passo * 0.6 + ((y / passo) % 2) * passo * 0.4; x < W; x += passo) {
        n++;
        if (fase !== 'escolha' && x > gx - r && x < gx + gw + r && y > gy - r && y < gy + gh + r) continue;
        const s = semente(n, 7);
        const sobe = Math.max(0, Math.sin((x / W) * 6 - t * 2.2)) * r * 0.9;
        c.globalAlpha = 0.55;
        c.fillStyle = CORES[Math.floor(s * CORES.length)];
        rr(c, x - r, y - r - sobe, r * 2, r * 1.7, r * 0.4); c.fill();
        const pisca = Math.sin(t * 2 + s * 40) > 0.96 ? 0.2 : 1;
        c.globalAlpha = 0.9;
        c.fillStyle = s < 0.5 ? '#7CFC00' : '#00e5ff';
        c.fillRect(x - r * 0.55, y - r * 0.4 - sobe, r * 0.38, r * 0.38 * pisca);
        c.fillRect(x + r * 0.17, y - r * 0.4 - sobe, r * 0.38, r * 0.38 * pisca);
      }
    }
    c.globalAlpha = 1;
  }

  function relva(c, t) {
    c.fillStyle = '#2f8f4e';
    rr(c, F.x - 1.5 * K, F.y - 1.5 * K, F.w + 3 * K, F.h + 3 * K, 6); c.fill();
    for (let i = 0; i < 12; i += 2) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(F.x + F.w / 12 * i, F.y, F.w / 12, F.h); }
    // um robô pintado no meio do campo
    c.save(); c.globalAlpha = 0.1; c.fillStyle = '#ffffff';
    const s = F.h * 0.12;
    rr(c, X(FW / 2) - s, Y(CY) - s * 0.8, s * 2, s * 1.6, s * 0.3); c.fill();
    c.globalAlpha = 0.16; c.fillStyle = '#7CFC00';
    circ(c, X(FW / 2) - s * 0.45, Y(CY) - s * 0.15, s * 0.22, '#7CFC00'); circ(c, X(FW / 2) + s * 0.45, Y(CY) - s * 0.15, s * 0.22, '#7CFC00');
    c.restore();
    const lw = Math.max(1.5, K * 0.4);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = lw;
    c.strokeRect(X(0), Y(0), F.w, F.h);
    c.beginPath(); c.moveTo(X(FW / 2), Y(0)); c.lineTo(X(FW / 2), Y(FH)); c.stroke();
    c.beginPath(); c.arc(X(FW / 2), Y(CY), 9 * K, 0, TAU); c.stroke();
    circ(c, X(FW / 2), Y(CY), lw * 1.2, '#fff');
    [0, FW].forEach(function (lx) {
      const dentro = lx === 0 ? 1 : -1;
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = lw;
      c.strokeRect(X(lx), Y(CY - AREA_W / 2), AREA_H * K * dentro, AREA_W * K);
      c.strokeRect(X(lx), Y(CY - GW * 0.8), 6 * K * dentro, GW * 1.6 * K);
      circ(c, X(lx + dentro * MARCA), Y(CY), lw * 1.2, '#fff');
      [0, FH].forEach(function (cy) {                 // bandeirolas de canto
        c.strokeStyle = '#fff'; c.lineWidth = lw * 0.8;
        c.beginPath(); c.moveTo(X(lx), Y(cy)); c.lineTo(X(lx), Y(cy) + (cy === 0 ? -1 : 1) * 3 * K); c.stroke();
        c.fillStyle = '#ffd166';
        c.beginPath(); const fy = Y(cy) + (cy === 0 ? -1 : 1) * 3 * K;
        c.moveTo(X(lx), fy); c.lineTo(X(lx) + dentro * 2.2 * K, fy + (cy === 0 ? 0.6 : -0.6) * K); c.lineTo(X(lx), fy + (cy === 0 ? 1.4 : -1.4) * K); c.closePath(); c.fill();
      });
      // a baliza com rede, para fora da linha
      const prof = 3.2 * K, bx = lx === 0 ? X(0) - prof : X(FW);
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(bx, Y(CY - GW / 2), prof, GW * K);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1;
      for (let i = 1; i < 8; i++) { const y = Y(CY - GW / 2) + GW * K / 8 * i; c.beginPath(); c.moveTo(bx, y); c.lineTo(bx + prof, y); c.stroke(); }
      for (let i = 1; i < 3; i++) { const x = bx + prof / 3 * i; c.beginPath(); c.moveTo(x, Y(CY - GW / 2)); c.lineTo(x, Y(CY + GW / 2)); c.stroke(); }
      c.strokeStyle = '#e9ecef'; c.lineWidth = lw * 1.6;
      c.beginPath(); c.moveTo(X(lx), Y(CY - GW / 2)); c.lineTo(lx === 0 ? bx : bx + prof, Y(CY - GW / 2));
      c.lineTo(lx === 0 ? bx : bx + prof, Y(CY + GW / 2)); c.lineTo(X(lx), Y(CY + GW / 2)); c.stroke();
    });
    // os postes de metal (brilham quando a bola lhes bate)
    POSTES.forEach(function (q, i) {
      const f = postFlash[i];
      if (f > 0) { c.globalAlpha = f; circ(c, X(q.x), Y(q.y), (POSTE + 2.2 * f) * K, '#ffd166'); c.globalAlpha = 1; }
      circ(c, X(q.x), Y(q.y), POSTE * K * 1.25, '#495057');
      circ(c, X(q.x), Y(q.y), POSTE * K, f > 0 ? '#fff3b0' : '#ced4da');
      circ(c, X(q.x) - POSTE * K * 0.3, Y(q.y) - POSTE * K * 0.3, POSTE * K * 0.35, '#ffffff');
    });
  }

  // o robô visto de cima: rodas ou lagartas, perna-mola para chutar, braços para defender
  function desenhaRobo(c, x, y, ang, s, A, o) {
    c.save(); c.translate(x, y);
    if (o.festeja > 0) { const k = Math.sin(tempo * 14 + (o.i || 0)) * 0.08; c.scale(1 + k, 1 - k); }
    if (o.tonto > 0) c.rotate(Math.sin(tempo * 10) * 0.5);
    c.rotate(ang + Math.PI / 2);   // o desenho olha "para cima"
    if (o.mergulho > 0) c.scale(1.25, 0.85);
    c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(0, s * 0.1, s * 0.78, s * 0.78, 0, 0, TAU); c.fill();
    // o disco da equipa
    c.strokeStyle = o.cor; c.lineWidth = Math.max(2, s * 0.14);
    c.beginPath(); c.arc(0, 0, s * 0.74, 0, TAU); c.stroke();
    // rodas ou lagartas
    c.fillStyle = '#2b2d42';
    if (A.rodas === 0) {
      [[-1, -0.38], [1, -0.38], [-1, 0.42], [1, 0.42]].forEach(function (w) { rr(c, w[0] * s * 0.55 - s * 0.12, w[1] * s - s * 0.17, s * 0.24, s * 0.34, s * 0.08); c.fill(); });
    } else {
      [-1, 1].forEach(function (sd) {
        c.fillStyle = '#2b2d42'; rr(c, sd * s * 0.56 - s * 0.13, -s * 0.56, s * 0.26, s * 1.14, s * 0.1); c.fill();
        c.strokeStyle = '#8d99ae'; c.lineWidth = Math.max(1, s * 0.04);
        for (let k = 0; k < 5; k++) { const yy = -s * 0.5 + ((k * s * 0.22 + (o.passo || 0) * s * 0.1) % (s * 1.0)); c.beginPath(); c.moveTo(sd * s * 0.56 - s * 0.11, yy); c.lineTo(sd * s * 0.56 + s * 0.11, yy); c.stroke(); }
      });
    }
    // a perna-mola (chuta)
    if (o.mola > 0) {
      const ext = Math.sin(clamp(1 - o.mola / 0.28, 0, 1) * Math.PI);
      const y0 = -s * 0.5, y1 = -s * (0.55 + 0.55 * ext);
      c.strokeStyle = '#adb5bd'; c.lineWidth = Math.max(1.5, s * 0.08);
      c.beginPath(); c.moveTo(0, y0);
      for (let k = 1; k <= 6; k++) c.lineTo((k % 2 ? 1 : -1) * s * 0.12, y0 + (y1 - y0) * k / 6);
      c.stroke();
      c.fillStyle = A.plast; rr(c, -s * 0.18, y1 - s * 0.14, s * 0.36, s * 0.18, s * 0.06); c.fill();
    }
    // os braços (defender / guarda-redes)
    const abre = o.braco > 0 ? 0.6 : (o.mergulho > 0 ? 0.75 : (o.gk ? 0.25 : 0));
    if (abre > 0) {
      c.strokeStyle = '#6c757d'; c.lineWidth = Math.max(2, s * 0.12); c.lineCap = 'round';
      [-1, 1].forEach(function (sd) {
        const ex = sd * s * (0.5 + abre), ey = -s * 0.25;
        c.beginPath(); c.moveTo(sd * s * 0.45, -s * 0.05); c.lineTo(ex, ey); c.stroke();
        circ(c, ex, ey, s * 0.13, o.gk ? '#ffd166' : o.cor);
      });
    }
    // o corpo de metal com plástico da cor da equipa
    const cg = c.createLinearGradient(-s * 0.45, 0, s * 0.45, 0);
    cg.addColorStop(0, A.cor); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(1, A.cor);
    c.fillStyle = cg; rr(c, -s * 0.45, -s * 0.5, s * 0.9, s * 1.02, s * 0.18); c.fill();
    c.strokeStyle = '#495057'; c.lineWidth = Math.max(1, s * 0.05); c.stroke();
    c.fillStyle = o.gk ? '#ffd166' : o.cor; rr(c, -s * 0.28, s * 0.14, s * 0.56, s * 0.28, s * 0.07); c.fill();
    // a cabeça
    c.fillStyle = A.plast;
    if (A.cabeca === 0) { rr(c, -s * 0.27, -s * 0.4, s * 0.54, s * 0.42, s * 0.08); c.fill(); }
    else if (A.cabeca === 1) { c.beginPath(); c.arc(0, -s * 0.2, s * 0.26, 0, TAU); c.fill(); }
    else { c.beginPath(); c.ellipse(0, -s * 0.2, s * 0.31, s * 0.22, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-s * 0.08, -s * 0.27, s * 0.11, s * 0.06, 0, 0, TAU); c.fill(); }
    // os olhos (ficam em xis quando o robô está tonto)
    if (o.tonto > 0) {
      c.strokeStyle = A.olhos; c.lineWidth = Math.max(1, s * 0.05);
      [-1, 1].forEach(function (sd) { const ex = sd * s * 0.11, ey = -s * 0.28, e = s * 0.07; c.beginPath(); c.moveTo(ex - e, ey - e); c.lineTo(ex + e, ey + e); c.moveTo(ex + e, ey - e); c.lineTo(ex - e, ey + e); c.stroke(); });
    } else {
      circ(c, -s * 0.11, -s * 0.28, s * 0.075, A.olhos); circ(c, s * 0.11, -s * 0.28, s * 0.075, A.olhos);
    }
    // a antena
    c.strokeStyle = '#495057'; c.lineWidth = Math.max(1, s * 0.05);
    const pis = Math.sin(tempo * 6 + (o.i || 0)) > 0.6 ? '#ffd60a' : '#e63946';
    if (A.antena === 1) {
      [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * s * 0.11, -s * 0.08); c.lineTo(sd * s * 0.2, s * 0.05); c.stroke(); circ(c, sd * s * 0.2, s * 0.05, s * 0.055, pis); });
    } else {
      c.beginPath(); c.moveTo(0, -s * 0.08); c.lineTo(0, s * 0.05); c.stroke();
      if (A.antena === 0) circ(c, 0, s * 0.05, s * 0.065, pis);
      else { c.fillStyle = pis; c.font = Math.round(s * 0.24) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 0, s * 0.06); }
    }
    if (o.num) {
      c.rotate(-(ang + Math.PI / 2));    // o número fica direito
      c.fillStyle = '#1d3557'; c.font = 'bold ' + Math.round(s * (o.num > 9 ? 0.26 : 0.32)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = Math.max(2, s * 0.08); c.strokeStyle = '#ffffff';
      c.strokeText(String(o.num), 0, s * 0.02); c.fillText(String(o.num), 0, s * 0.02);
    }
    c.restore();
  }

  function desenhaJogador(c, p, t) {
    const s = R * K * 1.55;
    const sx = X(p.x), sy = Y(p.y);
    const meuJ = humano[p.eq] && meu[p.eq] === p;
    if (meuJ) {
      c.strokeStyle = '#ffd166'; c.lineWidth = Math.max(2, K * 0.45);
      c.beginPath(); c.arc(sx, sy, R * K * 1.45, 0, TAU); c.stroke();
    }
    const capitao = meuJ || (!humano[p.eq] && p.i === 3);
    desenhaRobo(c, sx, sy, p.olha, s, aspeto(nums[p.eq]), { cor: COR_EQ[p.eq], mola: p.mola, braco: p.braco, tonto: p.tonto, festeja: p.festeja, mergulho: p.mergulho, gk: p.gk, passo: p.passo, i: p.i + p.eq * 5, num: capitao ? nums[p.eq] : 0 });
    if (p.amarelo) { c.fillStyle = '#ffd60a'; rr(c, sx + s * 0.45, sy - s * 0.8, s * 0.22, s * 0.3, 2); c.fill(); }
    if (p.tonto > 0) {
      for (let k = 0; k < 2; k++) {
        const a = tempo * 5 + k * Math.PI;
        if (G.gfx && G.gfx.star) G.gfx.star(c, sx + Math.cos(a) * s * 0.6, sy - s * 0.7 + Math.sin(a) * s * 0.2, s * 0.18, '#ffd166', tempo * 4);
      }
      c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(clamp(s * 0.45, 10, 15)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(Math.sin(tempo * 8) > 0 ? 'bip' : 'bup', sx, sy - s * 1.15);
    }
    if (meuJ) {
      const f = Math.round(clamp(K * 2.4, 10, 15));
      c.font = 'bold ' + f + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = '#1d3557'; c.fillStyle = p.eq === 0 ? '#8ecae6' : '#ffd8a8';
      const ty = sy - R * K * 1.45 - f * 0.7 - Math.abs(Math.sin(tempo * 3)) * 2;
      c.strokeText(p.eq === 0 ? 'ISAAC' : 'PAI', sx, ty); c.fillText(p.eq === 0 ? 'ISAAC' : 'PAI', sx, ty);
    }
  }

  function desenhaArbitro(c, t) {
    const sx = X(arbitro.x), sy = Y(arbitro.y), s = R * K * 1.3;
    c.save(); c.translate(sx, sy);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, s * 0.15, s * 0.6, s * 0.5, 0, 0, TAU); c.fill();
    // um robô às riscas pretas e amarelas, com rodinha e apito
    c.save(); rr(c, -s * 0.42, -s * 0.45, s * 0.84, s * 0.9, s * 0.2); c.clip();
    c.fillStyle = '#ffd60a'; c.fillRect(-s * 0.5, -s * 0.5, s, s);
    c.fillStyle = '#212529';
    for (let i = -2; i <= 2; i++) c.fillRect(i * s * 0.2 - s * 0.05, -s * 0.5, s * 0.1, s);
    c.restore();
    c.strokeStyle = '#212529'; c.lineWidth = Math.max(1, s * 0.05); rr(c, -s * 0.42, -s * 0.45, s * 0.84, s * 0.9, s * 0.2); c.stroke();
    circ(c, 0, -s * 0.1, s * 0.22, '#e9ecef');
    circ(c, -s * 0.08, -s * 0.13, s * 0.05, '#212529'); circ(c, s * 0.08, -s * 0.13, s * 0.05, '#212529');
    circ(c, 0, s * 0.12, s * 0.07, '#adb5bd');      // o apito
    c.restore();
    // o cartão amarelo levantado bem alto, para se ver de longe
    if (cartao) {
      const k = Math.min(1, cartao.t * 4), cw = clamp(K * 4.5, 16, 30), chh = cw * 1.4;
      const cx = sx + s * 0.5, cy = sy - s * 0.3 - (chh + s * 0.4) * k;
      c.strokeStyle = '#495057'; c.lineWidth = Math.max(2, s * 0.1);
      c.beginPath(); c.moveTo(sx + s * 0.3, sy - s * 0.1); c.lineTo(cx, cy + chh * 0.8); c.stroke();
      c.save(); c.translate(cx, cy + chh / 2); c.rotate(Math.sin(tempo * 6) * 0.12);
      c.fillStyle = '#ffd60a'; c.strokeStyle = '#7a5c00'; c.lineWidth = 2;
      rr(c, -cw / 2, -chh / 2, cw, chh, 3); c.fill(); c.stroke();
      c.restore();
    }
  }

  function desenhaBola(c) {
    let z = 0;
    if (bola.voo > 0 && bola.vooT > 0) z = Math.sin(Math.PI * (1 - bola.voo / bola.vooT)) * 3.5;
    const r = RB * K * (1 + z * 0.08);
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(X(bola.x), Y(bola.y) + RB * K * 0.6, RB * K * 0.95, RB * K * 0.45, 0, 0, TAU); c.fill();
    c.save(); c.translate(X(bola.x), Y(bola.y) - z * K); c.rotate(bola.rot);
    circ(c, 0, 0, r, '#ffffff');
    c.fillStyle = '#22223b';
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.19, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(0, 0, r * 0.26, 0, TAU); c.fill();
    c.restore();
  }

  function desenhaParts(c) {
    parts.forEach(function (q) {
      const a = clamp(1 - q.t / q.vida, 0, 1);
      c.globalAlpha = a;
      if (q.tipo === 'conf') {
        c.save(); c.translate(X(q.x), Y(q.y)); c.rotate(q.rot);
        c.fillStyle = q.cor; c.fillRect(-K * 0.6, -K * 0.3, K * 1.2, K * 0.6);
        c.restore();
      } else {
        const f = Math.round(clamp(K * 4.2, 15, 28));
        c.font = '900 ' + f + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = '#1d3557'; c.fillStyle = q.cor;
        c.strokeText(q.txt, X(q.x), Y(q.y)); c.fillText(q.txt, X(q.x), Y(q.y));
      }
    });
    c.globalAlpha = 1;
  }

  // a linha de mira do penálti e as dicas das bolas paradas
  function ajudaPenalti(c, t) {
    if (fase !== 'penalti' || !pen || pen.batido) return;
    if (humano[pen.eq]) {
      const dy = CY + pen.mira * GW * 0.47, lx = linhaAtaca(pen.eq);
      c.save(); c.strokeStyle = 'rgba(255,209,102,.95)'; c.lineWidth = 3; c.setLineDash([8, 6]);
      c.beginPath(); c.moveTo(X(bola.x), Y(bola.y)); c.lineTo(X(lx), Y(dy)); c.stroke(); c.setLineDash([]);
      if (G.gfx && G.gfx.star) G.gfx.star(c, X(lx) - DIR[pen.eq] * 8, Y(dy), K * 1.4, '#ffd166', t);
      c.restore();
    }
  }
  function desenhaDicaBolaParada(c, t) {
    let txt = null, onde = null;
    if ((fase === 'canto' || fase === 'lancamento') && bp && humano[bp.eq]) { txt = fase === 'canto' ? '⚽ cruza!' : '🤝 lança!'; onde = bp.bate; }
    if (fase === 'penalti' && pen && !pen.batido && humano[pen.eq]) { txt = '⬆⬇ aponta · ⚽ chuta'; onde = pen.bate; }
    if (fase === 'penalti' && pen && !pen.res && humano[1 - pen.eq]) {
      const tx2 = '⬆⬇ mexe · 🦾 atira-te', gr = pen.gr;
      escreveDica(c, tx2, X(gr.x) + DIR[gr.eq] * 40, Y(gr.y) - R * K * 2.4, t);
    }
    if (txt && onde) escreveDica(c, txt, X(onde.x), Y(onde.y) - R * K * 2.4, t);
  }
  function escreveDica(c, txt, x, y, t) {
    const f = Math.round(clamp(K * 2.6, 12, 17));
    c.font = 'bold ' + f + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(txt).width + 16;
    x = clamp(x, F.x + w / 2, F.x + F.w - w / 2); y = clamp(y, F.y + f, F.y + F.h - f);
    const b = Math.abs(Math.sin(t * 4)) * 3;
    c.fillStyle = 'rgba(29,53,87,0.88)'; rr(c, x - w / 2, y - f * 0.8 - b, w, f * 1.6, f * 0.8); c.fill();
    c.fillStyle = '#ffd166'; c.fillText(txt, x, y - b + 1);
  }

  // o marcador: ISAAC 1 - 0 PAI e os minutos (ou os penáltis do desempate)
  function marcador(c) {
    const T = sa.t + 6;
    const maxX = G.W - sa.r - 140;     // o 🏠 e o 🔊 ficam em cima à direita
    const cabe = maxX - (sa.l + 10);
    let f = Math.round(clamp(Math.min(G.W, G.H) * 0.045, 13, 22));
    let t1 = '🔵 ' + nomeEq(0) + '  ' + golos[0] + ' - ' + golos[1] + '  ' + nomeEq(1) + ' 🟠';
    let t2 = sd ? 'PENÁLTIS' : Math.min(90, Math.floor(relogio)) + "'" + (segunda ? '' : ' · 1.ª parte');
    let w1, w2, w;
    for (let tenta = 0; tenta < 12; tenta++) {      // encolhe até caber antes do 🏠
      c.font = 'bold ' + f + 'px sans-serif'; w1 = c.measureText(t1).width;
      c.font = 'bold ' + Math.round(f * 0.75) + 'px sans-serif'; w2 = c.measureText(t2).width;
      w = w1 + w2 + 40;
      if (w <= cabe) break;
      if (tenta === 0) { t1 = nomeEq(0) + ' ' + golos[0] + '-' + golos[1] + ' ' + nomeEq(1); t2 = sd ? 'PEN.' : Math.min(90, Math.floor(relogio)) + "'"; }
      else f = Math.max(10, f - 1);
    }
    c.textBaseline = 'middle';
    const h = f + 14;
    let x = deitado ? F.x + F.w / 2 - w / 2 : sa.l + 10;
    x = clamp(x, sa.l + 10, Math.max(sa.l + 10, maxX - w));
    c.fillStyle = 'rgba(8,12,24,0.88)'; rr(c, x, T, w, h, h / 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; rr(c, x, T, w, h, h / 2); c.stroke();
    c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = 'bold ' + f + 'px sans-serif';
    c.fillText(t1, x + 14, T + h / 2 + 1);
    c.fillStyle = '#ffd166'; c.font = 'bold ' + Math.round(f * 0.75) + 'px sans-serif';
    c.fillText(t2, x + 26 + w1, T + h / 2 + 1);
    if (sd) {                                  // as bolinhas do desempate
      const rb = clamp(f * 0.36, 5, 8);
      const n0 = Math.max(3, sd.hist[0].length, sd.hist[1].length);
      c.fillStyle = 'rgba(8,12,24,0.85)'; rr(c, x, T + h + 3, 84 + n0 * (rb * 2 + 4), rb * 4 + 14, 8); c.fill();
      [0, 1].forEach(function (eq) {
        const yy = T + h + 10 + eq * (rb * 2 + 5);
        c.fillStyle = COR_EQ[eq]; c.font = 'bold ' + Math.round(rb * 1.8) + 'px sans-serif'; c.textAlign = 'left';
        c.fillText(nomeEq(eq), x + 6, yy);
        const n = Math.max(3, sd.hist[eq].length);
        for (let i = 0; i < n; i++) {
          const v = sd.hist[eq][i];
          circ(c, x + 76 + i * (rb * 2 + 4), yy, rb, v === undefined ? 'rgba(255,255,255,0.25)' : (v ? '#06d6a0' : '#e63946'));
        }
      });
    }
  }

  function desenhaPainel(c, pn) {
    if (fase === 'fim' || pn.fino) return;
    c.fillStyle = 'rgba(13,27,42,0.55)'; rr(c, pn.x, pn.y, pn.w, pn.h, 18); c.fill();
    c.strokeStyle = COR_EQ[pn.j]; c.lineWidth = 3; rr(c, pn.x, pn.y, pn.w, pn.h, 18); c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tt = (humano[pn.j] ? (pn.j === 0 ? '🧒 ISAAC' : '🧔 PAI') : '🤖 COMPUTADOR') + ' · Nº ' + nums[pn.j];
    let fz = Math.round(clamp(pn.w * 0.085, 12, 17));
    c.font = 'bold ' + fz + 'px sans-serif';
    while (fz > 9 && c.measureText(tt).width > pn.w - 12) { fz--; c.font = 'bold ' + fz + 'px sans-serif'; }
    c.fillText((humano[pn.j] ? (pn.j === 0 ? '🧒 ISAAC' : '🧔 PAI') : '🤖 COMPUTADOR') + ' · Nº ' + nums[pn.j], pn.x + pn.w / 2, pn.y + 16);
  }

  function desenhaBotao(c, b) {
    const prem = held[b.nome + b.j];
    if (b.w) {
      c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, b.x, b.y + 5, b.w, b.h, 18); c.fill();
      c.fillStyle = b.cor; rr(c, b.x, b.y + (prem ? 3 : 0), b.w, b.h, 18); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; rr(c, b.x + 2, b.y + 2 + (prem ? 3 : 0), b.w - 4, b.h - 4, 16); c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = Math.round(Math.min(b.h * 0.34, b.w * 0.11));
      c.font = 'bold ' + f + 'px sans-serif';
      c.fillText(b.txt, b.x + b.w / 2, b.y + b.h * (b.sub ? 0.38 : 0.5) + (prem ? 3 : 0));
      if (b.sub) { c.font = Math.round(f * 0.6) + 'px sans-serif'; c.fillText(b.sub, b.x + b.w / 2, b.y + b.h * 0.72 + (prem ? 3 : 0)); }
      return;
    }
    let pronto = 1;
    const p = meu[b.j];
    if (b.nome === 'defende' && p && p.cd > 0) pronto = 0.4;
    c.save();
    circ(c, b.x, b.y + (prem ? 2 : 5), b.r, 'rgba(0,0,0,0.3)');
    c.globalAlpha = 0.55 + 0.45 * pronto;
    circ(c, b.x, b.y + (prem ? 3 : 0), b.r, b.cor);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3;
    c.beginPath(); c.arc(b.x, b.y + (prem ? 3 : 0), b.r - 2, 0, TAU); c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = Math.round(b.r * 0.95) + 'px sans-serif';
    c.fillText(b.ic, b.x, b.y + (prem ? 3 : 0) + b.r * 0.05);
    c.restore();
  }

  function desenhaEscolha(c, t) {
    const W = G.W, L = sa.l + 10, T = sa.t + 8;
    c.fillStyle = 'rgba(13,27,42,0.3)'; c.fillRect(0, 0, W, G.H);
    const f = Math.round(clamp(W * 0.055, 22, 40));
    c.font = '900 ' + f + 'px sans-serif'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeStyle = '#1d3557'; c.fillStyle = '#ffbe0b';
    const tit = '⚽ FUTEBOL DE ROBÔS';
    if (deitado) { c.textAlign = 'left'; c.strokeText(tit, L + 4, T + 24); c.fillText(tit, L + 4, T + 24); }
    else { c.textAlign = 'center'; c.strokeText(tit, W / 2, T + 84); c.fillText(tit, W / 2, T + 84); }
    paineis.forEach(function (pn) {
      c.fillStyle = 'rgba(255,255,255,0.8)'; rr(c, pn.x, pn.y, pn.w, pn.h, 20); c.fill();
      c.strokeStyle = COR_EQ[pn.j]; c.lineWidth = 4; rr(c, pn.x, pn.y, pn.w, pn.h, 20); c.stroke();
      c.fillStyle = COR_EQ[pn.j]; c.font = 'bold ' + Math.round(clamp(pn.w * 0.085, 13, 22)) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText(pn.j === 0 ? '🧒 ISAAC' : '🧔 PAI ou 🤖', pn.x + pn.w / 2, pn.y + 20);
      const bot = botoes.filter(function (b) { return b.nome === 'menos' && b.j === pn.j; })[0];
      const altura = (bot ? bot.y - bot.r - 8 : pn.y + pn.h) - (pn.y + 36);
      const s = Math.max(10, Math.min(altura * 0.62, pn.w * 0.42));
      // o robô a fazer toques na bola
      const by = pn.y + 36 + altura / 2;
      const toque = Math.abs(Math.sin(t * 3));
      desenhaRobo(c, pn.x + pn.w / 2, by + s * 0.1, -Math.PI / 2, s, aspeto(nums[pn.j]), { cor: COR_EQ[pn.j], mola: toque > 0.9 ? 0.14 : 0, passo: t * 4, i: pn.j, num: nums[pn.j] });
      circ(c, pn.x + pn.w / 2, by - s * 0.8 - toque * s * 0.25, s * 0.14, '#ffffff');
      if (bot) {
        c.fillStyle = '#1d3557'; rr(c, bot.x + bot.r + 6, bot.y - bot.r * 0.8, Math.max(10, pn.w - 4 * bot.r - 32), bot.r * 1.6, 10); c.fill();
        c.fillStyle = '#7CFC00'; c.font = 'bold ' + Math.round(bot.r * 0.9) + 'px sans-serif';
        c.fillText('Nº ' + nums[pn.j], pn.x + pn.w / 2, bot.y + 1);
      }
    });
    botoes.forEach(function (b) { desenhaBotao(c, b); });
  }

  // a taça e o marcador final
  function desenhaTaca(c, t) {
    c.fillStyle = 'rgba(8,12,24,0.55)'; c.fillRect(F.x, F.y, F.w, F.h);
    const cx = F.x + F.w / 2, top = F.y + F.h * 0.06;
    const s = Math.min(F.h * 0.42, F.w * 0.3);
    const by = top + s * 0.05 + Math.sin(t * 2) * 3;
    c.save(); c.translate(cx, by);
    const ouro = c.createLinearGradient(-s * 0.4, 0, s * 0.4, 0);
    ouro.addColorStop(0, '#b8860b'); ouro.addColorStop(0.5, '#ffe066'); ouro.addColorStop(1, '#b8860b');
    c.fillStyle = ouro; c.strokeStyle = '#7a5c00'; c.lineWidth = Math.max(2, s * 0.02);
    // as asas
    [-1, 1].forEach(function (sd) { c.beginPath(); c.ellipse(sd * s * 0.36, s * 0.22, s * 0.14, s * 0.18, 0, 0, TAU); c.lineWidth = s * 0.06; c.strokeStyle = '#d4a017'; c.stroke(); });
    c.beginPath(); c.moveTo(-s * 0.36, s * 0.05); c.quadraticCurveTo(-s * 0.34, s * 0.55, 0, s * 0.62); c.quadraticCurveTo(s * 0.34, s * 0.55, s * 0.36, s * 0.05); c.closePath(); c.fill();
    c.fillRect(-s * 0.07, s * 0.6, s * 0.14, s * 0.18);
    rr(c, -s * 0.26, s * 0.76, s * 0.52, s * 0.16, s * 0.04); c.fill();
    c.fillStyle = '#ffffff'; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(-s * 0.15, s * 0.22, s * 0.05, s * 0.15, 0.2, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.font = Math.round(s * 0.22) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🤖', 0, s * 0.3);
    c.restore();
    for (let i = 0; i < 4; i++) {
      const a = t * 1.5 + i * TAU / 4;
      if (G.gfx && G.gfx.star) G.gfx.star(c, cx + Math.cos(a) * s * 0.6, by + s * 0.35 + Math.sin(a) * s * 0.25, s * 0.06, '#ffd166', t * 3);
    }
    const v = fimInfo ? fimInfo.venc : -1;
    const txt = v === 0 ? '🏆 A TAÇA É DO ISAAC!' : (v === 1 ? (humano[1] ? '🏆 A TAÇA É DO PAI!' : '🏆 GANHARAM OS ROBÔS!') : '🏆 TAÇA PARA OS DOIS!');
    const f = Math.round(clamp(F.w * 0.06, 16, 34));
    c.font = '900 ' + f + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeStyle = '#1d3557'; c.fillStyle = '#ffd166';
    const ty = by + s * 1.02;
    c.strokeText(txt, cx, ty); c.fillText(txt, cx, ty);
    let res = nomeEq(0) + ' ' + golos[0] + ' - ' + golos[1] + ' ' + nomeEq(1);
    if (sd) res += '  (penáltis ' + sd.golos[0] + '-' + sd.golos[1] + ')';
    c.font = 'bold ' + Math.round(f * 0.7) + 'px sans-serif'; c.fillStyle = '#ffffff';
    c.strokeText(res, cx, ty + f * 1.05); c.fillText(res, cx, ty + f * 1.05);
    botoes.forEach(function (b) { desenhaBotao(c, b); });
  }

  // para testar à mão: G.scenes.robobola.api
  S.api = {
    estado: function () {
      return { fase: fase, modo: modo, humano: humano.slice(), golos: golos.slice(), relogio: relogio, segunda: segunda, nums: nums.slice(),
        dono: bola && bola.dono ? bola.dono.eq + '#' + bola.dono.i : 'livre', bola: bola ? { x: bola.x, y: bola.y, vx: bola.vx, vy: bola.vy } : null,
        meu: meu.map(function (p) { return p ? p.eq + '#' + p.i : null; }), pen: pen ? { eq: pen.eq, res: pen.res, desempate: pen.desempate } : null,
        sd: sd ? JSON.parse(JSON.stringify(sd)) : null, bp: bp ? bp.tipo + ':' + bp.eq : null, cartao: !!cartao, fim: fimInfo,
        botoes: botoes.map(function (b) { return b.nome + b.j; }), K: K, F: F };
    },
    robos: function () { return robos; }, bola: function () { return bola; },
    comeca: comeca, carrega: carrega, muda: muda,
    segura: function (n, j, v) { held[n + (j || 0)] = v !== false; },
    botao: function (n, j) { return botoes.filter(function (b) { return b.nome === n && b.j === (j || 0); })[0]; },
    toca: function (x, y) { toqueDown(99, { x: x, y: y }); toqueUp(99); },
    relogio: function (m) { relogio = m; if (m < 45) segunda = false; },
    penalti: function (eq) { marcaPenalti(eq, false); },
    falta: function (eqFaltoso) {
      const a = robos.filter(function (p) { return p.eq === eqFaltoso && !p.gk; })[0];
      const b = robos.filter(function (p) { return p.eq !== eqFaltoso && !p.gk; })[0];
      falta(a, b);
    },
    canto: function (eq) { bolaParada('canto', eq, eq === 0 ? FW - 0.4 : 0.4, 0.4); },
    lancamento: function (eq) { bolaParada('lancamento', eq, FW / 2, 0.2); },
    poste: function () { bola.dono = null; bola.x = FW - 12; bola.y = CY - GW / 2 - 0.3; bola.vx = 60; bola.vy = 0; bola.livre = 1; bola.ultimo = robos[3]; },
    acaba: function (a, b) { golos = [a, b]; relogio = 90; acabaTempo(); }
  };
  G.scenes.robobola = S;
})();
