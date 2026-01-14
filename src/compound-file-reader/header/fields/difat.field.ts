import { err, ok, type Result } from "../../../utils/result.ts";
import {
  invalidBufferSizeError,
  type BufferField,
  type BufferFieldError,
} from "./buffer-field.type.ts";
import { CFBF_FREESECT } from "../../constants.ts";

/**
 * Even the FAT array itself is represented as a sector chain. The sector chain holds
 * both internal and user-defined data streams. Because the FAT array is stored in
 * a sector chain, the double-indirect file allocation table (DIFAT) array is used to
 * find the FAT sector locations. Each DIFAT array entry contains a 32-bit sector number.
 *	 DIFAT[0] contains FAT sector #0's location.
 *	 DIFAT[1] contains FAT sector #1's location.
 *	 ...
 *	 DIFAT[N] contains FAT sector #N's location.
 */
export function createDIFATField(
  headerBuffer: Buffer,
  offset = 68,
  fieldName = "difat",
): Result<BufferField & { value: number[] }, BufferFieldError> {
  // TODO: take number of difat sectors as param, to properly create the difat array
  const difatSizeBytes = 436;
  const difatBuf = headerBuffer.subarray(offset, offset + difatSizeBytes);

  if (difatBuf.length !== difatSizeBytes) {
    return err(
      invalidBufferSizeError(fieldName, offset, difatBuf, difatSizeBytes),
    );
  }
  const difatValues: number[] = [];

  for (let i = 0; i < difatSizeBytes; i += 4) {
    const sectorNumBuf = difatBuf.subarray(i, i + 4);
    if (sectorNumBuf.equals(CFBF_FREESECT)) {
      break;
    }
    // Sector numbers are "[MS-DTYP]: DWORD" - 32bit unsigned integer
    difatValues.push(sectorNumBuf.readUint32LE());
  }

  return ok({ buffer: difatBuf, value: difatValues });
}
