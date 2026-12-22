import "@/global.css";
import Script from "next/script";


import { SITE_NAME_FALLBACK, SITE_URL } from "@/lib/seo/config";

import { Snackbar } from "@/components/snackbar";
import { ProgressBar } from "@/components/progress-bar";
import { MotionLazy } from "@/components/animate/motion-lazy";

import { themeConfig, ThemeProvider } from "@/theme";

import { LocalizationProvider } from "@/locales";

import { StoreProvider } from "@/redux";

import { AuthLayout } from "@/auth/layouts";
import { MainLayout } from "@/layouts/main";

import { getVendorServer } from "@/api/catalog.server";



export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata() {
  const vendor = await getVendorServer();
  const siteName = vendor?.vendor_name || SITE_NAME_FALLBACK;
  const icon = vendor?.logo || undefined;

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: siteName,
    title: { default: siteName, template: `%s | ${siteName}` },
    icons: icon ? { icon, apple: icon } : undefined,
    formatDetection: { email: false, address: false, telephone: false },
    // Search Console verification is opt-in via env so no placeholder token is ever shipped.
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

export default async function RootLayout({ children }) {
  // Seed the store with the vendor so the logo/name/contact render identically on the server and on
  // first client render (no `src="undefined"` request, no layout shift when the persisted vendor loads).
  const vendor = await getVendorServer();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Preconnects — only for above-the-fold critical resources */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://venturekartapi.walkershive.com.np" crossOrigin="anonymous" />

      </head>
      <body>
        <LocalizationProvider>
          <ThemeProvider
            defaultMode={themeConfig.defaultMode}
            modeStorageKey={themeConfig.modeStorageKey}
          >
            <MotionLazy>
              <StoreProvider initialVendor={vendor}>
                <Snackbar />
                <ProgressBar />
                <AuthLayout>
                  <MainLayout>{children}</MainLayout>
                </AuthLayout>
              </StoreProvider>
            </MotionLazy>
          </ThemeProvider>
        </LocalizationProvider>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-TFLWZ2HSN5" strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
      
                gtag('config', 'G-TFLWZ2HSN5');
              `}
            </Script>
      </body>
    </html>
  );
}