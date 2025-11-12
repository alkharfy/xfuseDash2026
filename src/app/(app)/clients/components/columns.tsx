
'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { Client } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export const columns: ColumnDef<Client>[] = [
  {
    accessorKey: 'name',
    header: 'الاسم',
    cell: ({ row }) => {
      const client = row.original;
      const initials = client.name
        ? client.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
        : 'N/A';

      return (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={undefined} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{client.name || 'بدون اسم'}</div>
            <div className="text-sm text-muted-foreground">{client.basic_info?.email || client.phone}</div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'business_name',
    header: 'اسم النشاط',
  },
  {
    accessorKey: 'status',
    header: 'الحالة',
    cell: ({ row }) => {
      const status = row.original.status;
      let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'outline';
      if (status === 'completed') variant = 'default';
      if (status === 'in_progress') variant = 'secondary';
      return <Badge variant={variant}>{status}</Badge>;
    }
  },
  {
    accessorKey: 'transfer_status',
    header: 'حالة النقل',
     cell: ({ row }) => {
      const status = row.original.transfer_status;
      let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'outline';
      if (status === 'converted') variant = 'default';
      if (status === 'active') variant = 'secondary';
      if (status === 'bad_client') variant = 'destructive';
      return <Badge variant={variant}>{status}</Badge>;
    }
  },
    {
    accessorKey: 'registered_at',
    header: 'تاريخ التسجيل',
    cell: ({ row }) => {
      const date = new Date(row.original.registered_at);
      return (
        <span className="text-sm text-muted-foreground">
          {format(date, 'dd MMMM yyyy', { locale: ar })}
        </span>
      );
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const client = row.original;
      const router = useRouter();

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(client.id)}
            >
              نسخ ID العميل
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push(`/clients/${client.id}`)}>
              عرض تفاصيل العميل
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
