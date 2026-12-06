
import type { Metadata, Viewport } from "next";

import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";

import "./globals.css";

const SITE_URL = "https://prykrypt.vercel.app";
const CREATOR_URL = "https://praveenkanth-g.vercel.app/";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: {
    google: "RdYckMqKa8nAtaBuypwgtsEaYCK1PRXIiQVYlDh1mFs",
  },
  title: {
    default: "PryKrypt – Image Steganography Tool",
    template: "%s | PryKrypt",
  },
  description:
    "Hide secret text inside PNG and JPEG images with PryKrypt, a free, privacy-focused image steganography tool. Add optional password-based AES-256-GCM encryption. Everything runs locally in your browser.",
  applicationName: "PryKrypt",
  authors: [{ name: "Praveenkanth G", url: CREATOR_URL }],
  creator: "Praveenkanth G",
  publisher: "Praveenkanth G",
  keywords: [
    "image steganography",
    "hide text in image",
    "PNG steganography",
    "JPEG steganography",
    "image data hiding",
    "AES-256-GCM encryption",
    "password protected messages",
    "browser-based privacy tool",
    "PryKrypt",
  ],
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "PryKrypt",
    title: "PryKrypt – Your Secrets, Hidden in Pixels.",
    description:
      "Hide secret text inside PNG and JPEG images with optional password-based encryption. Free, private, and processed locally in your browser.",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PryKrypt – Your Secrets, Hidden in Pixels.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PryKrypt – Your Secrets, Hidden in Pixels.",
    description:
      "Hide secret text inside PNG and JPEG images with optional password-based encryption. Everything runs locally in your browser.",
    images: ["/opengraph-image"],
  },
};

export const viewport: Viewport = {
  themeColor: "#06030d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PryKrypt",
applicationCategory: "SecurityApplication",
applicationSubCategory: "Image Steganography Tool",
browserRequirements: "Requires a modern browser with JavaScript and Web Crypto API support.",
  operatingSystem: "Any modern web browser",
  url: SITE_URL,
  description:
    "A free, privacy-focused image steganography tool that hides secret text inside PNG and JPEG images with optional AES-256-GCM password encryption. All processing happens locally in the browser.",
  inLanguage: "en",
  isAccessibleForFree: true,
  creator: {
    "@type": "Person",
    name: "Praveenkanth G",
    url: CREATOR_URL,
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
featureList: [
  "Hide text messages inside PNG images using LSB steganography",
  "Hide text messages inside JPEG images using DCT coefficients",
  "Extract hidden text messages from supported PNG and JPEG images",
  "Optional AES-256-GCM password-based encryption",
  "PBKDF2-SHA256 password-based key derivation",
  "Local browser processing without uploading image content",
  "No account required",
],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col font-sans">
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <NavBar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-8 sm:px-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
