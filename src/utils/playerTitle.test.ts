import test from 'node:test';
import assert from 'node:assert/strict';
import { GLOW_STYLES, TITLE_PRESETS } from '../constants/subjects';
import {
  ROYAL_RUBY_GLOW_ID,
  formatPlayerTitleDisplayText,
  isCustomCrestTitleStyle,
  isValidGlowStyle,
  normalizeTitleGlow,
} from './playerTitle';

test('GLOW_STYLES and TITLE_PRESETS include the custom winged ruby crest and KLASSENSPRECHER preset', () => {
  const royalStyle = GLOW_STYLES.find((g) => g.id === ROYAL_RUBY_GLOW_ID);
  assert.ok(royalStyle, 'Expected glow-royal-ruby in GLOW_STYLES');

  const preset = TITLE_PRESETS.find((p) => p.text === 'KLASSENSPRECHER');
  assert.ok(preset, 'Expected KLASSENSPRECHER preset in TITLE_PRESETS');
  assert.equal(preset.glow, ROYAL_RUBY_GLOW_ID);
});

test('isValidGlowStyle and normalizeTitleGlow validate glow styles and guard empty titles', () => {
  assert.equal(isValidGlowStyle('glow-royal-ruby'), true);
  assert.equal(isValidGlowStyle('glow-cyber'), true);
  assert.equal(isValidGlowStyle('glow-unknown'), false);

  assert.equal(normalizeTitleGlow('glow-royal-ruby', 'KLASSENSPRECHER'), 'glow-royal-ruby');
  assert.equal(normalizeTitleGlow('glow-royal-ruby', '   '), '');
  assert.equal(normalizeTitleGlow('invalid', 'Bio-Star'), 'glow-cyber');
  assert.equal(normalizeTitleGlow('', 'Bio-Star'), 'glow-cyber');
});

test('isCustomCrestTitleStyle detects winged ruby crest and formatPlayerTitleDisplayText bounds length', () => {
  assert.equal(isCustomCrestTitleStyle('glow-royal-ruby'), true);
  assert.equal(isCustomCrestTitleStyle('glow-vip'), false);
  assert.equal(isCustomCrestTitleStyle(''), false);

  assert.equal(formatPlayerTitleDisplayText('  KLASSENSPRECHER  '), 'KLASSENSPRECHER');
  assert.equal(formatPlayerTitleDisplayText('A'.repeat(45)).length, 32);
});
