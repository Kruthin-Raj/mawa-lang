import { KEYWORDS } from './keywords.js';
import { syntaxError } from './errors.js';

const SYMBOLS = ['==', '!=', '<=', '>=', '&&', '||', ...'+-*/%<>=!(){},;'];
// After one of these the statement cannot be finished, so a line break is ignored.
const CONTINUES = new Set(['==', '!=', '<=', '>=', '&&', '||', ...'+-*/%<>=!(,']);
const ESCAPES = { n: '\n', t: '\t', '"': '"', "'": "'", '\\': '\\' };

export function tokenize(source) {
  const tokens = [];
  let i = source.charCodeAt(0) === 0xfeff ? 1 : 0;
  let line = 1;
  let lineStart = i;
  let parens = 0;
  const position = () => ({ line, col: i - lineStart + 1 });
  const push = (type, value, pos) => tokens.push({ type, value, ...pos });

  while (i < source.length) {
    const c = source[i];
    const pos = position();

    if (c === '\n') {
      const last = tokens.at(-1);
      if (parens === 0 && last && !CONTINUES.has(last.type)) push('NEWLINE', '\n', pos);
      i++;
      line++;
      lineStart = i;
    } else if (/\s/.test(c)) {
      i++;
    } else if (c === '#' || source.startsWith('//', i)) {
      while (i < source.length && source[i] !== '\n') i++;
    } else if (/[0-9]/.test(c)) {
      const text = /^[0-9]+(\.[0-9]+)?/.exec(source.slice(i))[0];
      i += text.length;
      if (/[\p{L}\p{M}_]/u.test(source[i] ?? '')) {
        throw syntaxError(`'${text}${source[i]}' ardham kaledu`, 'a name cannot start with a number', pos);
      }
      push('NUMBER', Number(text), pos);
    } else if (/[\p{L}_]/u.test(c)) {
      const text = /^[\p{L}_][\p{L}\p{M}\p{N}_]*/u.exec(source.slice(i))[0];
      i += text.length;
      push(Object.hasOwn(KEYWORDS, text) ? KEYWORDS[text] : 'NAME', text, pos);
    } else if (c === '"' || c === "'") {
      let text = '';
      i++;
      while (source[i] !== c) {
        if (i >= source.length || source[i] === '\n') {
          throw syntaxError(`closing ${c} marchipoyav`, `this text needs a closing ${c}`, pos);
        }
        if (source[i] === '\\') {
          const escaped = ESCAPES[source[i + 1]];
          if (escaped === undefined) {
            throw syntaxError(`'\\${source[i + 1] ?? ''}' ardham kaledu`, 'use \\n, \\t, \\", \\\' or \\\\', position());
          }
          text += escaped;
          i += 2;
        } else {
          text += source[i++];
        }
      }
      i++;
      push('STRING', text, pos);
    } else {
      const symbol = SYMBOLS.find((s) => source.startsWith(s, i));
      if (!symbol) throw syntaxError(`'${c}' ardham kaledu`, `unexpected character '${c}'`, pos);
      if (symbol === '(') parens++;
      if (symbol === ')') parens = Math.max(0, parens - 1);
      i += symbol.length;
      push(symbol, symbol, pos);
    }
  }
  push('EOF', '', position());
  return tokens;
}
