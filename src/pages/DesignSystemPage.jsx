import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Layers,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Type,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

const PALETTE = [
  {
    name: 'Verde Bosque Artesanal',
    role: 'Primario • Origen, campo y confianza',
    hex: '#1E4635',
    bgClass: 'bg-forest',
    textLight: true,
    usage: 'Encabezados, categorías activas, precios y barra lateral admin.',
  },
  {
    name: 'Terracota / Barro Cocido',
    role: 'Acento CTA • Calor hecho a mano',
    hex: '#C2592B',
    bgClass: 'bg-terracotta',
    textLight: true,
    usage: 'Botones “+ Agregar”, confirmar pedido, contador del carrito.',
  },
  {
    name: 'Dorado Miel',
    role: 'Acento secundario • Sello artesanal',
    hex: '#D49424',
    bgClass: 'bg-honey',
    textLight: false,
    usage: 'Etiquetas de origen, avisos sin pagos en línea y destacados.',
  },
  {
    name: 'Lino Natural',
    role: 'Fondo principal • Papel orgánico',
    hex: '#FAF6F0',
    bgClass: 'bg-linen border border-sand',
    textLight: false,
    usage: 'Lienzo cálido que resalta las fotografías reales de productos.',
  },
  {
    name: 'Pergamino Suave',
    role: 'Superficie secundaria • Narrativa',
    hex: '#F3ECE1',
    bgClass: 'bg-parchment border border-sand',
    textLight: false,
    usage: 'Bloques de “Historia de origen” y fondos de apoyo.',
  },
  {
    name: 'Carbón Cacao',
    role: 'Texto principal • Alta legibilidad',
    hex: '#261C15',
    bgClass: 'bg-cacao',
    textLight: true,
    usage: 'Títulos y lectura cómoda sin la frialdad del negro puro.',
  },
];

