---
name: irail
description: "Use this skill when the user asks about Belgian train schedules, NMBS/SNCB routes, station departures/arrivals, train delays, disruptions, or railway travel in Belgium. Triggers include: 'train', 'NMBS', 'SNCB', 'iRail', 'station', 'platform', 'delay', 'disruption', 'liveboard', 'connection', any Belgian station name, or requests to plan rail travel within/to/from Belgium. Also use when checking if a specific train is on time, finding routes between Belgian stations, or checking for rail disruptions/works."
license: MIT
source: https://github.com/iRail/iRail
---

# iRail — Belgian Railway API

## Overview

iRail is an open API for Belgian railway (NMBS/SNCB) data. No authentication required. TLS 1.1+ mandatory.

- **API base URL:** `https://api.irail.be`
- **Rate limit:** 3 requests per second per IP (5 burst)
- **Format:** Always use `format=json` (default is XML)

## Quick Reference

| Task | Tool | Key Parameters |
|------|------|----------------|
| Find routes between stations | `search_connections` | `from`, `to`, `date`, `time` |
| Station departures/arrivals | `get_liveboard` | `station`, `arrdep` |
| Track a specific train | `get_vehicle` | `vehicle_id` |
| Look up station names | `search_stations` | `query` |
| Check disruptions | `get_disturbances` | `lang` |
| Train carriage layout | `get_composition` | `vehicle_id` |

## Tools

### search_connections

Find train routes between two stations.

**Parameters:**
- `from` (required): Departure station name or ID
- `to` (required): Arrival station name or ID
- `date`: Travel date in `YYYY-MM-DD` format (default: today)
- `time`: Travel time in `HH:MM` format (default: now)
- `timesel`: `"departure"` or `"arrival"` (default: `"departure"`)
- `transport_type`: `"automatic"`, `"trains"`, `"nointernationaltrains"`, `"all"` (default: `"automatic"`)
- `lang`: `"en"`, `"nl"`, `"fr"`, `"de"` (default: `"en"`)
- `results`: Number of results hint (1-12, default: 6, not guaranteed)

### get_liveboard

Show real-time departures or arrivals at a station.

**Parameters:**
- `station` (required): Station name (e.g., `"Antwerpen-Berchem"`)
- `station_id`: Alternative: station ID like `"BE.NMBS.008821121"` (takes precedence)
- `arrdep`: `"departure"` or `"arrival"` (default: `"departure"`)
- `date`: Date in `YYYY-MM-DD` format (default: today)
- `time`: Time in `HH:MM` format (default: now)
- `alerts`: Include train-level alerts (default: true)
- `lang`: Language (default: `"en"`)

### get_vehicle

Track a specific train's route, stops, and delays.

**Parameters:**
- `vehicle_id` (required): Train ID (e.g., `"IC1832"`, `"IC 1832"`, or `"BE.NMBS.IC1832"`)
- `date`: Date in `YYYY-MM-DD` format (default: today)
- `lang`: Language (default: `"en"`)

### search_stations

Look up station names and IDs.

**Parameters:**
- `query` (required): Partial station name to search for
- `lang`: Language (default: `"en"`)

### get_disturbances

Check for current disruptions and planned track works.

**Parameters:**
- `lang`: Language (default: `"en"`)
- `line_break`: Character for line breaks in descriptions (e.g., `"\n"`)

### get_composition

Get the carriage layout of a train (experimental endpoint).

**Parameters:**
- `vehicle_id` (required): Train ID (e.g., `"S51507"`)
- `lang`: Language (default: `"en"`)
- `data`: `""` for curated fields (default), `"all"` for raw data

## Station IDs

Format: `BE.NMBS.XXXXXXXXX` (9-digit NMBS identifier)

Examples:
- `BE.NMBS.008821121` = Antwerpen-Berchem
- `BE.NMBS.008812005` = Bruxelles-Midi/Brussel-Zuid
- `BE.NMBS.008822228` = Sint-Katelijne-Waver

Station names work directly in most tools — the API does server-side fuzzy matching. Use `search_stations` when fuzzy matching fails.

## Response Fields

### Delay
- `delay`: Seconds of delay as string (e.g., `"180"` = 3 minutes)
- Formatted as `"on time"` or `"+X min"`

### Platform
- `platform`: Platform number
- `platforminfo.normal`: `"1"` = as planned, `"0"` = changed
- When changed: displayed as `"4 (changed)"` (original platform not provided by API)

### Cancellation
- `canceled`: `"0"` or `"1"`
- `left`: `"0"` or `"1"` (train has departed)
- `arrived`: `"0"` or `"1"` (train has arrived)

### Occupancy
- `low` / `medium` / `high` / `unknown`

## Time Formats

**Input (to API):**
- Date: `DDMMYY` (e.g., `280526` for May 28, 2026)
- Time: `HHMM` (e.g., `0830`)

**Output (from API):**
- Timestamps: Unix epoch seconds (e.g., `1779962040`)
- Tools convert to ISO 8601 automatically

## Train Types

| Prefix | Meaning | Example |
|--------|---------|---------|
| IC | InterCity | IC 2611 |
| L | Local/Stop | L 2882 |
| S1-S44+ | S-train (suburban) | S1 1959 |
| EC | EuroCity | EC 9228 |
| EUR | Eurostar | EUR 9123 |
| P | Peak/Extra | P 1234 |
| ICE | InterCity Express | ICE 123 |
| THA | Thalys | THA 9321 |

## Disturbance Types

- `planned`: Scheduled track works (Infrabel maintenance)
- `disturbance`: Unplanned disruptions

## Common Pitfalls

1. **Date format:** Always use `YYYY-MM-DD` in tools (converted to `DDMMYY` internally)
2. **Station names:** Use `search_stations` to find exact names if fuzzy matching fails
3. **Platform changes:** API doesn't show original platform — only that it changed
4. **Canceled trains:** Check `canceled` field before displaying departure/arrival info
5. **S-train numbers:** Use `vehicleinfo.shortname` for correct display (e.g., "S1 1959")

## Examples

### Find trains from Antwerp to Brussels
```
search_connections(from="Antwerpen-Berchem", to="Bruxelles-Midi")
```

### What's leaving from Mechelen now?
```
get_liveboard(station="Mechelen", arrdep="departure")
```

### Is train IC 2611 on time?
```
get_vehicle(vehicle_id="IC2611")
```

### Any disruptions today?
```
get_disturbances(lang="en")
```

## Composability

This MCP server is general-purpose and composes well with other MCP servers:
- **Outlook MCP:** Read calendar → auto-query trains for upcoming events
- **Alarm MCP:** Set wake-up alarms based on train departure times
- **Location MCP:** Find nearest station to user's location
