import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CartDrawer({ open, onClose }) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    organization,
    updateCartQuantity,
    removeFromCart,
    submitOrder,
  } = useStore();

  const [step, setStep] = useState('cart'); // 'cart' | 'form' | 'success'
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [form, setForm] = useState({
    clienteNombre: '',
    clienteTelefono: '',
    modalidadEntrega: 'Retiro en finca',
    direccionONota: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    setError('');
    if (step === 'success') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.clienteNombre.trim() || !form.clienteTelefono.trim()) {
      setError('Por favor ingresa tu nombre y número de teléfono o WhatsApp.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const order = await submitOrder(form);
      setConfirmedOrder(order);
      setForm({
        clienteNombre: '',
        clienteTelefono: '',
        modalidadEntrega: 'Retiro en finca',
        direccionONota: '',
      });
      setStep('success');
    } catch (err) {
      setError(
        err?.message ||
          'No pudimos registrar tu pedido en este momento. Inténtalo nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppLink = (order) => {
    const lines = [
      `Hola ${organization.nombre}, acabo de registrar mi pedido ${order.codigoPedido}:`,
      ...order.items.map(
        (i) => `• ${i.cantidad}x ${i.nombre} ($${(i.precio * i.cantidad).toFixed(2)})`
      ),
      `Total referencial: $${order.subtotalReferencial.toFixed(2)}`,
      `Nombre: ${order.clienteNombre}`,
      `Modalidad: ${order.modalidadEntrega}`,
      order.direccionONota ? `Nota: ${order.direccionONota}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${organization.whatsappNumero}?text=${encodeURIComponent(
      lines
    )}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-cacao/55 backdrop-blur-xs"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      <div
        className="w-full max-w-md h-full bg-linen shadow-2xl flex flex-col border-l border-sand"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-sand bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-soft text-forest flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-cacao leading-tight">
                {step === 'success'
                  ? '¡Pedido Registrado!'
                  : step === 'form'
                  ? 'Confirmar Pedido'
                  : 'Mi Carrito de Pedido'}
              </h2>
              <p className="text-xs text-earth">
                {step === 'success'
                  ? 'Sin pagos en línea'
                  : `${cartCount} ${cartCount === 1 ? 'producto' : 'productos'} seleccionados`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-xl hover:bg-parchment text-earth flex items-center justify-center cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {step === 'success' && confirmedOrder ? (
            <div className="space-y-5 py-3">
              <div className="rounded-3xl bg-forest-soft border border-forest/20 p-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-forest mx-auto" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-forest">
                    Código de referencia
                  </p>
                  <p className="text-3xl font-display font-bold text-forest mt-0.5">
                    {confirmedOrder.codigoPedido}
                  </p>
                </div>
                <p className="text-sm text-cacao/85 leading-relaxed">
                  Tu pedido fue registrado correctamente en el panel de{' '}
                  <strong>{organization.nombre}</strong>. Te contactaremos al{' '}
                  <strong>{confirmedOrder.clienteTelefono}</strong> para coordinar entrega y pago.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-sand p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-cacao">Resumen del pedido</h3>
                <ul className="divide-y divide-sand/60 text-sm">
                  {confirmedOrder.items.map((item) => (
                    <li
                      key={item.productoId}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-cacao">
                        <strong>{item.cantidad}×</strong> {item.nombre}
                      </span>
                      <span className="font-semibold text-forest">
                        ${(item.precio * item.cantidad).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-sand flex items-center justify-between font-bold">
                  <span className="text-earth text-sm">Total referencial</span>
                  <span className="text-lg text-forest">
                    ${confirmedOrder.subtotalReferencial.toFixed(2)}
                  </span>
                </div>
              </div>

              <a
                href={buildWhatsAppLink(confirmedOrder)}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-forest hover:bg-forest-light text-white font-bold text-sm shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar copia por WhatsApp (opcional)
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="w-full px-5 py-3 rounded-2xl bg-parchment hover:bg-sand text-cacao font-semibold text-sm transition-colors cursor-pointer"
              >
                Seguir explorando el catálogo
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-14 px-4 space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-parchment flex items-center justify-center text-earth">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-xl text-cacao">
                Tu carrito está vacío
              </h3>
              <p className="text-sm text-earth max-w-xs">
                Explora las categorías artesanales y toca <strong>“+ Agregar”</strong> en los productos que desees pedir.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 px-5 py-2.5 rounded-2xl bg-terracotta text-white font-bold text-sm hover:bg-terracotta-dark transition-colors cursor-pointer"
              >
                Ver productos
              </button>
            </div>
          ) : step === 'cart' ? (
            <>
              {/* Aviso explícito sin pago */}
              <div className="rounded-2xl bg-honey-soft border border-honey/35 p-3.5 flex gap-2.5">
                <AlertCircle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
                <p className="text-xs text-cacao leading-relaxed">
                  <strong>Sin pagos en línea:</strong> Esta aplicación no solicita tarjeta ni realiza cobros. Coordinamos el pago y la entrega directamente contigo.
                </p>
              </div>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.productoId}
                    className="flex gap-3 p-3 rounded-2xl bg-white border border-sand"
                  >
                    <img
                      src={item.imagenUrl}
                      alt={item.nombre}
                      className="w-18 h-18 rounded-xl object-cover shrink-0 bg-parchment"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm text-cacao leading-snug line-clamp-2">
                          {item.nombre}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productoId)}
                          className="text-earth hover:text-terracotta p-1 cursor-pointer"
                          aria-label={`Eliminar ${item.nombre}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-earth mt-0.5">{item.unidad}</p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 bg-parchment rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productoId, -1)}
                            className="w-7 h-7 rounded-lg bg-white text-cacao flex items-center justify-center shadow-2xs cursor-pointer"
                            aria-label="Restar"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productoId, 1)}
                            className="w-7 h-7 rounded-lg bg-white text-cacao flex items-center justify-center shadow-2xs cursor-pointer"
                            aria-label="Sumar"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-extrabold text-forest text-sm">
                          ${(item.precio * item.cantidad).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <form id="order-confirm-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-2xl bg-honey-soft border border-honey/35 p-3.5 text-xs text-cacao leading-relaxed">
                <strong>Importante:</strong> No se realiza ningún cobro en esta pantalla. Solo registramos tus datos para coordinar la entrega y el pago directamente con {organization.nombre}.
              </div>

              {error && (
                <div className="rounded-xl bg-terracotta-soft border border-terracotta/30 px-3.5 py-2.5 text-xs font-semibold text-terracotta-dark">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  value={form.clienteNombre}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, clienteNombre: e.target.value }))
                  }
                  placeholder="Ej. María José Herrera"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                  Teléfono o WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={form.clienteTelefono}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, clienteTelefono: e.target.value }))
                  }
                  placeholder="Ej. 099 123 4567"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                  Modalidad preferida
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['Retiro en finca', 'Entrega a coordinar'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, modalidadEntrega: mode }))
                      }
                      className={`px-3 py-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        form.modalidadEntrega === mode
                          ? 'bg-forest text-white border-forest shadow-xs'
                          : 'bg-white text-cacao border-sand hover:bg-parchment'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                  Dirección o nota adicional
                </label>
                <textarea
                  rows={3}
                  value={form.direccionONota}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, direccionONota: e.target.value }))
                  }
                  placeholder="Horario sugerido, referencia de dirección o comentarios sobre tu pedido..."
                  className="w-full px-4 py-3 rounded-xl bg-white border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest resize-none"
                />
              </div>
            </form>
          )}
        </div>

        {/* Pie del carrito */}
        {cart.length > 0 && step !== 'success' && (
          <div className="p-5 bg-white border-t border-sand space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-earth">
                Subtotal referencial
              </span>
              <span className="text-2xl font-extrabold text-forest">
                ${cartSubtotal.toFixed(2)}
              </span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('form')}
                className="w-full py-4 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-base shadow-md active:scale-[0.99] transition-all cursor-pointer"
              >
                Continuar con mi pedido
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3.5 rounded-2xl bg-parchment hover:bg-sand text-cacao font-bold text-sm cursor-pointer"
                >
                  Volver
                </button>
                <button
                  type="submit"
                  form="order-confirm-form"
                  disabled={submitting}
                  className="flex-1 py-3.5 rounded-2xl bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-bold text-sm shadow-md cursor-pointer"
                >
                  {submitting ? 'Enviando pedido...' : 'Enviar pedido (sin pago)'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
