# Who's In — MCP Server & Open Tools

[![mcptry](https://mcptry.com/badge/app.whos-in/whos-in)](https://mcptry.com/servers/app.whos-in/whos-in)
[![Who's In MCP connector](https://glama.ai/mcp/connectors/app.whos-in/whos-in/badges/score.svg)](https://glama.ai/mcp/connectors/app.whos-in/whos-in)
[![M8ven Score](https://m8ven.ai/badge/mcp/whosinapp78-whos-in-mcp-x9vvyz?v=82ad39e18ee34c1356b92a01731b7b44)](https://m8ven.ai/mcp/whosinapp78-whos-in-mcp-x9vvyz?s=readme)
[![npm](https://img.shields.io/npm/v/event-ticket-fees)](https://www.npmjs.com/package/event-ticket-fees)
[![PyPI](https://img.shields.io/pypi/v/event-ticket-fees)](https://pypi.org/project/event-ticket-fees/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

Open-source developer tools and Model Context Protocol (MCP) documentation for **[Who's In](https://whos-in.app)** — the event RSVP, fitness studio booking, club membership, and conference management platform.

## Live Remote MCP Server

- **Endpoint (Streamable HTTP):** `https://whos-in.app/mcp`
- **Official MCP Registry ID:** `app.whos-in/whos-in`
- **OAuth 2.1 Discovery:** `https://whos-in.app/.well-known/oauth-protected-resource/mcp`
- **Documentation:** [whos-in.app/help/ai-api-access](https://whos-in.app/help/ai-api-access)

### Public Read-Only Tools (No Auth Required)

| Tool | Description |
| --- | --- |
| `search_events` | Search public upcoming events by keyword, city, or category |
| `check_availability` | Check live RSVP counts, capacity, and waitlist status for an event |
| `get_rsvp_link` | Return the direct public RSVP / ticket URL for an event |
| `get_studio` | Read a fitness studio's public class timetable, pricing packs, and location |
| `get_club` | Read a club's public membership plans and upcoming sessions |

### Quick Config (Claude Desktop / Cursor / MCP Clients)

```json
{
  "mcpServers": {
    "whos-in": {
      "url": "https://whos-in.app/mcp"
    }
  }
}
```

## Open-Source Packages (`event-ticket-fees`)

Zero-dependency libraries for calculating and comparing event ticketing platform fees across **Who's In**, **Eventbrite**, **Luma**, **Meetup**, and **Stripe** (interactive web calculator: [whos-in.app/tools/fee-calculator](https://whos-in.app/tools/fee-calculator)).

- **JavaScript / TypeScript ([`packages/js`](./packages/js)):** `npm install event-ticket-fees` · [npm](https://www.npmjs.com/package/event-ticket-fees)
- **Python ([`packages/python`](./packages/python)):** `pip install event-ticket-fees` · [PyPI](https://pypi.org/project/event-ticket-fees/)

## Links

- Website: [https://whos-in.app](https://whos-in.app)
- Event Fee Calculator: [https://whos-in.app/tools/fee-calculator](https://whos-in.app/tools/fee-calculator)
- Events: [https://whos-in.app/events](https://whos-in.app/events) · Studio: [https://whos-in.app/studio](https://whos-in.app/studio) · Clubs: [https://whos-in.app/clubs](https://whos-in.app/clubs) · Conference: [https://whos-in.app/conference](https://whos-in.app/conference)

## License

MIT — built by [Who's In](https://whos-in.app).
