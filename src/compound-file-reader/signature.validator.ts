import type { Readable } from "node:stream";
import { err, ok, type Result } from "../errors/result.ts";

export type ValidationError = ReturnType<typeof validationError>;

export async function validateSignature(
  stream: Readable,
  cfbSignature: Buffer,
): Promise<Result<Buffer, ValidationError>> {
  const fileSignatureBuffer = Buffer.alloc(cfbSignature.length);
  let bytesCopied = 0;
  // If the last chunk was larger then needed for signature
  let chunkLeft = Buffer.alloc(0);

  for await (const chunk of stream) {
    const chunkBuffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    const end = Math.min(chunkBuffer.length, cfbSignature.length - bytesCopied);
    const subArr = chunkBuffer.subarray(0, end);

    fileSignatureBuffer.set(subArr, bytesCopied);
    bytesCopied += subArr.length;

    if (bytesCopied >= cfbSignature.length) {
      if (subArr.length < chunkBuffer.length) {
        chunkLeft = chunkBuffer.subarray(subArr.length);
      }
      break;
    }
  }

  if (!cfbSignature.equals(fileSignatureBuffer)) {
    return err(validationError(
      cfbSignature.toString("hex"),
      fileSignatureBuffer.toString("hex"),
    ));
  }

  return ok(chunkLeft);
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
