# 📂 Guía de la Carpeta `bd_web/`

## Propósito
Contiene las bases de datos SQLite del sistema.

---

## Archivos en esta carpeta

### `0_sessions.db` - Base de Datos de Sesiones

**Qué guarda:** Sesiones activas de usuarios logueados

**Creado por:** `connect-sqlite3` (librería de sesiones)

**Estructura:**
```sql
CREATE TABLE sessions (
  sid TEXT PRIMARY KEY,
  expired INTEGER NOT NULL,
  sess TEXT NOT NULL
)
```

**Datos almacenados:**
- `sid` - ID único de sesión (string largo aleatorio)
- `expired` - Timestamp de expiración (Unix time)
- `sess` - Datos de la sesión en JSON:
  ```json
  {
    "cookie": {
      "maxAge": 28800000,
      "httpOnly": true
    },
    "usuario": {
      "id": 1,
      "correo": "admin@tribunal.com",
      "nombre": "Administrador",
      "rol": "admin"
    }
  }
  ```

**Tiempo de vida:** 8 horas (28800000 ms)

**Limpieza automática:** Las sesiones expiradas se eliminan automáticamente

**Cuándo se crea un registro:**
- Usuario hace login exitoso
- Se crea cookie de sesión en el navegador

**Cuándo se elimina:**
- Usuario hace logout
- Sesión expira (8 horas sin actividad)
- Servidor reinicia

**Configuración en server.js:**
```javascript
app.use(session({
  store: new SQLiteStore({ 
    db: '0_sessions.db', 
    dir: './bd_web' 
  }),
  secret: 'tribunal-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 8, // 8 horas
    httpOnly: true
  }
}));
```

**Ver contenido:**
```sql
SELECT * FROM sessions;
```

**Ejemplo de datos:**
| sid | expired | sess |
|-----|---------|------|
| `8xMp...` | `1732406400` | `{"cookie":{"maxAge":28800000},"usuario":{...}}` |

---

### `1_tribunal.db` - Base de Datos Principal

**Qué guarda:** Todos los datos del sistema (usuarios, casos, notificaciones)

**Creado por:** `src/1_db.js` al iniciar el servidor

**Tamaño aproximado:** 
- Vacía: ~20KB
- Con 100 casos: ~50KB
- Con 1000 notificaciones: ~200KB

---

## Tabla: `usuarios`

**Propósito:** Almacenar cuentas de administradores y notificadores

**Estructura:**
```sql
CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  correo TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL CHECK(rol IN ('admin', 'notificador')),
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**Campos:**
- `id` - ID único auto-incremental
- `correo` - Email del usuario (único, usado para login)
- `password` - Contraseña encriptada con bcrypt
- `nombre` - Nombre completo del usuario
- `rol` - "admin" o "notificador"
- `fecha_creacion` - Timestamp de creación

**Datos de ejemplo:**
| id | correo | password | nombre | rol | fecha_creacion |
|----|--------|----------|--------|-----|----------------|
| 1 | admin@tribunal.com | $2b$10$... | Administrador | admin | 2025-11-23 12:00:00 |
| 2 | notif1@tribunal.com | $2b$10$... | Carlos Pérez | notificador | 2025-11-23 12:01:00 |

**Índices:**
- PRIMARY KEY en `id`
- UNIQUE en `correo`

**Consultas comunes:**
```sql
-- Buscar usuario por correo (para login)
SELECT * FROM usuarios WHERE correo = 'admin@tribunal.com';

-- Listar todos los notificadores
SELECT * FROM usuarios WHERE rol = 'notificador';

