const { C, productos, esc, eur, url, foto, porSlug, minimo, numeros, colorFijo, json, ico, tarjeta, swatches, edadCtl, base } = require('./plantillas');

const RAIL = ['ramo-de-globos-momento-radiante', 'pack-doble-cumpleanos-animado', 'ramo-de-globos-numeros-en-columna', 'ramo-de-globos-doble-numero-fantasia-cromada', 'ramo-doble-numero-sencillo', 'ramo-de-globos-edicion-especial', 'ramo-de-globos-la-edad-del-capricho', 'arreglo-de-globos-numeros-unidos', 'ramo-de-globos-quimera'];

const FAQ = [
  ['¿El envío es gratis de verdad?', `Sí. En ${C.zona} llevamos el pedido a domicilio sin coste y sin importe mínimo: el precio que ves es el que pagas.`],
  ['¿Los globos llegan inflados?', 'Sí, llegan inflados y montados, con sus pesas. Los ramos con helio flotan desde que entran por la puerta. Las figuras gigantes se quedan de pie; en cada ficha indicamos si flotan o no.'],
  ['¿Puedo elegir la edad y el color?', 'En todos los productos de «Con su edad» eliges los dos números. En la mayoría también eliges el color entre 16. Las fotos son un ejemplo: tus números van con la edad que marques.'],
  ['¿Con cuánto tiempo tengo que pedir?', 'El calendario de la cesta te muestra el primer día disponible. Las decoraciones con montaje conviene reservarlas con más antelación.'],
  ['¿Cómo pago?', 'Al terminar, tu pedido se abre escrito en WhatsApp. Te confirmamos que hay existencias, el día y la franja, y acordamos el pago ahí mismo.'],
  ['¿Qué incluyen las decoraciones con montaje?', 'Los arcos y paneles los montamos en el lugar de la fiesta y los recogemos al terminar. El montaje está incluido en el precio.'],
];

function inicio() {
  const { edad, color } = C.portada;
  const caja = porSlug('caja-globoom-mylares');
  const deco = porSlug('decoracion-super-set-panel-destellos-cumpleanos');
  const deco2 = porSlug('decoracion-cumpleanos-duo-principal');
  const cuerpo = `
<section class="hero">
  <div class="hero-txt">
    <h1>¿Cuántos cumple?</h1>
    <p class="hero-sub">Elige la edad y el color. Llevamos los globos a su casa, inflados y listos, con el <strong>envío gratis en ${esc(C.zona)}</strong>.</p>
    <form class="hero-ctl" data-elige>
      ${edadCtl(edad)}
      <div class="hero-col"><p>Color: <b data-color-nombre>${color}</b></p>${swatches(Object.keys(C.colores), color, 'color')}</div>
      <a class="btn" href="#con-edad">Ver ramos con el <span data-edad-txt>${edad}</span></a>
    </form>
  </div>
  <div class="hero-globos" aria-hidden="true">
    <svg class="hilos"><path/><path/></svg>
    <canvas></canvas>
    <p class="sin-gl" hidden>${edad}</p>
  </div>
</section>

<section class="rail-sec" id="con-edad">
  <h2>Un <span data-edad-txt>${edad}</span> para que lo vea toda la calle</h2>
  <p class="sec-sub">Las fotos muestran otras edades. El tuyo lo preparamos con el <span data-edad-txt>${edad}</span> y en el color que elijas.</p>
  <ul class="rail">${RAIL.map((s) => tarjeta(porSlug(s))).join('')}</ul>
</section>

<section class="cat" id="catalogo">
  <div class="cat-cab">
    <h2>Todo el catálogo</h2>
    <label class="buscar">${ico.lupa}<input type="search" placeholder="Estrellas, fútbol, corona…" aria-label="Buscar globos" data-buscar></label>
  </div>
  <div class="filtros">
    <div class="chips" role="group" aria-label="Categorías">
      <button type="button" data-filtro="" aria-pressed="true">Todo</button>
      ${C.categorias.map((c) => `<button type="button" data-filtro="${c.id}" aria-pressed="false">${c.nombre}</button>`).join('')}
    </div>
    <label class="orden"><span class="sr">Ordenar</span><select data-orden><option value="">Destacados</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option></select></label>
  </div>
  <p class="cuenta" aria-live="polite"><span data-n>${productos.length}</span> productos, todos con envío gratis</p>
  <ul class="grid" data-grid>${productos.map((p) => tarjeta(p)).join('')}</ul>
  <p class="nada" data-nada hidden>No hay globos con esa búsqueda. Prueba con otra palabra o <button type="button" data-limpiar>mira todo el catálogo</button>.</p>
  <button class="btn btn-claro mas" type="button" data-mas hidden>Ver más globos</button>
</section>

<section class="franja">
  <div class="franja-foto"><img src="${foto(caja.fotos[0])}" alt="Un niño abre una caja blanca de la que salen globos metalizados" loading="lazy" width="1000" height="1000"></div>
  <div class="franja-txt">
    <h2>Abre la caja y salen volando</h2>
    <p>Llega una caja de un metro de alto. Al levantar la tapa suben los globos: una tarta, un balón, una burbuja o una esfera con la canción que le quieras dedicar.</p>
    <a class="btn" href="#catalogo" data-ir="cajas">Ver cajas desde ${eur(minimo('cajas'))}</a>
  </div>
</section>

<section class="deco">
  <div class="deco-txt">
    <h2>Y si la fiesta es grande, vamos a montarla</h2>
    <p>Arcos, paneles y guirnaldas de globos para la mesa de la tarta y las fotos de grupo. Lo montamos en el lugar y lo recogemos al terminar.</p>
    <a class="btn" href="#catalogo" data-ir="decoracion">Ver decoraciones</a>
  </div>
  <a class="deco-a" href="${url(deco)}"><img src="${foto(deco.fotos[0])}" alt="${esc(deco.nombre)}" loading="lazy" width="1000" height="1000"><span>${esc(deco.nombre)} <b>${eur(deco.precio)}</b></span></a>
  <a class="deco-b" href="${url(deco2)}"><img src="${foto(deco2.fotos[0])}" alt="${esc(deco2.nombre)}" loading="lazy" width="1000" height="1000"><span>${esc(deco2.nombre)} <b>${eur(deco2.precio)}</b></span></a>
</section>

<section class="pasos">
  <h2>De la pantalla a su puerta</h2>
  <ol>
    <li><h3>Eliges los globos</h3><p>Marcas la edad, el color y, si el modelo lo permite, el nombre o la frase.</p></li>
    <li><h3>Dices cuándo y dónde</h3><p>Día, franja de mañana o tarde y dirección. Te confirmamos todo por WhatsApp.</p></li>
    <li><h3>Llamamos al timbre</h3><p>Llegan inflados, con sus pesas, listos para la foto. El envío no se cobra.</p></li>
  </ol>
</section>

<section class="faq" id="preguntas">
  <h2>Antes de pedir</h2>
  <div>${FAQ.map(([q, a]) => `<details><summary>${q}${ico.mas}</summary><p>${a}</p></details>`).join('')}</div>
</section>`;
  return base({
    titulo: `Globos de cumpleaños a domicilio con envío gratis | ${C.marca}`,
    desc: `Ramos con su edad, cajas sorpresa y decoraciones de globos para cumpleaños. Llegan inflados a domicilio en ${C.zona}, con envío gratis.`,
    ruta: '/', clase: 'p-inicio', cuerpo,
    ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  });
}

