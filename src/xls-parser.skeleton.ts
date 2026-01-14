import * as fs from 'fs';

/**
 * MICROSOFT EXCEL BINARY FILE FORMAT (.XLS) PARSER SKELETON
 * =========================================================
 * * This is a minimal, dependency-free implementation to demonstrate
 * reading the CFBF container and iterating BIFF records.
 * * Reference: [MS-CFB] and [MS-XLS] documentation.
 */

// --- CONSTANTS ---
const CFBF_SIGNATURE = Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]);
const HEADER_SIZE = 512;
const DIR_ENTRY_SIZE = 128;

// BIFF Record Types (A small subset of hundreds)
const RECORD_TYPES: Record<number, string> = {
    0x0809: 'BOF (Beginning of File)',
    0x000A: 'EOF (End of File)',
    0x00E0: 'XF (Extended Format)',
    0x00FC: 'SST (Shared String Table)',
    0x0085: 'BOUNDSHEET (Sheet Name)',
    0x0208: 'ROW',
    0x00FD: 'LABELSST (String Cell)',
    0x027E: 'RK (Compressed Number)',
    0x0203: 'NUMBER (Float)'
};

/**
 * Main Class to handle the Compound File Binary Format
 */
export class XLSParser {
    private buffer: Buffer;
    private sectorSize: number = 512; // Default for v3, 4096 for v4
    private fat: number[] = [];
    private directoryEntries: DirectoryEntry[] = [];

    constructor(buffer: Buffer) {
        this.buffer = buffer;
        this.parseCFBF();
    }

  static fromFilePath(filePath: string) {

    const buffer = fs.readFileSync(filePath);
    return new XLSParser(buffer);
  }

    /**
     * Step 1: Parse the CFBF Header and FAT to understand the file structure.
     */
    private parseCFBF() {
        // 1. Validate Signature
        const signature = this.buffer.subarray(0, 8);
        if (!signature.equals(CFBF_SIGNATURE)) {
            throw new Error("Invalid file signature. Not a valid .xls / CFBF file.");
        }

        // 2. Read Sector Size (Offset 30, 2 bytes)
        // Usually 9 (512 bytes) or 12 (4096 bytes)
        const sectorShift = this.buffer.readUInt16LE(30);
        this.sectorSize = 1 << sectorShift;

        // 3. Read FAT (File Allocation Table) parameters
        const numFatSectors = this.buffer.readInt32LE(44);
        const firstDirSectorLoc = this.buffer.readInt32LE(48);

      const header = this.buffer.subarray(0, 512);
      const headerStr = header.toString('hex');
      for (let i = 0; i < headerStr.length; i += 8) {
        console.log(headerStr.slice(i, i + 8));
      }

        // 4. Build the FAT Chain
        // The header contains the first 109 FAT sector locations.
        // (For very large files, DIFAT is needed, simplified here for brevity)
        const fatSectors: number[] = [];
        for (let i = 0; i < 109; i++) {
            const sector = this.buffer.readInt32LE(76 + (i * 4));
            if (sector === -1) break; // Free sector marker
            fatSectors.push(sector);
        }

        this.loadFAT(fatSectors);

        // 5. Parse Directory
        this.parseDirectory(firstDirSectorLoc);
    }

    /**
     * Loads the File Allocation Table which tells us the order of sectors.
     */
    private loadFAT(fatSectorLocs: number[]) {
        const sectorsPerFat = this.sectorSize / 4; // 4 bytes per integer address

        for (const loc of fatSectorLocs) {
          const offset = (loc + 1) * this.sectorSize; // +1 because Header is sector -1
          console.log({
            sectorsPerFat,
            sectorSize: this.sectorSize,
            offset,
            loc,
            fatSectorLocs
          })
          for (let i = 0; i < sectorsPerFat; i++) {
            const locationInt = this.buffer.readInt32LE(offset + (i * 4));
            this.fat.push(locationInt);
            console.log({ locationInt });
          }

          console.log(this.fat);
        }
    }

