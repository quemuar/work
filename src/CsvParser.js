'use strict';

class CsvParser {
  /**
   * @param {string} line
   * @returns {string[]}
   */
  parseLine(line) {
    const result = [];
    let inQuotes = false;
    let field = '';
    let i = 0;

    while (i < line.length) {
      const ch = line[i];

      if (ch === '"') {
        if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = !inQuotes;
          i++;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(field);
        field = '';
        i++;
      } else {
        field += ch;
        i++;
      }
    }

    result.push(field);
    return result;
  }
}

module.exports = CsvParser;
