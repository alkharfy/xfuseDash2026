-- XFuse Marketing Management System - Seed Data
-- Migration: 003_seed_data_clean.sql
-- Created: 2025-11-11

-- ========================================
-- SEED APP SETTINGS (if not exists)
-- ========================================

INSERT INTO app_settings (company_name, dashboard_background_color)
SELECT 'XFuse Marketing', '#3F51B5'
WHERE NOT EXISTS (SELECT 1 FROM app_settings);

-- ========================================
-- NOTE: WhatsApp Templates and Users
-- ========================================
-- WhatsApp templates will be inserted after creating the first admin user
-- Follow these steps:
--
-- 1. Create your first admin user via Supabase Auth UI
-- 2. Then run this query to add user to users table:
--
-- INSERT INTO users (uid, email, role, name, active, employee_id, job_title)
-- VALUES (
--   'YOUR_AUTH_UID',
--   'admin@xfuse.com',
--   'admin',
--   'System Administrator',
--   true,
--   'EMP001',
--   'System Administrator'
-- );
--
-- 3. Then insert WhatsApp templates (optional):
--
-- INSERT INTO whatsapp_templates (name, body, category, variables, language, created_by, is_active)
-- VALUES
--   ('welcome_message', 'Welcome {{1}}! We are happy to serve you at XFuse.', 'marketing', ARRAY['name'], 'en', (SELECT id FROM users WHERE role = 'admin' LIMIT 1), true),
--   ('appointment_reminder', 'Reminder: You have an appointment with {{1}} on {{2}} at {{3}}.', 'utility', ARRAY['name', 'date', 'time'], 'en', (SELECT id FROM users WHERE role = 'admin' LIMIT 1), true),
--   ('followup_message', 'Hello {{1}}, we would like to follow up on your request. Do you have any questions?', 'followup', ARRAY['name'], 'en', (SELECT id FROM users WHERE role = 'admin' LIMIT 1), true),
--   ('service_proposal', 'Hello {{1}}! We offer {{2}} services at a great price. Would you like to know more?', 'marketing', ARRAY['name', 'service'], 'en', (SELECT id FROM users WHERE role = 'admin' LIMIT 1), true);
