import assert from "node:assert";
import { Buffer } from "node:buffer";
import { nextTick } from "node:process";
import { Readable } from "node:stream";
import { describe, it } from "node:test";
import { setTimeout } from "node:timers/promises";
import { promisify } from "node:util";
import { readBytesFromStream } from "./stream.ts";

describe("readBytesFromStream", () => {
  it("Should read n bytes off stream", async () => {
    const stream = Readable.from([Buffer.from("abcdefghijk")], {
      highWaterMark: 6,
    });
    const timeoutMs = 1000;

    const res = await Promise.race([
      readBytesFromStream(stream, 6),
      setTimeout(timeoutMs).then(() => {
        throw new Error(
          `Read Bytes timeout (${timeoutMs}ms). Likely infinite loop.`,
        );
      }),
    ]);

    // Validate the result
    assert.equal(res.type, "Ok");
    assert.equal(res.value.toString(), "abcdef");

    // Validate remaining stream
    const buffArr = [];
    for await (const chunk of stream) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      buffArr.push(chunkBuf);
    }
    const streamBuf = Buffer.concat(buffArr);
    assert.equal(streamBuf.toString(), "ghijk");
  });

  it("Should restore the bytes that were left over", async () => {
    const stream = Readable.from([Buffer.from("abcdefghijk")], {
      highWaterMark: 6,
    });
    const timeoutMs = 1000;

    const res = await Promise.race([
      readBytesFromStream(stream, 4),
      setTimeout(timeoutMs).then(() => {
        throw new Error(
          `Read Bytes timeout (${timeoutMs}ms). Likely infinite loop.`,
        );
      }),
    ]);

    assert.equal(res.type, "Ok");
    assert.equal(res.value.toString(), "abcd");

    const buffArr = [];

    for await (const chunk of stream) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      buffArr.push(chunkBuf);
    }
    const streamBuf = Buffer.concat(buffArr);
    assert.equal(streamBuf.toString(), "efghijk");
  });

  it("Should read more than one chunk", async () => {
    const stream = Readable.from([Buffer.from("abcdefghijk")], {
      highWaterMark: 6,
    });
    const timeoutMs = 1000;

    const res = await Promise.race([
      readBytesFromStream(stream, 8),
      setTimeout(timeoutMs).then(() => {
        throw new Error(
          `Read Bytes timeout (${timeoutMs}ms). Likely infinite loop.`,
        );
      }),
    ]);

    assert.equal(res.type, "Ok");
    assert.equal(res.value.toString(), "abcdefgh");

    const buffArr = [];

    for await (const chunk of stream) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      buffArr.push(chunkBuf);
    }
    const streamBuf = Buffer.concat(buffArr);
    assert.equal(streamBuf.toString(), "ijk");
  });

  it("Should read until the end when the stream is shorter", async () => {
    const stream = Readable.from([Buffer.from("abcdefghijk")], {
      highWaterMark: 6,
    });

    const timeoutMs = 1000;

    const res = await Promise.race([
      readBytesFromStream(stream, 12),
      setTimeout(timeoutMs).then(() => {
        throw new Error(
          `Read Bytes timeout (${timeoutMs}ms). Likely infinite loop.`,
        );
      }),
    ]);

    assert.equal(res.type, "Ok");
    assert.equal(res.value.toString(), "abcdefghijk");

    const buffArr = [];

    for await (const chunk of stream) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      buffArr.push(chunkBuf);
    }
    const streamBuf = Buffer.concat(buffArr);
    assert.equal(streamBuf.toString(), "");
  });

  it("Should stop on Stream Error", async () => {
    const stream = Readable.from([Buffer.from("abcdefghijk")], {
      highWaterMark: 6,
    });

    const timeoutMs = 1000;
    const resPromise = readBytesFromStream(stream, 12);

    const res = await Promise.race([
      Promise.all([
        resPromise,
        promisify(nextTick)().then(() => {
          stream.emit("error", new Error("Stream Error"));
        }),
      ]).then(([res]) => res),
      setTimeout(timeoutMs).then(() => {
        throw new Error(
          `Read Bytes timeout (${timeoutMs}ms). Likely infinite loop.`,
        );
      }),
    ]);

    assert.partialDeepStrictEqual(res, {
      type: "Err",
      value: {
        name: "StreamError",
        message: "Stream Error",
        cause: new Error("Stream Error"),
      },
    });

    const buffArr = [];

    for await (const chunk of stream) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      buffArr.push(chunkBuf);
    }
    const streamBuf = Buffer.concat(buffArr);
    assert.equal(streamBuf.toString(), "");
  });

  it("Should Return Error on Aborted Stream", async () => {
    const stream = Readable.from([Buffer.from("abcdefghijk")], {
      highWaterMark: 4,
    });
    const timeoutMs = 1000;

    for await (const _ of stream) {
      break;
    }

    const res = await Promise.race([
      readBytesFromStream(stream, 12),
      setTimeout(timeoutMs).then(() => {
        throw new Error(
          `Read Bytes timeout (${timeoutMs}ms). Likely infinite loop.`,
        );
      }),
    ]);

    assert.partialDeepStrictEqual(res, {
      type: "Err",
      value: {
        name: "StreamError",
        message: "Stream Aborted",
      },
    });

    assert.strictEqual(res.type, "Err");
    assert.strictEqual(res.value.cause.name, "AbortError");
  });
});
