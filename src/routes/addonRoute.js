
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

router.get(
  "/index/:restaurantId",
  authenticate,
  addonController.getRestaurantAddons
);

router.get(
  "/show/:id",
  authenticate,
  addonController.getAddonById
);

router.put(
  "/update/:id",
  authenticate,
  addonController.updateAddon
);

router.patch(
  "/availability/:id",
  authenticate,
  addonController.updateAddonAvailability
);

router.delete(
  "/delete/:id",
  authenticate,
  addonController.deleteAddon
);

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
