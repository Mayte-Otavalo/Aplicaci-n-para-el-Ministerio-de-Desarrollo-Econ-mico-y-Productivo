import { useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  Printer,
  QrCode,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getPublicCatalogUrl } from '../services/config';
import {
  renderQrShareCardDataUrl,
  triggerBrowserDownload,
} from '../utils/qrCardGenerator';
import { buildShareCatalogWhatsAppUrl } from '../utils/whatsapp';

function sanitizeFileSlug(text) {
  return String(text || 'Finca_Villa_Bonita')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Finca_Villa_Bonita';
}

function isLocalUrl(url) {
  return /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(String(url || ''));
}

export function AdminQrPanel({ onNotice, onError }) {
  const { organization } = useStore();

  const defaultPublicUrl = useMemo(() => getPublicCatalogUrl(), []);
  const [customUrl, setCustomUrl] = useState('');
  const [useCustomUrl, setUseCustomUrl] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [cardFormat, setCardFormat] = useState('whatsapp'); // 'whatsapp' | 'mostrador'
  const [cardPreviewUrl, setCardPreviewUrl] = useState('');

  const hiResCanvasWrapRef = useRef(null);
  const svgWrapRef = useRef(null);

  const activeUrl = useMemo(() => {
    if (useCustomUrl && customUrl.trim()) {
      const candidate = customUrl.trim();
      if (/^https?:\/\//i.test(candidate)) return candidate;
      return `https://${candidate}`;
    }
    return defaultPublicUrl;
  }, [useCustomUrl, customUrl, defaultPublicUrl]);

  const fileSlug = useMemo(
    () => sanitizeFileSlug(organization?.nombre),
    [organization?.nombre]
  );

  const showingLocalhost = isLocalUrl(activeUrl);
  const whatsappShareUrl = useMemo(
    () => buildShareCatalogWhatsAppUrl(activeUrl, organization),
    [activeUrl, organization]
  );

  // Actualizar vista previa de la tarjeta HTML5 Canvas cada vez que cambie URL, organización o formato
  useEffect(() => {
    const timer = setTimeout(() => {
      const hiResCanvas = hiResCanvasWrapRef.current?.querySelector('canvas');
      if (!hiResCanvas) return;
      const preview = renderQrShareCardDataUrl(hiResCanvas, {
        organization,
        publicUrl: activeUrl,
        format: cardFormat,
      });
      setCardPreviewUrl(preview);
    }, 60);

    return () => clearTimeout(timer);
  }, [activeUrl, organization, cardFormat]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard?.writeText(activeUrl);
      setCopiedUrl(true);
      onNotice?.('Enlace público copiado al portapapeles.');
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      onError?.('No se pudo copiar automáticamente. Selecciona y copia el enlace manualmente.');
    }
  };

  const handleDownloadQrPng = () => {
    const hiResCanvas = hiResCanvasWrapRef.current?.querySelector('canvas');
    if (!hiResCanvas) {
      onError?.('No se pudo generar el archivo PNG del código QR.');
      return;
    }
    const pngUrl = hiResCanvas.toDataURL('image/png');
    triggerBrowserDownload(pngUrl, `QR_${fileSlug}_1024px.png`);
    onNotice?.('Código QR descargado en PNG de alta resolución (1024×1024 px).');
  };

  const handleDownloadQrSvg = () => {
    const svgEl = svgWrapRef.current?.querySelector('svg');
    if (!svgEl) {
      onError?.('No se pudo generar el archivo SVG vectorial.');
      return;
    }
    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgEl);
    if (!svgString.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgString = svgString.replace(
        '<svg',
        '<svg xmlns="http://www.w3.org/2000/svg"'
      );
    }
    const blob = new Blob(
      [`<?xml version="1.0" encoding="UTF-8"?>\n${svgString}`],
      { type: 'image/svg+xml;charset=utf-8' }
    );
    const blobUrl = URL.createObjectURL(blob);
    triggerBrowserDownload(blobUrl, `QR_${fileSlug}_Vectorial.svg`);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    onNotice?.('Código QR vectorial descargado en formato SVG.');
  };

  const handleDownloadShareCard = () => {
    const hiResCanvas = hiResCanvasWrapRef.current?.querySelector('canvas');
    if (!hiResCanvas) {
      onError?.('No se pudo renderizar la tarjeta visual con código QR.');
      return;
    }
    const dataUrl = renderQrShareCardDataUrl(hiResCanvas, {
      organization,
      publicUrl: activeUrl,
      format: cardFormat,
    });
    if (!dataUrl) {
      onError?.('No se pudo exportar la tarjeta visual.');
      return;
    }
    const suffix =
      cardFormat === 'mostrador' ? 'Cartel_Mostrador' : 'Tarjeta_WhatsApp';
    triggerBrowserDownload(dataUrl, `${fileSlug}_${suffix}.png`);
    onNotice?.(
      cardFormat === 'mostrador'
        ? 'Cartel cuadrado para mostrador (1200×1200 px) descargado.'
        : 'Tarjeta visual para WhatsApp (1080×1350 px) descargada.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Fuentes ocultas en alta resolución para exportación PNG 1024px, SVG vectorial y Canvas */}
      <div className="sr-only" aria-hidden="true">
        <div ref={hiResCanvasWrapRef}>
          <QRCodeCanvas
            value={activeUrl}
            size={1024}
            level="H"
            fgColor="#1E4635"
            bgColor="#FFFFFF"
            includeMargin
          />
        </div>
        <div ref={svgWrapRef}>
          <QRCodeSVG
            value={activeUrl}
            size={1024}
            level="H"
            fgColor="#1E4635"
            bgColor="#FFFFFF"
            includeMargin
          />
        </div>
      </div>

      {/* ALERTA PREVENTIVA SI ESTÁ EN LOCALHOST */}
      {showingLocalhost && (
        <div className="rounded-2xl bg-honey-soft border border-honey/45 p-4 flex items-start gap-3 text-xs sm:text-sm text-cacao">
          <AlertTriangle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-cacao">
              El QR actual apunta a una URL local ({activeUrl})
            </p>
            <p className="text-earth leading-relaxed">
              Los teléfonos externos no pueden abrir <code>localhost</code>. Para pruebas reales o impresión, abre este panel desde tu URL pública en Vercel, configura <code>VITE_PUBLIC_APP_URL</code> en <code>.env</code> o ingresa temporalmente tu enlace público abajo.
            </p>
          </div>
        </div>
      )}

      {/* BLOQUE 1: CÓDIGO QR Y ENLACE COMPARTIBLE (PASO 5.1 — REQ-05) */}
      <section className="rounded-3xl bg-white border border-sand p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-3xl bg-linen border border-sand">
          <div className="p-4 bg-white rounded-2xl shadow-sm border border-sand">
            <QRCodeCanvas
              value={activeUrl}
              size={228}
              level="H"
              fgColor="#1E4635"
              bgColor="#FFFFFF"
              includeMargin
            />
          </div>
          <p className="text-xs font-bold text-forest mt-4 inline-flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5" />
            QR Permanente • Corrección Alta (Nivel H)
          </p>
          <p className="text-[11px] text-earth mt-1 text-center">
            100% gratuito, sin caducidad ni marcas de agua
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-soft text-forest text-[11px] font-bold uppercase tracking-wider">
              REQ-05 • Enlace y Código QR
            </span>
            <h2 className="font-display font-bold text-2xl text-cacao mt-2">
              Código QR Descargable y Enlace Directo
            </h2>
            <p className="text-sm text-earth leading-relaxed mt-1">
              Comparte este enlace por WhatsApp o descarga el QR en alta resolución para imprimirlo en empaques, ferias y letreros. Tus clientes ingresan al catálogo sin instalar ninguna app.
            </p>
          </div>

          {/* Enlace activo */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wide text-earth inline-flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-terracotta" />
                URL destino del QR
              </label>
              <button
                type="button"
                onClick={() => {
                  setUseCustomUrl((prev) => !prev);
                  if (!useCustomUrl && !customUrl) {
                    setCustomUrl('https://finca-villa-bonita.vercel.app/catalogo');
                  }
                }}
                className="text-xs font-bold text-forest hover:underline cursor-pointer"
              >
                {useCustomUrl
                  ? 'Usar URL automática'
                  : 'Probar con otra URL pública'}
              </button>
            </div>

            {useCustomUrl ? (
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://tu-proyecto.vercel.app/catalogo"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-linen border border-forest/40 font-mono text-xs text-cacao focus:outline-none focus:ring-2 focus:ring-forest/25"
                />
                <button
                  type="button"
                  onClick={() => {
                    setUseCustomUrl(false);
                    setCustomUrl('');
                  }}
                  className="px-3 py-2 rounded-xl bg-parchment hover:bg-sand text-xs font-bold text-earth cursor-pointer"
                  title="Restaurar URL automática"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-linen border border-sand font-mono text-xs text-cacao break-all">
                {activeUrl}
              </div>
            )}
          </div>

          {/* Acciones de enlace */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-parchment hover:bg-sand text-cacao text-xs sm:text-sm font-bold cursor-pointer transition-colors"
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

            <a
              href={activeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linen hover:bg-parchment border border-sand text-cacao text-xs sm:text-sm font-bold transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-forest" />
              Abrir catálogo
            </a>

            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Difundir por WhatsApp
            </a>
          </div>

          {/* Descargas del QR en PNG y SVG */}
          <div className="pt-3 border-t border-sand space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-earth">
              Descargar código QR para diseño o impresión
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownloadQrPng}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white text-sm font-bold shadow-sm cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                Descargar PNG (1024 px)
              </button>

              <button
                type="button"
                onClick={handleDownloadQrSvg}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-forest hover:bg-forest-light text-white text-sm font-bold shadow-sm cursor-pointer transition-colors"
              >
                <FileCode2 className="w-4 h-4" />
                Descargar SVG (Vectorial)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BLOQUE 2: TARJETA VISUAL DESCARGABLE CON HTML5 CANVAS (PASO 5.2) */}
      <section className="rounded-3xl bg-white border border-sand p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-honey-soft text-cacao text-[11px] font-bold uppercase tracking-wider border border-honey/40">
              <Sparkles className="w-3.5 h-3.5 text-terracotta" />
              HTML5 Canvas • Lista para difundir
            </span>
            <h3 className="font-display font-bold text-2xl text-cacao mt-2">
              Tarjeta Visual con QR para WhatsApp y Mostrador
            </h3>
            <p className="text-sm text-earth leading-relaxed mt-1">
              Genera automáticamente una pieza gráfica con la identidad de{' '}
              <strong>{organization.nombre}</strong>, su teléfono de contacto, horario y el código QR en alta definición. Lista para publicar en estados de WhatsApp o imprimir para tu puesto de venta.
            </p>
          </div>

          {/* Selector de formato */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-earth">
              Elige el formato de la tarjeta
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCardFormat('whatsapp')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  cardFormat === 'whatsapp'
                    ? 'bg-forest-soft border-forest text-forest ring-2 ring-forest/15'
                    : 'bg-linen border-sand text-cacao hover:bg-parchment'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <ImageIcon className="w-4 h-4 shrink-0" />
                  Tarjeta WhatsApp
                </div>
                <p className="text-xs text-earth mt-1">
                  Formato vertical 4:5 (1080×1350 px), ideal para chats, estados y redes.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setCardFormat('mostrador')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  cardFormat === 'mostrador'
                    ? 'bg-forest-soft border-forest text-forest ring-2 ring-forest/15'
                    : 'bg-linen border-sand text-cacao hover:bg-parchment'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Printer className="w-4 h-4 shrink-0" />
                  Cartel Mostrador
                </div>
                <p className="text-xs text-earth mt-1">
                  Formato cuadrado 1:1 (1200×1200 px), ideal para imprimir en mesa o ferias.
                </p>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadShareCard}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm shadow-md cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            {cardFormat === 'mostrador'
              ? 'Descargar Cartel Mostrador (PNG)'
              : 'Descargar Tarjeta WhatsApp (PNG)'}
          </button>

          <div className="rounded-2xl bg-linen border border-sand p-4 space-y-1.5 text-xs text-earth">
            <p className="font-bold text-cacao">
              Recomendaciones rápidas de impresión
            </p>
            <ul className="list-disc pl-4 space-y-1 leading-relaxed">
              <li>
                Para empaques o etiquetas, imprime el QR con un tamaño mínimo de <strong>3 × 3 cm</strong> y buen contraste.
              </li>
              <li>
                Escanea el código impreso con al menos un celular Android y un iPhone antes de imprimir copias masivas.
              </li>
              <li>
                Si más adelante adquieren un dominio propio (ej. <code>.com</code>), bastará con actualizar <code>VITE_PUBLIC_APP_URL</code> y regenerar el QR aquí sin costo.
              </li>
            </ul>
          </div>
        </div>

        {/* Vista previa en vivo de la tarjeta */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-sm rounded-3xl bg-parchment border border-sand p-4 shadow-inner">
            <p className="text-[11px] font-bold uppercase tracking-wider text-earth text-center mb-3">
              Vista previa en vivo ({cardFormat === 'mostrador' ? '1200×1200' : '1080×1350'} px)
            </p>
            {cardPreviewUrl ? (
              <img
                src={cardPreviewUrl}
                alt={`Vista previa de tarjeta QR de ${organization.nombre}`}
                className="w-full h-auto rounded-2xl shadow-md border border-sand"
              />
            ) : (
              <div className="aspect-4/5 rounded-2xl bg-linen animate-pulse flex items-center justify-center text-xs text-earth">
                Generando vista previa...
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
