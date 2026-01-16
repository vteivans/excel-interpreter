import { Buffer } from "node:buffer";
import { once } from "node:events";
import type { Readable } from "node:stream";
import { promisify } from "node:util";
import { toError } from "./error.ts";
import type { Result } from "./result.ts";
import { err, ok } from "./result.ts";

const setImmediateAsync = promisify(setImmediate);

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

  const error = detectErrorState(stream);
  if (error) {
    return err(error);
  }

  outer: while (!stream.readableEnded && !stream.destroyed) {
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

    if (event.type !== "readable") {
      if (event.type !== "end") {
        return err(streamError(event.event));
      }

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

  // Give the event loop a chance to emit the 'end' event if the stream is exhausted
  // This ensures streams that have been fully consumed are properly marked as ended
  if (!stream.readableEnded && !stream.destroyed) {
    await setImmediateAsync();
  }

  // Destroy ended streams to ensure subsequent reads get clear errors instead of empty buffers
  if (stream.readableEnded && !stream.destroyed) {
    stream.destroy();
  }

  if (bytesCopied < n) {
    return ok(Buffer.from(resultBuffer.subarray(0, bytesCopied)));
  }

  return ok(resultBuffer);
}

function streamError(cause: unknown, message = "Stream Error") {
  return {
    name: "StreamError",
    message,
    cause: toError(cause),
  } as const;
}

function detectErrorState(stream: Readable): StreamError | void {
  if (stream.readableAborted) {
    return streamError(
      stream.errored ?? new Error("Stream Aborted"),
      "Stream Aborted",
    );
  }
  if (stream.destroyed) {
    return streamError(
      stream.errored ?? new Error("Stream Destroyed"),
      "Stream Destroyed",
    );
  }
  if (stream.errored) {
    return streamError(
      stream.errored,
      "Stream Error",
    );
  }
  if (stream.errored) {
    return streamError(
      stream.errored,
      "Stream Error",
    );
  }
  if (stream.readableEnded) {
    return streamError(
      "Stream Ended",
      "Stream Ended",
    );
  }
}
