import { ROLE_PRESETS, ONBOARDING_MODULES, getRolePreset, getRoleLabel } from './roles.js';
import { SAMPLE_GCAL_EVENTS, loadGcalCache, fetchGcalEvents, validateGcalUrl } from './calendar-sync.js';
import { CURRENT_VERSION, loadUpdateCache, isUpdateAvailable, checkForUpdates, dismissUpdateVersion } from './updater.js';
import { MAX_LINKED_SHEETS, parseGoogleSheetUrl, fetchSheetRows } from './sheets.js';
import {
  formatAllDates,
  getCountdownParts,
  formatCountdownString,
  toPersianDigits
} from './jalali.js';
import {
  TASK_TAGS,
  TAG_PALETTE,
  DEFAULT_CUSTOM_TAGS,
  DEFAULT_LAYOUT_ORDER,
  DEFAULT_LAYOUT_SIZES,
  todayDateStr,
  CAMPAIGN_COLORS,
  DEFAULT_DOCK_LINKS,
  getDefaultState,
  loadState,
  saveState,
  validateImportedState
} from './storage.js';

const CLOCK_STYLES = ['sans', 'serif', 'analog'];

// Clean verified scope: Google, YouTube, ChatGPT (Gemini excluded: no ?q= prompt prefill support)
const SEARCH_ENGINES = [
  { id: 'google', label: 'Google', buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}` },
  { id: 'youtube', label: 'YouTube', buildUrl: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
  { id: 'chatgpt', label: 'ChatGPT', buildUrl: (q) => (q ? `https://chatgpt.com/?q=${encodeURIComponent(q)}` : 'https://chatgpt.com/') }
];

const I18N = {
  en: {
    greetings: {
      morning: 'Good morning.',
      afternoon: 'Good afternoon.',
      evening: 'Good evening.',
      night: 'Working late.'
    },
    countdowns: 'Campaign Countdown',
    manage: '+ Manage',
    manageAll: 'Manage all →',
    todayFocus: "Today's Focus",
    all: 'All',
    addTaskPlaceholder: '+ Add a focus task...',
    add: 'Add',
    emptyTasks: 'Clear slate. Add a focus task for today.',
    emptyTagTasks: (tag) => `No tasks tagged ${tag}.`,
    notePlaceholder: 'Add a quick brief, link, or reminder...',
    delete: 'Delete',
    searchPlaceholder: (name) => (name === 'ChatGPT' ? 'Ask ChatGPT...' : `Search ${name}...`),
    scratchpad: 'Scratchpad',
    utmBuilder: 'UTM Builder',
    utilityDrawerTitle: 'Workspace Tools',
    scratchpadPlaceholder: 'Capture hooks, quick briefs, or meeting notes. Saved locally as you type...',
    wordsSaved: (n) => `${n} word${n === 1 ? '' : 's'} · Auto-saved`,
    clear: 'Clear',
    utmUrlLabel: 'Website URL',
    utmPreviewLabel: 'Generated URL',
    utmEmpty: 'Enter a URL and UTM parameters...',
    copyUrl: 'Copy URL',
    savePreset: 'Save Preset',
    savedPresets: 'Saved Presets',
    noPresets: 'No presets saved yet.',
    settingsTitle: 'Settings',
    visualTheme: 'Visual Theme',
    themeEditorial: 'Editorial',
    themeGlass: 'Glass',
    themeStealth: 'Stealth',
    appearance: 'Appearance',
    darkMode: 'Warm Obsidian (Dark Mode)',
    calendars: 'Calendars',
    calGregorian: 'Gregorian (میلادی)',
    calJalali: 'Iranian Jalali (شمسی ایران)',
    calAfghan: 'Afghan Solar Hijri (خورشیدی افغانستان)',
    clockStyle: 'Clock Style',
    enFont: 'English Font',
    faFont: 'Persian Font',
    faFontHint: 'Vazirmatn loads safely online with system fallback. Rokh & Anjoman use your locally installed system fonts (no commercial files bundled).',
    uploadFont: 'Upload .woff2',
    removeCustom: 'Remove custom',
    campaignsSetting: 'Campaign Countdown',
    campCount: (n) => `${n} active countdown${n === 1 ? '' : 's'}`,
    modules: 'Modules',
    wCalendar: 'Clock & Dates',
    wCountdown: 'Campaign Countdown',
    wTasks: "Today's Focus Tasks",
    wSearch: 'Command Search Bar',
    wDock: 'Bottom Tool Dock',
    wUtility: 'Scratchpad & UTM Pill',
    wSheets: 'Linked Google Sheets',
    searchModeLabel: 'Search Launch Mode',
    popupSizeLabel: 'Popup Size & Position',
    modePopup: 'Popup',
    modeTab: 'Tab',
    sizeCompact: 'Compact Side',
    sizeWide: 'Wide',
    sizeCentered: 'Centered',
    searchModeHint: 'Popup mode reuses one floating window docked to the side (right in EN, left in FA) using your logged-in accounts with zero API keys.',
    sheetsTitle: 'Google Sheets',
    sheetsModalTitle: 'Linked Google Sheets (max 3)',
    addSheet: 'Add Sheet',
    editSheet: 'Edit Sheet',
    saveSheet: 'Save Sheet',
    sheetLimitReached: 'Maximum of 3 linked sheets reached.',
    sheetPrivateNote: 'Could not load CSV (private sheet or offline). Set sharing to "Anyone with the link can view" or File → Share → Publish to web (CSV).',
    sheetInvalidUrl: 'Please paste a valid Google Sheets URL or published CSV link.',
    openInSheets: 'Open in Google Sheets ↗',
    sheetEmpty: 'No sheets linked yet. Click ✎ to add up to 3 Google Sheets.',
    searchNoteTitle: 'Search Engines',
    searchNote: 'Verified scope: Google, YouTube, and ChatGPT (?q=). Gemini is intentionally excluded because gemini.google.com does not honor URL prompt prefilling.',
    backup: 'Local Backup',
    backupNote: 'Everything lives strictly inside your browser storage. No accounts, no tracking.',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    reset: 'Reset Defaults',
    campModalTitle: 'Campaign Countdown',
    addCampLabel: 'Add Campaign',
    editCampLabel: 'Edit Campaign',
    campName: 'Title',
    campDate: 'Target Date & Time',
    campPin: 'Pin on home',
    addCampBtn: 'Add Campaign',
    saveCampBtn: 'Update Campaign',
    cancelEdit: 'Cancel edit',
    dockModalTitle: 'Edit Tool Dock',
    dockAddLabel: 'Add Tool',
    dockEditLabel: 'Edit Tool',
    toolName: 'Name',
    toolUrl: 'URL',
    toolIcon: 'Icon',
    addToolBtn: 'Add Tool',
    saveToolBtn: 'Save Changes',
    resetDockBtn: 'Reset defaults',
    editDockTitle: 'Edit tool dock',
    cancel: 'Cancel',
    noCampaigns: 'No campaigns yet. Add one below.',
    pinned: 'Pinned',
    pin: 'Pin',
    edit: 'Edit',
    toasts: {
      copied: 'UTM link copied',
      needUrl: 'Enter a valid URL first',
      needUtm: 'Add at least Source, Medium, or Campaign',
      presetSaved: 'Preset saved',
      presetApplied: (l) => `Applied "${l}"`,
      exported: 'Backup exported',
      imported: 'Backup restored',
      cleared: 'Scratchpad cleared',
      campSaved: 'Campaign saved',
      campDeleted: 'Campaign removed',
      toolAdded: 'Added to dock',
      toolUpdated: 'Tool updated',
      toolRemoved: 'Removed from dock',
      dockReset: 'Tool dock reset to defaults',
      resetDone: 'Defaults restored',
      maxTwoTags: 'Up to 2 tags per task',
      clockChanged: (s) => `Clock: ${s}`,
      fontUploaded: (n) => `Loaded font "${n}"`,
      fontTooBig: 'Keep font file under 1.5MB'
    }
  },
  fa: {
    greetings: {
      morning: 'صبح بخیر.',
      afternoon: 'عصر بخیر.',
      evening: 'شبتون آرام.',
      night: 'کار در شب، آرام و متمرکز.'
    },
    countdowns: 'کمپین کانت‌داون',
    manage: '+ مدیریت',
    manageAll: 'مدیریت همه ←',
    todayFocus: 'تمرکز امروز',
    all: 'همه',
    addTaskPlaceholder: '+ تسک جدید بنویسید...',
    add: 'افزودن',
    emptyTasks: 'لیست امروز خالی و آرام است. یک تسک اضافه کنید.',
    emptyTagTasks: (tag) => `هیچ تسکی با تگ ${tag} نیست.`,
    notePlaceholder: 'بریف کوتاه، لینک یا یادآوری...',
    delete: 'حذف',
    searchPlaceholder: (name) => (name === 'ChatGPT' ? 'پرسش از ChatGPT...' : `جستجو در ${name}...`),
    scratchpad: 'یادداشت',
    utmBuilder: 'UTM Builder',
    utilityDrawerTitle: 'ابزارهای سریع',
    scratchpadPlaceholder: 'هوک‌ها، ایده‌ها یا نوت جلسات... همه‌چیز محلی و خودکار ذخیره می‌شود.',
    wordsSaved: (n) => `${toPersianDigits(n)} کلمه · ذخیره خودکار`,
    clear: 'پاک‌کردن',
    utmUrlLabel: 'آدرس مقصد (Website URL)',
    utmPreviewLabel: 'لینک نهایی',
    utmEmpty: 'آدرس و پارامترهای UTM را وارد کنید...',
    copyUrl: 'کپی لینک',
    savePreset: 'ذخیره Preset',
    savedPresets: 'Presetهای ذخیره‌شده',
    noPresets: 'هنوز Presetی ذخیره نشده است.',
    settingsTitle: 'تنظیمات',
    visualTheme: 'تم بصری',
    themeEditorial: 'ادیتوریال',
    themeGlass: 'شیشه‌ای',
    themeStealth: 'تاریک مینیمال',
    appearance: 'حالت روشنایی',
    darkMode: 'حالت تاریک گرم (Warm Obsidian)',
    calendars: 'تقویم‌ها',
    calGregorian: 'میلادی (Gregorian)',
    calJalali: 'شمسی ایران (Jalali)',
    calAfghan: 'خورشیدی افغانستان (Afghan)',
    clockStyle: 'استایل ساعت',
    enFont: 'فونت انگلیسی',
    faFont: 'فونت فارسی',
    faFontHint: 'وزیرمتن به‌صورت استاندارد با fallback سیستمی لود می‌شود. فونت‌های رخ و انجمن از نسخه نصب‌شده روی سیستم شما استفاده می‌کنند.',
    uploadFont: 'آپلود .woff2',
    removeCustom: 'حذف فونت سفارشی',
    campaignsSetting: 'کمپین کانت‌داون',
    campCount: (n) => `${toPersianDigits(n)} کمپین فعال`,
    modules: 'ماژول‌ها',
    wCalendar: 'ساعت و تقویم‌ها',
    wCountdown: 'کمپین کانت‌داون',
    wTasks: 'تسک‌های تمرکز امروز',
    wSearch: 'نوار جستجوی فرمان',
    wDock: 'داک ابزارهای پایین',
    wUtility: 'دکمه یادداشت و UTM',
    searchNoteTitle: 'موتورهای جستجو',
    searchNote: 'فقط ۳ موتور تاییدشده: Google، YouTube و ChatGPT (?q=). گزینه Gemini به‌دلیل عدم پشتیبانی از پارامتر ?q= حذف شده است.',
    backup: 'پشتیبان محلی',
    backupNote: 'تمام داده‌ها فقط در مرورگر شما ذخیره می‌شوند. بدون حساب کاربری، بدون ردیابی.',
    exportJson: 'خروجی JSON',
    importJson: 'ورودی JSON',
    reset: 'بازنشانی پیش‌فرض',
    campModalTitle: 'کمپین کانت‌داون',
    addCampLabel: 'افزودن کمپین',
    editCampLabel: 'ویرایش کمپین',
    campName: 'عنوان کمپین',
    campDate: 'تاریخ و ساعت هدف',
    campPin: 'پین در صفحه اصلی',
    addCampBtn: 'افزودن کمپین',
    saveCampBtn: 'ذخیره تغییرات',
    cancelEdit: 'انصراف از ویرایش',
    dockModalTitle: 'ویرایش داک ابزارها',
    dockAddLabel: 'افزودن ابزار',
    dockEditLabel: 'ویرایش ابزار',
    toolName: 'نام ابزار',
    toolUrl: 'آدرس (URL)',
    toolIcon: 'آیکون',
    addToolBtn: 'افزودن ابزار',
    saveToolBtn: 'ذخیره تغییرات',
    resetDockBtn: 'بازنشانی پیش‌فرض',
    editDockTitle: 'ویرایش داک ابزارها',
    cancel: 'انصراف',
    noCampaigns: 'هنوز کمپینی اضافه نشده است.',
    pinned: 'پین‌شده',
    pin: 'پین',
    edit: 'ویرایش',
    toasts: {
      copied: 'لینک UTM کپی شد',
      needUrl: 'ابتدا آدرس معتبری وارد کنید',
      needUtm: 'حداقل Source، Medium یا Campaign را وارد کنید',
      presetSaved: 'Preset ذخیره شد',
      presetApplied: (l) => `Preset «${l}» اعمال شد`,
      exported: 'فایل پشتیبان ذخیره شد',
      imported: 'پشتیبان بازیابی شد',
      cleared: 'یادداشت پاک شد',
      campSaved: 'کمپین ذخیره شد',
      campDeleted: 'کمپین حذف شد',
      toolAdded: 'به داک اضافه شد',
      toolUpdated: 'ابزار به‌روزرسانی شد',
      toolRemoved: 'از داک حذف شد',
      dockReset: 'داک به حالت پیش‌فرض بازگشت',
      resetDone: 'تنظیمات به حالت پیش‌فرض بازگشت',
      maxTwoTags: 'حداکثر ۲ تگ برای هر تسک مجاز است',
      clockChanged: (s) => `استایل ساعت: ${s}`,
      fontUploaded: (n) => `فونت «${n}» اعمال شد`,
      fontTooBig: 'حجم فایل فونت باید کمتر از ۱.۵ مگابایت باشد'
    }
  }
};

const MONOCHROME_ICONS = {
  analytics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
  ads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.2"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
};

let state = getDefaultState();
let activeFilter = 'ALL';
let expandedTaskId = null;
let editingCampaignId = null;
let editingDockId = null;
let selectedCampColor = CAMPAIGN_COLORS[0].hex;
let toastTimer = null;

const el = (id) => document.getElementById(id);
const t = () => I18N[state.lang === 'fa' ? 'fa' : 'en'];

function persist() { saveState(state); }

function showToast(msg) {
  const node = el('toast');
  node.textContent = msg;
  node.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2200);
}

/* ---------- Custom Local Font Loader ---------- */
function applyCustomFontFace() {
  const existing = document.getElementById('pikCustomFontStyle');
  if (existing) existing.remove();
  if (state.customFont && state.customFont.dataUrl) {
    const style = document.createElement('style');
    style.id = 'pikCustomFontStyle';
    style.textContent = `@font-face { font-family: "pikCustomFont"; src: url("${state.customFont.dataUrl}"); font-display: swap; }`;
    document.head.appendChild(style);
  }
  el('clearCustomFontBtn').classList.toggle('hidden', !state.customFont);
}

function applyEnFont() {
  const font = ['inter', 'nunito', 'fredoka'].includes(state.enFont) ? state.enFont : 'fredoka';
  document.documentElement.setAttribute('data-en-font', font);
  document.querySelectorAll('.en-font-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.enFont === font);
  });
  const preview = el('enFontPreview');
  if (preview) {
    preview.style.fontFamily =
      font === 'nunito'
        ? 'var(--font-en-nunito)'
        : font === 'fredoka'
        ? 'var(--font-en-fredoka)'
        : 'var(--font-en-inter)';
  }
}

function applyFaFont() {
  const font = state.faFont || 'vazirmatn';
  document.documentElement.setAttribute('data-fa-font', font);
  document.querySelectorAll('.en-font-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.enFont;
      if (!['inter', 'nunito', 'fredoka'].includes(next)) return;
      state.enFont = next;
      persist();
      applyEnFont();
    });
  });

  document.querySelectorAll('.fa-font-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.font === font);
  });
  const preview = el('faFontPreview');
  preview.style.fontFamily =
    font === 'rokh'
      ? 'var(--font-fa-rokh)'
      : font === 'anjoman'
      ? 'var(--font-fa-anjoman)'
      : font === 'custom'
      ? 'var(--font-fa-custom)'
      : 'var(--font-fa-vazirmatn)';
}

/* ---------- Clock & 3 Independent Calendars ---------- */
function applyClockStyle() {
  const style = CLOCK_STYLES.includes(state.clockStyle) ? state.clockStyle : 'sans';
  el('clockSansView').classList.toggle('hidden', style !== 'sans');
  el('clockSerifView').classList.toggle('hidden', style !== 'serif');
  el('clockAnalogView').classList.toggle('hidden', style !== 'analog');
  document.querySelectorAll('.clock-style-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.style === style);
  });
}

function renderDates(now = new Date()) {
  const info = formatAllDates(now, state.lang);
  const row = el('dualDateRow');
  row.innerHTML = '';

  const c = state.calendars || { gregorian: true, jalali: true, afghan: true };
  const ordered = state.lang === 'fa'
    ? [
        c.jalali && { id: 'jalali', text: info.jalali },
        c.afghan && { id: 'afghan', text: info.afghan },
        c.gregorian && { id: 'gregorian', text: info.gregorian }
      ].filter(Boolean)
    : [
        c.gregorian && { id: 'gregorian', text: info.gregorian },
        c.jalali && { id: 'jalali', text: info.jalali },
        c.afghan && { id: 'afghan', text: info.afghan }
      ].filter(Boolean);

  row.classList.toggle('hidden', ordered.length === 0);

  ordered.forEach((item, idx) => {
    if (idx > 0) {
      const sep = document.createElement('span');
      sep.className = 'date-sep';
      sep.textContent = '·';
      row.appendChild(sep);
    }
    const span = document.createElement('span');
    span.dataset.calDisplay = item.id;
    span.className = idx === 0 ? '' : 'date-secondary';
    span.textContent = item.text;
    row.appendChild(span);
  });

  document.querySelectorAll('.cal-toggle').forEach((node) => {
    node.checked = Boolean(c[node.dataset.cal]);
  });

  return info;
}

function renderClock() {
  const now = new Date();
  const info = renderDates(now);
  el('clockSansDigits').textContent = info.time;
  el('clockSerifDigits').textContent = info.time;
  el('greetingText').textContent = t().greetings[info.greetingKey];

  const sec = now.getSeconds();
  const min = now.getMinutes() + sec / 60;
  const hr = (now.getHours() % 12) + min / 60;
  el('handHour').setAttribute('transform', `rotate(${hr * 30} 50 50)`);
  el('handMin').setAttribute('transform', `rotate(${min * 6} 50 50)`);
  el('handSec').setAttribute('transform', `rotate(${sec * 6} 50 50)`);
}

/* ---------- Campaign Countdown ---------- */
function getVisibleCampaigns() {
  return [...state.campaigns]
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(a.datetime).getTime() - new Date(b.datetime).getTime();
    })
    .slice(0, 3);
}

function renderCampaigns() {
  const container = el('campaignsList');
  container.innerHTML = '';
  el('lblCampCount').textContent = t().campCount(state.campaigns.length);

  const visible = getVisibleCampaigns();
  if (visible.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-quiet';
    empty.style.padding = '4px 0';
    empty.textContent = t().noCampaigns;
    container.appendChild(empty);
    return;
  }

  const now = new Date();
  visible.forEach((c) => {
    const row = document.createElement('div');
    row.className = 'campaign-row';
    const titleWrap = document.createElement('span');
    titleWrap.className = 'campaign-row-title';
    const dot = document.createElement('span');
    dot.className = 'campaign-dot';
    dot.style.background = c.color || '#D97736';
    const name = document.createElement('span');
    name.textContent = c.name;
    titleWrap.append(dot, name);

    const timer = document.createElement('span');
    timer.className = 'campaign-timer';
    timer.dataset.datetime = c.datetime;
    timer.textContent = formatCountdownString(getCountdownParts(c.datetime, now), state.lang);

    row.append(titleWrap, timer);
    container.appendChild(row);
  });
}

function tickCountdowns() {
  const now = new Date();
  document.querySelectorAll('.campaign-timer[data-datetime]').forEach((node) => {
    node.textContent = formatCountdownString(getCountdownParts(node.dataset.datetime, now), state.lang);
  });
}

function renderSwatches() {
  const box = el('campSwatches');
  box.innerHTML = '';
  CAMPAIGN_COLORS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `swatch${selectedCampColor === c.hex ? ' active' : ''}`;
    b.style.background = c.hex;
    b.addEventListener('click', () => {
      selectedCampColor = c.hex;
      renderSwatches();
    });
    box.appendChild(b);
  });
}

