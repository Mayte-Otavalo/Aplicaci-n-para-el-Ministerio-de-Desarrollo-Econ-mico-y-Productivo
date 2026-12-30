# Matriz de Pruebas Funcionales MVP — Semana 5 (Paso 5.4)

Documento de verificación extremo a extremo para validar los **6 requerimientos funcionales (`REQ-01` a `REQ-06`)** y la restricción crítica de **cero pagos en línea** antes del Hito del 31 de enero (*Jóvenes en Acción*).

---

## 1. Entornos objetivo de prueba

| Dispositivo / Navegador | Resolución de referencia | Estado |
| --- | --- | --- |
| Android — Google Chrome | 360×800 / 390×844 | ☐ Validar en reunión |
| iOS — Safari | 390×844 (iPhone) | ☐ Validar en reunión |
| PC / Laptop — Edge / Chrome / Firefox | 1366×768 / 1920×1080 | ☑ Compilación y flujo verificados |

---

## 2. Casos de prueba funcionales extremo a extremo

| ID | Requerimiento | Escenario de prueba | Resultado esperado | Estado |
| --- | --- | --- | --- | --- |
| **QA-01** | REQ-01 | Abrir `/catalogo` sin iniciar sesión; navegar entre **Todos**, **Destacados** y cada categoría táctil. | Los productos se filtran al instante con contadores exactos y botones amplios táctiles. | ☑ Implementado |
| **QA-02** | REQ-01 | Usar el buscador y activar el filtro **Solo disponibles**. | Solo muestra coincidencias disponibles; permite limpiar filtros en 1 toque. | ☑ Implementado |
| **QA-03** | REQ-02 / REQ-03 | Tocar un producto para abrir su ficha completa (`ProductModal`). | Muestra foto ampliada, precio referencial, presentación, organización, descripción e historia de origen. | ☑ Implementado |
| **QA-04** | REQ-03 | Navegar a `#nuestra-historia` desde la portada y cabecera. | Presenta la historia institucional, pilares, contacto, horario y nota de entrega/pago externo. | ☑ Implementado |
| **QA-05** | REQ-04 | Agregar varios productos al carrito, sumar/restar cantidades y recargar la página (`F5`). | El carrito persiste en `localStorage`, muestra la barra flotante inferior y recalcula el subtotal referencial. | ☑ Implementado |
| **QA-06** | REQ-04 | Marcar un producto del carrito como *Agotado* desde `/admin` y abrir el carrito en `/catalogo`. | El carrito advierte que el producto dejó de estar disponible y ofrece retirarlo en 1 toque antes de enviar. | ☑ Implementado |
| **QA-07** | REQ-04 (Sin pagos) | Completar formulario de pedido (nombre, teléfono, modalidad y nota) y pulsar **Enviar pedido (sin pago)**. | Valida campos según `firestore.rules`, no solicita tarjeta ni cobro, genera código `FVB-XXXX` copiable y ofrece copia opcional por WhatsApp. | ☑ Implementado |
| **QA-08** | REQ-05 | Ir a `/admin` → **Código QR y URL**; copiar enlace, descargar PNG (1024 px), descargar SVG vectorial y descargar Tarjeta WhatsApp / Cartel Mostrador (Canvas). | Todos los archivos se descargan limpios sin marcas de agua; el QR escaneado con cámara abre `/catalogo`. | ☑ Implementado |
| **QA-09** | REQ-06 | Intentar acceder directamente a `/admin` sin iniciar sesión. | Redirige automáticamente a `/admin/login`; no expone pedidos ni formularios de edición. | ☑ Implementado |
| **QA-10** | REQ-06 | Iniciar sesión en `/admin/login`, editar perfil, reordenar categorías, crear/editar producto con foto comprimida (`< 200 KB`) y cambiar estado de un pedido (`Nuevo → En revisión → Atendido`). | Todos los cambios persisten, se reflejan en `/catalogo` y el botón WhatsApp abre `wa.me/593...` con mensaje prellenado. | ☑ Implementado |
| **QA-11** | Seguridad | Intentar enviar un pedido con campos prohibidos (`tarjeta`, `cvv`, `pago`) o teléfono inválido (< 7 dígitos). | Bloqueado por validación de cliente y por `validPublicOrder()` en `firestore.rules`. | ☑ Implementado |
