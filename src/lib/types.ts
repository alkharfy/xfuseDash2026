// XFuse Marketing Management System - TypeScript Types
// Complete type definitions for all database tables

import type { z } from "zod";

// ========================================
// USER TYPES
// ========================================

export type UserRole =
  | 'admin'
  | 'moderator'
  | 'pr'
  | 'market_researcher'
  | 'creative'
  | 'content'
  | 'designer'
  | 'media_buyer'
  | 'team_leader';

// ========================================
// FOLLOW-UP TYPES
// ========================================

export type FollowUpStatus = 'new' | 'in_progress' | 'accepted' | 'rejected' | 'angry' | 'has_issue';
export type FollowUpPriority = 'low' | 'medium' | 'high' | 'vip';
export type ContactType = 'phone' | 'onsite_meeting' | 'online_meeting' | 'whatsapp' | 'other';
export type EventStatus = 'scheduled' | 'completed' | 'canceled' | 'no_show' | 'rescheduled';
export type EventOutcome = 'interested' | 'not_interested' | 'need_thinking' | 'need_proposal' | 'closed_won' | 'closed_lost';

export interface FollowUpEvent {
  id: string;
  client_id: string;
  assigned_to_id: string;
  title: string;
  description?: string;
  status: EventStatus;
  contact_type: ContactType;
  start_at: string;
  end_at: string;
  is_all_day: boolean;
  location?: string;
  meeting_link?: string;
  requirements?: string[]; // قائمة المتطلبات
  reminder_before_minutes?: number;
  follow_up_status_snapshot?: string;
  outcome?: EventOutcome;
  outcome_notes?: string;
  created_at: string;
  updated_at: string;
  // Relations
  client?: Client;
  assigned_to?: User;
}

export interface ClientStatusHistory {
  id: string;
  client_id: string;
  old_status?: string;
  new_status: string;
  changed_by_id: string;
  reason?: string;
  changed_at: string;
  // Relations
  changed_by?: User;
}

export interface TimelineItem {
  id: string;
  event_type: 'event' | 'status_change';
  title: string;
  description?: string;
  happened_at: string;
  user_id?: string;
  user_name?: string;
  metadata?: any;
}

export interface FollowUpStats {
  total_events: number;
  scheduled_events: number;
  completed_events: number;
  canceled_events: number;
  overdue_events: number;
  conversion_rate: number;
  total_clients: number;
  new_clients: number;
  accepted_clients: number;
  rejected_clients: number;
}

export interface TeamMemberStats {
  user_id: string;
  user_name: string;
  total_events: number;
  completed_events: number;
  pending_events: number;
  overdue_events: number;
  conversion_rate: number;
}

export interface User {
  id: string;
  uid: string;
  email: string;
  role: UserRole;
  name: string;
  created_at: string;
  active: boolean;
  photo_url?: string;
  phone?: string;
  address?: string;
  courses?: string[];
  salary?: number;
  attendance_days: number;
  absence_days: number;
  total_late_hours: number;
  deduction_days: number;
  direct_manager_id?: string;
  job_title?: string;
  joined_at?: string;
  vacation_days: number;
  employee_id?: string;
  last_check_in_id?: string;
  updated_at: string;
}

// ========================================
// ATTENDANCE TYPES
// ========================================

