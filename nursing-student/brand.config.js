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
  /* A neutral placeholder, not a real institution: this page is on a public
     repository, so it carries no organisation's name or crest. Whoever runs a
     copy fills these in on their own build. */
  nameEn: 'Institution',
  nameAr: 'مؤسسة تعليمية',
  universityEn: '',
  universityAr: '',
  badge: '../../assets/sigmatrack-badge.png',
  crest: '',
  crestDark: '',
  /* The faculty's own deployment, the same one the doctor app uses. */
  api: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec',
  cache: 'attendance-student'
};

/* The registration screen's own entry. Same institution, same server, and no
   key seed: the doctor types the App Key once on his phone. */
window.REG_BRAND = {
  id: 'nursing-student-reg',
  nameEn: 'Institution',
  nameAr: 'مؤسسة تعليمية',
  universityEn: '',
  universityAr: '',
  badge: '../../assets/sigmatrack-badge.png',
  api: window.STUDENT_BRAND.api,
  cache: 'attendance-nursing-student',
  keySeed: ''
};
