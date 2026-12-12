import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_TESTS } from '../constants/tests';
import {
  applyFlapImpulse,
  buildGameQuestionPool,
  checkGateCollision,
  checkPlayerEnemyCollision,
  checkPlayerOutOfBounds,
  createEnemyEntity,
  createInitialPlayer,
  createNonOverlappingEnemy,
  drawNextGameQuestion,
  getDifficultyPhase,
  isBirdWingsDown,
  resolveEnemyOverlaps,
  stepEnemies,
  stepPlayerPhysics,
} from './gameEngine';
import { BIO_FLY_QUESTION_BANK } from './gameQuestions';
import { extractPlayableUnits } from './gameTypes';

test('difficulty phases unlock enemies in the exact requested order with rising speed', () => {
  const p1 = getDifficultyPhase(0);
  const p2 = getDifficultyPhase(3);
  const p3 = getDifficultyPhase(7);
  const p4 = getDifficultyPhase(12);
  const p4Late = getDifficultyPhase(25);

  assert.equal(p1.level, 1);
  assert.deepEqual(p1.allowedEnemies, ['bird']);

  assert.equal(p2.level, 2);
  assert.deepEqual(p2.allowedEnemies, ['bird', 'virus']);

  assert.equal(p3.level, 3);
  assert.deepEqual(p3.allowedEnemies, ['bird', 'virus', 'flatBar']);

  assert.equal(p4.level, 4);
  assert.deepEqual(p4.allowedEnemies, ['bird', 'virus', 'flatBar', 'gas']);

  assert.ok(p2.scrollSpeed > p1.scrollSpeed);
  assert.ok(p3.scrollSpeed > p2.scrollSpeed);
  assert.ok(p4.scrollSpeed > p3.scrollSpeed);
  assert.ok(p4Late.scrollSpeed > p4.scrollSpeed);
  assert.ok(p4Late.spawnIntervalSec <= p4.spawnIntervalSec);
});

test('enemy motion policies: large stationary virus, vertical flatBar, and smaller gas cloud', () => {
  const bird = createEnemyEntity(1, 'bird', 1000, 640, () => 0.5);
  const virus = createEnemyEntity(2, 'virus', 1000, 640, () => 0.5);
  const flatBar = createEnemyEntity(3, 'flatBar', 1000, 640, () => 0.5);
  const gas = createEnemyEntity(4, 'gas', 1000, 640, () => 0.5);

  // Virus is large and stationary relative to world scroll
  assert.ok(virus.width > bird.width * 1.25);
  assert.equal(virus.oscAmp, 0);
  assert.equal(virus.speedMultiplier, 1);

  // Flat bar oscillates vertically up and down without charging toward player
  assert.ok(flatBar.oscAmp >= 50);
  assert.equal(flatBar.speedMultiplier, 1);

  // Gas creature is smaller than the bird and matches flying role
  assert.ok(gas.width < bird.width);
  assert.ok(gas.height < bird.height);

  // Step enemies and confirm virus keeps exact Y while flatBar moves vertically
  const stepped1 = stepEnemies([virus, flatBar], 240, 0.05, 0.4, 640);
  const stepped2 = stepEnemies([virus, flatBar], 240, 0.05, 1.3, 640);
  assert.equal(stepped1[0].y, virus.baseY);
  assert.equal(stepped2[0].y, virus.baseY);
  assert.notEqual(stepped1[1].y, stepped2[1].y);
});

test('bird wing animation beats in a steady, unhurried rhythm', () => {
  let downCount = 0;
  const samples = 100;
  for (let i = 0; i < samples; i++) {
    if (isBirdWingsDown((i / samples) * 1.24, 0)) {
      downCount += 1;
    }
  }
  const flapFraction = downCount / samples;
  assert.ok(flapFraction >= 0.45 && flapFraction <= 0.55, `Unexpected flap ratio: ${flapFraction}`);
});

