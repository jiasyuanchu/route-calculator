class PricingService {
  calculateCost(mode, distance_km, duration_min) {
    switch (mode) {
      case 'foot-walking':
        return this.calculateWalkingCost();
      case 'cycling-regular':
        return this.calculateCyclingCost(duration_min);
      case 'taxi':
        return this.calculateTaxiCost(distance_km);
      default:
        return 0;
    }
  }

  calculateWalkingCost() {
    return 0;
  }

  calculateCyclingCost(duration_min) {
    const baseFee = 10;
    const additionalPeriods = Math.max(0, Math.ceil((duration_min - 30) / 30));
    const additionalFee = additionalPeriods * 10;
    
    return baseFee + additionalFee;
  }

  calculateTaxiCost(distance_km) {
    const baseFare = 85;
    const perKmRate = 25;
    
    const totalCost = baseFare + (distance_km * perKmRate);
    return Math.round(totalCost);
  }
}

module.exports = new PricingService();