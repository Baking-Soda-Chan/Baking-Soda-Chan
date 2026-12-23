import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createOceanState,
  interactAtPoint,
  spawnJellyfishBurst,
  stepOceanState,
} from './jellyfishOcean';

test('createOceanState initializes requested jellyfish count sorted by depth', () => {
  const ocean = createOceanState(1280, 720, 24, 99);
  assert.equal(ocean.jellyfish.length, 24);
  assert.equal(ocean.touchCount, 0);

  for (let i = 1; i < ocean.jellyfish.length; i += 1) {
    assert.ok(ocean.jellyfish[i].depth >= ocean.jellyfish[i - 1].depth);
  }
});

test('interactAtPoint hitting a jellyfish increments touchCount, excites it, and emits sparks', () => {
  const ocean = createOceanState(1000, 700, 10, 7);
  const target = ocean.jellyfish[ocean.jellyfish.length - 1];
  const initialCount = ocean.jellyfish.length;

  const result = interactAtPoint(ocean, target.x + 2, target.y + 2, 50, () => 0.5);

  assert.equal(result.hit, true);
  assert.equal(result.jellyfishId, target.id);
  assert.equal(result.spawned, false);
  assert.equal(ocean.touchCount, 1);
  assert.equal(ocean.jellyfish.length, initialCount);
  assert.equal(target.excited, 1);
  assert.ok(ocean.sparks.length >= 16);
  assert.equal(ocean.ripples.length, 1);
});

test('interactAtPoint on empty water spawns a new jellyfish up to cap', () => {
  const ocean = createOceanState(1200, 800, 1, 11);
  ocean.jellyfish[0].x = 50;
  ocean.jellyfish[0].y = 50;

  const result = interactAtPoint(ocean, 900, 600, 5, () => 0.4);
  assert.equal(result.hit, false);
  assert.equal(result.spawned, true);
  assert.equal(ocean.jellyfish.length, 2);
  assert.equal(ocean.ripples.length, 1);
});

test('spawnJellyfishBurst respects maxJellyfish cap', () => {
  const ocean = createOceanState(1000, 700, 48, 3);
  const added = spawnJellyfishBurst(ocean, 10, 50, () => 0.5);
  assert.equal(added, 2);
  assert.equal(ocean.jellyfish.length, 50);
});

test('stepOceanState advances movement, pulsePhase, and decays excitement cleanly', () => {
  const ocean = createOceanState(1000, 700, 6, 42);
  const first = ocean.jellyfish[0];
  first.excited = 1;
  const startX = first.x;
  const startY = first.y;
  const startPhase = first.pulsePhase;

  stepOceanState(ocean, 0.04, { active: false, down: false, x: 0, y: 0 }, () => 0.5);

  assert.notEqual(first.x, startX);
  assert.notEqual(first.y, startY);
  assert.ok(first.pulsePhase > startPhase);
  assert.ok(first.excited < 1);
});
