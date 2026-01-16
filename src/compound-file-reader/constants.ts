export const CFBF_SIGNATURE = Buffer.from([
  0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1,
]);
export const CFBF_CLSID_NULL = Buffer.from([
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00,
]);
export const CFBF_HEADER_SIZE = 512;
export const CFBF_HEADER_SIZE_V4 = 4096;
export const CFBF_BYTE_ORDER_LE = 0xfffe;
export const CFBF_MINI_STREAM_SECTOR_SIZE = 64;
export const CFBF_MINI_STREAM_CUTOFF_SIZE = 4096;
// const DIR_ENTRY_SIZE = 128;

// Sector Types
export const CFBF_MAXREGSECT = Buffer.from([0xff, 0xff, 0xff, 0xfa]);
export const CFBF_MAXREGSECT_LE = Buffer.from(CFBF_MAXREGSECT.toReversed());
export const CFBF_MINREGSECT = Buffer.from([0xff, 0xff, 0xff, 0xfb]);
export const CFBF_MINREGSECT_LE = Buffer.from(CFBF_MINREGSECT.toReversed());
export const CFBF_RESERVEDSECT = Buffer.from([0xff, 0xff, 0xff, 0xfb]);
export const CFBF_RESERVEDSECT_LE = Buffer.from(CFBF_RESERVEDSECT.toReversed());
export const CFBF_DIFSECT = Buffer.from([0xff, 0xff, 0xff, 0xfc]);
export const CFBF_DIFSECT_LE = Buffer.from(CFBF_DIFSECT.toReversed());
export const CFBF_FATSECT = Buffer.from([0xff, 0xff, 0xff, 0xfd]);
export const CFBF_FATSECT_LE = Buffer.from(CFBF_FATSECT.toReversed());
export const CFBF_ENDOFCHAIN = Buffer.from([0xff, 0xff, 0xff, 0xfe]);
export const CFBF_ENDOFCHAIN_LE = Buffer.from(CFBF_ENDOFCHAIN.toReversed());
export const CFBF_FREESECT = Buffer.from([0xff, 0xff, 0xff, 0xff]);
export const CFBF_FREESECT_LE = CFBF_FREESECT;
