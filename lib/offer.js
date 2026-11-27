/**
 * Offer construction without a model.
 *
 * The tool does two things: it scores how complete an offer is against the four
 * things buyers actually weigh, and it assembles the same inputs into three
 * copy-ready frames. Every rule is visible below, so the output is predictable
 * and testable.
 */

export const DIMENSIONS = [
  { key: 'clarity', label: 'Clarity', max: 25, hint: 'Can a stranger repeat who it is for and what changes?' },
  { key: 'specificity', label: 'Specificity', max: 25, hint: 'Numbers, a deadline, a named deliverable, a real price.' },
  { key: 'risk', label: 'Risk reversal', max: 25, hint: 'What happens if it does not work?' },
  { key: 'proof', label: 'Proof', max: 25, hint: 'Evidence that this has worked for someone else.' },
];

const VAGUE_AUDIENCE = /\b(everyone|everybody|anyone|all businesses|people|consumers)\b/i;
const VAGUE_OUTCOME = /\b(more sales|more revenue|grow|growth|success|better results|scale)\b/i;
const RISK_WORDS =
  /\b(refund|money[- ]back|free|no[- ]risk|guarantee|guaranteed|cancel anytime|don'?t pay|or you don'?t pay|trial)\b/i;
const TIME_UNIT = /\b\d+\s*(day|days|week|weeks|month|months|hour|hours|minute|minutes)\b/i;
const METRIC = /\d/;

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/[.。]+$/, '') : '');
const filled = (value) => clean(value).length > 0;
const words = (value) => clean(value).split(/\s+/).filter(Boolean).length;

const capitalize = (text) => (text ? text[0].toUpperCase() + text.slice(1) : text);

/**
 * Score an offer from 0 to 100 across four dimensions.
 * Each dimension is 25 points, so the rubric is easy to argue with and edit.
 */
export function scoreOffer(input) {
  const audience = clean(input.audience);
  const problem = clean(input.problem);
  const outcome = clean(input.outcome);
  const timeframe = clean(input.timeframe);
  const price = clean(input.price);
  const deliverable = clean(input.deliverable);
  const proof = clean(input.proof);
  const guarantee = clean(input.guarantee);

  const detail = [];
  let clarity = 0;
  if (audience.length >= 10) clarity += 6;
  if (problem.length >= 15) clarity += 6;
  if (outcome.length >= 15) clarity += 8;
  if (!VAGUE_AUDIENCE.test(audience) && !VAGUE_OUTCOME.test(outcome) && audience && outcome) clarity += 5;

  let specificity = 0;
  if (TIME_UNIT.test(timeframe)) specificity += 7;
  if (METRIC.test(price)) specificity += 6;
  if (words(deliverable) >= 4) specificity += 6;
  if (METRIC.test(outcome) || METRIC.test(problem) || METRIC.test(proof)) specificity += 6;

  let risk = 0;
  if (filled(guarantee)) risk += 15;
  if (RISK_WORDS.test(guarantee)) risk += 10;

  let proofScore = 0;
  if (filled(proof)) proofScore += 13;
  if (METRIC.test(proof) || /\b(client|customer|founder|company|clinic|store|brand)\b/i.test(proof))
    proofScore += 12;

  clarity = Math.min(25, clarity);
  specificity = Math.min(25, specificity);
  risk = Math.min(25, risk);
  proofScore = Math.min(25, proofScore);

  const scores = { clarity, specificity, risk, proof: proofScore };
  const total = clarity + specificity + risk + proofScore;

  if (clarity < 25) {
    detail.push({
      key: 'clarity',
      message: VAGUE_AUDIENCE.test(audience)
        ? 'Name a narrow audience. "Everyone" is not an audience, it is a budget leak.'
        : VAGUE_OUTCOME.test(outcome)
          ? 'Replace the vague outcome with the specific change the buyer can see.'
          : 'Describe the audience, the problem and the outcome in one clear line each.',
    });
  }
  if (specificity < 25) {
    detail.push({
      key: 'specificity',
      message: !TIME_UNIT.test(timeframe)
        ? 'Add a real deadline ("14 days", "6 weeks"). Open-ended offers do not get bought.'
        : !METRIC.test(price)
          ? 'Put an actual price on it. "Contact us" is not an offer.'
          : 'Make the deliverable concrete enough that someone could list what arrives.',
    });
  }
  if (risk < 25) {
    detail.push({
      key: 'risk',
      message: filled(guarantee)
        ? 'Say what the guarantee actually is: refund, redo, or a named result.'
        : 'Add a guarantee. The buyer carries all the risk in most offers, which is why they stall.',
    });
  }
  if (proofScore < 25) {
    detail.push({
      key: 'proof',
      message: filled(proof)
        ? 'Quantify the proof: a number, a percentage, a named client, a before/after.'
        : 'Add one piece of evidence. Even one specific result beats a paragraph of claims.',
    });
  }

  return {
    scores,
    total,
    band: total >= 85 ? 'Sharp' : total >= 65 ? 'Strong' : total >= 40 ? 'Workable' : 'Thin',
    detail,
  };
}

