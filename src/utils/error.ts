export type BaseError = {
  name: string;
  message: string;
  cause?: unknown;
};


export function toError(e: unknown): BaseError {
  if (e instanceof Error) {
    return e;
  }

  if (isBaseError(e)) {
    return e;
  }

  return unknownError(e);
}

export function unknownError(
  e: unknown,
): { name: "unknown"; message: "Unknown Error"; cause: unknown } {
  return { name: "unknown", message: "Unknown Error", cause: e };
}

export function isBaseError(e: unknown): e is BaseError {
  return (
    typeof e === "object" &&
    e !== null &&
    "name" in e &&
    "message" in e &&
    typeof e.name === "string" &&
    typeof e.message === "string"
  );
}
