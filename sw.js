// Serves the folders saved in HTML Viewer, and keeps the viewer working offline.
// This file is required: upload it next to acm.html and pilots.html.
const CACHE = 'html-viewer-4';
const SCOPE = self.registration.scope, PROGRAMS = SCOPE + 'p/';
const TYPES = {
  html:'text/html; charset=utf-8', htm:'text/html; charset=utf-8', xhtml:'application/xhtml+xml',
  js:'text/javascript; charset=utf-8', mjs:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8',
  json:'application/json', map:'application/json', webmanifest:'application/manifest+json', xml:'application/xml',
  txt:'text/plain; charset=utf-8', md:'text/plain; charset=utf-8', csv:'text/csv; charset=utf-8',
  wasm:'application/wasm', pdf:'application/pdf', svg:'image/svg+xml', png:'image/png', jpg:'image/jpeg',
  jpeg:'image/jpeg', gif:'image/gif', webp:'image/webp', avif:'image/avif', heic:'image/heic', ico:'image/x-icon',
  bmp:'image/bmp', mp3:'audio/mpeg', m4a:'audio/mp4', wav:'audio/wav', ogg:'audio/ogg', mp4:'video/mp4',
  m4v:'video/mp4', mov:'video/quicktime', webm:'video/webm', woff:'font/woff', woff2:'font/woff2', ttf:'font/ttf', otf:'font/otf'
};
function db() {
  return new Promise((ok, no) => {
    const r = indexedDB.open('html-viewer-library', 2);
    r.onupgradeneeded = () => {
      for (const s of ['pages', 'files'])
        if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: s === 'pages' ? 'id' : 'key' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
const ask = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
async function find(id, path) {
  const d = await db();
  try {
    const s = d.transaction('files').objectStore('files');
    if (!path || path.endsWith('/')) path += 'index.html';
    let hit = await ask(s.get(id + '/' + path));
    if (!hit) { // Windows ignores upper/lower case in names, so allow for that
      const keys = await ask(s.getAllKeys(IDBKeyRange.bound(id + '/', id + '/\uffff')));
      const want = (id + '/' + path).toLowerCase(), k = keys.find(x => x.toLowerCase() === want);
      if (k) hit = await ask(s.get(k));
    }
    return hit;
  } finally { d.close(); }
}
function split(url) {
  const rest = url.split(/[?#]/)[0].slice(PROGRAMS.length), i = rest.indexOf('/');
  return i < 0 ? [rest, ''] : [rest.slice(0, i), rest.slice(i + 1)];
}
const plain = p => { try { p = decodeURIComponent(p); } catch (e) {} return p.normalize('NFC'); };
function reply(f, req) {
  const ext = f.key.split('.').pop().toLowerCase(), size = f.data.byteLength;
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''); // Safari needs this for video and audio
  if (m && (m[1] || m[2])) {
    const a = m[1] ? +m[1] : Math.max(0, size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (a > b) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    headers['Content-Range'] = `bytes ${a}-${b}/${size}`;
    return new Response(f.data.slice(a, b + 1), { status: 206, headers });
  }
  return new Response(f.data, { headers });
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(['acm.html', 'pilots.html', 'crest.png'].map(u =>
    c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('html-viewer-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request, url = req.url, ref = req.referrer || '';
  if (req.method !== 'GET') return;
  if (url.startsWith(PROGRAMS)) {
    const [id, path] = split(url);
    e.respondWith(find(id, plain(path)).then(f => f ? reply(f, req) :
      new Response('Not found in this folder: ' + plain(path), { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })));
    return;
  }
  // "/file.js" inside a saved folder means the top of that folder or program
  if (ref.startsWith(PROGRAMS) && new URL(url).origin === location.origin && !url.startsWith(SCOPE)) {
    const [id, from] = split(ref), want = plain(new URL(url).pathname.slice(1)), first = plain(from).split('/');
    // look at the top of what was saved, then at the top of the program's own folder
    e.respondWith(find(id, want).then(f => f || (first.length > 1 ? find(id, first[0] + '/' + want) : null))
      .then(f => f ? reply(f, req) : fetch(req)));
    return;
  }
  const bare = url.split(/[?#]/)[0];
  if (bare.startsWith(SCOPE) && /^[^/]+\.png$/.test(bare.slice(SCOPE.length))) { // crest and icons, kept for offline
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(bare, copy))); }
      return r;
    }).catch(() => caches.match(bare).then(m => m || Response.error())));
    return;
  }
  if (req.mode !== 'navigate' || !(bare === SCOPE || /^[^/]+\.html$/.test(bare.slice(SCOPE.length)))) return;
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(bare, copy))); }
    return r;
  }).catch(() => caches.match(bare).then(m => m || Response.error())));
});
