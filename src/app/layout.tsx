import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import "react-calendar/dist/Calendar.css";
import "@/app/calendar/custom-calendar.css";
import Providers from "./providers";
import NavbarWrapper from "./navbar/NavbarWrapper";
import ContentShell from "./ContentShell";
import { SidebarProvider } from "./navbar/SidebarContext";
import { TradesSidebarSlotProvider } from "./navbar/TradesSidebarSlot";
import { ToastProvider } from "@/hooks/useToast";
import PWARegister from "./PWARegister";
import NativeBridge from "./NativeBridge";
import PushRegister from "./PushRegister";
import CookieConsent from "./CookieConsent";
import DocumentTitle from "./DocumentTitle";

// Single typeface for the whole app - headings inherit this via
// globals.css, so there's no separate display/serif font. DM Sans is a
// variable font, so omitting `weight` loads the full axis (400-700 used
// across the UI).
const dmSans = DM_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const SITE_URL = "https://cuequill.com";
const SITE_DESCRIPTION =
  "A trading journal that remembers for you. Log trades, sync IBKR, and ask Quill AI about your own options trading.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Cuequill - a trading journal that remembers for you",
    template: "%s · Cuequill",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Cuequill",
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Cuequill",
    url: SITE_URL,
    title: "Cuequill - a trading journal that remembers for you",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Cuequill - a trading journal that remembers for you",
    description: SITE_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: "Cuequill",
    // "black-translucent" lets the app draw beneath the status bar so
    // the navbar + safe-area padding handle the inset cleanly.
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

// `viewport-fit=cover` is required for iOS to expose the safe-area
// insets to CSS (`env(safe-area-inset-top)` etc.). themeColor here
// drives the Android system bar tint when launched as a PWA.
export const viewport: Viewport = {
  themeColor: "#0E0E10",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint so there's no flash of
            the wrong palette. Defaults to dark (the original UI). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('cuequill:theme');var m=t==='light'?'light':'dark';var e=document.documentElement;e.classList.add(m);e.style.colorScheme=m;}catch(e){document.documentElement.classList.add('dark');}})();",
          }}
        />
        {/* Apply the saved accent pack before first paint so the UI is
            painted in the chosen accent with no flash of teal. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var a=localStorage.getItem('cuequill:accent');if(a){document.documentElement.setAttribute('data-accent',a);}}catch(e){}})();",
          }}
        />
        {/* Apply the saved sidebar-collapsed state before first paint so the
            content offset doesn't jump from expanded to collapsed on load. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(localStorage.getItem('cuequill:sidebar-collapsed')==='1'){document.documentElement.classList.add('nav-collapsed');}}catch(e){}})();",
          }}
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.2.0/css/all.min.css"
        />
      </head>
      <body className={dmSans.className}>
        <Providers>
          <ToastProvider>
            <SidebarProvider>
              <TradesSidebarSlotProvider>
                <NavbarWrapper />
                <ContentShell>{children}</ContentShell>
              </TradesSidebarSlotProvider>
            </SidebarProvider>
            <DocumentTitle />
            <PWARegister />
            <NativeBridge />
            <PushRegister />
            <CookieConsent />
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
