import { err, ok, type Result } from "../../utils/result.ts";
import {
  createInvalidBufferValueError,
  type BufferField,
  type BufferFieldError,
} from "../buffer-field.type.ts";
import { CFBF_CLSID_NULL } from "../constants.ts";

export function createCLSIDField(
  headerBuffer: Buffer,
  offset = 0,
  fieldName = "CLSID",
): Result<BufferField, BufferFieldError> {
  const clsidSize = 16;
  const clsidBuf = headerBuffer.subarray(offset, offset + clsidSize);

  if (!CFBF_CLSID_NULL.equals(clsidBuf)) {
    return err(
      createInvalidBufferValueError(
        fieldName,
        offset,
        clsidBuf,
        CFBF_CLSID_NULL,
      ),
    );
  }

  return ok({
    buffer: clsidBuf,
  });
}
