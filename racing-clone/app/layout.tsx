import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { SITE_URL } from "@/app/config/site";
import { sponsorfiClerkAppearance } from "@/app/lib/clerk/appearance";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sponsorfi - social media scheduling for everyone",
  description:
    "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
  applicationName: "Sponsorfi",
  keywords: ["Sponsorfi"],
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Sponsorfi",
    description:
      "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
    url: SITE_URL,
    siteName: "Sponsorfi",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@jackfriks",
    title: "Sponsorfi",
    description:
      "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="corporate" suppressHydrationWarning>
      <body className={geist.className} suppressHydrationWarning>
        <ClerkProvider
          signInUrl="/signin"
          signUpUrl="/create-account"
          appearance={sponsorfiClerkAppearance}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
