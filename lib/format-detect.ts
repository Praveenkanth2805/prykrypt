import {
  detectImageFormat,
  getRecommendedOutputFormat,
  isLossyFormat,
} from "@pinta365/steganography";
import { PryKryptError } from "./errors";

export type EncodeMethod = "lsb" | "dct";

export interface EncodePlan {
  /** Format of the uploaded cover as detected from magic bytes. */
  inputFormat: string;
  /** Which steganography engine to use. */
  method: EncodeMethod;
  /** MIME type the encoder will produce. */
  outputMime: string;
  /** File extension for the download. */
  outputExtension: string;
  /** True when the payload must stay text-only (JPEG DCT). */
  textOnly: boolean;
  /** Human-readable reason shown in the UI. */
  reason: string;
}

/** Minimal magic-byte fallback in case the library cannot identify the file. */
function fallbackFormat(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "png";
  }
  if (bytes.length >= 3 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return "gif";
  }
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "bmp";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

/** Detect an image format from raw bytes. Returns null if unknown. */
export function detectFormat(bytes: Uint8Array): string | null {
  try {
    const detected = detectImageFormat(bytes);
    if (detected) return detected;
  } catch {
    /* fall through to magic bytes */
  }
  return fallbackFormat(bytes);
}

/**
 * Decide the steganography method and output format from the cover image.
 *
 * - Lossless cover (PNG, BMP, GIF, WebP-lossless) -> LSB -> PNG output.
 *   High capacity, files supported, payload survives lossless round-trips.
 *
 * - JPEG cover -> DCT -> JPEG output. Tiny capacity, text only, survives
 *   moderate recompression but not resizing or aggressive quality loss.
 */
export function planEncode(coverBytes: Uint8Array): EncodePlan {
  const inputFormat = detectFormat(coverBytes);
  if (!inputFormat) {
    throw new PryKryptError(
      "UNKNOWN_FORMAT",
      "This file is not a recognised image. Use a PNG or JPEG cover image.",
    );
  }

  const recommendation = getRecommendedOutputFormat(inputFormat);
  const lossy = isLossyFormat(inputFormat);

  if (lossy) {
    return {
      inputFormat,
      method: "dct",
      outputMime: "image/jpeg",
      outputExtension: "jpg",
      textOnly: true,
      reason:
        recommendation?.reason ??
        "JPEG uses lossy compression, so the payload is embedded in DCT coefficients. Capacity is very small and text-only.",
    };
  }

  return {
    inputFormat,
    method: "lsb",
    outputMime: "image/png",
    outputExtension: "png",
    textOnly: false,
    reason:
      recommendation?.reason ??
      `${inputFormat.toUpperCase()} is a lossless format. The output is re-encoded as PNG so the payload survives intact.`,
  };
}