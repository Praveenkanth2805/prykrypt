
import {
  calculateJpegCoefficientCapacity,
  embedDataInJpegCoefficients,
  encodeJpegFromCoefficients,
  extractDataFromJpegCoefficients,
  extractJpegCoefficients,
} from "@pinta365/steganography";

import { HEADER_LENGTH, parseHeader, type ContainerHeader } from "./container";
import { PryKryptError } from "./errors";

const USE_CHROMA = true;

/** Compare two byte arrays without modifying either array. */
function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;

  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }

  return true;
}

/** Embed the full PryKrypt container into JPEG DCT coefficients. */
export async function embedInJpeg(
  coverJpeg: Uint8Array,
  container: Uint8Array,
): Promise<{ output: Uint8Array; capacity: number }> {
  const expectedHeader = parseHeader(container);

  const coefficients = await extractJpegCoefficients(coverJpeg);

  if (!coefficients) {
    throw new PryKryptError(
      "JPEG_DECODE_FAILED",
      "This JPEG could not be decoded. Try a standard JPEG image.",
    );
  }

  const capacity = calculateJpegCoefficientCapacity(
    coefficients,
    USE_CHROMA,
  );

  if (container.length > capacity) {
    throw new PryKryptError(
      "CAPACITY_EXCEEDED",
      `This JPEG can hide about ${capacity} bytes, but ${container.length} bytes are required. Choose a larger JPEG or a shorter message.`,
    );
  }

  const modified = embedDataInJpegCoefficients(
    coefficients,
    container,
    USE_CHROMA,
  );

  const output = await encodeJpegFromCoefficients(modified);

  if (!output || output.length === 0) {
    throw new PryKryptError(
      "JPEG_ENCODE_FAILED",
      "Could not re-encode the JPEG.",
    );
  }

  // Verify the actual encoded JPEG, not only the in-memory coefficients.
  let verification: Awaited<ReturnType<typeof extractFromJpeg>>;

  try {
    verification = await extractFromJpeg(output);
  } catch {
    throw new PryKryptError(
      "JPEG_VERIFY_FAILED",
      "JPEG encoding completed, but the hidden payload could not be recovered. The DCT data was not preserved.",
    );
  }

  const headerMatches =
    verification.header.version === expectedHeader.version &&
    verification.header.encrypted === expectedHeader.encrypted &&
    verification.header.bodyLength === expectedHeader.bodyLength;

  const expectedBody = container.subarray(HEADER_LENGTH);

  if (
    !headerMatches ||
    !equalBytes(verification.body, expectedBody)
  ) {
    throw new PryKryptError(
      "JPEG_VERIFY_FAILED",
      "The generated JPEG failed payload verification. Try another JPEG image.",
    );
  }

  return { output, capacity };
}

/** Extract and validate the PryKrypt container from JPEG DCT coefficients. */
export async function extractFromJpeg(
  stegoJpeg: Uint8Array,
): Promise<{ header: ContainerHeader; body: Uint8Array; capacity: number }> {
  const coefficients = await extractJpegCoefficients(stegoJpeg);

  if (!coefficients) {
    throw new PryKryptError(
      "JPEG_DECODE_FAILED",
      "This JPEG could not be decoded.",
    );
  }

  const capacity = calculateJpegCoefficientCapacity(
    coefficients,
    USE_CHROMA,
  );

  if (capacity < HEADER_LENGTH) {
    throw new PryKryptError(
      "NO_PAYLOAD",
      "This JPEG is too small to contain a PryKrypt payload.",
    );
  }

  const headerBytes = extractDataFromJpegCoefficients(
    coefficients,
    HEADER_LENGTH,
    USE_CHROMA,
  );

  if (headerBytes.length < HEADER_LENGTH) {
    throw new PryKryptError(
      "NO_PAYLOAD",
      "No PryKrypt payload found in this JPEG.",
    );
  }

  const header = parseHeader(headerBytes);
  const total = HEADER_LENGTH + header.bodyLength;

  if (total > capacity) {
    throw new PryKryptError(
      "CORRUPT_PAYLOAD",
      "The payload length exceeds this JPEG's capacity.",
    );
  }

  const full = extractDataFromJpegCoefficients(
    coefficients,
    total,
    USE_CHROMA,
  );

  if (full.length < total) {
    throw new PryKryptError(
      "CORRUPT_PAYLOAD",
      "The JPEG payload is incomplete.",
    );
  }

  return {
    header,
    body: full.slice(HEADER_LENGTH, total),
    capacity,
  };
}

export async function probeJpegCapacity(
  coverJpeg: Uint8Array,
): Promise<number> {
  const coefficients = await extractJpegCoefficients(coverJpeg);

  if (!coefficients) return 0;

  return calculateJpegCoefficientCapacity(
    coefficients,
    USE_CHROMA,
  );
}
