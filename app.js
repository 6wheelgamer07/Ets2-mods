/* =========================================================
   Site data. Change the brand, links and mods here.
   ========================================================= */
const SITE = {
  brand: '6 WHEEL GAMER',
  handle: '@6wheelgamer',
  youtube: 'https://youtube.com/@6wheelgamer',
  instagram: 'https://www.instagram.com/6_wheel_gamer.07',
  blog: 'https://dangerdrivers.blogspot.com/',
};

const CATEGORY_ORDER = ['Bussid Buses', 'Bussid Trucks', 'ETS2 Mods'];

const PLATFORM_LABEL = { bussid: 'Bussid', ets2: 'Euro Truck Simulator 2' };

/* Mod list taken from the Danger Drivers ETS2 / 6 WHEEL GAMER releases. */
const MODS = [
  {
    id: 'old-coach-van',
    title: 'OLD COACH VAN MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '26 SEP 2025',
    cover: 'assets/mods/old-coach-van.jpg',
    desc: 'Free release of the classic Old Coach Van mod for Bussid. Download the .bussidmod file and enjoy the drive.',
    download: 'https://sharemods.com/fpiwgfyqvusr/old_coach_van.bussidmod.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2025/09/old-coach-van-mod-free-release.html',
    video: null,
    password: false,
  },
  {
    id: 'eicher-1110',
    title: 'EICHER 11.10 BUSSID MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '24 DEC 2024',
    cover: 'assets/mods/eicher-1110.jpg',
    desc: 'Eicher 11.10 bus mod release for Bussid. Mod owner: Riya SKS. The ShareMods password is shown in the video.',
    download: 'https://sharemods.com/sjkviwvofb7y/eicher_new_1110_mod.zip.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/12/eicher-1110-bussid-mod-release.html',
    video: 'https://youtu.be/LM7TyJGm7YI',
    password: true,
  },
  {
    id: 'columbus-bussid',
    title: 'COLUMBUS BUSSID MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '07 DEC 2024',
    cover: 'assets/mods/columbus-bussid.jpg',
    desc: 'Grand release of Columbus, a new bus mod for Bussid. Watch the release video and download the mod file from ShareMods.',
    download: 'https://sharemods.com/6n715rj9imip/columbus_.zip.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/12/grand-release-of-columbus-bussid-mod.html',
    video: 'https://youtu.be/SAgpt3nwM38',
    password: false,
  },
  {
    id: 'baby-bus',
    title: 'BABY BUS MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '22 JUL 2024',
    cover: 'assets/mods/baby-bus.jpg',
    desc: 'Baby Bus mod release for Bussid. The release includes the bus mod, template and livery pack.',
    download: 'https://sharemods.com/6wxc4sx0x8d8/Baby_Bus_.zip.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/07/baby-bus-mod-release.html',
    video: 'https://youtu.be/kNXbI6xEu9s',
    password: false,
  },
  {
    id: 'smt-karnan',
    title: 'SMT KARNAN BUS MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '01 MAY 2024',
    cover: 'assets/mods/smt-karnan.jpg',
    desc: 'SMT Karnan bus mod release for Bussid. Watch the video and download the mod file from ShareMods.',
    download: 'https://sharemods.com/pufnucxpwstc/SMT_.rar.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/05/smt-karnan-bus-mod.html',
    video: 'https://youtu.be/zzNcY1OzJ00',
    password: false,
  },
  {
    id: 'tsr-bus',
    title: 'TSR BUS MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '14 APR 2024',
    cover: 'assets/mods/tsr-bus.jpg',
    desc: 'TSR bus mod release for Bussid. Download the mod file from ShareMods and watch the release video.',
    download: 'https://sharemods.com/cffrpshe9cu0/TSR.rar.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/04/tsr-bus-mode-release.html',
    video: 'https://youtu.be/PtOsX20xZ6w',
    password: false,
  },
  {
    id: 'ashok-leyland-12w',
    title: 'ASHOK LEYLAND 12 WHEEL TIPPER',
    category: 'Bussid Trucks',
    platform: 'bussid',
    date: '29 MAR 2024',
    cover: 'assets/mods/ashok-leyland-12w.jpg',
    desc: 'Ashok Leyland 12 wheel tipper mod release. The ShareMods password is shown in the video.',
    download: 'https://sharemods.com/3tojxygxl3lf/Ashock_leyland_12_wheel_tipper.rar.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/03/ashok-leyland-12-wheel-tipper.html',
    video: 'https://youtu.be/NF5amtJXki0',
    password: true,
  },
  {
    id: 'rs-mani-bus',
    title: 'RS MANI BUS MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '10 FEB 2024',
    cover: 'assets/mods/rs-mani-bus.jpg',
    desc: 'RS Mani bus mod for Bussid. Mod by Dinesh Gaming. Watch the video and download the mod file.',
    download: 'https://sharemods.com/eg6yzfhi8rbf/RS_MANI_BUS_MOD.rar.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/02/rs-mani-bus-mod-for-bussid.html',
    video: 'https://youtu.be/wwtRr11zWzs',
    password: false,
  },
  {
    id: 'ashok-leyland-tipper',
    title: 'ASHOK LEYLAND TIPPER MOD',
    category: 'Bussid Trucks',
    platform: 'bussid',
    date: '15 JAN 2024',
    cover: 'assets/mods/ashok-leyland-tipper.jpg',
    desc: 'Ashok Leyland tipper mod release. The ShareMods password is shown in the video.',
    download: 'https://sharemods.com/s1evz8xdqnwj/ASHOCK_LEYLAND.rar.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2024/01/ashok-leyland-tippper-mod.html',
    video: 'https://youtu.be/atVcsUCGox4',
    password: true,
  },
  {
    id: 'eicher-2016',
    title: 'EICHER 2016 BUSSID MOD',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '02 OCT 2023',
    cover: 'assets/mods/eicher-2016.jpg',
    desc: 'Eicher 2016 bus mod release for Bussid. Watch the video and download the mod file from ShareMods.',
    download: 'https://sharemods.com/tmkhb2ezyc9a/Eicher2016.zip.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2023/10/youtube-video-player.html',
    video: 'https://youtu.be/pu_uvk2cZxU',
    password: false,
  },
  {
    id: 'kt-giri-skin',
    title: 'KT GIRI BUS SKIN',
    category: 'ETS2 Mods',
    platform: 'ets2',
    date: '15 AUG 2023',
    cover: 'assets/mods/kt-giri-skin.jpg',
    desc: 'K.T. Giri bus skin for ETS2. The skin comes as an .scs file and is hosted on MediaFire.',
    download: 'https://www.mediafire.com/file/she1or7bb8ynx57/K.T.GIRI+SKIN.scs/file',
    host: 'MediaFire',
    post: 'https://dangerdrivers.blogspot.com/2023/08/kt-giri-bus-skin.html',
    video: 'https://youtu.be/YZ4ERvzcyuE',
    password: false,
  },
  {
    id: 'eicher-drivable-ets2',
    title: 'EICHER DRIVABLE MOD ETS2',
    category: 'ETS2 Mods',
    platform: 'ets2',
    date: '13 AUG 2023',
    cover: 'assets/mods/eicher-drivable-ets2.jpg',
    desc: 'Eicher drivable mod for ETS2 1.30 to 1.46. The blog post has the base mod, DEF files and the 1.30 fix.',
    download: 'https://sharemods.com/8pb0i0oc85is/Eicher_mod__FREE_MOD_.7z.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2023/08/eicher-drivable-mod-ets2-130-to-146.html',
    video: null,
    password: false,
  },
  {
    id: 'maruti-800-traffic',
    title: 'MARUTI 800 FREE TRAFFIC',
    category: 'ETS2 Mods',
    platform: 'ets2',
    date: '25 JUN 2023',
    cover: 'assets/mods/maruti-800-traffic.jpg',
    desc: 'Maruti 800 car free traffic mod for ETS2 with 3 colour variants: blue blaze, bright red and wine red. Password is in the video.',
    download: 'https://sharemods.com/2k52toi3ghbd/Maruti_800_Car_Free_Traffic.rar.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2023/06/maruti-800-car-free-traffic-released.html',
    video: 'https://youtu.be/WYmOe8b76Vk',
    password: true,
  },
  {
    id: 'coach-van-riya-sks',
    title: 'COACH VAN · RIYA SKS',
    category: 'Bussid Buses',
    platform: 'bussid',
    date: '17 OCT 2022',
    cover: 'assets/mods/coach-van-riya-sks.png',
    desc: 'Coach Van mod for Bussid by Riya SKS. Hi-end, low-end, skin and template files are on the blog post. Password is in the video.',
    download: 'https://sharemods.com/lunu218n2lx1/Coach_van_%28Hi_end%29__mod_by_RIYA_SKS.zip.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2022/10/coach-van-bussidriya-sks.html',
    video: 'https://youtu.be/mqfPppQpOME',
    password: true,
  },
  {
    id: 'pku-map-v4',
    title: 'PKU UPDATE v4 FREE MAP',
    category: 'ETS2 Mods',
    platform: 'ets2',
    date: '14 SEP 2022',
    cover: 'assets/mods/pku-map-v4.jpg',
    desc: 'PKU Update v4 free map for ETS2 1.36 to 1.43. It covers Pekanbaru and nearby cities in Sumatra.',
    download: 'https://sharemods.com/ajebitghugb1/pku_free.v.4.zip.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2022/09/the-pku-update-v4-free-map-for-ets2-1.html',
    video: 'https://youtu.be/qLnoWMx57wc',
    password: false,
  },
  {
    id: 'santacruz-eicher-skin',
    title: 'SANTACRUZ SKIN FOR EICHER',
    category: 'ETS2 Mods',
    platform: 'ets2',
    date: '05 FEB 2022',
    cover: 'assets/mods/santacruz-eicher-skin.png',
    desc: 'Santacruz skin for the Eicher truck mod in ETS2. Skin credit: Gaming Garage 2.0.',
    download: 'https://sharemods.com/ls0b7ghpybar/Santacruz_skin_for_eichertruckmod.scs.html',
    host: 'ShareMods',
    post: 'https://dangerdrivers.blogspot.com/2022/02/santacruz-skin-for-eicher-truck-mod.html',
    video: null,
    password: false,
  },
];

