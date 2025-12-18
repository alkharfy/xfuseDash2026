'use client';

import { useState } from 'react';
import { Attendance, User, LeaveRequest, Holiday, AttendanceAdjustment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { ar } from 'date-fns/locale';
import { 
  Users, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  MapPin, 
  Download, 
  Calendar as CalendarIcon,
  Edit,
  CheckCircle,
  XCircle,
  FileText,
  PlusCircle,
  BarChart3
} from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSupabaseQuery, useSupabaseMutation } from '@/hooks/supabase';
import { 
  calculateTeamStats,
  generatePayrollExport,
  getStatusLabel,
  getStatusColor,
  getWorkLocationLabel,
  getLeaveTypeLabel,
  formatDuration,
  intervalToHours
} from '@/lib/attendance-utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import TeamOverview from '@/components/attendance/team-overview';
import AnalyticsDashboard from '@/components/attendance/analytics-dashboard';
import AttendanceManagement from '@/components/attendance/attendance-management';
import LeaveApproval from '@/components/attendance/leave-approval';
import PayrollExport from '@/components/attendance/payroll-export';
import HolidayManagement from '@/components/attendance/holiday-management';
import ShiftManagement from '@/components/attendance/shift-management';
import AttendanceSettingsComponent from '@/components/attendance/attendance-settings';

interface Props {
  currentUser: User;
  attendanceRecords: Attendance[];
  todayAttendance: Attendance | null;
  onRefetch: () => void;
}

export default function ManagerDashboard({ currentUser, attendanceRecords, todayAttendance, onRefetch }: Props) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const { toast } = useToast();
  const supabase = createBrowserClient();

  const { data: users } = useSupabaseQuery<User>({
    table: 'users',
    select: '*',
    filter: { active: true },
    realtime: true,
  });

  const { data: leaveRequests } = useSupabaseQuery<LeaveRequest>({
    table: 'leave_requests',
    select: '*, user:users!leave_requests_user_id_fkey(id, name, photo_url), reviewer:users!leave_requests_reviewed_by_fkey(id, name)',
    realtime: true,
  });

  const { data: holidays } = useSupabaseQuery<Holiday>({
    table: 'holidays',
    select: '*',
    realtime: true,
  });

  const teamStats = calculateTeamStats(attendanceRecords);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayRecords = attendanceRecords.filter(r => r.date === today);
  
  const checkedIn = todayRecords.filter(r => r.check_in && !r.check_out).length;
  const checkedOut = todayRecords.filter(r => r.check_out).length;
  const absent = (users?.length || 0) - todayRecords.length;
  const late = todayRecords.filter(r => r.is_late).length;
  const remote = todayRecords.filter(r => r.work_location === 'remote').length;
  const onLeave = todayRecords.filter(r => r.status === 'leave').length;

  const pendingLeaveRequests = leaveRequests?.filter(r => r.status === 'pending') || [];

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">حاضر الآن</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{checkedIn}</div>
            <p className="text-xs text-muted-foreground">موظف في العمل</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">انصرف</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{checkedOut}</div>
            <p className="text-xs text-muted-foreground">موظف</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متأخر</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{late}</div>
            <p className="text-xs text-muted-foreground">موظف</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">غائب</CardTitle>
            <Users className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{absent}</div>
            <p className="text-xs text-muted-foreground">موظف</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">عن بُعد</CardTitle>
            <MapPin className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{remote}</div>
            <p className="text-xs text-muted-foreground">موظف</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">في إجازة</CardTitle>
            <CalendarIcon className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600">{onLeave}</div>
            <p className="text-xs text-muted-foreground">موظف</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">
            <Users className="h-4 w-4 ml-2" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="h-4 w-4 ml-2" />
            التحليلات
          </TabsTrigger>
          <TabsTrigger value="attendance">
            <Clock className="h-4 w-4 ml-2" />
            الحضور
          </TabsTrigger>
          <TabsTrigger value="leaves">
            <CalendarIcon className="h-4 w-4 ml-2" />
            الإجازات
            {pendingLeaveRequests.length > 0 && (
              <Badge className="mr-2" variant="destructive">
                {pendingLeaveRequests.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="holidays">
            <CalendarIcon className="h-4 w-4 ml-2" />
            العطلات
          </TabsTrigger>
          <TabsTrigger value="shifts">
            <Clock className="h-4 w-4 ml-2" />
            المناوبات
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Edit className="h-4 w-4 ml-2" />
            الإعدادات
          </TabsTrigger>
          <TabsTrigger value="payroll">
            <FileText className="h-4 w-4 ml-2" />
            كشف الرواتب
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <TeamOverview
            users={users || []}
            attendanceRecords={attendanceRecords}
            todayRecords={todayRecords}
            teamStats={teamStats}
          />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <AnalyticsDashboard
            attendanceRecords={attendanceRecords}
            users={users || []}
            teamStats={teamStats}
          />
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          <AttendanceManagement
            currentUser={currentUser}
            attendanceRecords={attendanceRecords}
            users={users || []}
            onRefetch={onRefetch}
          />
        </TabsContent>

        <TabsContent value="leaves" className="space-y-4">
          <LeaveApproval
            currentUser={currentUser}
            leaveRequests={leaveRequests || []}
            onRefetch={onRefetch}
          />
        </TabsContent>

        <TabsContent value="holidays" className="space-y-4">
          <HolidayManagement
            currentUser={currentUser}
            holidays={holidays || []}
            onRefetch={onRefetch}
          />
        </TabsContent>

        <TabsContent value="shifts" className="space-y-4">
          <ShiftManagement
            currentUser={currentUser}
            users={users || []}
            onRefetch={onRefetch}
          />
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <AttendanceSettingsComponent currentUser={currentUser} />
        </TabsContent>

        <TabsContent value="payroll" className="space-y-4">
          <PayrollExport
            attendanceRecords={attendanceRecords}
            users={users || []}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
