import type { Metadata } from "next";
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