const NEWS = [
  { tag: 'NEW', text: 'OLD COACH VAN MOD · FREE RELEASE', mod: 'old-coach-van' },
  { tag: 'BUSSID', text: 'EICHER 11.10 BUS MOD RELEASED', mod: 'eicher-1110' },
  { tag: 'BUSSID', text: 'COLUMBUS BUS MOD · GRAND RELEASE', mod: 'columbus-bussid' },
  { tag: 'ETS2', text: 'MARUTI 800 FREE TRAFFIC MOD', mod: 'maruti-800-traffic' },
  { tag: 'YT', text: 'SUBSCRIBE TO 6 WHEEL GAMER ON YOUTUBE', href: SITE.youtube },
  { tag: 'INSTA', text: 'FOLLOW @6_wheel_gamer.07 ON INSTAGRAM', href: SITE.instagram },
  { tag: 'BLOG', text: 'ALL DOWNLOAD LINKS ON DANGER DRIVERS BLOG', href: SITE.blog },
];

const DRIVERS = [
  { emoji: '🚍', name: 'OLD COACH VAN', color: '#f59e0b', top: 15, left: 16 },
  { emoji: '🚌', name: 'BUSSID', color: '#38bdf8', top: 13, left: 68 },
  { emoji: '🚛', name: 'ETS2', color: '#10b981', top: 32, left: 84 },
  { emoji: '🚚', name: 'EICHER 11.10', color: '#a855f7', top: 33, left: 13 },
  { emoji: '⚡', name: 'COLUMBUS', color: '#ef4444', top: 84, left: 20 },
  { emoji: '🚍', name: 'SMT KARNAN', color: '#ec4899', top: 86, left: 76 },
  { emoji: '🚌', name: 'TSR BUS', color: '#f59e0b', top: 54, left: 90 },
  { emoji: '🚗', name: 'MARUTI 800', color: '#38bdf8', top: 66, left: 9 },
  { emoji: '🚍', name: 'BABY BUS', color: '#10b981', top: 9, left: 42 },
  { emoji: '🛻', name: 'TIPPER', color: '#a855f7', top: 94, left: 48 },
];

const NOTICES = {
  privacy: {
    title: 'Privacy',
    body: [
      'This site does not create accounts and does not ask for personal details.',
      'Download links open ShareMods or MediaFire. Social links open YouTube, Instagram and the Danger Drivers blog. Those services follow their own privacy rules.',
    ],
  },
  terms: {
    title: 'Terms',
    body: [
      'All mods are fan-made for Euro Truck Simulator 2 and Bussid. They are not affiliated with SCS Software or Bussid.',
      'Do not re-upload the mod links or claim them as your own. Keep the original creator credit.',
      'Some downloads need a password. The password is shown in the tutorial video.',
    ],
  },
};

/* =========================================================
   State + helpers
   ========================================================= */
const state = { category: 'All Releases', platform: 'all', query: '' };
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   Theme + template switcher (owner picks, saved on the server
   so every visitor sees the same look; localStorage is a cache)
   ========================================================= */
const THEME_KEY = 'wwg_theme';
const TEMPLATE_KEY = 'wwg_template';
const EFFECT_KEY = 'wwg_effect';
const FX_KEY = 'wwg_fx';
const CARD_KEY = 'wwg_card';
const THEMES = ['neon', 'cyber', 'lava', 'green', 'adhu', 'xmas', 'newyear', 'diwali'];
const SEASONAL_THEMES = ['xmas', 'newyear', 'diwali'];
// Diwali (Lakshmi Puja) dates in India. Key format: YYYY-M-D (no padding).
const DIWALI_DATES = [
  '2025-10-20', '2026-11-8', '2027-10-29', '2028-10-17', '2029-11-5',
  '2030-10-26', '2031-11-14', '2032-11-2', '2033-10-22', '2034-11-10', '2035-10-30',
];
function seasonalThemeToday() {
  try {
    const d = new Date();
    const month = d.getMonth();
    const day = d.getDate();
    if (month === 11 && day === 25) return 'xmas';
    if (month === 0 && day === 1) return 'newyear';
    const key = d.getFullYear() + '-' + (month + 1) + '-' + day;
    if (DIWALI_DATES.includes(key)) return 'diwali';
  } catch {}
  return null;
}
const TEMPLATES = ['neon', 'spotlight', 'compact', 'list', 'allmods', 'adhu'];
const EFFECTS = ['mass', 'spark', 'off'];
const FXS = ['snow', 'crackers', 'off'];
const CARD_STYLES = ['neon', 'glass', 'flat', 'outline'];
const THEME_COLORS = {
  neon: '#0b0f2b', cyber: '#071a3d', lava: '#2a0906', green: '#062418', adhu: '#090b0e',
  xmas: '#082418', newyear: '#05040f', diwali: '#150604',
};
const look = { theme: 'neon', themePreference: 'neon', template: 'neon', effect: 'mass', fx: 'snow', cardStyle: 'neon' };

function applyTheme(name) {
  const theme = THEMES.includes(name) ? name : 'neon';
  if (theme === 'neon') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = theme;
  const sel = $('#themeSelect');
  if (sel) sel.value = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
}

function applyTemplate(name) {
  const tpl = TEMPLATES.includes(name) ? name : 'neon';
  if (tpl === 'neon') document.documentElement.removeAttribute('data-template');
  else document.documentElement.dataset.template = tpl;
  const sel = $('#templateSelect');
  if (sel) sel.value = tpl;
}

function applyEffect(name) {
  const mode = EFFECTS.includes(name) ? name : 'mass';
  look.effect = mode;
  document.documentElement.dataset.effect = mode;
  const sel = $('#effectSelect');
  if (sel) sel.value = mode;
  startCursorFX(mode);
}

function applyFx(name) {
  const mode = FXS.includes(name) ? name : 'snow';
  look.fx = mode;
  document.documentElement.dataset.fx = mode;
  const sel = $('#fxSelect');
  if (sel) sel.value = mode;
  startDecorFX(mode);
}

