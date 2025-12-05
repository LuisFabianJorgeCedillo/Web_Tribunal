# 📂 Guía de la Carpeta `scripts_utilidad/`

## Propósito
Contiene scripts de utilidad que se ejecutan ocasionalmente para mantenimiento, migraciones o tareas administrativas.

---

## Archivos en esta carpeta

### `actualizarBaseDatos.js` - Migración de Base de Datos

**Propósito:** Agregar columnas nuevas a la tabla `notificaciones` sin perder datos existentes

**Cuándo usar:**
- Ya se ejecutó una vez (columnas agregadas)
- Solo ejecutar si necesitas modificar la estructura de la DB nuevamente

**Qué hace:**
```javascript
// Agrega 4 columnas nuevas a la tabla notificaciones:
1. ubicacion TEXT    - Coordenadas GPS
2. foto TEXT         - Ruta de la foto
3. celular1 TEXT     - Número principal
4. celular2 TEXT     - Número secundario
```

**Código principal:**
```javascript
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`ALTER TABLE notificaciones ADD COLUMN ubicacion TEXT`, callback);
  db.run(`ALTER TABLE notificaciones ADD COLUMN foto TEXT`, callback);
  db.run(`ALTER TABLE notificaciones ADD COLUMN celular1 TEXT`, callback);
  db.run(`ALTER TABLE notificaciones ADD COLUMN celular2 TEXT`, callback);
});
```

**Ejecución:**
```bash
node scripts_utilidad/actualizarBaseDatos.js
```

**Salida esperada:**
```
🔧 Actualizando base de datos...

✅ Columna ubicacion agregada
✅ Columna foto agregada
✅ Columna celular1 agregada
✅ Columna celular2 agregada

✨ Base de datos actualizada correctamente!
```

**Si ya se ejecutó antes:**
```
🔧 Actualizando base de datos...

✅ Columna ubicacion agregada (duplicate column name)
✅ Columna foto agregada (duplicate column name)
✅ Columna celular1 agregada (duplicate column name)
✅ Columna celular2 agregada (duplicate column name)

✨ Base de datos actualizada correctamente!
```

**⚠️ Importante:**
- Hacer backup de la base de datos antes de ejecutar
- Detener el servidor antes de ejecutar
- Solo ejecutar una vez por migración

---

## Scripts adicionales recomendados

### `crearUsuario.js` - Crear Usuario Manual

**Propósito:** Agregar usuarios sin interfaz web

**Código:**
```javascript
const db = require('../src/1_db');
const bcrypt = require('bcrypt');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function crearUsuario() {
  rl.question('Correo: ', async (correo) => {
    rl.question('Nombre: ', async (nombre) => {
      rl.question('Contraseña: ', async (password) => {
        rl.question('Rol (admin/notificador): ', async (rol) => {
          
          const hash = await bcrypt.hash(password, 10);
          await db.crearUsuario(correo, hash, nombre, rol);
          
          console.log(`✅ Usuario ${correo} creado`);
          rl.close();
        });
      });
    });
  });
}

crearUsuario();
```

**Uso:**
```bash
node scripts_utilidad/crearUsuario.js
```

---

### `backupDB.js` - Backup Automático

**Propósito:** Crear copia de seguridad de las bases de datos

**Código:**
```javascript
const fs = require('fs');
const path = require('path');

const fecha = new Date().toISOString().replace(/:/g, '-').split('.')[0];
const backupDir = path.join(__dirname, '..', 'backups');

// Crear carpeta backups si no existe
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir);
}

// Backup de sessions
const sessionsOrigen = path.join(__dirname, '..', 'bd_web', '0_sessions.db');
const sessionsDestino = path.join(backupDir, `0_sessions_${fecha}.db`);
fs.copyFileSync(sessionsOrigen, sessionsDestino);
console.log(`✅ Backup sessions: ${sessionsDestino}`);

// Backup de tribunal
const tribunalOrigen = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const tribunalDestino = path.join(backupDir, `1_tribunal_${fecha}.db`);
fs.copyFileSync(tribunalOrigen, tribunalDestino);
console.log(`✅ Backup tribunal: ${tribunalDestino}`);

console.log('\n✨ Backups completados!');
```