function resetCampaignForm() {
  editingCampaignId = null;
  el('campNameInput').value = '';
  const d = new Date();
  d.setDate(d.getDate() + 10);
  el('campDateTimeInput').value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T09:00`;
  el('campPinnedInput').checked = true;
  selectedCampColor = CAMPAIGN_COLORS[0].hex;
  el('lblAddCampaign').textContent = t().addCampLabel;
  el('campSaveBtn').textContent = t().addCampBtn;
  el('campFormCancelEdit').classList.add('hidden');
  renderSwatches();
}

function renderCampaignManagerList() {
  const list = el('campaignManagerList');
  list.innerHTML = '';
  if (state.campaigns.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-quiet';
    empty.textContent = t().noCampaigns;
    list.appendChild(empty);
    return;
  }

  state.campaigns.forEach((c) => {
    const row = document.createElement('div');
    row.className = 'camp-manage-row';

    const info = document.createElement('div');
    info.style.cssText = 'display:flex; align-items:center; gap:8px; min-width:0; flex:1;';
    const dot = document.createElement('span');
    dot.className = 'campaign-dot';
    dot.style.background = c.color || '#D97736';
    const meta = document.createElement('div');
    meta.style.cssText = 'display:flex; flex-direction:column; min-width:0;';
    const nm = document.createElement('span');
    nm.className = 'preset-name';
    nm.textContent = c.name;
    const dt = document.createElement('span');
    dt.className = 'preset-meta';
    dt.textContent = c.datetime.replace('T', ' ');
    meta.append(nm, dt);
    info.append(dot, meta);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex; align-items:center; gap:4px;';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'btn btn-ghost';
    pinBtn.style.cssText = `padding:3px 7px; font-size:11px; color:${c.pinned ? 'var(--accent)' : 'var(--ink-muted)'};`;
    pinBtn.textContent = c.pinned ? t().pinned : t().pin;
    pinBtn.addEventListener('click', () => {
      c.pinned = !c.pinned;
      persist();
      renderCampaignManagerList();
      renderCampaigns();
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost';
    editBtn.style.cssText = 'padding:3px 7px; font-size:11px;';
    editBtn.textContent = t().edit;
    editBtn.addEventListener('click', () => {
      editingCampaignId = c.id;
      el('campNameInput').value = c.name;
      el('campDateTimeInput').value = c.datetime;
      el('campPinnedInput').checked = c.pinned;
      selectedCampColor = c.color || '#D97736';
      el('lblAddCampaign').textContent = t().editCampLabel;
      el('campSaveBtn').textContent = t().saveCampBtn;
      el('campFormCancelEdit').classList.remove('hidden');
      renderSwatches();
      el('campNameInput').focus();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn';
    delBtn.style.cssText = 'width:26px; height:26px;';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', () => {
      state.campaigns = state.campaigns.filter((x) => x.id !== c.id);
      persist();
      renderCampaignManagerList();
      renderCampaigns();
      showToast(t().toasts.campDeleted);
    });

    actions.append(pinBtn, editBtn, delBtn);
    row.append(info, actions);
    list.appendChild(row);
  });
}

/* ---------- Language, Theme, Widgets ---------- */
function applyLanguage() {
  const lang = state.lang === 'fa' ? 'fa' : 'en';
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  el('langEnBtn').classList.toggle('active', lang === 'en');
  el('langFaBtn').classList.toggle('active', lang === 'fa');

  const d = t();
  el('campaignsEyebrow').textContent = d.countdowns;
  el('manageCampaignsBtn').textContent = d.manage;
  el('tasksEyebrow').textContent = d.todayFocus;
  el('taskInput').placeholder = d.addTaskPlaceholder;
  el('taskAddBtn').textContent = d.add;
  el('scratchpadTriggerLabel').textContent = d.scratchpad;
  el('utmTriggerLabel').textContent = d.utmBuilder;
  el('utilityDrawerTitle').textContent = d.utilityDrawerTitle;
  el('tabScratchpad').textContent = d.scratchpad;
  el('tabUtm').textContent = d.utmBuilder;
  el('scratchpadArea').placeholder = d.scratchpadPlaceholder;
  el('clearScratchpadBtn').textContent = d.clear;
  el('lblUtmUrl').textContent = d.utmUrlLabel;
  el('lblUtmPreview').textContent = d.utmPreviewLabel;
  el('copyUtmBtn').textContent = d.copyUrl;
  el('savePresetBtn').textContent = d.savePreset;
  el('lblPresets').textContent = d.savedPresets;
  el('settingsTitle').textContent = d.settingsTitle;
  el('lblAppearance').textContent = d.appearance;
  el('lblDarkMode').textContent = d.darkMode;
  el('lblCalendars').textContent = d.calendars;
  el('lblCalGregorian').textContent = d.calGregorian;
  el('lblCalJalali').textContent = d.calJalali;
  el('lblCalAfghan').textContent = d.calAfghan;
  if (el('lblVisualTheme')) el('lblVisualTheme').textContent = d.visualTheme;
  if (el('lblThemeEditorial')) el('lblThemeEditorial').textContent = d.themeEditorial;
  if (el('lblThemeGlass')) el('lblThemeGlass').textContent = d.themeGlass;
  if (el('lblThemeStealth')) el('lblThemeStealth').textContent = d.themeStealth;
  el('lblClockStyle').textContent = d.clockStyle;
  if (el('lblEnFont')) el('lblEnFont').textContent = d.enFont;
  el('lblFaFont').textContent = d.faFont;
  el('faFontHint').textContent = d.faFontHint;
  el('uploadFontBtn').textContent = d.uploadFont;
  el('clearCustomFontBtn').textContent = d.removeCustom;
  el('lblCampaignsSetting').textContent = d.campaignsSetting;
  el('settingsManageCampBtn').textContent = d.manageAll;
  el('lblWidgets').textContent = d.modules;
  el('lblWCalendar').textContent = d.wCalendar;
  el('lblWCountdown').textContent = d.wCountdown;
  el('lblWTasks').textContent = d.wTasks;
  el('lblWSearch').textContent = d.wSearch;
  el('lblWDock').textContent = d.wDock;
  el('lblWUtility').textContent = d.wUtility;
  if (el('lblWSheets')) el('lblWSheets').textContent = d.wSheets;
  if (el('replayWelcomeBtn')) el('replayWelcomeBtn').textContent = state.lang === 'fa' ? 'پخش دوباره خوش‌آمدگویی' : 'Replay welcome';
  if (typeof renderRoleUI === 'function') renderRoleUI();
  if (typeof renderUpdateLabels === 'function') renderUpdateLabels();
  if (typeof renderGcalLabels === 'function') renderGcalLabels();
  if (typeof initGcal === 'function') initGcal();
  if (typeof applySearchModeUI === 'function') applySearchModeUI();
  if (el('lblSheetsTitle')) el('lblSheetsTitle').textContent = d.sheetsTitle;
  if (el('sheetsModalTitle')) el('sheetsModalTitle').textContent = d.sheetsModalTitle;
  if (el('lblSheetFormTitle')) el('lblSheetFormTitle').textContent = editingSheetId ? d.editSheet : d.addSheet;
  if (el('saveSheetBtn')) el('saveSheetBtn').textContent = d.saveSheet;
  el('lblSearchNoteTitle').textContent = d.searchNoteTitle;
  el('lblSearchNote').textContent = d.searchNote;
  el('lblBackup').textContent = d.backup;
  el('lblBackupNote').textContent = d.backupNote;
  el('exportJsonBtn').textContent = d.exportJson;
  el('importJsonBtn').textContent = d.importJson;
  el('resetBtn').textContent = d.reset;
  el('campaignModalTitle').textContent = d.campModalTitle;
  el('lblCampName').textContent = d.campName;
  el('lblCampDate').textContent = d.campDate;
  el('lblCampPin').textContent = d.campPin;
  el('campFormCancelEdit').textContent = d.cancelEdit;
  el('dockModalTitle').textContent = d.dockModalTitle;
  el('lblDockName').textContent = d.toolName;
  el('lblDockUrl').textContent = d.toolUrl;
  el('lblDockIcon').textContent = d.toolIcon;
  el('resetDockBtn').textContent = d.resetDockBtn;
  el('cancelDockEditBtn').textContent = d.cancelEdit;
}

function applyTheme() {
  const dark = state.theme === 'dark';
  const style = ['editorial', 'glass', 'stealth'].includes(state.visualTheme) ? state.visualTheme : 'stealth';
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-style', style);
  el('iconMoon').classList.toggle('hidden', dark);
  el('iconSun').classList.toggle('hidden', !dark);
  el('settingDarkToggle').checked = dark;
  document.querySelectorAll('.theme-swatch-card').forEach((btn) => {
    const active = btn.dataset.themeStyle === style;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function applyWidgets() {
  const w = state.widgets;
  el('calendarWidget').classList.toggle('hidden', !w.calendar);
  el('campaignsWidget').classList.toggle('hidden', !w.countdown);
  el('tasksWidget').classList.toggle('hidden', !w.tasks);
  el('searchWidget').classList.toggle('hidden', !w.search);
  el('headlineFeedWidget')?.classList.toggle('hidden', w.headlineFeed !== true);
  if (w.headlineFeed === true && typeof renderHeadlineFeed === 'function') renderHeadlineFeed(false);
  el('utilityWrap').classList.toggle('hidden', !w.utility);
  el('dockWidget').classList.toggle('hidden', !w.dock);
  if (el('sheetsWidget')) el('sheetsWidget').classList.toggle('hidden', w.sheets === false);
  if (el('workspaceDockWidget')) el('workspaceDockWidget').classList.toggle('hidden', w.workspaceDock === false);
  if (el('gcalStripWidget')) el('gcalStripWidget').classList.toggle('hidden', w.gcalStrip === false);

  const showFocusCol = w.calendar || w.countdown || w.tasks;
  const showCmdCol = w.search || w.utility;
  el('focusColumn').classList.toggle('hidden', !showFocusCol);
  el('commandColumn').classList.toggle('hidden', !showCmdCol);
  el('editorialStage').classList.toggle('single-col', showFocusCol !== showCmdCol);

  document.querySelectorAll('.widget-toggle').forEach((node) => {
    node.checked = Boolean(w[node.dataset.widget]);
  });
}

/* ---------- Verified 3-Engine Search ---------- */
function renderEngines() {
  const row = el('engineRow');
  row.innerHTML = '';
  const current = SEARCH_ENGINES.find((e) => e.id === state.searchEngine) || SEARCH_ENGINES[0];
  el('searchInput').placeholder = t().searchPlaceholder(current.label);

  SEARCH_ENGINES.forEach((engine) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = `engine-pill${engine.id === current.id ? ' active' : ''}`;
    btn.textContent = engine.label;
    btn.setAttribute('aria-selected', engine.id === current.id ? 'true' : 'false');
    btn.addEventListener('click', () => {
      state.searchEngine = engine.id;
      persist();
      renderEngines();
      el('searchInput').focus();
    });
    row.appendChild(btn);
  });
}

/* ---------- Expandable Tasks v3.4 (Custom Colored Tags + Due Dates + Hints) ---------- */
function hexToRgba(hex, alpha) {
  const clean = (hex || '#78716C').replace('#', '');
  if (clean.length !== 6) return `rgba(120, 113, 108, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyTagPillColor(node, hex) {
  const color = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex : '#78716C';
  node.style.setProperty('--tag-color', color);
  node.style.setProperty('--tag-bg', hexToRgba(color, 0.14));
  node.style.setProperty('--tag-border', hexToRgba(color, 0.36));
}

function getCustomTags() {
  if (!Array.isArray(state.customTags)) {
    state.customTags = DEFAULT_CUSTOM_TAGS.map((item) => ({ ...item }));
  }
  return state.customTags;
}

function getTagColor(tagName) {
  const found = getCustomTags().find((item) => item.name === tagName);
  return found ? found.color : '#78716C';
}

function getDueMeta(dueDateStr) {
  if (!dueDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dueDateStr)) return null;
  const todayStr = todayDateStr();
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [dy, dm, dd] = dueDateStr.split('-').map(Number);
  const diffDays = Math.round((new Date(dy, dm - 1, dd) - new Date(ty, tm - 1, td)) / 86400000);
  const isFa = state.lang === 'fa';
  if (diffDays < 0) return { state: 'overdue', label: isFa ? 'عقب‌افتاده' : 'Overdue', diffDays };
  if (diffDays === 0) return { state: 'today', label: isFa ? 'امروز' : 'Today', diffDays };
  if (diffDays === 1) return { state: 'tomorrow', label: isFa ? 'فردا' : 'Tomorrow', diffDays };
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return { state: 'future', label: `${months[dm - 1]} ${dd}`, diffDays };
}

function syncTaskTagSelect() {
  const sel = el('taskTagSelect');
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = '';
  const tags = getCustomTags();
  if (tags.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = state.lang === 'fa' ? 'بدون تگ' : 'No tag';
    sel.appendChild(opt);
  } else {
    tags.forEach((tag) => {
      const opt = document.createElement('option');
      opt.value = tag.name;
      opt.textContent = tag.name;
      sel.appendChild(opt);
    });
  }
  if (cur && getCustomTags().some((x) => x.name === cur)) {
    sel.value = cur;
  }
}

function renderDeadlineSummary() {
  const chip = el('tasksDeadlineSummary');
  if (!chip) return;
  let overdue = 0;
  let today = 0;
  state.tasks.forEach((task) => {
    if (task.done || !task.dueDate) return;
    const meta = getDueMeta(task.dueDate);
    if (!meta) return;
    if (meta.state === 'overdue') overdue++;
    else if (meta.state === 'today') today++;
  });
  if (overdue === 0 && today === 0) {
    chip.classList.add('hidden');
    chip.classList.remove('has-overdue');
    chip.textContent = '';
    return;
  }
  const isFa = state.lang === 'fa';
  const parts = [];
  if (overdue > 0) parts.push(isFa ? `${overdue} عقب‌افتاده` : `${overdue} overdue`);
  if (today > 0) parts.push(isFa ? `${today} امروز` : `${today} today`);
  chip.textContent = parts.join(' · ');
  chip.classList.toggle('has-overdue', overdue > 0);
  chip.classList.remove('hidden');
}

function renderTaskFilters() {
  const container = el('taskFilters');
  container.innerHTML = '';
  const tags = getCustomTags();
  const items = [{ key: 'ALL', label: t().all }, ...tags.slice(0, 6).map((tag) => ({ key: tag.name, label: tag.name }))];
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-link${activeFilter === item.key ? ' active' : ''}${item.key !== 'ALL' ? ' has-dot' : ''}`;
    if (item.key !== 'ALL') {
      const d = document.createElement('span');
      d.className = 'filter-dot';
      d.style.background = getTagColor(item.key);
      btn.appendChild(d);
    }
    const lbl = document.createElement('span');
    lbl.textContent = item.label;
    btn.appendChild(lbl);
    btn.addEventListener('click', () => {
      activeFilter = item.key;
      renderTasks();
    });
    container.appendChild(btn);
  });
}

function renderTasks() {
  syncTaskTagSelect();
  renderTaskFilters();
  renderDeadlineSummary();
  const list = el('taskList');
  list.innerHTML = '';

  const filtered = activeFilter === 'ALL' ? state.tasks : state.tasks.filter((item) => (item.tags || []).includes(activeFilter));
  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-quiet';
    empty.textContent = activeFilter === 'ALL' ? t().emptyTasks : t().emptyTagTasks(activeFilter);
    list.appendChild(empty);
    return;
  }

  filtered.forEach((task) => {
    const isExpanded = expandedTaskId === task.id;
    const li = document.createElement('li');
    li.className = `task-wrapper${task.done ? ' done' : ''}${isExpanded ? ' expanded' : ''}`;

    const row = document.createElement('div');
    row.className = 'task-item';

    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'task-circle';
    check.setAttribute('aria-label', task.done ? 'Mark incomplete' : 'Complete task');
    if (task.done) {
      check.innerHTML = '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
    }
    check.addEventListener('click', () => {
      task.done = !task.done;
      state.tasksEdited = true;
      persist();
      renderTasks();
    });

    const titleBtn = document.createElement('button');
    titleBtn.type = 'button';
    titleBtn.className = 'task-title-btn';
    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;
    titleBtn.appendChild(text);
    if (task.note && task.note.trim()) {
      const cue = document.createElement('span');
      cue.className = 'task-note-cue';
      titleBtn.appendChild(cue);
    }
    titleBtn.addEventListener('click', () => {
      expandedTaskId = isExpanded ? null : task.id;
      renderTasks();
    });

    const tagsGroup = document.createElement('div');
    tagsGroup.className = 'task-tags-group';

    if (task.dueDate && !task.done) {
      const dueMeta = getDueMeta(task.dueDate);
      if (dueMeta) {
        const duePill = document.createElement('span');
        duePill.className = `task-due-pill is-${dueMeta.state}`;
        duePill.textContent = dueMeta.label;
        duePill.title = task.dueDate;
        tagsGroup.appendChild(duePill);
      }
    }

    (task.tags || []).slice(0, 2).forEach((tag) => {
      const tColor = getTagColor(tag);
      const pill = document.createElement('span');
      pill.className = 'tag-micro';
      applyTagPillColor(pill, tColor);
      const dot = document.createElement('span');
      dot.className = 'tag-dot';
      dot.style.background = tColor;
      const lbl = document.createElement('span');
      lbl.textContent = tag;
      pill.append(dot, lbl);
      tagsGroup.appendChild(pill);
    });

    const chev = document.createElement('button');
    chev.type = 'button';
    chev.className = 'task-chevron';
    chev.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
    chev.addEventListener('click', () => {
      expandedTaskId = isExpanded ? null : task.id;
      renderTasks();
    });

    row.append(check, titleBtn, tagsGroup, chev);
    li.appendChild(row);

    if (isExpanded) {
      const detail = document.createElement('div');
      detail.className = 'task-detail';

      const dueRow = document.createElement('div');
      dueRow.className = 'task-detail-due-row';
      const dueLbl = document.createElement('span');
      dueLbl.textContent = state.lang === 'fa' ? 'سررسید:' : 'Due:';
      const dueInput = document.createElement('input');
      dueInput.type = 'date';
      dueInput.className = 'task-due-input';
      dueInput.value = task.dueDate || '';
      dueInput.addEventListener('change', (e) => {
        task.dueDate = e.target.value || '';
        state.tasksEdited = true;
        persist();
        renderTasks();
      });
      const clearDueBtn = document.createElement('button');
      clearDueBtn.type = 'button';
      clearDueBtn.className = 'quiet-link';
      clearDueBtn.textContent = state.lang === 'fa' ? 'پاک کردن' : 'Clear';
      clearDueBtn.style.display = task.dueDate ? '' : 'none';
      clearDueBtn.addEventListener('click', () => {
        task.dueDate = '';
        state.tasksEdited = true;
        persist();
        renderTasks();
      });
      dueRow.append(dueLbl, dueInput, clearDueBtn);

      const noteArea = document.createElement('textarea');
      noteArea.className = 'task-note-input';
      noteArea.placeholder = t().notePlaceholder;
      noteArea.value = task.note || '';
      noteArea.addEventListener('input', (e) => {
        task.note = e.target.value;
        state.tasksEdited = true;
        persist();
      });

      const footer = document.createElement('div');
      footer.className = 'task-detail-footer';

      const picker = document.createElement('div');
      picker.className = 'tag-picker';
      getCustomTags().forEach((tagObj) => {
        const tag = tagObj.name;
        const selected = (task.tags || []).includes(tag);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `tag-chip${selected ? ' selected' : ''}`;
        applyTagPillColor(chip, tagObj.color);
        const dot = document.createElement('span');
        dot.className = 'tag-dot';
        dot.style.background = tagObj.color;
        const lbl = document.createElement('span');
        lbl.textContent = tag;
        chip.append(dot, lbl);
        chip.addEventListener('click', () => {
          const cur = task.tags || [];
          if (cur.includes(tag)) {
            task.tags = cur.filter((x) => x !== tag);
          } else {
            if (cur.length >= 2) {
              showToast(t().toasts.maxTwoTags);
              return;
            }
            task.tags = [...cur, tag];
          }
          state.tasksEdited = true;
          persist();
          renderTasks();
        });
        picker.appendChild(chip);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-del-inline';
      delBtn.textContent = t().delete;
      delBtn.addEventListener('click', () => {
        state.tasks = state.tasks.filter((x) => x.id !== task.id);
        state.tasksEdited = true;
        expandedTaskId = null;
        persist();
        renderTasks();
      });

      footer.append(picker, delBtn);
      detail.append(dueRow, noteArea, footer);
      li.appendChild(detail);
    }

    list.appendChild(li);
  });
}

/* ---------- Full Editable Bottom Tool Dock ---------- */
function resetDockForm() {
  editingDockId = null;
  el('dockTitleInput').value = '';
  el('dockUrlInput').value = '';
  el('dockIconSelect').value = 'link';
  el('lblDockFormTitle').textContent = t().dockAddLabel;
  el('saveDockBtn').textContent = t().addToolBtn;
  el('cancelDockEditBtn').classList.add('hidden');
}

function renderDockManagerList() {
  const list = el('dockManagerList');
  list.innerHTML = '';

  state.dockLinks.forEach((link) => {
    const row = document.createElement('div');
    row.className = 'camp-manage-row';

    const info = document.createElement('div');
    info.style.cssText = 'display:flex; align-items:center; gap:9px; min-width:0; flex:1;';
    const iconWrap = document.createElement('span');
    iconWrap.style.cssText = 'width:15px; height:15px; display:grid; place-items:center; color:var(--ink-secondary); flex-shrink:0;';
    iconWrap.innerHTML = MONOCHROME_ICONS[link.icon] || MONOCHROME_ICONS.link;

    const meta = document.createElement('div');
    meta.style.cssText = 'display:flex; flex-direction:column; min-width:0;';
    const nm = document.createElement('span');
    nm.className = 'preset-name';
    nm.textContent = link.title;
    const urlText = document.createElement('span');
    urlText.className = 'preset-meta';
    urlText.textContent = link.url;
    meta.append(nm, urlText);
    info.append(iconWrap, meta);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex; align-items:center; gap:4px;';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost';
    editBtn.style.cssText = 'padding:3px 7px; font-size:11px;';
    editBtn.textContent = t().edit;
    editBtn.addEventListener('click', () => {
      editingDockId = link.id;
      el('dockTitleInput').value = link.title;
      el('dockUrlInput').value = link.url;
      el('dockIconSelect').value = link.icon || 'link';
      el('lblDockFormTitle').textContent = t().dockEditLabel;
      el('saveDockBtn').textContent = t().saveToolBtn;
      el('cancelDockEditBtn').classList.remove('hidden');
      el('dockTitleInput').focus();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn';
    delBtn.style.cssText = 'width:26px; height:26px;';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', () => {
      state.dockLinks = state.dockLinks.filter((x) => x.id !== link.id);
      persist();
      renderDockManagerList();
      renderDock();
  if (typeof renderDailyFocus === 'function') renderDailyFocus();
  if (typeof applySearchModeUI === 'function') applySearchModeUI();
  if (typeof renderSheetsBar === 'function') { renderSheetsBar(); if (state.sheetsExpanded) loadActiveSheet(false); }
      showToast(t().toasts.toolRemoved);
    });

    actions.append(editBtn, delBtn);
    row.append(info, actions);
    list.appendChild(row);
  });
}

function openDockModal() {
  resetDockForm();
  renderDockManagerList();
  el('dockModal').classList.remove('hidden');
}

function renderDock() {
  const dock = el('toolDock');
  dock.innerHTML = '';

  state.dockLinks.forEach((link, idx) => {
    if (idx > 0) {
      const sep = document.createElement('span');
      sep.className = 'dock-sep';
      dock.appendChild(sep);
    }

    const a = document.createElement('a');
    a.className = 'dock-item';
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.title = link.url;
    a.innerHTML = MONOCHROME_ICONS[link.icon] || MONOCHROME_ICONS.link;

    const lbl = document.createElement('span');
    lbl.textContent = link.title;
    a.appendChild(lbl);

    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'dock-remove';
    rm.setAttribute('aria-label', `Remove ${link.title}`);
    rm.textContent = '×';
    rm.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.dockLinks = state.dockLinks.filter((x) => x.id !== link.id);
      persist();
      renderDock();
      showToast(t().toasts.toolRemoved);
    });
    a.appendChild(rm);

    dock.appendChild(a);
  });

  // Subtle Edit Dock button (pencil) + Quick Add (+)
  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.id = 'editDockBtn';
  editBtn.className = 'dock-add-btn';
  editBtn.style.borderStyle = 'solid';
  editBtn.style.borderColor = 'var(--hairline)';
  editBtn.setAttribute('aria-label', t().editDockTitle);
  editBtn.title = t().editDockTitle;
  editBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
  editBtn.addEventListener('click', openDockModal);
  dock.appendChild(editBtn);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'dock-add-btn';
  addBtn.setAttribute('aria-label', t().addToolBtn);
  addBtn.title = t().addToolBtn;
  addBtn.textContent = '+';
  addBtn.addEventListener('click', () => {
    openDockModal();
    el('dockTitleInput').focus();
  });
  dock.appendChild(addBtn);
}

/* ---------- Drawers, Scratchpad, UTM ---------- */
function closeDrawers() {
  el('utilityDrawer').classList.remove('open');
  el('utilityDrawer').setAttribute('aria-hidden', 'true');
  el('settingsDrawer').classList.remove('open');
  el('settingsDrawer').setAttribute('aria-hidden', 'true');
  el('drawerBackdrop').classList.remove('open');
}

function openDrawer(id) {
  closeDrawers();
  el(id).classList.add('open');
  el(id).setAttribute('aria-hidden', 'false');
  el('drawerBackdrop').classList.add('open');
}

function switchUtilityTab(tab) {
  const active = tab === 'utm' || tab === 'links' ? tab : 'scratchpad';
  el('tabScratchpad')?.classList.toggle('active', active === 'scratchpad');
  el('tabUtm')?.classList.toggle('active', active === 'utm');
  el('tabLinks')?.classList.toggle('active', active === 'links');
  el('panelScratchpad')?.classList.toggle('hidden', active !== 'scratchpad');
  el('panelUtm')?.classList.toggle('hidden', active !== 'utm');
  el('panelLinks')?.classList.toggle('hidden', active !== 'links');
  if (active === 'links') renderPinnedLinks();
}

function updateScratchpadStats() {
  const raw = (el('scratchpadArea').value || '').trim();
  const count = raw ? raw.split(/\s+/).length : 0;
  el('scratchpadStats').textContent = t().wordsSaved(count);
}

function buildUtmUrl() {
  const raw = el('utmUrl').value.trim();
  if (!raw) return '';
  let url;
  try {
    url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
  } catch {
    return '';
  }
  const fields = {
    utm_source: el('utmSource').value.trim(),
    utm_medium: el('utmMedium').value.trim(),
    utm_campaign: el('utmCampaign').value.trim(),
    utm_content: el('utmContent').value.trim(),
    utm_term: el('utmTerm').value.trim()
  };
  Object.entries(fields).forEach(([k, v]) => { if (v) url.searchParams.set(k, v); });
  return url.toString();
}

function renderUtmOutput() {
  el('utmOutput').textContent = buildUtmUrl() || t().utmEmpty;
}

function renderPresets() {
  const list = el('presetList');
  list.innerHTML = '';
  if (state.utmPresets.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-quiet';
    empty.textContent = t().noPresets;
    list.appendChild(empty);
    return;
  }

  state.utmPresets.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'preset-row';
    const apply = document.createElement('button');
    apply.type = 'button';
    apply.className = 'preset-apply';
    const name = document.createElement('span');
    name.className = 'preset-name';
    name.textContent = p.label;
    const meta = document.createElement('span');
    meta.className = 'preset-meta';
    meta.textContent = [p.source, p.medium, p.campaign].filter(Boolean).join(' / ');
    apply.append(name, meta);
    apply.addEventListener('click', () => {
      el('utmSource').value = p.source || '';
      el('utmMedium').value = p.medium || '';
      el('utmCampaign').value = p.campaign || '';
      el('utmContent').value = p.content || '';
      el('utmTerm').value = p.term || '';
      renderUtmOutput();
      showToast(t().toasts.presetApplied(p.label));
    });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'icon-btn';
    del.style.cssText = 'width:24px; height:24px;';
    del.textContent = '×';
    del.addEventListener('click', () => {
      state.utmPresets = state.utmPresets.filter((x) => x.id !== p.id);
      persist();
      renderPresets();
    });
    row.append(apply, del);
    list.appendChild(row);
  });
}

/* ---------- Events ---------- */
function bindEvents() {
  el('langEnBtn').addEventListener('click', () => {
    if (state.lang === 'en') return;
    state.lang = 'en';
    persist();
    renderAll();
  });
  el('langFaBtn').addEventListener('click', () => {
    if (state.lang === 'fa') return;
    state.lang = 'fa';
    persist();
    renderAll();
  });

  document.querySelectorAll('.theme-swatch-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.themeStyle;
      if (!['editorial', 'glass', 'stealth'].includes(next)) return;
      state.visualTheme = next;
      applyTheme();
      saveState(state);
    });
  });

  el('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    persist();
    applyTheme();
  });
  el('settingDarkToggle').addEventListener('change', (e) => {
    state.theme = e.target.checked ? 'dark' : 'light';
    persist();
    applyTheme();
  });

  // Independent 3-calendar toggles
  document.querySelectorAll('.cal-toggle').forEach((node) => {
    node.addEventListener('change', (e) => {
      state.calendars[e.target.dataset.cal] = e.target.checked;
      persist();
      renderDates(new Date());
    });
  });

  // Clock cycle
  el('clockCycleBtn').addEventListener('click', () => {
    const idx = CLOCK_STYLES.indexOf(state.clockStyle);
    const next = CLOCK_STYLES[(idx + 1) % CLOCK_STYLES.length];
    state.clockStyle = next;
    persist();
    applyClockStyle();
    renderClock();
    showToast(t().toasts.clockChanged(next.charAt(0).toUpperCase() + next.slice(1)));
  });

  document.querySelectorAll('.clock-style-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.clockStyle = btn.dataset.style;
      persist();
      applyClockStyle();
      renderClock();
    });
  });

  document.querySelectorAll('.fa-font-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.faFont = btn.dataset.font;
      persist();
      applyEnFont();
  applyFaFont();
    });
  });

  el('uploadFontBtn').addEventListener('click', () => el('uploadFontInput').click());
  el('uploadFontInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) { showToast(t().toasts.fontTooBig); e.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => {
      state.customFont = { name: file.name, dataUrl: reader.result };
      state.faFont = 'custom';
      persist();
      applyCustomFontFace();
      applyEnFont();
  applyFaFont();
      showToast(t().toasts.fontUploaded(file.name));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });
  el('clearCustomFontBtn').addEventListener('click', () => {
    state.customFont = null;
    if (state.faFont === 'custom') state.faFont = 'vazirmatn';
    persist();
    applyCustomFontFace();
    applyEnFont();
  applyFaFont();
  });

  el('openScratchpadBtn').addEventListener('click', () => { switchUtilityTab('scratchpad'); openDrawer('utilityDrawer'); });
  el('openUtmBtn').addEventListener('click', () => { switchUtilityTab('utm'); openDrawer('utilityDrawer'); });
  el('closeUtilityBtn').addEventListener('click', closeDrawers);
  el('openSettingsBtn').addEventListener('click', () => openDrawer('settingsDrawer'));
  el('closeSettingsBtn').addEventListener('click', closeDrawers);
  el('drawerBackdrop').addEventListener('click', closeDrawers);
  el('tabScratchpad').addEventListener('click', () => switchUtilityTab('scratchpad'));
  el('tabUtm').addEventListener('click', () => switchUtilityTab('utm'));
  el('tabLinks')?.addEventListener('click', () => switchUtilityTab('links'));

  // Campaigns modal
  const openCampModal = () => {
    closeDrawers();
    resetCampaignForm();
    renderCampaignManagerList();
    el('campaignModal').classList.remove('hidden');
  };
  const closeCampModal = () => el('campaignModal').classList.add('hidden');
  el('manageCampaignsBtn').addEventListener('click', openCampModal);
  el('settingsManageCampBtn').addEventListener('click', openCampModal);
  el('closeCampaignModal').addEventListener('click', closeCampModal);
  el('campFormCancelEdit').addEventListener('click', resetCampaignForm);
  el('campaignAddForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = el('campNameInput').value.trim();
    const datetime = el('campDateTimeInput').value;
    const pinned = el('campPinnedInput').checked;
    if (!name || !datetime) return;
    if (editingCampaignId) {
      const target = state.campaigns.find((c) => c.id === editingCampaignId);
      if (target) {
        if (target.name !== name) state.countdownLabelEdited = true;
        target.name = name;
        target.datetime = datetime;
        target.color = selectedCampColor;
        target.pinned = pinned;
      }
    } else {
      state.campaigns.push({ id: `c_${Date.now()}`, name, datetime, color: selectedCampColor, pinned });
    }
    persist();
    resetCampaignForm();
    renderCampaignManagerList();
    renderCampaigns();
    showToast(t().toasts.campSaved);
  });

  // Search
  el('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = el('searchInput').value.trim();
    const engine = SEARCH_ENGINES.find((x) => x.id === state.searchEngine) || SEARCH_ENGINES[0];
    if (q || engine.id !== 'google') openSearchSmart(engine.buildUrl(q));
  });

  // Tasks
  el('taskAddForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = el('taskInput').value.trim();
    if (!val) return;
    const dueVal = el('taskDueInput') ? (el('taskDueInput').value || '') : '';
    const selTag = el('taskTagSelect') ? el('taskTagSelect').value : '';
    state.tasks.unshift({ id: `t_${Date.now()}`, text: val, tags: selTag ? [selTag] : [], note: '', dueDate: dueVal, done: false });
    if (el('taskDueInput')) el('taskDueInput').value = '';
    state.tasksEdited = true;
    el('taskInput').value = '';
    persist();
    renderTasks();
  });

  // Full Tool Dock Manager modal
  const closeDockModal = () => el('dockModal').classList.add('hidden');
  el('closeDockModal').addEventListener('click', closeDockModal);
  el('cancelDockEditBtn').addEventListener('click', resetDockForm);
  el('resetDockBtn').addEventListener('click', () => {
    state.dockLinks = DEFAULT_DOCK_LINKS.map((l) => ({ ...l }));
    persist();
    resetDockForm();
    renderDockManagerList();
    renderDock();
    showToast(t().toasts.dockReset);
  });
  el('dockForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = el('dockTitleInput').value.trim();
    let url = el('dockUrlInput').value.trim();
    const icon = el('dockIconSelect').value;
    if (!title || !url) return;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

    if (editingDockId) {
      const target = state.dockLinks.find((l) => l.id === editingDockId);
      if (target) {
        target.title = title;
        target.url = url;
        target.icon = icon;
      }
      showToast(t().toasts.toolUpdated);
    } else {
      state.dockLinks.push({ id: `d_${Date.now()}`, title, url, icon });
      showToast(t().toasts.toolAdded);
    }
    persist();
    resetDockForm();
    renderDockManagerList();
    renderDock();
  });

  // Scratchpad
  el('scratchpadArea').addEventListener('input', (e) => {
    state.scratchpad = e.target.value;
    updateScratchpadStats();
    persist();
  });
  el('clearScratchpadBtn').addEventListener('click', () => {
    state.scratchpad = '';
    el('scratchpadArea').value = '';
    updateScratchpadStats();
    persist();
    showToast(t().toasts.cleared);
  });

  // UTM
  ['utmUrl', 'utmSource', 'utmMedium', 'utmCampaign', 'utmContent', 'utmTerm'].forEach((id) => {
    el(id).addEventListener('input', renderUtmOutput);
  });
  el('copyUtmBtn').addEventListener('click', async () => {
    const built = buildUtmUrl();
    if (!built) { showToast(t().toasts.needUrl); return; }
    try { await navigator.clipboard.writeText(built); } catch {
      const ta = document.createElement('textarea');
      ta.value = built; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
    }
    showToast(t().toasts.copied);
  });
  el('savePresetBtn').addEventListener('click', () => {
    const source = el('utmSource').value.trim();
    const medium = el('utmMedium').value.trim();
    const campaign = el('utmCampaign').value.trim();
    if (!source && !medium && !campaign) { showToast(t().toasts.needUtm); return; }
    const label = [source, medium].filter(Boolean).join(' · ') || campaign;
    state.utmPresets.unshift({
      id: `p_${Date.now()}`,
      label, source, medium, campaign,
      content: el('utmContent').value.trim(),
      term: el('utmTerm').value.trim()
    });
    persist();
    renderPresets();
    showToast(t().toasts.presetSaved);
  });

  document.querySelectorAll('.widget-toggle').forEach((node) => {
    node.addEventListener('change', (e) => {
      state.widgets[e.target.dataset.widget] = e.target.checked;
      persist();
      applyWidgets();
    });
  });

  el('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pik-v2.2-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t().toasts.exported);
  });
  el('importJsonBtn').addEventListener('click', () => el('importJsonInput').click());
  el('importJsonInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state = validateImportedState(JSON.parse(await file.text()));
      persist();
      renderAll();
      showToast(t().toasts.imported);
    } catch (err) {
      showToast(err.message || 'Invalid JSON');
    } finally {
      e.target.value = '';
    }
  });

  el('resetBtn').addEventListener('click', () => {
    state = getDefaultState();
    expandedTaskId = null;
    persist();
    renderAll();
    closeDrawers();
    showToast(t().toasts.resetDone);
  });

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.widgets.search) el('searchInput').focus();
    } else if (e.key === '/' && !isTyping && state.widgets.search) {
      e.preventDefault();
      el('searchInput').focus();
    } else if (e.key === 'Escape') {
      closeDrawers();
      closeCampModal();
      closeDockModal();
    }
  });
}

function renderAll() {
  applyCustomFontFace();
  applyEnFont();
  applyFaFont();
  applyLanguage();
  applyTheme();
  applyClockStyle();
  applyWidgets();
  renderClock();
  renderCampaigns();
  renderEngines();
  renderTasks();
  renderDock();
  el('scratchpadArea').value = state.scratchpad || '';
  updateScratchpadStats();
  renderUtmOutput();
  renderPresets();
}

async function init() {
  state = await loadState();
  renderAll();
  bindEvents();
  if (typeof bindSheetsEvents === 'function') bindSheetsEvents();
  if (typeof bindWelcomeSplashEvents === 'function') bindWelcomeSplashEvents();
  if (typeof bindUpdaterEvents === 'function') bindUpdaterEvents();
  if (typeof bindGcalEvents === 'function') bindGcalEvents();
  if (typeof initGcal === 'function') initGcal();
  if (typeof initUpdater === 'function') initUpdater();
  if (!state.hasSeenWelcome && typeof playWelcomeSplash === 'function') {
    playWelcomeSplash();
  } else if (!state.hasPickedRole && typeof openRolePicker === 'function') {
    openRolePicker();
  }
  switchUtilityTab(state.defaultDrawerTab === 'utm' ? 'utm' : 'scratchpad');
  document.querySelectorAll('.search-mode-btn, .search-mode-seg').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.searchOpenMode = btn.dataset.mode === 'tab' ? 'tab' : 'popup';
      persist();
      applySearchModeUI();
    });
  });
  document.querySelectorAll('.popup-size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!['compact', 'wide', 'centered'].includes(btn.dataset.size)) return;
      state.searchPopupSize = btn.dataset.size;
      persist();
      applySearchModeUI();
    });
  });
  setInterval(() => {
    renderClock();
    tickCountdowns();
  }, 1000);
}

init();

/* ==========================================================================
   Linked Google Sheets Module (v2.5 — 1 to 3 sheets, live CSV + Demo)
   ========================================================================== */
let editingSheetId = null;
const sheetCache = new Map();

function getActiveSheet() {
  const list = Array.isArray(state.linkedSheets) ? state.linkedSheets : [];
  if (!list.length) return null;
  let found = list.find((s) => s.id === state.activeSheetId);
  if (!found) {
    found = list[0];
    state.activeSheetId = found.id;
  }
  return found;
}

function escapeHtmlSafe(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSheetsBar() {
  const widget = el('sheetsWidget');
  if (!widget) return;
  const list = Array.isArray(state.linkedSheets) ? state.linkedSheets : [];
  const expanded = !!state.sheetsExpanded;

  el('sheetsToggleBtn').setAttribute('aria-expanded', expanded ? 'true' : 'false');
  el('sheetsPanel').classList.toggle('hidden', !expanded);

  const tabsRow = el('sheetsTabsRow');
  tabsRow.innerHTML = '';
  const active = getActiveSheet();

  list.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sheet-tab-btn' + (active && active.id === s.id ? ' active' : '');
    btn.setAttribute('role', 'tab');
    btn.textContent = s.label;
    btn.addEventListener('click', () => {
      state.activeSheetId = s.id;
      if (!state.sheetsExpanded) state.sheetsExpanded = true;
      persist();
      renderSheetsBar();
      loadActiveSheet(false);
    });
    tabsRow.appendChild(btn);
  });

  const openLink = el('sheetsOpenLink');
  if (openLink) {
    openLink.href = active && active.url ? active.url : 'https://docs.google.com/spreadsheets/';
    openLink.classList.toggle('hidden', !active);
  }
}

async function loadActiveSheet(forceRefresh = false) {
  const content = el('sheetsContent');
  if (!content) return;
  const d = t();
  const active = getActiveSheet();

  if (!active) {
    content.innerHTML = `<div class="sheet-state-box"><span class="sheet-state-msg">${escapeHtmlSafe(d.sheetEmpty)}</span></div>`;
    return;
  }

  if (!forceRefresh && sheetCache.has(active.id)) {
    renderSheetResult(sheetCache.get(active.id), active);
    return;
  }

  content.innerHTML = `<div class="sheet-state-box"><span class="sheet-state-msg">Loading CSV…</span></div>`;
  const result = await fetchSheetRows(active, 15);
  sheetCache.set(active.id, result);
  if (getActiveSheet()?.id === active.id) {
    renderSheetResult(result, active);
  }
}

function renderSheetResult(result, sheet) {
  const content = el('sheetsContent');
  if (!content) return;
  const d = t();

  if (!result || !result.ok) {
    const openUrl = (result && result.openUrl) || sheet.url || 'https://docs.google.com/spreadsheets/';
    content.innerHTML = `
      <div class="sheet-state-box">
        <span class="sheet-state-msg">${escapeHtmlSafe(d.sheetPrivateNote)}</span>
        <a class="btn-subtle" href="${escapeHtmlSafe(openUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">${escapeHtmlSafe(d.openInSheets)}</a>
      </div>
    `;
    return;
  }

  const rows = result.rows || [];
  if (!rows.length) {
    content.innerHTML = `<div class="sheet-state-box"><span class="sheet-state-msg">${escapeHtmlSafe(d.sheetEmpty)}</span></div>`;
    return;
  }

  const header = rows[0];
  const body = rows.slice(1);
  const thead = '<thead><tr>' + header.map((h) => `<th>${escapeHtmlSafe(h)}</th>`).join('') + '</tr></thead>';
  const tbody = '<tbody>' + body.map((r) => '<tr>' + header.map((_, i) => `<td>${escapeHtmlSafe(r[i] ?? '')}</td>`).join('') + '</tr>').join('') + '</tbody>';
  const badge = result.isDemo ? '<div style="padding:8px 12px 0; font-size:11px; color:var(--ink-muted);">Sample preview data <span class="sheet-demo-badge">Demo</span></div>' : '';
  content.innerHTML = `${badge}<table class="sheet-table">${thead}${tbody}</table>`;
}

function renderSheetsManager() {
  const listEl = el('sheetsManagerList');
  if (!listEl) return;
  const list = Array.isArray(state.linkedSheets) ? state.linkedSheets : [];
  listEl.innerHTML = '';

  list.forEach((s) => {
    const row = document.createElement('div');
    row.className = 'manager-item';
    row.innerHTML = `
      <div class="manager-item-meta">
        <strong>${escapeHtmlSafe(s.label)}</strong>
        <span style="font-size:11px; color:var(--ink-muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:260px; display:block;">${escapeHtmlSafe(s.demo ? 'Demo sample table' : s.url)}</span>
      </div>
      <div style="display:flex; gap:6px;">
        <button class="icon-btn" type="button" data-action="edit" title="Edit">✎</button>
        <button class="icon-btn" type="button" data-action="delete" title="Delete">✕</button>
      </div>
    `;
    row.querySelector('[data-action="edit"]').addEventListener('click', () => {
      editingSheetId = s.id;
      el('sheetLabelInput').value = s.label;
      el('sheetUrlInput').value = s.url;
      el('lblSheetFormTitle').textContent = t().editSheet;
      el('cancelSheetEditBtn').classList.remove('hidden');
      el('sheetFormError').classList.add('hidden');
    });
    row.querySelector('[data-action="delete"]').addEventListener('click', () => {
      state.linkedSheets = state.linkedSheets.filter((x) => x.id !== s.id);
      sheetCache.delete(s.id);
      if (state.activeSheetId === s.id) {
        state.activeSheetId = state.linkedSheets[0]?.id || '';
      }
      if (editingSheetId === s.id) resetSheetForm();
      persist();
      renderSheetsManager();
      renderSheetsBar();
      loadActiveSheet(false);
    });
    listEl.appendChild(row);
  });

  const limitHit = list.length >= MAX_LINKED_SHEETS && !editingSheetId;
  const saveBtn = el('saveSheetBtn');
  if (saveBtn) saveBtn.disabled = limitHit;
  const demoBtn = el('addDemoSheetBtn');
  if (demoBtn) demoBtn.disabled = list.length >= MAX_LINKED_SHEETS;
}

function resetSheetForm() {
  editingSheetId = null;
  if (el('sheetLabelInput')) el('sheetLabelInput').value = '';
  if (el('sheetUrlInput')) el('sheetUrlInput').value = '';
  if (el('lblSheetFormTitle')) el('lblSheetFormTitle').textContent = t().addSheet;
  if (el('cancelSheetEditBtn')) el('cancelSheetEditBtn').classList.add('hidden');
  if (el('sheetFormError')) el('sheetFormError').classList.add('hidden');
}

function openSheetsModal() {
  resetSheetForm();
  renderSheetsManager();
  el('sheetsModal').classList.remove('hidden');
}

function closeSheetsModal() {
  el('sheetsModal').classList.add('hidden');
}

function bindSheetsEvents() {
  if (!el('sheetsToggleBtn')) return;
  el('sheetsToggleBtn').addEventListener('click', () => {
    state.sheetsExpanded = !state.sheetsExpanded;
    persist();
    renderSheetsBar();
    if (state.sheetsExpanded) loadActiveSheet(false);
  });
  el('sheetsRefreshBtn').addEventListener('click', () => {
    if (!state.sheetsExpanded) {
      state.sheetsExpanded = true;
      persist();
      renderSheetsBar();
    }
    loadActiveSheet(true);
  });
  el('sheetsManageBtn').addEventListener('click', openSheetsModal);
  el('closeSheetsModal').addEventListener('click', closeSheetsModal);
  el('sheetsModal').addEventListener('click', (e) => {
    if (e.target === el('sheetsModal')) closeSheetsModal();
  });
  el('cancelSheetEditBtn').addEventListener('click', () => {
    resetSheetForm();
    renderSheetsManager();
  });
  el('addDemoSheetBtn').addEventListener('click', () => {
    if (!Array.isArray(state.linkedSheets)) state.linkedSheets = [];
    if (state.linkedSheets.length >= MAX_LINKED_SHEETS) return;
    const id = 'demo-' + Date.now();
    state.linkedSheets.push({
      id,
      label: 'Content Calendar (Demo)',
      url: 'https://docs.google.com/spreadsheets/',
      demo: true
    });
    state.activeSheetId = id;
    state.sheetsExpanded = true;
    persist();
    renderSheetsManager();
    renderSheetsBar();
    loadActiveSheet(true);
  });
  el('sheetsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const label = el('sheetLabelInput').value.trim();
    const url = el('sheetUrlInput').value.trim();
    const errEl = el('sheetFormError');
    const d = t();

    if (!Array.isArray(state.linkedSheets)) state.linkedSheets = [];
    if (!editingSheetId && state.linkedSheets.length >= MAX_LINKED_SHEETS) {
      errEl.textContent = d.sheetLimitReached;
      errEl.classList.remove('hidden');
      return;
    }

    const parsed = parseGoogleSheetUrl(url);
    if (!parsed.valid) {
      errEl.textContent = d.sheetInvalidUrl;
      errEl.classList.remove('hidden');
      return;
    }

    errEl.classList.add('hidden');
    if (editingSheetId) {
      const target = state.linkedSheets.find((s) => s.id === editingSheetId);
      if (target) {
        target.label = label;
        target.url = parsed.openUrl;
        target.demo = false;
        sheetCache.delete(target.id);
        state.activeSheetId = target.id;
      }
    } else {
      const id = 'sheet-' + Date.now();
      state.linkedSheets.push({ id, label, url: parsed.openUrl, demo: false });
      state.activeSheetId = id;
    }
    state.sheetsExpanded = true;
    resetSheetForm();
    persist();
    renderSheetsManager();
    renderSheetsBar();
    loadActiveSheet(true);
  });
}

/* ==========================================================================
   v2.6 — Smart Floating Popup Window Search Mode (Single-Window Reuse)
   ========================================================================== */
const POPUP_PRESETS = {
  compact: { width: 480, height: 760 },
  wide: { width: 680, height: 800 },
  centered: { width: 760, height: 720 }
};

let lastPopupWinId = null;
let lastPopupTabId = null;

function computePopupBounds(sizeKey = 'compact', isRtl = false, scr = (typeof window !== 'undefined' ? window.screen : null)) {
  const preset = POPUP_PRESETS[sizeKey] || POPUP_PRESETS.compact;
  const availW = (scr && scr.availWidth) || 1440;
  const availH = (scr && scr.availHeight) || 900;
  const availLeft = (scr && scr.availLeft) || 0;
  const availTop = (scr && scr.availTop) || 0;
  const margin = 16;

  const width = Math.max(320, Math.min(preset.width, availW - margin * 2));
  const height = Math.max(360, Math.min(preset.height, availH - margin * 2));

  let left;
  if (sizeKey === 'centered') {
    left = availLeft + Math.round((availW - width) / 2);
  } else if (isRtl) {
    left = availLeft + margin;
  } else {
    left = availLeft + availW - width - margin;
  }

  const top = availTop + Math.max(margin, Math.round((availH - height) / 2));

  return {
    width: Math.round(width),
    height: Math.round(height),
    left: Math.max(availLeft, Math.round(left)),
    top: Math.max(availTop, Math.round(top))
  };
}

function getSessionStorage() {
  try {
    return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.session ? chrome.storage.session : null;
  } catch {
    return null;
  }
}

async function loadPopupRef() {
  const ss = getSessionStorage();
  if (!ss) return { winId: lastPopupWinId, tabId: lastPopupTabId };
  try {
    const data = await ss.get(['pik_popup_win_id', 'pik_popup_tab_id']);
    lastPopupWinId = data.pik_popup_win_id ?? lastPopupWinId;
    lastPopupTabId = data.pik_popup_tab_id ?? lastPopupTabId;
  } catch {}
  return { winId: lastPopupWinId, tabId: lastPopupTabId };
}

async function savePopupRef(winId, tabId) {
  lastPopupWinId = winId;
  lastPopupTabId = tabId;
  const ss = getSessionStorage();
  if (!ss) return;
  try {
    await ss.set({ pik_popup_win_id: winId, pik_popup_tab_id: tabId });
  } catch {}
}

function applySearchModeUI() {
  const mode = state.searchOpenMode === 'tab' ? 'tab' : 'popup';
  const size = ['compact', 'wide', 'centered'].includes(state.searchPopupSize) ? state.searchPopupSize : 'compact';
  document.querySelectorAll('.search-mode-btn, .search-mode-seg').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  document.querySelectorAll('.popup-size-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.size === size);
    btn.disabled = mode !== 'popup';
  });
  const d = t();
  if (el('lblSearchMode')) el('lblSearchMode').textContent = d.searchModeLabel;
  if (el('lblPopupSize')) el('lblPopupSize').textContent = d.popupSizeLabel;
  if (el('searchModeHint')) el('searchModeHint').textContent = d.searchModeHint;
  document.querySelectorAll('.search-mode-btn, .search-mode-seg').forEach((btn) => {
    btn.textContent = btn.dataset.mode === 'popup' ? d.modePopup : d.modeTab;
  });
  document.querySelectorAll('.popup-size-btn').forEach((btn) => {
    btn.textContent = btn.dataset.size === 'compact' ? d.sizeCompact : btn.dataset.size === 'wide' ? d.sizeWide : d.sizeCentered;
  });
}

async function openSearchSmart(url) {
  const mode = state.searchOpenMode === 'tab' ? 'tab' : 'popup';
  if (mode === 'tab') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  const sizeKey = ['compact', 'wide', 'centered'].includes(state.searchPopupSize) ? state.searchPopupSize : 'compact';
  const isRtl = document.documentElement.getAttribute('dir') === 'rtl';
  const bounds = computePopupBounds(sizeKey, isRtl);

  // Extension context: smart single-window reuse via chrome.windows + chrome.tabs
  if (typeof chrome !== 'undefined' && chrome.windows && chrome.windows.create) {
    const ref = await loadPopupRef();
    if (ref.winId != null) {
      try {
        await chrome.windows.get(ref.winId);
        if (ref.tabId != null && chrome.tabs && chrome.tabs.update) {
          await chrome.tabs.update(ref.tabId, { url, active: true });
        } else if (chrome.tabs && chrome.tabs.create) {
          const tab = await chrome.tabs.create({ windowId: ref.winId, url, active: true });
          await savePopupRef(ref.winId, tab.id);
        }
        await chrome.windows.update(ref.winId, { focused: true, ...bounds });
        return;
      } catch {
        // Window was closed by user — fall through to create a fresh one
      }
    }

    const win = await chrome.windows.create({
      url,
      type: 'popup',
      width: bounds.width,
      height: bounds.height,
      left: bounds.left,
      top: bounds.top,
      focused: true
    });
    const tabId = win && win.tabs && win.tabs[0] ? win.tabs[0].id : null;
    await savePopupRef(win ? win.id : null, tabId);
    return;
  }

  // Standalone HTML / Canvas preview fallback
  const features = `popup=yes,width=${bounds.width},height=${bounds.height},left=${bounds.left},top=${bounds.top}`;
  window.open(url, 'pik_smart_popup', features);
  if (typeof showToast === 'function') {
    showToast(`Popup (${bounds.width}×${bounds.height}) → ${new URL(url).hostname}`);
  }
}

/* ==========================================================================
   v3.0 — First-Run Welcome Splash Controller (plays once, replayable)
   ========================================================================== */
let welcomeTimer = null;

function dismissWelcomeSplash() {
  const splash = el('welcomeSplash');
  if (!splash || splash.classList.contains('hidden')) return;
  if (welcomeTimer) {
    clearTimeout(welcomeTimer);
    welcomeTimer = null;
  }
  state.hasSeenWelcome = true;
  persist();
  splash.classList.add('is-leaving');
  setTimeout(() => {
    splash.classList.add('hidden');
    splash.classList.remove('is-playing', 'is-leaving');
    if (!state.hasPickedRole && typeof openRolePicker === 'function') {
      openRolePicker();
    }
  }, 520);
}

function playWelcomeSplash() {
  const splash = el('welcomeSplash');
  if (!splash) return;
  if (welcomeTimer) {
    clearTimeout(welcomeTimer);
    welcomeTimer = null;
  }
  // Close settings drawer if replaying from Settings
  if (el('settingsDrawer')?.classList.contains('open')) {
    closeDrawers();
  }
  splash.classList.remove('hidden', 'is-leaving', 'is-playing');
  // Force reflow so CSS animations cleanly restart on Replay
  void splash.offsetWidth;
  splash.classList.add('is-playing');

  const prefersReduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = prefersReduced ? 1200 : 2800;
  welcomeTimer = setTimeout(dismissWelcomeSplash, delay);
}

function bindWelcomeSplashEvents() {
  const splash = el('welcomeSplash');
  if (splash) {
    splash.addEventListener('click', dismissWelcomeSplash);
  }
  const enterBtn = el('welcomeEnterBtn');
  if (enterBtn) {
    enterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissWelcomeSplash();
    });
  }
  const replayBtn = el('replayWelcomeBtn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      playWelcomeSplash();
    });
  }
}

/* ==========================================================================
   v3.1 — Update Notifier UI Controller
   ========================================================================== */
function formatLastChecked(ts) {
  if (!ts) return state.lang === 'fa' ? 'هنوز بررسی نشده' : 'Not checked yet';
  try {
    const dt = new Date(ts);
    const locale = state.lang === 'fa' ? 'fa-IR' : 'en-US';
    return dt.toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function renderUpdateLabels() {
  const isFa = state.lang === 'fa';
  if (el('lblUpdates')) el('lblUpdates').textContent = isFa ? 'به‌روزرسانی‌ها' : 'Updates';
  if (el('checkUpdatesBtn')) el('checkUpdatesBtn').textContent = isFa ? 'بررسی به‌روزرسانی' : 'Check for updates';
  if (el('currentVersionLabel')) el('currentVersionLabel').textContent = `v${CURRENT_VERSION}`;
}

function renderUpdatePill(cache) {
  const pill = el('updatePill');
  const link = el('updatePillLink');
  const text = el('updatePillText');
  if (!pill || !link || !text) return;

  el('settingsUpdateDot')?.classList.toggle('hidden', !hasNewerVersion(cache, CURRENT_VERSION));
  if (!isUpdateAvailable(cache, CURRENT_VERSION)) {
    pill.classList.add('hidden');
    return;
  }

  const isFa = state.lang === 'fa';
  link.href = cache.downloadUrl || 'https://github.com/mohammadkheirkhah-bit/pik/releases/latest';
  if (cache.notes) link.title = cache.notes;
  text.textContent = isFa ? `نسخه ${cache.latestVersion} آماده است` : `Update v${cache.latestVersion}`;
  pill.classList.remove('hidden');
}

function setUpdateStatus(cache, { manual = false, ok = true, updateAvailable = false } = {}) {
  const statusEl = el('updateStatusText');
  if (!statusEl) return;
  const isFa = state.lang === 'fa';
  const lastStr = formatLastChecked(cache && cache.lastCheckedAt);

  if (manual && !ok) {
    statusEl.textContent = isFa
      ? 'در حال حاضر امکان بررسی وجود ندارد (آفلاین یا عدم دسترسی به GitHub).'
      : 'Could not check right now (offline or GitHub unreachable).';
    return;
  }
  if (updateAvailable && cache && cache.latestVersion) {
    statusEl.textContent = isFa
      ? `نسخه جدید v${cache.latestVersion} در دسترس است.`
      : `New version v${cache.latestVersion} is available.`;
    return;
  }
  statusEl.textContent = isFa
    ? `به‌روز هستید (v${CURRENT_VERSION}) · آخرین بررسی: ${lastStr}`
    : `Up to date (v${CURRENT_VERSION}) · Last checked: ${lastStr}`;
}

async function initUpdater() {
  renderUpdateLabels();
  const cached = await loadUpdateCache();
  renderUpdatePill(cached);
  setUpdateStatus(cached, { updateAvailable: isUpdateAvailable(cached, CURRENT_VERSION) });

  const bg = await checkForUpdates({ manual: false });
  if (bg && bg.ok && !bg.skipped) {
    renderUpdatePill(bg.cache);
    setUpdateStatus(bg.cache, { updateAvailable: bg.updateAvailable });
  }
}

function bindUpdaterEvents() {
  const dismissBtn = el('updatePillDismiss');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const cache = await loadUpdateCache();
      if (cache && cache.latestVersion) {
        const updated = await dismissUpdateVersion(cache.latestVersion);
        renderUpdatePill(updated);
      }
    });
  }

  const checkBtn = el('checkUpdatesBtn');
  if (checkBtn) {
    checkBtn.addEventListener('click', async () => {
      const isFa = state.lang === 'fa';
      checkBtn.disabled = true;
      checkBtn.textContent = isFa ? 'در حال بررسی…' : 'Checking…';
      const res = await checkForUpdates({ manual: true });
      renderUpdatePill(res.cache);
      setUpdateStatus(res.cache, { manual: true, ok: res.ok, updateAvailable: res.updateAvailable });
      checkBtn.disabled = false;
      checkBtn.textContent = isFa ? 'بررسی به‌روزرسانی' : 'Check for updates';
    });
  }
}

/* ==========================================================================
   v3.2 — Compact Google Calendar Strip Controller (Secret iCal Sync)
   ========================================================================== */
function formatGcalEventTime(ev) {
  if (ev.allDay) return state.lang === 'fa' ? 'تمام‌روز' : 'All day';
  try {
    const start = new Date(ev.startMs);
    const now = new Date();
    const isToday = start.toDateString() === now.toDateString();
    const tom = new Date(now);
    tom.setDate(now.getDate() + 1);
    const isTomorrow = start.toDateString() === tom.toDateString();
    const locale = state.lang === 'fa' ? 'fa-IR' : 'en-US';
    const timeStr = start.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
    if (isToday) return timeStr;
    if (isTomorrow) return (state.lang === 'fa' ? 'فردا ' : 'Tmr ') + timeStr;
    return start.toLocaleDateString(locale, { weekday: 'short' }) + ' ' + timeStr;
  } catch {
    return '';
  }
}

function renderGcalLabels() {
  const isFa = state.lang === 'fa';
  if (el('lblWWorkspace')) el('lblWWorkspace').textContent = isFa ? 'ردیف گوگل (Docs / Sheets / Gmail / Meet)' : 'Workspace Row (Docs/Sheets/Gmail/Meet)';
  if (el('lblWGcal')) el('lblWGcal').textContent = isFa ? 'نوار گوگل کلندر' : 'Google Calendar Strip';
  if (el('lblGcalTitle')) el('lblGcalTitle').textContent = isFa ? 'گوگل کلندر (همگام‌سازی iCal)' : 'Google Calendar (iCal Sync)';
  if (el('gcalSaveBtn')) el('gcalSaveBtn').textContent = isFa ? 'ذخیره و همگام‌سازی' : 'Save & Sync';
  if (el('gcalSampleBtn')) el('gcalSampleBtn').textContent = isFa ? 'پیش‌نمایش نمونه' : 'Preview sample';
  if (el('gcalClearBtn')) el('gcalClearBtn').textContent = isFa ? 'پاک کردن' : 'Clear';
  if (el('gcalUrlInput')) el('gcalUrlInput').value = state.gcalIcalUrl || '';
}

function renderGcalStrip(events = [], { isSample = false, statusMsg = '' } = {}) {
  const container = el('gcalContent');
  if (!container) return;
  const isFa = state.lang === 'fa';
  const connected = !!state.gcalIcalUrl || isSample;

  if (!connected) {
    container.innerHTML = `
      <div class="gcal-connect-pill-row">
        <button id="gcalOpenSetupBtn" class="gcal-connect-btn" type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <span>${isFa ? 'اتصال گوگل کلندر' : 'Connect Google Calendar'}</span>
        </button>
        <button id="gcalQuickSampleBtn" class="gcal-sample-link" type="button">${isFa ? 'پیش‌نمایش نمونه' : 'Preview sample'}</button>
      </div>
    `;
    el('gcalOpenSetupBtn')?.addEventListener('click', () => {
      el('openSettingsBtn')?.click();
      setTimeout(() => el('gcalSettingsGroup')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 180);
    });
    el('gcalQuickSampleBtn')?.addEventListener('click', () => {
      state.gcalSampleMode = true;
      persist();
      renderGcalStrip(SAMPLE_GCAL_EVENTS, { isSample: true });
    });
    return;
  }

  const headBadge = isSample ? `<span class="gcal-sample-badge">${isFa ? 'نمونه' : 'Sample'}</span>` : '';
  const bodyHtml = events.length
    ? `<div class="gcal-events-list">${events.slice(0, 3).map((ev) => {
        const isMeet = /meet\.google\.com/i.test(ev.url || '') || /meet/i.test(ev.location || '');
        const tag = isMeet ? (isFa ? 'میت ↗' : 'Meet ↗') : '↗';
        const href = ev.url || 'https://calendar.google.com/';
        return `<a class="gcal-event-row" href="${escapeHtmlSafe(href)}" target="_blank" rel="noopener noreferrer">
          <span class="gcal-event-left">
            <span class="gcal-event-time">${escapeHtmlSafe(formatGcalEventTime(ev))}</span>
            <span class="gcal-event-title">${escapeHtmlSafe(ev.summary)}</span>
          </span>
          <span class="gcal-event-link-tag">${escapeHtmlSafe(tag)}</span>
        </a>`;
      }).join('')}</div>`
    : `<div class="gcal-empty">${escapeHtmlSafe(statusMsg || (isFa ? 'امروز رویدادی ثبت نشده است.' : 'No upcoming events.'))}</div>`;

  container.innerHTML = `
    <div class="gcal-card">
      <div class="gcal-card-head">
        <span class="gcal-eyebrow">
          <span>${isFa ? 'تقویم' : 'Upcoming'}</span>
          ${headBadge}
        </span>
        <span class="gcal-head-actions">
          <button id="gcalRefreshBtn" class="gcal-mini-btn" type="button" title="${isFa ? 'به‌روزرسانی' : 'Refresh'}">↻</button>
          <button id="gcalConfigBtn" class="gcal-mini-btn" type="button" title="${isFa ? 'تنظیمات تقویم' : 'Calendar settings'}">✎</button>
        </span>
      </div>
      ${bodyHtml}
    </div>
  `;

  el('gcalRefreshBtn')?.addEventListener('click', async () => {
    if (state.gcalSampleMode && !state.gcalIcalUrl) {
      renderGcalStrip(SAMPLE_GCAL_EVENTS, { isSample: true });
      return;
    }
    const res = await fetchGcalEvents(state.gcalIcalUrl, { force: true });
    if (res.ok) {
      renderGcalStrip(res.events, { isSample: false });
      if (el('gcalStatusText')) el('gcalStatusText').textContent = isFa ? 'همگام‌سازی شد.' : 'Synced just now.';
    } else {
      renderGcalStrip(res.events, { isSample: false, statusMsg: isFa ? 'امکان خواندن لینک iCal نبود.' : 'Could not fetch iCal feed.' });
    }
  });
  el('gcalConfigBtn')?.addEventListener('click', () => {
    el('openSettingsBtn')?.click();
    setTimeout(() => el('gcalSettingsGroup')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 180);
  });
}

async function initGcal() {
  renderGcalLabels();
  if (state.gcalSampleMode && !state.gcalIcalUrl) {
    renderGcalStrip(SAMPLE_GCAL_EVENTS, { isSample: true });
    return;
  }
  if (!state.gcalIcalUrl) {
    renderGcalStrip([], { isSample: false });
    return;
  }
  const cached = await loadGcalCache();
  if (cached && cached.url === state.gcalIcalUrl && Array.isArray(cached.events)) {
    renderGcalStrip(cached.events, { isSample: false });
  }
  const res = await fetchGcalEvents(state.gcalIcalUrl, { force: false });
  if (res.ok && !res.skipped) {
    renderGcalStrip(res.events, { isSample: false });
  }
}

function bindGcalEvents() {
  el('gcalSaveBtn')?.addEventListener('click', async () => {
    const rawUrl = (el('gcalUrlInput')?.value || '').trim();
    const isFa = state.lang === 'fa';
    const check = validateGcalUrl(rawUrl);
    if (!check.ok) {
      const msg = formatGcalDiagnostic(check.error, 0, '', isFa);
      if (el('gcalStatusText')) {
        el('gcalStatusText').textContent = msg;
        el('gcalStatusText').classList.add('gcal-error-text');
      }
      return;
    }
    const url = check.url;
    if (el('gcalUrlInput')) el('gcalUrlInput').value = url;
    state.gcalIcalUrl = url;
    state.gcalSampleMode = false;
    persist();
    if (el('gcalStatusText')) {
      el('gcalStatusText').classList.remove('gcal-error-text');
      el('gcalStatusText').textContent = isFa ? 'در حال همگام‌سازی…' : 'Syncing…';
    }
    const res = await fetchGcalEvents(url, { force: true });
    if (res.ok) {
      renderGcalStrip(res.events, { isSample: false });
      if (el('gcalStatusText')) {
        el('gcalStatusText').classList.remove('gcal-error-text');
        el('gcalStatusText').textContent = isFa ? `همگام‌سازی شد (${res.events.length} رویداد).` : `Synced (${res.events.length} upcoming).`;
      }
    } else {
      const msg = formatGcalDiagnostic(res.error, res.status, res.detail, isFa);
      renderGcalStrip(res.events, { isSample: false, statusMsg: msg });
      if (el('gcalStatusText')) {
        el('gcalStatusText').textContent = msg;
        el('gcalStatusText').classList.add('gcal-error-text');
      }
    }
  });
  el('gcalSampleBtn')?.addEventListener('click', () => {
    state.gcalSampleMode = true;
    state.gcalIcalUrl = '';
    if (el('gcalUrlInput')) el('gcalUrlInput').value = '';
    persist();
    renderGcalStrip(SAMPLE_GCAL_EVENTS, { isSample: true });
    if (el('gcalStatusText')) el('gcalStatusText').textContent = state.lang === 'fa' ? 'حالت پیش‌نمایش نمونه فعال است.' : 'Showing sample preview events.';
  });
  el('gcalClearBtn')?.addEventListener('click', () => {
    state.gcalIcalUrl = '';
    state.gcalSampleMode = false;
    if (el('gcalUrlInput')) el('gcalUrlInput').value = '';
    persist();
    renderGcalStrip([], { isSample: false });
    if (el('gcalStatusText')) el('gcalStatusText').textContent = state.lang === 'fa' ? 'اتصال قطع شد.' : 'Disconnected.';
  });
}


/* ==========================================================================
   v3.3 — Role-Based Onboarding & Smart Preset Controller
   ========================================================================== */
function renderRoleUI() {
  const isFa = state.lang === 'fa';
  if (el('rolePickerTitle')) {
    el('rolePickerTitle').textContent = isFa ? 'نقش اصلی شما چیست؟' : 'What’s your main role?';
  }
  if (el('rolePickerSubtitle')) {
    el('rolePickerSubtitle').textContent = isFa
      ? 'ابزارهای ردیف دوم و تنظیمات پیش‌فرض متناسب با کار شما چیده می‌شوند. ردیف اول (Docs، Sheets، Gmail، Meet) ثابت می‌ماند.'
      : 'We’ll set up your Row 2 tools and smart defaults. Row 1 (Docs, Sheets, Gmail, Meet) stays ready.';
  }
  if (el('rolePickerSkipBtn')) {
    el('rolePickerSkipBtn').textContent = isFa ? 'فعلاً رد کردن' : 'Skip for now';
  }
  if (el('lblRolePreset')) {
    el('lblRolePreset').textContent = isFa ? 'نقش و ماژول‌ها' : 'Role & Modules';
  }
  if (el('lblRolePresetHint')) {
    el('lblRolePresetHint').textContent = isFa
      ? 'ردیف دوم ابزارها، عنوان پیش‌فرض شمارش معکوس (اگر تغییر نکرده باشد) و تب پیش‌فرض کشو را عوض می‌کند — بدون پاک کردن تسک‌ها یا یادداشت‌های شما.'
      : 'Updates Row 2 dock tools, starter countdown label (if unchanged), and default drawer tab. Never wipes your tasks or notes.';
  }

  const onboardingGrid = el('rolePickerGrid');
  if (onboardingGrid) {
    onboardingGrid.innerHTML = '';
    ROLE_PRESETS.forEach((role) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'role-pill' + (state.role === role.id ? ' active' : '');
      btn.dataset.roleId = role.id;
      btn.textContent = isFa ? role.labelFa : role.labelEn;
      btn.addEventListener('click', () => {
        selectRoleForStep2(role.id);
      });
      onboardingGrid.appendChild(btn);
    });
  }

  const settingsGrid = el('settingsRoleGrid');
  if (settingsGrid) {
    settingsGrid.innerHTML = '';
    ROLE_PRESETS.forEach((role) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'settings-role-pill' + (state.role === role.id ? ' active' : '');
      btn.dataset.roleId = role.id;
      btn.textContent = isFa ? role.labelFa : role.labelEn;
      btn.addEventListener('click', () => {
        applyRolePreset(role.id, { isOnboarding: false });
      });
      settingsGrid.appendChild(btn);
    });
  }
}

let onboardingStep = 1;
let pendingOnboardingRole = null;
let pendingOnboardingModules = null;

let tourSlideIndex = 0;

function getTourSlides(isFa) {
  return [
    {
      eyebrow: isFa ? 'اسلاید ۱ از ۳' : 'Slide 1 of 3',
      title: isFa ? 'تمرکز و جریان آرام' : 'Focus & Calm Flow',
      subtitle: isFa ? 'همه‌چیز برای شروع یک جلسه کاری متمرکز، بدون شلوغی.' : 'Everything you need to start a focused session without noise.',
      cards: [
        {
          visual: `<div class="tv-row-between"><span class="tv-pill accent">60m</span><span style="font-size:10px;font-weight:700;color:var(--ink);">42:18</span></div><div class="tv-line"></div><div class="tv-bar"><div class="tv-bar-fill" style="width:70%;"></div></div>`,
          title: isFa ? 'تسک فوکوس روزانه' : 'Daily Focus Timer',
          desc: isFa ? 'تایمر ۳۰ / ۶۰ / ۹۰ دقیقه‌ای با نوار پیشرفت زنده زیر ساعت.' : '30m | 60m | 90m countdown with a depleting progress bar.'
        },
        {
          visual: `<div class="tv-row"><span class="tv-pill accent">Google</span><span class="tv-pill">YouTube</span><span class="tv-pill">ChatGPT</span></div><div class="tv-line short"></div>`,
          title: isFa ? 'جستجوی ۳ موتوره' : '3-Engine Search',
          desc: isFa ? 'جستجوی سریع در گوگل، یوتیوب و چت‌جی‌پی‌تی با حالت پاپ‌آپ یا تب.' : 'Switch cleanly between Google, YouTube, and ChatGPT (?q=).'
        },
        {
          visual: `<div class="tv-row"><span class="tv-dot" style="background:#2F7D55"></span><span class="tv-pill">SEO</span><span class="tv-pill accent">Today</span></div><div class="tv-row"><span class="tv-dot" style="background:#D97736"></span><span class="tv-pill">Launch</span></div>`,
          title: isFa ? 'تقویم و تسک‌های رنگی' : 'Calendar & Colored Tasks',
          desc: isFa ? 'مدیریت تگ‌های رنگی دلخواه، سررسیدها و همگام‌سازی گوگل کلندر.' : 'Custom colored tags, due date hints, and Google Calendar sync.'
        }
      ]
    },
    {
      eyebrow: isFa ? 'اسلاید ۲ از ۳' : 'Slide 2 of 3',
      title: isFa ? 'به سبک خودت بچین' : 'Make It Yours',
      subtitle: isFa ? 'چیدمان، داک ابزارها و تم را دقیقاً مطابق سلیقه‌ات تنظیم کن.' : 'Arrange your workspace, tools, and visual tone effortlessly.',
      cards: [
        {
          visual: `<div class="tv-block">⋮⋮ Full width</div><div class="tv-grid-2"><div class="tv-block">Half</div><div class="tv-block">Half</div></div>`,
          title: isFa ? 'ویرایش چیدمان' : 'Edit Layout Mode',
          desc: isFa ? 'جابه‌جایی با کشیدن یا فلش‌ها، عرض نصف/کامل و بازنشانی یک‌کلیکی.' : 'Drag or arrow-reorder modules, toggle Half / Full, and reset anytime.'
        },
        {
          visual: `<div class="tv-row" style="justify-content:center;"><span class="tv-pill">Docs</span><span class="tv-pill">Sheets</span><span class="tv-pill">Gmail</span></div><div class="tv-row" style="justify-content:center;"><span class="tv-pill accent">Figma</span><span class="tv-pill">GA4</span><span class="tv-pill">Ads</span></div>`,
          title: isFa ? 'داک ۲ ردیفه مینیمال' : '2-Row Minimal Dock',
          desc: isFa ? 'ردیف اول ثابت گوگل، ردیف دوم اختصاصی نقش و قابل ویرایش.' : 'Fixed Google Suite on Row 1, role-tailored tools on Row 2.'
        },
        {
          visual: `<div class="tv-row" style="justify-content:center;gap:8px;"><span class="tv-swatch" style="background:#0B0B0D"></span><span class="tv-swatch" style="background:#F7F5F0"></span><span class="tv-swatch" style="background:#D97736"></span></div><div class="tv-row" style="justify-content:center;"><span class="tv-pill">Gregorian</span><span class="tv-pill">Jalali</span></div>`,
          title: isFa ? '۳ تم و ۳ تقویم' : '3 Themes & 3 Calendars',
          desc: isFa ? 'تم روشن/تاریک، فونت‌های آفلاین و تقویم میلادی، شمسی و هجری شمسی.' : 'Light/Dark across 3 themes, offline fonts, and 3 calendar systems.'
        }
      ]
    },
    {
      eyebrow: isFa ? 'اسلاید ۳ از ۳' : 'Slide 3 of 3',
      title: isFa ? 'ابزارهای آرام و خبرنامه اختیاری' : 'Quiet Tools & Optional Feed',
      subtitle: isFa ? 'بدون تبلیغ، بدون ردیاب — همه‌چیز تحت کنترل شماست.' : 'Zero ads, zero trackers — every extra stays tucked away or opt-in.',
      cards: [
        {
          visual: `<div class="tv-row" style="justify-content:center;"><span class="tv-pill">Scratchpad</span><span class="tv-pill accent">UTM</span><span class="tv-pill">Links</span></div><div class="tv-line short" style="margin:0 auto;"></div>`,
          title: isFa ? 'کشوی ابزارها و شیت‌ها' : 'Drawer & Linked Sheets',
          desc: isFa ? 'یادداشت سریع، UTM ساز، لینک‌های پین‌شده و شیت‌های متصل در یک کشو.' : 'Scratchpad, UTM Builder, Pinned Links, and Linked Google Sheets.'
        },
        {
          visual: `<div class="tv-row" style="flex-wrap:wrap;justify-content:center;"><span class="tv-pill accent">Marketing</span><span class="tv-pill">Branding</span><span class="tv-pill">AI</span><span class="tv-pill">Product</span></div>`,
          title: isFa ? 'خبرنامه ۷ دسته (خاموش پیش‌فرض)' : 'Optional 7-Cat Feed',
          desc: isFa ? '۱۸ فید مستقیم معتبر با کش ۴ ساعته؛ فقط در صورت فعال‌سازی نمایش داده می‌شود.' : 'OFF by default. 18 direct feeds, 4h cache, zero ads or tickers.'
        },
        {
          visual: `<div class="tv-row-between"><span class="tv-pill accent">● Update</span><span class="tv-dot" style="background:#D97736"></span></div><div class="tv-line"></div>`,
          title: isFa ? 'اعلان خودکار آپدیت' : 'Auto Update Indicator',
          desc: isFa ? 'بررسی آرام گیت‌هاب هر ۶۰ دقیقه و نمایش خودکار نشان آپدیت جدید.' : 'Checks GitHub every 60m and surfaces a subtle dot when updates ship.'
        }
      ]
    }
  ];
}

function renderTourSlide() {
  const viewport = el('tourSlideViewport');
  if (!viewport) return;
  const isFa = state.lang === 'fa';
  const slides = getTourSlides(isFa);
  const s = slides[tourSlideIndex] || slides[0];

  viewport.innerHTML = `
    <div class="tour-slide-head">
      <div class="tour-eyebrow">${s.eyebrow}</div>
      <h2 class="role-title" style="margin-bottom:4px;">${s.title}</h2>
      <p class="role-subtitle" style="margin-bottom:0;">${s.subtitle}</p>
    </div>
    <div class="tour-grid">
      ${s.cards.map((c) => `
        <div class="tour-mini-card">
          <div class="tour-mini-visual">${c.visual}</div>
          <div class="tour-mini-title">${c.title}</div>
          <div class="tour-mini-desc">${c.desc}</div>
        </div>
      `).join('')}
    </div>
  `;

  document.querySelectorAll('#tourDots .tour-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === tourSlideIndex);
  });
  if (el('tourBackBtn')) el('tourBackBtn').textContent = isFa ? 'بازگشت ←' : '← Back';
  if (el('tourSkipBtn')) el('tourSkipBtn').textContent = isFa ? 'رد کردن معرفی' : 'Skip intro';
  if (el('tourNextBtn')) {
    el('tourNextBtn').textContent = tourSlideIndex === slides.length - 1
      ? (isFa ? 'انتخاب ماژول‌ها ←' : 'Choose modules →')
      : (isFa ? 'بعدی ←' : 'Next →');
  }
}

function showOnboardingStep(step) {
  onboardingStep = step === 'tour' ? 'tour' : (step === 2 ? 2 : 1);
  const s1 = el('onboardingStep1');
  const sTour = el('onboardingTourStep');
  const s2 = el('onboardingStep2');
  const p1 = el('wizardStepPill1');
  const pTour = el('wizardStepPillTour');
  const p2 = el('wizardStepPill2');
  if (s1) s1.classList.toggle('hidden', onboardingStep !== 1);
  if (sTour) sTour.classList.toggle('hidden', onboardingStep !== 'tour');
  if (s2) s2.classList.toggle('hidden', onboardingStep !== 2);
  if (p1) p1.classList.toggle('active', onboardingStep === 1);
  if (pTour) pTour.classList.toggle('active', onboardingStep === 'tour');
  if (p2) p2.classList.toggle('active', onboardingStep === 2);

  const isFa = state.lang === 'fa';
  if (p1) p1.textContent = isFa ? '۱ · نقش' : '1 · Role';
  if (pTour) pTour.textContent = isFa ? '۲ · ویژگی‌ها' : '2 · Highlights';
  if (p2) p2.textContent = isFa ? '۳ · ماژول‌ها' : '3 · Modules';
  if (onboardingStep === 'tour') renderTourSlide();
  if (el('modulesStepTitle')) el('modulesStepTitle').textContent = isFa ? 'داشبوردت را شخصی‌سازی کن' : 'Tailor your dashboard';
  if (el('modulesStepSubtitle')) {
    el('modulesStepSubtitle').textContent = isFa
      ? 'بر اساس نقش شما پیش‌انتخاب شده. قبل از ورود هر ماژولی را خواستی تغییر بده.'
      : 'Pre-selected for your role. Toggle any module on or off before entering pik.';
  }
  if (el('onboardingBackBtn')) el('onboardingBackBtn').textContent = isFa ? 'بازگشت ←' : '← Back';
  if (el('onboardingFinishBtn')) el('onboardingFinishBtn').textContent = isFa ? 'ورود به پیک' : 'Enter pik';
  if (onboardingStep === 2) renderOnboardingModulesGrid();
}

function renderOnboardingModulesGrid() {
  const grid = el('onboardingModulesGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const isFa = state.lang === 'fa';
  const curMods = pendingOnboardingModules || { ...state.widgets };

  ONBOARDING_MODULES.forEach((mod) => {
    const isOn = curMods[mod.key] !== false;
    const card = document.createElement('label');
    card.className = `module-toggle-card${isOn ? ' is-on' : ''}`;
    card.dataset.moduleKey = mod.key;

    const meta = document.createElement('div');
    meta.className = 'module-toggle-meta';
    const title = document.createElement('span');
    title.className = 'module-toggle-title';
    title.textContent = isFa ? mod.labelFa : mod.labelEn;
    const hint = document.createElement('span');
    hint.className = 'module-toggle-hint';
    hint.textContent = isFa ? mod.hintFa : mod.hintEn;
    meta.append(title, hint);

    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.className = 'toggle';
    toggle.checked = isOn;
    toggle.addEventListener('change', (e) => {
      pendingOnboardingModules = { ...(pendingOnboardingModules || state.widgets), [mod.key]: e.target.checked };
      card.classList.toggle('is-on', e.target.checked);
    });

    card.append(meta, toggle);
    grid.appendChild(card);
  });
}

function selectRoleForStep2(roleId) {
  const preset = getRolePreset(roleId);
  if (!preset) return;
  pendingOnboardingRole = preset.id;
  pendingOnboardingModules = { ...state.widgets, ...(preset.defaultModules || {}) };
  tourSlideIndex = 0;
  showOnboardingStep('tour');
}

export function applyRolePreset(roleId, { isOnboarding = false, modulesOverride = null } = {}) {
  const preset = getRolePreset(roleId);
  if (!preset) return false;
  const isFa = state.lang === 'fa';

  state.role = preset.id;
  state.hasPickedRole = true;
  state.dockLinks = preset.dockLinks.map((l) => ({ ...l }));
  state.defaultDrawerTab = preset.defaultDrawerTab === 'utm' ? 'utm' : 'scratchpad';

  if (modulesOverride && typeof modulesOverride === 'object') {
    state.widgets = { ...state.widgets, ...modulesOverride };
  } else if (isOnboarding && preset.defaultModules) {
    state.widgets = { ...state.widgets, ...preset.defaultModules };
  }

  if (!state.countdownLabelEdited && Array.isArray(state.campaigns) && state.campaigns.length > 0) {
    state.campaigns[0].name = isFa ? preset.countdownLabelFa : preset.countdownLabelEn;
  }

  // Only populate starter example tasks on fresh onboarding before any user edits.
  // Switching roles later NEVER overwrites existing tasks, tags, notes, or pinned links.
  if (isOnboarding && !state.tasksEdited) {
    const starter = isFa ? preset.starterTasksFa : preset.starterTasksEn;
    state.tasks = starter.map((item, idx) => ({
      id: `t_role_${preset.id}_${idx}`,
      text: item.text,
      tags: [...item.tags].slice(0, 2),
      note: '',
      done: false
    }));
  }

  persist();
  renderDock();
  renderCampaigns();
  renderTasks();
  if (typeof applyWidgets === 'function') applyWidgets();
  renderDailyFocus();
  switchUtilityTab(state.defaultDrawerTab);
  renderRoleUI();

  if (typeof showToast === 'function') {
    const label = getRoleLabel(preset.id, state.lang);
    showToast(isFa ? `پریست «${label}» اعمال شد` : `Preset applied: ${label}`);
  }
  return true;
}

function openRolePicker() {
  const overlay = el('rolePickerOverlay');
  if (!overlay) return;
  pendingOnboardingRole = state.role || null;
  pendingOnboardingModules = { ...state.widgets };
  renderRoleUI();
  showOnboardingStep(1);
  overlay.classList.remove('hidden', 'is-leaving');
}

function closeRolePicker() {
  const overlay = el('rolePickerOverlay');
  if (!overlay || overlay.classList.contains('hidden')) return;
  overlay.classList.add('is-leaving');
  setTimeout(() => {
    overlay.classList.add('hidden');
    overlay.classList.remove('is-leaving');
  }, 300);
}

function bindRolePickerEvents() {
  // Re-wire Step 1 role picker clicks to advance to Step 2

  el('rolePickerSkipBtn')?.addEventListener('click', () => {
    state.hasPickedRole = true;
    persist();
    closeRolePicker();
  });
  el('onboardingBackBtn')?.addEventListener('click', () => { tourSlideIndex = 2; showOnboardingStep('tour'); });
  el('onboardingFinishBtn')?.addEventListener('click', () => {
    const roleId = pendingOnboardingRole || state.role || 'other';
    const isFresh = !state.hasPickedRole && !state.tasksEdited;
    applyRolePreset(roleId, { isOnboarding: isFresh, modulesOverride: pendingOnboardingModules });
    closeRolePicker();
  });
  el('tourBackBtn')?.addEventListener('click', () => {
    if (tourSlideIndex > 0) {
      tourSlideIndex--;
      renderTourSlide();
    } else {
      showOnboardingStep(1);
    }
  });
  el('tourSkipBtn')?.addEventListener('click', () => showOnboardingStep(2));
  el('tourNextBtn')?.addEventListener('click', () => {
    if (tourSlideIndex < 2) {
      tourSlideIndex++;
      renderTourSlide();
    } else {
      showOnboardingStep(2);
    }
  });
  document.querySelectorAll('#tourDots .tour-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      tourSlideIndex = Number(dot.dataset.slide) || 0;
      renderTourSlide();
    });
  });
  document.addEventListener('keydown', (e) => {
    const overlay = el('rolePickerOverlay');
    if (!overlay || overlay.classList.contains('hidden') || onboardingStep !== 'tour') return;
    if (e.key === 'ArrowRight') {
      if (tourSlideIndex < 2) { tourSlideIndex++; renderTourSlide(); }
      else showOnboardingStep(2);
    } else if (e.key === 'ArrowLeft') {
      if (tourSlideIndex > 0) { tourSlideIndex--; renderTourSlide(); }
      else showOnboardingStep(1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (tourSlideIndex < 2) { tourSlideIndex++; renderTourSlide(); }
      else showOnboardingStep(2);
    }
  });
  el('openOnboardingWizardBtn')?.addEventListener('click', () => {
    if (typeof closeDrawers === 'function') closeDrawers();
    openRolePicker();
  });
  renderRoleUI();
}

// Expose harmless hooks for interactive QA / preview inspection
window.__pikDebug = {
  applyRolePreset,
  openRolePicker,
  closeRolePicker,
  showOnboardingStep,
  selectRoleForStep2,
  switchUtilityTab,
  getState: () => state
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindRolePickerEvents);
} else {
  bindRolePickerEvents();
}


/* ==========================================================================
   v3.4 — Smart Google Calendar Diagnostics, Daily Focus & Tag Manager
   ========================================================================== */
function formatGcalDiagnostic(errCode, status, detail, isFa) {
  if (errCode === 'public_url') {
    return isFa
      ? 'این لینک Public است. لطفاً «Secret address in iCal format» (دارای /private-/) را کپی کنید.'
      : "That's the Public URL. Copy the Secret address in iCal format (contains /private-/) instead.";
  }
  if (errCode === 'web_page_url') {
    return isFa
      ? 'این لینک صفحه وب تقویم است. لینک Secret iCal که به basic.ics ختم می‌شود را وارد کنید.'
      : 'Use the Secret address in iCal format ending in basic.ics, not the web page URL.';
  }
  if (errCode === 'invalid_host') {
    return isFa
      ? 'لطفاً لینک معتبر Secret iCal مربوط به calendar.google.com وارد کنید.'
      : 'Please paste a valid Google Calendar Secret iCal URL (calendar.google.com).';
  }
  if (errCode === 'invalid_ics') {
    return isFa
      ? 'این لینک فایل .ics معتبر برنگرداند. مطمئن شوید به basic.ics ختم می‌شود.'
      : "That link didn't return an .ics calendar feed. Make sure it ends in basic.ics.";
  }
  if (errCode === 'http') {
    return isFa
      ? `گوگل کلندر کد خطای HTTP ${status} برگرداند. فعال بودن لینک مخفی را بررسی کنید.`
      : `Google Calendar returned HTTP ${status}. Check that the secret link is still active.`;
  }
  if (errCode === 'timeout' || detail === 'timeout') {
    return isFa
      ? 'زمان درخواست تمام شد (۱۵ ثانیه). اینترنت یا VPN را بررسی کنید.'
      : 'Request timed out (15s). Check your connection or VPN.';
  }
  return isFa
    ? 'خطای شبکه یا دسترسی — در chrome://extensions دکمه Reload (↻) را بزنید.'
    : 'Network or permission error — try clicking Reload (↻) in chrome://extensions.';
}

let dailyFocusInterval = null;

function ensureDailyFocusState() {
  const today = todayDateStr();
  const raw = state.dailyFocus && typeof state.dailyFocus === 'object' ? state.dailyFocus : {};
  const existingDate = raw.dateKey || raw.date || today;
  if (existingDate !== today) {
    state.dailyFocus = {
      date: today,
      dateKey: today,
      text: '',
      durationMin: [30, 60, 90].includes(Number(raw.durationMin)) ? Number(raw.durationMin) : 30,
      startedAt: null,
      endsAt: null,
      pausedRemainingSec: ([30, 60, 90].includes(Number(raw.durationMin)) ? Number(raw.durationMin) : 30) * 60,
      running: false
    };
  } else {
    const dur = [30, 60, 90].includes(Number(raw.durationMin)) ? Number(raw.durationMin) : 30;
    state.dailyFocus = {
      date: today,
      dateKey: today,
      text: typeof raw.text === 'string' ? raw.text : '',
      durationMin: dur,
      startedAt: typeof raw.startedAt === 'number' ? raw.startedAt : null,
      endsAt: raw.running && typeof raw.endsAt === 'number' ? raw.endsAt : null,
      pausedRemainingSec: typeof raw.pausedRemainingSec === 'number' ? Math.max(0, Math.min(dur * 60, raw.pausedRemainingSec)) : dur * 60,
      running: Boolean(raw.running && typeof raw.endsAt === 'number')
    };
  }
  return state.dailyFocus;
}

function getDailyFocusRemainingSec(df) {
  if (df.running && df.endsAt) {
    return Math.max(0, Math.ceil((df.endsAt - Date.now()) / 1000));
  }
  return Math.max(0, Math.round(df.pausedRemainingSec));
}

function formatFocusClock(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function renderDailyFocus() {
  const wrap = el('dailyFocusWrap');
  const input = el('dailyFocusInput');
  if (!wrap || !input) return;

  const isFa = state.lang === 'fa';
  const visible = !state.widgets || state.widgets.dailyFocus !== false;
  wrap.classList.toggle('hidden', !visible);

  const df = ensureDailyFocusState();
  const totalSec = df.durationMin * 60;
  const remainingSec = getDailyFocusRemainingSec(df);

  if (df.running && remainingSec <= 0) {
    df.running = false;
    df.endsAt = null;
    df.pausedRemainingSec = 0;
    persist();
  }

  const isDone = remainingSec <= 0;
  const ratio = totalSec > 0 ? Math.max(0, Math.min(100, (remainingSec / totalSec) * 100)) : 0;
  const isWarning = !isDone && df.running && ratio <= 15;

  wrap.classList.toggle('is-running', df.running);
  wrap.classList.toggle('is-warning', isWarning);
  wrap.classList.toggle('is-done', isDone);

  if (el('dailyFocusLabel')) {
    el('dailyFocusLabel').textContent = isDone
      ? (isFa ? 'تمام شد!' : 'DONE!')
      : (isFa ? 'فوکوس امروز' : 'DAILY FOCUS');
  }
  if (el('lblWDailyFocus')) {
    el('lblWDailyFocus').textContent = isFa ? 'تسک فوکوس روزانه' : 'Daily Focus Timer';
  }
  input.placeholder = isFa ? 'تسک فوکوس الانت چیه؟' : 'What’s your one focus task right now?';
  if (document.activeElement !== input) {
    input.value = df.text || '';
  }

  wrap.querySelectorAll('.df-dur-btn').forEach((btn) => {
    const mins = Number(btn.dataset.min);
    btn.classList.toggle('active', mins === df.durationMin);
    btn.textContent = isFa ? `${mins.toLocaleString('fa-IR')}د` : `${mins}m`;
  });

  const timeEl = el('dailyFocusTime');
  if (timeEl) {
    timeEl.textContent = isDone ? (isFa ? 'تمام!' : 'Done!') : formatFocusClock(remainingSec);
  }

  const toggleBtn = el('dailyFocusToggleBtn');
  if (toggleBtn) {
    if (df.running) {
      toggleBtn.textContent = isFa ? 'توقف' : 'Pause';
    } else if (isDone) {
      toggleBtn.textContent = isFa ? 'شروع مجدد' : 'Restart';
    } else {
      toggleBtn.textContent = isFa ? 'شروع' : 'Start';
    }
  }

  const barEl = el('dailyFocusBar');
  if (barEl) {
    barEl.style.width = `${ratio.toFixed(2)}%`;
  }

  if (df.running && !dailyFocusInterval) {
    dailyFocusInterval = window.setInterval(renderDailyFocus, 500);
  } else if (!df.running && dailyFocusInterval) {
    window.clearInterval(dailyFocusInterval);
    dailyFocusInterval = null;
  }
}

function bindDailyFocusEvents() {
  const wrap = el('dailyFocusWrap');
  const input = el('dailyFocusInput');
  if (input) {
    input.addEventListener('input', (e) => {
      const df = ensureDailyFocusState();
      df.text = e.target.value;
      persist();
    });
  }

  wrap?.querySelectorAll('.df-dur-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.min);
      if (![30, 60, 90].includes(mins)) return;
      const df = ensureDailyFocusState();
      df.durationMin = mins;
      df.running = false;
      df.startedAt = null;
      df.endsAt = null;
      df.pausedRemainingSec = mins * 60;
      persist();
      renderDailyFocus();
    });
  });

  el('dailyFocusToggleBtn')?.addEventListener('click', () => {
    const df = ensureDailyFocusState();
    const totalSec = df.durationMin * 60;
    if (df.running) {
      df.pausedRemainingSec = getDailyFocusRemainingSec(df);
      df.running = false;
      df.endsAt = null;
    } else {
      let rem = getDailyFocusRemainingSec(df);
      if (rem <= 0) rem = totalSec;
      df.running = true;
      df.startedAt = Date.now();
      df.endsAt = Date.now() + rem * 1000;
      df.pausedRemainingSec = rem;
    }
    persist();
    renderDailyFocus();
  });

  el('dailyFocusResetBtn')?.addEventListener('click', () => {
    const df = ensureDailyFocusState();
    df.running = false;
    df.startedAt = null;
    df.endsAt = null;
    df.pausedRemainingSec = df.durationMin * 60;
    persist();
    renderDailyFocus();
  });

  renderDailyFocus();
}

let editingTagOldName = null;
let selectedTagColor = TAG_PALETTE[2];

function syncTagColorControls(hex) {
  const clean = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex.toUpperCase() : '#D97736';
  selectedTagColor = clean;
  if (el('tagCustomColorInput')) el('tagCustomColorInput').value = clean;
  if (el('tagColorHex')) el('tagColorHex').textContent = clean;
}

function renderTagPalette() {
  const wrap = el('tagPaletteSwatches');
  if (!wrap) return;
  wrap.innerHTML = '';
  TAG_PALETTE.forEach((hex) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'tag-swatch' + (selectedTagColor.toLowerCase() === hex.toLowerCase() ? ' active' : '');
    sw.style.background = hex;
    sw.title = hex;
    sw.setAttribute('aria-label', hex);
    sw.addEventListener('click', () => {
      syncTagColorControls(hex);
      renderTagPalette();
    });
    wrap.appendChild(sw);
  });
}

function renderTagManagerList() {
  const list = el('tagManagerList');
  if (!list) return;
  list.innerHTML = '';
  const isFa = state.lang === 'fa';
  const tags = getCustomTags();

  if (el('tagModalTitle')) el('tagModalTitle').textContent = isFa ? 'مدیریت تگ‌ها' : 'Manage Tags';
  if (el('tagModalHint')) el('tagModalHint').textContent = isFa ? 'افزودن، ویرایش رنگ یا حذف تگ. حداکثر ۲ تگ روی هر تسک.' : 'Add, recolor, or delete tags. Up to 2 tags per task.';
  if (el('tagFormTitle')) el('tagFormTitle').textContent = editingTagOldName ? (isFa ? 'ویرایش تگ' : 'Edit Tag') : (isFa ? 'تگ جدید' : 'New Tag');
  if (el('tagNameInput')) el('tagNameInput').placeholder = isFa ? 'نام تگ (مثلاً کمپین)' : 'Tag name (e.g. Launch)';
  if (el('manageTagsLabel')) el('manageTagsLabel').textContent = isFa ? 'تگ‌ها' : 'Manage tags';

  if (tags.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'tag-empty-msg';
    empty.textContent = isFa ? 'هنوز تگی ندارید. اولین تگ خود را پایین اضافه کنید.' : 'No tags yet. Add your first tag below.';
    list.appendChild(empty);
    return;
  }

  tags.forEach((tag) => {
    const row = document.createElement('div');
    row.className = 'tag-manager-row';
    const info = document.createElement('div');
    info.className = 'tag-manager-info';
    const pill = document.createElement('span');
    pill.className = 'tag-manager-pill';
    applyTagPillColor(pill, tag.color);
    const dot = document.createElement('span');
    dot.className = 'tag-dot';
    dot.style.background = tag.color;
    const name = document.createElement('span');
    name.textContent = tag.name;
    pill.append(dot, name);
    info.appendChild(pill);

    const actions = document.createElement('div');
    actions.className = 'tag-manager-actions';
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'tag-action-btn';
    editBtn.textContent = isFa ? 'ویرایش' : 'Edit';
    editBtn.addEventListener('click', () => {
      editingTagOldName = tag.name;
      syncTagColorControls(tag.color);
      if (el('tagNameInput')) {
        el('tagNameInput').value = tag.name;
        el('tagNameInput').focus();
      }
      if (el('tagFormTitle')) el('tagFormTitle').textContent = isFa ? 'ویرایش تگ' : 'Edit Tag';
      if (el('tagSaveBtn')) el('tagSaveBtn').textContent = isFa ? 'ذخیره تغییرات' : 'Save changes';
      el('tagCancelEditBtn')?.classList.remove('hidden');
      renderTagPalette();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'tag-action-btn is-delete';
    delBtn.textContent = isFa ? 'حذف' : 'Delete';
    delBtn.addEventListener('click', () => {
      state.customTags = getCustomTags().filter((t) => t.name !== tag.name);
      state.tasks.forEach((task) => {
        if (Array.isArray(task.tags)) task.tags = task.tags.filter((x) => x !== tag.name);
      });
      if (activeFilter === tag.name) activeFilter = 'ALL';
      if (editingTagOldName === tag.name) resetTagForm();
      persist();
      renderTagManagerList();
      renderTasks();
      showToast(isFa ? 'تگ حذف شد.' : `Deleted "${tag.name}"`);
    });
    actions.append(editBtn, delBtn);
    row.append(info, actions);
    list.appendChild(row);
  });
}

function resetTagForm() {
  editingTagOldName = null;
  syncTagColorControls(TAG_PALETTE[2]);
  if (el('tagNameInput')) el('tagNameInput').value = '';
  if (el('tagFormTitle')) el('tagFormTitle').textContent = state.lang === 'fa' ? 'تگ جدید' : 'New Tag';
  if (el('tagSaveBtn')) el('tagSaveBtn').textContent = state.lang === 'fa' ? 'افزودن تگ' : 'Add tag';
  if (el('tagCancelEditBtn')) {
    el('tagCancelEditBtn').textContent = state.lang === 'fa' ? 'انصراف' : 'Cancel';
    el('tagCancelEditBtn').classList.add('hidden');
  }
  renderTagPalette();
}

function bindTagManagerEvents() {
  const modal = el('tagManagerModal');
  el('manageTagsBtn')?.addEventListener('click', () => {
    resetTagForm();
    renderTagManagerList();
    modal?.classList.remove('hidden');
  });
  el('closeTagModalBtn')?.addEventListener('click', () => modal?.classList.add('hidden'));
  el('tagCancelEditBtn')?.addEventListener('click', resetTagForm);
  el('tagCustomColorInput')?.addEventListener('input', (e) => {
    syncTagColorControls(e.target.value);
    renderTagPalette();
  });
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
    }
  });
  el('tagCreateForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const isFa = state.lang === 'fa';
    const name = (el('tagNameInput')?.value || '').trim().slice(0, 20);
    if (!name) return;
    const tags = getCustomTags();
    if (editingTagOldName) {
      const target = tags.find((t) => t.name === editingTagOldName);
      if (target) {
        const oldName = target.name;
        const clash = tags.some((t) => t !== target && t.name.toLowerCase() === name.toLowerCase());
        if (clash) {
          showToast(isFa ? 'این نام تگ قبلاً وجود دارد.' : 'A tag with that name already exists.');
          return;
        }
        target.name = name;
        target.color = selectedTagColor;
        state.tasks.forEach((task) => {
          if (Array.isArray(task.tags)) {
            task.tags = task.tags.map((x) => (x === oldName ? name : x));
          }
        });
        if (activeFilter === oldName) activeFilter = name;
        showToast(isFa ? 'تگ به‌روزرسانی شد.' : `Updated "${name}"`);
      }
    } else {
      if (tags.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
        showToast(isFa ? 'این تگ قبلاً اضافه شده.' : 'That tag already exists.');
        return;
      }
      tags.push({ name, color: selectedTagColor });
      showToast(isFa ? 'تگ اضافه شد.' : `Added "${name}"`);
    }
    state.customTags = tags;
    persist();
    resetTagForm();
    renderTagManagerList();
    renderTasks();
  });
}

function initV34() {
  bindDailyFocusEvents();
  bindTagManagerEvents();
  renderTasks();
  if (el('manageTagsLabel')) el('manageTagsLabel').textContent = state.lang === 'fa' ? 'تگ‌ها' : 'Manage tags';
}

if (typeof window !== 'undefined' && window.__pikDebug) {
  window.__pikDebug.renderDailyFocus = renderDailyFocus;
  window.__pikDebug.formatGcalDiagnostic = formatGcalDiagnostic;
  window.__pikDebug.renderTasks = renderTasks;
  window.__pikDebug.renderTagManagerList = renderTagManagerList;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initV34);
} else {
  initV34();
}


/* ==========================================================================
   v3.5 — Pinned Quick Links (Drawer Tab) & Optional Deadline Notifications
   ========================================================================== */
let editingPinnedLinkId = null;

function normalizeQuickUrl(raw) {
  const s = (raw || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
}

function getHostnameLabel(urlStr) {
  try {
    return new URL(urlStr).hostname.replace(/^www\./, '');
  } catch {
    return urlStr;
  }
}

function renderPinnedLinks() {
  const list = el('pinnedLinksList');
  if (!list) return;
  const isFa = state.lang === 'fa';
  if (el('tabLinks')) el('tabLinks').textContent = isFa ? 'لینک‌ها' : 'Links';
  if (el('linksPanelHint')) {
    el('linksPanelHint').textContent = isFa
      ? 'لینک‌های موقت کمپین، داک یا لوم را اینجا نگه دارید تا تب جدید شلوغ نشود.'
      : 'Save temporary campaign docs, Looms, or dashboards without cluttering your New Tab.';
  }
  if (el('pinnedLinkTitle')) el('pinnedLinkTitle').placeholder = isFa ? 'عنوان لینک (مثلاً بریف کمپین)' : 'Link title (e.g. Q1 Brief Doc)';
  if (el('pinnedLinkNote')) el('pinnedLinkNote').placeholder = isFa ? 'یادداشت یا تگ کوتاه (اختیاری)' : 'Tiny note or tag (optional)';

  if (!Array.isArray(state.pinnedLinks)) state.pinnedLinks = [];
  list.innerHTML = '';

  if (state.pinnedLinks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'pinned-links-empty';
    empty.textContent = isFa ? 'هنوز لینکی پین نشده.' : 'No pinned links yet.';
    list.appendChild(empty);
    return;
  }

  state.pinnedLinks.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'pinned-link-card';

    const main = document.createElement('div');
    main.className = 'pinned-link-main';

    const anchor = document.createElement('a');
    anchor.className = 'pinned-link-anchor';
    anchor.href = item.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = `${item.title} ↗`;

    const domain = document.createElement('span');
    domain.className = 'pinned-link-domain';
    domain.textContent = getHostnameLabel(item.url);

    main.append(anchor, domain);
    if (item.note) {
      const note = document.createElement('span');
      note.className = 'pinned-link-note';
      note.textContent = item.note;
      main.appendChild(note);
    }

    const actions = document.createElement('div');
    actions.className = 'pinned-link-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'tag-action-btn';
    editBtn.textContent = isFa ? 'ویرایش' : 'Edit';
    editBtn.addEventListener('click', () => {
      editingPinnedLinkId = item.id;
      if (el('pinnedLinkTitle')) el('pinnedLinkTitle').value = item.title;
      if (el('pinnedLinkUrl')) el('pinnedLinkUrl').value = item.url;
      if (el('pinnedLinkNote')) el('pinnedLinkNote').value = item.note || '';
      if (el('pinnedLinkSaveBtn')) el('pinnedLinkSaveBtn').textContent = isFa ? 'ذخیره' : 'Save';
      el('pinnedLinkCancelBtn')?.classList.remove('hidden');
      el('pinnedLinkTitle')?.focus();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'tag-action-btn is-delete';
    delBtn.textContent = isFa ? 'حذف' : 'Delete';
    delBtn.addEventListener('click', () => {
      state.pinnedLinks = state.pinnedLinks.filter((x) => x.id !== item.id);
      if (editingPinnedLinkId === item.id) resetPinnedLinkForm();
      persist();
      renderPinnedLinks();
      showToast(isFa ? 'لینک حذف شد.' : 'Link removed');
    });

    actions.append(editBtn, delBtn);
    card.append(main, actions);
    list.appendChild(card);
  });
}

function resetPinnedLinkForm() {
  editingPinnedLinkId = null;
  if (el('pinnedLinkTitle')) el('pinnedLinkTitle').value = '';
  if (el('pinnedLinkUrl')) el('pinnedLinkUrl').value = '';
  if (el('pinnedLinkNote')) el('pinnedLinkNote').value = '';
  if (el('pinnedLinkSaveBtn')) el('pinnedLinkSaveBtn').textContent = state.lang === 'fa' ? 'پین کردن لینک' : 'Pin link';
  el('pinnedLinkCancelBtn')?.classList.add('hidden');
}

function bindPinnedLinksEvents() {
  el('pinnedLinkForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const isFa = state.lang === 'fa';
    const title = (el('pinnedLinkTitle')?.value || '').trim().slice(0, 60);
    const url = normalizeQuickUrl(el('pinnedLinkUrl')?.value || '');
    const note = (el('pinnedLinkNote')?.value || '').trim().slice(0, 80);
    if (!title || !url) return;
    try {
      new URL(url);
    } catch {
      showToast(isFa ? 'آدرس لینک معتبر نیست.' : 'Please enter a valid URL.');
      return;
    }
    if (!Array.isArray(state.pinnedLinks)) state.pinnedLinks = [];
    if (editingPinnedLinkId) {
      const target = state.pinnedLinks.find((x) => x.id === editingPinnedLinkId);
      if (target) {
        target.title = title;
        target.url = url;
        target.note = note;
      }
      showToast(isFa ? 'لینک به‌روزرسانی شد.' : 'Link updated');
    } else {
      state.pinnedLinks.unshift({
        id: `lnk_${Date.now()}`,
        title,
        url,
        note,
        createdAt: Date.now()
      });
      showToast(isFa ? 'لینک پین شد.' : 'Link pinned');
    }
    persist();
    resetPinnedLinkForm();
    renderPinnedLinks();
  });
  el('pinnedLinkCancelBtn')?.addEventListener('click', resetPinnedLinkForm);
  renderPinnedLinks();
}

function dispatchPikNotification(title, message) {
  if (typeof chrome !== 'undefined' && chrome.notifications && chrome.notifications.create) {
    chrome.notifications.create(`pik_${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icon128.png',
      title,
      message,
      priority: 1
    });
    return true;
  }
  showToast(`${title} — ${message}`);
  return false;
}