function applyCardStyle(name) {
  const style = CARD_STYLES.includes(name) ? name : 'neon';
  look.cardStyle = style;
  if (style === 'neon') document.documentElement.removeAttribute('data-card');
  else document.documentElement.dataset.card = style;
  const sel = $('#cardSelect');
  if (sel) sel.value = style;
}

function applyLook(theme, template, effect, fx, cardStyle, themePreference) {
  look.theme = THEMES.includes(theme) ? theme : 'neon';
  look.themePreference = THEMES.includes(themePreference)
    ? themePreference
    : (THEMES.includes(theme) ? theme : 'neon');
  look.template = TEMPLATES.includes(template) ? template : 'neon';
  applyTheme(look.theme);
  applyTemplate(look.template);
  applyEffect(effect === undefined ? look.effect : effect);
  applyFx(fx === undefined ? look.fx : fx);
  applyCardStyle(cardStyle === undefined ? look.cardStyle : cardStyle);
}

function cacheLook() {
  try {
    localStorage.setItem(THEME_KEY, look.themePreference);
    localStorage.setItem(TEMPLATE_KEY, look.template);
    localStorage.setItem(EFFECT_KEY, look.effect);
    localStorage.setItem(FX_KEY, look.fx);
    localStorage.setItem(CARD_KEY, look.cardStyle);
  } catch {}
}

async function loadSiteLook() {
  try {
    const res = await fetch('/api/site', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    if (!res.ok) return;
    const data = await res.json();
    applyLook(data.theme, data.template, data.effect, data.fx, data.cardStyle, data.savedTheme);
    cacheLook();
  } catch {}
}

async function saveSiteLook(patch) {
  const next = { theme: look.theme, themePreference: look.themePreference, template: look.template, effect: look.effect, fx: look.fx, cardStyle: look.cardStyle, ...patch };
  if (patch && patch.theme !== undefined) {
    next.theme = THEMES.includes(patch.theme) ? patch.theme : 'neon';
    next.themePreference = next.theme;
  }
  applyLook(next.theme, next.template, next.effect, next.fx, next.cardStyle, next.themePreference);
  cacheLook();
  try {
    const res = await fetch('/api/site', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ theme: look.themePreference, template: look.template, effect: look.effect, fx: look.fx, cardStyle: look.cardStyle }),
    });
    if (!res.ok) await loadSiteLook();
  } catch {}
}

function initTheme() {
  let savedTheme = 'neon';
  let savedTemplate = 'neon';
  let savedEffect = 'mass';
  let savedFx = 'snow';
  let savedCard = 'neon';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'neon';
    savedTemplate = localStorage.getItem(TEMPLATE_KEY) || 'neon';
    savedEffect = localStorage.getItem(EFFECT_KEY) || 'mass';
    savedFx = localStorage.getItem(FX_KEY) || 'snow';
    savedCard = localStorage.getItem(CARD_KEY) || 'neon';
  } catch {}
  const seasonalToday = seasonalThemeToday();
  const localPref = SEASONAL_THEMES.includes(savedTheme) ? 'neon' : savedTheme;
  applyLook(seasonalToday || localPref, savedTemplate, savedEffect, savedFx, savedCard, localPref);

  const themeSel = $('#themeSelect');
  if (themeSel) {
    themeSel.addEventListener('change', () => {
      saveSiteLook({ theme: THEMES.includes(themeSel.value) ? themeSel.value : 'neon' });
    });
  }
  const tplSel = $('#templateSelect');
  if (tplSel) {
    tplSel.addEventListener('change', () => {
      saveSiteLook({ template: TEMPLATES.includes(tplSel.value) ? tplSel.value : 'neon' });
    });
  }
  const effectSel = $('#effectSelect');
  if (effectSel) {
    effectSel.addEventListener('change', () => {
      saveSiteLook({ effect: EFFECTS.includes(effectSel.value) ? effectSel.value : 'mass' });
    });
  }
  const fxSel = $('#fxSelect');
  if (fxSel) {
    fxSel.addEventListener('change', () => {
      saveSiteLook({ fx: FXS.includes(fxSel.value) ? fxSel.value : 'snow' });
    });
  }
  const cardSel = $('#cardSelect');
  if (cardSel) {
    cardSel.addEventListener('change', () => {
      saveSiteLook({ cardStyle: CARD_STYLES.includes(cardSel.value) ? cardSel.value : 'neon' });
    });
  }

  loadSiteLook();
}

/* =========================================================
   Hero: driver pods + title scramble
   ========================================================= */
function renderPods() {
  const wrap = $('#driverPods');
  if (!wrap) return;
  wrap.innerHTML = DRIVERS.map((d, i) => `
    <span class="driverPod" style="top:${d.top}%;left:${d.left}%;border-color:${d.color}55;animation-delay:-${(i * 0.7).toFixed(1)}s">
      <span class="podThruster" style="background:${d.color};box-shadow:0 0 10px ${d.color}"></span>
      <span class="podVehicle">${d.emoji}</span>
      <span class="podName">${esc(d.name)}</span>
    </span>`).join('');
}

const SCRAMBLE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&';
function scramble(el) {
  if (reduceMotion || el.dataset.busy) return;
  const text = el.dataset.text || el.textContent;
  el.dataset.busy = '1';
  const frames = 24;
  let frame = 0;
  const timer = setInterval(() => {
    frame += 1;
    if (frame >= frames) {
      el.textContent = text;
      delete el.dataset.busy;
      clearInterval(timer);
      return;
    }
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const revealAt = frames * (0.3 + 0.7 * (i / Math.max(1, text.length)));
      if (frame >= revealAt || text[i] === ' ') out += text[i];
      else out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
    }
    el.textContent = out;
  }, 30);
}
function initHeroTitle() {
  const title = $('#hero-title');
  if (!title) return;
  const lines = $$('.heroScrambleLine', title);
  lines.forEach((line) => {
    const target = $('em', line) || line;
    if (!target.dataset.text) target.dataset.text = target.textContent;
  });
  if (!reduceMotion) setTimeout(() => lines.forEach((line) => scramble($('em', line) || line)), 420);
  title.addEventListener('mouseenter', () => lines.forEach((line) => scramble($('em', line) || line)));
  title.addEventListener('focus', () => lines.forEach((line) => scramble($('em', line) || line)));
}
function initVisitorAuth() {
  const gateTitle = $('#gateTitle');
  const gateSub = $('#gateSub');
  const views = {
    login: { title: 'Sign in to continue', sub: 'Sign in with your email and password.' },
    register: { title: 'Create account', sub: 'Create an account with your email and password.' },
    forgot: { title: 'Forgot password', sub: 'Enter your email to get a reset code.' },
    reset: { title: 'Reset password', sub: 'Enter the reset code and your new password.' },
  };
  function showView(name) {
    $$('form.visitorAuthForm').forEach((f) => { f.hidden = f.dataset.view !== name; });
    const v = views[name] || views.login;
    if (gateTitle) gateTitle.textContent = v.title;
    if (gateSub) gateSub.textContent = v.sub;
  }
  async function post(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  }
  const loginForm = $('#loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#loginMsg');
      msg.textContent = '';
      const email = (loginForm.email?.value || '').trim();
      const password = loginForm.password?.value || '';
      try {
        const { res, data } = await post('/api/auth/login', { email, password });
        if (!res.ok) { msg.textContent = data.error || 'Failed. Try again.'; return; }
        location.reload();
      } catch { msg.textContent = 'Network error. Try again.'; }
    });
  }
  const registerForm = $('#registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#registerMsg');
      msg.textContent = '';
      const email = (registerForm.email?.value || '').trim();
      const password = registerForm.password?.value || '';
      try {
        const { res, data } = await post('/api/auth/register', { email, password });
        if (!res.ok) { msg.textContent = data.error || 'Failed. Try again.'; return; }
        location.reload();
      } catch { msg.textContent = 'Network error. Try again.'; }
    });
  }
  const forgotForm = $('#forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#forgotMsg');
      msg.textContent = '';
      const email = (forgotForm.email?.value || '').trim();
      try {
        const { res, data } = await post('/api/auth/forgot', { email });
        if (!res.ok) { msg.textContent = data.error || 'Failed. Try again.'; return; }
        const resetForm = $('#resetForm');
        if (resetForm) {
          resetForm.email.value = email;
          resetForm.token.value = data.token || '';
        }
        msg.textContent = 'Reset code: ' + (data.token || '') + ' (valid 15 minutes).';
        showView('reset');
        const rmsg = $('#resetMsg');
        if (rmsg) rmsg.textContent = 'Enter the code and your new password.';
      } catch { msg.textContent = 'Network error. Try again.'; }
    });
  }
  const resetForm = $('#resetForm');
  if (resetForm) {
    resetForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#resetMsg');
      msg.textContent = '';
      const email = (resetForm.email?.value || '').trim();
      const token = (resetForm.token?.value || '').trim();
      const password = resetForm.password?.value || '';
      try {
        const { res, data } = await post('/api/auth/reset', { email, token, password });
        if (!res.ok) { msg.textContent = data.error || 'Failed. Try again.'; return; }
        location.reload();
      } catch { msg.textContent = 'Network error. Try again.'; }
    });
  }
  document.querySelectorAll('.linkBtn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => showView(btn.dataset.view));
  });
  showView('login');
}

