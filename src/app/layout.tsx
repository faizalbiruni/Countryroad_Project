import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "COUNTRY ROAD — Take a Break, Enjoy the Journey.",
    template: "%s · COUNTRY ROAD",
  },
  description:
    "COUNTRY ROAD — kedai kopi rustic dengan pemesanan online dan ambil sendiri di gerai. Pesan menu favoritmu, pilih jam pengambilan, bayar QRIS di kasir.",
  applicationName: "COUNTRY ROAD",
  keywords: ["coffee shop", "self pickup", "order online", "kopi", "pastry"],
  authors: [{ name: "COUNTRY ROAD" }],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#3A2B24",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-cream text-espresso antialiased">{children}</body>
    </html>
  );
}
