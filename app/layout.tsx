import "./globals.css";

import type { Metadata } from "next";
import { Jersey_15 } from "next/font/google";

import { RootProvider } from "@/providers/RootProvider";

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
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0"
      />
      <body className={`${jersey15.className} antialiased`}>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
