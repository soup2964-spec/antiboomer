import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { CONTACT_EMAIL } from "@/app/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Sponsorfi",
  description: "Privacy Policy for Sponsorfi, operated by TJK LLC.",
};

export default function PrivacyPolicy() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-base-100">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
            Privacy Policy
          </h1>
          <p className="text-sm text-base-content/60 mb-10">
            Last updated: April 12, 2026
          </p>

          <div className="prose prose-sm sm:prose-base max-w-none text-base-content/90">
            <p>
              This Privacy Policy describes how <strong>TJK LLC</strong>{" "}
              (&quot;Company,&quot; &quot;we,&quot; &quot;us,&quot; or
              &quot;our&quot;), operating the Sponsorfi platform at{" "}
              <strong>sponsorfi.io</strong> (the &quot;Service&quot;), collects,
              uses, and shares your personal information when you use our
              Service.
            </p>

            <h2>1. Information We Collect</h2>

            <h3>Information you provide</h3>
            <ul>
              <li>
                <strong>Account information</strong> — name, email address,
                and password when you register.
              </li>
              <li>
                <strong>Profile &amp; racing details</strong> — racing
                discipline, team name, location, and other optional profile
                fields you choose to provide.
              </li>
              <li>
                <strong>Outreach content</strong> — email drafts, templates,
                and campaign data you create within the Service.
              </li>
              <li>
                <strong>Payment information</strong> — billing details
                processed through our third-party payment provider (Stripe). We
                do not store full credit card numbers on our servers.
              </li>
              <li>
                <strong>Communications</strong> — messages you send us via
                email or in-app support.
              </li>
            </ul>

            <h3>Information collected automatically</h3>
            <ul>
              <li>
                <strong>Usage data</strong> — pages visited, features used,
                actions taken, timestamps, and referring URLs.
              </li>
              <li>
                <strong>Device &amp; browser data</strong> — IP address,
                browser type, operating system, device identifiers, and screen
                resolution.
              </li>
              <li>
                <strong>Cookies &amp; similar technologies</strong> — we use
                cookies, local storage, and similar technologies to maintain
                sessions, remember preferences, and analyze usage. See Section 6
                below.
              </li>
            </ul>

            <h2>2. How We Use Your Information</h2>
            <p>We use collected information to:</p>
            <ul>
              <li>Provide, operate, and maintain the Service.</li>
              <li>Process transactions and manage subscriptions.</li>
              <li>
                Send transactional communications (e.g., account confirmations,
                billing receipts, security alerts).
              </li>
              <li>
                Improve, personalize, and develop new features for the Service.
              </li>
              <li>
                Analyze usage patterns to optimize performance and user
                experience.
              </li>
              <li>
                Respond to support requests and communicate with you about the
                Service.
              </li>
              <li>
                Detect, prevent, and address fraud, abuse, or security
                incidents.
              </li>
              <li>Comply with legal obligations.</li>
            </ul>

            <h2>3. How We Share Your Information</h2>
            <p>
              We do not sell your personal information. We may share information
              with:
            </p>
            <ul>
              <li>
                <strong>Service providers</strong> — third parties that help
                us operate the Service, including hosting (Vercel), authentication
                (Clerk), payment processing (Stripe), email delivery, and
                analytics providers. These providers are contractually obligated
                to protect your data and may only use it to perform services on
                our behalf.
              </li>
              <li>
                <strong>Legal compliance</strong> — when required by law,
                subpoena, or governmental request, or to protect the rights,
                property, or safety of TJK LLC, our users, or the public.
              </li>
              <li>
                <strong>Business transfers</strong> — in connection with a
                merger, acquisition, or sale of all or a portion of our assets,
                your information may be transferred as part of the transaction.
              </li>
            </ul>

            <h2>4. Data Retention</h2>
            <p>
              We retain your personal information for as long as your account is
              active or as needed to provide the Service. When you delete your
              account, we will delete or anonymize your personal data within 30
              days, unless retention is required by law or for legitimate
              business purposes (e.g., resolving disputes, enforcing
              agreements).
            </p>

            <h2>5. Data Security</h2>
            <p>
              We implement industry-standard technical and organizational
              measures to protect your information, including encryption in
              transit (TLS/SSL), secure authentication, and access controls.
              However, no method of electronic transmission or storage is 100%
              secure, and we cannot guarantee absolute security.
            </p>

            <h2>6. Cookies &amp; Tracking</h2>
            <p>We use the following types of cookies:</p>
            <ul>
              <li>
                <strong>Essential cookies</strong> — required for
                authentication, session management, and core functionality.
              </li>
              <li>
                <strong>Analytics cookies</strong> — help us understand how
                users interact with the Service so we can improve it.
              </li>
            </ul>
            <p>
              You can control cookies through your browser settings. Disabling
              essential cookies may prevent you from using certain features of
              the Service.
            </p>

            <h2>7. Your Rights</h2>
            <p>
              Depending on your jurisdiction, you may have the right to:
            </p>
            <ul>
              <li>Access the personal information we hold about you.</li>
              <li>Request correction of inaccurate data.</li>
              <li>Request deletion of your personal information.</li>
              <li>Object to or restrict certain processing of your data.</li>
              <li>Request a portable copy of your data.</li>
              <li>Withdraw consent at any time (where consent is the basis).</li>
            </ul>
            <p>
              To exercise any of these rights, please contact us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="link link-primary">
                {CONTACT_EMAIL}
              </a>
              . We will respond within 30 days.
            </p>

            <h2>8. California Residents (CCPA)</h2>
            <p>
              If you are a California resident, you have additional rights under
              the California Consumer Privacy Act (CCPA), including the right to
              know what personal information we collect, the right to delete
              your data, and the right to opt out of the sale of your
              information. As noted above, we do not sell personal information.
            </p>

            <h2>9. International Users</h2>
            <p>
              If you access the Service from outside the United States, please
              be aware that your information may be transferred to and processed
              in the United States. By using the Service, you consent to this
              transfer. We take steps to ensure that your data is treated
              securely and in accordance with this Privacy Policy.
            </p>

            <h2>10. Children&rsquo;s Privacy</h2>
            <p>
              The Service is not intended for users under the age of 18. We do
              not knowingly collect personal information from children. If we
              learn that we have collected data from a child under 18, we will
              delete it promptly.
            </p>

            <h2>11. Third-Party Links</h2>
            <p>
              The Service may contain links to third-party websites or services.
              We are not responsible for the privacy practices of those third
              parties. We encourage you to review their privacy policies before
              providing any personal information.
            </p>

            <h2>12. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will
              notify you of material changes by posting the updated policy on
              this page and updating the &quot;Last updated&quot; date above.
              Your continued use of the Service after changes constitutes
              acceptance of the revised policy.
            </p>

            <h2>13. Contact Us</h2>
            <p>
              If you have any questions or concerns about this Privacy Policy or
              our data practices, please contact us at:
            </p>
            <ul>
              <li>
                <strong>TJK LLC</strong> (d/b/a Sponsorfi)
              </li>
              <li>
                Email:{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="link link-primary"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>

            <div className="mt-8 pt-6 border-t border-base-content/10 text-sm text-base-content/60">
              <p>
                See also our{" "}
                <Link href="/tos" className="link link-primary">
                  Terms of Service
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
