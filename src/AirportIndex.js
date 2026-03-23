'use strict';

class IndexEntry {
  constructor(key, offset) {
    this.key = key;
    this.offset = offset;
  }
}

class AirportIndex {
  constructor(reader, parser, columnIndex, comparer) {
    this._reader = reader;
    this._parser = parser;
    this._columnIndex = columnIndex;
    this._comparer = comparer;
    this._entries = [];
    this._buildIndex();
  }

  _buildIndex() {
    for (const { line, offset } of this._reader.readLinesWithOffset()) {
      if (line.trim() === '') continue;
      
      let columns;
      try {
        columns = this._parser.parseLine(line);
      } catch (err) {
        continue;
      }
      
      if (this._columnIndex >= columns.length) continue;
      
      const key = columns[this._columnIndex];
      if (key === undefined || key === null || key.trim() === '') continue;
      
      this._entries.push(new IndexEntry(key, offset));
    }
    
    this._entries.sort((a, b) => this._comparer.compare(a.key, b.key));
  }

  search(prefix) {
    if (!prefix || prefix.length === 0) return [];
    
    const startIdx = this._binarySearchLeft(prefix);
    if (startIdx === -1) return [];
    
    const matches = [];
    for (let i = startIdx; i < this._entries.length; i++) {
      if (this._comparer.comparePrefix(this._entries[i].key, prefix) === 0) {
        matches.push(this._entries[i]);
      } else {
        break;
      }
    }
    
    return matches.map(entry => ({
      key: entry.key,
      line: this._reader.readLineAtOffset(entry.offset),
    }));
  }
  
  _binarySearchLeft(prefix) {
    let lo = 0, hi = this._entries.length;
    
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (this._comparer.comparePrefix(this._entries[mid].key, prefix) < 0) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }

    if (lo < this._entries.length && 
        this._comparer.comparePrefix(this._entries[lo].key, prefix) === 0) {
      return lo;
    }
    return -1;
  }

  get size() {
    return this._entries.length;
  }
}

module.exports = AirportIndex;