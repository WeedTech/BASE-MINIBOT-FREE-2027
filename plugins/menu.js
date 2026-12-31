// ══════════════════════════════════════════
// 📖 MENU COMMAND
// ══════════════════════════════════════════
const { cmd } = require('../weedtech');
const config = require('../config');
const { getPlugins } = require('../core');

const MENU_IMAGE = config.MENU_IMAGE_URL || 'https://files.catbox.moe/1qmgb5.png';

const CAT_ICONS = {
  main:  '📖',
  group: '🛡️',
  media: '🎬',
  tools: '🛠️',
  game:  '🎮',
};

const CAT_ORDER = ['main', 'settings', 'group', 'media', 'tools', 'game'];

const CATS = {
  main:  { icon: '🧭', label: 'GENERAL' },
  settings: { icon: '⚙️', label: 'BOT SETTINGS' },
  group: { icon: '🛡️', label: 'GROUP / ADMIN' },
  media: { icon: '🎬', label: 'MEDIA / DOWNLOADERS' },
  tools: { icon: '🔧', label: 'TOOLS / UTILITY' },
  game:  { icon: '🎮', label: 'FUN / GAMES' },
};

const BAR = '━━━━━━━━━━━━━━━━━━━━━━';

const buildMenu = () => {
  const plugins = getPlugins();
  const prefix = config.PREFIX || '.';

  const grouped = {};
  for (const cat of CAT_ORDER) grouped[cat] = [];
  for (const p of plugins) {
    const cat = p.category || 'misc';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(p);
  }
  const total = plugins.length;

  let text = '';
  text += `╭${BAR}╮\n`;
  text += `┃     ⚡ 𝗕𝗔𝗦𝗘 𝗕𝗢𝗧 𝗙𝗥𝗘𝗘\n`;
  text += `╰${BAR}╯\n\n`;
  text += `👑 Owner     : ${config.OWNER_NAME || 'WeedDev'}\n`;
  text += `⚙️ Mode      : Multi-Device\n`;
  text += `🚀 Version   : V1\n`;
  text += `📦 Commands : ${total}\n`;
  text += `🟢 Status    : Online\n`;
  text += `⚡ Prefix    : ${prefix}\n\n`;
  text += `${BAR}\n\n`;

  for (const cat of CAT_ORDER) {
    const list = grouped[cat];
    if (!list || list.length === 0) continue;
    const c = CATS[cat] || { icon: '📂', label: cat.toUpperCase() };
    text += `「 ${c.icon} ${c.label} 」\n`;
    for (const p of list) text += `➜ ${prefix}${p.command}\n`;
    text += `\n${BAR}\n\n`;
  }

  text += `⚡ 𝗙𝗔𝗦𝗧 • 𝗦𝗧𝗔𝗕𝗟𝗘 • 𝗣𝗢𝗪𝗘𝗥𝗙𝗨𝗟\n`;
  text += `🤖 𝗪𝗛𝗔𝗧𝗦𝗔𝗣𝗣 𝗠𝗨𝗟𝗧𝗜-𝗗𝗘𝗩𝗜𝗖𝗘\n`;
  text += `👑 𝗣𝗢𝗪𝗘𝗥𝗘𝗗 𝗕𝗬 𝗪𝗘𝗘𝗗𝗗𝗘𝗩\n\n`;
  text += `╰${BAR}╯`;
  return text;
};

cmd(
  {
    pattern: 'menu',
    alias: ['help', 'commands', 'cmd'],
    desc: 'Show the bot menu',
    category: 'main',
    filename: __filename
  },
  async (conn, mek, m, { from }) => {
    try {
      await conn.sendMessage(
        from,
        {
          image: { url: MENU_IMAGE },
          caption: buildMenu()
        },
        { quoted: mek }
      );
    } catch (error) {
      console.error('MENU ERROR:', error);
    }
  }
);
