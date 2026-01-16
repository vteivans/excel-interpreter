import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Number of DIFAT Sectors (4 bytes): This integer field
 * contains the count of the number of DIFAT sectors in
 * the compound file.
 */
export function numberOfDIFATSectorsField(
  headerBuffer: Buffer,
  offset = 64,
  fieldName = "numberOfDIFATSectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
