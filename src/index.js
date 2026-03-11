require('dotenv').config();
const amadeus = require('./amadeus');

async function searchFlights(origin, destination, date) {
  try {
    const response = await amadeus.shopping.flightOffersSearch.get({
      originLocationCode: origin,
      destinationLocationCode: destination,
      departureDate: date,
      adults: 1,
      max: 5
    });

    return response.data;
  } catch (error) {
    console.error('Flight search error:', error);
    throw error;
  }
}

module.exports = { searchFlights };