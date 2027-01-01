/* O MODO REALISTA (o pai do Isaac, 2026-12-31: "vamos ter 2 modos, o modo atual e o modo realista").
   O botão 🎨/📷 do menu escolhe; fica guardado. O modo normal não muda em nada. No realista:
     - cada forma opaca leva textura por cima da luz de js/real.js, e os contornos de desenho quase desaparecem;
     - antes do painel (ou no fim, nos jogos sem G.kit) o ecrã passa pela "câmara": brilho, contraste e grão de filme;
     - as partículas redondas passam a ser macias.
   Um jogo que queira ir mais longe (js/salvacidade.js) usa:
     R.real             verdadeiro enquanto uma cena se desenha em modo realista
     R.luz              { x: de que lado vem a luz (1 = direita), cor: 'r,g,b' da beira, forca, noite: 0..1, sombra: 0..1 }
     R.focos            luzes do cenário: [{ x, y, r, cor: 'r,g,b', f }]
     R.actor(c, caixa, fn, o)   desenha alguém numa folha à parte, ilumina-o e põe-lhe a sombra no chão
     R.textura(nome)    imagem que se repete: grao, asfalto, pedra, filme, pocas, reboco
     R.macio(cor)       bola de luz ou de fumo sem beira
   As cinco técnicas dos motores 3D, à maneira de um canvas 2D (pedido do pai, 2026-12-31):
     - instâncias: R.tufos semeia ervas, flores e pedrinhas no chão e R.copa tem várias copas, tudo de poucos moldes;
     - materiais PBR: relevo() tira a altura de cada textura e dá-lhe luz e brilho conforme a rugosidade (PBR);
     - reflexos planos: R.espelha vira ao contrário o que está por cima da água, com ondas (automático só nos jogos com aguaLisa em CENAS;
       R.espelho(c, y, x0, x1, fundo) para o jogo chamar quando já desenhou as personagens);
     - brilho do que tem luz própria: o que se pinta com shadowBlur, ou R.brilha(c, x, y, r, cor, f);
     - luz volumétrica: raiosSol, a partir do sol (R.sol), tapados pelo que estiver à frente.
   Reflexos e raios só no nível 2: se o aparelho não aguenta, são os primeiros a sair.
   Os jogos da Nicole ficam sempre no modo normal. Nos de Lego não há grão, porque são de plástico. */
