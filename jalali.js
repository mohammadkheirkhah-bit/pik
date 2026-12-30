// Offline Gregorian + Iranian Jalali + Afghan Solar Hijri conversion

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export const JALALI_MONTHS_FA = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

export const JALALI_MONTHS_EN = [
  'Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar',
  'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'
];

export const AFGHAN_MONTHS_FA = [
  'حمل', 'ثور', 'جوزا', 'سرطان', 'اسد', 'سنبله',
  'میزان', 'عقرب', 'قوس', 'جدی', 'دلو', 'حوت'
];

export const AFGHAN_MONTHS_EN = [
  'Hamal', 'Sawr', 'Jawza', 'Saratan', 'Asad', 'Sunbula',
  'Mizan', 'Aqrab', 'Qaws', 'Jadi', 'Dalw', 'Hut'
];

export const GREGORIAN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export const WEEKDAYS_FA = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'
];

export const WEEKDAYS_EN = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
];

export function toPersianDigits(input) {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/**
 * Kazimierz M. Borkowski / Jalaali conversion (shared Solar Hijri epoch for Iran & Afghanistan)
 */
export function gregorianToJalali(gy, gm, gd) {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    g_d_m[gm - 1];

  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  let jm, jd;
  if (days < 186) {
    jm = 1 + Math.floor(days / 31);
    jd = 1 + (days % 31);
  } else {
    jm = 7 + Math.floor((days - 186) / 30);
    jd = 1 + ((days - 186) % 30);
  }

  return { jy, jm, jd };
}

export function formatAllDates(date = new Date(), lang = 'en') {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();
  const dow = date.getDay();
  const { jy, jm, jd } = gregorianToJalali(gy, gm, gd);

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const timeRaw = `${hh}:${mm}`;

  const hour = date.getHours();
  let greetingKey = 'morning';
  if (hour >= 12 && hour < 17) greetingKey = 'afternoon';
  else if (hour >= 17 && hour < 22) greetingKey = 'evening';
  else if (hour >= 22 || hour < 5) greetingKey = 'night';

  if (lang === 'fa') {
    return {
      time: toPersianDigits(timeRaw),
      gregorian: `${WEEKDAYS_EN[dow]}, ${gd} ${GREGORIAN_MONTHS_SHORT[gm - 1]} ${gy}`,
      jalali: `${WEEKDAYS_FA[dow]}، ${toPersianDigits(jd)} ${JALALI_MONTHS_FA[jm - 1]} ${toPersianDigits(jy)}`,
      afghan: `${toPersianDigits(jd)} ${AFGHAN_MONTHS_FA[jm - 1]} ${toPersianDigits(jy)}`,
      greetingKey
    };
  }

  return {
    time: timeRaw,
    gregorian: `${WEEKDAYS_EN[dow]}, ${GREGORIAN_MONTHS_SHORT[gm - 1]} ${gd}`,
    jalali: `${jd} ${JALALI_MONTHS_EN[jm - 1]} ${jy}`,
    afghan: `${jd} ${AFGHAN_MONTHS_EN[jm - 1]} ${jy}`,
    greetingKey
  };
}

export function getCountdownParts(isoDateTimeStr, now = new Date()) {
  if (!isoDateTimeStr) return null;
  const target = new Date(isoDateTimeStr);
  if (Number.isNaN(target.getTime())) return null;
  const diffMs = target.getTime() - now.getTime();
  const past = diffMs < 0;
  const absSec = Math.floor(Math.abs(diffMs) / 1000);
  const days = Math.floor(absSec / 86400);
  const hours = Math.floor((absSec % 86400) / 3600);
  const minutes = Math.floor((absSec % 3600) / 60);
  const seconds = absSec % 60;
  return { past, diffMs, days, hours, minutes, seconds };
}

export function formatCountdownString(parts, lang = 'en') {
  if (!parts) return '—';
  const pad = (n) => String(n).padStart(2, '0');
  if (lang === 'fa') {
    const str = `${toPersianDigits(parts.days)}ر · ${toPersianDigits(pad(parts.hours))}س · ${toPersianDigits(pad(parts.minutes))}د · ${toPersianDigits(pad(parts.seconds))}ث`;
    return parts.past ? `${str} پیش` : str;
  }
  const str = `${parts.days}d · ${pad(parts.hours)}h · ${pad(parts.minutes)}m · ${pad(parts.seconds)}s`;
  return parts.past ? `${str} ago` : str;
}
