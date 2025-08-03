const express = require('express');
const router = express.Router();
const { getAllDevices } = require('../controllers/deviceController');

router.get('/', getAllDevices);

module.exports = router;