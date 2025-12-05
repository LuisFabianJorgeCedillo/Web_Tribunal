const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);

// Crear tablas
db.serialize(() => {
  // Tabla de usuarios (administradores y notificadores)
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      correo TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nombre TEXT NOT NULL,
      rol TEXT NOT NULL DEFAULT 'notificador',
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de casos
  db.run(`
    CREATE TABLE IF NOT EXISTS casos (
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
  `);

  // Tabla de notificaciones
  db.run(`
    CREATE TABLE IF NOT EXISTS notificaciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      caso_id INTEGER NOT NULL,
      persona_encontrada TEXT NOT NULL,
      hora TEXT NOT NULL,
      ubicacion TEXT,
      foto TEXT,
      observaciones TEXT,
      motivo_ausencia TEXT,
      celular1 TEXT,
      celular2 TEXT,
      email TEXT,
      celular TEXT,
      fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
      registrado_por INTEGER NOT NULL,
      FOREIGN KEY (caso_id) REFERENCES casos(id),
      FOREIGN KEY (registrado_por) REFERENCES usuarios(id)
    )
  `);

  // Migración: Agregar columnas email y celular si no existen
  db.run(`ALTER TABLE notificaciones ADD COLUMN email TEXT`, (err) => {
    // Ignorar error si la columna ya existe
  });
  db.run(`ALTER TABLE notificaciones ADD COLUMN celular TEXT`, (err) => {
    // Ignorar error si la columna ya existe
  });

  // Tabla de estado de mensajes (WhatsApp y SMS)
  db.run(`
    CREATE TABLE IF NOT EXISTS mensajes_estado (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notificacion_id INTEGER NOT NULL,
      tipo TEXT NOT NULL,
      numero_celular TEXT NOT NULL,
      estado TEXT DEFAULT 'enviando',
      message_id TEXT,
      error TEXT,
      fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (notificacion_id) REFERENCES notificaciones(id)
    )
  `);
});

// Funciones para USUARIOS
const buscarUsuarioPorCorreo = (correo) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM usuarios WHERE correo = ?', [correo], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const crearUsuario = (correo, password, nombre, rol = 'notificador') => {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO usuarios (correo, password, nombre, rol) VALUES (?, ?, ?, ?)',
      [correo, password, nombre, rol],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

