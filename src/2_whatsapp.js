// whatsapp.js - Envío de notificaciones por WhatsApp usando Green API
require('dotenv').config({ path: './config/.env' });

const GREEN_API_INSTANCE_ID = process.env.GREEN_API_INSTANCE_ID;
const GREEN_API_TOKEN = process.env.GREEN_API_TOKEN;

/**
 * Verifica si un número de WhatsApp existe y está activo
 * @param {string} celular - Número de celular (8 dígitos sin código país)
 * @returns {Promise<Object>} { exists: boolean, error?: string }
 */
async function verificarNumeroWhatsApp(celular) {
  // NOTA: La verificación con checkWhatsapp requiere plan PAGADO de Green API
  // Como alternativa, usamos validación de formato y advertencias al usuario
  
  if (!GREEN_API_INSTANCE_ID || !GREEN_API_TOKEN) {
    return { exists: false, error: 'Credenciales no configuradas', requiresPaidPlan: true };
  }

  // Validación de formato boliviano
  const regex = /^[67][0-9]{7}$/;
  if (!regex.test(celular)) {
    return { exists: false, error: 'Formato inválido - debe empezar con 6 o 7 y tener 8 dígitos', requiresPaidPlan: false };
  }

  // Retornar como "posiblemente válido" basado en formato
  console.log(`✓ Número 591${celular} tiene formato válido de Bolivia`);
  return { 
    exists: 'unknown', 
    formatted: true,
    message: 'Formato válido - La verificación en WhatsApp requiere plan pagado de Green API',
    phoneNumber: `591${celular}`,
    requiresPaidPlan: true
  };

  /* CÓDIGO ORIGINAL - REQUIERE PLAN PAGADO
  const url = `https://api.green-api.com/waInstance${GREEN_API_INSTANCE_ID}/checkWhatsapp/${GREEN_API_TOKEN}`;
  
  const body = {
    phoneNumber: `591${celular}`
  };
  
  try {
    console.log(`🔍 Verificando número WhatsApp: 591${celular}`);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.existsWhatsapp) {
      console.log(`✅ Número 591${celular} existe en WhatsApp`);
      return { exists: true };
    } else {
      console.log(`❌ Número 591${celular} NO existe en WhatsApp`);
      return { exists: false, error: 'Número no registrado en WhatsApp' };
    }
  } catch (error) {
    console.error(`⚠️ Error verificando número ${celular}:`, error.message);
    return { exists: false, error: error.message };
  }
  */
}

