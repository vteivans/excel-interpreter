import { toError } from "../../utils/error.ts";
import { err, ok, unwrapResult, type Result } from "../../utils/result.ts";
import {
  invalidBufferSizeError,
  type BufferField,
  type BufferFieldError,
} from "./fields/buffer-field.type.ts";
import { CFBF_HEADER_SIZE, CFBF_SIGNATURE } from "../constants.ts";
import { createByteOrderField } from "./fields/byte-order.field.ts";
import { createCLSIDField } from "./fields/clsid.field.ts";
import { createDIFATStartSectorLocationField } from "./fields/difat-start-sector-location.field.ts";
import { createDIFATField } from "./fields/difat.field.ts";
import { createFirstDirectorySectorLocationField } from "./fields/first-directory-sector-location.field.ts";
import { type IntField, type IntFieldError } from "./fields/int.field.ts";
import { createMajorVersionField } from "./fields/major-version.field.ts";
import { createMiniFATStartingSectorLocationField } from "./fields/mini-fat-starting-sector-location.field.ts";
import { createMiniStreamSectorSizeField } from "./fields/mini-stream-sector-size.field.ts";
import { createMiniStreamSizeCutoffField } from "./fields/mini-stream-size-cutoff.field.ts";
import { createMinorVersionField } from "./fields/minor-version.field.ts";
import { numberOfDIFATSectorsField } from "./fields/number-of-difat-sectors.field.ts";
import { numberOfDirectorySectorsField } from "./fields/number-of-directory-sectors.field.ts";
import { createNumberOfFATSectorsField } from "./fields/number-of-fat-sectors.field.ts";
import { numberOfMiniFATSectorsField } from "./fields/number-of-mini-fat-sectors.field.ts";
import { createReservedField } from "./fields/reserved.field.ts";
import { createSectorSizeField } from "./fields/sector-size.file.ts";
import { createTransactionSignatureNumberField } from "./fields/transaction-signature-number.field.ts";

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
  readonly minorVersion: IntField;
  readonly majorVersion: IntField;
  readonly byteOrder: IntField;
  readonly sectorSize: IntField;
  readonly miniStreamSectorSize: IntField;
  readonly reserved: BufferField;
  readonly numberOfDirectorySectors: IntField;
  readonly numberOfFATSectors: IntField;
  readonly firstDirectorySectorLocation: IntField;
  readonly transactionSignatureNumber: IntField;
  // Stream objects that have a user-defined data
  // length less than a cutoff (4,096 bytes) are
  // allocated with the mini FAT from the mini stream.
  // Larger stream objects are allocated with the FAT
  // from unallocated free sectors in the file.
  readonly miniStreamSizeCutoff: IntField;
  readonly miniFATStartingSectorLocation: IntField;
  readonly numberOfMiniFATSectors: IntField;
  readonly difatStartSectorLocation: IntField;
  readonly numberOfDIFATSectors: IntField;
  readonly difat: BufferField & { value: number[] };
};

export type HeaderError = ReturnType<typeof headerError>;
export type HeaderValidationError = ReturnType<typeof headerValidationError>;

