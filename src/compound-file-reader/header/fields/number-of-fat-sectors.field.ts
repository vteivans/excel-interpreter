import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Number of FAT Sectors (4 bytes): This integer field contains the count
 * of the number of FAT sectors in the compound file.
 */
export function createNumberOfFATSectorsField(
  headerBuffer: Buffer,
  offset = 36,
  fieldName = "numberOfFATSectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
