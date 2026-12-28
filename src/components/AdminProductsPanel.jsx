import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Filter,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { uploadProductImage } from '../services/imageUploadService';

const SAMPLE_IMAGES = [
  { label: 'Cacao artesanal', url: '/images/prod-cacao.jpg' },
  { label: 'Café de altura', url: '/images/prod-cafe.jpg' },
  { label: 'Miel pura', url: '/images/prod-miel.jpg' },
  { label: 'Mermelada casera', url: '/images/prod-mermelada.jpg' },
  { label: 'Queso fresco', url: '/images/prod-queso.jpg' },
  { label: 'Pan y bizcochos', url: '/images/prod-pan.jpg' },
  { label: 'Chocolate para taza', url: '/images/prod-chocolate-taza.jpg' },
  { label: 'Yogurt artesanal', url: '/images/prod-yogurt.jpg' },
  { label: 'Galletas de avena y miel', url: '/images/prod-galletas.jpg' },
];

function createEmptyForm(defaultCategoryId, defaultOrgName) {
  return {
    nombre: '',
    categoriaId: defaultCategoryId || '',
    precio: '',
    unidad: '',
    descripcion: '',
    historiaProducto: '',
    etiquetaArtesanal: 'Hecho a mano',
    organizacionNombre: defaultOrgName || 'Finca Villa Bonita',
    imagenUrl: '/images/prod-cacao.jpg',
    disponible: true,
    destacado: false,
  };
}

