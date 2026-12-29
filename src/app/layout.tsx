import "./globals.css";

export const metadata = {
  title: "Монета — Личный финансовый органайзер",
  description: "Управляй своими финансами удобно",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full">
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}