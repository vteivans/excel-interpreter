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
): Result<BufferField & { value: number[] }, BufferFieldError> {
  // TODO: take number of difat sectors as param, to properly create the difat array
  const difatSizeBytes = 436;
  const difatBuf = headerBuffer.subarray(offset, offset + difatSizeBytes);

  if (difatBuf.length !== difatSizeBytes) {
    return err(
      invalidBufferSizeError(fieldName, offset, difatBuf, difatSizeBytes),
    );
  }
  const difatValues: number[] = [];

  for (let i = 0; i < difatSizeBytes; i += 4) {
    difatValues.push(difatBuf.readUint32LE(i));
  }

  return ok({ buffer: difatBuf, value: difatValues });
}
