import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  PLATFORMS,
  calculatePlatformFee,
  calculateStripeFee,
  compareEventFees,
  breakEvenTicketPrice,
} from '../src/index.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../src/index.cjs');

describe('event-ticket-fees', () => {
  it('computes exact Eventbrite, Luma, Meetup, and Who\'s In fees on 100 x $25 tickets (12 events/yr)', () => {
    const out = compareEventFees({ ticketPrice: 25, tickets: 100, eventsPerYear: 12 });
    assert.equal(out.input.annualGross, 30000);
    assert.equal(out.platforms.whosin.perEvent, 67.5);
    assert.equal(out.platforms.whosin.annual, 810);
    assert.equal(out.platforms.eventbrite.perEvent, 271.5);
    assert.equal(out.platforms.eventbrite.annual, 3258);
    assert.equal(out.platforms.luma.perEvent, 125);
    assert.equal(out.platforms.luma.annual, 1500);
    assert.equal(out.platforms.meetup.annual, 359.88);
    assert.equal(out.savingsWithWhosIn.vsEventbrite, 2448);
    assert.equal(out.savingsWithWhosIn.vsLuma, 690);
  });

  it('returns $0 platform fee on free events ($0 tickets) for pay-per-ticket platforms', () => {
    const out = compareEventFees({ ticketPrice: 0, tickets: 200, eventsPerYear: 10 });
    assert.equal(out.platforms.whosin.annual, 0);
    assert.equal(out.platforms.eventbrite.annual, 0);
    assert.equal(out.platforms.luma.annual, 0);
    assert.equal(out.platforms.meetup.annual, 359.88);
  });

  it('calculates standard Stripe processing fees and break-even ticket price', () => {
    const stripe = calculateStripeFee({ ticketPrice: 25, tickets: 100 });
    assert.equal(stripe.perTicket, 1.03);
    assert.equal(stripe.perEvent, 102.5);
    assert.equal(breakEvenTicketPrice({ percentA: 2.7, flatFeeB: 0.75 }), 27.78);
  });

  it('matches identically across ESM and CommonJS entrypoints', () => {
    const esmOut = compareEventFees({ ticketPrice: 40, tickets: 50, eventsPerYear: 6 });
    const cjsOut = cjs.compareEventFees({ ticketPrice: 40, tickets: 50, eventsPerYear: 6 });
    assert.deepEqual(esmOut, cjsOut);
    assert.equal(cjs.PLATFORMS.whosin.percentFee, PLATFORMS.whosin.percentFee);
  });

  it('throws RangeError on negative or non-finite inputs', () => {
    assert.throws(() => calculatePlatformFee(PLATFORMS.whosin, { ticketPrice: -5, tickets: 10 }), RangeError);
    assert.throws(() => calculateStripeFee({ ticketPrice: NaN, tickets: 10 }), RangeError);
  });
});
