/**
 * CONFIGURACIÓN DE LA TIENDA
 * Lo que más vas a tocar está aquí. Los productos, precios y fotos viven en data/productos.json.
 * Después de editar: npm run build (o npm run dev, que recarga solo).
 */
module.exports = {
  // [NOMBRE] provisional: cámbialo aquí y cambia en toda la web
  marca: 'Cumple a Domicilio',

  // Dominio final, sin barra al final (canonical, sitemap y vista previa al compartir)
  url: 'https://www.tudominio.es',

  // [ZONA] dónde se entrega gratis. Aparece en la portada, las fichas y las preguntas.
  zona: 'Madrid',

  // Con qué cifras empiezan los códigos postales donde se entrega (28 = Comunidad de Madrid).
  // La cesta no deja enviar pedidos a otros. Lista vacía: acepta cualquiera.
  codigosPostales: ['28'],

  contacto: {
    // [WHATSAPP] solo dígitos, con prefijo y sin +. Ejemplo: '34600111222'.
    // Vacío: el pedido se abre en WhatsApp y el cliente tiene que elegir a quién mandarlo.
    whatsapp: '',
    email: 'hola@tudominio.es',
    instagram: '',
  },

  // Franjas de entrega que se ofrecen en el pedido
  franjas: ['Por la mañana (10 a 15 h)', 'Por la tarde (16 a 21 h)'],

  // Días mínimos de antelación que deja elegir el calendario (1 = a partir de mañana)
  antelacion: 1,

  // Edad y color con los que abre la portada
  portada: { edad: 40, color: 'Fucsia' },

  /**
   * Colores de los números. foil: color del globo (tres valores = degradado).
   * fondo y tinta: tono que toma la web al elegirlo. mate: 0 espejo, 1 satinado.
   */
  colores: {
    Fucsia: { foil: ['#f0148c'], fondo: '#ffb3d6', tinta: '#4d0230' },
    Rojo: { foil: ['#e3122b'], fondo: '#ffb9ad', tinta: '#4f0510' },
    Oro: { foil: ['#f2b632'], fondo: '#ffe08a', tinta: '#4a2f00' },
    Rosegold: { foil: ['#e79a86'], fondo: '#ffd3c6', tinta: '#51231a' },
    Rosa: { foil: ['#ff9cc0'], fondo: '#ffdbe8', tinta: '#5a1734' },
    Lila: { foil: ['#a06be8'], fondo: '#ddc9ff', tinta: '#2c1158' },
    Azul: { foil: ['#1468e8'], fondo: '#b3d4ff', tinta: '#06205c' },
    Turquesa: { foil: ['#10b5bd'], fondo: '#aeeeea', tinta: '#033f45' },
    'Verde mate': { foil: ['#5cc9a4'], fondo: '#c4f2df', tinta: '#0b4232', mate: 0.6 },
    'Verde oliva': { foil: ['#8a9a55'], fondo: '#dde4b8', tinta: '#2d3611', mate: 0.6 },
    Degradado: { foil: ['#ff8fc0', '#79c4f5', '#ffd76e'], fondo: '#d6e5ff', tinta: '#2b2560' },
    Plata: { foil: ['#d3d8e0'], fondo: '#d5dcea', tinta: '#1e2840' },
    Negro: { foil: ['#3b3b44'], fondo: '#cfcbdc', tinta: '#17141f' },
    Blanco: { foil: ['#fbfbff'], fondo: '#b9c8f2', tinta: '#152458', mate: 0.5 },
    Crema: { foil: ['#ecd9bd'], fondo: '#e8c9b0', tinta: '#4a2b16', mate: 0.6 },
    Gummy: { foil: ['#ff9f8a', '#ffc6a0', '#ff8fb4'], fondo: '#ffe0cf', tinta: '#5c2113', mate: 0.4 },
  },

  categorias: [
    { id: 'edad', nombre: 'Con su edad' },
    { id: 'ramos', nombre: 'Ramos' },
    { id: 'cajas', nombre: 'Cajas sorpresa' },
    { id: 'tematicos', nombre: 'Fútbol y temáticos' },
    { id: 'gigantes', nombre: 'Gigantes' },
    { id: 'decoracion', nombre: 'Decoración' },
  ],
};
