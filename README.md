# ⚽ ساحة مزاد كرة القدم (Football Auction Arena) - دليل الإنتاج والنشر الشامل

منصة تفاعلية متكاملة للعبة مزاد كرة القدم، بناء التشكيلات، الخطط التكتيكية، ومحاكاة المباريات الحية أونلاين عبر الـ Real-time Multiplayer (Socket.IO).

---

## 🚀 دليل النشر خطوة بخطوة على Render (Production Deployment)

المشروع مصمم ومُهيأ بالكامل للعمل 24/7 على خوادم **Render** السحابية بشكل مستقل، مما يعني أن الموقع سيظل يعمل ويستقبل اللاعبين حتى لو قمت بإغلاق جهازك الشخصي تماماً.

### 1️⃣ الخطوة الأولى: رفع المشروع إلى GitHub
افتح مجلد المشروع في الـ Terminal ونفذ الأوامر التالية لرفع الكود إلى مستودع GitHub الخاص بك:
```bash
git init
git add .
git commit -m "feat: complete production ready football app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

### 2️⃣ الخطوة الثانية: إنشاء Web Service على Render
1. ادخل على حسابك في [Render.com](https://render.com).
2. اضغط على الزر الأزرق **New +** ثم اختر **Web Service**.
3. اختر خيار **Build and deploy from a Git repository** واربط مستودع الـ GitHub الذي رفعته للتو.
4. اضبط الإعدادات كالتالي:
   - **Name:** `football-auction-arena` (أو أي اسم تفضله)
   - **Region:** `Frankfurt (EU Central)` أو أي منطقة قريبة منك
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type / Plan:** `Free`

5. في قسم **Environment Variables** (المتغيرات البيئية)، أضف المتغيرات التالية:
   - `NODE_ENV` = `production`
   - `CORS_ORIGIN` = `*`
   - `GEMINI_API_KEY` = *(اختياري - مفتاح Google Gemini AI إذا رغبت بتفعيل ميزات الذكاء الاصطناعي)*

6. اضغط على **Create Web Service**.

### 3️⃣ الخطوة الثالثة: معرفة الرابط النهائي
- بعد انتهاء عملية الـ Build (تستغرق حوالي دقيقة إلى دقيقتين)، سيظهر لك أعلى لوحة التحكم في Render الرابط العام بصيغة:
  `https://football-auction-arena.onrender.com`
- هذا الرابط مزود بشهادة حماية **HTTPS/WSS** تلقائياً، ويعمل من أي هاتف، تابلت، أو كمبيوتر في العالم.

---

## 🎮 طريقة اختبار الـ Multiplayer بين جهازين مختلفين

1. **من الجهاز الأول (الكمبيوتر مثلاً):**
   - افتح الرابط العام `https://your-app.onrender.com`.
   - اضغط على **"إنشاء غرفة جديدة" (Create Room)**، وحدد نوع الغرفة (عامة أو خاصة) واختر الميزانية وعدد الجولات.
   - سيظهر لك كود الغرفة (مثال: `FTB-8924`).
2. **من الجهاز الثاني (الهاتف المحمول مثلاً أو متصفح مختلف):**
   - افتح نفس الرابط العام.
   - اضغط على **"الانضمام لغرفة" (Join Room)** واكتب كود الغرفة `FTB-8924` واسم فريقك.
3. **بدء المزاد:**
   - سيرى اللاعبان بعضهما فوراً في لوبي الغرفة مع مؤشرات الاستعداد والشات المباشر.
   - عند بدء المزاد، تظهر بطاقات اللاعبين والمزايدات في الوقت الفعلي المتزامن (Real-time).

---

## 🛠️ أوامر التشغيل والبناء (Commands)

| الأمر | الغرض |
| :--- | :--- |
| **`npm run dev`** | تشغيل خادم التطوير المحلي مع Vite Middleware |
| **`npm run build`** | بناء الفرونت إند في مجلد `dist/` وتجميع كود السيرفر في `dist/server.cjs` عبر `esbuild` |
| **`npm start`** | تشغيل السيرفر الإنتاجي الجاهز عبر `node dist/server.cjs` |
| **`npm run lint`** | التحقق من صحة كود الـ TypeScript |

---

## ⚙️ المتغيرات البيئية (Environment Variables)

| المتغير | الوصف | القيمة الافتراضية |
| :--- | :--- | :--- |
| `PORT` | منفذ السيرفر (يتم تزويده تلقائياً من خوادم Render/Railway) | `3000` |
| `NODE_ENV` | بيئة التشغيل (`production` أو `development`) | `production` |
| `CORS_ORIGIN` | النطاقات المسموح بها للاتصال | `*` |
| `GEMINI_API_KEY` | مفتاح Gemini API للميزات الذكية (اختياري) | فارغ |
| `VITE_BACKEND_URL` | رابط الباك إند إذا تم فصل الفرونت عن الباك (اختياري) | `window.location.origin` |

---

## 🌐 Socket.IO والـ Realtime Multiplayer

- **خادم موحد (Unified Server):** يعمل كل من Express HTTP Server و Socket.IO على نفس المنفذ المخصص `PORT` ونفس الخادم.
- **تلقائية الاتصال عبر HTTPS/WSS:** يتصل العميل تلقائياً بنطاق الموقع الحالي (`window.location.origin`) مع الترقية التلقائية من HTTP Polling إلى WebSocket الآمن (WSS).
- **غرف اللعب في الذاكرة (RAM Rooms):** تُدار الغرف النشطة في ذاكرة السيرفر السريعة لتحقيق استجابة فورية بدون أي تأخير زمني أثناء المزايدات اللحظية.

---

## 💾 بنية البيانات والحسابات (Storage & Database)

1. **الوضع الحالي (Client Storage & Local Cache):**
   - بيانات الحساب والكوينز والتشكيلات مسجلة في `localStorage` داخل متصفح كل لاعب لضمان استجابة فورية ومجانية تماماً.
   - يدعم التطبيق المزامنة السحابية المجانية مع **Google Sheets** عبر شاشة الإعدادات.
2. **الترقية إلى قاعدة بيانات مركزية (إذا أردت مستقبلاً):**
   - إذا رغبت بأن تكون الحسابات موحدة سحابياً بين جميع أجهزة المستخدم نفسه، يمكن ربط قاعدة بيانات سحابية كـ **Firebase Firestore** أو **PostgreSQL** في السيرفر بسهولة تامة.

