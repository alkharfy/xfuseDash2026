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
    <div className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-8">
        {/* اليسار: زر السايدبار + العنوان */}
        <div className="flex items-center gap-3 min-w-0">
          <SidebarTrigger className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border/60 bg-card/70 shadow-sm md:hidden" />

          <div className="hidden md:flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md">
            <span className="text-xs font-bold tracking-tight">XF</span>
          </div>

          <div className="min-w-0 space-y-0.5">
            <h1 className="text-xl md:text-2xl font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent truncate">
              {title}
            </h1>
            {description && (
              <p className="text-xs md:text-sm text-muted-foreground truncate">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* اليمين: الإشعارات + الأكشنز */}
        <div className="flex items-center gap-2 shrink-0">
          {showNotifications && userId && <NotificationsBell userId={userId} />}
          {children}
          <SidebarTrigger className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border/60 bg-card/70 shadow-sm" />
        </div>
      </div>
    </div>
  );
}
