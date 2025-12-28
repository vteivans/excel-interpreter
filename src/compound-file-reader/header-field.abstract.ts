export abstract class HeaderField {
  static fromHeaderBuffer(buffer: Buffer): HeaderField {
    throw new Error("Not implemented");
  }
}

export interface IHeaderField<T extends string | number> {
  valueOf(): T;
}
