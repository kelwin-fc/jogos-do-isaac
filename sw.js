/* Service worker: o jogo instala-se no telemóvel e abre sem internet.

   - Ficheiros do jogo: primeiro a rede (assim um jogo novo ou uma correção aparece
     logo à primeira), e a cópia guardada só quando não há internet ou a rede demora
     mais de 4 s.
   - Imagens dos Pokémon (PokeAPI): guardam-se à medida que aparecem, para os
     Pokémon que já saíram também se verem sem internet.
   Ao acrescentar um ficheiro .js novo ao jogo, juntá-lo à lista JOGO. */
const CACHE = 'jogos-isaac-v136';
const IMAGENS = 'jogos-isaac-pokemon-v1';
const JOGO = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'js/real.js', 'js/realista.js', 'js/realcidade.js', 'js/realcena.js',
  'js/humano.js',
  'js/kit.js',
  'js/aviaocomando.js',
  'js/megatroca.js',
  'js/quatroemfila.js',
  'js/superteias.js',
  'js/falcao.js',
  'js/lagarto.js',
  'js/ginastica.js',
  'js/quatromaos.js',
  'js/mundo.js',
  'js/ash.js',
  'js/audio.js',
  'js/robos.js',
  'js/starwars.js',
  'js/rei.js',
  'js/robocarro.js',
  'js/mar.js',
  'js/casamarvel.js',
  'js/chita.js',
  'js/lobinhos.js',
  'js/pokebola.js',
  'js/corridamarvel.js',
  'js/cacadores.js',
  'js/drone.js',
  'js/ninjavermelho.js',
  'js/venom.js',
  'js/leopardos.js',
  'js/aranha.js',
  'js/formula1.js',
  'js/motas.js',
  'js/navefoguetoes.js',
  'js/laika.js',
  'js/morcegonegro.js',
  'js/navebranca.js',
  'js/policias.js',
  'js/comando.js',
  'js/robogigante.js',
  'js/robobola.js',
  'js/carrosvoadores.js',
  'js/aranhaverde.js',
  'js/zumbido.js',
  'js/pipocas.js',
  'js/luaencolhida.js',
  'js/cacaouro.js', 'js/salvacidade.js', 'js/pocoes.js',
  'js/trabalho.js',
  'js/rampa.js',
  'js/comboio.js',
  'js/pistolas.js',
  'js/casaarvore.js',
  'js/carropraia.js',
  'js/gl3d.js',
  'js/carro3d.js',
  'js/carrobranco.js', 'js/policia3d.js', 'js/aviao3d.js', 'js/mauzoesdoar.js', 'js/carrinhos3d.js', 'js/carrinhos.js', 'js/bolas.js', 'js/pizzadino.js', 'js/ninjapistolas.js', 'js/dinopizza.js', 'js/aventura.js', 'js/dragaopistas.js', 'js/mestretornado.js', 'js/parquevivo.js', 'js/cobrasbebes.js', 'js/piranhas.js', 'js/pizzadinheiro.js', 'js/corridabolas.js', 'js/pistolafoguetoes.js', 'js/disparacarro.js', 'js/espadagigante.js', 'js/fantasminhas.js', 'js/navefininha.js', 'js/turmaredes.js',
  'js/mototerra.js',
  'js/golfinho.js', 'js/basilisco.js', 'js/navelego.js',
  'js/dinos.js',
  'js/dinobebe.js', 'js/carnotauro.js', 'js/trex.js', 'js/velociraptor.js', 'js/repteis.js', 'js/aldeiarepteis.js',
  'js/painatal.js', 'js/trenonatal.js', 'js/natalnicole.js',
  'js/relampago.js', 'js/caezinhos.js', 'js/animais.js', 'js/salvadores.js',
  'js/mercado.js',
  'js/lutadragoes.js',
  'js/viagem.js',
  'js/lutador.js',
  'js/historias.js',
  'js/historias/tutankamon.js',
  'js/historias/ajudas.js',
  'js/historias/laika.js',
  'js/historias/vulcoes.js',
  'js/historias/lagosta.js',
  'js/historias/stanlee.js',
  'js/bulbasaur.js',
  'js/mina.js',
  'js/bowling.js',
  'js/ninjaslego.js',
  'js/dragaorobo.js',
  'js/barbie.js',
  'js/carros.js',
  'js/castle.js',
  'js/cobras.js',
  'js/damas.js',
  'js/dragao.js',
  'js/egito.js',
  'js/escape.js',
  'js/flight.js',
  'js/futebol.js',
  'js/gfx.js',
  'js/input.js',
  'js/jungle.js',
  'js/legos.js',
  'js/ze.js',
  'js/main.js',
  'js/marvel.js',
  'js/mauzoes.js',
  'js/morcegos.js',
  'js/ninja.js',
  'js/parachute.js',
  'js/pista.js',
  'js/pokemon.js',
  'js/viuvas.js',
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(JOGO); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== IMAGENS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      const guardado = function () {
        return c.match(req, { ignoreSearch: true }).then(function (r) { return r || c.match('index.html'); });
      };
      const rede = fetch(req).then(function (r) {
        if (r && r.ok) c.put(req, r.clone());
        return r;
      });
      const lenta = new Promise(function (ok) { setTimeout(ok, 4000); }).then(guardado);
      return Promise.race([rede, lenta]).catch(guardado).then(function (r) { return r || rede; });
    }));
    return;
  }

  if (url.hostname === 'raw.githubusercontent.com' || url.hostname === 'pokeapi.co') {
    e.respondWith(caches.open(IMAGENS).then(function (c) {
      return c.match(req).then(function (guardado) {
        return guardado || fetch(req).then(function (r) {
          if (r && r.ok) c.put(req, r.clone());
          return r;
        });
      });
    }));
  }
});
