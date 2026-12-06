var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function product(stock, reserved) {
  return { id: 11, sku: 'SPC-001', name: 'Chilli Powder', hsn: '0904', price: 220, stock: stock, reserved: reserved };
}

// Match the persisted item shape constructed by routes/orders.js.
function line(p, qty) {
  return { id: p.id, sku: p.sku, name: p.name, hsn: p.hsn, price: p.price, qty: qty };
}

function snapshot(p) { return { stock: p.stock, reserved: p.reserved }; }

[[1, 0], [4, 3]].forEach(function (levels) {
  [1, 2, 0].forEach(function (qty) {
    test('CURRENT BEHAVIOUR: stock ' + levels[0] + ', reserved ' + levels[1] + ', qty ' + qty, function () {
      var p = product(levels[0], levels[1]);
      var before = snapshot(p);
      assert.equal(inventory.getSellableStock(p), 1);
      var result = inventory.check([p], [line(p, qty)]);
      assert.equal(result.ok, qty <= 1);
      if (qty === 2) assert.equal(result.msg, 'Chilli Powder is out of stock (1 sellable available)');
      assert.deepEqual(snapshot(p), before);
    });
  });
});

test('CURRENT BEHAVIOUR: reserve then pending cancellation restores physical stock', function (t) {
  var p = product(4, 3);
  var items = [line(p, 1)];
  var order = { id: 1007, status: 'pending', paymentMode: 'cash', items: items };
  var db = { products: [p], orders: [order], customers: [] };
  var before = snapshot(p);
  inventory.reserve(db.products, items);
  var afterReserve = snapshot(p);
  assert.equal(orders.cancel(db, 1007, 'Characterization').ok, true);
  var afterCancel = snapshot(p);
  t.diagnostic(JSON.stringify({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }));
  assert.deepEqual(before, { stock: 4, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 3 });
  assert.deepEqual(afterCancel, { stock: 4, reserved: 3 });
  assert.equal(order.status, 'cancelled');
  assert.equal(order.cancelReason, 'Characterization');
  assert.match(order.cancelledAt, /^\d{2}\/\d{2}\/\d{4}$/);
  assert.equal(orders.cancel(db, 1007).ok, false);
  assert.deepEqual(snapshot(p), afterCancel);
});

test('REGRESSION: buy exactly sellable stock and restore it exactly once', function () {
  [product(1, 0), product(4, 3)].forEach(function (p) {
    var original = snapshot(p);
    var items = [line(p, 1)];
    assert.equal(inventory.check([p], items).ok, true);
    assert.equal(inventory.check([p], [line(p, 2)]).ok, false);
    inventory.reserve([p], items);
    assert.equal(inventory.check([p], items).ok, false);
    var db = { products: [p], orders: [{ id: 1007, status: 'pending', paymentMode: 'cash', items: items }] };
    assert.equal(orders.cancel(db, 1007).ok, true);
    assert.deepEqual(snapshot(p), original);
    assert.equal(orders.cancel(db, 1007).ok, false);
    assert.deepEqual(snapshot(p), original);
  });
});

test('REGRESSION: cancellation restores previously deducted route-shaped items', function () {
  var p = product(4, 3);
  var items = [line(p, 1)];
  inventory.reserve([p], items);
  var db = { products: [p], orders: [{ id: 1007, status: 'pending', paymentMode: 'cash', items: items }] };
  assert.equal(orders.cancel(db, 1007).ok, true);
  assert.deepEqual(snapshot(p), { stock: 4, reserved: 3 });
  assert.equal(orders.cancel(db, 1007).ok, false);
  assert.deepEqual(snapshot(p), { stock: 4, reserved: 3 });
});
