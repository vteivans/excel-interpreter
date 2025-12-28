import { err, ok, type Result } from "../../utils/result.ts";
import {
  createInvalidBufferValueError,
  type BufferField,
  type BufferFieldError,
} from "./buffer.field.ts";

export function createReservedField(
  headerBuffer: Buffer,
  fieldName = "resesrved",
): Result<BufferField, BufferFieldError> {
  const offset = 26;
  const reservedBuf = headerBuffer.subarray(offset, offset + 6);

  if (reservedBuf.some((byte) => byte !== 0)) {
    return err(
      createInvalidBufferValueError(
        fieldName,
        offset,
        reservedBuf,
        Buffer.alloc(reservedBuf.length),
      ),
    );
  }

  return ok({
    buffer: reservedBuf,
  });
}
