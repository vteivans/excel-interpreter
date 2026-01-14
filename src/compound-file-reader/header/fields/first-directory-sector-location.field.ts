import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createFirstDirectorySectorLocationField(
  headerBuffer: Buffer,
  offset = 40,
  fieldName = "firstDirectorySectorLocation",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
