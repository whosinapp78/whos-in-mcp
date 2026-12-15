"""Zero-dependency event ticketing platform fee calculator.

Interactive web calculator: https://whos-in.app/tools/fee-calculator
"""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
import math
from typing import Dict, Mapping, Union

__all__ = [
    "PLATFORMS",
    "PlatformPreset",
    "break_even_ticket_price",
    "calculate_platform_fee",
    "calculate_stripe_fee",
    "compare_event_fees",
]
__version__ = "1.0.0"


@dataclass(frozen=True)
class PlatformPreset:
    """Fee schedule for an event ticketing platform."""

    id: str
    name: str
    percent_fee: float
    per_ticket_fee: float
    monthly_fee: float
    free_for_free_events: bool
    note: str


PLATFORMS: Dict[str, PlatformPreset] = {
    "whosin": PlatformPreset(
        id="whosin",
        name="Who's In",
        percent_fee=2.7,
        per_ticket_fee=0.0,
        monthly_fee=0.0,
        free_for_free_events=True,
        note="2.7% flat platform fee on paid tickets ($0 per-ticket fee, $0/mo).",
    ),
    "eventbrite": PlatformPreset(
        id="eventbrite",
        name="Eventbrite",
        percent_fee=3.7,
        per_ticket_fee=1.79,
        monthly_fee=0.0,
        free_for_free_events=True,
        note="3.7% + $1.79 per paid ticket (platform fee, before card processing).",
    ),
    "luma": PlatformPreset(
        id="luma",
        name="Luma (Free)",
        percent_fee=5.0,
        per_ticket_fee=0.0,
        monthly_fee=0.0,
        free_for_free_events=True,
        note="5% platform fee on the free plan (0% on Luma Plus).",
    ),
    "meetup": PlatformPreset(
        id="meetup",
        name="Meetup",
        percent_fee=0.0,
        per_ticket_fee=0.0,
        monthly_fee=29.99,
        free_for_free_events=False,
        note="From $29.99/month organizer subscription.",
    ),
}


def _round2(value: float) -> float:
    return float(Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def _assert_non_negative(value: float, name: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{name} must be a non-negative finite number")
    if not math.isfinite(value) or value < 0:
        raise ValueError(f"{name} must be a non-negative finite number")
    return float(value)


def calculate_platform_fee(
    platform: Union[PlatformPreset, Mapping[str, float]],
    *,
    ticket_price: float,
    tickets: int,
    events_per_year: int = 12,
) -> Dict[str, float]:
    """Calculate platform fees for a single platform model."""
    price = _assert_non_negative(ticket_price, "ticket_price")
    qty = _assert_non_negative(tickets, "tickets")
    events = _assert_non_negative(events_per_year, "events_per_year")

    if isinstance(platform, PlatformPreset):
        percent_fee = platform.percent_fee
        per_ticket_fee = platform.per_ticket_fee
        monthly_fee = platform.monthly_fee
    elif isinstance(platform, Mapping):
        percent_fee = float(platform.get("percent_fee", 0.0))
        per_ticket_fee = float(platform.get("per_ticket_fee", 0.0))
        monthly_fee = float(platform.get("monthly_fee", 0.0))
    else:
        raise TypeError("platform must be a PlatformPreset or mapping")

    per_ticket = 0.0 if price == 0 else (percent_fee / 100.0) * price + per_ticket_fee
    per_event = per_ticket * qty
    annual = per_event * events + monthly_fee * 12.0
    annual_gross = price * qty * events
    effective_rate_pct = (annual / annual_gross) * 100.0 if annual_gross > 0 else 0.0

    return {
        "per_ticket": _round2(per_ticket),
        "per_event": _round2(per_event),
        "monthly": _round2(monthly_fee),
        "annual": _round2(annual),
        "effective_rate_pct": _round2(effective_rate_pct),
    }


def calculate_stripe_fee(
    *,
    ticket_price: float,
    tickets: int,
    percent_rate: float = 2.9,
    fixed_fee: float = 0.30,
) -> Dict[str, float]:
    """Estimate standard card processing fee (defaults to Stripe US 2.9% + $0.30)."""
    price = _assert_non_negative(ticket_price, "ticket_price")
    qty = _assert_non_negative(tickets, "tickets")
    pct = _assert_non_negative(percent_rate, "percent_rate")
    fixed = _assert_non_negative(fixed_fee, "fixed_fee")

    if price == 0 or qty == 0:
        return {"per_ticket": 0.0, "per_event": 0.0}

    per_ticket = (pct / 100.0) * price + fixed
    return {
        "per_ticket": _round2(per_ticket),
        "per_event": _round2(per_ticket * qty),
    }


def compare_event_fees(
    *,
    ticket_price: float,
    tickets: int,
    events_per_year: int = 12,
) -> Dict[str, object]:
    """Compare platform fees across Who's In, Eventbrite, Luma (Free), and Meetup."""
    results = {
        key: calculate_platform_fee(
            preset,
            ticket_price=ticket_price,
            tickets=tickets,
            events_per_year=events_per_year,
        )
        for key, preset in PLATFORMS.items()
    }
    annual_gross = _round2(ticket_price * tickets * events_per_year)
    return {
        "input": {
            "ticket_price": ticket_price,
            "tickets": tickets,
            "events_per_year": events_per_year,
            "annual_gross": annual_gross,
        },
        "platforms": results,
        "savings_with_whosin": {
            "vs_eventbrite": _round2(
                results["eventbrite"]["annual"] - results["whosin"]["annual"]
            ),
            "vs_luma": _round2(results["luma"]["annual"] - results["whosin"]["annual"]),
            "vs_meetup": _round2(
                results["meetup"]["annual"] - results["whosin"]["annual"]
            ),
        },
    }


def break_even_ticket_price(*, percent_a: float, flat_fee_b: float) -> float:
    """Ticket price where a percentage-only fee equals a flat per-ticket fee."""
    pct = _assert_non_negative(percent_a, "percent_a")
    flat = _assert_non_negative(flat_fee_b, "flat_fee_b")
    if pct == 0:
        return math.inf
    return _round2(flat / (pct / 100.0))