/**
 * Assemble three copy-ready frames from the same inputs.
 * Optional fields degrade gracefully; no "undefined" ever reaches the copy.
 */
export function buildOffers(input) {
  const audience = clean(input.audience) || 'your customers';
  const problem = clean(input.problem);
  const outcome = clean(input.outcome) || 'the result you promised';
  const timeframe = clean(input.timeframe);
  const price = clean(input.price);
  const deliverable = clean(input.deliverable) || 'the work';
  const proof = clean(input.proof);
  const guarantee = clean(input.guarantee);

  const within = timeframe ? ` in ${timeframe}` : '';
  const priceLine = [price, guarantee].filter(Boolean).join(' · ');
  const bullets = [deliverable, proof, guarantee]
    .filter(Boolean)
    .map((line) => capitalize(line));

  const frames = [
    {
      key: 'outcome',
      label: 'Outcome first',
      useWhen: 'Cold traffic. Lead with the change, not the process.',
      headline: `${capitalize(outcome)}${within}`,
      subhead: problem
        ? `For ${audience} who are done with ${problem}.`
        : `For ${audience}.`,
      bullets: [
        `What arrives: ${deliverable}.`,
        proof ? `Proof: ${proof}.` : null,
        guarantee ? `If it does not work: ${guarantee}.` : null,
      ].filter(Boolean),
      cta: 'Book the next step',
      priceLine,
    },
    {
      key: 'problem',
      label: 'Problem first',
      useWhen: 'Warm audiences who already feel the pain and are comparing fixes.',
      headline: problem ? `Still ${problem}?` : `${capitalize(outcome)}${within}`,
      subhead: `${capitalize(deliverable)}${within ? `, delivered${within}` : ''} — built for ${audience}.`,
      bullets: [
        `You get ${outcome}${within}.`,
        proof ? `Already done for: ${proof}.` : null,
        guarantee ? `The risk is ours: ${guarantee}.` : null,
      ].filter(Boolean),
      cta: 'See how it works',
      priceLine,
    },
    {
      key: 'mechanism',
      label: 'Mechanism first',
      useWhen: 'A skeptical audience that wants to know how the result happens.',
      headline: capitalize(deliverable),
      subhead: `${capitalize(outcome)}${within}, without adding another thing to your plate.`,
      bullets: [
        `Made for ${audience}.`,
        proof ? `Evidence: ${proof}.` : null,
        guarantee ? `Guarantee: ${guarantee}.` : null,
      ].filter(Boolean),
      cta: 'Get the details',
      priceLine,
    },
  ];

  return {
    frames,
    bullets,
    missing: [
      !clean(input.audience) && 'audience',
      !problem && 'problem',
      !clean(input.outcome) && 'outcome',
      !timeframe && 'timeframe',
      !price && 'price',
      !deliverable && 'deliverable',
      !proof && 'proof',
      !guarantee && 'guarantee',
    ].filter(Boolean),
  };
}

/** A markdown export of everything the tool produced. */
export function offerToMarkdown(input, result) {
  const score = scoreOffer(input);
  const lines = [
    '# Offer: ' + (clean(input.outcome) || 'untitled'),
    '',
    `Score: ${score.total}/100 (${score.band})`,
    '',
    '## Inputs',
    '',
    `- Audience: ${clean(input.audience) || '—'}`,
    `- Problem: ${clean(input.problem) || '—'}`,
    `- Outcome: ${clean(input.outcome) || '—'}`,
    `- Timeframe: ${clean(input.timeframe) || '—'}`,
    `- Deliverable: ${clean(input.deliverable) || '—'}`,
    `- Price: ${clean(input.price) || '—'}`,
    `- Proof: ${clean(input.proof) || '—'}`,
    `- Guarantee: ${clean(input.guarantee) || '—'}`,
    '',
    '## Copy',
  ];

  for (const frame of result.frames) {
    lines.push('', `### ${frame.label}`, '', `**${frame.headline}**`, '', frame.subhead, '');
    for (const bullet of frame.bullets) lines.push(`- ${bullet}`);
    if (frame.priceLine) lines.push('', frame.priceLine);
    lines.push('', `CTA: ${frame.cta}`);
  }

  if (score.detail.length) {
    lines.push('', '## Fix next', '');
    for (const item of score.detail) lines.push(`- ${item.message}`);
  }

  return lines.join('\n');
}
