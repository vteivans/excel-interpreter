import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * First Directory Sector Location (4 bytes): This integer field contains
 * the starting sector number for the directory stream.
 *
 * directory stream: An array of directory entries that are grouped into sectors.
 */
export function createFirstDirectorySectorLocationField(
  headerBuffer: Buffer,
  offset = 40,
  fieldName = "firstDirectorySectorLocation",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
