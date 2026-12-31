// ══════════════════════════════════════════
// 🎬 MEDIA COMMANDS
// ══════════════════════════════════════════
const { cmd } = require('../weedtech');
const config = require('../config');
const { frame } = require('../core');
const { fakevCard } = require('../core');
const axios = require('axios');
const yts = require('yt-search');

// ── EliteProTech API helper ──────────────
const ELITE = () => String(config.ELITE_API_BASE || 'https://eliteprotech-apis.zone.id').replace(/\/$/, '');

// Walk a JSON answer and return the best download link found in it.
function findLink(node, depth = 0) {
    if (!node || depth > 5) return null;
    if (typeof node === 'string') return /^https?:\/\//i.test(node) ? node : null;
    if (Array.isArray(node)) { for (const n of node) { const r = findLink(n, depth + 1); if (r) return r; } return null; }
    if (typeof node === 'object') {
        const keys = Object.keys(node);
        const good = keys.filter(k => /download|dl|link|url|audio|video|mp3|mp4/i.test(k) && !/thumb|image|cover|poster|avatar/i.test(k));
        for (const k of good) { const r = findLink(node[k], depth + 1); if (r) return r; }
        for (const k of keys) { if (/thumb|image|cover|poster|avatar/i.test(k)) continue; const r = findLink(node[k], depth + 1); if (r) return r; }
    }
    return null;
}

// kind = 'audio' | 'video'. Tries the Elite API, then a fallback API.
async function getMediaLink(kind, ytUrl) {
    const custom = kind === 'audio' ? process.env.ELITE_AUDIO_PATH : process.env.ELITE_VIDEO_PATH;
    const paths = custom ? [custom] : (kind === 'audio' ? ['/ytmp3', '/ytdl', '/play'] : ['/ytmp4', '/ytdl']);
    const tried = [];
    for (const p of paths) {
        const url = `${ELITE()}${p.startsWith('/') ? p : '/' + p}`;
        try {
            const res = await axios.get(url, { params: { url: ytUrl, type: kind === 'audio' ? 'mp3' : 'mp4' }, timeout: 60000 });
            const d = res.data;
            if (d && (d.status === false || d.success === false)) { tried.push(`${p}: status false`); continue; }
            const link = findLink(d && (d.result !== undefined ? d.result : d));
            if (link) return { link, title: d?.result?.title || d?.result?.metadata?.title || null, via: 'elite' + p };
            tried.push(`${p}: no link in answer`);
        } catch (e) {
            tried.push(`${p}: ${e.response ? 'HTTP ' + e.response.status : e.message}`);
        }
    }
    // fallback
    try {
        const res = await axios.get(`https://arslan-apis-v2.vercel.app/download/ytmp4?url=${encodeURIComponent(ytUrl)}`, { timeout: 60000 });
        const l = res.data?.result?.download?.url;
        if (res.data?.status && l) return { link: l, title: res.data.result.metadata?.title || null, via: 'fallback' };
        tried.push('fallback: no link');
    } catch (e) { tried.push('fallback: ' + e.message); }
    const err = new Error('No download link (' + tried.join(' | ') + ')');
    throw err;
}


