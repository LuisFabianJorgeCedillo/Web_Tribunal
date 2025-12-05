# 📲 Guía Rápida: Vonage (Nexmo) SMS

## 🎯 ¿Por qué Vonage?
- ✅ **$2 GRATIS** al registrarte (~250 SMS)
- ✅ **Soporta Bolivia** perfectamente
- ✅ **No requiere verificación** de números
- ✅ API más simple que Twilio
- ✅ Empieza a enviar en 5 minutos

---

## 📝 PASO 1: Crear Cuenta (2 minutos)

1. **Ir a**: https://dashboard.nexmo.com/sign-up

2. **Completar formulario**:
   - Email: tu_email@gmail.com
   - Password: (crear una contraseña)
   - First Name / Last Name
   - Company: Tribunal Departamental (o lo que prefieras)
   
3. **Aceptar términos** y click **Sign Up**

4. **Verificar email**: Revisa tu bandeja (y spam)

5. **Login**: https://dashboard.nexmo.com/sign-in

---

## 🔑 PASO 2: Obtener Credenciales (1 minuto)

Una vez dentro del dashboard, verás tu panel principal con:

```
API Settings
├─ API Key: abc123def456
└─ API Secret: xyz789abc123def456
```

**Cópialas** y guárdalas temporalmente.

---

## ⚙️ PASO 3: Configurar en tu Proyecto (1 minuto)

Edita el archivo `config/.env`:

```env
VONAGE_API_KEY=abc123def456
VONAGE_API_SECRET=xyz789abc123def456
VONAGE_FROM=Tribunal
```

**Reemplaza** `abc123def456` con tus credenciales reales.

---

## 🚀 PASO 4: Probar el Sistema (2 minutos)

1. **Iniciar servidor**:
   ```bash
   npm start
   ```

2. **Abrir dashboard**: http://localhost:3000

3. **Registrar notificación**:
   - Seleccionar caso
   - Marcar "NO encontrada"
   - Llenar campo: **"Celular para SMS"** con número boliviano
   - Ejemplo: `78945612`
   - Guardar

4. **Verificar consola**:
   ```
   ✅ Cliente Vonage (Nexmo) inicializado correctamente
   📲 Enviando SMS a: +59178945612
   ✅ SMS enviado exitosamente
   ```

5. **Verificar alerta** en el dashboard (mensaje de éxito)

---

## 💰 Saldo y Costos

### Ver tu saldo
1. Dashboard Vonage → **Balance** (arriba derecha)
2. Verás: `$2.00 USD` (crédito gratis)

### Costos
- **SMS a Bolivia**: ~$0.008 USD (~Bs. 0.05)
- **Con $2 gratis**: ~250 SMS
- **Recarga**: Desde $10 USD

### Ejemplo de uso real
- 50 SMS/mes = $0.40 (~Bs. 2.80)
- 100 SMS/mes = $0.80 (~Bs. 5.60)
- 250 SMS/mes = $2.00 (~Bs. 14)

---

## 📊 Ver Logs de SMS

1. Dashboard Vonage → **Reports** → **SMS**
2. Verás:
   - ✅ SMS enviados exitosamente
   - ⏳ SMS en cola
   - ❌ SMS fallidos
   - 💰 Costo de cada SMS

---

## 🚨 Solución de Problemas

### "Vonage no configurado"
**Solución**: Verifica que agregaste las credenciales en `config/.env`

### "Invalid credentials"
**Solución**: 
- Copia API Key y Secret directamente del dashboard
- No dejes espacios antes/después
- Reinicia el servidor

### "Insufficient balance"
**Solución**: Recarga tu cuenta en Dashboard → **Billing**

### SMS no llega
1. Verifica el número: `+59178945612` (formato correcto)
2. Revisa logs en Vonage Dashboard
3. Confirma que tienes saldo

---

## 🎨 Ventajas vs Twilio

| Característica | Vonage | Twilio |
|----------------|--------|--------|
| Crédito gratis | $2 (~250 SMS) | $0 |
| Soporta Bolivia | ✅ Sí | ✅ Sí (solo pagando) |
| Verificación | ❌ No requiere | ✅ Requiere (Trial) |
| API | 🟢 Simple | 🟡 Media |
| Precio SMS Bolivia | ~$0.008 | ~$0.008 |
| Dashboard | 🟢 Intuitivo | 🟢 Completo |

---

## 📱 Formato de Números

### Bolivia
```javascript
// Correcto
59178945612   // Sin +
+59178945612  // Con + (se elimina automáticamente)

// Incorrecto
78945612      // Sin código país
0059178945612 // Con 00
```

---

## 🔐 Seguridad

- ✅ Credenciales en `.env` (no en código)
- ✅ `.env` en `.gitignore`
- ⚠️ No compartas tu API Secret públicamente
- ✅ Regenera credenciales si se exponen

---

## 💡 Tips Avanzados

### 1. Personalizar remitente
```env
VONAGE_FROM=Tribunal
```
Así el SMS aparece como: "De: Tribunal"

### 2. Ver saldo en tu app
```javascript
const { verificarSaldoVonage } = require('./src/4_sms');
const saldo = await verificarSaldoVonage();
console.log(`Saldo: $${saldo.balance} ${saldo.currency}`);
```

### 3. Recibir SMS (webhook)
Vonage también puede recibir SMS de respuesta. Consulta su documentación.

---

## ✅ Checklist de Configuración

- [ ] Cuenta Vonage creada
- [ ] Email verificado
- [ ] API Key copiada
- [ ] API Secret copiada
- [ ] Credenciales en `.env`
- [ ] Servidor iniciado sin errores
- [ ] Prueba de envío exitosa
- [ ] SMS recibido en celular

---

## 🎓 Recursos

- **Dashboard**: https://dashboard.nexmo.com
- **Documentación**: https://developer.vonage.com/messaging/sms/overview
- **Pricing**: https://www.vonage.com/communications-apis/sms/pricing/
- **Soporte**: https://developer.vonage.com/support

---

## 🚀 Próximos Pasos

1. ✅ **Crear cuenta** (YA)
2. ✅ **Copiar credenciales** (PRÓXIMO)
3. ✅ **Configurar .env** (TE AYUDO)
4. ✅ **Probar envío** (JUNTOS)

---

**¡Con Vonage es MUCHO más fácil que Twilio! 🎉**

Una vez tengas tus credenciales (API Key y Secret), pégalas aquí y te ayudo a configurarlo.
