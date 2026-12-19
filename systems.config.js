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
        tag: 'نظام إدارة حضور المحاضرات',
        body: 'سيجما تراك نظام لإدارة حضور المحاضرات في المؤسسات التعليمية. أنظمته سيجما كارد وسيجما سبوت، وكل نظام منتج مستقل: له شيتّه وتسجيله، والمؤسسة التي يُركَّب عندها.',
        points: ['أنظمته: سيجما كارد وسيجما سبوت', 'لكل نظام شيتّه وتسجيله', 'بالعربية والإنجليزية، ويعمل دون إنترنت']
      },
      en: {
        name: 'SigmaTrack',
        tag: 'Lecture attendance system',
        body: 'SigmaTrack is a lecture attendance system for teaching institutions. Its systems are SigmaCard and SigmaSpot, and each one is a product of its own: its own sheet, its own records, and the institution it is set up for.',
        points: ['Its systems: SigmaCard and SigmaSpot', 'Each system has its own sheet and records', 'Arabic and English, and it runs with no connection']
      }
    },
    {
      id: 'card',
      path: 'products/sigmacard/',
      ar: {
        name: 'سيجما كارد',
        tag: 'الحضور بمسح الكارت',
        body: 'يفتح الدكتور المحاضرة، ويمرّر الطالب كارت الورق المطبوع أمام الكاميرا. لا هاتف في يد الطالب، ولا حساب، ولا تطبيق يُثبَّت. يُسجَّل الاسم والرقم والوقت في شيت المؤسسة.',
        points: ['لا هاتف ولا حساب للطالب', 'كارت ورق مطبوع لكل طالب', 'شيت المؤسسة التي يُركَّب عندها النظام']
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
        body: 'يفتح الدكتور المحاضرة، ويسجّل الطالب من هاتفه وهو داخل نطاق القاعة. يعمل مع الشبكة ودونها، وتتزامن التسجيلات بمجرد عودة الشبكة. وفيه صفحة الطالب التي يسجّل منها، وشاشة «الكشوف باليوم» تجمع حضور اليوم كله، وكل وقت فيها بالساعة اثنتَي عشرة.',
        points: ['صفحة طالب واحدة بزر واحد', 'يعمل دون إنترنت، و«الكشوف باليوم» في شاشة واحدة', 'شيت المؤسسة التي يُركَّب عندها النظام']
      },
      en: {
        name: 'SigmaSpot',
        tag: 'Check-in from the student’s phone in the hall',
        body: 'The doctor opens the lecture, and the student registers from his own phone inside the radius. It runs with or without a connection, and the check-ins sync as soon as the network is back. It carries the student page the check-in is taken from, and a Reports by day screen that gathers the day in one place, every time on a twelve-hour clock.',
        points: ['One student page with one button', 'Runs with no connection, with Reports by day on one screen', 'The sheet of the institution it is set up for']
      }
    },
    {
      /* The follow-up products. Their pages are not written yet: the cards open
         a place holder under the same path they will keep, so a tap lands
         somewhere that exists and nothing is broken in the meantime. */
      id: 'card-follow',
      path: 'products/sigmacard-follow/',
      follow: true,
      ar: {
        name: 'سيجما كارد فولو',
        tag: 'متابعة الحضور بالكارت'
      },
      en: {
        name: 'SigmaCard Follow',
        tag: 'Attendance follow-up by card'
      }
    },
    {
      id: 'spot-follow',
      path: 'products/sigmaspot-follow/',
      follow: true,
      ar: {
        name: 'سيجما سبوت فولو',
        tag: 'متابعة الحضور بالمكان'
      },
      en: {
        name: 'SigmaSpot Follow',
        tag: 'Attendance follow-up by place'
      }
    }
  ]
};
