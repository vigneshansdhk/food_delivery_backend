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