# خطة التطوير — SigmaTrack

## ١. دومين خاص (مؤجل — مطلوب قبل البيع لأي جامعة)
- الحالي: https://ali-sami9111.github.io/Attendance-app/
- المستهدف: https://sigmatrack.com (أو sigmatrack.app)

الخطوات لما نقرر:
1. شراء الدومين من Namecheap أو Cloudflare (تقريباً 10–15 دولار في السنة).
2. إضافة ملف `CNAME` في جذر الريبو، محتواه اسم الدومين.
3. GitHub → Settings → Pages → Custom domain → كتابة الدومين.
4. في DNS: سجلات A لأربع عناوين GitHub Pages + سجل CNAME لـ www.
5. تفعيل Enforce HTTPS (شهادة مجانية من GitHub، بتاخد دقايق).

ملاحظة: الدومين مش بيغيّر الكود خالص، والتطبيق يفضل شغال على لينك GitHub في نفس الوقت.

## ٢. اسم المستخدم على GitHub
- المطلوب: `sigma-track` بدل `ali-sami9111`.
- إجراء يدوي من إعدادات GitHub (مش من الكود).
- بعده اللينك يبقى https://sigma-track.github.io/Attendance-app/ وGitHub بيعمل redirect للروابط القديمة.

## ٣. بنود مفتوحة لما نتفق
- إضافة جامعات جديدة: بروفايل في `brand.config.js` (اسم + لوجو + غلاف).
- نسخة احتياطية وتصدير/استيراد لكل بيانات الجامعة (البيانات دلوقتي على الجهاز بس).
- مراجعة نص "Powered by SigmaTrack" بعد ما اللوجو نزل الفوتر.
