'use client';

import { User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock } from 'lucide-react';

interface Props {
  currentUser: User;
  users: User[];
  onRefetch: () => void;
}

export default function ShiftManagement({ currentUser, users, onRefetch }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          إدارة المناوبات
        </CardTitle>
        <CardDescription>إنشاء وتعيين مناوبات العمل المختلفة</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">قريباً: إدارة المناوبات المخصصة للموظفين</p>
      </CardContent>
    </Card>
  );
}
