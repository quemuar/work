'use strict';

class IKeyComparer {
  compare(a, b) { 
    throw new Error('Not implemented'); 
  }
  comparePrefix(a, prefix) { 
    throw new Error('Not implemented'); 
  }
}

class StringKeyComparer extends IKeyComparer {
  compare(a, b) {
    const al = a.toLowerCase();
    const bl = b.toLowerCase();
    if (al < bl) return -1;
    if (al > bl) return 1;
    return 0;
  }

  comparePrefix(a, prefix) {
    const al = a.toLowerCase();
    const pl = prefix.toLowerCase();
    return al.startsWith(pl) ? 0 : (al < pl ? -1 : 1);
  }
}

class NumericKeyComparer extends IKeyComparer {
  _parse(s) {
    const n = parseFloat(s);
    return isNaN(n) ? -Infinity : n;
  }

  compare(a, b) {
    return this._parse(a) - this._parse(b);
  }

  comparePrefix(a, prefix) {
    const al = a.toLowerCase();
    const pl = prefix.toLowerCase();
    return al.startsWith(pl) ? 0 : (al < pl ? -1 : 1);
  }
}

module.exports = { IKeyComparer, StringKeyComparer, NumericKeyComparer };