# Overview

This is a tool for reading legacy Excel XLS (BIFF8) format. It is implemented in TypeScript without dependencies.

## Scope

- Reading XLS File
- Interpreting values in Cells
- Rendering the content of the table using markdown (for testing)
- Simple indirection formulas - like displaying the value of another cell. The implementation will focus on reading the cached value from last computation insteaed of interpreting the Excel formula itself.

## Out Of Scope

- Writing XLS File
- Support for newer Excel formats (XLSX, etc.)
- Formulas
- Charts

## Potential directory structure

```
src/
├── compound-file-reader/
│   ├── index.ts           // The Public API Facade (exports CompoundFileReader)
│   ├── cfb-parser.ts      // The main logic (Header, FAT, Directory)
│   └── types.ts           // Internal interfaces (DirectoryEntry, Header)
│
├── xls-file-reader/
│   ├── index.ts           // Facade (exports XLSReader, Workbook)
│   ├── workbook.ts        // The Workbook Model (Workbook, Sheet, Row, Cell)
│   ├── record-parser.ts   // The BIFF Record iterator
│   └── types.ts           // BIFF OpCodes and Record structures
│
├── markdown-renderer/
│   ├── index.ts           // Facade (exports renderTable)
│   └── renderer.ts        // Logic to convert Workbook/Sheet -> Markdown string
│
├── index.ts               // Main entry point (orchestrates the flow)
└── users-table-example.ts // Your test script
```

# System Design

This system will be split into 3 main components:

- Compound File Reader
- XLS File Reader
- Markdown Renderer

## Compound File Reader

XLS Files are stored in Compound File Binary Format (CFBF). This is a kind of file system with in a file. Allowing the file to contain multiple files and even directory structure.

The Compound File Reader is responsible for

- Reading the File Header
- Interpreting the File System in to the file
- Providing an API for looking up the Excel file within the Compound File

The reading of the CFBF is implemented using Node streams. While the CFB format is not sequential it self, the stream serves 2 purposes:

- Reading the File Header - Header is sequential and this allows to validate the file format and version without reading too far in it.
- Providing a common abstraction - While the Excel file can be spread across CFB, virtual stream will be implemented to provide in in sequential stream for consumption.

## XLS File Reader

This Component interprets the XLS File itself, inside of the Compound File. It is responsible for:

- Reading the worksheets
- Interpreting cell values
- Providing an API for working with the worksheets and data with in them in common JS data structures
- Interpreting simple indirection formulas, like `=A1`.

This Component will have 2 main parts:

- Record Parser - Parsing the Binary data in to intermidiate  structures
- Workbook Model - Internal Representation of the Excel Workbook in easy to use JS Objects

The Workbook Model should be created from the Result of the Record Parser.

## Markdown Renderer

This Component is responsible for rendering the content of the table using markdown. It is responsible for:

- Rendering the table
- Rendering the cell values

# Data Flow

File On Disk -> Componund File Reader -> XLS File Reader -> Markdown Renderer.

# Key Structures

- Compound File Header
- Compound File Directory Entry
- Compound File Stream
- Excel workbook
- Excel worksheet
- Excel BIFF Record
- Excel Row
- Excel Cell

## Potential Public API

This is just a raw placeholder of how the API might look like.

```ts
interface Workbook {
    Sheets: Worksheet[];
}

interface Worksheet {
    Name: string;
    Rows: Row[];
}

// The raw cells of Row might be hidden behind an API as Accessing them directly
// in a sparse way might not be the most convenient API.
interface Row {
    Index: number;
    Cells: Cell[]; // Option A
    Cells: Record<string, Cell>; // Option B
}

interface Cell {
    Value: string | number | boolean | null;
    DataType: 'string' | 'number' | 'bool' | 'error';
    RawValue?: any; // For debugging
}
```

# Testing Strategy

The main strategy will be automated "Snapshot Testing". Converting a known input file in to an expected output.

- Node.js built in tester will be used for this.
- Intermidiate results will be verified, such as:
    - Compound File Header
    - Compound File Directory Entry
    - Compound File Stream
    - Excel worksheet
    - Excel BIFF Record
    - Excel Row
    - Excel Cell

# Error handling

To handle errors `Result` type is used in most cases. Throw is only used in case of a fatal error where program should terminate.
