# 🔧 Archivos JavaScript - Sistema Tribunal

Esta carpeta contiene los archivos JavaScript del sistema, ordenados según su función y orden de ejecución en el flujo de trabajo.

---

## 📂 Archivos en Orden de Ejecución

### **0_package.json** - 📦 CONFIGURACIÓN DEL PROYECTO (PRIMERO)
**Se usa antes que todo - Define el proyecto**

**Función:**
- Define el nombre del proyecto, versión, dependencias
- Lista todas las librerías necesarias (express, sqlite3, bcrypt, etc.)
- Define comandos como `npm start`

**Contenido clave:**
```json
{
  "name": "web-tribunal",
  "scripts": {
    "start": "node server.js"  ← Comando para iniciar
  },
  "dependencies": {
    "express": "^4.18.2",      ← Framework web
    "sqlite3": "^5.1.6",        ← Base de datos
    "bcrypt": "^5.1.1",         ← Encriptación
    "ejs": "^3.1.9",            ← Plantillas HTML
    "express-session": "^1.17.3" ← Sesiones
  }
}
```

**Cuándo se usa:**
```bash
npm install    ← Lee este archivo e instala dependencias
npm start      ← Ejecuta el comando "start" definido aquí
```

---

### **1_db.js** - 🗄️ FUNCIONES DE BASE DE DATOS (SEGUNDO)
**Se carga al iniciar el servidor - Funciones reutilizables**

**Función:**
- Conecta con `bd_web/1_tribunal.db`
- Crea las tablas si no existen (usuarios, casos, notificaciones)
- Proporciona funciones para interactuar con la BD

**Estructura:**
```javascript
// CONFIGURACIÓN
const db = new sqlite3.Database('bd_web/1_tribunal.db');

// CREAR TABLAS
db.run('CREATE TABLE IF NOT EXISTS usuarios...')
db.run('CREATE TABLE IF NOT EXISTS casos...')
db.run('CREATE TABLE IF NOT EXISTS notificaciones...')

// FUNCIONES EXPORTADAS
module.exports = {
  // USUARIOS
  buscarUsuarioPorCorreo()  ← Para login
  crearUsuario()            ← Crear cuenta
  obtenerTodosUsuarios()    ← Listar usuarios
  
  // CASOS
  crearCaso()               ← Admin crea caso
  editarCaso()              ← Admin edita caso
  eliminarCaso()            ← Admin borra caso
  obtenerTodosCasos()       ← Admin ve todos
  obtenerCasosPorUsuario()  ← Notificador ve los suyos
  actualizarEstadoCaso()    ← Cambiar estado
  
  // NOTIFICACIONES
  crearNotificacion()       ← Registrar visita
  obtenerNotificacionesHoy() ← Lista del día
  obtenerEstadisticasHoy()  ← Contadores
}
```

**Dónde se usa:**
- ✅ `2_server.js` → Importa y usa todas estas funciones
- ✅ `3_crearUsuarios.js` → Usa `crearUsuario()`
- ✅ `4_verBaseDatos.js` → Lee directamente la BD

**Ejemplo de uso:**
```javascript
// En server.js
const db = require('./db');  // Importa 1_db.js

// Login
app.post('/login', async (req, res) => {
  const usuario = await db.buscarUsuarioPorCorreo(correo);
  // ...
});
```

---

### **2_server.js** - 🌐 SERVIDOR WEB (TERCERO - PRINCIPAL)
**Se ejecuta con `npm start` - Corazón del sistema**

**Función:**
- Inicia servidor Express en puerto 3000
- Define todas las rutas (URLs del sistema)
- Configura sesiones
- Conecta vistas (EJS) con lógica (db.js)

**Estructura:**
```javascript
// IMPORTACIONES
const express = require('express');
const db = require('./db');  // ← Importa 1_db.js

// CONFIGURACIÓN
app.use(express.static('public'));  // CSS
app.set('view engine', 'ejs');       // Plantillas
app.use(session({ ... }));           // Sesiones

// MIDDLEWARES
requireAuth()    ← Protege rutas privadas
requireAdmin()   ← Solo para administradores

// RUTAS PÚBLICAS
GET  /              → Redirige
GET  /login         → Muestra login.ejs
POST /login         → Verifica credenciales (usa db.buscarUsuarioPorCorreo)

// RUTAS PRIVADAS (Requieren login)
GET  /dashboard     → Muestra dashboard.ejs con datos
GET  /logout        → Cierra sesión

// RUTAS ADMIN
POST /casos/crear   → Crea caso (usa db.crearCaso)
POST /casos/editar  → Edita caso (usa db.editarCaso)
GET  /casos/eliminar/:id → Borra caso (usa db.eliminarCaso)

// RUTAS NOTIFICADOR
POST /notificaciones/crear → Registra visita (usa db.crearNotificacion)

// INICIAR
app.listen(3000)
```

