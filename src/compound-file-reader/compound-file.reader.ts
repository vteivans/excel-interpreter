import { once } from "node:events";
import { open, type FileHandle } from "node:fs/promises";
import { err, type Result } from "../utils/result.ts";
import { readBytesFromStream } from "../utils/stream.ts";
import { parseCompoundFileHeader } from "./header/compound-file.header.ts";
import { CFBF_HEADER_SIZE, CFBF_SIGNATURE } from "./constants.ts";
import { validateSignature } from "./header/signature.validator.ts";

export class CompoundFileReader {
  protected readonly file: FileHandle;

  /**
   * @param file - File handle to the compound file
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

  public async getFileStream(
    name: string,
  ): Promise<Result<unknown, ReturnType<typeof cfbError>>> {
    const stream = this.file.createReadStream({
      highWaterMark: 8,
      // Max size V3
      end: CFBF_HEADER_SIZE,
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
      return err(cfbError("Invalid CFBF Signature", result.value));
    }

    // this.stream.resume();

    console.log(stream);

    await once(stream, "readable");
    const headerRes = await readBytesFromStream(
      stream,
      // We already read the signature
      CFBF_HEADER_SIZE - CFBF_SIGNATURE.length,
    );

    if (headerRes.type === "Err") {
      return err(
        cfbError("Failed to read CFBF Header in to a buffer", headerRes.value),
      );
    }

    const cfbHeaderRes = parseCompoundFileHeader(headerRes.value);
    console.dir(
      {
        cfbHeaderRes: Object.fromEntries(
          Object.entries(cfbHeaderRes.value).map(([key, value]) => [
            key,
            value.value,
          ]),
        ),
      },
      { depth: 5 },
    );

    if (cfbHeaderRes.type === "Err") {
      return err(cfbError("Failed to parse CFBF Header", cfbHeaderRes.value));
    }

    const cfbHeader = cfbHeaderRes.value;

    if (cfbHeader.numberOfFATSectors.value < 1) {
      // If we have no files, return empty stream
      return err(cfbError("No files in the CFBF container", null));
    }

    throw new Error('not implemented');

    const stat = await this.file.stat();
    const stream2 = this.file.createReadStream({
      highWaterMark: cfbHeader.sectorSize.value,
      // Max size V3
      end: stat.size,
    });

    if (cfbHeader.numberOfMiniFATSectors.value > 0) {

    }

    // const streamLeft = Readable.from(result.value);

    // console.log("chunk left", streamLeft);
  }
}

export function cfbError(message: string, cause: unknown) {
  return {
    name: "CFBError",
    message,
    cause,
  } as const;
}
