
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Info,
  KeyRound,
  Layers,
  Lock,
  RefreshCw,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";

import Alert from "@/components/Alert";
import ImageDropzone from "@/components/ImageDropzone";
import Reveal from "@/components/Reveal";
import StepHeader from "@/components/StepHeader";
import { HEADER_LENGTH, buildContainer, serializePayload } from "@/lib/container";
import { ENCRYPTION_OVERHEAD, encryptBytes, isCryptoAvailable } from "@/lib/crypto";
import { PryKryptError, toMessage } from "@/lib/errors";
import { formatBytes, formatPercent } from "@/lib/format";
import {
  MAX_PIXELS,
  cloneImageData,
  imageDataToPngBlob,
  readImageData,
  readImageForEncoding,
} from "@/lib/image";
import { embedBytes, extractContainer, getCapacityBytes } from "@/lib/stego";
import { planEncode, type EncodePlan } from "@/lib/format-detect";
import { embedInJpeg, extractFromJpeg, probeJpegCapacity } from "@/lib/jpeg-stego";

interface EncodeResult {
  url: string;
  file: File;
  size: number;
  width: number;
  height: number;
  verified: boolean;
  encrypted: boolean;
  outputExtension: string;
}

export default function HidePanel() {
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [hadTransparency, setHadTransparency] = useState(false);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EncodeResult | null>(null);

  const [plan, setPlan] = useState<EncodePlan | null>(null);
  const [coverBytes, setCoverBytes] = useState<Uint8Array | null>(null);
  const [jpegCapacity, setJpegCapacity] = useState(0);

  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [shareSupported, setShareSupported] = useState(false);

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    if (typeof navigator.canShare !== "function" || typeof navigator.share !== "function") return;

    try {
      const probe = new File([new Uint8Array([0])], "probe.png", { type: "image/png" });
      setShareSupported(navigator.canShare({ files: [probe] }));
    } catch {
      /* unsupported — leave as false */
    }
  }, []);

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  useEffect(() => () => {
    if (result) URL.revokeObjectURL(result.url);
  }, [result]);

  const handleImage = useCallback(async (file: File) => {
    setError(null);
    setResult(null);
    setHadTransparency(false);
    setShareError(null);

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file. PNG or JPEG.");
      return;
    }

    try {
      const previewUrl = URL.createObjectURL(file);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const detected = planEncode(bytes);

      const loaded = await readImageForEncoding(file);

      if (loaded.data.width * loaded.data.height > MAX_PIXELS) {
        URL.revokeObjectURL(previewUrl);
        throw new PryKryptError(
          "IMAGE_TOO_LARGE",
          `Cover images above ${Math.round(MAX_PIXELS / 1_000_000)} megapixels are not supported.`,
        );
      }

      setImageData(loaded.data);
      setImagePreview(previewUrl);
      setImageName(file.name);
      setHadTransparency(loaded.hadTransparency);
      setCoverBytes(bytes);
      setPlan(detected);

      if (detected.method === "dct") {
        try {
          setJpegCapacity(await probeJpegCapacity(bytes));
        } catch {
          setJpegCapacity(0);
        }
      } else {
        setJpegCapacity(0);
      }
    } catch (cause) {
      setError(toMessage(cause, "Could not read this image."));
    }
  }, []);

  const capacityBytes = useMemo(() => {
    if (!imageData) return 0;
    if (plan?.method === "dct") return jpegCapacity;
    return getCapacityBytes(imageData.width, imageData.height);
  }, [imageData, plan, jpegCapacity]);

  const requiredBytes = useMemo(() => {
    if (!imageData) return 0;

    const plainSize = 1 + new TextEncoder().encode(message).length;
    const overhead = password.length > 0 ? ENCRYPTION_OVERHEAD : 0;

    return HEADER_LENGTH + overhead + plainSize;
  }, [imageData, message, password]);

  const usage = capacityBytes > 0 ? (requiredBytes / capacityBytes) * 100 : 0;
  const overCapacity = capacityBytes > 0 && requiredBytes > capacityBytes;

  const canEncode =
    !!imageData &&
    !!plan &&
    !busy &&
    !overCapacity &&
    message.trim().length > 0;

  const handleReset = () => {
    setImageData(null);
    setImagePreview(null);
    setImageName("");
    setMessage("");
    setPassword("");
    setResult(null);
    setError(null);
    setHadTransparency(false);
    setShareError(null);
    setSharing(false);
    setPlan(null);
    setCoverBytes(null);
    setJpegCapacity(0);
  };

  const handleEncode = async () => {
    if (!imageData || !plan) {
      setError("Upload a cover image first.");
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);
    setShareError(null);

    try {
      if (!message.trim()) {
        throw new PryKryptError("EMPTY_SECRET", "Enter a secret message to hide.");
      }

      const plain = serializePayload({ type: "text", text: message });

      const encrypted = password.length > 0;

      if (encrypted && !isCryptoAvailable()) {
        throw new PryKryptError(
          "CRYPTO_UNAVAILABLE",
          "Password protection is unavailable here. Use HTTPS or localhost.",
        );
      }

      const body = encrypted ? await encryptBytes(plain, password) : plain;
      const container = buildContainer(body, encrypted);

      let outputBlob: Blob;
      let outWidth = imageData.width;
      let outHeight = imageData.height;

      if (plan.method === "dct") {
        if (!coverBytes) {
          throw new PryKryptError("NO_COVER", "Cover image is missing.");
        }

        const { output } = await embedInJpeg(coverBytes, container);
        const jpegBuffer = new ArrayBuffer(output.byteLength);
        new Uint8Array(jpegBuffer).set(output);
        outputBlob = new Blob([jpegBuffer], { type: "image/jpeg" });
      } else {
        const cap = getCapacityBytes(imageData.width, imageData.height);

        if (container.length > cap) {
          throw new PryKryptError(
            "CAPACITY_EXCEEDED",
            `This image can hide ${formatBytes(cap)}, but ${formatBytes(container.length)} is required.`,
          );
        }

        const working = cloneImageData(imageData);
        embedBytes(working, container);
        outputBlob = await imageDataToPngBlob(working);
        outWidth = working.width;
        outHeight = working.height;
      }

      let verified = false;

      try {
        if (plan.method === "dct") {
          const { body: readBody } = await extractFromJpeg(
            new Uint8Array(await outputBlob.arrayBuffer()),
          );

          verified =
            readBody.length === body.length &&
            readBody.every((value, index) => value === body[index]);
        } else {
          const check = await readImageData(outputBlob);
          const roundTrip = extractContainer(check);

          verified =
            roundTrip.body.length === body.length &&
            roundTrip.body.every((value, index) => value === body[index]);
        }
      } catch {
        verified = false;
      }

      const fileName = `prykrypt-image.${plan.outputExtension}`;
      const file = new File([outputBlob], fileName, { type: plan.outputMime });

      setResult({
        url: URL.createObjectURL(outputBlob),
        file,
        size: outputBlob.size,
        width: outWidth,
        height: outHeight,
        verified,
        encrypted,
        outputExtension: plan.outputExtension,
      });
    } catch (cause) {
      setError(toMessage(cause, "Encoding failed."));
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    if (!result) return;

    setShareError(null);
    setSharing(true);

    try {
      await navigator.share({
        files: [result.file],
        title: "PryKrypt — Your Secrets, Hidden in Pixels.",
        text: "Open this image in PryKrypt to reveal the hidden message.",
      });
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setShareError("Sharing failed. You can download the image instead.");
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <Reveal>
        <header>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Hide a Secret
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Hide a private message inside an image. Choose PNG or JPEG and add an optional
            password. Everything stays on your device.
          </p>
        </header>
      </Reveal>

      <Reveal>
        <section className="card p-4 sm:p-6">
          <StepHeader
            index={1}
            title="Cover image"
            subtitle="Choose an image. Its format is detected automatically."
          />

          <div className="mt-4">
            {imageData && imagePreview ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative overflow-hidden rounded-xl border border-white/10 bg-ink-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Cover preview"
                    className="h-40 w-full object-contain sm:h-40 sm:w-48"
                  />
                  <button
                    type="button"
                    aria-label="Remove cover image"
                    onClick={handleReset}
                    disabled={busy}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-slate-200 backdrop-blur transition hover:bg-black/80 disabled:opacity-50"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-semibold text-slate-100">{imageName}</p>
                  <p className="mt-1 text-slate-400">
                    {imageData.width} × {imageData.height} px
                  </p>
                  <p className="mt-1 text-slate-400">
                    Capacity:{" "}
                    <span className="font-semibold text-pry-300">
                      {capacityBytes > 0 ? formatBytes(capacityBytes) : "calculating…"}
                    </span>
                  </p>

                  {hadTransparency ? (
                    <p className="mt-2 text-xs leading-relaxed text-amber-300/90">
                      Transparent pixels were composited onto black so the hidden message can be
                      preserved.
                    </p>
                  ) : null}

                  <button
                    type="button"
                    className="btn-ghost mt-3 w-full sm:w-auto"
                    onClick={handleReset}
                    disabled={busy}
                  >
                    <RefreshCw size={14} />
                    Replace image
                  </button>
                </div>
              </div>
            ) : (
              <ImageDropzone
                onFile={handleImage}
                title="Drop a cover image here"
                hint="or tap to browse · PNG, JPEG, WebP, GIF, BMP accepted · stays on your device"
                disabled={busy}
              />
            )}
          </div>

          {plan ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-pry-500/15 text-pry-300">
                  {plan.method === "dct" ? <Lock size={14} /> : <Layers size={14} />}
                </span>

                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-200">
                    {plan.inputFormat.toUpperCase()} image
                    <span className="mx-1.5 text-slate-600">·</span>
                    <span className="text-pry-300">
                      {plan.method === "dct" ? "JPEG method" : "PNG method"}
                    </span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {plan.reason}
                  </p>
                </div>
              </div>

              {plan.textOnly ? (
                <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-100/90">
                    <Info size={13} className="mt-0.5 shrink-0 text-amber-300" />
                    <span>
                      <strong className="text-amber-200">JPEG image selected.</strong> JPEG images
                      have less space for hidden messages. Choose a PNG image if your message is
                      too large.
                    </span>
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      </Reveal>

      <Reveal>
        <section className="card p-4 sm:p-6">
          <StepHeader
            index={2}
            title="Secret message"
            subtitle="Write the message you want to hide."
          />

          <div className="mt-4">
            <label className="label" htmlFor="secret-message">
              Your message
            </label>
            <textarea
              id="secret-message"
              className="field min-h-[150px] resize-y"
              placeholder="Type your secret message here…"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              disabled={busy}
              maxLength={200_000}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              {new TextEncoder().encode(message).length} bytes
            </p>
          </div>

          <div className="mt-5">
            <label className="label" htmlFor="password">
              Password <span className="normal-case text-slate-500">(optional)</span>
            </label>

            <div className="relative">
              <Lock
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="field pl-9 pr-20"
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={busy}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-400 hover:text-slate-200"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              A password keeps your hidden message private. Without one, anyone with the image can
              read it.
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="card p-4 sm:p-6">
          <StepHeader
            index={3}
            title="Hide your message"
            subtitle="Check the available space and create your image."
          />

          {imageData ? (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                <span className="min-w-0 truncate">
                  {formatBytes(requiredBytes)} / {formatBytes(capacityBytes)}
                </span>
                <span
                  className={
                    overCapacity
                      ? "shrink-0 font-semibold text-red-300"
                      : "shrink-0 text-slate-400"
                  }
                >
                  {formatPercent(usage)}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={[
                    "h-full rounded-full transition-all",
                    overCapacity
                      ? "bg-gradient-to-r from-red-500 to-rose-500"
                      : "bg-gradient-to-r from-pry-500 to-fuchsia-500",
                  ].join(" ")}
                  style={{ width: `${Math.min(100, Math.max(1, usage))}%` }}
                />
              </div>

              {overCapacity ? (
                <p className="text-xs text-red-300">
                  Your message is too large for this image. Choose a larger image or shorten your
                  message.
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              className="btn-primary w-full sm:w-auto"
              onClick={handleEncode}
              disabled={!canEncode}
            >
              {busy ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Processing…
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Hide message in image
                </>
              )}
            </button>

            {result ? (
              <a
                className="btn-ghost w-full justify-center sm:w-auto"
                href={result.url}
                download={result.file.name}
              >
                <Download size={16} />
                Download {result.outputExtension.toUpperCase()}
              </a>
            ) : null}

            {result && shareSupported ? (
              <button
                type="button"
                className="btn-ghost w-full justify-center sm:w-auto"
                onClick={handleShare}
                disabled={sharing}
              >
                {sharing ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <Share2 size={16} />
                )}
                Share as file
              </button>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4">
              <Alert tone="error" title="Could not hide message">
                {error}
              </Alert>
            </div>
          ) : null}

          {shareError ? (
            <div className="mt-3">
              <Alert tone="warning">{shareError}</Alert>
            </div>
          ) : null}

          {result ? (
            <div className="mt-5 animate-fade-up space-y-4">
              <Alert
                tone={result.verified ? "success" : "warning"}
                title={result.verified ? "Message hidden successfully" : "Verification failed"}
              >
                {result.verified
                  ? `The hidden message was read back successfully from the generated ${result.outputExtension.toUpperCase()} image${
                      result.encrypted ? " with password protection" : ""
                    }.`
                  : "The message was written, but the verification check could not confirm it. The image is still available below."}
              </Alert>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-ink-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={result.url}
                    alt="Generated PryKrypt image"
                    className="h-40 w-full object-contain sm:h-44 sm:w-52"
                  />
                </div>

                <div className="min-w-0 flex-1 text-sm text-slate-300">
                  <p className="truncate font-semibold text-slate-100">{result.file.name}</p>
                  <p className="mt-1 text-slate-400">
                    {result.width} × {result.height} px · {formatBytes(result.size)}
                  </p>

                  <p className="mt-3 text-xs leading-relaxed text-slate-500">
                    {result.encrypted
                      ? "A password is required to reveal this message."
                      : "No password was set. Anyone with this image can reveal the message."}
                  </p>

                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-300/90">
                    <ShieldCheck size={13} />
                    Processed on your device
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-100/90">
                  <Info size={14} className="mt-0.5 shrink-0 text-amber-300" />
                  <span>
                    <strong className="text-amber-200">Keep the original image unchanged.</strong>{" "}
                    Converting, editing, resizing, cropping, or recompressing the image may destroy
                    the hidden message. Some messaging apps modify images when sending them as
                    photos. Send it as a file or document to help preserve the original.
                  </span>
                </p>
              </div>
            </div>
          ) : null}
        </section>
      </Reveal>
    </div>
  );
}
