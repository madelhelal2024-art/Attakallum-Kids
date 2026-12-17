# أكاديمية نور العربية — الإصدار v1.0 (الموقع)

نطاق هذا الإصدار وفق الـ PRD: **W1–W4** والأدوار الأساسية.

| البند | الحالة |
|---|---|
| W1 موقع ثنائي اللغة (عربي RTL / إنجليزي) والتبديل يحافظ على الصفحة | ✅ |
| W2 صفحات الكورسات (قائمة + صفحة لكل كورس + JSON-LD) | ✅ |
| W3 حجز حصة تجريبية → سجل في قاعدة البيانات + بريد تأكيد (عبر `after()` فور الحجز) | ✅ |
| W4 حساب موحّد (تسجيل، دخول، تأكيد بريد، استعادة كلمة المرور، الأبناء، الحجوزات) | ✅ |
| W7 زر واتساب (يظهر فقط عند ضبط المتغير) | ✅ |
| لوحة إدارة للحجوزات وتغيير الأدوار (staff / system_admin) | ✅ |
| LMS، المتجر، XPay، الاشتراكات | ❌ خارج نطاق v1.0 |

## التقنيات

Next.js 16 (App Router, Cache Components, `proxy.ts`) · React 19 · Tailwind v4 · Supabase (Postgres + Auth + RLS) · zod · Resend (REST) للبريد.

## التشغيل محليًا

```bash
npm install
npx supabase start          # يحتاج Docker
npx supabase db reset       # يطبّق migrations + seed
cp .env.example .env.local  # ثم ضع القيم من مخرجات `supabase status`
npm run dev
```

- رسائل البريد المحلية تظهر في Mailpit: http://127.0.0.1:54324
- بدون `RESEND_API_KEY` و`EMAIL_FROM` لا يُرسل بريد المعاملات فعليًا، بل يُطبع في سجل الخادم بالبادئة `[email:log]`.

### اختبار سياسات RLS

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/tests/rls_test.sql
```

يعمل داخل transaction تُلغى في النهاية (42 تحققًا).

## متغيرات البيئة

| المتغير | الاستخدام |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | المفتاح العام |
| `SUPABASE_SECRET_KEY` | مفتاح الخادم (سري — لا يُكشف للمتصفح) |
| `NEXT_PUBLIC_SITE_URL` | الرابط النهائي للموقع (canonical / sitemap / روابط البريد) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | رقم واتساب دولي بدون + (اختياري) |
| `RESEND_API_KEY`, `EMAIL_FROM` | إرسال البريد عبر Resend |
| `ACADEMY_NOTIFY_EMAIL` | بريد الأكاديمية لاستقبال تنبيه كل حجز جديد |

## الأدوار والصلاحيات

`student` · `parent` · `teacher` · `academic_admin` · `system_admin`

- التسجيل الذاتي ينتج `parent` أو `student` فقط (مفروض داخل قاعدة البيانات).
- **أول system_admin** يُعيَّن يدويًا من SQL Editor:
  ```sql
  update public.profiles set role = 'system_admin' where email = 'admin@example.com';
  ```
  بعدها يمكن تغيير أدوار الآخرين من `/ar/admin`.
- كل الصلاحيات مفروضة بـ RLS وصلاحيات الأعمدة، وليس في الواجهة فقط.

## النشر (Vercel + Supabase)

1. أنشئ مشروع Supabase، ثم: `npx supabase link --project-ref <ref>` و`npx supabase db push`، وشغّل `supabase/seed.sql` مرة واحدة.
2. في Supabase → Authentication:
   - Site URL = رابط الموقع، وأضف `https://<domain>/**` إلى Redirect URLs.
   - انسخ قالبي البريد من `supabase/templates/` (confirmation و recovery) — يعتمدان على `{{ .Data.locale }}` و`token_hash`.
   - اضبط SMTP مخصص (Resend مثلًا)؛ SMTP الافتراضي محدود جدًا.
3. على Vercel: Root Directory = `noor-academy`، وأضف متغيرات البيئة أعلاه.

## ملاحظات يجب مراجعتها قبل الإطلاق

- **الكورسات في seed عيّنات** (أسماء ووصف وأسعار "يبدأ من $60") وتحتاج مراجعة أكاديمية وتجارية.
- **الباقات مطابقة للـ PRD** بما فيها التعارض: Standard بـ 13 ساعة = $143 بينما Premium بـ 14 ساعة = $140.
- **الخطوط:** Bahij TheSansArabic وCentury Gothic تجاريتان؛ الموقع حاليًا يستخدم بدائل النظام إلى أن تُرفع ملفات مرخّصة (`@font-face` في `globals.css`).
- المنطقة الزمنية الافتراضية `Africa/Cairo`، وتُعرض المواعيد بتوقيت الطالب وتوقيت القاهرة معًا.
