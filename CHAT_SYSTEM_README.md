# 💬 Chat System - Complete Documentation

## 📋 Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Database Schema](#database-schema)
4. [Setup Instructions](#setup-instructions)
5. [Features](#features)
6. [API & Components](#api--components)
7. [Security](#security)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

The chat system provides real-time messaging capabilities for team collaboration. It supports:
- **Direct Messages (DM)**: 1-to-1 conversations between team members
- **Group Chats**: Multi-participant conversations with custom titles
- **File Sharing**: Upload and share images and files
- **Real-time Updates**: Instant message delivery using Supabase real-time subscriptions

---

## 🏗️ Architecture

### Data Flow

```
User → Chat Page → useSupabaseQuery/Mutation → Supabase → Database
                                                    ↓
                                            Real-time Updates
                                                    ↓
                                            Chat Components
```

### Components Structure

```
/app/(app)/chat/page.tsx              # Main chat page
/components/chat/
  ├── conversation-list.tsx           # Sidebar list of conversations
  ├── message-list.tsx                # Chat messages display
  └── message-input.tsx               # Message composer with file upload
```

### Hooks Used

- **useSupabaseQuery**: Fetches data with optional real-time subscriptions
- **useSupabaseMutation**: Handles create/update/delete operations
- **useFileUpload**: Manages file uploads to Supabase Storage

---

## 📊 Database Schema

### Tables

#### 1. `conversations`
Stores conversation metadata.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| title | TEXT | Group name (null for DMs) |
| type | TEXT | 'direct' or 'group' |
| created_by | UUID | User who created conversation |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Last activity timestamp |

#### 2. `conversation_participants`
Links users to conversations (many-to-many relationship).

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| conversation_id | UUID | FK to conversations |
| user_id | UUID | FK to users |
| joined_at | TIMESTAMPTZ | When user joined |
| last_read_at | TIMESTAMPTZ | Last read timestamp |

**Unique Constraint**: (conversation_id, user_id)

#### 3. `messages`
Individual chat messages.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| conversation_id | UUID | FK to conversations |
| sender_id | UUID | FK to users |
| content | TEXT | Message text |
| type | TEXT | 'text', 'file', or 'image' |
| file_url | TEXT | URL if file/image |
| file_name | TEXT | Original filename |
| created_at | TIMESTAMPTZ | Send timestamp |
| updated_at | TIMESTAMPTZ | Edit timestamp |
| deleted_at | TIMESTAMPTZ | Soft delete timestamp |

### Database Functions

#### Security Definer Functions (Prevent RLS Recursion)

1. **`is_conversation_participant(user_id, conversation_id)`**
   - Checks if user is participant in conversation
   - Returns: boolean
   - Used by: RLS policies

2. **`get_user_conversation_ids(user_id)`**
   - Returns all conversation IDs for a user
   - Returns: TABLE(conversation_id UUID)
   - Used by: Fetching user's conversations

3. **`can_create_conversation(user_id)`**
   - Validates user can create conversations
   - Returns: boolean

### Triggers

1. **`messages_update_conversation`**
   - Updates conversation.updated_at when new message is sent
   - Keeps conversation list sorted by most recent activity

2. **`messages_notify`**
   - Creates notifications for conversation participants
   - Excludes the message sender

---

## 🚀 Setup Instructions

### Prerequisites

✅ Supabase project configured  
✅ Environment variables set (.env)  
✅ Node.js and npm installed  

### Step 1: Apply Database Migrations

Run migrations in order in Supabase SQL Editor:

```bash
# 1. Core chat tables
supabase/migrations/007_chat_system_fixed.sql

# 2. Security definer functions (prevents infinite recursion)
supabase/migrations/008_security_definer_functions.sql
```

**Important**: Run `008_security_definer_functions.sql` to fix RLS recursion issues!

### Step 2: Create Storage Bucket

The chat system uses `chat-attachments` bucket for file uploads.

In Supabase Dashboard → Storage:
1. Create bucket named `chat-attachments`
2. Set to **Private** (recommended) or Public
3. Apply storage policies (see Security section)

### Step 3: Verify Installation

```bash
# Check if tables exist
node check_chat_tables.js

# Test the system
npm run dev
# Navigate to http://localhost:9002/chat
```

---

## ✨ Features

### 1. Create Conversations

**Direct Message (1-to-1)**:
- Select one team member
- No title required (uses participant names)

**Group Chat**:
- Select multiple team members
- Requires a group title
- Can add more members later (future feature)

### 2. Send Messages

**Text Messages**:
- Type in message input
- Press Enter or click Send
- Supports multi-line with Shift+Enter

**Image Messages**:
- Click image icon 📷
- Select image file
- Preview shown before sending
- Image displays inline in chat

**File Attachments**:
- Click attachment icon 📎
- Select any file type
- Shows file name and size
- Download link in chat

### 3. Real-time Updates

- New messages appear instantly
- Conversation list updates automatically
- Last message preview updates
- Timestamps update dynamically

### 4. Search Conversations

- Search by conversation title
- Search by participant names
- Real-time filtering

---

## 🔧 API & Components

### Main Page Component

**Location**: `/src/app/(app)/chat/page.tsx`

**Key State**:
```typescript
- currentUser: User | null
- selectedConversationId: string
- conversations: Conversation[]
- messages: Message[]
- searchQuery: string
```

**Key Functions**:
```typescript
handleCreateConversation(): Creates new DM or group
handleSendMessage(): Sends text/file/image message
```

### ConversationList Component

**Props**:
```typescript
{
  conversations: Conversation[]
  currentUserId: string
  selectedConversationId?: string
  onSelectConversation: (id: string) => void
}
```

**Features**:
- Shows avatar for direct messages
- Displays last message preview
- Shows relative timestamps
- Highlights selected conversation

### MessageList Component

**Props**:
```typescript
{
  messages: Message[]
  currentUserId: string
}
```

**Features**:
- Auto-scrolls to latest message
- Groups consecutive messages from same sender
- Renders images inline
- Provides download links for files
- Shows timestamps

### MessageInput Component

**Props**:
```typescript
{
  onSendMessage: (content, type?, fileUrl?, fileName?) => Promise<void>
  disabled?: boolean
}
```

**Features**:
- Text input with multi-line support
- Image upload with preview
- File upload with progress
- Send on Enter, new line on Shift+Enter

---

## 🔒 Security

### Row Level Security (RLS)

All tables have RLS enabled. Users can only:

**Conversations**:
- ✅ View conversations they participate in
- ✅ Create new conversations
- ✅ Update conversations they're part of

**Participants**:
- ✅ View participants in their conversations
- ✅ Add participants if they created the conversation
- ✅ Add themselves to conversations

**Messages**:
- ✅ View messages in their conversations (excluding deleted)
- ✅ Send messages in their conversations
- ✅ Update/delete their own messages only

### Security Definer Functions

**Why needed?**  
Standard RLS policies caused infinite recursion when checking `conversation_participants` from within its own policy.

**Solution**:  
Functions with `SECURITY DEFINER` bypass RLS, preventing recursion.

### Storage Security

**Recommended Policies** (Apply in Supabase Dashboard):

```sql
-- Allow authenticated users to upload
CREATE POLICY "Users can upload chat attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'chat-attachments');

-- Allow authenticated users to view
CREATE POLICY "Users can view chat attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'chat-attachments');

-- Allow users to delete their uploads
CREATE POLICY "Users can delete their attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'chat-attachments' AND auth.uid()::text = owner);
```

---

## 🐛 Troubleshooting

### Issue: "infinite recursion detected in policy"

**Cause**: RLS policy references the same table it's defined on.

**Solution**: Ensure `008_security_definer_functions.sql` migration is applied.

**Verify**:
```sql
SELECT routine_name FROM information_schema.routines
WHERE routine_name LIKE '%conversation%';
```

Should show: `is_conversation_participant`, `get_user_conversation_ids`, `can_create_conversation`

---

### Issue: No conversations appear

**Possible Causes**:
1. User not logged in
2. User has no conversations yet
3. RLS policies blocking access

**Debug Steps**:
```javascript
// Check auth
const { data: { user } } = await supabase.auth.getUser();
console.log('User:', user);

// Check participations
const { data, error } = await supabase
  .from('conversation_participants')
  .select('*')
  .eq('user_id', userId);
console.log('Participations:', data, error);
```

---

### Issue: Messages not sending

**Possible Causes**:
1. Not a participant in conversation
2. Invalid sender_id
3. RLS policy blocking

**Check**:
```sql
-- Verify you're a participant
SELECT * FROM conversation_participants
WHERE conversation_id = 'YOUR_CONVERSATION_ID'
AND user_id = auth.uid();
```

---

### Issue: File upload fails

**Possible Causes**:
1. Bucket doesn't exist
2. Storage policies not configured
3. File too large

**Solutions**:
```bash
# Create bucket
node create-storage-bucket.js

# Check bucket settings
# Supabase Dashboard → Storage → chat-attachments
# Verify: Public/Private setting
# Verify: File size limits
```

---

### Issue: Real-time updates not working

**Check**:
1. Verify real-time is enabled in Supabase project settings
2. Check if realtime: true is set in useSupabaseQuery
3. Look for WebSocket connection errors in browser console

**Solution**:
```typescript
// Ensure realtime is enabled
const { data } = useSupabaseQuery({
  table: 'messages',
  realtime: true, // ← Must be true
  // ...
});
```

---

## 📝 Usage Examples

### Create a Direct Message

```typescript
// User clicks "New Conversation"
// Selects type: "direct"
// Selects one user from list
// Clicks "Create Conversation"

// Result:
// - Conversation created with type='direct', title=null
// - Both users added as participants
// - Conversation appears in sidebar
// - Chat area opens for messaging
```

### Create a Group Chat

```typescript
// User clicks "New Conversation"
// Selects type: "group"
// Enters title: "Marketing Team"
// Selects multiple users
// Clicks "Create Conversation"

// Result:
// - Conversation created with type='group', title='Marketing Team'
// - All selected users + creator added as participants
// - Group appears in sidebar with title
```

### Send a Message with Image

```typescript
// User clicks image icon 📷
// Selects image file
// Preview appears
// User types optional caption
// Clicks Send

// Result:
// - Image uploaded to chat-attachments bucket
// - Message created with type='image', file_url set
// - Image displays inline in chat
// - Other participants see it in real-time
```

---

## 🔄 Future Enhancements

Potential improvements for the chat system:

- [ ] Message reactions (like, love, etc.)
- [ ] Message editing
- [ ] Message threading/replies
- [ ] Typing indicators
- [ ] Read receipts
- [ ] Push notifications
- [ ] Voice messages
- [ ] Video calls integration
- [ ] Message search
- [ ] Conversation archiving
- [ ] User mentions (@username)
- [ ] Emoji picker
- [ ] Message forwarding
- [ ] Conversation pinning
- [ ] Export conversation history

---

## 📞 Support

If you encounter issues not covered in this documentation:

1. Check browser console for errors
2. Review Supabase logs (Dashboard → Logs)
3. Verify all migrations are applied
4. Ensure environment variables are set correctly
5. Check that RLS policies are active

---

**Last Updated**: November 17, 2025  
**Version**: 1.0.0  
**Status**: ✅ Production Ready
