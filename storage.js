// Safe local-first storage adapter for pik v2.2

const STORAGE_KEY = 'pik_newtab_state_v3_6';
export const VALID_SEARCH_MODES = ['popup', 'tab'];
export const VALID_POPUP_SIZES = ['compact', 'wide', 'centered'];
export const VALID_EN_FONTS = ['inter', 'nunito', 'fredoka'];
export const DEFAULT_LAYOUT_ORDER = ['dailyFocus', 'search', 'countdown', 'gcalStrip', 'tasks', 'sheets', 'headlineFeed'];
export const DEFAULT_LAYOUT_SIZES = {
  dailyFocus: 'half',
  search: 'half',
  countdown: 'half',
  gcalStrip: 'half',
  tasks: 'half',
  sheets: 'half',
  headlineFeed: 'full'
};

export const VALID_VISUAL_THEMES = ['editorial', 'glass', 'stealth', 'notion'];

export const CURATED_WALLPAPERS = [
  { id: 'misty-peaks', category: 'masculine', tone: 'dark', en: 'Misty Peaks', fa: 'قله‌های مه‌آلود', url: 'https://images.pexels.com/photos/5886237/pexels-photo-5886237.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/5886237/pexels-photo-5886237.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'concrete-shadow', category: 'masculine', tone: 'dark', en: 'Concrete Light', fa: 'سایه بتن', url: 'https://images.pexels.com/photos/34868966/pexels-photo-34868966.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/34868966/pexels-photo-34868966.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'slate-edge', category: 'masculine', tone: 'dark', en: 'Slate Edge', fa: 'لبه سنگی', url: 'https://images.pexels.com/photos/23286081/pexels-photo-23286081.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/23286081/pexels-photo-23286081.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'ocean-horizon', category: 'masculine', tone: 'dark', en: 'Ocean Horizon', fa: 'افق آرام', url: 'https://images.pexels.com/photos/29597083/pexels-photo-29597083.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/29597083/pexels-photo-29597083.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'blush-petal', category: 'feminine', tone: 'light', en: 'Blush Petal', fa: 'گلبرگ لطیف', url: 'https://images.pexels.com/photos/4377081/pexels-photo-4377081.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/4377081/pexels-photo-4377081.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'leaf-shadow', category: 'feminine', tone: 'light', en: 'Leaf Shadow', fa: 'سایه برگ', url: 'https://images.pexels.com/photos/8516777/pexels-photo-8516777.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/8516777/pexels-photo-8516777.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'soft-fern', category: 'feminine', tone: 'light', en: 'Soft Fern', fa: 'سرخس مینیمال', url: 'https://images.pexels.com/photos/2748757/pexels-photo-2748757.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/2748757/pexels-photo-2748757.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'rose-branch', category: 'feminine', tone: 'light', en: 'Rose Branch', fa: 'شاخه گل', url: 'https://images.pexels.com/photos/10794666/pexels-photo-10794666.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/10794666/pexels-photo-10794666.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'desert-calm', category: 'neutral', tone: 'light', en: 'Desert Calm', fa: 'کویر آرام', url: 'https://images.pexels.com/photos/35483689/pexels-photo-35483689.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/35483689/pexels-photo-35483689.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' },
  { id: 'mist-sea', category: 'neutral', tone: 'light', en: 'Mist Sea', fa: 'افق دریا', url: 'https://images.pexels.com/photos/31744632/pexels-photo-31744632.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop', thumb: 'https://images.pexels.com/photos/31744632/pexels-photo-31744632.jpeg?auto=compress&cs=tinysrgb&w=320&h=200&fit=crop' }
];

const VALID_WALLPAPER_IDS = ['off', 'custom', ...CURATED_WALLPAPERS.map((w) => w.id)];

export const TASK_TAGS = ['SEO', 'Content', 'Ads', 'Social', 'Design', 'Launch', 'Review', 'Urgent'];

export const TAG_PALETTE = [
  '#2F7D55', '#3B63C4', '#D97736', '#A84A7F',
  '#7C5CBF', '#0E8A8F', '#B45309', '#C0392B',
  '#64748B', '#52525B'
];

export function makeTagId(seed = '') {
  const slug = String(seed || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'tag';
  return `tag_${slug}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export const DEFAULT_CUSTOM_TAGS = [
  { id: 'tag_seo', name: 'SEO', color: '#2F7D55' },
  { id: 'tag_content', name: 'Content', color: '#3B63C4' },
  { id: 'tag_ads', name: 'Ads', color: '#D97736' },
  { id: 'tag_social', name: 'Social', color: '#A84A7F' },
  { id: 'tag_design', name: 'Design', color: '#7C5CBF' },
  { id: 'tag_launch', name: 'Launch', color: '#0E8A8F' },
  { id: 'tag_review', name: 'Review', color: '#B45309' },
  { id: 'tag_urgent', name: 'Urgent', color: '#C0392B' }
];

export function todayDateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const CAMPAIGN_COLORS = [
  { id: 'terracotta', hex: '#D97736' },
  { id: 'sage', hex: '#2F7D55' },
  { id: 'slate', hex: '#3B63C4' },
  { id: 'plum', hex: '#A84A7F' },
  { id: 'stone', hex: '#78716C' }
];

export const DEFAULT_DOCK_LINKS = [
  { id: 'ga4', title: 'GA4', url: 'https://analytics.google.com', icon: 'analytics' },
  { id: 'ads', title: 'Google Ads', url: 'https://ads.google.com', icon: 'ads' },
  { id: 'gsc', title: 'Search Console', url: 'https://search.google.com/search-console', icon: 'search' },
  { id: 'gtm', title: 'Tag Manager', url: 'https://tagmanager.google.com', icon: 'tag' },
  { id: 'clarity', title: 'Clarity', url: 'https://clarity.microsoft.com', icon: 'eye' },
  { id: 'figma', title: 'Figma', url: 'https://www.figma.com', icon: 'pen' },
  { id: 'canva', title: 'Canva', url: 'https://www.canva.com', icon: 'grid' }
];

const VALID_ENGINES = ['google', 'youtube'];

function futureIso(daysOffset, timeStr = '09:00') {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}T${timeStr}`;
}

export function getDefaultState() {
  return {
    version: 3.82,
    hasSeenWelcome: false,
    role: null,
    hasPickedRole: false,
    tasksEdited: false,
    countdownLabelEdited: false,
    defaultDrawerTab: 'scratchpad',
    lang: 'en',
    theme: 'dark',
    visualTheme: 'stealth',
    wallpaper: {
      id: 'off',
      dim: 36,
      blur: 0,
      customDataUrl: null
    },
    enFont: 'fredoka',
    faFont: 'vazirmatn',
    customFont: null,
    clockStyle: 'sans',
    searchEngine: 'google',
    searchOpenMode: 'same_tab',
    searchPopupSize: 'compact',
    calendars: {
      gregorian: true,
      jalali: true,
      afghan: true
    },
    widgets: {
      calendar: true,
      countdown: true,
      tasks: true,
      search: true,
      dock: true,
      utility: true,
      sheets: true,
      workspaceDock: true,
      gcalStrip: true,
      dailyFocus: true,
      headlineFeed: false
    },
    dailyFocus: {
      date: todayDateStr(),
      dateKey: todayDateStr(),
      text: '',
      durationMin: 30,
      startedAt: null,
      endsAt: null,
      pausedRemainingSec: 1800,
      running: false
    },
    customTags: DEFAULT_CUSTOM_TAGS.map((t) => ({ ...t })),
    gcalIcalUrl: '',
    gcalSampleMode: false,
    sheetsExpanded: false,
    activeSheetId: 'demo-sheet-1',
    linkedSheets: [
      {
        id: 'demo-sheet-1',
        label: 'Content Calendar (Demo)',
        url: 'https://docs.google.com/spreadsheets/',
        demo: true
      }
    ],
    campaigns: [],
    tasks: [],
    dockLinks: DEFAULT_DOCK_LINKS.map((l) => ({ ...l })),
    pinnedLinks: [],
    headlineCategory: 'ALL',
    layoutOrder: [...DEFAULT_LAYOUT_ORDER],
    layoutSizes: { ...DEFAULT_LAYOUT_SIZES },
    layoutCustomized: false,
    notificationsEnabled: false,
    lastNotifiedDate: '',
    keyDatesSeenDate: '',
    scratchpad: '',
    utmPresets: [
      {
        id: 'p1',
        label: 'Instagram Bio',
        source: 'instagram',
        medium: 'social',
        campaign: 'profile_bio',
        content: 'link_in_bio',
        term: ''
      },
      {
        id: 'p2',
        label: 'Newsletter CTA',
        source: 'newsletter',
        medium: 'email',
        campaign: 'weekly_digest',
        content: 'primary_cta',
        term: ''
      }
    ]
  };
}

function hasChromeStorage() {
  return (
    typeof chrome !== 'undefined' &&
    chrome.storage &&
    chrome.storage.local &&
    typeof chrome.storage.local.get === 'function'
  );
}

function normalizeTask(task, customTagsList = []) {
  const tagsById = new Set(customTagsList.map((t) => t.id));
  const idByName = new Map(customTagsList.map((t) => [t.name.toLowerCase(), t.id]));
  const rawIds = Array.isArray(task.tagIds)
    ? task.tagIds
    : (Array.isArray(task.tags) ? task.tags : (task.tag ? [task.tag] : []));
  const tagIds = [];
  rawIds.forEach((entry) => {
    const val = String(entry || '').trim();
    if (!val) return;
    let resolved = '';
    if (tagsById.has(val)) resolved = val;
    else if (idByName.has(val.toLowerCase())) resolved = idByName.get(val.toLowerCase());
    if (resolved && !tagIds.includes(resolved)) tagIds.push(resolved);
  });
  const dueDate = typeof task.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate.trim())
    ? task.dueDate.trim()
    : '';
  return {
    id: task.id || `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    text: String(task.text || ''),
    tagIds,
    note: typeof task.note === 'string' ? task.note : '',
    dueDate,
    done: Boolean(task.done)
  };
}

function mergeWithDefaults(raw) {
  const defaults = getDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;

  const seenTagIds = new Set();
  const normalizedTags = (Array.isArray(raw.customTags) ? raw.customTags : defaults.customTags)
    .filter((t) => t && typeof t.name === 'string' && t.name.trim())
    .map((t) => {
      const cleanName = t.name.trim().slice(0, 24);
      let id = typeof t.id === 'string' && t.id.trim() ? t.id.trim() : makeTagId(cleanName);
      if (seenTagIds.has(id)) id = makeTagId(cleanName);
      seenTagIds.add(id);
      return {
        id,
        name: cleanName,
        color: /^#[0-9a-f]{6}$/i.test(t.color || '') ? t.color : '#78716C'
      };
    });

  let campaigns = defaults.campaigns;
  if (Array.isArray(raw.campaigns)) {
    campaigns = raw.campaigns.map((c) => ({
      id: c.id || `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: String(c.name || 'Campaign'),
      datetime: c.datetime || (c.date ? `${c.date}T09:00` : futureIso(7)),
      color: c.color || '#D97736',
      pinned: Boolean(c.pinned)
    }));
  }

  return {
    ...defaults,
    ...raw,
    hasSeenWelcome: typeof raw.hasSeenWelcome === 'boolean' ? raw.hasSeenWelcome : false,
    role: typeof raw.role === 'string' && raw.role ? raw.role : null,
    hasPickedRole: typeof raw.hasPickedRole === 'boolean' ? raw.hasPickedRole : false,
    tasksEdited: typeof raw.tasksEdited === 'boolean' ? raw.tasksEdited : false,
    countdownLabelEdited: typeof raw.countdownLabelEdited === 'boolean' ? raw.countdownLabelEdited : false,
    defaultDrawerTab: raw.defaultDrawerTab === 'utm' ? 'utm' : 'scratchpad',
    lang: raw.lang === 'fa' ? 'fa' : 'en',
    theme: raw.theme === 'light' ? 'light' : 'dark',
    visualTheme: VALID_VISUAL_THEMES.includes(raw.visualTheme) ? raw.visualTheme : 'stealth',
    wallpaper: (() => {
      const wp = raw.wallpaper && typeof raw.wallpaper === 'object' ? raw.wallpaper : {};
      const customDataUrl = typeof wp.customDataUrl === 'string' && wp.customDataUrl.startsWith('data:image/') ? wp.customDataUrl : null;
      let id = typeof wp.id === 'string' && VALID_WALLPAPER_IDS.includes(wp.id) ? wp.id : 'off';
      if (id === 'custom' && !customDataUrl) id = 'off';
      const dim = typeof wp.dim === 'number' && Number.isFinite(wp.dim) ? Math.max(0, Math.min(75, Math.round(wp.dim))) : 36;
      const blur = typeof wp.blur === 'number' && Number.isFinite(wp.blur) ? Math.max(0, Math.min(24, Math.round(wp.blur))) : 0;
      return { id, dim, blur, customDataUrl };
    })(),
    enFont: VALID_EN_FONTS.includes(raw.enFont) ? raw.enFont : 'fredoka',
    faFont: ['vazirmatn', 'rokh', 'anjoman', 'custom'].includes(raw.faFont) ? raw.faFont : 'vazirmatn',
    customFont: raw.customFont && raw.customFont.dataUrl ? raw.customFont : null,
    clockStyle: ['sans', 'serif', 'analog'].includes(raw.clockStyle) ? raw.clockStyle : 'sans',
    searchEngine: VALID_ENGINES.includes(raw.searchEngine) ? raw.searchEngine : 'google',
    searchOpenMode: VALID_SEARCH_MODES.includes(raw.searchOpenMode) ? raw.searchOpenMode : 'popup',
    searchPopupSize: VALID_POPUP_SIZES.includes(raw.searchPopupSize) ? raw.searchPopupSize : 'compact',
    calendars: { ...defaults.calendars, ...(raw.calendars || {}) },
    widgets: { ...defaults.widgets, ...(raw.widgets || {}), headlineFeed: raw.widgets && raw.widgets.headlineFeed === true },
    campaigns,
    customTags: normalizedTags,
    dailyFocus: (() => {
      const df = raw.dailyFocus && typeof raw.dailyFocus === 'object' ? raw.dailyFocus : {};
      const dateKey = typeof df.dateKey === 'string' && df.dateKey ? df.dateKey : (typeof df.date === 'string' && df.date ? df.date : todayDateStr());
      const durationMin = [30, 60, 90].includes(Number(df.durationMin)) ? Number(df.durationMin) : 30;
      const maxSec = durationMin * 60;
      const running = df.running === true && typeof df.endsAt === 'number' && Number.isFinite(df.endsAt);
      const pausedRemainingSec = typeof df.pausedRemainingSec === 'number' && Number.isFinite(df.pausedRemainingSec)
        ? Math.max(0, Math.min(maxSec, Math.round(df.pausedRemainingSec)))
        : maxSec;
      return {
        date: dateKey,
        dateKey,
        text: typeof df.text === 'string' ? df.text : '',
        durationMin,
        startedAt: typeof df.startedAt === 'number' && Number.isFinite(df.startedAt) ? df.startedAt : null,
        endsAt: running ? df.endsAt : null,
        pausedRemainingSec,
        running
      };
    })(),
    tasks: Array.isArray(raw.tasks) ? raw.tasks.map((t) => normalizeTask(t, normalizedTags)) : defaults.tasks,
    dockLinks: Array.isArray(raw.dockLinks) ? raw.dockLinks : defaults.dockLinks,
    utmPresets: Array.isArray(raw.utmPresets) ? raw.utmPresets : defaults.utmPresets,
    gcalIcalUrl: typeof raw.gcalIcalUrl === 'string' ? raw.gcalIcalUrl : '',
    gcalSampleMode: typeof raw.gcalSampleMode === 'boolean' ? raw.gcalSampleMode : false,
    sheetsExpanded: typeof raw.sheetsExpanded === 'boolean' ? raw.sheetsExpanded : false,
    activeSheetId: typeof raw.activeSheetId === 'string' ? raw.activeSheetId : 'demo-sheet-1',
    linkedSheets: Array.isArray(raw.linkedSheets) ? raw.linkedSheets.slice(0, 3) : defaults.linkedSheets,
    pinnedLinks: Array.isArray(raw.pinnedLinks)
      ? raw.pinnedLinks
          .filter((item) => item && typeof item.url === 'string' && item.url.trim())
          .map((item, idx) => ({
            id: typeof item.id === 'string' && item.id ? item.id : `lnk_${Date.now()}_${idx}`,
            title: typeof item.title === 'string' && item.title.trim() ? item.title.trim().slice(0, 60) : item.url.trim().slice(0, 60),
            url: item.url.trim(),
            note: typeof item.note === 'string' ? item.note.trim().slice(0, 80) : '',
            createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now()
          }))
      : [],
    notificationsEnabled: typeof raw.notificationsEnabled === 'boolean' ? raw.notificationsEnabled : false,
    lastNotifiedDate: typeof raw.lastNotifiedDate === 'string' ? raw.lastNotifiedDate : '',
    keyDatesSeenDate: typeof raw.keyDatesSeenDate === 'string' ? raw.keyDatesSeenDate : '',
    headlineCategory: ['ALL', 'Marketing', 'Branding', 'AI', 'Product Design', 'Vibe Coding', 'Graphic Design', 'Product'].includes(raw.headlineCategory) ? raw.headlineCategory : 'ALL',
    layoutOrder: (() => {
      const base = Array.isArray(raw.layoutOrder) ? raw.layoutOrder.filter((k) => DEFAULT_LAYOUT_ORDER.includes(k)) : [];
      DEFAULT_LAYOUT_ORDER.forEach((k) => { if (!base.includes(k)) base.push(k); });
      return base;
    })(),
    layoutSizes: (() => {
      const out = { ...DEFAULT_LAYOUT_SIZES };
      if (raw.layoutSizes && typeof raw.layoutSizes === 'object') {
        DEFAULT_LAYOUT_ORDER.forEach((k) => {
          if (raw.layoutSizes[k] === 'half' || raw.layoutSizes[k] === 'full') out[k] = raw.layoutSizes[k];
        });
      }
      return out;
    })(),
    layoutCustomized: typeof raw.layoutCustomized === 'boolean' ? raw.layoutCustomized : false,
    scratchpad: typeof raw.scratchpad === 'string' ? raw.scratchpad : ''
  };
}

export async function loadState() {
  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        if (chrome.runtime && chrome.runtime.lastError) {
          resolve(getDefaultState());
          return;
        }
        resolve(mergeWithDefaults(result[STORAGE_KEY]));
      });
    });
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return mergeWithDefaults(raw ? JSON.parse(raw) : null);
  } catch {
    return getDefaultState();
  }
}

export async function saveState(state) {
  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEY]: state }, () => resolve());
    });
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota limits
  }
}

export function validateImportedState(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid JSON backup structure.');
  }
  if (!('tasks' in parsed) && !('dockLinks' in parsed) && !('campaigns' in parsed) && !('theme' in parsed)) {
    throw new Error('File does not match pik backup format.');
  }
  return mergeWithDefaults(parsed);
}
