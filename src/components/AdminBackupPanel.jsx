import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  HardDriveDownload,
  Mail,
  QrCode,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isCloudinaryConfigured } from '../services/config';
import {
  exportFullBackupJson,
  exportOrdersCsv,
  exportProductsCsv,
} from '../utils/backupExport';

export function AdminBackupPanel({ onNotice, onError }) {
  const {
    storageMode,
    isFirebaseConfigured,
    isEmailConfigured,
    organization,
    categories,
    products,
    orders,
    clearPilotOrders,
  } = useStore();

  const [confirmMode, setConfirmMode] = useState(null); // null | 'attended' | 'all'
  const [clearing, setClearing] = useState(false);

  const attendedCount = orders.filter((o) => o.estado === 'Atendido').length;

  const handleExportProducts = () => {
    try {
      const file = exportProductsCsv(products, categories, organization?.nombre);
      onNotice?.(`Respaldo de productos descargado (${file}).`);
    } catch (err) {
      onError?.(err?.message || 'No se pudo exportar el archivo CSV de productos.');
    }
  };

  const handleExportOrders = () => {
    try {
      const file = exportOrdersCsv(orders, organization?.nombre);
      onNotice?.(`Respaldo de pedidos descargado (${file}).`);
    } catch (err) {
      onError?.(err?.message || 'No se pudo exportar el archivo CSV de pedidos.');
    }
  };

  const handleExportJson = () => {
    try {
      const file = exportFullBackupJson({
        organization,
        categories,
        products,
        orders,
        storageMode,
      });
      onNotice?.(`Respaldo integral JSON descargado (${file}).`);
    } catch (err) {
      onError?.(err?.message || 'No se pudo exportar el respaldo JSON.');
    }
  };

  const handleClearPilot = async (onlyAttended) => {
    setClearing(true);
    try {
      const count = await clearPilotOrders(onlyAttended);
      setConfirmMode(null);
      if (count === 0) {
        onNotice?.('No había pedidos para limpiar con esa selección.');
      } else {
        onNotice?.(
          `Se limpiaron ${count} ${
            count === 1 ? 'pedido' : 'pedidos'
          } de prueba correctamente.`
        );
      }
    } catch (err) {
      onError?.(err?.message || 'No se pudieron limpiar los pedidos.');
    } finally {
      setClearing(false);
    }
  };

  const freeTierChecks = [
    {
      name: 'Firebase Auth + Cloud Firestore',
      plan: 'Plan Spark ($0/mes)',
      quota: '1 GiB • 50,000 lecturas/día • 20,000 escrituras/día',
      active: isFirebaseConfigured,
      statusText: isFirebaseConfigured
        ? 'Conectado en vivo'
        : 'Modo demo local (.env pendiente)',
      icon: Database,
    },
    {
      name: 'Cloudinary (Optimización de Fotos)',
      plan: 'Plan Free ($0/mes)',
      quota: '25 créditos/mes + compresión local obligatoria < 200 KB',
      active: isCloudinaryConfigured,
      statusText: isCloudinaryConfigured
        ? 'Preset Unsigned activo'
        : 'Compresión local activa (.env opcional)',
      icon: Cloud,
    },
    {
      name: 'Código QR y Tarjetas Canvas',
      plan: 'Local 100% ($0/mes)',
      quota: 'Generación ilimitada en navegador (PNG 1024 px, SVG y Canvas)',
      active: true,
      statusText: 'Activo sin caducidad',
      icon: QrCode,
    },
    {
      name: 'Alertas por Correo (EmailJS)',
      plan: 'Plan Free ($0/mes)',
      quota: 'Hasta 200 correos/mes sin servidor propio (opcional)',
      active: isEmailConfigured,
      statusText: isEmailConfigured
        ? 'Alertas activas'
        : 'Opcional (pedidos siempre guardados en panel)',
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-6">
      {/* BLOQUE 1: EXPORTACIÓN DE RESPALDOS (PASO 8.3) */}
      <section className="rounded-3xl bg-white border border-sand p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-soft text-forest text-[11px] font-bold uppercase tracking-wider">
              <HardDriveDownload className="w-3.5 h-3.5" />
              Copia de Seguridad Local ($0 USD)
            </span>
            <h2 className="font-display font-bold text-2xl text-cacao mt-2">
              Exportar Respaldo de Catálogo y Pedidos
            </h2>
            <p className="text-sm text-earth mt-1 max-w-2xl leading-relaxed">
              Descarga copias de seguridad en tu computadora con un clic. Los archivos <strong>CSV</strong> incluyen codificación UTF-8 lista para abrir en <strong>Microsoft Excel</strong> o Google Sheets sin perder tildes ni la letra ñ.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-linen border border-sand p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-forest-soft text-forest flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-cacao">
                Productos (CSV Excel)
              </h3>
              <p className="text-xs text-earth leading-relaxed">
                Exporta los <strong>{products.length} productos</strong> actuales con categorías, precios, disponibilidad, descripciones e historias de origen.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportProducts}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              Descargar Productos (.csv)
            </button>
          </div>

          <div className="rounded-2xl bg-linen border border-sand p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-terracotta-soft text-terracotta flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-cacao">
                Pedidos (CSV Excel)
              </h3>
              <p className="text-xs text-earth leading-relaxed">
                Exporta los <strong>{orders.length} pedidos</strong> registrados con código, fecha, estado, datos del comprador, detalle de ítems y total referencial.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportOrders}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              Descargar Pedidos (.csv)
            </button>
          </div>

          <div className="rounded-2xl bg-linen border border-sand p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-honey-soft text-cacao flex items-center justify-center border border-honey/40">
                <FileJson className="w-5 h-5 text-terracotta" />
              </div>
              <h3 className="font-display font-bold text-lg text-cacao">
                Respaldo Integral (JSON)
              </h3>
              <p className="text-xs text-earth leading-relaxed">
                Copia técnica completa en un solo archivo: perfil de la organización, {categories.length} categorías, {products.length} productos y {orders.length} pedidos.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportJson}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-cacao hover:bg-forest text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              Descargar Respaldo (.json)
            </button>
          </div>
        </div>
      </section>

      {/* BLOQUE 2: AUDITORÍA DE SEGURIDAD Y CUOTAS GRATUITAS $0 USD (PASOS 8.1 y 8.2) */}
      <section className="rounded-3xl bg-white border border-sand p-6 sm:p-7 space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-honey-soft text-cacao border border-honey/40 text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-forest" />
            Auditoría de Seguridad y Cuotas $0 USD
          </span>
          <h3 className="font-display font-bold text-xl text-cacao mt-2">
            Estado de la Infraestructura Gratuita
          </h3>
          <p className="text-sm text-earth mt-1">
            Verifica que la plataforma opera dentro de las capas gratuitas y mantiene la separación de roles (REQ-06) sin cobros en línea.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {freeTierChecks.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="rounded-2xl bg-linen border border-sand p-4 flex items-start gap-3.5"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    item.active
                      ? 'bg-forest-soft text-forest'
                      : 'bg-parchment text-earth'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-sm text-cacao">{item.name}</p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.active
                          ? 'bg-forest-soft text-forest'
                          : 'bg-parchment text-earth'
                      }`}
                    >
                      {item.statusText}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-forest">
                    {item.plan}
                  </p>
                  <p className="text-[11px] text-earth leading-relaxed">
                    {item.quota}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-forest-soft border border-forest/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-forest">
          <span className="inline-flex items-start sm:items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            Reglas activas: lectura pública de catálogo, creación de pedidos sin campos de tarjeta/pago y escritura administrativa exclusiva con Firebase Auth.
          </span>
        </div>
      </section>

      {/* BLOQUE 3: LIMPIEZA DE PEDIDOS DE PRUEBA DEL PILOTO (PASO 7.5) */}
      <section className="rounded-3xl bg-white border border-sand p-6 sm:p-7 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracotta-soft text-terracotta flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-cacao">
              Limpieza Post-Piloto de Pedidos de Prueba (Paso 7.5)
            </h3>
            <p className="text-xs sm:text-sm text-earth mt-0.5 leading-relaxed">
              Úsalo al finalizar las pruebas piloto para dejar la bandeja ordenada antes de lanzar oficialmente. Te recomendamos descargar primero un <strong>Respaldo de Pedidos (.csv)</strong> arriba.
            </p>
          </div>
        </div>

        {confirmMode ? (
          <div className="rounded-2xl bg-terracotta-soft border border-terracotta/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-bold text-terracotta-dark">
              {confirmMode === 'attended'
                ? `¿Confirmas eliminar ${attendedCount} pedido(s) en estado "Atendido"? Esta acción no se puede deshacer.`
                : `¿Confirmas eliminar TODOS los ${orders.length} pedidos actuales de prueba? Esta acción no se puede deshacer.`}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={clearing}
                onClick={() => handleClearPilot(confirmMode === 'attended')}
                className="px-4 py-2 rounded-xl bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {clearing ? 'Limpiando...' : 'Sí, confirmar'}
              </button>
              <button
                type="button"
                disabled={clearing}
                onClick={() => setConfirmMode(null)}
                className="px-4 py-2 rounded-xl bg-white border border-sand text-cacao text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={attendedCount === 0}
              onClick={() => setConfirmMode('attended')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-parchment hover:bg-sand disabled:opacity-45 text-cacao text-xs font-bold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-terracotta" />
              Limpiar pedidos atendidos ({attendedCount})
            </button>

            <button
              type="button"
              disabled={orders.length === 0}
              onClick={() => setConfirmMode('all')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linen hover:bg-terracotta-soft border border-sand disabled:opacity-45 text-terracotta-dark text-xs font-bold cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar todos los pedidos de prueba ({orders.length})
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
