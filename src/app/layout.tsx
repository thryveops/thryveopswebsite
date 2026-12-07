import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { HolidayBanner, SeasonProvider } from "@/components/Season";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://thryveops.com"),
  title: {
    default: "ThryveOps — Websites & Google Growth for Local Businesses",
    template: "%s — ThryveOps",
  },
  description:
    "ThryveOps builds fast websites and runs Google profiles, reviews and Meta ads for local businesses in Maryland, Virginia and Florida. Free homepage mockup. Plans from $150/mo.",
  openGraph: {
    title: "ThryveOps — More calls. More reviews. More customers.",
    description: "Websites, Google profiles, reviews and ads for local businesses. See a free mockup of your new homepage before you pay anything.",
    url: "https://thryveops.com",
    siteName: "ThryveOps",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#14161b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${manrope.variable}`}>
      <body className="grain min-h-dvh">
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-paper px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SeasonProvider>
          <SmoothScroll />
          <HolidayBanner />
          <Nav />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
        </SeasonProvider>
      </body>
    </html>
  );
}
