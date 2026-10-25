# 🚀 PNova AI - WhatsApp Business OTP Gateway (24/7 0€)

Pasarela de autenticación y entrega de códigos OTP de 6 dígitos para **Supabase Auth** a través de **WhatsApp Business Multi-Device (Baileys)** con protección Anti-Ban y soporte para ejecución gratuita 24/7 en **Render**.

---

## 📁 Archivos Agrupados para Subir a tu Repositorio de GitHub

Cuando vayas a crear tu repositorio en GitHub, estos son los archivos exactos que deben estar en tu proyecto (agrupados por su función):

### 1️⃣ Archivos de Configuración Principal (Raíz del proyecto):
* `package.json` ➔ Define los paquetes necesarios (Baileys, Express, Vite, Tailwind, etc.) y los scripts de ejecución (`npm run dev`, `npm run build`, `npm run start`).
* `tsconfig.json` ➔ Configuración de TypeScript.
* `vite.config.ts` ➔ Empaquetador web de alto rendimiento.
* `.npmrc` ➔ Configuración automática para resolver dependencias en Render (`legacy-peer-deps=true`).
* `.gitignore` ➔ Evita subir `node_modules`, archivos temporales o carpetas de sesiones.
* `.env.example` ➔ Plantilla de variables de entorno (secretos de Supabase y API keys).
* `render.yaml` ➔ Configuración automática para desplegar en Render con 1 solo clic.
* `Dockerfile` ➔ Permite desplegar el bot en Docker, Render o Hugging Face Spaces.
* `index.html` ➔ Punto de entrada del panel web visual.

### 2️⃣ Servidor Backend y Baileys WhatsApp (Conexión 24/7):
* `server.ts` ➔ Servidor Express que:
  * Recibe las llamadas del Webhook de Supabase (`/api/webhook/supabase-otp`).
  * Mantiene viva la aplicación con el endpoint Keep-Alive (`/api/whatsapp/ping`) para UptimeRobot.
  * Sirve el frontend web y las APIs de control.
* `src/server/baileysManager.ts` ➔ Conexión real con los servidores de WhatsApp mediante sockets Baileys, generación de códigos QR oficiales, códigos de vinculación de 8 dígitos y reintentos automáticos.

### 3️⃣ Panel de Control Web (Frontend React + Tailwind CSS):
* `src/main.tsx` ➔ Montaje de la aplicación React.
* `src/App.tsx` ➔ Interfaz completa con simulador de móvil, panel anti-ban y estadísticas.
* `src/index.css` ➔ Estilos globales con Tailwind CSS.
* `src/types/index.ts` ➔ Definición de tipos de datos de TypeScript.
* `src/components/` ➔ Componentes visuales de la interfaz:
  * `Header.tsx` ➔ Barra superior con estado en vivo y accesos directos.
  * `WhatsAppQrModal.tsx` ➔ Modal para escanear el QR o vincular por código de 8 dígitos.
  * `SupabaseIntegrationModal.tsx` ➔ Guía paso a paso para configurar el SMS Hook de Supabase.
  * `FreeHostingGuideModal.tsx` ➔ Guía de despliegue 24/7 gratuito (Render + UptimeRobot).
  * `AntiBanPanel.tsx` ➔ Control de retrasos humanos (3-8s) y simulación de presencia "escribiendo...".
  * `PhoneSimulator.tsx` ➔ Vista previa en tiempo real del mensaje que recibirá el usuario.
  * `AuditHistoryModal.tsx` ➔ Registro de entregas y auditorías de seguridad.
  * `RulesModal.tsx` ➔ Las 5 reglas estrictas de seguridad (código exacto, sin filtrar Supabase).

---

## ⚡ Comandos para Subir tu Proyecto a GitHub

Si tienes Git instalado en tu ordenador, abre la terminal en la carpeta del proyecto y ejecuta estos comandos en orden:

```bash
# 1. Inicializar el repositorio Git
git init

# 2. Agregar todos los archivos (el .gitignore excluirá automáticamente node_modules)
git add .

# 3. Crear el primer commit
git commit -m "feat: PNova AI WhatsApp Gateway 24/7"

# 4. Cambiar a la rama principal
git branch -M main

# 5. Conectar con tu repositorio de GitHub (reemplaza TU_USUARIO y TU_REPO)
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git

# 6. Subir todo a GitHub
git push -u origin main
```

---

## 🌐 Cómo Desplegar en Render Gratis (24/7)

1. Entra en [Render.com](https://render.com) y pulsa en **"New" > "Web Service"**.
2. Conecta tu repositorio de GitHub que acabas de subir.
3. Render detectará automáticamente el archivo `render.yaml` y configurará:
   * **Runtime:** Node
   * **Build Command:** `npm install && npm run build`
   * **Start Command:** `npm run start`
   * **Plan:** Free (0€ / mes)
4. En la sección **Environment**, puedes añadir las variables:
   * `SUPABASE_WEBHOOK_SECRET` = Tu contraseña secreta (ej. `pnova_sec_supabase_2026`).
   * `WHATSAPP_CREDS_BASE64` = (Opcional) La clave exportada de tu sesión para no volver a escanear el QR.
5. Haz clic en **"Create Web Service"**.

---

## ⏰ Mantener el Bot Despierto 24/7 con UptimeRobot (0€)

1. Ve a [UptimeRobot.com](https://uptimerobot.com) y regístrate gratis.
2. Pulsa en **"Add New Monitor"**:
   * **Monitor Type:** `HTTP(s)`
   * **Friendly Name:** `PNova WhatsApp Bot`
   * **URL:** `https://tu-servicio.onrender.com/api/whatsapp/ping`
   * **Monitoring Interval:** `5 minutes`
3. ¡Listo! UptimeRobot enviará una petición rápida cada 5 minutos, evitando que Render duerma el contenedor. Tu bot estará activo las 24 horas del día sin interrupciones.

---

## 🔗 Conectar con Supabase Auth (SMS Hook)

En el panel de **Supabase**:
1. Ve a **Authentication** > **Hooks** (o **Edge Functions**).
2. Selecciona **"Send SMS Hook"** (o Webhook HTTP).
3. Introduce tu URL: `https://tu-servicio.onrender.com/api/webhook/supabase-otp`
4. Añade la cabecera HTTP:
   * Header: `x-webhook-secret`
   * Value: `pnova_sec_supabase_2026`
5. Cuando un usuario solicite un código en tu web o app, Supabase enviará el payload `{ sms: { otp: "123456" }, user: { phone: "+34..." } }` y **PNova AI** lo entregará al instante a través de WhatsApp.