export interface AttendanceRecord {
  id: string;
  user_id: string;
  check_in_time: string;
  check_out_time?: string;
  date: string;
  status: 'checked_in' | 'checked_out';
  late_minutes: number;
  work_duration?: string;
  office_status?: 'verified' | 'unverified';
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: string;
  user_id: string;
  date: string;
  check_in?: string;
  check_out?: string;
  status: 'present' | 'absent' | 'late' | 'half_day' | 'leave';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface LeaveRequest {
  id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  type: 'sick' | 'vacation' | 'personal' | 'emergency';
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

// ========================================
// TRANSACTION TYPES
// ========================================

export interface Transaction {
  id: string;
  user_id: string;
  type: 'bonus' | 'deduction';
  amount: number;
  reason: string;
  added_by_id: string;
  added_by_name: string;
  created_at: string;
}

// ========================================
// CLIENT TYPES
// ========================================

export interface BasicInfo {
  name?: string;
  email?: string;
  address?: string;
  notes?: string;
}

export interface ImportantClientData {
  // 1️⃣ بيانات أساسية عن العميل
  client_type_category?: string;
  brand_name?: string;
  contact_position?: string;
  email?: string;
  preferred_channel?: string;
  preferred_language?: string;
  how_heard?: string;

  // 2️⃣ بيانات النشاط التجاري
  country?: string;
  city?: string;
  business_model?: string;
  project_stage?: string;
  business_description?: string;
  top_products?: string;
  average_price?: string;

  // 3️⃣ الأهداف التسويقية الرئيسية
  marketing_goal?: string;
  success_metric?: string;
  expected_timeline?: string;
  marketing_challenge?: string;

  // 4️⃣ الجمهور المستهدف
  customer_types?: string;
  age_range?: string;
  gender?: string;
  geographic_target?: string;
  income_level?: string;
  buyer_persona?: string;

  // 5️⃣ الوجود الرقمي الحالي
  has_website?: string;
  website_url?: string;
  has_ecommerce?: string;
  social_accounts?: string;
  social_links?: string;
  monthly_ad_budget?: string;
  previous_agency?: string;
  previous_agency_feedback?: string;

  // 6️⃣ الهوية البصرية والمحتوى
  has_logo?: string;
  has_brand_guide?: string;
  brand_tone?: string;
  brand_examples?: string;

  // 7️⃣ المنافسين وتميّز المشروع
  top_competitors?: string;
  competitor_links?: string;
  usp?: string;
  price_comparison?: string;

  // 8️⃣ تفاصيل تشغيلية
  branch_address?: string;
  working_hours?: string;
  has_delivery?: string;
  delivery_areas?: string;
  peak_seasons?: string;

  // 9️⃣ استلام تقرير البحث المجاني
  report_delivery_method?: string;
  best_contact_time?: string;
  data_consent?: boolean;
  additional_notes?: string;
}

export interface Appointment {
  id?: string;
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  notes?: string;
  created_at?: string;
}

export interface ServiceRequest {
  marketResearch: boolean;
  content: boolean;
  creative: boolean;
  ads?: boolean;
}

export interface OfferedService {
  id: string;
  name: string;
  price: number;
  duration: string;
  description?: string;
}

export interface MarketResearchFile {
  id?: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
  uploadedBy: string;
  uploadedByName?: string;
  category: 'creative' | 'copywriter' | 'media_buyer' | 'manager' | 'client';
  fileSize?: number;
  fileType?: string;
  notes?: string;
}

export interface CalendarEntry {
  id: string;
  date: string;
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin' | 'tiktok' | 'youtube' | 'whatsapp';
  format: 'image' | 'video' | 'carousel' | 'reel' | 'story' | 'text';
  postGoal: string;
  contentPillar: string;
  title: string;
  caption: string;
  cta?: string;
  hashtags?: string[];
  designerId?: string;
  writerId?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected' | 'revision';
  mediaUrls?: string[];
  performanceMetrics?: {
    likes?: number;
    comments?: number;
    shares?: number;
    reach?: number;
    engagement?: number;
  };
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface GeneratedAsset {
  id: string;
  idea: string;
  prompt: string;
  url: string;
  aspect: '1:1' | '4:5' | '9:16' | '16:9';
  generated_at?: string;
  model?: string;
}

export interface ContentTask {
  id?: string;
  title: string;
  description?: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedTo: string;
  assignedToName?: string;
  priority?: 'low' | 'medium' | 'high';
  created_at?: string;
  completed_at?: string;
}

export interface MediaPlan {
  status: 'draft' | 'active' | 'paused' | 'completed';
  channels: string[];
  budget: number;
  objective: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
}

export interface Campaign {
  id: string;
  name: string;
  platform: 'meta' | 'google' | 'tiktok' | 'snapchat' | 'twitter' | 'linkedin';
  objective: string;
  budget: number;
  dailyBudget?: number;
  startDate: string;
  endDate?: string;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';

  // Audience
  audience?: {
    age?: [number, number];
    gender?: 'all' | 'male' | 'female';
    language?: string[];
    interests?: string[];
    location?: string[];
  };

  // Creative
  creative?: {
    adType?: string;
    primaryText?: string;
    headline?: string;
    cta?: string;
    mediaUrl?: string;
  };

  // Performance
  performance?: {
    impressions?: number;
    clicks?: number;
    spend?: number;
    conversions?: number;
    cpm?: number;
    cpc?: number;
    ctr?: number;
    roas?: number;
  };

  // Advanced
  placements?: string[];
  dayparting?: any;
  frequencyCap?: number;
  abTests?: any[];
  conversionEvents?: string[];
  pixelId?: string;

  created_at?: string;
  updated_at?: string;
}

export interface FinalAgreement {
  approved: boolean;
  approvedAt?: string;
  approvedBy?: string;
  duration?: string;
  agreedPrice?: number;
  paymentPlan?: {
    type: 'monthly' | 'quarterly' | 'yearly' | 'one_time';
    installments?: number;
    amount?: number;
  };
  startDate?: string;
  endDate?: string;
  terms?: string;
  contractUrl?: string;
}

export interface OperationalData {
  projectManager?: string;
  teamMembers?: string[];
  startDate?: string;
  endDate?: string;
  deliverySchedule?: string;
  communicationPlan?: string;
  reportingFrequency?: 'daily' | 'weekly' | 'monthly';
}

export interface LeadInfo {
  source?: string;
  referredBy?: string;
  leadScore?: number;
  initialContact?: string;
  notes?: string;
}

export interface ScopeOfWork {
  services?: string[];
  deliverables?: string[];
  timeline?: string;
  responsibilities?: {
    client?: string[];
    agency?: string[];
  };
}

export interface KPI {
  name: string;
  target: number;
  current?: number;
  unit: string;
}

export interface AccessCredential {
  platform: string;
  username?: string;
  password?: string;
  url?: string;
  notes?: string;
  hasAccess?: boolean;
}

export interface OnboardingInfo {
  kickoffDate?: string;
  kickoffNotes?: string;
  brandGuidelines?: string;
  targetAudience?: string;
  competitors?: string[];
  uniqueSellingPoints?: string[];
  brandVoice?: string;
  dosDonts?: {
    dos?: string[];
    donts?: string[];
  };
}

export interface RiskManagement {
  identifiedRisks?: {
    risk: string;
    severity: 'low' | 'medium' | 'high';
    mitigation: string;
  }[];
  contingencyPlan?: string;
}

export interface QualityAssurance {
  reviewProcess?: string;
  approvalWorkflow?: string[];
  qualityChecklist?: string[];
  feedbackMechanism?: string;
}

export interface ClientTicket {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdBy: string;
  createdByName?: string;
  assignedTo?: string;
  assignedToName?: string;
  created_at: string;
  resolved_at?: string;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  performedBy: string;
  performedByName?: string;
  timestamp: string;
  details?: string;
  changes?: any;
}

export interface Review {
  id: string;
  rating: number;
  notes: string;
  reviewerId: string;
  reviewerName?: string;
  createdAt: string;
  department?: string;
}

export interface GeneralNote {
  id: string;
  text: string;
  userId: string;
  userName: string;
  createdAt: string;
  department: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  business_name?: string;
  business_field?: string;
  moderator_id?: string;
  social_media_links?: string;
  transfer_date?: string;
  status?: 'pending' | 'in_progress' | 'under_review' | 'completed';
  registered_by: string;
  registered_at: string;
  created_at: string;
  updated_at: string;

  // Client type
  client_type?: 'quick' | 'important';
  important_data?: ImportantClientData;

  // Follow-up fields
  follow_up_status?: FollowUpStatus;
  follow_up_priority?: FollowUpPriority;
  follow_up_owner_id?: string;
  first_contact_at?: string;
  last_follow_up_at?: string;
  next_follow_up_at?: string;

  // Nested objects
  basic_info?: BasicInfo;
  assigned_to_pr?: string;
  pr_status?: 'pending' | 'in_progress' | 'under_review' | 'completed';
  pr_appointments?: Appointment[];
  transfer_status?: 'active' | 'bad_client' | 'approved' | 'converted';
  service_requests: ServiceRequest;
  offered_services?: OfferedService[];
  market_research_files?: MarketResearchFile[];
  researcher_comments?: string;
  research_status?: 'pending' | 'in_progress' | 'completed';
  market_research_summary?: string;
  creative_status?: 'in_progress' | 'completed' | 'cancelled';
  creative_notes?: string;
  content_calendar?: CalendarEntry[];
  writing_responsible?: string;
  assigned_creative?: string;
  generated_assets?: GeneratedAsset[];
  content_status?: 'pending' | 'in_progress' | 'completed';
  content_tasks?: ContentTask[];
  media_buyer_id?: string;
  media_plan?: MediaPlan;
  campaigns?: Campaign[];
  final_agreement?: FinalAgreement;
  operational_data?: OperationalData;
  lead_info?: LeadInfo;
  scope_of_work?: ScopeOfWork;
  kpis?: KPI[];
  access_credentials?: AccessCredential[];
  onboarding_info?: OnboardingInfo;
  risk_management?: RiskManagement;
  quality_assurance?: QualityAssurance;
  client_tickets?: ClientTicket[];
  activity_log?: ActivityLogEntry[];
  reviews?: Review[];
  general_notes?: GeneralNote[];
}

// ========================================
// NOTIFICATION TYPES
// ========================================

export interface Notification {
  id: string;
  type: 'new_client' | 'task_assigned' | 'status_update' | 'system';
  title: string;
  message: string;
  recipient_id: string;
  recipient_role?: string;
  read: boolean;
  created_at: string;
  read_at?: string;
  related_entity_id?: string;
  related_entity_type?: 'client' | 'task' | 'user';
  action_url?: string;
  sender_id?: string;
  sender_name?: string;
  metadata?: any;
}

// ========================================
// COURSE TYPES
// ========================================

export interface Course {
  id: string;
  name: string;
  link?: string;
  notes?: string;
  duration?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  assigned_to: string;
  assigned_dept: string;
  created_at: string;
  created_by: string;
  started_at?: string;
  completed_at?: string;
  time_spent_seconds: number;
}

// ========================================
// ACCOUNT TYPES
// ========================================

export interface Account {
  id: string;
  email: string;
  password?: string;
  website_url: string;
  website_image_url?: string;
  subscription_duration?: string;
  subscription_price?: number;
  notes?: string;
  created_at: string;
  created_by: string;
}

// ========================================
// WHATSAPP TYPES
// ========================================

export interface WhatsAppMessage {
  id: string;
  whatsapp_message_id?: string;
  client_id?: string;
  to_phone?: string;
  from_phone?: string;
  direction: 'outgoing' | 'incoming';
  template_name?: string;
  message_body: string;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed' | 'received';
  sent_at?: string;
  received_at?: string;
  sent_by?: string;
  sent_by_name?: string;
  error_message?: string;
  message_type: 'text' | 'template' | 'media' | 'image' | 'document' | 'audio' | 'video';
  media_url?: string;
  timestamp?: string;
  metadata?: any;
  delivered_at?: string;
  read_at?: string;
  created_at: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  body: string;
  category: 'marketing' | 'utility' | 'authentication' | 'followup';
  variables?: string[];
  language: 'ar' | 'en';
  created_at: string;
  created_by: string;
  is_active: boolean;
  usage_count: number;
}

// ========================================
// CHAT TYPES
// ========================================

export interface Chat {
  id: string;
  name?: string;
  type: 'private' | 'group';
  participant_ids: string[];
  participants: {
    id: string;
    name: string;
    photo_url?: string;
  }[];
  last_message?: {
    text: string;
    sender_id: string;
    sender_name: string;
    created_at: string;
  };
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  chat_id: string;
  text: string;
  sender_id: string;
  created_at: string;
}

export interface GlobalChatMessage {
  id: string;
  text: string;
  sender_id: string;
  created_at: string;
}

// ========================================
// APP SETTINGS TYPES
// ========================================

export interface AppSettings {
  id: string;
  dashboard_background_image?: string;
  dashboard_background_color?: string;
  company_name?: string;
  company_logo?: string;
  updated_at: string;
  updated_by?: string;
}

// ========================================
// UI TYPES
// ========================================

export type NavItem = {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label?: string;
  disabled?: boolean;
  badge?: number;
  roles?: UserRole[];
};

export type NavItemGroup = {
  title?: string;
  items: NavItem[];
};

// ========================================
// AUTH TYPES
// ========================================

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  photo_url?: string;
}

// ========================================
// FORM TYPES
// ========================================

export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  phone?: string;
}

// ========================================
// STATS TYPES (for Dashboard)
// ========================================

export interface DashboardStats {
  todayClients?: number;
  activeClients?: number;
  underReview?: number;
  profitShare?: number;
  todayTasks?: number;
  approvedClients?: number;
  totalClients?: number;
  pendingTasks?: number;
  completedTasks?: number;
  totalTasks?: number;
}

// ========================================
// PROFIT SHARE CONFIGURATION
// ========================================

export const PROFIT_SHARES: Record<UserRole, number> = {
  admin: 0.20,           // 20%
  moderator: 0.15,       // 15%
  pr: 0.10,              // 10%
  creative: 0.08,        // 8%
  designer: 0.08,        // 8%
  content: 0.05,         // 5%
  market_researcher: 0.05, // 5%
  media_buyer: 0.12,     // 12%
  team_leader: 0.15,     // 15%
};

// ========================================
// ROLE DISPLAY NAMES
// ========================================

export const ROLE_NAMES: Record<UserRole, string> = {
  admin: 'مدير النظام',
  moderator: 'مشرف',
  pr: 'علاقات عامة',
  market_researcher: 'باحث تسويق',
  creative: 'مبدع',
  content: 'كاتب محتوى',
  designer: 'مصمم',
  media_buyer: 'مشتري إعلانات',
  team_leader: 'قائد فريق',
};

// ========================================
// ROLE PERMISSIONS
// ========================================

export interface RolePermissions {
  canManageUsers: boolean;
  canManageClients: boolean;
  canDeleteClients: boolean;
  canManageAccounts: boolean;
  canManageSettings: boolean;
  canViewAllAttendance: boolean;
  canManageTransactions: boolean;
  canManageCourses: boolean;
  canViewReports: boolean;
  canExportData: boolean;
}

export const getRolePermissions = (role: UserRole): RolePermissions => {
  switch (role) {
    case 'admin':
      return {
        canManageUsers: true,
        canManageClients: true,
        canDeleteClients: true,
        canManageAccounts: true,
        canManageSettings: true,
        canViewAllAttendance: true,
        canManageTransactions: true,
        canManageCourses: true,
        canViewReports: true,
        canExportData: true,
      };
    case 'moderator':
    case 'team_leader':
      return {
        canManageUsers: false,
        canManageClients: true,
        canDeleteClients: true,
        canManageAccounts: false,
        canManageSettings: false,
        canViewAllAttendance: true,
        canManageTransactions: false,
        canManageCourses: true,
        canViewReports: true,
        canExportData: true,
      };
    default:
      return {
        canManageUsers: false,
        canManageClients: false,
        canDeleteClients: false,
        canManageAccounts: false,
        canManageSettings: false,
        canViewAllAttendance: false,
        canManageTransactions: false,
        canManageCourses: false,
        canViewReports: false,
        canExportData: false,
      };
  }
};
