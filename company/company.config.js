/* The SigmaTrack page — the only file to edit for its content.
   Everything the page shows comes from here: the objectives and the FAQ. The
   systems themselves live in ../systems.config.js, the one list the hub and
   this page both read, so adding a system is one entry there.

   Sources, so nothing here is invented:
   - company copy: the institutional copy approved in commit 16539bb
   - systems copy: the products' own brand.config.js and pages, now kept in
     ../systems.config.js
   - FAQ answers: the app's own help screens, app.js HELP_ISSUES / HELP_BEFORE /
     HELP_AFTER. Same wording, one question instead of one card. */
window.ST_COMPANY = {
  contact: {
    phone: '+201008031881',
    phoneText: '0100 803 1881'
  },

  goals: [
    {
      ar: { t: 'منتجان يغطيان طريقتَي الحضور', b: 'سيجما كارد للطالب الذي يمرّر بطاقته، وسيجما سبوت للتسجيل من هاتف الطالب. كل واحد منهما منتج مستقل بشيتّه وتسجيله.' },
      en: { t: 'Two products covering both ways of taking attendance', b: 'SigmaCard for the student who passes their card, and SigmaSpot for a check-in from the student’s phone. Each one is a product of its own, with its own sheet and records.' }
    },
    {
      ar: { t: 'تكلفة على المؤسسة لا على الطالب', b: 'تُحدَّد التكلفة للمؤسسة بحسب نطاق الاستخدام لا بعدد الطلاب، لتبقى معروفة مقدمًا وقابلة للتوسع.' },
      en: { t: 'A cost to the institution, not to the student', b: 'Pricing is set for the institution by scope of use rather than by number of students, so it is known in advance and can grow.' }
    },
    {
      ar: { t: 'البيانات ملك المؤسسة', b: 'يُكتب السجل في حساب المؤسسة، ويمكنها تصديره أو نقله أو حذفه في أي وقت دون الرجوع إلينا.' },
      en: { t: 'The data belongs to the institution', b: 'The record is written into the institution’s account, and it can export, move or delete it at any time without asking us.' }
    },
    {
      ar: { t: 'العربية والإنجليزية، وتوسع إقليمي', b: 'الواجهة والتقارير والمطبوعات متاحة باللغتين، والمنتج مُهيَّأ للتوسع إلى مؤسسات خارج مصر.' },
      en: { t: 'Arabic and English, with regional reach', b: 'The interface, reports and printouts are available in both languages, and the product is built to extend to institutions outside Egypt.' }
    }
  ],

  faq: [
    {
      ar: {
        q: 'الكاميرا لا تفتح، ماذا أفعل؟',
        a: 'تبقى الشاشة سوداء، أو يقول التطبيق إن الكاميرا موقوفة. اسمح بالكاميرا للموقع، وأغلق أي تطبيق آخر يستخدمها، ثم اضغط زر المسح مرة أخرى.'
      },
      en: {
        q: 'The camera does not open. What do I do?',
        a: 'The screen stays black, or the app says the camera is blocked. Allow the camera for this site, close other apps using it, then open Scan again.'
      }
    },
    {
      ar: {
        q: 'الكود لا يُقرأ من الكارت؟',
        a: 'الكاميرا تعمل لكن الكارت لا يُقرأ. اجعل الكود كله داخل المربع، وثبّت يدك، وأضئ المكان بما يكفي. وإن استمر، اكتب رقم الطالب يدويًا.'
      },
      en: {
        q: 'The code is not reading?',
        a: 'The camera is on, but the card is not picked up. Keep the whole code inside the box, steady, with enough light. If it still fails, type the student ID.'
      }
    },
    {
      ar: {
        q: 'سُجّل الطالب لكن بلا صوت ولا اهتزاز؟',
        a: 'تأكد من الاسم والعدّاد على الشاشة. اضغط على الشاشة مرة، وتحقق من مفتاح الصامت في الهاتف.'
      },
      en: {
        q: 'A student was added but there is no sound or vibration?',
        a: 'Check the name and the count on screen. Tap the screen once, and check the phone’s silent switch.'
      }
    },
    {
      ar: {
        q: 'هل فُتح التطبيق على شاشة فارغة؟',
        a: 'افتح الرابط في تبويب متصفح عادي. وإن ظهر شريط نسخة جديدة، اضغط عليه. ولا تحذف بيانات الموقع، لأنها تحذف المحاضرات الموجودة على الهاتف.'
      },
      en: {
        q: 'The app opens to a blank screen?',
        a: 'Open the link in a normal browser tab. If a new-version bar appears, tap it. Do not clear site data: it deletes the lectures on the phone.'
      }
    },
    {
      ar: {
        q: 'هل يعمل دون إنترنت؟',
        a: 'نعم. إن ظهر شريط يقول إن هناك تسجيلات منتظرة، اضغط عليه لإعادة المحاولة. تبقى التسجيلات على الهاتف حتى يستجيب الشيت، ثم تتزامن وحدها.'
      },
      en: {
        q: 'Does it work without a connection?',
        a: 'Yes. A strip says check-ins are waiting, and tapping it retries. They stay on the phone until the sheet answers, then they sync.'
      }
    },
    {
      ar: {
        q: 'العدد الظاهر أقل من عدد الكشف؟',
        a: 'تأكد أن المحاضرة على الكشف الصحيح. وإن كان الشيت متصلًا، افتح «الإعدادات» واضغط زر مزامنة الطلبة.'
      },
      en: {
        q: 'The count is lower than the class?',
        a: 'Check the lecture’s roster. If the sheet is connected, open Settings and tap Sync students now.'
      }
    },
    {
      ar: {
        q: 'ماذا يحدث في آخر المحاضرة؟',
        a: 'اضغط «اقفل المحاضرة» عند انتهاء الحضور. تبقى المحاضرة متاحة للعرض أو التصدير. ثم افتح «كشوف الحضور»، واختر المحاضرة، واضغط «صدّر الكشف (xlsx)»، واحتفظ بهذه النسخة حتى لو كان شيت جوجل متصلًا. ويُنزَّل الملف باسم المحاضرة كما هو مكتوب بالعربي مع التاريخ، ويمكنك فتح «الكشوف باليوم» لمراجعة حضور اليوم كله في شاشة واحدة، بوقت كل طالب بالساعة اثنتَي عشرة.'
      },
      en: {
        q: 'What happens at the end of a lecture?',
        a: 'Tap End Lecture when attendance is finished. The lecture stays available to view or export. Then open Attendance sheets, choose the lecture and tap Export sheet (xlsx). Keep this copy even if Google Sheets is connected.'
      }
    },
    {
      ar: {
        q: 'ما الذي يُضبط قبل أول محاضرة؟',
        a: 'الإعدادات: شيت جوجل متصل، وضغطت زر مزامنة الطلبة اليوم. وفي «بدء محاضرة»: الكشف هو الصحيح، وعدده هو عدد الفصل. وكذلك: الكاميرا مسموح لها، والهاتف مشحون، ومدة قفل الشاشة كافية.'
      },
      en: {
        q: 'What should be checked before the first lecture?',
        a: 'Settings: Google Sheets is connected, and Sync students now was tapped today. In Start Lecture: the roster is the right one, and its expected count is the class. Camera allowed, phone charged, screen lock long enough.'
      }
    }
  ],

  /* ---------------- the documents ----------------
     Empty on purpose. The nineteen files that were prepared are being revised
     (several of them describe the app as it used to be), and the internal ones
     must never sit on a public page. When the revised set is ready it comes
     back here as one object per document; the page needs no other change. */
  documents: [],

  ui: {
    ar: {
      'skip': 'تخطّى للمحتوى',
      'nav.about': 'تعريف',
      'nav.systems': 'الأنظمة',
      'nav.contact': 'تواصل',
      'nav.faq': 'أسئلة شائعة',
      'nav.cta': 'تواصل معنا',
      'nav.lang': 'EN',
      'hero.eyebrow': 'نظام إدارة حضور المحاضرات',
      'hero.h1a': 'سيجما تراك نظام',
      'hero.h1b': 'لإدارة حضور المحاضرات',
      'hero.h1c': 'في المؤسسات التعليمية.',
      'hero.lead': 'سيجما تراك نظام لإدارة حضور المحاضرات. أنظمته سيجما كارد (حضور بمسح الكارت) وسيجما سبوت (تسجيل من هاتف الطالب داخل القاعة). يُسلَّم كل نظام على حدة: شيتّه وتسجيله، ويُحفظ السجل في حساب المؤسسة التي يُركَّب عندها.',
      'hero.note': 'يُسلَّم كل نظام على حدة: شيتّه وتسجيله، والمؤسسة التي يُركَّب عندها.',
      'hero.cta1': 'الأنظمة',
      'hero.cta2': 'التواصل',
      'hero.panelHead': 'الأنظمة',
      'hero.panelFoot': 'البيانات في حساب المؤسسة، ويمكنها تصديرها أو نقلها في أي وقت.',
      'about.eyebrow': 'تعريف بالنظام',
      'about.h2': 'الفكرة، والهدف، والرؤية، والرسالة.',
      'about.lead': 'يجيب النظام عن سؤال واحد: من حضر المحاضرة، بسرعة ودون ورق.',
      'about.idea.k': 'الفكرة',
      'about.idea.b': 'لا يزال تسجيل حضور المحاضرات في المؤسسات التعليمية يعتمد في الغالب على الورق أو على أدوات غير مترابطة. وتُنتج سيجما تراك أنظمةً تسجّل الحضور في لحظته وتحفظه في سجل واحد داخل حساب المؤسسة.',
      'about.purpose.k': 'الهدف',
      'about.purpose.b': 'أن يصبح تسجيل الحضور عملية قصيرة ودقيقة، وأن يبقى سجل الحضور متاحًا للمؤسسة في أي وقت، بصيغة قابلة للطباعة والمراجعة.',
      'about.vision.k': 'الرؤية',
      'about.vision.b': 'أن يُسجَّل حضور أي محاضرة دون ورق، وأن يبقى السجل في يد المؤسسة.',
      'about.mission.k': 'الرسالة',
      'about.mission.b': 'يغطي النظام طرق التسجيل المختلفة (كارت أو هاتف)، ويحفظ البيانات في حساب المؤسسة، ويعمل بالعربية والإنجليزية، ويُركَّب بما يناسب حجم كل مؤسسة.',
      'about.goals.k': 'قواعد التركيب والتشغيل',
      'about.goals.lead': 'أربع قواعد تحكم طريقة التركيب والتشغيل.',
      'systems.eyebrow': 'الأنظمة',
      'systems.h2': 'نظامان يغطيان طريقتَي تسجيل الحضور.',
      'systems.lead': 'يحل سيجما كارد وسيجما سبوت المسألة نفسها بطريقتين تناسبان المؤسسة: كارت يمرّ أمام الكاميرا، أو تسجيل من هاتف الطالب وهو داخل القاعة. كل نظام منتج مستقل: له شيتّه وتسجيله والمؤسسة التي يُركَّب عندها.',
      'systems.open': 'افتح الصفحة',
      'contact.eyebrow': 'طرق التواصل',
      'contact.h2': 'تحدّث معنا عن مؤسستك.',
      'contact.lead': 'اتصل على هذا الرقم وسنعاود الاتصال بك.',
      'contact.phoneK': 'التليفون',
      'contact.waK': 'واتساب',
      'contact.mailK': 'البريد الإلكتروني',
      'docs.download': 'تحميل',
      'docs.pages': 'صفحة',
      'docs.langAr': 'عربي',
      'docs.langEn': 'إنجليزي',
      'docs.empty': 'لا توجد مستندات لسيجما سبوت بعد.',
      'docs.updating': 'تُحدَّث المستندات وستتوفر قريبًا.',
      'faq.eyebrow': 'أسئلة ومشاكل شائعة',
      'faq.h2': 'الأسئلة المتكررة، وجوابها من دليل التطبيق نفسه.',
      'faq.lead': 'الجواب هنا هو نفسه الذي يقرأه الدكتور داخل التطبيق على هاتفه، دون إنترنت.',
      'faq.tail': 'أي شيء آخر: الدليل المطبوع، أو مسؤول مؤسستك.',
      'footer.tag': 'سيجما تراك نظام لإدارة حضور المحاضرات — سيجما كارد وسيجما سبوت، والسجل في حساب المؤسسة.',
      'footer.fine': 'هذه الصفحة تعريف بالنظام. تُتفق الأسعار والتعاقد مع كل مؤسسة على حدة.',
      'footer.rights': '©',
      'footer.rightsName': 'سيجما تراك. كل الحقوق محفوظة.',
      'footer.top': 'لأعلى الصفحة',
      'theme.dark': 'الوضع الليلي',
      'theme.light': 'الوضع النهاري',
      'lang.aria': 'Switch to English',
      'menu.aria': 'القائمة',
      'title': 'سيجما تراك — نظام إدارة حضور المحاضرات',
      'desc': 'سيجما تراك نظام لإدارة حضور المحاضرات. أنظمته سيجما كارد وسيجما سبوت، والسجل في حساب المؤسسة نفسها.'
    },
    en: {
      'skip': 'Skip to content',
      'nav.about': 'About',
      'nav.systems': 'Systems',
      'nav.contact': 'Contact',
      'nav.faq': 'FAQ',
      'nav.cta': 'Contact us',
      'nav.lang': 'ع',
      'hero.eyebrow': 'Lecture attendance system',
      'hero.h1a': 'SigmaTrack is a system',
      'hero.h1b': 'for lecture attendance',
      'hero.h1c': 'in teaching institutions.',
      'hero.lead': 'SigmaTrack is a lecture attendance system. Its systems are SigmaCard (attendance by card) and SigmaSpot (a check-in from the student’s phone in the hall). Each one is delivered on its own, with its own sheet and records, and the record is kept in the account of the institution it is set up for.',
      'hero.note': 'Each system is delivered on its own: its sheet, its records, and its institution.',
      'hero.cta1': 'The systems',
      'hero.cta2': 'Contact',
      'hero.panelHead': 'The systems',
      'hero.panelFoot': 'The record is in the institution’s account, and it can export or move it at any time.',
      'about.eyebrow': 'About the system',
      'about.h2': 'The idea, the purpose, the vision and the mission.',
      'about.lead': 'The system answers one question: who attended the lecture, quickly and without paper.',
      'about.idea.k': 'The idea',
      'about.idea.b': 'Lecture attendance in teaching institutions is still largely recorded on paper or in disconnected tools. SigmaTrack builds systems that record attendance as it happens and keep it in a single record inside the institution’s own account.',
      'about.purpose.k': 'The purpose',
      'about.purpose.b': 'To make attendance recording short and accurate, and to keep the attendance record available to the institution at any time, in a form it can print and review.',
      'about.vision.k': 'Vision',
      'about.vision.b': 'That attendance in any lecture is recorded without paper, and the record stays with the institution.',
      'about.mission.k': 'Mission',
      'about.mission.b': 'The system covers the different ways attendance is recorded (a card or a phone), keeps the data in the institution’s account, works in Arabic and English, and is deployed to fit the size of each institution.',
      'about.goals.k': 'How it is deployed and run',
      'about.goals.lead': 'Four rules that govern how it is deployed and run.',
      'systems.eyebrow': 'The systems',
      'systems.h2': 'Two systems covering the ways attendance is recorded.',
      'systems.lead': 'SigmaCard and SigmaSpot solve the same problem in two ways, to fit the institution: a card passing in front of the camera, or a check-in from the student’s phone inside the hall. Each one is a product of its own, with its own sheet and records.',
      'systems.open': 'Open the page',
      'contact.eyebrow': 'How to reach us',
      'contact.h2': 'Tell us about your institution.',
      'contact.lead': 'Call us on this number and we will get back to you.',
      'contact.phoneK': 'Phone',
      'contact.waK': 'WhatsApp',
      'contact.mailK': 'Email',
      'docs.download': 'Download',
      'docs.pages': 'pages',
      'docs.langAr': 'Arabic',
      'docs.langEn': 'English',
      'docs.empty': 'There are no documents for SigmaSpot yet.',
      'docs.updating': 'The documents are being updated and will be available soon.',
      'faq.eyebrow': 'Questions and common issues',
      'faq.h2': 'The questions that repeat, answered from the app’s own help.',
      'faq.lead': 'These answers are the same ones a doctor reads inside the app on the phone, with no connection.',
      'faq.tail': 'Anything else: the printed guide, or ask your admin.',
      'footer.tag': 'SigmaTrack is a lecture attendance system: SigmaCard and SigmaSpot, with the record in the institution’s account.',
      'footer.fine': 'This page introduces the system. Pricing and contracting are agreed with each institution.',
      'footer.rights': '©',
      'footer.rightsName': 'SigmaTrack. All rights reserved.',
      'footer.top': 'Back to top',
      'theme.dark': 'Dark mode',
      'theme.light': 'Light mode',
      'lang.aria': 'التبديل إلى العربية',
      'menu.aria': 'Menu',
      'title': 'SigmaTrack — lecture attendance system',
      'desc': 'SigmaTrack is a lecture attendance system. Its systems are SigmaCard and SigmaSpot, with the record in the institution’s own account.'
    }
  }
};
