# 📂 Guía de la Carpeta `public/`

## Propósito
Contiene archivos estáticos accesibles directamente desde el navegador (CSS, JavaScript, imágenes, fotos subidas).

---

## Estructura

```
public/
├── css/
│   └── style.css
└── uploads/
    ├── foto-1732389012345-abcd123.jpg
    ├── foto-1732389045678-def456.png
    └── ...
```

---

## Subcarpeta: `css/`

### `style.css` - Estilos Personalizados

**Propósito:** Estilos adicionales que complementan Bootstrap

**Contenido principal:**

#### 1. Gradientes animados
```css
@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.login-body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-size: 400% 400%;
  animation: gradientShift 15s ease infinite;
}
```

#### 2. Animaciones de entrada
```css
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-container {
  animation: fadeInUp 0.6s ease-out;
}
```

#### 3. Efectos hover
```css
.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.3);
  transition: all 0.3s ease;
}
```

#### 4. Cards con gradientes
```css
.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  padding: 30px;
  color: white;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
```

#### 5. Badges personalizados
```css
.badge.bg-warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%) !important;
}

.badge.bg-success {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%) !important;
}
```

**Cómo se carga:**
```html
<!-- En views/0_login.ejs y 1_dashboard.ejs -->
<link rel="stylesheet" href="/css/style.css">
```

**Ruta completa:** `http://localhost:3000/css/style.css`

---

## Subcarpeta: `uploads/`

### Fotos de Notificaciones

**Propósito:** Almacenar fotos subidas por notificadores cuando la persona "NO está"

**Configuración en server.js:**
```javascript
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '..', 'public', 'uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'foto-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes'));
    }
  }
});
```

**Formato de nombres:**
```
foto-[timestamp]-[random].[extensión]

Ejemplos:
foto-1732389012345-987654321.jpg
foto-1732389045678-123456789.png
foto-1732389078901-456789012.jpeg
```

**Componentes del nombre:**
- `foto-` - Prefijo fijo
- `1732389012345` - Timestamp Unix (milisegundos)
- `987654321` - Número aleatorio
- `.jpg/.png/.jpeg` - Extensión original

**Restricciones:**
- Tamaño máximo: 5MB
- Formatos permitidos: JPG, PNG, JPEG, GIF, WebP
- Solo tipos MIME: `image/*`

**Cuándo se guarda:**
- Al registrar notificación "NO está"
- Campo de formulario: `<input type="file" name="foto">`
- Ruta en middleware: `upload.single('foto')`

**Ruta en base de datos:**
```sql
-- Tabla: notificaciones
-- Campo: foto
-- Valor: "foto-1732389012345-987654321.jpg"
```

**Acceso público:**
```
http://localhost:3000/uploads/foto-1732389012345-987654321.jpg
```

**Mostrar en HTML:**
```html
<img src="/uploads/<%= notificacion.foto %>" alt="Foto de notificación">
```

**Tamaño en disco:**
- 1 foto promedio: 1-2MB
- 100 fotos: ~150MB
- 1000 fotos: ~1.5GB

---

## Cómo funciona Express Static

### Configuración en server.js:
```javascript
app.use(express.static(path.join(__dirname, '..', 'public')));
```

**Efecto:**
- Carpeta `public/` se sirve como raíz web
- Archivos accesibles directamente por URL
- Sin necesidad de rutas explícitas

**Mapeo de rutas:**
| Archivo | URL |
|---------|-----|
| `public/css/style.css` | `http://localhost:3000/css/style.css` |
| `public/uploads/foto.jpg` | `http://localhost:3000/uploads/foto.jpg` |
| `public/images/logo.png` | `http://localhost:3000/images/logo.png` |

---

## Estructura recomendada completa

```
public/
├── css/
│   ├── style.css          # Estilos personalizados
│   └── admin.css          # Estilos solo para admin (opcional)
│
├── js/
│   ├── dashboard.js       # JavaScript del dashboard (opcional)
│   └── validaciones.js    # Validaciones de formularios (opcional)
│
├── images/
│   ├── logo.png           # Logo del tribunal
│   ├── favicon.ico        # Icono del navegador
│   └── background.jpg     # Imágenes decorativas
│
├── uploads/
│   ├── foto-*.jpg         # Fotos de notificaciones
│   └── .gitkeep           # Mantener carpeta en Git
│
└── fonts/                 # Fuentes personalizadas (opcional)
    └── custom-font.woff2
```

---

## Limpieza de uploads

### Problema:
Las fotos se acumulan y ocupan espacio

