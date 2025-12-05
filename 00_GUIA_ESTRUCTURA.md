# 📚 Guía Completa del Proyecto - Sistema de Notificaciones Tribunal Departamental

## 🎯 Resumen Ejecutivo

Sistema web integral para el **Tribunal Departamental** que gestiona el proceso completo de notificaciones judiciales, desde la creación de casos hasta la confirmación de recepción del notificado.

### Funcionalidades Principales:

**Para Administradores:**
- ✅ Crear y gestionar casos judiciales
- ✅ Asignar casos a notificadores específicos
- ✅ Subir documentos PDF asociados a cada caso
- ✅ Monitorear el estado de todos los casos del sistema
- ✅ Ver estadísticas globales

**Para Notificadores:**
- ✅ Ver casos asignados exclusivamente
- ✅ Registrar notificaciones con datos de contacto
- ✅ Envío automático por **3 canales simultáneos**: WhatsApp, SMS y Email
- ✅ Seguimiento del estado de cada mensaje (enviado, entregado, leído)
- ✅ Confirmación manual de lectura con botones [✓] [✓✓]
- ✅ Visualización en tiempo real del estado de notificaciones

## 🛠️ Stack Tecnológico Completo

### **Backend - Node.js v20.17.0**
**Función:** Motor de ejecución del servidor
- Ejecuta JavaScript fuera del navegador
- Maneja todas las peticiones HTTP
- Coordina las notificaciones multi-canal
- Gestiona la lógica de negocio

### **Framework Web - Express v4.18.2**
**Función:** Framework minimalista para aplicaciones web
- Define rutas HTTP (GET, POST)
- Gestiona middleware de autenticación
- Maneja sesiones de usuario
- Sirve archivos estáticos

### **Base de Datos - SQLite3 v5.1.6**
**Función:** Sistema de base de datos relacional embebido
- **Archivo principal:** `bd_web/tribunal.db`
- **Tablas:** usuarios, casos, notificaciones, mensajes_estado
- **Ventajas:** 
  * Sin servidor separado
  * Todo en un archivo portable
  * Fácil respaldo (copiar .db)
  * Transaccional (ACID)

**Flujo de datos:**
```
Usuario → Express → src/1_db.js → sqlite3 (driver) → tribunal.db
```

### **Motor de Plantillas - EJS v3.1.9**
**Función:** Genera HTML dinámico en el servidor
- Sintaxis: `<%= variable %>` para mostrar datos
- Lógica: `<% if (condicion) { %> ... <% } %>`
- Usado en: login.ejs, dashboard_administrador.ejs, dashboard_notificador.ejs

### **Seguridad**

#### **bcrypt v5.1.1**
- Encriptación de contraseñas con salt
- Hash irreversible (no se puede desencriptar)
- 10 rounds de salt para máxima seguridad

#### **express-session v1.17.3**
- Gestión de sesiones de usuario
- Almacenamiento en SQLite (connect-sqlite3)
- Expiración automática (24 horas)

### **Manejo de Archivos - multer v2.0.2**
- Subida de archivos PDF (casos)
- Validación de tipo MIME
- Nombres únicos con timestamp

### **APIs de Notificación**

#### **1. WhatsApp - Green API**
- **Propósito:** Envío de mensajes por WhatsApp Business
- **Plan:** Gratuito (con limitaciones)
- **Instance ID:** 7105391303
- **Características:**
  * Envío instantáneo
  * Sin verificación automática de lectura (plan free)
  * Confirmación manual implementada

#### **2. SMS - Vonage (Nexmo) SDK v3.25.1**
- **Propósito:** Envío de mensajes de texto
- **Plan:** $2 USD gratis al registrarse (~250 SMS)
- **Características:**
  * Cobertura global (incluye Bolivia: Entel, Tigo, Viva)
  * Remitente: "Tribunal Dptal"
  * ✅ **Tracking de estados con webhooks**
  * Delivery receipts (confirmación de entrega)
  * Detecta celular encendido/apagado en tiempo real
  * Estados: delivered (✅), buffered (⏳), expired (❌), failed (❌)

#### **3. Email - Nodemailer v7.0.11 + Gmail SMTP**
- **Propósito:** Envío de correos electrónicos
- **Servidor:** smtp.gmail.com:587 (STARTTLS)
- **Características:**
  * HTML con diseño profesional
  * Headers de confirmación de lectura (MDN)
  * App Password para autenticación segura

### **Variables de Entorno - dotenv v17.2.3**
- Carga credenciales desde `config/.env`
- Protege información sensible
- Separación de configuración y código

---

## 📁 Arquitectura del Proyecto

### Estructura de Carpetas y Archivos

```
Web_Tribunal/
│
├── 📄 00_GUIA_ESTRUCTURA.md         # Esta guía (documentación general)
├── 📄 15_TRACKING_SMS_VONAGE.md     # ⭐ Guía completa tracking SMS con webhooks
├── 📄 16_RESUMEN_CAMBIOS_v2.md      # ⭐ Resumen de cambios implementados
├── 📄 INDICE_DOCUMENTACION.md        # ⭐ Índice maestro de toda la documentación
├── 📄 DEPLOY_RENDER.md               # Guía de despliegue en Render.com
├── 📄 README.md                      # Documentación técnica completa
├── 📄 package.json                   # Configuración y dependencias del proyecto
├── 📄 package-lock.json              # Versiones exactas bloqueadas
├── 📄 actualizar_caso.js             # Script para actualizar estado de casos
│
├── 📂 config/                        # ⚙️ Configuración del sistema
│   ├── .env                          # Variables de entorno (CREDENCIALES)
│   ├── 01_README_Configuracion.md    # Guía de configuración
│   ├── 08_CONFIGURACION_EMAIL.md     # Guía específica de Gmail
│   └── 09_CONFIGURAR_ABSTRACT_API.md # Configuración de APIs externas
│
├── 📂 bd_web/                        # 💾 Bases de datos SQLite
│   ├── tribunal.db                   # Base de datos principal (usuarios, casos, notificaciones)
│   ├── sessions.db                   # Sesiones de usuario activas
│   └── 02_README_BaseDeDatos.md      # Documentación de esquema DB
│
├── 📂 src/                           # 🔧 Código fuente del backend
│   ├── 0_server.js                   # Servidor Express principal (~960 líneas)
│   ├── 1_db.js                       # Capa de abstracción de BD (~445 líneas)
│   ├── 2_whatsapp.js                 # Módulo WhatsApp - Green API (~275 líneas)
│   ├── 3_gmail.js                    # Módulo Email - Nodemailer (~235 líneas)
│   ├── 4_sms.js                      # Módulo SMS - Vonage (~125 líneas)
│   ├── 03_README_CodigoFuente.md     # Documentación del código
│   ├── 08_GUIA_VONAGE_SMS.md         # Guía de Vonage
│   ├── 09_GUIA_TWILIO_SMS.md         # Guía de Twilio (alternativa)
│   ├── 10_RESUMEN_SMS.md             # Resumen implementación SMS
│   ├── 11_PRUEBAS_SMS.md             # Casos de prueba SMS
│   ├── 12_INTEGRACION_N8N_SMS.md     # Integración n8n
│   ├── 13_VALIDACION_EMAIL.md        # Validación de emails
│   └── 14_RESUMEN_NOTIFICACIONES_DUAL.md  # Sistema triple canal
│
├── 📂 views/                         # 🎨 Plantillas EJS (Frontend)
│   ├── login.ejs                     # Página de inicio de sesión
│   ├── dashboard_administrador.ejs   # Panel de administrador (~975 líneas)
│   ├── dashboard_notificador.ejs     # Panel de notificador (~1245 líneas)
│   └── 04_README_Vistas.md           # Documentación de vistas
│
├── 📂 public/                        # 🌐 Archivos estáticos públicos
│   ├── css/                          # Hojas de estilo
│   ├── images/                       # Imágenes (logos)
│   ├── uploads/                      # Documentos PDF subidos
│   └── 05_README_ArchivosEstaticos.md
│
├── 📂 scripts_utilidad/              # 🛠️ Scripts de mantenimiento y testing
│   ├── 06_README_ScriptsUtilidad.md  # Documentación de scripts
│   ├── 16_test_gmail.js              # ⭐ Script de prueba Gmail
│   ├── 17_test_sms.js                # ⭐ Script de prueba SMS
│   └── 18_diagnostico_sms.js         # ⭐ Diagnóstico completo SMS interactivo
│
├── 📂 web_js/                        # 📜 Referencias JavaScript
│   └── 07_README_JavaScript.md       # Documentación JS frontend
│
└── 📂 node_modules/                  # 📦 Dependencias instaladas (npm)
    └── (generado automáticamente - NO modificar)
```

