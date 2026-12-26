const C = require('../site.config.js');
const productos = require('../data/productos.json');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: true }) + ' €';
const url = (p) => `/p/${p.slug}/`;
const foto = (n, m) => `/assets/img/p/${n}${m ? '-m' : ''}.webp`;
const porSlug = (s) => productos.find((p) => p.slug === s);
const minimo = (cat) => Math.min(...productos.filter((p) => p.cat === cat && !p.agotado).map((p) => p.precio));
const numeros = (p) => (p.opciones || []).filter((o) => o.n === 'numero').length;
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

// Los packs de un solo color lo llevan en el nombre: sirve para la vista previa de los números
const FIJOS = [['Rosegold', 'Rosegold'], ['Rojo', 'Rojo'], ['Azul', 'Azul'], ['Plata', 'Plata'], ['Verde', 'Verde mate'], ['Rosa', 'Rosa'], ['Rainbow', 'Degradado'], ['Lila', 'Lila'], ['Negro', 'Negro'], ['Fucsia', 'Fucsia'], ['Turquesa', 'Turquesa'], ['Oro', 'Oro'], ['Crema', 'Crema']];
const colorFijo = (p) => {
  if (!p.slug.startsWith('pack-doble') || p.opciones.some((o) => o.n === 'Color')) return null;
  const f = FIJOS.find(([k]) => p.nombre.includes(' ' + k));
  return f ? f[1] : null;
};

const ico = {
  cesta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-1.5 10.2a2 2 0 0 1-2 1.8h-9a2 2 0 0 1-2-1.8L4 9Zm4 0c0-3.3 1.6-6 4-6s4 2.7 4 6"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  menos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  mas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
};

function tarjeta(p, lazy = true) {
  const op = (p.opciones || []).find((o) => o.n === 'Color' && o.v.length > 3);
  const extra = p.agotado ? 'Agotado' : numeros(p) === 2 ? '<span data-con-edad>Con la edad que elijas</span>' : op ? `${op.v.length} colores` : '';
  return `<li class="card${p.agotado ? ' agotado' : ''}" data-cat="${p.cat}" data-precio="${p.precio}" data-busca="${esc((p.nombre + ' ' + p.desc).toLowerCase())}">
  <a href="${url(p)}">
    <span class="card-foto"><img src="${foto(p.fotos[0], 1)}" alt="" width="520" height="520"${lazy ? ' loading="lazy"' : ''} decoding="async"></span>
    <span class="card-nombre">${esc(p.nombre)}</span>
    <span class="card-pie"><b>${p.desde ? '<small>Desde</small> ' : ''}${eur(p.precio)}</b>${extra ? `<i>${extra}</i>` : ''}</span>
  </a>
</li>`;
}

const swatches = (lista, sel, nombre) => `<div class="colores" role="radiogroup" aria-label="Color">${lista
  .map((c) => {
    const k = C.colores[c] || C.colores[{ 'Rosa pastel': 'Rosa', Rainbow: 'Degradado', 'Azul claro': 'Azul' }[c]];
    const f = k ? k.foil : ['#ddd'];
    return `<label class="sw" style="--c:${f.length > 1 ? `linear-gradient(160deg,${f.join(',')})` : f[0]}"><input type="radio" name="${nombre}" value="${c}"${c === sel ? ' checked' : ''}><span></span><em class="sr">${c}</em></label>`;
  })
  .join('')}</div>`;

const edadCtl = (v) => `<div class="edad" data-edad>
  <button type="button" data-paso="-1" aria-label="Un año menos">${ico.menos}</button>
  <input type="number" inputmode="numeric" min="10" max="99" value="${v}" aria-label="Edad">
  <button type="button" data-paso="1" aria-label="Un año más">${ico.mas}</button>
</div>`;

