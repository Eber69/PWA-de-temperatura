const CACHE_NAME = `temperature-converter-v1`;

// 1. Instalar y precachear los archivos
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    cache.addAll([
      '/',
      '/index.html', // Añadido para mejor offline
      '/manifest.json', // Añadido para mejor offline
      '/icon512.png', // Añadido para mejor offline
      '/converter.js',
      '/converter.css'
    ]);
  })());
  console.log('Service Worker: Instalado y precacheado');
});

// 2. Evento 'activate' (Lógica simple para limpiar cachés antiguas)
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('Service Worker: Borrando caché antigua:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    console.log('Service Worker: Activado');
});

// 3. Estrategia de caché (Cache First, luego Network)
self.addEventListener('fetch', event => {
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Buscar en caché
    const cachedResponse = await cache.match(event.request);
    if (cachedResponse) {
      return cachedResponse;
    } else {
        try {
          // Si no está en caché, ir a la red
          const fetchResponse = await fetch(event.request);
            
          // Guardar en caché si la respuesta es válida y es una petición GET
            if (fetchResponse && fetchResponse.status === 200 && event.request.method === 'GET') {
                cache.put(event.request, fetchResponse.clone());
            }
          return fetchResponse;
        } catch (e) {
          console.error('Service Worker: Fallo de red para:', event.request.url, e);
          // Aquí puedes devolver una respuesta de fallback (ej: página offline)
        }
    }
  })());
});


// 4. Servicio Worker Extra (Listener de mensajes simple)
self.addEventListener('message', event => {
    // Si la página principal envía un mensaje con type 'STATUS_CHECK'
    if (event.data && event.data.type === 'STATUS_CHECK') {
        console.log('SW: Recibí una consulta de estado de la app.');
        // Envía una respuesta al cliente (la página)
        event.source.postMessage({
            type: 'STATUS_RESPONSE',
            message: 'Service Worker: OK. Offline Ready.',
            time: new Date().toLocaleTimeString()
        });
    }
});