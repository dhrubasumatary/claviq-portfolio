import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { TransitionProvider } from "@/components/motion/TransitionProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: true,
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: "Claviq | Find. Win. Keep.",
  description: "Early Claviq Revenue Engine prototypes for five industries, shown with sample data. AI for revenue growth.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#11130f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <style>{`html{background:#11130f;color-scheme:dark}`}</style>
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js")` }} />
      </head>
      <body>
        <MotionProvider>
          <TransitionProvider>
            <a className="skip-link mono-ui" href="#prototypes">
              Skip to prototypes
            </a>
            <Header />
            {children}
            <Footer />
          </TransitionProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
