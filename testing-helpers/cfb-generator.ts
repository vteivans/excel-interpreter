// generate-fixture.js
// npm install cfb
import cfb from 'cfb';
import fs from 'fs';

// Create a new container
const file = cfb.utils.cfb_new();

// Add a simple text file stream
const content = "Hello World! This is a plain text stream inside OLE.";
cfb.utils.cfb_add(file, "TestStream", content);

// Write to disk
const output = cfb.write(file, { type: 'buffer' });
fs.writeFileSync('fixtures/plain-text.cfb', output);

console.log("Created fixtures/plain-text.cfb");
