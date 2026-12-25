import { MawaError, nameError, typeError } from './errors.js';
import { NOTHING, WORD } from './keywords.js';

const BREAK = Symbol('break');

class Scope {
  constructor(parent = null) {
    this.values = new Map();
    this.parent = parent;
  }
  find(name, pos) {
    for (let scope = this; scope; scope = scope.parent) {
      if (scope.values.has(name)) return scope.values;
    }
    throw nameError(name, pos);
  }
}

export function show(value) {
  if (value === null) return NOTHING;
  if (value === true) return WORD.TRUE;
  if (value === false) return WORD.FALSE;
  if (typeof value === 'object') return `<${WORD.FUNCTION} ${value.name}>`;
  return String(value);
}

function typeName(value) {
  if (value === null) return 'nothing';
  return { string: 'text', number: 'a number', boolean: `${WORD.TRUE}/${WORD.FALSE}` }[typeof value] ?? 'a function';
}

export class Interpreter {
  constructor({ print = console.log } = {}) {
    this.print = print;
    this.globals = new Scope();
  }

  // Runs a parsed program and returns the value of its last statement if that was an expression.
  run(program) {
    let last;
    for (const node of program) {
      last = node.kind === 'expression' ? this.evaluate(node.value, this.globals) : undefined;
      if (node.kind !== 'expression') this.execute(node, this.globals);
    }
    return last;
  }

  // Returns undefined normally, BREAK for a break, or { value } for a return.
  block(body, scope) {
    for (const node of body) {
      const signal = this.execute(node, scope);
      if (signal !== undefined) return signal;
    }
    return undefined;
  }

  execute(node, scope) {
    switch (node.kind) {
      case 'let':
        scope.values.set(node.name, this.evaluate(node.value, scope));
        return undefined;
      case 'assign': {
        const value = this.evaluate(node.value, scope);
        scope.find(node.name, node.pos).set(node.name, value);
        return undefined;
      }
      case 'print':
        this.print(node.values.map((v) => show(this.evaluate(v, scope))).join(' '));
        return undefined;
      case 'if':
        if (this.evaluate(node.condition, scope)) return this.block(node.then, new Scope(scope));
        return node.otherwise ? this.block(node.otherwise, new Scope(scope)) : undefined;
      case 'while':
        while (this.evaluate(node.condition, scope)) {
          const signal = this.block(node.body, new Scope(scope));
          if (signal === BREAK) break;
          if (signal !== undefined) return signal;
        }
        return undefined;
      case 'function':
        scope.values.set(node.name, { name: node.name, params: node.params, body: node.body, scope });
        return undefined;
      case 'break':
        return BREAK;
      case 'return':
        return { value: node.value ? this.evaluate(node.value, scope) : null };
      default:
        this.evaluate(node.value, scope);
        return undefined;
    }
  }

  evaluate(node, scope) {
    switch (node.kind) {
      case 'literal':
        return node.value;
      case 'name':
        return scope.find(node.name, node.pos).get(node.name);
      case 'unary': {
        const value = this.evaluate(node.value, scope);
        if (node.op === '!') return !value;
        if (typeof value !== 'number') throw typeError(`'-' needs a number, not ${typeName(value)}`, node.pos);
        return -value;
      }
      case 'binary':
        return this.binary(node, scope);
      default:
        return this.call(node, scope);
    }
  }

  binary({ op, left, right, pos }, scope) {
    const a = this.evaluate(left, scope);
    if (op === '&&') return a ? this.evaluate(right, scope) : a;
    if (op === '||') return a ? a : this.evaluate(right, scope);
    const b = this.evaluate(right, scope);
    if (op === '==') return a === b;
    if (op === '!=') return a !== b;
    if (op === '+' && (typeof a === 'string' || typeof b === 'string')) return show(a) + show(b);
    if (typeof a !== 'number' || typeof b !== 'number') {
      throw typeError(`'${op}' needs two numbers, not ${typeName(a)} and ${typeName(b)}`, pos);
    }
    if ((op === '/' || op === '%') && b === 0) {
      throw new MawaError('Orey mawa!', 'zero tho divide cheyyakudadu', 'you cannot divide by zero', pos);
    }
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return a / b;
      case '%': return a % b;
      case '<': return a < b;
      case '<=': return a <= b;
      case '>': return a > b;
      default: return a >= b;
    }
  }

  call(node, scope) {
    const fn = this.evaluate(node.callee, scope);
    if (fn === null || typeof fn !== 'object') throw typeError(`you can only call a function, not ${typeName(fn)}`, node.pos);
    const args = node.args.map((arg) => this.evaluate(arg, scope));
    if (args.length !== fn.params.length) {
      throw typeError(`'${fn.name}' needs ${fn.params.length} value(s) but got ${args.length}`, node.pos);
    }
    const local = new Scope(fn.scope);
    fn.params.forEach((param, i) => local.values.set(param, args[i]));
    try {
      const signal = this.block(fn.body, local);
      return signal ? signal.value : null;
    } catch (error) {
      // JavaScript ran out of stack, so the Mawa program is calling functions too deeply.
      if (!(error instanceof RangeError)) throw error;
      throw new MawaError('Inka chaalu mawa!', `'${fn.name}' aagatledu`, `'${fn.name}' keeps calling itself too many times`, node.pos);
    }
  }
}
