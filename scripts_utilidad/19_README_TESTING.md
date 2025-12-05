# 📂 Scripts de Utilidad y Testing - Web Tribunal

## 📋 Descripción

Esta carpeta contiene:
- 🧪 **Scripts de Testing** - Verificar funcionamiento de APIs (Gmail, SMS)
- 🔍 **Diagnóstico** - Herramientas de debugging
- 🛠️ **Mantenimiento** - Scripts de migración de base de datos

---

## 🧪 SCRIPTS DE TESTING (⭐ NUEVOS - v2.0)

### **16_test_gmail.js**
Prueba rápida del sistema de email

**Uso:**
```bash
node scripts_utilidad/16_test_gmail.js
```

**Qué hace:**
- ✅ Verifica credenciales Gmail en `.env`
- ✅ Muestra usuario y longitud de contraseña
- ✅ Envía email de prueba
- ✅ Confirma funcionamiento

**Cuándo usar:**
- Verificar Gmail antes de desplegar
- Debugging de email
- Testing después de cambios

---

### **17_test_sms.js**
Prueba rápida del sistema SMS con Vonage

**Uso:**
```bash
node scripts_utilidad/17_test_sms.js
```

**Qué hace:**
- ✅ Verifica credenciales Vonage
- ✅ Envía SMS de prueba
- ✅ Muestra messageId y costos
- ✅ Explica tracking

**Cuándo usar:**
- Verificar que Vonage funciona
- Ver costos por SMS
- Testing rápido

---

### **18_diagnostico_sms.js**
Diagnóstico completo e interactivo de SMS

**Uso:**
```bash
node scripts_utilidad/18_diagnostico_sms.js
```

**Qué hace:**
- ✅ Verifica credenciales paso a paso
- ✅ Explica causas de falla
- ✅ **Prueba interactiva con tu número**
- ✅ Muestra códigos de error detallados

**Cuándo usar:**
- **SMS no llegan** (debugging completo)
- Primera configuración
- Ver todos los errores posibles

**Ejemplo de uso:**
```
¿Deseas enviar un SMS de prueba? (s/n): s
Ingresa tu número (8 dígitos): 76543210

✅ SMS ENVIADO EXITOSAMENTE
📌 Message ID: abc123...
💰 Costo: 0.008 EUR
```

---

## 🛠️ SCRIPTS DE MANTENIMIENTO

### **actualizarBaseDatos.js**
Migración de base de datos (columnas)

**Uso:**
```bash
node scripts_utilidad/actualizarBaseDatos.js
```

**Ya ejecutado** - Solo usar si necesitas modificar DB

---

### **agregarCelular.js**
Agrega columnas de celular

**Uso:**
```bash
node scripts_utilidad/agregarCelular.js
```

---

### **agregarEmail.js**
Agrega columna de email

**Uso:**
```bash
node scripts_utilidad/agregarEmail.js
```

---

## 📊 Comparación de Scripts de Testing

| Script | Propósito | Interactivo | Detalles |
|--------|-----------|-------------|----------|
| `16_test_gmail.js` | Probar Gmail | ❌ No | Rápido, automático |
| `17_test_sms.js` | Probar SMS | ❌ No | Rápido, número fijo |
| `18_diagnostico_sms.js` | Diagnosticar SMS | ✅ Sí | Completo, tu número |

---

## 🚀 Flujo de Testing Recomendado

### **1. Primera Vez (Configuración inicial):**
```bash
# Paso 1: Probar Gmail
node scripts_utilidad/16_test_gmail.js

# Paso 2: Probar SMS
node scripts_utilidad/17_test_sms.js

# Paso 3: Si algo falla, diagnóstico completo
node scripts_utilidad/18_diagnostico_sms.js
```

### **2. Testing Rápido (Antes de desplegar):**
```bash
# Solo testing rápido
node scripts_utilidad/16_test_gmail.js
node scripts_utilidad/17_test_sms.js
```

### **3. Debugging (Cuando algo no funciona):**
```bash
# Diagnóstico completo interactivo
node scripts_utilidad/18_diagnostico_sms.js
```

---

## ✅ Checklist de Testing

**Antes de Desplegar:**
- [ ] `node scripts_utilidad/16_test_gmail.js` → ✅ Email enviado
- [ ] `node scripts_utilidad/17_test_sms.js` → ✅ SMS enviado
- [ ] Verificar que messageIds se generaron
- [ ] Revisar costos en Vonage dashboard

**Si hay Problemas:**
- [ ] Ejecutar `18_diagnostico_sms.js` con tu número
- [ ] Verificar credenciales en `config/.env`
- [ ] Ver logs del servidor
- [ ] Revisar saldo en Vonage

---

## 📝 Notas Importantes

1. **Scripts de testing requieren internet**
2. **18_diagnostico_sms.js usa tu número real** - Ten cuidado con costos
3. **Los 3 scripts necesitan `config/.env` configurado**
4. **17_test_sms.js envía a número hardcoded (75123456)** - No es tu número
5. **Usa 18_diagnostico_sms.js para probar con tu número real**

---

## 🔗 Referencias

- **Guía completa tracking SMS:** `../15_TRACKING_SMS_VONAGE.md`
- **Resumen de cambios:** `../16_RESUMEN_CAMBIOS_v2.md`
- **Índice general:** `../INDICE_DOCUMENTACION.md`

---

**Última actualización:** Diciembre 5, 2025  
**Versión:** 2.0
