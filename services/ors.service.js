const axios = require('axios');
const config = require('../config/api.config');
const pricingService = require('./pricing.service');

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
      const distance_km = parseFloat((properties.distance / 1000).toFixed(2));
      const duration_min = Math.round(properties.duration / 60);
      
      return {
        distance_km: distance_km,
        duration_min: duration_min,
        cost: pricingService.calculateCost('foot-walking', distance_km, duration_min),
        geometry: route.geometry
      };
    } catch (error) {
      console.error('ORS API Error:', error.response?.data || error.message);
      throw new Error('Failed to get walking route from ORS API');
    }
  }

  async getCyclingRoute(start, end) {
    try {
      const response = await this.client.post('/v2/directions/cycling-regular/geojson', {
        coordinates: [
          [start.lng, start.lat],
          [end.lng, end.lat]
        ],
        format: 'geojson'
      });

      const route = response.data.features[0];
      const properties = route.properties.segments[0];
      const distance_km = parseFloat((properties.distance / 1000).toFixed(2));
      const duration_min = Math.round(properties.duration / 60);
      
      return {
        distance_km: distance_km,
        duration_min: duration_min,
        cost: pricingService.calculateCost('cycling-regular', distance_km, duration_min),
        geometry: route.geometry
      };
    } catch (error) {
      console.error('ORS API Error:', error.response?.data || error.message);
      throw new Error('Failed to get cycling route from ORS API');
    }
  }

  async getTaxiRoute(start, end) {
    try {
      const response = await this.client.post('/v2/directions/driving-car/geojson', {
        coordinates: [
          [start.lng, start.lat],
          [end.lng, end.lat]
        ],
        format: 'geojson'
      });

      const route = response.data.features[0];
      const properties = route.properties.segments[0];
      const distance_km = parseFloat((properties.distance / 1000).toFixed(2));
      const duration_min = Math.round(properties.duration / 60);
      
      return {
        distance_km: distance_km,
        duration_min: duration_min,
        cost: pricingService.calculateCost('taxi', distance_km, duration_min),
        geometry: route.geometry
      };
    } catch (error) {
      console.error('ORS API Error:', error.response?.data || error.message);
      throw new Error('Failed to get taxi route from ORS API');
    }
  }

}

module.exports = new ORSService();