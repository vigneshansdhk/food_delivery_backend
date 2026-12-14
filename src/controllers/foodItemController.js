const { Op } = require("sequelize");

const FoodItem = require("../models/foodItemModel");
const FoodCategory = require("../models/foodCategoryModel");
const Restaurant = require("../models/restaurantModel");


exports.createFoodItem = async (req, res) => {
    try {
        const { restaurantId } = req.params;



        const {
            category_id,
            name,
            description,
            base_price,
            is_veg,
            is_available,
        } = req.body;



        // Required validation
        if (
            !category_id ||
            !name ||
            base_price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "category_id, name and base_price are required",
            });
        }

        // Check restaurant
        const restaurant = await Restaurant.findByPk(
            restaurantId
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
                message: "You are not authorized to create food items",
            });
        }

        // console.log("check" ,category_id , restaurantId);

        // Check category
        const category = await FoodCategory.findOne({
            where: {
                id: category_id,
                restaurant_id: restaurantId,
            },
        });


        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found for this restaurant",
            });
        }

        // Check duplicate food
        const foodExists = await FoodItem.findOne({
            where: {
                restaurant_id: restaurantId,
                name,
            },
        });

        if (foodExists) {
            return res.status(409).json({
                success: false,
                message: "Food item already exists",
            });
        }

        // Create food
        const food = await FoodItem.create({
            restaurant_id: restaurantId,
            category_id,
            name,
            description,
            base_price,
            is_veg: is_veg ?? false,
            is_available: is_available ?? true,
            status: "active",
        });

        return res.status(201).json({
            success: true,
            message: "Food item created successfully",
            data: food,
        });

    } catch (error) {
        console.error("Create Food Item Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};


exports.getFoodItemById = async (req, res) => {
    try {
        const { id } = req.params;

        const food = await FoodItem.findByPk(id, {
            include: [
                {
                    model: FoodCategory,
                    as: "category",
                    attributes: [
                        "id",
                        "name",
                        "description",
                    ],
                },
            ],
        });

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food item not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: food,
        });

    } catch (error) {
        console.error("Get Food Item Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};

exports.getRestaurantFoodItems = async (req, res) => {
    try {
        const { restaurantId } = req.params;

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const offset = (page - 1) * limit;

        const {
            search,
            category_id,
            is_veg,
            is_available,
            status,
        } = req.query;

        // Check restaurant
        const restaurant = await Restaurant.findByPk(
            restaurantId
        );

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

        // Category filter
        if (category_id) {
            where.category_id = category_id;
        }

        // Veg filter
        if (is_veg !== undefined) {
            where.is_veg = is_veg === "true";
        }

        // Availability
        if (is_available !== undefined) {
            where.is_available = is_available === "true";
        }

        // Status
        if (status) {
            where.status = status;
        }

        const {
            rows,
            count,
        } = await FoodItem.findAndCountAll({
            where,

            include: [
                {
                    model: FoodCategory,
                    as: "category",
                    attributes: [
                        "id",
                        "name",
                    ],
                },
            ],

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
            "Get Restaurant Food Items Error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};


// Update Food Item


exports.updateFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            category_id,
            name,
            description,
            base_price,
            is_veg,
        } = req.body;

        // Find food item
        const food = await FoodItem.findByPk(id);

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

        // Check owner or admin
        if (
            req.user.role !== "admin" &&
            restaurant.owner_id !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this food item",
            });
        }

        // Validate category
        if (category_id !== undefined) {
            const category = await FoodCategory.findOne({
                where: {
                    id: category_id,
                    restaurant_id: food.restaurant_id,
                },
            });

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found in this restaurant",
                });
            }
        }

        // Check duplicate food name
        if (name !== undefined) {
            const existingFood = await FoodItem.findOne({
                where: {
                    restaurant_id: food.restaurant_id,
                    name,
                    id: { [Op.ne]: id },
                },
            });

            if (existingFood) {
                return res.status(409).json({
                    success: false,
                    message: "Food item name already exists",
                });
            }
        }

        // Update food item
        await food.update({
            ...(category_id !== undefined && { category_id }),
            ...(name !== undefined && { name }),
            ...(description !== undefined && { description }),
            ...(base_price !== undefined && { base_price }),
            ...(is_veg !== undefined && { is_veg }),
        });

        return res.status(200).json({
            success: true,
            message: "Food item updated successfully",
            data: food,
        });

    } catch (error) {
        console.error("Update Food Item Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};

// Update Food Item Status
exports.updateFoodItemStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status value. Must be 'active' or 'inactive'.",
            });
        }

        // Find food item
        const food = await FoodItem.findByPk(id);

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

        // Check owner or admin
        if (
            req.user.role !== "admin" &&
            restaurant.owner_id !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this food item status",
            });
        }

        // Update status
        await food.update({ status });

        return res.status(200).json({
            success: true,
            message: "Food item status updated successfully",
            data: food,
        });

    } catch (error) {
        console.error("Update Food Item Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};

// Delete Food Item
exports.deleteFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        // Find food item
        const food = await FoodItem.findByPk(id);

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

        // Check owner or admin
        if (
            req.user.role !== "admin" &&
            restaurant.owner_id !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this food item",
            });
        }

        // Delete food item
        await food.destroy();

        return res.status(200).json({
            success: true,
            message: "Food item deleted successfully",
        });

    } catch (error) {
        console.error("Delete Food Item Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};

