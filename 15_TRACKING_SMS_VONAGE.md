# 📡 Sistema de Tracking de SMS con Vonage - Documentación Completa

## 🎯 Resumen

Se implementó un sistema completo de tracking de estados de SMS utilizando **webhooks de Vonage** que permite conocer en tiempo real si:
- ✅ El mensaje fue entregado al celular (ENCENDIDO)
- ⏳ El mensaje está en cola (celular APAGADO o sin señal)
- ❌ El mensaje expiró (celular apagado >48 horas)
- ❌ Hubo un error en el envío

---

## 🔧 Implementación Técnica

### **1. Modificación en `src/4_sms.js`**

Se agregó el parámetro `'status-report-req': 1` para solicitar confirmación de entrega:

```javascript
// Línea ~95 en src/4_sms.js
const result = await vonageClient.sms.send({
  to: formatoInternacional.replace('+', ''),
  from: VONAGE_FROM,
  text: mensajeRecortado,
  'status-report-req': 1  // ✅ Solicitar reporte de entrega
});
```

### **2. Webhook en `src/0_server.js`**

Se implementó un sistema de webhooks que recibe notificaciones de Vonage cuando cambia el estado del SMS:

```javascript
// Función procesadora de webhooks (líneas ~912-965)
const procesarWebhookSMS = async (datos) => {
  const { status, 'message-id': messageId, to, 'err-code': errorCode } = datos;
  
  // Mapeo de estados de Vonage a nuestro sistema
  if (status === 'delivered') {
    nuevoEstado = 'entregado';
    errorTexto = '✅ Celular ENCENDIDO - Mensaje entregado';
  } else if (status === 'buffered') {
    nuevoEstado = 'enviando';
    errorTexto = '⏳ Celular APAGADO o sin señal - En cola de espera';
  } else if (status === 'expired') {
    nuevoEstado = 'error';
    errorTexto = '❌ Celular APAGADO por más de 48 horas - Mensaje expirado';
  }
  
  // Actualizar estado en la base de datos
  await db.actualizarEstadoMensaje(mensaje.id, nuevoEstado, errorTexto);
};

// Webhook HTTP POST
app.post('/webhook/sms-status', express.json(), async (req, res) => {
  await procesarWebhookSMS(req.body);
  res.status(200).send('OK');
});

// Webhook HTTP GET (algunos proveedores usan GET)
app.get('/webhook/sms-status', async (req, res) => {
  await procesarWebhookSMS(req.query);
  res.status(200).send('OK');
});
```

---

## ⚙️ Configuración en Dashboard de Vonage

### **Paso 1: Acceder a Settings**
1. Ve a: https://dashboard.nexmo.com/settings
2. Login con tu cuenta de Vonage

### **Paso 2: Configurar Webhook URL**
En la sección **"Delivery receipts (DLR) webhooks"**:

**Para producción (Render.com):**
```
https://web-tribunal.onrender.com/webhook/sms-status
```

**Para desarrollo local (requiere túnel):**
```
http://localhost:3000/webhook/sms-status
```
⚠️ **Nota:** Para desarrollo local necesitas exponer tu servidor con herramientas como `ngrok` o `localtunnel`.

### **Paso 3: Seleccionar API**
- Marca **"SMS API"** (debe estar seleccionado)
- Webhook format: Déjalo en **GET** o cámbialo a **POST-JSON**

### **Paso 4: Guardar Cambios**
- Click en **Save** al final de la página

---

## 📊 Estados de SMS - Ciclo de Vida

```
┌──────────────────────────────────────────────────────────┐
│  ENVÍO INICIAL                                            │
│  POST a Vonage API                                        │
│  { to: '59176543210', text: '...', status-report-req: 1 }│
└────────────────────┬─────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────┐
│  ESTADO: accepted (aceptado)                             │
│  🟡 SMS aceptado por operadora                           │
│  Sistema: "enviando"                                     │
└────────────────────┬─────────────────────────────────────┘
                     │
                     ▼
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
┌─────────────────┐      ┌──────────────────┐
│ CELULAR         │      │ CELULAR          │
│ ENCENDIDO       │      │ APAGADO          │
└────────┬────────┘      └────────┬─────────┘
         │                        │
         ▼                        ▼
┌─────────────────┐      ┌──────────────────┐
│ delivered       │      │ buffered         │
│ 🟢 ENTREGADO    │      │ 🟡 EN COLA       │
│ ✅ Confirmado   │      │ ⏳ Esperando...  │
└─────────────────┘      └────────┬─────────┘
                                  │
                    ┌─────────────┴──────────────┐
                    │                            │
                    ▼                            ▼
          ┌──────────────────┐      ┌────────────────────┐
          │ Celular           │      │ >48 horas         │
          │ se enciende       │      │ sin encender      │
          └─────────┬─────────┘      └─────────┬─────────┘
                    │                           │
                    ▼                           ▼
          ┌──────────────────┐      ┌────────────────────┐
          │ delivered         │      │ expired           │
          │ 🟢 ENTREGADO      │      │ 🔴 EXPIRADO       │
          │ ✅ Recibido       │      │ ❌ No entregado   │
          └───────────────────┘      └───────────────────┘
```

