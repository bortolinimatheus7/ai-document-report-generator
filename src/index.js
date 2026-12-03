'use strict';

const fs = require('node:fs');
const path = require('node:path');

function validateInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Expected input object');
  }
  for (const field of ['requestId', 'subject', 'referenceDate']) {
    if (typeof input[field] !== 'string' || !input[field].trim() || input[field].length > 120) {
      throw new Error('Invalid ' + field);
    }
  }
  const date = input.referenceDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date + 'T00:00:00Z')) ||
      new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) !== date) {
    throw new Error('Invalid referenceDate');
  }
  if (!Array.isArray(input.entries) || !input.entries.length || input.entries.length > 100) {
    throw new Error('Invalid entries');
  }
  for (const entry of input.entries) {
    if (!entry || typeof entry.description !== 'string' || !entry.description.trim() ||
        entry.description.length > 120 || typeof entry.amount !== 'number' ||
        !Number.isFinite(entry.amount) || entry.amount < 0 ||
        !Number.isSafeInteger(Math.round(entry.amount * 100)) ||
        Math.abs(entry.amount * 100 - Math.round(entry.amount * 100)) > 1e-7) {
      throw new Error('Invalid entry');
    }
  }
  return input;
}

function renderReport(input, template) {
  validateInput(input);
  if (typeof template !== 'string') throw new Error('Invalid template');
  const cents = input.entries.reduce((sum, entry) => sum + Math.round(entry.amount * 100), 0);
  if (!Number.isSafeInteger(cents)) throw new Error('Total out of range');
  const fields = {
    REQUEST_ID: input.requestId,
    SUBJECT: input.subject,
    REFERENCE_DATE: input.referenceDate,
    ITEMS: input.entries.map((entry, i) =>
      (i + 1) + '. ' + entry.description.replace(/[\r\n]+/g, ' ') + ': ' + entry.amount.toFixed(2)
    ).join(' | '),
    TOTAL: (cents / 100).toFixed(2)
  };
  for (const key of Object.keys(fields)) {
    if (!template.includes('{{' + key + '}}')) throw new Error('Missing placeholder ' + key);
  }
  return template.replace(/{{([A-Z_]+)}}/g, (_, key) => {
    if (!Object.prototype.hasOwnProperty.call(fields, key)) throw new Error('Unknown placeholder ' + key);
    return String(fields[key]).replace(/[\r\n]+/g, ' ');
  });
}

function main() {
  const root = path.resolve(__dirname, '..');
  const input = JSON.parse(fs.readFileSync(path.join(root, 'examples', 'input.json'), 'utf8'));
  const template = fs.readFileSync(path.join(root, 'templates', 'report.txt'), 'utf8');
  const report = renderReport(input, template);
  fs.mkdirSync(path.join(root, 'output'), { recursive: true });
  fs.writeFileSync(path.join(root, 'output', 'demo-report.txt'), report, 'utf8');
  console.log('Created output/demo-report.txt');
}

if (require.main === module) main();
module.exports = { validateInput, renderReport };
