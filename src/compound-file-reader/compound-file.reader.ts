import { once } from "node:events";
import { open, type FileHandle } from "node:fs/promises";
import { CFBF_SIGNATURE } from "./constants.ts";
import { validateSignature } from "./signature.validator.ts";

export class CompoundFileReader {
  protected readonly file: FileHandle;

  /**
   * @param file
   */
  constructor(file: FileHandle) {
    this.file = file;
  }

  /**
   * TODO: Extract this in to factory with validation
   * TODO: Start with file pointer
   * @param path
   * @returns
   */
  public static async createFromPath(
    path: string,
  ): Promise<CompoundFileReader> {
    const fd = await open(path, "r");
    return new CompoundFileReader(fd);
  }

  public async getFileStream(name: string): Promise<void> {
    const stream = this.file.createReadStream({
      highWaterMark: 8,
    });
    /*
    1. Read header
    2. Validate that this is a compound file
    3. Interpret the header
    4. Find the file Stream
    5. Produce a readable stream with it
    */
    const result = await validateSignature(stream, CFBF_SIGNATURE);

    if (result.type === "Err") {
      // TODO: Create a dedicated public Error
      throw new Error(result.value.message, { cause: result.value });
    }

    // this.stream.resume();

    console.log(stream);

    await once(stream, "readable");

    let counter = 3;
    for await (const chunk of stream) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      console.log(chunkBuf.toString("hex"));
      counter--;
      if (counter === 0) {
        break;
      }
    }

    // const streamLeft = Readable.from(result.value);

    // console.log("chunk left", streamLeft);
  }
}
