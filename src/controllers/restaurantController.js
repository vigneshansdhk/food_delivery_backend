const Restaurant = require("../models/restaurantModel");
const { Op } = require("sequelize");
const RestaurantImage = require("../models/restaurantImageModel");
const Cuisine = require("../models/cuisineModel");
const RestaurantCuisine = require("../models/restaurantCuisineModel");

exports.createRestaurant = async (req, res) => {
  try {
    const {
      name,
      description,
      phone,
      email,
      address,
      city,
      state,
      country,
      pincode,
      latitude,
      longitude,
      opening_time,
      closing_time,
      is_open,
    } = req.body;

    // Required field validation
    if (
      !name ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !country ||
      !pincode ||
      !opening_time ||
      !closing_time
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    // Check if restaurant already exists with same phone
    const restaurantExists = await Restaurant.findOne({
      where: {
        phone,
      },
    });

    if (restaurantExists) {
      return res.status(409).json({
        success: false,
        message: "Restaurant already exists with this phone number.",
      });
    }

    // Create restaurant
    const restaurant = await Restaurant.create({
      owner_id: req.user.id, // From JWT middleware
      name,
      description,
      phone,
      email,
      address,
      city,
      state,
      country,
      pincode,
      latitude,
      longitude,
      opening_time,
      closing_time,
      is_open: is_open ?? true,
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Restaurant created successfully.",
      data: restaurant,
    });
  } catch (error) {
    console.error("Create Restaurant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


exports.getRestaurantById = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: restaurant
    });

  } catch (error) {
    console.error("Get Restaurant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};

exports.updateRestaurant = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      phone,
      email,
      address,
      city,
      state,
      country,
      pincode,
      latitude,
      longitude,
      opening_time,
      closing_time,
      is_open,
    } = req.body;

    // Check restaurant exists
    const restaurant = await Restaurant.findByPk(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    // Only owner or admin can update
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this restaurant.",
      });
    }

    // Check duplicate phone
    if (phone && phone !== restaurant.phone) {
      const phoneExists = await Restaurant.findOne({
        where: { phone },
      });

      if (phoneExists) {
        return res.status(409).json({
          success: false,
          message: "Phone number already exists.",
        });
      }
    }

    // Check duplicate email
    if (email && email !== restaurant.email) {
      const emailExists = await Restaurant.findOne({
        where: { email },
      });

      if (emailExists) {
        return res.status(409).json({
          success: false,
          message: "Email already exists.",
        });
      }
    }

    // Update restaurant
    await restaurant.update({
      name,
      description,
      phone,
      email,
      address,
      city,
      state,
      country,
      pincode,
      latitude,
      longitude,
      opening_time,
      closing_time,
      is_open,
    });

    return res.status(200).json({
      success: true,
      message: "Restaurant updated successfully.",
      data: restaurant,
    });

  } catch (error) {
    console.error("Update Restaurant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


exports.getMyRestaurant = async (req, res) => {
  try {

    const restaurants = await Restaurant.findAll({
      where: {
        owner_id: req.user.id
      },
      order: [["id", "DESC"]]
    });

    return res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });

  } catch (error) {
    console.error("Get My Restaurant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};


exports.getRestaurantList = async (req, res) => {
  try {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { search, city, status } = req.query;

    const where = {};

    if (search) {
      where.name = {
        [Op.like]: `%${search}%`
      };
    }

    if (city) {
      where.city = city;
    }

    if (status) {
      where.status = status;
    }

    const { rows, count } = await Restaurant.findAndCountAll({
      where,
      limit,
      offset,
      order: [["id", "DESC"]]
    });

    return res.status(200).json({
      success: true,
      total: count,
      current_page: page,
      total_pages: Math.ceil(count / limit),
      data: rows
    });

  } catch (error) {

    console.error("Restaurant List Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });

  }
};

exports.updateRestaurantStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_open } = req.body;

    if (typeof is_open !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_open must be true or false",
      });
    }

    const restaurant = await Restaurant.findByPk(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Only owner or admin can change status
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this restaurant",
      });
    }

    await restaurant.update({
      is_open,
    });

    return res.status(200).json({
      success: true,
      message: `Restaurant is now ${is_open ? "open" : "closed"}`,
      data: restaurant,
    });
  } catch (error) {
    console.error("Update Restaurant Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.deleteRestaurant = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Only owner or admin can delete
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this restaurant",
      });
    }

    await restaurant.destroy();

    return res.status(200).json({
      success: true,
      message: "Restaurant deleted successfully",
    });
  } catch (error) {
    console.error("Delete Restaurant Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


exports.uploadRestaurantImages = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Only owner or admin
    if (
      req.user.role !== "admin" &&
      restaurant.owner_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to upload images",
      });
    }
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one image",
      });
    }

    const images = req.files.map((file) => ({
      restaurant_id: id,
      image: file.filename,
    }));

    const restaurantImages = await RestaurantImage.bulkCreate(images);

    return res.status(201).json({
      success: true,
      message: "Restaurant images uploaded successfully",
      data: restaurantImages,
    });
  } catch (error) {
    console.error("Upload Restaurant Images Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};