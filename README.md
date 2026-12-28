# MawaLang

**A small programming language with Telugu meme keywords.**

[![npm](https://img.shields.io/npm/v/mawalang)](https://www.npmjs.com/package/mawalang)

```
mawa score = 0

thaggedele score < 3 {
  okavela score == 1 {
    cheppu "Idhi kadha kavalsindi!"
  } lekapothe {
    cheppu score
  }
  score = score + 1
}
```

```
0
Idhi kadha kavalsindi!
2
```

## Install

Needs [Node.js](https://nodejs.org) 18 or newer.

```
npm install -g mawalang
```

| Command | What it does |
|---|---|
| `mawa hello.mawa` | Run a file |
| `mawa` | Open the prompt |
| `mawa --version` | Show the version |
| `mawa --help` | Show the commands |

## Features

- Variables, `if` / `else`, loops and `break`
- Functions with recursion and closures
- Error messages in Telugu with a plain English hint, pointing at the exact spot
- A prompt that remembers your variables and accepts blocks over several lines
- Variable names can be in Telugu script: `mawa పేరు = "Ravi"`
- No dependencies

## Words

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

## Examples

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

This prints `2`. There are more programs in [`examples`](examples), including FizzBuzz.

## When something goes wrong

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

## Use it from JavaScript

```js
import { run } from 'mawalang';

const lines = [];
run('cheppu "Namaste", 2 + 3', { print: (line) => lines.push(line) });
console.log(lines); // [ 'Namaste 5' ]
```

## How it works

```
source code  →  lexer  →  tokens  →  parser  →  syntax tree  →  interpreter  →  output
```

| File | What is in it |
|---|---|
| `src/keywords.js` | All the words of the language |
| `src/lexer.js` | Splits the source code into tokens |
| `src/parser.js` | Recursive-descent parser that builds the syntax tree |
| `src/interpreter.js` | Walks the tree and runs it, with nested scopes |
| `src/errors.js` | The error messages |
| `src/repl.js` | The prompt |
| `bin/mawa.js` | The `mawa` command |

## Development

```
git clone https://github.com/Kruthin-Raj/mawa-lang.git
cd mawa-lang
npm test
```

To change a word of the language, edit `src/keywords.js`.

## Not included yet

Lists, objects, a `for` loop and reading input from the user.

## License

MIT
