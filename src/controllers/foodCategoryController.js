const FoodCategory = require("../models/foodCategoryModel");
const Restaurant = require("../models/restaurantModel");
const { Op } = require("sequelize");

exports.createCategory = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const {
      name,
      description,
      status,
    } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    // Check restaurant
    const restaurant = await Restaurant.findByPk(restaurantId);



    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Check owner
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to create category",
      });
    }

    // Check duplicate category
    const categoryExists = await FoodCategory.findOne({
      where: {
        restaurant_id: restaurantId,
        name,
      },
    });

    if (categoryExists) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    // Create category
    const category = await FoodCategory.create({
      restaurant_id: restaurantId,
      name,
      description,
      status: status || "active",
    });

    return res.status(201).json({
      success: true,
      message: "Food category created successfully",
      data: category,
    });

  } catch (error) {
    console.error("Create Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};



exports.getRestaurantCategories = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const offset = (page - 1) * limit;

    const {
      search,
      status,
    } = req.query;

    // Check restaurant
    const restaurant = await Restaurant.findByPk(restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    const where = {
      restaurant_id: restaurantId,
    };

    // Search
    if (search) {
      where.name = {
        [Op.like]: `%${search}%`,
      };
    }

    // Status filter
    if (status) {
      where.status = status;
    }

    const {
      rows,
      count,
    } = await FoodCategory.findAndCountAll({
      where,

      limit,

      offset,

      order: [
        ["id", "DESC"],
      ],
    });

    return res.status(200).json({
      success: true,

      total: count,

      current_page: page,

      total_pages: Math.ceil(count / limit),

      data: rows,
    });

  } catch (error) {
    console.error(
      "Get Restaurant Categories Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await FoodCategory.findByPk(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Food category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });

  } catch (error) {
    console.error(
      "Get Category Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      status,
    } = req.body;

    // Find category
    const category = await FoodCategory.findByPk(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Food category not found",
      });
    }

    // Find restaurant
    const restaurant = await Restaurant.findByPk(
      category.restaurant_id
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Authorization
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this category",
      });
    }

    // Duplicate category name
    if (name && name !== category.name) {

      const categoryExists = await FoodCategory.findOne({
        where: {
          restaurant_id: category.restaurant_id,
          name,
        },
      });

      if (categoryExists) {
        return res.status(409).json({
          success: false,
          message: "Category name already exists",
        });
      }
    }

    await category.update({
      name: name ?? category.name,
      description: description ?? category.description,
      status: status ?? category.status,
    });

    return res.status(200).json({
      success: true,
      message: "Food category updated successfully",
      data: category,
    });

  } catch (error) {
    console.error(
      "Update Category Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.updateCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const { status } = req.body;

    // Validation
    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive",
      });
    }

    const category = await FoodCategory.findByPk(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Food category not found",
      });
    }

    const restaurant = await Restaurant.findByPk(
      category.restaurant_id
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Authorization
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update category status",
      });
    }

    await category.update({
      status,
    });

    return res.status(200).json({
      success: true,
      message: `Category ${status} successfully`,
      data: category,
    });

  } catch (error) {
    console.error(
      "Update Category Status Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await FoodCategory.findByPk(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Food category not found",
      });
    }

    const restaurant = await Restaurant.findByPk(
      category.restaurant_id
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Authorization
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this category",
      });
    }

    await category.destroy();

    return res.status(200).json({
      success: true,
      message: "Food category deleted successfully",
    });

  } catch (error) {
    console.error(
      "Delete Category Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};