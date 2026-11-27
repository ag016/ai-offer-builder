import test from 'node:test';
import assert from 'node:assert/strict';

import { buildOffers, scoreOffer, offerToMarkdown, DIMENSIONS } from '../lib/offer.js';
import { config } from '../config.js';

test('an empty offer scores zero and asks for every fix', () => {
  const score = scoreOffer({});
  assert.equal(score.total, 0);
  assert.equal(score.band, 'Thin');
  assert.equal(score.detail.length, 4);
  assert.deepEqual(score.scores, { clarity: 0, specificity: 0, risk: 0, proof: 0 });
});

test('dimension maximums add up to 100', () => {
  assert.equal(
    DIMENSIONS.reduce((sum, dimension) => sum + dimension.max, 0),
    100,
  );
});

test('the bundled example scores in the top band', () => {
  const score = scoreOffer(config.example);
  assert.ok(score.total >= 85, `example scored ${score.total}`);
  assert.equal(score.band, 'Sharp');
  assert.equal(score.detail.length, 0);
});

test('vague audiences and outcomes lose clarity points', () => {
  const specific = scoreOffer({ ...config.example });
  const vague = scoreOffer({
    ...config.example,
    audience: 'everyone',
    outcome: 'more sales',
  });
  assert.ok(vague.scores.clarity < specific.scores.clarity);
  assert.ok(vague.detail.some((d) => d.key === 'clarity'));
});

test('a guarantee without risk language scores partial risk points', () => {
  const weak = scoreOffer({ ...config.example, guarantee: 'we try hard' });
  const strong = scoreOffer({ ...config.example });
  assert.equal(weak.scores.risk, 15);
  assert.equal(strong.scores.risk, 25);
});

test('proof without a number scores partial proof points', () => {
  const weak = scoreOffer({ ...config.example, proof: 'clients like it' });
  assert.equal(weak.scores.proof, 13);
});

test('missing timeframes and prices cost specificity', () => {
  const score = scoreOffer({ ...config.example, timeframe: '', price: 'contact us' });
  assert.ok(score.scores.specificity < 25);
  assert.ok(score.detail.some((d) => /deadline|price/i.test(d.message)));
});

test('buildOffers returns three frames with the inputs in them', () => {
  const result = buildOffers(config.example);
  assert.equal(result.frames.length, 3);
  assert.deepEqual(
    result.frames.map((f) => f.key),
    ['outcome', 'problem', 'mechanism'],
  );

  const [outcome, problem, mechanism] = result.frames;
  assert.match(outcome.headline, /full appointment book/i);
  assert.match(outcome.headline, /21 days/i);
  assert.match(problem.headline, /^Still /);
  assert.match(mechanism.headline, /WhatsApp reminder/i);
  assert.match(outcome.subhead, /independent dental clinics/i);
  assert.match(outcome.priceLine, /\$2,400/);
  assert.ok(result.missing.length === 0);
});

test('empty optional fields degrade without printing undefined', () => {
  const result = buildOffers({ audience: 'dog walkers', outcome: 'fewer cancellations' });
  const text = JSON.stringify(result);
  assert.doesNotMatch(text, /undefined|null/);
  assert.ok(result.missing.includes('proof'));
  assert.ok(result.frames.every((frame) => frame.headline.length > 0));
  assert.ok(result.frames.every((frame) => frame.bullets.length >= 1));
});

test('frames do not end sentences with doubled punctuation', () => {
  const result = buildOffers({
    ...config.example,
    problem: 'no-shows eating the book.',
    outcome: 'a full book.',
    guarantee: 'we work free until it does.',
  });
  const text = result.frames.map((f) => `${f.headline} ${f.subhead}`).join(' ');
  assert.doesNotMatch(text, /\.\./);
  assert.doesNotMatch(text, /\.\s*\./);
});

test('markdown export contains the score, inputs and each frame', () => {
  const result = buildOffers(config.example);
  const markdown = offerToMarkdown(config.example, result);
  assert.match(markdown, /^# Offer: a full appointment book/m);
  assert.match(markdown, /Score: \d+\/100 \(Sharp\)/);
  assert.match(markdown, /### Outcome first/);
  assert.match(markdown, /### Problem first/);
  assert.match(markdown, /### Mechanism first/);
  assert.match(markdown, /\$2,400/);
});

test('buildOffers is deterministic', () => {
  const a = buildOffers(config.example);
  const b = buildOffers(config.example);
  assert.deepEqual(a, b);
});
