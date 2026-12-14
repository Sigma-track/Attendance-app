/* ---------------------------------------------------------------------------
   The student page's identity.

   This is the new institution's own profile. It lives in its own folder with
   its own cache and its own manifest, and it is not part of the SigmaTrack app
   or of the existing nursing build: neither of those is touched by it.

   `api` is the Web App both of this institution's pages talk to. The two
   student actions (student_open and student_checkin) need no App Key: a key in
   a public page would be a public key, so the server guards those two actions
   instead. The registration screen asks for the key once and keeps it on the
   doctor's own phone.
   --------------------------------------------------------------------------- */
window.STUDENT_BRAND = {
  id: 'nursing-student',
  nameEn: 'Faculty of Nursing',
  nameAr: 'كلية التمريض',
  universityEn: 'British University in Egypt',
  universityAr: 'الجامعة البريطانية في مصر',
  badge: '../../assets/faculty-badge.png',
  /* The mark as the icon shows it: white tile in light, teal tile in dark,
     chosen by the theme the page is showing. */
  badgeTile: '../badge-tile.png',
  badgeTileDark: '../badge-tile-dark.png',
  crest: '../../assets/university-mark.png',
  crestDark: '../../assets/university-mark-dark.png',
  /* The faculty's own deployment, the same one the doctor app uses. */
  api: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec',
  cache: 'attendance-student'
};

/* The registration screen's own entry. Same institution, same server, and no
   key seed: the doctor types the App Key once on his phone. */
window.REG_BRAND = {
  id: 'nursing-student-reg',
  nameEn: 'Faculty of Nursing',
  nameAr: 'كلية التمريض',
  universityEn: 'British University in Egypt',
  universityAr: 'الجامعة البريطانية في مصر',
  badge: '../../assets/faculty-badge.png',
  badgeTile: '../badge-tile.png',
  badgeTileDark: '../badge-tile-dark.png',
  api: window.STUDENT_BRAND.api,
  cache: 'attendance-nursing-student',
  keySeed: ''
};
