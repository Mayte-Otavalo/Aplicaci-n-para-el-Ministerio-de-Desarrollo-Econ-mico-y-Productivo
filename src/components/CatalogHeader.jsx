import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useStore } from '../context/StoreContext';

export function CatalogHeader({ onOpenCart }) {
  const { cartCount, cartSubtotal } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-linen/95 backdrop-blur-md border-b border-sand">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
        <Link to="/catalogo" className="focus:outline-none min-w-0">
          <BrandMark />
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-semibold text-earth"
        >
          <a
            href="#catalogo-productos"
            className="inline-flex items-center gap-1.5 hover:text-forest transition-colors"
          >
            <Store className="w-4 h-4 text-terracotta" />
            Catálogo
          </a>
          <a
            href="#nuestra-historia"
            className="inline-flex items-center gap-1.5 hover:text-forest transition-colors"
          >
            <BookOpen className="w-4 h-4 text-terracotta" />
            Nuestra Historia
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-earth hover:text-forest hover:bg-parchment transition-colors"
            title="Acceso privado al Panel Administrador"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-2xl bg-forest text-white text-sm font-bold shadow-sm hover:bg-forest-light active:scale-[0.98] transition-all cursor-pointer"
            aria-label={`Abrir mi pedido (${cartCount} productos)`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">
              {cartCount > 0 ? `$${cartSubtotal.toFixed(2)}` : 'Mi Pedido'}
            </span>
            <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-terracotta text-white text-xs font-extrabold">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
