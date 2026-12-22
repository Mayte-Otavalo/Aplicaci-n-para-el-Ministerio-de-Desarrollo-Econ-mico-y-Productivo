# Aplicación Web de Catálogo Digital y Gestión de Pedidos

Repositorio base del proyecto para el **Ministerio de Desarrollo Económico y Productivo**, en el marco del programa **Jóvenes en Acción**.

## Resumen del proyecto

| Parámetro | Detalle |
| --- | --- |
| **Organización / Cliente** | Ministerio de Desarrollo Económico y Productivo |
| **Referencia de levantamiento** | Conversación preliminar con el Ing. Ramiro Flores (21 de diciembre de 2026) |
| **Desarrolladora** | Mayte Otavalo |
| **Tipo de solución** | Aplicación web / híbrida *responsive* accesible mediante URL y código QR descargable |
| **Pagos dentro de la app** | **No incluidos** (exclusión explícita en la Fase 1) |
| **Modalidad y dedicación** | 100% online / remota — 4 horas diarias en horario laboral, reuniones semanales |
| **Hitos clave** | Validación de horas al **31 de enero** • Cierre aproximado al **28 de febrero de 2027** |
| **Estado actual** | Fase 1 — Definición de parámetros y alcance base |

## Objetivo

Centralizar el catálogo digital de productos y la gestión de pedidos de forma sencilla, visual y organizada (inspirada en pantallas de autoservicio tipo *KFC*), evitando la dispersión de información y permitiendo a los clientes acceder directamente desde su celular mediante un enlace o código QR, sin necesidad de instalar aplicaciones ni procesar pagos en línea.

## Estructura del repositorio

```text
.
├── Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx   # Informe formal en Word (8 páginas, v1.0)
├── docs/
│   ├── requerimientos-y-alcance.md                       # Resumen de requerimientos, módulos y cronograma
│   └── costos-e-infraestructura.md                       # Análisis de costos y arquitectura gratuita ($0)
├── .gitignore                                            # Exclusiones (audio privado, temporales y futuros artefactos)
└── README.md                                             # Descripción general del repositorio
```

## Arquitectura gratuita recomendada ($0 USD)

Para arrancar sin costos fijos de infraestructura (sin tarjeta de crédito), se propone un stack web en capas gratuitas permanentes:

- **Hosting y HTTPS:** Vercel, Netlify o Cloudflare Pages.
- **Autenticación y base de datos:** Firebase (Plan Spark, sin pausas por inactividad).
- **Almacenamiento y optimización de imágenes:** Cloudinary.
- **Código QR descargable:** Generado directamente dentro de la aplicación (sin caducidad).
- **Notificación de pedidos:** Panel administrador y/o correo en capa gratuita.

Más detalles en [`docs/costos-e-infraestructura.md`](docs/costos-e-infraestructura.md).

## Documentación principal

- **Informe base para el primer encuentro formal:** [`Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx`](Informe_Definicion_Proyecto_Finca_Villa_Bonita.docx)
- **Requerimientos y alcance:** [`docs/requerimientos-y-alcance.md`](docs/requerimientos-y-alcance.md)
- **Costos e infraestructura:** [`docs/costos-e-infraestructura.md`](docs/costos-e-infraestructura.md)

## Privacidad

El archivo de audio del levantamiento preliminar (`WhatsApp Audio*.mp4`) se mantiene **excluido del repositorio** mediante `.gitignore` por motivos de privacidad.
