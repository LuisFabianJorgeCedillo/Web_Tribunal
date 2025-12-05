# 📂 Guía de la Carpeta `config/`

## Propósito
Almacena archivos de configuración sensible del sistema, especialmente variables de entorno.

---

## Archivos en esta carpeta

### `.env` - Variables de Entorno

**Qué contiene:** Credenciales y configuraciones sensibles que no deben estar en el código

**Formato:**
```env
# Comentario
VARIABLE_NOMBRE=valor
OTRA_VARIABLE=otro_valor
```

**Contenido actual:**
```env
# Credenciales de Green API para WhatsApp
GREEN_API_INSTANCE_ID=7105391303
GREEN_API_TOKEN=871cfd801c9a4e25a0132d23ad8b4086f91febd3af2c403d9a

# Credenciales de Vonage para SMS
VONAGE_API_KEY=fd6d9edd
VONAGE_API_SECRET=X3btjTofmx8pZ9cZ

# Credenciales de Gmail para Email
GMAIL_USER=fabianbits7422@gmail.com
GMAIL_APP_PASSWORD=btrscwarhmfqafgu
```

---

## Variables definidas

### 1. WhatsApp (Green API)

#### `GREEN_API_INSTANCE_ID`
**Propósito:** ID de instancia de Green API para WhatsApp Business

**Valor actual:** `7105391303`

**Dónde se usa:**
- `src/2_whatsapp.js` - Para enviar mensajes de WhatsApp

**Cómo obtenerlo:**
1. Crear cuenta en https://green-api.com
2. Crear nueva instancia
3. Copiar Instance ID del panel

#### `GREEN_API_TOKEN`
**Propósito:** Token de autenticación de Green API

**Valor actual:** `871cfd801c9a4e25a0132d23ad8b4086f91febd3af2c403d9a`

**Dónde se usa:**
- `src/2_whatsapp.js` - Para autenticar las peticiones a la API

**Cómo obtenerlo:**
1. En tu instancia de Green API
2. Ir a Settings → API Token
3. Copiar token completo

---

### 2. SMS (Vonage/Nexmo)

#### `VONAGE_API_KEY`
**Propósito:** Clave de API de Vonage para envío de SMS

**Valor actual:** `fd6d9edd`

**Dónde se usa:**
- `src/4_sms.js` - Para inicializar cliente Vonage

**Cómo obtenerlo:**
1. Crear cuenta en https://dashboard.nexmo.com/sign-up
2. Ir a Dashboard → API Settings
3. Copiar API Key

#### `VONAGE_API_SECRET`
**Propósito:** Secret de autenticación de Vonage

**Valor actual:** `X3btjTofmx8pZ9cZ`

**Dónde se usa:**
- `src/4_sms.js` - Para autenticar con Vonage SDK

**Cómo obtenerlo:**
1. En Dashboard de Vonage
2. Ir a API Settings
3. Copiar API Secret (al lado del API Key)

---

### 3. Email (Gmail SMTP)

#### `GMAIL_USER`
**Propósito:** Cuenta de Gmail para envío de correos electrónicos

**Valor actual:** `fabianbits7422@gmail.com`

**Dónde se usa:**
- `src/3_gmail.js` - Como remitente de emails

**Requisitos:**
- Debe ser una cuenta de Gmail válida
- Debe tener verificación en 2 pasos activada
- Debe generar contraseña de aplicación

#### `GMAIL_APP_PASSWORD`
**Propósito:** Contraseña de aplicación de Gmail (no la contraseña normal)

**Valor actual:** `btrscwarhmfqafgu`

**Dónde se usa:**
- `src/3_gmail.js` - Para autenticación SMTP

**Cómo obtenerlo:**
1. Ir a tu cuenta de Google: https://myaccount.google.com/
2. Activar "Verificación en 2 pasos" (si no está activa)
3. Ir a: https://myaccount.google.com/apppasswords
4. Seleccionar "Correo" y "Otro (nombre personalizado)"
5. Escribir nombre: "Tribunal Web App"
6. Click "Generar"
7. Copiar la contraseña de 16 caracteres (sin espacios)

