import { describe, it } from 'node:test';
import assert from 'node:assert';
import { add } from './function.ts';

describe('add function', () => {
  it('should add two numbers correctly', () => {
    assert.strictEqual(add(2, 3), 5);
  });

  it('should handle negative numbers', () => {
    assert.strictEqual(add(-1, 1), 0);
  });
});