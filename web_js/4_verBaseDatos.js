const sqlite3 = require('sqlite3').verbose();
const path = require('path');

console.log('📊 VISUALIZADOR DE BASE DE DATOS - Tribunal\n');
console.log('='.repeat(80));

const dbPath = path.join(__dirname, '..', 'bd_web', '1_tribunal.db');
const db = new sqlite3.Database(dbPath);

// Ver todos los usuarios
console.log('\n👥 TABLA: USUARIOS');
console.log('-'.repeat(80));
db.all('SELECT * FROM usuarios', (err, rows) => {
  if (err) {
    console.error('Error:', err);
  } else if (rows.length === 0) {
    console.log('  (vacía)');
  } else {
    rows.forEach(user => {
      console.log(`  ID: ${user.id}`);
      console.log(`  Nombre: ${user.nombre}`);
      console.log(`  Correo: ${user.correo}`);
      console.log(`  Rol: ${user.rol.toUpperCase()}`);
      console.log(`  Creado: ${user.fecha_creacion}`);
      console.log('-'.repeat(80));
    });
  }

  // Ver todos los casos
  console.log('\n📁 TABLA: CASOS');
  console.log('-'.repeat(80));
  db.all(`
    SELECT c.*, u.nombre as nombre_notificador 
    FROM casos c 
    LEFT JOIN usuarios u ON c.asignado_a = u.id
    ORDER BY c.id
  `, (err, rows) => {
    if (err) {
      console.error('Error:', err);
    } else if (rows.length === 0) {
      console.log('  (vacía)');
    } else {
      rows.forEach(caso => {
        console.log(`  ID: ${caso.id}`);
        console.log(`  Caso #: ${caso.numero_caso}`);
        console.log(`  Nombre: ${caso.nombre_completo}`);
        console.log(`  CI: ${caso.ci}`);
        console.log(`  Dirección: ${caso.direccion}`);
        console.log(`  Tipo: ${caso.tipo_acusacion}`);
        console.log(`  Estado: ${caso.estado}`);
        console.log(`  Asignado a: ${caso.nombre_notificador || 'Sin asignar'}`);
        console.log(`  Creado: ${caso.fecha_creacion}`);
        console.log('-'.repeat(80));
      });
    }

    // Ver todas las notificaciones
    console.log('\n🔔 TABLA: NOTIFICACIONES');
    console.log('-'.repeat(80));
    db.all(`
      SELECT n.*, c.numero_caso, u.nombre as notificador
      FROM notificaciones n
      LEFT JOIN casos c ON n.caso_id = c.id
      LEFT JOIN usuarios u ON n.registrado_por = u.id
      ORDER BY n.id
    `, (err, rows) => {
      if (err) {
        console.error('Error:', err);
      } else if (rows.length === 0) {
        console.log('  (vacía)');
      } else {
        rows.forEach(notif => {
          console.log(`  ID: ${notif.id}`);
          console.log(`  Caso: ${notif.numero_caso}`);
          console.log(`  Persona encontrada: ${notif.persona_encontrada === 'si' ? 'SÍ' : 'NO'}`);
          console.log(`  Hora: ${notif.hora}`);
          console.log(`  Observaciones: ${notif.observaciones || '(ninguna)'}`);
          if (notif.persona_encontrada === 'no') {
            console.log(`  Motivo ausencia: ${notif.motivo_ausencia || '(no especificado)'}`);
            console.log(`  Intentos: ${notif.numero_intentos}`);
          }
          console.log(`  Registrado por: ${notif.notificador}`);
          console.log(`  Fecha: ${notif.fecha_registro}`);
          console.log('-'.repeat(80));
        });
      }

      // Estadísticas
      console.log('\n📈 ESTADÍSTICAS');
      console.log('-'.repeat(80));
      db.get(`
        SELECT 
          (SELECT COUNT(*) FROM usuarios WHERE rol = 'admin') as admins,
          (SELECT COUNT(*) FROM usuarios WHERE rol = 'notificador') as notificadores,
          (SELECT COUNT(*) FROM casos) as total_casos,
          (SELECT COUNT(*) FROM casos WHERE estado = 'pendiente') as pendientes,
          (SELECT COUNT(*) FROM casos WHERE estado = 'notificado') as notificados,
          (SELECT COUNT(*) FROM casos WHERE estado = 'no_encontrado') as no_encontrados,
          (SELECT COUNT(*) FROM notificaciones) as total_notificaciones
      `, (err, stats) => {
        if (err) {
          console.error('Error:', err);
        } else {
          console.log(`  Administradores: ${stats.admins}`);
          console.log(`  Notificadores: ${stats.notificadores}`);
          console.log(`  Total casos: ${stats.total_casos}`);
          console.log(`  - Pendientes: ${stats.pendientes}`);
          console.log(`  - Notificados: ${stats.notificados}`);
          console.log(`  - No encontrados: ${stats.no_encontrados}`);
          console.log(`  Total notificaciones: ${stats.total_notificaciones}`);
        }

        console.log('\n' + '='.repeat(80));
        console.log('✅ Visualización completa\n');
        db.close();
        process.exit(0);
      });
    });
  });
});