**⚠️ IMPORTANTE:**
- NO usar tu contraseña normal de Gmail
- Debe ser una "Contraseña de aplicación" generada específicamente
- La contraseña es de 16 caracteres sin espacios

---

## Cómo se cargan las variables

### En `src/0_server.js`:
```javascript
require('dotenv').config({ path: './config/.env' });
```

### En `src/2_whatsapp.js`:
```javascript
require('dotenv').config({ path: './config/.env' });
const GREEN_API_INSTANCE_ID = process.env.GREEN_API_INSTANCE_ID;
const GREEN_API_TOKEN = process.env.GREEN_API_TOKEN;
```

### En `src/4_sms.js`:
```javascript
require('dotenv').config({ path: './config/.env' });
const vonage = new Vonage({
  apiKey: process.env.VONAGE_API_KEY,
  apiSecret: process.env.VONAGE_API_SECRET
});
```

### En `src/3_gmail.js`:
```javascript
require('dotenv').config({ path: './config/.env' });
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_APP_PASSWORD
  }
});
```

### Acceso en el código:
```javascript
// Acceder a cualquier variable
const valor = process.env.NOMBRE_VARIABLE;

// Ejemplos WhatsApp
const instanceId = process.env.GREEN_API_INSTANCE_ID;
const token = process.env.GREEN_API_TOKEN;

// Ejemplos SMS
const vonageKey = process.env.VONAGE_API_KEY;
const vonageSecret = process.env.VONAGE_API_SECRET;

// Ejemplos Email
const gmailUser = process.env.GMAIL_USER;
const gmailPass = process.env.GMAIL_APP_PASSWORD;
```

---

## Agregar nuevas variables

### Paso 1: Editar `.env`
```env
# Green API (WhatsApp)
GREEN_API_INSTANCE_ID=7105391303
GREEN_API_TOKEN=871cfd801c9a4e25a0132d23ad8b4086f91febd3af2c403d9a

# Vonage (SMS)
VONAGE_API_KEY=fd6d9edd
VONAGE_API_SECRET=X3btjTofmx8pZ9cZ

# Gmail (Email)
GMAIL_USER=fabianbits7422@gmail.com
GMAIL_APP_PASSWORD=btrscwarhmfqafgu

# Nueva variable (ejemplo)
MI_NUEVA_VARIABLE=mi_valor
OTRA_CONFIGURACION=123
```

### Paso 2: Usar en el código
```javascript
// En cualquier archivo .js
const miVariable = process.env.MI_NUEVA_VARIABLE;
console.log(miVariable); // "mi_valor"
```

### Paso 3: Reiniciar servidor
```bash
# Las variables se cargan al iniciar
taskkill /F /IM node.exe
npm start
```

---

## Variables comunes en proyectos Node.js

### Base de datos
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=usuario
DB_PASSWORD=contraseña
DB_NAME=nombre_base
```

### Servidor
```env
PORT=3000
NODE_ENV=development  # o production
HOST=localhost
```

### Autenticación
```env
JWT_SECRET=clave_secreta_larga
SESSION_SECRET=otra_clave_secreta
```

### APIs externas
```env
API_KEY=tu_api_key
API_SECRET=tu_api_secret
WEBHOOK_URL=https://...
```

### Email
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu_email@gmail.com
SMTP_PASSWORD=tu_contraseña
```

---

## Seguridad

### ⚠️ NUNCA hacer:
```bash
# ❌ Subir .env a GitHub
git add config/.env
git commit -m "agregando configuración"
git push

# ❌ Compartir .env en chats/emails
# ❌ Hardcodear credenciales en el código
const API_KEY = "mi_clave_secreta_123";  // MAL
```

