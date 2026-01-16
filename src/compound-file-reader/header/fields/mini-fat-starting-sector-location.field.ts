import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * First Mini FAT Sector Location (4 bytes): This integer field contains
 * the starting sector number for the mini FAT.
 */
export function createMiniFATStartingSectorLocationField(
  headerBuffer: Buffer,
  offset = 52,
  fieldName = "miniFATStartingSectorLocation",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
