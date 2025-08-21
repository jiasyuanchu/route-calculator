const orsService = require('../services/ors.service');
const weatherService = require('../services/weather.service');

class TripController {
  planTrip = async (req, res) => {
    try {
      const { start, end, passengers = 1 } = req.body;

      if (!start || !end || !start.lat || !start.lng || !end.lat || !end.lng) {
        return res.status(400).json({
          error: 'Invalid request. Please provide start and end coordinates with lat and lng.'
        });
      }

      if (passengers < 1 || !Number.isInteger(passengers)) {
        return res.status(400).json({
          error: 'Invalid passengers count. Must be a positive integer.'
        });
      }

      const [routeData, weatherData] = await Promise.all([
        orsService.getWalkingRoute(start, end),
        weatherService.getCurrentWeather(start.lat, start.lng)
      ]);

      const recommendedMode = this.getRecommendedMode(routeData.distance_km, weatherData.condition);
      const tripData = await this.getTripData(start, end, recommendedMode);
      const groupTripData = this.calculateGroupTrip(tripData, recommendedMode, passengers);

      const response = {
        trip: [
          {
            mode: recommendedMode,
            vehicles: groupTripData.vehicles,
            distance_km: tripData.distance_km,
            duration_min: tripData.duration_min,
            cost: groupTripData.totalCost
          }
        ],
        total_distance_km: tripData.distance_km,
        total_duration_min: tripData.duration_min,
        total_cost: groupTripData.totalCost,
        weather: weatherData
      };

      res.json(response);
    } catch (error) {
      console.error('Trip planning error:', error.message);
      res.status(500).json({
        error: 'Failed to plan trip. Please try again later.'
      });
    }
  }

  getRecommendedMode(distance_km, condition) {
    if (condition === '雨' || distance_km > 20) {
      return 'taxi';
    }
    if (distance_km >= 5 && distance_km <= 20) {
      return 'cycling-regular';
    }
    return 'foot-walking';
  }

  async getTripData(start, end, mode) {
    switch (mode) {
      case 'foot-walking':
        return await orsService.getWalkingRoute(start, end);
      case 'cycling-regular':
        return await orsService.getCyclingRoute(start, end);
      case 'taxi':
        return await orsService.getTaxiRoute(start, end);
      default:
        return await orsService.getWalkingRoute(start, end);
    }
  }

  calculateGroupTrip(tripData, mode, passengers) {
    switch (mode) {
      case 'foot-walking':
        return {
          vehicles: 0,
          totalCost: 0
        };
      case 'cycling-regular':
        return {
          vehicles: passengers,
          totalCost: tripData.cost * passengers
        };
      case 'taxi':
        const taxiCount = Math.ceil(passengers / 4);
        return {
          vehicles: taxiCount,
          totalCost: tripData.cost * taxiCount
        };
      default:
        return {
          vehicles: 1,
          totalCost: tripData.cost
        };
    }
  }
}

module.exports = new TripController();