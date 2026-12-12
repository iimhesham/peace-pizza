/* =========================================================
   محاكي المسيرة — القرارات الواقعية (data)
   المصدر: ورقة البحث "قرارات محاكي المسيرة الكروية — ٦١ موقف حقيقي".
   كل قرار: {id, n, sec, title, text, options:[{label, d, delayed, why}], doc, trig}
   d = التأثير الفوري: m دقائق٪ · t ثقة المدرب · f لياقة/خطر إصابة · r سمعة · k سوق · $ فلوس · h سعادة
   delayed = نص الأثر المتأخر (بيتطبق بعد موسمين)
   trig = شروط الظهور: minAge, maxAge, where (eg/abroad/any), need (agent/nt), chance, once
   عشان تزود قرار: ضيف object جديد في المصفوفة وخلاص — مفيش كود.
========================================================= */
(function(root){
const decisions=[
 {
  "id": "d1",
  "n": 1,
  "sec": "academy",
  "title": "العيلة عايزاك تبطّل كورة",
  "titleEn": "Your family want you to quit football",
  "text": "عندك ١٦ سنة، بتروح التمرين ساعتين ونص كل يوم، وأبوك بيحسبها لك: \"الاحتمال إنك توصل حاجة قليل، وأنا مش قادر أصرف عليك أكتر من كده\". أمك عايزة تشوف شهادة. الأكاديمية بتديك أكل ومواصلات بس، مفيش فلوس.",
  "textEn": "You are 16. Two and a half hours of training a day, and your father does the maths out loud: the odds of making it are small and he cannot keep paying. Your mother wants a school certificate. The academy gives food and transport, no money.",
  "options": [
   {
    "label": "أكمّل كورة وأسيب العيلة تقلق",
    "labelEn": "Keep playing, let them worry",
    "out": [
     "بعد سنتين، العيلة بقت بتسأل عن جدول الماتشات مش عن الشهادة.",
     "Two years on, the family asks about the fixture list, not the certificate."
    ],
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "لو وصل، الفلوس بتحل كل حاجة بعد ٣-٤ سنين. من غير كده بيرجع لعيلة صرفت عليه من غير مقابل، وده اللي بيخلّي اللاعبين المصريين بيسيبوا بدري.",
    "why": "محمد صلاح كان بيركب ٩ ساعات في اليوم رايح جاي من نجريج للتمرين، وده أشهر مثال على إن السكة نفسها هي الفلتر الحقيقي. [مقابلة GQ](https://www.gq-magazine.co.uk/sport/article/mohamed-salah-interview). وفي المقابل: في دراسة على أكاديمية إنجليزية تابعتها ١٢ سنة (٥٣٧ لاعب)، ١٠٪ بس أخدوا عقد احترافي مع النادي — يعني تسعة من كل عشرة خرجوا. [Dugdale وآخرون، Scandinavian Journal of Medicine & Science in Sports، ٢٠٢١](https://onlinelibrary.wiley.com/doi/10.1111/sms.13701). مفيش رقم مصري منشور بنفس الدقة، فده أقرب مرجع حقيقي: قلق الأب مش جهل، هو حساب احتمالات."
   },
   {
    "label": "أبطّل كورة وأركّز في المدرسة",
    "labelEn": "Quit football and focus on school",
    "d": {
     "m": -100.0,
     "t": 0.0,
     "f": -2.0,
     "r": 0.0,
     "k": -3.0,
     "$": 0.0,
     "h": 2
    },
    "delayed": "ده باب مسيرة بدري، مش نهاية عادية. اللاعبين اللي بتاخد القرار ده بترجع تحبه بعد سنين، وبتندم عليه بعد سنين.",
    "why": "مفيش مصدر واحد يثبت حالة بعينها، لكن النسبة (١٠٪ في أقرب دراسة منشورة) والضغط الاقتصادي في مصر هو السبب اللي بيخلي القرار ده شائع."
   },
   {
    "label": "أدّيني سنة وبعدها أقرر",
    "labelEn": "Give me a year, then I decide",
    "d": {
     "m": -10,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "بيشتري وقت. لو مفيش تصعيد في السنة دي، الضغط بيرجع أقوى، واللعبة لازم تعرض القرار تاني.",
    "why": "ده الحل اللي بتعمله العيلات فعلاً، وهو أقل الخيارات كسراً."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 16,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d2",
  "n": 2,
  "sec": "academy",
  "title": "الثانوية العامة ضد التمرين",
  "titleEn": "School finals against the camp",
  "text": "امتحانات آخر السنة في نفس شهر المعسكر والحسم. المدرب قالك: \"اللي يغيب أسبوع مش هيلعب\". البيت قالك: \"الامتحان مش بيتكرر\".",
  "textEn": "End-of-year exams fall in the same month as the decisive camp. The coach said: \"miss a week and you don't play\". Home said: \"the exam doesn't come twice\".",
  "options": [
   {
    "label": "أركّز في الامتحان وأغيب عن المعسكر",
    "labelEn": "Sit the exam, skip the camp",
    "d": {
     "m": -30.0,
     "t": -1.0,
     "f": -1.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "بيخسر ترتيبه في قائمة المدرب، وبيقعد موسم كامل يرجّع مكانه. في المقابل بيخلّص تعليمه، وده أمان لو الإصابة جت.",
    "why": "في إنجلترا القاعدة بتمنع أي لاعب يشارك في الفريق الأول قبل السنة الدراسية اللي بيكمل فيها ١٦، وأول عقد احترافي مينفعش يتوقّع قبل ١٧ — يعني المؤسسة نفسها بتحط التعليم والسن قبل الكورة. [BBC — قواعد الأكاديميات](https://www.bbc.co.uk/sport/football/articles/cr5yev4y101eo) و[شرح عقود الاحتراف الأولى](h",
    "alt": "الامتحان عدّى والشهادة في إيده، ورجع للتمرين بعد أسبوعين والمدرب فتح له الباب تاني."
   },
   {
    "label": "أغيب عن الامتحان وألعب المعسكر",
    "labelEn": "Skip the exam and play the camp",
    "d": {
     "m": 20.0,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "وإذا ماوصلش، بيبقى ضيّع الاتنين. ودي المخاطرة اللي بتخلي أغلب العيلات المصري بتختار (أ).",
    "why": "",
    "alt": "المعسكر جابه للقايمة، والمدرسة اتحلّت بامتحان دور تاني."
   },
   {
    "label": "أعمل الاتنين: مذاكرة في الأتوبيس ونوم ٤ ساعات",
    "labelEn": "Do both: study on the bus, sleep four hours",
    "d": {
     "m": -10.0,
     "t": 2,
     "f": -2.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "الإرهاق المزمن في السن ده بيرفع خطر إصابة العضلات، وبيقلل فرص إنه يبان في التمرين أصلاً.",
    "why": "قلة النوم عامة من أسباب الإصابة العضلية المعروفة في الكورة، والأتوبيس والتمرين والامتحان في نفس اليوم هنا واقع معظم اللاعبين الشباب.",
    "alt": "الأتوبيس بقى مدرسة، والنوم القليل ما أثّرش على التمرين — شهرين عدّوا وإنت في القايمة."
   }
  ],
  "doc": "مفيش حالة مصرية موثقة بالاسم لشاب اختار بين الثانوية والتمرين، والموقف مبني على قواعد الاتحادات (السن والتعليم) وعلى واقع إن أغلب لاعبي الأكاديميات في مصر بيدرسوا.",
  "trig": {
   "minAge": 16,
   "maxAge": 18,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d3",
  "n": 3,
  "sec": "academy",
  "title": "أول عقد احتراف: عرض من نادي صغير، ولا تقعد في الأهلي",
  "titleEn": "First pro contract: the small club, or stay at Ahly",
  "text": "عندك ١٧ سنة. نادي في الدوري الممتاز (مش من الكبار) عارض عليك عقد ٣ سنين بـ\"مقدم\" كبير بالنسبة لعيلتك، ومكان أساسي. الأهلي عارض عقد صغير، بس هو نادي البطولات والكاميرا.",
  "textEn": "You are 17. A top-flight club (not one of the giants) has offered you a three-year deal with a big signing-on fee for your family, and a starting place. Ahly have offered a small contract, but they are the club of trophies and cameras.",
  "options": [
   {
    "label": "أمضي للنادي الصغير: فلوس ودقايق",
    "labelEn": "Sign for the small club: money and minutes",
    "out": [
     "لعب كل أسبوع، ورقمه بقى مكشوف، والأندية الكبيرة بدأت تسأل عن اسمه.",
     "He played every week, his numbers were out in the open, and bigger clubs started asking his name."
    ],
    "d": {
     "m": 60.0,
     "t": 1.0,
     "f": 0.0,
     "r": -1.0,
     "k": -1.0,
     "$": 1.5,
     "h": 1.0
    },
    "delayed": "الدقائق هي اللي بتصنع القيمة. لاعب ١٩ سنة لعب ٥٠ مباراة في الممتاز بيبقى أغلى من موهبة قعدت على دكة الأهلي سنتين. بس الطريق للأوروبي بيبقى أطول لأن الكشافة بتبص للكبار.",
    "why": "حمزة عبد الكريم قعد مع الأهلي موسمين قبل ما يمشي لبرشلونة وهو ١٨ سنة وشهر، وده أسرع مسار خروج من الأهلي في سنين. [CNN عربي](https://arabic.cnn.com/sport/article/2026/02/01/hamza-abdelkarim-al-ahly-barcelona)",
    "alt": "الدقايق جت في فريق بيغرق، والجمهور ما شافكش — والقيمة ما اتحركتش."
   },
   {
    "label": "أمضي للأهلي: مكانة وطريق أوروبي",
    "labelEn": "Sign for Ahly: standing and a route to Europe",
    "out": [
     "قعد على الدكة أغلب الموسم، والناس نسيت إنه موجود.",
     "He sat on the bench most of the season, and people forgot he was there."
    ],
    "d": {
     "m": -70.0,
     "t": -1.0,
     "f": 0.0,
     "r": 2.0,
     "k": 1.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "استحمل سنتين-تلاتة وهيدخل السوق من الباب الكبير (زي حمزة). من غير كده بيمشي معاراً أو مجاناً وهو ٢١ ومش معروف.",
    "why": "محمد شكري قعد في قطاع ناشئين الأهلي من ٢٠٠٧ لـ٢٠٢٠ (١٣ سنة)، وأول مشاركة ليه مع الفريق الأول كانت في كأس مصر في سبتمبر ٢٠٢٠، وبعدها مطلعش غير ماتش واحد في الدوري وراح إعارة لسموحة. [ويكيبيديا](https://en.wikipedia.org/wiki/Mohamed_Shokry)",
    "alt": "قعدت سنتين على الدكة، ولما جه وقت الإعارة ما كنتش جاهز."
   },
   {
    "label": "أمضي للأهلي بشرط جزائي وإعارة مضمونة",
    "labelEn": "Sign for Ahly with a release clause and a loan",
    "d": {
     "m": 30.0,
     "t": 0.0,
     "f": 0.0,
     "r": 1.0,
     "k": 1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "ده أنضج مسار: بيفضل ملك نادي كبير وبيلعب في نفس الوقت.",
    "why": "الأهلي فعلاً بيعير شبابه (أكرم توفيق قعد معاراً في الجونة موسمين، وأحمد عبد القادر في سموحة، وفي مايو ٢٠٢٦ وافق على إعارة موهبة من قطاع الناشئين للدوري البرتغالي). [تحليل كورة بلس عن سياسة الإعارة](https://koraplus.com/article/12315/%D8%A7%D9%84%D8%A3%D9%87%D9%84%D9%8A-%D8%B9%D9%84%D9%89-%D8%AE%D8%B7%D9%89-%D8%B1%D9%8A%D8%A7%D9%84-%D9%85%D8%AF%D8%B1%D9%8A%D8%AF-%D9%88%D8%AA%D8%B4%D9%8A%D9%84%D8%B3%D9%8A-%D8%A5%D8%B9%D8%A7%D8%B1%D8%A9-%D8%A7%D9%84%D8%B4%D8%A8%D8%A7%D8%A8-%D9%88-%D8%A7%D8%B3%D8%AA%D9%81%D8%A7%D8%AF%D8%A98%AF%D8%A9",
    "alt": "الشرط الجزائي اتلغى في أول تجديد، والإعارة اتأجلت — قعدت في النص."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 17,
   "maxAge": 17,
   "need": "",
   "chance": 1.0,
   "once": true,
   "where": "eg",
   "nat": [
    "EG"
   ]
  }
 },
 {
  "id": "d4",
  "n": 4,
  "sec": "academy",
  "title": "المدرب مش مقتنع بيك",
  "titleEn": "The coach is not convinced by you",
  "text": "المدرب بيدخّلك آخر ٥ دقايق، ومرة سابك على الدكة في ماتش الناشئين. قالك قدام الكل: \"إنت لسه مش جاهز\". حاسس إنك بتدفع تمن إنك مش \"من لاعبي المدرب\".",
  "textEn": "The coach brings you on for the last five minutes, and once left you on the bench in a youth match. He said it in front of everyone: \"you're not ready yet\". You feel you are paying the price for not being the coach's kind of player.",
  "options": [
   {
    "label": "أستنى بصبر وأشتغل وأنا ساكت",
    "labelEn": "Wait patiently and work quietly",
    "out": [
     "موسم تاني وهو بيتفرج من الدكة، والمدرب لسه مش شايفه.",
     "Another season watching from the bench, and the coach still doesn't see him."
    ],
    "d": {
     "m": -40.0,
     "t": 0.0,
     "f": 1.0,
     "r": 0.0,
     "k": -1.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "لو المدرب مشي، الفرصة بترجع فجأة. لو قعد، بيكمل سنة من عمره بلا دقائق، وسنة في السن ده بتفرق أكتر من سنة عند ٢٧.",
    "why": "مش معروف عندنا حالة موثقة لشاب قعد سنتين على الدكة ونجح، لكن العكس موثق كويس: اللاعبين اللي خدوا إعارة رجعوا بيلعبوا.",
    "alt": "المدرب قعد، والسنة عدّت من غير دقايق — وسنّه بقى مش في صالحه."
   },
   {
    "label": "أطلب إعارة لنادي أصغر",
    "labelEn": "Ask for a loan to a smaller club",
    "noShort": true,
    "out": [
     "رجع بلعب منتظم وثقة، والمدرب اللي كان بيقعدّه مشي خلاص.",
     "He came back playing every week and believing again, and the coach who benched him is gone."
    ],
    "d": {
     "m": 80.0,
     "t": 0.0,
     "f": 0.0,
     "r": -1.0,
     "k": 1.0,
     "$": -20.0,
     "h": 1.0
    },
    "delayed": "بيرجع ببيانات ودقائق. أكرم توفيق اتعار للجونة موسمين ورجع لعب في الأهلي، وأحمد عبد القادر اتعار لسموحة ورجع بقى أساسي. [مسيرة أكرم توفيق](https://www.masrtimes.com/393401) و[حكاية عبد القادر](https://al-ain.com/article/ahmed-abdel-kader-ahly-star)",
    "why": "",
    "alt": "النادي الصغير ما كانش محتاجه، ورجع بنفس الدقايق."
   },
   {
    "label": "أواجه المدرب قدام المدير الرياضي",
    "labelEn": "Face the coach in front of the sporting director",
    "out": [
     "الاجتماع خلص بكلام حلو، والدقايق زي ما هي.",
     "The meeting ended with kind words and the minutes stayed exactly where they were."
    ],
    "d": {
     "m": -10.0,
     "t": -2.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "لو المدرب فضل، بيتجمد. وفي الأهلي \"التجميد\" إجراء إداري معروف: كهربا اتجمد واتغرم ٢٠٠ ألف جنيه في ٢٠٢١ بسبب مشادة مع المدرب. [الوطن](https://sport.elwatannews.com/ar/1/1/825713/%d9%85%d9%88%d8%b3%d9%8a%d9%85%d8%a7%d9%86%d9%8a-%d9%8a%d8%b1%d9%81%d8%b6-%d9%85%d8%ad%d8%a7%d9%88%d9%84%d8%a7%d8%aa-%d8%a7%d9%84%d8%b5%d9%84%d8%ad-%d9%88%d9%8a%d9%88%d8%a7%d8%b5%d9%84-%d8%aa%d8%ac%d9%85%d9%8a%d8%af-%d9%83%d9%87%d8%b1%d8%a8%d8%a7-%d9%81%d9%8a-%d8%a7%d9%84%d8%a3%d9%87%d9%84%d9%8a",
    "why": "",
    "alt": "المدير الرياضي حسم لصالحه، والمدرب بقى يحسبه في القايمة."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 18,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d5",
  "n": 5,
  "sec": "academy",
  "title": "وكيل بيقول لك: أنا هطلعك أوروبا دلوقتي",
  "titleEn": "An agent says: I will get you to Europe now",
  "text": "وكيل عارض عليك \"عقد مع نادي أوروبي\" وإنت عندك ١٦ سنة. العقد فيه فلوس قليلة، ووعد بمكان في فريق تحت ١٩ بره. النادي المصري بيرفض يفوّتك.",
  "textEn": "An agent has offered you a contract with a European club at 16. The deal has little money, and a promise of a place in an under-19 side abroad. Your Egyptian club refuses to let you go.",
  "options": [
   {
    "label": "أمضي وأستنى لما أكمّل ١٨",
    "labelEn": "Sign and wait until I turn 18",
    "out": [
     "لما تم الـ18، العقد بقى صفقة حقيقية والناس عرفت اسمه.",
     "The day he turned 18 the contract became a real transfer, and people learned his name."
    ],
    "d": {
     "m": -10.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "ده المسار القانوني لمعظم اللاعبين المصريين. المادة ١٩ بتمنع الانتقال الدولي قبل ١٨، وفيها استثناءات ضيقة (نقل العيلة لسبب مش كروي، والاتحاد الأوروبي من ١٦ لـ١٨، وقاعدة ٥٠ كم) — لكن مفيش وكيل بيبني عليها، واللاعب فعلياً بيستنى الـ١٨، وبيتحول من \"وعد\" لـ\"صفقة\".",
    "why": "المادة ١٩ من لائحة FIFA. وده بالظبط اللي حصل مع حمزة عبد الكريم (١٨ سنة وشهر) لما راح برشلونة. [CNN عربي](https://arabic.cnn.com/sport/article/2026/02/01/hamza-abdelkarim-al-ahly-barcelona) و[BBC عربي](https://www.bbc.com/arabic/articles/cy59zdq7zg9o)",
    "alt": "الموعد عدّى والوكيل ما جابش حاجة، والسنة ضاعت."
   },
   {
    "label": "أفسخ مع النادي وأمشي",
    "labelEn": "Break the deal and go",
    "d": {
     "m": -60.0,
     "t": -3.0,
     "f": 0.0,
     "r": 1.0,
     "k": -1.0,
     "$": 0,
     "h": -2.0
    },
    "delayed": "الفسخ مش بيحرّرك لأوروبا قبل ١٨، ومابيدفعش فلوس للاعب في السن ده: اللي بياخده النادي، وإنت بتقعد من غير مباريات في أهم سنينك. النزاعات بتاخد شهور في فيفا، وممكن النادي يوقف قيدك كمان.",
    "why": "نادي مصر للمقاصة اتعمل ضده شكاوى من ٨ لاعبين في فيفا والاتحاد، وواحد منهم أخد حكم بـ١٨٠ ألف دولار **مع إيقاف قيد النادي**. العقوبة الحقيقية بتيجي على النادي، بس اللاعب بيقعد يستنى. [FilGoal](https://www.filgoal.com/articles/416257)",
    "alt": "النادي سابه، بس العرض الأوروبي ما كانش موجود أصلًا — قعد شهرين من غير فريق."
   },
   {
    "label": "أغيّر الوكيل وأشتغل مع وكيل النادي",
    "labelEn": "Change agent, work with the club's man",
    "d": {
     "m": 10.0,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1.0,
     "$": -10.0,
     "h": 0.0
    },
    "delayed": "بيبقى \"ابن النادي\" وسهل التصعيد، بس سوقه الخارجي بيضيق.",
    "why": "مفيش سقف معمول بيه دلوقتي: فيفا حطّت في لائحة الوكلاء سقف ١٠٪ من قيمة الصفقة، وبعدين علّقت تنفيذ اللائحة كلها في ٣٠ ديسمبر ٢٠٢٣ بعد قضايا في أوروبا. [رويترز](https://www.reuters.com/sports/soccer/fifa-suspends-new-agent-rules-worldwide-until-case-europe-settled-2023-12-30/). وفي السوق المصري الرقم المتداول للعمولة ١٠-١٥٪، وفيه أحكام محاكم على النسبة دي (محمد الشناوي اتحكم عليه بـ١.٥ مليون جنيه لوكيله القديم). [استثمارك](https://istithmark.news/%D9%85%D8%A7%D9%81%D9%8A%D8%A7-%D8%A7%D9%84%D9%88%D9%83%D9%84%D8%A7%D8%A1-%D9%81%D9%8A-%D9%85%D8%B5%D8%B1-%D9%83%D9%8A%D9%81-%D8%AA%D8%AD%D9%88%D9%91%D9%84-%D8%B3%D9%88%D9%82-%D8%A7%D9%84%D9%83/",
    "alt": "وكيل النادي طلع أوسع من اللي كان فاكره، وجابله عرض من برة."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 16,
   "where": "eg",
   "need": "agent",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d6",
  "n": 6,
  "sec": "academy",
  "title": "المدرب بيغيّر مركزك",
  "titleEn": "The coach is changing your position",
  "text": "إنت جناح. المدرب شايفك ظهير: \"إحنا محتاجين حد يرجع ويدافع، وإنت سريع\". خايف: الظهير أرقامه أقل، وقيمته في السوق أقل، وممكن يتنسى.",
  "textEn": "You are a winger. The coach sees a full-back: \"we need someone who gets back and defends, and you're quick\". You are scared: full-backs post smaller numbers, are worth less in the market, and can be forgotten.",
  "options": [
   {
    "label": "أوافق وألعب في المركز الجديد",
    "labelEn": "Accept the new position",
    "out": [
     "بقى ظهير بيلعب كل أسبوع، بس محدش بيتكلم عنه في الأخبار.",
     "He became a full-back who plays every week, and nobody talks about him on the news."
    ],
    "d": {
     "m": 50.0,
     "t": 2.0,
     "f": -1.0,
     "r": 1.0,
     "k": -1.0,
     "$": 10.0,
     "h": -1.0
    },
    "delayed": "بيضمن مسيرة أطول (الظهير بيتحاسب على التمركز والخبرة أكتر من السرعة، فمسيرته بتطول)، بس بيفقد فرصة إنه يبقى \"نجم هجوم\". لو نجح وبعدين رجع لمركزه الأصلي، بيبقى لاعب متعدد المراكز وقيمته بتزيد.",
    "why": "أكرم توفيق قال بنفسه إنه بيفضّل وسط الملعب على الظهير، بس \"في الأهلي لازم تشارك في أي مركز\" — وده نص حرفي بيوصف المعادلة. [FilGoal](https://www.filgoal.com/articles/494820 || محمد شريف، موسيماني غيّر مركزه مع الأهلي وقال بنفسه إنه طوّره — يعني التحويل أحياناً هو الطفرة. [اليوم السابع](https://www.youm7.com/story/2021/7/23/%D9%85%D9%88%D8%B3%D9%8A%D9%85%D8%A7%D9%86%D9%89-%D9%8A%D9%83%D8%B4%D9%81-%D8%AF%D9%88%D8%B1%D9%87-%D9%81%D9%89-%D8%AA%D8%BA%D9%8A%D9%8A%D8%B1-%D9%85%D8%B1%D9%83%D8%B2-%D8%B4%D8%B1%D9%8A%D9%81-%D9%85%D8%B9-%D8%A7%D9%84%D8%A3%D9%87%D9%84%D9%8A-%D9%88%D8%AA%D8%B7%D9%88%D9%8A%D8%B1/5399878)",
    "alt": "المركز الجديد ما ناسبش جسمه، والجناح اللي في دمه بان في كل ماتش."
   },
   {
    "label": "أرفض وأطلب أفضل في الجناح",
    "labelEn": "Refuse and stay a winger",
    "d": {
     "m": -40.0,
     "t": -2.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": -10.0,
     "h": 1.0
    },
    "delayed": "لو المدرب فضل، بيتجمّد. لو مشي، بيرجع لنفس النقطة.",
    "why": "الرفض بيحمي هويتك كلاعب هجومي، بس مش بيمنحك حاجة: مفيش حالة مصرية موثقة إن الرفض لوحده رجّع لاعب لتشكيلته، والخطر إنك تقعد سنة على الدكة.",
    "alt": "المدرب ما قدرش يستغنى عنه في الجناح، ورجع لمكانه."
   },
   {
    "label": "أوافق: ظهير في الماتشات الصغيرة بس",
    "labelEn": "Accept: full-back in the small games only",
    "d": {
     "m": 25.0,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1,
     "$": 5.0,
     "h": 0.0
    },
    "delayed": "حل وسط بيدي دقائق من غير ما يحرق هويته كلاعب هجومي.",
    "why": "",
    "alt": "الحل الوسط خلّى المدرب يشوفه مش جدع في المركزين، وقعد على الدكة."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 18,
   "where": "any",
   "need": "",
   "needPos": ["W"],
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d7",
  "n": 7,
  "sec": "egypt",
  "title": "المستحقات مش بتوصل",
  "titleEn": "Your wages are not arriving",
  "text": "إنت أساسي في نادي كبير. الشهر الثالث على التوالي الراتب متأخر، والنادي بيقول \"الأسبوع الجاي\". زميلك في الفريق بدأ يتكلم في التليفزيون. إنت محتاج الفلوس فعلاً: جواز، إيجار، عيلتك.",
  "textEn": "You are a starter at a big club. Third month running the wages are late, and the club says \"next week\". A teammate has started talking on TV. You need the money for real: a wedding, rent, your family.",
  "options": [
   {
    "label": "أستنى وأشتغل وأنا ساكت",
    "labelEn": "Wait and work quietly",
    "out": [
     "الفلوس اللي في الجيب بقت تساوي أقل كل سنة، والشغل الصامت محدش شافه.",
     "The money in the pocket bought less every year, and nobody saw the quiet work."
    ],
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": -40.0,
     "h": -2.0
    },
    "delayed": "الفلوس بتتجمع، بس القيمة الحقيقية بتقل مع تعويم الجنيه. لاعب كان مستحق له ١٠ ملايين جنيه في ٢٠٢٣ (كانوا حوالي ٣٢٤ ألف دولار بسعر ٣٠.٩)، بقوا في ٢٠٢٦ حوالي ١٨٥ ألف دولار بسعر ٥٤.١ — يعني ٥٧٪ من قيمتهم بالدولار، مش النص.",
    "why": "تعويم الجنيه: الدولار كان ٤٧.٧ جنيه بداية ٢٠٢٦ وبقى ٥٤.١ في ديسمبر ٢٠٢٦ (سعر البنك المركزي). [البنك المركزي المصري](https://www.cbe.org.eg/en/economic-research/statistics/exchange-rates) و[تاريخ سعر الصرف ٢٠٢٦](https://fxrates.com/history/usd-to-egp-rate/2026) || سعر ٢٠٢٣: البنك المركزي سجّل ٣٠.٨٩ جنيه للدولار آخر سبتمبر ٢٠٢٣، والخزانة الأمريكية ٣٠.٩ آخر ديسمبر ٢٠٢٣. [البنك المركزي — المركز الخارجي](https://cbe.org.eg/-/media/project/cbe/listing/research/position/external-position-83.pdf)",
    "alt": "النادي دفع المتأخرات مرة واحدة، والفلوس جت في وقت محتاجها."
   },
   {
    "label": "أشكي في اتحاد الكرة",
    "labelEn": "Complain to the federation",
    "d": {
     "m": -10.0,
     "t": -1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 20.0,
     "h": -1.0
    },
    "delayed": "الشكوى بتاخد شهور، وبتسمّم علاقته بالنادي، بس هي الطريق اللي فعلاً بيرجّع فلوس.",
    "why": "زيزو قدّم شكوى رسمية للجنة شئون اللاعبين يطالب الزمالك بـ٨٢.٥ مليون جنيه (قسط متأخر + مستحقات كأس مصر)، والنادي كان دفع ١.٨ مليون من ٣٠.٨ مليون للسنة الأخيرة. [عرب تايمز](https://www.arabtimesonline.com/news/zizo-files-complaint-against-zamalek-over-egp-82-million-in-unpaid-dues/)",
    "alt": "الشكوى قعدت في الدرج، والنادي زعل — والفلوس ما جتش."
   },
   {
    "label": "أوقف التمرين وأضرب",
    "labelEn": "Strike and stop training",
    "d": {
     "m": -25.0,
     "t": -2.0,
     "f": -1.0,
     "r": -1,
     "k": -1.0,
     "$": 0.0,
     "h": 1
    },
    "delayed": "ممكن تجيب الفلوس أسرع، بس بتخلي النادي يبيعك في أول فرصة، وبتقلل قيمة تجديدك.",
    "why": "في ديسمبر ٢٠٢٦ لاعبي الزمالك فكّروا فعلاً يمتنعوا عن التمرين بسبب المستحقات، والنادي كان بيدوّر على ٥٠ مليون جنيه عشان يسدّ. [African Football](https://african.football/zamalek-race-to-raise-egp-50m-as-players-grow-frustrated-over-unpaid-dues/) و[الوطن](https://sport.elwatannews.com/ar/1/1/1323330/",
    "alt": "الضربة جابت الفلوس في أسبوع، والنادي ما عملش حاجة."
   },
   {
    "label": "أطلب فسخ العقد من ناحيتي",
    "labelEn": "Walk out of the contract",
    "d": {
     "m": -40.0,
     "t": -3.0,
     "f": 0.0,
     "r": -1.0,
     "k": 1,
     "$": 0.0,
     "h": -1
    },
    "delayed": "أخطر خيار. في مصر النزاعات دي بتروح لمركز التحكيم الرياضي أو فيفا، وبتاخد موسم كامل.",
    "why": "",
    "alt": "الفسخ عدّى في التحكيم لصالحه، وطلع حر بفلوسه."
   }
  ],
  "doc": "",
  "trig": {
   "minApps": 22,
   "minStrength": 58,
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d8",
  "n": 8,
  "sec": "egypt",
  "title": "عرض خليجي بفلوس ٣-٤ أضعاف",
  "titleEn": "A Gulf offer at four times the money",
  "text": "عندك ٢٤ سنة، أساسي، ومحطوط في قائمة المنتخب. نادي في الخليج عارض عليك ٣ أضعاف-٤ أضعاف راتبك، وعقد ٣ سنين. وكيلك بيقول \"الفرصة دي مش هتتكرر\". المدرب بيقول \"هنا هتكبر\".",
  "textEn": "You are 24, a starter, and in the national squad. A Gulf club has offered three to four times your wage on a three-year deal. Your agent says \"this chance won't come twice\". The coach says \"you'll grow here\".",
  "options": [
   {
    "label": "آخد العرض الخليجي",
    "labelEn": "Take the Gulf offer",
    "d": {
     "m": 10.0,
     "t": -1.0,
     "f": 0.0,
     "r": -1.0,
     "k": -2.0,
     "$": 250.0,
     "h": 2.0
    },
    "delayed": "أمان مالي حقيقي لأسرته، بس الباب الأوروبي بيسدّ تقريباً نهائياً، ومكانه في المنتخب بيبقى مهدد لو مستواه نزل.",
    "why": "حمدي فتحي مشي من الأهلي للوكرة القطري في عقد ٤ مواسم، والنني بعد ١٠ سنين في أرسنال راح للجزيرة الإماراتي، وإبراهيم عادل من بيراميدز للجزيرة. [اليوم السابع](https://www.youm7.com/story/2023/7/6/%D8%B1%D8%B3%D9%85%D9%8A%D8%A7%D9%8B-%D8%AD%D9%85%D8%AF%D9%8A-%D9%81%D8%AA%D8%AD%D9%8A-%D9%8A%D9%86%D8%AA%D9%82%D9%84-%D8%A5%D9%84%D9%89-%D8%A7%D9%84%D9%88%D9%83%D8%B1%D8%A9-%D8%A7%D9%84%D9%82%D8%B7%D8%B1%D9%8A-%D8%A8%D8%B9%D9%82%D8%AF-%D9%84%D9%85%D8%AF%D8%A9-4/6233996"
   },
   {
    "label": "أفضل سنتين وأصطاد أوروبا",
    "labelEn": "Stay two years, hunt Europe",
    "out": [
     "موسمين عدّوا، والعرض الأوروبي جه متأخر وبمبلغ أقل.",
     "Two seasons passed, and the European offer came late and smaller."
    ],
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 1.0,
     "$": 30.0,
     "h": -1.0
    },
    "delayed": "لو جاله عرض أوروبي، قيمته بتتضاعف. لو مجاش، خسر ٣ سنين من دخل خليجي مش هيتكرر بنفس الأرقام.",
    "why": "محمد عبد المنعم رفض الانتقال للسعودية كذا مرة وهو في الأهلي لأنه كان عايز أوروبا، وفي الآخر راح نيس. [سبورت ٣٦٠](https://arabic.sport360.com/article/football/%d9%83%d8%b1%d8%a9-%d8%b3%d8%b9%d9%88%d8%af%d9%8a%d8%a9/1352691/%d9%85%d8%ad%d9%85%d8%af-%d8%b9%d8%a8%d8%af-%d8%a7%d9%84%d9%85%d9%86%d8%b9%d9%85-%d9%8a%d8%aa%d8%ae%d8%b0-%d9%82%d8%b1%d8%a7%d8%b1%d9%87-%d8%a8%d8%b4%d8%a3%d9%86-%d8%a7%d9%84%d8%a7%d9%86%d8%aa%d9%82"
   },
   {
    "label": "أطلب إعارة سنة للخليج",
    "labelEn": "Ask for a one-year Gulf loan",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1.0,
     "$": 150.0,
     "h": 1.0
    },
    "delayed": "نادر جداً: الأندية المصرية بتبيع أو بتمنع، والقرض للخليج مسار صعب ومش مضمون.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 24,
   "maxAge": 24,
   "needNt": true,
   "minApps": 22,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d9",
  "n": 9,
  "sec": "egypt",
  "title": "إنذار النادي: جدّد النهارده أو اتجمّد",
  "titleEn": "The club's warning: sign today or be frozen out",
  "text": "إنت داخل آخر سنة في عقدك. الإدارة عارضة تجديد بأقل من اللي طلبته، ومدير الكرة قالك بالحرف: \"مش هتمضي، مش هتلعب\". جمهور النادي بدأ يهاجمك على السوشيال ميديا.",
  "textEn": "You are in the last year of your contract. The board have offered a renewal below what you asked for, and the sporting director said it to your face: \"You won't sign, you won't play.\" The club's fans have started on you on social media.",
  "options": [
   {
    "label": "أمضي على عرض النادي",
    "labelEn": "Sign the club's offer",
    "d": {
     "m": 0.0,
     "t": 2.0,
     "f": 0.0,
     "r": 1.0,
     "k": -1.0,
     "$": 20.0,
     "h": -1.0
    },
    "delayed": "أمان. ومقدم التعاقد في مصر هو أهم رقم في العقد، وأحياناً بيبقى أكبر من الراتب السنوي.",
    "why": "الأهلي في ديسمبر ٢٠٢٦ حدّد مهلة أخيرة ليـاسر إبراهيم على تجديد موسمين مقابل ٢٥ مليون جنيه سنوياً + ١٠ ملايين حوافز. [بوابة الأهرام](https://gate.ahram.org.eg/News/6028849.aspx) — وده رقم مرجعي ممتاز لـ\"أساسي في الأهلي\"."
   },
   {
    "label": "أرفض وأمشي مجاناً",
    "labelEn": "Refuse and leave for free",
    "out": [
     "مشي حر وخد مقدم كبير، والنادي القديم لسه زعلان.",
     "He left on a free with a big signing-on fee, and the old club is still sore about it."
    ],
    "d": {
     "m": -50.0,
     "t": -3.0,
     "f": -1.0,
     "r": -1.0,
     "k": 1.0,
     "$": 30,
     "h": -2.0
    },
    "delayed": "ده أعلى مسار مالي في الكورة المصرية حالياً: تمشي حر وتاخد مقدم ضخم. زيزو عملها بالظبط: مشي من الزمالك مجاناً للأهلي بعقد ٤ سنين بقيمة ٧٠ مليون جنيه إجمالاً.",
    "why": "[الأهرام إنجليزي — انتقال زيزو](https://english.ahram.org.eg/NewsContent/6/51/547611/Sports/Egyptian-Football/Zizo-joins-Ahly-in-highprofile-free-transfer-from-.aspx) و[تفاصيل العقد](https://africasoccer.com/ahmed-mostafa-zizos-four-year-deal-with-al-ahly-is-worth-egp-70-million/)"
   },
   {
    "label": "أوافق بشرط جزائي منخفض",
    "labelEn": "Sign with a low release clause",
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1,
     "$": -5,
     "h": 1.0
    },
    "delayed": "بيسهّل خروجه لو جه عرض أوروبي، بس الأندية المصرية بترفض البند ده في الغالب، والموافقة عليه مربوطة بقوة وكيلك.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "maxYears": 1,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d10",
  "n": 10,
  "sec": "egypt",
  "title": "أول قمة في مسيرتك",
  "titleEn": "Your first derby",
  "text": "عندك ١٩ سنة. المدرب بيقول لك إنك هتلعب أساسي في القمة. أول مرة تحس إن الماتش مش ماتش. الشارع كله بيسألك، وأخوك الصغير بيصورك.",
  "textEn": "You are 19. The coach tells you that you start the derby. For the first time the match doesn't feel like a match. The whole street asks you about it, and your little brother films you.",
  "options": [
   {
    "label": "ألعب طبيعي وآخد المخاطرة",
    "labelEn": "Play my game, take the risk",
    "out": [
     "الماتش عدّى، والغلطة فضلت في دماغ الناس سنين.",
     "The match passed, and the mistake stayed in people's heads for years."
    ],
    "variants": [
     {
      "w": 6,
      "d": {
       "m": 0,
       "t": -1,
       "f": -2,
       "r": -1,
       "k": 0,
       "$": 0,
       "h": -2
      },
      "out": [
       "الماتش عدّى، والغلطة فضلت في دماغ الناس سنين.",
       "The match passed, and the mistake stayed in people's heads for years."
      ]
     },
     {
      "w": 4,
      "d": {
       "m": 0,
       "t": 2,
       "f": -2,
       "r": 2,
       "k": 1,
       "$": 0,
       "h": 1
      },
      "out": [
       "الماتش عدّى والمخاطرة طلعت صح: الجمهور شافه لاعب بيلعب بجرأة.",
       "The gamble came off: the crowd saw a player who plays without fear."
      ]
     }
    ],
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": -2.0,
     "r": 2.0,
     "k": 1.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "ماتش قمة كويس بيغيّر مسار اللاعب في مصر أكتر من ١٠ ماتشات عادية. والغلطة فيه بتتحفظ عليه سنين.",
    "why": "القمة مش ماتش عادي في مصر: توصيفها في الإعلام العالمي إنها \"أعنف ديربي في العالم\"، ووصلت في ٢٠١٢ لكارثة بورسعيد اللي مات فيها ٧٤ (٧٢ من مشجعي الأهلي، وواحد من المصري، وشرطي)، وبعدها اتمنع الجمهور من المدرجات لحد ٢٠١٨ ورجع بالتدريج. [الغارديان](https://www.theguardian.com/football/2008/jul/18/alahly.zamalek) و[BBC](https://www.bbc.com/sport/football/45185133"
   },
   {
    "label": "ألعب متحفظ",
    "labelEn": "Play it safe",
    "d": {
     "m": 0.0,
     "t": -1.0,
     "f": 0.0,
     "r": -1.0,
     "k": -1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "بيفضل في القائمة، بس ما بياخدش مكانة نجم.",
    "why": ""
   },
   {
    "label": "أقول للمدرب إني مش جاهز",
    "labelEn": "Tell the coach I'm not ready",
    "d": {
     "m": -100.0,
     "t": -1.0,
     "f": 1.0,
     "r": -2.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "صدق بيحمي اللاعب من انهيار، بس بيدّي انطباع إنه \"مش راجل ماتشات كبيرة\" — وده لازق في مصر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 19,
   "where": "eg",
   "need": "",
   "chance": 0.5,
   "once": true
  }
 },
 {
  "id": "d11",
  "n": 11,
  "sec": "egypt",
  "title": "نقد إعلامي بعد غلطة",
  "titleEn": "The media after your mistake",
  "text": "غلطت غلطة جابت هدف. برنامج كورة اتكلم عنك ٢٠ دقيقة، والكومنتات فيها كلام عن أهلك. بكرة في التمرين.",
  "textEn": "You made the mistake that cost a goal. A football show spent 20 minutes on it, and the comments went after your family. Tomorrow there is training.",
  "options": [
   {
    "label": "أسكت وأشتغل",
    "labelEn": "Stay quiet and work",
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "لو أدى في الماتش الجاي، النقد بيتحول لمدح في أسبوعين. لو غلط تاني، بيتحول لـ\"حالة نفسية\" وده أوسخ تصنيف في الكورة المصرية.",
    "why": "",
    "alt": "الغلطة التانية خلّت الكلام يتضاعف، والتصنيف اللي كان خايف منه لزق فيه."
   },
   {
    "label": "أرد في التليفزيون",
    "labelEn": "Answer on TV",
    "d": {
     "m": 0.0,
     "t": -1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "الردود بتفتح جبهات. وهنا، اللاعب اللي بيرد كتير بيتحسب \"مش مركز\".",
    "why": "لاعبين كبار صرّحوا إنهم اتأثروا بالنقد بشكل كبير، وواحد من أشهر الأمثلة في الزمالك (شيكابالا) اتكلم عنه زمايله كأكتر لاعب اتأثر بالضغط النفسي. [مصراوي](https://www.masrawy.com/sports/sports_news/details/2024/7/13/2611175/-%D9%8A%D8%B9%D9%8A%D8%B4-%D8%B9%D9%84%D9%89-%D9%87%D8%B0%D8%A7-%D8%A7%D9%84%D8",
    "alt": "الرد وضّح الصورة، والصحافة مشيت معاه."
   },
   {
    "label": "أروح لمعدّ ذهني",
    "labelEn": "See a mental coach",
    "out": [
     "بقى ينام قبل الماتشات، والجمهور بقى بيفرق معاه أقل.",
     "He sleeps before matches now, and the crowd matters less."
    ],
    "d": {
     "m": 5.0,
     "t": 0.0,
     "f": 1.0,
     "r": 0.0,
     "k": 0.0,
     "$": -2.0,
     "h": 2.0
    },
    "delayed": "بيبني مقاومة للضغط على المدى الطويل. وفيه حديث متزايد في مصر عن الضغط الجماهيري على لاعبي القطبين تحديداً. [المصري اليوم](https://www.almasryalyoum.com/news/details/3174723)",
    "why": "",
    "alt": "المعدّ الذهني ما غيّرش حاجة، والفلوس راحت."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 0.5,
   "once": true
  }
 },
 {
  "id": "d12",
  "n": 12,
  "sec": "egypt",
  "title": "الجمهور قلب عليك",
  "titleEn": "The fans have turned on you",
  "text": "بقيت \"بطل خسارة\" عند الجمهور. كل ماتش بيصفقوا لزميلك ويصفّروا عليك إنت. مراتك بتقرا الكومنتات.",
  "textEn": "You became the crowd's scapegoat. Every match they clap your teammate and whistle at you. Your wife reads the comments.",
  "options": [
   {
    "label": "أكمّل وأكسبهم بالأداء",
    "labelEn": "Win them back with my play",
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "الجمهور المصري بيسامح اللي بيجتهد، بس مش بيسامح اللي بيبان \"مش مهتم\".",
    "why": "",
    "alt": "الأداء ما جاش، والجمهور قفل معاه أكتر."
   },
   {
    "label": "أطلب إعارة",
    "labelEn": "Ask for a loan",
    "d": {
     "m": 40.0,
     "t": 0.0,
     "f": 0.0,
     "r": -1.0,
     "k": -1.0,
     "$": -15.0,
     "h": 1.0
    },
    "delayed": "الخروج بيهدّي، بس الرجوع لنفس النادي بعد كده بيبقى صعب.",
    "why": "",
    "alt": "الخروج ريّحه، ورجع لنفس الجمهور اللي كان بيحبه."
   },
   {
    "label": "أعمل وقفة مع الجمهور",
    "labelEn": "Make a stand with the fans",
    "d": {
     "m": 0.0,
     "t": -1.0,
     "f": 0.0,
     "r": 2.0,
     "k": 1.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "عالي المخاطر عالي المكسب. وده هنا بيقسّم الجمهور لنصين وبيخلق \"أزمة\" إعلامية كاملة.",
    "why": "",
    "alt": "الوقفة قلبت عليه، والجمهور بقى بيستهجن كل ماتش."
   }
  ],
  "doc": "الضغط الجماهيري على لاعبي القطبين متداول بشكل كبير في الإعلام المصري (وتقارير بتتكلم عن ضغط نفسي على لاعبي الأهلي والزمالك تحديداً)، لكن مفيش حالة موثقة بأرقام لانخفاض أداء لاعب بسبب الجمهور. خُدها كـ\"متداول بقوة\" مش كحقيقة مقاسة.",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "married",
   "chance": 0.5,
   "once": true
  }
 },
 {
  "id": "d13",
  "n": 13,
  "sec": "egypt",
  "title": "رمضان: تصوم وتتمرن، ولا تفطر في يوم الماتش؟",
  "titleEn": "Ramadan: fast and train, or break it on match days?",
  "text": "الشهر الكريم جاي في نص الموسم. التمرين الساعة ٥ عصراً، والماتشات الساعة ٨ مساءً. الصيام قرارك إنت، بس اللي بيقرر مكانك في التشكيل هو جسمك. المدرب الأجنبي بيسألك: \"إنت هتصوم؟\"",
  "textEn": "Ramadan falls mid-season. Training is at five in the afternoon and matches at eight at night. Fasting is your call, but what decides your place in the team is your body. The foreign coach asks you: \"are you going to fast?\"",
  "options": [
   {
    "label": "أصوم كل يوم وأتمرن",
    "labelEn": "Fast every day and train",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": -2.0,
     "r": 2.0,
     "k": 0.0,
     "$": 0.0,
     "h": 2.0
    },
    "delayed": "أداء متذبذب في الشهر، وبعد العيد بيرجع لمستواه. مفيش خسارة دائمة.",
    "why": "المراجعات المنهجية بتلاقي تأثير سلبي على أداء السرعة المتقطعة والتحمل في الصيام، وإن كان التأثير متفاوت حسب التوقيت والتغذية. [مراجعة منهجية ٢٠٢١](https://pubmed.ncbi.nlm.nih.gov/34757593/) و[دراسة على فرق جزائرية — BJSM](https://bjsm.bmj.com/content/41/6/398.full) و[دراسة الدوري القطري ٢٠٢٥](https:",
    "alt": "الصيام ما أثّرش على أدائه، والشهر عدّى وإنت في القايمة."
   },
   {
    "label": "أفطر في أيام الماتشات بس",
    "labelEn": "Break the fast on match days only",
    "out": [
     "لعب كويس، والسوشيال ميديا فتحت عليه كلام مش عن الكورة.",
     "He played well, and social media opened a conversation that wasn't about football."
    ],
    "d": {
     "m": 5.0,
     "t": 1.0,
     "f": 1.0,
     "r": -1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "حل شائع عند المحترفين، وبيفتح عليه كلام ديني على السوشيال ميديا. في ٢٠١٨ صلاح اتعرض لهجوم من داعية كويتي بسبب موضوع الفطر قبل نهائي دوري الأبطال. [سكاي نيوز](https://news.sky.com/story/god-and-not-sergio-ramos-was-behind-mo-salah-injury-preacher-says-11390496)",
    "why": "",
    "alt": "الكلام الديني كبر أكتر من المتوقع، والنادي طلب منه توضيح."
   },
   {
    "label": "أفطر الشهر كله",
    "labelEn": "Skip the fast all month",
    "d": {
     "m": 8.0,
     "t": 1.0,
     "f": 1.0,
     "r": -3.0,
     "k": 0.0,
     "$": 0.0,
     "h": -3.0
    },
    "delayed": "مستواه أحسن، بس صورته عند الجمهور المصري بتتكسر، وممكن يخسر تعاطف الناس للأبد.",
    "why": "",
    "alt": "المستوى طلع، والموضوع ما اتكلمش فيه حد بره السوشيال."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true,
   "nat": [
    "EG"
   ]
  }
 },
 {
  "id": "d14",
  "n": 14,
  "sec": "egypt",
  "title": "الرباط الصليبي: عملية دلوقتي ولا تأجيل؟",
  "titleEn": "The cruciate: surgery now, or later?",
  "text": "الركبة فرقعت في ماتش. الدكتور قال: \"الرباط اتقطع جزئي، ومحتاج إما عملية أو راحة طويلة\". إنت في أفضل موسم في حياتك، وفيه عرض خارجي على الطريق. وكيلك بيقول \"استنى، خد حقن وهتلعب\".",
  "textEn": "The knee went in a match. The doctor said \"cruciate, it needs surgery\". You are in the best season of your life, and a move abroad is on the way. Your agent says \"wait, take injections and play\".",
  "options": [
   {
    "label": "أعمل العملية فوراً",
    "labelEn": "Have surgery now",
    "out": [
     "رجع بعد شهور، والركبة استحملت، بس مستواه خد وقت.",
     "He came back months later, the knee held, and his level took its time."
    ],
    "d": {
     "m": -100.0,
     "t": 0.0,
     "f": 3.0,
     "r": 1.0,
     "k": -1.0,
     "$": -20.0,
     "h": -2.0
    },
    "delayed": "٦٥٪ بس من اللي بيعملوا العملية بيفضلوا على نفس المستوى بعد ٣ سنين. يعني في ثلث احتمال حقيقي إنه مايرجعش زي الأول.",
    "why": "متوسط الغياب ٦.٦ شهر للتمرين و٧.٤ شهر للمباريات، و٤٪ تمزق تاني قبل الرجوع. [BJSM — ١٥ سنة، ٧٨ نادي](https://bjsm.bmj.com/content/50/12/744)",
    "alt": "رجع أقوى من الأول، والركبة مسكت عشر سنين."
   },
   {
    "label": "أكمّل الموسم بالحقن",
    "labelEn": "Play on with injections",
    "out": [
     "كمّل الموسم، وبعدها الركبة خدت سنتين مش سنة.",
     "He finished the season, and the knee took two years instead of one."
    ],
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": -3.0,
     "r": 1.0,
     "k": 1.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "أسوأ مسار طبي. ممكن يخسره موسمين بدل موسم، وممكن ينهي مسيرته. وده بيحصل فعلاً هنا: مروان عطية لعب ٩ شهور بحقن مسكنة وأجّل العملية لحد بعد كأس العالم. [تليجراف مصر](https://www.egypttelegraph.com/article/151005/%D9%85%D8%B1%D9%88%D8%A7%D9%86-%D8%B9%D8%B7%D9%8A%D8%A9-%D9%84%D8%B9%D8%A8%D8%AA-9-%D8%A3%D8%B4%D9%87%D8%B1-%D8%A8%D8%AD%D9%82%D9%86-%D9%85%D8%B3%D9%83%D9%86%D8%A9)",
    "why": "",
    "alt": "الحقن عدّت الموسم، والركبة استحملت — بس الحساب جاي."
   },
   {
    "label": "أعمل العملية وأشيل الغضروف",
    "labelEn": "Surgery and trim the cartilage",
    "out": [
     "رجع أسرع، وبعد التلاتين بقى بيحس بالمفصل كل شتا.",
     "He came back quicker, and after thirty he feels the joint every winter."
    ],
    "d": {
     "m": -100.0,
     "t": 0.0,
     "f": -1.0,
     "r": 0.0,
     "k": -1.0,
     "$": -15.0,
     "h": -1.0
    },
    "delayed": "مش بيرجّع أسرع من عملية الرباط، لأنه مش بديل عنها: الرباط ليه وقته، والغضروف اللي بيتشال بيدفع تمنه المفصل بعد الـ٣٠.",
    "why": "",
    "alt": "الغضروف ما أثّرش، ورجع في وقته."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "d15",
  "n": 15,
  "sec": "egypt",
  "title": "زميلك اتصاب، والمكان فضي",
  "titleEn": "Your teammate is injured and the spot is open",
  "text": "المهاجم الأساسي اتصاب ٦ ماتشات. المدرب بيقول لك: \"إنت رقم واحد دلوقتي\". الفرصة اللي كنت بتحلم بيها جت بسبب حزن حد تاني.",
  "textEn": "The first-choice striker is out for six matches. The coach tells you: \"you're number one now\". The chance you dreamed of came from someone else's grief.",
  "options": [
   {
    "label": "آخد الفرصة وأشتغل عليها",
    "labelEn": "Take the chance and work for it",
    "d": {
     "m": 80.0,
     "t": 2.0,
     "f": -2.0,
     "r": 1.0,
     "k": 2.0,
     "$": 10.0,
     "h": 1.0
    },
    "delayed": "لو سجل، بيبقى أساسي حتى بعد رجوع المصاب. غير كده بيرجع للدكة وبيبقى عنده سمعة \"اللي جاتله فرصة وضيّعها\".",
    "why": "الأهلي جهّز كهربا للعب أساسي بعد ما اتأكد غياب وسام أبو علي ٦ مباريات في يونيو ٢٠٢٤، وفي نوفمبر ٢٠٢٥ كان حمزة عبد الكريم \"قريب من الفرصة\" بسبب غياب أبو علي. [الوطن](https://sport.elwatannews.com/ar/1/1/1135636/%d9%81%d8%b1%d8%b5%d8%a9-%d8%a7%d9%84%d8%b9%d9%85%d8%b1-%d9%84%d9%83%d9%87%d8%b1%d8%a8%d8%a7-%d9%81%d9%8a-%d8%a7%d9%84%d8%a3%d9%87%d9%84%d9%8a-%d9%88%d8%b3%d8%a7%d9%85-%d8%a3%d8%a8%d9%88%d8%b9%d9%84%d9%8a-%d9%8a%d8%ba%d9%8a%d8%a8-6-%d9%85%d8%a8%d8%a7%d8%b1%d9%8a%d8%a7%d8%aa-%d9%84%d9%84%d8%a5%d8%b5%d8%a7%d8%a8%d8%a9-%d8%ae%d8%a7%d8%b5"
   },
   {
    "label": "أطلب من المدرب يغيّر الخطة",
    "labelEn": "Ask the coach to change the shape",
    "d": {
     "m": 40.0,
     "t": -1.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": 5.0,
     "h": 1.0
    },
    "delayed": "المدرب بيتضايق، والفرصة بتبقى أقصر. بس لو نجحت الخطة، بيبقى هو محورها.",
    "why": ""
   },
   {
    "label": "أستنى وأقول أنا بديل",
    "labelEn": "Wait, and say I am a sub",
    "d": {
     "m": 10.0,
     "t": -1.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "اللاعب اللي بيقول كده في مصر بيبقى \"لاعب كويس بس مش بتاع أساسي\" للأبد.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "maxApps": 20,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d16",
  "n": 16,
  "sec": "egypt",
  "title": "النادي رافض يسيبك تحترف",
  "titleEn": "The club will not let you go pro",
  "text": "عرض أوروبي حقيقي وصل. الإدارة قالت \"مش هيمشي دلوقتي، إحنا في نص الموسم\". حاسس إنك مسجون في النادي اللي طلّعك.",
  "textEn": "A real European offer came in. The board said \"you're not leaving now, we're mid-season\". You feel locked in the place that made you.",
  "options": [
   {
    "label": "أقعد وأحترم قرار النادي",
    "labelEn": "Stay and respect the club",
    "d": {
     "m": 0.0,
     "t": 2.0,
     "f": 0.0,
     "r": 1.0,
     "k": -1.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "لو العرض رجع تاني، بيروح بعلاقة كويسة. وإن مارجعش، بيبقى ضيّع سنة من أحلامه.",
    "why": "الأهلي رفض رحيل محمد عبد المنعم للسعودية في ٢٠٢٣ بقرار من المدرب، واللاعب قعد بعدها مواسم لحد ما مشي لنيس. [المصري اليوم](https://www.almasryalyoum.com/news/details/2961705)",
    "alt": "العرض رجع بعد سنة وبفلوس أكتر، والنادي ما وقفش في طريقه."
   },
   {
    "label": "أعمل مشكلة إعلامية",
    "labelEn": "Go public and make noise",
    "d": {
     "m": -30.0,
     "t": -2.0,
     "f": 0.0,
     "r": 1.0,
     "k": 1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "النادي بيسيب اللاعب في الغالب، بس بيدفع تمن نفسي في العلاقة مع الجمهور.",
    "why": "",
    "alt": "الضجة خلّت النادي يقفل الباب خالص، وقعد موسمين."
   },
   {
    "label": "أوقّع عقد بشرط جزائي واضح",
    "labelEn": "Sign with a clear release clause",
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": -1,
     "k": 1.0,
     "$": 20.0,
     "h": 1.0
    },
    "delayed": "ده الحل الحقيقي اللي الوكلاء بتحاول تعمله، وهو نادر في مصر لكنه موجود.",
    "why": "",
    "alt": "الشرط اتحط، بس الرقم كان عالي لدرجة إن محدش دفع."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d17",
  "n": 17,
  "sec": "egypt",
  "title": "تلعب مصاب: حقنة ولا راحة؟",
  "titleEn": "Play injured: injection or rest?",
  "text": "كاحلك بيوجع. الدكتور بيقول \"التهاب، محتاج ٣ أسابيع راحة\". المدرب بيقول \"عندنا ماتش مهم الأسبوع الجاي\". النادي عارض عليك حقنة كورتيزون عشان تلعب.",
  "textEn": "Your ankle hurts. The doctor says inflammation and 3 weeks off. The coach says there is a big game next week. The club offers a cortisone injection so you can play.",
  "options": [
   {
    "label": "آخد الحقنة وألعب",
    "labelEn": "Take the injection and play",
    "out": [
     "لعب وهو مصاب، والإصابة الحادة بقت مزمنة.",
     "He played hurt, and the sharp injury turned chronic."
    ],
    "d": {
     "m": 0.0,
     "t": 2.0,
     "f": -2.0,
     "r": 1.0,
     "k": 0.0,
     "$": 5.0,
     "h": -1.0
    },
    "delayed": "الحقن المتكرر بيحوّل الإصابة الحادة لمزمنة. وده نمط مش استثناء هنا: عماد متعب قال إنه لعب موسم كامل بمسكنات ورجله فيها مسمار، وحازم إمام أخد كورتيزون ليلعب ماتش السنغال. [الوطن — متعب](https://www.elwatannews.com/news/details/3981406) و[المصري اليوم — حازم إمام](https://www.almasryalyoum.com/news/details/574828)",
    "why": "",
    "alt": "الحقنة عدّت الماتش، والرجل ما اشتكتش تاني."
   },
   {
    "label": "أقول للمدرب إني مش قادر",
    "labelEn": "Tell the coach I can't",
    "d": {
     "m": -30.0,
     "t": -1.0,
     "f": 2.0,
     "r": -1.0,
     "k": 0.0,
     "$": -5.0,
     "h": 1.0
    },
    "delayed": "بيحمي جسده، بس في مصر بيدّي انطباع \"مش بيحب النادي\".",
    "why": "",
    "alt": "المدرب تفهّم، وطلع إن الإصابة كانت هتطول لو لعب."
   },
   {
    "label": "ألعب مصاب وأسكت",
    "labelEn": "Play hurt and say nothing",
    "out": [
     "لعب وهو بيكدب على نفسه، والنادي اكتشف إنه كان عارف.",
     "He played while lying to himself, and the club found out he knew."
    ],
    "d": {
     "m": 0.0,
     "t": 2,
     "f": -3.0,
     "r": 2,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "أخطر خيار. النادي بيسأل الطبيب، وفي الأهلي حصل تحقيق في واقعة حقن لاعب بمسكنات عشان يلعب وهو لسه ما شفيش. [المصري اليوم](https://sports.almasryalyoum.com/2020/08/19/%D9%84%D8%AC%D9%86%D8%A9-%D8%A7%D9%84%D8%AA%D8%AE%D8%B7%D9%8A%D8%B7-%D8%A8%D8%A7%D9%84%D8%A3%D9%87%D9%84%D9%8A-%D8%AA%D8%AF%D8%B1%D8%B3-%D9%81%D8%AA%D8%AD-%D8%AA%D8%AD%D9%82%D9%8A%D9%82-%D9%81%D9%8A/)",
    "why": "",
    "alt": "لعب مصاب والشهر عدّى، والطبيب قال إن الحاجة اتظبطت."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d18",
  "n": 18,
  "sec": "egypt",
  "title": "العقوبة: غرامة وإيقاف",
  "titleEn": "The punishment: a fine and a ban",
  "text": "اتخانقت مع المدرب بعد ماتش، أو عملت حاجة على السوشيال. الإدارة قررت: غرامة كبيرة + استبعاد من التدريبات.",
  "textEn": "You rowed with the coach after a match, or did something on social media. The board decided: a big fine plus training away from the group.",
  "options": [
   {
    "label": "أعتذر وأتقبل العقوبة",
    "labelEn": "Apologise and take the ban",
    "d": {
     "m": -20.0,
     "t": 1.0,
     "f": -1.0,
     "r": 1.0,
     "k": 0.0,
     "$": -5.0,
     "h": -1.0
    },
    "delayed": "بيرجع أسرع. الأندية المصرية بتحب اللي \"بيرجع لرشده\".",
    "why": "",
    "alt": "الاعتذار ما غيّرش حاجة، والعقوبة فضلت."
   },
   {
    "label": "أطلب جلسة مع مجلس الإدارة",
    "labelEn": "Ask to face the board",
    "d": {
     "m": -35.0,
     "t": -2.0,
     "f": -1.0,
     "r": 1.0,
     "k": 0.0,
     "$": -8.0,
     "h": 1.0
    },
    "delayed": "ممكن تترفع الغرامة، بس بيتحسب \"لاعب مشاكل\" في كل تجديد بعد كده.",
    "why": "كهربا اتغرم مليون جنيه في أكتوبر ٢٠٢٤ بعد أزمة في معسكر الأهلي قبل السوبر المصري، والمبلغ اتخصم من مستحقاته. [مصراوي](https://www.masrawy.com/sports/sports_news/details/2024/10/21/2661424/-%D9%85%D8%A7%D8%B0%D8%A7-%D9%81%D8%B9%D9%84-%D8%AA%D9%81%D8%A7%D8%B5%D9%8A%D9%84-%D8%AE%D8%B1%D9%88%D8%AC-%D9%83%D9%87%D8%B1%D8%A8%D8%A7-%D9%85%D9%86-%D9%85%D8%B9%D8%B3%D9%83%D8%B1-%D8%A7%D9%84%D8%A3%D9%87%D9%84%D9%8A-%D9%88%D8%AA%D8%BA%D8%B1%D9%8A%D9%85%D9%87-%D9%85%D9%84%D9%8A%D9%88%D9%86-%D8%AC%D9%86%D9%8A%D9%87)",
    "alt": "الإدارة رفعت الغرامة، وسمعة اللاعب المشاكل لزقت."
   },
   {
    "label": "أطلب الرحيل",
    "labelEn": "Ask to leave",
    "d": {
     "m": -60.0,
     "t": -3.0,
     "f": 0.0,
     "r": -1.0,
     "k": -1.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "بيسرّع الخروج، وبينهي علاقة النادي بيه.",
    "why": "",
    "alt": "النادي سابه على طول، والسوق كان مستنيه."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d19",
  "n": 19,
  "sec": "egypt",
  "title": "عرض الانتقال للغريم",
  "titleEn": "The rival's offer",
  "text": "عقدك مع ناديك خلص. النادي الغريم (الأهلي لو إنت زملكاوي أو العكس) عارض عليك ضعف الراتب، وجمهور ناديك الأصلي بيقول \"خاين\" قبل ما توقّع.",
  "textEn": "You are free. The rival club (Zamalek if you're Ahly, and the other way round) have offered double the wage. Your own fans are calling you a traitor before you have signed.",
  "options": [
   {
    "label": "أمضي للغريم",
    "labelEn": "Sign for the rival",
    "d": {
     "m": 20.0,
     "t": 1.0,
     "f": 0.0,
     "r": -2.0,
     "k": 1.0,
     "$": 100.0,
     "h": -1.0
    },
    "delayed": "أعلى دخل في مسيرته المحلية، وأكبر ضغط نفسي. أول ماتش ضد ناديه القديم بيبقى أهم ماتش في السنة، والغلط فيه بيفضل معاه.",
    "why": "زيزو مشي من الزمالك للأهلي في صفقة انتقال حر في يونيو ٢٠٢٥ بعد انتهاء عقده، وده اتوصف كأكثر انتقال مثير للجدل في الكورة المصرية الحديثة. [الأهرام إنجليزي](https://english.ahram.org.eg/NewsContent/6/51/547611/Sports/Egyptian-Football/Zizo-joins-Ahly-in-highprofile-free-transfer-from-.aspx) و[الخليج]("
   },
   {
    "label": "أسيب مصر وأروح الخليج",
    "labelEn": "Leave Egypt for the Gulf",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1.0,
     "$": 150.0,
     "h": 1.0
    },
    "delayed": "بيهرب من الحرب الأهلية الجماهيرية، بس بيخسر مكانته في الكورة المصرية.",
    "why": ""
   },
   {
    "label": "أجدّد مع ناديي بعقد أعلى",
    "labelEn": "Re-sign for more money",
    "d": {
     "m": 0.0,
     "t": 2.0,
     "f": 0.0,
     "r": 3.0,
     "k": -1,
     "$": 50.0,
     "h": 1.0
    },
    "delayed": "بيبقى \"ابن النادي\" للأبد، وده رأس مال حقيقي بعد الاعتزال (تدريب، إدارة، إعلانات).",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 16,
   "maxAge": 34,
   "where": "eg",
   "need": "",
   "chance": 1.0,
   "once": true,
   "clubs": [
    "الأهلي",
    "الزمالك"
   ],
   "nat": [
    "EG"
   ]
  }
 },
 {
  "id": "d20",
  "n": 20,
  "sec": "abroad",
  "title": "أول انتقال لأوروبا: اللغة",
  "titleEn": "Your first move to Europe: the language",
  "text": "عندك ١٩-٢٠ سنة، واصل أول عقد أوروبي. في أول تمرين المدرب بيشرح خطة ٢٠ دقيقة، وإنت مش فاهم كلمة. الزمايل بيضحكوا. رجعت البيت ومفيش حد بيتكلم عربي.",
  "textEn": "You are 19 or 20 and have just signed your first European contract. At the first session the coach explains the plan for twenty minutes and you do not understand a word. The teammates laugh. You go home and nobody speaks Arabic.",
  "options": [
   {
    "label": "آخد دروس لغة ٤ أيام في الأسبوع",
    "labelEn": "Take language lessons four days a week",
    "d": {
     "m": -20.0,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": 1.0,
     "$": -3.0,
     "h": 1.0
    },
    "delayed": "من الشهر السابع بيبقى داخل الفريق فعلاً، وده الفرق بين مسيرة ومغامرة فاشلة.",
    "why": "صلاح قال بنفسه إنه عانى كتير في سويسرا وهو ١٩ سنة بسبب حاجز اللغة، وكان بيتكلم عربي بس. [دار الهلال — ندوة الشارقة ٢٠٢٤](https://darelhilal.com/News/2702857.aspx) و[المصري اليوم](https://www.almasryalyoum.com/news/details/1233499)"
   },
   {
    "label": "أعتمد على المترجم وأشتغل على الكورة بس",
    "labelEn": "Rely on the interpreter and just play",
    "d": {
     "m": -35.0,
     "t": -1.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "ممكن ينجح لو موهبته خارقة، بس في الغالب بيفضل \"الغريب\" في أوضة اللبس لسنتين.",
    "why": ""
   },
   {
    "label": "أسيب النادي وأرجع مصر بعد ٦ شهور",
    "labelEn": "Leave the club and go back to Egypt after six months",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": -1.0,
     "k": -2.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "الرجوع سهل، بس الباب الأوروبي بيقفل تقريباً للأبد في السن ده.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 20,
   "where": "abroad",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d21",
  "n": 21,
  "sec": "abroad",
  "title": "أول شتا",
  "titleEn": "Your first winter",
  "text": "الحرارة ٢ تحت الصفر. إنت لابس ٣ هدوم في التمرين، ومش بتتحرك زي الناس. الشمس بتغيب الساعة ٤. والتمرين في نفس ميعاد صلاة العشاء.",
  "textEn": "Two degrees below zero. You wear three layers to training and cannot move like the others. The sun sets at four. And training lands at the same time as Isha.",
  "options": [
   {
    "label": "أكمّل وأظبّط روتيني: طبقات، فيتامين د، نوم",
    "labelEn": "Adapt: layers, vitamin D, a sleep routine",
    "out": [
     "الشتا التاني عدّى عادي، والجسم اتطبّع.",
     "The second winter passed like nothing, and his body adjusted."
    ],
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 1.0,
     "r": 0.0,
     "k": 0.0,
     "$": -1.0,
     "h": 0.0
    },
    "delayed": "الشتا الأول بيعدّي، والتاني بيبقى عادي. اللي بيعدي السنة الأولى بيعدي ٨٠٪ من مشكلة التأقلم.",
    "why": "الأبحاث على اللاعبين الأفارقة في أوروبا بتوصف الشتا والعزلة والطعام كأول صدمات الانتقال، وبتعتبر السنة الأولى هي الفلتر. [دراسة — لاعبان من غرب أفريقيا في ألمانيا](https://www.tandfonline.com/doi/full/10.1080/17430437.2022.2159814)"
   },
   {
    "label": "أقعد في البيت وألعب بلايستيشن بعد التمرين",
    "labelEn": "Sit at home and play PlayStation after training",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": -1.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "اللياقة بتبوظ، والمدرب بيلاحظ. اللاعب بيبقى \"اللي مش مهتم\".",
    "why": ""
   },
   {
    "label": "أطلب من النادي يجيب عيلتي",
    "labelEn": "Ask the club to bring my family",
    "d": {
     "m": 5.0,
     "t": 0.0,
     "f": 1.0,
     "r": 0.0,
     "k": 0.0,
     "$": -10.0,
     "h": 2.0
    },
    "delayed": "أسرع استقرار نفسي. أندية كتير بتساعد في ده للاعبين الأجانب.",
    "why": ""
   }
  ],
  "doc": "مفيش حالة مصرية موثقة بتتكلم عن الشتا الأول بالاسم. التوثيق هنا أوروبي/أكاديمي (دراسات التأقلم على اللاعبين الأفارقة)، والقاعدة اللي بنيت عليها التقدير هي إن السنة الأولى هي الفلتر.",
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "europe",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d22",
  "n": 22,
  "sec": "abroad",
  "title": "الوحدة",
  "titleEn": "Loneliness",
  "text": "إنت لوحدك في شقة. الفريق بيتمرن الصبح وبعدها كل واحد بيروح بيته. عندك ٢٠ سنة، وأمك بتتصل كل يوم. بدأت تنام متأخر وتاكل غلط.",
  "textEn": "You are alone in a flat. The team trains in the morning and then everyone goes home. You are 20 and your mother calls every day. You have started sleeping late and eating badly.",
  "options": [
   {
    "label": "أبني دايرة: مسجد، عيلة مصرية، صديق من الفريق",
    "labelEn": "Build a circle: a mosque, an Egyptian family, a teammate",
    "d": {
     "m": 0.0,
     "t": -1.0,
     "f": 1.0,
     "r": 0.0,
     "k": 0.0,
     "$": -1.0,
     "h": 2.0
    },
    "delayed": "الاستقرار النفسي بيرفع الأداء مش العكس. اللي بيعرف يعمل ده بيكمل، واللي مابيعرفش بيرجع.",
    "why": ""
   },
   {
    "label": "أستنى العيلة تيجي في الصيف",
    "labelEn": "Wait for the family to come in summer",
    "d": {
     "m": -10.0,
     "t": 0.0,
     "f": -1.0,
     "r": 0.0,
     "k": 0.0,
     "$": 5,
     "h": -1.0
    },
    "delayed": "سنة ضايعة في التطور.",
    "why": ""
   },
   {
    "label": "أطلب إعارة لنادي أقرب لمصر",
    "labelEn": "Ask for a loan closer to Egypt",
    "d": {
     "m": 30.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1.0,
     "$": -20.0,
     "h": 2.0
    },
    "delayed": "حل شائع فعلاً عند المصريين: الدوريات القريبة من مصر (تركيا واليونان) بتقلل الغربة وبتدي دقائق.",
    "why": "في دراسة على محترفين مهاجرين في أوروبا، الوحدة وعدم الانتماء اتوصفوا كأكبر عامل مؤثر على الأداء والاستمرار، وواحد من اللاعبين وصف التعامل معاها بإنه بيكمل بالتمرين رغم إن فيه أيام بيعيّط فيها. [دراسة الوحدة ٢٠٢٣](https://doi.org/10.1016/j.crbeha.2023.100124) و[دراسة آليات التأقلم](https://doi.org/10.1016/j.crbeha.2023.100124"
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 20,
   "maxAge": 20,
   "where": "abroad",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d23",
  "n": 23,
  "sec": "abroad",
  "title": "الإعارة",
  "titleEn": "The loan",
  "text": "النادي الأوروبي بيقول: \"هنعيرك سنة لنادي أصغر عشان تلعب\". النادي التاني في درجة أدنى، وملعبه ٥ آلاف متفرج، والمدرب بيلعب كورة مباشرة مش زي نادي الأم.",
  "textEn": "The European club says they will loan you for a year to a smaller side so you play. That club is a division lower, their ground holds five thousand, and the coach plays direct football, nothing like the parent club.",
  "options": [
   {
    "label": "أقبل الإعارة وألعب",
    "labelEn": "Take the loan and play",
    "d": {
     "m": 120,
     "t": -1,
     "k": 1,
     "h": 1
    },
    "delayed": "الدقائق هي العملة الحقيقية في السن ده. معظم اللي نجحوا في أوروبا من مصر عدّوا على إعارة.",
    "why": "عمر مرموش قعد في فولفسبورج من ٢٠١٧ واتعار لشتوتجارت وزانكت باولي، ورجع بعدها لاعب أساسي — والحكاية على لسان النادي نفسه. [فولفسبورج](https://www.vfl-wolfsburg.de/en/newsdetails/news-detail/detail/news/we-still-have-big-aims) و[مان سيتي — مسيرته من وادي دجلة](https://www.mancity.com/features/omar/)"
   },
   {
    "label": "أرفض وأقعد في نادي الأم",
    "labelEn": "Refuse and stay at the parent club",
    "d": {
     "m": -60,
     "t": 1,
     "f": 2,
     "k": -1,
     "h": -1
    },
    "delayed": "سنة كاملة من غير مباريات في السن ده بتبقى خسارة مش بتتعوّض.",
    "why": ""
   },
   {
    "label": "أقبل بشرط بند شراء منخفض",
    "labelEn": "Accept, with a low buy option",
    "out": [
     "نجح في الإعارة، وناديه الجديد خده برقم رخيص، والنادي الأم ندم.",
     "He did well on loan, his new club bought him cheap, and the parent club regretted it."
    ],
    "d": {
     "m": 120,
     "t": -1,
     "k": -2,
     "h": 2
    },
    "delayed": "البند بيريحك، بس بيسقّف سعرك: ناديك الجديد هيشتريك بالسعر المتفق عليه مهما نجحت، وقيمتك في السوق بتبقى محبوسة — وده اللي حصل مع مصطفى محمد: إعارة لجالاتة سراي مع بند شراء ٦ ملايين يورو، وبعدها نانت اشتراه بنفس البند. [FilGoal — تفاصيل الاتفاق](https://www.filgoal.com/articles/438490) و[بيان جالاتة سراي](https://www.galatasaray.org/haber/gs-sportif-a-s/mostafa-mohamed-ahmed-abdalla-nin-football-club-de-nantes-e-transferi-hakkinda/53429)",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 30,
   "where": "europe",
   "need": "",
   "maxApps": 20,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d24",
  "n": 24,
  "sec": "abroad",
  "title": "أوضة اللبس مش بتمرر له",
  "titleEn": "The dressing room will not pass to you",
  "text": "بتاخد مكان، بس الزمايل بيبصّوا لغيره. كل ما تطلب الكورة، محدش بيوصّلهالك. في الماتش لمست الكورة ١٢ مرة بس.",
  "textEn": "You get into position, but your teammates look elsewhere. Every time you ask for the ball, nobody gives it. In the match you touched it twelve times.",
  "options": [
   {
    "label": "أشتغل دفاعياً وألعب بسيط لحد ما يثقوا فيّ",
    "labelEn": "Do the defensive work until they trust me",
    "out": [
     "بعد شهور، الفريق بقى بيثق فيه ويوصّله الكورة.",
     "Months later the team trusts him and looks for him with the ball."
    ],
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 1.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "الطريق البطيء اللي بينجح في الغالب. اللاعب بيبقى \"جزء من الفريق\" بعد ٦-١٢ شهر.",
    "why": ""
   },
   {
    "label": "أعمل مشكلة في التمرين وأطالب بالكورة",
    "labelEn": "Kick up a fuss in training and demand the ball",
    "d": {
     "m": -15.0,
     "t": -2.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "في أوروبا ده بيتحسب \"شخصية قوية\" أحياناً، وفي الغالب بيخليه معزول أكتر.",
    "why": ""
   },
   {
    "label": "أطلب من المدرب يغيّر مكاني",
    "labelEn": "Ask the coach to change my position",
    "d": {
     "m": -10.0,
     "t": -1.0,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "لو المدرب مقتنع بيه، بينجح. لو لأ، بيبقى \"لاعب بيفرض شروط\".",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "abroad",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d25",
  "n": 25,
  "sec": "abroad",
  "title": "دكة في أوروبا ولا أساسي في مصر؟",
  "titleEn": "A bench in Europe, or a start in Egypt?",
  "text": "عندك ٢٥ سنة، وبقالك موسمين في نادي أوروبي متوسط، بتلعب ٨٠٠ دقيقة في السنة. الأهلي عارض عليك ترجع أساسي براتب أعلى شوية.",
  "textEn": "You are 25, two seasons into a mid-table European club, playing 800 minutes a year. Al Ahly have offered you a starting place and a bit more money to come back.",
  "options": [
   {
    "label": "أقعد في أوروبا وأحاول",
    "labelEn": "Stay in Europe and keep trying",
    "out": [
     "قعد، والسن عدّى، والسوق قفل قبل ما يجي العرض الكبير.",
     "He stayed, the years went by, and the market closed before the big offer came."
    ],
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 1.0,
     "k": 1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "احتمال إنه يعمل \"قفزة\" لنادي أكبر بيبقى موجود، بس السن بيعدّي. لو ما عملش القفزة قبل ٢٧، سوقه بيقف.",
    "why": ""
   },
   {
    "label": "أرجع مصر أساسي",
    "labelEn": "Go back to Egypt as a starter",
    "d": {
     "m": 60.0,
     "t": 1.0,
     "f": 0.0,
     "r": 2.0,
     "k": -2.0,
     "$": 20.0,
     "h": 1.0
    },
    "delayed": "مكانة وحياة مريحة، وباب أوروبا بيتقفل، ومكانه في المنتخب ممكن يتأثر لو المستوى المحلي ضعيف.",
    "why": "النني قعد ١٠ سنين في أرسنال كلاعب في الدوران (مش أساسي ثابت)، وبعدها راح الجزيرة الإماراتي. وهجازي لعب ١٠٤ ماتش في وست بروميتش وبعدها السعودية. [سكاي — النني](https://www.masrawy.com/sports/sports_news/details/2024/7/30/2619443"
   },
   {
    "label": "إعارة لنادٍ أوروبي أصغر",
    "labelEn": "A loan to a smaller European club",
    "d": {
     "m": 100.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 1.0,
     "$": -10.0,
     "h": 0.0
    },
    "delayed": "أنضف حل: بيحافظ على \"الستيكر\" الأوروبي وبياخد دقائق.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 25,
   "maxAge": 25,
   "minStay": 2,
   "where": "europe",
   "need": "",
   "chance": 1.0,
   "once": true,
   "nat": [
    "EG"
   ]
  }
 },
 {
  "id": "d26",
  "n": 26,
  "sec": "national",
  "title": "الاستدعاء بيتعارض مع مباراة النادي",
  "titleEn": "The call-up clashes with a club match",
  "text": "المنتخب عايزك في معسكر. النادي عنده ماتش حاسم في نفس الأسبوع، ومدربه قال: \"لو مشيت، مش هتلعب لما ترجع\".",
  "textEn": "The national team want you in camp. Your club have a decisive match that same week, and their coach has said that if you go, you will not play when you come back.",
  "options": [
   {
    "label": "أروح المنتخب وأسيب ماتش النادي",
    "labelEn": "Go with the national team and miss the club game",
    "d": {
     "m": -15.0,
     "t": -1.0,
     "f": 0.0,
     "r": 2.0,
     "k": 1.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "مكانه في المنتخب بيثبت، والنادي بينسى بعد أسبوعين.",
    "why": ""
   },
   {
    "label": "أفضل مع النادي",
    "labelEn": "Stay with the club",
    "d": {
     "m": 10.0,
     "t": 2.0,
     "f": 0.0,
     "r": -2.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "المدرب الوطني بيزعل، ومكانه في القائمة بيبقى على المحك. في مصر ده بيفضل في دم اللاعب سنين.",
    "why": ""
   },
   {
    "label": "أطلب حل وسط: معسكر وأرجع قبل الماتش",
    "labelEn": "Ask for a middle way: camp, back before the match",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": -1.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "حل دبلوماسي، بس نادراً ما بيرضي الطرفين.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "any",
   "need": "nt",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d27",
  "n": 27,
  "sec": "national",
  "title": "أمم أفريقيا: تلعب وإنت مجهد؟",
  "titleEn": "Afcon: do you play while running on empty?",
  "text": "البطولة في يناير. لعبت ٢٥ ماتش في ٤ شهور مع ناديك، وعندك إحساس شد في العضلة. النادي بعتلك رسالة: \"خد بالك من نفسك\". والبلد مستنية.",
  "textEn": "The tournament is in January. You have played 25 matches in four months for your club and there is a pull in your muscle. The club texted you to look after yourself. And the country is waiting.",
  "options": [
   {
    "label": "ألعب كل الماتشات",
    "labelEn": "Play every match",
    "out": [
     "لعب كل حاجة، وبعدين العضلة قالت كلمتها في أسوأ وقت.",
     "He played everything, and then the muscle spoke up at the worst time."
    ],
    "d": {
     "m": 30.0,
     "t": 2.0,
     "f": -3.0,
     "r": 2.0,
     "k": 1.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "لو اتصاب، النادي بيدفع التمن وبيبقى غاضب، واللاعب بيقعد ٤-٨ أسابيع. وده حصل فعلاً: صلاح اتصاب في العضلة الخلفية في أمم أفريقيا ٢٠٢٤ ضد غانا، وليفربول أعلن إن الغياب ٣-٤ أسابيع، ورجع إنجلترا للعلاج وسط نقد كبير. [AP](https://apnews.com/article/mo-salah-injury-egypt-liverpool-03653c9794ad09b2aaedc1175b948bea) و[البريميرليج](https://www.premierleague.com/en/news/3865006)",
    "why": ""
   },
   {
    "label": "ألعب المهم بس وأرتاح في الصغيرة",
    "labelEn": "Play the big ones, rest the rest",
    "d": {
     "m": 15.0,
     "t": 1.0,
     "f": -1.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "أنضج حل، بس الجمهور المصري بيحسبها \"مش راجل\" لو البطولة اتحسمت غلط.",
    "why": ""
   },
   {
    "label": "أعتذر عن البطولة",
    "labelEn": "Withdraw from the tournament",
    "d": {
     "m": 0.0,
     "t": -1.0,
     "f": 3.0,
     "r": -3.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "النادي بيحب القرار، البلد بيكرهه. والاستبعاد من القائمة هنا بيبقى موضوع إعلامي كامل لأسبوعين.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "any",
   "need": "nt",
   "chance": 1.0,
   "once": true,
   "goal": [
    "nt"
   ]
  }
 },
 {
  "id": "d28",
  "n": 28,
  "sec": "national",
  "title": "الاستبعاد من قائمة المنتخب",
  "titleEn": "Dropped from the national squad",
  "text": "القائمة نزلت ومفيش اسمك. إنت كنت أساسي السنة اللي فاتت. المدرب الوطني مكلمكش حتى.",
  "textEn": "The squad is out and your name is not in it. You started last year. The national coach has not even called.",
  "options": [
   {
    "label": "أسكت وأشتغل في ناديي",
    "labelEn": "Say nothing and get on with my club",
    "d": {
     "m": 10.0,
     "t": 1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "الرجوع للقائمة بيبقى بالأرقام، وهو الطريق اللي بيشتغل فعلاً.",
    "why": ""
   },
   {
    "label": "أطلع بيان غاضب",
    "labelEn": "Put out an angry statement",
    "d": {
     "m": 0.0,
     "t": -1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "بيان اللاعب الغاضب بيتحول لقصة إعلامية، وبيسهّل إن المدرب يستبعده تاني.",
    "why": "ناصر ماهر طلع بيان غاضب بعد استبعاده من معسكر نوفمبر ٢٠٢٥، وأحمد عاطف نشر بيان عن كواليس استبعاده من قائمة أمم أفريقيا ٢٠٢٥. [بطولات](https://www.btolat.com/news/384569) و[كورابيا](https://www.korabia.net/news/33335/%D8%A3%D8%AD%D9%85%D8%AF-%D8%B9%D8%A7%D8%B7%D9%81-%D9%8A%D9%83%D8%B4%D9%81-%D9%83%D9"
   },
   {
    "label": "أكلّم المدرب الوطني وأسأله إيه الناقص",
    "labelEn": "Ring the national coach and ask what is missing",
    "d": {
     "m": -5,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "بيبني علاقة، والعلاقة مع الجهاز الفني للمنتخب بتفرق أكتر من الأرقام.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "any",
   "need": "nt",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d29",
  "n": 29,
  "sec": "end",
  "title": "عرض \"موسم الوداع\"",
  "titleEn": "The farewell-season offer",
  "text": "عندك ٣٤ سنة. النادي عارض عليك موسم أخير براتب أقل، مع وعد بمهرجان اعتزال. ونادي في الدرجة الأولى عارض عليك ضعف الراتب.",
  "textEn": "You are 34. Your club have offered a final season on lower wages, with a testimonial promised. A first-division club have offered you double.",
  "options": [
   {
    "label": "آخد موسم الوداع في ناديي",
    "labelEn": "Take the farewell season at my club",
    "d": {
     "m": -40.0,
     "t": 1.0,
     "f": 0.0,
     "r": 3.0,
     "k": 0.0,
     "$": -30.0,
     "h": 2.0
    },
    "delayed": "مهرجان اعتزال في استاد كبير بيفتحله باب التدريب والإدارة والإعلانات لسنين. رأس مال اجتماعي حقيقي.",
    "why": "وليد سليمان ودّع جمهور الأهلي في ٢٠٢٢ بعد ١٥ بطولة، وحسام غالي عمل مهرجان اعتزال في الإمارات ٢٠١٨. [أهل مصر — سليمان](https://ahlmasrnews.com/news/sport/12915847/"
   },
   {
    "label": "آخد فلوس أكتر في نادي أصغر",
    "labelEn": "Take the money at a smaller club",
    "d": {
     "m": 50.0,
     "t": 0.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": 100.0,
     "h": 0.0
    },
    "delayed": "فلوس أكتر، ووداع بلا جمهور. وكتير من اللاعبين بتنتهي عندها هنا بلا مهرجان.",
    "why": ""
   },
   {
    "label": "أعتزل فوراً",
    "labelEn": "Retire now",
    "out": [
     "مشي وهو في القمة، والناس فضلت تفتكره كده.",
     "He walked out at the top, and that is how people remember him."
    ],
    "d": {
     "m": -100.0,
     "t": 0.0,
     "f": 2.0,
     "r": 2.0,
     "k": 0.0,
     "h": -1.0
    },
    "delayed": "بيمشي وهو في القمة. أبو تريكة اعتزل ٢٠١٣ وهو ٣٥ سنة، والأهلي حاول يقنعه يكمل موسم كمان وهو رفض. [BBC](https://www.bbc.com/sport/football/25402948)",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 34,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d30",
  "n": 30,
  "sec": "end",
  "title": "النزول درجة",
  "titleEn": "Going down a division",
  "text": "عندك ٣٦ سنة، ومفيش عروض في الممتاز. نادي في القسم الثاني عارض عليك تلعب أساسي براتب ٢٠٪ من اللي كنت بتاخده.",
  "textEn": "You are 36 and there are no offers in the top flight. A second-division club want you starting, for 20% of what you were on.",
  "options": [
   {
    "label": "أنزل درجة وألعب",
    "labelEn": "Go down a division and play",
    "d": {
     "m": 100.0,
     "t": 0.0,
     "f": -1.0,
     "r": -1.0,
     "k": -1.0,
     "$": -40.0,
     "h": 1.0
    },
    "delayed": "بيفضل في اللعبة سنة-سنتين، وبيفتحله باب التدريب في نفس النادي.",
    "why": ""
   },
   {
    "label": "أعتزل وأدوّر على شغل تاني",
    "labelEn": "Retire and find another job",
    "out": [
     "بعد الكورة لقى نفسه بيدوّر على شغل عادي زي أي حد.",
     "After football he found himself looking for ordinary work like anyone else."
    ],
    "d": {
     "m": -100.0,
     "t": 0.0,
     "f": 2.0,
     "r": 0.0,
     "k": 0.0,
     "h": -2.0
    },
    "delayed": "الواقع المر لكتير من لاعبي المظاليم في مصر: في لاعبين اشتغلوا بعد الاعتزال في شغل بسيط جداً. [أهل مصر — حالة موثقة](https://ahlmasrnews.com/news/sport/1133004/%D9%87%D8%AF%D8%A7%D9%81-%D8%AF%D9%88%D8%B1%D9%8A-%D8%A7%D9%84%D9%85%D8%B8%D8%A7%D9%84%D9%8A%D9%85-%D8%A3%D8%AD%D9%85%D8%AF-%D8%AF%D8%A7%D9%88%D9%88%D8%AF)",
    "why": ""
   },
   {
    "label": "أقعد في الممتاز كبديل",
    "labelEn": "Stay in the top flight as a bench option",
    "d": {
     "m": -50.0,
     "t": 0.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "مكانة أعلى، ومشاركة أقل.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 36,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d31",
  "n": 31,
  "sec": "end",
  "title": "توقيت الاعتزال",
  "titleEn": "When to stop",
  "text": "عندك ٣٥، بتلعب ١٠ دقايق في الشهر، وجسمك بيقولك \"خلص\". في نفس الوقت عندك عرض سنة كمان براتب محترم.",
  "textEn": "You are 35, playing ten minutes a month, and your body is telling you it is done. At the same time there is an offer of another year on good money.",
  "options": [
   {
    "label": "أكمل موسم كمان وأعتزل في نهايته",
    "labelEn": "One more season, then retire at the end of it",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": -2.0,
     "r": 1,
     "k": 0.0,
     "$": 100.0,
     "h": 0.0
    },
    "delayed": "سنة فلوس، وسنة أقل في صورة الاعتزال.",
    "why": ""
   },
   {
    "label": "أعتزل في نهاية الموسم",
    "labelEn": "Retire at the end of the season",
    "d": {
     "m": -100.0,
     "t": 0.0,
     "f": 3.0,
     "r": 2.0,
     "k": 0.0,
     "h": -1.0
    },
    "delayed": "بيمشي بذكرى كويسة، وده بيساوي فلوس بعدين.",
    "why": ""
   },
   {
    "label": "أكمّل في دوري أقل قوة",
    "labelEn": "Drop to a weaker league",
    "d": {
     "m": 60.0,
     "t": 0.0,
     "f": -1.0,
     "r": 0.0,
     "k": 0.0,
     "$": 150.0,
     "h": 1.0
    },
    "delayed": "ده المسار الأكثر شيوعاً في الكورة المصرية: اللاعب بيعمل \"آخر محطة خليجية\" قبل الاعتزال.",
    "why": ""
   }
  ],
  "doc": "حالات الاعتزال في مصر موثقة (أبو تريكة ٣٥ سنة ورفض موسم إضافي، وليد سليمان ٣٧، الحضري كمل لسن كبير جداً)، لكن مفيش دراسة بتقول \"إمتى المفروض تعتزل\". التقديرات هنا منطقية مش مقاسة.",
  "trig": {
   "maxApps": 20,
   "minAge": 35,
   "maxAge": 35,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d32",
  "n": 32,
  "sec": "end",
  "title": "آخر عرض خليجي",
  "titleEn": "One last Gulf offer",
  "text": "عندك ٣٢، لسه بتلعب كويس، وعندك عرض من نادي خليجي متوسط بعقد سنتين براتب ٣ أضعاف.",
  "textEn": "You are 32, still playing well, and a mid-table Gulf club have offered a two-year deal at triple the wages.",
  "options": [
   {
    "label": "آخد العرض الخليجي وأعتزل هناك",
    "labelEn": "Take the Gulf offer and retire out there",
    "out": [
     "الأمان المالي وصل، والمسيرة هديت.",
     "The money came, and the career went quiet."
    ],
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": -1.0,
     "k": -2.0,
     "$": 200.0,
     "h": 2.0
    },
    "delayed": "أمان مالي للعيلة، ونهاية مسيرة هادية. وده اللي بيعمله أغلب لاعبي مصر: كهربا راح القادسية الكويتي ٢٠٢٥، وحمدي فتحي للوكرة، ورامي ربيعة للعين. [بوابة الأهرام — المحترفون المصريون في الخليج](https://gate.ahram.org.eg/News/5275352.aspx) و[السوبر — ربيعة](https://www.alsoper.com/52836)",
    "why": ""
   },
   {
    "label": "أفضل في مصر وأبقى أسطورة النادي",
    "labelEn": "Stay in Egypt and become the club's legend",
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": 2.0,
     "k": 0.0,
     "$": -80,
     "h": 1.0
    },
    "delayed": "مكانة، وباب إدارة/تدريب بعد الاعتزال.",
    "why": ""
   },
   {
    "label": "أحاول أوروبا مرة أخيرة",
    "labelEn": "Try Europe one last time",
    "out": [
     "حاول، والباب كان مقفول.",
     "He tried, and the door was shut."
    ],
    "d": {
     "m": -40.0,
     "t": 0.0,
     "f": -1.0,
     "r": 1.0,
     "k": 1.0,
     "$": -20.0,
     "h": 0.0
    },
    "delayed": "نادر عند ٣٢، ومخاطرة على الدخل.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 32,
   "maxAge": 32,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d33",
  "n": 33,
  "sec": "end",
  "title": "خلاف مع وكيلك",
  "titleEn": "A fight with your agent",
  "text": "الوكيل بيطالب بعمولة أكبر من المتفق عليه بعد ما جاب عرض كبير. حاسس إنه بياخد فلوسك، والوكيل بيقول: \"أنا اللي جبتلك العرض ده\".",
  "textEn": "Your agent wants a bigger commission than agreed, after he brought you a big offer. You feel he is taking your money, and he says he is the one who got you the deal.",
  "options": [
   {
    "label": "أدفع وأحافظ على العلاقة",
    "labelEn": "Pay and keep the relationship",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 2,
     "$": -5.0,
     "h": -1.0
    },
    "delayed": "بيفضل عنده وكيل بيجيب عروض، بس بيخسر فلوس كل صفقة.",
    "why": ""
   },
   {
    "label": "أمشي لوكيل تاني",
    "labelEn": "Move to another agent",
    "out": [
     "الوكيل القديم مشي، والملف كله اتأخر موسم.",
     "The old agent left, and the whole file slipped a season."
    ],
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 1,
     "$": -2.0,
     "h": 0.0
    },
    "delayed": "نزاعات الوكلاء بتوصل للمحاكم، ومحمد الشناوي اتحكم عليه يدفع ١.٥ مليون جنيه لوكيله القديم (١٠٪ من صفقة انتقاله من بتروجت للأهلي). [الجمهورية](https://www.gomhuriaonline.com/693181)",
    "why": ""
   },
   {
    "label": "أمضي بنفسي وأقرا العقد",
    "labelEn": "Sign it myself, read the contract",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1,
     "$": 3.0,
     "h": 1.0
    },
    "delayed": "بيبقى صعب عليه ياخد عروض خارجية، بس بيفهم عقده.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 30,
   "maxAge": 40,
   "where": "any",
   "need": "agent",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d34",
  "n": 34,
  "sec": "extra",
  "title": "المدرب اتغير في نص الموسم",
  "titleEn": "The coach changed mid-season",
  "text": "كنت أساسي. المدرب مشي وجاله واحد جديد، ومعاه أفكار تانية. في أول تمرين حطّك مع الاحتياطي.",
  "textEn": "You were a starter. The coach left and a new one came with different ideas. In his first session he put you with the reserves.",
  "options": [
   {
    "label": "أشتغل على نفسي وأستنى فرصة",
    "labelEn": "Work on myself, wait for a chance",
    "out": [
     "اشتغل وأنا ساكت، والفرصة جت لما المدرب اتغير.",
     "He worked quietly, and the chance came when the coach changed."
    ],
    "d": {
     "m": -45.0,
     "t": 0.0,
     "f": 1.0,
     "r": 0.0,
     "k": -1.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "المدربين بيتغيروا كل ٨-١٤ شهر في مصر، فالفرصة بترجع. بس سنة من غير دقائق في سن ٢٣ بتكلف كتير.",
    "why": "المدرب الجديد بيعيد ترتيب القائمة من الصفر. في الأهلي، تغيير المدرب كان ورا تجميد كهربا في ٢٠٢١ (موسيماني) وفي ٢٠٢٤ (قرار إداري). [الوطن](https://www.elwatannews.com/news/details/7735538)",
    "alt": "المدرب الجديد حطّه أساسي من أول أسبوع."
   },
   {
    "label": "أطلب مقابلة وأشرح نفسي",
    "labelEn": "Ask for a meeting, make my case",
    "d": {
     "m": -20.0,
     "t": 1.0,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "المدربين بيحترموا اللي بييجي يكلمهم، بس بيفرق لو اللاعب عنده أرقام.",
    "why": "",
    "alt": "المقابلة ما فرقتش، والمدرب اختار غيره."
   },
   {
    "label": "أطلب إعارة فوراً",
    "labelEn": "Ask for a loan now",
    "d": {
     "m": 70.0,
     "t": 0.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": -15.0,
     "h": 1.0
    },
    "delayed": "أنضف حل لما المدرب مش مقتنع.",
    "why": "",
    "alt": "الإعارة جت في نادي مش محتاجه، ورجع بنفس المكان."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d35",
  "n": 35,
  "sec": "extra",
  "title": "النادي جاب محترف أجنبي في مركزك",
  "titleEn": "The club signed a foreigner in your position",
  "text": "الإدارة جابت أجنبي بفلوس كبيرة في نفس مركزك. بقيت البديل الأول، والجمهور بيسأل \"هو ده مش كان أساسي؟\"",
  "textEn": "The board signed a foreigner for big money in your position. You are the first sub now, and the crowd asks \"wasn't he the starter?\"",
  "options": [
   {
    "label": "أتحدى وأقاتل على المكان",
    "labelEn": "Fight for the shirt",
    "d": {
     "m": -30.0,
     "t": 1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "لو كسب المعركة، قيمته بتزيد. لو خسرها، بيبقى بديل دائم.",
    "why": "",
    "alt": "كسب المعركة، والأجنبي قعد على الدكة."
   },
   {
    "label": "أطلب الرحيل",
    "labelEn": "Ask to leave",
    "d": {
     "m": 0.0,
     "t": -1.0,
     "f": 0.0,
     "r": -1.0,
     "k": 1.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "أسرع للدقائق، بس بيخسره علاقة النادي.",
    "why": "",
    "alt": "النادي ما سابهش، والعلاقة اتكسرت."
   },
   {
    "label": "أقبل دور البديل والكؤوس",
    "labelEn": "Accept the bench and the cups",
    "d": {
     "m": -50.0,
     "t": 0.0,
     "f": 0.0,
     "r": 2,
     "k": -1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "بيقعد في نادي كبير بلا مستقبل.",
    "why": "",
    "alt": "البديل لعب في الكؤوس وسجّل، والمدرب بقى يحسبه."
   }
  ],
  "doc": "",
  "trig": {
   
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "minApps": 15,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d36",
  "n": 36,
  "sec": "extra",
  "title": "مشادة مع زميل في التمرين",
  "titleEn": "A clash with a teammate in training",
  "text": "في التقسيمة، زميلك الكبير بيقولك \"إنت مش بتلعب\". الكلام اتطور لخناقة، والكاميرا صورت.",
  "textEn": "In the practice game a senior teammate tells you \"you can't play\". It turns into a fight, and the camera caught it.",
  "options": [
   {
    "label": "أعتذر بكرة قدام الكل",
    "labelEn": "Apologise in front of everyone",
    "d": {
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2
    },
    "delayed": "الموقف بيتنسى في أسبوع، واللاعب بيكسب سمعة \"راجل\".",
    "why": ""
   },
   {
    "label": "أكمّل الخناقة وآخد موقف",
    "labelEn": "Carry the fight, take a stand",
    "d": {
     "m": -20.0,
     "t": -1.0,
     "f": 0.0,
     "r": 1.0,
     "k": 0.0,
     "$": -3.0,
     "h": 1.0
    },
    "delayed": "لو الزميل ده كبير في الأوضة، اللاعب بيدخل حرب باردة.",
    "why": ""
   },
   {
    "label": "أسكت ومقولش حاجة قدام الفريق",
    "labelEn": "Say nothing in front of the squad",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1
    },
    "delayed": "اللي بيسكت في مصر بيتحسب \"ضعيف\".",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d37",
  "n": 37,
  "sec": "extra",
  "title": "السهر والانضباط",
  "titleEn": "Late nights and discipline",
  "text": "بترجع بيتأخر، وبتوصل التمرين متأخر ١٠ دقايق. المدرب لاحظ. في نادي أوروبي، ده بيكتب في التقرير.",
  "textEn": "You get home late and reach training ten minutes late. The coach noticed. At a European club that goes in the report.",
  "options": [
   {
    "label": "أظبط مواعيدي",
    "labelEn": "Get my routine right",
    "d": {
     "m": 10.0,
     "t": 1.0,
     "f": 1.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "الانضباط هو الفرق بين موهبة بتكمل وموهبة بتضيع.",
    "why": "",
    "alt": "الانضباط ما بانش في الملعب، والغرامات فضلت تجيله."
   },
   {
    "label": "أكمّل زي ما أنا",
    "labelEn": "Keep going as I am",
    "out": [
     "الغرامات زادت، والمدرب لقى بديل.",
     "The fines piled up, and the coach found someone else."
    ],
    "d": {
     "m": -25.0,
     "t": -2.0,
     "f": -1.0,
     "r": -1.0,
     "k": -1.0,
     "$": -5.0,
     "h": 2.0
    },
    "delayed": "الغرامات بتتجمع، والمدرب بيدوّر على بديل. عمرو زكي في ويجان، المدرب ستيف بروس وصفه بأسوأ لاعب \"غير محترف\" اشتغل معاه بعد ما غاب عن الرجوع من منتخبه ٤ مرات، والنادي غرّمه. [الغارديان](https://www.theguardian.com/football/2009/apr/03/steve-bruce-amr-zaki-wigan-athletic) و[سكاي](https://www.skysports.com/football/news/5135657/furious-bruce-to-fine-zaki) و[رويترز](https://www.reuters.com/article/world",
    "why": "",
    "alt": "الغرامات وقفت، والمدرب سابه في حاله."
   },
   {
    "label": "أطلب برنامج انضباط من النادي",
    "labelEn": "Ask the club for a discipline plan",
    "d": {
     "m": -5.0,
     "t": 1.0,
     "f": 1.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "أندية كتير عندها برامج دعم، والقرار ده بيدي المدرب إشارة إن اللاعب عايز يتعدل.",
    "why": "",
    "alt": "البرنامج ما اتطبقش، والوضع رجع زي ما كان."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d38",
  "n": 38,
  "sec": "extra",
  "title": "الوزن",
  "titleEn": "Your weight",
  "text": "رجعت من الإجازة زايد ٦ كيلو. المدرب قالك \"مش هتلعب غير لما ترجع لوزنك\". الصحافة كتبت عن \"اللياقة\".",
  "textEn": "You came back from the break six kilos heavy. The coach said \"you don't play until you're back at your weight\". The press wrote about your fitness.",
  "options": [
   {
    "label": "أعمل دايت قاسي أسبوعين",
    "labelEn": "Two weeks of a hard diet",
    "d": {
     "m": -15.0,
     "t": 1.0,
     "f": -2.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": -2.0
    },
    "delayed": "بيرجع بسرعة، بس الوزن بيرجع تاني، والجسم بيدفع التمن.",
    "why": "ميدو في توتنهام عمل دايت قاسي نزل بيه ستون (٢ ستون = ١٢.٧ كيلو) عشان يرجع للوزن المثالي بتاعه، والحكاية اتكتبت وقتها. [ميرور](https://www.mirror.co.uk/sport/football/football-spy-spurs-weight-on-mido-701266)"
   },
   {
    "label": "أمشي على برنامج النادي",
    "labelEn": "Follow the club's programme",
    "d": {
     "m": -20.0,
     "t": 1.0,
     "f": 1.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "أبطأ، بس مستدام.",
    "why": ""
   },
   {
    "label": "ألعب زي ما أنا ووزني مش مشكلة",
    "labelEn": "Play as I am, my weight is fine",
    "d": {
     "m": -35.0,
     "t": -2.0,
     "f": -1.0,
     "r": -2.0,
     "k": -1.0,
     "$": -3.0,
     "h": 1.0
    },
    "delayed": "في الكورة الحديثة، الوزن الزائد بيقفل أبواب أوروبا نهائياً.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d39",
  "n": 39,
  "sec": "extra",
  "title": "المكملات والمنشطات",
  "titleEn": "Supplements and stimulants",
  "text": "إنت تعبان ومحتاج ترجع لياقتك بسرعة. صاحب في الجيم (أو مدرب لياقة شخصي) أدالك \"مكمل\" مش مكتوب عليه حاجة واضحة. مفيش حد سأل.",
  "textEn": "You are worn out and need your fitness back fast. A friend at the gym, or a private trainer, hands you a \"supplement\" with nothing clear on the label. Nobody asked.",
  "options": [
   {
    "label": "آخد المكمل",
    "labelEn": "Take the supplement",
    "out": [
     "العينة طلعت إيجابية، والإيقاف خد سنين من عمره.",
     "The sample came back positive, and the ban took years off his career."
    ],
    "d": {
     "m": 10.0,
     "t": 0.0,
     "f": 1.0,
     "r": -3.0,
     "k": -3.0,
     "$": -2.0,
     "h": -3.0
    },
    "delayed": "**إيقاف ٤ سنين**. ده مش مبالغة: رمضان صبحي اتحكم عليه بـ٤ سنين إيقاف من محكمة التحكيم الرياضية (نوفمبر ٢٠٢٥) في قضية مخالفة لقواعد مكافحة المنشطات، والمحكمة الفيدرالية السويسرية رفضت طعنه في سبتمبر ٢٠٢٦، والعقوبة بتنتهي في أكتوبر ٢٠٢٩ — يعني اللاعب خسر سنينه الأحسن. [Misr Connect — تفاصيل القضية](https://misrconnect.com/en/news/sports-news/sayed-moawad-to-ramadan-sobhi-face-reality-and-prepare-for",
    "why": "",
    "alt": "العينة ما اتسحبتش، والمكمل ما بانش — بس الملف بقى فيه علامة."
   },
   {
    "label": "أسأل طبيب النادي عن حاجة مرخّصة",
    "labelEn": "Ask the club doctor for a legal one",
    "d": {
     "m": -3,
     "t": 1.0,
     "f": 1.0,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "الطريق الصح، وبيدي المدرب ثقة في اللاعب.",
    "why": "",
    "alt": "الطبيب قال مفيش حاجة مرخّصة تنفع، والموسم مشي وإنت تعبان."
   },
   {
    "label": "أرفض وأظبط النوم والأكل",
    "labelEn": "Refuse, fix my sleep and food",
    "d": {
     "m": -5,
     "t": 0.0,
     "f": 2,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": 1
    },
    "delayed": "أبطأ، بس مفيش مخاطرة قانونية.",
    "why": "",
    "alt": "التعب طول، والدقايق قلّت وإنت بتستنى جسمك يرجع."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d40",
  "n": 40,
  "sec": "extra",
  "title": "بتعترض على النادي علناً",
  "titleEn": "Going public against the club",
  "text": "النادي رفض عرض خارجي. إنت زعلان ونشرت بوست. الصحافة عندها خبر.",
  "textEn": "The club turned down a foreign offer. You were angry and posted it. The press have the story.",
  "options": [
   {
    "label": "أنشر بوست وأطالب بالرحيل",
    "labelEn": "Post it and demand to leave",
    "d": {
     "m": -35.0,
     "t": -2.0,
     "f": 0.0,
     "r": 1.0,
     "k": 1.0,
     "$": 0.0,
     "h": 1.0
    },
    "delayed": "النادي بيسيبه أسرع، بس العلاقة بتتكسر والجمهور بيتقسم.",
    "why": "مصطفى محمد خرج من الزمالك لجالاتة سراي في يناير ٢٠٢١ على سبيل الإعارة بعد أزمة انتقال طويلة، والزمالك أعلن إنه وافق \"لتلبية رغبة اللاعب في الاحتراف\". [Habertürk](https://www.haberturk.com/mostafa-mohamed-den-transfer-isyani-2952751-spor) و[اليوم السابع](https://www.youm7.com/story/2021/1/28/%D8%A7%D9%84%D8%B2%D9%85%D8%A7%D9%84%D9%83-%D9%88%D8%A7%D9%81%D9%82%D9%86%D8%A7-%D8%B9%D9%84%D9%89-%D8%A5%D8%B9%D8%A7%D8%B1%D8%A9-%D9%85%D8%B5%D8%B7%D9%81%D9%8A-%D9%85%D8%AD%D9%85%D8%AF-%D9%84%D8%AC%D8%A7%D9%84%D8%B7%D8%A9-%D8%B3%D8%B1%D8%A7%D9%8A-%D9%84%D8%AA%D9%84%D8%A8%D9%8A%D8%A9-%D8%B1%D8%BA%D8%A8%D8%A9/5179960",
    "alt": "النادي ما اتكلمش، والصفقة ما جتش."
   },
   {
    "label": "أطلب جلسة مع الإدارة وأسكت",
    "labelEn": "Meet the board, keep quiet",
    "d": {
     "m": -15.0,
     "t": 2,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "مسار أبطأ وأهدى.",
    "why": "",
    "alt": "الإدارة وعدت وما وفّتش، والسنة عدّت."
   },
   {
    "label": "أكمّل الموسم وأطلع حر في الصيف",
    "labelEn": "Finish the season, leave free in summer",
    "d": {
     "m": 0.0,
     "t": -1,
     "f": 0.0,
     "r": 1.0,
     "k": 1.0,
     "$": 50.0,
     "h": 0.0
    },
    "delayed": "أعلى مكسب مالي، بس محتاج صبر ومخاطرة.",
    "why": "",
    "alt": "النادي فعّل بند التجديد من ناحيته، وطلعش حر."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d41",
  "n": 41,
  "sec": "extra",
  "title": "الرجوع لمصر بعد فشل التجربة الأوروبية",
  "titleEn": "Coming back to Egypt after Europe",
  "text": "عندك ٢٣ سنة، قعدت موسمين في نادي إنجليزي بتلعب فيهم قليل. نادي مصري كبير عارض عليك ترجع بفلوس كبيرة.",
  "textEn": "You are 23, two seasons at an English club with very few minutes. A big Egyptian club has offered to bring you back on big money.",
  "options": [
   {
    "label": "أرجع مصر",
    "labelEn": "Come back to Egypt",
    "d": {
     "m": 80.0,
     "t": 1.0,
     "f": 0.0,
     "r": 2.0,
     "k": -3.0,
     "$": 100.0,
     "h": 2.0
    },
    "delayed": "بيرجع نجم، بس أوروبا بقت حلم قديم.",
    "why": "رمضان صبحي رجع من هيدرسفيلد لبيراميدز في سبتمبر ٢٠٢٠ وهو ٢٣ سنة، بعقد ٥ مواسم مقابل ٢٠٠ مليون جنيه. [الأهرام](https://gate.ahram.org.eg/daily/news/203500/6/777084/%D8%B1%D9%8A%D8%A7%D8%B6%D8%A9/%D8%B1%D9%85%D8%B6%D8%A7%D9%86-%D8%B5%D8%A8%D8%AD%D9%89-%D9%81%D9%89-%D8%A8%D9%8A%D8%B1%D8%A7%D9%85%D9%8A%D8%AF%D8%B2--%D9%85%D9%88%D8%A7%D8%B3%D9%85-%D9%85%D9%82%D8%A7%D8%A8%D9%84--%D9%85%D9%84%D9%8A%D9%88%D9%86-%D8%AC%D9%86%D9%8A%D9%87-.aspx"
   },
   {
    "label": "أقعد في أوروبا سنتين ولو على الدكة",
    "labelEn": "Stay two years in Europe, bench or not",
    "d": {
     "m": -30.0,
     "t": 0.0,
     "f": 0.0,
     "r": 1.0,
     "k": 1.0,
     "$": -30.0,
     "h": -2.0
    },
    "delayed": "مخاطرة، بس لو نجح بيفضل في السوق الأوروبي.",
    "why": ""
   },
   {
    "label": "أروح إعارة لنادٍ أوروبي أصغر",
    "labelEn": "Loan to a smaller European club",
    "d": {
     "m": 100.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 1.0,
     "$": -20.0,
     "h": 0.0
    },
    "delayed": "أفضل حل وسط، وبيقفل باب الرجوع المؤقت.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 23,
   "maxAge": 23,
   "inCountry": [
    "EN"
   ],
   "minStay": 2,
   "where": "europe",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d42",
  "n": 42,
  "sec": "extra",
  "title": "الظهور المفاجئ: أول ماتش كبير",
  "titleEn": "The sudden rise: your first big match",
  "text": "دخلت بديل في ماتش كبير وسجلت. في يوم واحد بقى اسمك في كل برنامج، وعندك ٣٠٠ ألف متابع جديد.",
  "textEn": "You came on as a sub in a big match and scored. In one day your name is on every show, and you have 300,000 new followers.",
  "options": [
   {
    "label": "أستغل الشهرة وأشتغل على الصورة",
    "labelEn": "Use the fame, build the image",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": -2,
     "r": 2.0,
     "k": 2.0,
     "$": 30.0,
     "h": 1.0
    },
    "delayed": "لو مستواه نزل، الشهرة بتتحول لضغط. الظهور المفاجئ بيدّي فرصة، مش ضمان.",
    "why": "مصطفى \"زيكو\" سجل هدفين لمصر في كأس العالم ٢٠٢٦ (نيوزيلندا والأرجنتين)، وقبلها كان نايم في الشارع وعيلته محاصرة بالديون — يعني قصة واحدة بتحوّل مسار كامل. [winwin](https://www.winwin.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/%D8%B2%D9%8A%D9%83%D9%88-%D8%A8%D8%A7%D9%83%D9%8A%D8%A7-%D9%86%D9%85%D8",
    "alt": "الشهرة جابت فلوس، والمستوى مسك."
   },
   {
    "label": "أسكت وأركز في التمرين",
    "labelEn": "Stay quiet, focus on training",
    "d": {
     "m": 5.0,
     "t": 1.0,
     "f": 0.0,
     "r": 1.0,
     "k": -1,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "بيمنع \"الغرور المبكر\" اللي بيقتل مواهب كتير.",
    "why": "",
    "alt": "الفرصة عدّت وإنت ساكت، واللي خد مكانك ثبت."
   },
   {
    "label": "أطلب راتب جديد فوراً",
    "labelEn": "Ask for a new wage now",
    "d": {
     "m": -10.0,
     "t": -1.0,
     "f": 0.0,
     "r": -1.0,
     "k": 0.0,
     "$": 60.0,
     "h": 1.0
    },
    "delayed": "ممكن ينجح لو النادي محتاجه، وبيخليه \"طمّاع\" في نظر الجمهور.",
    "why": "",
    "alt": "النادي رفض واتضايق، والعلاقة اتكسرت."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 26,
   "where": "any",
   "need": "",
   "maxApps": 18,
   "maxFame": 45,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d43",
  "n": 43,
  "sec": "extra",
  "title": "إعارة في يناير",
  "titleEn": "A January loan",
  "text": "النادي عارض عليك إعارة ٦ شهور لنادي في نفس الدوري، بيلعب على البقاء. المدرب بيقول \"هترجع أقوى\".",
  "textEn": "The club has offered a six-month loan to a side in the same league fighting relegation. The coach says \"you'll come back stronger\".",
  "options": [
   {
    "label": "أوافق على إعارة يناير وألعب أساسي",
    "labelEn": "Take the January loan and play every week",
    "out": [
     "لعب دقايق حقيقية، ورجع أقوى.",
     "He played real minutes, and came back stronger."
    ],
    "d": {
     "m": 90.0,
     "t": 0.0,
     "f": -1.0,
     "r": -1.0,
     "k": 1.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "دقائق حقيقية في سن محتاج فيها يلعب. الأهلي بيعمل كده مع شبابه بشكل منظم. [كورة بلس](https://koraplus.com/article/12315",
    "why": "",
    "alt": "النادي اللي رحت له غيّر مدربه، وقعدت على الدكة."
   },
   {
    "label": "أرفض الإعارة وأقعد على دكة ناديي",
    "labelEn": "Refuse the loan and sit on my club's bench",
    "out": [
     "قعد نص سنة من غير ماتشات.",
     "He sat out half a year without a match."
    ],
    "d": {
     "m": -60.0,
     "t": -1.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "٦ شهور ضايعة.",
    "why": "",
    "alt": "قعدت، بس المدرب الجديد فتح له الباب في آخر الموسم."
   },
   {
    "label": "أقبل بوعد بمكان لما أرجع",
    "labelEn": "Accept with a promise of a place",
    "d": {
     "m": 90.0,
     "t": 1.0,
     "f": -1.0,
     "r": -1.0,
     "k": 1.0,
     "$": 0.0,
     "h": -1.0
    },
    "delayed": "الأفضل نفسياً، بس الوعد مش مضمون.",
    "why": "",
    "alt": "الوعد اتحقق، ورجع أساسي."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d44",
  "n": 44,
  "sec": "extra",
  "title": "التوقيع لغريم من غير علم ناديك",
  "titleEn": "Signing for the rival behind your club",
  "text": "إنت داخل آخر ٦ شهور في عقدك. النادي الغريم عارض عليك توقيع مبدئي. لو النادي عرف، هيحصل انفجار.",
  "textEn": "You are inside the last six months of your contract. The rival club has offered a pre-contract. If your club finds out, it explodes.",
  "options": [
   {
    "label": "أوقّع من غير ما أقول",
    "labelEn": "Sign without telling them",
    "out": [
     "الخبر طلع، والصفقة انفجرت في وشه.",
     "The news got out, and the deal blew up in his face."
    ],
    "d": {
     "m": -20.0,
     "t": -1.0,
     "f": 0.0,
     "r": -2.0,
     "k": 0.0,
     "$": 120,
     "h": -1.0
    },
    "delayed": "لو اتعرف، ممكن يتوقف وممكن العقوبة توصل للاتحاد. عبدالله السعيد وقّع للزمالك وهو في الأهلي في ٢٠١٨، والصفقة انفجرت، وبعدها مشي لأهلي جدة وبعدها بيراميدز — يعني اللاعب خسر سنة كاملة من حياته الكروية في أزمة إدارية. [مصراوي](https://www.masrawy.com/sports/sports_news/details/2019/1/4/1490721",
    "why": "",
    "alt": "الصفقة عدّت من غير ما تتعرف، والفلوس جت."
   },
   {
    "label": "أقول للنادي وأطلب التفاوض",
    "labelEn": "Tell the club and negotiate",
    "d": {
     "m": -10,
     "t": 1.0,
     "f": 0.0,
     "r": 2.0,
     "k": 0.0,
     "$": 30.0,
     "h": 1.0
    },
    "delayed": "بياخد أقل فلوس، بس بيفضل محترم في السوق.",
    "why": "",
    "alt": "النادي رفض التفاوض، والصفقة ضاعت."
   },
   {
    "label": "أستنى نهاية العقد",
    "labelEn": "Wait for the contract to run out",
    "out": [
     "مشي حر وخد أكبر رقم في مسيرته.",
     "He left on a free and took the biggest money of his career."
    ],
    "d": {
     "m": -20,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 1.0,
     "$": 100.0,
     "h": 0.0
    },
    "delayed": "أعلى مكسب، وهو المسار اللي زيزو مشي عليه فعلاً. [الأهرام إنجليزي](https://english.ahram.org.eg/NewsContent/6/51/547611/Sports/Egyptian-Football/Zizo-joins-Ahly-in-highprofile-free-transfer-from-.aspx)",
    "why": "",
    "alt": "العقد خلص والنادي ما جدّدش، والسوق كان أبرد."
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "maxYears": 1,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d45",
  "n": 45,
  "sec": "extra",
  "title": "عرض من \"مشروع\" جديد في مصر بفلوس كبيرة",
  "titleEn": "An offer from a new Egyptian project",
  "text": "نادي جديد في مصر (بيراميدز، سيراميكا، زد...) عارض فلوس أكبر من ناديك الكبير، ووعد بمشروع وبطولات. جمهورك بيقول \"ده مش نادي\".",
  "textEn": "A new Egyptian club, Pyramids or Ceramica or ZED, has offered more money than your big club, and promised a project and trophies. Your fans say \"that's not a club\".",
  "options": [
   {
    "label": "آخد العرض",
    "labelEn": "Take the offer",
    "d": {
     "m": 30.0,
     "t": 1.0,
     "f": 0.0,
     "r": -2.0,
     "k": 0.0,
     "$": 150.0,
     "h": 1.0
    },
    "delayed": "فلوس ومكانة أساسي، بس \"نادي المشروع\" لسه مش بيضمن بطولات، ومكانته في المنتخب مرتبطة بالمستوى مش بالاسم.",
    "why": "موجة بيراميدز ٢٠١٨-٢٠١٩ سحبت لاعبين كبار من الأهلي والزمالك بفلوس كبيرة (عبدالله السعيد كان أولها)، ورمضان صبحي أخد ٢٠٠ مليون جنيه على ٥ سنين. [مصراوي](https://www.masrawy.com/sports/sports_news/details/2019/1/4/1490661/%D8%B1%D8%B3%D9%85%D9%8A%D8%A7-%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D9%84%D9%87-%D8%A7"
   },
   {
    "label": "أفضل في ناديّ الكبير",
    "labelEn": "Stay at the big club",
    "d": {
     "m": -10.0,
     "t": 1.0,
     "f": 0.0,
     "r": 2.0,
     "k": 1.0,
     "$": 20.0,
     "h": 0.0
    },
    "delayed": "مكانة وبطولات، ودخل أقل.",
    "why": ""
   },
   {
    "label": "أستخدم العرض في التجديد",
    "labelEn": "Use the offer to renegotiate",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1,
     "$": 70.0,
     "h": 1.0
    },
    "delayed": "الحل الأكثر شيوعاً، بس محتاج وكيل شاطر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minStrength": 58,
   "minAge": 18,
   "maxAge": 36,
   "where": "eg",
   "need": "",
   "minApps": 12,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d46",
  "n": 46,
  "sec": "life",
  "title": "العيلة كلها بقت تعتمد عليك",
  "titleEn": "The whole family depends on you",
  "text": "عندك ١٩ سنة وأول عقد كبير. أبوك مش شغال، وأخوك الكبير متجوز وعنده طفل، وأمك عايزة تتعالج. كلهم بيبصّوا لك. والفلوس اللي بتاخدها مش كفاية للكل.",
  "textEn": "You are 19 with your first big contract. Your father is out of work, your older brother is married with a child, and your mother needs treatment. They all look to you. The money does not stretch to all of them.",
  "options": [
   {
    "label": "آخد العيلة كلها على رقبتي",
    "labelEn": "Carry the whole family",
    "d": {
     "$": -40.0,
     "h": 2.0,
     "r": 2.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "أمان للعيلة، وضغط مالي دائم عليه. وبيبقى صعب عليه يرفض طلبات بعدين، لأن \"الكل عارف إنه بيقدر\".",
    "why": "مصطفى \"زيكو\" لاعب منتخب مصر قال إنه نام في الشارع وعيلته كانت محاصرة بالديون، وإنه حمل المسؤولية من صغره؛ وإمام عاشور بكى في مقابلة وهو بيحكي إن أمه كانت بتأجّل الإيجار عشان تجيبله أكل. [winwin — زيكو](https://www.winwin.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/%D8%B2%D9%8A%D9%83%D9%88-%D8%A8%D8%A7%D9%83%D9%8A%D8%A7-%D9%86%D9%85%D8%AA-%D9%81%D9%8A-%D8%A7%D9%84%D8%B4%D8%A7%D8%B1%D8%B9-%D9%88%D8%A7%D9%84%D8%AF%D9%8A%D9%88%D9%86-%D8%AD%D8%A7%D8%B5%D8%B1%D8%AA-%D8%A3%D8%B3%D8%B1%D8%AA%D9%8A"
   },
   {
    "label": "أحدد مبلغ شهري وأرفض الزيادة",
    "labelEn": "Fix a monthly amount, no more",
    "d": {
     "$": -15.0,
     "h": 0.0,
     "r": -1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "بيحمي مستقبله المالي، وبيخلق خصومة عائلية. ده أصعب قرار اجتماعي في مصر.",
    "why": ""
   },
   {
    "label": "مبديش حاجة وأبني نفسي الأول",
    "labelEn": "Give nothing, build myself first",
    "d": {
     "$": 0.0,
     "h": -2.0,
     "r": -3.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "فلوس أكتر، وعلاقة مقطوعة. في المجتمع المصري ده مش قرار \"عقلاني\"، هو قرار بيدفع تمنه اجتماعياً.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 19,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d47",
  "n": 47,
  "sec": "life",
  "title": "تتجوز بدري ولا تستنى؟",
  "titleEn": "Marry early, or wait?",
  "text": "عندك ٢١ سنة، مرتبط بواحدة من أيام المدرسة، وأهلها بيضغطوا للجواز. إنت في أهم سنة في مسيرتك، ومحتاج تركيز.",
  "textEn": "You are 21, with someone from your school days, and her family are pushing for marriage. You are in the most important year of your career and you need to focus.",
  "options": [
   {
    "label": "أتجوز بدري",
    "labelEn": "Marry early",
    "d": {
     "$": -25.0,
     "h": 2.0,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "استقرار نفسي حقيقي، وسند في الغربة. وممكن يقلل التركيز في أول سنة.",
    "why": "محمد صلاح اتجوز ماجي وهو ٢١ سنة في نجريج، وخلفوا مكة ٢٠١٤ وكيان ٢٠٢٠، والإعلام بيوصف حياته كحياة راجل عيلة. [الشرق](https://sports.asharq.com/football/60853/%D8%AD-%D8%A8-%D8%A7%D9%84%D8%B7%D9%81%D9%88%D9%84%D8%A9-%D9%85%D9%86-%D9%87%D9%8A-%D9%85%D8%A7%D8%AC%D9%8A-%D8%B2%D9%88%D8%AC%D8%A9-%D9%85%D8%AD%D9%85%D8%AF-%D8%B5%D9%84%D8%A7%D8%AD/"
   },
   {
    "label": "أستنى لحد ما أستقر في نادي واحد",
    "labelEn": "Wait until I am settled at one club",
    "d": {
     "$": 10.0,
     "h": -1.0,
     "r": 0.0,
     "m": 5.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "تركيز أعلى في السن الحرجة، ومخاطرة إن العلاقة تخلص.",
    "why": ""
   },
   {
    "label": "أتجوز من غير فرح كبير",
    "labelEn": "Marry quietly, no big wedding",
    "d": {
     "$": -5.0,
     "h": 1.0,
     "r": -1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "حل عملي، ومجتمعياً بيتكلموا عليه.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 21,
   "maxAge": 21,
   "where": "any",
   "need": "dating",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d48",
  "n": 48,
  "sec": "life",
  "title": "الفرح: كبير على قد الفلوس ولا صغير؟",
  "titleEn": "The wedding: big, or small?",
  "text": "العيلة عايزة فرح في قاعة كبيرة، والصحاب عايزين \"فرح النجم\". الحساب: قاعة + شبكة + فرش = مبلغ كبير من أول عقد.",
  "textEn": "The family want a wedding in a big hall, and your friends want a star's wedding. The bill: hall, gold, furniture, a big slice of your first contract.",
  "options": [
   {
    "label": "أعمل فرح كبير",
    "labelEn": "Throw the big wedding",
    "d": {
     "$": -70.0,
     "h": 2.0,
     "r": 2.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "ذكرى وسمعة اجتماعية، وضغط مالي في أول سنة، وهي السنة اللي ممكن يحتاج فيها يستثمر في نفسه.",
    "why": ""
   },
   {
    "label": "أعمل فرح صغير وأحوش",
    "labelEn": "Small wedding, keep the money",
    "d": {
     "$": -2,
     "h": 1,
     "r": -1,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "أمان مالي، وكلام في العيلة.",
    "why": ""
   },
   {
    "label": "أعمل فرح في البلد",
    "labelEn": "A wedding back home",
    "d": {
     "$": -5.0,
     "h": 1.0,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "بيبني صورة \"ابن البلد\" اللي بتساوي كتير في مصر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "partner",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d49",
  "n": 49,
  "sec": "life",
  "title": "صاحبك من الطفولة بيطلب فلوس",
  "titleEn": "Your childhood friend wants money",
  "text": "صاحبك اللي كان معاك من الأكاديمية بيطلب ٢٠٠ ألف جنيه \"مشروع صغير\". وبعدها ابن خالته. وبعدها واحد من الشارع. ومفيش حد بيرجّع.",
  "textEn": "The friend who came through the academy with you wants 200,000 pounds for a small project. Then his cousin. Then someone from the street. Nobody pays anything back.",
  "options": [
   {
    "label": "أدّي كل اللي يطلب",
    "labelEn": "Give to everyone who asks",
    "d": {
     "$": -25.0,
     "h": -1.0,
     "r": 3,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "الفلوس بتخلص، والطلبات بتزيد. وفيه حالات وصلت للتهديد والابتزاز.",
    "why": ""
   },
   {
    "label": "أدّي مرة وأقفل الباب",
    "labelEn": "Give once, then close the door",
    "d": {
     "$": -8.0,
     "h": 1.0,
     "r": -1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "بيحمي نفسه، وبيخسر ناس.",
    "why": ""
   },
   {
    "label": "أشغّلهم في مشروع",
    "labelEn": "Put them to work in a business",
    "d": {
     "$": -15.0,
     "h": 1.0,
     "r": 2.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "لو نجح، بيديهم دخل بدل ما يديهم فلوس.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d50",
  "n": 50,
  "sec": "life",
  "title": "أخوك يبقى وكيلك",
  "titleEn": "Your brother as your agent",
  "text": "أخوك الكبير عرض عليك تدير أعمالك. \"أنا بفهم في الفلوس، ومش هاخد منك عمولة\". والوكيل الحالي عنده عروض حقيقية.",
  "textEn": "Your older brother has offered to run your affairs. \"I understand money, and I won't take a commission.\" Your current agent has real offers on the table.",
  "options": [
   {
    "label": "أخلّي أخويا وكيل",
    "labelEn": "Make my brother my agent",
    "d": {
     "$": 5.0,
     "h": 1.0,
     "r": -1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": -2.0
    },
    "delayed": "ثقة كاملة، وسوق أضيق. أغلب الوكلاء من العيلة عندهم شبكة محدودة.",
    "why": "التحليلات بتقول إن سبب اختيار اللاعبين لأقاربهم هو انعدام الثقة في الوكلاء، بس النتيجة غالباً سوق أضعف. [The Athletic](https://www.nytimes.com/athletic/2774884/2021/08/18/messi-and-kane-transfer-tussles-should-footballers-let-a-family-member-be-their-agent/) و[العربية](https://www.alarabiya.net/spor"
   },
   {
    "label": "أفضل مع الوكيل المحترف",
    "labelEn": "Stay with the professional agent",
    "d": {
     "$": -10.0,
     "h": 0.0,
     "r": 0.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 2.0
    },
    "delayed": "عروض أكتر، وعلاقة عائلية متوترة.",
    "why": ""
   },
   {
    "label": "أقسم: أخويا للفلوس والوكيل للسوق",
    "labelEn": "Split it: brother for money, agent for deals",
    "d": {
     "$": -5.0,
     "h": 1.0,
     "r": 0.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 1.0
    },
    "delayed": "حل عملي، بس محتاج عقد واضح وإلا بيحصل نزاع.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "agent",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d51",
  "n": 51,
  "sec": "life",
  "title": "أول شراء كبير: عربية",
  "titleEn": "Your first big buy: a car",
  "text": "عندك أول فلوس حقيقية. عايز عربية كبيرة. واحد \"رجل أعمال\" صاحبك بيقول \"أنا هجيبلك واحدة مستوردة بسعر حلو\".",
  "textEn": "You have your first real money. You want a big car. A friend who calls himself a businessman says he can get you an imported one at a good price.",
  "options": [
   {
    "label": "أشتري من تاجر بفاتورة",
    "labelEn": "Buy from a dealer, with a receipt",
    "d": {
     "$": -10.0,
     "h": 2.0,
     "r": 0.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "مفيش مشاكل، وفلوس متبقية.",
    "why": ""
   },
   {
    "label": "أشتري من صاحبي من غير ورق",
    "labelEn": "Buy from my friend, no papers",
    "d": {
     "$": -8,
     "h": 1,
     "r": -1,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "خسارة كاملة ومحكمة.",
    "why": "محمد مجدي أفشة (الأهلي) اتعرض لقضية نصب على ١٣ مليون جنيه بحجة شراء سيارة، والقضية وصلت محكمة جنح القاهرة الجديدة في فبراير ٢٠٢٥. [القاهرة ٢٤](https://www.cairo24.com/2156855)"
   },
   {
    "label": "أستأجر وأستثمر الباقي",
    "labelEn": "Rent one, invest the rest",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": 5.0,
     "h": -1
    },
    "delayed": "قرار ممل، بس بيحمي رأس المال.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "minMoney": 0.15,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d52",
  "n": 52,
  "sec": "life",
  "title": "مشروع أو عقار",
  "titleEn": "A business or property",
  "text": "معاك مبلغ كبير. صاحبك بيقول \"العقار أأمن حاجة\". وواحد تاني بيقول \"مطعم/كافيه بيجيب دخل شهري\". ومحاسب بيقول \"شهادات في البنك\".",
  "textEn": "You have a large sum. A friend says property is the safest thing. Another says a restaurant or cafe brings monthly income. An accountant says bank certificates.",
  "options": [
   {
    "label": "أشتري عقار",
    "labelEn": "Buy property",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 1,
     "k": 0.0,
     "$": -60,
     "h": 2
    },
    "delayed": "أأمن، بس ممكن يتنصب عليه في مشروع وهمي.",
    "why": ""
   },
   {
    "label": "أعمل مشروع مع صاحبي",
    "labelEn": "Start a business with my friend",
    "d": {
     "$": -20.0,
     "h": 1.0,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "ممكن يبقى دخل بعد الاعتزال، وممكن يبقى خسارة وشراكة مكسورة.",
    "why": ""
   },
   {
    "label": "أحطها في شهادات",
    "labelEn": "Put it in bank certificates",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": 0.0,
     "$": -5,
     "h": 1
    },
    "delayed": "أمان، بس عائد أقل من التضخم في مصر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "minMoney": 0.3,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d53",
  "n": 53,
  "sec": "life",
  "title": "العقد الرسمي والضرايب",
  "titleEn": "The official contract and tax",
  "text": "النادي عارض عليك عقدين: واحد رسمي بمبلغ أقل، وواحد \"بينك وبينهم\" بمبلغ أكبر. المحاسب بيقول \"ده عادي في مصر\". الضرايب على العقود الرياضية بتتخصم قبل التوثيق.",
  "textEn": "The club has offered you two contracts: one official at a lower figure, and one between you and them at a higher one. The accountant says that is normal in Egypt. Tax on sports contracts is deducted before registration.",
  "options": [
   {
    "label": "أوقّع الرسمي بس",
    "labelEn": "Sign only the official one",
    "d": {
     "$": -2,
     "h": 0.0,
     "r": 1,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "أمان قانوني كامل، ومبلغ أقل في إيده.",
    "why": ""
   },
   {
    "label": "أوقّع الاتنين",
    "labelEn": "Sign both",
    "d": {
     "$": 30.0,
     "h": 1.0,
     "r": -2.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "خطر حقيقي: مخالفة قانونية، ومشكلة مع مصلحة الضرائب، وخلاف مع النادي لو حصل نزاع.",
    "why": ""
   },
   {
    "label": "أعمل هيكل شرعي مع محاسب",
    "labelEn": "Set up a proper structure with an accountant",
    "d": {
     "$": -5.0,
     "h": 1.0,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "أنضف طريقة، وهي اللي بيعملها المحترفين في أوروبا.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d54",
  "n": 54,
  "sec": "life",
  "title": "السوشيال ميديا",
  "titleEn": "Social media",
  "text": "عندك حساب كبير. في ليلة، حد نشر محادثات قديمة لك، والكلام بقى قضية رأي عام. النادي بيتابع، والاتحاد كمان.",
  "textEn": "You have a big account. Overnight someone posts old conversations of yours, and it becomes a public case. The club is watching, and so is the federation.",
  "options": [
   {
    "label": "أمسح الحساب وأعتذر",
    "labelEn": "Delete the account and apologise",
    "d": {
     "$": -2.0,
     "h": -1.0,
     "r": 1.0,
     "m": 0.0,
     "t": 1.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "بيعدّي، بس \"الفضيحة\" بتفضل في جوجل.",
    "why": ""
   },
   {
    "label": "أكمّل وأقول دي حاجة شخصية",
    "labelEn": "Carry on: it is personal",
    "d": {
     "$": 0.0,
     "h": 0.0,
     "r": -2.0,
     "m": -10.0,
     "t": -1.0,
     "f": 0.0,
     "k": -1.0
    },
    "delayed": "ممكن النادي يستبعده لأسباب تأديبية، وممكن الاتحاد يوقفه.",
    "why": ""
   },
   {
    "label": "أوكّل محامي وأشتكي",
    "labelEn": "Get a lawyer and sue",
    "d": {
     "$": -5.0,
     "h": -1.0,
     "r": 2,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "قانونياً سليم، وإعلامياً بيطوّل القصة.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "minFame": 25,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d55",
  "n": 55,
  "sec": "life",
  "title": "الدراسة مع الكورة",
  "titleEn": "Studying alongside football",
  "text": "إنت في أول موسم احترافي. أهلك عايزينك تكمّل جامعة. التمرين الصبح، والمحاضرات بالليل، والماتشات في النص.",
  "textEn": "You are in your first pro season. Your family want you to finish university. Training in the morning, lectures at night, matches in between.",
  "options": [
   {
    "label": "أكمّل دراستي",
    "labelEn": "Stay in education",
    "out": [
     "الشهادة في إيده، والكورة بقت أسهل بعدها.",
     "The certificate is in his hand, and football got easier after it."
    ],
    "d": {
     "$": -5.0,
     "h": 1.0,
     "r": 2.0,
     "m": -10.0,
     "t": 0.0,
     "f": -1.0,
     "k": 0.0
    },
    "delayed": "شهادة بعد الكورة، وده أمان حقيقي: نسبة اللي بيكملوا من الأكاديميات ٤٪.",
    "why": "أبو تريكة اتخرج من كلية الآداب قسم التاريخ جامعة القاهرة، وده جزء من صورته العامة في مصر. [BBC عربي](https://www.bbc.com/arabic/sports-38665688)"
   },
   {
    "label": "أسيب الدراسة وأركز في الكورة",
    "labelEn": "Drop school, focus on football",
    "d": {
     "$": 0.0,
     "h": 0.0,
     "r": -1.0,
     "m": 10.0,
     "t": 1.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "تركيز كامل، وصفر خطة بديلة.",
    "why": ""
   },
   {
    "label": "أكمّل أونلاين وبعد الاعتزال",
    "labelEn": "Study online, finish after retirement",
    "out": [
     "خلّص دراسته بالليل، والنهار للكورة.",
     "He finished his studies at night and kept the days for football."
    ],
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": -1,
     "r": 1.0,
     "k": 0.0,
     "$": 0.0,
     "h": 0.0
    },
    "delayed": "حل وسط واقعي جداً في ٢٠٢٦.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "maxSeasons": 1,
   "minAge": 19,
   "maxAge": 22,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d56",
  "n": 56,
  "sec": "life",
  "title": "تبني في بلدك؟",
  "titleEn": "Do you build back home?",
  "text": "إنت نجحت. قريتك أو حيك بيبصّ لك. عايز تبني حاجة: مسجد، وحدة إسعاف، مدرسة، أو ملعب.",
  "textEn": "You made it. Your village or neighbourhood looks to you. You want to build something: a mosque, an ambulance unit, a school, a pitch.",
  "options": [
   {
    "label": "أبني مشروع خيري في بلدي",
    "labelEn": "Build something for my town",
    "d": {
     "$": -15.0,
     "h": 3.0,
     "r": 3.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "مكانة اجتماعية بتفضل بعد الاعتزال، وبتفتحله أبواب (مجلس النواب، إدارة نادي، إعلانات).",
    "why": "محمد صلاح تبرع بمبلغ كبير لبناء معهد أزهري ووحدة إسعاف في نجريج (١٩ مليون جنيه حسب عمدة القرية)، ووحدات إسعاف وتانك أكسجين في بسيون. [الوطن — ١٩ مليون](https://www.elwatannews.com/news/details/4887626) و[الوطن — الأكسجين](https://www.elwatannews.com/news/details/5198539) و[اليوم السابع](https://www."
   },
   {
    "label": "أبني بيت لعيلتي بس",
    "labelEn": "Just build my family a house",
    "d": {
     "$": -10.0,
     "h": 2.0,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "أمان للعيلة، ومفيش أثر عام.",
    "why": ""
   },
   {
    "label": "أستثمر في نفسي",
    "labelEn": "Invest in myself",
    "d": {
     "$": 5.0,
     "h": 0.0,
     "r": -1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "فلوس أكتر، وسمعة أقل.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "minRep": 25,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d57",
  "n": 57,
  "sec": "life",
  "title": "القمار",
  "titleEn": "Gambling",
  "text": "بقيت بتلعب كوتشينة أو أونلاين مع صحابك. الخسائر بقت كبيرة. حد عرض عليك \"قرض سريع\".",
  "textEn": "You have been playing cards or betting online with your friends. The losses are big now. Someone offers you a quick loan.",
  "options": [
   {
    "label": "أوقف وأحكي لحد أثق فيه",
    "labelEn": "Stop and tell someone I trust",
    "d": {
     "$": -20.0,
     "h": 1.0,
     "r": 0.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "بيوقف النزيف.",
    "why": ""
   },
   {
    "label": "أكمّل لأرجّع اللي خسرته",
    "labelEn": "Keep going to win it back",
    "d": {
     "$": 40,
     "h": -2,
     "r": -2.0,
     "m": -20.0,
     "t": -1.0,
     "f": -1.0,
     "k": -1.0
    },
    "delayed": "الخسارة الكاملة، واحتمال ديون وتهديد.",
    "why": "قصص الإفلاس في الكورة بتحكي نفس النمط: قمار + وكلاء + طلاق. [الجزيرة — ٧ قصص إفلاس](https://www.aljazeera.net/sport/2026/10/9/%d8%ab%d8%b1%d9%88%d8%a7%d8%aa-%d9%84%d8%a7%d8%b9%d8%a8%d9%8a-%d9%83%d8%b1%d8%a9-%d8%a7%d9%84%d9%82%d8%af%d9%85-%d9%82%d8%b6%d8%a7%d9%8a%d8%a7-%d9%85%d8%ad%d8%a7%d9%83%d9%85)"
   },
   {
    "label": "أطلب مساعدة النادي",
    "labelEn": "Ask the club for help",
    "d": {
     "$": -10.0,
     "h": 1.0,
     "r": -1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "النادي بيساعده، بس بيعرف حاجة شخصية عنه.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "minMoney": 0.06,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d58",
  "n": 58,
  "sec": "life",
  "title": "الطلاق",
  "titleEn": "Divorce",
  "text": "الجواز مش ماشي. مراتك عايزة تنفصل، ومحاميها بيطالب بنص اللي اتبنى بعد الجواز.",
  "textEn": "The marriage is not working. Your wife wants out, and her lawyer is asking for half of what was built after the wedding.",
  "options": [
   {
    "label": "أتفاوض على تسوية",
    "labelEn": "Negotiate a settlement",
    "d": {
     "$": -30.0,
     "h": -1.0,
     "r": -1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "خسارة مالية محدودة، وهدوء.",
    "why": ""
   },
   {
    "label": "أروح المحكمة",
    "labelEn": "Go to court",
    "d": {
     "$": -20,
     "h": -2.0,
     "r": -1.0,
     "m": -10.0,
     "t": 0.0,
     "f": -1.0,
     "k": 0.0
    },
    "delayed": "ممكن يخسر أكتر، وسنتين من التوتر.",
    "why": ""
   },
   {
    "label": "أسيب كل حاجة وأبدأ من جديد",
    "labelEn": "Leave it all and start again",
    "d": {
     "$": -70.0,
     "h": -1.0,
     "r": 0.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "بداية نظيفة، وخسارة كبيرة.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 19,
   "maxAge": 40,
   "where": "any",
   "need": "married",
   "sinceMarriage": 1,
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d59",
  "n": 59,
  "sec": "life",
  "title": "عيلتك معاك في الخليج ولا في مصر؟",
  "titleEn": "Your family: with you in the Gulf, or back home?",
  "text": "إنت محترف في الخليج. مراتك مش متأقلمة، وعيالك في مدارس مختلفة، وأمك عايزة ترجع مصر. النادي بيوفر سكن ومدارس، بس البيت مش مستقر.",
  "textEn": "You are playing in the Gulf. Your wife has not settled, your children are in different schools, and your mother wants to go back to Egypt. The club provides housing and schools, but the home is not steady.",
  "options": [
   {
    "label": "أجيب العيلة كلها",
    "labelEn": "Bring the whole family",
    "out": [
     "البيت استقر، والمستوى طلع.",
     "The home settled, and his level went up."
    ],
    "d": {
     "$": -15.0,
     "h": 2.0,
     "r": 0.0,
     "m": 5.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "استقرار نفسي، وأداء أحسن. الأندية الخليجية فعلاً بتوفر مزايا للسكن والتعليم للاعبين الأجانب. [فوربس — كيف يعتني الدوري السعودي بنجومه](https://www.forbes.com/sites/steveprice/2025/05/16/how-the-saudi-pro-league-looks-after-its-superstars/)",
    "why": ""
   },
   {
    "label": "أسيبهم في مصر وأبعت فلوس",
    "labelEn": "Leave them in Egypt, send money",
    "out": [
     "قعد لوحده، والمستوى نزل من غير ما حد يعرف السبب.",
     "He sat alone, and his level dropped without anyone knowing why."
    ],
    "d": {
     "$": -10.0,
     "h": -2.0,
     "r": 1.0,
     "m": -10.0,
     "t": 0.0,
     "f": -1.0,
     "k": 0.0
    },
    "delayed": "الوحدة بتضرب الأداء، وده اللي بيحصل مع مغتربين كتير.",
    "why": ""
   },
   {
    "label": "مراتي تيجي والعيال في مصر",
    "labelEn": "Wife comes, kids stay in Egypt",
    "d": {
     "$": -8.0,
     "h": 0.0,
     "r": 0.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "حل نصفي، ومشاكل تعليم العيال.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "needAll": ["married", "kids"],
   "minAge": 19,
   "maxAge": 40,
   "where": "gulf",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d60",
  "n": 60,
  "sec": "life",
  "title": "التخطيط للمستقبل",
  "titleEn": "Planning for the future",
  "text": "عندك ٢٦ سنة وبدأت تحس إن المسيرة قصيرة. محاسب عارض عليك خطة: تأمين على الإصابة، واستثمار طويل المدى، وصندوق طوارئ.",
  "textEn": "You are 26 and starting to feel how short a career is. An accountant offers a plan: injury insurance, a long-term investment, and an emergency fund.",
  "options": [
   {
    "label": "أعمل خطة كاملة",
    "labelEn": "Put the full plan in place",
    "out": [
     "الفلوس اتحفظت، والإصابة مجتش فجأة عليه.",
     "The money was put away, and the injury didn't catch him out."
    ],
    "d": {
     "$": -12.0,
     "h": 2,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "أمان حقيقي، لأن متوسط المسيرة قصير والإصابات واردة (٦٥٪ بس بيرجعوا لمستواهم بعد الصليبي).",
    "why": ""
   },
   {
    "label": "أستنى لما أكبر وأقرر بعدين",
    "labelEn": "Wait until I am older and decide then",
    "out": [
     "السن عدّى، والفلوس مشيت أسرع منه.",
     "The years passed, and the money went faster than he did."
    ],
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 0.0,
     "k": -1,
     "$": 12.0,
     "h": 1.0
    },
    "delayed": "خطر كبير. روبرتو كارلوس قال إنه خطط ومع ذلك خسر ٩٩٪ من ثروته. [ماركا](https://www.marca.com/en/football/2026/09/25/roberto-carlos-explains-his-ruin-they-left-my-account-at-zero-i-lost-99-of-what-i-earned-in-football.html)",
    "why": ""
   },
   {
    "label": "أسيب وكيلي يدير كل حاجة",
    "labelEn": "Let my agent run all of it",
    "d": {
     "$": -5.0,
     "h": 1.0,
     "r": 1,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "أسهل، وخطر أكبر لو الوكيل مش أمين.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 26,
   "maxAge": 26,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d61",
  "n": 61,
  "sec": "life",
  "title": "بعد الاعتزال: تدريب ولا إدارة ولا شغل بره الكورة؟",
  "titleEn": "After football: coaching, a boardroom, or something else?",
  "text": "لسه بتلعب، بس عندك ٣٣ سنة وعارف إن النهاية قريبة. عندك فرصة تبدأ دراسة تدريب، أو تستثمر في شركة، أو تشتغل في الإدارة.",
  "textEn": "You are still playing, but you are 33 and you know the end is close. You have a chance to start coaching study, put money into a company, or move into the boardroom.",
  "options": [
   {
    "label": "أبدأ رخصة التدريب من دلوقتي",
    "labelEn": "Start the coaching badge now",
    "out": [
     "بقى عنده شغل بعد الكورة قبل ما يعتزل.",
     "He had work after football before he ever retired."
    ],
    "d": {
     "$": -5.0,
     "h": 2.0,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "باب شغل بعد الاعتزال. حراس المرمى والمهاجمين الكبار بيكملوا كمدرسين، وده مسار شائع. مثال: عصام الحضري كمل كمدرب حراس بعد مسيرة طويلة. [ويكيبيديا](https://en.wikipedia.org/wiki/Essam_El-Hadary)",
    "why": ""
   },
   {
    "label": "أستثمر في شركة",
    "labelEn": "Put money into a business",
    "d": {
     "$": -15.0,
     "h": 3,
     "r": 1.0,
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "k": 0.0
    },
    "delayed": "دخل بعد الاعتزال، ومخاطرة خسارة.",
    "why": ""
   },
   {
    "label": "أشتغل في الإدارة أو الإعلام",
    "labelEn": "Go into the boardroom or the media",
    "d": {
     "m": 0.0,
     "t": 0.0,
     "f": 0.0,
     "r": 2.0,
     "k": 0.0,
     "$": 5.0,
     "h": -1
    },
    "delayed": "دخل ومكانة، وده كمان مسار شائع في مصر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 33,
   "maxAge": 33,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "p62",
  "n": 62,
  "sec": "extra",
  "title": "الديربي: الأهلي والزمالك",
  "titleEn": "The derby: Ahly and Zamalek",
  "text": "المدرب بيقولك إن الديربي مش ماتش عادي، والجمهور بيسأل عليك في الشارع. لو لعبت وهزأت، هتبقى نجم البلد. لو خسرت، هيتقال إنك بتضيع في الماتشات الكبيرة.",
  "textEn": "The coach tells you the derby is not a normal game, and strangers stop you in the street. Play well and the whole country knows your name. Lose it and they say you vanish in the big ones.",
  "options": [
   {
    "label": "ألعب على المسؤولية وأنا متوتر",
    "labelEn": "Play with the weight on me",
    "d": {
     "m": 10,
     "t": 1,
     "f": -1,
     "r": 2,
     "h": -1
    },
    "alt": "الماتش عدّى وإنت واقف في مكانك، والجمهور شاف إنك راجل الماتشات الكبيرة.",
    "altBad": "التوتر بان في أول كورة، والغلطة كانت سبب الهدف."
   },
   {
    "label": "ألعب حر ومش بحسب حاجة",
    "labelEn": "Play free, count nothing",
    "d": {
     "m": 10,
     "t": -1,
     "f": 0,
     "r": 1,
     "h": 2
    },
    "alt": "الحرية طلعت صح، والماتش بقى اسمه.",
    "altBad": "الحرية خلّت المدرب يشيله في نص الماتش."
   },
   {
    "label": "أطلب أقعد على الدكة",
    "labelEn": "Ask to sit it out",
    "d": {
     "m": -30,
     "t": -2,
     "f": 2,
     "r": -2,
     "h": 1
    },
    "alt": "قعدته ما اتكلمش فيها حد، والمدرب حطّه في اللي بعده.",
    "altBad": "الجمهور قال إنه هرب من الديربي، والكلام لزق."
   }
  ],
  "trig": {
   "minAge": 18,
   "maxAge": 34,
   "where": "eg",
   "chance": 0.5
  }
 },
 {
  "id": "p63",
  "n": 63,
  "sec": "extra",
  "title": "الديربي: المشجعين على باب التدريب",
  "titleEn": "The derby: fans at the training gate",
  "text": "قبل الديربي بمية ساعة، مئات المشجعين وقفوا على بوابة التمرين وعايزين يشوفوك. الأمن بيقول إن الخروج من الباب ده مش آمن، والباب التاني بعيد عنهم.",
  "textEn": "Two hours before the derby, hundreds of fans are at the training gate and they want to see you. Security says the front gate is not safe and the other gate is out of their way.",
  "options": [
   {
    "label": "أخرج لهم وأسلّم عليهم",
    "labelEn": "Go out and greet them",
    "d": {
     "r": 2,
     "f": -1,
     "t": -1,
     "h": 2
    }
   },
   {
    "label": "أخرج من الباب التاني",
    "labelEn": "Leave by the back gate",
    "d": {
     "r": -1,
     "t": 1,
     "h": 0
    }
   },
   {
    "label": "أطلب من النادي يخرج حد يكلمهم",
    "labelEn": "Ask the club to send someone out",
    "d": {
     "r": 0,
     "t": 0,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 18,
   "maxAge": 34,
   "where": "eg",
   "chance": 0.4
  }
 },
 {
  "id": "p64",
  "n": 64,
  "sec": "extra",
  "title": "الديربي: التحام أول دقيقة",
  "titleEn": "The derby: a tackle in the first minute",
  "text": "أول دقيقة في الديربي، والكورة بينك وبين لاعب معروف بالخشونة. لو دخلتله قوي هتكسب الجمهور وتاخد كارت. لو سبتها، هو اللي هيدخل عليك.",
  "textEn": "First minute of the derby, the ball is between you and the player everyone knows for going in hard. Go in strong and the crowd is yours, with a card to go with it. Pull out and he goes in on you.",
  "options": [
   {
    "label": "أدخل قوي وأكسب الجمهور",
    "labelEn": "Go in hard and take the crowd",
    "d": {
     "r": 2,
     "t": 1,
     "f": -2,
     "h": 1
    }
   },
   {
    "label": "أسيبها وألعب بالعقل",
    "labelEn": "Pull out and play smart",
    "d": {
     "r": -1,
     "t": 0,
     "f": 1,
     "h": -1
    }
   },
   {
    "label": "أستفزه بالكلام",
    "labelEn": "Wind him up",
    "d": {
     "r": 1,
     "t": 0,
     "f": -1,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 34,
   "chance": 0.4
  }
 },
 {
  "id": "p65",
  "n": 65,
  "sec": "extra",
  "title": "الديربي: الهدف في الوقت بدل الضايع",
  "titleEn": "The derby: a goal in stoppage time",
  "text": "الدقيقة ٩٤، والنتيجة تعادل. الكورة جاتلك في المنطقة وانت لوحدك مع الحارس. المدرب بيصرخ، والملعب ساكت.",
  "textEn": "94th minute, the game is level, the ball falls to you alone with the keeper. The coach is screaming and the ground has gone quiet.",
  "options": [
   {
    "label": "أسدد على طول",
    "labelEn": "Hit it first time",
    "d": {
     "m": 5,
     "t": 2,
     "r": 2,
     "h": 1,
     "f": -1.0
    }
   },
   {
    "label": "أهديها وأدور على زميل",
    "labelEn": "Take a touch and look for a teammate",
    "d": {
     "m": 5,
     "t": -1,
     "r": 0,
     "h": -1
    }
   },
   {
    "label": "أجري بيها للركنة وأكسب وقت",
    "labelEn": "Run it to the corner and kill the clock",
    "d": {
     "m": 5,
     "t": -2,
     "r": -1,
     "h": 0
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 34,
   "chance": 0.35
  }
 },
 {
  "id": "p66",
  "n": 66,
  "sec": "extra",
  "title": "وكيلك عايز عمولة زيادة",
  "titleEn": "Your agent wants a bigger cut",
  "text": "وكيلك بيقول إنه تعب في الصفقة الجديدة وعايز نسبة أكبر من غير ما يقولك قبل ما توقّع. هو اللي جابلك العرض، بس الرقم اللي بيطلبه مش في العقد.",
  "textEn": "Your agent says he worked the new deal and wants a bigger cut, raised after you signed. He is the one who brought the offer, but the number is not in the contract.",
  "options": [
   {
    "label": "أدفعله وأحافظ على العلاقة",
    "labelEn": "Pay him and keep the relationship",
    "d": {
     "$": -15,
     "h": 1,
     "t": 0
    }
   },
   {
    "label": "أرفض وأفكر أغير وكيل",
    "labelEn": "Refuse and think about changing agent",
    "d": {
     "$": 0,
     "h": -2,
     "k": -1
    }
   },
   {
    "label": "أتفق معاه على نسبة من الجاي",
    "labelEn": "Agree a cut of the next deal",
    "d": {
     "$": -5,
     "h": 0,
     "k": 1
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 34,
   "need": "agent",
   "chance": 0.5
  }
 },
 {
  "id": "p67",
  "n": 67,
  "sec": "extra",
  "title": "وكيلك بيبيعك لنادي مش عايزه",
  "titleEn": "Your agent is selling you to a club you do not want",
  "text": "وكيلك جابلِك عرض من نادي أقل، بس عمولته فيه أعلى. بيقولك إن الدقائق هناك مضمونة، وانت عارف إن الدوري هناك أضعف.",
  "textEn": "Your agent brings an offer from a smaller club where his commission is bigger. He says the minutes are guaranteed; you know the league is weaker.",
  "options": [
   {
    "label": "أوافق وألعب",
    "labelEn": "Agree and play",
    "d": {
     "m": 25,
     "t": -1,
     "r": -1,
     "$": 20,
     "h": -1
    }
   },
   {
    "label": "أرفض وأفضل مكاني",
    "labelEn": "Refuse and stay",
    "d": {
     "m": -15,
     "t": 1,
     "r": 1,
     "$": -5,
     "h": 1
    }
   },
   {
    "label": "أكلم النادي الكبير بنفسي",
    "labelEn": "Call the bigger club myself",
    "d": {
     "m": 5,
     "t": 0,
     "r": 1,
     "k": 1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 33,
   "need": "agent",
   "chance": 0.45
  }
 },
 {
  "id": "p68",
  "n": 68,
  "sec": "extra",
  "title": "وكيلك بقى نجم أكبر منك",
  "titleEn": "Your agent is becoming the story",
  "text": "وكيلك بقى بيتكلم في التلفزيون أكتر منك، وبيقول قرارات منسوبة ليك مش عارفها. الناس بقت تسميه «وكيل اللاعبين».",
  "textEn": "Your agent is on TV more than you are, announcing decisions in your name you never made. People are starting to call him the players' agent.",
  "options": [
   {
    "label": "أكلمه وحدد الحدود",
    "labelEn": "Sit him down and set limits",
    "d": {
     "t": 1,
     "h": 1,
     "k": -1
    }
   },
   {
    "label": "أسيبها — هو بيجيب شغل",
    "labelEn": "Leave it, he brings work",
    "d": {
     "k": 1,
     "r": -1,
     "h": -1
    }
   },
   {
    "label": "أغير وكيل بهدوء",
    "labelEn": "Change agent quietly",
    "d": {
     "$": -10,
     "h": 0,
     "k": 1,
     "t": -1
    }
   }
  ],
  "trig": {
   "minAge": 22,
   "maxAge": 34,
   "need": "agent",
   "chance": 0.4
  }
 },
 {
  "id": "p69",
  "n": 69,
  "sec": "extra",
  "title": "وكيلك عايز يوديك الخليج",
  "titleEn": "Your agent wants the Gulf",
  "text": "وكيلك بيقول إن الخليج فلوسه أكتر من أوروبا، وإنك هتندم لو ما أخدتش العرض. انت لسه عندك حلم أوروبي.",
  "textEn": "Your agent says the Gulf pays more than Europe and you will regret not taking it. You still have the European dream.",
  "options": [
   {
    "label": "أسمع كلامه وأروح الخليج",
    "labelEn": "Listen and take the Gulf",
    "d": {
     "$": 150,
     "m": 10,
     "r": -2,
     "k": -1,
     "h": -1
    }
   },
   {
    "label": "أرفض وأكمل في أوروبا",
    "labelEn": "Refuse and stay in Europe",
    "d": {
     "$": -20,
     "m": 0,
     "r": 2,
     "k": 2,
     "h": 1
    }
   },
   {
    "label": "أخليه يجيب العرض ويقرر النادي",
    "labelEn": "Let him bring it and let the club decide",
    "d": {
     "$": 30,
     "k": 1,
     "h": -1
    }
   }
  ],
  "trig": {
   "where": "notgulf",
   "minAge": 23,
   "maxAge": 32,
   "need": "agent",
   "chance": 0.4
  }
 },
 {
  "id": "p70",
  "n": 70,
  "sec": "extra",
  "title": "إعلام: برنامج بيقول إنك خلصت",
  "titleEn": "A show says you are finished",
  "text": "محلل معروف قال في برنامج إنك «خلصت» وإن النادي بيضيع فلوسه فيك. اللقطة بقت viral، وكل الناس بتتكلم عنها.",
  "textEn": "A well-known pundit said on air that you are finished and the club is wasting money on you. The clip is everywhere and everyone has an opinion.",
  "options": [
   {
    "label": "أرد في التلفزيون",
    "labelEn": "Answer on TV",
    "d": {
     "r": 1,
     "t": -1,
     "h": -1
    }
   },
   {
    "label": "أسكت وأرد على الملعب",
    "labelEn": "Say nothing and answer on the pitch",
    "d": {
     "m": 10,
     "t": 1,
     "r": 2,
     "h": 1,
     "f": -1.0
    }
   },
   {
    "label": "أعمل بوست طويل أشرح فيه",
    "labelEn": "Post a long statement",
    "d": {
     "r": 3,
     "t": -1,
     "h": -1,
     "k": -1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 34,
   "chance": 0.45
  }
 },
 {
  "id": "p71",
  "n": 71,
  "sec": "extra",
  "title": "إعلام: صحفي عايز قصة عن غرفة الملابس",
  "titleEn": "A journalist wants a dressing-room story",
  "text": "صحفي بيكلمك وبيقول إنه عنده معلومات عن مشاكل في غرفة الملابس، وعايز منك تأكيد. لو اتكلمت، الصفحات هتتقلب على المدرب.",
  "textEn": "A journalist says he has a story about problems in the dressing room and wants you to confirm it. If you talk, the back pages turn on the coach.",
  "options": [
   {
    "label": "أتكلم وأقول الحقيقة",
    "labelEn": "Talk and tell the truth",
    "d": {
     "r": 1,
     "t": -3,
     "h": 1
    }
   },
   {
    "label": "أرفض وأقفل الموضوع",
    "labelEn": "Refuse and shut it down",
    "d": {
     "t": 2,
     "r": -1,
     "h": -1
    }
   },
   {
    "label": "أقول كلام عام ومفهوش حاجة",
    "labelEn": "Give a nothing answer",
    "d": {
     "t": 0,
     "r": -1,
     "h": 0
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 34,
   "chance": 0.4
  }
 },
 {
  "id": "p72",
  "n": 72,
  "sec": "extra",
  "title": "إعلام: كاميرا بتصورك في مطعم",
  "titleEn": "A camera catches you at a restaurant",
  "text": "صورة ليك في مطعم فخم الساعة واحدة بالليل قبل ماتش مهم بثلاث أيام. الصورة بقت على كل الجرائد.",
  "textEn": "A photo of you in an expensive restaurant at one in the morning, three days before a big game. It is in every paper.",
  "options": [
   {
    "label": "أعتذر للجمهور والمدرب",
    "labelEn": "Apologise to the fans and the coach",
    "d": {
     "t": 1,
     "r": 1,
     "h": -1
    }
   },
   {
    "label": "أقول إنها حياتي الشخصية",
    "labelEn": "Say it is my private life",
    "d": {
     "t": -1,
     "r": -1,
     "h": 2
    }
   },
   {
    "label": "أسكت وأتمرن بجد",
    "labelEn": "Say nothing and train hard",
    "d": {
     "m": 5,
     "t": 1,
     "r": 0,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 33,
   "chance": 0.45
  }
 },
 {
  "id": "p73",
  "n": 73,
  "sec": "extra",
  "title": "إعلام: بيقولوا إنك بتتمارض",
  "titleEn": "They say you are faking it",
  "text": "غيبت عن التمرين يومين بسبب شد عضلي، والصحافة بتقول إنك بتتمارض عشان مش عايز تلعب الماتش الجاي.",
  "textEn": "You missed two days with a muscle strain and the press says you are faking it to skip the next game.",
  "options": [
   {
    "label": "أطلع تقرير طبي",
    "labelEn": "Release the medical report",
    "d": {
     "t": 1,
     "r": -1,
     "h": 0
    }
   },
   {
    "label": "ألعب وأنا مش جاهز",
    "labelEn": "Play anyway",
    "d": {
     "m": 10,
     "f": -2,
     "t": 1,
     "r": 1
    }
   },
   {
    "label": "أكمل العلاج وأسكت",
    "labelEn": "Finish the treatment and say nothing",
    "d": {
     "m": -10,
     "f": 2,
     "t": -1,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 34,
   "chance": 0.4
  }
 },
 {
  "id": "p74",
  "n": 74,
  "sec": "extra",
  "title": "مجلس الإدارة عايز يبيعك",
  "titleEn": "The board want the sale",
  "text": "النادي محتاج فلوس قبل نهاية السنة المالية، وجالك عرض من نادي تاني. المدرب مش عايز يمشيك، بس المجلس هو اللي بيدفع المرتبات.",
  "textEn": "The club needs cash before the end of the financial year and an offer has come in. The coach does not want to lose you, but the board pay the wages.",
  "options": [
   {
    "label": "أوافق على البيع وأمشي للنادي اللي عايزني",
    "labelEn": "Agree to the sale and go where they want me",
    "d": {
     "$": 120,
     "k": 3,
     "t": -1,
     "h": -1
    }
   },
   {
    "label": "أرفض وأقعد على الدكة",
    "labelEn": "Refuse and sit on the bench",
    "d": {
     "t": -2,
     "k": -2,
     "m": -15,
     "h": 1
    }
   },
   {
    "label": "أطلب إنهم يبيعوا حد تاني",
    "labelEn": "Tell them to sell someone else",
    "d": {
     "t": 1,
     "h": -2,
     "k": -1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 33,
   "where": "any",
   "need": "",
   "chance": 0.45,
   "once": true
  }
 },
 {
  "id": "p75",
  "n": 75,
  "sec": "extra",
  "title": "يوم الكشف الطبي",
  "titleEn": "Deadline day medical",
  "text": "الصفقة خلصت والكشف الطبي لقى حاجة في ركبتك. لو قلت الحقيقة ممكن الصفقة تقع، ولو سكتت هتلعب على ركبة مش سليمة.",
  "textEn": "The deal is done and the medical finds something in your knee. Tell the truth and the move may collapse; stay quiet and you play on a knee that is not right.",
  "options": [
   {
    "label": "أمضي وأخبي",
    "labelEn": "Sign and say nothing",
    "d": {
     "$": 60,
     "f": -2,
     "t": 1,
     "r": 1
    }
   },
   {
    "label": "أقول للمدير الطبي الحقيقة",
    "labelEn": "Tell the club doctor the truth",
    "d": {
     "$": -30,
     "f": 2,
     "t": -1,
     "h": 1
    }
   },
   {
    "label": "أرفض الانتقال كله",
    "labelEn": "Call the whole move off",
    "d": {
     "k": -2,
     "t": 1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p76",
  "n": 76,
  "sec": "extra",
  "title": "صفقة المقايضة",
  "titleEn": "The swap deal",
  "text": "النادي عايز يجيب مهاجم تاني، والطريقة الوحيدة إنك تكون أنت جزء من الصفقة: يمشيك لنادي تاني وياخد هو اللاعب.",
  "textEn": "The club wants another forward, and the only way to fund it is to make you part of the deal: you go the other way.",
  "options": [
   {
    "label": "أوافق على المقايضة وأمشي",
    "labelEn": "Agree to the swap and go",
    "d": {
     "m": 15,
     "t": 1,
     "k": -1,
     "h": -1
    }
   },
   {
    "label": "أرفض وأثبت نفسي هنا",
    "labelEn": "Refuse and prove myself here",
    "d": {
     "t": -1,
     "k": 2,
     "h": 1
    }
   },
   {
    "label": "أشوف النادي التاني الأول",
    "labelEn": "Look at the other club first",
    "d": {
     "$": 10,
     "k": 1,
     "t": -1
    }
   }
  ],
  "trig": {
   "needPos": ["ST", "W", "AM"],
   "minAge": 20,
   "maxAge": 32,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p77",
  "n": 77,
  "sec": "extra",
  "title": "الشرط الجزائي اتفعّل",
  "titleEn": "The release clause is triggered",
  "text": "نادي كبير دفع الشرط الجزائي في عقدك، ومجلسك مش قادر يرفض. انت مش في إيدك حاجة غير إنك تتفاوض على شروطك.",
  "textEn": "A big club has paid the release clause in your contract and your board cannot refuse. The only thing left in your hands is your own terms.",
  "options": [
   {
    "label": "أروح، مش بإيدي حاجة",
    "labelEn": "Go, there is nothing to decide",
    "d": {
     "$": 80,
     "k": 2,
     "h": -2
    }
   },
   {
    "label": "أتفاوض على مرتب أعلى وأقعد",
    "labelEn": "Renegotiate a bigger wage and stay",
    "d": {
     "$": 40,
     "t": -1,
     "h": 1
    }
   },
   {
    "label": "أطلب نسبة من الصفقة",
    "labelEn": "Demand a cut of the fee",
    "d": {
     "$": 100,
     "t": -2,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 22,
   "maxAge": 32,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p78",
  "n": 78,
  "sec": "national",
  "title": "شريط الكابتن",
  "titleEn": "The captain's armband",
  "text": "مدرب المنتخب عايزك كابتن. الشريط مش هدية: كل واحد في الغرفة هيبص لك، وأول واحد هيتحاسب لو النتيجة وحشة هو انت.",
  "textEn": "The national coach wants you as captain. The armband is not a gift: every man in that room will look at you, and the first one blamed when it goes wrong is you.",
  "options": [
   {
    "label": "أوافق وأتكلم مع الكل",
    "labelEn": "Take it and speak to every one of them",
    "d": {
     "t": 1,
     "r": 2,
     "h": 1,
     "f": -1
    }
   },
   {
    "label": "أرفض، مش وقته",
    "labelEn": "Refuse, it is not my time",
    "d": {
     "t": 1,
     "r": -1,
     "h": 1
    }
   },
   {
    "label": "أوافق بس على طريقتي",
    "labelEn": "Take it, but my way",
    "d": {
     "r": 2,
     "t": -1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 23,
   "maxAge": 34,
   "where": "any",
   "need": "nt",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p79",
  "n": 79,
  "sec": "national",
  "title": "ماتش ودي على بعد ٦ آلاف كيلو",
  "titleEn": "A friendly 6,000 km away",
  "text": "الاتحاد باع ماتش ودي في بلد بعيد قبل ماتش مهم بناديك بتلات أيام. الطيارة ١٤ ساعة والفريق مش هيسيبك تريح.",
  "textEn": "The federation sold a friendly in a far country three days before a big club game. Fourteen hours in the air and your club will not let you rest.",
  "options": [
   {
    "label": "أروح وأمثل بلدي",
    "labelEn": "Go and play for my country",
    "d": {
     "r": 2,
     "f": -2,
     "t": -1,
     "m": -5
    }
   },
   {
    "label": "أعتذر للاتحاد",
    "labelEn": "Pull out",
    "d": {
     "r": -2,
     "f": 2,
     "t": 1
    }
   },
   {
    "label": "أروح وألعب نص ماتش",
    "labelEn": "Go and play half of it",
    "d": {
     "r": 1,
     "f": -1,
     "t": -1,
     "m": -2
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 34,
   "where": "any",
   "need": "nt",
   "chance": 0.45,
   "once": true
  }
 },
 {
  "id": "p80",
  "n": 80,
  "sec": "national",
  "title": "مدرب المنتخب عايزك ترتاح من ماتش النادي",
  "titleEn": "The national coach wants you rested",
  "text": "مدرب المنتخب كلم مدربك وقاله متلعبوش الأسبوع ده. مدربك مش مقتنع، والنادي بيدفع مرتبك.",
  "textEn": "The national coach called your club manager and told him not to play you this week. Your club manager is not convinced, and the club pays your wages.",
  "options": [
   {
    "label": "أطيع المدرب الوطني",
    "labelEn": "Obey the national coach",
    "d": {
     "r": 2,
     "t": -2,
     "m": -10
    }
   },
   {
    "label": "ألعب مع النادي",
    "labelEn": "Play for the club",
    "d": {
     "t": 2,
     "r": -1,
     "h": -1
    }
   },
   {
    "label": "أتكلم مع الاتنين",
    "labelEn": "Get them in a room together",
    "d": {
     "t": -1,
     "r": 1,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "nt",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p81",
  "n": 81,
  "sec": "national",
  "title": "النشيد، أول مرة أساسي",
  "titleEn": "The anthem, first time as a starter",
  "text": "واقف في الطابور والنشيد بيشغّل. الجمهور كله بيغني وأنت حاسس إن رجلك مش شايلة.",
  "textEn": "You are standing in the line and the anthem starts. The whole crowd is singing and your legs do not feel like yours.",
  "options": [
   {
    "label": "أركز على الماتش وأسكت",
    "labelEn": "Say nothing, focus on the game",
    "d": {
     "t": 1,
     "h": -1
    }
   },
   {
    "label": "أسيب نفسي وأعيط",
    "labelEn": "Let it out",
    "d": {
     "h": 2,
     "f": -1,
     "r": 1
    }
   },
   {
    "label": "أطلب من الكابتن يهديني",
    "labelEn": "Ask the captain to steady me",
    "d": {
     "t": 1,
     "h": 2,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 30,
   "where": "any",
   "need": "nt",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p82",
  "n": 82,
  "sec": "extra",
  "title": "المدرب بيختبرك في التمرين",
  "titleEn": "The manager is testing you",
  "text": "المدرب نزّلك مع الاحتياطي في التمرين من غير ما يقول سبب. هو بس بيشوف هتعمل إيه.",
  "textEn": "The manager put you with the reserves in training without a word of explanation. He is watching what you do next.",
  "options": [
   {
    "label": "أشتغل وأسكت",
    "labelEn": "Work and say nothing",
    "d": {
     "t": 2,
     "f": 1,
     "h": -1
    }
   },
   {
    "label": "أطلب مقابلة وأسأله",
    "labelEn": "Ask for a meeting and ask him",
    "d": {
     "t": -1,
     "h": 1
    }
   },
   {
    "label": "أزعل وأتكلم في الإعلام",
    "labelEn": "Go public about it",
    "d": {
     "r": 1,
     "t": -2,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 18,
   "maxAge": 33,
   "where": "any",
   "need": "",
   "chance": 0.45,
   "once": true
  }
 },
 {
  "id": "p83",
  "n": 83,
  "sec": "extra",
  "title": "المدرب حمّلك الغلط قدام الكل",
  "titleEn": "The manager blamed you in public",
  "text": "بعد الماتش، المدرب قال في المؤتمر إن الخسارة بسببك. الغرفة كلها شافت الفيديو قبل ما توصل البيت.",
  "textEn": "After the game the manager told the press conference the defeat was on you. The whole dressing room saw the clip before you got home.",
  "options": [
   {
    "label": "أرد عليه في التمرين",
    "labelEn": "Answer him in training",
    "d": {
     "t": 1,
     "h": 1,
     "r": -1
    }
   },
   {
    "label": "أسكت وأشتغل",
    "labelEn": "Stay quiet and work",
    "d": {
     "t": 1,
     "h": -2,
     "f": 1
    }
   },
   {
    "label": "أطلب إنه يعتذر",
    "labelEn": "Demand an apology",
    "d": {
     "t": -2,
     "r": 1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p84",
  "n": 84,
  "sec": "extra",
  "title": "المساعد هو اللي بيدير فعلاً",
  "titleEn": "The assistant is running the team",
  "text": "المدرب واقف على الخط بس المساعد هو اللي بيعمل التمرين ويختار التشكيل. اللاعبين بتتكلم مع المساعد، مش معاه.",
  "textEn": "The manager stands on the touchline but the assistant runs training and picks the team. The players talk to the assistant, not to him.",
  "options": [
   {
    "label": "أمشي مع اللي بيدير فعلاً",
    "labelEn": "Go with the man actually running it",
    "d": {
     "t": 1,
     "f": 1,
     "r": -1
    }
   },
   {
    "label": "أكلم المدير نفسه",
    "labelEn": "Go to the manager himself",
    "d": {
     "t": -1,
     "r": 1
    }
   },
   {
    "label": "أقعد في النص",
    "labelEn": "Stay out of it",
    "d": {
     "t": -1,
     "h": -1,
     "f": 1
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p85",
  "n": 85,
  "sec": "extra",
  "title": "مدربك ماشي وعايزك معاه",
  "titleEn": "Your manager is leaving and wants you with him",
  "text": "المدرب واخد فريق تاني في نفس الدوري وطلب منك تمشي معاه. هو اللي منحك الفرصة، بس النادي ده هو اللي عرفك.",
  "textEn": "The manager has taken another job in the same league and asked you to come with him. He gave you your chance, but this club is where you were made.",
  "options": [
   {
    "label": "أمشي وراه",
    "labelEn": "Follow him",
    "d": {
     "t": 2,
     "k": 1,
     "$": -20
    }
   },
   {
    "label": "أقعد، ده بيتي",
    "labelEn": "Stay, this is my club",
    "d": {
     "t": -2,
     "h": 1,
     "k": 1
    }
   },
   {
    "label": "أستخدمها في تجديد عقدي",
    "labelEn": "Use it to renegotiate",
    "d": {
     "$": 30,
     "t": -1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 32,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p86",
  "n": 86,
  "sec": "extra",
  "title": "الكابتن مش طايقك",
  "titleEn": "The captain does not want you",
  "text": "الكابتن بيسلم عليك بالعافية والغرفة كلها ماشية على مزاجه. لو دخلت في صراع معاه، الصراع مش هيكون معاه لوحده.",
  "textEn": "The captain barely greets you and the room follows his mood. Pick a fight with him and the fight will not be with him alone.",
  "options": [
   {
    "label": "أواجهه لوحده",
    "labelEn": "Face him alone",
    "d": {
     "t": 1,
     "h": 1,
     "r": -1
    }
   },
   {
    "label": "أشتغل وأسكت",
    "labelEn": "Work and say nothing",
    "d": {
     "t": 1,
     "h": -2,
     "f": 1
    }
   },
   {
    "label": "أجيب الجمهور معايا",
    "labelEn": "Get the crowd on my side",
    "d": {
     "r": 2,
     "t": -1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 33,
   "where": "any",
   "need": "",
   "chance": 0.45,
   "once": true
  }
 },
 {
  "id": "p87",
  "n": 87,
  "sec": "extra",
  "title": "شلة في غرفة الملابس",
  "titleEn": "A clique in the dressing room",
  "text": "فيه مجموعة لاعبين ماسكة الغرفة. الانضمام ليهم معناه إنك تغطي عليهم، والوقوف بره معناه إنك لوحدك.",
  "textEn": "A group of players runs the dressing room. Joining them means covering for them; standing outside means standing alone.",
  "options": [
   {
    "label": "أنضم ليهم",
    "labelEn": "Join them",
    "d": {
     "t": 1,
     "h": 1,
     "r": -1
    }
   },
   {
    "label": "أفضل بره",
    "labelEn": "Stay outside it",
    "d": {
     "t": -1,
     "h": -1,
     "f": 1
    }
   },
   {
    "label": "أقرب من الشباب الجدد",
    "labelEn": "Get close to the new lads",
    "d": {
     "t": 1,
     "r": 1,
     "h": 1,
     "f": -1
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 33,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p88",
  "n": 88,
  "sec": "extra",
  "title": "لاعب صغير بيطلب مساعدتك",
  "titleEn": "A young player asks for your help",
  "text": "واحد من ناشئين الفريق بقى يتدرب لوحده بعد التمرين ومش عارف يبدأ منين. هو شايفك اللي عملها قبله.",
  "textEn": "One of the academy lads stays behind after training and does not know where to start. He sees you as the one who did it before him.",
  "options": [
   {
    "label": "أدرّبه بعد التمرين",
    "labelEn": "Stay and train him",
    "d": {
     "t": 1,
     "r": 1,
     "f": -1,
     "h": 1
    }
   },
   {
    "label": "أقوله يسأل المدرب",
    "labelEn": "Tell him to ask the coach",
    "d": {
     "t": -1,
     "h": -1
    }
   },
   {
    "label": "أخليه يشتغل لوحده",
    "labelEn": "Leave him to work it out",
    "d": {
     "f": 1,
     "h": -1,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 24,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p89",
  "n": 89,
  "sec": "extra",
  "title": "كلام الغرفة طلع بره",
  "titleEn": "Someone leaked the dressing room",
  "text": "في كلام من جوه غرفة الملابس وصل للصحافة، والمدرب عايز يعرف مين اللي حكاه. هو شاكك في أكتر من واحد.",
  "textEn": "Something said inside the dressing room reached the press and the manager wants to know who said it. He suspects more than one man.",
  "options": [
   {
    "label": "أسكت ومردش على كلام غرفة الملابس",
    "labelEn": "Say nothing about the dressing-room talk",
    "d": {
     "t": -1,
     "h": -1
    }
   },
   {
    "label": "أقول للمدرب اللي أعرفه",
    "labelEn": "Tell the manager what I know",
    "d": {
     "t": 2,
     "r": -1,
     "h": -1
    }
   },
   {
    "label": "أحمي الغرفة وأتحمل",
    "labelEn": "Protect the room and take it",
    "d": {
     "t": 1,
     "r": 1,
     "h": -2
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p90",
  "n": 90,
  "sec": "life",
  "title": "الناس اللي حواليك",
  "titleEn": "The crowd around you",
  "text": "بقى فيه عشرين واحد حواليك كل يوم: أصحاب قديمين، قرايب، ناس أول مرة تشوفهم. كلهم بياكلوا على طربيزتك.",
  "textEn": "There are twenty people around you every day: old friends, relatives, men you have never met. All of them eat at your table.",
  "options": [
   {
    "label": "أقفل الباب",
    "labelEn": "Close the door",
    "d": {
     "$": 20,
     "h": -2
    }
   },
   {
    "label": "أفتح البيت للكل",
    "labelEn": "Keep the house open to everyone",
    "d": {
     "$": -30,
     "h": 2,
     "f": -1
    }
   },
   {
    "label": "أشغلهم في حاجة",
    "labelEn": "Put them to work on something",
    "d": {
     "$": -10,
     "h": 1,
     "r": 1
    }
   }
  ],
  "trig": {
   "minAge": 22,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 0.45,
   "once": true
  }
 },
 {
  "id": "p91",
  "n": 91,
  "sec": "life",
  "title": "أمك عايزة البيت يتنبني دلوقتي",
  "titleEn": "Your mother wants the house built now",
  "text": "أمك اختارت الأرض وعايزة البيت يتبني قبل ما يحصل أي حاجة. هي مستنية من سنين، بس الفلوس لسه بتتبني.",
  "textEn": "Your mother has picked the plot and wants the house built before anything else happens. She has waited years, but the money is still being built.",
  "options": [
   {
    "label": "أبنيها على أعلى مستوى",
    "labelEn": "Build it properly, top standard",
    "d": {
     "$": -60,
     "h": 2
    }
   },
   {
    "label": "أبنيها على مراحل",
    "labelEn": "Build it in stages",
    "d": {
     "$": -20,
     "h": 1
    }
   },
   {
    "label": "أستنى لحد ما أستقر مادياً",
    "labelEn": "Wait until I am settled financially",
    "d": {
     "$": 10,
     "h": -2
    }
   }
  ],
  "trig": {
   "maxMoney": 3,
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p92",
  "n": 92,
  "sec": "life",
  "title": "الضرايب هنا وهناك",
  "titleEn": "The taxman at home and abroad",
  "text": "بتلعب بره وفلوسك في مصر، وفيه ملفين مفتوحين في بلدين. محتاج حد يفهم الاتنين قبل ما حد يسألك.",
  "textEn": "You play abroad and your money sits in Egypt, with two open files in two countries. Someone has to understand both before anyone asks.",
  "options": [
   {
    "label": "محاسب في البلدين",
    "labelEn": "An accountant in both countries",
    "d": {
     "$": -8,
     "h": 1,
     "r": 1
    }
   },
   {
    "label": "أسيبها زي ما هي",
    "labelEn": "Leave it as it is",
    "d": {
     "$": 15,
     "r": -1
    }
   },
   {
    "label": "أنقل كل حاجة للخارج",
    "labelEn": "Move everything abroad",
    "d": {
     "$": 20,
     "h": -1,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 23,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p93",
  "n": 93,
  "sec": "life",
  "title": "عرض استثمار من لاعب قديم",
  "titleEn": "An investment offer from a former player",
  "text": "لاعب كبير زمان جالك بمشروع: هو بيحط اسمه وانت بتحط الفلوس. قالك إنه عمل كده مع ناس كتير ونجحت.",
  "textEn": "A big name from years ago comes with a project: he puts his name on it, you put the money in. He says he has done it with plenty of others and it worked.",
  "options": [
   {
    "label": "أدخل بفلوس كبيرة",
    "labelEn": "Put in serious money",
    "d": {
     "$": -50,
     "h": 1
    }
   },
   {
    "label": "أدخل بمبلغ صغير",
    "labelEn": "Put in a small amount",
    "d": {
     "$": -10
    }
   },
   {
    "label": "أرفض وأسأل محاسب",
    "labelEn": "Refuse and ask my accountant",
    "d": {
     "h": -1,
     "r": 1
    }
   }
  ],
  "trig": {
   "minAge": 24,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p94",
  "n": 94,
  "sec": "end",
  "title": "ماتش اعتزال باسمك",
  "titleEn": "A testimonial in your name",
  "text": "النادي عرض عليك ماتش اعتزال باسمك، والجمهور هيملا الاستاد. الفلوس ممكن تروح لك أو لمشروع في بلدك.",
  "textEn": "The club has offered you a testimonial and the ground will fill. The money can go to you or to a project back home.",
  "options": [
   {
    "label": "أعملها وأتبرع بالفلوس",
    "labelEn": "Do it and give the money away",
    "d": {
     "f": -2,
     "r": 2,
     "$": 20,
     "h": 2
    }
   },
   {
    "label": "أعملها وأاخد الفلوس",
    "labelEn": "Do it and keep the money",
    "d": {
     "$": 60,
     "r": -1
    }
   },
   {
    "label": "أرفض، مش وقته",
    "labelEn": "Refuse, it is not the time",
    "d": {
     "h": -1,
     "t": 1
    }
   }
  ],
  "trig": {
   "minAge": 31,
   "maxAge": 38,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p95",
  "n": 95,
  "sec": "end",
  "title": "أول عرض تدريب",
  "titleEn": "The first coaching offer",
  "text": "نادي في الدرجة التانية عايزك مدرب. المرتب أقل من اللي بتاخده كلاعب بشهور، والفريق مش جاهز.",
  "textEn": "A second-division club wants you as manager. The wage is less than a few months of your playing pay, and the squad is not ready.",
  "options": [
   {
    "label": "أبدأ في نادي صغير",
    "labelEn": "Start at the small club",
    "d": {
     "$": -5,
     "r": 1,
     "h": 1
    }
   },
   {
    "label": "أستنى عرض أكبر",
    "labelEn": "Wait for a bigger offer",
    "d": {
     "h": -1,
     "r": -1,
     "$": 5
    }
   },
   {
    "label": "أرفض، مش عايز أدرب",
    "labelEn": "Refuse, coaching is not for me",
    "d": {
     "r": -1,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 32,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p96",
  "n": 96,
  "sec": "end",
  "title": "جسمك بيقول خلاص",
  "titleEn": "Your body is telling you",
  "text": "بقت تصحى الصبح وركبك وجعاك قبل ما تنزل من السرير. المدرب لسه عايزك، بس انت عارف الفرق بين الوجع والإصابة.",
  "textEn": "You wake up with your knees aching before you get out of bed. The manager still wants you, but you know the difference between pain and an injury.",
  "options": [
   {
    "label": "أكمل بالحقن",
    "labelEn": "Keep going on injections",
    "d": {
     "m": 10,
     "f": -2,
     "t": 1
    }
   },
   {
    "label": "أخفف الحمل",
    "labelEn": "Cut the load",
    "d": {
     "m": -10,
     "f": 2,
     "h": 1
    }
   },
   {
    "label": "أعلن إن دي آخر سنة",
    "labelEn": "Announce this is the last season",
    "d": {
     "m": -5,
     "f": 1,
     "r": 1,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 32,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "chance": 0.45,
   "once": true
  }
 },
 {
  "id": "p97",
  "n": 97,
  "sec": "end",
  "title": "النادي عايزك في مجلس الإدارة",
  "titleEn": "The club wants you on the board",
  "text": "بعد ما بطلت، النادي عرض عليك مكان في مجلس الإدارة. القرارات هناك مش في الملعب، والناس اللي هتشتغل معاهم هي اللي كنت بتلعب ضدها.",
  "textEn": "After you stop, the club offers you a seat on the board. Decisions there are not made on the pitch, and the men you would sit with are the ones you used to play against.",
  "options": [
   {
    "label": "أقعد على مجلس إدارة النادي",
    "labelEn": "Take the seat on the club's board",
    "d": {
     "$": 30,
     "r": 1,
     "t": -1
    }
   },
   {
    "label": "أرفض وأبعد عن الكورة",
    "labelEn": "Refuse and step away from the game",
    "d": {
     "h": 1,
     "r": -1
    }
   },
   {
    "label": "أوافق كسفير بس",
    "labelEn": "Take it as an ambassador only",
    "d": {
     "$": 15,
     "r": 1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 34,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p98",
  "n": 98,
  "sec": "abroad",
  "title": "المدرب بيتكلم لغة مش بتاعتك",
  "titleEn": "The manager speaks a language you do not",
  "text": "المدرب بيشرح الخطة بسرعة ولهجة محلية، والغرفة كلها فهمت غيرك. هو مش هيشرح تاني.",
  "textEn": "The manager explains the plan fast, in a local accent, and the whole room understood except you. He will not repeat it.",
  "options": [
   {
    "label": "أسأل زميلي يترجم",
    "labelEn": "Ask a teammate to translate",
    "d": {
     "t": 1,
     "h": -1,
     "r": -1
    }
   },
   {
    "label": "أسكت وأعمل اللي شايفه",
    "labelEn": "Say nothing and play what I see",
    "d": {
     "t": -2,
     "f": -1
    }
   },
   {
    "label": "آخد دروس لغة مكثفة",
    "labelEn": "Take intensive language lessons",
    "d": {
     "$": -6,
     "t": 1,
     "f": -1
    }
   }
  ],
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "abroad",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p99",
  "n": 99,
  "sec": "abroad",
  "title": "عيد لوحدك في مدينة باردة",
  "titleEn": "A holiday alone in a cold city",
  "text": "كل الفريق سافر لعيلته والمدينة بقت فاضية. انت في شقة بتسمع فيها الماتشات العربية عشان تحس إنك في حتة مألوفة.",
  "textEn": "The whole squad went to their families and the city emptied out. You are in a flat with Arabic commentary on, so the place feels familiar.",
  "options": [
   {
    "label": "أروح بلدي في الإجازة",
    "labelEn": "Fly home for the break",
    "d": {
     "$": -8,
     "h": 2,
     "f": -1
    }
   },
   {
    "label": "أقعد وأتمرن",
    "labelEn": "Stay and train",
    "d": {
     "f": 2,
     "h": -2
    }
   },
   {
    "label": "أعمل عشاء مع المصريين هنا",
    "labelEn": "Cook for the Egyptians in town",
    "d": {
     "$": -3,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "abroad",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p100",
  "n": 100,
  "sec": "abroad",
  "title": "النادي عايزك تاخد الجنسية",
  "titleEn": "The club wants you to take citizenship",
  "text": "النادي بيقول إن الجنسية هتحل مكان اللاعب الأجنبي في القائمة، وهياخدوك أساسي. بس دي هوية، مش ورقة.",
  "textEn": "The club says citizenship frees the foreigner slot and makes you a starter. But it is an identity, not a form.",
  "options": [
   {
    "label": "أوافق وأاخد الجنسية الجديدة",
    "labelEn": "Take the passport",
    "d": {
     "r": 2,
     "h": -1,
     "t": 1
    }
   },
   {
    "label": "أرفض وأكمل بجنسيتي",
    "labelEn": "Refuse and keep my nationality",
    "d": {
     "h": 1,
     "r": -1,
     "t": -1
    }
   },
   {
    "label": "أسأل بلدي الأول",
    "labelEn": "Ask home first",
    "d": {
     "t": -1,
     "r": 1
    }
   }
  ],
  "trig": {
   "minAge": 22,
   "maxAge": 35,
   "where": "abroad",
   "need": "",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "p101",
  "n": 101,
  "sec": "abroad",
  "title": "جمهور النادي مش عايزك",
  "titleEn": "The club's fans do not want you here",
  "text": "فيه لافتة في المدرج ضد الأجانب، وفيها اسمك. النادي طلع بيان، والبيان مش هيمنع حد.",
  "textEn": "There is a banner in the stand against foreign players, with your name on it. The club put out a statement; statements do not stop anyone.",
  "options": [
   {
    "label": "أرد على الملعب",
    "labelEn": "Answer on the pitch",
    "d": {
     "t": 1,
     "r": 2,
     "f": -1
    }
   },
   {
    "label": "أطلب من النادي يوقفهم",
    "labelEn": "Ask the club to ban them",
    "d": {
     "r": -1,
     "t": -1,
     "h": 1
    }
   },
   {
    "label": "أسكت ومردش على جمهور النادي",
    "labelEn": "Say nothing to the club's fans",
    "d": {
     "t": 1,
     "h": -2
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 35,
   "where": "abroad",
   "need": "",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "p102",
  "n": 102,
  "sec": "academy",
  "title": "الكبار بيخلوك تشيل الشنط",
  "titleEn": "The older lads make you carry the bags",
  "text": "في الأكاديمية الكبار بيوصلوا والشنط عليك انت والصغيرين. دي عادة قديمة، وكل واحد في الفريق عملها قبلك.",
  "textEn": "At the academy the senior lads arrive and the bags land on you and the youngest. It is an old custom, and every player before you did it.",
  "options": [
   {
    "label": "أعملها وأسكت",
    "labelEn": "Carry them and say nothing",
    "d": {
     "t": 1,
     "f": -1
    },
    "alt": "الكبار شالوه معاهم، والغرفة بقت تسمعه.",
    "altBad": "شال سنة، ومحدش شاله."
   },
   {
    "label": "أرفض أشيل شنط الكبار وأقولها في وشهم",
    "labelEn": "Refuse to carry the bags and say it to their faces",
    "d": {
     "t": -1,
     "h": 1
    },
    "alt": "الرفض جاب احترام، والكبار بقوا بيسلموا عليه.",
    "altBad": "الرفض عمله عداوة، والغرفة قفلت عليه."
   },
   {
    "label": "أعملها وأطلب مقابل",
    "labelEn": "Carry them and ask for something back",
    "d": {
     "t": 1,
     "h": -1
    },
    "alt": "المقابل كان درس من كبير، واتعلم منه.",
    "altBad": "الطلب اتشاف قلة أدب، والكبار سابوه."
   }
  ],
  "trig": {
   "minAge": 16,
   "maxAge": 18,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "p103",
  "n": 103,
  "sec": "academy",
  "title": "ابن المدرب بيلعب مكانك",
  "titleEn": "The coach's son plays your position",
  "text": "المدرب بيحط ابنه مكانك في كل ماتش مهم، وانت بتلعب الماتشات اللي مش فارقة. الغرفة كلها شايفة ده.",
  "textEn": "The coach plays his son ahead of you in every important game, and you get the ones that do not matter. The whole squad can see it.",
  "options": [
   {
    "label": "أشتغل وأستنى",
    "labelEn": "Work and wait",
    "d": {
     "t": 1,
     "f": 1,
     "h": -1
    },
    "alt": "المدرب شاف الشغل، ولما ابنه اتأذ دخل مكانه.",
    "altBad": "المدرب ما شافش، وابنه لعب الموسم كله."
   },
   {
    "label": "أتكلم مع الإدارة",
    "labelEn": "Go to the club's management",
    "d": {
     "t": -2,
     "r": 1
    },
    "alt": "الإدارة سمعت، والمدرب عرف إن الشغل مش سايبه.",
    "altBad": "الكلام رجع للمدرب، والعلاقة اتكسرت."
   },
   {
    "label": "أطلب إعارة لنادي تاني",
    "labelEn": "Ask for a loan elsewhere",
    "d": {
     "m": 10,
     "t": -1
    },
    "alt": "الإعارة جابتله دقايق، ورجع أقوى.",
    "altBad": "الإعارة كانت لنادي أسوأ، والدقايق زي ما هي."
   }
  ],
  "trig": {
   "minAge": 16,
   "maxAge": 18,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "p104",
  "n": 104,
  "sec": "academy",
  "title": "مدرب الفريق الأول نزّلك تمرين",
  "titleEn": "The first-team coach called you up",
  "text": "مدرب الفريق الأول طلبك تمرين واحد مع الكبار. تمرين واحد بس، بس الكل هيشوفك فيه.",
  "textEn": "The first-team coach wants you for one session with the seniors. One session, but everyone will be watching it.",
  "options": [
   {
    "label": "أروح وأشتغل بجهد زيادة",
    "labelEn": "Go and train harder than anyone",
    "d": {
     "f": -2,
     "t": 2
    },
    "alt": "المدرب لاحظ، وطلّعه للفريق الأول.",
    "altBad": "الجهد الزيادة عمل إصابة، والدقايق ما جتش."
   },
   {
    "label": "أروح وألعب بأمان",
    "labelEn": "Go and keep it safe",
    "d": {
     "t": 1,
     "r": -1
    },
    "alt": "لعب آمن، والمدرب قال مش خاطر.",
    "altBad": "الأمان خلّى المدرب يشوفه مش بيخاطب."
   },
   {
    "label": "أعتذر عشان ماتش الناشئين",
    "labelEn": "Turn it down for the youth game",
    "d": {
     "t": -2,
     "h": 1
    },
    "alt": "الناشئين كسبوا، والمدرب عرف إنه بيحب النادي.",
    "altBad": "المدرب شافه مش ملتزم، وده كان أول سطر في تقريره."
   }
  ],
  "trig": {
   "minAge": 16,
   "maxAge": 18,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "p105",
  "n": 105,
  "sec": "academy",
  "title": "أصحابك عايزينك تنزل بالليل",
  "titleEn": "Your friends want you out at night",
  "text": "أصحابك من أيام المدرسة بيتجمعوا كل خميس، وانت بقالك شهور بتقول مش فاضي. لو مقعدتش معاهم، هيسيبوك.",
  "textEn": "Your school friends meet every week and you have said you are busy for months. Keep saying no and they will stop asking.",
  "options": [
   {
    "label": "أخرج معاهم",
    "labelEn": "Go out with them",
    "d": {
     "h": 2,
     "f": -2,
     "t": -1
    },
    "alt": "الخروج ما أثّرش، والصحاب فضلوا صحاب.",
    "altBad": "السهر بان في التمرين، والمدرب شاف."
   },
   {
    "label": "أقعد في البيت",
    "labelEn": "Stay in",
    "d": {
     "h": -1,
     "f": 1
    },
    "alt": "النوم ظبط، والتمرين بقى أسهل.",
    "altBad": "قعدته خلّته بعيد عن الناس، والوحدة بان عليها."
   },
   {
    "label": "أخرج ساعة بس",
    "labelEn": "Show up for an hour",
    "d": {
     "h": 1,
     "f": -1
    },
    "alt": "الساعة كانت كفاية للاتنين.",
    "altBad": "الساعة بقت تلاتة، والتمرين الصبح كان صعب."
   }
  ],
  "trig": {
   "minAge": 16,
   "maxAge": 18,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "p106",
  "n": 106,
  "sec": "extra",
  "title": "صراع الهبوط",
  "titleEn": "The relegation fight",
  "text": "الفريق في آخر الجدول وبيلعب ماتش كل أسبوع زي نهائي. المدرب عايز منك حاجة واحدة: مترجعش بالكورة لورا.",
  "textEn": "The team is at the bottom and every week is a final. The manager wants one thing from you: stop playing the ball backwards.",
  "options": [
   {
    "label": "أطلب الكورة في كل ماتش",
    "labelEn": "Demand the ball every game",
    "d": {
     "t": 2,
     "f": -2,
     "r": 1
    }
   },
   {
    "label": "ألعب بأمان",
    "labelEn": "Play safe",
    "d": {
     "t": -1,
     "f": 1
    }
   },
   {
    "label": "أجمع الفريق",
    "labelEn": "Get the squad together",
    "d": {
     "r": 1,
     "t": 1,
     "f": -1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 35,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true,
   "goal": [
    "survive"
   ]
  }
 },
 {
  "id": "p107",
  "n": 107,
  "sec": "extra",
  "title": "آخر خمس ماتشات في الصدارة",
  "titleEn": "Five games left at the top",
  "text": "الفريق في الصدارة وباقي خمس ماتشات. كل نقطة بقت بتتحسب، والصحافة بتحسب معاها.",
  "textEn": "The team is top with five games left. Every point counts now, and the press are counting them too.",
  "options": [
   {
    "label": "أشيل الفريق",
    "labelEn": "Carry the team",
    "d": {
     "r": 2,
     "f": -2,
     "h": 1
    }
   },
   {
    "label": "ألعب زي أي ماتش",
    "labelEn": "Play it like any other",
    "d": {
     "t": 1,
     "f": 1,
     "k": -1
    }
   },
   {
    "label": "أشتغل على نفسي بس",
    "labelEn": "Just look after my own game",
    "d": {
     "r": -1,
     "f": 2
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 35,
   "where": "any",
   "need": "",
   "goal": [
    "title"
   ],
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p108",
  "n": 108,
  "sec": "extra",
  "title": "نهائي الكأس في الدقيقة ٩٠",
  "titleEn": "The cup final, 90th minute",
  "text": "النتيجة تعادل، وفيه ضربة جزاء. الكابتن بيبصلك، والجمهور كله واقف. اللي هيضربها هيبقى اسمه في تاريخ النادي أو في اللستة اللي بيتريقوا عليها.",
  "textEn": "The score is level and there is a penalty. The captain looks at you and the whole ground is standing. Take it and your name goes into the club's history or into the list they laugh about.",
  "options": [
   {
    "label": "أضربها",
    "labelEn": "Take it",
    "d": {
     "r": 2,
     "h": 1,
     "f": -1
    }
   },
   {
    "label": "أمررها لزميلي",
    "labelEn": "Hand it to a teammate",
    "d": {
     "t": 1,
     "h": -1,
     "r": -1
    }
   },
   {
    "label": "أرفض وأمشي",
    "labelEn": "Walk away from it",
    "d": {
     "t": -2,
     "r": -2,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 35,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true,
   "goal": [
    "cup"
   ]
  }
 },
 {
  "id": "p109",
  "n": 109,
  "sec": "extra",
  "title": "آخر ماتش والمدرب عايزك تلعب مصاب",
  "titleEn": "The last game, and the manager wants you on one leg",
  "text": "الفريق محتاج نقطة واحدة عشان يفضل في الدوري، والمدرب بيقولك العب ولو نص جاهز. ركبتك مش هتقول لأ.",
  "textEn": "The team needs one point to stay up and the manager says play even at half fit. Your knee will not argue either way.",
  "options": [
   {
    "label": "ألعب مصاب",
    "labelEn": "Play injured",
    "d": {
     "m": 10,
     "f": -3,
     "t": 2,
     "r": 1
    }
   },
   {
    "label": "أقول مش قادر",
    "labelEn": "Tell him I cannot",
    "d": {
     "t": -2,
     "f": 2,
     "h": -1
    }
   },
   {
    "label": "أقعد على الدكة وأساعد من بره",
    "labelEn": "Sit on the bench and help from there",
    "d": {
     "t": -1,
     "r": 1,
     "h": 1
    }
   }
  ],
  "trig": {
   "injured": true,
   "minAge": 19,
   "maxAge": 35,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p110",
  "n": 110,
  "sec": "extra",
  "title": "التجديد: النادي عايز يمدد",
  "titleEn": "Renewal: the club wants to extend",
  "text": "عقدك باقي فيه سنة، والنادي عايز يمدد دلوقتي قبل ما يدخل الموسم الأخير. العرض أقل من سعر السوق، بس مضمون.",
  "textEn": "You have a year left and the club wants to extend now, before the final season starts. The offer is under market, but it is guaranteed.",
  "options": [
   {
    "label": "أمدد دلوقتي",
    "labelEn": "Sign now",
    "d": {
     "$": 40,
     "t": 1,
     "k": -1
    }
   },
   {
    "label": "أستنى وأنا حر بعد سنة",
    "labelEn": "Wait and be free in a year",
    "d": {
     "$": -10,
     "k": 2,
     "h": 1
    }
   },
   {
    "label": "أمدد بشرط جزائي منخفض",
    "labelEn": "Sign with a low release clause",
    "d": {
     "$": 20,
     "k": 1,
     "t": -1
    }
   }
  ],
  "trig": {
   "maxYears": 1,
   "minAge": 20,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p111",
  "n": 111,
  "sec": "extra",
  "title": "حقوق صورتك",
  "titleEn": "Your image rights",
  "text": "النادي عايز كل حقوق صورتك في العقد، ووكيلك بيقول إن ده مش طبيعي. الرقم اللي بيدفعوه مقابلها صغير جداً.",
  "textEn": "The club wants your image rights written into the contract and your agent says that is not normal. The number they offer for them is very small.",
  "options": [
   {
    "label": "أسيبها للنادي",
    "labelEn": "Hand them over",
    "d": {
     "$": 15,
     "t": 1,
     "h": -1
    }
   },
   {
    "label": "أحتفظ بيها وأتفاوض",
    "labelEn": "Keep them and negotiate",
    "d": {
     "$": -5,
     "t": -1,
     "k": 1
    }
   },
   {
    "label": "أقسّمها بالنص",
    "labelEn": "Split them down the middle",
    "d": {
     "$": 5,
     "t": 1,
     "k": -1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p112",
  "n": 112,
  "sec": "extra",
  "title": "شركة عايزة اسمك",
  "titleEn": "A brand wants your name",
  "text": "شركة مشهورة عايزة صورتك على منتج، والفلوس حقيقية. المشكلة إن المنتج مش حاجة انت بتستخدمها أو بتصدقها.",
  "textEn": "A well-known company wants your face on a product and the money is real. The problem is you do not use it and do not believe in it.",
  "options": [
   {
    "label": "أوافق وأاخد الفلوس",
    "labelEn": "Take the deal",
    "d": {
     "$": 45,
     "r": -1,
     "h": -1
    }
   },
   {
    "label": "أرفض وأحافظ على اسمي",
    "labelEn": "Refuse and keep my name clean",
    "d": {
     "$": -5,
     "r": 1,
     "h": 1
    }
   },
   {
    "label": "أوافق بشرط أجرّبه شهر",
    "labelEn": "Agree only after using it for a month",
    "d": {
     "$": 20,
     "r": 1,
     "f": -1
    }
   }
  ],
  "trig": {
   "minAge": 22,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "minFame": 30,
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p113",
  "n": 113,
  "sec": "extra",
  "title": "عرض غريب من واحد في المدرج",
  "titleEn": "A strange offer from a man in the stand",
  "text": "واحد جالك بعد التمرين وقالك إنه عايزك \"تريح\" في ماتش معين. مفيش تفاصيل، ومفيش اسم، بس فيه رقم كبير على الطربيزة.",
  "textEn": "A man came up to you after training and said he wants you to take it easy in a certain match. No details, no name, but a big number on the table.",
  "options": [
   {
    "label": "أرفض وأبلغ النادي",
    "labelEn": "Refuse and report it to the club",
    "d": {
     "r": 1,
     "t": 1,
     "h": -1
    }
   },
   {
    "label": "أسكت وأمشي",
    "labelEn": "Say nothing and walk away",
    "d": {
     "h": 1,
     "t": -1
    }
   },
   {
    "label": "أسمع للآخر",
    "labelEn": "Hear him out",
    "d": {
     "$": 30,
     "r": -2,
     "h": -2
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.2,
   "once": true
  }
 },
 {
  "id": "p114",
  "n": 114,
  "sec": "extra",
  "title": "مالك جديد للنادي",
  "titleEn": "A new owner at the club",
  "text": "النادي اتشرى بمالك جديد عنده خطة كاملة، ومفيش مكانك فيها بالضرورة. أول حاجة عملها إنه غيّر المدير الرياضي.",
  "textEn": "The club has been bought and the new owner has a full plan, with no guaranteed place for you in it. The first thing he changed was the sporting director.",
  "options": [
   {
    "label": "أروح أقابله وأفهم الخطة",
    "labelEn": "Go and hear the plan",
    "d": {
     "t": 1,
     "k": 1,
     "h": -1
    }
   },
   {
    "label": "أسكت وأخلّي لعبي هو الرد",
    "labelEn": "Say nothing and let my football answer",
    "d": {
     "t": 1,
     "f": 1,
     "k": -1
    }
   },
   {
    "label": "أطلب من وكيلي يشوف عرض تاني",
    "labelEn": "Have my agent look elsewhere",
    "d": {
     "k": 1,
     "t": -1,
     "$": -5
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "p115",
  "n": 115,
  "sec": "extra",
  "title": "المدير الرياضي بيعيد بناء الفريق",
  "titleEn": "The sporting director is rebuilding",
  "text": "المدير الرياضي جايب خمس لاعبين جدد في مركزك ومراكز حواليك. هو بيقول إن ده \"مناخ تنافس\"، وانت بتسمع \"احتياطي\".",
  "textEn": "The sporting director has signed five players in and around your position. He calls it competition; you hear bench.",
  "options": [
   {
    "label": "أشتغل وأثبت إنه غلط",
    "labelEn": "Work and prove him wrong",
    "d": {
     "t": 1,
     "f": -2,
     "k": 1
    }
   },
   {
    "label": "أطلب مقابلة معاه",
    "labelEn": "Ask him for a meeting",
    "d": {
     "t": -1,
     "k": 1,
     "h": -1
    }
   },
   {
    "label": "أطلب الرحيل",
    "labelEn": "Ask to leave",
    "d": {
     "k": -1,
     "$": -10,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p116",
  "n": 116,
  "sec": "extra",
  "title": "استاد جديد باسمك",
  "titleEn": "A new stadium and your name in the vote",
  "text": "النادي بيعمل استاد جديد والجمهور بيصوّت على اسم المدرج. اسمك في اللستة، والناس اللي في اللستة معاك لاعبين ماتوا.",
  "textEn": "The club is building a new ground and the fans are voting on a stand name. You are on the list, and so are players who are dead.",
  "options": [
   {
    "label": "أشجع التصويت",
    "labelEn": "Push for the vote",
    "d": {
     "r": 2,
     "h": 1,
     "t": -1
    }
   },
   {
    "label": "أطلب إنهم يسيبوا الاسم للتاريخ",
    "labelEn": "Ask them to leave it to history",
    "d": {
     "r": 1,
     "h": -1
    }
   },
   {
    "label": "أرفض المشروع وأسكت",
    "labelEn": "Refuse the project and say nothing",
    "d": {
     "h": 1,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 26,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 0.25,
   "once": true
  }
 },
 {
  "id": "p117",
  "n": 117,
  "sec": "extra",
  "title": "الكابتن بيعتزل",
  "titleEn": "The captain is retiring",
  "text": "الكابتن أعلن إن دي آخر سنة، والشريط هيبقى فاضي. المدرب بيسأل الغرفة مين اللي شايف نفسه مكانه.",
  "textEn": "The captain has announced this is his last season and the armband will be free. The manager is asking the room who sees himself in it.",
  "options": [
   {
    "label": "أطلب الشريط",
    "labelEn": "Ask for it",
    "d": {
     "t": 1,
     "r": 1,
     "h": -1
    }
   },
   {
    "label": "أسكت وأستنى قرار النادي",
    "labelEn": "Say nothing and wait for the club's call",
    "d": {
     "t": -1,
     "h": 2
    }
   },
   {
    "label": "أرشح حد تاني",
    "labelEn": "Put another name forward",
    "d": {
     "t": -1,
     "r": 1,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 24,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p118",
  "n": 118,
  "sec": "extra",
  "title": "راعيك الشخصي عايز حصة",
  "titleEn": "Your personal sponsor wants a share",
  "text": "الشركة اللي بترعاك من أول يوم عايزة حصة من أي عقد جديد توقعه، لأنها \"ساهمت في اللي انت فيه\". ده مش في أي ورقة.",
  "textEn": "The company that has backed you since day one wants a share of any new contract, because it \"helped make you\". It is written nowhere.",
  "options": [
   {
    "label": "أوافق على الحصة",
    "labelEn": "Agree to the share",
    "d": {
     "$": -20,
     "h": 1,
     "r": 1
    }
   },
   {
    "label": "أرفض وأفك الشراكة",
    "labelEn": "Refuse and end the partnership",
    "d": {
     "$": 10,
     "r": -1,
     "h": -1
    }
   },
   {
    "label": "أخليها حصة من عقد واحد بس",
    "labelEn": "Limit it to one contract only",
    "d": {
     "$": -8,
     "h": 1
    }
   }
  ],
  "trig": {
   "minAge": 22,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "p119",
  "n": 119,
  "sec": "life",
  "title": "ابنك الأول",
  "titleEn": "Your first child",
  "text": "مراتك حامل، والولادة هتكون في نص الموسم. كل حاجة في حياتك هتتقسم نصين، ومفيش حاجة هتكون زي ما كانت.",
  "textEn": "Your wife is pregnant and the birth will land in the middle of the season. Everything in your life will split in two, and nothing will be as it was.",
  "options": [
   {
    "label": "أبقى معاها وأغيب عن ماتشين",
    "labelEn": "Stay with her and miss two games",
    "d": {
     "m": -15,
     "t": -1,
     "h": 3
    }
   },
   {
    "label": "أكمل الموسم وأوصل بعد الولادة",
    "labelEn": "Finish the run and arrive after",
    "d": {
     "h": -2,
     "t": 1,
     "f": 1
    }
   },
   {
    "label": "أجيب أهلها يقعدوا معاها",
    "labelEn": "Have her family stay with her",
    "d": {
     "$": -6,
     "h": 1
    }
   }
  ],
  "trig": {
   "maxKids": 0,
   "minAge": 24,
   "maxAge": 38,
   "where": "any",
   "need": "married",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p120",
  "n": 120,
  "sec": "life",
  "title": "أبوك تعب",
  "titleEn": "Your father is ill",
  "text": "أبوك دخل المستشفى وأنت في بلد تاني. الجهاز بيقول إن العملية بعد أسبوع، وماتشك اليوم اللي قبلها.",
  "textEn": "Your father is in hospital and you are in another country. The surgery is in a week, and your match is the day before it.",
  "options": [
   {
    "label": "أسافر وأغيب الماتش",
    "labelEn": "Fly and miss the game",
    "d": {
     "m": -10,
     "t": -1,
     "h": 2
    }
   },
   {
    "label": "أكمل الماتش وأسافر بعده",
    "labelEn": "Play, then fly",
    "d": {
     "h": -2,
     "t": 1
    }
   },
   {
    "label": "أجيبله أحسن دكتور وأفضل مكاني",
    "labelEn": "Bring him the best doctor and stay",
    "d": {
     "$": -40,
     "h": -1,
     "t": 1
    }
   }
  ],
  "trig": {
   "minAge": 22,
   "maxAge": 38,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p121",
  "n": 121,
  "sec": "life",
  "title": "جواز أخوك",
  "titleEn": "Your brother is getting married",
  "text": "أخوك بيتجوز في الصيف، وأمك عايزة الفرح يكون فرح السنة. وانت اللي هتدفع، واللي هيجي يبصلك عشان تعمل حاجة.",
  "textEn": "Your brother is marrying in the summer and your mother wants it to be the wedding of the year. You are paying, and everyone will look at you to make something happen.",
  "options": [
   {
    "label": "أدفع الفرح الكبير",
    "labelEn": "Pay for the big one",
    "d": {
     "$": -45,
     "h": 2
    }
   },
   {
    "label": "أدفع وأسيبهم ينظموا",
    "labelEn": "Pay and let them organise it",
    "d": {
     "$": -20,
     "h": 1
    }
   },
   {
    "label": "أقول إن الفلوس مش في إيدي",
    "labelEn": "Say the money is not there",
    "d": {
     "$": 5,
     "h": -3
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 30,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p122",
  "n": 122,
  "sec": "extra",
  "title": "غرفة العلاج لوحدك",
  "titleEn": "The rehab room, alone",
  "text": "شهرين علاج وانت لوحدك في جيم النادي، والفريق بيلعب ومش شايفك. اللي بيتعافى لوحده بيوصل أسرع أو بيسيب.",
  "textEn": "Two months of rehab alone in the club gym while the team plays and does not see you. Men who rehab alone either come back quicker or stop coming.",
  "options": [
   {
    "label": "أشتغل كل يوم",
    "labelEn": "Work every single day",
    "d": {
     "f": 3,
     "t": 1,
     "h": -2
    }
   },
   {
    "label": "أخفف وأرجع بدري",
    "labelEn": "Ease off and come back early",
    "d": {
     "f": -1,
     "t": -1,
     "m": 5
    }
   },
   {
    "label": "أطلب علاج بره النادي",
    "labelEn": "Get treated outside the club",
    "d": {
     "$": -15,
     "f": 2,
     "h": 1
    }
   }
  ],
  "trig": {
   "injured": true,
   "minAge": 19,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.4,
   "once": true
  }
 },
 {
  "id": "p123",
  "n": 123,
  "sec": "extra",
  "title": "رأي طبيب تاني",
  "titleEn": "A second opinion",
  "text": "طبيب النادي بيقول ارتاح شهر، وطبيب تاني بيقول العملية أحسن. النادي مش هيحب إنك تسمع كلام حد بره.",
  "textEn": "The club doctor says rest a month; another surgeon says operate. The club will not like you listening to someone outside.",
  "options": [
   {
    "label": "أسمع للتاني",
    "labelEn": "Go with the second opinion",
    "d": {
     "$": -8,
     "f": 2,
     "t": -1
    }
   },
   {
    "label": "أمشي على كلام النادي",
    "labelEn": "Follow the club",
    "d": {
     "t": 1,
     "f": -1
    }
   },
   {
    "label": "أجيب دكتور من بره النادي",
    "labelEn": "Bring in an outside specialist",
    "d": {
     "$": -20,
     "f": 3,
     "t": -2
    }
   }
  ],
  "trig": {
   "injured": true,
   "minAge": 19,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p124",
  "n": 124,
  "sec": "extra",
  "title": "المسكنات",
  "titleEn": "The painkillers",
  "text": "بقت بتاخد مسكن قبل كل تمرين عشان تقدر تنزل. مفيش حد في النادي عارف، وده اللي مخليه سهل.",
  "textEn": "You take a painkiller before every session just to get on the pitch. Nobody at the club knows, which is what makes it easy.",
  "options": [
   {
    "label": "أكمل عليهم",
    "labelEn": "Keep taking them",
    "d": {
     "m": 8,
     "f": -2,
     "h": -1
    }
   },
   {
    "label": "أوقفهم",
    "labelEn": "Stop",
    "d": {
     "f": 2,
     "m": -8
    }
   },
   {
    "label": "أخفف الجرعة",
    "labelEn": "Cut the dose",
    "d": {
     "f": 1,
     "m": -3
    }
   }
  ],
  "trig": {
   "injured": true,
   "minAge": 21,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p125",
  "n": 125,
  "sec": "extra",
  "title": "مدرب خاص في الصيف",
  "titleEn": "A private coach for the summer",
  "text": "مدرب متخصص بيشتغل مع لاعبين كبار في الصيف على حاجة واحدة بس: إنك تبقى أسرع نص خطوة. مصلحته إنك تدفع.",
  "textEn": "A specialist coach works with top players in the summer on one thing only: half a step of pace. His interest is that you pay.",
  "options": [
   {
    "label": "أدفع وأشتغل معاه",
    "labelEn": "Pay and work with him",
    "d": {
     "$": -25,
     "f": 2,
     "k": 1,
     "h": -1
    }
   },
   {
    "label": "أرتاح في الصيف",
    "labelEn": "Rest in the summer",
    "d": {
     "f": -1,
     "h": 2
    }
   },
   {
    "label": "أتمرن مع الفريق بس",
    "labelEn": "Just train with the team",
    "d": {
     "f": -1,
     "t": 1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p126",
  "n": 126,
  "sec": "abroad",
  "title": "عشاء الراعي والكحول",
  "titleEn": "The sponsor dinner",
  "text": "الراعي عمل عشاء وكل الفريق بيشرب. الكاس بيعدي عليك، واللي جنبك بيبصلك عشان يشوف هتعمل إيه.",
  "textEn": "The sponsor hosted a dinner and the whole squad is drinking. The glass comes to you and the man next to you is watching to see what you do.",
  "options": [
   {
    "label": "أشرب عشان مكسّرش الجو",
    "labelEn": "Drink to keep the peace",
    "d": {
     "h": 1,
     "r": -1,
     "f": -1
    }
   },
   {
    "label": "أرفض الكحول بهدوء وأمشي",
    "labelEn": "Decline the drink quietly and leave",
    "d": {
     "r": 2,
     "t": -1
    }
   },
   {
    "label": "أمشي بدري",
    "labelEn": "Leave early",
    "d": {
     "h": 1,
     "t": -1,
     "r": 1
    }
   }
  ],
  "trig": {
   "minAge": 18,
   "maxAge": 35,
   "where": "abroad",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p127",
  "n": 127,
  "sec": "abroad",
  "title": "حفلة غرفة الملابس",
  "titleEn": "The dressing-room party",
  "text": "الفريق عامل حفلة بعد الفوز، والغرفة كلها رايحة. المدرب مش هيعرف، بس المدينة كلها هتعرف.",
  "textEn": "The squad is throwing a party after the win and the whole room is going. The manager will not know, but the city will.",
  "options": [
   {
    "label": "أروح حفلة غرفة الملابس",
    "labelEn": "Go to the dressing-room party",
    "d": {
     "h": 2,
     "f": -1,
     "t": 1
    }
   },
   {
    "label": "مش أروح",
    "labelEn": "Do not go",
    "d": {
     "h": -1,
     "f": 1,
     "t": -1
    }
   },
   {
    "label": "أروح وأمشي بدري",
    "labelEn": "Show up and leave early",
    "d": {
     "h": 1,
     "f": -1,
     "r": 1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 32,
   "where": "abroad",
   "need": "",
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p128",
  "n": 128,
  "sec": "extra",
  "title": "طفل على باب التمرين كل يوم",
  "titleEn": "A kid at the gate every morning",
  "text": "فيه طفل بيستنى على باب التمرين كل يوم بقميص عليه اسمك. الأمن بقى بيطرده، وهو بيرجع تاني يوم.",
  "textEn": "A kid waits at the training gate every morning in a shirt with your name on it. Security keeps moving him on and he keeps coming back.",
  "options": [
   {
    "label": "أوقف وأتكلم معاه",
    "labelEn": "Stop and talk to him",
    "d": {
     "r": 1,
     "h": 1,
     "f": -1
    }
   },
   {
    "label": "أمشي وأسيب الطفل واقف على الباب",
    "labelEn": "Walk past the kid at the gate",
    "d": {
     "h": -1,
     "r": -1
    }
   },
   {
    "label": "أخلي الأمن يوصله هدية",
    "labelEn": "Have security give him something",
    "d": {
     "$": -2,
     "r": 1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "minFame": 25,
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p129",
  "n": 129,
  "sec": "extra",
  "title": "الراجل اللي جابلك الكوتشي",
  "titleEn": "The man who bought your first boots",
  "text": "صاحب محل الكوتشي في حارتك هو اللي كان بيجيبلك أحذية ببلاش وانت صغير. المحل بقى على وشك يقفل.",
  "textEn": "The boot-shop man from your street gave you shoes for free when you were a kid. The shop is about to close.",
  "options": [
   {
    "label": "أروحله وأساعده",
    "labelEn": "Go and help him",
    "d": {
     "$": -10,
     "r": 1,
     "h": 2
    }
   },
   {
    "label": "أبعتله فلوس بس",
    "labelEn": "Just send money",
    "d": {
     "$": -5,
     "h": 1
    }
   },
   {
    "label": "مش فاضي",
    "labelEn": "I am not free",
    "d": {
     "h": -2,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "p130",
  "n": 130,
  "sec": "extra",
  "title": "عايزين صورة الساعة ٢ بالليل",
  "titleEn": "They want a photo at 2am",
  "text": "رجعك من الماتش متأخر، وفيه ناس مستنية على باب البيت عايزين صورة. عندك تمرين الساعة ٩.",
  "textEn": "You got home late from the match and there are people waiting outside the house for a photo. Training is at nine.",
  "options": [
   {
    "label": "أنزل وأعمل الصور",
    "labelEn": "Go down and take them",
    "d": {
     "h": 1,
     "f": -2
    }
   },
   {
    "label": "أبعت رسالة اعتذار",
    "labelEn": "Send an apology out",
    "d": {
     "r": 1,
     "h": -1
    }
   },
   {
    "label": "أقفل التليفون",
    "labelEn": "Switch the phone off",
    "d": {
     "h": -1,
     "f": 1
    }
   }
  ],
  "trig": {
   "minAge": 19,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "minFame": 25,
   "chance": 0.35,
   "once": true
  }
 },
 {
  "id": "p131",
  "n": 131,
  "sec": "extra",
  "title": "حارتك عايزة ملعب",
  "titleEn": "Your neighbourhood wants a pitch",
  "text": "أهل الحارة عايزين يبنوا ملعب صغير للأطفال في الأرض اللي جنب البيت. طلبوا منك الاسم والفلوس.",
  "textEn": "The neighbourhood wants a small pitch for the kids on the plot next to your house. They asked you for the name and the money.",
  "options": [
   {
    "label": "أبني الملعب",
    "labelEn": "Build it",
    "d": {
     "$": -35,
     "r": 2,
     "h": 2
    }
   },
   {
    "label": "أساعد بمبلغ صغير",
    "labelEn": "Help with a smaller amount",
    "d": {
     "$": -8,
     "r": 1,
     "h": 1
    }
   },
   {
    "label": "أوعد وأمشي",
    "labelEn": "Promise and leave",
    "d": {
     "h": -1,
     "r": -1
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "p132",
  "n": 132,
  "sec": "national",
  "title": "الاتحاد عايزك في حفلة راعي",
  "titleEn": "The federation wants you at a sponsor event",
  "text": "الاتحاد عايزك في حفلة راعي قبل التصفيات بأربع أيام. الحفلة مش تدريب، والمدرب الوطني مش هيحب إنك تروح.",
  "textEn": "The federation wants you at a sponsor event four days before a qualifier. It is not training, and the national coach will not like you going.",
  "options": [
   {
    "label": "أروح حفلة الراعي وأمثل النادي",
    "labelEn": "Go to the sponsor's party for the club",
    "d": {
     "r": 1,
     "f": -1,
     "t": -1
    }
   },
   {
    "label": "أرفض وأبعت اعتذار رسمي للاتحاد",
    "labelEn": "Refuse and send the federation a formal apology",
    "d": {
     "r": -1,
     "f": 1
    }
   },
   {
    "label": "أروح وأتكلم عن مشاكل الاتحاد",
    "labelEn": "Go and talk about the federation's problems",
    "d": {
     "r": 2,
     "t": -1,
     "h": -1
    }
   }
  ],
  "trig": {
   "minAge": 20,
   "maxAge": 34,
   "where": "any",
   "need": "nt",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "p133",
  "n": 133,
  "sec": "extra",
  "title": "أخو زميلك محتاج عملية",
  "titleEn": "A teammate's brother needs an operation",
  "text": "زميلك في الغرفة بيجمع فلوس لعملية أخوه، ومبلغ العملية بالنسبة لك شهر من مرتبك.",
  "textEn": "A man in your dressing room is collecting for his brother's operation. The whole thing costs you a month of your wage.",
  "options": [
   {
    "label": "أدفع العملية",
    "labelEn": "Pay for it",
    "d": {
     "$": -12,
     "r": 1,
     "h": 2
    }
   },
   {
    "label": "أساعد بنص المبلغ",
    "labelEn": "Cover half",
    "d": {
     "$": -5,
     "h": 1
    }
   },
   {
    "label": "مش شغلي",
    "labelEn": "Not my business",
    "d": {
     "h": -2
    }
   }
  ],
  "trig": {
   "minAge": 21,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 0.3,
   "once": true
  }
 },
 {
  "id": "d200",
  "n": 134,
  "sec": "extra",
  "title": "عرض من نادي أكبر في سن القمة",
  "titleEn": "A bigger club comes at your peak",
  "text": "عندك ٢٧ سنة، وده آخر باب ليك تدخل نادي من العيار الأول. النادي عارض ضعف مرتبك، والمدرب بتاعك بيقول إنه مش هيلاقي بديل ليك بسهولة.",
  "textEn": "You are 27, and this is the last door into a top club. They are offering double your wage, and your coach says he will not replace you easily.",
  "options": [
   {
    "label": "أروح — ده آخر باب",
    "labelEn": "Go — this is the last door",
    "d": {
     "m": 6,
     "t": 4,
     "f": -3,
     "r": 2,
     "k": 4,
     "$": 60,
     "h": -2
    },
    "delayed": "الفريق الجديد بيديك دقايق أقل في الأول، والمدرب القديم مش هيسامح.",
    "why": ""
   },
   {
    "label": "أطلب زيادة وأفضل",
    "labelEn": "Ask for a raise and stay",
    "d": {
     "m": 0,
     "t": 4,
     "f": 0,
     "r": 0,
     "k": -1,
     "$": 25,
     "h": 2
    },
    "delayed": "بتاخد جزء من الفلوس وبتحافظ على مكانك، بس النادي الكبير مش هيرجع تاني.",
    "why": ""
   },
   {
    "label": "أرفض وأكمل هنا",
    "labelEn": "Turn it down and stay",
    "d": {
     "m": 0,
     "t": 3,
     "f": 1,
     "r": 0,
     "k": 0,
     "$": -10,
     "h": 3
    },
    "delayed": "وفاء بيتبني عليه فريق، وفي سن القمة ده نادر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 27,
   "maxAge": 27,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d201",
  "n": 135,
  "sec": "extra",
  "title": "الشريط: الكابتن بيسيب الفريق",
  "titleEn": "The armband: the captain is leaving",
  "text": "عندك ٢٨ سنة، والكابتن بيسيب الفريق. المدرب بيسأل مين يستحق الشريط، وفيه صوتين في الأوضة: ناس عايزاك، وناس شايفاك لسه جديد.",
  "textEn": "You are 28 and the captain is leaving. The coach is asking who deserves the armband, and the dressing room is split: some want you, some think you are still new.",
  "options": [
   {
    "label": "أطلب الشريط",
    "labelEn": "Ask for the armband",
    "d": {
     "m": 2,
     "t": 4,
     "f": -1,
     "r": 3,
     "k": 0,
     "$": 0,
     "h": -2
    },
    "delayed": "مسؤولية زيادة، وكل خسارة بقت عليك.",
    "why": ""
   },
   {
    "label": "أرفض الشريط",
    "labelEn": "Turn it down",
    "d": {
     "m": 0,
     "t": 1,
     "f": 0,
     "r": -2,
     "k": 0,
     "$": 0,
     "h": 2
    },
    "delayed": "بتفضل جوه المجموعة، وبتبعد عن النار.",
    "why": ""
   },
   {
    "label": "أسيب المدرب يقرر",
    "labelEn": "Let the coach decide",
    "d": {
     "m": 0,
     "t": 2,
     "f": 0,
     "r": -1,
     "k": 0,
     "$": 0,
     "h": 0
    },
    "delayed": "الهدوء بيحسب لصالحك، بس الشريط بيروح لحد تاني.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 28,
   "maxAge": 28,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d202",
  "n": 136,
  "sec": "extra",
  "title": "نادي كبير: الجمهور عايز ألقاب",
  "titleEn": "A big club: the crowd wants trophies",
  "text": "عندك ٢٩ سنة، في نادي بيلعب على البطولات. الجمهور بدأ يطلب منك الألقاب بالاسم، والصحافة بتكتب إنك \"مش بتوصل في الماتشات الكبيرة\".",
  "textEn": "You are 29 at a club that plays for trophies. The crowd is demanding titles by name now, and the press writes that you do not turn up in the big matches.",
  "options": [
   {
    "label": "أزود شغل بدني على حساب جسمي",
    "labelEn": "Add extra work at the cost of your body",
    "d": {
     "m": 8,
     "t": 3,
     "f": -5,
     "r": 1,
     "k": 0,
     "$": 0,
     "h": -2
    },
    "delayed": "دقايق أكتر وثقة أكتر، وجسم بيدفع التمن بعدين.",
    "why": ""
   },
   {
    "label": "أرد على الصحافة",
    "labelEn": "Answer the press",
    "d": {
     "m": 0,
     "t": -1,
     "f": 0,
     "r": 4,
     "k": 0,
     "$": 0,
     "h": 1
    },
    "delayed": "الرد بيجيب كلام أكتر، مش أهداف أكتر.",
    "why": ""
   },
   {
    "label": "أسكت وألعب",
    "labelEn": "Say nothing and play",
    "d": {
     "m": 2,
     "t": 1,
     "f": 1,
     "r": -1,
     "k": 0,
     "$": 0,
     "h": 1
    },
    "delayed": "أهدى طريق، وأبطأ طريق.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 29,
   "maxAge": 29,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true,
   "goal": [
    "title"
   ]
  }
 },
 {
  "id": "d203",
  "n": 137,
  "sec": "extra",
  "title": "جسمك بيبطّأ",
  "titleEn": "Your body is slowing down",
  "text": "عندك ٣٠ سنة، وأول مرة بتحس إن السرعة اللي كانت بتعديك من مدافع بقت بتخلي المدافع يلحقك. المدرب لسه بيحسبك أساسي، بس الأرقام بتقول حاجة تانية.",
  "textEn": "You are 30, and for the first time the pace that used to take you past a defender lets him catch you. The coach still counts you as a starter, but the numbers say otherwise.",
  "options": [
   {
    "label": "أعدّل طريقة لعبي",
    "labelEn": "Change how I play",
    "d": {
     "m": 2,
     "t": 2,
     "f": 2,
     "r": 0,
     "k": -2,
     "$": 0,
     "h": 1
    },
    "delayed": "أقل سرعة وأكتر تمركز — تعديل بيدوم سنين.",
    "why": ""
   },
   {
    "label": "أزود تدريب بدني",
    "labelEn": "Train harder physically",
    "d": {
     "m": 4,
     "t": 1,
     "f": -6,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "بتحافظ على الدقايق، وجسمك بيقرب من الإصابة.",
    "why": ""
   },
   {
    "label": "أستشير مختص وأدفع",
    "labelEn": "Pay a specialist",
    "d": {
     "m": 1,
     "t": 1,
     "f": 3,
     "r": 0,
     "k": 0,
     "$": -15,
     "h": 2
    },
    "delayed": "فلوس بتشتري سنين، وده أرخص استثمار في السن ده.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 30,
   "maxAge": 30,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d204",
  "n": 138,
  "sec": "extra",
  "title": "إصابة في نفس المكان كل موسم",
  "titleEn": "The same injury every season",
  "text": "عندك ٣١ سنة، ونفس العضلة بتتقطع كل موسم. الدكتور بيقول إن الحل عملية بتخليك بعيد ٤ شهور، أو حقن وترجع تلعب بعد أسبوع.",
  "textEn": "You are 31 and the same muscle goes every season. The doctor says it is surgery and four months out, or injections and back in a week.",
  "options": [
   {
    "label": "أعمل العملية",
    "labelEn": "Have the surgery",
    "d": {
     "m": -30,
     "t": 1,
     "f": 8,
     "r": -1,
     "k": -1,
     "$": -5,
     "h": 1
    },
    "delayed": "٤ شهور بره، وموسم كامل من عمرك.",
    "why": ""
   },
   {
    "label": "حقن وأكمل",
    "labelEn": "Injections and carry on",
    "d": {
     "m": 10,
     "t": 2,
     "f": -6,
     "r": 1,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "بتلعب، والخطر بيكبر.",
    "why": ""
   },
   {
    "label": "أرتاح شهر كامل",
    "labelEn": "Rest a full month",
    "d": {
     "m": -12,
     "t": 0,
     "f": 4,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 2
    },
    "delayed": "أقل خطر، وأقل دقايق.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "injured": true,
   "minAge": 31,
   "maxAge": 31,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d205",
  "n": 139,
  "sec": "extra",
  "title": "آخر عرض كبير في الخليج",
  "titleEn": "The last big offer from the Gulf",
  "text": "عندك ٣٢ سنة، ونادي في الخليج عارض ٣ أضعاف مرتبك لعقد سنتين. وكيلك بيقول دي آخر مرة رقم زي ده هيجي، والناس في أوروبا بيسألوك: هتكمل ولا هتاخد الفلوس؟",
  "textEn": "You are 32 and a Gulf club is offering three times your wage on a two-year deal. Your agent says a number like this will not come again, and people in Europe are asking whether you will stay or take the money.",
  "options": [
   {
    "label": "آخد العرض",
    "labelEn": "Take the offer",
    "d": {
     "m": 6,
     "t": -3,
     "f": -2,
     "r": -3,
     "k": 0,
     "$": 120,
     "h": 1
    },
    "delayed": "فلوس بتغيّر حياة عيلتك، والكورة الأوروبية بتقفل بابها.",
    "why": ""
   },
   {
    "label": "أرفض وأكمل في أوروبا",
    "labelEn": "Turn it down and stay in Europe",
    "d": {
     "m": 2,
     "t": 3,
     "f": 0,
     "r": 2,
     "k": 2,
     "$": -10,
     "h": 3
    },
    "delayed": "سمعة الوفاء، وفلوس بتضيع.",
    "why": ""
   },
   {
    "label": "أفاوض على سنة زيادة وأروح",
    "labelEn": "Negotiate a year and then go",
    "d": {
     "m": 3,
     "t": -1,
     "f": -1,
     "r": 0,
     "k": 0,
     "$": 70,
     "h": 0
    },
    "delayed": "بتحصل حاجة من الاتنين، ومحدش مبسوط.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 32,
   "maxAge": 32,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d206",
  "n": 140,
  "sec": "extra",
  "title": "مدرب جديد مش شايفك أساسي",
  "titleEn": "A new coach does not see you as a starter",
  "text": "عندك ٣٣ سنة، وجه مدرب جديد. أول اجتماع قال إنه \"بيفكر في المستقبل\"، واسمك مش في التشكيل الأول في التمرين.",
  "textEn": "You are 33 and a new coach has arrived. At the first meeting he said he is thinking about the future, and your name was not in the first XI in training.",
  "options": [
   {
    "label": "أقعد معاه وأفهم دوري",
    "labelEn": "Sit with him and learn my role",
    "d": {
     "m": 2,
     "t": 4,
     "f": 0,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "وضوح، ودقايق أقل.",
    "why": ""
   },
   {
    "label": "أطلب إعارة",
    "labelEn": "Ask for a loan",
    "d": {
     "m": 5,
     "t": -3,
     "f": 0,
     "r": 0,
     "k": -1,
     "$": 0,
     "h": 0
    },
    "delayed": "بتلعب كل أسبوع، وبتسيب النادي اللي بناك.",
    "why": ""
   },
   {
    "label": "أستنى الفرصة",
    "labelEn": "Wait for the chance",
    "d": {
     "m": -3,
     "t": 0,
     "f": 1,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 1
    },
    "delayed": "الصبر بيكلّف دقايق، وممكن يخلّص الموسم.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "maxApps": 20,
   "minAge": 33,
   "maxAge": 33,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d207",
  "n": 141,
  "sec": "extra",
  "title": "مستقبلك بعد الكورة",
  "titleEn": "Your life after football",
  "text": "عندك ٣٤ سنة، والفلوس اللي كسبتها في البنك. وكيلك عارض عليك تدخل شريك في شركة، وصاحبك عارض عليك مشروع صغير إنت تفهمه.",
  "textEn": "You are 34 and the money you earned is in the bank. Your agent offers you a share in a company, and a friend offers a small business you actually understand.",
  "options": [
   {
    "label": "أدخل مع الوكيل",
    "labelEn": "Go in with the agent",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 0,
     "k": 1,
     "$": -50,
     "h": 1
    },
    "delayed": "فرصة كبيرة، وشريك بيفهم الفلوس مش الكورة.",
    "why": ""
   },
   {
    "label": "أفتح مشروع صغير أفهمه",
    "labelEn": "Open a small business I understand",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 0,
     "k": 0,
     "$": -25,
     "h": 2
    },
    "delayed": "أقل ربح وأقل خطر.",
    "why": ""
   },
   {
    "label": "أسيب الفلوس في البنك",
    "labelEn": "Leave the money in the bank",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 0,
     "k": 0,
     "$": -5,
     "h": 0
    },
    "delayed": "آمن، ومفيش حاجة بتكبر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 34,
   "maxAge": 34,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d208",
  "n": 142,
  "sec": "extra",
  "title": "متى تعتزل؟",
  "titleEn": "When do you stop?",
  "text": "عندك ٣٥ سنة. النادي عارض عليك سنة كمان بدقايق قليلة، وجسمك بيقوم من الماتش في تلات أيام.",
  "textEn": "You are 35. The club offers another year with few minutes, and your body needs three days to recover from a match.",
  "options": [
   {
    "label": "أكمل موسم كمان",
    "labelEn": "Play one more season",
    "d": {
     "m": 6,
     "t": 0,
     "f": -4,
     "r": 0,
     "k": 0,
     "$": 20,
     "h": -1
    },
    "delayed": "سنة زيادة في اللعبة، وجسم بيدفع.",
    "why": ""
   },
   {
    "label": "أعلن إن ده آخر موسم",
    "labelEn": "Announce this is the last season",
    "d": {
     "m": -10,
     "t": 1,
     "f": 2,
     "r": 3,
     "k": 0,
     "$": 0,
     "h": 3
    },
    "delayed": "وداع بيتبني عليه احترام، وضغط أقل.",
    "why": ""
   },
   {
    "label": "أستنى عرض وأقرر",
    "labelEn": "Wait for an offer",
    "d": {
     "m": 2,
     "t": 0,
     "f": 0,
     "r": 0,
     "k": -1,
     "$": 0,
     "h": 0
    },
    "delayed": "القرار بيأجل نفسه.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 35,
   "maxAge": 35,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d209",
  "n": 143,
  "sec": "extra",
  "title": "بعد الكورة: أول خطوة",
  "titleEn": "After football: the first step",
  "text": "عندك ٣٦ سنة، والكورة مش هتفضل للأبد. بتفكر في أول خطوة بعدها: التدريب، أو الإعلام، أو أكاديمية باسمك.",
  "textEn": "You are 36 and football will not last forever. You are thinking about the first step after it: coaching, media, or an academy with your name on it.",
  "options": [
   {
    "label": "أبدأ في التدريب",
    "labelEn": "Start coaching",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 1,
     "k": 0,
     "$": -20,
     "h": 2
    },
    "delayed": "سكة طويلة من تحت، بتاخد سنين قبل ما تبقى مدرب معروف.",
    "why": ""
   },
   {
    "label": "أشتغل في الإعلام",
    "labelEn": "Go into media",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 4,
     "k": 0,
     "$": 25,
     "h": -1
    },
    "delayed": "فلوس وشهرة أسرع، وسمعة بتتحسب على كلامك.",
    "why": ""
   },
   {
    "label": "أفتح أكاديمية",
    "labelEn": "Open an academy",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 2,
     "k": 0,
     "$": -80,
     "h": 3
    },
    "delayed": "ميراث في بلدك، ومصاريف كبيرة.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 36,
   "maxAge": 36,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d210",
  "n": 144,
  "sec": "extra",
  "title": "أول مرة تبقى نجم: الإعلانات",
  "titleEn": "The first time you are a name",
  "text": "عندك ٢٤ سنة، وشركة عايزة صورتك في إعلان. الفلوس حلوة، والمدرب قال جملة واحدة: \"مش عايز أشوفك في التليفزيون أكتر مني في التمرين\".",
  "textEn": "You are 24 and a company wants your face in an advert. The money is good, and the coach said one thing: he does not want to see you on television more than on the training pitch.",
  "options": [
   {
    "label": "أوقّع الإعلان",
    "labelEn": "Sign the advert",
    "d": {
     "m": 0,
     "t": -2,
     "f": 0,
     "r": 5,
     "k": 1,
     "$": 45,
     "h": -1
    },
    "delayed": "فلوس وشهرة، وضغط من المدرب.",
    "why": ""
   },
   {
    "label": "أرفض وأركّز في الكورة",
    "labelEn": "Turn it down and focus",
    "d": {
     "m": 1,
     "t": 2,
     "f": 1,
     "r": -1,
     "k": 0,
     "$": -5,
     "h": 1
    },
    "delayed": "المدرب بيحسبها ليك، والفلوس بتفوت.",
    "why": ""
   },
   {
    "label": "أوقّع إعلان واحد صغير",
    "labelEn": "One small advert only",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": -1,
     "k": 0,
     "$": 15,
     "h": 0
    },
    "delayed": "نص الطريق، ونص الفلوس.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 24,
   "maxAge": 24,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d211",
  "n": 145,
  "sec": "extra",
  "title": "نادي أصغر بيديك الأساسي",
  "titleEn": "A smaller club offers you the shirt",
  "text": "عندك ٢٥ سنة، وقاعد على الدكة في نادي أكبر. نادي متوسط عارض عليك تكون أساسي كل أسبوع، بفلوس أقل شوية.",
  "textEn": "You are 25, sitting on the bench at a bigger club. A mid-table side offers you a start every week, for a little less money.",
  "options": [
   {
    "label": "أنزل وألعب",
    "labelEn": "Drop down and play",
    "d": {
     "m": 8,
     "t": -1,
     "f": 0,
     "r": 1,
     "k": -1,
     "$": -8,
     "h": 2
    },
    "delayed": "دقايق بتبني مسيرة، وسمعة النادي بتنزل.",
    "why": ""
   },
   {
    "label": "أفضل وأقاتل على مكاني",
    "labelEn": "Stay and fight for the place",
    "d": {
     "m": -4,
     "t": 1,
     "f": 0,
     "r": 0,
     "k": 1,
     "$": 4,
     "h": 0
    },
    "delayed": "مكانك ممكن يفضل زي ما هو.",
    "why": ""
   },
   {
    "label": "أطلب إعارة لنص موسم",
    "labelEn": "Ask for a half-season loan",
    "d": {
     "m": 6,
     "t": 0,
     "f": 0,
     "r": 0,
     "k": -1,
     "$": -2,
     "h": 1
    },
    "delayed": "نص الموسم بره، ونصه جوّه.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "maxApps": 20,
   "minStrength": 53,
   "minAge": 25,
   "maxAge": 25,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d212",
  "n": 146,
  "sec": "extra",
  "title": "وكيلك عايز يغيّر صورتك",
  "titleEn": "Your agent wants to change your image",
  "text": "عندك ٢٦ سنة، ووكيلك بيقول صورتك \"مش بتتبيع\": عايزك تظهر أكتر، تتكلم أكتر، وتشتغل مع فريق إعلامي.",
  "textEn": "You are 26 and your agent says your image does not sell: he wants you out more, talking more, with a media team behind you.",
  "options": [
   {
    "label": "أمشي على خطته",
    "labelEn": "Follow his plan",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 5,
     "k": 1,
     "$": 30,
     "h": -1
    },
    "delayed": "شهرة أسرع، وحياة أقل هدوء.",
    "why": ""
   },
   {
    "label": "أرفض وأكمل زي ما أنا",
    "labelEn": "Refuse and stay as I am",
    "d": {
     "m": 0,
     "t": 1,
     "f": 1,
     "r": -2,
     "k": 0,
     "$": -5,
     "h": 2
    },
    "delayed": "هدوء، وصورة أصغر.",
    "why": ""
   },
   {
    "label": "أوافق على جزء صغير",
    "labelEn": "Agree to a small part",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": 2,
     "k": -1,
     "$": 10,
     "h": 0
    },
    "delayed": "تغيير بسيط، وأثر بسيط.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 26,
   "maxAge": 26,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d213",
  "n": 147,
  "sec": "extra",
  "title": "المدرب عايزك تلعب مصاب",
  "titleEn": "The coach wants you out there hurt",
  "text": "عندك ٢٩ سنة، وماتش حاسم الأسبوع الجاي. المدرب بيقولك إن الفريق محتاجك، والدكتور بيقول إن العضلة مش جاهزة.",
  "textEn": "You are 29 and there is a decisive match next week. The coach says the team needs you, and the doctor says the muscle is not ready.",
  "options": [
   {
    "label": "ألعب وأنا مصاب",
    "labelEn": "Play hurt",
    "d": {
     "m": 7,
     "t": 3,
     "f": -7,
     "r": 1,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "ثقة المدرب بتبني، وجسمك بيتهد.",
    "why": ""
   },
   {
    "label": "أقول للمدرب إني مش جاهز",
    "labelEn": "Tell him I am not ready",
    "d": {
     "m": -3,
     "t": -2,
     "f": 3,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 1
    },
    "delayed": "صح، ومكلف.",
    "why": ""
   },
   {
    "label": "ألعب نص ساعة بس",
    "labelEn": "Play thirty minutes only",
    "d": {
     "m": 3,
     "t": 1,
     "f": -3,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 0
    },
    "delayed": "حل وسط، ومخاطرة أصغر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "injured": true,
   "minAge": 29,
   "maxAge": 29,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d214",
  "n": 148,
  "sec": "extra",
  "title": "دوري أقل قوة بفلوس أكتر",
  "titleEn": "A weaker league, more money",
  "text": "عندك ٣١ سنة، ونادي في دوري أقل قوة عارض ضعف مرتبك. المستوى أسهل، والدقايق مضمونة، والناس هتقول إنك رحت تتفسّح.",
  "textEn": "You are 31 and a club in a weaker league offers double your wage. The level is easier, the minutes are guaranteed, and people will say you went to coast.",
  "options": [
   {
    "label": "أروح",
    "labelEn": "Go",
    "d": {
     "m": 7,
     "t": 1,
     "f": -1,
     "r": -2,
     "k": -1,
     "$": 70,
     "h": 0
    },
    "delayed": "فلوس ودقايق، وسمعة بتنزل.",
    "why": ""
   },
   {
    "label": "أفضل في المستوى الأعلى",
    "labelEn": "Stay at the higher level",
    "d": {
     "m": -2,
     "t": 2,
     "f": 0,
     "r": 2,
     "k": 1,
     "$": -5,
     "h": 2
    },
    "delayed": "تحدي أكبر، وفلوس أقل.",
    "why": ""
   },
   {
    "label": "أروح بسنة واحدة",
    "labelEn": "Go for one year",
    "d": {
     "m": 4,
     "t": 0,
     "f": -1,
     "r": -1,
     "k": 0,
     "$": 35,
     "h": 0
    },
    "delayed": "تجربة قصيرة، وقرار مؤجل.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 31,
   "maxAge": 31,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d215",
  "n": 149,
  "sec": "extra",
  "title": "المنتخب: أول معسكر حقيقي",
  "titleEn": "The national team: first real camp",
  "text": "عندك ٢٤ سنة، وأول مرة بتتقعد في معسكر المنتخب الأول. فيه لاعبين أكبر منك بسنين، ومحدش فيهم عارفك كويس.",
  "textEn": "You are 24 and it is your first senior national camp. The others are years older, and none of them knows you well.",
  "options": [
   {
    "label": "أقعد مع الكبار وأتعلم",
    "labelEn": "Sit with the seniors and learn",
    "d": {
     "m": 1,
     "t": 1,
     "f": -2,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 2
    },
    "delayed": "بتتعلم، وبتدفع من جسمك.",
    "why": ""
   },
   {
    "label": "ألعب على نفسي في التمرين",
    "labelEn": "Play for myself in training",
    "d": {
     "m": 2,
     "t": 0,
     "f": -1,
     "r": 2,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "بتلفت النظر، وبتقعد لوحدك.",
    "why": ""
   },
   {
    "label": "أسكت وأعمل شغلي",
    "labelEn": "Keep quiet and do my job",
    "d": {
     "m": 0,
     "t": -1,
     "f": 0,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 0
    },
    "delayed": "محايد، ومحدش هيلاحظ.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "maxCaps": 5,
   "minAge": 24,
   "maxAge": 24,
   "where": "any",
   "need": "",
   "chance": 1.0,
   "once": true
  }
 },
 {
  "id": "d216",
  "n": 150,
  "sec": "end",
  "title": "الجسم بقى بيحاسبك",
  "titleEn": "Your body sends the bill",
  "text": "عندك ٣٧ سنة، واليوم اللي بعد الماتش بقى تلات أيام مش يوم. الجهاز الطبي عارض عليك برنامج أخف، والمدرب عايز يعرف هتقدر تلعب كل أسبوع ولا لأ.",
  "textEn": "You are 37, and the day after a match now lasts three days. The medical staff are offering a lighter programme, and the coach wants to know whether you can still play every week.",
  "options": [
   {
    "label": "أخفف الحمل وألعب أقل",
    "labelEn": "Cut the load and play less",
    "d": {
     "m": -6,
     "t": 2,
     "f": -1,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 2
    },
    "delayed": "دقايق أقل، وجسم بيقعد معاك موسم كمان.",
    "why": ""
   },
   {
    "label": "أكمل بنفس الحمل",
    "labelEn": "Keep the same load",
    "d": {
     "m": 3,
     "t": 3,
     "f": 1,
     "r": 1,
     "k": 0,
     "$": 0,
     "h": -3
    },
    "delayed": "المدرب بيشوفك ملتزم، والجسم بياخد الفاتورة بعدين.",
    "why": ""
   },
   {
    "label": "أغيّر طريقة لعبي",
    "labelEn": "Change how I play",
    "d": {
     "m": 0,
     "t": 4,
     "f": 0,
     "r": 1,
     "k": -1,
     "$": 0,
     "h": 1
    },
    "delayed": "تمركز أحسن بدل مجهود أكتر.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 37,
   "maxAge": 37,
   "where": "any",
   "need": "",
   "chance": 1,
   "once": true
  }
 },
 {
  "id": "d217",
  "n": 151,
  "sec": "end",
  "title": "أول عرض تدريب",
  "titleEn": "Your first coaching offer",
  "text": "عندك ٣٧ سنة، ونادي في دوري الدرجة التانية عارض عليك تكون لاعب-مدرب من الموسم الجاي. العرض بياخد من وقتك في الملعب.",
  "textEn": "You are 37, and a second-division club have offered you a player-coach role from next season. It takes time away from your own playing.",
  "options": [
   {
    "label": "أوافق — أبدأ أجهز نفسي",
    "labelEn": "Accept — start preparing",
    "d": {
     "m": -4,
     "t": 2,
     "f": 2,
     "r": 2,
     "k": 3,
     "$": 10,
     "h": 2
    },
    "delayed": "شغل جديد جنب الملعب، ودقايق أقل.",
    "why": ""
   },
   {
    "label": "أرفض وأركز في اللعب",
    "labelEn": "Turn it down and focus on playing",
    "d": {
     "m": 4,
     "t": 3,
     "f": 0,
     "r": 1,
     "k": 1,
     "$": 0,
     "h": -1
    },
    "delayed": "سنة كمان كلها كورة.",
    "why": ""
   },
   {
    "label": "أطلب التأجيل لموسم",
    "labelEn": "Ask to defer a season",
    "d": {
     "m": 1,
     "t": 1,
     "f": 1,
     "r": 1,
     "k": 1,
     "$": 0,
     "h": -1
    },
    "delayed": "الباب بيفضل موارب، والقرار بيستنى.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 37,
   "maxAge": 37,
   "where": "any",
   "need": "",
   "chance": 1,
   "once": true
  }
 },
 {
  "id": "d218",
  "n": 152,
  "sec": "end",
  "title": "النادي عايزك سفير",
  "titleEn": "The club wants you as an ambassador",
  "text": "عندك ٣٨ سنة، والنادي عارض عليك عقد سفير لخمس سنين بعد ما تعلق الحذاء. الفلوس حقيقية، والوقت اللي بياخده من التمرين كمان.",
  "textEn": "You are 38, and the club have offered you a five-year ambassador deal once you hang up the boots. The money is real, and so is the time it takes from training.",
  "options": [
   {
    "label": "أوقع من دلوقتي",
    "labelEn": "Sign it now",
    "d": {
     "m": -3,
     "t": 3,
     "f": 3,
     "r": 2,
     "k": 0,
     "$": 80,
     "h": 2
    },
    "delayed": "أمان بعد الكورة، وشغل بياخد من يومك.",
    "why": ""
   },
   {
    "label": "أوقع بعد ما أعتزل",
    "labelEn": "Sign it when I retire",
    "d": {
     "m": 2,
     "t": 2,
     "f": 1,
     "r": 1,
     "k": 0,
     "$": 20,
     "h": -1
    },
    "delayed": "الورقة بتستنى، والتركيز على الملعب.",
    "why": ""
   },
   {
    "label": "أرفض — عايز حريتي",
    "labelEn": "Turn it down — I want my freedom",
    "d": {
     "m": 1,
     "t": 0,
     "f": -1,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 3
    },
    "delayed": "من غير ارتباط بنادي واحد.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 38,
   "maxAge": 38,
   "where": "any",
   "need": "",
   "chance": 1,
   "once": true
  }
 },
 {
  "id": "d219",
  "n": 153,
  "sec": "end",
  "title": "ابنك بدأ يلعب",
  "titleEn": "Your son has started playing",
  "text": "عندك ٣٨ سنة، وابنك بقى في أكاديمية وبيسألك تيجي تتفرج. نفس يوم التمرين.",
  "textEn": "You are 38, your son is in an academy now, and he keeps asking you to come and watch. It is the same day as training.",
  "options": [
   {
    "label": "أروح أشوفه وأفوّت تمرين",
    "labelEn": "Go and watch, skip training",
    "d": {
     "m": -3,
     "t": -2,
     "f": 1,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": 6
    },
    "delayed": "يوم مش هيتعوّض، ومدرب زعلان.",
    "why": ""
   },
   {
    "label": "أكمل تمرين وأروح بعده",
    "labelEn": "Train, then go",
    "d": {
     "m": 2,
     "t": 2,
     "f": 0,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "مش هتلحق الماتش كله.",
    "why": ""
   },
   {
    "label": "أجيبله مدرب خاص",
    "labelEn": "Get him a private coach",
    "d": {
     "m": 1,
     "t": 1,
     "f": 0,
     "r": 0,
     "k": 0,
     "$": -15,
     "h": 3
    },
    "delayed": "فلوس بدل وقت.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 38,
   "maxAge": 38,
   "where": "any",
   "need": "kids",
   "chance": 1,
   "once": true
  }
 },
 {
  "id": "d220",
  "n": 154,
  "sec": "end",
  "title": "آخر عقد",
  "titleEn": "One last contract",
  "text": "عندك ٣٩ سنة، والنادي عارض عليك سنة كمان بدقايق قليلة جدًا. ونادي في الدرجة التانية عارض عليك تلعب أساسي.",
  "textEn": "You are 39, and your club are offering one more year with very few minutes. A second-division club are offering you a starting place.",
  "options": [
   {
    "label": "أفضل — أفضل ألعب قليل هنا",
    "labelEn": "Stay — I would rather play little here",
    "d": {
     "m": -5,
     "t": 3,
     "f": 1,
     "r": 0,
     "k": 0,
     "$": 20,
     "h": -2
    },
    "delayed": "موسم أخير في المكان اللي عرفوك فيه.",
    "why": ""
   },
   {
    "label": "أنزل وألعب أساسي",
    "labelEn": "Drop down and start every week",
    "d": {
     "m": 8,
     "t": 1,
     "f": -2,
     "r": -1,
     "k": -2,
     "$": -25,
     "h": 3
    },
    "delayed": "دقايق حقيقية في دوري أصغر.",
    "why": ""
   },
   {
    "label": "أستنى السوق",
    "labelEn": "Wait for the market",
    "d": {
     "m": 0,
     "t": -1,
     "f": 0,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "ممكن يجي أحسن، وممكن مفيش.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 39,
   "maxAge": 39,
   "where": "any",
   "need": "",
   "chance": 1,
   "once": true
  }
 },
 {
  "id": "d221",
  "n": 155,
  "sec": "end",
  "title": "مهرجان اعتزال",
  "titleEn": "A testimonial",
  "text": "عندك ٣٩ سنة، والنادي عارض عليك مهرجان اعتزال في آخر ماتش على أرضه. الجمهور جاي، والقرار إنك تعلن الاعتزال قدامهم.",
  "textEn": "You are 39, and the club want a testimonial on the last home game. The crowd will be there, and the question is whether you announce the end in front of them.",
  "options": [
   {
    "label": "أعلن الاعتزال في المهرجان",
    "labelEn": "Announce it at the testimonial",
    "d": {
     "m": 0,
     "t": 4,
     "f": 5,
     "r": 3,
     "k": -1,
     "$": 30,
     "h": 5
    },
    "delayed": "نهاية مكتوبة بالاسم، ومفيش رجوع بعدها.",
    "why": ""
   },
   {
    "label": "ألعب المهرجان وأسكت",
    "labelEn": "Play it and say nothing",
    "d": {
     "m": 1,
     "t": 2,
     "f": 3,
     "r": 1,
     "k": -1,
     "$": 15,
     "h": 2
    },
    "delayed": "تحتفل من غير ما تقفل الباب.",
    "why": ""
   },
   {
    "label": "أرفض المهرجان",
    "labelEn": "Turn it down",
    "d": {
     "m": 2,
     "t": -1,
     "f": -2,
     "r": 0,
     "k": 0,
     "$": 0,
     "h": -1
    },
    "delayed": "مش عايز وداع وهو لسه بيلعب.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 39,
   "maxAge": 39,
   "where": "any",
   "need": "",
   "chance": 1,
   "once": true
  }
 },
 {
  "id": "d222",
  "n": 156,
  "sec": "end",
  "title": "آخر موسم",
  "titleEn": "The last season",
  "text": "عندك ٤٠ سنة، ودي السنة الأخيرة بالrules: بعدها المسيرة بتقفل. السؤال مش إذا كنت هتعتزل، السؤال إزاي تقضيها.",
  "textEn": "You are 40, and this is the last season by the rules: after it the career closes. The question is not whether you retire, but how you spend it.",
  "options": [
   {
    "label": "ألعب كل دقيقة أقدر عليها",
    "labelEn": "Play every minute I can",
    "d": {
     "m": 6,
     "t": 3,
     "f": 2,
     "r": 1,
     "k": 0,
     "$": 0,
     "h": -2
    },
    "delayed": "جسم بيخلص، وذكريات بتفضل.",
    "why": ""
   },
   {
    "label": "أساعد الصغيرين",
    "labelEn": "Help the young lads",
    "d": {
     "m": -3,
     "t": 4,
     "f": 1,
     "r": 2,
     "k": 0,
     "$": 0,
     "h": 3
    },
    "delayed": "دور تاني جوّه الفريق.",
    "why": ""
   },
   {
    "label": "أجهز نفسي للي بعدها",
    "labelEn": "Prepare for what comes next",
    "d": {
     "m": -5,
     "t": 1,
     "f": 1,
     "r": 1,
     "k": 0,
     "$": 10,
     "h": 2
    },
    "delayed": "سنة أخيرة بترتيب.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 40,
   "maxAge": 40,
   "where": "any",
   "need": "",
   "chance": 1,
   "once": true
  }
 },
 {
  "id": "d157",
  "n": 157,
  "sec": "abroad",
  "title": "الإعارة اللي وافقت عليها",
  "titleEn": "The loan you said yes to",
  "text": "الإعارة اللي وافقت عليها لسه شغالة في دماغ الناديين. ناديك الأم عايز يرجّعك بدري، والنادي اللي إنت فيه عايز يشتريك، والاتنين بيتكلموا مع وكيلك وإنت آخر واحد بيعرف.",
  "textEn": "The loan you agreed to is still the thing both clubs talk about. Your parent club wants you back early, the club you are at wants to buy you, and both are talking to your agent - you are the last to hear.",
  "options": [
   {
    "label": "أرجع لنادي الأم",
    "labelEn": "Go back to the parent club",
    "d": {
     "m": -30,
     "t": 1,
     "f": 0,
     "r": 1,
     "k": -1,
     "$": 0,
     "h": 0
    },
    "delayed": "الرجوع بدري بيقطع الدقائق، بس بيثبت للنادي الأم إنه لسه عايزك.",
    "why": "",
    "out": [
     "رجع بدري وقعد على الدكة، بس مكانه في القايمة اتثبت.",
     "He went back early, sat on the bench, but his place in the squad was settled."
    ]
   },
   {
    "label": "أضغط إنهم يبيعوني للنادي اللي أنا فيه",
    "labelEn": "Push to be sold to the club I am at",
    "d": {
     "m": 60,
     "t": -1,
     "f": 0,
     "r": 0,
     "k": 1,
     "$": 0,
     "h": -1
    },
    "delayed": "البيع بيدّيك دقائق واستقرار، بس النادي الأم بيحسبها خسارة ليه.",
    "why": "",
    "variants": [
     {
      "w": 5,
      "d": {
       "m": 20,
       "t": 1,
       "f": 0,
       "r": 1,
       "k": 1,
       "$": 0,
       "h": 1
      },
      "out": [
       "النادي الجديد دفع واشتراك، والمدرب بنى عليك.",
       "The new club paid and bought him, and the coach built around him."
      ]
     },
     {
      "w": 5,
      "d": {
       "m": -20,
       "t": -1,
       "f": 0,
       "r": -1,
       "k": 0,
       "$": 0,
       "h": -1
      },
      "out": [
       "الناديين اتخانقوا على السعر، وإنت قعدت من غير مباريات لحد ما القيد قفل.",
       "The two clubs fought over the fee and he sat without games until the window shut."
      ]
     }
    ]
   },
   {
    "label": "أسكت وأخلي وكيلي يتفاوض",
    "labelEn": "Stay quiet and let the agent negotiate",
    "d": {
     "m": 0,
     "t": 0,
     "f": 0,
     "r": -1,
     "k": 0,
     "$": -1,
     "h": -1
    },
    "delayed": "السكوت بيريح الناديين، بس بيسيب مستقبلك في إيد غيرك.",
    "why": ""
   }
  ],
  "doc": "",
  "trig": {
   "minAge": 18,
   "maxAge": 30,
   "where": "abroad",
   "need": "",
   "chance": 0.5,
   "once": true,
   "usedOption": [
    "d23#0",
    "d23#2"
   ]
  }
 }
];


root.CS_DECISIONS=decisions;
})(typeof window!=="undefined"?window:globalThis);
