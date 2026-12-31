// ══════════════════════════════════════════
// 🎮 GAME COMMANDS
// ══════════════════════════════════════════
const { cmd } = require('../weedtech');
const config = require('../config');
const { frame } = require('../core');

// ── DICE ──────────────────────────────────
cmd({
    pattern: 'dice',
    alias: ['roll', 'de', 'rolldice'],
    desc: 'Roll one or more dice',
    category: 'game',
    react: '🎲'
}, async (conn, mek, m, { from, args, reply }) => {
    const count = Math.min(parseInt(args[0]) || 1, 6);
    const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
    const emojis = ['', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣'];
    const sum = rolls.reduce((a, b) => a + b, 0);

    await reply(frame('🎲 DICE ROLL', [
        `Dice: ${rolls.map(r => emojis[r]).join(' ')}`,
        `Values: ${rolls.join(', ')}`,
        count > 1 ? `Total: ${sum}` : '',
        `> ${config.BOT_FOOTER || 'WEED TECH'}`
    ].filter(Boolean)));
});

// ── COIN FLIP ─────────────────────────────
cmd({
    pattern: 'flip',
    alias: ['coin', 'coinflip', 'heads'],
    desc: 'Flip a coin — heads or tails',
    category: 'game',
    react: '🪙'
}, async (conn, mek, m, { from, reply }) => {
    const result = Math.random() < 0.5 ? '🦅 HEADS' : '🐻 TAILS';
    await reply(frame('🪙 COIN FLIP', [
        `Result: *${result}*`,
        `> ${config.BOT_FOOTER || 'WEED TECH'}`
    ]));
});

// ── GUESS NUMBER ──────────────────────────
const guessGames = new Map();

cmd({
    pattern: 'tod',
    alias: ['truthordare', 'truth', 'dare'],
    desc: 'Truth or Dare game',
    category: 'game',
    react: '🎭'
}, async (conn, mek, m, { from, args, reply }) => {
    const choice = (args[0] || '').toLowerCase();
    let result, type;

    if (choice === 'truth' || choice === 't') {
        type = '🤔 TRUTH';
        result = truths[Math.floor(Math.random() * truths.length)];
    } else if (choice === 'dare' || choice === 'd') {
        type = '🔥 DARE';
        result = dares[Math.floor(Math.random() * dares.length)];
    } else {
        return reply(frame('🎭 TRUTH OR DARE', [
            `Usage: ${config.PREFIX}tod truth  or  ${config.PREFIX}tod dare`,
        ]));
    }

    await reply(frame(type, [result, `> ${config.BOT_FOOTER || 'WEED TECH'}`]));
});

// ── WOULD YOU RATHER ──────────────────────
const wyrQuestions = [
    ["be invisible", "be able to fly"],
    ["know how you die", "know when you die"],
    ["have 100 close friends", "have 1 perfect best friend"],
    ["lose your phone", "lose your wallet"],
    ["be always 10 minutes late", "always 20 minutes early"],
    ["be rich and ugly", "poor and attractive"],
    ["never use social media again", "never watch movies again"],
    ["speak every language", "master every instrument"],
    ["have no internet for a month", "have no friends for a month"],
    ["live 100 years in the past", "100 years in the future"]
];

cmd({
    pattern: 'wyr',
    alias: ['wouldyourather', 'rather'],
    desc: 'Would you rather question game',
    category: 'game',
    react: '🤷'
}, async (conn, mek, m, { from, reply }) => {
    const q = wyrQuestions[Math.floor(Math.random() * wyrQuestions.length)];
    await reply(frame('🤷 WOULD YOU RATHER', [
        `🅰️ ${q[0]}`,
        ``,
        `    OR`,
        ``,
        `🅱️ ${q[1]}`,
        `> ${config.BOT_FOOTER || 'WEED TECH'}`
    ]));
});

// ── SHIP ──────────────────────────────────
cmd({
    pattern: 'ship',
    alias: ['love', 'lovemeter', 'compat'],
    desc: 'Check love compatibility between two names',
    category: 'game',
    react: '❤️'
}, async (conn, mek, m, { from, args, reply }) => {
    const input = args.join(' ');
    const parts = input.split('&').map(s => s.trim()).filter(Boolean);

    if (parts.length < 2) {
        return reply(frame('❤️ SHIP', [
            `❌ Provide two names separated by &`,
            `Usage: ${config.PREFIX}ship Alice & Bob`
        ]));
    }

    const name1 = parts[0];
    const name2 = parts[1];
    const seed = [...(name1 + name2).toLowerCase()].reduce((a, c) => a + c.charCodeAt(0), 0);
    const percent = (seed % 101);
    const hearts = Math.floor(percent / 10);
    const bar = '❤️'.repeat(hearts) + '🖤'.repeat(10 - hearts);

    let msg = '';
    if (percent >= 80) msg = '💑 Perfect match! Amazing chemistry!';
    else if (percent >= 60) msg = '💕 Great compatibility! Could work out!';
    else if (percent >= 40) msg = '💛 Average match. With effort, anything is possible!';
    else msg = '💔 Low compatibility. But love can surprise you!';

    await reply(frame('❤️ SHIP', [
        `💘 ${name1} + ${name2}`,
        ``,
        `${bar}`,
        ``,
        `❤️ Love: ${percent}%`,
        msg,
        `> ${config.BOT_FOOTER || 'WEED TECH'}`
    ]));
});
