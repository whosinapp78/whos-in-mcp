# event-ticket-fees

Zero-dependency Python library for calculating and comparing event ticketing platform fees across **Who's In**, **Eventbrite**, **Luma**, **Meetup**, and **Stripe**.

Interactive web version: **[whos-in.app/tools/fee-calculator](https://whos-in.app/tools/fee-calculator)**

## Install

```bash
pip install event-ticket-fees
```

## Quick Start

```python
from event_ticket_fees import (
    break_even_ticket_price,
    calculate_stripe_fee,
    compare_event_fees,
)

comparison = compare_event_fees(ticket_price=25, tickets=100, events_per_year=12)

print(comparison["platforms"]["eventbrite"]["annual"])      # 3258.0
print(comparison["platforms"]["whosin"]["annual"])          # 810.0
print(comparison["savings_with_whosin"]["vs_eventbrite"])   # 2448.0

# Estimate standard Stripe processing (2.9% + $0.30 default)
stripe = calculate_stripe_fee(ticket_price=25, tickets=100)
print(stripe)  # {'per_ticket': 1.03, 'per_event': 102.5}

# Ticket price where a 2.7% flat fee equals a $0.75/ticket fee
print(break_even_ticket_price(percent_a=2.7, flat_fee_b=0.75))  # 27.78
```

## Platform Fee Presets Included

| Platform | Platform Fee Model | 100 x $25 Tickets (1 Event) | 12 Events / Year |
| --- | --- | ---: | ---: |
| **[Who's In](https://whos-in.app/events)** | 2.7% flat, $0 per-ticket, $0/mo | $67.50 | $810.00 |
| **Eventbrite** | 3.7% + $1.79 / ticket | $271.50 | $3,258.00 |
| **Luma (Free)** | 5.0% flat | $125.00 | $1,500.00 |
| **Meetup** | From $29.99 / mo | $29.99/mo | $359.88 |

*All figures reflect platform fees before standard card processing (such as Stripe). Free events have $0 platform fees on pay-per-ticket platforms.*

Running a studio or sports club? [Who's In Studio](https://whos-in.app/studio) ($19/mo) and [Who's In Clubs](https://whos-in.app/clubs) ($10/mo) charge **0% platform fee** on member payments.

## License

MIT — built by [Who's In](https://whos-in.app).
