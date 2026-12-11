/* ---------------------------------------------------------------------------
   Identity for this copy of the app.

   One profile per university: the name and the logo it shows. The active
   profile decides what the header shows AND which data the app reads, so two
   universities on the same device never mix their lectures, students, sheets
   or imported files.

   Switch inside the app: Attendance sheets -> University identity.
   Add a university: copy the block, give it a new key, put its logo file next
   to this one and name it in `logo`. Leave `logo: ''` to show the name as
   text. `cover` is the shape down the left edge of the home screen; leave it
   as '' for none.

   `colors` is the app's current palette. Change it only if a university wants
   different colours.
   --------------------------------------------------------------------------- */
window.BRAND = {
  active: 'bue',                      // the profile the app opens with
  profiles: {
    bue: {
      name: 'The British University in Egypt',
      short: 'BUE',
      logo: 'bue-logo.png',
      cover: 'mark.svg'
    }
  },
  /* The product identity. One logo, transparent, for a light header.
     show:false takes the name and the logo out of the app. */
  product: {
    name: 'SigmaTrack',
    show: true,
    logo: 'sigmatrack-logo.png',
    /* The version shown inside the app, next to the product name. */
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
