# Finca Villa Bonita — Catálogo Digital Artesanal y Gestión de Pedidos ($0 USD)

Aplicación web responsive (*mobile-first*) de catálogo digital estilo autoservicio y gestión de pedidos **sin pagos en línea**, desarrollada para el **Ministerio de Desarrollo Económico y Productivo (piloto: Finca Villa Bonita)** en el marco del programa **Jóvenes en Acción**.

## Resumen del proyecto

| Parámetro | Detalle |
| --- | --- |
| **Organización / Cliente** | Ministerio de Desarrollo Económico y Productivo |
| **Piloto** | Finca Villa Bonita |
| **Referencia de levantamiento** | Conversación preliminar con el Ing. Ramiro Flores (21 de diciembre de 2026) |
| **Desarrolladora** | Mayte Otavalo |
| **Tipo de solución** | Aplicación web *responsive* accesible mediante URL y código QR descargable |
| **Pagos dentro de la app** | **No incluidos** (exclusión explícita en la Fase 1) |
| **Modalidad y dedicación** | 100% online / remota — 4 horas diarias en horario laboral, reuniones semanales |
| **Hitos clave** | Validación de horas al **31 de enero** • Cierre aproximado al **28 de febrero de 2027** |
| **Estado actual** | Proyecto Completo (Semanas 1 a 9) — Plataforma MVP + Optimización Móvil + Respaldos CSV/JSON + Guía Rápida + Paquete de Traspaso y Acta de Cierre ($0 USD) |

## Avance Semana 9 (Completado — Traspaso Institucional y Cierre Final)

- **Protocolo de Traspaso Institucional (`docs/guia-semana-9-traspaso-y-cierre.md`):** checklist paso a paso para transferir GitHub, Firebase Spark, Cloudinary Free, Vercel Hobby y EmailJS opcional al correo oficial, revocar credenciales temporales, emitir el QR definitivo y ejecutar la capacitación práctica final.
- **Acta de Entrega y Cierre Formal (`docs/acta-entrega-cierre-final.md`):** documento listo para firma antes del 28 de febrero de 2027 con matriz de cumplimiento `REQ-01` a `REQ-06`, inventario de entregables y consolidado de las 9 semanas (~176 horas).

## Avance Semanas 7 y 8 (Completado — Piloto, Seguridad, Respaldo y Manual)

- **Exportación de respaldos en 1 clic (`src/utils/backupExport.js`, `src/components/AdminBackupPanel.jsx`):** descarga gratuita ($0 USD, JavaScript nativo) de **Productos (CSV con BOM UTF-8 para Excel)**, **Pedidos (CSV para Excel)** y **Respaldo Integral (JSON)**, más acceso rápido **Exportar CSV** directo en la bandeja de pedidos.
- **Limpieza post-piloto y auditoría $0 USD (`src/components/AdminBackupPanel.jsx`, `src/services/firestoreService.js`):** herramienta segura con confirmación para limpiar pedidos de prueba tras el piloto (Paso 7.5) y panel visual de auditoría de cuotas gratuitas (Firebase Spark, Cloudinary Free, QR local y EmailJS Free).
- **Guía Rápida para Administradores y protocolo piloto:** [`docs/guia-rapida-administradores.md`](docs/guia-rapida-administradores.md) y [`docs/guia-semanas-7-8-piloto-seguridad-y-respaldo.md`](docs/guia-semanas-7-8-piloto-seguridad-y-respaldo.md).

## Avance Semana 6 (Completado — Versión Candidata v1.0-RC)

- **Optimización de rendimiento 3G/4G (`vite.config.js`, `src/App.jsx`, `index.html`, `src/context/StoreContext.jsx`):** *code-splitting* por rutas y pestañas con `React.lazy`, separación de `manualChunks` (chunk principal `index.js` reducido de `1,219 kB` a **`82 kB`**), precarga del hero, `decoding="async"` y caché ligera en `localStorage` para apertura instantánea en conexiones lentas.
- **Pulido UX para compradores primerizos (`src/pages/CatalogPage.jsx`, `src/components/CartDrawer.jsx`):** banner claro recordando que no hay pagos en línea, detección de conexión *offline* para zonas rurales, mensajes específicos en estados vacíos y validación en vivo por campo en el formulario de pedido.
- **Notificaciones opcionales por correo ($0 USD — `src/services/emailNotificationService.js`):** integración ligera vía REST con **EmailJS Free (200 correos/mes)** sin dependencias extra ni bloqueo de pedidos, más campo editable de correo receptor en *Perfil e Historia*.
- **Guía de rendimiento y EmailJS:** [`docs/guia-semana-6-rendimiento-y-alertas.md`](docs/guia-semana-6-rendimiento-y-alertas.md).

## Avance Semana 5 (Completado — Hito MVP)

