import assert from "node:assert";
import { open } from "node:fs/promises";
import { Readable } from "node:stream";
import { describe, test } from "node:test";
import { inspect } from "util";
import { assertInstanceOf } from "../../testing-helpers/asserts.ts";
import { CFBF_SIGNATURE } from "./constants.ts";
import { validateSignature } from "./signature.validator.ts";

const PLAIN_CFB_PATH = "fixtures/plain-text.cfb";

describe("Test signature validation", () => {
  test("File with valid signature", async () => {
    const fd = await open(PLAIN_CFB_PATH, "r");
    const stream = fd.createReadStream({
      highWaterMark: 4,
    });

    const result = await validateSignature(stream, CFBF_SIGNATURE);

    assert.partialDeepStrictEqual(result, {
      type: "Ok",
    });

    assertInstanceOf(result.value, Buffer);
  });

  test("Valid Signature with chunkLeft", async () => {
    const stream = Readable.from(
      Buffer.concat([CFBF_SIGNATURE, Buffer.from("xx")]),
      {
        highWaterMark: 6,
      },
    );

    const result = await validateSignature(stream, CFBF_SIGNATURE);
    assert(
      result.type === "Ok",
      "Signature validation failed " +
        inspect(result, {
          depth: null,
          colors: true,
          showHidden: true,
        }),
    );

    assert.equal(
      result.value.toString("hex"),
      Buffer.from("xx").toString("hex"),
    );
  });

  test("Invalid signature", async () => {
    const stream = Readable.from("Bad File");
    const result = await validateSignature(stream, CFBF_SIGNATURE);

    assert.partialDeepStrictEqual(result, {
      type: "Err",
      value: {
        name: "ValidationError",
        message: "Invalid signature",
        cause: {
          expected: CFBF_SIGNATURE.toString("hex"),
          actual: Buffer.from("Bad File").toString("hex"),
        },
      },
    });
  });
});
