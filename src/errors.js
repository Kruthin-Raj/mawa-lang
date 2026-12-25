export class MawaError extends Error {
  // title: the meme line; message: what happened; hint: plain English
  constructor(title, message, hint, pos, { incomplete = false } = {}) {
    super(message);
    this.name = 'MawaError';
    this.title = title;
    this.hint = hint;
    this.line = pos.line;
    this.col = pos.col;
    this.incomplete = incomplete; // true when more input could fix it (used by the prompt)
  }

  format(source) {
    const out = [`${this.title} Line ${this.line}: ${this.message}`];
    const text = source.split(/\r?\n/)[this.line - 1];
    if (text !== undefined) {
      const gutter = String(this.line);
      const pad = text.slice(0, this.col - 1).replace(/[^\t]/g, ' ');
      out.push(`  ${gutter} | ${text}`, `  ${' '.repeat(gutter.length)} | ${pad}^`);
    }
    out.push(`  (${this.hint})`);
    return out.join('\n');
  }
}

export const syntaxError = (message, hint, pos, options) =>
  new MawaError('Enti mawa idi?', message, hint, pos, options);
export const nameError = (name, pos) =>
  new MawaError('Evadra nuvvu?', `'${name}' evaro naaku teliyadu`, `'${name}' has not been created yet`, pos);
export const typeError = (hint, pos) =>
  new MawaError('Adi kudaradu mawa!', 'ila cheyyalem', hint, pos);
