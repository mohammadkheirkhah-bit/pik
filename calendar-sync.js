// ==========================================================================
// pik v3.2 — Lightweight Local Google Calendar (.ics Secret URL) Sync Engine
// Zero-cost, zero Google Cloud OAuth setup required for unpacked extensions.
// Supports: VEVENT, SUMMARY, DTSTART/DTEND (UTC Z, VALUE=DATE, local, TZID),
//           folded lines, LOCATION, URL/Meet link extraction, DAILY/WEEKLY RRULE.
// ==========================================================================

export const GCAL_CACHE_KEY = 'pik_gcal_cache_v1';
export const GCAL_REFRESH_MS = 30 * 60 * 1000; // 30 minutes

const TZ_OFFSETS_MIN = {
  'UTC': 0,
  'GMT': 0,
  'Asia/Tehran': 210, // +03:30 (Iran no longer observes DST since 2022)
  'Asia/Kabul': 270,  // +04:30
  'Asia/Dubai': 240,  // +04:00
  'Europe/London': 0,
  'Europe/Berlin': 60,
  'Europe/Paris': 60,
  'America/New_York': -300,
  'America/Los_Angeles': -480
};

export const SAMPLE_GCAL_EVENTS = (() => {
  const now = new Date();
  const make = (offsetMin, durMin, summary, location, url) => {
    const start = new Date(now.getTime() + offsetMin * 60000);
    const end = new Date(start.getTime() + durMin * 60000);
    return {
      summary,
      startMs: start.getTime(),
      endMs: end.getTime(),
      allDay: false,
      location,
      url
    };
  };
  return [
    make(40, 30, 'Q1 Content Sprint Sync', 'Google Meet', 'https://meet.google.com/'),
    make(185, 45, 'SEO Technical Audit Review', 'Google Meet', 'https://meet.google.com/'),
    make(1440, 60, 'Paid Media Budget Check-in', 'Calendar Event', 'https://calendar.google.com/')
  ];
})();

function unfoldIcs(raw) {
  return String(raw || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
}

function unescapeIcsText(val) {
  return String(val || '')
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

export function parseIcsDate(rawVal, paramsStr = '') {
  const val = String(rawVal || '').trim();
  const isAllDay = /VALUE=DATE\b/i.test(paramsStr) || /^\d{8}$/.test(val);

  if (isAllDay) {
    const m = val.match(/^(\d{4})(\d{2})(\d{2})/);
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
    return { ms: d.getTime(), allDay: true };
  }

  const m = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/i);
  if (!m) return null;

  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const min = Number(m[5]);
  const sec = Number(m[6] || 0);
  const isUtc = !!m[7];

  if (isUtc) {
    return { ms: Date.UTC(year, month, day, hour, min, sec), allDay: false };
  }

  const tzMatch = paramsStr.match(/TZID=([^;:]+)/i);
  if (tzMatch) {
    const tzid = tzMatch[1].replace(/^"|"$/g, '').trim();
    if (Object.prototype.hasOwnProperty.call(TZ_OFFSETS_MIN, tzid)) {
      const offsetMs = TZ_OFFSETS_MIN[tzid] * 60000;
      return { ms: Date.UTC(year, month, day, hour, min, sec) - offsetMs, allDay: false };
    }
  }

  // Local time fallback
  return { ms: new Date(year, month, day, hour, min, sec).getTime(), allDay: false };
}

function extractMeetOrUrl(props) {
  const explicitUrl = props.URL ? unescapeIcsText(props.URL.val) : '';
  if (/^https?:\/\//i.test(explicitUrl)) return explicitUrl;

  const haystack = `${props.LOCATION ? props.LOCATION.val : ''} ${props.DESCRIPTION ? props.DESCRIPTION.val : ''}`;
  const meetMatch = haystack.match(/https:\/\/meet\.google\.com\/[a-z0-9-]+/i);
  if (meetMatch) return meetMatch[0];

  const anyUrl = haystack.match(/https?:\/\/[^\s\\,;<>"]+/i);
  if (anyUrl) return anyUrl[0];

  return 'https://calendar.google.com/';
}

function expandRecurring(baseEvent, rruleStr, nowMs, horizonMs, maxOut = 3) {
  const out = [];
  const freqMatch = rruleStr.match(/FREQ=(DAILY|WEEKLY)/i);
  if (!freqMatch) return [baseEvent];

  const stepDays = freqMatch[1].toUpperCase() === 'DAILY' ? 1 : 7;
  const intMatch = rruleStr.match(/INTERVAL=(\d+)/i);
  const interval = intMatch ? Math.max(1, parseInt(intMatch[1], 10)) : 1;
  const stepMs = stepDays * interval * 86400000;

  let untilMs = horizonMs;
  const untilMatch = rruleStr.match(/UNTIL=([0-9TZ]+)/i);
  if (untilMatch) {
    const u = parseIcsDate(untilMatch[1], '');
    if (u) untilMs = Math.min(horizonMs, u.ms);
  }

  const countMatch = rruleStr.match(/COUNT=(\d+)/i);
  const maxCount = countMatch ? Math.min(500, parseInt(countMatch[1], 10)) : 500;
  const durMs = Math.max(0, (baseEvent.endMs || baseEvent.startMs) - baseEvent.startMs);

  let curStart = baseEvent.startMs;
  for (let i = 0; i < maxCount && curStart <= untilMs && out.length < maxOut; i++) {
    const curEnd = curStart + durMs;
    if (curEnd >= nowMs - 5 * 60000) {
      out.push({ ...baseEvent, startMs: curStart, endMs: curEnd });
    }
    curStart += stepMs;
  }
  return out;
}

export function parseIcsEvents(icsText, { nowMs = Date.now(), maxEvents = 3, horizonDays = 14 } = {}) {
  const unfolded = unfoldIcs(icsText);
  const blocks = unfolded.split(/BEGIN:VEVENT\r?\n/i).slice(1);
  const horizonMs = nowMs + horizonDays * 86400000;
  const results = [];

  for (const rawBlock of blocks) {
    const body = rawBlock.split(/END:VEVENT/i)[0];
    const lines = body.split(/\r?\n/);
    const props = {};

    for (const line of lines) {
      if (!line.trim()) continue;
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      const left = line.slice(0, colonIdx);
      const val = line.slice(colonIdx + 1);
      const semiIdx = left.indexOf(';');
      const key = (semiIdx === -1 ? left : left.slice(0, semiIdx)).toUpperCase();
      const params = semiIdx === -1 ? '' : left.slice(semiIdx + 1);
      props[key] = { params, val };
    }

    if (!props.DTSTART) continue;
    const startParsed = parseIcsDate(props.DTSTART.val, props.DTSTART.params);
    if (!startParsed) continue;
    const endParsed = props.DTEND ? parseIcsDate(props.DTEND.val, props.DTEND.params) : null;

    const baseEvent = {
      summary: props.SUMMARY ? unescapeIcsText(props.SUMMARY.val) : '(No title)',
      startMs: startParsed.ms,
      endMs: endParsed ? endParsed.ms : startParsed.ms + (startParsed.allDay ? 86400000 : 1800000),
      allDay: startParsed.allDay,
      location: props.LOCATION ? unescapeIcsText(props.LOCATION.val) : '',
      url: extractMeetOrUrl(props)
    };

    if (props.RRULE && props.RRULE.val) {
      results.push(...expandRecurring(baseEvent, props.RRULE.val, nowMs, horizonMs, maxEvents));
    } else if (baseEvent.endMs >= nowMs - 5 * 60000 && baseEvent.startMs <= horizonMs) {
      results.push(baseEvent);
    }
  }

  results.sort((a, b) => a.startMs - b.startMs);
  return results.slice(0, maxEvents);
}

function hasChromeLocal() {
  try {
    return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  } catch {
    return false;
  }
}

export async function loadGcalCache() {
  const defaults = { lastFetchedAt: 0, events: [], url: '' };
  if (hasChromeLocal()) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get([GCAL_CACHE_KEY], (res) => {
          resolve({ ...defaults, ...(res && res[GCAL_CACHE_KEY] ? res[GCAL_CACHE_KEY] : {}) });
        });
      } catch {
        resolve(defaults);
      }
    });
  }
  try {
    const raw = window.localStorage.getItem(GCAL_CACHE_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export async function saveGcalCache(cache) {
  if (hasChromeLocal()) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.set({ [GCAL_CACHE_KEY]: cache }, () => resolve());
      } catch {
        resolve();
      }
    });
  }
  try {
    window.localStorage.setItem(GCAL_CACHE_KEY, JSON.stringify(cache));
  } catch {}
}


