import { tokenize } from './lexer.js';
import { syntaxError } from './errors.js';
import { WORD } from './keywords.js';

// Loosest to tightest.
const BINARY_LEVELS = [
  ['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%'],
];

export function parse(source) {
  const tokens = tokenize(source);
  let current = 0;
  let loops = 0;
  let functions = 0;

  const peek = () => tokens[current];
  const at = (...types) => types.includes(peek().type);
  const next = () => tokens[current++];
  const match = (...types) => (at(...types) ? next() : null);
  const skipBreaks = () => { while (match('NEWLINE', ';')); };

  function fail(message, hint) {
    throw syntaxError(message, hint, peek(), { incomplete: at('EOF') });
  }
  function expect(type, what = `'${type}'`) {
    if (at(type)) return next();
    const found = at('EOF') ? 'the end of the file' : at('NEWLINE') ? 'the end of the line' : `'${peek().value}'`;
    return fail(`${what} marchipoyav`, `expected ${what} but found ${found}`);
  }

  function endStatement() {
    if (at('}', 'EOF') || match('NEWLINE', ';')) return;
    fail(`'${peek().value}' ikkada enduku?`, `did not expect '${peek().value}' here`);
  }

  function block() {
    while (match('NEWLINE'));
    expect('{');
    const body = [];
    for (skipBreaks(); !at('}', 'EOF'); skipBreaks()) body.push(statement());
    expect('}');
    return body;
  }

  function ifStatement(pos) {
    const condition = expression();
    const then = block();
    let otherwise = null;
    // 'lekapothe' may sit on the line after the closing brace.
    const mark = current;
    while (match('NEWLINE'));
    if (match('ELSE')) {
      const nested = match('IF');
      otherwise = nested ? [ifStatement(nested)] : block();
    } else {
      current = mark;
    }
    return { kind: 'if', condition, then, otherwise, pos };
  }

  function statement() {
    const pos = peek();
    if (match('IF')) return ifStatement(pos);
    if (match('WHILE')) {
      const condition = expression();
      loops++;
      const body = block();
      loops--;
      return { kind: 'while', condition, body, pos };
    }
    if (match('FUNCTION')) return functionStatement(pos);

    const node = simpleStatement(pos);
    endStatement();
    return node;
  }

  function functionStatement(pos) {
    const name = expect('NAME', 'function name').value;
    expect('(');
    const params = [];
    if (!at(')')) {
      do params.push(expect('NAME', 'parameter name').value); while (match(','));
    }
    expect(')');
    const outerLoops = loops;
    loops = 0;
    functions++;
    const body = block();
    functions--;
    loops = outerLoops;
    return { kind: 'function', name, params, body, pos };
  }

  function simpleStatement(pos) {
    if (match('LET')) {
      const name = expect('NAME', 'variable name').value;
      expect('=');
      return { kind: 'let', name, value: expression(), pos };
    }
    if (match('PRINT')) {
      const values = [expression()];
      while (match(',')) values.push(expression());
      return { kind: 'print', values, pos };
    }
    if (match('BREAK')) {
      if (!loops) throw syntaxError(`'${WORD.BREAK}' ikkada kudaradu`, `'${WORD.BREAK}' only works inside a '${WORD.WHILE}' loop`, pos);
      return { kind: 'break', pos };
    }
    if (match('RETURN')) {
      if (!functions) throw syntaxError(`'${WORD.RETURN}' ikkada kudaradu`, `'${WORD.RETURN}' only works inside a '${WORD.FUNCTION}'`, pos);
      const value = at('NEWLINE', ';', '}', 'EOF') ? null : expression();
      return { kind: 'return', value, pos };
    }
    if (at('NAME') && tokens[current + 1].type === '=') {
      const name = next().value;
      next();
      return { kind: 'assign', name, value: expression(), pos };
    }
    return { kind: 'expression', value: expression(), pos };
  }

  function expression(level = 0) {
    if (level === BINARY_LEVELS.length) return unary();
    let left = expression(level + 1);
    while (at(...BINARY_LEVELS[level])) {
      const op = next();
      left = { kind: 'binary', op: op.type, left, right: expression(level + 1), pos: op };
    }
    return left;
  }

  function unary() {
    const op = match('!', '-');
    if (op) return { kind: 'unary', op: op.type, value: unary(), pos: op };
    let node = primary();
    while (at('(')) {
      const pos = next();
      const args = [];
      if (!at(')')) {
        do args.push(expression()); while (match(','));
      }
      expect(')');
      node = { kind: 'call', callee: node, args, pos };
    }
    return node;
  }

  function primary() {
    const token = peek();
    if (match('NUMBER', 'STRING')) return { kind: 'literal', value: token.value, pos: token };
    if (match('TRUE')) return { kind: 'literal', value: true, pos: token };
    if (match('FALSE')) return { kind: 'literal', value: false, pos: token };
    if (match('NAME')) return { kind: 'name', name: token.value, pos: token };
    if (match('(')) {
      const inner = expression();
      expect(')');
      return inner;
    }
    return expect('VALUE', 'value');
  }

  const program = [];
  for (skipBreaks(); !at('EOF'); skipBreaks()) {
    if (at('}')) fail("'}' ekkuva undi", "there is an extra '}'");
    program.push(statement());
  }
  return program;
}
