// ══════════════════════════════════════════
// ⚙️ SETTINGS (owner only)
// ══════════════════════════════════════════
const { cmd } = require('../weedtech');
const config = require('../config');
const { frame } = require('../core');
const { getUserConfigFromMongoDB, updateUserConfigInMongoDB } = require('../db');

async function saveSetting(botNumber, patch) {
    const cur = (await getUserConfigFromMongoDB(botNumber)) || {};
    return updateUserConfigInMongoDB(botNumber, { ...cur, ...patch });
}

const onOff = (v) => String(v || '').toLowerCase();

// ── SETPREFIX ────────────────────────────
cmd({
    pattern: 'setprefix',
    alias: ['prefix'],
    desc: 'Change the command prefix',
    category: 'settings',
    react: '🔑'
}, async (conn, mek, m, { args, isOwner, botNumber, reply }) => {
    if (!isOwner) return reply(frame('🔑 SETPREFIX', ['❌ Owner only.']));
    const p = (args[0] || '').trim();
    if (!p || p.length > 3 || /\s/.test(p)) {
        return reply(frame('🔑 SETPREFIX', [`Current: [ ${config.PREFIX} ]`, `Usage: ${config.PREFIX}setprefix <1-3 characters>`, `Example: ${config.PREFIX}setprefix !`]));
    }
    config.PREFIX = p;
    await saveSetting(botNumber, { PREFIX: p });
    reply(frame('🔑 SETPREFIX', [`✅ Prefix is now [ ${p} ]`, `Try: ${p}menu`]));
});

// ── AUTOREACT ────────────────────────────
cmd({
    pattern: 'autoreact',
    alias: ['areact'],
    desc: 'Auto-react to incoming messages (on/off)',
    category: 'settings',
    react: '😎'
}, async (conn, mek, m, { args, isOwner, botNumber, reply }) => {
    if (!isOwner) return reply(frame('😎 AUTOREACT', ['❌ Owner only.']));
    const v = onOff(args[0]);
    const cur = (await getUserConfigFromMongoDB(botNumber)) || {};
    if (!['on', 'off'].includes(v)) {
        return reply(frame('😎 AUTOREACT', [`Current: ${cur.AUTO_REACT === 'true' ? '🟢 ON' : '🔴 OFF'}`, `Usage: ${config.PREFIX}autoreact on/off`]));
    }
    await saveSetting(botNumber, { AUTO_REACT: v === 'on' ? 'true' : 'false' });
    reply(frame('😎 AUTOREACT', [v === 'on' ? '🟢 Auto-react ENABLED.' : '🔴 Auto-react DISABLED.']));
});

// ── AUTOTYPING ───────────────────────────
cmd({
    pattern: 'autotyping',
    alias: ['atyping'],
    desc: 'Show "typing..." when a message arrives (on/off)',
    category: 'settings',
    react: '⌨️'
}, async (conn, mek, m, { args, isOwner, botNumber, reply }) => {
    if (!isOwner) return reply(frame('⌨️ AUTOTYPING', ['❌ Owner only.']));
    const v = onOff(args[0]);
    const cur = (await getUserConfigFromMongoDB(botNumber)) || {};
    if (!['on', 'off'].includes(v)) {
        return reply(frame('⌨️ AUTOTYPING', [`Current: ${cur.AUTO_TYPING === 'true' ? '🟢 ON' : '🔴 OFF'}`, `Usage: ${config.PREFIX}autotyping on/off`]));
    }
    await saveSetting(botNumber, { AUTO_TYPING: v === 'on' ? 'true' : 'false' });
    reply(frame('⌨️ AUTOTYPING', [v === 'on' ? '🟢 Auto-typing ENABLED.' : '🔴 Auto-typing DISABLED.']));
});

// ── MODE ─────────────────────────────────
cmd({
    pattern: 'mode',
    desc: 'Set bot mode: public | private | group | inbox',
    category: 'settings',
    react: '🛠️'
}, async (conn, mek, m, { args, isOwner, botNumber, reply }) => {
    if (!isOwner) return reply(frame('🛠️ MODE', ['❌ Owner only.']));
    const v = onOff(args[0]);
    if (!['public', 'private', 'group', 'inbox'].includes(v)) {
        return reply(frame('🛠️ MODE', [`Current: ${config.WORK_TYPE}`, `Usage: ${config.PREFIX}mode public|private|group|inbox`]));
    }
    config.WORK_TYPE = v;
    await saveSetting(botNumber, { WORK_TYPE: v });
    reply(frame('🛠️ MODE', [`✅ Mode is now: ${v}`]));
});