### Flujo de Datos en el Sistema

```
┌─────────────────────────────────────────────────────────────────┐
│                    USUARIO (Navegador Web)                       │
│  ┌────────────────┐              ┌─────────────────────────┐   │
│  │  Login         │              │  Dashboards             │   │
│  │  login.ejs     │─────────────▶│  - Administrador        │   │
│  │                │              │  - Notificador          │   │
│  └────────────────┘              └─────────────────────────┘   │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTP/HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SERVIDOR EXPRESS (Node.js)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  src/0_server.js - Controlador Principal                 │  │
│  │  - Rutas HTTP (login, casos, notificaciones)            │  │
│  │  - Autenticación y sesiones                              │  │
│  │  - Coordinación de notificaciones multi-canal            │  │
│  └───────┬──────────────────────┬───────────────────────────┘  │
│          │                      │                               │
│          ▼                      ▼                               │
│  ┌──────────────┐      ┌──────────────────────────────────┐   │
│  │ src/1_db.js  │      │  Módulos de Notificación         │   │
│  │ (DAL)        │      │  ┌────────────────────────────┐  │   │
│  │ - 22 funcs   │      │  │ src/2_whatsapp.js          │  │   │
│  │ - Promesas   │      │  │ (Green API)                │  │   │
│  └──────┬───────┘      │  └────────────────────────────┘  │   │
│         │              │  ┌────────────────────────────┐  │   │
│         │              │  │ src/4_sms.js               │  │   │
│         │              │  │ (Vonage SDK)               │  │   │
│         │              │  └────────────────────────────┘  │   │
│         │              │  ┌────────────────────────────┐  │   │
│         │              │  │ src/3_gmail.js             │  │   │
│         │              │  │ (Nodemailer SMTP)          │  │   │
│         │              │  └────────────────────────────┘  │   │
│         │              └──────────────────────────────────┘   │
│         │                                                      │
└─────────┼──────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BASE DE DATOS SQLite3                         │
│  bd_web/tribunal.db                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │  usuarios    │  │    casos     │  │  notificaciones    │   │
│  │  (4 users)   │  │  (n casos)   │  │  (registro diario) │   │
│  └──────┬───────┘  └──────┬───────┘  └─────────┬──────────┘   │
│         │                 │                     │               │
│         └─────────────────┴─────────────────────┘               │
│                           │                                     │
│                  ┌────────▼────────────┐                        │
│                  │  mensajes_estado    │                        │
│                  │  (tracking estados) │                        │
│                  └─────────────────────┘                        │
└─────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    APIs EXTERNAS (REST)                          │
│  ┌─────────────────────┐  ┌─────────────────┐  ┌────────────┐ │
│  │  Green API          │  │  Vonage API     │  │ Gmail SMTP │ │
│  │  (WhatsApp)         │  │  (SMS)          │  │ (Email)    │ │
│  │  api.green-api.com  │  │  rest.nexmo.com │  │ smtp:587   │ │
│  └─────────────────────┘  └─────────────────┘  └────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔧 Módulos del Backend (src/)

### **0_server.js** - Servidor Principal (~960 líneas)

**Responsabilidad:** Controlador central de la aplicación

**Funcionalidades clave:**

1. **Inicialización del servidor:**
   ```javascript
   const app = express();
   app.listen(3000, () => {
     console.log('Servidor corriendo en http://localhost:3000');
   });
   ```

2. **Configuración de sesiones:**
   - Almacenamiento en SQLite (`sessions.db`)
   - Expiración: 24 horas
   - Cookie httpOnly para seguridad

3. **Middleware de autenticación:**
   ```javascript
   function requireAuth(req, res, next) {
     if (!req.session.userId) {
       return res.redirect('/login');
     }
     next();
   }
   ```

4. **Rutas principales:**
   - `GET/POST /login` - Autenticación de usuarios
   - `GET /dashboard_administrador` - Panel de admin
   - `GET /dashboard_notificador` - Panel de notificador
   - `POST /casos/crear` - Crear caso (solo admin)
   - `POST /casos/editar` - Modificar caso (solo admin)
   - `POST /casos/eliminar/:id` - Eliminar caso (solo admin)
   - `POST /notificaciones/crear` - Registrar notificación
   - `POST /whatsapp/marcar-estado-manual` - Confirmar lectura WhatsApp
   - `POST /email/marcar-como-leido` - Confirmar lectura Email

5. **Orquestación de notificaciones:**
   - Recibe datos del formulario
   - Llama a módulos: whatsapp.js, sms.js, gmail.js
   - Registra estados en mensajes_estado
   - Retorna confirmaciones al frontend

---

### **1_db.js** - Data Access Layer (~445 líneas)

**Responsabilidad:** Abstracción de base de datos

**Patrón de diseño:** Repository Pattern

**22 funciones exportadas agrupadas en:**

**Gestión de Usuarios:**
```javascript
buscarUsuarioPorCorreo(correo)
crearUsuario(correo, password, nombre, rol)
obtenerTodosUsuarios()
obtenerUsuarioPorId(id)
```

**Gestión de Casos:**
```javascript
crearCaso(numeroCaso, nombreCompleto, ci, direccion, tipoAcusacion, asignadoA, archivoPdf)
editarCaso(id, ...)
eliminarCaso(id)
obtenerTodosCasos()
obtenerCasosPorUsuario(userId)
obtenerCasoPorId(id)
obtenerCasoPorNumero(numeroCaso)
actualizarEstadoCaso(id, nuevoEstado)
```

**Gestión de Notificaciones:**
```javascript
crearNotificacion(casoId, celular, email, hora, registradoPor)
obtenerNotificacionesPorCaso(casoId)
obtenerNotificacionesHoy()
obtenerEstadisticasHoy()
```

**Gestión de Estados de Mensajes:** (Sistema de tracking)
```javascript
crearMensajeEstado(notificacionId, tipo, mensajeId, estado, error)
actualizarEstadoMensaje(mensajeId, nuevoEstado, error)
obtenerEstadoMensaje(mensajeId)
obtenerMensajesWhatsAppPendientes()
actualizarEstadoMensajePorNotificacion(notificacionId, tipo, estado, descripcion)
```

**Características técnicas:**
- Todas las funciones retornan **Promises**
- Manejo de errores con try-catch
- Uso de prepared statements (previene SQL injection)
- Inicialización automática de tablas

---

### **2_whatsapp.js** - Módulo WhatsApp (~275 líneas)

**Servicio:** Green API (WhatsApp Business)

**Funciones principales:**

```javascript
enviarMensajeWhatsApp(numero, mensaje)
  → Envía mensaje de texto por WhatsApp
  → Formato número: '591' + celular (sin espacios)
  → Retorna: { success, messageId, response }

