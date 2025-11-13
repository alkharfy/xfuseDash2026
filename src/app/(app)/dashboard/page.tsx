import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Users, DollarSign, Target, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { PROFIT_SHARES } from '@/lib/types';
import type { User } from '@/lib/types';
import { PageHeader } from '@/components/layout/page-header';
import { DashboardCharts } from './dashboard-client';
import { DashboardHero } from '@/components/dashboard/dashboard-hero';

type DashboardStats = {
  profitShare: string;
  todayClients?: number;
  activeClients?: number;
  underReview?: number;
  approved?: number;
  todayTasks?: number;
  myClients?: number;
  pendingTasks?: number;
  completedTasks?: number;
  totalTasks?: number;
};

async function getDashboardStats(userId: string, userRole: string): Promise<DashboardStats> {
  const supabase = await createServerClient();

  // Get today's date
  const today = new Date().toISOString().split('T')[0];

  // Common queries for all roles
  const { count: todayClientsCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', today);

  const { count: activeClientsCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .eq('transfer_status', 'active');

  const { count: underReviewCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'under_review');

  // Role-based stats
  let roleSpecificStats: Partial<DashboardStats> = {};

  if (userRole === 'admin' || userRole === 'moderator' || userRole === 'team_leader') {
    // Admin/Moderator stats
    const { count: approvedCount } = await supabase
      .from('clients')
      .select('*', { count: 'exact', head: true })
      .eq('transfer_status', 'approved');

    roleSpecificStats = {
      todayClients: todayClientsCount || 0,
      activeClients: activeClientsCount || 0,
      underReview: underReviewCount || 0,
      approved: approvedCount || 0,
    };
  } else if (userRole === 'pr') {
    // PR stats - only assigned clients
    const { count: myClientsCount } = await supabase
      .from('clients')
      .select('*', { count: 'exact', head: true })
      .eq('assigned_to_pr', userId);

    const { count: approvedCount } = await supabase
      .from('clients')
      .select('*', { count: 'exact', head: true })
      .eq('assigned_to_pr', userId)
      .eq('transfer_status', 'approved');

    roleSpecificStats = {
      todayTasks: todayClientsCount || 0,
      myClients: myClientsCount || 0,
      approved: approvedCount || 0,
      underReview: underReviewCount || 0,
    };
  } else {
    // Creative/Content/Researcher stats
    const { data: clients } = await supabase
      .from('clients')
      .select('service_requests')
      .or(`writing_responsible.eq.${userId},assigned_creative.eq.${userId}`);

    const totalTasks = clients?.length || 0;

    // Count completed tasks (simplified - can be enhanced)
    const completedTasks = clients?.filter((c: any) => {
      if (userRole === 'creative' || userRole === 'designer') {
        return c.creative_status === 'completed';
      } else if (userRole === 'content') {
        return c.content_status === 'completed';
      } else if (userRole === 'market_researcher') {
        return c.research_status === 'completed';
      }
      return false;
    }).length || 0;

    roleSpecificStats = {
      pendingTasks: totalTasks - completedTasks,
      completedTasks: completedTasks,
      totalTasks: totalTasks,
      underReview: underReviewCount || 0,
    };
  }

  // Calculate profit share (simplified - based on approved clients)
  const { count: approvedClientsCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .eq('transfer_status', 'approved');

  // Assuming average client value of 5000 EGP
  const averageClientValue = 5000;
  const totalRevenue = (approvedClientsCount || 0) * averageClientValue;
  const profitShare = totalRevenue * (PROFIT_SHARES[userRole as keyof typeof PROFIT_SHARES] || 0);

  return {
    ...roleSpecificStats,
    profitShare: profitShare.toLocaleString('ar-EG'),
  };
}

async function getRecentClients(userRole: string, userId: string) {
  const supabase = await createServerClient();

  let query = supabase
    .from('clients')
    .select('id, name, phone, status, transfer_status, created_at, registered_by')
    .order('created_at', { ascending: false })
    .limit(5);

  // Filter based on role
  if (userRole === 'pr') {
    query = query.eq('assigned_to_pr', userId);
  }

  const { data } = await query;
  return data || [];
}

export default async function DashboardPage() {
  const supabase = await createServerClient();

  // Get authenticated user
  const { data: { user: authUser } } = await supabase.auth.getUser();

  if (!authUser) {
    redirect('/login');
  }

  // Get user details from users table
  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('uid', authUser.id)
    .single();

  if (!user) {
    redirect('/login');
  }

  const stats = await getDashboardStats(user.id, user.role);
  const recentClients = await getRecentClients(user.role, user.id);

  // Define stats cards based on role
  const getStatsCards = () => {
    if (user.role === 'admin' || user.role === 'moderator' || user.role === 'team_leader') {
      return [
        { title: 'عملاء اليوم', value: stats.todayClients?.toString() || '0', icon: Users, color: 'text-sky-500' },
        { title: 'العملاء النشطون', value: stats.activeClients?.toString() || '0', icon: Activity, color: 'text-emerald-500' },
        { title: 'قيد المراجعة', value: stats.underReview?.toString() || '0', icon: Target, color: 'text-amber-500' },
        { title: 'حصة الأرباح', value: `${stats.profitShare} ج.م`, icon: DollarSign, color: 'text-rose-500' },
      ];
    } else if (user.role === 'pr') {
      return [
        { title: 'مهام اليوم', value: stats.todayTasks?.toString() || '0', icon: Clock, color: 'text-sky-500' },
        { title: 'عملاء معتمدون', value: stats.approved?.toString() || '0', icon: CheckCircle, color: 'text-emerald-500' },
        { title: 'إجمالي العملاء', value: stats.myClients?.toString() || '0', icon: Users, color: 'text-purple-500' },
        { title: 'حصة الأرباح', value: `${stats.profitShare} ج.م`, icon: DollarSign, color: 'text-rose-500' },
      ];
    } else {
      // Creative/Content/Researcher
      return [
        { title: 'مهام معلقة', value: stats.pendingTasks?.toString() || '0', icon: Clock, color: 'text-amber-500' },
        { title: 'مهام مكتملة', value: stats.completedTasks?.toString() || '0', icon: CheckCircle, color: 'text-emerald-500' },
        { title: 'إجمالي المهام', value: stats.totalTasks?.toString() || '0', icon: TrendingUp, color: 'text-purple-500' },
        { title: 'حصة الأرباح', value: `${stats.profitShare} ج.م`, icon: DollarSign, color: 'text-rose-500' },
      ];
    }
  };

  const statsCards = getStatsCards();

  const roleLabels: Record<string, string> = {
    'admin': 'مدير النظام',
    'moderator': 'مشرف',
    'pr': 'علاقات عامة',
    'creative': 'مبدع',
    'designer': 'مصمم',
    'content': 'كاتب محتوى',
    'market_researcher': 'باحث تسويق',
    'media_buyer': 'مشتري إعلانات',
    'team_leader': 'قائد فريق',
  };

  const roleLabel = roleLabels[user.role] || '';

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title={`مرحباً، ${user.name}`}
        description={roleLabel}
      />
      
      <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
        <DashboardHero />
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statsCards.map((stat) => (
            <Card
              key={stat.title}
              className="relative overflow-hidden border border-border/70 bg-card/80 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="pointer-events-none absolute inset-x-0 -top-10 h-24 bg-gradient-to-br from-primary/15 via-accent/10 to-transparent" />

              <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>

              <CardContent className="relative">
                <div className="text-2xl font-semibold tracking-tight">
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid gap-4">
          <DashboardCharts />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-7">
          {/* Activity Overview */}
          <Card className="col-span-1 md:col-span-4">
            <CardHeader>
              <CardTitle>نشاط هذا الأسبوع</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Progress Bars for Weekly Stats */}
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">العملاء الجدد</span>
                      <span className="text-sm text-muted-foreground">15</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">المهام المكتملة</span>
                      <span className="text-sm text-muted-foreground">28</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{width: '90%'}}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">المواعيد</span>
                      <span className="text-sm text-muted-foreground">12</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div className="bg-purple-600 h-2 rounded-full" style={{width: '60%'}}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">المتابعات</span>
                      <span className="text-sm text-muted-foreground">42</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div className="bg-orange-600 h-2 rounded-full" style={{width: '85%'}}></div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-4 border-t">
                  <h4 className="text-sm font-semibold mb-3">إجراءات سريعة</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <a href="/clients" className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                      <Users className="ml-2 h-4 w-4" />
                      العملاء
                    </a>
                    <a href="/attendance" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors">
                      <Clock className="ml-2 h-4 w-4" />
                      الحضوض
                    </a>
                    <a href="/reports" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors">
                      <TrendingUp className="ml-2 h-4 w-4" />
                      التقارير
                    </a>
                    <a href="/notifications" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors">
                      <Activity className="ml-2 h-4 w-4" />
                      الإشعارات
                    </a>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Clients */}
          <Card className="col-span-1 md:col-span-3">
            <CardHeader>
              <CardTitle>
                {user.role === 'admin' || user.role === 'moderator' || user.role === 'team_leader'
                  ? 'العملاء الجدد'
                  : 'عملائي الأخيرة'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentClients.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">لا توجد عملاء بعد</p>
                  </div>
                ) : (
                  recentClients.map((client: any) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{client.name}</p>
                        <p className="text-xs text-muted-foreground">{client.phone}</p>
                      </div>
                      <div className="text-left">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            client.transfer_status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : client.transfer_status === 'active'
                              ? 'bg-sky-100 text-sky-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {client.transfer_status === 'approved' && 'معتمد'}
                          {client.transfer_status === 'active' && 'نشط'}
                          {client.transfer_status === 'bad_client' && 'عميل سيء'}
                          {client.transfer_status === 'converted' && 'محول'}
                          {!client.transfer_status && 'جديد'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
