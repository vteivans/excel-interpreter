import { type Result } from "../../utils/result.ts";
import {
  createIntField,
  type IntField,
  type IntFieldError,
} from "./int.field.ts";

export function createTransactionSignatureNumberField(
  headerBuffer: Buffer,
  offset = 44,
  fieldName = "transactionSignatureNumber",
): Result<IntField, IntFieldError> {
  return createIntField(headerBuffer, offset, fieldName, 4);
}
