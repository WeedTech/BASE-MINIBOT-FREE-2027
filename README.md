<div align="center">
  <img src="https://files.catbox.moe/1qmgb5.png" alt="BASE MINI BOT FREE Banner" width="100%" />

  <h1>🤖 BASE MINI BOT FREE ❤️🌟</h1>
  <p><b>Fast • Stable • Secure • 24/7</b></p>
  <p>A free WhatsApp MD bot base by <b>WeedTech</b></p>

  <a href="https://github.com/weedtech1/BASE-MINI-BOT-100-FREE/archive/refs/heads/main.zip">
    <img src="https://img.shields.io/badge/⬇️_DOWNLOAD-ZIP-007BFF?style=for-the-badge&logo=github&logoColor=white" alt="Download ZIP" />
  </a>
  <a href="https://github.com/weedtech1/BASE-MINI-BOT-100-FREE">
    <img src="https://img.shields.io/badge/GitHub-Repository-111827?style=for-the-badge&logo=github" alt="GitHub Repository" />
  </a>
</div>

---

## 🚀 Deploy BASE MINI BOT FREE

Deploy your bot on **Render, Koyeb, Replit, or Vessel**.

### 🧰 Requirements
- A GitHub repository (use a private repository if you want to keep your source code private)
- Node.js 20+ or Docker
- A MongoDB connection URI
- The WhatsApp owner's phone number

### ⚙️ Quick Setup

1. Upload your bot's source code to GitHub.
2. Connect the repository to your hosting platform.
3. Select **Dockerfile**, or configure Node.js 20 with the appropriate install and start commands for your project.
4. Add these environment variables in your hosting platform:

```env
MONGODB_URI=your_mongodb_uri
OWNER_NUMBER=your_whatsapp_number
PORT=8000
```

> **Security:** Never publish real credentials in this README. Add them through your hosting platform's Environment Variables settings.

### 🌐 Port & Health Check

- **Port:** `8000` (the application reads the `PORT` environment variable when provided)
- **Health check:** `/ping`
- **Example:** `https://YOUR-APP-URL/ping`

### 🔗 WhatsApp Pairing

After the application starts, open its public URL and follow the pairing instructions to connect your WhatsApp number.

If the project is configured to store sessions in MongoDB, the bot can reconnect after a restart as long as the saved session remains valid.

---

## ⚡ Keep Alive — 24/7

The `keepalive.js` script can ping the `/ping` endpoint every four minutes.

If your hosting provider may put the application to sleep, you can configure an external monitoring service such as UptimeRobot to visit:

```text
https://YOUR-APP-URL/ping
```

> Keep-alive pings do not guarantee uninterrupted uptime on free plans. Availability depends on your hosting provider's policies and limits.

---

## 👑 Credits

<div align="center">
  <b>WEED TECH</b><br />
  Create • Modify • Customize • Rebrand<br />
  <i>Build Your Dream ⚡</i>
</div>

---

## Deplwaman (Render, Koyeb, Railway, Fly.io, Heroku, VPS)

Variab obligatwa: `MONGODB_URI`. Rekòmande: `OWNER_NUMBER`, `ADMIN_KEY` (yon long modpas).

- **Render**: New > Blueprint (`render.yaml`).
- **Koyeb**: chwazi Dockerfile, port 8000.
- **Railway**: Deploy from GitHub (`railway.json`).
- **Fly.io**: chanje `app` nan `fly.toml`, `fly launch --no-deploy`, `fly secrets set MONGODB_URI=... ADMIN_KEY=...`, `fly deploy`.
- **Heroku**: `heroku stack:set container` oswa itilize `Procfile`.
- **VPS**: kopye `.env.example` nan `.env`, epi `docker compose up -d --build`.

Route admin yo mande `?key=ADMIN_KEY` oswa header `x-admin-key`.

**Enpòtan:** yon sèl sèvè aktif pou chak baz MongoDB, sinon sesyon yo ap goumen.
