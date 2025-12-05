require('dotenv').config({ path: './config/.env' });
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const bcrypt = require('bcrypt');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const db = require('./1_db');
const { enviarNotificacionWhatsApp, verificarNumeroWhatsApp, verificarEstadoMensaje } = require('./2_whatsapp');
const { enviarNotificacionSMS, validarFormatoCelular } = require('./4_sms');
const { enviarNotificacionEmail, validarFormatoEmail } = require('./3_gmail');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar multer para guardar fotos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '..', 'public', 'uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: async function (req, file, cb) {
    try {
      // Obtener información del caso
      const caso = await db.obtenerCasoPorId(req.body.caso_id);
      const numeroCaso = caso ? caso.numero_caso.replace(/[^a-zA-Z0-9]/g, '_') : 'caso';
      const fecha = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const hora = new Date().toTimeString().split(' ')[0].replace(/:/g, '-'); // HH-MM-SS
      
      // Formato: Caso_123_2024-12-04_14-30-25.jpg
      const nombreArchivo = `Caso_${numeroCaso}_${fecha}_${hora}${path.extname(file.originalname)}`;
      cb(null, nombreArchivo);
    } catch (error) {
      // Si falla, usar nombre por defecto
      const uniqueSuffix = Date.now();
      cb(null, 'foto-' + uniqueSuffix + path.extname(file.originalname));
    }
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB máximo
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes'));
    }
  }
});

