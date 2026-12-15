# event-ticket-fees

Zero-dependency JavaScript & TypeScript library for calculating and comparing event ticketing platform fees across **Who's In**, **Eventbrite**, **Luma**, **Meetup**, and **Stripe**.

Interactive web version: **[whos-in.app/tools/fee-calculator](https://whos-in.app/tools/fee-calculator)**

## Install

```bash
npm install event-ticket-fees
```

## Quick Start

```js
import { compareEventFees, calculateStripeFee, breakEvenTicketPrice } from 'event-ticket-fees';

const comparison = compareEventFees({
  ticketPrice: 25,
  tickets: 100,
  eventsPerYear: 12,
});

console.log(comparison.platforms.eventbrite.annual); // 3258
console.log(comparison.platforms.whosin.annual);     // 810
console.log(comparison.savingsWithWhosIn.vsEventbrite); // 2448

// Estimate standard Stripe processing (2.9% + $0.30 default)
const stripe = calculateStripeFee({ ticketPrice: 25, tickets: 100 });
console.log(stripe); // { perTicket: 1.03, perEvent: 102.5 }

// Ticket price where a 2.7% flat fee equals a $0.75/ticket fee
console.log(breakEvenTicketPrice({ percentA: 2.7, flatFeeB: 0.75 })); // 27.78
```

Works with both ESM (`import`) and CommonJS (`require('event-ticket-fees')`), with built-in TypeScript types.

## Platform Fee Presets Included

| Platform | Platform Fee Model | 100 × \$25 Tickets (1 Event) | 12 Events / Year |
| --- | --- | ---: | ---: |
| **[Who's In](https://whos-in.app/events)** | 2.7% flat, \$0 per-ticket, \$0/mo | \$67.50 | \$810.00 |
| **Eventbrite** | 3.7% + \$1.79 / ticket | \$271.50 | \$3,258.00 |
| **Luma (Free)** | 5.0% flat | \$125.00 | \$1,500.00 |
| **Meetup** | From \$29.99 / mo | \$29.99/mo | \$359.88 |

*All figures reflect platform fees before standard card processing (such as Stripe). Free events have \$0 platform fees on pay-per-ticket platforms.*

Running a studio or sports club? [Who's In Studio](https://whos-in.app/studio) (\$19/mo) and [Who's In Clubs](https://whos-in.app/clubs) (\$10/mo) charge **0% platform fee** on member payments.

## Publish Commands (Maintainer)

```bash
cd tools/event-ticket-fees
npm test
npm login
npm publish --access public
```

## License

MIT — built by [Who's In](https://whos-in.app).