**Cómo funciona una ruta:**
```javascript
// Ejemplo: Admin crea un caso
app.post('/casos/crear', requireAuth, requireAdmin, async (req, res) => {
  // 1. Obtiene datos del formulario
  const { numero_caso, nombre_completo, ci, ... } = req.body;
  
  // 2. Llama a función de 1_db.js
  await db.crearCaso(numero_caso, nombre_completo, ci, ...);
  
  // 3. Redirige al dashboard
  res.redirect('/dashboard');
});
```

**Se ejecuta con:**
```bash
npm start  → Ejecuta: node server.js
```

---

### **3_crearUsuarios.js** - 👥 SCRIPT DE INICIALIZACIÓN (OPCIONAL)
**Se ejecuta MANUALMENTE una vez - Crear usuarios iniciales**

**Función:**
- Crea usuarios de prueba (1 admin + 2 notificadores)
- Hashea contraseñas con bcrypt
- Inserta en la tabla `usuarios` de `1_tribunal.db`

**Código:**
```javascript
const db = require('./db');  // ← Usa 1_db.js
const bcrypt = require('bcrypt');

const usuariosIniciales = [
  { correo: 'admin@tribunal.com', password: 'Admin123', rol: 'admin' },
  { correo: 'notificador1@tribunal.com', password: 'Notif123', rol: 'notificador' },
  { correo: 'notificador2@tribunal.com', password: 'Notif123', rol: 'notificador' }
];

// Para cada usuario:
for (usuario of usuariosIniciales) {
  // 1. Hashear contraseña
  const passwordHash = await bcrypt.hash(usuario.password, 10);
  
  // 2. Insertar en BD (usa 1_db.js)
  await db.crearUsuario(usuario.correo, passwordHash, usuario.nombre, usuario.rol);
}
```

**Cuándo ejecutar:**
```bash
node crearUsuarios.js    ← Solo la primera vez
```

**Resultado:**
- ✅ Crea 3 usuarios en `bd_web/1_tribunal.db` tabla usuarios
- ✅ Ya puedes hacer login

---

### **4_verBaseDatos.js** - 🔍 VISUALIZADOR (HERRAMIENTA)
**Se ejecuta MANUALMENTE cuando quieras ver datos**

**Función:**
- Lee el contenido de `bd_web/1_tribunal.db`
- Muestra todas las tablas de forma legible
- Imprime estadísticas

**Código:**
```javascript
const db = new sqlite3.Database('bd_web/1_tribunal.db');

// Consulta todas las tablas
db.all('SELECT * FROM usuarios', (err, rows) => {
  console.log('USUARIOS:', rows);
});

db.all('SELECT * FROM casos', (err, rows) => {
  console.log('CASOS:', rows);
});

db.all('SELECT * FROM notificaciones', (err, rows) => {
  console.log('NOTIFICACIONES:', rows);
});
```

**Cuándo ejecutar:**
```bash
node verBaseDatos.js    ← Cada vez que quieras ver los datos
```

**Resultado:**
```
📊 VISUALIZADOR DE BASE DE DATOS
======================================
👥 TABLA: USUARIOS
  ID: 1
  Nombre: Administrador
  Correo: admin@tribunal.com
  Rol: ADMIN
--------------------------------------
📁 TABLA: CASOS
  ID: 1
  Caso #: 2025-05
  Nombre: Juan Perez
  ...
--------------------------------------
🔔 TABLA: NOTIFICACIONES
  ...
--------------------------------------
📈 ESTADÍSTICAS
  Total casos: 5
  Pendientes: 2
  Completados: 3
```

---

## 🔄 Flujo Completo de Ejecución

### **Instalación inicial:**
```
1. npm install  
   └→ Lee 0_package.json
   └→ Descarga dependencias a node_modules/
```

### **Crear usuarios (primera vez):**
```
2. node crearUsuarios.js
   └→ Ejecuta 3_crearUsuarios.js
   └→ Importa 1_db.js
   └→ Inserta usuarios en bd_web/1_tribunal.db
```

