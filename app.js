import {
  LINES,
  createLetterSchedule,
  easeOutCubic,
  getLetterProgress,
  isScheduleComplete,
} from './animation.js';

const canvas = document.querySelector('#scene');
const context = canvas.getContext('2d');
const replayButton = document.querySelector('#replay');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const width = canvas.width;
const height = canvas.height;
const leftMargin = 72;
const maxTextWidth = width - leftMargin * 2;
const baselines = [370, 710, 1050, 1390, 1730];

let letters = [];
let schedule = [];
let frame = 0;
let startedAt = 0;
let fontSize = 200;

function setFont(size) {
  context.font = `500 ${size}px Arial, Helvetica, sans-serif`;
}

function fitFontSize() {
  setFont(200);
  fontSize = Math.floor(
    Math.min(
      ...LINES.map((line) =>
        Math.min(200, (200 * maxTextWidth) / context.measureText(line).width),
      ),
    ),
  );
  setFont(fontSize);
}

function buildLetters() {
  fitFontSize();

  return LINES.flatMap((line, lineIndex) =>
    [...line].flatMap((character, characterIndex) => {
      if (character === ' ') {
        return [];
      }

      const x =
        leftMargin + context.measureText(line.slice(0, characterIndex)).width;
      const nextX =
        leftMargin + context.measureText(line.slice(0, characterIndex + 1)).width;

      return [
        {
          id: `${lineIndex}-${characterIndex}`,
          character,
          x,
          y: baselines[lineIndex],
          width: nextX - x,
          fontSize,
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

  const eased = easeOutCubic(progress);
  const scale = 0.84 + 0.16 * eased;
  const centerX = letter.x + letter.width / 2;
  const centerY = letter.y - letter.fontSize * 0.34;

  context.save();
  context.globalAlpha = eased;
  context.translate(centerX, centerY + (1 - eased) * 30);
  context.rotate(letter.rotation * (1 - eased));
  context.scale(scale, scale);
  context.fillStyle = '#050505';
  context.fillText(
    letter.character,
    -letter.width / 2,
    letter.fontSize * 0.34,
  );
  context.restore();
}

function drawScene(elapsed) {
  context.clearRect(0, 0, width, height);
  drawBackground();
  setFont(fontSize);
  context.textBaseline = 'alphabetic';
  schedule.forEach((letter) => drawLetter(letter, elapsed));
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