function base({ titulo, desc, ruta, cuerpo, clase = '', ld, img, scripts = '' }) {
  const k = C.colores[C.portada.color];
  return `<!doctype html>
<html lang="es" style="--fondo:${k.fondo};--tinta:${k.tinta}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${C.url}${ruta}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${C.url}${img || foto(porSlug('ramo-de-globos-quimera').fotos[0])}">
<meta name="theme-color" content="${k.fondo}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/tienda.css">
<script>try{var t=JSON.parse(localStorage.getItem('cad-gusto'));if(t&&t.fondo){var s=document.documentElement.style;s.setProperty('--fondo',t.fondo);s.setProperty('--tinta',t.tinta)}}catch(e){}</script>
${ld ? `<script type="application/ld+json">${json(ld)}</script>` : ''}
</head>
<body class="${clase}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cab">
  <a class="logo" href="/">${esc(C.marca)}</a>
  <nav aria-label="Principal">
    <a href="/#catalogo" data-ir="edad">Con su edad</a>
    <a href="/#catalogo" data-ir="cajas">Cajas sorpresa</a>
    <a href="/#catalogo" data-ir="decoracion">Decoración</a>
    <a href="/#preguntas">Preguntas</a>
  </nav>
  <button class="cesta-btn" type="button" data-abrir-cesta>${ico.cesta}<span>Cesta</span><b data-cuenta hidden>0</b></button>
</header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie">
  <p class="pie-logo">${esc(C.marca)}</p>
  <div class="pie-cols">
    <p>Globos de cumpleaños a domicilio, inflados en tu casa, con el envío gratis en ${esc(C.zona)}.</p>
    <ul>${C.categorias.map((c) => `<li><a href="/#catalogo" data-ir="${c.id}">${c.nombre}</a></li>`).join('')}</ul>
    <ul>
      <li><a href="mailto:${C.contacto.email}">${C.contacto.email}</a></li>
      ${C.contacto.whatsapp ? `<li><a href="https://wa.me/${C.contacto.whatsapp}">WhatsApp</a></li>` : ''}
      ${C.contacto.instagram ? `<li><a href="${C.contacto.instagram}">Instagram</a></li>` : ''}
      <li><a href="/#preguntas">Preguntas frecuentes</a></li>
      <li><a href="/legal/">Aviso legal y privacidad</a></li>
    </ul>
  </div>
</footer>
${cesta()}
<script>window.TIENDA=${json({ colores: C.colores, portada: C.portada, whatsapp: C.contacto.whatsapp, zona: C.zona, codigosPostales: C.codigosPostales, antelacion: C.antelacion, marca: C.marca })}</script>
${scripts}
<script src="/assets/js/globos.js" defer></script>
<script src="/assets/js/tienda.js" defer></script>
</body>
</html>`;
}

const cesta = () => `<dialog class="cesta" id="cesta" aria-labelledby="cesta-t">
  <form method="dialog" class="cesta-cab"><h2 id="cesta-t">Tu cesta</h2><button aria-label="Cerrar la cesta">${ico.x}</button></form>
  <div class="cesta-vacia" data-vacia><p>Todavía no hay globos aquí.</p><a class="btn" href="/#catalogo" data-cerrar>Ver el catálogo</a></div>
  <form class="pedido" data-pedido hidden>
    <ul class="lineas" data-lineas></ul>
    <fieldset><legend>¿Cuándo es la fiesta?</legend>
      <label class="campo">Día de entrega<input type="date" name="fecha" required></label>
      <div class="franjas">${C.franjas.map((f, i) => `<label><input type="radio" name="franja" value="${esc(f)}"${i ? '' : ' checked'}><span>${esc(f)}</span></label>`).join('')}</div>
    </fieldset>
    <fieldset><legend>¿Dónde los llevamos?</legend>
      <label class="campo">Nombre<input name="nombre" autocomplete="name" required></label>
      <label class="campo">Dirección<input name="direccion" autocomplete="street-address" required></label>
      <label class="campo">Código postal<input name="cp" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" title="Cinco cifras" required></label>
      <label class="campo">Dedicatoria o indicaciones <small>Opcional</small><textarea name="nota" rows="2"></textarea></label>
    </fieldset>
    <div class="cuentas">
      <p><span>Envío</span><b>Gratis</b></p>
      <p class="total"><span>Total</span><b data-total></b></p>
      <button class="btn btn-ancho">Enviar pedido por WhatsApp</button>
      <p class="nota">Se abre WhatsApp con el pedido escrito. Te confirmamos la entrega y la forma de pago antes de cobrarte nada.</p>
    </div>
  </form>
</dialog>`;

module.exports = { C, productos, esc, eur, url, foto, porSlug, minimo, numeros, colorFijo, json, ico, tarjeta, swatches, edadCtl, base };