// ── STICKER ──────────────────────────────
cmd({
    pattern: 'sticker',
    alias: ['s', 'stiker', 'stik'],
    desc: 'Create a sticker from image or video/gif',
    category: 'media',
    react: '🎨'
}, async (conn, mek, m, { from, reply, pushname }) => {
    try {
        const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
        const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
        const ffmpeg = require('fluent-ffmpeg');
        const webpmux = require('node-webpmux');
        const crypto = require('crypto');
        const fs = require('fs');
        const path = require('path');
        const os = require('os');
        ffmpeg.setFfmpegPath(ffmpegPath);

        const quoted = m.quoted ? m.quoted.message : null;
        const type = quoted ? Object.keys(quoted)[0] : m.mtype;

        let mediaMsg, mediaType;
        if (type === 'imageMessage') {
            mediaMsg = quoted ? quoted.imageMessage : m.msg;
            mediaType = 'image';
        } else if (type === 'videoMessage') {
            mediaMsg = quoted ? quoted.videoMessage : m.msg;
            mediaType = 'video';
        } else {
            return reply(frame('🎨 STICKER', [
                '❌ Send or reply to an image or video (max 10s) with this command.',
                `Usage: ${config.PREFIX}sticker`
            ]));
        }

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        const stream = await downloadContentFromMessage(mediaMsg, mediaType);
        let buffer = Buffer.from([]);
        for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

        let webpBuffer;
        if (mediaType === 'image') {
            const inputPath = path.join(os.tmpdir(), crypto.randomBytes(6).toString('hex') + '.jpg');
            const outputPath = path.join(os.tmpdir(), crypto.randomBytes(6).toString('hex') + '.webp');
            fs.writeFileSync(inputPath, buffer);

            await new Promise((resolve, reject) => {
                ffmpeg(inputPath)
                    .on('error', reject)
                    .on('end', resolve)
                    .addOutputOptions([
                        '-vcodec', 'libwebp',
                        '-vf', "scale='min(512,iw)':min'(512,ih)':force_original_aspect_ratio=decrease,format=rgba,pad=512:512:-1:-1:color=#00000000"
                    ])
                    .toFormat('webp')
                    .save(outputPath);
            });
            webpBuffer = fs.readFileSync(outputPath);
            try { fs.unlinkSync(inputPath); fs.unlinkSync(outputPath); } catch {}
        } else {
            const inputPath = path.join(os.tmpdir(), crypto.randomBytes(6).toString('hex') + '.mp4');
            const outputPath = path.join(os.tmpdir(), crypto.randomBytes(6).toString('hex') + '.webp');
            fs.writeFileSync(inputPath, buffer);

            await new Promise((resolve, reject) => {
                ffmpeg(inputPath)
                    .on('error', reject)
                    .on('end', resolve)
                    .addOutputOptions([
                        '-vcodec', 'libwebp',
                        '-vf', "scale='min(512,iw)':min'(512,ih)':force_original_aspect_ratio=decrease,fps=15,pad=512:512:-1:-1:color=#00000000,split [a][b];[a] palettegen=reserve_transparent=on:transparency_color=ffffff [p];[b][p] paletteuse",
                        '-loop', '0', '-ss', '00:00:00', '-t', '00:00:06',
                        '-preset', 'default', '-an', '-vsync', '0'
                    ])
                    .toFormat('webp')
                    .save(outputPath);
            });
            webpBuffer = fs.readFileSync(outputPath);
            try { fs.unlinkSync(inputPath); fs.unlinkSync(outputPath); } catch {}
        }

        // Add EXIF
        const img = new webpmux.Image();
        await img.load(webpBuffer);
        const json = {
            'sticker-pack-id': crypto.randomBytes(8).toString('hex'),
            'sticker-pack-name': config.PACKNAME || 'MINIBOT',
            'sticker-pack-publisher': pushname || config.OWNER_NAME || 'WeedDev',
            'emojis': ['🤖']
        };
        const exifAttr = Buffer.from([0x49,0x49,0x2A,0x00,0x08,0x00,0x00,0x00,0x01,0x00,0x41,0x57,0x07,0x00,0x00,0x00,0x00,0x00,0x16,0x00,0x00,0x00]);
        const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8');
        const exif = Buffer.concat([exifAttr, jsonBuff]);
        exif.writeUIntLE(jsonBuff.length, 14, 4);
        img.exif = exif;
        const finalWebp = await img.save(null);

        await conn.sendMessage(from, { sticker: finalWebp }, { quoted: fakevCard });
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        console.error('STICKER ERROR:', e);
        reply(frame('🎨 STICKER', ['❌ Error while creating sticker: ' + e.message]));
    }
});

// ── TAKE ─────────────────────────────────
cmd({
    pattern: 'take',
    alias: ['steal', 'rename'],
    desc: 'Re-label a sticker with your pack/author name',
    category: 'media',
    react: '🏷️'
}, async (conn, mek, m, { from, args, reply, pushname }) => {
    try {
        const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
        const webpmux = require('node-webpmux');
        const crypto = require('crypto');

        const quoted = m.quoted ? m.quoted.message : null;
        if (!quoted || !quoted.stickerMessage) {
            return reply(frame('🏷️ TAKE', [
                '❌ Reply to a sticker with this command.',
                `Usage: ${config.PREFIX}take [pack name]`
            ]));
        }

        const packname = args.join(' ').trim() || (config.PACKNAME || 'MINIBOT');
        const author = pushname || config.OWNER_NAME || 'WeedDev';

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        const stream = await downloadContentFromMessage(quoted.stickerMessage, 'sticker');
        let buffer = Buffer.from([]);
        for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

        const img = new webpmux.Image();
        await img.load(buffer);
        const json = {
            'sticker-pack-id': crypto.randomBytes(8).toString('hex'),
            'sticker-pack-name': packname,
            'sticker-pack-publisher': author,
            'emojis': ['🤖']
        };
        const exifAttr = Buffer.from([0x49,0x49,0x2A,0x00,0x08,0x00,0x00,0x00,0x01,0x00,0x41,0x57,0x07,0x00,0x00,0x00,0x00,0x00,0x16,0x00,0x00,0x00]);
        const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8');
        const exif = Buffer.concat([exifAttr, jsonBuff]);
        exif.writeUIntLE(jsonBuff.length, 14, 4);
        img.exif = exif;
        const finalWebp = await img.save(null);

        await conn.sendMessage(from, { sticker: finalWebp }, { quoted: fakevCard });
        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        console.error('TAKE ERROR:', e);
        reply(frame('🏷️ TAKE', ['❌ Error: ' + e.message]));
    }
});

