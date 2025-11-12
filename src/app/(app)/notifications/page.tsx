import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { NotificationsView } from '@/components/notifications/notifications-view';

export default async function NotificationsPage() {
  const supabase = await createServerClient();

  // Get authenticated user
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect('/login');
  }

  // Get user details from users table
  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('uid', authUser.id)
    .single();

  if (!user) {
    redirect('/login');
  }

  // Get all notifications for this user
  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <>
      <PageHeader title="الإشعارات" description="جميع إشعاراتك" showNotifications={false} />
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <NotificationsView notifications={notifications || []} userId={user.id} />
      </div>
    </>
  );
}
