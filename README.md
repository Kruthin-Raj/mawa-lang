<h1 align="center">MawaLang</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/mawalang"><img src="https://img.shields.io/npm/v/mawalang" alt="npm version"></a>
</p>

**A small programming language with Telugu meme keywords, built from scratch in JavaScript.**
Create a variable with `mawa`, loop with `thaggedele`, and stop with `chaalu`.

**[Get it on npm](https://www.npmjs.com/package/mawalang)**

| The program | What it prints |
| --- | --- |
| <pre>mawa score = 0<br><br>thaggedele score &lt; 3 {<br>  okavela score == 1 {<br>    cheppu "Idhi kadha kavalsindi!"<br>  } lekapothe {<br>    cheppu score<br>  }<br>  score = score + 1<br>}</pre> | <pre>0<br>Idhi kadha kavalsindi!<br>2</pre> |

## At a glance

| | |
| --- | --- |
| **Type** | Interpreted programming language |
| **Platform** | Anything that runs Node.js 18 or newer |
| **Language** | JavaScript, about 540 lines |
| **Libraries** | None |
| **Tests** | 12, run with `npm test` |
| **Status** | Version 0.1.0, released on npm, December 2026 |

## Features

- Variables, `if` / `else`, loops and `break`
- Functions that can call themselves and remember the variables around them
- Error messages in Telugu with a plain English hint, pointing at the exact spot
- A prompt that remembers your variables and accepts blocks over several lines
- Variable names in Telugu script: `mawa పేరు = "Ravi"`
- Can be used from your own JavaScript code

## How it works

- **Lexer.** Reads the source code and splits it into tokens: words, numbers, text and symbols. Each token keeps its line and column.
- **Parser.** A recursive-descent parser turns the tokens into a syntax tree, and decides which operators go first.
- **Interpreter.** Walks the tree and runs it directly. Every block and function call gets its own scope, linked to the one around it.
- **Errors.** Because every token knows its position, a mistake can be shown with the line and a `^` under it.
- **Prompt.** When a block is not finished, it waits for more lines instead of showing an error.
- **One place for all the words.** Change a word in `src/keywords.js`, and the language changes with it.

| Where | What is in it |
| --- | --- |
| `src/keywords.js` | All the words of the language |
| `src/lexer.js` | Source code to tokens |
| `src/parser.js` | Tokens to syntax tree |
| `src/interpreter.js` | Runs the syntax tree |
| `src/errors.js` | The error messages |
| `src/repl.js` | The prompt |
| `bin/mawa.js` | The `mawa` command |
| `examples/` | Example programs, including FizzBuzz |

## Install and run

```
npm install -g mawalang
```

Then type one of these:

| Type | You get |
| --- | --- |
| `mawa hello.mawa` | Runs the file |
| `mawa` | The prompt. Type `chaalu` to leave |
| `mawa --version` | The version |
| `mawa --help` | The list of commands |

To work on the language itself:

```
git clone https://github.com/Kruthin-Raj/mawa-lang.git
cd mawa-lang
npm test
```

## Language guide

### Words

| Word | Meaning | Example |
|---|---|---|
| `mawa` | create a variable | `mawa x = 5` |
| `okavela` | if | `okavela x > 3 { ... }` |
| `lekapothe` | else | `lekapothe { ... }` or `lekapothe okavela x > 1 { ... }` |
| `thaggedele` | while | `thaggedele x > 0 { ... }` |
| `chaalu` | break | `chaalu` |
| `cheppu` | print | `cheppu "x is", x` |
| `pani` | function | `pani add(a, b) { ... }` |
| `icchey` | return | `icchey a + b` |
| `nijam` / `abaddam` | true / false | `mawa ready = nijam` |
| `emledu` | how "no value" is printed | |

- **Operators:** `+ - * / %`, `== != < <= > >=`, `&& || !`
- **Comments:** `#` or `//`
- **Changing a variable:** `x = x + 1`, without `mawa`
- **Joining text:** `"Namaste " + name`
- **Counts as false in a condition:** `abaddam`, `0`, `""` and no value

### Examples

**Recursion**

```
pani factorial(n) {
  okavela n <= 1 { icchey 1 }
  icchey n * factorial(n - 1)
}

cheppu "5 factorial =", factorial(5)
```

**Functions remember the variables around them**

```
pani counter() {
  mawa n = 0
  pani up() {
    n = n + 1
    icchey n
  }
  icchey up
}

mawa next = counter()
next()
cheppu next()
```

This prints `2`.

### When something goes wrong

```
Evadra nuvvu? Line 2: 'scor' evaro naaku teliyadu
  2 | cheppu scor
    |        ^
  ('scor' has not been created yet)
```

| Message | Kind of mistake |
|---|---|
| `Enti mawa idi?` | The code is not written correctly |
| `Evadra nuvvu?` | The variable does not exist |
| `Adi kudaradu mawa!` | The wrong kind of value, such as text minus a number |
| `Orey mawa!` | Dividing by zero |
| `Inka chaalu mawa!` | A function that never stops calling itself |

### Use it from JavaScript

```js
import { run } from 'mawalang';

const lines = [];
run('cheppu "Namaste", 2 + 3', { print: (line) => lines.push(line) });
console.log(lines); // [ 'Namaste 5' ]
```

### Good to know

- A line break ends a statement. Use `;` to put two on one line.
- A variable created inside a block cannot be used outside it.
- Lists, objects, a `for` loop and reading input are not included yet.

## License

MIT
