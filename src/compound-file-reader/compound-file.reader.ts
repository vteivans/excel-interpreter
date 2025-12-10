import { open } from "node:fs/promises";
import { Readable } from "node:stream";
import { CFBF_SIGNATURE } from "./constants.ts";
import { validateSignature } from "./signature.validator.ts";

export class CompoundFileReader {
  protected stream: Readable;

  constructor(stream: Readable) {
    this.stream = stream;
  }

  /**
   * TODO: Extract this in to factory with validation
   * @param path
   * @returns
   */
  public static async createFromPath(
    path: string,
  ): Promise<CompoundFileReader> {
    const fd = await open(path, "r");
    const stream = fd.createReadStream({
      highWaterMark: 4,
    });
    return new CompoundFileReader(stream);
  }

  public async getFileStream(name: string): Promise<void> {
    /*
    1. Read header
    2. Validate that this is a compound file
    3. Interpret the header
    4. Find the file Stream
    5. Produce a readable stream with it
    */
    const result = await validateSignature(this.stream, CFBF_SIGNATURE);

    if (result.type === "Err") {
      // TODO: Create a dedicated public Error
      throw new Error(result.value.message, { cause: result.value });
    }

    const streamLeft = Readable.from(result.value);

    console.log("chunk left", streamLeft);
  }
}
