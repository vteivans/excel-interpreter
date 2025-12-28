import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createNumberOfFATSectorsField(
  headerBuffer: Buffer,
  offset = 36,
  fieldName = "numberOfFATSectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
