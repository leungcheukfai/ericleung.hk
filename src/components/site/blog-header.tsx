import { siteConfig } from '@/content/site';
import { zhProfile } from '@/content/site-zh';
import type { BlogLang } from '@/lib/blog';
import Image from 'next/image';
import Link from 'next/link';

const PILL =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background/80 px-4 text-sm text-muted-foreground backdrop-blur-sm transition-all hover:border-primary hover:text-foreground';

const NAV = {
  en: { home: '/', homeLabel: 'Home', blog: '/blog', blogLabel: 'Blog' },
  zh: { home: '/zh', homeLabel: '主頁', blog: '/zh/blog', blogLabel: '網誌' },
} as const;

/** Compact version of the home header: who wrote this, and the way back. */
export default function BlogHeader({ lang = 'en' }: { lang?: BlogLang }) {
  const profile = lang === 'zh' ? zhProfile : siteConfig.profile;
  const nav = NAV[lang];
  return (
    <header className="flex items-center justify-between gap-4">
      <Link href={nav.home} className="flex items-center gap-3">
        {profile.avatar ? (
          <Image
            src={profile.avatar}
            alt=""
            width={44}
            height={44}
            sizes="44px"
            className="h-11 w-11 rounded-full object-cover"
          />
        ) : null}
        <span className="font-cal text-foreground text-xl">{profile.name}</span>
      </Link>
      <nav className="flex items-center gap-2">
        <Link href={nav.home} className={PILL}>
          {nav.homeLabel}
        </Link>
        <Link href={nav.blog} className={PILL}>
          {nav.blogLabel}
        </Link>
      </nav>
    </header>
  );
}
