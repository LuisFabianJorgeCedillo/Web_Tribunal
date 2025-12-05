# 🔐 Configurar Abstract API para Verificación de Emails

## ¿Por qué Abstract API?

Abstract API es el servicio **recomendado** para verificación de emails porque:

- ✅ **Plan gratuito generoso**: 1,000 verificaciones/mes
- ✅ **Verificación completa**: Formato, dominio, SMTP, emails desechables
- ✅ **Rápido**: Respuesta en < 2 segundos
- ✅ **Score de calidad**: Indica la confiabilidad del email (0-1)
- ✅ **Fácil de usar**: Una sola llamada HTTP
- ✅ **Sin tarjeta de crédito**: Para el plan gratuito

---

## 📝 Paso 1: Crear Cuenta en Abstract API

### 1.1 Ir al sitio web

Ve a: **https://www.abstractapi.com/api/email-validation-api**

### 1.2 Hacer clic en "Get Started Free"

![Abstract API - Get Started](https://i.imgur.com/abstract-get-started.png)

### 1.3 Registrarte

Puedes registrarte con:
- 📧 Email
- 🔐 Google
- 🔐 GitHub

**Recomendación**: Usa tu email institucional del Tribunal

### 1.4 Verificar tu email

Abstract API te enviará un email de verificación. Haz clic en el enlace para activar tu cuenta.

---

## 🔑 Paso 2: Obtener tu API Key

### 2.1 Ir al Dashboard

Después de iniciar sesión, serás redirigido al dashboard:
**https://app.abstractapi.com/api/email-validation/dashboard**

### 2.2 Copiar tu API Key

En el dashboard verás:

```
Your API Key
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx1234
                                       [Copy]
```

Haz clic en **[Copy]** para copiar tu API Key.

⚠️ **IMPORTANTE**: Esta API Key es **secreta**. No la compartas públicamente.

### 2.3 Ver tu cuota

En el dashboard verás:

```
Free Plan
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1,000 requests / month
867 remaining this month
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## ⚙️ Paso 3: Configurar en el Sistema

### 3.1 Abrir el archivo `.env`

Abre el archivo: `config/.env` en tu editor de código.

### 3.2 Pegar tu API Key

Encuentra esta línea:
```env
ABSTRACT_API_KEY=tu_api_key_aqui
```

Reemplázala con tu API Key real:
```env
ABSTRACT_API_KEY=abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx1234
```

### 3.3 Guardar el archivo

Guarda el archivo `config/.env`.

⚠️ **IMPORTANTE**: NO compartas este archivo. NO lo subas a GitHub.

---

## 🔄 Paso 4: Reiniciar el Servidor

Para que el sistema lea la nueva API Key, debes **reiniciar el servidor**:

### En Windows (PowerShell):

```powershell
# Detener el servidor (Ctrl+C si está corriendo)
# Luego iniciar de nuevo:
npm start
```

O:

```powershell
taskkill /F /IM node.exe
npm start
```

---

## ✅ Paso 5: Probar la Verificación

### 5.1 Abrir el Dashboard

Ve a: **http://localhost:3000/dashboard**

### 5.2 Crear una Notificación

1. Selecciona un caso
2. Haz clic en "Registrar Notificación"
3. Marca "NO está"
4. Completa el formulario

### 5.3 Ingresar un Email

En el campo "Email", ingresa un email de prueba:

**Email válido**:
```
juan.perez@gmail.com
```

### 5.4 Hacer clic en "Verificar"

Verás:
1. **Spinner**: 🔄 "Verificando..."
2. **Resultado** (después de 1-2 segundos):

**Si el email existe**:
```
✅ Email verificado y activo (Score: 0.95)
```

**Si el email no existe**:
```
❌ Email no existe o buzón inactivo
```

**Si es email temporal**:
```
❌ Email temporal o desechable no permitido
```

---

## 🧪 Ejemplos de Prueba

### Emails para probar:

#### ✅ Emails válidos (existen):
- `test@gmail.com` - Gmail válido
- `info@abstractapi.com` - Email de Abstract
- Tu propio email real

#### ❌ Emails inválidos (no existen):
- `usuarioinexistente99999@gmail.com` - No existe
- `emailfalso@dominiofalso12345.com` - Dominio no existe

#### ⚠️ Emails temporales (serán rechazados):
- `test@mailinator.com` - Email temporal
- `test@guerrillamail.com` - Email desechable

---

## 📊 Entender los Resultados

### Resultado: DELIVERABLE ✅
```json
{
  "deliverability": "DELIVERABLE",
  "quality_score": 0.95,
  "is_smtp_valid": true
}
```

**Significado**: Email válido y activo. Se puede enviar.

---

### Resultado: UNDELIVERABLE ❌
```json
{
  "deliverability": "UNDELIVERABLE",
  "quality_score": 0.20,
  "is_smtp_valid": false
}
```

**Significado**: Email no existe o buzón inactivo.

---

### Resultado: RISKY ⚠️
```json
{
  "deliverability": "RISKY",
  "quality_score": 0.60,
  "is_smtp_valid": true
}
```

**Significado**: Email existe pero puede fallar (buzón lleno, temporalmente inactivo, etc.).

---

### Resultado: Email desechable 🗑️
```json
{
  "is_disposable_email": true
}
```

**Significado**: Email temporal (como mailinator.com, guerrillamail.com).

---

## 📈 Monitorear tu Uso

### Ver cuántas verificaciones has usado:

1. Ve a: https://app.abstractapi.com/api/email-validation/dashboard
2. Verás:
   ```
   867 / 1,000 requests remaining this month
   ```

### ¿Qué pasa si llegas al límite?

Si usas las 1,000 verificaciones gratuitas del mes:

**Opción 1: Esperar al siguiente mes**
- La cuota se renueva automáticamente cada mes
- No pierdes tu API Key

**Opción 2: Actualizar a plan de pago**
- **Starter**: $19/mes - 5,000 requests
- **Professional**: $49/mes - 25,000 requests
- **Enterprise**: $99/mes - 100,000 requests

**Opción 3: Sistema usa fallback automático**
- Si no hay más requests, el sistema usa verificación DNS (gratis)
- Menos precisa (85%) pero funcional

---

## 🔐 Seguridad

### ¿Es seguro usar Abstract API?

**Sí**, porque:

1. ✅ **HTTPS**: Todas las comunicaciones están encriptadas
2. ✅ **No almacena emails**: Abstract no guarda los emails verificados
3. ✅ **GDPR compliant**: Cumple con regulaciones de privacidad
4. ✅ **No spam**: Abstract no envía emails a las direcciones verificadas

### ¿Qué datos se envían?

Solo se envía:
- El email a verificar
- Tu API Key (para autenticación)

**NO se envía**:
- Nombre de la persona
- Información del caso
- Otros datos personales

---

## 🆘 Solución de Problemas

### Error: "Abstract API Key no configurada"

**Causa**: La API Key no está en el archivo `.env` o está mal copiada.

**Solución**:
1. Abre `config/.env`
2. Verifica que la línea sea: `ABSTRACT_API_KEY=tu_api_key_aqui`
3. Reemplaza `tu_api_key_aqui` con tu API Key real
4. Guarda el archivo
5. Reinicia el servidor

---

### Error: "API request failed: 401 Unauthorized"

**Causa**: La API Key es incorrecta o inválida.

**Solución**:
1. Ve a https://app.abstractapi.com/api/email-validation/dashboard
2. Copia de nuevo tu API Key
3. Pégala en `config/.env`
4. Reinicia el servidor

---

### Error: "API request failed: 429 Too Many Requests"

**Causa**: Has superado las 1,000 verificaciones gratuitas del mes.

**Solución**:
1. Espera al siguiente mes (la cuota se renueva automáticamente)
2. O actualiza a un plan de pago
3. El sistema usará verificación DNS como fallback (menos precisa pero funcional)

---

### Mensaje: "API no disponible, dominio verificado con DNS"

**Causa**: Abstract API no está disponible temporalmente.

**Solución**:
- No te preocupes, el sistema usa automáticamente verificación DNS
- Es menos precisa pero funcional
- Intenta nuevamente más tarde

---

## 💰 Planes y Precios

### Plan Gratuito (Actual)
- ✅ **Costo**: $0/mes
- ✅ **Requests**: 1,000/mes
- ✅ **Todas las funciones**: Verificación completa
- ✅ **Sin tarjeta de crédito**

### Plan Starter
- 💵 **Costo**: $19/mes
- 📊 **Requests**: 5,000/mes
- ⚡ **Soporte**: Email

### Plan Professional
- 💵 **Costo**: $49/mes
- 📊 **Requests**: 25,000/mes
- ⚡ **Soporte**: Prioritario

### Plan Enterprise
- 💵 **Costo**: $99/mes
- 📊 **Requests**: 100,000/mes
- ⚡ **Soporte**: Dedicado

**Recomendación para el Tribunal**: 
- Empezar con plan gratuito (1,000/mes)
- Si se necesitan más, considerar Starter ($19/mes = 5,000/mes)

---

## 📊 Comparación: Con vs Sin Abstract API

### SIN Abstract API (Solo DNS):

```
Precisión previa: ~85%
Detecta:
  ✅ Dominios inexistentes
  ✅ Dominios sin servidores de email
  ❌ NO detecta emails específicos inválidos
  ❌ NO detecta emails temporales
  ❌ NO da score de calidad
```

### CON Abstract API:

```
Precisión previa: ~98%
Detecta:
  ✅ Dominios inexistentes
  ✅ Dominios sin servidores de email
  ✅ Emails específicos inválidos
  ✅ Emails temporales/desechables
  ✅ Da score de calidad (0-1)
  ✅ Detecta emails de roles (info@, admin@, etc.)
  ✅ Verifica si es email gratis (Gmail, Hotmail, etc.)
```

---

## 🎯 Recomendaciones

### Para el Administrador:

1. ✅ **Usa tu email institucional** para registrarte en Abstract API
2. ✅ **Monitorea tu uso mensual** para no exceder 1,000 requests
3. ✅ **Guarda tu API Key** en un lugar seguro
4. ✅ **No compartas** tu API Key públicamente
5. ✅ **Revoca y regenera** tu API Key si sospechas que fue comprometida

### Para los Notificadores:

1. ✅ **Siempre usa el botón "Verificar"** antes de enviar
2. ✅ **Presta atención a las alertas** (verde = válido, rojo = inválido)
3. ✅ **Si dice "Email temporal"**, pide otro email a la persona
4. ✅ **Si no puedes verificar**, puedes continuar (se detectará al enviar)

---

## 🔗 Enlaces Útiles

- **Dashboard de Abstract API**: https://app.abstractapi.com/api/email-validation/dashboard
- **Documentación oficial**: https://docs.abstractapi.com/email-validation
- **Planes y precios**: https://www.abstractapi.com/api/email-validation-api#pricing
- **Soporte**: support@abstractapi.com

---

## ✅ Checklist de Configuración

- [ ] Crear cuenta en Abstract API
- [ ] Verificar email de la cuenta
- [ ] Copiar API Key del dashboard
- [ ] Pegar API Key en `config/.env`
- [ ] Guardar archivo `.env`
- [ ] Reiniciar servidor (`npm start`)
- [ ] Probar con email válido
- [ ] Probar con email inválido
- [ ] Verificar que aparecen resultados correctos

---

**Fecha de creación**: Diciembre 2024  
**Última actualización**: Diciembre 2024  
**Versión del sistema**: 2.2 (Verificación Avanzada de Email)