export function validateGcalUrl(rawUrl) {
  let url = String(rawUrl || '').trim();
  if (!url) return { ok: false, url: '', error: 'empty' };
  if (/^webcal:\/\//i.test(url)) {
    url = url.replace(/^webcal:\/\//i, 'https://');
  }
  if (!/^https:\/\//i.test(url) || !/calendar\.google\.com/i.test(url)) {
    return { ok: false, url, error: 'invalid_host' };
  }
  if (/\/public\/basic\.ics/i.test(url) || /\/calendar\/ical\/[^/]+\/public\//i.test(url)) {
    return { ok: false, url, error: 'public_url' };
  }
  if (/\/calendar\/u\/\d+\/r/i.test(url) || /\/calendar\/embed/i.test(url) || /\/calendar\/render/i.test(url) || !/\.ics(\?|$)/i.test(url)) {
    return { ok: false, url, error: 'web_page_url' };
  }
  return { ok: true, url, error: null };
}

export async function fetchGcalEvents(icalUrl, { force = false, fetchImpl = fetch } = {}) {
  const checked = validateGcalUrl(icalUrl);
  if (!checked.ok) return { ok: false, error: checked.error, url: checked.url, events: [] };
  const url = checked.url;

  const cache = await loadGcalCache();
  const now = Date.now();
  if (!force && cache.url === url && cache.lastFetchedAt && (now - cache.lastFetchedAt) < GCAL_REFRESH_MS) {
    return { ok: true, skipped: true, events: cache.events || [], lastFetchedAt: cache.lastFetchedAt };
  }

  try {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 15000) : null;
    const resp = await fetchImpl(url, {
      method: 'GET',
      credentials: 'omit',
      signal: ctrl ? ctrl.signal : undefined
    });
    if (timer) clearTimeout(timer);

    if (!resp || !resp.ok) {
      return { ok: false, error: 'http', status: resp ? resp.status : 0, events: cache.events || [] };
    }

    const text = await resp.text();
    if (!/BEGIN:VCALENDAR/i.test(text)) {
      return { ok: false, error: 'invalid_ics', events: cache.events || [] };
    }

    const events = parseIcsEvents(text, { nowMs: now, maxEvents: 3 });
    const updated = { lastFetchedAt: now, events, url };
    await saveGcalCache(updated);
    return { ok: true, skipped: false, events, lastFetchedAt: now };
  } catch (err) {
    const isTimeout = Boolean(err && (err.name === 'AbortError' || /abort|timeout/i.test(String(err.message || ''))));
    return {
      ok: false,
      error: isTimeout ? 'timeout' : 'network',
      detail: isTimeout ? 'timeout' : String((err && err.message) || ''),
      events: cache.events || []
    };
  }
}