async function enviarNotificacionWhatsApp(datos) {
  const { 
    celular1, 
    celular2, 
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
  if (!GREEN_API_INSTANCE_ID || !GREEN_API_TOKEN) {
    console.log('⚠️ Green API no configurado. Configura las credenciales en .env');
    return { success: false, error: 'Credenciales no configuradas' };
  }
  
  // Preparar lista de celulares (filtrar vacíos y null)
  const celulares = [];
  if (celular1 && celular1.trim() !== '') celulares.push(celular1.trim());
  if (celular2 && celular2.trim() !== '') celulares.push(celular2.trim());
  
  if (celulares.length === 0) {
    console.log('⚠️ No hay números de celular para enviar');
    return { success: false, error: 'Sin números de celular' };
  }
  
  // Mensaje a enviar
  const mensaje = `🏛️ *NOTIFICACIÓN JUDICIAL*

📋 *Caso:* ${numero_caso}
👤 *Nombre:* ${nombre_completo}
🆔 *CI:* ${ci}
📍 *Dirección:* ${direccion}
⚖️ *Tipo:* ${tipo_acusacion}

⚠️ *IMPORTANTE:*
Se intentó notificarle en su domicilio pero no se le encontró.
*Motivo:* ${motivo_ausencia}

Por favor, acérquese al *Tribunal Departamental* para recibir su notificación oficial.

📞 *Contacto:* 74229759
🕐 *Horario:* Lunes a Viernes, 8:00 - 16:00

---
📅 Fecha de visita: ${fecha_registro}
👮 Notificador: ${notificador}`;

  console.log(`📤 Enviando WhatsApp a ${celulares.length} número(s)...`);

  // Enviar a cada celular
  const promesas = celulares.map(async (celular) => {
    const url = `https://api.green-api.com/waInstance${GREEN_API_INSTANCE_ID}/sendMessage/${GREEN_API_TOKEN}`;
    
    const body = {
      chatId: `591${celular}@c.us`,
      message: mensaje
    };
    
    try {
      console.log(`📞 Enviando WhatsApp a: 591${celular}`);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
      });
      
      const result = await response.json();
      
      // Verificar si hay error en la respuesta
      if (!response.ok || result.error) {
        const errorMsg = result.error || `HTTP error! status: ${response.status}`;
        throw new Error(errorMsg);
      }
      
      // Verificar si el mensaje fue enviado exitosamente
      if (result.idMessage) {
        console.log(`✅ WhatsApp enviado exitosamente a ${celular} (ID: ${result.idMessage})`);
        return { 
          celular, 
          success: true, 
          messageId: result.idMessage,
          phoneNumber: `591${celular}`
        };
      } else {
        // Green API puede devolver error si el número no existe
        console.error(`❌ No se pudo enviar a ${celular}:`, result);
        const errorReason = result.message || 'El número no existe en WhatsApp o está bloqueado';
        return { 
          celular, 
          success: false, 
          error: errorReason,
          phoneNumber: `591${celular}`,
          numberNotFound: true
        };
      }
    } catch (error) {
      console.error(`❌ Error enviando WhatsApp a ${celular}:`, error.message);
      
      // Detectar si es error de número no encontrado
      const isNumberNotFound = error.message.includes('not found') || 
                               error.message.includes('does not exist') ||
                               error.message.includes('invalid number');
      
      return { 
        celular, 
        success: false, 
        error: error.message,
        phoneNumber: `591${celular}`,
        numberNotFound: isNumberNotFound
      };
    }
  });
  
  const resultados = await Promise.all(promesas);
  
  // Resumen detallado
  const exitosos = resultados.filter(r => r.success);
  const fallidos = resultados.filter(r => !r.success);
  const numerosInvalidos = resultados.filter(r => r.numberNotFound);
  
  console.log(`\n📊 WhatsApp enviados: ${exitosos.length}/${celulares.length}`);
  
  if (numerosInvalidos.length > 0) {
    console.log(`⚠️ Números NO encontrados en WhatsApp:`);
    numerosInvalidos.forEach(r => {
      console.log(`   ❌ ${r.phoneNumber} - ${r.error}`);
    });
  }
  
  // Determinar si la operación fue exitosa
  const todosExitosos = exitosos.length === celulares.length;
  
  return { 
    success: todosExitosos, 
    resultados,
    exitosos: exitosos.length,
    fallidos: fallidos.length,
    total: celulares.length,
    numerosInvalidos: numerosInvalidos.map(r => ({
      celular: r.celular,
      phoneNumber: r.phoneNumber,
      error: r.error
    }))
  };
}

/**
 * Verifica el estado de entrega de un mensaje de WhatsApp
 * @param {string} messageId - ID del mensaje enviado por Green API
 * @returns {Promise<Object>} { status: string, timestamp: string }
 */
async function verificarEstadoMensaje(messageId) {
  if (!GREEN_API_INSTANCE_ID || !GREEN_API_TOKEN) {
    return { 
      success: false, 
      error: 'Credenciales de Green API no configuradas' 
    };
  }

  // NOTA: Green API plan gratuito NO soporta verificación de estado de mensajes
  // La verificación de estado (delivered/read) requiere plan PAGADO
  // Por ahora, simulamos estados basados en tiempo transcurrido
  
  try {
    console.log(`🔍 Verificando estado del mensaje: ${messageId}`);
    console.log(`⚠️ NOTA: La verificación real de estado requiere plan PAGADO de Green API`);
    
    // No cambiamos el estado - se debe actualizar manualmente con botones
    const estadoLegible = 'sin_confirmar';
    const descripcion = 'Usa los botones ✓ o ✓✓ para confirmar manualmente';
    
    console.log(`⚠️ Estado: ${estadoLegible}`);
    
    return {
      success: true,
      messageId,
      status: 'sent',
      estadoLegible,
      descripcion,
      timestamp: new Date().toISOString(),
      requiresPaidPlan: true,
      noChange: true // Indica que no se debe actualizar el estado
    };
    
  } catch (error) {
    console.error('❌ Error al verificar estado del mensaje:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = { 
  enviarNotificacionWhatsApp,
  verificarNumeroWhatsApp,
  verificarEstadoMensaje
};
