'use client';

import { Attendance, User, TeamAttendanceStats } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

interface Props {
  attendanceRecords: Attendance[];
  users: User[];
  teamStats: TeamAttendanceStats;
}

export default function AnalyticsDashboard({ attendanceRecords, users, teamStats }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          لوحة التحليلات
        </CardTitle>
        <CardDescription>تحليلات متقدمة لأداء الفريق</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">قريباً: رسوم بيانية وتحليلات متقدمة</p>
      </CardContent>
    </Card>
  );
}
