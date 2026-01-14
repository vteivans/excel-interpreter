import { describe, it } from 'node:test';
import { XLSParser } from './xls-parser.skeleton.ts';

const PLAIN_CFB_PATH = "fixtures/plain-text.cfb";

const HEADER_BUFFER_FIXTURE = Buffer.from(
  "00000000" +
    "00000000" +
    "00000000" +
    "00000000" +
    "3e000300" +
    "feff0900" +
    "06000000" +
    "00000000" +
    "00000000" +
    "01000000" +
    "02000000" +
    "00000000" +
    "00100000" +
    "01000000" +
    "01000000" +
    "feffffff" +
    "00000000" +
    "00000000" +
    "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
  "hex",
);

describe('XLSParser', () => {
  it('should parse a workbook', () => {
    const parser = XLSParser.fromFilePath(PLAIN_CFB_PATH);
    parser.parseWorkbook();
  });

});
