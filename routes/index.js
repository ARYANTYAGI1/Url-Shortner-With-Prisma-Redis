const express = require('express');
const router = express.Router();
const userRoutes = require('./user');
const urlRoutes = require('./url');

router.use('/api/user', userRoutes);
router.use('/api/url', urlRoutes);

module.exports = router;
