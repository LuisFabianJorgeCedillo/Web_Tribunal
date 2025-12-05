# Configuración de Email para Notificaciones

Este sistema envía notificaciones por **dos canales**:
- 📱 **WhatsApp** (mediante Green API)
- 📧 **Email** (mediante Gmail)

## ¿Por qué usar Email además de WhatsApp?

1. **Redundancia**: Si un número de WhatsApp no existe o está inactivo, el email sirve como respaldo
2. **Registro formal**: El email proporciona un comprobante formal de la notificación
3. **Mayor alcance**: Algunas personas revisan más su email que WhatsApp
4. **Evidencia**: El email queda registrado permanentemente en ambas bandejas (enviados y recibidos)

## Configuración de Gmail

### Paso 1: Habilitar verificación en dos pasos

Para usar Gmail con aplicaciones externas, **debes tener la verificación en dos pasos activada**.

1. Ve a tu cuenta de Google: https://myaccount.google.com/security
2. Busca "Verificación en dos pasos"
3. Actívala siguiendo las instrucciones de Google

### Paso 2: Crear una Contraseña de Aplicación

Una **Contraseña de Aplicación** es una contraseña especial de 16 caracteres que le permite a una aplicación (como este sistema) enviar emails desde tu cuenta Gmail sin usar tu contraseña real.

1. Ve a: https://myaccount.google.com/apppasswords
2. Inicia sesión con tu cuenta de Gmail
3. En "Nombre de la app", escribe: **Sistema Tribunal**
4. Haz clic en **Crear**
5. Google generará una contraseña de 16 caracteres como: `abcd efgh ijkl mnop`
6. **COPIA esta contraseña** (sin espacios)

⚠️ **IMPORTANTE**: Esta contraseña solo se muestra una vez. Si la pierdes, deberás crear una nueva.

### Paso 3: Configurar el archivo .env

1. Abre el archivo `config/.env` en el editor
2. Encuentra estas líneas:
   ```
   EMAIL_USER=tu_email@gmail.com
   EMAIL_PASSWORD=tu_contraseña_de_aplicacion
   ```
3. Reemplaza con tus datos:
   ```
   EMAIL_USER=juanperez@gmail.com
   EMAIL_PASSWORD=abcdefghijklmnop
   ```
   (Sin espacios en la contraseña de aplicación)

### Paso 4: Reiniciar el servidor

Después de configurar el `.env`, **debes reiniciar el servidor** para que lea las nuevas credenciales:

```bash
# Detén el servidor (Ctrl+C en la terminal donde corre)
# Luego inícialo de nuevo:
node src/0_server.js
```

## Validación de Email

### Validación de formato
El sistema valida automáticamente que el email tenga un formato correcto:
- Debe contener un `@`
- Debe tener un dominio válido (por ejemplo: `.com`, `.bo`)
- Ejemplos válidos: 
  - `juan.perez@gmail.com`
  - `maria.lopez@hotmail.com`
  - `tribunal@justicia.gob.bo`

### Botón "Verificar"
Similar al sistema de WhatsApp, hay un botón "Verificar" que:
- Confirma que el formato del email es válido
- Da retroalimentación visual (✓ email válido)
- Ayuda a prevenir errores de tipeo

### Detección de emails inválidos
Cuando se intenta enviar un email:
- Si el email no existe o está inactivo, el sistema lo detectará
- Mostrará una alerta indicando que el email falló
- El usuario puede corregir el email en futuras notificaciones

## Contenido del Email

El email que se envía contiene:

### Diseño profesional
- **Encabezado** con el escudo y logo del Tribunal
- **Colores institucionales** (degradado verde-azul)
- **Formato HTML** profesional y responsive
- **Versión de texto plano** como respaldo

### Información incluida
- Número de caso
- Nombre completo de la persona
- CI (Cédula de Identidad)
- Dirección
- Tipo de acusación
- Hora de la visita
- Observaciones
- Motivo de ausencia (si aplica)
- Ubicación visitada
- Números de WhatsApp registrados

### Asunto del email
```
🔔 Notificación Judicial - Caso [NÚMERO_CASO]
```

## Uso en el Sistema

### Al crear una notificación:

1. Completa el formulario de notificación normalmente
2. En el campo **"Email"**, ingresa el email del destinatario
3. Haz clic en **"Verificar"** para validar el formato
4. Si el formato es correcto, aparecerá: ✓ Email válido
5. Al confirmar el envío, se mostrará:
   ```
   📤 Se enviará notificación a:
   
   📱 WhatsApp:
     ✅ 59174229759 (verificado)
   
   📧 Email:
     ✅ juan.perez@gmail.com (verificado)
   
   ¿Confirmas el envío?
   ```

### Resultados del envío:

Después de crear la notificación, aparecerán alertas en el dashboard:

**Si el email se envió correctamente:**
```
✅ Resultado del envío de Email
✅ Email enviado correctamente
Destinatario: juan.perez@gmail.com
ID del mensaje: <1234567890@gmail.com>
```

