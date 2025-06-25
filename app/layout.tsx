import type { Metadata } from "next";
import { Jersey_15 } from "next/font/google";
import "./globals.css";

const jersey15 = Jersey_15({ weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "touchsomegrass.xyz",
  description: "touch some grass",
  viewport:
    "width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no",
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "mobile-web-app-capable": "yes",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <meta name="viewport" content="width=device-width,initial-scale=1"></meta>
      <body className={`${jersey15.className} antialiased`}>{children}</body>
    </html>
  );
}
