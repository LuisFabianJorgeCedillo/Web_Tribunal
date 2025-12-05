// email.js - Envío de notificaciones por correo electrónico
require('dotenv').config({ path: './config/.env' });
const nodemailer = require('nodemailer');

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD;

/**
 * Valida formato de email
 * @param {string} email - Email a validar
 * @returns {boolean}
 */
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Verifica si un email existe realmente usando Abstract API
 * @param {string} email - Email a verificar
 * @returns {Promise<Object>}
 */
async function verificarEmailExiste(email) {
  try {
    // Validar formato primero
    if (!validarEmail(email)) {
      return {
        valido: false,
        existe: false,
        razon: 'Formato de email inválido',
        metodo: 'regex'
      };
    }

    // Obtener API Key de Abstract API
    const ABSTRACT_API_KEY = process.env.ABSTRACT_API_KEY;
    
    // NOTA: Abstract API "Email Reputation" NO sirve para validar si un email existe
    // Solo sirve para detectar spam/reputación. Usamos DNS que es más efectivo y gratis.
    if (!ABSTRACT_API_KEY || ABSTRACT_API_KEY === 'tu_api_key_aqui' || true) {
      console.log('ℹ️ Usando verificación DNS (más efectiva para validar existencia)');
      
      // Fallback a verificación DNS si no hay API key
      const dns = require('dns').promises;
      const dominio = email.split('@')[1];
      
      try {
        const records = await dns.resolveMx(dominio);
        
        if (records && records.length > 0) {
          return {
            valido: true,
            existe: 'probable',
            razon: `Dominio ${dominio} tiene ${records.length} servidor(es) de email`,
            metodo: 'dns',
            servidores: records.length
          };
        } else {
          return {
            valido: false,
            existe: false,
            razon: `Dominio ${dominio} no tiene servidores de email`,
            metodo: 'dns'
          };
        }
      } catch (dnsError) {
        return {
          valido: false,
          existe: false,
          razon: `Dominio no existe o sin configuración de email`,
          metodo: 'dns'
        };
      }
    }

    // Verificación con Abstract API (Email Reputation)
    console.log('🔍 Verificando email con Abstract API:', email);
    
    const url = `https://emailreputation.abstractapi.com/v1/?api_key=${ABSTRACT_API_KEY}&email=${encodeURIComponent(email)}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Abstract API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    
    console.log('📊 Respuesta Abstract API:', {
      email: data.email,
      deliverability: data.deliverability,
      quality_score: data.quality_score,
      is_valid_format: data.is_valid_format?.value,
      is_smtp_valid: data.is_smtp_valid?.value,
      is_disposable: data.is_disposable_email?.value
    });

    // Evaluar el resultado
    
    // Email válido y entregable
    if (data.deliverability === 'DELIVERABLE' && data.is_smtp_valid?.value) {
      return {
        valido: true,
        existe: true,
        razon: `Email verificado y activo (Score: ${data.quality_score})`,
        metodo: 'abstract_api',
        score: data.quality_score,
        is_free_email: data.is_free_email?.value,
        is_role_email: data.is_role_email?.value
      };
    }
    
    // Email no entregable (no existe o inválido)
    else if (data.deliverability === 'UNDELIVERABLE') {
      return {
        valido: false,
        existe: false,
        razon: 'Email no existe o buzón inactivo',
        metodo: 'abstract_api',
        score: data.quality_score
      };
    }
    
    // Email temporal/desechable
    else if (data.is_disposable_email?.value === true) {
      return {
        valido: false,
        existe: true,
        razon: 'Email temporal o desechable no permitido',
        metodo: 'abstract_api',
        es_desechable: true
      };
    }
    
    // Email riesgoso o desconocido
    else if (data.deliverability === 'RISKY' || data.deliverability === 'UNKNOWN') {
      return {
        valido: true,
        existe: 'probable',
        razon: `Email con riesgo medio (${data.deliverability}) - Score: ${data.quality_score}`,
        metodo: 'abstract_api',
        score: data.quality_score,
        advertencia: 'Puede fallar al enviar'
      };
    }
    
    // Otros casos
    else {
      return {
        valido: true,
        existe: 'desconocido',
        razon: `Estado: ${data.deliverability} - Score: ${data.quality_score}`,
        metodo: 'abstract_api',
        score: data.quality_score
      };
    }
    
  } catch (error) {
    console.error('❌ Error al verificar email:', error.message);
    
    // En caso de error, hacer fallback a DNS
    try {
      const dns = require('dns').promises;
      const dominio = email.split('@')[1];
      const records = await dns.resolveMx(dominio);
      
      if (records && records.length > 0) {
        return {
          valido: true,
          existe: 'probable',
          razon: 'API no disponible, dominio verificado con DNS',
          metodo: 'dns_fallback',
          error: error.message
        };
      }
    } catch (dnsError) {
      // Ignorar error de DNS
    }
    
    return {
      valido: true,
      existe: 'desconocido',
      razon: 'No se pudo verificar: ' + error.message,
      metodo: 'error',
      error: error.message
    };
  }
}

/**
 * Envía notificación por email
 * @param {Object} datos - Datos de la notificación
 * @returns {Promise<Object>}
 */
async function enviarNotificacionEmail(datos) {
  const { 
    email,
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
  if (!EMAIL_USER || !EMAIL_PASSWORD) {
    console.log('⚠️ Email no configurado. Configura las credenciales en .env');
    return { success: false, error: 'Credenciales de email no configuradas' };
  }
  
  // Validar que haya email
  if (!email || email.trim() === '') {
    console.log('⚠️ No hay email para enviar');
    return { success: false, error: 'Sin email' };
  }
  
  // Validar formato del email
  if (!validarEmail(email)) {
    console.log('❌ Email inválido:', email);
    return { success: false, error: 'Formato de email inválido', emailInvalido: true };
  }
  
  console.log(`📧 Enviando notificación por email a: ${email}`);
  
  try {
    // Configurar transportador de nodemailer
    const transporter = nodemailer.createTransport({
      service: 'gmail', // Puedes cambiar a otro servicio (outlook, yahoo, etc.)
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASSWORD
      }
    });
    
    // Contenido del email
    const asunto = `⚖️ NOTIFICACIÓN JUDICIAL - Caso ${numero_caso}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 8px;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .content {
            padding: 20px;
            background-color: #f9f9f9;
          }
          .info-item {
            margin: 10px 0;
            padding: 10px;
            background-color: white;
            border-left: 4px solid #667eea;
          }
          .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏛️ NOTIFICACIÓN JUDICIAL</h1>
            <p>Tribunal Departamental de Justicia de Chuquisaca</p>
          </div>
          
          <div class="content">
            <h2>Estimado/a ${nombre_completo},</h2>
            
            <p>Le informamos que se ha intentado notificarle personalmente en su domicilio registrado, sin haber sido encontrado/a.</p>
            
            <div class="info-item">
              <strong>📋 Número de Caso:</strong> ${numero_caso}
            </div>
            
            <div class="info-item">
              <strong>👤 Nombre:</strong> ${nombre_completo}
            </div>
            
            <div class="info-item">
              <strong>🆔 CI:</strong> ${ci}
            </div>
            
            <div class="info-item">
              <strong>📍 Dirección:</strong> ${direccion}
            </div>
            
            <div class="info-item">
              <strong>⚖️ Tipo de Acusación:</strong> ${tipo_acusacion}
            </div>
            
            <div class="warning">
              <h3>⚠️ IMPORTANTE</h3>
              <p><strong>Motivo de no notificación:</strong> ${motivo_ausencia}</p>
              <p>Por favor, acérquese al <strong>Tribunal Departamental</strong> para recibir su notificación oficial de manera presencial.</p>
            </div>
            
            <div class="info-item">
              <strong>📞 Contacto:</strong> 74229759
            </div>
            
            <div class="info-item">
              <strong>🕐 Horario de Atención:</strong> Lunes a Viernes, 8:00 - 16:00
            </div>
            
            <div class="info-item">
              <strong>📅 Fecha de visita:</strong> ${fecha_registro}
            </div>
            
            <div class="info-item">
              <strong>👮 Notificador:</strong> ${notificador}
            </div>
            
            <p style="margin-top: 20px; color: #666;">
              Este es un correo automático generado por el sistema de notificaciones del Tribunal Departamental.
              Por favor no responda a este mensaje.
            </p>
          </div>
          
          <div class="footer">
            <p>Tribunal Departamental de Justicia de Chuquisaca</p>
            <p>Órgano Judicial de Bolivia</p>
            <p>&copy; 2025 - Sistema de Notificaciones</p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const textContent = `
NOTIFICACIÓN JUDICIAL
Tribunal Departamental de Justicia de Chuquisaca

Estimado/a ${nombre_completo},

Le informamos que se ha intentado notificarle personalmente en su domicilio registrado, sin haber sido encontrado/a.

📋 Caso: ${numero_caso}
👤 Nombre: ${nombre_completo}
🆔 CI: ${ci}
📍 Dirección: ${direccion}
⚖️ Tipo: ${tipo_acusacion}

⚠️ IMPORTANTE:
Motivo: ${motivo_ausencia}

Por favor, acérquese al Tribunal Departamental para recibir su notificación oficial.

📞 Contacto: 74229759
🕐 Horario: Lunes a Viernes, 8:00 - 16:00

📅 Fecha de visita: ${fecha_registro}
👮 Notificador: ${notificador}

---
Este es un correo automático del Sistema de Notificaciones del Tribunal Departamental.
    `;
    
    // Opciones del email
    const mailOptions = {
      from: `"Tribunal Departamental" <${EMAIL_USER}>`,
      to: email,
      subject: asunto,
      text: textContent,
      html: htmlContent
    };
    
    // Enviar email
    const info = await transporter.sendMail(mailOptions);
    
    console.log(`✅ Email enviado exitosamente a ${email}`);
    console.log(`   📨 Message ID: ${info.messageId}`);
    
    return {
      success: true,
      email: email,
      messageId: info.messageId
    };
    
  } catch (error) {
    console.error(`❌ Error enviando email a ${email}:`, error.message);
    
    // Detectar errores comunes
    const isAuthError = error.message.includes('authentication') || error.message.includes('Invalid login');
    const isInvalidEmail = error.message.includes('recipient') || error.message.includes('Invalid recipient');
    
    return {
      success: false,
      email: email,
      error: error.message,
      authError: isAuthError,
      emailInvalido: isInvalidEmail
    };
  }
}

module.exports = { 
  enviarNotificacionEmail,
  validarEmail,
  verificarEmailExiste
};
