'use client';

import { useState, useEffect } from 'react';
import { useSupabaseQuery, useSupabaseMutation } from '@/hooks/supabase';
import { Attendance, User, LeaveRequest, AttendanceStats } from '@/lib/types';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format, formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Clock, LogIn, LogOut, MapPin, TrendingUp, TrendingDown, Award, AlertTriangle } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  isWorkDay, 
  isWithinCheckInWindow, 
  isCheckOutAvailable,
  calculateAttendanceStats,
  getStatusLabel,
  getStatusColor,
  getWorkLocationLabel,
  formatDuration,
  DEFAULT_SHIFT,
  intervalToHours
} from '@/lib/attendance-utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import EmployeeDashboard from '@/components/attendance/employee-dashboard';
import ManagerDashboard from '@/components/attendance/manager-dashboard';

export default function AttendancePage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();
  const supabase = createBrowserClient();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('uid', authUser.id)
          .single();
        if (error) {
          console.error('Error fetching user:', error);
        }
        if (data) setCurrentUser(data);
      }
    };
    fetchCurrentUser();
  }, []);

  const {
    data: attendanceRecords,
    isLoading,
    refetch,
  } = useSupabaseQuery<Attendance>({
    table: 'attendance',
    select: '*, user:users(id, name, photo_url, role, employee_id)',
    filter: currentUser?.role === 'admin' ? {} : { user_id: currentUser?.id },
    realtime: true,
    enabled: !!currentUser, // Only run query when currentUser is loaded
  });

  useEffect(() => {
    if (attendanceRecords && currentUser) {
      const today = format(new Date(), 'yyyy-MM-dd');
      const record = attendanceRecords.find(
        (r) => r.user_id === currentUser.id && r.date === today
      );
      setTodayAttendance(record || null);
    }
  }, [attendanceRecords, currentUser]);

  const isManager = currentUser?.role === 'admin' || currentUser?.role === 'team_leader';

  // Show loading only if currentUser is not loaded OR if data is loading after currentUser is loaded
  if (!currentUser || (currentUser && isLoading)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="نظام الحضور والانصراف"
        description={isManager ? "إدارة شاملة لحضور الموظفين" : "متابعة حضورك وإنجازاتك"}
      />

      {isManager ? (
        <ManagerDashboard
          currentUser={currentUser}
          attendanceRecords={attendanceRecords || []}
          todayAttendance={todayAttendance}
          onRefetch={refetch}
        />
      ) : (
        <EmployeeDashboard
          currentUser={currentUser}
          attendanceRecords={attendanceRecords || []}
          todayAttendance={todayAttendance}
          onRefetch={refetch}
        />
      )}
    </div>
  );
}
