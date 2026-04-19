import type { Metadata } from "next";
import ClientReactivatorClient from "./ClientReactivatorClient";

export const metadata: Metadata = {
  title: "Client reactivator | Sponsorfi",
  description:
    "Upload a CSV of leads and send personalized SMS messages from your device using the sms: link — no backend storage.",
};

export default function ClientReactivatorPage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <ClientReactivatorClient />
    </div>
  );
}
