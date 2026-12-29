'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const reverseLines = require('../main.ts');

for (const [name, input, expected] of [
  ['empty input', '', ''],
  ['single unterminated line', 'one', 'one\n'],
  ['single terminated line', 'one\n', 'one\n'],
  ['one empty line', '\n', '\n'],
  ['three lines', 'one\ntwo\nthree', 'three\ntwo\none\n'],
  ['middle empty lines', 'a\n\n\nb\n', 'b\n\n\na\n'],
  ['trailing empty line', 'a\n\n', '\na\n'],
  ['leading empty line', '\nx', 'x\n\n'],
  ['preserve CR', 'a\r\nb\rc\nend\r', 'end\r\nb\rc\na\r\n'],
  ['Unicode and NUL', '雪🌙\ne\u0301\u2028字\0', 'e\u0301\u2028字\0\n雪🌙\n'],
]) {
  test(name, () => {
    assert.deepEqual(reverseLines(Buffer.from(input)), Buffer.from(expected));
  });
}

const program = path.join(__dirname, '..', 'main.ts');
const expected = Buffer.from('third\nsecond\nfirst\n');

test('positional path takes precedence over directory flags', () => {
  const output = execFileSync(process.execPath, [
    program, '--input-dir', 'unused', path.join(__dirname, 'sample.in'),
  ]);
  assert.deepEqual(output, expected);
});

for (const mode of ['flags', 'environment']) {
  test(`directory interface via ${mode}`, t => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reverse-lines-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const out = path.join(tmp, 'nested', 'output');
    const args = mode === 'flags' ? ['--input-dir', __dirname, '--output-dir', out] : [];
    const env = {
      ...process.env,
      MAKEFUN_INPUT_DIR: args.length ? tmp : __dirname,
      MAKEFUN_OUTPUT_DIR: args.length ? tmp : out,
    };
    const stdout = execFileSync(process.execPath, [program, ...args], { env });
    assert.equal(stdout.length, 0);
    assert.deepEqual(fs.readFileSync(path.join(out, 'sample.out')), expected);
  });
}
