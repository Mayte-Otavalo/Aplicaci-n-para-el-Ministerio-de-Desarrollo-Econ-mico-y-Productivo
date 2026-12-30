import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ProductModal({
  product,
  categoryName,
  onClose,
  onAdded,
  onOpenCart,
}) {
  const { cart, addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const existingInCart = cart.find((item) => item.productoId === product.id);
  const qtyInCart = existingInCart ? existingInCart.cantidad : 0;

  const handleAdd = () => {
    if (!product.disponible) return;
    addToCart(product, quantity);
    if (onAdded) onAdded(product, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-cacao/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${product.nombre}`}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-linen rounded-t-3xl sm:rounded-3xl shadow-2xl border border-sand"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Imagen principal */}
        <div className="relative aspect-16/10 sm:aspect-16/9 w-full overflow-hidden bg-parchment">
          <img
            src={product.imagenUrl || '/images/prod-cacao.jpg'}
            alt={product.nombre}
            onError={(e) => {
              e.currentTarget.src = '/images/prod-cacao.jpg';
            }}
            className={`w-full h-full object-cover ${
              !product.disponible ? 'grayscale opacity-75' : ''
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cacao/55 via-transparent to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-cacao shadow-md flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
            aria-label="Cerrar ficha"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest text-white text-xs font-bold shadow-sm">
              {categoryName || 'Artesanal'}
            </span>
            {product.destacado && product.disponible && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-terracotta text-white text-xs font-bold shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                Destacado
              </span>
            )}
            {product.etiquetaArtesanal && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-honey-soft text-cacao text-xs font-bold shadow-sm">
                {product.etiquetaArtesanal}
              </span>
            )}
            {!product.disponible && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cacao/90 text-white text-xs font-bold shadow-sm">
                Agotado temporalmente
              </span>
            )}
          </div>
        </div>

        {/* Contenido */}
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-earth mb-1">
                <Store className="w-3.5 h-3.5 text-terracotta" />
                {product.organizacionNombre}
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-cacao leading-tight">
                {product.nombre}
              </h2>
              <p className="text-sm text-earth mt-1">{product.unidad}</p>
            </div>

            <div className="sm:text-right shrink-0">
              <span className="block text-xs font-semibold text-earth uppercase tracking-wide">
                Precio referencial
              </span>
              <span className="text-3xl font-extrabold text-forest">
                ${Number(product.precio || 0).toFixed(2)}
              </span>
            </div>
          </div>

          {qtyInCart > 0 && (
            <div className="rounded-2xl bg-forest-soft border border-forest/20 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-forest">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Ya tienes <strong>{qtyInCart}</strong>{' '}
                {qtyInCart === 1 ? 'unidad' : 'unidades'} en tu pedido.
              </span>
              {onOpenCart && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                  className="shrink-0 font-bold text-forest underline hover:text-forest-light cursor-pointer"
                >
                  Ver carrito
                </button>
              )}
            </div>
          )}

          <p className="text-base text-cacao/90 leading-relaxed">
            {product.descripcion}
          </p>

          {/* Historia del producto (REQ-03) */}
          <div className="rounded-2xl bg-parchment border border-sand p-4 sm:p-5">
            <div className="flex items-center gap-2 text-forest font-bold text-sm mb-2">
              <BookOpen className="w-4 h-4 text-terracotta" />
              Historia de origen artesanal
            </div>
            <p className="text-sm text-earth leading-relaxed">
              {product.historiaProducto ||
                'Elaborado artesanalmente en pequeños lotes con ingredientes seleccionados.'}
            </p>
          </div>

          {/* Recordatorio sin pagos en línea */}
          <div className="flex items-center gap-2 text-xs text-earth">
            <AlertCircle className="w-4 h-4 text-terracotta shrink-0" />
            <span>
              Pedido sin pagos en línea: confirmas tu carrito y coordinamos entrega y pago directamente.
            </span>
          </div>

          {/* Controles de cantidad y agregar */}
          <div className="pt-3 border-t border-sand flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center justify-between sm:justify-center gap-4 px-4 py-2.5 rounded-2xl bg-white border border-sand">
              <button
                type="button"
                disabled={!product.disponible || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-xl bg-parchment text-cacao flex items-center justify-center hover:bg-sand disabled:opacity-40 transition-colors cursor-pointer"
                aria-label="Disminuir cantidad"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-lg font-extrabold text-cacao">
                {quantity}
              </span>
              <button
                type="button"
                disabled={!product.disponible || quantity >= 99}
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                className="w-9 h-9 rounded-xl bg-parchment text-cacao flex items-center justify-center hover:bg-sand disabled:opacity-40 transition-colors cursor-pointer"
                aria-label="Aumentar cantidad"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.disponible}
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-terracotta hover:bg-terracotta-dark disabled:bg-sand disabled:text-earth text-white font-bold text-base shadow-md active:scale-[0.99] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {product.disponible
                ? `${qtyInCart > 0 ? 'Sumar' : 'Agregar'} al pedido • $${(
                    Number(product.precio || 0) * quantity
                  ).toFixed(2)}`
                : 'Producto agotado temporalmente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
