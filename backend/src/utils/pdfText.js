// PDFKit draws every line from left to right. These functions also handle Urdu and other
// right-to-left text, alone or mixed with English words.

const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;

// These letters are all in the font, so most texts need no closer look.
const ALWAYS_PRINTABLE = /^[\x20-\x7e\s]*$/;
const segmenter = new Intl.Segmenter();

// Puts "?" where the current font has no picture for a character, such as an emoji.
export const replaceMissingCharacters = (doc, text) => {
  if (ALWAYS_PRINTABLE.test(text)) return text;

  // PDFKit has no public method for this question.
  const { font } = doc._font;
  const isPrintable = (character) =>
    /^[\s\u200c\u200d]$/u.test(character) || font.hasGlyphForCodePoint(character.codePointAt(0));

  // An emoji can consist of several code points, but should become one "?".
  return Array.from(segmenter.segment(text), ({ segment }) =>
    [...segment].every(isPrintable) ? segment : '?'
  ).join('');
};

// Splits text into lines of words that fit the width.
const wrapWords = (doc, text, width) => {
  const words = text
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((word) => {
      // A single word that is wider than a line is cut into pieces.
      const wordWidth = doc.widthOfString(word);
      if (wordWidth <= width) return word;
      const size = Math.max(1, Math.floor((word.length * width) / wordWidth) - 2);
      return word.match(new RegExp(`.{1,${size}}`, 'gu'));
    });

  const space = doc.widthOfString(' ');
  const lines = [];
  let left = 0;
  for (const word of words) {
    const wordWidth = doc.widthOfString(word);
    if (wordWidth > left) {
      lines.push([]);
      left = width;
    }
    lines.at(-1).push({ word, width: wordWidth, isRtl: RTL.test(word) });
    left -= wordWidth + space;
  }
  return lines;
};

// Puts the words of a line in the order in which they appear on paper, from left to right.
const toVisualOrder = (line, isRtlText) => {
  // Neighbouring words of the same direction form a run.
  const runs = [];
  for (const entry of line) {
    if (runs.at(-1)?.[0].isRtl === entry.isRtl) runs.at(-1).push(entry);
    else runs.push([entry]);
  }
  const ordered = runs.map((run) => (run[0].isRtl ? run.toReversed() : run));
  return (isRtlText ? ordered.toReversed() : ordered).flat();
};

export const getTextHeight = (doc, text, width) =>
  RTL.test(text)
    ? wrapWords(doc, text, width).length * doc.currentLineHeight(true)
    : doc.heightOfString(text, { width });

// Works like doc.text(text, x, y, options): afterwards doc.y is below the text.
export const drawText = (doc, text, x, y, options) => {
  if (!RTL.test(text)) {
    doc.text(text, x, y, options);
    return;
  }

  // The first letter decides the direction of the whole text.
  const isRtlText = RTL.test(text.match(/\p{L}/u)?.[0]);
  const space = doc.widthOfString(' ');
  let lineY = y;
  for (const line of wrapWords(doc, text, options.width)) {
    let wordX = x;
    for (const { word, width } of toVisualOrder(line, isRtlText)) {
      doc.text(word, wordX, lineY, { lineBreak: false });
      wordX += width + space;
    }
    lineY += doc.currentLineHeight(true);
  }
  doc.x = x;
  doc.y = lineY;
};
