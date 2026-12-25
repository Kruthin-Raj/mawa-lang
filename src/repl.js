import readline from 'node:readline';
import { parse } from './parser.js';
import { Interpreter, show } from './interpreter.js';
import { MawaError } from './errors.js';
import { WORD } from './keywords.js';

export function startRepl(version) {
  const interpreter = new Interpreter();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: 'mawa> ' });
  let buffer = '';
  const reset = () => {
    buffer = '';
    rl.setPrompt('mawa> ');
  };

  console.log(`MawaLang ${version}. Type '${WORD.BREAK}' to leave.`);
  rl.prompt();
  rl.on('line', (line) => {
    if (!buffer && line.trim() === WORD.BREAK) return rl.close();
    buffer += `${line}\n`;
    try {
      const value = interpreter.run(parse(buffer));
      if (value !== undefined && value !== null) console.log(show(value));
      reset();
    } catch (error) {
      if (!(error instanceof MawaError)) throw error;
      // An unfinished block waits for more lines; an empty line gives up and shows the error.
      if (error.incomplete && line.trim()) {
        rl.setPrompt('  ... ');
      } else {
        console.log(error.format(buffer));
        reset();
      }
    }
    return rl.prompt();
  });
  rl.on('close', () => console.log('Malli kaluddam mawa!'));
}
