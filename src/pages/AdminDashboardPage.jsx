import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  ClipboardList,
  Cloud,
  Copy,
  Database,
  Download,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useStore } from '../context/StoreContext';
import { getPublicCatalogUrl } from '../services/config';
import { uploadProductImage } from '../services/imageUploadService';

const TABS = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
  { id: 'perfil', label: 'Perfil e Historia', icon: BookOpen },
  { id: 'categorias', label: 'Categorías', icon: FolderKanban },
  { id: 'productos', label: 'Productos', icon: Package },
  { id: 'pedidos', label: 'Pedidos Recibidos', icon: ClipboardList },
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
    isFirebaseConfigured,
    organizationExistsInDb,
    syncError,
    adminUser,
    organization,
    categories,
    products,
    orders,
    updateOrderStatus,
    toggleProductAvailability,
    updateProduct,
    addDemoProduct,
    createCategory,
    updateCategory,
    toggleCategoryActive,
    moveCategoryOrder,
    deleteCategory,
    updateOrganization,
    seedFirestoreDemoData,
    resetDemoData,
    logoutAdmin,
  } = useStore();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('resumen');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [busyAction, setBusyAction] = useState(false);
  const qrWrapperRef = useRef(null);

  const sortedCategories = useMemo(
    () =>
      [...categories].sort(
        (a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0)
      ),
    [categories]
  );

  // Estado CRUD de Categorías (Paso 2.5)
  const [newCatForm, setNewCatForm] = useState({
    nombre: '',
    descripcionCorta: '',
    orden: '',
    activa: true,
  });
  const [editingCatId, setEditingCatId] = useState(null);
  const [editCatForm, setEditCatForm] = useState({
    nombre: '',
    descripcionCorta: '',
    orden: 1,
    activa: true,
  });
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState(null);

  // Estado rápido de Productos + carga de fotografía
  const [newProd, setNewProd] = useState({
    nombre: '',
    categoriaId: '',
    precio: '',
    unidad: '',
    descripcion: '',
    historiaProducto: '',
    etiquetaArtesanal: 'Hecho a mano',
    imagenUrl: '/images/prod-cacao.jpg',
  });
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadedPhotoInfo, setUploadedPhotoInfo] = useState(null);
  const [uploadingProductId, setUploadingProductId] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const newProdFileInputRef = useRef(null);

  // Estado Perfil e Historia (Paso 2.4)
  const [orgForm, setOrgForm] = useState({
    nombre: organization.nombre || '',
    subtitulo: organization.subtitulo || '',
    entidadRespaldo: organization.entidadRespaldo || '',
    logoUrl: organization.logoUrl || '',
    descripcion: organization.descripcion || '',
    historia: organization.historia || '',
    telefonoContacto: organization.telefonoContacto || '',
    whatsappNumero: organization.whatsappNumero || '',
    horarioAtencion: organization.horarioAtencion || '',
    ubicacion: organization.ubicacion || '',
    notaEntregaPago: organization.notaEntregaPago || '',
  });
  const [logoPreviewFailed, setLogoPreviewFailed] = useState(false);

  // Mantener sincronizado el formulario de organización cuando llegan cambios de Firestore
  useEffect(() => {
    setOrgForm({
      nombre: organization.nombre || '',
      subtitulo: organization.subtitulo || '',
      entidadRespaldo: organization.entidadRespaldo || '',
      logoUrl: organization.logoUrl || '',
      descripcion: organization.descripcion || '',
      historia: organization.historia || '',
      telefonoContacto: organization.telefonoContacto || '',
      whatsappNumero: organization.whatsappNumero || '',
      horarioAtencion: organization.horarioAtencion || '',
      ubicacion: organization.ubicacion || '',
      notaEntregaPago: organization.notaEntregaPago || '',
    });
    setLogoPreviewFailed(false);
  }, [organization]);

  useEffect(() => {
    if (!newProd.categoriaId && sortedCategories.length > 0) {
      setNewProd((prev) => ({ ...prev, categoriaId: sortedCategories[0].id }));
    }
  }, [sortedCategories, newProd.categoriaId]);

  const publicUrl = getPublicCatalogUrl();
  const newOrdersCount = orders.filter((o) => o.estado === 'Nuevo').length;
  const activeProductsCount = products.filter((p) => p.disponible).length;
  const activeCategoriesCount = sortedCategories.filter((c) => c.activa).length;

  const productCountByCategory = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.categoriaId] = (map[p.categoriaId] || 0) + 1;
    });
    return map;
  }, [products]);

  const flashNotice = (msg) => {
    setErrorNotice('');
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 3200);
  };

  const flashError = (msg) => {
    setSavedNotice('');
    setErrorNotice(msg);
  };

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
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

  const handleSeedFirestore = async () => {
    setBusyAction(true);
    try {
      await seedFirestoreDemoData();
      flashNotice(
        'Datos base inicializados correctamente en Cloud Firestore (organización, categorías y productos).'
      );
    } catch (err) {
      flashError(
        err?.message ||
          'No se pudieron inicializar los datos en Firestore. Verifica las reglas publicadas.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  // Handlers CRUD Categorías (Paso 2.5)
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await createCategory(newCatForm);
      setNewCatForm({
        nombre: '',
        descripcionCorta: '',
        orden: '',
        activa: true,
      });
      flashNotice(
        isFirebaseConfigured
          ? 'Categoría guardada en Cloud Firestore en tiempo real.'
          : 'Categoría creada y reflejada en el catálogo.'
      );
    } catch (err) {
      flashError(err?.message || 'No se pudo crear la categoría.');
    } finally {
      setBusyAction(false);
    }
  };

  const startEditCategory = (cat) => {
    setConfirmDeleteCatId(null);
    setEditingCatId(cat.id);
    setEditCatForm({
      nombre: cat.nombre || '',
      descripcionCorta: cat.descripcionCorta || '',
      orden: Number(cat.orden) || 1,
      activa: Boolean(cat.activa),
    });
  };

  const cancelEditCategory = () => {
    setEditingCatId(null);
  };

  const handleUpdateCategory = async (e, catId) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await updateCategory(catId, editCatForm);
      setEditingCatId(null);
      flashNotice('Categoría actualizada correctamente.');
    } catch (err) {
      flashError(err?.message || 'No se pudo actualizar la categoría.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleToggleCategory = async (catId) => {
    setBusyAction(true);
    try {
      await toggleCategoryActive(catId);
      flashNotice('Visibilidad de la categoría actualizada.');
    } catch (err) {
      flashError(err?.message || 'No se pudo cambiar el estado de la categoría.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleMoveCategory = async (catId, direction) => {
    setBusyAction(true);
    try {
      await moveCategoryOrder(catId, direction);
      flashNotice('Orden de categorías actualizado.');
    } catch (err) {
      flashError(err?.message || 'No se pudo reordenar la categoría.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteCategory = async (catId) => {
    setBusyAction(true);
    try {
      await deleteCategory(catId);
      setConfirmDeleteCatId(null);
      if (editingCatId === catId) setEditingCatId(null);
      flashNotice('Categoría eliminada correctamente.');
    } catch (err) {
      flashError(err?.message || 'No se pudo eliminar la categoría.');
      setConfirmDeleteCatId(null);
    } finally {
      setBusyAction(false);
    }
  };

  // Handlers de carga de fotografías de productos y logotipo
  const handleNewProductPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setErrorNotice('');
    try {
      const result = await uploadProductImage(file);
      setNewProd((prev) => ({ ...prev, imagenUrl: result.url }));
      setUploadedPhotoInfo({
        name: file.name,
        sizeKB: result.sizeKB,
        originalSizeKB: result.originalSizeKB,
      });
      flashNotice(
        `Foto cargada y optimizada (${result.originalSizeKB} KB → ${result.sizeKB} KB).`
      );
    } catch (err) {
      flashError(err?.message || 'No se pudo procesar la foto del producto.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleReplaceProductPhoto = async (productId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProductId(productId);
    setErrorNotice('');
    try {
      const result = await uploadProductImage(file);
      await updateProduct(productId, { imagenUrl: result.url });
      flashNotice(
        `Foto del producto actualizada (${result.sizeKB} KB) y visible en /catalogo.`
      );
    } catch (err) {
      flashError(err?.message || 'No se pudo actualizar la foto del producto.');
    } finally {
      setUploadingProductId(null);
      e.target.value = '';
    }
  };

  const handleUploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setErrorNotice('');
    try {
      const result = await uploadProductImage(file, { maxDimension: 512 });
      setLogoPreviewFailed(false);
      setOrgForm((prev) => ({ ...prev, logoUrl: result.url }));
      flashNotice(
        `Logotipo cargado (${result.sizeKB} KB). Haz clic en "Guardar cambios" para aplicarlo.`
      );
    } catch (err) {
      flashError(err?.message || 'No se pudo cargar el logotipo.');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  // Handler Productos
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProd.nombre.trim() || !newProd.precio) return;
    setBusyAction(true);
    try {
      await addDemoProduct({
        ...newProd,
        categoriaId: newProd.categoriaId || sortedCategories[0]?.id,
      });
      setNewProd({
        nombre: '',
        categoriaId: sortedCategories[0]?.id || '',
        precio: '',
        unidad: '',
        descripcion: '',
        historiaProducto: '',
        etiquetaArtesanal: 'Hecho a mano',
        imagenUrl: '/images/prod-cacao.jpg',
      });
      setUploadedPhotoInfo(null);
      flashNotice('Producto artesanal agregado y visible en /catalogo.');
    } catch (err) {
      flashError(err?.message || 'No se pudo guardar el producto.');
    } finally {
      setBusyAction(false);
    }
  };

  // Handler Perfil e Historia (Paso 2.4)
  const handleSaveOrg = async (e) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await updateOrganization(orgForm);
      flashNotice(
        isFirebaseConfigured
          ? 'Perfil e historia guardados en Cloud Firestore y publicados en /catalogo.'
          : 'Perfil e historia actualizados en el catálogo público.'
      );
    } catch (err) {
      flashError(err?.message || 'No se pudo guardar el perfil institucional.');
    } finally {
      setBusyAction(false);
    }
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
        <div className="space-y-6">
          <BrandMark light size="sm" />

          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-honey-soft">
              <Cloud className="w-3.5 h-3.5 text-honey" />
              {isFirebaseConfigured
                ? 'Firebase Spark en vivo'
                : 'Modo demo local'}
            </div>
            <p className="text-linen/80 truncate" title={adminUser?.email}>
              {adminUser?.email || 'Administrador'}
            </p>
          </div>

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
                  {tab.id === 'categorias' && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        active
                          ? 'bg-forest-soft text-forest'
                          : 'bg-white/15 text-linen'
                      }`}
                    >
                      {sortedCategories.length}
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
            <div className="space-y-5">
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

              <div className="rounded-xl bg-white/10 px-3 py-2 text-xs text-linen/85 truncate">
                {adminUser?.email || 'Administrador'}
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
                {organization.nombre} •{' '}
                {isFirebaseConfigured
                  ? 'Conectado en tiempo real'
                  : 'Modo demostración local'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isFirebaseConfigured && (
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
            )}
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
          {syncError && (
            <div
              role="alert"
              className="rounded-2xl bg-terracotta-soft border border-terracotta/30 px-4 py-3 text-sm font-semibold text-terracotta-dark flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{syncError}</span>
            </div>
          )}

          {errorNotice && (
            <div
              role="alert"
              className="rounded-2xl bg-terracotta-soft border border-terracotta/30 px-4 py-3 text-sm font-semibold text-terracotta-dark flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {errorNotice}
              </span>
              <button
                type="button"
                onClick={() => setErrorNotice('')}
                className="p-1 hover:bg-terracotta/10 rounded-lg cursor-pointer"
                aria-label="Cerrar alerta"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {savedNotice && (
            <div className="rounded-2xl bg-forest-soft border border-forest/25 px-4 py-3 text-sm font-semibold text-forest flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              {savedNotice}
            </div>
          )}

          {/* TAB: RESUMEN */}
          {activeTab === 'resumen' && (
            <div className="space-y-6">
              {isFirebaseConfigured &&
                (!organizationExistsInDb || sortedCategories.length === 0) && (
                  <div className="rounded-3xl bg-honey-soft border border-honey/45 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h2 className="font-display font-bold text-lg text-cacao flex items-center gap-2">
                        <Database className="w-5 h-5 text-terracotta" />
                        Tu base Cloud Firestore aún está vacía
                      </h2>
                      <p className="text-xs sm:text-sm text-earth leading-relaxed">
                        Haz clic en el botón para cargar en un paso el perfil inicial de Finca Villa Bonita, las 4 categorías base y los productos de muestra.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={handleSeedFirestore}
                      className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-forest hover:bg-forest-light disabled:opacity-60 text-white text-sm font-bold shadow-sm cursor-pointer"
                    >
                      <Database className="w-4 h-4" />
                      {busyAction
                        ? 'Cargando...'
                        : 'Inicializar datos base en Firestore'}
                    </button>
                  </div>
                )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white border border-sand p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-earth">
                    Categorías activas
                  </p>
                  <p className="text-3xl font-extrabold text-forest mt-1">
                    {activeCategoriesCount}
                  </p>
                  <p className="text-xs text-earth mt-1">
                    De {sortedCategories.length} registradas
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-sand p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-earth">
                    Productos activos
                  </p>
                  <p className="text-3xl font-extrabold text-cacao mt-1">
                    {activeProductsCount}
                  </p>
                  <p className="text-xs text-earth mt-1">
                    De {products.length} cargados
                  </p>
                </div>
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
              </div>

              <div className="rounded-3xl bg-white border border-sand p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-cacao">
                  Accesos rápidos
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('productos')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta text-white text-xs font-bold hover:bg-terracotta-dark cursor-pointer"
                  >
                    <Package className="w-4 h-4" />
                    Agregar producto y foto
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('perfil')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-light cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    Editar Perfil e Historia
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('categorias')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-parchment hover:bg-sand text-cacao text-xs font-bold cursor-pointer"
                  >
                    <FolderKanban className="w-4 h-4" />
                    Gestionar Categorías
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('pedidos')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-parchment hover:bg-sand text-cacao text-xs font-bold cursor-pointer"
                  >
                    <ClipboardList className="w-4 h-4" />
                    Ver Pedidos ({orders.length})
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PERFIL E HISTORIA (PASO 2.4 — REQ-03) */}
          {activeTab === 'perfil' && (
            <form
              onSubmit={handleSaveOrg}
              className="rounded-3xl bg-white border border-sand p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-xl text-cacao">
                    Perfil e Historia de la Organización (REQ-03)
                  </h2>
                  <p className="text-xs text-earth mt-0.5">
                    Los cambios se reflejan al instante en la portada, cabecera y sección “Nuestra Historia” de /catalogo.
                  </p>
                </div>
                {organization.actualizadoEn && (
                  <span className="px-3 py-1 rounded-full bg-parchment text-earth text-xs font-semibold">
                    Actualizado: {organization.actualizadoEn}
                  </span>
                )}
              </div>

              {/* Logotipo e Identidad */}
              <div className="rounded-2xl bg-linen border border-sand p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-forest text-linen flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                  {orgForm.logoUrl.trim() && !logoPreviewFailed ? (
                    <img
                      src={orgForm.logoUrl.trim()}
                      alt="Vista previa del logotipo"
                      onError={() => setLogoPreviewFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-7 h-7 opacity-80" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="block text-xs font-bold uppercase text-earth">
                    Logotipo de la organización (opcional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Pega una URL o sube una imagen desde tu equipo"
                      value={
                        orgForm.logoUrl.startsWith('data:')
                          ? 'Imagen subida desde tu dispositivo'
                          : orgForm.logoUrl
                      }
                      onChange={(e) => {
                        setLogoPreviewFailed(false);
                        setOrgForm((f) => ({ ...f, logoUrl: e.target.value }));
                      }}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-sand text-sm text-cacao"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingLogo ? 'Subiendo...' : 'Subir logo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleUploadLogo}
                        disabled={uploadingLogo}
                        className="hidden"
                      />
                    </label>
                    {orgForm.logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoPreviewFailed(false);
                          setOrgForm((f) => ({ ...f, logoUrl: '' }));
                        }}
                        className="px-3 py-2.5 rounded-xl bg-parchment hover:bg-sand text-xs font-bold text-earth cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                  {logoPreviewFailed && (
                    <p className="text-xs font-semibold text-terracotta-dark">
                      No se pudo cargar esa imagen. Se mostrará el emblema artesanal por defecto.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Nombre de la organización *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={orgForm.nombre}
                    onChange={(e) =>
                      setOrgForm((f) => ({ ...f, nombre: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Subtítulo / lema corto
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={orgForm.subtitulo}
                    onChange={(e) =>
                      setOrgForm((f) => ({ ...f, subtitulo: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Entidad de respaldo
                  </label>
                  <input
                    type="text"
                    value={orgForm.entidadRespaldo}
                    onChange={(e) =>
                      setOrgForm((f) => ({
                        ...f,
                        entidadRespaldo: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Horario de atención
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Lunes a Sábado • 08:00 a 17:00"
                    value={orgForm.horarioAtencion}
                    onChange={(e) =>
                      setOrgForm((f) => ({
                        ...f,
                        horarioAtencion: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Teléfono visible de contacto
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 099 031 2069"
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
                <div>
                  <label className="block text-xs font-bold uppercase text-earth mb-1">
                    Número WhatsApp (formato internacional sin +)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 593990312069"
                    value={orgForm.whatsappNumero}
                    onChange={(e) =>
                      setOrgForm((f) => ({
                        ...f,
                        whatsappNumero: e.target.value.replace(/\D/g, ''),
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-earth mb-1">
                  Ubicación / punto de retiro
                </label>
                <input
                  type="text"
                  value={orgForm.ubicacion}
                  onChange={(e) =>
                    setOrgForm((f) => ({ ...f, ubicacion: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                />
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
                  Historia institucional y proceso productivo artesanal
                </label>
                <textarea
                  rows={5}
                  value={orgForm.historia}
                  onChange={(e) =>
                    setOrgForm((f) => ({ ...f, historia: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-earth mb-1">
                  Nota informativa de entrega y pago fuera de la app
                </label>
                <textarea
                  rows={3}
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

              <div className="flex items-center justify-between gap-3 pt-2">
                <p className="text-xs text-earth">
                  {isFirebaseConfigured
                    ? 'Se guardará en Cloud Firestore (colección organizacion/principal).'
                    : 'Se guardará localmente en el navegador (modo demo).'}
                </p>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-forest hover:bg-forest-light disabled:opacity-60 text-white font-bold text-sm cursor-pointer shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  {busyAction ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          )}

          {/* TAB: CRUD COMPLETO DE CATEGORÍAS (PASO 2.5) */}
          {activeTab === 'categorias' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateCategory}
                className="rounded-3xl bg-white border border-sand p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-lg text-cacao flex items-center gap-2">
                    <Plus className="w-5 h-5 text-terracotta" />
                    Nueva categoría del catálogo
                  </h2>
                  <span className="text-xs font-semibold text-earth">
                    Aparece en la barra táctil de /catalogo según su número de orden
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-bold uppercase text-earth mb-1">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Ej. Lácteos, Frutas, Infusiones"
                      value={newCatForm.nombre}
                      onChange={(e) =>
                        setNewCatForm((f) => ({ ...f, nombre: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-bold uppercase text-earth mb-1">
                      Descripción breve
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      placeholder="Ej. Quesos frescos y yogurt de campo"
                      value={newCatForm.descripcionCorta}
                      onChange={(e) =>
                        setNewCatForm((f) => ({
                          ...f,
                          descripcionCorta: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold uppercase text-earth mb-1">
                      Orden numérico
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      placeholder={`Auto (${sortedCategories.length + 1})`}
                      value={newCatForm.orden}
                      onChange={(e) =>
                        setNewCatForm((f) => ({ ...f, orden: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-cacao cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={newCatForm.activa}
                      onChange={(e) =>
                        setNewCatForm((f) => ({
                          ...f,
                          activa: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-forest rounded"
                    />
                    Visible inmediatamente en el catálogo público
                  </label>

                  <button
                    type="submit"
                    disabled={busyAction}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-bold hover:bg-forest-light disabled:opacity-60 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Crear categoría
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-display font-bold text-base text-cacao">
                    Categorías registradas ({sortedCategories.length})
                  </h3>
                  <p className="text-xs text-earth">
                    Usa las flechas para cambiar el orden en el catálogo
                  </p>
                </div>

                {sortedCategories.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-sand p-8 text-center text-sm text-earth">
                    Aún no hay categorías registradas. Crea la primera arriba o inicializa los datos base en Resumen.
                  </div>
                ) : (
                  sortedCategories.map((cat, idx) => {
                    const isEditing = editingCatId === cat.id;
                    const isConfirmingDelete = confirmDeleteCatId === cat.id;
                    const linkedCount = productCountByCategory[cat.id] || 0;

                    if (isEditing) {
                      return (
                        <form
                          key={cat.id}
                          onSubmit={(e) => handleUpdateCategory(e, cat.id)}
                          className="rounded-2xl bg-white border-2 border-forest/40 p-4 sm:p-5 space-y-3 shadow-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-forest">
                              Editando categoría
                            </span>
                            <button
                              type="button"
                              onClick={cancelEditCategory}
                              className="p-1.5 rounded-lg hover:bg-parchment text-earth cursor-pointer"
                              aria-label="Cancelar edición"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-4">
                              <label className="block text-[11px] font-bold uppercase text-earth mb-1">
                                Nombre *
                              </label>
                              <input
                                type="text"
                                required
                                maxLength={80}
                                value={editCatForm.nombre}
                                onChange={(e) =>
                                  setEditCatForm((f) => ({
                                    ...f,
                                    nombre: e.target.value,
                                  }))
                                }
                                className="w-full px-3.5 py-2 rounded-xl bg-linen border border-sand text-sm"
                              />
                            </div>

                            <div className="sm:col-span-5">
                              <label className="block text-[11px] font-bold uppercase text-earth mb-1">
                                Descripción breve
                              </label>
                              <input
                                type="text"
                                maxLength={140}
                                value={editCatForm.descripcionCorta}
                                onChange={(e) =>
                                  setEditCatForm((f) => ({
                                    ...f,
                                    descripcionCorta: e.target.value,
                                  }))
                                }
                                className="w-full px-3.5 py-2 rounded-xl bg-linen border border-sand text-sm"
                              />
                            </div>

                            <div className="sm:col-span-3">
                              <label className="block text-[11px] font-bold uppercase text-earth mb-1">
                                Orden
                              </label>
                              <input
                                type="number"
                                min="1"
                                step="1"
                                required
                                value={editCatForm.orden}
                                onChange={(e) =>
                                  setEditCatForm((f) => ({
                                    ...f,
                                    orden: e.target.value,
                                  }))
                                }
                                className="w-full px-3.5 py-2 rounded-xl bg-linen border border-sand text-sm"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <label className="inline-flex items-center gap-2 text-xs font-bold text-cacao cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editCatForm.activa}
                                onChange={(e) =>
                                  setEditCatForm((f) => ({
                                    ...f,
                                    activa: e.target.checked,
                                  }))
                                }
                                className="w-4 h-4 accent-forest rounded"
                              />
                              Categoría activa en catálogo
                            </label>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={cancelEditCategory}
                                className="px-4 py-2 rounded-xl bg-parchment hover:bg-sand text-xs font-bold text-cacao cursor-pointer"
                              >
                                Cancelar
                              </button>
                              <button
                                type="submit"
                                disabled={busyAction}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest hover:bg-forest-light disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                Guardar
                              </button>
                            </div>
                          </div>
                        </form>
                      );
                    }

                    return (
                      <div
                        key={cat.id}
                        className="rounded-2xl bg-white border border-sand p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          {/* Controles de orden rápido */}
                          <div className="flex flex-col gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0 || busyAction}
                              onClick={() => handleMoveCategory(cat.id, 'up')}
                              className="w-7 h-7 rounded-lg bg-parchment hover:bg-sand disabled:opacity-35 text-cacao flex items-center justify-center cursor-pointer"
                              aria-label={`Subir ${cat.nombre}`}
                              title="Subir orden"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={
                                idx === sortedCategories.length - 1 ||
                                busyAction
                              }
                              onClick={() => handleMoveCategory(cat.id, 'down')}
                              className="w-7 h-7 rounded-lg bg-parchment hover:bg-sand disabled:opacity-35 text-cacao flex items-center justify-center cursor-pointer"
                              aria-label={`Bajar ${cat.nombre}`}
                              title="Bajar orden"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded-lg bg-linen border border-sand text-xs font-extrabold text-forest">
                                #{cat.orden}
                              </span>
                              <p className="font-bold text-cacao truncate">
                                {cat.nombre}
                              </p>
                              <span className="px-2 py-0.5 rounded-full bg-parchment text-[11px] font-semibold text-earth">
                                {linkedCount}{' '}
                                {linkedCount === 1 ? 'producto' : 'productos'}
                              </span>
                            </div>
                            <p className="text-xs text-earth mt-0.5">
                              {cat.descripcionCorta || 'Sin descripción'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleToggleCategory(cat.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                              cat.activa
                                ? 'bg-forest-soft text-forest hover:bg-forest/20'
                                : 'bg-parchment text-earth hover:bg-sand'
                            }`}
                          >
                            {cat.activa ? 'Activa' : 'Oculta'}
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-linen hover:bg-parchment border border-sand text-xs font-bold text-cacao cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Editar
                          </button>

                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1.5 bg-terracotta-soft border border-terracotta/30 rounded-xl p-1">
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => handleDeleteCategory(cat.id)}
                                className="px-2.5 py-1 rounded-lg bg-terracotta text-white text-xs font-bold cursor-pointer"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCatId(null)}
                                className="px-2 py-1 rounded-lg text-xs font-bold text-cacao cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCatId(cat.id)}
                              className="p-2 rounded-xl bg-linen hover:bg-terracotta-soft border border-sand text-earth hover:text-terracotta-dark cursor-pointer transition-colors"
                              aria-label={`Eliminar ${cat.nombre}`}
                              title={
                                linkedCount > 0
                                  ? 'Tiene productos asociados (ocultar en lugar de eliminar)'
                                  : 'Eliminar categoría'
                              }
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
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
                  Agregar producto artesanal
                </h2>

                {/* Carga de foto del producto */}
                <div className="rounded-2xl bg-linen border border-sand p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-parchment border border-sand shrink-0">
                    <img
                      src={newProd.imagenUrl}
                      alt="Vista previa del producto"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2.5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-earth">
                        Fotografía del producto
                      </p>
                      <p className="text-xs text-earth/90 mt-0.5">
                        Sube una foto desde tu computadora o celular (JPG, PNG o WebP). Se comprime automáticamente para cargar rápido.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={uploadingPhoto}
                        onClick={() => newProdFileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest hover:bg-forest-light disabled:opacity-60 text-white text-xs font-bold cursor-pointer shadow-xs"
                      >
                        <Upload className="w-4 h-4" />
                        {uploadingPhoto
                          ? 'Optimizando foto...'
                          : 'Subir foto desde mi equipo'}
                      </button>
                      <input
                        ref={newProdFileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleNewProductPhotoChange}
                        className="hidden"
                      />

                      <select
                        value={
                          SAMPLE_IMAGES.some((i) => i.url === newProd.imagenUrl)
                            ? newProd.imagenUrl
                            : ''
                        }
                        onChange={(e) => {
                          if (!e.target.value) return;
                          setUploadedPhotoInfo(null);
                          setNewProd((p) => ({
                            ...p,
                            imagenUrl: e.target.value,
                          }));
                        }}
                        className="px-3 py-2 rounded-xl bg-white border border-sand text-xs font-semibold text-earth"
                      >
                        <option value="" disabled>
                          Foto personalizada cargada
                        </option>
                        {SAMPLE_IMAGES.map((img) => (
                          <option key={img.url} value={img.url}>
                            O usar muestra: {img.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {uploadedPhotoInfo && (
                      <p className="text-xs font-semibold text-forest flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        {uploadedPhotoInfo.name} ({uploadedPhotoInfo.sizeKB} KB)
                      </p>
                    )}
                  </div>
                </div>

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
                    {sortedCategories.map((c) => (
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
                    className="px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm sm:col-span-2"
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
                <textarea
                  rows={2}
                  placeholder="Historia de origen del producto (opcional)"
                  value={newProd.historiaProducto}
                  onChange={(e) =>
                    setNewProd((p) => ({
                      ...p,
                      historiaProducto: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm resize-none"
                />
                <button
                  type="submit"
                  disabled={
                    busyAction || uploadingPhoto || sortedCategories.length === 0
                  }
                  className="px-5 py-2.5 rounded-xl bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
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
                    <div className="relative shrink-0">
                      <img
                        src={prod.imagenUrl}
                        alt={prod.nombre}
                        className="w-18 h-18 rounded-xl object-cover bg-parchment"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-cacao truncate">
                        {prod.nombre}
                      </h3>
                      <p className="text-xs text-earth">{prod.unidad}</p>
                      <p className="font-extrabold text-forest text-sm mt-1">
                        ${Number(prod.precio).toFixed(2)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleProductAvailability(prod.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          prod.disponible
                            ? 'bg-forest-soft text-forest hover:bg-forest/20'
                            : 'bg-parchment text-earth hover:bg-sand'
                        }`}
                      >
                        {prod.disponible ? 'Disponible' : 'Agotado'}
                      </button>

                      <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-linen hover:bg-parchment border border-sand text-[11px] font-bold text-cacao cursor-pointer">
                        <Camera className="w-3.5 h-3.5 text-terracotta" />
                        {uploadingProductId === prod.id
                          ? 'Subiendo...'
                          : 'Cambiar foto'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          disabled={uploadingProductId === prod.id}
                          onChange={(e) => handleReplaceProductPhoto(prod.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PEDIDOS */}
          {activeTab === 'pedidos' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-3xl bg-white border border-sand p-10 text-center space-y-2">
                  <p className="font-display font-bold text-xl text-cacao">
                    Todavía no hay pedidos registrados
                  </p>
                  <p className="text-sm text-earth">
                    Cuando un comprador confirme su carrito en /catalogo, aparecerá aquí al instante.
                  </p>
                </div>
              ) : (
                orders.map((order) => (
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
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value)
                          }
                          className="px-3 py-2 rounded-xl bg-parchment border border-sand text-xs font-bold text-cacao cursor-pointer"
                        >
                          <option value="Nuevo">Nuevo</option>
                          <option value="En revisión">En revisión</option>
                          <option value="Atendido">Atendido</option>
                        </select>

                        <a
                          href={`https://wa.me/${String(
                            order.clienteTelefono || ''
                          ).replace(/\D/g, '')}`}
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
                        <p className="text-xs font-bold uppercase text-earth">
                          Comprador
                        </p>
                        <p className="font-bold text-cacao">
                          {order.clienteNombre}
                        </p>
                        <p className="text-earth">{order.clienteTelefono}</p>
                        <p className="text-xs text-earth pt-1">
                          {order.direccionONota}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-linen p-4 space-y-1.5">
                        <p className="text-xs font-bold uppercase text-earth">
                          Detalle
                        </p>
                        {(order.items || []).map((item) => (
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
                          <span>
                            ${Number(order.subtotalReferencial || 0).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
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
