import { err, ok, type Result } from "../../utils/result.ts";
import {
  intFieldNotANumberError,
  intFieldRangeError,
  readIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createSectorSizeField(
  headerBuffer: Buffer,
  fieldName = "sectorSize",
): Result<IntField, IntFieldError> {
  const offset = 22;
  const sectorSizeShiftBuf = headerBuffer.subarray(offset, offset + 2);

  const result = readIntField(sectorSizeShiftBuf, 2);
  if (result.type === "Err") {
    return err(intFieldNotANumberError(fieldName, offset, result.value));
  }

  const sectorSize = 1 << result.value;

  if (sectorSize !== 512 && sectorSize !== 1024) {
    return err(intFieldRangeError(fieldName, offset, [512, 1024], sectorSize));
  }

  return ok({
    buffer: sectorSizeShiftBuf,
    value: sectorSize,
  });
}
