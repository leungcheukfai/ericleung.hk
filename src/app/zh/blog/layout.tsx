import BlogHeader from '@/components/site/blog-header';
import SiteFooter from '@/components/site/footer';
import { SiteLocaleProvider } from '@/components/site/locale';
import SiteThemeWrapper from '@/components/site/theme-wrapper';
import { siteConfig } from '@/content/site';
import { zhFooterNotice } from '@/content/site-zh';
import type { ReactNode } from 'react';

/** The Cantonese blog: the English blog's frame, in Chinese. */
export default function ZhBlogLayout({ children }: { children: ReactNode }) {
  return (
    <SiteThemeWrapper
      themeName={siteConfig.theme.preset}
      darkMode={siteConfig.theme.darkMode}
      accentColor={siteConfig.theme.accentColor}
    >
      <SiteLocaleProvider locale="zh">
        <main
          lang="zh-Hant-HK"
          className="container mx-auto flex min-h-screen w-full flex-col items-center gap-y-5 px-4 pt-16 pb-16"
        >
          <div className="h-full w-full max-w-3xl">
            <div className="flex flex-col gap-y-8">
              <div className="animate-fade-in">
                <BlogHeader lang="zh" />
              </div>
              {children}
              <SiteFooter notice={zhFooterNotice} />
            </div>
          </div>
        </main>
      </SiteLocaleProvider>
    </SiteThemeWrapper>
  );
}
