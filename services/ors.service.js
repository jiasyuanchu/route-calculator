const axios = require('axios');
const config = require('../config/api.config');

class ORSService {
  constructor() {
    this.client = axios.create({
      baseURL: config.ors.baseUrl,
      timeout: config.ors.timeout,
      headers: {
        'Authorization': config.ors.apiKey,
        'Content-Type': 'application/json'
      }
    });
  }

  async getWalkingRoute(start, end) {
    try {
      const response = await this.client.post('/v2/directions/foot-walking/geojson', {
        coordinates: [
          [start.lng, start.lat],
          [end.lng, end.lat]
        ],
        format: 'geojson'
      });

      const route = response.data.features[0];
      const properties = route.properties.segments[0];
      
      return {
        distance_km: parseFloat((properties.distance / 1000).toFixed(2)),
        duration_min: Math.round(properties.duration / 60),
        geometry: route.geometry
      };
    } catch (error) {
      console.error('ORS API Error:', error.response?.data || error.message);
      throw new Error('Failed to get walking route from ORS API');
    }
  }
}

module.exports = new ORSService();