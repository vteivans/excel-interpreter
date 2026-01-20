# AI Agent Guidelines

**Zero-dependency TypeScript project** parsing legacy Excel XLS (BIFF8) files using Node.js v25 type stripping.

## Quick Start

```bash
npm start                    # Run main
npm test                     # Run tests
npm test:watch               # Watch mode
npm test path/to/file.spec.ts  # Specific test
```

## Core Constraints

1. **Zero runtime dependencies** - Only Node.js built-in modules (`node:fs`, `node:stream`, `node:buffer`)
2. **Node v25 type stripping** - Run TS directly with `--experimental-strip-types`
3. **Built-in test runner** - Use `node:test`, NOT Jest/Mocha
4. **Stream-first** - Process files via Node streams for memory efficiency

## TypeScript Setup

```typescript
// Always use .ts extensions in imports
import { foo } from './bar.ts'

// Test files
import { describe, it } from 'node:test';
import assert from 'node:assert';
```

**tsconfig.json keys**: `allowImportingTsExtensions: true`, `noEmit: true`, `erasableSyntaxOnly: true`

## Architecture

See `docs/architecture.md` for details.

**Data flow**: File → Compound File Reader → XLS File Reader → Workbook Model → Markdown Renderer

**Layers**:
1. `src/compound-file-reader/` - Parses CFBF container, provides virtual streams
2. `src/xls-file-reader/` - Parses BIFF8 records, builds workbook model
3. `src/markdown-renderer/` - Converts to Markdown for testing

## Error Handling

Use `Result<T, E>` pattern, NOT exceptions:

```typescript
type Result<T, E = Error> = 
  | { ok: true; value: T }
  | { ok: false; error: E };
```

**Throw only for**: Fatal errors, programming errors  
**Result for**: File parsing, validation, recoverable errors

## Code Style

- **Strict TypeScript**: Array access returns `T | undefined`, all paths return values
- **Naming**: `PascalCase` interfaces/types, `camelCase` functions, `SCREAMING_SNAKE_CASE` constants
- **Files**: `component.ts`, `component.spec.ts`, `types.ts`, `index.ts` (public API)
- **Tests**: `.spec.ts` suffix, co-located with code, snapshot testing approach

## Binary Data

```typescript
// Little Endian for all Microsoft formats
buffer.readUInt32LE(offset)
buffer.readUInt16LE(offset)
buffer.readUInt8(offset)

// Strings
buffer.toString('utf-8', start, end)  // Modern
// UTF-16LE for Excel strings

// Slicing (creates view)
buffer.subarray(start, end)
```

**Pitfalls**: Off-by-one errors, buffer overruns, signed vs unsigned, string encoding

## Security

**Always validate untrusted binary input**:
- Validate offsets/lengths before reading
- Check for cycles in sector chains
- Limit recursion depth
- Bounds-check all array access
- Reject impossible values

## Key Formats

**CFBF**: File-within-file, 512/4096-byte sectors, FAT chains, mini-stream for small files  
**BIFF8**: Record structure `[ID:2][Length:2][Data:Length]`, SST for strings, RK for numbers

**Specs**: [MS-CFB](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-cfb/), [MS-XLS](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/), [OpenOffice Docs](https://www.openoffice.org/sc/)

## Decision Checklist

- ❌ New dependency? → Find another way
- ✅ Can this stream? → Stream it
- ✅ In scope? → Check `docs/architecture.md`
- ✅ Tested? → Write test first
- ✅ Validated input? → Add bounds checks
- ✅ Matches spec? → Verify byte offsets

## DevDependencies (Reference Only)

- `cfb`, `markdown-table` - Comparison/validation (NOT for production)
- `@types/node`, `typescript` - Development tools

---

**Node v25+ required** | See `docs/architecture.md` for full design