function initNyOverlay() {
  const overlay = $('#nyOverlay');
  if (!overlay) return;
  const close = () => overlay.classList.add('is-hidden');
  overlay.querySelector('.nyClose')?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  setTimeout(close, 4000);
}

/* =========================================================
   Uploaded mods (added from the owner upload page)
   ========================================================= */
async function loadUploadedMods() {
  try {
    const res = await fetch('/api/mods', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data.mods) ? data.mods : [];
    return list.filter((m) => m && typeof m.id === 'string' && typeof m.title === 'string' && typeof m.cover === 'string' && CATEGORY_ORDER.includes(m.category));
  } catch {
    return [];
  }
}

function toSiteMod(m) {
  return {
    id: m.id,
    title: m.title,
    category: m.category,
    platform: m.category === 'ETS2 Mods' ? 'ets2' : 'bussid',
    date: m.date || '',
    cover: m.cover,
    desc: m.desc || '',
    download: m.download || '',
    host: m.host || 'Download',
    post: m.post || null,
    video: m.video || null,
    password: !!m.password,
    paid: !!m.paid,
    price: m.price || '',
    contact: m.contact || '',
    uploaded: true,
  };
}

function mergeUploadedMods(uploaded) {
  if (!uploaded.length) return;
  const known = new Set(MODS.map((m) => m.id));
  const fresh = uploaded.filter((m) => !known.has(m.id)).map(toSiteMod);
  if (!fresh.length) return;
  MODS.unshift(...fresh);
  const latest = fresh[0];
  if (!NEWS.some((n) => n.mod === latest.id)) NEWS.unshift({ tag: 'NEW', text: `${latest.title} · NEW RELEASE`, mod: latest.id });
  const count = MODS.length;
  $('#navCount').textContent = count;
  $('#btnCount').textContent = count;
  renderTicker();
  renderTabs();
  renderGrid();
  renderWishlist();
  const hash = decodeURIComponent(location.hash || '');
  if (hash.startsWith('#mod-')) {
    const id = hash.slice(5);
    if (MODS.some((m) => m.id === id)) setTimeout(() => openMod(id, { scroll: true }), 120);
  }
}

/* Reload uploaded mods after an add, edit or delete on the home page. */
async function refreshUploadedMods() {
  const uploaded = await loadUploadedMods();
  for (let i = MODS.length - 1; i >= 0; i--) {
    if (MODS[i].uploaded) MODS.splice(i, 1);
  }
  const mapped = uploaded.map(toSiteMod);
  MODS.unshift(...mapped);
  if (mapped.length) {
    const latest = mapped[0];
    if (!NEWS.some((n) => n.mod === latest.id)) NEWS.unshift({ tag: 'NEW', text: `${latest.title} · NEW RELEASE`, mod: latest.id });
  }
  const count = MODS.length;
  $('#navCount').textContent = count;
  $('#btnCount').textContent = count;
  renderTicker();
  renderTabs();
  renderGrid();
  renderWishlist();
  return mapped;
}

/* =========================================================
   Visitor profile + wishlist
   ========================================================= */
let visitorProfile = null;
const wishlistSet = new Set();
const profileDialog = $('#profileDialog');

function updateWishButtons() {
  $$('[data-wish]').forEach((btn) => {
    const id = btn.dataset.wish;
    const on = wishlistSet.has(id);
    btn.classList.toggle('is-wished', on);
    btn.setAttribute('aria-pressed', String(on));
    const label = on ? 'Remove from wishlist' : 'Add to wishlist';
    if (btn.classList.contains('wishToggle')) {
      btn.textContent = on ? '♥ SAVED' : '♡ WISHLIST';
      btn.setAttribute('aria-label', label);
      btn.title = label;
    } else if (btn.id === 'dialogWishBtn') {
      btn.textContent = on ? '♥ IN WISHLIST · REMOVE' : '♡ ADD TO WISHLIST';
    }
  });
}

function renderWishlist() {
  const wrap = $('#wishlistList');
  if (!wrap) return;
  const items = [...wishlistSet].map((id) => MODS.find((m) => m.id === id)).filter(Boolean);
  if (!items.length) {
    wrap.innerHTML = '<p class="wishEmpty">Your wishlist is empty. Tap ♡ on any mod to save it here.</p>';
    return;
  }
  wrap.innerHTML = items.map((m) => `
    <div class="wishItem">
      <img src="${esc(m.cover)}" alt="" loading="lazy">
      <div class="wishInfo"><span>${esc(m.category)}</span><strong>${esc(m.title)}</strong></div>
      <div class="wishActions">
        <button type="button" class="wishMini" data-wish-open="${esc(m.id)}">VIEW</button>
        <button type="button" class="wishMini remove" data-wish-remove="${esc(m.id)}">REMOVE</button>
      </div>
    </div>`).join('');
}

