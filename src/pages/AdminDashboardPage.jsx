import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  BookOpen,
  Check,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Plus,
  QrCode,
  RotateCcw,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useStore } from '../context/StoreContext';
import {
  getPublicCatalogUrl,
  isCloudinaryConfigured,
  isFirebaseConfigured,
} from '../services/config';

const TABS = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
  { id: 'pedidos', label: 'Pedidos Recibidos', icon: ClipboardList },
  { id: 'productos', label: 'Productos', icon: Package },
  { id: 'categorias', label: 'Categorías', icon: FolderKanban },
  { id: 'perfil', label: 'Perfil e Historia', icon: BookOpen },
  { id: 'qr', label: 'Código QR y URL', icon: QrCode },
];

const SAMPLE_IMAGES = [
  { label: 'Cacao artesanal', url: '/images/prod-cacao.jpg' },
  { label: 'Café de altura', url: '/images/prod-cafe.jpg' },
  { label: 'Miel pura', url: '/images/prod-miel.jpg' },
  { label: 'Mermelada casera', url: '/images/prod-mermelada.jpg' },
  { label: 'Queso fresco', url: '/images/prod-queso.jpg' },
  { label: 'Pan y bizcochos', url: '/images/prod-pan.jpg' },
];

export function AdminDashboardPage() {
  const {
    organization,
    categories,
    products,
    orders,
    updateOrderStatus,
    toggleProductAvailability,
    addDemoProduct,
    addDemoCategory,
    toggleCategoryActive,
    updateOrganization,
    resetDemoData,
    logoutAdmin,
  } = useStore();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('resumen');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const qrWrapperRef = useRef(null);

  // Formularios rápidos de demostración
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newProd, setNewProd] = useState({
    nombre: '',
    categoriaId: categories[0]?.id || '',
    precio: '',
    unidad: '',
    descripcion: '',
    historiaProducto: '',
    etiquetaArtesanal: 'Hecho a mano',
    imagenUrl: '/images/prod-cacao.jpg',
  });
  const [orgForm, setOrgForm] = useState({
    nombre: organization.nombre,
    descripcion: organization.descripcion,
    historia: organization.historia,
    telefonoContacto: organization.telefonoContacto,
    horarioAtencion: organization.horarioAtencion,
    notaEntregaPago: organization.notaEntregaPago,
  });

  const publicUrl = getPublicCatalogUrl();
  const newOrdersCount = orders.filter((o) => o.estado === 'Nuevo').length;
  const activeProductsCount = products.filter((p) => p.disponible).length;

  const flashNotice = (msg) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(publicUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleDownloadQrPng = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = 'QR_Finca_Villa_Bonita_Catalogo.png';
    link.click();
    flashNotice('Código QR descargado en PNG de alta resolución.');
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addDemoCategory(newCatName, newCatDesc);
    setNewCatName('');
    setNewCatDesc('');
    flashNotice('Categoría agregada en el prototipo.');
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProd.nombre.trim() || !newProd.precio) return;
    addDemoProduct({
      ...newProd,
      categoriaId: newProd.categoriaId || categories[0]?.id,
    });
    setNewProd({
      nombre: '',
      categoriaId: categories[0]?.id || '',
      precio: '',
      unidad: '',
      descripcion: '',
      historiaProducto: '',
      etiquetaArtesanal: 'Hecho a mano',
      imagenUrl: '/images/prod-cacao.jpg',
    });
    flashNotice('Producto artesanal agregado y visible en /catalogo.');
  };

  const handleSaveOrg = (e) => {
    e.preventDefault();
    updateOrganization(orgForm);
    flashNotice('Perfil e historia actualizados en el catálogo público.');
  };

  const statusBadge = (estado) => {
    if (estado === 'Nuevo')
      return 'bg-terracotta-soft text-terracotta-dark border-terracotta/30';
    if (estado === 'En revisión')
      return 'bg-honey-soft text-cacao border-honey/40';
    return 'bg-forest-soft text-forest border-forest/25';
  };

  return (
    <div className="min-h-screen bg-linen flex">
      {/* SIDEBAR ESCRITORIO */}
      <aside className="hidden lg:flex lg:flex-col w-72 bg-forest text-white p-5 justify-between shrink-0 sticky top-0 h-screen">
        <div className="space-y-7">
          <BrandMark light size="sm" />

          <nav className="space-y-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-forest shadow-sm'
                      : 'text-linen/85 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </span>
                  {tab.id === 'pedidos' && newOrdersCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-terracotta text-white text-xs font-extrabold">
                      {newOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-white/15">
          <Link
            to="/catalogo"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-bold text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Abrir catálogo público
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-linen/80 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* DRAWER MÓVIL */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-cacao/60 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-forest text-white p-5 flex flex-col justify-between h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <BrandMark light size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold cursor-pointer ${
                        active
                          ? 'bg-white text-forest'
                          : 'text-linen/85 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      )}

      {/* ÁREA PRINCIPAL */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sand px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-parchment text-cacao cursor-pointer"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display font-bold text-lg sm:text-xl text-cacao leading-tight">
                {TABS.find((t) => t.id === activeTab)?.label}
              </h1>
              <p className="text-[11px] font-semibold text-earth">
                Semana 1 • Prototipo interactivo ($0 USD)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                flashNotice('Datos de demostración restablecidos.');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-parchment hover:bg-sand text-xs font-semibold text-earth cursor-pointer"
              title="Restablecer datos de muestra"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar demo
            </button>
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-terracotta text-white text-xs font-bold hover:bg-terracotta-dark"
            >
              Ver catálogo
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-5xl w-full mx-auto space-y-6">
          {savedNotice && (
            <div className="rounded-2xl bg-forest-soft border border-forest/25 px-4 py-3 text-sm font-semibold text-forest flex items-center gap-2">
              <Check className="w-4 h-4" />
              {savedNotice}
            </div>
          )}

          {/* TAB: RESUMEN */}
          {activeTab === 'resumen' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-white border border-sand p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-earth">
                    Pedidos nuevos
                  </p>
                  <p className="text-3xl font-extrabold text-terracotta mt-1">
                    {newOrdersCount}
                  </p>
                  <p className="text-xs text-earth mt-1">
                    {orders.length} registrados en total
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-sand p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-earth">
                    Productos activos
                  </p>
                  <p className="text-3xl font-extrabold text-forest mt-1">
                    {activeProductsCount}
                  </p>
                  <p className="text-xs text-earth mt-1">
                    De {products.length} cargados
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-sand p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-earth">
                    Categorías
                  </p>
                  <p className="text-3xl font-extrabold text-cacao mt-1">
                    {categories.filter((c) => c.activa).length}
                  </p>
                  <p className="text-xs text-earth mt-1">Visibles en catálogo</p>
                </div>
                <div className="rounded-2xl bg-white border border-sand p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-earth">
                    Costo mensual
                  </p>
                  <p className="text-3xl font-extrabold text-forest mt-1">$0</p>
                  <p className="text-xs text-earth mt-1">Capas gratuitas</p>
                </div>
              </div>

              <div className="rounded-3xl bg-white border border-sand p-6 space-y-4">
                <h2 className="font-display font-bold text-xl text-cacao">
                  Estado de Conexión de Servicios Gratuitos ($0 USD)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-4 rounded-2xl bg-linen border border-sand flex items-center justify-between">
                    <div>
                      <p className="font-bold text-cacao">Frontend React + Vite + Tailwind</p>
                      <p className="text-xs text-earth">Paso 1.5 — Semana 1</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-forest-soft text-forest text-xs font-bold">
                      Activo
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-linen border border-sand flex items-center justify-between">
                    <div>
                      <p className="font-bold text-cacao">Generador QR local (sin caducidad)</p>
                      <p className="text-xs text-earth">Vista previa lista • Final Semana 5</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-forest-soft text-forest text-xs font-bold">
                      Operativo
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-linen border border-sand flex items-center justify-between">
                    <div>
                      <p className="font-bold text-cacao">Firebase Auth + Cloud Firestore</p>
                      <p className="text-xs text-earth">Plan Spark — Conectar en Semana 2</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-honey-soft text-cacao text-xs font-bold">
                      {isFirebaseConfigured ? 'Conectado' : 'Modo demo local'}
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-linen border border-sand flex items-center justify-between">
                    <div>
                      <p className="font-bold text-cacao">Cloudinary (fotos &lt; 200 KB)</p>
                      <p className="text-xs text-earth">Plan Free — Conectar en Semana 3</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-honey-soft text-cacao text-xs font-bold">
                      {isCloudinaryConfigured ? 'Conectado' : 'Imágenes locales'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PEDIDOS */}
          {activeTab === 'pedidos' && (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl bg-white border border-sand p-5 sm:p-6 space-y-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-display font-bold text-xl text-forest">
                          {order.codigoPedido}
                        </span>
                        <span
                          className={`px-3 py-0.5 rounded-full text-xs font-bold border ${statusBadge(
                            order.estado
                          )}`}
                        >
                          {order.estado}
                        </span>
                      </div>
                      <p className="text-xs text-earth mt-1">
                        {order.creadoEn} • {order.modalidadEntrega}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.estado}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="px-3 py-2 rounded-xl bg-parchment border border-sand text-xs font-bold text-cacao cursor-pointer"
                      >
                        <option value="Nuevo">Nuevo</option>
                        <option value="En revisión">En revisión</option>
                        <option value="Atendido">Atendido</option>
                      </select>

                      <a
                        href={`https://wa.me/${order.clienteTelefono.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-light"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="rounded-2xl bg-linen p-4 space-y-1">
                      <p className="text-xs font-bold uppercase text-earth">Comprador</p>
                      <p className="font-bold text-cacao">{order.clienteNombre}</p>
                      <p className="text-earth">{order.clienteTelefono}</p>
                      <p className="text-xs text-earth pt-1">{order.direccionONota}</p>
                    </div>

                    <div className="rounded-2xl bg-linen p-4 space-y-1.5">
                      <p className="text-xs font-bold uppercase text-earth">Detalle</p>
                      {order.items.map((item) => (
                        <div
                          key={`${order.id}-${item.productoId}`}
                          className="flex justify-between text-xs text-cacao"
                        >
                          <span>
                            <strong>{item.cantidad}×</strong> {item.nombre}
                          </span>
                          <span className="font-bold">
                            ${(item.precio * item.cantidad).toFixed(2)}
                          </span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-sand flex justify-between font-extrabold text-forest text-sm">
                        <span>Total referencial</span>
                        <span>${order.subtotalReferencial.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB: PRODUCTOS */}
          {activeTab === 'productos' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddProduct}
                className="rounded-3xl bg-white border border-sand p-5 sm:p-6 space-y-4"
              >
                <h2 className="font-display font-bold text-lg text-cacao flex items-center gap-2">
                  <Plus className="w-5 h-5 text-terracotta" />
                  Agregar producto artesanal (demo interactiva)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Nombre del producto *"
                    value={newProd.nombre}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, nombre: e.target.value }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                  <select
                    value={newProd.categoriaId}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, categoriaId: e.target.value }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    required
                    placeholder="Precio USD (ej. 5.50) *"
                    value={newProd.precio}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, precio: e.target.value }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Presentación (ej. Frasco 250 g)"
                    value={newProd.unidad}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, unidad: e.target.value }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                  <select
                    value={newProd.imagenUrl}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, imagenUrl: e.target.value }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  >
                    {SAMPLE_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        Foto muestra: {img.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Etiqueta (ej. Hecho a mano)"
                    value={newProd.etiquetaArtesanal}
                    onChange={(e) =>
                      setNewProd((p) => ({
                        ...p,
                        etiquetaArtesanal: e.target.value,
                      }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Descripción breve del producto *"
                  value={newProd.descripcion}
                  onChange={(e) =>
                    setNewProd((p) => ({ ...p, descripcion: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm resize-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-sm font-bold cursor-pointer"
                >
                  Guardar producto en catálogo
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="rounded-2xl bg-white border border-sand p-4 flex items-center gap-4"
                  >
                    <img
                      src={prod.imagenUrl}
                      alt={prod.nombre}
                      className="w-18 h-18 rounded-xl object-cover shrink-0 bg-parchment"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-cacao truncate">
                        {prod.nombre}
                      </h3>
                      <p className="text-xs text-earth">{prod.unidad}</p>
                      <p className="font-extrabold text-forest text-sm mt-1">
                        ${prod.precio.toFixed(2)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleProductAvailability(prod.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                        prod.disponible
                          ? 'bg-forest-soft text-forest hover:bg-forest/20'
                          : 'bg-parchment text-earth hover:bg-sand'
                      }`}
                    >
                      {prod.disponible ? 'Disponible' : 'Agotado'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CATEGORÍAS */}
          {activeTab === 'categorias' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddCategory}
                className="rounded-3xl bg-white border border-sand p-5 sm:p-6 flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Nueva categoría (ej. Infusiones)"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                />
                <input
                  type="text"
                  placeholder="Descripción breve"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-bold hover:bg-forest-light cursor-pointer"
                >
                  Crear categoría
                </button>
              </form>

              <div className="space-y-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-white border border-sand p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-bold text-cacao">
                        #{cat.orden} • {cat.nombre}
                      </p>
                      <p className="text-xs text-earth">{cat.descripcionCorta}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCategoryActive(cat.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        cat.activa
                          ? 'bg-forest-soft text-forest'
                          : 'bg-parchment text-earth'
                      }`}
                    >
                      {cat.activa ? 'Activa' : 'Oculta'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PERFIL E HISTORIA */}
          {activeTab === 'perfil' && (
            <form
              onSubmit={handleSaveOrg}
              className="rounded-3xl bg-white border border-sand p-6 space-y-4"
            >
              <h2 className="font-display font-bold text-xl text-cacao">
                Identidad e Historia de la Organización (REQ-03)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Nombre de la organización
                  </label>
                  <input
                    type="text"
                    value={orgForm.nombre}
                    onChange={(e) =>
                      setOrgForm((f) => ({ ...f, nombre: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Teléfono de contacto
                  </label>
                  <input
                    type="text"
                    value={orgForm.telefonoContacto}
                    onChange={(e) =>
                      setOrgForm((f) => ({
                        ...f,
                        telefonoContacto: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-earth mb-1">
                  Descripción corta en portada
                </label>
                <textarea
                  rows={2}
                  value={orgForm.descripcion}
                  onChange={(e) =>
                    setOrgForm((f) => ({ ...f, descripcion: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-earth mb-1">
                  Historia de la organización y proceso artesanal
                </label>
                <textarea
                  rows={4}
                  value={orgForm.historia}
                  onChange={(e) =>
                    setOrgForm((f) => ({ ...f, historia: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-earth mb-1">
                  Nota informativa de entrega y pago externo
                </label>
                <textarea
                  rows={2}
                  value={orgForm.notaEntregaPago}
                  onChange={(e) =>
                    setOrgForm((f) => ({
                      ...f,
                      notaEntregaPago: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-forest hover:bg-forest-light text-white font-bold text-sm cursor-pointer"
              >
                Guardar cambios
              </button>
            </form>
          )}

          {/* TAB: CÓDIGO QR Y ENLACE (REQ-05) */}
          {activeTab === 'qr' && (
            <div className="rounded-3xl bg-white border border-sand p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="flex flex-col items-center justify-center p-6 rounded-3xl bg-linen border border-sand">
                <div
                  ref={qrWrapperRef}
                  className="p-4 bg-white rounded-2xl shadow-sm border border-sand"
                >
                  <QRCodeCanvas
                    value={publicUrl}
                    size={220}
                    level="H"
                    fgColor="#1E4635"
                    bgColor="#FFFFFF"
                    includeMargin
                  />
                </div>
                <p className="text-xs font-bold text-forest mt-4">
                  QR Permanente • Generación local $0 USD
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="font-display font-bold text-2xl text-cacao">
                  Enlace Público y Código QR (REQ-05)
                </h2>
                <p className="text-sm text-earth leading-relaxed">
                  Comparte este enlace o descarga el código QR para enviarlo por WhatsApp, redes sociales o imprimirlo. Tus clientes accederán directo al catálogo sin instalar ninguna app.
                </p>

                <div className="p-3 rounded-xl bg-linen border border-sand font-mono text-xs text-cacao break-all">
                  {publicUrl}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-parchment hover:bg-sand text-cacao text-sm font-bold cursor-pointer"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-4 h-4 text-forest" />
                        Enlace copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copiar enlace
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadQrPng}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white text-sm font-bold shadow-sm cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Descargar QR (PNG)
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
