import type { Metadata } from "next";

import HidePanel from "@/components/HidePanel";

export const metadata: Metadata = {
  title: "Hide Text in an Image",
  description:
    "Hide private text messages inside PNG and JPEG images with PryKrypt. Add optional AES-256-GCM password encryption and process everything locally in your browser.",
  alternates: { canonical: "/hide" },
  openGraph: {
    type: "website",
    url: "/hide",
    title: "Hide Text in an Image – PryKrypt",
    description:
      "Embed private text messages inside PNG and JPEG images with optional password encryption. Free and processed locally.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PryKrypt — Your Secrets, Hidden in Pixels.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hide Text in an Image – PryKrypt",
    description:
      "Hide private text in PNG and JPEG images with optional password encryption.",
    images: ["/opengraph-image"],
  },
};

export default function HidePage() {
  return <HidePanel />;
}