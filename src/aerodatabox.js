/**
 * Aerodatabox Integration for Flight Status
 * 
 * Provides real-time flight status (arrivals/departures) using Aerodatabox API.
 * Free tier: 100 requests/day
 * 
 * Endpoint: https://aerodatabox.p.rapidapi.com/flights/{airport}/arrivals/{from}/{to}
 */

const axios = require('axios');

/**
 * Get flight arrivals for an airport within a time window
 * @param {string} airportCode - IATA airport code (e.g., 'GRU', 'JFK', 'LGW')
 * @param {string} fromTime - ISO datetime start (e.g., '2026-04-15T10:00:00')
 * @param {string} toTime - ISO datetime end (e.g., '2026-04-15T14:00:00')
 * @returns {Promise<Array>} Array of flight arrival data
 */
async function getArrivals(airportCode, fromTime, toTime) {
  const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
  const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'aerodatabox.p.rapidapi.com';

  if (!RAPIDAPI_KEY) {
    throw new Error('RAPIDAPI_KEY is required. Get it at https://rapidapi.com/aerodatabox');
  }

  const url = `https://${RAPIDAPI_HOST}/flights/${airportCode}/arrivals/${fromTime}/${toTime}`;

  try {
    const response = await axios.get(url, {
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST
      }
    });

    return parseFlightData(response.data, 'arrival');
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 429) {
        throw new Error('API rate limit exceeded (100 requests/day on free tier)');
      } else if (status === 401) {
        throw new Error('Invalid API key. Check your RapidAPI key.');
      } else if (status === 404) {
        throw new Error(`Airport not found: ${airportCode}`);
      }
      throw new Error(`API error: ${status} - ${error.response.statusText}`);
    }
    throw new Error(`Failed to fetch flight data: ${error.message}`);
  }
}

/**
 * Get flight departures for an airport within a time window
 * @param {string} airportCode - IATA airport code (e.g., 'GRU', 'JFK', 'LGW')
 * @param {string} fromTime - ISO datetime start (e.g., '2026-04-15T10:00:00')
 * @param {string} toTime - ISO datetime end (e.g., '2026-04-15T14:00:00')
 * @returns {Promise<Array>} Array of flight departure data
 */
async function getDepartures(airportCode, fromTime, toTime) {
  const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
  const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'aerodatabox.p.rapidapi.com';

  if (!RAPIDAPI_KEY) {
    throw new Error('RAPIDAPI_KEY is required. Get it at https://rapidapi.com/aerodatabox');
  }

  const url = `https://${RAPIDAPI_HOST}/flights/${airportCode}/departures/${fromTime}/${toTime}`;

  try {
    const response = await axios.get(url, {
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST
      }
    });

    return parseFlightData(response.data, 'departure');
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 429) {
        throw new Error('API rate limit exceeded (100 requests/day on free tier)');
      } else if (status === 401) {
        throw new Error('Invalid API key. Check your RapidAPI key.');
      } else if (status === 404) {
        throw new Error(`Airport not found: ${airportCode}`);
      }
      throw new Error(`API error: ${status} - ${error.response.statusText}`);
    }
    throw new Error(`Failed to fetch flight data: ${error.message}`);
  }
}

/**
 * Get flight status (arrival or departure) based on airport and time
 * @param {string} airportCode - IATA airport code
 * @param {string} fromTime - ISO datetime start
 * @param {string} toTime - ISO datetime end
 * @param {string} type - 'arrivals' or 'departures'
 * @returns {Promise<Array>} Array of flight data
 */
async function getFlightStatus(airportCode, fromTime, toTime, type = 'arrivals') {
  if (type === 'departures') {
    return getDepartures(airportCode, fromTime, toTime);
  }
  return getArrivals(airportCode, fromTime, toTime);
}

/**
 * Parse raw Aerodatabox response into standardized format
 * @param {Object} data - Raw API response
 * @param {string} type - 'arrival' or 'departure'
 * @returns {Array} Parsed flight data
 */
function parseFlightData(data, type) {
  const flights = data || [];
  
  return flights.map(flight => {
    const airline = flight.airline?.name || 'Unknown';
    const number = flight.number || flight.flight || 'N/A';
    
    if (type === 'arrival') {
      return {
        flightNumber: number,
        airline: airline,
        origin: flight.airport?.origin?.iata || flight.airport?.origin?.icao || 'Unknown',
        destination: flight.airport?.destination?.iata || airportCode,
        scheduledTime: flight.arrival?.scheduledTimeUtc || flight.arrival?.scheduledTime || null,
        estimatedTime: flight.arrival?.estimatedTimeUtc || flight.arrival?.estimatedTime || null,
        actualTime: flight.arrival?.actualTimeUtc || flight.arrival?.actualTime || null,
        status: parseStatus(flight.arrival?.status),
        terminal: flight.arrival?.terminal || null,
        gate: flight.arrival?.gate || null,
        baggage: flight.arrival?.baggage || null,
        delay: flight.arrival?.delay || null
      };
    } else {
      return {
        flightNumber: number,
        airline: airline,
        origin: flight.airport?.origin?.iata || airportCode,
        destination: flight.airport?.destination?.iata || flight.airport?.destination?.icao || 'Unknown',
        scheduledTime: flight.departure?.scheduledTimeUtc || flight.departure?.scheduledTime || null,
        estimatedTime: flight.departure?.estimatedTimeUtc || flight.departure?.estimatedTime || null,
        actualTime: flight.departure?.actualTimeUtc || flight.departure?.actualTime || null,
        status: parseStatus(flight.departure?.status),
        terminal: flight.departure?.terminal || null,
        gate: flight.departure?.gate || null,
        delay: flight.departure?.delay || null
      };
    }
  });
}

/**
 * Parse flight status to standard format
 * @param {string} status - Raw status from API
 * @returns {string} Normalized status
 */
function parseStatus(status) {
  if (!status) return 'unknown';
  
  const statusLower = status.toLowerCase();
  
  if (statusLower.includes('land') || statusLower.includes('arrived')) {
    return 'arrived';
  } else if (statusLower.includes('delay') || statusLower.includes('delayed')) {
    return 'delayed';
  } else if (statusLower.includes('cancel') || statusLower.includes('cancelled')) {
    return 'cancelled';
  } else if (statusLower.includes('board') || statusLower.includes('boarding')) {
    return 'boarding';
  } else if (statusLower.includes('gate')) {
    return 'at_gate';
  } else if (statusLower.includes('sched') || statusLower.includes('expected')) {
    return 'scheduled';
  } else if (statusLower.includes('flight')) {
    return 'in_flight';
  }
  
  return statusLower;
}

module.exports = {
  getArrivals,
  getDepartures,
  getFlightStatus
};