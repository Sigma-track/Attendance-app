/* SigmaTrack company page — the only file to edit for content.
   Everything the page shows comes from here: the founding year, the systems
   list, the strategic objectives and the FAQ. Adding a system is one object in
   `systems`; it then appears in the hero panel and in the systems section.

   Sources, so nothing here is invented:
   - company copy: the institutional copy approved in commit 16539bb
   - systems copy: landing/products.js (hero lead and chips of each build)
   - FAQ answers: the app's own help screens, app.js HELP_ISSUES / HELP_BEFORE /
     HELP_AFTER. Same wording, one question instead of one card. */
window.ST_COMPANY = {
  /* Provisional until Ali confirms the date. Used in the hero and the footer. */
  foundingYear: 2026,

  contact: {
    email: 'sigmatrack.app@gmail.com',
    phone: '+201008031881',
    phoneText: '+20 100 803 1881'
  },

  systems: [
    {
      id: 'card',
      href: '../products/sigmacard/',
      ar: {
        name: 'سيجما كارد',
        tag: 'الحضور بمسح الكارت',
        body: 'نفس محرك سيجما تراك. الدكتور بيفتح المحاضرة، والطالب بيمرّر كارت الورق المطبوع قدام الكاميرا. مفيش موبايل في إيد الطالب، ومفيش حساب، ومفيش تطبيق يتركّب. التسجيل بالاسم والرقم والوقت في شيت المؤسسة.',
        points: ['مفيش موبايل ولا حساب للطالب', 'كارت ورق مطبوع لكل طالب', 'نفس الشيت ونفس الكشوف زي سيجما سبوت']
      },
      en: {
        name: 'SigmaCard',
        tag: 'Attendance by card',
        body: 'The same SigmaTrack engine. The doctor opens the lecture and the student passes the printed paper card in front of the camera. No phone in the student’s hand, no account, no app to install. The record lands in the institution’s own sheet with the name, the ID and the time.',
        points: ['No phone and no account for the student', 'One printed paper card per student', 'Same sheet and rosters as SigmaSpot']
      }
    },
    {
      id: 'spot',
      href: '../products/sigmaspot/',
      ar: {
        name: 'سيجما سبوت',
        tag: 'الحضور من موبايل الطالب داخل القاعة',
        body: 'الدكتور بيفتح المحاضرة، والطالب بيسجل من موبايله وهو جوه نطاق القاعة. بيشتغل مع الشبكة ومن غيرها، والتسجيلات بتتزامن أول ما النت يرجع. ودي النسخة اللي فيها صفحة الطالب.',
        points: ['صفحة طالب واحدة بزرار واحد', 'بيشتغل بدون إنترنت', 'نفس الشيت ونفس الكشوف']
      },
      en: {
        name: 'SigmaSpot',
        tag: 'Check-in from the student’s phone in the hall',
        body: 'The doctor opens the lecture, and the student registers from his own phone inside the radius. It runs with or without a connection, and the check-ins sync as soon as the network is back. This is the build that also carries the student page.',
        points: ['One student page with one button', 'Runs with no connection', 'Same sheet and same rosters']
      }
    }
  ],

  goals: [
    {
      ar: { t: 'منتجان يغطيان طريقتَي الحضور', b: 'سيجما كارد للطالب الذي يمرّر بطاقته، وسيجما سبوت للتسجيل من هاتف الطالب، على محرك واحد وسجل واحد.' },
      en: { t: 'Two products covering both ways of taking attendance', b: 'SigmaCard for the student who passes his card, and SigmaSpot for a check-in from the student’s phone, on one engine and one record.' }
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
        q: 'الكاميرا مش بتفتح، أعمل إيه؟',
        a: 'الشاشة بتفضل سودة أو التطبيق بيقول إن الكاميرا متقفلة. اسمح بالكاميرا للموقع، واقفل أي تطبيق تاني بيستخدمها، وبعدها افتح «مسح» تاني.'
      },
      en: {
        q: 'The camera does not open. What do I do?',
        a: 'The screen stays black, or the app says the camera is blocked. Allow the camera for this site, close other apps using it, then open Scan again.'
      }
    },
    {
      ar: {
        q: 'الكود مش بيتقرأ من الكارت؟',
        a: 'الكاميرا شغالة بس الكارت مش بيتقري. خلّي الكود كله جوه المربع، وثبّت إيدك، وخلي الإضاءة كفاية. ولو فضل مش بيتقري، اكتب رقم الطالب بإيدك.'
      },
      en: {
        q: 'The code is not reading?',
        a: 'The camera is on, but the card is not picked up. Keep the whole code inside the box, steady, with enough light. If it still fails, type the student ID.'
      }
    },
    {
      ar: {
        q: 'الطالب اتسجل بس مفيش صوت ولا اهتزاز؟',
        a: 'اتأكد من الاسم والعدّاد على الشاشة. دوس على الشاشة مرة، وبص على زرار الصامت في التليفون.'
      },
      en: {
        q: 'A student was added but there is no sound or vibration?',
        a: 'Check the name and the count on screen. Tap the screen once, and check the phone’s silent switch.'
      }
    },
    {
      ar: {
        q: 'التطبيق فتح على شاشة فاضية؟',
        a: 'افتح اللينك في تاب متصفح عادي. لو ظهر شريط نسخة جديدة، دوس عليه. ومتمسحش بيانات الموقع، لأنها بتمسح المحاضرات اللي على التليفون.'
      },
      en: {
        q: 'The app opens to a blank screen?',
        a: 'Open the link in a normal browser tab. If a new-version bar appears, tap it. Do not clear site data: it deletes the lectures on the phone.'
      }
    },
    {
      ar: {
        q: 'بيشتغل من غير إنترنت؟',
        a: 'أيوه. لو ظهر شريط بيقول إن فيه تسجيلات مستنية، دوس عليه يعيد المحاولة. التسجيلات بتفضل على التليفون لحد ما الشيت يرد، وبعدها بتتزامن لوحدها.'
      },
      en: {
        q: 'Does it work without a connection?',
        a: 'Yes. A strip says check-ins are waiting, and tapping it retries. They stay on the phone until the sheet answers, then they sync.'
      }
    },
    {
      ar: {
        q: 'العدد اللي ظاهر أقل من عدد الكشف؟',
        a: 'اتأكد إن المحاضرة على الكشف الصح. ولو الشيت متوصل، افتح «الإعدادات» ودوس «مزامنة الطلبة دلوقتي».'
      },
      en: {
        q: 'The count is lower than the class?',
        a: 'Check the lecture’s roster. If the sheet is connected, open Settings and tap Sync students now.'
      }
    },
    {
      ar: {
        q: 'إيه اللي بيتعمل آخر المحاضرة؟',
        a: 'دوس «إنهاء المحاضرة» لما الحضور يخلص. المحاضرة بتفضل متاحة للعرض أو التصدير. بعدها افتح «كشوف الحضور»، اختار المحاضرة، ودوس «تصدير الشيت» (xlsx) — واحتفظ بالنسخة دي حتى لو شيت جوجل متوصل.'
      },
      en: {
        q: 'What happens at the end of a lecture?',
        a: 'Tap End Lecture when attendance is finished. The lecture stays available to view or export. Then open Attendance sheets, choose the lecture and tap Export sheet (xlsx). Keep this copy even if Google Sheets is connected.'
      }
    },
    {
      ar: {
        q: 'إيه اللي يتظبط قبل أول محاضرة؟',
        a: 'الإعدادات: شيت جوجل متوصل، ودست «مزامنة الطلبة دلوقتي» النهاردة. وفي «بدء محاضرة»: الكشف هو الصح، وعدده هو عدد الفصل. وكمان: الكاميرا مسموح لها، والتليفون مشحون، وقفل الشاشة مدته كفاية.'
      },
      en: {
        q: 'What should be checked before the first lecture?',
        a: 'Settings: Google Sheets is connected, and Sync students now was tapped today. In Start Lecture: the roster is the right one, and its expected count is the class. Camera allowed, phone charged, screen lock long enough.'
      }
    }
  ],

  ui: {
    ar: {
      'skip': 'تخطّى للمحتوى',
      'nav.about': 'تعريف',
      'nav.systems': 'الأنظمة',
      'nav.contact': 'تواصل',
      'nav.faq': 'أسئلة شائعة',
      'nav.cta': 'تواصل معنا',
      'nav.lang': 'EN',
      'hero.eyebrow': 'برمجيات تعليمية مصرية',
      'hero.h1a': 'أنظمة حضور وإدارة محاضرات',
      'hero.h1b': 'للمؤسسات التعليمية',
      'hero.h1c': 'في مصر والمنطقة.',
      'hero.lead': 'سيجما تراك برمجيات تعليمية مصرية. ننتج أنظمة لتسجيل حضور المحاضرات وإدارتها: يُسجَّل الحضور إلكترونيًا، ويُحفظ السجل في حساب المؤسسة نفسها، دون ورق ودون حاجة إلى حسابات للطلاب.',
      'hero.foundedK': 'تأسست عام',
      'hero.note': 'نظامان على محرك واحد وسجل واحد.',
      'hero.cta1': 'شوف الأنظمة',
      'hero.cta2': 'تواصل معنا',
      'hero.panelHead': 'الأنظمة',
      'hero.panelFoot': 'البيانات في حساب المؤسسة، وتقدر تصدّرها أو تنقلها في أي وقت.',
      'about.eyebrow': 'تعريف بالمؤسسة',
      'about.h2': 'الفكرة، والهدف، والرؤية، والرسالة، والاستراتيجية.',
      'about.lead': 'نعمل على مسألة واحدة: أن تعرف المؤسسة التعليمية من حضر المحاضرة، بسرعة ودون ورق.',
      'about.idea.k': 'الفكرة',
      'about.idea.b': 'تسجيل حضور المحاضرات في المؤسسات التعليمية لا يزال يعتمد في الغالب على الورق أو على أدوات غير مترابطة. تنتج سيجما تراك أنظمة تسجّل الحضور في لحظته وتحفظه في سجل واحد داخل حساب المؤسسة.',
      'about.purpose.k': 'الهدف',
      'about.purpose.b': 'أن يصبح تسجيل الحضور عملية قصيرة ودقيقة، وأن يبقى سجل الحضور متاحًا للمؤسسة في أي وقت، بصيغة قابلة للطباعة والمراجعة.',
      'about.vision.k': 'الرؤية',
      'about.vision.b': 'أن تستخدم كل مؤسسة تعليمية في مصر والمنطقة نظامًا واحدًا لتسجيل الحضور، دون ورق ودون تعقيد.',
      'about.mission.k': 'الرسالة',
      'about.mission.b': 'نبني منتجات حضور بسيطة تغطي طرق التسجيل المختلفة، وتحفظ البيانات في حساب المؤسسة، وتعمل بالعربية والإنجليزية، وتُنشر بما يناسب حجم كل مؤسسة واحتياجها.',
      'about.goals.k': 'الأهداف الاستراتيجية',
      'about.goals.lead': 'أربعة أهداف تحكم قرارات التطوير والتسعير.',
      'systems.eyebrow': 'الأنظمة',
      'systems.h2': 'نظامان يغطيان طريقتَي تسجيل الحضور.',
      'systems.lead': 'سيجما كارد وسيجما سبوت بيحلوا نفس المسألة بطريقتين تناسب المؤسسة: كارت بيعدّي قدام الكاميرا، أو تسجيل من موبايل الطالب وهو جوه القاعة. المحرك واحد، والسجل واحد.',
      'systems.open': 'افتح الصفحة',
      'contact.eyebrow': 'طرق التواصل',
      'contact.h2': 'اتكلم معانا عن مؤسستك.',
      'contact.lead': 'ابعت رسالة من الفورم، أو كلمنا على التليفون أو الإيميل. بنرد على وسيلة التواصل اللي تكتبها.',
      'contact.emailK': 'الإيميل',
      'contact.phoneK': 'التليفون',
      'form.h': 'ابعتلنا رسالة',
      'form.sub': 'اكتب الاسم ووسيلة تواصل والرسالة، وهنرد عليك في أقرب وقت.',
      'form.name': 'الاسم',
      'form.contact': 'الإيميل أو الموبايل',
      'form.message': 'الرسالة',
      'form.send': 'إرسال الرسالة',
      'form.sending': 'بيتبعت…',
      'form.noteApi': 'بنبعت رسالتك على طول، وهنرد عليك على وسيلة التواصل اللي كتبتها.',
      'form.ok': 'وصلتنا رسالتك — هنرد عليك في أقرب وقت.',
      'form.fail': 'مقدرناش نبعت الرسالة دلوقتي. ابعت على sigmatrack.app@gmail.com أو كلمنا على +20 100 803 1881.',
      'err.name': 'اكتب اسمك (حرفين على الأقل).',
      'err.contact': 'اكتب إيميل صح أو رقم موبايل.',
      'err.message': 'اكتب رسالتك (١٠ حروف على الأقل).',
      'faq.eyebrow': 'أسئلة ومشاكل شائعة',
      'faq.h2': 'الأسئلة اللي بتتكرر، وجوابها من دليل التطبيق نفسه.',
      'faq.lead': 'الجواب هنا هو نفسه اللي الدكتور بيقراه جوه التطبيق على تليفونه، من غير إنترنت.',
      'faq.tail': 'أي حاجة تانية: الدليل المطبوع، أو اسأل الأدمن بتاع مؤسستك.',
      'footer.tag': 'برمجيات تعليمية مصرية — أنظمة لتسجيل حضور المحاضرات وإدارتها، والسجل في حساب المؤسسة.',
      'footer.fine': 'الصفحة دي تعريفية. الأسعار وتفاصيل التجربة بتتفق في العرض.',
      'footer.rights': '©',
      'footer.rightsName': 'سيجما تراك. كل الحقوق محفوظة.',
      'footer.top': 'لأعلى الصفحة',
      'theme.dark': 'الوضع الليلي',
      'theme.light': 'الوضع النهاري',
      'lang.aria': 'Switch to English',
      'menu.aria': 'القائمة',
      'title': 'سيجما تراك — برمجيات تعليمية مصرية',
      'desc': 'سيجما تراك: برمجيات تعليمية مصرية تنتج أنظمة لتسجيل حضور المحاضرات وإدارتها، ويُحفظ السجل في حساب المؤسسة نفسها.'
    },
    en: {
      'skip': 'Skip to content',
      'nav.about': 'About',
      'nav.systems': 'Systems',
      'nav.contact': 'Contact',
      'nav.faq': 'FAQ',
      'nav.cta': 'Contact us',
      'nav.lang': 'ع',
      'hero.eyebrow': 'Egyptian education software',
      'hero.h1a': 'Attendance and lecture management systems',
      'hero.h1b': 'for teaching institutions',
      'hero.h1c': 'in Egypt and the region.',
      'hero.lead': 'SigmaTrack is Egyptian education software. We build systems that record and manage lecture attendance for teaching institutions. Attendance is recorded electronically and the record is kept in the institution’s own account, without paper and without student accounts.',
      'hero.foundedK': 'Founded',
      'hero.note': 'Two systems on one engine and one record.',
      'hero.cta1': 'See the systems',
      'hero.cta2': 'Contact us',
      'hero.panelHead': 'The systems',
      'hero.panelFoot': 'The record is in the institution’s account, and it can export or move it at any time.',
      'about.eyebrow': 'About the company',
      'about.h2': 'The idea, the purpose, the vision, the mission and the strategy.',
      'about.lead': 'One question: how a teaching institution knows who attended a lecture, quickly and without paper.',
      'about.idea.k': 'The idea',
      'about.idea.b': 'Lecture attendance in teaching institutions is still largely recorded on paper or in disconnected tools. SigmaTrack builds systems that record attendance as it happens and keep it in a single record inside the institution’s own account.',
      'about.purpose.k': 'The purpose',
      'about.purpose.b': 'To make attendance recording short and accurate, and to keep the attendance record available to the institution at any time, in a form it can print and review.',
      'about.vision.k': 'Vision',
      'about.vision.b': 'That every teaching institution in Egypt and the region runs its attendance on one system, without paper and without added complexity.',
      'about.mission.k': 'Mission',
      'about.mission.b': 'We build simple attendance products that cover the different ways institutions record attendance, keep the data in the institution’s account, work in Arabic and English, and are deployed to fit the size and needs of each institution.',
      'about.goals.k': 'Strategic objectives',
      'about.goals.lead': 'Four objectives guide development and pricing.',
      'systems.eyebrow': 'The systems',
      'systems.h2': 'Two systems covering the ways attendance is recorded.',
      'systems.lead': 'SigmaCard and SigmaSpot solve the same problem in two ways, to fit the institution: a card passing in front of the camera, or a check-in from the student’s phone inside the hall. One engine, one record.',
      'systems.open': 'Open the page',
      'contact.eyebrow': 'How to reach us',
      'contact.h2': 'Tell us about your institution.',
      'contact.lead': 'Send a message from the form, or call or email us. We reply on the contact you leave.',
      'contact.emailK': 'Email',
      'contact.phoneK': 'Phone',
      'form.h': 'Send us a message',
      'form.sub': 'Leave your name, a way to reach you and your message, and we will get back to you.',
      'form.name': 'Name',
      'form.contact': 'Email or phone',
      'form.message': 'Message',
      'form.send': 'Send the message',
      'form.sending': 'Sending…',
      'form.noteApi': 'Your message is sent straight away, and we reply on the contact you leave.',
      'form.ok': 'We have your message and will get back to you shortly.',
      'form.fail': 'We could not send it just now. Write to sigmatrack.app@gmail.com or call +20 100 803 1881.',
      'err.name': 'Please write your name (at least two letters).',
      'err.contact': 'Please write a valid email or phone number.',
      'err.message': 'Please write your message (at least 10 characters).',
      'faq.eyebrow': 'Questions and common issues',
      'faq.h2': 'The questions that repeat, answered from the app’s own help.',
      'faq.lead': 'These answers are the same ones a doctor reads inside the app on the phone, with no connection.',
      'faq.tail': 'Anything else: the printed guide, or ask your admin.',
      'footer.tag': 'Egyptian education software — systems that record and manage lecture attendance, with the record in the institution’s account.',
      'footer.fine': 'This page is an introduction. Pricing and trial details are agreed in the presentation.',
      'footer.rights': '©',
      'footer.rightsName': 'SigmaTrack. All rights reserved.',
      'footer.top': 'Back to top',
      'theme.dark': 'Dark mode',
      'theme.light': 'Light mode',
      'lang.aria': 'التبديل إلى العربية',
      'menu.aria': 'Menu',
      'title': 'SigmaTrack — Egyptian education software',
      'desc': 'SigmaTrack is Egyptian education software: systems that record and manage lecture attendance for teaching institutions, with the record kept in the institution’s own account.'
    }
  }
};
