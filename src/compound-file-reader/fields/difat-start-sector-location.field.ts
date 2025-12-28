import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createDIFATStartSectorLocationField(
  headerBuffer: Buffer,
  offset = 60,
  fieldName = "difatStartSectorLocation",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