verificarEstadoMensaje(messageId)
  → Verifica estado (limitado en plan gratuito)
  → Retorna: { success, status, estadoLegible, requiresPaidPlan }
```

**Flujo de envío:**
```
1. Validar número (8 dígitos, inicia con 6 o 7)
2. Formatear a +591XXXXXXXX
3. Construir mensaje con datos del caso
4. POST a Green API
5. Retornar messageId o error
```

**Limitación del plan gratuito:**
- ❌ No soporta verificación automática de lectura
- ✅ Solución: Botones de confirmación manual [✓] [✓✓]

**Configuración requerida:**
- `GREEN_API_INSTANCE_ID` en .env
- `GREEN_API_TOKEN` en .env
- WhatsApp vinculado escaneando QR en green-api.com

---

### **3_gmail.js** - Módulo Email (~235 líneas)

**Servicio:** Gmail SMTP via Nodemailer

**Funciones principales:**

```javascript
enviarCorreo(email, asunto, mensaje)
  → Envía correo electrónico HTML
  → SMTP: smtp.gmail.com:587
  → Retorna: { success, messageId, email, response, readReceiptRequested }
```

**Formato de mensaje:**
- HTML con CSS en línea (responsive)
- Estructura: Logo + Título + Contenido + Pie de página
- Headers MDN (Message Disposition Notification)

**Headers de confirmación de lectura:**
```javascript
'Disposition-Notification-To': GMAIL_USER,
'Return-Receipt-To': GMAIL_USER,
'X-Confirm-Reading-To': GMAIL_USER
```

**Limitación:**
- ⚠️ Confirmaciones de lectura pueden ser ignoradas
- Gmail web las rechaza automáticamente
- Solo funcionan con clientes corporativos (Outlook, Thunderbird)
- ✅ Solución: Botón de confirmación manual [✓✓]

**Configuración requerida:**
- `GMAIL_USER` - Cuenta de Gmail
- `GMAIL_APP_PASSWORD` - Contraseña de aplicación (NO contraseña normal)
- Ver `config/08_CONFIGURACION_EMAIL.md` para pasos detallados

---

### **4_sms.js** - Módulo SMS (~125 líneas)

**Servicio:** Vonage (Nexmo) SDK

**Funciones principales:**

```javascript
enviarSMS(numero, mensaje)
  → Envía mensaje de texto por red celular
  → Remitente: 'Tribunal Dptal'
  → Retorna: { success, messageId, numero, response }
```

**Características:**
- Encoding UTF-8 (soporte español con tildes y ñ)
- Límite: 160 caracteres por SMS
- Cobertura: Bolivia y global
- Sin confirmación de entrega (plan free)

**Configuración requerida:**
- `VONAGE_API_KEY` en .env
- `VONAGE_API_SECRET` en .env
- Créditos en cuenta Vonage

**Formato del mensaje:**
```
🏛️ TRIBUNAL DEPARTAMENTAL

Estimado/a [NOMBRE],

Tiene una notificación judicial pendiente.

Caso: [NUMERO_CASO]
Tipo: [TIPO_ACUSACION]

Favor presentarse en nuestras oficinas.
```

---

## 🎨 Vistas del Frontend (views/)

### **login.ejs** - Página de Autenticación

**Ruta:** `http://localhost:3000/login`

**Elementos:**
- Logo del Tribunal Departamental
- Formulario: correo + contraseña
- Botón de ingreso
- Mensajes flash (error/éxito)
- Diseño: Gradiente azul con animaciones CSS

**Validación:**
- Frontend: HTML5 (required, type="email")
- Backend: bcrypt.compare() para verificar contraseña

---

### **dashboard_administrador.ejs** - Panel de Administrador (~975 líneas)

**Acceso:** Solo usuarios con rol='admin'

**Secciones principales:**

1. **Encabezado con estadísticas:**
   ```
   [Total Casos: 25] [Notificados: 18] [Pendientes: 5] [No Encontrados: 2]
   ```

2. **Gestión de Casos:**
   - Botón "Crear Nuevo Caso"
   - Modal con formulario:
     * Número de caso (único)
     * Nombre completo
     * CI
     * Dirección
     * Tipo de acusación (select)
     * Asignar a notificador (select)
     * Subir PDF (opcional)

3. **Tabla de Casos:**
   Columnas:
   - N° Caso
   - Nombre Completo
   - CI
   - Dirección
   - Tipo Acusación
   - Estado (badge con color)
   - Asignado a
   - PDF (botón descarga)
   - Acciones (Editar ✏️, Eliminar 🗑️)

4. **Estados visuales:**
   - 🟡 PENDIENTE - Amarillo
   - 🟢 NOTIFICADO - Verde
   - 🔴 NO_ENCONTRADO - Rojo

**Tecnologías:**
- Bootstrap 5 (diseño responsive)
- Font Awesome (iconos)
- JavaScript vanilla (modales, validaciones)

---

