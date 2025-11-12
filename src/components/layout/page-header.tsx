'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { NotificationsBell } from '@/components/notifications/notifications-bell';
import { useEffect, useState } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { ThemeToggle } from './theme-toggle';

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  showNotifications?: boolean;
}

export function PageHeader({ title, description, children, showNotifications = true }: PageHeaderProps) {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUserId = async () => {
      const supabase = createBrowserClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (authUser) {
        const { data: user } = await supabase
          .from('users')
          .select('id')
          .eq('uid', authUser.id)
          .single();

        if (user) {
          setUserId(user.id);
        }
      }
    };

    getUserId();
  }, []);

  return (
    <div className="flex h-auto min-h-16 items-center gap-4 border-b bg-background/95 px-4 py-3 sticky top-0 z-30 backdrop-blur-sm md:px-6">
      <SidebarTrigger className="shrink-0 lg:hidden" />
      <div className="flex flex-1 items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold md:text-2xl truncate">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground truncate">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {children}
          <div className="flex items-center gap-1">
            {showNotifications && userId && <NotificationsBell userId={userId} />}
            <ThemeToggle />
          </div>
        </div>
      </div>
    </div>
  );
}
