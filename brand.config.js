/* ---------------------------------------------------------------------------
   Identity for this copy of the app.

   One profile per university, college or school: the name it shows and the
   mark beside it. The active profile decides what the header shows AND which
   data the app reads, so two institutions on the same device never mix their
   lectures, students, sheets or imported files.

   Switch inside the app: Attendance sheets -> University identity.
   Add an institution: copy a block, give it a new key, and set `name`. That
   is the whole change: no code edit, no layout edit. The header always shows
   a small square mark with the name beside it.

     name   what the header and the identity screen show
     short  the letter(s) in the mark when there is no image
     mark   optional square image for the mark (a crest or a monogram);
            leave it '' to show `short` as a letter
     badgeLogo optional square badge for the faculty row and the header mark;
            badgeLogoDark optional dark artwork for that same badge
     uniLogo optional mark for the university the faculty belongs to; the
            faculty row shows it beside badgeLogo as one lockup
     uniLogoDark optional dark artwork for that same crest
     logo   optional wide logo for identity and sign-in
     logoDark optional dark artwork for those same places

   `colors` is the app's current palette. Change it only if an institution
   wants different colours.
   --------------------------------------------------------------------------- */
window.BRAND = {
  active: 'sigma',                  // the profile the published app opens with
  profiles: {
    /* The neutral product profile: no institution's name or logo, and no
       type/number control in the start dialog (the lecture name is typed by
       hand). This is the profile the public SigmaTrack link opens with. */
    sigma: {
      name: 'SigmaTrack',
      /* The only institution allowed to show the institutions list and switch
         to another one. Every other profile leaves this out, so its build opens
         on itself with no list and no route to it. */
      canSwitch: true,
      short: 'S',
      mark: '',
      /* The product's own mark in the badge slot: the sigma and its ring cut
         out of the logo, square and transparent. The letter S stays as the
         fallback for a profile that has no artwork. */
      badgeLogo: 'assets/sigmatrack-badge.png',
      badgeLogoDark: 'assets/sigmatrack-badge-dark.png',
      /* The wordmark on the auth screens: the real logo, never the name set
         as text. Sized by .screen.signin .slogo, so it never stretches. */
      logo: 'sigmatrack-logo.png',
      logoDark: 'assets/sigmatrack-full-dark.png'
    },
    /* The nursing institution, reachable from inside the app: the identity
       screen switches between this institution and SigmaTrack on the same
       phone, and each keeps its own lectures, students and sheet. The key is
       the same one the faculty's own build uses, so a doctor who has used
       /sigma/ on this phone finds those lectures here too. */
    nursing: {
      /* No institution's name, crest or badge in a public build: the
         organisation that runs this copy sets its own identity in its own
         config. A blank name keeps the neutral placeholder below. */
      name: 'Sigma',
      /* Inside the hub every institution the hub carries can switch, so a
         doctor who moves to this one can move back. The faculty's own build
         uses its own config in faculties/sigma/, which leaves this out, and
         that build stays locked to itself. */
      canSwitch: true,
      /* Numbered lectures, sections, labs and practicals: the start dialog asks
         for the type and the number instead of a typed name, and a number the
         lecturer has already recorded cannot be recorded twice. */
      lectureTypes: true,
      short: 'S',
      mark: '',
      logo: '',
      /* The institution this build is sold to, and the university under it.
         The header shows the institution large and the university small
         underneath. Leave the university pair empty and that line disappears,
         which is what a build on a public repository does: no real name. */
      facultyAr: 'سيجما',
      facultyEn: 'Sigma',
      universityAr: '',
      universityEn: '',
      /* The list now carries two nursing entries: this one is the doctor's
         app, and the row under it opens the student page. The role line is
         what tells a doctor reading the list which one is which. */
      roleAr: 'تطبيق الدكتور',
      roleEn: 'Doctor app',
      /* This institution runs self registration on its own server: the doctor's
         app asks that server whether a window is open and shows the light on
         the lecture he is running. A profile without this shows no light. */
      selfReg: true,
      /* The badge beside the name: a square PNG for this institution, drawn at
         the same box as the letter. Empty falls back to the letter in `short`,
         which is how a build with no institution artwork looks. */
      badgeLogo: '',
      /* The university's crest, drawn beside the badge so the row carries both
         marks as one lockup. Empty here: a public build ships no crest, and the
         institution that runs this copy points these at its own artwork. */
      uniLogo: '',
      uniLogoDark: '',
      /* This institution's own Google Sheets Web App. A profile without one
         falls back to `cloud` below. */
      cloud: {
        exec: 'https://script.google.com/macros/s/AKfycbynhoqK6Y_FmooqenEqboYD3pM85PfLIzvI04Rytd4mLJSRKuW_kwViD8A4vupLg2IW-Q/exec'
      }
    }
  },
  /* Rows in the hub that open another build instead of switching this one.
     They are not institutions holding records on this phone, so they carry no
     data and no `canSwitch`: tapping one leaves the app for that build, and
     the browser's back returns here. Same card as the rows above them. */
  links: [
    {
      id: 'sigma-student',
      href: 'sigma-student/',
      /* The letter in the row's mark: without it the row draws a "?". */
      short: 'S',
      facultyAr: 'سيجما',
      facultyEn: 'Sigma',
      roleAr: 'تسجيل الطلبة',
      roleEn: 'Student registration',
      subAr: 'صفحة الطالب وشاشة التسجيل',
      subEn: 'Student page and the registration screen',
      badgeLogo: '',
      uniLogo: '',
      uniLogoDark: ''
    }
  ],

  /* The product identity. Transparent light and dark footer artworks.
     show:false takes the logo out of the app. */
  product: {
    name: 'SigmaTrack',
    show: true,
    logo: 'sigmatrack-logo.png',
    logoDark: 'assets/sigmatrack-full-dark.png',
    /* The version shown inside the app. */
    version: 'V.01'
  },
  /* =========================================================================
     SIGMATRACK SHEET - THE SHEET LINK LIVES HERE.
       exec: the deployment URL of the SigmaTrack Web App, .../macros/s/<ID>/exec
       key:  left empty on purpose. Anything in this file is visible to anyone
             who opens the app, so a key here would be a public key. Each doctor
             types the App Key once on their own device and it stays there; the
             connect screen says exactly that.
     A device can still point at another deployment from Attendance sheets ->
     Google Sheets; this is only the address a fresh install starts with. With
     exec empty the app runs on the device alone and the sheets screen asks for
     a link.

     Nothing published reads this value any more. The SigmaTrack page that used
     to (products/sigmadraft/) is gone, and every build that is still live
     (sigma/, sigma-student/, products/sigmacard/, products/sigmaspot/) carries
     its own cloud.exec in its own config. The one page left that loads this
     file is the developer page tools/student-spot/page.html. The address is
     kept so that page still has a default; empty it if that page is retired.
     ========================================================================= */
  cloud: {
    exec: 'https://script.google.com/macros/s/AKfycbzjbX0gB9SGhqzJdix-k-Qo82JYZMqsc5aWC8I0EsxXx5Ne4lW4LoBA62M1RpXBIKhyjA/exec',
    key: ''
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
