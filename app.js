import {
  LINES,
  FONT_SIZE,
  MARGIN_X,
  VERTICAL_SCALE,
  createLetterSchedule,
  easeOutQuart,
  getLetterProgress,
  getTrackedOffset,
  getTrackedWidth,
  getVerticalMetrics,
  isScheduleComplete,
} from './animation.js';

const canvas = document.querySelector('#scene');
const context = canvas.getContext('2d');
const replayButton = document.querySelector('#replay');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const width = canvas.width;
const height = canvas.height;
const maxTextWidth = width - MARGIN_X * 2;
const verticalMetrics = getVerticalMetrics({ height });

let letters = [];
let schedule = [];
let scheduleById = new Map();
let frame = 0;
let startedAt = 0;
let horizontalScale = 1;

function setFont() {
  context.font = `400 ${FONT_SIZE}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
}

function measureText(text) {
  return context.measureText(text).width;
}

function fitHorizontalScale() {
  setFont();
  const widestLine = Math.max(
    ...LINES.map((line) => getTrackedWidth(line, FONT_SIZE, measureText)),
  );
  horizontalScale = Math.min(1, maxTextWidth / widestLine);
}

function buildLetters() {
  fitHorizontalScale();

  return LINES.flatMap((line, lineIndex) =>
    [...line].flatMap((character, characterIndex) => {
      if (character === ' ') {
        return [];
      }

      const prefix = line.slice(0, characterIndex);
      const advance =
        context.measureText(line.slice(0, characterIndex + 1)).width -
        context.measureText(prefix).width;
      const x =
        MARGIN_X +
        getTrackedOffset(line, characterIndex, FONT_SIZE, measureText) *
          horizontalScale;

      return [
        {
          id: `${lineIndex}-${characterIndex}`,
          character,
          x,
          y: verticalMetrics.baselines[lineIndex],
          advance,
        },
      ];
    }),
  );
}

function drawBackground() {
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#a6a6a6');
  gradient.addColorStop(0.48, '#d4d4d4');
  gradient.addColorStop(1, '#f7f7f7');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(
    width * 0.9,
    height * 0.88,
    0,
    width * 0.9,
    height * 0.88,
    width * 0.95,
  );
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function drawLetter(letter, elapsed) {
  const progress = getLetterProgress(letter, elapsed);

  if (progress <= 0) {
    return;
  }

  const eased = easeOutQuart(progress);
  const centerX = letter.x + (letter.advance * horizontalScale) / 2;
  const centerY = letter.y - verticalMetrics.capHeight / 2;
  const baselineOffset = verticalMetrics.capHeight / (2 * VERTICAL_SCALE);

  context.save();
  context.globalAlpha = eased;
  context.translate(centerX, centerY + (1 - eased) * 36);
  context.scale(horizontalScale, VERTICAL_SCALE);
  context.fillStyle = '#050505';
  context.fillText(letter.character, -letter.advance / 2, baselineOffset);
  context.restore();
}

function drawScene(elapsed) {
  context.clearRect(0, 0, width, height);
  drawBackground();
  setFont();
  context.textBaseline = 'alphabetic';

  letters.forEach((letter) => {
    const scheduledLetter = scheduleById.get(letter.id);

    if (scheduledLetter) {
      drawLetter(scheduledLetter, elapsed);
    }
  });
}

function render(now) {
  const elapsed = Math.max(0, now - startedAt);
  drawScene(elapsed);

  if (!isScheduleComplete(schedule, elapsed)) {
    frame = requestAnimationFrame(render);
    return;
  }

  frame = 0;
}

function replay() {
  cancelAnimationFrame(frame);
  schedule = createLetterSchedule(letters);
  scheduleById = new Map(schedule.map((letter) => [letter.id, letter]));

  if (reducedMotion.matches) {
    drawScene(Number.POSITIVE_INFINITY);
    frame = 0;
    return;
  }

  startedAt = performance.now() + 250;
  drawScene(0);
  frame = requestAnimationFrame(render);
}

replayButton.addEventListener('click', replay);
reducedMotion.addEventListener('change', replay);
letters = buildLetters();
replay();
