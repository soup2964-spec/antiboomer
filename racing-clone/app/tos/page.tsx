import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { CONTACT_EMAIL } from "@/app/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Sponsorfi",
  description: "Terms of Service for Sponsorfi, operated by TJK LLC.",
};

export default function TermsOfService() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-base-100">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
            Terms of Service
          </h1>
          <p className="text-sm text-base-content/60 mb-10">
            Last updated: April 12, 2026
          </p>

          <div className="prose prose-sm sm:prose-base max-w-none text-base-content/90">
            <h2>1. Agreement to Terms</h2>
            <p>
              These Terms of Service (&quot;Terms&quot;) constitute a legally
              binding agreement between you (&quot;User,&quot; &quot;you,&quot;
              or &quot;your&quot;) and <strong>TJK LLC</strong>{" "}
              (&quot;Company,&quot; &quot;we,&quot; &quot;us,&quot; or
              &quot;our&quot;), operating the Sponsorfi platform located at{" "}
              <strong>sponsorfi.io</strong> and any associated subdomains,
              mobile applications, or services (collectively, the
              &quot;Service&quot;).
            </p>
            <p>
              By accessing or using the Service, you agree to be bound by these
              Terms. If you do not agree, you must not access or use the
              Service.
            </p>

            <h2>2. Eligibility</h2>
            <p>
              You must be at least 18 years old and capable of forming a binding
              contract to use the Service. By using Sponsorfi, you represent and
              warrant that you meet these requirements.
            </p>

            <h2>3. Account Registration</h2>
            <p>
              To access certain features you must create an account. You agree
              to:
            </p>
            <ul>
              <li>Provide accurate, current, and complete information.</li>
              <li>Keep your login credentials confidential.</li>
              <li>
                Notify us immediately of any unauthorized use of your account.
              </li>
              <li>
                Accept responsibility for all activity that occurs under your
                account.
              </li>
            </ul>
            <p>
              We reserve the right to suspend or terminate accounts that violate
              these Terms or that remain inactive for an extended period.
            </p>

            <h2>4. Description of Service</h2>
            <p>
              Sponsorfi is a sponsorship outreach platform that helps racers
              discover local businesses, generate email leads, and manage
              outreach campaigns from a single dashboard. Features include lead
              generation tools, email templates, campaign tracking, and sponsor
              management.
            </p>

            <h2>5. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>
                Use the Service for any unlawful purpose or in violation of any
                applicable law or regulation, including anti-spam laws such as
                CAN-SPAM and GDPR.
              </li>
              <li>
                Send unsolicited bulk email or communications that violate
                applicable law.
              </li>
              <li>
                Impersonate any person or entity, or misrepresent your
                affiliation with any person or entity.
              </li>
              <li>
                Interfere with or disrupt the Service, servers, or networks.
              </li>
              <li>
                Attempt to gain unauthorized access to any part of the Service.
              </li>
              <li>
                Scrape, harvest, or collect data from the Service except through
                authorized means.
              </li>
              <li>
                Upload or transmit viruses, malware, or other harmful code.
              </li>
            </ul>

            <h2>6. Subscriptions &amp; Billing</h2>
            <p>
              Certain features of the Service are offered on a subscription
              basis. By subscribing, you agree to the pricing and payment terms
              presented at the time of purchase.
            </p>
            <ul>
              <li>
                Subscriptions renew automatically unless cancelled before the
                end of the current billing period.
              </li>
              <li>
                You may cancel your subscription at any time through your
                account settings. Cancellation takes effect at the end of the
                current billing cycle.
              </li>
              <li>
                We reserve the right to change pricing with at least 30 days
                advance notice.
              </li>
              <li>
                All fees are non-refundable except where required by applicable
                law.
              </li>
            </ul>

            <h2>7. Intellectual Property</h2>
            <p>
              The Service and all content, features, and functionality
              (including but not limited to text, graphics, logos, and software)
              are the exclusive property of TJK LLC and are protected by
              copyright, trademark, and other intellectual property laws.
            </p>
            <p>
              You retain ownership of any content you submit through the
              Service. By submitting content, you grant us a non-exclusive,
              worldwide, royalty-free license to use, store, and display that
              content solely for the purpose of providing the Service.
            </p>

            <h2>8. User Data &amp; Privacy</h2>
            <p>
              Your use of the Service is also governed by our{" "}
              <Link href="/privacy-policy" className="link link-primary">
                Privacy Policy
              </Link>
              , which is incorporated into these Terms by reference.
            </p>

            <h2>9. Third-Party Services</h2>
            <p>
              The Service may integrate with or contain links to third-party
              websites, applications, or services. We are not responsible for
              the availability, content, or practices of any third party. Your
              use of third-party services is at your own risk and subject to
              their respective terms and policies.
            </p>

            <h2>10. Disclaimer of Warranties</h2>
            <p>
              THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS
              AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR
              IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF
              MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND
              NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE
              UNINTERRUPTED, ERROR-FREE, OR SECURE.
            </p>

            <h2>11. Limitation of Liability</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, TJK LLC SHALL NOT BE
              LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR
              PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUE, WHETHER
              INCURRED DIRECTLY OR INDIRECTLY. OUR TOTAL LIABILITY FOR ANY
              CLAIM ARISING FROM OR RELATED TO THESE TERMS SHALL NOT EXCEED THE
              AMOUNT YOU PAID US IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM.
            </p>

            <h2>12. Indemnification</h2>
            <p>
              You agree to indemnify, defend, and hold harmless TJK LLC and its
              officers, directors, employees, and agents from any claims,
              damages, losses, liabilities, and expenses (including reasonable
              attorneys&rsquo; fees) arising from your use of the Service or
              violation of these Terms.
            </p>

            <h2>13. Termination</h2>
            <p>
              We may suspend or terminate your access to the Service at any time
              for any reason, including violation of these Terms, without prior
              notice. Upon termination, your right to use the Service ceases
              immediately. Provisions that by their nature should survive
              termination will remain in effect.
            </p>

            <h2>14. Governing Law &amp; Disputes</h2>
            <p>
              These Terms are governed by the laws of the State in which TJK LLC
              is organized, without regard to conflict-of-law principles. Any
              dispute arising from these Terms shall be resolved through binding
              arbitration administered in accordance with the rules of the
              American Arbitration Association, unless you opt out within 30
              days of first agreeing to these Terms by emailing{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="link link-primary">
                {CONTACT_EMAIL}
              </a>
              .
            </p>

            <h2>15. Changes to Terms</h2>
            <p>
              We may update these Terms from time to time. We will notify you of
              material changes by posting the updated Terms on this page and
              updating the &quot;Last updated&quot; date above. Your continued
              use of the Service after changes constitutes acceptance of the
              revised Terms.
            </p>

            <h2>16. Severability</h2>
            <p>
              If any provision of these Terms is held to be invalid or
              unenforceable, the remaining provisions will continue in full
              force and effect.
            </p>

            <h2>17. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="link link-primary">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
