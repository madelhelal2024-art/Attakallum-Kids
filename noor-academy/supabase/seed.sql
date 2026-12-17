-- =====================================================================
-- Seed data for local development and staging.
-- Plans follow the approved PRD pricing table.
-- Courses are SAMPLE catalogue entries: the academic team must review
-- and replace titles, descriptions, durations and prices before launch.
-- =====================================================================

insert into public.plans (code, name_ar, name_en, hours_min, hours_max, hourly_rate_usd, is_featured, sort_order)
values
  ('starter',  'الباقة الأساسية', 'Starter',  5,  8,  12, false, 1),
  ('standard', 'الباقة المميّزة', 'Standard', 9,  13, 11, true,  2),
  ('premium',  'الباقة المتقدمة', 'Premium',  14, 40, 10, false, 3)
on conflict (code) do nothing;

insert into public.courses (
  slug, audience, title_ar, title_en, summary_ar, summary_en,
  description_ar, description_en, level_ar, level_en,
  age_min, age_max, duration_weeks, sessions_per_week, session_minutes,
  price_from_usd, is_published, sort_order
) values
(
  'kids-letters-and-sounds', 'kids',
  'الحروف والأصوات للأطفال', 'Letters & Sounds for Kids',
  'رحلة ممتعة يتعرّف فيها الطفل على الحروف العربية وأصواتها بالاستماع والترديد واللعب.',
  'A playful journey where children meet the Arabic letters and their sounds through listening, repetition and games.',
  'يبدأ الطفل بالاستماع إلى صوت الحرف وتمييزه، ثم ينطق ويقرأ المقاطع الأولى، مع أنشطة تفاعلية قصيرة تناسب مدة انتباهه. يتابع المعلم تقدّم الطفل في كل حصة، ويرى ولي الأمر ملخصًا واضحًا لما تعلّمه.',
  'Your child starts by listening to and recognising each letter sound, then says and reads first syllables, with short interactive activities that fit a young attention span. The teacher tracks progress every session and parents get a clear summary of what was learned.',
  'مبتدئ', 'Beginner', 5, 7, 16, 2, 30, 60, true, 1
),
(
  'kids-first-reading', 'kids',
  'القراءة الأولى للأطفال', 'First Reading for Kids',
  'ينتقل الطفل من الحروف إلى قراءة الكلمات والجمل القصيرة بثقة.',
  'Children move from letters to reading words and short sentences with confidence.',
  'برنامج متدرج يعتمد على الحركات والمدود والقصص القصيرة، ليصل الطفل إلى قراءة جمل بسيطة وفهمها، مع تدريب على الكتابة.',
  'A step-by-step programme built on short vowels, long vowels and short stories, so the child can read and understand simple sentences, with writing practice along the way.',
  'مبتدئ إلى أساسي', 'Beginner to Elementary', 6, 10, 24, 2, 45, 60, true, 2
),
(
  'kids-conversation', 'kids',
  'المحادثة العربية للأطفال', 'Arabic Conversation for Kids',
  'مواقف يومية وأنشطة حوارية تجعل الطفل يتحدّث العربية بطلاقة أكبر.',
  'Everyday situations and speaking activities that help children speak Arabic more fluently.',
  'يتعلم الطفل مفردات وتراكيب للمواقف اليومية (التعريف بالنفس، الأسرة، المدرسة، الطعام) ويستخدمها في حوارات قصيرة مع المعلم.',
  'Children learn words and phrases for daily situations (introducing themselves, family, school, food) and use them in short conversations with the teacher.',
  'أساسي', 'Elementary', 7, 12, 20, 2, 45, 60, true, 3
),
(
  'adults-arabic-foundations', 'adults',
  'أساسيات العربية للكبار', 'Arabic Foundations for Adults',
  'من الحروف إلى أول محادثة: أساس متين للمتعلمين الجدد.',
  'From the alphabet to your first conversation: a solid foundation for new learners.',
  'مسار منظم للمتعلمين البالغين يغطي القراءة والكتابة والنطق الصحيح ومفردات الحياة اليومية، بجدول مرن يناسب العمل والدراسة.',
  'A structured path for adult learners covering reading, writing, correct pronunciation and everyday vocabulary, on a flexible schedule that fits work and study.',
  'مبتدئ', 'Beginner', null, null, 20, 2, 60, 60, true, 4
),
(
  'adults-quranic-arabic', 'adults',
  'عربية القرآن للكبار', 'Quranic Arabic for Adults',
  'فهم مفردات القرآن وتراكيبه الأساسية خطوة بخطوة.',
  'Understand core Quranic vocabulary and structures, step by step.',
  'يركز المسار على المفردات الأكثر تكرارًا في القرآن الكريم وأساسيات النحو والصرف اللازمة لفهم المعنى، مع تدريبات تطبيقية على آيات مختارة.',
  'The course focuses on the most frequent Quranic vocabulary and the grammar and morphology needed to understand meaning, with practice on selected verses.',
  'مبتدئ إلى متوسط', 'Beginner to Intermediate', null, null, 24, 2, 60, 60, true, 5
),
(
  'adults-conversation', 'adults',
  'المحادثة العربية للكبار', 'Arabic Conversation for Adults',
  'تحدّث العربية بثقة في السفر والعمل والحياة اليومية.',
  'Speak Arabic confidently for travel, work and daily life.',
  'حصص تفاعلية تركّز على الاستماع والتحدث في مواقف واقعية، مع تصحيح فوري للنطق والتراكيب.',
  'Interactive sessions focused on listening and speaking in real situations, with immediate feedback on pronunciation and structure.',
  'متوسط', 'Intermediate', null, null, 16, 2, 60, 60, true, 6
)
on conflict (slug) do nothing;