### **dashboard_notificador.ejs** - Panel de Notificador (~1245 líneas)

**Acceso:** Solo usuarios con rol='notificador'

**Secciones principales:**

1. **Registro de Notificación:**
   - Selector de caso (solo sus casos asignados)
   - Campo: Celular (8 dígitos)
   - Campo: Email (opcional)
   - Campo: Hora (auto-rellenado)
   - Botón "Registrar Notificación"

2. **Tabla de Notificaciones del Día:**
   Columnas:
   - N° Caso
   - Nombre Notificado
   - Celular
   - Email
   - Hora
   - **Estado WhatsApp** (con botones)
   - **Estado SMS**
   - **Estado Email** (con botón)

3. **Sistema de Estados con Badges:**

   **WhatsApp:**
   - 🔴 Sin confirmar [✓] [✓✓] - Gris
   - 🟡 Sin megas [✓] [✓✓] - Amarillo (número sin saldo)
   - 🟢 Entregado ✓ [✓✓] - Verde
   - 🔵 Leído ✓✓ - Azul (estado final)
   - ⚫ Error - Negro

   **SMS:**
   - 🟢 Enviado - Verde
   - 🔴 Error - Rojo

   **Email:**
   - 🟢 Enviado [✓✓] - Verde
   - 🔵 Leído ✓✓ - Azul (estado final)
   - 🔴 Error - Rojo

4. **Botones de Confirmación Manual:**
   ```html
   [✓]  - Marcar como "Entregado" (WhatsApp)
   [✓✓] - Marcar como "Leído" (WhatsApp/Email)
   ```

5. **Funciones JavaScript:**
   ```javascript
   marcarComoEntregado(notificacionId)
     → Confirma entrega de WhatsApp
     → POST /whatsapp/marcar-estado-manual
     → Actualiza badge a 🟢 Entregado ✓

   marcarComoLeido(notificacionId)
     → Confirma lectura de WhatsApp
     → POST /whatsapp/marcar-estado-manual
     → Actualiza badge a 🔵 Leído ✓✓

   marcarEmailComoLeido(notificacionId)
     → Confirma lectura de Email
     → POST /email/marcar-como-leido
     → Actualiza badge a 🔵 Leído ✓✓
   ```

**Características especiales:**
- Validación de formato en tiempo real
- Auto-actualización de hora actual
- Alertas de resultado de envío
- Filtros y búsqueda en tabla
- Scroll horizontal en tablas (responsive)

---

## 🎨 Carpeta: `public/`
**Propósito:** Archivos accesibles desde el navegador

### `css/style.css`
**Qué hace:** Estilos personalizados del sistema

**Estilos principales:**
- Gradientes de colores
- Animaciones de entrada
- Efectos hover en botones
- Diseño responsive

### `uploads/`
**Qué contiene:** Fotos subidas por los notificadores

**Formato de archivos:** `foto-[timestamp]-[random].jpg/png`

**Tamaño máximo:** 5MB por foto

---

## 💾 Base de Datos (bd_web/)

### **Arquitectura de Datos**

**Motor:** SQLite3 v5.1.6  
**Archivos:**
- `tribunal.db` - Base de datos principal
- `sessions.db` - Sesiones de usuario

---

### **sessions.db** - Gestión de Sesiones

**Tabla:** `sessions`

```sql
CREATE TABLE sessions (
  sid TEXT PRIMARY KEY,
  sess TEXT NOT NULL,
  expired INTEGER NOT NULL
);
```

**Campos:**
- `sid` - Session ID (hash único)
- `sess` - Datos de sesión serializados (JSON)
  ```json
  {
    "userId": 1,
    "userRole": "admin",
    "userName": "Juan Pérez"
  }
  ```
- `expired` - Timestamp de expiración (24 horas)

**Gestión automática:** express-session + connect-sqlite3

---

### **tribunal.db** - Base de Datos Principal

#### **Tabla: usuarios**

```sql
CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  correo TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL CHECK(rol IN ('admin', 'notificador')),
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Datos actuales:**
- 1 administrador
- 3 notificadores

**Validaciones:**
- Correo único (índice UNIQUE)
- Rol debe ser 'admin' o 'notificador' (CHECK constraint)
- Password hasheado con bcrypt (nunca texto plano)

---

#### **Tabla: casos**

```sql
CREATE TABLE casos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_caso TEXT NOT NULL UNIQUE,
  nombre_completo TEXT NOT NULL,
  ci TEXT NOT NULL,
  direccion TEXT NOT NULL,
  tipo_acusacion TEXT NOT NULL,
  estado TEXT DEFAULT 'pendiente' CHECK(estado IN ('pendiente', 'notificado', 'no_encontrado')),
  asignado_a INTEGER,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  archivo_pdf TEXT,
  FOREIGN KEY (asignado_a) REFERENCES usuarios(id)
);
```

**Relaciones:**
- `asignado_a` → FK a `usuarios.id`

**Estados posibles:**
- `pendiente` - Caso creado, sin notificar
- `notificado` - Persona notificada exitosamente
- `no_encontrado` - Persona no localizada

**Validaciones:**
- `numero_caso` único (ej: "2026-11")
- Estado limitado a 3 valores (CHECK)

---

#### **Tabla: notificaciones**

```sql
CREATE TABLE notificaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caso_id INTEGER NOT NULL,
  celular TEXT,
  email TEXT,
  hora TEXT NOT NULL,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  registrado_por INTEGER NOT NULL,
  FOREIGN KEY (caso_id) REFERENCES casos(id) ON DELETE CASCADE,
  FOREIGN KEY (registrado_por) REFERENCES usuarios(id)
);
```

**Relaciones:**
- `caso_id` → FK a `casos.id` (ON DELETE CASCADE)
- `registrado_por` → FK a `usuarios.id`

**Campos opcionales:**
- `celular` - Para WhatsApp/SMS
- `email` - Para correo electrónico

**ON DELETE CASCADE:**
- Si se elimina un caso, se eliminan sus notificaciones automáticamente

---

#### **Tabla: mensajes_estado** (Sistema de Tracking)

```sql
CREATE TABLE mensajes_estado (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  notificacion_id INTEGER NOT NULL,
  tipo TEXT NOT NULL CHECK(tipo IN ('whatsapp', 'sms', 'email')),
  mensaje_id TEXT,
  estado TEXT NOT NULL CHECK(estado IN ('enviado', 'entregado', 'leido', 'error', 'sin_confirmar')),
  error TEXT,
  fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (notificacion_id) REFERENCES notificaciones(id) ON DELETE CASCADE
);
```

**Relaciones:**
- `notificacion_id` → FK a `notificaciones.id` (ON DELETE CASCADE)

**Tipos de mensaje:**
- `whatsapp` - Green API
- `sms` - Vonage
- `email` - Gmail

**Estados del ciclo de vida:**
```
enviado → entregado → leido
   ↓         ↓          ↓
 error    error      error
   ↓