-- Contar usuarios
SELECT COUNT(*) FROM usuarios;
```

---

## Tabla: `casos`

**Propósito:** Almacenar información de casos judiciales

**Estructura:**
```sql
CREATE TABLE casos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_caso TEXT UNIQUE NOT NULL,
  nombre_completo TEXT NOT NULL,
  ci TEXT NOT NULL,
  direccion TEXT NOT NULL,
  tipo_acusacion TEXT NOT NULL,
  estado TEXT DEFAULT 'pendiente' CHECK(estado IN ('pendiente', 'notificado', 'no_encontrado')),
  asignado_a INTEGER,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (asignado_a) REFERENCES usuarios(id)
)
```

**Campos:**
- `id` - ID único del caso
- `numero_caso` - Número de expediente (ej: "2025-001")
- `nombre_completo` - Nombre de la persona a notificar
- `ci` - Cédula de identidad
- `direccion` - Dirección completa del domicilio
- `tipo_acusacion` - Tipo de delito/falta
- `estado` - Estado actual del caso:
  - `pendiente` - Sin notificar
  - `notificado` - Persona encontrada
  - `no_encontrado` - Persona no encontrada
- `asignado_a` - ID del notificador responsable (FK)
- `fecha_creacion` - Timestamp de creación

**Datos de ejemplo:**
| id | numero_caso | nombre_completo | ci | direccion | tipo_acusacion | estado | asignado_a |
|----|-------------|-----------------|----|-----------| ---------------|--------|------------|
| 1 | 2025-001 | Juan Pérez | 12345678 | Calle 1 #123 | Robo | notificado | 2 |
| 2 | 2025-002 | María López | 87654321 | Av. Principal | Estafa | no_encontrado | 2 |

**Relaciones:**
- `asignado_a` → `usuarios.id`
- Un caso puede tener múltiples notificaciones

**Consultas comunes:**
```sql
-- Todos los casos
SELECT * FROM casos ORDER BY fecha_creacion DESC;

-- Casos asignados a un notificador
SELECT * FROM casos WHERE asignado_a = 2;

-- Casos pendientes
SELECT * FROM casos WHERE estado = 'pendiente';

-- Casos con contador de notificaciones
SELECT c.*, 
       COUNT(n.id) as total_notificaciones
FROM casos c
LEFT JOIN notificaciones n ON n.caso_id = c.id
GROUP BY c.id;
```

---

## Tabla: `notificaciones`

**Propósito:** Registrar intentos de notificación

**Estructura:**
```sql
CREATE TABLE notificaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caso_id INTEGER NOT NULL,
  persona_encontrada TEXT NOT NULL CHECK(persona_encontrada IN ('si', 'no')),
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

**Campos:**
- `id` - ID único de la notificación
- `caso_id` - ID del caso relacionado (FK)
- `persona_encontrada` - "si" o "no"
- `hora` - Hora de la visita (texto, ej: "23/11/2025 15:30")
- `ubicacion` - Coordenadas GPS (ej: "-17.3935, -66.1570")
- `foto` - Ruta de la foto (ej: "foto-1732389012345-abcd.jpg")
- `observaciones` - Notas del notificador
- `motivo_ausencia` - Razón de no encontrar (solo si persona_encontrada = "no")
- `celular1` - Número de celular principal (8 dígitos)
- `celular2` - Número de celular secundario (opcional)
- `fecha_registro` - Timestamp automático
- `registrado_por` - ID del notificador que hizo el registro (FK)

**Datos de ejemplo:**
| id | caso_id | persona_encontrada | hora | ubicacion | foto | motivo_ausencia | celular1 | celular2 |
|----|---------|-------------------|------|-----------|------|----------------|----------|----------|
| 1 | 1 | si | 23/11/2025 14:30 | -17.3935, -66.1570 | NULL | NULL | NULL | NULL |
| 2 | 2 | no | 23/11/2025 15:45 | -17.3940, -66.1575 | foto-123.jpg | Viaje | 74229759 | 75987654 |

**Relaciones:**
- `caso_id` → `casos.id`
- `registrado_por` → `usuarios.id`

**Consultas comunes:**
```sql
-- Notificaciones de un caso
SELECT * FROM notificaciones WHERE caso_id = 1;

-- Notificaciones de hoy
SELECT * FROM notificaciones 
WHERE DATE(fecha_registro) = DATE('now');

-- Notificaciones "NO está" con datos completos
SELECT n.*, 
       c.numero_caso, 
       c.nombre_completo, 
       c.ci,
       u.nombre as notificador
FROM notificaciones n
JOIN casos c ON n.caso_id = c.id
JOIN usuarios u ON n.registrado_por = u.id
WHERE n.persona_encontrada = 'no';

-- Estadísticas del día
SELECT 
  COUNT(*) as total,
  SUM(CASE WHEN persona_encontrada = 'si' THEN 1 ELSE 0 END) as encontradas,
  SUM(CASE WHEN persona_encontrada = 'no' THEN 1 ELSE 0 END) as no_encontradas
FROM notificaciones
WHERE DATE(fecha_registro) = DATE('now');
```

---

## Diagrama de Relaciones

```
usuarios (1) ----< casos (asignado_a)
    |                |
    |                |
    |            casos (1) ----< notificaciones (caso_id)
    |                              |
    |                              |
    +------------------------------+ (registrado_por)
```

**Explicación:**
- Un usuario puede tener muchos casos asignados
- Un caso puede tener muchas notificaciones
- Una notificación pertenece a un caso
- Una notificación es registrada por un usuario

