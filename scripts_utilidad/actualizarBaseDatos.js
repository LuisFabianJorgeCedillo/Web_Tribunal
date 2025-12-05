// actualizarBaseDatos.js - Agregar columnas nuevas a la tabla notificaciones
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);

console.log('🔧 Actualizando base de datos...\n');

db.serialize(() => {
  // Agregar columna ubicacion
  db.run(`ALTER TABLE notificaciones ADD COLUMN ubicacion TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column name')) {
      console.error('❌ Error agregando ubicacion:', err.message);
    } else {
      console.log('✅ Columna ubicacion agregada');
    }
  });

  // Agregar columna foto
  db.run(`ALTER TABLE notificaciones ADD COLUMN foto TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column name')) {
      console.error('❌ Error agregando foto:', err.message);
    } else {
      console.log('✅ Columna foto agregada');
    }
  });

  // Agregar columna celular1
  db.run(`ALTER TABLE notificaciones ADD COLUMN celular1 TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column name')) {
      console.error('❌ Error agregando celular1:', err.message);
    } else {
      console.log('✅ Columna celular1 agregada');
    }
  });

  // Agregar columna celular2
  db.run(`ALTER TABLE notificaciones ADD COLUMN celular2 TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column name')) {
      console.error('❌ Error agregando celular2:', err.message);
    } else {
      console.log('✅ Columna celular2 agregada');
    }
    
    // Cerrar la base de datos después de la última operación
    setTimeout(() => {
      db.close();
      console.log('\n✨ Base de datos actualizada correctamente!');
      console.log('Ahora puedes iniciar el servidor con: npm start\n');
      process.exit(0);
    }, 500);
  });
});
