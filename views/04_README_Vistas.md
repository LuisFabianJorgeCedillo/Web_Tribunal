# 📂 Guía de la Carpeta `views/`

## Propósito
Contiene las plantillas EJS (Embedded JavaScript) que generan las páginas HTML dinámicas del sistema.

---

## ¿Qué es EJS?

EJS es un motor de plantillas que permite:
- Escribir HTML con variables de JavaScript
- Usar condicionales y bucles
- Reutilizar componentes
- Generar contenido dinámico desde el servidor

**Sintaxis básica:**
```ejs
<%= variable %>           <!-- Imprime variable escapada -->
<%- variable %>           <!-- Imprime HTML sin escapar -->
<% if (condicion) { %>    <!-- JavaScript puro -->
  HTML aquí
<% } %>
```

---

## Archivos en esta carpeta

### `0_login.ejs` - Página de Inicio de Sesión

**Ruta:** `http://localhost:3000/login`

**Cuándo se muestra:**
- Cuando accedes sin estar logueado
- Cuando haces logout
- Cuando la sesión expira

**Variables recibidas del servidor:**
```javascript
{
  error: null | "mensaje de error",
  success: null | "mensaje de éxito"
}
```

**Estructura:**
```html
<!DOCTYPE html>
<html>
<head>
  <!-- Bootstrap 5.3 CDN -->
  <!-- Font Awesome 6.4 -->
  <!-- Google Fonts: Poppins -->
  <!-- Estilos CSS personalizados -->
</head>
<body class="login-body">
  <div class="container">
    <div class="login-container">
      
      <!-- Encabezado -->
      <div class="login-header">
        <i class="fas fa-gavel"></i>
        <h2>Sistema de Notificaciones</h2>
        <p>Tribunal Departamental</p>
      </div>

      <!-- Alertas (si hay error o éxito) -->
      <% if (error) { %>
        <div class="alert alert-danger">
          <i class="fas fa-exclamation-circle"></i>
          <%= error %>
        </div>
      <% } %>

      <!-- Formulario de login -->
      <form action="/login" method="POST">
        <div class="mb-3">
          <label>Correo Electrónico</label>
          <input type="email" name="correo" required>
        </div>
        
        <div class="mb-3">
          <label>Contraseña</label>
          <input type="password" name="password" required>
        </div>

        <button type="submit">
          <i class="fas fa-sign-in-alt"></i> Iniciar Sesión
        </button>
      </form>

    </div>
  </div>
</body>
</html>
```

**Estilos personalizados:**
```css
/* Gradiente animado en el fondo */
.login-body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  animation: gradientShift 15s ease infinite;
}

/* Animación de entrada */
.login-container {
  animation: fadeInUp 0.6s ease-out;
}

/* Efectos hover */
button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.3);
}
```

**Funcionalidades:**
- Validación HTML5 (email y password requeridos)
- Mensajes de error dinámicos
- Diseño responsive (móvil, tablet, desktop)
- Animaciones suaves
- Iconos Font Awesome

**Proceso de login:**
```
1. Usuario ingresa correo y contraseña
   ↓
2. Formulario envía POST a /login
   ↓
3. Servidor valida credenciales
   ↓
4. Si correcto: redirige a /dashboard
   ↓
5. Si incorrecto: recarga login con mensaje de error
```

---

### `1_dashboard.ejs` - Panel Principal

**Ruta:** `http://localhost:3000/dashboard`

**Requiere:** Autenticación (sesión activa)

**Variables recibidas del servidor:**
```javascript
{
  usuario: {
    id: 1,
    correo: "admin@tribunal.com",
    nombre: "Administrador",
    rol: "admin" | "notificador"
  },
  casos: [
    {
      id: 1,
      numero_caso: "2025-001",
      nombre_completo: "Juan Pérez",
      ci: "12345678",
      direccion: "Calle 1",
      tipo_acusacion: "Robo",
      estado: "pendiente" | "notificado" | "no_encontrado",
      asignado_a: 2,
      total_notificaciones: 0
    },
    // ... más casos
  ],
  notificacionesHoy: [
    // notificaciones del día
  ],
  estadisticas: {
    total: 5,
    notificadas: 2,
    no_encontradas: 3
  },
  notificadores: [
    // lista de usuarios con rol "notificador"
  ]
}
```

