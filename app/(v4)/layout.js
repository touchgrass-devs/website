import { IM_Fell_French_Canon, Libre_Caslon_Text } from 'next/font/google';
import SmoothScroll from '@/components/SmoothScroll';
import '@/components/v4/v4.css';

// Design 4 ("The Treatise"), its own root layout so it shares nothing with Design 3.
const fell = IM_Fell_French_Canon({ subsets: ['latin'], weight: '400', variable: '--font-fell', display: 'swap' });
const caslon = Libre_Caslon_Text({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-caslon', display: 'swap' });

export const metadata = {
  title: 'Touchgrass.DEVS',
  description:
    'A four-person studio for websites, web apps, AI integration and ongoing support. Clean engineering, modern design.',
};

export const viewport = { themeColor: '#e8ddc3' };

export default function V4Layout({ children }) {
  return (
    <html lang="en" className={`${fell.variable} ${caslon.variable}`}>
      <body className="v4">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