test('player physics survives opening second without input and responds smoothly to flap', () => {
  let player = createInitialPlayer(640, 1024);
  for (let i = 0; i < 60; i++) {
    player = stepPlayerPhysics(player, 1 / 60, i / 60);
    assert.equal(checkPlayerOutOfBounds(player, 640), false);
  }

  const boosted = applyFlapImpulse(player);
  assert.ok(boosted.vy < 0);
  assert.ok(boosted.flapBoostTimer > 0);
});

test('collision detection detects enemy overlap, gate traversal, and respects invulnerability', () => {
  const player = {
    ...createInitialPlayer(640, 1024),
    x: 200,
    y: 300,
    invulnTimer: 0,
  };
  const enemy = {
    ...createEnemyEntity(10, 'virus', 1024, 640, () => 0.5),
    x: 210,
    y: 305,
  };
  assert.equal(checkPlayerEnemyCollision(player, enemy), true);
  assert.equal(
    checkPlayerEnemyCollision({ ...player, invulnTimer: 0.5 }, enemy),
    false
  );

  const gate = { id: 99, x: 205, width: 34, triggered: false, cleared: false };
  assert.equal(checkGateCollision(player, gate), true);
  assert.equal(checkGateCollision(player, { ...gate, cleared: true }), false);

  const bird = { ...createEnemyEntity(11, 'bird', 1024, 640, () => 0.5), x: 200, y: 300 };
  assert.ok(bird.hitboxRadiusX >= bird.width * 0.45);
  assert.equal(
    checkPlayerEnemyCollision({ ...player, x: 200 + bird.hitboxRadiusX + player.radius * 0.9, y: 300 }, bird),
    true
  );
});

test('enemies never overlap at spawn or during movement', () => {
  const existing = [createEnemyEntity(1, 'virus', 1024, 640, () => 0.5)];
  const spawned = createNonOverlappingEnemy(2, 'bird', 1024, 640, existing, () => 0.5);
  const reqDxSpawn = (existing[0].width + spawned.width) * 0.5 + 14;
  const reqDySpawn = (existing[0].height + spawned.height) * 0.5 + 14;
  assert.ok(
    Math.abs(existing[0].x - spawned.x) >= reqDxSpawn ||
      Math.abs(existing[0].y - spawned.y) >= reqDySpawn,
    'Spawned enemy overlapped an existing enemy'
  );

  const virus = { ...createEnemyEntity(3, 'virus', 1024, 640, () => 0.5), x: 500, y: 320, baseY: 320 };
  const gas = { ...createEnemyEntity(4, 'gas', 1024, 640, () => 0.5), x: 505, y: 322, baseY: 322 };
  const separated = resolveEnemyOverlaps([virus, gas], 640);
  const reqDx = (separated[0].width + separated[1].width) * 0.5 + 15;
  const reqDy = (separated[0].height + separated[1].height) * 0.5 + 15;
  assert.ok(
    Math.abs(separated[0].x - separated[1].x) >= reqDx ||
      Math.abs(separated[0].y - separated[1].y) >= reqDy,
    'Active enemies remained overlapping after separation pass'
  );
});

