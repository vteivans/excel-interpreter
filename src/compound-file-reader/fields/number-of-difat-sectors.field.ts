import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function numberOfDIFATSectorsField(
  headerBuffer: Buffer,
  offset = 64,
  fieldName = "numberOfDIFATSectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
