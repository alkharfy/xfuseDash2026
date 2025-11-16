-- ============================================================
-- 🔧 الحل النهائي الكامل - نسخ والصق في Supabase SQL Editor
-- ============================================================
-- كيفية التطبيق:
-- 1. افتح Supabase Dashboard
-- 2. اذهب إلى SQL Editor
-- 3. انسخ هذا الملف بالكامل
-- 4. الصق في SQL Editor
-- 5. اضغط Run
-- ============================================================

-- الخطوة 1: حذف جميع Policies القديمة
-- ============================================================
DROP POLICY IF EXISTS "conversations_insert" ON conversations;
DROP POLICY IF EXISTS "conversations_select" ON conversations;
DROP POLICY IF EXISTS "conversations_update" ON conversations;
DROP POLICY IF EXISTS "conversations_delete" ON conversations;

DROP POLICY IF EXISTS "participants_all" ON conversation_participants;
DROP POLICY IF EXISTS "participants_select" ON conversation_participants;
DROP POLICY IF EXISTS "participants_insert" ON conversation_participants;
DROP POLICY IF EXISTS "participants_delete" ON conversation_participants;

DROP POLICY IF EXISTS "messages_select" ON messages;
DROP POLICY IF EXISTS "messages_insert" ON messages;
DROP POLICY IF EXISTS "messages_update" ON messages;
DROP POLICY IF EXISTS "messages_delete" ON messages;

DROP POLICY IF EXISTS "authenticated_all_conversations" ON conversations;
DROP POLICY IF EXISTS "authenticated_all_participants" ON conversation_participants;
DROP POLICY IF EXISTS "authenticated_all_messages" ON messages;

DROP POLICY IF EXISTS "conv_select" ON conversations;
DROP POLICY IF EXISTS "conv_insert" ON conversations;
DROP POLICY IF EXISTS "conv_update" ON conversations;
DROP POLICY IF EXISTS "part_select" ON conversation_participants;
DROP POLICY IF EXISTS "part_insert" ON conversation_participants;
DROP POLICY IF EXISTS "part_delete" ON conversation_participants;
DROP POLICY IF EXISTS "msg_select" ON messages;
DROP POLICY IF EXISTS "msg_insert" ON messages;
DROP POLICY IF EXISTS "msg_update" ON messages;

-- الخطوة 2: حذف Functions القديمة (إن وجدت)
-- ============================================================
DROP FUNCTION IF EXISTS user_has_conversation_access(uuid);
DROP FUNCTION IF EXISTS get_current_user_id();
DROP FUNCTION IF EXISTS get_user_db_id();

-- الخطوة 3: إنشاء الدالة المساعدة
-- ============================================================
-- هذه الدالة تحول auth.uid() إلى users.id
-- المشكلة: created_by في الكود يستخدم users.id
-- لكن auth.uid() يرجع قيمة مختلفة!
-- الحل: هذه الدالة تربط بينهما
CREATE OR REPLACE FUNCTION get_user_db_id()
RETURNS uuid AS $$
  SELECT id FROM users WHERE uid = (auth.uid())::text LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

GRANT EXECUTE ON FUNCTION get_user_db_id() TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_db_id() TO anon;

-- الخطوة 4: تأكد من تفعيل RLS
-- ============================================================
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- الخطوة 5: Conversations Policies
-- ============================================================

-- السماح بإنشاء محادثات جديدة
CREATE POLICY "conversations_insert"
ON conversations FOR INSERT
TO authenticated
WITH CHECK (true);

-- السماح برؤية المحادثات التي أنشأها المستخدم أو مشارك فيها
CREATE POLICY "conversations_select"
ON conversations FOR SELECT
TO authenticated
USING (
  created_by = get_user_db_id()  -- يمكنه رؤية ما أنشأه
  OR
  EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = conversations.id
    AND conversation_participants.user_id = get_user_db_id()
  )
);

-- السماح بتحديث المحادثات للمشاركين فقط
CREATE POLICY "conversations_update"
ON conversations FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = conversations.id
    AND conversation_participants.user_id = get_user_db_id()
  )
);

-- ============================================================
-- الخطوة 6: Participants Policies
-- ============================================================

-- السماح برؤية جميع المشاركين
CREATE POLICY "participants_select"
ON conversation_participants FOR SELECT
TO authenticated
USING (true);

-- السماح بإضافة مشاركين
CREATE POLICY "participants_insert"
ON conversation_participants FOR INSERT
TO authenticated
WITH CHECK (true);

-- السماح بحذف نفسك فقط من المحادثة
CREATE POLICY "participants_delete"
ON conversation_participants FOR DELETE
TO authenticated
USING (user_id = get_user_db_id());

-- ============================================================
-- الخطوة 7: Messages Policies
-- ============================================================

-- السماح برؤية الرسائل للمشاركين فقط
CREATE POLICY "messages_select"
ON messages FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = messages.conversation_id
    AND conversation_participants.user_id = get_user_db_id()
  )
  AND deleted_at IS NULL
);

-- السماح بإرسال رسائل للمشاركين فقط
CREATE POLICY "messages_insert"
ON messages FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = get_user_db_id()
  AND EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = messages.conversation_id
    AND conversation_participants.user_id = get_user_db_id()
  )
);

-- السماح بتحديث رسائلك فقط
CREATE POLICY "messages_update"
ON messages FOR UPDATE
TO authenticated
USING (sender_id = get_user_db_id());

-- ============================================================
-- الخطوة 8: التحقق من النتيجة
-- ============================================================

-- عرض جميع Policies الحالية
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('conversations', 'conversation_participants', 'messages')
ORDER BY tablename, policyname;

-- ============================================================
-- ✅ تم! الآن جرب إنشاء محادثة جديدة
-- ============================================================
-- ما يحدث:
-- 1. get_user_db_id() تحول auth.uid() → users.id
-- 2. created_by = get_user_db_id() ✅ يطابق القيمة من الكود
-- 3. SECURITY DEFINER يمنع infinite recursion
-- 4. المستخدم يمكنه رؤية محادثاته فوراً بعد الإنشاء
-- ============================================================
