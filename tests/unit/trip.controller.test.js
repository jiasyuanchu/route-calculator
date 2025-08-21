const TripController = require('../../controllers/trip.controller');

// Mock the services
jest.mock('../../services/ors.service');
jest.mock('../../services/weather.service');

const orsService = require('../../services/ors.service');
const weatherService = require('../../services/weather.service');

describe('TripController', () => {
  let mockReq, mockRes, tripController;

  beforeEach(() => {
    // Create a new instance for testing
    tripController = new (require('../../controllers/trip.controller').constructor)();
    
    mockReq = {
      body: {}
    };
    
    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('getRecommendedMode', () => {
    test('should recommend taxi for rainy weather regardless of distance', () => {
      expect(tripController.getRecommendedMode(1, '雨')).toBe('taxi');
      expect(tripController.getRecommendedMode(10, '雨')).toBe('taxi');
      expect(tripController.getRecommendedMode(25, '雨')).toBe('taxi');
    });

    test('should recommend taxi for distance > 20km regardless of weather', () => {
      expect(tripController.getRecommendedMode(21, '晴')).toBe('taxi');
      expect(tripController.getRecommendedMode(25, '晴')).toBe('taxi');
      expect(tripController.getRecommendedMode(50, '晴')).toBe('taxi');
    });

    test('should recommend cycling for 5-20km in sunny weather', () => {
      expect(tripController.getRecommendedMode(5, '晴')).toBe('cycling-regular');
      expect(tripController.getRecommendedMode(10, '晴')).toBe('cycling-regular');
      expect(tripController.getRecommendedMode(15, '晴')).toBe('cycling-regular');
      expect(tripController.getRecommendedMode(20, '晴')).toBe('cycling-regular');
    });

    test('should recommend walking for < 5km in sunny weather', () => {
      expect(tripController.getRecommendedMode(0.5, '晴')).toBe('foot-walking');
      expect(tripController.getRecommendedMode(2, '晴')).toBe('foot-walking');
      expect(tripController.getRecommendedMode(4, '晴')).toBe('foot-walking');
      expect(tripController.getRecommendedMode(4.9, '晴')).toBe('foot-walking');
    });

    test('should handle edge cases', () => {
      expect(tripController.getRecommendedMode(5, '晴')).toBe('cycling-regular');
      expect(tripController.getRecommendedMode(20, '晴')).toBe('cycling-regular');
      expect(tripController.getRecommendedMode(20.1, '晴')).toBe('taxi');
    });
  });

  describe('calculateGroupTrip', () => {
    const mockTripData = {
      distance_km: 10,
      duration_min: 30,
      cost: 100
    };

    describe('Walking group trips', () => {
      test('should return 0 vehicles and 0 cost for any number of passengers', () => {
        expect(tripController.calculateGroupTrip(mockTripData, 'foot-walking', 1))
          .toEqual({ vehicles: 0, totalCost: 0 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'foot-walking', 5))
          .toEqual({ vehicles: 0, totalCost: 0 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'foot-walking', 10))
          .toEqual({ vehicles: 0, totalCost: 0 });
      });
    });

    describe('Cycling group trips', () => {
      test('should calculate vehicles = passengers and multiply cost by passengers', () => {
        expect(tripController.calculateGroupTrip(mockTripData, 'cycling-regular', 1))
          .toEqual({ vehicles: 1, totalCost: 100 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'cycling-regular', 3))
          .toEqual({ vehicles: 3, totalCost: 300 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'cycling-regular', 5))
          .toEqual({ vehicles: 5, totalCost: 500 });
      });
    });

    describe('Taxi group trips', () => {
      test('should calculate correct number of taxis for <= 4 passengers', () => {
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 1))
          .toEqual({ vehicles: 1, totalCost: 100 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 2))
          .toEqual({ vehicles: 1, totalCost: 100 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 4))
          .toEqual({ vehicles: 1, totalCost: 100 });
      });

      test('should calculate correct number of taxis for > 4 passengers', () => {
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 5))
          .toEqual({ vehicles: 2, totalCost: 200 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 6))
          .toEqual({ vehicles: 2, totalCost: 200 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 8))
          .toEqual({ vehicles: 2, totalCost: 200 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 9))
          .toEqual({ vehicles: 3, totalCost: 300 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 12))
          .toEqual({ vehicles: 3, totalCost: 300 });
        
        expect(tripController.calculateGroupTrip(mockTripData, 'taxi', 13))
          .toEqual({ vehicles: 4, totalCost: 400 });
      });
    });

    describe('Default case', () => {
      test('should return default values for unknown mode', () => {
        expect(tripController.calculateGroupTrip(mockTripData, 'unknown', 3))
          .toEqual({ vehicles: 1, totalCost: 100 });
      });
    });
  });

  describe('planTrip', () => {
    const mockRouteData = {
      distance_km: 10,
      duration_min: 30,
      cost: 20
    };

    const mockWeatherData = {
      temperature_c: 25,
      condition: '晴'
    };

    beforeEach(() => {
      orsService.getWalkingRoute.mockResolvedValue(mockRouteData);
      weatherService.getCurrentWeather.mockResolvedValue(mockWeatherData);
    });

    describe('Input validation', () => {
      test('should return 400 for missing coordinates', async () => {
        mockReq.body = {
          start: { lat: 25.0330 },
          end: { lng: 121.5170 }
        };

        await tripController.planTrip(mockReq, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          error: 'Invalid request. Please provide start and end coordinates with lat and lng.'
        });
      });

      test('should return 400 for invalid passenger count', async () => {
        mockReq.body = {
          start: { lat: 25.0330, lng: 121.5654 },
          end: { lat: 25.0478, lng: 121.5170 },
          passengers: -1
        };

        await tripController.planTrip(mockReq, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          error: 'Invalid passengers count. Must be a positive integer.'
        });
      });

      test('should return 400 for non-integer passenger count', async () => {
        mockReq.body = {
          start: { lat: 25.0330, lng: 121.5654 },
          end: { lat: 25.0478, lng: 121.5170 },
          passengers: 2.5
        };

        await tripController.planTrip(mockReq, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          error: 'Invalid passengers count. Must be a positive integer.'
        });
      });
    });

    describe('Successful trip planning', () => {
      test('should plan trip with default passengers = 1', async () => {
        mockReq.body = {
          start: { lat: 25.0330, lng: 121.5654 },
          end: { lat: 25.0478, lng: 121.5170 }
        };

        // Mock cycling route for 10km sunny weather
        orsService.getCyclingRoute.mockResolvedValue(mockRouteData);

        await tripController.planTrip(mockReq, mockRes);

        expect(orsService.getWalkingRoute).toHaveBeenCalled();
        expect(weatherService.getCurrentWeather).toHaveBeenCalledWith(25.0330, 121.5654);
        expect(orsService.getCyclingRoute).toHaveBeenCalled();
        
        expect(mockRes.json).toHaveBeenCalledWith({
          trip: [{
            mode: 'cycling-regular',
            vehicles: 1,
            distance_km: 10,
            duration_min: 30,
            cost: 20
          }],
          total_distance_km: 10,
          total_duration_min: 30,
          total_cost: 20,
          weather: mockWeatherData
        });
      });

      test('should plan trip for multiple passengers with cycling', async () => {
        mockReq.body = {
          start: { lat: 25.0330, lng: 121.5654 },
          end: { lat: 25.0478, lng: 121.5170 },
          passengers: 3
        };

        // Mock cycling route for 10km sunny weather
        orsService.getCyclingRoute.mockResolvedValue(mockRouteData);

        await tripController.planTrip(mockReq, mockRes);

        expect(orsService.getCyclingRoute).toHaveBeenCalled();
        
        expect(mockRes.json).toHaveBeenCalledWith({
          trip: [{
            mode: 'cycling-regular',
            vehicles: 3,
            distance_km: 10,
            duration_min: 30,
            cost: 60 // 20 * 3 passengers
          }],
          total_distance_km: 10,
          total_duration_min: 30,
          total_cost: 60,
          weather: mockWeatherData
        });
      });

      test('should plan trip for rainy weather with taxi', async () => {
        mockReq.body = {
          start: { lat: 25.0330, lng: 121.5654 },
          end: { lat: 25.0478, lng: 121.5170 },
          passengers: 5
        };

        const rainyWeatherData = { ...mockWeatherData, condition: '雨' };
        weatherService.getCurrentWeather.mockResolvedValue(rainyWeatherData);

        const mockTaxiData = { ...mockRouteData, cost: 200 };
        orsService.getTaxiRoute.mockResolvedValue(mockTaxiData);

        await tripController.planTrip(mockReq, mockRes);

        expect(orsService.getTaxiRoute).toHaveBeenCalled();
        
        expect(mockRes.json).toHaveBeenCalledWith({
          trip: [{
            mode: 'taxi',
            vehicles: 2, // Math.ceil(5/4) = 2
            distance_km: 10,
            duration_min: 30,
            cost: 400 // 200 * 2 cars
          }],
          total_distance_km: 10,
          total_duration_min: 30,
          total_cost: 400,
          weather: rainyWeatherData
        });
      });

      test('should plan walking trip for short distance', async () => {
        const shortRouteData = { ...mockRouteData, distance_km: 3 };
        orsService.getWalkingRoute.mockResolvedValue(shortRouteData);

        mockReq.body = {
          start: { lat: 25.0330, lng: 121.5654 },
          end: { lat: 25.0478, lng: 121.5170 },
          passengers: 3
        };

        await tripController.planTrip(mockReq, mockRes);

        // Should call walking route twice - once for initial distance check, once for final route
        expect(orsService.getWalkingRoute).toHaveBeenCalled();

        expect(mockRes.json).toHaveBeenCalledWith({
          trip: [{
            mode: 'foot-walking',
            vehicles: 0,
            distance_km: 3,
            duration_min: 30,
            cost: 0
          }],
          total_distance_km: 3,
          total_duration_min: 30,
          total_cost: 0,
          weather: mockWeatherData
        });
      });
    });

    describe('Error handling', () => {
      test('should handle service errors gracefully', async () => {
        mockReq.body = {
          start: { lat: 25.0330, lng: 121.5654 },
          end: { lat: 25.0478, lng: 121.5170 }
        };

        orsService.getWalkingRoute.mockRejectedValue(new Error('API Error'));

        await tripController.planTrip(mockReq, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({
          error: 'Failed to plan trip. Please try again later.'
        });
      });
    });
  });
});