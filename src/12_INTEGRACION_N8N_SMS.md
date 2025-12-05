# 🔄 Integración n8n con SMS Twilio

## 📋 Descripción
Este documento explica cómo integrar n8n con Twilio para enviar SMS de notificación del Tribunal como respaldo o alternativa al sistema principal.

---

## 🎯 Ventajas de usar n8n para SMS

1. **✅ Automatización visual**: Crea workflows sin código
2. **✅ Respaldo automático**: Si falla el envío directo, n8n puede reintentar
3. **✅ Logs centralizados**: Historial de todos los SMS enviados
4. **✅ Múltiples triggers**: Webhook, schedule, database, etc.
5. **✅ Integraciones**: Combina SMS con email, WhatsApp, webhooks

---

## 📝 PASO 1: Configurar Credenciales Twilio en n8n

### 1.1 Crear Credential de Twilio
1. Abre n8n: `http://localhost:5678`
2. Ve a: **Settings** → **Credentials** → **New**
3. Busca: **Twilio**
4. Completa:
   ```
   Credential Name: Twilio - Tribunal SMS
   Account SID: ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   Auth Token: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```
5. Click **Save**

---

## 🔧 PASO 2: Crear Workflow "SMS Tribunal"

### 2.1 Estructura del Workflow

```
Webhook → Function (Formatear) → Twilio (Send SMS) → HTTP Response
```

### 2.2 Configuración paso a paso

#### Nodo 1: Webhook (Trigger)
1. Agregar nodo: **Webhook**
2. Configurar:
   - **HTTP Method**: POST
   - **Path**: `webhook/enviar-sms`
   - **Response Mode**: When Last Node Finishes
   - **Response Code**: 200

#### Nodo 2: Function (Formatear Mensaje)
1. Agregar nodo: **Function**
2. Código JavaScript:
   ```javascript
   // Obtener datos del webhook
   const data = $input.item.json.body;
   
   // Formatear número al formato internacional E.164
   const celular = data.celular || data.numero || '';
   const numeroFormateado = celular.startsWith('+591') 
     ? celular 
     : `+591${celular.replace(/\D/g, '')}`;
   
   // Construir mensaje SMS (máx 1600 caracteres)
   const mensaje = `NOTIFICACION JUDICIAL
Caso: ${data.numero_caso || 'N/A'}
Nombre: ${data.nombre_completo || 'N/A'}
CI: ${data.ci || 'N/A'}

Se intento notificarle en ${data.direccion || 'su domicilio'} pero no se le encontro.
Motivo: ${data.motivo_ausencia || 'Ausente'}

IMPORTANTE: Acerquese al Tribunal Departamental para recibir su notificacion oficial.

Contacto: 74229759
Horario: L-V, 8:00-16:00

Fecha visita: ${data.fecha_registro || new Date().toLocaleString('es-BO')}
Notificador: ${data.notificador || 'Tribunal'}`;
   
   return {
     json: {
       to: numeroFormateado,
       message: mensaje,
       from: data.fromNumber || process.env.TWILIO_PHONE_NUMBER,
       // Datos originales para logs
       caso_id: data.caso_id,
       numero_caso: data.numero_caso,
       celular_original: celular
     }
   };
   ```

#### Nodo 3: Twilio (Send SMS)
1. Agregar nodo: **Twilio**
2. Configurar:
   - **Credential**: Twilio - Tribunal SMS
   - **Resource**: SMS
   - **Operation**: Send
   - **From**: `{{ $json.from }}`
   - **To**: `{{ $json.to }}`
   - **Message**: `{{ $json.message }}`

#### Nodo 4: HTTP Response (Opcional)
1. Agregar nodo: **Respond to Webhook**
2. Configurar:
   - **Response Body**: JSON
   - **Response Data**: Custom
   - **Custom Response**:
     ```json
     {
       "success": true,
       "messageSid": "={{ $json.sid }}",
       "to": "={{ $json.to }}",
       "status": "={{ $json.status }}",
       "timestamp": "={{ $now }}"
     }
     ```

