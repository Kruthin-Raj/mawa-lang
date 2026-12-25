// Every MawaLang word lives here. Change the left side to change the language.
export const KEYWORDS = {
  mawa: 'LET',
  okavela: 'IF',
  lekapothe: 'ELSE',
  thaggedele: 'WHILE',
  cheppu: 'PRINT',
  pani: 'FUNCTION',
  icchey: 'RETURN',
  chaalu: 'BREAK',
  nijam: 'TRUE',
  abaddam: 'FALSE',
};

// Reverse lookup, e.g. WORD.TRUE -> 'nijam'
export const WORD = Object.fromEntries(
  Object.entries(KEYWORDS).map(([word, type]) => [type, word]),
);

// How "no value" is printed ("there is nothing").
export const NOTHING = 'emledu';
