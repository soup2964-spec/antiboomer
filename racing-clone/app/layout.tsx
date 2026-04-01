import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "post bridge - social media scheduling for everyone",
  description: "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
  applicationName: "post bridge",
  keywords: ["post bridge"],
  openGraph: {
    title: "post bridge",
    description: "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
    url: "https://www.post-bridge.com",
    siteName: "post bridge",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@jackfriks",
    title: "post bridge",
    description: "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="emerald">
      <body>{children}</body>
    </html>
  );
}