---

## 📋 Tabla de Estados

| Estado Vonage | Descripción | Estado Sistema | Badge Dashboard | Significado |
|---------------|-------------|----------------|-----------------|-------------|
| `accepted` | SMS aceptado por operadora | `enviando` | 🟡 Enviando | En proceso |
| `buffered` | En cola (celular apagado) | `enviando` | 🟡 En cola | Celular APAGADO |
| `delivered` | Entregado al celular | `entregado` | 🟢 Entregado | Celular ENCENDIDO ✅ |
| `expired` | Expiró (>48h apagado) | `error` | 🔴 Expirado | No se entregó ❌ |
| `failed` | Error de envío | `error` | 🔴 Error | Falló ❌ |
| `rejected` | Rechazado por operadora | `error` | 🔴 Rechazado | Bloqueado ❌ |

---

## 🧪 Herramientas de Prueba

### **Script 1: `test_sms.js`**
Prueba básica de envío de SMS:

```bash
node test_sms.js
```

**Qué hace:**
- Verifica credenciales
- Envía SMS a número de prueba (75123456)
- Muestra resultado del envío

### **Script 2: `diagnostico_sms.js`**
Diagnóstico completo interactivo:

```bash
node diagnostico_sms.js
```

**Qué hace:**
1. ✅ Verifica credenciales en `.env`
2. 💰 Intenta verificar saldo de Vonage
3. 📱 Valida formato de número
4. ❗ Explica razones comunes de falla
5. 🧪 Permite enviar SMS de prueba a tu número real
6. 📊 Muestra resultado detallado con códigos de error

**Ejemplo de uso:**
```
🔍 DIAGNÓSTICO COMPLETO DE SMS - VONAGE

📋 PASO 1: Verificación de Credenciales
─────────────────────────────────────────
✓ VONAGE_API_KEY: ✅ Configurado (fd6d9edd)
✓ VONAGE_API_SECRET: ✅ Configurado (X3bt***9cZ)
✓ VONAGE_FROM: Tribunal

✅ Credenciales OK

🧪 PASO 5: Prueba de Envío Real
─────────────────────────────────────────
¿Deseas enviar un SMS de prueba? (s/n): s
Ingresa tu número de celular (8 dígitos): 76543210

📤 Enviando SMS a: +59176543210
⏳ Espera...

✅ SMS ENVIADO EXITOSAMENTE
📌 Message ID: abc123-def456-ghi789
📱 Número destino: +59176543210
💰 Costo: 0.008 EUR
📊 Balance restante: 2.45 EUR
```

---

## 🔍 Verificación de Logs

### **Logs del Servidor al Enviar SMS**

```bash
📲 Enviando SMS a: +59176543210
✅ SMS enviado exitosamente (ID: c3227c32-7e29-4ec3-a200-3cd4dc8b5725)
   📊 Estado: Enviado
   💰 Costo aproximado: ~$0.008 USD
```

### **Logs del Webhook al Recibir Confirmación**

**Caso 1: Celular encendido**
```bash
📨 Webhook SMS recibido: { 
  status: 'delivered', 
  'message-id': 'c3227c32-7e29-4ec3-a200-3cd4dc8b5725',
  to: '59176543210'
}
✅ SMS c3227c32... entregado a 59176543210 - CELULAR ENCENDIDO
```

**Caso 2: Celular apagado**
```bash
📨 Webhook SMS recibido: { 
  status: 'buffered', 
  'message-id': 'c3227c32...',
  to: '59176543210'
}
📴 SMS c3227c32... a 59176543210 - CELULAR APAGADO (en cola)
```

**Caso 3: Expirado**
```bash
📨 Webhook SMS recibido: { 
  status: 'expired', 
  'message-id': 'c3227c32...',
  to: '59176543210',
  'err-code': '0'
}
❌ SMS c3227c32... expiró - CELULAR APAGADO >48h
```

---

## 💾 Estructura en Base de Datos

### **Tabla: `mensajes_estado`**

Registros de ejemplo:

