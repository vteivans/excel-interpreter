import { once } from "node:events";
import { open, type FileHandle } from "node:fs/promises";
import { getBufferLabel, printBufferHex } from "../utils/debug.ts";
import { err, type Result } from "../utils/result.ts";
import { readBytesFromStream } from "../utils/stream.ts";
import {
  CFBF_ENDOFCHAIN_LE,
  CFBF_HEADER_SIZE,
  CFBF_SIGNATURE,
} from "./constants.ts";
import { parseCompoundFileHeader } from "./header/compound-file.header.ts";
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

    if (cfbHeader.majorVersion.value !== 3) {
      return err(
        cfbError(
          "Unsupported CFBF file version. Expected 3",
          cfbHeader.majorVersion,
        ),
      );
    }

    if (cfbHeader.numberOfFATSectors.value < 1) {
      // If we have no files, return empty stream
      return err(cfbError("No files in the CFBF container", null));
    }

    // throw new Error('not implemented');

    const stat = await this.file.stat();
    const stream2 = this.file.createReadStream({
      start: 512,
      highWaterMark: cfbHeader.sectorSize.value,
      // Max size V3
      end: stat.size,
    });

    let sectorBufRes;
    let sectorNr = -1;
    do {
      sectorNr++;
      console.log("loop test", sectorNr);
      sectorBufRes = await readBytesFromStream(
        stream2,
        cfbHeader.sectorSize.value,
      );

      if (sectorBufRes.type === "Ok") {
        if (sectorNr === cfbHeader.miniFATStartingSectorLocation.value) {
          console.log("MINIFAT SECTOR");
          console.log(sectorBufRes.value);
          printBufferHex(sectorBufRes.value, 2);
          continue;
        }
        // Fat sector
        if (cfbHeader.difat.value.includes(sectorNr)) {
          for (let print = 0; print < 3; print++) {
            const valBuf = sectorBufRes.value.subarray(
              print * 4,
              print * 4 + 4,
            );
            const val = sectorBufRes.value.readUint32LE(print * 4);

            console.log(
              valBuf,
              val,
              val.toString(16),
              CFBF_ENDOFCHAIN_LE,
              getBufferLabel(valBuf),
            );
            print++;
          }
          console.log("FAT SECTOR");
          printBufferHex(sectorBufRes.value);
          continue;
        }

        if (sectorNr === cfbHeader.firstDirectorySectorLocation.value) {
          console.log("FIRST DIRECTORY SECTOR");
          printBufferHex(sectorBufRes.value);
          continue;
        }

        console.log("REGULAR SECTOR");
        printBufferHex(sectorBufRes.value, 4);
      }
    } while (sectorBufRes.type === "Ok");

    // 1. Go Over the stream
    // 2. Read FAT and MiniFat Sectors
    // const sectorZeroOffset = 512;

    // 3. Read Sector chain start Sectors
    // Sector 0 location is at 512 bytes in v3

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
