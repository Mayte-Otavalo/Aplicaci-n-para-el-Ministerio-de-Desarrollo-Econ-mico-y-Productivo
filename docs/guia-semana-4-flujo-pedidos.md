# Guía Semana 4 — Flujo Completo Comprador → Administrador (REQ-01, REQ-02, REQ-04, REQ-06)

Esta guía resume las funcionalidades completadas en la **Semana 4** de la Hoja de Ruta y sirve como guion de verificación en vivo durante la reunión semanal de demostración.

---

## Qué se implementó en la Semana 4

1. **Portada e identidad pública sin registro obligatorio (Paso 4.1 — `src/pages/CatalogPage.jsx`, `src/components/CatalogHeader.jsx`):**
   - Cabecera limpia enfocada en el comprador (REQ-06), con logotipo dinámico (`BrandMark`), acceso directo a **Catálogo**, **Nuestra Historia** y botón de carrito con contador y subtotal en vivo.
   - Aviso claro de funcionamiento sin registro obligatorio y sin pagos dentro de la aplicación.

2. **Navegación estilo kiosco / autoservicio (Paso 4.2 — REQ-01):**
   - Barra fija superior de categorías táctiles con contadores, pestaña rápida **Destacados**, buscador instantáneo con botón de limpieza y filtro **Solo disponibles**.
   - Tarjetas visuales con precio destacado, indicador de unidades ya agregadas al pedido, controles táctiles (`+ Agregar` / `- qty +`) y notificación flotante (*toast*) al agregar productos.

3. **Ficha de producto e historia de origen (Paso 4.3 — `src/components/ProductModal.jsx`):**
   - Fotografía ampliada, categoría, organización, descripción, historia de origen artesanal (REQ-03), aviso si ya existen unidades en el carrito y selector de cantidad con soporte de cierre por `Escape`.

4. **Carrito de compras persistente y confirmación sin pago (Paso 4.4 — `src/components/CartDrawer.jsx`):**
   - Persistencia automática en `localStorage` sincronizada en vivo con precios y disponibilidad actual del catálogo.
   - Detección automática de productos agotados u ocultados desde el panel admin, con botón de 1 toque para retirarlos antes de enviar.
   - Validación en español alineada a `firestore.rules` (nombre 2–120 caracteres, teléfono con mínimo 7 dígitos, modalidad *Retiro en finca* o *Entrega a coordinar*, cero campos de pago).
   - Pantalla de confirmación con código de referencia (`FVB-XXXX`) copiable en 1 toque, resumen del pedido y enlace opcional a WhatsApp normalizado (`src/utils/whatsapp.js`).

5. **Módulo *Pedidos Recibidos* en Panel Administrador (Paso 4.5 — `src/components/AdminOrdersPanel.jsx`):**
   - Resumen en tiempo real de pedidos (*Nuevos*, *En revisión*, *Atendidos* y *Total referencial*).
   - Buscador instantáneo (código, cliente, teléfono o producto) + filtros por estado y modalidad de entrega.
   - Botones de avance rápido (`Nuevo → En revisión → Atendido`), selector directo de estado, botón **WhatsApp** con número ecuatoriano normalizado (`09... → 5939...`) y mensaje prellenado, copia de resumen y eliminación segura de pedidos de prueba.

---

## Guion rápido de prueba en vivo (5 minutos)

1. Abrir `/catalogo` desde celular o navegador y explorar las pestañas **Todos**, **Destacados** y cada categoría.
2. Tocar un producto para abrir su ficha completa, leer su historia de origen y agregar 2 unidades al pedido.
3. Agregar otro producto directamente desde la tarjeta con **+ Agregar** y verificar el contador flotante inferior.
4. Abrir **Ver mi pedido**, revisar el subtotal referencial y pulsar **Continuar con mi pedido**.
5. Completar nombre, teléfono (`099...`), modalidad y nota; pulsar **Enviar pedido (sin pago)** y verificar el código `FVB-XXXX`.
6. Abrir `/admin` → pestaña **Pedidos Recibidos**, confirmar que el pedido aparece primero en estado **Nuevo**, pulsar **Pasar a revisión** y probar el botón **WhatsApp** / **Copiar resumen**.
