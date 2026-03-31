export default function Privacy() {
  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-gradient-to-r from-navy-900 to-olive-900 text-white py-12">
        <div className="container max-w-4xl mx-auto px-4">
          <p className="text-saffron-400 text-sm font-semibold tracking-widest uppercase mb-3">Legal</p>
          <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
          <p className="text-white/60 mt-2 text-sm">Last updated: 1 January 2025</p>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-xl border border-border shadow-card p-8 md:p-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">1. Introduction</h2>
            <p>Veterans Re-employment &amp; Empowerment Foundation ("VREF", "we", "us", or "our") is committed to protecting the personal information of veterans, employers, board members, and all other users of the VREF platform. This Privacy Policy explains how we collect, use, disclose, and protect your information when you use our website and services (collectively, the "Platform").</p>
            <p className="mt-3">By registering on or using the VREF Platform, you consent to the collection and use of your information as described in this Privacy Policy. If you do not agree, please do not use the Platform.</p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">2. Information We Collect</h2>
            <p className="font-medium text-foreground mb-2">2.1 Information You Provide Directly</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Registration data: name, email address, mobile number, password</li>
              <li>Veteran profile: full name, service number, rank, regiment/unit, organisation, years of service, service records</li>
              <li>Skills, certifications, education, awards, and professional history</li>
              <li>Government-issued identity documents (Aadhaar, Service Identity Card, Pension Payment Order) for verification purposes</li>
              <li>Profile photograph</li>
              <li>Employer profile: company name, CIN, GST number, contact information, logo</li>
              <li>Job applications, cover letters, and resumes</li>
              <li>Messages and connection requests sent through the Platform</li>
              <li>Success stories submitted for publication</li>
            </ul>
            <p className="font-medium text-foreground mt-4 mb-2">2.2 Automatically Collected Information</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>IP address, browser type, operating system</li>
              <li>Pages visited, time spent, referral URLs</li>
              <li>Device identifiers for session management</li>
              <li>Log data related to authentication and API usage</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>To create and maintain your account on the Platform</li>
              <li>To verify your military service records through our Board members and partner welfare organisations</li>
              <li>To match your profile with relevant job opportunities</li>
              <li>To facilitate communication between veterans and employers</li>
              <li>To display your profile to verified employers (subject to your privacy settings)</li>
              <li>To send you notifications about job matches, application updates, and platform announcements</li>
              <li>To publish success stories with your explicit consent</li>
              <li>To generate anonymised aggregate statistics for our welfare partners and MoD reporting</li>
              <li>To improve the Platform's features and user experience</li>
              <li>To comply with legal obligations and respond to lawful government requests</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">4. Sharing of Information</h2>
            <p className="mb-3">VREF does not sell your personal information to third parties. We share information only in the following circumstances:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong className="text-foreground">With Employers:</strong> Your veteran profile (including name, rank, service record, skills, and photo) may be visible to verified employer accounts, subject to your privacy settings.</li>
              <li><strong className="text-foreground">With Board Members:</strong> For verification and endorsement purposes, board members may access your service documents and profile.</li>
              <li><strong className="text-foreground">With Welfare Organisations:</strong> Aggregate (never individual) placement data may be shared with partner welfare organisations and government bodies like Kendriya Sainik Board.</li>
              <li><strong className="text-foreground">With Service Providers:</strong> We use trusted third-party services for email delivery, cloud hosting, and analytics under strict data processing agreements.</li>
              <li><strong className="text-foreground">Legal Requirements:</strong> We may disclose information when required by law, court order, or to protect national security.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">5. Data Retention</h2>
            <p>We retain your personal data for as long as your account is active. If you delete your account, we will erase your personal information within 30 days, except where retention is required by law (e.g., financial records for 7 years under the Companies Act, 2013). Anonymised aggregate data may be retained indefinitely for statistical purposes.</p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">6. Your Rights</h2>
            <p className="mb-3">Under the Digital Personal Data Protection Act, 2023 (DPDPA) and other applicable Indian law, you have the right to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Access a copy of your personal data held by VREF</li>
              <li>Correct inaccurate or incomplete data</li>
              <li>Request erasure of your data (subject to legal retention requirements)</li>
              <li>Withdraw consent for specific processing activities</li>
              <li>Nominate a person to exercise these rights on your behalf in case of your death or incapacity</li>
              <li>File a complaint with the Data Protection Board of India</li>
            </ul>
            <p className="mt-3">To exercise these rights, write to our Data Protection Officer at <strong className="text-olive-800">dpo@vref.in</strong>.</p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">7. Security</h2>
            <p>We implement industry-standard security measures including TLS encryption in transit, AES-256 encryption at rest for sensitive documents, bcrypt password hashing, JWT token expiry with refresh rotation, and regular security audits. However, no system is completely secure and we cannot guarantee absolute security.</p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">8. Cookies</h2>
            <p>We use essential cookies for session management and authentication. We do not use third-party advertising cookies. You may disable cookies in your browser settings, but this may affect Platform functionality.</p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">9. Changes to this Policy</h2>
            <p>We may update this Privacy Policy from time to time. We will notify registered users of material changes via email or in-platform notification at least 30 days before the changes take effect.</p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-foreground mb-3">10. Contact</h2>
            <p>For privacy-related queries:</p>
            <p className="mt-2"><strong className="text-foreground">Data Protection Officer</strong><br />Veterans Re-employment &amp; Empowerment Foundation<br />Kendriya Sainik Bhavan Complex, Dhaula Kuan, New Delhi – 110010<br />Email: dpo@vref.in | Phone: +91-11-2569-8005</p>
          </div>
        </div>
      </div>
    </div>
  );
}
