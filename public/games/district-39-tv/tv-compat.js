// Some packaged TV web engines support the game syntax but lack these methods.
// Install in each affected document, including arcade frames, before game startup.
(() => {
  'use strict';
  function add(target, name, value) {
    if (typeof target[name] !== 'function') {
      Object.defineProperty(target, name, {value, writable:true, configurable:true});
    }
  }
  function at(index) {
    const length = this.length;
    let n = Math.trunc(+index) || 0;
    if (n < 0) n += length;
    return n < 0 || n >= length ? undefined : this[n];
  }
  add(Array.prototype, 'at', at);
  add(Object, 'hasOwn', function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  });
  add(Array.prototype, 'findLastIndex', function findLastIndex(predicate) {
    if (typeof predicate !== 'function') throw new TypeError('Expected a function');
    for (let i = this.length - 1; i >= 0; --i) {
      if (predicate.call(arguments[1], this[i], i, this)) return i;
    }
    return -1;
  });
})();
