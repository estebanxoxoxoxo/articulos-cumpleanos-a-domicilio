// Genera la web estática en /dist. Sin dependencias.
const fs = require('fs');
const path = require('path');
const R = (...a) => path.join(__dirname, ...a);

function build() {
  for (const k of Object.keys(require.cache)) if (/site\.config|\/src\/|\/data\//.test(k) && k.startsWith(__dirname)) delete require.cache[k];
  const C = require('./site.config.js');
  const productos = require('./data/productos.json');
  const P = require('./src/paginas.js');

  // Errores de catálogo: mejor aquí que en la web
  const vistos = new Set();
  for (const p of productos) {
    if (vistos.has(p.slug)) throw new Error('Slug repetido: ' + p.slug);
    vistos.add(p.slug);
    if (!(p.precio > 0)) throw new Error('Precio inválido: ' + p.slug);
    if (!C.categorias.some((c) => c.id === p.cat)) throw new Error('Categoría desconocida: ' + p.slug);
    for (const f of p.fotos) for (const s of ['', '-m']) if (!fs.existsSync(R('assets/img/p', f + s + '.webp'))) throw new Error('Falta la foto ' + f + s);
    if (p.precios) {
      const combos = p.opciones.reduce((a, o) => a.flatMap((x) => o.v.map((v) => [...x, v])), [[]]).map((x) => x.join('|'));
      for (const c of combos) if (!(c in p.precios)) throw new Error(`Falta el precio de "${c}" en ${p.slug}`);
    }
  }

  fs.rmSync(R('dist'), { recursive: true, force: true });
  fs.cpSync(R('assets'), R('dist/assets'), { recursive: true });
  const pag = (ruta, html) => { const f = R('dist', ruta); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
  pag('index.html', P.inicio());
  productos.forEach((p) => pag(`p/${p.slug}/index.html`, P.ficha(p)));
  pag('legal/index.html', P.legal());
  pag('404.html', P.error404());
  const k = C.colores[C.portada.color];
  pag('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 25c6-3 9-7.5 9-13a9 9 0 0 0-18 0c0 5.5 3 10 9 13Z" fill="${k.foil[0]}"/><path d="M13.5 28l2.5-3.5 2.5 3.5Z" fill="${k.foil[0]}"/><path d="M11 12a5 5 0 0 1 4-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`);
  pag('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${C.url}/sitemap.xml\n`);
  pag('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...productos.map((p) => `/p/${p.slug}/`)].map((u) => `<url><loc>${C.url}${u}</loc></url>`).join('')}</urlset>`);
  console.log(`✓ ${productos.length + 3} páginas`);
  if (!C.contacto.whatsapp) console.log('  Aviso: falta el número de WhatsApp en site.config.js');
}
module.exports = build;
if (require.main === module) build();