// ── PLAY / SONG (MP3) ────────────────────
cmd({
    pattern: 'play',
    alias: ['song', 'mp3', 'music', 'audio', 'ytmp3'],
    desc: 'Search and download YouTube audio',
    category: 'media',
    react: '🎵',
    use: `.play <name or link>`
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const query = args.join(' ').trim();
        if (!query) return reply(frame('🎵 PLAY', [`❌ Give me a song name.`, `Usage: ${config.PREFIX}play <title>`]));

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        let video;
        if (/youtube\.com|youtu\.be/i.test(query)) {
            const id = (query.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || [])[1];
            const r = id ? await yts({ videoId: id }) : null;
            video = r || { url: query, title: 'YouTube audio', thumbnail: null };
        } else {
            const search = await yts(query);
            if (!search.videos?.length) return reply(frame('🎵 PLAY', ['❌ No result found.']));
            video = search.videos[0];
        }

        const { link, title } = await getMediaLink('audio', video.url);
        const name = (title || video.title || 'audio').replace(/[\\/:*?"<>|]/g, '');

        await conn.sendMessage(from, {
            audio: { url: link },
            mimetype: 'audio/mpeg',
            ptt: false,
            fileName: `${name}.mp3`,
            contextInfo: {
                externalAdReply: {
                    title: name.substring(0, 40),
                    body: `🎵 ${config.BOT_NAME || 'MINIBOT'}`,
                    thumbnailUrl: video.thumbnail,
                    sourceUrl: video.url,
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: fakevCard });

        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        console.error('PLAY ERROR:', e);
        await conn.sendMessage(from, { react: { text: '❌', key: mek.key } });
        reply(frame('🎵 PLAY', ['❌ ' + e.message]));
    }
});

// ── VIDEO / MP4 ──────────────────────────
cmd({
    pattern: 'video',
    alias: ['ytmp4', 'ytvideo', 'vid'],
    desc: 'Search and download YouTube video',
    category: 'media',
    react: '🎬',
    use: `.video <name or link>`
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        const query = args.join(' ').trim();
        if (!query) return reply(frame('🎬 VIDEO', [`❌ Give me a video name.`, `Usage: ${config.PREFIX}video <title>`]));

        await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } });

        let url, vtitle = 'YouTube Video';
        if (/youtube\.com|youtu\.be/i.test(query)) { url = query; }
        else {
            const search = await yts(query);
            if (!search.videos?.length) return reply(frame('🎬 VIDEO', ['❌ No result found.']));
            url = search.videos[0].url; vtitle = search.videos[0].title;
        }

        const { link, title } = await getMediaLink('video', url);

        await conn.sendMessage(from, {
            video: { url: link },
            mimetype: 'video/mp4',
            caption: frame('🎬 VIDEO', [title || vtitle])
        }, { quoted: fakevCard });

        await conn.sendMessage(from, { react: { text: '✅', key: mek.key } });
    } catch (e) {
        console.error('VIDEO ERROR:', e);
        await conn.sendMessage(from, { react: { text: '❌', key: mek.key } });
        reply(frame('🎬 VIDEO', ['❌ ' + e.message]));
    }
});

// ── TOIMG (sticker -> image) ─────────────
cmd({
    pattern: 'toimg',
    alias: ['toimage', 'stickertoimg'],
    desc: 'Convert a sticker to an image',
    category: 'media',
    react: '🖼️'
}, async (conn, mek, m, { from, reply }) => {
    const fs = require('fs'), path = require('path'), os = require('os');
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const ffmpeg = require('fluent-ffmpeg');
    ffmpeg.setFfmpegPath(require('@ffmpeg-installer/ffmpeg').path);
    const tmpIn = path.join(os.tmpdir(), `toimg_${Date.now()}.webp`);
    const tmpOut = tmpIn.replace('.webp', '.png');
    try {
        const q = m.quoted ? m.quoted.message : null;
        const st = q && q.stickerMessage;
        if (!st) return reply(frame('🖼️ TOIMG', ['❌ Reply to a sticker.']));
        const stream = await downloadContentFromMessage(st, 'sticker');
        let buf = Buffer.from([]);
        for await (const chunk of stream) buf = Buffer.concat([buf, chunk]);
        fs.writeFileSync(tmpIn, buf);
        await new Promise((res, rej) => ffmpeg(tmpIn).frames(1).save(tmpOut).on('end', res).on('error', rej));
        await conn.sendMessage(from, { image: fs.readFileSync(tmpOut), caption: frame('🖼️ TOIMG', ['✅ Done']) }, { quoted: mek });
    } catch (e) {
        reply(frame('🖼️ TOIMG', ['❌ ' + e.message]));
    } finally {
        try { fs.unlinkSync(tmpIn); } catch (_) {}
        try { fs.unlinkSync(tmpOut); } catch (_) {}
    }
});