**Estructura general:**
```html
<!DOCTYPE html>
<html>
<head>
  <!-- Bootstrap 5.3 -->
  <!-- Font Awesome 6.4 -->
  <!-- Estilos personalizados -->
</head>
<body>

  <!-- Navbar -->
  <nav class="navbar">
    <div class="container-fluid">
      <span>👤 <%= usuario.nombre %></span>
      <span class="badge"><%= usuario.rol %></span>
      <a href="/logout">Cerrar Sesión</a>
    </div>
  </nav>

  <div class="container-fluid mt-4">
    
    <!-- Sección para ADMIN -->
    <% if (usuario.rol === 'admin') { %>
      <!-- Botón crear caso -->
      <!-- Tabla de todos los casos -->
      <!-- Botones: editar, eliminar -->
    <% } %>

    <!-- Sección para NOTIFICADOR -->
    <% if (usuario.rol === 'notificador') { %>
      <!-- Tabla de casos asignados -->
      <!-- Botones: registrar notificación -->
    <% } %>

  </div>

  <!-- Modales -->
  <!-- Modal: Crear Caso -->
  <!-- Modal: Editar Caso -->
  <!-- Modal: Registrar Notificación (SI está) -->
  <!-- Modal: Registrar Notificación (NO está) -->

  <!-- JavaScript -->
  <script>
    // Funciones para modales
    // Captura de ubicación GPS
    // Captura automática de hora
    // Validaciones
  </script>

</body>
</html>
```

---

## Vista: ADMINISTRADOR

### Tarjetas de estadísticas
```html
<div class="row mb-4">
  <div class="col-md-4">
    <div class="card stat-card">
      <i class="fas fa-folder-open"></i>
      <h3><%= casos.length %></h3>
      <p>Total de Casos</p>
    </div>
  </div>
  <!-- Más estadísticas -->
</div>
```

### Tabla de casos
```html
<table class="table">
  <thead>
    <tr>
      <th>Caso</th>
      <th>Nombre</th>
      <th>CI</th>
      <th>Tipo</th>
      <th>Estado</th>
      <th>Asignado a</th>
      <th>Acciones</th>
    </tr>
  </thead>
  <tbody>
    <% casos.forEach(caso => { %>
      <tr>
        <td><%= caso.numero_caso %></td>
        <td><%= caso.nombre_completo %></td>
        <td><%= caso.ci %></td>
        <td><%= caso.tipo_acusacion %></td>
        <td>
          <% if (caso.estado === 'pendiente') { %>
            <span class="badge bg-warning">Pendiente</span>
          <% } else if (caso.estado === 'notificado') { %>
            <span class="badge bg-success">Notificado</span>
          <% } else { %>
            <span class="badge bg-danger">No Encontrado</span>
          <% } %>
        </td>
        <td>
          <!-- Nombre del notificador asignado -->
        </td>
        <td>
          <button onclick="editarCaso(<%= caso.id %>)">
            <i class="fas fa-edit"></i> Editar
          </button>
          <a href="/casos/eliminar/<%= caso.id %>" 
             onclick="return confirm('¿Eliminar caso?')">
            <i class="fas fa-trash"></i> Eliminar
          </a>
        </td>
      </tr>
    <% }) %>
  </tbody>
</table>
```

### Modal: Crear Caso
```html
<div class="modal" id="nuevoCasoModal">
  <form action="/casos/crear" method="POST">
    <input type="text" name="numero_caso" placeholder="2025-001" required>
    <input type="text" name="nombre_completo" required>
    <input type="text" name="ci" required>
    <textarea name="direccion" required></textarea>
    <select name="tipo_acusacion" required>
      <option value="Robo">Robo</option>
      <option value="Estafa">Estafa</option>
      <!-- más opciones -->
    </select>
    <select name="asignado_a" required>
      <% notificadores.forEach(n => { %>
        <option value="<%= n.id %>"><%= n.nombre %></option>
      <% }) %>
    </select>
    <button type="submit">Crear Caso</button>
  </form>
</div>
```

---

