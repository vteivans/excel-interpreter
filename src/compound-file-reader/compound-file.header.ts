import { toError } from "../utils/error.ts";
import { err, ok, type Result } from "../utils/result.ts";
import { CFBF_CLSID_NULL } from "./constants.ts";
import {
  createInvalidBufferValueError,
  type BufferField,
  type BufferFieldError,
} from "./fields/buffer.field.ts";
import { createByteOrderField } from "./fields/byte-order.field.ts";
import { type IntField, type IntFieldError } from "./fields/int.field.ts";
import { createMajorVersionField } from "./fields/major-version.field.ts";
import { createMiniStreamSectorSizeField } from "./fields/mini-stream-sector-size.field.ts";
import { createMinorVersionField } from "./fields/minor-version.field.ts";
import { numberOfDirectorySectorsField } from "./fields/number-of-directory-sectors.field.ts";
import { createReservedField } from "./fields/reserved.field.ts";
import { createSectorSizeField } from "./fields/sector-size.file.ts";

/**
 * 0x0000 (0)	Header Signature 	0xE11AB1A1E011CFD0
 * 0x0008 (8 - 8 = 0)	Header CLSID 	0x00000000000000000000000000000000 (null)
 * 0x0018 (24 - 8 = 16)	Minor Version	0x003E (62)
 * 0x001A (26 - 8 = 18)	Major Version	0x0003 (3)
 * 0x001C (28 - 8 = 20)	Byte Order	0xFFFE (65534)
 * 0x001E (30 - 8 = 22)	Sector Size	0x0009 (9) (512 bytes per sector)
 *
 * 0x0020 (32 - 8 = 24)	Mini Stream Sector Size	0x0006 (6) (64 bytes per Mini Stream sector)
 *
 * 0x0022 (34 - 8 = 26)	Reserved	0x0000 (0) 0x00000000 (0)
 * 0x0028 (40 - 8 = 32)	Number of directory Sector	0x00000000 (0) (not used for version 3)
 * 0x002C (44 - 8 = 36)	Number of FAT sectors	0x00000001 (1) (1 FAT sector)
 *
 * 0x0030 (48 - 8 = 40)	Directory Starting Sector Location	0x00000001 (1) (sector #1 for Directory)
 * 0x0034 (52 - 8 = 44)	Transaction Signature	0x00000000 (0) (not used)
 * 0x0038 (56 - 8 = 48)	Mini Stream Size Cutoff	0x00001000 (4096) (4,096 bytes)
 * 0x003C (60 - 8 = 52)	Mini FAT Starting Sector Location	0x00000002 (2) (sector #2 for Mini FAT)
 *
 * 0x0040 (64 - 8 = 56)	Number of Mini FAT sectors	0x00000001 (1) (1 Mini FAT sector)
 *
 * 0x0044 (68 - 8 = 60)	DIFAT Start Sector Location	0xFFFFFFFE (4294967294) (ENDOFCHAIN)
 * 0x0048 (72 - 8 = 64)	Number of DIFAT Sectors	0x00000000 (0) (no DIFAT, less than 7 MB)
 *
 * 0x004C (76 - 8 = 68)	DIFAT[0]	0x00000000 (0) (sector #0 for FAT)
 *
 * 0x0050 (80 - 8 = 72)	DIFAT[1] through DIFAT[108]	0xFFFFFFFF (FREESECT) (free FAT sectors)
 */
export type CompoundFileHeader = {
  readonly minorVersion: number;
  readonly majorVersion: number;
  readonly byteOrder: number;
  readonly sectorSize: number;
  readonly miniStreamSectorSize: number;
  readonly reserved: Buffer;
  readonly numberOfDirectorySectors: number;
  readonly numberOfFATSectors: number;
  readonly firstDirectorySectorLocation: number;
  readonly transactionSignatureNumber: number;
  readonly miniStreamSizeCutoff: number;
  readonly miniFATStartingSectorLocation: number;
  readonly numberOfMiniFATSectors: number;
  readonly DIFATStartSectorLocation: number;
  readonly numberOfDIFATSectors: number;
  readonly DIFAT: Buffer;
};

export type HeaderError = ReturnType<typeof headerError>;
export type HeaderValidationError = ReturnType<typeof headerValidationError>;

