/* Empaca la página en un solo HTML que abre sin internet: node construir/empacar.mjs salida.html
   Mete estilos, tipografía, programas y datos. Un puente corto responde lo que la página pide a datos/parciales y guarda los CSV. */
import fs from 'fs'; import { execFileSync } from 'child_process';
const R = new URL('../', import.meta.url), lee = p => fs.readFileSync(new URL(p, R), 'utf8'), salida = process.argv[2]; if (!salida) throw new Error('falta el archivo de salida');
const cambia = (s, a, b, n = 1) => { if (s.split(a).length - 1 !== n) throw new Error('se esperaba ' + n + ' vez: ' + a); return s.split(a).join(b); };
const trae = (u, bin) => execFileSync('curl', ['-sSf', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', u], { encoding: bin ? 'buffer' : 'utf8', maxBuffer: 1 << 26 });
let html = lee('index.html');
// Tipografía: solo latin y latin-ext, dentro del archivo
const hoja = /<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com[^"]+)">/.exec(html), caras = trae(hoja[1].replace(/&amp;/g, '&')).split('/* ').filter(x => /^latin(-ext)? \*\//.test(x)).map(x => x.replace(/^[^@]*/, '').replace(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/, (_, u) => `url(data:font/woff2;base64,${trae(u, true).toString('base64')})`));
if (caras.length !== 2 || caras.some(x => !x.includes('data:font/woff2') || x.includes('https://'))) throw new Error('tipografía');
html = cambia(html, hoja[0], `<style>${caras.join('')}</style>`); html = cambia(html, '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', ''); html = html.replace(/<meta name="claude:search"[^>]*>\n/, '');
html = cambia(html, '<link rel="stylesheet" href="css/estilo.css">', `<style>\n${lee('css/estilo.css')}</style>`);
// Datos: texto para JSON y CSV; las figuras van como data URI
const D = {}; for (const f of fs.readdirSync(new URL('datos/parciales/', R)).sort()) { const u = new URL('datos/parciales/' + f, R); if (/\.(json|csv)$/.test(f)) D[f] = fs.readFileSync(u, 'utf8'); else if (f.endsWith('.png')) D[f] = 'data:image/png;base64,' + fs.readFileSync(u).toString('base64'); else throw new Error('tipo ' + f); }
const puente = `(function (g) {
  const D = g.ARCHIVOS = JSON.parse(document.getElementById('archivos').textContent), B = 'datos/parciales/', red = g.fetch && g.fetch.bind(g);
  g.fetch = (u, o) => { u = String(u); if (!u.startsWith(B)) return red ? red(u, o) : Promise.reject(new Error('sin red')); const t = D[u.slice(B.length)]; return Promise.resolve(t == null ? new Response('', { status: 404 }) : new Response(t)); };
  const guarda = async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/csv' })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  g.claude = { use: async n => n === 'downloads' ? { save: guarda } : null };
})(window);`;
const seguro = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
let n = 0; html = html.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, p) => { let s = lee(p); if (p === 'js/parciales.js') s = cambia(s, "src: 'datos/parciales/' + b.src", 'src: ARCHIVOS[b.src]'); return (n++ ? '' : `<script type="application/json" id="archivos">${JSON.stringify(D).replace(/</g, '\\u003c')}</script>\n<script>\n${puente}\n</script>\n`) + `<script>\n${seguro(s)}\n</script>`; });
if (/<script src=|<link /.test(html)) throw new Error('quedó algo sin empacar'); fs.writeFileSync(salida, html);
console.log(salida, (fs.statSync(salida).size / 1e6).toFixed(2) + ' MB', n, 'programas', Object.keys(D).length, 'archivos de datos');
