/* ==========================================================================
   i18n.js — v8.2 English / Turkish switch for the whole site
   --------------------------------------------------------------------------
   The pages are written in English. When Turkish is chosen, this script
   translates every visible text node and the placeholder / aria-label /
   title attributes, using:
     1. an exact phrase table (TR),
     2. patterns for sentences with numbers ("1,258 kcal left" …),
     3. word swaps for food names, serving words and dates.
   A MutationObserver also translates whatever the app renders later
   (food log, toasts, dialogs), so the app code stays in English.
   The choice is saved in localStorage under "fitmacro-lang".
   Plain script on window.FitMacro, works from file://.
   ========================================================================== */
(function (FM) {
  "use strict";

  var KEY = "fitmacro-lang";
  var lang = "en";
  try { lang = localStorage.getItem(KEY) || ""; } catch (e) {}
  if (lang !== "tr" && lang !== "en") {
    lang = (navigator.language || "").toLowerCase().indexOf("tr") === 0 ? "tr" : "en";
  }
  document.documentElement.lang = lang;

  /* ---------- 1. Exact phrases ---------- */
  var TR = {
    // Navigation, account
    "Features": "Özellikler", "How it works": "Nasıl çalışır", "Results": "Sonuçlar", "FAQ": "SSS",
    "Log in": "Giriş yap", "Sign up": "Kaydol", "Get started": "Başla", "Open tracker": "Takibi aç",
    "Account": "Hesap", "Sign out": "Çıkış yap", "Main": "Ana menü", "FitMacro home": "FitMacro ana sayfa",
    "Switch to dark mode": "Karanlık moda geç", "Switch to light mode": "Aydınlık moda geç",
    "Language": "Dil", "Close": "Kapat", "Back to top": "Başa dön", "Sections": "Bölümler",
    "FitMacro — Daily Calorie & Macro Tracker": "FitMacro — Günlük Kalori ve Makro Takibi",

    // Landing hero
    "Personal calorie & macro tracker": "Kişisel kalori ve makro takibi",
    "Per-account local storage": "Hesaba özel yerel depolama",
    "Your daily": "Günlük", "calories": "kalorilerin", ", counted": ", kontrol altında",
    "Log meals, macros, workouts, water and weight in one calm dashboard. Create an account to save your own targets and daily history.":
      "Öğünleri, makroları, antrenmanları, suyu ve kilonu tek bir sakin panelde kaydet. Kendi hedeflerini ve günlük geçmişini saklamak için bir hesap oluştur.",
    "Get started free": "Ücretsiz başla", "Try demo account": "Demo hesabı dene",
    "Sample daily targets": "Örnek günlük hedefler",

    // Landing features
    "Everything in one calm view": "Her şey tek bir sakin ekranda",
    "Built around real nutrition math — Mifflin-St Jeor BMR, TDEE, ACSM workout estimates and clean daily progress.":
      "Gerçek beslenme hesaplarına dayanır: Mifflin-St Jeor BMR, TDEE, ACSM antrenman tahminleri ve net günlük ilerleme.",
    "Targets built from your profile": "Profiline göre hedefler",
    "Enter your age, height, weight, activity and goal once. FitMacro calculates your BMR, TDEE and macro split automatically.":
      "Yaşını, boyunu, kilonu, aktiviteni ve hedefini bir kez gir. FitMacro BMR, TDEE ve makro dağılımını otomatik hesaplar.",
    "Log meals in one tap": "Öğünleri tek dokunuşla kaydet",
    "Search your log, filter by meal, save your favorite foods with a star, and add presets in a single tap with instant Undo.":
      "Günlüğünde ara, öğüne göre filtrele, sevdiğin yiyecekleri yıldızla kaydet ve hazır öğeleri tek dokunuşla ekle; Geri al her zaman elinin altında.",
    "Workouts and hydration together": "Antrenman ve su bir arada",
    "Every workout earns calories back into your day using MET estimates. Track water in 250 ml and 500 ml steps.":
      "Her antrenman MET tahminleriyle gününe kalori geri kazandırır. Suyu 250 ml ve 500 ml adımlarla takip et.",
    "Your own account, your own history": "Kendi hesabın, kendi geçmişin",
    "day streak": "günlük seri",
    "Weight trend · 7-day chart · 9 badges": "Kilo trendi · 7 günlük grafik · 9 rozet",
    "Sign up to keep your meals, weigh-ins, streaks and badges separate from other users on this device.":
      "Öğünlerini, tartılarını, serilerini ve rozetlerini bu cihazdaki diğer kullanıcılardan ayrı tutmak için kaydol.",
    "Start in three simple steps": "Üç basit adımda başla",
    "No bloat, no paywalls. Create your profile and start logging right away.":
      "Gereksiz karmaşa yok, ücret duvarı yok. Profilini oluştur ve hemen kaydetmeye başla.",
    "Create an account": "Hesap oluştur",
    "Register with your name and email, or jump straight into the preloaded demo account to explore.":
      "Adın ve e-postanla kaydol ya da keşfetmek için doğrudan hazır demo hesaba geç.",
    "Set your targets": "Hedeflerini belirle",
    "Choose fat loss, maintenance or muscle gain. Switch to manual macro grams whenever you like.":
      "Yağ kaybı, koruma veya kas kazanımı seç. İstediğin zaman makroları gram olarak elle gir.",
    "Track every day": "Her gün takip et",
    "Log food, water, workouts and weigh-ins. Watch your 7-day trend, streaks and badges grow.":
      "Yemek, su, antrenman ve tartıları kaydet. 7 günlük trendinin, serilerinin ve rozetlerinin büyümesini izle.",
    "People who got results.": "Sonuç alan insanlar.",
    "Small habits, real results.": "Küçük alışkanlıklar, gerçek sonuçlar.",
    "Real people. Real data. Real progress. Simple, consistent tracking makes every goal measurable.":
      "Gerçek insanlar. Gerçek veriler. Gerçek ilerleme. Basit ve düzenli takip her hedefi ölçülebilir kılar.",
    "Start your log": "Günlüğüne başla", "See your progress": "İlerlemeni gör",
    "Questions about FitMacro": "FitMacro hakkında sorular",
    "How accounts work, how targets are calculated, and where your data lives.":
      "Hesapların nasıl çalıştığı, hedeflerin nasıl hesaplandığı ve verilerinin nerede durduğu.",
    "How do accounts and data storage work?": "Hesaplar ve veri depolama nasıl çalışır?",
    "Each account you create gets its own isolated storage space in this browser's localStorage. You can sign out and switch between different accounts without mixing meals, profiles or weight logs.":
      "Oluşturduğun her hesap, bu tarayıcının localStorage alanında kendine ait ayrı bir depolama alanı alır. Öğünleri, profilleri veya kilo kayıtlarını karıştırmadan çıkış yapıp hesaplar arasında geçiş yapabilirsin.",
    "How is my calorie target calculated?": "Kalori hedefim nasıl hesaplanıyor?",
    "Your BMR comes from the Mifflin-St Jeor equation, multiplied by your activity factor for TDEE, then adjusted for your goal (−20% cut, 0% maintain, +10% bulk).":
      "BMR değerin Mifflin-St Jeor denkleminden gelir, TDEE için aktivite katsayınla çarpılır ve hedefine göre ayarlanır (yağ kaybı −%20, koruma %0, kas kazanımı +%10).",
    "Can I try it without creating an account first?": "Önce hesap oluşturmadan deneyebilir miyim?",
    "Yes. Click \"Try demo account\" to sign in immediately with a sample 7-day log of meals, workouts, water and weigh-ins.":
      "Evet. Öğün, antrenman, su ve tartılardan oluşan örnek 7 günlük kayıtla hemen giriş yapmak için \"Demo hesabı dene\"ye tıkla.",
    "Calories and macros, one day at a time": "Kaloriler ve makrolar, gün gün",
    "Create account": "Hesap oluştur", "Eat with intent": "Bilinçli beslen",
    "© 2026 FitMacro · Web Technologies course project": "© 2026 FitMacro · Web Teknolojileri dersi projesi",

    // Contact (v8.5)
    "Contact": "İletişim", "Get in touch": "Bize ulaşın", "Follow us": "Bizi takip edin",
    "Questions, ideas or feedback about FitMacro? Send a message or follow along on social media.":
      "FitMacro hakkında soru, fikir veya geri bildirimin mi var? Mesaj gönder ya da sosyal medyada takip et.",
    "Send a message": "Mesaj gönder", "Message": "Mesaj", "How can we help?": "Nasıl yardımcı olabiliriz?",
    "Write at least 10 characters": "En az 10 karakter yaz", "Send message": "Mesajı gönder",
    "Your email app opens with the message ready to send. Nothing is stored on this site.":
      "E-posta uygulaman mesaj gönderilmeye hazır şekilde açılır. Bu sitede hiçbir şey saklanmaz.",
    "Find us": "Bizi bulun",
    "We usually reply within a day. Follow us for recipes, tips and updates.":
      "Genellikle bir gün içinde yanıt veririz. Tarifler, ipuçları ve haberler için bizi takip et.",
    "Phone": "Telefon",
    "message from": "mesaj:", "Your email app should open now.": "E-posta uygulaman şimdi açılmalı.",

    // Auth dialog
    "Welcome back": "Tekrar hoş geldin",
    "Sign in to open your personal FitMacro tracker.": "Kişisel FitMacro takibini açmak için giriş yap.",
    "Create your account": "Hesabını oluştur",
    "Email": "E-posta", "Enter a valid email address": "Geçerli bir e-posta adresi gir",
    "Password": "Şifre", "Enter your password": "Şifreni gir", "Your name": "Adın",
    "Enter your name (at least 2 characters)": "Adını gir (en az 2 karakter)",
    "Use at least 6 characters": "En az 6 karakter kullan", "At least 6 characters": "En az 6 karakter",
    "or": "veya", "Continue with Demo account": "Demo hesapla devam et", "Demo login:": "Demo girişi:",
    "Authentication mode": "Giriş türü", "Show password": "Şifreyi göster", "Hide password": "Şifreyi gizle",
    "e.g. Alex Kim": "ör. Ayşe Yılmaz",

    // App header and tabs
    "FitMacro overview": "FitMacro özeti", "Dashboard sections": "Panel bölümleri",
    "Today": "Bugün", "Yesterday": "Dün", "Meals": "Öğünler", "Move & Water": "Hareket ve Su",
    "Progress": "İlerleme", "History": "Geçmiş", "Profile & targets": "Profil ve hedefler",
    "Profile and targets": "Profil ve hedefler", "Account and actions": "Hesap ve işlemler",
    "Overview page": "Tanıtım sayfası", "Clear this day": "Bu günü temizle",
    "Load demo week": "Demo haftayı yükle", "Reset all data": "Tüm verileri sıfırla",
    "Log food": "Yemek ekle", "Hello,": "Merhaba,", "Today’s": "Bugünün", "Yesterday’s": "Dünün",
    "overview": "özeti",
    "Log meals, workouts and water, and see what is left for the day.":
      "Öğün, antrenman ve suyu kaydet, gün için ne kaldığını gör.",

    // Stat cards
    "Your stats": "İstatistiklerin", "Your stats for the day": "Günün istatistikleri",
    "Log a workout to earn calories back": "Kalori geri kazanmak için antrenman ekle",
    "Weight": "Kilo", "Streak": "Seri", "days": "gün", "day": "gün", "Water": "Su", "Exercise": "Egzersiz",
    "Mo": "Pt", "Tu": "Sa", "We": "Ça", "Th": "Pe", "Fr": "Cu", "Sa": "Ct", "Su": "Pa",

    // Today view
    "Track your day": "Gününü takip et", "Daily intake": "Günlük alım",
    "Pick a date": "Tarih seç", "Back to today": "Bugüne dön", "By meal": "Öğüne göre",
    "Calories by meal": "Öğüne göre kalori", "Choose day": "Gün seç",
    "Previous day": "Önceki gün", "Next day": "Sonraki gün",
    "Pick any day of the week to see what you ate and how it compares with your budget.":
      "Ne yediğini ve bütçenle nasıl karşılaştırıldığını görmek için haftanın herhangi bir gününü seç.",
    "Calorie budget": "Kalori bütçesi", "Goal": "Hedef", "Food": "Yemek", "Left": "Kalan",
    "Nothing logged": "Kayıt yok", "On track": "Yolunda", "Close to target": "Hedefe yakın",
    "Over target": "Hedefi aştın", "On target": "Hedefte",
    "Calories left equals goal minus food plus exercise": "Kalan kalori = hedef − yemek + egzersiz",
    "Calories eaten against today's budget": "Bugünkü bütçeye göre yenen kalori",
    "Protein eaten": "Yenen protein", "Carbs eaten": "Yenen karbonhidrat", "Fat eaten": "Yenen yağ",
    "Exercise adds calories back. Bars turn red when you go over your daily target.":
      "Egzersiz kalori geri ekler. Günlük hedefini aştığında çubuklar kırmızıya döner.",
    "Calorie split": "Kalori dağılımı", "kcal eaten": "kcal yenildi", "Plan": "Plan",
    "Share of calories from protein, carbs and fat": "Kalorinin protein, karbonhidrat ve yağdan gelen payı",
    "Protein and carbs give 4 kcal per gram, fat gives 9. Compare today's split with your plan.":
      "Protein ve karbonhidrat gram başına 4 kcal, yağ 9 kcal verir. Bugünkü dağılımı planınla karşılaştır.",
    "Last 7 days": "Son 7 gün", "no earlier days": "önceki gün yok",
    "Calories eaten on each of the last seven days compared with the target": "Son yedi günün her birinde yenen kalori ve hedef",
    "The last seven days against your target. Click a bar to open that day.":
      "Son yedi gün ve hedefin. O günü açmak için bir çubuğa tıkla.",
    "Protein": "Protein", "Carbs": "Karbonhidrat", "Fat": "Yağ", "Eaten": "Yenen",

    // Meals view
    "Log every bite": "Her lokmayı kaydet",
    "Search your log, filter by meal, and edit or delete any entry. Totals update as you go.":
      "Günlüğünde ara, öğüne göre filtrele, istediğin kaydı düzenle ya da sil. Toplamlar anında güncellenir.",
    "Food log": "Yemek günlüğü", "Search food items": "Yiyecek ara", "e.g. chicken": "ör. tavuk",
    "Filter by meal": "Öğüne göre filtrele", "All": "Tümü",
    "Breakfast": "Kahvaltı", "Lunch": "Öğle", "Dinner": "Akşam", "Snacks": "Ara öğün", "Snack": "Ara öğün",
    "1 item": "1 öğe", "1 entry": "1 kayıt", "Nothing logged yet": "Henüz kayıt yok", "Add food": "Yemek ekle",
    "Quick add": "Hızlı ekle", "one tap per serving": "porsiyon başına tek dokunuş",
    "Favorites": "Favoriler", "Add to meal": "Öğüne ekle",
    // v8.10: own Quick add options, meal suggestion, manual water
    "Add option": "Seçenek ekle", "Save your own food here": "Kendi yemeğini buraya kaydet",
    "New Quick add option": "Yeni hızlı ekle seçeneği", "Save option": "Seçeneği kaydet",
    "Water with this meal": "Bu öğünle içilen su", "optional": "isteğe bağlı",
    "Water amount in ml": "Su miktarı (ml)", "Add": "Ekle",
    "Finish your macros": "Kalan makrolar için öneri", "Add all": "Hepsini ekle",
    "Picked from the presets and your own Quick add options to fill the calories, protein, carbs and fat you still have today. Added to the meal chosen in Quick add.":
      "Bugün kalan kalori, protein, karbonhidrat ve yağı doldurmak için hazır yemeklerden ve kendi hızlı ekle seçeneklerinden seçildi. Hızlı ekle'de seçili öğüne eklenir.",
    "You are close to today’s calorie goal, so there is nothing to suggest.": "Bugünkü kalori hedefine çok yakınsın, önerilecek bir şey yok.",
    "No food fits what is left today. Try adding your own Quick add option.": "Bugün kalana uyan yemek yok. Kendi hızlı ekle seçeneğini eklemeyi dene.",

    // Move & Water
    "Move and hydrate": "Hareket et, su iç",
    "Workouts add calories back to your day. Water counts toward a target you set in your profile.":
      "Antrenmanlar gününe kalori geri ekler. Su, profilinde belirlediğin hedefe sayılır.",
    "Undo": "Geri al", "Reset": "Sıfırla", "Target reached": "Hedefe ulaşıldı", "Water drunk": "İçilen su",
    "Log workout": "Antrenman ekle", "kcal burned ·": "kcal yakıldı ·", "min": "dk",
    "No workouts on this day": "Bu gün antrenman yok",
    "Estimates use your weight and the activity's MET value. Type your watch's number if you have it.":
      "Tahminler kilonu ve aktivitenin MET değerini kullanır. Varsa saatindeki değeri yaz.",

    // Progress
    "Watch your progress": "İlerlemeni izle",
    "Log your weight, keep your streak going and collect badges as habits stick.":
      "Kilonu kaydet, serini sürdür ve alışkanlıklar yerleştikçe rozet topla.",
    "no weigh-ins yet": "henüz tartı yok",
    "Log two weigh-ins to see your trend line.": "Trend çizgini görmek için iki tartı kaydet.",
    "Weigh-in for today": "Bugünün tartısı", "Weight over your last weigh-ins": "Son tartılarındaki kilo",
    "Update": "Güncelle", "Remove": "Kaldır", "Save": "Kaydet",
    "Weigh in on the day shown above. Your newest weigh-in also updates your profile, so calorie targets follow along.":
      "Yukarıda gösterilen gün için tartıl. En yeni tartın profilini de günceller, böylece kalori hedeflerin de uyum sağlar.",
    "Streak & badges": "Seri ve rozetler", "Best": "En iyi", "· on target": "· hedefte",
    "Badges": "Rozetler", "Last seven days": "Son yedi gün",
    "First bite": "İlk lokma", "Log your first food": "İlk yemeğini kaydet", "earned": "kazanıldı",
    "On a roll": "Seri başladı", "3-day logging streak": "3 günlük kayıt serisi",
    "Full week": "Tam hafta", "7-day logging streak": "7 günlük kayıt serisi",
    "Habit made": "Alışkanlık oldu", "30-day logging streak": "30 günlük kayıt serisi",
    "not earned yet": "henüz kazanılmadı", "Bullseye": "Tam isabet",
    "5 days within 10% of budget": "Bütçenin %10'u içinde 5 gün",
    "Protein pro": "Protein ustası", "Hit protein on 3 days": "3 gün protein hedefini tuttur",
    "Hydrated": "Bol su", "Reach your water target": "Su hedefine ulaş",
    "Mover": "Hareketli", "Log 5 workouts": "5 antrenman kaydet",
    "Check-in": "Düzenli tartı", "Log 5 weigh-ins": "5 tartı kaydet",
    "Any day with food logged keeps your streak. Days within 10% of your budget count as on target.":
      "Yemek kaydedilen her gün serini korur. Bütçenin %10'u içindeki günler hedefte sayılır.",

    // App FAQ
    "Questions about the numbers": "Sayılar hakkında sorular",
    "How FitMacro works out your targets, and where your data lives.":
      "FitMacro hedeflerini nasıl hesaplar ve verilerin nerede durur.",
    "Your BMR comes from the Mifflin-St Jeor equation (10 × weight + 6.25 × height − 5 × age, then +5 for men or −161 for women). It is multiplied by your activity factor to get TDEE, then adjusted for your goal: −20% to lose fat, no change to maintain, +10% to gain muscle. Open Profile & targets to see the working with your numbers.":
      "BMR değerin Mifflin-St Jeor denkleminden gelir (10 × kilo + 6,25 × boy − 5 × yaş, ardından erkeklerde +5, kadınlarda −161). TDEE için aktivite katsayınla çarpılır, sonra hedefine göre ayarlanır: yağ kaybı için −%20, koruma için değişiklik yok, kas kazanımı için +%10. Kendi sayılarınla hesabı görmek için Profil ve hedefler'i aç.",
    "How are protein, carbs and fat split?": "Protein, karbonhidrat ve yağ nasıl dağıtılır?",
    "Protein is set per kilogram of body weight (2.2 g to lose fat, 1.8 g to maintain, 2.0 g to gain), fat is 25% of calories, and carbs fill the rest. You can switch to manual grams in your profile, and the calorie target then follows from 4 / 4 / 9 kcal per gram.":
      "Protein vücut ağırlığının kilogramı başına belirlenir (yağ kaybı için 2,2 g, koruma için 1,8 g, kas kazanımı için 2,0 g), yağ kalorinin %25'idir, karbonhidrat kalanı doldurur. Profilinde gramları elle girebilirsin; kalori hedefi gram başına 4 / 4 / 9 kcal üzerinden hesaplanır.",
    "What does a workout do to my budget?": "Antrenman bütçemi nasıl etkiler?",
    "Calories burned are added to the day's budget, so Left = Goal − Food + Exercise. The estimate is MET × 3.5 × weight ÷ 200 × minutes. Your macro targets stay the same.":
      "Yakılan kalori günün bütçesine eklenir, yani Kalan = Hedef − Yemek + Egzersiz. Tahmin: MET × 3,5 × kilo ÷ 200 × dakika. Makro hedeflerin değişmez.",
    "Where is my data saved?": "Verilerim nerede saklanıyor?",
    "Everything is saved in this browser's localStorage under your account key, one entry per date (YYYY-MM-DD). Nothing is sent to a server, so your log stays on this device and in this browser only.":
      "Her şey bu tarayıcının localStorage alanında, hesap anahtarının altında, her tarih için bir kayıt olarak (YYYY-AA-GG) saklanır. Hiçbir şey sunucuya gönderilmez; günlüğün yalnızca bu cihazda ve bu tarayıcıda kalır.",
    "How do I start over?": "Nasıl baştan başlarım?",
    "Use your account menu at the top right. Load demo week brings back the sample week. Reset all data deletes everything and starts you with an empty log. Both ask you to confirm first.":
      "Sağ üstteki hesap menünü kullan. Demo haftayı yükle örnek haftayı geri getirir. Tüm verileri sıfırla her şeyi siler ve boş bir günlükle başlatır. İkisi de önce onay ister.",

    // v8.12: bigger FAQ
    "How FitMacro works out your targets, how to use each part of the tracker, and where your data lives.":
      "FitMacro hedeflerini nasıl hesaplar, takibin her bölümü nasıl kullanılır ve verilerin nerede durur.",
    "Search questions": "Sorularda ara", "Question topics": "Soru konuları",
    "Targets": "Hedefler", "Logging": "Kayıt", "Move & progress": "Hareket ve ilerleme", "Data & settings": "Veri ve ayarlar",
    "No question matches your search.": "Aramana uyan soru yok.",
    "Still have a question?": "Başka sorun mu var?", "Write to us from the contact form on the home page.": "Ana sayfadaki iletişim formundan bize yaz.",
    "Contact us": "Bize ulaş", "Frequently asked questions": "Sık sorulan sorular",
    "How do I change my goal, weight or targets?": "Hedefimi, kilomu veya hedeflerimi nasıl değiştiririm?",
    "Open Profile & targets from the Today tab or your account menu. Change your age, height, weight, activity or goal and the targets update straight away. Your newest weigh-in on the Progress tab also updates your profile weight.":
      "Bugün sekmesinden ya da hesap menünden Profil ve hedefler'i aç. Yaşını, boyunu, kilonu, aktiviteni veya hedefini değiştirdiğinde hedeflerin hemen güncellenir. İlerleme sekmesindeki en yeni tartın da profil kilonu günceller.",
    "What is the fastest way to log food?": "Yemeği en hızlı nasıl kaydederim?",
    "Use Quick add on the Meals tab: pick the meal, then tap a food to log one serving. Star any food to keep it in Favorites, and use Add option to save your own foods there. For anything else, Log food opens a form where you can start from a preset or type it in.":
      "Öğünler sekmesindeki Hızlı ekle'yi kullan: öğünü seç, sonra bir porsiyon kaydetmek için yemeğe dokun. Bir yemeği Favoriler'de tutmak için yıldızla, kendi yemeklerini oraya kaydetmek için Seçenek ekle'yi kullan. Diğer her şey için Yemek ekle, hazır bir öğeden başlayabileceğin ya da elle yazabileceğin bir form açar.",
    "How does \"Finish your macros\" choose foods?": "\"Kalan makrolar için öneri\" yemekleri nasıl seçer?",
    "It looks at the calories, protein, carbs and fat you still have today and picks up to three foods, from the presets and your own Quick add options, that fill that gap best without going over the calories left. Add one with its plus button, or all of them with Add all.":
      "Bugün kalan kalori, protein, karbonhidrat ve yağa bakar ve hazır yemeklerden ve kendi hızlı ekle seçeneklerinden, kalan kaloriyi aşmadan bu açığı en iyi dolduran en fazla üç yemeği seçer. Birini artı düğmesiyle, hepsini Hepsini ekle ile ekleyebilirsin.",
    "Can I edit or delete something I logged?": "Kaydettiğim bir şeyi düzenleyebilir veya silebilir miyim?",
    "Yes. Each food has a pencil to edit and a bin to delete; workouts work the same way. After adding or deleting, the message at the bottom has an Undo button for a few seconds.":
      "Evet. Her yemeğin düzenlemek için bir kalemi, silmek için bir çöp kutusu vardır; antrenmanlar da aynı şekilde çalışır. Ekleme veya silmeden sonra alttaki mesajda birkaç saniye boyunca Geri al düğmesi olur.",
    "How do I look at an earlier day?": "Önceki bir güne nasıl bakarım?",
    "Use the week strip and arrows at the top of the Today tab, or the calendar button to pick any date. History lists every logged day with its totals; click a day to open it.":
      "Bugün sekmesinin üstündeki hafta şeridini ve okları ya da herhangi bir tarihi seçmek için takvim düğmesini kullan. Geçmiş, kaydedilen her günü toplamlarıyla listeler; açmak için bir güne tıkla.",
    "How do I log water?": "Suyu nasıl kaydederim?",
    "On the Move & Water tab, tap +250 ml or +500 ml, or type any amount and press Add. You can also enter water in the Log food form, and it is saved with that meal. Your daily target is set in Profile & targets.":
      "Hareket ve Su sekmesinde +250 ml veya +500 ml'ye dokun ya da istediğin miktarı yazıp Ekle'ye bas. Suyu Yemek ekle formuna da girebilirsin; o öğünle birlikte kaydedilir. Günlük hedefin Profil ve hedefler'de belirlenir.",
    "How do streaks and badges work?": "Seriler ve rozetler nasıl çalışır?",
    "A day counts toward your streak when at least one food is logged, and days within 10% of your budget count as on target. Nine badges unlock as you go, for streaks, hitting protein, reaching your water target, workouts and weigh-ins.":
      "En az bir yemek kaydedilen her gün serine sayılır; bütçenin %10'u içindeki günler hedefte sayılır. Seriler, protein hedefi, su hedefine ulaşma, antrenmanlar ve tartılar için ilerledikçe dokuz rozet açılır.",
    "Can I switch the language or use dark mode?": "Dili değiştirebilir veya karanlık modu kullanabilir miyim?",
    "Yes. Use EN / TR in the top bar to switch between English and Turkish, and the moon button for dark mode. Both choices are remembered in this browser.":
      "Evet. İngilizce ve Türkçe arasında geçmek için üst çubuktaki EN / TR'yi, karanlık mod için ay düğmesini kullan. İki seçim de bu tarayıcıda hatırlanır.",

    // v8.13: forgot password / recovery code
    "Forgot password?": "Şifreni mi unuttun?",
    "Recovery code": "Kurtarma kodu",
    "New password": "Yeni şifre",
    "Set new password": "Yeni şifreyi kaydet",
    "Back to log in": "Girişe dön",
    "Enter the 8-character code you saved": "Kaydettiğin 8 karakterli kodu gir",
    "FitMacro has no server, so it can't email you a link. Your data lives only in this browser.": "FitMacro'nun sunucusu yok, bu yüzden sana e-posta ile bağlantı gönderemez. Verilerin yalnızca bu tarayıcıda durur.",
    "Copy code": "Kodu kopyala",
    "Copied": "Kopyalandı",
    "Write it down or save it somewhere safe. It's the only way to reset your password if you forget it, and it won't be shown again.": "Bir yere yaz ya da güvenli bir yerde sakla. Şifreni unutursan sıfırlamanın tek yolu bu ve bir daha gösterilmeyecek.",
    "I saved it, open my tracker": "Kaydettim, takibimi aç",
    "Save your recovery code": "Kurtarma kodunu kaydet",
    "Reset your password": "Şifreni sıfırla",
    "Your account is ready. Keep this code to reset your password later.": "Hesabın hazır. Şifreni ileride sıfırlamak için bu kodu sakla.",
    "Enter your email, the recovery code you saved at sign-up, and a new password.": "E-postanı, kayıtta kaydettiğin kurtarma kodunu ve yeni bir şifre gir.",
    "No account with this email in this browser.": "Bu tarayıcıda bu e-postayla bir hesap yok.",
    "The demo account password is demo1234.": "Demo hesabının şifresi demo1234.",
    "This account has no recovery code. It was created before codes existed.": "Bu hesabın kurtarma kodu yok. Kodlar eklenmeden önce oluşturulmuş.",
    "That recovery code doesn't match this account.": "Bu kurtarma kodu bu hesapla eşleşmiyor.",
    "If you forget your password, this code lets you set a new one from the log-in window. Making a new code turns the old one off.": "Şifreni unutursan bu kodla giriş penceresinden yeni bir şifre belirleyebilirsin. Yeni kod oluşturmak eskisini geçersiz kılar.",
    "Save it somewhere safe. It won't be shown again.": "Güvenli bir yerde sakla. Bir daha gösterilmeyecek.",
    "Make new code": "Yeni kod oluştur",
    "Done": "Tamam",

    // Profile panel
    "About you": "Senin hakkında", "Age": "Yaş", "yrs": "yaş", "Gender": "Cinsiyet",
    "Male": "Erkek", "Female": "Kadın", "Height": "Boy", "Activity level": "Aktivite düzeyi",
    "Sedentary · desk job, little exercise": "Hareketsiz · masa başı iş, az egzersiz",
    "Light · exercise 1–3 days a week": "Hafif · haftada 1–3 gün egzersiz",
    "Moderate · exercise 3–5 days a week": "Orta · haftada 3–5 gün egzersiz",
    "Active · hard exercise 6–7 days a week": "Aktif · haftada 6–7 gün yoğun egzersiz",
    "Very active · physical job or 2× training": "Çok aktif · fiziksel iş veya günde 2 antrenman",
    "Fat loss (cut) · −20% calories": "Yağ kaybı · −%20 kalori",
    "Maintenance · same calories": "Koruma · aynı kalori",
    "Muscle gain (bulk) · +10% calories": "Kas kazanımı · +%10 kalori",
    "Daily energy": "Günlük enerji", "Target": "Hedef", "Macro targets": "Makro hedefleri",
    "Set grams manually": "Gramları elle ayarla", "Daily target": "Günlük hedef",
    "Save targets": "Hedefleri kaydet", "Cancel": "İptal", "Between 0.5 and 6 L": "0,5 ile 6 L arası",
    "Enter age 14–100, height 120–230 cm and weight 35–250 kg": "Yaş 14–100, boy 120–230 cm ve kilo 35–250 kg gir",

    // Entry and workout dialogs
    "Start from a preset": "Hazır bir öğeden başla", "Type it in yourself": "Kendin yaz",
    "Meal": "Öğün", "Name": "Ad", "Name the food so you can find it later": "Sonra bulabilmek için yemeğe bir ad ver",
    "Serving": "Porsiyon", "Between 1 and 3,000 g": "1 ile 3.000 g arası", "Calories": "Kalori",
    "Between 0 and 5,000 kcal": "0 ile 5.000 kcal arası", "Use this value": "Bu değeri kullan",
    "Add to log": "Günlüğe ekle", "Edit entry": "Kaydı düzenle", "Save changes": "Değişiklikleri kaydet",
    "Enter macros to check the calories": "Kaloriyi kontrol etmek için makroları gir",
    "e.g. Turkey sandwich": "ör. Hindi sandviç", "e.g. Leg day": "ör. Bacak günü",
    "Activity": "Aktivite", "Give the workout a name": "Antrenmana bir ad ver", "Duration": "Süre",
    "Between 1 and 600 minutes": "1 ile 600 dakika arası", "Calories burned": "Yakılan kalori",
    "Between 0 and 3,000 kcal": "0 ile 3.000 kcal arası",
    "Pick an activity and duration to get an estimate": "Tahmin için aktivite ve süre seç",
    "Enter a duration to get an estimate": "Tahmin için süre gir",
    "Enter calories from your watch or fitness app": "Saatindeki veya fitness uygulamandaki kaloriyi gir",
    "Use estimate": "Tahmini kullan", "Add workout": "Antrenman ekle", "Edit workout": "Antrenmanı düzenle",

    // History, confirm, toasts
    "Day": "Gün", "Net": "Net", "vs budget": "bütçeye göre",
    "Nothing logged yet. Days appear here once you log food, a workout or water.":
      "Henüz kayıt yok. Yemek, antrenman veya su kaydettiğinde günler burada görünür.",
    "Are you sure": "Emin misin", "Are you sure?": "Emin misin?", "Confirm": "Onayla",
    "Clear day": "Günü temizle", "Reset demo data": "Demo verilerini sıfırla",
    "Replaces your profile and everything you logged with the sample week of meals, workouts and water.":
      "Profilini ve kaydettiğin her şeyi öğün, antrenman ve sudan oluşan örnek haftayla değiştirir.",
    "Demo data restored": "Demo verileri geri yüklendi", "All data reset": "Tüm veriler sıfırlandı",
    "Water reset for this day": "Bu günün suyu sıfırlandı", "Removed weigh-in": "Tartı kaldırıldı",
    "Your saved log was moved to the new per-day format": "Kayıtlı günlüğün yeni günlük biçime taşındı"
  };

  /* ---------- 3. Word swaps (foods, servings, activities, dates) ---------- */
  var WORDS = [
    ["Chicken breast, grilled", "Izgara tavuk göğsü"], ["White rice, cooked", "Pişmiş beyaz pirinç"],
    ["Rolled oats", "Yulaf ezmesi"], ["Greek yogurt, 2%", "Süzme yoğurt, %2"], ["Banana", "Muz"],
    ["Almonds", "Badem"], ["Whey protein shake", "Whey protein shake"], ["Whole eggs", "Bütün yumurta"],
    ["Wholegrain toast", "Tam tahıllı tost"], ["Salmon fillet, baked", "Fırında somon fileto"],
    ["Sweet potato, baked", "Fırında tatlı patates"], ["Broccoli, steamed", "Buharda brokoli"],
    ["Strength training", "Kuvvet antrenmanı"], ["Running, 10 km/h", "Koşu, 10 km/sa"],
    ["Cycling, moderate", "Bisiklet, orta tempo"], ["Brisk walk", "Tempolu yürüyüş"],
    ["HIIT circuit", "HIIT devresi"], ["Swimming laps", "Yüzme"], ["Yoga", "Yoga"], ["Other", "Diğer"],
    ["1 scoop in water", "suda 1 ölçek"], ["small handful", "küçük avuç"], ["1 medium", "1 orta boy"],
    ["2 large", "2 büyük"], ["2 slices", "2 dilim"], [" g dry", " g kuru"], [" g tub", " g kase"],
    ["Breakfast", "Kahvaltı"], ["Lunch", "Öğle"], ["Dinner", "Akşam"], ["Snacks", "Ara öğün"], ["Snack", "Ara öğün"]
  ];
  var DAYS_LONG = { Monday: "Pazartesi", Tuesday: "Salı", Wednesday: "Çarşamba", Thursday: "Perşembe", Friday: "Cuma", Saturday: "Cumartesi", Sunday: "Pazar" };
  var DAYS_SHORT = { Mon: "Pzt", Tue: "Sal", Wed: "Çar", Thu: "Per", Fri: "Cum", Sat: "Cmt", Sun: "Paz" };
  var MONTHS_LONG = { January: "Ocak", February: "Şubat", March: "Mart", April: "Nisan", May: "Mayıs", June: "Haziran", July: "Temmuz", August: "Ağustos", September: "Eylül", October: "Ekim", November: "Kasım", December: "Aralık" };
  var MONTHS_SHORT = { Jan: "Oca", Feb: "Şub", Mar: "Mar", Apr: "Nis", Jun: "Haz", Jul: "Tem", Aug: "Ağu", Sep: "Eyl", Oct: "Eki", Nov: "Kas", Dec: "Ara" };
  var ALL_DATE = Object.assign({}, DAYS_LONG, DAYS_SHORT, MONTHS_LONG, MONTHS_SHORT);
  var DATE_RE = new RegExp("\\b(" + Object.keys(ALL_DATE).sort(function (a, b) { return b.length - a.length; }).join("|") + ")\\b", "g");
  var MONTH_DAY_RE = new RegExp("\\b(" + Object.keys(MONTHS_LONG).concat(Object.keys(MONTHS_SHORT)).join("|") + ") (\\d{1,2})\\b", "g");

  function swapWords(s) {
    var out = s;
    WORDS.forEach(function (w) { if (out.indexOf(w[0]) !== -1) out = out.split(w[0]).join(w[1]); });
    out = out.replace(/, then ([+−])(\d+)% for your goal/, ", ardından hedefin için $1%$2");
    out = out.replace(MONTH_DAY_RE, "$2 $1");          // "Dec 15" → "15 Dec"
    out = out.replace(DATE_RE, function (m) { return ALL_DATE[m]; });
    out = out.replace(/ · P (\d+) C (\d+) F (\d+)/, " · P $1 K $2 Y $3");
    return out;
  }

  /* ---------- 2. Sentences with numbers ---------- */
  var N = "([\\d.,]+)";
  function w(s) { return swapWords(s); }   // translate a captured piece
  var PATTERNS = [
    [new RegExp("^" + N + " kcal left of a " + N + " kcal budget, including " + N + " kcal earned back from exercise\\.$"),
      function (m) { return m[2] + " kcal bütçenden " + m[1] + " kcal kaldı; egzersizden geri kazanılan " + m[3] + " kcal dahil."; }],
    [new RegExp("^" + N + " kcal left of a " + N + " kcal budget\\.$"), function (m) { return m[2] + " kcal bütçenden " + m[1] + " kcal kaldı."; }],
    [new RegExp("^" + N + " kcal over a " + N + " kcal budget\\.$"), function (m) { return m[2] + " kcal bütçeyi " + m[1] + " kcal aştın."; }],
    [new RegExp("^" + N + " kcal left$"), "$1 kcal kaldı"], [new RegExp("^" + N + " kcal over$"), "$1 kcal fazla"],
    [new RegExp("^" + N + " under$"), "$1 eksik"],
    [new RegExp("^" + N + " left$"), "$1 kaldı"], [new RegExp("^" + N + " over$"), "$1 fazla"],
    [new RegExp("^" + N + " kcal eaten$"), "$1 kcal yenildi"],
    [new RegExp("^of " + N + " kcal$"), "/ $1 kcal"],
    [new RegExp("^" + N + " kcal earned back from exercise$"), "Egzersizden $1 kcal geri kazanıldı"],
    [new RegExp("^kcal · " + N + " min$"), "kcal · $1 dk"],
    [new RegExp("^Net intake " + N + " kcal after " + N + " kcal of exercise$"), "Net alım $1 kcal ($2 kcal egzersizden sonra)"],
    [new RegExp("^Net intake " + N + " kcal$"), "Net alım $1 kcal"],
    [new RegExp("^" + N + " budget$"), "$1 bütçe"], [new RegExp("^" + N + " target$"), "$1 hedef"],
    [new RegExp("^" + N + " g left$"), "$1 g kaldı"], [new RegExp("^" + N + " g over$"), "$1 g fazla"],
    [/^Protein · (\d+)%$/, "Protein · %$1"], [/^Carbs · (\d+)%$/, "Karbonhidrat · %$1"], [/^Fat · (\d+)%$/, "Yağ · %$1"],
    [/^Protein (\d+)%$/, "Protein %$1"], [/^Carbs (\d+)%$/, "Karbonhidrat %$1"], [/^Fat (\d+)%$/, "Yağ %$1"],
    [new RegExp("^avg " + N + " kcal before today$"), "bugünden önce ort. $1 kcal"],
    [/^· (.+)$/, function (m) { return "· " + translate(m[1]); }],
    [/^Protein ([\d.]+) g per kg, fat (\d+)% of calories, carbs fill the rest$/, "Protein kg başına $1 g, yağ kalorinin %$2'si, karbonhidrat kalanı doldurur"],
    [/^Your grams add up to ([\d,]+) kcal \(goal suggests ([\d,]+)\)$/, "Gramların toplam $1 kcal ediyor (hedefin önerisi: $2)"],
    [/^(\d+) entries$/, "$1 kayıt"], [/^(\d+) items$/, "$1 öğe"], [/^(\d+) saved$/, "$1 kayıtlı"],
    [new RegExp("^" + N + " g serving$"), "$1 g porsiyon"],
    [/^(\d+)g protein$/, "$1 g protein"], [/^(\d+)g carbs$/, "$1 g karbonhidrat"], [/^(\d+)g fat$/, "$1 g yağ"],
    [/^(\d+)% hydrated$/, "Su %$1"],
    [/^(\d+) of (\d+) glasses$/, "$2 bardaktan $1"], [/^(\d+) glasses of (\d+) ml$/, "$2 ml'lik $1 bardak"],
    [/^(\d+) min$/, "$1 dk"],
    [/^(\d+) of (\d+) badges$/, "$2 rozetten $1"],
    [/^([−+-]?[\d.,]+) kg in (\d+) days?$/, "$2 günde $1 kg"],
    [/^last weigh-in (.+)$/, function (m) { return "son tartı: " + w(m[1]); }],
    [/^Weigh-in for (.+)$/, function (m) { return w(m[1]) + " tartısı"; }],
    [/^(.+)’s$/, function (m) { return w(m[1]); }],
    [/^Today · (.+)$/, function (m) { return "Bugün · " + w(m[1]); }],
    [/^(.+): logged$/, function (m) { return w(m[1]) + ": kaydedildi"; }],
    [/^(.+): on target$/, function (m) { return w(m[1]) + ": hedefte"; }],
    [/^(.+): nothing logged$/, function (m) { return w(m[1]) + ": kayıt yok"; }],
    [new RegExp("^Macros add up to " + N + " kcal$"), "Makrolar toplam $1 kcal ediyor"],
    [new RegExp("^Protein, carbs and fat add up to " + N + " kcal$"), "Protein, karbonhidrat ve yağ toplam $1 kcal ediyor"],
    [new RegExp("^Estimate for " + N + " kg: " + N + " kcal \\(MET ([\\d.]+)\\)$"), "$1 kg için tahmin: $2 kcal (MET $3)"],
    [/^(\d+) days? logged · average net intake ([\d,]+) kcal against a ([\d,]+) kcal goal\. Pick a day to open it\.$/,
      "$1 gün kaydedildi · $3 kcal hedefe karşı ortalama net alım $2 kcal. Açmak için bir gün seç."],
    // aria-labels with names
    [/^Edit (.+)$/, function (m) { return w(m[1]) + " düzenle"; }],
    [/^Delete (.+)$/, function (m) { return w(m[1]) + " sil"; }],
    [/^Save (.+) as a favorite$/, function (m) { return w(m[1]) + " favorilere ekle"; }],
    [/^Remove (.+) from favorites$/, function (m) { return w(m[1]) + " favorilerden çıkar"; }],
    [/^Add food to (.+)$/, function (m) { return w(m[1]) + " için yemek ekle"; }],
    [new RegExp("^Add (.+), " + N + " kcal$"), function (m) { return w(m[1]) + " ekle, " + m[2] + " kcal"; }],
    [new RegExp("^" + N + " of " + N + " kcal eaten$"), "$2 kcal'nin $1 kcal'si yenildi"],
    [/^Water: ([\d,]+) of ([\d,]+) ml\. Open Move and Water$/, "Su: $2 ml'nin $1 ml'si. Hareket ve Su'yu aç"],
    [/^Exercise: ([\d,]+) kcal burned\. Open Move and Water$/, "Egzersiz: $1 kcal yakıldı. Hareket ve Su'yu aç"],
    [/^Weight: (.+)\. Open Progress$/, function (m) { return "Kilo: " + (TR[m[1]] || m[1]) + ". İlerleme'yi aç"; }],
    [/^Logging streak: (\d+) days\. Open Progress$/, "Kayıt serisi: $1 gün. İlerleme'yi aç"],
    // toasts and dialogs
    [new RegExp("^Added (.+) to (.+) with " + N + " ml of water$"), function (m) { return w(m[1]) + " → " + w(m[2]) + " eklendi, " + m[3] + " ml su"; }],
    [new RegExp("^Added " + N + " ml of water$"), "$1 ml su eklendi"],
    [new RegExp("^Added (\\d+) foods to (.+)$"), function (m) { return m[1] + " yemek → " + w(m[2]) + " eklendi"; }],
    [/^Saved (.+) to Quick add$/, function (m) { return w(m[1]) + " hızlı ekle'ye kaydedildi"; }],
    [/^Removed (.+) from Quick add$/, function (m) { return w(m[1]) + " hızlı ekle'den kaldırıldı"; }],
    [/^Remove (.+) from Quick add$/, function (m) { return w(m[1]) + " hızlı ekle'den kaldır"; }],
    [new RegExp("^" + N + " kcal · P " + N + " g · C " + N + " g · F " + N + " g left$"), "$1 kcal · P $2 g · K $3 g · Y $4 g kaldı"],
    [new RegExp("^Together: " + N + " kcal · P " + N + " g · C " + N + " g · F " + N + " g$"), "Toplam: $1 kcal · P $2 g · K $3 g · Y $4 g"],
    [/^Added (.+) to (.+)$/, function (m) { return w(m[1]) + " → " + w(m[2]) + " eklendi"; }],
    [new RegExp("^Added (.+), " + N + " kcal burned$"), function (m) { return w(m[1]) + " eklendi, " + m[2] + " kcal yakıldı"; }],
    [/^Saved changes to (.+)$/, function (m) { return w(m[1]) + " güncellendi"; }],
    [/^Saved (.+) to favorites$/, function (m) { return w(m[1]) + " favorilere eklendi"; }],
    [/^Removed (.+) from favorites$/, function (m) { return w(m[1]) + " favorilerden çıkarıldı"; }],
    [/^Opened (.+)$/, function (m) { return w(m[1]) + " açıldı"; }],
    [/^Removed (.+)$/, function (m) { return w(m[1]) + " kaldırıldı"; }],
    [/^Saved ([\d.,]+) kg$/, "$1 kg kaydedildi"],
    [/^Took back (\d+) ml of water$/, "$1 ml su geri alındı"],
    [/^Targets saved: ([\d,]+) kcal and ([\d.,]+) L water$/, "Hedefler kaydedildi: $1 kcal ve $2 L su"],
    [/^Cleared (.+)$/, function (m) { return w(m[1]) + " temizlendi"; }],
    [/^Removes (\d+) food (?:entry|entries), (\d+) workouts? and ([\d.,]+) L of water logged on (.+)\.$/,
      function (m) { return w(m[4]) + " günü kaydedilen " + m[1] + " yemek kaydını, " + m[2] + " antrenmanı ve " + m[3] + " L suyu siler."; }],
    [/^Deletes every meal, workout and water entry on all (\d+) logged days? and restores the default profile\. This can't be undone\.$/,
      "Kaydedilen " + "$1 gündeki tüm öğün, antrenman ve su kayıtlarını siler ve varsayılan profili geri yükler. Bu işlem geri alınamaz."]
  ];

  function translate(str) {
    if (lang !== "tr" || !str) return str;
    var m = str.match(/^(\s*)([\s\S]*?)(\s*)$/);
    var core = m[2];
    if (!core || !/[A-Za-z]/.test(core)) return str;
    var out = Object.prototype.hasOwnProperty.call(TR, core) ? TR[core] : null;
    if (out == null) {
      for (var i = 0; i < PATTERNS.length; i++) {
        var mm = core.match(PATTERNS[i][0]);
        if (mm) {
          var rep = PATTERNS[i][1];
          out = typeof rep === "function" ? rep(mm) : core.replace(PATTERNS[i][0], rep);
          break;
        }
      }
    }
    if (out == null) out = swapWords(core);
    return m[1] + out + m[3];
  }

  /* ---------- DOM walking ---------- */
  var ATTRS = ["placeholder", "aria-label", "title"];
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
  var textState = new WeakMap();   // text node → { orig, out }
  var attrState = new WeakMap();   // element → { attr: { orig, out } }

  function doText(node) {
    var p = node.parentElement;
    if (!p || SKIP[p.tagName] || p.closest("[data-no-i18n]")) return;
    var cur = node.nodeValue, st = textState.get(node);
    if (st && cur === st.out) return;
    var orig = cur, out = translate(orig), core = orig.trim();
    // single letters need context: macro initials in table heads, weekday initials Mon→Sun
    if (lang === "tr" && /^[A-Z]$/.test(core)) {
      if (p.closest("th")) out = orig.replace(core, { C: "K", F: "Y" }[core] || core);
      var day = p.closest(".streak-week[data-week='mon'] .streak-day");
      if (day) out = orig.replace(core, "PSÇPCCP".charAt([].indexOf.call(day.parentNode.children, day)) || core);
    }
    textState.set(node, { orig: orig, out: out });
    if (out !== cur) node.nodeValue = out;
  }
  function doAttrs(el) {
    if (el.closest && el.closest("[data-no-i18n]")) return;
    var st = attrState.get(el) || {};
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var cur = el.getAttribute(a), s = st[a];
      if (s && cur === s.out) return;
      var out = translate(cur);
      st[a] = { orig: cur, out: out };
      if (out !== cur) el.setAttribute(a, out);
    });
    attrState.set(el, st);
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 || SKIP[root.tagName]) return;
    doAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) doText(n);
      else doAttrs(n);
    }
  }

  function start() {
    if (lang !== "tr") return;
    document.title = translate(document.title);
    walk(document.body);
    var busy = false;
    new MutationObserver(function (list) {
      if (busy) return;
      busy = true;
      list.forEach(function (r) {
        if (r.type === "characterData") doText(r.target);
        else if (r.type === "attributes") doAttrs(r.target);
        else r.addedNodes.forEach(walk);
      });
      busy = false;
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  /* ---------- Language switch buttons ---------- */
  function setLang(next) {
    if (next === lang) return;
    try { localStorage.setItem(KEY, next); } catch (e) {}
    window.location.reload();   // charts and dates re-render in the new language
  }
  function bindSwitch() {
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
      b.addEventListener("click", function () { setLang(b.dataset.lang); });
    });
  }

  function ready() { bindSwitch(); start(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();

  FM.i18n = { lang: function () { return lang; }, t: translate, set: setLang };
})(window.FitMacro = window.FitMacro || {});
