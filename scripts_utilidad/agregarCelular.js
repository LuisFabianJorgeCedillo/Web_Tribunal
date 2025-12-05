// agregarCelular.js - Script para agregar columna 'celular' a la tabla notificados
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error al abrir la base de datos:', err.message);
    process.exit(1);
  }
  console.log('✅ Conectado a la base de datos');
});

// Verificar si la columna 'celular' ya existe en la tabla 'notificaciones'
db.all("PRAGMA table_info(notificaciones)", (err, columns) => {
  if (err) {
    console.error('❌ Error al verificar columnas:', err.message);
    db.close();
    process.exit(1);
  }

  const celularExists = columns.some(col => col.name === 'celular');

  if (celularExists) {
    console.log('ℹ️ La columna "celular" ya existe en la tabla notificaciones');
    db.close();
    return;
  }

  // Agregar columna 'celular' si no existe
  console.log('➕ Agregando columna "celular" a la tabla notificaciones...');
  
  db.run(`ALTER TABLE notificaciones ADD COLUMN celular TEXT`, (err) => {
    if (err) {
      console.error('❌ Error al agregar columna:', err.message);
      db.close();
      process.exit(1);
    }

    console.log('✅ Columna "celular" agregada exitosamente');

    // Verificar que se agregó correctamente
    db.all("PRAGMA table_info(notificaciones)", (err, updatedColumns) => {
      if (err) {
        console.error('❌ Error al verificar cambios:', err.message);
      } else {
        console.log('\n📋 Estructura actualizada de la tabla "notificaciones":');
        updatedColumns.forEach(col => {
          const typeInfo = col.notnull ? `${col.type} NOT NULL` : col.type;
          const defaultInfo = col.dflt_value ? ` DEFAULT ${col.dflt_value}` : '';
          console.log(`   - ${col.name}: ${typeInfo}${defaultInfo}`);
        });
      }

      db.close(() => {
        console.log('\n✅ Base de datos cerrada correctamente');
      });
    });
  });
});