### ✅ SIEMPRE hacer:
```bash
# ✅ Agregar .env al .gitignore
echo "config/.env" >> .gitignore

# ✅ Crear .env.example (sin valores reales)
# ✅ Usar variables de entorno
const API_KEY = process.env.API_KEY;  // BIEN
```

---

## `.gitignore` - Excluir archivos sensibles

Crear archivo `.gitignore` en la raíz:

```gitignore
# Variables de entorno
config/.env
.env

# Bases de datos
bd_web/*.db
bd_web/*.db-shm
bd_web/*.db-wal

# Node modules
node_modules/

# Logs
logs/
*.log

# Uploads
public/uploads/*
!public/uploads/.gitkeep

# Sistema operativo
.DS_Store
Thumbs.db

# Editor
.vscode/
.idea/
```

---

## `.env.example` - Plantilla para otros desarrolladores

Crear `config/.env.example`:

```env
# Green API Configuration
GREEN_API_INSTANCE_ID=tu_instance_id_aqui
GREEN_API_TOKEN=tu_token_aqui

# Server Configuration
PORT=3000
NODE_ENV=development

# n8n Webhook
N8N_WEBHOOK_URL=https://tu-n8n.app.n8n.cloud/webhook/...
```

**Propósito:**
- Mostrar qué variables se necesitan
- NO incluir valores reales
- Subir al repositorio como guía

**Uso por otro desarrollador:**
```bash
# 1. Clonar proyecto
git clone ...

# 2. Copiar plantilla
copy config\.env.example config\.env

# 3. Editar config\.env con sus propios valores
```

---

## Verificar variables cargadas

### Método 1: Logs en el código
```javascript
// src/0_server.js
console.log('🔑 Variables cargadas:');
console.log('  WhatsApp Instance ID:', process.env.GREEN_API_INSTANCE_ID);
console.log('  WhatsApp Token:', process.env.GREEN_API_TOKEN ? '✓ Configurado' : '✗ Falta');
console.log('  Vonage API Key:', process.env.VONAGE_API_KEY ? '✓ Configurado' : '✗ Falta');
console.log('  Vonage Secret:', process.env.VONAGE_API_SECRET ? '✓ Configurado' : '✗ Falta');
console.log('  Gmail User:', process.env.GMAIL_USER ? '✓ Configurado' : '✗ Falta');
console.log('  Gmail Password:', process.env.GMAIL_APP_PASSWORD ? '✓ Configurado' : '✗ Falta');
```

### Método 2: Terminal
```bash
# PowerShell (ver todas las variables)
$env:GREEN_API_INSTANCE_ID
$env:GREEN_API_TOKEN
$env:VONAGE_API_KEY
$env:VONAGE_API_SECRET
$env:GMAIL_USER
$env:GMAIL_APP_PASSWORD

# CMD
echo %GREEN_API_INSTANCE_ID%
echo %VONAGE_API_KEY%
echo %GMAIL_USER%
```

### Método 3: Node REPL
```bash
node
> require('dotenv').config({ path: './config/.env' })
> process.env.GREEN_API_INSTANCE_ID
'7105391303'
```

---

## Diferentes entornos

### Development (desarrollo)
```env
# config/.env.development
NODE_ENV=development
PORT=3000
GREEN_API_INSTANCE_ID=test_instance
GREEN_API_TOKEN=test_token
```

### Production (producción)
```env
# config/.env.production
NODE_ENV=production
PORT=80
GREEN_API_INSTANCE_ID=real_instance
GREEN_API_TOKEN=real_token
```

### Cargar según entorno
```javascript
// src/0_server.js
const env = process.env.NODE_ENV || 'development';
require('dotenv').config({ 
  path: `./config/.env.${env}` 
});
```

---

## Rotación de credenciales

Cuando necesitas cambiar credenciales:

### Paso 1: Generar nuevas credenciales

**Para WhatsApp (Green API):**
```
Green API → Settings → Regenerate Token
```

