
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const FoodAddon = sequelize.define(
  "FoodAddon",
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    food_item_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },

    addon_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
  },
  {
    tableName: "food_addons",
    timestamps: true,
    updatedAt: false,
    underscored: true,
  }
);

module.exports = FoodAddon;
