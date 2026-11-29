'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');

test('invoice GST uses the same HSN slab rate and totals as order pricing', function () {
  var item = { id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 1 };

  var orderTotals = pricing.computeTotals([item], '');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: '' });

  assert.equal(orderTotals.tax, 5);
  assert.equal(orderTotals.total, 105);
  assert.equal(invoiceFigures.tax, orderTotals.tax);
  assert.equal(invoiceFigures.total, orderTotals.total);
  assert.equal(invoiceFigures.rows[0].gstPercent, 5);
});

test('invoice uses shared GST rate resolution for decimal GST values', function () {
  var item = { id: 2, name: 'Ghee', hsn: '0405', price: 100, qty: 1, gstRate: 0.12 };

  var orderTotals = pricing.computeTotals([item], '');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: '' });

  assert.equal(orderTotals.tax, 12);
  assert.equal(orderTotals.total, 112);
  assert.equal(invoiceFigures.tax, orderTotals.tax);
  assert.equal(invoiceFigures.total, orderTotals.total);
  assert.equal(invoiceFigures.rows[0].gstPercent, 12);
});

test('invoice applies coupon before calculating GST, matching order pricing', function () {
  var item = { id: 3, name: 'Rice', hsn: '1006', price: 400, qty: 1 };

  var orderTotals = pricing.computeTotals([item], 'FLAT50');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: 'FLAT50' });

  assert.equal(orderTotals.subtotal, 400);
  assert.equal(orderTotals.discount, 50);
  assert.equal(orderTotals.tax, 17.5);
  assert.equal(orderTotals.total, 367.5);
  assert.equal(invoiceFigures.subtotal, 400);
  assert.equal(invoiceFigures.discount, orderTotals.discount);
  assert.equal(invoiceFigures.tax, orderTotals.tax);
  assert.equal(invoiceFigures.total, orderTotals.total);
});

test('invoice GST and total match order pricing for mixed HSN slabs and a coupon', function () {
  var items = [
    { id: 4, name: 'Rice', hsn: '1006', price: 500, qty: 1 },
    { id: 5, name: 'Tea', hsn: '0902', price: 500, qty: 1 }
  ];

  var orderTotals = pricing.computeTotals(items, 'WELCOME');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: items, coupon: 'WELCOME' });

  assert.equal(invoiceFigures.tax, orderTotals.tax);
  assert.equal(invoiceFigures.cgst, orderTotals.cgst);
  assert.equal(invoiceFigures.sgst, orderTotals.sgst);
  assert.equal(invoiceFigures.total, orderTotals.total);
});
