// Serves the folders saved in HTML Viewer, and keeps the viewer working offline.
// This file is required: upload it next to acm.html and pilots.html.
const CACHE = 'html-viewer-7';
// The PDF viewer page and the PDF.js library it uses. Saved when the app is installed, so PDFs open offline.
const PDF = ["pdf.html", "pdfjs/iccs/CGATS001Compat-v2-micro.icc", "pdfjs/pdf.min.mjs", "pdfjs/pdf.worker.min.mjs", "pdfjs/standard_fonts/FoxitDingbats.pfb", "pdfjs/standard_fonts/FoxitFixed.pfb", "pdfjs/standard_fonts/FoxitFixedBold.pfb", "pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb", "pdfjs/standard_fonts/FoxitFixedItalic.pfb", "pdfjs/standard_fonts/FoxitSerif.pfb", "pdfjs/standard_fonts/FoxitSerifBold.pfb", "pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb", "pdfjs/standard_fonts/FoxitSerifItalic.pfb", "pdfjs/standard_fonts/FoxitSymbol.pfb", "pdfjs/standard_fonts/LiberationSans-Bold.ttf", "pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf", "pdfjs/standard_fonts/LiberationSans-Italic.ttf", "pdfjs/standard_fonts/LiberationSans-Regular.ttf", "pdfjs/wasm/jbig2.wasm", "pdfjs/wasm/jbig2_nowasm_fallback.js", "pdfjs/wasm/openjpeg.wasm", "pdfjs/wasm/openjpeg_nowasm_fallback.js", "pdfjs/wasm/qcms_bg.wasm"];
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
// Each program keeps its own saved data. All programs live at one web address, so without this two programs
// that used the same storage name would overwrite each other. The small script below is added to every saved
// HTML page: it gives the page a "localStorage" that is private to its folder. Data saved before this existed
// stays readable by every program until that program changes or removes it.
function shim(g) {
  try {
    var raw = window.localStorage, P = 'efb:' + g + ':', GONE = '\u0000efb-removed';
    var plain = function (k) { return k.indexOf('efb:') !== 0 && k.indexOf('~efb') !== 0; };
    var get = function (k) {
      k = String(k);
      var v = raw.getItem(P + k);
      if (v !== null) return v === GONE ? null : v;
      return plain(k) ? raw.getItem(k) : null;
    };
    var set = function (k, v) { raw.setItem(P + String(k), String(v)); };
    var del = function (k) {
      k = String(k);
      if (plain(k) && raw.getItem(k) !== null) raw.setItem(P + k, GONE); else raw.removeItem(P + k);
    };
    var keys = function () {
      var out = [], mine = {}, i, k;
      for (i = 0; i < raw.length; i++) {
        k = raw.key(i);
        if (k.indexOf(P) === 0) { mine[k.slice(P.length)] = 1; if (raw.getItem(k) !== GONE) out.push(k.slice(P.length)); }
      }
      for (i = 0; i < raw.length; i++) { k = raw.key(i); if (plain(k) && !mine[k]) out.push(k); }
      return out;
    };
    var api = {
      getItem: get, setItem: set, removeItem: del,
      clear: function () { keys().forEach(del); },
      key: function (i) { var k = keys()[i]; return k === undefined ? null : k; }
    };
    var has = Object.prototype.hasOwnProperty;
    var box = new Proxy({}, {
      get: function (t, k) {
        if (k === 'length') return keys().length;
        if (typeof k !== 'string') return undefined;
        if (has.call(api, k)) return api[k];
        var v = get(k);
        return v === null ? undefined : v;
      },
      set: function (t, k, v) { set(k, v); return true; },
      has: function (t, k) { return k === 'length' || has.call(api, k) || (typeof k === 'string' && get(k) !== null); },
      deleteProperty: function (t, k) { del(k); return true; },
      ownKeys: function () { return keys(); },
      getOwnPropertyDescriptor: function (t, k) {
        var v = typeof k === 'string' ? get(k) : null;
        return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true };
      }
    });
    Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return box; } });
  } catch (e) {}
  // When the program makes a PDF (a filled-in form to print or share), the EFB app is told, so it can offer to keep
  // a copy in the program's folder. The program itself carries on exactly as before.
  try {
    var made = {};
    var tell = function (blob, name) {
      try { if (blob && window.top !== window) window.top.postMessage({ efbPdf: blob, name: name || blob.name || '' }, location.origin); } catch (e) {}
    };
    var isPdf = function (blob, yes) {
      if (!blob || !blob.size) return;
      if (blob.type === 'application/pdf') yes();
      else if (!blob.type && blob.slice) blob.slice(0, 5).text().then(function (t) { if (t === '%PDF-') yes(); }).catch(function () {});
    };
    // The file's name, when the program has not handed it over yet: from a download link that points at the file,
    // or from the one file name ending in .pdf that the program shows on screen (its "PDF ready" box).
    var look = function (u, b) {
      try {
        var links = document.querySelectorAll('a[download]'), i;
        for (i = 0; i < links.length; i++) if (links[i].href === u && links[i].download) { tell(b, links[i].download); return; }
        var found = {}, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), node;
        while ((node = walk.nextNode())) {
          var t = node.nodeValue.trim(), box = node.parentElement;
          if (t.length > 4 && t.length < 160 && /\.pdf$/i.test(t) && !/[\\/\n]/.test(t) && box && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(box.tagName) && box.getClientRects().length) found[t] = 1;
        }
        var names = Object.keys(found);
        if (names.length === 1) tell(b, names[0]);
      } catch (e) {}
    };
    // a program that wraps its PDF in a named File gives the name that way
    try {
      var RealFile = window.File;
      var NamedFile = function (parts, name, opts) {
        var f = new RealFile(parts, name, opts);
        try { isPdf(f, function () { tell(f, name); }); } catch (e) {}
        return f;
      };
      NamedFile.prototype = RealFile.prototype;
      window.File = NamedFile;
    } catch (e) {}
    var make = URL.createObjectURL;
    URL.createObjectURL = function (b) {
      var u = make.apply(URL, arguments);
      try { if (b instanceof Blob) { made[u] = b; isPdf(b, function () { tell(b); setTimeout(function () { look(u, b); }, 300); setTimeout(function () { look(u, b); }, 1500); }); } } catch (e) {}
      return u;
    };
    if (navigator.share) {
      var share = navigator.share.bind(navigator);
      navigator.share = function (d) {
        try { Array.prototype.forEach.call(d && d.files || [], function (f) { isPdf(f, function () { tell(f, f.name); }); }); } catch (e) {}
        return share(d);
      };
    }
    // a download link gives the file its name
    var named = function (a) { try { var b = a && a.download && made[a.href], n = b && a.download; if (b) isPdf(b, function () { tell(b, n); }); } catch (e) {} };
    var revoke = URL.revokeObjectURL;
    URL.revokeObjectURL = function (u) { delete made[u]; return revoke.apply(URL, arguments); };
    var click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { named(this); return click.apply(this, arguments); };
    document.addEventListener('click', function (e) { named(e.target && e.target.closest && e.target.closest('a[download]')); }, true);
  } catch (e) {}
}
async function group(id, path) {
  const parts = path.split('/');
  if (parts.length > 1) return parts[0].trim().toLowerCase();
  const d = await db();
  try { const p = await ask(d.transaction('pages').objectStore('pages').get(id)); return (p && p.name || id).trim().toLowerCase(); }
  finally { d.close(); }
}
function withShim(buf, g) {
  let t;
  try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return buf; } // not UTF-8: leave the page untouched
  const tag = '<script>(' + shim + ')(' + JSON.stringify(g).replace(/</g, '\\u003c') + ')</' + 'script>';
  const m = /<head(\s[^>]*)?>/i.exec(t) || /<html(\s[^>]*)?>/i.exec(t) || /<!doctype[^>]*>/i.exec(t);
  const at = m ? m.index + m[0].length : 0;
  return new TextEncoder().encode(t.slice(0, at) + tag + t.slice(at)).buffer;
}
async function serve(f, req, id, path) {
  if (/\.x?html?$/i.test(f.key) && !req.headers.get('range')) {
    try { f = { key: f.key, data: withShim(f.data, await group(id, path || f.key.slice(id.length + 1))) }; } catch (e) {}
  }
  return reply(f, req);
}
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
// Saves the files that are not in this version's cache yet, and says how many are still missing.
async function fill(again) {
  const c = await caches.open(CACHE), have = new Set((await c.keys()).map(r => r.url));
  const got = await Promise.all(['acm.html', 'pilots.html', 'crest.png'].concat(PDF).map(u =>
    have.has(new URL(u, SCOPE).href) && !(again && u.endsWith('.html')) ? true : c.add(new Request(u, { cache: 'reload' })).then(() => true, () => false)));
  return got.filter(x => !x).length;
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const missing = await fill(true), old = (await caches.keys()).some(k => k.startsWith('html-viewer-') && k !== CACHE);
  // On a weak connection an update that did not arrive complete is refused: the version already on the iPad keeps working
  // offline, and the rest is fetched at the next launch. A first installation goes on, and is completed at the next launch.
  if (missing && old) throw new Error(missing + ' files are missing');
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('html-viewer-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request, url = req.url, ref = req.referrer || '';
  if (req.method !== 'GET') return;
  if (url.startsWith(PROGRAMS)) {
    const [id, path] = split(url);
    e.respondWith(find(id, plain(path)).then(f => f ? serve(f, req, id) :
      new Response('Not found in this folder: ' + plain(path), { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })));
    return;
  }
  // "/file.js" inside a saved folder means the top of that folder or program
  if (ref.startsWith(PROGRAMS) && new URL(url).origin === location.origin && !url.startsWith(SCOPE)) {
    const [id, from] = split(ref), want = plain(new URL(url).pathname.slice(1)), first = plain(from).split('/');
    // look at the top of what was saved, then at the top of the program's own folder
    e.respondWith(find(id, want).then(f => f || (first.length > 1 ? find(id, first[0] + '/' + want) : null))
      .then(f => f ? serve(f, req, id) : fetch(req)));
    return;
  }
  const bare = url.split(/[?#]/)[0], name = bare.startsWith(SCOPE) ? bare.slice(SCOPE.length) : '/';
  const page = req.mode === 'navigate' && (name === '' || /^[^/]+\.html$/.test(name));
  if (!page && !/^[^/]+\.png$/.test(name) && !name.startsWith('pdfjs/')) return;
  // The app itself, the crest and the icons: the saved copy is used at once, so the app opens straight away
  // with a weak connection or none. A newer copy is fetched behind it and used from the next launch.
  if (page && name !== 'pdf.html') e.waitUntil(fill().catch(() => {}));
  const update = fetch(bare, { cache: 'no-cache' }).then(r =>
    r.ok ? caches.open(CACHE).then(c => c.put(bare, r.clone())).then(() => r) : r);
  e.respondWith(caches.match(bare).then(m => {
    if (m) { e.waitUntil(update.catch(() => {})); return m; }
    return update;
  }).catch(() => Response.error()));
});
