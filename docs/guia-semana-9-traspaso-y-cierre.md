# Guía Semana 9 (Cierre Integral) — Traspaso Institucional de Cuentas ($0 USD)

Procedimiento paso a paso para ejecutar la **Etapa 2 de credenciales** (Pasos 9.1 a 9.5 de la Hoja de Ruta), asegurando que el **Ministerio de Desarrollo Económico y Productivo / Finca Villa Bonita** reciba la propiedad total y autónoma de la plataforma sin costos mensuales ni dependencia técnica.

---

## 1. Checklist paso a paso de traspaso de cuentas ($0 USD)

### Paso 9.1 — Vinculación al correo institucional
| # | Servicio ($0 USD) | Acción de traspaso | Criterio de verificación | Estado |
| --- | --- | --- | --- | --- |
| 1 | **GitHub (Plan Free)** | Transferir el repositorio (`Settings → General → Transfer ownership`) o agregar la cuenta institucional como administradora. | El correo oficial puede ver y administrar el código fuente completo. | ☐ |
| 2 | **Firebase (Plan Spark)** | En **Configuración del proyecto → Usuarios y permisos**, invitar al correo institucional con rol **Propietario (Owner)** y aceptar la invitación. | El correo oficial tiene control total de Auth y Cloud Firestore. | ☐ |
| 3 | **Cloudinary (Plan Free)** | En **Settings → Account / Users**, asignar el correo institucional como administrador y verificar el *Unsigned Upload Preset*. | Subida de fotos optimizadas (`< 200 KB`) operando bajo cuenta oficial. | ☐ |
| 4 | **Vercel (Plan Hobby)** | Conectar el repositorio transferido a la cuenta institucional en Vercel, copiar variables `.env` y verificar HTTPS activo. | Despliegue en producción accesible desde URL pública definitiva. | ☐ |
| 5 | **EmailJS (opcional Free)** | Conectar el servicio de correo institucional si la organización decidió activar alertas por email. | Correo de prueba recibido al confirmar un pedido de verificación. | ☐ |

### Paso 9.2 — Credenciales definitivas y revocación de accesos temporales
1. En **Firebase Console → Authentication → Users**, crear el/los usuario(s) administrador(es) definitivo(s) con contraseña robusta (mínimo 10 caracteres, letras, números y símbolo).
2. Probar el ingreso a `/admin/login` desde el equipo del administrador oficial.
3. **Eliminar o deshabilitar** las credenciales temporales de desarrollo utilizadas durante la construcción.
4. En **Firebase Console → Usuarios y permisos**, retirar los permisos temporales de la desarrolladora una vez validado el acceso del nuevo **Propietario (Owner)**.

### Paso 9.3 — Emisión del Código QR oficial definitivo
1. Verificar que `VITE_PUBLIC_APP_URL` en Vercel apunta a la URL pública definitiva.
2. Ingresar a `/admin` → **Código QR y URL** desde la URL oficial de producción.
3. Descargar el paquete definitivo:
   - `QR_<Organizacion>_1024px.png` (impresión rápida y uso digital).
   - `QR_<Organizacion>_Vectorial.svg` (imprenta, etiquetas y empaques).
   - `<Organizacion>_Tarjeta_WhatsApp.png` y `<Organizacion>_Cartel_Mostrador.png`.
4. Escanear el QR descargado con al menos **1 celular Android** y **1 iPhone** confirmando acceso inmediato a `/catalogo`.

### Paso 9.4 — Agenda de capacitación práctica final (30–45 min)
1. Inicio de sesión y cierre seguro (`/admin/login`).
2. Actualización de Perfil e Historia de la Organización.
3. Creación/edición de un producto real con fotografía desde celular y cambio de estado *Disponible / Agotado*.
4. Recepción de un pedido en tiempo real, contacto por botón **WhatsApp** y cambio de estado (`Nuevo → En revisión → Atendido`).
5. Descarga de QR/Tarjeta y respaldo a Excel (**Respaldo y Seguridad → Exportar CSV / JSON**).

---

## 2. Matriz de inventario de cuentas (para completar al momento del traspaso)

| Servicio | Correo titular oficial | Proyecto / URL | Plan | Costo |
| --- | --- | --- | --- | --- |
| GitHub | `____________________` | `____________________` | Free | $0 USD |
| Firebase (Auth + Firestore) | `____________________` | `____________________` | Spark | $0 USD |
| Cloudinary | `____________________` | `____________________` | Free | $0 USD |
| Vercel (Hosting HTTPS) | `____________________` | `____________________` | Hobby | $0 USD |
| EmailJS *(opcional)* | `____________________` | `____________________` | Free | $0 USD |
