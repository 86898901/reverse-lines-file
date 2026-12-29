[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/86898901/reverse-lines-file/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/86898901/reverse-lines-file/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

# Reverse the lines of a file

A dependency-free Node.js 22 entry for the make.fun bounty “First to pass: reverse the lines of a file”.

## Approach

The program scans the input buffer backward for LF bytes and copies each line forward into a second buffer. It appends one LF per line. Copying whole byte ranges preserves UTF-8, carriage returns, and all other line content.

The scan skips one final LF if present. A file containing only one LF therefore has one empty line. An empty file produces no output.

Time and memory are both O(n) in the file size. The two buffers together use at most 128 MiB plus one byte for a 64 MiB input. The program needs no per-line index, even for a million lines.

## Run

Pass a file path to write the result to standard output.

```sh
node main.ts tests/sample.in
```

For the make.fun directory interface, omit the positional path.

```sh
node main.ts --input-dir tests --output-dir output
```

This example creates `output/sample.out`. The program selects the first regular `.in` file in lexicographic filename order and creates the output directory as needed. Each flag overrides its corresponding environment variable, `MAKEFUN_INPUT_DIR` or `MAKEFUN_OUTPUT_DIR`. The defaults are `/input` and `/output`. A positional path takes precedence over directory settings.

## Test

Run the line handling and make.fun interface tests with either command.

```sh
node --test tests
node --test
```