const obtenerTodosUsuarios = () => {
  return new Promise((resolve, reject) => {
    db.all('SELECT id, correo, nombre, rol, fecha_creacion FROM usuarios', (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Funciones para CASOS
const crearCaso = (numeroCaso, nombreCompleto, ci, direccion, tipoAcusacion, asignadoA = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO casos (numero_caso, nombre_completo, ci, direccion, tipo_acusacion, asignado_a) VALUES (?, ?, ?, ?, ?, ?)',
      [numeroCaso, nombreCompleto, ci, direccion, tipoAcusacion, asignadoA],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

const obtenerTodosCasos = () => {
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT c.*, u.nombre as nombre_notificador,
             (SELECT COUNT(*) FROM notificaciones WHERE caso_id = c.id) as total_notificaciones
      FROM casos c
      LEFT JOIN usuarios u ON c.asignado_a = u.id
      ORDER BY c.fecha_creacion DESC
    `, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const obtenerCasosPorUsuario = (usuarioId) => {
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT c.*,
             (SELECT COUNT(*) FROM notificaciones WHERE caso_id = c.id) as total_notificaciones
      FROM casos c
      WHERE c.asignado_a = ?
      ORDER BY c.fecha_creacion DESC
    `, [usuarioId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const obtenerCasoPorId = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM casos WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const actualizarEstadoCaso = (id, estado) => {
  return new Promise((resolve, reject) => {
    db.run('UPDATE casos SET estado = ? WHERE id = ?', [estado, id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

const editarCaso = (id, numeroCaso, nombreCompleto, ci, direccion, tipoAcusacion, asignadoA) => {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE casos SET numero_caso = ?, nombre_completo = ?, ci = ?, direccion = ?, tipo_acusacion = ?, asignado_a = ? WHERE id = ?',
      [numeroCaso, nombreCompleto, ci, direccion, tipoAcusacion, asignadoA, id],
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
};

const eliminarCaso = (id) => {
  return new Promise((resolve, reject) => {
    // Primero eliminar notificaciones relacionadas
    db.run('DELETE FROM notificaciones WHERE caso_id = ?', [id], (err) => {
      if (err) {
        reject(err);
      } else {
        // Luego eliminar el caso
        db.run('DELETE FROM casos WHERE id = ?', [id], (err) => {
          if (err) reject(err);
          else resolve();
        });
      }
    });
  });
};

// Funciones para NOTIFICACIONES
const crearNotificacion = (casoId, personaEncontrada, hora, ubicacion, foto, observaciones, motivoAusencia, celular1, celular2, email, celular, registradoPor) => {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO notificaciones (caso_id, persona_encontrada, hora, ubicacion, foto, observaciones, motivo_ausencia, celular1, celular2, email, celular, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [casoId, personaEncontrada, hora, ubicacion, foto, observaciones, motivoAusencia, celular1, celular2, email, celular, registradoPor],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

const obtenerNotificacionesPorCaso = (casoId) => {
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT n.*, u.nombre as registrado_por_nombre
      FROM notificaciones n
      LEFT JOIN usuarios u ON n.registrado_por = u.id
      WHERE n.caso_id = ?
      ORDER BY n.fecha_registro DESC
    `, [casoId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const obtenerNotificacionesHoy = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const notificaciones = await new Promise((res, rej) => {
        db.all(`
          SELECT n.*, c.numero_caso, c.nombre_completo, c.ci, c.direccion, c.tipo_acusacion,
                 u.nombre as registrado_por_nombre, n.registrado_por as notificador_id
          FROM notificaciones n
          JOIN casos c ON n.caso_id = c.id
          LEFT JOIN usuarios u ON n.registrado_por = u.id
          WHERE DATE(n.fecha_registro) = DATE('now')
          ORDER BY n.fecha_registro DESC
        `, (err, rows) => {
          if (err) rej(err);
          else res(rows);
        });
      });
      
      // Agregar estados de mensajes a cada notificación
      for (const notif of notificaciones) {
        const estados = await obtenerEstadosMensajesPorNotificacion(notif.id);
        notif.estados_mensajes = estados;
        
        // Separar estados por tipo
        notif.estados_whatsapp = estados.filter(e => e.tipo === 'whatsapp');
        notif.estados_sms = estados.filter(e => e.tipo === 'sms');
        notif.estados_email = estados.filter(e => e.tipo === 'email');
      }
      
      resolve(notificaciones);
    } catch (error) {
      reject(error);
    }
  });
};

const actualizarNotificacion = (id, datos) => {
  return new Promise((resolve, reject) => {
    const { persona_encontrada, celular1, celular2, celular, observaciones, motivo_ausencia } = datos;
    
    db.run(
      `UPDATE notificaciones 
       SET persona_encontrada = ?, celular1 = ?, celular2 = ?, celular = ?, 
           observaciones = ?, motivo_ausencia = ?
       WHERE id = ?`,
      [persona_encontrada, celular1, celular2, celular, observaciones, motivo_ausencia, id],
      function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      }
    );
  });
};

const obtenerEstadisticasHoy = () => {
  return new Promise((resolve, reject) => {
    db.get(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN persona_encontrada = 'si' THEN 1 ELSE 0 END) as notificadas,
        SUM(CASE WHEN persona_encontrada = 'no' THEN 1 ELSE 0 END) as no_encontradas
      FROM notificaciones
      WHERE DATE(fecha_registro) = DATE('now')
    `, (err, row) => {
      if (err) reject(err);
      else resolve(row || { total: 0, notificadas: 0, no_encontradas: 0 });
    });
  });
};

// Para n8n - Obtener todas las notificaciones donde NO se encontró a la persona
const obtenerNotificacionesNoEncontradas = () => {
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT 
        n.*,
        c.numero_caso,
        c.nombre_completo,
        c.ci,
        c.direccion,
        c.tipo_acusacion,
        u.nombre as notificador
      FROM notificaciones n
      LEFT JOIN casos c ON n.caso_id = c.id
      LEFT JOIN usuarios u ON n.registrado_por = u.id
      WHERE n.persona_encontrada = 'no'
      ORDER BY n.fecha_registro DESC
    `, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Para n8n - Obtener la última notificación de un caso específico
const obtenerUltimaNotificacionPorCaso = (casoId) => {
  return new Promise((resolve, reject) => {
    db.get(`
      SELECT 
        n.*,
        c.numero_caso,
        c.nombre_completo,
        c.ci,
        c.direccion,
        c.tipo_acusacion,
        u.nombre as notificador
      FROM notificaciones n
      LEFT JOIN casos c ON n.caso_id = c.id
      LEFT JOIN usuarios u ON n.registrado_por = u.id
      WHERE n.caso_id = ?
      ORDER BY n.fecha_registro DESC
      LIMIT 1
    `, [casoId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Funciones para ESTADO DE MENSAJES
const guardarEstadoMensaje = (notificacionId, tipo, numeroCelular, estado, messageId = null, error = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO mensajes_estado (notificacion_id, tipo, numero_celular, estado, message_id, error) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [notificacionId, tipo, numeroCelular, estado, messageId, error],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

const actualizarEstadoMensaje = (id, estado, error = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE mensajes_estado 
       SET estado = ?, error = ?, fecha_actualizacion = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [estado, error, id],
      function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      }
    );
  });
};

const obtenerEstadosMensajesPorNotificacion = (notificacionId) => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM mensajes_estado WHERE notificacion_id = ? ORDER BY fecha_envio DESC`,
      [notificacionId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
};

const actualizarEstadoMensajePorNotificacion = (notificacionId, tipo, estado, descripcion = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE mensajes_estado 
       SET estado = ?, error = ?, fecha_actualizacion = CURRENT_TIMESTAMP 
       WHERE notificacion_id = ? AND tipo = ?`,
      [estado, descripcion, notificacionId, tipo],
      function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      }
    );
  });
};

const obtenerMensajesWhatsAppPendientes = () => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT me.* 
       FROM mensajes_estado me
       JOIN notificaciones n ON me.notificacion_id = n.id
       WHERE me.tipo = 'whatsapp' 
         AND me.estado IN ('enviado', 'entregado', 'sin_confirmar')
         AND me.message_id IS NOT NULL
         AND DATE(n.fecha_registro) = DATE('now')
       ORDER BY me.fecha_envio DESC`,
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
};

module.exports = {
  db,
  buscarUsuarioPorCorreo,
  crearUsuario,
  obtenerTodosUsuarios,
  crearCaso,
  obtenerTodosCasos,
  obtenerCasosPorUsuario,
  obtenerCasoPorId,
  actualizarEstadoCaso,
  editarCaso,
  eliminarCaso,
  crearNotificacion,
  actualizarNotificacion,
  obtenerNotificacionesPorCaso,
  obtenerNotificacionesHoy,
  obtenerEstadisticasHoy,
  obtenerNotificacionesNoEncontradas,
  obtenerUltimaNotificacionPorCaso,
  guardarEstadoMensaje,
  actualizarEstadoMensaje,
  obtenerEstadosMensajesPorNotificacion,
  actualizarEstadoMensajePorNotificacion,
  obtenerMensajesWhatsAppPendientes
};
