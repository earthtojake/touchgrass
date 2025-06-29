import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Jersey_15 } from "next/font/google";

import { RootProvider } from "@/providers/RootProvider";
const jersey15 = Jersey_15({ weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "touchgrass.fm",
  description: "Stop touching your phone. Start touching grass.",
  viewport:
    "width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no",
  manifest: "/manifest.json",
  themeColor: "#18320f",
  colorScheme: "dark",
  icons: {
    icon: [
      { url: "/apple-icon.png?v=2", sizes: "180x180", type: "image/png" },
      { url: "/icon0.svg?v=2", type: "image/svg+xml" },
      { url: "/icon1.png?v=2", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      {
        url: "/web-app-manifest-192x192.png?v=3",
        sizes: "192x192",
        type: "image/png",
      },
    ],
    shortcut: "/apple-icon.png?v=2",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "touchgrass.fm",
    "mobile-web-app-capable": "yes",
    "application-name": "touchgrass.fm",
    "msapplication-TileColor": "#18320f",
    "msapplication-config": "/browserconfig.xml",
  },
  // Additional metadata options
  keywords: ["focus", "productivity", "meditation"],
  referrer: "origin-when-cross-origin",
  robots: "index, follow",
  openGraph: {
    title: "touchgrass.fm",
    description: "Stop touching your phone. Start touching grass.",
    images: ["/touchgrass.png?v=1"],
  },
  twitter: {
    card: "summary_large_image",
    title: "touchgrass.fm",
    description: "Stop touching your phone. Start touching grass.",
    images: ["/touchgrass.png?v=1"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0"
      />
      <body className={`${jersey15.className} antialiased`}>
        <RootProvider>{children}</RootProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