test('buildGameQuestionPool provides large, fact-checked pools per topic with zero slide references', () => {
  const knochenPool = buildGameQuestionPool(CURATED_TESTS, 'anatomie-knochen-1', () => 0.35);
  const bindePool = buildGameQuestionPool(CURATED_TESTS, 'anatomie-bindegewebe-2', () => 0.35);
  const vascularPool = buildGameQuestionPool(CURATED_TESTS, 'anatomie-gefaesssystem-3', () => 0.35);
  const allPool = buildGameQuestionPool(CURATED_TESTS, 'all', () => 0.35);

  assert.ok(knochenPool.length >= 45, `Expected >=45 Knochen questions, got ${knochenPool.length}`);
  assert.ok(bindePool.length >= 45, `Expected >=45 Bindegewebe questions, got ${bindePool.length}`);
  assert.ok(vascularPool.length >= 45, `Expected >=45 Gefäßsystem questions, got ${vascularPool.length}`);
  assert.equal(
    allPool.length,
    knochenPool.length + bindePool.length + vascularPool.length
  );

  const forbiddenSlidePattern = /\b(folie|folien|abb\.|abbildung|powerpoint|diagramm)\b/i;
  const globalPromptSet = new Set<string>();

  for (const q of allPool) {
    assert.equal(q.options.length, 4, `Expected 4 options for ${q.id}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.ok(q.explanation.trim().length > 15, `Missing explanation for ${q.id}`);

    const promptKey = q.prompt.trim().toLowerCase();
    assert.ok(!globalPromptSet.has(promptKey), `Duplicate prompt detected: ${q.prompt}`);
    globalPromptSet.add(promptKey);

    assert.equal(
      forbiddenSlidePattern.test(q.prompt),
      false,
      `Slide reference leaked into prompt (${q.id}): ${q.prompt}`
    );
    assert.equal(
      forbiddenSlidePattern.test(q.explanation),
      false,
      `Slide reference leaked into explanation (${q.id}): ${q.explanation}`
    );

    const uniqueOptions = new Set(q.options.map((opt) => opt.trim().toLowerCase()));
    assert.equal(uniqueOptions.size, 4, `Duplicate or empty option in ${q.id}`);
    for (const opt of q.options) {
      assert.equal(
        forbiddenSlidePattern.test(opt),
        false,
        `Slide reference leaked into option (${q.id}): ${opt}`
      );
    }
  }

  for (const q of knochenPool) {
    assert.equal(q.unitId, 'anatomie-knochen-1');
    assert.equal(q.unitLabel, 'Anatomie · Knochen');
  }
  for (const q of bindePool) {
    assert.equal(q.unitId, 'anatomie-bindegewebe-2');
    assert.equal(q.unitLabel, 'Anatomie · Bindegewebe');
  }
  for (const q of vascularPool) {
    assert.equal(q.unitId, 'anatomie-gefaesssystem-3');
    assert.equal(q.unitLabel, 'Anatomie · Gefäßsystem');
  }
});

test('option shuffling preserves the exact correct answer across RNG seeds and supports endless reshuffle', () => {
  let seed = 1337;
  const deterministicRng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const poolA = buildGameQuestionPool(CURATED_TESTS, 'anatomie-knochen-1', deterministicRng);
  const byId = new Map(poolA.map((q) => [q.id, q]));

  // Verify every shuffled question preserves the exact original correct answer text
  for (const rawSeed of BIO_FLY_QUESTION_BANK['anatomie-knochen-1']) {
    const built = byId.get(rawSeed.id);
    assert.ok(built, `Missing question ${rawSeed.id}`);
    assert.equal(built.options[built.correctIndex], rawSeed.options[rawSeed.correctIndex]);
  }

  // Verify endless drawing covers all 45 unique questions before starting a freshly shuffled cycle
  let cursorState: {
    questionPool: typeof poolA;
    questionCursor: number;
    lastQuestionId?: string;
  } = {
    questionPool: poolA,
    questionCursor: 0,
    lastQuestionId: undefined,
  };

  const firstCycleIds = new Set<string>();
  for (let i = 0; i < poolA.length; i++) {
    const draw = drawNextGameQuestion(cursorState, CURATED_TESTS, 'anatomie-knochen-1', deterministicRng);
    firstCycleIds.add(draw.question.id);
    cursorState = {
      questionPool: draw.questionPool,
      questionCursor: draw.questionCursor,
      lastQuestionId: draw.lastQuestionId,
    };
  }
  assert.equal(firstCycleIds.size, poolA.length);

  // Next draw triggers fresh cycle and avoids repeating the boundary question immediately
  const prevLastId = cursorState.lastQuestionId;
  const wrapDraw = drawNextGameQuestion(cursorState, CURATED_TESTS, 'anatomie-knochen-1', deterministicRng);
  assert.equal(wrapDraw.questionCursor, 1);
  assert.notEqual(wrapDraw.question.id, prevLastId);

  // Playable unit metadata reports real 45-question counts
  const playable = extractPlayableUnits(CURATED_TESTS);
  assert.equal(playable.length, 3);
  for (const unit of playable) {
    assert.equal(unit.questionCount, 45);
  }
});
