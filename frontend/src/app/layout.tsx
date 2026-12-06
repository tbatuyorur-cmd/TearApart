import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Patrick_Hand } from "next/font/google";
import "./globals.css";

// Atkinson: okunabilirlik için tasarlanmış tek yazı (başlıklar en kalın kesimi). Patrick Hand: yalnızca defter karalamaları.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin", "latin-ext"],
});

const elYazisi = Patrick_Hand({
  variable: "--font-el-yazisi",
  weight: "400",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "TearApart",
  description: "Dersleri gün gün küçük adımlara bölen akademik asistan",
  appleWebApp: { capable: true, title: "TearApart", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fbfcff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${atkinson.variable} ${elYazisi.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">{children}</div>
      </body>
    </html>
  );
}
