import { once } from "node:events";
import { open, type FileHandle } from "node:fs/promises";
import { CFBF_SIGNATURE, HEADER_SIZE } from "./constants.ts";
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

    // TODO: Extract the following code to a helper function
    const headerBuffer = Buffer.alloc(HEADER_SIZE - 8); // We already read the signature
    let bytesCopied = 0;
    // If the last chunk was larger then needed for signature
    let chunkLeft = Buffer.alloc(0);

    for await (const chunk of stream) {
      const chunkBuf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      console.log(chunkBuf.toString("hex"));
      const end = Math.min(chunkBuf.length, headerBuffer.length - bytesCopied);
      const headerChunk = chunkBuf.subarray(0, end);

      headerBuffer.set(headerChunk, bytesCopied);
      bytesCopied += headerChunk.length;

      if (bytesCopied >= headerBuffer.length) {
        if (headerChunk.length < chunkBuf.length) {
          chunkLeft = chunkBuf.subarray(headerChunk.length);
        }
        break;
      }
    }

    if (chunkLeft.length > 0) {
      // Restore the stream position after the signature
      stream.unshift(chunkLeft);
    }

    console.log(headerBuffer.toString('hex'));

    // const streamLeft = Readable.from(result.value);

    // console.log("chunk left", streamLeft);
  }
}
