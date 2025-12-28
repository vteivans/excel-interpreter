export type BufferField = {
  buffer: Buffer;
};

export type BufferFieldError = ReturnType<
  typeof createInvalidBufferValueError | typeof invalidBufferSizeError
>;

export function createInvalidBufferValueError(
  field: string,
  offset: number,
  actual: Buffer,
  expected: Buffer,
  error?: unknown,
) {
  return {
    name: "BufferFieldError",
    message: `Invalid ${field}: Expected "${expected.toString("hex")}", got "${actual.toString("hex")}"`,
    cause: {
      field,
      offset,
      actual,
      expected,
      error,
    },
  };
}

export function invalidBufferSizeError(
  field: string,
  offset: number,
  actual: Buffer,
  expected: number,
) {
  return {
    name: "BufferFieldError",
    message: `Invalid ${field}: Expected buffer size of ${expected}, got ${actual.length}`,
    cause: {
      field,
      offset,
      actual,
      expected,
    },
  };
}
