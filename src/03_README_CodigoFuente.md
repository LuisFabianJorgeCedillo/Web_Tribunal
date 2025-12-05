# 📂 Guía de la Carpeta `src/`

## Propósito
Contiene el código fuente principal del backend del sistema.

---

## Archivos en esta carpeta

### `0_server.js` - Servidor Principal
**Líneas de código:** ~379

**Qué hace:**
- Inicia el servidor web Express en el puerto 3000
- Maneja todas las rutas HTTP (GET y POST)
- Gestiona autenticación y sesiones de usuarios
- Configura multer para subir fotos
- Envía notificaciones por WhatsApp
- Se comunica con n8n webhook

**Importaciones:**
```javascript
require('dotenv').config({ path: './config/.env' });
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const bcrypt = require('bcrypt');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const db = require('./1_db');
const { enviarNotificacionWhatsApp } = require('./2_whatsapp');
```

**Configuraciones importantes:**
- Puerto: `3000`
- Motor de vistas: `EJS`
- Sesiones: SQLite (`bd_web/0_sessions.db`)
- Tiempo de sesión: 8 horas
- Límite de fotos: 5MB
- Ruta de fotos: `public/uploads/`

**Rutas principales:**

| Ruta | Método | Descripción |
|------|--------|-------------|
| `/` | GET | Redirige a dashboard o login |
| `/login` | GET | Muestra formulario de login |
| `/login` | POST | Valida credenciales |
| `/dashboard` | GET | Panel principal (requiere auth) |
| `/casos/crear` | POST | Crear nuevo caso (solo admin) |
| `/casos/editar` | POST | Editar caso existente (solo admin) |
| `/casos/eliminar/:id` | GET | Eliminar caso (solo admin) |
| `/notificaciones/crear` | POST | Registrar notificación |
| `/logout` | GET | Cerrar sesión |

**Middleware:**
- `requireAuth` - Verifica que el usuario esté logueado
- `requireAdmin` - Verifica rol de administrador
- `upload.single('foto')` - Maneja subida de archivos

**Flujo de notificación "NO está":**
```
1. Recibe formulario con foto, ubicación, celulares
2. Guarda foto en public/uploads/
3. Crea registro en base de datos
4. Envía WhatsApp directamente (si hay celulares)
5. Envía datos a n8n (opcional/backup)
```

**Cómo ejecutar:**
```bash
npm start
# o directamente:
node src/0_server.js
```

**Variables de entorno usadas:**
- `GREEN_API_INSTANCE_ID`
- `GREEN_API_TOKEN`

---

### `1_db.js` - Funciones de Base de Datos
**Líneas de código:** ~312

**Qué hace:**
- Se conecta a la base de datos SQLite
- Crea las tablas si no existen
- Proporciona funciones para CRUD de usuarios, casos y notificaciones

**Conexión:**
```javascript
const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);
```

**Tablas creadas:**

#### Tabla: `usuarios`
```sql
CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  correo TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

#### Tabla: `casos`
```sql
CREATE TABLE casos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_caso TEXT UNIQUE NOT NULL,
  nombre_completo TEXT NOT NULL,
  ci TEXT NOT NULL,
  direccion TEXT NOT NULL,
  tipo_acusacion TEXT NOT NULL,
  estado TEXT DEFAULT 'pendiente',
  asignado_a INTEGER,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (asignado_a) REFERENCES usuarios(id)
)
```

#### Tabla: `notificaciones`
```sql
CREATE TABLE notificaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caso_id INTEGER NOT NULL,
  persona_encontrada TEXT NOT NULL,
  hora TEXT,
  ubicacion TEXT,
  foto TEXT,
  observaciones TEXT,
  motivo_ausencia TEXT,
  celular1 TEXT,
  celular2 TEXT,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  registrado_por INTEGER,
  FOREIGN KEY (caso_id) REFERENCES casos(id),
  FOREIGN KEY (registrado_por) REFERENCES usuarios(id)
)
```

**Funciones disponibles:**

#### Usuarios
- `buscarUsuarioPorCorreo(correo)` - Busca usuario por email
- `crearUsuario(correo, password, nombre, rol)` - Crea nuevo usuario
- `obtenerTodosUsuarios()` - Lista todos los usuarios

#### Casos
- `crearCaso(numeroCaso, nombreCompleto, ci, direccion, tipoAcusacion, asignadoA)` - Crea caso
- `obtenerTodosCasos()` - Lista todos los casos
- `obtenerCasosPorUsuario(usuarioId)` - Casos asignados a un notificador
- `obtenerCasoPorId(id)` - Obtiene un caso específico
- `editarCaso(id, numeroCaso, nombreCompleto, ci, direccion, tipoAcusacion, asignadoA)` - Modifica caso
- `eliminarCaso(id)` - Elimina caso y sus notificaciones
- `actualizarEstadoCaso(id, estado)` - Cambia estado (pendiente/notificado/no_encontrado)

#### Notificaciones
- `crearNotificacion(casoId, personaEncontrada, hora, ubicacion, foto, observaciones, motivoAusencia, celular1, celular2, registradoPor)` - Registra notificación
- `obtenerNotificacionesPorCaso(casoId)` - Notificaciones de un caso
- `obtenerNotificacionesHoy()` - Notificaciones del día actual
- `obtenerEstadisticasHoy()` - Conteo de notificaciones (encontradas/no encontradas)
- `obtenerUltimaNotificacionPorCaso(casoId)` - Última notificación con datos completos
- `obtenerNotificacionesNoEncontradas()` - Todas las notificaciones "NO está"

**Ejemplo de uso:**
```javascript
const db = require('./1_db');

