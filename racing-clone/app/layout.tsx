import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Geist } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { SITE_URL } from "@/app/config/site";
import { sponsorfiClerkAppearance } from "@/app/lib/clerk/appearance";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sponsorfi - Get motorsports sponsorship",
  description:
    "Find sponsors, manage outreach, and send proposals for your racing program—all in one place.",
  applicationName: "Sponsorfi",
  keywords: ["Sponsorfi"],
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Sponsorfi - Get motorsports sponsorship",
    description:
      "Find sponsors, manage outreach, and send proposals for your racing program—all in one place.",
    url: SITE_URL,
    siteName: "Sponsorfi",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@jackfriks",
    title: "Sponsorfi - Get motorsports sponsorship",
    description:
      "Find sponsors, manage outreach, and send proposals for your racing program—all in one place.",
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
        <Script
          src="https://cdn.promotekit.com/pk.js"
          strategy="afterInteractive"
          data-promotekit="d101ac4d-2a31-406b-a2c7-8e684751ad53"
        />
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
