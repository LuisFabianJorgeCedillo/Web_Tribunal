require('dotenv').config({ path: './config/.env' });
const { enviarEmail } = require('./src/3_gmail');

async function probarGmail() {
  console.log('🧪 Probando envío de Gmail...\n');
  console.log('Usuario Gmail:', process.env.GMAIL_USER);
  console.log('Password configurado:', process.env.GMAIL_APP_PASSWORD ? 'Sí (longitud: ' + process.env.GMAIL_APP_PASSWORD.length + ')' : 'NO');
  console.log('\n📧 Enviando correo de prueba...\n');
  
  const resultado = await enviarEmail(
    process.env.GMAIL_USER, // Enviarte a ti mismo
    'Prueba Sistema Tribunal',
    '<h1>✅ Test Exitoso</h1><p>El sistema de Gmail está funcionando correctamente.</p>'
  );
  
  console.log('\n📊 Resultado:', JSON.stringify(resultado, null, 2));
  
  if (resultado.success) {
    console.log('\n✅ ¡Gmail funciona correctamente!');
  } else {
    console.log('\n❌ Error:', resultado.error);
    console.log('\n💡 Soluciones:');
    console.log('1. Verifica que tengas verificación en 2 pasos activa');
    console.log('2. Genera una nueva contraseña de aplicación en:');
    console.log('   https://myaccount.google.com/apppasswords');
    console.log('3. Actualiza GMAIL_APP_PASSWORD en config/.env');
  }
}

probarGmail();
