import { err, type Result } from "../../../utils/result.ts";
import {
  createIntField,
  intFieldRangeError,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Major Version (2 bytes): Version number for breaking changes. This field
 * MUST be set to either 0x0003 (version 3) or 0x0004 (version 4).
 *
 * | Name      | Value  |
 * | --------- | ------ |
 * | version 3 | 0x0003 |
 * | version 4 | 0x0004 |
 */
export function createMajorVersionField(
  headerBuffer: Buffer,
  offset = 18,
  fieldName = "majorVersion",
): Result<IntField, IntFieldError> {
  const majorVersionRes = createIntField(headerBuffer, offset, fieldName, 2);

  if (majorVersionRes.type === "Err") {
    return majorVersionRes;
  }

  if (majorVersionRes.value.value !== 3 && majorVersionRes.value.value !== 4) {
    return err(
      intFieldRangeError(
        fieldName,
        offset,
        [3, 4],
        majorVersionRes.value.value,
      ),
    );
  }

  return majorVersionRes;
}
