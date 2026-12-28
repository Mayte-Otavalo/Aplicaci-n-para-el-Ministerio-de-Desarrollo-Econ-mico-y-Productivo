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
| **Estado actual** | Avance Semana 1 — Prototipo funcional de catálogo, guía visual y panel administrador |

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
│   └── costos-e-infraestructura.md                      # Análisis de costos y arquitectura gratuita ($0)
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
