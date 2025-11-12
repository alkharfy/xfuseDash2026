import { AppSidebar } from '@/components/layout/app-sidebar';
import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset className="p-4 sm:p-6 lg:p-8">
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
