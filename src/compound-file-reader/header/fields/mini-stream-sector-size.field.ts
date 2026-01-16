import { err, ok, type Result } from "../../../utils/result.ts";
import { CFBF_MINI_STREAM_SECTOR_SIZE } from "../../constants.ts";
import {
  intFieldRangeError as createFieldRangeError,
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Mini Sector Shift (2 bytes): This field MUST be set to 0x0006. This field
 * specifies the sector size of the Mini Stream as a power of 2. The sector
 * size of the Mini Stream MUST be 64 bytes.
 */
export function createMiniStreamSectorSizeField(
  headerBuffer: Buffer,
  offset = 24,
  fieldName = "miniStreamSectorSize",
): Result<IntField, IntFieldError> {
  const result = createIntField(headerBuffer, offset, fieldName, 2);
  if (result.type === "Err") {
    return result;
  }

  const miniStreamSectorSize = 1 << result.value.value;
  if (miniStreamSectorSize !== CFBF_MINI_STREAM_SECTOR_SIZE) {
    return err(
      createFieldRangeError(
        fieldName,
        offset,
        CFBF_MINI_STREAM_SECTOR_SIZE,
        miniStreamSectorSize,
      ),
    );
  }

  return ok({
    buffer: result.value.buffer,
    value: miniStreamSectorSize,
  });
}
