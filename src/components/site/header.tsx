'use client';

import { T } from '@/components/site/locale';
import { siteConfig } from '@/content/site';
import { Check, ExternalLink, MapPin, Share2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

const CJK = /[\u4e00-\u9fff]/;

function HeaderButton({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background/80 px-4 text-muted-foreground text-sm backdrop-blur-sm transition-all hover:border-primary hover:text-foreground"
    >
      {label}
      {href.startsWith('http') && <ExternalLink className="h-3.5 w-3.5" />}
    </a>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: siteConfig.title,
          text: siteConfig.description,
          url,
        });
        return;
      } catch {
        return;
      }
    }

    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background/80 px-4 text-muted-foreground text-sm backdrop-blur-sm transition-all hover:border-primary hover:text-foreground"
    >
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      <T>{copied ? 'Copied' : 'Share'}</T>
    </button>
  );
}

/** The home header. `profile` swaps in another language's profile (the /zh page). */
export default function SiteHeader({
  profile = siteConfig.profile,
}: {
  profile?: typeof siteConfig.profile;
} = {}) {
  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <header className="flex flex-col gap-y-4">
      <div className="flex items-start justify-between gap-4">
        {profile.avatar ? (
          <Image
            src={profile.avatar}
            alt="Profile photo"
            width={100}
            height={100}
            priority
            sizes="100px"
            className="h-[100px] w-[100px] rounded-full object-cover"
          />
        ) : (
          <div className="flex h-[100px] w-[100px] items-center justify-center rounded-full bg-primary/10 font-cal text-3xl text-primary">
            {initials}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <ShareButton />
          {profile.actions.map((action) => (
            <HeaderButton
              key={action.href}
              href={action.href}
              label={action.label}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-x-2">
        <h1 className="min-w-0 bg-transparent font-cal text-4xl text-foreground md:text-5xl lg:text-6xl">
          {profile.name}
          {profile.chineseName && (
            <span
              lang={CJK.test(profile.chineseName) ? 'zh-Hant-HK' : 'en'}
              className="ml-3 align-baseline font-sans text-2xl text-muted-foreground md:text-3xl lg:text-4xl"
            >
              {profile.chineseName}
            </span>
          )}
        </h1>
      </div>

      <div
        className="prose prose-sm dark:prose-invert lg:prose-lg prose-p:m-0 [&_p+p]:mt-2 max-w-none prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-headings:font-cal prose-p:text-foreground text-foreground"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted local config content
        dangerouslySetInnerHTML={{ __html: profile.bioHtml }}
      />

      {profile.pillars.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-3">
          {profile.pillars.map((pillar) => (
            <li
              key={pillar.title}
              className="flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <span className="font-cal text-foreground text-lg leading-snug">
                {pillar.title}
              </span>
              <span className="text-muted-foreground text-sm leading-relaxed">
                {pillar.text}
              </span>
            </li>
          ))}
        </ul>
      )}

      {profile.credentials.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">
            <T>Certifications</T>
          </span>
          {profile.credentials.map((credential) => (
            <span
              key={credential.name}
              title={`${credential.fullName} (${credential.issuer})`}
              className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background/80 px-3 text-foreground"
            >
              {credential.name}
              {credential.inProgress && (
                <span className="text-muted-foreground">
                  · <T>in progress</T>
                </span>
              )}
            </span>
          ))}
        </div>
      )}

      {(profile.handle || profile.role || profile.location) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground text-sm">
          {profile.handle && <span>{profile.handle}</span>}
          {profile.role && <span>{profile.role}</span>}
          {profile.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {profile.location}
            </span>
          )}
        </div>
      )}
    </header>
  );
}
