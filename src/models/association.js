const User = require("./userModel");

const Restaurant = require("./restaurantModel");
const RestaurantImage = require("./restaurantImageModel");
const Cuisine = require("./cuisineModel");
const RestaurantCuisine = require("./restaurantCuisineModel");

const FoodCategory = require("./foodCategoryModel");
const FoodItem = require("./foodItemModel");
const FoodVariant = require("./foodVariantModel");
const Addon = require("./addonModel");
const FoodAddon = require("./foodAddonModel");

// ========================================
// Restaurant -> Food Categories
// ========================================

Restaurant.hasMany(FoodCategory, {
  foreignKey: "restaurant_id",
  as: "categories",
});

FoodCategory.belongsTo(Restaurant, {
  foreignKey: "restaurant_id",
  as: "restaurant",
});

// ========================================
// Restaurant -> Food Items
// ========================================

Restaurant.hasMany(FoodItem, {
  foreignKey: "restaurant_id",
  as: "foodItems",
});

FoodItem.belongsTo(Restaurant, {
  foreignKey: "restaurant_id",
  as: "restaurant",
});

// ========================================
// Food Category -> Food Items
// ========================================

FoodCategory.hasMany(FoodItem, {
  foreignKey: "category_id",
  as: "foodItems",
});

FoodItem.belongsTo(FoodCategory, {
  foreignKey: "category_id",
  as: "category",
});

// ========================================
// Food Item -> Variants
// ========================================

FoodItem.hasMany(FoodVariant, {
  foreignKey: "food_item_id",
  as: "variants",
});

FoodVariant.belongsTo(FoodItem, {
  foreignKey: "food_item_id",
  as: "food",
});


// ========================================
// Food Item -> Images
// ========================================

// FoodItem.hasMany(FoodImage, {
//   foreignKey: "food_item_id",
//   as: "images",
// });



// ========================================
// Restaurant -> Addons
// ========================================

// Restaurant.hasMany(Addon, {
//   foreignKey: "restaurant_id",
//   as: "addons",
// });



// ========================================
// Food Item <-> Addons
// ========================================

// FoodItem.belongsToMany(Addon, {
//   through: FoodAddon,
//   foreignKey: "food_item_id",
//   otherKey: "addon_id",
//   as: "addons",
// });



// ========================================
// Export
// ========================================


// Restaurant -> Addons
Restaurant.hasMany(Addon, {
  foreignKey: "restaurant_id",
  as: "addons",
});

Addon.belongsTo(Restaurant, {
  foreignKey: "restaurant_id",
  as: "restaurant",
});

// Food Item <-> Addons
FoodItem.belongsToMany(Addon, {
  through: FoodAddon,
  foreignKey: "food_item_id",
  otherKey: "addon_id",
  as: "addons",
});

Addon.belongsToMany(FoodItem, {
  through: FoodAddon,
  foreignKey: "addon_id",
  otherKey: "food_item_id",
  as: "foodItems",
});


module.exports = {
  User,
  Restaurant,
  RestaurantImage,
  Cuisine,
  RestaurantCuisine,
  FoodCategory,
  FoodItem,
  FoodVariant,
  Addon,
  FoodAddon,
};