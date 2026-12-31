// keepalive.js — kenbe bot la reveye 24/24 sou platfòm gratis (Render, Koyeb, Replit...)
// Li jwenn URL piblik la otomatikman, oswa ou ka mete PUBLIC_URL nan env.
const axios = require('axios');

function detectUrl() {
    if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL;
    if (process.env.RENDER_EXTERNAL_URL) return process.env.RENDER_EXTERNAL_URL;           // Render
    if (process.env.KOYEB_PUBLIC_DOMAIN) return `https://${process.env.KOYEB_PUBLIC_DOMAIN}`; // Koyeb
    if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;     // Replit
    if (process.env.REPL_SLUG && process.env.REPL_OWNER)
        return `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;
    return null;
}

function startKeepAlive() {
    const base = detectUrl();
    if (!base) {
        console.log('ℹ️ Keep-alive: pa gen URL piblik detekte (mete PUBLIC_URL si ou bezwen l).');
        return;
    }
    const url = base.replace(/\/$/, '') + '/ping';
    const everyMs = 4 * 60 * 1000; // chak 4 minit
    console.log(`💓 Keep-alive aktif → ${url}`);
    setInterval(() => {
        axios.get(url, { timeout: 15000 }).catch(() => {});
    }, everyMs);
}

module.exports = { startKeepAlive };
