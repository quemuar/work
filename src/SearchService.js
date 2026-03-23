'use strict';

const FileLineReader = require('./FileLineReader');
const CsvParser = require('./CsvParser');
const AirportIndex = require('./AirportIndex');
const { StringKeyComparer, NumericKeyComparer } = require('./KeyComparers');

class SearchService {
  constructor(filePath, columnIndex, columnType) {
    this._reader = new FileLineReader(filePath);
    const parser = new CsvParser();
    const comparer = columnType === 'numeric'
      ? new NumericKeyComparer()
      : new StringKeyComparer();

    process.stderr.write('Построение индекса...\n');
    const t0 = Date.now();
    this._index = new AirportIndex(this._reader, parser, columnIndex, comparer);
    const elapsed = Date.now() - t0;
    process.stderr.write(`Индекс построен: ${this._index.size} строк за ${elapsed} мс\n`);
  }

  /**
   * @param {string} prefix
   * @returns {{ results: { key: string, line: string }[], elapsedMs: number }}
   */
  search(prefix) {
    const t0 = performance.now();
    const results = this._index.search(prefix);
    const elapsedMs = performance.now() - t0;
    return { results, elapsedMs };
  }

  close() {
    this._reader.close();
  }
}

module.exports = SearchService;
