// Datos iniciales de muestra (Semana 1 — Prototipo visual interactivo)
// Alineados exactamente al modelo de colecciones Cloud Firestore (organizacion, categorias, productos, pedidos)

export const INITIAL_ORGANIZATION = {
  nombre: 'Finca Villa Bonita',
  subtitulo: 'Productos Artesanales de Origen Local',
  entidadRespaldo: 'Ministerio de Desarrollo Económico y Productivo',
  logoUrl: '',
  descripcion:
    'Elaboramos alimentos artesanales en lotes pequeños con ingredientes cultivados y cosechados de manera responsable en nuestra finca familiar.',
  historia:
    'Finca Villa Bonita nació como un emprendimiento agrícola familiar dedicado a rescatar las recetas tradicionales del campo. Cada frasco, barra de cacao y queso fresco se elabora a mano, respetando los tiempos naturales de cosecha, fermentación y cocción lenta, sin preservantes artificiales y conectando directamente a los productores con tu mesa.',
  pilares: [
    {
      titulo: 'Hecho a Mano en Lotes Pequeños',
      texto: 'Cada producto se prepara artesanalmente cuidando sabor, aroma y frescura real.',
    },
    {
      titulo: 'Origen Trazable y Cercano',
      texto: 'Conoces quién cultiva y transforma lo que llevas a casa, apoyando la economía local.',
    },
    {
      titulo: 'Pedido Directo sin Intermediarios',
      texto: 'Seleccionas tus productos en el catálogo y coordinamos la entrega directamente contigo.',
    },
  ],
  telefonoContacto: '099 031 2069',
  whatsappNumero: '593990312069',
  correoNotificaciones: '',
  ubicacion: 'Sector Rural Villa Bonita — Retiro en finca y entregas locales coordinadas',
  horarioAtencion: 'Lunes a Sábado • 08:00 a 17:00',
  notaEntregaPago:
    'Esta aplicación no realiza cobros en línea ni solicita tarjetas. Una vez que envíes tu pedido, nuestro equipo te contactará por WhatsApp o teléfono para confirmar la entrega o el retiro en finca y coordinar el pago directamente.',
  actualizadoEn: '2026-12-26',
};

