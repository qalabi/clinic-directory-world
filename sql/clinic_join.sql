-- فورم «سجّل عيادتك» في دليل العيادات — جدول Supabase.
-- الفكرة: الفورم كان بيبعت على Apps Script، والرابط بيرجّع صفحة تسجيل دخول جوجل،
-- يعني أي زائر عادي مش هيعرف يبعت. ده بديل: جدول واحد + سياسة إدخال بس.
--
-- تنفيذ الملف مرة واحدة من Supabase (SQL editor أو psql). بعد التنفيذ:
--   1. الفورم بيشتغل فورًا من غير أي تغيير في الكود.
--   2. الزائر يقدر يبعت (insert) بس — مفيش قراءة ولا تعديل ولا حذف بالمفتاح العام.
--   3. قراءة الطلبات بتبقى من لوحة Supabase أو بمفتاح خدمة، مش من المتصفح.
--
-- ملاحظة: الجدول اسمه clinic_join. لو غيّرت الاسم، غيّره كمان في app.js
-- (ابحث عن SB_TABLE).

create table if not exists public.clinic_join (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  ref           text,
  name          text not null check (char_length(name) between 1 and 160),
  type          text check (char_length(type) <= 60),
  country       text check (char_length(country) <= 80),
  city          text check (char_length(city) <= 120),
  address       text check (char_length(address) <= 300),
  neighborhood  text check (char_length(neighborhood) <= 120),
  services      text check (char_length(services) <= 600),
  phone         text check (char_length(phone) <= 60),
  email         text check (char_length(email) <= 160),
  website       text check (char_length(website) <= 200),
  specialty     text check (char_length(specialty) <= 120),
  hours         text check (char_length(hours) <= 200),
  prices        text check (char_length(prices) <= 200),
  consent       boolean not null default false,
  page_language text check (page_language in ('ar', 'en')),
  -- لازم يكون فيه وسيلة تواصل واحدة على الأقل
  constraint clinic_join_contact check (coalesce(phone, '') <> '' or coalesce(email, '') <> '')
);

create index if not exists clinic_join_created_at_idx on public.clinic_join (created_at desc);

alter table public.clinic_join enable row level security;

-- إدخال بس للمفتاح العام. مفيش select/update/delete.
drop policy if exists clinic_join_insert_anon on public.clinic_join;
create policy clinic_join_insert_anon
  on public.clinic_join
  for insert
  to anon
  with check (
    char_length(name) between 1 and 160
    and coalesce(char_length(services), 0) <= 600
    and coalesce(char_length(phone), 0) <= 60
    and coalesce(char_length(email), 0) <= 160
    and consent = true
  );

-- اقفل كل الصلاحيات العامة، وبعدين افتح الإدخال بس
revoke all on public.clinic_join from anon, authenticated;
grant insert on public.clinic_join to anon;
grant usage, select on sequence public.clinic_join_id_seq to anon;

-- تأكيد سريع بعد التنفيذ (اختياري):
-- select count(*) from public.clinic_join;
