const orsService = require('../services/ors.service');
const weatherService = require('../services/weather.service');

class TripController {
  async planTrip(req, res) {
    try {
      const { start, end } = req.body;

      if (!start || !end || !start.lat || !start.lng || !end.lat || !end.lng) {
        return res.status(400).json({
          error: 'Invalid request. Please provide start and end coordinates with lat and lng.'
        });
      }

      const [routeData, weatherData] = await Promise.all([
        orsService.getWalkingRoute(start, end),
        weatherService.getCurrentWeather(start.lat, start.lng)
      ]);

      const response = {
        trip: [
          {
            mode: 'foot-walking',
            distance_km: routeData.distance_km,
            duration_min: routeData.duration_min,
            cost: 0
          }
        ],
        total_distance_km: routeData.distance_km,
        total_duration_min: routeData.duration_min,
        total_cost: 0,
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
}

module.exports = new TripController();