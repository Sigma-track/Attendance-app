/* SigmaCard - the card product.

   A product of its own: its own sheet, its own records and its own
   institution. The doctor opens the lecture and scans the printed QR card, and
   the student does nothing on his phone. There is no student page in this
   build, and no self-registration switch. It shares nothing with SigmaSpot:
   not a sheet, not a roster, not a record.

   `capture: 'card'` is what tells the engine which lecture screen to draw. */
window.BRAND = {
  active: 'sigmacard',
  profiles: {
    sigmacard: {
      name: 'SigmaTrack',
      short: 'SC',
      /* the capture this product takes, read by the engine */
      capture: 'card',
      /* the product's own name, above the day's numbers, under SigmaTrack */
      product: {
        ar: 'سيجما كارد',
        en: 'SigmaCard',
        tagAr: 'الحضور بمسح الكارت',
        tagEn: 'Attendance by card',
        platformAr: 'من SigmaTrack',
        platformEn: 'by SigmaTrack'
      },
      /* numbered lectures, sections, labs and practicals, as the faculty runs
         them: the start dialog asks for the type and the number. */
      lectureTypes: true,
      facultyAr: 'سيجما تراك',
      facultyEn: 'SigmaTrack',
      universityAr: '',
      universityEn: '',
      roleAr: 'تطبيق الدكتور',
      roleEn: 'Doctor app',
      badgeLogo: 'assets/sigmatrack-badge.png',
      badgeLogoDark: 'assets/sigmatrack-badge-dark.png',
      uniLogo: '',
      uniLogoDark: '',
      /* this product's own deployment: one sheet for both products */
      cloud: {
        exec: 'https://script.google.com/macros/s/AKfycbznSD3TkJYRxikToG3IO-e5Bb6e6QUOLwhMd4wmjfJcXemANrLyrYfmKFBHTW84lscd/exec'
      }
    }
  },
  /* the platform, at the foot of the home screen */
  product: {
    name: 'SigmaCard',
    show: true,
    logo: 'sigmatrack-logo.png',
    logoDark: 'assets/sigmatrack-full-dark.png',
    version: 'V.01'
  },
  cloud: {
    exec: 'https://script.google.com/macros/s/AKfycbznSD3TkJYRxikToG3IO-e5Bb6e6QUOLwhMd4wmjfJcXemANrLyrYfmKFBHTW84lscd/exec',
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
