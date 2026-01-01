import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gradient Garden',
  description: 'Interactive ML Visualization Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
