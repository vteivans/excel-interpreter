import { err, ok, type Result } from "../../utils/result.ts";
import {
  intFieldNotANumberError,
  intFieldRangeError,
  readIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createMajorVersionField(
  headerBuffer: Buffer,
  fieldName = "majorVersion",
): Result<IntField, IntFieldError> {
  const offset = 18;
  const majorVersionBuf = headerBuffer.subarray(offset, offset + 2);
  const majorVersionRes = readIntField(majorVersionBuf, 2);

  if (majorVersionRes.type === "Err") {
    return err(
      intFieldNotANumberError(fieldName, offset, majorVersionRes.value),
    );
  }

  if (majorVersionRes.value !== 3 && majorVersionRes.value !== 4) {
    return err(
      intFieldRangeError(fieldName, offset, [3, 4], majorVersionRes.value),
    );
  }

  return ok({
    buffer: majorVersionBuf,
    value: majorVersionRes.value,
  });
}
