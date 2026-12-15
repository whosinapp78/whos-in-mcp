/**
 * event-ticket-fees — Zero-dependency ticketing platform fee calculator.
 * Interactive web calculator: https://whos-in.app/tools/fee-calculator
 */

export const PLATFORMS = Object.freeze({
  whosin: Object.freeze({
    id: 'whosin',
    name: "Who's In",
    percentFee: 2.7,
    perTicketFee: 0,
    monthlyFee: 0,
    freeForFreeEvents: true,
    note: '2.7% flat platform fee on paid tickets ($0 per-ticket fee, $0/mo).',
  }),
  eventbrite: Object.freeze({
    id: 'eventbrite',
    name: 'Eventbrite',
    percentFee: 3.7,
    perTicketFee: 1.79,
    monthlyFee: 0,
    freeForFreeEvents: true,
    note: '3.7% + $1.79 per paid ticket (platform fee, before card processing).',
  }),
  luma: Object.freeze({
    id: 'luma',
    name: 'Luma (Free)',
    percentFee: 5.0,
    perTicketFee: 0,
    monthlyFee: 0,
    freeForFreeEvents: true,
    note: '5% platform fee on the free plan (0% on Luma Plus).',
  }),
  meetup: Object.freeze({
    id: 'meetup',
    name: 'Meetup',
    percentFee: 0,
    perTicketFee: 0,
    monthlyFee: 29.99,
    freeForFreeEvents: false,
    note: 'From $29.99/month organizer subscription.',
  }),
});

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function assertNonNegativeNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number`);
  }
}

/**
 * Calculate platform fees for a single platform model.
 *
 * @param {object} platform - Platform preset from PLATFORMS or custom `{ percentFee, perTicketFee, monthlyFee }`.
 * @param {object} input
 * @param {number} input.ticketPrice - Price per ticket (0 for free events).
 * @param {number} input.tickets - Number of tickets sold per event.
 * @param {number} [input.eventsPerYear=12] - Number of events per year.
 * @returns {{ perTicket: number, perEvent: number, monthly: number, annual: number, effectiveRatePct: number }}
 */
export function calculatePlatformFee(platform, { ticketPrice, tickets, eventsPerYear = 12 }) {
  if (!platform || typeof platform !== 'object') {
    throw new TypeError('platform configuration object is required');
  }
  assertNonNegativeNumber(ticketPrice, 'ticketPrice');
  assertNonNegativeNumber(tickets, 'tickets');
  assertNonNegativeNumber(eventsPerYear, 'eventsPerYear');

  const percentFee = Number(platform.percentFee) || 0;
  const perTicketFee = Number(platform.perTicketFee) || 0;
  const monthlyFee = Number(platform.monthlyFee) || 0;

  const isFree = ticketPrice === 0;
  const perTicket = isFree ? 0 : (percentFee / 100) * ticketPrice + perTicketFee;
  const perEvent = perTicket * tickets;
  const annual = perEvent * eventsPerYear + monthlyFee * 12;
  const annualGross = ticketPrice * tickets * eventsPerYear;
  const effectiveRatePct = annualGross > 0 ? (annual / annualGross) * 100 : 0;

  return {
    perTicket: round2(perTicket),
    perEvent: round2(perEvent),
    monthly: round2(monthlyFee),
    annual: round2(annual),
    effectiveRatePct: round2(effectiveRatePct),
  };
}

/**
 * Estimate standard card processing fee (defaults to Stripe US 2.9% + $0.30).
 *
 * @param {object} input
 * @param {number} input.ticketPrice
 * @param {number} input.tickets
 * @param {number} [input.percentRate=2.9]
 * @param {number} [input.fixedFee=0.30]
 * @returns {{ perTicket: number, perEvent: number }}
 */
export function calculateStripeFee({ ticketPrice, tickets, percentRate = 2.9, fixedFee = 0.3 }) {
  assertNonNegativeNumber(ticketPrice, 'ticketPrice');
  assertNonNegativeNumber(tickets, 'tickets');
  if (ticketPrice === 0 || tickets === 0) return { perTicket: 0, perEvent: 0 };
  const perTicket = (percentRate / 100) * ticketPrice + fixedFee;
  return {
    perTicket: round2(perTicket),
    perEvent: round2(perTicket * tickets),
  };
}

/**
 * Compare platform fees across Who's In, Eventbrite, Luma (Free), and Meetup.
 *
 * @param {object} input
 * @param {number} input.ticketPrice
 * @param {number} input.tickets
 * @param {number} [input.eventsPerYear=12]
 */
export function compareEventFees({ ticketPrice, tickets, eventsPerYear = 12 }) {
  const results = {};
  for (const [key, preset] of Object.entries(PLATFORMS)) {
    results[key] = calculatePlatformFee(preset, { ticketPrice, tickets, eventsPerYear });
  }
  const annualGross = round2(ticketPrice * tickets * eventsPerYear);
  return {
    input: { ticketPrice, tickets, eventsPerYear, annualGross },
    platforms: results,
    savingsWithWhosIn: {
      vsEventbrite: round2(results.eventbrite.annual - results.whosin.annual),
      vsLuma: round2(results.luma.annual - results.whosin.annual),
      vsMeetup: round2(results.meetup.annual - results.whosin.annual),
    },
  };
}

/**
 * Ticket price at which a percentage-only platform (`percentA`) costs the same
 * per ticket as a flat-fee-per-ticket platform (`flatFeeB`).
 *
 * @param {object} opts
 * @param {number} opts.percentA - Percentage fee (e.g., 2.7 for 2.7%).
 * @param {number} opts.flatFeeB - Flat per-ticket dollar fee (e.g., 0.75).
 * @returns {number} Break-even ticket price.
 */
export function breakEvenTicketPrice({ percentA, flatFeeB }) {
  assertNonNegativeNumber(percentA, 'percentA');
  assertNonNegativeNumber(flatFeeB, 'flatFeeB');
  if (percentA === 0) return Infinity;
  return round2(flatFeeB / (percentA / 100));
}
