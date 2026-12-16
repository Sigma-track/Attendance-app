/* ---------------------------------------------------------------------------
   Faculty of Nursing.

   One file per faculty. Everything else in this folder is the shared app: this
   is the only place a faculty's name, badge and Sheet are set. Adding a faculty
   means copying this file into faculties/<id>/ with its own values and its own
   badge, then running:  node tools/build-faculties.mjs
   --------------------------------------------------------------------------- */
window.BRAND = {
  active: 'nursing',
  profiles: {
    nursing: {
      name: 'Faculty of Nursing',
      /* The letter on the badge when badgeLogo is empty. */
      short: 'N',
      /* The badge beside the name in the header: square PNG, transparent. */
      badgeLogo: 'assets/faculty-badge.png',
      /* The university's crest, drawn beside the badge in the faculty row so
         the row carries both marks as one lockup: the official crest cut to
         its shield silhouette, on a white plate in the light theme and bare
         on the dark one. */
      uniLogo: 'assets/university-mark.png',
      uniLogoDark: 'assets/university-mark-dark.png',
      /* The wide logo on the sign-in screen. Empty shows the two text lines. */
      logo: '',
      logoDark: '',
      facultyAr: 'كلية التمريض',
      facultyEn: 'Faculty of Nursing',
      universityAr: 'الجامعة البريطانية في مصر',
      universityEn: 'British University in Egypt',
      /* The name under the icon once the app is installed on a phone. */
      shortName: 'Nursing',
      /* Numbered lectures, sections, labs and practicals: the start dialog asks
         for the type and the number instead of a typed name, and a number the
         lecturer has already recorded cannot be recorded twice. */
      lectureTypes: true,
      /* The departments this faculty runs. The start dialog asks which one the
         lecture belongs to, and the lecture carries it. A build with no
         `departments` never shows the question. */
      departments: [
        { ar: 'التمريض الباطني الجراحي', en: 'Medical-Surgical Nursing' },
        { ar: 'صحة الأم وحديثي الولادة', en: 'Maternal and Newborn Health' },
        { ar: 'الأطفال', en: 'Pediatric Nursing' },
        { ar: 'صحة المجتمع', en: 'Community Health Nursing' },
        { ar: 'الصحة النفسية', en: 'Mental Health Nursing' },
        { ar: 'الحالات الحرجة والطوارئ', en: 'Critical Care and Emergency Nursing' },
        { ar: 'إدارة التمريض', en: 'Nursing Administration' }
      ]
    }
  },
  product: {
    name: 'SigmaTrack',
    show: true,
    logo: 'sigmatrack-logo.png',
    logoDark: 'assets/sigmatrack-full-dark.png',
    version: 'V.01'
  },
  /* This faculty's own Google Sheets Web App. The App Key is never here: the
     doctor gets it from the admin as a link with #key=... or types it once. */
  cloud: {
    exec: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec'
  },
  colors: {
    ink: '#1F4E5F',
    blue: '#1F3A93',
    sky: '#04A6D5',
    highlight: '#EA222C',
    ok: '#2E7D32',
    danger: '#CE0B21',
    text: '#1B1B1B',
    muted: '#6B7480',
    label: '#9AA3AE'
  }
};
