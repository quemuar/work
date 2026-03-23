'use strict';

const fs = require('fs');
const { StringDecoder } = require('string_decoder');

class FileLineReader {
  constructor(filePath) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Файл не найден: ${filePath}`);
    }
    this._fd = fs.openSync(filePath, 'r');
    this._fileSize = fs.fstatSync(this._fd).size;
  }

  /**
   * @yields {{ line: string, offset: number }}
   */
  *readLinesWithOffset() {
    const CHUNK = 64 * 1024;
    const buf = Buffer.allocUnsafe(CHUNK);
    const decoder = new StringDecoder('utf8');

    let fileOffset = 0;
    let lineByteStart = 0;
    let leftover = '';

    while (fileOffset < this._fileSize) {
      const bytesRead = fs.readSync(this._fd, buf, 0, CHUNK, fileOffset);
      if (bytesRead === 0) break;

      const decoded = decoder.write(buf.slice(0, bytesRead));
      const chunk = leftover + decoded;
      let start = 0;

      for (let i = 0; i < chunk.length; i++) {
        if (chunk[i] === '\n') {
          const rawLine = chunk.slice(start, i);
          const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
          yield { line, offset: lineByteStart };
          lineByteStart += Buffer.byteLength(rawLine + '\n', 'utf8');
          start = i + 1;
        }
      }

      leftover = chunk.slice(start);
      fileOffset += bytesRead;
    }

    const finalChunk = leftover + decoder.end();
    if (finalChunk.length > 0) {
      const line = finalChunk.endsWith('\r') ? finalChunk.slice(0, -1) : finalChunk;
      yield { line, offset: lineByteStart };
    }
  }

  /**
   * @param {number} offset
   * @returns {string}
   */
  readLineAtOffset(offset) {
    const MAX_LINE = 4096;
    const buf = Buffer.allocUnsafe(MAX_LINE);
    const bytesRead = fs.readSync(this._fd, buf, 0, MAX_LINE, offset);
    const text = buf.slice(0, bytesRead).toString('utf8');
    const nlIdx = text.indexOf('\n');
    const raw = nlIdx === -1 ? text : text.slice(0, nlIdx);
    return raw.endsWith('\r') ? raw.slice(0, -1) : raw;
  }

  close() {
    try { fs.closeSync(this._fd); } catch (_) {}
  }
}

module.exports = FileLineReader;
