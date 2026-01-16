import { Buffer } from "node:buffer";
import { type Readable } from "node:stream";
import { err, ok, type Result } from "../../utils/result.ts";
import { readBytesFromStream, type StreamError } from "../../utils/stream.ts";

export type ValidationError = ReturnType<typeof validationError>;

/**
 * Header Signature (8 bytes): Identification signature for the compound
 * file structure, and MUST be set to the value
 * 0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1.
 */
export async function validateSignature(
  stream: Readable,
  cfbSignature: Buffer,
): Promise<Result<void, ValidationError | StreamError>> {
  const streamSignatureRes = await readBytesFromStream(
    stream,
    cfbSignature.length,
  );

  if (streamSignatureRes.type === "Err") {
    return streamSignatureRes;
  }

  if (!cfbSignature.equals(streamSignatureRes.value)) {
    return err(
      validationError(
        cfbSignature.toString("hex"),
        streamSignatureRes.value.toString("hex"),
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
