import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FinanceOS — Personal finance, clarified",
  description: "Track spending, manage budgets, hit savings goals, and understand your money with FinanceOS.",
  applicationName: "FinanceOS",
  appleWebApp: {
    capable: true,
    title: "FinanceOS",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  // Signals this is a web application, not a document — suppresses Safari Reader Mode
  other: {
    "apple-mobile-web-app-capable": "yes",
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#F6F1E7",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <head>
        {/* Explicitly signal a web app to suppress Safari Reader Mode */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="font-sans antialiased bg-cream text-ink">{children}</body>
    </html>
  );
}
