import { Caveat, Inter, Inter_Tight } from 'next/font/google';
import SmoothScroll from '@/components/SmoothScroll';
import Nav from '@/components/v3/Nav';
import '@/components/v3/v3.css';

// Design 3 ("The Plot"), its own root layout so the v2 design keeps its own.
const inter = Inter({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-copy', display: 'swap' });
const interTight = Inter_Tight({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-head', display: 'swap' });
const caveat = Caveat({ subsets: ['latin'], weight: ['600'], variable: '--font-hand', display: 'swap' });

export const metadata = {
  title: 'Touchgrass.DEVS',
  description:
    'A four-person studio for websites, web apps, AI integration and ongoing support. Clean engineering, modern design.',
};

export const viewport = { themeColor: '#ffffff' };

export default function V3Layout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable} ${caveat.variable}`}>
      <body className="v3">
        <SmoothScroll>
          <Nav />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
