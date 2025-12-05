# 📱 Guía de Pruebas de SMS - Estados de Entrega

## 🔍 Estados de SMS que verás en el dashboard

### Estados Posibles:
1. **Entregado** ✅ (Verde) - El SMS llegó al celular
2. **Error** ❌ (Rojo) - El SMS no se pudo entregar
3. **Enviando** ⏳ (Gris) - El SMS está en tránsito
4. **Sin estado** ⚪ (Gris) - Aún no se ha recibido confirmación

## 🧪 Cómo Probar Diferentes Escenarios

### ✅ Prueba 1: Celular encendido y con señal
**Resultado esperado:** Estado "Entregado" en 5-30 segundos
```
1. Enviar SMS a un número activo
2. El SMS llega inmediatamente
3. Vonage confirma entrega
4. Dashboard muestra "Entregado ✅"
```

### 📴 Prueba 2: Celular apagado
**Resultado esperado:** 
- SMS queda en cola de Vonage (hasta 72 horas)
- Dashboard muestra "Enviando ⏳" 
- Cuando enciendas el celular → SMS llega automáticamente
- Dashboard se actualiza a "Entregado ✅" (requiere webhook)

```
1. Apaga tu celular
2. Envía SMS desde el sistema
3. Dashboard muestra "Enviando"
4. Enciende el celular
5. SMS llega automáticamente
6. Dashboard se actualiza (puede tardar algunos minutos)
```

### 📵 Prueba 3: Celular sin señal
**Resultado esperado:** Similar a celular apagado
```
1. Pon el celular en modo avión
2. Envía SMS desde el sistema
3. Dashboard muestra "Enviando"
4. Desactiva modo avión
5. SMS llega cuando recupera señal
```

### ❌ Prueba 4: Número inexistente
**Resultado esperado:** Estado "Error" inmediatamente
```
1. Envía SMS a número falso (ej: 71111111)
2. Vonage rechaza el número
3. Dashboard muestra "Error ❌"
```

## 🌐 Configuración de Webhooks (para actualizaciones automáticas)

### Opción A: Usar ngrok (Recomendado para desarrollo)

1. **Instalar ngrok:**
```bash
# Descargar de https://ngrok.com/download
# O usar chocolatey en Windows:
choco install ngrok
```

2. **Iniciar túnel:**
```bash
ngrok http 3000
```

3. **Copiar la URL pública** (ej: https://abc123.ngrok.io)

4. **Configurar en Vonage Dashboard:**
   - Ir a: https://dashboard.nexmo.com/settings
   - En "Default SMS Settings"
   - **Delivery receipts:** `https://abc123.ngrok.io/webhook/sms-status`
   - **HTTP Method:** POST
   - Guardar

### Opción B: Usar servidor público (Producción)

Si tu servidor tiene IP pública:
```
https://tu-dominio.com/webhook/sms-status
```

## 📊 Verificar Estados Manualmente

### Desde el Dashboard de Vonage:
1. Ir a: https://dashboard.nexmo.com
2. Click en "Reports" → "SMS Reports"
3. Ver historial de mensajes con estados:
   - **Delivered** = Entregado
   - **Buffered** = En cola (celular apagado)
   - **Expired** = Expiró sin entregar (>72h)
   - **Failed** = Error de envío

### Desde tu Sistema:
```sql
-- Ver estados en tu base de datos
SELECT * FROM mensajes_estado 
WHERE tipo = 'sms' 
ORDER BY fecha_envio DESC;
```

## ⏱️ Tiempos Normales

| Escenario | Tiempo de entrega | Estado inicial | Estado final |
|-----------|-------------------|----------------|--------------|
| Celular activo | 5-30 segundos | Enviando | Entregado |
| Celular apagado | Cuando encienda (hasta 72h) | Enviando | Entregado |
| Sin señal | Cuando recupere señal | Enviando | Entregado |
| Número inválido | Inmediato | Enviando | Error |
| Saldo agotado | Inmediato | - | Error |

## 💰 Costos de Vonage

- **SMS a Bolivia:** ~$0.008 USD por mensaje
- **Tu saldo:** $2.00 USD (gratis al registrarse)
- **Cantidad aprox:** 250 SMS con el saldo inicial
- **Recarga:** https://dashboard.nexmo.com/billing-and-payments

## 🐛 Solución de Problemas

### El SMS no llega:
1. ✅ Verificar número (debe empezar con 6 o 7, 8 dígitos)
2. ✅ Revisar saldo en Vonage Dashboard
3. ✅ Ver logs del servidor (consola)
4. ✅ Verificar credenciales en `.env`

### Dashboard no actualiza estado:
1. ✅ Webhooks no configurados (usar ngrok)
2. ✅ Vonage aún procesando (esperar 1-2 minutos)
3. ✅ Recargar página del dashboard

### Mensaje con error:
1. ✅ Número inexistente
2. ✅ Formato incorrecto
3. ✅ Saldo insuficiente
4. ✅ API Key/Secret incorrectas

## 🔗 Links Útiles

- Dashboard Vonage: https://dashboard.nexmo.com
- API Docs: https://developer.vonage.com/messaging/sms/overview
- Verificar saldo: https://dashboard.nexmo.com/billing-and-payments
- SMS Reports: https://dashboard.nexmo.com/reports/sms

## 📝 Notas Importantes

1. **SMS vs WhatsApp:**
   - WhatsApp: Gratis, requiere internet, entrega inmediata
   - SMS: Pago ($0.008), sin internet, funciona siempre

2. **Celular apagado:**
   - SMS se guarda en red operadora
   - Se entrega automáticamente al encender
   - No necesita reenvío manual

3. **Webhook vs Consulta manual:**
   - Con webhook: Actualización automática en tiempo real
   - Sin webhook: Ver estado en Vonage Dashboard manualmente

4. **Persistencia:**
   - Vonage guarda SMS hasta 72 horas
   - Después de 72h sin entregar → Estado "Expired"
