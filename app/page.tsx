
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Layers,
  Lock,
  ScanSearch,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Free Image Steganography Tool – Hide Text in Images",
  description:
    "Hide secret text inside PNG and JPEG images with PryKrypt, a free online image steganography tool. Add optional password encryption and process everything privately in your browser.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Free Image Steganography Tool – PryKrypt",
    description:
      "Hide private messages inside PNG and JPEG images with optional password-based encryption. Free, private, and processed locally in your browser.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Image Steganography Tool – PryKrypt",
    description:
      "Hide secret text inside PNG and JPEG images with optional password encryption. No uploads, no accounts, no servers.",
  },
};

const FEATURES = [
  {
    icon: Lock,
    title: "Password protection",
    body: "Add an optional password to keep your hidden message private. Only someone with the correct password can reveal it.",
  },
  {
    icon: Layers,
    title: "Works with PNG and JPEG",
    body: "Hide messages inside PNG or JPEG images while keeping the image looking just like an ordinary picture.",
  },
  {
    icon: ShieldCheck,
    title: "Your privacy matters",
    body: "Everything happens directly on your device. No uploads, accounts, or personal data collection.",
  },
  {
    icon: CheckCircle2,
    title: "Checked before download",
    body: "PryKrypt checks the generated image to make sure your hidden message can be recovered before offering the download.",
  },
];

const STEPS = [
  {
    icon: Upload,
    title: "Choose an image",
    body: "Select a PNG or JPEG image to use as the cover for your hidden message.",
  },
  {
    icon: Lock,
    title: "Write your message",
    body: "Enter the message you want to hide. Add a password if you want extra privacy.",
  },
  {
    icon: Download,
    title: "Download your image",
    body: "Save the generated image. It looks like an ordinary picture but contains your hidden message.",
  },
  {
    icon: ScanSearch,
    title: "Reveal your message",
    body: "Open the same image in PryKrypt and enter your password if one was used.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      <Reveal>
        <section className="pt-6 text-center sm:pt-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-pry-500/30 bg-pry-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-pry-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Private · No uploads · No accounts
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight text-white sm:text-6xl">
            Your Secrets,{" "}
            <span className="bg-gradient-to-r from-pry-400 via-fuchsia-400 to-pry-300 bg-clip-text text-transparent">
              Hidden in Pixels.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            PryKrypt lets you hide private messages inside ordinary PNG and JPEG images.
            Add an optional password, download your image, and reveal your message whenever
            you need it — all without sending your data to a server.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/hide" className="btn-primary px-6 py-3 text-base">
              Hide a Secret
            </Link>
            <Link href="/extract" className="btn-ghost px-6 py-3 text-base">
              Extract a Secret
            </Link>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card h-full p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pry-500/15 text-pry-300">
                <Icon size={20} strokeWidth={1.8} />
              </span>
              <h2 className="mt-3 text-base font-bold text-white">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{body}</p>
            </div>
          ))}
        </section>
      </Reveal>

      <Reveal>
        <section>
          <h2 className="text-center text-xs font-bold uppercase tracking-[0.25em] text-pry-300">
            How it works
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card h-full p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-pry-500/15 text-pry-300">
                  <Icon size={17} strokeWidth={1.9} />
                </span>
                <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{body}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-5 max-w-2xl text-center text-xs leading-relaxed text-slate-500">
            Keep the downloaded image unchanged. Editing, resizing, or recompressing it may
            damage the hidden message.
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="card p-6 text-center sm:p-10">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Your messages. Your images. Your privacy.
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
            No account required. No uploads. Just choose an image, hide your message,
            and keep it private.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/hide" className="btn-primary">
              Get Started
            </Link>
            <Link href="/about" className="btn-ghost">
              Learn More
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
