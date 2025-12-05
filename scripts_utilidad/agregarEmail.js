// Script para agregar campo EMAIL a la tabla notificaciones
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);

console.log('🔧 Actualizando base de datos...\n');

// Verificar si la columna ya existe
db.all("PRAGMA table_info(notificaciones)", [], (err, columns) => {
  if (err) {
    console.error('❌ Error al verificar tabla:', err.message);
    return;
  }
  
  const tieneEmail = columns.some(col => col.name === 'email');
  
  if (tieneEmail) {
    console.log('✓ La columna EMAIL ya existe en la tabla notificaciones');
    db.close();
    return;
  }
  
  // Agregar columna email
  console.log('📝 Agregando columna EMAIL a notificaciones...');
  
  db.run(`
    ALTER TABLE notificaciones 
    ADD COLUMN email TEXT
  `, (err) => {
    if (err) {
      console.error('❌ Error al agregar columna email:', err.message);
    } else {
      console.log('✅ Columna EMAIL agregada exitosamente\n');
      
      // Mostrar estructura actualizada
      db.all("PRAGMA table_info(notificaciones)", [], (err, columns) => {
        if (!err) {
          console.log('📋 Estructura actualizada de notificaciones:');
          columns.forEach(col => {
            console.log(`   - ${col.name} (${col.type})`);
          });
        }
        db.close();
        console.log('\n✅ Actualización completada');
      });
    }
  });
});