function opciones(p) {
  const n = numeros(p);
  let hecho = false;
  return (p.opciones || []).map((o, i) => {
    if (o.n === 'numero') {
      if (n === 2) {
        if (hecho) return '';
        hecho = true;
        return `<div class="op"><p class="op-t">Edad</p>${edadCtl(C.portada.edad)}</div>`;
      }
      return `<div class="op"><p class="op-t">Número</p><div class="pastillas">${o.v.map((v, j) => `<label><input type="radio" name="op${i}" value="${v}"${j === 1 ? ' checked' : ''}><span>${v}</span></label>`).join('')}</div></div>`;
    }
    const libre = o.v.find((v) => !(p.sinStock || []).includes(v));
    if (o.n === 'Color' && o.v.length > 3 && o.v.every((v) => C.colores[v] || ['Rosa pastel', 'Rainbow'].includes(v))) {
      return `<div class="op"><p class="op-t">Color: <b data-color-nombre>${libre}</b></p>${swatches(o.v, libre, 'op' + i)}</div>`;
    }
    return `<div class="op"><p class="op-t">${o.n === 'Globos' ? 'Cuántos globos' : o.n}</p><div class="pastillas">${o.v
      .map((v) => { const s = (p.sinStock || []).includes(v); return `<label${s ? ' class="sin"' : ''}><input type="radio" name="op${i}" value="${esc(v)}"${v === libre ? ' checked' : ''}${s ? ' disabled' : ''}><span>${esc(v)}${s ? '<small> agotado</small>' : ''}</span></label>`; })
      .join('')}</div></div>`;
  }).join('');
}

