// Scan backward for LF bytes and copy each line's bytes in their original order.
// This reverses the lines while preserving UTF-8 characters and carriage returns.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function reverseLines(input) {
  if (input.length === 0) return input;

  const lf = 0x0a;
  // Exclude just the final terminator. Earlier LFs still delimit empty lines.
  let end = input.length - Number(input[input.length - 1] === lf);
  const output = Buffer.allocUnsafe(end + 1);
  let offset = 0;
  while (end >= 0) {
    // A negative search offset would wrap around to the end of the buffer.
    const start = end === 0 ? 0 : input.lastIndexOf(lf, end - 1) + 1;
    offset += input.copy(output, offset, start, end);
    output[offset++] = lf;
    end = start - 1;
  }
  return output;
}

function main(args) {
  let inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  let outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  let file;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--input-dir') inputDir = args[++i];
    else if (arg === '--output-dir') outputDir = args[++i];
    else if (arg === '--') {
      file ??= args[i + 1];
      break;
    } else file ??= arg;
  }

  if (file !== undefined) {
    process.stdout.write(reverseLines(fs.readFileSync(file)));
    return;
  }

  const name = fs.readdirSync(inputDir, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.in'))
    .map(entry => entry.name)
    .sort()[0];
  if (!name) throw new Error(`No .in file found in ${inputDir}`);

  const result = reverseLines(fs.readFileSync(path.join(inputDir, name)));
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, name.slice(0, -3) + '.out'), result);
}

if (require.main === module) main(process.argv.slice(2));
module.exports = reverseLines;