export function AdminProductsPanel({ onNotice, onError }) {
  const {
    organization,
    categories,
    products,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductAvailability,
  } = useStore();

  const sortedCategories = useMemo(
    () =>
      [...categories].sort(
        (a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0)
      ),
    [categories]
  );

  const categoryNameMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c.nombre;
    });
    return map;
  }, [categories]);

  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() =>
    createEmptyForm(sortedCategories[0]?.id, organization?.nombre)
  );
  const [submitting, setSubmitting] = useState(false);

  // Estado de carga y progreso de fotografía (Paso 3.2)
  const [uploadState, setUploadState] = useState({
    active: false,
    progress: 0,
    label: '',
    info: null,
  });
  const [replacingPhotoId, setReplacingPhotoId] = useState(null);

  // Buscador y filtros del listado (Paso 3.4)
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all'); // 'all' | 'available' | 'out'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    if (!editingId && !form.categoriaId && sortedCategories.length > 0) {
      setForm((prev) => ({ ...prev, categoriaId: sortedCategories[0].id }));
    }
  }, [sortedCategories, form.categoriaId, editingId]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((prod) => {
      const matchesCategory =
        filterCategory === 'all' || prod.categoriaId === filterCategory;
      const matchesAvail =
        filterAvailability === 'all' ||
        (filterAvailability === 'available' && prod.disponible) ||
        (filterAvailability === 'out' && !prod.disponible);
      const matchesQuery =
        !q ||
        (prod.nombre || '').toLowerCase().includes(q) ||
        (prod.descripcion || '').toLowerCase().includes(q) ||
        (prod.unidad || '').toLowerCase().includes(q) ||
        (prod.etiquetaArtesanal || '').toLowerCase().includes(q);
      return matchesCategory && matchesAvail && matchesQuery;
    });
  }, [products, searchQuery, filterCategory, filterAvailability]);

  const resetForm = () => {
    setEditingId(null);
    setForm(createEmptyForm(sortedCategories[0]?.id, organization?.nombre));
    setUploadState({ active: false, progress: 0, label: '', info: null });
  };

  const handleStartEdit = (prod) => {
    setConfirmDeleteId(null);
    setEditingId(prod.id);
    setForm({
      nombre: prod.nombre || '',
      categoriaId: prod.categoriaId || sortedCategories[0]?.id || '',
      precio: String(prod.precio ?? ''),
      unidad: prod.unidad || '',
      descripcion: prod.descripcion || '',
      historiaProducto: prod.historiaProducto || '',
      etiquetaArtesanal: prod.etiquetaArtesanal || '',
      organizacionNombre: prod.organizacionNombre || organization.nombre,
      imagenUrl: prod.imagenUrl || '/images/prod-cacao.jpg',
      disponible: Boolean(prod.disponible),
      destacado: Boolean(prod.destacado),
    });
    setUploadState({ active: false, progress: 0, label: '', info: null });
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFormPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadState({
      active: true,
      progress: 8,
      label: 'Iniciando compresión...',
      info: null,
    });

    try {
      const result = await uploadProductImage(file, {
        onProgress: (progress, label) => {
          setUploadState((prev) => ({
            ...prev,
            active: true,
            progress,
            label,
          }));
        },
      });
      setForm((prev) => ({ ...prev, imagenUrl: result.url }));
      setUploadState({
        active: false,
        progress: 100,
        label: 'Foto lista',
        info: {
          name: file.name,
          sizeKB: result.sizeKB,
          originalSizeKB: result.originalSizeKB,
          provider: result.provider,
        },
      });
      onNotice?.(
        `Foto optimizada (${result.originalSizeKB} KB → ${result.sizeKB} KB${
          result.provider === 'cloudinary' ? ' • Cloudinary' : ''
        }).`
      );
    } catch (err) {
      setUploadState({ active: false, progress: 0, label: '', info: null });
      onError?.(err?.message || 'No se pudo procesar la fotografía.');
    } finally {
      e.target.value = '';
    }
  };

  const handleQuickReplacePhoto = async (productId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReplacingPhotoId(productId);
    try {
      const result = await uploadProductImage(file);
      await updateProduct(productId, { imagenUrl: result.url });
      if (editingId === productId) {
        setForm((prev) => ({ ...prev, imagenUrl: result.url }));
      }
      onNotice?.(
        `Fotografía del producto actualizada (${result.sizeKB} KB) y visible en /catalogo.`
      );
    } catch (err) {
      onError?.(err?.message || 'No se pudo actualizar la fotografía.');
    } finally {
      setReplacingPhotoId(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        categoriaId: form.categoriaId || sortedCategories[0]?.id,
      };
      if (editingId) {
        await updateProduct(editingId, payload);
        onNotice?.('Producto actualizado y reflejado en /catalogo.');
      } else {
        await createProduct(payload);
        onNotice?.('Producto artesanal agregado y publicado en /catalogo.');
      }
      resetForm();
    } catch (err) {
      onError?.(err?.message || 'No se pudo guardar el producto.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (prod) => {
    try {
      await toggleProductAvailability(prod.id);
      if (editingId === prod.id) {
        setForm((prev) => ({ ...prev, disponible: !prod.disponible }));
      }
      onNotice?.(
        !prod.disponible
          ? `"${prod.nombre}" marcado como disponible.`
          : `"${prod.nombre}" marcado como agotado.`
      );
    } catch (err) {
      onError?.(err?.message || 'No se pudo cambiar la disponibilidad.');
    }
  };

  const handleDeleteProduct = async (prod) => {
    setSubmitting(true);
    try {
      await deleteProduct(prod.id);
      if (editingId === prod.id) resetForm();
      setConfirmDeleteId(null);
      onNotice?.(`Producto "${prod.nombre}" eliminado del catálogo.`);
    } catch (err) {
      onError?.(err?.message || 'No se pudo eliminar el producto.');
    } finally {
      setSubmitting(false);
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    filterCategory !== 'all' ||
    filterAvailability !== 'all';

  return (
    <div className="space-y-6">
      {/* FORMULARIO COMPLETO DE CREACIÓN Y EDICIÓN (PASO 3.2 Y 3.3) */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`rounded-3xl bg-white p-5 sm:p-6 space-y-5 transition-all ${
          editingId
            ? 'border-2 border-forest/45 shadow-md'
            : 'border border-sand shadow-2xs'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-cacao flex items-center gap-2">
              {editingId ? (
                <>
                  <Pencil className="w-5 h-5 text-forest" />
                  Editando producto
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 text-terracotta" />
                  Agregar producto artesanal
                </>
              )}
            </h2>
            <p className="text-xs text-earth mt-0.5">
              Completa la ficha del producto, su fotografía optimizada y su historia de origen (REQ-02 y REQ-03).
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-parchment hover:bg-sand text-xs font-bold text-cacao cursor-pointer"
            >
              <X className="w-4 h-4" />
              Cancelar edición
            </button>
          )}
        </div>

        {/* Bloque de carga de fotografía con barra de progreso */}
        <div className="rounded-2xl bg-linen border border-sand p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-28 h-28 rounded-2xl overflow-hidden bg-parchment border border-sand shrink-0">
            <img
              src={form.imagenUrl}
              alt="Vista previa del producto"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 space-y-2.5 min-w-0">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-earth">
                Fotografía del producto
              </p>
              <p className="text-xs text-earth/90 mt-0.5">
                Sube una foto desde tu celular o computadora (JPG, PNG o WebP). Se comprime automáticamente a menos de 200 KB.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={uploadState.active}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest hover:bg-forest-light disabled:opacity-60 text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                <Upload className="w-4 h-4" />
                {uploadState.active
                  ? 'Procesando foto...'
                  : 'Subir foto desde mi equipo'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFormPhotoChange}
                className="hidden"
              />

              <select
                value={
                  SAMPLE_IMAGES.some((i) => i.url === form.imagenUrl)
                    ? form.imagenUrl
                    : ''
                }
                onChange={(e) => {
                  if (!e.target.value) return;
                  setUploadState({
                    active: false,
                    progress: 0,
                    label: '',
                    info: null,
                  });
                  setForm((p) => ({ ...p, imagenUrl: e.target.value }));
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

            {/* Indicador visual de progreso */}
            {uploadState.active && (
              <div className="space-y-1 pt-0.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-forest">
                  <span>{uploadState.label}</span>
                  <span>{uploadState.progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-sand/70 overflow-hidden">
                  <div
                    className="h-full bg-forest rounded-full transition-all duration-200"
                    style={{ width: `${uploadState.progress}%` }}
                  />
                </div>
              </div>
            )}

            {uploadState.info && !uploadState.active && (
              <p className="text-xs font-semibold text-forest flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {uploadState.info.name} — {uploadState.info.originalSizeKB} KB →{' '}
                  {uploadState.info.sizeKB} KB
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Campos principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Nombre del producto *
            </label>
            <input
              type="text"
              required
              maxLength={140}
              placeholder="Ej. Miel Pura de Flores"
              value={form.nombre}
              onChange={(e) =>
                setForm((p) => ({ ...p, nombre: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Categoría *
            </label>
            <select
              required
              value={form.categoriaId}
              onChange={(e) =>
                setForm((p) => ({ ...p, categoriaId: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
            >
              {sortedCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                  {!c.activa ? ' (oculta)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Precio referencial (USD) *
            </label>
            <input
              type="number"
              step="0.05"
              min="0"
              required
              placeholder="Ej. 5.50"
              value={form.precio}
              onChange={(e) =>
                setForm((p) => ({ ...p, precio: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Presentación / peso
            </label>
            <input
              type="text"
              placeholder="Ej. Frasco de vidrio 250 g"
              value={form.unidad}
              onChange={(e) =>
                setForm((p) => ({ ...p, unidad: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Etiqueta artesanal
            </label>
            <input
              type="text"
              placeholder="Ej. 100% Natural • Hecho a mano"
              value={form.etiquetaArtesanal}
              onChange={(e) =>
                setForm((p) => ({ ...p, etiquetaArtesanal: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Organización / productor
            </label>
            <input
              type="text"
              placeholder={organization.nombre}
              value={form.organizacionNombre}
              onChange={(e) =>
                setForm((p) => ({ ...p, organizacionNombre: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Descripción breve *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Describe el sabor, ingredientes y características principales..."
              value={form.descripcion}
              onChange={(e) =>
                setForm((p) => ({ ...p, descripcion: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-earth mb-1">
              Historia de origen del producto (REQ-03)
            </label>
            <textarea
              rows={3}
              placeholder="Cuenta cómo se cultiva, cosecha o elabora artesanalmente este producto..."
              value={form.historiaProducto}
              onChange={(e) =>
                setForm((p) => ({ ...p, historiaProducto: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm resize-none"
            />
          </div>
        </div>

        {/* Selectores Disponible / Destacado + botón guardar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-sand/70">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-cacao cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.disponible}
                onChange={(e) =>
                  setForm((p) => ({ ...p, disponible: e.target.checked }))
                }
                className="w-4 h-4 accent-forest rounded"
              />
              Disponible para pedidos
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-cacao cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.destacado}
                onChange={(e) =>
                  setForm((p) => ({ ...p, destacado: e.target.checked }))
                }
                className="w-4 h-4 accent-terracotta rounded"
              />
              Producto destacado
            </label>
          </div>

          <div className="flex items-center gap-2.5">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl bg-parchment hover:bg-sand text-cacao text-sm font-bold cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={
                submitting ||
                uploadState.active ||
                sortedCategories.length === 0
              }
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl disabled:opacity-60 text-white text-sm font-bold cursor-pointer shadow-sm ${
                editingId
                  ? 'bg-forest hover:bg-forest-light'
                  : 'bg-terracotta hover:bg-terracotta-dark'
              }`}
            >
              {editingId ? (
                <>
                  <Save className="w-4 h-4" />
                  {submitting ? 'Guardando...' : 'Guardar cambios'}
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  {submitting ? 'Guardando...' : 'Guardar producto en catálogo'}
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* BUSCADOR Y FILTROS DEL LISTADO ADMINISTRATIVO (PASO 3.4) */}
      <div className="rounded-2xl bg-white border border-sand p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-earth absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar producto por nombre, descripción o presentación..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-linen border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/25 focus:border-forest"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-none">
              <Filter className="w-3.5 h-3.5 text-earth absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full sm:w-48 pl-8 pr-3 py-2.5 rounded-xl bg-linen border border-sand text-xs font-bold text-cacao"
                aria-label="Filtrar por categoría"
              >
                <option value="all">Todas las categorías</option>
                {sortedCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={filterAvailability}
              onChange={(e) => setFilterAvailability(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-linen border border-sand text-xs font-bold text-cacao"
              aria-label="Filtrar por disponibilidad"
            >
              <option value="all">Todos los estados</option>
              <option value="available">Solo disponibles</option>
              <option value="out">Solo agotados</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-earth">
          <span>
            Mostrando <strong className="text-cacao">{filteredProducts.length}</strong>{' '}
            de <strong className="text-cacao">{products.length}</strong> productos
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterCategory('all');
                setFilterAvailability('all');
              }}
              className="text-terracotta font-bold hover:underline cursor-pointer"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* LISTADO DE PRODUCTOS */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-sand p-10 text-center space-y-2">
          <p className="font-display font-bold text-lg text-cacao">
            No se encontraron productos con esos filtros
          </p>
          <p className="text-sm text-earth">
            Intenta cambiar la búsqueda o crear un nuevo producto artesanal arriba.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProducts.map((prod) => {
            const isConfirmingDelete = confirmDeleteId === prod.id;
            const isEditingThis = editingId === prod.id;

            return (
              <div
                key={prod.id}
                className={`rounded-2xl bg-white p-4 flex flex-col justify-between gap-3.5 transition-all ${
                  isEditingThis
                    ? 'border-2 border-forest/50 shadow-sm'
                    : 'border border-sand'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={prod.imagenUrl}
                    alt={prod.nombre}
                    className={`w-20 h-20 rounded-xl object-cover shrink-0 bg-parchment ${
                      !prod.disponible ? 'grayscale opacity-65' : ''
                    }`}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="px-2 py-0.5 rounded-full bg-parchment text-[10px] font-bold text-earth">
                        {categoryNameMap[prod.categoriaId] || 'Sin categoría'}
                      </span>
                      {prod.destacado && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-honey-soft text-[10px] font-bold text-cacao">
                          <Sparkles className="w-3 h-3 text-honey" />
                          Destacado
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-cacao leading-snug">
                      {prod.nombre}
                    </h3>
                    <p className="text-xs text-earth mt-0.5">{prod.unidad}</p>
                    <p className="font-extrabold text-forest text-base mt-1">
                      ${Number(prod.precio || 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                {prod.descripcion && (
                  <p className="text-xs text-earth/95 line-clamp-2 leading-relaxed">
                    {prod.descripcion}
                  </p>
                )}

                <div className="pt-3 border-t border-sand/70 flex flex-wrap items-center justify-between gap-2">
                  {/* Interruptor 1 toque Disponible / Agotado */}
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(prod)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      prod.disponible
                        ? 'bg-forest-soft text-forest hover:bg-forest/20'
                        : 'bg-parchment text-earth hover:bg-sand'
                    }`}
                    title="Cambiar disponibilidad en un toque"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        prod.disponible ? 'bg-forest' : 'bg-earth/60'
                      }`}
                    />
                    {prod.disponible ? 'Disponible' : 'Agotado'}
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-linen hover:bg-parchment border border-sand text-[11px] font-bold text-cacao cursor-pointer">
                      <Camera className="w-3.5 h-3.5 text-terracotta" />
                      {replacingPhotoId === prod.id ? 'Subiendo...' : 'Foto'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        disabled={replacingPhotoId === prod.id}
                        onChange={(e) => handleQuickReplacePhoto(prod.id, e)}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => handleStartEdit(prod)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-linen hover:bg-parchment border border-sand text-[11px] font-bold text-cacao cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>

                    {isConfirmingDelete ? (
                      <div className="inline-flex items-center gap-1 bg-terracotta-soft border border-terracotta/30 rounded-xl p-1">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleDeleteProduct(prod)}
                          className="px-2 py-0.5 rounded-lg bg-terracotta text-white text-[11px] font-bold cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-1.5 py-0.5 rounded-lg text-[11px] font-bold text-cacao cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(prod.id)}
                        className="p-1.5 rounded-xl bg-linen hover:bg-terracotta-soft border border-sand text-earth hover:text-terracotta-dark cursor-pointer transition-colors"
                        aria-label={`Eliminar ${prod.nombre}`}
                        title="Eliminar producto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
