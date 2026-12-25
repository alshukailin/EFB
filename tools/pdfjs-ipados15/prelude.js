// For iPadOS 15: a few functions that PDF.js uses and older Safari does not have. Newer iPads skip these.
(function (g) {
  function add(o, k, f) { if (o && !o[k]) Object.defineProperty(o, k, { value: f, writable: true, configurable: true }); }
  function at(i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return i < 0 || i >= this.length ? undefined : this[i]; }
  function lastIndex(f, t) { for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i; return -1; }
  function last(f, t) { var i = lastIndex.call(this, f, t); return i < 0 ? undefined : this[i]; }
  [Array.prototype, Object.getPrototypeOf(Int8Array.prototype)].forEach(function (p) { add(p, 'at', at); add(p, 'findLast', last); add(p, 'findLastIndex', lastIndex); });
  add(String.prototype, 'at', at);
  add(Object, 'hasOwn', function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  if (g.AbortSignal) add(g.AbortSignal, 'any', function (list) {
    var c = new AbortController();
    Array.from(list).forEach(function (s) { if (s.aborted) c.abort(s.reason); else s.addEventListener('abort', function () { c.abort(s.reason); }, { once: true, signal: c.signal }); });
    return c.signal;
  });
  if (g.crypto && !g.crypto.randomUUID) add(Object.getPrototypeOf(g.crypto), 'randomUUID', function () {
    var b = g.crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    return Array.from(b, function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
  });
  add(ArrayBuffer.prototype, 'transferToFixedLength', function (n) {
    var out = new Uint8Array(n === undefined ? this.byteLength : n);
    out.set(new Uint8Array(this, 0, Math.min(this.byteLength, out.length)));
    return out.buffer;
  });
  [g.Response, g.Blob].forEach(function (c) { if (c) add(c.prototype, 'bytes', function () { return this.arrayBuffer().then(function (b) { return new Uint8Array(b); }); }); });
  if (g.ReadableStream) add(ReadableStream.prototype, Symbol.asyncIterator, function () { // reading the text of a page uses this
    var r = this.getReader(), it = {
      next: function () { return r.read().then(function (x) { if (x.done) r.releaseLock(); return x; }); },
      return: function (v) { return r.cancel(v).then(function () { r.releaseLock(); return { done: true, value: v }; }); }
    };
    it[Symbol.asyncIterator] = function () { return it; };
    return it;
  });
})(globalThis);
