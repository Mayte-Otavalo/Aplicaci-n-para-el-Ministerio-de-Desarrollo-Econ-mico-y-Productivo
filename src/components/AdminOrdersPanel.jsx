import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Download,
  Filter,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildAdminOrderWhatsAppUrl,
  formatOrderSummaryText,
} from '../utils/whatsapp';
import { exportOrdersCsv } from '../utils/backupExport';

const STATUS_OPTIONS = ['Nuevo', 'En revisión', 'Atendido'];

function statusBadgeStyle(estado) {
  if (estado === 'Nuevo') {
    return 'bg-terracotta-soft text-terracotta-dark border-terracotta/30';
  }
  if (estado === 'En revisión') {
    return 'bg-honey-soft text-cacao border-honey/45';
  }
  return 'bg-forest-soft text-forest border-forest/25';
}

function getNextStatusAction(estado) {
  if (estado === 'Nuevo') {
    return { next: 'En revisión', label: 'Pasar a revisión' };
  }
  if (estado === 'En revisión') {
    return { next: 'Atendido', label: 'Marcar atendido' };
  }
  return null;
}

export function AdminOrdersPanel({ onNotice, onError }) {
  const { organization, orders, updateOrderStatus, deleteOrder } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'Nuevo' | 'En revisión' | 'Atendido'
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'Retiro en finca' | 'Entrega a coordinar'
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [copiedOrderId, setCopiedOrderId] = useState(null);

  const metrics = useMemo(() => {
    let nuevos = 0;
    let enRevision = 0;
    let atendidos = 0;
    let montoTotal = 0;

    orders.forEach((order) => {
      if (order.estado === 'Nuevo') nuevos += 1;
      else if (order.estado === 'En revisión') enRevision += 1;
      else if (order.estado === 'Atendido') atendidos += 1;
      montoTotal += Number(order.subtotalReferencial || 0);
    });

    return { nuevos, enRevision, atendidos, montoTotal };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        filterStatus === 'all' || order.estado === filterStatus;
      const matchesMode =
        filterMode === 'all' || order.modalidadEntrega === filterMode;

      const matchesQuery =
        !q ||
        (order.codigoPedido || '').toLowerCase().includes(q) ||
        (order.clienteNombre || '').toLowerCase().includes(q) ||
        (order.clienteTelefono || '').toLowerCase().includes(q) ||
        (order.direccionONota || '').toLowerCase().includes(q) ||
        (order.items || []).some((item) =>
          (item.nombre || '').toLowerCase().includes(q)
        );

      return matchesStatus && matchesMode && matchesQuery;
    });
  }, [orders, searchQuery, filterStatus, filterMode]);

  const handleChangeStatus = async (order, nextStatus) => {
    if (order.estado === nextStatus) return;
    setBusyOrderId(order.id);
    try {
      await updateOrderStatus(order.id, nextStatus);
      onNotice?.(
        `Pedido ${order.codigoPedido} actualizado a "${nextStatus}".`
      );
    } catch (err) {
      onError?.(
        err?.message || 'No se pudo actualizar el estado del pedido.'
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDeleteOrder = async (order) => {
    setBusyOrderId(order.id);
    try {
      await deleteOrder(order.id);
      setConfirmDeleteId(null);
      onNotice?.(`Pedido ${order.codigoPedido} eliminado correctamente.`);
    } catch (err) {
      onError?.(err?.message || 'No se pudo eliminar el pedido.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleCopySummary = (order) => {
    const text = formatOrderSummaryText(order, organization?.nombre);
    navigator.clipboard?.writeText(text);
    setCopiedOrderId(order.id);
    onNotice?.(`Resumen de ${order.codigoPedido} copiado al portapapeles.`);
    setTimeout(() => {
      setCopiedOrderId((prev) => (prev === order.id ? null : prev));
    }, 2200);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || filterStatus !== 'all' || filterMode !== 'all';

  return (
    <div className="space-y-6">
      {/* RESUMEN RÁPIDO DE ESTADOS (CLICKEABLE PARA FILTRAR) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() =>
            setFilterStatus((prev) => (prev === 'Nuevo' ? 'all' : 'Nuevo'))
          }
          className={`text-left rounded-2xl bg-white border p-4 transition-all cursor-pointer ${
            filterStatus === 'Nuevo'
              ? 'border-terracotta ring-2 ring-terracotta/15'
              : 'border-sand hover:border-terracotta/40'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
            Nuevos
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-terracotta mt-1">
            {metrics.nuevos}
          </p>
          <p className="text-[11px] text-earth mt-0.5">Por contactar</p>
        </button>

        <button
          type="button"
          onClick={() =>
            setFilterStatus((prev) =>
              prev === 'En revisión' ? 'all' : 'En revisión'
            )
          }
          className={`text-left rounded-2xl bg-white border p-4 transition-all cursor-pointer ${
            filterStatus === 'En revisión'
              ? 'border-honey ring-2 ring-honey/25'
              : 'border-sand hover:border-honey/50'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
            En revisión
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-cacao mt-1">
            {metrics.enRevision}
          </p>
          <p className="text-[11px] text-earth mt-0.5">Coordinando entrega</p>
        </button>

        <button
          type="button"
          onClick={() =>
            setFilterStatus((prev) =>
              prev === 'Atendido' ? 'all' : 'Atendido'
            )
          }
          className={`text-left rounded-2xl bg-white border p-4 transition-all cursor-pointer ${
            filterStatus === 'Atendido'
              ? 'border-forest ring-2 ring-forest/15'
              : 'border-sand hover:border-forest/40'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
            Atendidos
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-forest mt-1">
            {metrics.atendidos}
          </p>
          <p className="text-[11px] text-earth mt-0.5">Completados</p>
        </button>

        <div className="rounded-2xl bg-white border border-sand p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
            Total referencial
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-forest mt-1">
            ${metrics.montoTotal.toFixed(2)}
          </p>
          <p className="text-[11px] text-earth mt-0.5">
            {orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'} (sin cobro en app)
          </p>
        </div>
      </div>

      {/* BARRA DE BÚSQUEDA Y FILTROS */}
      <div className="rounded-3xl bg-white border border-sand p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-earth absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por código (FVB-...), cliente, teléfono o producto..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-linen border border-sand text-sm text-cacao placeholder:text-earth/70 focus:outline-none focus:ring-2 focus:ring-forest/25 focus:border-forest"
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

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-earth shrink-0 hidden sm:block" />
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
              aria-label="Filtrar por modalidad de entrega"
              className="w-full md:w-52 px-3.5 py-2.5 rounded-xl bg-linen border border-sand text-sm font-semibold text-cacao cursor-pointer"
            >
              <option value="all">Todas las modalidades</option>
              <option value="Retiro en finca">Retiro en finca</option>
              <option value="Entrega a coordinar">Entrega a coordinar</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'Todos', count: orders.length },
              { id: 'Nuevo', label: 'Nuevos', count: metrics.nuevos },
              {
                id: 'En revisión',
                label: 'En revisión',
                count: metrics.enRevision,
              },
              { id: 'Atendido', label: 'Atendidos', count: metrics.atendidos },
            ].map((pill) => {
              const active = filterStatus === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilterStatus(pill.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-forest text-white shadow-2xs'
                      : 'bg-parchment text-cacao hover:bg-sand'
                  }`}
                >
                  {pill.label} ({pill.count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('all');
                  setFilterMode('all');
                }}
                className="text-xs font-bold text-terracotta-dark underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
            <button
              type="button"
              disabled={orders.length === 0}
              onClick={() => {
                const file = exportOrdersCsv(
                  filteredOrders.length > 0 ? filteredOrders : orders,
                  organization?.nombre
                );
                onNotice?.(`Pedidos exportados a Excel/CSV (${file}).`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-linen hover:bg-parchment border border-sand disabled:opacity-45 text-xs font-bold text-forest cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar CSV
            </button>
          </div>
        </div>
      </div>

      {/* LISTADO DE PEDIDOS */}
      {orders.length === 0 ? (
        <div className="rounded-3xl bg-white border border-sand p-10 text-center space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-parchment text-earth flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <p className="font-display font-bold text-xl text-cacao">
            Todavía no hay pedidos registrados
          </p>
          <p className="text-sm text-earth max-w-md mx-auto">
            Cuando un comprador arme su carrito y envíe su pedido desde <strong>/catalogo</strong>, aparecerá aquí en tiempo real listo para coordinar entrega y pago.
          </p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-3xl bg-white border border-sand p-10 text-center space-y-3">
          <p className="font-display font-bold text-lg text-cacao">
            No encontramos pedidos con ese filtro
          </p>
          <p className="text-sm text-earth">
            Intenta cambiar el estado seleccionado o limpiar el buscador.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
              setFilterMode('all');
            }}
            className="px-4 py-2 rounded-xl bg-forest text-white text-xs font-bold cursor-pointer"
          >
            Mostrar todos los pedidos
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const nextAction = getNextStatusAction(order.estado);
            const whatsappUrl = buildAdminOrderWhatsAppUrl(order, organization);
            const totalUnits = (order.items || []).reduce(
              (acc, item) => acc + Number(item.cantidad || 0),
              0
            );
            const isBusy = busyOrderId === order.id;
            const isConfirmingDelete = confirmDeleteId === order.id;

            return (
              <article
                key={order.id}
                className="rounded-3xl bg-white border border-sand p-5 sm:p-6 space-y-4 shadow-2xs"
              >
                {/* Cabecera del pedido */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-sand/70">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-xl text-forest">
                        {order.codigoPedido}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-bold border ${statusBadgeStyle(
                          order.estado
                        )}`}
                      >
                        {order.estado}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-parchment text-cacao text-[11px] font-semibold">
                        {order.modalidadEntrega === 'Entrega a coordinar' ? (
                          <Truck className="w-3 h-3 text-terracotta" />
                        ) : (
                          <MapPin className="w-3 h-3 text-forest" />
                        )}
                        {order.modalidadEntrega}
                      </span>
                    </div>

                    <p className="inline-flex items-center gap-1.5 text-xs text-earth">
                      <Clock className="w-3.5 h-3.5" />
                      {order.creadoEn} • {totalUnits}{' '}
                      {totalUnits === 1 ? 'unidad' : 'unidades'}
                    </p>
                  </div>

                  {/* Controles de estado y coordinación */}
                  <div className="flex flex-wrap items-center gap-2">
                    {nextAction && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleChangeStatus(order, nextAction.next)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white text-xs font-bold shadow-2xs cursor-pointer"
                      >
                        {nextAction.next === 'Atendido' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5" />
                        )}
                        {nextAction.label}
                      </button>
                    )}

                    <select
                      value={order.estado}
                      disabled={isBusy}
                      onChange={(e) => handleChangeStatus(order, e.target.value)}
                      aria-label={`Cambiar estado del pedido ${order.codigoPedido}`}
                      className="px-3 py-2 rounded-xl bg-parchment border border-sand text-xs font-bold text-cacao cursor-pointer disabled:opacity-60"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold transition-colors"
                        title="Abrir WhatsApp con mensaje prellenado para coordinar"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopySummary(order)}
                      className="p-2 rounded-xl bg-linen hover:bg-parchment border border-sand text-earth hover:text-cacao cursor-pointer"
                      title="Copiar resumen del pedido"
                      aria-label={`Copiar resumen de ${order.codigoPedido}`}
                    >
                      {copiedOrderId === order.id ? (
                        <Check className="w-4 h-4 text-forest" />
                      ) : (
                        <ClipboardCopy className="w-4 h-4" />
                      )}
                    </button>

                    {isConfirmingDelete ? (
                      <div className="inline-flex items-center gap-1.5 bg-terracotta-soft border border-terracotta/30 rounded-xl p-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteOrder(order)}
                          className="px-2.5 py-1 rounded-lg bg-terracotta text-white text-xs font-bold cursor-pointer"
                        >
                          Eliminar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg text-xs font-bold text-cacao cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(order.id)}
                        className="p-2 rounded-xl bg-linen hover:bg-terracotta-soft border border-sand text-earth hover:text-terracotta-dark cursor-pointer transition-colors"
                        title="Eliminar pedido"
                        aria-label={`Eliminar pedido ${order.codigoPedido}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Cuerpo del pedido */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-2xl bg-linen border border-sand/60 p-4 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
                      Datos del comprador
                    </p>
                    <p className="font-bold text-base text-cacao">
                      {order.clienteNombre}
                    </p>
                    <a
                      href={`tel:${String(order.clienteTelefono || '').replace(
                        /[^\d+]/g,
                        ''
                      )}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5 text-terracotta" />
                      {order.clienteTelefono}
                    </a>
                    <p className="text-xs text-earth pt-1.5 border-t border-sand/60 leading-relaxed">
                      <strong className="text-cacao">Nota / referencia:</strong>{' '}
                      {order.direccionONota || 'Sin observaciones adicionales.'}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-linen border border-sand/60 p-4 flex flex-col justify-between gap-2">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-earth">
                        Detalle de productos
                      </p>
                      {(order.items || []).map((item, idx) => (
                        <div
                          key={`${order.id}-${item.productoId || idx}`}
                          className="flex items-start justify-between gap-2 text-xs text-cacao"
                        >
                          <span>
                            <strong className="text-forest">
                              {item.cantidad}×
                            </strong>{' '}
                            {item.nombre}
                          </span>
                          <span className="font-bold shrink-0">
                            $
                            {(
                              Number(item.precio || 0) *
                              Number(item.cantidad || 0)
                            ).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2.5 mt-1 border-t border-sand flex items-center justify-between">
                      <div>
                        <span className="block text-xs font-extrabold text-cacao">
                          Total referencial
                        </span>
                        <span className="text-[10px] text-earth">
                          Pago externo — sin cobro en app
                        </span>
                      </div>
                      <span className="text-lg font-extrabold text-forest">
                        ${Number(order.subtotalReferencial || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
