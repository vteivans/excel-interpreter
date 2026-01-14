import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function numberOfDirectorySectorsField(
  headerBuffer: Buffer,
  offset = 32,
  fieldName = "numberOfDirectorySectors",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