**Uso:**
```bash
node scripts_utilidad/backupDB.js
```

---

### `limpiarUploads.js` - Limpiar Fotos Antiguas

**Propósito:** Eliminar fotos de más de X días

**Código:**
```javascript
const fs = require('fs');
const path = require('path');

const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
const DIAS_ANTIGUEDAD = 90;  // Eliminar fotos de más de 90 días

const files = fs.readdirSync(uploadsDir);
let eliminados = 0;
let espacioLiberado = 0;

files.forEach(file => {
  if (file === '.gitkeep') return;
  
  const filePath = path.join(uploadsDir, file);
  const stats = fs.statSync(filePath);
  const dias = (Date.now() - stats.mtimeMs) / (1000 * 60 * 60 * 24);
  
  if (dias > DIAS_ANTIGUEDAD) {
    espacioLiberado += stats.size;
    fs.unlinkSync(filePath);
    eliminados++;
    console.log(`🗑️ Eliminado: ${file} (${Math.round(dias)} días)`);
  }
});

const mb = (espacioLiberado / (1024 * 1024)).toFixed(2);
console.log(`\n✅ ${eliminados} fotos eliminadas`);
console.log(`💾 ${mb} MB liberados`);
```

**Uso:**
```bash
node scripts_utilidad/limpiarUploads.js
```

---

### `verificarDB.js` - Verificar Integridad

**Propósito:** Comprobar que la base de datos está bien

**Código:**
```javascript
const db = require('../src/1_db');

async function verificar() {
  console.log('🔍 Verificando base de datos...\n');
  
  try {
    // Verificar usuarios
    const usuarios = await db.obtenerTodosUsuarios();
    console.log(`✅ Usuarios: ${usuarios.length}`);
    
    // Verificar casos
    const casos = await db.obtenerTodosCasos();
    console.log(`✅ Casos: ${casos.length}`);
    
    // Verificar notificaciones
    const notificaciones = await db.obtenerNotificacionesHoy();
    console.log(`✅ Notificaciones hoy: ${notificaciones.length}`);
    
    // Estadísticas
    const stats = await db.obtenerEstadisticasHoy();
    console.log(`\n📊 Estadísticas de hoy:`);
    console.log(`   Total: ${stats.total}`);
    console.log(`   Encontradas: ${stats.notificadas}`);
    console.log(`   No encontradas: ${stats.no_encontradas}`);
    
    console.log('\n✨ Base de datos OK!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

verificar();
```

**Uso:**
```bash
node scripts_utilidad/verificarDB.js
```

---

### `resetPassword.js` - Resetear Contraseña

**Propósito:** Cambiar contraseña de un usuario

**Código:**
```javascript
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);

rl.question('Correo del usuario: ', (correo) => {
  rl.question('Nueva contraseña: ', async (password) => {
    
    const hash = await bcrypt.hash(password, 10);
    
    db.run(
      'UPDATE usuarios SET password = ? WHERE correo = ?',
      [hash, correo],
      function(err) {
        if (err) {
          console.error('❌ Error:', err.message);
        } else if (this.changes === 0) {
          console.log('⚠️ Usuario no encontrado');
        } else {
          console.log(`✅ Contraseña actualizada para ${correo}`);
        }
        
        db.close();
        rl.close();
      }
    );
  });
});
```

**Uso:**
```bash
node scripts_utilidad/resetPassword.js
```

---

### `estadisticas.js` - Reportes Completos

**Propósito:** Generar estadísticas del sistema

