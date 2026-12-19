export const LINES = Object.freeze([
  'YOU DO ART',
  'BECAUSE',
  'YOU LOVE',
  'TO DO',
  'ART.',
]);

export const APPEAR_DURATION = 480;

export function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

export function easeOutCubic(value) {
  const progress = clamp01(value);
  return 1 - (1 - progress) ** 3;
}

export function shuffle(items, random = Math.random) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }

  return shuffled;
}

export function createLetterSchedule(
  letters,
  { random = Math.random, stagger = 110, jitter = 75 } = {},
) {
  return shuffle(letters, random).map((letter, index) => ({
    ...letter,
    start: index * stagger + random() * jitter,
    rotation: (random() - 0.5) * 0.12,
  }));
}

export function getLetterProgress(letter, elapsed, duration = APPEAR_DURATION) {
  if (duration <= 0) {
    return elapsed >= letter.start ? 1 : 0;
  }

  return clamp01((elapsed - letter.start) / duration);
}

export function isScheduleComplete(
  schedule,
  elapsed,
  duration = APPEAR_DURATION,
) {
  return schedule.every(
    (letter) => getLetterProgress(letter, elapsed, duration) === 1,
  );
}
