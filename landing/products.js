/* SigmaTrack products: three builds, one engine.
   Content is taken from products/sigmacard and products/sigmaspot in the app repo
   (brand.config.js, the product pages, the student page). No invented features. */
window.ST_PRODUCTS = {
 "track": {
  "ar": {
   "eyebrow": "نظام حضور المحاضرات — سيجما تراك",
   "h1": [
    "الحضور بيتسجل",
    "من تليفون الدكتور",
    "في ثانية."
   ],
   "lead": "تطبيق واحد على تليفون الدكتور، وكارت لكل طالب. الطالب بيمرّر كارته قدام الكاميرا، والحضور بيتسجل بالاسم والرقم والوقت، والسجل بينزل في شيت جوجل بتاع المؤسسة، والتقرير جاهز للطباعة.",
   "chips": [
    "بيشتغل بدون إنترنت في القاعة",
    "مفيش موبايلات ولا حسابات للطلبة",
    "البيانات في شيت المؤسسة، مش عندنا"
   ],
   "shot": "assets/screens/ar-home.webp",
   "shotAlt": "شاشة الرئيسية في تطبيق سيجما تراك: محاضرات اليوم والحضور مقابل الكشف",
   "fc1": {
    "count": "22",
    "label": "حاضر",
    "note": "92% من الكشف"
   },
   "fc2": {
    "title": "تم التسجيل",
    "sub": "نورا شريف · 10:23 ص"
   },
   "fc3": "بدون إنترنت",
   "feat": {
    "eyebrow": "المميزات",
    "h2": "شوف التطبيق نفسه، مش وصف ليه.",
    "lead": "اللقطات دي من التطبيق الحالي: محاضرة شغالة، رئيسية اليوم، وتقرير الاعتماد.",
    "items": [
     {
      "tag": "التسجيل",
      "title": "الكارت قدام الكاميرا، والسجل بيكتب نفسه",
      "body": "الدكتور مش بيدوس زرار. الكود بيتقري أول ما يبان، والتسجيل بيتأكد بصوت واهتزاز، والعدّاد بيزيد قدامه.",
      "bullets": [
       "مسح تلقائي من غير زرار تصوير، والكود بيتأكد من كذا قراءة قبل ما يتسجل.",
       "نغمة مختلفة لو الطالب متسجل قبل كده، فمفيش تكرار في نفس المحاضرة.",
       "إدخال يدوي بالرقم الجامعي للطالب اللي نسي كارته، بنفس القواعد.",
       "الطالب اللي مش في كشف المحاضرة بيترفض على الشاشة.",
       "عدّاد وقائمة بالأسماء والأرقام ووقت كل تسجيل.",
       "بيكمل شغل بدون إنترنت، والتسجيلات بتتزامن لوحدها لما الشبكة ترجع."
      ],
      "cap": "محاضرة شغالة: 22 حاضر من 24 في الكشف، وكل تسجيل بوقته.",
      "img": "assets/screens/ar-lecture.webp",
      "alt": "شاشة محاضرة شغالة: عدّاد الحاضرين وقائمة بوقت كل تسجيل"
     },
     {
      "tag": "المحاضرات والكشوف",
      "title": "كل محاضرة مربوطة بكشفها، وكل كشف بعدده",
      "body": "النسبة بتتحسب على عدد الكشف، مش على عدد اللي حضروا. محاضرة فيها 24 في الكشف و22 حاضر معناها 92%، مش 100%.",
      "bullets": [
       "بدء وإنهاء، والمحاضرة المنتهية بتتحول للقراءة فقط.",
       "أنواع الجلسات: محاضرة، سيكشن، معمل، عملي — كل نوع مرقّم ومش ممكن يتكرر.",
       "إلغاء محاضرة بسبب مكتوب، والملغية مش بتدخل في أي نسبة.",
       "كشوف بالمادة والفرقة والمجموعة.",
       "حذف واسترجاع، وكل حذف بيتسجل في سجل التغييرات."
      ],
      "cap": "الرئيسية: محاضرات اليوم، الحضور مقابل الكشف، ومجموع اليوم في سطر واحد.",
      "img": "assets/screens/ar-home.webp",
      "alt": "الرئيسية: محاضرات اليوم والحضور مقابل الكشف"
     },
     {
      "tag": "التقارير",
      "title": "النسبة والغياب بيطلعوا من السجل، مش من شغل يدوي",
      "body": "المحاضرة اللي ما حصلتش والملغية ليهم سطر لوحدهم، ومش بيدخلوا في المقام، فمفيش طالب بيظهر غايب من محاضرة ما اتسجلتش.",
      "bullets": [
       "تقرير الترم: المسجّل مقابل المتوقع لكل كشف.",
       "تقرير الاعتماد: الحضور لكل فرقة ومادة بالعدد والنسبة، في صفحة واحدة جاهزة للطباعة.",
       "ستة تقارير جاهزة، منهم سجل التغييرات والطلبة القريبين من حد الغياب.",
       "تصدير Excel و PDF من التطبيق، والشيت نفسه متاح في أي وقت.",
       "سجل تغييرات بيقول مين حذف ومين غيّر وامتى."
      ],
      "cap": "تقرير الاعتماد: الحضور لكل فرقة ومادة، متوقع ومسجّل، في مستند واحد.",
      "img": "assets/screens/ar-report.webp",
      "alt": "تقرير الاعتماد: الحضور لكل فرقة ومادة بالعدد والنسبة"
     }
    ]
   }
  },
  "en": {
   "eyebrow": "Lecture attendance — SigmaTrack",
   "h1": [
    "Attendance recorded",
    "from the doctor’s phone",
    "in a second."
   ],
   "lead": "One app on the doctor’s phone and one card per student. A student passes the card in front of the camera, attendance is recorded with the name, the ID and the time, the record lands in the institution’s own Google Sheet, and the report is ready to print.",
   "chips": [
    "Works with no internet in the hall",
    "No student phones, no accounts",
    "Data in the institution’s own sheet"
   ],
   "shot": "assets/screens/en-home.webp",
   "shotAlt": "SigmaTrack home screen: today’s lectures and attendance against the roster",
   "fc1": {
    "count": "22",
    "label": "present",
    "note": "92% of the roster"
   },
   "fc2": {
    "title": "Checked in",
    "sub": "Nada Sherif · 10:23 AM"
   },
   "fc3": "Offline",
   "feat": {
    "eyebrow": "Features",
    "h2": "See the app itself, not a description of it.",
    "lead": "These screens are from the current app: a running lecture, today’s home screen, and the accreditation report.",
    "items": [
     {
      "tag": "Recording",
      "title": "The card in front of the camera, and the record writes itself",
      "body": "The doctor presses nothing. The code is read as soon as it appears, the check-in is confirmed by sound and vibration, and the counter goes up in front of him.",
      "bullets": [
       "Automatic scanning with no shutter button, and a code has to be read more than once before it registers.",
       "A different tone when the student is already recorded, so nobody is counted twice in one lecture.",
       "Manual entry by university ID for a student without a card, under the same rules.",
       "A student who is not on the lecture’s roster is refused on screen.",
       "A live counter and a list with names, IDs and the time of each check-in.",
       "Full operation with no internet; check-ins queue and sync by themselves when the network returns."
      ],
      "cap": "A running lecture: 22 present of 24 on the roster, with the time of each check-in.",
      "img": "assets/screens/en-lecture.webp",
      "alt": "A running lecture: the present counter and a list with each check-in time"
     },
     {
      "tag": "Lectures and rosters",
      "title": "Every lecture is tied to its roster, and every roster has its own count",
      "body": "The percentage divides by the roster, not by who showed up. A lecture with 24 on the roster and 22 present is 92%, not 100%.",
      "bullets": [
       "Start and end, and an ended lecture becomes read-only.",
       "Session types: lecture, section, lab and practical, each numbered, and a number already recorded cannot be recorded again.",
       "Cancel a lecture with a written reason; a cancelled lecture never enters a percentage.",
       "Rosters by course, level and group.",
       "Delete and restore, with every delete recorded in the audit trail."
      ],
      "cap": "Home: today’s lectures, present against the roster, and the day’s total in one line.",
      "img": "assets/screens/en-home.webp",
      "alt": "Home: today’s lectures and attendance against the roster"
     },
     {
      "tag": "Reports",
      "title": "Percentages and absence come out of the record, not out of someone’s evening",
      "body": "A cancelled lecture and a lecture that was never recorded each get their own line and stay out of the denominator, so no student is shown absent from a lecture that did not take place.",
      "bullets": [
       "Term report: recorded against expected for every roster.",
       "Accreditation report: attendance per level and course, in counts and percentages, on one page ready to print.",
       "Six printable reports, including the audit trail and students approaching the absence limit.",
       "Excel and PDF export from the app, and every row of the sheet available from the sheet itself.",
       "An audit trail that says who deleted, who changed, and when."
      ],
      "cap": "The accreditation report: attendance per level and course, expected and recorded, in one document.",
      "img": "assets/screens/en-report.webp",
      "alt": "Accreditation report: attendance per level and course with counts and percentages"
     }
    ]
   }
  }
 },
 "card": {
  "ar": {
   "eyebrow": "سيجما كارد — الحضور بمسح الكارت",
   "h1": [
    "الطالب بيعدّي كارته",
    "قدام الكاميرا",
    "والدكتور مش بيعمل حاجة."
   ],
   "lead": "نفس محرك سيجما تراك. الدكتور بيفتح المحاضرة، والطالب بيمرّر كارت الورق المطبوع قدام الكاميرا. مفيش موبايل في إيد الطالب، ومفيش حساب، ومفيش تطبيق يتركّب. التسجيل بالاسم والرقم والوقت في شيت المؤسسة.",
   "chips": [
    "مفيش موبايل ولا حساب للطالب",
    "كارت ورق مطبوع لكل طالب",
    "نفس الشيت ونفس الكشوف زي سيجما سبوت"
   ],
   "shot": "assets/screens/ar-login-card.webp",
   "shotAlt": "شاشة دخول سيجما كارد: اسم المنتج وشعاره فوق تسجيل دخول الدكتور",
   "fc1": {
    "count": "22",
    "label": "حاضر",
    "note": "92% من الكشف"
   },
   "fc2": {
    "title": "تم التسجيل",
    "sub": "نورا شريف · 10:23 ص"
   },
   "fc3": "بدون إنترنت",
   "feat": {
    "eyebrow": "المميزات",
    "h2": "الكارت هو كل اللي الطالب محتاجه.",
    "lead": "سيجما كارد هو نفس المحرك اللي في سيجما تراك، بس التسجيل بيمشي بكارت ورق مطبوع. اللقطات دي من نسخة سيجما كارد نفسها.",
    "items": [
     {
      "tag": "الكارت",
      "title": "كارت ورق مطبوع، ومفيش حاجة على موبايل الطالب",
      "body": "الكارت بيتطبع من التطبيق لكل طالب، والطالب بيجيبه معاه. مفيش QR على شاشة، مفيش تسجيل دخول، ومفيش تطبيق للطالب في النسخة دي خالص.",
      "bullets": [
       "كل طالب له كارت مطبوع فيه كوده الخاص",
       "مفيش حساب ولا تسجيل للطالب",
       "مفيش موبايلات في القاعة أصلاً",
       "الكارت بيشتغل حتى لو الطالب نسي موبايله"
      ],
      "cap": "نسخة سيجما كارد: اسم المنتج وتاجلاينه فوق تسجيل دخول الدكتور.",
      "img": "assets/screens/ar-login-card.webp",
      "alt": "شاشة دخول سيجما كارد: اسم المنتج وشعاره فوق تسجيل دخول الدكتور"
     },
     {
      "tag": "التسجيل",
      "title": "الدكتور بيمسح، والتسجيل بيتكتب لوحده",
      "body": "نفس مسح سيجما تراك بالظبط: الكود بيتقري أول ما يبان، والتسجيل بيتأكد بصوت، والعدّاد بيزيد قدام الدكتور.",
      "bullets": [
       "مسح تلقائي من غير زرار تصوير",
       "نغمة مختلفة لو الطالب متسجل قبل كده",
       "إدخال يدوي بالرقم الجامعي لو الكارت ضاع",
       "الطالب اللي مش في الكشف بيترفض على الشاشة"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     },
     {
      "tag": "نفس المنصة",
      "title": "نفس المحرك ونفس الشيت ونفس الطلبة",
      "body": "سيجما كارد وسيجما سبوت شغالين على نفس المحرك ونفس الشيت ونفس الكشوف. الفرق في طريقة التسجيل بس، مش في البيانات.",
      "bullets": [
       "نفس تقارير الاعتماد",
       "نفس سجل التغييرات",
       "نفس الأدوار والصلاحيات",
       "تقدر تنقل بين الطريقتين من غير ما تلمس الشيت"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     }
    ]
   }
  },
  "en": {
   "eyebrow": "SigmaCard — attendance by card",
   "h1": [
    "The student passes his card",
    "in front of the camera",
    "and the doctor does nothing."
   ],
   "lead": "The same SigmaTrack engine. The doctor opens the lecture and the student passes the printed paper card in front of the camera. No phone in the student’s hand, no account, no app to install. The record lands in the institution’s own sheet with the name, the ID and the time.",
   "chips": [
    "No phone and no account for the student",
    "One printed paper card per student",
    "Same sheet and rosters as SigmaSpot"
   ],
   "shot": "assets/screens/en-login-card.webp",
   "shotAlt": "SigmaCard launch screen: the product name and mark above the doctor sign-in",
   "fc1": {
    "count": "22",
    "label": "present",
    "note": "92% of the roster"
   },
   "fc2": {
    "title": "Checked in",
    "sub": "Nada Sherif · 10:23 AM"
   },
   "fc3": "Offline",
   "feat": {
    "eyebrow": "Features",
    "h2": "The card is all the student needs.",
    "lead": "SigmaCard is the same engine as SigmaTrack, with the check-in running on a printed paper card. These shots come from the SigmaCard build itself.",
    "items": [
     {
      "tag": "The card",
      "title": "A printed paper card, and nothing on the student’s phone",
      "body": "The card is printed from the app for each student, and the student brings it. No QR on a screen, no sign-in, and no student app at all in this build.",
      "bullets": [
       "Every student gets a printed card with his own code",
       "No account and no registration for the student",
       "No phones in the hall at all",
       "The card works even if the student left his phone at home"
      ],
      "cap": "The SigmaCard build: the product name and its tagline above the doctor sign-in.",
      "img": "assets/screens/en-login-card.webp",
      "alt": "SigmaCard launch screen: the product name and mark above the doctor sign-in"
     },
     {
      "tag": "Capture",
      "title": "The doctor scans, and the record writes itself",
      "body": "Exactly the same scan as SigmaTrack: the code is read the moment it appears, the check-in confirms with a sound, and the counter moves in front of the doctor.",
      "bullets": [
       "Automatic scanning with no shutter button",
       "A different tone when the student is already checked in",
       "Manual entry by student ID for a lost card",
       "A student who is not on the roster is refused on screen"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     },
     {
      "tag": "Same platform",
      "title": "Same engine, same sheet, same students",
      "body": "SigmaCard and SigmaSpot run on the same engine, the same sheet and the same rosters. Only the way the student is captured differs, not the data.",
      "bullets": [
       "Same accreditation reports",
       "Same change log",
       "Same roles and permissions",
       "Switch between the two captures without touching the sheet"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     }
    ]
   }
  }
 },
 "spot": {
  "ar": {
   "eyebrow": "سيجما سبوت — الحضور بالمكان",
   "h1": [
    "الطالب بيدوس «أنا هنا»",
    "وهو جوه القاعة",
    "والشيت بيتحدث."
   ],
   "lead": "الدكتور بيفتح المحاضرة، والطالب بيسجل من موبايله وهو جوه نطاق القاعة. بيشتغل مع الشبكة ومن غيرها، والتسجيلات بتتزامن أول ما النت يرجع. ودي النسخة اللي فيها صفحة الطالب.",
   "chips": [
    "صفحة طالب واحدة بزرار واحد",
    "بيشتغل بدون إنترنت",
    "نفس الشيت ونفس الكشوف"
   ],
   "shot": "assets/screens/ar-login-spot.webp",
   "shotAlt": "شاشة دخول سيجما سبوت: اسم المنتج وشعاره فوق تسجيل دخول الدكتور",
   "fc1": {
    "count": "22",
    "label": "حاضر",
    "note": "92% من الكشف"
   },
   "fc2": {
    "title": "تم التسجيل",
    "sub": "نورا شريف · 10:23 ص"
   },
   "fc3": "بدون إنترنت",
   "feat": {
    "eyebrow": "المميزات",
    "h2": "صفحة الطالب هي الفرق كله.",
    "lead": "سيجما سبوت بياخد الحضور من مكان الطالب، مش من كارت في إيده. اللقطات دي من نسخة سيجما سبوت وصفحة الطالب بتاعتها.",
    "items": [
     {
      "tag": "صفحة الطالب",
      "title": "صفحة واحدة، وزرار واحد",
      "body": "الطالب بيفتح اللينك، بيكتب رقمه، والاسم بييجي من الكشف. ولما المحاضرة تكون مفتوحة بيدوس «أنا هنا» وخلاص.",
      "bullets": [
       "مفيش تطبيق يتركّب على موبايل الطالب",
       "الاسم بيتطابق من الكشف بالرقم",
       "المحاضرة المقفولة مش بتقبل تسجيل",
       "بيشتغل من متصفح الموبايل عادي"
      ],
      "cap": "صفحة الطالب: رقم الطالب، والاسم بييجي من الكشف.",
      "img": "assets/screens/ar-student-spot.webp",
      "alt": "صفحة الطالب في سيجما سبوت: خانة رقم الطالب والاسم بييجي من الكشف"
     },
     {
      "tag": "المكان",
      "title": "التسجيل مربوط بالمكان",
      "body": "الطالب بيسجل من جوه نطاق القاعة، فالتسجيل من بره القاعة مش بيتحسب. الدكتور بيفتح المحاضرة ويقفلها من تليفونه.",
      "bullets": [
       "تسجيل ذاتي من جوه نطاق المحاضرة",
       "الدكتور بيفتح ويقفل التسجيل من تليفونه"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     },
     {
      "tag": "بدون إنترنت",
      "title": "بيشتغل والشبكة مقطوعة",
      "body": "التسجيلات بتتحفظ على الجهاز وبتتزامن أول ما الشبكة ترجع، فقاعة من غير شبكة مش بتوقف المحاضرة.",
      "bullets": [
       "تسجيل بدون إنترنت بكاش محلي",
       "تزامن لوحده أول ما الشبكة ترجع"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     }
    ]
   }
  },
  "en": {
   "eyebrow": "SigmaSpot — attendance by place",
   "h1": [
    "The student taps “I’m here”",
    "from inside the hall",
    "and the sheet updates."
   ],
   "lead": "The doctor opens the lecture, and the student registers from his own phone inside the radius. It runs with or without a connection, and the check-ins sync as soon as the network is back. This is the build that also carries the student page.",
   "chips": [
    "One student page with one button",
    "Runs with no connection",
    "Same sheet and same rosters"
   ],
   "shot": "assets/screens/en-login-spot.webp",
   "shotAlt": "SigmaSpot launch screen: the product name and mark above the doctor sign-in",
   "fc1": {
    "count": "22",
    "label": "present",
    "note": "92% of the roster"
   },
   "fc2": {
    "title": "Checked in",
    "sub": "Nada Sherif · 10:23 AM"
   },
   "fc3": "Offline",
   "feat": {
    "eyebrow": "Features",
    "h2": "The student page is the whole difference.",
    "lead": "SigmaSpot takes attendance from where the student is, not from a card in his hand. These shots come from the SigmaSpot build and its student page.",
    "items": [
     {
      "tag": "The student page",
      "title": "One page, one button",
      "body": "The student opens the link, types his number, and the name comes from the roster. Once the lecture is open he taps “I’m here” and that is it.",
      "bullets": [
       "Nothing to install on the student’s phone",
       "The name is matched from the roster by number",
       "A closed lecture does not accept check-ins",
       "Runs in the phone’s own browser"
      ],
      "cap": "The student page: the student’s number, with the name coming from the roster.",
      "img": "assets/screens/en-student-spot.webp",
      "alt": "The SigmaSpot student page: a student-number field, with the name taken from the roster"
     },
     {
      "tag": "The place",
      "title": "The check-in is tied to the place",
      "body": "The student registers from inside the lecture radius, so a check-in from outside the hall does not count. The doctor opens the window and closes it from his own phone.",
      "bullets": [
       "Self registration inside the lecture radius",
       "The doctor opens and closes the window from his phone"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     },
     {
      "tag": "No connection",
      "title": "Runs with the network down",
      "body": "Check-ins are held on the device and sync as soon as the connection returns, so a hall with no signal does not stop the lecture.",
      "bullets": [
       "Offline check-ins with a local cache",
       "Sync when the network returns"
      ],
      "cap": "",
      "img": null,
      "alt": ""
     }
    ]
   }
  }
 }
};

/* ---- company tab copy, reports copy, and shared UI strings ---- */
(function () {
  var P = window.ST_PRODUCTS;
  if (!P || !P.track) return;

  P.navDefault = {
    ar: [
      { href: '#problem', label: 'المشكلة' },
      { href: '#how', label: 'كيف يعمل' },
      { href: '#features', label: 'المميزات' },
      { href: '#before', label: 'قبل وبعد' },
      { href: '#plan', label: 'خطة التطبيق' }
    ],
    en: [
      { href: '#problem', label: 'The problem' },
      { href: '#how', label: 'How it works' },
      { href: '#features', label: 'Features' },
      { href: '#before', label: 'Before & after' },
      { href: '#plan', label: 'Rollout' }
    ]
  };

  /* SigmaTrack is the company tab: the copy is about the company, not the app. */
  var T = P.track;
  T.ar.eyebrow = 'سيجما تراك — برمجيات تعليمية مصرية';
  T.ar.h1 = ['أنظمة حضور وإدارة محاضرات', 'للمؤسسات التعليمية', 'في مصر والمنطقة.'];
  T.ar.lead = 'سيجما تراك برمجيات تعليمية مصرية. ننتج أنظمة لتسجيل حضور المحاضرات وإدارتها: يُسجَّل الحضور إلكترونيًا، ويُحفظ السجل في حساب المؤسسة نفسها، دون ورق ودون حاجة إلى حسابات للطلاب.';
  T.ar.chips = ['ثلاثة منتجات تغطي طرق تسجيل الحضور', 'البيانات في حساب المؤسسة', 'الواجهة والتقارير بالعربية والإنجليزية'];
  T.ar.nav = [
    { href: '#company', label: 'نبذة' },
    { href: '#vision', label: 'الرؤية' },
    { href: '#goals', label: 'الاستراتيجية' },
    { href: '#audience', label: 'المؤسسات' },
    { href: '#values', label: 'القيم' }
  ];
  T.ar.company = {
    eyebrow: 'نبذة',
    h2: 'تعريف بالمؤسسة: الفكرة، والهدف، والرؤية، والرسالة، والاستراتيجية.',
    lead: 'نعمل على مسألة واحدة: أن تعرف المؤسسة التعليمية من حضر المحاضرة، بسرعة ودون ورق.',
    blocks: [
      { type: 'duo', items: [
        { id: 'idea', kicker: 'الفكرة', body: 'تسجيل حضور المحاضرات في المؤسسات التعليمية لا يزال يعتمد في الغالب على الورق أو على أدوات غير مترابطة. تنتج سيجما تراك أنظمة تسجّل الحضور في لحظته وتحفظه في سجل واحد داخل حساب المؤسسة.' },
        { id: 'purpose', kicker: 'الهدف', body: 'أن يصبح تسجيل الحضور عملية قصيرة ودقيقة، وأن يبقى سجل الحضور متاحًا للمؤسسة في أي وقت، بصيغة قابلة للطباعة والمراجعة.' }
      ] },
      { type: 'duo', items: [
        { id: 'vision', kicker: 'الرؤية', body: 'أن تستخدم كل مؤسسة تعليمية في مصر والمنطقة نظامًا واحدًا لتسجيل الحضور، دون ورق ودون تعقيد.' },
        { id: 'mission', kicker: 'الرسالة', body: 'نبني منتجات حضور بسيطة تغطي طرق التسجيل المختلفة، وتحفظ البيانات في حساب المؤسسة، وتعمل بالعربية والإنجليزية، وتُنشر بما يناسب حجم كل مؤسسة واحتياجها.' }
      ] },
      { type: 'goals', id: 'goals', kicker: 'الأهداف الاستراتيجية', lead: 'أربعة أهداف تحكم قرارات التطوير والتسعير.', items: [
        { t: 'منتجات متكاملة لكل طريقة حضور', b: 'تطبيق على هاتف عضو هيئة التدريس، وبطاقة للطالب، وتسجيل من هاتف الطالب، جميعها على محرك واحد وسجل واحد.' },
        { t: 'تكلفة على المؤسسة لا على الطالب', b: 'تُحدَّد التكلفة للمؤسسة بحسب نطاق الاستخدام لا بعدد الطلاب، لتبقى معروفة مقدمًا وقابلة للتوسع.' },
        { t: 'البيانات ملك المؤسسة', b: 'يُكتب السجل في حساب المؤسسة، ويمكنها تصديره أو نقله أو حذفه في أي وقت دون الرجوع إلينا.' },
        { t: 'العربية والإنجليزية، وتوسع إقليمي', b: 'الواجهة والتقارير والمطبوعات متاحة باللغتين، والمنتج مُهيَّأ للتوسع إلى مؤسسات خارج مصر.' }
      ] },
      { type: 'tags', id: 'audience', kicker: 'المؤسسات المستهدفة', lead: 'المؤسسات التي تنظم محاضرات منتظمة وتحتاج إلى سجل حضور موثوق:', tags: ['كليات ومعاهد جامعية', 'مدارس', 'مراكز تدريب', 'جهات تنظم محاضرات منتظمة'] },
      { type: 'values', id: 'values', kicker: 'القيم', lead: 'ثلاثة مبادئ ثابتة في التصميم والتشغيل.', items: [
        { t: 'الخصوصية', b: 'نقتصر على البيانات اللازمة لتسجيل الحضور، ولا نطلب بيانات إضافية.' },
        { t: 'البيانات ملك المؤسسة', b: 'يُحفظ السجل في حساب المؤسسة، لا عندنا.' },
        { t: 'دون حسابات للطلاب', b: 'لا يحتاج الطالب إلى حساب أو تطبيق لتسجيل حضوره، وفي «سيجما كارد» لا يحتاج هاتفًا.' }
      ] }
    ]
  };

  T.en.eyebrow = 'SigmaTrack — Egyptian education software';
  T.en.h1 = ['Attendance and lecture management', 'for teaching institutions', 'in Egypt and the region.'];
  T.en.lead = 'SigmaTrack is Egyptian education software. We build systems that record and manage lecture attendance for teaching institutions. Attendance is recorded electronically and the record is kept in the institution\'s own account, without paper and without student accounts.';
  T.en.chips = ['Three products covering every way of taking attendance', 'The record stays in the institution\'s account', 'Interface and reports in Arabic and English'];
  T.en.nav = [
    { href: '#company', label: 'About' },
    { href: '#vision', label: 'Vision' },
    { href: '#goals', label: 'Strategy' },
    { href: '#audience', label: 'Who it is for' },
    { href: '#values', label: 'Values' }
  ];
  T.en.company = {
    eyebrow: 'About',
    h2: 'An introduction: the idea, the purpose, the vision, the mission and the strategy.',
    lead: 'One question: how an institution knows who attended a lecture, quickly and without paper.',
    blocks: [
      { type: 'duo', items: [
        { id: 'idea', kicker: 'The idea', body: 'Lecture attendance in teaching institutions is still largely recorded on paper or in disconnected tools. SigmaTrack builds systems that record attendance as it happens and keep it in a single record inside the institution\'s own account.' },
        { id: 'purpose', kicker: 'The purpose', body: 'To make attendance recording short and accurate, and to keep the attendance record available to the institution at any time, in a form it can print and review.' }
      ] },
      { type: 'duo', items: [
        { id: 'vision', kicker: 'Vision', body: 'That every teaching institution in Egypt and the region runs its attendance on one system, without paper and without added complexity.' },
        { id: 'mission', kicker: 'Mission', body: 'We build simple attendance products that cover the different ways institutions record attendance, keep the data in the institution\'s account, work in Arabic and English, and are deployed to fit the size and needs of each institution.' }
      ] },
      { type: 'goals', id: 'goals', kicker: 'Strategic objectives', lead: 'Four objectives guide development and pricing.', items: [
        { t: 'Products for every way of taking attendance', b: 'An application on the instructor\'s phone, a card for the student and a check-in from the student\'s phone, all on one engine and one record.' },
        { t: 'A cost to the institution, not to the student', b: 'Pricing is set for the institution by scope of use rather than by number of students, so it is known in advance and can grow.' },
        { t: 'The data belongs to the institution', b: 'The record is written into the institution\'s account, and it can export, move or delete it at any time without asking us.' },
        { t: 'Arabic and English, with regional reach', b: 'The interface, reports and printouts are available in both languages, and the product is built to extend to institutions outside Egypt.' }
      ] },
      { type: 'tags', id: 'audience', kicker: 'Who it is for', lead: 'Institutions that run regular lectures and need a reliable attendance record:', tags: ['University faculties and institutes', 'Schools', 'Training centres', 'Organisations with regular lectures'] },
      { type: 'values', id: 'values', kicker: 'Values', lead: 'Three principles in design and operation.', items: [
        { t: 'Privacy', b: 'We collect only the data needed to record attendance and ask for nothing beyond it.' },
        { t: 'The data belongs to the institution', b: 'The record is kept in the institution\'s account, not ours.' },
        { t: 'No student accounts', b: 'A student needs neither an account nor an application to be recorded present, and on SigmaCard no phone at all.' }
      ] }
    ]
  };

  /* Reports are the same engine in both products; each build draws them itself. */
  function reports(L, imgs) {
    if (L === 'ar') {
      return {
        eyebrow: 'التقارير',
        h2: 'التقارير بتطلع من اللي اتسجل فعلًا، مش من تقديرات.',
        lead: 'تقرير الترم وتقرير الاعتماد بيتحسبوا من محاضرات الجهاز نفسه، وكل نسبة بتقسم على الحضور المتوقع في المحاضرات اللي اتقدّمت.',
        items: [
          { tag: 'تقرير الترم', title: 'الحضور المتوقع مقابل المسجّل، لكل كشف.', body: 'بيجمّع محاضرات الترم ويطلع النسبة الإجمالية، ويحسب المحاضرات اللي ما اتسجلتش والملغية كأعداد منفصلة، عشان محدش يتحسب غياب على محاضرة ملغية.', bullets: ['نسبة الحضور وعدد المحاضرات المحسوبة', 'المحاضرات اللي ما اتسجلتش والملغية لوحدهم', 'لكل كشف على حدة، ومعاه نسبة كل واحد'], img: imgs.term, alt: 'تقرير الترم: النسبة الإجمالية وعدد المحاضرات المحسوبة' },
          { tag: 'تقرير الاعتماد', title: 'ورقة تقدمها لجنة الجودة، وفيها الأرقام على وشها.', body: 'بيوزّع الحضور على الكورس والفرقة، مع فلتر بالفترة، وكل نسبة بتتقسم على الحضور المتوقع في المحاضرات اللي اتقدّمت بجد.', bullets: ['حضور لكل كورس وفرقة', 'فلتر بالشهر والفرقة والكورس', 'المحاضرات الملغية واللي ما اتسجلتش مذكورة بالاسم'], img: imgs.acc, alt: 'تقرير الاعتماد: الحضور حسب الكورس والفرقة' },
          { tag: 'الطباعة والتصدير', title: 'التقرير بيتطبع أو ينزل ملف.', body: 'كل تقرير فيه زرار طباعة أو حفظ PDF، والشيت نفسه بيتصدّر xlsx من شاشة المحاضرات، فالمؤسسة عندها نسخة على جهازها في أي وقت.', bullets: ['طباعة أو حفظ PDF من نفس الشاشة', 'تصدير الشيت xlsx', 'الأرقام كلها من سجلات الجهاز، مفيش أرقام متحسبة في مكان تاني'] }
        ]
      };
    }
    return {
      eyebrow: 'Reports',
      h2: 'The reports come from what was recorded, not from estimates.',
      lead: 'The term report and the accreditation report are computed from the lectures on the device, and every percentage divides by the attendance expected in lectures that were actually held.',
      items: [
        { tag: 'Term report', title: 'Expected against recorded, roster by roster.', body: 'It gathers the term\'s lectures into one percentage, and counts the lectures that were never recorded and the cancelled ones separately, so nobody is marked absent for a lecture that was cancelled.', bullets: ['Attendance percentage and lectures counted', 'Never-recorded and cancelled lectures kept apart', 'One line per roster, with its own percentage'], img: imgs.term, alt: 'Term report: overall percentage and lectures counted' },
        { tag: 'Accreditation report', title: 'The page a quality reviewer reads, with the numbers on its face.', body: 'It splits attendance by course and level, filters by period, and every percentage divides by the attendance expected in lectures that were actually held.', bullets: ['Attendance per course and level', 'Filter by month, level and course', 'Cancelled and never-recorded lectures named, not counted as absence'], img: imgs.acc, alt: 'Accreditation report: attendance by course and level' },
        { tag: 'Print and export', title: 'The report prints, or leaves as a file.', body: 'Every report has a print or save-as-PDF control, and the sheet itself exports as xlsx from the lectures screen, so the institution keeps a copy on its own machine.', bullets: ['Print or save as PDF from the same screen', 'Export the sheet as xlsx', 'Every number comes from the device records, nothing is counted twice'] }
      ]
    };
  }

  P.card.ar.reports = reports('ar', { term: 'assets/screens/ar-report-term-card.webp', acc: 'assets/screens/ar-report-accred-card.webp' });
  P.card.en.reports = reports('en', { term: 'assets/screens/en-report-term-card.webp', acc: 'assets/screens/en-report-accred-card.webp' });
  P.spot.ar.reports = reports('ar', { term: 'assets/screens/ar-report-term-spot.webp', acc: 'assets/screens/ar-report-accred-spot.webp' });
  P.spot.en.reports = reports('en', { term: 'assets/screens/en-report-term-spot.webp', acc: 'assets/screens/en-report-accred-spot.webp' });

  P.ui = {
    ar: {
      'co.eyebrow': 'نبذة',
      'hero.cta2.co': 'تعرّف علينا',
      'hero.cta2.app': 'شوف التطبيق',
      'cta.phoneLabel': 'اتصل بينا',
      'cta.mailLabel': 'الإيميل',
      'form.h': 'ابعتلنا رسالة',
      'form.sub': 'اكتب الاسم ووسيلة تواصل والرسالة، وهنرد عليك في أقرب وقت.',
      'form.name': 'الاسم',
      'form.namePh': 'اسمك',
      'form.contact': 'الإيميل أو الموبايل',
      'form.contactPh': 'name@example.com أو 01000000000',
      'form.message': 'الرسالة',
      'form.messagePh': 'اكتب رسالتك هنا',
      'form.send': 'إرسال الرسالة',
      'form.note': 'الزرار بيفتح برنامج الإيميل عندك والرسالة جاهزة، تدوس إرسال من هناك. ولو مفيش برنامج إيميل، ابعت على sigmatrack.app@gmail.com أو كلمنا على الرقم.',
      'form.noteApi': 'بنبعت رسالتك على طول، وهنرد عليك على وسيلة التواصل اللي كتبتها.',
      'form.sending': 'بيتبعت…',
      'form.ok': 'وصلتنا رسالتك — هنرد عليك في أقرب وقت.',
      'form.fail': 'مقدرناش نبعت الرسالة دلوقتي. ابعت على sigmatrack.app@gmail.com أو كلمنا على +20 100 803 1881.',
      'form.sent': 'الرسالة اتجهزت في برنامج الإيميل عندك — دوس إرسال وهتوصلنا على sigmatrack.app@gmail.com.',
      'form.sentFallback': 'لو برنامج الإيميل مفتحش، ابعت نفس الكلام على sigmatrack.app@gmail.com.',
      'err.name': 'اكتب اسمك (حرفين على الأقل).',
      'err.contact': 'اكتب إيميل صح أو رقم موبايل.',
      'err.message': 'اكتب رسالتك (١٠ حروف على الأقل).',
      'mail.subject': 'رسالة من موقع سيجما تراك — {name}',
      'mail.body': 'الاسم: {name}\nوسيلة التواصل: {contact}\n\nالرسالة:\n{message}\n\n— من صفحة سيجما تراك'
    },
    en: {
      'co.eyebrow': 'About',
      'hero.cta2.co': 'About us',
      'hero.cta2.app': 'See the app',
      'cta.phoneLabel': 'Call us',
      'cta.mailLabel': 'Email',
      'form.h': 'Send us a message',
      'form.sub': 'Leave your name, a way to reach you and your message, and we will get back to you.',
      'form.name': 'Name',
      'form.namePh': 'Your name',
      'form.contact': 'Email or phone',
      'form.contactPh': 'name@example.com or 01000000000',
      'form.message': 'Message',
      'form.messagePh': 'Write your message here',
      'form.send': 'Send the message',
      'form.note': 'The button opens your email app with the message ready, then you press send there. No email app? Write to sigmatrack.app@gmail.com or call the number.',
      'form.noteApi': 'Your message is sent straight away, and we reply on the contact you leave.',
      'form.sending': 'Sending…',
      'form.ok': 'We have your message and will get back to you shortly.',
      'form.fail': 'We could not send it just now. Write to sigmatrack.app@gmail.com or call +20 100 803 1881.',
      'form.sent': 'The message is ready in your email app, press send and it reaches sigmatrack.app@gmail.com.',
      'form.sentFallback': 'If no email app opened, send the same text to sigmatrack.app@gmail.com.',
      'err.name': 'Please write your name (at least two letters).',
      'err.contact': 'Please write a valid email or phone number.',
      'err.message': 'Please write your message (at least 10 characters).',
      'mail.subject': 'Message from the SigmaTrack site — {name}',
      'mail.body': 'Name: {name}\nContact: {contact}\n\nMessage:\n{message}\n\n— from the SigmaTrack page'
    }
  };
})();