export function parseCompoundFileHeader(
  headerBuffer: Buffer,
  debug: boolean = false,
): Result<CompoundFileHeader, HeaderValidationError> {
  const errors: Array<IntFieldError | BufferFieldError> = [];

  // Signature is validated before this function
  if (headerBuffer.length < CFBF_HEADER_SIZE - CFBF_SIGNATURE.length) {
    return err(
      headerValidationError(
        [invalidBufferSizeError("", 0, headerBuffer, CFBF_HEADER_SIZE - CFBF_SIGNATURE.length)],
        headerBuffer,
      ),
    );
  }

  const headerCLSIDres = createCLSIDField(headerBuffer);
  if (headerCLSIDres.type === "Err") {
    errors.push(headerCLSIDres.value);
  }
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
  const numberOfFATSectorsRes = createNumberOfFATSectorsField(headerBuffer);
  if (numberOfFATSectorsRes.type === "Err") {
    errors.push(numberOfFATSectorsRes.value);
  }
  const firstDirectorySectorLocationRes =
    createFirstDirectorySectorLocationField(headerBuffer);
  if (firstDirectorySectorLocationRes.type === "Err") {
    errors.push(firstDirectorySectorLocationRes.value);
  }
  const transactionSignatureNumberRes =
    createTransactionSignatureNumberField(headerBuffer);
  if (transactionSignatureNumberRes.type === "Err") {
    errors.push(transactionSignatureNumberRes.value);
  }
  const miniStreamSizeCutoffRes = createMiniStreamSizeCutoffField(headerBuffer);
  if (miniStreamSizeCutoffRes.type === "Err") {
    errors.push(miniStreamSizeCutoffRes.value);
  }
  const miniFATStartingSectorLocationRes =
    createMiniFATStartingSectorLocationField(headerBuffer);
  if (miniFATStartingSectorLocationRes.type === "Err") {
    errors.push(miniFATStartingSectorLocationRes.value);
  }
  const numberOfMiniFATSectorsRes = numberOfMiniFATSectorsField(headerBuffer);
  if (numberOfMiniFATSectorsRes.type === "Err") {
    errors.push(numberOfMiniFATSectorsRes.value);
  }
  const difatStartSectorLocationRes =
    createDIFATStartSectorLocationField(headerBuffer);
  if (difatStartSectorLocationRes.type === "Err") {
    errors.push(difatStartSectorLocationRes.value);
  }
  const numberOfDIFATSectorsRes = numberOfDIFATSectorsField(headerBuffer);
  if (numberOfDIFATSectorsRes.type === "Err") {
    errors.push(numberOfDIFATSectorsRes.value);
  }
  const difatRes = createDIFATField(headerBuffer);
  if (difatRes.type === "Err") {
    errors.push(difatRes.value);
  }

  if (errors.length > 0) {
    return err(headerValidationError(errors, headerBuffer));
  }

  if (debug) {
    console.log({
      minorVersion: debugResult(minorVersionRes),
      majorVersion: debugResult(majorVersionRes),
      byteOrder: debugResult(byteOrderRes),
      sectorSize: debugResult(sectorSizeRes),
      miniStreamSectorSize: debugResult(miniStreamSectorSizeRes),
      reserved: debugResult(reservedRes),
      numberOfDirectorySectors: debugResult(numberOfDirectorySectorsRes),
      numberOfFATSectors: debugResult(numberOfFATSectorsRes),
      firstDirectorySectorLocation: debugResult(
        firstDirectorySectorLocationRes,
      ),
      transactionSignatureNumber: debugResult(transactionSignatureNumberRes),
      miniStreamSizeCutoff: debugResult(miniStreamSizeCutoffRes),
      miniFATStartingSectorLocation: debugResult(
        miniFATStartingSectorLocationRes,
      ),
      numberOfMiniFATSectors: debugResult(numberOfMiniFATSectorsRes),
      difatStartSectorLocation: debugResult(difatStartSectorLocationRes),
      numberOfDIFATSectors: debugResult(numberOfDIFATSectorsRes),
      difat: debugResult(difatRes),
    });
  }

  return ok({
    minorVersion: unwrapResult(minorVersionRes),
    majorVersion: unwrapResult(majorVersionRes),
    byteOrder: unwrapResult(byteOrderRes),
    sectorSize: unwrapResult(sectorSizeRes),
    miniStreamSectorSize: unwrapResult(miniStreamSectorSizeRes),
    reserved: unwrapResult(reservedRes),
    numberOfDirectorySectors: unwrapResult(numberOfDirectorySectorsRes),
    numberOfFATSectors: unwrapResult(numberOfFATSectorsRes),
    firstDirectorySectorLocation: unwrapResult(firstDirectorySectorLocationRes),
    transactionSignatureNumber: unwrapResult(transactionSignatureNumberRes),
    miniStreamSizeCutoff: unwrapResult(miniStreamSizeCutoffRes),
    miniFATStartingSectorLocation: unwrapResult(
      miniFATStartingSectorLocationRes,
    ),
    numberOfMiniFATSectors: unwrapResult(numberOfMiniFATSectorsRes),
    difatStartSectorLocation: unwrapResult(difatStartSectorLocationRes),
    numberOfDIFATSectors: unwrapResult(numberOfDIFATSectorsRes),
    difat: unwrapResult(difatRes),
  });
}

function debugResult(
  result: Result<IntField | BufferField, IntFieldError | BufferFieldError>,
) {
  if (result.type === "Err") {
    const actual = result.value.cause.actual;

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
  } as const;
}

function headerError(cause: unknown, message = "Invalid Header") {
  return {
    name: "HeaderError",
    message,
    cause: toError(cause),
  } as const;
}
