import { err, ok, type Result } from "../../../utils/result.ts";
import type { BufferField } from "./buffer-field.type.ts";

export type IntField = BufferField & {
  value: number;
};
export type IntFieldNotANumberError = ReturnType<
  typeof intFieldNotANumberError
>;
export type IntFieldError =
  | IntFieldNotANumberError
  | ReturnType<typeof intFieldRangeError>;

export function createIntField(
  buffer: Buffer,
  offset: number,
  fieldName: string,
  sizeBytes: 2 | 4,
): Result<IntField, IntFieldNotANumberError> {
  const numberBuf = buffer.subarray(offset, offset + sizeBytes);
  try {
    switch (sizeBytes) {
      case 2:
        return ok({
          buffer: numberBuf,
          value: numberBuf.readUInt16LE(),
        }); // that's 2 bytes for version
      case 4:
        return ok({
          buffer: numberBuf,
          value: numberBuf.readUInt32LE(),
        }); // that's 4 bytes for version
      default:
        throw new Error("Invalid Number Buffer size", {
          cause: { sizeBytes, buffer: numberBuf },
        });
    }
  } catch (error) {
    return err(intFieldNotANumberError(fieldName, offset, numberBuf, error));
  }
}

export function intFieldNotANumberError(
  field: string,
  offset: number,
  actual: Buffer,
  error: unknown,
) {
  return {
    name: "IntFieldError",
    message: `Invalid ${field}: Value "${actual.toString("hex")}" is not a number`,
    cause: {
      field,
      offset,
      actual,
      error,
    },
  } as const;
}

export function intFieldRangeError(
  field: string,
  offset: number,
  expected: number | [number, null, number] | number[],
  actual: number,
) {
  let message = "";
  if (Array.isArray(expected)) {
    if (expected.length === 3 && expected[1] === null) {
      message = `Invalid ${field}: value ${actual} out of range, expected ${expected[0]}-${expected[2]}`;
    } else {
      message = `Invalid ${field}: value ${actual} out of range, expected ${expected.join(" or ")}`;
    }
  } else {
    message = `Invalid ${field}: expected ${expected}, got ${actual}`;
  }

  return {
    name: "IntFieldError",
    message,
    cause: {
      field,
      offset,
      expected,
      actual,
    },
  } as const;
}
