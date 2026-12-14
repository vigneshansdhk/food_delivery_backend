const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const FoodCategory = sequelize.define(
  "FoodCategory",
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

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: false,
      defaultValue: "active",
    },
  },
  {
    tableName: "food_categories",
    timestamps: true,
    paranoid: true,
    underscored: true,
  }
);

module.exports = FoodCategory;