import { err, ok, type Result } from "../../../utils/result.ts";
import {
  invalidBufferValueError,
  invalidBufferSizeError,
  type BufferField,
  type BufferFieldError,
} from "./buffer-field.type.ts";

/**
 * Reserved (6 bytes): This field MUST be set to all zeroes.
 */
export function createReservedField(
  headerBuffer: Buffer,
  offset = 26,
  fieldName = "resesrved",
): Result<BufferField, BufferFieldError> {
  const reservedSizeBytes = 6;
  const reservedBuf = headerBuffer.subarray(offset, offset + reservedSizeBytes);

  if (reservedBuf.length !== reservedSizeBytes) {
    return err(
      invalidBufferSizeError(fieldName, offset, reservedBuf, reservedSizeBytes),
    );
  }

  if (reservedBuf.some((byte) => byte !== 0)) {
    return err(
      invalidBufferValueError(
        fieldName,
        offset,
        reservedBuf,
        Buffer.alloc(reservedSizeBytes),
      ),
    );
  }

  return ok({
    buffer: reservedBuf,
  });
}