sin_confirmar (solo WhatsApp/Email en plan free)
```

**Campos:**
- `mensaje_id` - ID del mensaje de la API externa
- `estado` - Estado actual del mensaje
- `error` - Mensaje de error si falla
- `fecha_envio` - Timestamp de envío
- `fecha_actualizacion` - Última actualización de estado

**Ejemplo de registros:**

| id | notificacion_id | tipo | mensaje_id | estado | error | fecha_envio |
|----|----------------|------|------------|--------|-------|-------------|
| 1  | 5 | whatsapp | wam_abc123 | sin_confirmar | NULL | 2025-12-05 10:30:00 |
| 2  | 5 | sms | sm_xyz456 | enviado | NULL | 2025-12-05 10:30:01 |
| 3  | 5 | email | em_789def | enviado | NULL | 2025-12-05 10:30:02 |

---

### **Diagrama de Relaciones (ERD)**

```
usuarios (id) ←──────┐
    ↑                │ asignado_a
    │                │
    │             casos (id) ←──────┐
    │                ↑              │ caso_id
    │                │              │
    │                │    notificaciones (id) ←──┐
    │                │              ↑            │ notificacion_id
    │                │              │            │
    │                │              │   mensajes_estado
    │                │              │   (tracking multi-canal)
    │                └──────────────┘
    │ registrado_por
    └────────────────────────────────┘
```

**Cardinalidad:**
- 1 usuario → N casos asignados
- 1 caso → N notificaciones (intentos múltiples)
- 1 notificación → N mensajes_estado (1 por cada canal)

---

### **Herramientas para Visualizar la DB**

1. **DB Browser for SQLite** (Recomendado)
   - Descarga: https://sqlitebrowser.org/
   - Permite ver/editar tablas visualmente
   - Ejecutar queries SQL

2. **VSCode Extension: SQLite**
   - Instalar desde marketplace
   - Ver BD directamente en VSCode

3. **Línea de comandos:**
   ```bash
   sqlite3 bd_web/tribunal.db
   .tables
   .schema usuarios
   SELECT * FROM casos;
   ```

---

## ⚙️ Carpeta: `config/`
**Propósito:** Variables de entorno y configuración sensible

### `.env`
**Qué contiene:** Credenciales de Green API y Gmail

```env
# WhatsApp
GREEN_API_INSTANCE_ID=7105391303
GREEN_API_TOKEN=871cfd801c9a4e25a0132d23ad8b4086f91febd3af2c403d9a

# Email ✨ NUEVO
EMAIL_USER=tu_email@gmail.com
EMAIL_PASSWORD=tu_contraseña_de_aplicacion
```

**⚠️ IMPORTANTE:** 
- NO compartir este archivo
- NO subir a GitHub
- Agregar a `.gitignore`
- Ver `CONFIGURACION_EMAIL.md` para configurar Gmail

---

## 🔧 Carpeta: `scripts_utilidad/`
**Propósito:** Scripts que se ejecutan una sola vez para migración de base de datos

### `actualizarBaseDatos.js`
**Qué hace:** Agrega columnas nuevas a la tabla notificaciones (ubicacion, foto, celular1, celular2)

**Cuándo usarlo:** 
- Solo si necesitas modificar la estructura de la base de datos
- Ya se ejecutó una vez

**Cómo ejecutar:** `node scripts_utilidad/actualizarBaseDatos.js`

### `agregarEmail.js` ✨ NUEVO
**Qué hace:** Agrega columna 'email' a la tabla notificaciones

**Cuándo usarlo:**
- Se ejecutó automáticamente durante la implementación
- Solo ejecutar de nuevo si se borra la columna email

**Cómo ejecutar:** `node scripts_utilidad/agregarEmail.js`

---

## 📦 Carpeta: `web_js/`
**Propósito:** Referencias de código JavaScript con prefijos numéricos

**Contenido:** Copias de archivos JS importantes con nombres ordenados para fácil referencia

---

## 📄 Archivos en la Raíz

### `package.json`
**Qué hace:** Define el proyecto y sus dependencias

**Comandos importantes:**
- `npm start` - Inicia el servidor
- `npm install` - Instala todas las dependencias

**Dependencias principales:**
- express - Framework web
- ejs - Motor de plantillas
- sqlite3 - Base de datos
- bcrypt - Encriptación de contraseñas
- multer - Subida de archivos
- dotenv - Variables de entorno
- nodemailer ✨ - Envío de emails (NUEVO)

### `package-lock.json`
**Qué hace:** Fija las versiones exactas de las dependencias

**NO modificar manualmente**

### `README.md`
**Qué contiene:** Documentación general del proyecto

---

## 🚀 Flujo de Ejecución

### 1. Inicio del Servidor
```
npm start
  ↓
Ejecuta: src/0_server.js
  ↓
Carga: config/.env (credenciales)
  ↓
Conecta: bd_web/1_tribunal.db
  ↓
Escucha: http://localhost:3000
```

### 2. Login de Usuario
```
Usuario va a /login
  ↓
Ingresa correo y contraseña
  ↓
0_server.js llama a 1_db.js → buscarUsuarioPorCorreo()
  ↓
Si es correcto: Crea sesión en bd_web/0_sessions.db
  ↓
Redirige a /dashboard
```

### 3. Registro de Notificación - Sistema Triple Canal

```
┌─────────────────────────────────────────────────────────────┐
│  PASO 1: NOTIFICADOR COMPLETA FORMULARIO                    │
│  ├─ Selecciona caso asignado                                │
│  ├─ Ingresa celular (8 dígitos)                             │
│  ├─ Ingresa email (opcional)                                │
│  └─ Hora auto-rellenada                                     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 2: VALIDACIÓN FRONTEND (JavaScript)                   │
│  ├─ Validar formato celular (regex: /^[67]\d{7}$/)         │
│  ├─ Validar formato email (regex estándar)                  │
│  └─ Si inválido → mostrar error, no enviar                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 3: ENVÍO AL SERVIDOR                                  │
│  POST /notificaciones/crear                                 │
│  Body: { casoId, celular, email, hora }                     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 4: 0_server.js - ORQUESTADOR CENTRAL                  │
│  ├─ Recibe datos del formulario                             │
│  ├─ Obtiene datos del caso desde 1_db.js                    │
│  └─ Crea registro en tabla 'notificaciones'                 │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 5: ENVÍO PARALELO POR 3 CANALES                       │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │  WhatsApp    │  │     SMS      │  │      Email       │ │
│  │              │  │              │  │                  │ │
│  │ 2_whatsapp   │  │   4_sms.js   │  │   3_gmail.js     │ │
│  │    .js       │  │              │  │                  │ │
│  │      ↓       │  │      ↓       │  │       ↓          │ │
│  │  Green API   │  │  Vonage API  │  │  Gmail SMTP      │ │
│  │  +591XXX...  │  │  +591XXX...  │  │  xxx@gmail.com   │ │
│  │              │  │              │  │                  │ │
│  │ Retorna:     │  │ Retorna:     │  │ Retorna:         │ │
│  │ messageId    │  │ messageId    │  │ messageId        │ │
│  │ status       │  │ status       │  │ status           │ │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘ │
│         │                 │                   │            │
└─────────┼─────────────────┼───────────────────┼────────────┘
          │                 │                   │
          ▼                 ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 6: REGISTRO DE ESTADOS                                │
