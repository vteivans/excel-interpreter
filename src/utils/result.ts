export type Result<T, E extends BaseError> = Ok<T> | Err<E>;

export type BaseError = {
  name: string;
  message: string;
  cause?: unknown;
};

export type Ok<T> = {
  readonly type: "Ok";
  value: T;
};

export type Err<E extends BaseError> = {
  readonly type: "Err";
  value: E;
};

export function err<E extends BaseError>(value: E): Err<E> {
  return { type: "Err", value };
}

export function ok<T>(value: T): Ok<T> {
  return { type: "Ok", value };
}

export function unknownErr(
  e: unknown,
): Err<{ name: "unknown"; message: "Unknown Error"; cause: unknown }> {
  return err({ name: "unknown", message: "Unknown Error", cause: e });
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

export function toError(e: unknown): Err<BaseError> {
  if (e instanceof Error) {
    return err(e);
  }

  if (isBaseError(e)) {
    return err(e);
  }

  return unknownErr(e);
}
