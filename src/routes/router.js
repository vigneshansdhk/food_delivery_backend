const express = require('express');

const authRoutes = require('./authRoute');
const restaurantRoutes = require('./restaurantRoute');
const foodCategoryRoutes = require('./foodCategoryRoute');
const foodVariantRoutes = require("./foodVariantRoute");
const addonRoutes = require("./addonRoute");





const router = express.Router();

router.use('/auth', authRoutes);
router.use('/restaurant', restaurantRoutes);
router.use('/category', foodCategoryRoutes);
router.use("/food-variant", foodVariantRoutes);
router.use("/addon", addonRoutes);

module.exports = router;