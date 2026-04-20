/**
 * Built-in email starter templates for the campaign composer.
 * Selecting a preset copies subject + body; users can edit freely afterward.
 * Copy is sponsorship-focused; bodies open with "Hi," then a blank line.
 */

export type EmailTemplatePreset = {
  id: string;
  title: string;
  summary: string;
  templateSubject: string;
  templateBody: string;
};

export const EMAIL_TEMPLATE_PRESETS: readonly EmailTemplatePreset[] = [
  {
    id: "tmpl_local_partner",
    title: "Season sponsorship intro",
    summary: "Roster ask + logo / digital visibility",
    templateSubject: "Sponsorship opportunity — {{company}}",
    templateBody: `Hi,

I'm {{sender_name}}. We're building our {{season}} sponsor roster and {{company}} looks like a strong fit for trackside and digital visibility with our program.

I'd love to share a simple sponsorship outline—logo placement, social mentions, and optional hospitality—scaled to what works for you.

Reply here and we can send a one-pager or set a quick call.

Thanks,
{{sender_name}}`,
  },
  {
    id: "tmpl_ai_receptionist",
    title: "AI receptionist",
    summary: "Trade value: AI receptionist + helmet logo for sponsorship",
    templateSubject: "Sponsorship opportunity — {{company}}",
    templateBody: `Hi,

I'm {{sender_name}}. I am a local kart racer looking to raise 1000 dollars in sponsorship. In return I can install an AI receptionist that books appointments for you when you're away from the phone and put your logo on my helmet. I recognize that most racing sponsorship proposals are a one way street so I am trying to do something different!

Thanks,
{{sender_name}}`,
  },
  {
    id: "tmpl_law_outreach",
    title: "Law firm — AI receptionist",
    summary: "Family-law angle: missed-call cost + AI receptionist for sponsorship",
    templateSubject: "{{company}} — missed call recovery for family law leads",
    templateBody: `Hi {{First_Name}},

I was looking at your practice and noticed you likely handle a high volume of sensitive inquiries. In family law, data shows that a missed call almost always results in the lead calling the next firm immediately.

Given a standard retainer of $2,500+, missing just one call per month is costing the firm at least $30,000 a year in lost revenue.

I am a local kart racer raising $1,000 in season sponsorship. In exchange for the sponsorship, I will install and configure a custom AI Receptionist for your firm.

The value proposition:

24/7 Response: It answers calls when your staff is in court or after hours.

Intake & Booking: It screens for case type and sends a notification directly to your email.

ROI: If the AI captures just one lead you would have otherwise missed, you have achieved a 150% return on the sponsorship.

I recognize that most sponsorship proposals are a one way street for the business so I am trying to do something different!

Best,
{{sender_name}}`,
  },
  {
    id: "tmpl_hvac",
    title: "HVAC template",
    summary: "HVAC missed-call stats + AI receptionist ROI for sponsorship",
    templateSubject: "stop losing HVAC leads to voicemail",
    templateBody: `Hi,

In the HVAC industry, data shows that 80% of callers will not leave a voicemail; they simply call the next contractor on the list. If you miss just one system replacement call, that's $10,000+ in revenue gone to a competitor.

I'm a local kart racer raising $1,000 in sponsorship for the {{season}} season. In return, I'm building and installing AI Receptionists for my partners.

The Math:

Instant Response: The AI answers your missed calls 24/7, answers pricing questions, and sends you a notification directly to your email.

The ROI: With an average lead value of $1,200, this system pays for the entire sponsorship the very first time it saves a lead you would have missed.

I recognize that most sponsorship proposals are a one way street for the business so I am trying to do something different!

Best,
{{sender_name}}`,
  },
  {
    id: "tmpl_roofing",
    title: "Roofing template",
    summary: "Roofing leak/leads angle + AI receptionist ROI for sponsorship",
    templateSubject: "don't miss $20k roofing leads while on-site",
    templateBody: `Hi,

In the roofing industry, if a homeowner with a leak hits a voicemail they call the next contractor. Given that your average roof replacement is $15,000+, missing just one of those calls is a massive hit to the bottom line.

I'm a local kart racer looking for a $1,000 season sponsor. In return, I'm installing custom AI Receptionists that ensure you never miss a lead again.

The Logic:

Instant Capture: The AI answers 24/7, schedules appointments, and notifies you via email.

Safety First: You can stay focused on the job site knowing every inquiry is being handled professionally.

The ROI: If the AI saves just one job you would have missed, you've earned a 500% return on this sponsorship.

Best,
{{sender_name}}`,
  },
  {
    id: "tmpl_dentist",
    title: "Dentist template",
    summary: "Dental practice intake + AI receptionist ROI for sponsorship",
    templateSubject: "automate your patient intake",
    templateBody: `Hi,

Data shows that 67% of patients will not leave a voicemail if they can't reach a live person when contacting a dental practice. If your team is busy with a check-out or on another line, you're likely losing high-value cases.

I'm a local kart racer raising $1,000 in sponsorship for the {{season}} season. In exchange, I am installing custom AI Dental Receptionists for my sponsors.

The Logic:

Zero-Hold Time: The AI answers 24/7, screens for new vs. existing patients, and books consultations directly notifying you via email.

After-Hours Growth: It captures the "evening callers" who are searching for a dentist after work when your office is closed.

The ROI: Since the lifetime value of a single new patient exceeds $1,500, the system pays for itself the very first time it saves a booking your staff would have missed.

I recognize that most sponsorship proposals are a one way street for the business so I am trying to do something different!

Best,
{{sender_name}}`,
  },
  {
    id: "tmpl_track_day",
    title: "Hospitality & activation",
    summary: "Race weekend hosting for sponsors",
    templateSubject: "Sponsor hospitality at our next race weekend?",
    templateBody: `Hi,

I'm {{sender_name}}. For {{season}} we'd love to host decision-makers from {{company}} at the track—garage tour, paddock access, and a relaxed walkthrough of how our sponsorship packages deliver brand impressions and fan engagement.

If that fits how you evaluate partnerships, reply and I'll send dates, deliverables, and a tiered menu.

Best,
{{sender_name}}`,
  },
  {
    id: "tmpl_social_media",
    title: "Digital & co-marketing",
    summary: "Tagged content + on-car or gear logo",
    templateSubject: "Sponsorship co-marketing — {{company}}",
    templateBody: `Hi,

I'm {{sender_name}}. Our {{season}} program includes steady race-week content and a highly engaged local fan base. We're proposing a light sponsorship layer for {{company}}: tagged posts, a dedicated feature, and logo presence on our car or team assets—aligned to your KPIs.

Happy to share a one-page deck with reach, examples, and clear tiers.

Thanks,
{{sender_name}}`,
  },
  {
    id: "tmpl_season_sponsor",
    title: "Tiered packages",
    summary: "Bronze / silver style sponsor levels",
    templateSubject: "{{season}} sponsorship tiers",
    templateBody: `Hi,

I'm {{sender_name}}. For {{season}} we're packaging sponsorship in a few clear tiers—logo placement, digital mentions, hospitality options, and optional activation—so brands like {{company}} can plug in without a heavy lift.

Could I send a one-pager with inclusions and pricing?

Appreciate your time,
{{sender_name}}`,
  },
  {
    id: "tmpl_cold_short",
    title: "Short sponsorship ask",
    summary: "Minimal, respectful opener",
    templateSubject: "Quick note — sponsorship opportunity",
    templateBody: `Hi,

I'm {{sender_name}}. We race in {{season}} and partner with brands for on-track and online visibility; {{company}} caught our eye as a natural alignment.

Would you be open to a short sponsorship summary?

Thanks,
{{sender_name}}`,
  },
  {
    id: "tmpl_follow_up",
    title: "Sponsorship follow-up",
    summary: "Second touch after no reply",
    templateSubject: "Following up — sponsorship",
    templateBody: `Hi,

I'm {{sender_name}} — following up on partnering for {{season}}. We're still filling our sponsor roster and {{company}} remains a strong fit for a straightforward logo + digital package (or a larger integration if you prefer).

Happy to send a one-pager or book a 10-minute call.

Thanks again,
{{sender_name}}`,
  },
] as const;

const PRESET_ID_SET = new Set(EMAIL_TEMPLATE_PRESETS.map((p) => p.id));

export function isEmailTemplatePresetId(id: string): boolean {
  return PRESET_ID_SET.has(id);
}

export function getEmailTemplatePresetById(id: string): EmailTemplatePreset | undefined {
  return EMAIL_TEMPLATE_PRESETS.find((p) => p.id === id);
}
