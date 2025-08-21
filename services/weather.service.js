const axios = require('axios');
const config = require('../config/api.config');

class WeatherService {
  constructor() {
    this.client = axios.create({
      baseURL: config.weather.baseUrl,
      timeout: config.weather.timeout
    });
  }

  async getCurrentWeather(lat, lng) {
    try {
      console.log('Attempting to fetch weather data...');
      const locationName = await this.getLocationName(lat, lng);
      console.log(`Location: ${locationName}`);
      
      const response = await this.client.get('/v1/rest/datastore/F-C0032-001', {
        params: {
          Authorization: config.weather.apiKey,
          format: 'JSON',
          locationName: locationName
        }
      });

      const locationData = response.data.records.location[0];
      const weatherElements = locationData.weatherElement;
      
      const temperature = weatherElements.find(el => el.elementName === 'MinT');
      const rainfall = weatherElements.find(el => el.elementName === 'PoP6h');
      
      const rainfallValue = parseFloat(rainfall.time[0].parameter.parameterName);
      const condition = rainfallValue > 0 ? '雨' : '晴';
      
      return {
        temperature_c: parseFloat(temperature.time[0].parameter.parameterName),
        condition: condition
      };
    } catch (error) {
      console.error('Weather API Error:', error.response?.data || error.message);
      console.log('Using fallback weather data');
      
      return {
        temperature_c: 25.0,
        condition: '晴'
      };
    }
  }

  async getLocationName(lat, lng) {
    const locations = {
      '台北市': { minLat: 25.0, maxLat: 25.2, minLng: 121.4, maxLng: 121.7 },
      '新北市': { minLat: 24.6, maxLat: 25.3, minLng: 121.3, maxLng: 122.0 },
      '桃園市': { minLat: 24.8, maxLat: 25.3, minLng: 121.0, maxLng: 121.5 },
      '台中市': { minLat: 24.0, maxLat: 24.5, minLng: 120.4, maxLng: 121.0 },
      '台南市': { minLat: 22.6, maxLat: 23.4, minLng: 120.0, maxLng: 120.5 },
      '高雄市': { minLat: 22.4, maxLat: 23.1, minLng: 120.1, maxLng: 120.7 }
    };

    for (const [city, bounds] of Object.entries(locations)) {
      if (lat >= bounds.minLat && lat <= bounds.maxLat && 
          lng >= bounds.minLng && lng <= bounds.maxLng) {
        return city;
      }
    }
    
    return '台北市';
  }
}

module.exports = new WeatherService();