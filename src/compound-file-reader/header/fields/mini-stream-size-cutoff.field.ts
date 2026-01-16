import { err, type Result } from "../../../utils/result.ts";
import { CFBF_MINI_STREAM_CUTOFF_SIZE } from "../../constants.ts";
import {
  createIntField,
  intFieldRangeError,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Mini Stream Cutoff Size (4 bytes): This integer field MUST be set to 0x00001000.
 * This field specifies the maximum size of a user-defined data stream that is
 * allocated from the mini FAT and mini stream, and that cutoff is 4,096 bytes.
 * Any user-defined data stream that is greater than or equal to this cutoff size
 * must be allocated as normal sectors from the FAT.
 */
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
