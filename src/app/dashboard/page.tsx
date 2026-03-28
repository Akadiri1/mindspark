import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth';

export default async function DashboardIndex() {
  const session = await verifySession();
  if (!session || !session.userId) {
    redirect('/auth/login');
  }

  // Unified dashboard — redirect to the single learner dashboard
  redirect('/dashboard/learn');
}
