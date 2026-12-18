
const express = require("express");
const router = express.Router();

const addonController = require("../controllers/addonController");
const { authenticate } = require("../middleware/authMiddleware");

// Restaurant Addon APIs

router.post(
  "/createAddon/:restaurantId",
  authenticate,
  addonController.createAddon
);

// router.get(
//   "/restaurants/:restaurantId/addons",
//   authMiddleware,
//   addonController.getRestaurantAddons
// );

// router.get(
//   "/addons/:id",
//   authMiddleware,
//   addonController.getAddonById
// );

// router.put(
//   "/addons/:id",
//   authMiddleware,
//   addonController.updateAddon
// );

// router.patch(
//   "/addons/:id/availability",
//   authMiddleware,
//   addonController.updateAddonAvailability
// );

// router.delete(
//   "/addons/:id",
//   authMiddleware,
//   addonController.deleteAddon
// );

// // Food Addon APIs

// router.post(
//   "/foods/:foodId/addons",
//   authMiddleware,
//   addonController.attachAddonsToFood
// );

// router.get(
//   "/foods/:foodId/addons",
//   authMiddleware,
//   addonController.getFoodAddons
// );

// router.delete(
//   "/foods/:foodId/addons/:addonId",
//   authMiddleware,
//   addonController.detachAddonFromFood
// );

module.exports = router;
