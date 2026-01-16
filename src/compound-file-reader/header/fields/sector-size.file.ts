import { err, ok, type Result } from "../../../utils/result.ts";
import {
  intFieldRangeError,
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Sector Shift (2 bytes): This field MUST be set to 0x0009, or 0x000c, depending on the Major Version field. This field specifies the sector size of the compound file as a power of 2.
 * - If Major Version is 3, the Sector Shift MUST be 0x0009, specifying a sector size of 512 bytes.
 * - If Major Version is 4, the Sector Shift MUST be 0x000C, specifying a sector size of 4096 bytes.
 *
 * | Value                    | Meaning                                                                                          |
 * | ------------------------ | ------------------------------------------------------------------------------------------------ |
 * | Major Version 3 / 0x0009 | If Major Version is 3, the Sector Shift MUST be 0x0009, specifying a sector size of 512 bytes.   |
 * | Major Version 4 / 0x000C | If Major Version is 4, the Sector Shift MUST be 0x000C, specifying a sector size of 4,096 bytes. |
 */
export function createSectorSizeField(
  headerBuffer: Buffer,
  offset = 22,
  fieldName = "sectorSize",
): Result<IntField, IntFieldError> {
  const result = createIntField(headerBuffer, offset, fieldName, 2);
  if (result.type === "Err") {
    return result;
  }

  const sectorSize = 1 << result.value.value;
  if (sectorSize !== 512 && sectorSize !== 1024) {
    return err(intFieldRangeError(fieldName, offset, [512, 1024], sectorSize));
  }

  return ok({
    buffer: result.value.buffer,
    value: sectorSize,
  });
}