│  1_db.js → crearMensajeEstado()                             │
│                                                              │
│  INSERT INTO mensajes_estado:                               │
│  ┌────────────────────────────────────────────────────┐    │
│  │ notif_id │ tipo      │ msg_id   │ estado          │    │
│  ├──────────┼───────────┼──────────┼─────────────────┤    │
│  │    5     │ whatsapp  │ wam_123  │ sin_confirmar   │    │
│  │    5     │ sms       │ sm_456   │ enviado         │    │
│  │    5     │ email     │ em_789   │ enviado         │    │
│  └────────────────────────────────────────────────────┘    │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 7: RESPUESTA AL FRONTEND                              │
│  res.json({                                                 │
│    success: true,                                           │
│    resultados: {                                            │
│      whatsapp: { enviado: true, messageId: 'wam_123' },    │
│      sms: { enviado: true, messageId: 'sm_456' },          │
│      email: { enviado: true, messageId: 'em_789' }         │
│    }                                                        │
│  })                                                         │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 8: ACTUALIZACIÓN DEL DASHBOARD                        │
│  ├─ Página recarga automáticamente                          │
│  ├─ Muestra alertas de resultado:                           │
│  │   ✅ WhatsApp enviado correctamente                      │
│  │   ✅ SMS enviado correctamente                           │
│  │   ✅ Email enviado correctamente                         │
│  │                                                          │
│  └─ Aparece en tabla con estados:                           │
│      🔴 WhatsApp: Sin confirmar [✓] [✓✓]                   │
│      🟢 SMS: Enviado                                        │
│      🟢 Email: Enviado [✓✓]                                 │
└─────────────────────────────────────────────────────────────┘
```

---

### 4. Confirmación Manual de Lectura (WhatsApp/Email)

```
┌─────────────────────────────────────────────────────────────┐
│  ESCENARIO: Notificador confirma telefónicamente que       │
│  el notificado recibió y leyó el mensaje                   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  1. Notificador ve estado: 🔴 Sin confirmar [✓] [✓✓]       │
│  2. Click en botón [✓✓] (Leído)                            │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  3. JavaScript muestra confirmación:                        │
│     "¿Confirmas que el mensaje fue LEÍDO?"                  │
│     [Aceptar] [Cancelar]                                    │
└───────────────────────┬─────────────────────────────────────┘
                        │ Aceptar
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  4. POST /whatsapp/marcar-estado-manual                     │
│     Body: { notificacionId: 5, estado: 'leido' }           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  5. 0_server.js → 1_db.js                                   │
│     actualizarEstadoMensajePorNotificacion()                │
│                                                              │
│     UPDATE mensajes_estado                                  │
│     SET estado = 'leido',                                   │
│         error = 'Confirmado manualmente - Leído',           │
│         fecha_actualizacion = CURRENT_TIMESTAMP             │
│     WHERE notificacion_id = 5 AND tipo = 'whatsapp'        │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  6. Dashboard actualiza automáticamente:                    │
│     🔵 WhatsApp: Leído ✓✓                                   │
│     (Sin botones - estado final)                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔍 Cómo Encontrar Cosas

### ¿Dónde está el formulario de login?
`views/0_login.ejs` - línea ~30

### ¿Dónde se valida la contraseña?
`src/0_server.js` - línea ~100 - función bcrypt.compare()

### ¿Dónde se crea un caso nuevo?
`src/0_server.js` - línea ~185 - POST /casos/crear

### ¿Dónde se envía WhatsApp?
`src/2_whatsapp.js` - línea ~60 - función enviarNotificacionWhatsApp()

### ¿Dónde se guarda la foto?
`public/uploads/` - configurado en `src/0_server.js` línea ~18

### ¿Cómo cambiar el mensaje de WhatsApp?
`src/2_whatsapp.js` - línea ~37 - variable `mensaje`

### ¿Cómo agregar un nuevo campo a casos?
1. Modificar `src/1_db.js` - tabla casos
2. Crear script en `scripts_utilidad/` para ALTER TABLE
3. Modificar `views/1_dashboard.ejs` - agregar campo al formulario

---

## 📝 Notas Importantes

1. **Siempre ejecutar `npm start` desde la raíz del proyecto**
2. **No borrar `node_modules/` - son las dependencias instaladas por npm**
3. **Hacer backup de `bd_web/` antes de modificar la estructura**
4. **El puerto 3000 debe estar libre antes de iniciar**
5. **Las sesiones expiran después de 8 horas de inactividad**
6. **Los archivos en `public/` son accesibles directamente desde el navegador**
7. **Las fotos en `public/uploads/` ocupan espacio - limpiar periódicamente**
8. **Node.js ejecuta el código, SQLite guarda los datos - son complementarios**
9. **Cada carpeta tiene su propio README.md con documentación técnica detallada**

---

## 🆘 Solución de Problemas Comunes

### **Error: "EADDRINUSE: address already in use :::3000"**

**Causa:** Otro proceso Node.js está usando el puerto 3000

**Solución:**
```powershell
# Matar todos los procesos Node.js
taskkill /F /IM node.exe

# Reiniciar servidor
npm start
```

**Alternativa - Cambiar puerto:**
```javascript
// En src/0_server.js línea ~950
const PORT = process.env.PORT || 3001;  // Cambiar a 3001
```

---

### **Error: "SQLITE_CANTOPEN: unable to open database file"**

**Causa:** Base de datos no encontrada o permisos incorrectos

**Solución:**
1. Verificar que existe `bd_web/tribunal.db`
2. Verificar rutas en `src/1_db.js`:
   ```javascript
   const dbPath = path.join(__dirname, '..', 'bd_web', 'tribunal.db');
   ```
3. Verificar permisos de escritura en carpeta `bd_web/`

---

### **No llegan mensajes de WhatsApp**

**Causa:** Credenciales incorrectas, API sin autorizar, número inválido

**Diagnóstico paso a paso:**

1. **Verificar credenciales en `config/.env`:**
   ```env
   GREEN_API_INSTANCE_ID=7105391303
   GREEN_API_TOKEN=871cfd801c9a4e25a0132d23ad8b4086f91febd3af2c403d9a
   ```

