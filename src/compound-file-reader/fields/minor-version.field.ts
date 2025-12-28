import { err, ok, type Result } from "../../utils/result.ts";
import type { IHeaderField } from "./header-field.abstract.ts";
import {
  intFieldNotANumberError,
  intFieldRangeError,
  readIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export class MinorVersionField implements IHeaderField<number> {
  readonly buffer: Buffer;
  readonly value: number;

  constructor(buffer: Buffer, value: number) {
    this.buffer = buffer;
    this.value = value;
  }

  getValue(): number {
    return this.value;
  }

  static fromHeaderBuffer(
    buffer: Buffer,
  ): Result<MinorVersionField, IntFieldError> {
    const res = createMinorVersionField(buffer);

    if (res.type === "Err") {
      return res;
    }

    return ok(new MinorVersionField(res.value.buffer, res.value.value));
  }
}

export function createMinorVersionField(
  headerBuffer: Buffer,
  fieldName = "minorVersion",
): Result<IntField, IntFieldError> {
  const offset = 16;
  const minorVersionBuf = headerBuffer.subarray(offset, offset + 2);
  const result = readIntField(minorVersionBuf, 2);

  if (result.type === "Err") {
    return err(intFieldNotANumberError(fieldName, offset, result.value));
  }

  if (result.value < 1 || result.value > 62) {
    return err(
      intFieldRangeError(fieldName, offset, [1, null, 62], result.value),
    );
  }

  return ok({
    buffer: minorVersionBuf,
    value: result.value,
  });
}