**Para SMS (Vonage):**
```
Dashboard Vonage → Settings → Reset Secret
```

**Para Email (Gmail):**
```
Google Account → App Passwords → Revoke → Create New
```

### Paso 2: Actualizar `.env`
```env
# Actualizar con las nuevas credenciales
GREEN_API_INSTANCE_ID=nuevo_instance_id
GREEN_API_TOKEN=nuevo_token

VONAGE_API_KEY=nuevo_key
VONAGE_API_SECRET=nuevo_secret

GMAIL_USER=email@gmail.com
GMAIL_APP_PASSWORD=nueva_password_16_chars
```

### Paso 3: Reiniciar servidor
```bash
taskkill /F /IM node.exe
npm start
```

### Paso 4: Probar funcionalidad
```bash
# Enviar notificación de prueba por cada canal:
# 1. WhatsApp
# 2. SMS
# 3. Email
# Verificar que todos llegan correctamente
```

---

## Problemas comunes

### Error: "Cannot find module 'dotenv'"
**Solución:**
```bash
npm install dotenv
```

### Variables undefined
**Causa:** `.env` no encontrado o mal cargado

**Solución:**
```javascript
// Verificar ruta
require('dotenv').config({ 
  path: './config/.env',
  debug: true  // Muestra logs de carga
});
```

### Variables no se actualizan
**Causa:** Servidor no reiniciado

**Solución:**
```bash
# Detener y reiniciar
taskkill /F /IM node.exe
npm start
```

### Espacios en valores
**Causa:** Formato incorrecto

**Mal:**
```env
API_KEY = mi_clave  # ❌ Espacios alrededor del =
```

**Bien:**
```env
API_KEY=mi_clave  # ✅ Sin espacios
```

### Comillas en valores
```env
# No necesarias (pero permitidas)
API_KEY=mi_clave        # OK
API_KEY="mi_clave"      # OK
API_KEY='mi_clave'      # OK

# Necesarias si hay espacios
API_KEY="mi clave con espacios"  # OK
```

---

## Backup de configuración

### Guardar respaldo (cifrado)
```bash
# PowerShell
$password = Read-Host -AsSecureString
Get-Content config\.env | ConvertTo-SecureString -AsPlainText -Force | ConvertFrom-SecureString -SecureKey $password | Set-Content config\.env.encrypted
```

### Restaurar respaldo
```bash
# Desde archivo cifrado
$password = Read-Host -AsSecureString
Get-Content config\.env.encrypted | ConvertTo-SecureString -SecureKey $password | ForEach-Object {[System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($_))} | Set-Content config\.env
```

**Más simple:** Guardar en gestor de contraseñas
- LastPass
- 1Password
- Bitwarden

---

## Alternativas a archivos .env

### 1. Variables de entorno del sistema
```bash
# PowerShell
$env:GREEN_API_INSTANCE_ID = "7105391303"
$env:GREEN_API_TOKEN = "871cfd..."

# Permanente
[Environment]::SetEnvironmentVariable("GREEN_API_INSTANCE_ID", "valor", "User")
```

### 2. Servicios de secretos
- AWS Secrets Manager
- Azure Key Vault
- HashiCorp Vault

### 3. Plataformas de hosting
- Heroku Config Vars
- Vercel Environment Variables
- Railway Variables

---

## Checklist de seguridad

- [ ] `.env` está en `.gitignore`
- [ ] Existe `.env.example` sin valores reales
- [ ] Credenciales no están hardcodeadas en el código
- [ ] `.env` tiene permisos restrictivos (solo lectura para el usuario)
- [ ] Hay backup de `.env` en lugar seguro
- [ ] Variables se validan al iniciar:
  ```javascript
  if (!process.env.GREEN_API_INSTANCE_ID) {
    console.error('❌ Falta GREEN_API_INSTANCE_ID');
    process.exit(1);
  }
  ```
