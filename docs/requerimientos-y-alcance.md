# Requerimientos y Alcance del Proyecto (Versión 1.0)

Documento de referencia rápida alineado con el informe formal [`Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx`](../Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx).

- **Cliente / Organización:** Ministerio de Desarrollo Económico y Productivo
- **Levantamiento preliminar:** Ing. Ramiro Flores (21 de diciembre de 2026)
- **Desarrolladora:** Mayte Otavalo
- **Fecha de emisión:** 22 de diciembre de 2026
- **Programa:** Jóvenes en Acción

---

## 1. Requerimientos funcionales (`REQ-01` a `REQ-06`)

| Código | Requerimiento | Descripción |
| --- | --- | --- |
| **REQ-01** | Catálogo visual por categorías | Productos agrupados por categorías claras y navegables, inspirado en pantallas de autoservicio de comida rápida (referencia: *KFC*). |
| **REQ-02** | Ficha completa de producto | Fotografía/imagen, nombre, categoría, precio, descripción breve y nombre de la organización. |
| **REQ-03** | Historia de productos y organización | Espacio narrativo sobre el origen de los productos y cómo la organización los gestiona o produce. |
| **REQ-04** | Carrito de compras (*"cochecito"*) | Agregar varios productos, revisar cantidades/totales referenciales y confirmar/enviar el pedido. |
| **REQ-05** | Enlace URL y código QR descargable | Generación y descarga de QR y URL directa para acceder al catálogo (formato ágil tipo encuesta/formulario visual). |
| **REQ-06** | Separación de roles | Interfaz privada para administradores (gestión de catálogo y pedidos) e interfaz pública limpia para compradores. |

> **Restricción crítica — Sin pagos dentro de la aplicación:** La plataforma **NO** incluye cobros ni pasarelas de pago en línea. Todo acuerdo de pago o transferencia se gestiona fuera del sistema.

---

## 2. Arquitectura de módulos

### Panel Administrador *(privado — usuario y contraseña)*
- Perfil de la organización (nombre, descripción e historia institucional).
- Gestión de categorías (crear, editar y ordenar).
- Gestión de productos / CRUD (imagen, nombre, precio, descripción, categoría e historia).
- Generación, copia de URL y descarga de código QR listo para compartir o imprimir.
- Consulta de pedidos recibidos (productos, cantidades, total referencial y datos de contacto).

### Catálogo Público / Comprador *(público — vía QR o URL)*
- Portada e identidad con acceso a la historia de la organización.
- Exploración visual por categorías estilo autoservicio.
- Vista de detalle e historia de origen del producto.
- Carrito de compras con cálculo de subtotal referencial.
- Confirmación de pedido sin pago en línea (datos básicos del comprador + resumen).

### Estrategia de credenciales y traspaso
1. **Construcción y pruebas:** credenciales temporales de desarrollo administradas por la desarrolladora.
2. **Vinculación y entrega:** traspaso a las credenciales definitivas de los administradores designados por el **Ministerio de Desarrollo Económico y Productivo**.

---

## 3. Alcance (incluido vs. excluido)

### Incluido en Fase 1
- Catálogo web público *responsive* (móvil y escritorio, sin descarga en tiendas).
- Navegación por categorías estilo kiosco y ficha de producto.
- Carrito de compras y registro/envío de pedido sin pago en línea.
- Panel administrador protegido.
- Generador y descarga de código QR / URL pública.
- Pruebas básicas, vinculación de cuentas y guía breve de uso.

### Excluido explícitamente
- Pasarelas de pago, cobros con tarjeta o billeteras digitales.
- Facturación electrónica o integración contable/tributaria.
- Aplicaciones nativas separadas en Google Play / App Store.
- Rastreo GPS de entregas o logística de flotas en tiempo real.
- Sistema ERP avanzado (nómina, proveedores, compras, bodega compleja).
- Integraciones pagas con terceros (SMS masivos, bots IA, APIs externas).

---

## 4. Metodología, gobernanza y cronograma tentativo

- **Modalidad:** 100% online / remota.
- **Dedicación:** 4 horas diarias alineadas al horario laboral de la organización.
- **Seguimiento:** reuniones semanales de revisión de avances.
- **Punto focal único:** una sola persona designada para decisiones, entrega de insumos, aprobación de cambios y validación de horas.
- **Hitos de referencia:**
  - **31 de enero:** fecha límite para la documentación que valida el total de horas cumplidas del proyecto *Jóvenes en Acción*.
  - **28 de febrero de 2027:** cierre aproximado de la versión integral (~2 meses).

| Fase | Periodo tentativo | Enfoque |
| --- | --- | --- |
| **Fase 1** | Semana 1 (fines de dic.) | Arranque, validación del informe, recolección de insumos y bocetos. |
| **Fase 2** | Semanas 2–3 (inicios de ene.) | Entorno de desarrollo, BD, autenticación y panel administrador (CRUD). |
| **Fase 3** | Semanas 3–4 (mediados de ene.) | Catálogo público estilo autoservicio, historia, carrito y QR/URL. |
| **Fase 4** | Semana 5 (tercera sem. ene.) | Pruebas en móvil/PC, carga de productos reales y ajustes. |
| **Fase 5** | Semana 6 (hasta 31 de ene.) | Vinculación de credenciales definitivas, publicación y entrega operativa. |

---

## 5. Puntos abiertos para validar en el primer encuentro

1. **Alcance organizacional:** catálogo único o soporte para múltiples organizaciones/productores.
2. **Notificación del pedido:** solo en panel administrador o también resumen por correo electrónico.
3. **Datos mínimos del comprador:** nombre, teléfono, dirección/retiro y observaciones.
4. **Disponibilidad / stock:** interruptor manual (*En stock / Agotado*) o conteo numérico.
5. **Hosting y dominio:** subdominio gratuito inicial ($0) o dominio propio desde el arranque.
6. **Calendario y feriados:** días hábiles exactos entre diciembre y enero y fecha de validación previa.
7. **Entrega / retiro:** notas informativas sobre horarios, retiro y coordinación del pago fuera de la app.
