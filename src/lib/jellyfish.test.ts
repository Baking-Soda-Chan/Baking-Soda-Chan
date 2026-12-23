import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildJellyfishSvg,
  calculateContributionStats,
  clampSwimDuration,
  cycleContributionLevel,
  generateDeterministicWeeks,
  JELLYFISH_PALETTES,
  sanitizeUsername,
} from './jellyfish';

test('buildJellyfishSvg preserves exact geometry and Kana Red palette from generate_jellyfish.py', () => {
  const weeks = generateDeterministicWeeks('Baking-Soda-Chan', 'balanced', 0, 52);
  const svg = buildJellyfishSvg(weeks, { paletteId: 'kana-red', swimDurationSec: 16 });

  const expectedWidth = 20 * 2 + 52 * 15;
  const expectedHeight = 20 * 2 + 7 * 15;

  assert.match(svg, new RegExp(`width="${expectedWidth}" height="${expectedHeight}"`));
  assert.match(svg, /fill="#0d1117"/);
  assert.match(svg, /id="bellGrad"/);
  assert.match(svg, /filter="url\(#glow\)"/);
  assert.match(svg, /dur="16s"/);
  assert.match(svg, /stop-color="#ffccd5"/);
  assert.match(svg, /stop-color="#e63946"/);
});

test('buildJellyfishSvg applies alternate palettes and clamped swim speed', () => {
  const weeks = generateDeterministicWeeks('Baking-Soda-Chan', 'balanced', 0, 10);
  const svg = buildJellyfishSvg(weeks, { paletteId: 'fpga-amber', swimDurationSec: 99 });

  assert.match(svg, /dur="28s"/);
  assert.match(svg, new RegExp(JELLYFISH_PALETTES['fpga-amber'].bellStops[0]));
});

test('generateDeterministicWeeks is deterministic per username and varies across users', () => {
  const first = generateDeterministicWeeks('Baking-Soda-Chan', 'balanced', 0);
  const second = generateDeterministicWeeks('Baking-Soda-Chan', 'balanced', 0);
  const other = generateDeterministicWeeks('torvalds', 'balanced', 0);

  assert.equal(first.length, 52);
  assert.equal(first[0].contributionDays.length, 7);
  assert.deepEqual(first, second);
  assert.notDeepEqual(first, other);
});

test('calculateContributionStats computes active days and streaks accurately', () => {
  const stats = calculateContributionStats([
    {
      contributionDays: [
        { contributionLevel: 'NONE', count: 0 },
        { contributionLevel: 'FIRST_QUARTILE', count: 2 },
        { contributionLevel: 'SECOND_QUARTILE', count: 5 },
        { contributionLevel: 'NONE', count: 0 },
        { contributionLevel: 'THIRD_QUARTILE', count: 9 },
        { contributionLevel: 'FOURTH_QUARTILE', count: 14 },
        { contributionLevel: 'FIRST_QUARTILE', count: 2 },
      ],
    },
  ]);

  assert.equal(stats.totalDays, 7);
  assert.equal(stats.activeDays, 5);
  assert.equal(stats.totalEstimatedCommits, 32);
  assert.equal(stats.longestStreak, 3);
  assert.equal(stats.currentStreak, 3);
  assert.equal(stats.levelCounts.FOURTH_QUARTILE, 1);
});

test('cycleContributionLevel rotates through all five contribution quartiles', () => {
  assert.equal(cycleContributionLevel('NONE'), 'FIRST_QUARTILE');
  assert.equal(cycleContributionLevel('FIRST_QUARTILE'), 'SECOND_QUARTILE');
  assert.equal(cycleContributionLevel('SECOND_QUARTILE'), 'THIRD_QUARTILE');
  assert.equal(cycleContributionLevel('THIRD_QUARTILE'), 'FOURTH_QUARTILE');
  assert.equal(cycleContributionLevel('FOURTH_QUARTILE'), 'NONE');
});

test('sanitizeUsername and clampSwimDuration enforce safe boundaries', () => {
  assert.equal(sanitizeUsername(' @Baking-Soda-Chan! '), 'Baking-Soda-Chan');
  assert.equal(sanitizeUsername('   '), 'Baking-Soda-Chan');
  assert.equal(clampSwimDuration(2), 8);
  assert.equal(clampSwimDuration(45), 28);
  assert.equal(clampSwimDuration(Number.NaN), 16);
});
