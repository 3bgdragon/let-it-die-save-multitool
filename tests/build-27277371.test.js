'use strict';
// Opt-in. Supply a clean DB copy, never a game directory or a save.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { createHash } = require('node:crypto');
const model = require('../fighter-model');
const bag = require('../fighter-bag');
const source = process.env.LID_SAVE_BUILD27277371_DB;
const stock = 'b380309e72f12f63909053a99cee53b06a1ef80326eae16f6012714ff15c1700';
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const types = ['BAL', 'BRE', 'COL', 'DEF', 'LUK', 'SHT', 'SKI', 'TEC'];

test('27277371 fighter maxima and all bag upgrades can be undone in reverse order', { skip: !source }, t => {
  assert.equal(hash(source), stock, 'Use a clean build-27277371 DB snapshot');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lid-save-27277371-'));
  t.after(() => {
    assert.equal(path.dirname(dir), path.resolve(os.tmpdir()));
    assert.ok(path.basename(dir).startsWith('lid-save-27277371-'));
    fs.rmSync(dir, { recursive: true, force: true });
    assert.equal(hash(source), stock);
  });
  const file = path.join(dir, 'masters.db');
  fs.copyFileSync(source, file, fs.constants.COPYFILE_EXCL);
  // Redirect the tool's normal backup folder to this isolated test directory.
  const entry = path.resolve(__dirname, '../lid-kc.js');
  const context = vm.createContext({ require: createRequire(entry), module: { exports: {} },
    __dirname: dir, Buffer, console, process });
  vm.runInContext(fs.readFileSync(entry, 'utf8'), context);
  const api = context.module.exports;
  api.setMasterDatabaseOverride(file);
  const placeholder = path.join(dir, 'unused.sav');
  const initial = api.getFighterLimitStatus(placeholder);
  assert.equal(initial.statMaxLevel, 45);
  assert.equal(initial.expMaxLevel, 280);
  const expanded = api.expandFighterLimits(placeholder);
  assert.equal(expanded.addedStatusRows, 40);
  assert.equal(expanded.addedExpRows, 220);
  assert.equal(hash(expanded.backupPath), stock);
  assert.equal(api.expandFighterLimits(placeholder).changed, false);

  // The fixture copy is discarded at the end. Keep only the fighter backup.
  const deps = { isGameRunning: () => false, backup: bytes => {
    const target = path.join(dir, 'last-bag-backup.db');
    fs.writeFileSync(target, bytes);
    return target;
  } };
  for (const type of types) {
    const fighter = { type, grade: 6, stats: {} };
    const before = model.buildFighterMaximum(file, fighter);
    const result = bag.setExpansion(file, type, true, deps);
    assert.equal(result.maximum, result.originalMaximum + 50);
    assert.equal(bag.setExpansion(file, type, true, deps).changed, false);
    const max = model.buildFighterMaximum(file, fighter);
    assert.deepEqual(max, before);
    for (const key of ['hp', 'str', 'dex', 'vit', 'stm', 'luk']) assert.equal(max[key], 50);
    const state = model.validateFighterStatUpdates(file, fighter, max);
    assert.equal(state.slots, 9);
    assert.equal(state.bag, result.maximum);
    if (type === 'BAL') assert.equal(api.calculateFighterTotalLevel(max), 311);
  }
  const active = hash(file);
  assert.throws(() => api.restoreFighterLimits(placeholder, expanded.backupPath), /restore refused/);
  assert.equal(hash(file), active);
  for (const type of types) assert.equal(bag.setExpansion(file, type, false, deps).extra, 0);
  api.restoreFighterLimits(placeholder, expanded.backupPath);
  assert.equal(hash(file), stock);
});
