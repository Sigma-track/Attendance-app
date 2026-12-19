/* SigmaSpot - the place product.

   A product of its own: its own sheet, its own records and its own
   institution. The doctor opens the hall, and the student registers from his
   own phone inside the radius, with or without a connection. This is the build
   that also carries the student page. It shares nothing with SigmaCard: not a
   sheet, not a roster, not a record.

   `capture: 'spot'` is what tells the engine which lecture screen to draw. */
window.BRAND = {
  active: 'sigmaspot',
  profiles: {
    sigmaspot: {
      name: 'SigmaTrack',
      short: 'SP',
      capture: 'spot',
      product: {
        ar: 'سيجما سبوت',
        en: 'SigmaSpot',
        tagAr: 'الحضور بالمكان',
        tagEn: 'Attendance by place',
        platformAr: 'من SigmaTrack',
        platformEn: 'by SigmaTrack'
      },
      lectureTypes: true,
      facultyAr: 'سيجما تراك',
      facultyEn: 'SigmaTrack',
      universityAr: '',
      universityEn: '',
      roleAr: 'تطبيق الدكتور',
      roleEn: 'Doctor app',
      /* this product runs self registration on the faculty's server, so the
         light on the home screen and the lecture screen has something to ask */
      selfReg: true,
      badgeLogo: 'assets/sigmatrack-badge.png',
      badgeLogoDark: 'assets/sigmatrack-badge-dark.png',
      uniLogo: '',
      uniLogoDark: '',
      cloud: {
        exec: 'https://script.google.com/macros/s/AKfycbxWwTs4qIm3aTNJAuif2cYAjAfFu24j9af83rEAFohhL2IxlX-45Ct4DchayIt4FQQzBw/exec',
        /* Where the app goes if that server does not answer at all: the
           deployment this build used before, kept as a way back rather than a
           way forward. A refusal (a wrong key, a refused write) is never
           retried there; only a server that cannot be reached is. */
        fallback: 'https://script.google.com/macros/s/AKfycbxWwTs4qIm3aTNJAuif2cYAjAfFu24j9af83rEAFohhL2IxlX-45Ct4DchayIt4FQQzBw/exec'
      }
    }
  },
  product: {
    name: 'SigmaSpot',
    show: true,
    logo: 'sigmatrack-logo.png',
    logoDark: 'assets/sigmatrack-full-dark.png',
    version: 'V.01'
  },
  cloud: {
    exec: 'https://script.google.com/macros/s/AKfycbxWwTs4qIm3aTNJAuif2cYAjAfFu24j9af83rEAFohhL2IxlX-45Ct4DchayIt4FQQzBw/exec',
    fallback: 'https://script.google.com/macros/s/AKfycbxWwTs4qIm3aTNJAuif2cYAjAfFu24j9af83rEAFohhL2IxlX-45Ct4DchayIt4FQQzBw/exec',
    key: ''
  },
  /* the app's palette, unchanged: both products wear the app's own colours,
     so a doctor who has been using it for days sees the same teal, the same
     surfaces and the same dark theme. What differs is the name, the mark,
     the tagline and the footer, not the palette. */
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

/* The student's page. It lives in this build, one folder down, and it is the
   half of SigmaSpot a student ever sees: the faculty's crest, the product's
   name, and one button that says he is here. */
window.STUDENT_BRAND = {
  id: 'sigmaspot-student',
  nameEn: 'SigmaTrack',
  nameAr: 'سيجما تراك',
  universityEn: '',
  universityAr: '',
  productEn: 'SigmaSpot',
  productAr: 'سيجما سبوت',
  capture: 'spot',
  badge: '../assets/sigmatrack-badge.png',
  badgeDark: '../assets/sigmatrack-badge-dark.png',
  crest: '',
  crestDark: '',
  api: 'https://script.google.com/macros/s/AKfycbxWwTs4qIm3aTNJAuif2cYAjAfFu24j9af83rEAFohhL2IxlX-45Ct4DchayIt4FQQzBw/exec',
  /* The same way back for the student's page. */
  apiFallback: 'https://script.google.com/macros/s/AKfycbxWwTs4qIm3aTNJAuif2cYAjAfFu24j9af83rEAFohhL2IxlX-45Ct4DchayIt4FQQzBw/exec',
  cache: 'attendance-sigmaspot'
};