- **Módulo Código QR y Enlace Compartible (`src/components/AdminQrPanel.jsx`, REQ-05):** generación permanente ($0 USD, corrección Nivel H) con copia rápida de enlace, difusión directa por WhatsApp, alerta preventiva en `localhost` y descargas sin marcas de agua en **PNG de alta resolución (`1024×1024 px`)** y **SVG vectorial**.
- **Tarjetas visuales con HTML5 Canvas (`src/utils/qrCardGenerator.js`):** vista previa en vivo y descarga PNG en 1 clic en dos formatos — **Tarjeta WhatsApp (1080×1350 px)** y **Cartel Mostrador (1200×1200 px)** — con marca institucional, contacto, horario y QR integrado.
- **Matriz de pruebas funcionales y expediente MVP:** [`docs/matriz-pruebas-mvp-semana-5.md`](docs/matriz-pruebas-mvp-semana-5.md) y [`docs/guia-semana-5-qr-y-cierre-mvp.md`](docs/guia-semana-5-qr-y-cierre-mvp.md) (cumplimiento `REQ-01` a `REQ-06` y resumen de 96 horas del Bloque A para *Jóvenes en Acción*).

## Avance Semana 4 (Completado)

- **Catálogo público estilo autoservicio (`src/pages/CatalogPage.jsx`, `src/components/CatalogHeader.jsx`):** barra táctil fija de categorías con contadores, pestaña rápida *Destacados*, filtro *Solo disponibles*, buscador instantáneo, aviso flotante (*toast*) al agregar y botón de carrito con subtotal en vivo (REQ-01, REQ-02).
- **Ficha de producto e historia (`src/components/ProductModal.jsx`):** vista ampliada con historia de origen (REQ-03), aviso de unidades ya presentes en el carrito y controles táctiles accesibles.
- **Carrito persistente sin pagos (`src/components/CartDrawer.jsx`, `src/context/StoreContext.jsx`):** persistencia en `localStorage` sincronizada con disponibilidad y precios en tiempo real, retiro rápido de productos agotados, validaciones alineadas a `firestore.rules`, código de referencia copiable (`FVB-XXXX`) y enlace opcional a WhatsApp normalizado (`src/utils/whatsapp.js`) (REQ-04).
- **Bandeja administrativa de Pedidos Recibidos (`src/components/AdminOrdersPanel.jsx`):** métricas en vivo (*Nuevos*, *En revisión*, *Atendidos* y *Total referencial*), búsqueda y filtros por estado/modalidad, flujo de atención en 1 toque (`Nuevo → En revisión → Atendido`), contacto directo por WhatsApp con mensaje prellenado, copia de resumen y limpieza segura de pedidos de prueba (REQ-06).
- **Guía de demostración Semana 4:** [`docs/guia-semana-4-flujo-pedidos.md`](docs/guia-semana-4-flujo-pedidos.md).

## Avance Semana 3 (Completado)

- **Compresión y carga de fotografías (`src/services/imageUploadService.js`):** subida desde PC o celular con redimensionamiento y compresión automática en el navegador (`< 200 KB`), vista previa inmediata, indicador visual de progreso y soporte listo para Cloudinary (`Unsigned Upload Preset` + transformación `f_auto,q_auto,w_1200,c_limit`).
- **CRUD integral de Productos (`src/components/AdminProductsPanel.jsx`):** formulario completo de creación y edición (foto, nombre, categoría, precio, presentación, etiqueta, organización, descripción, historia de origen, disponible/agotado y destacado).
- **Listado administrativo inteligente:** buscador instantáneo, filtro por categoría, filtro por disponibilidad, interruptor 1 toque *Disponible/Agotado*, cambio rápido de foto y eliminación con confirmación segura.
- **Lote piloto ampliado:** 9 productos artesanales con fotografías, descripciones e historias de origen.
- **Guía de configuración Cloudinary:** [`docs/guia-semana-3-cloudinary.md`](docs/guia-semana-3-cloudinary.md).

## Avance Semana 2 (Completado)

- **Firebase Authentication y Cloud Firestore (`Plan Spark $0`):** integración del SDK de Firebase (`src/services/firebase.js` y `src/services/firestoreService.js`) con sincronización en tiempo real (`onSnapshot`) y respaldo automático en modo demo local si aún no se completa `.env`.
- **Reglas de Seguridad de Firestore (`firestore.rules`):** lectura pública de `organizacion`, `categorias` y `productos`; creación pública controlada de `pedidos` sin datos de pago; escritura administrativa exclusiva para usuarios autenticados (REQ-06).
- **Acceso Privado (`/admin/login` y protección de rutas):** autenticación por correo/contraseña con mensajes de error claros en español, estado de verificación de sesión y cierre de sesión seguro.
- **Módulo Perfil e Historia de la Organización (REQ-03):** edición completa de nombre, subtítulo, entidad de respaldo, logotipo con vista previa, historia institucional, contacto, WhatsApp, horarios y nota de pago/entrega fuera de la app.
- **CRUD Completo de Categorías:** crear, listar, editar, ordenar numéricamente (incluye botones rápidos subir/bajar), activar/ocultar y eliminar con protección cuando existen productos asociados.
- **Guía paso a paso:** [`docs/guia-semana-2-firebase.md`](docs/guia-semana-2-firebase.md) para activar Firebase Console y publicar `firestore.rules`.