// Buscar usuario
const usuario = await db.buscarUsuarioPorCorreo('admin@tribunal.com');

// Crear caso
await db.crearCaso('2025-001', 'Juan Pérez', '12345678', 'Calle 1', 'Robo', 2);

// Obtener casos
const casos = await db.obtenerTodosCasos();
```

---

### `2_whatsapp.js` - Envío de WhatsApp
**Líneas de código:** ~104

**Qué hace:**
- Envía mensajes de WhatsApp usando Green API
- Formatea el mensaje con datos de la notificación
- Maneja múltiples destinatarios (celular1 y celular2)
- Registra logs en consola

**Configuración:**
```javascript
require('dotenv').config({ path: './config/.env' });
const GREEN_API_INSTANCE_ID = process.env.GREEN_API_INSTANCE_ID;
const GREEN_API_TOKEN = process.env.GREEN_API_TOKEN;
```

**Función principal:**
```javascript
async function enviarNotificacionWhatsApp(datos)
```

**Parámetros recibidos:**
- `celular1` - Número principal (obligatorio)
- `celular2` - Número secundario (opcional)
- `numero_caso` - Ej: "2025-001"
- `nombre_completo` - Nombre de la persona
- `ci` - Cédula de identidad
- `direccion` - Dirección completa
- `tipo_acusacion` - Tipo de delito/falta
- `motivo_ausencia` - Por qué no estaba
- `fecha_registro` - Fecha de la visita
- `notificador` - Nombre del notificador

**Formato del mensaje:**
```
🏛️ *NOTIFICACIÓN JUDICIAL*

📋 *Caso:* 2025-001
👤 *Nombre:* Juan Pérez Mamani
🆔 *CI:* 12345678
📍 *Dirección:* Calle Principal #123
⚖️ *Tipo:* Robo

⚠️ *IMPORTANTE:*
Se intentó notificarle en su domicilio pero no se le encontró.
*Motivo:* No se encontró a nadie en el domicilio

Por favor, acérquese al *Tribunal Departamental* para recibir su notificación oficial.

📞 *Contacto:* 74229759
🕐 *Horario:* Lunes a Viernes, 8:00 - 16:00

---
📅 Fecha de visita: 2025-11-23 15:30:00
👮 Notificador: Carlos Pérez
```

**Procesamiento de números:**
- Filtra números vacíos o null
- Agrega código de país Bolivia (591)
- Formato final: `591[celular]@c.us`
- Ejemplo: `59174229759@c.us`

**Respuesta de la función:**
```javascript
{
  success: true,
  enviados: 2,  // cantidad de mensajes enviados
  errores: []
}
// o
{
  success: false,
  error: 'Mensaje de error'
}
```

**API de Green API:**
```
POST https://api.green-api.com/waInstance{INSTANCE_ID}/sendMessage/{TOKEN}

