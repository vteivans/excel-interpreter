import { err, ok, type Result } from "../../utils/result.ts";
import { CFBF_BYTE_ORDER_LE } from "../constants.ts";
import {
  intFieldNotANumberError,
  intFieldRangeError,
  readIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createByteOrderField(
  headerBuffer: Buffer,
  fieldName = "byteOrder",
): Result<IntField, IntFieldError> {
  const offset = 20;
  const byteOrderBuf = headerBuffer.subarray(offset, offset + 2);

  const result = readIntField(byteOrderBuf, 2);
  if (result.type === "Err") {
    return err(intFieldNotANumberError(fieldName, offset, result.value));
  }

  if (result.value !== CFBF_BYTE_ORDER_LE) {
    return err(
      intFieldRangeError(fieldName, offset, CFBF_BYTE_ORDER_LE, result.value),
    );
  }

  return ok({
    buffer: byteOrderBuf,
    value: result.value,
  });
}
