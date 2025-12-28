import { once } from "node:events";
import { open, type FileHandle } from "node:fs/promises";
import { CFBF_SIGNATURE, CFBF_HEADER_SIZE } from "./constants.ts";
import { validateSignature } from "./signature.validator.ts";
import { readBytesFromStream } from "../utils/stream.ts";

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
    const headerRes = await readBytesFromStream(stream, CFBF_HEADER_SIZE - 8); // We already read the signature

    if (headerRes.type === "Err") {
      throw new Error(headerRes.value.message, { cause: headerRes.value });
    }

    console.log(headerRes.value.toString('hex'));

    // const streamLeft = Readable.from(result.value);

    // console.log("chunk left", streamLeft);
  }
}
