/* The systems, in one place.

   Every page that lists them reads this file: the hub at the site root, and the
   SigmaTrack page in company/. Adding a third system is one object in `items`;
   nothing else changes, and no code is written for it.

   `path` is from the site root, so a page at any depth can link to it. `hub`
   marks the entry the root shows first and larger: SigmaTrack itself, the page
   that introduces the system and the two products under it. */
window.ST_SYSTEMS = {
  items: [
    {
      id: 'track',
      path: 'company/',
      hub: true,
      ar: {
        name: 'سيجما تراك',
        tag: 'سيستم إدارة حضور المحاضرات',
        body: 'سيجما تراك سيستم لإدارة حضور المحاضرات في المؤسسات التعليمية. أنظمته سيجما كارد وسيجما سبوت، وكل نظام منتج مستقل: ليه شيته وتسجيله والمؤسسة اللي بيتركّب عندها.',
        points: ['أنظمته: سيجما كارد وسيجما سبوت', 'كل نظام ليه شيته وتسجيله', 'عربي وإنجليزي، وبيشتغل بدون إنترنت']
      },
      en: {
        name: 'SigmaTrack',
        tag: 'Lecture attendance system',
        body: 'SigmaTrack is a lecture attendance system for teaching institutions. Its systems are SigmaCard and SigmaSpot, and each one is a product of its own: its own sheet, its own records, and the institution it is set up for.',
        points: ['Its systems: SigmaCard and SigmaSpot', 'Each system has its own sheet and records', 'Arabic and English, and it runs with no connection']
      }
    },
    {
      id: 'draft',
      path: 'products/sigmadraft/',
      /* On the hub, not in the systems section of the SigmaTrack page. */
      page: false,
      ar: {
        name: 'سيجما درافت',
        tag: 'نسخة التطبيق الأولى',
        body: 'النسخة الأولى من تطبيق الحضور، زي ما هي.',
        points: []
      },
      en: {
        name: 'Sigma Draft',
        tag: 'The first build of the app',
        body: 'The first version of the attendance app, as it is.',
        points: []
      }
    },
    {
      id: 'card',
      path: 'products/sigmacard/',
      ar: {
        name: 'سيجما كارد',
        tag: 'الحضور بمسح الكارت',
        body: 'الدكتور بيفتح المحاضرة، والطالب بيمرّر كارت الورق المطبوع قدام الكاميرا. مفيش موبايل في إيد الطالب، ومفيش حساب، ومفيش تطبيق يتركّب. التسجيل بالاسم والرقم والوقت في شيت المؤسسة.',
        points: ['مفيش موبايل ولا حساب للطالب', 'كارت ورق مطبوع لكل طالب', 'شيت المؤسسة اللي النظام بيتركّب عندها']
      },
      en: {
        name: 'SigmaCard',
        tag: 'Attendance by card',
        body: 'The doctor opens the lecture and the student passes the printed paper card in front of the camera. No phone in the student’s hand, no account, no app to install. The record lands in the institution’s own sheet with the name, the ID and the time.',
        points: ['No phone and no account for the student', 'One printed paper card per student', 'The sheet of the institution it is set up for']
      }
    },
    {
      id: 'spot',
      path: 'products/sigmaspot/',
      /* Two pages, two names: the doctor opens the lecture, the student taps in.
         The card carries both, so neither has to be found inside the other. */
      entries: [
        { path: 'products/sigmaspot/', ar: 'سيجما سبوت — دكتور', en: 'SigmaSpot — doctor' },
        { path: 'products/sigmaspot/student/', ar: 'سيجما سبوت — طالب', en: 'SigmaSpot — student' }
      ],
      ar: {
        name: 'سيجما سبوت',
        tag: 'الحضور من موبايل الطالب داخل القاعة',
        body: 'الدكتور بيفتح المحاضرة، والطالب بيسجل من موبايله وهو جوه نطاق القاعة. بيشتغل مع الشبكة ومن غيرها، والتسجيلات بتتزامن أول ما النت يرجع. وفيه صفحة الطالب اللي بيسجل منها.',
        points: ['صفحة طالب واحدة بزرار واحد', 'بيشتغل بدون إنترنت', 'شيت المؤسسة اللي النظام بيتركّب عندها']
      },
      en: {
        name: 'SigmaSpot',
        tag: 'Check-in from the student’s phone in the hall',
        body: 'The doctor opens the lecture, and the student registers from his own phone inside the radius. It runs with or without a connection, and the check-ins sync as soon as the network is back. It carries the student page the check-in is taken from.',
        points: ['One student page with one button', 'Runs with no connection', 'The sheet of the institution it is set up for']
      }
    }
  ]
};
