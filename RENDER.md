# Instrucciones de Deploy en Render.com

## 🚀 Pasos para Desplegar Web_Tribunal

### 1. Crear cuenta en Render
- Ve a: https://render.com
- Clic en "Get Started for Free"
- Regístrate con tu correo Gmail

### 2. Crear nuevo Web Service
- Clic en "New +" → "Web Service"
- Conecta tu cuenta de GitHub (si usas Git)
- O selecciona "Deploy from GitHub repository"

### 3. Configuración del Servicio
```
Name: web-tribunal
Region: Oregon (US West)
Branch: main
Runtime: Node
Build Command: npm install
Start Command: npm start
Instance Type: Free
```

### 4. Variables de Entorno
Agrega estas variables en "Environment":

```
NODE_VERSION=20.17.0
GREEN_API_INSTANCE_ID=7105391303
GREEN_API_TOKEN=tu_token_aqui
VONAGE_API_KEY=tu_api_key
VONAGE_API_SECRET=tu_secret
GMAIL_USER=tu_correo@gmail.com
GMAIL_PASS=tu_app_password
SESSION_SECRET=tu_secreto_sesion_seguro
```

### 5. Deploy
- Clic en "Create Web Service"
- Espera 5-10 minutos mientras se despliega
- ¡Listo! Tu URL será: `https://web-tribunal.onrender.com`

## 📝 Notas Importantes

- El plan gratuito duerme después de 15 minutos sin actividad
- Tarda ~30 segundos en despertar cuando alguien accede
- La base de datos SQLite se mantendrá mientras no elimines el servicio
- Los archivos en `public/uploads/` se mantienen

## 🔗 Acceso para el Docente

URL: `https://web-tribunal.onrender.com`

Usuarios de prueba:
- Admin: admin / admin123
- Notificador: notificador / noti123