---

## Herramientas para ver la base de datos

### Opción 1: DB Browser for SQLite
**URL:** https://sqlitebrowser.org/

**Pasos:**
1. Descargar e instalar
2. File → Open Database
3. Seleccionar `bd_web/1_tribunal.db`
4. Ver tablas, ejecutar SQL, editar datos

### Opción 2: SQLite Viewer (VS Code)
**Extensión:** `alexcvzz.vscode-sqlite`

**Pasos:**
1. Instalar extensión en VS Code
2. Click derecho en `1_tribunal.db`
3. "Open Database"

### Opción 3: Terminal/CMD
```bash
# Abrir SQLite
sqlite3 bd_web/1_tribunal.db

# Ver tablas
.tables

# Describir tabla
.schema usuarios

# Consulta
SELECT * FROM usuarios;

# Salir
.quit
```

---

## Backup y Restauración

### Crear backup
```bash
# Copiar archivo
copy bd_web\1_tribunal.db bd_web\1_tribunal_backup_2025-11-23.db

# O con timestamp
$fecha = Get-Date -Format "yyyy-MM-dd_HH-mm"
Copy-Item "bd_web\1_tribunal.db" "bd_web\1_tribunal_backup_$fecha.db"
```

### Restaurar backup
```bash
# Detener servidor
taskkill /F /IM node.exe

# Restaurar
copy bd_web\1_tribunal_backup_2025-11-23.db bd_web\1_tribunal.db

# Iniciar servidor
npm start
```

### Backup automático (script)
```javascript
// scripts_utilidad/backup.js
const fs = require('fs');
const path = require('path');

const fecha = new Date().toISOString().split('T')[0];
const origen = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const destino = path.join(__dirname, '..', 'bd_web', `backup_${fecha}.db`);

fs.copyFileSync(origen, destino);
console.log(`✅ Backup creado: backup_${fecha}.db`);
```

---

## Migraciones de Base de Datos

Cuando necesitas agregar/modificar columnas:

### Ejemplo: Agregar columna
```javascript
// scripts_utilidad/agregar_columna.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(
  path.join(__dirname, '..', 'bd_web', '1_tribunal.db')
);

db.run('ALTER TABLE casos ADD COLUMN nueva_columna TEXT', (err) => {
  if (err) {
    console.error('Error:', err.message);
  } else {
    console.log('✅ Columna agregada');
  }
  db.close();
});
```

---

## Seguridad

**✅ Implementado:**
- Contraseñas encriptadas con bcrypt (nunca en texto plano)
- Sesiones con httpOnly cookies (no accesibles desde JavaScript)
- Foreign keys para integridad referencial
- CHECK constraints para validar valores

**⚠️ Recomendaciones:**
- NO subir `bd_web/` a repositorios públicos
- Hacer backups periódicos
- Usar `.gitignore` para excluir:
  ```
  bd_web/*.db
  bd_web/*.db-shm
  bd_web/*.db-wal
  ```

---

## Tamaño y Rendimiento

**Tamaño actual:**
- `0_sessions.db`: ~12KB
- `1_tribunal.db`: ~28KB

**Capacidad estimada:**
- Casos: hasta 10,000 sin problemas
- Notificaciones: hasta 50,000 sin problemas
- Usuarios: hasta 100 sin problemas

**Si crece mucho:**
- Considerar migrar a PostgreSQL o MySQL
- Implementar archivado de casos antiguos
- Limpiar notificaciones de hace más de 1 año

---

## Troubleshooting

### Error: "database is locked"
**Causa:** Dos procesos accediendo simultáneamente
**Solución:** 
```bash
taskkill /F /IM node.exe
npm start
```

### Error: "SQLITE_CANTOPEN"
**Causa:** Archivo no existe o permisos incorrectos
**Solución:**
- Verificar que existe `bd_web/1_tribunal.db`
- Verificar permisos de lectura/escritura

### Base de datos corrupta
**Solución:**
```bash
# Intentar reparar
sqlite3 bd_web/1_tribunal.db ".recover" | sqlite3 bd_web/1_tribunal_recuperada.db

# Restaurar desde backup
copy bd_web\backup_fecha.db bd_web\1_tribunal.db
```

### Sesiones no se guardan
**Causa:** Configuración incorrecta en server.js
**Solución:** Verificar:
```javascript
store: new SQLiteStore({ 
  db: '0_sessions.db', 
  dir: './bd_web'  // Ruta correcta
})
```
