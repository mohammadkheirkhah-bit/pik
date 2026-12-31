// ==========================================================================
// pik v3.1 — Quiet, Minimal In-Extension Update Notifier
// MV3-compliant: fetches JSON metadata only (zero remote code, zero tracking).
// Throttled to at most once every 24 hours on background checks.
// ==========================================================================

export const CURRENT_VERSION = '3.8.8';
export const VERSION_JSON_URL = 'https://raw.githubusercontent.com/mohammadkheirkhah-bit/pik/main/version.json';
export const RELEASES_FALLBACK_URL = 'https://github.com/mohammadkheirkhah-bit/pik/releases/latest';
export const UPDATE_CACHE_KEY = 'pik_update_cache_v1';
export const CHECK_INTERVAL_MS = 60 * 60 * 1000; // 60 minutes (auto-check without spamming)

export function compareSemver(a, b) {
  const pa = String(a || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

function hasChromeLocal() {
  try {
    return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  } catch {
    return false;
  }
}

export async function loadUpdateCache() {
  const defaults = {
    lastCheckedAt: 0,
    latestVersion: '',
    downloadUrl: '',
    notes: '',
    dismissedVersion: ''
  };
  if (hasChromeLocal()) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get([UPDATE_CACHE_KEY], (res) => {
          resolve({ ...defaults, ...(res && res[UPDATE_CACHE_KEY] ? res[UPDATE_CACHE_KEY] : {}) });
        });
      } catch {
        resolve(defaults);
      }
    });
  }
  try {
    const raw = window.localStorage.getItem(UPDATE_CACHE_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export async function saveUpdateCache(cache) {
  if (hasChromeLocal()) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.set({ [UPDATE_CACHE_KEY]: cache }, () => resolve());
      } catch {
        resolve();
      }
    });
  }
  try {
    window.localStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify(cache));
  } catch {}
}

export function hasNewerVersion(cache, currentVersion = CURRENT_VERSION) {
  if (!cache || !cache.latestVersion) return false;
  return compareSemver(cache.latestVersion, currentVersion) > 0;
}

export function isUpdateAvailable(cache, currentVersion = CURRENT_VERSION) {
  if (!hasNewerVersion(cache, currentVersion)) return false;
  if (cache.dismissedVersion && cache.dismissedVersion === cache.latestVersion) return false;
  return true;
}

export async function checkForUpdates({ manual = false, currentVersion = CURRENT_VERSION, fetchImpl = fetch } = {}) {
  const cache = await loadUpdateCache();
  const now = Date.now();

  if (!manual && cache.lastCheckedAt && (now - cache.lastCheckedAt) < CHECK_INTERVAL_MS) {
    return {
      ok: true,
      skipped: true,
      updateAvailable: isUpdateAvailable(cache, currentVersion),
      hasNewer: hasNewerVersion(cache, currentVersion),
      cache
    };
  }

  try {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 6000) : null;
    const resp = await fetchImpl(`${VERSION_JSON_URL}?t=${now}`, {
      method: 'GET',
      cache: 'no-store',
      credentials: 'omit',
      signal: ctrl ? ctrl.signal : undefined
    });
    if (timer) clearTimeout(timer);

    if (!resp || !resp.ok) {
      return { ok: false, error: 'http', status: resp ? resp.status : 0, cache };
    }

    const data = await resp.json();
    const latestVersion = typeof data.version === 'string' ? data.version.trim().replace(/^v/i, '') : '';
    const downloadUrl =
      typeof data.downloadUrl === 'string' && /^https:\/\//i.test(data.downloadUrl.trim())
        ? data.downloadUrl.trim()
        : RELEASES_FALLBACK_URL;
    const notes = typeof data.notes === 'string' ? data.notes.trim().slice(0, 180) : '';

    const updated = {
      ...cache,
      lastCheckedAt: now,
      latestVersion: latestVersion || cache.latestVersion,
      downloadUrl,
      notes
    };
    await saveUpdateCache(updated);

    return {
      ok: true,
      skipped: false,
      updateAvailable: isUpdateAvailable(updated, currentVersion),
      hasNewer: hasNewerVersion(updated, currentVersion),
      cache: updated
    };
  } catch {
    return { ok: false, error: 'network', cache };
  }
}

export async function dismissUpdateVersion(version) {
  const cache = await loadUpdateCache();
  const updated = { ...cache, dismissedVersion: String(version || '').trim().replace(/^v/i, '') };
  await saveUpdateCache(updated);
  return updated;
}