async function toggleWishlist(modId) {
  if (!visitorProfile) return;
  const on = wishlistSet.has(modId);
  try {
    const res = await fetch(on ? '/api/wishlist/' + encodeURIComponent(modId) : '/api/wishlist', {
      method: on ? 'DELETE' : 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: on ? undefined : JSON.stringify({ modId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return;
    wishlistSet.clear();
    (data.wishlist || []).forEach((id) => wishlistSet.add(id));
    updateWishButtons();
    renderWishlist();
  } catch {}
}

function renderProfileYtLink() {
  const link = $('#profileYt');
  if (!link) return;
  const url = visitorProfile?.ytChannel || '';
  link.hidden = !url;
  link.href = url || '#';
  link.textContent = url || '';
}

function openProfile() {
  if (!profileDialog || !visitorProfile) return;
  const emailEl = $('#profileEmail');
  if (emailEl) emailEl.textContent = visitorProfile.email || '';
  renderProfileYtLink();
  const ytInput = $('#ytForm')?.elements.namedItem('yt');
  if (ytInput) ytInput.value = visitorProfile.ytChannel || '';
  const ytMsg = $('#ytMsg');
  if (ytMsg) { ytMsg.hidden = true; ytMsg.textContent = ''; ytMsg.classList.remove('ok'); }
  const msg = $('#passwordMsg');
  if (msg) { msg.hidden = true; msg.textContent = ''; msg.classList.remove('ok'); }
  renderWishlist();
  if (typeof profileDialog.showModal === 'function') {
    if (!profileDialog.open) profileDialog.showModal();
  } else {
    profileDialog.setAttribute('open', '');
  }
}

async function initVisitorProfile() {
  const navBtn = $('#navProfile');
  if (navBtn) {
    navBtn.hidden = false;
    navBtn.addEventListener('click', openProfile);
  }
  try {
    const res = await fetch('/api/profile', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    if (res.ok) {
      const data = await res.json();
      if (data.profile) visitorProfile = { ...visitorProfile, ...data.profile };
      wishlistSet.clear();
      (data.wishlist || []).forEach((id) => wishlistSet.add(id));
    }
  } catch {}
  if (!profileDialog) return;
  $('#profileClose')?.addEventListener('click', () => profileDialog.close());
  profileDialog.addEventListener('click', (e) => { if (e.target === profileDialog) profileDialog.close(); });

  const ytForm = $('#ytForm');
  if (ytForm) {
    ytForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#ytMsg');
      const btn = $('#ytBtn');
      const showYt = (text, ok = false) => {
        if (!msg) return;
        msg.textContent = text;
        msg.hidden = false;
        msg.classList.toggle('ok', ok);
      };
      if (msg) msg.hidden = true;
      const yt = (ytForm.elements.namedItem('yt')?.value || '').trim();
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'SAVING...';
      }
      try {
        const res = await fetch('/api/profile', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ytChannel: yt }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) showYt(data.error || 'Could not save the channel link.');
        else {
          visitorProfile = { ...visitorProfile, ytChannel: data.ytChannel || '' };
          renderProfileYtLink();
          const input = ytForm.elements.namedItem('yt');
          if (input) input.value = data.ytChannel || '';
          showYt(data.ytChannel ? 'YouTube channel link saved.' : 'YouTube channel link removed.', true);
        }
      } catch {
        showYt('Network error. Try again.');
      }
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'SAVE CHANNEL LINK';
      }
    });
  }

  const form = $('#passwordForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#passwordMsg');
      const btn = $('#passwordBtn');
      const showPw = (text, ok = false) => {
        if (!msg) return;
        msg.textContent = text;
        msg.hidden = false;
        msg.classList.toggle('ok', ok);
      };
      if (msg) msg.hidden = true;
      const current = (form.elements.namedItem('current')?.value || '');
      const next = (form.elements.namedItem('next')?.value || '');
      const confirm = (form.elements.namedItem('confirm')?.value || '');
      if (!current) return showPw('Enter your current password.');
      if (next.length < 6) return showPw('New password must be at least 6 characters.');
      if (next !== confirm) return showPw('New passwords do not match.');
      if (next === current) return showPw('New password must be different from the current password.');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'UPDATING...';
      }
      try {
        const res = await fetch('/api/profile/password', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ current, next }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) showPw(data.error || 'Could not update the password.');
        else {
          showPw('Password updated. Use it next time you sign in.', true);
          form.reset();
        }
      } catch {
        showPw('Network error. Try again.');
      }
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'UPDATE PASSWORD';
      }
    });
  }

  const list = $('#wishlistList');
  if (list) {
    list.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-wish-open]');
      if (openBtn) {
        profileDialog.close();
        openMod(openBtn.dataset.wishOpen);
        return;
      }
      const rmBtn = e.target.closest('[data-wish-remove]');
      if (rmBtn) toggleWishlist(rmBtn.dataset.wishRemove);
    });
  }

  $('#visitorLogoutBtn')?.addEventListener('click', async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json' } });
    } catch {}
    location.reload();
  });
}

/* =========================================================
   Library: tabs, filters, search, cards
   ========================================================= */
function counts() {
  const all = MODS.length;
  const byCat = {};
  CATEGORY_ORDER.forEach((c) => (byCat[c] = MODS.filter((m) => m.category === c).length));
  const paid = MODS.filter((m) => m.paid).length;
  return { all, byCat, paid };
}

function renderTabs() {
  const wrap = $('#categoryTabs');
  const { all, byCat, paid } = counts();
  const tabs = [
    { name: 'All Releases', count: all },
    ...CATEGORY_ORDER.map((c) => ({ name: c, count: byCat[c] })),
    { name: 'Paid Mods', count: paid },
  ];
  wrap.innerHTML = tabs.map((t) => `
    <button type="button" class="categoryTab${state.category === t.name ? ' active' : ''}" role="tab"
      aria-selected="${state.category === t.name}" data-category="${esc(t.name)}">
      <span>${esc(t.name)}</span><span class="tabCounter">${t.count}</span>
    </button>`).join('');
}

