import React from 'react';
import { LegalContentScreen, LegalBlock } from '@/components/common';

const PRIVACY_BLOCKS: LegalBlock[] = [
  {
    type: 'note',
    text: 'Your privacy is critically important to us. This policy explains what data we collect, how we use it, and your rights as a user of Patient Portal.',
  },
  { type: 'heading', text: '1. Data Controller' },
  {
    type: 'paragraph',
    text: 'Patient Portal Pvt. Ltd. ("we", "our", "us") is the data controller responsible for your personal information collected through this App.',
  },
  { type: 'heading', text: '2. Information We Collect' },
  { type: 'subheading', text: '2.1 Information You Provide' },
  {
    type: 'bullet',
    items: [
      'Full name, date of birth, gender, and blood group.',
      'Mobile number (used for OTP-based authentication).',
      'Profile photo (optional).',
      'Family member profiles linked to your account.',
      'Health records, prescriptions, and lab reports you upload.',
    ],
  },
  { type: 'subheading', text: '2.2 Information Collected Automatically' },
  {
    type: 'bullet',
    items: [
      'Device type, OS version, and app version.',
      'IP address and general location (for emergency services only).',
      'App usage data and session logs.',
      'Crash reports and performance data.',
    ],
  },
  { type: 'subheading', text: '2.3 Health Information' },
  {
    type: 'paragraph',
    text: 'We collect health-related information such as appointment history, consultation notes, prescriptions, and vitals that you or your healthcare provider enters into the App. This is classified as sensitive personal data and is handled with the highest level of protection.',
  },
  { type: 'heading', text: '3. How We Use Your Information' },
  {
    type: 'paragraph',
    text: 'We use the information we collect to:',
  },
  {
    type: 'bullet',
    items: [
      'Authenticate your identity via OTP verification.',
      'Book and manage appointments with healthcare providers.',
      'Enable teleconsultation sessions.',
      'Display your health records and appointment history.',
      'Send appointment reminders and health notifications.',
      'Respond to emergency SOS requests with your location.',
      'Improve App performance and fix bugs.',
      'Comply with legal and regulatory requirements.',
    ],
  },
  { type: 'divider' },
  { type: 'heading', text: '4. Legal Basis for Processing (GDPR)' },
  {
    type: 'paragraph',
    text: 'For users in the European Economic Area, we process your data under the following legal bases:',
  },
  {
    type: 'bullet',
    items: [
      'Contractual necessity — to provide the services you requested.',
      'Consent — for sensitive health data and optional features.',
      'Legitimate interests — for security, fraud prevention, and App improvement.',
      'Legal obligation — to comply with applicable laws.',
    ],
  },
  { type: 'heading', text: '5. Data Sharing' },
  {
    type: 'paragraph',
    text: 'We do not sell your personal data. We share your information only with:',
  },
  {
    type: 'bullet',
    items: [
      'Healthcare providers — to facilitate appointments and consultations.',
      'Payment processors — to handle consultation fee transactions securely.',
      'Cloud infrastructure partners — for secure data storage (data remains encrypted).',
      'Government or regulatory authorities — when required by law.',
    ],
  },
  {
    type: 'note',
    text: '🔒 All third-party partners are bound by strict data processing agreements and are prohibited from using your data for any purpose other than delivering services on our behalf.',
  },
  { type: 'heading', text: '6. ABHA Integration' },
  {
    type: 'paragraph',
    text: 'If you link your Ayushman Bharat Health Account (ABHA), your health data may be shared with the National Health Authority (NHA) and participating healthcare providers as per the ABDM framework. Linking is always optional and consensual.',
  },
  { type: 'heading', text: '7. Data Retention' },
  {
    type: 'paragraph',
    text: 'We retain your personal data for as long as your account is active or as required by law. Health records are retained for a minimum of 7 years as required by Indian medical regulations. You may request deletion of non-mandatory data at any time.',
  },
  { type: 'heading', text: '8. Data Security' },
  {
    type: 'paragraph',
    text: 'We implement industry-standard security measures including:',
  },
  {
    type: 'bullet',
    items: [
      'AES-256 encryption for data at rest.',
      'TLS 1.3 encryption for data in transit.',
      'OTP-based two-factor authentication.',
      'Role-based access control for all staff.',
      'Regular security audits and penetration testing.',
    ],
  },
  { type: 'heading', text: '9. Your Rights' },
  { type: 'paragraph', text: 'You have the following rights regarding your personal data:' },
  {
    type: 'bullet',
    items: [
      'Access — Request a copy of the data we hold about you.',
      'Correction — Update inaccurate or incomplete data.',
      'Deletion — Request erasure of your data (subject to legal obligations).',
      'Portability — Receive your data in a machine-readable format.',
      'Objection — Object to specific types of processing.',
      'Withdraw Consent — Revoke consent for optional data processing at any time.',
    ],
  },
  { type: 'heading', text: '10. Children\'s Privacy' },
  {
    type: 'paragraph',
    text: 'The App is not intended for direct use by children under 18. Minors\' health data may be managed by a parent or legal guardian through family account features. We do not knowingly collect data from minors independently.',
  },
  { type: 'heading', text: '11. Cookies & Tracking' },
  {
    type: 'paragraph',
    text: 'The mobile App does not use browser cookies. We use anonymised analytics SDKs to understand App usage patterns. You can opt out of analytics via Settings → Privacy.',
  },
  { type: 'heading', text: '12. Changes to This Policy' },
  {
    type: 'paragraph',
    text: 'We may update this Privacy Policy from time to time. We will notify you of significant changes via in-app notification at least 15 days before they take effect. Continued use of the App constitutes acceptance of the updated policy.',
  },
  { type: 'heading', text: '13. Contact Us' },
  {
    type: 'paragraph',
    text: 'For any privacy-related queries, requests, or complaints, please contact our Data Protection Officer at:',
  },
  {
    type: 'bullet',
    items: [
      'Email: privacy@patientportal.com',
      'Address: Patient Portal Pvt. Ltd., Chennai, Tamil Nadu, India',
      'Response time: Within 72 hours',
    ],
  },
];

export default function PrivacyPolicyScreen() {
  return (
    <LegalContentScreen
      title="Privacy Policy"
      effectiveDate="1 Jan 2025"
      lastUpdated="30 Sep 2026"
      blocks={PRIVACY_BLOCKS}
    />
  );
}
