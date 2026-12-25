'use client';
import { Compass, House, Library, MessagesSquare, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Nav({ profile, kind }: { profile: string; kind: 'top' | 'tabs' }) {
  const path = usePathname();
  const items = [
    ['/', 'Home', House], ['/esplora', 'Esplora', Compass], ['/libreria', 'Libreria', Library],
    ['/community', 'Community', MessagesSquare], [profile, 'Profilo', UserRound],
  ] as const;
  return (
    <nav className={kind === 'top' ? 'nav' : 'tabs'} aria-label={kind === 'top' ? 'Principale' : 'Principale, in basso'}>
      {items.map(([href, label, Icon]) => {
        const on = href === '/' ? path === '/' : path.startsWith(href) || (href === '/esplora' && path.startsWith('/anime/'));
        return <Link key={label} href={href} aria-current={on ? 'page' : undefined}>{kind === 'tabs' && <Icon size={22} aria-hidden />}{label}</Link>;
      })}
    </nav>
  );
}
