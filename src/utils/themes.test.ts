import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_THEME_ID,
  FOLIO_THEMES,
  getChartPalette,
  resolveThemeId,
} from './themes.ts';

test('FOLIO_THEMES exposes all 11 curated editorial themes', () => {
  assert.equal(FOLIO_THEMES.length, 11);
  const ids = FOLIO_THEMES.map((t) => t.id);
  assert.deepEqual(ids, [
    'lavender-press',
    'newsprint',
    'night-edition',
    'gazette-mono',
    'swiss-poster',
    'forest-ochre',
    'riso-pastel',
    'oxford-ledger',
    'blueprint-cyanotype',
    'midnight-cobalt',
    'okabe-ito',
  ]);
});

test('resolveThemeId validates known theme IDs and falls back safely', () => {
  assert.equal(resolveThemeId('night-edition'), 'night-edition');
  assert.equal(resolveThemeId('swiss-poster'), 'swiss-poster');
  assert.equal(resolveThemeId('oxford-ledger'), 'oxford-ledger');
  assert.equal(resolveThemeId('midnight-cobalt'), 'midnight-cobalt');
  assert.equal(resolveThemeId('okabe-ito'), 'okabe-ito');
  assert.equal(resolveThemeId('unknown-theme'), DEFAULT_THEME_ID);
  assert.equal(resolveThemeId(null), DEFAULT_THEME_ID);
  assert.equal(resolveThemeId(undefined), DEFAULT_THEME_ID);
});

test('getChartPalette returns matching dark and light palettes', () => {
  const night = getChartPalette('night-edition');
  assert.equal(night.isDark, true);
  assert.equal(night.paper, '#121318');
  assert.equal(night.band, '#F2B84B');

  const midnight = getChartPalette('midnight-cobalt');
  assert.equal(midnight.isDark, true);
  assert.equal(midnight.paper, '#0D1117');
  assert.equal(midnight.band, '#38BDF8');

  const lavender = getChartPalette('lavender-press');
  assert.equal(lavender.isDark, false);
  assert.equal(lavender.paper, '#E8E6EF');
  assert.equal(lavender.band, '#6C50F6');

  const okabe = getChartPalette('okabe-ito');
  assert.equal(okabe.isDark, false);
  assert.equal(okabe.band, '#005A8D');
});