### 2.3 Guardar y Activar
1. Click **Save** (arriba derecha)
2. Click **Active** (toggle en ON)
3. Copiar la URL del webhook

---

## 💻 PASO 3: Integrar con tu Aplicación Node.js

### 3.1 Crear función para enviar via n8n

Agregar al archivo `src/4_sms.js`:

```javascript
/**
 * Envía SMS vía n8n (respaldo/alternativa)
 * @param {Object} notificacion - Datos de la notificación
 * @returns {Promise<Object>} Resultado del envío
 */
async function enviarSMSViaN8n(notificacion) {
  const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_SMS || 'http://localhost:5678/webhook/enviar-sms';
  
  try {
    console.log('🔄 Enviando SMS vía n8n...');
    
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        celular: notificacion.celular,
        numero_caso: notificacion.numero_caso,
        nombre_completo: notificacion.nombre_completo,
        ci: notificacion.ci,
        direccion: notificacion.direccion,
        tipo_acusacion: notificacion.tipo_acusacion,
        motivo_ausencia: notificacion.motivo_ausencia,
        fecha_registro: notificacion.fecha_registro,
        notificador: notificacion.notificador,
        fromNumber: process.env.TWILIO_PHONE_NUMBER
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    console.log('✅ SMS enviado vía n8n');
    console.log(`   SID: ${result.messageSid}`);
    
    return {
      success: true,
      messageSid: result.messageSid,
      to: result.to,
      via: 'n8n'
    };
    
  } catch (error) {
    console.error('❌ Error enviando SMS vía n8n:', error.message);
    return {
      success: false,
      error: error.message,
      via: 'n8n'
    };
  }
}

module.exports = {
  enviarSMS,
  enviarNotificacionSMS,
  enviarSMSViaN8n, // Nueva función
  validarFormatoCelular,
  verificarEstadoSMS
};
```

### 3.2 Agregar variable de entorno

En `config/.env`:
```env
# n8n Webhook para SMS
N8N_WEBHOOK_SMS=http://localhost:5678/webhook/enviar-sms
```

---

## 🧪 PASO 4: Probar el Workflow

### 4.1 Probar desde n8n (Test Manual)
1. En el workflow, click en el nodo **Webhook**
2. Click **Listen for Test Event**
3. Copiar la URL de prueba
4. Usar Postman o cURL:

```bash
curl -X POST http://localhost:5678/webhook-test/enviar-sms \
  -H "Content-Type: application/json" \
  -d '{
    "celular": "78945612",
    "numero_caso": "CASO-001-2025",
    "nombre_completo": "Juan Perez",
    "ci": "12345678",
    "direccion": "Av. Siempre Viva 123",
    "tipo_acusacion": "Intimación de pago",
    "motivo_ausencia": "No se encontró en domicilio",
    "fecha_registro": "2025-01-15 14:30:00",
    "notificador": "Carlos Rodriguez"
  }'
```

### 4.2 Probar desde tu Aplicación
```javascript
const { enviarSMSViaN8n } = require('./src/4_sms');

const notificacion = {
  celular: '78945612',
  numero_caso: 'CASO-001-2025',
  nombre_completo: 'Juan Perez',
  ci: '12345678',
  direccion: 'Av. Siempre Viva 123',
  tipo_acusacion: 'Intimación de pago',
  motivo_ausencia: 'No se encontró en domicilio',
  fecha_registro: '2025-01-15 14:30:00',
  notificador: 'Carlos Rodriguez'
};

const resultado = await enviarSMSViaN8n(notificacion);
console.log('Resultado:', resultado);
```

---

## 📊 PASO 5: Monitoreo y Logs

### 5.1 Ver Ejecuciones en n8n
1. Ve a: **Executions** (menú lateral)
2. Ver historial completo de envíos SMS
3. Click en cada ejecución para ver detalles

