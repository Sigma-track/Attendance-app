/* ---------------------------------------------------------------------------
   One institution's own config.

   One file per faculty. Everything else in this folder is the shared app: this
   is the only place a faculty's name, badge and Sheet are set. Adding a faculty
   means copying this file into faculties/<id>/ with its own values and its own
   badge, then running:  node tools/build-faculties.mjs
   --------------------------------------------------------------------------- */
/* The product's own name is «سيجما» / Sigma. The profile key below stays
   `nursing`: that is the key a phone files this build's lectures under, and
   renaming it would hide the lectures a doctor already has on his device.
   The key is never shown; the name in this file is. */
window.BRAND = {
  active: 'nursing',
  profiles: {
    nursing: {
      name: 'Sigma',
      /* No letter stands in for an institution: the header carries the name
         itself, and the institution that runs this copy sets its own badge and
         name here. */
      short: '',
      /* The badge beside the name in the header: square PNG, transparent.
         Empty on a public build: the header shows the letter in `short`, and
         the institution that runs this copy sets its own badge here. */
      badgeLogo: 'assets/sigmatrack-badge.png',
      badgeLogoDark: 'assets/sigmatrack-badge-dark.png',
      /* The university's crest, drawn beside the badge so the row carries both
         marks as one lockup. Empty on a public build, for the same reason. */
      uniLogo: '',
      uniLogoDark: '',
      /* The wide logo on the sign-in screen. Empty shows the two text lines. */
      logo: '',
      logoDark: '',
      /* No institution's name on a public build. The organisation that runs
         this copy fills these four in its own config, and the university line
         disappears while both stay empty. */
      facultyAr: 'سيجما',
      facultyEn: 'Sigma',
      universityAr: '',
      universityEn: '',
      /* The name under the icon once the app is installed on a phone. */
      shortName: 'Sigma',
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
  /* This build ships with no sheet of its own. The address of the institution's
     own Web App goes here when the copy is set up for it, and nowhere else: the
     App Key is never in this file. The doctor gets the key from the admin as a
     link with #key=... or types it once, and the app stays unconnected until
     then. */
  cloud: {
    exec: ''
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
