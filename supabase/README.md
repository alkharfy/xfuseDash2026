# XFuse Database Setup Guide

## 📋 Overview

This directory contains the complete database schema for XFuse Marketing Management System.

**Database Structure:**
- 🗄️ **13 Tables**: users, clients, attendance_records, transactions, notifications, courses, accounts, whatsapp_messages, whatsapp_templates, chats, chat_messages, global_chat_messages, app_settings
- 🔒 **Full RLS Security**: Role-based access control for all tables
- ⚡ **PostgreSQL Functions & Triggers**: Auto-notifications, timestamp updates
- 🌱 **Seed Data**: Initial templates and settings

---

## 🚀 Quick Start

### Method 1: Supabase SQL Editor (Recommended)

1. **Open Supabase Dashboard**
   - Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
   - Select your project: **xfuseDAsh**

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run Migration Files in Order**

   **Step 1: Create Schema**
   ```bash
   # Copy content from: supabase/migrations/001_initial_schema.sql
   # Paste in SQL Editor and click "Run"
   ```

   **Step 2: Enable RLS Policies**
   ```bash
   # Copy content from: supabase/migrations/002_rls_policies.sql
   # Paste in SQL Editor and click "Run"
   ```

   **Step 3: Insert Seed Data**
   ```bash
   # Copy content from: supabase/migrations/003_seed_data.sql
   # Paste in SQL Editor and click "Run"
   ```

4. **Verify Installation**
   ```sql
   -- Check tables
   SELECT table_name
   FROM information_schema.tables
   WHERE table_schema = 'public';

   -- Should return 13 tables
   ```

---

### Method 2: Supabase CLI (For Advanced Users)

1. **Install Supabase CLI**
   ```bash
   npm install -g supabase
   ```

2. **Login to Supabase**
   ```bash
   supabase login
   ```

3. **Link to Your Project**
   ```bash
   supabase link --project-ref jpnilzwszqiubxhvqtjt
   ```

4. **Run Migrations**
   ```bash
   supabase db push
   ```

---

## 👤 Create Your First Admin User

### Step 1: Create Auth User

1. Go to **Authentication** > **Users** in Supabase Dashboard
2. Click **"Add user"** > **"Create new user"**
3. Enter:
   - **Email**: `admin@xfuse.com`
   - **Password**: `your-secure-password`
   - Click **"Create user"**
