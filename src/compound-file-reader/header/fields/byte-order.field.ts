import { err, type Result } from "../../../utils/result.ts";
import { CFBF_BYTE_ORDER_LE } from "../../constants.ts";
import {
  intFieldRangeError,
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Byte Order (2 bytes): This field MUST be set to 0xFFFE. This field is a byte
 * order mark for all integer fields, specifying little-endian byte order.
 */
export function createByteOrderField(
  headerBuffer: Buffer,
  offset = 20,
  fieldName = "byteOrder",
): Result<IntField, IntFieldError> {
  const result = createIntField(headerBuffer, offset, fieldName, 2);
  if (result.type === "Err") {
    return result;
  }

  if (result.value.value !== CFBF_BYTE_ORDER_LE) {
    return err(
      intFieldRangeError(
        fieldName,
        offset,
        CFBF_BYTE_ORDER_LE,
        result.value.value,
      ),
    );
  }

  return result;
}
