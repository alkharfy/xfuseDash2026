-- COMPLETE CHAT FIX - COPY ALL OF THIS TO SUPABASE SQL EDITOR
-- ================================================================

-- Fix chat system RLS policies to use get_current_user_id() instead of auth.uid()
-- This resolves the conversation creation bug where auth.uid() (TEXT) was being
-- compared to created_by (UUID), causing INSERT failures.

-- Step 1: Create helper functions
-- ================================

-- This function converts auth.uid() (TEXT) to users.id (UUID)
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS UUID AS $$
BEGIN
  RETURN (SELECT id FROM users WHERE uid = auth.uid()::text LIMIT 1);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user is admin (used in some policies)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users 
    WHERE uid = auth.uid()::text 
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Drop existing chat policies
-- ====================================

DROP POLICY IF EXISTS "Users can view conversations they participate in" ON conversations;
DROP POLICY IF EXISTS "Users can create conversations" ON conversations;
DROP POLICY IF EXISTS "Users can update their conversations" ON conversations;
DROP POLICY IF EXISTS "Users can view participants in their conversations" ON conversation_participants;
DROP POLICY IF EXISTS "Users can add participants" ON conversation_participants;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
DROP POLICY IF EXISTS "Users can send messages" ON messages;
DROP POLICY IF EXISTS "Users can update their own messages" ON messages;

-- Step 3: Create fixed RLS policies
-- ==================================

-- CONVERSATIONS POLICIES
-- ----------------------

CREATE POLICY "Users can view conversations they participate in"
ON conversations FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = conversations.id
    AND conversation_participants.user_id = get_current_user_id()
  )
);

CREATE POLICY "Users can create conversations"
ON conversations FOR INSERT
TO authenticated
WITH CHECK (created_by = get_current_user_id());

CREATE POLICY "Users can update their conversations"
ON conversations FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = conversations.id
    AND conversation_participants.user_id = get_current_user_id()
  )
);

-- CONVERSATION_PARTICIPANTS POLICIES
-- -----------------------------------
-- FIXED: Avoid infinite recursion by not querying conversation_participants from itself

CREATE POLICY "Users can view participants in their conversations"
ON conversation_participants FOR SELECT
TO authenticated
USING (
  user_id = get_current_user_id()
  OR
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = conversation_participants.conversation_id
    AND c.created_by = get_current_user_id()
  )
);

CREATE POLICY "Users can add participants"
ON conversation_participants FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM conversations
    WHERE conversations.id = conversation_participants.conversation_id
    AND conversations.created_by = get_current_user_id()
  )
  OR
  user_id = get_current_user_id()
);

-- MESSAGES POLICIES
-- -----------------

CREATE POLICY "Users can view messages in their conversations"
ON messages FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = messages.conversation_id
    AND conversation_participants.user_id = get_current_user_id()
  )
  AND deleted_at IS NULL
);

CREATE POLICY "Users can send messages"
ON messages FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = get_current_user_id()
  AND EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_participants.conversation_id = messages.conversation_id
    AND conversation_participants.user_id = get_current_user_id()
  )
);

CREATE POLICY "Users can update their own messages"
ON messages FOR UPDATE
TO authenticated
USING (sender_id = get_current_user_id());

-- Step 4: Add documentation
-- =========================

COMMENT ON FUNCTION get_current_user_id() IS 
  'Converts auth.uid() (TEXT) to users.id (UUID) for RLS policies';

COMMENT ON POLICY "Users can create conversations" ON conversations IS 
  'Fixed to use get_current_user_id() which converts auth.uid() to users.id UUID';

-- ================================================================
-- DONE! You should see "Success. No rows returned"
-- Now test by creating a conversation in the app at /chat
-- ================================================================
