const { Op } = require("sequelize");

const Addon = require("../models/addonModel");
const FoodAddon = require("../models/foodAddonModel");
const FoodItem = require("../models/foodItemModel");
const Restaurant = require("../models/restaurantModel");
const sequelize = require("../config/database");



const checkRestaurantAccess = async (restaurantId, user) => {
  const restaurant = await Restaurant.findByPk(restaurantId);

  if (!restaurant) {
    return {
      error: "Restaurant not found",
      status: 404,
    };
  }

  if (
    user.role !== "admin" &&
    String(restaurant.owner_id) !== String(user.id)
  ) {
    return {
      error: "You are not authorized",
      status: 403,
    };
  }

  return { restaurant };
};



exports.createAddon = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { name, price, is_available } = req.body || {};

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Addon name is required",
      });
    }

    if (
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid addon price is required",
      });
    }

    if (
      is_available !== undefined &&
      typeof is_available !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "is_available must be a boolean",
      });
    }

    const access = await checkRestaurantAccess(
      restaurantId,
      req.user
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    const existingAddon = await Addon.findOne({
      where: {
        restaurant_id: restaurantId,
        name: name.trim(),
      },
    });

    if (existingAddon) {
      return res.status(409).json({
        success: false,
        message: "Addon already exists",
      });
    }

    const addon = await Addon.create({
      restaurant_id: restaurantId,
      name: name.trim(),
      price,
      is_available: is_available ?? true,
    });

    return res.status(201).json({
      success: true,
      message: "Addon created successfully",
      data: addon,
    });

  } catch (error) {
    console.error("Create Addon Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
