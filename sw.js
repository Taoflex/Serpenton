// Serpentón 2.14: permite abrir la planilla sin internet. Con internet trae siempre la última versión.
const CACHE = 'serpenton-2.14';
const ARCHIVOS = ['./', 'manifest.json', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith('serpenton-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const clave = e.request.mode === 'navigate' ? './' : e.request;
  const red = fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
    return r;
  });
  const guardado = () => caches.match(clave, { ignoreSearch: true });
  // Con conexión muy lenta, a los 4 segundos abre la copia guardada.
  const espera = new Promise(listo => setTimeout(() => guardado().then(g => { if (g) listo(g); }), 4000));
  e.respondWith(Promise.race([red, espera]).catch(() => guardado().then(g => g || Response.error())));
  e.waitUntil(red.catch(() => {}));
});
