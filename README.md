# MaaS Trip Planning API MVP

A smart **Mobility as a Service (MaaS)** trip planning API that integrates multiple transport modes with real-time weather data to provide intelligent route recommendations for both individual and group travel.

## 🚀 Features

### Core Functionality
- **Intelligent Transport Selection**: Automatically recommends optimal transport mode based on distance and weather conditions
- **Multi-Modal Support**: Walking, cycling, and taxi routing via OpenRouteService (ORS) API
- **Real-Time Weather Integration**: Taiwan Central Weather Administration API for weather-aware routing
- **Group Travel Support**: Smart vehicle allocation and cost calculation for multiple passengers

### Business Logic
| Condition | Distance | Weather | Recommended Mode |
|-----------|----------|---------|------------------|
| Short trips | < 5km | Sunny | 🚶 Walking (Free) |
| Medium trips | 5-20km | Sunny | 🚴 Cycling (₹10 base + ₹10/30min) |
| Long trips | > 20km | Any | 🚖 Taxi (₹85 base + ₹25/km) |
| Any distance | Any | Rainy | 🚖 Taxi |

### Group Travel Features
- **Walking**: 0 vehicles, free for any number of passengers
- **Cycling**: 1 bike per passenger, cost multiplied by passenger count
- **Taxi**: Math.ceil(passengers ÷ 4) vehicles needed, cost per vehicle

## 📋 API Reference

### Endpoint
```http
POST /api/v1/trip/plan
```

### Request Format
```json
{
  "start": {
    "lat": 25.0330,
    "lng": 121.5654
  },
  "end": {
    "lat": 25.0478,
    "lng": 121.5170
  },
  "passengers": 5
}
```

### Response Format
```json
{
  "trip": [
    {
      "mode": "taxi",
      "vehicles": 2,
      "distance_km": 2.5,
      "duration_min": 8,
      "cost": 270
    }
  ],
  "total_distance_km": 2.5,
  "total_duration_min": 8,
  "total_cost": 270,
  "weather": {
    "temperature_c": 25.5,
    "condition": "晴"
  }
}
```

## 🛠️ Tech Stack

- **Backend**: Node.js + Express.js
- **External APIs**: 
  - OpenRouteService (ORS) for route calculations
  - Taiwan Central Weather Administration for weather data
- **Testing**: Jest with 97.05% code coverage
- **Architecture**: Service-oriented with separate pricing, weather, and routing services

## 📁 Project Structure

```
route-calculate/
├── server.js                 # Express server entry point
├── routes/
│   └── trip.js              # Trip planning routes
├── controllers/
│   └── trip.controller.js   # Business logic controller
├── services/
│   ├── ors.service.js       # OpenRouteService integration
│   ├── weather.service.js   # Weather API integration
│   └── pricing.service.js   # Cost calculation service
├── config/
│   └── api.config.js        # API configuration
├── tests/
│   └── unit/                # Unit tests (Jest)
├── coverage/                # Test coverage reports
└── postman_collection.json # API testing collection
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- ORS API key (free at [openrouteservice.org](https://openrouteservice.org))
- Taiwan Weather API key (free at [opendata.cwa.gov.tw](https://opendata.cwa.gov.tw))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd route-calculate
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your API keys:
   ```env
   PORT=3000
   ORS_API_KEY=your_ors_api_key_here
   ORS_BASE_URL=https://api.openrouteservice.org
   WEATHER_API_KEY=your_taiwan_weather_api_key_here
   WEATHER_BASE_URL=https://opendata.cwa.gov.tw/api
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Test the API**
   ```bash
   curl -X POST http://localhost:3000/api/v1/trip/plan \
   -H "Content-Type: application/json" \
   -d '{
     "start": {"lat": 25.0330, "lng": 121.5654},
     "end": {"lat": 25.0478, "lng": 121.5170},
     "passengers": 2
   }'
   ```

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage
```
--------------------|---------|----------|---------|---------|
File                | % Stmts | % Branch | % Funcs | % Lines |
--------------------|---------|----------|---------|---------|
All files           |   97.05 |    96.55 |     100 |   97.05 |
 trip.controller.js |   97.05 |    96.55 |     100 |   97.05 |
--------------------|---------|----------|---------|---------|
```

### Import Postman Collection
1. Open Postman
2. Import `postman_collection.json`
3. Update the `base_url` variable if needed
4. Test all endpoints including group travel scenarios

## 📖 API Documentation

### Health Check
```http
GET /
```
Returns API status and available endpoints.

### Trip Planning
```http
POST /api/v1/trip/plan
```

**Parameters:**
- `start` (required): Object with `lat` and `lng` coordinates
- `end` (required): Object with `lat` and `lng` coordinates  
- `passengers` (optional): Number of passengers (default: 1, min: 1)

**Response Fields:**
- `trip`: Array with trip details including mode, vehicles, distance, duration, and cost
- `total_distance_km`: Total trip distance in kilometers
- `total_duration_min`: Total trip duration in minutes
- `total_cost`: Total cost in local currency
- `weather`: Current weather conditions at starting location

## 💰 Pricing Model

### Walking (foot-walking)
- **Cost**: Always free
- **Vehicles**: 0

### Cycling (cycling-regular)
- **Base Fee**: ₹10 for first 30 minutes
- **Additional**: ₹10 per additional 30-minute period
- **Group**: Cost multiplied by number of passengers

### Taxi (taxi)
- **Base Fare**: ₹85
- **Distance Rate**: ₹25 per kilometer
- **Group**: Cost multiplied by number of vehicles needed (4 passengers per vehicle)

## 🌍 Supported Locations

Currently supports Taiwan locations with city mapping:
- 台北市 (Taipei City)
- 新北市 (New Taipei City) 
- 桃園市 (Taoyuan City)
- 台中市 (Taichung City)
- 台南市 (Tainan City)
- 高雄市 (Kaohsiung City)

## 🔧 Development

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run test suite
- `npm run test:coverage` - Generate test coverage report

### Adding New Features
1. Create feature branch from `main`
2. Implement changes following existing patterns
3. Add comprehensive unit tests
4. Ensure coverage stays above 95%
5. Update Postman collection if API changes
6. Submit pull request

## 🐛 Troubleshooting

### Common Issues

**Port 3000 already in use:**
```bash
lsof -ti:3000 | xargs kill
# Or change PORT in .env file
```

**API key errors:**
- Verify API keys are correctly set in `.env`
- Check API key validity and quotas
- Ensure Weather API URL is `opendata.cwa.gov.tw` (not the old `cwb` domain)

**Test failures:**
- Run `npm test` to identify specific failures
- Check that all mocks are properly configured
- Verify test data matches expected city boundaries

## 📄 License

This project is licensed under the MIT License - see the package.json file for details.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For issues and questions:
- Check the troubleshooting section above
- Review existing GitHub issues
- Create a new issue with detailed description

---

**Built with ❤️ using Node.js and modern MaaS principles**