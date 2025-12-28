import { err, ok, type Result } from "../../utils/result.ts";
import {
  intFieldRangeError,
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createSectorSizeField(
  headerBuffer: Buffer,
  offset = 22,
  fieldName = "sectorSize",
): Result<IntField, IntFieldError> {
  const result = createIntField(headerBuffer, offset, fieldName, 2);
  if (result.type === "Err") {
    return result;
  }

  const sectorSize = 1 << result.value.value;
  if (sectorSize !== 512 && sectorSize !== 1024) {
    return err(intFieldRangeError(fieldName, offset, [512, 1024], sectorSize));
  }

  return ok({
    buffer: result.value.buffer,
    value: sectorSize,
  });
}
