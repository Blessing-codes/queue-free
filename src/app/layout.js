import { Fraunces, Inter } from "next/font/google";
import AppShell from "@/components/layout/AppShell";
import { ReportsProvider } from "@/context/ReportsContext";
import "./globals.scss";

// next/font downloads these Google Fonts at build time and serves
// them from our own site, so the browser never calls Google.
// Each font is exposed as a CSS variable that _tokens.scss uses.
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600"], // the design only uses Fraunces at 600
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "700"], // body, nav links, buttons/labels
  variable: "--font-inter",
});

export const metadata = {
  title: "Queue-Free",
  description:
    "Live, crowd-sourced wait times for banks, ECG offices, hospitals and government offices.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        {/* Every page (and the sidebar) can read the shared reports. */}
        <ReportsProvider>
          <AppShell>{children}</AppShell>
        </ReportsProvider>
      </body>
    </html>
  );
}
