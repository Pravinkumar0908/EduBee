import React from "react";

const TermsAndConditions = () => {
  return (
    <div className="max-w-5xl mx-auto p-10 bg-white rounded-lg shadow-lg mt-12 mb-12">
      {/* Header Section */}
      <h1 className="text-4xl font-bold mb-4 text-center text-gray-900">
        Terms and Conditions
      </h1>
      <p className="text-center text-gray-600 mb-8">
        <strong>Effective Date:</strong> October 2, 2025 | <strong>Last Updated:</strong> October 2, 2025
      </p>

      {/* Introduction */}
      <div className="mb-8">
        <p className="mb-4 text-gray-700 leading-relaxed">
          Welcome to <strong>EDUBEE</strong>, an online educational learning platform dedicated to providing high-quality educational content, courses, resources, and services. These Terms and Conditions ("Terms", "Agreement") constitute a legally binding agreement between you ("User", "Student", "You") and EDUBEE Learning Platform ("we", "us", "our", "Platform") governing your access to and use of our website, services, and educational materials.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          By accessing, browsing, registering, or using any part of our Platform, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions, along with our Privacy Policy and any additional policies referenced herein. If you do not agree with any part of these Terms, you must immediately discontinue use of our services.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          <strong>Important Notice:</strong> These Terms contain provisions that limit our liability, require binding arbitration for dispute resolution, and govern the legal relationship between you and EDUBEE. Please read them carefully.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          <strong>Contact Information:</strong> For questions, concerns, or clarifications regarding these Terms, please contact us at <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a> or call <a href="tel:9783761084" className="text-blue-600 hover:underline">9783761084</a>.
        </p>
      </div>

      {/* Table of Contents */}
      <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900">Table of Contents</h2>
        <ul className="list-decimal list-inside space-y-2 text-blue-600">
          <li><a href="#acceptance" className="hover:underline">Acceptance of Terms</a></li>
          <li><a href="#definitions" className="hover:underline">Definitions</a></li>
          <li><a href="#eligibility" className="hover:underline">User Eligibility and Account Registration</a></li>
          <li><a href="#services" className="hover:underline">Description of Services</a></li>
          <li><a href="#account-responsibilities" className="hover:underline">Account Responsibilities</a></li>
          <li><a href="#educational-disclaimer" className="hover:underline">Educational Use and Disclaimer</a></li>
          <li><a href="#payment-terms" className="hover:underline">Payment Terms and Billing</a></li>
          <li><a href="#refund-policy" className="hover:underline">Refund and Cancellation Policy</a></li>
          <li><a href="#intellectual-property" className="hover:underline">Intellectual Property Rights</a></li>
          <li><a href="#user-content" className="hover:underline">User-Generated Content</a></li>
          <li><a href="#acceptable-use" className="hover:underline">Acceptable Use Policy</a></li>
          <li><a href="#prohibited-activities" className="hover:underline">Prohibited Activities</a></li>
          <li><a href="#course-access" className="hover:underline">Course Access and Availability</a></li>
          <li><a href="#certificates" className="hover:underline">Certificates and Credentials</a></li>
          <li><a href="#third-party-links" className="hover:underline">Third-Party Links and Services</a></li>
          <li><a href="#disclaimers" className="hover:underline">Disclaimers and Warranties</a></li>
          <li><a href="#limitation-liability" className="hover:underline">Limitation of Liability</a></li>
          <li><a href="#indemnification" className="hover:underline">Indemnification</a></li>
          <li><a href="#termination" className="hover:underline">Termination and Suspension</a></li>
          <li><a href="#privacy" className="hover:underline">Privacy and Data Protection</a></li>
          <li><a href="#dmca" className="hover:underline">Copyright and DMCA Policy</a></li>
          <li><a href="#dispute-resolution" className="hover:underline">Dispute Resolution and Arbitration</a></li>
          <li><a href="#governing-law" className="hover:underline">Governing Law and Jurisdiction</a></li>
          <li><a href="#modifications" className="hover:underline">Modifications to Terms</a></li>
          <li><a href="#severability" className="hover:underline">Severability</a></li>
          <li><a href="#entire-agreement" className="hover:underline">Entire Agreement</a></li>
          <li><a href="#contact-info" className="hover:underline">Contact Information</a></li>
        </ul>
      </div>

      {/* Section 1: Acceptance of Terms */}
      <section id="acceptance" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          1. Acceptance of Terms
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          By creating an account, accessing our website, enrolling in courses, or using any of our educational services, you expressly acknowledge and agree that:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>You have read and understood these Terms and Conditions in their entirety</li>
          <li>You consent to be legally bound by these Terms and all policies incorporated by reference</li>
          <li>You meet all eligibility requirements specified herein</li>
          <li>You will comply with all applicable laws and regulations while using our Platform</li>
          <li>Your continued use of our services constitutes ongoing acceptance of any updates or modifications to these Terms</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If you are accessing or using the Platform on behalf of an organization, institution, or company, you represent and warrant that you have the authority to bind that entity to these Terms.
        </p>
      </section>

      {/* Section 2: Definitions */}
      <section id="definitions" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          2. Definitions
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          For purposes of these Terms, the following definitions apply:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>"Platform"</strong> refers to the EDUBEE website, mobile applications, and all associated services</li>
          <li><strong>"User," "You," or "Student"</strong> refers to any individual or entity accessing or using our Platform</li>
          <li><strong>"Content"</strong> means all educational materials, courses, videos, documents, images, text, software, and other resources available on the Platform</li>
          <li><strong>"Services"</strong> encompasses all educational offerings, tools, features, and functionalities provided by EDUBEE</li>
          <li><strong>"Account"</strong> refers to the registered user profile created to access our services</li>
          <li><strong>"Instructor"</strong> means any individual or entity who creates, uploads, or provides educational content on our Platform</li>
          <li><strong>"Personal Information"</strong> has the meaning assigned in our Privacy Policy</li>
        </ul>
      </section>

      {/* Section 3: User Eligibility and Account Registration */}
      <section id="eligibility" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          3. User Eligibility and Account Registration
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          3.1 Age Requirements
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          To use our Platform, you must meet the following age requirements:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>You must be at least 13 years of age, or the age of majority in your jurisdiction, whichever is higher</li>
          <li>Users between 13 and 18 years (or the age of majority) must have verifiable parental or guardian consent</li>
          <li>We reserve the right to request proof of age or parental consent at any time</li>
          <li>Accounts created by users who do not meet age requirements will be terminated without refund</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          3.2 Account Registration
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          When creating an account, you agree to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Provide accurate, current, and complete information during the registration process</li>
          <li>Maintain and promptly update your account information to keep it accurate and current</li>
          <li>Maintain the security and confidentiality of your login credentials</li>
          <li>Notify us immediately of any unauthorized use of your account or security breach</li>
          <li>Accept full responsibility for all activities that occur under your account</li>
          <li>Not create multiple accounts or share your account with others</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          3.3 Account Verification
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE reserves the right to verify user identity and account information at any time. Failure to provide requested verification may result in account suspension or termination. We may refuse service, terminate accounts, or remove content at our sole discretion.
        </p>
      </section>

      {/* Section 4: Description of Services */}
      <section id="services" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          4. Description of Services
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE provides an online educational platform offering:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Educational Courses:</strong> Video lectures, tutorials, and structured learning programs across various subjects</li>
          <li><strong>Learning Resources:</strong> Downloadable materials, study guides, worksheets, and reference documents</li>
          <li><strong>Interactive Features:</strong> Quizzes, assignments, assessments, and progress tracking tools</li>
          <li><strong>Community Access:</strong> Discussion forums, peer interaction, and collaborative learning opportunities</li>
          <li><strong>Certification Programs:</strong> Completion certificates for eligible courses (where applicable)</li>
          <li><strong>Live Sessions:</strong> Real-time webinars, workshops, and instructor-led classes (when available)</li>
          <li><strong>Mobile Access:</strong> Platform accessibility via responsive web design and mobile applications</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We continuously improve and update our services. Features, content, and availability may change without prior notice. We do not guarantee uninterrupted or error-free access to the Platform.
        </p>
      </section>

      {/* Section 5: Account Responsibilities */}
      <section id="account-responsibilities" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          5. Account Responsibilities
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          As an account holder, you are responsible for:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>All activities, transactions, and content posted through your account</li>
          <li>Maintaining the confidentiality of your password and login credentials</li>
          <li>Ensuring your account is not used for unauthorized or illegal purposes</li>
          <li>Complying with all applicable laws and regulations in your jurisdiction</li>
          <li>Immediately notifying us of any security breaches or unauthorized access</li>
          <li>Using the Platform in accordance with these Terms and our Acceptable Use Policy</li>
          <li>Any charges, fees, or damages incurred through your account</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You acknowledge that EDUBEE is not liable for any loss or damage arising from your failure to maintain account security or from unauthorized use of your account.
        </p>
      </section>

      {/* Section 6: Educational Use and Disclaimer */}
      <section id="educational-disclaimer" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          6. Educational Use and Disclaimer
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          6.1 Educational Purpose Only
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          All content, courses, and materials provided on the EDUBEE Platform are intended strictly for <strong>educational and informational purposes only</strong>. Our services:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Are not a substitute for professional advice, consultation, or formal academic instruction</li>
          <li>Do not constitute medical, legal, financial, career, or other professional advice</li>
          <li>Should not be relied upon as the sole basis for making important decisions</li>
          <li>May contain information that is subject to change or may become outdated</li>
          <li>Represent the views and opinions of individual instructors, not necessarily those of EDUBEE</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          6.2 No Guarantee of Results
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE makes no guarantees, representations, or warranties regarding:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Academic performance, test scores, or educational outcomes</li>
          <li>Career advancement, job placement, or professional success</li>
          <li>Skill acquisition, competency development, or learning results</li>
          <li>Acceptance of our certificates or credentials by third-party institutions</li>
          <li>Specific knowledge retention or long-term learning benefits</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          6.3 User Responsibility
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Users acknowledge and accept full responsibility for their learning outcomes, educational decisions, and application of knowledge gained through the Platform. You should always seek professional advice when making important decisions related to education, career, health, or other significant matters.
        </p>
      </section>

      {/* Section 7: Payment Terms and Billing */}
      <section id="payment-terms" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          7. Payment Terms and Billing
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          7.1 Pricing and Fees
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Our Platform offers both free and paid educational content. For paid services:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Prices are clearly displayed on course pages and checkout screens</li>
          <li>All prices are listed in Indian Rupees (INR) or other specified currencies</li>
          <li>Prices are subject to change at any time without prior notice</li>
          <li>Price changes do not affect purchases already completed</li>
          <li>Promotional discounts and offers are subject to specific terms and conditions</li>
          <li>Applicable taxes, including GST, will be added at checkout where required</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          7.2 Payment Methods
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We accept various payment methods, including:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Credit and debit cards (Visa, Mastercard, American Express, RuPay)</li>
          <li>Net banking and UPI payments</li>
          <li>Digital wallets and mobile payment services</li>
          <li>Other payment methods as displayed at checkout</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          All payment processing is handled securely through trusted third-party payment processors. EDUBEE does not store complete credit card information on our servers.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          7.3 Subscription Services
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          For subscription-based services:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Subscriptions automatically renew at the end of each billing period unless canceled</li>
          <li>You will be charged the then-current subscription rate upon renewal</li>
          <li>You must cancel at least 24 hours before the next billing cycle to avoid charges</li>
          <li>Canceled subscriptions remain active until the end of the current billing period</li>
          <li>No partial refunds are provided for unused portions of subscription periods</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          7.4 Authorization and Payment Verification
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          By providing payment information, you represent and warrant that:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>You are authorized to use the payment method provided</li>
          <li>All payment information is accurate and current</li>
          <li>You will maintain sufficient funds or credit to complete transactions</li>
          <li>You authorize EDUBEE to charge the payment method for all applicable fees</li>
        </ul>
      </section>

      {/* Section 8: Refund and Cancellation Policy */}
      <section id="refund-policy" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          8. Refund and Cancellation Policy
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          8.1 Standard Refund Policy
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE offers refunds under the following conditions:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>30-Day Money-Back Guarantee:</strong> Full refunds available within 30 days of purchase if less than 30% of course content has been accessed</li>
          <li><strong>Technical Issues:</strong> Refunds provided if technical problems prevent access and cannot be resolved within a reasonable timeframe</li>
          <li><strong>Duplicate Purchases:</strong> Full refunds for accidental duplicate course purchases reported within 7 days</li>
          <li><strong>Unauthorized Charges:</strong> Refunds issued for verified unauthorized or fraudulent transactions</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          8.2 Non-Refundable Items
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          The following are not eligible for refunds:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Courses where more than 30% of content has been accessed or downloaded</li>
          <li>Subscription fees after the cancellation deadline has passed</li>
          <li>Courses completed or where certificates have been issued</li>
          <li>Services purchased during special promotions or sales (unless otherwise stated)</li>
          <li>Courses purchased more than 30 days prior to refund request</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          8.3 Refund Process
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          To request a refund:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Submit a refund request through your account dashboard or email <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a></li>
          <li>Provide order details, reason for refund, and supporting documentation if applicable</li>
          <li>Allow 5-10 business days for refund review and processing</li>
          <li>Approved refunds will be credited to the original payment method within 7-14 business days</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          8.4 Cancellation Rights
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You may cancel subscriptions or recurring payments at any time through your account settings. Cancellations take effect at the end of the current billing period. Access to subscription content will continue until that time.
        </p>
      </section>

      {/* Section 9: Intellectual Property Rights */}
      <section id="intellectual-property" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          9. Intellectual Property Rights
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          9.1 Ownership of Content
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          All content, materials, features, and functionality available on the EDUBEE Platform, including but not limited to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Text, graphics, logos, images, videos, audio recordings, and animations</li>
          <li>Software, code, databases, and technical infrastructure</li>
          <li>Course curricula, lesson plans, and educational frameworks</li>
          <li>Trademarks, service marks, and trade dress</li>
          <li>Compilation, organization, and presentation of content</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          are the exclusive property of EDUBEE, our instructors, licensors, or content providers and are protected by Indian and international copyright, trademark, patent, trade secret, and other intellectual property laws.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          9.2 Limited License to Use
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Subject to your compliance with these Terms, EDUBEE grants you a limited, non-exclusive, non-transferable, non-sublicensable, revocable license to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Access and view content for personal, non-commercial educational purposes only</li>
          <li>Download materials explicitly marked as downloadable for offline personal study</li>
          <li>Print reasonable portions of course materials for personal reference</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          9.3 Restrictions on Use
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You expressly agree NOT to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Reproduce, duplicate, copy, sell, resell, or exploit any content for commercial purposes</li>
          <li>Modify, adapt, translate, reverse engineer, decompile, or create derivative works</li>
          <li>Remove, alter, or obscure copyright notices, trademarks, or proprietary rights notices</li>
          <li>Share, distribute, publish, or broadcast content outside the Platform</li>
          <li>Upload, post, or transmit content to unauthorized platforms or file-sharing services</li>
          <li>Use automated systems (bots, scrapers, crawlers) to access or download content</li>
          <li>Bypass, circumvent, or disable security features or access restrictions</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          9.4 Third-Party Content
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Certain content on the Platform may be owned by third-party instructors or content providers. Such content is used under license and remains the property of its respective owners. Unauthorized use may violate copyright, trademark, and other applicable laws and could result in legal action.
        </p>
      </section>

      {/* Section 10: User-Generated Content */}
      <section id="user-content" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          10. User-Generated Content
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          10.1 Your Content
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Users may have the opportunity to post, upload, submit, or otherwise make available content on the Platform, including:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Comments, reviews, and ratings</li>
          <li>Discussion forum posts and community contributions</li>
          <li>Assignment submissions and project work</li>
          <li>Profile information and biographical details</li>
          <li>Questions, feedback, and suggestions</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          10.2 License Grant to EDUBEE
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          By submitting user-generated content, you grant EDUBEE a worldwide, non-exclusive, royalty-free, perpetual, irrevocable, sublicensable, and transferable license to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Use, reproduce, modify, adapt, publish, translate, and distribute your content</li>
          <li>Display your content on the Platform and in promotional materials</li>
          <li>Create derivative works based on your content</li>
          <li>Incorporate your content into other works in any media format</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          10.3 Content Representations and Warranties
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You represent and warrant that:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>You own or have the necessary rights, licenses, and permissions to submit your content</li>
          <li>Your content does not infringe, violate, or misappropriate any third-party rights</li>
          <li>Your content is accurate, truthful, and not misleading</li>
          <li>Your content complies with these Terms and all applicable laws</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          10.4 Content Moderation
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE reserves the right, but is not obligated, to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Monitor, review, edit, or remove any user-generated content</li>
          <li>Reject, refuse to post, or delete content that violates these Terms</li>
          <li>Terminate or suspend accounts that repeatedly post inappropriate content</li>
          <li>Disclose content and user information as required by law or to protect our rights</li>
        </ul>
      </section>

      {/* Section 11: Acceptable Use Policy */}
      <section id="acceptable-use" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          11. Acceptable Use Policy
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          When using the EDUBEE Platform, you agree to use our services in a responsible, ethical, and lawful manner. Acceptable use includes:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Accessing content for legitimate personal educational purposes</li>
          <li>Engaging respectfully with instructors, staff, and fellow learners</li>
          <li>Providing honest, constructive feedback and reviews</li>
          <li>Reporting technical issues, bugs, or security vulnerabilities responsibly</li>
          <li>Maintaining academic honesty and integrity in assignments and assessments</li>
          <li>Respecting the intellectual property rights of others</li>
          <li>Complying with all applicable local, state, national, and international laws</li>
        </ul>
      </section>

      {/* Section 12: Prohibited Activities */}
      <section id="prohibited-activities" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          12. Prohibited Activities
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          The following activities are strictly prohibited and may result in immediate account termination:
        </p>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          12.1 Illegal and Harmful Conduct
        </h3>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Using the Platform for any illegal purpose or to violate any laws</li>
          <li>Engaging in fraudulent activities, scams, or deceptive practices</li>
          <li>Harassing, threatening, intimidating, or abusing other users or staff</li>
          <li>Posting or transmitting hate speech, discriminatory content, or defamatory material</li>
          <li>Sharing content that promotes violence, terrorism, or illegal activities</li>
          <li>Impersonating any person or entity, or falsely representing affiliation</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          12.2 Intellectual Property Violations
        </h3>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Copying, reproducing, or distributing copyrighted content without authorization</li>
          <li>Uploading pirated materials or circumventing digital rights management</li>
          <li>Using EDUBEE's trademarks, logos, or branding without permission</li>
          <li>Creating derivative works or modified versions of platform content</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          12.3 Technical Abuse and Security Violations
        </h3>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Attempting to gain unauthorized access to accounts, systems, or networks</li>
          <li>Introducing viruses, malware, or other malicious code</li>
          <li>Interfering with or disrupting the Platform's operation or infrastructure</li>
          <li>Using automated tools, bots, scrapers, or crawlers without permission</li>
          <li>Reverse engineering, decompiling, or disassembling platform software</li>
          <li>Bypassing security measures, access controls, or usage restrictions</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          12.4 Academic Dishonesty
        </h3>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Cheating on quizzes, tests, or assignments</li>
          <li>Plagiarizing or submitting others' work as your own</li>
          <li>Sharing answers or solutions to assessments with other users</li>
          <li>Using unauthorized aids or resources during evaluations</li>
          <li>Creating or participating in certificate fraud or credential misrepresentation</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          12.5 Commercial Misuse
        </h3>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Using the Platform for unauthorized commercial purposes</li>
          <li>Reselling, redistributing, or sublicensing access to courses or content</li>
          <li>Advertising, promoting, or soliciting products or services without consent</li>
          <li>Recruiting users for external businesses or opportunities</li>
        </ul>
      </section>

      {/* Section 13: Course Access and Availability */}
      <section id="course-access" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          13. Course Access and Availability
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          13.1 Access Duration
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Course access terms vary by offering:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Lifetime Access:</strong> Where specified, you receive unlimited access to course content as long as the Platform operates</li>
          <li><strong>Time-Limited Access:</strong> Some courses may have specified access periods (e.g., 6 months, 1 year)</li>
          <li><strong>Subscription Access:</strong> Access continues as long as subscription remains active and paid</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          13.2 Content Updates and Changes
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE and our instructors reserve the right to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Update, modify, or improve course content at any time</li>
          <li>Add new lessons, materials, or resources to existing courses</li>
          <li>Remove outdated or inaccurate content without notice</li>
          <li>Discontinue courses or services with reasonable advance notice when possible</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          13.3 Platform Availability
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          While we strive to provide continuous access, the Platform may experience:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Scheduled maintenance and system upgrades</li>
          <li>Temporary service interruptions or outages</li>
          <li>Performance issues due to high traffic or technical problems</li>
          <li>Geographic restrictions based on licensing or legal requirements</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE is not liable for any losses, damages, or inconveniences resulting from service interruptions or unavailability.
        </p>
      </section>

      {/* Section 14: Certificates and Credentials */}
      <section id="certificates" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          14. Certificates and Credentials
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          14.1 Certificate Eligibility
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Certificates of completion may be awarded upon:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Successful completion of all required course modules and lessons</li>
          <li>Achievement of minimum passing scores on assessments (where applicable)</li>
          <li>Meeting any additional requirements specified in the course description</li>
          <li>Compliance with academic integrity policies</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          14.2 Certificate Verification
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Certificates issued by EDUBEE:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Confirm course completion but do not guarantee skill competency or proficiency</li>
          <li>May include unique verification codes for authenticity confirmation</li>
          <li>Can be verified through our certificate verification system</li>
          <li>Are issued in digital format and may be printed for personal use</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          14.3 Important Disclaimers
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Please note:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>EDUBEE certificates are not academic degrees, professional licenses, or accredited qualifications</li>
          <li>Acceptance of certificates by educational institutions or employers is at their sole discretion</li>
          <li>Certificates do not entitle holders to any professional designation or official recognition</li>
          <li>We make no guarantees regarding the value or acceptance of certificates by third parties</li>
          <li>Certificates may be revoked if obtained through fraud, cheating, or Terms violations</li>
        </ul>
      </section>

      {/* Section 15: Third-Party Links and Services */}
      <section id="third-party-links" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          15. Third-Party Links and Services
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          The EDUBEE Platform may contain links to third-party websites, applications, services, or resources that are not owned, controlled, or operated by EDUBEE. These links are provided for convenience and informational purposes only.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Does not endorse, recommend, or guarantee the accuracy of third-party content</li>
          <li>Is not responsible for the availability, content, privacy practices, or terms of third-party sites</li>
          <li>Cannot be held liable for any damages, losses, or issues arising from use of third-party services</li>
          <li>Does not warrant that third-party links will remain functional or up-to-date</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You access third-party websites and services at your own risk. We strongly encourage you to review the terms of service and privacy policies of any third-party sites you visit.
        </p>
      </section>

      {/* Section 16: Disclaimers and Warranties */}
      <section id="disclaimers" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          16. Disclaimers and Warranties
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          16.1 "AS IS" and "AS AVAILABLE" Basis
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          THE EDUBEE PLATFORM AND ALL CONTENT, SERVICES, AND MATERIALS ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          16.2 Disclaimer of Warranties
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          TO THE FULLEST EXTENT PERMITTED BY LAW, EDUBEE DISCLAIMS ALL WARRANTIES, INCLUDING BUT NOT LIMITED TO:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Implied warranties of merchantability, fitness for a particular purpose, and non-infringement</li>
          <li>Warranties regarding accuracy, reliability, completeness, or timeliness of content</li>
          <li>Warranties that the Platform will be uninterrupted, secure, or error-free</li>
          <li>Warranties that defects will be corrected or that the Platform is free of viruses</li>
          <li>Warranties regarding the quality, suitability, or effectiveness of educational content</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          16.3 No Professional Advice
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Content on the Platform is for educational purposes only and does not constitute professional advice. Users should seek qualified professional guidance for specific situations and decisions.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          16.4 User Responsibility
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Your use of the Platform is at your sole risk and discretion. You are solely responsible for any damage to your device, loss of data, or other consequences resulting from use of our services.
        </p>
      </section>

      {/* Section 17: Limitation of Liability */}
      <section id="limitation-liability" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          17. Limitation of Liability
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>EDUBEE, ITS OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, INSTRUCTORS, AND AFFILIATES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES</li>
          <li>THIS INCLUDES DAMAGES FOR LOST PROFITS, LOST DATA, BUSINESS INTERRUPTION, OR LOSS OF OPPORTUNITY ARISING FROM USE OR INABILITY TO USE THE PLATFORM</li>
          <li>OUR TOTAL LIABILITY FOR ALL CLAIMS RELATED TO THE PLATFORM SHALL NOT EXCEED THE AMOUNT YOU PAID TO EDUBEE IN THE 12 MONTHS PRECEDING THE CLAIM, OR ₹1,000 (ONE THOUSAND RUPEES), WHICHEVER IS GREATER</li>
          <li>THESE LIMITATIONS APPLY REGARDLESS OF THE LEGAL THEORY (CONTRACT, TORT, NEGLIGENCE, STRICT LIABILITY, OR OTHERWISE) AND EVEN IF EDUBEE HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Some jurisdictions do not allow the exclusion or limitation of certain damages, so some of the above limitations may not apply to you. In such cases, our liability will be limited to the maximum extent permitted by law.
        </p>
      </section>

      {/* Section 18: Indemnification */}
      <section id="indemnification" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          18. Indemnification
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You agree to indemnify, defend, and hold harmless EDUBEE, its officers, directors, employees, agents, instructors, licensors, and affiliates from and against any and all claims, liabilities, damages, losses, costs, expenses, or fees (including reasonable attorneys' fees) arising from or related to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Your use or misuse of the Platform or services</li>
          <li>Your violation of these Terms and Conditions</li>
          <li>Your violation of any rights of another person or entity, including intellectual property rights</li>
          <li>Your breach of any representation, warranty, or covenant made herein</li>
          <li>Any content you submit, post, or transmit through the Platform</li>
          <li>Your negligence or willful misconduct</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We reserve the right to assume the exclusive defense and control of any matter subject to indemnification by you, in which case you agree to cooperate fully with our defense of such claims.
        </p>
      </section>

      {/* Section 19: Termination and Suspension */}
      <section id="termination" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          19. Termination and Suspension
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          19.1 Termination by User
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You may terminate your account at any time by:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Using the account deletion option in your account settings</li>
          <li>Contacting customer support at <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a></li>
          <li>Following the account closure procedures specified on the Platform</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Upon account deletion, you will lose access to all purchased courses, certificates, and user data. Deleted accounts cannot be recovered.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          19.2 Termination by EDUBEE
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE reserves the right to suspend or terminate your account immediately, without notice or liability, for any reason, including but not limited to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Violation of these Terms and Conditions</li>
          <li>Engagement in prohibited activities or fraudulent behavior</li>
          <li>Failure to pay applicable fees or chargebacks</li>
          <li>Threats to the security, integrity, or operation of the Platform</li>
          <li>Receipt of legal or regulatory requests</li>
          <li>Extended periods of inactivity</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          19.3 Effect of Termination
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Upon termination of your account:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Your right to access and use the Platform immediately ceases</li>
          <li>All licenses and rights granted to you under these Terms terminate</li>
          <li>You remain liable for all obligations incurred prior to termination</li>
          <li>Provisions that by their nature should survive (disclaimers, limitations of liability, indemnification) continue to apply</li>
          <li>No refunds will be provided for unused portions of paid services, except as required by law</li>
        </ul>
      </section>

      {/* Section 20: Privacy and Data Protection */}
      <section id="privacy" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          20. Privacy and Data Protection
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Your privacy is important to us. Our collection, use, storage, and protection of your personal information is governed by our Privacy Policy, which is incorporated into these Terms by reference.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          By using the Platform, you acknowledge and agree to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Our collection and processing of your personal data as described in the Privacy Policy</li>
          <li>The use of cookies and tracking technologies for analytics and advertising purposes</li>
          <li>The transfer of your data to third-party service providers and partners</li>
          <li>International data transfers where necessary to provide our services</li>
          <li>Compliance with applicable data protection laws, including GDPR, CCPA, and CPRA</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          To exercise your privacy rights, review our data practices, or learn more about how we protect your information, please refer to our complete Privacy Policy available at <a href="https://edubee.vercel.app/privacy" className="text-blue-600 hover:underline">https://edubee.vercel.app/privacy</a>.
        </p>
      </section>

      {/* Section 21: Copyright and DMCA Policy */}
      <section id="dmca" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          21. Copyright and DMCA Policy
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE respects the intellectual property rights of others and expects users to do the same. We comply with the provisions of the Digital Millennium Copyright Act (DMCA) and similar international laws.
        </p>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          21.1 Copyright Infringement Notification
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If you believe that content on our Platform infringes your copyright, please provide a written notice containing:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Your physical or electronic signature</li>
          <li>Identification of the copyrighted work claimed to have been infringed</li>
          <li>Identification of the infringing material and its location on the Platform</li>
          <li>Your contact information (address, telephone number, email)</li>
          <li>A statement of good faith belief that the use is not authorized</li>
          <li>A statement of accuracy and authority to act on behalf of the copyright owner</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Send DMCA notices to: <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a>
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          21.2 Counter-Notification
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If you believe your content was wrongly removed due to a copyright claim, you may submit a counter-notification following DMCA procedures. We will review all claims and counter-claims in accordance with applicable law.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          21.3 Repeat Infringer Policy
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE maintains a policy of terminating accounts of users who are repeat copyright infringers under appropriate circumstances.
        </p>
      </section>

      {/* Section 22: Dispute Resolution and Arbitration */}
      <section id="dispute-resolution" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          22. Dispute Resolution and Arbitration
        </h2>
        
        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-4">
          22.1 Informal Resolution
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Before initiating formal proceedings, you agree to first contact EDUBEE to seek an informal resolution. Contact us at <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a> with a detailed description of your dispute. We will attempt to resolve the matter within 30 days.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          22.2 Binding Arbitration
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If informal resolution fails, disputes shall be resolved through binding arbitration conducted in accordance with the Arbitration and Conciliation Act, 1996 (India). The arbitration shall be:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Conducted by a sole arbitrator mutually agreed upon by the parties</li>
          <li>Held in Indore, Madhya Pradesh, India, or virtually via video conference</li>
          <li>Conducted in English language</li>
          <li>Final and binding on both parties</li>
        </ul>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          22.3 Class Action Waiver
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          YOU AND EDUBEE AGREE THAT EACH MAY BRING CLAIMS AGAINST THE OTHER ONLY IN AN INDIVIDUAL CAPACITY AND NOT AS A CLASS REPRESENTATIVE OR CLASS MEMBER IN ANY CLASS, CONSOLIDATED, OR REPRESENTATIVE ACTION. Class arbitrations, class actions, and representative actions are not permitted.
        </p>

        <h3 className="text-xl font-semibold mb-3 text-gray-800 mt-6">
          22.4 Exceptions
        </h3>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Notwithstanding the above, either party may seek injunctive or equitable relief in courts of competent jurisdiction to protect intellectual property rights or confidential information.
        </p>
      </section>

      {/* Section 23: Governing Law and Jurisdiction */}
      <section id="governing-law" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          23. Governing Law and Jurisdiction
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          These Terms and Conditions shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Subject to the arbitration provisions set forth herein, the courts of Indore, Madhya Pradesh, India shall have exclusive jurisdiction over any disputes arising from or relating to these Terms or use of the Platform.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          For users located in the European Union, nothing in these Terms affects your statutory rights as a consumer under applicable EU consumer protection laws.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          California residents are entitled to the following specific consumer rights information: you may contact the Complaint Assistance Unit of the Division of Consumer Services of the Department of Consumer Affairs in writing or by telephone for assistance with complaints or inquiries.
        </p>
      </section>

      {/* Section 24: Modifications to Terms */}
      <section id="modifications" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          24. Modifications to Terms
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          EDUBEE reserves the right to modify, update, or replace these Terms and Conditions at any time at our sole discretion. Changes may be made to:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Reflect changes in our services, features, or business practices</li>
          <li>Comply with legal, regulatory, or security requirements</li>
          <li>Address new circumstances or unforeseen issues</li>
          <li>Improve clarity, organization, or comprehensiveness</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          When we make material changes, we will:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Update the "Last Updated" date at the top of this document</li>
          <li>Notify users via email or prominent notice on the Platform</li>
          <li>Provide at least 30 days' notice for significant changes affecting user rights</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Your continued use of the Platform after changes take effect constitutes acceptance of the revised Terms. If you do not agree to the modifications, you must discontinue use of the Platform and terminate your account.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          We encourage you to review these Terms periodically to stay informed about your rights and obligations.
        </p>
      </section>

      {/* Section 25: Severability */}
      <section id="severability" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          25. Severability
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If any provision of these Terms and Conditions is found by a court of competent jurisdiction or arbitrator to be invalid, illegal, or unenforceable, such provision shall be:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>Severed from these Terms without affecting the validity and enforceability of the remaining provisions</li>
          <li>Modified to the minimum extent necessary to make it valid and enforceable while preserving its original intent</li>
          <li>Replaced with a valid provision that most closely reflects the original intent and economic effect</li>
        </ul>
        <p className="mb-4 text-gray-700 leading-relaxed">
          The remaining provisions of these Terms shall continue in full force and effect.
        </p>
      </section>

      {/* Section 26: Entire Agreement */}
      <section id="entire-agreement" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          26. Entire Agreement
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          These Terms and Conditions, together with our Privacy Policy and any additional terms and policies referenced herein or displayed on the Platform, constitute the entire agreement between you and EDUBEE regarding use of the Platform and supersede all prior or contemporaneous understandings, agreements, representations, and warranties, both written and oral.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          No failure or delay by EDUBEE in exercising any right, power, or privilege under these Terms shall operate as a waiver thereof, nor shall any single or partial exercise preclude any other or further exercise or the exercise of any other right, power, or privilege.
        </p>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Headings are for convenience only and shall not affect the interpretation of these Terms.
        </p>
      </section>

      {/* Section 27: Contact Information */}
      <section id="contact-info" className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 border-b-2 border-gray-300 pb-2">
          27. Contact Information
        </h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          If you have any questions, concerns, comments, or requests regarding these Terms and Conditions or any aspect of our Platform, please contact us through the following channels:
        </p>
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-4">
          <p className="mb-2 text-gray-700"><strong>EDUBEE Learning Platform</strong></p>
          <p className="mb-2 text-gray-700"><strong>Email:</strong> <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline">edubee@proton.me</a></p>
          <p className="mb-2 text-gray-700"><strong>Phone:</strong> <a href="tel:9783761084" className="text-blue-600 hover:underline">+91 9783761084</a></p>
          <p className="mb-2 text-gray-700"><strong>Website:</strong> <a href="https://edubee.vercel.app" className="text-blue-600 hover:underline">https://edubee.vercel.app</a></p>
          <p className="mb-2 text-gray-700"><strong>Business Hours:</strong> Monday - Saturday, 9:00 AM - 6:00 PM IST</p>
          <p className="mb-2 text-gray-700"><strong>Response Time:</strong> We strive to respond to all inquiries within 1-2 business days</p>
        </div>
        <p className="mb-4 text-gray-700 leading-relaxed">
          For specific issues:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Technical Support:</strong> Include your account email, device information, and detailed problem description</li>
          <li><strong>Billing Inquiries:</strong> Provide transaction ID, order number, and payment method details</li>
          <li><strong>Content Issues:</strong> Specify the course name, lesson number, and nature of the problem</li>
          <li><strong>Copyright Complaints:</strong> Follow DMCA procedures outlined in Section 21</li>
          <li><strong>Privacy Concerns:</strong> Review our Privacy Policy and use the designated data protection contact</li>
        </ul>
      </section>

      {/* Acknowledgment Section */}
      <section className="mb-8 bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-xl font-semibold mb-3 text-gray-800">
          Acknowledgment and Acceptance
        </h3>
        <p className="text-gray-700 leading-relaxed mb-3">
          BY ACCESSING OR USING THE EDUBEE PLATFORM, YOU ACKNOWLEDGE THAT:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li>You have read and understood these Terms and Conditions in their entirety</li>
          <li>You agree to be legally bound by all provisions set forth herein</li>
          <li>You understand and accept the disclaimers, limitations of liability, and dispute resolution procedures</li>
          <li>You have the legal capacity and authority to enter into this binding agreement</li>
          <li>Your continued use constitutes ongoing acceptance of any future modifications to these Terms</li>
        </ul>
        <p className="text-gray-700 leading-relaxed font-semibold">
          If you do not agree to these Terms and Conditions, you must immediately discontinue all use of the EDUBEE Platform and services.
        </p>
      </section>

      {/* Additional Information Section */}
      <section className="mb-8 bg-yellow-50 p-6 rounded-lg border border-yellow-200">
        <h3 className="text-xl font-semibold mb-3 text-gray-800">
          Important Legal Notices
        </h3>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
          <li><strong>Language:</strong> In the event of translation discrepancies, the English version of these Terms shall prevail</li>
          <li><strong>Assignment:</strong> You may not assign or transfer your rights or obligations under these Terms without prior written consent</li>
          <li><strong>Force Majeure:</strong> EDUBEE shall not be liable for delays or failures in performance resulting from circumstances beyond our reasonable control</li>
          <li><strong>Survival:</strong> Provisions concerning intellectual property, disclaimers, liability limitations, indemnification, and dispute resolution survive termination</li>
          <li><strong>Electronic Communications:</strong> You consent to receive communications electronically and agree that electronic notices satisfy legal notice requirements</li>
        </ul>
      </section>

      {/* Footer */}
      <div className="mt-10 pt-6 border-t border-gray-300">
        <p className="text-center text-gray-600 text-sm">
          © 2025 <strong>EDUBEE Learning Platform</strong>. All Rights Reserved.
        </p>
        <p className="text-center text-gray-500 text-xs mt-2">
          These Terms and Conditions are effective as of October 2, 2025
        </p>
        <p className="text-center text-gray-500 text-xs mt-2">
          <a href="https://edubee.vercel.app/privacy" className="text-blue-600 hover:underline">Privacy Policy</a> | 
          <a href="https://edubee.vercel.app/terms" className="text-blue-600 hover:underline ml-2">Terms and Conditions</a> | 
          <a href="mailto:edubee@proton.me" className="text-blue-600 hover:underline ml-2">Contact Us</a>
        </p>
      </div>
    </div>
  );
};

export default TermsAndConditions;
