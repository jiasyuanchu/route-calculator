module.exports = {
  ors: {
    apiKey: process.env.ORS_API_KEY,
    baseUrl: process.env.ORS_BASE_URL || 'https://api.openrouteservice.org',
    timeout: 10000
  },
  weather: {
    apiKey: process.env.WEATHER_API_KEY,
    baseUrl: process.env.WEATHER_BASE_URL || 'https://opendata.cwa.gov.tw/api',
    timeout: 5000
  }
};