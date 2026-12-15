import math
import unittest

from event_ticket_fees import (
    PLATFORMS,
    break_even_ticket_price,
    calculate_platform_fee,
    calculate_stripe_fee,
    compare_event_fees,
)


class EventTicketFeesTest(unittest.TestCase):
    def test_compare_100_tickets_at_25_for_12_events(self) -> None:
        result = compare_event_fees(ticket_price=25, tickets=100, events_per_year=12)
        self.assertEqual(result["input"]["annual_gross"], 30000.0)
        self.assertEqual(result["platforms"]["whosin"]["per_event"], 67.5)
        self.assertEqual(result["platforms"]["whosin"]["annual"], 810.0)
        self.assertEqual(result["platforms"]["eventbrite"]["per_event"], 271.5)
        self.assertEqual(result["platforms"]["eventbrite"]["annual"], 3258.0)
        self.assertEqual(result["platforms"]["luma"]["annual"], 1500.0)
        self.assertEqual(result["platforms"]["meetup"]["annual"], 359.88)
        self.assertEqual(result["savings_with_whosin"]["vs_eventbrite"], 2448.0)
        self.assertEqual(result["savings_with_whosin"]["vs_luma"], 690.0)

    def test_free_events(self) -> None:
        result = compare_event_fees(ticket_price=0, tickets=100, events_per_year=12)
        self.assertEqual(result["platforms"]["whosin"]["annual"], 0.0)
        self.assertEqual(result["platforms"]["eventbrite"]["annual"], 0.0)
        self.assertEqual(result["platforms"]["luma"]["annual"], 0.0)
        self.assertEqual(result["platforms"]["meetup"]["annual"], 359.88)

    def test_stripe_fee(self) -> None:
        fee = calculate_stripe_fee(ticket_price=25, tickets=100)
        self.assertEqual(fee, {"per_ticket": 1.03, "per_event": 102.5})
        self.assertEqual(
            calculate_stripe_fee(ticket_price=0, tickets=100),
            {"per_ticket": 0.0, "per_event": 0.0},
        )

    def test_break_even_ticket_price(self) -> None:
        self.assertEqual(break_even_ticket_price(percent_a=2.7, flat_fee_b=0.75), 27.78)
        self.assertTrue(math.isinf(break_even_ticket_price(percent_a=0, flat_fee_b=1.0)))

    def test_custom_mapping_and_validation(self) -> None:
        custom = calculate_platform_fee(
            {"percent_fee": 2.0, "per_ticket_fee": 0.50, "monthly_fee": 10.0},
            ticket_price=50,
            tickets=10,
            events_per_year=1,
        )
        self.assertEqual(custom["per_ticket"], 1.5)
        self.assertEqual(custom["per_event"], 15.0)
        self.assertEqual(custom["annual"], 135.0)

        with self.assertRaises(ValueError):
            calculate_platform_fee(PLATFORMS["whosin"], ticket_price=-1, tickets=10)
        with self.assertRaises(ValueError):
            calculate_platform_fee(PLATFORMS["whosin"], ticket_price=True, tickets=10)


if __name__ == "__main__":
    unittest.main()
