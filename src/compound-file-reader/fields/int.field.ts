import { err, ok, type Result } from "../../utils/result.ts";
import type { BufferField } from "./buffer.field.ts";

export type IntField = BufferField & {
  value: number;
};
export type IntFieldError = ReturnType<
  typeof intFieldNotANumberError | typeof intFieldRangeError
>;
export type NotANumberError = ReturnType<typeof notANumberError>;

export function intFieldNotANumberError(
  field: string,
  offset: number,
  error: NotANumberError,
) {
  return {
    name: "IntFieldError",
    message: `Invalid ${field}: Value "${error.cause.actual.toString("hex")}" is not a number`,
    cause: {
      field,
      offset,
      error,
    },
  };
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
  };
}

function notANumberError(buffer: Buffer, error?: unknown) {
  return {
    name: "NotANumberError",
    message: `Input buffer (${buffer.toString("hex")}) is not a number.`,
    cause: {
      actual: buffer,
      error,
    },
  };
}

export function readIntField(
  buffer: Buffer,
  sizeBytes: 2 | 4,
): Result<number, NotANumberError> {
  try {
    switch (sizeBytes) {
      case 2:
        return ok(buffer.readUInt16LE()); // that's 2 bytes for version
      case 4:
        return ok(buffer.readUInt32LE()); // that's 4 bytes for version
      default:
        throw new Error("Invalid Number Buffer size", { cause: sizeBytes });
    }
  } catch (error) {
    return err(notANumberError(buffer, error));
  }
}
