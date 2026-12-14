const express = require('express');
const restaurantController = require('../controllers/restaurantController');
const foodItemController = require('../controllers/foodItemController');
const { authenticate } = require('../middleware/authMiddleware');
const upload = require("../middleware/upload");

const router = express.Router();

router.post('/create', authenticate, restaurantController.createRestaurant);
router.get('/get/:id', authenticate, restaurantController.getRestaurantById);
router.put('/update/:id', authenticate, restaurantController.updateRestaurant);
router.get('/:id', authenticate, restaurantController.getMyRestaurant);
router.get('/my/:id', authenticate, restaurantController.getRestaurantList);
router.patch('/:id/status', authenticate, restaurantController.getRestaurantList);
router.delete('/:id', authenticate, restaurantController.deleteRestaurant);
router.post('/:id/images', authenticate,upload.array("files", 5), restaurantController.uploadRestaurantImages);


// food item routes
router.post('/:restaurantId/create-food-item', authenticate, foodItemController.createFoodItem);
router.get('/:restaurantId/food-items', authenticate, foodItemController.getRestaurantFoodItems);
router.get('/:restaurantId/show-food-item/:id', authenticate, foodItemController.getFoodItemById);
// router.put('/:restaurantId/food-item/:id', authenticate, foodItemController.updateFoodItem);
// router.patch('/:restaurantId/food-item/:id/status', authenticate, foodItemController.updateFoodItemStatus);
// router.delete('/:restaurantId/food-item/:id', authenticate, foodItemController.deleteFoodItem);

module.exports = router;