# إرشادات تطبيق migration نظام المحادثات

## المشكلة
جداول نظام المحادثات (`conversations`, `conversation_participants`, `messages`) غير موجودة في قاعدة البيانات.

## الحل

### الطريقة 1: استخدام Supabase Dashboard (الأسهل)

1. افتح Supabase Dashboard: https://supabase.com/dashboard/project/jpnilzwszqiubxhvqtjt
2. اذهب إلى **SQL Editor** من القائمة الجانبية
3. افتح ملف Migration: `supabase/migrations/007_chat_system.sql`
4. انسخ كل محتوى الملف
5. الصقه في SQL Editor
6. اضغط **Run** لتنفيذ الـ SQL

### الطريقة 2: استخدام Supabase CLI

```bash
# تثبيت Supabase CLI (إذا لم يكن مثبتاً)
npm install -g supabase

# ربط المشروع
supabase link --project-ref jpnilzwszqiubxhvqtjt

# تطبيق Migration
supabase db push
```

## التحقق من نجاح العملية

بعد تطبيق Migration، يمكنك التحقق بتنفيذ هذا SQL في SQL Editor:

```sql
-- التحقق من وجود الجداول
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('conversations', 'conversation_participants', 'messages');
```

يجب أن ترى 3 جداول في النتيجة.

## ما سيتم إنشاؤه

- ✅ جدول `conversations`: لتخزين المحادثات
- ✅ جدول `conversation_participants`: لتخزين المشاركين في المحادثات
- ✅ جدول `messages`: لتخزين الرسائل
- ✅ Indexes للأداء الأفضل
- ✅ RLS Policies للأمان
- ✅ Triggers للإشعارات وتحديث timestamps

## بعد التطبيق

بعد تطبيق Migration بنجاح، قم بإعادة تشغيل التطبيق:

```bash
npm run dev
```

وجرّب صفحة المحادثات - يجب أن تعمل بشكل صحيح الآن!
