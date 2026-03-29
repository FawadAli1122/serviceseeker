import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/layout/Providers'
import { getSiteSettings, buildCustomCss } from '@/lib/site-settings'

const inter = Inter({ subsets: ['latin'] })

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    title: {
      default: `${settings.site_name} — Find Local Service Providers`,
      template: `%s | ${settings.site_name}`,
    },
    description:
      settings.tagline ??
      'Connect with trusted local service providers. Find skilled professionals for plumbing, electrical, cleaning, and more.',
    keywords: ['service providers', 'local services', 'home services', 'freelancers', 'contractors'],
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: process.env.NEXT_PUBLIC_APP_URL,
      siteName: settings.site_name,
    },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings()
  const customCss = buildCustomCss(settings)

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Inject dynamic brand CSS variables from site settings */}
        <style dangerouslySetInnerHTML={{ __html: customCss }} />
      </head>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
