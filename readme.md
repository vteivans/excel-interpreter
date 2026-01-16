# Excel Interpreter

## Necessary File Format documentation

1. Official Microsoft Specifications (The "Source of Truth")
   These are the definitive technical documents. They are extremely detailed but can be dry.

[MS-CFB]: Compound File Binary Format

The Container (The "Hard Drive" structure)

Link: [MS-CFB on Microsoft Learn](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-cfb/53989ce4-7b05-4f8d-829b-d08d6148375b)

Key Section: Look at Section 2 for the Header and Directory Entry structures.

[MS-XLS]: Excel Binary File Format (.xls) Structure

The Content (The "BIFF" records)

Link: [MS-XLS on Microsoft Learn](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-xls/cd03cb5f-ca02-4934-a391-bb674cb8aa06)

Key Section: Section 2 lists every Record ID (like BOF, SST, RK) and its binary layout.

2. OpenOffice Documentation (The "Readable" Version)
   Before Microsoft published their specs, the OpenOffice team reverse-engineered them. These PDFs are often easier to understand because they explain how the pieces fit together rather than just listing byte offsets.

OpenOffice's Excel File Format Documentation (PDF)

Link: [excelfileformat.pdf (openoffice.org)](excelfileformat.pdf "openoffice.org")

Why use it: It has excellent explanations of the SST (Shared String Table) and RK (Compressed Numbers), which are the two hardest parts to parse correctly.

OpenOffice's Compound Document Format (PDF)

Link: [compdocfileformat.pdf (openoffice.org)](https://www.openoffice.org/sc/compdocfileformat.pdf)

Why use it: Great visual explanations of the SAT (Sector Allocation Table) and how the sector chains work.

# Resources

- Node.js Streams Documentation:
  - [How To Use Streams](https://nodejs.org/en/learn/modules/how-to-use-streams)
  - [Node.js v25.2.1 documentation - Streams](https://nodejs.org/api/stream.html)