function maybeSendDailyDeadlineNotification() {
  if (!state.notificationsEnabled) return;
  const today = todayDateStr();
  if (state.lastNotifiedDate === today) return;

  let overdue = 0;
  let dueToday = 0;
  (state.tasks || []).forEach((task) => {
    if (task.done || !task.dueDate) return;
    const meta = getDueMeta(task.dueDate);
    if (!meta) return;
    if (meta.state === 'overdue') overdue++;
    else if (meta.state === 'today') dueToday++;
  });
  if (overdue === 0 && dueToday === 0) return;

  const isFa = state.lang === 'fa';
  const parts = [];
  if (overdue > 0) parts.push(isFa ? `${overdue} تسک عقب‌افتاده` : `${overdue} overdue`);
  if (dueToday > 0) parts.push(isFa ? `${dueToday} تسک برای امروز` : `${dueToday} due today`);

  dispatchPikNotification(
    isFa ? 'یادآوری ددلاین تسک‌ها' : 'pik — Task Deadlines',
    parts.join(' · ')
  );
  state.lastNotifiedDate = today;
  persist();
}

function bindNotificationEvents() {
  const toggle = el('notifToggle');
  const testBtn = el('notifTestBtn');
  const isFa = state.lang === 'fa';

  if (el('lblNotifTitle')) el('lblNotifTitle').textContent = isFa ? 'اعلان‌ها' : 'Notifications';
  if (el('lblNotifToggle')) el('lblNotifToggle').textContent = isFa ? 'اعلان ددلاین تسک‌ها' : 'Task deadline notifications';
  if (el('notifHint')) {
    el('notifHint').textContent = isFa
      ? 'حداکثر روزی یک‌بار در صورت وجود تسک عقب‌افتاده یا سررسید امروز به آرامی اطلاع می‌دهد.'
      : 'Gently notifies at most once per day if any incomplete task is overdue or due today.';
  }
  if (testBtn) testBtn.textContent = isFa ? 'ارسال تست' : 'Send test';

  if (toggle) {
    toggle.checked = Boolean(state.notificationsEnabled);
    toggle.addEventListener('change', (e) => {
      state.notificationsEnabled = e.target.checked;
      persist();
      if (state.notificationsEnabled) {
        showToast(isFa ? 'اعلان ددلاین تسک‌ها فعال شد.' : 'Deadline notifications enabled');
        maybeSendDailyDeadlineNotification();
      }
    });
  }

  testBtn?.addEventListener('click', () => {
    dispatchPikNotification(
      isFa ? 'پیک — اعلان تستی' : 'pik — Test Notification',
      isFa ? 'اعلان ددلاین تسک‌ها آماده است.' : 'Daily task deadline reminders are ready.'
    );
  });

  maybeSendDailyDeadlineNotification();
}

