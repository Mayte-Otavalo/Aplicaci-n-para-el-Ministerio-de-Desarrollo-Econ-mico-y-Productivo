# Guía Semanas 7 y 8 — Piloto Real, Auditoría de Seguridad y Respaldo ($0 USD)

Documento operativo del **Bloque B (Semanas 7 y 8)** de la Hoja de Ruta para ejecutar el piloto controlado con usuarios reales, limpiar los pedidos de prueba y auditar seguridad, cuotas gratuitas y respaldos antes del traspaso institucional (Semana 9).

---

## 1. Guion del Piloto Controlado — Semana 7 (Pasos 7.1 a 7.5)

### A. Guion de 3 tareas para compradores piloto (5 a 10 personas)
1. **Explorar el catálogo:** escanear el QR o abrir el enlace desde su celular, recorrer **Destacados** y al menos 2 categorías.
2. **Conocer el origen:** tocar un producto para leer su historia de origen artesanal y visitar **Nuestra Historia**.
3. **Enviar un pedido de prueba sin pago:** agregar 2 productos al carrito, abrir **Ver mi pedido**, completar nombre (`Prueba Piloto - ...`), teléfono y enviar el pedido verificando el código `FVB-XXXX`.

### B. Sesión guiada de autonomía administrativa (Paso 7.2)
Sin asistencia técnica directa, el administrador designado debe completar:
1. Iniciar sesión en `/admin/login`.
2. Crear un producto de prueba subiendo una foto desde su celular (confirmando compresión `< 200 KB`).
3. Editar su precio y marcarlo como **Agotado** en 1 toque.
4. Atender un pedido en **Pedidos Recibidos** (`Nuevo → En revisión → Atendido`) y abrir el botón **WhatsApp**.
5. Descargar el QR PNG y la Tarjeta WhatsApp.

### C. Limpieza post-piloto (Paso 7.5)
Al concluir la semana de pruebas:
1. Ir a **Panel Admin → Respaldo y Seguridad**.
2. Descargar **Pedidos (.csv)** como evidencia del piloto.
3. Usar **Limpiar todos los pedidos de prueba** (o **Limpiar pedidos atendidos**) para dejar la bandeja limpia antes del lanzamiento real.

---

## 2. Auditoría de Seguridad y Cuotas $0 USD — Semana 8 (Pasos 8.1 a 8.3)

| Control auditado | Verificación | Estado |
| --- | --- | --- |
| **Separación de roles (REQ-06)** | Rutas `/admin` protegidas por `ProtectedAdminRoute` + Firebase Auth; `firestore.rules` exige `request.auth != null` para toda escritura administrativa y lectura de pedidos. | ☑ Aprobado |
| **Exclusión de pagos en línea** | Ningún campo de tarjeta/cobro en UI ni en `validPublicOrder()`; `firestore.rules` rechaza explícitamente `tarjeta`, `cardNumber`, `cvv`, `pago`, `paymentIntent`. | ☑ Aprobado |
| **Secretos fuera del repositorio** | `.env` excluido en `.gitignore`; solo existe plantilla vacía `.env.example` en GitHub. | ☑ Aprobado |
| **Cuota Firebase Spark ($0)** | 50,000 lecturas/día y 20,000 escrituras/día + caché ligera en `localStorage` para minimizar lecturas repetidas. | ☑ Dentro de límites |
| **Cuota Cloudinary Free ($0)** | Compresión obligatoria en navegador (`< 200 KB`) + transformación automática `f_auto,q_auto,w_1200,c_limit`. | ☑ Dentro de límites |
| **Respaldos locales CSV / JSON** | Implementado en `src/utils/backupExport.js` y pestaña **Respaldo y Seguridad** (`AdminBackupPanel.jsx`) con BOM UTF-8 para Excel. | ☑ Implementado |
| **Guía Rápida de Uso** | Manual paso a paso disponible en [`docs/guia-rapida-administradores.md`](guia-rapida-administradores.md). | ☑ Entregado |
