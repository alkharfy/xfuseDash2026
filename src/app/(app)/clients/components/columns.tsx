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

export const columns: ColumnDef<Client>[] = [
  {
    accessorKey: 'name',
    header: 'الاسم',
  },
  {
    accessorKey: 'phone',
    header: 'الهاتف',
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