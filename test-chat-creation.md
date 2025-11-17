# Manual Test Plan - Chat Conversation Creation

## Prerequisites
- ✅ Migration applied to Supabase
- ✅ Dev server running (`npm run dev`)
- ✅ Browser with DevTools open (F12)
- ✅ Logged in as a user

---

## Test 1: Direct Message Creation

### Steps:
1. Navigate to `/chat`
2. Click "محادثة جديدة" (New Conversation) button
3. Leave type as "محادثة مباشرة" (Direct)
4. Select ONE user from dropdown
5. Click "إنشاء المحادثة"

### Expected Results:
✅ Console shows:
```
[Chat] Creating conversation: { type: 'direct', title: null, created_by: '...', selectedUsers: [...] }
[Chat] Conversation created: { id: '...', type: 'direct', ... }
[Chat] Adding current user as participant
[Chat] Adding selected users as participants: ['...']
[Chat] Conversation creation completed successfully
```

✅ UI shows:
- Success toast: "تم إنشاء المحادثة بنجاح"
- New conversation appears in left sidebar
- Conversation opens automatically
- Shows other user's name as title
- Shows "2 مشارك" (2 participants)

✅ Database (Supabase Dashboard):
- New row in `conversations` table
  - `type` = 'direct'
  - `title` = NULL
  - `created_by` = your user ID
- Two rows in `conversation_participants`
  - One for you
  - One for the selected user

### Validation:
- [ ] No console errors
- [ ] Success message shown
- [ ] Conversation in sidebar
- [ ] Can open conversation
- [ ] Database has records

---

## Test 2: Group Chat Creation

### Steps:
1. Click "محادثة جديدة" again
2. Change type to "محادثة جماعية" (Group)
3. Enter title: "Test Group Chat"
4. Select 2-3 users from dropdown
5. Click "إنشاء المحادثة"

### Expected Results:
✅ Console shows:
```
[Chat] Creating conversation: { type: 'group', title: 'Test Group Chat', created_by: '...', selectedUsers: [...] }
[Chat] Conversation created: { id: '...', type: 'group', title: 'Test Group Chat', ... }
[Chat] Adding current user as participant
[Chat] Adding selected users as participants: ['...', '...', ...]
[Chat] Conversation creation completed successfully
```

✅ UI shows:
- Success toast: "تم إنشاء المحادثة بنجاح"
- New conversation in sidebar with title "Test Group Chat"
- Conversation opens automatically
- Shows group title
- Shows correct participant count (3-4 people)

✅ Database:
- New row in `conversations`
  - `type` = 'group'
  - `title` = 'Test Group Chat'
  - `created_by` = your user ID
- Multiple rows in `conversation_participants` (one per participant + you)

### Validation:
- [ ] No console errors
- [ ] Group title visible
- [ ] Multiple participants added
- [ ] Database has all records

---

## Test 3: Send Message in New Conversation

### Steps:
1. In the newly created conversation
2. Type a test message: "Hello, this is a test!"
3. Press Enter or click Send

### Expected Results:
✅ Message appears in chat
✅ Message saved to database (`messages` table)
✅ `conversation_updated_at` timestamp updated
✅ No console errors

### Validation:
- [ ] Message appears immediately
- [ ] No errors in console
- [ ] Message in database

---

## Test 4: Error Handling - No User Selected

### Steps:
1. Click "محادثة جديدة"
2. Don't select any user
3. Click "إنشاء المحادثة"

### Expected Results:
❌ Error toast: "يرجى اختيار مستخدم واحد على الأقل"
✅ No API call made
✅ Dialog stays open

### Validation:
- [ ] Error message shown
- [ ] No conversation created
- [ ] User can correct and retry

---

## Test 5: Error Handling - Group Without Title

### Steps:
1. Click "محادثة جديدة"
2. Select "محادثة جماعية" (Group)
3. Leave title empty
4. Select users
5. Click "إنشاء المحادثة"

### Expected Results:
❌ Error toast: "يرجى إدخال عنوان المحادثة الجماعية"
✅ No API call made
✅ Dialog stays open

### Validation:
- [ ] Error message shown
- [ ] No conversation created
- [ ] User can add title and retry

---

## Test 6: Real-time Updates (Requires 2 Browser Windows)

### Steps:
1. Open app in two browser windows (or use incognito)
2. Log in as different users in each
3. Create a conversation with both users
4. Send message from User A
5. Check User B's window

### Expected Results:
✅ User B sees:
- New conversation appears in sidebar (real-time)
- Message appears in conversation (real-time)
- Conversation moves to top of list

### Validation:
- [ ] Real-time conversation sync
- [ ] Real-time message sync
- [ ] Both users can send/receive

---

## Test 7: Database Verification

### Steps:
1. Open Supabase Dashboard
2. Go to Table Editor
3. Check `conversations` table

### Expected Data:
```
id | title | type | created_by | created_at | updated_at
---|-------|------|------------|------------|------------
... | NULL  | direct | <your-id> | <timestamp> | <timestamp>
... | Test Group Chat | group | <your-id> | <timestamp> | <timestamp>
```

4. Check `conversation_participants` table

### Expected Data:
Multiple rows linking users to conversations

5. Check `messages` table

### Expected Data:
Test messages you sent

### Validation:
- [ ] All conversations saved
- [ ] All participants linked
- [ ] All messages stored
- [ ] Timestamps correct

---

## ✅ All Tests Passed?

If yes, the fix is **100% successful**! 🎉

The chat system is now:
- ✅ Creating conversations properly
- ✅ Handling errors gracefully  
- ✅ Providing clear feedback
- ✅ Logging detailed information
- ✅ Syncing in real-time

---

## ❌ Some Tests Failed?

Check console logs for `[Chat]` messages:
- What step failed?
- What's the error message?
- Does the error object have details?

Then:
1. Review `CHAT_CONVERSATION_BUG_FIX.md` debugging section
2. Verify migration was applied correctly
3. Check RLS policies in Supabase
4. Test `get_current_user_id()` function

---

## 📊 Test Results Template

```
Test 1 - Direct Message:     [ ] PASS  [ ] FAIL
Test 2 - Group Chat:         [ ] PASS  [ ] FAIL
Test 3 - Send Message:       [ ] PASS  [ ] FAIL
Test 4 - Error: No User:     [ ] PASS  [ ] FAIL
Test 5 - Error: No Title:    [ ] PASS  [ ] FAIL
Test 6 - Real-time:          [ ] PASS  [ ] FAIL
Test 7 - Database:           [ ] PASS  [ ] FAIL

Overall: [ ] ALL PASS  [ ] SOME FAIL
```

**Date Tested**: _____________  
**Tested By**: _____________  
**Notes**: _____________

---

Good luck with testing! 🚀
