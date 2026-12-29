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

//index

exports.getRestaurantAddons = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const {
      page = 1,
      limit = 10,
      search,
      is_available,
    } = req.query;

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

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(
      100,
      Math.max(1, Number(limit) || 10)
    );

    const where = {
      restaurant_id: restaurantId,
    };

    if (search) {
      where.name = {
        [Op.like]: `%${search}%`,
      };
    }

    if (is_available !== undefined) {
      if (!["true", "false"].includes(is_available)) {
        return res.status(400).json({
          success: false,
          message: "Invalid is_available value",
        });
      }

      where.is_available = is_available === "true";
    }

    const { count, rows } = await Addon.findAndCountAll({
      where,
      limit: limitNumber,
      offset: (pageNumber - 1) * limitNumber,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(count / limitNumber),
      },
    });

  } catch (error) {
    console.error("Get Restaurant Addons Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


// Get Addon by ID


exports.getAddonById = async (req, res) => {
  try {
    const { id } = req.params;

    const addon = await Addon.findByPk(id);

    if (!addon) {
      return res.status(404).json({
        success: false,
        message: "Addon not found",
      });
    }

    const access = await checkRestaurantAccess(
      addon.restaurant_id,
      req.user
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    return res.status(200).json({
      success: true,
      data: addon,
    });

  } catch (error) {
    console.error("Get Addon Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


// Update Addon

exports.updateAddon = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price } = req.body;

    const addon = await Addon.findByPk(id);

    if (!addon) {
      return res.status(404).json({
        success: false,
        message: "Addon not found",
      });
    }

    const access = await checkRestaurantAccess(
      addon.restaurant_id,
      req.user
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Addon name cannot be empty",
      });
    }

    if (
      price !== undefined &&
      (
        price === "" ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid addon price is required",
      });
    }

    if (name !== undefined) {
      const existingAddon = await Addon.findOne({
        where: {
          restaurant_id: addon.restaurant_id,
          name: name.trim(),
          id: { [Op.ne]: id },
        },
      });

      if (existingAddon) {
        return res.status(409).json({
          success: false,
          message: "Addon name already exists",
        });
      }
    }

    await addon.update({
      ...(name !== undefined && { name: name.trim() }),
      ...(price !== undefined && { price }),
    });

    return res.status(200).json({
      success: true,
      message: "Addon updated successfully",
      data: addon,
    });

  } catch (error) {
    console.error("Update Addon Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// availability


exports.updateAddonAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_available } = req.body;

    if (typeof is_available !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_available must be true or false",
      });
    }

    const addon = await Addon.findByPk(id);

    if (!addon) {
      return res.status(404).json({
        success: false,
        message: "Addon not found",
      });
    }

    const access = await checkRestaurantAccess(
      addon.restaurant_id,
      req.user
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    await addon.update({ is_available });

    return res.status(200).json({
      success: true,
      message: "Addon availability updated successfully",
      data: addon,
    });

  } catch (error) {
    console.error("Update Addon Availability Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


//  Delete 


exports.deleteAddon = async (req, res) => {
  try {
    const { id } = req.params;

    const addon = await Addon.findByPk(id);

    if (!addon) {
      return res.status(404).json({
        success: false,
        message: "Addon not found",
      });
    }

    const access = await checkRestaurantAccess(
      addon.restaurant_id,
      req.user
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    await addon.destroy();

    return res.status(200).json({
      success: true,
      message: "Addon deleted successfully",
    });

  } catch (error) {
    console.error("Delete Addon Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


exports.attachAddonsToFood = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { foodId } = req.params;
    const { addon_ids } = req.body;

    if (
      !Array.isArray(addon_ids) ||
      addon_ids.length === 0 ||
      !addon_ids.every(
        id => Number.isSafeInteger(Number(id)) && Number(id) > 0
      )
    ) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "Valid addon_ids array is required",
      });
    }

    const uniqueAddonIds = [...new Set(addon_ids.map(Number))];

    const food = await FoodItem.findByPk(foodId);

    if (!food) {
      await transaction.rollback();

      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    const access = await checkRestaurantAccess(
      food.restaurant_id,
      req.user
    );

    if (access.error) {
      await transaction.rollback();

      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    // Check addons belong to same restaurant
    const addons = await Addon.findAll({
      where: {
        id: {
          [Op.in]: uniqueAddonIds,
        },
        restaurant_id: food.restaurant_id,
      },
      transaction,
    });

    if (addons.length !== uniqueAddonIds.length) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "One or more addons are invalid",
      });
    }

    // Remove existing mappings
    await FoodAddon.destroy({
      where: {
        food_item_id: foodId,
      },
      transaction,
    });

    // Create new mappings
    const mappings = uniqueAddonIds.map(addonId => ({
      food_item_id: foodId,
      addon_id: addonId,
    }));

    await FoodAddon.bulkCreate(mappings, {
      transaction,
    });

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: "Addons assigned to food successfully",
      data: mappings,
    });

  } catch (error) {
    await transaction.rollback();

    console.error("Attach Food Addons Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};



exports.getFoodAddons = async (req, res) => {
  try {
    const { foodId } = req.params;

    const food = await FoodItem.findByPk(foodId);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    const addons = await food.getAddons({
      attributes: [
        "id",
        "name",
        "price",
        "is_available",
      ],
      joinTableAttributes: [],
    });

    return res.status(200).json({
      success: true,
      data: addons,
    });

  } catch (error) {
    console.error("Get Food Addons Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};



exports.detachAddonFromFood = async (req, res) => {
  try {
    const { foodId, addonId } = req.params;

    const food = await FoodItem.findByPk(foodId);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    const access = await checkRestaurantAccess(
      food.restaurant_id,
      req.user
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    const mapping = await FoodAddon.findOne({
      where: {
        food_item_id: foodId,
        addon_id: addonId,
      },
    });

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Food addon mapping not found",
      });
    }

    await mapping.destroy();

    return res.status(200).json({
      success: true,
      message: "Addon removed from food successfully",
    });

  } catch (error) {
    console.error("Detach Food Addon Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


