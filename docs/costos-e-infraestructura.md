# Costos e Infraestructura — Análisis y Alternativa Gratuita ($0 USD)

Resumen de costos referenciales para el despliegue y operación de la aplicación web de catálogo digital y gestión de pedidos.

---

## 1. Costos de infraestructura y operación *(valores referenciales en USD)*

| Concepto | Escenario gratuito ($0) | Escenario con dominio / pago | Notas clave |
| --- | --- | --- | --- |
| **Dominio web** (`.com` / `.ec`) | **$0** (subdominio gratuito) | **$12 – $15/año** (`.com`) o **$35 – $50/año** (`.ec`) | Recomendado si se imprimirá el código QR en empaques o letreros para que la URL no cambie. |
| **Hosting web** | **$0/mes** (Vercel, Netlify o Cloudflare Pages) | **$5 – $20/mes** | El plan inicial gratuito cubre tráfico bajo/medio con excelente velocidad. |
| **Base de datos y autenticación** | **$0/mes** (Firebase Plan Spark) | **$10 – $25/mes** | No exige tarjeta ni se pausa por inactividad en Firebase Spark. |
| **Almacenamiento de imágenes** | **$0/mes** (Cloudinary capa gratuita) | Según consumo | Permite compresión y optimización automática para carga rápida en móvil. |
| **Certificado SSL (`https://`)** | **$0** | **$0** | Incluido en todos los servicios modernos. |
| **Código QR descargable** | **$0** (librería local en la app) | **$0** | Sin caducidad ni dependencia de generadores externos de pago. |
| **Notificación de pedidos** | **$0** (panel admin y/o correo en capa gratuita) | Según volumen | Evita costos de APIs de mensajería paga en la Fase 1. |

---

## 2. Alternativa de implementación 100% gratuita ($0 USD, sin tarjeta)

Dado que la aplicación **no incluye pasarela de pagos** y es una solución web/híbrida accesible por URL y código QR, puede implementarse inicialmente sin costos de infraestructura:

- **Hosting + URL pública + HTTPS:** Vercel, Netlify o Cloudflare Pages.
- **Autenticación y base de datos:** Firebase (*Plan Spark*: Auth + Firestore, sin pausas por inactividad).
- **Fotografías de productos:** Cloudinary (*plan gratuito*, con optimización automática).
- **Código QR permanente:** generado dentro de la propia aplicación (por ejemplo, con una librería como `qrcode`).
- **Gestión de pedidos:** almacenamiento en el panel administrador y/o envío por correo en capa gratuita.

*(Nota sobre Supabase: también ofrece capa gratuita sin tarjeta, pero pausa proyectos tras 7 días sin uso, por lo que Firebase Spark resulta más estable para periodos de baja actividad).*

---

## 3. Consideraciones clave para el plan gratuito

1. **Optimización de imágenes:** comprimir automáticamente las fotografías al subirlas para aprovechar al máximo la cuota gratuita y agilizar la carga en teléfonos móviles.
2. **Subdominio vs. QR impreso:** si se inicia con un subdominio gratuito (ej. `.vercel.app` o `.web.app`) y más adelante se adquiere un dominio propio, la URL cambiará y será necesario generar e imprimir un nuevo código QR.
3. **Propiedad institucional de las cuentas:** desarrollar inicialmente con credenciales temporales y, al cierre del proyecto, vincular los servicios en la nube a un **correo institucional** de la organización.
4. **Escalabilidad futura:** si el tráfico o el número de organizaciones crece significativamente, bastará con activar un plan de pago sin necesidad de rehacer la aplicación.

---

## 4. Costos que se ahorran en la Fase 1

- **Pasarela de pagos en línea:** comisiones por transacción y mensualidades bancarias (excluida por decisión del cliente).
- **Publicación en tiendas móviles:** Google Play (~$25 pago único) y Apple App Store (~$99/año), evitados al optar por una aplicación web/híbrida accesible mediante QR y URL.
