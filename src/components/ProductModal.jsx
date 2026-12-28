import { useEffect, useState } from 'react';
import { BookOpen, Minus, Plus, ShoppingBag, Sparkles, Store, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ProductModal({ product, categoryName, onClose }) {
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    addToCart(product, quantity);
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
            src={product.imagenUrl}
            alt={product.nombre}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cacao/50 via-transparent to-transparent" />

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
              {categoryName}
            </span>
            {product.etiquetaArtesanal && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-honey-soft text-cacao text-xs font-bold shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-honey" />
                {product.etiquetaArtesanal}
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
                ${product.precio.toFixed(2)}
              </span>
            </div>
          </div>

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
              {product.historiaProducto}
            </p>
          </div>

          {/* Controles de cantidad y agregar */}
          <div className="pt-2 border-t border-sand flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center justify-between sm:justify-center gap-4 px-4 py-2.5 rounded-2xl bg-white border border-sand">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-xl bg-parchment text-cacao flex items-center justify-center hover:bg-sand transition-colors cursor-pointer"
                aria-label="Disminuir cantidad"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-lg font-extrabold text-cacao">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-9 h-9 rounded-xl bg-parchment text-cacao flex items-center justify-center hover:bg-sand transition-colors cursor-pointer"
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
                ? `Agregar al carrito • $${(product.precio * quantity).toFixed(2)}`
                : 'Producto agotado temporalmente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
