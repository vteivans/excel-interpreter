import assert from "node:assert";
import { describe, it, test } from "node:test";
import { unwrapResult } from "../../utils/result.ts";
import { parseCompoundFileHeader } from "./compound-file.header.ts";
import {
  CFBF_BYTE_ORDER_LE,
  CFBF_CLSID_NULL,
  CFBF_HEADER_SIZE,
  CFBF_MINI_STREAM_CUTOFF_SIZE,
  CFBF_MINI_STREAM_SECTOR_SIZE,
  CFBF_SIGNATURE,
} from "../constants.ts";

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

  describe("Test bad header fields", () => {
    const buff = Buffer.alloc(4);
    buff.writeUint32LE(1024);

    for (const expectError of [
      {
        buffer: Buffer.concat([
          CFBF_CLSID_NULL.subarray(0, CFBF_CLSID_NULL.length - 1),
          Buffer.from([0xff]),
        ]),
        error: {
          name: "BufferFieldError",
          message: "Invalid CLSID:",
          cause: {
            field: "CLSID",
            offset: 0,
            actual: Buffer.concat([
              CFBF_CLSID_NULL.subarray(0, CFBF_CLSID_NULL.length - 1),
              Buffer.from([0xff]),
            ]),
            expected: CFBF_CLSID_NULL,
          },
        },
      },
      {
        buffer: Buffer.from([0x63, 0x00]),
        error: {
          name: "IntFieldError",
          message: "Invalid minorVersion:",
          cause: {
            field: "minorVersion",
            offset: 16,
            actual: 99,
            expected: [1, null, 62],
          },
        },
      },
      {
        buffer: Buffer.from([0x09, 0x00]),
        error: {
          name: "IntFieldError",
          message: "Invalid majorVersion:",
          cause: {
            field: "majorVersion",
            offset: 18,
            actual: 9,
            expected: [3, 4],
          },
        },
      },
      {
        buffer: Buffer.from([0xef, 0xff]),
        error: {
          name: "IntFieldError",
          message: "Invalid byteOrder:",
          cause: {
            field: "byteOrder",
            offset: 20,
            actual: 0xffef,
            expected: CFBF_BYTE_ORDER_LE,
          },
        },
      },
      {
        buffer: Buffer.from([0x08, 0x00]),
        error: {
          name: "IntFieldError",
          message: "Invalid sectorSize:",
          cause: {
            field: "sectorSize",
            offset: 22,
            actual: 256,
            expected: [512, 1024],
          },
        },
      },
      {
        buffer: Buffer.from([0x05, 0x00]),
        error: {
          name: "IntFieldError",
          message: "Invalid miniStreamSectorSize:",
          cause: {
            field: "miniStreamSectorSize",
            offset: 24,
            actual: 32,
            expected: CFBF_MINI_STREAM_SECTOR_SIZE,
          },
        },
      },
      {
        buffer: Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0xff]),
        error: {
          name: "BufferFieldError",
          message: "Invalid resesrved:",
          cause: {
            field: "resesrved",
            offset: 26,
            actual: Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0xff]),
            expected: Buffer.alloc(6),
          },
        },
      },
      {
        buffer: Buffer.from([0x00, 0x04, 0x00, 0x00]),
        error: {
          name: "IntFieldError",
          message: "Invalid miniStreamSizeCutoff:",
          cause: {
            field: "miniStreamSizeCutoff",
            offset: 48,
            actual: 1024,
            expected: CFBF_MINI_STREAM_CUTOFF_SIZE,
          },
        },
      },
    ]) {
      it(`Should return error, when bad ${expectError.error.cause.field} is provided`, () => {
        const actualBuf = expectError.buffer;
        const buffer = Buffer.concat([
          HEADER_BUFFER_FIXTURE.subarray(0, expectError.error.cause.offset),
          actualBuf,
          HEADER_BUFFER_FIXTURE.subarray(
            expectError.error.cause.offset + actualBuf.length,
          ),
        ]);

        const headerRes = parseCompoundFileHeader(buffer);
        assert(
          headerRes.type === "Err",
          parseCompoundFileHeader.name + " response is not an error",
        );
        assert.equal(
          headerRes.value.name,
          "HeaderValidationError",
          "Unexpected Header error name",
        );
        assert.equal(
          headerRes.value.message,
          "Invalid CFBF Header",
          "Unexpected Header error message",
        );

        const errors = headerRes.value.cause.errors;
        assert(Array.isArray(errors), "cause.errors is not an array");

        const caseError = errors[0];
        assert(caseError, "cause.errors is empty");

        assert.equal(caseError.name, expectError.error.name);
        assert(caseError.message.startsWith(expectError.error.message));
        assert.equal(caseError.cause.field, expectError.error.cause.field);
        assert.equal(caseError.cause.offset, expectError.error.cause.offset);
        if (Buffer.isBuffer(expectError.error.cause.actual)) {
          assert(Buffer.isBuffer(caseError.cause.actual));
          assert(
            expectError.error.cause.actual.equals(caseError.cause.actual),
            `${caseError.cause.actual.toString("hex")} !== ${expectError.error.cause.actual.toString("hex")}`,
          );
        } else {
          assert.equal(caseError.cause.actual, expectError.error.cause.actual);
        }

        if ("expected" in expectError.error.cause) {
          assert("expected" in caseError.cause);

          if (Buffer.isBuffer(expectError.error.cause.expected)) {
            assert(Buffer.isBuffer(caseError.cause.expected));
            assert(
              expectError.error.cause.expected.equals(caseError.cause.expected),
            );
          } else if (Array.isArray(expectError.error.cause.expected)) {
            assert(Array.isArray(caseError.cause.expected));
            assert.deepEqual(
              caseError.cause.expected,
              expectError.error.cause.expected,
            );
          } else {
            assert.equal(
              caseError.cause.expected,
              expectError.error.cause.expected,
            );
          }
        }
      });
    }
  });
});
