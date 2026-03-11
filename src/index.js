require('dotenv').config();
const amadeus = require('./amadeus');
const aerodatabox = require('./aerodatabox');

/**
 * Search for flight prices (Amadeus - Paid API)
 * @param {string} origin - IATA origin airport code (e.g., 'GRU')
 * @param {string} destination - IATA destination airport code (e.g., 'JFK')
 * @param {string} date - Departure date (YYYY-MM-DD)
 * @returns {Promise<Array>} Flight offers with prices
 */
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

/**
 * Get flight status/arrivals (Aerodatabox - Free API)
 * @param {string} airportCode - IATA airport code (e.g., 'GRU')
 * @param {string} fromTime - ISO datetime start (e.g., '2026-04-15T10:00:00')
 * @param {string} toTime - ISO datetime end (e.g., '2026-04-15T14:00:00')
 * @returns {Promise<Array>} Flight arrival data
 */
async function getFlightStatus(airportCode, fromTime, toTime) {
  return aerodatabox.getFlightStatus(airportCode, fromTime, toTime, 'arrivals');
}

module.exports = { 
  searchFlights,
  getFlightStatus,
  // Re-export aerodatabox functions for direct access
  ...aerodatabox
};