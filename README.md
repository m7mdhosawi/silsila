# موقع سلسلة

Cloudflare ينشر مجلد `public/` لحاله مع كل رفع على `main`. ما فيه أمر بناء هناك، فالبناء يتم قبل الرفع.

## حلقة جديدة
1. لو نزلت على موقع Claude: نزّل `index.html` حقه، و`cd src && python3 parse.py المسار/index.html` يكتب `episodes.json` كامل (الحلقات والمواعيد). أو أضفها بيدك في آخر `eps` وحدّث `plan`.
2. حط `public/media/coverN.jpg` (720×1280) و`public/media/epN.mp4` (720×1280، أقل من 25 ميجا). لو ملف الفيديو مو موجود، الغلاف يفتح الحلقة على يوتيوب لحاله.
3. `cd src && python3 build.py && python3 og.py && python3 build.py` ولازم آخر سطر يقول «ناقص: لا شي».
4. ارفع على `main`.

## الإعدادات: `src/config.json`
- `base`: رابط الموقع كامل. يتغير مرة وحدة لما نركّب الدومين.
- `beacon`: رمز عدّاد Cloudflare Web Analytics. فاضي يعني بدون عدّاد.

## الشكل
`src/style.css` و`site.js` الأساس، و`matrix.css` و`matrix.js` فوقهم، و`launch.css` للاستضافة بس.

## رابط لكل منصة
`/tt/` تيك توك، `/ig/` إنستقرام، `/yt/` يوتيوب، `/x/`، `/th/` ثريدز، `/sc/` سناب. نفس الصفحة الرئيسية، والعدّاد يوريك كل رابط لحاله.
