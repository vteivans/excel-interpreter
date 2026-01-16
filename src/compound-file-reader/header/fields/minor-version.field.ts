import { err, ok, type Result } from "../../../utils/result.ts";
import type { IHeaderField } from "../header-field.abstract.ts";
import {
  createIntField,
  intFieldRangeError,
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

  valueOf(): number {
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

/**
 * Minor Version (2 bytes): Version number for nonbreaking changes. This field
 * SHOULD be set to 0x003E if the major version field is either 0x0003 or 0x0004.
 *
 * | Value  | Meaning                                            |
 * | ------ | -------------------------------------------------- |
 * | 0x003E | If major version field is either 0x0003 or 0x0004. |
 */
export function createMinorVersionField(
  headerBuffer: Buffer,
  offset = 16,
  fieldName = "minorVersion",
): Result<IntField, IntFieldError> {
  const result = createIntField(headerBuffer, offset, fieldName, 2);

  if (result.type === "Err") {
    return result;
  }

  if (result.value.value < 1 || result.value.value > 62) {
    return err(
      intFieldRangeError(fieldName, offset, [1, null, 62], result.value.value),
    );
  }

  return result;
}
