import { err, ok, type Result } from "../../../utils/result.ts";
import {
  invalidBufferValueError,
  type BufferField,
  type BufferFieldError,
} from "./buffer-field.type.ts";
import { CFBF_CLSID_NULL } from "../../constants.ts";

/**
 * Header CLSID (16 bytes): Reserved and unused class ID
 * that MUST be set to all zeroes (CLSID_NULL).
 */
export function createCLSIDField(
  headerBuffer: Buffer,
  offset = 0,
  fieldName = "CLSID",
): Result<BufferField, BufferFieldError> {
  const clsidSize = 16;
  const clsidBuf = headerBuffer.subarray(offset, offset + clsidSize);

  if (!CFBF_CLSID_NULL.equals(clsidBuf)) {
    return err(
      invalidBufferValueError(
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
