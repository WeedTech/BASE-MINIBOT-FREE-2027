// ══════════════════════════════════════════
// 🛠️ TOOLS COMMANDS
// ══════════════════════════════════════════
const { cmd } = require('../weedtech');
const config = require('../config');
const { frame } = require('../core');

// ── TINYURL ──────────────────────────────
cmd({
    pattern: 'tinyurl',
    alias: ['short', 'shorten', 'shorturl'],
    desc: 'Shorten a URL using TinyURL',
    category: 'tools',
    react: '🔗'
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const axios = require('axios');
        const url = args[0];
        if (!url || !url.startsWith('http')) {
            return reply(frame('🔗 TINYURL', [`❌ Provide a valid URL.`, `Usage: ${config.PREFIX}tinyurl <url>`]));
        }

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });
        const res = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`, { timeout: 10000 });
        const shortUrl = res.data;

        await reply(frame('🔗 TINYURL', [
            `✅ Shortened!`,
            `🔗 Original: ${url}`,
            `⚡ Short: ${shortUrl}`,
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]));
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        reply(frame('🔗 TINYURL', ['❌ Error: ' + e.message]));
    }
});

// ── TRANSLATE ─────────────────────────────
cmd({
    pattern: 'translate',
    alias: ['tr', 'trl'],
    desc: 'Translate text (e.g. .translate en hello)',
    category: 'tools',
    react: '🌍'
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const axios = require('axios');
        const lang = args[0] || 'en';
        const text = args.slice(1).join(' ');

        if (!text) return reply(frame('🌍 TRANSLATE', [`❌ Provide text.`, `Usage: ${config.PREFIX}translate <lang> <text>`]));

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        const res = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=auto|${lang}`, { timeout: 10000 });
        const translated = res.data?.responseData?.translatedText;

        if (!translated) return reply(frame('🌍 TRANSLATE', ['❌ Translation failed.']));

        await reply(frame('🌍 TRANSLATE', [
            `📝 Original: ${text}`,
            `🌍 Language: ${lang}`,
            `✅ Result: ${translated}`,
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]));
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        reply(frame('🌍 TRANSLATE', ['❌ Error: ' + e.message]));
    }
});

// ── WEATHER ──────────────────────────────
cmd({
    pattern: 'weather',
    alias: ['meteo', 'climat', 'wth'],
    desc: 'Get current weather for a city',
    category: 'tools',
    react: '🌤️'
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const axios = require('axios');
        const city = args.join(' ').trim();
        if (!city) return reply(frame('🌤️ WEATHER', [`❌ Give me a city name.`, `Usage: ${config.PREFIX}weather <city>`]));

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        const res = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, { timeout: 10000 });
        const w = res.data.current_condition[0];
        const area = res.data.nearest_area[0];

        const areaName = area.areaName[0]?.value || city;
        const country = area.country[0]?.value || '';
        const temp = w.temp_C;
        const feels = w.FeelsLikeC;
        const desc = w.weatherDesc[0]?.value || '';
        const humidity = w.humidity;
        const wind = w.windspeedKmph;
        const visibility = w.visibility;

        await reply(frame(`🌤️ WEATHER — ${areaName}, ${country}`, [
            `🌡️ Temperature: ${temp}°C (Feels like ${feels}°C)`,
            `⛅ Condition: ${desc}`,
            `💧 Humidity: ${humidity}%`,
            `💨 Wind: ${wind} km/h`,
            `👁️ Visibility: ${visibility} km`,
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]));
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        reply(frame('🌤️ WEATHER', ['❌ City not found or error: ' + e.message]));
    }
});

// ── CALCULATOR ───────────────────────────
cmd({
    pattern: 'calc',
    alias: ['calculate', 'math', 'calcul'],
    desc: 'Calculate a math expression',
    category: 'tools',
    react: '🔢'
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const expr = args.join(' ').replace(/[^0-9+\-*/().%\s]/g, '');
        if (!expr) return reply(frame('🔢 CALC', [`❌ Provide an expression.`, `Usage: ${config.PREFIX}calc 2 + 2`]));

        const result = Function('"use strict"; return (' + expr + ')')();
        if (typeof result !== 'number' || !isFinite(result)) {
            return reply(frame('🔢 CALC', ['❌ Invalid expression or division by zero.']));
        }

        await reply(frame('🔢 CALCULATOR', [
            `📝 Expression: ${expr}`,
            `✅ Result: ${result}`,
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]));
    } catch (e) {
        reply(frame('🔢 CALC', ['❌ Invalid expression: ' + e.message]));
    }
});

