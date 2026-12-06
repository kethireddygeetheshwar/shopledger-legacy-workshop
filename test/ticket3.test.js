var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var seed = require('../data/db.json');
function fixture() { return JSON.parse(JSON.stringify(seed)); }

['DRY-001', 'SPC-001'].forEach(function (sku) {
  test(sku + ': last sellable unit succeeds without consuming reserved stock', function () {
    var db = fixture();
    var p = db.products.find(function (p) { return p.sku === sku; });
    var reserved = p.reserved;
    var items = [{ id: p.id, qty: 1 }];
    assert.equal(inventory.getSellableStock(p), 1);
    assert.equal(inventory.check(db.products, items).ok, true);
    inventory.reserve(db.products, items);
    assert.equal(inventory.getSellableStock(p), 0);
    assert.equal(p.stock, reserved);
    assert.equal(p.reserved, reserved);
    assert.equal(inventory.check(db.products, items).ok, false);
  });
  test(sku + ': excess quantity is rejected', function () {
    var db = fixture();
    var p = db.products.find(function (p) { return p.sku === sku; });
    assert.equal(inventory.check(db.products, [{ id: p.id, qty: 2 }]).ok, false);
  });
});

test('order 1007 cancellation restores all items, preserves reservations and reverses khata once', function () {
  var db = fixture();
  var order = orders.get(db, 1007);
  assert.equal(order.status, 'pending');
  var before = fixture();
  var customer = db.customers.find(function (c) { return c.id === order.customerId; });
  var billed = customer.totalBilled;
  assert.equal(orders.cancel(db, 1007, 'Regression check').ok, true);
  order.items.forEach(function (item) {
    var p = inventory.find(db.products, item.id);
    var old = inventory.find(before.products, item.id);
    assert.equal(p.stock, old.stock + item.qty);
    assert.equal(p.reserved, old.reserved);
  });
  db.products.forEach(function (p) {
    if (!order.items.some(function (item) { return item.id === p.id; })) {
      assert.deepEqual(p, inventory.find(before.products, p.id));
    }
  });
  assert.equal(order.status, 'cancelled');
  assert.equal(order.cancelReason, 'Regression check');
  assert.equal(order.cancelledAt, dates.today());
  assert.equal(customer.totalBilled, Math.max(0, Math.round((billed - order.total + 1e-9) * 100) / 100));
  var cancelled = JSON.stringify(db);
  assert.equal(orders.cancel(db, 1007, 'Retry').ok, false);
  assert.equal(JSON.stringify(db), cancelled);
});

test('unknown order cancellation leaves database unchanged', function () {
  var db = fixture();
  var before = JSON.stringify(db);
  assert.deepEqual(orders.cancel(db, -1), { ok: false, error: 'Order not found' });
  assert.equal(JSON.stringify(db), before);
});

test('reserve and release round trip preserves reserved units', function () {
  var products = [{ id: 1, stock: 8, reserved: 3 }];
  var items = [{ id: 1, qty: 2 }];
  inventory.reserve(products, items);
  assert.equal(products[0].stock, 6);
  inventory.release(products, items);
  assert.deepEqual(products, [{ id: 1, stock: 8, reserved: 3 }]);
});