### 5.2 Logs útiles
- ✅ **Success**: SMS enviado correctamente
- ⚠️ **Warning**: Número no verificado (Trial)
- ❌ **Error**: Credenciales incorrectas, número inválido

---

## 🔄 PASO 6: Configurar Respaldo Automático

### 6.1 Estrategia Dual: Directo + n8n

Modificar `src/0_server.js`:

```javascript
// Enviar SMS con respaldo n8n
if (notificacion.celular) {
  try {
    // Intentar envío directo primero
    const resultadoSMS = await enviarNotificacionSMS(notificacion);
    
    if (!resultadoSMS.success) {
      // Si falla, intentar vía n8n como respaldo
      console.log('⚠️ Envío directo falló, intentando vía n8n...');
      const resultadoN8n = await enviarSMSViaN8n(notificacion);
      
      if (resultadoN8n.success) {
        console.log('✅ SMS enviado vía n8n (respaldo)');
        req.session.smsResult = {
          success: true,
          via: 'n8n',
          messageSid: resultadoN8n.messageSid
        };
      }
    } else {
      req.session.smsResult = resultadoSMS;
    }
    
  } catch (error) {
    console.log('⚠️ Error en ambos métodos:', error.message);
  }
}
```

---

## 🚨 Solución de Problemas

### Error: "Cannot find module 'twilio'"
```bash
npm install twilio
```

### Error: "Webhook not found"
- Verifica que el workflow esté **activo**
- Copia la URL correcta del webhook
- n8n debe estar corriendo: `npm start`

### Error: "Invalid credentials"
- Verifica Account SID y Auth Token en n8n
- Asegúrate de que no haya espacios extra

### SMS no llega
1. Revisa el workflow en n8n → **Executions**
2. Verifica que el número esté en formato E.164: `+591XXXXXXXX`
3. Si es Trial, verifica el número en Twilio Console

---

## 💡 Workflows Avanzados con n8n

### 1. SMS Programado (Recordatorios)
```
Schedule Trigger → Database Query → Twilio SMS
```
Enviar recordatorios automáticos 24h antes de audiencia.

### 2. SMS + Email + WhatsApp (Triple Canal)
```
Webhook → Split → [Twilio, Gmail, Green API] → Merge → Response
```
Enviar por los 3 canales simultáneamente.

### 3. SMS con Reintentos
```
Webhook → Twilio SMS → IF (Failed) → Wait 5min → Twilio SMS (Retry)
```

### 4. SMS + Registro en Base de Datos
```
Webhook → Twilio SMS → Postgres (Insert Log) → Response
```
Guardar historial de SMS en base de datos.

---

## ✅ Checklist de Configuración

- [ ] Credenciales Twilio configuradas en n8n
- [ ] Workflow "SMS Tribunal" creado y activo
- [ ] URL del webhook copiada
- [ ] Variable N8N_WEBHOOK_SMS agregada a .env
- [ ] Función enviarSMSViaN8n agregada a 4_sms.js
- [ ] Prueba manual exitosa desde n8n
- [ ] Prueba desde aplicación Node.js exitosa
- [ ] Monitoreo de executions activo

---

## 📚 Recursos

- **n8n Docs**: https://docs.n8n.io/
- **Twilio n8n Node**: https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.twilio/
- **n8n Community**: https://community.n8n.io/
- **Webhook Docs**: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/

---

## 🎓 Próximos Pasos

1. **Implementar recordatorios automáticos**:
   - Schedule trigger cada día a las 8:00 AM
   - Query a base de datos: casos pendientes
   - Enviar SMS recordatorio

2. **Dashboard de estadísticas**:
   - Contar SMS enviados por día/mes
   - Calcular costo total
   - Exportar reportes

3. **Integración con otros sistemas**:
   - Webhook cuando SMS es leído (Twilio StatusCallback)
   - Notificar a Slack/Discord cuando falla SMS
   - Sincronizar con Google Sheets

**¡Sistema SMS con n8n configurado! 🚀**
