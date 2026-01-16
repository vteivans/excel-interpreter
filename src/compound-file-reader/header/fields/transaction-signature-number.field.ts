import { type Result } from "../../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

/**
 * Transaction Signature Number (4 bytes): This integer field MAY
 * contain a sequence number that is incremented every time the compound
 * file is saved by an implementation that supports file transactions.
 * This is the field that MUST be set to all zeroes if file transactions
 * are not implemented.
 */
export function createTransactionSignatureNumberField(
  headerBuffer: Buffer,
  offset = 44,
  fieldName = "transactionSignatureNumber",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