### Solución 1: Script manual
```javascript
// scripts_utilidad/limpiar_uploads.js
const fs = require('fs');
const path = require('path');

const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
const files = fs.readdirSync(uploadsDir);

let eliminados = 0;
files.forEach(file => {
  if (file === '.gitkeep') return;
  
  const filePath = path.join(uploadsDir, file);
  const stats = fs.statSync(filePath);
  const dias = (Date.now() - stats.mtimeMs) / (1000 * 60 * 60 * 24);
  
  // Eliminar fotos de más de 90 días
  if (dias > 90) {
    fs.unlinkSync(filePath);
    eliminados++;
  }
});

console.log(`✅ ${eliminados} fotos eliminadas`);
```

**Ejecutar:**
```bash
node scripts_utilidad/limpiar_uploads.js
```

### Solución 2: Limpieza automática al iniciar
```javascript
// En src/0_server.js
const limpiarUploadsAntiguos = () => {
  const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
  // ... código de limpieza
};

// Ejecutar al iniciar servidor
limpiarUploadsAntiguos();
```

---

## Seguridad

### ⚠️ Vulnerabilidades comunes

#### 1. Path Traversal
**Ataque:**
```
POST /notificaciones/crear
foto: "../../config/.env"
```

**Prevención:**
```javascript
// Multer ya previene esto
// Verifica extensiones y tipos MIME
fileFilter: (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Solo imágenes'));
  }
}
```

#### 2. Archivos maliciosos
**Ataque:** Subir archivo .exe disfrazado de .jpg

**Prevención:**
```javascript
// Verificar magic numbers (primeros bytes)
const fileType = require('file-type');

fileFilter: async (req, file, cb) => {
  const type = await fileType.fromBuffer(file.buffer);
  if (type && type.mime.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Archivo no válido'));
  }
}
```

#### 3. Sobrecarga de disco
**Ataque:** Subir muchas fotos grandes

**Prevención:**
```javascript
// Límite por archivo (ya implementado)
limits: { fileSize: 5 * 1024 * 1024 }

// Límite por usuario (adicional)
const uploadCounts = {};
app.post('/notificaciones/crear', (req, res) => {
  const userId = req.session.usuario.id;
  uploadCounts[userId] = (uploadCounts[userId] || 0) + 1;
  
  if (uploadCounts[userId] > 50) {  // 50 fotos por día
    return res.status(429).send('Límite de uploads excedido');
  }
  // ... continuar
});
```

---

## Optimización de imágenes

### Comprimir automáticamente
```bash
npm install sharp
```

```javascript
// En src/0_server.js
const sharp = require('sharp');

app.post('/notificaciones/crear', upload.single('foto'), async (req, res) => {
  if (req.file) {
    const inputPath = req.file.path;
    const outputPath = inputPath.replace(/\.(jpg|jpeg|png)$/i, '-optimized.$1');
    
    await sharp(inputPath)
      .resize(1200, 1200, { fit: 'inside' })  // Max 1200px
      .jpeg({ quality: 80 })                   // Calidad 80%
      .toFile(outputPath);
    
    // Reemplazar archivo original
    fs.unlinkSync(inputPath);
    fs.renameSync(outputPath, inputPath);
  }
  // ... continuar
});
```

---

## CDN y hosting de archivos

Para producción, considerar servicios externos:

### Amazon S3
```javascript
const AWS = require('aws-sdk');
const multerS3 = require('multer-s3');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY
});

const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: 'tribunal-uploads',
    key: function (req, file, cb) {
      cb(null, `foto-${Date.now()}.jpg`);
    }
  })
});
```

### Cloudinary
```javascript
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET
});

// Subir
const result = await cloudinary.uploader.upload(req.file.path);
console.log(result.secure_url);
```

---

## .gitkeep en uploads/

**Propósito:** Mantener carpeta vacía en Git

**Contenido del archivo:**
```
# Este archivo mantiene la carpeta en Git
# Las fotos no se suben al repositorio
```

**.gitignore:**
```gitignore
# Ignorar fotos pero mantener carpeta
public/uploads/*
!public/uploads/.gitkeep
```

---

## Troubleshooting

### Error: "Cannot create directory"
**Causa:** Permisos insuficientes
**Solución:**
```bash
# Windows
icacls public\uploads /grant Users:F

# Linux/Mac
chmod 755 public/uploads
```

### Fotos no se muestran
**Causa:** Ruta incorrecta
**Solución:**
```html
<!-- Correcto -->
<img src="/uploads/foto.jpg">

<!-- Incorrecto -->
<img src="uploads/foto.jpg">
<img src="/public/uploads/foto.jpg">
```

### Error 413: Payload Too Large
**Causa:** Foto muy grande
**Solución:**
```javascript
// Aumentar límite (si es necesario)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
```

### CSS no se aplica
**Causa:** Caché del navegador
**Solución:**
```bash
# Forzar recarga: Ctrl + Shift + R

# O agregar versión al CSS
<link rel="stylesheet" href="/css/style.css?v=2">
```
