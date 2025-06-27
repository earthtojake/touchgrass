import "./globals.css";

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
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/icon0.svg", type: "image/svg+xml" },
      { url: "/icon1.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/apple-icon.png",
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
  authors: [{ name: "Your Name" }],
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  robots: "index, follow",
  openGraph: {
    title: "touchgrass.fm",
    description: "Stop touching your phone. Start touching grass.",
    images: ["/media/preview1.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "touchgrass.fm",
    description: "Stop touching your phone. Start touching grass.",
    images: ["/media/preview1.png"],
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
      <meta name="apple-mobile-web-app-title" content="touchgrass.fm" />
      <body className={`${jersey15.className} antialiased`}>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
