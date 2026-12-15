import { Hanken_Grotesk } from 'next/font/google';
import Nav from '@/components/v2/Nav';
import SmoothScroll from '@/components/SmoothScroll';
import '../globals.css';

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['200', '300', '400', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata = {
  title: 'Touchgrass.DEVS',
  description:
    'A four-person studio for websites, web apps, AI integration and ongoing support. Clean engineering, modern design.',
};

export const viewport = { themeColor: '#000000' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={hanken.variable}>
      <body className="bg-void font-sans text-bone antialiased">
        <SmoothScroll>
          <Nav />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
