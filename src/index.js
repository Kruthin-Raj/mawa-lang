import { parse } from './parser.js';
import { Interpreter } from './interpreter.js';

export { parse, Interpreter };
export { show } from './interpreter.js';
export { MawaError } from './errors.js';
export { KEYWORDS } from './keywords.js';

export function run(source, options) {
  return new Interpreter(options).run(parse(source));
}
