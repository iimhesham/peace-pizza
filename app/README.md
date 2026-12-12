# نسخة الأندرويد (APK)

التطبيق ده نفس الموقع ملفوف في Capacitor. ملفات الموقع مش متكررة هنا: `build-www.mjs` بياخدها من
جذر الريبو ويجمعها في `www/` وقت البيلد، فالموقع بيفضل مصدر الحقيقة الوحيد.

- **الملف الجاهز:** بيتعمل أوتوماتيك في `.github/workflows/android-apk.yml` مع كل تعديل على `main`،
  وبينزل على Release ثابت اسمه `apk-latest`:
  `https://github.com/iimhesham/peace-pizza/releases/latest/download/peace-pizza.apk`
- **الأيقونة وشاشة الافتتاح:** مولّدة من `icons/icon-512.png` و`icons/icon-maskable-512.png`
  بـ`python3 gen-res.py`، والنتيجة محفوظة في `android-res/`. لو الأيقونة اتغيرت، شغّل السكربت تاني
  وارفع `android-res/`.
- **زر الرجوع:** `android-overrides/MainActivity.java` بيرجع في تاريخ الصفحة الأول وبعدين يقفل.
- **نسخة الـdebug موقّعة بمفتاح تجريبي:** كفاية للتسطيب اليدوي، ومش هتترفع على أي متجر.
- **مشكلة معروفة:** تسجيل الدخول بجوجل جوه WebView ممكن يترفض. للأونلاين استخدم المتصفح أو
  نسخة الـPWA المثبتة من قائمة المتصفح.
