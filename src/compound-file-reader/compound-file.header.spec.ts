import assert from "node:assert";
import { describe, test } from "node:test";
import { unwrapResult } from "../utils/result.ts";
import { parseCompoundFileHeader } from "./compound-file.header.ts";
import { CFBF_HEADER_SIZE, CFBF_SIGNATURE } from "./constants.ts";

const PLAIN_CFB_PATH = "fixtures/plain-text.cfb";
// 32 bits wide
const HEADER_BUFFER_FIXTURE = Buffer.from(
  "00000000" +
    "00000000" +
    "00000000" +
    "00000000" +
    "3e000300" +
    "feff0900" +
    "06000000" +
    "00000000" +
    "00000000" +
    "01000000" +
    "02000000" +
    "00000000" +
    "00100000" +
    "01000000" +
    "01000000" +
    "feffffff" +
    "00000000" +
    "00000000" +
    "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
  "hex",
);

describe("CompoundFileHeader", () => {
  test("Header fields parsed successfully", async () => {
    const headerBuf = Buffer.from(HEADER_BUFFER_FIXTURE);
    const headerRes = parseCompoundFileHeader(headerBuf, false);
    const header = unwrapResult(headerRes);

    assert.partialDeepStrictEqual(header, {
      minorVersion: { value: 62 },
      majorVersion: { value: 3 },
      byteOrder: { value: 65534 },
      sectorSize: { value: 512 },
      miniStreamSectorSize: { value: 64 },
      miniStreamSizeCutoff: { value: 4096 },
      miniFATStartingSectorLocation: { value: 1 },
      numberOfMiniFATSectors: { value: 1 },
      difatStartSectorLocation: { value: 4294967294 },
    });

    const minorVersionBuf = Buffer.from([0x00, 0x3e]);
    assert(
      minorVersionBuf.compare(header.minorVersion.buffer),
      `minorVersion.buffer ${header.minorVersion.buffer.toString("hex")} != ${minorVersionBuf.toString("hex")}`,
    );
    const majorVersionBuf = Buffer.from([0x00, 0x03]);
    assert(
      majorVersionBuf.compare(header.majorVersion.buffer),
      `majorVersion.buffer ${header.majorVersion.buffer.toString("hex")} != ${majorVersionBuf.toString("hex")}`,
    );
    const byteOrderBuf = Buffer.from([0xff, 0xfe]);
    assert(
      header.byteOrder.buffer.compare(byteOrderBuf),
      `byteOrder.buffer ${header.byteOrder.buffer.toString("hex")} != ${byteOrderBuf.toString("hex")}`,
    );
    const sectorSizeBuf = Buffer.from([0x00, 0x09]);
    assert(
      header.sectorSize.buffer.compare(sectorSizeBuf),
      `sectorSize.buffer ${header.sectorSize.buffer.toString("hex")} != ${sectorSizeBuf.toString("hex")}`,
    );
    const miniStreamSectorSizeBuf = Buffer.from([0x00, 0x06]);
    assert(
      header.miniStreamSectorSize.buffer.compare(miniStreamSectorSizeBuf),
      `miniStreamSectorSize.buffer ${header.miniStreamSectorSize.buffer.toString("hex")} != ${miniStreamSectorSizeBuf.toString("hex")}`,
    );
    const reservedBuf = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
    assert.equal(
      header.reserved.buffer.toString("hex"),
      reservedBuf.toString("hex"),
      `reserved.buffer ${header.reserved.buffer.toString("hex")} != ${reservedBuf.toString("hex")}`,
    );
  });

  test("Error when Header is too short", () => {
    const headerBuf = Buffer.from(
      HEADER_BUFFER_FIXTURE.subarray(0, HEADER_BUFFER_FIXTURE.length - 100),
    );
    const headerRes = parseCompoundFileHeader(headerBuf, false);
    assert(headerRes.type === "Err");
    assert.equal(headerRes.value.name, "HeaderValidationError");
    const cause = headerRes.value.cause.errors[0];
    assert(cause);
    assert(cause.name === "BufferFieldError");
    assert.equal(cause.cause.actual.length, headerBuf.length);
    assert.equal(
      cause.cause.expected,
      CFBF_HEADER_SIZE - CFBF_SIGNATURE.length,
    );
  });
});
