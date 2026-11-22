import type { Metadata } from "next";
import "./globals.css";
import Script from 'next/script';
import Navbar from "../components/Navbar";
import Providers from "@/components/Providers";

// Import production logging configuration
import "@/lib/production-logging";

export const metadata: Metadata = {
  title: "AI Business Group | University of Michigan",
  description: "Shaping the future of AI in business — one project at a time. Join ABG's mission to bridge artificial intelligence and real-world business impact at the University of Michigan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="stylesheet" href="/redesign/assets/typography.css" /></head>
      <body suppressHydrationWarning className="bg-[#00274c] text-white">
        {/* Google Analytics */}
        {GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_MEASUREMENT_ID}', {
                  page_title: document.title,
                  page_location: window.location.href,
                });
              `}
            </Script>
          </>
        )}

        {process.env.NODE_ENV === 'development' && process.env.AIBG_LOCAL_PERSONAS === '1' && (
          <Script src="/redesign/assets/dev-panel.js" strategy="afterInteractive" />
        )}
        <Providers>
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