**Si hubo error de autenticación:**
```
❌ Error al enviar email
❌ Error de autenticación
Verifica las credenciales de email en el archivo config/.env
Asegúrate de usar una Contraseña de Aplicación de Gmail
```

**Si el email no existe:**
```
❌ Error al enviar email
Destinatario: email_inexistente@ejemplo.com
El email no existe, no está activo, o fue rechazado
```

## Solución de Problemas

### Error: "Invalid login credentials"
**Causa**: La contraseña de aplicación es incorrecta o no está configurada.

**Solución**:
1. Verifica que copiaste la contraseña de aplicación completa (16 caracteres)
2. Asegúrate de no incluir espacios
3. Crea una nueva contraseña de aplicación si es necesario

### Error: "Service temporarily unavailable"
**Causa**: Problema temporal con los servidores de Gmail.

**Solución**:
- Espera unos minutos e intenta nuevamente
- Verifica tu conexión a internet

### El email no llega
**Posibles causas**:
1. El email está en la carpeta de SPAM del destinatario
2. El email del destinatario es incorrecto
3. El servidor del destinatario rechazó el mensaje

**Solución**:
- Pide al destinatario que revise su carpeta de SPAM
- Verifica que el email esté escrito correctamente
- Intenta con otro email

### No se muestran las alertas de Email
**Causa**: No has reiniciado el servidor después de configurar las credenciales.

**Solución**:
1. Detén el servidor (Ctrl+C)
2. Reinicia: `node src/0_server.js`

## Ejemplo Completo de Uso

### Caso: Persona no encontrada en el domicilio

1. Seleccionar caso desde el dashboard
2. Hacer clic en "Registrar Notificación"
3. Completar el formulario:
   - **Persona encontrada**: NO
   - **Hora de visita**: 14:30
   - **Ubicación**: Calle Junín #234
   - **Observaciones**: No respondió al llamado de puerta
   - **Motivo de ausencia**: No se encontró en el domicilio
   - **Celular 1**: `74229759` → [Verificar] → ✅ Verificado
   - **Celular 2**: `71234567` → [Verificar] → ✅ Verificado
   - **Email**: `persona@email.com` → [Verificar] → ✅ Email válido

4. Hacer clic en "Guardar Notificación"
5. El sistema enviará:
   - 📱 Mensaje de WhatsApp a ambos números
   - 📧 Email a la dirección proporcionada
   
6. Aparecerán alertas mostrando el resultado de ambos envíos

## Recomendaciones

### Para el Administrador del Sistema:
- ✅ Usa una cuenta de Gmail institucional para enviar las notificaciones
- ✅ Guarda la contraseña de aplicación en un lugar seguro
- ✅ Revoca contraseñas de aplicación antiguas que ya no uses
- ✅ Monitorea la bandeja de enviados de Gmail periódicamente

### Para los Notificadores:
- ✅ Siempre verifica el formato del email antes de enviar
- ✅ Usa el botón "Verificar" para validar
- ✅ Si el email falla, pide confirmación a la persona
- ✅ Revisa las alertas después de enviar para confirmar el éxito

## Seguridad

### ¿Es seguro usar una Contraseña de Aplicación?

**Sí**, es el método recomendado por Google para aplicaciones externas porque:

1. **No expones tu contraseña real**: Si alguien obtiene la contraseña de aplicación, no puede acceder a tu cuenta completa de Google
2. **Se puede revocar fácilmente**: Puedes eliminarla en cualquier momento desde tu cuenta
3. **Es específica para la aplicación**: Solo funciona para enviar emails desde esta aplicación
4. **Google te notifica**: Recibirás una notificación si se usa en un lugar inusual

### ¿Quién puede ver las credenciales?

Solo quienes tengan acceso al archivo `config/.env` en el servidor pueden ver las credenciales. Por eso:

- ⚠️ **Nunca subas el archivo .env a GitHub o repositorios públicos**
- ⚠️ **No compartas el archivo .env por WhatsApp o email**
- ✅ Mantén acceso restringido al servidor
- ✅ Cambia la contraseña de aplicación si sospechas que fue comprometida

## Soporte

Si tienes problemas con la configuración del email:

1. Revisa este documento completo
2. Verifica que seguiste todos los pasos
3. Consulta los logs del servidor (la terminal donde corre `node src/0_server.js`)
4. Busca mensajes de error específicos
5. Contacta al desarrollador con los detalles del error

## Referencias

- **Contraseñas de Aplicación de Google**: https://support.google.com/accounts/answer/185833
- **Verificación en dos pasos**: https://support.google.com/accounts/answer/185839
- **Seguridad de la cuenta de Google**: https://myaccount.google.com/security
- **Documentación de nodemailer**: https://nodemailer.com/about/

---

**Última actualización**: Enero 2025  
**Versión del sistema**: 2.0 (Con notificaciones duales WhatsApp + Email)
