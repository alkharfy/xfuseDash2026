import type { z } from "zod";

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

export interface User {
  id: string; // UUID
  uid: string;
  email: string;
  role: UserRole;
  name: string;
  created_at: string; // TIMESTAMPTZ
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
  direct_manager_id?: string; // UUID
  job_title?: string;
  joined_at?: string; // TIMESTAMPTZ
  vacation_days: number;
  employee_id?: string;
  last_check_in_id?: string; // UUID
  updated_at: string; // TIMESTAMPTZ
}

export interface Client {
    id: string; // UUID
    name: string;
    phone: string;
    business_name?: string;
    business_field?: string;
    moderator_id?: string; // UUID
    social_media_links?: string;
    transfer_date?: string; // TIMESTAMPTZ
    status?: 'pending' | 'in_progress' | 'under_review' | 'completed';
    registered_by: string; // UUID
    registered_at: string; // TIMESTAMPTZ
    created_at: string; // TIMESTAMPTZ
    updated_at: string; // TIMESTAMPTZ
    basic_info?: { name?: string; email?: string; address?: string; notes?: string };
    assigned_to_pr?: string; // UUID
    pr_status?: 'pending' | 'in_progress' | 'under_review' | 'completed';
    pr_appointments?: { date: string; time: string; status: string }[];
    transfer_status?: 'active' | 'bad_client' | 'approved' | 'converted';
    service_requests: { marketResearch: boolean; content: boolean; creative: boolean; };
    offered_services?: { id: string; name: string; price: number; duration: string }[];
    market_research_files?: { fileName: string; fileUrl: string; uploadedAt: string; uploadedBy: string; category: string }[];
    researcher_comments?: string;
    research_status?: 'pending' | 'in_progress' | 'completed';
    market_research_summary?: string;
    creative_status?: 'in_progress' | 'completed' | 'cancelled';
    creative_notes?: string;
    content_calendar?: any[]; // Replace with specific type
    writing_responsible?: string; // UUID
    assigned_creative?: string; // UUID
    generated_assets?: { id: string; idea: string; prompt: string; url: string; aspect: string }[];
    content_status?: 'pending' | 'in_progress' | 'completed';
    content_tasks?: { title: string; dueDate: string; status: string; assignedTo: string }[];
    media_buyer_id?: string; // UUID
    media_plan?: { status: string; channels: string[]; budget: number; objective: string };
    campaigns?: any[]; // Replace with specific type
    final_agreement?: any; // Replace with specific type
    operational_data?: any; // Replace with specific type
    lead_info?: any; // Replace with specific type
    scope_of_work?: any; // Replace with specific type
    kpis?: any; // Replace with specific type
    access_credentials?: any; // Replace with specific type
    onboarding_info?: any; // Replace with specific type
    risk_management?: any; // Replace with specific type
    quality_assurance?: any; // Replace with specific type
    client_tickets?: any[]; // Replace with specific type
    activity_log?: any[]; // Replace with specific type
    reviews?: { id: string; rating: number; notes: string; reviewerId: string; createdAt: string }[];
    general_notes?: { id: string; text: string; userId: string; userName: string; createdAt: string; department: string }[];
}

export type NavItem = {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label?: string;
  disabled?: boolean;
};

export type NavItemGroup = {
  title?: string;
  items: NavItem[];
};
