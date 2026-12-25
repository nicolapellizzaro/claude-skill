import { redirect } from 'next/navigation';
import { requireUser } from '@/server/session';

export default async function Page() {
  redirect(`/u/${(await requireUser('/profilo')).username}`);
}
