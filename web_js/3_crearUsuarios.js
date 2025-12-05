const bcrypt = require('bcrypt');
const db = require('../db');

const usuariosIniciales = [
  {
    correo: 'admin@tribunal.com',
    password: 'Admin123',
    nombre: 'Administrador',
    rol: 'admin'
  },
  {
    correo: 'notificador1@tribunal.com',
    password: 'Notif123',
    nombre: 'Carlos Pérez',
    rol: 'notificador'
  },
  {
    correo: 'notificador2@tribunal.com',
    password: 'Notif123',
    nombre: 'María González',
    rol: 'notificador'
  }
];

async function crearUsuariosIniciales() {
  console.log('🔧 Creando usuarios iniciales...\n');

  for (const usuario of usuariosIniciales) {
    try {
      // Verificar si ya existe
      const existe = await db.buscarUsuarioPorCorreo(usuario.correo);
      
      if (existe) {
        console.log(`⚠️  El usuario ${usuario.correo} ya existe. Omitiendo...`);
        continue;
      }

      // Hashear contraseña
      const passwordHash = await bcrypt.hash(usuario.password, 10);

      // Crear usuario
      await db.crearUsuario(usuario.correo, passwordHash, usuario.nombre, usuario.rol);
      
      console.log(`✅ Usuario creado: ${usuario.nombre} (${usuario.correo}) - Rol: ${usuario.rol}`);
      console.log(`   Contraseña: ${usuario.password}\n`);

    } catch (error) {
      console.error(`❌ Error al crear usuario ${usuario.correo}:`, error.message);
    }
  }

  console.log('\n✨ Proceso completado!');
  console.log('\n📋 Credenciales de acceso:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('ADMINISTRADOR:');
  console.log('  Correo: admin@tribunal.com');
  console.log('  Contraseña: Admin123');
  console.log('\nNOTIFICADORES:');
  console.log('  Correo: notificador1@tribunal.com / Contraseña: Notif123');
  console.log('  Correo: notificador2@tribunal.com / Contraseña: Notif123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  process.exit(0);
}

crearUsuariosIniciales();