// Configuración
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/img', express.static(path.join(__dirname, '..', 'img')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuración de sesiones
app.use(session({
  store: new SQLiteStore({ db: '0_sessions.db', dir: './bd_web' }),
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
  res.render('0_login', { error: null, success: null });
});

// Login POST
app.post('/login', async (req, res) => {
  const { correo, password } = req.body;

  try {
    const usuario = await db.buscarUsuarioPorCorreo(correo);

    if (!usuario) {
      return res.render('0_login', { 
        error: 'Correo o contraseña incorrectos', 
        success: null 
      });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password);

    if (!passwordValido) {
      return res.render('0_login', { 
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

    // Obtener resultados de WhatsApp y SMS si existen
    const whatsappResult = req.session.whatsappResult || null;
    const smsResult = req.session.smsResult || null;
    
    // Limpiar los resultados de la sesión después de mostrarlos
    if (whatsappResult) {
      delete req.session.whatsappResult;
    }
    if (smsResult) {
      delete req.session.smsResult;
    }

    // Renderizar dashboard según el rol
    if (usuario.rol === 'admin') {
      res.render('dashboard_administrador', {
        usuario,
        casos,
        notificacionesHoy,
        estadisticas,
        notificadores,
        whatsappResult,
        smsResult
      });
    } else {
      res.render('dashboard_notificador', {
        usuario,
        casos,
        notificacionesHoy,
        estadisticas,
        whatsappResult,
        smsResult
      });
    }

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
    
    // Verificar si es un error de duplicado
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).send(`
        <html>
          <head>
            <meta charset="UTF-8">
            <title>Error</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
          </head>
          <body class="bg-light">
            <div class="container mt-5">
              <div class="alert alert-danger">
                <h4 class="alert-heading"><i class="fas fa-exclamation-triangle"></i> Error al crear caso</h4>
                <p>Ya existe un caso con el número <strong>${numero_caso}</strong>.</p>
                <p>Por favor, usa un número de caso diferente.</p>
                <hr>
                <a href="/dashboard" class="btn btn-primary">Volver al Dashboard</a>
              </div>
            </div>
          </body>
        </html>
      `);
    }
    
    // Otro tipo de error
    res.status(500).send(`
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Error</title>
          <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
        </head>
        <body class="bg-light">
          <div class="container mt-5">
            <div class="alert alert-danger">
              <h4 class="alert-heading"><i class="fas fa-exclamation-triangle"></i> Error al crear caso</h4>
              <p>Ocurrió un error al intentar crear el caso. Por favor, verifica que todos los campos estén llenos correctamente.</p>
              <hr>
              <a href="/dashboard" class="btn btn-primary">Volver al Dashboard</a>
            </div>
          </div>
        </body>
      </html>
    `);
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

// Verificar estado de mensaje WhatsApp (individual)
app.post('/whatsapp/verificar-estado', requireAuth, async (req, res) => {
  const { messageId, notificacionId } = req.body;
  
  try {
    console.log(`🔍 Verificando estado de mensaje WhatsApp: ${messageId}`);
    
    const resultado = await verificarEstadoMensaje(messageId);
    
    if (resultado.success) {
      // Actualizar estado en la base de datos
      await db.actualizarEstadoMensajePorNotificacion(
        notificacionId,
        'whatsapp',
        resultado.estadoLegible,
        resultado.descripcion
      );
      
      res.json({
        success: true,
        estado: resultado.estadoLegible,
        descripcion: resultado.descripcion,
        timestamp: resultado.timestamp
      });
    } else {
      res.json({
        success: false,
        error: resultado.error
      });
    }
    
  } catch (error) {
    console.error('❌ Error al verificar estado:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

// Verificar múltiples estados de WhatsApp (para auto-verificación)
app.post('/whatsapp/verificar-estados-pendientes', requireAuth, async (req, res) => {
  try {
    // Obtener todos los mensajes de WhatsApp de hoy que no estén en estado "leido"
    const mensajesPendientes = await db.obtenerMensajesWhatsAppPendientes();
    
    console.log(`🔍 Auto-verificando ${mensajesPendientes.length} mensajes de WhatsApp pendientes`);
    
    const resultados = [];
    
    for (const mensaje of mensajesPendientes) {
      if (mensaje.message_id) {
        const resultado = await verificarEstadoMensaje(mensaje.message_id);
        
        // Solo actualizar si el estado cambió Y no tiene bandera noChange
        if (resultado.success && !resultado.noChange && resultado.estadoLegible !== mensaje.estado) {
          await db.actualizarEstadoMensajePorNotificacion(
            mensaje.notificacion_id,
            'whatsapp',
            resultado.estadoLegible,
            resultado.descripcion
          );
          
          resultados.push({
            notificacionId: mensaje.notificacion_id,
            estadoAnterior: mensaje.estado,
            estadoNuevo: resultado.estadoLegible,
            actualizado: true
          });
        }
      }
    }
    
    res.json({
      success: true,
      verificados: mensajesPendientes.length,
      actualizados: resultados.length,
      resultados
    });
    
  } catch (error) {
    console.error('❌ Error al verificar estados pendientes:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

// Marcar estado de WhatsApp manualmente
app.post('/whatsapp/marcar-estado-manual', requireAuth, async (req, res) => {
  const { notificacionId, estado } = req.body;
  
  try {
    console.log(`✏️ Marcando mensaje como "${estado}" manualmente (Notificación #${notificacionId})`);
    
    let descripcion = '';
    if (estado === 'entregado') {
      descripcion = 'Confirmado manualmente - Entregado';
    } else if (estado === 'leido') {
      descripcion = 'Confirmado manualmente - Leído';
    }
    
    await db.actualizarEstadoMensajePorNotificacion(
      notificacionId,
      'whatsapp',
      estado,
      descripcion
    );
    
    res.json({
      success: true,
      estado,
      descripcion
    });
    
  } catch (error) {
    console.error('❌ Error al marcar estado manual:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

// Marcar email como leído manualmente
app.post('/email/marcar-como-leido', requireAuth, async (req, res) => {
  const { notificacionId } = req.body;
  
  try {
    console.log(`✏️ Marcando email como leído manualmente (Notificación #${notificacionId})`);
    
    await db.actualizarEstadoMensajePorNotificacion(
      notificacionId,
      'email',
      'leido',
      'Confirmado manualmente - Leído'
    );
    
    res.json({
      success: true,
      estado: 'leido'
    });
    
  } catch (error) {
    console.error('❌ Error al marcar email como leído:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

// Registrar notificación
app.post('/notificaciones/crear', requireAuth, upload.single('foto'), async (req, res) => {
  const { 
    caso_id, 
    persona_encontrada, 
    hora,
    ubicacion,
    observaciones,
    motivo_ausencia,
    celular1,
    celular2,
    email,
    celular
  } = req.body;

  try {
    // Ruta de la foto (si se subió)
    const fotoPath = req.file ? `/uploads/${req.file.filename}` : null;

    // Crear la notificación
    const notificacionId = await db.crearNotificacion(
      caso_id,
      persona_encontrada,
      hora,
      ubicacion || null,
      fotoPath,
      observaciones || null,
      motivo_ausencia || null,
      celular1 || null,
      celular2 || null,
      email || null,
      celular || null,
      req.session.usuario.id
    );

    // Actualizar estado del caso
    if (persona_encontrada === 'si') {
      await db.actualizarEstadoCaso(caso_id, 'notificado');
    } else {
      await db.actualizarEstadoCaso(caso_id, 'no_encontrado');
      
      // Obtener información completa de la notificación
      const notificacion = await db.obtenerUltimaNotificacionPorCaso(caso_id);
      
      // Enviar WhatsApp directamente si hay números de celular
      if (notificacion.celular1 || notificacion.celular2) {
        try {
          console.log('📤 Enviando notificación WhatsApp:', notificacion.numero_caso);
          console.log('📞 Celulares:', notificacion.celular1, notificacion.celular2 || 'sin 2do número');
          
          const resultado = await enviarNotificacionWhatsApp(notificacion);
          
          // Guardar estado de cada mensaje enviado (inicialmente "sin_confirmar")
          for (const res of resultado.resultados) {
            const estado = res.success ? 'sin_confirmar' : 'error';
            await db.guardarEstadoMensaje(
              notificacionId,
              'whatsapp',
              res.celular,
              estado,
              res.messageId || null,
              res.error || null
            );
          }
          
          if (resultado.success) {
            console.log('✅ WhatsApp enviado correctamente');
            console.log(`   ✓ ${resultado.exitosos}/${resultado.total} mensajes enviados`);
          } else {
            console.log('⚠️ Error al enviar WhatsApp');
            console.log(`   ✓ Exitosos: ${resultado.exitosos}`);
            console.log(`   ✗ Fallidos: ${resultado.fallidos}`);
            
            // Mostrar números inválidos
            if (resultado.numerosInvalidos && resultado.numerosInvalidos.length > 0) {
              console.log('   ⚠️ Números NO encontrados en WhatsApp:');
              resultado.numerosInvalidos.forEach(num => {
                console.log(`      ❌ ${num.phoneNumber}: ${num.error}`);
              });
            }
          }
          
          // Guardar resultado en la sesión para mostrarlo en el dashboard
          req.session.whatsappResult = {
            success: resultado.success,
            exitosos: resultado.exitosos,
            fallidos: resultado.fallidos,
            total: resultado.total,
            numerosInvalidos: resultado.numerosInvalidos
          };
          
        } catch (error) {
          console.log('⚠️ Error al enviar WhatsApp:', error.message);
        }
      } else {
        console.log('ℹ️ No hay números de celular para enviar WhatsApp');
      }
      
      // Enviar SMS si se proporcionó número celular (sin WhatsApp)
      if (notificacion.celular) {
        try {
          console.log('📲 Enviando notificación por SMS:', notificacion.celular);
          
          const resultadoSMS = await enviarNotificacionSMS(notificacion);
          
          // Guardar estado del SMS
          const estadoSMS = resultadoSMS.success ? 'entregado' : 'error';
          await db.guardarEstadoMensaje(
            notificacionId,
            'sms',
            notificacion.celular,
            estadoSMS,
            resultadoSMS.messageId || null,
            resultadoSMS.error || null
          );
          
          if (resultadoSMS.success) {
            console.log('✅ SMS enviado correctamente');
            console.log(`   ✓ ${resultadoSMS.exitosos}/${resultadoSMS.total} mensajes enviados`);
            if (resultadoSMS.costoTotal > 0) {
              console.log(`   💰 Costo total: $${resultadoSMS.costoTotal.toFixed(4)} USD`);
            }
          } else {
            console.log('⚠️ Error al enviar SMS');
            console.log(`   ✗ Error: ${resultadoSMS.error || 'Error desconocido'}`);
            
            if (resultadoSMS.configuracionRequerida) {
              console.log('   ⚠️ Twilio no configurado - Agrega las credenciales en .env');
            }
            if (resultadoSMS.numerosInvalidos && resultadoSMS.numerosInvalidos.length > 0) {
              console.log('   ⚠️ Números inválidos:');
              resultadoSMS.numerosInvalidos.forEach(num => {
                console.log(`      ❌ ${num.to}: ${num.error}`);
              });
            }
          }
          
          // Guardar resultado en la sesión
          req.session.smsResult = {
            success: resultadoSMS.success,
            exitosos: resultadoSMS.exitosos,
            fallidos: resultadoSMS.fallidos,
            total: resultadoSMS.total,
            costoTotal: resultadoSMS.costoTotal,
            configuracionRequerida: resultadoSMS.configuracionRequerida,
            numerosInvalidos: resultadoSMS.numerosInvalidos
          };
          
        } catch (error) {
          console.log('⚠️ Error al enviar SMS:', error.message);
          req.session.smsResult = {
            success: false,
            error: error.message
          };
        }
      } else {
        console.log('ℹ️ No hay celular para enviar SMS');
      }

      // Enviar Email si se proporcionó correo electrónico
      if (notificacion.email) {
        try {
          console.log('📧 Enviando notificación por Gmail:', notificacion.email);
          
          const resultadoEmail = await enviarNotificacionEmail(notificacion);
          
          // Guardar estado del Email
          const estadoEmail = resultadoEmail.success ? 'entregado' : 'error';
          await db.guardarEstadoMensaje(
            notificacionId,
            'email',
            notificacion.email,
            estadoEmail,
            resultadoEmail.messageId || null,
            resultadoEmail.error || null
          );
          
          if (resultadoEmail.success) {
            console.log('✅ Email enviado correctamente');
            console.log(`   ✓ Destinatario: ${resultadoEmail.email}`);
            console.log(`   📬 Message ID: ${resultadoEmail.messageId}`);
          } else {
            console.log('⚠️ Error al enviar Email');
            console.log(`   ✗ Error: ${resultadoEmail.error || 'Error desconocido'}`);
            
            if (resultadoEmail.configuracionRequerida) {
              console.log('   ⚠️ Gmail no configurado - Agrega las credenciales en .env');
            }
          }
          
          // Guardar resultado en la sesión
          req.session.emailResult = {
            success: resultadoEmail.success,
            enviados: resultadoEmail.enviados,
            total: resultadoEmail.total,
            email: resultadoEmail.email,
            error: resultadoEmail.error,
            configuracionRequerida: resultadoEmail.configuracionRequerida
          };
          
        } catch (error) {
          console.log('⚠️ Error al enviar Email:', error.message);
          req.session.emailResult = {
            success: false,
            error: error.message
          };
        }
      } else {
        console.log('ℹ️ No hay email para enviar Gmail');
      }
      
      // Intentar enviar a n8n también (opcional, para backup/registro)
      try {
        const n8nWebhookUrl = 'https://fabianyorch.app.n8n.cloud/webhook-test/88a3172b-2046-4c90-84e6-d98baf80a310';
        
        const response = await fetch(n8nWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(notificacion)
        });
        
        if (response.ok) {
          console.log('✅ Datos enviados a n8n para registro');
        }
      } catch (error) {
        // No es crítico si n8n falla
        console.log('ℹ️ n8n no disponible (no afecta el funcionamiento)');
      }
    }

    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error al registrar notificación:', error);
    res.status(500).send('Error al registrar la notificación');
  }
});

// Editar notificación existente
app.post('/notificaciones/editar', requireAuth, async (req, res) => {
  try {
    const { id, persona_encontrada, celular1, celular2, celular, observaciones, motivo_ausencia } = req.body;
    
    console.log('📝 Editando notificación ID:', id);
    
    // Actualizar notificación en la base de datos
    await db.actualizarNotificacion(id, {
      persona_encontrada,
      celular1: celular1 || null,
      celular2: celular2 || null,
      celular: celular || null,
      observaciones: observaciones || null,
      motivo_ausencia: motivo_ausencia || null
    });
    
    console.log('✅ Notificación actualizada correctamente');
    
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error al editar notificación:', error);
    res.status(500).send('Error al editar la notificación');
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

// API para verificar estado de SMS manualmente
app.post('/api/verificar-estado-sms', requireAuth, async (req, res) => {
  const { messageId, notifId } = req.body;
  
  console.log('🔍 Verificando estado de SMS:', messageId);
  
  try {
    // Hacer petición a Vonage para obtener estado del mensaje
    const VONAGE_API_KEY = process.env.VONAGE_API_KEY;
    const VONAGE_API_SECRET = process.env.VONAGE_API_SECRET;
    
    if (!VONAGE_API_KEY || !VONAGE_API_SECRET) {
      return res.json({ success: false, error: 'Credenciales de Vonage no configuradas' });
    }
    
    // Consultar estado actual en base de datos
    const mensajesAnteriores = await new Promise((resolve, reject) => {
      db.db.all(
        'SELECT * FROM mensajes_estado WHERE message_id = ? AND tipo = "sms"',
        [messageId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
    
    const estadoAnterior = mensajesAnteriores.length > 0 ? mensajesAnteriores[0].estado : 'desconocido';
    console.log('📋 Estado anterior en BD:', estadoAnterior);
    
    // Consultar estado del mensaje en Vonage
    const url = `https://rest.nexmo.com/search/message?api_key=${VONAGE_API_KEY}&api_secret=${VONAGE_API_SECRET}&id=${messageId}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    console.log('📊 Respuesta Vonage:', JSON.stringify(data, null, 2));
    
    if (data.status) {
      let nuevoEstado = 'enviando';
      let estadoTexto = '';
      
      // Mapear estados de Vonage a nuestro sistema
      if (data.status === 'delivered') {
        nuevoEstado = 'entregado';
        estadoTexto = '✅ SMS entregado exitosamente al celular';
      } else if (data.status === 'failed' || data.status === 'expired' || data.status === 'rejected') {
        nuevoEstado = 'error';
        estadoTexto = `❌ Error: ${data.status}`;
        if (data['error-text']) {
          estadoTexto += ` - ${data['error-text']}`;
        }
      } else if (data.status === 'accepted') {
        nuevoEstado = 'enviando';
        estadoTexto = '📤 SMS aceptado por Vonage, en proceso de envío';
      } else if (data.status === 'buffered') {
        nuevoEstado = 'enviando';
        estadoTexto = '⏳ SMS en espera (celular apagado o sin señal)';
      } else if (data.status === 'unknown') {
        nuevoEstado = 'enviando';
        estadoTexto = '❓ Estado desconocido, SMS puede estar en tránsito';
      } else {
        nuevoEstado = data.status;
        estadoTexto = `ℹ️ Estado: ${data.status}`;
      }
      
      console.log(`🔄 Cambio de estado: ${estadoAnterior} → ${nuevoEstado}`);
      
      // Actualizar en base de datos
      if (mensajesAnteriores.length > 0) {
        await db.actualizarEstadoMensaje(
          mensajesAnteriores[0].id, 
          nuevoEstado, 
          data['err-code'] ? `Error ${data['err-code']}: ${data['error-text'] || ''}` : null
        );
        console.log('✅ Estado actualizado en base de datos');
      } else {
        console.log('⚠️ No se encontró mensaje en BD con ID:', messageId);
      }
      
      res.json({ 
        success: true, 
        status: estadoTexto, 
        rawStatus: data.status,
        estadoAnterior: estadoAnterior,
        estadoNuevo: nuevoEstado,
        detalles: data
      });
    } else if (data.error_text) {
      console.log('❌ Error de Vonage:', data.error_text);
      res.json({ success: false, error: `Vonage: ${data.error_text}` });
    } else {
      console.log('❌ Respuesta inesperada de Vonage');
      res.json({ success: false, error: 'No se pudo obtener el estado del mensaje', detalles: data });
    }
  } catch (error) {
    console.error('❌ Error verificando estado SMS:', error);
    res.json({ success: false, error: error.message });
  }
});

// API para verificar número de WhatsApp
app.post('/api/verificar-whatsapp', requireAuth, async (req, res) => {
  const { celular } = req.body;
  
  console.log('🔍 Solicitud de verificación para:', celular);
  
  if (!celular || celular.length !== 8) {
    console.log('❌ Número inválido:', celular);
    return res.json({ 
      exists: false, 
      error: 'Número inválido - debe tener 8 dígitos' 
    });
  }
  
  try {
    const resultado = await verificarNumeroWhatsApp(celular);
    console.log('✅ Resultado verificación:', resultado);
    res.json(resultado);
  } catch (error) {
    console.error('❌ Error al verificar WhatsApp:', error.message);
    res.json({ 
      exists: false, 
      error: 'Error al verificar número: ' + error.message 
    });
  }
});

// API para n8n - Obtener notificaciones no encontradas
app.get('/api/notificaciones/no-encontradas', async (req, res) => {
  try {
    const notificaciones = await db.obtenerNotificacionesNoEncontradas();
    res.json(notificaciones);
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    res.status(500).json({ error: 'Error al obtener notificaciones' });
  }
});

// Webhook para n8n - Recibir notificación cuando se crea una "no encontrada"
app.post('/webhook/notificacion-no-encontrada', express.json(), async (req, res) => {
  try {
    const { caso_id } = req.body;
    
    // Obtener información completa del caso y la notificación
    const notificacion = await db.obtenerUltimaNotificacionPorCaso(caso_id);
    
    res.json({
      success: true,
      data: notificacion
    });
  } catch (error) {
    console.error('Error en webhook:', error);
    res.status(500).json({ error: 'Error en webhook' });
  }
});

// Webhook para recibir estado de entrega de SMS (Vonage)
// Soporta GET y POST
const procesarWebhookSMS = async (datos) => {
  try {
    console.log('📨 Webhook SMS recibido:', datos);
    
    const { status, 'message-id': messageId, to, 'err-code': errorCode, msisdn } = datos;
    const numeroDestino = to || msisdn;
    
    // Buscar el mensaje en la base de datos por messageId
    const mensajes = await new Promise((resolve, reject) => {
      db.db.all(
        'SELECT * FROM mensajes_estado WHERE mensaje_id = ? AND tipo = "sms"',
        [messageId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
    
    if (mensajes.length > 0) {
      const mensaje = mensajes[0];
      
      // Mapear estado de Vonage a nuestro sistema
      let nuevoEstado = 'enviando';
      let errorTexto = null;
      
      if (status === 'delivered') {
        nuevoEstado = 'entregado';
        errorTexto = '✅ Celular ENCENDIDO - Mensaje entregado';
        console.log(`✅ SMS ${messageId} entregado a ${numeroDestino} - CELULAR ENCENDIDO`);
      } else if (status === 'buffered') {
        nuevoEstado = 'enviando';
        errorTexto = '⏳ Celular APAGADO o sin señal - En cola de espera';
        console.log(`📴 SMS ${messageId} a ${numeroDestino} - CELULAR APAGADO (en cola)`);
      } else if (status === 'accepted') {
        nuevoEstado = 'enviando';
        errorTexto = '📤 SMS aceptado por operadora';
        console.log(`⏳ SMS ${messageId} en tránsito a ${numeroDestino}`);
      } else if (status === 'expired') {
        nuevoEstado = 'error';
        errorTexto = '❌ Celular APAGADO por más de 48 horas - Mensaje expirado';
        console.log(`❌ SMS ${messageId} expiró - CELULAR APAGADO >48h`);
      } else if (status === 'failed' || status === 'rejected') {
        nuevoEstado = 'error';
        errorTexto = `❌ Error: ${status} (código: ${errorCode || 'N/A'})`;
        console.log(`❌ SMS ${messageId} falló: ${status}`);
      }
      
      // Actualizar estado en la base de datos
      await db.actualizarEstadoMensaje(mensaje.id, nuevoEstado, errorTexto);
    } else {
      console.log(`⚠️ No se encontró mensaje con ID: ${messageId}`);
    }
  } catch (error) {
    console.error('❌ Error procesando webhook SMS:', error);
  }
};

app.post('/webhook/sms-status', express.json(), async (req, res) => {
  await procesarWebhookSMS(req.body);
  res.status(200).send('OK');
});

app.get('/webhook/sms-status', async (req, res) => {
  await procesarWebhookSMS(req.query);
  res.status(200).send('OK');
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
  console.log(`📡 Webhook SMS disponible en: http://localhost:${PORT}/webhook/sms-status`);
});
