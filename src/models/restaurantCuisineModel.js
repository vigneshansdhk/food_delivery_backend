const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const RestaurantCuisine = sequelize.define(
  "RestaurantCuisine",
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    restaurant_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },

    cuisine_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
  },
  {
    tableName: "restaurant_cuisines",
    timestamps: true,
    updatedAt: false,
    underscored: true,
  }
);

module.exports = RestaurantCuisine;