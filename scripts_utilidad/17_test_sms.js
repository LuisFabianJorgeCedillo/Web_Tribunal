// test_sms.js - Script para probar envío de SMS con Vonage
require('dotenv').config({ path: './config/.env' });

const smsModule = require('./src/4_sms');

async function probarSMS() {
  console.log('📱 PRUEBA DE ENVÍO DE SMS\n');
  console.log('═══════════════════════════════════════════════════════');
  
  // IMPORTANTE: Cambia este número por TU número de celular
  const tuCelular = '75123456'; // ⚠️ CAMBIA ESTO por tu número real
  
  console.log(`\n🎯 Enviando SMS de prueba a: ${tuCelular}`);
  console.log('   (Asegúrate de que tu celular esté ENCENDIDO)\n');
  
  const mensaje = `🏛️ TRIBUNAL DEPARTAMENTAL

PRUEBA DE SISTEMA
Este es un mensaje de prueba del sistema de notificaciones.

Si recibes este mensaje, significa que:
✅ Vonage está configurado correctamente
✅ Tu celular está encendido
✅ El SMS llegó exitosamente

Fecha: ${new Date().toLocaleString('es-BO')}
Sistema: Web_Tribunal v1.0`;

  try {
    const resultado = await smsModule.enviarSMS(tuCelular, mensaje);
    
    console.log('\n📊 RESULTADO DEL ENVÍO:');
    console.log('═══════════════════════════════════════════════════════');
    
    if (resultado.success) {
      console.log('✅ SMS ENVIADO CORRECTAMENTE');
      console.log(`📌 Message ID: ${resultado.messageId}`);
      console.log(`📱 Número destino: ${resultado.to}`);
      console.log(`💰 Costo aproximado: $${resultado.price} ${resultado.priceUnit}`);
      console.log('\n🔔 IMPORTANTE:');
      console.log('   1. Revisa tu celular en unos segundos');
      console.log('   2. El mensaje puede tardar 5-30 segundos en llegar');
      console.log('   3. Si tu celular está APAGADO, recibirás el SMS cuando lo enciendas');
      console.log('   4. Vonage enviará un webhook cuando el SMS sea entregado');
      console.log('\n📡 TRACKING DE ESTADO:');
      console.log('   - Si tu celular está ENCENDIDO: estado = "delivered" (entregado)');
      console.log('   - Si tu celular está APAGADO: estado = "buffered" (en cola)');
      console.log('   - Si apagado >48h: estado = "expired" (expirado)');
      
    } else {
      console.log('❌ ERROR AL ENVIAR SMS');
      console.log(`   Error: ${resultado.error}`);
      
      if (resultado.configuracionRequerida) {
        console.log('\n⚠️ SOLUCIÓN:');
        console.log('   1. Verifica tus credenciales en config/.env');
        console.log('   2. VONAGE_API_KEY=' + process.env.VONAGE_API_KEY);
        console.log('   3. VONAGE_API_SECRET=' + (process.env.VONAGE_API_SECRET ? '✅ Configurado' : '❌ No configurado'));
      }
    }
    
    console.log('\n═══════════════════════════════════════════════════════');
    
  } catch (error) {
    console.error('\n❌ ERROR INESPERADO:', error.message);
  }
}

// Verificar saldo de Vonage
async function verificarSaldo() {
  console.log('\n💰 VERIFICANDO SALDO DE VONAGE...\n');
  
  try {
    const saldo = await smsModule.verificarSaldoVonage();
    
    if (saldo.success) {
      console.log(`✅ Saldo disponible: ${saldo.balance} ${saldo.currency}`);
      console.log(`   Auto-recarga: ${saldo.autoReload ? 'Activada' : 'Desactivada'}`);
      
      const balanceNum = parseFloat(saldo.balance);
      if (balanceNum < 1) {
        console.log('\n⚠️ ADVERTENCIA: Saldo bajo');
        console.log('   Recarga tu cuenta en: https://dashboard.nexmo.com/billing');
      }
    } else {
      console.log(`❌ No se pudo verificar el saldo: ${saldo.error}`);
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
}

// Ejecutar pruebas
async function ejecutar() {
  console.log('\n🚀 INICIANDO PRUEBA DE SMS CON VONAGE\n');
  
  // Verificar saldo primero
  await verificarSaldo();
  
  console.log('\n');
  
  // Enviar SMS de prueba
  await probarSMS();
  
  console.log('\n✅ Prueba completada\n');
}

ejecutar();
