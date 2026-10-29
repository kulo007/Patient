import React from 'react';
import { LegalContentScreen, LegalBlock } from '@/components/common';

const TERMS_BLOCKS: LegalBlock[] = [
  {
    type: 'note',
    text: 'Please read these Terms carefully before using the Patient Portal app. By creating an account or using our services, you agree to be bound by these Terms.',
  },
  { type: 'heading', text: '1. Acceptance of Terms' },
  {
    type: 'paragraph',
    text: 'By accessing or using Patient Portal ("the App"), you agree to comply with and be legally bound by these Terms of Service. If you do not agree to any of these terms, please do not use the App.',
  },
  { type: 'heading', text: '2. Eligibility' },
  {
    type: 'paragraph',
    text: 'You must be at least 18 years of age to create an account. Minors may be registered by a parent or legal guardian as a dependent. By using the App, you confirm that you meet this eligibility requirement.',
  },
  { type: 'heading', text: '3. Account Registration' },
  {
    type: 'paragraph',
    text: 'To access most features, you must register using your mobile number. You are responsible for:',
  },
  {
    type: 'bullet',
    items: [
      'Providing accurate and complete information during registration.',
      'Keeping your OTP and account credentials confidential.',
      'All activity that occurs under your account.',
      'Notifying us immediately of any unauthorised access.',
    ],
  },
  { type: 'heading', text: '4. Medical Information Disclaimer' },
  {
    type: 'paragraph',
    text: 'Patient Portal is an appointment booking and health record management platform. The App does not provide medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional for medical decisions.',
  },
  {
    type: 'note',
    text: '⚕️ Information shared through the App is used only to connect you with healthcare providers — it does not replace professional medical consultation.',
  },
  { type: 'heading', text: '5. Permitted Use' },
  { type: 'paragraph', text: 'You agree to use Patient Portal only to:' },
  {
    type: 'bullet',
    items: [
      'Book and manage outpatient (OP) appointments.',
      'Access your personal health records and prescriptions.',
      'Join virtual teleconsultation sessions.',
      'Manage family member profiles with appropriate consent.',
      'Request emergency assistance through SOS features.',
    ],
  },
  { type: 'heading', text: '6. Prohibited Conduct' },
  { type: 'paragraph', text: 'You must not:' },
  {
    type: 'bullet',
    items: [
      'Use the App for any unlawful purpose.',
      'Share false or misleading health information.',
      'Attempt to access other users\' data or accounts.',
      'Reverse-engineer, scrape, or exploit the App.',
      'Harass, threaten, or harm other users or healthcare providers.',
    ],
  },
  { type: 'divider' },
  { type: 'heading', text: '7. Appointments & Cancellations' },
  {
    type: 'paragraph',
    text: 'Appointment bookings are subject to doctor availability. Cancellations must be made at least 2 hours before the scheduled time. Repeated no-shows may result in restrictions on future bookings.',
  },
  { type: 'heading', text: '8. Payments' },
  {
    type: 'paragraph',
    text: 'Consultation fees are charged at the time of booking confirmation. All payments are processed securely. Refunds for cancelled appointments are processed within 5–7 working days to the original payment method.',
  },
  { type: 'heading', text: '9. Intellectual Property' },
  {
    type: 'paragraph',
    text: 'All content, branding, and features of Patient Portal are the exclusive property of Patient Portal Pvt. Ltd. You may not reproduce or distribute any part of the App without written permission.',
  },
  { type: 'heading', text: '10. Limitation of Liability' },
  {
    type: 'paragraph',
    text: 'To the maximum extent permitted by law, Patient Portal shall not be liable for any indirect, incidental, or consequential damages arising from your use of the App, including but not limited to medical decisions made based on information viewed in the App.',
  },
  { type: 'heading', text: '11. Termination' },
  {
    type: 'paragraph',
    text: 'We reserve the right to suspend or terminate your account at any time if you violate these Terms or engage in conduct that we determine, at our sole discretion, to be harmful to other users, healthcare providers, or the platform.',
  },
  { type: 'heading', text: '12. Changes to Terms' },
  {
    type: 'paragraph',
    text: 'We may update these Terms periodically. Continued use of the App after changes are posted constitutes your acceptance of the revised Terms. We will notify you of material changes via in-app notification.',
  },
  { type: 'heading', text: '13. Governing Law' },
  {
    type: 'paragraph',
    text: 'These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Chennai, Tamil Nadu.',
  },
];

export default function TermsScreen() {
  return (
    <LegalContentScreen
      title="Terms of Service"
      effectiveDate="1 Jan 2025"
      lastUpdated="30 Sep 2026"
      blocks={TERMS_BLOCKS}
    />
  );
}
