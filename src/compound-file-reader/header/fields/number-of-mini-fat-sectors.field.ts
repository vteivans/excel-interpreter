import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function numberOfMiniFATSectorsField(
  headerBuffer: Buffer,
  offset = 56,
  fieldName = "numberOfMiniFATSectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
