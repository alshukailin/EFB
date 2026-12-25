// Makes PDF.js work on iPadOS 15. Run it only when the pdfjs folder is replaced by a newer PDF.js:
//   npm i esbuild && node build.js <folder with the original "legacy" PDF.js files> <this repo's pdfjs folder>
// It rewrites newer JavaScript for Safari 15 and puts prelude.js (missing functions) at the top of the two main files.
const esbuild = require('esbuild'), fs = require('fs'), path = require('path');
const [from, to] = process.argv.slice(2), prelude = fs.readFileSync(path.join(__dirname, 'prelude.js'), 'utf8');
for (const f of ['pdf.min.mjs', 'pdf.worker.min.mjs', 'wasm/jbig2_nowasm_fallback.js', 'wasm/openjpeg_nowasm_fallback.js']) {
  const r = esbuild.transformSync(fs.readFileSync(path.join(from, f), 'utf8'), { target: 'safari15.0', minify: true, format: 'esm', legalComments: 'inline', charset: 'utf8' });
  fs.writeFileSync(path.join(to, f), (f.endsWith('.mjs') ? prelude : '') + r.code);
}
