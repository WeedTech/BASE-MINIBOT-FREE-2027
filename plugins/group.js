// ══════════════════════════════════════════
// 🛡️ GROUP COMMANDS
// ══════════════════════════════════════════
const { cmd } = require('../weedtech');
const config = require('../config');
const { frame } = require('../core');
const { fakevCard } = require('../core');

function getBotJid(conn) {
    return conn.user.id.split(':')[0] + '@s.whatsapp.net';
}

async function checkGroup(isGroup, from, conn, reply, title) {
    if (!isGroup) { reply(frame(`🛡️ ${title}`, ['❌ This command works in groups only.'])); return false; }
    return true;
}

const stopFlags = new Map();
const antilinkGroups = new Map();
const antilinkWarnings = new Map();

const linkPatterns = [
    /https?:\/\/(?:chat\.whatsapp\.com|wa\.me)\/\S+/gi,
    /wa\.me\/\S+/gi,
    /https?:\/\/(?:t\.me|telegram\.me)\/\S+/gi,
    /https?:\/\/\S+\.\S{2,6}(\/\S*)?/gi,
];

// ── GINFO ────────────────────────────────
cmd({
    pattern: 'ginfo',
    alias: ['groupinfo', 'grpinfo'],
    desc: 'Show group information',
    category: 'group',
    react: '📋'
}, async (conn, mek, m, { from, isGroup, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'GINFO')) return;
        const meta = await conn.groupMetadata(from);
        const admins = meta.participants.filter(p => p.admin).map(p => `@${p.id.split('@')[0]}`).join(', ') || 'None';
        const created = meta.creation ? new Date(meta.creation * 1000).toLocaleDateString() : 'Unknown';

        const text = frame('📋 GROUP INFO', [
            `📛 Name: ${meta.subject}`,
            `👥 Members: ${meta.participants.length}`,
            `📅 Created: ${created}`,
            `👑 Admins: ${admins}`,
            `🔒 Locked: ${meta.announce ? 'Yes' : 'No'}`,
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]);
        await conn.sendMessage(from, { text, mentions: meta.participants.filter(p => p.admin).map(p => p.id) }, { quoted: mek });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── TAGALL ───────────────────────────────
cmd({
    pattern: 'tagall',
    alias: ['mentionall', 'everyone', '@all'],
    desc: 'Tag all group members',
    category: 'group',
    react: '📢'
}, async (conn, mek, m, { from, isGroup, participants, isAdmins, isOwner, body, command, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'TAGALL')) return;
        if (!isAdmins && !isOwner) return reply(frame('📢 TAGALL', ['❌ Admins only.']));

        let msg = body.slice(body.indexOf(command) + command.length).trim() || '📢 Attention Everyone!';
        const mentions = participants.map(p => p.id);
        const lines = participants.map((p, i) => `${i + 1}. @${p.id.split('@')[0]}`);

        const text = frame('📢 TAGALL', [msg, '', ...lines, '', `Total: ${participants.length} members`]);
        await conn.sendMessage(from, { text, mentions }, { quoted: fakevCard });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── KICK ─────────────────────────────────
cmd({
    pattern: 'kick',
    alias: ['remove', 'ban'],
    desc: 'Remove a member (reply to msg or mention)',
    category: 'group',
    react: '🥾'
}, async (conn, mek, m, { from, isGroup, isAdmins, isOwner, isBotAdmins, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'KICK')) return;
        if (!isAdmins && !isOwner) return reply(frame('🥾 KICK', ['❌ Admins only.']));
        if (!isBotAdmins) return reply(frame('🥾 KICK', ['❌ Bot must be admin.']));

        const target = mek.message?.extendedTextMessage?.contextInfo?.participant;
        if (!target) return reply(frame('🥾 KICK', ['❌ Reply to the member\'s message.']));

        await conn.groupParticipantsUpdate(from, [target], 'remove');
        await conn.sendMessage(from, {
            text: frame('🥾 KICK', [`✅ @${target.split('@')[0]} has been removed.`]),
            mentions: [target]
        }, { quoted: mek });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── PROMOTE ──────────────────────────────
cmd({
    pattern: 'promote',
    alias: ['makeadmin', 'admin'],
    desc: 'Promote a member to admin (reply to their msg)',
    category: 'group',
    react: '⬆️'
}, async (conn, mek, m, { from, isGroup, isAdmins, isOwner, isBotAdmins, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'PROMOTE')) return;
        if (!isAdmins && !isOwner) return reply(frame('⬆️ PROMOTE', ['❌ Admins only.']));
        if (!isBotAdmins) return reply(frame('⬆️ PROMOTE', ['❌ Bot must be admin.']));

        const target = mek.message?.extendedTextMessage?.contextInfo?.participant;
        if (!target) return reply(frame('⬆️ PROMOTE', ['❌ Reply to the member\'s message.']));

        await conn.groupParticipantsUpdate(from, [target], 'promote');
        await conn.sendMessage(from, {
            text: frame('⬆️ PROMOTE', [`✅ @${target.split('@')[0]} is now admin!`]),
            mentions: [target]
        }, { quoted: mek });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── DEMOTE ───────────────────────────────
cmd({
    pattern: 'demote',
    alias: ['removeadmin', 'unadmin'],
    desc: 'Demote an admin (reply to their msg)',
    category: 'group',
    react: '⬇️'
}, async (conn, mek, m, { from, isGroup, isAdmins, isOwner, isBotAdmins, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'DEMOTE')) return;
        if (!isAdmins && !isOwner) return reply(frame('⬇️ DEMOTE', ['❌ Admins only.']));
        if (!isBotAdmins) return reply(frame('⬇️ DEMOTE', ['❌ Bot must be admin.']));

        const target = mek.message?.extendedTextMessage?.contextInfo?.participant;
        if (!target) return reply(frame('⬇️ DEMOTE', ['❌ Reply to the admin\'s message.']));

        await conn.groupParticipantsUpdate(from, [target], 'demote');
        await conn.sendMessage(from, {
            text: frame('⬇️ DEMOTE', [`✅ @${target.split('@')[0]} has been demoted.`]),
            mentions: [target]
        }, { quoted: mek });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── LOCK / UNLOCK ─────────────────────────
cmd({
    pattern: 'lock',
    alias: ['close', 'lockgroup'],
    desc: 'Lock group (admins only can send)',
    category: 'group',
    react: '🔒'
}, async (conn, mek, m, { from, isGroup, isAdmins, isOwner, isBotAdmins, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'LOCK')) return;
        if (!isAdmins && !isOwner) return reply(frame('🔒 LOCK', ['❌ Admins only.']));
        if (!isBotAdmins) return reply(frame('🔒 LOCK', ['❌ Bot must be admin.']));

        await conn.groupSettingUpdate(from, 'announcement');
        await reply(frame('🔒 LOCK', ['✅ Group locked. Only admins can send.']));
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

cmd({
    pattern: 'unlock',
    alias: ['open', 'unlockgroup'],
    desc: 'Unlock group (everyone can send)',
    category: 'group',
    react: '🔓'
}, async (conn, mek, m, { from, isGroup, isAdmins, isOwner, isBotAdmins, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'UNLOCK')) return;
        if (!isAdmins && !isOwner) return reply(frame('🔓 UNLOCK', ['❌ Admins only.']));
        if (!isBotAdmins) return reply(frame('🔓 UNLOCK', ['❌ Bot must be admin.']));

        await conn.groupSettingUpdate(from, 'not_announcement');
        await reply(frame('🔓 UNLOCK', ['✅ Group unlocked. Everyone can send.']));
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── ADD ──────────────────────────────────
cmd({
    pattern: 'add',
    alias: ['addmember', 'invite'],
    desc: 'Add a number to the group',
    category: 'group',
    react: '➕'
}, async (conn, mek, m, { from, args, isGroup, isAdmins, isOwner, isBotAdmins, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'ADD')) return;
        if (!isAdmins && !isOwner) return reply(frame('➕ ADD', ['❌ Admins only.']));
        if (!isBotAdmins) return reply(frame('➕ ADD', ['❌ Bot must be admin.']));

        const num = (args[0] || '').replace(/[^0-9]/g, '');
        if (!num || num.length < 7) return reply(frame('➕ ADD', [`❌ Invalid number.`, `Usage: ${config.PREFIX}add <number>`]));

        const jid = `${num}@s.whatsapp.net`;
        const result = await conn.groupParticipantsUpdate(from, [jid], 'add');
        const status = result?.[0]?.status;

        if (status === '200') {
            await reply(frame('➕ ADD', [`✅ ${num} added to the group!`]));
        } else if (status === '403') {
            await reply(frame('➕ ADD', [`❌ ${num} has privacy settings. Send invite link instead.`]));
        } else {
            await reply(frame('➕ ADD', [`⚠️ Could not add ${num}. Status: ${status}`]));
        }
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── HIDETAG ──────────────────────────────
cmd({
    pattern: 'hidetag',
    alias: ['htag', 'tagh'],
    desc: 'Tag everyone with a hidden mention',
    category: 'group',
    react: '👻'
}, async (conn, mek, m, { from, q, isGroup, isAdmins, isOwner, participants, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'HIDETAG')) return;
        if (!isAdmins && !isOwner) return reply(frame('👻 HIDETAG', ['❌ Admins only.']));
        const text = q || (m.quoted && (m.quoted.message.conversation || m.quoted.message.extendedTextMessage?.text)) || '📢';
        await conn.sendMessage(from, { text, mentions: (participants || []).map(p => p.id) }, { quoted: mek });
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// ── ANTILINK ─────────────────────────────
cmd({
    pattern: 'antilink',
    alias: ['antilnk'],
    desc: 'Enable/disable antilink (warn then remove)',
    category: 'group',
    react: '🔗'
}, async (conn, mek, m, { from, args, isGroup, isAdmins, isOwner, isBotAdmins, reply }) => {
    try {
        if (!await checkGroup(isGroup, from, conn, reply, 'ANTILINK')) return;
        if (!isAdmins && !isOwner) return reply(frame('🔗 ANTILINK', ['❌ Admins only.']));
        if (!isBotAdmins) return reply(frame('🔗 ANTILINK', ['❌ Bot must be admin.']));

        const action = (args[0] || '').toLowerCase();
        if (!['on', 'off'].includes(action)) {
            return reply(frame('🔗 ANTILINK', [
                `Current: ${antilinkGroups.get(from) ? '🟢 ON' : '🔴 OFF'}`,
                `Usage: ${config.PREFIX}antilink on/off`
            ]));
        }

        if (action === 'on') {
            antilinkGroups.set(from, true);
            reply(frame('🔗 ANTILINK', ['🟢 Antilink ENABLED.', '1st offense: warn + delete', '2nd offense: remove from group']));
        } else {
            antilinkGroups.set(from, false);
            for (const k of antilinkWarnings.keys()) {
                if (k.startsWith(from + ':')) antilinkWarnings.delete(k);
            }
            reply(frame('🔗 ANTILINK', ['🔴 Antilink DISABLED.']));
        }
    } catch (e) {
        reply('❌ ' + e.message);
    }
});

// antilink detector (event listener)
cmd({ on: 'body' }, async (conn, mek, m, { from, body, sender, isGroup, isAdmins, isBotAdmins }) => {
    try {
        if (!isGroup || isAdmins || !isBotAdmins) return;
        if (mek.key?.fromMe) return;
        if (!antilinkGroups.get(from)) return;

        const hasLink = linkPatterns.some(p => { p.lastIndex = 0; return p.test(body || ''); });
        if (!hasLink) return;

        const warnKey = `${from}:${sender}`;
        const warns = antilinkWarnings.get(warnKey) || 0;

        try { await conn.sendMessage(from, { delete: mek.key }); } catch {}

        if (warns === 0) {
            antilinkWarnings.set(warnKey, 1);
            await conn.sendMessage(from, {
                text: frame('⚠️ ANTILINK', [
                    `@${sender.split('@')[0]} — ⚠️ Warning! No links allowed.`,
                    'Next violation: you will be removed.'
                ]),
                mentions: [sender]
            }, { quoted: mek });
        } else {
            antilinkWarnings.delete(warnKey);
            await conn.sendMessage(from, {
                text: frame('🚫 ANTILINK', [
                    `@${sender.split('@')[0]} has been removed for sending links.`
                ]),
                mentions: [sender]
            }, { quoted: mek });
            await conn.groupParticipantsUpdate(from, [sender], 'remove');
        }
    } catch (e) {}
});