export function parseCompoundFileHeader(
  headerBuffer: Buffer,
): Result<CompoundFileHeader, HeaderValidationError> {
  const headerCLSID = headerBuffer.subarray(0, 16);
  if (!CFBF_CLSID_NULL.equals(headerCLSID)) {
    return err(
      headerValidationError(
        [
          createInvalidBufferValueError(
            "CLSID",
            0,
            headerCLSID,
            CFBF_CLSID_NULL,
          ),
        ],
        headerBuffer,
      ),
    );
  }
  const errors: Array<IntFieldError | BufferFieldError> = [];

  const minorVersionRes = createMinorVersionField(headerBuffer);
  if (minorVersionRes.type === "Err") {
    errors.push(minorVersionRes.value);
  }
  const majorVersionRes = createMajorVersionField(headerBuffer);
  if (majorVersionRes.type === "Err") {
    errors.push(majorVersionRes.value);
  }
  const byteOrderRes = createByteOrderField(headerBuffer);
  if (byteOrderRes.type === "Err") {
    errors.push(byteOrderRes.value);
  }
  const sectorSizeRes = createSectorSizeField(headerBuffer);
  if (sectorSizeRes.type === "Err") {
    errors.push(sectorSizeRes.value);
  }
  const miniStreamSectorSizeRes = createMiniStreamSectorSizeField(headerBuffer);
  if (miniStreamSectorSizeRes.type === "Err") {
    errors.push(miniStreamSectorSizeRes.value);
  }
  const reservedRes = createReservedField(headerBuffer);
  if (reservedRes.type === "Err") {
    errors.push(reservedRes.value);
  }
  const numberOfDirectorySectorsRes =
    numberOfDirectorySectorsField(headerBuffer);
  if (numberOfDirectorySectorsRes.type === "Err") {
    errors.push(numberOfDirectorySectorsRes.value);
  }

  const numberOfFATSectorsBuf = headerBuffer.subarray(36, 40);
  const numberOfFATSectors = numberOfFATSectorsBuf.readUInt32LE();
  const firstDirectorySectorLocationBuf = headerBuffer.subarray(40, 44);
  const firstDirectorySectorLocation =
    firstDirectorySectorLocationBuf.readUInt32LE();
  const transactionSignatureNumberBuf = headerBuffer.subarray(44, 48);
  const transactionSignatureNumber =
    transactionSignatureNumberBuf.readUInt32LE();
  const miniStreamSizeCutoffBuf = headerBuffer.subarray(48, 52);
  const miniStreamSizeCutoff = miniStreamSizeCutoffBuf.readUInt32LE();

  const miniFATStartingSectorLocationBuf = headerBuffer.subarray(52, 56);
  const miniFATStartingSectorLocation =
    miniFATStartingSectorLocationBuf.readUInt32LE();
  const numberOfMiniFATSectorsBuf = headerBuffer.subarray(56, 60);
  const numberOfMiniFATSectors = numberOfMiniFATSectorsBuf.readUInt32LE();
  const DIFATStartSectorLocationBuf = headerBuffer.subarray(60, 64);
  const DIFATStartSectorLocation = DIFATStartSectorLocationBuf.readUInt32LE();
  const numberOfDIFATSectorsBuf = headerBuffer.subarray(64, 68);
  const numberOfDIFATSectors = numberOfDIFATSectorsBuf.readUInt32LE();
  const DIFATBuf = headerBuffer.subarray(68, 428);

  if (errors.length > 0) {
    return err(headerValidationError(errors, headerBuffer));
  }

  return ok({
    minorVersion: debugResult(minorVersionRes),
    majorVersion: debugResult(majorVersionRes),
    byteOrder: debugResult(byteOrderRes),
    sectorSize: debugResult(sectorSizeRes),
    miniStreamSectorSize: debugResult(miniStreamSectorSizeRes),
    reserved: debugResult(reservedRes),
    numberOfDirectorySectors: debugResult(numberOfDirectorySectorsRes),
    numberOfFATSectors: debugField(numberOfFATSectorsBuf, numberOfFATSectors),
    firstDirectorySectorLocation: debugField(
      firstDirectorySectorLocationBuf,
      firstDirectorySectorLocation,
    ),
    transactionSignatureNumber: debugField(
      transactionSignatureNumberBuf,
      transactionSignatureNumber,
    ),
    miniStreamSizeCutoff: debugField(
      miniStreamSizeCutoffBuf,
      miniStreamSizeCutoff,
    ),
    miniFATStartingSectorLocation: debugField(
      miniFATStartingSectorLocationBuf,
      miniFATStartingSectorLocation,
    ),
    numberOfMiniFATSectors: debugField(
      numberOfMiniFATSectorsBuf,
      numberOfMiniFATSectors,
    ),
    DIFATStartSectorLocation: debugField(
      DIFATStartSectorLocationBuf,
      DIFATStartSectorLocation,
    ),
    numberOfDIFATSectors: debugField(
      numberOfDIFATSectorsBuf,
      numberOfDIFATSectors,
    ),
    DIFAT: debugField(DIFATBuf),
  }) as any;
}

function debugResult(
  result: Result<IntField | BufferField, IntFieldError | BufferFieldError>,
) {
  if (result.type === "Err") {
    const cause = result.value.cause;
    const actual = "actual" in cause ? cause.actual : cause.error.cause.actual;

    if (Buffer.isBuffer(actual)) {
      const intValue =
        actual.length === 2
          ? actual.readUInt16LE(0)
          : actual.length === 4
            ? actual.readUInt32LE(0)
            : undefined;
      if (intValue) {
        return debugField(actual, intValue);
      }
      return debugField(actual);
    }

    return debugField(Buffer.alloc(2), actual);
  }

  if ("value" in result.value) {
    return debugField(result.value.buffer, result.value.value);
  }
  return debugField(result.value.buffer);
}

function debugField(fieldBuff: Buffer): { buf: string; bufSize: number };
function debugField(
  fieldBuff: Buffer,
  fieldValue: number,
): { value: number; bufLE: string; buf: string; bufSize: number };
function debugField(
  fieldBuff: Buffer,
  fieldValue?: number,
):
  | { value: number; bufLE: string; buf: string; bufSize: number }
  | { buf: string; bufSize: number } {
  if (fieldValue !== undefined) {
    return {
      value: fieldValue,
      bufLE: `0x${fieldValue.toString(16).padStart(fieldBuff.length * 2, "0")}`,
      buf: `0x${fieldBuff.toString("hex")}`,
      bufSize: fieldBuff.length,
    };
  }
  return { buf: `0x${fieldBuff.toString("hex")}`, bufSize: fieldBuff.length };
}

function headerValidationError(
  errors: Array<IntFieldError | BufferFieldError>,
  header: Buffer,
) {
  return {
    name: "HeaderValidationError",
    message: "Invalid CFBF Header",
    cause: {
      errors,
      input: header,
    },
  };
}

function headerError(cause: unknown, message = "Invalid Header") {
  return {
    name: "HeaderError",
    message,
    cause: toError(cause),
  };
}