4. **Copy the User UID** (you'll need it in next step)

### Step 2: Add User to Users Table

1. Go to **SQL Editor**
2. Run this query (replace `YOUR_AUTH_UID` with the copied UID):

```sql
INSERT INTO users (
  uid,
  email,
  role,
  name,
  active,
  employee_id,
  job_title
) VALUES (
  'YOUR_AUTH_UID',
  'admin@xfuse.com',
  'admin',
  'مدير النظام',
  true,
  'EMP001',
  'System Administrator'
);
```

### Step 3: Verify

```sql
SELECT * FROM users WHERE email = 'admin@xfuse.com';
```

---

## 🗂️ Database Structure

### Core Tables

| Table | Description | Rows (Est.) |
|-------|-------------|-------------|
| `users` | المستخدمين والأدوار | 10-50 |
| `clients` | العملاء (أهم جدول) | 100-1000+ |
| `attendance_records` | الحضور والانصراف | 1000+ |
| `transactions` | المعاملات المالية | 100+ |
| `notifications` | الإشعارات | 1000+ |
| `courses` | الكورسات | 50+ |
| `accounts` | حسابات المواقع | 20+ |
| `whatsapp_messages` | رسائل الواتساب | 1000+ |
| `whatsapp_templates` | قوالب الواتساب | 10-20 |
| `chats` | الدردشات | 50+ |
| `chat_messages` | رسائل الدردشة | 1000+ |
| `global_chat_messages` | الدردشة العامة | 1000+ |
| `app_settings` | إعدادات التطبيق | 1 |

### User Roles (9 Roles)

```typescript
type UserRole =
  | 'admin'              // صلاحيات كاملة
  | 'moderator'          // إدارة العملاء
  | 'pr'                 // Public Relations
  | 'market_researcher'  // باحث تسويق
  | 'creative'           // مبدع/مصمم
  | 'content'            // كاتب محتوى
  | 'designer'           // مصمم
  | 'media_buyer'        // مشتري إعلانات
  | 'team_leader';       // قائد فريق
```

---

## 🔒 Security Features

### Row Level Security (RLS)

All tables have RLS enabled with role-based policies:

- ✅ **Users**: Can view all, update own profile, admins manage all
- ✅ **Attendance**: Users see their own, admins see all
- ✅ **Clients**: All authenticated users have full access
- ✅ **Notifications**: Users see only their own
- ✅ **Chats**: Only participants can access
- ✅ **App Settings**: Public read, admin-only write

### Helper Functions

```sql
is_admin()                  -- Check if current user is admin
is_moderator_or_admin()     -- Check if user has elevated permissions
get_current_user_id()       -- Get user's UUID from auth.uid()
```

---

## ⚡ Automatic Features

### 1. Auto-Notifications

**Triggers automatically create notifications for:**

- 🆕 **New Client**: Notifies assigned PR and all admins
- 📊 **Status Change**: Notifies relevant team members
- ✅ **Task Assignment**: Notifies assigned user

### 2. Auto-Timestamps

All tables with `updated_at` field auto-update on row changes.

### 3. Cascade Deletes

- Deleting a user → deletes their attendance, transactions, messages
- Deleting a client → sets WhatsApp messages client_id to NULL
- Deleting a chat → deletes all messages in that chat

---

## 🪣 Storage Buckets Setup

After running migrations, create these storage buckets in Supabase:

### 1. Go to Storage > Create Bucket

Create these 4 buckets:

| Bucket Name | Public? | Description |
|-------------|---------|-------------|
| `avatars` | ✅ Yes | User profile photos |
| `client-files` | ❌ No | Client attachments, research files |
| `design-assets` | ❌ No | Creative team designs |
| `company-assets` | ✅ Yes | Company logo, backgrounds |

### 2. Set Bucket Policies

**For `avatars` (Public):**
```sql
-- Allow authenticated users to upload
CREATE POLICY "avatars_upload_authenticated"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

-- Allow public read
CREATE POLICY "avatars_read_public"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');
```

**For `client-files` (Private):**
```sql
-- Allow authenticated users to upload
CREATE POLICY "client_files_upload_authenticated"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'client-files');

-- Allow authenticated users to read
CREATE POLICY "client_files_read_authenticated"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'client-files');
```

Repeat similar patterns for other buckets.

---

## 🧪 Testing Your Setup

### 1. Test Authentication

```typescript
// In your app
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

// Try logging in with your admin user
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'admin@xfuse.com',
  password: 'your-password'
});
```

### 2. Test Database Access

```sql
-- Test RLS (should only see your own notifications)
SELECT * FROM notifications;

-- Test as admin (should see all users)
SELECT * FROM users;

-- Test client creation
INSERT INTO clients (name, phone, registered_by)
VALUES ('Test Client', '01234567890', (SELECT id FROM users LIMIT 1));
```

### 3. Test Real-time Subscriptions

```typescript
// Listen to new notifications
supabase
  .channel('notifications_changes')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'notifications',
    filter: `recipient_id=eq.${user.id}`
  }, (payload) => {
    console.log('New notification:', payload);
  })
  .subscribe();
```

---

## 🐛 Troubleshooting

### Error: "permission denied for table users"

**Solution:** RLS is blocking access. Make sure:
1. You're authenticated (`auth.uid()` returns value)
2. User exists in `users` table with matching `uid`
3. RLS policies are applied correctly

### Error: "relation users does not exist"

**Solution:** Schema not created. Run migration `001_initial_schema.sql`

### Error: "function is_admin() does not exist"

**Solution:** Helper functions not created. Run migration `002_rls_policies.sql`

---

## 📚 Next Steps

After setting up the database:

1. ✅ **Update TypeScript Types** (already in `src/lib/types.ts`)
2. ✅ **Test Authentication Flow**
3. ✅ **Create Storage Buckets**
4. ✅ **Build Auth UI**
5. ✅ **Implement Dashboard**
6. ✅ **Add Client Management**
7. ✅ **Integrate WhatsApp API**
8. ✅ **Setup AI Features (Genkit)**

---

## 🆘 Need Help?

- **Supabase Docs**: [https://supabase.com/docs](https://supabase.com/docs)
- **PostgreSQL Docs**: [https://www.postgresql.org/docs/](https://www.postgresql.org/docs/)
- **XFuse Support**: Check project documentation

---

## 📝 Migration History

| Version | File | Description | Date |
|---------|------|-------------|------|
| 001 | `001_initial_schema.sql` | Initial schema (13 tables) | 2025-11-11 |
| 002 | `002_rls_policies.sql` | RLS policies for all tables | 2025-11-11 |
| 003 | `003_seed_data.sql` | Seed data (templates, settings) | 2025-11-11 |

---

**🎉 You're all set! Your XFuse database is ready to rock!**
