import { config } from './config.js';
import { DIMENSIONS, buildOffers, scoreOffer, offerToMarkdown } from './lib/offer.js';

const FIELD_IDS = [
  'audience',
  'problem',
  'outcome',
  'timeframe',
  'deliverable',
  'price',
  'proof',
  'guarantee',
];

const form = document.querySelector('#offer-form');
const frames = document.querySelector('#frames');
const dimensions = document.querySelector('#dimensions');
const fixList = document.querySelector('#fix-list');
const fixItems = document.querySelector('#fix-items');
const totalNode = document.querySelector('#score-total');
const bandNode = document.querySelector('#score-band');

const escapeHtml = (text) =>
  String(text ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );

function readInput() {
  return Object.fromEntries(FIELD_IDS.map((id) => [id, document.querySelector(`#${id}`).value]));
}

function frameMarkdown(frame) {
  const lines = [`## ${frame.label}`, '', `**${frame.headline}**`, '', frame.subhead, ''];
  for (const bullet of frame.bullets) lines.push(`- ${bullet}`);
  if (frame.priceLine) lines.push('', frame.priceLine);
  lines.push('', `CTA: ${frame.cta}`);
  return lines.join('\n');
}

async function copyText(text, button) {
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Copy blocked';
  }
  setTimeout(() => (button.textContent = original), 1600);
}

function renderScore(score) {
  totalNode.textContent = String(score.total);
  bandNode.textContent = score.band;
  bandNode.dataset.band = score.band.toLowerCase();

  dimensions.innerHTML = DIMENSIONS.map((dimension) => {
    const value = score.scores[dimension.key];
    const pct = Math.round((value / dimension.max) * 100);
    return `
      <li class="dimension">
        <div class="dimension__row">
          <span>${dimension.label}</span>
          <span class="dimension__value">${value}<span class="muted">/${dimension.max}</span></span>
        </div>
        <div class="meter" role="img" aria-label="${dimension.label}: ${value} of ${dimension.max}">
          <span style="width:${pct}%" data-level="${pct >= 80 ? 'good' : pct >= 40 ? 'warn' : 'bad'}"></span>
        </div>
        <p class="dimension__hint">${dimension.hint}</p>
      </li>
    `;
  }).join('');

  if (score.detail.length) {
    fixList.hidden = false;
    fixItems.innerHTML = score.detail
      .map((item) => `<li>${escapeHtml(item.message)}</li>`)
      .join('');
  } else {
    fixList.hidden = true;
  }
}

function renderFrames(result) {
  frames.innerHTML = result.frames
    .map(
      (frame) => `
      <article class="frame" data-frame="${frame.key}">
        <header>
          <span class="frame-tag">${escapeHtml(frame.label)}</span>
          <button type="button" class="button button--ghost button--small" data-copy="${frame.key}">
            Copy
          </button>
        </header>
        <h3>${escapeHtml(frame.headline)}</h3>
        <p class="subhead">${escapeHtml(frame.subhead)}</p>
        <ul class="frame-bullets">
          ${frame.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}
        </ul>
        ${frame.priceLine ? `<p class="price-line">${escapeHtml(frame.priceLine)}</p>` : ''}
        <p class="cta-line">${escapeHtml(frame.cta)} <span aria-hidden="true">→</span></p>
        <p class="use-when">${escapeHtml(frame.useWhen)}</p>
      </article>
    `,
    )
    .join('');

  for (const button of frames.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', () => {
      const frame = result.frames.find((f) => f.key === button.dataset.copy);
      if (frame) copyText(frameMarkdown(frame), button);
    });
  }

  const note = document.querySelector('#output-note');
  note.textContent = result.missing.length
    ? `Missing: ${result.missing.join(', ')}. The frames still render, but the gaps show.`
    : 'The same offer, said three ways. Use the framing that matches how warm the audience is.';
}

function update() {
  const input = readInput();
  const score = scoreOffer(input);
  const result = buildOffers(input);
  renderScore(score);
  renderFrames(result);
  window.__offer = { input, score, result };
}

/* ------------------------------------------------------------------ events */

let timer;
form.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(update, 80);
});

function fill(values) {
  for (const id of FIELD_IDS) {
    document.querySelector(`#${id}`).value = values[id] ?? '';
  }
  update();
}

document.querySelector('#load-example').addEventListener('click', () => fill(config.example));

document.querySelector('#clear-form').addEventListener('click', () => {
  fill({});
  document.querySelector('#audience').focus();
});

document.querySelector('#copy-markdown').addEventListener('click', (event) => {
  copyText(offerToMarkdown(readInput(), buildOffers(readInput())), event.currentTarget);
});

document.querySelector('#download-markdown').addEventListener('click', () => {
  const input = readInput();
  const blob = new Blob([offerToMarkdown(input, buildOffers(input))], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'offer.md';
  link.click();
  URL.revokeObjectURL(url);
});

/* -------------------------------------------------------------------- boot */

document.querySelectorAll('[data-config="logo"]').forEach((img) => {
  if (config.brand.logo) {
    img.src = config.brand.logo;
    img.alt = config.brand.logoAlt;
  } else {
    img.hidden = true;
  }
});
document.querySelectorAll('[data-config="product"]').forEach((node) => {
  node.textContent = config.brand.product;
});
document.querySelectorAll('[data-config="footer-line"]').forEach((node) => {
  node.textContent = config.brand.footerLine;
});
document.querySelectorAll('[data-config="company"]').forEach((node) => {
  node.textContent = config.brand.company;
});
document.querySelectorAll('[data-config="year"]').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});
document.title = `${config.brand.product} — ${config.brand.tagline}`;

const cta = config.cta;
if (cta?.url) {
  const aside = document.createElement('aside');
  aside.className = 'cta';
  aside.innerHTML = `<h3>${escapeHtml(cta.heading)}</h3><p>${escapeHtml(cta.body)}</p>
    <a class="button" href="${escapeHtml(cta.url)}" rel="${escapeHtml(cta.rel)}">${escapeHtml(cta.label)}</a>`;
  document.querySelector('.output').after(aside);
}

update();
