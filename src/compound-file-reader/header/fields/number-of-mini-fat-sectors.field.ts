import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Number of Mini FAT Sectors (4 bytes): This integer field contains
 * the count of the number of mini FAT sectors in the compound file.
 */
export function numberOfMiniFATSectorsField(
  headerBuffer: Buffer,
  offset = 56,
  fieldName = "numberOfMiniFATSectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
