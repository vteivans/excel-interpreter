import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createMiniFATStartingSectorLocationField(
  headerBuffer: Buffer,
  offset = 52,
  fieldName = "miniFATStartingSectorLocation",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
