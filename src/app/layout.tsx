import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "食生活改善アプリ",
  description: "食事の写真からAIが栄養を分析し、カロリー管理と運動提案をサポートします。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="font-sans antialiased bg-neutral-50 text-neutral-900">{children}</body>
    </html>
  );
}