function initV35() {
  bindPinnedLinksEvents();
  bindNotificationEvents();
  if (window.__pikDebug) {
    window.__pikDebug.renderPinnedLinks = renderPinnedLinks;
    window.__pikDebug.maybeSendDailyDeadlineNotification = maybeSendDailyDeadlineNotification;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initV35);
} else {
  initV35();
}


/* ==========================================================================
   v3.6 — Optional Marketing/Branding/AI Feed + Constrained Layout Editor
   ========================================================================== */
const HEADLINE_CACHE_KEY = 'pik_headline_cache_v2';
const HEADLINE_TTL_MS = 4 * 60 * 60 * 1000; // 4-hour auto-refresh TTL

const HEADLINE_CATEGORIES = [
  'ALL', 'Marketing', 'Branding', 'AI', 'Product Design', 'Vibe Coding', 'Graphic Design', 'Product'
];

const HEADLINE_CAT_LABELS_FA = {
  ALL: 'همه',
  Marketing: 'بازاریابی',
  Branding: 'برندینگ',
  AI: 'AI',
  'Product Design': 'پروداکت دیزاین',
  'Vibe Coding': 'وایب کدینگ',
  'Graphic Design': 'گرافیک دیزاین',
  Product: 'پروداکت'
};

// 18 verified direct XML RSS/Atom feeds (200 OK verified across all 7 categories)
const HEADLINE_FEEDS = [
  // Marketing
  { category: 'Marketing', source: 'HubSpot Marketing', rss: 'https://blog.hubspot.com/marketing/rss.xml' },
  { category: 'Marketing', source: 'Search Engine Land', rss: 'https://searchengineland.com/feed' },
  // Branding
  { category: 'Branding', source: 'Brand New', rss: 'https://www.underconsideration.com/brandnew/atom.xml' },
  { category: 'Branding', source: 'BP&O', rss: 'https://bpando.org/feed/' },
  { category: 'Branding', source: 'Logo Design Love', rss: 'https://www.logodesignlove.com/feed' },
  // AI
  { category: 'AI', source: 'TechCrunch AI', rss: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { category: 'AI', source: 'The Verge AI', rss: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
  { category: 'AI', source: 'MIT Tech Review AI', rss: 'https://www.technologyreview.com/topic/artificial-intelligence/feed' },
  // Product Design
  { category: 'Product Design', source: 'NN/g', rss: 'https://www.nngroup.com/feed/rss/' },
  { category: 'Product Design', source: 'Smashing Magazine', rss: 'https://www.smashingmagazine.com/feed/' },
  { category: 'Product Design', source: 'UX Collective', rss: 'https://uxdesign.cc/feed' },
  // Vibe Coding
  { category: 'Vibe Coding', source: 'Simon Willison', rss: 'https://simonwillison.net/atom/everything/' },
  { category: 'Vibe Coding', source: 'Latent Space', rss: 'https://www.latent.space/feed' },
  // Graphic Design
  { category: 'Graphic Design', source: 'Abduzeedo', rss: 'https://abduzeedo.com/rss.xml' },
  { category: 'Graphic Design', source: 'Designboom', rss: 'https://www.designboom.com/design/feed/' },
  { category: 'Graphic Design', source: 'Colossal', rss: 'https://www.thisiscolossal.com/feed/' },
  // Product
  { category: 'Product', source: "Lenny's Newsletter", rss: 'https://www.lennysnewsletter.com/feed' },
  { category: 'Product', source: 'Product Talk', rss: 'https://www.producttalk.org/feed/' }
];

// 14 curated offline fallback headlines (2 per category across all 7 categories)
const FALLBACK_HEADLINES = [
  { category: 'Marketing', source: 'Search Engine Land', title: 'How zero-click SERPs are shifting B2B content attribution models', url: 'https://searchengineland.com/', age: '2h ago' },
  { category: 'Marketing', source: 'HubSpot Marketing', title: 'Retention cohorts beat raw CTR: 4 newsletter benchmarks to watch', url: 'https://blog.hubspot.com/marketing', age: '6h ago' },
  { category: 'Branding', source: 'Brand New', title: 'Minimalist typographic wordmarks outperform complex emblems on mobile', url: 'https://www.underconsideration.com/brandnew/', age: '3h ago' },
  { category: 'Branding', source: 'BP&O', title: 'Tactile packaging systems and restrained ink palettes for modern retail', url: 'https://bpando.org/', age: '7h ago' },
  { category: 'AI', source: 'The Verge AI', title: 'Lightweight creative copilots speed up short-form campaign versioning', url: 'https://www.theverge.com/ai-artificial-intelligence', age: '1h ago' },
  { category: 'AI', source: 'MIT Tech Review AI', title: 'Practical workflows for pairing art direction with generative storyboards', url: 'https://www.technologyreview.com/topic/artificial-intelligence/', age: '5h ago' },
  { category: 'Product Design', source: 'NN/g', title: 'Reducing cognitive load in multi-step onboarding without losing flexibility', url: 'https://www.nngroup.com/', age: '4h ago' },
  { category: 'Product Design', source: 'UX Collective', title: 'Designing calm dark-mode hierarchies that stay legible all day', url: 'https://uxdesign.cc/', age: '8h ago' },
  { category: 'Vibe Coding', source: 'Simon Willison', title: 'Small, single-file HTML tools you can prototype and ship in an afternoon', url: 'https://simonwillison.net/', age: '2h ago' },
  { category: 'Vibe Coding', source: 'Latent Space', title: 'Patterns for reliable agentic coding loops and automated UI checks', url: 'https://www.latent.space/', age: '9h ago' },
  { category: 'Graphic Design', source: 'Abduzeedo', title: 'Swiss grid posters meet kinetic digital type for contemporary brands', url: 'https://abduzeedo.com/', age: '3h ago' },
  { category: 'Graphic Design', source: 'Designboom', title: 'Editorial publication systems built around generous negative space', url: 'https://www.designboom.com/design/', age: '10h ago' },
  { category: 'Product', source: "Lenny's Newsletter", title: 'Activation metrics that actually predict long-term weekly retention', url: 'https://www.lennysnewsletter.com/', age: '4h ago' },
  { category: 'Product', source: 'Product Talk', title: 'Continuous discovery habits for small, high-velocity product teams', url: 'https://www.producttalk.org/', age: '11h ago' }
];

let cachedHeadlines = null;
let cachedHeadlinesMeta = '';
let cachedHeadlinesFetchedAt = 0;

function catBadgeClass(cat) {
  return `hf-badge is-${String(cat || '').replace(/\s+/g, '-')}`;
}

function loadHeadlineCache() {
  try {
    const raw = localStorage.getItem(HEADLINE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) return parsed;
  } catch (_) {}
  return null;
}

function saveHeadlineCache(items, sourceLabel) {
  const now = Date.now();
  cachedHeadlinesFetchedAt = now;
  try {
    localStorage.setItem(HEADLINE_CACHE_KEY, JSON.stringify({
      items,
      sourceLabel,
      fetchedAt: now
    }));
  } catch (_) {}
}

function isCleanHeadlineTitle(title) {
  const t = String(title || '').replace(/\s+/g, ' ').trim();
  return t.length >= 15;
}

function parseRssOrAtomXml(xmlText, feed) {
  const out = [];
  if (!xmlText || typeof DOMParser === 'undefined') return out;
  try {
    const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
    const items = Array.from(doc.querySelectorAll('item, entry'));
    for (const node of items) {
      if (out.length >= 3) break;
      const title = (node.querySelector('title')?.textContent || '').replace(/\s+/g, ' ').trim();
      let link = (node.querySelector('link')?.textContent || '').trim();
      if (!link) link = (node.querySelector('link')?.getAttribute('href') || '').trim();
      if (isCleanHeadlineTitle(title) && /^https?:\/\//i.test(link)) {
        out.push({
          category: feed.category,
          source: feed.source,
          title,
          url: link,
          age: 'Live'
        });
      }
    }
  } catch (_) {}
  return out;
}

async function fetchSingleFeed(feed) {
  // 1. Direct RSS/Atom XML fetch (works natively inside Chrome extension host_permissions)
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    const res = await fetch(feed.rss, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const xml = await res.text();
      const parsed = parseRssOrAtomXml(xml, feed);
      if (parsed.length > 0) return parsed;
    }
  } catch (_) {}
  // 2. Polite fallback via rss2json proxy if direct XML fails
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.rss)}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const entries = Array.isArray(data.items) ? data.items : [];
      return entries
        .filter((it) => it && isCleanHeadlineTitle(it.title) && /^https?:\/\//i.test(String(it.link || '')))
        .slice(0, 3)
        .map((it) => ({
          category: feed.category,
          source: feed.source,
          title: String(it.title).replace(/\s+/g, ' ').trim(),
          url: String(it.link),
          age: 'Live'
        }));
    }
  } catch (_) {}
  return [];
}

