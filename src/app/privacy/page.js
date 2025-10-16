import React from "react";

const Privacy = () => {
  return (
    <div className="max-w-5xl mx-auto p-10 bg-white rounded-lg shadow-lg mt-12 mb-12">
      {/* Header Section */}
      <h1 className="text-4xl font-bold mb-4 text-center text-gray-900">
        Privacy Policy
      </h1>
      <p className="text-center text-gray-600 mb-8">
        <strong>Effective Date:</strong> October 2, 2025 | <strong>Last Updated:</strong> October 2, 2025
      </p>

      {/* Introduction */}
      <div className="mb-8">
        <p className="mb-4 text-gray-700 leading-relaxed">
          At <strong>EDUBEE</strong>, we are committed to protecting your privacy and ensuring transparency about how we collect, use, and safeguard your personal information. This Privacy Policy explains our data practices in compliance with applicable privacy laws, including the General Data Protection Regulation (GDPR), California Consumer Privacy Act (CCPA), and California Privacy Rights Act (CPRA).
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          By accessing or using our website, you acknowledge that you have read, understood, and agree to be bound by this Privacy Policy. If you do not agree with our policies and practices, please do not use our services.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          <strong>Contact Information:</strong> For any privacy-related inquiries or concerns, please contact us at <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a>.
        </p>
      </div>

      {/* Table of Contents */}
      <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900">Table of Contents</h2>
        <ul className="list-decimal list-inside space-y-2 text-blue-600">
          <li><a href="#info-collect" className="hover:underline">Information We Collect</a></li>
          <li><a href="#how-collect" className="hover:underline">How We Collect Information</a></li>
          <li><a href="#why-collect" className="hover:underline">Why We Collect Your Information</a></li>
          <li><a href="#how-use" className="hover:underline">How We Use Your Information</a></li>
          <li><a href="#data-sharing" className="hover:underline">Information Sharing and Disclosure</a></li>
          <li><a href="#third-party" className="hover:underline">Third-Party Services</a></li>
          <li><a href="#cookies" className="hover:underline">Cookies and Tracking Technologies</a></li>
          <li><a href="#data-security" className="hover:underline">Data Security</a></li>
          <li><a href="#data-retention" className="hover:underline">Data Retention</a></li>
          <li><a href="#your-rights" className="hover:underline">Your Privacy Rights</a></li>
          <li><a href="#children" className="hover:underline">Children's Privacy</a></li>
          <li><a href="#international" className="hover:underline">International Data Transfers</a></li>
          <li><a href="#california" className="hover:underline">California Privacy Rights (CCPA/CPRA)</a></li>
          <li><a href="#gdpr" className="hover:underline">GDPR Rights (European Users)</a></li>
          <li><a href="#dns" className="hover:underline">Do Not Sell My Information</a></li>
          <li><a href="#changes" className="hover:underline">Changes to This Privacy Policy</a></li>
          <li><a href="#contact" className="hover:underline">Contact Us</a></li>
        </ul>
      </div>

      {/* Section 1: Information We Collect */}
      <section id="info-collect" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          1. Information We Collect
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          1.1 Personal Information
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We may collect the following categories of personal information when you interact with our website:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Identifiers:</strong> Name, email address, postal address, phone number, IP address, unique device identifiers</li>
          <li><strong>Commercial Information:</strong> Purchase history, product preferences, transaction details</li>
          <li><strong>Internet Activity:</strong> Browsing history, search history, interaction with our website or advertisements</li>
          <li><strong>Geolocation Data:</strong> Approximate location based on IP address or precise location if you grant permission</li>
          <li><strong>Professional Information:</strong> Employment details, business contact information (if applicable)</li>
          <li><strong>Inferences:</strong> Profiles reflecting preferences, characteristics, behavior, and attitudes</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          1.2 Sensitive Personal Information
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We do not intentionally collect sensitive personal information such as Social Security numbers, financial account details, health information, biometric data, or information revealing racial or ethnic origin unless explicitly required for specific services with your consent.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          1.3 Automatically Collected Information
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We automatically collect certain technical information when you visit our website, including browser type and version, operating system, device information, referring URLs, pages viewed, time spent on pages, and clickstream data.
        </p>
      </section>

      {/* Section 2: How We Collect Information */}
      <section id="how-collect" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          2. How We Collect Information
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We collect personal information through various sources and methods:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Direct Interactions:</strong> When you register for an account, subscribe to newsletters, fill out forms, make purchases, or contact customer support</li>
          <li><strong>Automated Technologies:</strong> Through cookies, web beacons, tracking pixels, and similar technologies that record your interactions with our website</li>
          <li><strong>Third-Party Sources:</strong> From data brokers, social media platforms, marketing partners, analytics providers, and publicly available databases</li>
          <li><strong>User-Generated Content:</strong> When you post reviews, comments, or participate in community forums</li>
        </ul>
      </section>

      {/* Section 3: Why We Collect Your Information */}
      <section id="why-collect" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          3. Why We Collect Your Information
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We collect personal information for specific, explicit, and legitimate purposes:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>To provide, maintain, and improve our services and user experience</li>
          <li>To process transactions and fulfill orders efficiently</li>
          <li>To communicate with you about updates, offers, and important notices</li>
          <li>To personalize content and deliver targeted advertisements</li>
          <li>To conduct research, analytics, and market analysis</li>
          <li>To detect, prevent, and address fraud, security issues, and technical problems</li>
          <li>To comply with legal obligations and enforce our terms of service</li>
        </ul>
      </section>

      {/* Section 4: How We Use Your Information */}
      <section id="how-use" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          4. How We Use Your Information
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          The personal information collected is used exclusively to enhance website functionality, provide superior services, and display relevant advertisements through trusted partners. We process your data based on the following legal grounds:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Consent:</strong> When you have given explicit permission for specific data processing activities</li>
          <li><strong>Contract Performance:</strong> To fulfill our contractual obligations to you</li>
          <li><strong>Legitimate Interests:</strong> To operate our business, improve services, and protect our rights</li>
          <li><strong>Legal Compliance:</strong> To meet regulatory requirements and respond to lawful requests</li>
        </ul>
      </section>

      {/* Section 5: Information Sharing and Disclosure */}
      <section id="data-sharing" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          5. Information Sharing and Disclosure
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We do not sell your personal information to third parties for monetary consideration. However, we may share your information in the following circumstances:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Service Providers:</strong> With trusted vendors who perform services on our behalf, such as payment processing, hosting, analytics, and marketing</li>
          <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or sale of assets</li>
          <li><strong>Legal Requirements:</strong> When required by law, court order, or to protect our rights and safety</li>
          <li><strong>With Your Consent:</strong> When you explicitly authorize sharing for specific purposes</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          All third-party service providers are contractually obligated to maintain the confidentiality and security of your personal information.
        </p>
      </section>

      {/* Section 6: Third-Party Services */}
      <section id="third-party" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          6. Third-Party Services
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Our website integrates various third-party services that may collect information about you:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Google AdSense:</strong> Displays personalized advertisements based on your browsing behavior</li>
          <li><strong>Google Analytics:</strong> Tracks website traffic and user behavior for analytical purposes</li>
          <li><strong>Social Media Platforms:</strong> Integration with Facebook, Twitter, Instagram, and LinkedIn</li>
          <li><strong>Payment Processors:</strong> Secure handling of financial transactions through trusted providers</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          These third-party services operate under their own privacy policies, which we encourage you to review. We are not responsible for the privacy practices of external websites or services.
        </p>
      </section>

      {/* Section 7: Cookies and Tracking Technologies */}
      <section id="cookies" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          7. Cookies and Tracking Technologies
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          7.1 Types of Cookies We Use
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Our website uses cookies and similar tracking technologies to better understand visitor behavior and improve the user experience:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Essential Cookies:</strong> Necessary for website functionality and cannot be disabled</li>
          <li><strong>Performance Cookies:</strong> Collect anonymous data about website usage and performance</li>
          <li><strong>Functional Cookies:</strong> Remember your preferences and personalize your experience</li>
          <li><strong>Advertising Cookies:</strong> Deliver relevant advertisements based on your interests</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          7.2 Managing Cookie Preferences
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You have the right to control cookie preferences through your browser settings. Most browsers allow you to block or delete cookies, though this may affect website functionality. You can adjust settings for major browsers through their respective help sections.
        </p>
      </section>

      {/* Section 8: Data Security */}
      <section id="data-security" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          8. Data Security
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We implement comprehensive technical, administrative, and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction. Our security measures include:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Industry-standard SSL/TLS encryption for data transmission</li>
          <li>Secure servers with firewall protection and intrusion detection systems</li>
          <li>Regular security audits and vulnerability assessments</li>
          <li>Access controls limiting employee access to personal data on a need-to-know basis</li>
          <li>Employee training on data protection and security best practices</li>
          <li>Incident response procedures for potential data breaches</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          While we strive to protect your information, no method of transmission over the internet or electronic storage is 100% secure. We cannot guarantee absolute security but continuously work to enhance our protective measures.
        </p>
      </section>

      {/* Section 9: Data Retention */}
      <section id="data-retention" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          9. Data Retention
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We retain personal information only for as long as necessary to fulfill the purposes for which it was collected, comply with legal obligations, resolve disputes, and enforce our agreements. Retention periods vary depending on the type of data and purpose:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Account Information:</strong> Retained while your account is active and for a reasonable period thereafter</li>
          <li><strong>Transaction Records:</strong> Maintained for accounting and tax purposes as required by law</li>
          <li><strong>Marketing Data:</strong> Kept until you unsubscribe or request deletion</li>
          <li><strong>Legal Compliance:</strong> Preserved as necessary to meet regulatory requirements</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          When personal information is no longer needed, we securely delete or anonymize it in accordance with our data retention policies.
        </p>
      </section>

      {/* Section 10: Your Privacy Rights */}
      <section id="your-rights" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          10. Your Privacy Rights
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You have significant rights regarding your personal information:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Right to Access:</strong> Request copies of your personal data we hold</li>
          <li><strong>Right to Rectification:</strong> Correct inaccurate or incomplete information</li>
          <li><strong>Right to Deletion:</strong> Request erasure of your personal data under certain circumstances</li>
          <li><strong>Right to Restriction:</strong> Limit how we process your information</li>
          <li><strong>Right to Data Portability:</strong> Receive your data in a structured, machine-readable format</li>
          <li><strong>Right to Object:</strong> Oppose processing based on legitimate interests or for direct marketing</li>
          <li><strong>Right to Withdraw Consent:</strong> Revoke previously given consent at any time</li>
          <li><strong>Right to Lodge a Complaint:</strong> File a complaint with your local data protection authority</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          To exercise these rights, please contact us using the information provided in the Contact Us section. We will respond to your request within the timeframe required by applicable law.
        </p>
      </section>

      {/* Section 11: Children's Privacy */}
      <section id="children" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          11. Children's Privacy
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Our website is not intended for children under the age of 13 (or 16 in certain jurisdictions). We do not knowingly collect personal information from children without verifiable parental consent. If we discover that we have inadvertently collected information from a child, we will promptly delete it from our systems.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Parents or guardians who believe their child has provided personal information to us should contact us immediately at <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a>.
        </p>
      </section>

      {/* Section 12: International Data Transfers */}
      <section id="international" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          12. International Data Transfers
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Your personal information may be transferred to and processed in countries other than your country of residence. These countries may have different data protection laws than your jurisdiction.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          When transferring data internationally, we implement appropriate safeguards to ensure your information receives adequate protection, including Standard Contractual Clauses approved by the European Commission, adequacy decisions, and other lawful transfer mechanisms. By using our services, you acknowledge and consent to such transfers.
        </p>
      </section>

      {/* Section 13: California Privacy Rights (CCPA/CPRA) */}
      <section id="california" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          13. California Privacy Rights (CCPA/CPRA)
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          California residents have specific privacy rights under the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA):
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Right to Know:</strong> Request disclosure of categories and specific pieces of personal information collected in the past 12 months</li>
          <li><strong>Right to Delete:</strong> Request deletion of personal information, subject to certain exceptions</li>
          <li><strong>Right to Correct:</strong> Request correction of inaccurate personal information</li>
          <li><strong>Right to Opt-Out:</strong> Opt out of the sale or sharing of personal information</li>
          <li><strong>Right to Limit:</strong> Limit the use of sensitive personal information</li>
          <li><strong>Right to Non-Discrimination:</strong> Exercise privacy rights without discriminatory treatment</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We do not sell personal information as defined by CCPA/CPRA. To submit a verifiable consumer request, please email us at <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a> or use our online request form.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We will verify your identity before processing your request and respond within 45 days (extendable by an additional 45 days if necessary).
        </p>
      </section>

      {/* Section 14: GDPR Rights (European Users) */}
      <section id="gdpr" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          14. GDPR Rights (European Users)
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If you are located in the European Economic Area (EEA), United Kingdom, or Switzerland, you have rights under the General Data Protection Regulation (GDPR):
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Legal Basis for Processing:</strong> We process personal data based on consent, contract performance, legitimate interests, or legal compliance</li>
          <li><strong>Data Controller:</strong> EDUBEE acts as the data controller for personal information collected through our website</li>
          <li><strong>Data Protection Officer:</strong> You can contact our Data Protection Officer at <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a></li>
          <li><strong>Supervisory Authority:</strong> You have the right to lodge a complaint with your local data protection authority</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We will respond to GDPR-related requests within one month, with possible extensions for complex requests.
        </p>
      </section>

      {/* Section 15: Do Not Sell My Information */}
      <section id="dns" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          15. Do Not Sell My Information
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We respect your right to control how your personal information is shared. While we do not sell personal information for monetary consideration, we may share data with advertising partners, which could be considered a "sale" under certain privacy laws.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          To opt out of such sharing, click the "Do Not Sell or Share My Personal Information" link in our website footer or contact us directly. We will process your opt-out request promptly and will not discriminate against you for exercising this right.
        </p>
      </section>

      {/* Section 16: Changes to This Privacy Policy */}
      <section id="changes" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          16. Changes to This Privacy Policy
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          This Privacy Policy may be updated periodically to reflect changes in our practices, technologies, legal requirements, or other operational factors. We will notify you of material changes by posting the updated policy on this page with a revised "Last Updated" date.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          For significant changes affecting your rights, we may provide additional notice through email or prominent website notifications. We recommend reviewing this Privacy Policy periodically to stay informed about how we protect your information.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Your continued use of our website after any modifications indicates your acceptance of the updated Privacy Policy.
        </p>
      </section>

      {/* Section 17: Contact Us */}
      <section id="contact" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          17. Contact Us
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us through the following channels:
        </p>
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-4">
          <p className="mb-2 text-gray-700"><strong>EDUBEE Learning Platform</strong></p>
          <p className="mb-2 text-gray-700"><strong>Email:</strong> <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a></p>
          <p className="mb-2 text-gray-700"><strong>Contact No:</strong> <a href="9783761084" className="text-blue-600 hover:underline">9783761084</a></p>
          <p className="mb-2 text-gray-700"><strong>Website:</strong> <a href="https://edubee.vercel.app" className="text-blue-600 hover:underline">https://edubee.vercel.app</a></p>
          <p className="mb-2 text-gray-700"><strong>Data Protection Officer:</strong> <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a></p>
        </div>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We are committed to resolving privacy concerns promptly and will respond to your inquiry within a reasonable timeframe as required by applicable law.
        </p>
      </section>

      {/* Acknowledgment Section */}
      <section className="mb-8 bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-xl font-semibold mb-3 text-gray-800">
          Acknowledgment and Consent
        </h3>
        <p className="text-gray-700 leading-relaxed">
          By using our website, you acknowledge that you have read and understood this Privacy Policy and agree to the collection, use, and disclosure of your personal information as described herein.
        </p>
      </section>

      {/* Footer */}
      <div className="mt-10 pt-6 border-t border-gray-300">
        <p className="text-center text-gray-600 text-sm">
          © 2025 <strong>EDUBEE Learning Platform</strong>. All rights reserved.
        </p>
        <p className="text-center text-gray-500 text-xs mt-2">
          This Privacy Policy is effective as of October 2, 2025
        </p>
      </div>
    </div>
  );
};

export default Privacy;
