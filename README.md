# MawaLang

A small programming language with Telugu meme keywords.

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

## Install

Needs [Node.js](https://nodejs.org) 18 or newer.

```
npm install -g mawalang
mawa hello.mawa     run a file
mawa                open the prompt
```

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

- **Operators:** `+ - * / %`, `== != < <= > >=`, `&& || !`
- **Comments:** `#` or `//`
- **Changing a variable:** `x = x + 1`, without `mawa`
- **Counts as false in a condition:** `abaddam`, `0`, `""` and no value

## Development

`npm test` runs the tests. All the words are in `src/keywords.js`.
