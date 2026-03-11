# OpenClaw Flight Searcher

Flight search integration for OpenClaw using Amadeus API.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and add your Amadeus credentials:
```bash
cp .env.example .env
```

3. Get your Amadeus API keys at [developers.amadeus.com](https://developers.amadeus.com)

## Usage

```javascript
const { searchFlights } = require('./src');

const flights = await searchFlights('GRU', 'JFK', '2026-04-15');
console.log(flights);
```

## Amadeus Free Tier

- 500 search requests/month free
- $0.03-0.05 per search after limit

## License

MIT