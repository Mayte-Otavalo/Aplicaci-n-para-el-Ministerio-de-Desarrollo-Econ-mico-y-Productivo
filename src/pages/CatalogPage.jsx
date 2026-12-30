import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Leaf,
  MapPin,
  Minus,
  Palette,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  WifiOff,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CatalogHeader } from '../components/CatalogHeader';
import { ProductModal } from '../components/ProductModal';
import { CartDrawer } from '../components/CartDrawer';
import { BrandMark } from '../components/BrandMark';

export function CatalogPage() {
  const {
    organization,
    categories,
    products,
    dataLoading,
    isOnline,
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQuantity,
  } = useStore();

  const [activeCategory, setActiveCategory] = useState('all'); // 'all' | 'featured' | categoryId
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const activeCategories = useMemo(
    () =>
      categories
        .filter((c) => c.activa)
        .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0)),
    [categories]
  );

  // Si una categoría activa se oculta o elimina desde el panel admin, volver a "Todos"
  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      activeCategory !== 'featured' &&
      !activeCategories.some((c) => c.id === activeCategory)
    ) {
      setActiveCategory('all');
    }
  }, [activeCategory, activeCategories]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const visibleCatalogProducts = useMemo(() => {
    const activeCatSet = new Set(activeCategories.map((c) => c.id));
    return products.filter((prod) => activeCatSet.has(prod.categoriaId));
  }, [products, activeCategories]);

  const featuredCount = useMemo(
    () =>
      visibleCatalogProducts.filter((prod) => prod.destacado && prod.disponible)
        .length,
    [visibleCatalogProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleCatalogProducts.filter((prod) => {
      if (onlyAvailable && !prod.disponible) return false;

      const matchesCat =
        activeCategory === 'all'
          ? true
          : activeCategory === 'featured'
          ? Boolean(prod.destacado)
          : prod.categoriaId === activeCategory;

      const matchesSearch =
        !q ||
        (prod.nombre || '').toLowerCase().includes(q) ||
        (prod.descripcion || '').toLowerCase().includes(q) ||
        (prod.unidad || '').toLowerCase().includes(q) ||
        (prod.etiquetaArtesanal || '').toLowerCase().includes(q) ||
        (categoryMap[prod.categoriaId]?.nombre || '').toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    });
  }, [
    visibleCatalogProducts,
    onlyAvailable,
    activeCategory,
    searchQuery,
    categoryMap,
  ]);

  const getItemQuantity = (productId) => {
    const found = cart.find((i) => i.productoId === productId);
    return found ? found.cantidad : 0;
  };

  const triggerAddedToast = (product, qty = 1) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({
      productName: product.nombre,
      qty,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const handleQuickAdd = (product) => {
    if (!product.disponible) return;
    addToCart(product, 1);
    triggerAddedToast(product, 1);
  };

  const currentCategoryObj =
    activeCategory !== 'all' && activeCategory !== 'featured'
      ? categoryMap[activeCategory]
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-linen artisan-grain">
      <CatalogHeader onOpenCart={() => setCartOpen(true)} />

      {!isOnline && (
        <div
          role="status"
          className="bg-cacao text-linen px-4 py-2.5 text-xs sm:text-sm font-semibold text-center flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 text-honey shrink-0" />
          <span>
            Sin conexión a internet. Puedes seguir explorando el catálogo; al recuperar señal podrás enviar tu pedido.
          </span>
        </div>
      )}

      {/* HERO ARTESANAL — PORTADA E IDENTIDAD PÚBLICA (PASO 4.1) */}
      <section className="relative overflow-hidden bg-forest text-white">
        <div className="absolute inset-0">
          <img
            src="/images/hero-finca.jpg"
            alt={`Mesa artesanal de ${organization.nombre}`}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/88 to-forest/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest via-transparent to-transparent" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-honey-soft text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-honey" />
              Hecho a mano • {organization.entidadRespaldo}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-[1.08] tracking-tight text-white">
              Sabores artesanales directo del campo a tu mesa.
            </h1>

            <p className="text-base sm:text-lg text-linen/90 leading-relaxed max-w-xl">
              {organization.descripcion}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalogo-productos"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm sm:text-base shadow-lg transition-all active:scale-[0.98]"
              >
                Explorar catálogo
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#nuestra-historia"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-base backdrop-blur-xs transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Nuestra historia
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-linen/80 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5 text-honey" />
                Sin registro obligatorio
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5 text-honey" />
                Sin pagos en línea — coordinación directa
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* BARRA TÁCTIL DE CATEGORÍAS ESTILO AUTOSERVICIO / KIOSCO (PASO 4.2 — REQ-01) */}
      <section
        id="catalogo-productos"
        className="sticky top-18 z-30 bg-linen/95 backdrop-blur-md border-b border-sand shadow-2xs"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Categorías del catálogo"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                onClick={() => setActiveCategory('all')}
                className={`shrink-0 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-forest text-white shadow-sm'
                    : 'bg-white text-cacao border border-sand hover:bg-parchment'
                }`}
              >
                Todos{' '}
                <span
                  className={`ml-1 text-xs ${
                    activeCategory === 'all' ? 'text-linen/80' : 'text-earth'
                  }`}
                >
                  ({visibleCatalogProducts.length})
                </span>
              </button>

              {featuredCount > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === 'featured'}
                  onClick={() => setActiveCategory('featured')}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                    activeCategory === 'featured'
                      ? 'bg-terracotta text-white shadow-sm'
                      : 'bg-honey-soft text-cacao border border-honey/40 hover:bg-honey/20'
                  }`}
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  Destacados
                  <span
                    className={`text-xs ${
                      activeCategory === 'featured'
                        ? 'text-white/85'
                        : 'text-earth'
                    }`}
                  >
                    ({featuredCount})
                  </span>
                </button>
              )}

              {activeCategories.map((cat) => {
                const count = visibleCatalogProducts.filter(
                  (p) => p.categoriaId === cat.id
                ).length;
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-forest text-white shadow-sm'
                        : 'bg-white text-cacao border border-sand hover:bg-parchment'
                    }`}
                  >
                    {cat.nombre}{' '}
                    <span
                      className={`ml-1 text-xs ${
                        isSelected ? 'text-linen/80' : 'text-earth'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative sm:w-64 shrink-0">
              <Search className="w-4 h-4 text-earth absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar producto artesanal..."
                aria-label="Buscar producto artesanal"
                className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white border border-sand text-sm text-cacao placeholder:text-earth/70 focus:outline-none focus:ring-2 focus:ring-forest/25 focus:border-forest"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-earth hover:bg-parchment cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CUADRÍCULA DE PRODUCTOS ESTILO KIOSCO (REQ-01, REQ-02) */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {/* Banner claro recordando que el pago se coordina fuera de la app (Paso 6.2) */}
        <div className="mb-6 rounded-2xl bg-honey-soft/90 border border-honey/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-cacao">
          <span className="inline-flex items-start sm:items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-terracotta shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Sin cobros en línea:</strong> arma tu pedido gratis aquí y coordina la entrega y el pago directamente con{' '}
              <strong>{organization.nombre}</strong>.
            </span>
          </span>
          <a
            href="#nuestra-historia"
            className="text-xs font-bold text-forest underline shrink-0 self-start sm:self-auto"
          >
            ¿Cómo funciona?
          </a>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">
              Selección rápida estilo autoservicio
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-cacao mt-0.5">
              {activeCategory === 'all'
                ? 'Todos los productos artesanales'
                : activeCategory === 'featured'
                ? 'Recomendados de la finca'
                : currentCategoryObj?.nombre}
            </h2>
            {currentCategoryObj?.descripcionCorta && (
              <p className="text-sm text-earth mt-1">
                {currentCategoryObj.descripcionCorta}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-sand text-xs font-bold text-cacao cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 accent-forest rounded"
              />
              Solo disponibles
            </label>
            <span className="text-xs font-semibold text-earth">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'producto' : 'productos'}
            </span>
          </div>
        </div>

        {dataLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-3xl bg-white border border-sand overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-parchment" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-28 bg-parchment rounded-full" />
                  <div className="h-6 w-3/4 bg-parchment rounded-xl" />
                  <div className="h-4 w-full bg-parchment rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-white border border-sand p-8 sm:p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-parchment text-earth flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <p className="font-display font-bold text-xl text-cacao">
              {searchQuery.trim()
                ? `No encontramos resultados para “${searchQuery.trim()}”`
                : onlyAvailable
                ? 'No hay productos disponibles con este filtro'
                : currentCategoryObj
                ? `Aún no hay productos en ${currentCategoryObj.nombre}`
                : 'No encontramos productos con ese filtro'}
            </p>
            <p className="text-sm text-earth max-w-md mx-auto">
              {searchQuery.trim()
                ? 'Revisa la ortografía o prueba buscando por nombre o categoría artesanal.'
                : onlyAvailable
                ? 'Puedes desactivar el filtro “Solo disponibles” o explorar otras categorías del catálogo.'
                : 'Explora las demás categorías artesanales mientras actualizamos esta sección.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
                setOnlyAvailable(false);
              }}
              className="mt-2 px-5 py-2.5 rounded-2xl bg-forest hover:bg-forest-light text-white text-sm font-bold cursor-pointer"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const qtyInCart = getItemQuantity(product.id);
              const catName =
                categoryMap[product.categoriaId]?.nombre || 'Artesanal';

              return (
                <article
                  key={product.id}
                  className={`group flex flex-col bg-white rounded-3xl border overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ${
                    qtyInCart > 0
                      ? 'border-forest/45 ring-2 ring-forest/10'
                      : 'border-sand'
                  }`}
                >
                  {/* Fotografía clickeable */}
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="relative aspect-square w-full overflow-hidden bg-parchment text-left cursor-pointer focus:outline-none"
                  >
                    <img
                      src={product.imagenUrl || '/images/prod-cacao.jpg'}
                      alt={product.nombre}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = '/images/prod-cacao.jpg';
                      }}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                        !product.disponible ? 'grayscale opacity-70' : ''
                      }`}
                    />
                    <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/92 backdrop-blur-xs text-forest text-[11px] font-bold shadow-xs">
                        {catName}
                      </span>

                      <div className="flex flex-col items-end gap-1.5">
                        {!product.disponible ? (
                          <span className="px-3 py-1 rounded-full bg-cacao/85 text-white text-[11px] font-bold">
                            Agotado
                          </span>
                        ) : (
                          <>
                            {product.destacado && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-terracotta text-white text-[10px] font-bold shadow-xs">
                                <Star className="w-3 h-3 fill-current" />
                                Destacado
                              </span>
                            )}
                            {product.etiquetaArtesanal && (
                              <span className="px-2.5 py-1 rounded-full bg-honey-soft/95 text-cacao text-[11px] font-bold shadow-xs">
                                {product.etiquetaArtesanal}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {qtyInCart > 0 && (
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest text-white text-xs font-extrabold shadow-md">
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {qtyInCart} en tu pedido
                      </span>
                    )}
                  </button>

                  {/* Información de tarjeta */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-earth mb-1">
                      <Store className="w-3.5 h-3.5 text-terracotta" />
                      {product.organizacionNombre}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="text-left focus:outline-none cursor-pointer"
                    >
                      <h3 className="font-display font-bold text-xl text-cacao group-hover:text-forest transition-colors leading-snug">
                        {product.nombre}
                      </h3>
                    </button>

                    <p className="text-xs font-medium text-earth mt-0.5">
                      {product.unidad}
                    </p>

                    <p className="text-sm text-earth/95 leading-relaxed mt-2.5 line-clamp-2 flex-1">
                      {product.descripcion}
                    </p>

                    <div className="mt-4 pt-4 border-t border-sand/70 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-earth">
                          Precio
                        </span>
                        <span className="text-2xl font-extrabold text-forest">
                          ${Number(product.precio || 0).toFixed(2)}
                        </span>
                      </div>

                      {!product.disponible ? (
                        <span className="px-4 py-2.5 rounded-2xl bg-parchment text-earth text-xs font-bold">
                          No disponible
                        </span>
                      ) : qtyInCart > 0 ? (
                        <div className="inline-flex items-center gap-2 bg-forest-soft border border-forest/20 rounded-2xl p-1">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, -1)}
                            className="w-9 h-9 rounded-xl bg-white text-forest flex items-center justify-center shadow-2xs hover:bg-parchment cursor-pointer"
                            aria-label={`Quitar uno de ${product.nombre}`}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-7 text-center text-sm font-extrabold text-forest">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, 1)}
                            className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center shadow-2xs hover:bg-forest-light cursor-pointer"
                            aria-label={`Agregar otro de ${product.nombre}`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm shadow-sm active:scale-[0.97] transition-all cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Agregar
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-forest hover:bg-forest-soft transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Ver ficha e historia de origen
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* SECCIÓN NUESTRA HISTORIA (REQ-03) */}
      <section
        id="nuestra-historia"
        className="bg-parchment border-y border-sand py-14 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-soft text-forest text-xs font-bold uppercase tracking-wider">
                <Leaf className="w-3.5 h-3.5" />
                Origen y propósito
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-forest leading-tight">
                Nuestra Historia: {organization.nombre}
              </h2>
              <p className="text-base text-cacao/90 leading-relaxed">
                {organization.historia}
              </p>
              <div className="rounded-2xl bg-white border border-sand p-4 text-sm text-earth leading-relaxed">
                <strong className="text-forest">Cómo funcionan los pedidos:</strong>{' '}
                {organization.notaEntregaPago}
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              {organization.pilares.map((pilar, idx) => (
                <div
                  key={pilar.titulo}
                  className="rounded-2xl bg-white border border-sand p-5 shadow-2xs flex gap-4 items-start"
                >
                  <div className="w-10 h-10 rounded-xl bg-terracotta-soft text-terracotta font-display font-bold text-lg flex items-center justify-center shrink-0">
                    0{idx + 1}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-cacao">
                      {pilar.titulo}
                    </h3>
                    <p className="text-sm text-earth mt-1 leading-relaxed">
                      {pilar.texto}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl bg-white border border-sand p-4 flex items-center gap-3">
              <Phone className="w-5 h-5 text-terracotta shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
                  Contacto directo
                </p>
                <p className="text-sm font-bold text-cacao">
                  {organization.telefonoContacto}
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-sand p-4 flex items-center gap-3">
              <Clock className="w-5 h-5 text-terracotta shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
                  Horario de atención
                </p>
                <p className="text-sm font-bold text-cacao">
                  {organization.horarioAtencion}
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-sand p-4 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-terracotta shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
                  Ubicación
                </p>
                <p className="text-sm font-bold text-cacao line-clamp-1">
                  {organization.ubicacion}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PIE DE PÁGINA */}
      <footer className="bg-forest text-linen/90 py-10 pb-28 sm:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandMark light size="sm" />
            <p className="text-xs text-linen/70 max-w-md">
              Piloto operativo en conjunto con el {organization.entidadRespaldo}. Plataforma web gratuita ($0 USD) sin pasarelas de pago.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <Link
              to="/diseno"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <Palette className="w-3.5 h-3.5 text-honey" />
              Guía de Diseño & Paleta
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-honey" />
              Acceso Panel Administrador
            </Link>
          </div>
        </div>
      </footer>

      {/* TOAST DE CONFIRMACIÓN AL AGREGAR PRODUCTO */}
      {toast && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-22 sm:bottom-22 left-4 right-4 sm:left-auto sm:right-6 z-40 sm:max-w-sm"
        >
          <div className="rounded-2xl bg-forest text-white px-4 py-3 shadow-xl border border-white/15 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold min-w-0">
              <CheckCircle2 className="w-4 h-4 text-honey shrink-0" />
              <span className="truncate">
                +{toast.qty} {toast.productName}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setToast(null);
                setCartOpen(true);
              }}
              className="shrink-0 text-xs font-extrabold text-honey-soft underline hover:text-white cursor-pointer"
            >
              Ver pedido
            </button>
          </div>
        </div>
      )}

      {/* BARRA FLOTANTE INFERIOR DE CARRITO (ESTILO KIOSCO — REQ-04) */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 sm:left-auto sm:right-6 sm:w-auto">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center gap-4 px-5 py-4 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold shadow-xl active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/20 text-xs font-extrabold">
                {cartCount}
              </span>
              <ShoppingBag className="w-4 h-4" />
              <span className="text-sm">Ver mi pedido</span>
            </span>
            <span className="text-base font-extrabold border-l border-white/25 pl-4">
              ${cartSubtotal.toFixed(2)}
            </span>
          </button>
        </div>
      )}

      {/* MODAL DETALLE DE PRODUCTO (PASO 4.3) */}
      <ProductModal
        product={selectedProduct}
        categoryName={
          selectedProduct
            ? categoryMap[selectedProduct.categoriaId]?.nombre || ''
            : ''
        }
        onClose={() => setSelectedProduct(null)}
        onAdded={(prod, qty) => triggerAddedToast(prod, qty)}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* DRAWER CARRITO DE COMPRAS SIN PAGOS (PASO 4.4) */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
