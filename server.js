const express = require('express');
const cors = require('cors');
require('dotenv').config();

const tripRoutes = require('./routes/trip');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/v1/trip', tripRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'MaaS Trip Planning API MVP',
    version: '1.0.0',
    endpoints: {
      'POST /api/v1/trip/plan': 'Plan a trip with walking routes and weather info'
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});