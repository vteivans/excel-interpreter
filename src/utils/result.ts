import { unknownError, type BaseError } from "./error.ts";

export type Result<T, E extends BaseError> = Ok<T> | Err<E>;

export type Ok<T> = {
  readonly type: "Ok";
  readonly value: T;
};

export type Err<E extends BaseError> = {
  readonly type: "Err";
  readonly value: E;
};

export function err<E extends BaseError>(value: E): Err<E> {
  return { type: "Err", value };
}

export function ok<T>(value: T): Ok<T> {
  return { type: "Ok", value };
}

export function unknownErr(
  e: unknown,
): Err<ReturnType<typeof unknownError>> {
  return err(unknownError(e));
}
