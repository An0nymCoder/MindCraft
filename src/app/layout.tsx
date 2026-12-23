import type { Metadata, Viewport } from "next";
import { Courier_Prime, Michroma } from "next/font/google";
import "./globals.css";

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier-prime",
  display: "swap",
});

const michroma = Michroma({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-michroma",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MINDCRAFT — My Life OS",
  description:
    "Organize your life. Control your time. Build your future. Système d'exploitation personnel complet pour web et mobile.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MINDCRAFT",
  },
};

export const viewport: Viewport = {
  themeColor: "#5C7A3C",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${courierPrime.variable} ${michroma.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#F7D94C] selection:text-[#2E3A24]">
        {children}
      </body>
    </html>
  );
}