## Vista: NOTIFICADOR

### Tabla de casos asignados
```html
<table class="table">
  <thead>
    <tr>
      <th>Caso</th>
      <th>Nombre</th>
      <th>CI</th>
      <th>Dirección</th>
      <th>Estado</th>
      <th>Acción</th>
    </tr>
  </thead>
  <tbody>
    <% casos.forEach(caso => { %>
      <tr>
        <td><%= caso.numero_caso %></td>
        <td><%= caso.nombre_completo %></td>
        <td><%= caso.ci %></td>
        <td><%= caso.direccion %></td>
        <td>
          <!-- Badge de estado -->
          <% if (caso.total_notificaciones > 0) { %>
            ✅ Completado
          <% } else { %>
            ⏳ Pendiente
          <% } %>
        </td>
        <td>
          <% if (caso.total_notificaciones === 0) { %>
            <button onclick="mostrarOpcionesNotificacion(<%= caso.id %>)">
              📝 Registrar Notificación
            </button>
          <% } else { %>
            <span class="badge bg-success">✓ Notificado</span>
          <% } %>
        </td>
      </tr>
    <% }) %>
  </tbody>
</table>
```

### Modal: Opciones de Notificación
```html
<div class="modal" id="opcionesModal">
  <h5>¿Se encontró a la persona?</h5>
  <button onclick="mostrarFormularioEncontrada(<%= caso.id %>)">
    ✅ SI está
  </button>
  <button onclick="mostrarFormularioNoEncontrada(<%= caso.id %>)">
    ❌ NO está
  </button>
</div>
```

---

## Formularios de Notificación

### Formulario: "SI está"
```html
<form action="/notificaciones/crear" method="POST">
  <input type="hidden" name="caso_id" value="...">
  <input type="hidden" name="persona_encontrada" value="si">
  
  <!-- Hora (auto) -->
  <input type="text" name="hora" readonly>
  
  <!-- Ubicación GPS (auto) -->
  <input type="text" name="ubicacion" readonly>
  
  <!-- Observaciones -->
  <textarea name="observaciones"></textarea>
  
  <button type="submit">Registrar</button>
</form>
```

### Formulario: "NO está"
```html
<form action="/notificaciones/crear" method="POST" enctype="multipart/form-data">
  <input type="hidden" name="caso_id" value="...">
  <input type="hidden" name="persona_encontrada" value="no">
  
  <!-- Hora (auto) -->
  <input type="text" name="hora" readonly>
  
  <!-- Ubicación GPS (auto) -->
  <input type="text" name="ubicacion" readonly>
  
  <!-- Foto -->
  <input type="file" name="foto" accept="image/*" capture="camera">
  
  <!-- Observaciones -->
  <textarea name="observaciones"></textarea>
  
  <!-- Motivo de ausencia -->
  <select name="motivo_ausencia">
    <option value="No se encontró a nadie">No se encontró a nadie</option>
    <option value="Viaje">Viaje</option>
    <option value="Domicilio cerrado">Domicilio cerrado</option>
    <option value="Dirección incorrecta">Dirección incorrecta</option>
    <option value="Otro">Otro</option>
  </select>
  
  <!-- Celular 1 (obligatorio) -->
  <input type="tel" name="celular1" 
         pattern="[0-9]{8}" maxlength="8" required>
  
  <!-- Celular 2 (opcional) -->
  <input type="tel" name="celular2" 
         pattern="[0-9]{8}" maxlength="8">
  
  <button type="submit">Registrar y Enviar WhatsApp</button>
</form>
```

---

## JavaScript incluido

### Captura automática de hora
```javascript
function registrarHoraYUbicacion() {
  // Hora actual
  const ahora = new Date();
  const hora = ahora.toLocaleString('es-BO');
  document.querySelector('[name="hora"]').value = hora;
  
  // Ubicación GPS
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const ubicacion = `${lat}, ${lng}`;
      document.querySelector('[name="ubicacion"]').value = ubicacion;
    });
  }
}
```

