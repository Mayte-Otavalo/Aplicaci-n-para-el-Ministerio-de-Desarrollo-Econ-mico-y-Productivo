// Exportación 100% local y gratuita ($0 USD) de respaldos en CSV (compatible con Excel) y JSON
// Paso 8.3 de la Hoja de Ruta — JavaScript nativo sin dependencias externas

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadBlob(content, mimeType, filename) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function todayStamp() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
}

function slugifyOrg(name) {
  return (
    String(name || 'Finca_Villa_Bonita')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Finca_Villa_Bonita'
  );
}

/**
 * Exporta el catálogo de productos en formato CSV con BOM UTF-8 (acentos perfectos en Excel)
 */
export function exportProductsCsv(products, categories, organizationName) {
  const catMap = {};
  (categories || []).forEach((c) => {
    catMap[c.id] = c.nombre;
  });

  const headers = [
    'ID',
    'Nombre',
    'Categoría',
    'Precio USD',
    'Presentación',
    'Estado',
    'Destacado',
    'Etiqueta artesanal',
    'Organización',
    'Descripción',
    'Historia de origen',
    'Imagen URL',
  ];

  const rows = (products || []).map((p) => [
    p.id,
    p.nombre,
    catMap[p.categoriaId] || p.categoriaId || '',
    Number(p.precio || 0).toFixed(2),
    p.unidad || '',
    p.disponible ? 'Disponible' : 'Agotado',
    p.destacado ? 'Sí' : 'No',
    p.etiquetaArtesanal || '',
    p.organizacionNombre || organizationName || '',
    p.descripcion || '',
    p.historiaProducto || '',
    p.imagenUrl || '',
  ]);

  const csvBody = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  // Prefijo BOM UTF-8 (\uFEFF) para que Microsoft Excel reconozca tildes y ñ automáticamente
  const filename = `Respaldo_Productos_${slugifyOrg(
    organizationName
  )}_${todayStamp()}.csv`;
  downloadBlob(`\uFEFF${csvBody}`, 'text/csv;charset=utf-8;', filename);
  return filename;
}

/**
 * Exporta la bandeja de pedidos en formato CSV con BOM UTF-8 para Excel
 */
export function exportOrdersCsv(orders, organizationName) {
  const headers = [
    'Código Pedido',
    'Fecha',
    'Estado',
    'Comprador',
    'Teléfono / WhatsApp',
    'Modalidad Entrega',
    'Dirección o Nota',
    'Detalle de Productos',
    'Total Referencial USD',
  ];

  const rows = (orders || []).map((o) => {
    const itemsText = (o.items || [])
      .map(
        (i) =>
          `${i.cantidad}x ${i.nombre} ($${(
            Number(i.precio || 0) * Number(i.cantidad || 0)
          ).toFixed(2)})`
      )
      .join(' | ');

    return [
      o.codigoPedido || o.id,
      o.creadoEn || '',
      o.estado || 'Nuevo',
      o.clienteNombre || '',
      o.clienteTelefono || '',
      o.modalidadEntrega || '',
      o.direccionONota || '',
      itemsText,
      Number(o.subtotalReferencial || 0).toFixed(2),
    ];
  });

  const csvBody = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const filename = `Respaldo_Pedidos_${slugifyOrg(
    organizationName
  )}_${todayStamp()}.csv`;
  downloadBlob(`\uFEFF${csvBody}`, 'text/csv;charset=utf-8;', filename);
  return filename;
}

/**
 * Exporta un respaldo completo en JSON (organización, categorías, productos y pedidos)
 */
export function exportFullBackupJson({
  organization,
  categories,
  products,
  orders,
  storageMode,
}) {
  const payload = {
    meta: {
      proyecto: 'Catálogo Digital Artesanal y Gestión de Pedidos ($0 USD)',
      organizacion: organization?.nombre || 'Finca Villa Bonita',
      exportadoEn: new Date().toISOString(),
      modoAlmacenamiento: storageMode || 'demo',
      pagosEnLinea: false,
      totales: {
        categorias: (categories || []).length,
        productos: (products || []).length,
        pedidos: (orders || []).length,
      },
    },
    organizacion: organization || {},
    categorias: categories || [],
    productos: products || [],
    pedidos: orders || [],
  };

  const json = JSON.stringify(payload, null, 2);
  const filename = `Respaldo_Integral_${slugifyOrg(
    organization?.nombre
  )}_${todayStamp()}.json`;
  downloadBlob(json, 'application/json;charset=utf-8;', filename);
  return filename;
}