function ficha(p) {
  const cat = C.categorias.find((c) => c.id === p.cat);
  const otros = productos.filter((x) => x.cat === p.cat && x !== p && !x.agotado);
  const i0 = productos.indexOf(p);
  const rel = otros.sort((a, b) => ((productos.indexOf(a) - i0 + 999) % 111) - ((productos.indexOf(b) - i0 + 999) % 111)).slice(0, 4);
  const conMontaje = p.incluye.some((x) => /^Montaje/.test(x));
  const cuerpo = `
<nav class="miga" aria-label="Ruta"><a href="/">Inicio</a><a href="/#catalogo" data-ir="${p.cat}">${cat.nombre}</a></nav>
<article class="ficha">
  <div class="galeria">
    <div class="gal-gr"><img src="${foto(p.fotos[0])}" alt="${esc(p.nombre)}" width="1000" height="1000" fetchpriority="high" data-foto></div>
    ${p.fotos.length > 1 ? `<div class="gal-min">${p.fotos.map((f, i) => `<button type="button" data-min="${f}" aria-label="Foto ${i + 1}"${i ? '' : ' aria-current="true"'}><img src="${foto(f, 1)}" alt="" loading="lazy" width="120" height="120"></button>`).join('')}</div>` : ''}
  </div>
  <form class="compra" data-compra>
    <h1>${esc(p.nombre)}</h1>
    <p class="precio"><b data-precio>${eur(p.precio)}</b><span>Envío gratis en ${esc(C.zona)}</span></p>
    <p class="desc">${esc(p.desc)}</p>
    ${numeros(p) === 2 ? '<div class="previa" aria-hidden="true"><canvas></canvas><p>Tus números</p></div>' : ''}
    ${opciones(p)}
    ${p.texto ? `<label class="campo">${p.texto}${/^(Nombre|Edad|Colores)/.test(p.texto) ? ' <small>Opcional</small>' : ''}<input name="texto" maxlength="80"${/inicial quieres|canción/.test(p.texto) ? ' required' : ''}></label>` : ''}
    ${p.agotado
      ? '<p class="aviso">Ahora mismo está agotado.</p><a class="btn btn-ancho" href="/#catalogo" data-ir="' + p.cat + '">Ver otros parecidos</a>'
      : `<button class="btn btn-ancho">Añadir a la cesta</button>`}
    ${p.incluye.length ? `<h2>Qué incluye</h2><ul class="incluye">${p.incluye.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h2>Entrega</h2>
    <p class="desc">${conMontaje ? 'Lo montamos en el lugar de la fiesta. Eliges el día en la cesta y te confirmamos la hora por WhatsApp.' : 'Eliges el día y la franja en la cesta. Se prepara a mano, así que puede haber pequeñas diferencias con la foto.'}</p>
  </form>
</article>
<section class="rel"><h2>También en ${cat.nombre.toLowerCase()}</h2><ul class="grid">${rel.map((x) => tarjeta(x)).join('')}</ul></section>`;
  const datos = { slug: p.slug, nombre: p.nombre, precio: p.precio, foto: p.fotos[0], opciones: (p.opciones || []).map((o) => o.n), precios: p.precios, fotoOpcion: p.fotoOpcion, colorFijo: colorFijo(p), texto: p.texto };
  return base({
    titulo: `${p.nombre} a domicilio | ${C.marca}`,
    desc: `${p.desc} ${p.desde ? 'Desde ' : ''}${eur(p.precio)}, con envío gratis en ${C.zona}.`,
    ruta: url(p), clase: 'p-ficha', cuerpo, img: foto(p.fotos[0]),
    scripts: `<script>window.PRODUCTO=${json(datos)}</script>`,
    ld: { '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, description: p.desc, image: p.fotos.map((f) => C.url + foto(f)), offers: { '@type': p.desde ? 'AggregateOffer' : 'Offer', priceCurrency: 'EUR', ...(p.desde ? { lowPrice: p.precio, highPrice: Math.max(...Object.values(p.precios)) } : { price: p.precio }), availability: `https://schema.org/${p.agotado ? 'OutOfStock' : 'InStock'}`, url: C.url + url(p) } },
  });
}

const legal = () => base({
  titulo: `Aviso legal y privacidad | ${C.marca}`, desc: 'Aviso legal, privacidad y condiciones de compra.', ruta: '/legal/', clase: 'p-texto',
  cuerpo: `<article class="texto"><h1>Aviso legal y privacidad</h1>
<p class="aviso">Plantilla: completa los datos entre corchetes y haz que la revise un profesional antes de vender.</p>
<h2>Titular</h2><p>[Nombre o razón social], NIF [número], con domicilio en [dirección]. Contacto: ${C.contacto.email}.</p>
<h2>Condiciones de compra</h2><p>Los precios están en euros e incluyen impuestos. El envío es gratuito en ${esc(C.zona)}. El contrato se cierra cuando confirmamos el pedido por WhatsApp.</p>
<p>[Condiciones de cambio, cancelación y devolución. Los artículos personalizados pueden quedar fuera del derecho de desistimiento.]</p>
<h2>Privacidad</h2><p>Usamos tu nombre, dirección y teléfono solo para preparar y entregar el pedido. Esta web no los guarda: viajan en el mensaje de WhatsApp que tú envías. [Plazo de conservación y forma de ejercer los derechos de acceso, rectificación y supresión.]</p>
<h2>Cookies</h2><p>Esta web no usa cookies de seguimiento. Guarda en tu navegador la cesta y el color que elegiste.</p></article>`,
});

const error404 = () => base({
  titulo: `Página no encontrada | ${C.marca}`, desc: 'Esta página no existe.', ruta: '/404.html', clase: 'p-texto',
  cuerpo: '<article class="texto"><h1>Este globo se escapó</h1><p>La página que buscas no existe o cambió de sitio.</p><a class="btn" href="/#catalogo">Ver el catálogo</a></article>',
});

module.exports = { inicio, ficha, legal, error404 };
