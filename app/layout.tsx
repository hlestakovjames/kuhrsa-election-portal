import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";
import PortalSessionProvider from "@/components/auth/PortalSessionProvider";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2BB9EC",
};

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "KUHRSA Elections" },
  title: {
    default: "KUHRSA Election Portal",
    template: "%s | KUHRSA Election Portal",
  },
  description:
    "The official KUHRSA Election Portal for election information, candidate engagement, election administration and member participation.",
  applicationName: "KUHRSA Election Portal",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  icons: {
    icon: "/images/kuhrsa_logo.jpeg",
    shortcut: "/images/kuhrsa_logo.jpeg",
    apple: "/images/kuhrsa_logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        <PortalSessionProvider>{children}</PortalSessionProvider>
      </body>
    </html>
  );
}
