import { Buffer } from "node:buffer";
import { once } from "node:events";
import { type Readable } from "node:stream";
import { err, ok, type Result } from "../utils/result.ts";

export type ValidationError = ReturnType<typeof validationError>;

export async function validateSignature(
  stream: Readable,
  cfbSignature: Buffer,
): Promise<Result<void, ValidationError>> {
  const fileSignatureBuffer = Buffer.alloc(cfbSignature.length);
  let bytesCopied = 0;
  // If the last chunk was larger then needed for signature
  let chunkLeft = Buffer.alloc(0);

  await once(stream, "readable");

  let chunk;
  while ((chunk = await stream.read()) !== null) {
    const chunkBuffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    const end = Math.min(chunkBuffer.length, cfbSignature.length - bytesCopied);
    const signatureChunk = chunkBuffer.subarray(0, end);

    fileSignatureBuffer.set(signatureChunk, bytesCopied);
    bytesCopied += signatureChunk.length;

    if (bytesCopied >= cfbSignature.length) {
      if (signatureChunk.length < chunkBuffer.length) {
        chunkLeft = chunkBuffer.subarray(signatureChunk.length);
      }
      break;
    }

    await once(stream, "readable");
  }

  if (chunkLeft.length > 0) {
    // Restore the stream position after the signature
    stream.unshift(chunkLeft);
  }

  if (!cfbSignature.equals(fileSignatureBuffer)) {
    return err(
      validationError(
        cfbSignature.toString("hex"),
        fileSignatureBuffer.toString("hex"),
      ),
    );
  }

  return ok(undefined);
}

function validationError(expected: string, actual: string) {
  return {
    name: "ValidationError",
    message: "Invalid signature",
    cause: {
      expected,
      actual,
    },
  } as const;
}