2. **Verificar autorización de WhatsApp:**
   - Ir a https://green-api.com/
   - Login con tu cuenta
   - Verificar estado: "Authorized" (verde)
   - Si no: Escanear QR nuevamente

3. **Verificar saldo/plan:**
   - Green API → Dashboard → Balance
   - Plan gratuito tiene límites diarios

4. **Verificar formato de número:**
   ```
   ✅ Correcto: 75123456 (8 dígitos, inicia con 6 o 7)
   ❌ Incorrecto: 59175123456 (con código país)
   ❌ Incorrecto: 7512-3456 (con guiones)
   ```

5. **Revisar logs del servidor:**
   ```
   Console muestra:
   ✅ "WhatsApp enviado correctamente a +59175123456"
   ❌ "Error al enviar WhatsApp: [detalle del error]"
   ```

---

### **No llegan mensajes SMS**

**Causa:** Credenciales incorrectas de Vonage, sin créditos

**Solución:**

1. **Verificar credenciales:**
   ```env
   VONAGE_API_KEY=fd6d9edd
   VONAGE_API_SECRET=X3btjTofmx8pZ9cZ
   ```

2. **Verificar créditos:**
   - Login en https://dashboard.nexmo.com/
   - Ver balance en dashboard
   - Plan gratuito: €2 iniciales

3. **Verificar logs:**
   ```
   Console muestra:
   ✅ "SMS enviado correctamente a 59175123456"
   ❌ "Error al enviar SMS: [detalle]"
   ```

---

### **No llegan correos electrónicos**

**Causa:** Contraseña incorrecta, no es App Password, Gmail bloqueando

**Diagnóstico paso a paso:**

1. **Verificar que usas App Password (NO contraseña normal):**
   ```env
   GMAIL_USER=fabianbits7422@gmail.com
   GMAIL_APP_PASSWORD=btrscwarhmfqafgu  ← 16 caracteres sin espacios
   ```

2. **Verificar verificación en 2 pasos:**
   - Ir a https://myaccount.google.com/security
   - "Verificación en 2 pasos" debe estar ACTIVADA

3. **Generar nueva App Password:**
   - Ir a https://myaccount.google.com/apppasswords
   - Crear nueva contraseña para "Correo"
   - Copiar los 16 caracteres (sin espacios)
   - Actualizar `config/.env`
   - Reiniciar servidor

4. **Verificar formato de email:**
   ```
   ✅ Correcto: usuario@gmail.com
   ✅ Correcto: nombre.apellido@empresa.com
   ❌ Incorrecto: usuariogmail.com (sin @)
   ❌ Incorrecto: @gmail.com (sin usuario)
   ```

5. **Ver logs detallados:**
   ```
   Console muestra:
   ✅ "Email enviado correctamente a usuario@gmail.com"
   ❌ "Error SMTP: Invalid login"  → App Password incorrecta
   ❌ "Error SMTP: Recipient not found" → Email no existe
   ```

6. **Documentación completa:**
   - Ver `config/08_CONFIGURACION_EMAIL.md`

---

### **Error de login - "Correo o contraseña incorrectos"**

**Causa:** Usuario no existe, contraseña incorrecta, base de datos vacía

**Solución:**

1. **Verificar que el usuario existe:**
   ```bash
   # Abrir DB Browser for SQLite
   # Abrir bd_web/tribunal.db
   # Tabla: usuarios
   # Verificar que existe el correo
   ```

2. **Ver usuarios existentes:**
   ```sql
   SELECT correo, nombre, rol FROM usuarios;
   ```

3. **Contraseña olvidada - Resetear:**
   - Crear script temporal para actualizar password
   - O usar DB Browser para editar directamente (requiere hashear con bcrypt)

---

### **Dashboard no muestra casos del notificador**

**Causa:** Casos no asignados a ese notificador

**Solución:**

1. **Verificar asignación:**
   - Login como administrador
   - Dashboard Administrador → Tabla de Casos
   - Columna "Asignado a" debe mostrar el nombre del notificador

2. **Reasignar caso:**
   - Click en "Editar" (✏️)
   - Cambiar "Asignar a" al notificador correcto
   - Guardar cambios

---

### **Estados de mensajes no se actualizan automáticamente**

**Causa:** APIs gratuitas no soportan tracking automático

**Explicación:**

- **WhatsApp (Green API):** Plan gratuito NO soporta verificación de estado de lectura
- **SMS (Vonage):** Plan gratuito NO confirma entrega en dispositivo
- **Email (Gmail):** Confirmaciones de lectura ignoradas por la mayoría de clientes

**Solución implementada:**
- Botones de confirmación manual [✓] [✓✓]
- Usuario marca manualmente tras confirmar por teléfono u otro medio
- No es verificable automáticamente, pero sirve para registro interno

---

### **Archivos PDF no se suben**

**Causa:** Multer mal configurado, permisos incorrectos, tamaño excedido

**Solución:**

1. **Verificar carpeta uploads existe:**
   ```bash
   # Debe existir: public/uploads/
   ```

2. **Verificar permisos de escritura**

3. **Verificar tamaño de archivo:**
   - Límite actual: 5MB
   - Cambiar en `src/0_server.js` si necesario:
     ```javascript
     const upload = multer({
       storage: storage,
       limits: { fileSize: 10 * 1024 * 1024 }  // 10MB
     });
     ```

4. **Verificar tipo de archivo:**
   - Solo PDF permitidos
   - Cambiar filtro si necesario

---

## 📚 Documentación del Proyecto

### **Documentación por Carpeta (Archivos README numerados)**

**Raíz del proyecto:**
- **`00_GUIA_ESTRUCTURA.md`** - Esta guía (visión general del proyecto)
- **`README.md`** - Documentación técnica completa con todas las versiones

