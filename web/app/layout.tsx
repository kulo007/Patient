import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EasyMedic Admin — Hospital Management Platform',
  description: 'Enterprise-grade clinical management, patient engagement, and outpatient queue coordination system.',
};

import { Inter } from 'next/font/google';
import { HospitalProvider } from '@/src/context/HospitalContext';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <HospitalProvider>{children}</HospitalProvider>
      </body>
    </html>
  );
}

