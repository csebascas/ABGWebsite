import PolicyScreen from '@/components/public-site/PolicyScreen';
export const metadata = {
  title: 'Privacy Policy | AI Business Group - University of Michigan',
  description: 'Privacy Policy for AI Business Group (ABG) at the University of Michigan.',
};

export default function PolicyPage() {
  return (
    <PolicyScreen
      kind="privacy"
      sections={[
        {
          id: 'privacy-overview',
          title: 'Overview',
          content: (
            <>
              <p>
                AI Business Group at the University of Michigan ("ABG", "we", "our") is committed to
                protecting your privacy. This policy describes the types of information we collect, how
                we use it, and your rights and choices.
              </p>
            </>
          ),
        },
        {
          id: 'privacy-information-we-collect',
          title: 'Information We Collect',
          content: (
            <>
              <ul>
                <li>
                  Contact details you provide (such as name and email) when you subscribe to our
                  newsletter, complete forms, or communicate with us.
                </li>
                <li>
                  Usage data, analytics, and aggregated information about how you interact with our
                  website and services.
                </li>
                <li>Event registrations and participation details when applicable.</li>
              </ul>
            </>
          ),
        },
        {
          id: 'privacy-how-we-use-your-information',
          title: 'How We Use Your Information',
          content: (
            <>
              <ul>
                <li>To provide updates about ABG events, projects, and opportunities.</li>
                <li>To manage event registrations, communications, and community engagement.</li>
                <li>To analyze and improve our website, content, and outreach.</li>
              </ul>
            </>
          ),
        },
        {
          id: 'privacy-sharing-of-information',
          title: 'Sharing of Information',
          content: (
            <>
              <p>
                We do not sell your personal information. We may share information with trusted service
                providers who assist us in operating our website, communications, and events, subject to
                appropriate confidentiality safeguards. We may also share information if required by law
                or to protect our rights and community.
              </p>
            </>
          ),
        },
        {
          id: 'privacy-data-retention-security',
          title: 'Data Retention & Security',
          content: (
            <>
              <p>
                We retain personal information only as long as necessary for the purposes described in
                this policy, or as required by applicable laws. We implement reasonable technical and
                organizational measures to protect your data.
              </p>
            </>
          ),
        },
        {
          id: 'privacy-your-choices',
          title: 'Your Choices',
          content: (
            <>
              <ul>
                <li>You can unsubscribe from our emails at any time using the link in our messages.</li>
                <li>
                  You may request access, correction, or deletion of your personal information where
                  applicable.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: 'privacy-contact-us',
          title: 'Contact Us',
          content: (
            <>
              <p>
                If you have questions about this policy or our data practices, contact us at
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
