const weatherService = require('../../services/weather.service');

describe('WeatherService', () => {
  describe('getLocationName', () => {
    test('should return correct city for Taipei coordinates', async () => {
      expect(await weatherService.getLocationName(25.05, 121.55)).toBe('台北市');
      expect(await weatherService.getLocationName(25.1, 121.6)).toBe('台北市');
      expect(await weatherService.getLocationName(25.0, 121.4)).toBe('台北市');
    });

    test('should return correct city for New Taipei coordinates', async () => {
      expect(await weatherService.getLocationName(24.8, 121.4)).toBe('新北市');
      expect(await weatherService.getLocationName(25.2, 121.8)).toBe('新北市');
    });

    test('should return correct city for Taoyuan coordinates', async () => {
      expect(await weatherService.getLocationName(25.0, 121.2)).toBe('桃園市');
      expect(await weatherService.getLocationName(25.0, 121.1)).toBe('桃園市');
    });

    test('should return correct city for Taichung coordinates', async () => {
      expect(await weatherService.getLocationName(24.2, 120.6)).toBe('台中市');
      expect(await weatherService.getLocationName(24.3, 120.8)).toBe('台中市');
    });

    test('should return correct city for Tainan coordinates', async () => {
      expect(await weatherService.getLocationName(23.0, 120.2)).toBe('台南市');
      expect(await weatherService.getLocationName(23.2, 120.3)).toBe('台南市');
    });

    test('should return correct city for Kaohsiung coordinates', async () => {
      expect(await weatherService.getLocationName(22.5, 120.6)).toBe('高雄市');
      expect(await weatherService.getLocationName(22.4, 120.2)).toBe('高雄市');
    });

    test('should return default city for coordinates outside defined areas', async () => {
      expect(await weatherService.getLocationName(26.0, 122.0)).toBe('台北市');
      expect(await weatherService.getLocationName(21.0, 119.0)).toBe('台北市');
      expect(await weatherService.getLocationName(0, 0)).toBe('台北市');
    });

    test('should handle boundary conditions correctly', async () => {
      // Taipei boundaries
      expect(await weatherService.getLocationName(25.0, 121.4)).toBe('台北市');
      expect(await weatherService.getLocationName(25.2, 121.7)).toBe('台北市');
      
      // Just outside Taipei boundaries should fall to other cities or default
      expect(await weatherService.getLocationName(24.9, 121.3)).toBe('新北市');
    });
  });
});