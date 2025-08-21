const express = require('express');
const tripController = require('../controllers/trip.controller');

const router = express.Router();

router.post('/plan', tripController.planTrip);

module.exports = router;