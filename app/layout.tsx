import type { Metadata } from "next";
import { Dela_Gothic_One, M_PLUS_Rounded_1c } from "next/font/google";
import "./globals.css";

const delaGothic = Dela_Gothic_One({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const mplus = M_PLUS_Rounded_1c({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "700", "800"],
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
      <body className={`${delaGothic.variable} ${mplus.variable} antialiased`}>{children}</body>
    </html>
  );
}
