/* Arranque: canvas, loop, gestor de cenas, splash e estado global. */
(function () {
  window.G = window.G || {};
  const cv = document.getElementById('game');
  const c = cv.getContext('2d');

  G.W = 0; G.H = 0; G.paused = false; G.shake = 0;
  G.state = {
    stars: 0,
    best: +(localStorage.getItem('isaacBest') || 0),
    hearts: 3, round: 1, caught: 0, suit: false,
    castleRound: 1, golos: 0
  };

  // O menu tem de caber sempre: se o bloco de botões passar do ecrã (ecrã baixinho,
  // mais um jogo no futuro), encolhe-o o suficiente para ficar tudo à vista.
  const splashEl = document.getElementById('splash');
  const menuEl = splashEl.querySelector('.menu');
  G.fitSplash = function () {
    menuEl.style.setProperty('--fit', '1');
    if (!document.body.classList.contains('splash-on')) return;
    const cs = getComputedStyle(splashEl);
    const availW = splashEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const r = menuEl.getBoundingClientRect();
    if (!r.height || !r.width || availW <= 0) return;
    // só se encolhe por falta de LARGURA; a falta de altura resolve-se a deslizar
    const k = Math.min(1, availW / r.width);
    menuEl.style.setProperty('--fit', k.toFixed(4));
    verMais();
  };
  // a seta ⬇ aparece quando há jogos escondidos lá em baixo
  function verMais() {
    const falta = splashEl.scrollHeight - splashEl.clientHeight - splashEl.scrollTop;
    splashEl.classList.toggle('tem-mais', falta > 24);
  }
  splashEl.addEventListener('scroll', verMais, { passive: true });

  let nomeCena = '';
  if (G.real) G.real.prepara(c);   // luz e sombra a sério em todos os jogos (js/real.js)
  let escala = 1;
  function resize() {
    const dpr = escala = Math.min(2, window.devicePixelRatio || 1);
    G.W = window.innerWidth; G.H = window.innerHeight;
    cv.width = Math.round(G.W * dpr); cv.height = Math.round(G.H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    G.fitSplash();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  cv.addEventListener('contextrestored', function () { if (G.cofre) G.cofre.esvazia(); resize(); });      // a placa gráfica reiniciou-se
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(G.fitSplash);
  resize();

  G.addStars = function (n) {
    G.state.stars += n;
    if (G.ze) G.ze.estrelas(n);   // o Zé festeja
    if (G.state.stars > G.state.best) {
      G.state.best = G.state.stars;
      localStorage.setItem('isaacBest', '' + G.state.best);
    }
  };

  let bannerTimer = null;
  G.banner = function (text, ms) {
    const el = document.getElementById('banner');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2000);
  };

  let cur = null;
  G.setScene = function (name) {
    cur = G.scenes[name]; nomeCena = name; if (G.real) G.real.cena();
    if (G.ze) G.ze.entra(name);
    G.audio.semMusica = name === 'historias';
    G.audio.tema = name;   // cada jogo tem a sua música (o Star Wars e o Halloween põem a deles no enter)
    document.body.classList.remove('scene-bolas', 'scene-pizzadino', 'scene-ninjapistolas', 'classico-escolhe', 'scene-dragaopistas', 'scene-policia3d', 'scene-aviao3d', 'scene-mauzoesdoar', 'scene-turmaredes', 'scene-navefininha', 'scene-mestretornado', 'scene-parquevivo', 'scene-cobrasbebes', 'scene-piranhas', 'scene-pizzadinheiro', 'scene-corridabolas', 'scene-pistolafoguetoes', 'scene-disparacarro', 'scene-espadagigante', 'scene-fantasminhas', 'scene-dinopizza', 'scene-carrinhos', 'scene-carrobranco', 'scene-repteis', 'scene-velociraptor', 'scene-pocoes', 'scene-trex', 'scene-carnotauro', 'scene-natalnicole', 'scene-trenonatal', 'scene-salvacidade', 'scene-navelego', 'scene-basilisco', 'scene-salvadores', 'scene-caezinhos', 'scene-relampago', 'scene-painatal', 'scene-dinobebe', 'scene-golfinho', 'scene-mototerra', 'scene-carropraia', 'scene-casaarvore', 'scene-pistolas', 'scene-comboio', 'scene-rampa', 'scene-trabalho', 'scene-flight', 'scene-jungle', 'scene-parachute', 'scene-castle', 'scene-futebol', 'scene-escape', 'scene-carros', 'scene-barbie', 'scene-ninja', 'scene-morcegos', 'scene-damas', 'scene-viuvas', 'scene-pista', 'scene-egito', 'scene-dragao', 'scene-classico', 'scene-paifilho', 'scene-robocarro', 'robocarro-especial-espera', 'scene-mar', 'mar-orca-espera', 'scene-casamarvel', 'casa-especial-espera', 'scene-chita', 'chita-salto-espera', 'scene-lobinhos', 'lobos-salto-espera', 'scene-pokebola', 'pokebola-super-espera', 'scene-bulbasaur', 'bulba-chicote-espera', 'scene-mina', 'scene-bowling', 'scene-cobras', 'scene-legos', 'scene-marvel', 'scene-mauzoes', 'scene-pokemon', 'scene-ash', 'ash-campo-espera', 'scene-robos', 'robos-super', 'scene-starwars', 'scene-halloween', 'scene-rei', 'rei-corneta-espera', 'scene-ninjaslego', 'nl-super-espera', 'scene-dragaorobo', 'dr-ia-espera', 'dr-carro', 'sw-dentro', 'sw-forca-espera', 'sw-pe', 'walking', 'picking', 'cacador', 'marvel-porta', 'marvel-dentro', 'scene-corridamarvel', 'cm-porta', 'cm-dentro', 'cm-horn-espera', 'cm-turbo-vazio', 'scene-historias', 'scene-cacadores', 'scene-ninjavermelho', 'scene-venom', 'vn-super-espera', 'vn-esconde', 'vn-festa', 'nv-porta', 'nv-carro', 'nv-giro-espera', 'nv-descansa', 'cc-recarga', 'cc-apito-espera', 'cc-descansa', 'cc-mira', 'cc-agua', 'scene-drone', 'dn-album', 'dn-rec', 'dn-carrega', 'dn-volta', 'dn-acao', 'dn-trans', 'dn-carro', 'dn-robo', 'dn-mota', 'dn-jet', 'scene-leopardos', 'lp-leo', 'lp-carro', 'lp-ninja', 'lp-gigante', 'lp-mota', 'lp-mar', 'lp-dragao-espera', 'lp-fogo', 'lp-descansa', 'lp-festa', 'lp-trans', 'scene-aranha', 'ar-pessoa', 'ar-descansa', 'ar-festa', 'scene-formula1', 'f1-turbo-vazio', 'f1-turbo', 'f1-podio', 'marvel-campo-espera', 'marvel-estranho', 'ash-dentro', 'scene-lutador', 'lt-loja', 'lt-descansa', 'lt-festa', 'lt-giro', 'lt-giro-espera', 'scene-laika', 'lk-latido-espera', 'lk-estacao', 'lk-casa', 'scene-morcegonegro', 'mn-pe', 'mn-festa', 'mn-mar', 'mn-boca', 'mn-moto', 'scene-navebranca', 'scene-policias', 'scene-comando', 'scene-mundo', 'scene-quatromaos', 'scene-ginastica', 'scene-lagarto', 'scene-falcao', 'scene-superteias', 'scene-quatroemfila', 'scene-megatroca', 'scene-aviaocomando', 'scene-robogigante', 'scene-robobola', 'scene-carrosvoadores', 'scene-aranhaverde', 'scene-zumbido', 'scene-lutadragoes', 'scene-viagem', 'scene-pipocas', 'scene-luaencolhida', 'scene-cacaouro', 'scene-mercado', 'scene-navefoguetoes', 'scene-motas', 'mn-poder');
    document.body.classList.add('scene-' + name);
    if (name === 'halloween') document.body.classList.add('scene-starwars');   // os mesmos botões do Star Wars
    const motorDragao = name === 'dragao' || name === 'classico' || name === 'paifilho';   // os dois jogos do motor do Dragão
    document.getElementById('btnFire').textContent =
      name === 'castle' ? '🚀' : (motorDragao ? '👟' : (name === 'cobras' ? '💨' : (name === 'mauzoes' ? '🧱' : (name === 'robos' ? '🕸️' : (name === 'rei' ? '🏹' : (name === 'ninjaslego' ? '🔥' : (name === 'casamarvel' ? '✋' : (name === 'dragaorobo' ? '🏹' : (name === 'chita' || name === 'lobinhos' ? '💨' : (name === 'bulbasaur' ? '🍃' : (name === 'mina' ? '⛏️' : (name === 'bowling' ? '🎳' : (name === 'robocarro' || name === 'mar' ? '🔫' : (name === 'starwars' || name === 'halloween' ? '🔫' : '⚡'))))))))))))));
    // o Egito usa a buzina como ARCO, o Dragão e o Clássico como PASSE e as Cobras
    // como FESTA; nos outros jogos ela volta a ser buzina
    document.getElementById('btnHorn').textContent =
      name === 'egito' ? '🏹' : (motorDragao ? '🤝' : (name === 'cobras' ? '🎉' : (name === 'marvel' ? '🦸' : (name === 'mauzoes' ? '🤝' : (name === 'ash' ? '🔄' : (name === 'robos' ? '👊' : (name === 'ninjaslego' ? '🌀' : (name === 'dragaorobo' ? '✨' : (name === 'robocarro' ? '💥' : (name === 'mar' ? '🐋' : (name === 'casamarvel' ? '💥' : (name === 'chita' || name === 'lobinhos' ? '🐾' : (name === 'pokebola' ? '🌩️' : (name === 'bulbasaur' ? '🌿' : (name === 'mina' ? '⬇️' : (name === 'starwars' || name === 'halloween' ? '✋' : '📯'))))))))))))))));
    // no jogo do Pikachu o botão da porta é a bola de campo de força
    document.getElementById('btnChama').textContent = '🙋';   // o Star Wars troca-o por 🔄 lá fora
    document.getElementById('btnCampo').textContent = '🛡️';
    document.getElementById('btnDesliza').textContent = '🦶';   // a Laika troca-o por ⬇   // o Marvel troca-o por 🌀 com o Doutor Estranho
    if (name === 'historias') document.getElementById('btnFire').textContent = '🔊';
    if (name === 'venom') { document.getElementById('btnFire').textContent = '🖤'; document.getElementById('btnHorn').textContent = '🌊'; }
    if (name === 'leopardos') { document.getElementById('btnFire').textContent = '🐾'; document.getElementById('btnHorn').textContent = '🐉'; document.getElementById('btnChama').textContent = '🔥'; }
    if (name === 'ninjavermelho') { document.getElementById('btnFire').textContent = '⚔️'; document.getElementById('btnHorn').textContent = '🌪️'; }
    if (name === 'cacadores') { document.getElementById('btnFire').textContent = '🎯'; document.getElementById('btnHorn').textContent = '📣'; }   // ler outra vez
    document.getElementById('btnDoor').textContent = name === 'casamarvel' ? '🏹' : name === 'ash' ? '🛡️' : (name === 'robos' ? '💥' : '🚪');
    cur.enter();
  };

  G.goMenu = function () {
    // quem entrou no jogo por uma casa do Mundo do Isaac volta para o mundo, não para o menu
    if (G.mundoJogo && cur !== G.scenes.mundo) {
      const j = G.mundoJogo;
      G.mundoJogo = null;
      G.mundoVolta = { id: j.id, seg: (performance.now() - j.t0) / 1000, estrelas: G.state.stars - j.s0 };
      if (G.audio.engineSet) G.audio.engineSet(0);
      if (G.audio.cala) G.audio.cala();
      G.setScene('mundo');
      return;
    }
    cur = null;
    G.audio.tema = null;
    G.audio.semMusica = false;
    if (G.ze) G.ze.entra(null);
    document.body.classList.remove('scene-bolas', 'scene-pizzadino', 'scene-ninjapistolas', 'classico-escolhe', 'scene-dragaopistas', 'scene-policia3d', 'scene-aviao3d', 'scene-mauzoesdoar', 'scene-turmaredes', 'scene-navefininha', 'scene-mestretornado', 'scene-parquevivo', 'scene-cobrasbebes', 'scene-piranhas', 'scene-pizzadinheiro', 'scene-corridabolas', 'scene-pistolafoguetoes', 'scene-disparacarro', 'scene-espadagigante', 'scene-fantasminhas', 'scene-dinopizza', 'scene-carrinhos', 'scene-carrobranco', 'scene-repteis', 'scene-velociraptor', 'scene-pocoes', 'scene-trex', 'scene-carnotauro', 'scene-natalnicole', 'scene-trenonatal', 'scene-salvacidade', 'scene-navelego', 'scene-basilisco', 'scene-salvadores', 'scene-caezinhos', 'scene-relampago', 'scene-painatal', 'scene-dinobebe', 'scene-golfinho', 'scene-mototerra', 'scene-carropraia', 'scene-casaarvore', 'scene-pistolas', 'scene-comboio', 'scene-rampa', 'scene-trabalho', 'scene-flight', 'scene-jungle', 'scene-parachute', 'scene-castle', 'scene-futebol', 'scene-escape', 'scene-carros', 'scene-barbie', 'scene-ninja', 'scene-morcegos', 'scene-damas', 'scene-viuvas', 'scene-pista', 'scene-egito', 'scene-dragao', 'scene-classico', 'scene-paifilho', 'scene-robocarro', 'robocarro-especial-espera', 'scene-mar', 'mar-orca-espera', 'scene-casamarvel', 'casa-especial-espera', 'scene-chita', 'chita-salto-espera', 'scene-lobinhos', 'lobos-salto-espera', 'scene-pokebola', 'pokebola-super-espera', 'scene-bulbasaur', 'bulba-chicote-espera', 'scene-mina', 'scene-bowling', 'scene-cobras', 'scene-legos', 'scene-marvel', 'scene-mauzoes', 'scene-pokemon', 'scene-ash', 'ash-campo-espera', 'scene-robos', 'robos-super', 'scene-starwars', 'scene-halloween', 'scene-rei', 'rei-corneta-espera', 'scene-ninjaslego', 'nl-super-espera', 'scene-dragaorobo', 'dr-ia-espera', 'dr-carro', 'sw-dentro', 'sw-forca-espera', 'sw-pe', 'walking', 'picking', 'cacador', 'marvel-porta', 'marvel-dentro', 'scene-corridamarvel', 'cm-porta', 'cm-dentro', 'cm-horn-espera', 'cm-turbo-vazio', 'scene-historias', 'scene-cacadores', 'scene-ninjavermelho', 'scene-venom', 'vn-super-espera', 'vn-esconde', 'vn-festa', 'nv-porta', 'nv-carro', 'nv-giro-espera', 'nv-descansa', 'cc-recarga', 'cc-apito-espera', 'cc-descansa', 'cc-mira', 'cc-agua', 'scene-drone', 'dn-album', 'dn-rec', 'dn-carrega', 'dn-volta', 'dn-acao', 'dn-trans', 'dn-carro', 'dn-robo', 'dn-mota', 'dn-jet', 'scene-leopardos', 'lp-leo', 'lp-carro', 'lp-ninja', 'lp-gigante', 'lp-mota', 'lp-mar', 'lp-dragao-espera', 'lp-fogo', 'lp-descansa', 'lp-festa', 'lp-trans', 'scene-aranha', 'ar-pessoa', 'ar-descansa', 'ar-festa', 'scene-formula1', 'f1-turbo-vazio', 'f1-turbo', 'f1-podio', 'marvel-campo-espera', 'marvel-estranho', 'ash-dentro', 'scene-lutador', 'lt-loja', 'lt-descansa', 'lt-festa', 'lt-giro', 'lt-giro-espera', 'scene-laika', 'lk-latido-espera', 'lk-estacao', 'lk-casa', 'scene-morcegonegro', 'mn-pe', 'mn-festa', 'mn-mar', 'mn-boca', 'mn-moto', 'scene-navebranca', 'scene-policias', 'scene-comando', 'scene-mundo', 'scene-quatromaos', 'scene-ginastica', 'scene-lagarto', 'scene-falcao', 'scene-superteias', 'scene-quatroemfila', 'scene-megatroca', 'scene-aviaocomando', 'scene-robogigante', 'scene-robobola', 'scene-carrosvoadores', 'scene-aranhaverde', 'scene-zumbido', 'scene-lutadragoes', 'scene-viagem', 'scene-pipocas', 'scene-luaencolhida', 'scene-cacaouro', 'scene-mercado', 'scene-navefoguetoes', 'scene-motas', 'mn-poder');
    document.body.classList.add('splash-on');
    if (G.audio.engineSet) G.audio.engineSet(0);
    if (G.audio.cala) G.audio.cala();   // a voz (Legos, Marvel) não fica a falar no menu
    G.fitSplash();
  };

  /* ---------- fundo do menu ----------
     Há dois estilos e o botão 🎛️ troca entre eles (fica guardado no telemóvel):
       'lista'   = versão de sempre — lista de botões e o avião no céu
       'mosaico' = botões em mosaico e uma composição com um bocadinho de cada jogo */
  const TAU = Math.PI * 2;
  const menuClouds = [];
  for (let i = 0; i < 6; i++) menuClouds.push({ x: Math.random(), y: 0.1 + Math.random() * 0.5, s: 26 + Math.random() * 40 });
  const menuEstrelas = [];
  for (let i = 0; i < 60; i++) menuEstrelas.push({ x: Math.random(), y: Math.random() * 0.6, b: Math.random() });

  G.menuEstilo = localStorage.getItem('isaacMenu') || 'mosaico';
  function aplicarEstilo() {
    document.body.classList.toggle('menu-mosaico', G.menuEstilo === 'mosaico');
    G.fitSplash();
  }

  function fundoClassico(c, t) {
    const W = G.W, H = G.H;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5bb8ff'); g.addColorStop(0.7, '#bfe7ff'); g.addColorStop(1, '#d9f3ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.gfx.sun(c, W * 0.82, H * 0.15, Math.min(W, H) * 0.08, t);
    for (const cl of menuClouds) G.gfx.cloud(c, cl.x * W, cl.y * H, cl.s, 0.9);
    c.save();
    c.translate(W / 2, H * 0.72 + Math.sin(t * 1.4) * 12);
    c.rotate(Math.sin(t * 0.9) * 0.06);
    c.scale(1.8, 1.8);
    G.gfx.planeFront(c, t, { color: '#ff595e' });
    c.restore();
  }

  // composição: castelo, futebol, estrada, telhados da Barbie e o telhado dos ninjas,
  // com o dia à esquerda e a noite à direita e o avião a atravessar o céu
  function fundoComposicao(c, t) {
    const W = G.W, H = G.H;
    // ao alto o cenário desce para baixo dos botões, senão ficava tapado por eles
    const u = Math.min(W / 560, H / 640), base = H * (H > W ? 0.93 : 0.82);
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5bb8ff'); g.addColorStop(0.5, '#bfe7ff'); g.addColorStop(1, '#ffe0bd');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createLinearGradient(W * 0.40, 0, W, 0);
    g.addColorStop(0, 'rgba(20,20,60,0)'); g.addColorStop(1, 'rgba(16,16,48,.92)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    for (const s of menuEstrelas) {                       // estrelinhas só do lado da noite
      const x = s.x * W;
      if (x < W * 0.5) continue;
      c.globalAlpha = Math.min(1, (x / W - 0.5) * 2.4) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + s.b * 9)));
      c.fillStyle = '#fff'; c.fillRect(x, s.y * H, 2.5, 2.5);
    }
    c.globalAlpha = 1;
    G.gfx.sun(c, W * 0.10, H * 0.12, 30 * u, t);
    c.fillStyle = '#fff3bf';
    c.beginPath(); c.arc(W * 0.89, H * 0.13, 26 * u, 0, TAU); c.fill();
    for (const cl of menuClouds) if (cl.x < 0.6) G.gfx.cloud(c, cl.x * W, cl.y * H * 0.9, cl.s * u, 0.8);

    // chão: relva, estrada e cidade
    c.fillStyle = '#4aa96c'; c.fillRect(0, base, W * 0.42, H - base);
    c.fillStyle = '#8d99ae'; c.fillRect(W * 0.40, base, W * 0.24, H - base);
    c.fillStyle = '#2b2140'; c.fillRect(W * 0.62, base, W * 0.38, H - base);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4 * u;
    c.setLineDash([16 * u, 14 * u]);
    c.beginPath();
    c.moveTo(W * 0.40, base + (H - base) * 0.5); c.lineTo(W * 0.64, base + (H - base) * 0.5); c.stroke();
    c.setLineDash([]);

    // castelo azul com bandeira e um esqueleto amigo
    const cx = W * 0.09;
    c.fillStyle = '#5e60ce'; c.fillRect(cx - 46 * u, base - 88 * u, 92 * u, 88 * u);
    for (let k = 0; k < 4; k++) c.fillRect(cx - 46 * u + k * 25 * u, base - 102 * u, 17 * u, 16 * u);
    c.fillStyle = '#3f3d9e'; c.fillRect(cx - 13 * u, base - 44 * u, 26 * u, 44 * u);
    c.strokeStyle = '#fff'; c.lineWidth = 3 * u;
    c.beginPath(); c.moveTo(cx, base - 102 * u); c.lineTo(cx, base - 142 * u); c.stroke();
    c.fillStyle = '#4cc9f0';
    c.beginPath();
    c.moveTo(cx, base - 142 * u); c.lineTo(cx + 30 * u, base - 132 * u); c.lineTo(cx, base - 122 * u);
    c.closePath(); c.fill();
    c.save(); c.translate(cx + 74 * u, base); c.scale(0.62 * u, 0.62 * u);
    G.gfx.skeleton(c, t, { team: 'blue', wave: true });
    c.restore();

    // baliza e bola a saltar
    const fx = W * 0.27, gw = 88 * u, gh = 58 * u;
    c.strokeStyle = '#fff'; c.lineWidth = 5 * u;
    c.strokeRect(fx - gw / 2, base - gh, gw, gh);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6 * u;
    for (let k = 1; k < 5; k++) {
      c.beginPath(); c.moveTo(fx - gw / 2 + (gw / 5) * k, base - gh); c.lineTo(fx - gw / 2 + (gw / 5) * k, base); c.stroke();
      c.beginPath(); c.moveTo(fx - gw / 2, base - gh + (gh / 5) * k); c.lineTo(fx + gw / 2, base - gh + (gh / 5) * k); c.stroke();
    }
    const by = base - 10 * u - Math.abs(Math.sin(t * 2)) * 58 * u;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(fx + 62 * u, by, 10 * u, 0, TAU); c.fill();
    c.fillStyle = '#22223b'; c.beginPath(); c.arc(fx + 62 * u, by, 4 * u, 0, TAU); c.fill();

    // carrinho a passar na estrada
    const carX = W * 0.40 + ((t * 70 * u) % (W * 0.26));
    c.save(); c.translate(carX, base + (H - base) * 0.34); c.scale(u, u);
    c.fillStyle = '#ef476f';
    G.gfx.rr(c, -28, -18, 56, 18, 7); c.fill();
    G.gfx.rr(c, -16, -30, 32, 14, 6); c.fill();
    c.fillStyle = '#bfe4ff'; G.gfx.rr(c, -12, -27, 24, 9, 4); c.fill();
    c.fillStyle = '#22223b';
    c.beginPath(); c.arc(-15, 0, 7, 0, TAU); c.arc(15, 0, 7, 0, TAU); c.fill();
    c.restore();

    // telhados da Barbie, com ela a saltar de um para o outro
    const bx = W * 0.66;
    c.fillStyle = '#ffd6e8'; c.fillRect(bx - 78 * u, base - 76 * u, 62 * u, 76 * u);
    c.fillRect(bx + 16 * u, base - 100 * u, 66 * u, 100 * u);
    c.fillStyle = '#e05780';
    G.gfx.rr(c, bx - 84 * u, base - 86 * u, 74 * u, 12 * u, 5 * u); c.fill();
    G.gfx.rr(c, bx + 10 * u, base - 110 * u, 78 * u, 12 * u, 5 * u); c.fill();
    const jt = (t * 0.5) % 1;
    const jx = bx - 48 * u + jt * 96 * u;
    const jy = base - 86 * u - Math.sin(jt * Math.PI) * 52 * u - jt * 24 * u;
    c.save(); c.translate(jx, jy); c.scale(u, u);
    c.fillStyle = '#ff4fa3';
    c.beginPath(); c.moveTo(-9, -22); c.lineTo(9, -22); c.lineTo(15, 0); c.lineTo(-15, 0); c.closePath(); c.fill();
    c.fillStyle = '#ffd9b3'; c.beginPath(); c.arc(0, -30, 8, 0, TAU); c.fill();
    c.fillStyle = '#ffd75e'; c.beginPath(); c.arc(0, -32, 8.5, Math.PI, 0); c.fill();
    c.fillRect(-9, -32, 5, 16);
    c.restore();
    G.gfx.star(c, jx + 26 * u, jy - 40 * u, 8 * u, '#ffd166', t * 2);

    // telhado dos ninjas, com lampião e uma estrela ninja a voar
    const nx = W * 0.90;
    c.fillStyle = '#8a5a2b';
    G.gfx.rr(c, nx - 62 * u, base - 66 * u, 124 * u, 14 * u, 5 * u); c.fill();
    c.fillStyle = '#6b4423'; c.fillRect(nx - 40 * u, base - 52 * u, 12 * u, 52 * u);
    c.fillRect(nx + 28 * u, base - 52 * u, 12 * u, 52 * u);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45;
    const lg = c.createRadialGradient(nx - 82 * u, base - 112 * u, 2, nx - 82 * u, base - 112 * u, 54 * u);
    lg.addColorStop(0, '#ffb703'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = lg; c.beginPath(); c.arc(nx - 82 * u, base - 112 * u, 54 * u, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(nx - 82 * u, base - 160 * u); c.lineTo(nx - 82 * u, base - 126 * u); c.stroke();
    c.fillStyle = '#ef476f';
    c.beginPath(); c.ellipse(nx - 82 * u, base - 112 * u, 11 * u, 15 * u, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,220,150,.9)';
    c.beginPath(); c.ellipse(nx - 82 * u, base - 112 * u, 6 * u, 9 * u, 0, 0, TAU); c.fill();
    c.save(); c.translate(nx + 4 * u, base - 66 * u); c.scale(u, u);   // ninja verde
    c.strokeStyle = '#22223b'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-3, -24); c.lineTo(-6, -2); c.stroke();
    c.beginPath(); c.moveTo(4, -24); c.lineTo(7, -2); c.stroke();
    c.fillStyle = '#2f9e44'; G.gfx.rr(c, -10, -46, 21, 24, 8); c.fill();
    c.strokeStyle = '#2f9e44'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-9, -43);
    c.quadraticCurveTo(-24, -40 + Math.sin(t * 6) * 5, -33, -29 + Math.cos(t * 5) * 5); c.stroke();
    c.beginPath(); c.arc(1, -56, 11, 0, TAU); c.fillStyle = '#2f9e44'; c.fill();
    c.fillStyle = '#ffd9b3'; G.gfx.rr(c, -5, -60, 15, 8, 4); c.fill();
    c.restore();
    const sx = nx - 130 * u + ((t * 130 * u) % (170 * u));
    c.save(); c.translate(sx, base - 100 * u); c.rotate(t * 12);
    c.fillStyle = '#dbe4ff';
    c.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU;
      c.lineTo(Math.cos(a) * 9 * u, Math.sin(a) * 9 * u);
      c.lineTo(Math.cos(a + 0.39) * 3 * u, Math.sin(a + 0.39) * 3 * u);
    }
    c.closePath(); c.fill();
    c.restore();

    // o avião a atravessar o céu todo
    const px = ((t * 46 * u) % (W + 340)) - 170;
    c.save();
    c.translate(px, H * 0.33 + Math.sin(t * 1.2) * 10 * u);
    c.scale(0.9 * u, 0.9 * u);
    c.rotate(Math.sin(t * 0.8) * 0.05);
    G.gfx.planeSide(c, t, { color: '#ff595e', prop: true });
    c.restore();
  }

  const menu = {
    enter: function () {}, update: function (dt) {
      for (const cl of menuClouds) { cl.x += dt * 0.015; if (cl.x > 1.15) cl.x = -0.15; }
    },
    draw: function (c, t) {
      if (G.menuEstilo === 'mosaico') fundoComposicao(c, t); else fundoClassico(c, t);
    }
  };
  G.menuScene = menu;   // exposto para se poder testar/fotografar o fundo do menu

  let last = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    const t = ts / 1000;
    const dt = Math.min(0.05, Math.max(0.001, t - last));
    last = t;
    if (G.paused) return;
    if (window.innerWidth !== G.W || window.innerHeight !== G.H || Math.min(2, window.devicePixelRatio || 1) !== escala) resize();
    c.setTransform(escala, 0, 0, escala, 0, 0); c.globalAlpha = 1;      // sempre: se a placa gráfica falhar, a escala perde-se e o jogo ficava num canto
    G.shake = Math.max(0, G.shake - dt * 1.1);
    c.save();
    if (G.shake > 0.01) c.translate((Math.random() - 0.5) * G.shake * 24, (Math.random() - 0.5) * G.shake * 24);
    const scene = cur || menu;
    scene.update(dt, t);
    if (cur && G.real) { G.real.mede(dt); G.real.liga(nomeCena); }
    scene.draw(c, t);
    if (cur && G.real) G.real.desliga();
    c.restore();
    if (G.ze && cur) G.ze.desenha(c, dt, t);   // o Zé, o amigo do Isaac, em todos os jogos
    G.input.endFrame();
  }

  // botões DOM
  function startGame(scene) {
    G.audio.init(); G.audio.resume();
    document.body.classList.remove('splash-on');
    G.setScene(scene);
  }
  document.getElementById('btnPlayFly').addEventListener('click', function () { startGame('flight'); });
  document.getElementById('btnPlayCastle').addEventListener('click', function () { startGame('castle'); });
  document.getElementById('btnPlayFutebol').addEventListener('click', function () { startGame('futebol'); });
  document.getElementById('btnPlayCarros').addEventListener('click', function () { startGame('carros'); });
  document.getElementById('btnPlayBarbie').addEventListener('click', function () { startGame('barbie'); });
  document.getElementById('btnPlayNinja').addEventListener('click', function () { startGame('ninja'); });
  document.getElementById('btnPlayMorcegos').addEventListener('click', function () { startGame('morcegos'); });
  document.getElementById('btnPlayDamas').addEventListener('click', function () { startGame('damas'); });
  document.getElementById('btnPlayViuvas').addEventListener('click', function () { startGame('viuvas'); });
  // a corrida também se joga direta do menu (o Isaac quer entrar "quando ele quiser")
  document.getElementById('btnPlayPista').addEventListener('click', function () {
    G.pistaVolta = 'menu';
    startGame('pista');
  });
  document.getElementById('btnPlayEgito').addEventListener('click', function () { startGame('egito'); });
  document.getElementById('btnPlayDragao').addEventListener('click', function () { startGame('dragao'); });
  document.getElementById('btnPlayCobras').addEventListener('click', function () { startGame('cobras'); });
  document.getElementById('btnPlayPaiFilho').addEventListener('click', function () { startGame('paifilho'); });
  document.getElementById('btnPlayChita').addEventListener('click', function () { startGame('chita'); });
  document.getElementById('btnPlayLobinhos').addEventListener('click', function () { startGame('lobinhos'); });
  document.getElementById('btnPlayBowling').addEventListener('click', function () { startGame('bowling'); });
  document.getElementById('btnPlayMina').addEventListener('click', function () { startGame('mina'); });
  document.getElementById('btnPlayBulbasaur').addEventListener('click', function () { startGame('bulbasaur'); });
  document.getElementById('btnPlayPokebola').addEventListener('click', function () { startGame('pokebola'); });
  document.getElementById('btnPlayCasaMarvel').addEventListener('click', function () { startGame('casamarvel'); });
  // as histórias: cada botão diz qual é (data-historia) e abre o livro nessa
  Array.prototype.forEach.call(document.querySelectorAll('[data-historia]'), function (b) {
    b.addEventListener('click', function () { G.historiaPedida = b.getAttribute('data-historia'); startGame('historias'); });
  });
  document.getElementById('btnPlayVenom').addEventListener('click', function () { startGame('venom'); });
  document.getElementById('btnPlayAranha').addEventListener('click', function () { startGame('aranha'); });
  document.getElementById('btnPlayLeopardos').addEventListener('click', function () { startGame('leopardos'); });
  document.getElementById('btnPlayNinjaVermelho').addEventListener('click', function () { startGame('ninjavermelho'); });
  document.getElementById('btnPlayCacadores').addEventListener('click', function () { startGame('cacadores'); });
  document.getElementById('btnPlayDrone').addEventListener('click', function () { startGame('drone'); });
  document.getElementById('btnPlayCorridaMarvel').addEventListener('click', function () { startGame('corridamarvel'); });
  document.getElementById('btnPlayMar').addEventListener('click', function () { startGame('mar'); });
  document.getElementById('btnPlayRoboCarro').addEventListener('click', function () { startGame('robocarro'); });
  document.getElementById('btnPlayClassico').addEventListener('click', function () { startGame('classico'); });
  document.getElementById('btnPlayMarvel').addEventListener('click', function () { startGame('marvel'); });
  document.getElementById('btnPlayMauzoes').addEventListener('click', function () { startGame('mauzoes'); });
  document.getElementById('btnPlayPokemon').addEventListener('click', function () { startGame('pokemon'); });
  document.getElementById('btnPlayAsh').addEventListener('click', function () { startGame('ash'); });
  document.getElementById('btnPlayRobos').addEventListener('click', function () { startGame('robos'); });
  document.getElementById('btnPlayStarWars').addEventListener('click', function () { startGame('starwars'); });
  document.getElementById('btnPlayHalloween').addEventListener('click', function () { startGame('halloween'); });
  document.getElementById('btnPlayRei').addEventListener('click', function () { startGame('rei'); });
  document.getElementById('btnPlayNinjasLego').addEventListener('click', function () { startGame('ninjaslego'); });
  document.getElementById('btnPlayDragaoRobo').addEventListener('click', function () { startGame('dragaorobo'); });
  document.getElementById('btnPlayNatalNicole').addEventListener('click', function () { startGame('natalnicole'); });
  document.getElementById('btnPlayCaezinhos').addEventListener('click', function () { startGame('caezinhos'); });
  document.getElementById('btnPlayLegos').addEventListener('click', function () { startGame('legos'); });
  document.getElementById('btnPlayF1').addEventListener('click', function () { startGame('formula1'); });
  document.getElementById('btnPlayLutador').addEventListener('click', function () { startGame('lutador'); });
  document.getElementById('btnPlayLaika').addEventListener('click', function () { startGame('laika'); });
  document.getElementById('btnPlayMorcegoNegro').addEventListener('click', function () { startGame('morcegonegro'); });
  document.getElementById('btnPlayNaveBranca').addEventListener('click', function () { startGame('navebranca'); });
  document.getElementById('btnPlayCarrosVoadores').addEventListener('click', function () { startGame('carrosvoadores'); });
  document.getElementById('btnPlayAranhaVerde').addEventListener('click', function () { startGame('aranhaverde'); });
  document.getElementById('btnPlayZumbido').addEventListener('click', function () { startGame('zumbido'); });
  document.getElementById('btnPlayMotas').addEventListener('click', function () { startGame('motas'); });
  document.getElementById('btnPlayNaveFoguetoes').addEventListener('click', function () { startGame('navefoguetoes'); });
  document.getElementById('btnPlayPipocas').addEventListener('click', function () { startGame('pipocas'); });
  document.getElementById('btnPlayComboio').addEventListener('click', function () { startGame('comboio'); });
  document.getElementById('btnPlayPistolas').addEventListener('click', function () { startGame('pistolas'); });
  document.getElementById('btnPlaySalvadores').addEventListener('click', function () { startGame('salvadores'); });
  document.getElementById('btnPlayRelampago').addEventListener('click', function () { startGame('relampago'); });
  document.getElementById('btnPlayPaiNatal').addEventListener('click', function () { startGame('painatal'); });
  document.getElementById('btnPlayDinoBebe').addEventListener('click', function () { startGame('dinobebe'); });
  document.getElementById('btnPlayTrenoNatal').addEventListener('click', function () { startGame('trenonatal'); });
  document.getElementById('btnPlayPocoes').addEventListener('click', function () { startGame('pocoes'); });
  document.getElementById('btnPlaySalvaCidade').addEventListener('click', function () { startGame('salvacidade'); });
  document.getElementById('btnPlayNaveLego').addEventListener('click', function () { startGame('navelego'); });
  document.getElementById('btnPlayRepteis').addEventListener('click', function () { startGame('repteis'); });
  document.getElementById('btnPlayVelociraptor').addEventListener('click', function () { startGame('velociraptor'); });
  document.getElementById('btnPlayTrex').addEventListener('click', function () { startGame('trex'); });
  document.getElementById('btnPlayCarnotauro').addEventListener('click', function () { startGame('carnotauro'); });
  document.getElementById('btnPlayBasilisco').addEventListener('click', function () { startGame('basilisco'); });
  document.getElementById('btnPlayGolfinho').addEventListener('click', function () { startGame('golfinho'); });
  document.getElementById('btnPlayMotoTerra').addEventListener('click', function () { startGame('mototerra'); });
  document.getElementById('btnPlayCarroPraia').addEventListener('click', function () { startGame('carropraia'); });
  document.getElementById('btnPlayCasaArvore').addEventListener('click', function () { startGame('casaarvore'); });
  document.getElementById('btnPlayCarrinhos').addEventListener('click', function () { startGame('carrinhos'); });
  document.getElementById('btnPlayNaveFininha').addEventListener('click', function () { startGame('navefininha'); });
  document.getElementById('btnPlayDragaoPistas').addEventListener('click', function () { startGame('dragaopistas'); });
  document.getElementById('btnPlayTurmaRedes').addEventListener('click', function () { startGame('turmaredes'); });
  document.getElementById('btnPlayTornado').addEventListener('click', function () { startGame('mestretornado'); });
  document.getElementById('btnPlayParqueVivo').addEventListener('click', function () { startGame('parquevivo'); });
  document.getElementById('btnPlayCobrasBebes').addEventListener('click', function () { startGame('cobrasbebes'); });
  document.getElementById('btnPlayPiranhas').addEventListener('click', function () { startGame('piranhas'); });
  document.getElementById('btnPlayPizzaDinheiro').addEventListener('click', function () { startGame('pizzadinheiro'); });
  document.getElementById('btnPlayCorridaBolas').addEventListener('click', function () { startGame('corridabolas'); });
  document.getElementById('btnPlayFoguetoes').addEventListener('click', function () { startGame('pistolafoguetoes'); });
  document.getElementById('btnPlayDisparaCarro').addEventListener('click', function () { startGame('disparacarro'); });
  document.getElementById('btnPlayEspadaGigante').addEventListener('click', function () { startGame('espadagigante'); });
  document.getElementById('btnPlayFantasminhas').addEventListener('click', function () { startGame('fantasminhas'); });
  document.getElementById('btnPlayBolas').addEventListener('click', function () { startGame('bolas'); });
  document.getElementById('btnPlayPizzaDino').addEventListener('click', function () { startGame('pizzadino'); });
  document.getElementById('btnPlayNinjaPistolas').addEventListener('click', function () { startGame('ninjapistolas'); });
  document.getElementById('btnPlayDinoPizza').addEventListener('click', function () { startGame('dinopizza'); });
  document.getElementById('btnPlayMauzoesDoAr').addEventListener('click', function () { startGame('mauzoesdoar'); });
  document.getElementById('btnPlayAviao3d').addEventListener('click', function () { startGame('aviao3d'); });
  document.getElementById('btnPlayPolicia3d').addEventListener('click', function () { startGame('policia3d'); });
  document.getElementById('btnPlayCarroBranco').addEventListener('click', function () { startGame('carrobranco'); });
  document.getElementById('btnPlayRampa').addEventListener('click', function () { startGame('rampa'); });
  document.getElementById('btnPlayTrabalho').addEventListener('click', function () { startGame('trabalho'); });
  document.getElementById('btnPlayMercado').addEventListener('click', function () { startGame('mercado'); });
  document.getElementById('btnPlayLuaEncolhida').addEventListener('click', function () { startGame('luaencolhida'); });
  document.getElementById('btnPlayLutaDragoes').addEventListener('click', function () { startGame('lutadragoes'); });
  document.getElementById('btnPlayViagem').addEventListener('click', function () { startGame('viagem'); });
  document.getElementById('btnPlayComando').addEventListener('click', function () { startGame('comando'); });
  document.getElementById('btnPlayRoboGigante').addEventListener('click', function () { startGame('robogigante'); });
  document.getElementById('btnPlayRoboBola').addEventListener('click', function () { startGame('robobola'); });
  document.getElementById('btnPlayAviaoComando').addEventListener('click', function () { startGame('aviaocomando'); });
  document.getElementById('btnPlayMegatroca').addEventListener('click', function () { startGame('megatroca'); });
  document.getElementById('btnPlayQuatro').addEventListener('click', function () { startGame('quatroemfila'); });
  document.getElementById('btnPlaySuperTeias').addEventListener('click', function () { startGame('superteias'); });
  document.getElementById('btnPlayFalcao').addEventListener('click', function () { startGame('falcao'); });
  document.getElementById('btnPlayLagarto').addEventListener('click', function () { startGame('lagarto'); });
  document.getElementById('btnPlayGinastica').addEventListener('click', function () { startGame('ginastica'); });
  document.getElementById('btnPlayQuatroMaos').addEventListener('click', function () { startGame('quatromaos'); });
  document.getElementById('btnHome').addEventListener('click', function () { G.goMenu(); });

  /* ---------- a capa por categorias (pedido do Kelwin, 2026-11-11) ----------
     Com tantos jogos, a capa mostra primeiro um CARTÃO por categoria; ao tocar num
     cartão aparecem só os jogos dessa categoria e um botão ⬅️ para voltar. Os botões
     dos jogos continuam no index.html (cada um com o seu id); aqui só se escolhe quais
     se veem. Um jogo novo tem de entrar numa das listas (senão vai para "Mais jogos"). */
  const CATEGORIAS = [
    // ROBÔS: as aplicações dos robôs de verdade do Isaac (a nº 1 é o comando de brincar, a nº 2 o Robô Gigante, a nº 3 o Futebol de Robôs)
    { id: 'robos', nome: 'ROBÔS', ic: '🤖', cor: 'linear-gradient(#9aa5b1, #3d4a5c)',
      jogos: ['btnPlayQuatroMaos', 'btnPlayComando', 'btnPlayRoboGigante', 'btnPlayRoboBola'] },
    { id: 'herois', nome: 'HERÓIS', ic: '🦸', cor: 'linear-gradient(#ff5a5f, #8d0a14)',
      jogos: ['btnPlaySuperTeias', 'btnPlayMegatroca', 'btnPlayLuaEncolhida', 'btnPlayPipocas', 'btnPlayAranhaVerde', 'btnPlayZumbido', 'btnPlayMorcegoNegro', 'btnPlayAranha', 'btnPlayLeopardos', 'btnPlayVenom', 'btnPlayNinjaVermelho', 'btnPlayCorridaMarvel', 'btnPlayMarvel', 'btnPlayCasaMarvel', 'btnPlayMauzoes', 'btnPlayRobos', 'btnPlayNinjasLego', 'btnPlayNinja'] },
    { id: 'aventuras', nome: 'AVENTURAS', ic: '🚀', cor: 'linear-gradient(#7b7ff2, #2b2d7a)',
      jogos: ['btnPlayMauzoesDoAr', 'btnPlayDragaoPistas', 'btnPlayTurmaRedes', 'btnPlayNaveFininha', 'btnPlayEspadaGigante', 'btnPlayTornado', 'btnPlayFoguetoes', 'btnPlayPizzaDinheiro', 'btnPlayDinoPizza', 'btnPlayNinjaPistolas', 'btnPlayPocoes', 'btnPlayTrenoNatal', 'btnPlaySalvaCidade', 'btnPlayNaveLego', 'btnPlayRelampago', 'btnPlayPaiNatal', 'btnPlayCasaArvore', 'btnPlayPistolas', 'btnPlayComboio', 'btnPlayTrabalho', 'btnPlayGinastica', 'btnPlayAviaoComando', 'btnPlayMercado', 'btnPlayNaveFoguetoes', 'btnPlayViagem', 'btnPlayCarrosVoadores', 'btnPlayNaveBranca', 'btnPlayLaika', 'btnPlayLutador', 'btnPlayDrone', 'btnPlayMina', 'btnPlayBulbasaur', 'btnPlayStarWars', 'btnPlayHalloween', 'btnPlayRei', 'btnPlayDragaoRobo', 'btnPlayRoboCarro', 'btnPlayEgito', 'btnPlayFly', 'btnPlayCastle'] },
    { id: 'animais', nome: 'ANIMAIS', ic: '🐆', cor: 'linear-gradient(#9ae66e, #1f7a3a)',
      jogos: ['btnPlayParqueVivo', 'btnPlayCobrasBebes', 'btnPlayPiranhas', 'btnPlayRepteis', 'btnPlayVelociraptor', 'btnPlayTrex', 'btnPlayCarnotauro', 'btnPlayBasilisco', 'btnPlaySalvadores', 'btnPlayDinoBebe', 'btnPlayGolfinho', 'btnPlayLagarto', 'btnPlayFalcao', 'btnPlayLutaDragoes', 'btnPlayCacadores', 'btnPlayLobinhos', 'btnPlayChita', 'btnPlayMar', 'btnPlayCobras', 'btnPlayMorcegos', 'btnPlayViuvas', 'btnPlayPokemon', 'btnPlayAsh'] },
    { id: 'desporto', nome: 'FUTEBOL E CARROS', ic: '⚽', cor: 'linear-gradient(#5b9bff, #0b3ea8)',
      jogos: ['btnPlayDisparaCarro', 'btnPlayCorridaBolas', 'btnPlayBolas', 'btnPlayCarrinhos', 'btnPlayAviao3d', 'btnPlayPolicia3d', 'btnPlayCarroBranco', 'btnPlayMotoTerra', 'btnPlayCarroPraia', 'btnPlayRampa', 'btnPlayMotas', 'btnPlayF1', 'btnPlayPokebola', 'btnPlayPaiFilho', 'btnPlayClassico', 'btnPlayDragao', 'btnPlayFutebol', 'btnPlayCarros', 'btnPlayPista'] },
    { id: 'historias', nome: 'HISTÓRIAS', ic: '📖', cor: 'linear-gradient(#f4d58d, #b07d2b)',
      jogos: ['btnHistTutankamon', 'btnHistLaika', 'btnHistVulcoes', 'btnHistLagosta', 'btnHistStanLee'] },
    { id: 'brincar', nome: 'BRINCAR', ic: '🧸', cor: 'linear-gradient(#ff7fbf, #c2185b)',
      jogos: ['btnPlayFantasminhas', 'btnPlayPizzaDino', 'btnPlayQuatro', 'btnPlayBowling', 'btnPlayNatalNicole', 'btnPlayCaezinhos', 'btnPlayLegos', 'btnPlayBarbie', 'btnPlayDamas'] }
  ];
  G.CATEGORIAS = CATEGORIAS;   // o Mundo do Isaac faz uma casa por cada jogo destas listas
  (function () {
    const jogosEl = menuEl.querySelector('.jogos');
    const todos = Array.prototype.slice.call(jogosEl.querySelectorAll('.play'));
    const usados = {};
    CATEGORIAS.forEach(function (cat) { cat.jogos.forEach(function (id) { usados[id] = true; }); });
    const sobra = todos.filter(function (b) { return !usados[b.id]; }).map(function (b) { return b.id; });
    if (sobra.length) CATEGORIAS.push({ id: 'mais', nome: 'MAIS JOGOS', ic: '🎮', cor: 'linear-gradient(#ffc94d, #ff9f1c)', jogos: sobra });

    const catsEl = document.createElement('div');
    catsEl.className = 'categorias';
    jogosEl.parentNode.insertBefore(catsEl, jogosEl);
    const voltar = document.createElement('button');
    voltar.className = 'play voltar';
    jogosEl.insertBefore(voltar, jogosEl.firstChild);

    function abre(cat) {
      document.body.classList.toggle('menu-cat', !!cat);
      todos.forEach(function (b) { b.hidden = !!cat && cat.jogos.indexOf(b.id) < 0; });
      if (cat) {
        // os jogos aparecem pela ordem da categoria (os mais novos primeiro)
        cat.jogos.forEach(function (id) { const b = document.getElementById(id); if (b) jogosEl.appendChild(b); });
        voltar.innerHTML = '<span class="ic">⬅️</span><span class="nm">' + cat.ic + ' ' + cat.nome + '</span>';
      }
      splashEl.scrollTop = 0;
      G.fitSplash();
    }
    // o jogo gigante, que junta todos os outros, fica no topo da capa
    const mundo = document.createElement('button');
    mundo.id = 'btnPlayMundo';
    mundo.className = 'play cat';
    mundo.style.background = 'linear-gradient(120deg, #ff595e, #ffca3a, #8ac926, #1982c4, #6a4c93)';
    mundo.style.flex = '0 0 100%';
    mundo.innerHTML = '<span class="ic">🌍</span><span class="nm">O MUNDO DO ISAAC</span><span class="mini">🚗🐉🚀💎</span>';
    mundo.addEventListener('click', function () { G.mundoJogo = null; startGame('mundo'); });
    catsEl.appendChild(mundo);
    CATEGORIAS.forEach(function (cat, i) {
      const b = document.createElement('button');
      b.className = 'play cat';
      b.style.background = cat.cor;
      b.style.setProperty('--i', i);
      const mini = cat.jogos.slice(0, 4).map(function (id) {
        const j = document.getElementById(id), ic = j && j.querySelector('.ic');
        return ic ? ic.innerHTML : '';
      }).join('');
      b.innerHTML = '<span class="ic">' + cat.ic + '</span><span class="nm">' + cat.nome + '</span><span class="mini">' + mini + '</span>';
      b.addEventListener('click', function () { if (G.audio.init) G.audio.init(); if (G.audio.sfx) G.audio.sfx('pop'); abre(cat); });
      catsEl.appendChild(b);
    });
    voltar.addEventListener('click', function () { if (G.audio.sfx) G.audio.sfx('pop'); abre(null); });
    abre(null);
  })();

  document.getElementById('btnEstilo').addEventListener('click', function () {
    G.menuEstilo = G.menuEstilo === 'mosaico' ? 'lista' : 'mosaico';
    localStorage.setItem('isaacMenu', G.menuEstilo);
    aplicarEstilo();
  });
  aplicarEstilo();

  // normal ou realista (js/realista.js)
  const modoBtn = document.getElementById('btnModo');
  function mostraModo() { const r = G.modo === 'realista'; modoBtn.classList.toggle('real', r); modoBtn.setAttribute('aria-pressed', r); }
  modoBtn.addEventListener('click', function () { G.trocaModo(); if (G.audio.sfx) G.audio.sfx('pop'); mostraModo(); });
  mostraModo();

  const sndBtn = document.getElementById('btnSound');
  sndBtn.textContent = localStorage.getItem('isaacSound') === '0' ? '🔇' : '🔊';
  sndBtn.addEventListener('click', function () {
    G.audio.init();
    sndBtn.textContent = G.audio.toggle() ? '🔊' : '🔇';
  });

  document.addEventListener('visibilitychange', function () {
    G.paused = document.hidden;
    if (G.audio.ctx) { if (document.hidden) G.audio.ctx.suspend(); else G.audio.ctx.resume(); }
  });

  /* ---------- instalar no telemóvel (PWA) ----------
     O service worker guarda o jogo para abrir sem internet. Só funciona servido por
     http(s) — aberto por duplo clique (file://) o jogo continua igual, sem instalar.
     O botão 📲 só aparece no menu quando o browser deixa instalar (Android/Chrome);
     no iPhone instala-se pelo botão Partilhar → "Adicionar ao ecrã principal". */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* sem instalar, joga-se na mesma */ });
    });
  }
  const btnInstalar = document.getElementById('btnInstalar');
  let pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    pedidoInstalar = e;
    document.body.classList.add('pode-instalar');
  });
  window.addEventListener('appinstalled', function () {
    pedidoInstalar = null;
    document.body.classList.remove('pode-instalar');
  });
  btnInstalar.addEventListener('click', function () {
    if (!pedidoInstalar) return;
    pedidoInstalar.prompt();
    pedidoInstalar.userChoice.then(function () {
      pedidoInstalar = null;
      document.body.classList.remove('pode-instalar');
    });
  });

  G.input.bind();
  requestAnimationFrame(function (ts) { last = ts / 1000; requestAnimationFrame(loop); });
})();
