import PolicyScreen from '@/components/public-site/PolicyScreen';
export const metadata = {
  title: 'Terms of Use | AI Business Group - University of Michigan',
  description: 'Terms of Use for AI Business Group (ABG) at the University of Michigan.',
};

export default function PolicyPage() {
  return (
    <PolicyScreen
      kind="terms"
      sections={[
        {
          id: 'terms-acceptance-of-terms',
          title: 'Acceptance of Terms',
          content: (
            <>
              <p>
                By accessing or using the AI Business Group ("ABG") website, you agree to be bound by
                these Terms of Use and our Privacy Policy. If you do not agree, please do not use the
                site.
              </p>
            </>
          ),
        },
        {
          id: 'terms-use-of-content',
          title: 'Use of Content',
          content: (
            <>
              <ul>
                <li>
                  Content is provided for informational and educational purposes related to ABG
                  activities.
                </li>
                <li>
                  You may not copy, distribute, or modify content without permission, except as permitted
                  by applicable law.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: 'terms-user-conduct',
          title: 'User Conduct',
          content: (
            <>
              <ul>
                <li>
                  You agree not to engage in unlawful, harmful, or disruptive behavior when using the
                  site.
                </li>
                <li>You must not attempt to gain unauthorized access to any systems or data.</li>
              </ul>
            </>
          ),
        },
        {
          id: 'terms-disclaimers-limitation-of-liability',
          title: 'Disclaimers & Limitation of Liability',
          content: (
            <>
              <p>
                The site is provided on an "as is" and "as available" basis without warranties of any
                kind. To the fullest extent permitted by law, ABG disclaims all warranties and will not
                be liable for any damages arising from your use of the site.
              </p>
            </>
          ),
        },
        {
          id: 'terms-conference-ticketing-payments-refund-policy',
          title: 'Conference Ticketing, Payments & Refund Policy',
          content: (
            <>
              <div>
                <p>
                  <strong>Pricing & Payment:</strong> Conference passes for the Michigan AI Business
                  Conference 2026 are processed in USD ($13.00 Early Bird / $17.00 General Admission)
                  securely via Stripe.
                </p>
                <p>
                  <strong>Instant Digital Delivery:</strong> All conference passes are delivered
                  electronically immediately upon successful checkout. An email containing your receipt,
                  digital badge, and unique check-in QR code is dispatched automatically.
                </p>
                <p>
                  <strong>Refund & Transfer Policy:</strong> All conference ticket sales are final and
                  non-refundable. Registrations may be transferred to another individual up to 48 hours
                  prior to the conference by contacting{' '}
                  <a href="mailto:ABGContact@umich.edu">ABGContact@umich.edu</a>.
                </p>
                <p>
                  <strong>Merchant & Venue Details:</strong> Organized by the AI Business Group,
                  University of Michigan. Venue: Stephen M. Ross School of Business, 701 Tappan Ave, Ann
                  Arbor, MI 48109. Support contact:{' '}
                  <a href="mailto:ABGContact@umich.edu">ABGContact@umich.edu</a>.
                </p>
              </div>
            </>
          ),
        },
        {
          id: 'terms-changes-to-these-terms',
          title: 'Changes to These Terms',
          content: (
            <>
              <p>
                We may update these Terms from time to time. Continued use of the site after changes are
                posted constitutes acceptance of the updated Terms.
              </p>
            </>
          ),
        },
        {
          id: 'terms-contact-us',
          title: 'Contact Us',
          content: (
            <>
              <p>
                For questions about these Terms, contact us at
                <span> </span>
                <a href="mailto:ABGContact@umich.edu" style={{ color: 'white' }}>
                  ABGContact@umich.edu
                </a>
                .
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
