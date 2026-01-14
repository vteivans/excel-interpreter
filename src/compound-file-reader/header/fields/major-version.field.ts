import { err, type Result } from "../../utils/result.ts";
import {
  createIntField,
  intFieldRangeError,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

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
