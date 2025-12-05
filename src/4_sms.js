// 4_sms.js - Envío de notificaciones por SMS usando Vonage (Nexmo)
require('dotenv').config({ path: './config/.env' });

const VONAGE_API_KEY = process.env.VONAGE_API_KEY;
const VONAGE_API_SECRET = process.env.VONAGE_API_SECRET;
const VONAGE_FROM = process.env.VONAGE_FROM || 'Tribunal';

let vonageClient = null;

// Inicializar cliente de Vonage solo si las credenciales están configuradas
if (VONAGE_API_KEY && VONAGE_API_SECRET &&
    VONAGE_API_KEY !== 'tu_api_key_aqui') {
  try {
    const { Vonage } = require('@vonage/server-sdk');
    vonageClient = new Vonage({
      apiKey: VONAGE_API_KEY,
      apiSecret: VONAGE_API_SECRET
    });
    console.log('✅ Cliente Vonage (Nexmo) inicializado correctamente');
  } catch (error) {
    console.error('❌ Error inicializando cliente Vonage:', error.message);
  }
}

/**
 * Valida formato de número de celular boliviano
 * @param {string} celular - Número de celular (8 dígitos sin código país)
 * @returns {Object} { valido: boolean, error?: string, formatoInternacional?: string }
 */
function validarFormatoCelular(celular) {
  if (!celular || celular.trim() === '') {
    return { valido: false, error: 'Número de celular vacío' };
  }

  // Limpiar espacios y caracteres especiales
  const celularLimpio = celular.replace(/[\s-]/g, '');

  // Validación de formato boliviano: 8 dígitos empezando con 6 o 7
  const regex = /^[67][0-9]{7}$/;
  
  if (!regex.test(celularLimpio)) {
    return { 
      valido: false, 
      error: 'Formato inválido - debe empezar con 6 o 7 y tener 8 dígitos' 
    };
  }

  // Formato internacional E.164 requerido por Twilio
  const formatoInternacional = `+591${celularLimpio}`;

  return { 
    valido: true, 
    celularLimpio,
    formatoInternacional,
    mensaje: 'Formato válido para envío SMS'
  };
}

/**
 * Envía un SMS usando Vonage (Nexmo)
 * @param {string} celular - Número de celular (8 dígitos)
 * @param {string} mensaje - Mensaje a enviar (máx 1600 caracteres)
 * @returns {Promise<Object>} { success: boolean, messageId?: string, error?: string }
 */
async function enviarSMS(celular, mensaje) {
  // Validar credenciales de Vonage
  if (!vonageClient) {
    return { 
      success: false, 
      error: 'Vonage no configurado - Revisa las credenciales en .env',
      configuracionRequerida: true
    };
  }

  // Validar formato del celular
  const validacion = validarFormatoCelular(celular);
  if (!validacion.valido) {
    return { 
      success: false, 
      error: validacion.error,
      celular: celular
    };
  }

  const { formatoInternacional } = validacion;

  try {
    console.log(`📲 Enviando SMS a: ${formatoInternacional}`);
    
    // Limitar mensaje a 1600 caracteres
    const mensajeRecortado = mensaje.length > 1600 
      ? mensaje.substring(0, 1597) + '...' 
      : mensaje;

    // Enviar SMS usando Vonage SDK con solicitud de delivery receipt
    const result = await vonageClient.sms.send({
      to: formatoInternacional.replace('+', ''),
      from: VONAGE_FROM,
      text: mensajeRecortado,
      'status-report-req': 1  // ✅ Solicitar reporte de entrega
    });

    const message = result.messages[0];

    if (message.status === '0') {
      console.log(`✅ SMS enviado exitosamente (ID: ${message['message-id']})`);
      console.log(`   📊 Estado: Enviado`);
      console.log(`   💰 Costo aproximado: ~$0.008 USD`);

      return { 
        success: true, 
        messageId: message['message-id'],
        status: 'sent',
        to: formatoInternacional,
        celular: celular,
        price: '0.008',
        priceUnit: 'USD'
      };
    } else {
      throw new Error(message['error-text'] || 'Error desconocido');
    }

  } catch (error) {
    console.error(`❌ Error enviando SMS a ${formatoInternacional}:`, error.message);
    
    // Detectar errores comunes de Vonage
    let errorDetallado = error.message;
    let numeroInvalido = false;

    if (error.message?.includes('Invalid')) {
      errorDetallado = 'Número inválido';
      numeroInvalido = true;
    } else if (error.message?.includes('credentials')) {
      errorDetallado = 'Credenciales incorrectas - Verifica API Key y Secret';
    } else if (error.message?.includes('balance')) {
      errorDetallado = 'Saldo insuficiente - Recarga tu cuenta Vonage';
    }

    return { 
      success: false, 
      error: errorDetallado,
      celular: celular,
      to: formatoInternacional,
      numeroInvalido
    };
  }
}

