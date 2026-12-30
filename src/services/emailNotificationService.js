// Notificaciones opcionales por correo electrónico ($0 USD — EmailJS capa gratuita 200 correos/mes)
// Paso 6.4 de la Hoja de Ruta: envío directo desde el navegador sin servidor propio.
// Si EmailJS no está configurado en .env o falla la red, el pedido SIEMPRE queda guardado normalmente.

import { emailConfig, isEmailConfigured } from './config';

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';

/**
 * Envía un resumen del pedido al correo de la organización vía EmailJS (best-effort).
 * @param {Object} order - Pedido registrado
 * @param {Object} organization - Perfil de la organización
 * @returns {Promise<{ sent: boolean, reason?: string }>}
 */
export async function sendOrderEmailNotification(order, organization) {
  if (!isEmailConfigured) {
    return { sent: false, reason: 'not_configured' };
  }

  const itemsSummary = (order.items || [])
    .map(
      (item) =>
        `• ${item.cantidad}x ${item.nombre} ($${(
          Number(item.precio || 0) * Number(item.cantidad || 0)
        ).toFixed(2)})`
    )
    .join('\n');

  const templateParams = {
    organization_name: organization?.nombre || 'Finca Villa Bonita',
    to_email: organization?.correoNotificaciones || '',
    order_code: order.codigoPedido,
    order_date: order.creadoEn,
    customer_name: order.clienteNombre,
    customer_phone: order.clienteTelefono,
    delivery_mode: order.modalidadEntrega,
    order_notes: order.direccionONota || 'Sin observaciones adicionales.',
    items_summary: itemsSummary,
    total_referencial: `$${Number(order.subtotalReferencial || 0).toFixed(2)}`,
    payment_notice:
      'Pedido registrado SIN pagos en línea. Coordinar entrega y pago directamente con el comprador.',
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: emailConfig.serviceId,
        template_id: emailConfig.templateId,
        user_id: emailConfig.publicKey,
        template_params: templateParams,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return { sent: false, reason: `http_${response.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.warn('Alerta EmailJS omitida (el pedido sí quedó registrado):', err);
    return { sent: false, reason: 'network_or_timeout' };
  }
}