async function fetchLiveHeadlines() {
  const btn = el('hfRefreshBtn');
  btn?.classList.add('spinning');
  const results = [];
  // Fetch in calm parallel batches of 4
  for (let i = 0; i < HEADLINE_FEEDS.length; i += 4) {
    const batch = HEADLINE_FEEDS.slice(i, i + 4);
    const settled = await Promise.all(batch.map((f) => fetchSingleFeed(f)));
    settled.forEach((arr) => results.push(...arr));
  }
  btn?.classList.remove('spinning');
  const isFa = state.lang === 'fa';
  if (results.length > 0) {
    cachedHeadlines = results;
    cachedHeadlinesMeta = isFa ? `${results.length} تیتر زنده · کش ۴ ساعته` : `${results.length} live · 4h cache`;
    saveHeadlineCache(results, cachedHeadlinesMeta);
  } else {
    cachedHeadlines = FALLBACK_HEADLINES;
    cachedHeadlinesMeta = isFa ? '۱۴ تیتر آفلاین · ۷ دسته' : '14 curated · 7 categories';
  }
  renderHeadlineFeed(false);
}

function getBalancedMix(items, maxTotal = 14) {
  const clean = (items || []).filter((it) => it && isCleanHeadlineTitle(it.title));
  const buckets = new Map();
  clean.forEach((it) => {
    if (!buckets.has(it.category)) buckets.set(it.category, []);
    buckets.get(it.category).push(it);
  });
  // Inside each category, reorder so distinct sources rotate instead of clustering
  for (const [cat, arr] of buckets.entries()) {
    const bySource = new Map();
    arr.forEach((it) => {
      const k = it.source || 'Unknown';
      if (!bySource.has(k)) bySource.set(k, []);
      bySource.get(k).push(it);
    });
    const interleaved = [];
    let sRound = 0;
    while (interleaved.length < arr.length) {
      let added = false;
      for (const sArr of bySource.values()) {
        if (sArr[sRound]) {
          interleaved.push(sArr[sRound]);
          added = true;
        }
      }
      if (!added) break;
      sRound++;
    }
    buckets.set(cat, interleaved);
  }
  // Round-robin across all 7 categories so every category appears early
  const out = [];
  let round = 0;
  while (out.length < maxTotal && round < 5) {
    let added = false;
    for (const cat of HEADLINE_CATEGORIES) {
      if (cat === 'ALL') continue;
      const arr = buckets.get(cat);
      if (arr && arr[round] && out.length < maxTotal) {
        out.push(arr[round]);
        added = true;
      }
    }
    if (!added) break;
    round++;
  }
  return out;
}

