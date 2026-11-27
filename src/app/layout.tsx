import type { Metadata } from "next";
import { Bebas_Neue, Manrope } from "next/font/google";
import { Nav } from "@/components/Nav";
import "./globals.css";

const display = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Toro — Muay Thai Competition Platform",
  description:
    "Discover events, register with a Toro ID, and auto-bracket fighters by gender with a 10 lb weight margin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} antialiased`}>
        <div className="shell">
          <Nav />
          {children}
        </div>
      </body>
    </html>
  );
}
