// ═══════════════════════════════════════════════════════════════════════════
//  core.js — tout helper bot la nan yon sèl fichye (ranplase ansyen dosye lib/)
//  Sa a gen: imaj, fakevCard, sudo, utils, functions, sms (msg), style
// ═══════════════════════════════════════════════════════════════════════════
'use strict';

const axios = require('axios');
const {
    proto,
    getContentType,
    jidNormalizedUser,
} = require('@whiskeysockets/baileys');
const config = require('./config');

// ───────────────────────────── IMAGES ─────────────────────────────
const botImages = [
    'https://files.catbox.moe/1qmgb5.png',
];
function randomImage() {
    return botImages[Math.floor(Math.random() * botImages.length)];
}

// ───────────────────────────── FAKE VCARD ─────────────────────────
const fakevCard = {
    key: {
        fromMe: false,
        participant: '0@s.whatsapp.net',
        remoteJid: 'status@broadcast'
    },
    message: {
        contactMessage: {
            displayName: '© ᴡeeᴅᴅev',
            vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${config.BOT_NAME || 'WEED TECH BOT'}\nORG:${config.BOT_FOOTER || 'WEED TECH'};\nTEL;type=CELL;type=VOICE;waid=${config.OWNER_NUMBER}:+${config.OWNER_NUMBER}\nEND:VCARD`
        }
    }
};

// ───────────────────────────── SUDO ───────────────────────────────
const sudoNumbers = new Set();
// Opsyonèl: SUDO_NUMBERS=509xxxxxxx,1829xxxxxxx nan env pou bay lòt moun dwa owner
(process.env.SUDO_NUMBERS || '')
    .split(',')
    .map(n => n.replace(/[^0-9]/g, ''))
    .filter(Boolean)
    .forEach(n => sudoNumbers.add(n));

const isSudo = (number) => sudoNumbers.has(number);
const addSudo = (number) => { sudoNumbers.add(number); };
const removeSudo = (number) => sudoNumbers.delete(number);
const listSudo = () => Array.from(sudoNumbers);

// ───────────────────────────── UTILS (menu) ───────────────────────
function getPlugins() {
    const { commands } = require('./weedtech');
    return commands
        .filter(c => c.pattern && !c.on)
        .map((c) => ({
            command: c.pattern,
            alias: c.alias || [],
            desc: c.desc || '',
            category: (c.category || 'misc').toLowerCase()
        }));
}

// ───────────────────────────── FUNCTIONS ──────────────────────────

const getBuffer = async(url, options) => {
	try {
		options ? options : {}
		var res = await axios({
			method: 'get',
			url,
			headers: {
				'DNT': 1,
				'Upgrade-Insecure-Request': 1
			},
			...options,
			responseType: 'arraybuffer'
		})
		return res.data
	} catch (e) {
		console.log(e)
	}
}

const getGroupAdmins = (participants) => {
	var admins = []
	for (let i of participants) {
		i.admin !== null  ? admins.push(i.id) : ''
	}
	return admins
}

const getRandom = (ext) => {
	return `${Math.floor(Math.random() * 10000)}${ext}`
}

const h2k = (eco) => {
	var lyrik = ['', 'K', 'M', 'B', 'T', 'P', 'E']
	var ma = Math.log10(Math.abs(eco)) / 3 | 0
	if (ma == 0) return eco
	var ppo = lyrik[ma]
	var scale = Math.pow(10, ma * 3)
	var scaled = eco / scale
	var formatt = scaled.toFixed(1)
	if (/\.0$/.test(formatt))
		formatt = formatt.substr(0, formatt.length - 2)
	return formatt + ppo
}

const isUrl = (url) => {
	return url.match(
		new RegExp(
			/https?:\/\/(www\.)?[-a-zA-Z0-9@:%.+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%+.~#?&/=]*)/,
			'gi'
		)
	)
}

const Json = (string) => {
    return JSON.stringify(string, null, 2)
}

const runtime = (seconds) => {
	seconds = Number(seconds)
	var d = Math.floor(seconds / (3600 * 24))
	var h = Math.floor(seconds % (3600 * 24) / 3600)
	var m = Math.floor(seconds % 3600 / 60)
	var s = Math.floor(seconds % 60)
	var dDisplay = d > 0 ? d + (d == 1 ? ' day, ' : ' days, ') : ''
	var hDisplay = h > 0 ? h + (h == 1 ? ' hour, ' : ' hours, ') : ''
	var mDisplay = m > 0 ? m + (m == 1 ? ' minute, ' : ' minutes, ') : ''
	var sDisplay = s > 0 ? s + (s == 1 ? ' second' : ' seconds') : ''
	return dDisplay + hDisplay + mDisplay + sDisplay;
}

const sleep = async(ms) => {
	return new Promise(resolve => setTimeout(resolve, ms))
}

const fetchJson = async (url, options) => {
    try {
        options ? options : {}
        const res = await axios({
            method: 'GET',
            url: url,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/95.0.4638.69 Safari/537.36'
            },
            ...options
        })
        return res.data
    } catch (err) {
        return err
    }
}



// ───────────────────────────── SMS (message helper) ───────────────
const sms = (conn, m) => {
    if (!m) return m;
    let M = proto.WebMessageInfo;
    
    if (m.key) {
        m.id = m.key.id;
        m.isBaileys = m.id.startsWith('BAE5') && m.id.length === 16;
        m.chat = m.key.remoteJid;
        m.fromMe = m.key.fromMe;
        m.isGroup = m.chat.endsWith('@g.us');
        m.sender = jidNormalizedUser(m.fromMe ? conn.user.id : (m.participant ? m.participant : m.key.participant ? m.key.participant : m.chat));
    }
    
    if (m.message) {
        m.mtype = getContentType(m.message);
        
        // Gestion ViewOnce / Ephemeral
        if (m.mtype === 'viewOnceMessageV2' || m.mtype === 'viewOnceMessage') {
             m.message = m.message[m.mtype].message;
             m.mtype = getContentType(m.message);
        }
        
        m.msg = m.message[m.mtype];
        // QUOTED MESSAGE
m.quoted = m.msg?.contextInfo?.quotedMessage
    ? {
        message: m.msg.contextInfo.quotedMessage,
        stanzaId: m.msg.contextInfo.stanzaId,
        participant: m.msg.contextInfo.participant
      }
    : null;
        
        // Récupération du texte (body)
        m.body = (m.mtype === 'conversation') ? m.message.conversation : 
                 (m.mtype == 'imageMessage') ? m.message.imageMessage.caption : 
                 (m.mtype == 'videoMessage') ? m.message.videoMessage.caption : 
                 (m.mtype == 'extendedTextMessage') ? m.message.extendedTextMessage.text : 
                 (m.mtype == 'buttonsResponseMessage') ? m.message.buttonsResponseMessage.selectedButtonId : 
                 (m.mtype == 'listResponseMessage') ? m.message.listResponseMessage.singleSelectReply.selectedRowId : 
                 (m.mtype == 'templateButtonReplyMessage') ? m.message.templateButtonReplyMessage.selectedId : 
                 (m.mtype === 'messageContextInfo') ? (m.message.buttonsResponseMessage?.selectedButtonId || m.message.listResponseMessage?.singleSelectReply.selectedRowId || m.text) : '';
                 
        // Alias pour répondre facilement
        m.reply = (text, chatId = m.chat, options = {}) => {
            return conn.sendMessage(chatId, { text: text }, { quoted: m, ...options });
        };
    }
    return m;
};



// ═══════════════════════════════════════════════════════════════════════════
//  STYLE — nouvo look "SOFT CARD"
//
//  ╭─「 TITLE 」
//  │ line
//  │ line
//  ╰──────────────
//   ✧ footer
// ═══════════════════════════════════════════════════════════════════════════
const FOOTER  = () => config.BOT_FOOTER || 'WEED TECH';
const BOTNAME = () => config.BOT_NAME   || 'MINIBOT';
const PREFIX  = () => config.PREFIX     || '.';

const LINE  = '──────────────';
const DOT   = '▸';
const SPARK = '✧';

const toList = (x) => (Array.isArray(x) ? x : [x])
    .filter(l => l !== undefined && l !== null);

function frame(title, lines) {
    const body = toList(lines)
        .map(l => String(l))
        .map(s => (s.trim() === '' ? '│' : `│ ${s}`))
        .join('\n');
    return `╭─「 *${title}* 」\n${body}\n╰${LINE}\n ${SPARK} _${FOOTER()}_`;
}

function banner(title, lines) {
    const body = toList(lines).map(s => `┃ ${s}`).join('\n');
    return `┏━━━━━━━━━━━━━━━━┓\n┃ ${SPARK} *${title}*\n┣━━━━━━━━━━━━━━━━┛\n${body}\n┗━━━━━━━━━━━━━━━━\n ${SPARK} _${FOOTER()}_`;
}

const box = frame;
const line = (tag, value) => `${DOT} *${tag}:* ${value}`;
const section = (tag, lines) =>
    `┌─ *${tag}*\n${toList(lines).map(l => `│ ${l}`).join('\n')}\n└${LINE}`;
const success = (t) => frame('✅ SUCCESS', toList(t));
const error   = (t) => frame('❌ ERROR', toList(t || 'An error occurred.'));
const warning = (t) => frame('⚠️ WARNING', toList(t));
const info    = (t) => frame('ℹ️ INFO', toList(t));

function weedStyle(title, value, status) {
    const lines = [];
    if (value  != null && String(value).trim())  lines.push(`${title}: ${value}`);
    if (status != null && String(status).trim()) lines.push(`ꜱᴛᴀᴛᴜꜱ: ${status}`);
    return frame(BOTNAME(), lines);
}
const styleReply = weedStyle;

function progressBar(percent, length = 10) {
    const filled = Math.round((percent / 100) * length);
    return `[${'▰'.repeat(filled)}${'▱'.repeat(length - filled)}] ${percent}%`;
}
const divider = () => `${SPARK} ${LINE} ${SPARK}`;
const tag = (text) => `『 *${text}* 』`;

function menuBlock(catLabel, items) {
    const body = toList(items)
        .map(i => `│ ${DOT} ${PREFIX()}${i.command}${i.desc ? ` — ${i.desc}` : ''}`)
        .join('\n');
    return `╭─「 *${catLabel}* 」\n${body}\n╰${LINE}`;
}

module.exports = {
    // images / vcard / sudo / plugins
    botImages, randomImage, fakevCard,
    sudoNumbers, isSudo, addSudo, removeSudo, listSudo,
    getPlugins,
    // functions
    getBuffer, getGroupAdmins, getRandom, h2k, isUrl, Json, runtime, sleep, fetchJson,
    // sms
    sms,
    // style
    frame, banner, box, section, line, tag, divider, progressBar, menuBlock,
    success, error, warning, info, weedStyle, styleReply,
    LINE, SPARK, DOT,
};