function updateHeadlineNavButtons() {
  const list = el('hfList');
  const prevBtn = el('hfPrevBtn');
  const nextBtn = el('hfNextBtn');
  if (!list || !prevBtn || !nextBtn) return;
  const maxScroll = Math.max(0, list.scrollWidth - list.clientWidth);
  const pos = Math.abs(list.scrollLeft);
  prevBtn.disabled = pos <= 2;
  nextBtn.disabled = maxScroll <= 2 || pos >= maxScroll - 2;
}

function renderHeadlineFeed(forceFetch = false) {
  const widget = el('headlineFeedWidget');
  const list = el('hfList');
  const meta = el('hfMeta');
  if (!widget || !list) return;

  const isOn = state.widgets && state.widgets.headlineFeed === true;
  widget.classList.toggle('hidden', !isOn);
  if (!isOn) return;

  const isFa = state.lang === 'fa';
  if (el('headlineFeedTitle')) el('headlineFeedTitle').textContent = isFa ? 'خبرنامه تخصصی' : 'Industry Briefing';
  if (el('lblWHeadlineFeed')) el('lblWHeadlineFeed').textContent = isFa ? 'خبرنامه ۷ دسته (پیش‌فرض خاموش)' : 'Industry Headline Feed (7 categories)';

  const cat = HEADLINE_CATEGORIES.includes(state.headlineCategory) ? state.headlineCategory : 'ALL';
  widget.querySelectorAll('.hf-cat-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.cat === cat);
    b.textContent = isFa ? (HEADLINE_CAT_LABELS_FA[b.dataset.cat] || b.dataset.cat) : (b.dataset.cat === 'ALL' ? 'All' : b.dataset.cat);
  });

  if (!cachedHeadlines) {
    const saved = loadHeadlineCache();
    if (saved) {
      cachedHeadlines = saved.items;
      cachedHeadlinesFetchedAt = saved.fetchedAt || 0;
      cachedHeadlinesMeta = saved.sourceLabel || (isFa ? 'کش محلی' : 'Cached locally');
    } else {
      cachedHeadlines = FALLBACK_HEADLINES;
      cachedHeadlinesFetchedAt = 0;
      cachedHeadlinesMeta = isFa ? '۱۴ تیتر آفلاین · ۷ دسته' : '14 curated · 7 categories';
    }
  }

  const cleanPool = (cachedHeadlines || []).filter((h) => h && isCleanHeadlineTitle(h.title));
  const visible = cat === 'ALL'
    ? getBalancedMix(cleanPool, 14)
    : cleanPool.filter((h) => h.category === cat).slice(0, 8);

  list.innerHTML = '';
  visible.forEach((item) => {
    const a = document.createElement('a');
    a.className = 'hf-item';
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    const top = document.createElement('div');
    top.className = 'hf-item-top';
    const badge = document.createElement('span');
    badge.className = catBadgeClass(item.category);
    badge.textContent = isFa ? (HEADLINE_CAT_LABELS_FA[item.category] || item.category) : item.category;
    const src = document.createElement('span');
    src.className = 'hf-source';
    src.textContent = item.source || '';
    src.title = `${item.source || ''}${item.age ? ' · ' + item.age : ''}`;
    top.append(badge, src);

    const title = document.createElement('div');
    title.className = 'hf-item-title';
    title.textContent = item.title;

    a.append(top, title);
    list.appendChild(a);
  });

  if (meta) meta.textContent = cachedHeadlinesMeta;
  list.scrollLeft = 0;
  requestAnimationFrame(updateHeadlineNavButtons);

  // Lightweight 4-hour auto-refresh TTL when module is enabled
  const isStale = !cachedHeadlinesFetchedAt || (Date.now() - cachedHeadlinesFetchedAt) > HEADLINE_TTL_MS;
  if (forceFetch || (isStale && typeof window !== 'undefined' && !window.__pikPreviewNoAutoFetch)) {
    // Set timestamp optimistically so repeated renders don't spam
    cachedHeadlinesFetchedAt = Date.now();
    fetchLiveHeadlines();
  }
}