## Avance Semana 1 (Completado)

- **Identidad visual artesanal** (libertad creativa aplicada): paleta cálida inspirada en productos hechos a mano (`#FAF6F0` Lino Natural, `#1E4635` Verde Bosque Artesanal, `#C2592B` Terracota, `#D49424` Dorado Miel, `#261C15` Carbón Cacao) y tipografía `Fraunces` + `Plus Jakarta Sans`.
- **Rutas base configuradas:**
  - `/catalogo` — Catálogo público estilo autoservicio con categorías táctiles, búsqueda, ficha completa + historia de origen y carrito de pedido sin pago.
  - `/diseno` — Guía visual interactiva de paleta de colores y propuesta UX para presentar en la reunión de Semana 1.
  - `/admin/login` y `/admin` — Acceso privado y Panel Administrador (resumen, pedidos, productos, categorías, perfil/historia y generador de Código QR descargable).
- **Configuración lista para despliegue gratuito ($0 USD):** `vercel.json` (rewrites SPA) y `.env.example` (Firebase Spark, Cloudinary Free y EmailJS).

## Ejecutar en local

```powershell
npm install
npm run dev
```

Luego abre la URL local que muestre Vite (por ejemplo `http://localhost:5173/catalogo`).

## Paso 1.4 — Cuentas gratuitas ($0 USD, sin tarjeta) para desplegar

1. **GitHub (Free):** Subir esta carpeta al repositorio (`git push -u origin main`).
2. **Vercel (Hobby):** Importar el repositorio de GitHub en [vercel.com](https://vercel.com) → Framework **Vite** → clic en **Deploy** para obtener la URL pública HTTPS de la Semana 1.
3. **Firebase (Plan Spark — Semana 2):** Crear proyecto en [console.firebase.google.com](https://console.firebase.google.com) sin tarjeta y copiar las llaves en `.env`.
4. **Cloudinary (Plan Free — Semana 3):** Crear cuenta en [cloudinary.com](https://cloudinary.com) y configurar un *Unsigned Upload Preset*.

## Estructura del repositorio

```text
.
├── public/                                              # Imágenes públicas de la aplicación
├── src/                                                 # Código fuente React + Vite + Tailwind CSS
├── docs/
│   ├── requerimientos-y-alcance.md                      # Resumen de requerimientos, módulos y cronograma
│   ├── costos-e-infraestructura.md                      # Análisis de costos y arquitectura gratuita ($0)
│   ├── guia-semana-2-firebase.md                        # Guía paso a paso de Firebase Auth + Firestore ($0)
│   ├── guia-semana-3-cloudinary.md                      # Guía paso a paso de Cloudinary Free + compresión < 200 KB
│   ├── guia-semana-4-flujo-pedidos.md                   # Guía de flujo comprador → administrador (Semana 4)
│   ├── guia-semana-5-qr-y-cierre-mvp.md                 # Consolidado Hito MVP Semana 5 y expediente 96 h
│   ├── guia-semana-6-rendimiento-y-alertas.md           # Optimización móvil 3G/4G, UX y configuración EmailJS ($0)
│   ├── guia-semanas-7-8-piloto-seguridad-y-respaldo.md  # Guion de piloto real, auditoría $0 y limpieza post-piloto
│   ├── guia-rapida-administradores.md                   # Manual paso a paso para personal no técnico (Paso 8.4)
│   ├── guia-semana-9-traspaso-y-cierre.md               # Protocolo e inventario de traspaso institucional ($0 USD)
│   ├── acta-entrega-cierre-final.md                     # Acta formal de entrega y cierre del proyecto (28 feb 2027)
│   └── matriz-pruebas-mvp-semana-5.md                   # Matriz de pruebas funcionales extremo a extremo (QA)
├── firestore.rules                                      # Reglas de seguridad de Cloud Firestore (Paso 2.2)
├── firestore.indexes.json                               # Índices de Cloud Firestore
├── Hoja_de_Ruta_Proyecto_Gratuita_Finca_Villa_Bonita.docx
├── Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx  # Informe formal en Word (v1.0)
├── .env.example                                         # Plantilla de variables de entorno ($0 USD)
├── vercel.json                                          # Rewrites SPA para despliegue en Vercel
└── README.md                                            # Descripción general del repositorio
```

## Documentación principal

- **Informe base para el primer encuentro formal:** [`Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx`](Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx)
- **Hoja de ruta gratuita:** [`Hoja_de_Ruta_Proyecto_Gratuita_Finca_Villa_Bonita.docx`](Hoja_de_Ruta_Proyecto_Gratuita_Finca_Villa_Bonita.docx)
- **Requerimientos y alcance:** [`docs/requerimientos-y-alcance.md`](docs/requerimientos-y-alcance.md)
- **Costos e infraestructura:** [`docs/costos-e-infraestructura.md`](docs/costos-e-infraestructura.md)

## Privacidad

El archivo de audio del levantamiento preliminar (`WhatsApp Audio*.mp4`) se mantiene **excluido del repositorio** mediante `.gitignore` por motivos de privacidad.
