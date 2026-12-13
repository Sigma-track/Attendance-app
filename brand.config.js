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
  active: 'bue',                    // the profile the published app opens with
  profiles: {
    /* The neutral product profile: no institution's name or logo. */
    sigma: {
      name: 'SigmaTrack',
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
    /* One institution. A doctor who signs in under it sees this name and mark. */
    bue: {
      name: 'The British University in Egypt',
      short: 'N',
      mark: '',
      logo: 'bue-logo.png',
      /* The faculty this build is sold to, and the university under it. The
         header shows the faculty large and the university small underneath.
         Leave the university pair empty and that line disappears. */
      facultyAr: 'كلية التمريض',
      facultyEn: 'Faculty of Nursing',
      universityAr: 'الجامعة البريطانية في مصر',
      universityEn: 'British University in Egypt',
      /* The badge beside the name: a square PNG for this faculty, transparent
         background, drawn at the same box as the letter. Empty falls back to
         the letter in `short`. */
      badgeLogo: 'assets/faculty-badge.png',
      /* The university's crest, drawn beside the faculty badge in the faculty
         row so the row carries both marks as one lockup. The official crest,
         cut to its own shield silhouette. On a white row the cut sits on a
         white plate in the same silhouette, which is invisible there; on the
         dark theme it is the bare cut, with no plate behind it, so the flag's
         black band and the shield's lower edge sit on the dark card. */
      uniLogo: 'assets/university-mark.png',
      uniLogoDark: 'assets/university-mark-dark.png'
    }
  },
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
  /* The Google Sheets Web App the app talks to by default. A device can still
     point at another deployment from Attendance sheets -> Google Sheets; this
     is only the address a fresh install starts with. */
  cloud: {
    exec: 'https://script.google.com/macros/s/AKfycbxWE6Uc6umnFtK_dWYGZsj8_sg41IXgeCG4cHNpuEFCMyqP-IyUy9qnFQTNnXzgiLs/exec'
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
