// Script para actualizar el estado de un caso
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);

// Obtener argumentos: node actualizar_caso.js <numero_caso> <nuevo_estado>
const numeroCaso = process.argv[2];
const nuevoEstado = process.argv[3] || 'notificado';

if (!numeroCaso) {
  console.log('❌ Error: Debes proporcionar el número de caso');
  console.log('Uso: node actualizar_caso.js 2026-11 notificado');
  console.log('Estados posibles: pendiente, notificado, no_encontrado');
  process.exit(1);
}

// Primero mostrar el estado actual
db.get('SELECT id, numero_caso, nombre_completo, estado FROM casos WHERE numero_caso = ?', [numeroCaso], (err, caso) => {
  if (err) {
    console.error('❌ Error al buscar el caso:', err);
    process.exit(1);
  }
  
  if (!caso) {
    console.log(`❌ No se encontró el caso: ${numeroCaso}`);
    process.exit(1);
  }
  
  console.log('\n📋 Caso encontrado:');
  console.log(`   Número: ${caso.numero_caso}`);
  console.log(`   Nombre: ${caso.nombre_completo}`);
  console.log(`   Estado actual: ${caso.estado}`);
  console.log(`   Estado nuevo: ${nuevoEstado}`);
  
  // Actualizar el estado
  db.run('UPDATE casos SET estado = ? WHERE id = ?', [nuevoEstado, caso.id], function(err) {
    if (err) {
      console.error('❌ Error al actualizar:', err);
      process.exit(1);
    }
    
    console.log('\n✅ Estado actualizado correctamente');
    console.log(`   Filas afectadas: ${this.changes}`);
    
    // Verificar el cambio
    db.get('SELECT estado FROM casos WHERE id = ?', [caso.id], (err, casoActualizado) => {
      if (err) {
        console.error('❌ Error al verificar:', err);
        process.exit(1);
      }
      
      console.log(`   Estado confirmado: ${casoActualizado.estado}\n`);
      db.close();
      process.exit(0);
    });
  });
});
