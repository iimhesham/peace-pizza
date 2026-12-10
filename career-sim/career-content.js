/* =========================================================
   محاكي المسيرة — المحتوى (data مش كود)
   هنا بس القرارات والأحداث والأعمال الشخصية. المحرك بيقراها،
   فتبديل المحتوى (مثلاً بمواقف حقيقية موثقة) تغيير في الملف ده لوحده.
   الشكل:
   events[]  : {id, title, text, cond?(s), choices:[{t, e, r}]}
               e = التأثير الفوري (attrs/energy/morale/prof/mental/edu/fame/rep/money/lang/rel/agentRel/flag)
               r = سطر اللوج اللي بيتكتب
   periods{} : {group:{label, opts:[{id,label,sub,e,log}]}}  — 5 مجموعات الفترة
   legends{} : {group:"سطر صغير تحت الشريط يوضح المقايضة"}
   self[]    : {id,label,cost,e,log} — أعمال يعملها اللاعب بنفسه
========================================================= */
(function(root){
const events=[
{id:"train_extra",title:"تمرين زيادة",cond:s=>s.age<=30,text:"المدرب ساب الملعب مفتوح بعد التمرين. جسمك بيقول ارتاح، بس في لاعب أساسي مصاب والفرصة قدامك.",
 choices:[
  {t:"أفضل أتمرن لوحدي ساعة كمان",e:{attrs:{tech:1.2,shoot:.8},energy:-14,prof:2,rel:0},r:"خرجت من الملعب وأنت مصدّق إنك بقيت أحسن. المدرب شافك من الشباك."},
  {t:"أروح أرتاح وأرجع بكرة فايق",e:{energy:12,morale:2,prof:-1},r:"نمتَ بدري. جسمك شكرك، بس المدرب كان مستني حد ياخد الفرصة."},
  {t:"أقعد مع المدرب وأسأله إيه الناقص",e:{mental:2,prof:1,rel:.5},r:"قعدتوا نص ساعة على السبورة. أول مرة تحس إنه شايفك لاعب مش رقم."}]},

{id:"night_out",title:"سهرة",cond:s=>s.age>=17,text:"صحابك طالعين سهرة الليلة، وفاضل مباراة مهمة بعد يومين.",
 choices:[
  {t:"أخرج معاهم",e:{morale:5,energy:-16,prof:-3,fame:.5},r:"السهرة كانت حلوة. التمرين الصبح كان كارثة."},
  {t:"أعتذر وأنام بدري",e:{energy:10,prof:2,morale:-2},r:"قعدت في البيت. صحابك زعلوا شوية، بس جسمك في أحسن حال."},
  {t:"أخرج ساعة وأرجع",e:{morale:3,energy:-6,prof:0},r:"خرجت وقررت تمشي بدري. توازن مقبول."}]},

{id:"smoke",title:"سيجارة في الغرفة",cond:s=>s.age>=17,text:"واحد من الكبار في الفريق بيمد إيده عليك بسيجارة في غرفة الملابس: \"كلنا بنعمل كده.\" وفي نفس اللحظة مدرس اللياقة بيعدي من جنب الباب.",
 choices:[
  {t:"لأ شكرًا",e:{prof:3,energy:3},r:"رفضت بهدوء. الكبير ضحك وقالك \"عندك حق\"، ومدرس اللياقة سمعك وهو بيعدي."},
  {t:"أجرّب مرة",e:{prof:-4,energy:-4,mental:-1},r:"سيجارة واحدة. الريحة فضلت في هدومك، ومدرس اللياقة شمّها في التمرين."},
  {t:"أجرّب وأنا مسيطر",e:{prof:-7,energy:-6,mental:-2},r:"بقيت بتشرب معاهم كل يوم. مدرس اللياقة لاحظ إن لياقتك بتنزل قبلك."}]},

{id:"koshary",title:"كشري بعد الماتش",cond:s=>s.age>=17,text:"بعد الماتش الفريق طالع ياكل كشري ويقعد على القهوة. الساعة بقت 12 بالليل، والتمرين الصبح بدري.",
 choices:[
  {t:"أنزل معاهم للآخر",e:{morale:7,energy:-13,prof:-4,fame:.4},r:"قعدتوا لحد الفجر على الكشري والقهوة والضحك. الصبح التمرين كان صعب، بس الفريق بقى أقرب ليك."},
  {t:"أروح أنام وألحقهم مرة تانية",e:{energy:9,prof:2,morale:-3},r:"مشيت بدري. صحابك قالوا \"بقيت راجل كبير\"، بس جسمك في أحسن حال."},
  {t:"أعدي عليهم ساعة وأمشي",e:{morale:4,energy:-5},r:"قعدت ساعة، أكلت وضحكت، ومشيت. توازن مقبول."}]},

{id:"agent_bust",title:"الوكيل بيسخن",cond:s=>!!s.agent&&s.agent.rel<42,
 text:"وكيلك "+"قاعد يقولك إنه مش فاضي، وإن العروض اللي جاية مش محتاجة شغل. حاسس إنه مش شايفك.",
 choices:[
  {t:"أفصله وأجيب وكيل تاني",e:{flag:"fireAgent"},r:"قلتله خلصت. الراجل مشى وهو مش مقتنع، بس انت مرتاح."},
  {t:"أقعد معاه وأحاول أفهم",e:{agentRel:8,morale:2},r:"قعدتوا ساعتين. وعدك إنه يشتغل أحسن، وانت صدقته."},
  {t:"أسكت وأكمل",e:{agentRel:-6,morale:-4},r:"سكتت. العلاقة بقت باردة، وهو حاسس."}]},

{id:"media",title:"تصريح للصحافة",cond:s=>s.fame>=12,text:"صحفي بيسألك عن المدرب: \"مش شايف إنه مش بيديك فرصتك؟\"",
 choices:[
  {t:"أدافع عن المدرب",e:{rel:.8,prof:1,mental:1},r:"كلامك اتنشر. المدرب بعتلك رسالة شكر."},
  {t:"أقول الحقيقة",e:{fame:3,rel:-1.5,morale:2},r:"التصريح عمل ضجة. الجمهور معاك، المدرب مش مبسوط."},
  {t:"أرد رد محايد",e:{fame:.5},r:"رد دبلوماسي. محدش زعل ومحدش افتكر."}]},

{id:"study",title:"وقت فاضي",cond:s=>true,text:"عندك ساعتين فاضيين في اليوم. تعمل فيهم إيه؟",
 choices:[
  {t:"أدرس لغة جديدة",e:{lang:1,edu:2,energy:-6},r:"فتحت تطبيق اللغة وقعدت تحفظ. الحروف لسه غريبة، بس بدأت."},
  {t:"أقرا كتاب",e:{edu:3,mental:1},r:"خلصت كتاب في أسبوعين. بدأت تشوف اللعبة بشكل مختلف."},
  {t:"ألعب بلايستيشن",e:{morale:4,energy:4},r:"لعبت لحد الفجر. مبسوط، بس مفيش حاجة اتغيرت."}]},

{id:"coach_fight",title:"خناقة مع المدرب",cond:s=>s.age>=18,text:"المدرب بدّلك في نص المباراة وأنت أحسن واحد في الملعب. بعد الماتش دخلتوا في كلام.",
 choices:[
  {t:"أعتذر وأتكلم معاه بهدوء",e:{rel:1.2,mental:2},r:"قعدتوا مع بعض. فهمت إنه كان عايز يحافظ عليك من كارت أحمر."},
  {t:"أزعق وأطلب الرحيل",e:{fame:2,rel:-2,morale:3},r:"الكلام طار للصحافة. الإدارة بدأت تفكر فيك كـ\"مشكلة\"."},
  {t:"أسكت وأشتغل في التمرين",e:{prof:2,rel:.4},r:"مقلتش حاجة، بس أول تمرين بعدها كنت الأفضل في الملعب."}]},

{id:"charity",title:"زيارة مستشفى",cond:s=>s.fame>=25,text:"مستشفى أطفال طلبوا زيارتك. اليوم اللي فيه مباراة بعد بكرة.",
 choices:[
  {t:"أروح",e:{fame:4,morale:4,energy:-5,edu:1},r:"صورتك مع الأطفال لفتت الدنيا. حتى المدرب قال \"ده اللي عايزينه من لاعب كبير\"."},
  {t:"أبعت تيشيرتات موقعة",e:{fame:1.5,morale:1},r:"حاجة بسيطة، بس وصلت."},
  {t:"أعتذر مشغول",e:{fame:-1,prof:-1},r:"محدش قال حاجة، بس السوشيال ميديا افتكرت."}]},

{id:"sponsor",title:"عرض إعلاني",cond:s=>s.fame>=30,text:"شركة كبيرة عايزاك في إعلان. الفلوس حلوة، بس التصوير هياخد أيام من التمرين.",
 choices:[
  {t:"أوافق على الإعلان",e:{money:1.2,fame:3,energy:-8,prof:-1},r:"الإعلان اتنشر. حسابك البنكي مبسوط، المدرب لأ."},
  {t:"أرفض وأركز في الكورة",e:{prof:2,rel:.6},r:"رفضت مبلغ كبير. المدرب عرف وقالك \"احترمك أكتر\"."},
  {t:"أوافق بس في وقت الإجازة",e:{money:.6,fame:1},r:"اتفقت على تصوير في الصيف. صفقة معقولة."}]},

{id:"injury",title:"إصابة في الركبة",cond:s=>s.age>=17,text:"في التمرين حسيت بطعنة في الركبة. الطبيب قال: علاج طبيعي وشهرين، أو عملية وتغيب 4 شهور بس ترجع أقوى.",
 choices:[
  {t:"علاج طبيعي — أرجع بسرعة",e:{energy:-14,attrs:{pace:-.5},injury:0.06,prof:1},r:"اخترت العلاج الطبيعي. رجعت بسرعة، بس الركبة بتوجعك في البرد."},
  {t:"عملية — أصبر وأرجع أقوى",e:{energy:-25,attrs:{phys:.6},injury:-0.08,money:-.08,mental:2},r:"عملت العملية. غيبت 4 شهور، بس رجعت والركبة أقوى من الأول."},
  {t:"ألعب وأنا مصاب",e:{energy:-20,attrs:{pace:-.8},injury:0.12,fame:.5,rel:.5},r:"لعبت مصاب. المدرب شكرك، والركبة زعلت."}]},

{id:"scout",title:"كشاف خليجي",cond:s=>s.rep>=18,text:"كشاف من الخليج قاعد في المدرجات بيتفرج عليك النهارده. في مباراة كبيرة وكاميرا بتصورك.",
 choices:[
  {t:"ألعب بأمان وأحافظ على التقييم",e:{rep:.6,energy:-6},r:"لعبت بأمان. الكشاف كتب ملاحظات، مش أكتر."},
  {t:"أخاطر وأوري كل حاجة",e:{rep:2,fame:1,energy:-14,attrs:{tech:.4}},r:"خاطرت في كل كرة. هدف جميل وخسارة كرة كانت هتجيب هدف — الكشاف اتكلم مع وكيلك."},
  {t:"ألعب للفريق مش للكشاف",e:{rep:1,rel:.8,mental:1},r:"لعبت للفريق. المدرب قال ده اللي محتاجينه، والكشاف لاحظ ده برضه."}]},

{id:"captain",title:"شارة القائد",cond:s=>s.age>=24&&s.rep>=45,text:"المدرب عايز يديك شارة القائد.",
 choices:[
  {t:"أوافق",e:{mental:3,fame:2,rel:.8},r:"بقيت قائد الفريق. المسؤولية بقت أكبر."},
  {t:"أرفض، مش وقته",e:{mental:1,rel:-.3,morale:1},r:"قلتله محتاج أركز في لعبي. احترم قرارك."}]},

{id:"rival_offer",title:"غرفة الملابس",cond:s=>s.rep>=35,text:"لاعب كبير في الفريق حاسس إنك بتاخد مكانه، وبدأ يتكلم عنك في الإعلام.",
 choices:[
  {t:"أقعد معاه وأحل الموضوع",e:{rel:1,mental:2},r:"اتكلمتوا بصراحة. بقى فيه احترام متبادل."},
  {t:"أرد عليه في الإعلام",e:{fame:2.5,rel:-1,morale:-2},r:"الدنيا اتقلبت. الجمهور انقسم."},
  {t:"أسيب الملعب يتكلم",e:{rep:1.5,prof:1},r:"سكتت وجبت هدفين في الماتش اللي بعده."}]},

{id:"agent_pressure",title:"ضغط الوكيل",cond:s=>s.agent&&s.agent.rel<45,text:"وكيلك بيتصل كل يوم: \"لازم نتحرك، في نادي بيحبك ومستني رد\".",
 choices:[
  {t:"أسمع له وأوافق على أي عرض",e:{agentRel:8,money:.3,mental:-1},r:"وافقت على أول حاجة. الوكيل مبسوط، أنت مش متأكد."},
  {t:"أقول له استنى لحد آخر الموسم",e:{agentRel:-4,prof:1,morale:1},r:"اتخانقتوا في التليفون. بس أنت مرتاح إنك مش مستعجل."},
  {t:"أقعد معاه وأفهم خطته",e:{agentRel:5,mental:1},r:"شرح لك خطته بالورقة والقلم. أول مرة تحس إنكوا فريق."}]},

{id:"fan_pressure",title:"الجمهور",cond:s=>s.fame>=20,text:"بعد ماتش ضعيف، الجمهور بدأ يهاجمك على السوشيال ميديا.",
 choices:[
  {t:"أرد عليهم",e:{fame:2,morale:-4,rep:-1},r:"الرد عمل ترند. النتيجة إنك بقيت \"اللاعب اللي بيتخانق مع الجمهور\"."},
  {t:"أسكت وأشتغل",e:{prof:2,rep:.8,morale:-1},r:"سكتت. الماتش اللي بعده كان أحسن ماتش ليك في الموسم."},
  {t:"أطلع بيان هادي",e:{fame:1,rep:.4},r:"بيان قصير على إنستجرام. الجمهور هدي شوية."}]},

{id:"world_pandemic",title:"أزمة عالمية",cond:s=>s.season>=2027&&s.season<=2032&&!s.flags.pandemic,text:"وباء عالمي وقّف الدوري شهور. الملاعب فاضية، والأندية بتقلل المرتبات.",
 choices:[
  {t:"أوافق على تخفيض مرتبي",e:{money:-.15,rep:2,rel:1.2,flag:"pandemic"},r:"وافقت على التخفيض. الإدارة والجمهور شكروك علنًا."},
  {t:"أرفض وأطلب حقي",e:{money:0,rep:-1.5,rel:-1,flag:"pandemic"},r:"رفضت. الصحافة قالت إنك \"مش حاسس بالظرف\"."},
  {t:"أتطوع في حملة توعية",e:{fame:4,rep:1,energy:-6,flag:"pandemic"},r:"ظهرت في حملة توعية. صورتك كبرت أكتر من أي ماتش."}]},

{id:"world_boom",title:"طوفان فلوس",cond:s=>s.season>=2027&&!s.flags.boom&&s.age>=20,text:"دوري كبير وقع عقد بث ضخم، والأندية بقت بتدفع أرقام مجنونة.",
 choices:[
  {t:"أطلب إعادة تفاوض على عقدي",e:{money:.25,rep:1,agentRel:4,flag:"boom",rel:-.8},r:"فتحت باب التفاوض من غير ما تستنى. الإدارة قبلت بزيادة."},
  {t:"أسيب الوكيل يتصرف",e:{agentRel:2,flag:"boom"},r:"الوكيل بيشتغل. النتيجة هتبان في نافذة الانتقالات."}]},

{id:"world_war",title:"قرار سياسي",cond:s=>s.season>=2027&&!s.flags.politics,text:"قرار من الاتحاد الدولي بيمنع انتقالات بين بلدين بسبب أزمة سياسية.",
 choices:[
  {t:"أعلق",e:{fame:1.5,rep:.5,flag:"politics"},r:"تعليقك القصير اتنشر في كل حاجة."},
  {t:"مش هتكلم في السياسة",e:{prof:1,flag:"politics"},r:"سكتت. محدش لومك، ومحدش شكرك."}]},

{id:"academy_kid",title:"ولد من الأكاديمية",cond:s=>s.age>=22,text:"ولد صغير في الأكاديمية بياخد نفس طريقك، وبيطلب نصيحتك.",
 choices:[
  {t:"أدربه بنفسي",e:{mental:2,rep:1,energy:-6},r:"قعدت معاه ساعات. حسيت إنك بقيت قدوة من غير ما تحس."},
  {t:"أديله رقمي وأساعده",e:{rep:.8,morale:3},r:"بقى بيتصل بيك. حاجة صغيرة بس بتفرق."},
  {t:"مش وقتي",e:{},r:"مشيت. هو فهم."}]},

{id:"agent_dinner",title:"عشاء مع الوكيل",cond:s=>s.agent,text:"وكيلك عازمك على عشاء مع مدير نادي كبير.",
 choices:[
  {t:"أروح وأتكلم عن نفسي",e:{agentRel:4,rep:.8,fame:1},r:"قعدة حلوة. المدير قال \"عندك شخصية\"."},
  {t:"أروح وأسكت وأسمع",e:{agentRel:2,mental:1},r:"سمعت كل حاجة. فهمت إزاي السوق بيلعب."},
  {t:"أعتذر",e:{agentRel:-3},r:"الوكيل زعل. قالك \"أنت مش مدرك الفرصة\"."}]},

{id:"religion_fast",title:"صيام",cond:s=>s.age>=18,text:"شهر الصيام جاي وفيه ماتشات مهمة.",
 choices:[
  {t:"أصوم وأظبط أكلي",e:{prof:2,mental:2,energy:-5},r:"صمت ولعبت. الأداء كان أقل شوية بس راضٍ."},
  {t:"أفطر في أيام الماتشات",e:{energy:5,mental:-1},r:"قرار عملي. محدش لامك."}]},

{id:"family",title:"العيلة",cond:s=>true,text:"أهلك عايزينك في مناسبة عائلية، وفيها تمرين.",
 choices:[
  {t:"أروح للعيلة",e:{morale:6,energy:-4,rel:-.4},r:"قعدت مع أهلك. حسيت إنك لسه إنسان."},
  {t:"أروح التمرين",e:{prof:2,rel:.4,morale:-2},r:"المدرب شاف التزامك. أهلك زعلوا شوية."}]},

{id:"agent_row",title:"خناقة مع الوكيل",cond:s=>!!s.agent&&s.agent.rel<50,
 text:"وكيلك سمع من النادي حاجة قبل ما يقولك، وانت عرفت من زميل في الفريق. قعدتوا مع بعض والدنيا مش حلوة.",
 choices:[
  {t:"أطلب أغير الوكيل",e:{flag:"changeAgent",agentRel:-20},r:"قلتله خلاص. ساب الملف ومشي، وانت قاعد من غير وكيل."},
  {t:"أسمع منه وأهدى",e:{agentRel:6,morale:-2},r:"سمعته للآخر. العلاقة رجعت شوية، بس مش زي الأول."},
  {t:"أسكت وأكمل الموسم",e:{agentRel:-8,morale:-4},r:"سكتت. العلاقة بتنزل لوحدها كده."}]},
{id:"agent_leak",title:"الوكيل بيسرب للصحافة",cond:s=>!!s.agent&&s.agent.rel<45,
 text:"خبر في موقع رياضي: لاعبنا مش مبسوط وعايز يمشي. المصدر واضح — وكيلك.",
 choices:[
  {t:"أطلع وأكذب الخبر",e:{fame:2,agentRel:-12,rep:-1},r:"كذبت الخبر قدام الصحافة. الوكيل زعل جدًا."},
  {t:"أسيب الوكيل يشتغل",e:{agentRel:3,fame:1},r:"سيبته. الخبر مشي، والوكيل بقى شايف إنه بيسوقك."},
  {t:"أفصل الوكيل فورًا",e:{flag:"changeAgent",agentRel:-25,fame:-1},r:"فصلته على الهوا. الكل عرف إن بينكوا مشكلة."}]},
{id:"agent_cut",title:"الوكيل عايز عمولة زيادة",cond:s=>!!s.agent,
 text:"وكيلك بيقول إن شغله كبر وإنه عايز نسبة أعلى من العقد الجاي. لو وافقت، فلوسك هتقل.",
 choices:[
  {t:"أوافق على النسبة",e:{agentRel:12,money:-0.2},r:"وافقت. علاقتكم اتحسنت وفلوسك قلت."},
  {t:"أرفض وأفكر أغيره",e:{agentRel:-14,morale:-2},r:"رفضت. الوكيل قالك شوفلك حد تاني."},
  {t:"نقسم الفرق",e:{agentRel:4,money:-0.08},r:"اتفقوا على نص الزيادة."}]},
{id:"agent_quiet",title:"الوكيل ساكت",cond:s=>!!s.agent&&s.agent.rel<55&&s.rep>25,
 text:"بقالك شهرين مش سامع من وكيلك حاجة. ولا عرض، ولا حتى رسالة.",
 choices:[
  {t:"أتصل وأسأل",e:{agentRel:4},r:"اتصلت. قالك الشغل واقف وإنه بيتحرك."},
  {t:"أغيره بحد أنشط",e:{flag:"changeAgent",agentRel:-20,money:-0.1},r:"جبت وكيل تاني ودفعت مقدم."},
  {t:"أسيبها وأركز في الملعب",e:{prof:2,agentRel:-6},r:"سكتت. الشغل بقى على الملعب بس."}]},

/* ---------- المشتريات: فلوس بتتتحول لحاجات بتأثر على السعادة والشهرة ---------- */
];
const periods={
 train:{label:"التمرين",opts:[
  {id:"t1",label:"تمرين عادي",sub:"مستوى أعلى · لياقة تنقص 6",e:{attrs:{tech:.6,pass:.6,pos:.5},energy:-6,prof:1},log:"اتمرنت تمرين عادي."},
  {id:"t2",label:"تمرين إضافي",sub:"مستوى أعلى بكتير · لياقة تنقص 14 · إصابة أقرب",e:{attrs:{tech:1.2,pass:1.1,shoot:.7,pos:.7},energy:-14,prof:2,injury:.12},log:"قعدت بعد التمرين لوحدك على الملعب — تمرين زيادة."},
  {id:"t3",label:"جيم",sub:"بنية تزيد · لياقة تنقص 10",e:{attrs:{phys:1.8,pace:.7},energy:-10,prof:1},log:"نزلت الجيم ورفعت أوزان."},
  {id:"t4",label:"راحة",sub:"لياقة تزيد 14 · سعادة تزيد 2",e:{energy:14,morale:2,prof:-1},log:"ارتحت النهارده من غير تمرين."}]},
 sleep:{label:"النوم",opts:[
  {id:"s1",label:"أنام بدري",sub:"لياقة تزيد 10 · سعادة تنقص 1",e:{energy:10,morale:-1},log:"نمت بدري."},
  {id:"s2",label:"نوم عادي",sub:"لياقة تزيد 3",e:{energy:3},log:"نمت عادي."},
  {id:"s3",label:"سهر وخروجات",sub:"سعادة تزيد 6 · لياقة تنقص 12 · انضباط ينقص 3",e:{morale:6,energy:-12,prof:-3},when:s=>s.energy>=30,log:"سهّرت مع صحابك لحد الفجر."}]},
 disc:{label:"الانضباط",opts:[
  {id:"d1",label:"التزام بالمواعيد",sub:"انضباط يزيد 4 · ثقة المدرب تزيد",e:{prof:4,rel:.6},log:"حضرت كل حاجة في معادها — المدرب لاحظ."},
  {id:"d2",label:"نظام أكل",sub:"لياقة تزيد 6 · انضباط يزيد 2",e:{energy:6,prof:2},log:"مشيت على نظام أكل."},
  {id:"d3",label:"مشاكل مع المدرب",sub:"سعادة تزيد 4 · انضباط ينقص 5 · ثقة المدرب تنقص",e:{morale:4,prof:-5,rel:-1.4},log:"دخلت في كلام مع المدرب قدام الكل."}]},
 lang:{label:"تعلم لغة",opts:[
  {id:"l1",label:"درس لغة",sub:"اللغة تزيد 12 · لياقة تنقص 4",e:{lang:1,energy:-4},log:"خدت درس في اللغة."},
  {id:"l2",label:"قراية وثقافة",sub:"تعليم يزيد 3 · عقلية تزيد 1",e:{edu:3,mental:1},log:"قريت كتاب."}]},
 social:{label:"السوشيال والصحاب",opts:[
  {id:"c1",label:"أنزل محتوى",sub:"شهرة تزيد 2.5 · ممكن أزمة",e:{fame:2.5,energy:-3,risky:"social"},log:"نزلت محتوى على السوشيال ميديا."},
  {id:"c2",label:"خروج مع الصحاب",sub:"شهرة تزيد 1.6 · سعادة تزيد 4 · لياقة تنقص 2",e:{morale:4,fame:1.6,rep:.3,energy:-2},log:"خرجت مع صحابك واتصورت — الناس شافتك."},
  {id:"c3",label:"أقعد أرتاح",sub:"سعادة تزيد 2 · عقلية تزيد 1",e:{morale:2,mental:1},log:"قعدت لوحدك ترتاح."}]}
};
const legends={
 train:"عادي: لياقة تنقص 6 · إضافي: تنقص 14 وإصابة أقرب · جيم: بنية تزيد · راحة: لياقة تزيد 14",
 sleep:"بدري: لياقة تزيد 10 · عادي: تزيد 3 · سهر: تنقص 12",
 disc:"التزام: انضباط يزيد 4 وثقة المدرب · أكل: لياقة تزيد 6 · مشاكل: انضباط ينقص 5",
 lang:"درس: اللغة تزيد 12 · قراية: تعليم يزيد 3",
 social:"محتوى: شهرة تزيد · خروج: شهرة وسعادة · ارتاح: سعادة وعقلية"
};
const self=[
 {id:"extra",label:"تمرين إضافي لوحدك",cost:"طاقة تنقص 8 · مهارة وتمركز يزيدوا",e:{attrs:{tech:.5,pos:.4,pass:.3},energy:-8,prof:1},log:"قعدت بعد التمرين لوحدك على الملعب."},
 {id:"gym",label:"نزلة جيم",cost:"طاقة تنقص 6 · بنية تزيد",e:{attrs:{phys:1.1,pace:.3},energy:-6,prof:.5},log:"نزلت الجيم."},
 {id:"lang",label:"درس لغة",cost:"طاقة تنقص 3 · اللغة تزيد 6",e:{lang:1,energy:-3},log:"خدت درس في اللغة."},
 {id:"study",label:"مذاكرة وتعليم",cost:"تعليم يزيد 2 · عقلية تزيد 1",e:{edu:2,mental:1},log:"قعدت تذاكر."},
 {id:"post",label:"بوست على السوشيال",cost:"شهرة تزيد 1 · ممكن يعمل أزمة",e:{fame:1,energy:-2,risky:"social"},log:"نزلت بوست على السوشيال."},
 {id:"out",label:"خروج مع الصحاب",cost:"سعادة تزيد 3 · طاقة تنقص 5",e:{morale:3,energy:-5},log:"خرجت مع صحابك."},
 {id:"rest",label:"قعدة راحة",cost:"طاقة تزيد 8",e:{energy:8,morale:1},log:"قعدت ترتاح."},
 {id:"coach",label:"كلام مع المدرب",cost:"ثقة المدرب تزيد · سعادة تزيد 1",e:{rel:.8,morale:1,mental:.5},log:"قعدت مع المدرب تتكلم في الكورة."},
 {id:"agent",label:"كلام مع الوكيل",cost:"علاقة الوكيل تزيد · شهرة تزيد 0.5",e:{agentRel:6,fame:.5},log:"اتكلمت مع وكيلك."},
 {id:"video",label:"تحليل ماتشاتك",cost:"عقلية تزيد 1 · تعليم يزيد 1",e:{mental:1,edu:1},log:"قعدت تتفرج على ماتشاتك وتاخد ملاحظات."}
];
/* الأسعار بتتحسب من مرتبه السنوي وقت الشراء (mul)، مش رقم ثابت بالدولار:
   عربية في مصر مش زي عربية في إنجلترا، والمقياس هو اللي بيفرق. */
const purchases=[
 {id:"phone",label:"موبايل جديد",labelEn:"new phone",basket:0.003,keep:0,desc:"حاجة صغيرة لنفسك",e:{morale:3}},
 {id:"watch",label:"ساعة غالية",labelEn:"expensive watch",basket:0.015,keep:0,desc:"شكل قدام الناس",e:{morale:4,fame:1.5}},
 {id:"car",label:"عربية",labelEn:"car",basket:0.04,keepBasket:0.004,desc:"تريحك في المشاوير · مصاريف سنوية",e:{morale:6,fame:2}},
 {id:"flat",label:"شقة",labelEn:"flat",basket:0.15,keepBasket:0.01,desc:"بيت ليك · مصاريف سنوية",e:{morale:9}},
 {id:"villa",label:"فيلا",labelEn:"villa",basket:0.5,keepBasket:0.02,desc:"بيت كبير · مصاريف كبيرة",e:{morale:12,fame:4}},
 {id:"family",label:"أساعد أهلي",labelEn:"support for your family",basket:0.025,keep:0,desc:"فلوس لأهلك — سعادة من غير شهرة",e:{morale:8,rep:.5}}
];
/* ---------- حياة اجتماعية ---------- */
const socialActions=[
 {id:"friends",label:"أخرج مع صحابي",cost:0.02,desc:"سعادة تزيد · طاقة تنقص",e:{morale:4,energy:-5},log:"خرجت مع صحابك."},
 {id:"post",label:"بوست على السوشيال",cost:0,desc:"شهرة تزيد · ممكن أزمة",e:{fame:1.2,energy:-2,risky:"social"},log:"نزلت بوست."},
 {id:"charity",label:"تبرع لجمعية",cost:0.1,desc:"سمعة تزيد · سعادة تزيد",e:{rep:1,morale:2},log:"تبرعت لجمعية."},
 {id:"party",label:"حفلة كبيرة في بيتك",cost:0.3,desc:"شهرة وسعادة · انضباط ينقص",e:{fame:3,morale:5,prof:-3,energy:-6},log:"عملت حفلة في بيتك."}
];

/* ---------- السوشيال ميديا: أنواع البوستات ---------- */
const posts=[
 {id:"train",label:"كليب من التمرين",desc:"متابعين يزيدوا · انضباط يزيد",e:{followers:1200,fame:.4,prof:1},risk:.08,log:"نزلت كليب من التمرين — الناس قالت إنك شغال."},
 {id:"match",label:"صورة من الماتش",desc:"متابعين يزيدوا · شهرة تزيد",e:{followers:2500,fame:.9},risk:.08,log:"صورة من الماتش عملت شير كتير."},
 {id:"hot",label:"رأي جريء",desc:"متابعين كتير · ممكن أزمة",e:{followers:5000,fame:1.8},risk:.35,log:"رأيك الجريء عمل ترند."},
 {id:"reply",label:"رد على الانتقاد",desc:"متابعين · سمعة على المحك",e:{followers:3000,fame:1,rep:-.5},risk:.3,log:"رديت على اللي انتقدوك."},
 {id:"sponsor",label:"بوست مدفوع",desc:"فلوس · شهرة تزيد · الجمهور ممكن يزعل",e:{followers:800,fame:.3,money:0.05},risk:.2,log:"نزلت بوست مدفوع لبراند."},
 {id:"family",label:"صورة عائلية",desc:"متابعين · سعادة تزيد · مفيش مخاطرة",e:{followers:1500,morale:3,fame:.3},risk:.04,log:"صورة عائلية — الناس حبتها."}
];
const sponsorNames=["بيبسي مصر","اتصالات","فودافون","نايكي","أديداس","لوكس","جهينة","أوراسكوم","طيران الإمارات","بنك مصر"];

const leagueIn={
  alg_ligue1:"the Algerian Ligue Professionnelle 1",
  arg_primera:"the Liga Profesional de Fútbol",
  jpn_j1:"the J1 League",
  kor_kleague1:"the K League 1",
  aus_aleague:"the A-League Men",
  chn_super:"the Chinese Super League",
  aut_bundesliga:"the Austrian Bundesliga",
  bel_pro:"the Belgian Pro League",
  bhr_premier:"the Bahraini Premier League",
  bra_seriea:"the Campeonato Brasileiro Série A",
  col_primera:"the Categoría Primera A",
  cro_hnl:"the Croatian Football League",
  cze_first:"the Czech First League",
  den_superliga:"the Danish Superliga",
  egy_second_a:"the Egyptian Second Division A",
  egy_premier:"the Egyptian Premier League",
  eng_premier:"the Premier League",
  eng_championship:"the Championship",
  esp_laliga:"La Liga",
  esp_segunda:"the Segunda División",
  fra_ligue1:"Ligue 1",
  fra_ligue2:"Ligue 2",
  ger_bundesliga:"the Bundesliga",
  ger_2bundesliga:"the 2. Bundesliga",
  gre_superleague:"the Super League Greece",
  irq_stars:"the Iraq Stars League",
  ita_seriea:"Serie A",
  ita_serieb:"Serie B",
  jor_pro:"the Jordanian Pro League",
  ksa_pro:"the Saudi Pro League",
  kuw_premier:"the Kuwait Premier League",
  lby_premier:"the Libyan Premier League",
  lib_premier:"the Lebanese Premier League",
  mar_botola:"the Botola Pro",
  mex_ligamx:"Liga MX",
  ned_eredivisie:"the Eredivisie",
  ned_eerste:"the Eerste Divisie",
  nor_eliteserien:"the Eliteserien",
  oma_pro:"the Oman Professional League",
  pol_ekstraklasa:"the Ekstraklasa",
  por_primeira:"the Primeira Liga",
  por_liga2:"the Liga Portugal 2",
  qat_stars:"the Qatar Stars League",
  rou_liga1:"Liga I",
  rus_premier:"the Russian Premier League",
  sco_premiership:"the Scottish Premiership",
  sdn_premier:"the Sudan Premier League",
  srb_superliga:"the Serbian SuperLiga",
  sui_super:"the Swiss Super League",
  swe_allsvenskan:"the Allsvenskan",
  syr_premier:"the Syrian Premier League",
  tun_ligue1:"the Tunisian Ligue Professionnelle 1",
  tur_superlig:"the Süper Lig",
  tur_1lig:"the TFF 1. Lig",
  uae_pro:"the UAE Pro League",
  ukr_premier:"the Ukrainian Premier League",
  uru_primera:"the Liga AUF Uruguaya",
  usa_mls:"Major League Soccer"
};
root.CS_CONTENT={events:events,periods:periods,legends:legends,leagueIn:leagueIn,self:self,purchases:purchases,social:socialActions,posts:posts,sponsorNames:sponsorNames};
})(typeof window!=="undefined"?window:globalThis);
