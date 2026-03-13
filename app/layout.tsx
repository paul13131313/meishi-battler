import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  title: "名刺バトラー",
  description: "名刺の戦闘力を測定してバトル！",
  icons: {
    icon: "/favicon.png",
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "名刺バトラー",
    description: "名刺の戦闘力を測定してバトル！",
    images: [
      {
        url: "https://og-api-self.vercel.app/api/og?title=MEISHI%20BATTLER&category=Games%20%26%20Fun",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${playfair.variable} antialiased`}>{children}</body>
    </html>
  );
}
