import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Stanley Cup Predictor",
  description: "AI-powered NHL playoff prediction engine using advanced hockey analytics",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-rink-dark antialiased">
        <Nav />
        <main className="min-h-screen">{children}</main>
        <footer className="border-t border-rink-border py-6 text-center text-sm text-slate-500 mt-16">
          Data via NHL Stats API · Built with Next.js + Python
        </footer>
      </body>
    </html>
  );
}
