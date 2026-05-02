# HarfX | مصحح تخطيط لوحة المفاتيح

HarfX أداة ويب بسيطة تساعدك عندما تكتب بالنمط الخطأ للكيبورد:
- كتبت عربي والكيبورد إنجليزي.
- أو كتبت إنجليزي والكيبورد عربي.

يقوم المشروع بتحويل النص بناءً على **مواضع المفاتيح** (Keyboard Layout Mapping)، وليس ترجمة لغوية.

---

## الفكرة الأساسية

بدل ما تعيد كتابة النص من الصفر، الصق النص كما هو ثم:
1. `EN -> AR` لتحويل نص مكتوب بأحرف إنجليزية إلى المقابل العربي حسب نفس المفاتيح.
2. `AR -> EN` للعكس.
3. `كشف تلقائي` لتحديد الاتجاه المناسب تلقائيًا بناءً على كثافة الحروف.

---

## المزايا الحالية

- تحويل حرف-بحرف عبر خريطة مفاتيح واضحة.
- كشف تلقائي لاتجاه التحويل.
- وضع التحويل الفوري أثناء الكتابة (Real-time).
- تاريخ تعديلات للناتج (`Undo / Redo`).
- نسخ سريع إلى الحافظة مع إشعار نجاح.
- حفظ النصوص في `localStorage` مع إمكانية الحذف.
- دعم الوضع الليلي/النهاري مع حفظ اختيار المستخدم.
- واجهة RTL مناسبة للعربية.

---

## بنية المشروع

- `index.html`: هيكل الصفحة والعناصر.
- `css/style.css`: التصميم، الألوان، والثيمات.
- `js/harfx.js`: منطق التحويل، إدارة الحالة، وربط الأحداث.

> ملاحظة تنظيمية: تم حذف `js/old_harfx.js` بعد نقل جميع التحسينات إلى `js/harfx.js`.

---

## التشغيل محليًا

لا يحتاج المشروع إلى build tools.

1. افتح ملف `index.html` مباشرة في المتصفح.
2. أو شغله من أي Live Server داخل VS Code.

---

## منطق التحويل باختصار

داخل `js/harfx.js`:
- `enToAr`: خريطة EN -> AR حسب موضع المفتاح.
- `arToEn`: خريطة AR -> EN.
- `convertWithMap(text, map)`: محرك التحويل حرفًا بحرف.
- `autoDetect()`: يحدد الاتجاه الأنسب تلقائيًا.

> ملاحظة: التحويل هنا **ليس ترجمة**، إنما تصحيح تخطيط لوحة المفاتيح.

---

## اعتبارات جودة وأمان

- تم استخدام `textContent` أثناء عرض النصوص المحفوظة لتجنب حقن HTML/JS (XSS).
- تم توحيد التهيئة عبر `DOMContentLoaded` بدل تكرار `window.onload`.
- تم توثيق ملف JavaScript بشكل واضح لتسهيل الصيانة.

---

## تحسينات مقترحة لاحقًا

1. استكمال تغطية كل الرموز الخاصة وحالات Shift بدقة أعلى.
2. إضافة اختبارات وحدات (Unit Tests) لدوال التحويل.
3. إضافة زر تبديل سريع بين الاتجاهين.
4. دعم نسخ/لصق تلقائي اختياري.
5. إضافة PWA للعمل بدون اتصال.

---

## الترخيص

يمكنك إضافة الترخيص المناسب للمشروع (MIT مثلًا) حسب رغبتك.

---

## المؤلف

HarfX Project

## المصمم

الدسوقي الخولي

---

## English Summary

HarfX is a lightweight web tool that fixes text typed with the wrong keyboard layout (Arabic vs English) using key-position mapping, not translation.

### What it does

- Converts text from `EN -> AR` and `AR -> EN`.
- Supports automatic direction detection.
- Offers real-time conversion while typing.
- Includes `Undo / Redo` for output history.
- Saves snippets in `localStorage` and allows deletion.
- Provides quick copy to clipboard with toast feedback.
- Supports dark/light theme with persisted preference.

### Project structure

- `index.html` for page structure.
- `css/style.css` for styling and themes.
- `js/harfx.js` for conversion logic and app state.
- `js/old_harfx.js` as a legacy reference.

### Run locally

Open `index.html` directly in a browser, or run it via a VS Code Live Server extension.

### Notes

- This project performs keyboard-layout correction, not language translation.
- Saved text rendering uses `textContent` to reduce XSS risk.
