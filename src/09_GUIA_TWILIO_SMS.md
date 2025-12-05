# 📲 Guía de Configuración: Twilio SMS

## 🎯 ¿Por qué Twilio SMS?
- ✅ **100 SMS GRATIS al mes** (suficiente para pruebas y casos reales)
- ✅ Llega sin internet (personas mayores sin smartphone)
- ✅ Muy económico después: ~$0.01 por SMS
- ✅ Confiable y profesional
- ✅ Fácil integración con n8n

---

## 📝 PASO 1: Crear Cuenta Twilio (GRATIS)

### 1.1 Registro
1. Ve a: **https://www.twilio.com/try-twilio**
2. Completa el formulario:
   - First name / Last name
   - Email
   - Password (fuerte)
3. Click **Start your free trial**

### 1.2 Verificación
1. Verifica tu email (revisa spam)
2. Verifica tu número personal de teléfono
3. Twilio te enviará un código SMS de verificación

### 1.3 Seleccionar Productos
- Marca: **SMS**
- Skip otros productos por ahora
- Click **Continue**

---

## 📱 PASO 2: Obtener Número de Teléfono Twilio

### 2.1 Conseguir número gratuito
1. En el dashboard, click **Get a Trial Number**
2. Twilio te asignará un número automáticamente
3. **MUY IMPORTANTE**: Copia este número (formato: +1XXXXXXXXXX)
4. Click **Choose this Number**

### 2.2 ⚠️ Limitación de Trial
- **Solo puedes enviar SMS a números verificados en tu cuenta**
- Para producción necesitas upgrade (~$20 inicial)
- Para pruebas, verifica tu número personal primero

---

## 🔑 PASO 3: Obtener Credenciales API

### 3.1 Account SID y Auth Token
1. En el dashboard principal, busca:
   ```
   Account Info
   ├─ Account SID: ACxxxxxxxxxxxxxxxxxxxxxxx
   └─ Auth Token: [Show] → Click para ver
   ```
2. **Copia ambos** (los necesitarás en el .env)

### 3.2 Formato de las credenciales
```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1XXXXXXXXXX
```

---

## 🔐 PASO 4: Verificar Números de Destino (Trial)

### 4.1 Agregar números verificados
1. En el menú izquierdo: **Phone Numbers** → **Verified Caller IDs**
2. Click **Add a new Caller ID**
3. Ingresa el número boliviano (formato: +591XXXXXXXX)
4. Twilio te llamará o enviará SMS con código
5. Ingresa el código para verificar

### 4.2 Formato de números bolivianos
```javascript
// Celular boliviano
+59178945612  // ✅ Correcto
+591 78945612 // ✅ Correcto (con espacio)
78945612      // ❌ Incorrecto (falta +591)
```

---

## 💰 PASO 5: Upgrade (Opcional - Para Producción)

### 5.1 ¿Cuándo hacer upgrade?
- ✅ Trial: 100 SMS gratis, solo a números verificados
- ✅ Producción: Enviar a cualquier número (+$20 recarga inicial)

### 5.2 Costos de producción
- **Número local USA**: $1.15/mes
- **SMS saliente**: ~$0.0079 por SMS
- **Recarga mínima**: $20

### 5.3 Para hacer upgrade
1. En el dashboard: **Upgrade account**
2. Agregar método de pago
3. Recargar $20 mínimo

---

## 🔧 PASO 6: Configuración en tu Proyecto

### 6.1 Agregar a .env
```env
# Twilio SMS Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1XXXXXXXXXX
```

### 6.2 Instalar dependencia
```bash
npm install twilio
```

---

## 🧪 PASO 7: Probar Envío

### 7.1 Verificar tu número personal primero
- Ve a **Verified Caller IDs**
- Verifica tu celular personal (+591XXXXXXXX)

