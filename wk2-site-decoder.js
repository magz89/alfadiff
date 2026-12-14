/* Offline read-only AlfaOBD WK2 BCM decoder. No vehicle connection or writes.
 * Expects a model-specific ruleset with [DID, bit, length, name, group,
 * array, choices, historical_lookup] extracted from user-provided diagnostic data.
 */
(function (root) {
  'use strict';
  const DID_LINE = /^62([0-9a-f]{4})([0-9a-f]*)$/i;
  const choicesCode = /^\s*(\d+)\s*:\s*(.*)$/;

  function isBackup(text) {
    const lines = String(text).replace(/^\uFEFF/, '').split(/\r?\n/).map(x => x.replace(/\s+/g, '')).filter(Boolean);
    return lines.length > 0 && lines.every(x => DID_LINE.test(x) && !(x.length % 2));
  }

  function parseBackup(text) {
    const lines = String(text).replace(/^\uFEFF/, '').split(/\r?\n/);
    const responses = new Map();
    lines.forEach((raw, i) => {
      const value = raw.replace(/\s+/g, '');
      if (!value) return;
      const match = DID_LINE.exec(value);
      if (!match || value.length % 2) throw new Error(`Invalid backup HEX at line ${i + 1}`);
      const did = match[1].toUpperCase();
      if (responses.has(did)) throw new Error(`Duplicate backup DID ${did} at line ${i + 1}`);
      responses.set(did, Uint8Array.from(value.match(/.{2}/g).map(x => parseInt(x, 16))));
    });
    if (!responses.size) throw new Error('No 62xxxx backup responses found');
    return responses;
  }

  function extractField(bytes, bit, length) {
    if (!bytes || bit < 0 || length < 1 || bit + length > bytes.length * 8) return null;
    const offset = bit % 8;
    // AlfaOBD's aligned 16-bit numeric fields use big-endian byte order.
    if (length > 8 && !offset && !(length % 8)) {
      let value = 0;
      for (let j = bit / 8; j < (bit + length) / 8; j++) value = value * 256 + bytes[j];
      return value;
    }
    // Bit positions within a byte are indexed LSB first.
    let value = 0;
    for (let j = 0; j < length; j++) {
      const pos = bit + j;
      value += ((bytes[pos >> 3] >> (pos % 8)) & 1) * 2 ** j;
    }
    return value;
  }

  function formatNumber(number) {
    if (!Number.isFinite(number)) return String(number);
    return String(Number(number.toFixed(5)));
  }

  function displayValue(v, array, choices, historical) {
    if (v === null) return '—';
    if (array === 'MY' && v >= 0 && v <= 99) return String(2000 + v);
    if (array && historical && Object.prototype.hasOwnProperty.call(historical, String(v))) return historical[String(v)];
    if (array === 'x') {
      const multiplier = Number(choices[0] || 1);
      const addend = Number(choices[1] || 0);
      const unit = String(choices[2] || '').trim();
      if (Number.isFinite(multiplier) && Number.isFinite(addend)) return formatNumber(v * multiplier + addend) + (unit ? ' ' + unit : '');
      return String(v);
    }
    if (array) return `${v} [${array} code]`;
    for (const entry of choices) {
      const matched = choicesCode.exec(entry || '');
      if (matched && Number(matched[1]) === v) return matched[2].trim();
    }
    if (choices[v]) return String(choices[v]).replace(/^\s*\d+\s*:\s*/, '').trim();
    return `${v} [unmapped]`;
  }

  function decodeBackup(text, dataset) {
    const responses = parseBackup(text);
    if (!dataset || !Array.isArray(dataset.fields) || !Array.isArray(dataset.dids) || !Array.isArray(dataset.groups) || !Array.isArray(dataset.arrays)) {
      throw new Error('WK2 decoder map is unavailable or invalid');
    }
    const entries = new Map();
    let incomplete = 0;
    for (const row of dataset.fields) {
      const [didIndex, bit, length, name, groupIndex, arrayIndex, choices, history] = row;
      const did = dataset.dids[didIndex];
      const section = dataset.groups[groupIndex];
      const value = extractField(responses.get(did), bit, length);
      if (value === null) { incomplete++; continue; }
      const output = displayValue(value, dataset.arrays[arrayIndex], choices || [], history);
      entries.set(`${section} / ${name}`, { section, label:name, value:output, numeric:value, did, bit, length });
    }
    return { vin:null, year:null, entries, count:entries.size, sections:dataset.groups,
      sourceType:'backup', didCount:responses.size, truncated:incomplete > 0,
      missingFields:incomplete, mapId:dataset.version || 'WK2 BCM map' };
  }

  root.WK2BCM = { isBackup, parseBackup, decodeBackup, extractField, displayValue };
})(typeof window === 'undefined' ? globalThis : window);