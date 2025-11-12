'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarRail,
} from '@/components/ui/sidebar';
import { navItems } from '@/lib/constants';
import type { User } from '@supabase/supabase-js';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { LogOut } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/(auth)/auth.actions';
import { Button } from '../ui/button';

export function AppSidebar({ user }: { user: User | null }) {
  const pathname = usePathname();

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0].substring(0, 2);
  };

  return (
    <Sidebar collapsible="icon" side="right">
      <SidebarHeader>
        <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="h-8 w-8 text-primary">
                <rect width="256" height="256" fill="none" />
                <path d="M128,24a104,104,0,1,0,104,104A104.2,104.2,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Z" opacity="0.2" />
                <path d="M208.2,78.2a88.1,88.1,0,0,0-109-29.4L133.5,83.1a32,32,0,0,1,38.3,46.1l35.6,35.6a88.2,88.2,0,0,0,.8-86.6Z" fill="currentColor" className="text-primary" />
                <path d="M47.8,177.8a88.1,88.1,0,0,0,109,29.4L122.5,172.9a32,32,0,0,1-38.3-46.1L48.6,91.2a88.2,88.2,0,0,0-.8,86.6Z" fill="currentColor" className="text-accent" />
            </svg>
           <div className="group-data-[collapsed=icon]:hidden">
              <h1 className="text-xl font-semibold">XFuse</h1>
           </div>
          <SidebarTrigger className="ml-auto" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((group, index) => (
            <SidebarGroup key={index} className="p-1">
              {group.title && (
                <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
              )}
              {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    tooltip={{ children: item.title }}
                  >
                    <a href={item.href}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarGroup>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 p-2">
           <Avatar className="h-10 w-10">
              <AvatarImage src={user?.user_metadata.avatar_url} />
              <AvatarFallback>{getInitials(user?.user_metadata.name || user?.email || 'U')}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col truncate group-data-[collapsed=icon]:hidden">
              <span className="font-semibold text-sm truncate">{user?.user_metadata.name || 'مستخدم'}</span>
              <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
            </div>
            <form action={logout} className="ml-auto group-data-[collapsed=icon]:hidden">
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="تسجيل الخروج">
                <LogOut className="h-4 w-4" />
              </Button>
            </form>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
