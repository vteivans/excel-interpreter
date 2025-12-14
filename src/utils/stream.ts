import { Buffer } from "node:buffer";
import { once } from "node:events";
import type { Readable } from "node:stream";
import type { Result } from "./result.ts";
import { err, ok } from "./result.ts";

export type StreamError = ReturnType<typeof streamError>;

export async function readBytesFromStream(
  stream: Readable,
  n: number,
): Promise<Result<Buffer, StreamError>> {
  const resultBuffer = Buffer.alloc(n);
  const ac = new AbortController();
  const streamEndPromise = once(stream, "end", { signal: ac.signal })
    .then((event) => ({ type: "end" as const, event }))
    // All events processed by "once" mast catch,
    // because "once" reacts to "error" event automatically and rejects
    .catch((error) => ({
      type: "error" as const,
      event: error,
    }));
  const streamErrorPromise = once(stream, "error", { signal: ac.signal })
    .catch((event) => ({ type: "error" as const, event }))
    // All events processed by "once" mast catch,
    // because "once" reacts to "error" event automatically and rejects
    .then((event) => ({
      type: "error" as const,
      event,
    }));
  let bytesCopied = 0;

  outer: while (!stream.readableEnded && !stream.errored) {
    let event = await Promise.race([
      once(stream, "readable", { signal: ac.signal })
        .then((event) => ({
          type: "readable" as const,
          event,
        }))
        // All events processed by "once" mast catch,
        // because "once" reacts to "error" event automatically and rejects
        .catch((error) => ({ type: "error" as const, event: error })),
      streamEndPromise,
      streamErrorPromise,
    ]);

    if (event.type === "error") {
      return err(streamError(event.event));
    }

    if (!("type" in event) || event.type != "readable") {
      break;
    }

    let chunk: Buffer;
    while ((chunk = await stream.read()) !== null) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      const bytesToCopy = Math.min(
        chunkBuf.length,
        Math.max(n - bytesCopied, 0),
      );
      const chunkToCopy = chunkBuf.subarray(0, bytesToCopy);
      resultBuffer.set(chunkToCopy, bytesCopied);
      bytesCopied += bytesToCopy;

      if (bytesToCopy < chunkBuf.length) {
        stream.unshift(chunkBuf.subarray(bytesToCopy));
      }

      if (bytesCopied >= n) {
        break outer;
      }
    }
  }

  // Clean up any waiting listeners
  ac.abort();

  if (bytesCopied < n) {
    return ok(Buffer.from(resultBuffer.subarray(0, bytesCopied)));
  }

  return ok(resultBuffer);
}

function streamError(cause: unknown) {
  return {
    name: "StreamError",
    message: "Stream Error",
    cause,
  } as const;
}
