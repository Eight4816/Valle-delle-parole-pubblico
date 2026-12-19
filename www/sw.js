/* Service worker della valle — usato soltanto quando la pagina è servita da
   un sito web. Dentro l'applicazione Android gli asset sono già locali e la
   registrazione viene saltata. */
const DEPOSITO = "valle-v8";
const GUSCIO = [
  "./", "./index.html", "./lessico.js", "./manifest.webmanifest", "./fonts/fonts.css",
  "./icone/icona-32.png", "./icone/icona-180.png", "./icone/icona-192.png", "./icone/icona-512.png"
];

self.addEventListener("install", ev => {
  ev.waitUntil(
    caches.open(DEPOSITO)
      .then(c => Promise.allSettled(GUSCIO.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", ev => {
  ev.waitUntil(
    caches.keys()
      .then(chiavi => Promise.all(chiavi.filter(k => k !== DEPOSITO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Cache-first: la valle non ha nulla da chiedere alla rete, e i font locali
   vengono richiesti a pezzi soltanto quando compare un carattere che li usa. */
self.addEventListener("fetch", ev => {
  const r = ev.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  ev.respondWith(
    caches.match(r).then(trovato => trovato || fetch(r).then(risposta => {
      if (risposta && risposta.ok && risposta.type === "basic") {
        const copia = risposta.clone();
        caches.open(DEPOSITO).then(c => c.put(r, copia));
      }
      return risposta;
    }).catch(() => caches.match("./index.html")))
  );
});
