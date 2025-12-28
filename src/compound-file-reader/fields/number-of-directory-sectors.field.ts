import { err, ok, type Result } from "../../utils/result.ts";
import {
  intFieldNotANumberError,
  readIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function numberOfDirectorySectorsField(
  headerBuffer: Buffer,
  fieldName = "numberOfDirectorySectors",
): Result<IntField, IntFieldError> {
  const offset = 32;
  const numberOfDirectorySectorsBuf = headerBuffer.subarray(offset, offset + 4);
  const result = readIntField(numberOfDirectorySectorsBuf, 4);
  if (result.type === "Err") {
    return err(intFieldNotANumberError(fieldName, offset, result.value));
  }

  return ok({
    buffer: numberOfDirectorySectorsBuf,
    value: result.value,
  });
}
