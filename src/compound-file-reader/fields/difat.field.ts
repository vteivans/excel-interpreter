import { err, ok, type Result } from "../../utils/result.ts";
import {
  invalidBufferSizeError,
  type BufferField,
  type BufferFieldError,
} from "../buffer-field.type.ts";

export function createDIFATField(
  headerBuffer: Buffer,
  offset = 68,
  fieldName = "difat",
): Result<BufferField, BufferFieldError> {
  const difatSizeBytes = 436;
  const difatBuf = headerBuffer.subarray(offset, offset + difatSizeBytes);

  if (difatBuf.length !== difatSizeBytes) {
    return err(
      invalidBufferSizeError(fieldName, offset, difatBuf, difatSizeBytes),
    );
  }
  // TODO: Convert to 32Bit Integers, Probably read an IntField in a loop

  return ok({
    buffer: difatBuf,
  });
}
