import { describe, test } from "node:test";
import { CompoundFileReader } from "./compound-file.reader.ts";

const PLAIN_CFB_PATH = "fixtures/plain-text.cfb";

describe('test cfb reader implementation', () => {
  test('run the reader', async () => {
    const reader = await CompoundFileReader.createFromPath(PLAIN_CFB_PATH);
    const stream = await reader.getFileStream('TestStream');
    console.log("stream", stream);
  });
});
