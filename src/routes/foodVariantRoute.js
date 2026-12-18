
const express = require("express");
const router = express.Router();

const foodVariantController = require("../controllers/foodVariantController");
const { authenticate } = require("../middleware/authMiddleware");

// Create Variant
router.post(
  "/create/:foodId",
  authenticate,
  foodVariantController.createFoodVariant
);

// Index Variants
router.get(
  "/index/:foodId",
  authenticate,
  foodVariantController.getFoodVariants
);

// // Show Variant
router.get(
  "/show/:id",
  authenticate,
  foodVariantController.getFoodVariantById
);

// // Update Variant
router.put(
  "/update/:id",
  authenticate,
  foodVariantController.updateFoodVariant
);

// // Update Availability
router.patch(
  "/availability/:id",
  authenticate,
  foodVariantController.updateFoodVariantAvailability
);

// // Delete Variant
router.delete(
  "/delete/:id",
  authenticate,
  foodVariantController.deleteFoodVariant
);

module.exports = router;
