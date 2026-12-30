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

export const VALID_VISUAL_THEMES = ['editorial', 'glass', 'stealth'];

export const TASK_TAGS = ['SEO', 'Content', 'Ads', 'Social', 'Design', 'Launch', 'Review', 'Urgent'];

export const TAG_PALETTE = [
  '#2F7D55', '#3B63C4', '#D97736', '#A84A7F',
  '#7C5CBF', '#0E8A8F', '#B45309', '#C0392B',
  '#64748B', '#52525B'
];

export const DEFAULT_CUSTOM_TAGS = [
  { name: 'SEO', color: '#2F7D55' },
  { name: 'Content', color: '#3B63C4' },
  { name: 'Ads', color: '#D97736' },
  { name: 'Social', color: '#A84A7F' },
  { name: 'Design', color: '#7C5CBF' },
  { name: 'Launch', color: '#0E8A8F' },
  { name: 'Review', color: '#B45309' },
  { name: 'Urgent', color: '#C0392B' }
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

const VALID_ENGINES = ['google', 'youtube', 'chatgpt'];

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
    version: 3.6,
    hasSeenWelcome: false,
    role: null,
    hasPickedRole: false,
    tasksEdited: false,
    countdownLabelEdited: false,
    defaultDrawerTab: 'scratchpad',
    lang: 'en',
    theme: 'dark',
    visualTheme: 'stealth',
    enFont: 'fredoka',
    faFont: 'vazirmatn',
    customFont: null,
    clockStyle: 'sans',
    searchEngine: 'google',
    searchOpenMode: 'popup',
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
    campaigns: [
      {
        id: 'c1',
        name: 'Q1 Launch Campaign',
        datetime: futureIso(14, '09:00'),
        color: '#D97736',
        pinned: true
      },
      {
        id: 'c2',
        name: 'SEO Technical Audit',
        datetime: futureIso(4, '17:00'),
        color: '#2F7D55',
        pinned: true
      },
      {
        id: 'c3',
        name: 'Newsletter Refresh',
        datetime: futureIso(28, '10:30'),
        color: '#3B63C4',
        pinned: false
      }
    ],
    tasks: [
      {
        id: 't1',
        text: 'Audit click drop on top landing pages in Search Console',
        tags: ['SEO', 'Urgent'],
        note: 'Compare last 28 days vs previous period for /pricing and /features.',
        done: false
      },
      {
        id: 't2',
        text: 'Finalize editorial brief & headline variations',
        tags: ['Content', 'Review'],
        note: 'Include 3 curiosity-led headlines and internal links to the pillar guide.',
        done: false
      },
      {
        id: 't3',
        text: 'Review ROAS & daily pacing in Google Ads',
        tags: ['Ads'],
        note: '',
        done: true
      }
    ],
    dockLinks: DEFAULT_DOCK_LINKS.map((l) => ({ ...l })),
    pinnedLinks: [],
    headlineCategory: 'ALL',
    layoutOrder: [...DEFAULT_LAYOUT_ORDER],
    layoutSizes: { ...DEFAULT_LAYOUT_SIZES },
    layoutCustomized: false,
    notificationsEnabled: false,
    lastNotifiedDate: '',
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

function normalizeTask(task, allowedTags = null) {
  const validList = Array.isArray(allowedTags) && allowedTags.length ? allowedTags : null;
  const rawTags = Array.isArray(task.tags)
    ? task.tags
    : task.tag
    ? [task.tag]
    : [];
  const tags = rawTags
    .map((x) => String(x || '').trim())
    .filter((x) => x && (!validList || validList.includes(x)))
    .slice(0, 2);
  const dueDate = typeof task.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate.trim())
    ? task.dueDate.trim()
    : '';
  return {
    id: task.id || `t_${Date.now()}`,
    text: String(task.text || ''),
    tags,
    note: typeof task.note === 'string' ? task.note : '',
    dueDate,
    done: Boolean(task.done)
  };
}

function mergeWithDefaults(raw) {
  const defaults = getDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;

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
    customTags: Array.isArray(raw.customTags)
      ? raw.customTags
          .filter((t) => t && typeof t.name === 'string' && t.name.trim())
          .map((t) => ({ name: t.name.trim().slice(0, 20), color: /^#[0-9a-f]{6}$/i.test(t.color || '') ? t.color : '#78716C' }))
      : defaults.customTags,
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
    tasks: Array.isArray(raw.tasks) ? raw.tasks.map((t) => normalizeTask(t, null)) : defaults.tasks,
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