function filteredMods() {
  const q = state.query.trim().toLowerCase();
  return MODS.filter((m) => {
    if (state.category === 'Paid Mods') {
      if (!m.paid) return false;
    } else if (state.category !== 'All Releases' && m.category !== state.category) return false;
    if (state.platform !== 'all' && m.platform !== state.platform) return false;
    if (q) {
      const hay = `${m.title} ${m.desc} ${m.category} ${PLATFORM_LABEL[m.platform]} ${m.date}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderGrid() {
  const grid = $('#modGrid');
  const list = filteredMods();
  grid.innerHTML = list.map((m) => `
    <div class="modSlot" id="mod-${esc(m.id)}">
      <button class="modCard" type="button" aria-haspopup="dialog" aria-label="${esc(m.title)}" data-mod="${esc(m.id)}">
        <span class="modThumb">
          <img class="modImage" src="${esc(m.cover)}" alt="${esc(m.title)}" loading="lazy" decoding="async">
          <span class="modBadge ${m.platform}">${m.platform === 'bussid' ? 'BUSSID' : 'ETS2'}</span>
          ${m.paid ? `<span class="modBadge paid">PAID · ${esc(m.price)}</span>` : ''}
        </span>
        <span class="modBody">
          <span class="modLabel">${esc(m.category)}</span>
          <b class="modTitle">${esc(m.title)}</b>
          <span class="modDesc">${esc(m.desc)}</span>
          <span class="modFoot"><span class="modDate">${esc(m.date)}</span><span class="modBtn">VIEW MOD →</span></span>
        </span>
      </button>
      ${visitorProfile ? `<button type="button" class="wishToggle${wishlistSet.has(m.id) ? ' is-wished' : ''}" data-wish="${esc(m.id)}" aria-label="${wishlistSet.has(m.id) ? 'Remove from wishlist' : 'Add to wishlist'}" aria-pressed="${wishlistSet.has(m.id)}" title="${wishlistSet.has(m.id) ? 'Remove from wishlist' : 'Add to wishlist'}">${wishlistSet.has(m.id) ? '♥ SAVED' : '♡ WISHLIST'}</button>` : ''}
    </div>`).join('');
  $('#emptyState').hidden = list.length > 0;
  $('#statCount').textContent = list.length;
  if (typeof revealScan === 'function') revealScan();
}

function resetFilters() {
  state.category = 'All Releases';
  state.platform = 'all';
  state.query = '';
  $('#modSearch').value = '';
  renderTabs();
  $$('#platformFilters .filterChip').forEach((b) => {
    const on = b.dataset.platform === 'all';
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  renderGrid();
}

/* =========================================================
   Paid mod unlock (download link opens after payment code)
   ========================================================= */
const UNLOCK_KEY = 'wwg_unlocked_mods';
function unlockedMap() {
  try {
    const map = JSON.parse(localStorage.getItem(UNLOCK_KEY) || '{}');
    return map && typeof map === 'object' ? map : {};
  } catch {
    return {};
  }
}
function getUnlocked(id) {
  const rec = unlockedMap()[id];
  return rec && typeof rec.download === 'string' && /^https?:\/\//i.test(rec.download) ? rec : null;
}
function saveUnlocked(id, rec) {
  try {
    const map = unlockedMap();
    map[id] = rec;
    localStorage.setItem(UNLOCK_KEY, JSON.stringify(map));
  } catch {}
}

function renderPaidUnlock(mod, message) {
  const box = $('#dialogUnlock');
  if (!box) return;
  if (!mod.paid) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.dataset.modId = mod.id;
  box.hidden = false;
  const unlocked = getUnlocked(mod.id) || (mod.download ? { download: mod.download, host: mod.host } : null);
  if (unlocked) {
    box.innerHTML = `
      <div class="unlockHead"><span class="unlockDot"></span>PAYMENT VERIFIED · DOWNLOAD UNLOCKED</div>
      <a class="dialogBtn accent" href="${esc(unlocked.download)}" target="_blank" rel="noopener noreferrer">DOWNLOAD NOW ↗</a>
      <p class="unlockNote">The link opens on ${esc(unlocked.host || 'the download host')}.</p>`;
    return;
  }
  box.innerHTML = `
    <div class="unlockHead"><span class="unlockDot locked"></span>DOWNLOAD LOCKED · PAYMENT FIRST</div>
    <form class="unlockForm" id="unlockForm" novalidate>
      <input type="text" id="unlockCode" maxlength="24" autocomplete="off" spellcheck="false" placeholder="Enter unlock code" aria-label="Unlock code">
      <button type="submit" class="dialogBtn accent unlockBtn" id="unlockBtn">UNLOCK DOWNLOAD</button>
    </form>
    <p class="unlockMsg" id="unlockMsg"${message ? '' : ' hidden'}>${esc(message || '')}</p>`;
}

const unlockBox = $('#dialogUnlock');
if (unlockBox) {
  unlockBox.addEventListener('submit', async (e) => {
    if (e.target.id !== 'unlockForm') return;
    e.preventDefault();
    const mod = MODS.find((m) => m.id === unlockBox.dataset.modId);
    if (!mod) return;
    const input = $('#unlockCode');
    const msg = $('#unlockMsg');
    const btn = $('#unlockBtn');
    const code = ((input && input.value) || '').trim();
    if (!code) {
      if (msg) {
        msg.textContent = 'Enter the unlock code first.';
        msg.hidden = false;
      }
      return;
    }
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'CHECKING...';
    }
    try {
      const res = await fetch('/api/mods/' + encodeURIComponent(mod.id) + '/unlock', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ code }),
      });
      let data = {};
      try {
        data = await res.json();
      } catch {}
      if (!res.ok || !data.download) throw new Error(data.error || 'Could not unlock the download.');
      saveUnlocked(mod.id, { download: data.download, host: data.host || mod.host || 'Download' });
      renderPaidUnlock(mod);
    } catch (err) {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'UNLOCK DOWNLOAD';
      }
      if (msg) {
        msg.textContent = err.message || 'Could not unlock the download.';
        msg.hidden = false;
      }
    }
  });
}

/* =========================================================
   YouTube subscribe gate (free downloads unlock after subscribe)
   ========================================================= */
const SUB_KEY = 'wwg_yt_subscribed';
function isSubscribed() {
  try { return localStorage.getItem(SUB_KEY) === '1'; } catch { return false; }
}
function setSubscribed() {
  try { localStorage.setItem(SUB_KEY, '1'); } catch {}
}

function renderSubGate(mod) {
  const box = $('#subGate');
  if (!box) return;
  if (mod.paid || !mod.download) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.dataset.modId = mod.id;
  box.hidden = false;
  const channel = (SITE.youtube || 'https://youtube.com/@6wheelgamer') + '?sub_confirmation=1';
  if (isSubscribed()) {
    box.innerHTML = `
      <div class="unlockHead"><span class="unlockDot"></span>SUBSCRIBED · DOWNLOAD UNLOCKED</div>
      <div class="subActions"><a class="dialogBtn accent" href="${esc(mod.download)}" target="_blank" rel="noopener noreferrer">DOWNLOAD NOW ↗</a></div>
      <p class="unlockNote">Thanks for subscribing to 6 WHEEL GAMER on YouTube. The link opens on ${esc(mod.host || 'the download host')}.</p>`;
    return;
  }
  box.innerHTML = `
    <div class="unlockHead"><span class="unlockDot locked"></span>DOWNLOAD LOCKED · SUBSCRIBE ON YOUTUBE</div>
    <p class="subText">Subscribe to <strong>6 WHEEL GAMER</strong> on YouTube. Then come back and unlock your download.</p>
    <div class="subActions">
      <a class="dialogBtn accent" id="ytSubBtn" href="${esc(channel)}" target="_blank" rel="noopener noreferrer">SUBSCRIBE ON YOUTUBE ↗</a>
      <button type="button" class="dialogBtn" id="ytUnlockBtn" disabled>I HAVE SUBSCRIBED · UNLOCK</button>
    </div>
    <p class="unlockNote" id="subNote">Step 1: press Subscribe. Step 2: press Unlock.</p>`;
}

const subGate = $('#subGate');
if (subGate) {
  subGate.addEventListener('click', (e) => {
    if (e.target.closest('#ytSubBtn')) {
      const btn = $('#ytUnlockBtn');
      if (btn) btn.disabled = false;
      const note = $('#subNote');
      if (note) note.textContent = 'After subscribing on YouTube, press UNLOCK to get your download link.';
      return;
    }
    if (e.target.closest('#ytUnlockBtn')) {
      setSubscribed();
      const mod = MODS.find((m) => m.id === subGate.dataset.modId);
      if (mod) renderSubGate(mod);
      else { subGate.hidden = true; subGate.innerHTML = ''; }
    }
  });
}

/* =========================================================
   Mod dialog
   ========================================================= */
const dialog = $('#modDialog');

function openMod(id, { scroll = false } = {}) {
  const mod = MODS.find((m) => m.id === id);
  if (!mod) return;
  $('#dialogCover').src = mod.cover;
  $('#dialogCover').alt = mod.title;
  $('#dialogMeta').innerHTML = `
    <span class="metaChip">${esc(mod.category)}</span>
    <span class="metaChip ${mod.platform}">${mod.platform === 'bussid' ? 'BUSSID MOD' : 'ETS2 MOD'}</span>
    ${mod.password ? '<span class="metaChip password">PASSWORD IN VIDEO</span>' : ''}
    ${mod.paid ? `<span class="metaChip paid">PAID · ${esc(mod.price)}</span>` : ''}`;
  $('#dialogTitle').textContent = mod.title;
  $('#dialogDesc').textContent = mod.desc;
  $('#dialogFacts').innerHTML = `
    <div><dt>Game</dt><dd>${esc(PLATFORM_LABEL[mod.platform])}</dd></div>
    <div><dt>Category</dt><dd>${esc(mod.category)}</dd></div>
    <div><dt>Released</dt><dd>${esc(mod.date)}</dd></div>
    ${mod.paid
      ? `<div><dt>Price</dt><dd>${esc(mod.price)} (paid mod)</dd></div><div><dt>Payment</dt><dd>${esc(mod.contact)}</dd></div>`
      : `<div><dt>Download</dt><dd>Free · ${esc(mod.host || 'Blog post')}</dd></div>`}`;
  const steps = mod.paid
    ? [
        `Pay ${mod.price} to ${mod.contact}.`,
        'Send the payment screenshot to the same number.',
        'We check the payment and send you the unlock code.',
        'Enter the code in the DOWNLOAD LOCKED box below.',
        'Press DOWNLOAD NOW and open the mod file.',
        ...(mod.password ? ['The password is shown in the tutorial video.'] : []),
        mod.platform === 'ets2' ? 'Extract the files and copy them into your ETS2 mod folder.' : 'Extract the archive and import the mod into Bussid.',
      ]
    : mod.password
    ? [
        'Subscribe on YouTube, unlock the download, then open the link.',
        'Enter the password shown in the tutorial video.',
        mod.platform === 'ets2' ? 'Extract the files and copy them into your ETS2 mod folder.' : 'Extract the archive and import the mod into Bussid.',
      ]
    : mod.platform === 'ets2'
      ? [
          'Subscribe on YouTube, unlock the download, then open the link.',
          'Extract the files and copy them into your ETS2 mod folder.',
          'Enable the mod in the game and play.',
        ]
      : [
          'Subscribe on YouTube, unlock the download, then open the link.',
          'Extract the archive and import the mod into Bussid.',
          'Select the vehicle and start the drive.',
        ];
  $('#dialogSteps').innerHTML = `<strong>HOW TO DOWNLOAD</strong><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;

  const actions = [];
  const hasSubGate = mod.download && !mod.paid;
  if (mod.video) actions.push(`<a class="dialogBtn${hasSubGate ? ' secondary' : ' accent'}" href="${esc(mod.video)}" target="_blank" rel="noopener noreferrer">WATCH VIDEO ↗</a>`);
  if (!mod.video && mod.post) actions.push(`<a class="dialogBtn${hasSubGate ? ' secondary' : ' accent'}" href="${esc(mod.post)}" target="_blank" rel="noopener noreferrer">READ BLOG POST ↗</a>`);
  if (mod.download && mod.video && mod.post) actions.push(`<a class="dialogLink" href="${esc(mod.post)}" target="_blank" rel="noopener noreferrer">Full release notes on the Danger Drivers blog ↗</a>`);
  if (visitorProfile) {
    const wished = wishlistSet.has(mod.id);
    actions.push(`<button type="button" class="dialogBtn secondary${wished ? ' is-wished' : ''}" id="dialogWishBtn" data-wish="${esc(mod.id)}" aria-pressed="${wished}">${wished ? '♥ IN WISHLIST · REMOVE' : '♡ ADD TO WISHLIST'}</button>`);
  }
  $('#dialogActions').innerHTML = actions.join('');
  renderSubGate(mod);
  renderPaidUnlock(mod);

  if (scroll) {
    const slot = document.getElementById('mod-' + id);
    if (slot) {
      slot.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      slot.classList.add('isFocused');
      setTimeout(() => slot.classList.remove('isFocused'), 1800);
    }
  }
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
}

function closeDialog() {
  if (dialog.open) dialog.close();
  if (location.hash.startsWith('#mod-')) history.replaceState(null, '', location.pathname + location.search);
}

dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(); });
$('#dialogClose').addEventListener('click', closeDialog);
dialog.addEventListener('close', () => {
  if (location.hash.startsWith('#mod-')) history.replaceState(null, '', location.pathname + location.search);
});

/* =========================================================
   Notice dialog (privacy / terms)
   ========================================================= */
const noticeDialog = $('#noticeDialog');
function openNotice(key) {
  const item = NOTICES[key];
  if (!item) return;
  $('#noticeTitle').textContent = item.title;
  $('#noticeBody').innerHTML = item.body.map((p) => `<p>${esc(p)}</p>`).join('');
  if (typeof noticeDialog.showModal === 'function') {
    if (!noticeDialog.open) noticeDialog.showModal();
  } else {
    noticeDialog.setAttribute('open', '');
  }
}
$('#noticeClose').addEventListener('click', () => noticeDialog.close());
noticeDialog.addEventListener('click', (e) => { if (e.target === noticeDialog) noticeDialog.close(); });

/* =========================================================
   Bottom live ticker
   ========================================================= */
function renderTicker() {
  const track = $('#newsTrack');
  if (!track) return;
  const items = NEWS.map((n) => {
    const inner = `<span class="jkNewsTag">${esc(n.tag)}</span><span>${esc(n.text)}</span>`;
    if (n.mod) return `<a class="jkNewsItem jkNewsItemLink" href="#mod-${esc(n.mod)}" data-mod="${esc(n.mod)}">${inner}</a>`;
    if (n.href) return `<a class="jkNewsItem jkNewsItemLink" href="${esc(n.href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
    return `<span class="jkNewsItem">${inner}</span>`;
  }).join('<i class="jkNewsStar" aria-hidden="true">✦</i>');
  const segment = `<span class="jkNewsSegment">${items}<i class="jkNewsStar" aria-hidden="true">✦</i></span>`;
  const group = `<div class="jkNewsGroup">${segment.repeat(2)}</div>`;
  track.innerHTML = group + group;
}

/* =========================================================
   Reveal on scroll
   ========================================================= */
let revealObserver = null;
function revealScan() {
  if (!('IntersectionObserver' in window) || reduceMotion) {
    $$('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }
  $$('[data-reveal]:not(.is-visible)').forEach((el) => revealObserver.observe(el));
  $$('.modSlot').forEach((el) => revealObserver.observe(el));
}

/* =========================================================
   Mouse cursor effects: MASS (big glow, tail, sparks, burst)
   and SPARK (small). OFF turns the effect off.
   ========================================================= */
let cursorFXCleanup = null;
let currentEffect = null;

function stopCursorFX() {
  if (typeof cursorFXCleanup === 'function') {
    try {
      cursorFXCleanup();
    } catch {}
  }
  cursorFXCleanup = null;
}

function startCursorFX(mode) {
  if (currentEffect === mode) return;
  currentEffect = mode;
  stopCursorFX();
  if (reduceMotion) return;
  if (mode === 'off') return;
  if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

  const mass = mode === 'mass';
  const ac = new AbortController();
  const signal = ac.signal;
  const add = (className) => {
    const el = document.createElement('div');
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    return el;
  };

  const glow = add('cursorGlow');
  const ring = mass ? add('cursorRing') : null;
  const dot = add('cursorDot');
  const tails = [];
  const tailCount = mass ? 4 : 0;
  for (let i = 0; i < tailCount; i++) {
    const color = i % 2 ? 'var(--pink)' : 'var(--purple)';
    const el = add('cursorTail');
    el.style.background = color;
    el.style.boxShadow = `0 0 12px ${color}`;
    tails.push({ el, x: -400, y: -400 });
  }

  const SPARK_COLORS = ['var(--cyan)', 'var(--pink)', 'var(--purple)'];
  let tx = -400;
  let ty = -400;
  let gx = -400;
  let gy = -400;
  let dx = -400;
  let dy = -400;
  let lastSpark = 0;
  let raf = 0;
  let active = false;

  function tick() {
    gx += (tx - gx) * (mass ? 0.1 : 0.12);
    gy += (ty - gy) * (mass ? 0.1 : 0.12);
    dx += (tx - dx) * 0.45;
    dy += (ty - dy) * 0.45;
    glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
    dot.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    if (ring) ring.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    let tailClose = true;
    for (let i = 0; i < tails.length; i++) {
      const t = tails[i];
      const f = 0.34 - i * 0.06;
      t.x += (dx - t.x) * f;
      t.y += (dy - t.y) * f;
      t.el.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`;
      if (Math.abs(dx - t.x) > 0.6 || Math.abs(dy - t.y) > 0.6) tailClose = false;
    }
    const close = Math.abs(tx - gx) < 0.5 && Math.abs(ty - gy) < 0.5 && Math.abs(tx - dx) < 0.5 && Math.abs(ty - dy) < 0.5 && tailClose;
    if (close) {
      gx = dx = tx;
      gy = dy = ty;
      for (const t of tails) {
        t.x = tx;
        t.y = ty;
        t.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
      glow.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (ring) ring.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function spawnSpark(x, y, size) {
    const spark = document.createElement('span');
    spark.className = 'cursorSpark';
    spark.setAttribute('aria-hidden', 'true');
    const s = size || (mass ? 4 + Math.round(Math.random() * 7) : 3 + Math.round(Math.random() * 5));
    const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
    spark.style.left = x + 'px';
    spark.style.top = y + 'px';
    spark.style.width = s + 'px';
    spark.style.height = s + 'px';
    spark.style.background = color;
    spark.style.boxShadow = `0 0 12px ${color}`;
    const spread = mass ? 28 : 17;
    spark.style.setProperty('--dx', (Math.random() * spread * 2 - spread).toFixed(0) + 'px');
    spark.style.setProperty('--dy', (Math.random() * (mass ? 46 : 30) + 8).toFixed(0) + 'px');
    document.body.appendChild(spark);
    spark.addEventListener('animationend', () => spark.remove(), { once: true });
  }

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    if (!active) {
      active = true;
      glow.classList.add('on');
      dot.classList.add('on');
      if (ring) ring.classList.add('on');
      for (const t of tails) t.el.classList.add('on');
    }
    if (!raf) raf = requestAnimationFrame(tick);
    const now = performance.now();
    if (now - lastSpark > (mass ? 18 : 40)) {
      lastSpark = now;
      spawnSpark(tx, ty);
      if (mass) spawnSpark(tx + (Math.random() * 16 - 8), ty + (Math.random() * 16 - 8), 3 + Math.round(Math.random() * 4));
    }
  }, { passive: true, signal });

  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const ripple = document.createElement('span');
    ripple.className = 'cursorRipple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    document.body.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    if (!mass) return;
    for (let i = 0; i < 8; i++) {
      const b = document.createElement('span');
      b.className = 'cursorBurst';
      b.setAttribute('aria-hidden', 'true');
      const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const dist = 46 + Math.random() * 34;
      const color = SPARK_COLORS[i % SPARK_COLORS.length];
      b.style.left = e.clientX + 'px';
      b.style.top = e.clientY + 'px';
      b.style.background = color;
      b.style.boxShadow = `0 0 12px ${color}`;
      b.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
      b.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(0) + 'px');
      document.body.appendChild(b);
      b.addEventListener('animationend', () => b.remove(), { once: true });
    }
  }, { passive: true, signal });

  document.documentElement.addEventListener('mouseleave', () => {
    active = false;
    glow.classList.remove('on');
    dot.classList.remove('on');
    if (ring) ring.classList.remove('on');
    for (const t of tails) t.el.classList.remove('on');
  }, { signal });

  cursorFXCleanup = () => {
    ac.abort();
    if (raf) cancelAnimationFrame(raf);
    glow.remove();
    dot.remove();
    if (ring) ring.remove();
    for (const t of tails) t.el.remove();
    document.querySelectorAll('.cursorSpark, .cursorRipple, .cursorBurst').forEach((n) => n.remove());
  };
}

