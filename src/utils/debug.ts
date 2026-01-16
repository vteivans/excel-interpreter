import { CFBF_DIFSECT_LE, CFBF_ENDOFCHAIN_LE, CFBF_FATSECT_LE, CFBF_FREESECT_LE, CFBF_MAXREGSECT_LE, CFBF_RESERVEDSECT_LE } from "../compound-file-reader/constants.ts";

export function printBufferHex(buffer: Buffer, groupSize = 4): void {
  let out: Buffer[] = [];
  //   difatStartSectorLoc` `ation: {
  //   value: 4294967294,
  //   bufLE: '0xfffffffe',
  //   buf: '0xfeffffff',
  //   bufSize: 4
  // },
  const rowLength = 16;
  for (let i = 0; i < buffer.length; i += groupSize) {
    out.push(buffer.subarray(i, i + groupSize));
    if (((out.length * groupSize) + groupSize) > rowLength) {
      console.log(out.map((buf) => buf.toString("hex")).join(" "));
      out = [];
    }
  }
}

export function getBufferLabel(buffer: Buffer): string {
  switch (true) {
    case buffer.equals(CFBF_MAXREGSECT_LE): {
      return "Maximum Regular Sector";
    }
    case buffer.equals(CFBF_RESERVEDSECT_LE): {
      return "Reserved Sector";
    }
    case buffer.equals(CFBF_DIFSECT_LE): {
      return "DIF Sector";
    }
    case buffer.equals(CFBF_FATSECT_LE): {
      return "FAT Sector";
    }
    case buffer.equals(CFBF_ENDOFCHAIN_LE): {
      return "End of Chain";
    }
    case buffer.equals(CFBF_FREESECT_LE): {
      return "Free Sector";
    }
    default: {
      return "Regular Sector";
    }
  }
}
