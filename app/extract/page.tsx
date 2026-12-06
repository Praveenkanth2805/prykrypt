import type { Metadata } from "next";

import ExtractPanel from "@/components/ExtractPanel";

export const metadata: Metadata = {
  title: "Extract Hidden Text from an Image",
  description:
    "Reveal hidden text messages from PryKrypt PNG and JPEG images. Decrypt password-protected messages locally in your browser without uploading your images.",
  alternates: { canonical: "/extract" },
  openGraph: {
    type: "website",
    url: "/extract",
    title: "Extract Hidden Text – PryKrypt",
    description:
      "Recover hidden text messages from PNG and JPEG images using PryKrypt's local extraction and decryption tools.",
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
    title: "Extract Hidden Text – PryKrypt",
    description:
      "Recover hidden messages from PNG and JPEG images privately in your browser.",
    images: ["/opengraph-image"],
  },
};

export default function ExtractPage() {
  return <ExtractPanel />;
}