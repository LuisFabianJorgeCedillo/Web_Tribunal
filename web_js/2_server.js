const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const bcrypt = require('bcrypt');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

// Configuración
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuración de sesiones
app.use(session({
  store: new SQLiteStore({ db: 'sessions.db' }),
  secret: 'tribunal-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 8, // 8 horas
    httpOnly: true
  }
}));

// Middleware de autenticación
const requireAuth = (req, res, next) => {
  if (req.session.usuario) {
    next();
  } else {
    res.redirect('/login');
  }
};

// Middleware para verificar rol de administrador
const requireAdmin = (req, res, next) => {
  if (req.session.usuario && req.session.usuario.rol === 'admin') {
    next();
  } else {
    res.status(403).send('Acceso denegado. Solo administradores.');
  }
};

// RUTAS

// Ruta principal - redirige al dashboard o login
app.get('/', (req, res) => {
  if (req.session.usuario) {
    res.redirect('/dashboard');
  } else {
    res.redirect('/login');
  }
});

// Login GET
app.get('/login', (req, res) => {
  if (req.session.usuario) {
    return res.redirect('/dashboard');
  }
  res.render('login', { error: null, success: null });
});

// Login POST
app.post('/login', async (req, res) => {
  const { correo, password } = req.body;

  try {
    const usuario = await db.buscarUsuarioPorCorreo(correo);

    if (!usuario) {
      return res.render('login', { 
        error: 'Correo o contraseña incorrectos', 
        success: null 
      });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password);

    if (!passwordValido) {
      return res.render('login', { 
        error: 'Correo o contraseña incorrectos', 
        success: null 
      });
    }

    // Guardar usuario en sesión
    req.session.usuario = {
      id: usuario.id,
      correo: usuario.correo,
      nombre: usuario.nombre,
      rol: usuario.rol
    };

    res.redirect('/dashboard');

  } catch (error) {
    console.error('Error en login:', error);
    res.render('login', { 
      error: 'Error en el servidor. Intenta de nuevo.', 
      success: null 
    });
  }
});

// Dashboard
app.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const usuario = req.session.usuario;
    
    // Obtener casos según el rol
    let casos;
    if (usuario.rol === 'admin') {
      casos = await db.obtenerTodosCasos();
    } else {
      casos = await db.obtenerCasosPorUsuario(usuario.id);
    }

    // Obtener notificaciones del día
    const notificacionesHoy = await db.obtenerNotificacionesHoy();
    
    // Obtener estadísticas
    const estadisticas = await db.obtenerEstadisticasHoy();
    
    // Obtener todos los notificadores (solo para admin)
    let notificadores = [];
    if (usuario.rol === 'admin') {
      const todosUsuarios = await db.obtenerTodosUsuarios();
      notificadores = todosUsuarios.filter(u => u.rol === 'notificador');
    }

    res.render('dashboard', {
      usuario,
      casos,
      notificacionesHoy,
      estadisticas,
      notificadores
    });

  } catch (error) {
    console.error('Error en dashboard:', error);
    res.status(500).send('Error al cargar el dashboard');
  }
});

// Crear nuevo caso (solo admin)
app.post('/casos/crear', requireAuth, requireAdmin, async (req, res) => {
  const { numero_caso, nombre_completo, ci, direccion, tipo_acusacion, asignado_a } = req.body;

  try {
    await db.crearCaso(
      numero_caso,
      nombre_completo,
      ci,
      direccion,
      tipo_acusacion,
      asignado_a || null
    );
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error al crear caso:', error);
    res.status(500).send('Error al crear el caso');
  }
});

// Editar caso (solo admin)
app.post('/casos/editar', requireAuth, requireAdmin, async (req, res) => {
  const { caso_id, numero_caso, nombre_completo, ci, direccion, tipo_acusacion, asignado_a } = req.body;

  try {
    await db.editarCaso(
      caso_id,
      numero_caso,
      nombre_completo,
      ci,
      direccion,
      tipo_acusacion,
      asignado_a || null
    );
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error al editar caso:', error);
    res.status(500).send('Error al editar el caso');
  }
});

// Eliminar caso (solo admin)
app.get('/casos/eliminar/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    await db.eliminarCaso(req.params.id);
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error al eliminar caso:', error);
    res.status(500).send('Error al eliminar el caso');
  }
});

// Registrar notificación
app.post('/notificaciones/crear', requireAuth, async (req, res) => {
  const { 
    caso_id, 
    persona_encontrada, 
    hora, 
    observaciones,
    motivo_ausencia,
    numero_intentos
  } = req.body;

  try {
    // Crear la notificación
    await db.crearNotificacion(
      caso_id,
      persona_encontrada,
      hora,
      observaciones || null,
      motivo_ausencia || null,
      numero_intentos || null,
      req.session.usuario.id
    );

    // Actualizar estado del caso
    if (persona_encontrada === 'si') {
      await db.actualizarEstadoCaso(caso_id, 'notificado');
    } else {
      await db.actualizarEstadoCaso(caso_id, 'no_encontrado');
    }

    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error al registrar notificación:', error);
    res.status(500).send('Error al registrar la notificación');
  }
});

// Ver detalle de caso
app.get('/casos/:id', requireAuth, async (req, res) => {
  try {
    const caso = await db.obtenerCasoPorId(req.params.id);
    const notificaciones = await db.obtenerNotificacionesPorCaso(req.params.id);
    
    res.render('detalle-caso', {
      usuario: req.session.usuario,
      caso,
      notificaciones
    });
  } catch (error) {
    console.error('Error al cargar caso:', error);
    res.status(500).send('Error al cargar el caso');
  }
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error al cerrar sesión:', err);
    }
    res.redirect('/login');
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📋 Sistema de Notificaciones - Tribunal Departamental`);
});