function bindHeadlineFeedEvents() {
  const widget = el('headlineFeedWidget');
  const list = el('hfList');
  widget?.querySelectorAll('.hf-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.headlineCategory = btn.dataset.cat || 'ALL';
      persist();
      renderHeadlineFeed(false);
    });
  });
  el('hfRefreshBtn')?.addEventListener('click', () => {
    fetchLiveHeadlines();
  });
  const scrollStep = () => Math.max(250, Math.round((list?.clientWidth || 500) * 0.72));
  el('hfPrevBtn')?.addEventListener('click', () => {
    if (!list) return;
    const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
    list.scrollBy({ left: dir * scrollStep(), behavior: 'smooth' });
  });
  el('hfNextBtn')?.addEventListener('click', () => {
    if (!list) return;
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    list.scrollBy({ left: dir * scrollStep(), behavior: 'smooth' });
  });
  if (list) {
    list.addEventListener('scroll', updateHeadlineNavButtons, { passive: true });
    // Smooth horizontal scroll on mouse wheel when hovering carousel
    list.addEventListener('wheel', (e) => {
      if (list.scrollWidth <= list.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        list.scrollLeft += e.deltaY;
      }
    }, { passive: false });
    // Gentle click-drag scrolling on desktop
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;
    list.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      startScroll = list.scrollLeft;
    });
    list.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) {
        moved = true;
        list.classList.add('is-dragging');
        list.scrollLeft = startScroll - dx;
      }
    });
    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      list.classList.remove('is-dragging');
    };
    list.addEventListener('pointerup', endDrag);
    list.addEventListener('pointercancel', endDrag);
    list.addEventListener('pointerleave', endDrag);
    list.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    }, true);
  }
  window.addEventListener('resize', updateHeadlineNavButtons, { passive: true });
  renderHeadlineFeed(false);
}

/* ---------- Constrained Dashboard Module Reordering & Resizing ---------- */
const LAYOUT_MODULE_META = {
  dailyFocus: { en: 'Daily Focus', fa: 'فوکوس امروز' },
  search: { en: 'Search', fa: 'جستجو' },
  countdown: { en: 'Countdown', fa: 'شمارش معکوس' },
  gcalStrip: { en: 'Calendar', fa: 'تقویم' },
  tasks: { en: 'Tasks', fa: 'تسک‌ها' },
  sheets: { en: 'Sheets', fa: 'شیت‌ها' },
  headlineFeed: { en: 'Headlines', fa: 'خبرنامه' }
};

let isEditingLayout = false;
let draggedModuleKey = null;
let dropTargetState = { key: null, position: 'before' };

function getLayoutOrder() {
  const base = Array.isArray(state.layoutOrder) ? state.layoutOrder.filter((k) => DEFAULT_LAYOUT_ORDER.includes(k)) : [];
  DEFAULT_LAYOUT_ORDER.forEach((k) => { if (!base.includes(k)) base.push(k); });
  return base;
}

function getLayoutSizes() {
  return { ...DEFAULT_LAYOUT_SIZES, ...(state.layoutSizes || {}) };
}

function getModuleEl(key) {
  return document.querySelector(`[data-layout-id="${key}"]`);
}

function clearDropIndicators() {
  document.querySelectorAll('[data-layout-id]').forEach((n) => {
    n.classList.remove('is-drop-before', 'is-drop-after', 'is-drag-over');
  });
  dropTargetState = { key: null, position: 'before' };
}

function hideLayoutModule(key) {
  if (!state.widgets) state.widgets = {};
  state.widgets[key] = false;
  persist();
  if (typeof applyWidgets === 'function') applyWidgets();
  if (key === 'dailyFocus' && typeof renderDailyFocus === 'function') renderDailyFocus();
  if (key === 'headlineFeed' && typeof renderHeadlineFeed === 'function') renderHeadlineFeed(false);
  applyLayoutState();
  const isFa = state.lang === 'fa';
  const label = isFa ? (LAYOUT_MODULE_META[key]?.fa || key) : (LAYOUT_MODULE_META[key]?.en || key);
  showToast(isFa ? `${label} مخفی شد · از تنظیمات ← ماژول‌ها دوباره فعال کنید` : `${label} hidden · Re-enable in Settings → Modules`);
}

function reorderModuleToTarget(fromKey, targetKey, position) {
  if (!fromKey || !targetKey || fromKey === targetKey) return;
  const next = getLayoutOrder().filter((k) => k !== fromKey);
  let toIdx = next.indexOf(targetKey);
  if (toIdx < 0) return;
  if (position === 'after') toIdx += 1;
  next.splice(toIdx, 0, fromKey);
  state.layoutOrder = next;
  state.layoutCustomized = true;
  persist();
  applyLayoutState();
}

function ensureLayoutControlBars() {
  const isFa = state.lang === 'fa';
  const order = getLayoutOrder();
  const sizes = getLayoutSizes();

  order.forEach((key, idx) => {
    const node = getModuleEl(key);
    if (!node) return;
    let bar = node.querySelector(':scope > .layout-ctrl-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'layout-ctrl-bar';
      node.prepend(bar);

      node.addEventListener('dragstart', (e) => {
        if (!isEditingLayout) { e.preventDefault(); return; }
        // Don't start drag when pressing a button inside the control bar
        if (e.target && e.target.closest('button, input, textarea, select')) {
          e.preventDefault();
          return;
        }
        draggedModuleKey = key;
        node.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          try { e.dataTransfer.setData('text/plain', key); } catch (_) {}
        }
      });
      node.addEventListener('dragend', () => {
        draggedModuleKey = null;
        document.querySelectorAll('[data-layout-id]').forEach((n) => n.classList.remove('is-dragging'));
        clearDropIndicators();
      });
      node.addEventListener('dragover', (e) => {
        if (!isEditingLayout || !draggedModuleKey || draggedModuleKey === key) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        const rect = node.getBoundingClientRect();
        const isAfter = (e.clientY - rect.top) > rect.height / 2;
        const pos = isAfter ? 'after' : 'before';
        if (dropTargetState.key !== key || dropTargetState.position !== pos) {
          clearDropIndicators();
          dropTargetState = { key, position: pos };
          node.classList.add(isAfter ? 'is-drop-after' : 'is-drop-before');
        }
      });
      node.addEventListener('dragleave', (e) => {
        if (!node.contains(e.relatedTarget)) {
          node.classList.remove('is-drop-before', 'is-drop-after');
        }
      });
      node.addEventListener('drop', (e) => {
        if (!isEditingLayout) return;
        e.preventDefault();
        const pos = dropTargetState.key === key ? dropTargetState.position : 'before';
        const fromKey = draggedModuleKey || (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '');
        clearDropIndicators();
        reorderModuleToTarget(fromKey, key, pos);
      });
    }

    node.setAttribute('draggable', isEditingLayout ? 'true' : 'false');
    node.style.order = String(idx + 1);
    node.dataset.size = sizes[key] === 'full' ? 'full' : 'half';

    const label = isFa ? LAYOUT_MODULE_META[key].fa : LAYOUT_MODULE_META[key].en;
    bar.innerHTML = '';

    // Left: draggable grip + concise module name
    const left = document.createElement('div');
    left.className = 'layout-ctrl-left';
    const handle = document.createElement('span');
    handle.className = 'layout-drag-handle';
    handle.title = isFa ? 'برای جابه‌جایی بکشید' : 'Drag to reorder';
    const grip = document.createElement('span');
    grip.className = 'layout-grip';
    grip.textContent = '⋮⋮';
    const lbl = document.createElement('span');
    lbl.className = 'layout-mod-label';
    lbl.textContent = label;
    handle.append(grip, lbl);
    left.append(handle);

    // Right: Segmented Half | Full + Move ↑/↓ + Hide (eye-off)
    const right = document.createElement('div');
    right.className = 'layout-ctrl-right';

    const seg = document.createElement('div');
    seg.className = 'layout-seg';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', isFa ? 'عرض ماژول' : 'Module width');

    const halfBtn = document.createElement('button');
    halfBtn.type = 'button';
    halfBtn.className = `layout-seg-btn${node.dataset.size === 'half' ? ' active' : ''}`;
    halfBtn.textContent = isFa ? 'نصف' : 'Half';
    halfBtn.addEventListener('click', (e) => { e.stopPropagation(); setLayoutModuleSize(key, 'half'); });

    const fullBtn = document.createElement('button');
    fullBtn.type = 'button';
    fullBtn.className = `layout-seg-btn${node.dataset.size === 'full' ? ' active' : ''}`;
    fullBtn.textContent = isFa ? 'کامل' : 'Full';
    fullBtn.addEventListener('click', (e) => { e.stopPropagation(); setLayoutModuleSize(key, 'full'); });

    seg.append(halfBtn, fullBtn);

    const arrows = document.createElement('div');
    arrows.className = 'layout-icon-group';

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'layout-mini-btn';
    upBtn.textContent = '↑';
    upBtn.title = isFa ? 'انتقال به بالا' : 'Move up';
    upBtn.setAttribute('aria-label', upBtn.title);
    upBtn.disabled = idx === 0;
    upBtn.addEventListener('click', (e) => { e.stopPropagation(); moveLayoutModule(key, -1); });

    const dnBtn = document.createElement('button');
    dnBtn.type = 'button';
    dnBtn.className = 'layout-mini-btn';
    dnBtn.textContent = '↓';
    dnBtn.title = isFa ? 'انتقال به پایین' : 'Move down';
    dnBtn.setAttribute('aria-label', dnBtn.title);
    dnBtn.disabled = idx === order.length - 1;
    dnBtn.addEventListener('click', (e) => { e.stopPropagation(); moveLayoutModule(key, 1); });

    const hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'layout-mini-btn is-hide';
    hideBtn.title = isFa ? 'مخفی کردن ماژول (فعال‌سازی از تنظیمات)' : 'Hide module (re-enable in Settings)';
    hideBtn.setAttribute('aria-label', hideBtn.title);
    hideBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
    hideBtn.addEventListener('click', (e) => { e.stopPropagation(); hideLayoutModule(key); });

    arrows.append(upBtn, dnBtn, hideBtn);
    right.append(seg, arrows);
    bar.append(left, right);
  });
}

function moveLayoutModule(key, dir) {
  const order = getLayoutOrder();
  const idx = order.indexOf(key);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= order.length) return;
  [order[idx], order[target]] = [order[target], order[idx]];
  state.layoutOrder = order;
  state.layoutCustomized = true;
  persist();
  applyLayoutState();
}

function setLayoutModuleSize(key, size) {
  state.layoutSizes = { ...getLayoutSizes(), [key]: size === 'full' ? 'full' : 'half' };
  state.layoutCustomized = true;
  persist();
  applyLayoutState();
}

function applyLayoutState() {
  const isCustom = Boolean(state.layoutCustomized || isEditingLayout);
  document.body.classList.toggle('has-custom-layout', isCustom);
  document.body.classList.toggle('is-editing-layout', isEditingLayout);

  const editBtn = el('editLayoutBtn');
  editBtn?.classList.toggle('active', isEditingLayout);
  editBtn?.setAttribute('aria-pressed', String(isEditingLayout));

  const resetBtn = el('resetLayoutInlineBtn');
  resetBtn?.classList.toggle('hidden', !isEditingLayout);

  const isFa = state.lang === 'fa';
  if (el('editLayoutBtnLabel')) {
    el('editLayoutBtnLabel').textContent = isEditingLayout
      ? (isFa ? 'تأیید' : 'Done')
      : (isFa ? 'ویرایش چیدمان' : 'Edit layout');
  }
  if (resetBtn) resetBtn.textContent = isFa ? 'بازنشانی' : 'Reset';

  if (!isEditingLayout) {
    draggedModuleKey = null;
    clearDropIndicators();
  }

  ensureLayoutControlBars();
}

