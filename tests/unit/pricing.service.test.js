const pricingService = require('../../services/pricing.service');

describe('PricingService', () => {
  describe('calculateCost', () => {
    describe('Walking costs', () => {
      test('should return 0 for foot-walking regardless of distance and duration', () => {
        expect(pricingService.calculateCost('foot-walking', 1, 10)).toBe(0);
        expect(pricingService.calculateCost('foot-walking', 5, 50)).toBe(0);
        expect(pricingService.calculateCost('foot-walking', 20, 200)).toBe(0);
      });
    });

    describe('Cycling costs', () => {
      test('should return 10 for duration <= 30 minutes', () => {
        expect(pricingService.calculateCost('cycling-regular', 5, 30)).toBe(10);
        expect(pricingService.calculateCost('cycling-regular', 3, 25)).toBe(10);
        expect(pricingService.calculateCost('cycling-regular', 1, 15)).toBe(10);
      });

      test('should add 10 for each additional 30-minute period', () => {
        // 31-60 minutes = 1 additional period
        expect(pricingService.calculateCost('cycling-regular', 8, 31)).toBe(20);
        expect(pricingService.calculateCost('cycling-regular', 10, 45)).toBe(20);
        expect(pricingService.calculateCost('cycling-regular', 12, 60)).toBe(20);
        
        // 61-90 minutes = 2 additional periods
        expect(pricingService.calculateCost('cycling-regular', 15, 61)).toBe(30);
        expect(pricingService.calculateCost('cycling-regular', 18, 90)).toBe(30);
        
        // 91-120 minutes = 3 additional periods
        expect(pricingService.calculateCost('cycling-regular', 20, 91)).toBe(40);
        expect(pricingService.calculateCost('cycling-regular', 25, 120)).toBe(40);
      });

      test('should handle edge cases correctly', () => {
        expect(pricingService.calculateCost('cycling-regular', 1, 1)).toBe(10);
        expect(pricingService.calculateCost('cycling-regular', 1, 0)).toBe(10);
      });
    });

    describe('Taxi costs', () => {
      test('should calculate base fare + distance cost correctly', () => {
        // Base fare = 85, per km = 25
        expect(pricingService.calculateCost('taxi', 0, 10)).toBe(85); // base fare only
        expect(pricingService.calculateCost('taxi', 1, 5)).toBe(110); // 85 + 25
        expect(pricingService.calculateCost('taxi', 2, 8)).toBe(135); // 85 + 50
        expect(pricingService.calculateCost('taxi', 5, 15)).toBe(210); // 85 + 125
        expect(pricingService.calculateCost('taxi', 10, 20)).toBe(335); // 85 + 250
      });

      test('should handle decimal distances correctly', () => {
        expect(pricingService.calculateCost('taxi', 1.5, 6)).toBe(123); // 85 + 37.5 = 122.5 → 123
        expect(pricingService.calculateCost('taxi', 2.3, 8)).toBe(143); // 85 + 57.5 = 142.5 → 143
      });

      test('should handle edge cases', () => {
        expect(pricingService.calculateCost('taxi', 0.1, 2)).toBe(88); // 85 + 2.5 = 87.5 → 88
      });
    });

    describe('Default case', () => {
      test('should return 0 for unknown mode', () => {
        expect(pricingService.calculateCost('unknown-mode', 10, 30)).toBe(0);
        expect(pricingService.calculateCost('', 5, 20)).toBe(0);
        expect(pricingService.calculateCost(null, 3, 15)).toBe(0);
      });
    });
  });

  describe('Individual calculation methods', () => {
    describe('calculateWalkingCost', () => {
      test('should always return 0', () => {
        expect(pricingService.calculateWalkingCost()).toBe(0);
      });
    });

    describe('calculateCyclingCost', () => {
      test('should calculate cycling costs correctly', () => {
        expect(pricingService.calculateCyclingCost(30)).toBe(10);
        expect(pricingService.calculateCyclingCost(31)).toBe(20);
        expect(pricingService.calculateCyclingCost(60)).toBe(20);
        expect(pricingService.calculateCyclingCost(61)).toBe(30);
        expect(pricingService.calculateCyclingCost(90)).toBe(30);
        expect(pricingService.calculateCyclingCost(91)).toBe(40);
      });

      test('should handle edge cases', () => {
        expect(pricingService.calculateCyclingCost(0)).toBe(10);
        expect(pricingService.calculateCyclingCost(1)).toBe(10);
        expect(pricingService.calculateCyclingCost(29)).toBe(10);
      });
    });

    describe('calculateTaxiCost', () => {
      test('should calculate taxi costs correctly', () => {
        expect(pricingService.calculateTaxiCost(0)).toBe(85);
        expect(pricingService.calculateTaxiCost(1)).toBe(110);
        expect(pricingService.calculateTaxiCost(2)).toBe(135);
        expect(pricingService.calculateTaxiCost(10)).toBe(335);
      });

      test('should round correctly', () => {
        expect(pricingService.calculateTaxiCost(1.5)).toBe(123);
        expect(pricingService.calculateTaxiCost(2.7)).toBe(153);
      });
    });
  });
});