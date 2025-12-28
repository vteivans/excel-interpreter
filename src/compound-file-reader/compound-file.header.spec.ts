import assert from "node:assert";
import { describe, test } from "node:test";
import { parseCompoundFileHeader } from "./compound-file.header.ts";

const PLAIN_CFB_PATH = "fixtures/plain-text.cfb";
const HEADER_BUFFER_FIXTURE = Buffer.from(
  "000000000000000000000000000000003e000300feff0900060000000000000000000000010000000200000000000000001000000100000001000000feffffff0000000000000000ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
  "hex",
);

describe("CompoundFileHeader", () => {
  test("parseHeader", async () => {
    const headerBuf = Buffer.from(HEADER_BUFFER_FIXTURE);
    const headerRes = parseCompoundFileHeader(headerBuf);
    console.dir(headerRes, { depth: 10 });
    assert.equal(headerRes.type, "Ok");
  });
});
