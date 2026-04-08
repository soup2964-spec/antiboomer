import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { SITE_URL } from "@/app/config/site";
import { sponsorikClerkAppearance } from "@/app/lib/clerk/appearance";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sponsorik - social media scheduling for everyone",
  description:
    "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
  applicationName: "Sponsorik",
  keywords: ["Sponsorik"],
  openGraph: {
    title: "Sponsorik",
    description:
      "Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.",
    url: SITE_URL,
    siteName: "Sponsorik",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@jackfriks",
    title: "Sponsorik",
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
          appearance={sponsorikClerkAppearance}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
