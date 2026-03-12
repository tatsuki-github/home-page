import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_JP, Oswald } from "next/font/google";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";import { ScrollToTop } from '@/components/ui/ScrollToTop';import "./globals.css";
import OpenLinksNewTab from '@/components/layout/OpenLinksNewTab';
import '@fortawesome/fontawesome-free/css/all.min.css';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "福岡ランナーズ基地",
  description: "福岡の陸上競技・ランニング情報サイト",
  icons: {
    icon: 'https://fabpro.jp/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSansJP.variable} ${oswald.variable} antialiased`}
      >
        <SessionProvider>
          {/* Postel's Law: スキップリンク — キーボード/スクリーンリーダーユーザーの効率的ナビゲーション */}
          <a
            href="#main"
            className="skip-to-content"
          >
            メインコンテンツへスキップ
          </a>
          <Header />
          <OpenLinksNewTab />
          {children}
          <ScrollToTop />
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
