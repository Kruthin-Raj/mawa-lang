import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { run, MawaError } from '../src/index.js';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const cli = (args, input) => spawnSync(process.execPath, [path('bin/mawa.js'), ...args], { encoding: 'utf8', input });

function output(source) {
  const lines = [];
  run(source, { print: (line) => lines.push(line) });
  return lines;
}
const fails = (source, title, line) =>
  assert.throws(() => output(source), (e) => e instanceof MawaError && e.title === title && e.line === line);

test('operators and precedence', () => {
  assert.deepEqual(output('cheppu 2 + 3 * 4, (2 + 3) * 4, 10 - 3 - 2, -2 * 3, 7 % 4'), ['14 20 5 -6 3']);
  assert.deepEqual(output('cheppu 1 < 2 && !abaddam, 1 == "1", abaddam || "ok"'), ['nijam abaddam ok']);
  assert.deepEqual(output('cheppu "a" + 1 + nijam'), ['a1nijam']);
});

test('short circuit skips the right side', () => {
  assert.deepEqual(output('cheppu abaddam && nope, nijam || nope'), ['abaddam nijam']);
});

test('if, else if and else, with else on its own line', () => {
  const source = (n) => `mawa n = ${n}\nokavela n == 1 { cheppu "one" }\nlekapothe okavela n == 2 { cheppu "two" }\nlekapothe { cheppu "many" }`;
  assert.deepEqual([1, 2, 3].flatMap((n) => output(source(n))), ['one', 'two', 'many']);
});

test('break leaves only the inner loop', () => {
  assert.deepEqual(output(`
    mawa i = 0
    thaggedele i < 2 {
      thaggedele nijam { chaalu }
      cheppu i
      i = i + 1
    }`), ['0', '1']);
});

test('return from inside a loop, and no return value', () => {
  assert.deepEqual(output('pani f() { thaggedele nijam { icchey 7 } }\npani g() { icchey }\ncheppu f(), g()'), ['7 emledu']);
});

test('functions remember the variables around them', () => {
  assert.deepEqual(output(`
    pani counter() {
      mawa n = 0
      pani up() { n = n + 1; icchey n }
      icchey up
    }
    mawa c = counter()
    c()
    cheppu c()`), ['2']);
});

test('block variables do not leak', () => {
  assert.deepEqual(output('mawa x = 1\nokavela nijam { mawa x = 2 }\ncheppu x'), ['1']);
  fails('okavela nijam { mawa y = 2 }\ncheppu y', 'Evadra nuvvu?', 2);
});

test('a line break ends a statement, but not after an operator or inside brackets', () => {
  assert.deepEqual(output('mawa a = 1\n-a\ncheppu a +\n 1, (a\n + 2)'), ['2 3']);
});

test('Telugu script, comments, escapes, Windows line endings and BOM', () => {
  assert.deepEqual(output('\ufeffmawa పేరు = "మావ" # note\r\ncheppu పేరు // note\r\ncheppu "a\\"b"\r\n'), ['మావ', 'a"b']);
});

test('errors point at the right line', () => {
  fails('mawa a = 1\ncheppu b', 'Evadra nuvvu?', 2);
  fails('b = 1', 'Evadra nuvvu?', 1);
  fails('okavela nijam {\ncheppu 1', 'Enti mawa idi?', 2);
  fails('cheppu 1 }', 'Enti mawa idi?', 1);
  fails('cheppu 1 2', 'Enti mawa idi?', 1);
  fails('mawa = 1', 'Enti mawa idi?', 1);
  fails('cheppu "abc', 'Enti mawa idi?', 1);
  fails('mawa 2x = 1', 'Enti mawa idi?', 1);
  fails('chaalu', 'Enti mawa idi?', 1);
  fails('icchey 1', 'Enti mawa idi?', 1);
  fails('thaggedele nijam { pani f() { chaalu } }', 'Enti mawa idi?', 1);
  fails('cheppu 1 - "a"', 'Adi kudaradu mawa!', 1);
  fails('mawa x = 1\nx()', 'Adi kudaradu mawa!', 2);
  fails('pani f(a) {}\nf()', 'Adi kudaradu mawa!', 2);
  fails('cheppu 1 / 0', 'Orey mawa!', 1);
  fails('pani f() { icchey 1 + (2 * f()) }\nf()', 'Inka chaalu mawa!', 1);
});

test('command line runs files and reports failures', () => {
  assert.equal(cli([path('examples/hello.mawa')]).stdout, '0\nIdhi kadha kavalsindi!\n2\n');
  assert.equal(cli([path('examples/functions.mawa')]).stdout, '5 factorial = 120\nFirst factorial above 1000 is for 7\n');
  assert.match(cli([path('examples/fizzbuzz.mawa')]).stdout, /14\nMawa Thaggedele!\n$/);
  assert.equal(cli(['missing.mawa']).status, 1);
});

test('prompt keeps variables, accepts blocks and survives errors', () => {
  const { stdout, status } = cli([], 'mawa x = 5\nokavela x == 5 {\ncheppu "yes"\n}\noops\nx + 1\nchaalu\n');
  assert.equal(status, 0);
  assert.match(stdout, /yes[\s\S]*Evadra nuvvu\?[\s\S]*6\n[\s\S]*Malli kaluddam/);
});
