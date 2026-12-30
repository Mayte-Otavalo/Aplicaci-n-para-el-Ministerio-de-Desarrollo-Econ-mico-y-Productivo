# Guía Semana 5 (Hito 31 de Enero) — Código QR Descargable, MVP 100% y Expediente de Horas

Documento de consolidación del **Bloque A (Semanas 1 a 5)** correspondiente al **Hito 1 (31 de enero de 2027 — Jóvenes en Acción)** de la Hoja de Ruta del proyecto **Finca Villa Bonita / Ministerio de Desarrollo Económico y Productivo**.

---

## 1. Funcionalidades entregadas en Semana 5 (REQ-05)

1. **Módulo Código QR y Enlace Compartible (`src/components/AdminQrPanel.jsx`):**
   - Generación automática e ilimitada ($0 USD) del código QR con corrección de error alta (**Nivel H**) hacia la URL pública del catálogo (`/catalogo`).
   - Botón **Copiar enlace** con confirmación visual, acceso directo **Abrir catálogo** y botón **Difundir por WhatsApp** con mensaje listo para clientes y grupos.
   - Descarga directa en dos formatos sin marcas de agua ni caducidad:
     - **PNG de alta resolución (`1024×1024 px`)** para uso digital o impresión rápida.
     - **SVG vectorial** escalable a cualquier tamaño para imprenta, etiquetas o lonas.
   - Alerta preventiva automática si el panel se abre desde `localhost` para evitar imprimir códigos con URLs locales.

2. **Tarjeta visual descargable con HTML5 Canvas (`src/utils/qrCardGenerator.js`):**
   - Generación 100% local en el navegador ($0 USD) con la identidad visual de Finca Villa Bonita, entidad de respaldo, teléfono, horario y el código QR incrustado en alta nitidez.
   - Dos formatos listos para usar con vista previa en vivo:
     - **Tarjeta WhatsApp (1080×1350 px, vertical 4:5)** para estados, grupos y redes.
     - **Cartel Mostrador (1200×1200 px, cuadrado 1:1)** para imprimir y colocar en ferias o puntos de retiro.

3. **Catálogo piloto y matriz de pruebas MVP (`docs/matriz-pruebas-mvp-semana-5.md`):**
   - 9 productos artesanales con fotografía verificada en `public/images/`, precios, descripciones e historias de origen.
   - Matriz de 11 casos de prueba funcionales y de seguridad extremo a extremo (`QA-01` a `QA-11`).

---

## 2. Matriz de cumplimiento MVP (`REQ-01` a `REQ-06`)

| Código | Requerimiento | Estado MVP | Evidencia técnica principal |
| --- | --- | --- | --- |
| **REQ-01** | Catálogo visual por categorías estilo autoservicio | Completo | `src/pages/CatalogPage.jsx`, `src/components/CatalogHeader.jsx` |
| **REQ-02** | Ficha completa de producto | Completo | `src/components/ProductModal.jsx`, `src/components/AdminProductsPanel.jsx` |
| **REQ-03** | Historia de productos y organización | Completo | Sección *Nuestra Historia* en `CatalogPage.jsx` + pestaña *Perfil e Historia* en `AdminDashboardPage.jsx` |
| **REQ-04** | Carrito de compras (*cochecito*) sin pagos | Completo | `src/components/CartDrawer.jsx`, `src/context/StoreContext.jsx`, `src/components/AdminOrdersPanel.jsx` |
| **REQ-05** | Enlace URL y código QR descargable | Completo | `src/components/AdminQrPanel.jsx`, `src/utils/qrCardGenerator.js` |
| **REQ-06** | Separación de roles (público vs. admin) | Completo | `src/App.jsx` (`ProtectedAdminRoute`), `src/pages/AdminLoginPage.jsx`, `firestore.rules` |

---

## 3. Resumen de horas acumuladas — Bloque A (Validación al 31 de enero)

| Semana | Periodo | Horas | Entregable completado |
| --- | --- | ---: | --- |
| **Semana 1** | 28 dic 2026 – 01 ene 2027 *(feriado 1 ene)* | 16 h | Informe base, arquitectura $0 USD, identidad visual, prototipo interactivo y configuración Vercel. |
| **Semana 2** | 04 ene – 08 ene 2027 | 20 h | Firebase Auth + Cloud Firestore, `firestore.rules`, login protegido, Perfil/Historia y CRUD de Categorías. |
| **Semana 3** | 11 ene – 15 ene 2027 | 20 h | CRUD integral de Productos, compresión de fotos en navegador (`< 200 KB`), Cloudinary Free y lote piloto de 9 productos. |
| **Semana 4** | 18 ene – 22 ene 2027 | 20 h | Catálogo kiosco, ficha de producto, carrito persistente sin pagos, validaciones y módulo *Pedidos Recibidos* con WhatsApp. |
| **Semana 5** | 25 ene – 29 ene 2027 | 20 h | Módulo Código QR (PNG 1024 px + SVG), generador HTML5 Canvas de tarjetas WhatsApp/Mostrador, matriz QA MVP y consolidado de cierre. |
| **Total Bloque A** | **Al 31 de enero de 2027** | **96 h** | **MVP 100% operativo ($0 USD en infraestructura) + trazabilidad completa en GitHub.** |
