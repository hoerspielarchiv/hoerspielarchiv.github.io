/* sw.js — Service Worker für das Hörspielarchiv */
const CACHE_VERSION = 'archiv-shell-v25';
const OFFLINE_AUDIO_CACHE = 'archiv-offline-audio-v1';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './shows.json',
  './assets/css/spotify-app.css',
  './assets/js/spotify-home.js',
  './assets/js/exporter.js',
  './assets/js/offline.js',
  './assets/js/pwa.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './ddf/index.html',
  './ddf/cover.png',
  './ddf/metadata.md',
  './ddf/data/episodes.json',
  './ddf/data/dr3i_episodes.json',
  './ddf/data/youtube.json',
  './hp/index.html',
  './hp/cover.jpg',
  './hp/metadata.md',
  './hp/data/books.json',
  './hp/covers/1.jpg',
  './hp/covers/2.jpg',
  './hp/covers/3.jpg',
  './hp/covers/4.jpg',
  './hp/covers/5.jpg',
  './hp/covers/6.jpg',
  './hp/covers/7.jpg',
  './alf/index.html',
  './alf/cover.jpg',
  './alf/metadata.md',
  './alf/data/tracks.json',
  './greg/index.html',
  './greg/cover.jpg',
  './greg/metadata.md',
  './greg/data/books.json',
  './greg/covers/1.jpg',
  './greg/covers/2.jpg',
  './greg/covers/3.jpg',
  './greg/covers/4.jpg',
  './greg/covers/5.jpg',
  './greg/covers/6.jpg',
  './greg/covers/7.jpg',
  './greg/covers/8.jpg',
  './greg/covers/9.jpg',
  './greg/covers/10.jpg',
  './greg/covers/11.jpg',
  './greg/covers/12.jpg',
  './greg/covers/13.jpg',
  './greg/covers/14.jpg',
  './greg/covers/15.jpg',
  './greg/covers/16.jpg',
  './greg/covers/17.jpg',
  './greg/covers/18.jpg',
  './greg/covers/19.jpg',
  './greg/covers/20.jpg',
  './greg/covers/21.jpg',
  './kanguru/index.html',
  './kanguru/cover.jpg',
  './kanguru/metadata.md',
  './kanguru/data/tracks.json',
  './kanguru/covers/1.jpg',
  './kanguru/covers/2.jpg',
  './kanguru/covers/3.jpg',
  './kanguru/covers/4.jpg',
  './tkkg/index.html',
  './tkkg/cover.jpg',
  './tkkg/metadata.md',
  './tkkg/data/books.json',
  './tkkg/covers/1.jpg',
  './tkkg/covers/2.jpg',
  './tkkg/covers/3.jpg',
  './tkkg/covers/4.jpg',
  './tkkg/covers/5.jpg',
  './tkkg/covers/6.jpg',
  './tkkg/covers/7.jpg',
  './tkkg/covers/8.jpg',
  './tkkg/covers/9.jpg',
  './tkkg/covers/10.jpg',
  './tkkg/covers/11.jpg',
  './tkkg/covers/12.jpg',
  './alster/index.html',
  './alster/cover.png',
  './alster/metadata.md',
  './alster/data/tracks.json',
  './alster/covers/1.webp',
  './alster/covers/2.webp',
  './alster/covers/3.webp',
  './alster/covers/4.webp',
  './alster/covers/5.webp',
  './alster/covers/6.webp',
  './alster/covers/7.webp',
  './alster/covers/8.webp',
  './alster/covers/9.webp',
  './alster/covers/10.webp',
  './alster/covers/11.webp',
  './alster/covers/12.webp',
  './alster/covers/13.webp'
];

const AUDIO_EXT_RE = /\.(mp3|m4a|m4b|aac|ogg|opus|flac|wav|mp4|webm)(\?.*)?$/i;
const STREAM_HOST_RE = /(^|\.)archive\.org$|(^|\.)castbox\.fm$|(^|\.)alster-detektive\.de$/i;

function shouldBypassCache(request, url) {
  if (request.method !== 'GET') return true;
  if (request.headers.has('range')) return true;
  if (request.destination === 'audio' || request.destination === 'video') return true;
  if (AUDIO_EXT_RE.test(url.pathname)) return true;
  if (STREAM_HOST_RE.test(url.hostname)) return true;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await Promise.allSettled(
        APP_SHELL_ASSETS.map((asset) =>
          cache.add(new Request(asset, { cache: 'reload' })).catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION && key !== OFFLINE_AUDIO_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const response = await fetch(request);
    if (response && response.ok && response.status === 200) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request, { ignoreSearch: false });

  const fetchPromise = fetch(request)
    .then((response) => {
      if (response && response.ok && response.status === 200) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }
  const netResponse = await fetchPromise;
  if (netResponse) return netResponse;
  return Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }

  // Serve explicitly downloaded offline audiobooks even when completely offline;
  // otherwise let audio streams, range requests, and Archive.org bypass the SW cache.
  if (shouldBypassCache(request, url)) {
    if (request.method === 'GET' && !request.headers.has('range') && (request.destination === 'audio' || AUDIO_EXT_RE.test(url.pathname))) {
      event.respondWith(
        caches.open(OFFLINE_AUDIO_CACHE).then((cache) =>
          cache.match(request.url).then((cached) => cached || fetch(request))
        )
      );
    }
    return;
  }

  // Only cache same-origin app shell & data files
  if (url.origin !== self.location.origin) {
    return;
  }

  const isDocumentOrJson =
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.json') ||
    url.pathname.endsWith('.md');

  if (isDocumentOrJson) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
