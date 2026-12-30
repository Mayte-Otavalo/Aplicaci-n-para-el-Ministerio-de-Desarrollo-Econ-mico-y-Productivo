// Utilitarios gratuitos (wa.me) para coordinación directa de pedidos sin pagos en línea

/**
 * Normaliza un número telefónico (enfocado en Ecuador: 09XXXXXXXX -> 5939XXXXXXXX)
 * para construir enlaces válidos de https://wa.me/
 */
export function normalizeWhatsAppNumber(rawPhone, defaultCountryCode = '593') {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';

  // Número celular/fijo ecuatoriano con 0 inicial (ej. 0990312069 -> 593990312069)
  if (digits.startsWith('0') && digits.length >= 9 && digits.length <= 10) {
    return `${defaultCountryCode}${digits.slice(1)}`;
  }

  // Número celular de 9 dígitos sin 0 inicial (ej. 990312069 -> 593990312069)
  if (digits.length === 9 && digits.startsWith('9')) {
    return `${defaultCountryCode}${digits}`;
  }

  // Si ya incluye código de país (ej. 593990312069) o formato internacional
  return digits;
}

/**
 * Construye el texto resumido de un pedido (para copiar o enviar por WhatsApp)
 */
export function formatOrderSummaryText(order, organizationName = 'Finca Villa Bonita') {
  const itemsLines = (order.items || []).map(
    (item) =>
      `• ${item.cantidad}x ${item.nombre} ($${(
        Number(item.precio || 0) * Number(item.cantidad || 0)
      ).toFixed(2)})`
  );

  return [
    `Pedido ${order.codigoPedido} — ${organizationName}`,
    `Estado: ${order.estado || 'Nuevo'}`,
    `Fecha: ${order.creadoEn || ''}`,
    `Comprador: ${order.clienteNombre} (${order.clienteTelefono})`,
    `Modalidad: ${order.modalidadEntrega}`,
    order.direccionONota ? `Nota: ${order.direccionONota}` : '',
    'Productos:',
    ...itemsLines,
    `Total referencial: $${Number(order.subtotalReferencial || 0).toFixed(2)} (sin pago en línea)`,
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Enlace WhatsApp desde el comprador hacia la organización tras confirmar el pedido
 */
export function buildBuyerOrderWhatsAppUrl(order, organization) {
  const phone = normalizeWhatsAppNumber(
    organization?.whatsappNumero || organization?.telefonoContacto
  );
  if (!phone) return '';

  const lines = [
    `Hola ${organization?.nombre || 'Finca Villa Bonita'}, acabo de registrar mi pedido *${order.codigoPedido}*:`,
    ...(order.items || []).map(
      (i) =>
        `• ${i.cantidad}x ${i.nombre} ($${(
          Number(i.precio || 0) * Number(i.cantidad || 0)
        ).toFixed(2)})`
    ),
    `*Total referencial:* $${Number(order.subtotalReferencial || 0).toFixed(2)}`,
    `*Nombre:* ${order.clienteNombre}`,
    `*Teléfono:* ${order.clienteTelefono}`,
    `*Modalidad:* ${order.modalidadEntrega}`,
    order.direccionONota && order.direccionONota !== 'Sin observaciones adicionales.'
      ? `*Nota:* ${order.direccionONota}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines)}`;
}

/**
 * Enlace WhatsApp desde el administrador hacia el comprador para coordinar entrega y pago externo
 */
export function buildAdminOrderWhatsAppUrl(order, organization) {
  const phone = normalizeWhatsAppNumber(order?.clienteTelefono);
  if (!phone) return '';

  const orgName = organization?.nombre || 'Finca Villa Bonita';
  const lines = [
    `Hola ${order.clienteNombre}, te saludamos de *${orgName}*.`,
    `Recibimos tu pedido *${order.codigoPedido}* por un total referencial de *$${Number(
      order.subtotalReferencial || 0
    ).toFixed(2)}* (${order.modalidadEntrega}).`,
    'Te escribimos para confirmar disponibilidad y coordinar la entrega y el pago directamente contigo.',
  ].join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines)}`;
}

/**
 * Enlace genérico de WhatsApp para difundir el catálogo público con clientes y grupos
 */
export function buildShareCatalogWhatsAppUrl(catalogUrl, organization) {
  const orgName = organization?.nombre || 'Finca Villa Bonita';
  const lines = [
    `Hola! Te compartimos el catálogo digital artesanal de *${orgName}*.`,
    'Explora nuestros productos, conoce su historia de origen y envía tu pedido directo desde tu celular (sin instalar apps y sin pagos en línea):',
    catalogUrl,
  ].join('\n\n');

  return `https://wa.me/?text=${encodeURIComponent(lines)}`;
}
