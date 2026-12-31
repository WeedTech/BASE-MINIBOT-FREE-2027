// ═══════════════════════════════════════════════════════════════════════════
//                    MINI BOT FREE - CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════

const fs = require('fs');
const dotenv = require('dotenv');

if (fs.existsSync('.env')) {
    dotenv.config({ path: '.env' });
}

module.exports = {

    // ═══════════════════════════════════════════════════════════════════════
    //  🔐 SESSION & DATABASE
    // ═══════════════════════════════════════════════════════════════════════

    /**
     * MongoDB Atlas connection string — sessions are stored here.
     */
    MONGODB_URI: process.env.MONGODB_URI || '',

    // ═══════════════════════════════════════════════════════════════════════
    //  🤖 BOT IDENTITY
    // ═══════════════════════════════════════════════════════════════════════

    /** Base URL of the EliteProTech API (used by .play / .video) */
    ELITE_API_BASE: process.env.ELITE_API_BASE || 'https://eliteprotech-apis.zone.id',

    /** Command prefix */
    PREFIX: process.env.PREFIX || '.',

    /** Owner's WhatsApp number with country code */
    OWNER_NUMBER: process.env.OWNER_NUMBER || '50948247470',

    /** Display name of the bot */
    BOT_NAME: process.env.BOT_NAME || "MINI BOT FREE",

    /** Footer text for bot messages */
    BOT_FOOTER: process.env.BOT_FOOTER || 'WEED TECH MULTI SERVICE',

    /** Owner and Developer name shown in menus */
    OWNER_NAME: process.env.OWNER_NAME || 'WeedDev',

    /** Bot work mode: public | private | group | inbox */
    WORK_TYPE: process.env.WORK_TYPE || "public",

    // ═══════════════════════════════════════════════════════════════════════
    //  👁️ STATUS AUTOMATION (defaults — actual values stored per-user in MongoDB)
    // ═══════════════════════════════════════════════════════════════════════

    AUTO_LIKE_EMOJI: ['❤️', '🌹', '✨', '🥰', '💖', '😍', '💞', '💕', '☺️', '🤗'],
    AUTO_STATUS_MSG: process.env.AUTO_STATUS_MSG || '*SEEN YOUR STATUS BY MINI BOT FREE* 🤗',

    // ═══════════════════════════════════════════════════════════════════════
    //  👥 AUTO-JOIN GROUP
    // ═══════════════════════════════════════════════════════════════════════

    GROUP_INVITE_CODE: process.env.GROUP_INVITE_CODE || '', // vid = bot la pa antre nan okenn gwoup

    /** 'true' pou swiv chanèl la otomatikman */
    AUTO_FOLLOW: process.env.AUTO_FOLLOW === 'true',

    /** Modpas pou route admin yo */
    ADMIN_KEY: process.env.ADMIN_KEY || '',

    // ═══════════════════════════════════════════════════════════════════════
    //  🛡️ ANTI-CALL (default — actual value stored per-user in MongoDB)
    // ═══════════════════════════════════════════════════════════════════════

    REJECT_MSG: process.env.REJECT_MSG || '*CALL LATER PLEASE ☺️🌹*',

    // ═══════════════════════════════════════════════════════════════════════
    //  🖼️ MEDIA & MENU
    // ═══════════════════════════════════════════════════════════════════════

    /** Text shown on the .alive command's "Alive" line */
    LIVE_MSG: process.env.LIVE_MSG || 'I am active and running',

    /** Image shown by the .menu command */
    MENU_IMAGE_URL: process.env.MENU_IMAGE_URL || 'https://files.catbox.moe/1qmgb5.png',

    /** Short tagline shown at the bottom of the .menu command */
    DESCRIPTION: process.env.DESCRIPTION || 'Multi-Device WhatsApp Bot',

    /** Link shown by the .repo command */
    REPO_URL: process.env.REPO_URL || 'https://github.com/weedtech1'

};

// Alias — keep compatibility with main.js references
module.exports.MODE = module.exports.WORK_TYPE;
