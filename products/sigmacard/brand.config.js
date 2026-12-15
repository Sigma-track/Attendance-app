/* SigmaCard - the card product.

   Same engine, same sheet, same students as SigmaSpot. The capture is the
   only thing that differs: the doctor opens the lecture and scans the printed
   QR card, and the student does nothing on his phone. There is no student
   page in this build, and no self-registration switch.

   `capture: 'card'` is what tells the engine which lecture screen to draw. */
window.BRAND = {
  active: 'sigmacard',
  profiles: {
    sigmacard: {
      name: 'The British University in Egypt',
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
      facultyAr: 'كلية التمريض',
      facultyEn: 'Faculty of Nursing',
      universityAr: 'الجامعة البريطانية في مصر',
      universityEn: 'British University in Egypt',
      roleAr: 'تطبيق الدكتور',
      roleEn: 'Doctor app',
      badgeLogo: 'assets/faculty-badge.png',
      uniLogo: 'assets/university-mark.png',
      uniLogoDark: 'assets/university-mark-dark.png',
      /* the faculty's own deployment: one sheet for both products */
      cloud: {
        exec: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec'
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
    exec: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec',
    key: ''
  },
  /* ink, paper and a gold hairline: the card product's own palette. */
  colors: {
    ink: '#16243C',
    blue: '#1F3A93',
    sky: '#2F6E8F',
    highlight: '#B8892B',
    ok: '#2C6B4F',
    danger: '#B3261E',
    text: '#16243C',
    muted: '#5C6880',
    label: '#8B8574',
    track: '#E4DED0',
    accent: '#B8892B',
    greenSoft: '#EDF3EE'
  }
};
