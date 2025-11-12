-- XFuse Marketing Management System - Seed Data
-- Migration: 003_seed_data.sql
-- Created: 2025-11-11

-- ========================================
-- SEED USERS (Example Admin User)
-- ========================================

-- Note: uid should match Supabase Auth user ID
-- You'll need to create actual auth users via Supabase Auth UI or API

-- Example: Admin User (replace 'auth-uid-here' with actual Supabase Auth UID)
-- INSERT INTO users (
--   uid,
--   email,
--   role,
--   name,
--   active,
--   employee_id,
--   job_title
-- ) VALUES (
--   'auth-uid-here',
--   'admin@xfuse.com',
--   'admin',
--   'مدير النظام',
--   true,
--   'EMP001',
--   'System Administrator'
-- );

-- ========================================
-- SEED WHATSAPP TEMPLATES
-- ========================================

INSERT INTO whatsapp_templates (
  name,
  body,
  category,
  variables,
  language,
  created_by,
  is_active
) VALUES
  (
    'welcome_message',
    'مرحباً {{1}}! نحن سعداء بخدمتك في XFuse. فريقنا جاهز لمساعدتك في تحقيق أهدافك التسويقية.',
    'marketing',
    ARRAY['name'],
    'ar',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1),
    true
  ),
  (
    'appointment_reminder',
    'تذكير: لديك موعد مع {{1}} يوم {{2}} في تمام الساعة {{3}}.',
    'utility',
    ARRAY['name', 'date', 'time'],
    'ar',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1),
    true
  ),
  (
    'followup_message',
    'مرحباً {{1}}، نود متابعة طلبك. هل لديك أي استفسارات؟',
    'followup',
    ARRAY['name'],
    'ar',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1),
    true
  ),
  (
    'service_proposal',
    'مرحباً {{1}}! نحن نقدم خدمات {{2}} بسعر مميز. هل تريد معرفة المزيد؟',
    'marketing',
    ARRAY['name', 'service'],
    'ar',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1),
    true
  );

-- ========================================
-- SEED APP SETTINGS (if not exists)
-- ========================================

INSERT INTO app_settings (
  company_name,
  dashboard_background_color
)
SELECT
  'XFuse Marketing',
  '#3F51B5'
WHERE NOT EXISTS (SELECT 1 FROM app_settings);

-- ========================================
-- SUCCESS MESSAGE
-- ========================================

DO $$
BEGIN
  RAISE NOTICE '✅ Seed data inserted successfully!';
  RAISE NOTICE '📝 WhatsApp templates: 4';
  RAISE NOTICE '⚙️  App settings: Initialized';
  RAISE NOTICE '';
  RAISE NOTICE '⚠️  IMPORTANT: Create your first admin user via Supabase Auth, then run:';
  RAISE NOTICE '   UPDATE users SET role = ''admin'' WHERE email = ''your-email@domain.com'';';
END $$;
