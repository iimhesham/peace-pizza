/* =========================================================
   محاكي المسيرة — ملاعب وأندية الديربي
   كل ملعب هنا مصدره مكتوب في NOTES.md (ويكيبيديا: 2026–27 Egyptian Premier League،
   قسم Stadiums and locations، واللي بدوره بيستشهد بـ FilGoal).
   الاسم العربي للملعب هو الاسم المتعارف عليه للملعب المذكور بالإنجليزي في المصدر.
   مفيش ملعب مخترع هنا: النادي اللي مالهوش ملعب في الجدول بياخد سطر بديل
   مكتوب عليه إنه بديل («على ملعب النادي»)، مش اسم مخترع.
   ========================================================= */
(function(root){
const stadiums={
  "الأهلي":{ar:"استاد القاهرة الدولي",en:"Cairo International Stadium"},
  "الزمالك":{ar:"استاد القاهرة الدولي",en:"Cairo International Stadium"},
  "زد":{ar:"استاد القاهرة الدولي",en:"Cairo International Stadium"},
  "البنك الأهلي":{ar:"استاد القاهرة الدولي",en:"Cairo International Stadium"},
  "مودرن سبورت":{ar:"استاد القاهرة الدولي",en:"Cairo International Stadium"},
  "بيراميدز":{ar:"استاد 30 يونيو",en:"30 June Stadium"},
  "المصري":{ar:"استاد السويس",en:"Suez Stadium"},
  "الشرقية إنبي":{ar:"استاد بتروسبورت",en:"Petrosport Stadium"},
  "وادي دجلة":{ar:"استاد بتروسبورت",en:"Petrosport Stadium"},
  "سيراميكا كليوباترا":{ar:"استاد عثمان أحمد عثمان",en:"Osman Ahmed Osman Stadium"},
  "المقاولون العرب":{ar:"استاد عثمان أحمد عثمان",en:"Osman Ahmed Osman Stadium"},
  "سموحة":{ar:"استاد برج العرب",en:"Borg El Arab Stadium"},
  "الاتحاد السكندري":{ar:"استاد الإسكندرية",en:"Alexandria Stadium"},
  "أبو قير للأسمدة":{ar:"استاد الإسكندرية",en:"Alexandria Stadium"},
  "طلائع الجيش":{ar:"استاد جهاز الرياضة",en:"Gehaz El Reyada Stadium"},
  "الجونة":{ar:"استاد خالد بشارة",en:"Khaled Bichara Stadium"},
  "منتخب السويس بتروجت":{ar:"استاد الكلية الحربية",en:"Cairo Military Academy Stadium"},
  "غزل المحلة":{ar:"استاد غزل المحلة",en:"Ghazl El Mahalla Stadium"},
  "بترول أسيوط":{ar:"استاد أسيوط الجامعي",en:"Asiut University Stadium"},
  "القناة":{ar:"استاد قناة السويس",en:"Suez Canal Stadium"}
};
/* الديربيات: أندية موجودة في داتا الأندية، والمصدر مكتوب في NOTES */
const derbies=[
  {a:"الأهلي",b:"الزمالك",ar:"ديربي القاهرة",en:"the Cairo derby"},
  {a:"الاتحاد السكندري",b:"سموحة",ar:"ديربي الإسكندرية",en:"the Alexandria derby"}
];
root.CS_STADIUMS=stadiums;root.CS_DERBIES=derbies;
})(typeof window!=="undefined"?window:globalThis);