### **Iniciar servidor:**
```
3. npm start
   └→ Lee 0_package.json (comando "start")
   └→ Ejecuta: node server.js
   └→ Ejecuta 2_server.js
        ├→ Importa 1_db.js (funciones de BD)
        ├→ Conecta con bd_web/0_sessions.db (sesiones)
        ├→ Conecta con bd_web/1_tribunal.db (datos)
        └→ Escucha en http://localhost:3000
```

### **Usuario usa el sistema:**
```
4. Usuario → http://localhost:3000/login
   └→ 2_server.js recibe request
   └→ Renderiza views/login.ejs

5. Usuario → Envía formulario login
   └→ 2_server.js POST /login
   └→ Llama 1_db.js → buscarUsuarioPorCorreo()
   └→ Lee bd_web/1_tribunal.db tabla usuarios
   └→ Si correcto → Guarda sesión en bd_web/0_sessions.db
   └→ Redirige a /dashboard

6. Admin → Crea caso
   └→ 2_server.js POST /casos/crear
   └→ Llama 1_db.js → crearCaso()
   └→ Inserta en bd_web/1_tribunal.db tabla casos

7. Notificador → Registra visita
   └→ 2_server.js POST /notificaciones/crear
   └→ Llama 1_db.js → crearNotificacion()
   └→ Inserta en bd_web/1_tribunal.db tabla notificaciones
```

### **Ver datos (cuando quieras):**
```
8. node verBaseDatos.js
   └→ Ejecuta 4_verBaseDatos.js
   └→ Lee bd_web/1_tribunal.db
   └→ Muestra todo en consola
```

---

## 📊 Dependencias entre Archivos

```
0_package.json (define todo)
    ↓
    ├─→ 1_db.js (funciones de BD)
    │      ↓
    │      ├─→ 2_server.js (servidor - IMPORTA 1_db.js)
    │      │      ↓
    │      │      └─→ npm start (ejecuta 2_server.js)
    │      │
    │      ├─→ 3_crearUsuarios.js (IMPORTA 1_db.js)
    │      │      ↓
    │      │      └─→ node crearUsuarios.js
    │      │
    │      └─→ 4_verBaseDatos.js (lee BD directamente)
    │             ↓
    │             └─→ node verBaseDatos.js
```

---

## 🎯 Resumen de Uso

| Archivo | Cuándo ejecutar | Comando | Función |
|---------|----------------|---------|---------|
| **0_package.json** | Al instalar | `npm install` | Define dependencias |
| **1_db.js** | (Auto) | - | Funciones de BD (importado por otros) |
| **2_server.js** | Siempre | `npm start` | Inicia el servidor |
| **3_crearUsuarios.js** | Primera vez | `node crearUsuarios.js` | Crea usuarios iniciales |
| **4_verBaseDatos.js** | Cuando quieras | `node verBaseDatos.js` | Ver datos de la BD |

---

## 🚀 Comandos Rápidos

```bash
# Instalar todo (primera vez)
npm install

# Crear usuarios (primera vez)
node crearUsuarios.js

# Iniciar servidor (siempre)
npm start

# Ver base de datos (cuando quieras)
node verBaseDatos.js

# Detener servidor
Ctrl + C  o  taskkill /F /IM node.exe
```

---

## 📍 Ubicación Real de Archivos

**Archivos originales (SE USAN ESTOS):**
```
Web_Tribunal/
├── package.json           ← Original activo
├── db.js                  ← Original activo
├── server.js              ← Original activo
├── crearUsuarios.js       ← Original activo
├── verBaseDatos.js        ← Original activo
└── bd_web/
    ├── 0_sessions.db
    └── 1_tribunal.db
```

**Archivos en esta carpeta (COPIAS PARA REFERENCIA):**
```
Web_Tribunal/
└── web_js/                ← ESTA CARPETA (copias numeradas)
    ├── 0_package.json
    ├── 1_db.js
    ├── 2_server.js
    ├── 3_crearUsuarios.js
    ├── 4_verBaseDatos.js
    └── README.md          ← Este archivo
```

⚠️ **Nota:** Esta carpeta `web_js/` contiene **copias con numeración** para entender el orden. Los archivos que el sistema usa están en la carpeta raíz.

---

**Orden de ejecución:**
0️⃣ package.json (configuración)
1️⃣ db.js (funciones)
2️⃣ server.js (servidor principal)
3️⃣ crearUsuarios.js (setup inicial)
4️⃣ verBaseDatos.js (herramienta)
