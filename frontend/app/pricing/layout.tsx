import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — Free & Premium Plans',
  description: 'Start building your hackathon portfolio for free. Upgrade to Premium for unlimited projects, custom branding, and more.',
  robots: {
    index: true,
    follow: true,
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
