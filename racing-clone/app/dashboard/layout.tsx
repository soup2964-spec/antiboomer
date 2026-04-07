import DashboardShell from "@/app/components/dashboard/DashboardShell";
import { CampaignOutreachProvider } from "@/app/contexts/CampaignOutreachContext";
import { ConnectedEmailsProvider } from "@/app/contexts/ConnectedEmailsContext";
import { FindEmailsSearchProvider } from "@/app/contexts/FindEmailsSearchContext";
import { SavedEmailListsProvider } from "@/app/contexts/SavedEmailListsContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <FindEmailsSearchProvider>
      <SavedEmailListsProvider>
        <ConnectedEmailsProvider>
          <CampaignOutreachProvider>
            <DashboardShell>{children}</DashboardShell>
          </CampaignOutreachProvider>
        </ConnectedEmailsProvider>
      </SavedEmailListsProvider>
    </FindEmailsSearchProvider>
  );
}
