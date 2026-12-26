# Globos de cumpleaños a domicilio

Tienda estática de globos de cumpleaños con envío gratis. 111 productos, sin dependencias (solo Node 18 o superior).

## Uso

```bash
npm run dev     # http://localhost:4321, recompila al guardar (PORT=4405 npm run dev para otro puerto)
npm run build   # genera la web en /dist
```

En Vercel funciona sin configurar nada: `vercel.json` ya indica el comando y la carpeta.

## Qué se edita y dónde

| Archivo | Para qué |
|---|---|
| `site.config.js` | Marca, WhatsApp, zona de envío, franjas, colores y categorías |
| `data/productos.json` | Productos: nombre, precio, descripción, opciones y fotos |
| `assets/img/p/` | Fotos. Cada una va en dos tamaños: `nombre.webp` (1000 px) y `nombre-m.webp` (520 px) |
| `src/paginas.js` | Textos de la portada, las fichas, las preguntas y el aviso legal |
| `assets/css/tienda.css` | Diseño |
| `assets/js/globos.js` | Los números metalizados (WebGL), con su cinta y su contrapeso |
| `assets/img/foil/` | Relieve de cada número, salido de una simulación de inflado |
| `herramientas/foil/` | La simulación. Solo hace falta para cambiar la forma de los números |
| `assets/js/tienda.js` | Edad y color, catálogo, ficha, cesta y pedido |

### Campos de un producto

- `precio`: el precio, o el más bajo si hay varios (entonces lleva `desde: true`).
- `precios`: precio de cada combinación de opciones, con los valores unidos por `|` en el orden de `opciones`.
- `sinStock`: valores de la opción que no se pueden elegir. `agotado: true` retira el producto de la venta.
- `texto`: si existe, la ficha pide ese dato (nombre, frase, inicial).

Si falta una foto o un precio, `npm run build` se detiene y dice cuál es.

## Cómo se compra

La cesta se guarda en el navegador. Al terminar se abre WhatsApp con el pedido escrito: productos, día, franja y dirección. No hay cobro en línea ni se guardan datos en ningún servidor.

## Antes de publicar

- [ ] `contacto.whatsapp`: sin número, WhatsApp pregunta al cliente a quién enviar el pedido.
- [ ] `marca`, `url` y `contacto.email`: son provisionales.
- [ ] `zona`: ahora dice Madrid. Es donde se promete el envío gratis. `codigosPostales` limita la cesta a los que empiezan por 28.
- [ ] Aviso legal: completar los campos entre corchetes.
- [ ] Fotos: llevan el logo de Mis Globos.

Precios, existencias y fotos tomados de misglobos.com/collections/cumpleanos-adulto el 26/12/2026.
Tipografías Anybody y Figtree, con licencia SIL OFL.
