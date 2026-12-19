/* Arabic and English for the app's own words. Doctor names, lecture names,
   student names and everything that comes from the sheet are left exactly as
   they are: only the app's fixed text is translated. */
(function () {
  var LS_LANG = 'att.lang.v1';
  var LS_THEME = 'att.theme.v1';

  var AR = {
    "Check before you start": "اتأكد قبل ما تبدأ",
    "Camera does not open": "الكاميرا مش بتفتح",
    "The screen stays black, or the app says the camera is blocked.": "الشاشة بتفضل سودة، أو التطبيق بيقول إن الكاميرا ممنوعة.",
    "Allow the camera for this site, close other apps using it, then open Scan again.": "اسمح بالكاميرا للموقع، اقفل أي تطبيق تاني بيستخدمها، وافتح المسح تاني.",
    "The code is not reading": "الكود مش بيتقرا",
    "The camera is on, but the card is not picked up.": "الكاميرا شغالة، بس الكارت مش بيتقرا.",
    "Keep the whole code inside the box, steady, with enough light. If it still fails, type the student ID.": "خلّي الكود كله جوه المربع وثبّت الموبايل في إضاءة كويسة. لو لسه، اكتب رقم الطالب.",
    "No sound or vibration": "مفيش صوت ولا اهتزاز",
    "A student is added and you hear nothing.": "الطالب بيتسجل ومفيش صوت.",
    "Check the name and the count on screen. Tap the screen once, and check the phone’s silent switch.": "راجع الاسم والعدد على الشاشة. المس الشاشة مرة، وراجع وضع الصامت في الموبايل.",
    "Blank screen": "شاشة فاضية",
    "The app opens to an empty screen.": "التطبيق بيفتح على شاشة فاضية.",
    "Open the link in a normal browser tab. If a new-version bar appears, tap it. Do not clear site data: it deletes the lectures on the phone.": "افتح اللينك في تاب عادي في المتصفح. لو ظهر شريط نسخة جديدة اضغطه. ما تمسحش بيانات الموقع: بتمسح المحاضرات اللي على الجهاز.",
    "Check-ins waiting to sync": "تسجيلات مستنية تتنزل",
    "A strip says check-ins are waiting.": "شريط بيقول فيه تسجيلات مستنية.",
    "Tap the strip to retry. They stay on the phone until the sheet answers.": "اضغط الشريط عشان يعيد المحاولة. التسجيلات بتفضل على الموبايل لحد ما الشيت يرد.",
    "Fewer students than the class": "العدد أقل من الفصل",
    "The count is lower than the roster.": "العدد أقل من الكشف.",
    "Check the lecture’s roster. If the sheet is connected, open Settings and tap Sync students now.": "راجع كشف المحاضرة. لو الشيت متصل، افتح الإعدادات واضغط نزّل الطلبة دلوقتي.",
    "Anything else: the printed guide, or ask your admin.": "أي حاجة تانية: الدليل المطبوع، أو اسأل الأدمن.",
    "Settings: Google Sheets is connected, and Sync students now was tapped today.": "الإعدادات: جوجل شيت متصل، وضغطت نزّل الطلبة دلوقتي النهاردة.",
    "Start Lecture: the roster is the right one, and its expected count is the class.": "ابدأ المحاضرة: الكشف هو الصح، والعدد المتوقع هو عدد الفصل.",
    "Camera allowed, phone charged, screen lock long enough.": "الكاميرا مسموح بيها، الموبايل مشحون، وقفل الشاشة طويل كفاية.",
    "The first minute": "أول دقيقة",
    "Name the lecture, choose its roster, start.": "سمّي المحاضرة، اختار كشفها، وابدأ.",
    "Scan the card or type the ID. Check the name and the count after each one.": "امسح الكارت أو اكتب الرقم. راجع الاسم والعدد بعد كل واحد.",
    "Set up on your phone": "جهّز التطبيق على موبايلك",
    "Open the link from your admin in Chrome or Safari, not a private tab.": "افتح لينك الأدمن في Chrome أو Safari، مش في تبويب خاص.",
    "For a connected sheet, open Settings or Connection and use the Web App link and App Key from your admin.": "لو هتربط شيت، افتح الإعدادات أو الاتصال واستخدم لينك تطبيق الويب ومفتاح التطبيق من الأدمن.",
    "Sign in with your Doctor ID. If asked, set or enter your four-digit PIN. If manual sign-in is available, you can work locally under your name.": "سجّل برقم الدكتور. لو التطبيق طلب، اعمل أو اكتب رقم PIN من 4 أرقام. لو الدخول اليدوي متاح، تقدر تشتغل على الجهاز باسمك.",
    "To add the app to Home, use Chrome’s install menu or Safari’s Share menu. The name of the option can vary.": "عشان تضيف التطبيق للشاشة الرئيسية، استخدم قائمة التثبيت في Chrome أو قائمة المشاركة في Safari. اسم الاختيار ممكن يختلف.",
    "Check the list": "راجع القايمة",
    "Open Settings to see whether Google Sheets is connected. For a connected sheet, use Sync students now to refresh the device list.": "افتح الإعدادات عشان تعرف جوجل شيتس متصل ولا لأ. لو متصل، اضغط نزّل الطلبة دلوقتي عشان تحدّث قايمة الجهاز.",
    "Without a connection, attendance stays on this device. Check the roster and its expected count in Start Lecture.": "من غير اتصال، الحضور بيتحفظ على الجهاز ده. راجع كشف الطلبة والعدد المتوقع في ابدأ المحاضرة.",
    "Get ready to scan": "جهّز الكاميرا",
    "Allow camera access when asked. If the camera does not open, check this site’s permissions or type the student ID.": "اسمح بالكاميرا لما المتصفح يطلب. لو ما فتحتش، راجع أذونات الموقع أو اكتب رقم الطالب.",
    "Charge the phone and check its screen lock time. If it locks, reopen Scan.": "اشحن الموبايل وراجع وقت قفل الشاشة. لو قفل، افتح المسح تاني.",
    "Start and check in": "ابدأ وسجّل الحضور",
    "Tap Start Lecture, name it and choose its roster. All students on this device is a separate option.": "اضغط ابدأ المحاضرة، سمّيها واختار كشفها. كل الطلاب على الجهاز اختيار منفصل.",
    "In the LIVE screen, scan the card or enter the student ID. Check the name and the count; the sound can be off.": "في شاشة المحاضرة الشغالة، امسح الكارت أو اكتب رقم الطالب. راجع الاسم والعدد؛ الصوت ممكن ما يشتغلش.",
    "Already checked in means the student is recorded for this lecture. Do not scan again to add another record.": "مسجّل قبل كده يعني الطالب اتحسب في المحاضرة دي. ما تمسحش الكارت تاني عشان تضيف تسجيل جديد.",
    "Cannot check in or end a lecture": "مش قادر تسجّل حضور أو تنهي المحاضرة",
    "Ended lectures are read-only. Open Attendance sheets to view or export the record.": "المحاضرة اللي خلصت للعرض بس. افتح كشوف الحضور عشان تشوف السجل أو تصدّره.",
    "Cancelled by mistake? Open the lecture and tap Restore lecture.": "ألغيتها بالغلط؟ افتح المحاضرة واضغط رجّع المحاضرة.",
    "The count looks wrong": "العدد مش زي المتوقع",
    "Each lecture uses its saved roster. Without a roster, it uses the student list on this device.": "كل محاضرة بتتحسب على كشفها المحفوظ. لو مفيش كشف، بتتحسب على قايمة طلاب الجهاز.",
    "Home counts each person once today. The summary’s attendance rate counts expected places across lectures, so one person can count in two lectures. Cancelled lectures are left out of the rate.": "الرئيسية بتعدّ كل شخص مرة في اليوم. نسبة الملخّص بتحسب أماكن الحضور المتوقعة في المحاضرات، فالشخص ممكن يتحسب في محاضرتين. المحاضرات الملغية برا النسبة.",
    "The strip is hidden if there are no lectures today. If a lecture is missing, tap View all and check the phone date. Lectures from another phone do not appear here.": "الشريط بيختفي لو مفيش محاضرات النهاردة. لو محاضرة مش ظاهرة، اضغط شوف الكل وراجع تاريخ الموبايل. محاضرات جهاز تاني ما بتظهرش هنا.",
    "Camera or QR trouble": "مشكلة في الكاميرا أو الكود",
    "Check the site’s camera permission and close other apps using the camera. If the phone locked, open Scan again.": "راجع إذن الكاميرا للموقع واقفل أي تطبيق تاني بيستخدمها. لو الموبايل قفل، افتح المسح تاني.",
    "Keep the full code inside the frame and steady, with enough light. You can type the student ID instead.": "خلّي الكود كله جوه الإطار وثبّت الموبايل في إضاءة كويسة. ممكن تكتب رقم الطالب بدل المسح.",
    "Unknown ID? Check that the correct student is on the device. If the student is not on this lecture’s roster, check that you picked the right roster.": "رقم مش معروف؟ اتأكد إن الطالب موجود على الجهاز. لو مش في كشف المحاضرة، اتأكد إنك اخترت الكشف الصح.",
    "No sound? Check the name and count. A check-in can succeed without a beep.": "مفيش صوت؟ راجع الاسم والعدد. الحضور ممكن يتسجّل من غير صوت.",
    "Missing students": "فيه طلبة ناقصين",
    "First check the lecture’s roster. If Google Sheets is connected, try Settings, then Sync students now.": "راجع كشف المحاضرة الأول. لو جوجل شيتس متصل، افتح الإعدادات واضغط نزّل الطلبة دلوقتي.",
    "A non-empty list from the sheet replaces the device list. An empty reply does not erase the list already on the phone.": "لو الشيت رجّع قايمة فيها طلبة، بتستبدل قايمة الجهاز. لو رجّعها فاضية، القايمة اللي على الموبايل ما بتتمسحش.",
    "Without a sheet, an admin can import a student list on the device.": "من غير شيت، الأدمن يقدر يستورد قايمة الطلبة على الجهاز.",
    "Check-ins waiting or refused": "فيه حضور مستني أو الشيت رفضه",
    "While connected, the app queues new check-ins if the sheet does not answer. Tap the waiting strip to retry, or use the send button in Settings.": "لو الشيت متصل وما ردّش، التطبيق بيحط التسجيلات الجديدة في الانتظار. اضغط شريط الانتظار عشان تحاول تاني، أو استخدم زر الإرسال في الإعدادات.",
    "If the sheet rejects check-ins, read the error and ask the admin. A refused entry may leave the queue, but remains in the local lecture.": "لو الشيت رفض تسجيلات، اقرا الخطأ وكلّم الأدمن. التسجيل المرفوض ممكن يخرج من الانتظار، لكنه بيفضل في المحاضرة على الجهاز.",
    "Wrong App Key? Ask the admin for the current key and update it in Connection settings. Never share it in a group.": "مفتاح التطبيق غلط؟ اطلب المفتاح الحالي من الأدمن وحدّثه من إعدادات الاتصال. ما تشاركوش في جروب.",
    "Language, theme and the logo": "اللغة والمظهر والشعار",
    "On Home, tap EN or ع to switch the app’s language. Names and lecture titles do not change.": "من الرئيسية اضغط EN أو ع عشان تغيّر لغة التطبيق. الأسماء وعناوين المحاضرات ما بتتغيّرش.",
    "Tap the moon or sun to switch themes. In Settings, you can also choose Follow the phone.": "اضغط القمر أو الشمس عشان تغيّر المظهر. من الإعدادات ممكن تختار يتبع الموبايل.",
    "The SigmaTrack logo at the bottom changes with the theme. The university name at the top stays the same.": "لوجو SigmaTrack تحت بيتغيّر مع المظهر. اسم الجامعة فوق بيفضل زي ما هو.",
    "Blank screen or Home icon": "الشاشة فاضية أو أيقونة التطبيق مش بتفتح",
    "Open the app link in a normal browser. If you see the new-version bar, tap it to reload.": "افتح لينك التطبيق في متصفح عادي. لو ظهر شريط النسخة الجديدة، اضغط عليه عشان تعيد التحميل.",
    "If only the Home icon fails, add it again from the browser’s install or Share menu.": "لو المشكلة في أيقونة الشاشة الرئيسية بس، ضيفها تاني من قائمة التثبيت أو المشاركة.",
    "Do not clear site data as a first step. It deletes local lectures and check-ins. Export what you can first.": "ما تمسحش بيانات الموقع كأول خطوة. ده بيمسح المحاضرات والحضور على الجهاز. صدّر اللي تقدر عليه الأول.",
    "Tap End Lecture when attendance is finished. The lecture stays available to view or export.": "اضغط إنهاء المحاضرة لما تخلص الحضور. المحاضرة بتفضل متاحة للعرض أو التصدير.",
    "Open Attendance sheets, choose the lecture and tap Export sheet (xlsx). Keep this copy even if Google Sheets is connected.": "افتح كشوف الحضور، اختار المحاضرة واضغط صدّر الكشف (xlsx). احتفظ بالنسخة حتى لو جوجل شيتس متصل.",
    "The lecture’s roster count and what you already tried.": "عدد الطلبة في كشف المحاضرة وإيه اللي جرّبته قبل كده.",
    "A screenshot with student details hidden.": "لقطة للشاشة بعد إخفاء بيانات الطلبة.",
    "Switch here or use EN / ع on Home. Names and lecture titles stay the same.": "غيّر اللغة من هنا أو من زر EN / ع في الرئيسية. الأسماء وعناوين المحاضرات بتفضل زي ما هي.",
    "Use the moon or sun on Home, or follow the phone here. The choice stays on this device.": "استخدم القمر أو الشمس في الرئيسية، أو اختار يتبع الموبايل من هنا. الاختيار بيتحفظ على الجهاز.",
    "Attendance stays on this device. To sync new check-ins, use the Web App link and App Key from your admin.": "الحضور بيتحفظ على الجهاز ده. لمزامنة التسجيلات الجديدة، استخدم لينك تطبيق الويب ومفتاح التطبيق من الأدمن.",
    "Disconnecting keeps lectures on this device. To reconnect to a protected sheet, use its App Key.": "فصل الاتصال ما بيمسحش المحاضرات من الجهاز. عشان تربط شيت محمي تاني، استخدم مفتاح التطبيق بتاعه.",
    "With Google Sheets connected, the app attempts to send new check-ins. If the sheet does not answer, they wait to retry. Check any refusal in Settings. Local lectures are not synced between devices.": "لو جوجل شيتس متصل، التطبيق بيحاول يبعث تسجيلات الحضور الجديدة. لو الشيت ما ردّش، بتفضل مستنية المحاولة. راجع أي رفض في الإعدادات. المحاضرات المحلية مش بتتنقل بين الأجهزة.",
    "A lecture uses its saved roster. With no roster, it uses the student list on this device.": "المحاضرة بتتحسب على كشفها المحفوظ. من غير كشف، بتتحسب على قايمة طلاب الجهاز.",
    "Compare recorded attendance by roster on this device. Cancelled and unrecorded lectures are listed separately. There is no date filter.": "قارن الحضور المسجّل حسب كل كشف على الجهاز. المحاضرات الملغية واللي حضورها ما اتسجّلش بتظهر لوحدها. مفيش فلتر تاريخ.",
    "Set a doctor’s groups. Attendance counts use the lecture’s roster, not this setting.": "حدّد مجموعات الدكتور. الحضور بيتحسب حسب كشف المحاضرة، مش حسب الإعداد ده.",
    "Use comma-separated names from the Students tab. An empty field means every group.": "اكتب أسماء المجموعات من تبويب الطلاب وافصل بينها بفاصلة. لو الخانة فاضية، يبقى كل المجموعات.",
    "Only institutions set up for this app appear here. Switching does not move records between institutions.": "هنا بتظهر الجهات اللي اتجهزت للتطبيق بس. التبديل ما بينقلش السجلات بين الجهات.",
    "A subject and a group for one doctor. The students come next.": "مادة ومجموعة لدكتور واحد. الطلاب بيضافوا بعد كده.",
    "The students stay one list on the device. A roster only says who is expected in a lecture, so a lecture counts 30 of 40 and not 30 of every student on the phone.": "الطلاب بيفضلوا قايمة واحدة على الجهاز. الكشف بيقول مين المتوقع في المحاضرة بس، فالمحاضرة بتتحسب 30 من 40 مش 30 من كل الطلاب اللي على الموبايل.",
    "A lecture whose attendance was never recorded is counted on its own and is not treated as an absence. A recorded lecture with nobody present still counts, so a zero is a real zero.": "المحاضرة اللي حضورها ما اتسجلش بتتحسب لوحدها ومش بتتحسب غياب. والمحاضرة المسجّلة اللي محدش حضرها بتتحسب برضه، فالصفر صفر حقيقي.",
    "Rosters": "كشوف الطلبة",
    "Which students each doctor teaches": "كل دكتور بيدرّس أنهي طلبة",
    "Term report": "تقرير الترم",
    "Expected against actual attendance": "المتوقع مقابل الحضور الفعلي",
    "Expected against actual": "المتوقع مقابل اللي اتسجل",
    "ATTENDEES": "الحاضرون",
    "Newest first": "الأحدث الأول",
    "Checked in so far": "سجّلوا لحد دلوقتي",
    "End Lecture": "إنهاء المحاضرة",
    "NOT CHECKED IN YET": "لسه ما سجّلوش",
    "No one checked in yet.": "محدش سجّل لسه.",
    "Check in": "تسجيل",
    "Student ID": "رقم الطالب",
    "Ended": "خلصت",
    "Cancelled": "ملغية",
    "This lecture has already ended": "المحاضرة دي خلصت خلاص",
    "This lecture has ended": "المحاضرة دي خلصت",
    "This lecture is cancelled": "المحاضرة دي ملغية",
    "This lecture predates rosters, so it counts every student on the device.": "المحاضرة دي أقدم من الكشوف، فبتتحسب على كل طلاب الجهاز.",
    "legacy": "قديمة",
    "checked in today on this device": "سجّلوا النهاردة على الجهاز",
    "Class attendance counts against each lecture\u2019s roster.": "حضور كل محاضرة بيتحسب على كشفها.",
    "This lecture is cancelled, so it stays out of the report and nobody can check in.": "المحاضرة دي ملغية، فمش بتتحسب في التقرير ومحدش يقدر يسجل فيها.",
    "Cancel lecture": "إلغاء المحاضرة",
    "Restore lecture": "رجّع المحاضرة",
    "Lecture cancelled": "المحاضرة ملغية",
    "Lecture restored": "المحاضرة رجعت",
    "ROSTER": "كشف الطلبة",
    "All students on this device": "كل الطلاب على الجهاز",
    "New roster": "كشف جديد",
    "Subject": "المادة",
    "Year": "الفرقة",
    "Group": "المجموعة",
    "Save": "حفظ",
    "STUDENTS IN THIS ROSTER": "الطلاب في الكشف",
    "Add students": "ضيف طلاب",
    "Name or student ID": "الاسم أو رقم الطالب",
    "Add": "ضيف",
    "Create a roster": "اعمل كشف جديد",
    "No rosters yet.": "مفيش كشوف لسه.",
    "No rosters yet, so there is nothing to report.": "مفيش كشوف لسه، فمفيش حاجة تتقرير.",
    "No students in this roster yet.": "مفيش طلاب في الكشف ده لسه.",
    "No more students to add.": "مفيش طلاب تانيين يتضافوا.",
    "Subject, year and group": "المادة والفرقة والمجموعة",
    "Not on this lecture’s roster": "الطالب مش في كشف المحاضرة دي",
    "Download .xlsx": "نزّل ملف xlsx",
    "This term": "الترم ده",
    "Roster": "كشف",
    "Roster not found": "الكشف مش موجود",
    "Roster saved": "الكشف اتحفظ",
    "Give the roster a subject": "اكتب اسم المادة للكشف",
    "Rosters are set by the admin doctor": "الكشوف بيعملها الأدمن",
    "No group": "من غير مجموعة",
    "Start a lecture": "ابدأ محاضرة",
    "NAME LECTURE": "اسم المحاضرة",
    "YOUR NAME": "اسمك",
    "Start": "ابدأ",
    "e.g. Nursing Quality Standards": "مثال: Nursing Quality Standards",
    "Your name": "اسمك",
    "Find the message, follow its steps": "دوّر على الرسالة واتبع خطواتها",
    "Camera access is blocked": "الكاميرا مقفولة",
    "the camera does not open": "الكاميرا مش بتفتح",
    "Tap Scan again.": "اضغط امسح تاني.",
    "Browser settings, site permissions, Camera, Allow.": "إعدادات المتصفح، أذونات الموقع، الكاميرا، سماح.",
    "Close the tab and open the app again.": "اقفل التاب وافتح التطبيق تاني.",
    "Close any other app using the camera.": "اقفل أي تطبيق تاني بيستخدم الكاميرا.",
    "Still stuck? Type the student ID by hand. The check-in is recorded the same way.": "لسه واقف؟ اكتب رقم الطالب بإيدك. التسجيل بيتحفظ بنفس الطريقة.",
    "Unknown ID, no tone": "رقم مش معروف، ومفيش نغمة",
    "the QR code is not read": "الكود مش بيتقرا",
    "Hold the phone 15 to 20 cm away and keep the code inside the frame.": "خلّي الموبايل على 15-20 سم وخلي الكود جوه الإطار.",
    "Hold steady and flatten the card.": "ثبّت إيدك وفرد الكارت.",
    "Change the light, and wipe the lens.": "غيّر الإضاءة وامسح العدسة.",
    "Unknown ID on the screen? Type the number by hand.": "رقم مش معروف على الشاشة؟ اكتب الرقم بإيدك.",
    "Try another card. If that one reads, the problem is the card.": "جرّب كارت تاني. لو اتقرا، المشكلة في الكارت.",
    "Blank screen": "شاشة بيضا",
    "the app shows a white page": "التطبيق بيعرض صفحة بيضا",
    "Pull the page down to refresh.": "اسحب الصفحة لتحت عشان تحدّث.",
    "Tap the New version, tap to update bar if it shows.": "اضغط شريط \"نسخة جديدة، اضغط للتحديث\" لو ظهر.",
    "Close the app from the app list and open it again.": "اقفل التطبيق من قايمة التطبيقات وافتحه تاني.",
    "Open the app link in a new tab.": "افتح لينك التطبيق في تاب جديد.",
    "Before clearing anything: send what is waiting and download the sheets.": "قبل ما تمسح أي حاجة: ابعت اللي مستني ونزّل الكشوفات.",
    "Then clear site data and open the app. This deletes the lectures kept on the phone.": "بعدين امسح بيانات الموقع وافتح التطبيق. ده بيمسح المحاضرات اللي على الموبايل.",
    "No lectures yet today": "مفيش محاضرات النهاردة",
    "the lecture is not on Home": "المحاضرة مش في الرئيسية",
    "Tap View all under Today’s lectures. Attendance sheets has every lecture.": "اضغط شوف الكل تحت محاضرات النهاردة. كشوف الحضور فيها كل المحاضرات.",
    "Check the date and time on the phone.": "اتأكد من التاريخ والوقت على الموبايل.",
    "A lecture made on another phone stays on that phone.": "المحاضرة اللي اتعملت على موبايل تاني بتفضل على الموبايل ده.",
    "Cleared site data? The lectures on this phone went with it.": "مسحت بيانات الموقع؟ المحاضرات اللي على الموبايل ده راحت معاها.",
    "0 students expected": "0 طالب متوقع",
    "the student list is empty": "قايمة الطلاب فاضية",
    "Ask the admin for Sync students now, or open the app again.": "اطلب من الأدمن مزامنة الطلاب دلوقتي، أو افتح التطبيق تاني.",
    "The sheet has no students means the Students tab is empty or has no ID column.": "معناها إن تاب الطلاب (Students) في الشيت فاضي أو مفيش فيه عمود رقم.",
    "A message about the key? See the App Key row.": "رسالة عن المفتاح؟ شوف سطر مفتاح التطبيق.",
    "Admin: Merge sheets, Students list, and import the file.": "للأدمن: دمج الكشوف، قايمة الطلاب، واستورد الملف.",
    "The App Key is wrong": "مفتاح التطبيق غلط",
    "syncing stopped": "المزامنة وقفت",
    "Ask the admin for the new key.": "اطلب من الأدمن المفتاح الجديد.",
    "Connection: paste the link and the key, then Connect.": "الاتصال: الزق اللينك والمفتاح، وبعدين اربط.",
    "You must see Connected and the student count.": "لازم تشوف \"متصل\" وعدد الطلاب.",
    "No connection to the sheet? Try another network.": "مش قادر يوصل للشيت؟ جرّب شبكة تانية.",
    "What is waiting is sent on its own when the network returns. Nothing is lost.": "اللي مستني بيتبعت لوحده أول ما الشبكة ترجع. مفيش حاجة بتضيع.",
    "No beep, no vibration": "مفيش صوت ولا اهتزاز",
    "the scan is silent": "المسح ساكت",
    "Take the phone off silent and raise the volume.": "شيل الموبايل من الصامت وعلي الصوت.",
    "Check that no headphones are connected.": "اتأكد إن مفيش سماعات متوصلة.",
    "Tap the screen once before scanning.": "اضغط على الشاشة مرة قبل المسح.",
    "On an iPhone, watch the tone and the counter.": "على الآيفون، راقب النغمة والعداد.",
    "The check-in is recorded even when there is no sound.": "التسجيل بيتحفظ حتى لو مفيش صوت.",
    "The camera stops": "الكاميرا بتقف",
    "the screen locked": "الشاشة اتقفلت",
    "Phone settings, Display, screen lock time: the longest.": "إعدادات الموبايل، الشاشة، وقت قفل الشاشة: أطول مدة.",
    "Charge before a long lecture.": "اشحن قبل المحاضرة الطويلة.",
    "When you come back, tap Scan again.": "أول ما ترجع، اضغط امسح تاني.",
    "What was recorded before the lock is safe.": "اللي اتسجل قبل القفل محفوظ.",
    "The icon opens blank": "الأيقونة بتفتح فاضية",
    "nothing opens from the home screen": "مفيش حاجة بتفتح من الشاشة الرئيسية",
    "Open the app link in a normal browser first.": "افتح لينك التطبيق في متصفح عادي الأول.",
    "iPhone: Safari, Share, Add to Home Screen.": "آيفون: سفاري، مشاركة، إضافة إلى الشاشة الرئيسية.",
    "Android: Chrome, menu, Install app.": "أندرويد: كروم، القائمة، تثبيت التطبيق.",
    "Delete the old icon and add it again.": "امسح الأيقونة القديمة وضيفها تاني.",
    "Do not add it from a private window: installing does not work there.": "ماتضيفهاش من تصفح متخفي: التثبيت مش بيشتغل فيه.",
    "Check-ins waiting to sync": "تسجيلات مستنية المزامنة",
    "N check-ins waiting to sync": "عدد التسجيلات اللي مستنية المزامنة",
    "The sheet is not answering. Check-ins stay on this phone and go up when it does.": "الشيت مش بيرد. التسجيلات محفوظة على الموبايل وهتتنزل لما يرد.",
    "Keep scanning. The app stores on the phone and uploads when the network is back.": "كمّل مسح. التطبيق بيحفظ على الموبايل وبيحمل أول ما الشبكة ترجع.",
    "Home shows the count.": "الرئيسية بتعرض العدد.",
    "When the network returns it sends on its own, or tap the strip.": "أول ما الشبكة ترجع بيتبعت لوحده، أو اضغط على الشريط.",
    "Weak network? Move closer to the router, or use mobile data.": "الشبكة ضعيفة؟ قرّب من الراوتر، أو استخدم بيانات الموبايل.",
    "Let it send before you close the app.": "سيبه يبعت قبل ما تقفل التطبيق.",
    "Fewer students than the class": "طلاب أقل من الفصل",
    "the sheet is missing students": "الشيت ناقصه طلاب",
    "Look at students expected on Home.": "بص على الطلاب المتوقع في الرئيسية.",
    "Settings, then Sync students now (admin).": "الإعدادات، بعدين مزامنة الطلاب دلوقتي (للأدمن).",
    "Still short? Check the Students tab in the sheet: every student needs an ID.": "لسه ناقص؟ اتأكد من تاب الطلاب (Students) في الشيت: كل طالب لازم يكون له رقم.",
    "A student deleted in the sheet stays on the phone until the next sync.": "الطالب اللي اتمسح من الشيت بيفضل على الموبايل لحد المزامنة الجاية.",
    "Searching? Clear the search box.": "بتدوّر؟ امسح خانة البحث.",
    "If the fix does not work": "لو الحل ما نفعش",
    "The lecture name, the date and the time.": "اسم المحاضرة والتاريخ والوقت.",
    "When the problem happened, to the minute.": "امتى المشكلة حصلت، بالدقيقة.",
    "The message on the screen, exactly as it shows.": "الرسالة اللي على الشاشة، زي ما هي بالظبط.",
    "A photo of the screen.": "صورة للشاشة.",
    "The phone and the browser: Safari or Chrome.": "الموبايل والمتصفح: سفاري ولا كروم.",
    "Is the sheet connected, and how many check-ins are waiting?": "الشيت متصل ولا لأ، وكام تسجيل مستني؟",
    "The student count on Home, and what you tried already.": "عدد الطلاب في الرئيسية، وإيه اللي جربته.",
    "Send this to the admin in a private message. Do not post student names, IDs or photos of the sheet in a group.": "ابعت ده للأدمن في رسالة خاصة. ماتنشرش أسماء طلاب أو أرقام أو صور للشيت في جروب.",
    "Five minutes before the students come in": "خمس دقايق قبل ما الطلاب يدخلوا",
    "Set up on your phone": "جهّز الموبايل",
    "Open the link the admin sends you.": "افتح اللينك اللي الأدمن بيبعتهولك.",
    "On the Connection screen, paste the App Key the admin sends you, then tap Connect.": "في شاشة الاتصال، الزق مفتاح التطبيق اللي الأدمن بيبعتهولك، وبعدين اضغط اربط.",
    "Add it to your home screen. Android: Chrome, the menu, then Add to Home screen. iPhone: Safari, Share, then Add to Home Screen.": "ضيفه على شاشة الموبايل. أندرويد: كروم، القائمة، بعدين إضافة إلى الشاشة الرئيسية. آيفون: سفاري، مشاركة، بعدين إضافة إلى الشاشة الرئيسية.",
    "Never open it in Incognito or a private window: the app keeps the lectures on the phone, and a private window deletes them when you close it.": "ماتفتحهوش في وضع التصفح المتخفي: التطبيق بيحفظ المحاضرات على الموبايل، والتصفح المتخفي بيمسحها أول ما تقفله.",
    "The browser and the link": "المتصفح واللينك",
    "Open the app from the icon on your home screen, or from its link in a normal browser.": "افتح التطبيق من الأيقونة على الشاشة، أو من اللينك في متصفح عادي.",
    "The address starts with https and shows a small padlock.": "العنوان بيبدأ بـhttps وجنبه قفل صغير.",
    "Do not open it from a link inside WhatsApp or Facebook. Open the browser and paste the link there.": "ماتفتحهوش من لينك جوه واتساب أو فيسبوك. افتح المتصفح والزق اللينك فيه.",
    "If the last lecture ended badly, close the old tab and open the app again.": "لو المحاضرة اللي فاتت قفلت بشكل غريب، اقفل التاب القديم وافتح التطبيق تاني.",
    "Camera permission": "إذن الكاميرا",
    "The first time, the browser asks. Tap Allow.": "أول مرة المتصفح بيسأل. اضغط سماح.",
    "Refused it before? Browser settings, site permissions, Camera, Allow.": "رفضته قبل كده؟ إعدادات المتصفح، أذونات الموقع، الكاميرا، سماح.",
    "Close any other app that is using the camera.": "اقفل أي تطبيق تاني بيستخدم الكاميرا.",
    "The phone is not on silent, and the volume is up.": "الموبايل مش على صامت، والصوت عالي.",
    "The sheet and the student list": "الشيت وقايمة الطلاب",
    "Attendance sheets, then Connection: the status says Connected.": "كشوف الحضور، بعدين الاتصال: الحالة بتقول متصل.",
    "New or removed students? Open the app again, or ask the admin for Sync students now.": "طلاب جداد أو اتشالوا؟ افتح التطبيق تاني، أو اطلب من الأدمن مزامنة الطلاب دلوقتي.",
    "Check that students expected on Home is the right number.": "اتأكد إن عدد الطلاب المتوقع في الرئيسية هو الرقم الصح.",
    "Not connected? The app still works on the phone, and sends what is waiting later.": "مش متصل؟ التطبيق بيكمل على الموبايل، وبيبعت اللي مستني بعدين.",
    "The phone before you start": "الموبايل قبل ما تبدأ",
    "Battery above half, or on the charger: scanning drains it.": "البطارية فوق النص، أو على الشاحن: المسح بيسحبها.",
    "Screen lock time set to the longest. The app does not keep the screen awake.": "وقت قفل الشاشة على أطول مدة. التطبيق مش بيسيب الشاشة صاحية.",
    "Free space on the phone, because the lectures are stored on the device.": "مساحة فاضية على الموبايل، لأن المحاضرات بتتحفظ على الجهاز.",
    "Network on, wi-fi or mobile data.": "الشبكة شغالة، واي فاي أو بيانات.",
    "Scan one test card before the students come in.": "امسح كارت واحد للتجربة قبل ما الطلاب يدخلوا.",
    "The first minute of the lecture": "أول دقيقة في المحاضرة",
    "Tap Start Lecture and type the lecture name and your name.": "اضغط ابدأ المحاضرة واكتب اسم المحاضرة واسمك.",
    "Check the lecture is open and shows LIVE.": "اتأكد إن المحاضرة مفتوحة ومكتوب عليها شغالة.",
    "Scan the first card: you must hear the tone and see the name and the counter go up.": "امسح أول كارت: لازم تسمع النغمة وتشوف الاسم والعداد بيزيد.",
    "\"already checked in\" means that student is already in this lecture.": "\"مسجل قبل كده\" معناها إن الطالب ده متسجل في المحاضرة دي خلاص.",
    "After the lecture": "بعد المحاضرة",
    "Tap End Lecture at the bottom of the lecture screen.": "اضغط إنهاء المحاضرة تحت في شاشة المحاضرة.",
    "Open Attendance sheets, then tap that lecture.": "افتح كشوف الحضور، وبعدين اضغط على المحاضرة دي.",
    "Tap Export sheet (xlsx).": "اضغط تصدير الكشف (xlsx).",
    "Keep the file, and send it to yourself or to the admin.": "احتفظ بالملف، وابعته لنفسك أو للأدمن.",
    "Do this after every lecture, before you close the app.": "اعمل ده بعد كل محاضرة، قبل ما تقفل التطبيق.",
    "The Google Sheet is the record. The exported file is your own copy of it, so keep it even when the sheet is connected.": "جوجل شيت هو السجل. الملف اللي بتصدّره نسخة ليك، فاحتفظ بيه حتى لو الشيت متصل.",
    "No messages yet. An Admin or a Supervisor can send you one.": "لسه مفيش رسايل. الأدمن أو المشرف يقدر يبعتلك واحدة.",
    "1 unread": "1 غير مقروءة",
    "Each check-in writes one row to the sheet: lecture, date, doctor and Doctor ID, student ID, name, status and the time. Without a connection the app keeps working on the device and sends what is waiting when the link answers again. The sheet keeps one row per student per lecture, so a retry never doubles a record.": "كل تسجيل حضور بيتكتب سطر واحد في الشيت: المحاضرة والتاريخ والدكتور ورقم الدكتور ورقم الطالب والاسم والحالة والوقت. من غير نت التطبيق بيكمل على الجهاز، وبيبعت اللي مستني أول ما اللينك يرجع يرد. الشيت فيه سطر واحد لكل طالب في كل محاضرة، فإعادة المحاولة ما بتكررش السطر.",
    "SigmaTrack · switch or add": "SigmaTrack · تبديل أو إضافة",
    "Collect attendance from doctors": "تجميع الحضور من الدكاترة",
    "/ sheets": "/ شيتات",
    "Nothing imported yet. Add the doctor sheets below and they appear here.": "لسه ما فيش حاجة مستوردة. ضيف شيتات الدكاترة تحت وهتظهر هنا.",
    "Students list": "قايمة الطلاب",
    "Doctor sheets": "شيتات الدكاترة",
    "Import the .xlsx or .csv files they send you": "استورد ملفات .xlsx أو .csv اللي يبعتهالك",
    "New message": "رسالة جديدة",
    "Inbox": "الوارد",
    "Sent": "المبعت",
    "Opened by the doctor": "الدكتور فتحها",
    "Not opened yet": "لسه ما فتحهاش",
    "You have not sent any messages yet.": "لسه ما بعتت أي رسايل.",
    "Reading what you sent…": "بيقرا اللي بعتته…",
    "One doctor, or every doctor": "دكتور واحد، أو كل الدكاترة",
    "Could not read the sent messages": "مش قادر يقرا الرسايل المبعتة",
    "Could not reach the sheet": "مش قادر يوصل للشيت",
    /* Home */
    'Attendance': 'الحضور',
    'Start Lecture': 'ابدأ المحاضرة',
    'TODAY’S LECTURES': 'محاضرات النهاردة',
    'View all': 'شوف الكل',
    'Before the lecture': 'قبل المحاضرة',
    'Common issues': 'مشاكل شائعة',
    'Settings': 'الإعدادات',
    'English': 'الإنجليزية',
    'Try again': 'جرّب تاني',
    'Reading the key…': 'بيقرا المفتاح…',
    'Follows the phone by default. A choice here stays on this device.':
      'بيتبع الموبايل افتراضيًا. الاختيار من هنا بيفضل على الجهاز ده.',
    'Arabic or English for the app itself. Names, lectures and everything from the sheet stay as they are.':
      'عربي أو إنجليزي للتطبيق نفسه. الأسماء والمحاضرات وكل اللي جاي من الشيت بيفضل زي ما هو.',
    'Which groups each doctor teaches. Home then counts the ratio on that doctor’s own groups.':
      'كل دكتور بيدرّس أنهي فرق. بعد كده الهوم بيحسب النسبة على فرق الدكتور نفسه.',
    'Only an Admin can read the key': 'الأدمن بس اللي يقرا المفتاح',
    'No lectures yet today.': 'مفيش محاضرات النهاردة.',
    'Tap Start Lecture to open one.': 'اضغط ابدأ المحاضرة عشان تفتح واحدة.',
    'Ended': 'خلصت',
    'LIVE': 'شغالة',
    'Check in': 'تسجيل',
    /* Auth */
    'Doctor sign-in': 'دخول الدكتور',
    'Type the Doctor ID from the Doctors tab of your sheet, or scan the code on your card.':
      'اكتب رقم الدكتور اللي في تاب الدكاترة (Doctors) في الشيت، أو امسح الكود اللي على الكارت.',
    'DOCTOR ID': 'رقم الدكتور',
    'Your Doctor ID': 'رقم الدكتور',
    'Sign in': 'دخول',
    'Checking…': 'بيتحقق…',
    'Choose your PIN': 'اختار الـPIN بتاعك',
    'Enter your PIN': 'اكتب الـPIN',
    'NEW PIN': 'الـPIN الجديد',
    'TYPE IT AGAIN': 'اكتبه تاني',
    'Save PIN and sign in': 'احفظ الـPIN وادخل',
    'Use another Doctor ID': 'استخدم رقم دكتور تاني',
    '4 digits': '٤ أرقام',
    'Your 4-digit PIN': 'الـPIN بتاعك (٤ أرقام)',
    'PIN': 'الـPIN',
    'Connection': 'الاتصال',
    'Connect Google Sheets': 'اربط جوجل شيتس',
    'Google Sheets is not connected on this device, so a Doctor ID cannot be checked here.':
      'جوجل شيتس مش متصل على الجهاز ده، فمش ممكن التحقق من رقم الدكتور هنا.',
    'Enter your Doctor ID': 'اكتب رقم الدكتور',
    'A Doctor ID is required. Connect Google Sheets first.': 'رقم الدكتور مطلوب. اربط جوجل شيتس الأول.',
    'A Doctor ID is required. The sheet could not be reached; try again when you are online.':
      'رقم الدكتور مطلوب. الشيت مش متاح دلوقتي؛ جرّب تاني لما النت يرجع.',
    'A Doctor ID is required, and the Doctors tab of the sheet is empty. Ask the admin to add your Doctor ID.':
      'رقم الدكتور مطلوب، وتاب الدكاترة (Doctors) في الشيت فاضي. اطلب من الأدمن يضيف رقمك.',
    'A Doctor ID is required, but this Web App has no Doctors tab yet. Deploy the new Code.gs.':
      'رقم الدكتور مطلوب، بس الـWeb App ده لسه مفيش فيه تاب الدكاترة (Doctors). لازم ترفع Code.gs الجديد.',
    'Doctor ID not found': 'رقم الدكتور مش موجود',
    'Wrong PIN. Try again.': 'الـPIN غلط. جرّب تاني.',
    'The PIN is 4 digits': 'الـPIN ٤ أرقام',
    'The two PINs are not the same': 'الـPINين مش زي بعض',
    'Could not sign in': 'مش قادر أدخّلك',
    'Could not save the PIN': 'مش قادر أحفظ الـPIN',
    'Could not reach the sheet': 'مش قادر أوصل للشيت',
    'Your name': 'اسمك',
    'YOUR NAME': 'اسمك',
    'Continue': 'كمّل',
    'Back to Doctor ID': 'رجوع لرقم الدكتور',
    'Enter your name': 'اكتب اسمك',
    'Type the 4-digit PIN you chose for ': 'اكتب الـPIN اللي اخترته لـ',
    'First time on this phone. Pick 4 digits you will remember: the PIN is yours, and it is asked for at every sign-in.':
      'أول مرة على الموبايل ده. اختار ٤ أرقام تفتكرها: الـPIN بتاعك، وبيتطلب في كل دخول.',
    'Sign in with your Doctor ID on the Doctor sign-in screen, then tap Sign in.':
      'ادخل برقم الدكتور في شاشة دخول الدكتور، وبعدين اضغط دخول.',
    /* Settings */
    'Doctor and Google Sheets': 'الدكتور وجوجل شيتس',
    'Switch doctor': 'تغيير الدكتور',
    'Switch doctor?': 'تغيير الدكتور؟',
    'Yes, switch doctor': 'أيوه، غيّر الدكتور',
    'Cancel': 'إلغاء',
    'Require Doctor ID': 'رقم الدكتور إجباري',
    'A Doctor ID is the only way in, and every check-in carries it.':
      'رقم الدكتور هو الطريقة الوحيدة للدخول، وكل تسجيل حضور بيتبعت بيه.',
    'Stored in the sheet, in the Settings tab, so every phone follows it.':
      'محفوظ في الشيت، في تاب الإعدادات، فكل الموبايلات بتتبعه.',
    'Team': 'الفريق',
    'Connected': 'متصل',
    'Not connected': 'مش متصل',
    'Connection settings': 'إعدادات الاتصال',
    'Sync students now': 'نزّل الطلبة دلوقتي',
    'Disconnect': 'افصل',
    'Yes, disconnect': 'أيوه، افصل',
    'App key': 'مفتاح التطبيق',
    'Only an Admin can read the key': 'الأدمن بس اللي يقرا المفتاح',
    'Students': 'الطلبة',
    'Manage students': 'إدارة الطلبة',
    'Delete all students': 'امسح كل الطلبة',
    'Groups': 'الفرق',
    'Set the groups': 'ظبط الفرق',
    'Merge sheets': 'دمج الكشوف',
    'Import the files other doctors send you': 'استورد الملفات اللي الدكاترة التانيين يبعتوها',
    'Institutions': 'الجهات',
    'Keep a copy': 'خد نسخة',
    'Download everything': 'نزّل كل حاجة',
    'Language': 'اللغة',
    'Dark mode': 'الوضع الليلي',
    'Follow the phone': 'يتبع الموبايل',
    'Light': 'نهاري',
    'Dark': 'ليلي',
    'Switch doctor? The Doctor ID and the name are removed from this device and the sign-in screen opens. Your lectures and students stay on this device.':
      'تغيير الدكتور؟ رقم الدكتور والاسم بيتشالوا من الجهاز وتفتح شاشة الدخول. محاضراتك وطلبتك بيفضلوا على الجهاز.',
    'Disconnecting stops this phone from sending attendance to the sheet. If the sheet requires a key, reconnect with the App Key from your admin. Your lectures and students stay on the phone.':
      'الفصل بيوقف الجهاز عن إرسال الحضور للشيت. عشان تتصل تاني هتحتاج مفتاح التطبيق من الأدمن. محاضراتك وطلبتك بيفضلوا على الموبايل.',
    /* Messages */
    'Messages': 'الرسايل',
    'Inbox': 'الواردة',
    'Sent': 'المرسلة',
    'New message': 'رسالة جديدة',
    'All read': 'كله متقرأ',
    'What you sent': 'اللي بعتّه',
    'Opened by the doctor': 'اتفتحت عند الدكتور',
    'Not opened yet': 'لسه ماتفتحتش',
    'No messages yet. An Admin or a Supervisor can send you one.':
      'مفيش رسايل لسه. الأدمن أو السوبرفايزر ممكن يبعتلك واحدة.',
    'You have not sent any messages yet.': 'مبعتت أي رسالة لسه.',
    'To': 'إلى',
    'Message': 'الرسالة',
    'Write the message': 'اكتب الرسالة',
    'Send': 'ابعت',
    'Sending…': 'بيتبعت…',
    'Write the message first': 'اكتب الرسالة الأول',
    'Message sent': 'الرسالة اتبعتت',
    'Could not send the message': 'مش قادر أبعت الرسالة',
    'One doctor, or every doctor': 'دكتور واحد، أو كل الدكاترة',
    'All doctors': 'كل الدكاترة',
    'Only an Admin or a Supervisor can send a message': 'الأدمن أو السوبرفايزر بس اللي يبعت رسالة',
    /* Sheets */
    'Attendance sheets': 'كشوف الحضور',
    'All lectures': 'كل المحاضرات',
    'No lectures recorded yet.': 'مفيش محاضرات مسجلة لسه.',
    'Not connected to Google Sheets': 'مش متصل بجوجل شيتس',
    'Attendance stays on this device and nothing reaches the sheet yet.':
      'الحضور بيفضل على الجهاز ومفيش حاجة بتوصل للشيت لسه.',
    'Connect': 'اربط',
    'Delete lecture': 'امسح المحاضرة',
    'Degree': 'الدرجة',
    'Freeze': 'تجميد',
    'Restore': 'رجوع',
    'Frozen': 'مجمّد',
    'Live now': 'شغال دلوقتي',
    'Professor': 'أستاذ',
    'Assistant Professor': 'أستاذ مساعد',
    'Lecturer': 'مدرس',
    'Assistant Lecturer': 'مدرس مساعد',
    'Teaching Assistant': 'معيد'
  };

  /* The dynamic lines: counts, dates and states the app builds from data. */
  /* Counts that only appear sometimes: cancelled lectures and lectures that
     ended with nobody present. They ride after "not recorded" in one line. */
  Object.assign(AR, {
  "Back": "رجوع",
  "Remove": "إزالة",
  "Delete lecture": "حذف المحاضرة",
  "Remove check-in": "إزالة تسجيل الحضور",
  "Switch to light": "بدّل للوضع الفاتح",
  "Switch to dark": "بدّل للوضع الليلي",
  "Now": "دلوقتي",
  "Nothing is running now": "مفيش محاضرات شغالة دلوقتي",
  "Started over 2 hours ago, never ended": "محاضرات بقالها أكتر من ساعتين ولسه مفتوحة",
  "RUNNING NOW": "المحاضرات الشغالة دلوقتي",
  "LAST CHECK-IN PER DOCTOR TODAY": "آخر تسجيل حضور لكل دكتور النهاردة",
  "No lecture is running right now.": "مفيش محاضرة شغالة دلوقتي.",
  "No check-ins today yet.": "لسه مفيش تسجيلات حضور النهاردة.",
  "Only this device is counted. Connect Google Sheets to include the other doctors.": "الأرقام من الجهاز ده بس. وصّل جوجل شيت عشان تظهر بيانات باقي الدكاترة.",
  "Includes the check-ins other doctors sent to the sheet.": "بيشمل تسجيلات الحضور اللي باقي الدكاترة بعتوها للشيت.",
  "Reading the sheet…": "جاري قراءة الشيت…",
  "The sheet could not be read:": "مقدرناش نقرا الشيت:",
  "Live lectures are not switched on for your ID. Ask an admin.": "عرض المحاضرات الشغالة مش مفعّل لحسابك. اطلبه من الأدمن.",
  "Started": "بدأت الساعة",
  "in": "مسجّل",
  "started": "بدأ",
  "Lecture": "محاضرة",
  "A doctor": "دكتور",
  "a lecture": "محاضرة",
  "Doctor": "دكتور",
  "Admin": "أدمن",
  "Supervisor": "مشرف",
  "DeptHead": "رئيس قسم",
  "Student": "طالب",
  "Professor": "أستاذ",
  "Lecturer": "مدرّس",
  "Teaching Assistant": "معيد",
  "Assistant": "مساعد",
  "Active": "نشط",
  "Frozen": "مجمّد",
  "Present on this sheet": "الحاضرون في الكشف ده",
  "Export sheet (xlsx)": "صدّر الكشف (xlsx)",
  "Delete this lecture": "احذف المحاضرة دي",
  "Scan ID card": "امسح كارت الطالب",
  "Scan student ID": "امسح كارت الطالب",
  "Scan my ID": "امسح كارتي",
  "Close the camera": "اقفل الكاميرا",
  "Close": "اقفل",
  "Type the ID instead": "اكتب الرقم بدل المسح",
  "Type ID": "اكتب الرقم",
  "Torch": "الكشاف",
  "Type the student ID instead.": "اكتب رقم الطالب بدل المسح.",
  "Type the Doctor ID instead": "اكتب رقم الدكتور بدل المسح",
  "Point the camera at the QR code on the card": "وجّه الكاميرا للكود اللي على الكارت",
  "Point the camera at the QR code on your card": "وجّه الكاميرا للكود اللي على كارتك",
  "Check-in failed": "تسجيل الحضور فشل",
  "Unknown ID": "الرقم مش موجود",
  "Import the students list first.": "استورد قايمة الطلاب الأول.",
  "Check-in removed": "تسجيل الحضور اتمسح",
  "Lecture deleted": "المحاضرة اتمسحت",
  "Checked in": "الحضور اتسجّل",
  "Not checked in": "الحضور ما اتسجّلش",
  "Scanned": "الكود اتقرا",
  "Unknown ID. That code does not match a student on the list.": "الكود مش مطابق لأي طالب في القايمة.",
  "This browser cannot open the camera.": "المتصفح ده مايقدرش يفتح الكاميرا.",
  "The camera needs an https address.": "الكاميرا محتاجة رابط آمن (https).",
  "The camera did not start.": "الكاميرا ما فتحتش.",
  "Camera access is blocked. Allow the camera for this site in your browser settings, then try again.": "المتصفح مانع الكاميرا. اسمح بيها للموقع من إعدادات المتصفح وجرّب تاني.",
  "No camera was found on this device.": "مفيش كاميرا متاحة على الجهاز ده.",
  "The camera is busy in another app. Close that app and tap scan again.": "الكاميرا شغالة في تطبيق تاني. اقفل التطبيق واضغط امسح تاني.",
  "No doctor": "مفيش دكتور",
  "Sheets connected": "الشيت متصل",
  "Sheets off": "الشيت مش متصل",
  "OFFLINE": "من غير اتصال",
  "Google Sheets is not connected": "جوجل شيت مش متصل",
  "Google Sheets · not connected": "جوجل شيت · مش متصل",
  "Google Sheets · connected": "جوجل شيت · متصل",
  "Connected · not syncing": "متصل · المزامنة واقفة",
  "Some check-ins are still waiting": "فيه تسجيلات لسه مستنية المزامنة",
  "Trying to sync…": "جاري محاولة المزامنة…",
  "The sheet took too long to answer": "الشيت اتأخر في الرد",
  "No connection to the sheet": "مفيش اتصال بالشيت",
  "The sheet did not answer properly": "رد الشيت مش صالح",
  "The link did not answer with sheet data. Check it is the Web App link and that access is set to anyone.": "اللينك ما رجّعش بيانات الشيت. اتأكد إنه لينك تطبيق الويب وإن صلاحية الوصول مظبوطة.",
  "The sheet refused the request": "الشيت رفض الطلب",
  "No link saved": "مفيش لينك محفوظ",
  "Your account is frozen": "حسابك مجمّد",
  "You can still record attendance on this phone, but nothing reaches the sheet. Send this to the admin and ask them to restore it.": "تقدر تسجّل الحضور على الموبايل ده، لكن مش هيوصل للشيت. بلغ الأدمن عشان يرجّع حسابك.",
  "No doctor signed in": "مفيش دكتور مسجّل دخول",
  "Sign in with your Doctor ID": "سجّل الدخول برقم الدكتور",
  "Sign in first": "سجّل الدخول الأول",
  "Enter my name manually": "اكتب اسمي بإيدي",
  "e.g. Dr. Mona Hassan": "مثال: د. منى حسن",
  "e.g. Third year": "مثال: السنة التالتة",
  "e.g. Group A": "مثال: مجموعة أ",
  "Type the 4-digit PIN you chose for your Doctor ID": "اكتب الرقم السري اللي اخترته لرقم الدكتور، من 4 أرقام",
  "No Doctor ID was used, so this device is marked as not verified.": "ما استخدمتش رقم دكتور، فالدخول من الجهاز ده مش متحقق منه.",
  "No Doctor ID on this device · not verified": "مفيش رقم دكتور على الجهاز ده · الهوية مش متحقق منها",
  "The Doctor ID and the name are removed from this device and the sign-in screen opens.": "رقم الدكتور والاسم هيتمسحوا من الجهاز ده وهتفتح شاشة الدخول.",
  "Your lectures and students stay on this device.": "محاضراتك والطلاب هيفضلوا على الجهاز ده.",
  "That code does not hold a Doctor ID. Type it instead.": "الكود ده مفيهوش رقم دكتور. اكتب الرقم بإيدك.",
  "Connect Google Sheets to change it: the switch lives in the sheet, not on this device.": "وصّل جوجل شيت عشان تغيّر الإعداد ده. بيتحفظ في الشيت، مش على الجهاز.",
  "Connect Google Sheets to see the doctors and their roles.": "وصّل جوجل شيت عشان تشوف الدكاترة وأدوارهم.",
  "This build has no sheet link yet. Ask your admin.": "النسخة دي لسه مفيهاش لينك شيت. اطلب من الأدمن.",
  "That link is for another faculty. Ask your admin for this faculty’s link.": "اللينك ده لكلية تانية. اطلب من الأدمن لينك الكلية دي.",
  "The Web App on the sheet is older than this switch. Deploy the new Code.gs to change it here.": "نسخة تطبيق الويب على الشيت أقدم من الإعداد ده. حدّث Code.gs عشان تقدر تغيّره من هنا.",
  "The Web App on the sheet is older than roles. Deploy the new Code.gs, then the team and its roles show up here.": "نسخة تطبيق الويب لسه ما بتدعمش الأدوار. حدّث Code.gs عشان يظهر الفريق وأدواره.",
  "Manual name entry is allowed, and a check-in can go out without a Doctor ID.": "مسموح تكتب الاسم بإيدك، وتسجيل الحضور ممكن يتبعت من غير رقم دكتور.",
  "The app is working on this device only. Paste the Web App link to send attendance to the sheet.": "التطبيق شغال على الجهاز ده بس. الصق لينك تطبيق الويب عشان تبعت الحضور للشيت.",
  "Each check-in writes one row to the sheet:": "كل تسجيل حضور بيتكتب في سطر في الشيت:",
  "lecture, date, doctor and Doctor ID, student ID, name, status": "المحاضرة والتاريخ والدكتور ورقمه ورقم الطالب والاسم والحالة",
  "and the time. Without a connection the app keeps working on the device and sends what is waiting when the link answers again. The sheet keeps one row per student per lecture, so a retry never doubles a record.": "والوقت. من غير اتصال التطبيق بيكمل على الجهاز وبيبعت اللي مستني لما اللينك يرد. الشيت بيحفظ سطر لكل طالب في كل محاضرة، عشان إعادة المحاولة ما تكررش التسجيل.",
  "Disconnecting stops this phone from sending attendance to the sheet. If the sheet requires a key, reconnect with the App Key from your admin. Your lectures and students stay on the phone.": "قطع الاتصال هيوقف إرسال الحضور للشيت. عشان تتصل تاني هتحتاج مفتاح التطبيق من الأدمن. محاضراتك والطلاب هيفضلوا على الجهاز.",
  "Which groups each doctor teaches": "كل دكتور بيدرّس أنهي مجموعات",
  "Write the groups separated by a comma, the same names as the Group column in the Students tab. An empty box means every group, and the ratio on Home counts the whole list again.": "اكتب المجموعات مفصولة بفاصلة، بنفس الاسم في عمود Group في تاب الطلاب (Students). لو الخانة فاضية، النسبة في الرئيسية هتتحسب على كل المجموعات.",
  "No doctors yet.": "لسه مفيش دكاترة.",
  "No doctors yet": "لسه مفيش دكاترة",
  "The Doctors tab has no rows.": "تاب الدكاترة (Doctors) فاضي.",
  "Reading the Doctors tab…": "جاري قراءة تاب الدكاترة (Doctors)…",
  "Reading the team…": "جاري تحميل الفريق…",
  "Every group": "كل المجموعات",
  "Live now": "المحاضرات الشغالة",
  "Yes": "أيوه",
  "Tap a role to change it. It is written to the Role column of the Doctors tab. Your own role is changed there too, not here.": "اضغط على الدور عشان تغيّره. بيتسجل في عمود Role في تاب الدكاترة (Doctors). دورك أنت بيتغيّر هناك، مش من هنا.",
  "Messages come from the sheet, so they need the connection.": "الرسايل بتيجي من الشيت، فلازم يكون متصل.",
  "WEB APP URL": "لينك تطبيق الويب",
  "APP KEY": "مفتاح التطبيق",
  "32 characters from your admin": "32 حرف ورقم من الأدمن",
  "The App Key is the password of this sheet. Without it the sheet refuses every request, so a Doctor ID alone is not enough. Ask the admin for it once per phone. Changing the key later locks out every phone until the new key is typed in.": "مفتاح التطبيق هو كلمة سر الشيت. من غيره الشيت بيرفض الطلبات، ورقم الدكتور لوحده مش كفاية. اطلب المفتاح من الأدمن مرة لكل موبايل. لو اتغيّر، لازم يتكتب المفتاح الجديد على كل موبايل.",
  "Name and logo per university": "اسم ولوجو لكل جامعة",
  "Showing now": "الجامعة المعروضة",
  "Tap to switch": "اضغط للتبديل",
  "Each institution keeps its own lectures, students and imported sheets on this device. Switching shows that institution’s records only.": "كل مؤسسة ليها محاضراتها وطلابها والكشوف المستوردة على الجهاز. لما تبدّل، هتشوف سجلات المؤسسة المختارة بس.",
  "Another university, college or school is added for you by whoever set the app up: it appears here, ready to switch to.": "اللي جهّز لك التطبيق يقدر يضيف جامعة أو كلية أو مدرسة تانية، وهتظهر هنا عشان تختارها.",
  "Search name or ID": "ابحث بالاسم أو الرقم",
  "No student matches that.": "مفيش طالب مطابق للبحث.",
  "Showing the first 80. Type a name or ID to narrow it.": "أول 80 طالب. اكتب اسم أو رقم عشان تضيّق البحث.",
  "This list comes from the Students tab of the sheet. To remove a student, delete their row there and sync again: one list, one place to change it, and no phone can hide a student the others still see.": "القايمة من تاب الطلاب (Students) في الشيت. عشان تحذف طالب، امسح سطره هناك واعمل مزامنة تاني. كل الأجهزة بتقرأ من نفس القايمة.",
  "This cannot be undone": "مينفعش ترجع الحذف",
  "There are no students to delete": "مفيش طلاب للحذف",
  "Lectures, settings, your doctor identity and the App Key stay as they are.": "المحاضرات والإعدادات وهوية الدكتور ومفتاح التطبيق هيفضلوا زي ما هم.",
  "The Students tab in the sheet keeps its rows; delete them there too if you want them gone from the sheet.": "صفوف الطلاب هتفضل في تاب الطلاب (Students). لو عايز تحذفها من الشيت، امسحها هناك كمان.",
  "These IDs are remembered as deleted, so the next sync will not bring them back.": "الأرقام دي هتتسجل كمحذوفة، فالمزامنة الجاية مش هترجّعها.",
  "Unknown doctor": "دكتور غير معروف",
  "Export merged (xlsx)": "صدّر الكشف المجمّع (xlsx)",
  "Sheet exported": "الكشف اتصدّر",
  "Merged file exported": "الملف المجمّع اتصدّر",
  "New version · tap to update": "نسخة جديدة · اضغط للتحديث",
  "Loading…": "جاري التحميل…",
  "Could not read the attendance data.": "مقدرناش نقرا بيانات الحضور.",
  "Attendance Sheet": "كشف الحضور",
  "No lectures yet today.": "مفيش محاضرات النهاردة.",
  "Tap Start Lecture to open one.": "اضغط ابدأ المحاضرة عشان تفتح واحدة.",
  "No group": "من غير مجموعة",
  "No more students to add.": "مفيش طلاب تانيين للإضافة.",
  "Saving…": "جاري الحفظ…",
  "End": "إنهاء",
  "Copy": "نسخ",
  "Regenerate": "جدّد المفتاح",
  "Replacing…": "جاري تغيير المفتاح…",
  "Tap again to replace it": "اضغط تاني لتغيير المفتاح",
  "Delete": "حذف",
  "e.g. Nursing Quality Standards": "مثال: معايير جودة التمريض",
  "English": "الإنجليزية"
});

  Object.assign(AR, {
  "Enter your Doctor ID. When prompted, choose your own 4-digit PIN. Use it to sign in again.": "اكتب رقم الدكتور. لما التطبيق يطلبه، اختار رقم سري من 4 أرقام. استخدمه في الدخول بعد كده.",
  "Tap Start Lecture, name it and choose its roster. Attendance is counted against that roster.": "اضغط ابدأ المحاضرة، اكتب اسمها واختار كشفها. الحضور بيتحسب على طلاب الكشف ده.",
  "A lecture from before rosters counts everyone on this device.": "المحاضرة اللي أقدم من الكشوف بتتحسب على كل الطلاب اللي على الجهاز.",
  "An ended lecture keeps its records. If you reopen it from Home, you can view it but cannot check in or end it again.": "المحاضرة اللي خلصت بتحفظ تسجيلاتها. لو فتحتها من الرئيسية تاني، هتشوف السجل بس، ومش هتقدر تسجّل حضور أو تنهيها تاني.",
  "An ended or cancelled lecture has no check-in, scan or End button.": "المحاضرة اللي خلصت أو اتلغت مفيهاش تسجيل حضور أو مسح كارت أو زرار إنهاء.",
  "Cannot check in or end a lecture": "مش قادر تسجّل حضور أو تنهي المحاضرة",
  "The lecture is marked Ended or Cancelled.": "المحاضرة مكتوب عليها خلصت أو ملغية.",
  "If it ended, open Attendance sheets to view or export the saved record.": "لو خلصت، افتح كشوف الحضور عشان تشوف السجل المحفوظ أو تصدّره.",
  "If it was cancelled by mistake, tap Restore lecture before recording attendance.": "لو اتلغت بالغلط، اضغط رجّع المحاضرة قبل تسجيل الحضور.",
  "The count does not match the whole class": "العدد مش مطابق لعدد الفصل كله",
  "Check the roster for this lecture. Older lectures without a roster count everyone on the device.": "راجع كشف المحاضرة دي. المحاضرات القديمة اللي من غير كشف بتتحسب على كل الطلاب على الجهاز.",
  "Use the moon on Home or choose Light, Dark or Follow the phone here. The choice stays on this device.": "استخدم زرار القمر في الرئيسية، أو اختار فاتح أو ليلي أو حسب الموبايل من هنا. الاختيار بيتحفظ على الجهاز ده.",
  "Disconnect here asks you to confirm. Reconnecting to a protected sheet needs its App Key. Your lectures stay on this device.": "قطع الاتصال من هنا بيطلب تأكيد. لو الشيت محمي، هتحتاج مفتاح التطبيق عشان تتصل تاني. محاضراتك هتفضل على الجهاز ده.",
  "Term report compares recorded attendance with the expected count for each roster. It lists unrecorded and cancelled lectures separately.": "تقرير الترم بيقارن الحضور المسجّل بالعدد المتوقع لكل كشف. المحاضرات اللي حضورها ما اتسجّلش والملغية بتظهر في أعداد منفصلة.",
  "This view uses all lectures linked to these rosters on this device. It has no term or year filter.": "العرض ده بيحسب كل المحاضرات المرتبطة بالكشوف دي على الجهاز. مفيهوش فلتر للترم أو السنة.",
  "Roster totals": "إجماليات الكشوف",
  "Each lecture counts against its own roster. A lecture from before rosters counts everyone on this device.": "كل محاضرة بتتحسب على طلاب كشفها. والمحاضرة اللي أقدم من الكشوف بتتحسب على كل الطلاب على الجهاز.",
  "Attendance sheets show each lecture. Open one to see who attended or to export a copy.": "كشوف الحضور بتعرض المحاضرات. افتح أي محاضرة عشان تشوف مين حضر أو تصدّر نسخة.",
  "Choose your own 4-digit PIN when the app asks. Use it each time you sign in.": "لما التطبيق يطلب رقم سري، اختار 4 أرقام بنفسك. استخدمه كل مرة تسجّل دخول."
});

  Object.assign(AR, {
  "Assistant Professor": "أستاذ مساعد",
  "Assistant Lecturer": "مدرّس مساعد",
  "Not on this lecture’s roster": "الطالب مش في كشف المحاضرة دي",
  "Could not reach the sheet": "مقدرناش نوصل للشيت",
  "The sheet has no students": "مفيش طلاب في الشيت",
  "Could not read the team": "مقدرناش نقرا بيانات الفريق",
  "Could not save the degree": "مقدرناش نحفظ الدرجة العلمية",
  "Degree cleared": "الدرجة العلمية اتمسحت",
  "Groups saved": "المجموعات اتحفظت",
  "Could not save the groups": "مقدرناش نحفظ المجموعات",
  "Frozen in the sheet": "الحساب اتجمّد في الشيت",
  "Restored in the sheet": "الحساب اتفعّل تاني في الشيت",
  "Could not change the status": "مقدرناش نغيّر الحالة",
  "Role saved in the sheet": "الدور اتحفظ في الشيت",
  "Could not change the role": "مقدرناش نغيّر الدور",
  "Could not save the permission": "مقدرناش نحفظ الصلاحية",
  "Enter the App Key": "اكتب مفتاح التطبيق",
  "Enter the App Key from your admin": "اكتب مفتاح التطبيق اللي أخدته من الأدمن",
  "Paste the Web App link first": "الصق لينك تطبيق الويب الأول",
  "The link must start with https://": "اللينك لازم يبدأ بـ https://",
  "The sheet refused the key": "الشيت رفض المفتاح",
  "Could not connect": "مقدرناش نتصل",
  "Disconnected. The app works on this device only.": "الاتصال اتقطع. التطبيق شغال على الجهاز ده بس.",
  "App key copied": "مفتاح التطبيق اتنسخ",
  "Could not copy": "مقدرناش ننسخ",
  "Could not copy. Read it above and type it.": "النسخ ما نفعش. اقرا المفتاح فوق واكتبه.",
  "Could not read the key": "مقدرناش نقرا المفتاح",
  "New App key saved. Other phones need it now.": "المفتاح الجديد اتحفظ. باقي الموبايلات محتاجاه دلوقتي.",
  "Could not change the key": "مقدرناش نغيّر المفتاح",
  "The sheet’s students are all marked deleted on this device": "كل طلاب الشيت متسجّلين كمحذوفين على الجهاز ده",
  "Connect Google Sheets to change this": "وصّل جوجل شيت عشان تغيّر الإعداد ده",
  "Doctor ID is now required": "رقم الدكتور بقى مطلوب",
  "Manual entry is allowed": "الكتابة اليدوية مسموحة",
  "A Doctor ID is now required on this sheet. Sign in with yours.": "الشيت ده بقى محتاج رقم دكتور. سجّل دخول برقمك.",
  "A Doctor ID is required on this sheet. Sign in with yours.": "الشيت ده محتاج رقم دكتور. سجّل دخول برقمك.",
  "Merging sheets is for an Admin or a Supervisor": "دمج الكشوف للأدمن أو المشرف",
  "Students are managed by the admin doctor": "الأدمن هو اللي بيدير قايمة الطلاب",
  "Unknown op": "العملية مش معروفة",
  "Disabled": "موقوف",
  "Unknown": "غير معروف",
  "You": "أنت",
  "Lecture cancelled": "المحاضرة اتلغت",
  "Lecture restored": "المحاضرة اترجعت",
  "Downloaded: lectures, check-ins and students": "اتنزّل ملف المحاضرات وتسجيلات الحضور والطلاب",
  "No students found in that file": "الملف مفيهوش طلاب",
  "Nothing imported: check the file columns": "مفيش حاجة اتستوردت. راجع أعمدة الملف.",
  "Those sheets are already imported": "الكشوف دي اتستوردت قبل كده",
  "Import a sheet first": "استورد كشف الأول",
  "That file is not a spreadsheet. Use .xlsx or .csv.": "ده مش ملف جداول. استخدم .xlsx أو .csv.",
  "That file could not be read. Try saving it again as .xlsx or .csv.": "الملف ما اتقراش. جرّب تحفّظه تاني بامتداد .xlsx أو .csv.",
  "That file could not be opened.": "مقدرناش نفتح الملف.",
  "The spreadsheet reader is missing from this copy. Use .csv instead.": "قارئ الجداول مش موجود في النسخة دي. استخدم .csv بدل منه.",
  "Could not load the Excel reader. Use a .csv file, or open the app once with a connection.": "قارئ إكسل ما اتحمّلش. استخدم ملف .csv أو افتح التطبيق مرة والنت شغال.",
  "The sheet refused the delete": "الشيت رفض الحذف",
  "Deleted from this device": "اتحذف من الجهاز ده",
  "Deleted from the sheet and this device": "اتحذف من الشيت والجهاز ده",
  "Deleted here. The sheet keeps the row": "اتحذف هنا. صفه لسه موجود في الشيت",
  "Deleted here. The sheet keeps the row, and this device will not bring it back": "اتحذف هنا. صفه لسه في الشيت، والجهاز ده مش هيرجّعه",
  "The sheet could not be reached, so a Doctor ID cannot be checked. Your name is saved as not verified.": "مقدرناش نوصل للشيت عشان نتحقق من رقم الدكتور. اسمك اتحفظ من غير تحقق.",
  "Google Sheets is not connected, so a Doctor ID cannot be checked. Your name is saved as not verified.": "جوجل شيت مش متصل، فرقم الدكتور ما اتراجعش. اسمك اتحفظ من غير تحقق.",
  "The Doctors tab of the sheet is empty, so a Doctor ID cannot be checked. Your name is saved as not verified.": "تاب الدكاترة (Doctors) فاضي، فرقم الدكتور ما اتراجعش. اسمك اتحفظ من غير تحقق.",
  "This Web App has no Doctors tab yet, so a Doctor ID cannot be checked. Your name is saved as not verified.": "مفيش تاب دكاترة (Doctors)، فرقم الدكتور ما اتراجعش. اسمك اتحفظ من غير تحقق."
});

  function arTail(t) {
    return String(t || '')
      .replace(/ \u00b7 (\d+) cancelled/g, ' \u00b7 $1 ملغية')
      .replace(/ \u00b7 (\d+) ended with nobody/g, ' \u00b7 $1 خلصت من غير حضور');
  }

  /* Arabic counts. A number and a noun do not just sit next to each other:
     1 is one word, 2 has its own dual form, 3-10 take the plural, 11 and up go
     back to the singular. One helper, so no screen can print "1 محاضرات". */
  function arLectures(n) {
    n = parseInt(n, 10) || 0;
    if (n === 1) return 'محاضرة واحدة';
    if (n === 2) return 'محاضرتين';
    if (n >= 3 && n <= 10) return n + ' محاضرات';
    return n + ' محاضرة';
  }
  function arStudents(n) {
    n = parseInt(n, 10) || 0;
    if (n === 1) return 'طالب واحد';
    if (n === 2) return 'طالبين';
    if (n >= 3 && n <= 10) return n + ' طلاب';
    return n + ' طالب';
  }
  var RULES = [
    [/^Delete "(.*)" from this device\?\n\nIt removes the lecture and its (\d+) check-ins? from this phone\. The copy in the Google Sheet stays as it is\.$/, function (m) { return 'تحذف محاضرة «' + m[1] + '» من الجهاز ده؟\n\nهتتمسح المحاضرة وتسجيلات حضورها (' + m[2] + ') من الموبايل. النسخة على جوجل شيت هتفضل زي ما هي.'; }],
    [/^Remove the check-in of (.*) from this lecture\?\n\nIt goes back to absent on this phone\. The row in the Google Sheet stays as it is\.$/, function (m) { return 'تحذف تسجيل حضور ' + m[1] + ' من المحاضرة دي؟\n\nهتتحسب غياب على الجهاز ده. الصف في جوجل شيت هيفضل زي ما هو.'; }],
    [/^Freeze (.*)\?\n\nTheir check-ins stop reaching the sheet\..*$/, function (m) { return 'تجمّد حساب ' + m[1] + '؟\n\nتسجيلاته مش هتوصل للشيت. يقدر يسجّل على الجهاز وهيظهر له تنبيه إن الحساب مجمّد. البيانات الموجودة في الشيت مش هتتغيّر.'; }],
    [/^Type the 4-digit PIN you chose for (.+)\.$/, function (m) { return 'اكتب الرقم السري اللي اخترته، من 4 أرقام، لحساب ' + (m[1] === 'your Doctor ID' ? 'رقم الدكتور' : m[1]) + '.'; }],
    [/^(\d+) students in the merged file$/, function (m) { return 'عدد الطلاب في الملف المجمّع: ' + m[1]; }],
    [/^Degree saved: (.+)$/, function (m) { return 'الدرجة العلمية اتحفظت: ' + one(m[1]); }],
    [/^Live now (on|off) for (.+)$/, function (m) { return (m[1] === 'on' ? 'عرض المحاضرات اتفعّل لحساب ' : 'عرض المحاضرات اتوقف لحساب ') + m[2]; }],
    [/^Unknown ID (.+)$/, function (m) { return 'الرقم مش موجود: ' + m[1]; }],
    [/^Scanned (.+)$/, function (m) { return 'اتقرا الكود: ' + m[1]; }],
    [/^Live now (Yes|No)$/, function (m) { return 'المحاضرات الشغالة: ' + (m[1] === 'Yes' ? 'أيوه' : 'لأ'); }],
    [/^(Freeze|Restore) (.+)$/, function (m) { return (m[1] === 'Freeze' ? 'جمّد ' : 'فعّل ') + m[2]; }],
    [/^(Could not end the lecture:|Could not start:|Sync failed:|Could not change it:) (.+)$/, function (m) {
      var a = {'Could not end the lecture:':'مقدرناش ننهي المحاضرة:', 'Could not start:':'مقدرناش نبدأ المحاضرة:', 'Sync failed:':'المزامنة فشلت:', 'Could not change it:':'مقدرناش نغيّره:'};
      return a[m[1]] + ' ' + one(m[2]);
    }],
    [/^(\d+) students (imported|from the sheet)$/, function (m) { return 'عدد الطلاب ' + (m[2] === 'imported' ? 'المستوردين: ' : 'من الشيت: ') + m[1]; }],
    [/^Connected · (\d+) students in the sheet\. Sign in with your Doctor ID\.$/, function (m) { return 'متصل · عدد الطلاب في الشيت: ' + m[1] + '. سجّل الدخول برقم الدكتور.'; }],
    [/^Started (.+)$/, function (m) { return 'بدأت الساعة ' + m[1]; }],
    [/^ID (\S+)(?: · (.+))?$/, function (m) { return 'رقم ' + m[1] + (!m[2] ? '' : ' · ' + (m[2] === 'absent' ? 'غائب' : m[2])); }],
    [/^(\d+) lectures? running$/, function (m) { return 'عدد المحاضرات الشغالة: ' + m[1]; }],
    [/^(.+) \u00b7 switch or add$/, function (m) { return m[1] + ' · تبديل أو إضافة'; }],
    [/^Web App link and App Key(.*)$/, function (m) { return 'لينك تطبيق الويب ومفتاح التطبيق' + m[1]; }],
    [/^(\d+) on this device$/, function (m) { return m[1] + ' على الجهاز ده'; }],
    [/^(\d+) students? will be deleted$/, function (m) { return 'عدد الطلاب اللي هيتمسحوا: ' + m[1]; }],
    [/^Delete (\d+) students?$/, function (m) { return 'احذف الطلاب (' + m[1] + ')'; }],
    [/^Every student on this device is removed in one go, and their attendance rows \((\d+) on this device\) are removed with them\.$/, function (m) { return 'كل الطلاب على الجهاز هيتمسحوا مرة واحدة، ومعاهم تسجيلات الحضور على الجهاز (' + m[1] + ').'; }],
    [/^Messages, (\d+) unread$/, function (m) { return 'الرسايل، ' + m[1] + ' غير مقروءة'; }],
    [/^(.+) is already checked in$/, function (m) { return m[1] + ' مسجّل حضور قبل كده'; }],
    [/^(.+) checked in$/, function (m) { return 'اتسجّل حضور ' + m[1]; }],
    [/^Signed in as (.+)$/, function (m) { return 'تم تسجيل الدخول باسم ' + m[1]; }],
    [/^The sheet could not be read: (.+)$/, function (m) { return 'مقدرناش نقرا الشيت: ' + one(m[1]); }],
    [/^Send (\d+) waiting check-ins?$/, function (m) { return 'ابعت التسجيلات المستنية (' + m[1] + ')'; }],
    [/^(\d+) check-ins? waiting to sync(?: · (.*))? · Tap to retry$/, function (m) { return m[1] + ' تسجيل مستني المزامنة' + (m[2] ? ' · ' + one(m[2]) : '') + ' · اضغط للمحاولة تاني'; }],
    [/^Google Sheets · connected · (\d+) waiting$/, function (m) { return 'جوجل شيت · متصل · ' + m[1] + ' مستني المزامنة'; }],
    [/^(Live now|Degree) for (.+)$/, function (m) { return (m[1] === 'Degree' ? 'الدرجة العلمية: ' : 'المحاضرات الشغالة: ') + m[2]; }],

    [/^Students in this roster \((\d+)\)$/, function (m) { return 'الطلاب في الكشف (' + m[1] + ')'; }],
    [/^(\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \u00b7 ([\d:]+)$/, function (m) {
      var mo = { Jan: 'يناير', Feb: 'فبراير', Mar: 'مارس', Apr: 'أبريل', May: 'مايو', Jun: 'يونيو', Jul: 'يوليو', Aug: 'أغسطس', Sep: 'سبتمبر', Oct: 'أكتوبر', Nov: 'نوفمبر', Dec: 'ديسمبر' };
      return m[1] + ' ' + mo[m[2]] + ' \u00b7 ' + m[3];
    }],
    [/^(\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \u00b7 ([\d:]+) (AM|PM)( \u00b7 running)?$/, function (m) {
      var mo = { Jan: 'يناير', Feb: 'فبراير', Mar: 'مارس', Apr: 'أبريل', May: 'مايو', Jun: 'يونيو', Jul: 'يوليو', Aug: 'أغسطس', Sep: 'سبتمبر', Oct: 'أكتوبر', Nov: 'نوفمبر', Dec: 'ديسمبر' };
      return m[1] + ' ' + mo[m[2]] + ' \u00b7 ' + m[3] + ' ' + (m[4] === 'AM' ? 'ص' : 'م') + (m[5] ? ' \u00b7 شغالة' : '');
    }],
    [/^(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|SUNDAY), (\d+) (JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER) \u00b7 (\d+) students? on the list$/, function (m) {
      var days = { MONDAY: 'الاتنين', TUESDAY: 'الثلاثاء', WEDNESDAY: 'الأربعاء', THURSDAY: 'الخميس', FRIDAY: 'الجمعة', SATURDAY: 'السبت', SUNDAY: 'الأحد' };
      var months = { JANUARY: 'يناير', FEBRUARY: 'فبراير', MARCH: 'مارس', APRIL: 'أبريل', MAY: 'مايو', JUNE: 'يونيو', JULY: 'يوليو', AUGUST: 'أغسطس', SEPTEMBER: 'سبتمبر', OCTOBER: 'أكتوبر', NOVEMBER: 'نوفمبر', DECEMBER: 'ديسمبر' };
      return days[m[1]] + '، ' + m[2] + ' ' + months[m[3]] + ' \u00b7 ' + m[4] + ' طالب في القايمة';
    }],
    [/^Doctor ID (.+) \u00b7 switch doctor in Settings( \u00b7 .+)?$/, function (m) {
      return 'رقم الدكتور ' + m[1] + ' \u00b7 غيّر الدكتور من الإعدادات' + (m[2] || '');
    }],
    [/^(\d+) students \u00b7 (\d+) lectures \u00b7 (.+)$/, function (m) {
      return arStudents(m[1]) + ' \u00b7 ' + arLectures(m[2]) + ' \u00b7 ' + m[3];
    }],
    [/^(\d+) students \u00b7 (\d+) lectures$/, function (m) { return arStudents(m[1]) + ' \u00b7 ' + arLectures(m[2]); }],
    [/^(\d+) of (\d+) expected \u00b7 (\d+)% \u00b7 (\d+) not recorded((?: \u00b7 \d+ [a-z ]+)*)$/, function (m) { return '\u2066' + m[1] + '/' + m[2] + '\u2069 متوقع \u00b7 \u2066' + m[3] + '%\u2069 \u00b7 ' + m[4] + ' مش مسجّلة' + arTail(m[5]); }],
    [/^(\d+) of (\d+) expected attendances \u00b7 (\d+) lectures counted \u00b7 (\d+) not recorded((?: \u00b7 \d+ [a-z ]+)*)$/, function (m) {
      return '\u2066' + m[1] + '/' + m[2] + '\u2069 حضور متوقع \u00b7 ' + arLectures(m[3]) + ' محسوبة \u00b7 ' + m[4] + ' مش مسجّلة' + arTail(m[5]);
    }],
    [/^No recorded lecture yet \u00b7 (\d+) not recorded((?: \u00b7 \d+ [a-z ]+)*)$/, function (m) { return 'مفيش محاضرة مسجّلة لسه \u00b7 ' + m[1] + ' مش مسجّلة' + arTail(m[2]); }],
    [/^All students on this device \((\d+)\)$/, function (m) { return 'كل الطلاب على الجهاز (' + m[1] + ')'; }],
    [/^Doctor ID (.+) \u00b7 verified from the sheet \u00b7 (.+)$/, function (m) {
      var roles = { Admin: 'أدمن', Doctor: 'دكتور', Professor: 'أستاذ', Lecturer: 'مدرّس', 'Teaching Assistant': 'معيد', Assistant: 'معيد' };
      return 'رقم الدكتور ' + m[1] + ' \u00b7 متأكد من الشيت \u00b7 ' + (roles[m[2]] || m[2]);
    }],
    [/^No Doctor ID \u00b7 not verified$/, function () { return 'من غير رقم دكتور \u00b7 مش متأكد'; }],
    [/^(\d+) students \u00b7 \.xlsx or \.csv: ID, Name, QR code$/, function (m) { return m[1] + ' طالب \u00b7 .xlsx أو .csv (رقم، اسم، QR)'; }],
    [/^(\d+) lectures? and (\d+) students on this device\. One Excel file with the lectures, the check-ins and the students\.$/, function (m) { return arLectures(m[1]) + ' و' + arStudents(m[2]) + ' على الجهاز ده. ملف Excel واحد فيه المحاضرات والحضور والطلاب.'; }],
    [/^(\d+) lecture and (\d+) students on this device\. One Excel file with the lectures, the check-ins and the students\.$/, function (m) { return arLectures(1) + ' و' + arStudents(m[2]) + ' على الجهاز ده. ملف Excel واحد فيه المحاضرات والحضور والطلاب.'; }],
    [/^\u0622\u062e\u0631 \u0645\u0632\u0627\u0645\u0646\u0629 (\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \u00b7 ([\d:]+)$/, function (m) {
      var mo = { Jan: 'يناير', Feb: 'فبراير', Mar: 'مارس', Apr: 'أبريل', May: 'مايو', Jun: 'يونيو', Jul: 'يوليو', Aug: 'أغسطس', Sep: 'سبتمبر', Oct: 'أكتوبر', Nov: 'نوفمبر', Dec: 'ديسمبر' };
      return 'آخر مزامنة ' + m[1] + ' ' + mo[m[2]] + ' \u00b7 ' + m[3];
    }],
    [/^(\d+) lectures? today · (\d+) students expected$/, function (m) {
      return m[2] + ' طالب متوقع · ' + m[1] + ' محاضرة النهاردة';
    }],
    [/^(\d+) of (\d+) checked in today$/, function (m) { return m[1] + ' من ' + m[2] + ' سجّلوا النهاردة'; }],
    [/^(\d+) of (\d+) present$/, function (m) { return m[1] + ' من ' + m[2] + ' حاضر'; }],
    [/^(\d+) lectures? today$/, function (m) { return arLectures(m[1]) + ' النهاردة'; }],
    [/^This lecture ended at (.+), so the record is read-only\.$/, function (m) { return 'المحاضرة دي خلصت الساعة ' + m[1] + '، فالسجل للعرض بس.'; }],
    [/^\/ (\d+) students$/, function (m) { return '/ ' + m[1] + ' طالب'; }],
    [/^of (\d+) checked in today$/, function (m) { return 'من ' + m[1] + ' سجّلوا النهاردة'; }],
    [/^(\d+) of (\d+) expected$/, function (m) { return m[1] + ' من ' + m[2] + ' متوقع'; }],
    [/^(\d+) of (\d+) present$/, function (m) { return m[1] + ' من ' + m[2] + ' حاضر'; }],
    [/^Live lectures now: (\d+)$/, function (m) { return 'محاضرات شغالة دلوقتي: ' + m[1]; }],
    [/^(\d+) over 2h$/, function (m) { return m[1] + ' فوق ساعتين'; }],
    [/^(\d+) unread$/, function (m) { return m[1] + ' غير مقروءة'; }],
    [/^(\d+) doctors? · (\d+) admins?$/, function (m) { return m[2] + ' أدمن · ' + m[1] + ' دكتور'; }],
    [/^(\d+) students on this device$/, function (m) { return m[1] + ' طالب على الجهاز'; }],
    [/^(\d+) students on this device · search and delete$/, function (m) { return m[1] + ' طالب على الجهاز · بحث وحذف'; }],
    [/^(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|SUNDAY), (\d+) (JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)$/, function (m) {
      var days = { MONDAY: 'الاتنين', TUESDAY: 'الثلاثاء', WEDNESDAY: 'الأربعاء', THURSDAY: 'الخميس', FRIDAY: 'الجمعة', SATURDAY: 'السبت', SUNDAY: 'الأحد' };
      var months = { JANUARY: 'يناير', FEBRUARY: 'فبراير', MARCH: 'مارس', APRIL: 'أبريل', MAY: 'مايو', JUNE: 'يونيو', JULY: 'يوليو', AUGUST: 'أغسطس', SEPTEMBER: 'سبتمبر', OCTOBER: 'أكتوبر', NOVEMBER: 'نوفمبر', DECEMBER: 'ديسمبر' };
      return days[m[1]] + '، ' + m[2] + ' ' + months[m[3]];
    }],
    [/^Last sync (.+)$/, function (m, raw) { return 'آخر مزامنة ' + raw.replace(/^Last sync /, ''); }]
  ];

  function lang() {
    try { return localStorage.getItem(LS_LANG) || 'ar'; } catch (e) { return 'ar'; }
  }
  // The start form lives outside the app's redrawn routes. Keep the English
  // source for its static fields so switching back can restore them in place.
  var startFormCopy = [];
  function setLang(l) {
    try { localStorage.setItem(LS_LANG, l); } catch (e) { }
    startFormCopy.forEach(function (entry) {
      if (entry.attr) entry.node.setAttribute(entry.attr, entry.text);
      else entry.node.textContent = entry.text;
    });
    apply();
  }
  function theme() {
    try { return localStorage.getItem(LS_THEME) || 'auto'; } catch (e) { return 'auto'; }
  }
  function setTheme(t) {
    try { localStorage.setItem(LS_THEME, t); } catch (e) { }
    applyTheme();
  }
  function applyTheme() {
    var t = theme();
    var dark = t === 'dark' || (t === 'auto' && window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme-choice', t);
    /* The phone paints the strip behind the status bar with this, so it follows
       the theme the app is actually showing, not just the phone's setting. */
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#12181C' : '#1F4E5F');
  }
  /* On "follow the phone", a change of the phone's own theme lands here. */
  if (window.matchMedia) {
    var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function () { if (theme() === 'auto') applyTheme(); };
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', onScheme);
    else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }

  function one(text) {
    var t = String(text);
    var key = t.trim();
    if (!key) return text;
    if (Object.prototype.hasOwnProperty.call(AR, key)) {
      return t.replace(key, AR[key]);
    }
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(key)) return RULES[i][1](key.match(RULES[i][0]), key);
    }
    return text;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function apply(root) {
    var arabic = lang() === 'ar';
    document.documentElement.lang = arabic ? 'ar' : 'en';
    document.documentElement.dir = arabic ? 'rtl' : 'ltr';
    if (!arabic) return;
    var host = root || document.body;
    if (!host) return;
    var walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, null, false);
    var node, batch = [];
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      if (node.parentNode && node.parentNode.closest && node.parentNode.closest('[data-noi18n]')) continue;
      batch.push(node);
    }
    batch.forEach(function (n) {
      var next = one(n.nodeValue);
      if (next !== n.nodeValue) n.nodeValue = next;
    });
    [].slice.call(host.querySelectorAll('[placeholder],[aria-label],[title],[alt]')).forEach(function (el) {
      if (el.closest('[data-noi18n]')) return;
      ATTRS.forEach(function (a) {
        var v = el.getAttribute(a);
        if (!v) return;
        var next = one(v);
        if (next !== v) el.setAttribute(a, next);
      });
    });
  }

  var pending = null;
  function schedule() {
    if (pending) clearTimeout(pending);
    pending = setTimeout(function () { pending = null; apply(); }, 40);
  }

  window.I18N = { lang: lang, setLang: setLang, apply: apply, t: function (text) { return lang() === 'ar' ? one(text) : text; },
    theme: theme, setTheme: setTheme, applyTheme: applyTheme };

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#startForm h2, #startForm label, #startForm button, #startForm [placeholder]').forEach(function (el) {
      var attr = el.hasAttribute('placeholder') ? 'placeholder' : null;
      startFormCopy.push({ node: el, attr: attr, text: attr ? el.getAttribute(attr) : el.textContent });
    });
    applyTheme();
    if (window.matchMedia) {
      try {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
      } catch (e) { }
    }
    var app = document.getElementById('app');
    if (app) new MutationObserver(schedule).observe(app, { childList: true, subtree: true, characterData: true });
    /* A safety net: some screens are redrawn from async answers after the
       observer's last call, and a fresh render must never stay in English. */
    setInterval(function () { if (lang() === 'ar') apply(); }, 400);
    /* Every screen is drawn by assigning app.innerHTML, so translating right
       after that assignment covers all of them without touching each render. */
    if (app) {
      var proto = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
      Object.defineProperty(app, 'innerHTML', {
        configurable: true,
        get: function () { return proto.get.call(this); },
        set: function (v) { proto.set.call(this, v); apply(this); }
      });
    }
    schedule();
  });
  window.addEventListener('load', schedule);
})();
