// 3_gmail.js - Envío de notificaciones por Gmail usando Nodemailer
require('dotenv').config({ path: './config/.env' });
const nodemailer = require('nodemailer');

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

let transporter = null;

// Inicializar transporter de Gmail si las credenciales están configuradas
if (GMAIL_USER && GMAIL_APP_PASSWORD && 
    GMAIL_USER !== 'tu_email@gmail.com') {
  try {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD
      }
    });
    console.log('✅ Cliente Gmail (Nodemailer) inicializado correctamente');
  } catch (error) {
    console.error('❌ Error inicializando cliente Gmail:', error.message);
  }
}

/**
 * Valida formato de correo electrónico
 * @param {string} email - Correo electrónico
 * @returns {Object} { valido: boolean, error?: string }
 */
function validarFormatoEmail(email) {
  if (!email || email.trim() === '') {
    return { valido: false, error: 'Correo electrónico vacío' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email.trim())) {
    return { 
      valido: false, 
      error: 'Formato de correo inválido' 
    };
  }

  return { valido: true };
}

/**
 * Envía un correo electrónico usando Gmail
 * @param {string} email - Correo destinatario
 * @param {string} asunto - Asunto del correo
 * @param {string} mensaje - Contenido del mensaje (puede ser HTML)
 * @returns {Promise<Object>} Resultado del envío
 */
async function enviarEmail(email, asunto, mensaje) {
  // Validar credenciales de Gmail
  if (!transporter) {
    return { 
      success: false, 
      error: 'Gmail no configurado - Revisa las credenciales en .env',
      configuracionRequerida: true
    };
  }

  // Validar formato del email
  const validacion = validarFormatoEmail(email);
  if (!validacion.valido) {
    return { 
      success: false, 
      error: validacion.error,
      email: email
    };
  }

  try {
    console.log(`📧 Enviando correo a: ${email}`);
    
    const mailOptions = {
      from: `Tribunal Departamental <${GMAIL_USER}>`,
      to: email,
      subject: asunto,
      html: mensaje,
      // Solicitar confirmación de lectura (puede ser ignorado por el cliente)
      headers: {
        'Disposition-Notification-To': GMAIL_USER,
        'Return-Receipt-To': GMAIL_USER,
        'X-Confirm-Reading-To': GMAIL_USER
      }
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Correo enviado exitosamente (ID: ${info.messageId})`);
    console.log(`📬 Confirmación de lectura solicitada (puede ser ignorada por el destinatario)`);

    return { 
      success: true, 
      messageId: info.messageId,
      email: email,
      response: info.response,
      readReceiptRequested: true
    };

  } catch (error) {
    console.error(`❌ Error enviando correo a ${email}:`, error.message);
    
    let errorDetallado = error.message;

    if (error.message?.includes('Invalid login')) {
      errorDetallado = 'Credenciales incorrectas - Verifica usuario y contraseña de aplicación';
    } else if (error.message?.includes('authentication')) {
      errorDetallado = 'Error de autenticación - Genera una contraseña de aplicación en Gmail';
    }

    return { 
      success: false, 
      error: errorDetallado,
      email: email
    };
  }
}

/**
 * Envía notificación por email con los datos del caso
 * @param {Object} datos - Datos de la notificación
 * @returns {Promise<Object>} Resultado del envío
 */
async function enviarNotificacionEmail(datos) {
  const { 
    numeroCaso, 
    nombreCompleto, 
    ci, 
    direccion,
    tipoAcusacion,
    email,
    personaEncontrada,
    motivoAusencia
  } = datos;

  if (!email) {
    return {
      success: false,
      error: 'No se proporcionó correo electrónico',
      enviados: 0,
      total: 0
    };
  }

  console.log(`📧 Enviando notificación por Email: ${email}`);

  const asunto = `Notificación Judicial - Caso ${numeroCaso}`;
  
  let mensaje = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd;">
      <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">
        🏛️ Tribunal Departamental
      </h2>
      
      <div style="background-color: #f8f9fa; padding: 15px; margin: 20px 0; border-left: 4px solid #3498db;">
        <h3 style="margin-top: 0; color: #2c3e50;">Notificación Judicial</h3>
        <p><strong>Caso:</strong> ${numeroCaso}</p>
        <p><strong>Tipo de Acusación:</strong> ${tipoAcusacion}</p>
      </div>

      <div style="margin: 20px 0;">
        <h4 style="color: #2c3e50;">Datos del Notificado:</h4>
        <p><strong>Nombre Completo:</strong> ${nombreCompleto}</p>
        <p><strong>CI:</strong> ${ci}</p>
        <p><strong>Dirección:</strong> ${direccion}</p>
      </div>

      ${personaEncontrada === 'no' ? `
        <div style="background-color: #fff3cd; padding: 15px; margin: 20px 0; border-left: 4px solid #ffc107;">
          <h4 style="margin-top: 0; color: #856404;">⚠️ Persona No Encontrada</h4>
          <p><strong>Motivo:</strong> ${motivoAusencia || 'No especificado'}</p>
        </div>
      ` : `
        <div style="background-color: #d4edda; padding: 15px; margin: 20px 0; border-left: 4px solid #28a745;">
          <h4 style="margin-top: 0; color: #155724;">✅ Persona Encontrada</h4>
          <p>La notificación fue entregada exitosamente.</p>
        </div>
      `}

      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #6c757d;">
        <p>Este es un correo automático generado por el Sistema de Notificaciones del Tribunal Departamental.</p>
        <p>Por favor no responder a este correo.</p>
      </div>
    </div>
  `;

  try {
    const resultado = await enviarEmail(email, asunto, mensaje);

    if (resultado.success) {
      console.log(`✅ Email enviado correctamente`);
      console.log(`   ✓ Destinatario: ${email}`);
      console.log(`   📬 Message ID: ${resultado.messageId}`);

      return {
        success: true,
        enviados: 1,
        total: 1,
        messageId: resultado.messageId,
        email: email
      };
    } else {
      console.error(`❌ Error al enviar email: ${resultado.error}`);
      
      return {
        success: false,
        enviados: 0,
        total: 1,
        error: resultado.error,
        email: email
      };
    }
  } catch (error) {
    console.error(`❌ Error general al enviar email:`, error);
    
    return {
      success: false,
      enviados: 0,
      total: 1,
      error: error.message
    };
  }
}

module.exports = {
  enviarEmail,
  enviarNotificacionEmail,
  validarFormatoEmail
};
