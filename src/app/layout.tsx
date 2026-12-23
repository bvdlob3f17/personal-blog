import type { Metadata } from 'next';
import './globals.css';
import { siteConfig } from '@/config/site';
import { getDataSourceMode } from '@/lib/content/repository';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { CommandPalette } from '@/components/search/CommandPalette';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.fullTitle,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.heroBio,
  alternates: {
    types: {
      'application/rss+xml': '/rss.xml',
    },
  },
  openGraph: {
    title: siteConfig.fullTitle,
    description: siteConfig.heroBio,
    type: 'website',
    locale: 'zh_CN',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const mode = getDataSourceMode();

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="ambient-canvas min-h-screen text-zinc-900 antialiased transition-colors duration-300 dark:text-zinc-100">
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <DemoBanner mode={mode} />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 sm:px-6">
              {children}
            </main>
            <Footer />
          </div>
          <CommandPalette />
        </ThemeProvider>
      </body>
    </html>
  );
}