### 7.2 Enviar SMS de prueba
```javascript
const twilio = require('twilio');
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

client.messages.create({
  body: '🔔 Prueba SMS desde Tribunal',
  from: process.env.TWILIO_PHONE_NUMBER,
  to: '+591XXXXXXXX' // Tu número verificado
})
.then(message => console.log('✅ SMS enviado:', message.sid))
.catch(error => console.error('❌ Error:', error));
```

---

## 🚨 Solución de Problemas

### Error: "Unverified numbers"
```
The number +591XXXXXXXX is unverified. 
Trial accounts cannot send messages to unverified numbers
```
**Solución**: Verifica el número en **Verified Caller IDs** primero

### Error: "Invalid 'To' Phone Number"
```
The 'To' phone number +59178945612 is not valid
```
**Solución**: Verifica que el número tenga formato internacional correcto (+591XXXXXXXX)

### Error: "Authenticate"
```
Authentication Error - invalid signature
```
**Solución**: Verifica que Account SID y Auth Token sean correctos en .env

### SMS no llega
1. Revisa el dashboard Twilio → **Logs** → **SMS Logs**
2. Verifica el estado: `delivered`, `failed`, `undelivered`
3. Si es `failed`, revisa el error code

---

## 🌐 PASO 8: Integración con n8n

### 8.1 Crear Webhook en n8n
1. Crear nuevo workflow: **"SMS Tribunal"**
2. Agregar nodo: **Webhook**
   - Method: POST
   - Path: webhook/enviar-sms
3. Agregar nodo: **Twilio**
   - Credentials: Account SID + Auth Token
   - Operation: Send SMS
   - From: {{$node["Webhook"].json["body"]["fromNumber"]}}
   - To: {{$node["Webhook"].json["body"]["toNumber"]}}
   - Message: {{$node["Webhook"].json["body"]["message"]}}

### 8.2 Probar desde tu aplicación
```javascript
// Enviar SMS vía n8n
const response = await fetch('http://localhost:5678/webhook/enviar-sms', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    fromNumber: process.env.TWILIO_PHONE_NUMBER,
    toNumber: '+591XXXXXXXX',
    message: '🔔 Notificación desde Tribunal'
  })
});
```

---

## 📊 Monitoreo y Logs

### Ver logs en Twilio
1. Dashboard → **Monitor** → **Logs** → **Messaging**
2. Aquí verás:
   - ✅ SMS enviados exitosamente
   - ❌ SMS fallidos (con error code)
   - 💰 Costo de cada SMS
   - 📊 Estado de entrega

---

## ✅ Checklist de Configuración

- [ ] Cuenta Twilio creada
- [ ] Email verificado
- [ ] Número Twilio obtenido (+1XXXXXXXXXX)
- [ ] Account SID copiado
- [ ] Auth Token copiado
- [ ] Números de destino verificados (si es Trial)
- [ ] Credenciales agregadas a .env
- [ ] Dependencia `twilio` instalada
- [ ] Prueba de envío exitosa
- [ ] Workflow n8n configurado (opcional)

---

## 🎓 Recursos Adicionales

- **Dashboard Twilio**: https://console.twilio.com/
- **Documentación**: https://www.twilio.com/docs/sms
- **Pricing**: https://www.twilio.com/sms/pricing
- **Status Page**: https://status.twilio.com/

---

## 💡 Recomendación

Para tu proyecto del Tribunal:

1. **Fase 1 - Pruebas** (AHORA):
   - Usa Trial gratuito (100 SMS)
   - Verifica 2-3 números de prueba
   - Valida que todo funcione

2. **Fase 2 - Producción** (Cuando tengas casos reales):
   - Upgrade con $20
   - Ya puedes enviar a cualquier número boliviano
   - Costo: ~$0.01 por SMS
   - Con $20 tienes ~2,500 SMS

**Próximos pasos**: Una vez tengas las credenciales, dame el Account SID, Auth Token y número Twilio para configurarlo en el sistema.