    /**
     * Parses the directory entries to find streams (files).
     */
    private parseDirectory(startSector: number) {
        const dirData = this.getStreamData(startSector);
        const count = dirData.length / DIR_ENTRY_SIZE;

        for (let i = 0; i < count; i++) {
            const offset = i * DIR_ENTRY_SIZE;
            const rawName = dirData.subarray(offset, offset + 64);
            const nameLen = dirData.readUInt16LE(offset + 64);

            // Decode name (UTF-16LE), remove null termination
            const name = rawName.subarray(0, nameLen - 2).toString('utf16le');

            const type = dirData.readUInt8(offset + 66); // 1=Storage, 2=Stream, 5=Root
            const startSid = dirData.readInt32LE(offset + 116);
            const size = dirData.readInt32LE(offset + 120);

            this.directoryEntries.push({ name, type, startSector: startSid, size });
        }
    }

    /**
     * Follows the FAT chain to reconstruct a data stream.
     */
    private getStreamData(startSector: number, size: number = -1): Buffer {
        const chunks: Buffer[] = [];
        let currentSector: number|undefined = startSector;

        // Chain terminators: -2 (End of Chain), -1 (Free), etc.
        while (currentSector && currentSector >= 0) {
            const offset = (currentSector + 1) * this.sectorSize;
            chunks.push(this.buffer.subarray(offset, offset + this.sectorSize));

            currentSector = this.fat[currentSector];

            // Safety break for loop loops or empty FAT
            if (chunks.length > 100000) throw new Error("Stream too large or infinite loop in FAT");
        }

        const fullBuffer = Buffer.concat(chunks);
        return size !== -1 ? fullBuffer.subarray(0, size) : fullBuffer;
    }

    /**
     * PUBLIC API: Find and parse the Workbook stream
     */
    public parseWorkbook() {
        // Find the 'Workbook' or 'Book' entry
        const workbookEntry = this.directoryEntries.find(e =>
            e.name.toLowerCase() === 'workbook' || e.name.toLowerCase() === 'book'
        );

        console.table(this.directoryEntries);

        if (!workbookEntry) {
            console.log("No Workbook stream found. Directory listing:");
            return;
        }

        console.log(`Found Workbook Stream! Size: ${workbookEntry.size} bytes`);
        const stream = this.getStreamData(workbookEntry.startSector, workbookEntry.size);

        this.parseBIFFRecords(stream);
    }

    /**
     * Iterates over the raw binary Excel records.
     */
    private parseBIFFRecords(stream: Buffer) {
        let offset = 0;
        let recordCount = 0;

        while (offset < stream.length) {
            if (offset + 4 > stream.length) break;

            // Header: 2 bytes ID, 2 bytes Length
            const recordId = stream.readUInt16LE(offset);
            const dataLength = stream.readUInt16LE(offset + 2);

            // The Data payload
            const data = stream.subarray(offset + 4, offset + 4 + dataLength);

            const name = RECORD_TYPES[recordId] || `Unknown (0x${recordId.toString(16).toUpperCase()})`;

            // Simple visualization of what we found
            console.log(`[${offset.toString(16)}] Record: ${name}, Len: ${dataLength}`);

            // --- DECODING EXAMPLES ---

            // 1. BOUNDSHEET (0x0085): Contains Sheet Names
            if (recordId === 0x0085) {
                // Offset 6 is where the string options byte is
                // Simple parser assuming 8-bit string for demo:
                const nameOffset = 7; // usually
                // Actual decoding requires handling the "Compressed Unicode" bit
                console.log(`   -> Found Sheet definition`);
            }

            // 2. SST (0x00FC): Shared String Table (Where all text lives)
            if (recordId === 0x00FC) {
                const numStrings = data.readInt32LE(0);
                const uniqueStrings = data.readInt32LE(4);
                console.log(`   -> Shared Strings Table: ${uniqueStrings} unique strings`);
            }

            offset += 4 + dataLength;
            recordCount++;
        }

        console.log(`\nParsed ${recordCount} records.`);
    }
}

interface DirectoryEntry {
    name: string;
    type: number;
    startSector: number;
    size: number;
}

// --- EXECUTION ---

// Usage: ts-node xls_parser.ts <path-to-file>
const filePath = process.argv[2];
if (!filePath) {
    console.log("Please provide a file path: ts-node xls_parser.ts my_file.xls");
} else {
    try {
        const parser = XLSParser.fromFilePath(filePath);
        parser.parseWorkbook();
    } catch (e) {
        console.error("Error:", e);
    }
}