export function DesignSystemPage() {
  const [copiedHex, setCopiedHex] = useState('');

  const handleCopy = (hex) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(''), 1800);
  };

  return (
    <div className="min-h-screen bg-linen artisan-grain">
      <header className="bg-white border-b border-sand sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <BrandMark />
          <div className="flex items-center gap-2.5">
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-parchment hover:bg-sand text-cacao text-sm font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Ver Catálogo
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-white text-sm font-bold hover:bg-forest-light transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Ver Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Encabezado */}
        <section className="rounded-3xl bg-forest text-white p-7 sm:p-10 space-y-4 shadow-md">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 text-honey-soft text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-honey" />
            Entregable Semana 1 • Propuesta Creativa Artesanal
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-bold leading-tight">
            Sistema Visual y Paleta de Colores para Producto Artesanal
          </h1>
          <p className="text-linen/85 max-w-2xl text-sm sm:text-base leading-relaxed">
            Combinamos la rapidez de selección de un <strong>kiosco de autoservicio</strong> (botones amplios, categorías táctiles y fotos protagonistas) con una <strong>estética artesanal cálida y cercana</strong> que transmite origen, confianza y elaboración a mano.
          </p>
        </section>

        {/* Paleta de colores */}
        <section className="space-y-5">
          <div className="flex items-center gap-2.5">
            <Palette className="w-6 h-6 text-terracotta" />
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-cacao">
              1. Paleta Cromática Artesanal
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PALETTE.map((swatch) => (
              <div
                key={swatch.hex}
                className="rounded-3xl bg-white border border-sand overflow-hidden shadow-xs"
              >
                <div
                  className={`h-28 p-4 flex items-end justify-between ${swatch.bgClass}`}
                >
                  <span
                    className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                      swatch.textLight
                        ? 'bg-black/20 text-white'
                        : 'bg-white/80 text-cacao'
                    }`}
                  >
                    {swatch.hex}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(swatch.hex)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      swatch.textLight
                        ? 'bg-white/20 text-white hover:bg-white/30'
                        : 'bg-cacao/10 text-cacao hover:bg-cacao/20'
                    }`}
                  >
                    {copiedHex === swatch.hex ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-display font-bold text-lg text-cacao">
                    {swatch.name}
                  </h3>
                  <p className="text-xs font-bold text-terracotta">
                    {swatch.role}
                  </p>
                  <p className="text-xs text-earth leading-relaxed pt-1">
                    {swatch.usage}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tipografía y principios */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-sand p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-forest font-bold text-sm uppercase tracking-wider">
              <Type className="w-4 h-4 text-terracotta" />
              2. Emparejamiento Tipográfico
            </div>
            <div className="space-y-4 divide-y divide-sand">
              <div className="pb-4">
                <span className="text-xs font-bold text-earth uppercase">
                  Títulos e Historia — Fraunces (Serif Artesanal)
                </span>
                <p className="font-display text-3xl font-bold text-forest mt-1">
                  Cacao fino hecho a mano
                </p>
                <p className="text-xs text-earth mt-1">
                  Aporta carácter editorial, calidez orgánica y sensación de etiqueta artesanal.
                </p>
              </div>
              <div className="pt-4">
                <span className="text-xs font-bold text-earth uppercase">
                  Interfaz, Precios y Botones — Plus Jakarta Sans
                </span>
                <p className="text-xl font-bold text-cacao mt-1">
                  $4.50 • + Agregar al carrito • Retiro en finca
                </p>
                <p className="text-xs text-earth mt-1">
                  Máxima claridad numérica y táctil en pantallas móviles pequeñas.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-sand p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-forest font-bold text-sm uppercase tracking-wider">
              <Smartphone className="w-4 h-4 text-terracotta" />
              3. Principios UX del Proyecto
            </div>
            <ul className="space-y-3 text-sm text-cacao">
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-forest-soft text-forest font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  <strong>Estilo autoservicio (REQ-01):</strong> Categorías fijas arriba, tarjetas grandes con foto 1:1 y botón directo <em>+ Agregar</em> en 1 toque.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-forest-soft text-forest font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  <strong>Valor artesanal (REQ-03):</strong> Cada producto tiene su propia historia de origen sin sobrecargar la vista rápida.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-forest-soft text-forest font-bold text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  <strong>Cero fricción y sin pagos (REQ-04):</strong> Sin registro obligatorio para comprar y aviso transparente de pago externo.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-forest-soft text-forest font-bold text-xs flex items-center justify-center shrink-0">
                  4
                </span>
                <span>
                  <strong>Infraestructura $0 USD:</strong> React + Vite + Tailwind en Vercel, Firebase Spark, Cloudinary Free y QR local sin caducidad.
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Rutas activas Semana 1 */}
        <section className="rounded-3xl bg-parchment border border-sand p-6 sm:p-7">
          <div className="flex items-center gap-2 text-forest font-bold text-sm uppercase tracking-wider mb-4">
            <Layers className="w-4 h-4 text-terracotta" />
            Rutas Navegables Disponibles en el Avance de Semana 1
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/catalogo"
              className="p-4 rounded-2xl bg-white border border-sand hover:border-forest transition-colors"
            >
              <p className="font-mono text-xs font-bold text-terracotta">/catalogo</p>
              <p className="font-display font-bold text-lg text-cacao mt-1">
                Catálogo Público Kiosco
              </p>
              <p className="text-xs text-earth mt-1">
                Portada, categorías, fichas con historia y carrito sin pago.
              </p>
            </Link>
            <Link
              to="/admin/login"
              className="p-4 rounded-2xl bg-white border border-sand hover:border-forest transition-colors"
            >
              <p className="font-mono text-xs font-bold text-terracotta">/admin/login</p>
              <p className="font-display font-bold text-lg text-cacao mt-1">
                Acceso Privado Admin
              </p>
              <p className="text-xs text-earth mt-1">
                Ingreso separado para administradores (listo para Firebase Auth S2).
              </p>
            </Link>
            <Link
              to="/admin"
              className="p-4 rounded-2xl bg-white border border-sand hover:border-forest transition-colors"
            >
              <p className="font-mono text-xs font-bold text-terracotta">/admin</p>
              <p className="font-display font-bold text-lg text-cacao mt-1">
                Panel Administrador
              </p>
              <p className="text-xs text-earth mt-1">
                Pedidos, productos, categorías, historia y generador de QR.
              </p>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
