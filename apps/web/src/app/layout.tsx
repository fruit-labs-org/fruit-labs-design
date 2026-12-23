import type { Metadata, Viewport } from 'next';
import { DM_Sans } from 'next/font/google';
// Sets the theme before first paint so there is no flash.
import { themeScript } from '@fruit-labs/design/theme-script';
import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/styles.css';
import './globals.css';
import { Shell } from '@/components/Shell';
import { SITE } from '@/lib/site';

const font = DM_Sans({ subsets: ['latin'], variable: '--font-dm' });
const description = 'Free, open-source React component library with AI chat and agent UI, dark mode and an MCP server for Claude Code and Cursor.';

export const metadata: Metadata = {
  alternates: { canonical: './' },
  metadataBase: new URL(SITE),
  title: { default: 'Fruit Design: React UI components for AI apps', template: '%s · Fruit Design' },
  description,
  openGraph: { siteName: 'Fruit Design', description, type: 'website', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Fruit Design' }] },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Cloudflare Web Analytics (cookie-free). The token is public: it ships in every page.
// Forks: set NEXT_PUBLIC_CF_ANALYTICS_TOKEN to your own, or to an empty string to turn it off.
const cfToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN ?? 'c61645cab58e4198b04ef363601a4feb';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
        {cfToken && process.env.NODE_ENV === 'production' && (
          <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: cfToken })} />
        )}
      </body>
    </html>
  );
}
