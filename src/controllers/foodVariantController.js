const FoodVariant = require("../models/foodVariantModel");
const FoodItem = require("../models/foodItemModel");
const Restaurant = require("../models/restaurantModel");



exports.createFoodVariant = async (req, res) => {
  try {
    const { foodId } = req.params;
    const { name, price, is_available } = req.body || {};

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Variant name is required",
      });
    }

    if (
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid variant price is required",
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

    // Find food item
    const food = await FoodItem.findByPk(foodId);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    // Find restaurant
    const restaurant = await Restaurant.findByPk(
      food.restaurant_id
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Owner or admin authorization
    if (
      req.user.role !== "admin" &&
      String(restaurant.owner_id) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized",
      });
    }

    // Check duplicate variant
    const existingVariant = await FoodVariant.findOne({
      where: {
        food_item_id: foodId,
        name: name.trim(),
      },
    });

    if (existingVariant) {
      return res.status(409).json({
        success: false,
        message: "Variant already exists",
      });
    }

    const variant = await FoodVariant.create({
      food_item_id: foodId,
      name: name.trim(),
      price,
      is_available: is_available ?? true,
    });

    return res.status(201).json({
      success: true,
      message: "Food variant created successfully",
      data: variant,
    });

  } catch (error) {
    console.error("Create Food Variant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


//index api

exports.getFoodVariants = async (req, res) => {
  try {
    const { foodId } = req.params;

    const food = await FoodItem.findByPk(foodId);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    const variants = await FoodVariant.findAll({
      where: {
        food_item_id: foodId,
      },
      order: [["id", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      data: variants,
    });

  } catch (error) {
    console.error("Get Food Variants Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

//show api

exports.getFoodVariantById = async (req, res) => {
  try {
    const { id } = req.params;

    const variant = await FoodVariant.findByPk(id, {
      include: [
        {
          model: FoodItem,
          as: "food",
          attributes: [
            "id",
            "name",
            "restaurant_id",
            "base_price",
          ],
        },
      ],
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Food variant not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: variant,
    });

  } catch (error) {
    console.error("Get Food Variant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// Update a food variant

exports.updateFoodVariant = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price } = req.body;

    const variant = await FoodVariant.findByPk(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Food variant not found",
      });
    }

    const food = await FoodItem.findByPk(
      variant.food_item_id
    );

    const restaurant = await Restaurant.findByPk(
      food.restaurant_id
    );

    if (
      req.user.role !== "admin" &&
      String(restaurant.owner_id) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized",
      });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Variant name cannot be empty",
      });
    }

    if (
      price !== undefined &&
      (
        price === "" ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid variant price is required",
      });
    }

    if (name !== undefined) {
      const existingVariant = await FoodVariant.findOne({
        where: {
          food_item_id: variant.food_item_id,
          name: name.trim(),
          id: { [require("sequelize").Op.ne]: id },
        },
      });

      if (existingVariant) {
        return res.status(409).json({
          success: false,
          message: "Variant name already exists",
        });
      }
    }

    await variant.update({
      ...(name !== undefined && { name: name.trim() }),
      ...(price !== undefined && { price }),
    });

    return res.status(200).json({
      success: true,
      message: "Food variant updated successfully",
      data: variant,
    });

  } catch (error) {
    console.error("Update Food Variant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

//update availability


exports.updateFoodVariantAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_available } = req.body;

    if (typeof is_available !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_available must be true or false",
      });
    }

    const variant = await FoodVariant.findByPk(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Food variant not found",
      });
    }

    const food = await FoodItem.findByPk(
      variant.food_item_id
    );

    const restaurant = await Restaurant.findByPk(
      food.restaurant_id
    );

    if (
      req.user.role !== "admin" &&
      String(restaurant.owner_id) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized",
      });
    }

    await variant.update({ is_available });

    return res.status(200).json({
      success: true,
      message: "Variant availability updated successfully",
      data: variant,
    });

  } catch (error) {
    console.error("Update Variant Availability Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


//delete 

exports.deleteFoodVariant = async (req, res) => {
  try {
    const { id } = req.params;

    const variant = await FoodVariant.findByPk(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Food variant not found",
      });
    }

    const food = await FoodItem.findByPk(
      variant.food_item_id
    );

    const restaurant = await Restaurant.findByPk(
      food.restaurant_id
    );

    if (
      req.user.role !== "admin" &&
      String(restaurant.owner_id) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized",
      });
    }

    await variant.destroy();

    return res.status(200).json({
      success: true,
      message: "Food variant deleted successfully",
    });

  } catch (error) {
    console.error("Delete Food Variant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

