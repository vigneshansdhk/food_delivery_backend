const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const RestaurantImage = sequelize.define(
  "RestaurantImage",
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

    image: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    tableName: "restaurant_images",
    timestamps: true,
    updatedAt: false,
    underscored: true,
  }
);

module.exports = RestaurantImage;