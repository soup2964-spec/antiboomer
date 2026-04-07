import { redirect } from "next/navigation";

/** Legacy URL; email template is step 2 of campaign setup on bulk-tools. */
export default function CampaignTemplatePage() {
  redirect("/dashboard/bulk-tools?step=template");
}