/* =========================================================
   Page effects: snow (top to bottom) and crackers (fireworks)
   ========================================================= */
let decorLayer = null;
let currentFx = null;
let fireworkTimer = 0;
const FIREWORK_COLORS = ['#ffd166', '#ff5ca8', '#00f0ff', '#bc6cff', '#4ade80', '#ff6b4a', '#ffffff'];

function stopDecorFX() {
  if (fireworkTimer) {
    clearInterval(fireworkTimer);
    fireworkTimer = 0;
  }
  if (decorLayer) {
    decorLayer.remove();
    decorLayer = null;
  }
}

function makeFxLayer(className) {
  const layer = document.createElement('div');
  layer.className = 'fxLayer ' + className;
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  return layer;
}

function fillSnow(layer) {
  const count = window.innerWidth < 720 ? 22 : 46;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowFlake';
    const size = 3 + Math.random() * 7;
    flake.style.setProperty('--x', (Math.random() * 100).toFixed(2) + 'vw');
    flake.style.setProperty('--s', size.toFixed(1) + 'px');
    flake.style.setProperty('--o', (0.35 + Math.random() * 0.55).toFixed(2));
    flake.style.setProperty('--d', (8 + Math.random() * 12).toFixed(1) + 's');
    flake.style.setProperty('--delay', (-Math.random() * 20).toFixed(1) + 's');
    flake.style.setProperty('--sway', (10 + Math.random() * 34).toFixed(0) + 'px');
    frag.appendChild(flake);
  }
  layer.appendChild(frag);
}

