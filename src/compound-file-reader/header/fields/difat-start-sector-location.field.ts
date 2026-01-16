import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * First DIFAT Sector Location (4 bytes): This integer field
 * contains the starting sector number for the DIFAT.
 */
export function createDIFATStartSectorLocationField(
  headerBuffer: Buffer,
  offset = 60,
  fieldName = "difatStartSectorLocation",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
