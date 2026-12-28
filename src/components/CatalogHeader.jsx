import { Link } from 'react-router-dom';
import { Palette, ShieldCheck, ShoppingBag } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useStore } from '../context/StoreContext';

export function CatalogHeader({ onOpenCart }) {
  const { cartCount } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-linen/92 backdrop-blur-md border-b border-sand">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
        <Link to="/catalogo" className="focus:outline-none">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-earth">
          <a
            href="#catalogo-productos"
            className="hover:text-forest transition-colors"
          >
            Catálogo
          </a>
          <a
            href="#nuestra-historia"
            className="hover:text-forest transition-colors"
          >
            Nuestra Historia
          </a>
          <Link
            to="/diseno"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-parchment text-cacao hover:bg-sand/70 transition-colors"
          >
            <Palette className="w-3.5 h-3.5 text-terracotta" />
            Guía Visual (S1)
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-earth hover:text-forest hover:bg-parchment transition-colors"
            title="Panel Administrador"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-forest text-white text-sm font-bold shadow-sm hover:bg-forest-light active:scale-[0.98] transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden xs:inline">Mi Pedido</span>
            <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-terracotta text-white text-xs font-extrabold">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
