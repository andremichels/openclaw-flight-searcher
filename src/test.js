require('dotenv').config();
const { searchFlights } = require('./src');

async function test() {
  if (!process.env.AMADEUS_API_KEY || !process.env.AMADEUS_API_SECRET) {
    console.log('⚠️ Set AMADEUS_API_KEY and AMADEUS_API_SECRET in .env');
    return;
  }

  console.log('🔍 Searching flights GRU → JFK...');
  
  try {
    const flights = await searchFlights('GRU', 'JFK', '2026-04-15');
    console.log(`✅ Found ${flights.length} flights`);
    console.log(JSON.stringify(flights, null, 2));
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

test();