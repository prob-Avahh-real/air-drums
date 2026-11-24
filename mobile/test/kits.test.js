const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');

const PADS = [
  { id: 'kick', label: '底鼓' },
  { id: 'snare', label: '军鼓' },
  { id: 'hihat', label: '踩镲' },
  { id: 'tom', label: '通鼓' },
  { id: 'crash', label: '吊镲' },
  { id: 'ride', label: '叮叮镲' },
];

const KITS = [
  { id: 'rock', label: '摇滚' },
  { id: 'jazz', label: '爵士' },
  { id: 'electro', label: '电子' },
  { id: 'latin', label: '拉丁' },
];

function wrap(i, n) {
  return ((i % n) + n) % n;
}

describe('air-drums kits', () => {
  it('has six standard pads', () => {
    assert.equal(PADS.length, 6);
    assert.equal(PADS[0].id, 'kick');
    assert.equal(PADS[1].id, 'snare');
  });

  it('has four kit styles', () => {
    assert.deepEqual(
      KITS.map((k) => k.id),
      ['rock', 'jazz', 'electro', 'latin']
    );
  });

  it('wrap cycles pad index', () => {
    assert.equal(wrap(-1, 6), 5);
    assert.equal(wrap(6, 6), 0);
  });
});

describe('project scaffold', () => {
  it('protocol file exists with ring and cane gestures', () => {
    const p = path.join(__dirname, '..', '..', 'protocol', 'air-drums.json');
    assert.ok(fs.existsSync(p));
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    assert.ok(data.gestures.ring);
    assert.ok(data.gestures.cane);
    assert.equal(data.gestures.cane.swing.action, 'hit');
    assert.equal(data.gestures.cane.tap.action, 'hit_kick');
    assert.equal(data.pads.length, 6);
  });
});
