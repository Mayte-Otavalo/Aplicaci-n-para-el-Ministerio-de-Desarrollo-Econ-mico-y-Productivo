# Guía Semana 2 — Activación de Firebase Auth y Cloud Firestore ($0 USD)

Esta guía acompaña los **Pasos 2.1 a 2.5** de la Hoja de Ruta para conectar el catálogo y el Panel Administrador a **Firebase Plan Spark (gratuito, sin tarjeta de crédito)**.

---

## Paso 2.1 — Crear proyecto Firebase y activar servicios

1. Ingresa a [console.firebase.google.com](https://console.firebase.google.com/) con tu cuenta de Google temporal de desarrollo.
2. Haz clic en **Agregar proyecto** (ej. `finca-villa-bonita-catalogo`). Puedes desactivar Google Analytics para mantener la configuración más simple.
3. Confirma que el proyecto esté en **Plan Spark ($0/mes)**.

### Activar Firebase Authentication (Correo y Contraseña)
1. En el menú lateral ve a **Compilación → Authentication → Comenzar**.
2. En **Sign-in method**, activa **Correo electrónico/contraseña** y guarda.
3. En la pestaña **Users**, haz clic en **Agregar usuario** y crea las credenciales temporales de desarrollo (ejemplo: `admin@fincavillabonita.ec` y una contraseña segura de al menos 10 caracteres).

### Activar Cloud Firestore
1. En el menú lateral ve a **Compilación → Firestore Database → Crear base de datos**.
2. Elige la región más cercana (recomendado: `us-central1` o `southamerica-east1`).
3. Selecciona **Comenzar en modo de producción** y haz clic en **Crear**.

---

## Paso 2.2 — Publicar las Reglas de Seguridad (`firestore.rules`)

1. Dentro de **Firestore Database**, abre la pestaña **Reglas**.
2. Copia el contenido completo del archivo [`firestore.rules`](../firestore.rules) de este repositorio y pégalo reemplazando las reglas por defecto.
3. Haz clic en **Publicar**.

### Qué protegen estas reglas (REQ-06)
- `organizacion`, `categorias`, `productos`: lectura pública para que cualquier comprador navegue `/catalogo` sin registrarse; escritura permitida **solo** a administradores autenticados.
- `pedidos`: creación pública controlada (valida campos obligatorios, estado inicial `Nuevo` y prohíbe campos de tarjeta/pago); lectura y cambio de estado permitidos **solo** a administradores autenticados.
- Cualquier otra colección queda bloqueada por defecto.

---

## Paso 2.3 — Conectar las variables de entorno (`.env` y Vercel)

1. En Firebase Console ve a **Configuración del proyecto (⚙️) → Tus apps → Web (`</>`)**, registra la app (ej. `catalogo-web`) y copia los 6 valores de `firebaseConfig`.
2. En la raíz del proyecto local, copia `.env.example` como `.env` y completa:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

3. Reinicia `npm run dev` (o agrega las mismas 6 variables en **Vercel → Settings → Environment Variables** y redeploy).

---

## Pasos 2.4 y 2.5 — Inicializar datos y validar en vivo

1. Abre `/admin/login` e inicia sesión con el usuario administrador creado en Firebase Authentication.
2. En la pestaña **Resumen**, si Firestore está recién creado y vacío, haz clic en **"Inicializar datos base en Firestore"** para cargar el perfil de Finca Villa Bonita, las categorías iniciales y los productos de muestra en un clic.
3. Prueba editar la historia institucional y logo en **Perfil e Historia**, y crear/editar/reordenar/ocultar/eliminar categorías en **Categorías**.
4. Abre `/catalogo` en otra pestaña (o desde un celular): verás los cambios reflejados en tiempo real desde Cloud Firestore.