### Mostrar formularios condicionales
```javascript
function mostrarFormularioEncontrada(casoId) {
  document.getElementById('encontradaModal').style.display = 'block';
  document.querySelector('[name="caso_id"]').value = casoId;
  registrarHoraYUbicacion();
}

function mostrarFormularioNoEncontrada(casoId) {
  document.getElementById('noEncontradaModal').style.display = 'block';
  document.querySelector('[name="caso_id"]').value = casoId;
  registrarHoraYUbicacion();
}
```

### Limpiar formularios
```javascript
function limpiarFormulario() {
  document.querySelector('[name="observaciones"]').value = '';
  document.querySelector('[name="motivo_ausencia"]').value = '';
  document.querySelector('[name="celular1"]').value = '';
  document.querySelector('[name="celular2"]').value = '';
  document.querySelector('[name="foto"]').value = '';
}
```

---

## Estilos CSS personalizados

```css
/* Gradientes en cards */
.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

/* Badges de estado */
.badge.bg-warning { background: #ffc107; }
.badge.bg-success { background: #28a745; }
.badge.bg-danger { background: #dc3545; }

/* Animaciones */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.card {
  animation: fadeIn 0.5s ease-out;
}

/* Responsive */
@media (max-width: 768px) {
  .table { font-size: 0.85rem; }
  .btn { padding: 0.4rem 0.8rem; }
}
```

---

## Flujo de usuario

### Admin:
```
1. Login → Dashboard
2. Ve tabla con todos los casos
3. Click "Crear Nuevo Caso"
4. Completa formulario
5. Selecciona notificador asignado
6. Click "Guardar"
7. Caso aparece en la tabla
```

### Notificador:
```
1. Login → Dashboard
2. Ve casos asignados
3. Click "Registrar Notificación"
4. Selecciona: ¿SI está o NO está?
5a. SI está:
    - Automático: hora + ubicación
    - Escribe: observaciones
    - Envía formulario
5b. NO está:
    - Automático: hora + ubicación
    - Sube: foto
    - Escribe: observaciones, motivo
    - Ingresa: celular1 (obligatorio), celular2 (opcional)
    - Envía formulario
    - Sistema envía WhatsApp automáticamente
6. Dashboard actualiza estado del caso
```

---

## Cómo modificar

### Agregar nuevo campo al formulario de caso
1. Editar modal en `1_dashboard.ejs`
2. Agregar input:
```html
<input type="text" name="nuevo_campo" required>
```
3. Actualizar `src/0_server.js` - POST /casos/crear
4. Actualizar `src/1_db.js` - función crearCaso()

### Cambiar opciones de "Tipo de Acusación"
**Buscar:** línea ~430 en `1_dashboard.ejs`
```html
<select name="tipo_acusacion">
  <option value="Tu nueva opción">Tu nueva opción</option>
</select>
```

### Agregar nuevo estado a los casos
1. Actualizar badges en tabla (línea ~250)
2. Agregar nueva condición:
```html
<% } else if (caso.estado === 'nuevo_estado') { %>
  <span class="badge bg-info">Nuevo Estado</span>
<% } %>
```

---

## Permisos y seguridad

**Implementado:**
- ✅ Autenticación requerida para todas las vistas
- ✅ Verificación de rol (admin vs notificador)
- ✅ Formularios con CSRF protection (sesión)
- ✅ Validación de campos obligatorios
- ✅ Límite de tamaño de archivos (5MB)
- ✅ Solo imágenes permitidas en fotos

**Rutas protegidas:**
- `/dashboard` - Requiere: login
- `/casos/crear` - Requiere: login + rol admin
- `/casos/editar` - Requiere: login + rol admin
- `/casos/eliminar/:id` - Requiere: login + rol admin
- `/notificaciones/crear` - Requiere: login

---

## Troubleshooting

### No se muestran los datos
**Causa:** Variables no definidas
**Solución:** Verificar que el servidor envía todas las variables requeridas

### Error 404 en CSS/JS
**Causa:** Ruta incorrecta a archivos estáticos
**Solución:** Verificar `public/` configurado en server.js

### Formulario no se envía
**Causa:** Validación HTML5 bloqueando
**Solución:** Verificar campos `required` completados

### GPS no funciona
**Causa:** HTTPS requerido o permisos denegados
**Solución:** Permitir ubicación en el navegador