// ── DEFINE / DICTIONARY ──────────────────
cmd({
    pattern: 'define',
    alias: ['dict', 'meaning', 'dico'],
    desc: 'Get the definition of a word',
    category: 'tools',
    react: '📖'
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const axios = require('axios');
        const word = args[0];
        if (!word) return reply(frame('📖 DEFINE', [`❌ Provide a word.`, `Usage: ${config.PREFIX}define <word>`]));

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        const res = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { timeout: 10000 });
        const entry = res.data[0];
        const meaning = entry.meanings[0];
        const def = meaning.definitions[0];

        await reply(frame(`📖 ${word.toUpperCase()}`, [
            `📚 Part of speech: ${meaning.partOfSpeech}`,
            `📝 Definition: ${def.definition}`,
            def.example ? `💬 Example: "${def.example}"` : '',
            def.synonyms?.length ? `🔄 Synonyms: ${def.synonyms.slice(0, 3).join(', ')}` : '',
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ].filter(Boolean)));
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        reply(frame('📖 DEFINE', ['❌ Word not found or error.']));
    }
});

// ── FACT ─────────────────────────────────
cmd({
    pattern: 'fact',
    alias: ['randomfact', 'funfact'],
    desc: 'Get a random interesting fact',
    category: 'tools',
    react: '🧠'
}, async (conn, mek, m, { from, reply }) => {
    try {
        const axios = require('axios');
        const res = await axios.get('https://uselessfacts.jsph.pl/random.json?language=en', { timeout: 10000 });
        const fact = res.data?.text;

        await reply(frame('🧠 RANDOM FACT', [
            fact || 'No fact found.',
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]));
    } catch (e) {
        reply(frame('🧠 FACT', ['❌ Error: ' + e.message]));
    }
});

// ── JOKE ─────────────────────────────────
cmd({
    pattern: 'joke',
    alias: ['fun', 'humor', 'blague'],
    desc: 'Get a random joke',
    category: 'tools',
    react: '😂'
}, async (conn, mek, m, { from, reply }) => {
    try {
        const axios = require('axios');
        const res = await axios.get('https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,religious,political,racist,sexist', { timeout: 10000 });
        const j = res.data;

        let text;
        if (j.type === 'twopart') {
            text = frame('😂 JOKE', [`${j.setup}`, ``, `💥 ${j.delivery}`, `> ${config.BOT_FOOTER || 'WEED TECH'}`]);
        } else {
            text = frame('😂 JOKE', [j.joke, `> ${config.BOT_FOOTER || 'WEED TECH'}`]);
        }

        await reply(text);
    } catch (e) {
        reply(frame('😂 JOKE', ['❌ Error: ' + e.message]));
    }
});

// ── QRCODE ───────────────────────────────
cmd({
    pattern: 'qr',
    alias: ['qrcode', 'qrgen'],
    desc: 'Generate a QR code from text or URL',
    category: 'tools',
    react: '📱'
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const text = args.join(' ').trim();
        if (!text) return reply(frame('📱 QRCODE', [`❌ Provide text or URL.`, `Usage: ${config.PREFIX}qr <text>`]));

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`;

        await conn.sendMessage(from, {
            image: { url: qrUrl },
            caption: frame('📱 QRCODE', [
                `✅ QR code generated!`,
                `📝 Content: ${text.substring(0, 50)}${text.length > 50 ? '...' : ''}`,
                `> ${config.BOT_FOOTER || 'WEED TECH'}`
            ])
        }, { quoted: mek });

        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        reply(frame('📱 QRCODE', ['❌ Error: ' + e.message]));
    }
});

// ── YTSEARCH ─────────────────────────────
cmd({
    pattern: 'ytsearch',
    alias: ['yts', 'youtube', 'ytfind'],
    desc: 'Search YouTube and show results',
    category: 'tools',
    react: '🔍'
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const yts = require('yt-search');
        const query = args.join(' ').trim();
        if (!query) return reply(frame('🔍 YTSEARCH', [`❌ Provide a search query.`, `Usage: ${config.PREFIX}ytsearch <query>`]));

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });
        const results = await yts(query);
        const videos = results.videos.slice(0, 5);

        if (!videos.length) return reply(frame('🔍 YTSEARCH', ['❌ No results found.']));

        const lines = videos.map((v, i) =>
            `${i + 1}. ${v.title}\n   ⏱️ ${v.timestamp} | 👁️ ${v.views?.toLocaleString() || '?'}\n   🔗 ${v.url}`
        );

        await reply(frame(`🔍 YOUTUBE RESULTS: "${query}"`, [
            ...lines,
            `> ${config.BOT_FOOTER || 'WEED TECH'}`
        ]));
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        reply(frame('🔍 YTSEARCH', ['❌ Error: ' + e.message]));
    }
});
