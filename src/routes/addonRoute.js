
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

router.post(
  "/attach/:foodId",
  authenticate,
  addonController.attachAddonsToFood
);

router.get(
  "/get-all-attach/:foodId",
  authenticate,
  addonController.getFoodAddons
);

router.delete(
  "/detach/:foodId/:addonId",
  authenticate,
  addonController.detachAddonFromFood
);

module.exports = router;
