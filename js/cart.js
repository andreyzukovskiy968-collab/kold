/* KØLD — cart logic (pure functions). Browser: window.KOLD.cart · Node: module.exports */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'kold.cart.v1';

  function itemKey(item) {
    return item.id + '|' + item.size + '|' + item.color;
  }

  function addItem(items, item) {
    var key = itemKey(item);
    var qty = item.qty || 1;
    var found = false;
    var next = items.map(function (line) {
      if (itemKey(line) !== key) return line;
      found = true;
      return Object.assign({}, line, { qty: line.qty + qty });
    });
    if (!found) next.push({ id: item.id, size: item.size, color: item.color, qty: qty });
    return next;
  }

  function removeItem(items, key) {
    return items.filter(function (line) { return itemKey(line) !== key; });
  }

  function setQty(items, key, qty) {
    if (qty <= 0) return removeItem(items, key);
    return items.map(function (line) {
      return itemKey(line) === key ? Object.assign({}, line, { qty: qty }) : line;
    });
  }

  function count(items) {
    return items.reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function total(items, products) {
    return items.reduce(function (sum, line) {
      var product = products.find(function (p) { return p.id === line.id; });
      return product ? sum + product.price * line.qty : sum;
    }, 0);
  }

  function prune(items, products) {
    return items.filter(function (line) {
      return products.some(function (p) { return p.id === line.id; });
    });
  }

  function isValidLine(line) {
    return !!line && typeof line.id === 'string' && typeof line.size === 'string' &&
      typeof line.color === 'string' && typeof line.qty === 'number' && line.qty > 0;
  }

  function load(storage) {
    try {
      var parsed = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter(isValidLine) : [];
    } catch (e) {
      return [];
    }
  }

  function save(storage, items) {
    try { storage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (e) { /* storage full/blocked */ }
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY, itemKey: itemKey, addItem: addItem, removeItem: removeItem,
    setQty: setQty, count: count, total: total, prune: prune, load: load, save: save,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KOLD = root.KOLD || {}; root.KOLD.cart = api; }
})(typeof window !== 'undefined' ? window : this);
