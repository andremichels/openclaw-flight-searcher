# OpenClaw Flight Searcher

Flight search integration for OpenClaw using a hybrid approach.

## Architecture

This project uses a **hybrid model** to optimize costs while providing comprehensive flight information:

### Phase 1: Flight Status (Free)
- **Provider:** Aerodatabox (RapidAPI)
- **Data:** Real-time flight arrivals/departures, status (on time, delayed, cancelled)
- **Cost:** Free tier - 100 requests/day
- **Endpoint:** `https://aerodatabox.p.rapidapi.com/flights/{airport}/arrivals/{from}/{to}`

### Phase 2: Prices (Future)
- **Provider:** Amadeus (paid API)
- **Data:** Flight prices, fare classes, booking links
- **Cost:** $0.03-0.05 per search after free tier (500/month free)
- **Status:** Reserved for future implementation

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and configure:

**For Flight Status (Aerodatabox):**
```bash
# Get free API keys at https://rapidapi.com/aerodatabox
RAPIDAPI_KEY=your_rapidapi_key
RAPIDAPI_HOST=aerodatabox.p.rapidapi.com
```

**For Future Price Integration (Amadeus):**
```bash
# Get keys at https://developers.amadeus.com
AMADEUS_API_KEY=your_amadeus_key
AMADEUS_API_SECRET=your_amadeus_secret
```

## Usage

### Flight Status (Aerodatabox)

```javascript
const { getFlightStatus } = require('./src/aerodatabox');

// Get arrivals for GRU airport for a specific time window
const arrivals = await getFlightStatus('GRU', '2026-04-15T10:00:00', '2026-04-15T14:00:00');
console.log(arrivals);
```

### Output Example

```json
[
  {
    "flightNumber": "AA1234",
    "airline": "American Airlines",
    "origin": "MIA",
    "scheduledTime": "2026-04-15T11:30:00Z",
    "estimatedTime": "2026-04-15T11:45:00Z",
    "status": "delayed",
    "gate": "B12",
    "terminal": "2"
  }
]
```

## API Limits

| Provider | Free Tier | After Limit |
|----------|-----------|-------------|
| Aerodatabox | 100 req/day | Not available (free only) |
| Amadeus | 500 req/month | $0.03-0.05/req |

## License

MIT