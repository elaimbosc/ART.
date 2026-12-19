import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LINES,
  createLetterSchedule,
  easeOutCubic,
  getLetterProgress,
  isScheduleComplete,
  shuffle,
} from '../animation.js';

test('le texte source contient 30 lettres et signes à animer', () => {
  const count = LINES.reduce(
    (total, line) =>
      total + [...line].filter((character) => character !== ' ').length,
    0,
  );

  assert.equal(count, 30);
});

test('le canvas est bien en 1080 × 1920, soit un ratio 9:16', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const canvas = html.match(/<canvas[\s\S]*?>/)[0];
  const width = Number(canvas.match(/width="(\d+)"/)[1]);
  const height = Number(canvas.match(/height="(\d+)"/)[1]);

  assert.deepEqual([width, height], [1080, 1920]);
  assert.equal(width * 16, height * 9);
});

test('shuffle conserve tous les éléments sans modifier la source', () => {
  const items = Array.from({ length: 30 }, (_, index) => index);
  const original = [...items];
  const shuffled = shuffle(items, () => 0);

  assert.deepEqual(items, original);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), original);
  assert.notDeepEqual(shuffled, original);
});

test('createLetterSchedule programme chaque lettre une seule fois', () => {
  const letters = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const values = [0.1, 0.8, 0.3, 0.6, 0.4, 0.9, 0.2, 0.7];
  let index = 0;
  const random = () => values[index++ % values.length];
  const schedule = createLetterSchedule(letters, {
    random,
    stagger: 100,
    jitter: 50,
  });

  assert.equal(schedule.length, letters.length);
  assert.deepEqual(
    new Set(schedule.map((letter) => letter.id)),
    new Set(letters.map((letter) => letter.id)),
  );

  schedule.forEach((letter) => {
    assert.ok(Number.isFinite(letter.start));
    assert.ok(letter.start >= 0);
    assert.ok(Math.abs(letter.rotation) <= 0.06);
  });
});

test('getLetterProgress borne la progression entre 0 et 1', () => {
  const letter = { start: 200 };

  assert.equal(getLetterProgress(letter, 199, 400), 0);
  assert.equal(getLetterProgress(letter, 400, 400), 0.5);
  assert.equal(getLetterProgress(letter, 600, 400), 1);
  assert.equal(getLetterProgress(letter, 700, 400), 1);
  assert.equal(getLetterProgress(letter, 199, 0), 0);
  assert.equal(getLetterProgress(letter, 200, 0), 1);
});

test('easeOutCubic commence à 0, finit à 1 et accélère au départ', () => {
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.ok(easeOutCubic(0.5) > 0.5);
});

test('isScheduleComplete attend la fin de la dernière lettre', () => {
  const schedule = [{ start: 100 }, { start: 300 }];

  assert.equal(isScheduleComplete(schedule, 0, 400), false);
  assert.equal(isScheduleComplete(schedule, 699, 400), false);
  assert.equal(isScheduleComplete(schedule, 700, 400), true);
});
