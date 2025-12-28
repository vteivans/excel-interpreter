import { err, ok, type Result } from "../../utils/result.ts";
import {
  intFieldNotANumberError,
  intFieldRangeError as createFieldRangeError,
  readIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createMiniStreamSectorSizeField(
  headerBuffer: Buffer,
  fieldName = "miniStreamSectorSize",
): Result<IntField, IntFieldError> {
  const offset = 24;
  const miniStreamSectorSizeShiftBuf = headerBuffer.subarray(
    offset,
    offset + 2,
  );

  const result = readIntField(miniStreamSectorSizeShiftBuf, 2);
  if (result.type === "Err") {
    return err(
      intFieldNotANumberError(fieldName, offset, result.value),
    );
  }

  const miniStreamSectorSize = 1 << result.value;
  if (miniStreamSectorSize !== 64) {
    return err(createFieldRangeError(fieldName, offset, 64, miniStreamSectorSize));
  }

  return ok({
    buffer: miniStreamSectorSizeShiftBuf,
    value: miniStreamSectorSize,
  });
}
