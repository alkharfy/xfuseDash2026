-- ============================================================
-- COMPLETE CHAT SYSTEM FIX - تطبيق واحد يحل جميع المشاكل
-- ============================================================
-- نفذ هذا الملف كاملاً في Supabase SQL Editor
-- https://supabase.com/dashboard/project/jpnilzwszqiubxhvqtjt/sql/new
-- ============================================================

-- الجزء 1: Security Definer Functions (يحل مشكلة infinite recursion)
-- ============================================================

-- Function to check if a user is a participant in a conversation
CREATE OR REPLACE FUNCTION is_conversation_participant(_user_id uuid, _conversation_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_id = _conversation_id
    AND user_id = _user_id
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION is_conversation_participant(uuid, uuid) TO authenticated;

-- Function to check if user can create conversation
CREATE OR REPLACE FUNCTION can_create_conversation(_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = _user_id
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

GRANT EXECUTE ON FUNCTION can_create_conversation(uuid) TO authenticated;

-- Function to get user's conversation IDs
CREATE OR REPLACE FUNCTION get_user_conversation_ids(_user_id uuid)
RETURNS TABLE(conversation_id uuid) AS $$
  SELECT DISTINCT conversation_id
  FROM conversation_participants
  WHERE user_id = _user_id;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

GRANT EXECUTE ON FUNCTION get_user_conversation_ids(uuid) TO authenticated;

-- ============================================================
-- الجزء 2: حذف Policies القديمة
-- ============================================================

DROP POLICY IF EXISTS "Users can view participants in their conversations" ON conversation_participants;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
DROP POLICY IF EXISTS "Users can send messages" ON messages;
DROP POLICY IF EXISTS "Users can create conversations" ON conversations;
DROP POLICY IF EXISTS "Users can update their conversations" ON conversations;

-- ============================================================
-- الجزء 3: إنشاء Policies جديدة محسّنة
-- ============================================================

-- Policy for creating conversations (FIX للمشكلة الحالية!)
CREATE POLICY "Users can create conversations"
ON conversations FOR INSERT
TO authenticated
WITH CHECK (created_by = auth.uid());

-- Policy for updating conversations
CREATE POLICY "Users can update their conversations"
ON conversations FOR UPDATE
TO authenticated
USING (
  is_conversation_participant(auth.uid(), id)
);

-- Policy for viewing conversation participants (no recursion)
CREATE POLICY "Users can view participants in their conversations"
ON conversation_participants FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR
  conversation_id IN (SELECT get_user_conversation_ids(auth.uid()))
);

-- Policy for viewing messages (using security definer function)
CREATE POLICY "Users can view messages in their conversations"
ON messages FOR SELECT
TO authenticated
USING (
  is_conversation_participant(auth.uid(), conversation_id)
  AND deleted_at IS NULL
);

-- Policy for sending messages (using security definer function)
CREATE POLICY "Users can send messages"
ON messages FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND is_conversation_participant(auth.uid(), conversation_id)
);

-- ============================================================
-- الجزء 4: Indexes للأداء
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_conversation_participants_lookup
ON conversation_participants(user_id, conversation_id);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_sender
ON messages(conversation_id, sender_id);

-- ============================================================
-- الجزء 5: Storage Policies للمرفقات
-- ============================================================

-- حذف policies القديمة
DROP POLICY IF EXISTS "Users can upload chat attachments" ON storage.objects;
DROP POLICY IF EXISTS "Users can view chat attachments" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their chat attachments" ON storage.objects;

-- رفع الملفات
CREATE POLICY "Users can upload chat attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'chat-attachments');

-- عرض الملفات
CREATE POLICY "Users can view chat attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'chat-attachments');

-- حذف الملفات الخاصة بالمستخدم
CREATE POLICY "Users can delete their chat attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'chat-attachments'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- ============================================================
-- الجزء 6: Comments توثيقية
-- ============================================================

COMMENT ON FUNCTION is_conversation_participant IS 'Check if user is participant in conversation (SECURITY DEFINER to avoid RLS recursion)';
COMMENT ON FUNCTION get_user_conversation_ids IS 'Get all conversation IDs for a user (SECURITY DEFINER)';
COMMENT ON FUNCTION can_create_conversation IS 'Check if user can create conversations (SECURITY DEFINER)';

-- ============================================================
-- تم! الآن نظام المحادثات جاهز للعمل بدون أخطاء
-- ============================================================
