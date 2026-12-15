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