Body:
{
  "chatId": "59174229759@c.us",
  "message": "..."
}
```

**Logs en consola:**
```
📤 Enviando WhatsApp a 2 número(s)...
📞 Enviando WhatsApp a: 59174229759
✅ WhatsApp enviado exitosamente a 59174229759
📞 Enviando WhatsApp a: 59175987654
✅ WhatsApp enviado exitosamente a 59175987654
✅ 2 mensajes enviados correctamente
```

**Manejo de errores:**
- Si no hay credenciales: retorna error sin enviar
- Si no hay números: retorna error
- Si falla Green API: registra error pero no detiene el servidor
- Cada número se procesa independientemente

**Ejemplo de uso:**
```javascript
const { enviarNotificacionWhatsApp } = require('./2_whatsapp');

const resultado = await enviarNotificacionWhatsApp({
  celular1: '74229759',
  celular2: '75987654',
  numero_caso: '2025-001',
  nombre_completo: 'Juan Pérez',
  ci: '12345678',
  direccion: 'Calle 1',
  tipo_acusacion: 'Robo',
  motivo_ausencia: 'No estaba en el domicilio',
  fecha_registro: '2025-11-23 15:30',
  notificador: 'Carlos Pérez'
});

if (resultado.success) {
  console.log(`Se enviaron ${resultado.enviados} mensajes`);
}
```

---

## Dependencias entre archivos

```
0_server.js
    ├── require('./1_db')
    │   └── Usa todas las funciones de base de datos
    │
    └── require('./2_whatsapp')
        └── Usa enviarNotificacionWhatsApp()

1_db.js
    └── Independiente (solo usa sqlite3)

2_whatsapp.js
    └── Independiente (solo usa dotenv y fetch)
```

---

## Flujo completo de una notificación

```
1. Usuario completa formulario en dashboard
   ↓
2. POST /notificaciones/crear → 0_server.js
   ↓
3. Multer guarda foto en public/uploads/
   ↓
4. 0_server.js llama → 1_db.js.crearNotificacion()
   ↓
5. Datos guardados en bd_web/1_tribunal.db
   ↓
6. 0_server.js llama → 2_whatsapp.js.enviarNotificacionWhatsApp()
   ↓
7. 2_whatsapp.js formatea mensaje
   ↓
8. 2_whatsapp.js envía a Green API
   ↓
9. WhatsApp llega al celular1 y celular2
   ↓
10. 0_server.js envía datos a n8n (opcional)
   ↓
11. Redirige a /dashboard
```

---

## Variables de entorno requeridas

Archivo: `config/.env`

```env
GREEN_API_INSTANCE_ID=tu_instance_id
GREEN_API_TOKEN=tu_token
```

Usado en:
- `0_server.js` - Carga con dotenv
- `2_whatsapp.js` - Usa para enviar mensajes

---

## Cómo modificar

### Agregar nueva ruta
**En:** `0_server.js`
```javascript
app.get('/mi-ruta', requireAuth, async (req, res) => {
  // tu código
});
```

### Agregar nueva función de base de datos
**En:** `1_db.js`
```javascript
const miFuncion = (parametro) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM tabla WHERE campo = ?', [parametro], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

module.exports = {
  // ... funciones existentes
  miFuncion
};
```

### Cambiar mensaje de WhatsApp
**En:** `2_whatsapp.js` - línea ~37
```javascript
const mensaje = `Tu nuevo formato de mensaje`;
```

---

## Comandos útiles

```bash
# Iniciar servidor
npm start

# Ver logs en tiempo real
npm start | tee logs.txt

# Matar procesos de Node
taskkill /F /IM node.exe

# Probar conexión a base de datos
node -e "const db = require('./src/1_db'); db.obtenerTodosUsuarios().then(console.log)"
```

---

## Troubleshooting

### Error: Cannot find module './1_db'
**Causa:** Ruta incorrecta
**Solución:** Verificar que el archivo existe en `src/1_db.js`

### Error: SQLITE_CANTOPEN
**Causa:** No encuentra la base de datos
**Solución:** Verificar que existe `bd_web/1_tribunal.db`

### No se envían WhatsApp
**Causa:** Falta configuración
**Solución:** 
1. Verificar `config/.env` tiene las credenciales
2. Verificar Green API autorizado
3. Ver logs en consola

### Puerto 3000 en uso
**Causa:** Servidor ya corriendo
**Solución:** `taskkill /F /IM node.exe`
