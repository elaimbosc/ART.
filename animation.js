export const LINES = Object.freeze([
  'YOU DO ART',
  'BECAUSE',
  'YOU LOVE',
  'TO DO',
  'ART.',
]);

export const APPEAR_DURATION = 420;
export const FONT_SIZE = 220;
export const TRACKING_EM = -0.03;
export const WORD_SPACING_EM = 0.08;
export const VERTICAL_SCALE = 1.18;
export const MARGIN_X = 72;
export const MARGIN_TOP = 220;
export const MARGIN_BOTTOM = 190;

const CAP_HEIGHT_RATIO = 0.72;

export function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

export function easeOutQuart(value) {
  const progress = clamp01(value);
  return 1 - (1 - progress) ** 4;
}

export function shuffle(items, random = Math.random) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }

  return shuffled;
}

export function getTrackedOffset(line, characterIndex, fontSize, measure) {
  const prefix = line.slice(0, characterIndex);
  const spaces = [...prefix].filter((character) => character === ' ').length;

  return (
    measure(prefix) +
    characterIndex * TRACKING_EM * fontSize +
    spaces * WORD_SPACING_EM * fontSize
  );
}

export function getTrackedWidth(line, fontSize, measure) {
  if (line.length === 0) {
    return 0;
  }

  const spaces = [...line].filter((character) => character === ' ').length;

  return (
    measure(line) +
    (line.length - 1) * TRACKING_EM * fontSize +
    spaces * WORD_SPACING_EM * fontSize
  );
}

export function getVerticalMetrics({
  height = 1920,
  lineCount = LINES.length,
  fontSize = FONT_SIZE,
  verticalScale = VERTICAL_SCALE,
  marginTop = MARGIN_TOP,
  marginBottom = MARGIN_BOTTOM,
} = {}) {
  const capHeight = fontSize * CAP_HEIGHT_RATIO * verticalScale;
  const firstBaseline = marginTop + capHeight;
  const lastBaseline = height - marginBottom;
  const leading =
    lineCount > 1 ? (lastBaseline - firstBaseline) / (lineCount - 1) : 0;
  const baselines = Array.from(
    { length: lineCount },
    (_, index) => firstBaseline + leading * index,
  );

  return { capHeight, firstBaseline, lastBaseline, leading, baselines };
}

export function createLetterSchedule(
  letters,
  { random = Math.random, stagger = 85, jitter = 60 } = {},
) {
  return shuffle(letters, random).map((letter, index) => ({
    ...letter,
    start: index * stagger + random() * jitter,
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
