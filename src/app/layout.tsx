import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Cormorant_Garamond, Courier_Prime, Italiana, Manrope, Noto_Serif_Bengali, Old_Standard_TT } from "next/font/google";
import DemoTour from "@/components/auth/DemoTour";
import WelcomeToast from "@/components/auth/WelcomeToast";
import Footer from "@/components/layout/Footer";
import RubaiPanel from "@/components/rubai/RubaiPanel";
import HideOnAppPages from "@/components/layout/HideOnAppPages";
import Navbar from "@/components/layout/Navbar";
import SkipLink from "@/components/layout/SkipLink";
import Providers from "@/components/Providers";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
// fetched only when a page shows Bangla or picks a theme that uses them, so first paint waits on fewer fonts
const bengali = Noto_Serif_Bengali({ variable: "--font-noto-bengali", subsets: ["bengali"], weight: ["300", "400", "500"], preload: false });
const wordmark = Italiana({ variable: "--font-italiana", subsets: ["latin"], weight: "400" });
const oldStandard = Old_Standard_TT({ variable: "--font-old-standard", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], preload: false });
const courier = Courier_Prime({ variable: "--font-courier", subsets: ["latin"], weight: ["400", "700"], preload: false });

export const metadata: Metadata = {
  // link previews need absolute addresses
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "https://khayal-art.vercel.app"),
  title: { default: "Khayal | Where imagination finds a home", template: "%s | Khayal" },
  description:
    "Khayal is a quiet home for Bangladeshi art: discover verified artists, follow their studios, and buy original work and fine-art prints with secure payment.",
  // installed on an iPhone: its own name under the icon, opened full screen
  appleWebApp: { title: "Khayal", statusBarStyle: "default" },
};

// viewportFit "cover" lets the page reach under the phone's rounded corners and home bar; the header, tab bar and
// floating buttons pad themselves with the safe-area insets. The status bar colour (theme-color) is not set here:
// PwaSetup owns that one tag and keeps it on the chosen theme's page colour, which a tag from here would reset.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [cormorant, manrope, bengali, wordmark, oldStandard, courier].map((font) => font.variable).join(" ");
  return (
    <html lang="en" suppressHydrationWarning className={`${fonts} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          <SkipLink />
          <Navbar />
          <main id="content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <HideOnAppPages>
            <Footer />
          </HideOnAppPages>
          <RubaiPanel />
          <Suspense fallback={null}>
            <WelcomeToast />
            <DemoTour />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
