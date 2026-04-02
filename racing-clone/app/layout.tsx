import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "sponsorly - social media scheduling for everyone",
  description: "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
  applicationName: "sponsorly",
  keywords: ["sponsorly"],
  openGraph: {
    title: "sponsorly",
    description: "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
    url: "https://www.post-bridge.com",
    siteName: "sponsorly",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@jackfriks",
    title: "sponsorly",
    description: "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="corporate" suppressHydrationWarning>
      <body className={geist.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
