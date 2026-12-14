const express = require('express');

const authRoutes = require('./authRoute');
const restaurantRoutes = require('./restaurantRoute');
const foodCategoryRoutes = require('./foodCategoryRoute');



const router = express.Router();

router.use('/auth', authRoutes);
router.use('/restaurant', restaurantRoutes);
router.use('/category', foodCategoryRoutes);

module.exports = router;