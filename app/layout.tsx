import type { Metadata } from "next";
import { Hind_Siliguri, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { Marquee } from "@/components/shop/Marquee";

const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const notoBn = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GenZ Shop — বাংলাদেশের সেরা অনলাইন শপ",
  description:
    "GenZ Shop — Electronics, Fashion, Home & Living, Beauty, Books। ফ্রি হোম ডেলিভারি, ক্যাশ অন ডেলিভারি, বিকাশ/নগদ পেমেন্ট।",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className={`${hind.variable} ${notoBn.variable}`}>
      <body>
        {/* Marquee at the very TOP — visible across the whole site */}
        <Marquee />
        {children}
      </body>
    </html>
  );
}