function spawnFirework(layer) {
  const burst = document.createElement('div');
  burst.className = 'firework';
  burst.style.left = (10 + Math.random() * 80).toFixed(1) + 'vw';
  burst.style.top = (12 + Math.random() * 46).toFixed(1) + 'vh';
  const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
  const color2 = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
  const count = 14 + Math.round(Math.random() * 8);
  const radius = 60 + Math.random() * 70;
  const flash = document.createElement('span');
  flash.className = 'fireworkFlash';
  flash.style.setProperty('--c', color);
  burst.appendChild(flash);
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = 'fireworkSpark';
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.25;
    const dist = radius * (0.55 + Math.random() * 0.55);
    spark.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
    spark.style.setProperty('--dy', (Math.sin(ang) * dist + 26).toFixed(0) + 'px');
    spark.style.setProperty('--c', i % 2 ? color : color2);
    spark.style.setProperty('--s', (4 + Math.random() * 4).toFixed(1) + 'px');
    spark.style.setProperty('--d', (0.9 + Math.random() * 0.5).toFixed(2) + 's');
    burst.appendChild(spark);
  }
  layer.appendChild(burst);
  setTimeout(() => burst.remove(), 1800);
}

function startDecorFX(mode) {
  if (currentFx === mode) return;
  currentFx = mode;
  stopDecorFX();
  if (reduceMotion || mode === 'off') return;
  if (mode === 'snow') {
    const layer = makeFxLayer('snowLayer');
    fillSnow(layer);
    decorLayer = layer;
    return;
  }
  if (mode === 'crackers') {
    const layer = makeFxLayer('crackerLayer');
    decorLayer = layer;
    spawnFirework(layer);
    setTimeout(() => {
      if (decorLayer === layer) spawnFirework(layer);
    }, 450);
    fireworkTimer = setInterval(() => {
      if (document.hidden || decorLayer !== layer) return;
      spawnFirework(layer);
      if (Math.random() > 0.5) {
        setTimeout(() => {
          if (decorLayer === layer && !document.hidden) spawnFirework(layer);
        }, 240);
      }
    }, 1100);
  }
}

/* =========================================================
   Events + init
   ========================================================= */
async function init() {
  document.documentElement.classList.add('js');
  document.body.classList.add('js');

  initTheme();
  initVisitorAuth();

  let me = null;
  try {
    const res = await fetch('/api/admin/me', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    if (res.ok) me = await res.json();
  } catch { me = null; }
  const navAdmin = $('#navAdmin');
  if (navAdmin) navAdmin.hidden = !(me && (me.isOwner || me.isAdmin));
  const signedIn = !!(me && me.user);
  const gate = $('#visitorGate');
  const ny = $('#nyOverlay');
  if (!signedIn) {
    if (gate) gate.classList.remove('is-hidden');
    if (ny) ny.classList.add('is-hidden');
    return;
  }
  if (gate) gate.classList.add('is-hidden');

  if (me && me.user && me.user.isVisitor) {
    visitorProfile = me.user;
    await initVisitorProfile();
  }

  renderPods();
  renderTicker();
  renderTabs();
  renderGrid();
  initHeroTitle();
  initNyOverlay();

  const count = MODS.length;
  $('#navCount').textContent = count;
  $('#btnCount').textContent = count;
  $('#statCount').textContent = count;
  $('#year').textContent = new Date().getFullYear();

  // Tabs
  $('#categoryTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.categoryTab');
    if (!tab) return;
    state.category = tab.dataset.category;
    renderTabs();
    renderGrid();
    const fresh = $(`.categoryTab[data-category="${CSS.escape(state.category)}"]`);
    if (fresh) fresh.focus();
  });

  // Platform chips
  $('#platformFilters').addEventListener('click', (e) => {
    const chip = e.target.closest('.filterChip');
    if (!chip) return;
    state.platform = chip.dataset.platform;
    $$('#platformFilters .filterChip').forEach((b) => {
      const on = b === chip;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderGrid();
  });

  // Search
  $('#modSearch').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderGrid();
  });

  // Reset empty state
  $('#emptyReset').addEventListener('click', resetFilters);

  // Wishlist heart + open mod dialog from cards
  $('#modGrid').addEventListener('click', (e) => {
    const wish = e.target.closest('.wishToggle');
    if (wish) {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(wish.dataset.wish);
      return;
    }
    const card = e.target.closest('.modCard');
    if (card) openMod(card.dataset.mod);
  });

  // Wishlist button inside the mod dialog
  $('#dialogActions').addEventListener('click', (e) => {
    const wish = e.target.closest('#dialogWishBtn');
    if (wish) toggleWishlist(wish.dataset.wish);
  });

  // Ticker mod links
  $('#newsTrack').addEventListener('click', (e) => {
    const link = e.target.closest('[data-mod]');
    if (!link) return;
    e.preventDefault();
    const id = link.dataset.mod;
    if (state.category !== 'All Releases' || state.platform !== 'all' || state.query) resetFilters();
    document.getElementById('library').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => openMod(id, { scroll: true }), reduceMotion ? 0 : 420);
  });

  // Footer notices
  $$('.footerLink').forEach((b) => b.addEventListener('click', () => openNotice(b.dataset.notice)));

  // Nav active tab on scroll
  const library = document.getElementById('library');
  if ('IntersectionObserver' in window) {
    const active = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const home = $('a.navLink[href="#top"]');
        const hub = $('a.navLink[href="#library"]');
        if (!home || !hub) return;
        const inLib = entry.isIntersecting;
        home.classList.toggle('activeNavTab', !inLib);
        hub.classList.toggle('activeNavTab', inLib);
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    active.observe(library);
  }

  // Deep link to a mod (#mod-id)
  function handleHash() {
    const hash = decodeURIComponent(location.hash || '');
    if (hash.startsWith('#mod-')) {
      const id = hash.slice(5);
      if (MODS.some((m) => m.id === id)) {
        if (state.category !== 'All Releases' || state.platform !== 'all' || state.query) resetFilters();
        setTimeout(() => openMod(id, { scroll: true }), 120);
      }
    }
  }
  window.addEventListener('hashchange', handleHash);
  handleHash();

  revealScan();
  loadUploadedMods().then(mergeUploadedMods);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
