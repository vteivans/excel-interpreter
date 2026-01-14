import { Buffer } from "node:buffer";
import { type Readable } from "node:stream";
import { err, ok, type Result } from "../../utils/result.ts";
import { readBytesFromStream, type StreamError } from "../../utils/stream.ts";

export type ValidationError = ReturnType<typeof validationError>;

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
