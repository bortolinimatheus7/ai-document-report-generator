'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { renderReport } = require('../src/index.js');

const template = '{{REQUEST_ID}} {{SUBJECT}} {{REFERENCE_DATE}} {{ITEMS}} {{TOTAL}}';
const sample = () => ({
  requestId: 'DEMO',
  subject: 'Synthetic',
  referenceDate: '2026-01-15',
  entries: [{ description: 'A', amount: 0.1 }, { description: 'B', amount: 0.2 }]
});

test('accurate total', () => assert.match(renderReport(sample(), template), /0\.30$/));
test('invalid calendar date rejected', () => {
  const data = sample();
  data.referenceDate = '2026-02-30';
  assert.throws(() => renderReport(data, template), /referenceDate/);
});
test('missing placeholder rejected', () =>
  assert.throws(() => renderReport(sample(), '{{REQUEST_ID}}'), /Missing placeholder/));
test('string amount rejected', () => {
  const data = sample();
  data.entries[0].amount = '0.1';
  assert.throws(() => renderReport(data, template), /Invalid entry/);
});
