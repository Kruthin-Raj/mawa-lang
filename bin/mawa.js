#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { run, MawaError } from '../src/index.js';
import { startRepl } from '../src/repl.js';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const [arg] = process.argv.slice(2);

if (arg === undefined) {
  startRepl(version);
} else if (arg === '--version' || arg === '-v') {
  console.log(version);
} else if (arg === '--help' || arg === '-h') {
  console.log('mawa               open the prompt\nmawa file.mawa     run a file\nmawa --version     show the version');
} else {
  runFile(arg);
}

function runFile(path) {
  let source;
  try {
    source = readFileSync(path, 'utf8');
  } catch (error) {
    console.error(`File ekkada mawa? Could not read '${path}' (${error.code})`);
    process.exitCode = 1;
    return;
  }
  try {
    run(source);
  } catch (error) {
    if (!(error instanceof MawaError)) throw error;
    console.error(error.format(source));
    process.exitCode = 1;
  }
}
