// Role-Based Onboarding & Smart Preset definitions for pik v3.3
// Row 1 (Google Workspace: Docs, Sheets, Gmail, Meet) always stays fixed.
// Row 2 dock tools, starter tasks, default countdown label, and default drawer tab
// adapt to the user's selected role. Switching roles in Settings never wipes user tasks or notes.

export const ROLE_PRESETS = [
  {
    id: 'content_creator',
    defaultModules: {"dailyFocus": true, "gcalStrip": true, "countdown": true, "tasks": true, "sheets": true, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Content Creator',
    labelFa: 'تولیدکننده محتوا',
    countdownLabelEn: 'Content Drop',
    countdownLabelFa: 'انتشار محتوا',
    defaultDrawerTab: 'scratchpad',
    dockLinks: [
      { id: 'cc-canva', title: 'Canva', url: 'https://www.canva.com', icon: 'grid' },
      { id: 'cc-ytstudio', title: 'YouTube Studio', url: 'https://studio.youtube.com', icon: 'analytics' },
      { id: 'cc-pinterest', title: 'Pinterest', url: 'https://www.pinterest.com', icon: 'eye' },
      { id: 'cc-capcut', title: 'CapCut', url: 'https://www.capcut.com', icon: 'pen' },
      { id: 'cc-notion', title: 'Notion', url: 'https://www.notion.so', icon: 'tag' },
      { id: 'cc-chatgpt', title: 'ChatGPT', url: 'https://chatgpt.com', icon: 'link' }
    ],
    starterTasksEn: [
      { text: 'Draft hook variations for the next short video', tags: ['Content', 'Social'] },
      { text: 'Design thumbnail concepts and check contrast', tags: ['Design'] },
      { text: 'Batch-schedule captions & upload assets', tags: ['Launch'] }
    ],
    starterTasksFa: [
      { text: 'نوشتن ۳ قلاب (Hook) برای ویدیوی بعدی', tags: ['Content', 'Social'] },
      { text: 'طراحی کاور / تامبنیل با کنتراست واضح', tags: ['Design'] },
      { text: 'زمان‌بندی کپشن‌ها و آپلود فایل‌ها', tags: ['Launch'] }
    ]
  },
  {
    id: 'content_manager',
    defaultModules: {"dailyFocus": true, "gcalStrip": true, "countdown": true, "tasks": true, "sheets": true, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Content Manager',
    labelFa: 'مدیر محتوا',
    countdownLabelEn: 'Editorial Sprint',
    countdownLabelFa: 'اسپرینت محتوایی',
    defaultDrawerTab: 'scratchpad',
    dockLinks: [
      { id: 'cm-notion', title: 'Notion', url: 'https://www.notion.so', icon: 'tag' },
      { id: 'cm-trello', title: 'Trello', url: 'https://trello.com', icon: 'grid' },
      { id: 'cm-ga4', title: 'GA4', url: 'https://analytics.google.com', icon: 'analytics' },
      { id: 'cm-semrush', title: 'Semrush', url: 'https://www.semrush.com', icon: 'search' },
      { id: 'cm-slack', title: 'Slack', url: 'https://slack.com', icon: 'link' },
      { id: 'cm-airtable', title: 'Airtable', url: 'https://airtable.com', icon: 'grid' }
    ],
    starterTasksEn: [
      { text: 'Review editorial briefs queued for this sprint', tags: ['Content', 'Review'] },
      { text: 'Audit top-performing blog posts for updates', tags: ['SEO', 'Content'] },
      { text: 'Align writers & designers on publishing dates', tags: ['Launch'] }
    ],
    starterTasksFa: [
      { text: 'بررسی بریف‌های محتوایی اسپرینت این هفته', tags: ['Content', 'Review'] },
      { text: 'بازبینی مقالات پربازدید برای آپدیت سئو', tags: ['SEO', 'Content'] },
      { text: 'هماهنگی نویسنده و طراح برای ددلاین انتشار', tags: ['Launch'] }
    ]
  },
  {
    id: 'marketing_manager',
    defaultModules: {"dailyFocus": true, "gcalStrip": true, "countdown": true, "tasks": true, "sheets": true, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Marketing Manager',
    labelFa: 'مدیر مارکتینگ',
    countdownLabelEn: 'Launch Week',
    countdownLabelFa: 'هفته لانچ',
    defaultDrawerTab: 'utm',
    dockLinks: [
      { id: 'mm-ga4', title: 'GA4', url: 'https://analytics.google.com', icon: 'analytics' },
      { id: 'mm-looker', title: 'Looker Studio', url: 'https://lookerstudio.google.com', icon: 'eye' },
      { id: 'mm-hubspot', title: 'HubSpot', url: 'https://app.hubspot.com', icon: 'tag' },
      { id: 'mm-slack', title: 'Slack', url: 'https://slack.com', icon: 'link' },
      { id: 'mm-notion', title: 'Notion', url: 'https://www.notion.so', icon: 'grid' },
      { id: 'mm-linkedin', title: 'LinkedIn', url: 'https://www.linkedin.com', icon: 'ads' }
    ],
    starterTasksEn: [
      { text: 'Review weekly channel KPIs and funnel drop-offs', tags: ['Review', 'Urgent'] },
      { text: 'Check Q1 launch campaign messaging & UTM links', tags: ['Launch', 'Ads'] },
      { text: 'Prepare concise stakeholder update summary', tags: ['Content'] }
    ],
    starterTasksFa: [
      { text: 'بررسی KPI هفتگی کانال‌ها و ریزش قیف فروش', tags: ['Review', 'Urgent'] },
      { text: 'تایید پیام کمپین و لینک‌های UTM لانچ', tags: ['Launch', 'Ads'] },
      { text: 'آماده‌سازی گزارش خلاصه برای تیم مدیریت', tags: ['Content'] }
    ]
  },
  {
    id: 'performance_marketer',
    defaultModules: {"dailyFocus": true, "gcalStrip": true, "countdown": true, "tasks": true, "sheets": true, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Performance Marketer',
    labelFa: 'پرفورمنس مارکتر',
    countdownLabelEn: 'Ad Sprint',
    countdownLabelFa: 'اسپرینت تبلیغات',
    defaultDrawerTab: 'utm',
    dockLinks: [
      { id: 'pm-gads', title: 'Google Ads', url: 'https://ads.google.com', icon: 'ads' },
      { id: 'pm-meta', title: 'Meta Ads', url: 'https://adsmanager.facebook.com', icon: 'grid' },
      { id: 'pm-ga4', title: 'GA4', url: 'https://analytics.google.com', icon: 'analytics' },
      { id: 'pm-gtm', title: 'Tag Manager', url: 'https://tagmanager.google.com', icon: 'tag' },
      { id: 'pm-looker', title: 'Looker Studio', url: 'https://lookerstudio.google.com', icon: 'eye' },
      { id: 'pm-clarity', title: 'Clarity', url: 'https://clarity.microsoft.com', icon: 'search' }
    ],
    starterTasksEn: [
      { text: 'Review ROAS, CPA & daily budget pacing', tags: ['Ads', 'Urgent'] },
      { text: 'Build tagged UTM links for new ad creatives', tags: ['Ads', 'Launch'] },
      { text: 'Check landing page recordings in Clarity', tags: ['Review'] }
    ],
    starterTasksFa: [
      { text: 'بررسی ROAS، CPA و مصرف بودجه روزانه', tags: ['Ads', 'Urgent'] },
      { text: 'ساخت لینک‌های UTM برای کریتیوهای جدید', tags: ['Ads', 'Launch'] },
      { text: 'چک کردن رفتار کاربران در Clarity', tags: ['Review'] }
    ]
  },
  {
    id: 'seo_specialist',
    defaultModules: {"dailyFocus": true, "gcalStrip": true, "countdown": false, "tasks": true, "sheets": true, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'SEO Specialist',
    labelFa: 'متخصص سئو',
    countdownLabelEn: 'Site Audit',
    countdownLabelFa: 'آدیت سایت',
    defaultDrawerTab: 'scratchpad',
    dockLinks: [
      { id: 'seo-gsc', title: 'Search Console', url: 'https://search.google.com/search-console', icon: 'search' },
      { id: 'seo-ga4', title: 'GA4', url: 'https://analytics.google.com', icon: 'analytics' },
      { id: 'seo-ahrefs', title: 'Ahrefs', url: 'https://app.ahrefs.com', icon: 'link' },
      { id: 'seo-semrush', title: 'Semrush', url: 'https://www.semrush.com', icon: 'tag' },
      { id: 'seo-psi', title: 'PageSpeed', url: 'https://pagespeed.web.dev', icon: 'eye' },
      { id: 'seo-trends', title: 'Google Trends', url: 'https://trends.google.com', icon: 'ads' }
    ],
    starterTasksEn: [
      { text: 'Audit click drop on top landing pages in GSC', tags: ['SEO', 'Urgent'] },
      { text: 'Check Core Web Vitals & indexing coverage', tags: ['SEO', 'Review'] },
      { text: 'Update internal links on pillar guide pages', tags: ['SEO', 'Content'] }
    ],
    starterTasksFa: [
      { text: 'بررسی افت کلیک صفحات اصلی در سرچ کنسول', tags: ['SEO', 'Urgent'] },
      { text: 'چک کردن Core Web Vitals و وضعیت ایندکس', tags: ['SEO', 'Review'] },
      { text: 'تقویت لینک‌سازی داخلی روی صفحات پیلار', tags: ['SEO', 'Content'] }
    ]
  },
  {
    id: 'social_media',
    defaultModules: {"dailyFocus": true, "gcalStrip": false, "countdown": true, "tasks": true, "sheets": false, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Social Media',
    labelFa: 'سوشال مدیا',
    countdownLabelEn: 'Drop Week',
    countdownLabelFa: 'هفته انتشار',
    defaultDrawerTab: 'scratchpad',
    dockLinks: [
      { id: 'sm-mbs', title: 'Meta Business Suite', url: 'https://business.facebook.com', icon: 'grid' },
      { id: 'sm-ig', title: 'Instagram', url: 'https://www.instagram.com', icon: 'eye' },
      { id: 'sm-li', title: 'LinkedIn', url: 'https://www.linkedin.com', icon: 'ads' },
      { id: 'sm-canva', title: 'Canva', url: 'https://www.canva.com', icon: 'pen' },
      { id: 'sm-yt', title: 'YouTube', url: 'https://www.youtube.com', icon: 'analytics' },
      { id: 'sm-buffer', title: 'Buffer', url: 'https://buffer.com', icon: 'link' }
    ],
    starterTasksEn: [
      { text: 'Reply to priority comments and DMs', tags: ['Social', 'Urgent'] },
      { text: 'Queue carousel & story sequence for tomorrow', tags: ['Social', 'Content'] },
      { text: 'Check saves, shares & top reach post', tags: ['Review'] }
    ],
    starterTasksFa: [
      { text: 'پاسخ به کامنت‌ها و دایرکت‌های مهم', tags: ['Social', 'Urgent'] },
      { text: 'زمان‌بندی اسلایدها و استوری‌های فردا', tags: ['Social', 'Content'] },
      { text: 'تحلیل سیو، شیر و بهترین پست هفته', tags: ['Review'] }
    ]
  },
  {
    id: 'designer',
    defaultModules: {"dailyFocus": true, "gcalStrip": false, "countdown": false, "tasks": true, "sheets": false, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Designer',
    labelFa: 'طراح',
    countdownLabelEn: 'Design Sprint',
    countdownLabelFa: 'اسپرینت طراحی',
    defaultDrawerTab: 'scratchpad',
    dockLinks: [
      { id: 'ds-figma', title: 'Figma', url: 'https://www.figma.com', icon: 'pen' },
      { id: 'ds-dribbble', title: 'Dribbble', url: 'https://dribbble.com', icon: 'eye' },
      { id: 'ds-behance', title: 'Behance', url: 'https://www.behance.net', icon: 'grid' },
      { id: 'ds-unsplash', title: 'Unsplash', url: 'https://unsplash.com', icon: 'search' },
      { id: 'ds-coolors', title: 'Coolors', url: 'https://coolors.co', icon: 'tag' },
      { id: 'ds-canva', title: 'Canva', url: 'https://www.canva.com', icon: 'link' }
    ],
    starterTasksEn: [
      { text: 'Polish hero hierarchy & spacing in Figma', tags: ['Design', 'Review'] },
      { text: 'Export clean SVG/WebP assets for handoff', tags: ['Design', 'Launch'] },
      { text: 'Collect 3 visual references for next concept', tags: ['Content'] }
    ],
    starterTasksFa: [
      { text: 'اصلاح سلسله‌مراتب و فاصله‌های هیرو در Figma', tags: ['Design', 'Review'] },
      { text: 'خروجی گرفتن SVG/WebP برای تحویل پروژه', tags: ['Design', 'Launch'] },
      { text: 'جمع‌آوری ۳ رفرنس بصری برای ایده بعدی', tags: ['Content'] }
    ]
  },
  {
    id: 'other',
    defaultModules: {"dailyFocus": true, "gcalStrip": true, "countdown": true, "tasks": true, "sheets": false, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Other (Product / Dev)',
    labelFa: 'سایر (محصول / برنامه‌نویسی)',
    countdownLabelEn: 'Ship Week',
    countdownLabelFa: 'هفته ریلیز',
    defaultDrawerTab: 'scratchpad',
    dockLinks: [
      { id: 'ot-github', title: 'GitHub', url: 'https://github.com', icon: 'link' },
      { id: 'ot-linear', title: 'Linear', url: 'https://linear.app', icon: 'tag' },
      { id: 'ot-figma', title: 'Figma', url: 'https://www.figma.com', icon: 'pen' },
      { id: 'ot-notion', title: 'Notion', url: 'https://www.notion.so', icon: 'grid' },
      { id: 'ot-vercel', title: 'Vercel', url: 'https://vercel.com', icon: 'analytics' },
      { id: 'ot-chatgpt', title: 'ChatGPT', url: 'https://chatgpt.com', icon: 'search' }
    ],
    starterTasksEn: [
      { text: 'Unblock highest-priority issue for this cycle', tags: ['Launch', 'Urgent'] },
      { text: 'Review open pull requests & specs', tags: ['Review'] },
      { text: 'Update changelog notes before release', tags: ['Content'] }
    ],
    starterTasksFa: [
      { text: 'برطرف کردن مهم‌ترین تسک این چرخه', tags: ['Launch', 'Urgent'] },
      { text: 'بررسی پول‌ریکوئست‌ها و داکیومنت فنی', tags: ['Review'] },
      { text: 'به‌روزرسانی یادداشت تغییرات نسخه جدید', tags: ['Content'] }
    ]
  },
  {
    id: 'video_editor',
    defaultModules: {"dailyFocus": true, "gcalStrip": false, "countdown": true, "tasks": true, "sheets": false, "search": true, "workspaceDock": true, "dock": true, "headlineFeed": false},
    labelEn: 'Video Editor',
    labelFa: 'ویدیو ادیتور',
    countdownLabelEn: 'Export Sprint',
    countdownLabelFa: 'اسپرینت تدوین',
    defaultDrawerTab: 'scratchpad',
    dockLinks: [
      { id: 've-capcut', title: 'CapCut', url: 'https://www.capcut.com', icon: 'pen' },
      { id: 've-ytstudio', title: 'YouTube Studio', url: 'https://studio.youtube.com', icon: 'analytics' },
      { id: 've-frameio', title: 'Frame.io', url: 'https://frame.io', icon: 'eye' },
      { id: 've-pexels', title: 'Pexels', url: 'https://www.pexels.com', icon: 'search' },
      { id: 've-envato', title: 'Envato', url: 'https://elements.envato.com', icon: 'grid' },
      { id: 've-gdrive', title: 'Google Drive', url: 'https://drive.google.com', icon: 'link' }
    ],
    starterTasksEn: [
      { text: 'Tighten pacing & first-3-second hook cut', tags: ['Content', 'Review'] },
      { text: 'Pull B-roll & SFX assets from Pexels/Envato', tags: ['Design'] },
      { text: 'Export final master & upload to Frame.io', tags: ['Launch'] }
    ],
    starterTasksFa: [
      { text: 'اصلاح ریتم تدوین و برش ۳ ثانیه اول (Hook)', tags: ['Content', 'Review'] },
      { text: 'انتخاب B-roll و افکت صوتی از Pexels/Envato', tags: ['Design'] },
      { text: 'خروجی نهایی و آپلود در Frame.io برای بازبینی', tags: ['Launch'] }
    ]
  }
];

export const VALID_ROLE_IDS = ROLE_PRESETS.map((r) => r.id);

export function getRolePreset(roleId) {
  return ROLE_PRESETS.find((r) => r.id === roleId) || null;
}

export function getRoleLabel(roleId, lang = 'en') {
  const role = getRolePreset(roleId);
  if (!role) return lang === 'fa' ? 'انتخاب نشده' : 'Not set';
  return lang === 'fa' ? role.labelFa : role.labelEn;
}


export const ONBOARDING_MODULES = [
  { key: 'dailyFocus', labelEn: 'Daily Focus (30/60/90m)', labelFa: 'فوکوس امروز (۳۰/۶۰/۹۰د)', hintEn: 'Calm focus timer under the clock', hintFa: 'تایمر فوکوس زیر ساعت' },
  { key: 'gcalStrip', labelEn: 'Google Calendar Strip', labelFa: 'نوار گوگل کلندر', hintEn: 'Today’s schedule via iCal feed', hintFa: 'برنامه امروز از لینک iCal' },
  { key: 'countdown', labelEn: 'Campaign Countdown', labelFa: 'شمارش معکوس کمپین', hintEn: 'Live launch & sprint timers', hintFa: 'شمارش معکوس اسپرینت و لانچ' },
  { key: 'tasks', labelEn: 'Today’s Tasks & Tags', labelFa: 'تسک‌ها و تگ‌های رنگی', hintEn: 'Colored tags + due date hints', hintFa: 'تگ رنگی و یادآوری سررسید' },
  { key: 'sheets', labelEn: 'Linked Google Sheets', labelFa: 'گوگل شیت‌های متصل', hintEn: 'Quick embedded sheet tabs', hintFa: 'دسترسی سریع به شیت‌ها' },
  { key: 'search', labelEn: '3-Engine Search Bar', labelFa: 'جستجوی ۳ موتوره', hintEn: 'Google, YouTube & ChatGPT', hintFa: 'گوگل، یوتیوب و چت‌جی‌پی‌تی' },
  { key: 'workspaceDock', labelEn: 'Row 1 Google Suite Dock', labelFa: 'ردیف ۱ ابزارهای گوگل', hintEn: 'Docs, Sheets, Gmail & Meet', hintFa: 'داکس، شیتس، جیمیل و میت' },
  { key: 'dock', labelEn: 'Row 2 Role Tools Dock', labelFa: 'ردیف ۲ ابزارهای نقش', hintEn: 'Customized per selected role', hintFa: 'سفارشی‌سازی شده بر اساس نقش' },
  { key: 'headlineFeed', labelEn: 'Marketing / Branding / AI Feed', labelFa: 'خبرنامه بازاریابی، برند و هوش مصنوعی', hintEn: 'Optional calm headlines (OFF by default)', hintFa: 'تیترهای اختیاری (پیش‌فرض خاموش)' }
];
