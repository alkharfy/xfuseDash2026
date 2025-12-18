'use client';

import { useState } from 'react';
import { Attendance, User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, FileSpreadsheet } from 'lucide-react';
import { generatePayrollExport } from '@/lib/attendance-utils';
import { useToast } from '@/hooks/use-toast';

interface Props {
  attendanceRecords: Attendance[];
  users: User[];
}

export default function PayrollExport({ attendanceRecords, users }: Props) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const { toast } = useToast();

  const payrollData = generatePayrollExport(attendanceRecords, selectedMonth, selectedYear);

  const exportToCSV = () => {
    const headers = [
      'اسم الموظف',
      'رقم الموظف',
      'ساعات العمل العادية',
      'ساعات العمل الإضافية',
      'أيام الغياب',
      'أيام الإجازة المدفوعة',
      'أيام التأخير',
      'النقاط',
    ];

    const rows = payrollData.map(data => [
      data.user_name,
      data.employee_id || '-',
      data.total_regular_hours,
      data.total_overtime_hours,
      data.total_absence_days,
      data.total_paid_leave_days,
      data.late_days,
      data.total_points,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `payroll_${selectedYear}_${selectedMonth}.csv`;
    link.click();

    toast({
      title: 'تم التصدير',
      description: 'تم تصدير كشف الرواتب بنجاح',
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>تصدير كشف الرواتب</CardTitle>
            <CardDescription>تقرير شهري لحساب الرواتب</CardDescription>
          </div>
          <div className="flex gap-2">
            <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {new Date(2024, i).toLocaleLString('ar', { month: 'long' })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[2024, 2025, 2026].map(year => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={exportToCSV}>
              <Download className="h-4 w-4 ml-2" />
              تصدير CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الموظف</TableHead>
              <TableHead>ساعات عادية</TableHead>
              <TableHead>ساعات إضافية</TableHead>
              <TableHead>غياب</TableHead>
              <TableHead>إجازة مدفوعة</TableHead>
              <TableHead>تأخير</TableHead>
              <TableHead>النقاط</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payrollData.map((data) => (
              <TableRow key={data.user_id}>
                <TableCell className="font-medium">{data.user_name}</TableCell>
                <TableCell>{data.total_regular_hours.toFixed(1)}</TableCell>
                <TableCell>{data.total_overtime_hours.toFixed(1)}</TableCell>
                <TableCell>{data.total_absence_days}</TableCell>
                <TableCell>{data.total_paid_leave_days}</TableCell>
                <TableCell>{data.late_days}</TableCell>
                <TableCell>{data.total_points}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
