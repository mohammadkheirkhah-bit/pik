// ==========================================================================
// pik v2.5 — Linked Google Sheets CSV Parser & URL Resolver
// Supports:
//  - Standard Sheets URLs: /spreadsheets/d/{id}/edit#gid={gid}
//  - Direct published CSV:  /pub?output=csv
//  - Demo sample sheet for immediate zero-network preview
// ==========================================================================

export const MAX_LINKED_SHEETS = 3;

export const DEMO_SHEET_ROWS = [
  ['Campaign', 'Channel', 'Status', 'Owner', 'Due', 'Primary KPI'],
  ['Q1 Brand Launch', 'Paid Search', 'In Progress', 'Sara', 'Jan 12', 'ROAS 3.8x'],
  ['SEO Technical Audit', 'Organic', 'Review', 'Ali', 'Jan 03', '+18% Clicks'],
  ['Newsletter Refresh', 'Email', 'Scheduled', 'Mina', 'Jan 26', '42% Open'],
  ['Product Demo Reels', 'Instagram', 'Drafting', 'Reza', 'Jan 15', '120k Views'],
  ['Landing Page CRO', 'Web', 'Live', 'Neda', 'Jan 08', '4.6% CVR'],
  ['Winter Promo Banner', 'Display', 'QA', 'Omid', 'Jan 18', '1.9% CTR'],
  ['Case Study: Retail', 'Blog / SEO', 'Brief', 'Sara', 'Jan 29', '60 Leads']
];

export function parseGoogleSheetUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return { valid: false, reason: 'empty' };

  let urlObj;
  try {
    urlObj = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return { valid: false, reason: 'invalid_url' };
  }

  // Case 1: direct published CSV URL
  if (urlObj.hostname.includes('docs.google.com') && /output=csv|format=csv/i.test(urlObj.search)) {
    return {
      valid: true,
      sheetId: 'pub',
      gid: urlObj.searchParams.get('gid') || '0',
      csvUrl: urlObj.toString(),
      openUrl: urlObj.toString()
    };
  }

  // Case 2: standard Google Sheet URL /spreadsheets/d/{sheetId}/...
  const idMatch = urlObj.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlObj.hostname.includes('docs.google.com') && idMatch) {
    const sheetId = idMatch[1];
    let gid = urlObj.searchParams.get('gid') || '';
    if (!gid && urlObj.hash) {
      const hashMatch = urlObj.hash.match(/gid=(\d+)/);
      if (hashMatch) gid = hashMatch[1];
    }
    if (!gid) gid = '0';
    return {
      valid: true,
      sheetId,
      gid,
      csvUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`,
      openUrl: urlObj.toString()
    };
  }

  return { valid: false, reason: 'not_sheets' };
}

export function parseCsv(text, maxRows = 15) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell.trim());
        if (row.some(Boolean)) rows.push(row);
        row = [];
        cell = '';
        i++;
        if (rows.length >= maxRows) break;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell.trim());
        if (row.some(Boolean)) rows.push(row);
        row = [];
        cell = '';
        if (rows.length >= maxRows) break;
      } else {
        cell += ch;
      }
    }
  }

  if (rows.length < maxRows && (cell.length > 0 || row.length > 0)) {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
  }
  return rows;
}

export async function fetchSheetRows(sheet, maxRows = 15) {
  if (!sheet) return { ok: false, errorType: 'empty' };
  if (sheet.demo) {
    return { ok: true, rows: DEMO_SHEET_ROWS.slice(0, maxRows), isDemo: true };
  }

  const parsed = parseGoogleSheetUrl(sheet.url);
  if (!parsed.valid) {
    return { ok: false, errorType: 'invalid_url', openUrl: sheet.url };
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    const resp = await fetch(parsed.csvUrl, {
      method: 'GET',
      credentials: 'omit',
      signal: ctrl.signal
    });
    clearTimeout(timer);

    if (!resp.ok) {
      return {
        ok: false,
        errorType: resp.status === 401 || resp.status === 403 ? 'private' : 'http',
        status: resp.status,
        openUrl: parsed.openUrl
      };
    }

    const text = await resp.text();
    if (!text.trim()) {
      return { ok: false, errorType: 'empty_csv', openUrl: parsed.openUrl };
    }
    if (/^\s*<!doctype html|<html/i.test(text)) {
      return { ok: false, errorType: 'private', openUrl: parsed.openUrl };
    }

    const rows = parseCsv(text, maxRows);
    if (!rows.length) {
      return { ok: false, errorType: 'empty_csv', openUrl: parsed.openUrl };
    }

    return { ok: true, rows, isDemo: false, openUrl: parsed.openUrl };
  } catch (err) {
    return {
      ok: false,
      errorType: 'cors_or_offline',
      openUrl: parsed.openUrl
    };
  }
}
