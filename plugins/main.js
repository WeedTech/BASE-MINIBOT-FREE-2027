// ══════════════════════════════════════════
// 📖 MAIN COMMANDS
// ══════════════════════════════════════════
const { cmd } = require('../weedtech');
const config = require('../config');
const { randomImage } = require('../core');
const { runtime } = require('../core');
const { frame } = require('../core');
const os = require('os');

// ── PING ─────────────────────────────────
cmd({
    pattern: 'ping',
    alias: ['p', 'speed'],
    desc: 'Check bot response speed',
    category: 'main',
    react: '🏓'
}, async (conn, mek, m, { from, reply }) => {
    try {
        const start = Date.now();
        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });
        const ping = Date.now() - start;

        const text = frame('🏓 PING', [
            `⚡ Speed: ${ping}ms`,
            ping < 300 ? '🟢 Excellent' : ping < 600 ? '🟡 Good' : '🔴 Slow',
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]);
        await conn.sendMessage(from, { text }, { quoted: mek });
        await conn.sendMessage(from, { react: { text: ping < 500 ? '✅' : '⚠️', key: mek.key } });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── ALIVE ────────────────────────────────
cmd({
    pattern: 'alive',
    alias: ['online', 'botcheck'],
    desc: 'Check if bot is alive',
    category: 'main',
    react: '💚'
}, async (conn, mek, m, { from, reply }) => {
    try {
        const ts = Number(mek.messageTimestamp) || 0;
        const ping = ts ? Math.max(0, Date.now() - ts * 1000) : 0;
        const uptime = runtime(process.uptime());
        const ram = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(0);
        const totalRam = (os.totalmem() / 1024 / 1024 / 1024).toFixed(1);
        const botNum = conn.user.id.split(':')[0];
        const BAR = '━━━━━━━━━━━━━━━━━━━━━━';

        const text =
`╭${BAR}╮
┃     💚 𝗕𝗢𝗧 𝗜𝗦 𝗔𝗟𝗜𝗩𝗘
╰${BAR}╯

🟢 Status  : Online
⚡ Ping    : ${ping}ms
⏱️ Uptime  : ${uptime}
📱 Bot     : ${botNum}
👑 Owner   : ${config.OWNER_NAME || config.OWNER_NUMBER}
🔑 Prefix  : ${config.PREFIX}
💾 RAM     : ${ram}MB / ${totalRam}GB

${BAR}
⚡ ${config.BOT_FOOTER || 'WEED TECH'}`;

        await conn.sendMessage(from, { text }, { quoted: mek });
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── OWNER ────────────────────────────────
cmd({
    pattern: 'owner',
    alias: ['creator', 'dev'],
    desc: 'Get owner contact info',
    category: 'main',
    react: '👑'
}, async (conn, mek, m, { from, myquoted }) => {
    try {
        const ownerNumber = config.OWNER_NUMBER;
        const vcard =
            'BEGIN:VCARD\nVERSION:3.0\n' +
            `FN:${config.BOT_NAME || 'WEED TECH BOT'} Owner\n` +
            'ORG:WEED TECH;\n' +
            `TEL;type=CELL;type=VOICE;waid=${ownerNumber}:${ownerNumber}\n` +
            'END:VCARD';

        await conn.sendMessage(from, {
            contacts: {
                displayName: config.OWNER_NAME || 'WeedDev',
                contacts: [{ vcard }]
            }
        }, { quoted: myquoted });
    } catch (e) {}
});

// ── RUNTIME ─────────────────────────────
cmd({
    pattern: 'uptime',
    alias: ['runtime', 'up'],
    desc: 'Check how long the bot has been running',
    category: 'main',
    react: '⏱️'
}, async (conn, mek, m, { from, reply }) => {
    try {
        const up = runtime(process.uptime());
        const text = frame('⏱️ UPTIME', [
            `🕒 Running for: ${up}`,
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]);
        await conn.sendMessage(from, { text }, { quoted: mek });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── GETPP ────────────────────────────────
cmd({
    pattern: 'getpp',
    alias: ['pp', 'photo', 'profilepic'],
    desc: 'Get a user profile picture (reply to their msg in group)',
    category: 'main',
    react: '🖼️'
}, async (conn, mek, m, { from, sender, reply, isGroup }) => {
    try {
        const quotedParticipant = mek.message?.extendedTextMessage?.contextInfo?.participant;
        let targetJid = isGroup && quotedParticipant ? quotedParticipant : sender;

        let imageUrl;
        try {
            imageUrl = await conn.profilePictureUrl(targetJid, 'image');
        } catch {
            return reply(frame('🖼️ GETPP', ['❌ No profile photo found or it is private.']));
        }

        await conn.sendMessage(from, {
            image: { url: imageUrl },
            caption: frame('🖼️ PROFILE PHOTO', [
                `👤 User: @${targetJid.split('@')[0]}`,
                `> ${config.BOT_FOOTER || 'WEED TECH'}`
            ]),
            mentions: [targetJid]
        }, { quoted: mek });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── VV (VIEW ONCE BYPASS) ────────────────
cmd({
    pattern: 'vv',
    alias: ['viewonce', 'sendme'],
    desc: 'Re-send a view-once media to your DM (owner only)',
    category: 'main',
    react: '👀'
}, async (conn, mek, m, { from, reply, isOwner }) => {
    try {
        if (!isOwner) return reply(frame('👀 VV', ['❌ Owner only command.']));
        const { downloadContentFromMessage, jidNormalizedUser } = require('@whiskeysockets/baileys');

        let qm = m.quoted && m.quoted.message;
        if (!qm) return reply(frame('👀 VV', ['❌ Reply to a view-once message.']));

        // Unwrap view-once / ephemeral containers
        for (let i = 0; i < 4; i++) {
            const inner = qm.viewOnceMessageV2?.message || qm.viewOnceMessageV2Extension?.message
                || qm.viewOnceMessage?.message || qm.ephemeralMessage?.message;
            if (!inner) break;
            qm = inner;
        }

        const type = ['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage'].find(t => qm[t]);
        if (!type) return reply(frame('👀 VV', ['❌ Unsupported media type.']));

        const content = qm[type];
        const stream = await downloadContentFromMessage(content, type.replace('Message', ''));
        let buf = Buffer.from([]);
        for await (const chunk of stream) buf = Buffer.concat([buf, chunk]);
        if (!buf.length) return reply(frame('👀 VV', ['❌ Could not download the media (maybe already opened or expired).']));

        const caption = content.caption || '';
        let payload;
        if (type === 'imageMessage') payload = { image: buf, caption };
        else if (type === 'videoMessage') payload = { video: buf, caption };
        else if (type === 'audioMessage') payload = { audio: buf, mimetype: 'audio/mp4', ptt: !!content.ptt };
        else payload = { sticker: buf };

        const myJid = jidNormalizedUser(conn.user.id);
        await conn.sendMessage(myJid, payload, { quoted: mek });
        if (from !== myJid) await reply(frame('👀 VV', ['✅ Sent to your DM!']));
    } catch (e) {
        reply('❌ ' + e.message);
    }
});
