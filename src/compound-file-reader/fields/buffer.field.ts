export type BufferField = {
  buffer: Buffer;
};

export type BufferFieldError = ReturnType<typeof createInvalidBufferValueError>;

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
      error,
    },
  };
}