(function () {
  const R = G.real, TAU = Math.PI * 2;
  const NUNCA = { fantasminhas: 1, pizzadino: 1, legos: 1, caezinhos: 1, natalnicole: 1, historias: 1, comando: 1 };
  const PLASTICO = { marvel: 1, casamarvel: 1, corridamarvel: 1, mauzoes: 1, ninjaslego: 1, ninjavermelho: 1, cacadores: 1, morcegonegro: 1, navebranca: 1, navelego: 1, starwars: 1, halloween: 1 };
  try { G.modo = localStorage.getItem('isaacModo') === 'realista' ? 'realista' : 'normal'; } catch (e) { G.modo = 'normal'; }
  R.serve = function (nome) { return G.modo === 'realista' && !NUNCA[nome]; };
  R.liso = function (nome) { return !!PLASTICO[nome]; };
  G.trocaModo = function () { G.modo = G.modo === 'realista' ? 'normal' : 'realista'; R.nivel = 2; R.cena(); setTimeout(R.aquece, 200); try { localStorage.setItem('isaacModo', G.modo); } catch (e) { /* sem guardar */ } return G.modo; };

  function tela(w, h) { const q = document.createElement('canvas'); q.width = Math.max(1, Math.ceil(w)); q.height = Math.max(1, Math.ceil(h)); return q; }
  R.tela = tela;
  // ruído que se repete sem costura: N x N valores de 0 a 1
  function ruido(N, celulas, oitavas, semente) {
    const o = new Float32Array(N * N); let s = semente * 7919 + 13, soma = 0, amp = 1; const al = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let k = 0; k < oitavas; k++) {
      const n = celulas << k, l = new Float32Array(n * n); for (let i = 0; i < l.length; i++) l[i] = al();
      for (let y = 0; y < N; y++) { const fy = y / N * n, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), a = (iy % n) * n, b = ((iy + 1) % n) * n; for (let x = 0; x < N; x++) { const fx = x / N * n, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), p = ix % n, q = (ix + 1) % n; o[y * N + x] += amp * ((l[a + p] * (1 - sx) + l[a + q] * sx) * (1 - sy) + (l[b + p] * (1 - sx) + l[b + q] * sx) * sy); } }
      soma += amp; amp *= 0.55;
    }
    for (let i = 0; i < o.length; i++) o[i] /= soma; return o;
  }
  R.ruido = ruido;
  function pinta(N, fn) { const q = tela(N, N), b = q.getContext('2d'), d = b.createImageData(N, N); for (let i = 0; i < N * N; i++) { const p = fn(i % N, Math.floor(i / N), i); d.data[i * 4] = p[0]; d.data[i * 4 + 1] = p[1]; d.data[i * 4 + 2] = p[2]; d.data[i * 4 + 3] = p[3]; } b.putImageData(d, 0, 0); return q; }
  // um traço que continua do outro lado da folha, para a textura se repetir sem costura
  function volta(b, N, x, y, m, fn) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = x + i * N, Y = y + j * N; if (X > -m && X < N + m && Y > -m && Y < N + m) { b.save(); b.translate(X, Y); fn(b); b.restore(); } } }
  function acaso(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  const luzOuSombra = function (v, cl, es) { return v > 0 ? [255, 252, 240, Math.min(120, v * cl)] : [8, 8, 20, Math.min(150, -v * es)]; };
  const FAZ = {
    // fino, sem manchas: pintura, tecido, pele
    grao: function () { const a = ruido(256, 12, 3, 3), b = ruido(256, 110, 1, 8); return pinta(256, function (x, y, i) { return luzOuSombra((a[i] - 0.5) * 0.5 + (b[i] - 0.5) * 0.5, 150, 190); }); },
    relva: function () { const a = ruido(512, 5, 3, 12), q = pinta(512, function (x, y, i) { return luzOuSombra((a[i] - 0.5) * 0.9, 90, 170); }), b = q.getContext('2d'), r = acaso(91); b.lineCap = 'round'; for (let i = 0; i < 7000; i++) { const x = r() * 512, y = i / 7000 * 512, l = 5 + r() * 9, d = (r() - 0.5) * 7, k = r(); volta(b, 512, x, y, 16, function (b) { b.strokeStyle = k < 0.52 ? 'rgba(10,26,4,' + (0.1 + r() * 0.2) + ')' : 'rgba(240,255,170,' + (0.07 + r() * 0.17) + ')'; b.lineWidth = 0.8 + k; b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(d * 0.3, -l * 0.6, d, -l); b.stroke(); }); } return q; },
    folhas: function () { const a = ruido(512, 7, 3, 31), q = pinta(512, function (x, y, i) { return luzOuSombra((a[i] - 0.52) * 1.5, 70, 260); }), b = q.getContext('2d'), r = acaso(57); for (let i = 0; i < 5200; i++) { const x = r() * 512, y = r() * 512, g = r() * TAU, k = r(), z = 3.4 + r() * 4, f = 0.1 + r() * 0.2; volta(b, 512, x, y, 12, function (b) { b.rotate(g); b.fillStyle = k < 0.5 ? 'rgba(4,18,4,' + f + ')' : 'rgba(236,255,160,' + f + ')'; b.beginPath(); b.ellipse(0, 0, z, z * 0.46, 0, 0, TAU); b.fill(); }); } return q; },
    terra: function () { const a = ruido(512, 6, 5, 61), b2 = ruido(512, 150, 1, 6), q = pinta(512, function (x, y, i) { return luzOuSombra((a[i] - 0.5) * 1.3 + (b2[i] - 0.5) * 0.5, 130, 230); }), b = q.getContext('2d'), r = acaso(17); for (let i = 0; i < 420; i++) { const x = r() * 512, y = r() * 512, z = 1.4 + r() * r() * 7, f = 0.16 + r() * 0.2; volta(b, 512, x, y, 12, function (b) { b.fillStyle = 'rgba(0,0,0,.34)'; b.beginPath(); b.ellipse(1, z * 0.35, z, z * 0.7, 0, 0, TAU); b.fill(); b.fillStyle = 'rgba(255,240,215,' + f + ')'; b.beginPath(); b.ellipse(0, 0, z, z * 0.7, 0, 0, TAU); b.fill(); }); } return q; },
    areia: function () { const a = ruido(512, 4, 4, 71), b = ruido(512, 220, 1, 4); return pinta(512, function (x, y, i) { return luzOuSombra(Math.sin(y * TAU / 512 * 22 + (a[i] - 0.5) * 34) * 0.12 + (b[i] - 0.5) * 0.5 + (a[i] - 0.5) * 0.4, 120, 170); }); },
    rocha: function () { const a = ruido(512, 5, 5, 83), b = ruido(512, 9, 4, 29), d = ruido(512, 160, 1, 3); return pinta(512, function (x, y, i) { const f = Math.abs(b[i] - 0.5), g = (a[i] - a[(i + 512 * 3 + 2) % 262144]) * 5; return luzOuSombra(g + (a[i] - 0.5) * 0.7 + (d[i] - 0.5) * 0.3 - (f < 0.014 ? 0.42 * (1 - f / 0.014) : 0), 170, 260); }); },
    agua: function () { const a = ruido(512, 5, 4, 97), b = ruido(512, 14, 3, 13); return pinta(512, function (x, y, i) { const v = 1 - Math.abs(Math.sin(y * TAU / 512 * 14 + (a[i] - 0.5) * 22 + (b[i] - 0.5) * 5)); return v > 0.8 ? [240, 252, 255, (v - 0.8) * 520] : [0, 18, 60, Math.max(0, 0.5 - a[i]) * 190]; }); },
    neve: function () { const a = ruido(512, 4, 5, 43); return pinta(512, function (x, y, i) { return Math.random() > 0.9985 ? [255, 255, 255, 210] : a[i] > 0.5 ? [255, 255, 255, (a[i] - 0.5) * 260] : [70, 100, 160, (0.5 - a[i]) * 210]; }); },
    casca: function () { const a = ruido(256, 4, 4, 19), b = ruido(256, 30, 2, 7); return pinta(256, function (x, y, i) { const v = Math.sin(x * TAU / 256 * 17 + (a[i] - 0.5) * 16); return luzOuSombra(v * 0.32 + (b[i] - 0.5) * 0.7, 150, 300); }); },
    madeira: function () { const a = ruido(256, 4, 4, 31), b = ruido(256, 30, 2, 9); return pinta(256, function (x, y, i) { const f = y >> 6, junta = y % 64 < 3 || (x + f * 113) % 256 < 2, v = Math.sin((y + (a[i] - 0.5) * 26) * TAU / 256 * 22); return luzOuSombra(junta ? -0.85 : v * 0.2 + (b[i] - 0.5) * 0.3 + (f % 2 ? 0.12 : -0.1), 150, 300); }); },
    liso: function () { const b = ruido(256, 128, 1, 23); return pinta(256, function (x, y, i) { return luzOuSombra((b[i] - 0.5) * 0.32, 130, 160); }); },
    nuvens: function () { const a = ruido(512, 3, 6, 103); return pinta(512, function (x, y, i) { const v = Math.max(0, a[i] - 0.5) * 3.4, s = 235 + (a[i] - a[(i + 512 * 9) % 262144]) * 260; return [Math.min(255, s), Math.min(255, s + 4), 255, Math.min(235, v * 330 * Math.sin(Math.min(1, y / 512) * Math.PI))]; }); },
    filme: function () { return pinta(256, function () { const v = Math.random() - 0.5; return v > 0 ? [255, 255, 255, v * 90] : [0, 0, 0, -v * 90]; }); },
    asfalto: function () { const a = ruido(512, 4, 5, 21), b = ruido(512, 200, 1, 5); return pinta(512, function (x, y, i) { const p = Math.random(), v = 50 + (a[i] - 0.5) * 46 + (b[i] - 0.5) * 34 + (p > 0.985 ? 55 : p < 0.03 ? -22 : 0); return [v, v * 1.01, v * 1.05, 255]; }); },
    pedra: function () { const a = ruido(512, 6, 5, 33), b = ruido(512, 170, 1, 9); return pinta(512, function (x, y, i) { const v = 158 + (a[i] - 0.5) * 78 + (b[i] - 0.5) * 34 - (Math.random() < 0.02 ? 30 : 0); return [v, v * 0.97, v * 0.92, 255]; }); },
    reboco: function () { const a = ruido(512, 4, 6, 41), b = ruido(512, 128, 1, 17); return pinta(512, function (x, y, i) { const v = (a[i] - 0.5) * 1.7 + (b[i] - 0.5) * 0.4; return v > 0 ? [255, 250, 235, Math.min(80, v * 150)] : [15, 10, 5, Math.min(120, -v * 230)]; }); },
    pocas: function () { const a = ruido(512, 3, 4, 55); return pinta(512, function (x, y, i) { const v = (a[i] - 0.47) * 9; return [255, 255, 255, Math.max(26, Math.min(255, v * 255))]; }); }
  };
  // as texturas fazem-se no menu, uma de cada vez, para o jogo não encravar ao abrir
  R.aquece = function () { if (G.modo !== 'realista') return; const n = Object.keys(FAZ).find(function (k) { return !feitas[k]; }); if (n) { R.textura(n); setTimeout(R.aquece, 120); } };
  setTimeout(R.aquece, 900);
  const feitas = G.cofre({}), padroes = G.cofre({}), macios = G.cofre({});
  // [relevo, brilho]: quanto mais brilho, menos rugoso
  const PBR = { folhas: [1.5, 0.05], terra: [1.5, 0.05], areia: [1.2, 0.12], rocha: [1.3, 0.12], casca: [1.5, 0.04], madeira: [0.9, 0.2], pedra: [1.1, 0.12], asfalto: [0.9, 0.22], reboco: [1, 0], neve: [0.8, 0.3] };
  function relevo(q, p) {      // a altura tira-se da própria textura; daí sai para onde está virado cada ponto e quanta luz apanha
    const N = q.width, m = N - 1, b = q.getContext('2d'), s = b.getImageData(0, 0, N, N).data, h = new Float32Array(N * N), f = tela(N, N), g = f.getContext('2d'), o = g.createImageData(N, N), d = o.data; let i;
    for (i = 0; i < h.length; i++) { const l = (s[i * 4] * 0.3 + s[i * 4 + 1] * 0.59 + s[i * 4 + 2] * 0.11) / 255; h[i] = 0.5 + (l - 0.5) * s[i * 4 + 3] / 255; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const nx = (h[y * N + ((x - 1) & m)] - h[y * N + ((x + 1) & m)]) * p[0] * 2.4, ny = (h[((y - 1) & m) * N + x] - h[((y + 1) & m) * N + x]) * p[0] * 2.4, k = 1 / Math.sqrt(nx * nx + ny * ny + 1), luz = (-0.34 * nx - 0.68 * ny + 0.65) * k - 0.65, e = Math.max(0, (-0.19 * nx - 0.37 * ny + 0.91) * k), v = luz * 150 + (Math.pow(e, 28) - 0.071) * p[1] * 255;
      i = (y * N + x) * 4; if (v > 0) { d[i] = 255; d[i + 1] = 249; d[i + 2] = 230; d[i + 3] = Math.min(130, v); } else { d[i] = 10; d[i + 1] = 12; d[i + 2] = 28; d[i + 3] = Math.min(150, -v); }
    }
    g.putImageData(o, 0, 0); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.drawImage(f, 0, 0); return q;
  }
  R.textura = function (n) { return feitas[n] || (feitas[n] = PBR[n] ? relevo(FAZ[n](), PBR[n]) : FAZ[n]()); };
  R.padrao = function (c, n) { return padroes[n] || (padroes[n] = c.createPattern(R.textura(n), 'repeat')); };
  R.macio = function (cor) {
    if (macios[cor]) return macios[cor]; const q = tela(64, 64), b = q.getContext('2d'), g = b.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,.62)'); g.addColorStop(0.7, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = g; b.fillRect(0, 0, 64, 64); b.globalCompositeOperation = 'source-in'; b.fillStyle = cor; b.fillRect(0, 0, 64, 64); return (macios[cor] = q);
  };
  // uma luz que se soma ao que já lá está
  R.clarao = function (c, x, y, r, cor, a) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(R.macio('rgb(' + cor + ')'), x - r, y - r, r * 2, r * 2); c.restore(); };

  /* ---------------- alguém iluminado, com sombra ---------------- */
  R.luz = null; R.focos = [];
  const folhas = [], beira = tela(8, 8), silh = tela(8, 8), cb = beira.getContext('2d'), cs = silh.getContext('2d'); let usadas = 0;
  R.quadros = 0;   // copiar o ecrã custa: o brilho refaz-se numa imagem e as poças na outra
  /* ---------------- que material é ---------------- */
  // cada cena pode dizer o que é: folhagem (as bolas verdes são copas), semCeu, e trocar materiais { verde: 'folhas' }
  const CENAS = R.cenas = {
    bolas: { semAgua: true, semCeu: true, semNuvens: true, semEstrelas: true }, carrinhos: { semAgua: true, semCeu: true, semNuvens: true, semEstrelas: true }, aviao3d: { semAgua: true, semCeu: true, semNuvens: true, semEstrelas: true }, mauzoesdoar: { semAgua: true, semCeu: true, semNuvens: true, semEstrelas: true }, policia3d: { semAgua: true, semCeu: true, semNuvens: true, semEstrelas: true }, carrobranco: { semAgua: true, semCeu: true, semNuvens: true, semEstrelas: true }, ash: { aguaLisa: true }, flight: { grande: 'liso' }, luaencolhida: { grande: 'liso' }, ginastica: { grande: 'rocha' }, motas: { semAgua: true, folhagem: true },
    jungle: { folhagem: true }, aranha: { folhagem: true }, lutador: { folhagem: true }, navefoguetoes: { folhaMax: 150, aguaLisa: true, folhagem: true }, carros: { folhagem: true }, drone: { folhagem: true }, leopardos: { folhagem: true },
    parquevivo: { folhagem: true, semAgua: true }, cobrasbebes: { semCeu: true, semNuvens: true, semAgua: true }, turmaredes: { semCeu: true, semNuvens: true, semAgua: true, semEstrelas: true }, dragaopistas: { semAgua: true }, navefininha: { semCeu: true, semNuvens: true, semAgua: true, semEstrelas: true }, espadagigante: { semCeu: true, semNuvens: true, semAgua: true, semEstrelas: true }, mestretornado: { folhagem: true, semNuvens: true, semAgua: true }, pizzadinheiro: { semNuvens: true, semAgua: true }, pistolafoguetoes: { semNuvens: true, semAgua: true }, corridabolas: { semNuvens: true, semAgua: true }, disparacarro: { semNuvens: true, aguaLisa: true }, piranhas: { semNuvens: true, aguaLisa: true },
    dinopizza: { madeira: true, semNuvens: true }, dragaorobo: { folhagem: true }, casaarvore: { folhagem: true, madeira: true }, morcegos: { semNuvens: true }, bowling: { semNuvens: true, semEstrelas: true }, zumbido: { semNuvens: true }, pistolas: { seco: true }, pocoes: { folhagem: true }, velociraptor: { folhagem: true, semAgua: true }, repteis: { folhagem: true, semAgua: true }, viagem: { folhagem: true }, chita: { folhagem: true, copaMax: 110 }, lobinhos: { folhagem: true, copaMax: 110 }, policias: { folhagem: true }, carrosvoadores: { folhagem: true, copaMax: 130 }, carropraia: { folhagem: true }, mundo: { folhagem: true }, salvadores: { folhagem: true }
  }; let afina = {};
  R.arruma = function (nome) { afina = CENAS[nome] || {}; R.folhagem = !!afina.folhagem; R.aguaLisa = !!afina.aguaLisa; if (afina.semCeu) R.ceuFeito = true; };
  // quem desenha em medidas do ecrã diz aqui onde vai a câmara (em pontos do ecrã)
  R.segue = function (x, y) { R.camX = x || 0; R.camY = y || 0; };
  const cores = {};
  function hsl(cor) {
    let v = cores[cor]; if (v) return v; let p; if (cor.charCodeAt(0) === 35) { if (cor.length < 7) cor = '#' + cor[1] + cor[1] + cor[2] + cor[2] + cor[3] + cor[3]; const n = parseInt(cor.slice(1, 7), 16); p = [n >> 16, n >> 8 & 255, n & 255]; } else p = (cor.match(/[\d.]+/g) || [128, 128, 128]).slice(0, 3).map(Number);
    const a = p[0] / 255, b = p[1] / 255, d = p[2] / 255, M = Math.max(a, b, d), m = Math.min(a, b, d), l = (M + m) / 2, e = M - m, s = e ? e / (1 - Math.abs(2 * l - 1)) : 0, h = !e ? 0 : M === a ? ((b - d) / e + 6) % 6 * 60 : M === b ? ((d - a) / e + 2) * 60 : ((a - b) / e + 4) * 60; return (cores[cor] = { h: h, s: s, l: l, p: p });
  }
  R.hsl = hsl; const MAT = {}; function mat(m, f, u) { const k = m + f + u; return MAT[k] || (MAT[k] = { m: m, f: f, u: u }); }
  R.material = function (estilo, w, h, grande, reto, alto, bola) {
    const cor = typeof estilo === 'string' ? estilo : estilo.cor; if (!cor) return R.mat ? mat('grao', R.mat, 0.36) : null; const q = hsl(cor), verde = q.h > 66 && q.h < 172 && q.s > 0.16, claro = q.l > 0.9 && q.s < 0.5 || q.l > 0.94;
    if (R.mat) return mat('grao', R.mat, 0.36);
    if (grande) {
      if (h < 14) return null; if (afina.grande) return afina.grande === 'nada' ? null : mat(afina.grande, afina.forca || 0.8, 0.5); const longe = q.l > 0.62 ? 0.5 : 1;
      if (afina.semAgua && q.h > 170 && q.h < 200 && q.l < 0.6 && alto > 0.5) return mat('relva', 0.95, 0.5);
      if (verde) return mat(reto ? 'relva' : afina.montes || 'folhas', (reto ? 0.95 : 0.7) * longe, reto ? 0.5 : 0.32);
      if (claro) return alto > 0.45 ? mat('neve', 0.8, 0.5) : null;
      if (q.s < 0.16) return q.l < 0.42 && reto ? mat('terra', 0.42, 0.34) : mat(reto ? 'liso' : 'rocha', reto ? 0.9 : 0.8 * longe, 0.5);
      if (afina.seco && q.h > 170 && q.h < 250) return mat('liso', 0.8, 0.5); if (afina.madeira && q.h > 12 && q.h < 46 && q.l < 0.6) return mat('madeira', 0.8, 0.5);
      if (q.h > 170 && q.h < 250) return alto > 0.5 ? mat(reto || q.s > 0.45 ? 'agua' : 'rocha', 0.7, 0.55) : reto ? null : mat('rocha', 0.55 * longe, 0.5);
      if (q.h > 14 && q.h < 64) return q.l > 0.58 ? mat('areia', 0.75, 0.5) : mat('terra', 0.9, 0.5); return mat('rocha', 0.4, 0.5);
    }
    if (claro) return null; if (Math.min(w, h) < 20) return mat('liso', 0.7, 0.36);
    if (verde && R.folhagem && !reto && q.h < (afina.folhaMax || 172)) return mat('folhas', 0.85, 0.36); if (q.h > 12 && q.h < 46 && q.s > 0.15 && q.s < 0.75 && q.l < 0.5 && Math.max(w / h, h / w) > 1.7 && !bola) return mat('casca', 0.7, 0.36);
    if (q.s < 0.14 && q.l < 0.75 && !reto && Math.min(w, h) > 24) return mat('rocha', 0.55, 0.36); return mat(Math.min(w, h) > 70 ? 'grao' : 'liso', 0.8, 0.36);
  };
  // a beira de cima de um relvado: fios de relva
  const franjas = G.cofre({});
  R.franja = function (c, x, y, w, estilo, ox, dpr, alfa) {
    const cor = typeof estilo === 'string' ? estilo : (estilo.cores || [])[0] || estilo.cor, p = hsl(cor).p; let v = franjas[cor]; if (!v) { v = franjas[cor] = tela(512, 40); const b = v.getContext('2d'), r = acaso(39); b.lineCap = 'round'; for (let i = 0; i < 620; i++) { const X = r() * 512, l = 8 + r() * r() * 26, d = (r() - 0.5) * 13, k = 0.6 + r() * 0.62; b.strokeStyle = 'rgb(' + p.map(function (z) { return Math.round(Math.min(255, z * k)); }) + ')'; b.lineWidth = 1.1 + r() * 1.3; [-512, 0, 512].forEach(function (o) { b.beginPath(); b.moveTo(X + o, 41); b.quadraticCurveTo(X + o + d * 0.2, 40 - l * 0.6, X + o + d, 40 - l); b.stroke(); }); } }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alfa; const lw = 256 * dpr, lh = 20 * dpr, i0 = Math.floor((Math.max(0, x) - ox) / lw); for (let X = ox + i0 * lw; X < Math.min(x + w, c.canvas.width); X += lw) c.drawImage(v, X, y - lh + 3 * dpr, lw + 1, lh); c.restore();
  };
  // ervas, flores e pedrinhas espalhadas no chão: poucos moldes, muitas cópias, sempre no mesmo sítio do mundo
  const moldes = G.cofre({});
  function sorte(i, j) { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }
  function molde(cor) {
    if (moldes[cor]) return moldes[cor]; const p = hsl(cor).p, r = acaso(77), v = function (k, m) { return 'rgb(' + p.map(function (z, i) { return Math.round(Math.max(0, Math.min(255, z * k + (m || 0) * [1, 1, 0.3][i]))); }) + ')'; };
    return (moldes[cor] = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) {
      const q = tela(96, 80), b = q.getContext('2d'); b.lineCap = 'round'; const P = CanvasRenderingContext2D.prototype; b.fillStyle = 'rgba(8,14,10,.22)'; b.beginPath(); b.ellipse(48, 74, n > 5 ? 15 : 24, 4.5, 0, 0, TAU); P.fill.call(b);
      if (n > 5) { [[44, 68, 13, 8], [58, 71, 7, 5]].forEach(function (e, i) { if (i && n === 7) return; const g = b.createRadialGradient(e[0] - 4, e[1] - 5, 1, e[0], e[1], e[2] * 1.2); g.addColorStop(0, '#d6d3cb'); g.addColorStop(0.5, '#98948b'); g.addColorStop(1, '#4e4b47'); b.fillStyle = g; b.beginPath(); b.ellipse(e[0], e[1], e[2], e[3], 0, 0, TAU); b.fill(); }); return q; }
      const m = n < 3 ? 26 : 13; for (let i = 0; i < m; i++) { const x = 48 + (r() - 0.5) * 30, l = 20 + r() * (n === 1 ? 46 : 30), d = (r() - 0.5) * 34; b.strokeStyle = v(0.55 + i / m * 0.75, i / m * 26); b.lineWidth = 1.6 + r() * 1.8; b.beginPath(); b.moveTo(x, 75); b.quadraticCurveTo(x + d * 0.2, 75 - l * 0.65, x + d, 75 - l); b.stroke(); }
      if (n > 2) for (let i = 0; i < 3; i++) { const x = 32 + i * 15 + r() * 6, y = 36 + r() * 16, c1 = ['#ffffff', '#ffd84a', '#e9a6d8'][n - 3]; b.strokeStyle = v(0.7); b.lineWidth = 1.8; b.beginPath(); b.moveTo(48, 75); b.quadraticCurveTo(x, 64, x, y); b.stroke(); b.fillStyle = c1; for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; b.beginPath(); b.ellipse(x + Math.cos(a) * 4, y + Math.sin(a) * 3, 3, 2.2, a, 0, TAU); b.fill(); } b.fillStyle = '#d98f1e'; b.beginPath(); b.arc(x, y, 2.2, 0, TAU); b.fill(); }
      return q;
    }));
  }
  R.tufos = function (c, x, y, w, h, estilo, ox, dpr, alfa) {
    const cor = typeof estilo === 'string' ? estilo : (estilo.cores || [])[0] || estilo.cor, m = molde(cor), passo = 58 * dpr, X0 = Math.max(0, x), X1 = Math.min(c.canvas.width, x + w); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = 0, dy = 20; j < 6; j++, dy += 17 + j * 7) { const yy = y + dy * dpr; if (dy * dpr > h || yy > c.canvas.height + 20 * dpr) break; const e = (0.3 + j * 0.075) * dpr; for (let i = Math.floor((X0 - ox) / passo) - 1; i <= (X1 - ox) / passo + 1; i++) { const a = sorte(i, j); if (a > 0.5) continue; const n = a < 0.27 ? Math.floor(a * 11) : a < 0.4 ? 3 + Math.floor((a - 0.27) * 23) : a < 0.44 ? 6 + (i & 1) : 1, X = ox + (i + sorte(j, i)) * passo, s = e * (0.8 + sorte(i + 9, j) * 0.45); c.globalAlpha = alfa * 0.94; c.drawImage(m[Math.min(7, n)], X - 48 * s, yy - 75 * s, 96 * s, 80 * s); } }
    c.restore();
  };

  // uma bola verde de uma árvore passa a ser uma copa com folhas e beira irregular
  const copas = G.cofre({});
  R.copa = function (c, x0, y0, x1, y1, dpr) {
    const e = c.fillStyle, cor = typeof e === 'string' ? (e.charCodeAt(0) === 35 ? e : null) : e.cor, w = x1 - x0, h = y1 - y0; if (!cor || Math.min(w, h) < 15 * dpr || w > (afina.copaMax || 400) * dpr || c.globalCompositeOperation !== 'source-over') return false; const q = hsl(cor); if (q.h < 66 || q.h > (afina.folhaMax || 176) || q.s < 0.14 || q.l > 0.72) return false;
    const M = c.getTransform(), esc = Math.hypot(M.a, M.b), vr = Math.abs(esc / dpr - 1) < 0.002 ? 0 : Math.round(w / esc * 7) % 4, id = cor + vr;      // o tamanho em medidas do jogo não muda: a mesma copa é sempre igual
    let v = copas[id]; if (!v) {
      v = copas[id] = tela(200, 200); const b = v.getContext('2d'), r = acaso(Math.round(q.h * 7 + q.l * 900) + 3 + vr * 611), p = q.p, k0 = function (k) { return 'rgb(' + p.map(function (z, i) { return Math.round(Math.max(0, Math.min(255, z * k + (k > 1 ? (k - 1) * [46, 52, 10][i] : 0)))); }) + ')'; }; b.fillStyle = k0(0.5); b.beginPath(); b.arc(100, 100, 74, 0, TAU); b.fill();
      for (let i = 0; i < 1500; i++) { const a = r() * TAU, d = Math.pow(r(), 0.55) * 92, X = 100 + Math.cos(a) * d, Y = 100 + Math.sin(a) * d, luz = 0.5 + i / 1500 * 0.4 + (-Math.cos(a) * 0.25 - Math.sin(a) * 0.85) * d / 92 * 0.42; b.save(); b.translate(X, Y); b.rotate(r() * TAU); b.fillStyle = k0(luz + (r() - 0.5) * 0.24); b.beginPath(); b.ellipse(0, 0, 7.4, 3.6, 0, 0, TAU); b.fill(); b.restore(); }
    }
    const t = c.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(v, x0 - w * 0.05, y0 - h * 0.05, w * 1.1, h * 1.1); c.setTransform(t); return true;
  };
  // por cima do céu do jogo: nuvens altas e a claridade do horizonte de dia; de noite, estrelas ao longe (amarelinhas)
  R.ceu = function (c, W, H, base, dpr) {
    const e = c.fillStyle, cs = typeof e === 'string' ? [e] : e.cores || [], q = cs.length ? hsl(cs[0]) : null; if (!q || !cs.every(function (z) { return z.charCodeAt(0) === 35 || z.slice(0, 4) === 'rgb('; })) return true; const f = hsl(cs[cs.length - 1]); if (q.h > 66 && q.h < 172 && q.s > 0.16 && q.l > 0.2 || q.h < 46 && q.h > 14 && q.l < 0.45 && q.l > 0.2) return false;      // visto de cima: é chão
    const t = performance.now() / 1000, alfa = c.globalAlpha; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (q.l > 0.3 && Math.max(q.s, f.s) > 0.15 && !afina.semNuvens) { const n = R.textura('nuvens'), l = Math.max(W, H * 1.4), o = ((t * 3 * dpr + R.camX * 0.04 * dpr) % l + l) % l; c.globalAlpha = alfa * 0.62; for (let x = -o; x < W; x += l) c.drawImage(n, 0.5, 0, 511, 512, x, -base * 0.06, l + 1, base * 0.8); const g = c.createLinearGradient(0, base * 0.45, 0, base); g.addColorStop(0, 'rgba(255,250,238,0)'); g.addColorStop(1, 'rgba(255,250,238,.34)'); c.globalAlpha = alfa; c.fillStyle = g; CanvasRenderingContext2D.prototype.fillRect.call(c, 0, base * 0.45, W, base * 0.55); }
    else if (q.l < 0.22 && !afina.semEstrelas) { if (!R.luz) R.luz = { x: 1, cor: '180,196,255', forca: 0.7, noite: 0.34, sombra: 0.36 }; c.globalAlpha = 0.2; c.globalCompositeOperation = 'lighter'; const l = Math.max(W, H * 1.6); c.drawImage(R.textura('nuvens'), -W * 0.1, -base * 0.2, l * 1.2, base * 1.3); c.fillStyle = 'rgb(255,226,120)'; for (let i = 0; i < 110; i++) { const a = Math.abs(Math.sin(i * 91.7) * 4373) % 1, b = Math.abs(Math.sin(i * 47.3) * 9127) % 1, z = (i % 7 ? 0.8 : 1.4) * dpr; c.globalAlpha = (0.25 + 0.4 * Math.abs(Math.sin(t * (0.5 + a) + i))) * (1 - b * 0.6); CanvasRenderingContext2D.prototype.fillRect.call(c, a * W, b * base * 0.85, z, z); } }
    c.restore(); return true;
  };

  R.novoQuadro = function () { R.quadros++; usadas = 0; R.focos.length = 0; R.sol = null; R.acesos.length = 0; R.espelhou = false; };

  /* ---------------- água que reflete ---------------- */
  const vidro = tela(8, 8), cv = vidro.getContext('2d');
  // (px, py, w, h) em pontos do ecrã: a água. Vira ao contrário o que já está pintado por cima dela
  R.espelha = function (c, px, py, w, h, forca) {
    const q = c.canvas, dpr = q.width / Math.max(1, G.W); if (R.nivel < 2 || c !== q.getContext('2d') || q !== R.tela0) return; const X = Math.max(0, px), l = Math.min(q.width, px + w) - X, alt = Math.min(h, q.height - py, q.height * 0.5); if (l < 40 * dpr || alt < 16 * dpr || py < 50 * dpr) return;
    const sw = Math.ceil(l / 2), sh = Math.ceil(alt / 2), src = Math.min(py, alt * 1.35), t = performance.now() / 1000; if (vidro.width < sw || vidro.height < sh) { vidro.width = Math.max(vidro.width, sw); vidro.height = Math.max(vidro.height, sh); }
    cv.setTransform(1, 0, 0, -1, 0, sh); cv.globalCompositeOperation = 'copy'; cv.drawImage(q, X, py - src, l, src, 0, 0, sw, sh); cv.setTransform(1, 0, 0, 1, 0, 0); cv.globalCompositeOperation = 'destination-in'; const g = cv.createLinearGradient(0, 0, 0, sh); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(0.5, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cv.fillStyle = g; cv.fillRect(0, 0, sw, sh);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = forca || 0.5; c.globalCompositeOperation = 'source-over'; const n = Math.min(44, Math.ceil(sh / 3)); for (let i = 0; i < n; i++) { const u = i / n, y0 = Math.floor(u * sh), y1 = Math.floor((i + 1) / n * sh), dx = (Math.sin(t * 2.1 + i * 0.9) + Math.sin(t * 1.3 - i * 0.37)) * (0.8 + u * 5) * dpr; if (y1 > y0) c.drawImage(vidro, 0, y0, sw, y1 - y0, X + dx, py + y0 * 2, l, (y1 - y0) * 2); }
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; const p = R.macio('rgb(255,250,225)'); for (let i = 0; i < 16; i++) { const a = sorte(i, 5), v = Math.sin(t * (1.2 + a) + i * 2.3); if (v < 0.35) continue; const s = (5 + a * 13) * v * dpr; c.drawImage(p, X + ((sorte(i, 9) + t * 0.006) % 1) * l - s, py + (0.05 + sorte(i, 3) * 0.7) * alt, s * 2, 2.6 * dpr); } c.restore();
  };
  // em medidas do jogo, depois de desenhar as personagens
  R.espelho = function (c, y, x0, x1, fundo, forca) { if (!R.real || R.painel) return; const M = c.getTransform(); R.espelha(c, M.a * x0 + M.e, M.d * y + M.f, (x1 - x0) * M.a, (fundo - y) * M.d, forca); };

  /* ---------------- o que tem luz própria ---------------- */
  R.acesos = [];
  R.acende = function (X0, Y0, X1, Y1, cor, f) { if (R.acesos.length > 48 || X1 < 0 || Y1 < 0) return; const q = hsl(cor); if (q.l < 0.34) return; const p = q.p.map(function (v) { return Math.min(255, Math.round(v / 32) * 32); }); R.acesos.push([(X0 + X1) / 2, (Y0 + Y1) / 2, X1 - X0, Y1 - Y0, 'rgb(' + p + ')', f || 1]); };
  R.brilha = function (c, x, y, r, cor, f) { if (!R.real || R.painel || c.canvas !== R.tela0) return; const M = c.getTransform(), X = M.a * x + M.c * y + M.e, Y = M.b * x + M.d * y + M.f, s = Math.hypot(M.a, M.b) * r; R.acende(X - s, Y - s, X + s, Y + s, cor, f); };
  function cresce(q, w, h) { if (q.width < w || q.height < h) { q.width = Math.max(q.width, Math.ceil(w / 64) * 64); q.height = Math.max(q.height, Math.ceil(h / 64) * 64); return true; } return false; }
  // caixa: { x, y (os pés), l, r, t, b } em medidas do jogo. o: { chao: y do chão onde cai a sombra, sombra: false, beira: 0..1 }
  R.actor = function (c, q, fn, o) {
    o = Object.assign({}, o); o.mundo = c.getTransform(); if (o.chao != null) o.chao -= q.y; c.save(); c.translate(q.x, q.y); R.vivo(c, q, function (a) { a.translate(-q.x, -q.y); fn(a); }, o); c.restore();
  };
  // o mesmo, mas com os pés em (0, 0) da posição em que a tela está (pode estar virada, rodada ou encolhida)
  R.vivo = function (c, q, fn, o) {
    o = o || {}; const M = c.getTransform(), s = Math.hypot(M.a, M.b) || 1, L = R.luz || { x: 1, cor: '255,244,220', forca: 0.6, noite: 0, sombra: 0.42 }, xs = [], ys = []; [[-q.l, -q.t], [q.r, -q.t], [-q.l, q.b], [q.r, q.b]].forEach(function (p) { xs.push(M.a * p[0] + M.c * p[1] + M.e); ys.push(M.b * p[0] + M.d * p[1] + M.f); });
    const X = Math.floor(Math.min.apply(null, xs)), Y = Math.floor(Math.min.apply(null, ys)), w = Math.ceil(Math.max.apply(null, xs) - X), h = Math.ceil(Math.max.apply(null, ys) - Y);
    if (X > c.canvas.width + 80 || X + w < -80 || Y > c.canvas.height || Y + h < 0 || w < 2 || h < 2) return;
    if (R.nivel < 1 || w > 1600 || h > 1600) { fn(c); return; }
    if (!folhas[usadas]) { const f = tela(64, 64); folhas[usadas] = { q: f, c: f.getContext('2d') }; } const F = folhas[usadas++], a = F.c; cresce(F.q, w, h);
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, F.q.width, F.q.height); a.save(); a.setTransform(M.a, M.b, M.c, M.d, M.e - X, M.f - Y); R.dentro++; try { R.em(a, fn); } finally { R.dentro--; } a.restore();
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-atop';
    // a luz do sítio: mais escuro para baixo e do lado contrário ao da luz
    let g = a.createLinearGradient(L.x > 0 ? w : 0, 0, L.x > 0 ? w * 0.25 : w * 0.75, h); g.addColorStop(0, 'rgba(' + L.cor + ',' + 0.16 * L.forca + ')'); g.addColorStop(0.4, 'rgba(10,14,40,' + 0.34 * L.noite + ')'); g.addColorStop(1, 'rgba(8,10,34,' + (0.13 + 0.4 * L.noite) + ')'); a.fillStyle = g; CanvasRenderingContext2D.prototype.fillRect.call(a, 0, 0, w, h);
    if (o.mundo) for (const f of R.focos) { const m = o.mundo, z = Math.abs(m.a), fx = m.a * f.x + m.c * f.y + m.e - X, fy = m.b * f.x + m.d * f.y + m.f - Y, r = f.r * z; if (fx + r < 0 || fx - r > w || fy + r < 0 || fy - r > h) continue; a.globalAlpha = Math.min(0.75, f.f); a.drawImage(R.macio('rgb(' + f.cor + ')'), fx - r, fy - r, r * 2, r * 2); } a.globalAlpha = 1;
    if (R.nivel > 1 && o.beira !== 0) {      // a beira iluminada em contraluz
      const d = Math.max(1, 1.5 * s); cresce(beira, w, h); cb.setTransform(1, 0, 0, 1, 0, 0); cb.globalCompositeOperation = 'source-over'; cb.clearRect(0, 0, w + 2, h + 2); cb.drawImage(F.q, 0, 0, w, h, 0, 0, w, h); cb.globalCompositeOperation = 'source-in'; cb.fillStyle = 'rgb(' + L.cor + ')'; cb.fillRect(0, 0, w, h); cb.globalCompositeOperation = 'destination-out'; cb.drawImage(F.q, 0, 0, w, h, -d * L.x, d * 0.9, w, h);
      a.globalAlpha = (o.beira || 0.62) * L.forca; a.drawImage(beira, 0, 0, w, h, 0, 0, w, h); a.globalAlpha = 1;
    }
    const alfa = c.globalAlpha; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (o.sombra !== false) {      // a silhueta deitada no chão: nítida ao pé dos pés, a desfazer-se ao longe
      const alto = Math.max(0, o.chao || 0), gy = M.f + (o.chao || 0) * s, f = alfa * L.sombra * Math.max(0.12, 1 - alto / 420), ph = Math.min(h, M.f - Y);
      if (o.deita !== false && ph > 4 && (o.chao || 0) > -2) {
        const k = 0.25, sw = Math.max(2, Math.ceil(w * k)), sh = Math.max(2, Math.ceil(ph * k));
        cresce(silh, sw, sh); cs.setTransform(1, 0, 0, 1, 0, 0); cs.globalCompositeOperation = 'source-over'; cs.clearRect(0, 0, silh.width, silh.height); cs.drawImage(F.q, 0, 0, w, ph, 0, 0, sw, sh); cs.globalCompositeOperation = 'source-in'; g = cs.createLinearGradient(0, 0, 0, sh); g.addColorStop(0, 'rgba(6,8,26,.12)'); g.addColorStop(1, 'rgba(6,8,26,1)'); cs.fillStyle = g; cs.fillRect(0, 0, sw, sh);
        c.save(); c.globalAlpha = f; c.transform(1, 0, L.x * 0.85, -0.3, M.e - L.x * alto * s * 0.35, gy + 3 * s); c.drawImage(silh, 0, 0, sw, sh, X - M.e, -ph, w, ph); c.globalAlpha = f * 0.4; c.drawImage(silh, 0, 0, sw, sh, X - M.e - 4 * s, -ph * 1.04, w + 8 * s, ph * 1.04); c.restore();
      }
      if (o.pes !== 0) { const lw = (o.pes || (q.l + q.r) * 0.3) * (1 + alto / 300) * s; c.globalAlpha = f * 0.95; c.drawImage(R.macio('rgb(5,6,18)'), M.e - lw, gy - 7 * s, lw * 2, 16 * s); }
    }
    c.globalAlpha = alfa; c.drawImage(F.q, 0, 0, w, h, X, Y, w, h); c.restore();
  };
  R.dentro = 0;
  // embrulha quem já se desenha com os pés em (0, 0): fn(c, ...). caixa(args) dá { l, r, t, b, sombra, chao (altura acima do chão) } ou null
  R.anima = function (fn, caixa) {
    return function (c) { const A = arguments; if (!R.real || R.painel || R.dentro || R.nivel < 1 || c.canvas !== R.tela0) return fn.apply(this, A); const q = caixa.apply(null, A), M = c.getTransform(); if (!q || (q.t + q.b) * Math.hypot(M.a, M.b) < 46) return fn.apply(this, A); const eu = this; let r, foi = false; R.vivo(c, q, function (a) { A[0] = a; foi = true; r = fn.apply(eu, A); }, { pes: 0, chao: q.chao || 0, deita: q.sombra !== false && Math.abs(M.b) < 0.12 * Math.abs(M.a) }); if (!foi) { A[0] = c; r = fn.apply(eu, A); } return r; };
  };

  /* ---------------- a câmara: brilho, contraste e grão ---------------- */
  const p4 = tela(8, 8), p5 = tela(8, 8), c5 = p5.getContext('2d'), p16 = tela(8, 8), c4 = p4.getContext('2d'), c16 = p16.getContext('2d');
  // raios de sol: a claridade à volta do sol estica-se para fora; o que está à frente tapa-a
  const rA = tela(8, 8), rB = tela(8, 8), cA = rA.getContext('2d'), cB = rB.getContext('2d');
  function raiosSol(c, W, H, novo, forca) {
    const s = R.sol, w = Math.ceil(W / 8), h = Math.ceil(H / 8); if (!s) return; if (rA.width !== w || rA.height !== h) { novo = true; rA.width = rB.width = w; rA.height = rB.height = h; } const X = s.x / 8, Y = s.y / 8;
    if (novo) {
      cA.setTransform(1, 0, 0, 1, 0, 0); cA.globalAlpha = 1; cA.globalCompositeOperation = 'copy'; cA.drawImage(p4, 0, 0, w, h); cA.globalCompositeOperation = 'saturation'; cA.fillStyle = '#808080'; cA.fillRect(0, 0, w, h); cA.globalCompositeOperation = 'color-burn'; cA.fillStyle = '#5c5c5c'; cA.fillRect(0, 0, w, h);      // só fica o que é mesmo claro: o sol e a volta dele, não o céu todo
      cA.globalCompositeOperation = 'multiply'; cA.fillStyle = s.cor || '#ffdc9a'; cA.fillRect(0, 0, w, h);
      cA.globalCompositeOperation = 'destination-in'; const g = cA.createRadialGradient(X, Y, 0, X, Y, Math.max(w, h) * 0.34); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.3, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cA.fillStyle = g; cA.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { const k = 1 + 0.1 * (1 << i); cB.setTransform(1, 0, 0, 1, 0, 0); cB.globalAlpha = 0.52; cB.globalCompositeOperation = 'copy'; cB.drawImage(rA, 0, 0); cB.globalCompositeOperation = 'lighter'; cB.setTransform(k, 0, 0, k, X - X * k, Y - Y * k); cB.drawImage(rA, 0, 0); cA.setTransform(1, 0, 0, 1, 0, 0); cA.globalCompositeOperation = 'copy'; cA.drawImage(rB, 0, 0); }
    }
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, 0.42 * forca * (s.f || 1)); c.drawImage(rA, 0, 0, W, H);
  }
  R.camara = function (c, forca) {
    if (R.nivel < 1) return; const W = c.canvas.width, H = c.canvas.height, w = Math.ceil(W / 6), h = Math.ceil(H / 6), w2 = Math.ceil(W / 20), h2 = Math.ceil(H / 20);
    let novo = R.quadros % 2 === 0; if (p4.width !== w || p4.height !== h) { novo = true; p4.width = p5.width = w; p4.height = p5.height = h; p16.width = w2; p16.height = h2; } c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (R.nivel > 1) {
      if (novo) { c5.globalCompositeOperation = 'copy'; c5.drawImage(c.canvas, 0, 0, w, h); }
      c.globalAlpha = 0.3 * forca; c.globalCompositeOperation = 'soft-light'; c.drawImage(p5, 0, 0, W, H);
      if (novo) { c4.globalCompositeOperation = 'copy'; c4.drawImage(p5, 0, 0); c4.globalCompositeOperation = 'multiply'; c4.drawImage(p5, 0, 0); c4.drawImage(p5, 0, 0); c4.drawImage(p5, 0, 0);       // só fica o que é mesmo claro
        c16.globalCompositeOperation = 'copy'; c16.drawImage(p4, 0, 0, w2, h2); }
      const nt = 1 + (R.luz ? R.luz.noite * 1.6 : 0); raiosSol(c, W, H, novo, forca); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.14 * forca * nt; c.drawImage(p16, 0, 0, W, H); c.globalAlpha = 0.06 * forca * nt; c.drawImage(p4, 0, 0, W, H);
      for (const a of R.acesos) { const l = Math.min(a[2], W * 0.5) * 0.9 + 26 * W / G.W, k = Math.min(a[3], H * 0.5) * 0.9 + 26 * W / G.W; c.globalAlpha = Math.min(0.8, 0.3 * a[5] * nt); c.drawImage(R.macio(a[4]), a[0] - l, a[1] - k, l * 2, k * 2); }
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.2; c.translate(-Math.random() * 256, -Math.random() * 256); c.fillStyle = R.padrao(c, 'filme'); c.fillRect(0, 0, W + 256, H + 256); c.restore();
  };
})();