export const INITIAL_CATEGORIES = [
  {
    id: 'cat-cacao-cafe',
    nombre: 'Cacao y Café',
    orden: 1,
    activa: true,
    descripcionCorta: 'Tostado artesanal y cacao fino de aroma',
  },
  {
    id: 'cat-miel-conservas',
    nombre: 'Miel y Conservas',
    orden: 2,
    activa: true,
    descripcionCorta: 'Miel cruda de flores y mermeladas caseras',
  },
  {
    id: 'cat-lacteos',
    nombre: 'Lácteos Artesanales',
    orden: 3,
    activa: true,
    descripcionCorta: 'Queso fresco elaborado cada mañana',
  },
  {
    id: 'cat-panaderia',
    nombre: 'Horno Artesanal',
    orden: 4,
    activa: true,
    descripcionCorta: 'Pan de masa madre y bizcochos crujientes',
  },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    nombre: 'Barra de Cacao Artesanal 70%',
    categoriaId: 'cat-cacao-cafe',
    precio: 4.5,
    unidad: 'Tableta 80 g',
    descripcion:
      'Chocolate oscuro elaborado con cacao fino de aroma tostado lentamente y endulzado suavemente con panela orgánica.',
    historiaProducto:
      'Cosechado a mano en parcelas agroforestales, fermentado durante 6 días en cajas de madera y molido en piedra para conservar sus notas frutales y florales originales.',
    imagenUrl: '/images/prod-cacao.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: true,
    etiquetaArtesanal: 'Cacao fino • Panela',
  },
  {
    id: 'prod-2',
    nombre: 'Café de Altura Tostado Artesanal',
    categoriaId: 'cat-cacao-cafe',
    precio: 6.75,
    unidad: 'Funda 250 g (molido)',
    descripcion:
      'Café arábigo de altura con tueste medio, cuerpo balanceado y notas a caramelo, cacao y frutas maduras.',
    historiaProducto:
      'Cada cereza madura se recolecta selectivamente y se seca al sol en camas elevadas. Tostamos en pequeños lotes semanales para que recibas un café recién salido del tostador.',
    imagenUrl: '/images/prod-cafe.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: true,
    etiquetaArtesanal: 'Tueste semanal',
  },
  {
    id: 'prod-3',
    nombre: 'Miel Pura de Flores Silvestres',
    categoriaId: 'cat-miel-conservas',
    precio: 7.5,
    unidad: 'Frasco de vidrio 400 g',
    descripcion:
      'Miel cruda multifloral 100% pura, sin filtrar en caliente ni azúcares añadidos, con aroma suave a campo.',
    historiaProducto:
      'Extraída respetuosamente de colmenas rodeadas de flora nativa y frutales de la finca. Su cristalización natural es garantía de pureza y conservación intacta de sus enzimas.',
    imagenUrl: '/images/prod-miel.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: true,
    etiquetaArtesanal: '100% Cruda • Sin aditivos',
  },
  {
    id: 'prod-4',
    nombre: 'Mermelada Casera de Mora de Finca',
    categoriaId: 'cat-miel-conservas',
    precio: 4.25,
    unidad: 'Frasco de vidrio 250 g',
    descripcion:
      'Elaborada con moras frescas recién cosechadas, cocción lenta en paila y toque de jugo de limón natural.',
    historiaProducto:
      'Preparada siguiendo la receta tradicional de cocina de campo con más de 70% fruta entera y sin colorantes ni espesantes artificiales. Ideal para desayunos y quesos frescos.',
    imagenUrl: '/images/prod-mermelada.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: false,
    etiquetaArtesanal: 'Cocción lenta',
  },
  {
    id: 'prod-5',
    nombre: 'Queso Fresco Artesanal de Finca',
    categoriaId: 'cat-lacteos',
    precio: 3.8,
    unidad: 'Molde 450 g aprox.',
    descripcion:
      'Queso fresco de textura suave, sabor cremoso y bajo en sal, elaborado con leche fresca del ordeño diario.',
    historiaProducto:
      'Cuajado de forma tradicional cada madrugada y prensado a mano en moldes pequeños para lograr una consistencia tierna que conserva todo el sabor auténtico del campo.',
    imagenUrl: '/images/prod-queso.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: true,
    etiquetaArtesanal: 'Fresco del día',
  },
  {
    id: 'prod-6',
    nombre: 'Pan Rústico y Bizcochos de Horno',
    categoriaId: 'cat-panaderia',
    precio: 3.5,
    unidad: 'Combo hogaza + 6 bizcochos',
    descripcion:
      'Pan artesanal de fermentación lenta acompañado de bizcochos dorados elaborados con mantequilla de campo.',
    historiaProducto:
      'Amasado manualmente y horneado hasta lograr corteza crujiente y miga aromática. El acompañamiento perfecto para el café de altura, la miel pura o el queso fresco.',
    imagenUrl: '/images/prod-pan.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: false,
    etiquetaArtesanal: 'Horneado a mano',
  },
  {
    id: 'prod-7',
    nombre: 'Chocolate Artesanal para Taza en Discos',
    categoriaId: 'cat-cacao-cafe',
    precio: 5.25,
    unidad: 'Empaque 200 g (6 discos)',
    descripcion:
      'Pasta pura de cacao fino de aroma con toque de canela y panela, lista para disolver en leche o agua caliente.',
    historiaProducto:
      'Molido en frío a partir de granos seleccionados de la finca y moldeado a mano en discos tradicionales para revivir las meriendas familiares de campo.',
    imagenUrl: '/images/prod-chocolate-taza.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: true,
    etiquetaArtesanal: 'Cacao puro • Canela',
  },
  {
    id: 'prod-8',
    nombre: 'Yogurt Natural Artesanal con Mora',
    categoriaId: 'cat-lacteos',
    precio: 4.0,
    unidad: 'Frasco de vidrio 500 ml',
    descripcion:
      'Yogurt cremoso de fermentación natural con mermelada ligera de moras de finca y sin preservantes artificiales.',
    historiaProducto:
      'Elaborado cada semana con leche fresca recién ordeñada y cultivos lácticos naturales, endulzado suavemente con fruta cosechada en nuestras parcelas.',
    imagenUrl: '/images/prod-yogurt.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: false,
    etiquetaArtesanal: 'Sin preservantes',
  },
  {
    id: 'prod-9',
    nombre: 'Galletas Artesanales de Avena y Miel',
    categoriaId: 'cat-panaderia',
    precio: 3.25,
    unidad: 'Bolsa kraft 10 unidades',
    descripcion:
      'Galletas crocantes por fuera y suaves por dentro, horneadas con avena integral, mantequilla de campo y miel pura.',
    historiaProducto:
      'Horneadas en tandas pequeñas cada mañana utilizando nuestra propia miel multifloral en lugar de azúcar refinada, ideales para acompañar café o infusiones.',
    imagenUrl: '/images/prod-galletas.jpg',
    organizacionNombre: 'Finca Villa Bonita',
    disponible: true,
    destacado: false,
    etiquetaArtesanal: 'Con miel pura',
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'ord-1003',
    codigoPedido: 'FVB-1003',
    clienteNombre: 'Carolina Méndez',
    clienteTelefono: '098 412 3390',
    modalidadEntrega: 'Entrega a coordinar',
    direccionONota: 'Sector Centro, junto al parque principal. Preferencia en la tarde.',
    items: [
      { productoId: 'prod-1', nombre: 'Barra de Cacao Artesanal 70%', precio: 4.5, cantidad: 2 },
      { productoId: 'prod-3', nombre: 'Miel Pura de Flores Silvestres', precio: 7.5, cantidad: 1 },
    ],
    subtotalReferencial: 16.5,
    estado: 'Nuevo',
    creadoEn: '2026-12-26 09:40',
  },
  {
    id: 'ord-1002',
    codigoPedido: 'FVB-1002',
    clienteNombre: 'Luis Fernando Paredes',
    clienteTelefono: '099 778 1204',
    modalidadEntrega: 'Retiro en finca',
    direccionONota: 'Paso el sábado cerca de las 10:00 AM.',
    items: [
      { productoId: 'prod-2', nombre: 'Café de Altura Tostado Artesanal', precio: 6.75, cantidad: 1 },
      { productoId: 'prod-5', nombre: 'Queso Fresco Artesanal de Finca', precio: 3.8, cantidad: 2 },
    ],
    subtotalReferencial: 14.35,
    estado: 'En revisión',
    creadoEn: '2026-12-25 16:15',
  },
  {
    id: 'ord-1001',
    codigoPedido: 'FVB-1001',
    clienteNombre: 'Andrea Cevallos',
    clienteTelefono: '097 221 8841',
    modalidadEntrega: 'Retiro en finca',
    direccionONota: 'Sin observaciones adicionales.',
    items: [
      { productoId: 'prod-4', nombre: 'Mermelada Casera de Mora de Finca', precio: 4.25, cantidad: 1 },
      { productoId: 'prod-6', nombre: 'Pan Rústico y Bizcochos de Horno', precio: 3.5, cantidad: 2 },
    ],
    subtotalReferencial: 11.25,
    estado: 'Atendido',
    creadoEn: '2026-12-24 11:05',
  },
];
