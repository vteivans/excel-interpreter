import { err, type Result } from "../../utils/result.ts";
import { CFBF_MINI_STREAM_CUTOFF_SIZE } from "../constants.ts";
import {
  createIntField,
  intFieldRangeError,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createMiniStreamSizeCutoffField(
  headerBuffer: Buffer,
  offset = 48,
  fieldName = "miniStreamSizeCutoff",
): Result<IntField, IntFieldError> {
  const res = createIntField(headerBuffer, offset, fieldName, 4);

  if (res.type !== "Err" && res.value.value !== CFBF_MINI_STREAM_CUTOFF_SIZE) {
    return err(
      intFieldRangeError(
        fieldName,
        offset,
        CFBF_MINI_STREAM_CUTOFF_SIZE,
        res.value.value,
      ),
    );
  }

  return res;
}
