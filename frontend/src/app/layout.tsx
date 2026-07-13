import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'LaunchDesk - Everything a Business Needs. One Platform. Free Forever.',
  description: 'LaunchDesk provides free business tools, calculators, opportunities, grants, scholarships, and resources for entrepreneurs.',
  keywords: 'business tools, entrepreneurs, startup, grants, scholarships, business calculators, funding',
  authors: [{ name: 'LaunchDesk' }],
  creator: 'LaunchDesk',
  openGraph: {
    title: 'LaunchDesk - Business Tools & Opportunities',
    description: 'Everything a Business Needs. One Platform. Free Forever.',
    url: 'https://launchdesk.online',
    siteName: 'LaunchDesk',
    images: [
      {
        url: 'https://launchdesk.online/og-image.png',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LaunchDesk - Business Tools & Opportunities',
    description: 'Everything a Business Needs. One Platform. Free Forever.',
    images: ['https://launchdesk.online/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <main className="min-h-screen bg-background">
          {children}
        </main>
      </body>
    </html>
  );
}