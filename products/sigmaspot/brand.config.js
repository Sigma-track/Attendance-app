/* SigmaSpot - the place product.

   Same engine, same sheet, same students as SigmaCard. The capture is the only
   thing that differs: the doctor opens the hall, and the student registers
   from his own phone inside the radius, with or without a connection. This is
   the build that also carries the student page.

   `capture: 'spot'` is what tells the engine which lecture screen to draw. */
window.BRAND = {
  active: 'sigmaspot',
  profiles: {
    sigmaspot: {
      name: 'The British University in Egypt',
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
      facultyAr: 'كلية التمريض',
      facultyEn: 'Faculty of Nursing',
      universityAr: 'الجامعة البريطانية في مصر',
      universityEn: 'British University in Egypt',
      roleAr: 'تطبيق الدكتور',
      roleEn: 'Doctor app',
      /* this product runs self registration on the faculty's server, so the
         light on the home screen and the lecture screen has something to ask */
      selfReg: true,
      badgeLogo: 'assets/faculty-badge.png',
      uniLogo: 'assets/university-mark.png',
      uniLogoDark: 'assets/university-mark-dark.png',
      cloud: {
        exec: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec'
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
    exec: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec',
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
  nameEn: 'Faculty of Nursing',
  nameAr: 'كلية التمريض',
  universityEn: 'British University in Egypt',
  universityAr: 'الجامعة البريطانية في مصر',
  productEn: 'SigmaSpot',
  productAr: 'سيجما سبوت',
  capture: 'spot',
  badge: '../assets/faculty-badge.png',
  crest: '../assets/university-mark.png',
  crestDark: '../assets/university-mark-dark.png',
  api: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec',
  cache: 'attendance-sigmaspot'
};