function setEditingLayout(flag) {
  isEditingLayout = Boolean(flag);
  applyLayoutState();
}

function resetLayout() {
  state.layoutOrder = [...DEFAULT_LAYOUT_ORDER];
  state.layoutSizes = { ...DEFAULT_LAYOUT_SIZES };
  state.layoutCustomized = false;
  persist();
  applyLayoutState();
  showToast(state.lang === 'fa' ? 'چیدمان به حالت پیش‌فرض برگشت.' : 'Layout reset to default');
}

function bindLayoutEditorEvents() {
  el('editLayoutBtn')?.addEventListener('click', () => setEditingLayout(!isEditingLayout));
  el('resetLayoutInlineBtn')?.addEventListener('click', resetLayout);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isEditingLayout) {
      const openModal = document.querySelector('.modal-backdrop:not(.hidden), .role-overlay:not(.hidden), .welcome-splash:not(.hidden)');
      if (openModal) return;
      e.preventDefault();
      setEditingLayout(false);
    }
  });
  applyLayoutState();
}

function initV36() {
  bindHeadlineFeedEvents();
  bindLayoutEditorEvents();
  if (window.__pikDebug) {
    window.__pikDebug.renderHeadlineFeed = renderHeadlineFeed;
    window.__pikDebug.setEditingLayout = setEditingLayout;
    window.__pikDebug.moveLayoutModule = moveLayoutModule;
    window.__pikDebug.setLayoutModuleSize = setLayoutModuleSize;
    window.__pikDebug.resetLayout = resetLayout;
    window.__pikDebug.applyLayoutState = applyLayoutState;
    window.__pikDebug.applyWidgets = applyWidgets;
    window.__pikDebug.setTourSlide = (n) => { tourSlideIndex = n; showOnboardingStep('tour'); };
    window.__pikDebug.applyUpdatePill = typeof applyUpdatePill === 'function' ? applyUpdatePill : null;
    window.__pikDebug.CURRENT_VERSION = CURRENT_VERSION;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initV36);
} else {
  initV36();
}


/* ==========================================================================
   pik PWA v3.6.0 — Service Worker & Install App (Android + iOS)
   ========================================================================== */
let deferredInstallPrompt = null;

function isRunningStandalonePwa() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
    || window.navigator.standalone === true;
}

function initPwaFeatures() {
  // Register offline-first Service Worker on HTTP(S) origins (GitHub Pages / localhost)
  if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }

  const installBtn = el('pwaInstallBtn');
  const modal = el('pwaInstallModal');
  const closeModal = () => modal?.classList.add('hidden');
  el('pwaInstallCloseBtn')?.addEventListener('click', closeModal);
  el('pwaInstallDismissBtn')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  const isMobileUa = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  if (installBtn && !isRunningStandalonePwa() && isMobileUa) {
    installBtn.classList.remove('hidden');
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn && !isRunningStandalonePwa()) {
      installBtn.classList.remove('hidden');
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installBtn?.classList.add('hidden');
    showToast(state.lang === 'fa' ? 'پیک با موفقیت نصب شد!' : 'pik installed on your device!');
  });

  installBtn?.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch (_) {}
      deferredInstallPrompt = null;
      return;
    }
    const isFa = state.lang === 'fa';
    if (el('pwaInstallModalTitle')) el('pwaInstallModalTitle').textContent = isFa ? 'نصب پیک روی صفحه اصلی' : 'Add pik to Home Screen';
    if (el('pwaStep1')) el('pwaStep1').innerHTML = isFa ? 'در <strong>Safari</strong> (آیفون) یا <strong>Chrome</strong> (اندروید)، دکمه Share یا منوی مرورگر را بزنید.' : 'In <strong>Safari</strong> (iOS) or <strong>Chrome</strong> (Android), open the browser menu / Share button.';
    if (el('pwaStep2')) el('pwaStep2').innerHTML = isFa ? 'گزینه <strong>Add to Home Screen</strong> یا <strong>Install app</strong> را انتخاب کنید.' : 'Tap <strong>Add to Home Screen</strong> (or <strong>Install app</strong>).';
    if (el('pwaStep3')) el('pwaStep3').innerHTML = isFa ? 'پیک را تمام‌صفحه و آفلاین (با فونت‌های داخلی) از صفحه اصلی باز کنید!' : 'Launch <strong>pik</strong> fullscreen from your home screen — works offline with cached fonts!';
    if (el('settingsBtnLabel')) el('settingsBtnLabel').textContent = isFa ? 'تنظیمات' : 'Settings';
    if (el('pwaInstallDismissBtn')) el('pwaInstallDismissBtn').textContent = isFa ? 'متوجه شدم' : 'Got it';
    modal?.classList.remove('hidden');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPwaFeatures);
} else {
  initPwaFeatures();
}
const SOLAR_KEY_DATES = [ { m: 1, d: 1, region: 'BOTH', fa: '\u0646\u0648\u0631\u0648\u0632 \u0648 \u0622\u063a\u0627\u0632 \u0633\u0627\u0644 \u0646\u0648 \u062e\u0648\u0631\u0634\u06cc\u062f\u06cc', en: 'Nowruz \u2014 Solar New Year' }, { m: 1, d: 13, region: 'IR', fa: '\u0631\u0648\u0632 \u0637\u0628\u06cc\u0639\u062a (\u0633\u06cc\u0632\u062f\u0647\u200c\u0628\u062f\u0631)', en: 'Nature Day (Sizdah Bedar)' }, { m: 2, d: 11, region: 'BOTH', fa: '\u0631\u0648\u0632 \u062c\u0647\u0627\u0646\u06cc \u06a9\u0627\u0631\u06af\u0631', en: 'International Workers\u2019 Day' }, { m: 2, d: 12, region: 'IR', fa: '\u0631\u0648\u0632 \u0645\u0639\u0644\u0645 (\u0627\u06cc\u0631\u0627\u0646)', en: 'Teachers\u2019 Day (Iran)' }, { m: 3, d: 15, region: 'AF', fa: '\u0631\u0648\u0632 \u0645\u0639\u0644\u0645 (\u0627\u0641\u063a\u0627\u0646\u0633\u062a\u0627\u0646)', en: 'Teachers\u2019 Day (Afghanistan)' }, { m: 4, d: 13, region: 'IR', fa: '\u062c\u0634\u0646 \u062a\u06cc\u0631\u06af\u0627\u0646', en: 'Tirgan Festival' }, { m: 5, d: 7, region: 'IR', fa: '\u062c\u0634\u0646 \u0627\u0645\u0631\u062f\u0627\u062f\u06af\u0627\u0646', en: 'Amordadgan Festival' }, { m: 5, d: 28, region: 'AF', fa: '\u0631\u0648\u0632 \u0627\u0633\u062a\u0642\u0644\u0627\u0644 \u0627\u0641\u063a\u0627\u0646\u0633\u062a\u0627\u0646 (\u06f2\u06f8 \u0627\u0633\u062f)', en: 'Afghanistan Independence Day' }, { m: 6, d: 18, region: 'AF', fa: '\u0631\u0648\u0632 \u0634\u0647\u062f\u0627 \u0648 \u0647\u0641\u062a\u0647 \u0634\u0647\u06cc\u062f (\u06f1\u06f8 \u0633\u0646\u0628\u0644\u0647)', en: 'Martyrs\u2019 Day (Afghanistan)' }, { m: 7, d: 16, region: 'BOTH', fa: '\u062c\u0634\u0646 \u0645\u0647\u0631\u06af\u0627\u0646', en: 'Mehregan Festival' }, { m: 8, d: 7, region: 'IR', fa: '\u0631\u0648\u0632 \u06a9\u0648\u0631\u0648\u0634 \u0628\u0632\u0631\u06af', en: 'Cyrus the Great Day' }, { m: 8, d: 10, region: 'IR', fa: '\u062c\u0634\u0646 \u0622\u0628\u0627\u0646\u06af\u0627\u0646', en: 'Abangan Festival' }, { m: 9, d: 9, region: 'IR', fa: '\u062c\u0634\u0646 \u0622\u0630\u0631\u06af\u0627\u0646', en: 'Azargan Festival' }, { m: 9, d: 30, region: 'BOTH', fa: '\u0634\u0628 \u06cc\u0644\u062f\u0627 (\u0634\u0628 \u0686\u0644\u0647)', en: 'Yalda Night (Winter Solstice)' }, { m: 11, d: 10, region: 'BOTH', fa: '\u062c\u0634\u0646 \u0633\u062f\u0647', en: 'Sadeh Festival' }, { m: 11, d: 29, region: 'IR', fa: '\u062c\u0634\u0646 \u0633\u067e\u0646\u062f\u0627\u0631\u0645\u0630\u06af\u0627\u0646 (\u0631\u0648\u0632 \u0639\u0634\u0642 \u0627\u06cc\u0631\u0627\u0646\u06cc)', en: 'Sepandarmazgan (Love & Earth Day)' }, { m: 12, d: 29, region: 'IR', fa: '\u0631\u0648\u0632 \u0645\u0644\u06cc \u0634\u062f\u0646 \u0635\u0646\u0639\u062a \u0646\u0641\u062a', en: 'Oil Nationalization Day (Iran)' } ]; const JALALI_MONTH_NAMES_FA = ['', '\u0641\u0631\u0648\u0631\u062f\u06cc\u0646', '\u0627\u0631\u062f\u06cc\u0628\u0647\u0634\u062a', '\u062e\u0631\u062f\u0627\u062f', '\u062a\u06cc\u0631', '\u0645\u0631\u062f\u0627\u062f', '\u0634\u0647\u0631\u06cc\u0648\u0631', '\u0645\u0647\u0631', '\u0622\u0628\u0627\u0646', '\u0622\u0630\u0631', '\u062f\u06cc', '\u0628\u0647\u0645\u0646', '\u0627\u0633\u0641\u0646\u062f']; const AFGHAN_MONTH_NAMES_FA = ['', '\u062d\u0645\u0644', '\u062b\u0648\u0631', '\u062c\u0648\u0632\u0627', '\u0633\u0631\u0637\u0627\u0646', '\u0627\u0633\u062f', '\u0633\u0646\u0628\u0644\u0647', '\u0645\u06cc\u0632\u0627\u0646', '\u0639\u0642\u0631\u0628', '\u0642\u0648\u0633', '\u062c\u062f\u06cc', '\u062f\u0644\u0648', '\u062d\u0648\u062a']; const JALALI_MONTH_NAMES_EN = ['', 'Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand']; const AFGHAN_MONTH_NAMES_EN = ['', 'Hamal', 'Sawr', 'Jawza', 'Saratan', 'Asad', 'Sonbola', 'Mizan', 'Aqrab', 'Qaws', 'Jadi', 'Dalw', 'Hoot']; function toPersianDigitsLocal(val) { return String(val).replace(/\d/g, (d) => '\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9'[Number(d)]); } function getTodaySolarTuple() { const now = new Date(); if (typeof toJalali === 'function') { const j = toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate()); return { y: j.jy || j.y, m: j.jm || j.m, d: j.jd || j.d }; } return { y: 1405, m: 10, d: 9 }; } function solarDayIndex(m, d) { const lens = [0, 31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29]; let sum = d; for (let i = 1; i < m; i++) sum += lens[i]; return sum; } function renderKeyDatesStrip() { const toggle = el('keyDatesToggle'); const label = el('keyDatesLabel'); const dot = el('keyDatesDot'); const panel = el('keyDatesPanel'); if (!toggle || !label || !panel) return; const isFa = state.lang === 'fa'; label.textContent = isFa ? '\u0627\u06cc\u0648\u0646\u062a\u200c\u0647\u0627\u06cc \u0645\u0647\u0645' : 'Key dates'; const today = getTodaySolarTuple(); const todayIdx = solarDayIndex(today.m, today.d); const matches = SOLAR_KEY_DATES.filter((ev) => ev.m === today.m && ev.d === today.d); dot?.classList.toggle('hidden', matches.length === 0); panel.innerHTML = ''; const appendTag = (row, region) => { if (region === 'IR' || region === 'BOTH') { const t = document.createElement('span'); t.className = 'kd-tag is-ir'; t.textContent = isFa ? '\u0627\u06cc\u0631\u0627\u0646' : 'IR'; row.appendChild(t); } if (region === 'AF' || region === 'BOTH') { const t = document.createElement('span'); t.className = 'kd-tag is-af'; t.textContent = isFa ? '\u0627\u0641\u063a\u0627\u0646\u0633\u062a\u0627\u0646' : 'AF'; row.appendChild(t); } }; if (matches.length > 0) { matches.forEach((ev) => { const row = document.createElement('div'); row.className = 'kd-row'; const title = document.createElement('span'); title.textContent = isFa ? ev.fa : ev.en; row.appendChild(title); appendTag(row, ev.region); panel.appendChild(row); }); } else { const empty = document.createElement('div'); empty.className = 'kd-row kd-muted'; empty.textContent = isFa ? '\u0645\u0646\u0627\u0633\u0628\u062a \u0645\u0647\u0645\u06cc \u0628\u0631\u0627\u06cc \u0627\u0645\u0631\u0648\u0632 \u062b\u0628\u062a \u0646\u0634\u062f\u0647' : 'No major occasions today'; panel.appendChild(empty); } let best = null; let bestDiff = 999; SOLAR_KEY_DATES.forEach((ev) => { const idx = solarDayIndex(ev.m, ev.d); let diff = idx - todayIdx; if (diff <= 0) diff += 365; if (diff < bestDiff) { bestDiff = diff; best = ev; } }); if (best) { const nextRow = document.createElement('div'); nextRow.className = 'kd-row kd-muted'; const dStr = isFa ? toPersianDigitsLocal(best.d) : String(best.d); const diffStr = isFa ? toPersianDigitsLocal(bestDiff) : String(bestDiff); const monthStr = isFa ? (best.region === 'AF' ? AFGHAN_MONTH_NAMES_FA[best.m] : JALALI_MONTH_NAMES_FA[best.m]) : (best.region === 'AF' ? AFGHAN_MONTH_NAMES_EN[best.m] : JALALI_MONTH_NAMES_EN[best.m]); const txt = document.createElement('span'); txt.textContent = isFa ? `\u0628\u0639\u062f\u06cc: ${best.fa} \u00b7 ${dStr} ${monthStr} (${diffStr} \u0631\u0648\u0632 \u062f\u06cc\u06af\u0631)` : `Next: ${best.en} \u00b7 ${dStr} ${monthStr} (in ${diffStr}d)`; nextRow.appendChild(txt); appendTag(nextRow, best.region); panel.appendChild(nextRow); } } function initKeyDatesStrip() { const toggle = el('keyDatesToggle'); const panel = el('keyDatesPanel'); if (!toggle || !panel) return; toggle.setAttribute('aria-expanded', 'false'); panel.classList.add('hidden'); toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') === 'true'; toggle.setAttribute('aria-expanded', String(!open)); panel.classList.toggle('hidden', open); }); renderKeyDatesStrip(); } function refreshAllLocalizedUi() { if (el('settingsBtnLabel')) el('settingsBtnLabel').textContent = (state && state.lang === 'fa') ? '\u062a\u0646\u0638\u06cc\u0645\u0627\u062a' : 'Settings'; const isFa = state.lang === 'fa'; renderKeyDatesStrip(); if (typeof renderDailyFocus === 'function') renderDailyFocus(); if (el('manageTagsLabel')) el('manageTagsLabel').textContent = isFa ? '\u062a\u06af\u200c\u0647\u0627' : 'Manage tags'; if (el('lblWDailyFocus')) el('lblWDailyFocus').textContent = isFa ? '\u062a\u0627\u06cc\u0645\u0631 \u0641\u0648\u06a9\u0648\u0633 \u0631\u0648\u0632\u0627\u0646\u0647' : 'Daily Focus Timer'; if (typeof applyLayoutState === 'function') applyLayoutState(); if (typeof renderHeadlineFeed === 'function') renderHeadlineFeed(false); if (el('openOnboardingWizardBtn')) el('openOnboardingWizardBtn').textContent = isFa ? '\u0627\u062c\u0631\u0627\u06cc \u0648\u06cc\u0632\u0627\u0631\u062f \u2190' : 'Run wizard \u2192'; if (el('lblNotifTitle')) el('lblNotifTitle').textContent = isFa ? '\u0627\u0639\u0644\u0627\u0646\u200c\u0647\u0627' : 'Notifications'; if (el('lblNotifToggle')) el('lblNotifToggle').textContent = isFa ? '\u0627\u0639\u0644\u0627\u0646 \u062f\u062f\u0644\u0627\u06cc\u0646 \u062a\u0633\u06a9\u200c\u0647\u0627' : 'Task deadline notifications'; if (el('notifHint')) el('notifHint').textContent = isFa ? '\u062f\u0631 \u0635\u0648\u0631\u062a \u0648\u062c\u0648\u062f \u062a\u0633\u06a9 \u0639\u0642\u0628\u200c\u0627\u0641\u062a\u0627\u062f\u0647 \u06cc\u0627 \u062a\u0633\u06a9 \u0627\u0645\u0631\u0648\u0632\u060c \u062d\u062f\u0627\u06a9\u062b\u0631 \u0631\u0648\u0632\u06cc \u06cc\u06a9 \u0628\u0627\u0631 \u0628\u0647 \u0622\u0631\u0627\u0645\u06cc \u0627\u0637\u0644\u0627\u0639 \u0645\u06cc\u200c\u062f\u0647\u062f.' : 'Gently notifies at most once per day if any incomplete task is overdue or due today.'; if (el('notifTestBtn')) el('notifTestBtn').textContent = isFa ? '\u0627\u0631\u0633\u0627\u0644 \u062a\u0633\u062a' : 'Send test'; if (el('gcalOpenSettingsLink')) el('gcalOpenSettingsLink').textContent = isFa ? '\u0628\u0627\u0632 \u06a9\u0631\u062f\u0646 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u062a\u0642\u0648\u06cc\u0645 \u2197' : 'Open Calendar Settings \u2197'; if (el('gcalGuideLine1')) el('gcalGuideLine1').textContent = isFa ? '\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u06af\u0648\u06af\u0644 \u06a9\u0644\u0646\u062f\u0631 \u0631\u0627 \u0628\u0627\u0632 \u06a9\u0646\u06cc\u062f \u0648 \u062a\u0642\u0648\u06cc\u0645 \u0645\u0648\u0631\u062f \u0646\u0638\u0631 \u0631\u0627 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f.' : 'Open Settings \u2192 select your calendar on the left.'; if (el('gcalGuideLine2')) el('gcalGuideLine2').innerHTML = isFa ? '\u0628\u0647 \u0628\u062e\u0634 <strong>Integrate calendar</strong> \u0627\u0633\u06a9\u0631\u0648\u0644 \u06a9\u0646\u06cc\u062f.' : 'Scroll down to <strong>Integrate calendar</strong>.'; if (el('gcalGuideLine3')) el('gcalGuideLine3').innerHTML = isFa ? '\u0644\u06cc\u0646\u06a9 <strong>Secret address in iCal format</strong> \u0631\u0627 \u06a9\u067e\u06cc \u06a9\u0646\u06cc\u062f (\u0634\u0627\u0645\u0644 <code>/private-</code> \u0648 \u0628\u0627 \u067e\u0633\u0648\u0646\u062f <code>basic.ics</code>\u060c \u0646\u0647 \u0644\u06cc\u0646\u06a9 Public).' : 'Copy <strong>Secret address in iCal format</strong> (contains <code>/private-</code> &amp; ends in <code>basic.ics</code>, NOT Public address).'; if (typeof cachedHeadlinesMeta === 'string' && (cachedHeadlinesMeta === '14 curated \u00b7 7 categories' || cachedHeadlinesMeta === '\u06f1\u06f4 \u062a\u06cc\u062a\u0631 \u0622\u0641\u0644\u0627\u06cc\u0646 \u00b7 \u06f7 \u062f\u0633\u062a\u0647')) { cachedHeadlinesMeta = isFa ? '\u06f1\u06f4 \u062a\u06cc\u062a\u0631 \u0622\u0641\u0644\u0627\u06cc\u0646 \u00b7 \u06f7 \u062f\u0633\u062a\u0647' : '14 curated \u00b7 7 categories'; if (el('hfMeta')) el('hfMeta').textContent = cachedHeadlinesMeta; } if (el('gcalGuideLine1')) el('gcalGuideLine1').innerHTML = isFa ? '<strong>\u06f1.</strong> \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0631\u0627 \u0628\u0627\u0632 \u06a9\u0646\u06cc\u062f \u0648 \u062a\u0642\u0648\u06cc\u0645 \u062e\u0648\u062f \u0631\u0627 \u0627\u0632 \u0633\u062a\u0648\u0646 \u06a9\u0646\u0627\u0631\u06cc \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f.' : '<strong>1.</strong> Open Settings \u2192 select your calendar on the left.'; if (el('gcalGuideLine2')) el('gcalGuideLine2').innerHTML = isFa ? '<strong>\u06f2.</strong> \u0628\u0647 \u0628\u062e\u0634 <em>Integrate calendar</em> \u0628\u0631\u0648\u06cc\u062f.' : '<strong>2.</strong> Scroll down to <em>Integrate calendar</em>.'; if (el('gcalGuideLine3')) el('gcalGuideLine3').innerHTML = isFa ? '<strong>\u06f3.</strong> \u0644\u06cc\u0646\u06a9 <em>Secret address in iCal format</em> (\u062f\u0627\u0631\u0627\u06cc <code>/private-</code> \u0648 \u067e\u0627\u06cc\u0627\u0646 <code>basic.ics</code>) \u0631\u0627 \u06a9\u067e\u06cc \u06a9\u0646\u06cc\u062f.' : '<strong>3.</strong> Copy <em>Secret address in iCal format</em> (contains <code>/private-</code> &amp; ends in <code>basic.ics</code>, NOT Public address).'; const updEl = el('updateStatusText'); if (updEl && /Up to date|Last checked/.test(updEl.textContent || '')) { const ver = (updEl.textContent.match(/v\d+\.\d+(?:\.\d+)?/) || ['v3.6.1'])[0]; updEl.textContent = isFa ? `\u0628\u0647\u200c\u0631\u0648\u0632 \u0627\u0633\u062a (${ver}) \u00b7 \u0628\u0631\u0631\u0633\u06cc \u062e\u0648\u062f\u06a9\u0627\u0631 \u0647\u0631 \u06f6\u06f0 \u062f\u0642\u06cc\u0642\u0647` : `Up to date (${ver}) \u00b7 Auto-checks every 60m`; } if (typeof updateMobilePwaStrings === 'function') updateMobilePwaStrings(); if (window.__pikDebug) { window.__pikDebug.renderKeyDatesStrip = renderKeyDatesStrip; window.__pikDebug.refreshAllLocalizedUi = refreshAllLocalizedUi; } } if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', () => { initKeyDatesStrip(); refreshAllLocalizedUi(); }); } else { initKeyDatesStrip(); refreshAllLocalizedUi(); } if(typeof applyLanguage==='function'){const _pikOrigApplyLang=applyLanguage;applyLanguage=function(){const r=_pikOrigApplyLang.apply(this,arguments);setTimeout(()=>{if(typeof refreshAllLocalizedUi==='function')refreshAllLocalizedUi();},0);return r;};}
