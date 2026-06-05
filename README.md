# ⚡ Kalshi Bot — Deploy en Railway

Bot de trading para mercados de predicción Kalshi con IA (Claude).
Accesible desde cualquier celular o navegador.

---

## 🚀 Deploy en Railway (gratis, 5 minutos)

### Paso 1 — Sube el código a GitHub

1. Ve a **github.com** → New repository → nombre: `kalshi-bot` → Create
2. Abre la terminal en la carpeta de este proyecto y ejecuta:

```bash
git init
git add .
git commit -m "kalshi bot inicial"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/kalshi-bot.git
git push -u origin main
```

---

### Paso 2 — Despliega en Railway

1. Ve a **railway.app** → Login con GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Selecciona el repo `kalshi-bot`
4. Railway detecta el `package.json` automáticamente y despliega

⏳ En ~60 segundos tendrás una URL pública como:
```
https://kalshi-bot-production.up.railway.app
```

---

### Paso 3 — Abre en tu celular

1. Abre esa URL en el navegador del celular
2. En iPhone: **Compartir → Agregar a pantalla de inicio** (queda como app)
3. En Android: **Menú → Agregar a pantalla de inicio**

---

## 🔑 Configuración de API Keys

Una vez abierto el bot en el navegador:

1. **Kalshi API Key** → Obtenerla en: kalshi.com → Settings → API
   - Formato: `KEYID:SECRET`
2. **Anthropic API Key** → Obtenerla en: console.anthropic.com
   - Formato: `sk-ant-...`
3. Presiona **TEST** para verificar conexión
4. Presiona **START BOT** y activa el toggle de **AUTO TRADING**

---

## ⚙️ Variables de entorno opcionales

Si quieres pre-configurar las keys en Railway (más seguro que escribirlas en el navegador):

En Railway → tu proyecto → **Variables** → agrega:
```
KALSHI_API_KEY=tu_key_aqui
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
```

---

## 📁 Estructura del proyecto

```
kalshi-bot/
├── server.js        ← servidor Node.js (proxy + frontend)
├── package.json     ← configuración npm
├── railway.toml     ← configuración Railway
├── .gitignore
└── public/
    └── index.html   ← bot completo (UI + lógica)
```

---

## 🛡️ Seguridad

- Las API keys viajan directo desde tu navegador a Kalshi/Anthropic a través del proxy
- El proxy **no almacena** ninguna key ni dato de trading
- Recomendado: agregar autenticación básica si el bot va a estar público

---

## 🔧 Correr localmente

```bash
node server.js
# Abre http://localhost:3001
```

Requiere Node.js 18+.
