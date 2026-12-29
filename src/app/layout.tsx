import "./globals.css";

export const metadata = {
  metadataBase: new URL('https://moneta-finance-organizer-one.vercel.app'),
  title: 'Монета — Личный финансовый органайзер',
  description: 'Управляй своими финансами удобно, надежно и без подписок.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'Монета — Личный финансовый органайзер',
    description: 'Управляй своими финансами удобно, надежно и без подписок.',
    url: 'https://moneta-finance-organizer-one.vercel.app',
    siteName: 'Монета',
    images: ['/icon.svg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Монета — Личный финансовый органайзер',
    description: 'Управляй своими финансами удобно, надежно и без подписок.',
    images: ['/icon.svg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full">
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}