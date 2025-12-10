import assert from "node:assert";
import { inspect } from "node:util";

export function assertInstanceOf<T>(value: unknown, type: new (...args: any[]) => T): asserts value is T {
  assert(
    value instanceof type,
    `value not of type ${type.name}` +
      inspect(value, {
        depth: null,
        colors: true,
        showHidden: true,
      }),
  );
}
