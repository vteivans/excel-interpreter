import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Number of Directory Sectors (4 bytes): This integer field contains the
 * count of the number of directory sectors in the compound file.
 * - If Major Version is 3, the Number of Directory Sectors MUST be zero.
 *   This field is not supported for version 3 compound files.
 *
 * | Value      | Meaning                                                              |
 * | ---------- | -------------------------------------------------------------------- |
 * | 0x00000000 | If Major Version is 3, the Number of Directory Sectors MUST be zero. |
 */
export function numberOfDirectorySectorsField(
  headerBuffer: Buffer,
  offset = 32,
  fieldName = "numberOfDirectorySectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
