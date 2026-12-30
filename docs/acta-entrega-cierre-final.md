# Acta de Entrega y Cierre Final del Proyecto

**Proyecto:** Aplicación Web de Catálogo Digital Artesanal y Gestión de Pedidos sin Pagos en Línea ($0 USD)  
**Organización / Cliente:** Ministerio de Desarrollo Económico y Productivo *(Piloto: Finca Villa Bonita)*  
**Programa:** Jóvenes en Acción  
**Desarrolladora responsable:** Mayte Otavalo  
**Punto focal de referencia:** Ing. Ramiro Flores *(Tel. 099 031 2069)*  
**Fecha de cierre:** ____ / ____ / 2027 *(límite de cierre: 28 de febrero de 2027)*

---

## 1. Objeto del acta

Dejar constancia formal de la entrega, verificación operativa y traspaso institucional de la aplicación web *responsive* de catálogo digital artesanal y gestión de pedidos desarrollada bajo arquitectura **100% gratuita ($0 USD en licencias, alojamiento, base de datos, optimización de imágenes y generación de código QR)**, conforme al *Informe de Definición de Proyecto (v1.0)* y la *Hoja de Ruta de Implementación Gratuita*.

---

## 2. Verificación de requerimientos entregados (`REQ-01` a `REQ-06`)

| Código | Requerimiento | Cumplimiento |
| --- | --- | --- |
| **REQ-01** | Catálogo visual por categorías estilo autoservicio (*mobile-first*, barra táctil, destacados, búsqueda y filtro de disponibilidad) | ☑ Cumplido |
| **REQ-02** | Ficha completa de producto (foto optimizada `< 200 KB`, nombre, categoría, precio referencial, presentación, descripción y organización) | ☑ Cumplido |
| **REQ-03** | Historia de productos y de la organización (sección pública *Nuestra Historia* y editor en tiempo real en Panel Admin) | ☑ Cumplido |
| **REQ-04** | Carrito de compras (*cochecito*) persistente y registro de pedidos **sin pagos en línea** + bandeja de *Pedidos Recibidos* y botón WhatsApp | ☑ Cumplido |
| **REQ-05** | Enlace URL pública y Código QR descargable permanente (PNG 1024 px, SVG vectorial y tarjetas Canvas WhatsApp/Mostrador) | ☑ Cumplido |
| **REQ-06** | Separación de roles (catálogo público libre vs. Panel Administrador protegido con Firebase Auth y `firestore.rules`) | ☑ Cumplido |

**Restricción verificada — Sin pagos dentro de la aplicación:** La solución **no procesa tarjetas ni cobros en línea**; las reglas de seguridad de Firestore bloquean explícitamente campos de pago y toda coordinación de entrega/pago se realiza de forma directa con el comprador.

---

## 3. Inventario de entregables

1. **Código fuente completo** alojado en repositorio GitHub con historial trazable de las 9 semanas de trabajo.
2. **Aplicación web en producción (HTTPS)** desplegada en arquitectura gratuita ($0 USD) y optimizada para redes móviles 3G/4G.
3. **Reglas de seguridad (`firestore.rules`) e índices (`firestore.indexes.json`)** listos en Firebase Plan Spark.
4. **Módulo integrado de respaldos locales** en CSV (compatible con Microsoft Excel) y JSON integral.
5. **Paquete de código QR oficial** (PNG alta resolución, SVG vectorial y tarjetas visuales listas para difusión).
6. **Documentación técnica y operativa:**
   - `Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx`
   - `Hoja_de_Ruta_Proyecto_Gratuita_Finca_Villa_Bonita.docx`
   - `docs/guia-rapida-administradores.md` (manual paso a paso para personal no técnico)
   - `docs/guia-semana-2-firebase.md`, `docs/guia-semana-3-cloudinary.md`, `docs/guia-semana-4-flujo-pedidos.md`, `docs/guia-semana-5-qr-y-cierre-mvp.md`, `docs/matriz-pruebas-mvp-semana-5.md`, `docs/guia-semana-6-rendimiento-y-alertas.md`, `docs/guia-semanas-7-8-piloto-seguridad-y-respaldo.md` y `docs/guia-semana-9-traspaso-y-cierre.md`.

---

## 4. Consolidado de horas ejecutadas (Modalidad remota — 4 h/día)

| Bloque | Semanas | Periodo | Horas | Hito |
| --- | --- | --- | ---: | --- |
| **Bloque A** | Semanas 1 a 5 | 28 dic 2026 – 29 ene 2027 | 96 h | MVP 100% operativo + validación de horas al 31 de enero (*Jóvenes en Acción*) |
| **Bloque B** | Semanas 6 a 9 | 01 feb 2027 – 26 feb 2027 | 80 h | Optimización móvil, piloto real, auditoría, respaldos, guía rápida y traspaso institucional |
| **Total** | **9 semanas** | **Dic 2026 – Feb 2027** | **176 h** | **Entrega integral y cierre definitivo ($0 USD en infraestructura)** |

---

## 5. Conformidad y firmas

Las partes declaran recibir y entregar a satisfacción la plataforma operativa, el código fuente, la documentación y los accesos definitivos bajo titularidad institucional.

| POR LA ORGANIZACIÓN / CLIENTE | POR EL DESARROLLO |
| --- | --- |
| **Ministerio de Desarrollo Económico y Productivo / Finca Villa Bonita** | **Desarrolladora Web — Jóvenes en Acción** |
|  |  |
| ________________________________________ | ________________________________________ |
| **Nombre:** ____________________________ | **Nombre:** Mayte Otavalo |
| **Cargo / Rol:** Punto Focal | **Modalidad:** Remota (4 h/día) |
| **Fecha:** ____ / ____ / 2027 | **Fecha:** ____ / ____ / 2027 |