**Código:**
```javascript
const db = require('../src/1_db');

async function generarEstadisticas() {
  console.log('📊 ESTADÍSTICAS DEL SISTEMA\n');
  console.log('='.repeat(50));
  
  // Usuarios
  const usuarios = await db.obtenerTodosUsuarios();
  const admins = usuarios.filter(u => u.rol === 'admin');
  const notificadores = usuarios.filter(u => u.rol === 'notificador');
  
  console.log('\n👥 USUARIOS');
  console.log(`   Total: ${usuarios.length}`);
  console.log(`   Administradores: ${admins.length}`);
  console.log(`   Notificadores: ${notificadores.length}`);
  
  // Casos
  const casos = await db.obtenerTodosCasos();
  const pendientes = casos.filter(c => c.estado === 'pendiente');
  const notificados = casos.filter(c => c.estado === 'notificado');
  const noEncontrados = casos.filter(c => c.estado === 'no_encontrado');
  
  console.log('\n📋 CASOS');
  console.log(`   Total: ${casos.length}`);
  console.log(`   Pendientes: ${pendientes.length}`);
  console.log(`   Notificados: ${notificados.length}`);
  console.log(`   No encontrados: ${noEncontrados.length}`);
  
  // Notificaciones
  const notificacionesHoy = await db.obtenerNotificacionesHoy();
  const stats = await db.obtenerEstadisticasHoy();
  
  console.log('\n📝 NOTIFICACIONES DE HOY');
  console.log(`   Total: ${stats.total}`);
  console.log(`   Encontradas: ${stats.notificadas}`);
  console.log(`   No encontradas: ${stats.no_encontradas}`);
  
  // Por notificador
  console.log('\n👮 POR NOTIFICADOR');
  for (const notif of notificadores) {
    const casosAsignados = casos.filter(c => c.asignado_a === notif.id);
    const completados = casosAsignados.filter(c => c.estado !== 'pendiente');
    const porcentaje = casosAsignados.length > 0 
      ? ((completados.length / casosAsignados.length) * 100).toFixed(1)
      : 0;
    
    console.log(`   ${notif.nombre}: ${completados.length}/${casosAsignados.length} (${porcentaje}%)`);
  }
  
  console.log('\n' + '='.repeat(50));
  
  process.exit(0);
}

generarEstadisticas();
```

**Uso:**
```bash
node scripts_utilidad/estadisticas.js
```

---

## Mejores prácticas

### 1. Siempre hacer backup antes
```bash
# Antes de ejecutar cualquier script que modifique DB
node scripts_utilidad/backupDB.js
node scripts_utilidad/actualizarBaseDatos.js
```

### 2. Detener el servidor
```bash
# Evitar conflictos de acceso a la DB
taskkill /F /IM node.exe
node scripts_utilidad/miScript.js
npm start
```

### 3. Probar en copia primero
```bash
# Hacer copia de la DB
copy bd_web\1_tribunal.db bd_web\1_tribunal_test.db

# Modificar script para usar la copia
const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal_test.db');

# Ejecutar y verificar
node scripts_utilidad/miScript.js
```

### 4. Logs detallados
```javascript
console.log(`🔧 Iniciando proceso...`);
console.log(`📂 Base de datos: ${dbPath}`);
console.log(`⏰ Fecha: ${new Date().toLocaleString()}`);
// ... código ...
console.log(`✅ Proceso completado`);
```

### 5. Manejo de errores
```javascript
try {
  // Código peligroso
  await operacionDB();
} catch (error) {
  console.error('❌ Error:', error.message);
  console.error('💡 Restaurar backup si es necesario');
  process.exit(1);
}
```

---

## Automatización con npm scripts

### Agregar a `package.json`:
```json
{
  "scripts": {
    "start": "node src/0_server.js",
    "backup": "node scripts_utilidad/backupDB.js",
    "clean": "node scripts_utilidad/limpiarUploads.js",
    "stats": "node scripts_utilidad/estadisticas.js",
    "verify": "node scripts_utilidad/verificarDB.js",
    "reset-password": "node scripts_utilidad/resetPassword.js"
  }
}
```

**Uso:**
```bash
npm run backup
npm run clean
npm run stats
```

---

## Troubleshooting

### Error: "Cannot find module '../src/1_db'"
**Solución:** Verificar ruta relativa
```javascript
// Correcto desde scripts_utilidad/
const db = require('../src/1_db');
```

### Error: "SQLITE_BUSY: database is locked"
**Solución:** Detener servidor
```bash
taskkill /F /IM node.exe
```

### Script no hace nada
**Solución:** Agregar `process.exit(0)` al final
```javascript
// Al final del script
db.close();
process.exit(0);
```