**config/** - Configuración:
- **`01_README_Configuracion.md`** - Variables de entorno, credenciales APIs
- **`08_CONFIGURACION_EMAIL.md`** - Guía paso a paso para configurar Gmail
- **`09_CONFIGURAR_ABSTRACT_API.md`** - Configuración de Abstract API

**bd_web/** - Base de datos:
- **`02_README_BaseDeDatos.md`** - Esquema completo, relaciones, queries SQL

**src/** - Código fuente:
- **`03_README_CodigoFuente.md`** - Documentación de módulos backend
- **`08_GUIA_VONAGE_SMS.md`** - Guía de Vonage para SMS
- **`09_GUIA_TWILIO_SMS.md`** - Guía de Twilio (alternativa SMS)
- **`10_RESUMEN_SMS.md`** - Resumen de implementación SMS
- **`11_PRUEBAS_SMS.md`** - Casos de prueba del sistema SMS
- **`13_VALIDACION_EMAIL.md`** - Validación de correos electrónicos
- **`14_RESUMEN_NOTIFICACIONES_DUAL.md`** - Sistema triple canal completo

**views/** - Frontend:
- **`04_README_Vistas.md`** - Plantillas EJS y componentes

**public/** - Archivos estáticos:
- **`05_README_ArchivosEstaticos.md`** - CSS, imágenes, assets

**scripts_utilidad/** - Scripts:
- **`06_README_ScriptsUtilidad.md`** - Scripts de mantenimiento

**web_js/** - JavaScript frontend:
- **`07_README_JavaScript.md`** - Código JavaScript del cliente

---

### **Orden de Lectura Recomendado para el Docente**

1. **`00_GUIA_ESTRUCTURA.md`** (Este archivo) - Visión general
2. **`README.md`** - Documentación técnica completa
3. **`config/01_README_Configuracion.md`** - Configuración del sistema
4. **`bd_web/02_README_BaseDeDatos.md`** - Estructura de datos
5. **`src/03_README_CodigoFuente.md`** - Código backend
6. **`views/04_README_Vistas.md`** - Interfaz de usuario

---

### **Enlaces Externos y Recursos**

**APIs de Notificación:**
- **Green API (WhatsApp):** https://green-api.com/
- **Vonage (SMS):** https://dashboard.nexmo.com/
- **Gmail SMTP:** https://myaccount.google.com/apppasswords

**Herramientas de Desarrollo:**
- **Node.js:** https://nodejs.org/
- **DB Browser for SQLite:** https://sqlitebrowser.org/
- **VSCode:** https://code.visualstudio.com/

**Documentación Técnica:**
- **Express.js:** https://expressjs.com/
- **EJS Templates:** https://ejs.co/
- **Nodemailer:** https://nodemailer.com/
- **SQLite:** https://www.sqlite.org/docs.html

**Tutoriales y Guías:**
- **Crear App Password Gmail:** https://support.google.com/accounts/answer/185833
- **Green API Docs:** https://green-api.com/docs/
- **Vonage SMS Docs:** https://developer.vonage.com/messaging/sms/overview

---

## 🤔 Preguntas Frecuentes

### ¿Qué diferencia hay entre Node.js y SQLite?
- **Node.js:** Motor que ejecuta tu aplicación (como el motor de un carro)
- **SQLite:** Almacén donde se guardan los datos (como el baúl del carro)
- **Relación:** Node.js usa SQLite para guardar y recuperar información

### ¿Por qué usar SQLite y no MySQL?
- No necesita servidor separado
- Todo en un archivo `.db` fácil de respaldar
- Suficiente para aplicaciones pequeñas/medianas
- Más simple de configurar y mantener

### ¿Puedo cambiar a otra base de datos?
Sí, podrías cambiar a MySQL, PostgreSQL o MongoDB modificando:
1. `src/1_db.js` - Cambiar conexión y queries
2. `package.json` - Instalar nuevo driver
3. Las queries SQL pueden variar según la base de datos

### ¿Qué hace exactamente npm start?
1. Lee `package.json` → encuentra `"start": "node src/0_server.js"`
2. Node.js ejecuta `src/0_server.js`
3. El servidor carga `src/1_db.js` (conexión SQLite)
4. El servidor carga `config/.env` (credenciales)
5. Express inicia servidor web en puerto 3000

### ¿Cómo funcionan las sesiones?
1. Usuario hace login → Express crea sesión
2. Sesión se guarda en `bd_web/0_sessions.db` (SQLite)
3. Navegador recibe cookie con ID de sesión
4. Cada petición envía la cookie → servidor verifica sesión
5. Sesión expira en 8 horas o al hacer logout

---

## 🎯 Resumen Ejecutivo para el Docente

### **¿Qué es este Proyecto?**

Sistema web completo de gestión de notificaciones judiciales con **triple canal de comunicación** (WhatsApp + SMS + Email). Diseñado para tribunales que necesitan enviar citaciones y documentos legales a usuarios finales con máxima garantía de entrega.

### **Características Principales:**

✅ **Autenticación segura** - Login con bcrypt, sesiones persistentes  
✅ **Dos dashboards separados** - Panel de administración y panel de notificación  
✅ **Triple canal de notificación** - WhatsApp, SMS y Email simultáneos  
✅ **Confirmación manual de lectura** - Sistema de doble check [✓] [✓✓]  
✅ **Gestión de PDFs** - Carga, almacenamiento y envío de documentos  
✅ **Tracking completo** - Seguimiento de mensajes con estados en tiempo real  
✅ **Base de datos relacional** - SQLite con 4 tablas principales  

### **Tecnologías Implementadas:**

**Backend:** Node.js v20.17.0 + Express v4.18.2  
**Base de datos:** SQLite3 v5.1.6 (tribunal.db + sessions.db)  
**Vistas:** EJS v3.1.9 (templating server-side)  
**APIs externas:** Green API (WhatsApp) + Vonage (SMS) + Gmail SMTP (Email)  
**Seguridad:** bcrypt + express-session con almacenamiento SQLite  

### **Alcance Funcional:**

**Para Administradores:**
- CRUD completo de usuarios y casos
- Asignación de casos a notificadores
- Visualización de estadísticas

**Para Notificadores:**
- Envío de notificaciones por triple canal
- Carga y gestión de PDFs
- Confirmación manual de lectura
- Seguimiento de entregas

### **Estado del Proyecto:**

✅ **Producción** - Sistema funcional y probado  
✅ **Documentación completa** - 14+ archivos README organizados  
✅ **APIs configuradas** - WhatsApp + SMS + Email activos  
✅ **Base de datos migrada** - Sistema de mensajes_estado implementado  

---

## 📖 Cómo Navegar esta Documentación

**Si eres el docente evaluador:**

1. Lee esta guía (`00_GUIA_ESTRUCTURA.md`) para entender la arquitectura general
2. Revisa `README.md` para ver el historial de cambios y versiones
3. Consulta `config/01_README_Configuracion.md` para entender las credenciales
4. Explora `src/03_README_CodigoFuente.md` para ver la documentación técnica del backend

**Si eres un desarrollador:**

1. Empieza por `config/01_README_Configuracion.md` para configurar el entorno
2. Lee `bd_web/02_README_BaseDeDatos.md` para entender la estructura de datos
3. Revisa `src/03_README_CodigoFuente.md` para conocer los módulos backend
4. Consulta los archivos 08-14 en `src/` para guías específicas de APIs

**Si necesitas resolver un problema:**

1. Ve a la sección **"🛠️ Solución de Problemas Comunes"** en esta guía
2. Consulta los logs del servidor en la terminal
3. Verifica las credenciales en `config/.env`
4. Revisa la base de datos con DB Browser for SQLite

---

**¡Sistema de notificaciones triple canal listo para producción! 🚀📱📧✉️**
