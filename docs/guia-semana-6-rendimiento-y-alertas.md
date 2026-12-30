# Guía Semana 6 — Optimización Móvil 3G/4G, Pulido UX y Alertas Gratuitas EmailJS ($0 USD)

Esta guía documenta las mejoras del **Bloque B — Semana 6** de la Hoja de Ruta enfocadas en rendimiento móvil (*Lighthouse / 3G-4G*), claridad para compradores primerizos y notificaciones opcionales por correo sin servidor pago.

---

## 1. Optimizaciones de rendimiento móvil (Paso 6.1)

### Antes vs. Después del *Code-Splitting* (`vite build`)

| Métrica | Antes (Semana 5) | Después (Semana 6) | Mejora |
| --- | --- | --- | --- |
| **Chunk principal de la aplicación (`index.js`)** | `1,219.56 kB` (`325.90 kB` gzip) | **`82.15 kB`** (`22.53 kB` gzip) | **-93% en código de app inicial** |
| **Carga del Panel Admin, QR y Guía Visual en `/catalogo`** | Descargados siempre al inicio | **0 kB** (cargados bajo demanda con `React.lazy`) | Ahorro inmediato en celular |
| **Caché de librerías (`vendor-*`)** | Todo mezclado en 1 archivo | Separado (`vendor-react`, `vendor-router`, `vendor-icons`, `vendor-qr`, `vendor-firebase-*`) | Caché persistente entre despliegues |

### Mejoras adicionales aplicadas
- **Precarga del hero LCP y `decoding="async"`:** `<link rel="preload" as="image" href="/images/hero-finca.jpg" />`, `fetchPriority="high"` en la portada y `loading="lazy" decoding="async"` en las tarjetas de producto.
- **Caché ligera para redes lentas (`fvb_firestore_cache_v1`):** en modo Firebase, los compradores recurrentes ven de inmediato el catálogo cacheado mientras Firestore actualiza los datos en vivo en segundo plano.
- **Esqueletos de carga (*skeletons*):** presentes en el catálogo y en las pestañas diferidas del Panel Administrador.

---

## 2. Pulido UX y usabilidad en pantallas móviles desde 360 px (Pasos 6.2 y 6.5)

- **Banner visible “Sin cobros en línea”:** recordatorio amigable en la parte superior del catálogo explicando que el pedido es gratuito y el pago/entrega se coordina directamente.
- **Aviso automático sin conexión (`WifiOff`):** si el comprador pierde señal móvil en zona rural, se muestra una barra informativa y se valida la conexión antes de intentar enviar el pedido a Firestore.
- **Estados vacíos específicos:** mensajes distintos cuando no hay resultados de búsqueda, cuando el filtro *Solo disponibles* oculta agotados o cuando una categoría aún no tiene productos.
- **Validación en tiempo real en el carrito (`CartDrawer.jsx`):** retroalimentación inmediata por campo (nombre mínimo 2 letras, teléfono mínimo 7 dígitos) al salir del campo (*onBlur*), evitando errores al enviar.

---

## 3. Configuración opcional de alertas por correo — EmailJS Plan Free ($0 USD, Paso 6.4)

> **Importante:** Todos los pedidos se guardan siempre en **Panel Administrador → Pedidos Recibidos** aunque EmailJS no esté configurado. Esta integración es 100% opcional (200 correos/mes gratis, sin tarjeta y sin servidor propio).

### Pasos para activarlo
1. Crea una cuenta gratuita en [emailjs.com](https://www.emailjs.com/).
2. En **Email Services**, conecta tu correo (Gmail u Outlook) y copia el **Service ID**.
3. En **Email Templates**, crea una plantilla con estas variables que envía automáticamente `src/services/emailNotificationService.js`:
   - `{{organization_name}}`, `{{to_email}}`, `{{order_code}}`, `{{order_date}}`
   - `{{customer_name}}`, `{{customer_phone}}`, `{{delivery_mode}}`, `{{order_notes}}`
   - `{{items_summary}}`, `{{total_referencial}}`, `{{payment_notice}}`
4. En **Account → General**, copia tu **Public Key**.
5. Registra las tres variables en `.env` local y en **Vercel → Settings → Environment Variables**:

```env
VITE_EMAILJS_SERVICE_ID=service_xxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxx
VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxx
```

6. Opcionalmente, registra el correo receptor en **Panel Admin → Perfil e Historia → Correo para alertas opcionales de pedidos**.
