// diagnostico_sms.js - Diagnóstico completo de SMS con Vonage
require('dotenv').config({ path: './config/.env' });

async function diagnosticoCompleto() {
  console.log('\n🔍 DIAGNÓSTICO COMPLETO DE SMS - VONAGE\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  // 1. Verificar credenciales
  console.log('📋 PASO 1: Verificación de Credenciales');
  console.log('─────────────────────────────────────────────────────────────');
  
  const API_KEY = process.env.VONAGE_API_KEY;
  const API_SECRET = process.env.VONAGE_API_SECRET;
  const FROM = process.env.VONAGE_FROM || 'Tribunal';
  
  console.log(`✓ VONAGE_API_KEY: ${API_KEY ? '✅ Configurado (' + API_KEY + ')' : '❌ NO CONFIGURADO'}`);
  console.log(`✓ VONAGE_API_SECRET: ${API_SECRET ? '✅ Configurado (' + API_SECRET.substring(0, 4) + '****' + API_SECRET.substring(API_SECRET.length - 4) + ')' : '❌ NO CONFIGURADO'}`);
  console.log(`✓ VONAGE_FROM: ${FROM}`);
  
  if (!API_KEY || !API_SECRET) {
    console.log('\n❌ ERROR: Credenciales no configuradas correctamente');
    console.log('   Solución: Verifica config/.env');
    return;
  }
  
  console.log('\n✅ Credenciales OK\n');
  
  // 2. Verificar saldo
  console.log('💰 PASO 2: Verificación de Saldo');
  console.log('─────────────────────────────────────────────────────────────');
  
  const { Vonage } = require('@vonage/server-sdk');
  const vonage = new Vonage({
    apiKey: API_KEY,
    apiSecret: API_SECRET
  });
  
  try {
    // Nota: getBalance puede no estar disponible en todas las versiones del SDK
    console.log('⚠️  La verificación de saldo requiere acceso al dashboard');
    console.log('   Ve a: https://dashboard.nexmo.com/');
    console.log('   Verifica que tengas saldo disponible\n');
  } catch (error) {
    console.log(`⚠️  No se pudo verificar saldo automáticamente: ${error.message}\n`);
  }
  
  // 3. Probar formato de número
  console.log('📱 PASO 3: Validación de Formato de Número');
  console.log('─────────────────────────────────────────────────────────────');
  console.log('Formato correcto para Bolivia:');
  console.log('  ✅ Sin código país: 76543210 (8 dígitos)');
  console.log('  ✅ Con código país: 59176543210 (11 dígitos)');
  console.log('  ✅ Con + y código: +59176543210');
  console.log('  ❌ Con espacios: 7654 3210');
  console.log('  ❌ Con guiones: 7654-3210\n');
  
  // 4. Razones comunes por las que no llegan SMS
  console.log('❗ PASO 4: Razones Comunes de Falla');
  console.log('─────────────────────────────────────────────────────────────');
  console.log('1. ❌ Saldo insuficiente en Vonage');
  console.log('   → Solución: Recarga en https://dashboard.nexmo.com/billing');
  console.log('');
  console.log('2. ❌ Número no válido o bloqueado');
  console.log('   → Verifica que el número esté activo');
  console.log('   → Algunos números prepago bloquean SMS comerciales');
  console.log('');
  console.log('3. ❌ Operadora boliviana no entrega SMS de Vonage');
  console.log('   → Entel: ✅ Funciona bien');
  console.log('   → Tigo: ✅ Funciona bien');
  console.log('   → Viva: ⚠️  Puede tener restricciones');
  console.log('');
  console.log('4. ❌ SMS en cola (celular apagado)');
  console.log('   → El mensaje se entregará cuando el celular se encienda');
  console.log('   → Puede tardar hasta 48 horas');
  console.log('');
  console.log('5. ❌ Restricciones del plan gratuito');
  console.log('   → Algunos países tienen restricciones');
  console.log('   → Bolivia debería funcionar sin problemas');
  console.log('');
  
  // 5. Prueba de envío
  console.log('🧪 PASO 5: Prueba de Envío Real');
  console.log('─────────────────────────────────────────────────────────────');
  
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  readline.question('¿Deseas enviar un SMS de prueba? (s/n): ', async (respuesta) => {
    if (respuesta.toLowerCase() === 's') {
      readline.question('Ingresa tu número de celular (8 dígitos, ej: 76543210): ', async (numero) => {
        
        // Validar formato
        const regex = /^[67]\d{7}$/;
        if (!regex.test(numero.trim())) {
          console.log('\n❌ ERROR: Número inválido');
          console.log('   Debe ser 8 dígitos empezando con 6 o 7');
          readline.close();
          return;
        }
        
        const numeroCompleto = `591${numero.trim()}`;
        
        console.log(`\n📤 Enviando SMS a: +${numeroCompleto}`);
        console.log('⏳ Espera...\n');
        
        try {
          const mensaje = '🏛️ TRIBUNAL DEPARTAMENTAL\n\nPrueba de SMS desde sistema Web_Tribunal.\n\nSi recibes este mensaje, el sistema funciona correctamente.\n\nFecha: ' + new Date().toLocaleString('es-BO');
          
          const result = await vonage.sms.send({
            to: numeroCompleto,
            from: FROM,
            text: mensaje,
            'status-report-req': 1  // Solicitar confirmación de entrega
          });
          
          const response = result.messages[0];
          
          console.log('📊 RESULTADO DEL ENVÍO:');
          console.log('═══════════════════════════════════════════════════════════════');
          
          if (response.status === '0') {
            console.log('✅ SMS ENVIADO EXITOSAMENTE');
            console.log(`📌 Message ID: ${response['message-id']}`);
            console.log(`📱 Número destino: +${numeroCompleto}`);
            console.log(`🌐 Red: ${response.network || 'N/A'}`);
            console.log(`💰 Costo: ${response['message-price']} ${response['price-unit'] || 'EUR'}`);
            console.log(`📊 Balance restante: ${response['remaining-balance']} EUR`);
            console.log('');
            console.log('🔔 IMPORTANTE:');
            console.log('  • Revisa tu celular en 5-30 segundos');
            console.log('  • Si no llega, revisa la carpeta de SPAM o Promociones');
            console.log('  • Si tu celular está apagado, recibirás el SMS cuando lo enciendas');
            console.log('');
            console.log('📡 TRACKING:');
            console.log('  • El sistema recibirá un webhook cuando el mensaje sea entregado');
            console.log('  • Verifica los logs del servidor para ver el estado');
            
          } else {
            console.log('❌ ERROR AL ENVIAR SMS');
            console.log(`   Status: ${response.status}`);
            console.log(`   Error: ${response['error-text']}`);
            console.log('');
            console.log('💡 POSIBLES CAUSAS:');
            
            if (response.status === '1') {
              console.log('  • Throttled: Demasiados mensajes en poco tiempo');
              console.log('  • Solución: Espera unos minutos e intenta de nuevo');
            } else if (response.status === '2') {
              console.log('  • Missing params: Parámetros faltantes');
            } else if (response.status === '3') {
              console.log('  • Invalid params: Parámetros inválidos');
            } else if (response.status === '4') {
              console.log('  • Invalid credentials: Credenciales incorrectas');
              console.log('  • Verifica VONAGE_API_KEY y VONAGE_API_SECRET');
            } else if (response.status === '5') {
              console.log('  • Internal error: Error interno de Vonage');
            } else if (response.status === '6') {
              console.log('  • Invalid message: Mensaje inválido');
            } else if (response.status === '7') {
              console.log('  • Number barred: Número bloqueado');
            } else if (response.status === '8') {
              console.log('  • Partner account barred: Cuenta suspendida');
            } else if (response.status === '9') {
              console.log('  • Partner quota exceeded: Cuota excedida');
            } else if (response.status === '11') {
              console.log('  • Account not enabled for REST: API REST no habilitada');
            } else if (response.status === '12') {
              console.log('  • Message too long: Mensaje demasiado largo');
            } else if (response.status === '15') {
              console.log('  • Invalid sender address: Remitente inválido');
            }
          }
          
          console.log('═══════════════════════════════════════════════════════════════\n');
          
        } catch (error) {
          console.log('❌ ERROR CRÍTICO:', error.message);
          console.log('');
          console.log('🔧 SOLUCIONES:');
          console.log('  1. Verifica que @vonage/server-sdk esté instalado: npm install @vonage/server-sdk');
          console.log('  2. Verifica las credenciales en config/.env');
          console.log('  3. Verifica tu conexión a internet');
          console.log('  4. Ve al dashboard de Vonage: https://dashboard.nexmo.com/');
        }
        
        readline.close();
      });
    } else {
      console.log('\n✅ Diagnóstico completado sin envío de prueba\n');
      readline.close();
    }
  });
}

diagnosticoCompleto();