/**
 * Envía notificación SMS a uno o más números de celular
 * @param {Object} datos - Datos de la notificación
 * @returns {Promise<Object>} Resultado del envío
 */
async function enviarNotificacionSMS(datos) {
  const { 
    celular, 
    numero_caso, 
    nombre_completo, 
    ci, 
    direccion,
    tipo_acusacion,
    motivo_ausencia,
    fecha_registro,
    notificador
  } = datos;
  
  // Validar credenciales
  if (!vonageClient) {
    console.log('⚠️ Vonage SMS no configurado. Configura las credenciales en .env');
    return { 
      success: false, 
      error: 'Credenciales no configuradas',
      configuracionRequerida: true
    };
  }
  
  // Preparar lista de celulares (filtrar vacíos y null)
  const celulares = [];
  if (celular && celular.trim() !== '') celulares.push(celular.trim());
  
  if (celulares.length === 0) {
    console.log('⚠️ No hay números de celular para enviar SMS');
    return { success: false, error: 'Sin números de celular' };
  }
  
  // Mensaje SMS (más conciso que WhatsApp por costo)
  const mensajeSMS = `NOTIFICACION JUDICIAL
Caso: ${numero_caso}
Nombre: ${nombre_completo}
CI: ${ci}

Se intento notificarle en ${direccion} pero no se le encontro.
Motivo: ${motivo_ausencia}

IMPORTANTE: Acerquese al Tribunal Departamental para recibir su notificacion oficial.

Contacto: 74229759
Horario: L-V, 8:00-16:00

Fecha visita: ${fecha_registro}
Notificador: ${notificador}`;

  console.log(`📤 Enviando SMS a ${celulares.length} número(s)...`);

  // Enviar a cada celular
  const promesas = celulares.map(celular => enviarSMS(celular, mensajeSMS));
  const resultados = await Promise.all(promesas);
  
  // Resumen detallado
  const exitosos = resultados.filter(r => r.success);
  const fallidos = resultados.filter(r => !r.success);
  const numerosInvalidos = resultados.filter(r => r.numeroInvalido);
  const configuracionRequerida = resultados.some(r => r.configRequired);
  
  console.log(`\n📊 SMS enviados: ${exitosos.length}/${celulares.length}`);
  
  if (numerosInvalidos.length > 0) {
    console.log(`⚠️ Números inválidos o no verificados:`);
    numerosInvalidos.forEach(r => {
      console.log(`   ❌ ${r.to} - ${r.error}`);
    });
  }

  // Calcular costo total aproximado
  let costoTotal = 0;
  exitosos.forEach(r => {
    if (r.price) {
      costoTotal += Math.abs(parseFloat(r.price));
    }
  });
  
  if (costoTotal > 0) {
    console.log(`💰 Costo total aproximado: $${costoTotal.toFixed(4)} USD`);
  }
  
  // Determinar si la operación fue exitosa
  const todosExitosos = exitosos.length === celulares.length;
  
  return { 
    success: todosExitosos, 
    resultados,
    exitosos: exitosos.length,
    fallidos: fallidos.length,
    total: celulares.length,
    costoTotal: costoTotal,
    configuracionRequerida,
    numerosInvalidos: numerosInvalidos.map(r => ({
      celular: r.celular,
      to: r.to,
      error: r.error,
      errorCode: r.errorCode
    }))
  };
}

/**
 * Verifica el saldo de la cuenta Vonage
 * @returns {Promise<Object>} Saldo disponible
 */
async function verificarSaldoVonage() {
  if (!vonageClient) {
    return { 
      success: false, 
      error: 'Vonage no configurado' 
    };
  }

  try {
    const balance = await vonageClient.account.getBalance();
    
    return {
      success: true,
      balance: balance.value,
      currency: balance.currency,
      autoReload: balance.autoReload
    };
  } catch (error) {
    console.error(`❌ Error verificando saldo Vonage:`, error.message);
    return { 
      success: false, 
      error: error.message 
    };
  }
}

module.exports = { 
  enviarSMS,
  enviarNotificacionSMS,
  validarFormatoCelular,
  verificarSaldoVonage
};