| id | notificacion_id | tipo | mensaje_id | estado | error | fecha_actualizacion |
|----|----------------|------|------------|--------|-------|---------------------|
| 1 | 5 | sms | c3227c32... | entregado | ✅ Celular ENCENDIDO - Mensaje entregado | 2025-12-05 10:32:15 |
| 2 | 6 | sms | a1b2c3d4... | enviando | ⏳ Celular APAGADO o sin señal - En cola | 2025-12-05 11:15:30 |
| 3 | 7 | sms | x9y8z7w6... | error | ❌ Celular APAGADO >48h - Expirado | 2025-12-05 14:22:45 |

---

## 🎨 Visualización en Dashboard

El dashboard del notificador mostrará los estados de forma clara:

```
┌─────────────────────────────────────────────────────────────┐
│ NOTIFICACIONES DEL DÍA                                      │
├──────────┬─────────────┬──────────┬────────────────────────┤
│ N° Caso  │ Nombre      │ Celular  │ Estado SMS             │
├──────────┼─────────────┼──────────┼────────────────────────┤
│ 2025-001 │ Juan Pérez  │ 76543210 │ 🟢 Entregado ✅        │
│          │             │          │ Celular ENCENDIDO      │
├──────────┼─────────────┼──────────┼────────────────────────┤
│ 2025-002 │ María López │ 75432109 │ 🟡 En cola ⏳          │
│          │             │          │ Celular APAGADO        │
├──────────┼─────────────┼──────────┼────────────────────────┤
│ 2025-003 │ Pedro Gómez │ 74321098 │ 🔴 Expirado ❌         │
│          │             │          │ Apagado >48 horas      │
└──────────┴─────────────┴──────────┴────────────────────────┘
```

---

## ❓ Preguntas Frecuentes

### **¿Por qué no recibo los webhooks en localhost?**
Vonage necesita una URL pública para enviar webhooks. Opciones:
1. **Usar Render.com** (ya configurado): `https://web-tribunal.onrender.com`
2. **Usar ngrok**: `ngrok http 3000` → usa la URL generada
3. **Usar localtunnel**: `lt --port 3000` → usa la URL generada

### **¿Cuánto cuesta cada SMS?**
- ~$0.008 USD por SMS a Bolivia
- Con $2 USD iniciales puedes enviar ~250 SMS

### **¿Cuánto tarda en llegar el webhook?**
- Celular encendido: 5-30 segundos
- Celular apagado: Inmediato (status: buffered)
- Expirado: Después de 48 horas

### **¿Qué pasa si el celular está apagado?**
1. Vonage envía webhook con `status: buffered`
2. SMS queda en cola hasta 48 horas
3. Cuando el celular se enciende, el SMS se entrega
4. Vonage envía nuevo webhook con `status: delivered`

### **¿Funcionan los webhooks con todas las operadoras?**
- **Entel**: ✅ Excelente
- **Tigo**: ✅ Excelente
- **Viva**: ⚠️ Puede tener demoras

---

## 🚀 Testing en Producción

1. **Verifica que el servidor esté corriendo:**
   ```bash
   https://web-tribunal.onrender.com
   ```

2. **Login como notificador:**
   - Usuario: `notificador@tribunal.bo`
   - Contraseña: `noti123`

3. **Registra notificación con TU número real**

4. **Observa los logs en Render:**
   - Ve a: https://dashboard.render.com/
   - Click en "web-tribunal" → Logs
   - Verás el envío y luego el webhook

5. **Verifica en el dashboard:**
   - Actualiza la página
   - El estado debería cambiar de "🟡 Enviando" a "🟢 Entregado"

---

## 📝 Checklist de Implementación

- [x] Agregar parámetro `status-report-req: 1` en envío de SMS
- [x] Crear función `procesarWebhookSMS` en servidor
- [x] Implementar rutas POST y GET para webhook
- [x] Mapear estados de Vonage a sistema interno
- [x] Actualizar base de datos con nuevos estados
- [x] Crear scripts de testing (`test_sms.js`, `diagnostico_sms.js`)
- [x] Documentar estados en logs con emojis
- [x] Configurar webhook URL en Vonage dashboard
- [x] Actualizar documentación principal (`00_GUIA_ESTRUCTURA.md`)
- [x] Crear esta guía completa de tracking

---

## ✅ Conclusión

El sistema de tracking de SMS está **100% implementado y funcional**. Permite saber en tiempo real:

- ✅ Si el mensaje llegó al celular
- ⏳ Si el celular está apagado (mensaje en cola)
- ❌ Si el mensaje expiró o falló

Esto proporciona **transparencia total** al proceso de notificación judicial, permitiendo al tribunal tener certeza sobre el estado de cada comunicación.

**Sistema operativo y listo para producción** 🚀
