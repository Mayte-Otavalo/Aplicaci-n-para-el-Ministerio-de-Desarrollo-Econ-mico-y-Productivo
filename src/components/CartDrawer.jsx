import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildBuyerOrderWhatsAppUrl } from '../utils/whatsapp';

export function CartDrawer({ open, onClose }) {
  const {
    cart,
    unavailableCartItems,
    cartCount,
    cartSubtotal,
    organization,
    isFirebaseConfigured,
    isOnline,
    updateCartQuantity,
    removeFromCart,
    removeUnavailableCartItems,
    clearCart,
    submitOrder,
  } = useStore();

  const [step, setStep] = useState('cart'); // 'cart' | 'form' | 'success'
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [touched, setTouched] = useState({ name: false, phone: false });
  const [form, setForm] = useState({
    clienteNombre: '',
    clienteTelefono: '',
    modalidadEntrega: 'Retiro en finca',
    direccionONota: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameTrimmed = form.clienteNombre.trim();
  const phoneDigits = form.clienteTelefono.replace(/\D/g, '');
  const nameHint =
    touched.name && nameTrimmed.length < 2
      ? 'Ingresa al menos 2 letras para identificarte.'
      : '';
  const phoneHint =
    touched.phone && phoneDigits.length < 7
      ? 'Ingresa un número válido con al menos 7 dígitos (ej. 099 123 4567).'
      : '';

  // Si el carrito se vacía estando en el formulario, regresar a la vista inicial
  useEffect(() => {
    if (cart.length === 0 && step === 'form') {
      setStep('cart');
      setError('');
    }
  }, [cart.length, step]);

  // Bloquear scroll del fondo y cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, step]);

  if (!open) return null;

  const hasUnavailable = unavailableCartItems.length > 0;
  const availableItemsCount = cart.filter((i) => i.disponible !== false).length;

  function handleClose() {
    setError('');
    setConfirmClear(false);
    setCopiedCode(false);
    if (step === 'success') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  }

  const handleCopyCode = () => {
    if (!confirmedOrder?.codigoPedido) return;
    navigator.clipboard?.writeText(confirmedOrder.codigoPedido);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleProceedToForm = () => {
    if (hasUnavailable) {
      setError(
        'Retira primero los productos marcados como no disponibles antes de continuar.'
      );
      return;
    }
    setError('');
    setConfirmClear(false);
    setStep('form');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true });
    const cleanName = form.clienteNombre.trim();
    const cleanPhone = form.clienteTelefono.trim();
    const digits = cleanPhone.replace(/\D/g, '');

    if (isFirebaseConfigured && !isOnline) {
      setError(
        'Parece que estás sin conexión a internet. Reconéctate para enviar tu pedido.'
      );
      return;
    }
    if (cleanName.length < 2) {
      setError('Por favor ingresa tu nombre completo (mínimo 2 letras).');
      return;
    }
    if (digits.length < 7 || cleanPhone.length > 30) {
      setError(
        'Ingresa un teléfono o WhatsApp válido (mínimo 7 dígitos, ej. 099 123 4567).'
      );
      return;
    }
    if (hasUnavailable) {
      setError(
        'Uno o más productos de tu carrito ya no están disponibles. Vuelve al carrito para retirarlos.'
      );
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const order = await submitOrder(form);
      setConfirmedOrder(order);
      setTouched({ name: false, phone: false });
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

  const buyerWhatsAppUrl = confirmedOrder
    ? buildBuyerOrderWhatsAppUrl(confirmedOrder, organization)
    : '';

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
                  : `${cartCount} ${cartCount === 1 ? 'unidad' : 'unidades'} en tu selección`}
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
            <div className="space-y-5 py-2">
              <div className="rounded-3xl bg-forest-soft border border-forest/20 p-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-forest mx-auto" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-forest">
                    Código de referencia
                  </p>
                  <div className="mt-1 inline-flex items-center gap-2">
                    <p className="text-3xl font-display font-bold text-forest">
                      {confirmedOrder.codigoPedido}
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-2 rounded-xl bg-white/80 hover:bg-white text-forest border border-forest/15 cursor-pointer"
                      title="Copiar código de pedido"
                      aria-label="Copiar código de pedido"
                    >
                      {copiedCode ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {copiedCode && (
                    <p className="text-[11px] font-bold text-forest mt-1">
                      Código copiado al portapapeles
                    </p>
                  )}
                </div>
                <p className="text-sm text-cacao/85 leading-relaxed">
                  Tu pedido fue registrado correctamente en el panel de{' '}
                  <strong>{organization.nombre}</strong>. Te contactaremos al{' '}
                  <strong>{confirmedOrder.clienteTelefono}</strong> para coordinar entrega y pago.
                </p>
                {confirmedOrder.emailAlertSent && (
                  <p className="text-xs font-semibold text-forest bg-white/75 rounded-xl px-3 py-1.5 inline-block">
                    Notificación enviada automáticamente al equipo de {organization.nombre}.
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-white border border-sand p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-cacao">
                    Resumen del pedido
                  </h3>
                  <span className="text-[11px] font-semibold text-earth">
                    {confirmedOrder.modalidadEntrega}
                  </span>
                </div>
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
                        ${(Number(item.precio) * item.cantidad).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-sand flex items-center justify-between font-bold">
                  <span className="text-earth text-sm">Total referencial</span>
                  <span className="text-lg text-forest">
                    ${Number(confirmedOrder.subtotalReferencial).toFixed(2)}
                  </span>
                </div>
              </div>

              {organization.horarioAtencion && (
                <div className="rounded-2xl bg-parchment border border-sand p-3.5 flex items-start gap-2.5 text-xs text-earth">
                  <Clock className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-cacao">
                      Horario de atención: {organization.horarioAtencion}
                    </p>
                    <p className="mt-0.5">
                      Contacto directo: {organization.telefonoContacto}
                    </p>
                  </div>
                </div>
              )}

              {buyerWhatsAppUrl && (
                <a
                  href={buyerWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-forest hover:bg-forest-light text-white font-bold text-sm shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar copia por WhatsApp (opcional)
                </a>
              )}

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

              {hasUnavailable && (
                <div className="rounded-2xl bg-terracotta-soft border border-terracotta/35 p-3.5 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs text-terracotta-dark font-semibold">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {unavailableCartItems.length === 1
                        ? '1 producto de tu carrito dejó de estar disponible.'
                        : `${unavailableCartItems.length} productos de tu carrito dejaron de estar disponibles.`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeUnavailableCartItems();
                      setError('');
                    }}
                    className="w-full py-2 rounded-xl bg-terracotta text-white text-xs font-bold hover:bg-terracotta-dark cursor-pointer"
                  >
                    Retirar productos no disponibles
                  </button>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-terracotta-soft border border-terracotta/30 px-3.5 py-2.5 text-xs font-semibold text-terracotta-dark">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between px-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-earth">
                  Productos seleccionados ({cart.length})
                </span>
                {confirmClear ? (
                  <span className="inline-flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setConfirmClear(false);
                        setError('');
                      }}
                      className="font-bold text-terracotta-dark underline cursor-pointer"
                    >
                      Sí, vaciar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="font-semibold text-earth cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="text-xs font-semibold text-earth hover:text-terracotta-dark cursor-pointer"
                  >
                    Vaciar carrito
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {cart.map((item) => {
                  const isUnavailable = item.disponible === false;
                  return (
                    <div
                      key={item.productoId}
                      className={`flex gap-3 p-3 rounded-2xl border ${
                        isUnavailable
                          ? 'bg-terracotta-soft/45 border-terracotta/35'
                          : 'bg-white border-sand'
                      }`}
                    >
                      <img
                        src={item.imagenUrl || '/images/prod-cacao.jpg'}
                        alt={item.nombre}
                        onError={(e) => {
                          e.currentTarget.src = '/images/prod-cacao.jpg';
                        }}
                        className={`w-18 h-18 rounded-xl object-cover shrink-0 bg-parchment ${
                          isUnavailable ? 'grayscale opacity-70' : ''
                        }`}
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

                        {isUnavailable ? (
                          <p className="text-xs font-bold text-terracotta-dark mt-1">
                            {item.motivoNoDisponible || 'No disponible actualmente.'}
                          </p>
                        ) : (
                          <>
                            <p className="text-xs text-earth mt-0.5">
                              {item.unidad} • ${Number(item.precio).toFixed(2)} c/u
                            </p>
                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="inline-flex items-center gap-2 bg-parchment rounded-xl p-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCartQuantity(item.productoId, -1)
                                  }
                                  className="w-7 h-7 rounded-lg bg-white text-cacao flex items-center justify-center shadow-2xs cursor-pointer"
                                  aria-label={`Restar uno de ${item.nombre}`}
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-6 text-center text-sm font-bold">
                                  {item.cantidad}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCartQuantity(item.productoId, 1)
                                  }
                                  className="w-7 h-7 rounded-lg bg-white text-cacao flex items-center justify-center shadow-2xs cursor-pointer"
                                  aria-label={`Sumar uno de ${item.nombre}`}
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <span className="font-extrabold text-forest text-sm">
                                ${(Number(item.precio) * item.cantidad).toFixed(2)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <form
              id="order-confirm-form"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {/* Resumen compacto visible antes de enviar */}
              <div className="rounded-2xl bg-white border border-sand p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-earth uppercase tracking-wide">
                  <span>Resumen ({cartCount} uds.)</span>
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="text-forest underline normal-case cursor-pointer"
                  >
                    Editar carrito
                  </button>
                </div>
                <ul className="space-y-1 text-xs text-cacao max-h-28 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <li
                      key={item.productoId}
                      className="flex justify-between gap-2"
                    >
                      <span className="truncate">
                        <strong>{item.cantidad}×</strong> {item.nombre}
                      </span>
                      <span className="font-bold text-forest shrink-0">
                        ${(Number(item.precio) * item.cantidad).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-honey-soft border border-honey/35 p-3.5 text-xs text-cacao leading-relaxed">
                <strong>Importante:</strong>{' '}
                {organization.notaEntregaPago ||
                  `No se realiza ningún cobro en esta pantalla. Solo registramos tus datos para coordinar la entrega y el pago directamente con ${organization.nombre}.`}
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-terracotta-soft border border-terracotta/30 px-3.5 py-2.5 text-xs font-semibold text-terracotta-dark"
                >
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
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  value={form.clienteNombre}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  onChange={(e) => {
                    if (error) setError('');
                    setForm((prev) => ({
                      ...prev,
                      clienteNombre: e.target.value,
                    }));
                  }}
                  placeholder="Ej. María José Herrera"
                  aria-invalid={Boolean(nameHint)}
                  className={`w-full px-4 py-3 rounded-xl bg-white border text-sm text-cacao focus:outline-none focus:ring-2 ${
                    nameHint
                      ? 'border-terracotta focus:ring-terracotta/25'
                      : 'border-sand focus:ring-forest/30 focus:border-forest'
                  }`}
                />
                {nameHint && (
                  <p className="text-[11px] font-semibold text-terracotta-dark mt-1">
                    {nameHint}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                  Teléfono o WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  minLength={7}
                  maxLength={30}
                  autoComplete="tel"
                  value={form.clienteTelefono}
                  onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                  onChange={(e) => {
                    if (error) setError('');
                    setForm((prev) => ({
                      ...prev,
                      clienteTelefono: e.target.value,
                    }));
                  }}
                  placeholder="Ej. 099 123 4567"
                  aria-invalid={Boolean(phoneHint)}
                  className={`w-full px-4 py-3 rounded-xl bg-white border text-sm text-cacao focus:outline-none focus:ring-2 ${
                    phoneHint
                      ? 'border-terracotta focus:ring-terracotta/25'
                      : 'border-sand focus:ring-forest/30 focus:border-forest'
                  }`}
                />
                {phoneHint && (
                  <p className="text-[11px] font-semibold text-terracotta-dark mt-1">
                    {phoneHint}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                  Modalidad preferida *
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
                  {form.modalidadEntrega === 'Entrega a coordinar'
                    ? 'Dirección de referencia y horario sugerido'
                    : 'Horario de retiro o nota adicional'}
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={form.direccionONota}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      direccionONota: e.target.value,
                    }))
                  }
                  placeholder={
                    form.modalidadEntrega === 'Entrega a coordinar'
                      ? 'Ej. Sector Centro, junto al parque principal. Preferencia en la tarde...'
                      : 'Ej. Paso el sábado cerca de las 10:00 AM...'
                  }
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
                disabled={availableItemsCount === 0 || hasUnavailable}
                onClick={handleProceedToForm}
                className="w-full py-4 rounded-2xl bg-terracotta hover:bg-terracotta-dark disabled:bg-sand disabled:text-earth text-white font-bold text-base shadow-md active:scale-[0.99] transition-all cursor-pointer"
              >
                {hasUnavailable
                  ? 'Retira los productos no disponibles'
                  : 'Continuar con mi pedido'}
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('cart');
                  }}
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
